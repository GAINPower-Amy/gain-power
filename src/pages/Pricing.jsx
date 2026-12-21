import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import PageMeta from "@/components/shared/PageMeta";
import { Check, Building2, User } from "lucide-react";

const INDIVIDUAL = [
  {name:"Free",price:"$0",period:" forever",description:"Build a profile, browse opportunities, and join the network.",features:["Public professional profile","Browse and apply for jobs","Job alerts and basic resources","Direct messaging and connections","AI Career Matchmaker","RSVP to virtual events and trainings","Skill endorsements"],href:"/Apply"},
  {name:"Premium",annualPrice:"$89.99",monthlyPrice:"$9.99",description:"More networking, career, and visibility tools.",features:["Everything in Free","Advanced search","Enhanced career tools","Free access to Personal Politics"],href:"/MembershipManagement"},
  {name:"Professional",annualPrice:"$249.99",monthlyPrice:"$24.99",description:"Maximum individual visibility and support.",features:["Everything in Premium","Priority visibility","Expanded events and professional benefits","Free access to Personal Politics"],href:"/MembershipManagement"}
];

// Organization tiers — annual only. Mirrors base44/shared/membershipTiers.ts.
const ORGANIZATIONS = [
  { name:"Basic Page", price:"Free", period:"", description:"Participate in the directory.", features:["Claim and update an organization Page","Connect approved team members","Purchase jobs à la carte on the Career Center"], href:"/employer-access?plan=basic_page", buttonLabel:"Get Started" },
  { name:"Essentials", tierId:"essentials", annualPrice:"$495", description:"Start hiring with the basics.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Enhanced Page and member analytics"], fairUse:4 },
  { name:"Organization Member", tierId:"organization_member", annualPrice:"$1,000", description:"An entry point for occasional hiring.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Careers Page Sync (up to 5 active jobs)","1 award nomination · 10% off nominations","Up to 3 Page administrators"], fairUse:8 },
  { name:"Talent Partner", tierId:"talent_partner", annualPrice:"$2,500", description:"Recruit throughout the year.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Careers Page Sync (up to 10 active jobs)","Career Center distribution to Substack & socials","2 nominations · 15% off boosts"], fairUse:20, popular:true },
  { name:"Leadership Partner", tierId:"leadership_partner", annualPrice:"$5,000", description:"Year-round talent and community partnership.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Careers Page Sync (up to 25 active jobs)","Career Center distribution to Substack & socials","Boosted placement on the job board","5 nominations · 1 VCF booth · 20% off boosts"], fairUse:40 },
  { name:"Leadership Circle", tierId:"leadership_circle", annualPrice:"$10,000", description:"High-volume recruiting and strategy.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Careers Page Sync (up to 50 active jobs)","Career Center distribution to Substack & socials","Boosted placement on the job board","8 nominations · 2 VCF booths · 25% off boosts"], fairUse:75 },
  { name:"Job Spiders", tierId:"job_spiders", annualPrice:"$15,000", description:"Unlimited postings for high-volume recruiters.", features:["Unlimited job posting (30-day listings, renew anytime)","GAIN Talent ATS","Careers Page Sync (up to 100 active jobs)","Career Center distribution to Substack & socials","Boosted placement on the job board","10 nominations · 2 VCF booths · 30% off boosts","Dedicated account manager · API access"], fairUse:null, popular:true },
  { name:"Infrastructure Partner", price:"$25,000+", period:"", description:"A tailored institution-level relationship.", features:["Everything in Job Spiders","Custom/high-volume partnership","Multi-Page & cross-program support","Institution-level strategy"], href:"/Contact", buttonLabel:"Contact Us", fairUse:null }
];

