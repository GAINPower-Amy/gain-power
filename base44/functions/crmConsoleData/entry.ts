import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';
import { SOURCE, MASTER, PEOPLE_ENTITIES, ORGANIZATION_ENTITIES } from '../../shared/crmConsoleConfig.ts';
const text=(v,max=500)=>typeof v==='string'?v.trim().slice(0,max):'';
const name=r=>text(r.full_name||r.name||r.contact_name||r.claimant_name||r.submitter_name||[r.first_name,r.last_name].filter(Boolean).join(' '));
const email=r=>text(r.email||r.user_email||r.primary_email||r.claimant_email||r.submitter_email||r.contact_email,320);
const updated=r=>r.updated_date||r.created_date||'';
export default async function(req:Request){
 try{
  const client=createClientFromRequest(req);let user;try{user=await client.auth.me();}catch{return Response.json({error:'unauthorized'},{status:401});}
  if(!user)return Response.json({error:'unauthorized'},{status:401});
  if(!['admin','owner'].includes(user.role))return Response.json({error:'forbidden'},{status:403});
  const E=client.asServiceRole.entities;const warnings=[];
  const read=async entity=>{try{return await E[entity].list('-created_date',100);}catch{warnings.push(entity);return [];}};
  const people=[];for(const entity of PEOPLE_ENTITIES){for(const r of await read(entity))people.push({id:entity+':'+r.id,name:name(r),email:email(r),organization:text(r.organization_name||r.organization||r.company_name),relationship:entity==='CRMRegistrationProfile'?'Registered account':entity,source:MASTER&&entity!=='CRMRegistrationProfile'?'GAINiverse':SOURCE,updated:updated(r)});}
  const organizations=[];for(const entity of ORGANIZATION_ENTITIES){for(const r of await read(entity))organizations.push({id:entity+':'+r.id,name:text(r.org_name||r.name),website:text(r.website),location:text(r.location||r.primary_location||r.city),source:SOURCE,updated:updated(r)});}
  const queue=await read(MASTER?'CRMDirectReceipt':'CRMDirectOutbox');
  const sync=queue.map(r=>({id:r.id,name:text(r.source_entity)+': '+text(r.source_record_id),source:text(r.source_app)||SOURCE,status:text(r.status),reason:text(r.reason||r.last_error),updated:r.last_attempt_at||r.received_at||updated(r)}));
  let activity=queue.map(r=>({id:r.id,name:text(r.source_entity)+' update',email:text(r.observation?.email||r.payload?.observation?.email||r.source_record_id),source:text(r.source_app)||SOURCE,status:text(r.status),updated:r.received_at||updated(r)}));
  if(MASTER)activity=(await read('Engagement')).map(r=>({id:r.id,name:text(r.title||r.engagement_type||r.type||r.summary),email:text(r.individual_id||r.organization_id),source:text(r.source_app||r.source),status:text(r.status),updated:r.engagement_date||updated(r)}));
  const events=await read('CRMEmailPreference');const preferences=events.map(r=>({id:r.id,email:text(r.email),scope:text(r.scope),status:text(r.status),updated:r.recorded_at||updated(r)}));
  if(MASTER)for(const r of await read('ContactEmail'))preferences.push({id:'legacy:'+r.id,email:text(r.email),scope:'Legacy master preference',status:r.opted_out===true?'unsubscribed':text(r.email_status)||'unknown',updated:updated(r)});
  return Response.json({people,organizations,activity,preferences,sync,warnings,loaded_at:new Date().toISOString()});
 }catch{return Response.json({error:'crm_unavailable'},{status:500});}
}
