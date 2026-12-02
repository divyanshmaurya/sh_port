# sheshanshmaurya.com

Personal website of Sheshansh Maurya — Associate Software Engineer · AI + IoT.

A single static page: plain HTML, CSS and a few lines of vanilla JavaScript, generated from
one data file by a zero-dependency Node script. No framework, no backend, no CMS, no
analytics, no cookies, no third-party scripts or fonts.

```
content.json            ← ALL site text lives here
src/styles.css          ← styles (inlined into the page at build time)
src/theme-init.js       ← sets the saved theme before first paint (inlined)
src/main.js             ← theme toggle + active nav link (inlined)
scripts/build.mjs       ← content.json + src/ → public/index.html, 404.html, sitemap.xml, robots.txt, _headers
scripts/images.sh       ← photo + artwork → optimized WebP/JPEG in public/images/
scripts/make-placeholders.py ← draws the placeholder artwork
scripts/serve.mjs       ← local static server
public/                 ← the deployable site (committed, already built)
assets/private/         ← private originals — git-ignored, never published as-is
assets/generated/       ← drop AI-generated artwork here (git-ignored image files)
assets/image-prompts.md ← prompts, sizes and file names for the artwork
CONTENT_CHECK.md        ← every fact on the site and where it came from
```

## Run locally

Requires Node 18+. No `npm install` needed — there are no dependencies.

```bash
npm run dev
```

Builds and serves `public/` at http://localhost:4321. Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Regenerates `public/` from `content.json` and `src/`, copies the PDFs from `assets/private/`, prints the image-weight budget and a "Before launch" list of anything still missing |
| `npm run images` | Rebuilds `public/images/` from `assets/private/photo.jpg` and `assets/generated/*.png`, then runs the build (needs ImageMagick with WebP: `sudo apt install imagemagick` / `brew install imagemagick`) |
| `npm run placeholders` | Redraws the placeholder artwork into `assets/generated/` (needs Python 3 with Pillow + NumPy) |
| `npm run serve` | Serves `public/` without rebuilding |

### Editing content

Edit `content.json`, run `npm run build`, commit `content.json` **and** `public/`.
Never edit `public/index.html` by hand — it is overwritten on every build.

## The private-folder rule

`assets/private/` is in `.gitignore` and must stay there. It holds the originals:

| File | What happens to it |
|---|---|
| `assets/private/photo.jpg` | **Never copied, never committed.** `npm run images` writes an optimized copy — all EXIF/GPS metadata stripped, 4:5 crop, 480 px and 960 px wide, WebP + JPEG — to `public/images/photo-*.{webp,jpg}`, plus a 1200×630 social card `og-image.jpg`. Only those copies are used. |
| `assets/private/Patent_Publication_202511133374.pdf` | Copied byte-for-byte to `public/docs/` by `npm run build` and linked from the Patent section. No other patent document is published. |
| `assets/private/Resume_Sheshansh_Maurya.pdf` | Copied byte-for-byte to `public/docs/` and linked from the hero "Resume" button. |

If the photo is missing the hero shows a monogram tile instead, so the page still looks
finished. Before committing, `git status` should never list anything under `assets/private/`.

## Before launch

`npm run build` prints this list for whatever is still missing.

- [ ] **Photo** — put the original at `assets/private/photo.jpg`, run `npm run images`, commit `public/images/`.
- [ ] **Patent publication PDF** — put it at `assets/private/Patent_Publication_202511133374.pdf`, run `npm run build`, commit `public/docs/`.
- [ ] **Resume PDF** — put it at `assets/private/Resume_Sheshansh_Maurya.pdf`, run `npm run build`, commit `public/docs/`.
- [ ] **IP India e-register URL** for application 202511133374 → `patent.links.ipIndiaHref` in `content.json` (currently `TODO_IP_INDIA_URL`; until it is set, the page shows "View on IP India — link coming soon" as plain text, not a link).
- [ ] **GitHub profile URL** (optional) → `person.github`. Leave empty to hide; when set it appears as a hero button, in the footer and in the JSON-LD `sameAs`.
- [ ] **Deep AI Minds technical posts** (optional) → `experience.items[0].posts` as `[{ "title": "…", "url": "https://deepaiminds.com/…" }]`. When the list is empty the "Selected posts" block is hidden.
- [ ] **Artwork** (optional) — the images are procedural placeholders; to swap in AI-generated ones follow `assets/image-prompts.md`.
- [ ] Re-run Lighthouse after adding the real photo (see "Quality checks").

## Deploy

`public/` is committed pre-built, so every host can serve it as-is; each config below also
runs `npm run build` so the output always matches `content.json`. Pick **one** host.

### GitHub Pages

