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
  const queryMany=async(entity,query)=>{try{return await E[entity].filter(query);}catch{return [];}};
  const validId=value=>/^[a-f0-9]{24}$/i.test(String(value||''));
  // Job views and apply clicks both land in OrgAnalyticsEvent — enrich either type the same way.
  const loadJobEvents=async(eventType)=>{
    let rows=[];try{rows=await E.OrgAnalyticsEvent.filter({event_type:eventType},'-created_date',200);}catch{warnings.push('OrgAnalyticsEvent');}
    const jobIds=[...new Set(rows.map(r=>r.target_id).filter(validId))];
    const orgIds=[...new Set(rows.map(r=>r.org_id).filter(validId))];
    const emails=[...new Set(rows.map(r=>r.user_email).filter(Boolean))];
    const jobs=jobIds.length?await queryMany('Job',{id:{$in:jobIds}}):[];
    const orgs=orgIds.length?await queryMany('Organization',{id:{$in:orgIds}}):[];
    const profiles=emails.length?await queryMany('MemberProfile',{user_email:{$in:emails}}):[];
    const jobById=new Map(jobs.map(r=>[r.id,r])),orgById=new Map(orgs.map(r=>[r.id,r])),profileByEmail=new Map(profiles.map(r=>[r.user_email,r]));
    return rows.map(r=>({id:r.id,name:text(profileByEmail.get(r.user_email)?.full_name)||(r.user_email?'Name not on file':'Anonymous visitor'),email:text(r.user_email),job:text(jobById.get(r.target_id)?.title)||text(r.target_id),organization:text(orgById.get(r.org_id)?.org_name),job_id:text(r.target_id),source:SOURCE,updated:r.created_date}));
  };
  const apply_clicks=await loadJobEvents('job_apply_click');
  const job_views=await loadJobEvents('job_view');
  return Response.json({people,organizations,activity,preferences,sync,apply_clicks,job_views,warnings,loaded_at:new Date().toISOString()});
 }catch{return Response.json({error:'crm_unavailable'},{status:500});}
}