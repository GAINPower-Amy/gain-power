import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { buildPeopleQueue } from "@/lib/peopleQueue";
import { SITES } from "@/lib/feedbackStatus";

const words = (value) => String(value || "").replace(/_/g, " ");
const list = (value) => (Array.isArray(value) ? value.map(words).join(", ") : "");
const yesNo = (value) => (value ? "Yes" : "No");
const { entities, functions } = base44;

const invoke = async (name, payload) => {
  const res = await functions.invoke(name, payload);
  const data = res?.data || res;
  if (data?.error) throw new Error(data.error);
  return data;
};

async function loadPeople() {
  const [applications, profiles] = await Promise.all([
    entities.AccessApplication.filter({ status: "pending" }, "-created_date", 1000),
    entities.MemberProfile.filter({ status: "pending_approval" }, "-created_date", 1000),
  ]);
  const emails = [...new Set(applications.flatMap((a) => [a.email, String(a.email || "").trim().toLowerCase()]).filter(Boolean))];
  const chunks = [];
  for (let i = 0; i < emails.length; i += 100) chunks.push(emails.slice(i, i + 100));
  const approved = await Promise.all(chunks.map((chunk) => entities.MemberProfile.filter({ status: "approved", user_email: { $in: chunk } }, null, 200)));
  return buildPeopleQueue(applications, profiles, approved.flat()).map(personItem);
}

function personItem({ key, email, application: app, repeats, profile, alreadyMember, since }) {
  const name = app?.full_name || profile?.full_name || email || "No name given";
  const title = app?.current_role || profile?.current_title;
  const org = app?.organization || profile?.current_employer;
  const base = {
    id: key,
    since,
    name,
    sub: [title, org].filter(Boolean).join(", "),
    facts: [
      ["Email", email],
      ["Location", profile?.location || list(app?.work_states) || app?.state],
      ["Why they want to join", app?.why_join],
      ["Work in democracy", app?.democracy_involvement || profile?.democracy_involvement],
      ["Roles", list(app?.roles)],
      ["Looking for", app?.gain_looking_for || profile?.gain_looking_for],
      ["Heard about us", app?.how_heard || profile?.screening_how_heard],
      ["Referred by", app?.referred_by],
      ["NDA", app && (app.agreed_to_nda ? "Signed" : "Not signed")],
      ["Press pass", app?.press_pass_requested && `Requested. ${app.press_credentials || ""}`],
      ["Applied", repeats.length > 0 && `${repeats.length + 1} times`],
      ["Profile", app && (profile ? "Started" : alreadyMember ? "Approved" : "Not started")],
    ],
    links: [
      { label: "LinkedIn", to: app?.linkedin_url || profile?.linkedin_url },
      profile?.slug && { label: "See profile", to: `/profile/${profile.slug}` },
    ].filter((l) => l && l.to),
    warning: app?.geo_flagged ? `Applied from outside our usual regions${app.geo_country ? ` (${app.geo_country})` : ""}.` : "",
  };

  if (app && alreadyMember) {
    return {
      ...base,
      type: "Already a member",
      note: "This person already has an approved profile. Closing the application does not email them.",
      yes: {
        label: "Close application",
        done: "application closed",
        run: () => Promise.all([app, ...repeats].map((a) => entities.AccessApplication.update(a.id, { status: "approved" }))),
      },
    };
  }
  if (app) {
    return {
      ...base,
      type: app.tier === "Fast-track" ? "New member, fast-track" : "New member",
      note: "They get an email with either decision.",
      yes: { label: "Approve", done: "approved", run: () => invoke("processAccessApplication", { applicationId: app.id, action: "approve" }) },
      no: { label: "Deny", done: "denied", confirm: `Deny ${name}? They will be emailed.`, run: () => invoke("processAccessApplication", { applicationId: app.id, action: "deny" }) },
    };
  }
  return {
    ...base,
    type: "New member, profile only",
    note: "They made a profile without an application.",
    yes: { label: "Approve", done: "approved", run: () => entities.MemberProfile.update(profile.id, { status: "approved" }) },
    no: { label: "Deny", done: "denied", confirm: `Deny ${name}?`, run: () => entities.MemberProfile.update(profile.id, { status: "denied" }) },
  };
}

async function loadOrgs() {
  const orgs = await entities.Organization.filter({ status: "pending_approval" }, "-created_date", 200);
  return orgs.map((o) => {
    const missing = [!o.logo && "logo", !o.about && "description", !o.website && "website", !o.sector && "sector"].filter(Boolean);
    return {
      id: o.id,
      type: "New organization",
      since: o.created_date,
      name: o.org_name || "No name given",
      sub: [words(o.org_type), words(o.sector)].filter(Boolean).join(", "),
      facts: [["About", o.about], ["Location", o.primary_location], ["Contact", o.contact_email], ["Missing", missing.join(", ")]],
      links: [{ label: "Website", to: o.website }, { label: "Open in organization list", to: `/AdminOrgs?q=${encodeURIComponent(o.org_name || "")}` }].filter((l) => l.to),
      note: "Approving makes this page public in the directory.",
      yes: { label: "Approve", done: "approved", run: () => entities.Organization.update(o.id, { status: "approved" }) },
      no: { label: "Deny", done: "denied", confirm: `Deny ${o.org_name}?`, run: () => entities.Organization.update(o.id, { status: "denied" }) },
    };
  });
}

