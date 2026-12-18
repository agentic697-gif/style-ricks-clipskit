#!/usr/bin/env python3
"""Sets for the batch 2 episodes: every episode happens somewhere else, built from the same kit.

set_block(ep) returns (room_js, surface_js). room_js replaces the default room (walls, floor, decor,
lights); surface_js replaces the side table so each place gets its own piece of furniture. The
character blocking, the prop shelf height (TT) and every camera framing stay exactly as they are, so
the look, the plate and the camera language do not change between episodes.
"""
import json

def _o(kind, *a):
    return (kind,) + a

# ---------------------------------------------------------------- patterns
def wall_tex(color, pattern, rep):
    if pattern == 'tile':
        body = ("g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4;\n"
                "  for (let i = 0; i <= 8; i++) { line(g, i * w / 8, 0, i * w / 8, h, 4); line(g, 0, i * h / 8, w, i * h / 8, 4); }\n"
                "  brush(g, w, h, 'rgba(255,255,255,0.10)', 40, 60, 0.2);")
    elif pattern == 'panel':
        body = ("g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 6;\n"
                "  for (let i = 0; i <= 6; i++) line(g, 0, i * h / 6, w, i * h / 6, 6);\n"
                "  brush(g, w, h, 'rgba(255,255,255,0.08)', 70, 40, 0.25);")
    elif pattern == 'concrete':
        body = ("brush(g, w, h, 'rgba(0,0,0,0.10)', 90, 70, 0.3); brush(g, w, h, 'rgba(255,255,255,0.10)', 60, 50, 0.2);")
    else:
        body = ("brush(g, w, h, 'rgba(255,255,255,0.16)', 110, 70, 0.28); brush(g, w, h, 'rgba(0,0,0,0.10)', 70, 55, 0.18);")
    return (f"const wallTexX = tex(1024, 1024, (g, w, h) => {{\n  g.fillStyle = '{color}'; g.fillRect(0, 0, w, h);\n  {body}\n}}, {rep});")

def floor_tex(color, pattern):
    if pattern == 'wood':
        body = ("brush(g, w, h, 'rgba(255,255,255,0.12)', 60, 90, 0.25); brush(g, w, h, 'rgba(0,0,0,0.14)', 40, 70, 0.2);\n"
                "  for (let i = 0; i <= 8; i++) line(g, 0, i * h / 8, w, i * h / 8 + (rnd() - 0.5) * 8, 5);")
    elif pattern == 'carpet':
        body = "for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 6, 6); }"
    elif pattern == 'concrete':
        body = "brush(g, w, h, 'rgba(0,0,0,0.10)', 120, 90, 0.3); brush(g, w, h, 'rgba(255,255,255,0.08)', 80, 60, 0.2);"
    else:
        body = ("const n = 4, t = w / n;\n"
                "  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#ffffff' : '#e8e8e8', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }\n"
                "  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 5); line(g, 0, i * t, w, i * t, 5); }")
    return (f"const floorTexX = tex(1024, 1024, (g, w, h) => {{\n  g.fillStyle = '{color}'; g.fillRect(0, 0, w, h);\n  {body}\n}}, [{5 if pattern=='tile' else 3}, 1]);")

def em(items):
    out = []
    for it in items:
        k = it[0]
        if k == 'cyl':
            _, r0, r1, h, col, pos, rot = it
            out.append(f"add(new THREE.CylinderGeometry({r0}, {r1}, {h}, 30), paint({{color: '{col}', roughness: 0.6}}), {pos}, {rot});")
        elif k == 'box':
            _, w, h, d, col, pos, rot = it
            out.append(f"box({w}, {h}, {d}, paint({{color: '{col}', roughness: 0.7}}), {pos}, 0.008, {rot});")
        elif k == 'sph':
            _, r, col, pos = it
            out.append(f"add(new THREE.SphereGeometry({r}, 18, 12), paint({{color: '{col}', roughness: 0.6}}), {pos});")
        elif k == 'glow':
            _, r, col, pos = it
            out.append(f"add(new THREE.SphereGeometry({r}, 18, 12), new THREE.MeshBasicMaterial({{color: '{col}', toneMapped: false}}), {pos}, [0, 0, 0], false);")
        elif k == 'plane':
            _, w, h, col, pos, rot = it
            out.append(f"add(new THREE.PlaneGeometry({w}, {h}), paint({{color: '{col}', roughness: 0.8}}), {pos}, {rot}, false);")
        elif k == 'pane':
            _, w, h, texname, pos, rot = it
            out.append(f"add(new THREE.PlaneGeometry({w}, {h}), new THREE.MeshBasicMaterial({{map: {texname}, toneMapped: false}}), {pos}, {rot}, false);")
    return '\n'.join(out)

