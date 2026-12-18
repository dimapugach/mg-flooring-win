// Browser behaviour. No libraries.
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const preview = document.body.hasAttribute('data-preview');

// menu
const burger = $<HTMLButtonElement>('[data-burger]')!;
const menu = $('[data-nav]')!;
const setMenu = (open: boolean) => { menu.classList.toggle('open', open); burger.closest('.top')?.classList.toggle('menu', open); burger.setAttribute('aria-expanded', String(open)); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setMenu(false); });
$('.skip')!.addEventListener('click', (e) => { e.preventDefault(); const m = $('#main')!; m.tabIndex = -1; m.focus(); });

// single-file preview: show one page at a time
if (preview) {
  const show = () => {
    const name = location.hash.slice(1) || 'home';
    const views = $$('.view');
    const target = views.find((v) => v.dataset.view === name) || views[0];
    views.forEach((v) => (v.hidden = v !== target));
    $$('[data-r]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.r === target.dataset.route!.split('/')[0]));
    scrollTo(0, 0);
  };
  addEventListener('hashchange', show);
  show();
}

// hero slider
const slides = $('[data-slides]');
if (slides) {
  const pics = $$('img', slides);
  const dots = $$('.dots button', slides);
  let i = 0;
  const go = (n: number) => {
    i = (n + pics.length) % pics.length;
    pics.forEach((p, k) => p.classList.toggle('on', k === i));
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
  };
  const auto = () => (calm ? 0 : window.setInterval(() => go(i + 1), 3000));
  let timer = auto();
  const pick = (n: number) => { clearInterval(timer); go(n); timer = auto(); }; // a manual change restarts the countdown
  dots.forEach((d, k) => d.addEventListener('click', () => pick(k)));

  // swipe sideways, or click / tap: left third goes back, the rest goes forward
  const hero = slides.closest<HTMLElement>('.hero')!;
  let start: { x: number; y: number } | null = null;
  hero.addEventListener('pointerdown', (e) => {
    start = e.button === 0 && !(e.target as Element).closest('a,button') ? { x: e.clientX, y: e.clientY } : null;
  });
  hero.addEventListener('pointercancel', () => (start = null)); // the page is scrolling
  hero.addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) pick(i + (dx < 0 ? 1 : -1));
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const r = hero.getBoundingClientRect();
      pick(i + (e.clientX - r.left < r.width / 3 ? -1 : 1));
    }
  });
}

// before / after
$$<HTMLInputElement>('[data-ba]').forEach((r) => r.addEventListener('input', () => r.parentElement!.style.setProperty('--pos', r.value + '%')));

// gallery filters
$$('[data-gallery]').forEach((g) => {
  const buttons = $$('.filters button', g);
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f!;
    $$('figure', g).forEach((fig) => (fig.hidden = f !== 'all' && !fig.dataset.tags!.split('|').includes(f)));
  }));
});

// lightbox with zoom, arrows, swipe, full screen
const box = document.createElement('div');
box.className = 'lightbox';
box.hidden = true;
box.setAttribute('role', 'dialog');
box.setAttribute('aria-modal', 'true');
box.setAttribute('aria-label', 'Photo viewer');
box.innerHTML = '<div class="stage"><img alt=""></div><p></p><div class="ctrl"><button data-a="prev" aria-label="Previous photo">&#8592;</button><button data-a="zoom">Zoom</button><button data-a="full">Full screen</button><button data-a="close">Close</button><button data-a="next" aria-label="Next photo">&#8594;</button></div>';
document.body.appendChild(box);
const big = $<HTMLImageElement>('img', box)!;
let set: HTMLElement[] = [];
let at = 0;
let lastFocus: HTMLElement | null = null;
const paint = () => {
  at = (at + set.length) % set.length;
  big.src = set[at].dataset.full!;
  big.alt = set[at].dataset.alt!;
  $('p', box)!.textContent = `${set[at].dataset.alt} (${at + 1} of ${set.length})`;
  box.classList.remove('zoomed');
};
const shut = () => { box.hidden = true; document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); lastFocus?.focus(); };
document.addEventListener('click', (e) => {
  const t = (e.target as Element).closest<HTMLElement>('[data-full]');
  if (!t) return;
  lastFocus = t;
  set = $$('figure:not([hidden]) [data-full]', t.closest('[data-gallery]')!);
  at = set.indexOf(t);
  box.hidden = false;
  document.body.style.overflow = 'hidden';
  paint();
  $<HTMLButtonElement>('[data-a="close"]', box)!.focus();
});
box.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('[data-a]')?.dataset.a;
  if (a === 'close') shut();
  else if (a === 'prev') { at--; paint(); }
  else if (a === 'next') { at++; paint(); }
  else if (a === 'zoom' || e.target === big) box.classList.toggle('zoomed');
  else if (a === 'full') box.requestFullscreen?.().catch(() => {});
});
addEventListener('keydown', (e) => {
  if (box.hidden) return;
  if (e.key === 'Escape') shut();
  if (e.key === 'ArrowLeft') { at--; paint(); }
  if (e.key === 'ArrowRight') { at++; paint(); }
});
let x0 = 0;
box.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
box.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - x0;
  if (!box.classList.contains('zoomed') && Math.abs(dx) > 50) { at += dx < 0 ? 1 : -1; paint(); }
});

