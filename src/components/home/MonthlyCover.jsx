import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import PowerfulLogo from './PowerfulLogo';

// Branch-only editorial samples. Add one entry per month in chronological order.
const issues=[
 ['2026-12','December 2026','After the win','Where does a campaign team go when the campaign ends?','The final paycheck arrives. The group chat goes quiet. For campaign staff, the first week after Election Day can feel like starting over. Start with the people you trained, the volunteers you kept coming back and the systems you built. Those are the stories your next employer needs to hear.','1521737604893-d14cc237f11d','#bffa30','Explore jobs','/Jobs'],
 ['2027-01','January 2027','She called the shots','What if we knew the campaign manager as well as the candidate?','A championship coach gets a press conference. A winning campaign manager often gets a few seconds in a thank-you speech. Imagine asking her about the call she nearly got wrong, the staffer who changed her mind and the person she would hire first next time. That is where POWERFUL begins.','1573496359142-b8d87734a5a2','#ffc342','Find your next campaign','/Jobs'],
 ['2027-02','February 2027','Who made that ad?','Meet the creative team behind the message.','Watch a campaign spot with the sound off. Who chose that opening shot? Now listen without looking. Who found that voice? A campaign ad has credits even when nobody sees them. Our guide starts with the people who bring a brief to life.','1522071820081-009f0129c71c','#ff709b','Find a creative firm','/democracydirectory/marketplace']
];
export default function MonthlyCover(){
 const [pick,setPick]=useState('');
 const [open,setOpen]=useState(false);
 const month=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit'}).format(new Date());
 const current=issues.filter(i=>i[0]<=month).pop()||issues[0];
 const [id,date,title,deck,story,photo,color,label,url]=issues.find(i=>i[0]===pick)||current;
 return <section aria-label="POWERFUL magazine" className="bg-black text-white pt-0 px-4 sm:px-6">
 <style>{`
 .disclaimer-banners a {background:#142441;color:white}
 .disclaimer-banners a:hover {background:#101010}
 header a[href="/Pricing"],header button[class*="bg-[#12ccf7]"] {background:#101010;color:white}
 header a[href*="actblue"] {background:white;color:#101010;border:1px solid #101010}
 nav[aria-label="Homepage preview"] a[aria-current] {background:white;color:#101010}
 main [class~="bg-[#e9e7e7]"] {background:#f7f5f0}
 main [class~="bg-[#12ccf7]"] {background-color:#f7f5f0}
 main [class~="text-[#12ccf7]"] {color:inherit}
 footer a:hover {color:white;text-decoration:underline}
 `}</style>
 <div className="max-w-[1232px] mx-auto">
 <div className="relative overflow-hidden bg-slate-900 isolate" aria-live="polite">
 <img key={id} src={'https://images.unsplash.com/photo-'+photo+'?auto=format&fit=crop&w=1600&q=85'} alt="" className="absolute right-0 top-0 h-[65%] sm:h-full w-full sm:w-[72%] object-cover object-[50%_30%] -z-20"/>
 <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/30 to-black/40 sm:bg-gradient-to-r sm:from-black sm:via-black/45 sm:to-transparent"/>
 <div className="flex items-center justify-between bg-black/40 px-[4%] pt-3 pb-2 font-bold uppercase tracking-widest text-[10px] md:text-sm"><details className="text-xs text-neutral-300"><summary className="cursor-pointer w-fit py-2">Preview options</summary><p className="text-xs text-neutral-300 my-2">Concept edition · Sample copy and illustrative stock photography</p>

 <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs">
 <label>Cover preview <select className="max-w-full bg-white text-black rounded ml-2 p-2" value={pick} onChange={e=>{setPick(e.target.value);setOpen(false)}}>
 <option value="">Automatic · Eastern time</option>{issues.map(i=><option key={i[0]} value={i[0]}>{i[1]}</option>)}</select></label>
 <a className="underline" href="?layout=classic">Compare original homepage</a></div>
</details><span>{date}</span></div>
 <div className="px-[5%] py-2"><PowerfulLogo symbolColor={color} className="block w-full sm:w-[65%] max-w-[720px] text-white"/></div>
 <div className="px-[5%] pb-6 pt-32 sm:pt-5 sm:max-w-[58%]">
 <div className="uppercase text-xs font-bold tracking-[.18em] mb-3" style={{color}}>No. 0{issues.findIndex(i=>i[0]===id)+1} / Cover story</div>
 <h1 className="font-black uppercase leading-[.93] tracking-[-.045em]" style={{fontSize:'clamp(36px,5vw,68px)',textWrap:'balance'}}>{title}</h1>
 <p className="font-serif text-xl md:text-xl mt-2 max-w-sm">{deck}</p>
 <button className="mt-4 px-5 py-2 font-bold text-black" style={{background:color}} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close excerpt −':'Read the excerpt +'}</button>
 {open&&<div className="bg-black/90 p-4 mt-2"><p className="font-serif text-lg">{story}</p><Link className="underline" to={url}>{label} ↗</Link></div>}
 </div></div>
 <nav aria-label="Inside POWERFUL" className="grid sm:grid-cols-3 gap-px bg-neutral-600">
 {[['Careers','Who’s hiring?','/Jobs'],['Marketplace','Find a creative team','/democracydirectory/marketplace'],['Directory','Meet the organizations','/democracydirectory']].map(([k,t,u])=><Link key={k} to={u} className="bg-neutral-950 p-4 hover:underline"><span className="text-xs uppercase tracking-widest" style={{color}}>{k}</span><span className="flex justify-between font-bold text-lg">{t}<ArrowUpRight/></span></Link>)}
 </nav>
 </div></section>
}