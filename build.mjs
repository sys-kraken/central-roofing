// Static site generator for the Central Roofing & Building redesign.
// Run: node build.mjs  → writes index.html + one folder per page (clean URLs, relative links).
import { writeFileSync, mkdirSync } from 'node:fs';

// Facts from Darryl Mclaren's Facebook profile and pinned post, his flyer and his MyJobQuote profile.
const SITE = {
  name: 'Central Roofing & Building',
  owner: 'Darryl Mclaren',
  email: 'centralroofingbuilding@gmail.com',
  phone: '07379 522061',
  tel: 'tel:+447379522061',
  area: 'Glasgow based, covering all of Scotland',
  facebook: 'https://www.facebook.com/daz.mclaren',
  reviews: 'https://www.myjobquote.co.uk/t/central-roofing-and-building-1',
};

/* ---------- icons (lucide, 1.5 stroke) ---------- */
const svg = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  home: svg('<path d="m3 11 9-8 9 8"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
  chimney: svg('<path d="M3 21h18"/><path d="M6 21V11l6-5 6 5v10"/><path d="M15 8.5V4h3v7"/>'),
  gutter: svg('<path d="M3 7h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M17 13v8"/>'),
  brush: svg('<path d="M3 21c3 0 6-1 6-5l2-2 2 2-2 2c0 4 3 3 3 3"/><path d="m14 10 7-7"/><path d="m11 13 3-3"/>'),
  bricks: svg('<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.5h18M3 14.5h18M9 4v5.5M15 9.5v5M9 14.5V20"/>'),
  hammer: svg('<path d="m15 12-8.5 8.5a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 15 22 10.6 13.4 2 9 6.4z"/>'),
  star: svg('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
  camera: svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'),
};

/* ---------- data ---------- */
const SERVICES = [
  { id: 'roofs', icon: 'home', name: 'New roofs and roof repairs',
    line: 'Full new roofs, slipped and broken slates, tiles and ridges.',
    points: ['New roofs', 'Roof repairs', 'Slates and tiling', 'Ridge tiles re-bedded and cemented', 'Leadwork'] },
  { id: 'chimneys', icon: 'chimney', name: 'Chimney work',
    line: 'Chimney repairs, capping and pointing.',
    points: ['Chimney repairs', 'Chimney capping', 'Chimney slates and flashings'] },
  { id: 'roofline', icon: 'gutter', name: 'Roofline and guttering',
    line: 'Gutter cleans from £40, repairs and uPVC roofline.',
    points: ['Gutter cleans from £40', 'Gutter and clip repairs', 'uPVC fascias and soffits'] },
  { id: 'roughcasting', icon: 'brush', name: 'Roughcasting',
    line: 'Roughcast for walls and gables.',
    points: ['Roughcasting', 'Render repairs'] },
  { id: 'extensions', icon: 'bricks', name: 'Extensions and renovations',
    line: 'Extensions and renovation work on homes.',
    points: ['Extensions', 'Renovations'] },
  { id: 'building', icon: 'hammer', name: 'General building work',
    line: 'Slabbing, door steps, cement and ground work.',
    points: ['Slabbing', 'Door steps', 'Cement and ground work', 'All repairs'] },
];

// His own terms, from the pinned Facebook post and MyJobQuote profile
const TERMS = [
  ['No deposit', 'No deposit is ever taken. You pay when the job is complete and you’re happy.'],
  ['Invoice and guarantee', 'A fully headed invoice and a guarantee after every job.'],
  ['7-day cooling-off period', 'Standard on every job we agree.'],
  ['Photos of the job', 'Photos before, during and after the work, so you can see your roof.'],
  ['Free gutter clean', 'Included with every roof job we do.'],
  ['Free quotes and advice', 'We come out, look at the job and give you an honest price.'],
  ['Discounts for pensioners', 'Ask when you call.'],
];

const PHOTOS = [
  ['job-01', 'Working on a tiled roof', 1600, 1200],
  ['job-02', 'Fitting replacement slates', 1200, 1600],
  ['job-03', 'Ridge work on a tiled roof', 1200, 1600],
  ['job-04', 'On the roof of a terraced house', 1200, 1600],
  ['job-05', 'Two of the crew on a roof repair', 1200, 1600],
  ['job-06', 'Up on the ridge of a brick house', 1600, 1200],
  ['job-07', 'Roof repair on a semi-detached house', 1200, 1600],
  ['job-08', 'Ladder up to the chimney', 1200, 1600],
  ['job-09', 'Roof work on a three-storey block', 1200, 1600],
];

// Verbatim customer reviews from MyJobQuote
const REVIEWS = [
  ['The job was done quickly and effectively. They identified that more tiles needed cemented because they were loose. The estimate was good for the work.', 'Douglas', 'Replace ridge tile on pitched roof', 'Nov 2026'],
  ['Very prompt response to enquiry and quote. Went ahead with Central Roofing to clean gutters and repair few clips. Great job and guys were respectful of property and highlighted a few issues with building but no pressure applied.', 'Ann', 'Clean gutters on four-unit block', 'Oct 2026'],
  ['Excellent work. Honest and efficient. Will definitely use again for work in the future.', 'David', 'Chimney cleaning and sweeping', 'Nov 2026'],
  ['Fixed all the areas of my roof gutters chimney and took care whilst working. My neighbour got work done seeing my job. Good customer service and guarantee.', 'Marjory', 'Gutter and chimney slate repairs', 'Oct 2026'],
  ['Arrived on time and did an excellent job. I would rate them first class. Cleaned front and rear gutters.', 'Brian', 'Clean gutters front and back', 'Oct 2026'],
  ['Very reliable and efficient service. Very happy with it.', 'Catherine', 'Cap two chimneys on double storey', 'Oct 2026'],
];

const NAV = [['', 'Home'], ['services/', 'Services'], ['gallery/', 'Our work'], ['about/', 'About']];

/* ---------- parts ---------- */
const logo = () => `<span class="logo"><img src="@/img/mark.svg" alt="" width="40" height="40"><span class="logo-text"><strong>Central</strong><span>Roofing &amp; Building</span></span></span>`;
const course = '<span class="course" aria-hidden="true"><i></i><i></i><i></i></span>';
const eyebrow = t => `<p class="eyebrow">${course}${t}</p>`;

const photo = ([file, alt, w, h], cls = '', sizes = '(min-width: 64rem) 50vw, 100vw', lazy = true) =>
  `<img class="${cls}" src="@/img/${file}.jpg" srcset="@/img/${file}-sm.jpg ${w > h ? 800 : 600}w, @/img/${file}.jpg ${w}w" sizes="${sizes}" alt="${alt}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;

const ctas = (primary = 'Get a free quote') => `<div class="actions">
  <a class="btn btn-primary" href="@/contact/">${primary}</a>
  <a class="btn btn-ghost" href="${SITE.tel}">${ico.phone}<span class="num">${SITE.phone}</span></a>
</div>`;

const header = route => `<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="@/" aria-label="${SITE.name}, home">${logo()}</a>
    <nav class="nav" id="nav" aria-label="Main">
      ${NAV.map(([r, t]) => `<a href="@/${r}"${r === route ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
      <a class="nav-phone" href="${SITE.tel}">${ico.phone}<span class="num">${SITE.phone}</span></a>
      <a class="btn btn-primary btn-sm" href="@/contact/"${route === 'contact/' ? ' aria-current="page"' : ''}>Get a quote</a>
    </nav>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Menu">${ico.menu}${ico.close}</button>
  </div>
</header>`;

const band = (h = 'Got a roof that needs looking at?', p = 'Call or send the details and we’ll come out, look at the job and give you a free quote. No deposit, and you pay when it’s done.') => `<section class="band">
  <div class="wrap band-row">
    <div>
      <h2>${h}</h2>
      <p>${p}</p>
    </div>
    ${ctas()}
  </div>
</section>`;

const footer = () => `<footer class="site-foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <p class="foot-name">${logo()}</p>
      <p>Roofing, building and renovations. ${SITE.area}.</p>
    </div>
    <div>
      <h3>Pages</h3>
      <ul>${NAV.map(([r, t]) => `<li><a href="@/${r}">${t}</a></li>`).join('')}<li><a href="@/contact/">Get a quote</a></li></ul>
    </div>
    <div>
      <h3>Services</h3>
      <ul>${SERVICES.map(s => `<li><a href="@/services/#${s.id}">${s.name}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h3>Contact</h3>
      <ul class="foot-contact">
        <li>${ico.phone}<a class="num" href="${SITE.tel}">${SITE.phone}</a></li>
        <li>${ico.mail}<a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li>${ico.pin}<span>${SITE.area}</span></li>
      </ul>
    </div>
  </div>
  <div class="wrap foot-base">
    <span>© 2026 ${SITE.name}</span>
    <span><a href="${SITE.facebook}" rel="noopener" target="_blank">Facebook</a><a href="${SITE.reviews}" rel="noopener" target="_blank">Reviews on MyJobQuote</a></span>
  </div>
</footer>`;

const layout = ({ route, title, desc, body }) => `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="@/img/job-01.jpg">
<link rel="icon" href="@/img/mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="@/styles.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'RoofingContractor', name: SITE.name, telephone: '+447379522061', email: SITE.email, areaServed: 'Scotland', founder: SITE.owner, sameAs: [SITE.facebook] })}</script>
</head>
<body>
${header(route)}
<main id="main">
${body}
</main>
${footer()}
<script src="@/script.js" defer></script>
</body>
</html>
`;

const phead = (eb, h, p) => `<section class="phead">
  <div class="wrap">
    ${eyebrow(eb)}
    <h1>${h}</h1>
    ${p ? `<p class="lead">${p}</p>` : ''}
  </div>
