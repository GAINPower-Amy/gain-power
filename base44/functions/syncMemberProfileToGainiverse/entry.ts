import {createClientFromRequest} from 'npm:@base44/sdk@0.8.57';
import {requireAdminAutomation} from '../../shared/automationAuth.ts';
import {observationFor,enqueueObservation} from '../../shared/crmDirectSend.ts';

// Direct CRM transport v1.3: verified manual redirects; archived records excluded.
export default async function(req: Request) {
  const base44=createClientFromRequest(req);
  if(!(await requireAdminAutomation(base44))) return Response.json({error:'Forbidden'},{status:403});
  try {
    const body=await req.json();
    const ids=[body.member_id,body.data_id].filter(v=>typeof v==='string' && /^[a-f0-9]{24}$/.test(v));
    let record;
    for(const id of ids){record=await base44.asServiceRole.entities.MemberProfile.get(id).catch(()=>null);if(record)break;}
    if(!record) return Response.json({error:'member_not_found'},{status:404});
    const result=await enqueueObservation(base44.asServiceRole.entities,observationFor('gain_power','MemberProfile',record),body.dry_run===true);
    return Response.json(result,{status:result.success ? 200 : 503});
  } catch(e) {
    if(['record_unavailable','missing_identity','invalid_email','invalid_version'].includes(e?.message)) return Response.json({success:true,skipped:true,reason:e.message});
    return Response.json({error:'direct_sync_failed'},{status:500});
  }
}

