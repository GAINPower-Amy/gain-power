// Approved authentication policy: Base44 native (Amy, October 27, 2026).
// These static checks complement platform verification and server/RLS tests.
export function inspectNativeAuth(sources) {
 const findings=[];
 const add=(rule,file,detail)=>findings.push({severity:'CRITICAL',rule,file,detail});
 for(const [file,code] of Object.entries(sources)){
  if(/loginWithProvider\s*\(\s*["']sso["']|handleProvider\s*\(\s*["']sso["']/.test(code))add('AUTH_PROVIDER_POLICY',file,'Auth0/GAIN ID SSO entry conflicts with the approved native-auth policy.');
 }
 const required=[
  ['src/App.jsx',/path=["']\/forgot-password["']\s+element=\{<ForgotPassword/,'Forgot password route is not directly bound to its component.'],
  ['src/App.jsx',/path=["']\/reset-password["']\s+element=\{<ResetPassword/,'Password reset route is not directly bound to its component.'],
  ['src/pages/Login.jsx',/\.auth\.loginViaEmailPassword\s*\(/,'Native email login is missing.'],
  ['src/pages/Register.jsx',/\.auth\.register\s*\(/,'Native registration is missing.'],
  ['src/pages/Register.jsx',/\.auth\.verifyOtp\s*\(/,'Signup email verification is missing.'],
  ['src/pages/Register.jsx',/if\s*\(\s*!token\s*\)\s*throw/,'OTP completion must require a returned session token.'],
  ['src/pages/ForgotPassword.jsx',/\.auth\.resetPasswordRequest\s*\(/,'Native password recovery request is missing.'],
  ['src/pages/ResetPassword.jsx',/\.auth\.resetPassword\s*\(/,'Native password reset is missing.'],
 ];
 for(const [file,re,detail]of required)if(!re.test(sources[file]||''))add('NATIVE_AUTH_INCOMPLETE',file,detail);
 return findings;
}
