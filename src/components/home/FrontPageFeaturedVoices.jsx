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
      <div className="flex items-center justify-between mb-5 pb-2 border-b-[3px] border-slate-900">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight font-serif">Featured Voices</h2>
        <UserCheck className="w-5 h-5 text-blue-700" />
      </div>
      
      <div className="flex flex-col gap-6">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="bg-white border border-slate-200 p-6 rounded-2xl relative shadow-sm hover:shadow-md transition-shadow">
            <Quote className="absolute top-4 right-4 w-10 h-10 text-slate-100" />
            <div className="flex items-center gap-3 mb-5">
              <img src={item.image_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"} alt={item.name} className="w-12 h-12 rounded-full object-cover shadow-sm border border-slate-200" />
              <div>
                <h4 className="text-[15px] font-bold text-slate-900">{item.name}</h4>
                <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">{item.role}</p>
              </div>
            </div>
            <p className="text-[15px] text-slate-700 italic font-serif leading-relaxed mb-5 relative z-10">
              "{item.quote_or_insight}"
            </p>
            {item.cta_label && (
              <Link to={item.cta_destination || '#'} className="block text-center text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 hover:border-slate-400 py-2.5 rounded-lg transition-colors uppercase tracking-wider">
                {item.cta_label}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}