</section>`;

const rating = () => `<a class="rating" href="${SITE.reviews}" rel="noopener" target="_blank">${ico.star}<span><strong class="num">4.8</strong> from <span class="num">83</span> reviews on MyJobQuote</span></a>`;

// The moment: his own terms, set out like a written guarantee
const termsCard = (list = TERMS) => `<figure class="terms">
  <div class="terms-head">
    <img src="@/img/mark.svg" alt="" width="40" height="40" loading="lazy">
    <div><strong>Our terms, in writing</strong><span class="mono">Given on every job</span></div>
  </div>
  <ol>
    ${list.map(([t, d]) => `<li>${ico.check}<div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}
  </ol>
  <figcaption>Pay when the job’s done. Nothing up front.</figcaption>
</figure>`;

const review = ([q, name, job, date]) => `<blockquote class="review">
  <p>${q}</p>
  <footer><strong>${name}</strong><span>${job}</span><span class="mono">${date}</span></footer>
</blockquote>`;

const pages = {};

/* ---------- home ---------- */
pages[''] = layout({
  route: '', title: `${SITE.name} | Roofers in Glasgow, covering all of Scotland`,
  desc: 'New roofs, roof repairs, chimneys, guttering, roughcasting and building work. Glasgow based, covering all of Scotland. No deposit, pay when the job is done.',
  body: `<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      ${eyebrow(SITE.area)}
      <h1>Roof repairs and new roofs, paid for when the job’s done</h1>
      <p class="lead">${SITE.name} is ${SITE.owner}’s crew. Slates, tiles, chimneys, gutters, roughcast and general building work, with a free quote first and a guarantee after.</p>
      ${ctas()}
      ${rating()}
    </div>
    <figure class="hero-photo">
      ${photo(PHOTOS[0], '', '(min-width: 64rem) 55vw, 100vw', false)}
      <figcaption class="mono">On the job, tiled roof repair</figcaption>
    </figure>
  </div>
</section>

<section class="facts-strip">
  <div class="wrap">
    <ul class="facts">
      <li><strong>No deposit</strong><span>Pay on completion</span></li>
      <li><strong>Guarantee</strong><span>After every job</span></li>
      <li><strong>7 days</strong><span>Cooling-off period</span></li>
      <li><strong>From £40</strong><span>Gutter cleans</span></li>
    </ul>
  </div>
</section>

<section>
  <div class="wrap split">
    <div class="split-head">
      ${eyebrow('What we do')}
      <h2>All types of roofing and building work</h2>
      <p class="lead">No job too big or small. From a slipped slate or a blocked gutter to a full new roof.</p>
      <a class="link" href="@/services/">All services ${ico.arrow}</a>
    </div>
    <ul class="svc-list">
      ${SERVICES.map(s => `<li><a href="@/services/#${s.id}">${ico[s.icon]}<span><strong>${s.name}</strong><span>${s.line}</span></span>${ico.arrow}</a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="tint">
  <div class="wrap split split-terms">
    <div class="split-head">
      ${eyebrow('How we work')}
      <h2>We turn up when we say we will</h2>
      <p class="lead">Our team are in company workwear with the logo and name, and we take photos before, during and after the job so you can see exactly what was done on your roof.</p>
      ${ctas('Ask for a quote')}
    </div>
    ${termsCard()}
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <div>
        ${eyebrow('Our work')}
        <h2>Recent jobs, photographed on the day</h2>
      </div>
      <a class="link" href="@/gallery/">See all photos ${ico.arrow}</a>
    </div>
    <div class="strip">
      ${[PHOTOS[1], PHOTOS[3], PHOTOS[4], PHOTOS[2]].map(p => `<figure>${photo(p, '', '(min-width: 64rem) 25vw, 50vw')}<figcaption>${p[1]}</figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="tint">
  <div class="wrap">
    <div class="sec-head">
      <div>
        ${eyebrow('Reviews')}
        <h2>What customers say</h2>
      </div>
      ${rating()}
    </div>
    <div class="reviews">
      ${REVIEWS.slice(0, 3).map(review).join('')}
    </div>
  </div>
</section>

${band()}`,
});

/* ---------- services ---------- */
pages['services/'] = layout({
  route: 'services/', title: `Services | ${SITE.name}`,
  desc: 'New roofs, roof repairs, slates, tiling, leadwork, chimneys, gutters, uPVC roofline, roughcasting, extensions and general building work across Scotland.',
  body: `${phead('Services', 'Roofing, building and renovations', 'All types of roofing and building work undertaken, across Scotland. Every job starts with a free quote and ends with an invoice and guarantee.')}
<section class="flush">
  <div class="wrap svc-detail">
    ${SERVICES.map((s, i) => `<article id="${s.id}" class="svc">
      <div class="svc-title">${ico[s.icon]}<h2 class="h3">${s.name}</h2></div>
      <p>${s.line}</p>
      <ul class="ticks">${s.points.map(p => `<li>${ico.check}${p}</li>`).join('')}</ul>
      ${i === 0 ? `<p class="note">Free gutter clean with every roof job.</p>` : ''}
    </article>`).join('')}
  </div>
</section>
<section class="tint">
  <div class="wrap split split-terms">
    <div class="split-head">
      ${eyebrow('Before we start')}
      <h2>A free quote, an honest price</h2>
      <p class="lead">We come out to look at the job, give you advice and a price. If you go ahead, you pay nothing until the work is done and you’re happy with it.</p>
      ${ctas()}
    </div>
    ${termsCard(TERMS.slice(0, 4))}
  </div>
</section>
${band()}`,
});

/* ---------- gallery ---------- */
pages['gallery/'] = layout({
  route: 'gallery/', title: `Our work | ${SITE.name}`,
  desc: 'Photos from recent roofing jobs by Central Roofing & Building.',
  body: `${phead('Our work', 'Photos from recent jobs', 'Taken by the crew on the day.')}
<section class="flush">
  <div class="wrap gallery">
    ${PHOTOS.map(p => `<figure class="${p[2] > p[3] ? 'wide' : ''}">${photo(p, '', p[2] > p[3] ? '(min-width: 64rem) 66vw, 100vw' : '(min-width: 64rem) 33vw, 100vw')}<figcaption>${p[1]}</figcaption></figure>`).join('')}
  </div>
  <div class="wrap"><p class="note center">More jobs are posted on <a class="link-inline" href="${SITE.facebook}" rel="noopener" target="_blank">our Facebook</a>.</p></div>
</section>
${band()}`,
});

/* ---------- about ---------- */
pages['about/'] = layout({
  route: 'about/', title: `About | ${SITE.name}`,
  desc: 'Central Roofing & Building is Darryl Mclaren’s Glasgow-based roofing and building crew, covering all of Scotland.',
  body: `<section class="hero about-hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      ${eyebrow('About us')}
      <h1>A Glasgow-based crew, working right across Scotland</h1>
      <p class="lead">${SITE.name} is run by ${SITE.owner}. We take on roofing and building work of every size, and we cover all of Scotland.</p>
      <p>We come out to quote, give honest advice and take photos before, during and after every job to keep you right. Our team are friendly and polite, and happy to go the extra mile to have your property looked after.</p>
      ${ctas()}
    </div>
    <figure class="hero-photo">
      ${photo(PHOTOS[1], 'One of the crew fitting replacement slates', '(min-width: 64rem) 50vw, 100vw', false)}
    </figure>
  </div>
</section>
<section class="tint">
  <div class="wrap">
    <div class="sec-head">
      <div>
        ${eyebrow('Reviews')}
        <h2>From customers on MyJobQuote</h2>
      </div>
      ${rating()}
    </div>
    <div class="reviews">
      ${REVIEWS.map(review).join('')}
    </div>
  </div>
</section>
${band()}`,
});

/* ---------- contact ---------- */
const field = (label, type = 'text', req = false, ac = '') => `<label><span>${label}${req ? '' : ' <span class="muted">(optional)</span>'}</span><input name="${label}" type="${type}"${req ? ' required' : ''}${ac ? ` autocomplete="${ac}"` : ''}></label>`;

pages['contact/'] = layout({
  route: 'contact/', title: `Get a free quote | ${SITE.name}`,
  desc: 'Call 07379 522061 or send the details of your roofing or building job for a free quote.',
  body: `${phead('Get a quote', 'Tell us about the job', 'Call, or send the details below and the form will open your email app with everything filled in. We’ll get back to you to arrange a free quote.')}
<section class="flush">
  <div class="wrap contact-grid">
    <form class="form" data-mailto="${SITE.email}" data-subject="Quote request from the website">
      <div class="row2">${field('Name', 'text', true, 'name')}${field('Phone', 'tel', true, 'tel')}</div>
      <div class="row2">${field('Email', 'email', false, 'email')}${field('Town or postcode', 'text', true, 'postal-code')}</div>
      <label><span>Type of work</span><select name="Type of work">${SERVICES.map(s => `<option>${s.name}</option>`).join('')}<option>Something else</option></select></label>
      <label><span>What needs doing</span><textarea name="Details" rows="5" required></textarea></label>
      <button class="btn btn-primary" type="submit">Send the details ${ico.arrow}</button>
      <p class="muted small">No deposit is ever taken. Quotes are free.</p>
    </form>
    <aside class="contact-card">
      <a class="big-phone" href="${SITE.tel}"><span class="muted">Call or text</span><strong class="num">${SITE.phone}</strong></a>
      <ul class="foot-contact">
        <li>${ico.mail}<a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li>${ico.pin}<span>${SITE.area}</span></li>
        <li>${ico.camera}<a href="${SITE.facebook}" rel="noopener" target="_blank">Job photos on Facebook</a></li>
      </ul>
      ${rating()}
    </aside>
  </div>
</section>`,
});

/* ---------- write ---------- */
for (const [route, html] of Object.entries(pages)) {
  const depth = route.split('/').filter(Boolean).length;
  const R = depth ? '../'.repeat(depth) : './';
  const out = html
    .replace(/(href|src|content)="@\/([^"]*)"/g, (m, a, p) => `${a}="${R}${p}"`)
    .replace(/srcset="([^"]*)"/g, (m, s) => `srcset="${s.replaceAll('@/', R)}"`);
  if (out.includes('@/')) throw new Error('Unresolved link in ' + route);
  if (route) mkdirSync(new URL(route, import.meta.url), { recursive: true });
  writeFileSync(new URL(route + 'index.html', import.meta.url), out);
}
console.log(`Built ${Object.keys(pages).length} pages: ${Object.keys(pages).map(r => '/' + r).join(', ')}`);
