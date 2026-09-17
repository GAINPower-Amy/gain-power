import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import VendorScoreSummary from "@/components/rfp/VendorScoreSummary";
import VendorScoreTable from "@/components/rfp/VendorScoreTable";
import { buildVendorScoreboard, summarizeScoreboard } from "@/lib/vendorScores";

export default function VendorScoreDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [scores, proposals] = await Promise.all([
          base44.entities.ProposalScore.list("-created_date", 500),
          base44.entities.Proposal.list("-created_date", 500),
        ]);
        if (cancelled) return;
        const board = buildVendorScoreboard(scores, proposals);
        setRows(board);
        setSummary(summarizeScoreboard(board));
      } catch (err) {
        if (!cancelled) setError(err?.message || "Scores could not be loaded.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-wider text-black/40">Procurement</p>
      <h1 className="mt-1 text-3xl font-black uppercase tracking-tight text-black sm:text-4xl">
        Vendor scoreboard
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-black/60">
        Average rubric score for every vendor across the proposals they submitted. Each proposal counts
        once, so a heavily reviewed submission doesn't skew the ranking.
      </p>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-black/15 border-t-black" />
        </div>
      ) : error ? (
        <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">{error}</p>
      ) : !rows.length ? (
        <div className="mt-8 rounded-2xl border border-dashed border-black/15 bg-black/[0.02] px-6 py-16 text-center">
          <h2 className="text-lg font-bold text-black">No scored proposals yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-black/55">
            Once you score proposals against an RFP's rubric, each vendor's average appears here.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8">
            <VendorScoreSummary summary={summary} />
          </div>
          <div className="mt-8">
            <VendorScoreTable rows={rows} />
          </div>
        </>
      )}
    </div>
  );
}