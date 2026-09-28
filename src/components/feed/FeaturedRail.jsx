import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TYPE_META, timeAgo } from "./FeedCards";
import PromotedFeedCard from "./PromotedFeedCard";

/**
 * Compact "Featured" block for the right rail of the logged-in home.
 * Shows the top story as a small card plus a few runner-up picks and a promoted slot.
 */
export default function FeaturedRail({ hero, features, user, onRsvp, rsvpedIds }) {
  const hasHero = !!hero;
  const picks = (features || []).slice(0, 3);
  if (!hasHero && picks.length === 0) return null;

  const meta = TYPE_META[hero?._type] || TYPE_META.post;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span className="text-[10px] font-black tracking-[0.25em] text-black/40">FEATURED</span>
        <div className="flex-1 h-px bg-black/8" />
      </div>

      {hasHero && (
        <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
          {hero._avatar && (
            <img src={hero._avatar} alt="" className="w-full h-32 object-cover" />
          )}
          <div className="p-4">
            <span className="text-[9px] font-black tracking-[0.2em]" style={{ color: meta.accent === "#bffa30" ? "#666" : meta.accent }}>
              {meta.label}
            </span>
            <p className="font-bold text-sm leading-snug mt-1.5">{hero._title}</p>
            {hero._body && <p className="text-xs text-black/45 line-clamp-3 mt-1.5 leading-relaxed">{hero._body}</p>}
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[10px] text-black/30">{timeAgo(hero._date)}</span>
              {hero._link && (
                <Link to={hero._link} className="ml-auto text-[11px] font-semibold text-[#144fd9] hover:underline flex items-center gap-0.5">
                  Read <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
            {hero._type === "event" && (
              <div className="mt-2">
                {rsvpedIds.has(hero.id)
                  ? <span className="text-[11px] text-green-600 font-semibold">✓ Going</span>
                  : <button onClick={() => onRsvp(hero)} className="text-[11px] font-bold px-3 py-1 rounded-full text-white" style={{ background: meta.accent === "#bffa30" ? "#000" : meta.accent }}>RSVP</button>}
              </div>
            )}
          </div>
        </div>
      )}

      {picks.map((item) => {
        const m = TYPE_META[item._type] || TYPE_META.post;
        return (
          <Link
            key={`${item._type}-${item.id}`}
            to={item._link}
            className="block rounded-xl border border-black/8 bg-white p-3 hover:border-black/20 transition-colors"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-black tracking-[0.2em]" style={{ color: m.accent === "#bffa30" ? "#666" : m.accent }}>
                {m.label}
              </span>
              <span className="text-[10px] text-black/25 ml-auto">{timeAgo(item._date)}</span>
            </div>
            <p className="text-xs font-semibold leading-snug line-clamp-2">{item._title}</p>
          </Link>
        );
      })}

      <PromotedFeedCard index={0} />
    </div>
  );
}