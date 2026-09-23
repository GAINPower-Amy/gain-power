import React from "react";
import { Bold, Italic, Heading, List, ListOrdered, Link, Quote } from "lucide-react";

/**
 * Lightweight markdown formatting toolbar that inserts syntax into a textarea
 * at the current cursor position. Pass a ref to the textarea element.
 */
export default function MarkdownToolbar({ textareaRef, onInsert }) {
  const wrap = (before, after = before, placeholder = "") => {
    const ta = textareaRef?.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.substring(start, end) || placeholder;
    const newText = ta.value.substring(0, start) + before + selected + after + ta.value.substring(end);
    onInsert(newText);
    requestAnimationFrame(() => {
      ta.focus();
      ta.selectionStart = start + before.length;
      ta.selectionEnd = start + before.length + selected.length;
    });
  };

  const prefixLines = (prefix) => {
    const ta = textareaRef?.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.substring(start, end) || "Item";
    const lines = selected.split("\n");
    const newText = ta.value.substring(0, start) + lines.map((l) => prefix + l).join("\n") + ta.value.substring(end);
    onInsert(newText);
    requestAnimationFrame(() => ta.focus());
  };

  const insertLink = () => {
    const ta = textareaRef?.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.substring(start, end) || "Link text";
    const url = window.prompt("Enter the URL (https://...)", "https://");
    if (!url) return;
    const md = `[${selected}](${url})`;
    const newText = ta.value.substring(0, start) + md + ta.value.substring(end);
    onInsert(newText);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start, start + md.length);
    });
  };

  const btn = "p-1.5 rounded-md text-black/50 hover:text-black hover:bg-black/5 transition-colors";

  return (
    <div className="flex items-center gap-0.5 border border-black/10 border-b-0 rounded-t-lg px-1.5 py-1 bg-black/[0.02]">
      <button type="button" title="Bold" className={btn} onClick={() => wrap("**", "**", "bold text")}>
        <Bold className="w-4 h-4" />
      </button>
      <button type="button" title="Italic" className={btn} onClick={() => wrap("*", "*", "italic text")}>
        <Italic className="w-4 h-4" />
      </button>
      <button type="button" title="Heading" className={btn} onClick={() => prefixLines("## ")}>
        <Heading className="w-4 h-4" />
      </button>
      <div className="w-px h-5 bg-black/10 mx-0.5" />
      <button type="button" title="Bullet list" className={btn} onClick={() => prefixLines("- ")}>
        <List className="w-4 h-4" />
      </button>
      <button type="button" title="Numbered list" className={btn} onClick={() => prefixLines("1. ")}>
        <ListOrdered className="w-4 h-4" />
      </button>
      <button type="button" title="Quote" className={btn} onClick={() => prefixLines("> ")}>
        <Quote className="w-4 h-4" />
      </button>
      <div className="w-px h-5 bg-black/10 mx-0.5" />
      <button type="button" title="Link" className={btn} onClick={insertLink}>
        <Link className="w-4 h-4" />
      </button>
    </div>
  );
}