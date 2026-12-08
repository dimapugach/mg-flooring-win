import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LuPhone, LuInstagram, LuFacebook, LuMenu, LuFileText, LuRuler, LuHammer, LuCircleCheck, LuMapPin, LuStar, LuArrowRight, LuMail, LuClock, LuArrowUp, LuShieldCheck, LuZap, LuCreditCard, LuBadgeCheck, LuHandCoins, LuMousePointerClick, LuListChecks } from 'react-icons/lu';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import images from './src/images.json';
import { company as co, seo, heroSlides, heroAlt, ownerPhoto, services, projects, reviews, pricing, faq, replacement, brands, financing, type Project, type Service } from './src/content';

const PREVIEW = process.env.PREVIEW === '1' || process.argv.includes('--preview'); // the flag also works on Windows
const OUT = PREVIEW ? 'dist-preview' : 'dist';
const SITE = (process.env.SITE_URL || seo.siteUrl || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '');
const live = services.filter((s) => s.confirmed);
const finReady = Boolean(financing.enabled && financing.partner && financing.applyUrl);
const showFin = finReady || PREVIEW; // unconfirmed financing is visible in the private preview only
const stairs = services.some((s) => s.slug === 'stairs' && s.confirmed);
const CTA = co.freeEstimates ? 'Get a Free Quote' : 'Request a Quote';
const img = images as Record<string, { w: number; h: number; sizes: number[] }>;
if (PREVIEW) for (const k in img) img[k].sizes = [img[k].sizes[Math.min(1, img[k].sizes.length - 1)]];

let base = ''; // relative prefix for the page being rendered
const href = (route: string) => {
  if (PREVIEW) return '#' + (route === 'index' ? 'home' : route.replace('/', '-'));
  return base + route + '.html';
};

