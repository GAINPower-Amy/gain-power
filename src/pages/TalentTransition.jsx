import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Briefcase, CalendarDays, CheckCircle2, HeartHandshake, HeartPulse, MapPin, Search, Users, BookOpen, Printer } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { publicList } from "@/lib/publicContent";
import PageMeta from "@/components/shared/PageMeta";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import RegisterTakeover from "@/components/talent/RegisterTakeover";
import PostElectionProgramHeader, { PARTNER_LOGOS } from "@/components/talent/PostElectionProgramHeader";
import EventCard from "@/components/shared/EventCard";
import { CAMPAIGN_PHOTOS, SERIES_BLURB, SERIES_HERO_PHOTO, SERIES_SLUG } from "@/lib/postElectionSeries";
import { CHECKLIST, OFFICIAL, PROGRAM_PLAN, RESOURCES, SOURCE_REVIEW_DATE, STATES, TASK_FORCE_ROLES } from "@/data/talentTransition";
import "./TalentTransition.css";

const ROOT = "/talent-in-transition";
// Free, public 14-part training series — open to everyone, no login required.
const PROGRAM_URL = "/program/2026-post-election-training-series-in-partnership-with-dnc-arena";
const TOMMANATOS_EVENT_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSfmod6xnsWwRb_aQSKtWkNUdrZ8ACVXRUCLr9eYRb1TfB1Ouw/viewform";
const SECTION_TITLES = { essentials: "Take care of the essentials", states: "Find support where you are", careers: "Your next chapter starts here", events: "Learn, meet people, and move forward", partners: "Partner programs", community: "You belong in this community", resources: "Explore the resource library", plan: "A plan for the transition" };
// Partner-run programs. Each card sends the visitor to the partner's own site.
const PARTNERS = [
  ["Tom Manatos Jobs", "https://www.tommanatosjobs.com/", Briefcase, "Daily job listings across Capitol Hill, campaigns, nonprofits, and the private sector, plus career advice, a newsletter, and a free post-election job panel for people in transition."],
  ["Mind the Movement", "https://mindthemovement.org/", HeartPulse, "Free and low-cost mental health care, peer support groups, and resources for campaign staff, organizers, and other democracy workers."],
  ["Deadline Extended! 2026 Progressive Talent Pipeline Endorsement", "https://progressivetalentpipeline.org", Users, "Progressive Talent Pipeline is a program that identifies, trains, and endorses candidates interested in applying for roles in Congress and government agencies. Deadline has been extended to November 15, 2026.", "2026-11-16"],
  ["Arena · Job Search Accelerator", "https://arena.run/job-search", Briefcase, "Career support after the midterms: networking events, résumé workshops, coaching, job search tools, and a virtual careers fair."],
  ["DNC · Post-Election Training", "https://platform.winnable.app/events/2026-post-election-training-i0c8fg70", CalendarDays, "Register for the DNC's free post-election training sessions, offered in partnership with Arena and GAIN Power."],
  ["Lauren Gepford · Coaching and Career Resources", "https://www.laurengepford.com/job-resources", BookOpen, "A living resource list and coaching for Democratic campaign, party, and civic staff who are job hunting or figuring out what's next: job boards, résumé and interview guidance, trackers, and one-on-one career coaching."],
];
// Free virtual workshop for operatives in transition, hosted by Lauren Gepford.
const GEPFORD_WORKSHOP_REGISTER = "https://us06web.zoom.us/meeting/register/tLlqqMP6TD-2nsEvB2gnSQ#/registration";
const GEPFORD_WORKSHOP_IMAGE = "https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/6aabec675_gepford-what-actually-mattered.png";
// The card comes down once the workshop day has passed (Central time).
const isGepfordWorkshopUpcoming = () => new Date() < new Date("2026-11-12T00:00:00-06:00");
function GepfordWorkshopCard() {
 return <section className="tt-card tt-partner-series mb-6">
  <img className="tt-partner-media" src={GEPFORD_WORKSHOP_IMAGE} alt="What Actually Mattered This Cycle? A thinking blue donkey in red sneakers."/>
  <CalendarDays className="tt-blue" size={23}/>
  <span className="tt-tag">Partner event · Free workshop</span>
  <h3>Lauren Gepford · What Actually Mattered This Cycle?</h3>
  <p>A free, 90-minute personal strategy workshop for Democratic operatives on <strong>Wednesday, November 11 at 6:30 pm CT</strong> on Zoom. Using a simple Life Blueprint framework, you will map what matters to you now, why you do this work, and how to shape your days and weeks around it through the end of the year.</p>
  <p className="tt-small">Free to attend. Registration runs through Zoom. The Bridge, Lauren's 8-week group coaching cohort for operatives, is detailed on the same page.</p>
  <Action to={GEPFORD_WORKSHOP_REGISTER} external>Register for the workshop</Action>
 </section>;
}
const NEEDS = ["Health coverage", "Unemployment / practical support", "Résumé / interviews", "Job opportunities", "Career fairs", "Networking / mentorship", "Professional development", "Rest / wellbeing"];
const CONTRIBUTIONS = ["Resource review", "Career coaching / mentoring", "Employer / recruiter", "State / community connector", "Session hosting", "Participant perspective"];
const join = (section = "") => ROOT + (section ? "/" + section : "");
const safeExternal = value => { try { const u = new URL(value); return u.protocol === "https:" ? u.href : null; } catch { return null; } };

