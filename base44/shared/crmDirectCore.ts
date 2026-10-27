// Versioned CRM observations. No login, email-permission or payment writes.
export const SOURCES = {
 gainiverse: {app_id:'6a89f20fc44f2c2299b5bde1',entities:['CRMRegistrationProfile']},
  rootscamp: {"app_id":"6a6859971c3bc638ff49f4b6","entities":["CRMRegistrationProfile","User","Contact","RegistrationProfile","RSVP","Organization"],"organization_entities":["Organization"]},
  democracy_media: {"app_id":"6ac24707739d109b03baa199","entities":["CRMRegistrationProfile","User","Organization","Person","ProfileClaim"],"organization_entities":["Organization"]},
  labor_unions: {"app_id":"6ac544b0203510a1e48f79de","entities":["CRMRegistrationProfile","User","Organization","Person"],"organization_entities":["Organization"]},
  democrats: {"app_id":"6a77acdaf5d931b7e5842478","entities":["CRMRegistrationProfile","User","Organization","Profile","EngagementProfile","EventRegistration"],"organization_entities":["Organization"]},
  powerful_idea_awards: {"app_id":"6aac0f50240844f591713127","entities":["CRMRegistrationProfile","User","Nomination"],"organization_entities":[]},
  gain_power: { app_id: '698df6f8e4033c78a98bc691', entities: ['CRMRegistrationProfile','MemberProfile', 'Organization'] },
  democracy_university: { app_id: '6a31b70c81881a9027715e7b', entities: ['CRMRegistrationProfile','CrmPerson','ProProfile','TrainerApplication','AdvisorSubmission','ManualEditorApplication','ManualContribution','Partnership','ResourceSubmission'] },
};
export function clean(v, max = 300) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
export function safeUrl(v) {
  if (!v) return '';
  try { const u = new URL(v); return ['https:','http:'].includes(u.protocol) && !u.username && !u.password ? u.href.slice(0,2000) : ''; } catch { return ''; }
}
export async function digest(v) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
}
export async function sign(secret, timestamp, raw) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(timestamp + '.' + raw));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
}
export async function verify(secret, timestamp, raw, signature, now = Date.now()) {
  if (!secret || !/^\d{13}$/.test(timestamp) || Math.abs(now - Number(timestamp)) > 300000 || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const expected = await sign(secret,timestamp,raw);
  let mismatch = 0;
  for(let i=0;i<expected.length;i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return mismatch === 0;
}
export function normalize(body) {
  const source = SOURCES[body?.source_app];
  if (!source || body.schema_version !== 1 || source.app_id !== body.source_app_id || !source.entities.includes(body.source_entity)) throw new Error('invalid_source');
  const source_record_id = clean(body.source_record_id,200);
  if (!source_record_id || !/^[\w:-]+$/.test(source_record_id)) throw new Error('invalid_record_id');
  if (!body.source_updated_at || !Number.isFinite(Date.parse(body.source_updated_at))) throw new Error('invalid_version');
  const p = body.observation || {};
  const kind = body.source_entity === 'Organization' || source.organization_entities?.includes(body.source_entity) ? 'organization' : 'person';
  const email = clean(p.email,320).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('invalid_email');
  const observation = kind === 'organization' ? {
    name:clean(p.name,500), website:safeUrl(p.website), location:clean(p.location,500),
  } : {
    first_name:clean(p.first_name,200), last_name:clean(p.last_name,200), email,
    gain_id_claim:clean(p.gain_id_claim,100), local_user_id:clean(p.local_user_id,200),
    relationship:clean(p.relationship,100), linkedin_url:safeUrl(p.linkedin_url),
    ...(body.source_entity === 'CRMRegistrationProfile' ? {...Object.fromEntries(['organization_name','job_title','city','state','postal_code','country_code','phone'].map(key=>[key,clean(p[key],200)])),interests:Array.isArray(p.interests)?p.interests.filter(v=>['learn','career','hire','connect','support'].includes(v)):[],email_marketing_status:['subscribed','unsubscribed'].includes(p.email_marketing_status)?p.email_marketing_status:'unknown',notice_version:clean(p.notice_version,100),preference_recorded_at:clean(p.completed_at,100)} : {}),
  };
  if (kind === 'organization' ? !observation.name : !observation.email && !observation.local_user_id && !observation.gain_id_claim) throw new Error('missing_identity');
  return {schema_version:1,source_app:body.source_app,source_app_id:source.app_id,source_entity:body.source_entity,source_record_id,source_updated_at:new Date(body.source_updated_at).toISOString(),kind,observation};
}
const rows = r => Array.isArray(r) ? r : r?.items || [];
const exact = v => ({$regex:'^' + v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '$',$options:'i'});
async function find(E, query, max = 10) { return rows(await E.filter(query, '-created_date', max)); }
export async function plan(entities, event) {
  const key = {source_app:event.source_app,source_entity:event.source_entity,source_record_id:event.source_record_id};
  const links = await find(entities.CRMSourceLink,key,2);
  if(links.length > 1) return {action:'review',reason:'duplicate_source_links'};
  const link = links[0];
  const o = event.observation;
  if(link) {
    if(link.state !== 'linked' || !link.canonical_id) return {action:'review',reason:'unfinished_or_blocked_link',link};
    const E = event.kind === 'person' ? entities.Individual : entities.Organization;
    // Missing/removed canonical records never silently reappear.
    const target = await E.get(link.canonical_id);
    if(!target || target.archived || ['deleted','archived','removed','merged'].includes(target.status || target.record_status)) return {action:'review',reason:'canonical_unavailable',link};
    if(event.source_updated_at < link.source_updated_at) return {action:'stale',reason:'older_source_version',link,target};
    if(event.kind === 'person' && link.observation?.email && o.email && link.observation.email !== o.email) return {action:'review',reason:'email_changed',link,target};
    if(event.kind === 'person' && o.gain_id_claim && target.gain_id && o.gain_id_claim !== target.gain_id && o.gain_id_claim !== link.observation?.gain_id_claim) return {action:'review',reason:'identity_conflict',link,target};
    return {action:'observe',reason:'existing_crosswalk',link,target};
  }
  const candidates = new Map();
  if(event.kind === 'person') {
    if(o.gain_id_claim) for(const p of await find(entities.Individual,{gain_id:o.gain_id_claim},3)) candidates.set(p.id,p);
    if(o.email) {
      for(const p of await find(entities.Individual,{$or:[{email:exact(o.email)},{email_secondary:exact(o.email)},{additional_emails:exact(o.email)}]},20)) candidates.set(p.id,p);
      for(const row of await find(entities.ContactEmail,{email:o.email},20)) {
        if(row.individual_id) candidates.set(row.individual_id,{id:row.individual_id});
        if(row.organization_id) return {action:'review',reason:'shared_or_organization_email'};
      }
    }
    // A claimed identity or email can suggest a link, never authorize a merge.
    if(candidates.size) return {action:'review',reason:candidates.size > 1 ? 'multiple_candidates' : 'verify_existing_identity',candidate_ids:[...candidates.keys()]};
    if(!o.email || /^(info|admin|team|office|contact|support|hello|jobs|press|donations|events|staff)@/i.test(o.email)) return {action:'review',reason:'unverified_or_shared_identity'};
  } else {
    const domains = [];
    if(o.website) {
      const domain = new URL(o.website).hostname.replace(/^www\./,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      domains.push({website:{$regex:'^https?://(?:www\\.)?' + domain + '(?:/|$)',$options:'i'}});
    }
    const query = {$or:[{name:exact(o.name)},...domains]};
    const matches = await find(entities.Organization,query,20);
    if(matches.length) return {action:'review',reason:'verify_existing_organization',candidate_ids:matches.map(x=>x.id)};
  }
  return {action:'create',reason:'no_existing_candidate'};
}
export async function acquire(entities, controlId) {
  const token = crypto.randomUUID();
  const r = await entities.CRMDirectControl.updateMany({id:controlId,busy:false},{$set:{busy:true,lock_token:token,locked_at:new Date().toISOString()}});
  if(r?.success !== true || r.updated !== 1) return null;
  return token;
}
export async function release(entities, controlId, token) {
  const r = await entities.CRMDirectControl.updateMany({id:controlId,lock_token:token,busy:true},{$set:{busy:false,lock_token:''}});
  if(r?.success !== true || r.updated !== 1) throw new Error('lock_release_failed');
}
export async function receive(entities, controlId, input, dryRun = false) {
  const event = normalize(input);
  const payload_hash = await digest(JSON.stringify(event));
  const event_id = await digest(event.source_app + ':' + event.source_entity + ':' + event.source_record_id + ':' + event.source_updated_at);
  const control = await entities.CRMDirectControl.get(controlId);
  if(!control) throw new Error('not_configured');
  if(dryRun) {
    const p = await plan(entities,event);
    return {success:true,dry_run:true,event_id,action:p.action,reason:p.reason};
  }
  if(!control.enabled_entities?.includes(event.source_app + ':' + event.source_entity)) return {success:false,retryable:true,error:'source_not_enabled'};
  const token = await acquire(entities,controlId);
  if(!token) return {success:false,retryable:true,error:'receiver_busy'};
  try {
    const prior = await find(entities.CRMDirectReceipt,{event_id},2);
    if(prior.length > 1) return {success:false,error:'duplicate_receipt_review',retryable:false};
    if(prior[0]) {
      if(prior[0].payload_hash !== payload_hash) return {success:false,error:'event_payload_conflict',retryable:false};
      if(prior[0].status === 'processing') return {success:false,error:'interrupted_processing_review',retryable:false,receipt_id:prior[0].id};
      return {success:true,duplicate:true,status:prior[0].status,receipt_id:prior[0].id,canonical_id:prior[0].canonical_id || ''};
    }
    const receipt = await entities.CRMDirectReceipt.create({event_id,payload_hash,source_app:event.source_app,source_entity:event.source_entity,source_record_id:event.source_record_id,source_updated_at:event.source_updated_at,kind:event.kind,observation:event.observation,status:'processing',received_at:new Date().toISOString()});
    const p = await plan(entities,event);
    if(event.source_app !== 'gainiverse' && event.source_entity === 'CRMRegistrationProfile' && p.action !== 'stale' && ['subscribed','unsubscribed'].includes(event.observation.email_marketing_status) && event.observation.email && Number.isFinite(Date.parse(event.observation.preference_recorded_at))) {
      await entities.CRMEmailPreference.create({user_id:event.observation.local_user_id,email:event.observation.email,scope:event.source_app,status:event.observation.email_marketing_status,notice_version:event.observation.notice_version,recorded_at:event.observation.preference_recorded_at,source:event.source_app + ':registration'});
    }
    const finish = async (status, extra = {}) => {
      await entities.CRMDirectReceipt.update(receipt.id,{status,...extra});
      return {success:true,status,receipt_id:receipt.id,canonical_id:extra.canonical_id || ''};
    };
    if(p.action === 'review') return await finish('needs_review',{reason:p.reason,candidate_ids:p.candidate_ids || []});
    if(p.action === 'stale') return await finish('stale',{canonical_id:p.link.canonical_id,reason:p.reason});
    let link = p.link;
    let target = p.target;
    // Write-ahead link/receipt stops an interrupted create from being repeated.
    if(!link) {
      link = await entities.CRMSourceLink.create({source_app:event.source_app,source_entity:event.source_entity,source_record_id:event.source_record_id,kind:event.kind,state:'creating',source_updated_at:event.source_updated_at,observation:event.observation});
      if(event.kind === 'person') {
        target = await entities.Individual.create({first_name:event.observation.first_name,last_name:event.observation.last_name,email:event.observation.email,gain_id:'GAIN-' + crypto.randomUUID()});
      } else {
        target = await entities.Organization.create({name:event.observation.name,website:event.observation.website});
      }
      await entities.CRMSourceLink.update(link.id,{canonical_id:target.id,state:'linked'});
      if(event.kind === 'person' && event.observation.email) {
        await entities.ContactEmail.create({individual_id:target.id,email:event.observation.email,label:'Other',is_primary:true,validation_status:'Unknown',opted_out:false});
      }
    }
    // Canonical profile values and marketing preferences stay unchanged on
    // subsequent observations. Preserve corrections and record source history.
    const activity = await entities.Engagement.create({
      ...(event.kind === 'person' ? {individual_id:target.id,gain_id:target.gain_id || ''} : {}),
      source_app:event.source_app,source_record_id:receipt.id,action_type:event.kind === 'person' ? 'profile_synced' : 'organization_synced',
      action_label:event.observation.relationship || event.source_entity,occurred_at:event.source_updated_at,synced_at:new Date().toISOString(),
      metadata:{crm_direct_receipt_id:receipt.id,source_entity:event.source_entity,source_record_id:event.source_record_id,organization_id:event.kind === 'organization' ? target.id : '',schema_version:1},
    });
    await entities.CRMSourceLink.update(link.id,{state:'linked',canonical_id:target.id,source_updated_at:event.source_updated_at,observation:event.observation,last_receipt_id:receipt.id});
    return await finish('applied',{canonical_id:target.id,engagement_id:activity.id});
  } finally { await release(entities,controlId,token); }
}