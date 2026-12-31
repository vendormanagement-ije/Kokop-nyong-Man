'use strict';
/* ============================================================
   PAPAN IKLAN CALEG KARANGAN: sembilan jagoan berjas dengan janji-janji lucu.
   Partai, lembaga, dan janji semuanya fiktif. SEMUA papan memakai foto asli apa adanya
   (berkas foto.js); bila foto.js dihapus, papan otomatis memakai gambar kartun.
   Urutan sama dengan HEROES. Kalimat boleh diganti bebas.
   ============================================================ */
const CALEG = [
  { partai: 'PARTAI ANTI KOKOP', janji: ['Pilih saya, dompet Anda aman', 'Pilih saya, rapat selesai tepat waktu'] },
  { partai: 'PARTAI SENDAL JEPIT', janji: ['Pilih saya, Anda tidak akan dikokop sembarangan', 'Satu suara, sepasang sendal'] },
  { partai: 'PARTAI KARET GELANG', janji: ['Pilih saya, Anda bebas dari surat peringatan', 'Pilih saya, wifi kencang sampai kamar mandi'] },
  { partai: 'PARTAI GALON PENUH', janji: ['Pilih saya, hidup Anda keluar boundary', 'Pilih saya, galon datang sebelum habis'] },
  { partai: 'PARTAI NADA SUMBANG', janji: ['Pilih saya, lembur dihitung karaoke', 'Suara Anda, nada saya'] },
  { partai: 'PARTAI GORENGAN BERSATU', janji: ['Pilih saya, gorengan gratis setiap rapat', 'Pilih saya, bakwan tidak akan punah'] },
  { partai: 'PARTAI TIDUR SIANG', janji: ['Pilih saya, tidur siang jadi hak karyawan', 'Bekerja sambil rebahan, maju bersama'] },
  { partai: 'PARTAI RAMBUT RAPI', janji: ['Pilih saya, macet kita sisir bersama', 'Pilih saya, helm tidak merusak rambut'] },
  { partai: 'PARTAI TOPI MERAH', janji: ['Pilih saya, listrik padam tetap terang', 'Pilih saya, bibir Anda saya jamin selamat'] }
];
const SELIKLAN = i => [(i % 3) * 682 + 1, Math.floor(i / 3) * 341 + 1, 680, 339]; // 0-8 janji pertama, 9-17 janji kedua
const jasH = i => { const t = HEROES[i].tampil; return { ...t, type: 'bomber', jas: ['#c8282f', '#2f8f57', '#d6335c', '#2f6fb5', '#8b5fbf', '#e0861f', '#3f8f7a', '#4674a8', '#e3181f'][i], puff: false, short: false, kaos: false, collar: null, pita: null, pundak: null, tas: null, gambar: null, camo: null, lisLengan: null, lisKerah: null, lipatLengan: null, sleeve: null, motif: null, vest: null, longgar: false, top: i % 2 ? '#2c2f3d' : '#1f2c4a', inner: '#f7f6f1', pants: '#23263a', shoe: 'pantofel' }; };
function gbrIklan(c, i, w, h) {
  const n = i % 9, dua = i > 8, asli = fotoAda, [a, b] = WARNAPOSTER[n], K = CALEG[n], pw = w * .41, nh = 62, dasar = dua ? '#1f2c4a' : shade(a, -.12);
  let g = c.createLinearGradient(pw, 0, w, h); g.addColorStop(0, shade(dasar, .12)); g.addColorStop(1, shade(dasar, -.3)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.save(); c.globalAlpha = .1; for (let k = 0; k < 16; k++) { const q = k / 16 * TAU; poly(c, [[pw, h * .5], [pw + C(q) * w, h * .5 + S(q) * w], [pw + C(q + .2) * w, h * .5 + S(q + .2) * w]], '#fff', 0); } c.restore();
  /* foto memenuhi sisi kiri papan dengan tepi miring */
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(pw + 24, 0); c.lineTo(pw - 14, h); c.lineTo(0, h); c.closePath(); c.clip(); g = c.createLinearGradient(0, 0, pw, h); g.addColorStop(0, shade(b, .35)); g.addColorStop(1, a); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (asli) gbrAsli(c, n, 0, 0, pw + 26, h - nh + 14); else { const L = jasH(n), r = new Rig(L), s = (n === 5 ? 1.05 : 1.28) / (L.h || 1); r.play('pose'); r.t = .7; r.snap(); r.blink = 0; r.nextBlink = 9; r.p.turn = .16; r.p.lean = 0; r.p.smile = 1; r.draw(c, pw * .5, 118 + 376 * s * (L.h || 1), s, { shadow: false }); } c.restore();
  c.beginPath(); c.moveTo(pw + 24, 0); c.lineTo(pw + 38, 0); c.lineTo(pw, h); c.lineTo(pw - 14, h); c.closePath(); c.fillStyle = '#ffd23f'; c.fill();
  /* nomor urut dan nama partai karangan */
  c.save(); c.translate(pw + 66, 46); ell(c, 0, 0, 33, 33, '#fff', 5); text(c, n + 1, 0, 3, 43, { w: 800, col: '#c8282f' }); c.restore(); text(c, K.partai, pw + 112, 33, 25, { al: 'left', w: 800, col: '#ffe28a' }); text(c, 'CALON LEGISLATIF', pw + 112, 61, 21, { al: 'left', w: 800, col: '#fff' });
  const j = K.janji[dua ? 1 : 0], z = j.length > 40 || /GRATIS|LEMBUR/i.test(j) ? 42 : 48, L = wrap(c, j.toUpperCase(), w * .5, z, 800), tx = pw + 24 + (w - pw - 24) / 2; L.forEach((l, k) => text(c, l, tx, h * .52 + (k - (L.length - 1) / 2) * z * 1.05, z, { w: 800, col: '#fff', out: 8, oc: 'rgba(20,10,20,.7)' }));
  /* pita nama */
  c.beginPath(); c.moveTo(0, h - nh); c.lineTo(w * .62, h - nh); c.lineTo(w * .59, h - 8); c.lineTo(0, h - 8); c.closePath(); c.fillStyle = '#c8282f'; c.fill(); c.fillStyle = '#fff'; c.fillRect(0, h - nh - 5, w * .623, 6); text(c, HEROES[n].nama.toUpperCase() + ', S.Kop.', 24, h - nh / 2 - 1, 45, { al: 'left', w: 800, col: '#fff' }); text(c, 'Janji fiktif, humor asli', w - 18, h - 30, 20, { al: 'right', w: 700, col: '#ffe9b0' }); c.lineWidth = 8; c.strokeStyle = '#fff'; c.strokeRect(4, 4, w - 8, h - 8);
}
function atlasIklan() { const q = KUAL > 1 ? .5 : 1, v = mkCanvas(2048 * q, 2048 * q), c = v.getContext('2d'); c.scale(q, q); c.fillStyle = '#222'; c.fillRect(0, 0, 2048, 2048); for (let i = 0; i < 18; i++) { const [x, y, w, h] = SELIKLAN(i); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); gbrIklan(c, i, w, h); c.restore(); } return v; }
const uvIklan = i => { const q = SELIKLAN(i); return [(q[0] + 2) / 2048, (q[1] + 2) / 2048, (q[0] + q[2] - 2) / 2048, (q[1] + q[3] - 2) / 2048]; };
/* foto asli selesai dimuat setelah kota dibangun: pasang ulang gambarnya */
fotoAsli.addEventListener('load', () => { if (Kota.tek.iklan && D3.hidup) { D3.gl.deleteTexture(Kota.tek.iklan); Kota.tek.iklan = D3.tekstur(atlasIklan(), { mip: true }); } });

