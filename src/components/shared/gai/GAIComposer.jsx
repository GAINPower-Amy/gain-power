import React from "react";
import { ArrowUp } from "lucide-react";

export default function GAIComposer({ value, onChange, onSend, busy, signedIn, onSignIn, onReport }) {
  const reportLink = (
    <button type="button" onClick={onReport} className="mx-auto block min-h-9 px-3 text-xs font-semibold text-[#144fd9] underline">
      Report a bug on this page
    </button>
  );

  if (!signedIn) {
    return (
      <div className="relative z-10 px-3 pb-3">
        <p className="rounded-full border border-black/10 bg-white px-4 py-3 text-center text-xs text-black/50">
          <button type="button" onClick={onSignIn} className="font-semibold text-[#144fd9] underline">
            Sign in
          </button>{" "}
          to chat with G'AI
        </p>
        {reportLink}
      </div>
    );
  }

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className="relative z-10 px-3 pb-1">
    <div className="flex items-end gap-2">
      <label className="sr-only" htmlFor="gai-input">
        Message G'AI
      </label>
      <textarea
        id="gai-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask G'AI anything…"
        rows={1}
        maxLength={500}
        className="max-h-24 min-h-11 flex-1 resize-none rounded-2xl border border-black/15 bg-white px-3.5 py-3 text-sm text-black placeholder:text-black/40 focus:border-black/40 focus:outline-none"
      />
      <button
        type="button"
        onClick={onSend}
        disabled={busy || !value.trim()}
        aria-label="Send message"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black text-white transition-colors hover:bg-black/80 disabled:bg-black/10 disabled:text-black/30"
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </div>
    {reportLink}
    </div>
  );
}