function Pic({ slug, alt, sizes = '(min-width: 900px) 33vw, 100vw', eager = false, className = '' }: { slug: string; alt: string; sizes?: string; eager?: boolean; className?: string }) {
  const m = img[slug];
  if (!m) throw new Error('Unknown photo: ' + slug);
  const url = (s: number) => `${base}img/${slug}-${s}.webp`;
  return <img className={className} src={url(m.sizes[Math.min(1, m.sizes.length - 1)])} srcSet={m.sizes.map((s) => `${url(s)} ${s}w`).join(', ')} sizes={sizes} width={m.w} height={m.h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
const full = (slug: string) => `${base}img/${slug}-${img[slug].sizes.at(-1)}.webp`;
const ext = { target: '_blank', rel: 'noopener noreferrer' };
const tel = 'tel:' + co.phone.replace(/[^+\d]/g, '');

const nav: [string, string][] = [['index', 'Home'], ['about', 'About Us'], ['products', 'Products'], ['services', 'Flooring Services'], ['projects', 'Our Projects'], ['before-after', 'Before & After'], ['reviews', 'Reviews'], ['faq', 'FAQ'], ['contact', 'Contact Us']];

const Brand = () => (
  <a className="brand" href={href('index')}>
    <span className="chip"><img className="emblem" src={`${base}img/logo-emblem.webp`} width={322} height={168} alt="" /></span>
    <span className="wordmark">{co.name}</span>
  </a>
);

const Socials = () => (
  <span className="socials">
    <a href={co.instagram} {...ext} aria-label="Instagram"><LuInstagram /></a>
    <a href={co.facebook} {...ext} aria-label="Facebook"><LuFacebook /></a>
  </span>
);

function Header() {
  return (
    <>
    <div className="topbar">
      {co.phone && <a href={tel}><LuPhone /> {co.phone}</a>}
      <span><LuMapPin /> {co.city}, MB</span>
    </div>
    <header className="top">
      <Brand />
      <button className="burger" type="button" aria-label="Menu" aria-expanded="false" data-burger><LuMenu /></button>
      <nav data-nav>
        {nav.map(([r, l]) => <a key={r} href={href(r)} data-r={r}>{l}</a>)}
        {co.phone && <a className="phone" href={tel} aria-label={'Call ' + co.phone}><LuPhone /> <span>{co.phone}</span></a>}
        <Socials />
        <a className="btn" href={href('quote')}>{CTA}</a>
      </nav>
    </header>
    </>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <a className="fulllogo" href={href('index')}><img src={`${base}img/logo-full.webp`} width={655} height={420} alt={`${co.name}, flooring installation service, ${co.city}, ${co.region}`} loading="lazy" /></a>
        <div className="cols">
          <div><h3>Services</h3>{live.map((s) => <a key={s.slug} href={href('services/' + s.slug)}>{s.name}</a>)}<a href={href('floor-replacement')}>Floor Replacement</a></div>
          <div><h3>Explore</h3><a href={href('projects')}>Our Projects</a><a href={href('before-after')}>Before &amp; After</a><a href={href('flooring-comparison')}>Compare Flooring</a><a href={href('estimate')}>Estimate Calculator</a>{showFin && <a href={href('financing')}>Financing</a>}</div>
          <div><h3>Contact Us</h3>{co.phone && <a href={tel}>{co.phone}</a>}{co.email && <a href={'mailto:' + co.email}>{co.email}</a>}<a href={href('quote')}>{CTA}</a><span>{co.serviceArea}</span>{co.hours && <span>{co.hours}</span>}</div>
          <div><h3>Follow Us</h3><Socials /></div>
        </div>
        <p className="legal"><span>© {new Date().getFullYear()} {co.name}. All rights reserved.</span><a href={href('privacy')}>Privacy</a></p>
      </div>
    </footer>
  );
}

const MobileBar = () => (
  <div className="mbar">
    {co.phone && <a href={tel}><LuPhone /> Call Now</a>}
    <a className="main" href={href('quote')}><LuFileText /> Request Quote</a>
  </div>
);

const Head = ({ title, children, sub }: { title: string; children?: React.ReactNode; sub?: string }) => (
  <div className="pagehead"><div className="wrap"><h1>{title}</h1>{sub && <p>{sub}</p>}{children}</div></div>
);
const H2 = ({ children, to, label }: { children: React.ReactNode; to?: string; label?: string }) => (
  <div className="h2row"><h2>{children}</h2>{to && <a className="more" href={href(to)}>{label} <LuArrowRight /></a>}</div>
);

// empty for now: product photos will be added later
const Products = () => (<><Head title="Products" /><section style={{ minHeight: '60vh', margin: 0, background: 'var(--ink)' }} /></>);

const ServiceCards = () => (
  <div className="services">
    {live.map((s) => (
      <article key={s.slug} className="svc">
        <a href={href('services/' + s.slug)} tabIndex={-1} aria-hidden="true">{s.photo && <Pic slug={s.photo} alt="" />}</a>
        <h3>{s.name}</h3><p>{s.summary}</p>
        <a className="more" href={href('services/' + s.slug)}>Learn More <LuArrowRight /></a>
      </article>
    ))}
  </div>
);

function Gallery({ list, filters = false }: { list: Project[]; filters?: boolean }) {
  const items = list.flatMap((p) => p.photos.map((ph) => ({ ...ph, p })));
  const rooms = ['Rooms', 'Bathrooms', 'Hallways', 'Commercial'];
  const mats = [...new Set(projects.map((p) => p.material))];
  return (
    <div data-gallery>
      {filters && (
        <div className="filters" role="group" aria-label="Filter photos">
          <button type="button" aria-pressed="true" data-f="all">All Projects <i>{items.length}</i></button>
          {rooms.map((r) => <button type="button" aria-pressed="false" key={r} data-f={r}>{r} <i>{items.filter((i) => i.room === r).length}</i></button>)}
          <button type="button" aria-pressed="false" data-f="Residential">Residential</button>
          <button type="button" aria-pressed="false" data-f="process">Installation Process</button>
          {mats.map((m) => <button type="button" aria-pressed="false" key={m} data-f={m}>{m}</button>)}
        </div>
      )}
      <div className="masonry">
        {items.map((i) => (
          <figure key={i.slug} data-tags={[i.room, i.p.material, i.room !== 'Commercial' ? 'Residential' : '', i.p.inProgress ? 'process' : ''].join('|')}>
            <button type="button" data-full={full(i.slug)} data-alt={i.alt}><Pic slug={i.slug} alt={i.alt} /></button>
            <figcaption><a href={href('projects/' + i.p.slug)}>{i.p.name}</a><span>{i.p.inProgress ? 'In progress' : i.room}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

const BeforeAfter = () => (
  <div className="ba" style={{ ['--pos' as string]: '50%' }}>
    <img src={`${base}img/ba-corridor-after.webp`} width={671} height={923} alt="Corridor after new plank flooring" loading="lazy" />
    <img className="before" src={`${base}img/ba-corridor-before.webp`} width={671} height={923} alt="Corridor before, with bare subfloor" loading="lazy" />
    <span className="tag l">Before</span><span className="tag r">After</span><span className="bar" aria-hidden="true" />
    <input type="range" min={0} max={100} defaultValue={50} aria-label="Slide to compare before and after" data-ba />
  </div>
);

function Reviews() {
  return (
    <>
      {reviews.length > 0 ? (
        <div className="carousel">
          {reviews.map((r, i) => (
            <blockquote key={i}><span className="stars" aria-label={`${r.stars} out of 5`}>{Array.from({ length: r.stars }, (_, k) => <LuStar key={k} />)}</span><p>{r.text}</p><footer>{r.name} · {r.source}</footer></blockquote>
          ))}
        </div>
      ) : (
        <p className="lead">See what customers say on our official pages, or share your own experience.</p>
      )}
      {co.facebookRating && <p className="rating"><LuStar /> <b>{co.facebookRating}</b> on Facebook</p>}
      {co.googleRating && <p className="lead">Google rating: {co.googleRating}</p>}
      <p className="actions">
        <a className="btn ghost" href={co.googleReviews} {...ext}>Google Reviews</a>
        <a className="btn ghost" href={co.facebook} {...ext}>Facebook Reviews</a>
        <a className="btn" href={co.googleReviews} {...ext}>Leave a Review</a>
      </p>
    </>
  );
}

const Faq = ({ n = faq.length }: { n?: number }) => <div className="faq">{faq.slice(0, n).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>;

const Cta = () => (
  <section className="cta"><Pic slug="hero-oak-lounge" alt="" sizes="100vw" /><div className="wrap"><h2>Ready to Start Your New Floor?</h2><p>Send the room size and a few photos, or get in touch directly.</p><ul className="reach">{co.phone && <li><LuPhone /> <a href={tel}>{co.phone}</a></li>}{co.email && <li><LuMail /> <a href={'mailto:' + co.email}>{co.email}</a></li>}{co.hours && <li><LuClock /> {co.hours}</li>}<li><LuMapPin /> {co.serviceArea}</li></ul><p className="actions"><a className="btn" href={href('quote')}>{CTA}</a><a className="btn light" href={href('estimate')}>Estimate Calculator</a></p></div></section>
);

// ---------------- forms ----------------
function Field({ p, name, label, type = 'text', required = false, wide = false, children }: { p: string; name: string; label: string; type?: string; required?: boolean; wide?: boolean; children?: React.ReactNode }) {
  const id = p + name;
  return (
    <label className={wide ? 'wide' : ''} htmlFor={id}><span>{label}{required ? ' *' : ''}</span>
      {children ? <select id={id} name={name}>{children}</select>
        : type === 'textarea' ? <textarea id={id} name={name} rows={5} required={required} maxLength={3000} />
          : <input id={id} name={name} type={type} required={required} maxLength={type === 'number' || type === 'date' ? undefined : 200} min={type === 'number' ? 0 : undefined} />}
    </label>
  );
}
function QuoteForm({ short = false }: { short?: boolean }) {
  const p = short ? 'c-' : 'q-';
  return (
    <form className="form" data-quote action="/api/quote" method="post" encType="multipart/form-data">
      <input type="hidden" name="kind" value={short ? 'contact' : 'quote'} />
      <label className="hp" aria-hidden="true">Leave this empty<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      <Field p={p} name="name" label="Full Name" required />
      <Field p={p} name="phone" label="Phone Number" type="tel" required={!short} />
      <Field p={p} name="email" label="Email Address" type="email" required wide={short} />
      {!short && <>
        <Field p={p} name="address" label="Project Address" />
        <Field p={p} name="flooring" label="Flooring Type"><option value="">Not sure yet</option>{pricing.types.map((t) => <option key={t.id}>{t.label}</option>)}<option>Other</option></Field>
        <Field p={p} name="sqft" label="Approximate Square Footage" type="number" />
        <Field p={p} name="budget" label="Estimated Budget" />
      </>}
      <Field p={p} name="description" label={short ? 'Message' : 'Project Description'} type="textarea" required={short} wide />
      {!short && <label className="wide" htmlFor="q-photos"><span>Upload Project Photos (up to 5)</span><input id="q-photos" name="photos" type="file" accept="image/*" multiple /></label>}
      <label className="wide check"><input type="checkbox" name="consent" value="yes" required /><span>I agree that {co.name} may use these details to respond to my request. <a href={href('privacy')}>Privacy</a></span></label>
      <button className="btn" type="submit">{short ? 'Send Message' : 'Send Request'}</button>
      <p className="status wide" role="status" />
    </form>
  );
}

// ---------------- pages ----------------
const altOf = (slug: string) => projects.flatMap((p) => p.photos).find((p) => p.slug === slug)?.alt || heroAlt[slug] || '';

const MOSAIC = ['living-room-carpet-fireplace', 'room-grey-plank-flooring-patio-door', 'bathroom-stone-look-flooring', 'office-carpet-tile-installation', 'commercial-herringbone-carpet-tile-open-space', 'entry-carpet-curved-transition'];

// slowly moving strip: brands when the owner lists them, floor types until then
function Marquee() {
  const items = brands.length ? brands : live.map((s) => ({ name: s.name.replace(' Installation', ''), logo: undefined as string | undefined }));
  const half = [...items, ...items];
  return (
    <div className="marquee" aria-label={brands.length ? 'Brands we work with' : 'Floors we install'}>
      <div className="track">
        {[0, 1].map((n) => <ul key={n} aria-hidden={n === 1}>{half.map((x, i) => <li key={i} aria-hidden={i >= items.length}>{x.logo ? <img src={`${base}img/brands/${x.logo}`} alt={x.name} /> : x.name}</li>)}</ul>)}
      </div>
    </div>
  );
}

const STEPS = [
  ['Tell Us About Your Space', 'Send the room size, a few photos and the type of floor you have in mind.'],
  ['Get a Quote', 'We review the details and get back to you about your project.'],
  ['Choose Your Floor', 'Carpet, carpet tile, plank or tile: pick what suits the room and how it is used.'],
  ['Preparation and Installation', 'Our work runs from initial floor preparation to the final installation.'],
];

const WHY = [
  ['Attention to Detail', 'Every project is approached with care, with a focus on precision and professional craftsmanship.'],
  ['Homes and Commercial Properties', 'Residential rooms, offices, corridors and other commercial spaces.'],
  ['Local to Winnipeg', 'Flooring installation throughout Winnipeg, Manitoba.'],
  ['Start to Finish', 'From floor preparation to the final installation.'],
];

const LAM_LAYERS = [
  ['Wear Layer', 'Clear top surface that helps resist scratches and stains.'],
  ['Decorative Layer', 'The printed wood design and its texture.'],
  ['Core Layer (HDF)', 'High-density fibreboard that gives the plank its strength.'],
  ['Balancing Layer', 'Helps the plank stay flat and stable.'],
  ['Underlayment', 'Soft backing for sound and comfort. Attached on some products only.'],
];
const LAM_WHY = ['The look of real wood', 'Helps resist scratches and daily wear', 'Often costs less than solid hardwood', 'Easy day-to-day cleaning', 'Many colours and plank styles', 'Click-together planks on many products', 'Water-resistant options available'];
const LAM_ROOMS = [['lam-living', 'Living Rooms'], ['lam-bedroom', 'Bedrooms'], ['lam-dining', 'Dining Rooms'], ['lam-hallway', 'Hallways'], ['lam-office', 'Home Offices'], ['lam-condo', 'Condos and Rentals']];
const LAM_SHADES = [['lam-light-oak', 'Light Oak'], ['lam-natural-oak', 'Natural Oak'], ['lam-grey-oak', 'Grey Oak'], ['lam-warm-brown', 'Warm Brown'], ['lam-dark', 'Dark Wood'], ['lam-modern-grey', 'Modern Grey']];

const Laminate = () => (
  <div className="lam">
    <section className="wrap lam-intro">
      <p className="eyebrow">Laminate Flooring in {co.city}</p>
      <h2>What Is Laminate?</h2>
      <p>Laminate gives you the look of wood in a plank built from several layers. Today's products show grain, knots and texture, in a wide choice of plank sizes.</p>
    </section>

    <div className="lam-layers">
      <picture>
        <source media="(min-width: 900px)" srcSet={`${base}img/lam-layers-1200.webp 1200w, ${base}img/lam-layers-1672.webp 1672w`} sizes="(min-width: 1240px) 1200px, 100vw" />
        <img src={`${base}img/lam-layers-photo-640.webp`} srcSet={`${base}img/lam-layers-photo-640.webp 640w, ${base}img/lam-layers-photo-1182.webp 1182w`} sizes="100vw" width={1182} height={941} loading="lazy" decoding="async" alt="Layers of a laminate plank: wear layer, decorative layer, HDF core, balancing layer and underlayment" />
      </picture>
      <ol>{LAM_LAYERS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
      <p className="note">Layers and features vary by product.</p>
    </div>

    <section className="wrap split lam-why">
      <div><h2>Why Choose Laminate?</h2>
        <ul>{LAM_WHY.map((t) => <li key={t}><LuCircleCheck /> {t}</li>)}</ul>
        <p className="note">Wear and water ratings depend on the product and the room.</p></div>
      <Pic slug="lam-why" alt="Dining and living area with a light wood-look floor" sizes="(min-width: 900px) 45vw, 100vw" />
    </section>

    <section className="wrap lam-rooms">
      <h2>Where Does Laminate Work Well?</h2>
      <p>It suits many dry, busy rooms. Choose it by how much traffic and moisture the space gets.</p>
      <ul className="lam-grid">{LAM_ROOMS.map(([s, t]) => <li key={s}><Pic slug={s} alt={t} sizes="(min-width: 900px) 30vw, 50vw" /><b>{t}</b></li>)}</ul>
    </section>

    <section className="wrap lam-vs">
      <h2>Laminate or Vinyl?</h2>
      <div>
        <article><h3>Laminate</h3><ul><li>Wood look</li><li>Rigid, solid feel</li><li>Good scratch resistance</li><li>Water rating depends on the product</li></ul></article>
        <article><h3>Luxury Vinyl</h3><ul><li>Wood and stone looks</li><li>Softer, flexible options</li><li>Waterproof options</li><li>Compare wear layer ratings</li></ul></article>
      </div>
      <p>The better choice depends on the room and how you use it. Ask us when you request a quote.</p>
    </section>

    <section className="wrap lam-shades">
      <h2>Find a Look for Your Space</h2>
      <ul className="lam-grid">{LAM_SHADES.map(([s, t]) => <li key={s}><Pic slug={s} alt={t + ' wood shade'} sizes="(min-width: 900px) 16vw, 50vw" /><b>{t}</b></li>)}</ul>
      <p className="actions"><a className="btn" href={href('quote')}>{CTA}</a><a className="btn light" href={href('contact')}>Contact Us</a></p>
      <p className="note">Photos are for illustration only and do not show our completed projects.</p>
    </section>
  </div>
);

function Home() {
  return (
    <>
      <section className="hero">
        <div className="slides" data-slides>
          {heroSlides.map((x, i) => <Pic key={x} slug={x} alt={altOf(x)} sizes="100vw" eager={i === 0} className={i === 0 ? 'on' : ''} />)}
          <div className="dots">{heroSlides.map((x, i) => <button type="button" key={x} aria-label={'Photo ' + (i + 1)} aria-current={i === 0} />)}</div>
        </div>
        <div className="copy">
          <h1>Beautiful Floors.<br />Exceptional Craftsmanship.</h1>
          <p className="sub">Professional Flooring Installation in {co.city}, {co.region}. Transform your space with beautiful flooring and attention to detail.</p>
          <p className="actions"><a className="btn" href={href('quote')}>{CTA}</a><a className="btn light" href={href('projects')}>Explore Our Projects</a></p>
        </div>
      </section>

      <Laminate />

      <section className="find">
        <h2>Find the Right Floor for Your Space</h2>
        <div className="tiles">
          {live.map((s) => <a key={s.slug} href={href('services/' + s.slug)}>{s.photo && <Pic slug={s.photo} alt="" sizes="(min-width: 900px) 20vw, 70vw" />}<b>{s.name.replace(' Installation', '')}</b></a>)}
        </div>
        <ReplaceLink />
      </section>

      <section className="wrap split see">
        <div><h2>See the Difference</h2><p>From bare subfloor to a finished corridor. Drag the handle to compare the same space before and after.</p><a className="more" href={href('projects/care-corridor')}>View this project <LuArrowRight /></a></div>
        <BeforeAfter />
      </section>

      <div className="banner">{showFin
        ? <p>Flooring financing: pay for your new floor over time.{!finReady && ' (Draft, not yet confirmed.)'} <a href={href('financing')}>Learn More</a> <LuArrowRight /></p>
        : <p>Send your room size and a few photos for your project. <a href={href('quote')}>{CTA}</a> <LuArrowRight /></p>}</div>
      <Marquee />

      <section className="path">
        <h2>Your Path to Beautiful Floors</h2>
        <ol>{STEPS.map(([t, d], i) => <li key={t}><b>{i + 1}</b><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      </section>

      <section className="why">
        <Pic slug="hero-oak-living-room" alt="" sizes="(min-width: 900px) 45vw, 100vw" />
        <div>
          <h2>Why {co.name}</h2>
          {WHY.map(([t, d]) => <article key={t}><h3>{t}</h3><p>{d}</p></article>)}
          <a className="more" href={href('about')}>More about us <LuArrowRight /></a>
        </div>
      </section>

      <section className="wrap clients"><H2>Hear From Our Clients</H2><Reviews /></section>

      <section className="inspired">
        {MOSAIC.map((x, i) => <a key={x} href={href('projects')}><Pic slug={x} alt={altOf(x)} sizes="(min-width: 900px) 40vw, 50vw" />{i === 1 && <span>Feeling Inspired?</span>}</a>)}
      </section>

      <section className="wrap split visit">
        <div>
          <h2>Get in Touch</h2>
          <p>{co.serviceArea}</p>
          {co.phone && <p><a href={tel}>{co.phone}</a></p>}
          {co.email && <p><a href={'mailto:' + co.email}>{co.email}</a></p>}
          {co.hours && <p>{co.hours}</p>}
          <a className="more" href={href('contact')}>Contact us <LuArrowRight /></a>
        </div>
        <div className="faqbox"><Faq n={4} /><a className="more" href={href('faq')}>All questions <LuArrowRight /></a></div>
      </section>
      <Cta />
    </>
  );
}

function Financing() {
  const icons = [LuShieldCheck, LuZap, LuCreditCard, LuBadgeCheck];
  const cards = [[LuHandCoins, 'Payment Schedule', financing.schedule], [LuMousePointerClick, 'Applying', financing.applying], [LuListChecks, 'Fees and Terms', financing.fees]] as const;
  const apply = finReady ? <a className="more" href={financing.applyUrl} {...ext}>Apply Now <LuArrowRight /></a> : <span className="soon">Application link to be added</span>;
  return (
    <div className="fin">
      {!finReady && <p className="draft" role="note"><b>Draft.</b> Financing is not confirmed yet. This page is left out of the published website until the lender details are added.</p>}
      <section className="wrap center">
        <h1>Flooring Financing in {co.city}</h1>
        <p className="intro-text">Plan the floor you want and look at paying for it over time.</p>
        <p className="links">{apply}<a className="more" href={href('quote')}>{CTA} <LuArrowRight /></a></p>
        <ul className="points">{financing.highlights.map((h, i) => { const I = icons[i % icons.length]; return <li key={h}><I />{h}</li>; })}</ul>
      </section>
      <section className="wrap center">
        <h2>New Floors Now, Payments Over Time</h2>
        <p className="intro-text">Financing splits the cost of a project into scheduled payments, so a new floor does not have to be paid for all at once.</p>
        <div className="boxes">{cards.map(([I, t, d]) => <article key={t}><I /><h3>{t}</h3><p>{d}</p></article>)}</div>
      </section>
      <section className="wrap narrow">
        <h2>For {co.city} Homes</h2>
        <ul className="bul">
          <li><b>Whole-home flooring:</b> several rooms planned as one project.</li>
          <li><b>Single-room updates:</b> a bedroom, bathroom or kitchen.</li>
          <li><b>Repairs and renovations:</b> new flooring as part of larger work.</li>
        </ul>
      </section>
      <section className="wrap center">
        <h2>Four Simple Steps</h2>
        <ol className="fsteps">
          {[['Request a Quote', 'Send your room size and photos so we can price the project.'], ['Apply With the Lender', 'The application is completed with the lender, not on this website.'], ['Review Your Plan', 'Read the payment amount, term and total cost before you sign.'], ['Installation', 'Once everything is agreed, the work is scheduled.']].map(([t, d], i) => <li key={t}><b>STEP {i + 1}</b><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </section>
      <section className="wrap narrow">
        <h2>Have These Ready</h2>
        <p className="lead">The lender lists exactly what it needs. Credit applications usually ask for identification, your address and income information.</p>
        <p className="fine">Do not send identification, banking or income details to us through this website.</p>
        <h2>Our Financing Partner</h2>
        <p className="lead">{financing.partner || 'To be confirmed.'}</p>
      </section>
      <section className="wrap">
        <div className="boxes two">
          <article><h3>Apply online</h3><p>{financing.applying}</p><p>{apply}</p></article>
          <article><h3>Prefer to talk first?</h3><p>Call us and ask about your project.</p><p><a className="more" href={tel}>Call {co.phone} <LuArrowRight /></a></p></article>
        </div>
      </section>
      <section className="wrap narrow">
        <h2>Financing Questions</h2>
        <div className="faq">{financing.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <p className="fine">Financing is provided by a third-party lender and is subject to credit approval. {co.name} is not the lender.</p>
      </section>
      <Cta />
    </div>
  );
}

const About = () => (
  <>
    <Head title="Professional Flooring Installation in Winnipeg" />
    <section className="wrap split">
      <div className="story">
        <p className="lead">At MG Flooring Win, we specialize in professional flooring installation for residential and commercial properties throughout Winnipeg, Manitoba. Our services include carpet, carpet tile, and plank flooring installation, helping homeowners and businesses transform their spaces with beautiful, functional, and durable flooring solutions.</p>
        <p>We understand that quality flooring is more than just a finishing touch — it is an essential part of the comfort, appearance, and functionality of any space. Whether you are renovating your home, upgrading an office, improving a commercial property, or completing a new construction project, our focus is on precision, attention to detail, and professional craftsmanship.</p>
        <p>Every project is approached with care, from initial floor preparation to the final installation. We are committed to delivering results that complement your interior design, meet your practical needs, and enhance the overall appearance of your property.</p>
        <p>Our project gallery features authentic photographs from completed residential and commercial installations, showcasing our workmanship, attention to detail, and dedication to quality. These are real projects, real spaces, and real results — not stock photography.</p>
        <p>At MG Flooring Win, our goal is to provide flooring solutions that combine style, comfort, functionality, and lasting value.</p>
        <p className="motto">Transform your space. Elevate your interior. Experience the difference.</p>
        <p className="motto"><strong>MG Flooring Win — Only If You Want the Best.</strong></p>
      </div>
      <div className="stack">{ownerPhoto && <Pic slug={ownerPhoto} alt={`${co.name} team`} />}<Pic slug="bathroom-marble-look-flooring-installation" alt="Bathroom floor installation in progress" /></div>
    </section>
    <Cta />
  </>
);

const ReplaceLink = () => <p className="repllink"><a className="more" href={href('floor-replacement')}>Replacing an old floor? Carpet, hardwood, laminate and backsplash tile <LuArrowRight /></a></p>;

const Services = () => (<><Head title="Flooring Services" sub={`What we install in ${co.city}.`} /><section className="wrap"><ServiceCards /><ReplaceLink /></section><Cta /></>);

const Replacement = () => (
  <>
    <Head title={'Floor Replacement in ' + co.city} sub="Carpet, hardwood, laminate and kitchen backsplash tile replacement." />
    <section className="wrap narrow">
      {replacement.map(([t, d]) => <article key={t} className="repl"><h2>{t}</h2><p>{d}</p></article>)}
      <p>Mention your current floor when you request a quote and we will confirm what removal and preparation your project needs.</p>
      <p className="repllink"><a className="more" href={href('quote')}>{CTA} <LuArrowRight /></a></p>
    </section>
    <Cta />
  </>
);

function ServicePage({ s }: { s: Service }) {
  const mat: Record<string, (p: Project) => boolean> = {
    carpet: (p) => p.material === 'Carpet', 'carpet-tile': (p) => p.material === 'Carpet Tile', 'plank-flooring': (p) => p.material === 'Plank',
    'bathroom-flooring': (p) => p.photos.some((x) => x.room === 'Bathrooms'), 'commercial-flooring': (p) => p.photos.some((x) => x.room === 'Commercial'),
  };
  const list = mat[s.slug] ? projects.filter(mat[s.slug]) : [];
  return (
    <>
      <Head title={s.name + ' in ' + co.city} sub={s.summary} />
      <section className="wrap split">
        <div>{s.details.map((d) => <p key={d} className="lead">{d}</p>)}<p className="actions"><a className="btn" href={href('quote')}>{CTA}</a></p></div>
        {s.photo && <Pic slug={s.photo} alt={s.examples ? s.name + ' style example' : s.name + ' project'} sizes="(min-width: 900px) 50vw, 100vw" />}
      </section>
      {s.examples && <section className="wrap" data-gallery><H2>{s.name.replace(' Installation', '')} styles</H2><p className="fine">Style examples for inspiration. These are not MG Flooring Win projects.</p><div className="masonry">{s.examples.map((x) => <figure key={x.slug}><button type="button" data-full={full(x.slug)} data-alt={x.alt}><Pic slug={x.slug} alt={x.alt} /></button></figure>)}</div></section>}
      {list.length > 0 && <section className="wrap"><H2>Our {s.name.replace(' Installation', '').toLowerCase()} photos</H2><Gallery list={list} /></section>}
      <Cta />
    </>
  );
}

const Projects = () => (<><Head title="Our Projects" sub="Real work, photographed on site. Tap a photo to view it full screen." /><section className="wrap"><Gallery list={projects} filters /></section><Cta /></>);

function ProjectPage({ p }: { p: Project }) {
  return (
    <>
      <Head title={p.name}><a className="more" href={href('projects')}>All projects <LuArrowRight /></a></Head>
      <section className="wrap">
        <dl className="facts"><div><dt>Flooring Type</dt><dd>{p.material}</dd></div>{p.location && <div><dt>Location</dt><dd>{p.location}</dd></div>}<div><dt>Status when photographed</dt><dd>{p.inProgress ? 'In progress' : 'Installed'}</dd></div></dl>
        <p className="lead">{p.description}</p>
        {p.before && <><h2>Before & After</h2><BeforeAfter /></>}
        <h2>Project Gallery</h2><Gallery list={[p]} />
      </section>
      <Cta />
    </>
  );
}

const BA = () => (<><Head title="Before & After" sub="Same corridor, same viewpoint. The photos are cropped to line up and otherwise show the work as it was." /><section className="wrap narrow"><BeforeAfter /><p><a className="more" href={href('projects/care-corridor')}>View the project <LuArrowRight /></a></p></section><Cta /></>);

const ReviewsPage = () => (<><Head title="Customer Reviews" /><section className="wrap"><Reviews /></section><Cta /></>);
const FaqPage = () => (<><Head title="Frequently Asked Questions" /><section className="wrap narrow"><Faq /></section><Cta /></>);

function Compare() {
  const cols = ['Solid Hardwood', 'Engineered Hardwood', 'Luxury Vinyl', 'SPC Vinyl', 'Laminate', 'Tile', 'Carpet'];
  const rows: [string, ...string[]][] = [
    ['Durability', 'Good; can be refinished', 'Good; limited refinishing', 'Good; depends on wear layer', 'Very good; rigid core resists dents', 'Good surface wear', 'Very high; can crack on impact', 'Depends on fibre'],
    ['Moisture Resistance', 'Low', 'Low to moderate', 'High', 'High', 'Low to moderate', 'High (porcelain)', 'Low'],
    ['Maintenance', 'Dry clean, light damp mop', 'Dry clean, light damp mop', 'Easy', 'Easy', 'Easy; avoid standing water', 'Easy; grout needs care', 'Regular vacuuming'],
    ['Appearance', 'Natural wood', 'Natural wood surface', 'Wood or stone look', 'Wood or stone look', 'Mostly wood look', 'Ceramic or stone look', 'Soft texture'],
    ['Installation Cost (relative)', 'Higher', 'Medium to higher', 'Lower to medium', 'Lower to medium', 'Lower', 'Higher', 'Lower to medium'],
    ['Basement Suitability', 'Not recommended', 'Sometimes; check the product', 'Well suited', 'Well suited', 'With moisture barrier', 'Well suited', 'Dry basements'],
    ['Pet-Friendly Features', 'Scratches can show', 'Scratches can show', 'Spills wipe up', 'Spills wipe up; dent resistant', 'Resists scratches; can swell', 'Very scratch resistant', 'Soft; can hold stains and odours'],
  ];
  const Q = ({ n, l, o }: { n: string; l: string; o: [string, string][] }) => <label htmlFor={'h-' + n}><span>{l}</span><select id={'h-' + n} name={n}>{o.map(([v, t]) => <option value={v} key={v}>{t}</option>)}</select></label>;
  return (
    <>
      <Head title="Compare Flooring Materials" sub="General characteristics. Actual performance, warranty and price depend on the specific product." />
      <section className="wrap">
        <div className="pick" data-pick role="group" aria-label="Materials to show">{cols.map((c, i) => <button type="button" key={c} data-col={i + 1} aria-pressed="true">{c}</button>)}</div>
        <div className="tablewrap"><table data-compare><thead><tr><th />{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map(([h, ...c]) => <tr key={h}><th scope="row">{h}</th>{c.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
      </section>
      <section className="wrap narrow"><h2>Find your floor</h2>
        <form className="form" data-helper>
          <Q n="room" l="Room" o={[['living', 'Living room or bedroom'], ['kitchen', 'Kitchen'], ['bathroom', 'Bathroom'], ['basement', 'Basement'], ['hall', 'Hallway or entry'], ['office', 'Office or commercial']]} />
          <Q n="budget" l="Budget" o={[['low', 'Keep it economical'], ['mid', 'Mid-range'], ['high', 'Willing to invest more']]} />
          <Q n="pets" l="Pets" o={[['no', 'No pets'], ['yes', 'Dogs or cats']]} />
          <Q n="wet" l="Moisture" o={[['no', 'Stays dry'], ['yes', 'Gets wet or damp']]} />
          <div className="result wide" role="status" />
        </form>
      </section>
      <Cta />
    </>
  );
}

function Estimate() {
  return (
    <>
      <Head title="Flooring Estimate Calculator" sub="Describe the job. Where a rate has not been published yet, it shows as price on request." />
      <section className="wrap split">
        <form className="form" data-calc data-pricing={JSON.stringify(pricing)}>
          <label className="wide" htmlFor="e-type"><span>Flooring Type</span><select id="e-type" name="type">{pricing.types.map((t) => <option value={t.id} key={t.id}>{t.label}</option>)}</select></label>
          <label htmlFor="e-size"><span>Room Size (sq ft, average)</span><input id="e-size" name="size" type="number" min={0} defaultValue={150} /></label>
          <label htmlFor="e-rooms"><span>Number of Rooms</span><input id="e-rooms" name="rooms" type="number" min={1} defaultValue={1} /></label>
          {stairs && <label htmlFor="e-stairs"><span>Staircase: number of steps</span><input id="e-stairs" name="stairs" type="number" min={0} defaultValue={0} /></label>}
          <fieldset className="wide"><legend>Materials</legend><label className="check"><input type="radio" name="supply" value="material" defaultChecked /><span>Material required</span></label><label className="check"><input type="radio" name="supply" value="labour" /><span>Labour only</span></label></fieldset>
          <label className="wide check"><input type="checkbox" name="removal" /><span>Existing floor removal</span></label>
          <label className="wide check"><input type="checkbox" name="subfloor" /><span>Subfloor preparation</span></label>
        </form>
        <div className="receipt" aria-live="polite">
          <dl><div><dt>Total area</dt><dd data-o="area" /></div><div><dt>Estimated Material Cost</dt><dd data-o="material" /></div><div><dt>Estimated Labour Cost</dt><dd data-o="labour" /></div><div><dt>Additional Services</dt><dd data-o="extra" /></div><div className="total"><dt>Estimated Total</dt><dd data-o="total" /></div></dl>
          <p className="fine">This is a preliminary estimate. Final pricing depends on site conditions, materials and project requirements.</p>
          <a className="btn" href={href('quote')} data-send-estimate>Request a Detailed Quote</a>
        </div>
      </section>
    </>
  );
}

const Quote = () => (<><Head title={CTA} sub="Fields marked * are required." /><section className="wrap narrow"><QuoteForm /></section></>);

function Contact() {
  return (
    <>
      <Head title="Contact Us" />
      <section className="wrap split">
        <div className="contact">
          <h2>{co.name}</h2>
          <p><LuMapPin /> Service area: {co.serviceArea}</p>
          {co.address && <p>{co.address}</p>}
          {co.phone && <p><LuPhone /> <a href={tel}>{co.phone}</a></p>}
          {co.email && <p><LuMail /> <a href={'mailto:' + co.email}>{co.email}</a></p>}
          {co.hours && <p><LuClock /> {co.hours}</p>}
          <p><a href={co.instagram} {...ext}><LuInstagram /> Instagram</a></p>
          <p><a href={co.facebook} {...ext}><LuFacebook /> Facebook</a></p>
          {PREVIEW
            ? <p><a className="more" href="https://www.google.com/maps/place/Winnipeg,+MB" {...ext}>Open Google Maps <LuArrowRight /></a></p>
            : <iframe title="Service area map" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(co.address || co.serviceArea)}&output=embed`} />}
        </div>
        <QuoteForm short />
      </section>
    </>
  );
}

const Privacy = () => (<><Head title="Privacy" /><section className="wrap narrow"><p>When you send a form, we receive the details and photos you enter. We use them to reply to your request and prepare a quote, and we do not sell them. Email, spreadsheet and website hosting providers process this data for us.</p><p>To ask what we hold about you, or to have it deleted, contact us{co.email ? ' at ' + co.email : ' through our Facebook page'}.</p></section></>);
const NotFound = () => (<><Head title="Page not found" sub="That page does not exist." /><section className="wrap"><a className="btn" href={href('index')}>Go to the home page</a></section></>);

// ---------------- build ----------------
type Page = { route: string; title: string; desc: string; el: () => React.ReactNode; photo?: string };
const pages: Page[] = [
  { route: 'index', title: 'Flooring, Carpet & Tile Installation Winnipeg | MG Flooring Win', desc: 'Carpet, carpet tile, plank flooring and kitchen backsplash tile installation in Winnipeg, Manitoba. See real project photos and request a quote.', el: () => <Home /> },
  { route: 'about', title: 'About Us | MG Flooring Win, Winnipeg', desc: 'MG Flooring Win installs flooring in homes and commercial spaces in Winnipeg, Manitoba.', el: () => <About /> },
  { route: 'services', title: 'Flooring Services Winnipeg | MG Flooring Win', desc: 'Carpet, carpet tile, plank, tile, bathroom and commercial flooring in Winnipeg.', el: () => <Services /> },
  ...live.map((s) => ({ route: 'services/' + s.slug, title: `${s.keywords} | MG Flooring Win`, desc: `${s.summary} ${s.keywords} by MG Flooring Win.`, el: () => <ServicePage s={s} />, photo: s.photo })),
  { route: 'products', title: 'Flooring Products Winnipeg | MG Flooring Win', desc: 'Flooring products from MG Flooring Win.', el: () => <Products /> },
  { route: 'floor-replacement', title: 'Floor Replacement Winnipeg: Carpet, Hardwood, Laminate, Tile | MG Flooring Win', desc: 'Carpet, hardwood (parquet), laminate and kitchen backsplash tile replacement in Winnipeg, Manitoba.', el: () => <Replacement /> },
  { route: 'projects', title: 'Flooring Projects in Winnipeg | MG Flooring Win', desc: 'Photos of rooms, bathrooms, hallways and commercial floors installed by MG Flooring Win.', el: () => <Projects /> },
  ...projects.map((p) => ({ route: 'projects/' + p.slug, title: `${p.name} | MG Flooring Win Projects`, desc: p.description, el: () => <ProjectPage p={p} />, photo: p.photos[0].slug })),
  { route: 'before-after', title: 'Before & After Flooring | MG Flooring Win', desc: 'Compare a real flooring project before and after installation.', el: () => <BA /> },
  { route: 'reviews', title: 'Reviews | MG Flooring Win', desc: 'Read and leave reviews for MG Flooring Win in Winnipeg.', el: () => <ReviewsPage /> },
  { route: 'faq', title: 'Flooring FAQ Winnipeg | MG Flooring Win', desc: 'Answers about flooring cost, basements, hardwood and estimates in Winnipeg.', el: () => <FaqPage /> },
  ...(showFin ? [{ route: 'financing', title: 'Flooring Financing Winnipeg | MG Flooring Win', desc: 'Flooring financing information from MG Flooring Win in Winnipeg.', el: () => <Financing /> }] : []),
  { route: 'flooring-comparison', title: 'Compare Flooring Materials | Basement Flooring Winnipeg', desc: 'Hardwood, vinyl, laminate, tile and carpet compared, with a room-by-room helper.', el: () => <Compare /> },
  { route: 'estimate', title: 'Flooring Estimate Calculator Winnipeg | MG Flooring Win', desc: 'Describe your flooring project and request a detailed quote.', el: () => <Estimate /> },
  { route: 'quote', title: `${CTA} | Flooring Contractor Winnipeg`, desc: 'Send your project details and photos to MG Flooring Win.', el: () => <Quote /> },
  { route: 'contact', title: 'Contact | MG Flooring Win, Winnipeg', desc: 'Contact MG Flooring Win about flooring in Winnipeg, Manitoba.', el: () => <Contact /> },
  { route: 'privacy', title: 'Privacy | MG Flooring Win', desc: 'How MG Flooring Win handles the details you send.', el: () => <Privacy /> },
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function doc({ title, desc, route, body, photo }: { title: string; desc: string; route: string; body: string; photo?: string }) {
  const url = SITE && !PREVIEW ? `${SITE}/${route === 'index' ? '' : route + '.html'}` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: co.name, areaServed: co.serviceArea, sameAs: [co.instagram, co.facebook], ...(co.phone && { telephone: co.phone }), ...(co.email && { email: co.email }), ...(co.hours && { openingHours: 'Mo-Su 08:00-18:00' }), ...(SITE && { url: SITE, logo: `${SITE}/img/logo-full.webp`, image: `${SITE}/img/office-carpet-tile-installation-1600.webp` }), address: { '@type': 'PostalAddress', ...(co.address && { streetAddress: co.address }), addressLocality: co.city, addressRegion: 'MB', addressCountry: 'CA' } };
  const ga = seo.analyticsId && !PREVIEW ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(seo.analyticsId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(seo.analyticsId)});</script>` : '';
  return `<!DOCTYPE html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(PREVIEW ? 'MG Flooring Win Website' : title)}</title>${PREVIEW ? '\n<meta name="claude:search" content="Draft website for MG Flooring Win, a Winnipeg flooring installer. Browse services and project photos, drag a before and after slider, compare materials and try the quote form. Black and white design with serif headings.">' : ''}
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:locale" content="en_CA"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
${url ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/img/${photo ? `${photo}-${img[photo].sizes.at(-1)}.webp` : 'share-main.jpg'}">${photo ? '' : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'}` : ''}
${seo.googleVerification ? `<meta name="google-site-verification" content="${esc(seo.googleVerification)}">` : ''}
<meta name="theme-color" content="#070707">
<link rel="icon" href="${base}img/favicon.png"><link rel="apple-touch-icon" href="${base}img/favicon.png">
<link rel="stylesheet" href="${base}styles.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${ga}
</head><body${PREVIEW ? ' data-preview' : ''}>${body}<script src="${base}app.js" defer></script></body></html>`;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('public', OUT, { recursive: true });
const js = ts.transpileModule(fs.readFileSync('src/client.ts', 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None } }).outputText;
fs.writeFileSync(path.join(OUT, 'app.js'), js);
const shell = (inner: React.ReactNode) => renderToStaticMarkup(<><a className="skip" href="#main">Skip to content</a><Header /><main id="main">{inner}</main><Footer /><a className="totop" href={href('index')} aria-label="Back to the top of the home page" data-top hidden><LuArrowUp /></a><MobileBar /></>);

if (PREVIEW) {
  base = '';
  const body = shell(pages.map((p) => <div className="view" key={p.route} data-view={href(p.route).slice(1)} data-route={p.route} hidden={p.route !== 'index'}>{p.el()}</div>));
  fs.writeFileSync(path.join(OUT, 'index.html'), doc({ ...pages[0], body }));
} else {
  for (const p of [...pages, { route: '404', title: 'Page not found | MG Flooring Win', desc: 'Page not found.', el: () => <NotFound /> }]) {
    base = p.route.includes('/') ? '../' : '';
    if (p.route === '404') base = '/';
    const file = path.join(OUT, p.route + '.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, doc({ ...p, body: shell(p.el()).replace(new RegExp(`data-r="${p.route.split('/')[0]}"`), '$& aria-current="page"') }));
  }
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);
  if (SITE) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.route !== 'products').map(/* empty page for now */ (p) => `<url><loc>${SITE}/${p.route === 'index' ? '' : p.route + '.html'}</loc></url>`).join('\n')}\n</urlset>\n`);
  else console.warn('SITE_URL not set: sitemap.xml and canonical links skipped.');
}
console.log(`Built ${PREVIEW ? 'preview' : pages.length + ' pages'} into ${OUT}/`);
