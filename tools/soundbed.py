#!/usr/bin/env python3
"""Synthesise a horror sound-design bed for a voiceover. No external audio assets.

Usage: python3 tools/soundbed.py projects/<slug>/voice_tight.wav projects/<slug>/bed.wav [--beats 4.0,39.2,75.1,85.2] [--drops 11.7,75.1]

Layers (all generated here, mono 22050 Hz, then ffmpeg resamples):
  drone   two detuned low sines (41.2 / 55 Hz) plus a thin harmonic at 82.4 Hz, slow amplitude LFO,
          level climbing about 20% from the first third to the end
  wind    one-pole low-passed white noise with two slow LFOs
  creaks  short resonant wood creaks at fixed beats
  accents exponential sub drops (72 -> 33 Hz) on the story beats
  drops   the whole bed falls to silence for 0.8 s before a key line
  duck    gain follows the voice envelope: -14 dB under speech, back up in the gaps
"""
import sys, wave, math, random

def load(path):
    w = wave.open(path, 'rb')
    n, ch, sr, sw = w.getnframes(), w.getnchannels(), w.getframerate(), w.getsampwidth()
    raw = w.readframes(n); w.close()
    if sw != 2: raise SystemExit('need 16-bit wav')
    import array
    a = array.array('h'); a.frombytes(raw)
    mono = [(a[i] if ch == 1 else (a[i * ch] + a[i * ch + 1]) * 0.5) / 32768.0 for i in range(n)]
    return mono, sr

def envelope(mono, sr, win=0.02):
    step = max(1, int(sr * win)); env = []
    for i in range(0, len(mono), step):
        seg = mono[i:i + step]
        env.append(math.sqrt(sum(v * v for v in seg) / max(1, len(seg))))
    return env, win

def main():
    voice, out = sys.argv[1], sys.argv[2]
    beats = [4.0, 39.2, 75.1, 85.2]
    drops = [11.7, 75.1]
    for i, a in enumerate(sys.argv[3:]):
        if a == '--beats': beats = [float(x) for x in sys.argv[4 + i].split(',')]
        if a == '--drops': drops = [float(x) for x in sys.argv[4 + i].split(',')]
    v, vsr = load(voice)
    dur = len(v) / vsr
    env, win = envelope(v, vsr)
    peak = max(env) or 1.0
    env = [e / peak for e in env]

    SR = 22050
    N = int(dur * SR) + 1
    random.seed(7)
    out_buf = [0.0] * N

    # --- drone: detuned low sines + thin harmonic, slow LFO, gentle climb ---
    for i in range(N):
        t = i / SR
        climb = 0.82 + 0.18 * min(1.0, t / max(0.001, dur * 0.9))
        lfo = 0.86 + 0.14 * math.sin(2 * math.pi * 0.055 * t)
        d = (math.sin(2 * math.pi * 41.2 * t) * 0.55 +
             math.sin(2 * math.pi * 41.9 * t) * 0.35 +
             math.sin(2 * math.pi * 55.0 * t) * 0.30 +
             math.sin(2 * math.pi * 82.4 * t) * 0.10)
        out_buf[i] += 0.17 * d * lfo * climb

    # --- wind: low-passed noise with two slow LFOs ---
    lp = 0.0
    for i in range(N):
        t = i / SR
        lp += 0.045 * (random.uniform(-1, 1) - lp)
        g = 0.055 * (0.55 + 0.45 * math.sin(2 * math.pi * 0.037 * t + 1.1)) * (0.7 + 0.3 * math.sin(2 * math.pi * 0.011 * t))
        out_buf[i] += lp * g * 3.2

    # --- creaks: resonant wood, pitch sagging, short ---
    def creak(t0, gain=0.09):
        s0 = int(t0 * SR)
        ln = int(0.42 * SR)
        for k in range(ln):
            if s0 + k >= N: break
            t = k / SR
            f = 220 * math.exp(-1.6 * t) * (1 + 0.05 * math.sin(2 * math.pi * 23 * t))
            a = math.exp(-6.5 * t) * min(1.0, k / 220)
            out_buf[s0 + k] += gain * a * (math.sin(2 * math.pi * f * t) + 0.35 * random.uniform(-1, 1) * math.exp(-9 * t))

    for b in beats:
        creak(b - 0.35, 0.07); creak(b - 0.16, 0.05)

    # --- accents: sub drop, 72 -> 33 Hz, exponential decay ---
    def subdrop(t0, gain=0.5):
        s0 = int(t0 * SR)
        ln = int(1.5 * SR)
        ph = 0.0
        for k in range(ln):
            if s0 + k >= N: break
            t = k / SR
            f = 33 + 39 * math.exp(-3.2 * t)
            ph += 2 * math.pi * f / SR
            a = math.exp(-2.6 * t) * min(1.0, k / 400)
            out_buf[s0 + k] += gain * a * math.sin(ph)

    for b in beats:
        subdrop(b, 0.42)

    # --- deliberate silence before key lines ---
    for d0 in drops:
        s0 = int((d0 - 0.8) * SR); s1 = int(d0 * SR)
        for i in range(max(0, s0), min(N, s1)):
            k = (i - s0) / max(1, (s1 - s0))
            out_buf[i] *= max(0.0, 1.0 - k * 1.6)

    # --- ducking under the voice (attack ~40 ms, release ~350 ms) ---
    g = 1.0
    atk = math.exp(-win / 0.04); rel = math.exp(-win / 0.35)
    for i in range(N):
        t = i / SR
        e = env[min(len(env) - 1, int(t / win))]
        target = 1.0 - 0.82 * min(1.0, e * 1.6)
        k = atk if target < g else rel
        g = target + (g - target) * k
        out_buf[i] *= max(0.16, g)

    pk = max(1e-9, max(abs(x) for x in out_buf))
    scale = 0.82 / pk
    import array
    a = array.array('h')
    for x in out_buf:
        a.append(int(max(-1.0, min(1.0, x * scale)) * 32767))
    w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
    print('wrote', out, round(dur, 2), 's, beats', beats, 'drops', drops)

if __name__ == '__main__':
    main()
