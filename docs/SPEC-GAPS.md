# Gap spec vs engine (17 Des 2026)

Daftar ini membandingkan STYLEGUIDE.md dengan yang bisa dilakukan pipeline sekarang. Belum ada yang dibangun; ini peta kerja.

## Bagian 2 — Karakter

| Aturan spec | Status | Yang perlu dibangun |
| --- | --- | --- |
| Pakai `rick.js`, jangan gambar karakter sendiri | BELUM | Semua video sekarang pakai karakter custom (`characters/farmer.js`, `engine/web/roman.js`). `rick.js` sudah ada dan API-nya sudah mendukung `pose, expr, look, L, R, propL, propR, headTilt, blink, talk, walk, squash, lean, flip`. Perlu: ganti kartu karakter di renderer ke `rick()`, plus modul cast (outfit + topi + kumis per video). |
| Wajah putih murni, tidak kena lampu dan color grade | BELUM | Sekarang kartu karakter di-tint per shot (misal `#c8d4ee` untuk predawn) dan kena seluruh post (glow, curves, vignette, saturasi). Perlu: render karakter di pass terpisah tanpa tint, komposit setelah grade. |
| Minimal 3 karakter di layar pada ≥25% frame | SEBAGIAN | Renderer sudah bisa banyak kartu (`getCard(i)`), tapi semua video sekarang 1 tokoh. Perlu: blocking multi-tokoh, skala kartu per kedalaman. |

## Bagian 3 — Gerak

| Aturan spec | Status | Yang perlu dibangun |
| --- | --- | --- |
| ≥95% frame bergerak, diam <0,5 detik, hal baru tiap ±1 detik | SEBAGIAN | Lingkungan sudah hidup (padi bergoyang, kabut, awan, burung). Belum ada pengukur otomatis. Perlu: checker diff antar frame yang melaporkan detik-detik statis. |
| 7 lapis gerak, minimal 4 per shot termasuk A atau D, plus F dan G | SEBAGIAN | A/B/C/F/G ada. D (reaktor) belum pernah dipakai karena cuma 1 tokoh. E (properti/efek) baru burung. Perlu: pustaka fx 3D ber-outline (koin, kertas, asap, debu, keringat, kilau, tanda seru, confetti), deklarasi lapis per shot di `story.js`, dan checker-nya. |
| Larangan pose-to-pose, harus ada pantulan | SEBAGIAN | Walk cycle sekarang punya bob, nod, bahu, ayunan lengan, caping miring. Pose diam masih tanpa pantulan. Perlu: layer idle di `rick.js` (napas, pindah tumpuan, kedip, lirik) yang selalu nyala. |

## Bagian 4 — Kamera dan transisi

| Aturan spec | Status | Yang perlu dibangun |
| --- | --- | --- |
| Satu penerbangan kamera tanpa henti, gerak ≥83% frame | BELUM | Arsitektur sekarang per-shot `camAt()` dengan posisi absolut, cut antar shot. Perlu: satu spline kamera (Catmull-Rom) untuk seluruh video, kamera tidak pernah berhenti. |
| Komposisi baru tiap ≤2,2 detik lewat gerak kamera, bukan cut | BELUM | Sekarang 11-12 cut per video. Ikut perbaikan spline di atas. |
| Hard cut maksimal 2 per video, tepat di awal kata | BELUM | Semua batas shot sekarang hard cut. Perlu: dukungan transisi di renderer (lihat baris berikut). |
| Masuk cepat 0,3-0,6 detik, lalu drift + roll ±1-3° + handheld | SEBAGIAN | Easing smoothstep dan drift 1,4 cm sudah ada. Roll dan guncangan benturan belum dipakai. |
| 10 tipe transisi (dissolve bergerak, tarik mundur makro, tilt naik, ikut benda, orbit, wipe benda depan, tembus pintu, intip lubang, whip + motion blur, selam ke X-ray) | BELUM | Dissolve bergerak butuh dua shot dirender bersamaan (dua render target + blend di post). Whip butuh motion blur (akumulasi 4 sub-frame = 4x biaya, atau radial blur di post). X-ray butuh set yang dimodelkan potongan + shader khusus. Tiga yang paling murah dan berdampak: dissolve bergerak, wipe benda latar depan, tilt naik. |
| Framing: kepala ±7% lebar frame, wajah maks 60%, tinggi kamera 1,55-1,6 m, dua tokoh dalam ±0,5-0,7 m, kamera di dalam dinding | BELUM | Belum ada pengecekan. Sekarang kepala Pak Hasan 25-30% lebar frame. Perlu: checker framing otomatis dari data kamera dan aktor per frame. |
| Beat: frame 0 hook bergerak, beat kedua <2,5 detik, tanpa establishing shot, penutup 0,3 detik setelah kata terakhir | BELUM | Belum ada metadata beat di `story.js`. Perlu: field beat per shot + checker durasi. |

