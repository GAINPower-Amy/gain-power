import {createClientFromRequest} from 'npm:@base44/sdk@0.8.57';
import {sendQueued} from '../../shared/crmDirectSend.ts';

// Uses the verified edge-compatible direct CRM transport.
export default async function(req: Request) {
  const base44=createClientFromRequest(req);
  const user=await base44.auth.me().catch(()=>null);
  if(!user || user.role !== 'admin') return Response.json({error:'Forbidden'},{status:403});
  const entities=base44.asServiceRole.entities;
  const queue=await entities.CRMDirectOutbox.filter({status:{$in:['pending','retry']},next_attempt_at:{$lte:new Date().toISOString()}},'created_date',5);
  const outcomes=[];
  for(const row of queue) outcomes.push({outbox_id:row.id,...await sendQueued(entities,row)});
  return Response.json({success:true,processed:outcomes.length,outcomes});
}
