#!/usr/bin/env python3
"""Build a "Eh Kok Bisa" episode scene (kit 2.5D) from a small spec.

  python3 tools/ehk_scene.py ep05 ep06 ...

The room, host, seated friend, channel plate and the fixed closing are taken from scene-ep3.js so every
episode looks the same. Per episode this script only swaps the props on the side table, the two prop
camera framings, the captions (from work/captions.js, timed to the delivered VO) and the shot list
(built from the sentence ends in work/aligned.json).
"""
import json, re, sys, glob
sys.path.insert(0, 'tools')
import ehk_sets

BASE = open('projects/uji25d/kit/scene-ep3.js').read()

def template():
    s = BASE
    a = s.index('// ---------- the chair'); b = s.index('// a plant in the corner')
    s = s[:a] + '/*PROPS*/\n\n' + s[b:]
    a = s.index('  // the chair on the table, shallow focus'); b = s.index('  friendSide(k')
    s = s[:a] + '/*CAM*/\n' + s[b:]
    a = s.index('// ---------- the Short:')
    s = s[:a] + '/*PLAY*/\n});\n'
    s = s.replace('// Episode 3 "Duduk" for Eh Kok Bisa.', '// Eh Kok Bisa episode, built by tools/ehk_scene.py.')
    return s

def js_props(items):
    out = []
    for it in items:
        k = it[0]
        if k == 'cyl':
            _, r0, r1, h, col, pos, rot = it
            out.append(f"add(new THREE.CylinderGeometry({r0}, {r1}, {h}, 32), paint({{color: '{col}', roughness: 0.55}}), {pos}, {rot});")
        elif k == 'cap':
            _, r, h, col, pos, rot = it
            out.append(f"add(new THREE.CapsuleGeometry({r}, {h}, 8, 18), paint({{color: '{col}', roughness: 0.55}}), {pos}, {rot});")
        elif k == 'box':
            _, w, h, d, col, pos, rot = it
            out.append(f"box({w}, {h}, {d}, paint({{color: '{col}', roughness: 0.7}}), {pos}, 0.006, {rot});")
        elif k == 'sph':
            _, r, col, pos = it
            out.append(f"add(new THREE.SphereGeometry({r}, 20, 14), paint({{color: '{col}', roughness: 0.6}}), {pos});")
        elif k == 'lbl':
            _, w, h, lines, bg, fg, pos, rot = it
            out.append(f"add(new THREE.PlaneGeometry({w}, {h}), paint({{map: labelTex({json.dumps(lines)}, '{bg}', '{fg}'), roughness: 0.6}}), {pos}, {rot}, false);")
    return '\n'.join(out)

LABEL_TEX = '''
const labelTex = (lines, bg = '#c0402e', fg = '#f7f1e6') => tex(512, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  brush(g, w, h, 'rgba(255,255,255,0.10)', 40, 90, 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  const n = lines.length, size = n > 1 ? 108 : 150;
  lines.forEach((ln, i) => { g.font = `900 ${size}px ${F}`; g.fillText(ln, w / 2, h * (0.5 + (i - (n - 1) / 2) * 0.24)); });
  line(g, 0, 3, w, 3, 6); line(g, 0, h - 3, w, h - 3, 6);
});
'''

EXPR = ['shock', 'tired', 'down', 'smirk', 'angry', 'tired', 'smirk', 'shock']
FRIEND = ['smirk', 'tired', 'shock', 'tired', 'down', 'shock', 'smirk', 'tired']

