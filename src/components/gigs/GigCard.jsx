import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Briefcase, Rocket } from 'lucide-react';

export const CATEGORY_LABELS = {
  graphic_design: 'Graphic Design',
  copywriting: 'Copywriting',
  video_editing: 'Video Editing',
  data_analytics: 'Data & Analytics',
  web_development: 'Web Development',
  social_media: 'Social Media',
  research: 'Research & Opposition',
  digital_ads: 'Digital Ads',
  fundraising: 'Fundraising',
  translation: 'Translation',
};

export const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

export function getCategoryLabel(slug) {
  if (!slug) return '';
  return CATEGORY_LABELS[slug] || slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getMinPrice(gig) {
  if (!gig.packages?.length) return 0;
  return Math.min(...gig.packages.map(p => p.price || 0));
}

export default function GigCard({ gig, categoryLabel }) {
  const minPrice = getMinPrice(gig);
  const image = gig.gallery_images?.[0];
  const isBoosted = gig.boosted_until && new Date(gig.boosted_until) > new Date();

  return (
    <Link to={`/gig/${gig.slug || gig.id}`} className="group block">
      <div className="bg-white rounded-xl border border-black/10 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5">
        <div className="aspect-video bg-slate-100 relative overflow-hidden">
          {image ? (
            <img src={image} alt={gig.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <Briefcase className="w-10 h-10" />
            </div>
          )}
          {isBoosted && (
            <span className="absolute top-2 left-2 bg-[#bffa30] text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Rocket className="w-2.5 h-2.5" /> Boosted
            </span>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            {gig.seller_headshot ? (
              <img src={gig.seller_headshot} alt={gig.seller_name} className="w-5 h-5 rounded-full object-cover" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-slate-200" />
            )}
            <span className="text-xs text-black/60 font-medium truncate">{gig.seller_name}</span>
          </div>
          <h3 className="font-semibold text-sm text-black line-clamp-2 mb-2 group-hover:text-[#144fd9] transition-colors min-h-[2.5rem]">
            {gig.title}
          </h3>
          <div className="flex items-center gap-1 mb-3">
            <Star className={`w-3.5 h-3.5 ${gig.rating_avg ? 'fill-[#bffa30] text-[#bffa30]' : 'text-slate-300'}`} />
            <span className="text-xs font-bold text-black">
              {gig.rating_avg ? gig.rating_avg.toFixed(1) : 'New'}
            </span>
            <span className="text-xs text-black/40">({gig.order_count || 0})</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-black/5">
            <span className="text-[10px] text-black/40 uppercase tracking-wider font-semibold">
              {categoryLabel || getCategoryLabel(gig.category)}
            </span>
            <span className="text-xs text-black/50">
              From <span className="font-bold text-black text-base">${minPrice}</span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}