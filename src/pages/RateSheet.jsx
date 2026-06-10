import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Briefcase, Building2, User, CheckCircle2, ArrowRight, Check, Minus } from "lucide-react";

export default function RateSheet() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-16">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">2026 Commercial Offerings &amp; Rate Sheet</h1>
        <p className="text-black/50 mt-3 max-w-xl mx-auto">
          Review our current pricing for memberships, job board products, and organizational features.
        </p>
      </div>

      <div className="space-y-12">
        {/* Job Products */}
        <div className="border border-black/10 rounded-3xl p-8 bg-white shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Job Board Postings</h2>
              <p className="text-black/50 text-sm">Find top talent across the progressive ecosystem.</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="border border-black/5 rounded-2xl p-6 bg-slate-50">
              <h3 className="font-bold text-lg">30-Day Job Posting</h3>
              <p className="text-3xl font-black mt-2 mb-4">$149</p>
              <ul className="space-y-2 mb-6">
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Standard job listing</li>
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Syndicate job to Google</li>
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Find candidates of all backgrounds</li>
              </ul>
            </div>
            <div className="border-2 border-black rounded-2xl p-6 bg-white shadow-md relative">
              <div className="absolute top-0 right-6 -translate-y-1/2 bg-black text-white px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider">Most Popular</div>
              <h3 className="font-bold text-lg">Featured Job</h3>
              <p className="text-3xl font-black mt-2 mb-4">$449 <span className="text-sm font-medium text-black/40">/ 60 days</span></p>
              <ul className="space-y-2 mb-6">
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Featured placement</li>
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Newsletter feature (31K+)</li>
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Social promotion (50K+)</li>
                <li className="flex gap-2 text-sm items-center"><CheckCircle2 className="w-4 h-4 text-green-500" /> Shared on Substack &amp; Google Group</li>
              </ul>
            </div>
          </div>
          
          <div className="flex justify-end border-t border-black/5 pt-6">
            <Link to={createPageUrl("JobProducts")}>
              <Button className="rounded-full gap-2">Go to Job Board <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>

        {/* Organization Memberships */}
        <div className="border border-black/10 rounded-3xl p-8 bg-white shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Organization Premium Memberships</h2>
              <p className="text-black/50 text-sm">Enhance your directory listing and unlock premium tools.</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="border border-black/10 rounded-2xl p-6">
              <h3 className="font-bold text-lg">Premium Tier 1</h3>
              <p className="text-3xl font-black mt-2 mb-4">$1,000 <span className="text-sm font-medium text-black/40">/ year</span></p>
              <p className="text-sm text-black/60 mb-6">Small organization premium membership. Includes portfolio builder, testimonials, and direct lead messaging.</p>
            </div>
            <div className="border border-black/10 rounded-2xl p-6">
              <h3 className="font-bold text-lg">Premium Tier 2</h3>
              <p className="text-3xl font-black mt-2 mb-4">$2,500 <span className="text-sm font-medium text-black/40">/ year</span></p>
              <p className="text-sm text-black/60 mb-6">Medium organization premium membership. Expanded reach and premium directory placement.</p>
            </div>
            <div className="border border-black/10 rounded-2xl p-6">
              <h3 className="font-bold text-lg">Premium Tier 3</h3>
              <p className="text-3xl font-black mt-2 mb-4">$5,000 <span className="text-sm font-medium text-black/40">/ year</span></p>
              <p className="text-sm text-black/60 mb-6">Large organization premium membership. Maximum exposure and comprehensive tools.</p>
            </div>
          </div>

          {/* Feature Comparison Table */}
          <div className="mb-8 overflow-x-auto border border-black/10 rounded-2xl shadow-sm">
            <table className="w-full text-sm text-left border-collapse min-w-[600px]">
              <thead className="bg-slate-50">
                <tr className="border-b border-black/10">
                  <th className="py-4 px-6 font-bold text-black/60 w-2/5">Features &amp; Benefits</th>
                  <th className="py-4 px-6 font-bold text-center">Tier 1</th>
                  <th className="py-4 px-6 font-bold text-center">Tier 2</th>
                  <th className="py-4 px-6 font-bold text-center">Tier 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 bg-white">
                {[
                  { name: "Directory Placement", t1: "Standard", t2: "Premium", t3: "Maximum Exposure" },
                  { name: "Portfolio Builder", t1: true, t2: true, t3: true },
                  { name: "Client Testimonials", t1: true, t2: true, t3: true },
                  { name: "Direct Lead Messaging", t1: true, t2: true, t3: true },
                  { name: "Included Job Postings", t1: "2 / year", t2: "10 / year", t3: "Unlimited" },
                  { name: "Newsletter Highlights", t1: false, t2: "1 / year", t3: "4 / year" },
                  { name: "Social Media Promotion", t1: false, t2: true, t3: "Priority Campaigns" },
                  { name: "Dedicated Account Manager", t1: false, t2: false, t3: true },
                ].map((feature, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 font-medium text-black/80">{feature.name}</td>
                    <td className="py-4 px-6 text-center">
                      {typeof feature.t1 === "boolean" ? (feature.t1 ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />) : <span className="text-black/70 font-medium whitespace-nowrap">{feature.t1}</span>}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {typeof feature.t2 === "boolean" ? (feature.t2 ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />) : <span className="text-black/70 font-medium whitespace-nowrap">{feature.t2}</span>}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {typeof feature.t3 === "boolean" ? (feature.t3 ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />) : <span className="text-black/70 font-medium whitespace-nowrap">{feature.t3}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-black/5 pt-6">
            <Link to={createPageUrl("OrgDashboard")}>
              <Button variant="outline" className="rounded-full gap-2">Manage Org Membership <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>

        {/* Individual Memberships */}
        <div className="border border-black/10 rounded-3xl p-8 bg-white shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Individual Memberships</h2>
              <p className="text-black/50 text-sm">Join the community to unlock networking and learning resources.</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="border border-black/10 rounded-2xl p-6">
              <h3 className="font-bold text-lg">Free</h3>
              <p className="text-3xl font-black mt-2 mb-4">$0</p>
              <p className="text-sm text-black/60 mb-6">Basic access to build your profile and browse opportunities across the network.</p>
            </div>
            <div className="border border-blue-500 rounded-2xl p-6 shadow-md relative">
              <div className="absolute top-0 right-6 -translate-y-1/2 bg-blue-500 text-white px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider">Most Popular</div>
              <h3 className="font-bold text-lg">Premium</h3>
              <p className="text-3xl font-black mt-2 mb-4">$89.99 <span className="text-sm font-medium text-black/40">/ year</span></p>
              <p className="text-sm text-black/60 mb-6">Full networking access, direct messaging, and advanced career tools.</p>
            </div>
            <div className="border border-black rounded-2xl p-6 bg-slate-50">
              <h3 className="font-bold text-lg">Professional</h3>
              <p className="text-3xl font-black mt-2 mb-4">$249.99 <span className="text-sm font-medium text-black/40">/ year</span></p>
              <p className="text-sm text-black/60 mb-6">Maximum visibility, VIP event access, and priority placement in recruiter searches.</p>
            </div>
          </div>

          {/* Individual Feature Comparison Table */}
          <div className="mb-8 overflow-x-auto border border-black/10 rounded-2xl shadow-sm">
            <table className="w-full text-sm text-left border-collapse min-w-[600px]">
              <thead className="bg-slate-50">
                <tr className="border-b border-black/10">
                  <th className="py-4 px-6 font-bold text-black/60 w-2/5">Features &amp; Benefits</th>
                  <th className="py-4 px-6 font-bold text-center">Free</th>
                  <th className="py-4 px-6 font-bold text-center text-blue-600">Premium</th>
                  <th className="py-4 px-6 font-bold text-center">Professional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 bg-white">
                {[
                  { category: "Profile & Visibility" },
                  { name: "Public Member Profile & Resume", f: true, p: true, pro: true },
                  { name: "Verified Professional Badge", f: false, p: false, pro: true },
                  { name: "Priority Recruiter Search Placement", f: false, p: false, pro: true },
                  { category: "Directory Access" },
                  { name: "Browse Organizations & Campaigns", f: true, p: true, pro: true },
                  { name: "View Member Profiles", f: true, p: true, pro: true },
                  { name: "Advanced Search Filters", f: false, p: true, pro: true },
                  { name: "View Contact Information", f: false, p: true, pro: true },
                  { name: "See Who Viewed Your Profile", f: false, p: false, pro: true },
                  { category: "Job Board Privileges" },
                  { name: "Browse Job Listings", f: true, p: true, pro: true },
                  { name: "Save & Bookmark Jobs", f: true, p: true, pro: true },
                  { name: "1-Click Apply with Resume", f: false, p: true, pro: true },
                  { name: "Salary Benchmarking Tools", f: false, p: true, pro: true },
                  { category: "Networking Features" },
                  { name: "Weekly Newsletters", f: true, p: true, pro: true },
                  { name: "Direct Messaging & Connections", f: false, p: true, pro: true },
                  { name: "AI Career Matchmaker", f: false, p: true, pro: true },
                  { name: "Earn & Give Skill Endorsements", f: false, p: true, pro: true },
                  { name: "RSVP to Virtual Events & Trainings", f: false, p: true, pro: true },
                  { name: "Free VIP Access to In-Person Events", f: false, p: false, pro: true },
                ].map((feature, idx) => (
                  feature.category ? (
                    <tr key={idx} className="bg-slate-100/50">
                      <td colSpan={4} className="py-3 px-6 font-bold text-black/70 text-xs uppercase tracking-wider">{feature.category}</td>
                    </tr>
                  ) : (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-medium text-black/80">{feature.name}</td>
                      <td className="py-4 px-6 text-center">
                        {feature.f ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {feature.p ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {feature.pro ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <Minus className="w-5 h-5 text-black/20 mx-auto" />}
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-black/5 pt-6">
            <Link to={createPageUrl("Join")}>
              <Button variant="outline" className="rounded-full gap-2">Join as Individual <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}