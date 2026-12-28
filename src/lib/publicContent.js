import { base44 } from "@/api/base44Client";

const RECORD_ID = /^[a-f0-9]{24}$/i;

/**
 * True for a database record id, false for a slug or anything else. A query on
 * `id` rejects a value that is not a record id, so callers check before asking by
 * id and fall back to the slug lookup instead.
 */
export function isRecordId(value) {
  return typeof value === "string" && RECORD_ID.test(value);
}

/**
 * Fetch a list of public-facing entity records through the authenticated
 * `getPublicContent` backend function (service-role), which forces the public
 * status filter and strips internal / sensitive fields. Use this instead of
 * `base44.entities.X.filter(...)` on public pages so the raw REST API never has
 * to be exposed to unauthenticated callers.
 *
 * @param {string} entity  One of: Job, Organization, Event, Post, Testimonial, Resource
 * @param {object} filter   Mongo-style filter (status is forced to the public value)
 * @param {string} sort     Sort spec, e.g. "-created_date"
 * @param {number} limit    Max records
 * @returns {Promise<Array>} sanitized public records
 */
export async function publicList(entity, filter, sort, limit, skip = 0) {
  const res = await base44.functions.invoke("getPublicContent", {
    entity,
    mode: "list",
    filter,
    sort,
    limit,
    skip,
  });
  const results = res?.data?.results ?? res?.results;
  if (!Array.isArray(results)) {
    throw new Error("Unexpected response from getPublicContent");
  }
  return results;
}

/**
 * Fetch a single public-facing entity record by id through the authenticated
 * backend function. Returns null when the record does not exist or is not in the
 * public status (draft / pending / etc.).
 *
 * @param {string} entity  One of the PUBLIC_ENTITIES whitelist
 * @param {string} id      Record id
 * @returns {Promise<object|null>} sanitized public record, or null
 */
export async function publicGet(entity, id) {
  try {
    const res = await base44.functions.invoke("getPublicContent", {
      entity,
      mode: "get",
      id,
    });
    return res.data.result ?? null;
  } catch (e) {
    return null;
  }
}