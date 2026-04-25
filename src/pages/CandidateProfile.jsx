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
import { Briefcase, User as UserIcon } from 'lucide-react';

export default function CandidateProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    bio: '',
    location: '',
    current_title: '',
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
          location: profiles[0].location || '',
          current_title: profiles[0].current_title || '',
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (profile) {
        await base44.entities.MemberProfile.update(profile.id, formData);
      } else {
        const newProfile = await base44.entities.MemberProfile.create({
          user_email: user.email,
          ...formData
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
        <h1 className="text-3xl font-bold">My Profile & Bookmarks</h1>
        <p className="text-slate-500 mt-2">Update your profile information and view your saved jobs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <form onSubmit={handleSave}>
            <Card>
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
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </CardContent>
            </Card>
          </form>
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
    </div>
  );
}