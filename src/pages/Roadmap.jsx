import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import FeatureRequestForm from '@/components/roadmap/FeatureRequestForm';
import FeatureRequestCard from '@/components/roadmap/FeatureRequestCard';
import FeatureRequestTable from '@/components/roadmap/FeatureRequestTable';
import { Lightbulb, Loader2, LogIn, LayoutGrid, Table2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'idea', label: 'Ideas' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'planned', label: 'Planned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'declined', label: 'Declined' }
];

export default function Roadmap() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('top');
  const [view, setView] = useState('cards');

  useEffect(() => {
    (async () => {
      try {
        const authed = await base44.auth.isAuthenticated();
        if (authed) {
          const u = await base44.auth.me();
          setUser(u);
        }
      } catch (e) {}
    })();
  }, []);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['featureRequests'],
    queryFn: () => base44.entities.FeatureRequest.list('-created_date', 200),
  });

  const { data: myVotes = [] } = useQuery({
    queryKey: ['myFeatureVotes', user?.email],
    queryFn: () => base44.entities.FeatureVote.filter({ voter_email: user.email }, null, 200),
    enabled: !!user?.email,
  });

  const votedRequestIds = useMemo(
    () => new Set(myVotes.map((v) => v.request_id)),
    [myVotes]
  );

  const filtered = useMemo(() => {
    let list = requests;
    if (statusFilter !== 'all') {
      list = list.filter((r) => r.status === statusFilter);
    }
    if (sortBy === 'top') {
      list = [...list].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
    } else {
      list = [...list].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    }
    return list;
  }, [requests, statusFilter, sortBy]);

  const refresh = () => {
    queryClient.invalidateQueries(['featureRequests']);
    queryClient.invalidateQueries(['myFeatureVotes']);
  };

  const stats = useMemo(() => {
    const counts = { idea: 0, reviewing: 0, planned: 0, in_progress: 0, shipped: 0, declined: 0 };
    requests.forEach((r) => { if (counts[r.status] !== undefined) counts[r.status]++; });
    return counts;
  }, [requests]);

  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Roadmap & Feature Requests" />

      {/* Hero */}
      <section className="bg-black text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6">
            <Lightbulb className="w-4 h-4 text-[#bffa30]" />
            <span className="text-[#bffa30] text-[10px] font-bold tracking-widest uppercase">Community Roadmap</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
            Help Shape GAIN Power
          </h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Submit feature ideas, upvote what matters most, and track what we're building. This is your platform — tell us where to focus.
          </p>
        </div>
      </section>

      {/* Status summary */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { key: 'idea', label: 'Ideas', color: 'text-black/60' },
            { key: 'reviewing', label: 'Reviewing', color: 'text-[#0e9fc7]' },
            { key: 'planned', label: 'Planned', color: 'text-[#7ba000]' },
            { key: 'in_progress', label: 'Building', color: 'text-[#b8008c]' },
            { key: 'shipped', label: 'Shipped', color: 'text-[#008c47]' },
            { key: 'declined', label: 'Declined', color: 'text-red-500' }
          ].map((s) => (
            <div key={s.key} className="bg-white border-2 border-black rounded-xl p-4 text-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <p className={`text-2xl font-black ${s.color}`}>{stats[s.key] || 0}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-black/50">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            {user ? (
              <FeatureRequestForm user={user} onSubmitted={refresh} />
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-black/80 transition-colors"
              >
                <LogIn className="w-4 h-4" /> Log in to submit
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-black/5 rounded-full p-1">
              <button
                onClick={() => setView('cards')}
                className={`p-1.5 rounded-full transition-colors ${view === 'cards' ? 'bg-white shadow-sm' : 'text-black/50'}`}
                title="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView('table')}
                className={`p-1.5 rounded-full transition-colors ${view === 'table' ? 'bg-white shadow-sm' : 'text-black/50'}`}
                title="Table view"
              >
                <Table2 className="w-4 h-4" />
              </button>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUS_FILTERS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px] rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="top">Top Voted</SelectItem>
                <SelectItem value="new">Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-black/30" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-black/10 rounded-2xl">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 text-black/20" />
            <p className="text-black/50 font-medium">No requests yet. Be the first to suggest something!</p>
          </div>
        ) : (
          view === 'table' ? (
            <FeatureRequestTable
              requests={filtered}
              user={user}
              votedIds={votedRequestIds}
              onVoteToggled={refresh}
            />
          ) : (
            <div className="space-y-4">
              {filtered.map((req) => (
                <FeatureRequestCard
                  key={req.id}
                  request={req}
                  user={user}
                  voted={votedRequestIds.has(req.id)}
                  onVoteToggled={refresh}
                />
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}