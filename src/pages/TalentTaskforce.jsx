import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Search, UserCheck, Calendar, MapPin, Filter, X, Briefcase,
  HeartHandshake, Sparkles, ArrowRight, Users, Compass, Target, BookOpen,
  Mic, GraduationCap, Camera, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import PageMeta from "@/components/shared/PageMeta";

const EXPERTISE_AREAS = [
  "Campaign Management", "Digital Campaigning", "Organizing", "Fundraising",
  "Communications", "Press", "Data & Analytics", "Field", "Political Consulting",
  "Hill Jobs", "State Legislative Jobs", "Advocacy Organizations", "Nonprofit Leadership",
  "Labor Organizing", "Coalition Building", "Operations", "Career Transitions"
];

const SESSION_THEMES = [
  "First 90 Days in a Role", "Negotiating Salary", "Transitioning to Tech",
  "Managing Up", "Building a Diverse Team", "Burnout & Boundaries",
  "Navigating Campaign Culture", "Starting a Firm"
];

// The four availability buckets this directory surfaces.
// Each maps to a value in MemberProfile.open_to_categories (or the advisor opt-in for career advice).
const CATEGORIES = [
  { key: "career_advice", label: "Career Advisors", icon: HeartHandshake, color: "#12ccf7", desc: "Vetted operatives and coaches for one-on-one career guidance." },
  { key: "training_workshops", label: "Trainers", icon: GraduationCap, color: "#bffa30", desc: "Members who lead trainings, workshops, and skill-building sessions." },
  { key: "speaking", label: "Public Speakers", icon: Mic, color: "#eb00b0", desc: "Speakers and panelists for events, panels, and keynotes." },
  { key: "media_commentary", label: "Media Commentary", icon: Camera, color: "#00bf63", desc: "Press-ready members available for interviews and on-camera commentary." }
];

const catKey = (c) => c.key;

