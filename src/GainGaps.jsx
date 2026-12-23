import React,{useState,useEffect} from "react"
import {base44} from "./api/base44Client"
const schema={"MemberProfile":["full_name","website_url","linkedin_url"],"Organization":["org_name","website","logo"],"CRMRegistrationProfile":["first_name","last_name","phone","city","state","linkedin_url"]}
const title="GAIN Power"
const blank=v=>v==null||String(v).trim()===""
const label=k=>({CRMRegistrationProfile:"Registrations",careersLink:"Careers page",careers_page_url:"Careers page",careers_link:"Careers page",linkedin:"LinkedIn",linkedin_url:"LinkedIn",org_name:"Organization name"}[k]||k.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/_url$/,"").replaceAll("_"," ").replace(/^./,x=>x.toUpperCase()))
const display=r=>r.name||r.full_name||r.display_name||r.org_name||[r.first_name,r.last_name].filter(Boolean).join(" ")||r.email||"Record "+r.id
const urlKey=k=>/website|logo|avatar|linkedin|photo|career/i.test(k)
const allowed=u=>["admin","owner"].includes(u?.role)
function Editor({row,fields,kind,refresh,close}){
 const [msg,say]=useState("")
 const missing=fields.filter(k=>blank(row[k]))
 async function save(e){
  e.preventDefault()
  const patch={}
  for(const [k,v] of new FormData(e.currentTarget)){
   if(!missing.includes(k)||!v.trim())continue
   if(urlKey(k)){try{let u=new URL(v);if(u.protocol!=="https:"||u.username||u.password)throw Error()}catch{return say("Use a full HTTPS link for "+label(k)+".")}}
   patch[k]=v.trim()
  }
  if(!Object.keys(patch).length)return say("Enter at least one value.")
  if(!window.confirm("Save these fields to the original "+label(kind)+" record? Public profiles may display the changes."))return
  say("Saving…")
  try{
   if(!allowed(await base44.auth.me()))throw Error()
   const table=base44.entities[kind],latest=await table.get(row.id)
   if(!latest||Object.keys(patch).some(k=>!blank(latest[k])))return say("The record changed. Reload before saving.")
   await table.update(row.id,patch)
   refresh({...latest,...patch})
  }catch{say("Save failed. Check permissions and field formats.")}
 }
 return <form onSubmit={save} className="gpedit"><button type="button" onClick={close}>Close editor</button><h2>{display(row)}</h2>
 <small>{row.id}</small><p>Fill only verified details. Use approved images. Changes go to this app’s original record and may appear publicly.</p>
 <div className="gpgrid">{missing.map(k=><label key={k}>{label(k)}<input type={urlKey(k)?"url":k==="email"?"email":"text"} placeholder={urlKey(k)?"https://":""} name={k}/></label>)}</div>
 {missing.length?<button className="gpon" disabled={msg==="Saving…"}>Save details</button>:<p>All tracked fields are filled.</p>} <span role="status">{msg}</span></form>
}
function Tracker(){
 const [kind,select]=useState(Object.keys(schema)[0]),[data,set]=useState([]),[status,tell]=useState("Loading"),[q,search]=useState(""),[gap,pick]=useState(""),[row,edit]=useState(null),[page,go]=useState(0),[reload,retry]=useState(0),[saved,notify]=useState("")
 const fields=schema[kind]
 useEffect(()=>{
  let active=true
  async function read(){
   let cursor,skip=0,legacy=false;const map=new Map()
   const table=base44.entities[kind]
   for(;;){
    let res=legacy?await table.list("id",500,skip):await table.filter({},{limit:500,sort:"id",...(cursor?{cursor}:{})})
    if(!active)return
    if(Array.isArray(res)&&!legacy){legacy=true;continue}
    const items=legacy?res:res.items
    const before=map.size
    for(const item of items)map.set(item.id,item)
    if(legacy?items.length<500:!res.has_more)break
    if(before===map.size||(!legacy&&!res.next_cursor))throw Error()
    cursor=res.next_cursor;skip+=items.length;tell("Loading "+map.size+" records…")
   }
   if(active){set([...map.values()]);tell("")}
  }
  read().catch(()=>{if(active)tell("Unable to load this table. Check access or reload.")})
  return ()=>{active=false}
 },[kind,reload])
 const subset=data.filter(x=>[display(x),x.email,x.state,x.city,x.id].join(" ").toLowerCase().includes(q.trim().toLowerCase()))
 const matches=subset.filter(x=>!gap||blank(x[gap]))
 const start=Math.min(page,Math.max(0,Math.ceil(matches.length/30)-1))*30
 const choose=k=>{pick(k);go(0)}
 return <main id="gain-gaps"><style>{styles}</style><header><a href="/">← {title}</a> · ADMINISTRATION</header>
 <h1>Gap tracker</h1><p>Find missing details and fill them in. Counts reflect records you can access. Optional fields can stay blank.</p>
 <select aria-label="Record type" value={kind} onChange={e=>{select(e.target.value);set([]);tell("Loading");edit(null);choose("");search("");notify("")}}>{Object.keys(schema).map(k=><option key={k} value={k}>{label(k)}</option>)}</select>
 <input aria-label="Search records" placeholder="Name, email, city, state or ID" value={q} onChange={e=>{search(e.target.value);go(0)}}/>
 <button onClick={()=>{retry(reload+1);tell("Loading");set([]);edit(null);notify("")}}>Reload</button>
 {status?<p role="status">{status}</p>:<>
 <div className="gpgrid">{["",...fields].map(k=><button key={k} className={gap===k?"gpon":""} onClick={()=>choose(k)}><b>{k?subset.filter(x=>blank(x[k])).length:subset.length}</b>{k?"Missing "+label(k):"All records"}</button>)}</div>
 <p role="status">{saved}</p>
 {row&&<Editor key={row.id} row={row} fields={fields} kind={kind} close={()=>edit(null)} refresh={v=>{set(data.map(x=>x.id===v.id?v:x));edit(null);notify("Saved changes for "+display(v))}}/>}
 <h2>{matches.length} matching records</h2>
 {matches.slice(start,start+30).map(x=><button className="gprow" key={x.id} onClick={()=>{edit(x);notify("");window.scrollTo(0,0)}}><strong>{display(x)}</strong><span>{fields.filter(k=>blank(x[k])).map(label).join(" · ")||"Complete"}</span><u>View</u></button>)}
 <button disabled={!start} onClick={()=>go(start/30-1)}>Previous</button> {matches.length?start+1:0}–{Math.min(start+30,matches.length)} <button disabled={start+30>=matches.length} onClick={()=>go(start/30+1)}>Next</button></>}
 </main>
}
const styles="#gain-gaps{max-width:1150px;margin:auto;padding:4vw;background:#f5f8fc;color:#152940;font:15px/1.5 system-ui;min-height:100vh}#gain-gaps h1{font:bold 36px system-ui;margin:16px 0}#gain-gaps h2{font:bold 20px system-ui;margin:15px 0}#gain-gaps button,#gain-gaps input,#gain-gaps select{padding:10px 14px;border-radius:8px;border:1px solid #c6d2df;background:white;color:#152940;margin:5px 4px 5px 0;max-width:100%}#gain-gaps button{cursor:pointer;text-align:left}#gain-gaps button:hover,#gain-gaps button.gpon{background:#123b60;color:white}#gain-gaps button:disabled{opacity:.45}.gpgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;margin:16px 0}.gpgrid b{font-size:26px;display:block}.gpgrid input{display:block;width:100%}.gpedit{padding:16px;background:#e1eff5;border-radius:12px}.gprow{width:100%;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;overflow-wrap:anywhere}.gprow span{font-size:13px}"
export default function GainGaps({children}){
 const path=location.pathname.toLowerCase().replace(/\/$/,"")
 const full=path==="/crm/gaps"
 const [access,grant]=useState(null),[loc,move]=useState(path)
 useEffect(()=>{const timer=setInterval(()=>move(location.pathname.toLowerCase()),1200);return()=>clearInterval(timer)},[])
 const show=full||/admin|crm/.test(loc)
 useEffect(()=>{if(show)base44.auth.me().then(u=>grant(allowed(u))).catch(()=>grant(false))},[show])
 if(full)return access?<Tracker/>:<div style={{padding:40,background:"white",color:"#132e46"}}>{access===null?"Checking access…":"Sign in as an administrator to open this tracker."} <a href="/">Return home</a></div>
 return <>{children}{show&&access&&<a style={{position:"fixed",bottom:16,left:16,zIndex:1000,background:"#103856",padding:"9px 15px",color:"white",borderRadius:22,font:"bold 14px system-ui",boxShadow:"0 2px 10px #0003"}} target="_blank" rel="noopener" href="/crm/gaps">Gap tracker ↗</a>}</>
}
