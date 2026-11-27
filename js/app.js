// =====================================================
//  ALUR APLIKASI
//  beranda → siap → kamera AR (atau tanpa kamera)
//  → penjelasan → quiz → hasil + stiker → emosi berikutnya
// =====================================================
import * as THREE from 'three';
import { EMOSI, URUTAN, SOAL } from './data.js';
import { kanvasPenanda, gambarWajah2D, isiQR } from './kartu.js';
import { Karakter, pasangCahaya } from './karakter.js';

const $ = (s) => document.querySelector(s);
const AKAR = document.documentElement;
const WARNA_QUIZ = '#F4C244';
const JUMLAH_SOAL = 3;

// aksen halaman mengikuti emosi yang sedang dibuka
function pakaiAksen(id) {
  const e = EMOSI[id];
  if (!e) {
    AKAR.style.removeProperty('--aksen');
    AKAR.style.removeProperty('--aksen-gelap');
    AKAR.style.removeProperty('--aksen-muda');
    return;
  }
  AKAR.style.setProperty('--aksen', e.warna);
  AKAR.style.setProperty('--aksen-gelap', e.warnaGelap);
  AKAR.style.setProperty('--aksen-muda', e.warnaMuda);
}

// ---------------- status ----------------
const S = {
  emosi: null,
  mode: null,            // 'ar' | 'tanpa'
  mindar: null,
  urlTarget: null,
  janjiTarget: null,
  sudahKetemu: false,
  quiz: null,
};

// ---------------- simpan stiker ----------------
function ambilStiker() {
  try { return JSON.parse(localStorage.getItem('emosi-ar-stiker') || '[]'); } catch { return []; }
}
function simpanStiker(id) {
  const s = ambilStiker();
  if (!s.includes(id)) s.push(id);
  try { localStorage.setItem('emosi-ar-stiker', JSON.stringify(s)); } catch {}
}

// ---------------- simpan penanda yang sudah diolah (biar kedua kali cepat) ----------------
function bukaDB() {
  return new Promise((ok, gagal) => {
    try {
      const r = indexedDB.open('emosi-ar', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('penanda');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => gagal(r.error);
    } catch (e) { gagal(e); }
  });
}
async function dbAmbil(k) {
  try {
    const db = await bukaDB();
    return await new Promise((ok) => {
      const q = db.transaction('penanda').objectStore('penanda').get(k);
      q.onsuccess = () => ok(q.result || null);
      q.onerror = () => ok(null);
    });
  } catch { return null; }
}
async function dbSimpan(k, v) {
  try {
    const db = await bukaDB();
    db.transaction('penanda', 'readwrite').objectStore('penanda').put(v, k);
  } catch {}
}

function gantiAlamat(u) { try { history.replaceState(null, '', u); } catch {} }

// ---------------- pindah layar ----------------
let layarAktif = null;
function ke(nama) {
  document.querySelectorAll('.layar').forEach((l) => l.classList.remove('aktif'));
  $('#layar-' + nama).classList.add('aktif');
  layarAktif = nama;
  if (nama !== 'kamera' && nama !== 'quiz') panggung.lepas();
}
document.querySelectorAll('[data-ke]').forEach((b) => b.addEventListener('click', () => {
  const t = b.dataset.ke;
  if (t === 'beranda') tampilBeranda(); else ke(t);
}));

// ---------------- gambar kecil ----------------
function kanvasWajah(id, px = 112, warna) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  c.setAttribute('aria-hidden', 'true');
  gambarWajah2D(c.getContext('2d'), px / 2, px / 2, px * 0.42, id, warna);
  return c;
}
function isiBarisStiker(el, idBaru) {
  const punya = ambilStiker();
  el.innerHTML = '';
  URUTAN.forEach((id) => {
    const d = document.createElement('div');
    d.className = 'stiker' + (punya.includes(id) ? '' : ' kosong') + (id === idBaru ? ' baru' : '');
    d.title = EMOSI[id].nama;
    if (punya.includes(id)) d.appendChild(kanvasWajah(id));
    el.appendChild(d);
  });
}