def build_shots(caps, sentences, prop1, prop2, seconds):
    # closing starts at the last "Eh, kok bisa?" caption
    tag = [c for c in caps if 'kok bisa' in c[2].lower()]
    close_from = round(max(0.0, tag[-1][0] - 0.06), 2) if tag else round(seconds - 3.6, 2)
    # shot boundaries: sentence ends, merged so no shot is shorter than 1.5 s
    bounds, last = [], 0.0
    for t, _ in sentences:
        if t - last >= 1.5 and t < close_from - 1.2:
            bounds.append(round(t + 0.06, 2)); last = t
    bounds = [b for b in bounds if b > 0.9]
    if not bounds or bounds[0] > 2.2: bounds.insert(0, 1.8)
    edges = [0.0] + bounds + [close_from]
    # camera rhythm: prop shots land on the first, middle and late beats
    cams = ['wideLow', 'prop1', 'medium', 'face', 'friendSide', 'prop2', 'medium', 'face', 'prop1',
            'friendFace', 'medium', 'prop2', 'wide', 'face', 'friendSide', 'prop1', 'medium', 'face', 'wide']
    out = []
    for i in range(len(edges) - 1):
        a, b = edges[i], edges[i + 1]
        cam = cams[i % len(cams)]
        if i == 0: cam = 'wideLow'
        punch = 0.10 if i % 2 == 0 else 0.06
        focus = 'host.position.toArray()' if not cam.startswith('prop') else f'PROPFOCUS_{cam[-1]}'
        out.append(f"""    {{from: {a:.2f}, to: {b:.2f}, zoom: {{start: 1.0{2 + i % 4}, punches: [[{a:.2f}, {punch}]]}}, focusOn: () => {focus},
     camera(t, k) {{ CAM.{cam}(k, t, {1 + (i % 3) * 0.2:.1f}); L.face(host); L.face(friend); friendFace('{FRIEND[i % len(FRIEND)]}');
       L.act(host, {{face: '{EXPR[i % len(EXPR)]}', lean: 1 + 3 * k, tilt: 2 + 3 * Math.sin(t * 2.{(i % 4) + 1})}}); }}}},""")
    out.append(f"""    // the closing: the host alone, centred, the plate held in frame and still to the last frame
    {{from: {close_from:.2f}, to: {seconds:.2f}, zoom: {{start: 1.00, creep: 0, punches: []}}, focusOn: () => host.position.toArray(),
     camera(t, k) {{ camera.position.set(0.62, 1.24, 2.62);
       camera.lookAt(0.62, 1.12, 0.5);
       L.face(host);
       L.act(host, {{face: 'smirk', lean: 1 + 2 * k, tilt: 2 + 2.5 * Math.sin(t * 2.1)}}); }}}},""")
    return '\n'.join(out), close_from

def cam_extra(p1, p2):
    def one(name, cam, look):
        return (f"  {name}(k, t = 0, a = 1) {{ camera.position.set(...mix({cam}, {[round(c + 0.04, 2) for c in cam]}, smooth(k)));\n"
                f"    camera.lookAt({look[0]}, {look[1]}, {look[2]}); camera.position.y += drift(t, a * 2.1) * 0.4; }},")
    return one('prop1', p1[0], p1[1]) + '\n' + one('prop2', p2[0], p2[1])

