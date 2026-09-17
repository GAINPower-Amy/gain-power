#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const functionsRoot = path.join(root, 'base44', 'functions');
const reportDir = path.join(root, 'security-reports');
fs.mkdirSync(reportDir, { recursive: true });

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (/entry\.(?:ts|js|tsx|jsx)$/.test(entry.name)) out.push(p);
  }
  return out;
}

function rel(file) { return path.relative(root, file); }
function read(file) { return fs.readFileSync(file, 'utf8'); }

const functions = walk(functionsRoot).map((file) => {
  const text = read(file);
  const secrets = new Set();
  for (const m of text.matchAll(/Deno\.env\.get\(['"]([A-Z0-9_]+)['"]\)/g)) secrets.add(m[1]);
  for (const m of text.matchAll(/secrets\.get\(['"]([A-Z0-9_]+)['"]\)/g)) secrets.add(m[1]);

  const usesServiceRole = /asServiceRole/.test(text);
  const authMe = /auth\.me\s*\(/.test(text) || /requireAdminAutomation\s*\(\s*base44\s*\)/.test(text);
  const signedTrust = /stripe-signature|constructEvent|timingSafe|signature|webhook[_-]?secret|GAIN_ID_GATE_SECRET|x-gain-[a-z0-9-]+-key/i.test(text);
  const payment = /stripe|payment|checkout|invoice|refund/i.test(file + text.slice(0, 1200));
  const externalFetch = /\bfetch\s*\(/.test(text);
  const writes = /\.(?:create|bulkCreate|update|delete)\s*\(/.test(text);
  const publicHardening = /rate.?limit|honeypot|PublicRequestLog/i.test(text);
  const likelyEvent = /event\.entity_name|old_data|payload\.event|\{\s*event\s*,/.test(text);

  const knownPublicReadOnly = new Set(['getPublicContent', 'sitemapJobs', 'socialShare']).has(path.basename(path.dirname(file)));

  let trustBoundary = 'standard';
  if (usesServiceRole && knownPublicReadOnly && !writes) trustBoundary = 'public_read_reviewed';
  else if (usesServiceRole && !authMe && !signedTrust && !publicHardening) trustBoundary = 'review_required';
  else if (usesServiceRole) trustBoundary = 'elevated_reviewed_pattern';

  return {
    function: path.basename(path.dirname(file)),
    file: rel(file),
    uses_service_role: usesServiceRole,
    has_authenticated_user_gate: authMe,
    has_signed_or_system_trust_signal: signedTrust,
    has_public_abuse_controls: publicHardening,
    likely_event_or_automation: likelyEvent,
    payment_related: payment,
    external_fetch: externalFetch,
    writes_data: writes,
    environment_backed_config: [...secrets].sort(),
    trust_boundary: trustBoundary,
  };
});

let sentinel = null;
try { sentinel = JSON.parse(fs.readFileSync(path.join(reportDir, 'latest.json'), 'utf8')); } catch {}
let platform = null;
try { platform = JSON.parse(fs.readFileSync(path.join(reportDir, 'platform-latest.json'), 'utf8')); } catch {}

function groupFindings(report) {
  const grouped = {};
  for (const finding of report?.findings || []) {
    const key = finding.rule || 'UNCLASSIFIED';
    if (!grouped[key]) grouped[key] = { rule: key, severity: finding.severity, count: 0, files: new Set() };
    grouped[key].count += 1;
    if (finding.file) grouped[key].files.add(String(finding.file).split(':')[0]);
  }
  return Object.values(grouped)
    .map((g) => ({ ...g, files: [...g.files].sort() }))
    .sort((a, b) => b.count - a.count || a.rule.localeCompare(b.rule));
}

const envNames = [...new Set(functions.flatMap((f) => f.environment_backed_config))].sort();
const report = {
  generated_at: new Date().toISOString(),
  summary: {
    backend_functions: functions.length,
    service_role_functions: functions.filter((f) => f.uses_service_role).length,
    service_role_functions_needing_trust_review: functions.filter((f) => f.trust_boundary === 'review_required').length,
    payment_related_functions: functions.filter((f) => f.payment_related).length,
    functions_with_external_fetch: functions.filter((f) => f.external_fetch).length,
    functions_using_environment_backed_config: functions.filter((f) => f.environment_backed_config.length).length,
    environment_backed_config_names: envNames,
    sentinel_counts: sentinel?.counts || null,
    platform_counts: platform?.counts || null,
  },
  finding_groups: {
    sentinel: groupFindings(sentinel),
    platform: groupFindings(platform),
  },
  functions,
};

fs.writeFileSync(path.join(reportDir, 'risk-inventory.json'), JSON.stringify(report, null, 2));

const rows = functions
  .filter((f) => f.uses_service_role || f.payment_related || f.environment_backed_config.length)
  .sort((a, b) => (a.trust_boundary === 'review_required' ? -1 : 0) - (b.trust_boundary === 'review_required' ? -1 : 0) || a.function.localeCompare(b.function))
  .map((f) => `| ${f.function} | ${f.uses_service_role ? 'yes' : 'no'} | ${f.has_authenticated_user_gate ? 'yes' : 'no'} | ${f.has_signed_or_system_trust_signal ? 'yes' : 'no'} | ${f.payment_related ? 'yes' : 'no'} | ${f.environment_backed_config.join(', ') || '—'} | ${f.trust_boundary} |`)
  .join('\n');

const topGroups = groupFindings(sentinel).slice(0, 20)
  .map((g) => `- **${g.severity} ${g.rule}** — ${g.count} finding(s) across ${g.files.length} file(s)`).join('\n');

const markdown = `# GAIN Power Security Risk Inventory\n\nGenerated: ${report.generated_at}\n\n## Summary\n\n- Backend functions: ${report.summary.backend_functions}\n- Functions using service role: ${report.summary.service_role_functions}\n- Service-role functions needing explicit trust-boundary review: ${report.summary.service_role_functions_needing_trust_review}\n- Payment-related functions: ${report.summary.payment_related_functions}\n- Functions making external fetches: ${report.summary.functions_with_external_fetch}\n- Environment-backed configuration names: ${envNames.join(', ') || 'none'}\n- Latest Security Sentinel: ${JSON.stringify(report.summary.sentinel_counts)}\n- Latest platform regression: ${JSON.stringify(report.summary.platform_counts)}\n\n## Largest finding groups\n\n${topGroups || 'No scan findings available.'}\n\n## Elevated backend inventory\n\n| Function | Service role | Auth gate | Signed/system signal | Payment | Env/config | Trust status |\n|---|---:|---:|---:|---:|---|---|\n${rows}\n\n## Interpretation\n\nThis inventory is intentionally conservative. A service-role call is not automatically a vulnerability. It is a privileged trust boundary that must be reviewed for authentication or signed-system trust, canonical record reload, authorization, input allowlisting, and replay safety where relevant.\n`;

fs.writeFileSync(path.join(reportDir, 'risk-inventory.md'), markdown);

console.log('\nGAIN Power security risk inventory');
console.log(`Backend functions: ${report.summary.backend_functions}`);
console.log(`Service-role functions: ${report.summary.service_role_functions}`);
console.log(`Service-role trust reviews needed: ${report.summary.service_role_functions_needing_trust_review}`);
console.log(`Payment-related functions: ${report.summary.payment_related_functions}`);
console.log(`Config names: ${envNames.join(', ') || 'none'}`);
console.log('Reports: security-reports/risk-inventory.md and .json');
