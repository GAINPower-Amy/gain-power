import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, Monitor, CheckCircle2 } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";
import TalentTransitionShell, { SPONSOR_PAGE, DONATE_PAGE, PROGRAM_URL } from "@/components/talent/TalentTransitionShell";
import { SERIES_BLURB } from "@/lib/postElectionSeries";
import "./TalentTransitionCareerFair.css";

// Jobs, Advice & Coaching Fair (Dec. 7 and Dec. 16, 2026) for employers, career
// coaches, and advisors. Lives inside the campaignprofessionals.org microsite.
const REGISTER_URL = "https://airtable.com/appBxEqHTp5F1H5ZF/pagZQdwLwXqQQ2EdN/form";
// The same Airtable form, embedded so registrants stay on the microsite.
const REGISTER_EMBED_URL = "https://airtable.com/embed/appBxEqHTp5F1H5ZF/pagZQdwLwXqQQ2EdN/form";
const POST_JOBS_URL = "https://careercenter.gainpower.org/employer/login/?goto=%2Femployer%2Fpost%2F";
const JOB_SEEKER_URL = "https://app.brazenconnect.com/a/gain-power/e/28j0l";
const JOB_SEEKER_URL_DEC16 = "https://app.brazenconnect.com/events/QlKmW";
const SURVEY_URL = "https://survey.gainpower.org/";
const SPONSOR_SIGNUP_URL = "https://gainplan.org/sponsor";
const CONTACT_EMAIL = "events@gainpower.org";
const SHARE_IMAGE = "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/b98776fc18537e517587c59e313a5286_gain-power-arena-dnc-career-fair-share.png";
const HERO_PHOTO = "https://media.base44.com/images/public/6ac544b0203510a1e48f79de/e41ab6d95_lu-email-header-bg-v2.jpg";
const PARTNER_BANNER = "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/3e460cc05b972ffc3aa72e33c6175af1_gain-power-arena-dnc-partnership.png";
const STRIP_PHOTO = "https://media.base44.com/images/public/6ac544b0203510a1e48f79de/d363c99b0_lu-email-strip-top.jpg";

const BOOTHS = [
  { title: "Text, video & audio chat", tag: "Free", color: "cyan", body: "One-to-one conversations. Starts as a text chat, and your rep can switch to video or audio." },
  { title: "Group video", tag: "Free", color: "mint", body: "Talk with more than one candidate at a time. Great for info sessions and AMAs." },
  { title: "Webinar booth", tag: "Sponsors", color: "pink", body: "Offer a presentation or training to all attendees, with a text chat built in." },
  { title: "Content only", tag: "Sponsors", color: "lime", body: "Post your jobs or materials in a booth where attendees can drop off résumés and notes, no staffing needed." },
];

const ACTIVITIES = ["Interview for jobs now", "Interview for jobs later", "Career counseling", "Résumé reviews & advice", "Ask Me Anything", "Training session"];

const WHY = [
  ["It's about more than hiring.", "Your presence tells candidates that progressive careers are real, accessible, and worth pursuing, whether you have hundreds of roles or one internship."],
  ["It opens doors.", "Many people want to work on democracy but don't have insider connections. Career fairs give them a first look inside the movement."],
  ["It strengthens the whole event.", "When established organizations join, others follow, and smaller groups see what good participation looks like."],
  ["It keeps good people in the movement.", "If a candidate isn't right for your openings, you can refer them to a partner organization. That builds goodwill across the ecosystem."],
  ["It's easy.", "Register, pick a booth format, post your openings, and show up to talk with candidates."],
];

const STATS = [
  ["100,000+", "democracy professionals engaged across our platforms and programs"],
  ["6,911*", "employers who have used our Career Center to find talent since 2020"],
  ["22+ years", "building professional community for democracy workers"],
];

const BEYOND = [
  ["RootsCamp", "The movement's 20-year unconference, with debriefs that capture this cycle's lessons and build relationships for 2028.", "https://rootscamp.app/", true],
  ["Democracy.University", "Nonpartisan manuals, short lessons, live training, and educational videos through Global GAIN, a 501(c)(3).", "https://democracy.university/", true],
  ["LaborUnions.org", "Our newest project linking our political community with organized labor, starting with union jobs from nationals to locals.", "https://laborunions.org/", true],
];