// comparison table columns
const pick = $('[data-pick]');
if (pick) pick.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button');
  if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', String(on));
  $$<HTMLTableRowElement>('[data-compare] tr').forEach((tr) => (tr.cells[Number(b.dataset.col)].hidden = !on));
});

// flooring helper
const helper = $<HTMLFormElement>('[data-helper]');
if (helper) {
  const suggest = () => {
    const v = Object.fromEntries(new FormData(helper)) as Record<string, string>;
    const wet = v.wet === 'yes' || v.room === 'bathroom';
    const m = [
      { n: 'Solid Hardwood', cost: 3, wet: false, pet: 0, rooms: ['living', 'hall'] },
      { n: 'Engineered Hardwood', cost: 3, wet: false, pet: 0, rooms: ['living', 'kitchen'] },
      { n: 'Luxury or SPC Vinyl', cost: 2, wet: true, pet: 2, rooms: ['living', 'kitchen', 'bathroom', 'basement', 'hall', 'office'] },
      { n: 'Tile', cost: 3, wet: true, pet: 2, rooms: ['kitchen', 'bathroom', 'basement', 'hall'] },
      { n: 'Carpet or Carpet Tile', cost: 1, wet: false, pet: 0, rooms: ['living', 'basement', 'office'] },
    ];
    const budget = { low: 1, mid: 2, high: 3 }[v.budget as 'low' | 'mid' | 'high'];
    const best = m
      .filter((x) => x.rooms.includes(v.room) && (!wet || x.wet))
      .map((x) => ({ n: x.n, s: (v.pets === 'yes' ? x.pet * 2 : 0) - Math.abs(x.cost - budget) * 2 - Math.max(0, x.cost - budget) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 2);
    $('.result', helper)!.textContent = best.length
      ? 'Worth considering: ' + best.map((b) => b.n).join(', then ') + '. Confirm the specific product for your room.'
      : 'Ask us. This combination needs a closer look at the room.';
  };
  helper.addEventListener('change', suggest);
  helper.addEventListener('submit', (e) => e.preventDefault());
  suggest();
}

// estimate calculator
const calc = $<HTMLFormElement>('[data-calc]');
if (calc) {
  type T = { id: string; label: string; materialPerSqft: number | null; labourPerSqft: number | null };
  const P = JSON.parse(calc.dataset.pricing!) as { types: T[]; removalPerSqft: number | null; subfloorPerSqft: number | null; perStair: number | null };
  const money = (n: number | null) => (n === null ? 'Price on request' : n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' }));
  const times = (rate: number | null, q: number) => (q === 0 ? 0 : rate === null ? null : rate * q);
  const sum = (list: (number | null)[]) => (list.some((n) => n === null) ? null : (list as number[]).reduce((a, b) => a + b, 0));
  let summary = '';
  const run = () => {
    const d = new FormData(calc);
    const num = (k: string) => Math.max(0, Number(d.get(k)) || 0);
    const t = P.types.find((x) => x.id === d.get('type'))!;
    const area = num('size') * num('rooms');
    const steps = num('stairs');
    const material = d.get('supply') === 'labour' ? 0 : times(t.materialPerSqft, area);
    const labour = times(t.labourPerSqft, area);
    const extras = [times(P.removalPerSqft, d.has('removal') ? area : 0), times(P.subfloorPerSqft, d.has('subfloor') ? area : 0), times(P.perStair, steps)];
    const extra = sum(extras);
    const total = area || steps ? sum([material, labour, extra]) : 0;
    const out: Record<string, string> = {
      area: `${area.toLocaleString('en-CA')} sq ft`,
      material: d.get('supply') === 'labour' ? 'Not included' : money(material),
      labour: money(labour), extra: money(extra), total: money(total),
    };
    for (const k in out) $(`[data-o="${k}"]`)!.textContent = out[k];
    summary = [`Calculator: ${t.label}, ${area} sq ft (${num('rooms')} room(s))`, d.get('supply') === 'labour' ? 'Labour only' : 'Material required', d.has('removal') ? 'Floor removal' : '', d.has('subfloor') ? 'Subfloor preparation' : '', steps ? `${steps} stairs` : ''].filter(Boolean).join('; ');
    calc.dataset.sqft = String(area);
    calc.dataset.label = t.label;
  };
  calc.addEventListener('input', run);
  calc.addEventListener('submit', (e) => e.preventDefault());
  run();
  $('[data-send-estimate]')!.addEventListener('click', () => {
    const data = { flooring: calc.dataset.label!, sqft: calc.dataset.sqft!, description: summary };
    try { sessionStorage.setItem('estimate', JSON.stringify(data)); } catch {}
    fill(data);
  });
}

// quote and contact forms
function fill(data: Record<string, string>) {
  const f = $<HTMLFormElement>('#q-name')?.form;
  if (!f) return;
  for (const k in data) { const el = f.elements.namedItem(k) as HTMLInputElement | null; if (el) el.value = data[k]; }
}
try { const saved = sessionStorage.getItem('estimate'); if (saved) fill(JSON.parse(saved)); } catch {}

async function shrink(file: File): Promise<File> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no()), 'image/jpeg', 0.8));
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

