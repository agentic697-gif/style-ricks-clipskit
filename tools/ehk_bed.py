#!/usr/bin/env python3
"""Per-episode music bed for "Eh Kok Bisa".

  python3 tools/ehk_bed.py ep05 ...        (writes projects/uji25d/<ep>/bed2.wav)

Every episode gets its own tempo, key, progression, instrument set and placement, so no two videos
share a bed and the bed does not always sit in the same room as the voice. Placement is done with an
FFT low/high shelf plus a synthetic convolution reverb:
  dry      no reverb, full band, close to the lens
  room     short reverb, gently rolled off
  distant  long reverb, rolled off hard, quieter
  behind   mid-scooped, medium reverb, sits under the voice
"""
import sys, wave, math, json
import numpy as np

SR = 22050

# intervals: minor = [0,3,7], major = [0,4,7], min7 = [0,3,7,10], maj7 = [0,4,7,11]
SPEC = {
 'ep05': dict(bpm=72,  root=110.00, prog=[('min',0),('maj',-4),('maj',3),('maj',-2)], arp='bell',  pad=1, kick=0, shaker=0, clap=0, bass=1, place='distant', level=0.72),
 'ep06': dict(bpm=96,  root=146.83, prog=[('min',0),('maj',-4),('maj',3),('maj',-2)], arp='pluck', pad=0, kick=1, shaker=1, clap=0, bass=1, place='dry',     level=0.92),
 'ep07': dict(bpm=84,  root=82.41,  prog=[('min',0),('maj',3),('maj',-2),('maj',5)],  arp='marimba',pad=1, kick=1, shaker=0, clap=0, bass=1, place='room',    level=0.80),
 'ep08': dict(bpm=104, root=98.00,  prog=[('min',0),('maj',-4),('maj',3),('maj',-2)], arp='pluck', pad=1, kick=1, shaker=0, clap=1, bass=1, place='behind',  level=0.70),
 'ep09': dict(bpm=80,  root=130.81, prog=[('maj7',0),('min7',-3),('maj7',-7),('maj',-5)], arp='bell', pad=1, kick=0, shaker=1, clap=0, bass=0, place='distant', level=0.68),
 'ep10': dict(bpm=92,  root=87.31,  prog=[('maj',0),('min',-3),('maj',-7),('maj',-5)], arp='marimba',pad=0, kick=1, shaker=0, clap=1, bass=1, place='dry',     level=0.88),
 'ep11': dict(bpm=88,  root=123.47, prog=[('min',0),('maj',-4),('maj',3),('maj',-2)], arp='sine',  pad=1, kick=0, shaker=0, clap=0, bass=1, place='room',    level=0.74, rim=1),
 'ep12': dict(bpm=112, root=130.81, prog=[('maj',0),('maj',-5),('min',-3),('maj',-7)], arp='pluck', pad=0, kick=1, shaker=1, clap=0, bass=1, place='dry',     level=0.92),
}
INTERVALS = {'min': [0,3,7], 'maj': [0,4,7], 'min7': [0,3,7,10], 'maj7': [0,4,7,11]}

def hz(root, semis):
    return root * (2.0 ** (semis / 12.0))

def tone(buf, t0, dur, f, amp, kind):
    n = int(dur * SR); i0 = int(t0 * SR)
    if n <= 0 or i0 >= len(buf): return
    n = min(n, len(buf) - i0)
    t = np.arange(n) / SR
    if kind == 'marimba':
        env = np.exp(-t * 7.5) * np.minimum(1, t * 220)
        w = np.sin(2*np.pi*f*t) + 0.30*np.sin(2*np.pi*2*f*t) + 0.10*np.sin(2*np.pi*3*f*t)
    elif kind == 'pluck':
        env = np.exp(-t * 13.0) * np.minimum(1, t * 300)
        w = np.sin(2*np.pi*f*t) + 0.22*np.sin(2*np.pi*2*f*t)
    elif kind == 'bell':
        env = np.exp(-t * 3.2) * np.minimum(1, t * 140)
        w = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2.76*f*t) + 0.12*np.sin(2*np.pi*5.4*f*t)
    elif kind == 'sine':
        env = np.exp(-t * 5.0) * np.minimum(1, t * 180)
        w = np.sin(2*np.pi*f*t)
    else:                                        # pad
        env = np.minimum(1, t * 1.6) * np.exp(-t * 0.7)
        w = np.sin(2*np.pi*f*t) + 0.6*np.sin(2*np.pi*(f*1.002)*t) + 0.3*np.sin(2*np.pi*(f*0.997)*t)
    buf[i0:i0+n] += (w * env * amp).astype(np.float32)

def perc(buf, t0, amp, kind, rng):
    n = int({'kick': 0.16, 'shaker': 0.05, 'clap': 0.18, 'rim': 0.05}[kind] * SR)
    i0 = int(t0 * SR)
    if i0 >= len(buf) or n <= 0: return
    n = min(n, len(buf) - i0)
    t = np.arange(n) / SR
    if kind == 'kick':
        f = 118 * np.exp(-t * 26) + 46
        w = np.sin(2*np.pi*f*t) * np.exp(-t * 16)
    elif kind == 'shaker':
        w = rng.standard_normal(n) * np.exp(-t * 85) * 0.9
    elif kind == 'clap':
        w = rng.standard_normal(n) * np.exp(-t * 26) * (0.55 + 0.45*np.sin(2*np.pi*32*t))
    else:
        w = rng.standard_normal(n) * np.exp(-t * 110)
    buf[i0:i0+n] += (w * amp).astype(np.float32)

