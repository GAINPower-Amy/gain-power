import React from "react";
import { Link } from "react-router-dom";
import { Globe, Users, Award, Shield, Compass, Mail, Heart } from "lucide-react";
import ContactForm from "@/components/shared/ContactForm";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import {
  CREATOR,
  GAIN_POWER_URL,
  AMPLIFY_POWER_URL,
  GAINIVERSE_LINKS,
  NEWSLETTER_LINKS,
  PARTICIPATION_LINKS,
  GAIN_POWER_SOCIAL,
} from "@/lib/gainiverseLinks";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* This platform (GAINPower.app) — placed above the shared About GAIN Power section */}
      <section className="mb-16 space-y-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#144fd9]">This Platform</p>
        <h1 className="text-3xl font-bold">GAINPower.app</h1>
        <p className="text-lg text-black/70 leading-relaxed">
          GAINPower.app is our career platform, professional community, and marketplace for Democratic and progressive democracy work. People can explore jobs and career opportunities, employers can find talent, and candidates, campaigns, and organizations can discover the consultants, services, products, tools, and technology they need. Our directories also help people understand the organizations in our community and find opportunities to connect and collaborate.
        </p>
        <div className="bg-black/5 p-6 rounded-2xl space-y-3 text-sm text-black/70">
          <p className="font-semibold text-black">Our directories are organized so you can find each kind of organization:</p>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#12ccf7] shrink-0" /><span><strong>Political provider hub &amp; marketplace:</strong> consulting firms, independent consultants, freelancers, service providers, products, tools, and technology.</span></li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#12ccf7] shrink-0" /><span><strong>Nonprofit directory:</strong> 501(c)(3) and 501(c)(4) organizations, with their classifications clearly identified.</span></li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#12ccf7] shrink-0" /><span><strong>PAC directory:</strong> political action committees, with their roles and priorities clearly identified.</span></li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#12ccf7] shrink-0" /><span>Party committees, candidates and campaigns, government entities, and labor organizations each have their own categories.</span></li>
          </ul>
          <p className="text-black/50 pt-1">Some features are in development and will continue to expand.</p>
        </div>
      </section>

      {/* About GAIN Power — shared copy */}
      <section className="mb-16 space-y-6 max-w-3xl">
        <h2 className="text-3xl font-bold">About GAIN Power</h2>
        <p className="text-lg text-black/70 leading-relaxed">
          GAIN Power powers the people who power our democracy. We are a professional community on a mission to demystify, diversify, and democratize our politics and democracy&mdash;helping people find jobs, organizations find talent, and the Democratic and progressive community do its work more effectively. Through networking, professional development, marketing, resources, events, and career opportunities, we help people enter, navigate, and build lasting careers in elections, advocacy, organizing, governing, media, and the broader work of democracy.
        </p>
        <p className="text-lg text-black/70 leading-relaxed">
          Our movement is fragmented, and too often the people doing this work lack the support, access, and connections they need to succeed and stay in it. We build platforms, directories, marketplaces, hiring tools, training resources, gatherings, awards, and newsletters that help close those gaps. Each makes a different part of our community easier to understand and engage with. Together, they connect people, knowledge, talent, services, and opportunities across organizations and election cycles&mdash;because a stronger democracy requires sustained investment in the people who make it work.
        </p>
      </section>

      {/* Creator credit */}
      <section className="mb-16 space-y-4">
        <h2 className="text-3xl font-bold">Created by Amy Pritchard</h2>
        <p className="text-lg text-black/70 leading-relaxed">
          This platform was created by <a href={CREATOR.url} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Amy Pritchard</a>, founder of <a href={GAIN_POWER_URL} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">GAIN Power</a> and <a href={AMPLIFY_POWER_URL} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Amplify Power</a>, her primary political consulting company. Her work connects political strategy, communications, organizing, leadership development, and technology to expand who can participate, lead, and build power in our democracy.
        </p>
        <p className="text-sm text-black/50 leading-relaxed">
          Amy created this platform; GAIN Power stewards the RootsCamp gathering today. RootsCamp itself is a longstanding convening with its own history.
        </p>
      </section>

      {/* Community gratitude */}
      <section className="mb-16 space-y-4 max-w-3xl">
        <h2 className="text-3xl font-bold">Made possible by our community</h2>
        <p className="text-lg text-black/70 leading-relaxed">
          Our work is made possible by a generous community of sponsors, members, donors, partners, volunteers, advisors, contributors, and users. Your funding, expertise, relationships, ideas, feedback, and participation help bring these tools to life and make them better. We are deeply grateful to everyone who invests in this community, shares what they know, and uses these resources to strengthen democracy.
        </p>
        <p className="text-lg text-black/70 leading-relaxed">
          We are especially grateful to the elected officials and senior operatives who serve on our{" "}
          <Link to="/honorary-council" className="text-[#144fd9] font-medium hover:underline">Honorary Advisory Council</Link>.
        </p>
      </section>

      <div className="mb-16 space-y-16">
        {/* Hero / Vision & Mission */}
        <div className="max-w-3xl space-y-6">
          <h2 className="text-3xl font-bold">Our Vision & Mission</h2>
          <p className="text-lg text-black/70 leading-relaxed">
            GAIN Power envisions a democracy where progressive politics is a respected, sustainable profession. We diversify, demystify, and democratize democracy work by bridging employment gaps and acting as a vital cross-sector connector for professionals and organizations.
          </p>
        </div>

        {/* Who We Are & Unique Value */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-black/5 p-8 rounded-2xl">
          <div>
            <h3 className="text-2xl font-bold mb-4">Who We Are</h3>
            <p className="text-black/70 mb-4">A vibrant cross-sector community of over 100,000 individuals and 6,000+ organizations, bringing together:</p>
            <ul className="space-y-2 text-black/70">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#12ccf7]" /> Campaign professionals & strategists</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#12ccf7]" /> Advocacy changemakers & organizers</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#12ccf7]" /> Democratic consultants & vendors</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#12ccf7]" /> Civic engagement leaders</li>
            </ul>
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-4">What Makes Us Unique</h3>
            <p className="text-black/70 mb-4">Unlike organizations limited by electoral firewalls, we serve as a neutral convener to:</p>
            <ul className="space-y-2 text-black/70">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#bffa30]" /> Connect stakeholders across siloed sectors</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#bffa30]" /> Build shared progressive infrastructure</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#bffa30]" /> Support professionals through electoral cycles</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#bffa30]" /> Create sustainable career pathways</li>
            </ul>
          </div>
        </div>

        {/* Core Values */}
        <div>
          <h2 className="text-3xl font-bold text-center mb-10">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-black/10 p-6 rounded-xl text-center">
              <div className="w-12 h-12 bg-[#12ccf7]/10 text-[#12ccf7] rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="font-bold mb-2">Cooperation & Collaboration</h4>
              <p className="text-sm text-black/60">Effective solutions emerge when we work across boundaries. Our community thrives through mutual support.</p>
            </div>
            <div className="border border-black/10 p-6 rounded-xl text-center">
              <div className="w-12 h-12 bg-[#bffa30]/20 text-[#8ec800] rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-6 h-6" />
              </div>
              <h4 className="font-bold mb-2">Convening with Respect</h4>
              <p className="text-sm text-black/60">We create spaces where diverse perspectives are welcomed, honoring the lived experiences of our members.</p>
            </div>
            <div className="border border-black/10 p-6 rounded-xl text-center">
              <div className="w-12 h-12 bg-black/5 text-black rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="font-bold mb-2">Collective Strength</h4>
              <p className="text-sm text-black/60">We are stronger together. Connecting organizations and communities multiplies our impact and resilience.</p>
            </div>
          </div>
        </div>

        {/* Diversity, Equity, Inclusion, Accessibility & Anti-Racism */}
        <div className="bg-[#bffa30] border-2 border-black rounded-2xl p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-3">OUR COMMITMENT</p>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-4">We Are Intentionally Anti-Racist.</h2>
          <p className="text-black/70 leading-relaxed mb-4">
            GAIN Power is committed to diversity, equity, inclusion, accessibility, belonging, and anti-racism. At a moment when DEI and efforts to confront inequality are facing political attacks and institutional retreat, we are choosing the opposite direction: expanding who gets access, opportunity, visibility, work, contracts, leadership, and power across the democracy workforce.
          </p>
          <p className="font-bold text-black mb-5">Talent is everywhere. Opportunity is not. We are here to help close that gap.</p>
          <a href="/diversity" className="inline-block bg-black text-white font-bold uppercase tracking-wider text-xs px-6 py-3 rounded-full hover:bg-[#144fd9] transition-colors">Read Our Full Commitment</a>
        </div>

        {/* Programs */}
        <div>
          <h2 className="text-3xl font-bold text-center mb-10">Our Programs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Professional Development & Career Advancement",
              "Convenings & Recognition (RootsCamp, IDEA Awards)",
              "Coordination & Cross-Sector Collaboration",
              "Professional Services Network & Directories",
              "Media & Community Stories",
              "Commitment to Diversity & Inclusion"
            ].map((prog, i) => (
              <div key={i} className="flex items-center gap-3 p-4 border border-black/5 rounded-lg bg-white shadow-sm">
                <Award className="w-5 h-5 text-[#144fd9] shrink-0" />
                <span className="font-medium text-black/80">{prog}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* The Challenge */}
        <div className="bg-[#144fd9] text-white p-10 rounded-2xl text-center max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">Join Our Community</h2>
          <p className="text-white/80 mb-6 max-w-2xl mx-auto">
            Whether you're a seasoned campaign professional, an emerging leader, or an organization driving change, GAIN Power is your space to connect, grow, and make an impact. We're creating the infrastructure needed for progressive professionals to thrive.
          </p>
          <a href="/Apply" className="inline-block bg-[#bffa30] text-black font-bold px-8 py-3 rounded-full hover:bg-white transition-colors">
            Build Power Together
          </a>
        </div>
      </div>

      <div className="mt-16 mb-16">
        <ContactForm />
      </div>

      {/* Explore the GAINiverse */}
      <section className="mt-16 mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-6 h-6 text-[#144fd9]" />
          <h2 className="text-3xl font-bold">Explore the GAINiverse</h2>
        </div>
        <p className="text-black/60 mb-8 max-w-2xl">Connected organizations, programs, and tools supporting the people who power democracy.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAINIVERSE_LINKS.map((item) => (
            <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="block border border-black/10 rounded-xl p-4 hover:border-[#12ccf7] hover:shadow-sm transition-colors">
              <p className="font-semibold text-black">{item.name}</p>
              <p className="text-sm text-black/50 mt-0.5">{item.desc}</p>
            </a>
          ))}
        </div>
        <p className="text-xs text-black/40 mt-6 leading-relaxed">
          Democracy University is fiscally sponsored by Global GAIN. Democrats.app is an independent platform, not an official Democratic Party application.
        </p>
      </section>

      {/* Read and stay connected — newsletters & participation */}
      <section className="mt-16 mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-6 h-6 text-[#144fd9]" />
          <h2 className="text-3xl font-bold">Read and stay connected</h2>
        </div>
        <p className="text-black/60 mb-8 max-w-2xl">Our publications share career opportunities, practical knowledge, community stories, organizing lessons, and ideas for strengthening democracy. Choose the publications that match your interests.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {NEWSLETTER_LINKS.map((item) => (
            <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 border border-black/10 rounded-xl p-4 hover:border-[#12ccf7] hover:shadow-sm transition-colors">
              <span className="font-medium text-black">{item.name}</span>
              <span className="text-xs text-[#144fd9] font-semibold">Read &rarr;</span>
            </a>
          ))}
        </div>
        <h3 className="font-bold text-lg mb-3">Get involved</h3>
        <div className="flex flex-wrap gap-3">
          {PARTICIPATION_LINKS.map((item) => (
            <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 border border-black/15 rounded-full px-4 py-2 text-sm font-medium text-black/70 hover:border-black hover:text-black transition-colors">
              {item.name}
            </a>
          ))}
        </div>
      </section>

      {/* Follow GAIN Power */}
      <section className="mt-16 mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-6 h-6 text-black" />
          <h2 className="text-3xl font-bold">Follow GAIN Power</h2>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          {GAIN_POWER_SOCIAL.map((item) => (
            <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-black/5 rounded-full px-4 py-2 text-sm font-medium text-black/70 hover:bg-[#12ccf7] hover:text-black transition-colors">
              {item.name}
            </a>
          ))}
        </div>
      </section>

      <div className="border-t border-black/10 pt-12">
        <h2 className="text-2xl font-bold mb-4">Community Standards</h2>
        <p className="text-sm text-black/50 leading-relaxed mb-4">
          GAINPower is a pro-democracy community for people working to strengthen elections, advocacy, and governing. We reject traditional left/right framing in favor of shared democratic values:
        </p>
        <ul className="text-sm text-black/50 leading-relaxed space-y-2 mb-8 ml-6">
          <li>• <strong>We stand for:</strong> Free and fair elections, voting rights, civic participation, transparent governance, and the rule of law</li>
          <li>• <strong>We oppose:</strong> Authoritarianism, election denial, voter suppression, and anti-democratic movements including Trump/MAGA</li>
          <li>• <strong>We welcome:</strong> Anyone committed to these principles — consultants, campaigns, nonprofits, advocates — regardless of where you fall on outdated political spectrums</li>
        </ul>
        <p className="text-sm text-black/50 leading-relaxed mb-8">
          By using GAINPower, you affirm your commitment to democratic values and agree that this is not a space for right-wing authoritarian politics. Organizations or individuals promoting Trump/MAGA ideology are not permitted.
        </p>
        
        <h2 className="text-2xl font-bold mb-4">Terms of Service</h2>
        <p className="text-sm text-black/50 leading-relaxed mb-8">
          Use of this platform constitutes acceptance of our community standards and values alignment. We reserve the right to remove content or accounts that violate these principles. Full terms available upon request.
        </p>
        
        <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
        <p className="text-sm text-black/50 leading-relaxed">
          We take your privacy seriously. Personal information is used only for platform functionality, communication, and improving our services. We never sell your data. For detailed information, contact us.
        </p>
      </div>
      <QuickAccessBar />
    </div>
  );
}