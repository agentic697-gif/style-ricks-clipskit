#!/usr/bin/env python3
"""Plan one render: set fps / resolution / frame count, then split the frames into shards.

Usage:
  python3 tools/prepare_render.py --project romawi --shards 10 --out plan.json
  python3 tools/prepare_render.py --project romawi --fps 30 --width 720 --height 1280 --shards 1
  python3 tools/prepare_render.py --project romawi --frame-spec "1,40,120,300" --out plan.json   # stills check

What it does:
  * reads the project's native FPS/TOTAL from web/story.js
  * --fps scales the frame count so the video keeps the same duration (TOTAL is a frame count)
  * --frames overrides the frame count outright
  * rewrites FPS/TOTAL in web/story.js and W/H in web/main.js + index.html so the render
    really happens at the requested size
  * writes a JSON plan: {fps, width, height, frames, last_frame, stills, matrix:[{shard,spec,from,to}]}

The frame indices are 0-based (frame 0 is the first frame), matching render.mjs.
"""
import argparse, json, os, re, sys

def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()

def write(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--project', required=True)
    ap.add_argument('--fps', type=float, default=None)
    ap.add_argument('--frames', type=int, default=None)
    ap.add_argument('--width', type=int, default=None)
    ap.add_argument('--height', type=int, default=None)
    ap.add_argument('--shards', type=int, default=10)
    ap.add_argument('--frame-start', type=int, default=0)
    ap.add_argument('--frame-end', type=int, default=None)
    ap.add_argument('--frame-spec', default=None)
    ap.add_argument('--out', default=None)
    ap.add_argument('--gh-output', action='store_true', help='also print key=value lines for $GITHUB_OUTPUT')
    a = ap.parse_args()

    proj = os.path.join('projects', a.project)
    story_p, main_p, html_p = (os.path.join(proj, 'web', n) for n in ('story.js', 'main.js', 'index.html'))
    for p in (story_p, main_p, html_p):
        if not os.path.exists(p):
            sys.exit(f'missing {p}')

    story = read(story_p)
    m_fps = re.search(r'FPS\s*=\s*([\d.]+)', story)
    m_total = re.search(r'TOTAL\s*=\s*(\d+)', story)
    if not (m_fps and m_total):
        sys.exit('story.js must declare FPS and TOTAL (e.g. "export const FPS = 30, TOTAL = 493, DECK = 6;")')
    native_fps, native_total = float(m_fps.group(1)), int(m_total.group(1))

    fps = a.fps or native_fps
    if a.frames:
        frames = a.frames
    elif a.frame_spec:
        frames = native_total
    else:
        frames = max(1, round(native_total * fps / native_fps))

    main = read(main_p)
    m_wh = re.search(r'const W = (\d+), H = (\d+);', main)
    native_w, native_h = (int(m_wh.group(1)), int(m_wh.group(2))) if m_wh else (1080, 1920)
    width = a.width or native_w
    height = a.height or native_h

    # ---- write the requested settings back into the project (idempotent) ----
    new_story = re.sub(r'FPS\s*=\s*[\d.]+', f'FPS = {int(fps) if float(fps).is_integer() else fps}', story, count=1)
    new_story = re.sub(r'TOTAL\s*=\s*\d+', f'TOTAL = {frames}', new_story, count=1)
    if new_story != story:
        write(story_p, new_story)
    new_main = re.sub(r'const W = \d+, H = \d+;', f'const W = {width}, H = {height};', main, count=1)
    if new_main != main:
        write(main_p, new_main)
    html = read(html_p)
    new_html = re.sub(r'width="\d+" height="\d+"', f'width="{width}" height="{height}"', html, count=1)
    if new_html != html:
        write(html_p, new_html)

    # ---- shard plan ----
    if a.frame_spec:
        matrix = [{'shard': 0, 'spec': a.frame_spec, 'from': None, 'to': None}]
        stills = True
    else:
        start = a.frame_start
        end = (frames - 1) if a.frame_end is None else min(a.frame_end, frames - 1)
        if end < start:
            sys.exit(f'empty frame range {start}-{end}')
        n = end - start + 1
        shards = max(1, min(a.shards, n))
        per, rem = divmod(n, shards)
        matrix, cur = [], start
        for i in range(shards):
            take = per + (1 if i < rem else 0)
            lo, hi = cur, cur + take - 1
            matrix.append({'shard': i, 'spec': f'{lo}-{hi}', 'from': lo, 'to': hi})
            cur = hi + 1
        stills = False

    plan = {
        'project': a.project, 'fps': fps, 'width': width, 'height': height,
        'frames': frames, 'last_frame': frames - 1,
        'native_fps': native_fps, 'native_total': native_total,
        'stills': stills, 'shards': len(matrix), 'matrix': matrix,
    }
    if a.out:
        write(a.out, json.dumps(plan, indent=1))
    if a.gh_output:
        print(f"matrix={json.dumps(matrix)}")
        print(f"fps={int(fps) if float(fps).is_integer() else fps}")
        print(f"frames={frames}")
        print(f"width={width}")
        print(f"height={height}")
        print(f"project={a.project}")
        print(f"stills={'true' if stills else 'false'}")
    else:
        print(json.dumps(plan, indent=1))

if __name__ == '__main__':
    main()