// =====================================================
//  PANGGUNG 3D (tanpa kamera & quiz) — satu renderer dipakai bergantian
// =====================================================
class Panggung {
  constructor() {
    this.renderer = null;
    this.jam = new THREE.Clock();
    this.karakter = null;
    this.mode = null;
  }
  _siapkan() {
    if (this.renderer) return;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    pasangCahaya(this.scene);
    this.kamera = new THREE.PerspectiveCamera(35, 1, 0.05, 50);
    this.karakter = new Karakter();
    this.scene.add(this.karakter.grup);
    // kartu di lantai (mode tanpa kamera)
    this.kartu = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 1.5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
    this.kartu.position.y = -0.011;
    this.scene.add(this.kartu);
    window.addEventListener('resize', () => this.ukur());
  }
  pasang(wadah, mode, id) {
    this._siapkan();
    this.mode = mode;
    wadah.appendChild(this.renderer.domElement);
    if (mode === 'tanpa') {
      const tex = new THREE.CanvasTexture(kanvasPenanda(id, 1024));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      this.kartu.material.map?.dispose();
      this.kartu.material.map = tex;
      this.kartu.material.needsUpdate = true;
      this.kartu.visible = true;
      this.karakter.grup.scale.setScalar(1);
    } else {
      this.kartu.visible = false;
    }
    this.ukur();
    this.jam.getDelta();
    this.renderer.setAnimationLoop(() => this.gambar());
  }
  lepas() {
    if (!this.renderer) return;
    this.renderer.setAnimationLoop(null);
    this.renderer.domElement.remove();
  }
  ukur() {
    if (!this.renderer || !this.renderer.domElement.parentElement) return;
    const w = this.renderer.domElement.parentElement.clientWidth, h = this.renderer.domElement.parentElement.clientHeight;
    this.renderer.setSize(w, h, false);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
  }
  gambar() {
    const dt = Math.min(0.05, this.jam.getDelta());
    const t = this.jam.elapsedTime;
    this.karakter.update(dt);
    const sempit = this.kamera.aspect < 1;
    const el = this.renderer.domElement, w = el.width, h = el.height;
    if (this.mode === 'tanpa') {
      // panggung sendiri di atas panel: karakter + kartu penanda kelihatan utuh
      this.kamera.clearViewOffset();
      const a = Math.sin(t * 0.32) * 0.42;
      const jarak = sempit ? 4.9 : 4.5;
      this.kamera.position.set(Math.sin(a) * jarak, jarak * 0.42, Math.cos(a) * jarak);
      this.kamera.lookAt(0, 0.52, 0);
    } else {
      // quiz: karakter di antara kartu soal dan tombol jawaban
      this.kamera.setViewOffset(w, h, 0, h * 0.03, w, h);
      const jarak = sempit ? 5.4 : 4.2;
      this.kamera.position.set(0, 0.78, jarak);
      this.kamera.lookAt(0, 0.56, 0);
    }
    this.renderer.render(this.scene, this.kamera);
  }
}
const panggung = new Panggung();

// =====================================================
//  0. BERANDA
// =====================================================
function tampilBeranda() {
  matikanAR();
  gantiAlamat(location.pathname);
  S.emosi = null;
  pakaiAksen(null);
  gambarHero();
  const punya = ambilStiker();
  const daftar = $('#daftar-emosi');
  daftar.innerHTML = '';
  URUTAN.forEach((id) => {
    const e = EMOSI[id];
    const b = document.createElement('button');
    b.className = 'kartu-emosi';
    b.style.setProperty('--aksen', e.warna);
    b.style.setProperty('--aksen-gelap', e.warnaGelap);
    b.style.setProperty('--aksen-muda', e.warnaMuda);
    const wajah = document.createElement('span');
    wajah.className = 'wajah-kartu';
    wajah.appendChild(kanvasWajah(id));
    b.appendChild(wajah);
    const teks = document.createElement('div');
    teks.className = 'teks-kartu';
    teks.innerHTML = `<b>${e.nama}</b><small>${e.ringkas || e.jenis}</small>`;
    b.appendChild(teks);
    const akhir = document.createElement('span');
    if (punya.includes(id)) { akhir.className = 'centang'; akhir.textContent = 'stiker ✓'; }
    else { akhir.className = 'panah'; akhir.textContent = '→'; }
    b.appendChild(akhir);
    b.addEventListener('click', () => mulaiEmosi(id));
    daftar.appendChild(b);
  });
  isiBarisStiker($('#stiker-beranda'));
  perbaruiAlbum(punya);
  ke('beranda');
}

