#!/usr/bin/env python3
"""Eh Kok Bisa bed + sfx generator (pure stdlib, mono 22050 Hz).

  python3 tools/ehk_audio.py projects/ehkokbisa/voice.wav projects/ehkokbisa/bed.wav projects/ehkokbisa/sfx.wav

bed: 118 BPM, soft kick, shaker, marimba pentatonic pluck over warm triads, ducked under the voice.
sfx: whoosh on every scene cut, pop on cards, ding on the clock, spark on the pain beat.
Scene times must match web/ehk.js SCENES.
"""
import sys, wave, math, random, struct

VOICE, BED_OUT, SFX_OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 22050

# Defaults are episode 1. Pass the scene cuts for another episode:
#   ehk_audio.py voice.wav bed.wav sfx.wav "0,2.6,4.7" "title,bigtext,endcard" 67.76
SCENES = [0.00, 1.08, 4.40, 7.10, 10.10, 11.80, 16.20, 19.00, 21.84, 24.06, 27.26, 31.20, 35.24, 38.14, 41.92, 43.42, 46.02, 50.00]
KINDS = ['title', 'calendar', 'barbell', 'myth', 'shrug', 'clock', 'bigtext', 'question', 'cross', 'load', 'fiber', 'crew', 'pain', 'reno', 'closeup', 'notweak', 'overtime', 'endcard']
DUR = 53.56
if len(sys.argv) > 4 and sys.argv[4].strip(): SCENES = [float(x) for x in sys.argv[4].split(',')]
if len(sys.argv) > 5 and sys.argv[5].strip(): KINDS = sys.argv[5].split(',')
if len(sys.argv) > 6 and sys.argv[6].strip(): DUR = float(sys.argv[6])

def read_voice(path):
    w = wave.open(path, 'rb')
    n, sr, ch, sw = w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth()
    raw = w.readframes(n); w.close()
    a = struct.unpack('<%dh' % (n * ch), raw)
    if ch > 1: a = a[0::ch]
    return [v / 32768.0 for v in a], sr

def env_of(voice, sr, win=0.02):
    n = int(sr * win); out = []
    for i in range(0, len(voice), n):
        seg = voice[i:i + n]
        if not seg: break
        out.append(math.sqrt(sum(v * v for v in seg) / len(seg)))
    return out, win

def smooth(xs, k=8):
    out = []; acc = 0.0
    for i, v in enumerate(xs):
        acc += (v - acc) * (1.0 / k)
        out.append(acc)
    return out

