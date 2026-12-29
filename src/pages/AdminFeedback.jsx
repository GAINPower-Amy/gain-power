import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NewBugForm from "@/components/admin/feedback/NewBugForm";
import ReportCard from "@/components/admin/feedback/ReportCard";
import { BUG_STATUS, COMMENT_STATUS, SITES } from "@/lib/feedbackStatus";

const KEY = ["site-feedback"];
const isDone = (r) => ["closed", "implemented", "declined"].includes(r.status);

const Pill = ({ on, onClick, children }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[44px] px-4 rounded-full border border-black text-sm font-medium ${on ? "bg-black text-white" : "bg-white text-black hover:bg-black/5"}`}>
    {children}
  </button>
);

export default function AdminFeedback() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const testId = params.get("test") || "";
  const [view, setView] = useState("");
  const [filter, setFilter] = useState("open");
  const [site, setSite] = useState("");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(Boolean(testId));
  const [openId, setOpenId] = useState(params.get("id") || "");

  const { data: reports = [], isLoading, isError } = useQuery({
    queryKey: KEY,
    queryFn: () => base44.entities.SiteFeedback.list("-created_date", 500),
  });
  const { data: admins = [] } = useQuery({
    queryKey: ["feedback-admins"],
    queryFn: () => base44.entities.User.filter({ role: "admin" }, "full_name", 100),
  });

  // A link from an alert opens the list its report is in, even if it is closed.
  const linked = reports.find((r) => r.id === params.get("id"));
  const current = view || (linked && linked.feedback_type !== "bug" ? "comments" : "bugs");
  const statuses = current === "bugs" ? BUG_STATUS : COMMENT_STATUS;
  const inView = useMemo(
    () => reports.filter((r) => (r.feedback_type === "bug") === (current === "bugs")),
    [reports, current],
  );

  const term = search.trim().toLowerCase();
  const shown = inView
    .filter((r) => r.id === linked?.id || (
      (filter === "all" || (filter === "open" ? !isDone(r) : (r.status || "new") === filter))
      && (!site || (r.site || "gain_power") === site)
      && (!term || [r.title, r.description, r.improve, r.liked, r.page_url, r.user_email, r.user_name, r.test_case_id].join(" ").toLowerCase().includes(term))
    ))
    // Reports nobody has ranked yet come first, then P0 to P3. Newest first within each.
    .sort((a, b) => (current === "bugs" ? (a.priority || "").localeCompare(b.priority || "") : 0) || b.created_date.localeCompare(a.created_date));

  const count = (test) => inView.filter(test).length;
  const openBugs = reports.filter((r) => r.feedback_type === "bug" && !isDone(r)).length;
  const openComments = reports.filter((r) => r.feedback_type !== "bug" && !isDone(r)).length;

  const save = async (id, patch) => {
    try {
      await base44.entities.SiteFeedback.update(id, patch);
      await qc.invalidateQueries({ queryKey: KEY });
      toast.success("Saved");
    } catch (error) {
      toast.error(error?.message || "Could not save");
    }
  };

  const show = (next) => { setView(next); setFilter("open"); };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-4xl uppercase leading-tight">Bug tracker</h1>
        {!adding && <Button type="button" onClick={() => setAdding(true)} className="rounded-full h-11 px-6 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold">Add a bug</Button>}
      </div>

      {adding && (
        <NewBugForm
          testId={testId}
          onCancel={() => setAdding(false)}
          onDone={() => { setAdding(false); show("bugs"); qc.invalidateQueries({ queryKey: KEY }); }}
        />
      )}

      <div className="flex gap-6 border-b border-black/15 mb-6">
        {[["bugs", `Bugs (${openBugs} open)`], ["comments", `Suggestions and comments (${openComments} open)`]].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={current === key} onClick={() => show(key)} className={`min-h-[44px] pb-2 text-left font-semibold border-b-4 ${current === key ? "border-[#12ccf7]" : "border-transparent text-black/70"}`}>{label}</button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_220px] mb-4">
        <div>
          <label htmlFor="fb-search" className="text-xs font-semibold">Search</label>
          <Input id="fb-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="mt-1 h-11" />
        </div>
        <div>
          <label htmlFor="fb-site" className="text-xs font-semibold">Site</label>
          <select id="fb-site" value={site} onChange={(e) => setSite(e.target.value)} className="mt-1 w-full h-11 rounded-lg border border-black/40 bg-white px-3 text-sm">
            <option value="">All sites</option>
            {Object.entries(SITES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      <div role="group" aria-label="Status" className="flex flex-wrap gap-2 mb-6">
        <Pill on={filter === "open"} onClick={() => setFilter("open")}>All open</Pill>
        {Object.entries(statuses).map(([key, label]) => (
          <Pill key={key} on={filter === key} onClick={() => setFilter(key)}>{label} ({count((r) => (r.status || "new") === key)})</Pill>
        ))}
        <Pill on={filter === "all"} onClick={() => setFilter("all")}>Everything</Pill>
      </div>

      {isLoading && <p className="py-10 text-black/70">Loading...</p>}
      {isError && <p role="alert" className="py-10">Reports could not load. Refresh to try again.</p>}
      {!isLoading && !isError && !shown.length && (
        <p className="py-10 text-black/70">{inView.length ? "Nothing matches these filters." : current === "bugs" ? "No bugs reported yet." : "No suggestions or comments yet."}</p>
      )}
      <div className="space-y-3">
        {shown.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            admins={admins}
            open={openId === report.id}
            onToggle={() => setOpenId(openId === report.id ? "" : report.id)}
            onSave={(patch) => save(report.id, patch)}
          />
        ))}
      </div>
    </div>
  );
}
