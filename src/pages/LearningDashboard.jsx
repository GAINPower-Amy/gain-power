import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Award, BookOpen, Target, Clock, ArrowRight, Zap, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageMeta from "../components/shared/PageMeta";
import ProgressCard from "../components/learning/ProgressCard";
import BadgeCard from "../components/learning/BadgeCard";
import RecommendationCard from "../components/learning/RecommendationCard";

export default function LearningDashboard() {
  const [user, setUser] = useState(null);
  const [memberProfile, setMemberProfile] = useState(null);

  useEffect(() => {
    (async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      setUser(me);

      const profiles = await base44.entities.MemberProfile.filter({ user_email: me.email });
      if (profiles.length > 0) {
        setMemberProfile(profiles[0]);
      }
    })();
  }, []);

  const { data: enrollments = [] } = useQuery({
    queryKey: ["enrollments", user?.email],
    queryFn: () =>
      user ? base44.entities.LearningEnrollment.filter({ user_email: user.email }, "-enrolled_at") : Promise.resolve([]),
    enabled: !!user,
  });

  const { data: badges = [] } = useQuery({
    queryKey: ["badges", user?.email],
    queryFn: () =>
      user ? base44.entities.Badge.filter({ user_email: user.email }, "-earned_at") : Promise.resolve([]),
    enabled: !!user,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["upcoming-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 12),
  });

  const { data: trainings = [] } = useQuery({
    queryKey: ["trainings"],
    queryFn: () => base44.entities.Training.filter({ status: "published", featured: true }, "-created_date", 12),
  });

  const { data: learningProgress = [] } = useQuery({
    queryKey: ["learning-progress", user?.email],
    queryFn: () =>
      user ? base44.entities.LearningProgress.filter({ user_email: user.email }, "-completed_at") : Promise.resolve([]),
    enabled: !!user,
  });

  if (!user || !memberProfile) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-black/50 mb-4">Loading your learning dashboard...</p>
        </div>
      </div>
    );
  }

  // Get recommended content based on user skills
  const userSkills = memberProfile.skills || [];
  const recommendedContent = [
    ...events.filter((e) => {
      const eventTags = e.tags || [];
      return userSkills.some((skill) => eventTags.some((tag) => tag.toLowerCase().includes(skill.toLowerCase())));
    }),
    ...trainings.filter((t) => {
      const trainingTags = t.tags || [];
      return userSkills.some((skill) => trainingTags.some((tag) => tag.toLowerCase().includes(skill.toLowerCase())));
    }),
  ].slice(0, 6);

  const completedPrograms = enrollments.filter((e) => e.status === "completed").length;
  const totalBadges = badges.length;
  const totalNeededForCert = 10;
  const certProgressPercent = Math.min(100, Math.round((learningProgress.length / totalNeededForCert) * 100));

  return (
    <>
      <PageMeta title="Learning Dashboard" description="Track your learning progress and discover new opportunities" />
      <div className="min-h-screen bg-white">
        {/* ── HEADER ── */}
        <section className="bg-gradient-to-r from-[#12ccf7] to-[#12ccf7]/80 text-black py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h1 className="text-3xl md:text-4xl font-black mb-2">Learning Dashboard</h1>
            <p className="text-black/70">Track your progress, earn badges, and discover learning opportunities</p>
          </div>
        </section>

        {/* ── STATS ── */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-black/5 rounded-lg p-6 border border-black/10">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="w-5 h-5 text-[#12ccf7]" />
                <p className="text-xs font-bold uppercase text-black/50">Programs Enrolled</p>
              </div>
              <p className="text-3xl font-black text-black">{enrollments.length}</p>
            </div>

            <div className="bg-black/5 rounded-lg p-6 border border-black/10">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-5 h-5 text-[#bffa30]" />
                <p className="text-xs font-bold uppercase text-black/50">Completed</p>
              </div>
              <p className="text-3xl font-black text-black">{completedPrograms}</p>
            </div>

            <div className="bg-black/5 rounded-lg p-6 border border-black/10">
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-5 h-5 text-[#eb00b0]" />
                <p className="text-xs font-bold uppercase text-black/50">Badges Earned</p>
              </div>
              <p className="text-3xl font-black text-black">{totalBadges}</p>
            </div>

            <div className="bg-black/5 rounded-lg p-6 border border-black/10">
              <div className="flex items-center gap-3 mb-2">
                <Target className="w-5 h-5 text-[#48f1d0]" />
                <p className="text-xs font-bold uppercase text-black/50">Skills Tracked</p>
              </div>
              <p className="text-3xl font-black text-black">{userSkills.length}</p>
            </div>
          </div>

          {/* ── CERTIFICATION PROGRESS ── */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-black mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-[#12ccf7]" />
              Certification Goal
            </h2>
            <div className="bg-white border border-black/10 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-2">GAIN Power Leadership Certification</h3>
              <p className="text-sm text-black/60 mb-4">Complete {totalNeededForCert} resources or thought leadership articles to earn your certification.</p>
              <div className="w-full bg-black/5 rounded-full h-4 mb-2 overflow-hidden">
                <div className="bg-[#12ccf7] h-4 rounded-full transition-all" style={{ width: `${certProgressPercent}%` }}></div>
              </div>
              <p className="text-xs text-black/50 font-bold text-right">{learningProgress.length} / {totalNeededForCert} Completed</p>
            </div>
          </section>

          {/* ── LEARNING HISTORY ── */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-black mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#12ccf7]" />
              Learning History
            </h2>
            {learningProgress.length === 0 ? (
              <p className="text-sm text-black/50 bg-black/5 p-6 rounded-xl border border-black/10">You haven't completed any resources or articles yet.</p>
            ) : (
              <div className="space-y-3">
                {learningProgress.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-black/10 shadow-sm">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                      <div>
                        <p className="font-semibold text-black">{p.content_title}</p>
                        <p className="text-xs text-black/50 mt-0.5 capitalize">{p.content_type.replace('_', ' ')} • Completed {new Date(p.completed_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {p.content_type === "digital_resource" ? (
                       <Link to={`/DigitalResourceDetail?id=${p.content_id}`} className="text-xs text-[#144fd9] font-bold hover:underline">View</Link>
                    ) : (
                       <Link to={`/ThoughtLeadershipDetail?id=${p.content_id}`} className="text-xs text-[#144fd9] font-bold hover:underline">View</Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ── IN PROGRESS PROGRAMS ── */}
          {enrollments.filter((e) => e.status === "in_progress").length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-black mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-[#12ccf7]" />
                Continuing Your Learning
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {enrollments
                  .filter((e) => e.status === "in_progress")
                  .map((enrollment) => (
                    <ProgressCard key={enrollment.id} enrollment={enrollment} />
                  ))}
              </div>
            </section>
          )}

          {/* ── BADGES ── */}
          {badges.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-black mb-6 flex items-center gap-2">
                <Award className="w-6 h-6 text-[#eb00b0]" />
                Badges & Achievements
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {badges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </section>
          )}

          {/* ── COMPLETED PROGRAMS ── */}
          {enrollments.filter((e) => e.status === "completed").length > 0 && (
            <section className="mb-16 border-t border-black/10 pt-12">
              <h2 className="text-2xl font-bold text-black mb-6">Completed Programs</h2>
              <div className="space-y-3">
                {enrollments
                  .filter((e) => e.status === "completed")
                  .map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="flex items-center justify-between p-4 bg-black/5 rounded-lg border border-black/10"
                    >
                      <div>
                        <p className="font-semibold text-black">{enrollment.program_name}</p>
                        <p className="text-xs text-black/50 mt-1">
                          Completed on {new Date(enrollment.completed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-2xl">🎉</div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* ── RECOMMENDED CONTENT ── */}
          {recommendedContent.length > 0 && (
            <section className="border-t border-black/10 pt-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-black flex items-center gap-2">
                  <Target className="w-6 h-6 text-[#12ccf7]" />
                  Recommended for You
                </h2>
                <p className="text-xs text-black/50">Based on your skills</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedContent.map((item) => (
                  <RecommendationCard key={item.id} item={item} type={item.start_datetime ? "event" : "training"} />
                ))}
              </div>
            </section>
          )}

          {/* ── NO ENROLLMENTS ── */}
          {enrollments.length === 0 && (
            <section className="bg-black/5 rounded-lg p-12 text-center border border-black/10">
              <BookOpen className="w-12 h-12 text-black/20 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-black mb-2">Ready to start learning?</h3>
              <p className="text-black/60 mb-6 max-w-md mx-auto">
                Enroll in training programs, attend events, and earn badges to advance your skills.
              </p>
              <Link to={createPageUrl("Resources")}>
                <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6">
                  Explore Learning Resources
                </Button>
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}