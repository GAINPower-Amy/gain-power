import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Sparkles, Users, Briefcase, Search, X, ChevronRight } from "lucide-react";

const POLITICAL_SKILLS = [
  "Voter File / VAN", "Field Organizing", "Digital Advertising", "Fundraising",
  "Data & Analytics", "Communications / Messaging", "Social Media", "Coalition Building",
  "Policy Research", "GOTV", "Phone Banking", "Email Marketing", "Paid Media",
  "Earned Media / PR", "Opposition Research", "Compliance & FEC", "Volunteer Management",
  "Event Production", "Grant Writing", "Graphic Design", "Video Production",
  "Web Development", "Polling / Research", "Constituency Organizing", "Debate Prep", "Canvassing",
];

const SKILL_COLORS = [
  "bg-[#12ccf7]/10 text-[#0a8fb0] border-[#12ccf7]/30",
  "bg-[#bffa30]/10 text-[#6a8a00] border-[#bffa30]/40",
  "bg-[#eb00b0]/10 text-[#a0007a] border-[#eb00b0]/30",
  "bg-[#48f1d0]/10 text-[#1a9a87] border-[#48f1d0]/30",
  "bg-[#144fd9]/10 text-[#144fd9] border-[#144fd9]/30",
];

function getSkillColor(skill) {
  const idx = POLITICAL_SKILLS.indexOf(skill) % SKILL_COLORS.length;
  return SKILL_COLORS[Math.max(0, idx)];
}