$$<HTMLFormElement>('[data-quote]').forEach((form) => {
  const opened = Date.now();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('.status', form)!;
    const button = $<HTMLButtonElement>('button[type="submit"]', form)!;
    const say = (text: string, kind: string) => { status.textContent = text; status.dataset.kind = kind; };
    if (preview) return say('This is a design preview, so nothing was sent. Sending works after the site is published and email is connected.', 'err');
    button.disabled = true;
    say('Sending…', '');
    try {
      const body = new FormData(form);
      const files = body.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
      if (files.length > 5) throw new Error('Please choose no more than 5 photos.');
      body.delete('photos');
      for (const f of files) body.append('photos', await shrink(f).catch(() => { throw new Error(`Could not read ${f.name}. Please use a JPG or PNG photo.`); }));
      body.set('elapsed', String(Date.now() - opened));
      const res = await fetch('/api/quote', { method: 'POST', body }).catch(() => { throw new Error('Could not reach the server. Check your connection and try again.'); });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.ok !== true) throw new Error(json.error || 'Your request was not sent. Please contact us on Facebook.');
      form.reset();
      try { sessionStorage.removeItem('estimate'); } catch {}
      say(form.dataset.ok || 'Request received. We will be in touch.', 'ok');
      form.dispatchEvent(new Event('sent'));
    } catch (err) {
      say((err as Error).message, 'err');
    } finally {
      button.disabled = false;
    }
  });
});

// chat bubble: opens a small message form that goes to the same email as the quote form
{
  const box = $('[data-chat]');
  if (box) {
    const panel = $('#chat-panel', box)!;
    const toggle = $<HTMLButtonElement>('[data-chat-toggle]', box)!;
    const teaser = $('[data-chat-teaser]', box)!;
    const set = (open: boolean) => {
      panel.hidden = !open; teaser.hidden = true;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) $<HTMLInputElement>('input[name="name"]', panel)?.focus(); else toggle.focus();
    };
    const pop = $('[data-chat-pop]', box)!;
    const closePop = () => { pop.hidden = true; toggle.focus(); };
    $('form', panel)!.addEventListener('sent', () => {
      set(false); $('.status', panel)!.textContent = ''; pop.hidden = false;
      $<HTMLButtonElement>('[data-chat-pop-close]', pop)!.focus();
    });
    $('[data-chat-pop-close]', pop)!.addEventListener('click', closePop);
    pop.addEventListener('click', (e) => { if (e.target === pop) closePop(); });
    toggle.addEventListener('click', () => set(panel.hidden === true));
    $('[data-chat-close]', box)!.addEventListener('click', () => set(false));
    $('[data-chat-dismiss]', box)!.addEventListener('click', () => { teaser.hidden = true; try { sessionStorage.setItem('chat-teaser', '1'); } catch {} });
    addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!pop.hidden) closePop(); else if (!panel.hidden) set(false); });
    let seen = false; try { seen = sessionStorage.getItem('chat-teaser') === '1'; } catch {}
    if (!seen && !preview) setTimeout(() => { if (panel.hidden) { teaser.hidden = false; try { sessionStorage.setItem('chat-teaser', '1'); } catch {} } }, 8000);
  }
}

// gentle reveal for sections below the first screen, and a light parallax
if (!calm && 'IntersectionObserver' in window && !preview) {
  const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -5% 0px' });
  $$('main section').forEach((s) => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('reveal'); io.observe(s); } });
}
if (!calm) {
  const layers = $$('[data-parallax]');
  addEventListener('scroll', () => layers.forEach((l) => {
    const r = l.parentElement!.getBoundingClientRect();
    if (r.height && r.bottom > 0 && r.top < innerHeight) l.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1)}px)`;
  }), { passive: true });
}

// header is see-through only over the home hero
const overHero = () => { const h = $('.hero'); document.body.classList.toggle('over', !!h && h.offsetParent !== null && scrollY < 60); };
addEventListener('scroll', overHero, { passive: true });
addEventListener('hashchange', overHero);
overHero();

// bottom-right arrow: back to the top of the home page
const up = $<HTMLAnchorElement>('[data-top]')!;
const toggleUp = () => { up.hidden = scrollY < 300; };
addEventListener('scroll', toggleUp, { passive: true });
toggleUp();
up.addEventListener('click', (e) => {
  const onHome = preview
    ? ['', '#', '#home'].includes(location.hash)
    : new URL(up.href).pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
  if (onHome) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
});
