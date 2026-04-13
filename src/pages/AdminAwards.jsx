import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Plus, Check, X, Crown, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const BROADER_OPTIONS = [
  { value: "creative_communications", label: "Creative Communications" },
  { value: "inspirational_orgs", label: "Inspirational Organizations" },
  { value: "powerful_programs", label: "Powerful Programs" },
  { value: "transformational_talent", label: "Transformational Talent" },
  { value: "transformative_technology", label: "Transformative Technology" },
];

const STATUS_COLORS = {
  draft: "bg-black/5 text-black/50",
  nominations_open: "bg-green-100 text-green-700",
  voting_open: "bg-blue-100 text-blue-700",
  announced: "bg-[#bffa30]/30 text-black",
};

export default function AdminAwards() {
  const [tab, setTab] = useState("programs");
  const [showNewProgram, setShowNewProgram] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState(null);
  const [newProgram, setNewProgram] = useState({ title: "", broader_category: "", cycle_label: "", month: "", year: new Date().getFullYear(), description: "", status: "draft", nomination_start: "", nomination_end: "", voting_start: "", voting_end: "", featured_image: "", rules_document_url: "" });
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [editingProgramId, setEditingProgramId] = useState(null);
  const [editProgram, setEditProgram] = useState(null);
  const [newCategory, setNewCategory] = useState({ name: "", broader_category: "", description: "", nominee_type: "either" });
  const [newWinner, setNewWinner] = useState({ category_id: "", nomination_id: "", placement: "winner", winner_quote: "", featured: false });
  const [adminNotes, setAdminNotes] = useState({});
  const [expandedNom, setExpandedNom] = useState(null);
  const [showWinnerForm, setShowWinnerForm] = useState(false);

  const { data: programs = [], refetch: refetchPrograms } = useQuery({
    queryKey: ["admin-award-programs"],
    queryFn: () => base44.entities.AwardProgram.list("-year,-month"),
  });

  const { data: categories = [], refetch: refetchCategories } = useQuery({
    queryKey: ["admin-award-categories", selectedProgramId],
    queryFn: () => base44.entities.AwardCategory.filter({ program_id: selectedProgramId }),
    enabled: !!selectedProgramId,
  });

  const { data: nominations = [], refetch: refetchNominations } = useQuery({
    queryKey: ["admin-nominations", selectedProgramId],
    queryFn: () => base44.entities.AwardNomination.filter({ program_id: selectedProgramId }, "-created_date"),
    enabled: !!selectedProgramId,
  });

  const { data: winners = [], refetch: refetchWinners } = useQuery({
    queryKey: ["admin-winners", selectedProgramId],
    queryFn: () => base44.entities.AwardWinner.filter({ program_id: selectedProgramId }),
    enabled: !!selectedProgramId,
  });

  const selectedProgram = programs.find(p => p.id === selectedProgramId);

  const createProgram = async () => {
    await base44.entities.AwardProgram.create({ ...newProgram, month: parseInt(newProgram.month), year: parseInt(newProgram.year) });
    setShowNewProgram(false);
    setNewProgram({ title: "", broader_category: "", cycle_label: "", month: "", year: new Date().getFullYear(), description: "", status: "draft", nomination_start: "", nomination_end: "", voting_start: "", voting_end: "", featured_image: "", rules_document_url: "" });
    refetchPrograms();
    toast.success("Program created");
  };

  const handleEditProgram = (p) => {
    if (editingProgramId === p.id) {
      setEditingProgramId(null);
      setEditProgram(null);
    } else {
      setEditingProgramId(p.id);
      setEditProgram({ ...p });
    }
  };

  const saveEditProgram = async () => {
    await base44.entities.AwardProgram.update(editingProgramId, { ...editProgram, month: parseInt(editProgram.month), year: parseInt(editProgram.year) });
    setEditingProgramId(null);
    setEditProgram(null);
    refetchPrograms();
    toast.success("Program updated");
  };

  const createCategory = async () => {
    await base44.entities.AwardCategory.create({ ...newCategory, program_id: selectedProgramId });
    setShowNewCategory(false);
    setNewCategory({ name: "", broader_category: "", description: "", nominee_type: "either" });
    refetchCategories();
    toast.success("Category added");
  };

  const updateProgramStatus = async (id, status) => {
    await base44.entities.AwardProgram.update(id, { status });
    refetchPrograms();
    toast.success(`Status updated to ${status}`);
  };

  const updateNomination = async (id, status) => {
    await base44.entities.AwardNomination.update(id, { status });
    refetchNominations();
    toast.success(`Nomination ${status}`);
  };

  const createWinner = async () => {
    const nom = nominations.find(n => n.id === newWinner.nomination_id);
    const cat = categories.find(c => c.id === newWinner.category_id);
    if (!nom || !cat || !selectedProgram) return;
    await base44.entities.AwardWinner.create({
      program_id: selectedProgramId,
      category_id: cat.id,
      category_name: cat.name,
      broader_category: cat.broader_category,
      cycle_label: selectedProgram.cycle_label,
      month: selectedProgram.month,
      year: selectedProgram.year,
      nominee_type: nom.nominee_type,
      nominee_id: nom.nominee_id || "",
      nominee_name: nom.nominee_name,
      nominee_email: nom.nominee_email || "",
      nominee_headshot: nom.nominee_headshot || "",
      nominee_org: nom.nominee_org || "",
      placement: newWinner.placement,
      winner_quote: newWinner.winner_quote,
      featured: newWinner.featured,
    });
    setShowWinnerForm(false);
    setNewWinner({ category_id: "", nomination_id: "", placement: "winner", winner_quote: "", featured: false });
    refetchWinners();
    toast.success("Winner recorded!");
  };

  const pendingNoms = nominations.filter(n => n.status === "pending" && (!filterCategoryId || n.category_id === filterCategoryId));
  const approvedNoms = nominations.filter(n => n.status === "approved" && (!filterCategoryId || n.category_id === filterCategoryId));
  const rejectedNoms = nominations.filter(n => n.status === "rejected" && (!filterCategoryId || n.category_id === filterCategoryId));

  const updateNominationWithNotes = async (id, status) => {
    const notes = adminNotes[id] || "";
    await base44.entities.AwardNomination.update(id, { status, ...(notes && { admin_notes: notes }) });
    refetchNominations();
    toast.success(`Nomination ${status}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-7 h-7" />
          <h1 className="text-3xl font-black uppercase">Awards Management</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-black/10 pb-4">
          {["programs", "nominations", "winners"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 ${tab === t ? "bg-black text-white" : "text-black/40 hover:text-black"}`}>
              {t}
              {t === "nominations" && pendingNoms.length > 0 && (
                <span className="bg-orange-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{pendingNoms.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Programs Tab */}
        {tab === "programs" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black uppercase">Award Programs / Cycles</h2>
              <Button onClick={() => setShowNewProgram(!showNewProgram)} className="bg-black text-white rounded-full text-xs font-bold uppercase px-5">
                <Plus className="w-3 h-3 mr-1" /> New Program
              </Button>
            </div>

            {showNewProgram && (
              <div className="border-2 border-black/10 rounded-2xl p-6 mb-6 space-y-3">
                <h3 className="font-bold text-sm uppercase">New Program</h3>
                <input placeholder="Title (e.g. May 2025 — Transformational Talent)" value={newProgram.title} onChange={e => setNewProgram(p => ({ ...p, title: e.target.value }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                <input placeholder="Cycle Label (e.g. May 2025)" value={newProgram.cycle_label} onChange={e => setNewProgram(p => ({ ...p, cycle_label: e.target.value }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="Month (1-12)" type="number" min="1" max="12" value={newProgram.month} onChange={e => setNewProgram(p => ({ ...p, month: e.target.value }))}
                    className="border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                  <input placeholder="Year" type="number" value={newProgram.year} onChange={e => setNewProgram(p => ({ ...p, year: e.target.value }))}
                    className="border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <select value={newProgram.broader_category} onChange={e => setNewProgram(p => ({ ...p, broader_category: e.target.value }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Select Broader Category</option>
                  {BROADER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <textarea placeholder="Description" value={newProgram.description} onChange={e => setNewProgram(p => ({ ...p, description: e.target.value }))}
                  rows={2} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm resize-none" />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Nomination Start</label>
                    <input type="datetime-local" value={newProgram.nomination_start || ""} onChange={e => setNewProgram(p => ({ ...p, nomination_start: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Nomination End</label>
                    <input type="datetime-local" value={newProgram.nomination_end || ""} onChange={e => setNewProgram(p => ({ ...p, nomination_end: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Voting Start</label>
                    <input type="datetime-local" value={newProgram.voting_start || ""} onChange={e => setNewProgram(p => ({ ...p, voting_start: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Voting End</label>
                    <input type="datetime-local" value={newProgram.voting_end || ""} onChange={e => setNewProgram(p => ({ ...p, voting_end: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </div>
                <input placeholder="Featured Image URL" value={newProgram.featured_image || ""} onChange={e => setNewProgram(p => ({ ...p, featured_image: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                <input placeholder="Rules Document URL" value={newProgram.rules_document_url || ""} onChange={e => setNewProgram(p => ({ ...p, rules_document_url: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                <Button onClick={createProgram} className="bg-black text-white rounded-full px-6 text-xs font-bold uppercase">Create Program</Button>
              </div>
            )}

            <div className="space-y-3">
              {programs.map(p => (
                <div key={p.id} className="border border-black/10 rounded-xl overflow-hidden mb-3">
                  <div className={`p-4 flex items-center justify-between gap-4 flex-wrap cursor-pointer hover:bg-black/5 transition-colors ${selectedProgramId === p.id ? "bg-black/5" : ""}`}
                    onClick={() => setSelectedProgramId(p.id === selectedProgramId ? null : p.id)}>
                    <div>
                      <p className="font-bold text-sm">{p.title}</p>
                      <p className="text-xs text-black/40">{p.cycle_label}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${STATUS_COLORS[p.status] || "bg-black/5"}`}>{p.status.replace(/_/g, " ")}</span>
                      <select value={p.status} onClick={e => e.stopPropagation()}
                        onChange={e => updateProgramStatus(p.id, e.target.value)}
                        className="text-xs border border-black/20 rounded-lg px-2 py-1">
                        <option value="draft">Draft</option>
                        <option value="nominations_open">Nominations Open</option>
                        <option value="voting_open">Voting Open</option>
                        <option value="announced">Announced</option>
                      </select>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); handleEditProgram(p); }}>
                        Edit
                      </Button>
                    </div>
                  </div>
                  {editingProgramId === p.id && editProgram && (
                    <div className="p-4 border-t border-black/10 bg-black/2 space-y-3">
                      <h4 className="text-xs font-bold uppercase">Edit Program</h4>
                      <input placeholder="Title" value={editProgram.title} onChange={e => setEditProgram(ep => ({ ...ep, title: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                      <input placeholder="Cycle Label" value={editProgram.cycle_label} onChange={e => setEditProgram(ep => ({ ...ep, cycle_label: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                      <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Month" type="number" value={editProgram.month} onChange={e => setEditProgram(ep => ({ ...ep, month: e.target.value }))} className="border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                        <input placeholder="Year" type="number" value={editProgram.year} onChange={e => setEditProgram(ep => ({ ...ep, year: e.target.value }))} className="border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Nomination Start</label><input type="datetime-local" value={editProgram.nomination_start || ""} onChange={e => setEditProgram(ep => ({ ...ep, nomination_start: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" /></div>
                        <div><label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Nomination End</label><input type="datetime-local" value={editProgram.nomination_end || ""} onChange={e => setEditProgram(ep => ({ ...ep, nomination_end: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" /></div>
                        <div><label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Voting Start</label><input type="datetime-local" value={editProgram.voting_start || ""} onChange={e => setEditProgram(ep => ({ ...ep, voting_start: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" /></div>
                        <div><label className="block text-[10px] uppercase font-bold text-black/50 mb-1">Voting End</label><input type="datetime-local" value={editProgram.voting_end || ""} onChange={e => setEditProgram(ep => ({ ...ep, voting_end: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" /></div>
                      </div>
                      <input placeholder="Featured Image URL" value={editProgram.featured_image || ""} onChange={e => setEditProgram(ep => ({ ...ep, featured_image: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                      <input placeholder="Rules Document URL" value={editProgram.rules_document_url || ""} onChange={e => setEditProgram(ep => ({ ...ep, rules_document_url: e.target.value }))} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={() => setEditingProgramId(null)}>Cancel</Button>
                        <Button size="sm" onClick={saveEditProgram}>Save Changes</Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Categories for selected program */}
            {selectedProgramId && (
              <div className="mt-8 border-t border-black/10 pt-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-black text-sm uppercase">Categories in {selectedProgram?.title}</h3>
                  <Button onClick={() => setShowNewCategory(!showNewCategory)} variant="outline" className="rounded-full text-xs font-bold uppercase px-4 border-black/20">
                    <Plus className="w-3 h-3 mr-1" /> Add Category
                  </Button>
                </div>
                {showNewCategory && (
                  <div className="border border-black/10 rounded-xl p-4 mb-4 space-y-3">
                    <input placeholder="Category Name (e.g. Best Organizer)" value={newCategory.name} onChange={e => setNewCategory(c => ({ ...c, name: e.target.value }))}
                      className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" />
                    <select value={newCategory.broader_category} onChange={e => setNewCategory(c => ({ ...c, broader_category: e.target.value }))}
                      className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm">
                      <option value="">Broader Category</option>
                      {BROADER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <select value={newCategory.nominee_type} onChange={e => setNewCategory(c => ({ ...c, nominee_type: e.target.value }))}
                      className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm">
                      <option value="either">Person or Org</option>
                      <option value="member">Person Only</option>
                      <option value="organization">Organization Only</option>
                    </select>
                    <textarea placeholder="Description (optional)" value={newCategory.description} onChange={e => setNewCategory(c => ({ ...c, description: e.target.value }))}
                      rows={2} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm resize-none" />
                    <Button onClick={createCategory} className="bg-black text-white rounded-full px-6 text-xs font-bold uppercase">Add Category</Button>
                  </div>
                )}
                <div className="space-y-2">
                  {categories.map(c => (
                    <div key={c.id} className="flex items-center justify-between border border-black/8 rounded-xl px-4 py-3">
                      <div>
                        <p className="font-bold text-sm">{c.name}</p>
                        <p className="text-[10px] text-black/40">{c.nominee_type} · {c.broader_category?.replace(/_/g, " ")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Nominations Tab */}
        {tab === "nominations" && (
          <div>
            <div className="mb-6 flex items-end gap-4 flex-wrap">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">Select Program</label>
                <select value={selectedProgramId || ""} onChange={e => setSelectedProgramId(e.target.value)}
                  className="border border-black/20 rounded-xl px-4 py-2.5 text-sm min-w-[280px]">
                  <option value="">Choose a program...</option>
                  {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              {selectedProgramId && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Filter Category</label>
                  <select value={filterCategoryId} onChange={e => setFilterCategoryId(e.target.value)}
                    className="border border-black/20 rounded-xl px-4 py-2.5 text-sm min-w-[280px]">
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}
            </div>

            {selectedProgramId && (
              <div className="space-y-10">

                {/* Pending */}
                <div>
                  <h3 className="font-black text-sm uppercase mb-3 text-orange-600 flex items-center gap-2">
                    ⏳ Pending Moderation
                    <span className="bg-orange-100 text-orange-700 text-[10px] font-black px-2 py-0.5 rounded-full">{pendingNoms.length}</span>
                  </h3>
                  {pendingNoms.length === 0 ? (
                    <p className="text-xs text-black/30 border border-black/8 rounded-xl px-4 py-3">No nominations pending review.</p>
                  ) : (
                    <div className="space-y-3">
                      {pendingNoms.map(n => (
                        <div key={n.id} className="border border-orange-200 bg-orange-50/40 rounded-xl p-4">
                          <div className="flex items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <p className="font-bold text-sm">{n.nominee_name}</p>
                                <span className="text-[10px] text-black/40 border border-black/10 rounded-full px-2 py-0.5">{n.category_name}</span>
                                {n.is_self_nomination && <span className="text-[10px] text-purple-600 border border-purple-200 bg-purple-50 rounded-full px-2 py-0.5">Self-nomination</span>}
                              </div>
                              {n.nominee_org && <p className="text-[10px] text-black/40 mb-1">{n.nominee_org}</p>}
                              {n.nominee_email && <p className="text-[10px] text-black/40 mb-2">{n.nominee_email}</p>}
                              <p className="text-xs text-black/60 leading-relaxed">{n.statement}</p>
                              <p className="text-[10px] text-black/30 mt-2">Submitted by {n.nominator_name} ({n.nominator_email})</p>
                            </div>
                            <div className="flex flex-col gap-2 shrink-0">
                              <button onClick={() => updateNominationWithNotes(n.id, "approved")}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-700 hover:bg-green-200 transition-colors text-xs font-bold">
                                <Check className="w-3 h-3" /> Approve
                              </button>
                              <button onClick={() => updateNominationWithNotes(n.id, "rejected")}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors text-xs font-bold">
                                <X className="w-3 h-3" /> Reject
                              </button>
                              <button onClick={() => setExpandedNom(expandedNom === n.id ? null : n.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 text-black/50 hover:bg-black/10 transition-colors text-xs font-bold">
                                <MessageSquare className="w-3 h-3" />
                                {expandedNom === n.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>
                          {expandedNom === n.id && (
                            <div className="mt-3 pt-3 border-t border-orange-200">
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-black/40 mb-1.5">Admin Notes (optional — saved when you approve/reject)</label>
                              <textarea
                                value={adminNotes[n.id] || ""}
                                onChange={e => setAdminNotes(prev => ({ ...prev, [n.id]: e.target.value }))}
                                placeholder="Reason for rejection, internal note, etc."
                                rows={2}
                                className="w-full border border-black/20 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:border-black/40"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Approved */}
                <div>
                  <h3 className="font-black text-sm uppercase mb-3 text-green-700 flex items-center gap-2">
                    ✅ Approved — In Voting Pool
                    <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-0.5 rounded-full">{approvedNoms.length}</span>
                  </h3>
                  {approvedNoms.length === 0 ? (
                    <p className="text-xs text-black/30 border border-black/8 rounded-xl px-4 py-3">No approved nominations yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {approvedNoms.map(n => (
                        <div key={n.id} className="border border-green-100 bg-green-50/30 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-sm">{n.nominee_name}</p>
                              <span className="text-[10px] text-black/40">{n.category_name}</span>
                            </div>
                            {n.nominee_org && <p className="text-[10px] text-black/40">{n.nominee_org}</p>}
                            {n.admin_notes && <p className="text-[10px] text-black/30 mt-0.5 italic">Note: {n.admin_notes}</p>}
                          </div>
                          <button onClick={() => updateNominationWithNotes(n.id, "rejected")}
                            className="text-[10px] text-red-500 hover:text-red-700 font-bold shrink-0">Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Rejected */}
                {rejectedNoms.length > 0 && (
                  <div>
                    <h3 className="font-black text-sm uppercase mb-3 text-red-500 flex items-center gap-2">
                      ❌ Rejected
                      <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-full">{rejectedNoms.length}</span>
                    </h3>
                    <div className="space-y-2">
                      {rejectedNoms.map(n => (
                        <div key={n.id} className="border border-red-100 bg-red-50/20 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-sm text-black/50">{n.nominee_name}</p>
                              <span className="text-[10px] text-black/30">{n.category_name}</span>
                            </div>
                            {n.admin_notes && <p className="text-[10px] text-black/40 mt-0.5 italic">Note: {n.admin_notes}</p>}
                          </div>
                          <button onClick={() => updateNominationWithNotes(n.id, "approved")}
                            className="text-[10px] text-green-600 hover:text-green-800 font-bold shrink-0">Restore</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        )}

        {/* Winners Tab */}
        {tab === "winners" && (
          <div>
            <div className="mb-6 flex items-end gap-4 flex-wrap">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">Select Program</label>
                <select value={selectedProgramId || ""} onChange={e => setSelectedProgramId(e.target.value)}
                  className="border border-black/20 rounded-xl px-4 py-2.5 text-sm min-w-[280px]">
                  <option value="">Choose a program...</option>
                  {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              {selectedProgramId && (
                <Button onClick={() => setShowWinnerForm(!showWinnerForm)} className="bg-black text-white rounded-full text-xs font-bold uppercase px-5">
                  <Crown className="w-3 h-3 mr-1" /> Record Winner
                </Button>
              )}
            </div>

            {showWinnerForm && selectedProgramId && (
              <div className="border-2 border-[#bffa30]/40 bg-[#bffa30]/5 rounded-2xl p-6 mb-6 space-y-3">
                <h3 className="font-bold text-sm uppercase">Record a Winner</h3>
                <select value={newWinner.category_id} onChange={e => setNewWinner(w => ({ ...w, category_id: e.target.value, nomination_id: "" }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={newWinner.nomination_id} onChange={e => setNewWinner(w => ({ ...w, nomination_id: e.target.value }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm" disabled={!newWinner.category_id}>
                  <option value="">Select Nominee</option>
                  {nominations.filter(n => n.category_id === newWinner.category_id && n.status === "approved")
                    .map(n => <option key={n.id} value={n.id}>{n.nominee_name}</option>)}
                </select>
                <select value={newWinner.placement} onChange={e => setNewWinner(w => ({ ...w, placement: e.target.value }))}
                  className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm">
                  <option value="winner">Winner</option>
                  <option value="runner_up">Runner-Up</option>
                  <option value="honorable_mention">Honorable Mention</option>
                </select>
                <textarea placeholder="Winner quote (optional)" value={newWinner.winner_quote} onChange={e => setNewWinner(w => ({ ...w, winner_quote: e.target.value }))}
                  rows={2} className="w-full border border-black/20 rounded-xl px-4 py-2.5 text-sm resize-none" />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={newWinner.featured} onChange={e => setNewWinner(w => ({ ...w, featured: e.target.checked }))} />
                  Feature on homepage
                </label>
                <Button onClick={createWinner} className="bg-black text-white rounded-full px-6 text-xs font-bold uppercase">Record Winner</Button>
              </div>
            )}

            {selectedProgramId && winners.length > 0 && (
              <div className="space-y-2">
                {winners.map(w => (
                  <div key={w.id} className="border border-black/10 rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{w.nominee_name}</p>
                      <p className="text-xs text-black/40">{w.category_name} · {w.placement.replace(/_/g, " ")}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#bffa30]/30">
                      {w.placement === "winner" ? "🏆" : w.placement === "runner_up" ? "🥈" : "⭐"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}