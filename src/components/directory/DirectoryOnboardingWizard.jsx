import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Zap, CheckCircle2, ChevronRight, Upload } from 'lucide-react';

const HERE_TO_OPTIONS = [
  { value: "job_opportunities", label: "Find Job Opportunities" },
  { value: "hiring_talent", label: "Hire Talent" },
  { value: "new_clients", label: "Find New Clients" },
  { value: "networking", label: "Network & Connect" },
  { value: "mentorship", label: "Mentor or Be Mentored" },
  { value: "learning_training", label: "Learn & Grow" },
  { value: "local_organizing", label: "Organize Locally" },
  { value: "issue_collaboration", label: "Collaborate on Issues" },
];

const POLITICAL_SKILLS = [
  "Voter File / VAN", "Field Organizing", "Digital Advertising", "Fundraising",
  "Data & Analytics", "Communications / Messaging", "Social Media", "Coalition Building",
  "Policy Research", "GOTV", "Phone Banking", "Email Marketing", "Paid Media",
  "Earned Media / PR", "Opposition Research", "Compliance & FEC", "Volunteer Management",
  "Event Production", "Grant Writing", "Graphic Design", "Video Production",
  "Web Development", "Polling / Research", "Constituency Organizing", "Debate Prep", "Canvassing",
];

const VALUES_FILTERS = [
  { key: "values_pro_democracy", label: "Pro-Democracy" },
  { key: "values_reproductive_freedom", label: "Reproductive Freedom" },
  { key: "values_union_friendly", label: "Union-Friendly" },
  { key: "values_climate_action", label: "Climate Action" },
  { key: "values_racial_justice", label: "Racial Justice" },
  { key: "values_gender_equity", label: "Gender Equity" },
];

