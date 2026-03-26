import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, CheckCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AwardNominate() {
  const [user, setUser] = useState(null);
  const [memberProfile, setMemberProfile] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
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
      const profiles = await base44.entities.MemberProfile.filter({ user_email: u.email });
      setMemberProfile(profiles[0] || null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProgram || !selectedCategory) return;
    setSubmitting(true);
    await base44.entities.AwardNomination.create({
      ...form,
      program_id: selectedProgram.id,
      category_id: selectedCategory.id,
      category_name: selectedCategory.name,
      nominator_email: user.email,
      nominator_name: user.full_name,
      status: "pending",
    });
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black uppercase mb-2">Nomination Submitted!</h2>
          <p className="text-black/50 text-sm">Your nomination is under review. If approved, it will move to the community vote.</p>
          <Button onClick={() => {
            setSubmitted(false);
            setForm({ nominee_type: "member", nominee_name: "", nominee_email: "", nominee_org: "", statement: "", is_self_nomination: false });
            setSelectedCategory(null);
          }} className="mt-6 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider">
            Nominate Someone Else
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="inline-flex items-center gap-2 bg-black/5 text-black text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
          <Trophy className="w-3 h-3" /> Submit a Nomination
        </div>
        <h1 className="text-4xl font-black uppercase mb-2">Nominate a Winner</h1>
        <p className="text-black/50 text-sm mb-6">Recognize someone making a powerful impact in the pro-democracy movement.</p>

        {/* Paid member gate */}
        {memberProfile && !isPaidMember && (
          <div className="border-2 border-black/10 rounded-2xl p-6 mb-8 flex items-start gap-4 bg-black/2">
            <Lock className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-wide mb-1">Paid Membership Required</p>
              <p className="text-black/50 text-sm leading-relaxed mb-3">
                Nominating community members and organizations is a benefit of paid GAIN Power membership. Upgrade to join the recognition process.
              </p>
              <Link to="/MembershipManagement">
                <Button className="bg-black text-white rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  Upgrade Membership →
                </Button>
              </Link>
            </div>
          </div>
        )}

        {isPaidMember && (
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full mb-6">
            ✓ Paid member — nominations unlocked
          </div>
        )}

        {isPaidMember && (
          programs.length === 0 ? (
            <div className="text-center py-16 border border-black/10 rounded-2xl">
              <Trophy className="w-10 h-10 mx-auto mb-3 text-black/20" />
              <p className="font-bold text-black/40">No nominations are open right now.</p>
              <p className="text-xs text-black/30 mt-1">Check back when the next cycle opens.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Select Program */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">Award Cycle</label>
                <div className="space-y-2">
                  {programs.map(p => (
                    <button type="button" key={p.id}
                      onClick={() => { setSelectedProgram(p); setSelectedCategory(null); }}
                      className={`w-full text-left p-4 border-2 rounded-xl transition-colors ${selectedProgram?.id === p.id ? "border-black bg-black/5" : "border-black/10 hover:border-black/30"}`}>
                      <p className="font-bold text-sm">{p.title}</p>
                      {p.description && <p className="text-xs text-black/40 mt-0.5">{p.description}</p>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Category */}
              {selectedProgram && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">Award Category</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {categories.map(c => (
                      <button type="button" key={c.id}
                        onClick={() => setSelectedCategory(c)}
                        className={`text-left p-3 border-2 rounded-xl transition-colors ${selectedCategory?.id === c.id ? "border-black bg-black/5" : "border-black/10 hover:border-black/20"}`}>
                        <p className="font-bold text-xs">{c.name}</p>
                        {c.description && <p className="text-[10px] text-black/40 mt-0.5">{c.description}</p>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Nominee Details */}
              {selectedCategory && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-2">Who are you nominating?</label>
                    <div className="flex gap-2 mb-4">
                      {(selectedCategory.nominee_type === "member" || selectedCategory.nominee_type === "either") && (
                        <button type="button" onClick={() => setForm(f => ({ ...f, nominee_type: "member" }))}
                          className={`flex-1 py-2 text-xs font-bold uppercase rounded-full border-2 transition-colors ${form.nominee_type === "member" ? "border-black bg-black text-white" : "border-black/20 text-black/50"}`}>
                          A Person
                        </button>
                      )}
                      {(selectedCategory.nominee_type === "organization" || selectedCategory.nominee_type === "either") && (
                        <button type="button" onClick={() => setForm(f => ({ ...f, nominee_type: "organization" }))}
                          className={`flex-1 py-2 text-xs font-bold uppercase rounded-full border-2 transition-colors ${form.nominee_type === "organization" ? "border-black bg-black text-white" : "border-black/20 text-black/50"}`}>
                          An Organization
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {form.nominee_type === "member" ? "Full Name *" : "Organization Name *"}
                      </label>
                      <input required value={form.nominee_name} onChange={e => setForm(f => ({ ...f, nominee_name: e.target.value }))}
                        placeholder={form.nominee_type === "member" ? "Jane Smith" : "Organizing for America"}
                        className="w-full border border-black/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                        {form.nominee_type === "member" ? "Email (optional)" : "Contact Email (optional)"}
                      </label>
                      <input value={form.nominee_email} onChange={e => setForm(f => ({ ...f, nominee_email: e.target.value }))}
                        type="email" placeholder="nominee@example.com"
                        className="w-full border border-black/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black" />
                    </div>

                    {form.nominee_type === "member" && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Organization / Employer</label>
                        <input value={form.nominee_org} onChange={e => setForm(f => ({ ...f, nominee_org: e.target.value }))}
                          placeholder="Their current employer or campaign"
                          className="w-full border border-black/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black" />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Why do they deserve this award? *</label>
                      <textarea required value={form.statement} onChange={e => setForm(f => ({ ...f, statement: e.target.value }))}
                        rows={5} placeholder="Tell us about their impact, accomplishments, and why they stand out..."
                        className="w-full border border-black/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black resize-none" />
                      <p className="text-[10px] text-black/30 mt-1">Minimum 100 characters. Be specific about impact.</p>
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.is_self_nomination}
                        onChange={e => setForm(f => ({ ...f, is_self_nomination: e.target.checked }))}
                        className="w-4 h-4" />
                      <span className="text-xs text-black/60">This is a self-nomination</span>
                    </label>
                  </div>

                  <Button type="submit" disabled={submitting || !form.nominee_name || !form.statement}
                    className="w-full bg-black text-white rounded-full py-3 text-xs font-bold uppercase tracking-wider hover:bg-black/80 disabled:opacity-50">
                    {submitting ? "Submitting..." : "Submit Nomination"}
                  </Button>
                </>
              )}
            </form>
          )
        )}
      </div>
    </div>
  );
}