function gambarHero() {
  [['#hero-bahagia', 'bahagia', 220], ['#hero-sedih', 'sedih', 160], ['#hero-marah', 'marah', 160]]
    .forEach(([sel, id, px]) => {
      const el = $(sel);
      if (!el || el.firstChild) return;
      el.appendChild(kanvasWajah(id, px));
    });
}

function perbaruiAlbum(punya) {
  const jumlah = punya.length;
  const total = URUTAN.length;
  $('#album-hitung').textContent = `${jumlah} / ${total}`;
  const pesan = jumlah === 0
    ? 'Stiker pertamamu masih menunggu. Ayo cari!'
    : jumlah >= total
      ? 'Semua stiker lengkap! Kamu hebat.'
      : `Terus kumpulkan, tinggal ${total - jumlah} stiker lagi!`;
  $('#album-pesan').textContent = pesan;
}

// =====================================================
//  1. SIAP — dibuka dari QR (?e=bahagia)
// =====================================================
function mulaiEmosi(id) {
  matikanAR();
  S.emosi = id;
  S.sudahKetemu = false;
  S.urlTarget = null;
  S.janjiTarget = null;
  pakaiAksen(id);
  gantiAlamat(location.pathname + '?e=' + id);
  const e = EMOSI[id];
  const c = $('#wajah-siap');
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  gambarWajah2D(g, 160, 160, 128, id);
  $('#siap-label').textContent = 'Kartu ' + (URUTAN.indexOf(id) + 1) + ' dari ' + URUTAN.length;
  $('#siap-judul').textContent = 'Halo! Ini kartu ' + e.nama + '.';
  $('#status-siap').textContent = '';
  ke('siap');
  // mulai olah penanda dari sekarang, sambil anak membaca
  siapkanTarget(id);
}

function siapkanTarget(id) {
  if (S.janjiTarget) return S.janjiTarget;
  const tulisProgres = (p) => {
    const persen = Math.round(p);
    $('#status-siap').textContent = persen < 100 ? `Menyiapkan penanda kartu… ${persen}%` : 'Siap!';
    $('#bilah-siap i').style.width = persen + '%';
  };
  S.janjiTarget = (async () => {
    const kunci = 'v1|' + isiQR(id);
    let data = await dbAmbil(kunci);
    if (!data) {
      tulisProgres(0);
      const { Compiler } = await import('../lib/mindar/mindar-image.prod.js');
      const compiler = new Compiler();
      await compiler.compileImageTargets([kanvasPenanda(id, 800)], tulisProgres);
      data = compiler.exportData();
      dbSimpan(kunci, data);
    }
    tulisProgres(100);
    S.urlTarget = URL.createObjectURL(new Blob([data]));
    return S.urlTarget;
  })();
  S.janjiTarget.catch((err) => {
    console.error(err);
    $('#status-siap').textContent = 'Penanda gagal disiapkan. Coba muat ulang halaman.';
    S.janjiTarget = null;
  });
  return S.janjiTarget;
}

$('#btn-kamera').addEventListener('click', () => mulaiKamera());
$('#btn-tanpa-kamera').addEventListener('click', () => mulaiTanpaKamera());

