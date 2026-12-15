# Ricks Clips Style Kit

Everything needed to make YouTube Shorts in the Ricks Clips (@RicksClips3000) style with an AI agent: 2D bean-head characters
acting inside a detailed, inked 3D world, one continuous camera flight, narrated, captioned and rendered on a home PC.

It's built from a measured, frame-by-frame study of 19 Ricks Clips videos (~33,000 frames) and every lesson learned making
videos with it. Copy the *style*; write your own stories, scripts, characters and shots.

## Read first
| Doc | What |
|---|---|
| **[RULEBOOK.md](RULEBOOK.md)** | **The mandatory rules + pre-delivery checklist.** |
| [AGENTS.md](AGENTS.md) | Instructions for agent sessions working in this repo |
| [docs/01_STYLE_BIBLE.md](docs/01_STYLE_BIBLE.md) | Locked character style, motion rules, camera, sets, glow, captions, audio |
| [docs/02_SCRIPT_WRITING.md](docs/02_SCRIPT_WRITING.md) | The Ricks script formula |
| [docs/03_HOOK_WRITING.md](docs/03_HOOK_WRITING.md) | Triple hook: context, lean, contrarian snapback |
| [docs/04_PIPELINE.md](docs/04_PIPELINE.md) | Script → voice → timing → captions → cast → world → stills → mix → PC render |
| [docs/05_LESSONS_AND_FEEDBACK.md](docs/05_LESSONS_AND_FEEDBACK.md) | Mistakes already made once, so they never happen twice |
| [docs/07_RICKS_DEEP_STUDY.md](docs/07_RICKS_DEEP_STUDY.md) | **Measured frame-by-frame study of 19 Ricks videos**: motion layers, camera, transitions, hooks, scripts, sound, targets |
| [docs/08_SET_QUALITY_STUDY.md](docs/08_SET_QUALITY_STUDY.md) | The set-quality bar: why detailed sets read as expensive |

QA: `python3 tools/study/qa_motion.py preview.mp4` checks a render against Ricks's measured motion targets. Study tools and raw data: `tools/study/`, `reference/ricks-study/data/`.

## Layout
```
characters/   rick.js (LOCKED renderer), rick_ext.js (extra outfits/hats/props), sheets/ (roster + reference sheets)
engine/web/   three.js world, ink/DOF/grade passes, motion helpers, toonbase; main_template.js
tools/        tighten_voice.py, timing.py, captions.py, build_toon.py, new_project.py,
              render.mjs (cloud stills), render_pc.mjs + RENDER.bat (PC GPU render), sheet.py, fonts/
tools/study/  the measurement tools (motion, audio, transcripts) + the qa_motion gate
reference/    Ricks style study sheets and data, set reference set references, look-match reports, triple-hook transcript
kit/          the original cartoon-short-kit this grew out of
```

## Quick start
```bash
python3 tools/new_project.py my-video        # scaffold
# write projects/my-video/script.txt and place the approved voice file at voice.mp3
python3 tools/tighten_voice.py voice.mp3 voice_tight.wav            # silence-only trimming
python3 tools/timing.py voice_tight.wav projects/my-video/script.txt --out projects/my-video/work
python3 tools/captions.py projects/my-video/work/words.json projects/my-video/captions.ass
python3 tools/build_toon.py projects/my-video
```
Then the world, story, stills check, mix and the PC render: see docs/04_PIPELINE.md.


The study material in `reference/` (frame sheets, transcripts) is for style study only; the videos belong to their creators.
Built on the included cartoon-short-kit. Third-party notices: see THIRD_PARTY_NOTICES.md.

## How a video is made
1. **Script**: pick the story and write it (docs/02, docs/03).
2. **Voice**: use the approved supplied voice file, then ffmpeg tightens pauses (`tools/tighten_voice.py`) without clipping words.
3. **Word timing**: Whisper (`tools/timing.py`) records when every word is said; everything is timed to it.
4. **Characters**: drawn with code on an HTML canvas (circles, lines, colours), not an AI image generator. Every pose is a flat cutout card.
5. **Frame plan**: three.js plans the camera path and where each character stands.
6. **3D world**: Python builds every set in Blender from simple shapes with cartoon light and an ink outline (`blender/`).
7. **Render**: EEVEE on your GPU, frame by frame, with the character cards placed in the 3D world.
8. **Sound**: real sound effects from free-licence sound libraries on the exact frames where things happen.
9. **Captions**: `tools/captions.py` turns the word times into 1-2 word captions.
10. **Finish**: ffmpeg joins the frames, adds a soft glow, burns in captions and mixes the sound.
11. **One click**: the heavy steps run on your PC from a .bat file, not in the cloud.

## Render on GitHub Actions (render machine)

`.github/workflows/render.yml` turns GitHub's runners into the render farm: the heavy three.js render
happens there, never on the machine that prepares the video. Each **shard** is one runner that renders
its own frame range and uploads those frames as an artifact. GitHub does **not** assemble the video;
the dispatching machine downloads every shard artifact and joins them with ffmpeg.

### Trigger a render

Web UI: **Actions → Render (3D shorts) → Run workflow**.

```bash
# full render, 10 runners
gh workflow run render.yml -f project=romawi -f shards=10

# cheap visual check first: one runner, one still per shot
gh workflow run render.yml -f project=romawi -f shards=1 -f frame_spec="1,80,200,400"
```

| Input | Default | What it does |
|---|---|---|
| `project` | `romawi` | folder under `projects/` (needs `web/`, `script.txt`, `voice.wav`) |
| `fps` | `30` | output fps; the frame count is rescaled so the duration stays the same |
| `width` / `height` | `1080` / `1920` | frame size written into `web/main.js` + `index.html` for that run |
| `shards` | `10` | parallel runners; `1` gives exactly the same video on a single machine |
| `frame_spec` | (empty) | explicit frames for a stills check, e.g. `1,80,200,400` (forces one shard) |
| `quality` | `0.96` | JPEG quality of each frame |
| `build_pipeline` | `true` | rebuild `toon.js` (and voice/captions if missing) before rendering |

`tools/prepare_render.py` does the planning: it reads `FPS`/`TOTAL` from the project's `story.js`,
applies the inputs, rewrites the size into `main.js`/`index.html`, and splits the frames into
contiguous shard ranges. Shards are pure frame ranges of a pure `renderFrame(f)`, so 1 shard and
10 shards produce the same video.

### Collect the shards and assemble

```bash
RUN=$(gh run list --workflow=render.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$RUN" --exit-status
bash tools/assemble.sh "$RUN" romawi out/romawi.mp4
```

`tools/assemble.sh` downloads the artifacts, refuses to build if any frame number is missing or
duplicated, renumbers the frames `1..N`, then burns the glow + `captions.ass` and muxes
`voice_tight.wav` with ffmpeg (same recipe as `tools/RENDER.bat`). It prints duration, size and
frame count at the end.

## Support

If this kit helps you, you can support the work by scanning this QRIS code:

<p align="center"><img src="qr_gua.webp" alt="QRIS Elbilll" width="320"></p>
