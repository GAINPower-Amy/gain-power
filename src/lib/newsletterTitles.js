// The same piece is often cross-published to more than one newsletter, so one
// headline can arrive from several feeds. Compare headlines loosely: trimmed,
// case-insensitive, with runs of whitespace collapsed.
export const normalizeTitle = (title) =>
  (title || "").trim().toLowerCase().replace(/\s+/g, " ");