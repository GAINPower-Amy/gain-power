import React, { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ImagePlus, Video, Link2, X, Loader2 } from "lucide-react";

const MAX_ITEMS = 10;
const MAX_FILE_MB = 100;
const FILE_URL_RE = /\.(png|jpe?g|gif|webp|avif|heic|mp4|webm|mov)(\?.*)?$/i;
const EMBED_HOST_RE = /(youtube\.com|youtu\.be|vimeo\.com)/i;

const kindOf = (file) => (file.type.startsWith("video/") ? "video" : "image");
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function MediaUploader({ value = [], onChange }) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const uploadFiles = useCallback(async (files) => {
    setError("");
    const room = MAX_ITEMS - valueRef.current.length;
    if (room <= 0) {
      setError(`You can attach up to ${MAX_ITEMS} photos or videos.`);
      return;
    }
    const start = valueRef.current;
    const chosen = files.slice(0, room);
    if (files.length > chosen.length) {
      setError(`Only the first ${room} of ${files.length} items were added (limit ${MAX_ITEMS}).`);
    }

    const added = [];
    for (const file of chosen) {
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        setError(`${file.name} is larger than ${MAX_FILE_MB} MB. Paste a link to it instead.`);
        continue;
      }
      setBusy((n) => n + 1);
      try {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        added.push({ id: uid(), url: file_url, type: kindOf(file), name: file.name });
      } catch {
        setError(`Couldn't upload ${file.name}. Please try again.`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (added.length) onChange([...start, ...added].slice(0, MAX_ITEMS));
  }, [onChange]);

  const addLink = useCallback((url) => {
    setError("");
    if (valueRef.current.length >= MAX_ITEMS) {
      setError(`You can attach up to ${MAX_ITEMS} photos or videos.`);
      return;
    }
    const type = EMBED_HOST_RE.test(url) || /\.(mp4|webm|mov)(\?.*)?$/i.test(url) ? "video" : "image";
    const name = decodeURIComponent(url.split("/").pop() || url).split("?")[0];
    onChange([...valueRef.current, { id: uid(), url, type, name: name || url }]);
  }, [onChange]);

  // Paste anywhere on the page: files from the clipboard (screenshots, copied images)
  // become uploads; a pasted media link becomes an item. Ordinary text is left alone.
  useEffect(() => {
    const onPaste = (e) => {
      const items = Array.from(e.clipboardData?.items || []);
      const files = items
        .filter((i) => i.kind === "file")
        .map((i) => i.getAsFile())
        .filter((f) => f && (f.type.startsWith("image/") || f.type.startsWith("video/")));
      if (files.length) {
        e.preventDefault();
        uploadFiles(files);
        return;
      }
      const text = (e.clipboardData?.getData("text") || "").trim();
      if (/^https?:\/\/\S+$/i.test(text) && (FILE_URL_RE.test(text) || EMBED_HOST_RE.test(text))) {
        e.preventDefault();
        addLink(text);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [uploadFiles, addLink]);

  const remove = (id) => onChange(value.filter((m) => m.id !== id));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-black/40">
          Photos &amp; Video <span className="normal-case tracking-normal font-normal text-black/40">(optional)</span>
        </label>
        <span className="text-[11px] text-black/35">{value.length}/{MAX_ITEMS}</span>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full border-2 border-dashed border-black/15 hover:border-black/30 rounded-2xl px-5 py-8 text-center transition-colors"
      >
        <div className="flex items-center justify-center gap-2 text-black/60 mb-1">
          <ImagePlus className="w-5 h-5" />
          <span className="text-sm font-semibold">Add photos or videos</span>
        </div>
        <p className="text-xs text-black/40">Choose as many as you like — or just paste (⌘V / Ctrl+V) a screenshot, image, or link.</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          uploadFiles(Array.from(e.target.files || []));
          e.target.value = "";
        }}
      />

      {busy > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-black/50 mt-3">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Uploading {busy} item{busy > 1 ? "s" : ""}…
        </p>
      )}

      {error && <p className="text-xs text-red-600 mt-3">{error}</p>}

      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
          {value.map((m) => (
            <div key={m.id} className="relative group aspect-square rounded-xl overflow-hidden border border-black/10 bg-black/[0.03]">
              {m.type === "image" && !EMBED_HOST_RE.test(m.url) ? (
                <img src={m.url} alt={m.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1 px-2 text-center">
                  {m.type === "video" ? <Video className="w-5 h-5 text-black/50" /> : <Link2 className="w-5 h-5 text-black/50" />}
                  <span className="text-[10px] text-black/50 leading-tight line-clamp-2 break-all">{m.name}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => remove(m.id)}
                aria-label={`Remove ${m.name}`}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}