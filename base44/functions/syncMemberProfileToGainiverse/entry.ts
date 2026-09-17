import { createClientFromRequest } from "npm:@base44/sdk";

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
const BASE_ID = "appwfA65bXOqGK8Zl";
const PEOPLE_TABLE = "tbl2n7cGzXuakzQeS";

function clean(v: unknown, max = 1000) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function formulaString(v: string) {
  return v.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
function splitName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first: "", last: "" };
  if (parts.length === 1) return { first: parts[0], last: "" };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

async function airtable(base44: any, path: string, init: RequestInit = {}) {
  const { accessToken } = await base44.asServiceRole.connectors.getConnection("airtable");
  if (!accessToken) throw new Error("Airtable connector not connected");
  const res = await fetch(`https://api.airtable.com/v0${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Airtable ${res.status}`);
  return data;
}

export default async function(req: Request) {
  const base44 = createClientFromRequest(req);
  if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json().catch(() => ({}));
    const memberId = clean(body.member_id, 200) || clean(body.data_id, 200);
    if (!memberId) return Response.json({ error: "member_id_required" }, { status: 400 });

    const profile = await base44.asServiceRole.entities.MemberProfile.get(memberId);
    if (!profile) return Response.json({ error: "member_not_found" }, { status: 404 });

    const email = clean(profile.user_email, 500).toLowerCase();
    const gainId = clean(profile.gain_id, 500);
    const fullName = clean(profile.full_name, 500);
    const { first, last } = splitName(fullName);

    let matches: any[] = [];
    if (gainId) {
      const q = new URLSearchParams({ filterByFormula: `{GAINPower GAIN ID}='${formulaString(gainId)}'`, maxRecords: "2" });
      matches = (await airtable(base44, `/${BASE_ID}/${PEOPLE_TABLE}?${q}`)).records || [];
    }
    if (!matches.length && email) {
      const q = new URLSearchParams({ filterByFormula: `LOWER({Email})='${formulaString(email)}'`, maxRecords: "2" });
      matches = (await airtable(base44, `/${BASE_ID}/${PEOPLE_TABLE}?${q}`)).records || [];
    }

    if (matches.length > 1) {
      return Response.json({ success: false, needs_review: true, reason: "multiple_crm_matches", member_id: memberId });
    }

    const existing = matches[0];
    const sourceApps = new Set<string>((existing?.fields?.["Source Apps"] || []).map((x: any) => typeof x === "string" ? x : x?.name).filter(Boolean));
    sourceApps.add("GAINPower.app");

    const fields: Record<string, any> = {
      "GAINPower Member ID": memberId,
      "Source Apps": [...sourceApps],
      "Last Cross-App Sync": new Date().toISOString(),
    };
    if (gainId) fields["GAINPower GAIN ID"] = gainId;
    if (email) fields["Email"] = email;
    if (first) fields["First Name"] = first;
    if (last) fields["Last Name"] = last;
    if (profile.linkedin_url) fields["LinkedIn/Website"] = profile.linkedin_url;

    const payload = existing
      ? { records: [{ id: existing.id, fields }], typecast: true }
      : { records: [{ fields }], typecast: true };
    const method = existing ? "PATCH" : "POST";
    const result = await airtable(base44, `/${BASE_ID}/${PEOPLE_TABLE}`, { method, body: JSON.stringify(payload) });
    const record = result.records?.[0];

    return Response.json({ success: true, action: existing ? "updated" : "created", airtable_record_id: record?.id, member_id: memberId });
  } catch (error) {
    console.error("syncMemberProfileToGainiverse", error);
    return Response.json({ error: "sync_failed", detail: error?.message || String(error) }, { status: 500 });
  }
}
