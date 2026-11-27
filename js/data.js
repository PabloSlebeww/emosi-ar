// =====================================================
//  ISI MATERI — ubah teks di sini kalau mau ganti isi.
//  Mau tambah emosi? Tambahkan satu objek baru di EMOSI
//  (lihat README bagian "Menambah emosi").
// =====================================================

export const EMOSI = {
  bahagia: {
    id: 'bahagia',
    nama: 'Bahagia',
    jenis: 'emosi menyenangkan',
    ringkas: 'Hati terasa ringan',
    warna: '#F4C244',      // warna badan karakter & stiker
    warnaGelap: '#B7861A',
    warnaMuda: '#FFF1BF',  // latar kartu & panel
    apaItu: 'Perasaan senang karena ada hal baik yang terjadi.',
    ciri: 'Tersenyum lebar, mata berbinar, badan terasa ringan.',
    contoh: 'Dapat hadiah, dipuji ibu, main bareng teman.',
    cobaIni: 'Bagikan rasa senangmu ke orang lain, misalnya bilang terima kasih.',
    kalimatBuku: ['Kalau kamu senang,', 'wajahmu jadi seperti ini.'],
  },
  sedih: {
    id: 'sedih',
    nama: 'Sedih',
    jenis: 'emosi tidak nyaman',
    ringkas: 'Hati terasa berat',
    warna: '#7FA8D9',
    warnaGelap: '#3F6EA8',
    warnaMuda: '#E3F2FF',
    apaItu: 'Perasaan kecewa atau kehilangan karena ada hal yang tidak kita inginkan.',
    ciri: 'Mulut melengkung ke bawah, mata sayu, kadang menangis.',
    contoh: 'Mainan rusak, pisah dengan teman, hewan peliharaan sakit.',
    cobaIni: 'Ceritakan ke orang yang kamu percaya. Menangis juga boleh.',
    kalimatBuku: ['Kalau kamu sedih,', 'wajahmu jadi seperti ini.'],
  },
  marah: {
    id: 'marah',
    nama: 'Marah',
    jenis: 'emosi tidak nyaman',
    ringkas: 'Hati terasa panas',
    warna: '#EE7B5F',
    warnaGelap: '#B8432A',
    warnaMuda: '#FFE4DB',
    apaItu: 'Perasaan kesal saat sesuatu terasa tidak adil atau mengganggu.',
    ciri: 'Alis menekuk, wajah memerah, tangan mengepal, suara jadi keras.',
    contoh: 'Mainan direbut, diejek teman, omongan dipotong.',
    cobaIni: 'Tarik napas pelan 3 kali, lalu bilang apa yang bikin kamu marah.',
    kalimatBuku: ['Kalau kamu marah,', 'wajahmu jadi seperti ini.'],
  },
};

// Urutan emosi di buku (dipakai untuk "1 dari 3", stiker, dan "emosi berikutnya").
export const URUTAN = ['bahagia', 'sedih', 'marah'];

// -----------------------------------------------------
//  SOAL QUIZ — 3 soal per emosi.
//  tipe 'wajah'  : karakter memperlihatkan ekspresi `wajah`.
//  tipe 'cerita' : karakter berpikir, anak membaca cerita pendek.
//  Pilihan jawaban selalu dari emosi yang ada di URUTAN.
// -----------------------------------------------------
export const SOAL = {
  bahagia: [
    { tipe: 'wajah', wajah: 'bahagia', tanya: 'Ekspresi ini apa?', jawaban: 'bahagia',
      alasan: 'Senyum lebar dan mata berbinar itu tanda bahagia.' },
    { tipe: 'cerita', tanya: 'Raka dapat nilai bagus dan dipuji Bu Guru. Raka merasa…', jawaban: 'bahagia',
      alasan: 'Dipuji karena sudah berusaha bikin hati senang.' },
    { tipe: 'wajah', wajah: 'sedih', tanya: 'Kalau wajahnya begini, dia sedang…', jawaban: 'sedih',
      alasan: 'Mulut melengkung ke bawah dan ada air mata, itu tanda sedih.' },
  ],
  sedih: [
    { tipe: 'wajah', wajah: 'sedih', tanya: 'Ekspresi ini apa?', jawaban: 'sedih',
      alasan: 'Mulut melengkung ke bawah, mata sayu, dan air mata itu tanda sedih.' },
    { tipe: 'cerita', tanya: 'Kucing kesayangan Sinta hilang. Sinta merasa…', jawaban: 'sedih',
      alasan: 'Kehilangan sesuatu yang kita sayangi bikin sedih.' },
    { tipe: 'cerita', tanya: 'Hari ini Bima ulang tahun dan teman-temannya datang. Bima merasa…', jawaban: 'bahagia',
      alasan: 'Dirayakan bersama teman itu hal baik, jadi Bima bahagia.' },
  ],
  marah: [
    { tipe: 'wajah', wajah: 'marah', tanya: 'Ekspresi ini apa?', jawaban: 'marah',
      alasan: 'Alis menekuk ke bawah dan wajah memerah itu tanda marah.' },
    { tipe: 'cerita', tanya: 'Mainan Doni direbut adiknya tanpa izin. Doni merasa…', jawaban: 'marah',
      alasan: 'Diperlakukan tidak adil bisa bikin marah. Boleh marah, asal tidak memukul.' },
    { tipe: 'wajah', wajah: 'sedih', tanya: 'Wajah seperti ini sedang…', jawaban: 'sedih',
      alasan: 'Alisnya tidak menekuk, tapi mulutnya turun dan ada air mata. Itu sedih, bukan marah.' },
  ],
};
