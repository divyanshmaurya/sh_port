#!/usr/bin/env bash
# Produce the web image set in public/images/ from:
#   assets/private/photo.jpg        (private original; never copied as-is)
#   assets/generated/<name>.png     (AI-generated or placeholder artwork)
# Requires ImageMagick (`magick` v7 or `convert` v6) with WebP support.
set -euo pipefail
cd "$(dirname "$0")/.."

if command -v magick >/dev/null 2>&1; then IM=(magick); else IM=(convert); fi
OUT=public/images
mkdir -p "$OUT"

# ---------- Profile photo: strip all metadata, 4:5 crop, 480w + 960w, WebP + JPEG ----------
PHOTO=assets/private/photo.jpg
if [[ -f "$PHOTO" ]]; then
  for w in 480 960; do
    h=$(( w * 5 / 4 ))
    "${IM[@]}" "$PHOTO" -auto-orient -strip -colorspace sRGB \
      -resize "${w}x${h}^" -gravity north -extent "${w}x${h}" \
      -define webp:method=6 -quality 78 "$OUT/photo-$w.webp"
    "${IM[@]}" "$PHOTO" -auto-orient -strip -colorspace sRGB \
      -resize "${w}x${h}^" -gravity north -extent "${w}x${h}" \
      -interlace Plane -sampling-factor 4:2:0 -quality 80 "$OUT/photo-$w.jpg"
  done
  echo "photo: wrote $OUT/photo-{480,960}.{webp,jpg} (EXIF stripped)"
else
  rm -f "$OUT"/photo-*.webp "$OUT"/photo-*.jpg
  echo "photo: $PHOTO not found — site will use the monogram hero"
fi

# ---------- Generated artwork ----------
# name:small-width:large-width
SPECS=("patent-hero:800:1600" "about-bg:800:1600" "music-wave:600:1200" "divider:960:1920")
for spec in "${SPECS[@]}"; do
  IFS=: read -r name s l <<<"$spec"
  src=""
  for ext in png jpg jpeg webp; do
    [[ -f "assets/generated/$name.$ext" ]] && src="assets/generated/$name.$ext" && break
  done
  if [[ -z "$src" ]]; then echo "art: assets/generated/$name.* missing — skipped"; continue; fi
  for w in "$s" "$l"; do
    "${IM[@]}" "$src" -strip -colorspace sRGB -resize "${w}x" \
      -define webp:method=6 -quality 70 "$OUT/$name-$w.webp"
    "${IM[@]}" "$src" -strip -colorspace sRGB -resize "${w}x" \
      -interlace Plane -sampling-factor 4:2:0 -quality 72 "$OUT/$name-$w.jpg"
  done
  echo "art: $name -> $OUT/$name-{$s,$l}.{webp,jpg}"
done

# ---------- Open Graph / Twitter card (1200x630) ----------
if [[ -f "$OUT/photo-960.jpg" ]]; then
  "${IM[@]}" -size 1200x630 xc:'#0b1220' \
    \( "$OUT/photo-960.jpg" -resize x630 \) -gravity center -composite \
    -strip -quality 82 "$OUT/og-image.jpg"
  echo "og: built from the hero photo"
elif [[ -f "$OUT/patent-hero-1600.jpg" ]]; then
  "${IM[@]}" "$OUT/patent-hero-1600.jpg" -resize 1200x630^ -gravity center -extent 1200x630 \
    -strip -quality 80 "$OUT/og-image.jpg"
  echo "og: built from patent-hero (no photo yet)"
fi
