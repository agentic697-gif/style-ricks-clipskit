# STYLEGUIDE — acuan produksi video

Spec ini ditulis user sendiri di chat (17 Des 2026) dan wajib dipakai untuk semua video berikutnya. Teks di bawah ini disalin apa adanya, tanpa diringkas dan tanpa tambahan.

## Cara pakai

| Bagian spec | File yang mengatur |
| --- | --- |
| Cerita, naskah, judul, panjang 145-250 kata | `projects/<slug>/script.md` (naskah) lalu `projects/<slug>/web/story.js` (pemecahan per shot, waktu mulai-tiba tiap kalimat) |
| Karakter Rick, proporsi, mata, outline | `characters/rick.js` (jangan diubah) dan `engine/web/roman.js` untuk gaya garis |
| 7 lapis gerak per shot, gerak sekunder | `characters/*.js` (pose + walk cycle) dan `projects/<slug>/web/story.js` (`actorsAt`, `fxAt`) |
| Kamera, transisi, tempo | `projects/<slug>/web/story.js` (`camAt`, `SHOTS`, easing) |
| Dunia, cuaca, cahaya, palet | `projects/<slug>/web/main.js` (palet `LIGHTS`, kabut, langit, air) |
| Teks di layar / caption | `projects/<slug>/captions.ass` (dibuat `tools/captions.py`) |
| Render dan penggabungan | `.github/workflows/render.yml`, `tools/prepare_render.py`, `tools/assemble.sh` |

Aturan kerja: spec ini acuan, bukan saran. Kalau ada bagian yang belum bisa dilakukan engine, catat sebagai gap, jangan diam-diam dilewati.

---

====================================================================
BAGIAN 1 — CERITA DAN NASKAH
====================================================================
Niche: kisah nyata aneh, diceritakan sebagai CERITA, bukan explainer. Wajib ada 1 tokoh spesifik, 1 trik/celah/keanehan, 1 twist di akhir.

Jalur topik, urut prioritas:
1. Uang: penipuan, judi, lotre, taruhan, perampokan, celah aturan
2. Teknologi kuno yang kedengaran mustahil
3. Psikologi / trik otak
4. Aturan, pekerjaan, atau institusi aneh

Judul: tulis 3, ambil yang paling kedengaran mustahil. Pola:
- "[Benda/orang] yang [melakukan hal mustahil]"
- "Kenapa [hal yang sempurna] Tidak Berhasil"
- "[Pekerjaan/tempat/aturan] yang Tidak Diinginkan Siapa Pun"
Kalau judulnya bisa jadi judul pelajaran sekolah, tulis ulang.

Alur naskah:
1. Hook, kalimat pertama, 8–20 kata: aksi + satu detail absurd. Tanpa intro.
2. Konteks singkat: siapa, di mana, bagaimana masalahnya mulai.
3. Tokoh utama diejek lewat kutipan pendek yang lucu.
4. Eskalasi dengan penanda waktu ("minggu berikutnya...", "lalu satu malam... lalu semuanya").
5. Satu momen "Tunggu, kenapa...?" yang mewakili kebingungan penonton.
6. Twist.
7. Satu analogi sehari-hari untuk menjelaskan.
8. Penutup: satu gambar fisik pendek yang nyambung ke hook. Kata terakhir mengakhiri video. Tanpa CTA, tanpa outro.

Aturan naskah:
- 145–250 kata, ±3,7 kata per detik, hampir tanpa jeda.
- Present tense, pakai "kamu" kalau bisa, angka spesifik di mana-mana.
- Satu lelucon tiap ±10 detik (perbandingan hiperbolis).
- Setiap klausa harus bisa diperagakan: ada kata kerja yang bisa dilakukan tokoh, atau benda yang bisa ditunjukkan kamera. Kalimat abstrak ditulis ulang.
- Semua fakta harus bisa dicek. Jangan mengarang detail. Yang tidak pasti dibuang.

