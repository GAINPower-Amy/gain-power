import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageMeta from "@/components/shared/PageMeta";
import TaskRow from "@/components/admin/tasks/TaskRow";
import TaskFormDialog from "@/components/admin/tasks/TaskFormDialog";
import SuggestionPanel from "@/components/admin/tasks/SuggestionPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const QUERY = {
  open: { status: { $in: ["open", "in_progress"] } },
  done: { status: "done" },
  all: {},
};

const FILTERS = [
  { value: "open", label: "Open", count: (c) => (c.open || 0) + (c.in_progress || 0) },
  { value: "done", label: "Done", count: (c) => c.done || 0 },
  { value: "all", label: "All", count: (c) => (c.open || 0) + (c.in_progress || 0) + (c.done || 0) },
];

const isSynced = (task) => !!task.crm_synced_at && !task.sync_dirty;

export default function AdminTasks() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("open");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  // null = not checked yet. false = the CRM task endpoint has no credentials, so
  // tasks stay here. The page says so instead of implying a sync that cannot run.
  const [configured, setConfigured] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-tasks", filter],
    queryFn: () => base44.entities.AdminTask.filter(QUERY[filter], { sort: "-created_date", limit: 200 }),
  });

  const { data: counts = {} } = useQuery({
    queryKey: ["admin-task-counts"],
    queryFn: async () => {
      const { rows } = await base44.entities.AdminTask.aggregate({ query: {}, groupBy: "status" });
      return (rows || []).reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {});
    },
  });

  // Dated tasks first in due-date order, undated ones after them.
  const tasks = useMemo(() => {
    const items = data?.items || [];
    return [...items].sort((a, b) => (a.due_date || "9999-12-31").localeCompare(b.due_date || "9999-12-31"));
  }, [data]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-tasks"] });
    queryClient.invalidateQueries({ queryKey: ["admin-task-counts"] });
  };

  const syncNow = async (silent = false) => {
    setSyncing(true);
    try {
      const { data: result } = await base44.functions.invoke("pushAdminTasks", {});
      setConfigured(!!result?.configured);
      if (!result?.configured) {
        if (!silent) toast.message("Saved. The CRM task endpoint is not connected yet, so nothing was sent.");
        return;
      }
      if (result.pushed) toast.success(`${result.pushed} task${result.pushed === 1 ? "" : "s"} sent to your CRM`);
      else if (result.failed) toast.error("The CRM refused some tasks. Hover the red badge to see why.");
      else if (!silent) toast.message("Everything is already up to date in the CRM.");
      refresh();
    } catch (error) {
      if (!silent) toast.error("Could not reach the CRM sync.");
    } finally {
      setSyncing(false);
    }
  };

  // Opening the list drains anything still waiting, and learns whether the CRM
  // task endpoint is connected at all.
  useEffect(() => { syncNow(true); }, []);

  const saveTask = async (values) => {
    const payload = { ...values, sync_dirty: true };
    if (editing?.id) await base44.entities.AdminTask.update(editing.id, payload);
    else await base44.entities.AdminTask.create({ ...payload, source: "manual" });
    await refresh();
    syncNow(true);
  };

  const addQuick = async (event) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setDraft("");
    await base44.entities.AdminTask.create({ title, source: "manual" });
    await refresh();
    syncNow(true);
  };

  const toggle = async (task) => {
    await base44.entities.AdminTask.update(task.id, { status: task.status === "done" ? "open" : "done", sync_dirty: true });
    await refresh();
    syncNow(true);
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    await base44.entities.AdminTask.delete(task.id);
    refresh();
  };

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setDialogOpen(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <PageMeta title="Admin Tasks" />

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-black sm:text-4xl">Admin Tasks</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/60">
            The internal to-do list. Once your CRM connection is set up, anything added or changed here is also sent to its task list.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {configured !== false && (
            <Button variant="outline" onClick={() => syncNow(false)} disabled={syncing} className="rounded-full border-2 border-black/15">
              {syncing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              {syncing ? "Syncing" : "Sync to CRM"}
            </Button>
          )}
          <Button onClick={openNew} className="rounded-full bg-black text-white hover:bg-black/80">
            <Plus className="mr-1.5 h-4 w-4" /> New task
          </Button>
        </div>
      </header>

      {configured === false && (
        <p className="mb-5 rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          CRM sync is not connected yet, so tasks are saved here only. To send them to your CRM's task list, add
          {" "}<strong>CRM_TASK_URL</strong> and <strong>CRM_TASK_SECRET</strong> on the dashboard's Secrets page.
        </p>
      )}

      <form onSubmit={addQuick} className="mb-5 flex gap-2">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Capture a task and press Enter"
          maxLength={200}
          className="h-11 rounded-full border-2 border-black/15 px-4"
        />
        <Button type="submit" disabled={!draft.trim()} className="h-11 rounded-full bg-[#12ccf7] px-5 font-bold uppercase tracking-wide text-black hover:bg-[#12ccf7]/90">
          Add
        </Button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={cn(
              "rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors",
              filter === option.value
                ? "border-black bg-black text-white"
                : "border-black/20 bg-white text-black/60 hover:border-black/50 hover:text-black",
            )}
          >
            {option.label}
            {option.count(counts) > 0 ? ` (${option.count(counts)})` : ""}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-black/10 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-black/30" />
          </div>
        ) : tasks.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-black/50">
            {filter === "done" ? "Nothing finished yet." : "No open tasks."}
          </p>
        ) : (
          <div className="divide-y divide-black/5">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                synced={isSynced(task)}
                configured={configured !== false}
                onToggle={() => toggle(task)}
                onEdit={() => openEdit(task)}
                onDelete={() => remove(task)}
              />
            ))}
          </div>
        )}
      </div>

      <SuggestionPanel
        onConvert={() => {
          refresh();
          queryClient.invalidateQueries({ queryKey: ["admin-task-suggestions"] });
          syncNow(true);
        }}
      />

      <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} onSubmit={saveTask} />
    </div>
  );
}