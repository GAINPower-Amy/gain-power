import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const EMPTY = { title: "", notes: "", status: "open", priority: "normal", due_date: "", assigned_to: "" };
const FIELD_CLASS =
  "mt-1 w-full rounded-lg border-2 border-black/15 bg-white px-3 py-2 text-sm focus:border-black focus:outline-none";

export default function TaskFormDialog({ open, onOpenChange, task, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      task
        ? Object.fromEntries(Object.keys(EMPTY).map((key) => [key, task[key] ?? EMPTY[key]]))
        : EMPTY,
    );
  }, [open, task]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSubmit({ ...form, title: form.title.trim() });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="task-title">Task</Label>
            <Input id="task-title" value={form.title} onChange={set("title")} maxLength={200} className="mt-1" autoFocus />
          </div>
          <div>
            <Label htmlFor="task-notes">Notes</Label>
            <Textarea id="task-notes" value={form.notes} onChange={set("notes")} rows={3} maxLength={4000} placeholder="Context, links, next step" className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="task-due">Due date</Label>
              <Input id="task-due" type="date" value={form.due_date} onChange={set("due_date")} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="task-owner">Owner</Label>
              <Input id="task-owner" value={form.assigned_to} onChange={set("assigned_to")} placeholder="Name or email" maxLength={200} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="task-priority">Priority</Label>
              <select id="task-priority" value={form.priority} onChange={set("priority")} className={FIELD_CLASS}>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <Label htmlFor="task-status">Status</Label>
              <select id="task-status" value={form.status} onChange={set("status")} className={FIELD_CLASS}>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving || !form.title.trim()} className="bg-black text-white hover:bg-black/80">
              {saving ? "Saving..." : "Save task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}