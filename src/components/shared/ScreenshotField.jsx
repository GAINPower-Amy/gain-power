import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SCREENSHOT_TYPES, isScreenshot, pastedImage } from "@/lib/screenshot";

// Paste anywhere on the page, or choose a file. Holds one image until the form is sent.
export default function ScreenshotField({ id, file, onChange }) {
  const input = useRef(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  const take = (next) => {
    if (!next) return;
    if (!isScreenshot(next)) {
      setMessage("That didn't work. Use a PNG, JPG, WebP or GIF under 10 MB.");
      return;
    }
    setMessage("Screenshot added.");
    onChange(next);
  };

  // Kept in a ref so the page listener is added once and still calls the latest version.
  const latest = useRef(take);
  latest.current = take;
  useEffect(() => {
    const onPaste = (event) => {
      const image = pastedImage(event.clipboardData);
      if (!image) return;
      event.preventDefault();
      latest.current(image);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div>
      <Label htmlFor={id} className="font-semibold">Screenshot (optional)</Label>
      <div className="mt-1 rounded-lg border border-dashed border-black/50 p-4">
        {preview && <img src={preview} alt="Your screenshot" className="mb-3 max-h-56 max-w-full rounded border border-black/15" />}
        <p className="text-sm">{file ? "Paste again to replace it." : "Paste a screenshot anywhere on this page (Ctrl+V, or Command+V on a Mac), or choose a file."}</p>
        <input
          ref={input}
          id={id}
          type="file"
          accept={SCREENSHOT_TYPES}
          onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }}
          className="sr-only"
          tabIndex={-1}
        />
        <div className="mt-3 flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={() => input.current?.click()} className="rounded-full h-11 border-black">Choose a file</Button>
          {file && <Button type="button" variant="ghost" onClick={() => { onChange(null); setMessage("Screenshot removed."); }} className="rounded-full h-11">Remove</Button>}
        </div>
        <p role="status" className="mt-2 min-h-[20px] text-sm">{message}</p>
      </div>
      <p className="mt-1 text-sm text-black/70">Only GAIN Power admins can open it.</p>
    </div>
  );
}