// =====================================================
//  2–3. KAMERA AR
// =====================================================
function siapkanLayarKamera() {
  const id = S.emosi;
  $('#layar-kamera').classList.remove('tanpa-kamera');
  $('#panel-info').hidden = true;
  $('#panel-info').classList.remove('lipat');
  $('#btn-lipat').setAttribute('aria-expanded', 'true');
  $('#isi-info').setAttribute('aria-hidden', 'false');
  $('#galat-kamera').hidden = true;
  $('#btn-panduan-tanpa').hidden = true;
  const pk = $('#panduan-kartu');
  const g = pk.getContext('2d');
  g.clearRect(0, 0, pk.width, pk.height);
  g.drawImage(kanvasPenanda(id, 240), 0, 0);
  isiPanel(id);
  ke('kamera');
}

async function mulaiKamera() {
  const id = S.emosi;
  panggung.lepas();
  S.mode = 'ar';
  S.sudahKetemu = false;
  siapkanLayarKamera();
  $('#panduan').hidden = false;
  setChip('menyiapkan…');
  $('#panduan-judul').textContent = 'Menyiapkan kamera…';
  $('#panduan-teks').textContent = 'Sebentar ya, penanda kartunya sedang disiapkan.';
  $('#bilah-siap').hidden = false;

  let url;
  try {
    url = await siapkanTarget(id);
  } catch {
    tampilGalat('Penanda kartu gagal disiapkan. Muat ulang halaman, lalu coba lagi.');
    return;
  }
  if (layarAktif !== 'kamera' || S.mode !== 'ar') return;

  try {
    const { MindARThree } = await import('../lib/mindar/mindar-image-three.prod.js');
    const wadah = $('#wadah-ar');
    wadah.innerHTML = '';
    const mindar = new MindARThree({
      container: wadah, imageTargetSrc: url, maxTrack: 1,
      uiLoading: 'no', uiScanning: 'no', uiError: 'no',
      filterMinCF: 0.0001, filterBeta: 0.001,      // lebih halus, tidak goyang
      warmupTolerance: 3, missTolerance: 8,
    });
    S.mindar = mindar;
    const { renderer, scene, camera } = mindar;
    pasangCahaya(scene);
    const anchor = mindar.addAnchor(0);
    const karakter = new Karakter(EMOSI[id].warna);
    karakter.setEkspresi(id);
    // Karakter selalu berdiri tegak di layar, kakinya di tengah kartu.
    // (Lebih stabil daripada ikut kemiringan kartu, yang kadang salah tebak.)
    const akar = new THREE.Group();
    akar.visible = false;
    akar.add(karakter.grup);
    karakter.bayangan.visible = false;
    scene.add(akar);
    // bayangan menempel di permukaan kartu
    const bayanganKartu = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), karakter.bayangan.material);
    bayanganKartu.position.z = 0.002;
    anchor.group.add(bayanganKartu);
    const posKartu = new THREE.Vector3(), skalaKartu = new THREE.Vector3(), rotKartu = new THREE.Quaternion();
    const ikutKartu = () => {
      akar.visible = anchor.group.visible;
      if (!akar.visible) return;
      anchor.group.updateWorldMatrix(true, false);
      anchor.group.matrixWorld.decompose(posKartu, rotKartu, skalaKartu);
      akar.position.copy(posKartu);
      akar.scale.setScalar(skalaKartu.x * 0.32);
      // hadapkan wajah ke HP
      akar.rotation.set(0, Math.atan2(-posKartu.x, -posKartu.z), 0);
    };
    anchor.onTargetFound = () => {
      setChip('kartu terkunci', 'kunci');
      $('#panduan').hidden = true;
      if (!S.sudahKetemu) {
        S.sudahKetemu = true;
        karakter.muncul();
        $('#panel-info').hidden = false;
        getar(30);
      }
    };
    anchor.onTargetLost = () => {
      setChip('kartu hilang · arahkan lagi', 'hilang');
    };

    $('#panduan-judul').textContent = 'Minta izin kamera…';
    $('#panduan-teks').textContent = 'Tekan "Izinkan" kalau browser bertanya.';
    await mindar.start();
    if (S.mindar !== mindar) { try { mindar.stop(); } catch {} return; }

    $('#bilah-siap').hidden = true;
    $('#panduan-judul').textContent = 'Arahkan ke kartu tadi';
    $('#panduan-teks').textContent = 'Begitu kartunya dikenali, karakternya langsung muncul.';
    setChip('mencari kartu…');
    const jam = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      karakter.update(Math.min(0.05, jam.getDelta()));
      ikutKartu();
      renderer.render(scene, camera);
    });
    // kalau 12 detik belum ketemu, tawarkan jalan lain
    setTimeout(() => { if (S.mindar === mindar && !S.sudahKetemu) $('#btn-panduan-tanpa').hidden = false; }, 12000);
  } catch (err) {
    console.error(err);
    matikanAR();
    const aman = window.isSecureContext;
    tampilGalat(aman
      ? 'Izinkan kamera di browser (ikon gembok di samping alamat web), lalu coba lagi.'
      : 'Kamera hanya bisa dipakai kalau alamat web diawali https://. Buka lewat alamat hosting-nya.');
  }
}

