import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Monitor, Store, Users } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";
import FairSection from "@/components/careerfairs/FairSection";
import FairFormatCard from "@/components/careerfairs/FairFormatCard";

const FAIR_URL = "/talent-in-transition/career-fair";
const SURVEY_URL = "https://survey.gainpower.org/";
const CONTACT_EMAIL = "events@gainpower.org";
const POST_JOBS_URL = "/post-a-job";
const SPONSOR_URL = "/talent-in-transition/sponsor";

const BTN = "inline-flex items-center gap-2 border-2 rounded-full px-5 py-3 text-xs font-black uppercase tracking-wider transition-transform hover:-translate-y-0.5";

const STEPS = [
  ["Organizations take a booth", "Employers, career coaches, and advisors reserve a booth in the format that fits: text, video, a webinar, or a content-only table."],
  ["Openings and people are lined up", "Employers post what they are hiring for and say who will staff the booth. Candidates see the openings before the fair opens."],
  ["Everyone meets, live", "Candidates drop résumés, talk one-to-one with a rep, join group sessions, and get advice from people already doing the work."],
];

const FORMATS = [
  { title: "Text, video & audio chat", tag: "Free", color: "#12ccf7", body: "One-to-one conversations. Starts as a text chat, and the rep can switch to video or audio." },
  { title: "Group video", tag: "Free", color: "#48f1d0", body: "Talk with more than one candidate at a time. Built for info sessions and AMAs." },
  { title: "Webinar booth", tag: "Sponsors", color: "#F720BB", body: "Offer a presentation or training to every attendee, with a text chat built in." },
  { title: "Content only", tag: "Sponsors", color: "#bffa30", body: "Post jobs or materials in a booth where attendees can drop off résumés and notes, no staffing needed." },
];

const STATS = [
  ["300+", "attendees at each of our first three virtual events"],
  ["100,000+", "democracy professionals reached across our platforms and programs"],
  ["6,911*", "employers who have used our Career Center since 2020"],
  ["22+ years", "building professional community for democracy workers"],
];

const WHY = [
  ["It's about more than hiring.", "Your presence tells candidates that progressive careers are real, accessible, and worth pursuing, whether you have hundreds of roles or one internship."],
  ["It opens doors.", "Many people want to work on democracy but don't have insider connections. A fair gives them a first look inside the movement."],
  ["It keeps good people in the movement.", "If a candidate isn't right for your openings, you can point them to a partner organization. That builds goodwill across the ecosystem."],
];

const BEYOND = [
  ["RootsCamp", "The movement's 20-year unconference, with debriefs that capture this cycle's lessons and build relationships for 2028.", "https://rootscamp.app/"],
  ["Democracy.University", "Nonpartisan manuals, short lessons, live training, and educational videos through Global GAIN, a 501(c)(3).", "https://democracy.university/"],
  ["LaborUnions.org", "Our newest project linking our political community with organized labor, starting with union jobs from nationals to locals.", "https://laborunions.org/"],
];

