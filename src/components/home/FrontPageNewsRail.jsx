import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ArrowRight, Zap } from 'lucide-react';

const FALLBACK_BRIEFS = [
  { id: 1, category_label: "New Advisor", headline: "Sarah Jenkins, Digital Director at DSCC, is now offering office hours.", timestamp: new Date().toISOString(), cta_label: "Book Session", cta_destination: "/OfficeHours" },
  { id: 2, category_label: "Deadline", headline: "The Arena Academy applications close this Friday at midnight.", timestamp: new Date(Date.now() - 3600000).toISOString(), cta_label: "Apply Now", cta_destination: "/LearningDashboard" },
  { id: 3, category_label: "Job Alert", headline: "Data Director roles are surging this week in battleground states.", timestamp: new Date(Date.now() - 7200000).toISOString(), cta_label: "View Jobs", cta_destination: "/Jobs" },
  { id: 4, category_label: "Trending", headline: "New toolkit on 'De-escalation at the Doors' published by FieldFirst.", timestamp: new Date(Date.now() - 86400000).toISOString(), cta_label: "Read Guide", cta_destination: "/Resources" },
];

export default function FrontPageNewsRail({ briefs }) {
  const items = briefs?.length > 0 ? briefs : FALLBACK_BRIEFS;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">The Briefing</h2>
        </div>
      </div>
      
      <div className="flex flex-col gap-5">
        {items.map(item => (
          <div key={item.id} className="group cursor-pointer pb-5 border-b border-slate-100 last:border-0 last:pb-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded uppercase tracking-wider">{item.category_label}</span>
              {item.timestamp && (
                <span className="text-[10px] font-medium text-slate-400">
                  {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors">
              {item.headline}
            </h3>
            {item.cta_label && (
              <Link to={item.cta_destination || '#'} className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-slate-500 group-hover:text-blue-600 transition-colors">
                {item.cta_label} <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}