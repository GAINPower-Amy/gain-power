import { secrets } from 'base44:runtime';
import { normalize, sign, digest, clean } from './crmDirectCore.ts';

const DU = {
  CrmPerson:['email','full_name','User','user_id'],
  ProProfile:['email','full_name','Trainer',''],
  TrainerApplication:['email','name','Trainer Applicant',''],
  AdvisorSubmission:['email','name','Advisor',''],
  ManualEditorApplication:['email','name','Editor Applicant','user_id'],
  ManualContribution:['email','','Contributor',''],
  Partnership:['contact_email','contact_name','Partner Contact',''],
  ResourceSubmission:['email','','Resource Submitter',''],
};
export function observationFor(source, entity, record) {
  if(!record?.id) throw new Error('record_required');
  if(record.archived || ['status','record_status','organization_status','listing_status'].some(key=>['archived','removed','deleted'].includes(record[key]))) throw new Error('record_unavailable');
  let observation;
  if(source === 'gain_power' && entity === 'Organization') {
    observation={name:record.org_name,website:record.website,location:record.primary_location};
  } else {
    const config = source === 'democracy_university' ? DU[entity] : entity === 'MemberProfile' ? ['user_email','full_name','Member',''] : null;
    if(!config) throw new Error('unsupported_entity');
    const full = clean(record[config[1]],500);
    const parts = full.split(/\s+/).filter(Boolean);
    observation={
      first_name:config[1] ? (parts.shift() || '') : record.first_name,
      last_name:config[1] ? parts.join(' ') : record.last_name,
      email:record[config[0]],relationship:config[2],
      gain_id_claim:entity === 'MemberProfile' || entity === 'CrmPerson' ? record.gain_id : '',
      local_user_id:config[3] ? record[config[3]] : '',linkedin_url:record.linkedin_url,
    };
  }
  let version = record.updated_date || record.created_date;
  if(typeof version === 'string' && !/Z$|[+-]\d{2}:\d{2}$/.test(version)) version += 'Z';
  return normalize({schema_version:1,source_app:source,source_app_id:source === 'gain_power' ? '698df6f8e4033c78a98bc691' : '6a31b70c81881a9027715e7b',source_entity:entity,source_record_id:record.id,source_updated_at:version,observation});
}
export async function postObservation(payload, dryRun = false) {
  const url = secrets.get('CRM_DIRECT_URL');
  const secret = secrets.get('CRM_DIRECT_SECRET');
  // Bind the credential to the configured GAINiverse receiver; never POST it
  // to a request-controlled URL or follow redirects to another host.
  if(url !== 'https://gainiverse.base44.app/functions/crmDirectIntake' || !secret) return {success:false,error:'direct_sync_not_configured',retryable:true};
  const raw=JSON.stringify({...payload,...(dryRun ? {dry_run:true} : {})});
  const timestamp=String(Date.now());
  const signature=await sign(secret,timestamp,raw);
  const response=await fetch(url,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json','X-CRM-Source':payload.source_app,'X-CRM-Timestamp':timestamp,'X-CRM-Signature':signature},body:raw});
  if(response.status>=300 && response.status<400) return {success:false,error:'receiver_redirect_blocked',retryable:false};
  const result=await response.json().catch(()=>({success:false,error:'invalid_receiver_response'}));
  if(!response.ok) return {success:false,error:clean(result.error,100)||'receiver_failed',retryable:response.status>=500 || response.status===429};
  if(result.success !== true) return {success:false,error:'invalid_receiver_acknowledgement',retryable:true};
  return {success:true,...(result.dry_run ? {dry_run:true,action:result.action,reason:result.reason} : {status:result.status,receipt_id:clean(result.receipt_id,200),canonical_id:clean(result.canonical_id,200),duplicate:!!result.duplicate})};
}
export async function sendQueued(entities,row) {
  let result;
  try {result=await postObservation(row.payload);} catch(e) { const detail=clean(e?.message,200); console.error('Direct CRM delivery exception', clean(e?.name,80), detail); const code=/redirect/i.test(detail)?'receiver_redirect':/not defined|not a function/i.test(detail)?'unsupported_runtime_api':/permission|denied|not allowed/i.test(detail)?'egress_denied':'connection_failed'; result={success:false,error:code,retryable:true}; }
  const attempts=(row.attempts||0)+1;
  const status=result.success ? result.status === 'needs_review' ? 'needs_review' : 'delivered' : result.retryable && attempts<10 ? 'retry' : 'blocked';
  await entities.CRMDirectOutbox.update(row.id,{status,attempts,last_error:result.error||'',receipt_id:result.receipt_id||'',canonical_id:result.canonical_id||'',last_attempt_at:new Date().toISOString(),next_attempt_at:new Date(Date.now()+Math.min(3600,300*2**Math.min(attempts-1,4))*1000).toISOString()});
  return {...result,outbox_id:row.id,queue_status:status};
}
export async function enqueueObservation(entities,payload,dryRun=false) {
  if(dryRun) return postObservation(payload,true);
  const event_key=await digest(JSON.stringify(payload));
  const prior=await entities.CRMDirectOutbox.filter({event_key},'-created_date',1);
  let row=prior?.[0];
  if(row && ['delivered','needs_review','blocked'].includes(row.status)) return {success:row.status!=='blocked',status:row.status,duplicate:true,outbox_id:row.id,receipt_id:row.receipt_id||'',canonical_id:row.canonical_id||''};
  if(!row) row=await entities.CRMDirectOutbox.create({event_key,source_entity:payload.source_entity,source_record_id:payload.source_record_id,payload,status:'pending',attempts:0,next_attempt_at:new Date().toISOString()});
  return sendQueued(entities,row);
}
