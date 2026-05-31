import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import JobCard from '@/components/shared/JobCard';
import { Briefcase, User as UserIcon, Sparkles, Award, CheckCircle2, ShieldCheck, FileText } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Walkthrough from '@/components/shared/Walkthrough';

export default function CandidateProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    bio: '',
    video_pitch_url: '',
    location: '',
    current_title: '',
    alternate_emails: '',
    experience_level: '',
    open_to_work: false,
    open_to_hiring: false,
  });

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
      
      const profiles = await base44.entities.MemberProfile.filter({ user_email: me.email });
      if (profiles.length > 0) {
        setProfile(profiles[0]);
        setFormData({
          full_name: profiles[0].full_name || me.full_name || '',
          phone_number: profiles[0].phone_number || '',
          bio: profiles[0].bio || '',
          video_pitch_url: profiles[0].video_pitch_url || '',
          location: profiles[0].location || '',
          current_title: profiles[0].current_title || '',
          alternate_emails: (profiles[0].alternate_emails || []).join(', '),
          experience_level: profiles[0].experience_level || '',
          open_to_work: profiles[0].open_to_work || false,
          open_to_hiring: profiles[0].open_to_hiring || false,
        });
      } else {
        setFormData(prev => ({ ...prev, full_name: me.full_name || '' }));
      }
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const dataToSave = {
        ...formData,
        alternate_emails: formData.alternate_emails ? formData.alternate_emails.split(',').map(e => e.trim()).filter(Boolean) : []
      };
      
      if (profile) {
        await base44.entities.MemberProfile.update(profile.id, dataToSave);
      } else {
        const newProfile = await base44.entities.MemberProfile.create({
          user_email: user.email,
          ...dataToSave
        });
        setProfile(newProfile);
      }
      
      // Also update user's full name if it changed
      if (formData.full_name !== user.full_name) {
        await base44.auth.updateMe({ full_name: formData.full_name });
      }
      
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold">My Profile &amp; Bookmarks</h1>
        <p className="text-slate-500 mt-2">Update your profile information and view your saved jobs.</p>
        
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
          <form onSubmit={handleSave}>
            <Card id="profile-form-section">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserIcon className="w-5 h-5" /> Profile Info</CardTitle>
                <CardDescription>Your details for networking and applying</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={formData.full_name} 
                    onChange={e => setFormData({...formData, full_name: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input 
                    value={formData.phone_number} 
                    onChange={e => setFormData({...formData, phone_number: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Alternate Emails <span className="text-black/30 font-normal">(comma-separated)</span></Label>
                  <Input 
                    value={formData.alternate_emails} 
                    onChange={e => setFormData({...formData, alternate_emails: e.target.value})} 
                    placeholder="e.g. amy@gainpower.org, amy@apcampaigns.com"
                  />
                  <p className="text-xs text-black/40 mt-1">If you use multiple emails professionally, list them here to be recognizable in our system.</p>
                </div>
                <div className="space-y-2">
                  <Label>Current Title</Label>
                  <Input 
                    value={formData.current_title} 
                    onChange={e => setFormData({...formData, current_title: e.target.value})} 
                    placeholder="e.g. Field Organizer" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input 
                    value={formData.location} 
                    onChange={e => setFormData({...formData, location: e.target.value})} 
                    placeholder="City, State" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <Textarea 
                    value={formData.bio} 
                    onChange={e => setFormData({...formData, bio: e.target.value})} 
                    rows={5} 
                    placeholder="Tell us about yourself and your experience..." 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Elevator Pitch Video Link <span className="text-black/30 font-normal">(optional)</span></Label>
                  <Input 
                    value={formData.video_pitch_url} 
                    onChange={e => setFormData({...formData, video_pitch_url: e.target.value})} 
                    placeholder="https://youtube.com/watch?v=... or TikTok/Vimeo link" 
                  />
                  <p className="text-xs text-black/40">Add a short intro video to stand out to recruiters and connections.</p>
                </div>
                <div className="space-y-2">
                  <Label>Experience Level</Label>
                  <Select value={formData.experience_level} onValueChange={v => setFormData({...formData, experience_level: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select experience level..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">Entry Level</SelectItem>
                      <SelectItem value="mid">Mid Level</SelectItem>
                      <SelectItem value="senior">Senior Level</SelectItem>
                      <SelectItem value="director">Director</SelectItem>
                      <SelectItem value="executive">Executive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div id="open-to-work-section" className="flex gap-6 mt-4 mb-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={formData.open_to_work} onChange={e => setFormData({...formData, open_to_work: e.target.checked})} className="rounded border-slate-300" />
                    Open to Work
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={formData.open_to_hiring} onChange={e => setFormData({...formData, open_to_hiring: e.target.checked})} className="rounded border-slate-300" />
                    Hiring for my team
                  </label>
                </div>
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </CardContent>
            </Card>
          </form>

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
            target: '#profile-form-section',
            title: 'Complete Your Profile',
            content: 'Fill out your core details like Title, Location, and Bio to stand out to employers and connections.'
          },
          {
            target: '#open-to-work-section',
            title: 'Set Your Availability',
            content: 'Let recruiters know if you are open to new opportunities, or if you are hiring for your team.'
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