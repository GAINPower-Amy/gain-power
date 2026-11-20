import React, { useRef, useState } from "react";
import { AlertCircle, HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import MediaQueueRow from "./MediaQueueRow";

const ACCEPT = ["png", "jpg", "jpeg", "svg", "webp", "gif", "ico"];
const MAX_BYTES = 5 * 1024 * 1024;
let seq = 0;

const extOf = (name) => (name.split(".").pop() || "").toLowerCase();
const fmtSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)}MB`
    : `${Math.max(1, Math.round(bytes / 1024))}KB`;

export default function MediaDropzone({ onUploadFile, onComplete }) {
  const [queue, setQueue] = useState([]);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState(false);
  const inputRef = useRef(null);

  const ready = queue.filter((item) => item.status === "ready");

  const addFiles = (fileList) => {
    setError("");
    const next = [];
    Array.from(fileList).forEach((file) => {
      const ext = extOf(file.name);
      if (!ACCEPT.includes(ext)) {
        setError(`${file.name}: only PNG, JPG, SVG, WEBP, GIF or ICO files.`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(`${file.name}: ${fmtSize(file.size)} is over the 5MB limit.`);
        return;
      }
      next.push({
        id: `f${++seq}`,
        file,
        name: file.name,
        ext,
        size: fmtSize(file.size),
        status: "ready",
        progress: 0,
      });
    });
    if (next.length) setQueue((current) => [...current, ...next]);
  };

  const remove = (id) => setQueue((current) => current.filter((row) => row.id !== id));

  const uploadAll = async () => {
    if (!ready.length || busy) return;
    setBusy(true);
    let done = 0;
    for (const item of ready) {
      const patch = (data) =>
        setQueue((current) => current.map((row) => (row.id === item.id ? { ...row, ...data } : row)));
      patch({ status: "uploading", progress: 20 });
      try {
        await onUploadFile(item.file, (pct) => patch({ progress: pct }));
        patch({ status: "done", progress: 100 });
        done += 1;
      } catch (e) {
        patch({ status: "error", progress: 100 });
      }
    }
    setBusy(false);
    onComplete(done);
  };

  const cancel = () => {
    setQueue([]);
    setError("");
  };

  return (
    <div className="rounded-2xl border-2 border-black bg-white p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl uppercase tracking-wide text-black">Add files</h2>
        <span className="rounded-full border-2 border-black bg-[#bffa30] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
          Public links
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Drag files here, or choose files to upload"
        onClick={(e) => {
          if (!e.target.closest("[data-browse]")) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12ccf7]",
          drag
            ? "border-black bg-[#12ccf7]/15"
            : "border-black/25 bg-black/[0.02] hover:border-black/45 hover:bg-[#12ccf7]/5",
        )}
      >
        <div className="relative h-[74px] w-24" aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 -ml-[26px] -mt-[32px] h-16 w-[52px] rounded-md border-2 border-black bg-[#48f1d0] transition-transform duration-300 -translate-x-[9px] -rotate-[7deg] group-hover:-translate-x-[26px] group-hover:-rotate-[20deg]" />
          <span className="absolute left-1/2 top-1/2 -ml-[26px] -mt-[32px] h-16 w-[52px] rounded-md border-2 border-black bg-[#12ccf7] transition-transform duration-300 rotate-[2deg] group-hover:-translate-y-2 group-hover:rotate-0" />
          <span className="absolute left-1/2 top-1/2 -ml-[26px] -mt-[32px] h-16 w-[52px] rounded-md border-2 border-black bg-[#bffa30] transition-transform duration-300 translate-x-[9px] rotate-[9deg] group-hover:translate-x-[26px] group-hover:rotate-[20deg]" />
        </div>

        <p className="text-sm font-semibold text-black">
          Drag and drop or{" "}
          <button
            type="button"
            data-browse
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="italic underline underline-offset-2 decoration-2 hover:text-[#0f9ec0]"
          >
            choose files
          </button>{" "}
          to upload.
        </p>
        <p className="text-xs text-black/55">PNG, JPG, SVG, WEBP, GIF or ICO · up to 5MB each</p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.svg,.webp,.gif,.ico,image/*"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
          tabIndex={-1}
        />
      </div>

      {error && (
        <div role="alert" className="mt-3 flex items-start gap-2 rounded-lg border-2 border-red-500 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {queue.length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {queue.map((item) => (
            <MediaQueueRow key={item.id} item={item} onRemove={remove} />
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <button
            type="button"
            onClick={() => setHelp((v) => !v)}
            aria-label="Upload help"
            aria-expanded={help}
            className="grid h-9 w-9 place-items-center rounded-full border-2 border-black bg-white text-black transition hover:bg-[#12ccf7]/10"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          {help && (
            <div className="absolute bottom-full left-0 z-10 mb-3 w-60 rounded-lg border-2 border-black bg-white p-3 text-xs leading-relaxed text-black/70">
              Files upload to permanent public storage: anyone with the link can open them. Every
              upload becomes a library entry with a link you can paste into any of your sites.
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={cancel}
            disabled={!queue.length || busy}
            className="rounded-full border-2 border-black bg-white px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-black transition hover:bg-black/5 disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={uploadAll}
            disabled={!ready.length || busy}
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-black bg-black px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-black/85 disabled:opacity-40"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {ready.length === 1 ? "Upload file" : `Upload all${ready.length ? ` (${ready.length})` : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}