import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CRM_SITE } from './crmSite';
import './CRMNetwork.css';

const TABS = {people:'People',organizations:'Organizations',activity:'Activity',preferences:'Email Preferences',sync:'Sync Status'};
const COLUMNS = {
  people:[['name','Name'],['email','Email'],['organization','Organization'],['relationship','Relationship'],['source','Source'],['updated','Updated']],
  organizations:[['name','Organization'],['website','Website'],['location','Location'],['source','Source'],['updated','Updated']],
  activity:[['name','Activity'],['email','Email / record'],['source','Source'],['status','Status'],['updated','Updated']],
  preferences:[['email','Email'],['scope','Scope'],['status','Preference'],['updated','Recorded']],
  sync:[['name','Record'],['source','Source'],['status','Status'],['reason','Details'],['updated','Last attempt']],
};
const date = v => v && Number.isFinite(Date.parse(v)) ? new Date(/Z$|[+-]\d{2}:\d{2}$/.test(v)?v:v+'Z').toLocaleString() : '—';
export default function CRMConsole() {
  const { user, isLoadingAuth } = useAuth();
  const [tab,setTab]=useState('people'),[data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[page,setPage]=useState(0),[sort,setSort]=useState('updated'),[ascending,setAscending]=useState(false);
  const allowed = ['admin','owner'].includes(user?.role);
  async function refresh() {setBusy(true);setError('');try{const r=await base44.functions.invoke('crmConsoleData',{});setData(r.data);}catch{setError('CRM data could not be loaded. Please try again.');}finally{setBusy(false);}}
  useEffect(()=>{if(allowed) refresh();},[allowed]);
  const rows=useMemo(()=>{const q=query.trim().toLowerCase();return (data?.[tab]||[]).filter(r=>Object.values(r).some(v=>String(v||'').toLowerCase().includes(q))).sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''))*(ascending?1:-1));},[data,tab,query,sort,ascending]);
  const pages=Math.max(1,Math.ceil(rows.length/25)),safePage=Math.min(page,pages-1);
  return <main className="crm-network" data-brand={CRM_SITE.brand}><div className="crm-wrap">
    <Link to="/">← {CRM_SITE.name}</Link><header><div><div className="crm-eyebrow">{CRM_SITE.master?'Network master CRM':'Connected to GAINiverse'}</div><h1>Relationship Manager</h1><p className="crm-muted">{CRM_SITE.master?'People, organizations, and relationships across the network.':`People, organizations, and activity at ${CRM_SITE.name}.`}</p></div><nav><Link className="crm-button" to="/registration">Registration profile</Link>{allowed&&<button style={{marginLeft:8}} disabled={busy} onClick={refresh}>{busy?'Refreshing…':'Refresh'}</button>}</nav></header>
    {isLoadingAuth?<div className="crm-card">Checking access…</div>:!allowed?<div className="crm-card"><h2>Administrator access required</h2><p>This CRM is available to authorized administrators.</p><Link to="/login">Sign in</Link></div>:<>
      {error&&<p role="alert" className="crm-error">{error}</p>}
      <div className="crm-stats">{['people','organizations','activity','sync'].map(k=><div key={k} className="crm-card"><span className="crm-muted">{TABS[k]}</span><span className="crm-count">{data?data[k]?.length||0:'—'}</span><span className="crm-muted">Recent records loaded</span></div>)}</div>
      {CRM_SITE.master&&<div className="crm-card"><h2>GAINiverse tools</h2><div className="crm-checks"><Link to="/people">Full people CRM</Link><Link to="/companies">Full organization CRM</Link><Link to="/app-sync">Identity review & connections</Link><Link to="/dashboard">Reporting dashboard</Link></div></div>}
      <div className="crm-tabs" role="tablist" aria-label="CRM sections">{Object.entries(TABS).map(([k,v])=><button id={'crm-tab-'+k} role="tab" aria-controls="crm-panel" aria-selected={k===tab} key={k} onClick={()=>{setTab(k);setPage(0);setQuery('');setSort('updated');}}>{v}</button>)}</div>
      <section className="crm-card" id="crm-panel" role="tabpanel" aria-labelledby={'crm-tab-'+tab}>
        <div className="crm-tools"><h2>{TABS[tab]}</h2><label className="crm-search">Search loaded records<input type="search" placeholder="Search name, email, or source" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} /></label></div>
        <p className="crm-muted">Latest 100 records per source; counts describe this recent view. Use the full CRM for historical reporting.</p>
        {tab==='preferences'&&<div className="crm-notice">Preferences shown here are recorded choices for the named site. An unknown preference is not permission to email. External mailing systems still require their own suppression checks.</div>}
        {data?.warnings?.length>0&&<p role="status" className="crm-muted">Some sources are unavailable: {data.warnings.join(', ')}.</p>}
        <div className="crm-table-scroll"><table><thead><tr>{COLUMNS[tab].map(([k,label])=><th key={k} scope="col" aria-sort={sort===k?(ascending?'ascending':'descending'):'none'}><button onClick={()=>{setSort(k);setAscending(sort===k?!ascending:true);}}>{label}{sort===k?(ascending?' ↑':' ↓'):''}</button></th>)}</tr></thead><tbody>{rows.slice(safePage*25,(safePage+1)*25).map((r,i)=><tr key={r.id||i}>{COLUMNS[tab].map(([k])=><td key={k} title={String(r[k]||'')}>{k==='updated'?date(r[k]):k==='status'?<span className="crm-status">{r[k]||'Unknown'}</span>:r[k]||'—'}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={COLUMNS[tab].length}>{busy?'Loading records…':data?'No records in this view.':'Load the CRM to view records.'}</td></tr>}</tbody></table></div>
        <div className="crm-pager"><span className="crm-muted">{rows.length} matching records · Page {safePage+1} of {pages}</span><div><button disabled={safePage===0} onClick={()=>setPage(safePage-1)}>Previous</button> <button disabled={safePage>=pages-1} onClick={()=>setPage(safePage+1)}>Next</button></div></div>
      </section>
    </>}
  </div></main>;
}
