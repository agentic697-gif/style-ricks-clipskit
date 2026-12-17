# Sound design bed (dibuat sendiri, tanpa aset pihak lain)

`python3 tools/soundbed.py projects/<slug>/voice_tight.wav projects/<slug>/bed.wav [--beats a,b,c] [--drops a,b]`

Lalu gabung dengan VO:

```
ffmpeg -i bed.wav -i voice_tight.wav -filter_complex \
 "[0:a]aresample=44100,pan=stereo|c0=c0|c1=c0[b];[1:a]aresample=44100,pan=stereo|c0=c0|c1=c0[v];\
  [b][v]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.85,loudnorm=I=-14:TP=-1.0:LRA=12[a]" \
 -map "[a]" -c:a pcm_s16le mix.wav
```

`tools/assemble.sh` otomatis memakai `mix.wav` kalau ada, kalau tidak pakai `voice_tight.wav`.

## Resep lapisan

| Lapisan | Cara | Parameter |
| --- | --- | --- |
| Drone | sinus 41,2 Hz + 41,9 Hz (beating) + 55 Hz + harmonik tipis 82,4 Hz | amplitudo 0,17, LFO 0,055 Hz, naik 18% dari sepertiga akhir ke akhir video |
| Angin | white noise lewat one-pole lowpass | koefisien 0,045, LFO 0,037 Hz dan 0,011 Hz |
| Derit kayu | sinus 220 Hz yang turun (exp -1,6) + noise, decay 6,5 | 0,42 s, dua derit kecil sebelum tiap beat |
| Aksen sub | sweep 72 ke 33 Hz, decay eksponensial 2,6 | 1,5 s, gain 0,42 |
| Hening sengaja | seluruh bed diturunkan ke 0 dalam 0,8 s sebelum kalimat kunci | default 11,7 s dan 75,1 s |
| Ducking | gain mengikuti envelope VO (RMS 20 ms) | attack 40 ms, release 350 ms, turun maksimal 82%, lantai 0,16 |

Output bed: mono 22050 Hz 16-bit. Mix akhir: 44,1 kHz stereo, loudness terukur -14,6 LUFS integrated, true peak -1,0 dBFS.

## Beat video ini

Aksen di 4,0 s (jejak kaki), 39,2 s (mayat ditemukan), 75,1 s (pembunuh tinggal di rumah), 85,2 s (peternakan dibongkar).
Hening 0,8 s sebelum 11,7 s ("no footprints going back") dan 75,1 s.
