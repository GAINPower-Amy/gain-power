import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export default function Walkthrough({ steps, tourId }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [targetRect, setTargetRect] = useState(null);

  useEffect(() => {
    const isCompleted = localStorage.getItem(`tour_completed_${tourId}`);
    if (!isCompleted && steps && steps.length > 0) {
      const timer = setTimeout(() => {
        setIsVisible(true);
        updateTargetRect(0);
      }, 1000); // Small delay to let the page fully render
      return () => clearTimeout(timer);
    }
  }, [tourId, steps]);

  useEffect(() => {
    const handleResize = () => {
      if (isVisible) {
        updateTargetRect(currentStep);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isVisible, currentStep, steps]);

  const updateTargetRect = (index) => {
    if (!steps || index >= steps.length) return;
    const step = steps[index];
    const el = document.querySelector(step.target);
    
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      setTimeout(() => {
        const rect = el.getBoundingClientRect();
        setTargetRect({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        });
      }, 400); // Wait for smooth scrolling to finish
    } else {
       setTargetRect(null);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      updateTargetRect(currentStep + 1);
    } else {
      finishTour();
    }
  };

  const finishTour = () => {
    localStorage.setItem(`tour_completed_${tourId}`, 'true');
    setIsVisible(false);
  };

  if (!isVisible || !steps || steps.length === 0) return null;

  const step = steps[currentStep];

  let popoverStyle = {
    position: 'absolute',
    zIndex: 9999,
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '1rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '1px solid #e2e8f0',
    width: '320px',
    maxWidth: '90vw'
  };

  if (targetRect) {
    popoverStyle.top = targetRect.top + targetRect.height + 16;
    popoverStyle.left = targetRect.left;
    if (targetRect.left + 320 > window.innerWidth) {
        popoverStyle.left = Math.max(16, window.innerWidth - 340);
    }
  } else {
    popoverStyle.position = 'fixed';
    popoverStyle.top = '50%';
    popoverStyle.left = '50%';
    popoverStyle.transform = 'translate(-50%, -50%)';
  }

  return (
    <>
      {/* Click-through backdrop. Keeps the page interactive (e.g. the hero search)
          while the tour is showing; dismiss via the Skip / X / Next controls or Esc. */}
      <div className="fixed inset-0 z-[9997] pointer-events-none" />

      {/* Dimmed background via massive box-shadow on the target element */}
      {targetRect ? (
        <div 
          className="absolute z-[9998] pointer-events-none transition-all duration-300 rounded-xl"
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)',
            border: '2px solid #12ccf7',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/60 z-[9998] pointer-events-none" />
      )}

      {/* The Tooltip/Popover */}
      <div style={popoverStyle} className="transition-all duration-300 z-[10000]">
        <button 
          onClick={finishTour} 
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="mb-4 mt-2">
          <p className="text-[10px] font-bold text-[#144fd9] uppercase tracking-wider mb-2">
            Step {currentStep + 1} of {steps.length}
          </p>
          <h3 className="text-lg font-bold text-slate-900 mb-1">{step.title}</h3>
          <p className="text-sm text-slate-600">{step.content}</p>
        </div>
        <div className="flex justify-between items-center mt-6">
          <button 
            onClick={finishTour}
            className="text-xs text-slate-500 font-medium hover:text-slate-900"
          >
            Skip Tour
          </button>
          <Button onClick={nextStep} className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 h-8 text-xs">
            {currentStep < steps.length - 1 ? 'Next Step →' : 'Got it!'}
          </Button>
        </div>
      </div>
    </>
  );
}