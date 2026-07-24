import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ChevronUp, Check, Loader2 } from 'lucide-react';

const STATUS_CONFIG = {
  idea: { label: 'Idea', className: 'bg-black/5 text-black/60' },
  reviewing: { label: 'Reviewing', className: 'bg-[#12ccf7]/20 text-[#0e9fc7]' },
  planned: { label: 'Planned', className: 'bg-[#bffa30]/30 text-[#7ba000]' },
  in_progress: { label: 'In Progress', className: 'bg-[#eb00b0]/15 text-[#b8008c]' },
  shipped: { label: 'Shipped', className: 'bg-[#00bf63]/20 text-[#008c47]' },
  declined: { label: 'Declined', className: 'bg-red-100 text-red-600' }
};

const PRIORITY_CONFIG = {
  low: { label: 'Low', className: 'bg-black/5 text-black/50' },
  medium: { label: 'Medium', className: 'bg-blue-100 text-blue-600' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-600' },
  urgent: { label: 'Urgent', className: 'bg-red-100 text-red-600' }
};

const CATEGORY_LABELS = {
  jobs: 'Jobs',
  directories: 'Directories',
  community: 'Community',
  learning: 'Learning',
  events: 'Events',
  mpx: 'MPX',
  profile: 'Profiles',
  messaging: 'Messaging',
  other: 'Other'
};

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, c]) => ({ value, label: c.label }));
const PRIORITY_OPTIONS = Object.entries(PRIORITY_CONFIG).map(([value, c]) => ({ value, label: c.label }));

function Badge({ config }) {
  if (!config) return null;
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap ${config.className}`}>
      {config.label}
    </span>
  );
}

function InlineSelect({ value, options, disabled, onChange }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const current = options.find((o) => o.value === value);

  const handleSelect = async (val) => {
    setOpen(false);
    if (val === value) return;
    setSaving(true);
    try { await onChange(val); } finally { setSaving(false); }
  };

  if (disabled) {
    return <Badge config={STATUS_CONFIG[value] || PRIORITY_CONFIG[value]} />;
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        disabled={saving}
        className="inline-flex items-center gap-1 hover:opacity-70 transition-opacity disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Badge config={STATUS_CONFIG[value] || PRIORITY_CONFIG[value]} />}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 top-full left-0 mt-1 bg-white border border-black/10 rounded-lg shadow-lg py-1 min-w-[120px]">
            {options.map((o) => (
              <button
                key={o.value}
                onClick={() => handleSelect(o.value)}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-black/5"
              >
                <Badge config={STATUS_CONFIG[o.value] || PRIORITY_CONFIG[o.value]} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function FeatureRequestTable({ requests, user, votedIds, onVoteToggled }) {
  const isAdmin = user?.role === 'admin';

  const handleVote = async (req) => {
    if (!user) return;
    try {
      if (votedIds.has(req.id)) {
        const myVotes = await base44.entities.FeatureVote.filter({ request_id: req.id, voter_email: user.email });
        if (myVotes[0]) await base44.entities.FeatureVote.delete(myVotes[0].id);
        await base44.entities.FeatureRequest.update(req.id, { vote_count: Math.max(0, (req.vote_count || 0) - 1) });
      } else {
        await base44.entities.FeatureVote.create({ request_id: req.id, voter_email: user.email, voter_name: user.full_name || user.email });
        await base44.entities.FeatureRequest.update(req.id, { vote_count: (req.vote_count || 0) + 1 });
      }
      onVoteToggled?.();
    } catch (e) {}
  };

  const updateField = async (id, field, value) => {
    await base44.entities.FeatureRequest.update(id, { [field]: value });
    onVoteToggled?.();
  };

  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed border-black/10 rounded-2xl">
        <p className="text-black/50 font-medium">No requests match your filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-black text-white">
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Votes</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Title</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Category</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Status</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Priority</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px] hidden md:table-cell">Author</th>
            <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-[10px] hidden lg:table-cell">Date</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req, i) => {
            const isVoted = votedIds.has(req.id);
            return (
              <tr key={req.id} className={i % 2 === 0 ? 'bg-white' : 'bg-black/[0.02]'}>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleVote(req)}
                    disabled={!user}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border border-black/10 transition-colors disabled:opacity-40 ${
                      isVoted ? 'bg-[#12ccf7] text-black' : 'bg-white text-black/60 hover:bg-[#12ccf7]/20'
                    }`}
                  >
                    {isVoted ? <Check className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
                    <span className="font-black">{req.vote_count || 0}</span>
                  </button>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <p className="font-semibold text-black truncate">{req.title}</p>
                  {req.description && (
                    <p className="text-xs text-black/40 truncate mt-0.5">{req.description}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-black/40 px-2 py-0.5 rounded-full bg-black/5 whitespace-nowrap">
                    {CATEGORY_LABELS[req.category] || req.category}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <InlineSelect
                    value={req.status || 'idea'}
                    options={STATUS_OPTIONS}
                    disabled={!isAdmin}
                    onChange={(val) => updateField(req.id, 'status', val)}
                  />
                </td>
                <td className="px-4 py-3">
                  <InlineSelect
                    value={req.priority || 'medium'}
                    options={PRIORITY_OPTIONS}
                    disabled={!isAdmin}
                    onChange={(val) => updateField(req.id, 'priority', val)}
                  />
                </td>
                <td className="px-4 py-3 text-xs text-black/50 hidden md:table-cell">{req.author_name || '—'}</td>
                <td className="px-4 py-3 text-xs text-black/50 hidden lg:table-cell">
                  {req.created_date ? new Date(req.created_date).toLocaleDateString() : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}