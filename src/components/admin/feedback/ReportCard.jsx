import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BUG_STATUS, COMMENT_STATUS, PRIORITIES, SITES, safePageLink } from "@/lib/feedbackStatus";

const FIELD = "mt-1 w-full h-11 rounded-lg border border-black/40 bg-white px-3 text-sm";

const Pick = ({ id, label, value, options, empty, onChange }) => (
  <div>
    <label htmlFor={id} className="text-xs font-semibold">{label}</label>
    <select id={id} value={value || ""} onChange={(e) => onChange(e.target.value)} className={FIELD}>
      {empty && !value && <option value="">{empty}</option>}
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </div>
);

const Fact = ({ label, children }) => (children ? (
  <div>
    <dt className="text-xs font-semibold text-black/70">{label}</dt>
    <dd className="text-sm whitespace-pre-wrap break-words">{children}</dd>
  </div>
) : null);

const PageLink = ({ value }) => {
  const href = safePageLink(value);
  if (!href) return value;
  const className = "text-[#144fd9] underline";
  return href.startsWith("/")
    ? <Link to={href} className={className}>{value}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{value}</a>;
};

export default function ReportCard({ report, admins, open, onToggle, onSave }) {
  const isBug = report.feedback_type === "bug";
  const statuses = isBug ? BUG_STATUS : COMMENT_STATUS;
  const [notes, setNotes] = useState(report.admin_notes || "");
  const status = report.status || "new";
  const heading = report.title || report.improve || report.liked || report.description || "Untitled";
  const owner = admins.find((a) => a.email === report.assigned_to);

  const openScreenshot = async () => {
    // Opened before the request so the browser does not block it as a pop-up.
    const tab = window.open("", "_blank");
    try {
      const res = await base44.functions.invoke("getFeedbackScreenshot", { feedback_id: report.id });
      if (!tab) throw new Error("Allow pop-ups to open the screenshot");
      tab.opener = null;
      tab.location.href = (res?.data || res).signed_url;
    } catch (error) {
      tab?.close();
      toast.error(error?.response?.data?.error || error.message);
    }
  };

  return (
    <article className="border border-black/15 rounded-xl bg-white">
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full min-h-[64px] px-4 py-3 text-left flex flex-wrap items-center gap-x-4 gap-y-2">
        {isBug && (
          <span className={`w-10 text-center text-sm font-semibold rounded border border-black py-0.5 ${report.priority === "P0" ? "bg-black text-white" : ""}`}>
            {report.priority || "?"}
          </span>
        )}
        <span className="flex-1 min-w-[200px]">
          <span className="block font-semibold break-words line-clamp-2">{heading}</span>
          <span className="block text-sm text-black/70">
            {[SITES[report.site || "gain_power"], new Date(report.created_date).toLocaleDateString(), report.test_case_id && `Test ${report.test_case_id}`, owner && (owner.full_name || owner.email)].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="text-sm font-medium">{statuses[status] || BUG_STATUS[status] || COMMENT_STATUS[status] || status}</span>
      </button>

      {open && (
        <div className="border-t border-black/15 p-4 space-y-5">
          {isBug && status === "retest" && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold">Did the fix work?</p>
              <Button type="button" onClick={() => onSave({ status: "closed" })} className="rounded-full h-11 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold">Yes, close it</Button>
              <Button type="button" variant="outline" onClick={() => onSave({ status: "fixing" })} className="rounded-full h-11 border-black">No, still broken</Button>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Pick id={`s-${report.id}`} label="Status" value={status} options={Object.entries(statuses[status] ? statuses : { [status]: status, ...statuses })} onChange={(v) => onSave({ status: v })} />
            {isBug && <Pick id={`p-${report.id}`} label="Priority" value={report.priority} empty="Not set" options={Object.entries(PRIORITIES)} onChange={(v) => onSave({ priority: v })} />}
            {isBug && <Pick id={`o-${report.id}`} label="Who is fixing it" value={report.assigned_to} empty="No one yet" options={[...admins.map((a) => [a.email, a.full_name || a.email]), ...(report.assigned_to && !owner ? [[report.assigned_to, report.assigned_to]] : [])]} onChange={(v) => onSave({ assigned_to: v })} />}
            <Pick id={`w-${report.id}`} label="Site" value={report.site || "gain_power"} options={Object.entries(SITES)} onChange={(v) => onSave({ site: v })} />
          </div>

          <dl className="space-y-3">
            <Fact label="Details">{report.description}</Fact>
            <Fact label="Liked">{report.liked}</Fact>
            <Fact label="Would change">{report.improve}</Fact>
            <Fact label="Rating">{report.overall_rating ? `${report.overall_rating} out of 5` : ""}</Fact>
            <Fact label="Page">{report.page_url ? <PageLink value={report.page_url} /> : ""}</Fact>
            <Fact label="Browser and screen">{report.device_info}</Fact>
            <Fact label="Sent by">
              {`${[report.user_name, report.user_email].filter(Boolean).join(", ")}${report.source === "form" && !report.reporter_verified ? " (not signed in, email not confirmed)" : ""}`}
            </Fact>
          </dl>
          {report.screenshot_uri && <Button type="button" variant="outline" onClick={openScreenshot} className="rounded-full h-11 border-black">Open screenshot</Button>}

          <div>
            <label htmlFor={`n-${report.id}`} className="text-xs font-semibold">Private notes</label>
            <Textarea id={`n-${report.id}`} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1" />
            <Button type="button" variant="outline" disabled={notes === (report.admin_notes || "")} onClick={() => onSave({ admin_notes: notes })} className="mt-2 rounded-full h-11 border-black">Save notes</Button>
          </div>
        </div>
      )}
    </article>
  );
}
