import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import JobCard from '@/components/shared/JobCard';
import { Briefcase, User as UserIcon, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import Walkthrough from '@/components/shared/Walkthrough';

export default function CandidateProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) {
        return base44.auth.redirectToLogin();
      }
      const me = await base44.auth.me();
      setUser(me);
      
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const p = (mine?.data || mine)?.profile;
      setProfile(p || null);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const { data: bookmarkedJobs = [] } = useQuery({
    queryKey: ['candidate-bookmarked-jobs', user?.email],
    queryFn: async () => {
      const bookmarks = await base44.entities.JobBookmark.filter({ user_email: user.email });
      if (bookmarks.length === 0) return [];
      const jobIds = bookmarks.map(b => b.job_id);
      
      // Fetch the actual jobs
      const jobs = await Promise.all(
        jobIds.map(id => base44.entities.Job.get(id).catch(() => null))
      );
      return jobs.filter(Boolean);
    },
    enabled: !!user,
  });

  const { data: validations = [], refetch: refetchValidations } = useQuery({
    queryKey: ['candidate-validations', user?.email],
    queryFn: () => base44.entities.SkillValidation.filter({ member_email: user.email }),
    enabled: !!user,
  });

  const handleApproveValidation = async (id) => {
    try {
      await base44.entities.SkillValidation.update(id, { is_approved_by_member: true });
      toast.success("Validation approved and added to public profile!");
      refetchValidations();
    } catch {
      toast.error("Failed to approve validation");
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Saved Jobs &amp; Endorsements</h1>
        <p className="text-slate-500 mt-2">Find your saved jobs and choose which advisor endorsements appear on your profile.</p>
        
        {(!profile || !profile.bio || !profile.current_title) && (
          <div className="mt-4 bg-[#12ccf7]/10 border border-[#12ccf7]/30 rounded-xl p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#12ccf7] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Complete your profile to stand out</h3>
              <p className="text-xs text-slate-600 mt-1">A complete profile allows you to apply for jobs faster, receive targeted opportunities, and be discovered by top progressive organizations.</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card id="profile-editor-link">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UserIcon className="w-5 h-5" /> Your Personal Profile</CardTitle>
              <CardDescription>Manage your bio, experience, availability, and privacy in one place.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/MemberProfileEdit">Edit Profile</Link>
              </Button>
              {profile?.status === 'approved' && (
                <Button asChild variant="outline" className="w-full mt-2">
                  <Link to={profile.slug ? `/profile/${encodeURIComponent(profile.slug)}` : `/MemberProfileView?id=${encodeURIComponent(profile.id)}`}>View Profile</Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Validations Section */}
          <Card id="validations-section" className="border-green-200">
            <CardHeader className="bg-green-50/50 border-b border-green-100 pb-4">
              <CardTitle className="flex items-center gap-2 text-green-800"><ShieldCheck className="w-5 h-5 text-green-600" /> Verified Strengths</CardTitle>
              <CardDescription className="text-green-700/70">Professional validations from trusted GAIN Power advisors.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {validations.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-sm">No validations yet.</p>
                  <p className="text-xs mt-1">Book an office hours session to get endorsed!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {validations.map(val => (
                    <div key={val.id} className="border border-slate-100 bg-slate-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-blue-100 text-blue-800 border-none">{val.skill_category}</Badge>
                        {val.is_approved_by_member ? (
                          <span className="text-[10px] font-bold text-green-600 flex items-center gap-1 uppercase"><CheckCircle2 className="w-3 h-3" /> Public</span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-600 uppercase">Pending Approval</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 italic mb-2">"{val.public_endorsement}"</p>
                      <p className="text-[10px] text-slate-500">— {val.advisor_name}</p>
                      {!val.is_approved_by_member && (
                        <Button size="sm" variant="outline" className="w-full mt-3 h-7 text-xs" onClick={() => handleApproveValidation(val.id)}>
                          Approve for Public Profile
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Briefcase className="w-5 h-5" /> Bookmarked Jobs</CardTitle>
              <CardDescription>Jobs you have saved for later</CardDescription>
            </CardHeader>
            <CardContent>
              {bookmarkedJobs.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p className="text-lg">You haven't bookmarked any jobs yet.</p>
                  <p className="text-sm mt-1">When you see a job you like, click the bookmark icon to save it here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookmarkedJobs.map(job => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Walkthrough 
        tourId="candidate_profile_setup"
        steps={[
          {
            target: '#profile-editor-link',
            title: 'Your Personal Profile',
            content: 'Use Edit Profile to manage all your details, availability, and privacy in one place.'
          },
          {
            target: '#validations-section',
            title: 'Verified Strengths',
            content: 'Here you will see endorsements from advisors. You can choose which ones to display on your public profile.'
          }
        ]}
      />
    </div>
  );
}