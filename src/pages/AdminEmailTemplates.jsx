import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit2, Trash2, Mail } from "lucide-react";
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

export default function AdminEmailTemplates() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    stage: "",
    subject: "",
    body: ""
  });

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["admin-email-templates"],
    queryFn: () => base44.entities.EmailTemplate.list()
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingTemplate) {
        return base44.entities.EmailTemplate.update(editingTemplate.id, data);
      } else {
        return base44.entities.EmailTemplate.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-email-templates"] });
      toast.success("Template saved successfully");
      setIsOpen(false);
      setEditingTemplate(null);
    },
    onError: (err) => toast.error("Error saving template: " + err.message)
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EmailTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-email-templates"] });
      toast.success("Template deleted");
    }
  });

  const handleOpen = (template = null) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        stage: template.stage || "",
        subject: template.subject,
        body: template.body
      });
    } else {
      setEditingTemplate(null);
      setFormData({ name: "", stage: "", subject: "", body: "" });
    }
    setIsOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-black flex items-center gap-2">
            <Mail className="w-6 h-6" /> Email Templates
          </h1>
          <p className="text-sm text-black/60">Manage automated email templates for the hiring pipeline.</p>
        </div>
        <Button onClick={() => handleOpen()} className="gap-2 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80">
          <Plus className="w-4 h-4" /> New Template
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Template Name</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map(template => (
              <TableRow key={template.id}>
                <TableCell className="font-medium">{template.name}</TableCell>
                <TableCell>{template.stage}</TableCell>
                <TableCell className="text-black/60 truncate max-w-[300px]">
                  {template.subject}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleOpen(template)}>
                      <Edit2 className="w-4 h-4 text-black/50" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(template.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {templates.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-black/50">
                  No email templates found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? "Edit Template" : "New Template"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Template Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Interview Invitation"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Hiring Stage (Optional)</label>
                <Input
                  value={formData.stage}
                  onChange={(e) => setFormData({...formData, stage: e.target.value})}
                  placeholder="e.g. interviewing, rejected, offered"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Subject</label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                placeholder="e.g. Update on your application: {{job_title}}"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Email Body</label>
              <div className="text-xs text-black/50 mb-2">
                Available variables: <code className="bg-black/5 px-1 py-0.5 rounded">{`{{candidate_name}}`}</code>, <code className="bg-black/5 px-1 py-0.5 rounded">{`{{job_title}}`}</code>, <code className="bg-black/5 px-1 py-0.5 rounded">{`{{org_name}}`}</code>
              </div>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({...formData, body: e.target.value})}
                className="h-48 font-mono text-sm"
                placeholder="Hi {{candidate_name}},&#10;&#10;Thank you for applying to {{org_name}}..."
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending} className="bg-black text-white hover:bg-black/80">
                {saveMutation.isPending ? "Saving..." : "Save Template"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}