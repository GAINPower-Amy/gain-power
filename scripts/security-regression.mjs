import fs from 'node:fs';

const failures = [];
const checks = [];
const pass = (name) => checks.push({ name, ok: true });
const fail = (name, detail) => { checks.push({ name, ok: false, detail }); failures.push(`${name}: ${detail}`); };

function read(path) {
  return fs.readFileSync(path, 'utf8');
}
function json(path) {
  return JSON.parse(read(path));
}
function hasEditor(value) {
  return JSON.stringify(value).includes('"editor"');
}
function assert(name, condition, detail = 'assertion failed') {
  condition ? pass(name) : fail(name, detail);
}

const jobApplication = json('base44/entities/JobApplication.jsonc');
const interview = json('base44/entities/Interview.jsonc');
const serviceInquiry = json('base44/entities/ServiceInquiry.jsonc');
const memberProfile = json('base44/entities/MemberProfile.jsonc');
const orgMembership = json('base44/entities/OrgMembership.jsonc');

assert('ATS JobApplication excludes editor role', !hasEditor(jobApplication.rls) && !hasEditor(jobApplication.properties.notes?.rls) && !hasEditor(jobApplication.properties.ai_score?.rls), 'editor still appears in sensitive JobApplication authorization');
assert('ATS Interview excludes editor role', !hasEditor(interview.rls) && !hasEditor(interview.properties.notes?.rls), 'editor still appears in Interview authorization');
assert('Marketplace inquiry excludes editor role', !hasEditor(serviceInquiry.rls), 'editor still appears in ServiceInquiry authorization');
assert('Member gain_id is admin-write only', memberProfile.properties.gain_id?.rls?.write?.user_condition?.role === 'admin', 'MemberProfile.gain_id is not admin-write only');
assert('OrgMembership gain_id is admin-write only', orgMembership.properties.gain_id?.rls?.write?.user_condition?.role === 'admin', 'OrgMembership.gain_id is not admin-write only');
assert('OrgMembership auth_user_ids is admin-write only', orgMembership.properties.auth_user_ids?.rls?.write?.user_condition?.role === 'admin', 'OrgMembership.auth_user_ids is not admin-write only');

