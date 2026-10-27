import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CRM_SITE } from './crmSite';
// A post-sign-in profile step. Existing authentication and approval flows remain authoritative.
export default function CRMRegistrationGate(){
 const {user,isAuthenticated,isLoadingAuth}=useAuth();const location=useLocation();const navigate=useNavigate();
 useEffect(()=>{let live=true;if(!user?.id||!isAuthenticated||isLoadingAuth||/\/(login|register|registration|oauth|auth|reset|callback|verify)(\/|$)/i.test(location.pathname))return;
 const created=String(user.created_date||'');const when=Date.parse(/Z$|[+-]\d{2}:\d{2}$/.test(created)?created:created+'Z');
 if(!Number.isFinite(when)||when<Date.parse(CRM_SITE.registrationStartsAt))return;
 base44.functions.invoke('crmRegistration',{action:'get'}).then(r=>{if(live&&!r.data.profile?.completed_at)navigate('/registration?returnTo='+encodeURIComponent(location.pathname+location.search),{replace:true});}).catch(()=>{});
 return()=>{live=false;};},[user?.id,isAuthenticated,isLoadingAuth,location.pathname,location.search,navigate]);
 return null;
}
