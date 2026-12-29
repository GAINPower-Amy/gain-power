import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { safeUrl } from "@/lib/safeUrl";

const ItemLink = ({ to, label }) => {
  const href = safeUrl(to);
  if (!href) return null;
  const className = "inline-flex items-center min-h-[44px] font-medium text-[#144fd9] underline";
  return /^\/(?!\/)/.test(href)
    ? <Link to={href} className={className}>{label}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>;
};

// One thing waiting for a decision. `yes` and `no` are { label, run, done, confirm }.
export default function DecisionCard({ item, onDecided, onSkip }) {
  const [busy, setBusy] = useState("");

  const decide = async (key) => {
    const choice = item[key];
    if (choice.confirm && !window.confirm(choice.confirm)) return;
    setBusy(key);
    try {
      await choice.run();
      onDecided(`${item.name}: ${choice.done}.`);
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || "That did not save. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const facts = item.facts.filter(([, value]) => value);
  return (
    <article className="space-y-5">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-black/70">
        <span>{item.type}</span>
        <span>{item.since && new Date(item.since).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</span>
      </div>
      <div>
        <h3 className="text-2xl font-semibold leading-snug break-words">{item.name}</h3>
        {item.sub && <p className="text-black/80 break-words">{item.sub}</p>}
      </div>
      {item.warning && <p className="rounded-lg border border-black px-4 py-3 text-sm font-medium">{item.warning}</p>}
      <dl className="grid gap-x-5 gap-y-2 sm:grid-cols-[150px_minmax(0,1fr)]">
        {facts.map(([label, value]) => (
          <React.Fragment key={label}>
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mb-2 sm:mb-0 text-sm whitespace-pre-wrap break-words">{value}</dd>
          </React.Fragment>
        ))}
      </dl>
      {item.links?.length > 0 && <div className="flex flex-wrap gap-x-6">{item.links.map((l) => <ItemLink key={l.label} {...l} />)}</div>}
      {item.note && <p className="text-sm text-black/70">{item.note}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={Boolean(busy)} onClick={() => decide("yes")} className="rounded-full h-12 px-7 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold">{busy === "yes" ? "Saving..." : item.yes.label}</Button>
        {item.no && <Button type="button" variant="outline" disabled={Boolean(busy)} onClick={() => decide("no")} className="rounded-full h-12 px-6 border-black">{busy === "no" ? "Saving..." : item.no.label}</Button>}
        <Button type="button" variant="ghost" disabled={Boolean(busy)} onClick={onSkip} className="rounded-full h-12 text-[#144fd9]">Decide later</Button>
      </div>
    </article>
  );
}
