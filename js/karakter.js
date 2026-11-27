// =====================================================
//  KARAKTER 3D — emoji bulat berkaki, dibuat langsung
//  dengan three.js (tanpa file model). Ekspresi diatur
//  lewat angka-angka di WAJAH di bawah.
// =====================================================
import * as THREE from 'three';

const R = 0.5;          // jari-jari badan
const TINGGI_KAKI = 0.07;
const GELAP = 0x2b1d12;

// Pengaturan tiap ekspresi
export const WAJAH = {
  bahagia: { lengkung: 1.0, lebar: 0.2, mulutY: -0.13, tutup: 0, mataY: 1.0, alis: 0.0, alisAda: 0, pipi: 0.75, merah: 0, airMata: 0, uap: 0, tanya: 0, gerak: 'loncat' },
  sedih:   { lengkung: -0.9, lebar: 0.14, mulutY: -0.2, tutup: 0, mataY: 0.85, alis: 0.45, alisAda: 1, pipi: 0, merah: 0, airMata: 1, uap: 0, tanya: 0, gerak: 'goyang' },
  marah:   { lengkung: -0.45, lebar: 0.15, mulutY: -0.18, tutup: 0, mataY: 0.7, alis: -0.55, alisAda: 1, pipi: 0, merah: 1, airMata: 0, uap: 1, tanya: 0, gerak: 'getar' },
  netral:  { lengkung: 0.15, lebar: 0.12, mulutY: -0.15, tutup: 0, mataY: 1.0, alis: 0.12, alisAda: 0.7, pipi: 0.25, merah: 0, airMata: 0, uap: 0, tanya: 0, gerak: 'melayang' },
  senang:  { lengkung: 1.25, lebar: 0.22, mulutY: -0.12, tutup: 1, mataY: 1.0, alis: 0.0, alisAda: 0, pipi: 0.9, merah: 0, airMata: 0, uap: 0, tanya: 0, gerak: 'rayakan' },
  bingung: { lengkung: -0.1, lebar: 0.1, mulutY: -0.17, tutup: 0, mataY: 1.0, alis: 0.3, alisAda: 1, pipi: 0, merah: 0, airMata: 0, uap: 0, tanya: 1, gerak: 'miring' },
};
const ANGKA = ['lengkung', 'lebar', 'mulutY', 'mataY', 'alis', 'alisAda', 'pipi', 'merah', 'airMata', 'uap', 'tanya'];

function titikPermukaan(x, y, lebih = 0) {
  const z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) + lebih;
  return new THREE.Vector3(x, y, z);
}

function teksturBayangan() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function teksturTanya() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF';
  g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#23253A';
  g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function pasangCahaya(scene) {
  scene.add(new THREE.HemisphereLight(0xfff8e8, 0x3a3550, 1.6));
  const atas = new THREE.DirectionalLight(0xffffff, 1.9);
  atas.position.set(-1.2, 2.2, 2.0);
  scene.add(atas);
  const belakang = new THREE.DirectionalLight(0xbfd4ff, 0.7);
  belakang.position.set(1.5, 1, -2);
  scene.add(belakang);
}

