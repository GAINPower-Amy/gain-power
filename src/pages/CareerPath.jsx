import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, ArrowRight, Target, BookOpen, GraduationCap, Compass, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createPageUrl } from "@/utils";

const CAREER_TRACKS = {
  "organizing": {
    name: "Field & Organizing",
    roles: [
      { id: "field_organizer", title: "Field Organizer", level: 1, duration: "1-2 cycles" },
      { id: "regional_field_director", title: "Regional Field Director", level: 2, duration: "1-2 cycles" },
      { id: "deputy_field_director", title: "Deputy Field Director", level: 3, duration: "1-2 cycles" },
      { id: "field_director", title: "Field Director", level: 4, duration: "2+ cycles" },
      { id: "campaign_manager", title: "Campaign Manager", level: 5, duration: "Varies" }
    ],
    skills: ["Volunteer Recruitment", "Voter Contact", "VAN/Votebuilder", "Data Analysis", "Staff Management"]
  },
  "communications": {
    name: "Communications & Digital",
    roles: [
      { id: "press_assistant", title: "Press Assistant / Digital Assistant", level: 1, duration: "1-2 years" },
      { id: "deputy_press_secretary", title: "Deputy Press Sec / Digital Manager", level: 2, duration: "1-2 years" },
      { id: "press_secretary", title: "Press Secretary / Digital Director", level: 3, duration: "2-3 years" },
      { id: "comms_director", title: "Communications Director", level: 4, duration: "3+ years" },
      { id: "senior_advisor", title: "Senior Advisor / Partner", level: 5, duration: "Varies" }
    ],
    skills: ["Media Relations", "Social Media Strategy", "Copywriting", "Crisis Communications", "Email Fundraising"]
  },
  "fundraising": {
    name: "Fundraising & Finance",
    roles: [
      { id: "finance_assistant", title: "Finance Assistant", level: 1, duration: "1 cycle" },
      { id: "finance_coordinator", title: "Finance Coordinator", level: 2, duration: "1-2 cycles" },
      { id: "deputy_finance_director", title: "Deputy Finance Director", level: 3, duration: "1-2 cycles" },
      { id: "finance_director", title: "Finance Director", level: 4, duration: "2+ cycles" },
      { id: "finance_consultant", title: "Finance Consultant", level: 5, duration: "Varies" }
    ],
    skills: ["Donor Research", "Call Time Management", "Event Planning", "NGP/ActBlue", "Compliance"]
  }
};

