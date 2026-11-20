import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageMeta from "@/components/shared/PageMeta";
import MediaDropzone from "@/components/admin/MediaDropzone";
import MediaAssetCard from "@/components/admin/MediaAssetCard";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "logo", label: "Logos" },
  { value: "icon", label: "Icons" },
  { value: "photo", label: "Photos" },
  { value: "other", label: "Other" },
];

const FILTERS = [{ value: "all", label: "All" }, ...KINDS];

export default function AdminMediaLibrary() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("logo");
  const [filterKind, setFilterKind] = useState("all");
  const [search, setSearch] = useState("");

  const query = useMemo(() => {
    const q = {};
    if (filterKind !== "all") q.kind = filterKind;
    if (search.trim()) q.name = { $regex: search.trim() };
    return q;
  }, [filterKind, search]);

  const { data, isLoading } = useQuery({
    queryKey: ["media-assets", filterKind, search],
    queryFn: () => base44.entities.MediaAsset.filter(query, { sort: "-created_date", limit: 200 }),
  });
  const assets = data?.items || (Array.isArray(data) ? data : []);

  const uploadFile = async (file, onProgress) => {
    onProgress(35);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    onProgress(80);
    await base44.entities.MediaAsset.create({
      name: file.name.replace(/\.[^.]+$/, ""),
      url: file_url,
      kind,
      file_name: file.name,
      mime_type: file.type,
      bytes: file.size,
    });
    onProgress(100);
  };

  const afterUpload = async (count) => {
    await queryClient.invalidateQueries({ queryKey: ["media-assets"] });
    if (count) toast.success(`${count} file${count === 1 ? "" : "s"} added to the library`);
    if (count) toast.message("Stored publicly, so any site can use the links.");
  };

  const deleteAsset = async (asset) => {
    const ok = window.confirm(
      `Remove “${asset.name}” from the library?\n\nThe file itself stays online at its current link, so anything already using it keeps working.`,
    );
    if (!ok) return;
    await base44.entities.MediaAsset.delete(asset.id);
    await queryClient.invalidateQueries({ queryKey: ["media-assets"] });
    toast.success("Removed from the library");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageMeta title="Media Library" />

      <header className="mb-8">
        <h1 className="font-display text-3xl uppercase tracking-tight text-black sm:text-4xl">
          Media Library
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-black/60">
          Logos, icons and images hosted here for good. Every file gets a permanent public link you
          can paste into any adjacent site, deck or email.
        </p>
      </header>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-black/45">Upload as</span>
          {KINDS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setKind(option.value)}
              className={cn(
                "rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors",
                kind === option.value
                  ? "border-black bg-black text-white"
                  : "border-black/20 bg-white text-black/60 hover:border-black/50 hover:text-black",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <MediaDropzone onUploadFile={uploadFile} onComplete={afterUpload} />
      </div>

      <div className="mb-5 flex flex-col gap-3 border-t-2 border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilterKind(option.value)}
              className={cn(
                "rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors",
                filterKind === option.value
                  ? "border-black bg-[#12ccf7] text-black"
                  : "border-black/20 bg-white text-black/60 hover:border-black/50 hover:text-black",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name"
            className="h-10 w-full rounded-full border-2 border-black/20 bg-white pl-9 pr-4 text-sm text-black outline-none transition-colors placeholder:text-black/40 focus:border-black"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-black/40" />
        </div>
      ) : assets.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-black/15 py-16 text-center text-sm italic text-black/45">
          Nothing here yet. Add your first files above.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <MediaAssetCard key={asset.id} asset={asset} onDelete={deleteAsset} />
          ))}
        </div>
      )}
    </div>
  );
}