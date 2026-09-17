import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import StandardSolicitationForm from "@/components/admin/StandardSolicitationForm";

const EMPTY_STANDARD = {
  name: "",
  category: "",
  summary: "",
  scope_prompts: [],
  requirements: "",
  service_tags: [],
  questions: [{ question: "", hint: "" }],
  rubric_criteria: [{ criterion: "", description: "", max_points: 20 }],
};

export default function AdminStandards() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: standards = [], isLoading } = useQuery({
    queryKey: ["admin-standards"],
    queryFn: () => base44.entities.StandardSolicitation.list("-created_date"),
  });

  const save = async () => {
    const questions = (editing.questions || []).filter((q) => (q.question || "").trim());
    if (!editing.name?.trim()) {
      toast.error("Give the standard a name");
      return;
    }
    if (!questions.length) {
      toast.error("Add at least one question");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...editing,
        name: editing.name.trim(),
        questions: questions.map((q) => ({ question: q.question.trim(), hint: q.hint || "" })),
        scope_prompts: (editing.scope_prompts || []).map((p) => p.trim()).filter(Boolean),
        service_tags: (editing.service_tags || []).map((s) => s.trim()).filter(Boolean),
        rubric_criteria: (editing.rubric_criteria || [])
          .filter((c) => (c.criterion || "").trim())
          .map((c) => ({
            criterion: c.criterion.trim(),
            description: c.description || "",
            max_points: Number(c.max_points) || 0,
          })),
        is_stock: true,
      };
      if (editing.id) {
        await base44.entities.StandardSolicitation.update(editing.id, payload);
      } else {
        await base44.entities.StandardSolicitation.create(payload);
      }
      queryClient.invalidateQueries({ queryKey: ["admin-standards"] });
      queryClient.invalidateQueries({ queryKey: ["standard-solicitations"] });
      toast.success(editing.id ? "Standard updated" : "Standard published");
      setEditing(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (standard) => {
    if (!window.confirm(`Delete "${standard.name}"? Solicitations already posted from it are unchanged.`)) return;
    try {
      await base44.entities.StandardSolicitation.delete(standard.id);
      queryClient.invalidateQueries({ queryKey: ["admin-standards"] });
      queryClient.invalidateQueries({ queryKey: ["standard-solicitations"] });
      toast.success("Standard deleted");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-black/40">Admin</p>
          <h1 className="text-3xl font-black mt-2">GAIN standards</h1>
          <p className="text-black/60 mt-2 max-w-2xl">
            The solicitation formats every organization can adopt. Keeping the questions worded the same across
            standards is what lets a vendor answer once and reuse it everywhere.
          </p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY_STANDARD })} className="gap-2 shrink-0" disabled={!!editing}>
          <Plus className="w-4 h-4" />
          New standard
        </Button>
      </div>

      <div className="mt-8">
        {editing ? (
          <StandardSolicitationForm
            value={editing}
            onChange={setEditing}
            onSave={save}
            onCancel={() => setEditing(null)}
            saving={saving}
          />
        ) : isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {standards.map((standard) => (
              <Card key={standard.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-bold">{standard.name}</h2>
                        {standard.is_stock && <Badge variant="secondary">Available to everyone</Badge>}
                      </div>
                      <p className="text-sm text-black/60 mt-1">{standard.summary}</p>
                      <p className="text-xs text-black/45 mt-2">
                        {(standard.questions || []).length} questions ·{" "}
                        {(standard.rubric_criteria || []).length} criteria ·{" "}
                        {(standard.service_tags || []).join(", ") || "no services tagged"}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline" className="gap-1" onClick={() => setEditing({ ...standard })}>
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1 text-red-600 hover:bg-red-50"
                        onClick={() => remove(standard)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {standards.length === 0 && (
              <p className="text-sm text-black/60 text-center py-12">
                No standards yet. Publish the first one and organizations can adopt it on the RFP form.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}