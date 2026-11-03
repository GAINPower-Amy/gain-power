// Keep authentication redirects inside this app, including encoded inputs.
export function safeAuthReturn(value, fallback = "/") {
 if(typeof value !== "string" || !value.startsWith("/") || value.length > 2048)return fallback;
 let candidate=value;
 for(let i=0;i<4;i++){
  if(!candidate.startsWith("/") || candidate.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(candidate))return fallback;
  let decoded;try{decoded=decodeURIComponent(candidate);}catch{return fallback;}
  if(decoded===candidate)return value;
  candidate=decoded;
 }
 return fallback;
 }

 // Sign-up also starts from the Campaign Professionals microsite, which is a
 // separate host serving this same app, so it may be returned to after sign-up.
 const EXTERNAL_RETURN_HOSTS = new Set([
 "campaignprofessionals.org",
 "www.campaignprofessionals.org",
 ]);

 export function safeSignupReturn(value, fallback = "/") {
 if (typeof value === "string" && value.length <= 2048) {
   try {
     const url = new URL(value);
     if (url.protocol === "https:" && EXTERNAL_RETURN_HOSTS.has(url.hostname.toLowerCase())) {
       return url.href;
     }
   } catch {
     /* not an absolute URL — fall through to the same-origin check */
   }
 }
 return safeAuthReturn(value, fallback);
 }