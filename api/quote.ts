// Vercel function: validates a request and passes it to the Google Apps Script in google/quote-form.gs,
// which writes it to a Google Sheet and emails it. Env: SHEETS_WEBHOOK_URL (the script's web app URL).
const FIELDS: [string, string, number][] = [
  ['name', 'Full name', 200], ['phone', 'Phone', 60], ['email', 'Email', 200], ['address', 'Project address', 200],
  ['flooring', 'Flooring type', 80], ['sqft', 'Square footage', 20], ['budget', 'Budget', 80],
  ['description', 'Description', 3000],
];
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAGIC: Record<string, (b: Uint8Array) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/webp': (b) => String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP',
};
const isImage = (type: string, head: Uint8Array) => Boolean(MAGIC[type]?.(head));
const hits = new Map<string, number[]>(); // best-effort rate limit per server instance

const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const fail = (status: number, error: string) => reply(status, { ok: false, error });

export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get('content-length') || 0) > 4_500_000) return fail(413, 'The photos are too large. Please send fewer.');
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && URL.parse(origin)?.host !== host) return fail(403, 'Request blocked.');

  let form: FormData;
  try { form = await request.formData(); } catch { return fail(400, 'The form could not be read.'); }
  const get = (k: string) => String(form.get(k) ?? '').trim();

  // spam traps: hidden field filled, or submitted faster than a person can type
  if (get('company_website') || Number(get('elapsed')) < 3000) return fail(400, 'Request blocked. Please wait a moment and try again.');
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const recent = (hits.get(ip) || []).filter((t) => Date.now() - t < 600_000);
  if (recent.length >= 5) return fail(429, 'Too many requests. Please try again later.');

  if (!get('name')) return fail(400, 'Please enter your name.');
  if (!/^[^\s@,;:<>()"]+@[^\s@,;:<>()"]+\.[^\s@,;:<>()"]+$/.test(get('email'))) return fail(400, 'Please enter a valid email address.');
  if (get('kind') === 'quote' && get('phone').replace(/\D/g, '').length < 10) return fail(400, 'Please enter a 10-digit phone number.');
  if (get('kind') !== 'chat' && get('consent') !== 'yes') return fail(400, 'Please tick the consent box.'); // the chat bubble shows a privacy note instead of a box
  for (const [k, label, max] of FIELDS) if (get(k).length > max) return fail(400, `${label} is too long.`);

  const files = form.getAll('photos').filter((f): f is File => typeof f !== 'string' && f.size > 0);
  if (files.length > 5) return fail(400, 'Please send no more than 5 photos.');
  if (files.some((f) => !TYPES.includes(f.type))) return fail(400, 'Photos must be JPG, PNG or WebP.');
  if (files.reduce((n, f) => n + f.size, 0) > 4_000_000) return fail(413, 'The photos are too large. Please send fewer.');
  // the declared type comes from the sender, so check the first bytes of each file too
  for (const f of files) if (!isImage(f.type, new Uint8Array(await f.slice(0, 12).arrayBuffer()))) return fail(400, 'Photos must be JPG, PNG or WebP.');

  const url = process.env.SHEETS_WEBHOOK_URL?.trim();
  if (!url?.startsWith('https://script.google.com/')) return fail(503, 'Online requests are not connected yet. Please contact us on Facebook.');

  const photos = await Promise.all(files.map(async (f, i) => ({
    name: `photo-${i + 1}.${f.type.split('/')[1]}`,
    type: f.type,
    data: Buffer.from(await f.arrayBuffer()).toString('base64'),
  })));
  const data = { ...Object.fromEntries(FIELDS.map(([k]) => [k, get(k)])), kind: ['contact', 'chat'].includes(get('kind')) ? 'contact' : 'quote', photos };

  hits.set(ip, [...recent, Date.now()]); // count the attempt, even if sending fails

  try {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(30_000) });
    // a wrongly deployed script answers 200 with a Google sign-in page, so require the script's own "ok"
    const result = await res.json() as { ok?: boolean };
    if (!res.ok || !result.ok) throw new Error(`Apps Script refused the request (${res.status})`);
  } catch (e) {
    console.error(e);
    return fail(502, 'Your request was not sent. Please try again.');
  }
  return reply(200, { ok: true });
}
