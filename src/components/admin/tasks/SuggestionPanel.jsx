import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Lightbulb, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

// New suggestions people sent through the in-app feedback widget or the assistant.
// They stay suggestions until an admin promotes one, which is what creates a task.
export default function SuggestionPanel({ onConvert }) {
  const queryClient = useQueryClient();

  const { data: feedback = [] } = useQuery({
    queryKey: ["admin-task-suggestions"],
    queryFn: async () => {
      const page = await base44.entities.SiteFeedback.filter({ status: "new" }, { sort: "-created_date", limit: 20 });
      // The feedback bot files its chat answers without always setting a type, so
      // anything it captured counts as a suggestion too. Bugs stay in Admin Feedback.
      return (page.items || []).filter(
        (item) => item.feedback_type === "suggestion" || item.source === "bot",
      );
    },
  });

  const { data: promoted = new Set() } = useQuery({
    queryKey: ["admin-task-suggestion-refs"],
    queryFn: async () => {
      const page = await base44.entities.AdminTask.filter({ source: "suggestion" }, { sort: "-created_date", limit: 200 });
      return new Set((page.items || []).map((task) => task.source_ref).filter(Boolean));
    },
  });

  const pending = feedback.filter((item) => !promoted.has(item.id));
  if (!pending.length) return null;

  const convert = async (item) => {
    const title = (item.title || item.improve || item.description || "App suggestion").trim().slice(0, 200);
    const notes = [
      item.description || item.improve || "",
      item.page_url ? `Reported on ${item.page_url}` : "",
      item.user_name || item.user_email ? `Sent by ${item.user_name || item.user_email}` : "",
    ].filter(Boolean).join("\n").slice(0, 4000);
    await base44.entities.AdminTask.create({ title, notes, source: "suggestion", source_ref: item.id });
    await queryClient.invalidateQueries({ queryKey: ["admin-task-suggestion-refs"] });
    onConvert();
  };

  return (
    <section className="mt-10">
      <h2 className="mb-1 flex items-center gap-2 font-display text-lg uppercase tracking-tight text-black">
        <Lightbulb className="h-4 w-4" /> Suggestions from the app
      </h2>
      <p className="mb-4 text-xs leading-relaxed text-black/50">
        What people asked for in the app. Promote one to put it on the list above, which reaches your CRM once that connection is set up.
      </p>
      <div className="divide-y divide-black/5 overflow-hidden rounded-2xl border-2 border-black/10 bg-white">
        {pending.map((item) => (
          <div key={item.id} className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-black">{item.title || item.improve || item.description}</p>
              <p className="mt-0.5 truncate text-xs text-black/45">
                {[item.user_name || item.user_email, item.page_url].filter(Boolean).join(" · ")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => convert(item)}
              className="flex shrink-0 items-center gap-1 rounded-full border-2 border-black/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-black/60 hover:border-black hover:text-black"
            >
              Make task <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}