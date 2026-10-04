import React, { useRef, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, Loader2, Trash2, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

// Module-level paste registry: a pasted image uploads to the most recently
// focused ImageUploadField on the page (or the only one), even when the
// browser's focus is not inside the field itself. Shared across every mounted
// instance so paste works on any form using this control.
const PASTE_FIELDS = new Set();
let PASTE_ACTIVE = null;
let PASTE_GLOBAL_ATTACHED = false;
const globalPasteHandler = (e) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  const hasImage = Array.from(items).some((i) => i.type.startsWith("image/"));
  if (!hasImage) return;
  const el = document.activeElement;
  const tag = el?.tagName;
  // Never hijack pastes that target a text field — those carry text, not images.
  if (tag === "INPUT" || tag === "TEXTAREA" || el?.isContentEditable) return;
  const target = PASTE_ACTIVE || (PASTE_FIELDS.size === 1 ? [...PASTE_FIELDS][0] : null);
  if (!target) return;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        target(file);
        return;
      }
    }
  }
};
const ensurePasteListener = () => {
  if (PASTE_GLOBAL_ATTACHED) return;
  PASTE_GLOBAL_ATTACHED = true;
  window.addEventListener("paste", globalPasteHandler);
};

/**
 * Drop-in image upload control with live preview, replace, and remove.
 *
 * Props:
 *  - label: string
 *  - value: current image URL (or "")
 *  - onChange: (url) => void
 *  - accept: accept attr (default "image/*")
 *  - previewClassName: classes for the preview frame
 *  - emptyClassName: classes for the empty placeholder
 *  - helper: optional ReactNode rendered under the control
 *  - tips: optional ReactNode rendered above the preview (e.g. ShareImageTips)
 */
export default function ImageUploadField({
  label,
  value,
  onChange,
  accept = "image/*",
  previewClassName = "w-full h-32 rounded-xl object-cover",
  emptyClassName = "w-full h-32 rounded-xl",
  helper,
  tips,
}) {
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const handleFileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } catch (e) {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  handleFileRef.current = handleFile;

  // Register this instance so the shared window-level paste listener can route
  // pasted images here (when focused) or skip it when another image field is
  // the active paste target.
  useEffect(() => {
    const wrapper = (file) => handleFileRef.current(file);
    const div = containerRef.current;
    const onFocus = () => { PASTE_ACTIVE = wrapper; };
    const onBlur = () => { if (PASTE_ACTIVE === wrapper) PASTE_ACTIVE = null; };
    PASTE_FIELDS.add(wrapper);
    ensurePasteListener();
    div?.addEventListener("focusin", onFocus);
    div?.addEventListener("focusout", onBlur);
    return () => {
      PASTE_FIELDS.delete(wrapper);
      if (PASTE_ACTIVE === wrapper) PASTE_ACTIVE = null;
      div?.removeEventListener("focusin", onFocus);
      div?.removeEventListener("focusout", onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-sm font-medium">{label}</span>
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Remove
            </button>
          )}
        </div>
      )}

      {tips}

      <div
        ref={containerRef}
        tabIndex={0}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={cn(
          "relative group border-2 border-dashed border-black/15 rounded-xl overflow-hidden transition-colors outline-none focus:ring-2 focus:ring-[#12ccf7]/40",
          uploading ? "bg-black/[0.02]" : "hover:border-[#12ccf7]/60 hover:bg-[#12ccf7]/[0.03]",
        )}
      >
        {value ? (
          <img src={value} alt={label || "preview"} className={previewClassName} />
        ) : (
          <div className={cn("flex flex-col items-center justify-center text-black/35", emptyClassName)}>
            <ImagePlus className="w-7 h-7 mb-1.5" />
            <span className="text-xs font-medium">Drag, paste, or click to upload</span>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-black/60" />
            <span className="text-xs text-black/60 font-medium">Uploading…</span>
          </div>
        )}

        {!uploading && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors",
              value ? "opacity-0 group-hover:opacity-100" : "opacity-100",
            )}
          >
            <span className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition",
              value
                ? "bg-white/95 text-black shadow opacity-0 group-hover:opacity-100"
                : "bg-black text-white"
            )}>
              <Upload className="w-3.5 h-3.5" />
              {value ? "Replace Photo" : "Upload Photo"}
            </span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={onInputChange}
          className="hidden"
        />
      </div>

      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
      {helper && <div className="text-xs text-black/40 mt-1.5 leading-relaxed">{helper}</div>}
    </div>
  );
}