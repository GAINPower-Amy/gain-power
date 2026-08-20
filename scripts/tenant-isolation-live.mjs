import { createClient } from '@base44/sdk';

const APP_ID = '698df6f8e4033c78a98bc691';
const required = [
  'SECURITY_ORG_A_EMAIL','SECURITY_ORG_A_PASSWORD',
  'SECURITY_ORG_B_EMAIL','SECURITY_ORG_B_PASSWORD',
  'SECURITY_EDITOR_EMAIL','SECURITY_EDITOR_PASSWORD',
  'SECURITY_CANDIDATE_EMAIL','SECURITY_CANDIDATE_PASSWORD',
  'SECURITY_ORG_A_APPLICATION_ID','SECURITY_ORG_A_INTERVIEW_ID','SECURITY_ORG_A_INQUIRY_ID'
];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error('Live tenant-isolation tests require dedicated test accounts/fixtures. Missing:');
  missing.forEach((key) => console.error(`  - ${key}`));
  process.exit(2);
}

async function client(email, password) {
  const c = createClient({ appId: APP_ID });
  await c.auth.loginViaEmailPassword(email, password);
  return c;
}

const A = await client(process.env.SECURITY_ORG_A_EMAIL, process.env.SECURITY_ORG_A_PASSWORD);
const B = await client(process.env.SECURITY_ORG_B_EMAIL, process.env.SECURITY_ORG_B_PASSWORD);
const editor = await client(process.env.SECURITY_EDITOR_EMAIL, process.env.SECURITY_EDITOR_PASSWORD);
const candidate = await client(process.env.SECURITY_CANDIDATE_EMAIL, process.env.SECURITY_CANDIDATE_PASSWORD);

const applicationId = process.env.SECURITY_ORG_A_APPLICATION_ID;
const interviewId = process.env.SECURITY_ORG_A_INTERVIEW_ID;
const inquiryId = process.env.SECURITY_ORG_A_INQUIRY_ID;

const results = [];
async function expectAllowed(name, fn) {
  try { await fn(); results.push({ name, ok: true }); }
  catch (error) { results.push({ name, ok: false, detail: `unexpected denial: ${error?.message || error}` }); }
}
async function expectDenied(name, fn) {
  try { await fn(); results.push({ name, ok: false, detail: 'unexpectedly allowed' }); }
  catch (_) { results.push({ name, ok: true }); }
}

await expectAllowed('Org A admin can read Org A application', () => A.entities.JobApplication.get(applicationId));
await expectDenied('Org B admin cannot read Org A application', () => B.entities.JobApplication.get(applicationId));
await expectDenied('Org editor cannot read sensitive Org A application', () => editor.entities.JobApplication.get(applicationId));
await expectAllowed('Candidate can read their own application', () => candidate.entities.JobApplication.get(applicationId));

await expectAllowed('Org A admin can read Org A interview', () => A.entities.Interview.get(interviewId));
await expectDenied('Org B admin cannot read Org A interview', () => B.entities.Interview.get(interviewId));
await expectDenied('Org editor cannot read Org A interview', () => editor.entities.Interview.get(interviewId));
await expectAllowed('Candidate can read their own interview', () => candidate.entities.Interview.get(interviewId));

await expectAllowed('Org A admin can read Org A marketplace inquiry', () => A.entities.ServiceInquiry.get(inquiryId));
await expectDenied('Org B admin cannot read Org A marketplace inquiry', () => B.entities.ServiceInquiry.get(inquiryId));
await expectDenied('Org editor cannot read Org A marketplace inquiry', () => editor.entities.ServiceInquiry.get(inquiryId));

await expectDenied('Org B cannot mutate Org A application', () => B.entities.JobApplication.update(applicationId, { status: 'reviewing' }));
await expectDenied('Org editor cannot mutate Org A application', () => editor.entities.JobApplication.update(applicationId, { status: 'reviewing' }));
await expectDenied('Candidate cannot mutate hiring-team status', () => candidate.entities.JobApplication.update(applicationId, { status: 'hired' }));

console.log('\nGAIN Power live tenant isolation\n');
for (const result of results) {
  console.log(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` -- ${result.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) process.exit(1);