function ExternalButton({ href, children, variant = "lime" }) {
  return (
    <a className={`cf-btn cf-btn-${variant}`} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}

// Scrolls to the embedded registration form on this page.
function RegisterButton({ children, variant = "pink" }) {
  const go = (e) => {
    e.preventDefault();
    document.getElementById("register")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <a className={`cf-btn cf-btn-${variant}`} href="#register" onClick={go}>
      {children}
      <ArrowRight size={16} />
    </a>
  );
}

export default function TalentTransitionCareerFair() {
  // Links from the email land on #register: jump to the form once the page has rendered.
  useEffect(() => {
    if (window.location.hash === "#register") {
      const t = setTimeout(() => document.getElementById("register")?.scrollIntoView({ block: "start" }), 150);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <PageMeta
        title="Jobs, Advice & Coaching Fair · Dec. 7 & 16"
        description="GAIN Power's virtual Jobs, Advice & Coaching Fair on December 7 and December 16, 2026. Employers, career coaches, and advisors: meet the talent behind the midterms."
        image={SHARE_IMAGE}
        imageAlt="DNC, Arena and GAIN Power present the Jobs, Advice & Coaching Fair, Dec. 7 & Dec. 16: Hire the talent behind the midterms"
      />
      <TalentTransitionShell activeSection="career-fair" footerTitle="Jobs, Advice & Coaching Fair">
        <section className="cf-hero">
          <div className="cf-hero-bg" style={{ backgroundImage: `url(${HERO_PHOTO})` }} aria-hidden="true" />
          <div className="cf-hero-copy">
            <p className="cf-kicker">Jobs, Advice &amp; Coaching Fair · Dec. 7 &amp; Dec. 16</p>
            <h1>
              <span className="cf-c-cyan">Hire</span> <span className="cf-c-white">the</span> <span className="cf-c-pink">talent</span>
              <br />
              <span className="cf-c-white">behind the</span> <span className="cf-c-lime">midterms</span>
            </h1>
            <p className="cf-hero-sub">For employers, career coaches, and advisors</p>
            <div className="cf-actions">
              <RegisterButton variant="pink">Reserve a booth</RegisterButton>
              <ExternalButton href={POST_JOBS_URL} variant="cyan">Post your jobs</ExternalButton>
              <RegisterButton variant="lime">Offer an hour</RegisterButton>
            </div>
          </div>
        </section>

        <section className="cf-intro">
          <p>
            The midterms are behind us, and the people who ran those campaigns are looking for what comes next.
            Campaign jobs end, contracts expire, and if we don't give these folks somewhere to land, our movement
            loses their experience, their relationships, and everything they just learned.
          </p>
          <p>
            GAIN Power's virtual Jobs, Advice &amp; Coaching Fair, on <strong>Monday, December 7</strong> and{" "}
            <strong>Wednesday, December 16</strong>, is where progressive employers, career coaches, and advisors meet
            them, whether you're hiring now, hiring later, or just have advice to share.
          </p>
        </section>

        <section className="cf-partner">
          <p className="tt-eyebrow">In partnership with the DNC &amp; Arena</p>
          <h2>2026 Post-Election Programs for Campaign Professionals</h2>
          <img src={PARTNER_BANNER} alt="DNC | Arena | GAIN Power" className="cf-partner-logos" />
          <p>The Jobs, Advice &amp; Coaching Fair is part of CampaignProfessionals.org. {SERIES_BLURB} Our first three virtual events each drew 300+ attendees.</p>
          <p><strong>For employers, this is the talent pool.</strong> Hire from it at the fair, speak at a session, or sponsor the series.</p>
          <div className="cf-actions">
            <Link className="cf-btn cf-btn-blue" to={PROGRAM_URL}>See the full series <ArrowRight size={16} /></Link>
            <Link className="cf-btn cf-btn-cyan" to={SPONSOR_PAGE}>Sponsor the series <ArrowRight size={16} /></Link>
          </div>
        </section>

        <section className="cf-details">
          <div className="cf-details-stripe" aria-hidden="true" />
          <div className="cf-details-inner">
            <p className="cf-kicker cf-c-pink">The fair</p>
            <h2>
              <span className="cf-c-cyan">Jobs,</span> <span className="cf-c-white">Advice &amp;</span> <span className="cf-c-lime">Coaching Fair</span>
            </h2>
            <dl className="cf-facts">
              <div><dt><CalendarDays size={18} /> Dates</dt><dd>Monday, December 7, 2026<br />Wednesday, December 16, 2026<span>Join one or both. Not sure yet? Pick what you can commit to now and edit later.</span></dd></div>
              <div><dt><Clock size={18} /> Time</dt><dd>12:00–3:00 PM ET</dd></div>
              <div><dt><Monitor size={18} /> Format</dt><dd>Virtual, so you can take part from your desk and reach candidates across the country</dd></div>
            </dl>
            <div className="cf-actions">
              <RegisterButton variant="pink">Register your organization</RegisterButton>
              <ExternalButton href={POST_JOBS_URL} variant="cyan">Post your jobs</ExternalButton>
            </div>
            <p className="cf-fine">Employers, career coaches, and advisors all register through the same form.</p>
          </div>
        </section>

        <section id="register" className="cf-register">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Employers, coaches &amp; advisors</p><h2>Register for the fair</h2></div></div>
          <p className="cf-register-lead">
            Choose your date or dates, your booth type, and what you'll do in your booth. Not sure about a date?
            Pick what you can commit to now and come back to edit later.
          </p>
          <div className="cf-register-frame">
            <iframe
              src={REGISTER_EMBED_URL}
              title="Jobs, Advice & Coaching Fair registration form"
              loading="lazy"
              frameBorder="0"
            />
          </div>
          <p className="tt-small">
            Form not loading?{" "}
            <a href={REGISTER_URL} target="_blank" rel="noopener noreferrer">Open it in a new tab</a>. Questions:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Pick your format</p><h2>Ways to take part</h2></div></div>
          <div className="cf-booths">
            {BOOTHS.map((b) => (
              <article key={b.title} className={`cf-booth cf-booth-${b.color}`}>
                <span className={`cf-tag cf-tag-${b.color}`}>{b.tag}</span>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </article>
            ))}
          </div>
          <p className="tt-small cf-gap">
            Free booths are open to employers, career advisors, and coaches. Sponsor booths are created once sponsorship is paid;{" "}
            <a href={SPONSOR_SIGNUP_URL} target="_blank" rel="noopener noreferrer">sign up as a sponsor</a> in addition to registering.
          </p>
          <p className="tt-eyebrow cf-gap">What you can do in your booth</p>
          <div className="cf-chips">
            {ACTIVITIES.map((a, i) => <span key={a} className={`cf-chip cf-chip-${i}`}>{a}</span>)}
          </div>
          <div className="cf-actions cf-gap">
            <RegisterButton variant="pink">Choose your booth</RegisterButton>
          </div>
        </section>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Why it matters</p><h2>Why your organization should join</h2></div></div>
          <div className="cf-why">
            {WHY.map(([title, body], i) => (
              <div key={title} className="cf-why-item">
                <span className={`cf-dot cf-dot-${i}`} aria-hidden="true" />
                <p><strong>{title}</strong> {body}</p>
              </div>
            ))}
          </div>
          <div className="tt-notice">
            <CheckCircle2 size={22} />
            <p><strong>Who should join:</strong> campaigns and political committees, advocacy and nonprofit groups, labor and unions, consulting firms and political vendors, public sector offices, training programs, and journalism and media.</p>
          </div>
        </section>

        <section className="cf-stats">
          {STATS.map(([n, label]) => (
            <div key={label}><strong>{n}</strong><span>{label}</span></div>
          ))}
          <p className="tt-small">*As of Nov. 17, 2026. Other figures as of Nov. 17–18, 2026. Source: GAIN Power platform and program data.</p>
        </section>

        <img className="cf-strip" src={STRIP_PHOTO} alt="Union members rallying: Fund our future, Solidarity is power" />

        <section className="cf-band">
          <p className="cf-kicker cf-c-lime">Coaches, advisors, and hiring managers</p>
          <h2>Give an hour (or three)</h2>
          <p>
            Many people entering campaign and advocacy work need advice: how the work actually runs, which roles fit
            their skills, and how to move from one job to the next. If you have an hour or three to spare, please offer
            some of it.
          </p>
          <p>
            At the fair on Dec. 7 or Dec. 16, you could run career counseling, review résumés, host an Ask Me Anything,
            lead a training session, or explain how your organization hires. Just pick those options on the
            registration form. Your time helps the next generation find its footing, and it puts your organization in
            front of the people who will staff the next campaigns.
          </p>
          <p>
            Want to advise year-round, not only at the fair? GAIN Power members can sign up for our advisor directory
            to take informational interviews, offer coaching, or lead trainings throughout the year.
          </p>
          <div className="cf-actions">
            <RegisterButton variant="lime">Offer your time</RegisterButton>
            <Link className="cf-btn cf-btn-cyan" to="/BecomeAdvisor">Sign up to be an advisor <ArrowRight size={16} /></Link>
          </div>
        </section>

        <div className="cf-two">
          <section className="cf-box cf-box-lime">
            <h3>Know someone looking?</h3>
            <p>Your midterm staff, interns, and volunteers who are figuring out what's next can join the fair for free. Please send them the job seeker sign-up.</p>
            <div className="cf-actions" style={{ marginTop: 0 }}>
              <ExternalButton href={JOB_SEEKER_URL} variant="black">Job seekers: Dec. 7</ExternalButton>
              <ExternalButton href={JOB_SEEKER_URL_DEC16} variant="black">Job seekers: Dec. 16</ExternalButton>
            </div>
          </section>
          <section className="cf-box cf-box-dark">
            <p className="cf-kicker cf-c-mint">Two minutes, big help</p>
            <h3>Take our survey</h3>
            <p>Tell us what you're hiring for and what support your team needs after the midterms. Your answers shape our fairs, trainings, and programs for 2027.</p>
            <ExternalButton href={SURVEY_URL} variant="mint">Take the survey</ExternalButton>
          </section>
        </div>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Year-round</p><h2>Beyond the fair</h2></div></div>
          <div className="tt-grid tt-grid-two">
            {BEYOND.map(([title, body, href, external]) => (
              <article key={title} className="tt-card">
                <h3>{title}</h3>
                <p>{body}</p>
                {external
                  ? <a className="tt-card-link" href={href} target="_blank" rel="noopener noreferrer">Learn more <ArrowUpRight size={14} /></a>
                  : <Link className="tt-card-link" to={href}>Learn more <ArrowRight size={14} /></Link>}
              </article>
            ))}
          </div>
        </section>

        <section className="cf-support">
          <h2>Help us keep them in the work</h2>
          <p>
            <strong className="cf-c-cyan">2027 is the bridge year</strong> to retain, train, and connect people before
            the 2028 hiring surge. Our GAIN Plan aims to raise $1.5 million by December 31 for RootsCamp,
            Democracy.University, and the talent technology behind the Career Center. Sponsorships are offered annually
            and come with benefits across our sites and programs, including our career fairs.
          </p>
          <div className="cf-actions">
            <Link className="cf-btn cf-btn-cyan" to={SPONSOR_PAGE}>Sponsor <ArrowRight size={16} /></Link>
            <Link className="cf-btn cf-btn-pink" to={DONATE_PAGE}>Donate <ArrowRight size={16} /></Link>
          </div>
          <p className="cf-fine">
            Global GAIN is a 501(c)(3) nonprofit. Gifts to Global GAIN are tax-deductible as charitable contributions to
            the extent allowed by law. Payments to GAIN Power are sponsorships, not charitable contributions, but may be
            deductible as business expenses.
          </p>
          <p className="cf-contact">
            Questions about the fair? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>
      </TalentTransitionShell>
    </>
  );
}