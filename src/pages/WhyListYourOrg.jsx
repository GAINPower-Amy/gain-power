import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Building2, Users, HeartHandshake, ArrowRight, ShieldCheck,
  Target, TrendingUp, Megaphone, HandCoins, Users2, CheckCircle2
} from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";

const CYAN = "#12ccf7";

const ECOSYSTEM_BENEFITS = [
  { icon: Target, label: "Recruit top talent" },
  { icon: HandCoins, label: "Raise money & find funders" },
  { icon: Megaphone, label: "Win clients & RFPs" },
  { icon: Users2, label: "Mobilize volunteers" },
];

const AUDIENCES = [
  {
    icon: Building2,
    title: "Consultants & Vendors",
    body: "Your directory page is your digital storefront. Campaigns and nonprofits use our directory daily to find specialized services, issue RFPs, and hire staff.",
    points: [
      "Win new clients and receive direct RFP inquiries",
      "Recruit top talent for your agency via our Job Board",
      "Build credibility with verified client endorsements and case studies",
    ],
  },
  {
    icon: TrendingUp,
    title: "Political Campaigns",
    body: "Campaigns move fast. A complete profile makes it easy for the progressive ecosystem to find your campaign, apply for roles, donate, and sign up to volunteer.",
    points: [
      "Attract donors with direct links to your fundraising pages",
      "Recruit campaign staff quickly across all experience levels",
      "Engage local volunteers ready to knock doors and make calls",
    ],
  },
  {
    icon: Users,
    title: "Nonprofits & Advocacy",
    body: "Showcase your mission and impact to the broader progressive community. Grow your base by connecting with activists, philanthropic funders, and dedicated staff.",
    points: [
      "Engage activists for direct action, events, and issue campaigns",
      "Attract institutional funders and highlight your impact",
      "Hire mission-driven professionals who align with your values",
    ],
  },
];

export default function WhyListYourOrg() {
  return (
    <div className="min-h-screen bg-white text-black pb-24">
      <PageMeta
        title="Why List Your Organization | GAIN Power"
        description="Discover the powerful benefits of listing your pro-democracy organization in the GAIN Power directory."
      />

      {/* Hero */}
      <section className="bg-black text-white py-20 md:py-28 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-8"
            style={{ backgroundColor: `${CYAN}`, color: "#000" }}
          >
            <Building2 className="w-3.5 h-3.5" />
            For Organizations & Vendors
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-[1.05]">
            More Than Just Hiring.
            <br />
            <span style={{ color: CYAN }}>An Interconnected Ecosystem.</span>
          </h1>
          <p className="text-lg md:text-xl text-white/70 mb-10 max-w-3xl mx-auto leading-relaxed">
            Many organizations initially join our database as employers, but GAIN Power is a fully
            interconnected ecosystem. A complete directory page unlocks powerful ways to engage donors,
            recruit top talent, win clients, and mobilize volunteers and activists—all in one centralized platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/Apply?intent=org">
              <Button
                size="lg"
                className="rounded-full w-full sm:w-auto font-bold px-8 h-12 text-black hover:opacity-90"
                style={{ backgroundColor: CYAN }}
              >
                List Your Organization
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/democracydirectories">
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 bg-transparent rounded-full w-full sm:w-auto h-12"
              >
                Explore the Directory
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ecosystem strip */}
      <section className="border-b border-black/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {ECOSYSTEM_BENEFITS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${CYAN}1a`, color: CYAN }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-black/80">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <p
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: CYAN }}
          >
            Why Organizations Choose GAIN Power
          </p>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">
            One Profile. Endless Opportunities.
          </h2>
          <p className="text-black/60 max-w-2xl mx-auto text-lg leading-relaxed">
            A listing in our directory puts your organization in front of the exact people you need to
            advance your mission and grow your business.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {AUDIENCES.map(({ icon: Icon, title, body, points }) => (
            <div
              key={title}
              className="bg-white border border-black/10 rounded-2xl p-8 flex flex-col hover:border-black/30 hover:shadow-lg transition-all"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                style={{ backgroundColor: "#000", color: CYAN }}
              >
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">{title}</h3>
              <p className="text-sm text-black/60 mb-6 leading-relaxed">{body}</p>
              <ul className="space-y-3 mt-auto">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: CYAN }}
                    />
                    <span className="text-sm text-black/80">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Stats / proof band */}
      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-black" style={{ color: CYAN }}>1</p>
              <p className="text-sm text-white/60 mt-2">Centralized profile for your entire org</p>
            </div>
            <div>
              <p className="text-4xl font-black" style={{ color: CYAN }}>4</p>
              <p className="text-sm text-white/60 mt-2">Audiences you can reach: talent, donors, clients, volunteers</p>
            </div>
            <div>
              <p className="text-4xl font-black" style={{ color: CYAN }}>∞</p>
              <p className="text-sm text-white/60 mt-2">Connections across the pro-democracy ecosystem</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 mt-20">
        <div className="text-center">
          <p
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: CYAN }}
          >
            Ready to Claim Your Space?
          </p>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">
            Join the Network Powering the Movement
          </h2>
          <p className="text-black/60 mb-8 max-w-xl mx-auto text-lg leading-relaxed">
            Setting up your organization's profile takes just a few minutes. Join thousands of other
            progressive groups already leveraging the GAIN Power network.
          </p>
          <Link to="/Apply?intent=org">
            <Button
              size="lg"
              className="rounded-full font-bold px-8 h-12 text-black hover:opacity-90"
              style={{ backgroundColor: CYAN }}
            >
              Get Started Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}