# Kenali Perasaanmu: prototipe AR emosi

Media pengenalan emosi untuk anak 7–10 tahun. Anak scan QR di buku, karakter 3D muncul berdiri di atas kartu lewat kamera HP, lalu ada penjelasan singkat dan quiz tebak ekspresi. Semuanya jalan di browser, tanpa install aplikasi.

## Alur final

| # | Layar | Yang terjadi |
|---|-------|--------------|
| 1 | **Di buku** | Satu halaman per emosi. Kotak bergambar = QR **sekaligus** penanda AR. |
| 2 | **Scan** | Anak buka kamera bawaan HP, arahkan ke kotak, lalu **tap link** yang muncul. |
| 3 | **Siap** | Web terbuka: "Halo! Ini kartu Bahagia." Anak tap **Nyalakan kamera**, lalu **Izinkan** (sekali). |
| 4 | **Karakter muncul** | HP diarahkan lagi ke kotak yang sama. Karakter berdiri di atas kartu, panel bawah berisi *Apa itu · Ciri · Contoh · Coba ini* (bisa dibacakan 🔊). |
| 5 | **Tebak ekspresi** | 3 soal: tebak wajah dan cerita pendek. Pilihan jawabannya hanya emosi yang ada di buku. Kamera dimatikan supaya HP bisa ditaruh. |
| 6 | **Benar / hampir** | Benar: karakter ikut senang dan ada satu kalimat alasan. Salah: karakter bingung, jawaban yang benar ditunjukkan dengan alasannya. Tidak ada hukuman. |
| 7 | **Hasil** | Skor + stiker emosi. Tombol *Main lagi* atau *Emosi berikutnya*, yang menunjukkan kartu mana yang harus di-scan. |

Total tap dari buku sampai karakter muncul: **3** (link QR → Nyalakan kamera → Izinkan). Dua tap pertama memang tidak bisa dihilangkan karena aturan keamanan HP.

Jalan cadangan: kalau kamera ditolak atau kartu tidak terbaca dalam 12 detik, muncul tombol **Lihat tanpa kamera**. Karakter tampil di atas kartu 3D, dan alurnya tetap sama sampai selesai.

## Isi folder

```
index.html        aplikasi (semua layar)
cetak.html        halaman cetak kartu QR untuk buku (A4, 1 emosi per halaman)
css/style.css     tampilan
js/data.js        ← ISI MATERI & SOAL (ubah teks di sini)
js/kartu.js       gambar kotak QR / penanda AR
js/karakter.js    karakter 3D + ekspresinya
js/app.js         alur aplikasi
lib/              three.js, MindAR, qrcode-generator (sudah disertakan, tidak perlu internet)
```

## Cara online-kan (gratis)

Kamera HP **hanya jalan di alamat https://**, jadi web ini harus di-hosting. Membuka `index.html` langsung dari file tidak bisa.

**Pilihan A: GitHub Pages**
1. Buat repository baru di github.com, misalnya `emosi-ar`.
2. Upload **isi** folder ini (bukan foldernya): *Add file → Upload files*, lalu seret semua file dan folder.
3. Buka *Settings → Pages → Branch: main → / (root) → Save*.
4. Tunggu 1–2 menit. Alamatnya jadi `https://namakamu.github.io/emosi-ar/`.

**Pilihan B: Vercel / Netlify Drop**
Buka app.netlify.com/drop lalu seret folder ini ke sana. Alamat https langsung jadi.

## Cetak kartu

1. Buka `https://pabloslebeww.github.io/emosi-ar/cetak.html` (atau alamat hosting kamu). Boleh juga dibuka dari localhost — alamat QR tinggal diisi manual.
2. Di kotak **Alamat web yang dipasang di QR**, isi alamat web aplikasi. Kalau halaman cetak dibuka dari alamat https hosting, kolom ini sudah terisi otomatis. Kalau dibuka dari localhost, kolomnya memakai alamat GitHub Pages sebagai contoh — ganti dengan alamat kamu, lalu klik **Pakai & gambar QR**.
3. Klik **Cetak / simpan PDF**, pilih skala **100%**.
4. Kotaknya 12 × 12 cm (paling kecil 8 cm). Kertas doff lebih bagus daripada glossy.

Penting: QR berisi alamat web. **Kalau alamat web berubah, cetak ulang kartunya.** Gambar kotak juga jangan diedit, karena aplikasi menggambar ulang kotak yang sama persis untuk dikenali kamera.

## Ubah isi

- **Teks penjelasan & soal:** edit `js/data.js`. Isinya teks biasa.
- **Warna karakter:** `warna` di tiap emosi pada `js/data.js`.
- **Menambah emosi (misalnya Takut):**
  1. Tambah objek `takut: {...}` di `EMOSI` (salin dari yang lain).
  2. Tambah `'takut'` ke `URUTAN`.
  3. Tambah 3 soal di `SOAL.takut`.
  4. Tambah ekspresi `takut` di `WAJAH` (`js/karakter.js`) dan cara menggambar wajah 2D-nya di `gambarWajah2D` (`js/kartu.js`).
  5. Tambah motif hiasan kartunya di `gambarPenanda` (`js/kartu.js`), lalu cetak ulang kartu.

## Tips uji coba

- Uji di HP Android (Chrome) dan iPhone (Safari). Keduanya didukung.
- Pertama kali membuka kartu, HP butuh ±3–5 detik untuk "mempelajari" kartunya. Prosesnya berjalan sambil anak membaca layar Siap. Setelah itu hasilnya disimpan, jadi pembukaan berikutnya langsung.
- Pencahayaan terang dan kartu tidak tertekuk bikin karakter lebih cepat muncul.
- Buat presentasi di laptop: buka `index.html` tanpa `?e=`, lalu pilih emosi di beranda → **Lihat tanpa kamera**.

## Catatan teknis

- AR: [MindAR](https://github.com/hiukim/mind-ar-js) (image tracking) + [three.js](https://threejs.org). Karakter dibuat dari kode, jadi tidak perlu file model 3D.
- File penanda AR (`.mind`) **tidak perlu dibuat manual**. HP membuatnya sendiri dari gambar kotak yang sama dengan yang dicetak, lalu menyimpannya.
- Karakter sengaja dibuat selalu tegak di layar, dengan kaki menempel di tengah kartu. Cara ini lebih stabil daripada ikut kemiringan kartu, yang kadang salah dibaca kamera.
- Stiker disimpan di browser HP masing-masing (localStorage).
- Lisensi pustaka: three.js (MIT), MindAR (MIT), qrcode-generator (MIT).
