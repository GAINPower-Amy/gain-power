import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";

const whoWeElevate = [
  "Women",
  "Black, Latino, Asian American, Pacific Islander, Indigenous, Middle Eastern, and multiracial professionals",
  "LGBTQ+ people",
  "People with disabilities",
  "Immigrants and first-generation Americans",
  "Young and emerging professionals",
  "Working-class professionals",
  "Rural leaders and people outside traditional political centers",
  "Veterans",
  "People entering democracy work from nontraditional careers or backgrounds",
];

const commitments = [
  "Expand access to democracy careers, training, networks, contracts, funding, mentorship, and leadership opportunities.",
  "Encourage employers to recruit beyond the same familiar political and professional circles.",
  "Promote salary transparency, fair compensation, paid opportunities, and meaningful career advancement.",
  "Increase the visibility of diverse professionals, firms, consultants, trainers, vendors, and organizations.",
  "Support accessibility in our technology, events, communications, hiring practices, and learning resources.",
  "Challenge exclusionary networks and practices that repeatedly circulate opportunity among the same people and institutions.",
];

const supplierGroups = [
  "Women-owned firms",
  "Black-owned firms",
  "Latino-owned firms",
  "LGBTQ+-owned firms",
  "Disability-owned businesses",
  "Veteran-owned businesses",
  "Indigenous-owned businesses",
  "Small and emerging firms",
  "Independent consultants and freelancers",
  "Firms based outside traditional political centers",
];

const questions = [
  "Who gets hired?",
  "Who gets promoted?",
  "Who gets recommended?",
  "Who gets the contract?",
  "Who gets funded?",
  "Who gets invited into the room?",
  "Who gets credited?",
  "Who gets to lead?",
];

