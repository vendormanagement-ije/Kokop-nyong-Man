'use strict';
/* ============================================================
   SAYAP BARU KANTOR
   Timur : ruang server, galeri jagoan, ruang karaoke (x 44-62)
   Selatan: lobi yang menyatu dengan ruang kerja, gudang, taman dalam (z 30-40)
   A = alat bantu dari bangunKantor
   ============================================================ */
const XT = 44, ZS = 30; // batas gedung lama
function sayapKantor(A) {
  const { J, g, K, P, hal, papan, dinding, jendela, laptop, kursi, meja, rak, bundar, sofa, pot, botol, gelas, buku, lampu, lt, hitam, INKk, pick2 } = A, B = -Math.PI / 2, T = Math.PI / 2, U = Math.PI;

  /* lantai */
  lt(XT + .1, 10.1, KW - .1, 20.9, 'karpet', '#a83240', 1, .006); lt(XT + .1, 21.1, KW - .1, 29.9, 'karpet', '#5b3f86', 1, .006); lt(XT + .1, 30.1, KW - .1, KD - .1, 'karpet', '#5f9a4c', 1, .006); lt(XT + .1, .1, KW - .1, 9.9, 'karpet', '#7d8b9c', 1, .006); lt(8, 32, 18, 38.6, 'karpet', '#d9a13f', 1, .006);
  for (let z = 31; z < KD - .4; z += .9) for (let x = 47 + (z * 10 % 2); x < 49.4; x += 2.6) J.tabung('beton', x, .007, z, .42, .02, .42, '#d9d2c2', { n: 10, tepi: 0 }); // batu pijakan taman

  /* dinding antar ruang */
  dinding(true, 10, XT, KW, [[47, 49], [57.6, 59.4]], 'dinding'); dinding(true, 21, XT, KW, [[50, 52]], 'kayu'); dinding(true, ZS, XT, KW, [[51, 53.6]], 'buram');
  dinding(false, 29, ZS, KD, [[33.6, 35.8]], 'kayu'); dinding(false, XT, ZS, KD, [[34, 36.2]], 'buram'); dinding(true, ZS, 29, XT, [[38.4, 40.2]], 'kayu');

  /* lampu */
  for (const z of [32.4, 37]) for (const x of [2.2, 9, 16.4, 23]) lampu(x, z, x + 3.8, z); for (const z of [33, 37]) lampu(31, z, 42, z); for (const z of [2.6, 7.2]) lampu(46, z, 60, z); for (const z of [12.2, 15.5, 18.8]) lampu(46, z, 60, z); lampu(46, 24, 59, 24); lampu(46, 28, 59, 28); lampu(46, 33, 60, 33); lampu(46, 37.4, 60, 37.4);

  /* ---- ruang server: lorong lemari berlampu ---- */
  const server = (x0, z0, z1) => { K(P, x0, 0, z0, x0 + .95, 2.15, z1, '#23262f', { tepi: .014 }); const n = Math.round((z1 - z0) / .7), s = (z1 - z0) / n; for (let i = 0; i < n; i++) for (const m of [0, 1]) { const x = m ? x0 + .95 : x0, d = m ? .008 : -.008, a = z0 + i * s + .05; K(P, Math.min(x, x + d), .12, a, Math.max(x, x + d), 2.05, a + s - .1, '#343946', { garis: false }); for (let y = .25; y < 2; y += .24) { K(P, Math.min(x, x + d * 2), y, a + .06, Math.max(x, x + d * 2), y + .03, a + s - .28, '#596275', { garis: false }); J.segi('lampu', ...[[x + d * 2.4, y, a + s - .2], [x + d * 2.4, y, a + s - .13], [x + d * 2.4, y + .04, a + s - .13], [x + d * 2.4, y + .04, a + s - .2]][m ? 'slice' : 'reverse'](), pick2(['#7dffb0', '#7dffb0', '#6fd0ff', '#ffb52e', '#ff5a6e']), { garis: false, terang: 1, dua: 1 }); } } hal(x0, z0, x0 + .95, z1, 2.15); };
  for (const x of [46.6, 50, 53.4, 56.8]) { server(x, 1.2, 4.2); server(x, 5.9, 8.4); }
  K('kayu', 59.6, .72, 2, 60.9, .77, 5, '#c79a6c', { s: 1.5 }); for (const z of [2.1, 4.8]) K(P, 59.7, 0, z, 60.8, .72, z + .08, hitam); hal(59.6, 2, 60.9, 5, .77); laptop(60.3, .77, 2.8, B); laptop(60.3, .77, 4.1, B, 1); kursi(59.1, 3.4, B); gelas(60, .77, 3.5, '#e5484d'); K(P, 44.3, 0, 1, 45, 1.9, 2.4, '#dfe6e8', { tepi: .014 }); hal(44.3, 1, 45, 2.4, 1.9);
  J.pipa(P, [47, 3.1, .5], [47, 3.1, 9.6], .12, '#4674a8', { n: 8 }); J.pipa(P, [57.3, 3.1, .5], [57.3, 3.1, 9.6], .12, '#e08a4a', { n: 8 });
  KTR.pekerja.push([58.8, 6.8, B], [45.4, 4.2, T]); KTR.sembunyi.push([48.8, 2.6], [52.2, 2.6], [55.6, 2.6], [48.8, 7.2], [55.6, 7.2], [61.2, .9], [61.2, 9]); KTR.barang.push([60.2, .77, 2.4], [52.2, .02, 5]);

  /* ---- galeri jagoan: sekat berdiri penuh potret ---- */
  const sekat = (x, z0, z1) => { K('dinding', x - .09, 0, z0, x + .09, 2.75, z1, '#f3ece0', { s: 3 }); K(P, x - .11, 0, z0 - .02, x + .11, .1, z1 + .02, '#3a2c24'); K('kayu', x - .13, 2.75, z0 - .04, x + .13, 2.83, z1 + .04, '#a9764a', { s: 1.4 }); hal(x - .09, z0, x + .09, z1, 2.8); };
  for (const x of [48.6, 53, 57.4]) sekat(x, 12.8, 18.4);
  for (const x of [50.8, 55.2]) for (const z of [14, 17.2]) { K('kayu', x - .3, .36, z - .75, x + .3, .44, z + .75, '#c98d57', { s: 1.4, tepi: .012 }); for (const m of [-.6, .6]) K(P, x - .25, 0, z + m - .04, x + .25, .36, z + m + .04, hitam); hal(x - .3, z - .75, x + .3, z + .75, .44); }
  const piala = (x, z) => { K('beton', x - .3, 0, z - .3, x + .3, .95, z + .3, '#e8e0d2', { s: 1 }); J.tabung(P, x, .95, z, .15, 1.02, .13, '#7a5232', { n: 12 }); J.tabung(P, x, 1.02, z, .035, 1.16, .05, '#ffc62e', { n: 10 }); J.tabung(P, x, 1.16, z, .07, 1.42, .17, '#ffc62e', { n: 14 }); for (const m of [-1, 1]) J.pipa(P, [x + m * .13, 1.38, z], [x + m * .1, 1.2, z], .022, '#e0a51c', { n: 6 }); hal(x - .3, z - .3, x + .3, z + .3, .95); };
  piala(50.8, 15.6); piala(55.2, 15.6); for (const [x, z] of [[44.8, 10.8], [61.2, 10.8], [44.8, 20.2], [61.2, 20.2]]) pot(x, z, 1.2);
  KTR.pekerja.push([49.6, 13.2, B], [56.3, 16, T], [46, 18.6, U]); KTR.sembunyi.push([47.8, 18.8], [54, 12.3], [58.4, 18.8], [51.8, 19.6], [60.6, 15.6]); KTR.barang.push([50.8, .44, 14.4], [55.2, .44, 17.4], [46.2, .02, 12]);

  /* ---- ruang karaoke: panggung, pengeras suara, bola kaca ---- */
  K('kayu', 57.8, 0, 22.4, 61.6, .07, 28.6, '#b4713f', { s: 1.5, tepi: .014 }); for (const z of [22.7, 28.3]) { K(P, 61, 0, z - .35, 61.7, 1.7, z + .35, '#23262f', { tepi: .014 }); for (const y of [.5, 1.15]) J.di(60.99, y, z, T, () => { J.bola(P, 0, 0, 0, .24, '#4a4d58', { k: [1, 1, .18], n: 14, m: 6 }); J.bola(P, 0, 0, .03, .1, '#c9ced2', { k: [1, 1, .3], n: 10, m: 5 }); }); hal(61, z - .35, 61.7, z + .35, 1.7); }
  J.tabung(P, 59, .07, 25.5, .2, .1, .18, hitam, { n: 12 }); J.pipa(P, [59, .1, 25.5], [59, 1.4, 25.5], .02, '#c9ced2', { n: 6 }); J.bola(P, 58.95, 1.45, 25.5, .06, '#e5484d', { n: 10, m: 6 }); KTR.gerak.push([58.9, 25.4, 59.1, 25.6, 1.4]);
  J.pipa(P, [55, 3.3, 25.5], [55, KH, 25.5], .015, INKk, { n: 4 }); J.bola(P, 55, 3.05, 25.5, .32, '#dfe9f2', { n: 16, m: 10 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, b = (i / 13 - .5) * 2.4, r = .325; J.bola(P, 55 + C(a) * C(b) * r, 3.05 + S(b) * r, 25.5 + S(a) * C(b) * r, .045, pick2(['#ff6fa8', '#6fd0ff', '#ffd23f', '#9a7bff']), { n: 6, m: 4 }); }
  sofa(47.4, 28.9, 3, 0, '#c9488a'); sofa(53, 28.9, 3, 0, '#3f7f93'); sofa(47.4, 22, 2.6, U, '#e08a4a'); bundar(47.4, 26.6, .6, .5, 0); bundar(53, 26.6, .6, .5, 0); bundar(54.4, 23, .5, .74, 3, '#e0b04a'); pot(44.9, 29.1, 1.1); pot(61.3, 21.8, 1.1);
  KTR.pekerja.push([56.9, 24.4, T], [50.4, 25.6, T]); KTR.sembunyi.push([60.4, 21.8], [60.3, 29.2], [45.2, 25.4], [55.6, 29.2]); KTR.barang.push([47.4, .5, 26.6], [53, .5, 26.6]);

  /* ---- lobi ---- */
  for (const x of [7.2, 14.7, 22.2]) { K('beton', x - .42, 0, 30.2, x + .42, KH, 31.04, '#6d686b', { s: 1.6, ao: .8 }); K(P, x - .45, 0, 30.17, x + .45, .14, 31.07, INKk); hal(x - .42, 30.2, x + .42, 31.04, KH); KTR.sembunyi.push([x + .8, 30.6], [x - .8, 30.6]); }
  K('kayu', 10.2, 0, 34.2, 15.8, 1.08, 34.9, '#a9764a', { s: 1.5, tepi: .014 }); K('beton', 10.1, 1.08, 34.1, 15.9, 1.14, 35, '#f0ebe0', { s: 1.5 }); K('kayu', 10.2, 0, 34.9, 10.9, 1.08, 36.2, '#a9764a', { s: 1.5 }); hal(10.2, 34.2, 15.8, 35, 1.12); hal(10.2, 35, 10.9, 36.2, 1.08); laptop(12, 1.14, 34.6, 0, 1); laptop(14.4, 1.14, 34.6, 0); botol(13.2, 1.14, 34.5); buku(15.3, 1.14, 34.5, .3);
  K('dinding', 9.6, 0, 37.1, 16.4, 2.9, 37.35, '#24405f', { s: 3 }); hal(9.6, 37.1, 16.4, 37.35, 2.9); papan('logo', 11.4, 2.05, 37.09, 3, U);
  sofa(3.4, 33, 2.6, U, '#3f7f93'); sofa(3.4, 36.4, 2.6, 0, '#e08a4a'); bundar(3.4, 34.7, .6, .45, 0); sofa(20.4, 33, 2.6, U, '#5f9a86'); sofa(20.4, 36.4, 2.6, 0, '#c9488a'); bundar(20.4, 34.7, .6, .45, 0); sofa(26.6, 36.4, 2.6, 0, '#a9adb4'); rak(24.6, 32.6, 27.4, 33, 1.9); rak(6.6, 38.4, 8.6, 38.8, 1.5); for (const [x, z] of [[1, 31], [1, 39], [8.6, 39.2], [17.6, 39.2], [28.2, 39.2], [28.2, 31], [17.2, 36.6]]) pot(x, z, 1.2);
  KTR.pekerja.push([13.2, 35.8, 0], [23.4, 34.6, B], [6.4, 34.8, B], [18.4, 38.4, 0]); KTR.sembunyi.push([13, 38.6], [15, 36], [26, 34], [2, 38.8], [8.4, 37.4], [26, 39]); KTR.barang.push([12.8, 1.14, 34.5], [3.4, .45, 34.7], [20.4, .45, 34.7]);

  /* ---- gudang: rak tinggi dan tumpukan dus ---- */
  for (const z of [32, 34.4, 36.8]) { rak(30.6, z, 34.4, z + .5, 2.3, 'dus'); rak(36, z, 37.6, z + .5, 2.3, 'dus'); } const dus = (x, z, s, n = 1) => { for (let i = 0; i < n; i++) J.di(x, 0, z, (g() - .5) * .3, () => { K('kayu', -s / 2, i * s * .82, -s / 2, s / 2, i * s * .82 + s * .8, s / 2, pick2(['#d9b27a', '#c79a5e', '#cfa668']), { s: 2, tepi: .012 }); K(P, -s / 2 - .003, i * s * .82, -.05, s / 2 + .003, i * s * .82 + s * .803, .05, '#efe2c0', { garis: false }); }); hal(x - s / 2 - .04, z - s / 2 - .04, x + s / 2 + .04, z + s / 2 + .04, n * s * .82); };
  dus(41, 32, .9, 2); dus(42.2, 32.2, .8, 1); dus(39.8, 37.6, .9, 3); dus(41, 37.9, .9, 1); dus(43, 38.6, .9, 2); dus(31, 39.1, .8, 2); dus(35.2, 39, .9, 1); dus(43.2, 33.2, .7, 1); K(P, 40.6, .14, 34.6, 42.2, .2, 35.6, '#4674a8', { tepi: .012 }); J.pipa(P, [42.2, .2, 34.7], [42.5, 1, 34.7], .02, abuS, { n: 5 }); J.pipa(P, [42.2, .2, 35.5], [42.5, 1, 35.5], .02, abuS, { n: 5 }); J.pipa(P, [42.5, 1, 34.7], [42.5, 1, 35.5], .02, abuS, { n: 5 }); KTR.gerak.push([40.6, 34.6, 42.5, 35.6, .5]);
  KTR.pekerja.push([39, 34, T], [33, 38.4, 0]); KTR.sembunyi.push([32.4, 33.5], [36.8, 35.8], [32.4, 35.8], [42, 39.2], [30.1, 38.4], [37, 38.4]); KTR.barang.push([41, .74, 37.9], [35.2, .74, 39], [35.2, .02, 34.6]);

  /* ---- taman dalam: kolam, pohon, bangku ---- */
  J.tabung('beton', 55, 0, 35, 1.7, .5, 1.75, '#cfc6b8', { n: 24, s: 1.4, tepi: .014 }); J.tabung(P, 55, .5, 35, 1.45, .515, 1.45, '#5fb8de', { n: 24, tepi: 0 }); J.tabung('beton', 55, .5, 35, .3, 1, .22, '#cfc6b8', { n: 14 }); J.tabung('beton', 55, 1, 35, .3, 1.1, .7, '#e2dacb', { n: 18 }); J.tabung(P, 55, 1.1, 35, .6, 1.115, .6, '#8fd6ef', { n: 18, tepi: 0 }); hal(53.4, 33.4, 56.6, 36.6, 1);
  const pohon = (x, z, s = 1) => { J.tabung('kayu', x, 0, z, .3 * s, .4, .36 * s, '#c9704a', { n: 14, s: 1.2 }); J.pipa('kayu', [x, .3, z], [x + .12 * s, 2 * s, z], .09 * s, '#8a5c38', { n: 8 }); for (const [a, b, q, r] of [[0, 2.3, 0, .72], [.5, 2, .2, .5], [-.45, 2.1, -.15, .52], [.1, 2.75, -.1, .5]]) J.bola(P, x + a * s, b * s, z + q * s, r * s, pick2(['#4f9a4a', '#3c8240', '#6cb255']), { k: [1, .8, 1], n: 12, m: 8 }); hal(x - .34 * s, z - .34 * s, x + .34 * s, z + .34 * s, 1.2); };
  pohon(50.6, 32.2, 1.1); pohon(59.6, 32.4, 1.15); pohon(51, 38, 1.1); pohon(59.4, 37.8, 1.2); for (const [x, z] of [[45, 31], [45, 39], [61.2, 35], [56.6, 39.2], [57, 31]]) pot(x, z, 1.4); for (const [x, z, r] of [[47.6, 38.8, 0], [55.4, 38.6, 0], [61, 33.4, B]]) sofa(x, z, 1.9, r, '#a9764a');
  KTR.pekerja.push([52.6, 36.8, T], [58.2, 34, B]); KTR.sembunyi.push([50, 33.2], [60.6, 31.4], [51.8, 39], [60.8, 38.8], [57.2, 35.8]); KTR.barang.push([47.6, .5, 38.6], [55.4, .5, 38.4], [58.6, .02, 35.4]);

  KTR.bom.push(['galon', 49, 9.2], ['galon', 47.4, 11], ['galon', 56.4, 29.2], ['galon', 9.4, 33.4], ['galon', 38.4, 32.6], ['galon', 49.2, 35], ['galon', 22.6, 38.8], ['apar', 57.2, 20.4], ['apar', 60.6, 30.6], ['apar', 29.7, 36.6], ['apar', 6.4, 31.4], ['apar', 44.6, 28.2]);
}
const abuS = '#8f959c';

/* ============================================================
   DINDING GALERI: potret laga kartun, foto asli, dan layar bergantian
   Foto asli ada di js/foto.js. Hapus baris foto.js dari index.html untuk mematikannya; kantor kembali memakai kartun saja.
   ============================================================ */
const SEMBOYAN = ['Tenang, tapi tidak lupa mandi', 'Sendal kiri, sendal kanan, gas!', 'Karet satu, peluru seribu', 'Gombal dulu, gelut kemudian', 'Tarik nada, tahan napas', 'Gorengan dijaga, kantor aman', 'Jangan ditinggal pas lagi sayang', 'Rambut on point, bidikan juga', 'Topi merah turun tangan'];
const WARNAPOSTER = [['#e5484d', '#ff8a4a'], ['#3b9a5f', '#8fd66a'], ['#2f86b8', '#6fd0ff'], ['#d98a1f', '#ffd23f'], ['#8b5fbf', '#ff8fb8'], ['#c9742b', '#ffb52e'], ['#4aa3ad', '#a6e8c8'], ['#4674a8', '#b0a0f0'], ['#b3262e', '#ff6a4a']];
const NAMAGEDUNG = ['RUANG SERVER', 'GALERI JAGOAN', 'RUANG KARAOKE', 'LOBI', 'GUDANG', 'TAMAN DALAM'], selNama = i => [520 + (i % 3) * 500, 690 + Math.floor(i / 3) * 96, 480, 88], SELGALERI = [520, 890, 1000, 124];
const fotoAsli = new Image(); let fotoAda = false; fotoAsli.onload = () => { fotoAda = true; if (kantorSiap && D3.hidup) teksturGaleri(true); }; if (window.FOTO_ASLI) fotoAsli.src = 'data:image/jpeg;base64,' + window.FOTO_ASLI.data;
/* gambar wajah asli jagoan ke-i mengisi kotak, tanpa mengubah fotonya */
function gbrAsli(c, i, x, y, w, h) { const f = window.FOTO_ASLI, a = f.w / f.h, b = w / h, sw = a > b ? f.h * b : f.w, sh = a > b ? f.h : f.w / b; c.drawImage(fotoAsli, (i % f.kol) * f.w + (f.w - sw) / 2, Math.floor(i / f.kol) * f.h + (f.h - sh) / 2, sw, sh, x, y, w, h); }
function gbrPoster(c, i, w, t, besar = 1) { /* potret laga kartun */
  const h = HEROES[i], [a, b] = WARNAPOSTER[i]; c.fillStyle = a; c.fillRect(0, 0, w, t); for (let k = 0; k < 16; k += 2) { const q = k / 16 * TAU; poly(c, [[w / 2, t * .44], [w / 2 + C(q) * w * 1.4, t * .44 + S(q) * w * 1.4], [w / 2 + C(q + .39) * w * 1.4, t * .44 + S(q + .39) * w * 1.4]], b, 0); }
  const r = new Rig(h.tampil), s = (i === 5 ? .72 : .92) * w / 246; r.play('pose'); r.t = .7; r.snap(); r.blink = 0; r.nextBlink = 9; r.p.turn = .2; r.p.lean = 0; r.draw(c, w / 2 - 14 * s, t * .38 + 376 * s * (h.tampil.h || 1), s, { shadow: false, weapon: h.senjata, aim: { x: 74, y: -262 }, aimAng: -.7, hand: 'fist' });
  c.fillStyle = INK; c.fillRect(0, t * .76, w, t * .24); text(c, h.nama.toUpperCase(), w / 2, t * .82, 40 * w / 246, { w: 800, col: '#ffd23f' }); const L = wrap(c, SEMBOYAN[i], w - 24, 21 * w / 246); L.slice(0, 2).forEach((l, k) => text(c, l, w / 2, t * .885 + k * 21 * w / 246, 21 * w / 246, { w: 700, col: '#fff' })); c.lineWidth = 8 * w / 246; c.strokeStyle = '#fff6dc'; c.strokeRect(0, 0, w, t);
}
function gbrBingkaiAsli(c, i, w, t) { /* foto asli dalam bingkai emas; tanpa label ejekan */
  if (!fotoAda) { gbrPoster(c, i, w, t); return; } c.fillStyle = '#d9a72f'; c.fillRect(0, 0, w, t); c.fillStyle = '#fff6dc'; c.fillRect(w * .04, w * .04, w * .92, t - w * .08); gbrAsli(c, i, w * .08, w * .08, w * .84, t * .72); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(w * .08, w * .08, w * .84, t * .72); text(c, HEROES[i].nama.toUpperCase(), w / 2, t * .855, 38 * w / 246, { w: 800, col: '#b3262e' }); text(c, 'JAGOAN DESSNARAM', w / 2, t * .925, 21 * w / 246, { w: 800, col: INK });
}
let slideKe = 0, slideT = 0, _gal, _sli;
/* layar pajangan: tiga kartun, lalu satu foto asli, bergantian */
function gbrSlide() { const cvs = _sli ||= mkCanvas(1024, 512), c = cvs.getContext('2d'); for (const m of [0, 1]) { const n = slideKe + m * 5, i = (n * 4 + m) % 9; c.save(); c.translate(m * 512, 0); c.beginPath(); c.rect(0, 0, 512, 512); c.clip(); c.fillStyle = '#16304e'; c.fillRect(0, 0, 512, 512); if (n % 4 === 3 && fotoAda) { gbrAsli(c, i, 0, 0, 512, 512); c.fillStyle = 'rgba(28,14,34,.72)'; c.fillRect(0, 424, 512, 88); text(c, HEROES[i].nama.toUpperCase(), 256, 456, 50, { w: 800, col: '#ffd23f' }); text(c, 'Jagoan asli Dessnaram', 256, 492, 26, { w: 700, col: '#fff' }); } else { c.translate(76, 0); gbrPoster(c, i, 360, 512); } c.restore(); } return cvs; }
function teksturGaleri(lagi) {
  const k = D3, cvs = _gal ||= mkCanvas(2048, 1024), c = cvs.getContext('2d'); c.fillStyle = '#3a2c24'; c.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 18; i++) { const [x, y, w, t] = selFoto(i); c.save(); c.beginPath(); c.rect(x, y, w, t); c.clip(); c.translate(x, y); i < 9 ? gbrPoster(c, i, w, t) : gbrBingkaiAsli(c, i - 9, w, t); c.restore(); }
  NAMAGEDUNG.forEach((s, i) => { const [x, y, w, h] = selNama(i); c.fillStyle = '#24303f'; c.fillRect(x, y, w, h); text(c, s, x + w / 2, y + h / 2 + 3, 54, { w: 800, col: '#ffe9b0' }); }); { const [x, y, w, h] = SELGALERI; c.fillStyle = '#c8282f'; c.fillRect(x, y, w, h); c.lineWidth = 8; c.strokeStyle = '#ffe9b0'; c.strokeRect(x + 8, y + 8, w - 16, h - 16); text(c, 'PAHLAWAN KANTOR DESSNARAM', x + w / 2, y + h / 2 + 4, 62, { w: 800, col: '#ffe9b0' }); }
  k.tek.galeri = k.tekstur(cvs, { mip: true, t: lagi ? k.tek.galeri : null }); k.tek.slide = k.tekstur(gbrSlide(), { mip: true, t: lagi ? k.tek.slide : null });
}
function putarSlide(dt) { slideT += dt; if (slideT < 4.5) return; slideT = 0; slideKe++; if (D3.hidup && D3.tek.slide) D3.tekstur(gbrSlide(), { mip: true, t: D3.tek.slide }); }
function pasangGaleri(J) {
  const U = Math.PI, B = -Math.PI / 2, T = Math.PI / 2, bidang = (mat, q, SW, SH, x, y, z, ry, w, col) => { const h = w * q[3] / q[2], e = .8, uv = [[(q[0] + e) / SW, (q[1] + q[3] - e) / SH], [(q[0] + q[2] - e) / SW, (q[1] + q[3] - e) / SH], [(q[0] + q[2] - e) / SW, (q[1] + e) / SH], [(q[0] + e) / SW, (q[1] + e) / SH]]; J.di(x, y, z, -ry, () => { J.kotak('putih', -w / 2 - .03, -h / 2 - .03, -.05, w / 2 + .03, h / 2 + .03, -.004, col); J.segi(mat, [-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], '#ffffff', { uv, garis: false, terang: 1 }); }); };
  const kartun = (i, x, z, r, w = .8, y = 1.66) => bidang('galeri', selFoto(i), 2048, 1024, x, y, z, r, w, '#2b2c33'), asli = (i, x, z, r, w = .8, y = 1.66) => bidang('galeri', selFoto(9 + i), 2048, 1024, x, y, z, r, w, '#c9963a'), nama = (i, x, z, r, w = 1.7, y = 2.62) => bidang('galeri', selNama(i), 2048, 1024, x, y, z, r, w, '#2b2c33'), layar = (m, x, y, z, r, w) => bidang('slide', [m * 512, 0, 512, 512], 1024, 512, x, y, z, r, w, '#2b2c33');
  /* galeri: tiga sekat, dua sisi, empat potret besar tiap sisi */
  let n = 0; for (const x of [48.6, 53, 57.4]) for (const m of [-1, 1]) for (let k = 0; k < 4; k++) { const z = 13.55 + k * 1.37, i = (n * 2 + (m > 0 ? 1 : 0)) % 9; (n % 3 === 2 ? asli : kartun)(i, x + m * .1, z, m > 0 ? T : B, 1.08, 1.62); n++; }
  for (let i = 0; i < 9; i++) if (i < 4 || i > 5) (i % 4 === 3 ? asli : kartun)(i, 44.12, [11.6, 12.7, 13.4, 16.3, 0, 0, 17.4, 18.5, 19.4][i] - (i === 2 ? 1.75 : 0), T, .86); bidang('galeri', SELGALERI, 2048, 1024, 53.2, 2.7, 20.89, U, 5.6, '#c9963a'); [2, 5, 8, 1, 4].forEach((i, k) => (k % 2 ? asli : kartun)(i, 53.4 + k * 1.25, 20.89, U, .9, 1.55)); [0, 3, 6].forEach((i, k) => kartun(i, 45.6 + k * 1.3, 20.89, U, .9, 1.55)); [7, 5, 3, 8, 0].forEach((i, k) => (k === 2 ? asli : kartun)(i, 50.4 + k * 1.3, 10.11, 0, .9));
  /* layar pajangan yang berganti gambar */
  layar(0, 14.6, 1.72, 37.09, U, 1.7); layar(1, 61.88, 1.75, 25.5, B, 2.4); layar(0, 33.4, 1.8, 30.11, 0, 1.5); layar(1, 26.8, 1.75, 7.38, U, 1.1); layar(0, 43.89, 1.75, 11.8, B, 1.3);
  /* pilar lobi, gudang, karaoke, server */
  [[7.2, 1, 5], [14.7, 7, 2], [22.2, 4, 6]].forEach(([x, a, b]) => { kartun(a, x, 30.18, U, .7, 1.7); asli(b, x, 31.06, 0, .7, 1.7); }); [6, 2, 8].forEach((i, k) => kartun(i, 29.11, 31.2 + k * .95 + (k > 1 ? 4.6 : 0), T, .78)); [3, 0].forEach((i, k) => (k ? asli : kartun)(i, 28.88, 32.4 - k * .95, B, .78)); [4, 7, 1, 3].forEach((i, k) => (k === 1 ? asli : kartun)(i, 53.2 + k * 1.1, 21.11, 0, .82)); [5, 0].forEach((i, k) => kartun(i, 45 + k, 29.88, U, .8)); [8, 2].forEach((i, k) => kartun(i, 51 + k * 1.1, 9.89, U, .8)); [1, 6].forEach((i, k) => (k ? asli : kartun)(i, 44.11, 3.4 + k, T, .8)); [5, 7, 4].forEach((i, k) => (k === 1 ? asli : kartun)(i, 31.6 + k * 1.05, 29.88, U, .78));
  /* papan nama ruang di atas pintu */
  nama(0, 43.88, 7.4, B); nama(0, 48, 10.12, 0, 1.6); nama(1, 43.88, 14.8, B); nama(1, 48, 9.88, U, 1.6); nama(1, 51, 21.12, 0, 1.6); nama(2, 51, 20.88, U, 1.6, 2.2 + .2); nama(2, 43.88, 23.2, B); nama(3, 19, 29.99, 0, 2.2, 3.3); nama(3, 19, 29.97, U, 2.2, 3.3); nama(4, 39.3, 29.88, U); nama(4, 28.88, 34.7, B); nama(5, 52.3, 29.92, U); nama(5, 43.92, 35.1, B);
}