export default function DirectoryOnboardingWizard({ profile, completionData, onComplete }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const [customSkill, setCustomSkill] = useState("");
  const [skillsStr, setSkillsStr] = useState(profile.skills?.join(", ") || "");

  // Organize missing fields into steps
  const steps = [];
  
  const hasIntentMissing = completionData.missing.some(m => m.field === 'here_to');
  const hasSkillsMissing = completionData.missing.some(m => m.field === 'political_skills' || m.field === 'skills');
  const hasValuesMissing = completionData.missing.some(m => m.field === 'values');
  const basicFieldsMissing = completionData.missing.filter(m => !['here_to', 'political_skills', 'skills', 'values'].includes(m.field));

  if (hasIntentMissing || !profile.here_to?.length) steps.push('intent');
  if (hasSkillsMissing || !profile.political_skills?.length) steps.push('skills');
  if (hasValuesMissing) steps.push('values');
  if (basicFieldsMissing.length > 0) steps.push('basics');
  if (steps.length === 0) steps.push('done');

  const currentStepId = steps[step] || 'done';

  const handleNext = async () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      await handleFinish();
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const finalData = { ...formData };
      if (skillsStr.trim()) {
        finalData.skills = skillsStr.split(",").map(s => s.trim()).filter(Boolean);
      }
      await base44.entities.MemberProfile.update(profile.id, finalData);
      toast.success("Profile updated!");
      onComplete();
    } catch (e) {
      toast.error("Failed to save profile updates.");
    }
    setSaving(false);
  };

  const toggleHereTo = (val) => {
    const arr = formData.here_to || [];
    setFormData({ ...formData, here_to: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val] });
  };

  const togglePoliticalSkill = (val) => {
    const arr = formData.political_skills || [];
    setFormData({ ...formData, political_skills: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val] });
  };

  const handleHeadshotUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData((p) => ({ ...p, headshot: file_url }));
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-white border border-slate-200 shadow-lg rounded-2xl overflow-hidden">
        <div className="bg-slate-900 text-white p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#12ccf7] via-[#eb00b0] to-transparent opacity-20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
              <Zap className="w-6 h-6 text-[#bffa30]" /> Directory Access
            </h2>
            <p className="text-white/80">
              Your profile is currently {completionData.score}% complete. To ensure our community remains high-quality and valuable for everyone, we require a 100% complete profile before accessing the member directory.
            </p>
          </div>
        </div>

        <div className="p-8">
          {currentStepId === 'intent' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">What brings you to GAIN?</h3>
                <p className="text-slate-500 mb-4">Select all that apply. This helps us tailor your experience and connect you with the right people.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HERE_TO_OPTIONS.map(opt => (
                    <label key={opt.value} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${formData.here_to?.includes(opt.value) ? 'border-[#144fd9] bg-[#144fd9]/5' : 'border-slate-200 hover:border-slate-300'}`}>
                      <Checkbox checked={formData.here_to?.includes(opt.value)} onCheckedChange={() => toggleHereTo(opt.value)} />
                      <span className="font-medium text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="font-bold mb-3">Availability</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <Checkbox checked={formData.open_to_work} onCheckedChange={(v) => setFormData({ ...formData, open_to_work: v })} />
                    <div>
                      <div className="font-medium text-sm">I'm open to work / new opportunities</div>
                      <div className="text-xs text-slate-500">Shows an "Open to Work" badge</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <Checkbox checked={formData.open_to_hiring} onCheckedChange={(v) => setFormData({ ...formData, open_to_hiring: v })} />
                    <div>
                      <div className="font-medium text-sm">I'm open to hiring / looking for talent</div>
                      <div className="text-xs text-slate-500">Shows a "Hiring" badge</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {currentStepId === 'skills' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Tag Your Core Skills</h3>
                <p className="text-slate-500 mb-4">Highlight your expertise so campaigns and organizations can find you.</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {[...new Set([...POLITICAL_SKILLS, ...(formData.political_skills || [])])].map(skill => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => togglePoliticalSkill(skill)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                        formData.political_skills?.includes(skill) ? "bg-black text-white border-black" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={customSkill} onChange={(e) => setCustomSkill(e.target.value)} placeholder="Add another skill..." className="rounded-lg max-w-xs" />
                  <Button variant="outline" type="button" onClick={() => {
                    if (customSkill.trim() && !formData.political_skills?.includes(customSkill.trim())) {
                      setFormData({ ...formData, political_skills: [...(formData.political_skills || []), customSkill.trim()] });
                      setCustomSkill("");
                    }
                  }}>Add</Button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Label className="font-bold mb-2 block">Other General Skills (comma-separated)</Label>
                <Input value={skillsStr} onChange={(e) => setSkillsStr(e.target.value)} placeholder="e.g. Public Speaking, Project Management" className="rounded-lg" />
              </div>
            </div>
          )}

          {currentStepId === 'values' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Values Alignment</h3>
                <p className="text-slate-500 mb-4">Select the core values that guide your work. These help you match with aligned organizations.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {VALUES_FILTERS.map(({ key, label }) => (
                    <label key={key} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${formData[key] ? 'border-[#144fd9] bg-[#144fd9]/5' : 'border-slate-200 hover:border-slate-300'}`}>
                      <Checkbox checked={formData[key]} onCheckedChange={(v) => setFormData({ ...formData, [key]: v })} />
                      <span className="font-medium text-sm">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStepId === 'basics' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold mb-2">Let's finish up the basics</h3>
                <p className="text-slate-500 mb-4">You're almost done! Please complete these final fields.</p>
              </div>
              
              {basicFieldsMissing.some(m => m.field === 'headshot') && (
                <div>
                  <Label>Profile Headshot</Label>
                  <div className="mt-2 flex items-center gap-4">
                    {formData.headshot ? (
                      <img src={formData.headshot} className="w-16 h-16 rounded-full object-cover border" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-slate-100 border border-dashed flex items-center justify-center">
                        <Upload className="w-5 h-5 text-slate-300" />
                      </div>
                    )}
                    <Input type="file" accept="image/*" onChange={handleHeadshotUpload} className="max-w-xs" />
                  </div>
                </div>
              )}

              {basicFieldsMissing.some(m => m.field === 'current_title') && (
                <div>
                  <Label>Current Title</Label>
                  <Input value={formData.current_title || ''} onChange={e => setFormData({...formData, current_title: e.target.value})} className="mt-1" />
                </div>
              )}
              
              {basicFieldsMissing.some(m => m.field === 'current_employer') && (
                <div>
                  <Label>Current Employer</Label>
                  <Input value={formData.current_employer || ''} onChange={e => setFormData({...formData, current_employer: e.target.value})} className="mt-1" />
                </div>
              )}

              {basicFieldsMissing.some(m => m.field === 'location') && (
                <div>
                  <Label>Location</Label>
                  <Input value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City, State" className="mt-1" />
                </div>
              )}

              {basicFieldsMissing.some(m => m.field === 'linkedin_url') && (
                <div>
                  <Label>LinkedIn URL</Label>
                  <Input value={formData.linkedin_url || ''} onChange={e => setFormData({...formData, linkedin_url: e.target.value})} placeholder="https://linkedin.com/in/yourprofile" className="mt-1" />
                </div>
              )}

              {basicFieldsMissing.some(m => m.field === 'bio') && (
                <div>
                  <Label>Short Bio</Label>
                  <Textarea value={formData.bio || ''} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="A brief summary of your professional background..." rows={4} className="mt-1" />
                </div>
              )}
            </div>
          )}

          {currentStepId === 'done' && (
            <div className="text-center py-8">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">You're all set!</h3>
              <p className="text-slate-500 mb-6">Your profile is now 100% complete. Welcome to the GAIN Power directory.</p>
            </div>
          )}

          <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
            <div className="flex gap-1">
              {steps.map((s, i) => (
                <div key={i} className={`h-1.5 rounded-full ${i <= step ? 'bg-[#144fd9] w-6' : 'bg-slate-200 w-3'} transition-all`} />
              ))}
            </div>
            <Button 
              onClick={handleNext} 
              disabled={saving}
              className="bg-black text-white hover:bg-black/80 rounded-full px-8"
            >
              {step === steps.length - 1 ? (saving ? "Saving..." : "Finish & Enter Directory") : "Continue"} <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}