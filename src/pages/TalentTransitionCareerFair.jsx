import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, Monitor, CheckCircle2 } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";
import TalentTransitionShell, { SPONSOR_PAGE, DONATE_PAGE, PROGRAM_URL } from "@/components/talent/TalentTransitionShell";
import { SERIES_BLURB } from "@/lib/postElectionSeries";
import "./TalentTransitionCareerFair.css";

// Jobs, Advice & Coaching Fair, held Wednesday, December 16, 2026.
// The fair is over, so this page reports it as past. The Airtable registration
// form links are exported and kept here for reuse at a future fair.
export const REGISTER_URL = "https://airtable.com/appBxEqHTp5F1H5ZF/pagZQdwLwXqQQ2EdN/form";
export const REGISTER_EMBED_URL = "https://airtable.com/embed/appBxEqHTp5F1H5ZF/pagZQdwLwXqQQ2EdN/form";
const POST_JOBS_URL = "/post-a-job";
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
  ["It was easy to take part.", "Employers picked a booth format, posted their openings, and showed up to talk with candidates."],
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

export default function TalentTransitionCareerFair() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <PageMeta
        title="Jobs, Advice & Coaching Fair · December 16, 2026"
        description="GAIN Power's virtual Jobs, Advice & Coaching Fair took place on Wednesday, December 16, 2026. Take the survey or write to events@gainpower.org for what comes next."
        image={SHARE_IMAGE}
        imageAlt="DNC, Arena and GAIN Power present the Jobs, Advice & Coaching Fair, Dec. 7 & Dec. 16: Hire the talent behind the midterms"
      />
      <TalentTransitionShell activeSection="career-fair" footerTitle="Jobs, Advice & Coaching Fair">
        <section className="cf-hero">
          <div className="cf-hero-bg" style={{ backgroundImage: `url(${HERO_PHOTO})` }} aria-hidden="true" />
          <div className="cf-hero-copy">
            <p className="cf-kicker">Jobs, Advice &amp; Coaching Fair · December 16, 2026</p>
            <h1>
              <span className="cf-c-cyan">Hire</span> <span className="cf-c-white">the</span> <span className="cf-c-pink">talent</span>
              <br />
              <span className="cf-c-white">behind the</span> <span className="cf-c-lime">midterms</span>
            </h1>
            <p className="cf-hero-sub">This fair took place on Wednesday, December 16, 2026</p>
            <p className="cf-hero-note">
              Registration for December 16 is closed. Tell us what your team needs in our survey, or write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will help with what comes next.
            </p>
            <div className="cf-actions">
              <ExternalButton href={SURVEY_URL} variant="mint">Take the survey</ExternalButton>
              <a className="cf-btn cf-btn-lime" href={`mailto:${CONTACT_EMAIL}`}>
                Email {CONTACT_EMAIL}
              </a>
              <ExternalButton href={POST_JOBS_URL} variant="cyan">Post your jobs</ExternalButton>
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
            GAIN Power's virtual Jobs, Advice &amp; Coaching Fair took place on <strong>Wednesday, December 16, 2026</strong>,
            where progressive employers, career coaches, and advisors met them, whether they were hiring now, hiring
            later, or just had advice to share. The fair is over, and the conversations it started are still open.
          </p>
        </section>

        <section className="cf-partner">
          <p className="tt-eyebrow">In partnership with the DNC &amp; Arena</p>
          <h2>2026 Post-Election Programs for Campaign Professionals</h2>
          <img src={PARTNER_BANNER} alt="DNC | Arena | GAIN Power" className="cf-partner-logos" />
          <p>The Jobs, Advice &amp; Coaching Fair is part of CampaignProfessionals.org. {SERIES_BLURB} Our first three virtual events each drew 300+ attendees.</p>
          <p><strong>For employers, this is the talent pool.</strong> Hire from it through our job board, speak at a session in the series, or sponsor the work.</p>
          <div className="cf-actions">
            <Link className="cf-btn cf-btn-blue" to={PROGRAM_URL}>See the full series <ArrowRight size={16} /></Link>
            <Link className="cf-btn cf-btn-cyan" to={SPONSOR_PAGE}>Sponsor the series <ArrowRight size={16} /></Link>
          </div>
        </section>

        <section className="cf-details">
          <div className="cf-details-stripe" aria-hidden="true" />
          <div className="cf-details-inner">
            <p className="cf-kicker cf-c-pink">The fair · held</p>
            <h2>
              <span className="cf-c-cyan">Jobs,</span> <span className="cf-c-white">Advice &amp;</span> <span className="cf-c-lime">Coaching Fair</span>
            </h2>
            <dl className="cf-facts">
              <div><dt><CalendarDays size={18} /> Date</dt><dd>Wednesday, December 16, 2026<span>This fair has taken place. Registration for it is closed.</span></dd></div>
              <div><dt><Clock size={18} /> Time</dt><dd>12:00–3:00 PM ET</dd></div>
              <div><dt><Monitor size={18} /> Format</dt><dd>Virtual, so employers, coaches, and advisors could take part from their desks and reach candidates across the country</dd></div>
            </dl>
            <div className="cf-actions">
              <ExternalButton href={SURVEY_URL} variant="mint">Take the survey</ExternalButton>
              <ExternalButton href={POST_JOBS_URL} variant="cyan">Post your jobs</ExternalButton>
            </div>
            <p className="cf-fine">
              Hiring now? Post your openings on our job board, or write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </div>
        </section>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">How the fair worked</p><h2>The booth formats at the fair</h2></div></div>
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
            Booths were free for employers, career advisors, and coaches. Sponsor booths were created once sponsorship was paid.
            Sponsorships support our programs, including future fairs:{" "}
            <a href={SPONSOR_SIGNUP_URL} target="_blank" rel="noopener noreferrer">become a sponsor</a>.
          </p>
          <p className="tt-eyebrow cf-gap">What employers and advisors could do in a booth</p>
          <div className="cf-chips">
            {ACTIVITIES.map((a, i) => <span key={a} className={`cf-chip cf-chip-${i}`}>{a}</span>)}
          </div>
        </section>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Why it mattered</p><h2>Why this fair mattered</h2></div></div>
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
            <p><strong>Who took part:</strong> campaigns and political committees, advocacy and nonprofit groups, labor and unions, consulting firms and political vendors, public sector offices, training programs, and journalism and media.</p>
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
            their skills, and how to move from one job to the next. If you have an hour or three to spare, you can still
            offer it through our advisor directory.
          </p>
          <p>
            At the fair on Dec. 16, coaches and advisors ran career counseling, reviewed résumés, hosted Ask Me
            Anythings, led training sessions, and explained how their organizations hire. The need does not end with
            the fair: your time still helps the next generation find its footing, and it puts your organization in
            front of the people who will staff the next campaigns.
          </p>
          <p>
            Want to advise year-round? GAIN Power members can sign up for our advisor directory to take informational
            interviews, offer coaching, or lead trainings throughout the year.
          </p>
          <div className="cf-actions">
            <Link className="cf-btn cf-btn-cyan" to="/BecomeAdvisor">Sign up to be an advisor <ArrowRight size={16} /></Link>
            <a className="cf-btn cf-btn-lime" href={`mailto:${CONTACT_EMAIL}`}>
              Write to {CONTACT_EMAIL}
            </a>
          </div>
        </section>

        <section className="tt-section">
          <div className="tt-section-heading"><div><p className="tt-eyebrow">Next steps</p><h2>What to do now that the fair is over</h2></div></div>
          <div className="cf-two">
            <section className="cf-box cf-box-dark">
              <p className="cf-kicker cf-c-mint">Two minutes, big help</p>
              <h3>Take our survey</h3>
              <p>Tell us what you're hiring for and what support your team needs after the midterms. Your answers shape our fairs, trainings, and programs for 2027.</p>
              <ExternalButton href={SURVEY_URL} variant="mint">Take the survey</ExternalButton>
            </section>
            <section className="cf-box cf-box-lime">
              <p className="tt-eyebrow">Talk to our team</p>
              <h3>Write to {CONTACT_EMAIL}</h3>
              <p>Questions about the fair, about hiring, or about advising? Email us and a person on our team will reply.</p>
              <div className="cf-actions" style={{ marginTop: 0 }}>
                <a className="cf-btn cf-btn-black" href={`mailto:${CONTACT_EMAIL}`}>Email {CONTACT_EMAIL}</a>
              </div>
            </section>
          </div>
        </section>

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