SPECS = {
 'ep05': dict(props=[
    ('box', 0.10, 0.008, 0.17, '#1f2340', '[-0.14, TT + 0.004, 0.34]', '[0, 0.18, 0]'),
    ('lbl', 0.088, 0.15, ['01.00'], '#101528', '#f2ece0', '[-0.14, TT + 0.009, 0.34]', '[-Math.PI / 2, 0.18, 0]'),
    ('cyl', 0.045, 0.038, 0.10, '#f2ece0', '[0.20, TT + 0.05, 0.32]', '[0, 0, 0]'),
    ('cyl', 0.046, 0.046, 0.006, '#6b4a2f', '[0.20, TT + 0.101, 0.32]', '[0, 0, 0]'),
    ('box', 0.022, 0.045, 0.012, '#f2ece0', '[0.252, TT + 0.055, 0.32]', '[0, 0, 0]')],
    cam1=([-0.42, 1.01, 1.02], [-0.14, 0.70, 0.34]), cam2=([0.02, 1.03, 0.98], [0.20, 0.72, 0.32])),
 'ep06': dict(props=[
    ('cyl', 0.045, 0.045, 0.13, '#e9e2d4', '[-0.16, TT + 0.065, 0.33]', '[0, 0, 0]'),
    ('cyl', 0.048, 0.048, 0.02, '#c3c8cc', '[-0.16, TT + 0.14, 0.33]', '[0, 0, 0]'),
    ('box', 0.16, 0.19, 0.06, '#e8b23a', '[0.16, TT + 0.095, 0.32]', '[0, -0.2, 0]'),
    ('lbl', 0.14, 0.17, ['MI', 'INSTAN'], '#c0402e', '#f7f1e6', '[0.176, TT + 0.095, 0.352]', '[0, -0.2, 0]')],
    cam1=([-0.46, 1.02, 1.00], [-0.16, 0.72, 0.33]), cam2=([-0.02, 1.03, 1.00], [0.16, 0.73, 0.32])),
 'ep07': dict(props=[
    ('cyl', 0.012, 0.012, 0.17, '#f6f1e6', '[-0.12, TT + 0.012, 0.30]', '[0, 0.25, Math.PI / 2]'),
    ('sph', 0.014, '#c0402e', '[-0.035, TT + 0.012, 0.258]'),
    ('cyl', 0.09, 0.08, 0.022, '#8f9aa3', '[0.14, TT + 0.011, 0.32]', '[0, 0, 0]'),
    ('cyl', 0.05, 0.05, 0.024, '#6f7a83', '[0.14, TT + 0.013, 0.32]', '[0, 0, 0]')],
    cam1=([-0.44, 1.00, 0.98], [-0.10, 0.68, 0.29]), cam2=([-0.06, 1.02, 0.96], [0.14, 0.69, 0.32])),
 'ep08': dict(props=[
    ('cyl', 0.085, 0.075, 0.075, '#f0d24a', '[-0.12, TT + 0.038, 0.32]', '[0, 0, 0]'),
    ('cyl', 0.088, 0.088, 0.014, '#e0b93a', '[-0.12, TT + 0.082, 0.32]', '[0, 0, 0]'),
    ('box', 0.15, 0.09, 0.045, '#f6f1e6', '[0.18, TT + 0.046, 0.31]', '[0, -0.22, 0]'),
    ('lbl', 0.13, 0.07, ['TRANS'], '#1f2340', '#f6f1e6', '[0.196, TT + 0.046, 0.335]', '[0, -0.22, 0]')],
    cam1=([-0.44, 1.00, 0.98], [-0.12, 0.70, 0.32]), cam2=([-0.02, 1.02, 0.98], [0.18, 0.70, 0.31])),
 'ep09': dict(props=[
    ('sph', 0.030, '#f6f1e6', '[-0.14, TT + 0.035, 0.30]'),
    ('box', 0.014, 0.052, 0.014, '#f6f1e6', '[-0.14, TT + 0.070, 0.32]', '[0.3, 0, 0]'),
    ('sph', 0.030, '#f6f1e6', '[-0.05, TT + 0.035, 0.35]'),
    ('box', 0.014, 0.052, 0.014, '#f6f1e6', '[-0.05, TT + 0.070, 0.37]', '[0.3, 0, 0]'),
    ('box', 0.09, 0.008, 0.16, '#1f2340', '[0.20, TT + 0.004, 0.33]', '[0, 0.2, 0]'),
    ('lbl', 0.08, 0.14, ['80%'], '#101528', '#f2ece0', '[0.20, TT + 0.009, 0.33]', '[-Math.PI / 2, 0.2, 0]')],
    cam1=([-0.42, 1.00, 0.98], [-0.10, 0.68, 0.32]), cam2=([0.02, 1.02, 1.00], [0.20, 0.69, 0.33])),
 'ep10': dict(props=[
    ('box', 0.22, 0.035, 0.24, '#e9e2d4', '[-0.12, TT + 0.018, 0.33]', '[0, 0, 0]'),
    ('cyl', 0.075, 0.075, 0.012, '#f6f1e6', '[-0.12, TT + 0.040, 0.33]', '[0, 0, 0]'),
    ('lbl', 0.11, 0.11, ['25'], '#f6f1e6', '#1f2340', '[-0.12, TT + 0.047, 0.33]', '[-Math.PI / 2, 0, 0]'),
    ('cyl', 0.05, 0.045, 0.06, '#c3c8cc', '[0.20, TT + 0.03, 0.32]', '[0, 0, 0]')],
    cam1=([-0.44, 1.03, 1.00], [-0.12, 0.68, 0.33]), cam2=([0.00, 1.03, 1.00], [0.20, 0.68, 0.32])),
 'ep11': dict(props=[
    ('cyl', 0.055, 0.055, 0.13, '#e9e2d4', '[-0.13, TT + 0.065, 0.32]', '[0, 0, 0]'),
    ('cyl', 0.058, 0.058, 0.022, '#2ec4b6', '[-0.13, TT + 0.14, 0.32]', '[0, 0, 0]'),
    ('cap', 0.020, 0.045, '#f0d24a', '[0.10, TT + 0.022, 0.30]', '[0, 0.3, Math.PI / 2]'),
    ('cap', 0.020, 0.045, '#f6f1e6', '[0.17, TT + 0.022, 0.35]', '[0, -0.4, Math.PI / 2]')],
    cam1=([-0.44, 1.01, 0.99], [-0.13, 0.71, 0.32]), cam2=([-0.02, 1.00, 0.98], [0.14, 0.67, 0.33])),
 'ep12': dict(props=[
    ('box', 0.028, 0.014, 0.20, '#2ec4b6', '[-0.13, TT + 0.010, 0.33]', '[0, 0.22, 0]'),
    ('box', 0.030, 0.022, 0.055, '#f6f1e6', '[-0.087, TT + 0.022, 0.40]', '[0, 0.22, 0]'),
    ('cyl', 0.028, 0.028, 0.13, '#f6f1e6', '[0.16, TT + 0.014, 0.31]', '[0, 0.3, Math.PI / 2]'),
    ('cyl', 0.016, 0.016, 0.02, '#ecad40', '[0.225, TT + 0.014, 0.33]', '[0, 0.3, Math.PI / 2]')],
    cam1=([-0.44, 1.00, 0.98], [-0.12, 0.67, 0.34]), cam2=([-0.02, 1.00, 0.98], [0.16, 0.67, 0.31])),
}

