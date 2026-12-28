import { createClientFromRequest } from 'npm:@base44/sdk@0.8.57';
import { secrets } from 'base44:runtime';
import { sign } from '../../shared/crmDirectCore.ts';

// Sends admin tasks to the CRM task list. Signed with the same HMAC scheme as the
// people/organization pipe, but to its own endpoint, so a CRM refusal here can
// never touch identity or permission records.
const MAX_PER_RUN = 20;
const STATUSES = ['open', 'in_progress', 'done'];
const PRIORITIES = ['low', 'normal', 'high'];

function taskPayload(task) {
  return {
    schema_version: 1,
    source_app: 'gain_power',
    kind: 'task',
    source_record_id: task.id,
    title: String(task.title || '').trim().slice(0, 200),
    notes: String(task.notes || '').slice(0, 4000),
    status: STATUSES.includes(task.status) ? task.status : 'open',
    priority: PRIORITIES.includes(task.priority) ? task.priority : 'normal',
    due_date: task.due_date || '',
    assigned_to: String(task.assigned_to || '').slice(0, 200),
    updated_at: new Date(task.updated_date || Date.now()).toISOString(),
  };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const url = secrets.get('CRM_TASK_URL');
    const secret = secrets.get('CRM_TASK_SECRET');
    // Dormant until the CRM task endpoint exists: the app keeps working, nothing is lost.
    if (!url || !secret) return Response.json({ success: true, configured: false, pushed: 0, failed: 0 });
    if (!/^https:\/\//i.test(url) || /^https:\/\/[^/]*@/.test(url)) {
      return Response.json({ error: 'CRM_TASK_URL must be an https URL without credentials' }, { status: 500 });
    }

    const entities = base44.asServiceRole.entities;
    const pending = await entities.AdminTask.filter({ sync_dirty: true }, '-created_date', MAX_PER_RUN);

    let pushed = 0;
    const failures = [];
    for (const task of pending) {
      const raw = JSON.stringify(taskPayload(task));
      const timestamp = String(Date.now());
      const signature = await sign(secret, timestamp, raw);
      try {
        const response = await fetch(url, {
          method: 'POST',
          redirect: 'manual',
          signal: AbortSignal.timeout(10000),
          headers: {
            'Content-Type': 'application/json',
            'X-CRM-Source': 'gain_power',
            'X-CRM-Timestamp': timestamp,
            'X-CRM-Signature': signature,
          },
          body: raw,
        });
        const body = await response.json().catch(() => ({}));
        if (!response.ok || body.success !== true) throw new Error(String(body.error || `crm_${response.status}`));
        await entities.AdminTask.update(task.id, {
          sync_dirty: false,
          crm_synced_at: new Date().toISOString(),
          crm_task_id: String(body.task_id || '').slice(0, 200),
          crm_error: '',
        });
        pushed += 1;
      } catch (e) {
        const message = String(e?.message || 'crm_push_failed').slice(0, 300);
        failures.push({ id: task.id, error: message });
        await entities.AdminTask.update(task.id, { crm_error: message });
      }
    }

    return Response.json({ success: true, configured: true, pushed, failed: failures.length, failures });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}