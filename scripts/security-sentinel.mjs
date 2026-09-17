#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const full = process.argv.includes('--full');
const findings = [];
const codeExt = /\.(jsx?|tsx?)$/i;

function add(severity, file, line, message, rule) {
  findings.push({ severity, file, line, message, rule });
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', 'security-reports'].includes(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function gitNames(command) {
  try {
    return execSync(command, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  } catch { return []; }
}

function changedFiles() {
  const names = new Set([
    ...gitNames('git diff --name-only'),
    ...gitNames('git diff --cached --name-only'),
    ...gitNames('git diff-tree --no-commit-id --name-only -r HEAD'),
  ]);
  try {
    const status = execSync('git status --porcelain', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const row of status.split(/\r?\n/)) {
      if (!row.trim()) continue;
      const name = row.slice(3).trim().split(' -> ').pop();
      if (name) names.add(name);
    }
  } catch {}
  return [...names];
}

const allCandidates = [
  ...walk(path.join(root, 'src')),
  ...walk(path.join(root, 'base44', 'functions')),
  ...walk(path.join(root, 'base44', 'entities')),
].filter(f => /\.(jsx?|tsx?|jsonc?)$/i.test(f));

let files;
if (full) {
  files = allCandidates;
} else {
  const changed = new Set(changedFiles().map(f => path.resolve(root, f)));
  files = allCandidates.filter(f => changed.has(path.resolve(f)));
}

const codePatterns = [
  { sev: 'HIGH', re: /asServiceRole/g, msg: 'Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.', rule: 'SERVICE_ROLE_REVIEW' },
  { sev: 'HIGH', re: /\.create\s*\(/g, msg: 'Create operation: verify ownership, identity, org scope, status, and RLS.', rule: 'CREATE_REVIEW' },
  { sev: 'HIGH', re: /\.update\s*\(/g, msg: 'Update operation: verify ownership/org authorization and protected fields.', rule: 'UPDATE_REVIEW' },
  { sev: 'HIGH', re: /\.delete\s*\(/g, msg: 'Delete operation: verify authorization and canonical-record deletion policy.', rule: 'DELETE_REVIEW' },
  { sev: 'MEDIUM', re: /\.filter\s*\(\s*\{\s*\}\s*[,)]/g, msg: 'Unrestricted entity query. Confirm RLS/public allowlisting prevents enumeration.', rule: 'UNRESTRICTED_FILTER' },
  { sev: 'HIGH', re: /dangerouslySetInnerHTML/g, msg: 'Potential XSS surface. Confirm sanitization and trusted source.', rule: 'DANGEROUS_HTML' },
  { sev: 'MEDIUM', re: /window\.location\.(?:href|assign|replace)\s*=\s*[^;]+/g, msg: 'Redirect assignment. Confirm destination cannot be attacker-controlled.', rule: 'REDIRECT_REVIEW' },
  { sev: 'MEDIUM', re: /Deno\.env\.get\s*\(|secrets\.get\s*\(/g, msg: 'Secret access present. Confirm secret is never returned or logged.', rule: 'SECRET_REVIEW' },
  { sev: 'HIGH', re: /\buser\.email\b/g, msg: 'Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.', rule: 'EMAIL_IDENTITY_REVIEW' },
  { sev: 'CRITICAL', re: /\bgain_id\s*[:=]\s*(?:body|payload|form|requestData|input)\b/g, msg: 'Caller-controlled gain_id detected. Permanent identity must be resolved server-side.', rule: 'CALLER_GAIN_ID' },
  { sev: 'MEDIUM', re: /http:\/\//g, msg: 'Insecure HTTP URL present. Confirm intentional and never used for sensitive redirects/webhooks.', rule: 'HTTP_URL' },
  { sev: 'MEDIUM', re: /console\.(?:log|error|warn)\([^\n]*(?:token|secret|password|stripe)/gi, msg: 'Logging may include secret/payment context. Confirm no credentials are emitted.', rule: 'SENSITIVE_LOGGING' },
  { sev: 'CRITICAL', re: /\b(?:const|let|var)\s+[A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY)[A-Z0-9_]*\s*=\s*["'][A-Za-z0-9_+\/=.-]{24,}["']/g, msg: 'A secret-like variable is assigned a long literal value. Move the value to the platform secret store and rotate it if it was committed.', rule: 'HARDCODED_SECRET_LITERAL' },
];

for (const file of files) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const rel = path.relative(root, file);
  const lines = text.split(/\r?\n/);

  if (codeExt.test(file)) {
    for (const p of codePatterns) {
      for (let i = 0; i < lines.length; i++) {
        p.re.lastIndex = 0;
        if (p.re.test(lines[i])) add(p.sev, rel, i + 1, p.msg, p.rule);
      }
    }

    if (rel.startsWith('base44/functions/')) {
      const usesService = /asServiceRole/.test(text);
      const hasAuth = /auth\.me\s*\(/.test(text) || /requireAdminAutomation\s*\(\s*base44\s*\)/.test(text);
      const hasSignedTrust = /stripe-signature|constructEvent|timingSafe|signature|webhook[_-]?secret|GAIN_ID_GATE_SECRET/i.test(text);
      const hasPublicHardening = /PublicRequestLog|rate.?limit|honeypot/i.test(text);
      const eventStyle = /\{\s*event\s*,|payload\.event|body\.event|event\.entity_name|old_data/.test(text);

      if (usesService && !hasAuth && !hasSignedTrust && !hasPublicHardening) {
        add('HIGH', rel, 1,
          eventStyle
            ? 'Service-role event/automation function has no obvious cryptographic/internal trust gate. Confirm it cannot be invoked by an ordinary client with a spoofed event body.'
            : 'Service-role function has no obvious authenticated-user, signed-caller, or public-abuse trust gate.',
          eventStyle ? 'AUTOMATION_TRUST_REVIEW' : 'SERVICE_ROLE_NO_TRUST_GATE');
      }

      // Machine-detectable likely trust violations: raw request containers written directly.
      if (/\.create\s*\(\s*(?:body|payload|form|requestData|input)\s*\)/.test(text) ||
          /\.update\s*\([^,]+,\s*(?:body|payload|form|requestData|input)\s*\)/.test(text)) {
        add('CRITICAL', rel, 1, 'Raw caller-controlled object appears to be written directly. Construct an allowlisted server-owned object instead.', 'DIRECT_CALLER_WRITE');
      }

      // Service role plus caller-provided protected identity/authorization fields is always blocking.
      if (usesService && /(?:body|payload|form|requestData|input)\.(?:gain_id|org_role|claim_status|verification_status|listing_status|membership_plan|featured)\b/.test(text)) {
        add('CRITICAL', rel, 1, 'Service-role function reads a protected identity/authorization field directly from caller input.', 'CALLER_PROTECTED_FIELD');
      }
    }
  }

  if (rel.startsWith('base44/entities/')) {
    const sensitive = /(email|phone|token|secret|stripe|billing|crm|admin_notes|password|claim|message|conversation|application)/i.test(text);
    if (sensitive && !/"rls"\s*:/.test(text)) {
      add('HIGH', rel, 1, 'Sensitive-looking entity has no obvious entity-level RLS declaration.', 'SENSITIVE_ENTITY_NO_RLS');
    }
    if (/"(admin_notes|stripe_customer_id|stripe_subscription_id|bot_token|verification_code_hash)"\s*:/.test(text) && !/"rls"\s*:/.test(text)) {
      add('CRITICAL', rel, 1, 'Highly sensitive fields appear in an entity with no RLS declaration.', 'HIGHLY_SENSITIVE_ENTITY_NO_RLS');
    }
  }
}

// De-duplicate exact findings.
const unique = [];
const seen = new Set();
for (const f of findings) {
  const key = `${f.severity}|${f.file}|${f.line}|${f.rule}`;
  if (!seen.has(key)) { seen.add(key); unique.push(f); }
}

const severityRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
unique.sort((a,b) => severityRank[a.severity] - severityRank[b.severity] || a.file.localeCompare(b.file) || a.line - b.line);
const counts = Object.fromEntries(['CRITICAL','HIGH','MEDIUM','LOW'].map(s => [s, unique.filter(f => f.severity === s).length]));

console.log(`\nGAIN Security Sentinel (${full ? 'full repository' : 'changed files'})`);
console.log(`Scanned ${files.length} files`);
console.log(`CRITICAL ${counts.CRITICAL} | HIGH ${counts.HIGH} | MEDIUM ${counts.MEDIUM} | LOW ${counts.LOW}\n`);

if (!files.length && !full) console.log('No changed application/security files detected.');
const maxPrint = full ? 200 : 120;
for (const f of unique.slice(0, maxPrint)) console.log(`[${f.severity}] ${f.file}:${f.line} ${f.rule} - ${f.message}`);
if (unique.length > maxPrint) console.log(`... ${unique.length - maxPrint} more findings are in security-reports/latest.md`);

const reportDir = path.join(root, 'security-reports');
fs.mkdirSync(reportDir, { recursive: true });
const report = { generated_at: new Date().toISOString(), mode: full ? 'full' : 'changed', scanned_files: files.length, counts, findings: unique };
fs.writeFileSync(path.join(reportDir, 'latest.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(reportDir, 'latest.md'), `# GAIN Security Sentinel\n\nGenerated: ${report.generated_at}\n\nMode: ${report.mode}\n\nScanned files: ${files.length}\n\n- CRITICAL: ${counts.CRITICAL}\n- HIGH: ${counts.HIGH}\n- MEDIUM: ${counts.MEDIUM}\n- LOW: ${counts.LOW}\n\n${unique.map(f => `- **${f.severity}** \`${f.file}:${f.line}\` \`${f.rule}\` — ${f.message}`).join('\n')}\n`);

if (counts.CRITICAL > 0) process.exit(2);
if (process.env.SECURITY_FAIL_ON_HIGH === '1' && counts.HIGH > 0) process.exit(3);
process.exit(0);
