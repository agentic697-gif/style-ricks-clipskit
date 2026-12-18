#!/usr/bin/env bash
# Assemble a kit (2.5D cartoon) render from GitHub Actions shard artifacts.
# The runners only render frames; this joins them and muxes the mixed audio.
#
#   bash tools/kit_assemble.sh <run-id> <project-dir> <audio.wav> <out.mp4> [fps]
#
# 1. downloads every kit-frames-shard* artifact of that run
# 2. checks the frame numbers are contiguous, then renumbers them 1..N
# 3. muxes the audio (voice + bed + sfx) with ffmpeg
# 4. prints the finished file's duration / size / frame count
set -euo pipefail
RUN=${1:?usage: kit_assemble.sh <run-id> <project-dir> <audio.wav> <out.mp4> [fps]}
PROJECT=${2:?project dir}
AUD=${3:?audio file}
OUT=${4:?out.mp4}
FPS=${5:-24}
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/chunks" "$WORK/frames" "$(dirname "$OUT")"

echo "downloading run $RUN"
gh run download "$RUN" -D "$WORK/chunks"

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
missing = sorted(set(range(idx[0], idx[-1] + 1)) - set(idx))
if missing:
    sys.exit(f'{len(missing)} frames missing (first: {missing[:6]}) - shards did not all finish')
if len(idx) != len(set(idx)):
    sys.exit('duplicate frame numbers across shards')
dst = os.path.join(work, 'frames')
for k, (_, src) in enumerate(frames, start=1):
    shutil.copyfile(src, os.path.join(dst, 'f%04d.jpg' % k))
print(f'{len(frames)} frames, {idx[0]}..{idx[-1]}, renumbered 1..{len(frames)}')
PY

ffmpeg -y -loglevel error -framerate "$FPS" -i "$WORK/frames/f%04d.jpg" -i "$AUD" \
  -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"

echo "--- $OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of default=nw=1 "$OUT"