## Bagian 5 — Dunia dan tampilan

| Aturan spec | Status | Yang perlu dibangun |
| --- | --- | --- |
| Set 3D padat, properti di tiap sudut, sesuatu yang hidup, kabut, DOF | SEBAGIAN | Satu set sawah sudah ada, DOF dan kabut jalan. Setiap topik baru masih ditulis dari nol. Perlu: kit set modular (dinding, lis, kusen, lantai bertekstur, properti) supaya set baru cepat dirakit. |
| 3-6 papan tulisan di dunia | BELUM | Perlu: material teks (canvas texture, Lilita One) plus geometri papan. |
| Kecerahan rata-rata ≈0,64, minimal 4 keluarga warna per frame, malam biru jenuh | BELUM | Belum ada pengukur, dan video terakhir memang gelap. Perlu: checker brightness dan jumlah keluarga warna per frame. |
| Caption 1-2 kata, Lilita One, y≈1250, pop 88%→100% | SUDAH | `tools/captions.py`: Lilita One 104 px, y=1250, pop 88%→100% dalam 70 ms. Sisa: pastikan 1-2 kata per kartu (sekarang per kata). |

## Biaya render

Angka terukur hari ini, scene sawah, 720x1280, satu frame:

- 2,90 detik/frame sebelum padi baru.
- 7,74 detik/frame setelah padi baru (helai daun + pantulan air).
- 1080x1920 sekitar 2,25x piksel: perkiraan 12-17 detik/frame untuk scene sawah.
- Scene sekelas spec (set padat, 3 tokoh, properti, DOF, 1080x1920): perkiraan 15-25 detik/frame.
- 60 detik @30 fps = 1800 frame = 7,5-12,5 jam CPU.
- Di Actions dengan sekitar 6 job paralel: 1,5-2,5 jam wall clock per video. Catatan: angka "4 jam" yang sempat disebut itu jam CPU, bukan wall clock.

Cara menekan biaya:

1. LOD padi: kurangi jumlah rumpun dan matikan pantulan untuk jarak di atas 15 m.
2. Turunkan sampel DOF di shot lebar (48 ke 16).
3. Gabungkan geometri statis per material supaya draw call turun.
4. Satu scene untuk seluruh video (penerbangan kamera berkelanjutan), tidak membangun 12 set.
5. Shard 12 dengan concurrency sekitar 6 (dua gelombang); ukur ulang waktu per shard.
6. Preview selalu 720x1280, final 1080x1920.
7. Motion blur hanya di frame whip, bukan sepanjang video.

## Urutan pengerjaan yang disarankan

1. `rick.js` sebagai satu-satunya karakter, plus pass karakter terpisah dari color grade. Ini bagian yang paling kelihatan dan paling menyimpang dari spec sekarang.
2. Pencahayaan, kecerahan, dan checker brightness. Ini keluhan user yang sedang terbuka.
3. Spline kamera berkelanjutan, plus tiga transisi termurah (dissolve bergerak, wipe benda latar depan, tilt naik).
4. Multi-tokoh (3 karakter di layar, lapis D reaktor).
5. Pustaka fx 3D dan papan tulisan di dunia.
6. Whip motion blur dan selam ke X-ray. Paling mahal, paling akhir.
