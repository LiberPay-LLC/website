// POST /api/lead — receives the "Book a Demo" form and forwards it to the CRM.
//
// Written as a Web-standard serverless function (Request → Response), which runs as-is on Vercel
// (/api folder) and with a one-line wrapper on Netlify, Cloudflare or a Node server.
//
// Environment variables (set them on the host, never in the code):
//   LEAD_WEBHOOK_URL    required — the CRM/automation endpoint that receives the lead as JSON
//                       (HubSpot/Salesforce/Pipedrive webhook, Zapier, Make, n8n…). [fill in]
//   LEAD_WEBHOOK_TOKEN  optional — sent as "Authorization: Bearer <token>" to the webhook.
//   ALLOWED_ORIGIN      optional — e.g. https://liberpay.co; requests from other origins are refused.
//
// The form never asks for SSN or banking data, and this handler drops any field it doesn't know.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[0-9+()\-. ]{7,30}$/;
const MAX = 2000; // characters per field

const FIELDS = [
  'firstName', 'lastName', 'email', 'company', 'phone', 'jobTitle', 'employees', 'industry',
  'payrollProvider', 'paymentMethod', 'description', 'message',
];
const REQUIRED = {
  firstName: (v) => v.length > 0,
  lastName: (v) => v.length > 0,
  email: (v) => EMAIL.test(v),
  company: (v) => v.length > 0,
  phone: (v) => PHONE.test(v),
};

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

export async function handleLead(request, env = process.env) {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' }, { Allow: 'POST' });

  const origin = request.headers.get('origin');
  if (env.ALLOWED_ORIGIN && origin && origin !== env.ALLOWED_ORIGIN) return json(403, { error: 'Forbidden' });

  let raw;
  try {
    const text = await request.text();
    if (text.length > 20000) return json(413, { error: 'Payload too large' });
    raw = JSON.parse(text);
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }
  if (!raw || typeof raw !== 'object') return json(400, { error: 'Invalid body' });

  // spam: honeypot filled or sent less than 2.5 s after the page loaded → accept silently, forward nothing
  const started = Number(raw.startedAt);
  if (raw.website || !Number.isFinite(started) || Date.now() - started < 2500) return json(200, { ok: true });

  const lead = {};
  for (const k of FIELDS) lead[k] = typeof raw[k] === 'string' ? raw[k].trim().slice(0, MAX) : '';

  const fields = {};
  for (const [k, ok] of Object.entries(REQUIRED)) if (!ok(lead[k])) fields[k] = 'invalid';
  if (raw.consent !== true) fields.consent = 'required';
  if (Object.keys(fields).length) return json(422, { error: 'Validation failed', fields });

  if (!env.LEAD_WEBHOOK_URL) {
    console.error('[lead] LEAD_WEBHOOK_URL is not set; lead not delivered');
    return json(503, { error: 'Lead destination not configured' });
  }

  const payload = {
    ...lead,
    consent: true,
    source: 'liberpay.co — Book a Demo',
    submittedAt: new Date().toISOString(),
    page: request.headers.get('referer') || '',
    userAgent: request.headers.get('user-agent') || '',
  };

  try {
    const res = await fetch(env.LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${env.LEAD_WEBHOOK_TOKEN}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`webhook ${res.status}`);
  } catch (err) {
    console.error('[lead] delivery failed:', err.message);
    return json(502, { error: 'Could not deliver the request' });
  }
  return json(200, { ok: true });
}

// Vercel (Web-standard function in /api)
export function POST(request) { return handleLead(request); }
export function GET(request) { return handleLead(request); }