export default function Diversity() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Diversity, Equity, Inclusion, Accessibility & Anti-Racism | GAIN Power" />

      <section className="bg-black text-white py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-5">OUR PUBLIC COMMITMENT</p>
          <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tight leading-[1.02] max-w-5xl mb-7">
            Diversity Is Not a Distraction From Democracy.
            <span className="block text-[#bffa30]">It Is Part of How Democracy Works.</span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-4xl mb-7">
            GAIN Power is committed to diversity, equity, inclusion, accessibility, belonging, and anti-racism across the democracy workforce. These are not side initiatives or branding language. They shape who gets access, opportunity, visibility, resources, work, leadership, and power.
          </p>
          <div className="max-w-4xl border-2 border-white p-6 md:p-8 shadow-[6px_6px_0px_0px_#12ccf7]">
            <p className="text-xl md:text-2xl font-bold leading-relaxed">
              At a moment when DEI and efforts to confront inequality are facing political attacks and institutional retreat, we are choosing the opposite direction: we are recommitting to building a more representative, equitable, accessible, and anti-racist democracy workforce.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mb-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">WHY THIS MATTERS</p>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight border-b-4 border-black pb-4 mb-6">Talent Is Everywhere. Opportunity Is Not.</h2>
            <div className="space-y-5 text-black/70 leading-relaxed text-base md:text-lg">
              <p>Too much of political and civic professional life still depends on who you know, where you worked before, who can vouch for you, whether you can afford low-paid entry points, and whether you already belong to the networks where opportunities circulate.</p>
              <p>Racism, sexism, ableism, class inequality, homophobia, transphobia, geographic exclusion, and other structural barriers have shaped who historically had access to political institutions, professional networks, contracts, funding, visibility, and leadership.</p>
              <p className="font-bold text-black">Being anti-racist means more than opposing racism in principle. It means identifying where inequity shows up in our own systems and deliberately working to change it.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {whoWeElevate.map((item) => (
              <div key={item} className="flex items-start gap-3 border border-black/10 rounded-xl p-5 bg-black/[0.02]">
                <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-[#144fd9]" />
                <p className="text-sm text-black/70 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#144fd9] text-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#bffa30] mb-3">WHAT WE COMMIT TO</p>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight border-b-4 border-white pb-4 mb-10 max-w-4xl">We Build For Access, Opportunity, and Leadership.</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commitments.map((item) => (
              <div key={item} className="border border-white/20 bg-white/10 rounded-xl p-6">
                <p className="text-white/90 leading-relaxed font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">HIRING & CAREERS</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">Who Gets Hired Matters.</h2>
              <div className="space-y-4 text-black/70 leading-relaxed">
                <p>Employers help determine who gets the opportunity to build a career in democracy work. We encourage equitable, transparent, accessible hiring practices and recruitment that reaches beyond existing insider networks.</p>
                <p>We support meaningful job descriptions, salary transparency, fair compensation, structured hiring, accessible application processes, and advancement pathways that allow people not only to enter the field but to lead it.</p>
                <p className="font-bold text-black">Diversity at the entry level is not enough. Leadership matters.</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">PAY & ECONOMIC ACCESS</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">Who Gets Paid Matters.</h2>
              <div className="space-y-4 text-black/70 leading-relaxed">
                <p>People should not need personal wealth, family financial support, or elite networks to build careers serving democracy.</p>
                <p>We support fair compensation, transparent pay practices, paid internships whenever possible, opportunities for advancement, and contracting practices that give emerging professionals and firms a real chance to compete.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-black text-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black mb-3">MARKETPLACE & PROCUREMENT</p>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight border-b-4 border-white pb-4 mb-6 max-w-4xl">Who Gets the Contract Matters.</h2>
          <p className="text-white/70 leading-relaxed max-w-4xl mb-10">Political and civic organizations spend enormous resources on consultants, technology, communications, research, media, printing, organizing, events, training, data, and professional services. Where that money goes shapes who gets to build businesses, employ people, develop expertise, and accumulate influence.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {supplierGroups.map((item) => (
              <div key={item} className="border border-white/15 bg-white/5 rounded-xl p-4 text-sm text-white/80">{item}</div>
            ))}
          </div>
          <p className="mt-8 text-xl font-bold text-[#bffa30]">Supplier diversity is not charity. It is an investment in a stronger, deeper, more competitive democracy infrastructure.</p>
        </div>
      </section>

      <section className="py-20 bg-[#bffa30] text-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-3">NETWORKS & VISIBILITY</p>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-6 max-w-4xl">Who Gets Recommended Matters.</h2>
          <p className="text-black/70 leading-relaxed max-w-4xl mb-8">Professional networks often reproduce themselves. The same firms get recommended. The same consultants get hired. The same experts get invited. The same people get introduced to funders and decision-makers. Our directories, marketplace, events, programs, and community should help broaden those networks.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {questions.map((q) => (
              <div key={q} className="bg-white border-2 border-black rounded-xl p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] font-black uppercase tracking-tight text-sm md:text-base">{q}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">ACCESSIBILITY</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">Accessibility Is Part of Inclusion.</h2>
              <p className="text-black/70 leading-relaxed">We are committed to making our websites, technology, events, communications, training, career resources, and community increasingly accessible to people with disabilities. Accessibility should be considered from the beginning, not added after the fact.</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">COMMUNITY STANDARDS</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">Respect Is Non-Negotiable.</h2>
              <div className="space-y-4 text-black/70 leading-relaxed">
                <p>We welcome disagreement, debate, different strategies, and different experiences. We do not tolerate harassment, intimidation, discrimination, racism, sexism, homophobia, transphobia, ableism, antisemitism, Islamophobia, xenophobia, or other targeted hostility.</p>
                <p className="font-bold text-black">Being anti-racist also means we will not treat racism as simply another viewpoint to be debated.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-3">EQUAL EMPLOYMENT OPPORTUNITY</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-6 border-b-4 border-black pb-4">EEO Statement.</h2>
            <div className="space-y-4 text-black/70 leading-relaxed text-base md:text-lg">
              <p>GAIN Power is an equal opportunity employer. We do not discriminate against employees, applicants, contractors, vendors, partners, or community members on the basis of race, color, religion, national origin, ancestry, sex, gender identity or expression, sexual orientation, age, disability, veteran status, marital status, pregnancy, genetic information, or any other characteristic protected by federal, state, or local law.</p>
              <p>We are committed to providing equal access to employment, volunteer opportunities, contracts, mentorship, programs, and services. We actively work to build a workforce, membership, and supplier base that reflects the diversity of the communities our democracy serves, and to ensure that people historically excluded from political and civic professional life have real pathways to participate and lead.</p>
              <p className="font-bold text-black">If you believe you have been discriminated against or denied equal access, please <Link to="/SubmitFeedback" state={{ from: "/diversity", type: "general" }} className="text-[#144fd9] underline underline-offset-4">let us know</Link> or <Link to="/contact" className="text-[#144fd9] underline underline-offset-4">contact us</Link>.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#12ccf7] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-3">ACCOUNTABILITY</p>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-6 max-w-4xl">A Statement Is Not the Finish Line.</h2>
          <p className="text-black/70 leading-relaxed max-w-4xl mb-8">We will keep asking who is participating, who is missing, where barriers remain, whose expertise is recognized, and whether the systems we build are actually expanding opportunity. We welcome feedback when our actions fall short of our values.</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/SubmitFeedback" state={{ from: "/diversity", type: "general" }} className="bg-black text-white rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs hover:bg-black/80">Share Feedback</Link>
            <Link to="/contact" className="bg-white text-black border-2 border-black rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs hover:bg-[#bffa30]">Contact GAIN Power</Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-5">Representation Matters. Opportunity Matters. Equity Matters. Accessibility Matters.</h2>
          <p className="text-lg text-black/70 leading-relaxed mb-7">If we want a democracy that represents everyone, the campaigns, organizations, firms, institutions, and professional networks working to protect and strengthen it must work toward doing the same.</p>
          <Link to="/people" className="inline-flex items-center gap-2 bg-[#144fd9] text-white rounded-full px-7 py-3 font-bold uppercase tracking-wider text-xs hover:bg-black transition-colors">Explore the Community <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>
    </div>
  );
}