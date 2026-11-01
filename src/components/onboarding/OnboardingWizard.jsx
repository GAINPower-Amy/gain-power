import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight, ArrowLeft, Check, Users, Briefcase, BookOpen, Lightbulb, Sparkles } from 'lucide-react';

const STEPS = [
  {
    key: 'welcome',
    title: 'Welcome to GAIN Power',
    subtitle: "Let's set you up in under 2 minutes.",
  },
  {
    key: 'experience',
    title: "What's your experience level?",
    subtitle: 'This helps us surface the right opportunities.',
  },
  {
    key: 'here_to',
    title: 'What brings you here?',
    subtitle: 'Pick all that apply.',
  },
  {
    key: 'skills',
    title: 'What are your top skills?',
    subtitle: 'Separate with commas — e.g. Field Organizing, Data, Communications',
  },
  {
    key: 'done',
    title: "You're all set!",
    subtitle: "Here's what we found for you.",
  },
];

const EXPERIENCE_OPTIONS = [
  { value: 'entry', label: 'Entry Level', desc: '0–2 years in politics' },
  { value: 'mid', label: 'Mid Level', desc: '3–5 years' },
  { value: 'senior', label: 'Senior', desc: '6–10 years' },
  { value: 'director', label: 'Director', desc: '10+ years leading teams' },
  { value: 'executive', label: 'Executive', desc: 'C-suite / organizational leadership' },
];

const HERE_TO_OPTIONS = [
  { value: 'job_opportunities', icon: Briefcase, label: 'Find a Job' },
  { value: 'networking', icon: Users, label: 'Build My Network' },
  { value: 'learning_training', icon: BookOpen, label: 'Learn & Train' },
  { value: 'mentorship', icon: Lightbulb, label: 'Find a Mentor' },
  { value: 'hiring_talent', icon: Users, label: 'Hire Talent' },
  { value: 'new_clients', icon: Briefcase, label: 'Find New Clients' },
  { value: 'local_organizing', icon: Users, label: 'Local Organizing' },
  { value: 'issue_collaboration', icon: Lightbulb, label: 'Issue Collaboration' },
];

