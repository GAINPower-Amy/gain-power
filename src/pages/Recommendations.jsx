import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Sparkles, Users, Briefcase, RefreshCw, ChevronRight, Zap, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXPERIENCE_LABELS = {
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior",
  director: "Director",
  executive: "Executive",
};

const SKILL_COLORS = [
  "bg-[#12ccf7]/10 text-[#0a8fb0] border-[#12ccf7]/30",
  "bg-[#bffa30]/10 text-[#6a8a00] border-[#bffa30]/40",
  "bg-[#eb00b0]/10 text-[#a0007a] border-[#eb00b0]/30",
  "bg-[#48f1d0]/10 text-[#1a9a87] border-[#48f1d0]/30",
  "bg-[#144fd9]/10 text-[#144fd9] border-[#144fd9]/30",
];

const POLITICAL_SKILLS = [
  "Voter File / VAN", "Field Organizing", "Digital Advertising", "Fundraising",
  "Data & Analytics", "Communications / Messaging", "Social Media", "Coalition Building",
  "Policy Research", "GOTV", "Phone Banking", "Email Marketing", "Paid Media",
  "Earned Media / PR", "Opposition Research", "Compliance & FEC", "Volunteer Management",
  "Event Production", "Grant Writing", "Graphic Design", "Video Production",
  "Web Development", "Polling / Research", "Constituency Organizing", "Debate Prep", "Canvassing",
];

function getSkillColor(skill) {
  const idx = POLITICAL_SKILLS.indexOf(skill) % SKILL_COLORS.length;
  return SKILL_COLORS[Math.max(0, idx)];
}

