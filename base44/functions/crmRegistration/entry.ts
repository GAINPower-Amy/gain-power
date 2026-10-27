import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';
import { registrationInput, publicProfile } from '../../shared/registrationCore.ts';
import { SOURCE, APP_ID, MASTER } from '../../shared/crmConsoleConfig.ts';
import { normalize, receive } from '../../shared/crmDirectCore.ts';
import { enqueueObservation } from '../../shared/crmDirectSend.ts';
import { secrets } from 'base44:runtime';
export default async function(req:Request){
 if(req.method!=='POST')return Response.json({error:'method_not_allowed'},{status:405});
 try{
  const client=createClientFromRequest(req);let user;try{user=await client.auth.me();}catch{return Response.json({error:'unauthorized'},{status:401});}
  if(!user?.id)return Response.json({error:'unauthorized'},{status:401});
  const raw=await req.text();if(raw.length>12000)return Response.json({error:'payload_too_large'},{status:413});const body=JSON.parse(raw||'{}');
  const E=client.asServiceRole.entities;
  const profiles=await E.CRMRegistrationProfile.filter({user_id:user.id},'-created_date',2);
  if(profiles.length>1)return Response.json({error:'profile_review_required'},{status:409});
  const prior=profiles[0];
  if(body.action==='get')return Response.json({profile:publicProfile(prior,user)});
  if(body.action!=='save')return Response.json({error:'invalid_action'},{status:400});
  let checked;try{checked=registrationInput(body,user);}catch(e){return Response.json({error:e.message},{status:400});}
  // Explicit server-owned write projection: never persist the request container.
  const profileWrite={user_id:user.id,email:checked.email,first_name:checked.first_name,last_name:checked.last_name,organization_name:checked.organization_name,job_title:checked.job_title,city:checked.city,state:checked.state,postal_code:checked.postal_code,country_code:checked.country_code,phone:checked.phone,linkedin_url:checked.linkedin_url,interests:checked.interests,email_marketing_status:checked.email_marketing_status,notice_version:checked.notice_version,completed_at:checked.completed_at};
  if(profileWrite.email_marketing_status!=='unknown'&&(!prior||prior.email_marketing_status!==profileWrite.email_marketing_status||prior.email!==profileWrite.email)){
    await E.CRMEmailPreference.create({user_id:user.id,email:profileWrite.email,scope:SOURCE,status:profileWrite.email_marketing_status,notice_version:profileWrite.notice_version,recorded_at:profileWrite.completed_at,source:'registration_profile'});
  }
  // Preserve an existing explicit choice if a client accidentally sends the initial unknown state.
  if(profileWrite.email_marketing_status==='unknown'&&prior?.email_marketing_status&&prior.email_marketing_status!=='unknown')profileWrite.email_marketing_status=prior.email_marketing_status;
  const row=prior?await E.CRMRegistrationProfile.update(prior.id,profileWrite):await E.CRMRegistrationProfile.create(profileWrite);
  let version=row.updated_date||row.created_date||profileWrite.completed_at;if(!/Z$|[+-]\d{2}:\d{2}$/.test(version))version+='Z';
  const payload=normalize({schema_version:1,source_app:SOURCE,source_app_id:APP_ID,source_entity:'CRMRegistrationProfile',source_record_id:row.id,source_updated_at:version,observation:{...profileWrite,local_user_id:user.id,relationship:'Registered account'}});
  let sync='pending';
  try{
   const result=MASTER?await receive(E,secrets.get('CRM_DIRECT_CONTROL_ID'),payload):await enqueueObservation(E,payload);
   sync=result.success?(result.status||'accepted'):'pending';
  }catch{console.warn('Registration saved; CRM delivery pending');}
  return Response.json({profile:publicProfile(row,user),sync});
 }catch{return Response.json({error:'registration_unavailable'},{status:500});}
}