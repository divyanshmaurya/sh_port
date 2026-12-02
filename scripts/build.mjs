#!/usr/bin/env node
// Zero-dependency static build: content.json + src/* -> public/
// Usage: node scripts/build.mjs
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");
const C = JSON.parse(readFileSync(join(ROOT, "content.json"), "utf8"));
const css = minifyCss(readFileSync(join(ROOT, "src/styles.css"), "utf8"));
const themeInit = readFileSync(join(ROOT, "src/theme-init.js"), "utf8").trim();
const mainJs = readFileSync(join(ROOT, "src/main.js"), "utf8").trim();
const warnings = [];

// ---------- helpers ----------
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sha = (s) => "'sha256-" + createHash("sha256").update(s, "utf8").digest("base64") + "'";
const isTodo = (v) => !v || String(v).startsWith("TODO");
const img = (name) => existsSync(join(PUB, "images", name));
const abs = (p) => C.site.url.replace(/\/$/, "") + p;

function minifyCss(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

/** <picture> with WebP + JPEG fallback. sizes: [small, large] widths; ratio: [w, h]. */
function picture(name, [s, l], [rw, rh], { alt = "", lazy = true, sizes = "100vw", cls = "" } = {}) {
  if (!img(`${name}-${l}.webp`)) {
    warnings.push(`image public/images/${name}-${l}.webp missing (run npm run images)`);
    return "";
  }
  const h = (w) => Math.round((w * rh) / rw);
  const set = (ext) => `/images/${name}-${s}.${ext} ${s}w, /images/${name}-${l}.${ext} ${l}w`;
  return `<picture${cls ? ` class="${cls}"` : ""}><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="/images/${name}-${l}.jpg" srcset="${set("jpg")}" sizes="${sizes}" width="${l}" height="${h(l)}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}></picture>`;
}

const icon = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.84-2.06 3.8-2.06 4.06 0 4.84 2.6 4.84 6V21h-4v-5.1c0-1.22-.02-2.8-1.7-2.8-1.72 0-1.98 1.33-1.98 2.7V21h-4V9.75Z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  moon: '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  sun: '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
};

// ---------- copy private PDFs (unchanged bytes) ----------
const PDFS = ["Patent_Publication_202511133374.pdf", "Resume_Sheshansh_Maurya.pdf"];
mkdirSync(join(PUB, "docs"), { recursive: true });
for (const f of PDFS) {
  const src = join(ROOT, "assets/private", f);
  const dst = join(PUB, "docs", f);
  if (existsSync(src)) copyFileSync(src, dst);
  else if (!existsSync(dst)) warnings.push(`public/docs/${f} missing — put the original in assets/private/ and rebuild`);
}

// ---------- system diagram (inline SVG, two layouts) ----------
function box(x, y, w, h, b, key = false) {
  const lines = b.lines.map((t, i) => `<text class="d-line" x="${x + 16}" y="${y + 52 + i * 19}">${esc(t)}</text>`).join("");
  return `<g><rect class="d-box${key ? " d-box--key" : ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="d-title" x="${x + 16}" y="${y + 30}">${esc(b.title)}</text>${lines}</g>`;
}
function marker(id) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="d-head" d="M0 0 10 5 0 10z"/></marker></defs>`;
}
function diagram() {
  const D = C.patent.diagram;
  const a = (d, id) => `<path class="d-arrow d-flow" d="${d}" marker-end="url(#${id})"/>`;
  const horiz = `<svg class="d-h" viewBox="0 0 1000 300" role="img" aria-labelledby="dh-t dh-d"><title id="dh-t">${esc(D.title)}</title><desc id="dh-d">${esc(D.description)}</desc>${marker("ah")}
${box(10, 18, 240, 112, D.sensorsElectricity)}${box(10, 170, 240, 92, D.sensorsWater)}
${a("M250 74 C292 74 292 136 326 140", "ah")}${a("M250 216 C292 216 292 164 326 160", "ah")}
<text class="d-label" x="262" y="155">${esc(D.wirelessLabel)}</text>
${box(330, 105, 170, 92, D.node)}${a("M500 151 H544", "ah")}
${box(548, 82, 206, 136, D.edge, true)}${a("M754 151 H798", "ah")}
${box(802, 82, 188, 136, D.dashboard)}</svg>`;
  const vert = `<svg class="d-v" viewBox="0 0 340 660" role="img" aria-labelledby="dv-t dv-d"><title id="dv-t">${esc(D.title)}</title><desc id="dv-d">${esc(D.description)}</desc>${marker("av")}
