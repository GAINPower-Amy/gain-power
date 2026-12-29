import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import PageMeta from "@/components/shared/PageMeta";
import { Button } from "@/components/ui/button";
import RfpReviewQueue, { RFP_REVIEW_KEY } from "@/components/admin/RfpReviewQueue";
import DecisionCard from "@/components/admin/today/DecisionCard";
import FollowUps from "@/components/admin/today/FollowUps";
import PersonOrgSearch from "@/components/admin/today/PersonOrgSearch";
import { useTodayQueues } from "@/components/admin/today/useTodayQueues";

export default function AdminToday() {
  const rfpsQ = useQuery({
    queryKey: RFP_REVIEW_KEY,
    queryFn: () => base44.entities.RFP.filter({ status: "pending_review" }, "submitted_at", 100),
  });
  const { queues, refresh } = useTodayQueues(rfpsQ);
  const [picked, setPicked] = useState("");
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState("");

  // Open on the first queue that has something in it.
  const active = queues.find((q) => q.key === picked) || queues.find((q) => q.query.isLoading || q.query.data?.length) || queues[0];
  const items = active.query.data || [];
  const at = items.length ? position % items.length : 0;
  const item = items[at];

  const pick = (key) => { setPicked(key); setPosition(0); setMessage(""); };
  const step = (by) => { setPicked(active.key); setPosition((at + by + items.length) % items.length); setMessage(""); };
  const decided = async (text) => {
    // Stay on this queue: the next person slides into the same position.
    setPicked(active.key);
    setPosition(at);
    await refresh(active.key);
    setMessage(text);
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <PageMeta title="Today" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-4xl uppercase leading-tight">Today</h1>
          <PersonOrgSearch />
        </header>

        <section aria-labelledby="waiting">
          <h2 id="waiting" className="text-xl font-semibold mb-3">Waiting for your decision</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {queues.map((q) => (
              <button key={q.key} type="button" aria-pressed={q.key === active.key} onClick={() => pick(q.key)} className={`min-h-[92px] rounded-xl bg-white p-3 text-left flex flex-col justify-between ${q.key === active.key ? "border-2 border-black" : "border border-black/20 hover:border-black"}`}>
                <span className="text-3xl font-semibold leading-none">{q.query.isError ? "!" : q.query.data ? q.query.data.length : "..."}</span>
                <span className="text-sm font-medium leading-tight">{q.label}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section aria-label={active.label} className="rounded-xl border border-black/15 bg-white p-5 sm:p-6">
            {active.key === "rfps" ? <RfpReviewQueue query={rfpsQ} /> : (
              <>
                {active.query.isLoading && <p className="py-8 text-black/70">Loading...</p>}
                {active.query.isError && <p role="alert" className="py-8">This list could not load. Refresh to try again.</p>}
                {active.query.isSuccess && !item && (
                  <div className="py-8"><h3 className="text-xl font-semibold">Nothing waiting here</h3><p className="text-black/70">New ones show up in this spot.</p></div>
                )}
                {item && (
                  <>
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-black/15 pb-3">
                      <p className="text-sm font-semibold">{at + 1} of {items.length}</p>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" disabled={items.length < 2} onClick={() => step(-1)} className="h-11 rounded-full border-black/40">Back</Button>
                        <Button type="button" variant="outline" disabled={items.length < 2} onClick={() => step(1)} className="h-11 rounded-full border-black/40">Next</Button>
                      </div>
                    </div>
                    <DecisionCard key={item.id} item={item} onDecided={decided} onSkip={() => step(1)} />
                  </>
                )}
              </>
            )}
            <p role="status" className="mt-4 min-h-[24px] text-sm font-medium">{message}</p>
          </section>
          <FollowUps />
        </div>
      </div>
    </div>
  );
}
