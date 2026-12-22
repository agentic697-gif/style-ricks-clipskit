# EP21 - peta baris ke gambar (25 baris, 25 shot)

Aturan yang berlaku:
- Maksimal lima kartu. Tidak ada kartu dua kali berurutan, dan setiap kartu diapit orang atau benda. Dipakai 3 kartu: baris 12, 14, 16.
- Sari maksimal sepuluh shot, tidak dua kali berurutan dan tidak dua kali dengan ukuran sama. Dipakai 3 shot: 11, 15, 22.
- Tidak ada frame kosong: setiap gambar harus membuktikan kalimat di atasnya.
- Tidak ada badan, wajah, atau benda penting yang tertutup pita caption.
- Set: KAMAR (baru), KAMAR MANDI (baru, kecil), KLINIK (sudah ada), WARUNG (sudah ada), KARTU (3).
- Tanpa merek, tanpa logo. Jam, timbangan, HP, bantal tanpa tulisan.

## Aturan pembuka
1. Frame nol adalah kamar dengan kedalaman: kasur di kiri, bapak telentang mulut terbuka, istri di kanan duduk memegang bantal, meja samping dengan jam weker, kipas, gelas air, tirai, pintu di belakang. Bukan close-up wajah.
2. Caption frame nol adalah pertanyaan (baris 1).
3. Bantal harus kelihatan di frame nol: itu bendanya.
4. Ep20 buka di jalan, jadi ep21 buka di dalam kamar.

## Cara menunjukkan napas yang berhenti (masalah craft utama)
Napas yang berhenti tidak ada gambarnya. Jadi setiap kali napas berhenti, frame harus punya penanda waktu yang kelihatan. Tiga cara dipakai bergantian, tidak boleh ada shot sunyi tanpa penanda:
- **Tangan istri menghitung** (shot 5): tangannya di atas dada suami, jari membuka satu per satu, berhenti di tiga.
- **Jam weker** (shot 7): close jam, jarum detik jalan, dengkur tidak ada. Ini yang memberi tahu penonton bahwa diamnya lama.
- **Dada yang tidak naik** (shot 6): selimut diam di dada, jam weker di latar belakang tetap kelihatan.
Aturan tambahan: setelah tiga shot sunyi, dengkur harus kembali dengan megap (shot 10), supaya penonton tahu siklusnya berulang, bukan berhenti sekali.

| # | set | ukuran | isi frame | catatan |
|---|-----|--------|-----------|---------|
| 1 | KAMAR | wide | bapak telentang mulut terbuka, istri duduk memegang bantal, jam, kipas, gelas | caption pertanyaan, bantal kelihatan |
| 2 | KAMAR | close | mulut terbuka dan dagu, selimut naik turun pelan | dengkur cuma suara |
| 3 | KAMAR | medium | istri di sofa memeluk bantal, wajah kesal ke arah kasur | komedi, yang repot tetangga |
| 4 | KAMAR | wide | kamar malam, dengkur berhenti, jam di meja samping masuk frame | awal pembalikan |
| 5 | KAMAR | close | tangan istri di atas dada suami, jari menghitung | penanda waktu 1 |
| 6 | KAMAR | close | selimut diam di dada, jam weker di latar | penanda waktu 2 |
| 7 | KAMAR | close | jam weker, jarum detik jalan, tidak ada suara | penanda waktu 3 |
| 8 | KAMAR | medium | istri menunggu di tepi kasur, tangan masih di dada suami | yang menunggu napas |
| 9 | KAMAR | wide | bapak telentang, selimut tidak bergerak, kamar gelap | satu malam ratusan kali |
| 10 | KAMAR | close | wajah bapak, mulut terbuka, lalu megap dan tersedak | siklus berulang |
| 11 | KLINIK | medium close | Sari, bicara ke kamera, tangan menunjuk dada sendiri | jantung dan pembuluh darah |
| 12 | KARTU A | kartu | 34 persen pria, 17 persen wanita paruh baya, AHA 2021 | angka apa adanya |
| 13 | KAMAR | medium | pagi, istri di sofa, jam 5.40, bapak masih dengkur di latar | yang di sebelah tahu duluan |
| 14 | KARTU B | kartu | 936 juta orang dewasa 30-69 tahun, Lancet 2019 | angka apa adanya |
| 15 | KLINIK | medium | Sari dengan lembar kertas di tangan | belum pernah diperiksa |
| 16 | KARTU C | kartu | tiga tanda, angka 1 2 3 besar | bukan kartu angka |
| 17 | KAMAR | close | bapak tersedak dan megap di kasur | tanda 1 |
| 18 | WARUNG | medium | bapak siang hari, kepala terkulai, kopi di depan, orang lain lewat | tanda 2, ngantuk berat |
| 19 | KAMAR | close | bapak bangun duduk di tepi kasur, memegang kepala, jam di latar | tanda 3 |
| 20 | KAMAR | medium | bapak tidur miring, dua bantal bertumpuk | tidur miring |
| 21 | KAMAR MANDI | close | timbangan di lantai keramik, kaki bapak di atasnya | berat badan |
| 22 | KLINIK | medium close | Sari memegang alat kecil di jari (oksimeter), bukan wajah saja | diukur, bukan ditebak |
| 23 | KAMAR | medium | istri merekam dengkur suami pakai HP di malam hari | bukan diagnosis dari video |
| 24 | KAMAR | wide | pagi, bapak dan istri siap keluar, jaket dan kunci di meja | periksa ke dokter |
| 25 | KAMAR | close | bantal di kasur, jam weker, kasur kosong | tagline, memanggil frame nol |

Yang belum dibangun: set KAMAR (kasur, bantal, selimut, meja samping, jam weker, kipas, gelas, tirai, pintu, sofa), set KAMAR MANDI (keramik, timbangan), 3 kartu, dan 25 stage di scene-dengkur21.js.

Sumber:
- American Heart Association 2021, Obstructive Sleep Apnea and Cardiovascular Disease (34 persen pria, 17 persen wanita paruh baya; 40-80 persen pada penderita hipertensi, gagal jantung, stroke) https://www.ahajournals.org/doi/full/10.1161/CIR.0000000000000988
- Lancet Respiratory Medicine 2019, global prevalence of obstructive sleep apnoea (936 juta dewasa 30-69 tahun) https://www.thelancet.com/journals/lanres/article/PIIS2213-2600(19)30198-5/
- NHLBI, Sleep Apnea (napas berhenti dan mulai lagi berkali-kali saat tidur; mendengkur dan tersedak sebagai tanda) https://www.nhlbi.nih.gov/health/sleep-apnea
