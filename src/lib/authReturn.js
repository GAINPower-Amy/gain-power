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