# ---------------------------------------------------------------- the sets
SETS = {
 'ep05': dict(plate=False, name='kamar tidur', wall='#2f3d5c', wallPattern='plaster', rep='[2, 1]',
   floor='#6d5140', floorPattern='carpet', sky='night',
   hemi=('#c9d8ff', '#3a3348', 1.00), sun=('#cfd8ff', 0.62), warm=('#ffc98a', 1.95), fill=('#a8c0e8', 2.30, (0.95, 1.30, 2.00)), fill2=('#ffd9a8', 0.95, (-0.05, 1.15, 1.30)),
   surface=('nightstand', '#7a5a3c'),
   objs=[('box', 1.5, 0.22, 0.95, '#4a3a52', '[-1.45, 0.24, -1.30]', '[0, 0.06, 0]'),
         ('box', 1.4, 0.10, 0.85, '#8d7ba8', '[-1.45, 0.39, -1.30]', '[0, 0.06, 0]'),
         ('box', 0.34, 0.12, 0.22, '#f2ece0', '[-0.95, 0.48, -1.48]', '[0, 0.1, 0]'),
         ('box', 0.36, 0.42, 0.32, '#7a5a3c', '[-2.30, 0.21, -1.25]', '[0, 0, 0]'),
         ('cyl', 0.09, 0.11, 0.05, '#f2ece0', '[-2.30, 0.45, -1.25]', '[0, 0, 0]'),
         ('cyl', 0.02, 0.02, 0.14, '#c3c8cc', '[-2.30, 0.54, -1.25]', '[0, 0, 0]'),
         ('cyl', 0.14, 0.10, 0.16, '#ecad40', '[-2.30, 0.66, -1.25]', '[0, 0, 0]'),
         ('glow', 0.055, '#ffe6b0', '[-2.30, 0.62, -1.25]')]),
 'ep06': dict(plate=False, name='dapur', wall='#dfe9df', wallPattern='tile', rep='[3, 2]',
   floor='#b9a892', floorPattern='tile', sky='day',
   hemi=('#fff6e2', '#8b8272', 0.95), sun=('#ffe6bd', 1.05), warm=('#ffd9a0', 1.2),
   surface=('counter', '#d8d2c4'),
   objs=[('box', 1.5, 0.82, 0.55, '#cfc7b6', '[1.45, 0.41, -1.35]', '[0, 0, 0]'),
         ('box', 1.56, 0.06, 0.60, '#3a3f45', '[1.45, 0.85, -1.35]', '[0, 0, 0]'),
         ('cyl', 0.14, 0.14, 0.03, '#22262b', '[1.20, 0.885, -1.35]', '[0, 0, 0]'),
         ('cyl', 0.14, 0.14, 0.03, '#22262b', '[1.72, 0.885, -1.35]', '[0, 0, 0]'),
         ('cyl', 0.19, 0.17, 0.17, '#9aa3ab', '[1.20, 0.98, -1.35]', '[0, 0, 0]'),
         ('cyl', 0.20, 0.20, 0.02, '#c3c8cc', '[1.20, 1.07, -1.35]', '[0, 0, 0]'),
         ('box', 1.2, 0.05, 0.22, '#a9743f', '[1.45, 1.55, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.055, 0.055, 0.16, '#e9e2d4', '[1.05, 1.66, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.050, 0.050, 0.13, '#c0402e', '[1.25, 1.64, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.045, 0.045, 0.11, '#ecad40', '[1.42, 1.63, -1.80]', '[0, 0, 0]')]),
 'ep07': dict(plate=False, name='teras', wall='#cfd8dd', wallPattern='concrete', rep='[1, 1]',
   floor='#9c968c', floorPattern='concrete', sky='dusk', outdoor=True,
   hemi=('#ffe9cc', '#5a5148', 1.05), sun=('#ffc98a', 1.35), warm=('#ffb877', 0.8),
   surface=('bench', '#8a6236'),
   objs=[('box', 3.6, 0.10, 0.10, '#4a4f55', '[0, 1.02, -1.72]', '[0, 0, 0]'),
         ('box', 3.6, 0.08, 0.08, '#4a4f55', '[0, 0.66, -1.72]', '[0, 0, 0]'),
         ('box', 0.10, 1.05, 0.10, '#4a4f55', '[-1.70, 0.52, -1.72]', '[0, 0, 0]'),
         ('box', 0.10, 1.05, 0.10, '#4a4f55', '[1.70, 0.52, -1.72]', '[0, 0, 0]'),
         ('cyl', 0.06, 0.05, 2.4, '#3f444a', '[1.95, 1.20, -1.40]', '[0, 0, 0]'),
         ('glow', 0.09, '#ffe9b0', '[1.95, 2.42, -1.40]'),
         ('box', 0.44, 0.06, 0.40, '#8a6236', '[-0.20, 0.44, -1.20]', '[0, 0, 0]'),
         ('box', 0.44, 0.42, 0.05, '#8a6236', '[-0.20, 0.66, -1.40]', '[0, 0, 0]'),
         ('box', 0.06, 0.42, 0.06, '#6f4c28', '[-0.40, 0.21, -1.32]', '[0, 0, 0]'),
         ('box', 0.06, 0.42, 0.06, '#6f4c28', '[0.00, 0.21, -1.32]', '[0, 0, 0]')]),
 'ep08': dict(plate=False, name='meja makan', wall='#efe0c6', wallPattern='panel', rep='[2, 1]',
   floor='#a9793f', floorPattern='wood', sky='day',
   hemi=('#fff2dc', '#8b7a63', 0.95), sun=('#ffe6bd', 1.1), warm=('#ffd9a0', 1.5),
   surface=('table', '#c08a52'),
   objs=[('box', 1.8, 0.08, 0.85, '#b07a44', '[-0.10, 0.70, 0.10]', '[0, 0, 0]'),
         ('box', 0.08, 0.66, 0.08, '#8a5c30', '[-0.85, 0.33, -0.25]', '[0, 0, 0]'),
         ('box', 0.08, 0.66, 0.08, '#8a5c30', '[0.65, 0.33, -0.25]', '[0, 0, 0]'),
         ('box', 0.08, 0.66, 0.08, '#8a5c30', '[-0.85, 0.33, 0.45]', '[0, 0, 0]'),
         ('box', 0.08, 0.66, 0.08, '#8a5c30', '[0.65, 0.33, 0.45]', '[0, 0, 0]'),
         ('box', 1.3, 0.05, 0.20, '#a9743f', '[-0.10, 1.62, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.11, 0.10, 0.02, '#f2ece0', '[-0.60, 1.66, -1.80]', '[Math.PI / 2, 0, 0]'),
         ('cyl', 0.11, 0.10, 0.02, '#f2ece0', '[0.10, 1.66, -1.80]', '[Math.PI / 2, 0, 0]'),
         ('cyl', 0.11, 0.10, 0.02, '#f2ece0', '[0.60, 1.66, -1.80]', '[Math.PI / 2, 0, 0]')]),
 'ep09': dict(plate=False, name='pojok musik', wall='#5d6b7a', wallPattern='plaster', rep='[2, 1]',
   floor='#8a6236', floorPattern='wood', sky='day',
   hemi=('#e6ecf5', '#3a3f47', 0.80), sun=('#dfe8ff', 0.75), warm=('#ffd9a0', 1.3),
   surface=('table', '#6f4c28'),
   objs=[('box', 0.34, 0.56, 0.26, '#22262b', '[1.42, 0.28, -1.30]', '[0, 0, 0]'),
         ('cyl', 0.10, 0.10, 0.03, '#5b636b', '[1.42, 0.40, -1.16]', '[Math.PI / 2, 0, 0]'),
         ('cyl', 0.07, 0.07, 0.03, '#5b636b', '[1.42, 0.20, -1.16]', '[Math.PI / 2, 0, 0]'),
         ('box', 0.05, 0.34, 0.05, '#3a3f45', '[1.10, 0.17, -1.45]', '[0, 0, 0]'),
         ('cyl', 0.075, 0.075, 0.05, '#22262b', '[1.10, 0.40, -1.45]', '[0, 0, Math.PI / 2]'),
         ('cyl', 0.075, 0.075, 0.05, '#22262b', '[1.10, 0.40, -1.30]', '[0, 0, Math.PI / 2]'),
         ('box', 0.60, 0.40, 0.03, '#1f2340', '[-1.90, 1.75, -1.78]', '[0, 0, 0]'),
         ('box', 0.55, 0.05, 0.24, '#8a6236', '[1.42, 1.30, -1.78]', '[0, 0, 0]')]),
 'ep10': dict(plate=False, name='kamar mandi', wall='#dce8ea', wallPattern='tile', rep='[4, 2]',
   floor='#cfd8da', floorPattern='tile', sky='day',
   hemi=('#f2fbff', '#7d8a8c', 1.00), sun=('#eaf6ff', 0.85), warm=('#ffe2b8', 0.9),
   surface=('sink', '#f2f4f2'),
   objs=[('box', 0.80, 0.95, 0.04, '#cfe3e6', '[-1.85, 1.45, -1.77]', '[0, 0, 0]'),
         ('plane', 0.72, 0.86, '#dfeef2', '[-1.85, 1.45, -1.74]', '[0, 0, 0]'),
         ('box', 0.56, 0.16, 0.38, '#f6f8f6', '[-1.85, 0.82, -1.55]', '[0, 0, 0]'),
         ('box', 0.14, 0.74, 0.14, '#e6ecec', '[-1.85, 0.37, -1.55]', '[0, 0, 0]'),
         ('cyl', 0.02, 0.02, 0.20, '#c3c8cc', '[-1.85, 0.95, -1.66]', '[0.4, 0, 0]'),
         ('box', 0.50, 0.06, 0.04, '#c3c8cc', '[-0.95, 1.25, -1.76]', '[0, 0, 0]'),
         ('box', 0.34, 0.44, 0.05, '#f2ece0', '[-0.95, 1.02, -1.75]', '[0, 0, 0]')]),
 'ep11': dict(plate=False, name='meja obat', wall='#f2f5f2', wallPattern='plaster', rep='[2, 1]',
   floor='#dcdcd6', floorPattern='tile', sky='day',
   hemi=('#ffffff', '#8b8f8b', 1.10), sun=('#f2f8ff', 0.95), warm=('#ffe9cc', 0.7),
   surface=('desk', '#e9e4d8'),
   objs=[('box', 1.4, 0.05, 0.24, '#e6e2d6', '[1.30, 1.58, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.05, 0.05, 0.13, '#e9e2d4', '[0.85, 1.67, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.045, 0.045, 0.11, '#2ec4b6', '[1.05, 1.66, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.05, 0.05, 0.12, '#c0402e', '[1.25, 1.665, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.045, 0.045, 0.10, '#ecad40', '[1.45, 1.655, -1.80]', '[0, 0, 0]'),
         ('cyl', 0.05, 0.05, 0.14, '#f2ece0', '[1.65, 1.675, -1.80]', '[0, 0, 0]'),
         ('box', 0.60, 0.06, 0.42, '#dfe4e0', '[1.30, 0.90, -1.50]', '[0, 0, 0]'),
         ('box', 0.06, 0.88, 0.06, '#c3c8cc', '[1.05, 0.44, -1.60]', '[0, 0, 0]'),
         ('box', 0.06, 0.88, 0.06, '#c3c8cc', '[1.55, 0.44, -1.60]', '[0, 0, 0]')]),
 'ep12': dict(plate=False, name='meja rias', wall='#efcfc0', wallPattern='plaster', rep='[2, 1]',
   floor='#a9793f', floorPattern='wood', sky='day',
   hemi=('#fff2e6', '#8b7a6a', 1.00), sun=('#ffe6c4', 1.05), warm=('#ffd9a0', 1.6),
   surface=('vanity', '#c08a52'),
   objs=[('box', 0.95, 0.75, 0.05, '#f2ece0', '[-0.20, 1.35, -1.77]', '[0, 0, 0]'),
         ('plane', 0.85, 0.66, '#dfeef2', '[-0.20, 1.35, -1.73]', '[0, 0, 0]'),
         ('glow', 0.035, '#fff3d6', '[-0.60, 1.70, -1.70]'),
         ('glow', 0.035, '#fff3d6', '[-0.40, 1.74, -1.70]'),
         ('glow', 0.035, '#fff3d6', '[-0.20, 1.76, -1.70]'),
         ('glow', 0.035, '#fff3d6', '[0.00, 1.74, -1.70]'),
         ('glow', 0.035, '#fff3d6', '[0.20, 1.70, -1.70]'),
         ('cyl', 0.045, 0.040, 0.10, '#f2ece0', '[-0.80, 1.00, -1.55]', '[0, 0, 0]'),
         ('box', 0.020, 0.16, 0.020, '#2ec4b6', '[-0.80, 1.12, -1.55]', '[0.1, 0, 0.1]'),
         ('cyl', 0.026, 0.026, 0.12, '#f6f1e6', '[-0.62, 1.02, -1.55]', '[0, 0, Math.PI / 2]')]),
}

def set_block(ep):
    s = SETS[ep]
    sky = {'night': "const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#101a33'); grd.addColorStop(0.7, '#26365c'); grd.addColorStop(1, '#4a5a7a');",
           'dusk':  "const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#f5b47a'); grd.addColorStop(0.55, '#f7d9a8'); grd.addColorStop(1, '#c9d6d8');",
           'day':   "const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#c6e3f4'); grd.addColorStop(0.62, '#f4e7c8'); grd.addColorStop(1, '#e8cfa0');"}[s['sky']]
    city = ''
    if s.get('outdoor'):
        city = ("const cityTex = tex(1024, 512, (g, w, h) => {\n" + sky +
                "\n  g.fillStyle = grd; g.fillRect(0, 0, w, h);\n"
                "  for (const [x, ww, hh, col] of [[0.02,0.16,0.42,'#8f8f96'],[0.20,0.12,0.30,'#a3a3aa'],[0.34,0.18,0.50,'#83838c'],[0.55,0.13,0.34,'#9a9aa2'],[0.70,0.20,0.46,'#8a8a93'],[0.92,0.12,0.36,'#9d9da5']]) {\n"
                "    g.fillStyle = col; g.fillRect(w * x, h * (1 - hh), w * ww, h * hh);\n"
                "    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(255,240,200,0.55)'; if ((i + j) % 3) g.fillRect(w * x + 10 + i * (w * ww / 6), h * (1 - hh) + 14 + j * (h * hh / 7), w * ww / 12, h * hh / 14); }\n"
                "  }\n"
                "  g.fillStyle = '#6f7a6a'; g.fillRect(0, h * 0.93, w, h * 0.07);\n"
                "});\n"
                "add(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshBasicMaterial({map: cityTex, toneMapped: false}), [0.1, 1.55, -2.55], [0, 0, 0], false);\n")
    walls = '' if s.get('outdoor') else ("box(7, 3.2, 0.2, M.wall, [0, 1.6, -1.9], 0.01);\n"
                                        "box(0.2, 3.2, 5, M.wall, [-3.4, 1.6, -0.6], 0.01);")
    win = ''
    if s.get('outdoor'):
        win = ''
    elif s['sky'] == 'night':
        win = ("const nightTex = tex(512, 512, (g, w, h) => {\n"
               "  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0d1730'); grd.addColorStop(1, '#31456b');\n"
               "  g.fillStyle = grd; g.fillRect(0, 0, w, h);\n"
               "  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,235,0.85)'; g.fillRect(rnd() * w, rnd() * h * 0.7, 3, 3); }\n"
               "  g.fillStyle = '#f6f0cf'; g.beginPath(); g.arc(w * 0.72, h * 0.24, w * 0.08, 0, 7); g.fill();\n"
               "});\n"
               "add(new THREE.PlaneGeometry(1.05, 0.86), new THREE.MeshBasicMaterial({map: nightTex, toneMapped: false}), [0.95, 1.92, -1.78], [0, 0, 0], false);\n"
               "for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);\n"
               "box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);\n")
    else:
        win = ("add(new THREE.PlaneGeometry(1.05, 0.86), M.glass, [0.95, 1.92, -1.78], [0, 0, 0], false);\n"
               "for (const dx of [-0.55, 0, 0.55]) box(0.06, 0.94, 0.1, M.frame, [0.95 + dx, 1.92, -1.76], 0.012);\n"
               "box(1.2, 0.06, 0.1, M.frame, [0.95, 2.4, -1.76], 0.012); box(1.2, 0.08, 0.14, M.frame, [0.95, 1.44, -1.74], 0.012);\n"
               "box(1.2, 0.05, 0.1, M.frame, [0.95, 1.92, -1.76], 0.012);\n")
    hc, gcl, hi = s['hemi']
    sc, si = s['sun']; wc, wi = s['warm']
    room = f"""// ---------- the set: {s['name']} ----------
{wall_tex(s['wall'], s['wallPattern'], s['rep'])}
{floor_tex(s['floor'], s['floorPattern'])}
M.wall.map = wallTexX; M.wall.needsUpdate = true;
M.floor.map = floorTexX; M.floor.needsUpdate = true;
add(new THREE.PlaneGeometry(9, 12), M.floor, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
{walls}
{win}{city}{em(s['objs'])}
"""
    surf = s['surface'][0]
    if surf == 'nightstand':
        surface = ("box(0.62, 0.09, 0.50, paint({color: '%s', roughness: 0.65}), [-0.05, TT - 0.045, 0.30], 0.015);\n"
                   "for (const dx of [-0.26, 0.26]) for (const dz of [-0.18, 0.18]) box(0.05, TT - 0.09, 0.05, M.navy, [-0.05 + dx, (TT - 0.09) / 2, 0.30 + dz], 0.01);") % s['surface'][1]
    elif surf == 'counter':
        surface = ("box(1.05, 0.08, 0.58, paint({color: '%s', roughness: 0.45}), [-0.05, TT - 0.04, 0.30], 0.012);\n"
                   "box(1.02, TT - 0.08, 0.55, paint({color: '#b9b2a4', roughness: 0.7}), [-0.05, (TT - 0.08) / 2, 0.30], 0.008);") % s['surface'][1]
    elif surf == 'bench':
        surface = ("box(0.95, 0.08, 0.52, paint({color: '%s', roughness: 0.7}), [-0.05, TT - 0.04, 0.30], 0.012);\n"
                   "for (const dx of [-0.40, 0.40]) for (const dz of [-0.20, 0.20]) box(0.07, TT - 0.08, 0.07, paint({color: '#4a4f55', roughness: 0.6}), [-0.05 + dx, (TT - 0.08) / 2, 0.30 + dz], 0.01);") % s['surface'][1]
    elif surf == 'sink':
        surface = ("box(0.95, 0.09, 0.55, paint({color: '%s', roughness: 0.35}), [-0.05, TT - 0.045, 0.30], 0.012);\n"
                   "box(0.90, TT - 0.09, 0.52, paint({color: '#e6ecec', roughness: 0.5}), [-0.05, (TT - 0.09) / 2, 0.30], 0.008);") % s['surface'][1]
    elif surf == 'desk':
        surface = ("box(1.00, 0.08, 0.56, paint({color: '%s', roughness: 0.6}), [-0.05, TT - 0.04, 0.30], 0.012);\n"
                   "for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.05, TT - 0.08, 0.05, paint({color: '#b8bcc0', metalness: 0.3, roughness: 0.4}), [-0.05 + dx, (TT - 0.08) / 2, 0.30 + dz], 0.01);") % s['surface'][1]
    else:
        surface = ("box(1.00, 0.07, 0.56, M.wood, [-0.05, TT - 0.035, 0.3], 0.015);\n"
                   "for (const dx of [-0.44, 0.44]) for (const dz of [-0.22, 0.22]) box(0.06, TT - 0.07, 0.06, M.navy, [-0.05 + dx, (TT - 0.07) / 2, 0.3 + dz], 0.012);")
    fill = ''
    for key, name in (('fill', 'fill'), ('fill2', 'fill2')):
        if s.get(key):
            fc, fi, fp = s[key]
            fill += (f"const {name} = new THREE.PointLight('{fc}', {fi}, 4.5, 2.0); "
                     f"{name}.position.set({fp[0]}, {fp[1]}, {fp[2]}); scene.add({name});\n")
    lights = f"""scene.add(new THREE.HemisphereLight('{hc}', '{gcl}', {hi}));
const sun = new THREE.DirectionalLight('{sc}', {si}); sun.position.set(2.0, 3.4, 2.4); sun.target.position.set(0.2, 0.9, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -2; sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const win = new THREE.PointLight('#ffeecb', 1.6, 5, 1.7); win.position.set(0.9, 1.9, -1.3); scene.add(win);
const warm = new THREE.PointLight('{wc}', {wi}, 3.2, 1.8); warm.position.set(-0.05, 2.45, 0.35); scene.add(warm);
{fill}
"""
    return room, surface, lights
