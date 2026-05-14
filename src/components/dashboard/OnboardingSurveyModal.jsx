import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function OnboardingSurveyModal({ profile, onComplete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    here_to: []
  });

  useEffect(() => {
    if (profile && (!profile.here_to || profile.here_to.length === 0) && !localStorage.getItem(`survey_skipped_${profile.id}`)) {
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
        here_to: formData.here_to
      });
      toast.success("Preferences saved!");
      setIsOpen(false);
      if (onComplete) onComplete();
    } catch (e) {
      toast.error("Failed to save preferences.");
    }
    setLoading(false);
  };

  const toggleSelection = (value) => {
    setFormData(prev => {
      const current = prev.here_to || [];
      if (current.includes(value)) {
        return { ...prev, here_to: current.filter(v => v !== value) };
      } else {
        return { ...prev, here_to: [...current, value] };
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Welcome to GAIN Power!</DialogTitle>
          <DialogDescription>
            Let's personalize your experience. What are you looking to get out of the platform?
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div>
            <Label className="mb-3 block text-sm font-semibold">I'm here to...</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hereToOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => toggleSelection(opt.value)}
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
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
          <Button variant="ghost" onClick={handleSkip} className="text-slate-500">Skip for now</Button>
          <Button onClick={handleSave} disabled={loading} className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
            {loading ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}