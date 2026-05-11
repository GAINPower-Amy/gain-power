import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Trophy, Calendar, Users, Award, Target, Zap, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from "@/components/ui/progress";

export default function ImpactDashboardTab({ user }) {
  // fetch connections
  const { data: connections = [] } = useQuery({
    queryKey: ["impact-connections", user?.email],
    queryFn: () => base44.entities.Connection.filter({
      status: "accepted",
      $or: [
        { requester_email: user.email },
        { recipient_email: user.email },
      ]
    }),
    enabled: !!user,
  });

  // fetch rsvps
  const { data: rsvps = [] } = useQuery({
    queryKey: ["impact-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }),
    enabled: !!user,
  });

  // fetch badges
  const { data: rawBadges = [] } = useQuery({
    queryKey: ["impact-badges", user?.email],
    queryFn: () => base44.entities.Badge.filter({ user_email: user.email }),
    enabled: !!user,
  });
  const badges = rawBadges.filter(b => b.status === "approved" || !b.status);

  // fetch validations
  const { data: validations = [] } = useQuery({
    queryKey: ["impact-validations", user?.email],
    queryFn: () => base44.entities.SkillValidation.filter({ member_email: user.email, is_approved_by_member: true }),
    enabled: !!user,
  });

  // some metrics logic
  const eventsCount = rsvps.length;
  const connectionsCount = connections.length;
  const badgesCount = badges.length;
  const validationsCount = validations.length;

  const totalScore = (eventsCount * 10) + (connectionsCount * 5) + (badgesCount * 50) + (validationsCount * 20);
  
  // Levels
  let level = "Beginner";
  let nextLevel = "Contributor";
  let progress = 0;
  
  if (totalScore >= 500) {
    level = "Leader";
    nextLevel = "Visionary";
    progress = Math.min((totalScore - 500) / 500 * 100, 100);
  } else if (totalScore >= 200) {
    level = "Contributor";
    nextLevel = "Leader";
    progress = Math.min((totalScore - 200) / 300 * 100, 100);
  } else {
    progress = Math.min(totalScore / 200 * 100, 100);
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10">
          <Target className="w-64 h-64 -mt-10 -mr-10" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tight mb-2">Your Impact Score</h2>
            <p className="text-white/80 max-w-md">You're currently a <span className="font-bold text-white">{level}</span>. Engage with the community to reach the next level!</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-center min-w-[200px] border border-white/30 shadow-xl">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Zap className="w-6 h-6 text-yellow-300 fill-yellow-300" />
              <span className="text-4xl font-black">{totalScore}</span>
            </div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Total Points</p>
          </div>
        </div>
        
        <div className="mt-8 relative z-10">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2 text-white/80">
            <span>{level}</span>
            <span>{nextLevel}</span>
          </div>
          <Progress value={progress} className="h-3 bg-white/20 [&>div]:bg-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Events Attended</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black">{eventsCount}</span>
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Connections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black">{connectionsCount}</span>
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Badges Earned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black">{badgesCount}</span>
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Validations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black">{validationsCount}</span>
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                <Award className="w-5 h-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500" /> Recent Badges</CardTitle>
          </CardHeader>
          <CardContent>
            {badges.length === 0 ? (
              <p className="text-slate-500 text-sm py-4">No badges earned yet. Participate in the community to earn your first badge!</p>
            ) : (
              <div className="space-y-4">
                {badges.slice(0, 3).map((badge) => (
                  <div key={badge.id} className="flex gap-4 items-center bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shadow-sm">
                      {badge.badge_icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{badge.badge_name}</h4>
                      <p className="text-xs text-slate-500 line-clamp-1">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ArrowUpRight className="w-5 h-5 text-blue-500" /> How to Level Up</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-bold text-xs">+10</div>
                <div>
                  <h4 className="font-bold text-sm">Attend an Event</h4>
                  <p className="text-xs text-slate-500">RSVP and participate in community events.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0 font-bold text-xs">+5</div>
                <div>
                  <h4 className="font-bold text-sm">Make a Connection</h4>
                  <p className="text-xs text-slate-500">Connect with other professionals in the directory.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 font-bold text-xs">+50</div>
                <div>
                  <h4 className="font-bold text-sm">Earn a Badge</h4>
                  <p className="text-xs text-slate-500">Be recognized for your specific skills and achievements.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 font-bold text-xs">+20</div>
                <div>
                  <h4 className="font-bold text-sm">Receive a Validation</h4>
                  <p className="text-xs text-slate-500">Get endorsed by GAIN Power advisors during office hours.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}