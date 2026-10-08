// Best-effort push of admin/staff alerts to the GAINiverse CRM (receiveGainPowerNotification).
// Never throws and never blocks the calling flow. Dormant until both secrets are set:
//   CRM_NOTIFY_URL    e.g. https://tasteful-gain-power-pulse.base44.app/functions/receiveGainPowerNotification
//   CRM_NOTIFY_SECRET must equal WEBHOOK_SECRET_GAINPOWER in the CRM app
// Only send staff-facing alerts here. Never member DMs, comments or other private content.

export interface CrmAlert {
  kind: string;
  title: string;
  body?: string;
  link_url?: string;
  external_id?: string;
  metadata?: Record<string, unknown>;
}

export async function pushToCrm(alert: CrmAlert): Promise<boolean> {
  try {
    const url = Deno.env.get('CRM_NOTIFY_URL');
    const secret = Deno.env.get('CRM_NOTIFY_SECRET');
    if (!url || !secret) return false;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_app: 'gainpower', secret, ...alert }),
    });
    if (!res.ok) console.error('pushToCrm non-OK response:', res.status);
    return res.ok;
  } catch (e) {
    console.error('pushToCrm failed:', (e as Error)?.message);
    return false;
  }
}
