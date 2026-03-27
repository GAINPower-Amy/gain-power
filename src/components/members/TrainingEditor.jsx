import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, ExternalLink, BookOpen, Edit3, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TrainingEditor({ memberEmail }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState("library"); // library | custom
  const [search, setSearch] = useState("");
  const [customForm, setCustomForm] = useState({ training_title: "", provider: "", completed_date: "", credential_url: "" });
  const [adding, setAdding] = useState(false);

  const { data: myTrainings = [] } = useQuery({
    queryKey: ["my-trainings", memberEmail],
    queryFn: () => base44.entities.MemberTraining.filter({ member_email: memberEmail }),
    enabled: !!memberEmail,
  });

  const { data: libraryTrainings = [] } = useQuery({
    queryKey: ["training-library"],
    queryFn: () => base44.entities.Training.filter({ status: "published" }),
  });

  const filteredLibrary = libraryTrainings.filter(t =>
    !search || t.title?.toLowerCase().includes(search.toLowerCase()) || t.provider?.toLowerCase().includes(search.toLowerCase())
  );

  const alreadyAdded = (trainingId) => myTrainings.some(mt => mt.training_id === trainingId);

  const addFromLibrary = async (t) => {
    if (alreadyAdded(t.id)) return;
    setAdding(true);
    await base44.entities.MemberTraining.create({
      member_email: memberEmail,
      training_id: t.id,
      training_title: t.title,
      provider: t.provider || "Unknown",
      is_custom: false,
    });
    qc.invalidateQueries(["my-trainings", memberEmail]);
    setAdding(false);
  };

  const addCustom = async (e) => {
    e.preventDefault();
    if (!customForm.training_title || !customForm.provider) return;
    setAdding(true);
    await base44.entities.MemberTraining.create({
      member_email: memberEmail,
      training_title: customForm.training_title,
      provider: customForm.provider,
      completed_date: customForm.completed_date,
      credential_url: customForm.credential_url,
      is_custom: true,
    });
    setCustomForm({ training_title: "", provider: "", completed_date: "", credential_url: "" });
    qc.invalidateQueries(["my-trainings", memberEmail]);
    setAdding(false);
  };

  const remove = async (id) => {
    await base44.entities.MemberTraining.delete(id);
    qc.invalidateQueries(["my-trainings", memberEmail]);
  };

  return (
    <div className="space-y-4">
      <h2 className="font-semibold border-b border-black/10 pb-2">Trainings & Certifications</h2>

      {/* My trainings list */}
      {myTrainings.length > 0 && (
        <div className="space-y-2">
          {myTrainings.map(t => (
            <div key={t.id} className="flex items-center justify-between gap-3 border border-black/8 rounded-xl px-4 py-3 bg-black/[0.01]">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.training_title}</p>
                <p className="text-xs text-black/40">{t.provider}{t.completed_date ? ` · ${t.completed_date}` : ""}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {t.credential_url && (
                  <a href={t.credential_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-black/5 text-black/30 hover:text-black">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button onClick={() => remove(t.id)} className="p-1.5 rounded hover:bg-red-50 text-black/20 hover:text-red-500 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-black/[0.04] rounded-lg p-1 w-fit">
        <button onClick={() => setTab("library")} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-all ${tab === "library" ? "bg-white shadow text-black" : "text-black/50"}`}>
          <BookOpen className="w-3.5 h-3.5" /> From GAIN Library
        </button>
        <button onClick={() => setTab("custom")} className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-all ${tab === "custom" ? "bg-white shadow text-black" : "text-black/50"}`}>
          <Edit3 className="w-3.5 h-3.5" /> Add Custom
        </button>
      </div>

      {tab === "library" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-black/30" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search trainings…" className="pl-9 rounded-lg text-sm" />
          </div>
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
            {filteredLibrary.length === 0 ? (
              <p className="text-xs text-black/30 text-center py-4">No trainings found</p>
            ) : filteredLibrary.map(t => {
              const added = alreadyAdded(t.id);
              return (
                <div key={t.id} className="flex items-center justify-between gap-3 border border-black/8 rounded-lg px-3 py-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.title}</p>
                    <p className="text-xs text-black/40">{t.provider}</p>
                  </div>
                  <button
                    onClick={() => addFromLibrary(t)}
                    disabled={added || adding}
                    className={`text-xs font-semibold px-3 py-1 rounded-full transition-all shrink-0 ${
                      added ? "bg-black/5 text-black/30 cursor-default" : "bg-black text-white hover:bg-black/80"
                    }`}
                  >
                    {added ? "Added ✓" : "+ Add"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "custom" && (
        <form onSubmit={addCustom} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Training / Course Title <span className="text-red-500">*</span></Label>
              <Input value={customForm.training_title} onChange={e => setCustomForm({...customForm, training_title: e.target.value})} required className="mt-1 rounded-lg text-sm" placeholder="e.g. VAN Basics" />
            </div>
            <div>
              <Label className="text-xs">Organization / Provider <span className="text-red-500">*</span></Label>
              <Input value={customForm.provider} onChange={e => setCustomForm({...customForm, provider: e.target.value})} required className="mt-1 rounded-lg text-sm" placeholder="e.g. NGP VAN" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Date Completed</Label>
              <Input value={customForm.completed_date} onChange={e => setCustomForm({...customForm, completed_date: e.target.value})} className="mt-1 rounded-lg text-sm" placeholder="e.g. March 2024" />
            </div>
            <div>
              <Label className="text-xs">Certificate URL <span className="text-black/30 font-normal">(optional)</span></Label>
              <Input value={customForm.credential_url} onChange={e => setCustomForm({...customForm, credential_url: e.target.value})} className="mt-1 rounded-lg text-sm" placeholder="https://..." />
            </div>
          </div>
          <Button type="submit" disabled={adding} size="sm" className="rounded-full bg-black text-white">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Training
          </Button>
        </form>
      )}
    </div>
  );
}