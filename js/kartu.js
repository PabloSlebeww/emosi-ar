// =====================================================
//  KARTU PENANDA — gambar kotak QR + hiasan yang dicetak
//  di buku. Kotak yang SAMA digambar ulang di HP untuk
//  dikenali kamera (penanda AR), jadi gambarnya harus
//  persis sama: tanpa teks, tanpa acak sungguhan.
// =====================================================
import qrcode from '../lib/qrcode.mjs';
import { EMOSI } from './data.js';

const NAVY = '#23253A';
const KERTAS = '#FFFDF5';

// Alamat folder web ini, contoh: https://nama.github.io/emosi-ar/
export function alamatDasar() {
  return location.origin + location.pathname.replace(/[^/]*$/, '');
}

// Isi QR untuk satu emosi. Halaman cetak & halaman AR memakai fungsi yang sama.
export function isiQR(id) {
  return alamatDasar() + '?e=' + id;
}

// Angka acak yang selalu sama untuk "biji" yang sama.
function acakTetap(teks) {
  let h = 1779033703;
  for (let i = 0; i < teks.length; i++) h = Math.imul(h ^ teks.charCodeAt(i), 3432918353), h = (h << 13) | (h >>> 19);
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function kotakBulat(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Wajah emoji 2D sederhana (dipakai di tengah QR).
export function gambarWajah2D(c, cx, cy, r, id, warnaBadan) {
  const e = EMOSI[id];
  c.save();
  c.fillStyle = warnaBadan || e.warna;
  c.strokeStyle = NAVY;
  c.lineWidth = r * 0.12;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = NAVY;
  c.lineCap = 'round';
  const mataY = cy - r * 0.18, mataX = r * 0.36, mataR = r * 0.13;
  if (id === 'marah') {
    c.lineWidth = r * 0.13;
    c.beginPath();
    c.moveTo(cx - mataX - r * 0.2, mataY - r * 0.28); c.lineTo(cx - mataX + r * 0.18, mataY - r * 0.12);
    c.moveTo(cx + mataX + r * 0.2, mataY - r * 0.28); c.lineTo(cx + mataX - r * 0.18, mataY - r * 0.12);
    c.stroke();
  }
  if (id === 'sedih') {
    c.lineWidth = r * 0.1;
    c.beginPath();
    c.moveTo(cx - mataX - r * 0.18, mataY - r * 0.16); c.lineTo(cx - mataX + r * 0.16, mataY - r * 0.3);
    c.moveTo(cx + mataX + r * 0.18, mataY - r * 0.16); c.lineTo(cx + mataX - r * 0.16, mataY - r * 0.3);
    c.stroke();
  }
  c.beginPath(); c.arc(cx - mataX, mataY, mataR, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx + mataX, mataY, mataR, 0, Math.PI * 2); c.fill();
  c.lineWidth = r * 0.13;
  c.beginPath();
  if (id === 'bahagia') c.arc(cx, cy + r * 0.08, r * 0.45, Math.PI * 0.15, Math.PI * 0.85);
  else if (id === 'sedih') c.arc(cx, cy + r * 0.62, r * 0.36, Math.PI * 1.2, Math.PI * 1.8);
  else if (id === 'marah') { c.moveTo(cx - r * 0.32, cy + r * 0.42); c.quadraticCurveTo(cx, cy + r * 0.24, cx + r * 0.32, cy + r * 0.42); }
  else { c.moveTo(cx - r * 0.3, cy + r * 0.38); c.lineTo(cx + r * 0.3, cy + r * 0.38); }
  c.stroke();
  if (id === 'sedih') {
    c.fillStyle = '#3F8FE0';
    c.beginPath();
    const tx = cx + mataX + r * 0.05, ty = mataY + r * 0.22;
    c.moveTo(tx, ty); c.quadraticCurveTo(tx + r * 0.16, ty + r * 0.26, tx, ty + r * 0.32);
    c.quadraticCurveTo(tx - r * 0.16, ty + r * 0.26, tx, ty);
    c.fill();
  }
  c.restore();
}

// ---------- Hiasan per emosi ----------
function bintang(c, x, y, r, rot) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}
function matahari(c, x, y, r, rot, warna) {
  c.fillStyle = warna; c.strokeStyle = NAVY; c.lineWidth = r * 0.16;
  c.beginPath(); c.arc(x, y, r * 0.5, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * Math.PI) / 4;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.stroke();
  }
}
function tetes(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate((rot - Math.PI) * 0.12);
  c.beginPath();
  c.moveTo(0, -r);
  c.bezierCurveTo(r * 0.75, -r * 0.1, r * 0.7, r * 0.75, 0, r * 0.75);
  c.bezierCurveTo(-r * 0.7, r * 0.75, -r * 0.75, -r * 0.1, 0, -r);
  c.restore();
}
function awan(c, x, y, r) {
  c.beginPath();
  c.arc(x - r * 0.45, y + r * 0.1, r * 0.4, Math.PI * 0.5, Math.PI * 1.5);
  c.arc(x - r * 0.1, y - r * 0.25, r * 0.45, Math.PI, Math.PI * 1.85);
  c.arc(x + r * 0.45, y, r * 0.38, Math.PI * 1.3, Math.PI * 0.5);
  c.closePath();
}
function petir(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot * 0.4);
  c.beginPath();
  c.moveTo(r * 0.2, -r); c.lineTo(-r * 0.45, r * 0.1); c.lineTo(0, r * 0.1);
  c.lineTo(-r * 0.25, r); c.lineTo(r * 0.5, -r * 0.2); c.lineTo(r * 0.02, -r * 0.2);
  c.closePath();
  c.restore();
}
function zigzag(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.moveTo(-r, 0);
  for (let i = 1; i <= 4; i++) c.lineTo(-r + (i * r) / 2, i % 2 ? -r * 0.45 : r * 0.45);
  c.restore();
}

