import React from "react";
import { Globe, Users, Award, Shield } from "lucide-react";
import ContactForm from "@/components/shared/ContactForm";
import QuickAccessBar from "@/components/shared/QuickAccessBar";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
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
              <div className="w-12 h-12 bg-[#eb00b0]/10 text-[#eb00b0] rounded-full flex items-center justify-center mx-auto mb-4">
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
          <a href="/Join" className="inline-block bg-[#bffa30] text-black font-bold px-8 py-3 rounded-full hover:bg-white transition-colors">
            Build Power Together
          </a>
        </div>
      </div>

      <div className="mt-16 mb-16">
        <ContactForm />
      </div>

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