def main():
    voice, vsr = read_voice(VOICE)
    envs, win = env_of(voice, vsr)
    peak = max(envs) or 1.0
    N = int(DUR * SR)
    bed = [0.0] * N
    rnd = random.Random(7)

    # ---------- music bed ----------
    beat = 60.0 / 118.0
    bar = beat * 4
    # Am - F - C - G, one chord per bar, warm triads
    CH = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 329.6], [196.0, 246.9, 293.7]]
    PENTA = [440.0, 523.3, 587.3, 659.3, 784.0, 880.0]
    for b in range(int(DUR / beat) + 1):
        t0 = b * beat
        if t0 > DUR: break
        in_bar = (b % 4)
        chord = CH[(b // 4) % 4]
        # kick on 1 and 3
        if in_bar in (0, 2):
            for i in range(int(0.16 * SR)):
                t = i / SR
                f = 120 * math.exp(-t * 26) + 48
                amp = 0.5 * math.exp(-t * 17)
                idx = int(t0 * SR) + i
                if idx < N: bed[idx] += amp * math.sin(2 * math.pi * f * t)
        # shaker on every 8th
        for half in (0, 0.5):
            s0 = int((t0 + half * beat) * SR)
            ln = int(0.05 * SR)
            for i in range(ln):
                t = i / SR
                amp = 0.10 * math.exp(-t * 90) * (1 if half == 0 else 0.7)
                idx = s0 + i
                if idx < N: bed[idx] += amp * (rnd.random() * 2 - 1)
        # marimba pluck (pentatonic, deterministic pattern)
        if b % 2 == 0 or b % 8 == 5:
            note = PENTA[(b * 3 + (b // 4)) % len(PENTA)]
            s0 = int((t0 + (0.0 if b % 2 == 0 else 0.25) * beat) * SR)
            ln = int(0.5 * SR)
            for i in range(ln):
                t = i / SR
                amp = 0.16 * math.exp(-t * 7) * min(1.0, t * 220)
                idx = s0 + i
                if idx < N: bed[idx] += amp * (math.sin(2 * math.pi * note * t) + 0.3 * math.sin(2 * math.pi * note * 2 * t) + 0.12 * math.sin(2 * math.pi * note * 3 * t))
        # pad chord swell at the start of each bar
        if in_bar == 0:
            for f in chord:
                s0 = int(t0 * SR)
                ln = int(min(bar, DUR - t0) * SR)
                for i in range(ln):
                    t = i / SR
                    a = 0.055 * min(1.0, t * 3) * math.exp(-t * 0.9)
                    idx = s0 + i
                    if idx < N: bed[idx] += a * math.sin(2 * math.pi * f * 0.5 * t)

    # duck the bed under the voice
    for i in range(N):
        t = i / SR
        e = envs[min(len(envs) - 1, int(t / win))] / peak
        g = 0.85 - 0.62 * min(1.0, e * 1.6)
        bed[i] *= g
    # soft fade in/out
    fi, fo = int(0.6 * SR), int(1.2 * SR)
    for i in range(fi): bed[i] *= i / fi
    for i in range(fo): bed[N - 1 - i] *= i / fo
    write_wav(BED_OUT, bed)

    # ---------- sfx ----------
    sfx = [0.0] * N
    def add(buf, s0, samples, gain=1.0):
        for i, v in enumerate(samples):
            idx = s0 + i
            if 0 <= idx < N: buf[idx] += v * gain
    for t0, kind in zip(SCENES, KINDS):
        s0 = int(t0 * SR)
        if t0 > 0.05:
            ln = int(0.34 * SR)
            ws = []
            prev = 0.0
            for i in range(ln):
                t = i / SR
                u = i / ln
                n = rnd.random() * 2 - 1
                prev = prev * 0.72 + n * 0.28          # low-passed noise
                a = math.sin(math.pi * u) ** 1.6 * 0.22
                ws.append(prev * a)
            add(sfx, s0 - int(0.10 * SR), ws)
        if kind in ('title', 'endcard', 'cross', 'notweak', 'bigtext'):
            ln = int(0.16 * SR)
            ps = [math.exp(-(i / SR) * 30) * 0.30 * math.sin(2 * math.pi * (700 + 500 * (i / ln)) * (i / SR)) for i in range(ln)]
            add(sfx, s0 + int(0.06 * SR), ps)
        if kind == 'clock':
            for k, f in enumerate((1046.5, 1568.0)):
                ln = int(0.7 * SR)
                ps = [math.exp(-(i / SR) * 5.5) * 0.20 * math.sin(2 * math.pi * f * (i / SR)) for i in range(ln)]
                add(sfx, s0 + int((0.10 + k * 0.14) * SR), ps)
        if kind == 'pain':
            ln = int(0.45 * SR)
            ps = []
            for i in range(ln):
                t = i / SR
                ps.append((rnd.random() * 2 - 1) * math.exp(-t * 9) * 0.16 + 0.10 * math.exp(-t * 6) * math.sin(2 * math.pi * (300 + 900 * t) * t))
            add(sfx, s0 + int(0.10 * SR), ps)
        if kind == 'crew':
            for k in range(3):
                ln = int(0.12 * SR)
                ps = [math.exp(-(i / SR) * 34) * 0.18 * math.sin(2 * math.pi * (520 + 90 * k) * (i / SR)) for i in range(ln)]
                add(sfx, s0 + int((0.15 + k * 0.16) * SR), ps)
    write_wav(SFX_OUT, sfx)

def write_wav(path, buf):
    m = max(1e-9, max(abs(v) for v in buf))
    if m > 0.92: buf = [v * (0.92 / m) for v in buf]
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(struct.pack('<%dh' % len(buf), *[int(max(-1, min(1, v)) * 32767) for v in buf]))
    w.close()
    print(path, len(buf) / SR, 'sec')

main()
