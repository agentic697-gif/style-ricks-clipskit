#!/usr/bin/env bash
# QA a finished kit render: container facts, black stretches, and a grid of sample frames to look at.
set -euo pipefail
MP4=${1:?usage: qa.sh file.mp4}
OUTDIR=${2:-/tmp/qa}
rm -rf "$OUTDIR"; mkdir -p "$OUTDIR"
echo "=== container"
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels -of default=nw=1 "$MP4"
echo "=== black stretches (min 0.15 s)"
ffmpeg -hide_banner -i "$MP4" -vf "blackdetect=d=0.15:pix_th=0.10" -an -f null - 2>&1 | grep -i "black_start" || echo "none"
echo "=== frozen stretches (min 1 s, identical frames)"
ffmpeg -hide_banner -i "$MP4" -vf "freezedetect=n=0.001:d=1" -an -f null - 2>&1 | grep -i "freeze_start" || echo "none"
echo "=== frames"
ffmpeg -hide_banner -loglevel error -i "$MP4" -vf "fps=1/4,scale=300:-1" "$OUTDIR/f%03d.jpg"
python3 - "$OUTDIR" <<'PY'
import sys, glob, os
from PIL import Image
d = sys.argv[1]
fs = sorted(glob.glob(os.path.join(d, 'f*.jpg')))
if not fs: sys.exit('no frames')
cols, rows = 6, 3
w, h = Image.open(fs[0]).size
sheet = Image.new('RGB', (w * cols + 10 * (cols + 1), h * rows + 10 * (rows + 1)), (18, 18, 18))
for i, f in enumerate(fs[:cols * rows]):
    im = Image.open(f).convert('RGB')
    sheet.paste(im, (10 + (i % cols) * (w + 10), 10 + (i // cols) * (h + 10)))
out = os.path.join(d, 'sheet.jpg')
sheet.save(out, quality=88)
print('sheet', out, sheet.size, len(fs), 'frames sampled')
PY