def main(eps):
    tpl = template()
    for ep in eps:
        spec = SPECS[ep]
        work = f'projects/uji25d/{ep}/work'
        caps = json.load(open(f'{work}/aligned.json'))
        capjs = open(f'{work}/captions.js').read().rstrip('\n')
        voice = float(json.load(open(f'{work}/aligned.json'))['tokens'][-1]['e'])
        import subprocess
        seconds = round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',
                                              f'projects/uji25d/{ep}/voice.wav'], capture_output=True, text=True).stdout.strip()), 2)
        shots, close_from = build_shots(caps['captions'], caps['sentences'], spec['cam1'], spec['cam2'], seconds)
        s = tpl
        room, surface, lights = ehk_sets.set_block(ep)
        def repl(txt, a_mark, b_mark, new):
            a = txt.index(a_mark); b = txt.index(b_mark, a)
            return txt[:a] + new + txt[b:]
        s = repl(s, '// ---------- the room ----------', '// ---------- the side table ----------',
                 'const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);\n' + room + '\n')
        s = repl(s, '// ---------- the side table ----------', '/*PROPS*/',
                 '// ---------- the surface ----------\nconst TT = 0.6;\n' + surface + '\n\n')
        if not ehk_sets.SETS[ep].get('plate', True):
            s = s.replace('const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);',
                          'const poster = box(0.58, 0.29, 0.03, M.poster, [-0.42, 2.16, -1.78], 0.012);\n'
                          'poster.visible = false;            // this set does not carry the channel plate')
            s = re.sub(r'\n    poster\.position\.set\([^\n]*\);', '', s)
        s = repl(s, '// ---------- light ----------', '// ---------- the host ----------', lights + '\n')
        s = s.replace('const woodTex', LABEL_TEX.strip() + '\nconst woodTex', 1)
        s = s.replace('/*PROPS*/', js_props(spec['props']))
        s = s.replace('/*CAM*/', cam_extra(spec['cam1'], spec['cam2']))
        s = s.replace("  const PL = {x: -0.10, z: 0.31};\n", '')
        play = f"""// ---------- the Short: {seconds:.2f} s, built from the delivered VO ----------
L.play({{
  seconds: {seconds:.2f},
  fps: 24,
  captions: [
{capjs}
  ],
  shots: [
{shots}
  ],
  world(t) {{
    friend.visible = t < {close_from:.2f};
    {{poster_line}}
    air.position.y = t * 0.02; air.rotation.y = t * 0.015;
    lampShade.rotation.z = Math.sin(t * 1.1) * 0.012;
    bulb.position.y = 2.52 + Math.sin(t * 1.1) * 0.006;
  }},
}});
"""
        plate = ehk_sets.SETS[ep].get('plate', True)
        play = play.replace('{poster_line}',
            f"poster.position.set(t < {close_from:.2f} ? -0.42 : 0.62, t < {close_from:.2f} ? 2.16 : 2.42, -1.78);" if plate else '')
        s = s.replace('/*PLAY*/\n});\n', play)
        # prop focus points for focusOn()
        s = s.replace('PROPFOCUS_1', f"[{spec['cam1'][1][0]}, {spec['cam1'][1][1]}, {spec['cam1'][1][2]}]")
        s = s.replace('PROPFOCUS_2', f"[{spec['cam2'][1][0]}, {spec['cam2'][1][1]}, {spec['cam2'][1][2]}]")
        s = s.replace('const CK = ', 'const CKunused = ') if 'const CK' in s and 'clock' not in s else s
        out = f'projects/uji25d/kit/scene-{ep}.js'
        open(out, 'w').write(s)
        print(ep, 'seconds', seconds, 'closing at', close_from, 'shots', shots.count('{from:'), '->', out)

if __name__ == '__main__':
    main(sys.argv[1:])
