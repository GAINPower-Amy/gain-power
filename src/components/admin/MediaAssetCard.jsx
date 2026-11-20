import React, { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";

const KIND_LABEL = { logo: "Logo", icon: "Icon", photo: "Photo", other: "Other" };

export default function MediaAssetCard({ asset, onDelete }) {
  const [copied, setCopied] = useState(false);
  const isIcon = asset.kind === "icon";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopied(true);
      toast.success("Permanent URL copied");
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      toast.error("Couldn't copy. Select the link and copy it manually.");
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#131a4a] bg-white">
      <div className="h-6 w-full bg-[#12ccf7]" />
      <div className="flex flex-1 flex-col p-4">
        <div
          className={
            isIcon
              ? "mb-3 grid h-32 place-items-center rounded-lg bg-black p-3"
              : "mb-3 grid h-32 place-items-center rounded-lg bg-black/[0.04] p-3"
          }
        >
          <img src={asset.url} alt={asset.name} className="max-h-full max-w-full object-contain" loading="lazy" />
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-black" title={asset.name}>
              {asset.name}
            </p>
            <p className="text-xs text-black/45">{KIND_LABEL[asset.kind] || "Other"}</p>
          </div>
          <button
            type="button"
            onClick={() => onDelete(asset)}
            aria-label={`Delete ${asset.name}`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-black/45 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-black bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-black transition hover:bg-[#bffa30]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy URL"}
          </button>
          <a
            href={asset.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-3 py-2 text-xs font-semibold text-black/55 underline-offset-2 hover:text-black hover:underline"
          >
            Open
          </a>
        </div>
      </div>
    </div>
  );
}