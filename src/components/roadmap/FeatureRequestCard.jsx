import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ChevronUp, Check } from 'lucide-react';

const STATUS_CONFIG = {
  idea: { label: 'Idea', className: 'bg-black/5 text-black/60' },
  reviewing: { label: 'Reviewing', className: 'bg-[#12ccf7]/20 text-[#0e9fc7]' },
  planned: { label: 'Planned', className: 'bg-[#bffa30]/30 text-[#7ba000]' },
  in_progress: { label: 'In Progress', className: 'bg-[#eb00b0]/15 text-[#b8008c]' },
  shipped: { label: 'Shipped', className: 'bg-[#00bf63]/20 text-[#008c47]' },
  declined: { label: 'Declined', className: 'bg-red-100 text-red-600' }
};

const CATEGORY_LABELS = {
  jobs: 'Jobs & Careers',
  directories: 'Directories',
  community: 'Community',
  learning: 'Learning',
  events: 'Events',
  mpx: 'MPX / Benefits',
  profile: 'Profiles',
  messaging: 'Messaging',
  other: 'Other'
};

const PRIORITY_CONFIG = {
  low: { label: 'Low', className: 'bg-black/5 text-black/50' },
  medium: { label: 'Medium', className: 'bg-blue-100 text-blue-600' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-600' },
  urgent: { label: 'Urgent', className: 'bg-red-100 text-red-600' }
};

export default function FeatureRequestCard({ request, user, voted, onVoteToggled, isAdmin }) {
  const [voting, setVoting] = useState(false);
  const status = STATUS_CONFIG[request.status] || STATUS_CONFIG.idea;

  const handleVote = async () => {
    if (!user || voting) return;
    setVoting(true);
    try {
      if (voted) {
        // Remove vote
        const myVotes = await base44.entities.FeatureVote.filter({
          request_id: request.id,
          voter_email: user.email
        });
        if (myVotes[0]) {
          await base44.entities.FeatureVote.delete(myVotes[0].id);
        }
        await base44.entities.FeatureRequest.update(request.id, {
          vote_count: Math.max(0, (request.vote_count || 0) - 1)
        });
      } else {
        // Add vote
        await base44.entities.FeatureVote.create({
          request_id: request.id,
          voter_email: user.email,
          voter_name: user.full_name || user.email
        });
        await base44.entities.FeatureRequest.update(request.id, {
          vote_count: (request.vote_count || 0) + 1
        });
      }
      onVoteToggled?.();
    } catch (err) {
      // ignore
    } finally {
      setVoting(false);
    }
  };

  return (
    <div className="flex gap-4 p-5 bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all">
      {/* Vote button */}
      <button
        onClick={handleVote}
        disabled={!user || voting}
        className={`flex flex-col items-center justify-center w-16 shrink-0 rounded-xl border-2 border-black transition-colors ${
          voted
            ? 'bg-[#12ccf7] text-black'
            : 'bg-white text-black/60 hover:bg-[#12ccf7]/20'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {voted ? <Check className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        <span className="text-lg font-black leading-none mt-1">{request.vote_count || 0}</span>
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h3 className="font-bold text-base text-black">{request.title}</h3>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${status.className}`}>
            {status.label}
          </span>
          {request.category && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-black/40 px-2 py-0.5 rounded-full bg-black/5">
              {CATEGORY_LABELS[request.category] || request.category}
            </span>
          )}
          {request.priority && PRIORITY_CONFIG[request.priority] && (
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[request.priority].className}`}>
              {PRIORITY_CONFIG[request.priority].label}
            </span>
          )}
        </div>
        {request.description && (
          <p className="text-sm text-black/60 leading-relaxed mb-2">{request.description}</p>
        )}
        {request.admin_response && (
          <div className="mt-3 p-3 bg-[#12ccf7]/5 border-l-2 border-[#12ccf7] rounded-r-lg">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0e9fc7] mb-1">Team Response</p>
            <p className="text-sm text-black/70">{request.admin_response}</p>
          </div>
        )}
        <p className="text-xs text-black/40 mt-2">
          {request.author_name || 'Anonymous'} · {new Date(request.created_date).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}