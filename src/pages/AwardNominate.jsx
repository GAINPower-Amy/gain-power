import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, CheckCircle, Lock, Upload, ChevronRight, ChevronLeft, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AwardNominate() {
  const [user, setUser] = useState(null);
  const [memberProfile, setMemberProfile] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    nominee_type: "member",
    nominee_name: "",
    nominee_email: "",
    nominee_org: "",
    statement: "",
    is_self_nomination: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      setMemberProfile((mine?.data || mine)?.profile || null);
    }).catch(() => base44.auth.redirectToLogin(window.location.href));
  }, []);

  const isPaidMember = memberProfile?.membership_plan === "individual_monthly" || memberProfile?.membership_plan === "individual_annual";

  const { data: programs = [] } = useQuery({
    queryKey: ["nominations-open-programs"],
    queryFn: () => base44.entities.AwardProgram.filter({ status: "nominations_open" }, "-year,-month"),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["program-categories", selectedProgram?.id],
    queryFn: () => base44.entities.AwardCategory.filter({ program_id: selectedProgram.id }, "display_order"),
    enabled: !!selectedProgram,
  });

  const blobToBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProgram || !selectedCategory) return;
    setSubmitting(true);
    
    const supporting_evidence_urls = [];
    try {
      for (const file of files) {
        const base64File = await blobToBase64(file);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        supporting_evidence_urls.push(uploadRes.file_url);
      }

      await base44.entities.AwardNomination.create({
        ...form,
        program_id: selectedProgram.id,
        category_id: selectedCategory.id,
        category_name: selectedCategory.name,
        nominator_email: user.email,
        nominator_name: user.full_name,
        status: "pending",
        supporting_evidence_urls,
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-[#BFFA30] flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-black" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BFFA30] mb-3">Nomination Received</p>
          <h2 className="text-3xl font-black uppercase text-white mb-3">Nomination Submitted!</h2>
          <p className="text-white/50 text-sm">Your nomination is under review. If approved, it will move to the community vote.</p>
          <Button onClick={() => {
            setSubmitted(false);
            setForm({ nominee_type: "member", nominee_name: "", nominee_email: "", nominee_org: "", statement: "", is_self_nomination: false });
            setSelectedCategory(null);
            setStep(1);
            setFiles([]);
          }} className="mt-8 bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none px-8 text-xs font-black uppercase tracking-wider">
            Nominate Someone Else
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;700&display=swap');`}</style>

      {/* Header */}
      <div className="relative border-b border-white/10">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#BFFA30]" />
        <div className="max-w-2xl mx-auto px-6 sm:px-10 py-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BFFA30] mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
            Powerful IDEA Awards
          </p>
          <h1 className="text-5xl font-black uppercase leading-tight mb-2">Nominate a Winner</h1>
          <p className="text-white/40 text-sm">Recognize someone making a powerful impact in the pro-democracy movement.</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 sm:px-10 py-12">
        {/* Paid member gate */}
        {memberProfile && !isPaidMember && (
          <div className="border border-white/20 p-6 mb-8 flex items-start gap-4 relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F720BB]" />
            <Lock className="w-5 h-5 shrink-0 mt-0.5 text-[#F720BB]" />
            <div>
              <p className="font-black text-sm uppercase tracking-wide mb-1 text-[#F720BB]">Paid Membership Required</p>
              <p className="text-white/40 text-sm leading-relaxed mb-4">
                Nominating community members and organizations is a benefit of paid GAIN Power membership.
              </p>
              <Link to="/MembershipManagement">
                <Button className="bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none px-6 text-xs font-black uppercase tracking-wider">
                  Upgrade Membership →
                </Button>
              </Link>
            </div>
          </div>
        )}

        {isPaidMember && (
          <div className="inline-flex items-center gap-2 border border-[#BFFA30]/40 text-[#BFFA30] text-xs font-black px-4 py-2 mb-8 uppercase tracking-wider">
            ✓ Paid member — nominations unlocked
          </div>
        )}

        {isPaidMember && (
          programs.length === 0 ? (
            <div className="text-center py-16 border border-white/10">
              <Trophy className="w-10 h-10 mx-auto mb-3 text-white/20" />
              <p className="font-black text-white/30 uppercase">No nominations open right now.</p>
              <p className="text-xs text-white/20 mt-1">Check back when the next cycle opens.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Progress Bar */}
              <div className="flex items-center gap-4 mb-8">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-black text-xs ${step >= 1 ? "bg-[#BFFA30] text-black" : "bg-white/10 text-white/40"}`}>1</div>
                <div className={`h-1 flex-1 ${step >= 2 ? "bg-[#BFFA30]" : "bg-white/10"}`} />
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-black text-xs ${step >= 2 ? "bg-[#BFFA30] text-black" : "bg-white/10 text-white/40"}`}>2</div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {step === 1 && (
                  <div className="space-y-8">
                    {/* Select Program */}
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>Award Cycle</label>
                      <div className="space-y-2">
                        {programs.map(p => (
                          <button type="button" key={p.id}
                            onClick={() => { setSelectedProgram(p); setSelectedCategory(null); }}
                            className={`w-full text-left p-4 border-2 transition-colors ${selectedProgram?.id === p.id ? "border-[#BFFA30] bg-[#BFFA30]/10" : "border-white/10 hover:border-white/30"}`}>
                            <p className="font-black text-sm uppercase text-white">{p.title}</p>
                            {p.description && <p className="text-xs text-white/40 mt-0.5">{p.description}</p>}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Select Category */}
                    {selectedProgram && (
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>Award Category</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {categories.map(c => (
                            <button type="button" key={c.id}
                              onClick={() => setSelectedCategory(c)}
                              className={`text-left p-3 border-2 transition-colors ${selectedCategory?.id === c.id ? "border-[#F720BB] bg-[#F720BB]/10" : "border-white/10 hover:border-white/30"}`}>
                              <p className="font-black text-xs uppercase text-white">{c.name}</p>
                              {c.description && <p className="text-[10px] text-white/40 mt-0.5">{c.description}</p>}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <Button type="button" onClick={() => setStep(2)} disabled={!selectedProgram || !selectedCategory}
                      className="w-full bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none py-4 text-xs font-black uppercase tracking-wider disabled:opacity-50">
                      Next Step <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                )}

                {step === 2 && selectedCategory && (
                  <div className="space-y-8">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>Who are you nominating?</label>
                      <div className="flex gap-2 mb-4">
                        {(selectedCategory.nominee_type === "member" || selectedCategory.nominee_type === "either") && (
                          <button type="button" onClick={() => setForm(f => ({ ...f, nominee_type: "member" }))}
                            className={`flex-1 py-2 text-xs font-black uppercase border-2 transition-colors ${form.nominee_type === "member" ? "border-[#BFFA30] bg-[#BFFA30] text-black" : "border-white/20 text-white/50"}`}>
                            A Person
                          </button>
                        )}
                        {(selectedCategory.nominee_type === "organization" || selectedCategory.nominee_type === "either") && (
                          <button type="button" onClick={() => setForm(f => ({ ...f, nominee_type: "organization" }))}
                            className={`flex-1 py-2 text-xs font-black uppercase border-2 transition-colors ${form.nominee_type === "organization" ? "border-[#BFFA30] bg-[#BFFA30] text-black" : "border-white/20 text-white/50"}`}>
                            An Organization
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">{form.nominee_type === "member" ? "Full Name *" : "Organization Name *"}</label>
                        <input required value={form.nominee_name} onChange={e => setForm(f => ({ ...f, nominee_name: e.target.value }))}
                          placeholder={form.nominee_type === "member" ? "Jane Smith" : "Organizing for America"}
                          className="w-full border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#BFFA30]" />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">{form.nominee_type === "member" ? "Email (optional)" : "Contact Email (optional)"}</label>
                        <input value={form.nominee_email} onChange={e => setForm(f => ({ ...f, nominee_email: e.target.value }))}
                          type="email" placeholder="nominee@example.com"
                          className="w-full border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#BFFA30]" />
                      </div>

                      {form.nominee_type === "member" && (
                        <div>
                          <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">Organization / Employer</label>
                          <input value={form.nominee_org} onChange={e => setForm(f => ({ ...f, nominee_org: e.target.value }))}
                            placeholder="Their current employer or campaign"
                            className="w-full border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#BFFA30]" />
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">Why do they deserve this award? *</label>
                        <textarea required value={form.statement} onChange={e => setForm(f => ({ ...f, statement: e.target.value }))}
                          rows={5} placeholder="Tell us about their impact, accomplishments, and why they stand out..."
                          className="w-full border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#BFFA30] resize-none" />
                        <p className="text-[10px] text-white/20 mt-1">Minimum 100 characters. Be specific about impact.</p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">Supporting Evidence (Files)</label>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 hover:border-[#BFFA30] bg-white/5 cursor-pointer transition-colors">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-6 h-6 text-white/40 mb-2" />
                            <p className="text-sm text-white/50">Click to upload files</p>
                          </div>
                          <input type="file" multiple className="hidden" onChange={handleFileChange} />
                        </label>
                        {files.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {files.map((file, index) => (
                              <div key={index} className="flex items-center justify-between bg-white/10 p-2 text-sm rounded">
                                <span className="truncate flex-1">{file.name}</span>
                                <button type="button" onClick={() => removeFile(index)} className="text-red-400 hover:text-red-300 ml-3">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={form.is_self_nomination}
                          onChange={e => setForm(f => ({ ...f, is_self_nomination: e.target.checked }))}
                          className="w-4 h-4" />
                        <span className="text-xs text-white/50">This is a self-nomination</span>
                      </label>
                    </div>

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setStep(1)}
                        className="flex-1 bg-transparent border-white/20 text-white hover:bg-white/10 rounded-none py-4 text-xs font-black uppercase tracking-wider">
                        <ChevronLeft className="w-4 h-4 mr-2" /> Back
                      </Button>
                      <Button type="submit" disabled={submitting || !form.nominee_name || !form.statement}
                        className="flex-[2] bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none py-4 text-xs font-black uppercase tracking-wider disabled:opacity-50">
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Submit Nomination"}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )
        )}
      </div>
    </div>
  );
}