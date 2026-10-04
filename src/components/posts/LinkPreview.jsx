import { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";

const URL_RE = /https?:\/\/[^\s<>"'\])]+/g;

export default function LinkPreview({ body }) {
  const urls = useMemo(() => {
    if (!body) return [];
    const matches = body.match(URL_RE);
    // Strip trailing punctuation that isn't part of the URL
    const cleaned = (matches || []).map((u) => u.replace(/[.,;:!?)]+$/, ""));
    return [...new Set(cleaned)].slice(0, 3);
  }, [body]);

  if (!urls.length) return null;

  return (
    <div className="mt-6 space-y-3">
      {urls.map((url) => (
        <PreviewCard key={url} url={url} />
      ))}
    </div>
  );
}

function PreviewCard({ url }) {
  const { data: meta, isLoading } = useQuery({
    queryKey: ["unfurl", url],
    queryFn: async () => {
      const res = await base44.functions.invoke("unfurlLink", { url });
      return res;
    },
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="border border-black/10 rounded-xl overflow-hidden animate-pulse">
        <div className="flex">
          <div className="w-32 h-32 shrink-0 bg-black/5" />
          <div className="flex-1 p-3 space-y-2">
            <div className="h-3 bg-black/5 rounded w-1/3" />
            <div className="h-4 bg-black/5 rounded w-2/3" />
            <div className="h-3 bg-black/5 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!meta || meta.error || (!meta.title && !meta.image)) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-black/10 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-sm transition-all group"
    >
      <div className="flex flex-col sm:flex-row">
        {meta.image && (
          <div className="w-full sm:w-40 h-32 sm:h-auto shrink-0 bg-black/5 overflow-hidden">
            <img
              src={meta.image}
              alt={meta.title || ""}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.parentElement.style.display = "none"; }}
            />
          </div>
        )}
        <div className="flex-1 min-w-0 p-3.5">
          <div className="flex items-center gap-1 text-xs text-black/40 mb-1">
            <span className="truncate">{meta.site_name}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </div>
          {meta.title && <p className="text-sm font-semibold text-black line-clamp-2 leading-snug">{meta.title}</p>}
          {meta.description && <p className="text-xs text-black/50 line-clamp-2 mt-1.5">{meta.description}</p>}
        </div>
      </div>
    </a>
  );
}