export default function OnboardingWizard({ user, memberProfile, onComplete, allowSkip = true }) {
  const [step, setStep] = useState(0);
  const [experience, setExperience] = useState(memberProfile?.experience_level || '');
  const [hereTo, setHereTo] = useState(memberProfile?.here_to || []);
  const [skills, setSkills] = useState((memberProfile?.skills || []).join(', '));
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const currentStep = STEPS[step];

  const toggleHereTo = (value) => {
    setHereTo(prev => 
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  const handleNext = () => {
    if (step < STEPS.length - 2) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const skillsArray = skills
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      await base44.functions.invoke('saveMyOnboarding', {
        experience_level: experience || undefined,
        here_to: hereTo,
        skills: skillsArray,
      });

      localStorage.setItem('gainpower_onboarding_complete', 'true');
      setStep(STEPS.length - 1);
    } catch (err) {
      console.error('Onboarding save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const goToResults = () => {
    onComplete?.();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-black max-w-lg w-full overflow-hidden">
        {/* Progress bar */}
        <div className="flex gap-1 p-4 pb-0">
          {STEPS.slice(0, -1).map((_, i) => (
            <div 
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-[#12ccf7]' : 'bg-black/10'
              }`}
            />
          ))}
        </div>

        <div className="p-8">
          {/* Step content */}
          <h2 className="text-2xl font-black uppercase tracking-tight mb-1">{currentStep.title}</h2>
          <p className="text-sm text-black/50 mb-8 font-medium">{currentStep.subtitle}</p>

          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="bg-[#12ccf7]/10 border border-[#12ccf7]/20 rounded-2xl p-5 flex items-start gap-4">
                <Sparkles className="w-6 h-6 text-[#12ccf7] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-black mb-1">You're joining the largest network of progressive professionals.</p>
                  <p className="text-xs text-black/60">Every GAIN account starts with you as a person — even if you are here to represent an organization. Tell us a bit about yourself first; organization access comes next.</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Experience Level */}
          {step === 1 && (
            <div className="space-y-3">
              {EXPERIENCE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setExperience(opt.value)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    experience === opt.value
                      ? 'border-[#12ccf7] bg-[#12ccf7]/5 shadow-[3px_3px_0px_0px_rgba(18,204,247,0.3)]'
                      : 'border-black/10 hover:border-black/20'
                  }`}
                >
                  <span className="font-bold text-sm">{opt.label}</span>
                  <span className="text-xs text-black/40 ml-2">{opt.desc}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Here To */}
          {step === 2 && (
            <div className="space-y-2">
              {HERE_TO_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const selected = hereTo.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    onClick={() => toggleHereTo(opt.value)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all ${
                      selected
                        ? 'border-[#bffa30] bg-[#bffa30]/10 shadow-[3px_3px_0px_0px_rgba(191,250,48,0.3)]'
                        : 'border-black/10 hover:border-black/20'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${selected ? 'text-[#7a9a00]' : 'text-black/30'}`} />
                    <span className={`font-bold text-sm ${selected ? 'text-black' : 'text-black/70'}`}>
                      {opt.label}
                    </span>
                    {selected && <Check className="w-4 h-4 text-[#7a9a00] ml-auto" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Step 3: Skills */}
          {step === 3 && (
            <div>
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Field Organizing, Data & Analytics, Communications, Fundraising..."
                className="w-full h-28 rounded-xl border-2 border-black/10 p-4 text-sm focus:border-[#12ccf7] focus:ring-0 outline-none resize-none"
              />
              <p className="text-[10px] text-black/40 mt-2 font-medium">
                These help us match you with relevant jobs and people.
              </p>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="bg-[#22b370]/10 border border-[#22b370]/20 rounded-2xl p-5">
                <p className="text-sm font-semibold text-black mb-2">
                  🎉 Your profile is set up! Here's what's ready for you:
                </p>
                <ul className="space-y-2 text-sm text-black/70">
                  {hereTo.includes('job_opportunities') && (
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#22b370]" /> Jobs matching your skills
                    </li>
                  )}
                  {hereTo.includes('networking') && (
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#22b370]" /> People in your network to connect with
                    </li>
                  )}
                  {hereTo.includes('learning_training') && (
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#22b370]" /> Trainings tailored to your level
                    </li>
                  )}
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22b370]" /> A complete professional profile
                  </li>
                </ul>
              </div>
              <button
                onClick={() => { onComplete?.(); navigate('/GettingStarted'); }}
                className="w-full bg-[#12ccf7] text-black py-3.5 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-[#12ccf7]/90 transition-colors"
              >
                See What I Can Do Next
              </button>
              <button
                onClick={() => navigate('/CandidateProfile')}
                className="w-full bg-white border-2 border-black text-black py-3.5 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-black/5 transition-colors"
              >
                Finish My Full Profile
              </button>
            </div>
          )}

          {/* Navigation buttons */}
          {step < 4 && (
            <div className="flex items-center justify-between mt-8">
              {step > 0 ? (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-1 text-sm font-bold text-black/50 hover:text-black transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              ) : (
                <div />
              )}
              <button
                onClick={handleNext}
                disabled={saving || (step === 1 && !experience)}
                className="flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-black/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : step === 3 ? 'Finish' : 'Next'}
                {!saving && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Skip link */}
          {allowSkip && step < 3 && (
            <button
              onClick={async () => {
                try {
                  await base44.functions.invoke('saveMyOnboarding', { skip: true });
                  onComplete?.();
                } catch (err) {
                  console.error('Onboarding skip error:', err);
                }
              }}
              className="block mx-auto mt-4 text-xs text-black/30 hover:text-black/50 transition-colors font-medium"
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}