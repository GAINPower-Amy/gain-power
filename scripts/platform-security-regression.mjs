#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const APP_NAME = 'GAINPower.app';
const root = process.cwd();
const findings = [];

function add(severity, rule, file, detail) {
  findings.push({ severity, rule, file, detail });
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', 'security-reports'].includes(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function read(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return ''; }
}

function rel(file) { return path.relative(root, file); }

function parseJsonc(file) {
  const raw = read(file)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  try { return JSON.parse(raw); }
  catch (error) {
    add('HIGH', 'SCHEMA_PARSE', rel(file), `Could not parse schema for automated security review: ${error.message}`);
    return null;
  }
}

function isAdminOnly(rule) {
  if (!rule || typeof rule !== 'object') return false;
  return rule.user_condition?.role === 'admin' && Object.keys(rule).length === 1;
}

function fieldIsAdminWriteOnly(field) {
  return isAdminOnly(field?.rls?.write) || isAdminOnly(field?.rls?.update);
}

function fieldHasScopedWriteRule(field) {
  const rule = field?.rls?.write || field?.rls?.update;
  return !!rule && typeof rule === 'object';
}

const srcFiles = walk(path.join(root, 'src')).filter(f => /\.(jsx?|tsx?)$/i.test(f));
const functionFiles = walk(path.join(root, 'base44', 'functions')).filter(f => /\.(jsx?|tsx?)$/i.test(f));
const entityFiles = walk(path.join(root, 'base44', 'entities')).filter(f => /\.jsonc?$/i.test(f));

