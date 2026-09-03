import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Mail, Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const CATEGORY_LABELS = {
  access_membership: "Access & Membership",
  marketplace: "Marketplace & RFPs",
  messaging: "Messaging",
  jobs: "Jobs",
  events: "Events",
  billing: "Billing",
  engagement: "Engagement",
};

export default function AdminTransactionalEmails() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ subject: "", body: "", enabled: true });

  const { data: emails = [], isLoading } = useQuery({
    queryKey: ["transactional-emails"],
    queryFn: () => base44.entities.TransactionalEmail.list(),
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TransactionalEmail.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactional-emails"] });
      toast.success("Email saved");
      setEditing(null);
    },
    onError: (err) => toast.error("Could not save: " + err.message),
  });

  const resetMutation = useMutation({
    mutationFn: (id) =>
      base44.entities.TransactionalEmail.update(id, { custom_subject: "", custom_body: "" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactional-emails"] });
      toast.success("Restored the default email");
      setEditing(null);
    },
    onError: (err) => toast.error("Could not restore: " + err.message),
  });

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      subject: record.custom_subject || record.default_subject,
      body: record.custom_body || record.default_body,
      enabled: record.is_enabled !== false,
    });
  };

  const statusOf = (email) => {
    if (email.is_enabled === false)
      return { label: "Disabled", cls: "bg-red-100 text-red-700 border-red-200" };
    if (email.custom_subject || email.custom_body)
      return { label: "Customized", cls: "bg-[#12ccf7]/20 text-black border-[#12ccf7]/40" };
    return { label: "Default", cls: "bg-black/5 text-black/60 border-black/10" };
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black flex items-center gap-2">
          <Mail className="w-6 h-6" /> Transactional Emails
        </h1>
        <p className="text-sm text-black/60">
          Every automated email the platform sends. Edit the subject or body, turn an email
          off, or restore the default.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Sent when</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emails.map((email) => {
                const status = statusOf(email);
                return (
                  <TableRow key={email.id}>
                    <TableCell>
                      <div className="font-medium">{email.name}</div>
                      <div className="text-xs text-black/45">
                        {CATEGORY_LABELS[email.category] || email.category}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-black/60 max-w-[320px]">
                      <span className="line-clamp-2">{email.trigger_description}</span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${status.cls}`}
                      >
                        {status.label}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(email)}>
                        <Pencil className="w-4 h-4 text-black/50" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {emails.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-black/50">
                    No transactional emails found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.name}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <p className="text-sm text-black/60">{editing.trigger_description}</p>

              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-xs font-medium text-black/50">Variables:</span>
                {(editing.variables || []).map((v) => (
                  <code
                    key={v}
                    className="text-xs bg-black/5 border border-black/10 px-1.5 py-0.5 rounded"
                  >{`{{${v}}}`}</code>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-black/10 px-4 py-3">
                <div>
                  <div className="text-sm font-medium">Send this email</div>
                  <div className="text-xs text-black/50">
                    Turn off to skip this email entirely.
                  </div>
                </div>
                <Switch
                  checked={form.enabled}
                  onCheckedChange={(v) => setForm({ ...form, enabled: v })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Body</label>
                <Textarea
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="h-56 font-mono text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="gap-2 text-black/60"
                  disabled={resetMutation.isPending || !(editing.custom_subject || editing.custom_body)}
                  onClick={() => resetMutation.mutate(editing.id)}
                >
                  <RotateCcw className="w-4 h-4" /> Restore default
                </Button>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80"
                    disabled={saveMutation.isPending}
                    onClick={() =>
                      saveMutation.mutate({
                        id: editing.id,
                        data: {
                          custom_subject: form.subject,
                          custom_body: form.body,
                          is_enabled: form.enabled,
                        },
                      })
                    }
                  >
                    {saveMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}