${box(10, 6, 290, 108, D.sensorsElectricity)}${box(10, 130, 290, 90, D.sensorsWater)}
${a("M300 60 H326 V310 H306", "av")}${a("M155 220 V258", "av")}
<text class="d-label" x="166" y="244">${esc(D.wirelessLabel)}</text>
${box(10, 262, 290, 90, D.node)}${a("M155 352 V384", "av")}
${box(10, 388, 290, 110, D.edge, true)}${a("M155 498 V530", "av")}
${box(10, 534, 290, 110, D.dashboard)}</svg>`;
  return `<figure class="diagram"><figcaption>${esc(D.title)}</figcaption>${horiz}${vert}</figure>`;
}

// ---------- sections ----------
const P = C.person;
const hasPhoto = img("photo-480.webp") && img("photo-960.webp");
if (!hasPhoto) warnings.push("profile photo not found — hero uses the monogram fallback (add assets/private/photo.jpg, run npm run images)");

const monogram = `<div class="monogram" role="img" aria-label="${esc(P.initials)}"><svg viewBox="0 0 400 500" aria-hidden="true" fill="none" stroke="#2dd4bf" stroke-opacity=".35"><path d="M40 420 120 330 210 360 300 250 360 290M120 330 150 200 260 150 300 250M150 200 70 140M260 150 330 80"/><g fill="#2dd4bf" fill-opacity=".8" stroke="none"><circle cx="40" cy="420" r="5"/><circle cx="120" cy="330" r="6"/><circle cx="210" cy="360" r="4"/><circle cx="300" cy="250" r="7"/><circle cx="360" cy="290" r="4"/><circle cx="150" cy="200" r="5"/><circle cx="260" cy="150" r="6"/><circle cx="70" cy="140" r="4"/><circle cx="330" cy="80" r="5"/></g><circle cx="300" cy="250" r="22"/><circle cx="300" cy="250" r="40" stroke-opacity=".18"/></svg><span aria-hidden="true">${esc(P.initials)}</span></div>`;

const portrait = hasPhoto
  ? `<picture><source type="image/webp" srcset="/images/photo-480.webp 480w, /images/photo-960.webp 960w" sizes="(min-width: 48rem) 22rem, 80vw"><img src="/images/photo-480.jpg" srcset="/images/photo-480.jpg 480w, /images/photo-960.jpg 960w" sizes="(min-width: 48rem) 22rem, 80vw" width="480" height="600" alt="${esc(P.photoAlt)}" fetchpriority="high"></picture>`
  : monogram;

const B = C.hero.buttons;
const hero = `<section class="hero" aria-labelledby="hero-name"><div class="wrap">
<div>
<h1 id="hero-name">${esc(P.name)}</h1>
<p class="role">${esc(P.role)}</p>
<p class="location">${icon.pin}<span>${esc(P.location)}</span></p>
<div class="btn-row">
<a class="btn btn--primary" href="mailto:${esc(P.email)}">${icon.mail}${esc(B.email)}</a>
<a class="btn" href="${esc(P.linkedin)}" rel="me noopener">${icon.linkedin}${esc(B.linkedin)}</a>
<a class="btn" href="${esc(C.hero.resumeHref)}" type="application/pdf">${icon.doc}${esc(B.resume)}</a>
${P.github ? `<a class="btn" href="${esc(P.github)}" rel="me noopener">${icon.github}${esc(B.github)}</a>` : "<!-- PLACEHOLDER: person.github (leave empty to hide) -->"}
</div></div>
<div class="portrait">${portrait}</div>
</div></section>`;

let n = 0;
const head = (id, label) => `<div class="section-head"><span class="num" aria-hidden="true">${String(++n).padStart(2, "0")}</span><h2 id="${id}-h">${esc(label)}</h2></div>`;
const bullets = (arr) => `<ul class="bullets">${arr.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;

const A = C.about;
const about = `<section class="section about" id="about" aria-labelledby="about-h">
<div class="art art--adaptive" aria-hidden="true">${picture("about-bg", [800, 1600], [16, 9], { alt: "" })}</div>
<div class="wrap">${head("about", A.heading)}
<div class="about-grid"><div class="about-text">${A.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
<div class="card edu"><h3>${esc(A.educationHeading)}</h3>${A.education
  .map(
    (e) => `<p class="school">${esc(e.school)}</p><p class="meta">${esc(e.place)} · ${esc(e.dates)}</p><p class="degree">${esc(e.degree)}</p><p class="label">${esc(e.courseworkLabel)}</p><ul class="chips">${e.coursework.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`
  )
  .join("")}</div></div></div></section>`;

const divider = `<div class="divider art--adaptive" aria-hidden="true">${picture("divider", [960, 1920], [8, 1], { alt: "" })}</div>`;

const PT = C.patent;
const L = PT.links;
if (isTodo(L.ipIndiaHref)) warnings.push("patent.links.ipIndiaHref is a placeholder (IP India e-register URL)");
const ipIndia = isTodo(L.ipIndiaHref)
  ? `<!-- PLACEHOLDER: patent.links.ipIndiaHref --><span class="pending">${esc(L.ipIndiaLabel)} — ${esc(L.pendingSuffix)}</span>`
  : `<a class="btn" href="${esc(L.ipIndiaHref)}" rel="noopener">${icon.ext}${esc(L.ipIndiaLabel)}</a>`;
const patent = `<section class="section patent" id="patent" aria-labelledby="patent-h">
<div class="art" aria-hidden="true">${picture("patent-hero", [800, 1600], [16, 9], { alt: "" })}</div>
<div class="wrap">${head("patent", PT.heading)}
<p class="badge">${esc(PT.badge)}</p>
<h3 class="patent-title">${esc(PT.title)}</h3>
<ul class="patent-meta">${PT.meta.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
<div class="patent-body">${bullets(PT.bullets)}${diagram()}
<div class="btn-row"><a class="btn btn--primary" href="${esc(L.publicationHref)}" type="application/pdf">${icon.doc}${esc(L.publicationLabel)}</a>${ipIndia}</div>
</div></div></section>`;

const E = C.experience;
const experience = `<section class="section" id="experience" aria-labelledby="experience-h"><div class="wrap">${head("experience", E.heading)}
${E.items
  .map((j) => {
    const posts = j.posts && j.posts.length
      ? `<div class="posts"><h4>${esc(j.postsHeading)}</h4><ul class="bullets">${j.posts.map((p) => `<li><a href="${esc(p.url)}">${esc(p.title)}</a></li>`).join("")}</ul></div>`
      : "<!-- PLACEHOLDER: experience.items[].posts — add {title,url} entries to list the deepaiminds.com posts -->";
    return `<article class="card job"><div class="job-side"><p class="dates">${esc(j.dates)}</p><p class="org">${esc(j.org)}</p><p class="site"><a href="${esc(j.orgUrl)}" rel="noopener">${esc(j.orgUrlLabel)}</a></p><p class="place">${esc(j.place)}</p></div>
<div class="job-main"><h3>${esc(j.role)}</h3>${bullets(j.bullets)}${posts}</div></article>`;
  })
  .join("")}</div></section>`;

const PR = C.projects;
const projects = `<section class="section" id="projects" aria-labelledby="projects-h"><div class="wrap">${head("projects", PR.heading)}
${PR.items
  .map(
    (p) => `<article class="card project"><div class="project-art art--adaptive">${picture(p.image, [600, 1200], [16, 9], { alt: p.imageAlt, sizes: "(min-width: 56rem) 30rem, 100vw" })}</div>
<div class="project-body"><h3>${esc(p.title)}</h3><p class="meta">${esc(p.context)} · ${esc(p.dates)}</p>${bullets(p.bullets)}</div></article>`
  )
  .join("")}</div></section>`;

const S = C.skills;
const skills = `<section class="section" id="skills" aria-labelledby="skills-h"><div class="wrap">${head("skills", S.heading)}
<div class="skills-grid">${S.groups.map((g) => `<div class="card skill-group"><h3>${esc(g.name)}</h3><ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("")}</div></div></section>`;

const AC = C.achievements;
const achievements = `<section class="section" id="achievements" aria-labelledby="achievements-h"><div class="wrap">${head("achievements", AC.heading)}
<div class="ach-grid"><div class="card"><h3>${esc(AC.achievementsHeading)}</h3>${bullets(AC.items)}</div>
<div class="card"><h3>${esc(AC.certificationsHeading)}</h3>${bullets(AC.certifications)}</div></div></div></section>`;

// ---------- page shell ----------
const ogImage = img("og-image.jpg") ? abs("/images/og-image.jpg") : "";
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: P.name,
  url: C.site.url + "/",
  jobTitle: P.jobTitle,
  affiliation: { "@type": "Organization", name: P.affiliation.name, url: P.affiliation.url },
  worksFor: { "@type": "Organization", name: P.affiliation.name, url: P.affiliation.url },
  alumniOf: { "@type": "CollegeOrUniversity", name: P.alumniOf },
  address: { "@type": "PostalAddress", addressLocality: P.addressLocality, addressCountry: P.addressCountry },
  email: "mailto:" + P.email,
  ...(hasPhoto ? { image: abs("/images/photo-960.jpg") } : {}),
  sameAs: [P.linkedin, ...(P.github ? [P.github] : [])],
}).replace(/</g, "\\u003c");

function shell({ title, description, canonical, body, robots = "index,follow", social = true }) {
  const csp = [
    "default-src 'self'",
    "img-src 'self'",
    `style-src ${sha(css)}`,
    `script-src ${sha(themeInit)} ${sha(mainJs)}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
  const meta = social
    ? `<link rel="canonical" href="${canonical}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(P.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${esc(C.site.locale)}">
${ogImage ? `<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(hasPhoto ? P.photoAlt : PT.heroImageAlt)}">` : ""}
<meta property="profile:first_name" content="${esc(P.name.split(" ")[0])}">
<meta property="profile:last_name" content="${esc(P.name.split(" ").slice(1).join(" "))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
${ogImage ? `<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${esc(hasPhoto ? P.photoAlt : PT.heroImageAlt)}">` : ""}
<script type="application/ld+json">${jsonLd}</script>`
    : "";
  return `<!doctype html>
