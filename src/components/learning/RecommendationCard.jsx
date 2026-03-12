import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Calendar, BookOpen, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RecommendationCard({ item, type }) {
  const isEvent = type === "event";

  return (
    <Link
      to={
        isEvent
          ? createPageUrl("EventDetail") + `?id=${item.id}`
          : createPageUrl("Resources")
      }
      className="group border border-black/10 rounded-lg overflow-hidden hover:border-[#12ccf7]/40 transition-all hover:shadow-lg"
    >
      {(item.featured_image || item.share_image) && (
        <div className="h-32 overflow-hidden bg-black/5">
          <img
            src={item.featured_image || item.share_image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          {isEvent ? (
            <Calendar className="w-4 h-4 text-[#12ccf7]" />
          ) : (
            <BookOpen className="w-4 h-4 text-[#bffa30]" />
          )}
          <span className="text-xs font-bold uppercase text-black/50">
            {isEvent ? "Event" : "Training"}
          </span>
        </div>
        <h3 className="font-bold text-black line-clamp-2 mb-2 group-hover:text-[#12ccf7] transition-colors">
          {item.title}
        </h3>
        {isEvent && item.start_datetime && (
          <p className="text-xs text-black/50 mb-3">
            {new Date(item.start_datetime).toLocaleDateString()}
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 text-[#12ccf7] hover:text-[#12ccf7]/80 p-0"
        >
          Learn More <ArrowRight className="w-3 h-3" />
        </Button>
      </div>
    </Link>
  );
}