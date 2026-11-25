import { escapeHtml } from "./security.ts";

// Shared helpers for transactional automated emails.
// Backend functions call sendTransactionalEmail() with a template_key. The subject/body
// come from the TransactionalEmail catalog (admin-editable on the Transactional Emails page),
// falling back to the caller-provided default only when the catalog row is missing.

// Every substituted value is HTML-escaped: these bodies render as HTML, and the values
// include member-supplied text (message previews, names, org names) that must never
// become markup inside a platform-branded email.
export function renderTemplate(text, vars = {}) {
  if (text === null || text === undefined) return "";
  return String(text).replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) && vars[key] !== undefined && vars[key] !== null
      ? escapeHtml(vars[key])
      : match
  );
}

export async function sendTransactionalEmail(base44, templateKey, { to, vars = {}, fallbackSubject = "", fallbackBody = "", from_name = null } = {}) {
  const rows = await base44.asServiceRole.entities.TransactionalEmail.filter({ template_key: templateKey }).catch(() => []);
  const row = rows[0];

  // Admin turned this email off — skip it entirely.
  if (row && row.is_enabled === false) {
    return { status: "skipped", reason: "disabled" };
  }

  let subject;
  let body;
  if (row) {
    subject = renderTemplate(row.custom_subject || row.default_subject, vars);
    body = renderTemplate(row.custom_body || row.default_body, vars);
  } else {
    // Catalog row missing (e.g. not seeded in this environment) — keep the platform default.
    subject = renderTemplate(fallbackSubject, vars);
    body = renderTemplate(fallbackBody, vars);
  }

  if (!subject || !body) {
    return { status: "missing" };
  }

  const payload = { to, subject, body };
  if (from_name) payload.from_name = from_name;
  await base44.asServiceRole.integrations.Core.SendEmail(payload);
  return { status: "sent" };
}