async function loadClaims() {
  const claims = await entities.OrganizationClaim.filter({ status: "pending" }, "created_date", 200);
  return claims.map((c) => ({
    id: c.id,
    type: "Organization claim",
    since: c.created_date,
    name: c.org_name || "Organization",
    sub: `${c.claim_email || c.claimant_account_email} wants to manage this page`,
    facts: [
      ["Their role", c.role_title],
      ["Relationship", words(c.relationship)],
      ["Email confirmed", yesNo(c.email_verified)],
      ["Email matches website", yesNo(c.domain_match)],
      ["Why it does not match", !c.domain_match && c.domain_difference_reason],
      ["Says they are authorized", yesNo(c.authorized_representative_attested)],
      ["Note", c.note],
    ],
    links: [{ label: "Supporting link", to: c.supporting_url }].filter((l) => l.to),
    warning: c.email_verified && c.domain_match ? "" : "Check this one carefully: the email is not confirmed or does not match the organization's website.",
    note: "Approving lets them edit the page, post jobs and invite others.",
    yes: { label: "Approve claim", done: "claim approved", run: () => invoke("reviewOrganizationClaim", { claim_id: c.id, action: "approve" }) },
    no: { label: "Deny", done: "claim denied", confirm: `Deny this claim on ${c.org_name}?`, run: () => invoke("reviewOrganizationClaim", { claim_id: c.id, action: "deny" }) },
  }));
}

async function loadRecommendations() {
  const rows = await entities.Recommendation.filter({ status: "pending" }, "created_date", 200);
  const checks = rows.length ? await entities.RecommendationVerification.filter({ recommendation_id: { $in: rows.map((r) => r.id) } }, null, 200) : [];
  return rows.map((r) => {
    const v = checks.find((c) => c.recommendation_id === r.id);
    return {
      id: r.id,
      type: "Recommendation",
      since: r.created_date,
      name: r.headline || "Recommendation",
      sub: v ? `From ${[v.recommender_name || v.recommender_email, v.recommender_title, v.recommender_org].filter(Boolean).join(", ")}` : "",
      facts: [
        ["What they wrote", r.recommendation_text],
        ["Relationship", words(r.relationship_type)],
        ["Their email", v?.recommender_email],
        ["Says they worked together", v && yesNo(v.direct_experience_attested)],
        ["OK to contact them", v && yesNo(v.verification_contact_allowed !== false)],
        ["Who can see it", words(r.visibility)],
      ],
      yes: { label: "Verify and publish", done: "published", run: () => invoke("moderateRecommendation", { recommendation_id: r.id, action: "publish" }) },
      no: { label: "Reject", done: "rejected", confirm: "Reject this recommendation?", run: () => invoke("moderateRecommendation", { recommendation_id: r.id, action: "reject" }) },
    };
  });
}

async function loadBugs() {
  const bugs = await entities.SiteFeedback.filter({ feedback_type: "bug", status: "new" }, "-created_date", 200);
  return bugs.map((b) => ({
    id: b.id,
    type: "Bug report",
    since: b.created_date,
    name: b.title || "Untitled",
    sub: `Reported by ${b.user_name || b.user_email}`,
    facts: [["Details", b.description], ["Page", b.page_url], ["Site", SITES[b.site || "gain_power"]], ["Priority", b.priority], ["Test number", b.test_case_id]],
    links: [{ label: "Set priority or assign it", to: `/AdminFeedback?id=${b.id}` }],
    yes: { label: "Confirm bug", done: "confirmed", run: () => entities.SiteFeedback.update(b.id, { status: "confirmed" }) },
    no: { label: "Close", done: "closed", run: () => entities.SiteFeedback.update(b.id, { status: "closed" }) },
  }));
}

async function loadReports() {
  const [posts, reports] = await Promise.all([
    entities.MemberPost.filter({ status: "pending_approval" }, "-created_date", 100),
    entities.Report.filter({ status: "pending" }, "-created_date", 100),
  ]);
  return [
    ...reports.map((r) => ({
      id: `report-${r.id}`,
      type: "Member report",
      since: r.created_date,
      name: words(r.reason) || "Report",
      sub: `Reported by ${r.reporter_name || r.reporter_email || "a member"}`,
      facts: [["About", words(r.content_type)], ["What was reported", r.content_preview], ["Notes", r.notes]],
      note: "This only records your decision. Remove the post or block the person separately.",
      yes: { label: "Mark as handled", done: "handled", run: () => entities.Report.update(r.id, { status: "actioned" }) },
      no: { label: "Dismiss", done: "dismissed", run: () => entities.Report.update(r.id, { status: "dismissed" }) },
    })),
    ...posts.map((p) => ({
      id: `post-${p.id}`,
      type: "Post held for review",
      since: p.created_date,
      name: p.author_name || p.author_email || "Member post",
      facts: [["Post", p.body], ["Why it was held", p.moderation_reason]],
      yes: { label: "Publish", done: "post published", run: () => entities.MemberPost.update(p.id, { status: "published", published_at: new Date().toISOString(), moderation_reason: "" }) },
      no: { label: "Deny", done: "post denied", run: () => entities.MemberPost.update(p.id, { status: "denied" }) },
    })),
  ];
}

const QUEUES = [
  ["people", "New members", loadPeople],
  ["orgs", "Organizations", loadOrgs],
  ["claims", "Claims", loadClaims],
  ["rfps", "RFPs", null],
  ["recommendations", "Recommendations", loadRecommendations],
  ["bugs", "New bugs", loadBugs],
  ["reports", "Posts and reports", loadReports],
];

export function useTodayQueues(rfpsQ) {
  const qc = useQueryClient();
  // The list of queues is fixed, so the hooks always run in the same order.
  const results = QUEUES.map(([key, label, load]) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const query = useQuery({ queryKey: ["today", key], queryFn: load || (() => []), enabled: Boolean(load) });
    return { key, label, query: load ? query : rfpsQ };
  });
  return { queues: results, refresh: (key) => qc.invalidateQueries({ queryKey: ["today", key] }) };
}
