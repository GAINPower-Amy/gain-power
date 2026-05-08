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
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
          <UserCheck className="w-4 h-4" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">Network Insights</h2>
      </div>
      
      <div className="flex flex-col gap-4">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="bg-white border border-slate-100 p-5 rounded-2xl relative shadow-sm hover:shadow hover:border-indigo-200 transition-all group">
            <Quote className="absolute top-4 right-4 w-8 h-8 text-indigo-50 transition-colors group-hover:text-indigo-100" />
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <img src={item.image_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"} alt={item.name} className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-200" />
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.name}</h4>
                <p className="text-xs font-medium text-slate-500">{item.role}</p>
              </div>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed mb-4 relative z-10">
              "{item.quote_or_insight}"
            </p>
            {item.cta_label && (
              <Link to={item.cta_destination || '#'} className="inline-flex w-full items-center justify-center text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 py-2 rounded-xl transition-colors">
                {item.cta_label}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}