export default function ProgramCareerFairs() {
  return (
    <div className="bg-white">
      <PageMeta
        title="Virtual Career Fairs"
        description="GAIN Power's virtual career fairs connect progressive organizations with the people who run campaigns. See the December 16, 2026 Jobs, Advice & Coaching Fair, post a job, or tell us what your team needs."
      />

      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <p className="text-[#bffa30] text-[10px] font-black uppercase tracking-[0.3em]">GAIN Power programs</p>
          <h1 className="font-display uppercase text-5xl sm:text-7xl leading-[0.92] mt-3">
            <span className="text-[#12ccf7]">Virtual</span> <span className="text-white">career</span>
            <br />
            <span className="text-[#bffa30]">fairs</span>
          </h1>
          <p className="text-white/70 max-w-2xl mt-5 leading-relaxed">
            We put progressive organizations and the people who run campaigns in the same room, online: real
            conversations, real openings, and advice from people already doing the work.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={FAIR_URL} className={`${BTN} border-black bg-[#12ccf7] text-black`}>
              See the December 16 fair <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to={POST_JOBS_URL} className={`${BTN} border-black bg-[#bffa30] text-black`}>
              Post a job now <ArrowRight className="w-4 h-4" />
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${BTN} border-white/40 text-white`}>
              Ask about the next fair
            </a>
          </div>
          <p className="mt-6 inline-flex items-start gap-2 text-xs text-white/60 border border-white/20 rounded-xl px-3 py-2 max-w-2xl">
            <CalendarDays className="w-4 h-4 shrink-0 text-[#12ccf7]" />
            <span>
              The Jobs, Advice &amp; Coaching Fair took place on Wednesday, December 16, 2026. Our next fair dates will
              be announced here.
            </span>
          </p>
        </div>
      </section>

      <FairSection
        eyebrow="How a fair works"
        title="Three steps, all online"
        intro="Every fair runs the same way. A future fair's registration will be announced once its date is set."
      >
        <div className="grid sm:grid-cols-3 gap-4">
          {STEPS.map(([title, body], i) => (
            <div key={title} className="border-2 border-black rounded-2xl p-5 bg-white">
              <span className="font-display text-4xl leading-none text-[#144fd9]">0{i + 1}</span>
              <h3 className="font-black text-base mt-3">{title}</h3>
              <p className="text-sm text-black/60 mt-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </FairSection>

      <FairSection
        eyebrow="Booths"
        title="Ways to take part"
        intro="These are the booth formats from the December 16, 2026 fair. Free booths are open to employers, career advisors, and coaches; sponsor booths come with sponsorship."
        className="pt-0"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FORMATS.map((f) => (
            <FairFormatCard key={f.title} {...f} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {["Interview for jobs now", "Interview for jobs later", "Career counseling", "Résumé reviews & advice", "Ask Me Anything", "Training session"].map((a) => (
            <span key={a} className="text-xs font-bold px-3 py-2 rounded-full border-2 border-black/10 bg-black/[0.03]">{a}</span>
          ))}
        </div>
      </FairSection>

      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map(([n, label]) => (
            <div key={label}>
              <strong className="block font-display text-4xl sm:text-5xl leading-none text-[#12ccf7]">{n}</strong>
              <span className="block mt-2 text-sm text-white/60 leading-snug">{label}</span>
            </div>
          ))}
        </div>
        <p className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 text-[11px] text-white/35">
          *As of Nov. 17, 2026. Other figures as of Nov. 17–18, 2026. Source: GAIN Power platform and program data.
        </p>
      </section>

      <FairSection
        eyebrow="December 16, 2026"
        title="The Jobs, Advice & Coaching Fair"
        intro="That fair is over. Registration for it is closed, and everything from it still lives on its own page."
      >
        <div className="border-2 border-black rounded-3xl shadow-[6px_6px_0_#000] overflow-hidden">
          <div className="h-2 bg-[#F720BB]" aria-hidden="true" />
          <div className="p-6 sm:p-8 grid lg:grid-cols-[1.4fr_1fr] gap-6">
            <div>
              <p className="font-black text-lg">Held Wednesday, December 16, 2026 · 12:00–3:00 PM ET · Virtual</p>
              <p className="text-sm text-black/60 mt-3 leading-relaxed">
                Employers, career coaches, and advisors met the people who ran the midterms. The booth formats,
                sessions, and the rest of the story are on the fair page.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={FAIR_URL} className={`${BTN} border-black bg-black text-white`}>
                  See the fair page <ArrowRight className="w-4 h-4" />
                </Link>
                <a href={SURVEY_URL} target="_blank" rel="noopener noreferrer" className={`${BTN} border-black bg-[#48f1d0] text-black`}>
                  Take the survey <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="border-2 border-black/10 rounded-2xl p-5 bg-[#f7f6f2]">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#144fd9]">Talk to our team</p>
              <p className="text-sm text-black/60 mt-2 leading-relaxed">
                Questions about the fair, about hiring, or about the next one? Write to us and a person will reply.
              </p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1 text-sm font-black mt-3 hover:underline">
                {CONTACT_EMAIL} <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </FairSection>

      <FairSection
        eyebrow="Why it matters"
        title="Why organizations join"
        className="pt-0"
      >
        <div className="grid sm:grid-cols-3 gap-5">
          {WHY.map(([title, body], i) => (
            <div key={title} className="flex gap-3 items-start">
              <span
                className="shrink-0 w-3 h-3 rounded-full mt-1.5"
                style={{ backgroundColor: ["#12ccf7", "#F720BB", "#bffa30"][i] }}
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed">
                <strong className="font-black">{title}</strong> {body}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-start gap-3 border-2 border-black/10 rounded-2xl p-5 bg-black/[0.02]">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-[#144fd9]" />
          <p className="text-sm text-black/60 leading-relaxed">
            <strong className="font-black text-black">Who takes part:</strong> campaigns and political committees,
            advocacy and nonprofit groups, labor and unions, consulting firms and political vendors, public sector
            offices, training programs, and journalism and media.
          </p>
        </div>
      </FairSection>

      <FairSection eyebrow="Year-round" title="Beyond the fair" className="pt-0">
        <div className="grid sm:grid-cols-3 gap-4">
          {BEYOND.map(([title, body, href]) => (
            <article key={title} className="border-2 border-black rounded-2xl p-5 bg-white flex flex-col">
              <h3 className="font-display uppercase text-xl leading-none">{title}</h3>
              <p className="text-sm text-black/60 mt-2 leading-relaxed flex-1">{body}</p>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-black mt-4 hover:underline"
              >
                Learn more <ArrowUpRight className="w-3 h-3" />
              </a>
            </article>
          ))}
        </div>
      </FairSection>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-black text-white rounded-3xl p-7 sm:p-9">
          <div className="flex items-center gap-2 text-[#bffa30]">
            <Monitor className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">While you wait for the next fair</span>
          </div>
          <h2 className="font-display uppercase text-3xl sm:text-4xl leading-none mt-2">Hiring now? Start today.</h2>
          <p className="text-white/65 text-sm mt-3 max-w-2xl leading-relaxed">
            The December 16, 2026 fair is past. For hiring today, post your openings on the Career Center. You can
            also sponsor the programs that keep people in the work, or tell us what your team needs. A fair is one
            moment; the hiring happens all year.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={POST_JOBS_URL} className={`${BTN} border-black bg-[#12ccf7] text-black`}>
              Post a job <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to={SPONSOR_URL} className={`${BTN} border-black bg-[#bffa30] text-black`}>
              Sponsor the series <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/BecomeAdvisor" className={`${BTN} border-white/40 text-white`}>
              <Users className="w-4 h-4" /> Become an advisor
            </Link>
            <Link to="/democracydirectory/marketplace" className={`${BTN} border-white/40 text-white`}>
              <Store className="w-4 h-4" /> Sell services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}