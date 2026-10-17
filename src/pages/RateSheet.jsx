import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

// Annual only. Mirrors base44/shared/membershipTiers.ts — no job credits.
const tiers = [
  ["Essentials", "$495", "Unlimited (fair-use ~4)", "—", "GAIN Talent ATS · 10% off nominations"],
  ["Organization Member", "$1,000", "Unlimited (~8)", "60 days / 5 active", "ATS · 1 nomination · 10% off · 3 admins"],
  ["Talent Partner", "$2,500", "Unlimited (~20)", "90 days / 10 active", "+ Career Center distribution · 2 nominations · 15% off boosts"],
  ["Leadership Partner", "$5,000", "Unlimited (~40)", "180 days / 25 active", "+ Boosted placement · 5 nominations · 1 booth · 20% off"],
  ["Leadership Circle", "$10,000", "Unlimited (~75)", "12 months / 50 active", "+ 8 nominations · 2 booths · 25% off"],
  ["Job Spiders", "$15,000", "Unlimited", "12 months / 100 active", "+ API access · account manager · 10 nominations · 30% off"],
  ["Infrastructure Partner", "$25,000+", "Unlimited", "12 months / custom", "Custom/high-volume institution-level partnership"]
];

export default function RateSheet() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black uppercase">2026 GAIN Power Rate Sheet</h1>
      <p className="text-black/60 mt-3 mb-10">Recruiting products and annual organization membership for the GAINPower.app platform.</p>

      <section className="grid md:grid-cols-3 gap-5 mb-12">
        <div className="border-2 border-black rounded-2xl p-6">
          <h2 className="font-bold">Standard Job (à la carte)</h2>
          <p className="text-3xl font-black my-2">$149</p>
          <p className="text-sm text-black/60">30-day posting, no membership required</p>
        </div>
        <div className="border-2 border-black rounded-2xl p-6">
          <h2 className="font-bold">Featured Job</h2>
          <p className="text-3xl font-black my-2">$449</p>
          <p className="text-sm text-black/60">Featured placement and promotion (30 days)</p>
        </div>
        <div className="border-2 border-[#12ccf7] rounded-2xl p-6">
          <h2 className="font-bold">Member Advantage</h2>
          <p className="text-xl font-black my-2">Unlimited posting</p>
          <p className="text-sm text-black/60">Annual members post unlimited 30-day listings</p>
        </div>
      </section>

      <div className="overflow-x-auto border rounded-2xl">
        <table className="w-full min-w-[900px]">
          <thead className="bg-black text-white">
            <tr>{["Annual plan", "Price", "Job posting", "Careers Page Sync", "Member benefits"].map((h) => <th key={h} className="p-4 text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {tiers.map((r, i) => <tr key={r[0]} className={i % 2 ? "bg-slate-50" : ""}>{r.map((c) => <td key={c} className="p-4 border-t">{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#bffa30]/20 p-6">
          <h2 className="font-bold mb-3">All paid plans include</h2>
          {["Unlimited 30-day job postings (renew anytime)","GAIN Talent ATS","Enhanced organization Page and member recognition","Content, event, and community benefits that increase by tier"].map((x) => <p key={x} className="flex gap-2 text-sm mb-2"><Check className="w-4 h-4 text-green-700" />{x}</p>)}
        </div>
        <div className="rounded-2xl bg-slate-100 p-6">
          <h2 className="font-bold mb-3">Careers Page Sync terms</h2>
          <p className="text-sm text-black/65">Automatic import from an approved careers page or ATS feed. Setup is subject to permission and technical compatibility. Imported jobs are capped by the active-job allowance and sync continues while the membership is active.</p>
        </div>
      </div>

      <p className="text-xs text-black/50 mt-6">Fair-use tiers are generous allocations for legitimate hiring; we never block a post. Infrastructure Partner is arranged directly with GAIN Power.</p>

      <div className="mt-8"><Link to="/Pricing" className="inline-flex bg-black text-white rounded-full px-6 py-3 text-sm font-bold">View Membership Details</Link></div>
    </div>
  );
}