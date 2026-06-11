import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Briefcase, MapPin, Link as LinkIcon, Save, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function EditProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    full_name: '',
    current_title: '',
    current_employer: '',
    bio: '',
    location: '',
    experience_level: '',
    linkedin_url: '',
    twitter_url: '',
    bluesky_url: '',
    website_url: '',
    open_to_work: false,
    open_to_hiring: false,
  });

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin(window.location.href);

      const me = await base44.auth.me();
      setUser(me);

      const profiles = await base44.entities.MemberProfile.filter({ user_email: me.email });
      if (profiles.length > 0) {
        const p = profiles[0];
        setProfile(p);
        setFormData({
          full_name: p.full_name || me.full_name || '',
          current_title: p.current_title || '',
          current_employer: p.current_employer || '',
          bio: p.bio || '',
          location: p.location || '',
          experience_level: p.experience_level || '',
          linkedin_url: p.linkedin_url || '',
          twitter_url: p.twitter_url || '',
          bluesky_url: p.bluesky_url || '',
          website_url: p.website_url || '',
          open_to_work: p.open_to_work || false,
          open_to_hiring: p.open_to_hiring || false,
        });
      } else {
        setFormData(prev => ({ ...prev, full_name: me.full_name || '' }));
      }
      setLoading(false);
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (profile) {
        await base44.entities.MemberProfile.update(profile.id, formData);
      } else {
        const newProfile = await base44.entities.MemberProfile.create({
          user_email: user.email,
          phone_number: '',
          ...formData,
        });
        setProfile(newProfile);
      }

      if (formData.full_name !== user.full_name) {
        await base44.auth.updateMe({ full_name: formData.full_name });
      }

      toast.success('Profile updated!');
      navigate('/CandidateProfile');
    } catch {
      toast.error('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (e) => setFormData(prev => ({ ...prev, [field]: e.target.value }));
  const setCheck = (field) => (e) => setFormData(prev => ({ ...prev, [field]: e.target.checked }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/CandidateProfile" className="text-slate-500 hover:text-black transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Edit Profile</h1>
          <p className="text-sm text-slate-500 mt-0.5">Keep your profile current so others can find and connect with you.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><User className="w-4 h-4" /> Basic Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input value={formData.full_name} onChange={set('full_name')} required placeholder="Your full name" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <Input value={formData.location} onChange={set('location')} placeholder="City, State" className="pl-9" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea
                value={formData.bio}
                onChange={set('bio')}
                rows={5}
                placeholder="Tell us about yourself, your background, and what drives your work in progressive politics..."
              />
              <p className="text-xs text-slate-400">{formData.bio.length} characters</p>
            </div>
          </CardContent>
        </Card>

        {/* Title & Organization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Briefcase className="w-4 h-4" /> Title & Organization</CardTitle>
            <CardDescription>Your current role and where you work</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Current Title</Label>
                <Input value={formData.current_title} onChange={set('current_title')} placeholder="e.g. Field Organizer" />
              </div>
              <div className="space-y-2">
                <Label>Current Employer / Organization</Label>
                <Input value={formData.current_employer} onChange={set('current_employer')} placeholder="e.g. GAIN Power" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Experience Level</Label>
              <Select value={formData.experience_level} onValueChange={v => setFormData(prev => ({ ...prev, experience_level: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select level..." />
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
            <div className="flex gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={formData.open_to_work} onChange={setCheck('open_to_work')} className="rounded border-slate-300" />
                Open to Work
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={formData.open_to_hiring} onChange={setCheck('open_to_hiring')} className="rounded border-slate-300" />
                Hiring for my team
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><LinkIcon className="w-4 h-4" /> Social & Web</CardTitle>
            <CardDescription>Links to your online presence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>LinkedIn</Label>
                <Input value={formData.linkedin_url} onChange={set('linkedin_url')} placeholder="https://linkedin.com/in/..." />
              </div>
              <div className="space-y-2">
                <Label>Twitter / X</Label>
                <Input value={formData.twitter_url} onChange={set('twitter_url')} placeholder="https://x.com/..." />
              </div>
              <div className="space-y-2">
                <Label>Bluesky</Label>
                <Input value={formData.bluesky_url} onChange={set('bluesky_url')} placeholder="https://bsky.app/profile/..." />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={formData.website_url} onChange={set('website_url')} placeholder="https://yoursite.com" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between pt-2">
          <Link to="/CandidateProfile">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saving} className="gap-2 bg-black text-white hover:bg-black/80 px-8">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}