function matikanAR() {
  const m = S.mindar;
  S.mindar = null;
  if (!m) return;
  try { m.renderer.setAnimationLoop(null); } catch {}
  try { m.stop(); } catch {}
  try { m.renderer.dispose(); } catch {}
  $('#wadah-ar').innerHTML = '';
}

function tampilGalat(teks) {
  $('#panduan').hidden = true;
  $('#galat-teks').textContent = teks;
  $('#galat-kamera').hidden = false;
  setChip('kamera mati', 'hilang');
}
$('#btn-coba-lagi').addEventListener('click', () => mulaiKamera());
$('#btn-galat-tanpa').addEventListener('click', () => mulaiTanpaKamera());
$('#btn-panduan-tanpa').addEventListener('click', () => mulaiTanpaKamera());
$('#btn-tutup-kamera').addEventListener('click', () => { matikanAR(); berhentiBaca(); mulaiEmosi(S.emosi); });

function setChip(teks, kelas = '') {
  const c = $('#chip-status');
  c.textContent = teks;
  c.className = 'chip ' + kelas;
}
function getar(ms) { try { navigator.vibrate?.(ms); } catch {} }

// ---------------- mode tanpa kamera ----------------
function mulaiTanpaKamera() {
  matikanAR();
  const id = S.emosi;
  S.mode = 'tanpa';
  siapkanLayarKamera();
  $('#layar-kamera').classList.add('tanpa-kamera');
  $('#panduan').hidden = true;
  setChip('tanpa kamera');
  panggung.pasang($('#wadah-3d'), 'tanpa', id);
  panggung.karakter.setWarna(EMOSI[id].warna);
  panggung.karakter.setEkspresi(id);
  panggung.karakter.muncul();
  setTimeout(() => { if (layarAktif === 'kamera') $('#panel-info').hidden = false; }, 450);
}

// ---------------- panel penjelasan ----------------
function isiPanel(id) {
  const e = EMOSI[id];
  $('#info-nama').textContent = e.nama;
  $('#info-sub').textContent = `${e.jenis} · ${URUTAN.indexOf(id) + 1} dari ${URUTAN.length}`;
  $('#info-apa').textContent = e.apaItu;
  $('#info-ciri').textContent = e.ciri;
  $('#info-contoh').textContent = e.contoh;
  $('#info-coba').textContent = e.cobaIni;
  const c = $('#info-wajah');
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  gambarWajah2D(g, 60, 60, 46, id);
  $('#btn-bacakan').setAttribute('aria-label', `Bacakan penjelasan ${e.nama}`);
}
$('#btn-lipat').addEventListener('click', () => {
  const panel = $('#panel-info');
  const lipat = panel.classList.toggle('lipat');
  $('#btn-lipat').setAttribute('aria-expanded', String(!lipat));
  $('#isi-info').setAttribute('aria-hidden', String(lipat));
});

