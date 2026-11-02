import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, ArrowDown, ArrowUp, ArrowUpRight, Building2, ChevronDown, ChevronLeft, ChevronRight, Command, Contact, LayoutDashboard, ListChecks, Mail, Menu, Moon, MousePointerClick, PanelLeftClose, PanelLeftOpen, RefreshCw, Search, Sun, Users, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CRM_SITE } from './crmSite';
import './CRMWorkspace.css';

const SECTIONS = { dashboard: ['Dashboard', LayoutDashboard], people: ['People', Users], organizations: ['Organizations', Building2], activity: ['Activity', Activity], apply_clicks: ['Apply Clicks', MousePointerClick], preferences: ['Email Preferences', Mail], sync: ['Sync Status', RefreshCw] };
const COLUMNS = {
  apply_clicks: [['name', 'Who'], ['email', 'Email'], ['job', 'Job clicked'], ['organization', 'Organization'], ['updated', 'Clicked']],
  people: [['name', 'Name'], ['email', 'Email'], ['organization', 'Organization'], ['relationship', 'Relationship'], ['source', 'Source'], ['updated', 'Updated']],
  organizations: [['name', 'Organization'], ['website', 'Website'], ['location', 'Location'], ['source', 'Source'], ['updated', 'Updated']],
  activity: [['name', 'Activity'], ['email', 'Email / record'], ['source', 'Source'], ['status', 'Status'], ['updated', 'Updated']],
  preferences: [['email', 'Email'], ['scope', 'Scope'], ['status', 'Preference'], ['updated', 'Recorded']],
  sync: [['name', 'Record'], ['source', 'Source'], ['status', 'Status'], ['reason', 'Details'], ['updated', 'Last attempt']],
};
const formatDate = value => {
  if (!value) return '—';
  const date = new Date(/Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : value + 'Z');
  return Number.isFinite(date.getTime()) ? date.toLocaleString() : '—';
};
const needsAttention = row => ['needs_review', 'blocked', 'retry'].includes(row.status);

