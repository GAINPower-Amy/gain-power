import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";

// À la carte job postings: the employer buys a posting here and the paid credits
// unlock publishing on the job editor. Payment runs through the in-app checkout.
export default function JobPostingPurchase({ orgId }) {
  const navigate = useNavigate();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["jobProducts-purchase"],
    queryFn: () => base44.entities.JobProduct.filter({ is_active: true }, "price", 50),
  });

  const sellable = products.filter((p) => Number(p.job_credits || 0) > 0);
  if (!orgId || isLoading || sellable.length === 0) return null;

  return (
    <section id="buy-postings" className="mb-8">
      <div className="flex items-center gap-2 mb-3">
        <CreditCard className="w-4 h-4 text-black/40" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-black/50">Buy job postings</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sellable.map((p) => (
          <div key={p.id} className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col">
            <p className="font-semibold text-sm">{p.title}</p>
            <p className="text-2xl font-bold mt-1">${Number(p.price).toLocaleString()}</p>
            <p className="text-xs text-black/50 mt-1">
              {Number(p.job_credits) === 1 ? "1 job posting" : `${p.job_credits} job postings`}
              {p.duration_days ? ` · ${p.duration_days} days each` : ""}
            </p>
            <Button
              size="sm"
              className="mt-4 bg-black text-white hover:bg-black/80"
              onClick={() => navigate(`/CheckoutPage?product_id=${p.id}&org_id=${orgId}`)}
            >
              Buy now
            </Button>
          </div>
        ))}
      </div>
      <p className="text-xs text-black/40 mt-3">
        Secure card checkout. Credits land on this organization the moment payment clears.
      </p>
    </section>
  );
}