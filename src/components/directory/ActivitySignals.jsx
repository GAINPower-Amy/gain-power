import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Eye, MousePointerClick, Briefcase, TrendingUp } from 'lucide-react';

export default function ActivitySignals({ orgId, variant = 'compact' }) {
  const [signals, setSignals] = useState(null);

  useEffect(() => {
    if (!orgId) return;
    (async () => {
      try {
        const res = await base44.functions.invoke('getActivitySignals', {});
        setSignals(res.data?.signals?.[orgId] || null);
      } catch (e) {
        // silent
      }
    })();
  }, [orgId]);

  if (!signals || (!signals.has_recent_views && !signals.is_hiring)) return null;

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-3 text-[10px] font-medium text-black/40">
        {signals.views_today > 0 && (
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {signals.views_today} view{signals.views_today !== 1 ? 's' : ''} today
          </span>
        )}
        {signals.website_clicks_today > 0 && (
          <span className="flex items-center gap-1">
            <MousePointerClick className="w-3 h-3" />
            {signals.website_clicks_today} click{signals.website_clicks_today !== 1 ? 's' : ''}
          </span>
        )}
        {signals.is_hiring && (
          <span className="flex items-center gap-1 text-green-600">
            <Briefcase className="w-3 h-3" />
            Hiring
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {signals.views_today > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full font-medium">
          <Eye className="w-3 h-3" />
          {signals.views_today} view{signals.views_today !== 1 ? 's' : ''} today
        </span>
      )}
      {signals.website_clicks_today > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 rounded-full font-medium">
          <MousePointerClick className="w-3 h-3" />
          {signals.website_clicks_today} click{signals.website_clicks_today !== 1 ? 's' : ''}
        </span>
      )}
      {signals.is_hiring && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full font-medium">
          <Briefcase className="w-3 h-3" />
          {signals.active_jobs || ''} job{signals.active_jobs !== 1 ? 's' : ''} open
        </span>
      )}
      {(signals.views_today > 5 || signals.website_clicks_today > 1) && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-full font-medium">
          <TrendingUp className="w-3 h-3" />
          Popular today
        </span>
      )}
    </div>
  );
}