export class Karakter {
  constructor(warna = '#F4C244') {
    this.grup = new THREE.Group();        // akar: kaki berdiri di y = 0
    this.badan = new THREE.Group();
    this.badan.position.y = R + TINGGI_KAKI;
    this.grup.add(this.badan);

    this.warnaDasar = new THREE.Color(warna);
    this.warnaMerah = new THREE.Color('#E8553A');
    this.matBadan = new THREE.MeshStandardMaterial({ color: this.warnaDasar.clone(), roughness: 0.38, metalness: 0.0 });
    const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), this.matBadan);
    this.badan.add(bola);

    // kaki
    this.matKaki = new THREE.MeshStandardMaterial({ color: this.warnaDasar.clone().multiplyScalar(0.72), roughness: 0.5 });
    const geoKaki = new THREE.SphereGeometry(0.1, 20, 12);
    this.kaki = [-1, 1].map((s) => {
      const k = new THREE.Mesh(geoKaki, this.matKaki);
      k.scale.set(1.15, 0.6, 1.5);
      k.position.set(s * 0.17, 0.055, 0.06);
      this.grup.add(k);
      return k;
    });

    // bayangan
    this.bayangan = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: teksturBayangan(), transparent: true, depthWrite: false })
    );
    this.bayangan.rotation.x = -Math.PI / 2;
    this.bayangan.position.y = 0.002;
    this.grup.add(this.bayangan);

    const matGelap = new THREE.MeshStandardMaterial({ color: GELAP, roughness: 0.3 });
    const matPutih = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // mata terbuka
    this.mata = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.position.copy(titikPermukaan(s * 0.16, 0.07, -0.012));
      const bijiMata = new THREE.Mesh(new THREE.SphereGeometry(0.058, 20, 14), matGelap);
      bijiMata.scale.set(1, 1.3, 0.55);
      const kilau = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), matPutih);
      kilau.position.set(0.02, 0.03, 0.03);
      g.add(bijiMata, kilau);
      this.badan.add(g);
      return g;
    });

    // mata tertutup (lengkung ^ ^)
    this.mataTutup = [-1, 1].map((s) => {
      const titik = [];
      for (let i = 0; i <= 12; i++) {
        const t = -1 + (2 * i) / 12;
        titik.push(titikPermukaan(s * 0.16 + t * 0.065, 0.06 + (1 - t * t) * 0.045, 0.006));
      }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 16, 0.017, 8), matGelap);
      m.visible = false;
      this.badan.add(m);
      return m;
    });

    // alis
    this.alis = [-1, 1].map((s) => {
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.1, 4, 8), matGelap);
      a.position.copy(titikPermukaan(s * 0.16, 0.215, 0.004));
      a.userData.s = s;
      this.badan.add(a);
      return a;
    });

    // mulut (dibuat ulang tiap ekspresi berubah)
    this.matMulut = matGelap;
    this.mulut = new THREE.Mesh(new THREE.BufferGeometry(), this.matMulut);
    this.badan.add(this.mulut);

    // pipi merona
    this.matPipi = new THREE.MeshBasicMaterial({ color: 0xff7a7a, transparent: true, opacity: 0, depthWrite: false });
    this.pipi = [-1, 1].map((s) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.068, 24), this.matPipi);
      const pos = titikPermukaan(s * 0.28, -0.06, 0.004);
      p.position.copy(pos);
      p.lookAt(pos.clone().multiplyScalar(2));
      p.scale.set(1.25, 0.8, 1);
      this.badan.add(p);
      return p;
    });

    // air mata
    this.matAir = new THREE.MeshStandardMaterial({ color: 0x5fb0ff, roughness: 0.1, transparent: true, opacity: 0.95 });
    this.airMata = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), this.matAir);
    this.airMata.scale.set(1, 1.45, 0.8);
    this.badan.add(this.airMata);

    // uap marah
    this.matUap = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 0.9 });
    this.uap = [];
    for (let i = 0; i < 6; i++) {
      const u = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), this.matUap.clone());
      u.userData = { s: i % 2 ? 1 : -1, fase: i / 6 };
      this.badan.add(u);
      this.uap.push(u);
    }

    // tanda tanya (bingung)
    this.tanya = new THREE.Sprite(new THREE.SpriteMaterial({ map: teksturTanya(), transparent: true, opacity: 0, depthWrite: false }));
    this.tanya.scale.set(0.28, 0.28, 1);
    this.tanya.position.set(0.42, 0.62, 0.1);
    this.badan.add(this.tanya);

    this.nilai = { ...WAJAH.netral };
    this.dari = { ...this.nilai };
    this.ke = { ...this.nilai };
    this.tTransisi = 1;
    this.gerak = 'melayang';
    this.tGerak = 0;
    this.skala = 1;
    this.skalaTarget = 1;
    this.waktu = 0;
    this.kurangiGerak = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this._buatMulut();
    this._terapkan();
  }

  setWarna(hex) {
    this.warnaDasar.set(hex);
    this.matKaki.color.copy(this.warnaDasar).multiplyScalar(0.72);
    this._terapkan();
  }

  setEkspresi(nama) {
    const w = WAJAH[nama] || WAJAH.netral;
    this.dari = { ...this.nilai };
    this.ke = { ...w };
    this.tTransisi = 0;
    this.nilai.tutup = w.tutup;
    this.gerak = w.gerak;
    this.tGerak = 0;
    this.ekspresi = nama;
  }

  // animasi muncul "pop"
  muncul() { this.skala = 0.01; this.skalaTarget = 1; this._pop = 0; }

  _buatMulut() {
    const v = this.nilai;
    const titik = [];
    for (let i = 0; i <= 16; i++) {
      const t = -1 + (2 * i) / 16;
      const y = v.mulutY + v.lengkung * 0.085 * (t * t - 0.45);
      titik.push(titikPermukaan(t * v.lebar, y, 0.004));
    }
    this.mulut.geometry.dispose();
    this.mulut.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 24, 0.021, 8);
    this._kunciMulut = [v.lengkung, v.lebar, v.mulutY].map((n) => n.toFixed(3)).join();
  }

  _terapkan() {
    const v = this.nilai;
    const kunci = [v.lengkung, v.lebar, v.mulutY].map((n) => n.toFixed(3)).join();
    if (kunci !== this._kunciMulut) this._buatMulut();
    this.mata.forEach((m) => { m.visible = !v.tutup; m.scale.y = v.mataY; });
    this.mataTutup.forEach((m) => (m.visible = !!v.tutup));
    this.alis.forEach((a) => {
      a.visible = v.alisAda > 0.02;
      a.scale.setScalar(Math.max(0.01, v.alisAda));
      a.rotation.z = Math.PI / 2 + a.userData.s * -v.alis;
    });
    this.matPipi.opacity = v.pipi * 0.55;
    this.matBadan.color.copy(this.warnaDasar).lerp(this.warnaMerah, v.merah * 0.45);
    this.matBadan.emissive.setRGB(v.merah * 0.12, 0, 0);
  }

  update(dt) {
    this.waktu += dt;
    const t = this.waktu;

    // transisi ekspresi
    if (this.tTransisi < 1) {
      this.tTransisi = Math.min(1, this.tTransisi + dt / 0.35);
      const k = 1 - Math.pow(1 - this.tTransisi, 3);
      for (const n of ANGKA) this.nilai[n] = this.dari[n] + (this.ke[n] - this.dari[n]) * k;
      this._terapkan();
    }

    // kedip mata halus (dilewati kalau anak minta gerak dikurangi)
    if (!this.kurangiGerak && this.nilai.tutup < 0.5) {
      const fase = (t + 1.4) % 4.6;
      const kedip = fase < 0.15 ? Math.sin((fase / 0.15) * Math.PI) : 0;
      this.mata.forEach((m) => { m.scale.y = this.nilai.mataY * (1 - kedip * 0.9); });
    }

    // skala muncul (sedikit memantul)
    if (this._pop !== undefined && this._pop < 1) {
      this._pop = Math.min(1, this._pop + dt / 0.6);
      const p = this._pop;
      this.skala = 1 + Math.sin(p * Math.PI * 1.5) * (1 - p) * 0.5 - Math.pow(1 - p, 3);
      if (p >= 1) this.skala = 1;
    }
    this.grup.scale.setScalar(Math.max(0.01, this.skala));

    // gerakan sesuai ekspresi
    this.tGerak += dt;
    const b = this.badan;
    let y = R + TINGGI_KAKI, rx = 0, rz = 0, ry = 0, x = 0, sq = 1;
    switch (this.gerak) {
      case 'loncat': {
        const l = Math.abs(Math.sin(t * 3.6));
        y += l * 0.12; sq = 1 + (l < 0.15 ? (0.15 - l) * 0.5 : 0) * -1; rz = Math.sin(t * 1.8) * 0.06; break;
      }
      case 'goyang': rz = Math.sin(t * 1.1) * 0.07; rx = 0.16; y -= 0.015; break;
      case 'getar': {
        const ledak = (t % 1.8) < 0.5;
        x = ledak ? Math.sin(t * 55) * 0.012 : 0; sq = 1 + (ledak ? 0.03 : 0); rx = -0.05; break;
      }
      case 'rayakan': {
        const p = Math.min(1, this.tGerak / 0.8);
        y += Math.sin(p * Math.PI) * 0.3 + (p >= 1 ? Math.abs(Math.sin(t * 4)) * 0.06 : 0);
        ry = (1 - Math.pow(1 - p, 2)) * Math.PI * 2; break;
      }
      case 'miring': rz = 0.22 * Math.min(1, this.tGerak / 0.4) + Math.sin(t * 2) * 0.03; break;
      default: y += Math.sin(t * 1.6) * 0.025; rz = Math.sin(t * 1.3) * 0.04; ry = Math.sin(t * 0.7) * 0.15;
    }
    b.position.set(x, y, 0);
    b.rotation.set(rx, ry, rz);
    b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    const naik = y - (R + TINGGI_KAKI);
    this.bayangan.scale.setScalar(1 - Math.min(0.4, naik * 1.2));
    this.bayangan.material.opacity = 1 - Math.min(0.6, naik * 2);

    // air mata menetes
    const v = this.nilai;
    this.airMata.visible = v.airMata > 0.05;
    if (this.airMata.visible) {
      const p = (t % 1.6) / 1.6;
      this.airMata.position.copy(titikPermukaan(0.19, 0.0 - p * 0.32, 0.012));
      this.matAir.opacity = v.airMata * (p < 0.85 ? 0.95 : (1 - p) / 0.15 * 0.95);
    }
    // uap
    this.uap.forEach((u) => {
      const p = (t * 0.9 + u.userData.fase) % 1;
      u.visible = v.uap > 0.05;
      u.position.set(u.userData.s * (0.36 + p * 0.12), 0.38 + p * 0.35, 0.05);
      u.scale.setScalar(0.6 + p * 0.9);
      u.material.opacity = v.uap * Math.sin(p * Math.PI) * 0.85;
    });
    // tanda tanya
    this.tanya.material.opacity = v.tanya;
    this.tanya.visible = v.tanya > 0.02;
    this.tanya.position.y = 0.62 + Math.sin(t * 3) * 0.03;
  }
}
