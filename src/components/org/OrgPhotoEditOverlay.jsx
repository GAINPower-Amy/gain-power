import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

/**
 * Inline photo editor overlaid on an existing image on the org profile.
 * Uploads the file, persists it directly to the Organization record, and
 * calls onSaved(url) so the parent can refresh its query cache.
 *
 * Props:
 *  - orgId, field ("logo" | "cover_image" | "share_image")
 *  - onSaved: (url) => void
 *  - onCleared: () => void
 *  - className: classes for the absolutely-positioned control group
 *  - align: "center" | "bottom-right" (default bottom-right)
 *  - compact: smaller button (for logo)
 */
export default function OrgPhotoEditOverlay({
  orgId,
  field,
  onSaved,
  onCleared,
  className = "",
  align = "bottom-right",
  compact = false,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.functions.invoke("saveOrganizationProfile", { org_id: orgId, fields: { [field]: file_url } });
      toast.success("Photo updated");
      onSaved?.(file_url);
    } catch (e) {
      toast.error("Could not save photo. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const clear = async () => {
    setBusy(true);
    try {
      await base44.functions.invoke("saveOrganizationProfile", { org_id: orgId, fields: { [field]: "" } });
      toast.success("Photo removed");
      onCleared?.();
    } catch (e) {
      toast.error("Could not remove photo.");
    } finally {
      setBusy(false);
    }
  };

  const posClass = align === "center" ? "inset-0 items-center justify-center" : "bottom-2 right-2";
  const btnSize = compact ? "w-7 h-7" : "h-9 px-3";

  return (
    <div className={`absolute ${posClass} flex items-center gap-1.5 z-20 ${className}`}>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className={`${btnSize} inline-flex items-center justify-center gap-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-semibold backdrop-blur-sm transition-colors disabled:opacity-60`}
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
        {!compact && <span>{busy ? "Saving" : "Change"}</span>}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={clear}
        className={`${compact ? "w-7 h-7" : "h-9 w-9"} inline-flex items-center justify-center rounded-full bg-black/70 hover:bg-black/85 text-white backdrop-blur-sm transition-colors disabled:opacity-60`}
        title="Remove photo"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />
    </div>
  );
}