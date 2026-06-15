import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ArrowRight } from 'lucide-react';

export default function PremiumUpsell({ 
  trigger, 
  title, 
  description, 
  cta, 
  href = '/Pricing',
  dismissible = true,
  onDismiss 
}) {
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-4">
      {dismissible && (
        <button
          onClick={() => { setDismissed(true); onDismiss?.(); }}
          className="absolute top-3 right-3 p-1 rounded-full hover:bg-amber-200/50 transition-colors"
        >
          <X className="w-4 h-4 text-amber-700" />
        </button>
      )}
      
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center shrink-0 mt-0.5">
          <Star className="w-5 h-5 text-amber-600" fill="currentColor" />
        </div>
        <div className="flex-1 min-w-0">
          {trigger && (
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 mb-1">{trigger}</p>
          )}
          <h4 className="text-sm font-bold text-black mb-1">{title}</h4>
          <p className="text-xs text-black/60 mb-3">{description}</p>
          <Link
            to={href}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors group"
          >
            {cta} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// Pre-built triggers for common upsell moments
export function ProfileViewLimitUpsell({ count }) {
  return (
    <PremiumUpsell
      trigger={`${count}+ profiles viewed`}
      title="Upgrade to Premium to contact members directly"
      description="Get unlimited direct messages, see who viewed your profile, and access advanced career tools."
      cta="View Plans"
    />
  );
}

export function JobApplicationLimitUpsell({ count }) {
  return (
    <PremiumUpsell
      trigger={`${count} applications this month`}
      title="Premium members get priority placement"
      description="Your application goes to the top of the pile. Plus resume review, AI interview practice, and advisor sessions."
      cta="Unlock Premium"
    />
  );
}

export function SearchLimitUpsell() {
  return (
    <PremiumUpsell
      trigger="Advanced search"
      title="Unlock advanced filters and see full results"
      description="Premium members get unlimited search, advanced filters, and priority visibility in results."
      cta="Upgrade to Premium"
    />
  );
}