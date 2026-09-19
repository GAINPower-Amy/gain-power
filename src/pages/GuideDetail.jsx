import React from "react";
import { Link, useParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Tag, BookOpen } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import SaveButton from "../components/shared/SaveButton";
import ContentSocialShare from "../components/shared/ContentSocialShare";
import PollWidget from "../components/resources/PollWidget";
import { sanitizeHtml } from "@/lib/sanitizeHtml";

const CATEGORY_COLORS = {
  hiring: "bg-[#12ccf7]/10 text-[#0a8fb0]",
  strategy: "bg-[#bffa30]/10 text-[#6a8a00]",
  tech: "bg-[#144fd9]/10 text-[#144fd9]",
  creative: "bg-[#eb00b0]/10 text-[#eb00b0]",
  fundraising: "bg-[#48f1d0]/10 text-[#1a9a88]",
  field: "bg-orange-50 text-orange-700",
  research: "bg-purple-50 text-purple-700",
  consulting: "bg-[#ffaffc]/20 text-[#8a008a]",
};

export default function GuideDetail() {
  const { id: paramId } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const id = paramId || urlParams.get("id");

  const { data: guide, isLoading } = useQuery({
    queryKey: ["guide", id],
    queryFn: () => base44.entities.Guide.filter({ slug: id }).then(res => res.length ? res : base44.entities.Guide.filter({ id })),
    select: (data) => data[0],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="space-y-4 animate-pulse">
          <div className="h-4 w-24 bg-black/5 rounded-full" />
          <div className="h-10 w-2/3 bg-black/5 rounded-lg" />
          <div className="h-4 w-full bg-black/5 rounded" />
          <div className="h-4 w-5/6 bg-black/5 rounded" />
        </div>
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-black/40">
        <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">Guide not found.</p>
        <Link to="/DigitalMarketplace" className="mt-4 inline-block text-sm text-[#144fd9] hover:underline">
          ← Back to Resources
        </Link>
      </div>
    );
  }

  const colorClass = CATEGORY_COLORS[guide.category] || "bg-black/5 text-black/60";

  return (
    <div className="bg-white min-h-screen">
      <PageMeta
        title={guide.title}
        description={guide.summary}
        image={guide.share_image || guide.featured_image}
      />
      {/* Back nav */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        <Link
          to="/DigitalMarketplace"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/40 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-3 h-3" /> Back to Resources
        </Link>
      </div>

      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-6 pb-8 border-b border-black/8">
        {guide.category && (
          <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-4 ${colorClass}`}>
            {guide.category}
          </span>
        )}
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
          {guide.title}
        </h1>
        <p className="mt-3 text-base text-black/50 leading-relaxed">{guide.summary}</p>
        <div className="flex flex-wrap items-center gap-4 mt-4">
          {guide.read_time_minutes && (
            <span className="flex items-center gap-1 text-xs text-black/30">
              <Clock className="w-3 h-3" />
              {guide.read_time_minutes} min read
            </span>
          )}
          <SaveButton
            contentType="guide"
            contentId={guide.id}
            title={guide.title}
            image={guide.share_image || guide.featured_image}
            link={createPageUrl("GuideDetail") + `?id=${guide.id}`}
            meta={guide.read_time_minutes ? `${guide.read_time_minutes} min read` : "Guide"}
          />
          <ContentSocialShare 
            title={guide.title} 
            subtitle={guide.summary} 
            image={guide.share_image || guide.featured_image} 
            badgeText={guide.category || "GUIDE"} 
            accentColor="#12ccf7" 
            shareText={`Check out this guide: ${guide.title} on GAIN Power.`} 
            shareUrl={`${window.location.origin}/functions/socialShare?type=guide&id=${guide.id}`} 
            className="rounded-full" 
          />
          {guide.tags?.map((tag) => (
            <span key={tag} className="flex items-center gap-1 text-[10px] font-medium text-black/30 bg-black/5 px-2 py-0.5 rounded-full">
              <Tag className="w-2.5 h-2.5" />{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {guide.featured_image && (
          <img
            src={guide.featured_image}
            alt={guide.title}
            className="w-full rounded-2xl mb-10 object-cover max-h-96 shadow-sm border border-black/5"
          />
        )}
        <div 
          className="rich-text-content"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(guide.body || "") }} 
        />
        
        <div className="mt-8">
          <PollWidget contentType="guide" contentId={guide.id} />
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-black text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#12ccf7] mb-1">Ready to act?</p>
            <p className="font-bold text-lg">Find vendors in the marketplace</p>
            <p className="text-white/40 text-sm mt-1">Browse values-aligned organizations for this service.</p>
          </div>
          <Link
            to={createPageUrl("Directory")}
            className="shrink-0 bg-[#12ccf7] text-black px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#12ccf7]/90 transition-colors"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}