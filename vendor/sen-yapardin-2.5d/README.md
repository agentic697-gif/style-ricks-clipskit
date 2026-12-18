# Sen Yapardin 2.5D Cartoon (vendored)

Kit animasi gaya **2.5D hand-drawn cartoon**: karakter kartun datar beraksi di dalam dunia 3D yang dicat, dengan garis tinta coklat tua, glow, haze, depth blur, dan kamera yang selalu bergerak. Satu file `scene.js` bisa dirender dua cara: headless browser (Three.js, cepat) atau Blender path tracing (lambat, butuh Blender).

## Asal

- Paket ZIP gratis dari deskripsi video Sen Yapardin: *Claude Code vs Blender: 1 Saatlik Animasyonu 30 Saniyede Yaptım!* (https://youtu.be/aGTsH4346m4).
- Tautan unduhan aslinya: https://www.astrocom.space/downloads/sen-yapardin-blender-shorts-25d-cartoon.zip
- Penulis: Sen Yapardin (@senyapardin). Versi di `SKILL.md`: 2.0.0.
- **Di dalam ZIP tidak ada file LICENSE.** Ketentuan pakai belum jelas, jadi sebelum dipakai untuk video publik sebaiknya dikonfirmasi ke pembuatnya. Ini juga alasan folder ini belum dicatat di `THIRD_PARTY_NOTICES.md` (file itu tidak diubah saat vendoring, sesuai instruksi "penambahan murni").

## Cara menjalankan mode cepat (headless browser)

Dari folder ini:

```bash
npm --prefix web install                      # sekali saja: three.js 0.187.0
python3 run.py cartoon path/ke/scene.js --stills 0.5,2.6 --out out/     # frame uji
python3 run.py cartoon path/ke/scene.js --video --out out/              # mp4 1080x1920
```

Kalau Chrome di mesin ini butuh wrapper (lihat di bawah), set dulu variabel `CHROME` ke skrip wrapper itu.

## Catatan lingkungan kita

- **Chrome headless tidak punya WebGL tanpa flag.** Di sandbox, render langsung gagal dengan `Could not create a WebGL context`. Perlu wrapper:

  ```sh
  #!/bin/sh
  exec /usr/bin/google-chrome --no-sandbox --use-gl=angle --use-angle=swiftshader \
       --enable-unsafe-swiftshader --disable-dev-shm-usage "$@"
  ```

  lalu `export CHROME=/path/ke/wrapper.sh`. Ini yang membuat mode cepat jalan di mesin tanpa GPU.
- **Blender tidak terpasang.** Mode `--blender` butuh Blender 4.2+ (unduhan ~600 MB lewat `setup.sh`) dan waktunya sekitar 1 jam untuk 9 detik video. Untuk preview, mode cepat sudah cukup.
- **Kecepatan di mesin ini: sekitar 7,6 detik per frame 1080x1920** (software WebGL, 1 core). 6,5 detik video pada 24 fps = 156 frame = sekitar 20 menit. Di mesin dengan GPU, klaim kit ini di bawah 30 detik untuk 9 detik video.
- `setup.sh` / `setup.ps1` mengunduh Node, ffmpeg, Chrome, dan (opsional) Blender dari internet. Kalau mesin sudah punya Node 22, ffmpeg, dan Chrome, cukup `npm --prefix web install`.
- `web/node_modules` sengaja tidak di-commit.

## Isi folder

| Path | Isi |
| :--- | :--- |
| `SKILL.md` | Panduan utama: pre-production gate, API `cartoon/look.js`, aturan retensi, QA. |
| `cartoon/` | Mesin 2.5D: `look.js`, `person.js`, `make.mjs` (headless), `light.py` + `handoff.js` (Blender), contoh `examples/milk-shop.js` dan `night-baker.js`. |
| `web/` | Renderer cepat (Three.js 0.187.0) + `render.mjs` untuk kit Blender Python. |
| `kit/`, `examples/five-cents/` | Kit Blender Python (`short.py`) untuk materi PBR realistis. |
| `references/`, `docs/` | Dokumen arsitektur (rigging/IK, audio-first, ACES, QA) dan whitepaper aslinya. |
| `run.py`, `setup.sh`, `setup.ps1`, `setup.py` | Runner satu perintah dan pemasang tool. |
| `real-materials.md` | Jalur Blender dengan material Poly Haven (CC0). |
