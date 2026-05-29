import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function OnboardingSurveyModal({ profile, onComplete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    here_to: [],
    career_goals: [],
    career_interests: []
  });

  useEffect(() => {
    if (profile && (!profile.here_to || profile.here_to.length === 0) && !localStorage.getItem(`survey_skipped_${profile.id}`)) {
      setFormData({
        here_to: profile.here_to || [],
        career_goals: profile.career_goals || [],
        career_interests: profile.career_interests || []
      });
      setIsOpen(true);
    }
  }, [profile]);

  const handleSkip = () => {
    localStorage.setItem(`survey_skipped_${profile.id}`, 'true');
    setIsOpen(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await base44.entities.MemberProfile.update(profile.id, {
        here_to: formData.here_to,
        career_goals: formData.career_goals,
        career_interests: formData.career_interests
      });
      toast.success("Preferences saved!");
      setIsOpen(false);
      if (onComplete) onComplete();
    } catch (e) {
      toast.error("Failed to save preferences.");
    }
    setLoading(false);
  };

  const toggleSelection = (field, value) => {
    setFormData(prev => {
      const current = prev[field] || [];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  const hereToOptions = [
    { value: "job_opportunities", label: "Find Job Opportunities" },
    { value: "hiring_talent", label: "Hire Talent" },
    { value: "networking", label: "Networking" },
    { value: "mentorship", label: "Find Mentorship" },
    { value: "learning_training", label: "Learning & Training" }
  ];

  const goalOptions = [
    { value: "career_transition", label: "Career Transition" },
    { value: "leadership", label: "Moving to Leadership" },
    { value: "freelance", label: "Start Freelancing/Consulting" },
    { value: "upskill", label: "Learn New Skills" },
    { value: "run_for_office", label: "Run for Office" }
  ];

  const interestOptions = [
    { value: "organizing", label: "Field & Organizing" },
    { value: "data", label: "Data & Analytics" },
    { value: "communications", label: "Communications" },
    { value: "fundraising", label: "Fundraising" },
    { value: "digital", label: "Digital Strategy" },
    { value: "policy", label: "Policy & Advocacy" }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Welcome to GAIN Power!</DialogTitle>
          <DialogDescription>
            {step === 1 && "Let's personalize your experience. What are you looking to get out of the platform?"}
            {step === 2 && "What are your primary career goals?"}
            {step === 3 && "Which areas are you most interested in?"}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {step === 1 && (
            <div>
              <Label className="mb-3 block text-sm font-semibold">I'm here to...</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hereToOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => toggleSelection('here_to', opt.value)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                      formData.here_to.includes(opt.value) 
                        ? 'border-[#144fd9] bg-blue-50 text-[#144fd9] font-medium' 
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <Label className="mb-3 block text-sm font-semibold">My Career Goals</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goalOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => toggleSelection('career_goals', opt.value)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                      formData.career_goals.includes(opt.value) 
                        ? 'border-[#144fd9] bg-blue-50 text-[#144fd9] font-medium' 
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <Label className="mb-3 block text-sm font-semibold">My Interests</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {interestOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => toggleSelection('career_interests', opt.value)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                      formData.career_interests.includes(opt.value) 
                        ? 'border-[#144fd9] bg-blue-50 text-[#144fd9] font-medium' 
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
          <Button variant="ghost" onClick={handleSkip} className="text-slate-500">Skip for now</Button>
          <div className="flex gap-2">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)} className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
                Next
              </Button>
            ) : (
              <Button onClick={handleSave} disabled={loading} className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
                {loading ? 'Saving...' : 'Save Preferences'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}