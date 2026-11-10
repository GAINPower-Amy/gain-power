import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";
import WritingPostCard from "@/components/writing/WritingPostCard";

const HEADLINE_FONT = "'Anton', 'Poppins', sans-serif";
const CURSIVE = "'Caveat', cursive";

const PUBLICATIONS = [
  {
    key: "gainpower", type: "substack", name: "GAIN Power",
    url: "https://gainpower.substack.com", accent: "#bffa30",
    description: "Building progressive power — strategy, organizing, and the infrastructure that fuels movements.",
  },
  {
    key: "amypritchard", type: "substack", name: "Amy Pritchard",
    url: "https://amypritchard.substack.com", accent: "#12ccf7",
    description: "Raw, unfiltered writing from the trenches of progressive politics — insider stories, global democracy insights, and intersectional strategy.",
  },
  {
    key: "democracyuniversity", type: "substack", name: "Democracy University",
    url: "https://democracyuniversity.substack.com", accent: "#22b370",
    description: "Training, education, and practical know-how for organizers, candidates, and movement builders.",
  },
  {
    key: "consultantclass", type: "substack", name: "Consultant Class",
    url: "https://consultantclass.substack.com", accent: "#000000",
    description: "For and about political consultants — the craft, the business, and the life behind the campaigns.",
  },
  {
    key: "rootscamp", type: "substack", name: "RootsCamp",
    url: "https://rootscamp.substack.com", accent: "#a754f5",
    description: "The organizing community's gathering place — reflections, debriefs, and lessons from the field.",
  },
  {
    key: "democracyikigai", type: "linkedin", name: "Democracy Ikigai",
    url: "https://www.linkedin.com/newsletters/democracy-ikigai-7393878944023932928/",
    accent: "#0A66C2",
    description: "Purpose-driven writing on finding meaning in the work of democracy — published on LinkedIn.",
  },
];

function SubscribeButton({ url, accent, label }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm font-mono text-[11px] uppercase tracking-widest font-bold text-white hover:opacity-90 transition-opacity"
      style={{ backgroundColor: accent }}
    >
      {label} <ExternalLink className="w-3 h-3" />
    </a>
  );
}

function FeedBlock({ pub, feed, loading }) {
  return (
    <div className="py-10">
      {/* Header */}
      <div className="flex gap-3 mb-6">
        <div className="flex gap-3">
          <div className="w-[2px] flex-shrink-0 self-stretch min-h-[3rem]" style={{ backgroundColor: pub.accent }} />
          <div>
            <h2
              className="font-black uppercase tracking-tight text-black text-3xl md:text-4xl leading-none"
              style={{ fontFamily: HEADLINE_FONT }}
            >
              {pub.name}
            </h2>
            <p className="text-sm md:text-base text-gray-600 mt-2 max-w-2xl leading-relaxed">{pub.description}</p>
          </div>
        </div>
      </div>

      {/* Body */}
      {pub.type === "linkedin" ? (
        <div
          className="rounded-sm border p-6 md:p-8"
          style={{ borderColor: pub.accent + "55", backgroundColor: pub.accent + "0a" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest font-bold mb-2" style={{ color: pub.accent }}>
            LinkedIn Newsletter
          </p>
          <h3 className="font-black text-2xl text-black mb-2">{pub.name}</h3>
          <p className="text-sm text-gray-600 max-w-xl mb-4">{pub.description}</p>
          <SubscribeButton url={pub.url} accent={pub.accent} label="Read on LinkedIn" />
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-sm overflow-hidden">
              <div className="aspect-[4/3] bg-gray-100 animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-2 w-16 bg-gray-100 rounded animate-pulse" />
                <div className="h-3 w-full bg-gray-100 rounded animate-pulse" />
                <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : feed?.items?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {feed.items.slice(0, 4).map((item, i) => (
            <WritingPostCard key={i} item={item} accent={pub.accent} sourceName={pub.name} index={i} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Feed temporarily unavailable.{" "}
          <a href={pub.url} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: pub.accent }}>
            View on Substack
          </a>
        </p>
      )}
    </div>
  );
}

export default function Writing() {
  const { data, isLoading } = useQuery({
    queryKey: ["writing-substack-feeds"],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchSubstackFeed", { limit: 4 });
      return res.data;
    },
    staleTime: 1000 * 60 * 15,
  });

  const feedMap = React.useMemo(() => {
    const map = {};
    (data?.feeds || []).forEach((f) => { if (f.key) map[f.key] = f; });
    return map;
  }, [data]);

  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Writing | GAIN Power" />
      {/* Green top divider */}
      <div className="h-1 w-full bg-[#22b370]" />

      <section className="px-6 md:px-20 py-14 md:py-24">
        <div className="max-w-[1600px] mx-auto">
          {/* Hero */}
          <div className="mb-10 md:mb-16">
            <p className="text-3xl mb-2" style={{ fontFamily: CURSIVE, color: "#22b370" }}>Writing</p>
            <h1
              className="font-black uppercase text-black leading-[0.95] tracking-tight text-5xl md:text-6xl mb-5"
              style={{ fontFamily: HEADLINE_FONT }}
            >
              All the Writing, All in One Place
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl">
              Six Substacks and a LinkedIn newsletter — progressive politics, global democracy, consultant life,
              organizing, and more. Each feed below pulls the latest posts straight from the source.
            </p>
            <Link
              to="/submit-story-idea"
              className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-sm bg-black text-white font-mono text-[11px] uppercase tracking-widest font-bold hover:bg-black/80 transition-colors"
            >
              Pitch a story idea <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Feed blocks */}
          <div className="divide-y divide-gray-100">
            {PUBLICATIONS.map((pub) => (
              <FeedBlock
                key={pub.key}
                pub={pub}
                feed={feedMap[pub.key]}
                loading={isLoading && pub.type === "substack"}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}