import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { SCREENSHOT_TYPES, isScreenshot, uploadScreenshot } from "@/lib/screenshot";

const TITLE_MAX = 120;

// The bug title is the first sentence of what they wrote; the whole message is kept too.
export function reportTitle(text) {
  const first = text.trim().split(/\n|(?<=[.!?])\s/)[0].trim();
  return first.length > TITLE_MAX ? `${first.slice(0, TITLE_MAX - 3).trimEnd()}...` : first;
}

// Bug report form inside the chat. It files the report directly, so the page address and
// the screenshot always arrive exactly as sent.
export default function GAIReport({ file, onFile, onCancel, onSent }) {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef(null);
  const box = useRef(null);
  const page = window.location.pathname;

  useEffect(() => { box.current?.focus(); }, []);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    if (!isScreenshot(file)) {
      setError("That didn't work. Use a PNG, JPG, WebP or GIF under 10 MB.");
      onFile(null);
      return undefined;
    }
    setError("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, onFile]);

  const send = async (event) => {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const screenshot_uri = file ? await uploadScreenshot(file) : "";
      await base44.functions.invoke("submitFeedback", {
        feedback_type: "bug",
        title: reportTitle(text),
        description: text.trim(),
        page_url: page,
        screenshot_uri,
        device_info: `${window.innerWidth}x${window.innerHeight}, ${navigator.userAgent}`.slice(0, 300),
      });
      onSent({ text: text.trim(), hasScreenshot: Boolean(file), page });
    } catch (err) {
      setError(err?.response?.data?.error || "That didn't send. Please try again.");
      setSending(false);
    }
  };

  return (
    <form onSubmit={send} className="relative z-10 m-1.5 rounded-xl border border-black/20 bg-white p-3">
      <p className="text-sm font-semibold text-black">Report a bug on this page</p>
      <p className="truncate text-xs text-black/70">{page}</p>
      {preview && <img src={preview} alt="Your screenshot" className="mt-2 max-h-24 max-w-full rounded border border-black/15" />}
      <label htmlFor="gai-report" className="mt-2 block text-xs font-semibold text-black">What went wrong?</label>
      <textarea
        id="gai-report"
        ref={box}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
        rows={3}
        placeholder="What did you do, and what happened?"
        className="mt-1 w-full resize-none rounded-lg border border-black/40 px-3 py-2 text-sm text-black placeholder:text-black/60"
      />
      <p className="mt-1 text-xs text-black/70">{file ? "Paste again to replace the screenshot." : "You can paste a screenshot here (Ctrl+V, or Command+V on a Mac)."}</p>
      {error && <p role="alert" className="mt-1 text-xs font-medium text-red-700">{error}</p>}
      <input ref={picker} type="file" accept={SCREENSHOT_TYPES} aria-label="Choose a screenshot" tabIndex={-1} className="sr-only" onChange={(e) => { if (e.target.files?.[0]) onFile(e.target.files[0]); e.target.value = ""; }} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="submit" disabled={sending || !text.trim()} className="min-h-11 rounded-full bg-[#12ccf7] px-5 text-sm font-semibold text-black disabled:bg-black/10 disabled:text-black/60">{sending ? "Sending..." : "Send report"}</button>
        <button type="button" onClick={() => (file ? onFile(null) : picker.current?.click())} className="min-h-11 rounded-full border border-black px-4 text-sm font-medium text-black">{file ? "Remove picture" : "Choose a file"}</button>
        <button type="button" onClick={onCancel} disabled={sending} className="min-h-11 px-2 text-sm font-medium text-black underline">Cancel</button>
      </div>
    </form>
  );
}