/* gambar yang berganti di tiap potongan jalan: papan iklan, lampu, orang di trotoar, air mancur */
Kota.hiasan = function (k, isi, A) {
  const r = R, z0 = (r.film && r.film.z != null ? r.film.z - 40 : r.pos - 10), L = r.jl.C, i0 = Math.max(0, Math.floor(z0 / PJG)), n = r.film && r.film.z != null ? 7 : [7, 6, 5, 4][KUAL], P = []; for (let i = i0; i < Math.min(L.length, i0 + n); i++) P.push([L[i], this.pot[L[i].v], i]); P.reverse(); const cr = this.li, mlm = CUACA[cr].malam;
  isi(this.tek.iklan, .3, true, () => { for (const [c, T, i] of P) T.iklan.forEach((q, j) => { const z = i * PJG + q.s, p = this.di(z, q.x, q.y), h = this.arah(z) + q.r, w = k.warna, d = this.jr(p); let n = (c.acak + j * 7) % 18; if (q.led) n = (c.acak + j * 7 + Math.floor(r.t / 3.2)) % 18; const t = mlm > .5 ? 1.02 : mlm ? .96 : 1; k.kertas(p[0], p[1], p[2], C(h) * q.w, 0, S(h) * q.w, 0, q.h, 0, uvIklan(n), t * lerp(w[0], 1, .6), t * lerp(w[1], 1, .6), t * lerp(w[2], 1, .6), 1, 0, k.fogDi(d)); }); });
  if (KUAL < 3) for (const [, T, i] of P.slice(-3)) for (const [x, s, n, y] of T.orang) { const z = i * PJG + s; if (z < r.pos - 4) continue; const f = Math.floor(r.t * 5 + n * 3) % 3, t = orangKota(n, f), p = this.di(z, x, (y || .17) + 1.18); isi(this.sprTek(t), .3, true, () => this.papan(k, p, .85, 1.25, [0, 0, 1, 1])); }
  this.sinarP = P;
};
Kota.sinar = function (k) { // cahaya lampu, di atas semua benda
  const c = k.uvSel('cahaya'); for (const [, T, i] of this.sinarP || []) { for (const [x, y, s, z, w, a] of T.sinar) { const p = this.di(i * PJG + s, x, y), d = this.jr(p), f = Math.exp(-d * .009); this.papan(k, p, z, z, c, a * f, { c: w, add: 1, polos: 1 }); if (this.li === 2 && y < 10 && d < 110) this.datar(k, i * PJG + s - 4, x, z * .5, z * 2.4, c, w[0], w[1], w[2], a * .55 * f, { add: 1 }); } if (T.pancur && Math.random() < .7) { const q = this.di(i * PJG + T.pancur[1] + rand(-8, 8), T.pancur[0] + rand(-8, 8), .9); if (this.jr(q) < 90) Pk.tambah({ x: q[0], y: q[1], z: q[2], vy: rand(4, 8), g: 9, l: 1.2, s0: .16, s1: .5, sel: 'asap', c: [.8, .93, 1], a: .55, bebas: 1 }); } }
};
