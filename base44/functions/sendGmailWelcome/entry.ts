import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';

// Gmail SHARED connector: the app builder's Gmail account sends on behalf of the app.
const BRAND = 'GAIN Power';
const APP_URL = 'https://gainpower.org';
const LOGO_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/4a81fd5c4_12ccf7gainpowericonfavicon.png';

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// UTF-8 -> standard base64 (safe for non-ASCII names and body content)
function b64(input) {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function wrapBase64(b64Str) {
  return (b64Str.match(/.{1,64}/g) || [b64Str]).join('\n');
}

// RFC 2822 message -> base64url string for Gmail's messages.send `raw` field
function base64urlRaw(str) {
  return b64(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// RFC 2047 encode a header value if it contains non-ASCII characters
function rfc2047(subject) {
  if (/^[\x00-\x7F]*$/.test(subject)) return subject;
  return '=?UTF-8?B?' + b64(subject) + '?=';
}

function welcomeHtml(name) {
  const safe = escapeHtml(name);
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Welcome to ${BRAND}</title></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000000;">
  <div style="background:#111111;padding:24px 16px;text-align:center;">
    <img src="${LOGO_URL}" alt="${BRAND}" height="40" style="height:40px;display:inline-block;vertical-align:middle;border:0;" />
    <span style="color:#ffffff;font-weight:bold;font-size:20px;vertical-align:middle;margin-left:8px;">${BRAND}</span>
  </div>
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
    <h1 style="font-size:28px;font-weight:bold;color:#000000;margin:0 0 8px;">Welcome, ${safe}!</h1>
    <p style="font-size:16px;color:#000000;margin:0 0 20px;">You are approved. You are now part of the pro-democracy professional network.</p>
    <p style="font-size:15px;color:#000000;line-height:1.6;margin:0 0 20px;">A few quick steps will help you get the most out of ${BRAND}:</p>
    <ul style="font-size:15px;color:#000000;line-height:1.6;padding-left:20px;margin:0 0 24px;">
      <li><strong>Add a headshot</strong> so members recognize you.</li>
      <li><strong>List your skills</strong> so organizations and peers can find you.</li>
      <li><strong>Explore jobs and events</strong> in the directory and community feed.</li>
    </ul>
    <p style="text-align:center;margin:0 0 24px;">
      <a href="${APP_URL}/GettingStarted" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:24px;font-size:15px;">Open your dashboard</a>
    </p>
    <p style="font-size:14px;color:#000000;margin:0 0 8px;">If the button does not work, copy this link: ${APP_URL}/GettingStarted</p>
  </div>
  <div style="border-top:1px solid #e5e7eb;padding:20px;text-align:center;font-size:12px;color:#000000;">
    <p style="margin:0;">Sent by ${BRAND}. You received this because your member profile was approved.</p>
    <p style="margin:8px 0 0;">&copy; 2026 ${BRAND}. ${APP_URL}</p>
  </div>
</body></html>`;
}

function welcomeText(name) {
  return `Welcome to ${BRAND}, ${name}!

You are approved. You are now part of the pro-democracy professional network.

A few quick steps will help you get the most out of ${BRAND}:
- Add a headshot so members recognize you.
- List your skills so organizations and peers can find you.
- Explore jobs and events in the directory and community feed.

Open your dashboard: ${APP_URL}/GettingStarted

Sent by ${BRAND}. You received this because your member profile was approved.
${APP_URL}`;
}

function buildRawMime(to, subject, html, text) {
  const boundary = 'gainwelcome_' + Math.random().toString(36).slice(2);
  const lines = [];
  lines.push('To: ' + to);
  lines.push('Subject: ' + rfc2047(subject));
  lines.push('MIME-Version: 1.0');
  lines.push('Content-Type: multipart/alternative; boundary=' + boundary);
  lines.push('');
  lines.push('--' + boundary);
  lines.push('Content-Type: text/plain; charset=UTF-8');
  lines.push('Content-Transfer-Encoding: base64');
  lines.push('');
  lines.push(wrapBase64(b64(text)));
  lines.push('--' + boundary);
  lines.push('Content-Type: text/html; charset=UTF-8');
  lines.push('Content-Transfer-Encoding: base64');
  lines.push('');
  lines.push(wrapBase64(b64(html)));
  lines.push('--' + boundary + '--');
  return lines.join('\n');
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // This function sends mail from the app owner's own Gmail account, so only the
    // admin automation that owns the approval workflow may invoke it. Without this
    // gate anyone could mail-bomb approved members from GAIN Power's identity.
    if (!(await requireAdminAutomation(base44))) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));

    // Dry-run mode: return the composed message without connecting to Gmail.
    // Lets admins preview the welcome content without sending real mail.
    if (body && body.dry_run) {
      const sampleName = body.name || 'Friend';
      const subject = 'Welcome to ' + BRAND + ', ' + sampleName + '!';
      return Response.json({
        ok: true,
        dry_run: true,
        subject,
        from_brand: BRAND,
        html_preview: welcomeHtml(sampleName).slice(0, 400),
        text_preview: welcomeText(sampleName).slice(0, 200)
      });
    }

    const entity_id = body && body.entity_id;
    if (!entity_id) return Response.json({ error: 'entity_id required' }, { status: 400 });

    // Re-read the canonical profile; never trust caller-supplied payloads for sends.
    const profile = await base44.asServiceRole.entities.MemberProfile.get(entity_id).catch(() => null);
    if (!profile) return Response.json({ ok: true, skipped: true, reason: 'profile_not_found' });
    if (profile.status !== 'approved') return Response.json({ ok: true, skipped: true, reason: 'not_approved' });
    // One welcome per member: a recorded send marker makes replays no-ops.
    const prior = await base44.asServiceRole.entities.WelcomeEmailLog
      .filter({ profile_id: entity_id }, null, 1)
      .catch(() => []);
    if (prior.length) return Response.json({ ok: true, skipped: true, reason: 'already_sent' });

    const to = profile.user_email;
    if (!to) return Response.json({ ok: true, skipped: true, reason: 'no_email' });

    const name = profile.full_name || 'friend';
    const subject = 'Welcome to ' + BRAND + ', ' + name + '!';
    const html = welcomeHtml(name);
    const text = welcomeText(name);
    const raw = base64urlRaw(buildRawMime(to, subject, html, text));

    const connection = await base44.asServiceRole.connectors.getConnection('gmail');
    const accessToken = connection && connection.accessToken;
    if (!accessToken) return Response.json({ error: 'gmail_not_connected' }, { status: 412 });

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw })
    });
    if (!res.ok) {
      const details = await res.text();
      return Response.json({ error: 'gmail_send_failed', status: res.status, details }, { status: 502 });
    }
    const data = await res.json();
    await base44.asServiceRole.entities.WelcomeEmailLog
      .create({ profile_id: entity_id, user_email: to, sent_at: new Date().toISOString(), message_id: data.id })
      .catch(() => {});
    return Response.json({ ok: true, sent: true, message_id: data.id, to });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}