function bacakan(teks) {
  const tombol = $('#btn-bacakan');
  const selesai = () => {
    tombol.classList.remove('sedang-bicara');
    tombol.setAttribute('aria-pressed', 'false');
  };
  try {
    const ss = window.speechSynthesis;
    if (!ss) return;
    ss.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = 'id-ID';
    u.rate = 0.92;
    const suara = ss.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
    if (suara) u.voice = suara;
    u.onend = selesai;
    u.onerror = selesai;
    tombol.classList.add('sedang-bicara');
    tombol.setAttribute('aria-pressed', 'true');
    ss.speak(u);
  } catch { selesai(); }
}
function berhentiBaca() {
  try { window.speechSynthesis?.cancel(); } catch {}
  const tombol = $('#btn-bacakan');
  tombol.classList.remove('sedang-bicara');
  tombol.setAttribute('aria-pressed', 'false');
}
$('#btn-bacakan').addEventListener('click', () => {
  const e = EMOSI[S.emosi];
  bacakan(`${e.nama}. Apa itu? ${e.apaItu} Cirinya: ${e.ciri} Contohnya: ${e.contoh} Coba ini: ${e.cobaIni}`);
});

$('#btn-main').addEventListener('click', () => { berhentiBaca(); mulaiQuiz(); });

