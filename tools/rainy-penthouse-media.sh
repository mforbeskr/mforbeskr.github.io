#!/usr/bin/env bash
# Makes the Rainy Penthouse web media from a finished render (run again when the final render is in).
#   tools/rainy-penthouse-media.sh <render.mp4> [showcase repo folder]
# Portfolio: assets/video/rainy-penthouse.mp4 (no audio, faststart) + assets/img/rainy-penthouse.webp (poster).
# Showcase (optional): assets/preview.webp (animated loop) and three detail crops.
# STILL is the moment (seconds) used for the poster and crops.
set -euo pipefail
SRC=${1:?render mp4}
SHOW=${2:-}
STILL=${STILL:-3}
SITE=$(cd "$(dirname "$0")/.." && pwd)

# crf 18 + grain keeps the thin rain streaks; higher crf smears them
# A 1440p/4K render is scaled down to 1080p for the web; the frame rate is kept as rendered
ffmpeg -v error -y -i "$SRC" -an -vf "scale='min(1920,iw)':-2:flags=lanczos" -c:v libx264 -preset slow -crf 18 -tune grain \
  -pix_fmt yuv420p -movflags +faststart "$SITE/assets/video/rainy-penthouse.mp4"
ffmpeg -v error -y -ss "$STILL" -i "$SRC" -frames:v 1 -vf "scale=1280:720:flags=lanczos" -c:v libwebp -quality 82 \
  "$SITE/assets/img/rainy-penthouse.webp"

if [ -n "$SHOW" ]; then
  mkdir -p "$SHOW/assets"
  ffmpeg -v error -y -i "$SRC" -vf "fps=12,scale=960:-2:flags=lanczos" -loop 0 -c:v libwebp_anim -q:v 70 -an \
    "$SHOW/assets/preview.webp"
  # crop boxes are for the camera framing at 1920x1080 (any render size is scaled to that first):
  # fireplace, neon shelf, rainy window and city
  ffmpeg -v error -y -ss "$STILL" -i "$SRC" -frames:v 1 -vf "scale=1920:1080:flags=lanczos,crop=640:400:300:300" -q:v 3 "$SHOW/assets/detail-fire.jpg"
  ffmpeg -v error -y -ss "$STILL" -i "$SRC" -frames:v 1 -vf "scale=1920:1080:flags=lanczos,crop=380:560:100:160" -q:v 3 "$SHOW/assets/detail-shelf.jpg"
  ffmpeg -v error -y -ss "$STILL" -i "$SRC" -frames:v 1 -vf "scale=1920:1080:flags=lanczos,crop=660:520:1260:180" -q:v 3 "$SHOW/assets/detail-window.jpg"
fi
ls -la "$SITE/assets/video/rainy-penthouse.mp4" "$SITE/assets/img/rainy-penthouse.webp" ${SHOW:+"$SHOW/assets"}