export default function TalentTaskforce() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedExpertise, setSelectedExpertise] = useState([]);
  const [selectedThemes, setSelectedThemes] = useState([]);
  const [goalFilter, setGoalFilter] = useState("");

  // Approved advisors are always included (career_advice bucket).
  // Members who opted into any of the four open_to_categories are also included.
  const { data: members = [], isLoading } = useQuery({
    queryKey: ["talent-taskforce-members"],
    queryFn: async () => {
      const page = await base44.entities.MemberProfile.filter(
        { status: "approved" },
        "-created_date",
        { limit: 200 }
      );
      const items = page.items ?? page;
      const bucketKeys = CATEGORIES.map(catKey);
      return items.filter(m => {
        const cats = Array.isArray(m.open_to_categories) ? m.open_to_categories : [];
        const hasBucket = cats.some(c => bucketKeys.includes(c));
        const isApprovedAdvisor = m.is_advisor && m.advisor_status === "approved";
        return hasBucket || isApprovedAdvisor;
      });
    }
  });

  // Per-category counts (a member can count in several buckets).
  const counts = useMemo(() => {
    const c = { all: members.length };
    CATEGORIES.forEach(cat => {
      c[cat.key] = members.filter(m => (m.open_to_categories || []).includes(cat.key) ||
        (cat.key === "career_advice" && m.is_advisor && m.advisor_status === "approved")).length;
    });
    return c;
  }, [members]);

  const allExpertise = useMemo(
    () => Array.from(new Set(members.flatMap(m => m.advisor_expertise_areas || []))).sort(),
    [members]
  );

  const toggle = (value, list, setList) => {
    setList(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const filtered = members.filter(m => {
    // Category bucket filter.
    if (categoryFilter !== "all") {
      const cats = m.open_to_categories || [];
      const inBucket = cats.includes(categoryFilter) ||
        (categoryFilter === "career_advice" && m.is_advisor && m.advisor_status === "approved");
      if (!inBucket) return false;
    }
    if (selectedExpertise.length && !selectedExpertise.some(e => m.advisor_expertise_areas?.includes(e))) return false;
    if (selectedThemes.length && !selectedThemes.some(t => m.advisor_session_themes?.includes(t))) return false;
    if (goalFilter) {
      const hay = `${m.advisor_bio} ${m.advisor_expertise_areas?.join(" ")} ${m.advisor_session_themes?.join(" ")} ${m.open_to_training_description || ""}`.toLowerCase();
      if (!goalFilter.toLowerCase().split(" ").some(kw => hay.includes(kw))) return false;
    }
    if (search) {
      const q = search.toLowerCase();
      return m.full_name?.toLowerCase().includes(q)
        || m.current_title?.toLowerCase().includes(q)
        || m.current_employer?.toLowerCase().includes(q)
        || m.advisor_bio?.toLowerCase().includes(q)
        || m.bio?.toLowerCase().includes(q);
    }
    return true;
  });

  const clearAll = () => {
    setSearch(""); setCategoryFilter("all"); setSelectedExpertise([]); setSelectedThemes([]); setGoalFilter("");
  };

  const memberCats = (m) => {
    const cats = m.open_to_categories || [];
    const result = CATEGORIES.filter(c =>
      cats.includes(c.key) || (c.key === "career_advice" && m.is_advisor && m.advisor_status === "approved")
    );
    return result;
  };

  const activeCat = CATEGORIES.find(c => c.key === categoryFilter);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageMeta title="Talent Taskforce" description="GAIN Power's Talent Taskforce — find vetted career advisors, trainers, public speakers, and media commentators from the democracy movement." />

      {/* Hero */}
      <div className="relative bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7]/20 via-[#eb00b0]/10 to-[#bffa30]/10" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#12ccf7]/20 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-3xl">
            <Badge className="bg-white/10 text-white border-white/20 hover:bg-white/10 mb-5 uppercase tracking-widest text-[11px] font-bold">
              <Sparkles className="w-3 h-3 mr-1.5" /> GAIN Power Program
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-5 leading-[1.05]">Talent Taskforce</h1>
            <p className="text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
              A vetted network of democracy operatives ready to advise, train, speak, and comment. Filter by what you need and reach out directly.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => document.getElementById("taskforce-directory").scrollIntoView({ behavior: "smooth" })}
                className="bg-[#12ccf7] text-slate-900 hover:bg-[#12ccf7]/90 rounded-full px-7 py-6 text-base font-bold">
                Browse the Network <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Link to="/MemberProfileEdit">
                <Button variant="outline" className="border-white/25 text-white hover:bg-white/10 rounded-full px-7 py-6 text-base font-bold bg-transparent">
                  Add Yourself
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-8 mt-12">
              {CATEGORIES.map(cat => (
                <div key={cat.key}>
                  <div className="text-3xl font-black" style={{ color: cat.color }}>{counts[cat.key] ?? 0}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">{cat.label}</div>
                </div>
              ))}
              <div>
                <div className="text-3xl font-black text-white">{counts.all}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Total Members</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-black text-slate-900 mb-3">Four ways to tap the network</h2>
          <p className="text-slate-600">Every member below has opted in to be reached for at least one of these. Filter the directory to find the right fit.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map(({ key, label, icon: Icon, color, desc }) => (
            <button key={key} onClick={() => { setCategoryFilter(key); document.getElementById("taskforce-directory").scrollIntoView({ behavior: "smooth" }); }}
              className={`text-left bg-white rounded-2xl p-6 border shadow-sm transition-all ${categoryFilter === key ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-300"}`}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${color}1a` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <h3 className="font-bold text-slate-900 mb-1.5">{label}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              <p className="text-xs text-slate-400 mt-3 font-semibold">{counts[key] ?? 0} available</p>
            </button>
          ))}
        </div>
      </div>

      {/* Directory */}
      <div id="taskforce-directory" className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Category tabs */}
        <div className="bg-white rounded-3xl p-3 border border-slate-200 shadow-sm mb-8 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${categoryFilter === "all" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
              All ({counts.all})
            </button>
            {CATEGORIES.map(cat => (
              <button key={cat.key} onClick={() => setCategoryFilter(cat.key)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 ${categoryFilter === cat.key ? "text-white" : "text-slate-600 hover:bg-slate-100"}`}
                style={categoryFilter === cat.key ? { backgroundColor: cat.color } : {}}>
                <cat.icon className="w-4 h-4" />
                {cat.label} ({counts[cat.key] ?? 0})
              </button>
            ))}
          </div>
        </div>

        {/* Guided goal picker */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Compass className="w-5 h-5 text-[#144fd9]" />
            <h2 className="text-xl font-bold text-slate-900">What do you need help with?</h2>
          </div>
          <p className="text-slate-600 mb-5 text-sm">Pick a goal to surface members who can help.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { kw: "transitioning into politics", label: "Transitioning into Politics", desc: "Moving from another field into democracy work.", icon: Target, tone: "text-[#144fd9]" },
              { kw: "manager director leadership firm", label: "Stepping into Leadership", desc: "Becoming a director, manager, or starting a firm.", icon: Briefcase, tone: "text-[#eb00b0]" },
              { kw: "resume portfolio skills interview", label: "Resume & Portfolio Review", desc: "Tactical feedback on materials before you apply.", icon: BookOpen, tone: "text-slate-800" },
            ].map(({ kw, label, desc, icon: Icon, tone }) => (
              <button key={kw}
                onClick={() => { setGoalFilter(kw); document.getElementById("taskforce-grid").scrollIntoView({ behavior: "smooth" }); }}
                className={`p-4 rounded-2xl border text-left transition-all ${goalFilter === kw ? "bg-[#144fd9]/5 border-[#144fd9] ring-1 ring-[#144fd9]" : "bg-slate-50 border-slate-200 hover:border-[#144fd9]/50"}`}>
                <Icon className={`w-5 h-5 mb-2 ${tone}`} />
                <p className="font-bold text-slate-900 text-sm">{label}</p>
                <p className="text-xs text-slate-500 mt-1">{desc}</p>
              </button>
            ))}
          </div>
          {goalFilter && (
            <div className="mt-3 flex justify-end">
              <Button variant="ghost" onClick={() => setGoalFilter("")} className="text-slate-500 hover:text-slate-900 text-sm">Clear selection <X className="w-3.5 h-3.5 ml-1" /></Button>
            </div>
          )}
        </div>

        <div id="taskforce-grid" className="flex flex-col lg:flex-row gap-8">
          {/* Filters */}
          <aside className="w-full lg:w-60 shrink-0">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm"><Filter className="w-4 h-4" /> Filters</h3>
                {(categoryFilter !== "all" || selectedExpertise.length || selectedThemes.length) && (
                  <button onClick={clearAll} className="text-xs text-slate-500 hover:text-slate-900 font-medium">Reset</button>
                )}
              </div>
              <div className="space-y-5">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Current category</label>
                  <p className="text-sm text-slate-700">
                    {activeCat ? (
                      <span className="inline-flex items-center gap-1.5"><activeCat.icon className="w-4 h-4" style={{ color: activeCat.color }} /> {activeCat.label}</span>
                    ) : "All categories"}
                  </p>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Expertise</label>
                  <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
                    {allExpertise.length ? allExpertise.map(a => (
                      <label key={a} className="flex items-center gap-2 text-sm cursor-pointer text-slate-700">
                        <input type="checkbox" checked={selectedExpertise.includes(a)} onChange={() => toggle(a, selectedExpertise, setSelectedExpertise)} className="rounded border-slate-300 text-[#144fd9] focus:ring-[#144fd9]" />
                        {a}
                      </label>
                    )) : <span className="text-xs text-slate-400">No expertise tags yet</span>}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Session Themes</label>
                  <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto pr-1">
                    {SESSION_THEMES.map(t => (
                      <label key={t} className="flex items-center gap-2 text-sm cursor-pointer text-slate-700">
                        <input type="checkbox" checked={selectedThemes.includes(t)} onChange={() => toggle(t, selectedThemes, setSelectedThemes)} className="rounded border-slate-300 text-[#144fd9] focus:ring-[#144fd9]" />
                        {t}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Listings */}
          <div className="flex-1 min-w-0">
            <div className="mb-5 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, title, organization, or keyword..."
                className="pl-12 py-6 text-base rounded-2xl bg-white border-slate-200 shadow-sm" />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-full">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900">{filtered.length} {filtered.length === 1 ? "member" : "members"}</h2>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-44 bg-slate-200 animate-pulse rounded-2xl" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
                <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900">No members match</h3>
                <p className="text-slate-500 mt-1 text-sm">Try adjusting your filters or search.</p>
                <Button variant="outline" onClick={clearAll} className="mt-4">Clear all filters</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map(m => {
                  const cats = memberCats(m);
                  const isCoach = m.is_advisor && m.advisor_status === "approved" && m.advisor_type === "paid_coach";
                  return (
                    <Link key={m.id} to={m.slug ? `/profile/${m.slug}` : `/advisor/${m.id}`} className="block group">
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-md transition-all h-full flex flex-col">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-16 h-16 rounded-full bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
                            {m.headshot ? (
                              <img src={m.headshot} alt={m.full_name} className="w-full h-full object-cover" />
                            ) : (
                              <UserCheck className="w-8 h-8 m-auto mt-4 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#144fd9] transition-colors line-clamp-1">{m.full_name}</h3>
                              {isCoach && (
                                <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none text-[10px] px-1.5 py-0">Pro Coach</Badge>
                              )}
                            </div>
                            <p className="text-sm font-medium text-slate-700 line-clamp-1">{m.current_title}</p>
                            <p className="text-xs text-slate-500 line-clamp-1">{m.current_employer}</p>
                          </div>
                        </div>

                        {(m.advisor_bio || m.open_to_training_description) && (
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{m.advisor_bio || m.open_to_training_description}</p>
                        )}

                        {/* Availability buckets the member belongs to */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {cats.map(c => (
                            <span key={c.key} className="text-[10px] font-semibold px-2 py-1 rounded-md inline-flex items-center gap-1" style={{ backgroundColor: `${c.color}1a`, color: c.color }}>
                              <c.icon className="w-3 h-3" /> {c.label}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {m.advisor_expertise_areas?.slice(0, 3).map(exp => (
                            <span key={exp} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{exp}</span>
                          ))}
                          {m.advisor_expertise_areas?.length > 3 && (
                            <span className="text-[10px] bg-slate-50 text-slate-400 px-2 py-1 rounded-md">+{m.advisor_expertise_areas.length - 3}</span>
                          )}
                        </div>

                        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                          <span className="text-slate-500 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {m.location || "Remote"}</span>
                          <span className="font-semibold text-[#144fd9] flex items-center gap-1">
                            {m.public_contact_email ? <>Email <MessageSquare className="w-4 h-4" /></> : <>View & Book <Calendar className="w-4 h-4" /></>}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Become an advisor CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <div className="bg-gradient-to-br from-[#12ccf7]/15 via-[#eb00b0]/10 to-[#bffa30]/15 border border-[#12ccf7]/30 rounded-3xl p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-3">Have wisdom to share? Add yourself to the Taskforce.</h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-6">Whether you advise, train, speak, or take press calls, opt in from your profile so the right people can find you.</p>
          <Link to="/MemberProfileEdit">
            <Button className="bg-black text-white hover:bg-black/80 rounded-full px-8 py-6 text-base font-bold">
              Update your availability <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}