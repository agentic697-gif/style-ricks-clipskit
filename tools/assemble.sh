#!/usr/bin/env bash
# Assemble a render from GitHub Actions shard artifacts (runs on the machine that
# dispatched the workflow - the runners only render frames).
#
#   bash tools/assemble.sh <run-id>[,<run-id>...] [project] [out.mp4]
#
# Pass more than one run id to join frames from several runs (e.g. re-render a shard
# that failed in its own run). Duplicate frame numbers are still refused.
#
# 1. downloads every frames-* artifact of those runs
# 2. checks the frame numbers are contiguous, then renumbers them 1..N
# 3. burns the glow + captions and muxes the voice with ffmpeg
# 4. prints the finished file's duration / size / frame count
set -euo pipefail
RUNS=${1:?usage: assemble.sh <run-id>[,<run-id>...] [project] [out.mp4]}
PROJECT=${2:-romawi}
OUT=${3:-out/${PROJECT}-${RUNS//,/-}.mp4}
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/chunks" "$WORK/frames" "$(dirname "$OUT")"

IFS=',' read -ra IDS <<< "$RUNS"
for id in "${IDS[@]}"; do
  echo "downloading run $id"
  gh run download "$id" -D "$WORK/chunks/$id"
done

python3 - "$WORK" <<'PY'
import os, re, shutil, sys
work = sys.argv[1]
frames = []
for root, _, names in os.walk(os.path.join(work, 'chunks')):
    for n in names:
        m = re.fullmatch(r'f(\d+)\.jpg', n)
        if m:
            frames.append((int(m.group(1)), os.path.join(root, n)))
frames.sort()
if not frames:
    sys.exit('no f####.jpg frames found in the artifacts')
idx = [i for i, _ in frames]
dupes = len(idx) - len(set(idx))
missing = sorted(set(range(idx[0], idx[-1] + 1)) - set(idx))
if missing:
    sys.exit(f'{len(missing)} frames missing (first: {missing[:6]}) - shards did not all finish')
if dupes:
    sys.exit(f'{dupes} duplicate frame numbers across shards')
dst = os.path.join(work, 'frames')
for k, (_, src) in enumerate(frames, start=1):
    shutil.copyfile(src, os.path.join(dst, 'f%04d.jpg' % k))
print(f'{len(frames)} frames, {idx[0]}..{idx[-1]}, renumbered 1..{len(frames)}')
PY

FPS=$(python3 -c "import re;print(re.search(r'FPS\s*=\s*([\d.]+)', open('projects/${PROJECT}/web/story.js').read()).group(1))")

AUD="projects/${PROJECT}/voice_tight.wav"
[ -f "projects/${PROJECT}/mix.wav" ] && AUD="projects/${PROJECT}/mix.wav"   # voice + sound design bed
ffmpeg -y -framerate "$FPS" -i "$WORK/frames/f%04d.jpg" -i "$AUD" \
  -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=projects/${PROJECT}/captions.ass:fontsdir=tools/fonts[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"

echo "--- $OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration,size -of default=noprint_wrappers=1 "$OUT"