export default function Pricing() {
  const [tab, setTab] = useState("organizations");
  const [cycle, setCycle] = useState("annual");
  const [checkoutTier, setCheckoutTier] = useState(null);
  const navigate = useNavigate();

  const plans = tab === "organizations" ? ORGANIZATIONS : INDIVIDUAL;
  const getPrice = (p) => {
    if (p.price) return { price: p.price, period: p.period || "" };
    // Organizations are annual only; ignore the cycle toggle.
    if (tab === "organizations") return { price: p.annualPrice, period: "/yr" };
    if (cycle === "monthly") return { price: p.monthlyPrice, period: "/mo" };
    return { price: p.annualPrice, period: "/yr" };
  };
  const isFree = (p) => p.price === "Free" || p.price === "$0" || (!p.price && cycle === "annual" && !p.annualPrice);

  // Checkout from the pricing page: when the logged-in user manages exactly one
  // org, start Stripe checkout directly with billing_cycle 'annual' + the tier
  // id; otherwise hand off to the upgrade page to pick the org.
  const handleChoose = async (tierId) => {
    setCheckoutTier(tierId);
    try {
      const authd = await base44.auth.isAuthenticated();
      // A signed-out employer goes to the employer sign-up that names this plan, then
      // back here for checkout. The member waitlist is for people asking to join.
      if (!authd) { navigate(`/employer-access?plan=${tierId}`); return; }
      const res = await base44.functions.invoke("getMyOrganizations", {});
      const orgs = res?.data?.organizations || [];
      if (orgs.length === 1) {
        const r = await base44.functions.invoke("stripeOrgCheckout", { orgId: orgs[0].organization.id, tier: tierId, billing_cycle: "annual" });
        if (r?.data?.url) { window.location.href = r.data.url; return; }
        toast.error(r?.data?.error || "Could not start checkout.");
      } else {
        navigate(`/OrgMembershipUpgrade?tier=${tierId}`);
      }
    } catch {
      toast.error("Could not start checkout.");
    }
    setCheckoutTier(null);
  };

  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Pricing | GAIN Power" />
      <section className="bg-black text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black uppercase">Membership That Powers the Work</h1>
          <p className="text-white/70 mt-4">Free access for people and basic Pages; paid value for recruiting, visibility, and organizational partnership.</p>
          <div className="flex flex-col items-center gap-4 mt-8">
            <div className="inline-flex bg-white/10 rounded-full p-1">
              <button onClick={() => setTab("individuals")} className={`px-5 py-2.5 rounded-full text-sm font-bold flex gap-2 ${tab === "individuals" ? "bg-[#12ccf7] text-black" : "text-white"}`}><User className="w-4 h-4" />Individuals</button>
              <button onClick={() => setTab("organizations")} className={`px-5 py-2.5 rounded-full text-sm font-bold flex gap-2 ${tab === "organizations" ? "bg-[#12ccf7] text-black" : "text-white"}`}><Building2 className="w-4 h-4" />Organizations</button>
            </div>
            {/* Annual/monthly toggle applies to individual plans only; org tiers are annual-only. */}
            {tab === "individuals" && (
              <div className="inline-flex bg-white/10 rounded-full p-1">
                <button onClick={() => setCycle("annual")} className={`px-5 py-2 rounded-full text-xs font-bold ${cycle === "annual" ? "bg-[#bffa30] text-black" : "text-white"}`}>Annual <span className="opacity-70">save ~17%</span></button>
                <button onClick={() => setCycle("monthly")} className={`px-5 py-2 rounded-full text-xs font-bold ${cycle === "monthly" ? "bg-[#bffa30] text-black" : "text-white"}`}>Monthly</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className={`grid gap-6 ${tab === "organizations" ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-3"}`}>
          {plans.map((p) => {
            const { price, period } = getPrice(p);
            const note = p.fairUse === undefined ? null : p.fairUse === null ? "Unlimited job posting — no fair-use cap." : `Fair use: about ${p.fairUse} posts per year; we'll reach out if you go well beyond — we never block a post.`;
            return (
              <div key={p.name} className={`relative rounded-2xl border-2 p-6 flex flex-col ${p.popular ? "border-[#12ccf7] shadow-[4px_4px_0_#12ccf7]" : "border-black shadow-[4px_4px_0_#000]"}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#12ccf7] px-3 py-1 rounded-full text-[10px] font-bold uppercase">Most Popular</span>}
                <h3 className="text-lg font-black uppercase">{p.name}</h3>
                <div className="mt-2"><span className="text-3xl font-black">{price}</span><span className="text-sm text-black/50">{period}</span></div>
                <p className="text-sm text-black/55 mt-2 mb-6">{p.description}</p>
                <ul className="space-y-3 flex-1 mb-6">
                  {p.features.map((f) => <li key={f} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-green-600 shrink-0" />{f}</li>)}
                </ul>
                {note && <p className="text-[11px] text-black/45 mb-4 -mt-2">{note}</p>}
                {p.tierId ? (
                  <button onClick={() => handleChoose(p.tierId)} disabled={checkoutTier === p.tierId} className="w-full py-3 rounded-full text-center text-xs font-bold uppercase bg-black text-white disabled:opacity-60">
                    {checkoutTier === p.tierId ? "Loading..." : "Choose Plan"}
                  </button>
                ) : (
                  <Link to={p.href} className="w-full py-3 rounded-full text-center text-xs font-bold uppercase bg-black text-white block">{p.buttonLabel || (isFree(p) ? "Get Started" : "Choose Plan")}</Link>
                )}
              </div>
            );
          })}
        </div>

        {tab === "organizations" && (
          <div className="mt-10 space-y-4">
            <div className="rounded-2xl bg-slate-50 border p-6 text-sm text-black/65">
              <strong>Just need one post?</strong> Post à la carte for $149 — <Link to="/post-a-job" className="text-[#144fd9] font-semibold underline">choose where to post</Link>. Annual members post unlimited 30-day listings and renew anytime. Careers Page Sync requires approval, technical compatibility, and compliance with the active-job limit.
            </div>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-sm text-black/70">
              <strong className="text-amber-900">What does "fair use" mean?</strong> Paid tiers are generous allocations intended for legitimate hiring by your organization. Fair use prevents abuse — mass-duplicate postings, low-quality or fraudulent listings, automated spam, or reselling access. We never block a post; we'll reach out if usage goes well beyond the tier's norm, and repeated abuse may result in plan review.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}