import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import PageMeta from "@/components/shared/PageMeta";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Check, Loader2 } from "lucide-react";

// Employer plans, named here so a public Pricing or Post a Job click can carry the
// employer's choice through sign-up and on to the plan checkout. Prices mirror the
// Pricing page and base44/shared/membershipTiers.ts.
const PLANS = {
  essentials: {
    name: "Essentials",
    price: "$495",
    period: "/yr",
    summary: "Start hiring with the basics.",
    includes: ["Unlimited job posting, 30-day listings", "GAIN Talent ATS", "Enhanced Page and member analytics"],
  },
  organization_member: {
    name: "Organization Member",
    price: "$1,000",
    period: "/yr",
    summary: "An entry point for occasional hiring.",
    includes: ["Unlimited job posting, 30-day listings", "Careers Page Sync, up to 5 active jobs", "Up to 3 Page administrators"],
  },
  talent_partner: {
    name: "Talent Partner",
    price: "$2,500",
    period: "/yr",
    summary: "Recruit throughout the year.",
    includes: ["Unlimited job posting, 30-day listings", "Careers Page Sync, up to 10 active jobs", "Career Center distribution to Substack and socials"],
  },
  leadership_partner: {
    name: "Leadership Partner",
    price: "$5,000",
    period: "/yr",
    summary: "Year-round talent and community partnership.",
    includes: ["Unlimited job posting, 30-day listings", "Careers Page Sync, up to 25 active jobs", "Boosted placement on the job board"],
  },
  leadership_circle: {
    name: "Leadership Circle",
    price: "$10,000",
    period: "/yr",
    summary: "High-volume recruiting and strategy.",
    includes: ["Unlimited job posting, 30-day listings", "Careers Page Sync, up to 50 active jobs", "8 nominations and 2 VCF booths"],
  },
  job_spiders: {
    name: "Job Spiders",
    price: "$15,000",
    period: "/yr",
    summary: "Unlimited postings for high-volume recruiters.",
    includes: ["Careers Page Sync, up to 100 active jobs", "Dedicated account manager", "API access"],
  },
  basic_page: {
    name: "Basic Page",
    price: "Free",
    period: "",
    summary: "Participate in the directory.",
    includes: ["Claim and update an organization Page", "Connect approved team members", "Purchase jobs à la carte in the Career Center"],
  },
};

const DEFAULT_PLAN = "essentials";

export default function EmployerAccess() {
  const params = new URLSearchParams(window.location.search);
  const planKey = PLANS[params.get("plan")] ? params.get("plan") : "";
  const postingIntent = !planKey;
  const plan = PLANS[planKey || DEFAULT_PLAN];

  const [auth, setAuth] = useState({ loading: true, user: null });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const authenticated = await base44.auth.isAuthenticated();
        const user = authenticated ? await base44.auth.me() : null;
        if (alive) setAuth({ loading: false, user });
      } catch {
        if (alive) setAuth({ loading: false, user: null });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const here = window.location.pathname + window.location.search;
  const signupHref = `/register?employer=1&returnTo=${encodeURIComponent(here)}`;
  const signinHref = `/login?returnTo=${encodeURIComponent(here)}`;
  const checkoutHref =
    planKey === "basic_page" ? "/OrgEdit" : `/MembershipManagement?tab=org&tier=${planKey || DEFAULT_PLAN}`;
  const checkoutLabel = planKey === "basic_page" ? "Create your organization page" : "Continue to plan checkout";

  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Employer access | GAIN Power" description="Create an employer account and continue to the plan or job-posting checkout." />

      <section className="bg-black text-white py-16">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#12ccf7]">Employers</p>
          <h1 className="font-display uppercase text-4xl md:text-5xl mt-3">Hire on GAIN Power</h1>
          <p className="text-white/70 mt-4 max-w-2xl">
            Employer accounts are separate from the member waitlist. Sign in or create an employer account, and we will
            bring you straight back here to finish the plan or job-posting checkout.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12 grid gap-6 md:grid-cols-2 items-start">
        <div className="rounded-2xl border-2 border-black shadow-[4px_4px_0_#000] p-7">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-[#12ccf7] px-2.5 py-1 rounded-full">
            <Building2 className="w-3 h-3" /> {postingIntent ? "Job posting" : "Plan selected"}
          </span>
          <h2 className="font-display uppercase text-2xl mt-4">
            {postingIntent ? "Post a job as an employer" : plan.name}
          </h2>
          <div className="mt-2">
            <span className="text-3xl font-black">{`${plan.price}${plan.period}`}</span>
            {postingIntent && <span className="block text-xs text-black/50 mt-1">{plan.name} is the entry plan that includes unlimited posting.</span>}
          </div>
          <p className="text-sm text-black/55 mt-3">{plan.summary}</p>
          <ul className="mt-5 space-y-2.5">
            {plan.includes.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-black/70">
                <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link to="/pricing" className="inline-block mt-6 text-xs font-bold uppercase tracking-wider text-[#144fd9] underline underline-offset-4">
            Compare every plan
          </Link>
        </div>

        <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-7">
          {auth.loading ? (
            <div className="flex items-center gap-2 text-sm text-black/50">
              <Loader2 className="w-4 h-4 animate-spin" /> Checking your account…
            </div>
          ) : auth.user ? (
            <>
              <h2 className="font-display uppercase text-xl">You're signed in</h2>
              <p className="text-sm text-black/60 mt-2">
                Signed in as {auth.user.full_name || auth.user.email}. Next, create or select your organization, then
                finish checkout.
              </p>
              <Link to={checkoutHref} className="block mt-6">
                <Button className="w-full bg-black text-white hover:bg-black/85 rounded-full font-bold uppercase tracking-wider text-xs py-3">
                  {checkoutLabel} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-black/50">
                <Link to="/OrgDashboard" className="underline underline-offset-4 hover:text-black">My organizations</Link>
                <Link to="/post-a-job" className="underline underline-offset-4 hover:text-black">Post a job</Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display uppercase text-xl">Create your employer account</h2>
              <p className="text-sm text-black/60 mt-2">
                An employer account lets you create your organization page, post jobs, and pay for a plan. It is separate
                from the member waitlist.
              </p>
              <Link to={signupHref} className="block mt-6">
                <Button className="w-full bg-black text-white hover:bg-black/85 rounded-full font-bold uppercase tracking-wider text-xs py-3">
                  Create employer account <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to={signinHref} className="block mt-3">
                <Button variant="outline" className="w-full rounded-full font-bold uppercase tracking-wider text-xs py-3">
                  I already have an account
                </Button>
              </Link>
              <p className="text-[11px] text-black/45 mt-4">
                We bring you back to this page after sign-in, then on to checkout.
              </p>
            </>
          )}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-16">
        <p className="text-xs text-black/45">
          Not hiring? The{" "}
          <Link to="/waitlist" className="underline underline-offset-4 hover:text-black">member waitlist</Link> is where
          individuals ask to join the network.
        </p>
      </section>
    </div>
  );
}