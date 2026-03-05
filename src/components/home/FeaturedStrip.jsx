import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, Star } from "lucide-react";
import moment from "moment";

function SpotlightCard({ item }) {
  const accent = item.accent_color || "#12ccf7";
  const isExternal = item.cta_url?.startsWith("http");

  return (
    <div
      className="relative flex-shrink-0 w-72 md:w-80 rounded-2xl overflow-hidden group cursor-pointer"
      style={{ minHeight: 220 }}
    >
      {/* Background */}
      {item.image ? (
        <img
          src={item.image}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-black" />
      )}
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

      {/* Content */}
      <div className="relative p-6 flex flex-col justify-end h-full" style={{ minHeight: 220 }}>
        {item.label && (
          <span
            className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-3 w-fit"
            style={{ backgroundColor: accent + "25", color: accent }}
          >
            {item.label}
          </span>
        )}
        <h3 className="text-white font-bold text-base leading-snug mb-2 line-clamp-2">{item.title}</h3>
        {item.description && (
          <p className="text-white/60 text-xs leading-relaxed mb-4 line-clamp-2">{item.description}</p>
        )}
        {item.cta_text && item.cta_url && (
          isExternal ? (
            <a
              href={item.cta_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
              style={{ color: accent }}
            >
              {item.cta_text} <ArrowRight className="w-3 h-3" />
            </a>
          ) : (
            <Link
              to={item.cta_url}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
              style={{ color: accent }}
            >
              {item.cta_text} <ArrowRight className="w-3 h-3" />
            </Link>
          )
        )}
      </div>
    </div>
  );
}

function EventCard({ event }) {
  return (
    <Link
      to={createPageUrl("EventDetail") + `?id=${event.id}`}
      className="relative flex-shrink-0 w-72 md:w-80 rounded-2xl overflow-hidden group bg-black"
      style={{ minHeight: 220 }}
    >
      {event.featured_image ? (
        <img
          src={event.featured_image}
          alt={event.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#eb00b0]/30 to-black" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
      <div className="relative p-6 flex flex-col justify-end h-full" style={{ minHeight: 220 }}>
        <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-3 w-fit bg-[#eb00b0]/20 text-[#eb00b0]">
          <Calendar className="w-2.5 h-2.5 inline mr-1" />
          Event
        </span>
        <p className="text-[#eb00b0] text-xs font-semibold mb-1">
          {moment(event.start_datetime).format("MMM D, YYYY")}
        </p>
        <h3 className="text-white font-bold text-base leading-snug mb-3 line-clamp-2">{event.title}</h3>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#eb00b0]">
          Learn More <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </Link>
  );
}

export default function FeaturedStrip() {
  const scrollRef = useRef(null);

  const { data: spotlights = [] } = useQuery({
    queryKey: ["featured-spotlights"],
    queryFn: () => base44.entities.FeaturedSpotlight.filter({ status: "published" }, "sort_order", 10),
  });

  const { data: events = [] } = useQuery({
    queryKey: ["featured-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published", featured: true }, "start_datetime", 4),
  });

  const scroll = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
    }
  };

  if (spotlights.length === 0 && events.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-16">
      <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Highlights</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Featured</h2>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={() => scroll(-1)}
            className="p-2 rounded-full border border-black/10 hover:bg-black hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll(1)}
            className="p-2 rounded-full border border-black/10 hover:bg-black hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {spotlights.map((s) => (
          <SpotlightCard key={s.id} item={s} />
        ))}
        {events.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
    </section>
  );
}