// 1) Auth0/GAIN ID must be the only credential-issuing login path.
const authForbidden = [
  [/loginViaEmailPassword\s*\(/, 'Base44 email/password login is enabled'],
  [/loginWithProvider\s*\(\s*["']google["']/, 'Direct Google login bypasses the required Auth0/GAIN ID path'],
  [/\.auth\.register\s*\(/, 'Base44-native account registration is enabled'],
  [/\.auth\.verifyOtp\s*\(/, 'Base44-native OTP verification is enabled'],
  [/\.auth\.resendOtp\s*\(/, 'Base44-native OTP flow is enabled'],
];
let ssoSeen = false;
for (const file of srcFiles) {
  const text = read(file);
  if (/loginWithProvider\s*\(\s*["']sso["']/.test(text)) ssoSeen = true;
  for (const [re, detail] of authForbidden) {
    if (re.test(text)) add('CRITICAL', 'AUTH0_ONLY', rel(file), detail);
  }
  if (/path\s*=\s*["']\/(?:forgot-password|reset-password)["']|path=["']\/(?:forgot-password|reset-password)["']/.test(text)) {
    add('HIGH', 'NATIVE_PASSWORD_ROUTE', rel(file), 'Native password-recovery route is present; remove/redirect it when Auth0-only migration is complete.');
  }
}
if (!ssoSeen) add('CRITICAL', 'AUTH0_SSO_MISSING', 'src', 'No loginWithProvider("sso") path was found.');

// 2) Secrets must never be embedded in browser code or committed source.
const hardSecretPatterns = [
  [/\bsk_(?:live|test)_[A-Za-z0-9_-]{12,}\b/g, 'Stripe secret key literal'],
  [/\bwhsec_[A-Za-z0-9_-]{12,}\b/g, 'Stripe webhook secret literal'],
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, 'Private key material'],
  [/\bAKIA[0-9A-Z]{16}\b/g, 'AWS access key literal'],
];
for (const file of [...srcFiles, ...functionFiles]) {
  const text = read(file);
  for (const [re, label] of hardSecretPatterns) {
    re.lastIndex = 0;
    if (re.test(text)) add('CRITICAL', 'HARDCODED_SECRET', rel(file), label);
  }
  if (srcFiles.includes(file) && /STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|ACTBLUE_(?:SECRET|API_KEY)|Deno\.env\.get\s*\(|process\.env\.[A-Z0-9_]*(?:SECRET|PRIVATE|PASSWORD)/i.test(text)) {
    add('CRITICAL', 'CLIENT_SECRET_ACCESS', rel(file), 'Secret-bearing configuration is referenced from browser/client code.');
  }
}

// 3) Entity/RLS and privilege-escalation review.
const sensitiveField = /(email|phone|donor|payer|payment|billing|token|secret|admin_notes|internal_notes|message|application|claim|funder|resume|interview|inquiry|password|stripe_(?:customer|subscription|session|payment|charge|intent|account|secret|webhook))/i;
const forbiddenPaymentField = /^(?:card_?number|pan|cvv|cvc|security_?code|routing_?number|bank_?account_?number|account_?number|ssn|social_?security(?:_?number)?|password|passcode)$/i;
const protectedFields = new Set([
  'claim_status', 'verification_status', 'is_verified', 'membership_plan',
  'stripe_customer_id', 'stripe_subscription_id', 'admin_notes',
  'gain_id', 'auth_user_ids', 'org_role', 'claimed_by_gain_id', 'claimed_by_email',
]);

for (const file of entityFiles) {
  const schema = parseJsonc(file);
  if (!schema) continue;
  const name = schema.name || path.basename(file).replace(/\.jsonc?$/i, '');
  const props = schema.properties || {};
  const rls = schema.rls;
  const sensitive = Object.keys(props).some(k => sensitiveField.test(k));

  if (sensitive && name !== 'User' && !rls) {
    add('HIGH', 'SENSITIVE_ENTITY_NO_RLS', rel(file), `${name} contains sensitive-looking fields but has no entity-level RLS.`);
  }
  if (sensitive && rls?.read === true) {
    const exposedSensitiveFields = Object.entries(props)
      .filter(([fieldName]) => sensitiveField.test(fieldName))
      .filter(([, field]) => !field?.rls?.read)
      .map(([fieldName]) => fieldName);
    if (exposedSensitiveFields.length > 0) {
      add('HIGH', 'SENSITIVE_ENTITY_PUBLIC_READ', rel(file), `${name} allows public read and exposes sensitive-looking fields without field-level read protection: ${exposedSensitiveFields.join(', ')}.`);
    }
  }
  if (rls?.update === true || rls?.delete === true) {
    add('CRITICAL', 'PUBLIC_MUTATION', rel(file), `${name} permits public update/delete.`);
  }

  for (const [fieldName, field] of Object.entries(props)) {
    if (forbiddenPaymentField.test(fieldName)) {
      add('CRITICAL', 'FORBIDDEN_SENSITIVE_DATA', rel(file), `${name}.${fieldName} should not be stored in Base44.`);
    }
    if (protectedFields.has(fieldName)) {
      const entityUpdateAdminOnly = isAdminOnly(rls?.update);
      const scopedOrgRole = name === 'OrgMembership' && fieldName === 'org_role' && fieldHasScopedWriteRule(field);
      if (!entityUpdateAdminOnly && !fieldIsAdminWriteOnly(field) && !scopedOrgRole) {
        add('CRITICAL', 'PROTECTED_FIELD_WRITABLE', rel(file), `${name}.${fieldName} is security-sensitive but lacks an approved scoped write rule.`);
      }
    }
  }

  if (name === 'User' && props.role && !fieldIsAdminWriteOnly(props.role)) {
    add('CRITICAL', 'USER_SELF_PROMOTION', rel(file), 'User.role is not explicitly admin-write-only.');
  }

  if (name === 'Organization') {
    for (const f of ['claim_status', 'verification_status', 'is_verified']) {
      if (props[f] && !isAdminOnly(rls?.update) && !fieldIsAdminWriteOnly(props[f])) {
        add('CRITICAL', 'ORG_CLAIM_ESCALATION', rel(file), `Organization.${f} can inherit a broader organization update rule; protect it at field level.`);
      }
    }
    const updateText = JSON.stringify(rls?.update || {});
    if (/data\.contact_email|created_by_id/.test(updateText)) {
      add('CRITICAL', 'ORG_LEGACY_EDIT_AUTH', rel(file), 'Organization update authorization must not rely on contact_email or record creator.');
    }
    if (!/OrgMembership/.test(updateText) && !isAdminOnly(rls?.update)) {
      add('CRITICAL', 'ORG_MEMBERSHIP_AUTH_MISSING', rel(file), 'Organization update authorization must be scoped through approved OrgMembership rows or GAIN admin.');
    }
  }

  if (name === 'OrgMembership') {
    if (!isAdminOnly(rls?.create)) {
      add('CRITICAL', 'ORG_MEMBERSHIP_SELF_CREATE', rel(file), 'OrgMembership creation must be admin/backend-only; users cannot grant themselves organization access.');
    }
    if (!isAdminOnly(rls?.update)) {
      add('CRITICAL', 'ORG_MEMBERSHIP_SELF_UPDATE', rel(file), 'OrgMembership updates must be admin/backend-only to prevent moving or escalating memberships.');
    }
    if (!isAdminOnly(rls?.delete)) {
      add('CRITICAL', 'ORG_MEMBERSHIP_SELF_DELETE', rel(file), 'OrgMembership deletion must be admin/backend-only.');
    }
  }
}

// 4) Admin/export surfaces require a server-side authorization boundary.
for (const file of functionFiles) {
  const text = read(file);
  const p = rel(file);
  if (/export|bulk|download/i.test(p)) {
    const authenticated = /auth\.me\s*\(/.test(text);
    const adminChecked = /role\s*!==?\s*["']admin["']|role\s*===?\s*["']admin["']|user_condition/i.test(text);
    const trustedSystem = /SYSTEM_FUNCTION_KEY|x-gain-system-key|signature|webhook[_-]?secret/i.test(text);
    const ownershipOrPurchaseChecked = /isCreator/.test(text) && /hasPurchased/.test(text) && /status:\s*["']completed["']/.test(text);
    if (!(authenticated && adminChecked) && !trustedSystem && !(authenticated && ownershipOrPurchaseChecked)) {
      add('HIGH', 'EXPORT_AUTH_REVIEW', p, 'Export/bulk/download backend has no obvious admin, trusted-system, or ownership/purchase authorization gate.');
    }
  }
}
for (const file of srcFiles.filter(f => /admin/i.test(rel(f)))) {
  const text = read(file);
  if (/export|download/i.test(text)) {
    add('MEDIUM', 'ADMIN_EXPORT_SURFACE', rel(file), 'Admin export/download surface exists; verify the underlying entity RLS/backend authorization, not just route hiding.');
  }
}

// 5) Flag suspicious browser writes to protected authorization fields.
for (const file of srcFiles) {
  const lines = read(file).split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/\.update\s*\(/.test(line) && /\b(role|claim_status|verification_status|is_verified|membership_plan|featured)\b/.test(line)) {
      const fileText = read(file);
      const adminPage = /(^|\/)Admin/i.test(rel(file));
      const explicitAdminGuard = /role\s*!==?\s*["']admin["']|role\s*===?\s*["']admin["']|me\?\.role\s*!==?\s*["']admin["']/.test(fileText);
      const severity = adminPage && explicitAdminGuard ? 'MEDIUM' : 'HIGH';
      add(severity, 'CLIENT_PRIVILEGED_WRITE', `${rel(file)}:${i + 1}`, 'Client code updates a protected authorization/status field; data-layer authorization must remain enforced.');
    }
  });
}

// De-duplicate and report.
const rank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
const unique = [];
const seen = new Set();
for (const f of findings) {
  const key = `${f.severity}|${f.rule}|${f.file}|${f.detail}`;
  if (!seen.has(key)) { seen.add(key); unique.push(f); }
}
unique.sort((a, b) => rank[a.severity] - rank[b.severity] || a.file.localeCompare(b.file));
const counts = Object.fromEntries(['CRITICAL','HIGH','MEDIUM','LOW'].map(s => [s, unique.filter(f => f.severity === s).length]));

const report = {
  app: APP_NAME,
  generated_at: new Date().toISOString(),
  counts,
  findings: unique,
};
fs.mkdirSync(path.join(root, 'security-reports'), { recursive: true });
fs.writeFileSync(path.join(root, 'security-reports', 'platform-latest.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(root, 'security-reports', 'platform-latest.md'), `# ${APP_NAME} Platform Security Regression\n\nGenerated: ${report.generated_at}\n\n- CRITICAL: ${counts.CRITICAL}\n- HIGH: ${counts.HIGH}\n- MEDIUM: ${counts.MEDIUM}\n- LOW: ${counts.LOW}\n\n${unique.map(f => `- **${f.severity}** \`${f.rule}\` — \`${f.file}\`: ${f.detail}`).join('\n')}\n`);

console.log(`\n${APP_NAME} platform security regression`);
console.log(`CRITICAL ${counts.CRITICAL} | HIGH ${counts.HIGH} | MEDIUM ${counts.MEDIUM} | LOW ${counts.LOW}\n`);
for (const f of unique) console.log(`[${f.severity}] ${f.rule} ${f.file} - ${f.detail}`);
console.log(`\nReport: security-reports/platform-latest.md`);

if (counts.CRITICAL > 0) process.exit(2);
if (process.env.SECURITY_FAIL_ON_HIGH === '1' && counts.HIGH > 0) process.exit(3);
process.exit(0);
