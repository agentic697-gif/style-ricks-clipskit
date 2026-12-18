#!/usr/bin/env bash
# Finish one episode of a kit render: download the shard artifacts, renumber the frames, encode the
# master with the mixed audio, QA it, and put it on a release.
#   bash tools/ehk_finish.sh <run-id> <ep> <frames> "<title>"
set -euo pipefail
RUN=${1:?run id}; EP=${2:?ep}; FRAMES=${3:?frames}; TITLE=${4:?title}
WORK=/tmp/finish-$EP; FR=/tmp/frames-$EP
rm -rf "$WORK" "$FR"; mkdir -p "$WORK" "$FR"
gh run download "$RUN" -D "$WORK"
python3 - "$WORK" "$FR" "$FRAMES" <<'PY'
import os, re, shutil, sys
work, fr, frames = sys.argv[1], sys.argv[2], int(sys.argv[3])
src = []
for root, _, names in os.walk(work):
    for n in names:
        m = re.fullmatch(r'f(\d+)\.jpg', n)
        if m: src.append((int(m.group(1)), os.path.join(root, n)))
src.sort()
idx = [i for i, _ in src]
missing = sorted(set(range(frames)) - set(idx))
assert not missing, f'{len(missing)} frames missing, first {missing[:5]}'
for k, (_, s) in enumerate(src, 1):
    shutil.copyfile(s, os.path.join(fr, 'f%04d.jpg' % k))
print(len(src), 'frames renumbered')
PY
ffmpeg -y -loglevel error -framerate 24 -i "$FR/f%04d.jpg" -i "projects/uji25d/$EP/mix2.wav" \
  -map 0:v -map 1:a -c:v libx264 -preset faster -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -shortest -movflags +faststart -threads 4 "out/$EP-master.mp4"
bash tools/kit_qa.sh "out/$EP-master.mp4" "/tmp/qa-$EP" | head -14
cp "out/$EP-master.mp4" "$EP-master.mp4"
gh release create "$EP-master" "$EP-master.mp4" --title "$EP master" --notes "$TITLE" >/dev/null
rm -f "$EP-master.mp4"
gh release view "$EP-master" --json assets -q '.assets[] | "\(.name) \(.size)"'
echo "https://github.com/agentic697-gif/style-ricks-clipskit/releases/download/$EP-master/$EP-master.mp4"