export default function CRMConsole() {
  const { user, isLoadingAuth } = useAuth();
  // Preserve each app's existing authorization; this page adds no data APIs.
  const allowed = CRM_SITE.name === 'GAIN Plan' ? user?.role === 'admin' : ['admin', 'owner'].includes(user?.role);
  const [params, setParams] = useSearchParams();
  const view = Object.hasOwn(SECTIONS, params.get('view')) ? params.get('view') : 'dashboard';
  const [data, setData] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(''), [page, setPage] = useState(0), [sort, setSort] = useState('updated'), [ascending, setAscending] = useState(false);
  const [collapsed, setCollapsed] = useState(false), [mobileOpen, setMobileOpen] = useState(false), [dark, setDark] = useState(false), [actionsOpen, setActionsOpen] = useState(false);
  const searchRef = useRef(null), actionsRef = useRef(null);
  const refresh = useCallback(async () => {
    setBusy(true); setError('');
    try { const result = await base44.functions.invoke('crmConsoleData', {}); setData(result.data); }
    catch { setError('CRM data could not be loaded. Please try again.'); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { if (allowed) refresh(); else setData(null); }, [allowed, refresh]);
  useEffect(() => {
    const key = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === 'Escape') { setActionsOpen(false); setMobileOpen(false); }
    };
    const click = event => { if (!actionsRef.current?.contains(event.target)) setActionsOpen(false); };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', click); };
  }, []);
  function navigate(next) {
    setParams(previous => { const updated = new URLSearchParams(previous); if (next === 'dashboard') updated.delete('view'); else updated.set('view', next); return updated; });
    setPage(0); setQuery(''); setSort('updated'); setMobileOpen(false); setActionsOpen(false);
  }
  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    return (data?.[view] || []).filter(row => Object.values(row).some(value => String(value ?? '').toLowerCase().includes(search)))
      .sort((a, b) => String(a[sort] ?? '').localeCompare(String(b[sort] ?? '')) * (ascending ? 1 : -1));
  }, [data, view, query, sort, ascending]);
  const searchResults = useMemo(() => query.trim() ? ['people', 'organizations'].flatMap(section => (data?.[section] || [])
    .filter(row => [row.name, row.email, row.organization].some(value => String(value || '').toLowerCase().includes(query.trim().toLowerCase())))
    .map(row => ({ ...row, section }))) : [], [data, query]);
  const pages = Math.max(1, Math.ceil(rows.length / 25)), safePage = Math.min(page, pages - 1);
  const attention = data?.sync?.filter(needsAttention) || [];
  const navigation = (key, child = false) => {
    const [label, Icon] = SECTIONS[key];
    return <button key={key} className={`cw-nav-item ${child ? 'cw-child' : ''}`} aria-current={view === key ? 'page' : undefined} title={collapsed ? label : undefined} onClick={() => navigate(key)}><Icon size={18} /><span>{label}</span>{key === 'sync' && attention.length > 0 && <small>{attention.length}</small>}</button>;
  };
  if (isLoadingAuth || !allowed) return <main className="crm-workspace cw-access"><section className="cw-card"><h1>{isLoadingAuth ? 'Checking access…' : 'Administrator access required'}</h1>{!isLoadingAuth && <><p>This CRM is available to authorized administrators.</p><Link to="/login">Sign in</Link><Link to="/">Back to {CRM_SITE.name}</Link></>}</section></main>;

  return <div className={`crm-workspace ${collapsed ? 'cw-collapsed' : ''}`} data-theme={dark ? 'dark' : 'light'}>
    <a className="cw-skip" href="#crm-main">Skip to CRM content</a>
    {mobileOpen && <button className="cw-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`cw-sidebar ${mobileOpen ? 'cw-mobile-open' : ''}`} aria-label={`${CRM_SITE.name} CRM navigation`}>
      <div className="cw-brand"><Link to="/" title={CRM_SITE.name}><span className="cw-brand-mark"><Contact size={26} /></span><span className="cw-brand-name">{CRM_SITE.name}<small>Relationship Manager</small></span></Link><button className="cw-icon cw-collapse" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button><button className="cw-icon cw-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button></div>
      <nav className="cw-navigation">
        {navigation('dashboard')}
        <div className="cw-nav-group"><div className="cw-group-title"><Contact size={18} /><span>Contacts</span><ChevronDown size={15} /></div><div className="cw-children">{navigation('organizations', true)}{navigation('people', true)}</div></div>
        <div className="cw-section-label">Operations</div>{navigation('activity')}{navigation('apply_clicks')}{navigation('preferences')}{navigation('sync')}
      </nav>
      <footer className="cw-sidebar-footer"><div className="cw-user"><span className="cw-avatar">{(user.full_name || user.email || 'A').slice(0, 1).toUpperCase()}</span><div><strong>{user.full_name || user.email}</strong><small>Administrator</small></div></div><Link to="/"><ArrowUpRight size={17} /><span>Back to {CRM_SITE.name}</span></Link><p>Part of the GAINiverse</p></footer>
    </aside>
    <div className="cw-main-column">
      <header className="cw-topbar"><button className="cw-icon cw-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><label className="cw-global-search"><Search size={19} /><input ref={searchRef} aria-label={view === 'dashboard' ? 'Search loaded people and organizations' : `Search loaded ${SECTIONS[view][0].toLowerCase()}`} placeholder={view === 'dashboard' ? 'Search people or organizations…' : `Search ${SECTIONS[view][0].toLowerCase()}…`} value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} />{query ? <button className="cw-icon" aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button> : <kbd>⌘ K</kbd>}</label><button className="cw-primary" onClick={refresh} disabled={busy}><RefreshCw size={16} className={busy ? 'cw-spin' : ''} /><span>{busy ? 'Refreshing…' : 'Refresh'}</span></button><button className="cw-icon cw-theme" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><div className="cw-actions" ref={actionsRef}><button className="cw-actions-trigger" aria-expanded={actionsOpen} aria-haspopup="menu" onClick={() => setActionsOpen(!actionsOpen)}><Command size={17} /><span>Quick actions</span><ChevronDown size={14} /></button>{actionsOpen && <div className="cw-actions-menu" role="menu">{['people', 'organizations', 'sync'].map(key => <button key={key} role="menuitem" onClick={() => navigate(key)}>{SECTIONS[key][0]}</button>)}</div>}</div></header>
      <main className="cw-content" id="crm-main" tabIndex={-1}>
        <div className="cw-page-heading"><div><h1>{view === 'dashboard' ? 'CRM Dashboard' : SECTIONS[view][0]}</h1><p>{view === 'dashboard' ? `${CRM_SITE.name} · people, organizations, and relationships` : `${CRM_SITE.name} · relationship manager`}</p></div><span className="cw-source-label"><span />Site CRM</span></div>
        {error && <div role="alert" className="cw-error">{error}<button onClick={refresh}>Try again</button></div>}
        {data?.warnings?.length > 0 && <div className="cw-warning" role="status">Some sources could not be loaded: {data.warnings.join(', ')}.</div>}
        {view === 'dashboard' ? <>
          <div className="cw-metrics">{[['organizations', 'Organizations', Building2, 'cyan'], ['people', 'People', Users, 'blue'], ['activity', 'Activity', Activity, 'green'], ['sync', 'Needs Review', ListChecks, 'pink']].map(([key, label, Icon, color]) => <button className={`cw-card cw-metric cw-${color}`} key={key} onClick={() => navigate(key)}><span className="cw-metric-label">{label}<Icon size={19} /></span><strong>{!data ? '—' : (key === 'sync' ? attention.length : data[key]?.length || 0).toLocaleString()}</strong><small>{key === 'sync' ? 'Among loaded sync records' : 'Recent records loaded'}</small></button>)}</div>
          {query.trim() ? <section className="cw-card"><div className="cw-card-heading"><h2>Search Results</h2><span>{searchResults.length} matches in loaded contacts</span></div><div className="cw-result-list">{searchResults.slice(0, 50).map(row => <button key={`${row.section}:${row.id}`} onClick={() => { const next = row.section; const search = query; navigate(next); setQuery(search); }}><span><strong>{row.name || row.email || 'Unnamed contact'}</strong><small>{row.email || row.website || 'No email recorded'}</small></span><span>{SECTIONS[row.section][0]}<ChevronRight size={15} /></span></button>)}{!searchResults.length && <p className="cw-empty">No matching loaded contacts.</p>}</div>{searchResults.length > 50 && <p className="cw-caption">Showing the first 50 matches.</p>}</section> : <>
            <section className="cw-card"><div className="cw-card-heading"><div><h2>Recent Activity</h2><p>Latest relationship updates at {CRM_SITE.name}.</p></div><button className="cw-text-button" onClick={() => navigate('activity')}>View activity <ArrowUpRight size={16} /></button></div><div className="cw-table-scroll"><table><thead><tr><th>Activity</th><th>Contact / Record</th><th>Status</th><th>Updated</th></tr></thead><tbody>{(data?.activity || []).slice(0, 7).map(row => <tr key={row.id}><td className="cw-record-name">{row.name || 'Update'}</td><td>{row.email || '—'}</td><td><span className="cw-status" data-status={row.status}>{row.status || 'Unknown'}</span></td><td>{formatDate(row.updated)}</td></tr>)}{!data?.activity?.length && <tr><td colSpan={4} className="cw-empty">{busy ? 'Loading recent activity…' : 'No recent activity to display.'}</td></tr>}</tbody></table></div></section>
            <section className="cw-card"><div className="cw-card-heading"><div><h2>Connections & Review</h2><p>Delivery details and records that may need your attention.</p></div><button className="cw-text-button" onClick={() => navigate('sync')}>View sync status <ArrowUpRight size={16} /></button></div><div className="cw-connection-summary"><div><RefreshCw size={22} /><span><strong>GAINiverse connection</strong><small>Inspect delivery receipts in Sync Status.</small></span></div><span className="cw-status" data-status={attention.length ? 'needs_review' : ''}>{!data ? 'Loading' : `${attention.length} records need attention`}</span></div></section>
          </>}
          <p className="cw-caption">Dashboard counts show the latest loaded records (up to 100 per source), not lifetime totals.</p>
        </> : <section className="cw-card cw-data-card"><div className="cw-card-heading"><h2>{SECTIONS[view][0]}</h2><span>{rows.length} matching loaded records</span></div>{view === 'preferences' && <p className="cw-notice">Recorded email choices are shown for their named scope. An unknown preference is not permission to email.</p>}<div className="cw-table-scroll"><table><thead><tr>{COLUMNS[view].map(([key, label]) => <th key={key} scope="col" aria-sort={sort === key ? ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => { setSort(key); setAscending(sort === key ? !ascending : true); }}>{label}{sort === key && (ascending ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button></th>)}</tr></thead><tbody>{rows.slice(safePage * 25, safePage * 25 + 25).map((row, index) => <tr key={row.id || index}>{COLUMNS[view].map(([key]) => <td key={key} title={String(row[key] ?? '')}>{key === 'updated' ? formatDate(row[key]) : key === 'status' ? <span className="cw-status" data-status={row[key]}>{row[key] || 'Unknown'}</span> : row[key] || '—'}</td>)}</tr>)}{!rows.length && <tr><td colSpan={COLUMNS[view].length} className="cw-empty">{busy ? 'Loading records…' : query ? 'No matching loaded records.' : 'No records in this view.'}</td></tr>}</tbody></table></div><div className="cw-pagination"><span>Page {safePage + 1} of {pages} · 25 records per page</span><div><button disabled={safePage === 0} onClick={() => setPage(safePage - 1)}><ChevronLeft size={15} />Previous</button><button disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>Next<ChevronRight size={15} /></button></div></div><p className="cw-caption">Latest 100 records per source. Search and sorting apply to this loaded view.</p></section>}
      </main>
    </div>
  </div>;
}