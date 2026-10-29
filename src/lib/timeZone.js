// Every clock time on the site is shown in the visitor's own time zone.
// These helpers produce the matching zone abbreviation (e.g. "PDT") so a time
// is never displayed without saying which zone it belongs to.

const FALLBACK_ZONE = "UTC";

export function visitorTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || FALLBACK_ZONE;
  } catch {
    return FALLBACK_ZONE;
  }
}

export function visitorTimeZoneLabel() {
  const zone = visitorTimeZone();
  return zone.split("/").pop().replace(/_/g, " ");
}

export function zoneAbbreviation(date = new Date(), timeZone = visitorTimeZone()) {
  try {
    const value = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(value.getTime())) return "";
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(value);
    return parts.find((p) => p.type === "timeZoneName")?.value || "";
  } catch {
    return "";
  }
}

export function localZoneAbbreviation(date) {
  return zoneAbbreviation(date, visitorTimeZone());
}

// Appends the visitor's zone abbreviation to an already formatted time.
export function withLocalZone(label, date) {
  const abbr = localZoneAbbreviation(date);
  return abbr ? `${label} ${abbr}` : label;
}