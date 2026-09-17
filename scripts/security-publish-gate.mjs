#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];
const passes = [];

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(root, p));
const pass = (m) => passes.push(m);
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function gatherEnvRefs() {
  const refs = new Set();
  const base = path.join(root, 'base44', 'functions');
  if (!fs.existsSync(base)) return refs;
  const stack = [base];
  while (stack.length) {
    const dir = stack.pop();
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (/\.(?:ts|js|tsx|jsx)$/.test(e.name)) {
        const text = fs.readFileSync(p, 'utf8');
        for (const m of text.matchAll(/Deno\.env\.get\(['"]([A-Z0-9_]+)['"]\)/g)) refs.add(m[1]);
        for (const m of text.matchAll(/secrets\.get\(['"]([A-Z0-9_]+)['"]\)/g)) refs.add(m[1]);
      }
    }
  }
  return refs;
}

if (!exists('security/secrets-registry.json')) {
  fail('Missing security/secrets-registry.json.');
} else {
  const registry = readJson('security/secrets-registry.json');
  const entries = registry.entries || {};
  const refs = gatherEnvRefs();
  const missing = [...refs].filter((name) => !entries[name]).sort();
  if (missing.length) fail(`Environment-backed configuration referenced in code but missing from registry: ${missing.join(', ')}`);
  else pass(`All ${refs.size} environment-backed configuration names used by backend code are registered.`);

  const rotations = Object.entries(entries).filter(([, meta]) => meta?.rotation_required === true).map(([name]) => name);
  if (rotations.length) fail(`Credential rotation is still required for: ${rotations.join(', ')}.`);
  else pass('No known credential rotations are outstanding.');
}

for (const reportPath of ['security-reports/latest.json', 'security-reports/platform-latest.json']) {
  if (!exists(reportPath)) {
    fail(`Missing ${reportPath}; run the security scans first.`);
    continue;
  }
  const report = readJson(reportPath);
  const critical = Number(report?.counts?.CRITICAL || 0);
  const high = Number(report?.counts?.HIGH || 0);
  if (critical > 0) fail(`${reportPath} contains ${critical} CRITICAL finding(s).`);
  else pass(`${reportPath} has zero CRITICAL findings.`);
  if (high > 0) warn(`${reportPath} contains ${high} HIGH review finding(s). These require triage; not every generic review flag is exploitable.`);
}

console.log('\nGAIN Power publish security gate\n');
for (const m of passes) console.log(`PASS  ${m}`);
for (const m of warnings) console.log(`WARN  ${m}`);
for (const m of errors) console.log(`FAIL  ${m}`);
console.log(`\n${passes.length} passed, ${warnings.length} warning(s), ${errors.length} blocking failure(s).`);

if (errors.length) process.exit(1);
process.exit(0);