====================================================================
BAGIAN 2 — KARAKTER
====================================================================
- Pakai rick.js. Jangan menggambar karakter sendiri.
- Kepala putih bulat, sedikit lebih lebar dari tinggi, tanpa hidung.
- Outline coklat-hitam tebal (±6% lebar kepala), lebih tebal di bawah.
- Badan bentuk pir, baju dilukis di badan. Tangan-kaki coklat tebal, tangan dan sepatu kecil gelap.
- Mata oval gelap tinggi, alis tebal melengkung yang SELALU terlihat, senyum lebar dengan deretan gigi putih.
- Topi menempel di kepala, alis tetap kelihatan di bawahnya.
- Wajah putih murni di semua adegan: kartu karakter dirender tanpa pencahayaan. Lampu dan color grade tidak boleh mengenai karakter.
- Cast baru untuk tiap video. Bedakan tokoh lewat baju, topi, rambut, kumis/jenggot, dan properti di tangan.
- Minimal 3 karakter di layar pada ≥25% frame. Setiap shot punya seseorang yang bisa bereaksi.
- HANYA karakter yang 2D. Koin, kertas, asap, debu, keringat, kilau, tanda seru, confetti: semuanya geometri 3D ber-outline tinta.

API rick.js: rick(ctx, outfit, {pose, expr, look, L, R, propL, propR, headTilt, blink, talk, walk, squash}) setelah ctx.translate + ctx.scale. Satuan: radius kepala = 100, titik asal di antara kaki, atas = y negatif.
- pose: stand, sit
- expr: neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock, nervous, think, laugh, wink
- lengan (L/R): hang, hip, wave, up, point, hold, holdUp, staff, chin, mouth, cross, thumb
- outfit: overalls, suit, trench, lab, toga, hoodie, vest, pilot, school, tee
- topi/rambut: cap, fedora, hardhat, straw, pilot, beanie, tophat, hair, bun, long, pigtails, curly, spiky, bald
- properti: pipe, clipboard, flask, pitchfork, wrench, briefcase, scroll, phone, book, magnifier, coffee, coin

====================================================================
BAGIAN 3 — GERAK (PEMBEDA UTAMA)
====================================================================
Sesuatu bergerak di setiap frame. Target: ≥95% frame bergerak, momen diam terpanjang <0,5 detik, sesuatu yang baru mulai tiap ±1 detik.

Tujuh lapisan gerak. Setiap shot menumpuk minimal 4, selalu termasuk A atau D, plus F dan G:
A. Aksi cerita: tokoh melakukan persis yang diucapkan narator, TEPAT di kata itu.
B. Wajah: ekspresi berubah tiap 0,3–0,8 detik sesuai makna, mata melirik, kedip, mulut bergerak saat kutipan.
C. Badan: goyang pelan, pindah tumpuan, properti di tangan bergerak.
D. Reaktor: tokoh lain tertawa, mendekat, masuk, menunjuk, jatuh.
E. Properti/efek: percikan, kilau, tuangan, asap, uap, kertas beterbangan, benturan, hujan uang.
F. Lingkungan hidup: air, cuaca, api, jam, burung, serangga, kerumunan. Selalu menyala.
G. Parallax: benda latar depan dekat lensa saat kamera meluncur.

Larangan:
- Jangan pakai anggukan atau lompatan yang berdenyut per suku kata sebagai pengganti akting.
- Karakter masuk ke pose lalu diam di pose itu, tanpa pantulan.
- Setiap kata benda dan kata kerja di narasi dapat visualnya. Ide abstrak jadi benda fisik berlabel (misal kotak bertulisan "HUKUM").

