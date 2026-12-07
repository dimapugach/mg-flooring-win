// Vercel function: validates a request and emails it through Resend.
// Env: RESEND_API_KEY, QUOTE_TO_EMAIL, QUOTE_FROM_EMAIL (a sender on a domain verified in Resend)
const FIELDS: [string, string, number][] = [
  ['name', 'Full name', 200], ['phone', 'Phone', 60], ['email', 'Email', 200], ['address', 'Project address', 200],
  ['flooring', 'Flooring type', 80], ['sqft', 'Square footage', 20], ['budget', 'Budget', 80], ['start', 'Preferred start', 20],
  ['description', 'Description', 3000],
];
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const hits = new Map<string, number[]>(); // best-effort rate limit per server instance

const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const fail = (status: number, error: string) => reply(status, { ok: false, error });

export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get('content-length') || 0) > 4_500_000) return fail(413, 'The photos are too large. Please send fewer.');
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return fail(403, 'Request blocked.');

  let form: FormData;
  try { form = await request.formData(); } catch { return fail(400, 'The form could not be read.'); }
  const get = (k: string) => String(form.get(k) ?? '').trim();

  // spam traps: hidden field filled, or submitted faster than a person can type
  if (get('company_website') || Number(get('elapsed')) < 3000) return fail(400, 'Request blocked. Please wait a moment and try again.');
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const recent = (hits.get(ip) || []).filter((t) => Date.now() - t < 600_000);
  if (recent.length >= 5) return fail(429, 'Too many requests. Please try again later.');

  if (!get('name')) return fail(400, 'Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))) return fail(400, 'Please enter a valid email address.');
  if (get('kind') === 'quote' && get('phone').replace(/\D/g, '').length < 10) return fail(400, 'Please enter a 10-digit phone number.');
  if (get('consent') !== 'yes') return fail(400, 'Please tick the consent box.');
  for (const [k, label, max] of FIELDS) if (get(k).length > max) return fail(400, `${label} is too long.`);

  const files = form.getAll('photos').filter((f): f is File => typeof f !== 'string' && f.size > 0);
  if (files.length > 5) return fail(400, 'Please send no more than 5 photos.');
  if (files.some((f) => !TYPES.includes(f.type))) return fail(400, 'Photos must be JPG, PNG or WebP.');
  if (files.reduce((n, f) => n + f.size, 0) > 4_000_000) return fail(413, 'The photos are too large. Please send fewer.');

  const { RESEND_API_KEY, QUOTE_TO_EMAIL, QUOTE_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !QUOTE_TO_EMAIL || !QUOTE_FROM_EMAIL) return fail(503, 'Online requests are not connected yet. Please contact us on Facebook.');

  const attachments = await Promise.all(files.map(async (f, i) => ({
    filename: `photo-${i + 1}.${f.type.split('/')[1]}`,
    content: Buffer.from(await f.arrayBuffer()).toString('base64'),
  })));
  const text = FIELDS.filter(([k]) => get(k)).map(([k, label]) => `${label}: ${get(k)}`).join('\n') + '\nConsent: yes';

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: QUOTE_FROM_EMAIL, to: [QUOTE_TO_EMAIL], reply_to: get('email'), subject: `Website ${get('kind') === 'contact' ? 'message' : 'quote request'} from ${get('name').replace(/\s+/g, ' ')}`, text, attachments }),
    });
    if (!res.ok) { console.error('Resend error', res.status, await res.text()); return fail(502, 'Your request was not sent. Please try again.'); }
  } catch (e) {
    console.error(e);
    return fail(502, 'Your request was not sent. Please try again.');
  }
  hits.set(ip, [...recent, Date.now()]);
  return reply(200, { ok: true });
}