def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    X *= 1.0 / (1.0 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def highpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    X *= (f / fc) ** 4 / (1.0 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def reverb(x, wet, tau, rng):
    if wet <= 0: return x
    n = int(min(len(x) * 0.5, 2.2 * SR))
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / tau)
    ir[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))     # 12 ms pre-delay
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    L = len(x) + n - 1
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x)]
    return (1 - wet) * x + wet * y

PLACE = {  # wet, tau, lowpass Hz, highpass Hz, extra gain
 'dry':     (0.00, 0.30, 16000, 45, 1.00),
 'room':    (0.18, 0.42, 10500, 55, 0.95),
 'distant': (0.42, 0.85,  5200, 70, 0.85),
 'behind':  (0.30, 0.55,  7000, 210, 0.88),
}

def read_wav(path):
    w = wave.open(path, 'rb'); n, sr, ch, sw = w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth()
    raw = w.readframes(n); w.close()
    a = np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768.0
    if ch > 1: a = a[0::ch]
    if sr != SR:                                        # cheap linear resample to the bed rate
        idx = np.linspace(0, len(a) - 1, int(len(a) * SR / sr))
        a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
    return a

def build(ep, voice_path, out_path):
    s = SPEC[ep]; rng = np.random.default_rng(abs(hash(ep)) % (2**32))
    voice = read_wav(voice_path)
    dur = len(voice) / SR
    N = int(dur * SR)
    bed = np.zeros(N, dtype=np.float32)
    beat = 60.0 / s['bpm']; bar = beat * 4
    nb = int(dur / beat) + 1
    for b in range(nb):
        t0 = b * beat
        if t0 > dur: break
        kind, chord_root = s['prog'][(b // 4) % len(s['prog'])]
        iv = INTERVALS[kind]
        in_bar = b % 4
        if s['arp']:
            note = hz(s['root'], chord_root + iv[(b * 3) % len(iv)] + 12)
            tone(bed, t0 + (0 if b % 2 == 0 else 0.25) * beat, 0.55, note, 0.15, s['arp'])
            if b % 4 == 2: tone(bed, t0 + 0.5 * beat, 0.5, hz(s['root'], chord_root + iv[0] + 19), 0.10, s['arp'])
        if s['pad'] and in_bar == 0:
            for k, semi in enumerate(iv):
                tone(bed, t0, min(bar, dur - t0), hz(s['root'], chord_root + semi), 0.055 / (1 + 0.3 * k), 'pad')
        if s['bass'] and in_bar in (0, 2):
            tone(bed, t0, 0.5, hz(s['root'], chord_root - 12), 0.11, 'sine')
        if s['kick'] and in_bar in (0, 2): perc(bed, t0, 0.42, 'kick', rng)
        if s['shaker']: 
            perc(bed, t0, 0.07, 'shaker', rng); perc(bed, t0 + 0.5 * beat, 0.05, 'shaker', rng)
        if s['clap'] and in_bar in (1, 3): perc(bed, t0, 0.16, 'clap', rng)
        if s.get('rim') and in_bar == 3: perc(bed, t0 + 0.5 * beat, 0.10, 'rim', rng)
    wet, tau, lp, hp, gain = PLACE[s['place']]
    bed = lowpass(bed, lp); bed = highpass(bed, hp)
    bed = reverb(bed, wet, tau, rng).astype(np.float32)
    # duck under the voice
    win = int(0.02 * SR); ne = len(voice) // win
    env = np.sqrt(np.add.reduceat(voice[:ne * win] ** 2, np.arange(0, ne * win, win)) / win)
    peak = env.max() or 1.0
    env = env / peak
    smooth = np.zeros(ne, dtype=np.float32); acc = 0.0
    for i in range(ne): acc += (env[i] - acc) * 0.12; smooth[i] = acc
    g = 0.95 - 0.72 * np.minimum(1.0, smooth * 1.5)
    g = np.repeat(g, win)[:N]
    if len(g) < N: g = np.pad(g, (0, N - len(g)), constant_values=g[-1] if len(g) else 0.95)
    bed *= g
    bed = bed / (np.percentile(np.abs(bed), 99.5) + 1e-9) * 0.16 * s['level']
    fi, fo = int(0.6 * SR), int(1.2 * SR)
    bed[:fi] *= np.linspace(0, 1, fi); bed[-fo:] *= np.linspace(1, 0, fo)
    pcm = np.clip(bed, -1, 1)
    w = wave.open(out_path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((pcm * 32767).astype('<i2').tobytes()); w.close()
    rms = float(np.sqrt(np.mean(bed ** 2)))
    print(f"{ep}: {s['bpm']} bpm, {s['arp']}/{'pad' if s['pad'] else 'nopad'}, place {s['place']}, "
          f"bed rms {20*math.log10(rms+1e-9):.1f} dBFS, {dur:.2f} s")

if __name__ == '__main__':
    for ep in sys.argv[1:]:
        build(ep, f'projects/uji25d/{ep}/voice.wav', f'projects/uji25d/{ep}/bed2.wav')
