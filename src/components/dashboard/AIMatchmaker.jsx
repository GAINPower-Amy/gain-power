import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMemberUrl } from "../../utils/profileUrls";
import { Sparkles, RefreshCw, Building2, Briefcase, CheckCircle2, MapPin, ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  candidate_campaign: "Candidate Campaign",
  other: "Other",
};

export default function AIMatchmaker({ user }) {
  const [matches, setMatches] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { data: profile } = useQuery({
    queryKey: ["member-profile", user?.id],
    queryFn: async () => {
      const r = await base44.functions.invoke('getMyMemberProfile', {});
      return (r?.data || r)?.profile || null;
    },
    enabled: !!user,
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ["matchmaker-orgs"],
    queryFn: () => publicList("Organization", {}, "-created_date", 100),
    enabled: !!user,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["matchmaker-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 60),
    enabled: !!user,
  });

  const { data: members = [] } = useQuery({
    queryKey: ["matchmaker-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: !!user,
  });

  const runMatchmaking = async () => {
    setLoading(true);
    setError(null);
    setMatches(null);

    const userContext = {
      name: user.full_name,
      skills: profile?.skills?.join(", ") || "Not specified",
      bio: profile?.bio || "No bio",
      current_title: profile?.current_title || "",
      current_employer: profile?.current_employer || "",
      here_to: profile?.here_to?.join(", ") || "",
      location: profile?.location || "",
    };

    const orgList = orgs.slice(0, 60).map((o) => ({
      id: o.id,
      name: o.org_name,
      type: ORG_TYPE_LABELS[o.org_type] || o.org_type,
      tagline: o.tagline || "",
      tags: (o.tags || []).slice(0, 6).join(", "),
      location: o.primary_location || "",
      availability: o.availability_status || "",
    }));

    const jobList = jobs.slice(0, 40).map((j) => ({
      id: j.id,
      title: j.title,
      org: j.org_name || "",
      type: j.employment_type || "",
      location: j.location_text || j.location_type || "",
      tags: (j.tags || []).slice(0, 5).join(", "),
    }));

    const mySkills = new Set([...(profile?.skills || []), ...(profile?.political_skills || [])].filter(Boolean).map(s => s.toLowerCase()));
    
    const memberScores = members
      .filter(m => m.user_email !== user.email)
      .map(m => {
        const theirSkills = [...(m.skills || []), ...(m.political_skills || [])].filter(Boolean);
        const matchCount = theirSkills.filter(s => mySkills.has(s.toLowerCase())).length;
        const matchScore = mySkills.size > 0 ? Math.round((matchCount / mySkills.size) * 100) : 0;
        return {
          ...m,
          matchScore,
          matchCount,
          sharedSkills: theirSkills.filter(s => mySkills.has(s.toLowerCase()))
        };
      })
      .filter(m => m.matchCount > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    const memberList = memberScores.slice(0, 30).map((m) => ({
      id: m.id,
      name: m.full_name,
      title: m.current_title || "",
      employer: m.current_employer || "",
      skills: [...(m.skills || []), ...(m.political_skills || [])].filter(Boolean).join(", "),
      shared_skills_count: m.matchCount,
      match_score_percent: m.matchScore
    }));

    const prompt = `You are a career and vendor matchmaking engine for GAIN Power, a network of progressive political professionals.

USER PROFILE:
Name: ${userContext.name}
Title: ${userContext.current_title}
Employer: ${userContext.current_employer}
Location: ${userContext.location}
Skills: ${userContext.skills}
Bio: ${userContext.bio}
Goals (here to): ${userContext.here_to}

AVAILABLE ORGANIZATIONS (vendors/campaigns/nonprofits):
${JSON.stringify(orgList, null, 1)}

AVAILABLE JOB LISTINGS:
${JSON.stringify(jobList, null, 1)}

AVAILABLE MEMBERS (potential collaborators):
${JSON.stringify(memberList, null, 1)}

Your task: Analyze the user's skills, goals, and background and return the BEST matches.
Return EXACTLY this JSON structure:
{
  "top_orgs": [
    { "id": "<org id>", "reason": "<1-2 sentence explanation of why this is a great match>" }
  ],
  "top_jobs": [
    { "id": "<job id>", "reason": "<1-2 sentence explanation>" }
  ],
  "top_connections": [
    { "id": "<member id>", "reason": "<1-2 sentence explanation>" }
  ],
  "summary": "<2-3 sentence personalized summary of the user's profile strengths and what kinds of opportunities they should pursue>"
}

Rules:
- Return 4-6 top orgs, 4-6 top jobs, and 3-5 top connections
- Reasons must be specific to this user's skills and goals
- Only return IDs from the lists provided above
- No markdown, only valid JSON`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          top_orgs: { type: "array", items: { type: "object", properties: { id: { type: "string" }, reason: { type: "string" } } } },
          top_jobs: { type: "array", items: { type: "object", properties: { id: { type: "string" }, reason: { type: "string" } } } },
          top_connections: { type: "array", items: { type: "object", properties: { id: { type: "string" }, reason: { type: "string" } } } },
          summary: { type: "string" },
        },
      },
    });

    // Hydrate with full objects
    const matchedOrgs = (result.top_orgs || [])
      .map((m) => ({ ...m, org: orgs.find((o) => o.id === m.id) }))
      .filter((m) => m.org);

    const matchedJobs = (result.top_jobs || [])
      .map((m) => ({ ...m, job: jobs.find((j) => j.id === m.id) }))
      .filter((m) => m.job);

    const matchedConnections = (result.top_connections || [])
      .map((m) => {
         const member = memberScores.find((x) => x.id === m.id);
         return { ...m, member, matchScore: member?.matchScore, sharedSkills: member?.sharedSkills };
      })
      .filter((m) => m.member);

    setMatches({ orgs: matchedOrgs, jobs: matchedJobs, connections: matchedConnections, summary: result.summary });
    setLoading(false);
  };

  const hasProfile = profile?.skills?.length > 0 || profile?.bio;

  return (
    <div className="py-6 space-y-6">
      {/* Header card */}
      <div className="bg-gradient-to-br from-black to-[#144fd9] rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#12ccf7] rounded-full blur-[100px] opacity-20 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-[#12ccf7]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#12ccf7]">AI-Powered</span>
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Your Personal Match Engine</h2>
          <p className="text-white/60 text-sm max-w-lg leading-relaxed">
            Our AI analyzes your skills, goals, and background to surface the vendors, campaigns, and job opportunities most relevant to you.
          </p>

          {!hasProfile && (
            <div className="mt-4 p-3 bg-white/10 rounded-xl text-sm text-white/70">
              💡 <Link to="/MemberProfileEdit" className="underline text-white">Complete your profile</Link> with skills and a bio to get better matches.
            </div>
          )}

          <Button
            onClick={runMatchmaking}
            disabled={loading}
            className="mt-6 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 font-bold rounded-full px-8"
          >
            {loading ? (
              <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Analyzing your profile…</>
            ) : matches ? (
              <><RefreshCw className="w-4 h-4 mr-2" /> Re-run Matching</>
            ) : (
              <><Sparkles className="w-4 h-4 mr-2" /> Find My Matches</>
            )}
          </Button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-black/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Results */}
      {matches && !loading && (
        <div className="space-y-8">
          {/* AI Summary */}
          <div className="bg-[#12ccf7]/5 border border-[#12ccf7]/20 rounded-2xl p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#12ccf7] mb-2">Your Profile Analysis</p>
            <p className="text-sm text-black/70 leading-relaxed">{matches.summary}</p>
          </div>

          {/* Matched Orgs */}
          {matches.orgs.length > 0 && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#144fd9]" />
                Recommended Organizations
              </h3>
              <div className="space-y-3">
                {matches.orgs.map(({ org, reason }) => (
                  <Link
                    key={org.id}
                    to={`/org/${org.slug || org.id}`}
                    className="group flex items-start gap-4 p-5 border border-black/8 rounded-2xl hover:border-[#144fd9]/30 hover:shadow-md transition-all bg-white"
                  >
                    <div className="w-12 h-12 rounded-xl bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                      {org.logo ? (
                        <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold text-black/20">{org.org_name?.[0]}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors">{org.org_name}</h4>
                        {org.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#12ccf7] shrink-0" />}
                      </div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px] border-black/10 text-black/50 px-2 py-0.5">
                          {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                        </Badge>
                        {org.primary_location && (
                          <span className="text-[10px] text-black/30 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" /> {org.primary_location}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#144fd9] font-medium leading-relaxed">✦ {reason}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#144fd9] shrink-0 mt-1 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Matched Connections */}
          {matches.connections?.length > 0 && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#00bf63]" />
                Potential Collaborators
              </h3>
              <div className="space-y-3">
                {matches.connections.map(({ member, reason, matchScore, sharedSkills }) => (
                  <Link
                    key={member.id}
                    to={getMemberUrl(member)}
                    className="group flex items-start gap-4 p-5 border border-black/8 rounded-2xl hover:border-[#00bf63]/30 hover:shadow-md transition-all bg-white"
                  >
                    <div className="w-12 h-12 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                      {member.headshot ? (
                        <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <Users className="w-5 h-5 text-black/20" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-sm group-hover:text-[#00bf63] transition-colors">{member.full_name}</h4>
                        {matchScore > 0 && (
                          <Badge className="bg-[#00bf63]/10 text-[#00bf63] hover:bg-[#00bf63]/20 border-0 text-[10px]">
                            {matchScore}% Match
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 mb-2">
                        {member.current_title && <span className="text-xs text-black/60">{member.current_title} {member.current_employer && `at ${member.current_employer}`}</span>}
                        {sharedSkills?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {sharedSkills.slice(0, 4).map((skill, idx) => (
                              <span key={idx} className="text-[10px] bg-black/5 text-black/60 px-1.5 py-0.5 rounded capitalize">
                                {skill}
                              </span>
                            ))}
                            {sharedSkills.length > 4 && <span className="text-[10px] text-black/40">+{sharedSkills.length - 4} more</span>}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-[#00bf63] font-medium leading-relaxed">✦ {reason}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#00bf63] shrink-0 mt-1 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Matched Jobs */}
          {matches.jobs.length > 0 && (
            <div>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#eb00b0]" />
                Recommended Jobs
              </h3>
              <div className="space-y-3">
                {matches.jobs.map(({ job, reason }) => (
                  <Link
                    key={job.id}
                    to={`/job/${job.slug || job.id}`}
                    className="group flex items-start gap-4 p-5 border border-black/8 rounded-2xl hover:border-[#eb00b0]/30 hover:shadow-md transition-all bg-white"
                  >
                    <div className="w-12 h-12 rounded-xl bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                      {job.org_logo ? (
                        <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-cover" />
                      ) : (
                        <Briefcase className="w-5 h-5 text-black/20" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm group-hover:text-[#eb00b0] transition-colors mb-1">{job.title}</h4>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {job.org_name && <span className="text-[10px] text-black/50">{job.org_name}</span>}
                        {job.location_type && (
                          <Badge variant="outline" className="text-[10px] border-black/10 text-black/40 px-2 py-0.5 capitalize">
                            {job.location_type.replace("_", " ")}
                          </Badge>
                        )}
                        {job.employment_type && (
                          <Badge variant="outline" className="text-[10px] border-black/10 text-black/40 px-2 py-0.5 capitalize">
                            {job.employment_type.replace("_", " ")}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#eb00b0] font-medium leading-relaxed">✦ {reason}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#eb00b0] shrink-0 mt-1 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}