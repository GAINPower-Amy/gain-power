import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Compass, Briefcase, Users, User, ArrowRight, Building2, BookOpen, Sparkles, Calendar } from "lucide-react";
import JobCard from "../shared/JobCard";
import OrgCard from "../shared/OrgCard";

import EventCard from "../shared/EventCard";

export default function NextStepsWidget({ myProfile, recommendedJobs = [], recommendedConnections = [], hiringOrgs = [], recommendedContent = [], recommendedEvents = [] }) {
  // Determine profile completion percentage roughly
  let profileScore = 0;
  if (myProfile?.headshot) profileScore += 20;
  if (myProfile?.bio) profileScore += 20;
  if (myProfile?.skills?.length > 0) profileScore += 20;
  if (myProfile?.location) profileScore += 20;
  if (myProfile?.linkedin_url) profileScore += 20;

  return (
    <div className="bg-white rounded-2xl border border-black/8 shadow-sm p-6 mb-8">
      <div className="flex items-center gap-2 mb-6">
        <Compass className="w-5 h-5 text-[#144fd9]" />
        <h2 className="text-lg font-bold">What Should I Do Next?</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Profile & Connections */}
        <div className="space-y-6">
          {/* Profile Completion */}
          {profileScore < 100 && (
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#144fd9]" />
                  <h3 className="font-semibold text-sm">Complete Your Profile</h3>
                </div>
                <span className="text-xs font-bold text-[#144fd9]">{profileScore}%</span>
              </div>
              <div className="w-full bg-black/5 rounded-full h-1.5 mb-4">
                <div className="bg-[#144fd9] h-1.5 rounded-full transition-all duration-500" style={{ width: `${profileScore}%` }}></div>
              </div>
              <p className="text-xs text-black/60 mb-3">Members with complete profiles get up to 3x more views.</p>
              <Link to={createPageUrl("MemberProfileEdit")}>
                <button className="text-xs font-semibold text-[#144fd9] hover:underline flex items-center gap-1">
                  Edit Profile <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
          )}

          {/* Recommended Content */}
          {recommendedContent.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-black/70">
                <BookOpen className="w-4 h-4" /> Recommended Reading
              </h3>
              <div className="space-y-3">
                {recommendedContent.slice(0, 2).map(post => (
                  <Link key={post.id} to={`/ThoughtLeadershipDetail?id=${post.id}`} className="block border border-black/10 rounded-xl p-3 hover:bg-black/5 transition-colors">
                    <h4 className="font-semibold text-sm text-black group-hover:text-[#144fd9] line-clamp-2">{post.title}</h4>
                    <p className="text-xs text-black/50 mt-1">{post.author}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Events */}
          {recommendedEvents.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-black/70">
                <Calendar className="w-4 h-4" /> Upcoming Events For You
              </h3>
              <div className="space-y-3">
                {recommendedEvents.slice(0, 2).map(event => (
                  <div key={event.id} className="scale-95 origin-left w-[105%]">
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggested Connections */}
          {recommendedConnections.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-black/70">
                <Users className="w-4 h-4" /> Suggested Connections
              </h3>
              <div className="space-y-3">
                {recommendedConnections.slice(0, 3).map(profile => (
                  <Link key={profile.id} to={`/member/${profile.user_email}`} className="flex items-center gap-3 p-2 hover:bg-black/5 rounded-lg transition-colors border border-transparent hover:border-black/5">
                    <div className="w-10 h-10 rounded-full bg-black/5 shrink-0 overflow-hidden">
                      {profile.headshot ? (
                        <img src={profile.headshot} alt={profile.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-black/20 font-bold">{profile.full_name?.[0]}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate group-hover:text-[#144fd9]">{profile.full_name}</p>
                      <p className="text-xs text-black/50 truncate">{profile.current_title}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link to={createPageUrl("People")} className="text-xs text-[#144fd9] hover:underline mt-2 inline-block font-medium">View more people →</Link>
            </div>
          )}
        </div>

        {/* Right Column: Jobs & Orgs */}
        <div className="space-y-6">
          {/* Recommended Jobs */}
          {recommendedJobs.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-black/70">
                <Briefcase className="w-4 h-4" /> Recommended Jobs
              </h3>
              <div className="space-y-3">
                {recommendedJobs.slice(0, 2).map(job => (
                  <div key={job.id} className="scale-95 origin-left w-[105%] relative">
                     {job._match_reason && (
                       <div className="absolute -top-3 left-4 z-10 bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm border border-blue-200">
                         <Sparkles className="w-3 h-3" /> {job._match_reason}
                       </div>
                     )}
                     <JobCard job={job} />
                  </div>
                ))}
              </div>
               <Link to={createPageUrl("Jobs")} className="text-xs text-[#144fd9] hover:underline mt-2 inline-block font-medium">Browse all jobs →</Link>
            </div>
          )}

          {/* Hiring Orgs */}
          {hiringOrgs.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-black/70">
                <Building2 className="w-4 h-4" /> Organizations Hiring Now
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hiringOrgs.slice(0, 2).map(org => (
                  <div key={org.id} className="scale-95 origin-top-left">
                     <OrgCard org={org} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}