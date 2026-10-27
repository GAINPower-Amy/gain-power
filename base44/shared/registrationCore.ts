// Shared registration vocabulary. Never accepts roles, permissions or identity claims.
export const FIELDS = ['first_name','last_name','organization_name','job_title','city','state','postal_code','country_code','phone','linkedin_url'];
export const INTERESTS = ['learn','career','hire','connect','support'];
export function registrationInput(body, user) {
  const out = {user_id:user.id,email:String(user.email || '').trim().toLowerCase()};
  if(!out.email) throw new Error('account_email_required');
  for(const key of FIELDS) {
    if(body[key] !== undefined && typeof body[key] !== 'string') throw new Error('invalid_field');
    out[key] = String(body[key] || '').trim().slice(0,key === 'linkedin_url' ? 1000 : 200);
  }
  if(!out.first_name) throw new Error('first_name_required');
  if(out.linkedin_url) {
    let url; try {url = new URL(out.linkedin_url);} catch {throw new Error('invalid_linkedin_url');}
    if(url.protocol !== 'https:' || !/^(www\.)?linkedin\.com$/i.test(url.hostname) || url.username || url.password) throw new Error('invalid_linkedin_url');
    out.linkedin_url = url.href;
  }
  if(out.country_code && !/^[A-Za-z]{2}$/.test(out.country_code)) throw new Error('country_code_required');
  out.country_code = out.country_code.toUpperCase();
  if(body.interests !== undefined && (!Array.isArray(body.interests) || body.interests.some(v=>!INTERESTS.includes(v)))) throw new Error('invalid_interests');
  out.interests = [...new Set(body.interests || [])];
  if(!['unknown','subscribed','unsubscribed'].includes(body.email_marketing_status)) throw new Error('invalid_email_preference');
  out.email_marketing_status = body.email_marketing_status;
  out.notice_version = 'registration-2026-10-v1';
  out.completed_at = new Date().toISOString();
  return out;
}
export function publicProfile(row, user) {
  return {email:user.email || '',...Object.fromEntries(FIELDS.map(k=>[k,row?.[k] || ''])),interests:row?.interests || [],email_marketing_status:row?.email_marketing_status || 'unknown',completed_at:row?.completed_at || ''};
}
