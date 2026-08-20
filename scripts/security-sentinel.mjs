#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const full = process.argv.includes('--full');
const findings = [];

function add(severity, file, line, message, rule) {
  findings.push({ severity, file, line, message, rule });
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function changedFiles() {
  try {
    const raw = execSync('git diff --name-only HEAD~1..HEAD && git diff --name-only', { cwd: root, encoding: 'utf8', stdio: ['ignore','pipe','ignore'] });
    return [...new Set(raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean))];
  } catch {
    return [];
  }
}

const allCandidates = [
  ...walk(path.join(root, 'src')),
  ...walk(path.join(root, 'base44', 'functions')),
  ...walk(path.join(root, 'base44', 'entities')),
].filter(f => /\.(jsx?|tsx?|jsonc?|md)$/i.test(f));

let files;
if (full) {
  files = allCandidates;
} else {
  const changed = new Set(changedFiles().map(f => path.resolve(root, f)));
  files = allCandidates.filter(f => changed.has(path.resolve(f)));
  if (files.length === 0) files = allCandidates.filter(f => /SECURITY_PROTOCOL|AGENTS|security-sentinel/.test(f));
}

const patterns = [
  { sev: 'HIGH', re: /asServiceRole/g, msg: 'Service-role usage requires explicit auth/trust verification, canonical reload, authorization, and allowlisted writes.', rule: 'SERVICE_ROLE_REVIEW' },
  { sev: 'HIGH', re: /\.create\s*\(/g, msg: 'Create operation: verify caller cannot spoof owner/identity/org/status and RLS is appropriate.', rule: 'CREATE_REVIEW' },
  { sev: 'HIGH', re: /\.update\s*\(/g, msg: 'Update operation: verify ownership/org authorization and protected fields.', rule: 'UPDATE_REVIEW' },
  { sev: 'HIGH', re: /\.delete\s*\(/g, msg: 'Delete operation: verify authorization and canonical-record deletion policy.', rule: 'DELETE_REVIEW' },
  { sev: 'MEDIUM', re: /\.filter\s*\(\s*\{\s*\}\s*[,)]/g, msg: 'Unrestricted entity query. Confirm RLS/public allowlisting prevents data enumeration.', rule: 'UNRESTRICTED_FILTER' },
  { sev: 'HIGH', re: /dangerouslySetInnerHTML/g, msg: 'Potential XSS surface. Confirm content sanitization and trusted source.', rule: 'DANGEROUS_HTML' },
  { sev: 'MEDIUM', re: /window\.location\.(?:href|assign|replace)\s*=\s*[^;]+/g, msg: 'Redirect/navigation assignment. Confirm destination is constrained and not attacker-controlled.', rule: 'REDIRECT_REVIEW' },
  { sev: 'MEDIUM', re: /Deno\.env\.get\s*\(|secrets\.get\s*\(/g, msg: 'Secret access present. Confirm secret is never returned/logged/exposed to client.', rule: 'SECRET_REVIEW' },
  { sev: 'HIGH', re: /user\.email/g, msg: 'Email is referenced. Confirm it is not being used as permanent identity/ownership when gain_id is required.', rule: 'EMAIL_IDENTITY_REVIEW' },
  { sev: 'HIGH', re: /gain_id\s*[:=]\s*(?:body|data|form|payload|req|request)\b/g, msg: 'Potential caller-controlled gain_id. Permanent identity must be resolved server-side.', rule: 'CALLER_GAIN_ID' },
  { sev: 'HIGH', re: /(?:org_role|role|status|listing_status|claim_status|verification_status|featured|membership_plan|price|amount)\s*[:=]\s*(?:body|data|form|payload|req|request)\b/g, msg: 'Potential caller-controlled protected field. Verify server derives/allowlists this value.', rule: 'PROTECTED_FIELD_INPUT' },
  { sev: 'MEDIUM', re: /http:\/\//g, msg: 'Insecure HTTP URL present. Confirm it is intentional and not used for sensitive redirects/webhooks.', rule: 'HTTP_URL' },
  { sev: 'MEDIUM', re: /console\.(?:log|error|warn)\([^\n]*(?:token|secret|password|stripe|email)/gi, msg: 'Logging may include sensitive context. Confirm no secrets/PII are emitted.', rule: 'SENSITIVE_LOGGING' },
];

for (const file of files) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const rel = path.relative(root, file);
  const lines = text.split(/\r?\n/);
  for (const p of patterns) {
    for (let i = 0; i < lines.length; i++) {
      p.re.lastIndex = 0;
      if (p.re.test(lines[i])) add(p.sev, rel, i + 1, p.msg, p.rule);
    }
  }

  if (rel.startsWith('base44/functions/')) {
    const usesService = /asServiceRole/.test(text);
    const hasAuth = /auth\.me\s*\(/.test(text);
    const isWebhook = /stripe-signature|webhook|signature/i.test(text);
    if (usesService && !hasAuth && !isWebhook) add('CRITICAL', rel, 1, 'Service-role function has no obvious authenticated-user or signed-webhook trust check.', 'SERVICE_ROLE_NO_TRUST_GATE');
    if (/\.create\s*\(\s*(?:body|data|payload|form)\b/.test(text) || /\.update\s*\([^,]+,\s*(?:body|data|payload|form)\b/.test(text)) {
      add('CRITICAL', rel, 1, 'Caller-controlled object appears to be written directly. Construct an allowlisted safe object instead.', 'DIRECT_CALLER_WRITE');
    }
  }

  if (rel.startsWith('base44/entities/')) {
    const sensitive = /(email|phone|token|secret|stripe|billing|crm|admin_notes|password|claim|message|conversation|application)/i.test(text);
    if (sensitive && !/"rls"\s*:/.test(text)) add('HIGH', rel, 1, 'Sensitive-looking entity has no obvious entity-level RLS declaration.', 'SENSITIVE_ENTITY_NO_RLS');
  }
}

const severityRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
findings.sort((a,b) => severityRank[a.severity] - severityRank[b.severity] || a.file.localeCompare(b.file) || a.line - b.line);

const counts = Object.fromEntries(['CRITICAL','HIGH','MEDIUM','LOW'].map(s => [s, findings.filter(f => f.severity === s).length]));
console.log(`\nGAIN Security Sentinel (${full ? 'full repository' : 'changed files'})`);
console.log(`Scanned ${files.length} files`);
console.log(`CRITICAL ${counts.CRITICAL} | HIGH ${counts.HIGH} | MEDIUM ${counts.MEDIUM} | LOW ${counts.LOW}\n`);

const maxPrint = full ? 250 : 120;
for (const f of findings.slice(0, maxPrint)) console.log(`[${f.severity}] ${f.file}:${f.line} ${f.rule} - ${f.message}`);
if (findings.length > maxPrint) console.log(`... ${findings.length - maxPrint} more findings omitted from console output.`);

const reportDir = path.join(root, 'security-reports');
fs.mkdirSync(reportDir, { recursive: true });
const report = {
  generated_at: new Date().toISOString(),
  mode: full ? 'full' : 'changed',
  scanned_files: files.length,
  counts,
  findings,
};
fs.writeFileSync(path.join(reportDir, 'latest.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(reportDir, 'latest.md'), `# GAIN Security Sentinel\n\nMode: ${report.mode}\n\nScanned files: ${files.length}\n\n- CRITICAL: ${counts.CRITICAL}\n- HIGH: ${counts.HIGH}\n- MEDIUM: ${counts.MEDIUM}\n- LOW: ${counts.LOW}\n\n${findings.map(f => `- **${f.severity}** \`${f.file}:${f.line}\` \`${f.rule}\` — ${f.message}`).join('\n')}\n`);

if (counts.CRITICAL > 0) process.exit(2);
if (process.env.SECURITY_FAIL_ON_HIGH === '1' && counts.HIGH > 0) process.exit(3);
process.exit(0);