function MemberCard({ member, reason }) {
  const skills = member.political_skills || [];
  return (
    <div className="border border-black/8 rounded-2xl p-4 bg-white hover:border-black/20 transition-colors group">
      <div className="flex items-start gap-3">
        {member.headshot
          ? <img src={member.headshot} className="w-11 h-11 rounded-full object-cover shrink-0" />
          : <div className="w-11 h-11 rounded-full bg-black/5 flex items-center justify-center shrink-0 font-bold text-black/30">{member.full_name?.[0]}</div>
        }
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={`/member/${encodeURIComponent(member.user_email)}`} className="font-bold text-sm hover:underline">{member.full_name}</Link>
            {member.open_to_work && <span className="text-[10px] font-black bg-[#bffa30] text-black px-2 py-0.5 rounded-full">OPEN TO WORK</span>}
            {member.open_to_hiring && <span className="text-[10px] font-black bg-[#12ccf7]/20 text-[#0a8fb0] px-2 py-0.5 rounded-full border border-[#12ccf7]/40">HIRING</span>}
          </div>
          <p className="text-xs text-black/40 mt-0.5 truncate">
            {member.current_title}{member.current_employer ? ` · ${member.current_employer}` : ""}
            {member.experience_level ? ` · ${EXPERIENCE_LABELS[member.experience_level]}` : ""}
          </p>
        </div>
      </div>

      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {skills.slice(0, 4).map(s => (
            <span key={s} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getSkillColor(s)}`}>{s}</span>
          ))}
          {skills.length > 4 && <span className="text-[10px] text-black/30 self-center">+{skills.length - 4}</span>}
        </div>
      )}

      {reason && (
        <div className="flex items-start gap-1.5 mt-2.5">
          <Sparkles className="w-3 h-3 text-[#eb00b0] shrink-0 mt-0.5" />
          <p className="text-[11px] italic text-[#a0007a]">{reason}</p>
        </div>
      )}

      <Link to={`/member/${encodeURIComponent(member.user_email)}`} className="mt-3 flex items-center gap-1 text-[11px] font-bold text-black/30 hover:text-black transition-colors">
        View profile <ChevronRight className="w-3 h-3" />
      </Link>
    </div>
  );
}

function JobCard({ job, reason }) {
  return (
    <Link to={`/JobDetail?id=${job.id}`} className="block border border-black/8 rounded-2xl p-4 bg-white hover:border-black/20 transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm group-hover:underline">{job.title}</p>
          <p className="text-xs text-black/40 mt-0.5">{job.org_name}{job.location ? ` · ${job.location}` : ""}</p>
          {job.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {job.tags.slice(0, 3).map(t => (
                <span key={t} className="text-[10px] bg-[#12ccf7]/10 text-[#0a8fb0] px-2 py-0.5 rounded-full border border-[#12ccf7]/20">{t}</span>
              ))}
            </div>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-black/20 group-hover:text-black shrink-0 transition-colors" />
      </div>
      {reason && (
        <div className="flex items-start gap-1.5 mt-2.5">
          <Sparkles className="w-3 h-3 text-[#12ccf7] shrink-0 mt-0.5" />
          <p className="text-[11px] italic text-[#0a8fb0]">{reason}</p>
        </div>
      )}
    </Link>
  );
}

export default function Recommendations() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [aiRecs, setAiRecs] = useState({ jobRecs: [], eventRecs: [] });
  const [aiLoading, setAiLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("people");

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (!auth) return base44.auth.redirectToLogin();
      base44.auth.me().then(async me => {
        setUser(me);
        const mine = await base44.functions.invoke('getMyMemberProfile', {});
        const profiles = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
        setMyProfile(profiles[0] || null);
      });
    });
  }, []);

  // Fetch AI recommendations
  const fetchAiRecs = () => {
    setAiLoading(true);
    base44.functions.invoke("getRecommendations", {})
      .then(res => {
        const recs = res.data?.recommendations || [];
        setAiRecs({
          jobRecs: recs.filter(r => r._type === "job"),
          eventRecs: recs.filter(r => r._type === "event"),
        });
        setAiLoading(false);
      })
      .catch(() => setAiLoading(false));
  };

  useEffect(() => { if (myProfile) fetchAiRecs(); }, [myProfile]);

  // Fetch all approved members
  const { data: allMembers = [] } = useQuery({
    queryKey: ["recommendations-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: !!myProfile,
  });

  // Skill-matched people (client-side)
  const suggestedPeople = useMemo(() => {
    if (!myProfile || !allMembers.length) return [];
    const mySkills = new Set(myProfile.political_skills || []);
    const myLevel = myProfile.experience_level;

    return allMembers
      .filter(m => m.user_email !== myProfile.user_email)
      .map(m => {
        const sharedSkills = (m.political_skills || []).filter(s => mySkills.has(s));
        const isComplementary =
          (myProfile.open_to_work && m.open_to_hiring) ||
          (myProfile.open_to_hiring && m.open_to_work) ||
          (myProfile.here_to?.includes("mentorship") && m.experience_level === "senior") ||
          (myProfile.here_to?.includes("mentorship") && m.experience_level === "executive");
        const score = sharedSkills.length * 2 + (isComplementary ? 5 : 0);
        return { ...m, _sharedSkills: sharedSkills, _score: score, _isComplementary: isComplementary };
      })
      .filter(m => m._score > 0)
      .sort((a, b) => b._score - a._score)
      .slice(0, 12);
  }, [myProfile, allMembers]);

  const isOpenToWork = myProfile?.open_to_work || myProfile?.here_to?.includes("job_opportunities");
  const isOpenToHiring = myProfile?.open_to_hiring || myProfile?.here_to?.includes("hiring_talent");

  if (!user || !myProfile) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <Sparkles className="w-10 h-10 mx-auto text-black/20 mb-4" />
        {!user
          ? <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin mx-auto" />
          : <>
            <p className="text-black/50 mb-4">You need a member profile to see personalized recommendations.</p>
            <Link to="/MemberProfileEdit">
              <Button className="bg-black text-white rounded-full">Create Your Profile</Button>
            </Link>
          </>
        }
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#eb00b0]" />
            <span className="text-[10px] font-black tracking-[0.25em] text-black/40">PERSONALIZED FOR YOU</span>
          </div>
          <h1 className="text-3xl font-bold">Recommendations</h1>
          <p className="text-black/50 mt-1 text-sm">People to connect with and opportunities matched to your skills.</p>
        </div>
        <button onClick={fetchAiRecs} className="flex items-center gap-1.5 text-xs text-black/40 hover:text-black border border-black/10 rounded-full px-3 py-1.5 transition-colors">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Status banners */}
      {!isOpenToWork && !isOpenToHiring && (
        <div className="mb-6 bg-black/[0.03] border border-black/10 rounded-2xl px-5 py-4 flex items-center gap-3">
          <Zap className="w-5 h-5 text-[#bffa30] shrink-0" />
          <p className="text-sm text-black/60">
            <strong>Tip:</strong> Flag yourself as <strong>Open to Work</strong> or <strong>Open to Hiring</strong> in your profile to unlock job recommendations and surface your profile to the right people.
            {" "}<Link to="/MemberProfileEdit" className="underline">Update your profile →</Link>
          </p>
        </div>
      )}

      {/* My skills summary */}
      {(myProfile.political_skills || []).length > 0 && (
        <div className="mb-8 border border-black/8 rounded-2xl p-5 bg-white">
          <p className="text-xs font-black tracking-widest text-black/40 mb-3">YOUR SKILL PROFILE</p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {myProfile.political_skills.map(s => (
              <span key={s} className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${getSkillColor(s)}`}>{s}</span>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-black/40">
            {myProfile.experience_level && <span>Level: <strong className="text-black/70">{EXPERIENCE_LABELS[myProfile.experience_level]}</strong></span>}
            {isOpenToWork && <span className="text-[#bffa30] font-black bg-black px-2 py-0.5 rounded-full">OPEN TO WORK</span>}
            {isOpenToHiring && <span className="text-[#0a8fb0] font-black bg-[#12ccf7]/10 border border-[#12ccf7]/30 px-2 py-0.5 rounded-full">OPEN TO HIRING</span>}
            <Link to="/MemberProfileEdit" className="hover:text-black underline">Edit profile →</Link>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-black/[0.04] rounded-xl p-1 w-fit mb-8">
        <button onClick={() => setActiveTab("people")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${activeTab === "people" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}>
          <Users className="w-4 h-4" /> People ({suggestedPeople.length})
        </button>
        {isOpenToWork && (
          <button onClick={() => setActiveTab("jobs")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${activeTab === "jobs" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}>
            <Briefcase className="w-4 h-4" /> Jobs ({aiRecs.jobRecs.length})
          </button>
        )}
      </div>

      {/* People tab */}
      {activeTab === "people" && (
        <div>
          {suggestedPeople.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="mb-2">No matches yet.</p>
              <p className="text-sm">Add political skills to your profile to get matched with peers.</p>
              <Link to="/MemberProfileEdit"><Button className="mt-4 rounded-full bg-black text-white text-sm">Update Profile</Button></Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestedPeople.map(m => {
                const reason = m._isComplementary
                  ? m.open_to_hiring && isOpenToWork ? "Actively hiring — matches your background"
                    : m.open_to_work && isOpenToHiring ? "Open to work — matches your hiring needs"
                    : "Great mentorship match based on experience"
                  : m._sharedSkills.length > 0
                    ? `Shares ${m._sharedSkills.slice(0, 2).join(", ")}`
                    : null;
                return <MemberCard key={m.id} member={m} reason={reason} />;
              })}
            </div>
          )}
        </div>
      )}

      {/* Jobs tab */}
      {activeTab === "jobs" && isOpenToWork && (
        <div>
          {aiLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-24 bg-black/[0.02] border border-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : aiRecs.jobRecs.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No job recommendations right now.</p>
              <p className="text-sm mt-1">Check back as new jobs are posted.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {aiRecs.jobRecs.map(job => <JobCard key={job.id} job={job} reason={job._match_reason} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}