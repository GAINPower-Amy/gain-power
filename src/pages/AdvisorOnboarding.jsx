import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import PageMeta from '@/components/shared/PageMeta';
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, ArrowRight, ShieldCheck, HeartHandshake, Award, Calendar } from "lucide-react";

const EXPERTISE_AREAS = [
  "Campaign Management", "Digital Campaigning", "Organizing", "Fundraising",
  "Communications", "Press", "Data & Analytics", "Field", "Political Consulting",
  "Hill Jobs", "State Legislative Jobs", "Advocacy Organizations", "Nonprofit Leadership",
  "Labor Organizing", "Coalition Building", "Operations", "Career Transitions"
];

const THEMES = [
  "First 90 Days in a Role", "Negotiating Salary", "Transitioning to Tech",
  "Managing Up", "Building a Diverse Team", "Burnout & Boundaries",
  "Navigating Campaign Culture", "Starting a Firm"
];

export default function AdvisorOnboarding() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  const [formData, setFormData] = useState({
    title: "",
    organization: "",
    bio: "",
    advisor_type: "free_advice",
    expertise_areas: [],
    session_themes: [],
    location: "",
    years_experience: "",
    scheduling_link: "",
    offers_trainings: false
  });

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (!auth) base44.auth.redirectToLogin();
      else base44.auth.me().then(setUser);
    });
  }, []);

  const toggleExpertise = (area) => {
    setFormData(prev => ({
      ...prev,
      expertise_areas: prev.expertise_areas.includes(area) 
        ? prev.expertise_areas.filter(a => a !== area)
        : [...prev.expertise_areas, area]
    }));
  };

  const toggleTheme = (theme) => {
    setFormData(prev => ({
      ...prev,
      session_themes: prev.session_themes?.includes(theme) 
        ? prev.session_themes.filter(t => t !== theme)
        : [...(prev.session_themes || []), theme]
    }));
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      return base44.entities.AdvisorProfile.create({
        user_email: user.email,
        full_name: user.full_name,
        headshot: user.headshot || "",
        ...formData,
        years_experience: parseInt(formData.years_experience) || 0
      });
    },
    onSuccess: () => {
      toast.success("Application submitted! We'll review your profile shortly.");
      navigate("/UserDashboard");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit application");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    submitMutation.mutate();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <PageMeta title="Become an Advisor" />
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 p-8 md:p-12 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 text-[#144fd9] opacity-20">
              <Sparkles className="w-64 h-64" />
            </div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-[#bffa30]/20 text-[#bffa30] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                <ShieldCheck className="w-4 h-4" /> Beta Collaborator Program
              </div>
              <h1 className="text-3xl md:text-4xl font-black mb-4">Become a Founding Advisor</h1>
              <p className="text-slate-300 leading-relaxed max-w-2xl text-lg">
                Join the trusted infrastructure layer for democracy professionals. Help guide emerging talent, validate critical skills, and strengthen our ecosystem.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <div className="flex items-center gap-3 bg-white/5 rounded-xl p-4">
                  <div className="bg-[#12ccf7]/20 p-2 rounded-lg text-[#12ccf7]"><Award className="w-5 h-5" /></div>
                  <div className="text-sm"><strong className="block text-white">Founding Badge</strong> Early adopters receive a special profile badge.</div>
                </div>
                <div className="flex items-center gap-3 bg-white/5 rounded-xl p-4">
                  <div className="bg-[#eb00b0]/20 p-2 rounded-lg text-[#eb00b0]"><HeartHandshake className="w-5 h-5" /></div>
                  <div className="text-sm"><strong className="block text-white">Meaningful Impact</strong> Validate skills and shape career paths.</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Professional Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-semibold text-slate-900 mb-2 block">Current Title *</label>
                  <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Campaign Manager" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-900 mb-2 block">Organization</label>
                  <Input value={formData.organization} onChange={e => setFormData({...formData, organization: e.target.value})} placeholder="Where do you work?" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-900 mb-2 block">Location</label>
                  <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Washington, DC or Remote" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-900 mb-2 block">Years of Experience *</label>
                  <Input required type="number" value={formData.years_experience} onChange={e => setFormData({...formData, years_experience: e.target.value})} placeholder="e.g. 10" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-900 mb-2 block">Advisor Bio *</label>
                <Textarea required value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="h-32" placeholder="Tell us about your career journey and what you can help others with..." />
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Advising Setup</h2>

              <div>
                <label className="text-sm font-semibold text-slate-900 mb-3 block">What type of advisor are you? *</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className={`border rounded-xl p-4 cursor-pointer transition-all ${formData.advisor_type === "free_advice" ? "border-[#144fd9] bg-[#144fd9]/5 ring-1 ring-[#144fd9]" : "border-slate-200 hover:border-slate-300"}`}>
                    <div className="flex items-center gap-3 mb-1">
                      <input type="radio" name="advisor_type" checked={formData.advisor_type === "free_advice"} onChange={() => setFormData({...formData, advisor_type: "free_advice"})} className="w-4 h-4 text-[#144fd9]" />
                      <span className="font-bold text-slate-900">Career Advisor (Free)</span>
                    </div>
                    <p className="text-xs text-slate-500 ml-7">I volunteer my time for informational interviews and casual career advice.</p>
                  </label>
                  
                  <label className={`border rounded-xl p-4 cursor-pointer transition-all ${formData.advisor_type === "paid_coach" ? "border-amber-500 bg-amber-50 ring-1 ring-amber-500" : "border-slate-200 hover:border-slate-300"}`}>
                    <div className="flex items-center gap-3 mb-1">
                      <input type="radio" name="advisor_type" checked={formData.advisor_type === "paid_coach"} onChange={() => setFormData({...formData, advisor_type: "paid_coach"})} className="w-4 h-4 text-amber-500" />
                      <span className="font-bold text-slate-900">Professional Coach (Paid)</span>
                    </div>
                    <p className="text-xs text-slate-500 ml-7">I offer formal, paid coaching services. (We will link to your external booking/payment page).</p>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-900 mb-3 block">Areas of Expertise *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {EXPERTISE_AREAS.map(area => (
                    <label key={area} className="flex items-center gap-2 text-sm bg-slate-50 p-2.5 rounded-lg cursor-pointer hover:bg-slate-100">
                      <Checkbox checked={formData.expertise_areas.includes(area)} onCheckedChange={() => toggleExpertise(area)} />
                      <span className="text-slate-700">{area}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-900 mb-3 block">Suggested Session Themes</label>
                <p className="text-xs text-slate-500 mb-3">What specific topics do you love advising on? This helps members know what to ask you.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {THEMES.map(theme => (
                    <label key={theme} className="flex items-center gap-2 text-sm bg-slate-50 p-2.5 rounded-lg cursor-pointer hover:bg-slate-100">
                      <Checkbox checked={formData.session_themes?.includes(theme)} onCheckedChange={() => toggleTheme(theme)} />
                      <span className="text-slate-700">{theme}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" /> Pro Tip: Set Manageable Availability
                </h3>
                <p className="text-sm text-blue-800 mb-4">
                  To avoid overwhelm, we suggest creating a specific recurring offering. For example: "First Tuesday of the month from 3-5 PM" or "2 slots per week for campaign chats."
                </p>
                <label className="text-sm font-semibold text-slate-900 mb-2 block">Scheduling Link</label>
                <p className="text-xs text-slate-500 mb-3">If you use Calendly or a similar tool, paste the link here to allow users to book directly.</p>
                <Input value={formData.scheduling_link} onChange={e => setFormData({...formData, scheduling_link: e.target.value})} placeholder="https://calendly.com/your-name" />
              </div>

              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl">
                <Checkbox checked={formData.offers_trainings} onCheckedChange={c => setFormData({...formData, offers_trainings: c})} />
                <div>
                  <span className="text-sm font-bold text-slate-900">I am open to leading trainings or panels</span>
                  <p className="text-xs text-slate-500">Check this if GAIN Power can contact you to participate in official programming.</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <Button type="submit" disabled={submitMutation.isPending} className="bg-slate-900 text-white hover:bg-slate-800 rounded-full px-8 py-6 text-lg font-bold">
                {submitMutation.isPending ? "Submitting..." : "Apply to be an Advisor"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}