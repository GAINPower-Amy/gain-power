import React from "react";
import { Check, Pencil, Trash2, Cloud, CloudOff } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIORITY = {
  high: "border-red-200 bg-red-50 text-red-700",
  normal: "border-blue-200 bg-blue-50 text-blue-700",
  low: "border-black/10 bg-black/5 text-black/50",
};

export default function TaskRow({ task, synced, configured = true, onToggle, onEdit, onDelete }) {
  const done = task.status === "done";
  const overdue = task.due_date && !done && task.due_date < new Date().toISOString().slice(0, 10);

  return (
    <div className="group flex items-start gap-3 px-4 py-3.5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={done ? "Mark as open" : "Mark as done"}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          done ? "border-[#22b370] bg-[#22b370] text-white" : "border-black/25 text-transparent hover:border-black",
        )}
      >
        <Check className="h-3 w-3" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-semibold leading-snug", done ? "text-black/40 line-through" : "text-black")}>
          {task.title}
        </p>
        {task.notes && <p className="mt-1 truncate text-xs leading-relaxed text-black/50">{task.notes}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide">
          {task.priority && task.priority !== "normal" && (
            <span className={cn("rounded-full border px-2 py-0.5", PRIORITY[task.priority])}>{task.priority}</span>
          )}
          {task.status === "in_progress" && (
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-700">In progress</span>
          )}
          {task.due_date && (
            <span className={cn("rounded-full border px-2 py-0.5", overdue ? "border-red-200 bg-red-50 text-red-700" : "border-black/10 bg-black/5 text-black/50")}>
              {overdue ? "Overdue " : "Due "}
              {task.due_date}
            </span>
          )}
          {task.assigned_to && (
            <span className="rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-black/50">{task.assigned_to}</span>
          )}
          {!configured ? (
            // No CRM task endpoint is connected, so there is nothing to send yet.
            <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-black/40">
              <CloudOff className="h-3 w-3" /> Saved here
            </span>
          ) : task.crm_error && !synced ? (
            <span title={task.crm_error} className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-700">
              <CloudOff className="h-3 w-3" /> CRM error
            </span>
          ) : synced ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-green-700">
              <Cloud className="h-3 w-3" /> In CRM
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-black/40">
              <CloudOff className="h-3 w-3" /> Not sent
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button type="button" onClick={onEdit} aria-label="Edit task" className="rounded-lg p-1.5 text-black/40 hover:bg-black/5 hover:text-black">
          <Pencil className="h-4 w-4" />
        </button>
        <button type="button" onClick={onDelete} aria-label="Delete task" className="rounded-lg p-1.5 text-black/40 hover:bg-red-50 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}