import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { createPageUrl } from "@/utils";
import MemberAvatar from "@/components/feed/MemberAvatar";

// Cards carry only a photo that belongs to the record itself. There is no
// stock or generated photo fallback: a record without its own image gets a
// solid black plate, so the same borrowed picture never repeats down the feed.

export const TYPE_META = {
  job: { label: "HIRING", accent: "#12ccf7" },
  event: { label: "EVENT", accent: "#000000" },
  post: { label: "COMMUNITY", accent: "#bffa30" },
  org_post: { label: "DISPATCH", accent: "#48f1d0" },
  member: { label: "NEW VOICE", accent: "#000000" },
  newsletter: { label: "NEWSLETTER", accent: "#ff6719" },
};

export function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// An event reads as the day it happens. The day its record was created says
// nothing about that, and every event added in one batch used to show the
// same date no matter when each one actually takes place.
export function feedDate(item) {
  if (item._type === "event" && item.start_time) {
    const when = new Date(item.start_time);
    const thisYear = when.getFullYear() === new Date().getFullYear();
    return when.toLocaleDateString(
      "en-US",
      thisYear ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" }
    );
  }
  return timeAgo(item._date);
}

// Hero / Feature card
export function HeroCard({ item, user, onRsvp, rsvpedIds }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  return (
    <div className="relative rounded-3xl overflow-hidden border border-black/10 group cursor-pointer mb-2">
      {item._avatar ? (
        <div className="relative h-72 sm:h-96">
          <img src={item._avatar} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute inset-0 p-7 flex flex-col justify-end">
            <span className="text-[10px] font-black tracking-[0.2em] mb-3" style={{ color: meta.accent }}>
              {meta.label}
            </span>
            {item._boosted && (
              <span className="self-start text-[9px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full bg-[#12ccf7] text-black mb-3">Boosted</span>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-3 max-w-xl">{item._title}</h2>
            {item._body && <p className="text-white/70 text-sm leading-relaxed line-clamp-2 max-w-lg mb-4">{item._body}</p>}
            <div className="flex items-center gap-3">
              {item._org && <span className="text-white/50 text-xs">{item._org}</span>}
              <span className="text-white/30 text-xs">{timeAgo(item._date)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 sm:p-10" style={{ background: `linear-gradient(135deg, ${meta.accent}15, #fff)` }}>
          <span className="text-[10px] font-black tracking-[0.2em] mb-4 block" style={{ color: meta.accent }}>{meta.label}</span>
          {item._boosted && (
            <span className="inline-block text-[9px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full bg-[#12ccf7] text-black mb-3">Boosted</span>
          )}
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-3 max-w-xl">{item._title}</h2>
          {item._body && <p className="text-black/50 text-sm leading-relaxed line-clamp-3 max-w-lg mb-4">{item._body}</p>}
          <div className="flex items-center gap-3">
            {item._org && <span className="text-black/40 text-xs">{item._org}</span>}
            <span className="text-black/30 text-xs">{timeAgo(item._date)}</span>
          </div>
        </div>
      )}

      {/* CTA strip */}
      <div className="border-t border-white/10 bg-black/5 backdrop-blur-sm flex items-center justify-between px-6 py-3">
        <span className="text-xs text-black/40">
          {item._type === "event" && item.start_time && (
            <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" />{new Date(item.start_time).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          )}
          {item._type === "job" && item.location && (
            <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{item.location}</span>
          )}
        </span>
        <div className="flex gap-2">
          {item._type === "event" && (
            rsvpedIds.has(item.id)
              ? <span className="text-xs text-green-600 font-semibold">✓ Going</span>
              : <button onClick={() => onRsvp(item)} className="text-xs font-bold px-4 py-1.5 rounded-full text-white" style={{ background: meta.accent === "#bffa30" ? "#000" : meta.accent }}>RSVP →</button>
          )}
          {item._link && (
            <Link to={item._link}>
              <button className="text-xs font-bold text-black/50 hover:text-black flex items-center gap-1">Read <ArrowRight className="w-3 h-3" /></button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// Compact bite-size card
export function BiteCard({ item, user, onRsvp, rsvpedIds }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  // Newsletter cards point at Substack, so an external item opens in a new tab
  // instead of routing through the app's router.
  const Wrapper = item._link ? (item._external ? "a" : Link) : "div";
  const wrapperProps = item._link
    ? item._external
      ? { href: item._link, target: "_blank", rel: "noopener noreferrer" }
      : { to: item._link }
    : {};
  return (
    <Wrapper
      {...wrapperProps}
      className="border border-black/8 rounded-2xl p-5 hover:border-black/25 transition-all bg-white flex flex-col h-full"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[9px] font-black tracking-[0.2em]" style={{ color: meta.accent === "#bffa30" ? "#666" : meta.accent }}>
          {meta.label}
        </span>
        {item._boosted && (
          <span className="text-[9px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full bg-[#12ccf7] text-black">Boosted</span>
        )}
        <span className="text-[10px] text-black/25 ml-auto shrink-0">{timeAgo(item._date)}</span>
      </div>

      {item._type === "member" ? (
        <MemberAvatar name={item.full_name} headshot={item._avatar} accent={meta.accent} />
      ) : (
        <div className="w-full aspect-[16/10] rounded-xl mb-3 overflow-hidden bg-black">
          {item._avatar && (
            <img src={item._avatar} alt="" className="w-full h-full object-cover object-center" />
          )}
        </div>
      )}

      <p className="font-bold text-sm leading-snug mb-1.5 flex-1">{item._title}</p>
      {item._org && <p className="text-[11px] text-black/35 mb-2">{item._org}</p>}
      {item._body && <p className="text-xs text-black/45 line-clamp-2 leading-relaxed mb-3">{item._body}</p>}

      {item._type === "event" && item.start_time && (
        <p className="text-[10px] text-black/35 flex items-center gap-1 mb-3">
          <Clock className="w-3 h-3" />
          {new Date(item.start_time).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
        </p>
      )}
      {item._type === "job" && item.location && (
        <p className="text-[10px] text-black/35 flex items-center gap-1 mb-3"><MapPin className="w-3 h-3" />{item.location}</p>
      )}

      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-black/5">
        {item._type === "event" && (
          rsvpedIds.has(item.id)
            ? <span className="text-[11px] text-green-600 font-semibold">✓ Going</span>
            : <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRsvp(item); }}
                className="text-[11px] font-bold px-3 py-1 rounded-full text-white"
                style={{ background: meta.accent === "#bffa30" ? "#000" : meta.accent }}
              >RSVP</button>
        )}
        {item._link && (
          <span className="text-[11px] font-semibold text-black/40 flex items-center gap-0.5 ml-auto">
            Read more <ArrowRight className="w-3 h-3" />
          </span>
        )}
      </div>
    </Wrapper>
  );
}

// Inline ticker / quick bite (modernized)
export function TickerItem({ item }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  const accent = meta.accent;
  const isLime = accent === "#bffa30";
  const Wrapper = item._link ? (item._external ? "a" : Link) : "div";
  const wrapperProps = item._link
    ? item._external
      ? { href: item._link, target: "_blank", rel: "noopener noreferrer" }
      : { to: item._link }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className="relative block px-4 sm:px-5 py-3 border-b border-black/[0.06] last:border-0 transition-colors hover:bg-black/[0.025] group"
    >
      <span
        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: accent }}
      />
      <div className="flex items-center gap-3">
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black tracking-[0.12em] uppercase shrink-0"
          style={{ color: isLime ? "#5a6b00" : accent, background: `${accent}1F` }}
        >
          {meta.label}
        </span>
        {item._boosted && (
          <span className="text-[9px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full bg-[#12ccf7] text-black shrink-0">Boosted</span>
        )}
        <p className="text-sm font-semibold text-black/90 flex-1 truncate">{item._title}</p>
        <span className="text-[10px] text-black/30 shrink-0 hidden sm:block">{feedDate(item)}</span>
        {item._link && (
          <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-black/70 group-hover:translate-x-0.5 transition-all shrink-0" />
        )}
      </div>
      {item._org && (
        <p className="text-[11px] text-black/40 mt-1 pl-[1px] truncate">{item._org}</p>
      )}
    </Wrapper>
  );
}