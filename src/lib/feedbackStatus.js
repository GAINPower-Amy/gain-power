// Labels for SiteFeedback, shared by the bug tracker and the feedback list.
export const BUG_STATUS = {
  new: "New",
  confirmed: "Confirmed",
  fixing: "Fixing",
  retest: "Retest",
  closed: "Closed",
};

export const COMMENT_STATUS = {
  new: "New",
  reviewed: "Reviewed",
  planned: "Planned",
  implemented: "Done",
  declined: "Declined",
};

export const PRIORITIES = {
  P0: "P0: security or data",
  P1: "P1: core function broken",
  P2: "P2: major usability problem",
  P3: "P3: improvement",
};

export const SITES = {
  gain_power: "GAIN Power",
  gainiverse_crm: "GAINiverse CRM",
  democracy_university: "Democracy University",
  rootscamp: "RootsCamp",
  gainsite: "GAINsite",
  other: "Other",
};

// Reports are written by other people, so a link is only made for a site path or
// a web address. Anything else is shown as plain text.
export const safePageLink = (value) => {
  const raw = String(value || "").trim();
  if (/^\/(?![/\\])/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
};