function MemberCard({ member, currentUserEmail }) {
  const isYou = member.user_email === currentUserEmail;
  const skills = member.political_skills || [];
  const profileUrl = `/member/${encodeURIComponent(member.user_email)}`;

  return (
    <div className="border border-black/8 rounded-2xl p-4 hover:border-black/20 transition-colors bg-white group">
      <div className="flex items-start gap-3">
        {member.headshot
          ? <img src={member.headshot} className="w-12 h-12 rounded-full object-cover shrink-0" />
          : <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center shrink-0 text-lg font-bold text-black/30">{member.full_name?.[0]}</div>
        }
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={profileUrl} className="font-bold text-sm hover:underline leading-tight">{member.full_name}</Link>
            {member.open_to_work && (
              <span className="text-[10px] font-black bg-[#bffa30] text-black px-2 py-0.5 rounded-full tracking-wide">OPEN TO WORK</span>
            )}
            {isYou && <span className="text-[10px] text-black/30 font-medium">You</span>}
          </div>
          <p className="text-xs text-black/50 mt-0.5 truncate">{member.current_title}{member.current_employer ? ` · ${member.current_employer}` : ""}</p>
          {member.location && <p className="text-xs text-black/30 mt-0.5">{member.location}</p>}
        </div>
      </div>

      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {skills.slice(0, 5).map(s => (
            <span key={s} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getSkillColor(s)}`}>{s}</span>
          ))}
          {skills.length > 5 && <span className="text-[10px] text-black/30 self-center">+{skills.length - 5} more</span>}
        </div>
      )}

      <Link to={profileUrl} className="mt-3 flex items-center gap-1 text-[11px] font-bold text-black/30 hover:text-black group-hover:text-black transition-colors">
        View profile <ChevronRight className="w-3 h-3" />
      </Link>
    </div>
  );
}

export default function SkillMarketplace() {
  const [user, setUser] = useState(null);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [openToWorkOnly, setOpenToWorkOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("people"); // people | jobs

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (!auth) return base44.auth.redirectToLogin();
      base44.auth.me().then(setUser);
    });
  }, []);

  const { data: members = [] } = useQuery({
    queryKey: ["skill-marketplace-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: !!user,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["skill-marketplace-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-created_date", 50),
    enabled: !!user && tab === "jobs",
  });

  const toggleSkill = (skill) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  // Skill frequency map for cloud sizing
  const skillCounts = useMemo(() => {
    const counts = {};
    members.forEach(m => (m.political_skills || []).forEach(s => { counts[s] = (counts[s] || 0) + 1; }));
    return counts;
  }, [members]);

  const filteredMembers = useMemo(() => {
    let result = members;
    if (openToWorkOnly) result = result.filter(m => m.open_to_work || m.here_to?.includes("job_opportunities"));
    if (selectedSkills.length > 0) result = result.filter(m => selectedSkills.some(s => m.political_skills?.includes(s)));
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(m =>
        m.full_name?.toLowerCase().includes(q) ||
        m.current_title?.toLowerCase().includes(q) ||
        m.current_employer?.toLowerCase().includes(q) ||
        m.political_skills?.some(s => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [members, selectedSkills, openToWorkOnly, search]);

  const filteredJobs = useMemo(() => {
    if (selectedSkills.length === 0) return jobs;
    return jobs.filter(j =>
      selectedSkills.some(s =>
        j.title?.toLowerCase().includes(s.toLowerCase()) ||
        j.description?.toLowerCase().includes(s.toLowerCase()) ||
        j.tags?.some(t => t.toLowerCase().includes(s.toLowerCase()))
      )
    );
  }, [jobs, selectedSkills]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-[#eb00b0]" />
          <span className="text-[10px] font-black tracking-[0.25em] text-black/40">SKILL MARKETPLACE</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Find Your People</h1>
        <p className="text-black/50 mt-1">Browse the GAIN community by political skill — connect with experts, find collaborators, or discover opportunities aligned to your expertise.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar: Skill Cloud + Filters */}
        <div className="lg:w-72 shrink-0 space-y-6">
          {/* Skill cloud */}
          <div className="border border-black/8 rounded-2xl p-5 bg-white">
            <h3 className="text-xs font-black tracking-widest text-black/40 mb-4">FILTER BY SKILL</h3>
            <div className="flex flex-wrap gap-1.5">
              {POLITICAL_SKILLS.map(skill => {
                const count = skillCounts[skill] || 0;
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                      active
                        ? "bg-black text-white border-black"
                        : `${getSkillColor(skill)} hover:opacity-80`
                    }`}
                  >
                    {skill}
                    {count > 0 && <span className="ml-1 opacity-60">({count})</span>}
                  </button>
                );
              })}
            </div>
            {selectedSkills.length > 0 && (
              <button onClick={() => setSelectedSkills([])} className="mt-3 text-[11px] text-black/40 hover:text-black flex items-center gap-1">
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>

          {/* Open to work filter */}
          <div className="border border-black/8 rounded-2xl p-5 bg-white">
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setOpenToWorkOnly(!openToWorkOnly)}
                className={`w-10 h-5 rounded-full transition-colors flex items-center ${openToWorkOnly ? "bg-[#bffa30]" : "bg-black/10"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-black mx-0.5 transition-transform ${openToWorkOnly ? "translate-x-5" : ""}`} />
              </div>
              <span className="text-sm font-medium">Open to work only</span>
            </label>
            <p className="text-xs text-black/40 mt-1 ml-12">Show only members actively seeking opportunities</p>
          </div>

          {/* My skills shortcut */}
          {user && members.find(m => m.user_email === user.email)?.political_skills?.length > 0 && (
            <button
              onClick={() => setSelectedSkills(members.find(m => m.user_email === user.email).political_skills)}
              className="w-full border border-[#eb00b0]/30 bg-[#eb00b0]/5 rounded-2xl p-4 text-left hover:bg-[#eb00b0]/10 transition-colors"
            >
              <p className="text-xs font-black tracking-widest text-[#a0007a]">MY SKILLS</p>
              <p className="text-sm text-black/60 mt-1">Find people who share your skills</p>
            </button>
          )}
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Tabs + search */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex gap-1 bg-black/[0.04] rounded-xl p-1 w-fit">
              <button
                onClick={() => setTab("people")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "people" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}
              >
                <Users className="w-4 h-4" /> People
              </button>
              <button
                onClick={() => setTab("jobs")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "jobs" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}
              >
                <Briefcase className="w-4 h-4" /> Jobs
              </button>
            </div>

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={tab === "people" ? "Search by name, title, or skill..." : "Search jobs..."}
                className="w-full pl-9 pr-4 py-2.5 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
              />
            </div>
          </div>

          {/* Results count + active skill pills */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <span className="text-xs text-black/40">
              {tab === "people" ? `${filteredMembers.length} member${filteredMembers.length !== 1 ? "s" : ""}` : `${filteredJobs.length} job${filteredJobs.length !== 1 ? "s" : ""}`}
            </span>
            {selectedSkills.map(s => (
              <span key={s} className="text-[11px] bg-black text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                {s}
                <button onClick={() => toggleSkill(s)}><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>

          {/* People grid */}
          {tab === "people" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredMembers.map(m => (
                <MemberCard key={m.id} member={m} currentUserEmail={user?.email} />
              ))}
              {filteredMembers.length === 0 && (
                <div className="col-span-3 text-center py-20 text-black/30">
                  <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No members match these filters yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Jobs list */}
          {tab === "jobs" && (
            <div className="space-y-3">
              {filteredJobs.map(job => (
                <Link key={job.id} to={`/JobDetail?id=${job.id}`} className="block border border-black/8 rounded-2xl p-4 hover:border-black/20 transition-colors bg-white group">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm group-hover:underline">{job.title}</p>
                      <p className="text-xs text-black/40 mt-0.5">{job.org_name}{job.location ? ` · ${job.location}` : ""}</p>
                      {job.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {job.tags.slice(0, 4).map(t => (
                            <span key={t} className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-black/20 group-hover:text-black shrink-0 mt-0.5 transition-colors" />
                  </div>
                </Link>
              ))}
              {filteredJobs.length === 0 && (
                <div className="text-center py-20 text-black/30">
                  <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No jobs match these skill filters.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}