====================================================================
BAGIAN 4 — KAMERA DAN TRANSISI
====================================================================
- Satu penerbangan kamera tanpa henti. Bergerak di ≥83% frame, tidak pernah parkir.
- Komposisi baru tiap ≤2,2 detik, lewat gerakan kamera, bukan cut.
- Hard cut maksimal 2 per video, tepat di awal kata.
- Pola tiap komposisi: gerak cepat dengan easing 0,3–0,6 detik untuk masuk, lalu drift pelan dengan roll ±1–3 derajat dan sedikit getar handheld. Guncangan nyata hanya saat benturan.
- Jangan pakai gerak lurus yang lambat.

Transisi (digilir, jangan diulang berturut-turut):
- dissolve bergerak, 6–10 frame, kedua shot bergerak searah
- tarik mundur dari detail makro
- tilt naik dari detail ke wajah
- mengikuti benda
- orbit
- wipe oleh benda latar depan
- menembus pintu/jendela atau masuk ke dalam benda
- mengintip lewat lubang (cermin, jendela bulat)
- whip cepat dengan motion blur
- menyelam ke tampilan X-ray/potongan

Framing:
- Selang-seling skala: makro -> lebar -> wajah. Jangan dua medium shot berturut-turut.
- Ukuran kepala biasanya kecil (±7% lebar frame). Close-up besar hanya untuk reaksi dan punchline. Wajah maksimal ±60% lebar frame.
- Setiap frame menampilkan wajah atau benda cerita yang sedang beraksi. Tidak boleh ada frame yang cuma kaki, badan, atau topi, wajah terpotong, zoom berlebihan, atau set kosong.
- Arahkan kamera ke wajah: berdiri ≈ y 1,55–1,6 m, duduk ≈ 1,35–1,4 m.
- Hitungan 9:16: setengah lebar yang terlihat = d · tan(hfov/2), hfov = 2·atan(tan(vfov/2)·0,5625). Di jarak 2–4 m itu cuma ±0,4–0,9 m, jadi jaga dua tokoh dalam ±0,5–0,7 m dari titik fokus.
- Semua posisi kamera harus di dalam dinding dan plafon set.
- Kilatan putih: 0–1 per video, hanya untuk sumber cahaya nyata.

Beat struktur di layar:
- Frame 0 = hook sedang terjadi, kamera sudah bergerak cepat. Beat visual kedua muncul sebelum detik 2,5. Jangan establishing shot.
- Bagian penjelasan tetap fisik: tur mekanisme, tokoh memperagakan, properti metafora, atau reka ulang di set baru. Jangan ada tokoh yang cuma berdiri bicara.
- Satu shot potongan/X-ray/mekanisme per video.
- Penutup = tontonan terbesar di video, lalu wajah reaksi atau papan ironis, lalu selesai ±0,3 detik setelah kata terakhir.

====================================================================
BAGIAN 5 — DUNIA DAN TAMPILAN
====================================================================
- Set 3D padat dan detail dengan outline tinta hitam, tekstur dilukis (bata, papan, wallpaper, kain).
- Tiap set punya: arsitektur nyata (lis, kusen, teras), tanah bertekstur dengan barang berserakan 3D, properti di tiap sudut, sesuatu yang hidup, kabut tipis dan depth of field, cahaya atau cuaca yang mendukung cerita.
- Cerah (kecerahan rata-rata ≈ 0,64). Malam = biru jenuh yang terbaca, bukan abu gelap.
- Minimal 4 keluarga warna per frame. Jangan grade satu warna atau tint oranye berat.
- Preset cahaya per mood: kunci emas + bayangan ungu untuk drama, biru bulan untuk penjelasan, panggung hangat, sel dingin, oranye api.
- 3–6 papan tulisan di dalam dunia yang membawa lelucon atau fakta.
- Setiap analogi "ini seperti..." ditampilkan dengan tokoh dan set sendiri.
- Latar belakang tetap terbaca tapi dilembutkan depth of field.

Caption:
- 1–2 kata sekaligus, font Lilita One, putih dengan outline hitam.
- Di tengah, y ≈ 1250–1350 dari 1920.
- Muncul dengan pop 88% -> 100%.
