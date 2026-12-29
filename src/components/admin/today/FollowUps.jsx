import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const KEY = ["today", "tasks"];
const localToday = () => new Date().toLocaleDateString("en-CA");

// Open admin tasks: dated ones first, soonest at the top. These are the same tasks
// as the Admin Tasks page, so changes are sent on to the GAINiverse CRM too.
export default function FollowUps() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(localToday);
  const [saving, setSaving] = useState(false);
  const { data: tasks = [], isLoading, isError } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const rows = await base44.entities.AdminTask.filter({ status: { $in: ["open", "in_progress"] } }, "-created_date", 200);
      return rows.sort((a, b) => (a.due_date || "9999").localeCompare(b.due_date || "9999"));
    },
  });

  const save = async (work) => {
    setSaving(true);
    try {
      await work();
      await qc.invalidateQueries({ queryKey: KEY });
      base44.functions.invoke("pushAdminTasks", {}).catch(() => { /* the next sync retries */ });
      return true;
    } catch (error) {
      toast.error(error?.message || "That did not save. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const add = async (e) => {
    e.preventDefault();
    const text = title.trim();
    if (!text) return;
    const ok = await save(() => base44.entities.AdminTask.create({ title: text, source: "manual", ...(due ? { due_date: due } : {}) }));
    if (ok) setTitle("");
  };

  const today = localToday();
  const when = (task) => (!task.due_date ? "No date" : task.due_date < today ? `Overdue, was due ${task.due_date}` : task.due_date === today ? "Due today" : `Due ${task.due_date}`);

  return (
    <section aria-labelledby="follow-ups" className="rounded-xl border border-black/15 bg-white p-5 sm:p-6">
      <h2 id="follow-ups" className="text-xl font-semibold mb-3">Follow up</h2>
      {isLoading && <p className="text-sm text-black/70">Loading...</p>}
      {isError && <p role="alert" className="text-sm">Follow-ups could not load. Refresh to try again.</p>}
      {!isLoading && !isError && !tasks.length && <p className="text-sm text-black/70 mb-3">Nothing to follow up on.</p>}
      <ul>
        {tasks.slice(0, 8).map((task) => (
          <li key={task.id} className="border-t border-black/15">
            <label className="flex items-start gap-3 py-3 min-h-[56px] cursor-pointer">
              <input type="checkbox" checked={false} disabled={saving} onChange={() => save(() => base44.entities.AdminTask.update(task.id, { status: "done", sync_dirty: true }))} className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
              <span className="min-w-0"><span className="block font-medium break-words">{task.title}</span><span className="block text-sm text-black/70">{[when(task), task.assigned_to].filter(Boolean).join(", ")}</span></span>
            </label>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="border-t border-black/15 pt-4 space-y-3">
        <div>
          <label htmlFor="fu-title" className="text-xs font-semibold">Add a follow-up</label>
          <Input id="fu-title" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-11" />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="fu-due" className="text-xs font-semibold">Due</label>
            <Input id="fu-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="mt-1 h-11 w-44" />
          </div>
          <Button type="submit" variant="outline" disabled={saving || !title.trim()} className="rounded-full h-11 px-6 border-black">Add</Button>
        </div>
      </form>
      <Link to="/AdminTasks" className="mt-3 inline-flex items-center min-h-[44px] font-medium text-[#144fd9] underline">{tasks.length > 8 ? `See all ${tasks.length}` : "See all tasks"}</Link>
    </section>
  );
}
