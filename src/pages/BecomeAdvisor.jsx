import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import {
  ArrowLeft, Save, HeartHandshake, Briefcase, Sparkles, Calendar,
  CheckCircle2, Clock, XCircle, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import PageMeta from "@/components/shared/PageMeta";

const EXPERTISE_AREAS = [
  "Campaign Management", "Digital Campaigning", "Organizing", "Fundraising",
  "Communications", "Press", "Data & Analytics", "Field", "Political Consulting",
  "Hill Jobs", "State Legislative Jobs", "Advocacy Organizations", "Nonprofit Leadership",
  "Labor Organizing", "Coalition Building", "Operations", "Career Transitions"
];

const SESSION_THEMES = [
  "First 90 Days in a Role", "Negotiating Salary", "Transitioning to Tech",
  "Managing Up", "Building a Diverse Team", "Burnout & Boundaries",
  "Navigating Campaign Culture", "Starting a Firm"
];

const STATUS_META = {
  pending: { label: "Pending review", icon: Clock, color: "text-amber-600", bg: "bg-amber-100" },
  approved: { label: "Approved — you're live", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100" },
  paused: { label: "Paused", icon: XCircle, color: "text-slate-600", bg: "bg-slate-200" }
};

export default function BecomeAdvisor() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [advisorStatus, setAdvisorStatus] = useState("pending");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await base44.functions.invoke("getMyMemberProfile", {});
        const ep = (res?.data || res)?.profile;
        if (!mounted || !ep) { setLoading(false); return; }
        setAdvisorStatus(ep.advisor_status || "pending");
        setProfile({
          is_advisor: ep.is_advisor || false,
          advisor_type: ep.advisor_type || "free_advice",
          advisor_bio: ep.advisor_bio || "",
          advisor_expertise_areas: ep.advisor_expertise_areas || [],
          advisor_session_themes: ep.advisor_session_themes || [],
          advisor_years_experience: ep.advisor_years_experience ?? "",
          advisor_monthly_session_cap: ep.advisor_monthly_session_cap ?? 4,
          advisor_offers_trainings: ep.advisor_offers_trainings || false,
          calendar_link: ep.calendar_link || "",
          full_name: ep.full_name || "",
          current_title: ep.current_title || ""
        });
      } catch (e) {
        // not fatal; user just has no profile yet
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const toggleArray = (value, field) => {
    setProfile(p => {
      const arr = p[field] || [];
      const next = arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value];
      return { ...p, [field]: next };
    });
  };

  const handleSave = async () => {
    if (!profile) return;
    if (!profile.is_advisor) {
      // opting out: just flip is_advisor to false
      setSaving(true);
      try {
        await base44.functions.invoke("updateMyMemberProfile", { is_advisor: false });
        toast.success("You've opted out of the advisor directory.");
        setAdvisorStatus("pending");
      } catch (e) {
        toast.error(e?.message || "Couldn't save. Please try again.");
      } finally {
        setSaving(false);
      }
      return;
    }
    if (!profile.advisor_bio?.trim()) {
      toast.error("Add a short advisor bio so members know how you can help.");
      return;
    }
    setSaving(true);
    try {
      await base44.functions.invoke("updateMyMemberProfile", {
        is_advisor: true,
        advisor_type: profile.advisor_type,
        advisor_bio: profile.advisor_bio,
        advisor_expertise_areas: profile.advisor_expertise_areas,
        advisor_session_themes: profile.advisor_session_themes,
        advisor_years_experience: profile.advisor_years_experience ? Number(profile.advisor_years_experience) : null,
        advisor_monthly_session_cap: Number(profile.advisor_monthly_session_cap) || 4,
        advisor_offers_trainings: profile.advisor_offers_trainings,
        calendar_link: profile.calendar_link
      });
      toast.success("Advisor profile saved. GAIN will review before you go live.");
    } catch (e) {
      toast.error(e?.message || "Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md text-center bg-white border border-slate-200 rounded-2xl p-10">
          <h1 className="text-xl font-bold text-slate-900 mb-2">Create your profile first</h1>
          <p className="text-slate-600 mb-6 text-sm">You need a member profile before you can opt in as an advisor.</p>
          <Link to="/MemberProfileEdit"><Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">Create my profile</Button></Link>
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_META[advisorStatus] || STATUS_META.pending;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageMeta title="Become a GAIN Power Advisor" description="Opt in to GAIN Power's advisor program — vetted career advisors and coaches for the democracy movement." />

      {/* Hero */}
      <div className="relative bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7]/20 via-[#eb00b0]/10 to-[#bffa30]/10" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <Link to="/talent-taskforce" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white text-sm mb-5">
            <ArrowLeft className="w-4 h-4" /> Back to Talent Taskforce
          </Link>
          <Badge className="bg-white/10 text-white border-white/20 hover:bg-white/10 mb-4 uppercase tracking-widest text-[11px] font-bold">
            <Sparkles className="w-3 h-3 mr-1.5" /> GAIN Power Program
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3 leading-[1.05]">Become a GAIN Power Advisor</h1>
          <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
            Share your experience with the movement. Opt in to take informational interviews, offer paid coaching, or lead GAIN programming. Submissions are reviewed before going live.
          </p>
        </div>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 -mt-8">
        {/* Status card */}
        <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6 flex items-center gap-3`}>
          <div className={`w-10 h-10 rounded-full ${statusMeta.bg} flex items-center justify-center shrink-0`}>
            <statusMeta.icon className={`w-5 h-5 ${statusMeta.color}`} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-sm">Advisor status: {statusMeta.label}</p>
            <p className="text-xs text-slate-500">
              {advisorStatus === "approved"
                ? "Members can find and book you in the Talent Taskforce directory."
                : advisorStatus === "paused"
                  ? "You're paused. Re-opt-in below to submit for review again."
                  : "Once approved, you'll appear in the Talent Taskforce directory."}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 space-y-6">
          {/* Opt-in toggle */}
          <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl border border-[#12ccf7]/30 bg-[#12ccf7]/5">
            <Checkbox
              checked={profile.is_advisor}
              onCheckedChange={(v) => setProfile({ ...profile, is_advisor: v })}
            />
            <div>
              <p className="text-sm font-bold text-slate-900">I want to be a GAIN Power Advisor</p>
              <p className="text-xs text-slate-600">Opt in to be listed in the Talent Taskforce directory. Your name, headshot, title, and location from your profile are used on your advisor card.</p>
            </div>
          </label>

          {profile.is_advisor && (
            <>
              {/* Type */}
              <div>
                <Label className="text-sm font-semibold">What type of advisor are you?</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  <label className={`border rounded-lg p-3 cursor-pointer ${profile.advisor_type === "free_advice" ? "border-[#144fd9] bg-[#144fd9]/5" : "border-slate-200 hover:border-slate-300"}`}>
                    <div className="flex items-center gap-2">
                      <input type="radio" name="advisor_type" checked={profile.advisor_type === "free_advice"} onChange={() => setProfile({ ...profile, advisor_type: "free_advice" })} className="w-4 h-4" />
                      <HeartHandshake className="w-4 h-4 text-[#12ccf7]" />
                      <span className="text-sm font-semibold">Career Advisor (Free)</span>
                    </div>
                    <p className="text-xs text-slate-500 ml-6 mt-1">Volunteer time for informational interviews and casual career advice.</p>
                  </label>
                  <label className={`border rounded-lg p-3 cursor-pointer ${profile.advisor_type === "paid_coach" ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300"}`}>
                    <div className="flex items-center gap-2">
                      <input type="radio" name="advisor_type" checked={profile.advisor_type === "paid_coach"} onChange={() => setProfile({ ...profile, advisor_type: "paid_coach" })} className="w-4 h-4" />
                      <Briefcase className="w-4 h-4 text-amber-600" />
                      <span className="text-sm font-semibold">Professional Coach (Paid)</span>
                    </div>
                    <p className="text-xs text-slate-500 ml-6 mt-1">Formal, paid coaching. Members book through your calendar link.</p>
                  </label>
                </div>
              </div>

              {/* Calendar link */}
              <div>
                <Label className="text-sm font-semibold flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Booking / scheduling link</Label>
                <Input
                  value={profile.calendar_link}
                  onChange={(e) => setProfile({ ...profile, calendar_link: e.target.value })}
                  placeholder="https://calendly.com/you"
                  className="mt-1 rounded-lg"
                />
                <p className="text-xs text-slate-500 mt-1">Add this so members can book a time with you directly. Required for paid coaching.</p>
              </div>

              {/* Bio */}
              <div>
                <Label className="text-sm font-semibold">Advisor Bio</Label>
                <Textarea
                  value={profile.advisor_bio}
                  onChange={(e) => setProfile({ ...profile, advisor_bio: e.target.value })}
                  placeholder="Tell members about your career journey and what you can help with..."
                  rows={3}
                  className="mt-1 rounded-lg"
                />
              </div>

              {/* Expertise */}
              <div>
                <Label className="text-sm font-semibold">Areas of Expertise</Label>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {EXPERTISE_AREAS.map(area => {
                    const active = profile.advisor_expertise_areas.includes(area);
                    return (
                      <button key={area} type="button" onClick={() => toggleArray(area, "advisor_expertise_areas")}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${active ? "bg-[#12ccf7] text-black border-[#12ccf7]" : "bg-white text-slate-600 border-slate-300 hover:border-slate-400"}`}>
                        {area}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Session themes */}
              <div>
                <Label className="text-sm font-semibold">Suggested Session Themes</Label>
                <p className="text-xs text-slate-500 mb-2">What specific topics do you love advising on?</p>
                <div className="flex flex-wrap gap-1.5">
                  {SESSION_THEMES.map(theme => {
                    const active = profile.advisor_session_themes.includes(theme);
                    return (
                      <button key={theme} type="button" onClick={() => toggleArray(theme, "advisor_session_themes")}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${active ? "bg-[#eb00b0] text-white border-[#eb00b0]" : "bg-white text-[#eb00b0]/70 border-[#eb00b0]/30 hover:border-[#eb00b0]/60"}`}>
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Numbers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold">Years of Experience</Label>
                  <Input type="number" value={profile.advisor_years_experience} onChange={(e) => setProfile({ ...profile, advisor_years_experience: e.target.value })} placeholder="e.g. 10" className="mt-1 rounded-lg" />
                </div>
                <div>
                  <Label className="text-sm font-semibold">Monthly Session Cap</Label>
                  <Input type="number" value={profile.advisor_monthly_session_cap} onChange={(e) => setProfile({ ...profile, advisor_monthly_session_cap: parseInt(e.target.value) || 0 })} placeholder="e.g. 4" className="mt-1 rounded-lg" />
                </div>
              </div>

              {/* Offer trainings */}
              <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-slate-200">
                <Checkbox checked={profile.advisor_offers_trainings} onCheckedChange={(v) => setProfile({ ...profile, advisor_offers_trainings: v })} />
                <div>
                  <p className="text-sm font-medium text-slate-900">I'm open to leading trainings or panels</p>
                  <p className="text-xs text-slate-500">GAIN Power can contact you to participate in official programming.</p>
                </div>
              </label>
            </>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/80 rounded-full px-8">
              <Save className="w-4 h-4 mr-2" /> {saving ? "Saving..." : "Save advisor profile"}
            </Button>
            <Link to="/MemberProfileEdit" className="sm:ml-auto">
              <Button variant="outline" className="rounded-full">Edit my full profile <ArrowRight className="w-4 h-4 ml-1" /></Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}