// =====================================================
//  4–5. QUIZ
// =====================================================
function acak(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function mulaiQuiz() {
  matikanAR();
  S.quiz = { soal: SOAL[S.emosi].slice(0, JUMLAH_SOAL), ke: 0, skor: 0 };
  ke('quiz');
  panggung.pasang($('#wadah-quiz'), 'quiz');
  panggung.karakter.setWarna(WARNA_QUIZ);
  panggung.karakter.muncul();
  $('#skor').textContent = `0 / ${S.quiz.soal.length}`;
  tampilSoal();
}

function tampilSoal() {
  const q = S.quiz, s = q.soal[q.ke];
  $('#soal-teks').textContent = s.tanya;
  $('#soal-ke').textContent = `soal ${q.ke + 1} dari ${q.soal.length}`;
  $('.kartu-soal').classList.toggle('cerita', s.tipe === 'cerita');
  $('#umpan').hidden = true;
  $('#kilau').hidden = true;
  const k = panggung.karakter;
  k.setEkspresi(s.tipe === 'wajah' ? s.wajah : 'netral');
  const wadah = $('#pilihan');
  wadah.innerHTML = '';
  wadah.classList.remove('sudah');
  acak(URUTAN).forEach((id) => {
    const b = document.createElement('button');
    b.textContent = EMOSI[id].nama;
    b.dataset.id = id;
    b.addEventListener('click', () => jawab(id));
    wadah.appendChild(b);
  });
}

function jawab(id) {
  const q = S.quiz, s = q.soal[q.ke];
  const benar = id === s.jawaban;
  document.querySelectorAll('#pilihan button').forEach((b) => {
    b.disabled = true;
    if (b.dataset.id === s.jawaban) b.classList.add('benar');
    else if (b.dataset.id === id) b.classList.add('salah');
  });
  $('#pilihan').classList.add('sudah');
  const umpan = $('#umpan');
  umpan.className = 'umpan ' + (benar ? 'benar' : 'salah');
  if (benar) {
    q.skor++;
    const sk = $('#skor');
    sk.textContent = `${q.skor} / ${q.soal.length}`;
    sk.classList.remove('naik'); void sk.offsetWidth; sk.classList.add('naik');
    $('#umpan-teks').innerHTML = `<b>Pas!</b> ${s.alasan}`;
    panggung.karakter.setEkspresi('senang');
    $('#kilau').hidden = false;
    getar(25);
  } else {
    $('#umpan-teks').innerHTML = `<b>Hampir!</b> Jawabannya <b>${EMOSI[s.jawaban].nama}</b>. ${s.alasan}`;
    panggung.karakter.setEkspresi('bingung');
  }
  $('#btn-lanjut-soal').textContent = q.ke + 1 < q.soal.length ? 'Soal berikutnya' : 'Lihat hasil';
  umpan.hidden = false;
}

$('#btn-lanjut-soal').addEventListener('click', () => {
  const q = S.quiz;
  q.ke++;
  if (q.ke < q.soal.length) tampilSoal(); else tampilHasil();
});
$('#btn-tutup-quiz').addEventListener('click', () => mulaiEmosi(S.emosi));

// =====================================================
//  6. HASIL
// =====================================================
function tampilHasil() {
  const q = S.quiz, id = S.emosi, e = EMOSI[id];
  const sudahPunya = ambilStiker().includes(id);
  simpanStiker(id);
  const punya = ambilStiker();
  $('#hasil-angka').textContent = q.skor;
  $('.skor-besar small').textContent = '/ ' + q.soal.length;
  const pesan = q.skor === q.soal.length
    ? `Semua pas! Kamu sudah kenal emosi ${e.nama.toLowerCase()}.`
    : q.skor >= q.soal.length - 1
      ? 'Hebat, hampir semua pas!'
      : 'Tidak apa-apa. Ayo coba lagi pelan-pelan.';
  $('#hasil-teks').textContent = pesan;
  const semua = URUTAN.every((x) => punya.includes(x));
  $('#hasil-stiker').textContent = semua
    ? `Stiker lengkap! Kamu sudah kenal ${URUTAN.length} emosi.`
    : sudahPunya ? `Stiker ${e.nama} sudah kamu punya.` : `Kamu dapat stiker ${e.nama}!`;
  isiBarisStiker($('#stiker-hasil'), sudahPunya ? null : id);
  $('#hasil-album').textContent = `Album stiker: ${punya.length} dari ${URUTAN.length}`;
  document.querySelectorAll('#album-bilah i').forEach((el, i) => {
    el.classList.toggle('isi', punya.includes(URUTAN[i]));
  });
  $('#btn-berikutnya').textContent = semua ? 'Kembali ke awal' : 'Emosi berikutnya';
  ke('hasil');
}
$('#btn-main-lagi').addEventListener('click', () => mulaiQuiz());
$('#btn-berikutnya').addEventListener('click', () => {
  const punya = ambilStiker();
  const sisa = URUTAN.filter((x) => !punya.includes(x));
  if (!sisa.length) { tampilBeranda(); return; }
  // emosi berikutnya = yang belum punya stiker, mulai dari urutan setelah emosi sekarang
  const mulai = URUTAN.indexOf(S.emosi);
  const urut = URUTAN.slice(mulai + 1).concat(URUTAN.slice(0, mulai + 1));
  const next = urut.find((x) => sisa.includes(x));
  tampilLanjut(next);
});

// =====================================================
//  7. LANJUT KE KARTU BERIKUTNYA
// =====================================================
let emosiLanjut = null;
function tampilLanjut(id) {
  emosiLanjut = id;
  pakaiAksen(id);
  $('#lanjut-judul').textContent = 'Buka halaman ' + EMOSI[id].nama;
  const c = $('#lanjut-kartu');
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(kanvasPenanda(id, 400), 0, 0);
  $('#lanjut-teks').textContent = `Cari kartu ${EMOSI[id].nama} di buku, lalu scan QR-nya pakai kamera HP.`;
  ke('lanjut');
}
$('#btn-pilih-langsung').addEventListener('click', () => mulaiEmosi(emosiLanjut));

// =====================================================
//  MULAI
// =====================================================
function emosiDariAlamat() {
  const q = new URLSearchParams(location.search).get('e');
  const h = location.hash.replace('#', '');
  const id = (q || h || '').toLowerCase();
  return EMOSI[id] ? id : null;
}
const awal = emosiDariAlamat();
if (awal) mulaiEmosi(awal); else tampilBeranda();

// kalau HP dikunci / pindah aplikasi, bebaskan kamera
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S.mindar) { matikanAR(); berhentiBaca(); if (layarAktif === 'kamera') mulaiEmosi(S.emosi); }
});
