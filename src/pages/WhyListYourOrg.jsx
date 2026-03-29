import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Building2, Users, HeartHandshake, Briefcase, ArrowRight, ShieldCheck, Target, TrendingUp } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";

export default function WhyListYourOrg() {
  return (
    <div className="min-h-screen bg-white pb-20">
      <PageMeta
        title="Why List Your Organization | GAIN Power"
        description="Discover the powerful benefits of listing your pro-democracy organization in the GAIN Power directory."
      />
      
      {/* Hero Section */}
      <div className="bg-black text-white py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-medium mb-6">
            <Building2 className="w-4 h-4" />
            For Organizations & Vendors
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            More Than Just Hiring.<br />An Interconnected Ecosystem.
          </h1>
          <p className="text-lg md:text-xl text-white/70 mb-10 max-w-3xl mx-auto">
            Many organizations initially join our database as employers, but GAIN Power is a fully interconnected ecosystem. A complete directory page unlocks powerful ways to engage donors, recruit top talent, win clients, and mobilize volunteers and activists—all in one centralized platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl("Join")}>
              <Button size="lg" className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full w-full sm:w-auto font-bold px-8">
                List Your Organization <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to={createPageUrl("Directory")}>
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent rounded-full w-full sm:w-auto">
                Explore the Directory
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Value Props */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Why Organizations Choose GAIN Power</h2>
          <p className="text-black/60 max-w-2xl mx-auto text-lg">
            A listing in our directory puts your organization in front of the exact people you need to advance your mission and grow your business.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* For Donors */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-8 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              <TrendingUp className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Attract Donors & Funders</h3>
            <p className="text-black/70 mb-6 leading-relaxed">
              Philanthropists, PACs, and institutional funders use our directory to discover impactful organizations. A complete profile demonstrates transparency, highlights your achievements, and makes it easy for donors to contribute directly.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Build trust with a verified, professional profile</span>
              </li>
              <li className="flex items-start gap-3">
                <Target className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Showcase campaign successes and detailed case studies</span>
              </li>
              <li className="flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Include direct links to your own donation pages</span>
              </li>
            </ul>
          </div>

          {/* For Staff */}
          <div className="bg-purple-50/50 border border-purple-100 rounded-3xl p-8 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
              <Briefcase className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Recruit Top Talent</h3>
            <p className="text-black/70 mb-6 leading-relaxed">
              In a competitive hiring landscape, your employer brand matters. Showcase your workplace culture, team diversity, and benefits to attract the best political and progressive professionals.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Integrate seamlessly with our industry-leading Job Board</span>
              </li>
              <li className="flex items-start gap-3">
                <Target className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Highlight your team members and organizational leadership</span>
              </li>
              <li className="flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Signal your values clearly (e.g. Union-friendly, BIPOC-owned)</span>
              </li>
            </ul>
          </div>

          {/* For Volunteers */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-8 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Engage Volunteers & Activists</h3>
            <p className="text-black/70 mb-6 leading-relaxed">
              Connect with passionate individuals ready to knock on doors, make calls, and organize their communities. Make it simple for local activists to find your campaigns and join the movement.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Promote your upcoming events, rallies, and trainings</span>
              </li>
              <li className="flex items-start gap-3">
                <Target className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Easily found through our geography and constituency filters</span>
              </li>
              <li className="flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Grow your supporter list and deeply committed activist base</span>
              </li>
            </ul>
          </div>

          {/* For Clients/Consultants */}
          <div className="bg-amber-50/50 border border-amber-100 rounded-3xl p-8 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Win New Clients & Contracts</h3>
            <p className="text-black/70 mb-6 leading-relaxed">
              If you're a vendor or consultant, this is your digital storefront. Campaigns and nonprofits use our directory daily to find specialized services and issue Request For Proposals (RFPs).
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Receive direct RFP inquiries and messages from potential clients</span>
              </li>
              <li className="flex items-start gap-3">
                <Target className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Collect and display verified endorsements and client reviews</span>
              </li>
              <li className="flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-sm text-black/80">Boost your organization's SEO with our high-authority directory</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-black text-white rounded-3xl p-10 md:p-16 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Claim Your Space?</h2>
          <p className="text-white/70 mb-8 max-w-xl mx-auto text-lg">
            Setting up your organization's profile takes just a few minutes. Join thousands of other progressive groups already leveraging the GAIN Power network.
          </p>
          <Link to={createPageUrl("Join")}>
            <Button size="lg" className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold px-8">
              Get Started Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}