<html lang="${esc(C.site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(P.name)}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#fbfbfa" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1220" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${meta}
<script>${themeInit}</script>
<style>${css}</style>
</head>
<body>
<a class="skip-link" href="#main">${esc(C.site.skipLink)}</a>
<header class="site-header"><div class="wrap">
<a class="brand" href="/">${esc(P.name)}</a>
<nav class="nav" aria-label="Sections"><ul>${C.nav.map((l) => `<li><a href="/#${esc(l.id)}">${esc(l.label)}</a></li>`).join("")}</ul></nav>
<button class="theme-toggle" type="button" aria-label="${esc(C.site.themeToggleLabel)}" aria-pressed="false">${icon.moon}${icon.sun}</button>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer"><div class="wrap">
<ul><li><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></li><li><a href="${esc(P.linkedin)}" rel="me noopener">${esc(C.hero.buttons.linkedin)}</a></li>${P.github ? `<li><a href="${esc(P.github)}" rel="me noopener">${esc(C.hero.buttons.github)}</a></li>` : ""}</ul>
<p>${esc(C.footer.copyright)}</p>
</div></footer>
<script>${mainJs}</script>
</body>
</html>
`;
}

// Nav links use "/#id" so they also work from 404.html; on the home page make them plain "#id".
const home = shell({
  title: C.site.title,
  description: C.site.description,
  canonical: C.site.url + "/",
  body: [hero, about, divider, patent, experience, projects, skills, achievements].join("\n"),
}).replace(/href="\/#/g, 'href="#');
writeFileSync(join(PUB, "index.html"), home);

const nf = C.notFound;
writeFileSync(
  join(PUB, "404.html"),
  shell({
    title: `${nf.title} — ${P.name}`,
    description: C.site.description,
    canonical: C.site.url + "/404.html",
    robots: "noindex",
    social: false,
    body: `<section class="notfound"><div class="wrap"><h1>${esc(nf.title)}</h1><p>${esc(nf.text)}</p><p><a class="btn btn--primary" href="/">${esc(nf.back)}</a></p></div></section>`,
  })
);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(PUB, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${C.site.url}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`
);
writeFileSync(join(PUB, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${C.site.url}/sitemap.xml\n`);
writeFileSync(join(PUB, "CNAME"), new URL(C.site.url).hostname + "\n");
writeFileSync(
  join(PUB, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1220"/><text x="32" y="42" font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-size="28" font-weight="800" text-anchor="middle" fill="#2dd4bf">${esc(P.initials)}</text></svg>\n`
);

// Headers for Netlify / Cloudflare Pages (the same policy is in the <meta> tag for other hosts)
const headerCsp = `default-src 'self'; img-src 'self'; style-src ${sha(css)}; script-src ${sha(themeInit)} ${sha(mainJs)}; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`;
writeFileSync(
  join(PUB, "_headers"),
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: ${headerCsp}

/images/*
  Cache-Control: public, max-age=31536000, immutable
`
);
const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
vercel.headers = [
  {
    source: "/(.*)",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: headerCsp },
    ],
  },
  { source: "/images/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
];
writeFileSync(join(ROOT, "vercel.json"), JSON.stringify(vercel, null, 2) + "\n");

// ---------- report ----------
const kb = (b) => (b / 1024).toFixed(1) + " KB";
const imgs = readdirSync(join(PUB, "images"));
const sizeOf = (f) => statSync(join(PUB, "images", f)).size;
// Worst case first load = everything the page references, largest WebP variant of each.
const pageImgs = ["about-bg-1600.webp", "divider-1920.webp", "patent-hero-1600.webp", "music-wave-1200.webp"].concat(hasPhoto ? ["photo-960.webp"] : []);
const worst = pageImgs.filter((f) => imgs.includes(f)).reduce((s, f) => s + sizeOf(f), 0);
console.log(`Built public/index.html (${kb(Buffer.byteLength(home))}), 404.html, sitemap.xml, robots.txt, _headers`);
console.log(`Image weight if every image loads at its largest WebP size: ${kb(worst)} (budget 600 KB)`);
if (worst > 600 * 1024) console.warn("  !! over the 600 KB image budget");
if (warnings.length) {
  console.warn(`\nBefore launch (${warnings.length}):`);
  for (const w of warnings) console.warn("  - " + w);
}