function Action({ to, children, secondary = false, external = false }) {
  const className = secondary ? "tt-button tt-button-secondary" : "tt-button";
  return external ? <a className={className} href={safeExternal(to) || "#"} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={16}/></a>
    : <Link className={className} to={to}>{children}<ArrowRight size={16}/></Link>;
}
function ResourceCard({ title, description, url, provider, category }) {
  const href = safeExternal(url);
  return <article className="tt-card tt-resource">
    {category && <span className="tt-tag">{category}</span>}
    <h3>{title}</h3><p>{description}</p>
    <div className="tt-resource-bottom"><span>{provider}</span>{href && <a href={href} target="_blank" rel="noopener noreferrer">Visit resource <ArrowUpRight size={15}/><span className="sr-only">: {title} (opens in a new tab)</span></a>}</div>
  </article>;
}
function Intro({ eyebrow, title, children }) { return <header className="tt-intro"><p className="tt-eyebrow">{eyebrow || "Talent in Transition"}</p><h1>{title}</h1><p className="tt-lead">{children}</p></header>; }
function StateSelect({ id, label, value, onChange, required = false }) {
 return <div><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={e => onChange(e.target.value)} required={required}><option value="">Choose a state or territory</option><optgroup label="States & District of Columbia">{STATES.filter(s => !s.territory).map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</optgroup><optgroup label="U.S. territories">{STATES.filter(s => s.territory).map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</optgroup></select></div>;
}
function Checklists({ compact = false }) {
 const [checked, setChecked] = useState([]);
 const items = CHECKLIST.flatMap(p => p.items);
 return <div className="tt-checklists">
  {!compact && <div className="tt-checklist-toolbar"><p>{checked.length} of {items.length} steps checked · progress lasts for this visit</p><button onClick={() => window.print()} className="tt-text-button"><Printer size={16}/> Print checklist</button></div>}
  {(compact ? CHECKLIST.slice(0, 1) : CHECKLIST).map((phase, p) => <section className="tt-card" key={phase.phase}><div className="tt-step-label"><span>{String(p + 1).padStart(2, "0")}</span><h3>{phase.phase}</h3></div><div className="tt-checklist-items">{phase.items.map(item => <label key={item} className={checked.includes(item) ? "tt-checked" : ""}><input type="checkbox" checked={checked.includes(item)} onChange={() => setChecked(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item])}/><span>{item}</span></label>)}</div></section>)}
 </div>;
}
function Home() {
 const cards = [
  ["essentials", HeartPulse, "Take care of yourself", "Health coverage, unemployment, a transition checklist, and help with immediate needs.", "Practical help", "mint"],
  ["careers", Briefcase, "Find your next opportunity", "Jobs, résumé support, career fairs, and pathways into the work you care about.", "Explore careers", "blue"],
  ["community", Users, "Stay connected", "Professional networking, peer support, mentors, and a community that values your experience.", "Find your people", "pink"],
  ["resources", BookOpen, "Build your next chapter", "Training, career planning, and resources you can explore at your own pace.", "Browse resources", "lime"]
 ];
 return <>
  <section className="tt-hero tt-hero-photo"><div className="tt-hero-bg" aria-hidden="true"/><div className="tt-hero-copy"><p className="tt-eyebrow">GAIN Power · Post-election support</p><h1>Your campaign ends.<br/><span>Your impact continues.</span></h1><p>You have put your talent to work for democracy. We are here to help you take care of yourself, stay connected, and find your next step.</p><div className="tt-actions"><Action to={join("essentials")}>Start with what you need</Action><Action to={join("states")} secondary>Find state resources</Action></div><div className="tt-hero-note"><CheckCircle2 size={16}/> Practical resources are free to browse.</div></div>
  <div className="tt-hero-panel"><span className="tt-orbit-circle tt-orbit-one"/><span className="tt-orbit-circle tt-orbit-two"/><a className="tt-panel-graphic-link" href="https://win.dnc.org/2026-post-election-training" target="_blank" rel="noopener noreferrer"><img className="tt-panel-graphic" src="https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/6d7d701fe_DNCxArenaPostElectionSeries-Winnable.png" alt="2026 Post-Election Series, in partnership with the DNC, Arena, and GAIN Power. Register at win.dnc.org/2026-post-election-training." /></a></div></section>
  <section className="tt-callout tt-callout-photo-1"><div className="tt-callout-bg" aria-hidden="true"/><div><p className="tt-eyebrow">Free · 14 parts</p><h2>Post-Election Training Series with the DNC and Arena</h2><p>Skill-building workshops, job search support, and networking that connect 2026 campaign staff with what comes next.</p></div><Action to={PROGRAM_URL}>See the full series</Action></section>
  <section className="tt-section"><div className="tt-section-heading"><div><p className="tt-eyebrow">One step at a time</p><h2>What would help right now?</h2></div></div><div className="tt-grid tt-grid-four">{cards.map(([section, Icon, title, description, cta, color]) => <Link className={"tt-card tt-path-card tt-accent-" + color} to={join(section)} key={section}><span className="tt-icon"><Icon size={24}/></span><h3>{title}</h3><p>{description}</p><span className="tt-card-link">{cta}<ArrowRight size={17}/></span></Link>)}</div></section>
  <section className="tt-state-banner"><div><MapPin size={28}/><div><h2>Support, wherever you are.</h2><p>Find official benefits guidance for all 50 states, DC, and U.S. territories.</p></div></div><Action to={join("states")}>Choose your location</Action></section>
  <section className="tt-section tt-home-split"><div><p className="tt-eyebrow">Before the campaign closes</p><h2>A few things to do now.</h2><p>Keep your employment records, confirm benefits dates, and stay in touch with colleagues. Start small; the full checklist is here when you need it.</p><Action to={join("essentials")} secondary>Open the transition checklist</Action></div><Checklists compact/></section>
 </>;
}
function Essentials() {
 return <><Intro title={SECTION_TITLES.essentials}>Start with your health, income, and wellbeing. Use this checklist at your own pace and follow official guidance for your situation.</Intro>
 <div className="tt-grid tt-grid-three">{RESOURCES.filter(r => r.category === "Essentials").slice(0, 3).map(r => <ResourceCard key={r.title} {...r}/>)}</div>
 <div className="tt-notice"><HeartPulse size={22}/><div><h3>Confirm when your health coverage ends.</h3><p>Losing qualifying job-based coverage can open a Special Enrollment Period. HealthCare.gov generally allows enrollment within 60 days before or after coverage loss. Confirm your deadline and new coverage start date with the marketplace; compare COBRA and Medicaid options too.</p><a href={OFFICIAL.coverageLoss} target="_blank" rel="noopener noreferrer">Read the official coverage-loss guidance ↗</a></div></div>
 <section className="tt-section"><div className="tt-section-heading"><div><p className="tt-eyebrow">A manageable checklist</p><h2>From campaign closeout to your next step.</h2></div></div><Checklists/></section>
 <div className="tt-grid tt-grid-two"><section className="tt-card"><h3>Make a short-term money plan.</h3><p>List essential bills, cash available, final pay, and reimbursements. Set a realistic weekly spending plan and decide when to explore temporary work or assistance. Check state reporting rules if you earn money while claiming unemployment.</p><Action to={join("states")} secondary>Find practical support</Action></section><section className="tt-card"><h3>Recovery is part of the transition.</h3><p>Make room for sleep, medical care, time with people you trust, and life outside work. You are welcome here whether you are ready to apply today or need time to recover.</p><Action to={join("community")} secondary>Stay connected</Action></section></div>
 <p className="tt-source-note">Official guidance sources reviewed October 5, 2026. State agencies and health marketplaces determine eligibility and current deadlines.</p></>;
}
function StateResources() {
 const [params, setParams] = useSearchParams();
 const residence = params.get("state") || "";
 const work = params.get("work") || residence;
 const resident = STATES.find(s => s.code === residence);
 const worked = STATES.find(s => s.code === work);
 const change = (key, value) => { const next = new URLSearchParams(params); value ? next.set(key, value) : next.delete(key); setParams(next); };
 return <><Intro title={SECTION_TITLES.states}>Choose where you live and where you worked. They may point to different benefits agencies, especially if you moved for a campaign.</Intro>
 <div className="tt-card tt-location-form"><StateSelect id="tt-residence" label="Where do you live now?" value={residence} onChange={v => change("state", v)}/><StateSelect id="tt-work" label="Where did you work?" value={work} onChange={v => change("work", v)}/></div>
 {resident ? <section className="tt-section" aria-live="polite"><p className="tt-eyebrow">{resident.name} · Official starting points</p><h2>Start here for {resident.name}.</h2>
 {resident.territory && <div className="tt-notice"><MapPin size={22}/><p>Territory programs differ from state programs. Use the official territory contacts below; do not assume state Marketplace or unemployment rules apply.</p></div>}
 <div className="tt-grid tt-grid-two">
  <ResourceCard title={"Unemployment: " + (worked?.name || resident.name)} description={"Use the official claim navigator and enter your work history, including " + (worked?.name || resident.name) + ". It directs you to the appropriate agency. This link is a navigator, not an application."} provider="U.S. Department of Labor" url={OFFICIAL.unemployment}/>
  <ResourceCard title={"Health coverage: " + resident.name} description={resident.territory ? "Choose your territory in the official coverage directory for the correct local guidance." : "Choose " + resident.name + " in HealthCare.gov's state directory to reach the current enrollment website. Confirm whether you need 2026 or 2027 coverage."} provider="HealthCare.gov · State & territory directory" url={OFFICIAL.marketplace}/>
  <ResourceCard title="Medicaid and CHIP" description={"Find the " + resident.name + " contacts for enrollment, eligibility questions, and local assistance in the federal directory."} provider="Medicaid.gov · Official contacts" url={OFFICIAL.medicaid}/>
  <ResourceCard title="Food, housing, and other assistance" description="Use the official benefits finder to explore support programs and their eligibility and application requirements." provider="USAGov" url={OFFICIAL.benefits}/>
 </div><div className="tt-notice"><MapPin size={22}/><div><h3>Moved or worked across state lines?</h3><p>Unemployment generally starts with the state where you worked. Ask a state agency for guidance if you worked in multiple states or worked remotely. Your residence selection does not determine eligibility.</p><a href={OFFICIAL.unemploymentRules} target="_blank" rel="noopener noreferrer">Official multi-state guidance ↗</a></div></div>
 {residence === "OR" && <div className="tt-notice"><p>Oregon: HealthCare.gov says to continue using its site for 2026 coverage. Starting November 1, use ExploreHealthOR.gov for 2027 enrollment. Follow the current state directory for the correct coverage year.</p></div>}
 <p className="tt-source-note">Directory sources reviewed {SOURCE_REVIEW_DATE}. These official directories keep application links current; select your state again on the linked site. <Link to={join("community") + "?intent=correction"}>Report a resource issue</Link>.</p></section> : <div className="tt-empty"><MapPin size={38}/><h2>Choose your location to get started.</h2><p>All 50 states, Washington, DC, and five U.S. territories are included.</p></div>}
 <section className="tt-section"><h2>More help preparing your applications.</h2><p className="tt-lead">Have employment dates, pay records, employer contact details, and coverage-loss notices ready. Provide sensitive documents only to the official agency, not to GAIN Power.</p><Action to={join("essentials")} secondary>Open the checklist</Action></section></>;
}
function Careers() {
 const paths=[["https://careercenter.gainpower.org/", "Browse jobs", "Explore the GAIN Power Career Center and employers hiring across democracy work.", true],["/ResumeReview","Strengthen your résumé","Use the existing résumé review tools. Member access may be required."],["/CareerExplorer","Explore career pathways","Consider advocacy, unions, government, nonprofits, media, and consulting. Member access may be required."],["/InterviewSimulator","Prepare for interviews","Practice describing your skills, experience, and accomplishments. Member access may be required."],["/people?tab=advisors","Find career guidance","Explore advisors and professional connections. Member details remain protected."],[join("career-fair"),"Career fairs","Jobs, Advice & Coaching Fair on Dec. 7 and Dec. 16: meet employers, coaches, and advisors."]];
 return <><Intro title={SECTION_TITLES.careers}>Your campaign experience can take you into many kinds of democracy work. Explore opportunities, sharpen your materials, and make a plan that fits your life.</Intro><div className="tt-grid tt-grid-three">{paths.map(([to,title,description,external])=><section className="tt-card tt-career-card" key={to}><Briefcase className="tt-blue" size={23}/><h3>{title}</h3><p>{description}</p><Action to={to} secondary external={external}>Explore</Action></section>)}</div>
 <section className="tt-section"><h2>Choose a direction, without closing doors.</h2><div className="tt-grid tt-grid-two">{[["Campaigns and political organizations","Apply your experience to organizing, operations, fundraising, communications, research, and future campaigns."],["Advocacy, nonprofits, and labor","Bring campaign skills into issue organizing, membership, development, public engagement, and year-round advocacy."],["Government and governing","Explore legislative, local government, constituent services, policy, and public administration roles."],["Consulting, media, and technology","Consider firms, independent practice, civic tools, research, creative work, and democracy-focused media."]].map(([title,description])=><section className="tt-card" key={title}><h3>{title}</h3><p>{description}</p></section>)}</div></section>
 <section className="tt-callout tt-callout-photo-2"><div className="tt-callout-bg" aria-hidden="true"/><div><h2>Your next role needs to work for you, too.</h2><p>Consider pay, benefits, stability, geography, caregiving, accessibility, and workplace culture. Temporary work or a pause can be part of a sustainable career.</p></div><Action to={join("community") + "?intent=support"}>Tell us what would help</Action></section></>;
}
function Sessions() {
 const { data: events = [], isLoading, isError } = useQuery({queryKey:["talent-transition-series-events",SERIES_SLUG],queryFn:()=>publicList("Event", {program_slug:SERIES_SLUG}, "start_time", 100),staleTime:60000});
 const { upcoming, past } = useMemo(() => {
  const now = Date.now();
  const sorted = [...events].sort((a,b)=>new Date(a.start_time)-new Date(b.start_time));
  const finished = sorted.filter(e=>new Date(e.end_time || e.start_time).getTime()<now);
  return {
   upcoming: sorted.filter(e=>new Date(e.end_time || e.start_time).getTime()>=now),
   past: [...finished].reverse(),
  };
 }, [events]);
 return <><PostElectionProgramHeader photo={SERIES_HERO_PHOTO}/>
 <img src={PARTNER_LOGOS} alt="In partnership: the Democratic National Committee, Arena, and GAIN Power" className="tt-logo-band"/>
 <p className="tt-series-blurb">{SERIES_BLURB}</p>
 {CAMPAIGN_PHOTOS.length>1&&<div className="tt-photo-strips">{CAMPAIGN_PHOTOS.slice(1).map(photo=><div className="tt-photo-strip" key={photo}><span className="tt-photo-strip-img" style={{backgroundImage:`url(${photo})`}} aria-hidden="true"/></div>)}</div>}
 {isLoading?<div className="tt-event-loading">{[0,1,2].map(i=><div className="tt-skeleton" key={i}/>)}</div>:isError?<div className="tt-empty"><p>We could not load the event list. You can still browse the main events calendar.</p><Action to="/events" secondary>Open the calendar</Action></div>:!events.length?<div className="tt-empty"><CalendarDays size={36}/><h3>Dates are being organized.</h3><p>No sessions in the series are published yet. Share your interests below so we can shape the program around what you need.</p><Action to={join("community") + "?intent=updates"}>Register interest</Action></div>:<>
  {!!upcoming.length&&<section className="tt-section"><h2 className="tt-event-heading">Upcoming · {upcoming.length}</h2><div className="tt-event-list">{upcoming.map(e=><EventCard key={e.id} event={e} showHost={false}/>)}</div></section>}
  {!!past.length&&<section className="tt-section"><h2>Past · {past.length}</h2><div className="tt-event-list tt-event-list-past">{past.map(e=><EventCard key={e.id} event={e} showHost={false}/>)}</div></section>}
 </>}
 </>;
}
function Partners() {
 return <><Intro title={SECTION_TITLES.partners}>These organizations run their own programs for the people who power democracy. Each link takes you to the partner's site.</Intro>
 {isGepfordWorkshopUpcoming() && <GepfordWorkshopCard/>}
 <div className="tt-grid tt-grid-three">{PARTNERS.filter(([, , , , expiresAt])=>!expiresAt || new Date() < new Date(expiresAt + "T00:00:00")).map(([title, url, Icon, description])=><section className="tt-card" key={url}><Icon className="tt-blue" size={23}/><h3>{title}</h3><p>{description}</p><Action to={url} external secondary>Visit program</Action></section>)}</div>
 <section className="tt-card tt-partner-series mt-6"><Briefcase className="tt-blue" size={23}/><span className="tt-tag">Partner event · Washington, DC</span><h3>Tom Manatos Jobs · Finding a Job in DC During Transition</h3><p>Tom Manatos Jobs hosts a post-election job panel on <strong>Tuesday, November 17 at 6:30 pm</strong> at Paul Hastings LLP, 2050 M Street NW, Washington, DC. A bipartisan lineup of experts with experience on Capitol Hill, presidential and congressional campaigns, nonprofits, and the private sector shares tips on landing your next position, with time for your questions.</p><p className="tt-small">Free to attend. Registration runs through Tom Manatos Jobs and requires a Google account.</p><Action to={TOMMANATOS_EVENT_FORM} external>Reserve your spot</Action></section>
 <section className="tt-card tt-partner-series mt-6"><CalendarDays className="tt-blue" size={23}/><h3>Post-Election Training Series · DNC, Arena, and GAIN Power</h3><p>A 14-part program with GAIN Power, the DNC, and Arena: skill-building workshops, résumé reviews, LinkedIn sessions, and panels on what comes next. Free.</p><Action to={PROGRAM_URL}>See all 14 events</Action></section>
 <div className="tt-actions"><Action to={join("submit")} secondary>Submit a partner organization, resource, or event</Action></div>
 </>;
}
function InterestForm({ helping = false }) {
 const { user, isAuthenticated, isLoadingAuth, gainAccount } = useAuth();
 const profile = gainAccount?.profile;
 const isMember = isAuthenticated && profile && profile.status === "approved";
 const [params]=useSearchParams();
 const requestedIntent=params.get("intent");
 const initialIntent=["support","updates","task_force","employer","resource","correction"].includes(requestedIntent)?requestedIntent:(helping?"task_force":"support");
 const blankForm={name:profile?.full_name||"",email:profile?.user_email||"",state:"",intent:initialIntent,interests:[],message:"",consent:false,company:""};
 const [form,setForm]=useState(blankForm);
 const [status,setStatus]=useState("idle"); const [error,setError]=useState("");
 const update=(key,value)=>setForm(prev=>({...prev,[key]:value}));
 const submit=async e=>{e.preventDefault();setError("");setStatus("saving");try{const response=await base44.functions.invoke("submitTalentTransitionInterest",form);const data=response?.data||response;if(!data?.success)throw new Error(data?.error||"not_saved");setStatus("done");}catch(err){setStatus("idle");setError(err?.message&&err.message!=="not_saved"?err.message:"We could not save your request. Please try again, or email info@gainpower.org.");}};
 if(isLoadingAuth)return <div className="tt-card tt-interest-form"><p className="tt-small">Checking your account…</p></div>;
 if(!isAuthenticated)return <div className="tt-card tt-interest-form"><h3>{helping?"Join the community effort":"Tell us what would help"}</h3><p>{helping?"To contribute through the Talent Task Force, sign in to your GAIN Power member account.":"To share what you need, sign in to your GAIN Power member account."}</p><div className="tt-actions"><Action to="/login">Sign in</Action><Action to="/Apply" secondary>Create a profile</Action></div><p className="tt-small">This form attaches to your member profile, so it is only available to members.</p></div>;
 if(!isMember)return <div className="tt-card tt-interest-form"><h3>{helping?"Join the community effort":"Tell us what would help"}</h3><p>{profile?.status==="pending_approval"?"Your member profile is awaiting approval. Once it is approved, you can submit this request.":"A GAIN Power member profile is required so this request attaches to you."}</p><div className="tt-actions"><Action to="/MemberProfileEdit">Complete your profile</Action>{profile?.status==="pending_approval"&&<Action to="/PendingApproval" secondary>Check status</Action>}</div></div>;
 if(status==="done")return <div className="tt-card tt-form-success" role="status"><CheckCircle2 size={42}/><h3>Your interest has been received.</h3><p>The GAIN Power team can review your request from your member profile. This does not make your information public or enroll you in an email mailing list.</p><button className="tt-text-button" onClick={()=>{setStatus("idle");setForm(blankForm);}}>Submit another request</button></div>;
 return <form onSubmit={submit} className="tt-card tt-interest-form"><h3>{helping?"Join the community effort":"Tell us what would help"}</h3><p>{helping?"Choose how you would like to contribute. You can also suggest a resource or report a problem.":"Share your interests so GAIN Power can plan useful support and follow up with you."}</p>
 <div className="tt-grid tt-grid-two"><div><label htmlFor="tt-name">Name *</label><input id="tt-name" required maxLength={120} autoComplete="name" value={form.name} onChange={e=>update("name",e.target.value)}/></div><div><label htmlFor="tt-email">Personal email *</label><input id="tt-email" type="email" required maxLength={254} autoComplete="email" value={form.email} onChange={e=>update("email",e.target.value)}/></div></div>
 <StateSelect id="tt-interest-state" label="State or territory (optional)" value={form.state} onChange={v=>update("state",v)}/>
 <div><label htmlFor="tt-intent">I would like to…</label><select id="tt-intent" value={form.intent} onChange={e=>update("intent",e.target.value)}><option value="support">Request career or transition support</option><option value="updates">Hear about upcoming transition programs</option><option value="employer">Participate as an employer or recruiter</option><option value="resource">Suggest a resource</option><option value="correction">Report an outdated or broken resource</option></select></div>
 <fieldset><legend>{helping?"Ways I can contribute":"Support I am interested in"}</legend><div className="tt-choice-grid">{(helping?CONTRIBUTIONS:NEEDS).map(item=><label key={item}><input type="checkbox" checked={form.interests.includes(item)} onChange={()=>update("interests",form.interests.includes(item)?form.interests.filter(x=>x!==item):[...form.interests,item])}/>{item}</label>)}</div></fieldset>
 <div><label htmlFor="tt-message">Anything else? (optional)</label><textarea id="tt-message" rows={4} maxLength={2000} value={form.message} onChange={e=>update("message",e.target.value)} placeholder="Tell us about your interests, the help you need, or a resource to review."/><p className="tt-small">Please do not include health details, Social Security numbers, benefits documents, or confidential campaign information.</p></div>
 <div className="tt-honeypot" aria-hidden="true"><label htmlFor="tt-company">Leave this field empty</label><input id="tt-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={e=>update("company",e.target.value)}/></div>
 <label className="tt-consent"><input type="checkbox" required checked={form.consent} onChange={e=>update("consent",e.target.checked)}/><span>I agree that GAIN Power may store this request and contact me about it. This request is linked to my member profile and is visible to GAIN Power administrators, not publicly listed or shared with employers.</span></label>
 <p className="tt-small"><Link to="/privacy">Privacy policy</Link> · This form links to your member profile.</p>{error&&<p role="alert" className="tt-error">{error}</p>}<button className="tt-button" type="submit" disabled={status==="saving"}>{status==="saving"?"Saving…":"Submit interest"}<ArrowRight size={16}/></button>{user?.role==="admin"&&<Link to="/AdminTalentTransition" className="tt-small">Review Talent in Transition requests →</Link>}</form>;
}
function Community() {
 return <><Intro title={SECTION_TITLES.community}>You have skills, relationships, and experience worth carrying forward. Stay connected while you decide what comes next, including if you need time away.</Intro>
 <div className="tt-grid tt-grid-three">{[["/people","Professional networking","Reconnect with colleagues and meet people across the democracy community."],["/OfficeHours","Mentorship & office hours","Explore existing advising and office-hour opportunities. Member access may be required."],["/events","Community gatherings","Browse published events and find conversations that fit your interests."]].map(([to,title,description])=><section className="tt-card" key={to}><Users size={23} className="tt-blue"/><h3>{title}</h3><p>{description}</p><Action to={to} secondary>Explore</Action></section>)}</div>
 <section className="tt-section tt-form-layout"><div><p className="tt-eyebrow">Shape the support</p><h2>What do you need next?</h2><p>Tell us where you are in your transition and which opportunities would help. You do not need to be ready to apply for jobs to participate.</p><p>We want to help you build a sustainable career in democracy work, with practical support and connections along the way.</p></div><InterestForm/></section></>;
}
function TaskForce() {
 return <><Intro title={SECTION_TITLES["task-force"]}>The Talent Task Force brings people together to support campaign workers through transition, expand opportunity, and keep experience in the democracy community.</Intro>
 <div className="tt-grid tt-grid-three">{TASK_FORCE_ROLES.map(([title,description])=><section className="tt-card" key={title}><HeartHandshake size={23} className="tt-blue"/><h3>{title}</h3><p>{description}</p></section>)}</div>
 <section className="tt-section tt-form-layout"><div><p className="tt-eyebrow">Bring what you can</p><h2>Small contributions can matter.</h2><p>Offer a résumé review, verify a state resource, introduce an employer, host a conversation, or tell us what the program is missing.</p><p>We will use interest submissions to organize follow-up. No automatic commitment, public profile, or employer sharing is created by this form.</p><Action to={join("plan")} secondary>See the support plan</Action></div><InterestForm helping/></section></>;
}
function Library() {
 const [search,setSearch]=useState("");const [category,setCategory]=useState("All");
 const results=RESOURCES.filter(r=>(category==="All"||r.category===category)&&[r.title,r.description,r.provider].join(" ").toLowerCase().includes(search.toLowerCase()));
 return <><Intro title={SECTION_TITLES.resources}>A focused starting library for practical support, jobs, learning, and connection. We link to original providers and official guidance.</Intro><div className="tt-library-filters"><label className="tt-search"><Search size={19}/><input aria-label="Search resources" placeholder="Search resources…" value={search} onChange={e=>setSearch(e.target.value)}/></label><select aria-label="Resource category" value={category} onChange={e=>setCategory(e.target.value)}>{["All","Essentials","Jobs","Learning","Community"].map(c=><option key={c}>{c}</option>)}</select></div><p className="tt-small" role="status">{results.length} resources</p><div className="tt-grid tt-grid-three">{results.map(r=><ResourceCard key={r.title} {...r}/>)}</div>{!results.length&&<div className="tt-empty"><h3>No matching resources.</h3><p>Try another word or category.</p><button className="tt-text-button" onClick={()=>{setSearch("");setCategory("All");}}>Clear filters</button></div>}<div className="tt-actions"><Action to="/resources" secondary>More GAIN Power resources</Action><Action to={join("community")+"?intent=resource"} secondary>Suggest a resource</Action></div></>;
}
function Plan() {return <><Intro title={SECTION_TITLES.plan}>A proposed support schedule from campaign closeout through the next chapter. Specific sessions and dates will appear in the events section as they are confirmed.</Intro><div className="tt-grid tt-grid-three">{PROGRAM_PLAN.map(([when,title,description],i)=><section className="tt-card" key={title}><span className="tt-tag">Stage {i+1} · {when}</span><h2>{title}</h2><p>{description}</p></section>)}</div><section className="tt-section"><h2>What success should look like.</h2><p>Useful help with immediate needs. Stronger professional connections. Interviews and new opportunities. Sustainable next steps in democracy work.</p><p>We aim to learn from voluntary follow-up at 30, 60, and 90 days, including what support was useful and what remains missing. Event attendance alone does not tell the whole story.</p><Action to={join("community")} secondary>Help shape the program</Action></section></>;}
export default function TalentTransition() {
 const { section }=useParams();const location=useLocation();
 useEffect(()=>{window.scrollTo(0,0);},[location.pathname]);
 const pages={essentials:Essentials,states:StateResources,careers:Careers,events:Sessions,partners:Partners,community:Community,resources:Library,plan:Plan};
 const Page=section?pages[section]:Home;
 return <>
  <PageMeta title={section?SECTION_TITLES[section]||"Talent in Transition":"Talent in Transition"} description="Post-election resources, state benefits guidance, career opportunities, professional networking, and support for the people who power democracy."/>
  <TalentTransitionShell activeSection={section}>
   {Page?<Page/>:<><Intro title="Let's find what you need.">This section is not available. Use the navigation above to explore Talent in Transition.</Intro><Action to={ROOT}>Back to the resource center</Action></>}
   <RegisterTakeover/>
   </TalentTransitionShell>
 </>;
}