// ---------- Gambar kotak penanda ----------
// c: context 2D, S: ukuran sisi (px), id: emosi, teksQR: isi QR
export function gambarPenanda(c, S, id, teksQR) {
  const e = EMOSI[id];
  const rnd = acakTetap('kartu-' + id);
  c.save();
  c.fillStyle = '#FFFFFF';
  c.fillRect(0, 0, S, S);

  // bingkai
  const m = S * 0.03, tebal = S * 0.022;
  kotakBulat(c, m, m, S - 2 * m, S - 2 * m, S * 0.06);
  c.fillStyle = KERTAS; c.fill();
  c.lineWidth = tebal; c.strokeStyle = NAVY; c.stroke();

  // penanda sudut (bentuknya beda-beda supaya arah kartu terbaca)
  const p = S * 0.115, u = S * 0.065;
  c.fillStyle = NAVY;
  c.fillRect(p - u / 2, p - u / 2, u, u);                                             // kiri atas: kotak
  c.beginPath(); c.arc(S - p, p, u * 0.55, 0, Math.PI * 2); c.fill();                    // kanan atas: bulat
  c.beginPath(); c.moveTo(p - u / 2, S - p + u / 2); c.lineTo(p + u / 2, S - p + u / 2); c.lineTo(p - u / 2, S - p - u / 2); c.closePath(); c.fill(); // kiri bawah: segitiga
  c.lineWidth = u * 0.28; c.strokeStyle = e.warnaGelap;
  c.beginPath(); c.arc(S - p, S - p, u * 0.42, 0, Math.PI * 2); c.stroke();             // kanan bawah: cincin

  // area QR di tengah
  const q = S * 0.46, qx = (S - q) / 2, qy = (S - q) / 2;
  const zonaKosong = q * 0.07;
  kotakBulat(c, qx - zonaKosong, qy - zonaKosong, q + 2 * zonaKosong, q + 2 * zonaKosong, S * 0.025);
  c.fillStyle = '#FFFFFF'; c.fill();
  c.lineWidth = S * 0.006; c.strokeStyle = NAVY; c.stroke();

  const qr = qrcode(0, 'H');
  qr.addData(teksQR);
  qr.make();
  const n = qr.getModuleCount(), cell = q / n;
  c.fillStyle = NAVY;
  for (let r = 0; r < n; r++)
    for (let k = 0; k < n; k++)
      if (qr.isDark(r, k)) c.fillRect(qx + k * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));

  // emoji di tengah QR (aman karena koreksi galat level H)
  const br = q * 0.12;
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.arc(S / 2, S / 2, br * 1.28, 0, Math.PI * 2); c.fill();
  gambarWajah2D(c, S / 2, S / 2, br, id);

  // hiasan di cincin antara bingkai dan QR
  const batasDalam = q / 2 + zonaKosong + S * 0.035;
  const titik = [];
  const motif = { bahagia: ['matahari', 'bintang'], sedih: ['tetes', 'awan'], marah: ['petir', 'zigzag'] }[id] || ['bintang', 'bulat'];
  let coba = 0;
  while (titik.length < 26 && coba++ < 4000) {
    const x = S * 0.09 + rnd() * S * 0.82, y = S * 0.09 + rnd() * S * 0.82;
    const r = S * (0.026 + rnd() * 0.03);
    if (Math.abs(x - S / 2) < batasDalam + r && Math.abs(y - S / 2) < batasDalam + r) continue;
    // hindari penanda sudut
    if ((x < S * 0.2 || x > S * 0.8) && (y < S * 0.2 || y > S * 0.8)) continue;
    if (titik.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + r + S * 0.018)) continue;
    titik.push({ x, y, r, rot: rnd() * Math.PI * 2, jenis: rnd() });
  }
  titik.forEach((t, i) => {
    const pakaiMotif = t.jenis < 0.55;
    const nama = pakaiMotif ? motif[i % 2] : (t.jenis < 0.75 ? 'bulat' : t.jenis < 0.9 ? 'segitiga' : 'cincin');
    const isi = i % 3 === 0 ? NAVY : e.warnaGelap;
    c.save();
    c.fillStyle = isi; c.strokeStyle = isi; c.lineWidth = S * 0.008; c.lineJoin = 'round'; c.lineCap = 'round';
    switch (nama) {
      case 'matahari': matahari(c, t.x, t.y, t.r, t.rot, e.warna); break;
      case 'bintang': bintang(c, t.x, t.y, t.r, t.rot); c.fill(); break;
      case 'tetes': tetes(c, t.x, t.y, t.r, t.rot); c.fill(); break;
      case 'awan': awan(c, t.x, t.y, t.r * 1.2); c.fillStyle = e.warna; c.fill(); c.strokeStyle = NAVY; c.stroke(); break;
      case 'petir': petir(c, t.x, t.y, t.r, t.rot); c.fill(); break;
      case 'zigzag': zigzag(c, t.x, t.y, t.r, t.rot); c.lineWidth = S * 0.011; c.stroke(); break;
      case 'bulat': c.beginPath(); c.arc(t.x, t.y, t.r * 0.45, 0, Math.PI * 2); c.fill(); break;
      case 'segitiga':
        c.beginPath();
        for (let j = 0; j < 3; j++) c.lineTo(t.x + Math.cos(t.rot + j * 2.094) * t.r * 0.7, t.y + Math.sin(t.rot + j * 2.094) * t.r * 0.7);
        c.closePath(); c.fill(); break;
      case 'cincin': c.beginPath(); c.arc(t.x, t.y, t.r * 0.5, 0, Math.PI * 2); c.lineWidth = S * 0.01; c.stroke(); break;
    }
    c.restore();
  });
  c.restore();
}

// Buat <canvas> penanda siap pakai.
export function kanvasPenanda(id, ukuran = 800, teksQR = isiQR(id)) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = ukuran;
  gambarPenanda(cv.getContext('2d'), ukuran, id, teksQR);
  return cv;
}