export default function CareerPath() {
  const [selectedTrack, setSelectedTrack] = useState("organizing");
  const [currentRoleLevel, setCurrentRoleLevel] = useState(1);
  const [targetRoleLevel, setTargetRoleLevel] = useState(4);

  const track = CAREER_TRACKS[selectedTrack];
  const currentRole = track.roles.find(r => r.level === currentRoleLevel);
  const targetRole = track.roles.find(r => r.level === targetRoleLevel);

  // Auto-adjust target if current becomes higher
  useEffect(() => {
    if (currentRoleLevel >= targetRoleLevel) {
      setTargetRoleLevel(Math.min(currentRoleLevel + 1, 5));
    }
  }, [currentRoleLevel, targetRoleLevel]);

  // Fetch some real resources to recommend
  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["career-resources", selectedTrack],
    queryFn: () => base44.entities.DigitalResource.filter({}, "-created_date", 4)
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#144fd9]/10 text-[#144fd9] mb-6">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-black mb-6 tracking-tight">Map Your Career Path</h1>
        <p className="text-lg text-black/60 leading-relaxed">
          Visualize your professional progression, set milestones, and discover the skills and resources you need to reach your goals in the progressive movement.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm mb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-sm font-bold text-black/70 uppercase tracking-wider mb-2 block">Career Track</label>
            <Select value={selectedTrack} onValueChange={setSelectedTrack}>
              <SelectTrigger className="w-full text-base py-6">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CAREER_TRACKS).map(([key, data]) => (
                  <SelectItem key={key} value={key}>{data.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-bold text-black/70 uppercase tracking-wider mb-2 block">Current Role</label>
            <Select value={currentRoleLevel.toString()} onValueChange={(v) => setCurrentRoleLevel(parseInt(v))}>
              <SelectTrigger className="w-full text-base py-6">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {track.roles.map((r) => (
                  <SelectItem key={r.id} value={r.level.toString()}>{r.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-bold text-black/70 uppercase tracking-wider mb-2 block">Target Role</label>
            <Select value={targetRoleLevel.toString()} onValueChange={(v) => setTargetRoleLevel(parseInt(v))}>
              <SelectTrigger className="w-full text-base py-6">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {track.roles.map((r) => (
                  <SelectItem 
                    key={r.id} 
                    value={r.level.toString()}
                    disabled={r.level <= currentRoleLevel}
                  >
                    {r.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
          <Target className="w-6 h-6 text-[#12ccf7]" /> Progression Timeline
        </h2>
        <div className="relative">
          {/* Connector Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-black/5 -translate-y-1/2 rounded-full hidden md:block"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
            {track.roles.map((role) => {
              const isCurrent = role.level === currentRoleLevel;
              const isTarget = role.level === targetRoleLevel;
              const isPast = role.level < currentRoleLevel;
              const isPath = role.level > currentRoleLevel && role.level < targetRoleLevel;
              
              let statusClass = "bg-white border-black/10 text-black/50";
              let icon = <Circle className="w-6 h-6" />;
              
              if (isCurrent) {
                statusClass = "bg-[#144fd9] border-[#144fd9] text-white shadow-lg scale-105";
                icon = <Briefcase className="w-6 h-6" />;
              } else if (isTarget) {
                statusClass = "bg-[#12ccf7] border-[#12ccf7] text-white shadow-lg scale-105";
                icon = <Target className="w-6 h-6" />;
              } else if (isPast) {
                statusClass = "bg-black/5 border-transparent text-black/40";
                icon = <CheckCircle2 className="w-6 h-6" />;
              } else if (isPath) {
                statusClass = "bg-white border-[#12ccf7] text-[#12ccf7]";
              }

              return (
                <div key={role.id} className="relative flex flex-col items-center text-center">
                  <div className="md:hidden absolute left-[23px] top-12 bottom-[-24px] w-1 bg-black/5 rounded-full z-[-1]"></div>
                  
                  <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center mb-4 transition-all duration-300 z-10 ${statusClass}`}>
                    {icon}
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border border-black/5 shadow-sm w-full h-full md:min-h-[140px] flex flex-col justify-center">
                    <h3 className={`font-bold text-sm mb-1 ${isCurrent || isTarget ? "text-black" : "text-black/60"}`}>
                      {role.title}
                    </h3>
                    <p className="text-xs text-black/40 mt-auto pt-2 border-t border-black/5">
                      Est. {role.duration}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendations & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Skills Gap */}
        <div className="lg:col-span-1 bg-black/5 rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#144fd9]" /> Core Skills Needed
          </h3>
          <p className="text-sm text-black/60 mb-6">
            To progress from {currentRole?.title} to {targetRole?.title}, focus on developing these competencies:
          </p>
          <ul className="space-y-3">
            {track.skills.map((skill, idx) => (
              <li key={idx} className="flex items-start gap-3 bg-white p-3 rounded-lg border border-black/5 shadow-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm font-medium">{skill}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 pt-8 border-t border-black/10">
            <Link to={createPageUrl("Jobs")}>
              <Button className="w-full bg-black text-white hover:bg-black/80">
                Browse Open Roles
              </Button>
            </Link>
          </div>
        </div>

        {/* Recommended Resources */}
        <div className="lg:col-span-2">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#12ccf7]" /> Recommended Resources
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isLoading ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="bg-black/5 h-32 rounded-xl animate-pulse"></div>
              ))
            ) : resources.length > 0 ? (
              resources.map(resource => (
                <Link 
                  key={resource.id} 
                  to={createPageUrl("DigitalResourceDetail") + `?id=${resource.id}`}
                  className="bg-white p-5 rounded-xl border border-black/10 hover:border-[#144fd9] hover:shadow-md transition-all group flex flex-col h-full"
                >
                  <h4 className="font-bold text-black mb-2 line-clamp-2 group-hover:text-[#144fd9] transition-colors">
                    {resource.title}
                  </h4>
                  <p className="text-xs text-black/60 line-clamp-2 mb-4">
                    {resource.description}
                  </p>
                  <div className="mt-auto pt-4 border-t border-black/5 flex items-center justify-between text-xs font-semibold text-[#144fd9]">
                    <span>View Resource</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-2 text-center p-8 border border-dashed border-black/20 rounded-xl">
                <p className="text-black/50">More resources coming soon for this track.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}