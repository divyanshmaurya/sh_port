# Image prompts

The image tool available while building this site required a paid plan, so the
images in `public/images/` are **procedural placeholders** drawn by
`scripts/make-placeholders.py` in the target style, at the target sizes. They are
fine to launch with. To replace them with AI-generated versions:

1. Generate each image below with any text-to-image tool.
2. Save it as `assets/generated/<file name>.png` (overwriting the placeholder; that folder's
   image files are git-ignored).
3. Run `npm run images` — it strips metadata, resizes, writes WebP + JPEG variants to
   `public/images/`, and rebuilds the page.
4. Commit `public/images/`.

## Shared style (append to every prompt)

> Minimalist flat line-art with a soft glow. Background: very dark slate navy `#0b1220`.
> One accent color only: teal `#14b8a6`. Large calm empty areas. No text, letters or
> numbers. No logos. No people or faces. No devices, products, app screens, screenshots,
> certificates or anything that looks like a real product.

Dark backgrounds are intentional: the site shows them as-is in dark mode and the Patent
band, and inverts them to a light tint in light mode with CSS, so one file serves both.

## Rules

- Abstract or illustrative only. Never people, logos (NYU, Manipal, Deep AI Minds,
  Spotify or any other), product mockups, fake screenshots or certificates.
- The only photo of a person on the site is the supplied `assets/private/photo.jpg`.

## Images

| File name (in `assets/generated/`) | Generate at | Aspect | Output variants | Used in |
|---|---|---|---|---|
| `patent-hero.png` | 1600 × 900 | 16:9 | `patent-hero-800/1600.{webp,jpg}` | Patent section background |
| `about-bg.png` | 1600 × 900 | 16:9 | `about-bg-800/1600.{webp,jpg}` | About section background (right side) |
| `music-wave.png` | 1200 × 675 | 16:9 | `music-wave-600/1200.{webp,jpg}` | Music recommender project card |
| `divider.png` | 1920 × 240 (generate 21:9, crop to 8:1) | 8:1 | `divider-960/1920.{webp,jpg}` | Band between About and Patent |

### 1. `patent-hero.png` — 1600 × 900

```
Abstract minimalist illustration of a wireless sensor network: small glowing teal (#14b8a6)
nodes connected by fine thin lines, a few nodes emitting soft concentric signal rings, the
network concentrated in the right half of the frame and fading out toward the left, which
stays almost empty for text. Very dark slate-navy background (#0b1220), subtle radial teal
glow behind the network. Minimalist flat line-art with soft glow. No text, letters or
numbers, no logos, no people, no devices or products.
```

### 2. `about-bg.png` — 1600 × 900

```
Very subtle abstract circuit-trace pattern suggesting edge computing: thin orthogonal teal
(#14b8a6) traces with small round pads, dense on the far right and fading to nothing toward
the center and left. Near-black slate-navy background (#0b1220), low contrast, faint glow.
Minimalist flat line-art. No text, letters or numbers, no logos, no people, no chips with
markings.
```

### 3. `music-wave.png` — 1200 × 675

```
Abstract audio waveform: eight or nine smooth, flowing teal (#14b8a6) sine-like lines of
varying amplitude layered across the frame, tapering to flat at both edges, soft glow.
Dark slate-navy background (#0b1220). Minimalist flat line-art with a technical,
engineering feel. No text, no music notes, no logos, no people, no app interface.
```

### 4. `divider.png` — 1920 × 240

```
Soft abstract gradient texture: very smooth teal (#14b8a6) light diffusing from the center
into dark slate-navy (#0b1220) at the edges, faint fine grain, two or three barely visible
thin horizontal lines. Calm and minimal. No objects, no text, no logos, no people.
```

## Budget

Total image weight must stay under 600 KB on first load. `npm run build` prints the worst
case (every image at its largest WebP size); with the placeholders it is about 45 KB.
Generated images are usually larger — if the total creeps up, lower `-quality` in
`scripts/images.sh`.
