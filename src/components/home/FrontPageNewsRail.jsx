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
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-5 pb-2 border-b-[3px] border-slate-900">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight font-serif">What's Happening</h2>
        <Zap className="w-5 h-5 text-red-600 fill-red-600" />
      </div>
      
      <div className="flex flex-col gap-6">
        {items.map(item => (
          <div key={item.id} className="group cursor-pointer pb-6 border-b border-slate-200 last:border-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-red-600 px-2 py-0.5 rounded-sm">{item.category_label}</span>
              {item.timestamp && (
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                  {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                </span>
              )}
            </div>
            <h3 className="text-[15px] font-bold text-slate-800 leading-snug group-hover:text-blue-700 transition-colors font-serif">
              {item.headline}
            </h3>
            {item.cta_label && (
              <Link to={item.cta_destination || '#'} className="inline-flex items-center gap-1 mt-3 text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors border-b border-slate-300 pb-0.5">
                {item.cta_label} <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}