const automationProtectedFunctions = [
  'weeklyDigest',
  'sendJobDigests',
  'sendInstantJobAlerts',
  'eventReminder',
  'sendEventReminders',
  'sendExpiryReminder',
  'expireOldJobs',
  'inviteOrgManager',
  'syncOrgJobs',
];
for (const name of automationProtectedFunctions) {
  const source = read(`base44/functions/${name}/entry.ts`);
  // Base44 scheduled/entity automations execute as the user who created the
  // automation. Privileged automations therefore must resolve auth.me() and
  // explicitly require/admin-check that authenticated automation identity.
  assert(
    `${name} requires authenticated admin automation authorization`,
    source.includes('auth.me()') && /role\s*(?:===|!==)\s*['"]admin['"]/.test(source),
    'missing authenticated admin automation boundary'
  );
}

const instantAlerts = read('base44/functions/sendInstantJobAlerts/entry.ts');
assert('Instant job alerts reload canonical Job', instantAlerts.includes('entities.Job.get(entityId)') && !instantAlerts.includes('const job = data'), 'instant job alert hook trusts caller-supplied Job data');

const publicContent = read('base44/functions/getPublicContent/entry.ts');
assert('Public Organization service-role read uses allowlist', publicContent.includes('PUBLIC_ORG_FIELDS') && publicContent.includes("entity === 'Organization'"), 'public organization projection is not allowlisted');

const accessApplication = read('base44/functions/submitAccessApplication/entry.ts');
assert('Access application uses explicit input projection', accessApplication.includes('rawForm') && !accessApplication.includes('AccessApplication.create({\n            ...rawForm'), 'public application endpoint may accept arbitrary caller fields');

const resumeParser = read('base44/functions/parseResume/entry.ts');
const resumeFeedback = read('base44/functions/analyzeResumeFeedback/entry.ts');
assert('Resume parser checks uploader ledger before signing', resumeParser.includes('await callerOwnsPrivateFile(base44, user, file_uri)') && resumeParser.includes('if (!owns)') && resumeParser.indexOf('if (!owns)') < resumeParser.indexOf('CreateFileSignedUrl'), 'parseResume must deny foreign files before signing');
assert('Resume feedback checks uploader ledger before signing', resumeFeedback.includes('await callerOwnsPrivateFile(base44, user, file_uri)') && resumeFeedback.includes('if (!owns)') && resumeFeedback.indexOf('if (!owns)') < resumeFeedback.indexOf('CreateFileSignedUrl'), 'analyzeResumeFeedback must deny foreign files before signing');

const socialShare = read('base44/functions/socialShare/entry.ts');
assert('Social share renderer escapes HTML', socialShare.includes('function escapeHtml') && socialShare.includes('safeTitle'), 'socialShare may interpolate unescaped record content');

const publishCredit = read('base44/functions/enforceJobPublishCredit/entry.ts');
assert('Job credit enforcement re-reads canonical Job', publishCredit.includes('entities.Job.get(jobId)') && publishCredit.includes('publish_credit_consumed_at'), 'job credit enforcement is not canonical/idempotent');
const rfpBroadcast = read('base44/functions/notifyRfpMatches/entry.ts');
assert('RFP broadcast uses canonical idempotency marker', rfpBroadcast.includes('rfp.broadcast_notified_at') && rfpBroadcast.includes('broadcast_notified_at: new Date().toISOString()'), 'RFP broadcast can be replayed');
const badgeAutomation = read('base44/functions/autoAwardBadges/entry.ts');
assert('Badge automation re-reads canonical entities', badgeAutomation.includes('entityId') && badgeAutomation.includes('entities.MemberProfile.get(entityId)') && !badgeAutomation.includes('const { event, data, old_data }'), 'badge automation still trusts caller payload for privileged writes');

const canonicalBadgeHandlers = [
  ['badge_Connection', 'Connection'],
  ['badge_EventRSVP', 'EventRSVP'],
  ['badge_LearningEnrollment', 'LearningEnrollment'],
  ['badge_MemberProfile', 'MemberProfile'],
  ['badge_Referral', 'Referral'],
  ['badge_SkillEndorsement', 'SkillEndorsement'],
  ['badge_ThoughtLeadership', 'ThoughtLeadership'],
  ['badgeProcessor', 'MemberProfile'],
];
for (const [name, entity] of canonicalBadgeHandlers) {
  const source = read(`base44/functions/${name}/entry.ts`);
  assert(`${name} derives eligibility from canonical records`, source.includes(`entities.${entity}.get(`) && !source.includes('const { event, data } = await req.json()'), 'legacy badge handler still trusts caller-supplied event data');
}

const moderation = read('base44/functions/moderateMemberPost/entry.ts');
assert('Member post moderation always re-reads canonical post', moderation.includes('entities.MemberPost.get(postId)') && !moderation.includes('let post = data'), 'moderation can act on caller-supplied post data');

const orgContentNotify = read('base44/functions/notifyOnOrgContent/entry.ts');
assert('Org content notifications use canonical published records', orgContentNotify.includes('entityApi.get(entityId)') && orgContentNotify.includes("record.status !== 'published'") && orgContentNotify.includes("['archived', 'removed'].includes(org.listing_status)"), 'org notification automation trusts caller publication/org state');
assert('Org content notifications are replay safe', orgContentNotify.includes('entities.Notification.filter') && orgContentNotify.includes('if (existing.length) continue'), 'org content notification replay can duplicate alerts');

const paymentReceipt = read('base44/functions/sendPaymentReceipt/entry.ts');
const jobOrderSchema = json('base44/entities/JobOrder.jsonc');
assert('Payment receipt has canonical idempotency marker', paymentReceipt.includes('receipt_sent_at') && jobOrderSchema.properties.receipt_sent_at?.rls?.write?.user_condition?.role === 'admin', 'payment receipt can be replayed or marker is client-writable');

console.log('\nGAIN Power security regression checks\n');
for (const check of checks) {
  console.log(`${check.ok ? 'PASS' : 'FAIL'}  ${check.name}${check.detail ? ` -- ${check.detail}` : ''}`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} checks passed.`);
if (failures.length) process.exit(1);