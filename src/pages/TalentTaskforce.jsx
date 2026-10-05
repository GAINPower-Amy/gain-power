import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Search, UserCheck, Calendar, MapPin, Filter, X, Briefcase,
  HeartHandshake, Sparkles, ArrowRight, Users, Compass, Target, BookOpen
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

export default function TalentTaskforce() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedExpertise, setSelectedExpertise] = useState([]);
  const [selectedThemes, setSelectedThemes] = useState([]);
  const [goalFilter, setGoalFilter] = useState("");

  const { data: advisors = [], isLoading } = useQuery({
    queryKey: ["talent-taskforce-advisors"],
    queryFn: async () => {
      const page = await base44.entities.MemberProfile.filter(
        { is_advisor: true, advisor_status: "approved" },
        "-created_date"
      );
      return page.items ?? page;
    }
  });

  const coachCount = useMemo(() => advisors.filter(a => a.advisor_type === "paid_coach").length, [advisors]);
  const freeCount = advisors.length - coachCount;
  const allExpertise = useMemo(() => Array.from(new Set(advisors.flatMap(a => a.advisor_expertise_areas || []))).sort(), [advisors]);

  const toggle = (value, list, setList) => {
    setList(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const filtered = advisors.filter(adv => {
    if (typeFilter !== "all" && adv.advisor_type !== typeFilter) return false;
    if (selectedExpertise.length && !selectedExpertise.some(e => adv.advisor_expertise_areas?.includes(e))) return false;
    if (selectedThemes.length && !selectedThemes.some(t => adv.advisor_session_themes?.includes(t))) return false;
    if (goalFilter) {
      const hay = `${adv.advisor_bio} ${adv.advisor_expertise_areas?.join(" ")} ${adv.advisor_session_themes?.join(" ")}`.toLowerCase();
      if (!goalFilter.toLowerCase().split(" ").some(kw => hay.includes(kw))) return false;
    }
    if (search) {
      const q = search.toLowerCase();
      return adv.full_name?.toLowerCase().includes(q)
        || adv.current_title?.toLowerCase().includes(q)
        || adv.current_employer?.toLowerCase().includes(q)
        || adv.advisor_bio?.toLowerCase().includes(q);
    }
    return true;
  });

  const clearAll = () => {
    setSearch(""); setTypeFilter("all"); setSelectedExpertise([]); setSelectedThemes([]); setGoalFilter("");
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageMeta title="Talent Taskforce" description="GAIN Power's Talent Taskforce — a network of vetted career advisors and professional coaches for the democracy movement." />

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
              A vetted network of seasoned democracy operatives and professional coaches giving their time — and their craft — to help you make your next move with confidence.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => document.getElementById("taskforce-directory").scrollIntoView({ behavior: "smooth" })}
                className="bg-[#12ccf7] text-slate-900 hover:bg-[#12ccf7]/90 rounded-full px-7 py-6 text-base font-bold">
                Find an Advisor <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Link to="/MemberProfileEdit">
                <Button variant="outline" className="border-white/25 text-white hover:bg-white/10 rounded-full px-7 py-6 text-base font-bold bg-transparent">
                  Become an Advisor
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-8 mt-12">
              <div>
                <div className="text-3xl font-black text-[#12ccf7]">{advisors.length}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Vetted Advisors</div>
              </div>
              <div>
                <div className="text-3xl font-black text-[#bffa30]">{freeCount}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Free Career Advisors</div>
              </div>
              <div>
                <div className="text-3xl font-black text-[#eb00b0]">{coachCount}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Professional Coaches</div>
              </div>
              <div>
                <div className="text-3xl font-black text-white">{allExpertise.length}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Expertise Areas</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-black text-slate-900 mb-3">How the Taskforce works</h2>
          <p className="text-slate-600">Two ways to get guidance, on your terms. Free advisors give back to the movement; professional coaches offer deeper, paid engagements.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: HeartHandshake, color: "text-[#12ccf7]", bg: "bg-[#12ccf7]/10", title: "Free Career Advice", body: "Vetted operatives volunteer time for informational interviews and tactical career guidance. No cost, just give-and-get in the movement." },
            { icon: Briefcase, color: "text-[#eb00b0]", bg: "bg-[#eb00b0]/10", title: "Professional Coaching", body: "Book deeper, paid coaching with experienced coaches — negotiation, leadership, firm-building. Bring your goals; they bring the reps." },
            { icon: Users, color: "text-[#bffa30]", bg: "bg-[#bffa30]/20", title: "Built on trust", body: "Every advisor is an approved GAIN member. Sessions are bounded, confidential, and designed to move you forward." },
          ].map(({ icon: Icon, color, bg, title, body }) => (
            <div key={title} className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm">
              <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Directory */}
      <div id="taskforce-directory" className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Guided goal picker */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Compass className="w-5 h-5 text-[#144fd9]" />
            <h2 className="text-xl font-bold text-slate-900">Who should I talk to?</h2>
          </div>
          <p className="text-slate-600 mb-5 text-sm">Pick a goal to surface advisors who can help.</p>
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
                {(typeFilter !== "all" || selectedExpertise.length || selectedThemes.length) && (
                  <button onClick={clearAll} className="text-xs text-slate-500 hover:text-slate-900 font-medium">Reset</button>
                )}
              </div>
              <div className="space-y-5">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Advisor Type</label>
                  <div className="flex flex-col gap-1.5">
                    {[["all", "All Types"], ["free_advice", "Free Advisors"], ["paid_coach", "Pro Coaches"]].map(([v, l]) => (
                      <label key={v} className="flex items-center gap-2 text-sm cursor-pointer text-slate-700">
                        <input type="radio" name="tt-type" checked={typeFilter === v} onChange={() => setTypeFilter(v)} className="accent-[#144fd9]" />
                        {l}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Expertise</label>
                  <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
                    {EXPERTISE_AREAS.map(a => (
                      <label key={a} className="flex items-center gap-2 text-sm cursor-pointer text-slate-700">
                        <input type="checkbox" checked={selectedExpertise.includes(a)} onChange={() => toggle(a, selectedExpertise, setSelectedExpertise)} className="rounded border-slate-300 text-[#144fd9] focus:ring-[#144fd9]" />
                        {a}
                      </label>
                    ))}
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
              <h2 className="text-lg font-bold text-slate-900">{filtered.length} {filtered.length === 1 ? "advisor" : "advisors"}</h2>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-44 bg-slate-200 animate-pulse rounded-2xl" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
                <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900">No advisors match</h3>
                <p className="text-slate-500 mt-1 text-sm">Try adjusting your filters or search.</p>
                <Button variant="outline" onClick={clearAll} className="mt-4">Clear all filters</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map(adv => (
                  <Link key={adv.id} to={adv.slug ? `/profile/${adv.slug}` : `/advisor/${adv.id}`} className="block group">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-md transition-all h-full flex flex-col">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-full bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
                          {adv.headshot ? (
                            <img src={adv.headshot} alt={adv.full_name} className="w-full h-full object-cover" />
                          ) : (
                            <UserCheck className="w-8 h-8 m-auto mt-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#144fd9] transition-colors line-clamp-1">{adv.full_name}</h3>
                            {adv.advisor_type === "paid_coach" ? (
                              <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none text-[10px] px-1.5 py-0">Pro Coach</Badge>
                            ) : (
                              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none text-[10px] px-1.5 py-0">Free Advice</Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium text-slate-700 line-clamp-1">{adv.current_title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{adv.current_employer}</p>
                        </div>
                      </div>

                      {adv.advisor_bio && <p className="text-sm text-slate-600 line-clamp-2 mb-3">{adv.advisor_bio}</p>}

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {adv.advisor_expertise_areas?.slice(0, 3).map(exp => (
                          <span key={exp} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{exp}</span>
                        ))}
                        {adv.advisor_expertise_areas?.length > 3 && (
                          <span className="text-[10px] bg-slate-50 text-slate-400 px-2 py-1 rounded-md">+{adv.advisor_expertise_areas.length - 3}</span>
                        )}
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {adv.location || "Remote"}</span>
                        <span className="font-semibold text-[#144fd9] flex items-center gap-1">View & Book <Calendar className="w-4 h-4" /></span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Become an advisor CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <div className="bg-gradient-to-br from-[#12ccf7]/15 via-[#eb00b0]/10 to-[#bffa30]/15 border border-[#12ccf7]/30 rounded-3xl p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-3">Have wisdom to share? Join the Taskforce.</h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-6">If you've run campaigns, built firms, or navigated the democracy ecosystem, your experience belongs here. Opt in as an advisor or coach from your profile.</p>
          <Link to="/MemberProfileEdit">
            <Button className="bg-black text-white hover:bg-black/80 rounded-full px-8 py-6 text-base font-bold">
              Become an Advisor <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}