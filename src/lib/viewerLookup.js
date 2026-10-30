import { base44 } from "@/api/base44Client";

// Cards each look up the current viewer and their own saved state. Sharing the
// identity request and de-duplicating identical lookups keeps a grid of cards
// from asking for the same thing twice on mount.
let mePromise = null;

export function currentUser() {
  if (!mePromise) {
    mePromise = base44.auth.me().catch((err) => {
      mePromise = null;
      throw err;
    });
  }
  return mePromise;
}

const inflight = new Map();

export function dedupe(key, run) {
  const existing = inflight.get(key);
  if (existing) return existing;
  const promise = run();
  inflight.set(key, promise);
  const clear = () => inflight.delete(key);
  promise.then(clear, clear);
  return promise;
}