1. Push the repo to GitHub.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.** The included
   workflow (`.github/workflows/pages.yml`) builds and publishes `public/` on every push to `main`.
3. **Settings → Pages → Custom domain:** `sheshanshmaurya.com`, save, then tick **Enforce HTTPS**
   once the certificate is issued.

> GitHub Pages on a **private** repository needs a paid plan (GitHub Pro, Team or
> Enterprise). On a free account either make the repo public or use one of the other hosts.
> If you deploy elsewhere, delete `.github/workflows/pages.yml` so it does not fail on every push.

### Cloudflare Pages

1. Dashboard → **Workers & Pages → Create → Pages → Connect to Git**, pick the repo.
2. Framework preset: **None**. Build command: `npm run build`. Build output directory: `public`
   (`wrangler.toml` already declares it).
3. Deploy, then **Custom domains → Set up a custom domain** → `sheshanshmaurya.com` (and `www`).
   `public/_headers` sets the security headers and image caching.

### Netlify

1. **Add new site → Import an existing project**, pick the repo.
2. Nothing to configure: `netlify.toml` sets build command `npm run build` and publish dir `public`.
3. **Domain management → Add a domain** → `sheshanshmaurya.com`. `public/_headers` is honored.

### Vercel

1. **Add New → Project**, import the repo.
2. Nothing to configure: `vercel.json` sets build command, output dir `public` and headers.
3. **Settings → Domains** → add `sheshanshmaurya.com` and `www.sheshanshmaurya.com`.

## DNS for sheshanshmaurya.com

Make the apex (`sheshanshmaurya.com`) the canonical domain and redirect `www` to it.
At your domain registrar's DNS settings, remove any existing `A`/`AAAA`/`CNAME` records for
`@` and `www`, then add the records for your host. The hosts' dashboards show the exact
values for your project — prefer those if they differ from below.

**GitHub Pages**

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | `<github-username>.github.io` |

Optionally verify the domain under GitHub **Settings → Pages → Verified domains** (adds a TXT record) to prevent takeover.

**Cloudflare Pages** — an apex domain on Pages requires the domain's DNS to be on Cloudflare:
add the site to Cloudflare, switch the registrar's nameservers to the two Cloudflare
nameservers it gives you, then add the custom domain in Pages; Cloudflare creates the records:

| Type | Name | Value |
|---|---|---|
| CNAME (flattened) | @ | `<project>.pages.dev` |
| CNAME | www | `<project>.pages.dev` |

**Netlify**

| Type | Name | Value |
|---|---|---|
| A | @ | 75.2.60.5 |
| CNAME | www | `<site-name>.netlify.app` |

(Or use Netlify DNS by pointing the nameservers at Netlify.)

**Vercel**

| Type | Name | Value |
|---|---|---|
| A | @ | 76.76.21.21 |
| CNAME | www | `cname.vercel-dns.com` |

DNS changes can take from minutes to 48 hours. HTTPS certificates are issued automatically
by every host once the records resolve.

If you change the domain, update `site.url` in `content.json` and rebuild — the canonical
URL, Open Graph URLs, sitemap, robots.txt and `public/CNAME` all derive from it.

## What's in the page

- Sections: Hero · About (+ Education) · Patent (system diagram as inline SVG, two layouts:
  horizontal ≥ 46 rem, vertical below) · Experience · Projects · Skills · Achievements &
  Certifications · Footer.
- Light/dark: follows `prefers-color-scheme`; the toggle overrides it and is saved in
  `localStorage` (`theme`). The Patent band is dark in both modes for emphasis. The dark
  artwork is inverted to a light tint by CSS in light mode, under a background-colored scrim,
  so text stays readable in both.
- SEO: title, description, canonical, Open Graph + Twitter `summary_large_image` (uses the hero
  photo once present, otherwise the patent artwork), JSON-LD `Person` (name, jobTitle,
  affiliation, worksFor, alumniOf, address, email, sameAs LinkedIn), `sitemap.xml`, `robots.txt`.
- Accessibility: semantic landmarks, skip link, visible `:focus-visible` rings, alt text on
  content images (decorative backgrounds use `alt=""` and are hidden from assistive tech),
  `width`/`height` on every image, reduced-motion support.
- Security: a Content-Security-Policy with SHA-256 hashes for the inline CSS/JS is emitted
  both as a `<meta>` tag (GitHub Pages) and in `_headers` / `vercel.json` (other hosts).
  The hashes are recomputed on every build.

## Quality checks

Lighthouse 12, local build without the real photo or PDFs (2 December 2026):

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile | 100 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

Mobile: LCP 0.9 s, CLS 0, TBT 30 ms, 47 KiB transferred. To re-run:

```bash
npm run dev
```

```bash
npx lighthouse http://localhost:4321/ --view
```
