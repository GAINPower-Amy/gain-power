import React from 'react';
import { Link } from 'react-router-dom';
import { Quote, UserCheck } from 'lucide-react';

const FALLBACK_VOICES = [
  { id: 1, type: "advisor_spotlight", name: "Marcus Torres", role: "Former Campaign Manager, DCCC", quote_or_insight: "The biggest mistake first-time managers make is not hiring a strong finance director immediately.", image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop", cta_label: "Book Office Hours", cta_destination: "/OfficeHours" },
  { id: 2, type: "emerging_leader", name: "Amelia Chen", role: "Field Director, Ohio Victory", quote_or_insight: "Just led a team to 50k doors knocked this weekend! Organizing works when you trust your volunteers.", image_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=1000&auto=format&fit=crop", cta_label: "View Profile", cta_destination: "/People" },
];

export default function FrontPageFeaturedVoices({ voices }) {
  const items = voices?.length > 0 ? voices : FALLBACK_VOICES;

  return (
    <div className="flex flex-col h-full bg-slate-50/50 rounded-2xl p-6 border border-slate-100">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/60">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Network Insights</h2>
        <div className="w-2 h-2 rounded-full bg-indigo-500" />
      </div>
      
      <div className="flex flex-col gap-5">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="bg-white border border-slate-200/60 p-5 rounded-xl relative shadow-sm hover:shadow-md transition-all group">
            <Quote className="absolute top-4 right-4 w-6 h-6 text-slate-100 group-hover:text-indigo-50 transition-colors" />
            <div className="flex items-center gap-3 mb-3 relative z-10">
              <img src={item.image_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"} alt={item.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 leading-tight">{item.name}</h4>
                <p className="text-[11px] font-medium text-slate-500">{item.role}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4 relative z-10 font-medium">
              "{item.quote_or_insight}"
            </p>
            {item.cta_label && (
              <Link to={item.cta_destination || '#'} className="inline-flex w-full items-center justify-center text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200/60 hover:bg-slate-100 hover:text-slate-900 py-2 rounded-lg transition-colors">
                {item.cta_label}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}