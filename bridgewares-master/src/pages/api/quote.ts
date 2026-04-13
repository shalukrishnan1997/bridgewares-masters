export const prerender = false;

import type { APIRoute } from 'astro';
// Cloudflare Workers bindings (secrets + vars from dashboard / .dev.vars)
import { env as cfEnv } from 'cloudflare:workers';

type CfQuoteEnv = {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  /** Verified sender in Resend, e.g. Bridgewares <rfq@yourdomain.com> */
  QUOTE_FROM_EMAIL?: string;
  /** Inbox for RFQs (default info@bridgewares.com) */
  QUOTE_TO_EMAIL?: string;
};

const LIMITS = {
  name: 120,
  email: 254,
  company: 200,
  phone: 40,
  product: 300,
  volume: 200,
  destination: 200,
  certs: 300,
  timeline: 200,
  message: 8000,
  turnstileToken: 4000,
} as const;

const DEFAULT_TO = 'info@bridgewares.com';

function sliceField(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBodies(fields: {
  name: string;
  email: string;
  company: string;
  phone: string;
  product: string;
  volume: string;
  destination: string;
  certs: string;
  timeline: string;
  message: string;
}): { text: string; html: string } {
  const text = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Company: ${fields.company || '—'}`,
    `Phone: ${fields.phone || '—'}`,
    '',
    `Product / grade: ${fields.product || '—'}`,
    `Volume: ${fields.volume || '—'}`,
    `Destination: ${fields.destination || '—'}`,
    `Certificates / inspection: ${fields.certs || '—'}`,
    `Timeline / incoterms: ${fields.timeline || '—'}`,
    '',
    fields.message || '',
  ].join('\n');

  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 12px 4px 0;vertical-align:top;font-weight:600">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(value || '—')}</td></tr>`;

  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.5;color:#1c1917">
<p style="margin:0 0 12px">New B2B quote request from <strong>${escapeHtml(fields.name)}</strong> (${escapeHtml(fields.email)}).</p>
<table style="border-collapse:collapse">${row('Company', fields.company)}${row('Phone', fields.phone)}${row('Product / grade', fields.product)}${row('Volume', fields.volume)}${row('Destination', fields.destination)}${row('Certificates', fields.certs)}${row('Timeline', fields.timeline)}</table>
${fields.message ? `<p style="margin-top:16px"><strong>Additional details</strong></p><pre style="white-space:pre-wrap;font-family:inherit;margin:0">${escapeHtml(fields.message)}</pre>` : ''}
</body></html>`;

  return { text, html };
}

function validEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function verifyTurnstile(
  secret: string,
  token: string,
  remoteip: string | undefined
): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteip) body.set('remoteip', remoteip);
  const res = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }
  );
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

async function sendResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      reply_to: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });
  return res.ok;
}

export const POST: APIRoute = async ({ request }) => {
  const jsonHeaders = { 'Content-Type': 'application/json' } as const;
  const env = cfEnv as CfQuoteEnv;

  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY) {
    return new Response(JSON.stringify({ error: 'Service not configured' }), {
      status: 503,
      headers: jsonHeaders,
    });
  }

  if (!env.QUOTE_FROM_EMAIL?.trim()) {
    return new Response(JSON.stringify({ error: 'Service not configured' }), {
      status: 503,
      headers: jsonHeaders,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  if (!body || typeof body !== 'object') {
    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const o = body as Record<string, unknown>;
  const turnstileToken = sliceField(o.turnstileToken, LIMITS.turnstileToken);
  const name = sliceField(o.name, LIMITS.name);
  const email = sliceField(o.email, LIMITS.email);
  const company = sliceField(o.company, LIMITS.company);
  const phone = sliceField(o.phone, LIMITS.phone);
  const product = sliceField(o.product, LIMITS.product);
  const volume = sliceField(o.volume, LIMITS.volume);
  const destination = sliceField(o.destination, LIMITS.destination);
  const certs = sliceField(o.certs, LIMITS.certs);
  const timeline = sliceField(o.timeline, LIMITS.timeline);
  const message = sliceField(o.message, LIMITS.message);

  if (!name || !email || !company || !product) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  if (!validEmail(email)) {
    return new Response(JSON.stringify({ error: 'Invalid email' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  if (!turnstileToken) {
    return new Response(JSON.stringify({ error: 'Verification required' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const remoteIp =
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim();

  const turnstileOk = await verifyTurnstile(
    env.TURNSTILE_SECRET_KEY,
    turnstileToken,
    remoteIp || undefined
  );
  if (!turnstileOk) {
    return new Response(JSON.stringify({ error: 'Verification failed' }), {
      status: 403,
      headers: jsonHeaders,
    });
  }

  const { text, html } = buildBodies({
    name,
    email,
    company,
    phone,
    product,
    volume,
    destination,
    certs,
    timeline,
    message,
  });

  const to = (env.QUOTE_TO_EMAIL || DEFAULT_TO).trim();
  const subject = `Bridgewares RFQ — ${name}`;

  const sent = await sendResend({
    apiKey: env.RESEND_API_KEY,
    from: env.QUOTE_FROM_EMAIL.trim(),
    to,
    replyTo: email,
    subject,
    text,
    html,
  });

  if (!sent) {
    return new Response(JSON.stringify({ error: 'Could not send message' }), {
      status: 502,
      headers: jsonHeaders,
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: jsonHeaders,
  });
};
