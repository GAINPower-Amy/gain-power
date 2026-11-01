import { SERIES_SLUG } from "@/lib/postElectionSeries";

// The DNC x Arena series banner is one shared graphic. It belongs to events in
// that series only, so it is never shown on a standalone event that happens to
// have the same file attached; that event falls back to no photo.
const isSeriesBanner = (url) =>
  typeof url === "string" && url.includes("DNCxArenaPostElectionSeries");

export function eventImage(event) {
  const url = event?.featured_image || event?.share_image;
  if (!url) return null;
  if (isSeriesBanner(url) && event?.program_slug !== SERIES_SLUG) return null;
  return url;
}