import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// Chip colour per file type — flat fills from the brand palette, dark labels for contrast.
const CHIP = {
  png: "bg-[#12ccf7]",
  jpg: "bg-[#bffa30]",
  jpeg: "bg-[#bffa30]",
  svg: "bg-[#f8e468]",
  webp: "bg-[#48f1d0]",
  gif: "bg-[#48f1d0]",
  ico: "bg-[#f8e468]",
};

const STATUS_LABEL = {
  ready: "Ready",
  uploading: "",
  done: "Done",
  error: "Failed",
};

export default function MediaQueueRow({ item, onRemove }) {
  const label = item.status === "uploading" ? `${Math.round(item.progress)}%` : STATUS_LABEL[item.status];

  return (
    <li
      className={cn(
        "rounded-lg border-2 bg-white p-2.5",
        item.status === "error" ? "border-red-500 bg-red-50" : "border-black/15",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid h-11 w-9 shrink-0 place-items-center rounded-md border-2 border-black text-[10px] font-bold uppercase",
            CHIP[item.ext] || "bg-black/10",
          )}
        >
          {item.ext}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-black">{item.name}</p>
          <p className="text-xs text-black/45">{item.size}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-black/60 transition-colors hover:bg-black/5 hover:text-black"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2.5 pl-12">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-black/20 bg-black/[0.06]">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500",
              item.status === "error" ? "bg-red-500" : "bg-[#12ccf7]",
            )}
            style={{ width: `${item.progress}%` }}
          />
        </div>
        <span className="w-14 shrink-0 text-right text-xs italic text-black/45">{label}</span>
      </div>
    </li>
  );
}