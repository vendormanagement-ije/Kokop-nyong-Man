'use strict';
/* ============================================================
   MODE BALAPAN: kejar mobil Kokop-nyong Man
   v = laju (m/dtk), hp = ketahanan mobilnya, jarak = panjang jalan (m),
   baris = jarak antar halangan (m), cium = jeda jurus Cium Manjah (dtk)
   ============================================================ */
const BALAPAN = [
  { nama: 'JALAN KOTA', sub: 'Awas Angkot Ngetem!', v: 29, hp: 150, jarak: 3300, baris: 37, dua: .24, cium: 7.5, ranjau: .25, sapu: 0, benih: 3, bukit: 5, isi: ['mobil', 'motor', 'angkot', 'lawan', 'bajaj', 'bakso', 'lubang', 'orang', 'kucing', 'kerucut', 'galian', 'tidur', 'ayam'] },
  { nama: 'JALAN KAMPUNG', sub: 'Sapi Juga Mau Lewat', v: 32, hp: 195, jarak: 4000, baris: 34, dua: .3, cium: 6.5, ranjau: .4, sapu: 1.5, benih: 11, bukit: 11, isi: ['truk', 'motor', 'sapi', 'kambing', 'bebek', 'ayam', 'durian', 'genangan', 'lubang', 'sayur', 'orang', 'lawanmotor', 'mobil', 'tidur'] },
  { nama: 'JALAN MALAM', sub: 'Pengejaran Terakhir', v: 35, hp: 235, jarak: 4700, baris: 31, dua: .36, cium: 5.6, ranjau: .45, sapu: 2, ganda: true, benih: 23, bukit: 8, isi: ['mobil', 'truk', 'lawan', 'lawanmotor', 'motor', 'angkot', 'galian', 'nasgor', 'kucing', 'orang', 'lubang', 'genangan', 'kerucut', 'bajaj', 'tidur'] }
];
const FB = 900, HB = 430, KT = 3.4, KZ = 6, SG = 3, JALUR = [-3.9, 0, 3.9], LBR = 6; // kamera, panjang segmen, lebar jalan
const NYAWA_B = 6;
const TEMA = [
  { rmp: ['#a9a4a0', '#9d9894'], asp: ['#75737a', '#6f6d74'], tp: ['#f2ecdc', '#d8443c'], gr: '#f7f1dd', kabut: '#dfeadf' },
  { rmp: ['#7fae52', '#74a349'], asp: ['#8a7f78', '#837871'], tp: ['#efe3c4', '#a9774a'], gr: '#f3e8c8', kabut: '#fbd9a4' },
  { rmp: ['#2c3350', '#282e49'], asp: ['#43435a', '#3e3e54'], tp: ['#e9dfc4', '#7a3f8f'], gr: '#ffe28a', kabut: '#3b2f63' }
];
let R = null;

/* ---------- jalan: tikungan dan tanjakan ---------- */
function buatJalan(q) {
  const g = rng(q.benih), n = Math.ceil(q.jarak / SG) + 260, K = [], Y = []; let y = 0; const tambah = (len, k, h) => { const y0 = y; for (let i = 0; i < len; i++) { const u = i / len; K.push(k * smooth(Math.min(u, 1 - u) * 3)); Y.push(y0 + h * smooth(u)); } y = y0 + h; };
  tambah(26, 0, 0); while (K.length < n) { const r = g(), s = g() < .5 ? -1 : 1; tambah(26 + Math.floor(g() * 34), r < .25 ? 0 : s * (.022 + g() * .034), clamp((g() - .5) * 2 * q.bukit, -14 - y, 14 - y)); } return { K, Y, n };
}
const tinggi = z => { const u = Math.max(0, z / SG), i = Math.floor(u), Y = R.jl.Y; return lerp(Y[Math.min(i, Y.length - 1)], Y[Math.min(i + 1, Y.length - 1)], u - i); };
const belok = z => R.jl.K[clamp(Math.floor(z / SG), 0, R.jl.n - 1)] || 0;

function campur(a, b, t) { const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})`; }
const _pal = []; function palet(li) { if (_pal[li]) return _pal[li]; const T = TEMA[li], o = []; for (let i = 0; i < 12; i++) { const t = Math.pow(i / 11, 1.6) * .85, m = q => campur(q, T.kabut, t); o.push({ rmp: T.rmp.map(m), asp: T.asp.map(m), tp: T.tp.map(m), gr: m(T.gr), trt: m(li === 1 ? '#b99a6b' : li ? '#4a4a68' : '#c4bdb2') }); } return _pal[li] = o; }

/* ---------- langit per level ---------- */
const _lgt = [];
function langit(li) {
  if (_lgt[li]) return _lgt[li]; const w = 2400, cv = mkCanvas(w, 760), c = cv.getContext('2d'), g = rng(40 + li), s = c.createLinearGradient(0, 0, 0, 470); [['#4fa3d8', '#b5e0ec', '#fdf0cf'], ['#e8743c', '#f7b257', '#ffe6ae'], ['#120c2e', '#3a2360', '#a2487c']][li].forEach((k, i) => s.addColorStop(i / 2, k)); c.fillStyle = s; c.fillRect(0, 0, w, 760); const T = TEMA[li];
  if (li === 2) { for (let i = 0; i < 150; i++) ell(c, g() * w, g() * 330, .8 + g() * 1.8, .8 + g() * 1.8, 'rgba(255,248,220,.85)'); ell(c, 1500, 130, 84, 84, 'rgba(255,240,190,.2)'); ell(c, 1500, 130, 62, 62, '#fff1c4', 4); ell(c, 1480, 118, 12, 10, '#ecd79c'); ell(c, 1520, 148, 8, 7, '#ecd79c'); }
  if (li === 1) { ell(c, 700, 300, 170, 170, 'rgba(255,244,190,.35)'); ell(c, 700, 300, 104, 104, '#fff3bd', 0); }
  if (li < 2) for (let i = 0; i < 7; i++) cloud(c, 150 + i * 340, 70 + g() * 160, .7 + g() * .7);
  if (li === 1) { for (const [col, h, y] of [['#a8708a', 190, 440], ['#7a7f78', 120, 446], ['#5f8f56', 62, 452]]) { c.beginPath(); c.moveTo(0, 760); for (let x = 0; x <= w; x += 20) c.lineTo(x, y - h * (.5 + .5 * S(x / w * TAU * 3 + h) * C(x / w * TAU * 2 + h * 2))); c.lineTo(w, 760); c.closePath(); fs(c, col, 4); } }
  else for (let lap = 0; lap < 2; lap++) for (let x = 0; x < w - 50; ) { const bw = 60 + g() * 80, h = (lap ? 60 : 130) + g() * (lap ? 90 : 190), col = li ? ['#2b2450', '#1e1a3c'][lap] : ['#93bccb', '#78a4b8'][lap], X = Math.min(x, w - bw); c.fillStyle = col; c.fillRect(X, 446 - h, bw, 330); c.fillStyle = shade(col, -.16); c.fillRect(X + bw * .7, 446 - h, bw * .3, 330); c.fillStyle = li ? 'rgba(255,220,120,.8)' : 'rgba(255,252,226,.6)'; for (let a = 0; a < bw / 18 - 1; a++) for (let b = 0; b < h / 22 - 1; b++) if (g() > (li ? .5 : .35)) c.fillRect(X + 7 + a * 18, 456 - h + b * 22, 8, 10); x += bw + g() * 26 - 8; }
  const k = c.createLinearGradient(0, 330, 0, 470); k.addColorStop(0, alpha(T.kabut, 0)); k.addColorStop(1, alpha(T.kabut, .9)); c.fillStyle = k; c.fillRect(0, 330, w, 430); return _lgt[li] = cv;
}

/* ---------- pinggir jalan ---------- */
const TK = [['TOKO MAJU', '#d8503c', '#e3c08c'], ['BENGKEL CINTA', '#3f86bd', '#cfd8c4'], ['FOTOKOPI', '#48a06b', '#e6b39a'], ['PANGKAS RAMBUT', '#b0559a', '#bfd0dc'], ['PULSA & GALON', '#e08a2e', '#e9d79b'], ['LAUNDRY WANGI', '#3aa6ad', '#d8c3d4']];
const PG = {
  ruko: j => spr('ruko' + j, 520, 640, c => rukoDpn(c, TK[j][2], TK[j][1], TK[j][0], j + 2), .7), pohon: j => pohonSp(j + 1), kelapa: () => spr('kelapa', 460, 580, kelapa, .75), lampu: () => spr('lampu', 330, 720, c => tiangLampu(c, false), .7), lampum: () => spr('lampum', 520, 730, c => tiangLampu(c, true), .7), rumah: j => spr('rumah' + j, 430, 350, c => rumah(c, ['#efe2c0', '#bfd9d4', '#e9c0a8'][j]), .8), teh: () => spr('teh', 520, 190, kebunTeh, .8), tenda: () => spr('tenda', 370, 290, tenda, .9),
  iklan: j => spr('iklan' + j, 460, 490, c => papanIklan(c, ...[['ANTI KOKOP', 'Masker isi 50', '#2f86b8'], ['KOPI DEVI', 'Bikin Melek!', '#a0623a'], ['DESSNARAM', 'Lowongan Direktur', '#1f3d6b']][j]), .8)
};
function hias(li, i, s) { // benda tetap di segmen ke-i, sisi s
  const h = Math.abs(Math.imul(i * 2 + (s > 0 ? 1 : 0) + li * 977, 2654435761) >> 8) % 997;
  if (li === 0) { if (i % 14 === 5) return [PG.lampu(), 7.1, -s]; if (i % 3 === (s > 0 ? 1 : 2)) return h % 9 === 0 ? [PG.iklan(h % 3), 10.5, 1, 1.3] : h % 4 === 0 ? [PG.pohon(h % 3), 9.6, 1, 1.3] : [PG.ruko(h % 6), 12.4 + h % 3 * .4, 1, 1.6]; }
  else if (li === 1) { if (i % 3 === (s > 0 ? 0 : 2)) { const k = h % 9; return k < 3 ? [PG.kelapa(), 8.6 + h % 4, h % 2 ? 1 : -1] : k < 5 ? [PG.teh(), 11, 1] : k < 7 ? [PG.pohon(h % 3), 9.5 + h % 5, 1] : k === 7 ? [PG.rumah(h % 3), 12.6, 1, 1.35] : [PG.iklan(h % 3), 10.5, 1]; } }
  else { if (i % 9 === 4) return [PG.lampum(), 7.1, -s]; if (i % 3 === (s > 0 ? 1 : 2)) return h % 5 === 0 ? [PG.tenda(), 10, 1, 1.3] : h % 7 === 1 ? [PG.iklan(h % 3), 10.5, 1, 1.3] : [PG.ruko(h % 6), 12.6, 1, 1.6]; }
  return null;
}

/* ---------- halangan: w = setengah lebar (m), lompat = bisa dilompati, blok = menahan tembakan ---------- */
const fz = (e, n) => Math.floor(R.t * n + e.sd * 9) % 4, hewan = (n, w, h, fn, lj) => e => { const f = fz(e, lj); return spr(n + f, w, h, c => fn(c, f / 4 * TAU), 1.15, 10); };
const WRN = ['#3f7fb5', '#d8452e', '#e9e2d0', '#4f8f5a', '#e0a030'];
const JENIS = {
  mobil: { w: .95, blok: 1, vz: 12, s: e => spr('mblB' + e.j, 230, 170, c => mobilBlk(c, WRN[e.j], 'B ' + (1200 + e.j * 37) + ' KK')) }, lawan: { w: .95, blok: 1, vz: -7, s: e => spr('mblD' + e.j, 230, 170, c => mobilDpn(c, WRN[e.j], 'D ' + (2100 + e.j * 41) + ' OK')) },
  angkot: { w: 1.0, blok: 1, vz: 7, s: e => spr('akt' + e.j, 240, 245, c => angkotBlk(c, ['#2c8fb8', '#3b9a5f', '#c9503a', '#2c8fb8', '#3b9a5f'][e.j])) }, truk: { w: 1.25, blok: 1, vz: 10, s: e => spr('trk' + e.j % 3, 290, 320, c => trukBlk(c, ['#d9a441', '#4a8fae', '#8fae5a'][e.j % 3], ['PUTUS CINTA|SUDAH BIASA', 'ANTI KOKOP CLUB', 'JAGA JARAK|JAGA PIPI'][e.j % 3])) },
  bajaj: { w: .7, blok: 1, vz: 9, s: () => spr('bajaj', 160, 190, bajajBlk) },
  motor: { w: .5, blok: 1, vz: 15, s: e => spr('mtrB' + e.j % 3, 190, 230, c => motorOrg(c, false, [WARGA.ojek, WARGA.proyek, { ...WARGA.kacamata, hat: 'helm', hatCol: '#d8452e' }][e.j % 3], ['#3da35d', '#d23b35', '#2f78b7'][e.j % 3]), 1.4) }, lawanmotor: { w: .5, blok: 1, vz: -6, s: e => spr('mtrD' + e.j % 3, 190, 230, c => motorOrg(c, true, [WARGA.ojek, WARGA.proyek, { ...WARGA.kacamata, hat: 'helm', hatCol: '#d8452e' }][e.j % 3], ['#3da35d', '#d23b35', '#2f78b7'][e.j % 3]), 1.4) },
  bakso: { w: 1.0, blok: 1, vz: 0, s: () => spr('bakso', 290, 270, gerobakAda) }, sayur: { w: 1.0, blok: 1, vz: 0, s: () => spr('gsayur', 250, 260, c => gerobakMini(c, 'SAYUR', '#4f9a55', c => { for (let i = 0; i < 9; i++) ell(c, -76 + i * 19, -122 - i % 2 * 9, 14, 13, ['#58a854', '#e5382f', '#f0922e'][i % 3], 3); })) }, nasgor: { w: 1.0, blok: 1, vz: 0, s: () => spr('gnasgor', 250, 260, c => gerobakMini(c, 'NASI GORENG', '#d8302c', c => { ell(c, -36, -122, 34, 15, '#33363e', 4); ell(c, -36, -127, 26, 8, '#e0922e'); rr(c, 24, -142, 44, 28, 5); fs(c, '#c5ccd2', 3); })) },
  lubang: { w: .85, lompat: 1, datar: 1, vz: 0, ringan: 1, kata: 'JEGLUK!', s: () => spr('lubang', 290, 230, lubang) }, genangan: { w: 1.1, lompat: 1, datar: 1, vz: 0, ringan: 1, licin: 1, kata: 'BYURRR!', s: () => spr('genangan', 320, 210, genangan) }, tidur: { w: 9, lompat: 1, datar: 1, vz: 0, ringan: 1, kata: 'JEDUG!', s: () => spr('tidur', 1310, 170, polisiTidur, .6) },
  kerucut: { w: .4, lompat: 1, vz: 0, ringan: 1, kata: 'PLETAK!', s: () => spr('kerucut', 80, 90, kerucut) }, galian: { w: 1.35, blok: 1, vz: 0, s: () => spr('galian', 310, 135, galian) }, durian: { w: .65, lompat: 1, vz: 0, kata: 'ADUH DURI!', s: () => spr('durian', 140, 110, durian) },
  orang: { w: .55, hidup: 1, vz: 0, vx: 1.5, s: e => pejalan(['bapak', 'ibu', 'mahasiswi', 'peci', 'dasi'][e.j], Math.floor(R.t * 9 + e.sd * 6) % 6) },
  kucing: { w: .4, hidup: 1, lompat: 1, vz: 0, vx: 2.6, s: hewan('kcg', 120, 95, kucing, 14) }, ayam: { w: .35, hidup: 1, lompat: 1, vz: 0, vx: 2.1, s: hewan('aym', 100, 95, ayam, 14) }, bebek: { w: .8, hidup: 1, lompat: 1, vz: 0, vx: 1.1, s: hewan('bbk', 180, 80, bebek, 9) }, kambing: { w: .65, hidup: 1, vz: 0, vx: 1.6, s: hewan('kmb', 180, 155, kambing, 10) }, sapi: { w: 1.15, hidup: 1, blok: 1, vz: 0, vx: .7, s: hewan('spi', 280, 205, sapi, 6) },
  peti: { w: .75, bonus: 1, vz: 0, s: () => spr('peti', 120, 120, peti, 1.5) }, turbo: { w: 1.2, bonus: 1, datar: 1, vz: 0, s: () => spr('turbo', 240, 320, c => { rr(c, -105, -300, 210, 290, 16); fs(c, '#2f3f8f', 8); for (let i = 0; i < 3; i++) poly(c, [[-80, -40 - i * 85], [0, -110 - i * 85], [80, -40 - i * 85], [80, -80 - i * 85], [0, -150 - i * 85 + 8], [-80, -80 - i * 85]], ['#ffd23f', '#ffb02e', '#ff7a2f'][i], 4); }) }, ranjau: { w: .7, lompat: 1, vz: 0, kata: 'MUACH!', s: () => spr('ranjau', 140, 100, ranjau, 1.4, 10) }
};

/* ---------- mulai ---------- */
function newBalap(li, hi, score = 0) {
  Fx.clear(); const q = BALAPAN[li], w = WEAPONS[HEROES[hi].senjata]; R = { li, hi, q, w, score, start: score, jl: null, t: 0, phase: 'intro', pt: 0, pos: 30, v: 0, x: 0, vx: 0, y: 0, vy: 0, hp: NYAWA_B, inv: 0, ammo: w.mag, rel: 0, cd: 0, fire: 0, turbo: 0, licin: 0, tameng: 0, pedas: 0, shake: 0, splat: 0, merah: 0, combo: 0, best: 0, shotN: 0, hitN: 0, nyaris: 0, E: [], shots: [], words: [], baris: 170, petiZ: 105, padZ: 330, arah: 0, hitung: 9, tipT: 0, ringan: 1, kendur: 1, P: [], alat: [], alatT: -9, bakso: 0, nyala: 0,
    k: { gap: 11, x: 0, tx: 0, hp: q.hp, max: q.hp, st: 'jalan', t: q.cium * .8, L: [], rig: new Rig(KOKOP), putar: 0, lt: 2, v: 0, mt: 12, M: null } };
  R.jl = buatJalan(q); R.k.rig.play('ejek'); R.k.rig.snap(); langit(li); palet(li); for (let i = -2; i < 3; i++) { sprKart(hi, i); sprKart(hi, i, 1); } sprMobilK(); // semua gambar disiapkan di balik layar transisi, supaya tidak tersendat saat balapan
  for (const k of [...q.isi, 'peti', 'turbo', 'ranjau']) for (let j = 0; j < 5; j++) for (let f = 0; f < (JENIS[k].hidup ? 6 : 1); f++) JENIS[k].s({ k, J: JENIS[k], j, sd: f / (k === 'orang' ? 6 : 9) + .01 });
}
ANIM.semprot = (r, t) => ({ hx: S(t * 40) * 2, hy: 6, lean: .06, head: .12, aLs: 1.2, aLe: .7, aRs: -1.2, aRe: -.7, fLx: 34, fRx: -34, pucker: 1.6, brow: .9, turn: .12, f: 22, z: .7 });

function munculkan(k, x, z, o = {}) { const J = JENIS[k], e = { k, J, x, z, vx: 0, vz: J.vz, j: Math.floor(rand(5)), sd: rand(), y: 0, vy: 0, ...o }; if (J.hidup) { const d = o.d || (Math.random() < .5 ? 1 : -1), t = (z - R.pos) / Math.max(15, R.q.v); e.vx = J.vx * d; e.x = x - e.vx * t; } R.E.push(e); return e; }
function isiJalan() {
  const jauh = R.pos + 225, akhir = R.q.jarak - 40;
  while (R.baris < jauh) { const z = R.baris; R.baris += R.q.baris * rand(.8, 1.3) * R.ringan; if (z > akhir) continue; const J = [0, 1, 2].sort(() => Math.random() - .5), n = Math.random() < R.q.dua ? 2 : 1; for (let i = 0; i < n; i++) { let k; do { k = pick(R.q.isi); } while (k === R.lalu || i && (k === 'tidur' || k === 'batang' || JENIS[k].hidup)); R.lalu = k; munculkan(k, k === 'tidur' ? 0 : k === 'batang' ? (Math.random() < .5 ? -3 : 3) : JALUR[J[i]] + rand(-.4, .4), z + i * 3); if (k === 'tidur' || k === 'batang') break; if (k === 'kerucut') for (let m = 1; m < 3; m++) munculkan(k, JALUR[J[i]] + m * .9 - .9, z + m * 3); } }
  while (R.petiZ < jauh) { if (R.petiZ < akhir) for (const x of JALUR.filter(() => Math.random() < .72)) munculkan('peti', x, R.petiZ); R.petiZ += rand(85, 125); } while (R.padZ < jauh) { if (R.padZ < akhir) munculkan('turbo', pick(JALUR), R.padZ); R.padZ += rand(300, 430); }
}

/* ---------- proyeksi: rel = jarak di depan gokart ---------- */
const PJ = { ox: new Float64Array(120), ey: new Float64Array(120), n: 0, fr: 0, ox6: 0, cy: 0, cx: 0 };
function siapkanProyeksi() {
  const cam = R.pos - KZ, b = Math.floor(cam / SG), fr = cam / SG - b, n = KUAL > 2 ? 52 : KUAL > 1 ? 62 : 78; let x = 0, dx = -(R.jl.K[Math.max(0, b)] || 0) * fr;
  for (let i = 0; i <= n + 1; i++) { PJ.ox[i] = x; PJ.ey[i] = R.jl.Y[clamp(b + i, 0, R.jl.Y.length - 1)]; x += dx; dx += R.jl.K[clamp(b + i, 0, R.jl.n - 1)]; }
  PJ.b = b; PJ.fr = fr; PJ.n = n; PJ.cx = R.x * .82; PJ.cy = tinggi(R.pos) + KT + R.y * .25; PJ.ox6 = 0; const u = KZ / SG + fr, i = Math.floor(u); PJ.ox6 = lerp(PJ.ox[i], PJ.ox[i + 1], u - i);
}
function pj(x, rel, y = 0) { const z = Math.max(1, rel + KZ), u = Math.min(PJ.n, z / SG + PJ.fr), i = Math.floor(u), f = u - i, k = FB / z; return [W / 2 + (x + lerp(PJ.ox[i], PJ.ox[i + 1], f) - PJ.ox6 - PJ.cx) * k, HB + (PJ.cy - lerp(PJ.ey[i], PJ.ey[i + 1], f) - y) * k, k]; }

/* ---------- tembakan ---------- */
function tembakB(otomatis) {
  const r = R, w = r.w, k = r.k; if (r.cd > 0 || r.rel > 0 || r.phase !== 'main') return; if (r.ammo <= 0) { r.rel = w.rl; Snd.play('isi'); return; }
  r.ammo--; r.cd = w.cd; r.fire = r.nyala = 1; r.shotN++; if (!r.ammo) { r.rel = w.rl; }
  const kp = pj(k.x, k.gap, 1.6), mnc = pj(r.x, .4, 1.5 + r.y); let t = null; const rj = r.E.filter(e => (e.k === 'ranjau' || e.k === 'drum') && !e.kena && e.z - r.pos > 2 && e.z - r.pos < k.gap + 30);
  if (otomatis) { const m = rj.find(e => (e.k === 'ranjau' || Math.abs(e.z - r.pos - k.gap) < 10) && Math.abs(e.x - r.x) < 1.3 && e.z - r.pos < 26); t = m ? { e: m } : Math.abs(k.x - r.x) < 3.1 ? { k: 1 } : { x: r.x, rel: 40 }; }
  else { const jr = (p, q = 0) => Math.hypot(In.x - p[0], In.y - p[1]) - q; const m = rj.find(e => jr(pj(e.x, e.z - r.pos, .4)) < 75); if (jr(kp, 120 * kp[2] / 60) < w.rad + (Pt.touch ? 90 : 34)) t = { k: 1 }; else if (m) t = { e: m }; else t = { sx: In.x, sy: In.y }; }
  if (t.k) { const hal = r.E.filter(e => e.J.blok && !e.kena && e.z - r.pos > 2 && e.z - r.pos < k.gap - 1.5 && Math.abs(lerp(r.x, k.x, (e.z - r.pos) / k.gap) - e.x) < e.J.w * .8).sort((a, b) => a.z - b.z)[0]; if (hal) t = { e: hal, blok: 1 }; }
  r.shots.push({ t: 0, d: w.t + .07, x0: mnc[0] + 30, y0: mnc[1], x1: 0, y1: 0, r: rand(TAU), tg: t }); arahkan(r.shots[r.shots.length - 1]); Snd.play(w.sfx); Fx.ring(mnc[0] + 30, mnc[1], 22, w.col); r.shake = Math.max(r.shake, w.dmg * 1.6);
}
function arahkan(q) { const t = q.tg, r = R, p = t.k ? pj(r.k.x, r.k.gap, 1.7) : t.e ? pj(t.e.x, t.e.z - r.pos, t.blok ? 1 : .4) : t.sx !== undefined ? [t.sx, t.sy] : pj(t.x, t.rel, 1); q.x1 = p[0]; q.y1 = p[1]; }
function mendarat(q) {
  const r = R, t = q.tg, w = r.w, k = r.k, x = q.x1, y = q.y1; Fx.ring(x, y, 34, w.col); if (w.sfx === 'air' || w.sfx === 'gelembung') Fx.wet(x, y, 6, w.col); if (w.sfx === 'bantal') Fx.feather(x, y);
  if (t.e) { if (t.e.k === 'drum' && !t.e.kena) { r.hitN++; ledakDrum(t.e); return; } if (t.blok) { Fx.star(x, y, 4, '#d8c7a4'); Fx.word('TERHALANG!', x, y - 30, 42, '#cbb894', { l: .45 }); r.combo = 0; } else if (!t.e.kena) { t.e.kena = t.e.mati = 1; r.hitN++; tambahSkor(80, x, y); Fx.wet(x, y, 14, '#ff9aa5'); Fx.word('PLOP!', x, y - 20, 54, '#ff7d86', { l: .5 }); Snd.play('kena'); } return; }
  if (!t.k || r.phase !== 'main') { r.combo = 0; return; }
  const d = (q.dmg || w.dmg) * (r.pedas > 0 ? 2 : 1) * (k.oli > 0 ? 1.4 : 1); k.hp -= d; k.goyang = 1; k.rig.damage = clamp(1 - k.hp / k.max); r.hitN++; r.combo++; r.best = Math.max(r.best, r.combo); tambahSkor(Math.round(60 * d * (1 + Math.min(r.combo, 20) * .1) / 10) * 10, x, y - 60); Fx.star(x, y, 7); Snd.play('kena'); Fx.add({ x, y, l: .16, s: 90, k: 'sinar', col: '#ffd98a', vr: 0 }); for (let i = 0; i < 4; i++) Fx.add({ x, y, vx: rand(-420, 420), vy: rand(-420, 80), g: 900, l: .35, s: 5, k: 'bara', col: '#ffe08a' }); if (k.st === 'jalan') { k.rig.play('kena'); k.rig.at = 0; }
  if (r.combo % 3 === 1 || w.dmg > 1.5) Fx.word(pick(['PLAK!', 'BUK!', 'DUAK!', 'PRANG!', 'BRAK!']), x + rand(-90, 90), y - 70, 62, '#ff7a2f', { l: .6 }); if (k.hp <= 0) menangB();
}
const tambahSkor = (n, x, y) => { R.score += n; R.words.push({ s: '+' + n, x, y, l: .8 }); };

/* ---------- kejadian ---------- */
function lukaB(kata, berat = true) {
  const r = R; if (r.inv > 0 || r.phase !== 'main') return false; const p = pj(r.x, 0, 1.6); if (r.tameng) { r.tameng = 0; r.inv = 1.2; Fx.word('DITAHAN MASKER!', p[0], p[1] - 90, 60, '#6cc4ea'); Snd.play('puff'); return false; }
  r.combo = 0; r.inv = 1.8; r.shake = berat ? 30 : 16; r.turbo = 0; Fx.word(kata, p[0], p[1] - 110, 92, '#ff5a4f'); getar(berat ? 140 : 60); if (berat) { r.hp--; r.merah = 1; if (r.hp <= 0) kalahB('Gokart mogok! Nyawa habis.'); } return true;
}
function kalahB(why) { if (R.phase !== 'main') return; R.phase = 'kalah'; R.pt = 0; R.why = why; Snd.music(null); Snd.play('kalah'); R.k.st = 'jalan'; R.k.L = []; R.k.rig.play('ejek'); }
function menangB() { const r = R, k = r.k; r.phase = 'menang'; r.pt = 0; k.hp = 0; k.L = []; k.st = 'mogok'; k.rig.play('setrum'); r.shake = 34; Snd.music(null); Snd.play('ko'); Snd.play('rem'); const p = pj(k.x, k.gap, 2.4); Fx.word('BRAAAKK!', p[0], p[1] - 60, 150, '#ffb52e', { l: 1.5 }); Fx.ledak(p[0], p[1] + 60, 1.7); Snd.play('ledak'); r.kilat = .8; r.P = []; k.oli = k.api = 0; k.dor = 0; }
function tabrak(e) {
  const r = R, J = e.J, p = pj(e.x, 1, .8);
  if (J.bonus) { e.kena = e.mati = 1; if (e.k === 'turbo') { r.turbo = 1.7; Snd.play('turbo'); Fx.word('TURBO!', p[0], p[1] - 170, 84, '#ffb52e'); tambahSkor(50, p[0], p[1] - 90); return; } beriPeti(p); return; }
  if (J.mental) { e.kena = 1; r.vy = 9.2; r.y = Math.max(r.y, .02); Snd.play('mental'); Fx.word('BOIIING!', p[0], p[1] - 150, 84, '#6fd0ea'); tambahSkor(70, p[0], p[1] - 60); return; }
  if (r.inv > 0) return; e.kena = 1; if (J.meledak) { e.mati = 1; Fx.ledak(p[0], p[1] - 60, 1.3); Snd.play('ledak'); r.kilat = .5; if (lukaB(J.kata)) r.v *= .3; return; }
  if (J.hidup) { e.vy = 7; e.vx = (e.x < r.x ? -1 : 1) * 7; e.kaget = 1; const ok = lukaB(pick(['HAMPIR NABRAK!', 'REM MENDADAK!'])); Snd.play('rem'); if (ok) { r.v *= .3; Snd.play(e.k === 'orang' ? 'woi' : e.k); } const a = pj(e.x, 3, 2.3); Fx.word({ orang: 'WOI!!', kucing: 'MEONG!', ayam: 'PETOK!', bebek: 'KWEK!', kambing: 'MBEEEK!', sapi: 'MOOO!', soang: 'NGAAAK!' }[e.k], a[0] + (e.x < r.x ? -150 : 150), a[1] - 60, 62, '#fff2c2'); return; }
  if (J.licin) { if (lukaB(J.kata, false)) { r.licin = 1.1; Fx.wet(p[0], p[1], 26, '#8fd3ea'); Snd.play('air'); r.v *= .75; } return; }
  if (J.ringan) { if (lukaB(J.kata, false)) { r.v *= e.k === 'kerucut' || J.enteng ? .8 : .5; Snd.play(e.k === 'kerucut' || J.enteng ? 'kena' : 'jegluk'); if (e.k === 'kerucut' || J.enteng) { e.vy = 6; e.vx = rand(-5, 5); } else r.vy = 2.4; } return; }
  if (e.k === 'ranjau') e.mati = 1; if (lukaB(J.kata || pick(['BRAKK!', 'GUBRAK!', 'JEDUARR!']))) { r.v *= .22; Snd.play(e.k === 'ranjau' ? 'chup' : 'tabrak'); if (e.k === 'ranjau') r.splat = 1; Fx.star(p[0], p[1], 12); if (e.k === 'ranjau') Fx.puff(p[0], p[1], .8, '#ffb8c6'); else Fx.ledak(p[0], p[1] - 40, .75); if (J.vz > 0) e.vz += 9; }
}

/* ---------- Kokop-nyong Man di mobilnya ---------- */
function updKokop(dt) {
  const r = R, k = r.k, q = r.q, marah = k.hp < k.max * .5; k.goyang = damp(k.goyang || 0, 0, 8, dt);
  if (r.phase === 'menang') { k.v = damp(k.v, 0, 1.4, dt); k.gap = Math.max(7.5, k.gap + (k.v - r.v) * dt); k.putar = Math.min(1, r.pt / 1.1); if (k.dor < 4 && r.pt > .3 + k.dor * .32) { k.dor++; const p = pj(k.x + rand(-1.3, 1.3), k.gap, rand(.5, 1.8)); Fx.ledak(p[0], p[1], rand(.6, 1.1)); Snd.play('ledak'); r.shake = 18; } k.rig.play(r.pt < 1 ? 'setrum' : 'takut'); k.rig.update(dt, 0, 1); if (Math.random() < dt * 13) { const p = pj(k.x, k.gap, 1.5), m = Math.random() < .5 ? -1 : 1; Fx.add({ x: p[0] + m * rand(70, 150), y: p[1], vx: rand(-40, 40), vy: rand(-190, -80), l: rand(.6, 1.2), s: rand(22, 44), k: 'puff', col: pick(['#4a4452', '#6a6472', '#8a8492']) }); } return; }
  if (r.phase === 'kalah') { k.v = q.v * 1.3; k.gap += (k.v - r.v) * dt; k.rig.update(dt, 0, 1); return; }
  if (r.phase === 'intro') { k.rig.update(dt, 0, 1); return; }
  k.v = damp(k.v, q.v * (k.gap < 9 ? 1.12 : k.gap < 12.5 ? 1 : k.gap < 26 ? .9 : .8), 2.5, dt); k.gap = clamp(k.gap + (k.v - r.v) * dt, 6.6, 70);
  updMonsterB(dt); if (k.oli > 0) { k.oli -= dt; k.v = damp(k.v, q.v * .72, 3, dt); k.x = clamp(k.x + S(r.t * 7) * 5 * dt, -4.8, 4.8); k.mir = S(r.t * 13) * .2; k.st = 'jalan'; k.L = []; k.rig.play('takut'); k.rig.update(dt, 0, 1); return; } if (k.rig.name === 'takut') k.rig.play('ejek');
  // pindah jalur dan menghindari halangan
  k.lt -= dt; if (k.lt <= 0 && k.st === 'jalan') { k.lt = rand(1.6, 3.4); k.tx = rand(-4.2, 4.2); } const kz = r.pos + k.gap, ada = r.E.filter(e => !e.J.bonus && !e.J.datar && e.z > kz - 2 && e.z < kz + 24); if (ada.some(e => Math.abs(e.x - k.tx) < e.J.w + 1.7)) { const c = [-4.4, -2.2, 0, 2.2, 4.4].filter(x => !ada.some(e => Math.abs(e.x - x) < e.J.w + 1.6)).sort((a, b) => Math.abs(a - k.x) - Math.abs(b - k.x)); if (c.length) k.tx = c[0]; } const ox = k.x; k.x += clamp(k.tx - k.x, -6.5 * dt, 6.5 * dt); k.mir = damp(k.mir || 0, (k.x - ox) / dt * .02, 8, dt);
  k.t -= dt; k.mt -= dt; const kd = r.kendur;
  if (k.st === 'jalan') { if (k.rig.name === 'kena' && k.rig.at > .4 || k.rig.name === 'semprot') k.rig.play(pick(['ejek', 'cool']));
    if (k.mt <= 0 && k.t > .4 && k.gap < 28 && kz < q.jarak - 60) mulaiMonsterB(); else if (k.t <= 0 && k.gap < 32 && kz < q.jarak - 60) { if (Math.random() < q.ranjau) { k.t = q.cium * .55 * kd; k.rig.play('lempar'); k.rig.at = 0; munculkan('ranjau', k.x, kz - 1.5); if (r.li > 0) munculkan('ranjau', clamp(k.x + (k.x > 0 ? -3.6 : 3.6), -4.6, 4.6), kz - 2.5); Snd.play('ranjau'); const p = pj(k.x, k.gap, 3); Fx.word('RANJAU BIBIR!', p[0], p[1] - 40, 52, '#ff7d86', { l: .8 }); } else { mulaiManjah(); } } }
  else if (k.st === 'bidik' || k.st === 'cium') updManjah(dt);
  k.rig.update(dt, 0, 1);
}

/* ---------- pembaruan tiap frame ---------- */
function updBalap(dt) {
  const r = R, q = r.q; r.t += dt; r.pt += dt; Fx.update(dt); r.words.forEach(a => { a.l -= dt; a.y -= 60 * dt; }); r.words = r.words.filter(a => a.l > 0); for (const n of ['inv', 'cd', 'turbo', 'licin', 'pedas']) r[n] = Math.max(0, r[n] - dt); r.shake = damp(r.shake, 0, 8, dt); r.splat = Math.max(0, r.splat - dt * .75); r.merah = Math.max(0, r.merah - dt * 1.5); r.fire = damp(r.fire, 0, 16, dt); r.nyala = damp(r.nyala, 0, 9, dt);
  if (r.phase === 'intro') { const n = Math.ceil(4.6 - r.pt); if (r.pt > 1.9 && n < r.hitung && n > 0) { r.hitung = n; if (n < 4) Snd.play('awas'); } if (r.pt > 4.5) { r.phase = 'main'; r.pt = 0; r.v = q.v * .55; r.k.v = q.v; Snd.play('turbo'); r.turbo = .8; } }
  const mn = r.phase === 'main', luar = Math.abs(r.x) > LBR - .5, vt = mn ? q.v * (r.turbo > 0 ? 1.38 : 1) * (luar ? .6 : 1) * (In.rem ? .55 : 1) : 0; r.v = r.v < vt ? Math.min(vt, r.v + (r.turbo > 0 ? 34 : 13) * dt) : damp(r.v, vt, r.phase === 'menang' ? 1.7 : 2.2, dt); if (mn || r.v > .3) r.pos = Math.min(q.jarak + 400, r.pos + r.v * dt);
  const mv = mn ? (In.right ? 1 : 0) - (In.left ? 1 : 0) : 0, lk = r.v / q.v; r.vx = damp(r.vx, mv * 9.2 * Math.min(1, .35 + lk), r.licin > 0 ? 1.6 : 10, dt); r.x += (r.vx - belok(r.pos) / .05 * 1.3 * lk + (r.licin > 0 ? S(r.t * 9) * 3 : 0)) * dt; r.x = clamp(r.x, -6.9, 6.9); r.arah += belok(r.pos) * r.v * dt * 7;
  if (luar && mn && Math.random() < .5) { r.shake = Math.max(r.shake, 4); const p = pj(r.x, 0); Fx.add({ x: p[0] + rand(-120, 120), y: p[1], vx: rand(-60, 60), vy: rand(-90, -20), l: .4, s: rand(12, 24), k: 'puff', col: '#d9c7a0' }); }
  if (In.roll) { In.roll = false; if (mn && r.y <= 0) { r.vy = 6.4; r.y = .01; Snd.play('lompat'); } } if (r.y > 0 || r.vy > 0) { r.vy -= 17 * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.shake = Math.max(r.shake, 5); const p = pj(r.x, 0); for (const m of [-1, 1]) Fx.add({ x: p[0] + m * 110, y: p[1], vx: m * 120, vy: -40, l: .35, s: 24, k: 'puff', col: '#e8dcc0' }); } }
  if (r.turbo > 0 && Math.random() < .8) { const p = pj(r.x, 0, .35 + r.y); for (const m of [-39, 39]) Fx.add({ x: p[0] + m, y: p[1], vx: rand(-40, 40), vy: rand(60, 190), l: .24, s: rand(14, 24), k: 'api' }); }
  if (r.rel > 0) { r.rel -= dt; if (r.rel <= 0) { r.ammo = r.w.mag; Snd.play('siap'); } } if (In.reload) { In.reload = false; if (r.rel <= 0 && r.ammo < r.w.mag) { r.rel = r.w.rl; Snd.play('isi'); } }
  siapkanProyeksi(); if (mn) { isiJalan(); if (In.fire || In.tap) tembakB(false); else if (In.auto || otomatis() && Math.abs(r.k.x - r.x) < 2.6 && r.k.gap < 34) tembakB(true); } In.tap = false;
  updKokop(dt); updAlat(dt); for (const s of r.shots) { s.t += dt; arahkan(s); if (s.t >= s.d) { s.mati = 1; mendarat(s); } } r.shots = r.shots.filter(s => !s.mati);
  for (const e of r.E) {
    if (r.phase !== 'intro') { e.z += e.vz * dt; e.x += e.vx * dt; } if (e.kaget || e.vy || e.y > 0) { e.vy -= 16 * dt; e.y = Math.max(0, e.y + e.vy * dt); if (!e.y) { e.vy = 0; if (e.kaget) e.vx *= .9; } }
    if (e.J.kejar && !e.kaget && e.z - r.pos < 48 && e.z > r.pos) { e.vx = clamp((r.x - e.x) * 1.6, -2.6, 2.6); if (!e.bunyi) { e.bunyi = 1; Snd.play('soang'); } }
    const rel = e.z - r.pos; if (rel < 40 && !e.klakson && (e.k === 'lawan' || e.k === 'truk' || e.k === 'angkot' || e.k === 'bus') && Math.abs(e.x - r.x) < 1.8 && mn) { e.klakson = 1; Snd.play('klakson'); }
    if (mn && !e.kena && !e.J.hias && rel < 1.3 && rel > -1.5) { const d = Math.abs(e.x - r.x), udara = e.J.lompat && r.y > .28; if (d < e.J.w + .72 && !udara) tabrak(e); else if (udara && d < e.J.w + .72 && !e.lwt) { e.lwt = 1; tambahSkor(60, W / 2, 620); Fx.word('LOMPAT!', pj(r.x, 0)[0], 560, 54, '#8fe08a', { l: .5 }); } else if (rel < 0 && !e.lwt && !e.J.bonus && d < e.J.w + 1.45) { e.lwt = 1; r.nyaris++; Snd.play('wus'); tambahSkor(50, pj(e.x, 0)[0], 700); Fx.word('NYARIS!', pj(e.x, 0)[0], 640, 50, '#8fe08a', { l: .5 }); } }
    if (rel < -KZ + 1) e.mati = 1;
  }
  r.E = r.E.filter(e => !e.mati); if (mn) { r.tipT += dt; if (r.pos + r.k.gap > q.jarak) kalahB('Kokop-nyong Man lolos ke luar kota!'); } Snd.mesin(r.phase === 'intro' ? .25 + Math.abs(S(r.t * 5)) * .25 : r.v / q.v, r.phase === 'kalah' || r.phase === 'menang' && r.pt > 2 ? 0 : 1);
}

/* ---------- gambar ---------- */
function gbrDatar(c, s, x, y, k, z) { const q = k / 100, h = s.h * q * Math.min(1, KT / z); c.drawImage(s.cv, x - s.w / 2 * q, y - h, s.w * q, h); }
function drawBalap(c) {
  const r = R, li = r.li, T = TEMA[li], P = palet(li), k = r.k; siapkanProyeksi(); c.save(); if (r.shake > .4) c.translate(S(r.t * 91) * r.shake * .5, C(r.t * 77) * r.shake * .5);
  const L = langit(li), lx = ((-r.arah - PJ.cx * 6) % 2400 + 2400) % 2400, ly = clamp((tinggi(r.pos + 60) - tinggi(r.pos)) * -7, -90, 90); for (let x = lx - 2400; x < W; x += 2400) c.drawImage(L, x, HB - 446 + ly - 40, 2400, 800); c.fillStyle = P[11].rmp[0]; c.fillRect(-40, HB + 70 + ly, W + 80, H);
  // titik tepi segmen
  const n = PJ.n, X = [], Y = [], K = [], sk = cv.width / W; for (let i = 0; i <= n; i++) { const z = Math.max(1, (i - PJ.fr) * SG), q = FB / z; K[i] = q; X[i] = W / 2 + (PJ.ox[i] - PJ.ox6 - PJ.cx) * q; Y[i] = Math.round((HB + (PJ.cy - PJ.ey[i]) * q) * sk) / sk; }
  const lap = []; for (const e of r.E) { const i = Math.floor((e.z - r.pos + KZ) / SG + PJ.fr); if (i >= 0 && i < n) (lap[i] ||= []).push([e.z, () => gbrHalangan(c, e)]); }
  const ki = Math.floor((k.gap + KZ) / SG + PJ.fr); if (ki < n) (lap[ki] ||= []).push([r.pos + k.gap, () => gbrKokop(c)]); const gi = Math.floor(KZ / SG + PJ.fr); (lap[gi] ||= []).push([r.pos, () => gbrGokart(c)]);
  const kp = (a, b, i, y0, y1, col) => { c.beginPath(); c.moveTo(X[i] + a * K[i], y0); c.lineTo(X[i] + b * K[i], y0); c.lineTo(X[i + 1] + b * K[i + 1], y1); c.lineTo(X[i + 1] + a * K[i + 1], y1); c.closePath(); c.fillStyle = col; c.fill(); };
  for (let i = n - 1; i >= 0; i--) {
    const s = PJ.b + i, y0 = Y[i] + 1, y1 = Y[i + 1], a = Math.floor(s / 3) & 1, p = P[Math.min(11, Math.floor(i / n * 12))];
    if (y1 < y0 && y1 < H + 60) { c.fillStyle = p.rmp[a]; c.fillRect(-60, y1, W + 120, y0 - y1 + 1); kp(-LBR - 1.9, LBR + 1.9, i, y0, y1, p.trt); kp(-LBR - .45, LBR + .45, i, y0, y1, p.tp[s & 1]); kp(-LBR, LBR, i, y0, y1, p.asp[a]); if (i < 30) { for (const m of JALUR) for (const w of [-.95, .95]) kp(m + w - .2, m + w + .2, i, y0, y1, 'rgba(20,14,30,.07)'); if (s % 19 < 2) kp(-5 + s % 7, -2.6 + s % 7, i, y0, y1, 'rgba(20,14,30,.13)'); kp(LBR - 1.1, LBR, i, y0, y1, 'rgba(20,14,30,.1)'); } if (s % 4 < 2) for (const m of [-1.95, 1.95]) kp(m - .09, m + .09, i, y0, y1, p.gr); if (i < 34) { kp(-LBR + .3, -LBR + .45, i, y0, y1, p.gr); kp(LBR - .45, LBR - .3, i, y0, y1, p.gr); } }
    if (i > 1) for (const m of [-1, 1]) { const h = hias(li, s, m); if (h) { const x = X[i] + m * h[1] * K[i]; if (Math.abs(x - W / 2) < W / 2 + h[0].w * K[i] / 110) { if (i > n - 9) c.globalAlpha = (n - i) / 9; gbrBayang(c, h[0], x, Y[i], K[i] * (h[3] || 1), h[2], .8); gbr(c, h[0], x, Y[i], K[i] * (h[3] || 1), h[2]); if (li === 2 && i % 9 !== 0 && h[1] === 7.1 && K[i] > 6) cahaya(c, x - m * 1.2 * K[i], Y[i] - 5.8 * K[i], K[i] * 3.4, '#ffd98a', .55); c.globalAlpha = 1; } } }
    if (s === Math.floor(r.q.jarak / SG) || s === 26) gbr(c, spr('gpr' + (s === 26 ? 'A' : 'Z'), 1760, 660, c => gapura(c, s === 26 ? 'AYO KEJAR KOKOP-NYONG MAN!' : 'SAMPAI JUMPA LAGI'), .7), X[i], Y[i], K[i]);
    if (lap[i]) lap[i].sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
  }
  if (li === 2) { const g = c.createRadialGradient(W / 2, 1000, 60, W / 2, 900, 760); g.addColorStop(0, 'rgba(255,236,160,.2)'); g.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = g; c.fillRect(0, 300, W, 780); }
  gbrSuasana(c, li); gbrManjah(c); gbrMonsterB(c); gbrAlat(c); for (const q of r.shots) if (q.bola) { const u = q.t / q.d, x = lerp(q.x0, q.x1, u), y = lerp(q.y0, q.y1, u), z = lerp(19, 9, u); line(c, lerp(q.x0, q.x1, Math.max(0, u - .3)), lerp(q.y0, q.y1, Math.max(0, u - .3)), x, y, z, 'rgba(255,200,120,.6)'); ell(c, x, y, z, z, '#a9755a', 4); ell(c, x - z * .3, y - z * .3, z * .3, z * .25, '#e8c4aa'); } else drawShot(c, q, r.w, HEROES[r.hi].senjata);
  if (r.turbo > 0 || r.v > r.q.v * 1.05) { c.save(); c.globalAlpha = .5; const g = rng(Math.floor(r.t * 24)); for (let i = 0; i < 26; i++) { const a = g() * TAU, d = 620 + g() * 200; line(c, W / 2 + C(a) * d * 1.25, 500 + S(a) * d * .8, W / 2 + C(a) * (d + 300) * 1.3, 500 + S(a) * (d + 300) * .85, 5, '#fff'); } c.restore(); }
  Fx.draw(c); for (const q of r.words) { c.globalAlpha = Math.min(1, q.l * 3); text(c, q.s, q.x, q.y, 40, { col: '#fff6c9', out: 9, w: 800 }); c.globalAlpha = 1; } c.restore();
  if (r.splat > 0) { c.save(); c.globalAlpha = Math.min(1, r.splat * 1.4) * .85; const q = rng(4); for (let i = 0; i < 6; i++) { c.save(); c.translate(200 + q() * (W - 400), 180 + q() * 620 + (1 - r.splat) * 130); c.rotate(q() - .5); drawLips(c, 1.7 + q() * 2); c.restore(); } c.restore(); }
  c.drawImage(vignette(), 0, 0, W, H); if (r.merah > 0) { c.globalAlpha = Math.min(1, r.merah * 1.5); c.drawImage(tepiMerah(), 0, 0, W, H); c.globalAlpha = 1; }
}
function gbrHalangan(c, e) {
  const rel = e.z - R.pos, z = rel + KZ; if (z < 1.6) return; const p = pj(e.x, rel, 0), s = e.J.s(e); if (z < 5) c.globalAlpha = clamp((z - 1.6) / 3.4); if (e.J.datar) gbrDatar(c, s, p[0], p[1], p[2], z);
  else { const px = e.J.hidup && e.k !== 'orang' && e.k !== 'sapi' ? 1.35 : 1.08, fl = e.J.hidup && e.vx < 0 ? -1 : 1; if (e.k === 'peti' || e.k === 'drum') cahaya(c, p[0], p[1] - .6 * p[2], p[2] * 1.5, e.k === 'peti' ? '#ffd76a' : '#ff5a3a', .34 + S(R.t * 6 + e.sd * 9) * .14); gbrBayang(c, s, p[0], p[1], p[2] * px, fl, e.y > 0 ? .6 : 1); const b = e.k === 'peti' ? .25 + S(R.t * 4 + e.sd * 9) * .12 : 0, jg = e.J.vz ? S(R.t * 30 + e.sd * 9) * .012 : 0; gbr(c, s, p[0], p[1] - (e.y + b + jg) * p[2], p[2] * px, fl); if (R.li === 2) gbrLampu(c, e, p[0], p[1], p[2]); }
  if (e.J.hidup && !e.kaget && rel > 14 && rel < 75 && Math.abs(e.x) < 7) { const a = p[1] - (e.k === 'orang' || e.k === 'sapi' ? 2.5 : 1.7) * p[2]; poly(c, [[p[0], a - 34], [p[0] + 24, a + 8], [p[0] - 24, a + 8]], '#ffd23f', 5); text(c, '!', p[0], a - 7, 30, { x: 1, w: 400 }); } c.globalAlpha = 1;
}
function gbrKokop(c) {
  const r = R, k = r.k, p = pj(k.x, k.gap, 0), q = p[2] * 1.5, jg = S(r.t * 34) * .012 * (r.phase === 'menang' ? 0 : 1); gbrBayang(c, sprMobilK(), p[0], p[1], q); c.save(); c.translate(p[0], p[1]); const sp = k.st === 'mogok' ? S(k.putar * Math.PI * 3) * .13 * (1 - k.putar) : 0; c.rotate((k.mir || 0) + S(r.t * 60) * (k.goyang || 0) * .06 + sp);
  c.save(); c.beginPath(); c.rect(-3 * q, -6 * q, 6 * q, 5.22 * q); c.clip(); const s = q / 244 * 1.06; if (k.st !== 'mogok') auraHitam(c, 0, .3 * q, s * .9, k.rig); k.rig.paint(c, 0, .28 * q, s, { shadow: false, hand: 'open' }, true); c.restore(); gbr(c, sprMobilK(), 0, jg * q, q); if (r.li === 2) for (const m of [-.84, .84]) cahaya(c, m * q, -.78 * q, q * .6, '#ff3a50', .8); c.restore();
  if (r.phase === 'main' && k.hp < k.max * .5 && Math.random() < .25) Fx.add({ x: p[0] + rand(-40, 40), y: p[1] - q * .7, vx: rand(-30, 30), vy: rand(-120, -50), l: .6, s: rand(14, 26), k: 'puff', col: '#6a6472' });
}
function gbrGokart(c) {
  const r = R, p = pj(r.x, 0, 0), st = clamp(Math.round(r.vx / 9.2 * 2), -2, 2), k = p[2]; if (r.y > 0) ell(c, p[0], p[1], 104 * k / 100, 13 * k / 100, 'rgba(20,12,24,.35)'); gbrBayang(c, sprKart(r.hi, st), p[0] - r.y * k * .5, p[1], k * 1.05, 1, r.y > 0 ? .6 : 1); if (r.li === 2) for (const m of [-.5, .5]) { const a = pj(r.x + m, 2), b = pj(r.x + m * 5, 26); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] - b[2] * 1.8, b[1]); c.lineTo(b[0] + b[2] * 1.8, b[1]); c.closePath(); c.fillStyle = 'rgba(255,240,170,.09)'; c.fill(); } c.save(); if (r.inv > 0 && r.phase === 'main' && S(r.t * 38) > .2) c.globalAlpha = .5; c.translate(p[0], p[1] - r.y * k + S(r.t * 36) * 1.6 * (r.v / r.q.v)); c.rotate(r.vx * .008 + (r.licin > 0 ? S(r.t * 12) * .28 : 0)); const ny = r.nyala, z = k * 1.05 / 100; c.translate(-ny * 4, ny * 9); c.scale(1 + ny * .035, 1 - ny * .045); gbr(c, sprKart(r.hi, st, ny > .4 ? 1 : 0), 0, 0, k * 1.05); if (ny > .05) { cahaya(c, 8 * z, -130 * z, 110 * z, r.w.col, ny * .35); kilatLaras(c, 30 * z, -184 * z, -1.45, r.w.col, ny, z * .8); } if (r.tameng) { c.globalAlpha = .32 + S(r.t * 5) * .1; ell(c, 0, -120, 190, 190, '#8fd8f7', 6); } c.restore();
}

/* ---------- papan info ---------- */
const TIPS_B = [['A / D atau panah untuk belok, klik mobilnya untuk menembak', 'Panah untuk belok, tahan TEMBAK saat sejalur dengannya'], ['SPASI untuk melompati lubang, hewan kecil, dan ranjau bibir', 'LOMPAT untuk melewati lubang, hewan kecil, dan ranjau bibir'], ['Jalur penuh love = CIUM MANJAH! Cepat pindah jalur', 'Jalur penuh love = CIUM MANJAH! Cepat pindah jalur'], ['Tabrak kotak ?: rudal, bom, dan petir langsung keluar!', 'Tabrak kotak ?, lalu ketuk tombol besar untuk menembakkannya'], ['BIBIR MONSTER lebar sekali: lari ke arah panah hijau!', 'BIBIR MONSTER lebar sekali: lari ke arah panah hijau!'], ['Tembak drum merah saat dia dekat: DUAAR!', 'Tembak drum merah saat dia dekat: DUAAR!']];
function hudBalap(c) {
  const r = R, k = r.k; r.hpv = damp(r.hpv ?? 1, clamp(k.hp / k.max), 7, .016); r.hpl = damp(r.hpl ?? 1, clamp(k.hp / k.max), 2.2, .016);
  const zk = Pt.touch ? 1.18 : 1, zm = (x, f) => { c.save(); c.translate(x * (1 - zk), 0); c.scale(zk, zk); f(); c.restore(); }; // papan info lebih besar di HP
  zm(0, () => { panel(c, 96, 34, 372, 92); faceCircle(c, r.hi, 90, 80, 62); text(c, HEROES[r.hi].nama.toUpperCase(), 172, 60, 33, { al: 'left', w: 800 }); for (let i = 0; i < NYAWA_B; i++) heart(c, 188 + i * 46, 98, 18, i < r.hp); });
  zm(W / 2, () => { const bw = 640, bx = W / 2 - bw / 2; panel(c, bx - 16, 28, bw + 32, 118, '#2a2030'); text(c, 'MOBIL KOKOP-NYONG MAN', W / 2, 52, 28, { col: k.hp < k.max * .5 ? '#ff8f7a' : '#ffe9b0', w: 800 }); rr(c, bx, 70, bw, 28, 9); c.fillStyle = '#120c14'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffe9c0'; c.fillRect(bx, 70, bw * r.hpl, 28); c.fillStyle = '#e5333f'; c.fillRect(bx, 70, bw * r.hpv, 28); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx, 73, bw * r.hpv, 6); c.restore();
  const u = clamp(r.pos / r.q.jarak), v = clamp((r.pos + k.gap) / r.q.jarak); rr(c, bx, 116, bw, 12, 6); c.fillStyle = '#5a4a62'; c.fill(); rr(c, bx, 116, Math.max(12, bw * u), 12, 6); c.fillStyle = u > .8 ? '#ff6b4a' : '#6fd08a'; c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#fff' : INK; c.fillRect(bx + bw - 6, 110 + i * 8, 12, 8); } c.save(); c.translate(bx + bw * v + 14, 122); drawLips(c, .42); c.restore(); ell(c, bx + bw * u, 122, 11, 11, '#ffd23f', 4); });
  zm(W, () => { panel(c, W - 440, 34, 404, 92); text(c, 'SKOR', W - 416, 60, 28, { al: 'left', col: '#8a5a2a' }); text(c, String(r.score).padStart(6, '0'), W - 60, 62, 43, { al: 'right', w: 800 }); text(c, 'LAJU', W - 416, 101, 28, { al: 'left', col: '#8a5a2a' }); text(c, Math.round(r.v * 3.6) + ' km/jam', W - 60, 101, 33, { al: 'right', w: 800, col: r.turbo > 0 ? '#e5484d' : INK }); });
  const mg = r.w.mag, pw = Math.min(19, 330 / mg), aw = mg * pw + 44, ax = Pt.touch ? 124 : W - aw - 36, ay = Pt.touch ? 200 : H - 104; panel(c, ax, ay, aw, 68); if (r.rel > 0) { rr(c, ax + 18, ay + 38, aw - 36, 16, 6); c.fillStyle = '#c9b98f'; c.fill(); rr(c, ax + 18, ay + 38, (aw - 36) * (1 - r.rel / r.w.rl), 16, 6); c.fillStyle = '#e07a2f'; c.fill(); text(c, 'ISI ULANG', ax + aw / 2, ay + 21, 22, { w: 800 }); } else for (let i = 0; i < mg; i++) { rr(c, ax + 22 + i * pw, ay + 15, pw - 4, 38, 4); fs(c, i < r.ammo ? r.w.col : '#d9ceb0', 2.4); } text(c, r.w.nama, ax + aw - 4, ay - 20, 26, { al: 'right', col: '#fff', out: 7, w: 800 });
  if (r.combo > 2) sfxText(c, `COMBO x${r.combo}`, W - (Pt.touch ? 370 : 250), Pt.touch ? 218 : 182, 56, '#ffb52e', -.05, 1 + .06 * S(r.t * 16)); let by = 190; for (const [n, a] of [['sambal', r.pedas / 8], ['masker', r.tameng]]) if (a > 0) { ell(c, 76, by, 42, 42, '#fff6dc', 5); c.beginPath(); c.arc(76, by, 42, -1.57, -1.57 + TAU * a); c.lineWidth = 8; c.strokeStyle = '#e07a2f'; c.stroke(); c.save(); c.translate(76, by); drawDrop(c, n, .85); c.restore(); by += 104; }
  hudAlat(c); if (r.phase !== 'main') return; if (k.gap > 24) text(c, `JARAK ${Math.round(k.gap)} m: AYO KEJAR!`, W / 2, Pt.touch ? 216 : 196, 40, { col: '#ffd23f', out: 9, w: 800 });
  else if (r.li === 0) { const i = Math.floor(r.tipT / 6.5); if (i < TIPS_B.length) { const s = TIPS_B[i][Pt.touch ? 1 : 0], q = r.tipT % 6.5, z = Pt.touch ? 38 : 30, w = s.length * z / 2 + 80; c.save(); c.globalAlpha = Math.min(1, q * 4, (6.5 - q) * 4); const y = Pt.touch ? 192 : 166; panel(c, W / 2 - w / 2, y, w, z + 28, '#fbe39b', 10); text(c, s, W / 2, y + 15 + z / 2, z); c.restore(); } }
}

/* ---------- layar balapan & hasil ---------- */
const gagalB = [0, 0, 0];
function startBalap(i, score) { go('balap', () => { newBalap(i, hero, score); const n = Math.min(4, gagalB[i]); R.ringan = 1 + .1 * n; R.kendur = 1 + .15 * n; R.k.hp = R.k.max = Math.round(R.q.hp * (1 - .12 * n)); Save.d.main = (Save.d.main || 0) + 1; Save.put(); if (Save.d.main === 1) Online.sinkron(); Snd.music('balap'); }); }
function layarBalap(c, dt) {
  if (!paused) updBalap(dt); else Snd.mesin(0, 0); In.tap = false; drawBalap(c); bingkai(c, W - SA * 2, () => hudBalap(c)); const r = R;
  if (r.phase === 'intro') { const t = r.pt, a = t < 1.7 ? easeOut(t / .35) : 1 - smooth((t - 1.7) / .3), y0 = 540 - 175 * a, y1 = 540 + 175 * a; if (a > 0) { poly(c, [[-20, y0 + 26], [W + 20, y0 - 26], [W + 20, y1 - 26], [-20, y1 + 26]], '#2f86b8', 10); c.save(); c.clip(); dots(c, 'rgba(10,40,90,.35)', 0, 360, W, 360, 1.2); sfxText(c, `BALAPAN ${r.li + 1}: ${r.q.nama}`, W / 2 + (1 - easeOut(t / .5)) * -900, 500, 128, '#ffd23f', -.027); text(c, r.q.sub, W / 2 + (1 - easeOut(t / .5)) * 900, 622, 56, { col: '#fff', out: 10, rot: -.027, w: 800 }); c.restore(); } else { const n = Math.ceil(4.6 - t), u = (4.6 - t) % 1; if (n < 4 && n > 0) sfxText(c, n, W / 2, 470, 300, ['', '#59c06f', '#ffb52e', '#e5484d'][n], -.05, .8 + u * .4, Math.min(1, u * 3)); } }
  else if (r.phase === 'main' && r.pt < .9) sfxText(c, 'GAS POL!', W / 2, 430, 210, '#ffb52e', -.08, backOut(r.pt / .2), 1 - smooth((r.pt - .6) / .3));
  if (r.phase === 'main' && !paused && !Pt.touch) { c.save(); c.translate(In.x, In.y); for (const [lw, col] of [[11, INK], [5, '#fff']]) { c.beginPath(); c.arc(0, 0, 30 + r.fire * 10, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.moveTo(C(a) * 18, S(a) * 18); c.lineTo(C(a) * 42, S(a) * 42); } c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } ell(c, 0, 0, 5, 5, '#ff3d3d', 3); c.restore(); }
  if (r.phase === 'menang') { if (r.pt > 1.3 && !r.cel) { r.cel = 1; Snd.play('menang'); Fx.confetti(); } if (r.pt > 2.8) bingkai(c, TENGAH, () => hasilB(c, true)); } if (r.phase === 'kalah' && r.pt > 1.4) bingkai(c, TENGAH, () => hasilB(c, false));
  if (r.phase === 'main') Pt.touch ? button(c, W - 166 - SA, 170, 130, 118, 'II', () => paused = true, { size: 50, col: '#6a5a72' }) : button(c, W - 92, 146, 56, 56, 'II', () => paused = true, { size: 28, col: '#6a5a72' });
  if (paused) { btns = []; c.fillStyle = 'rgba(20,10,24,.62)'; c.fillRect(0, 0, W, H); sfxText(c, 'ISI BENSIN DULU', W / 2, 300, 130, '#ffd23f', -.04); button(c, W / 2 - 220, 450, 440, 100, 'LANJUT', () => paused = false, { main: true }); button(c, W / 2 - 220, 584, 440, 84, 'ULANGI LEVEL', () => startBalap(r.li, r.start), { col: '#2f86b8', size: 40 }); button(c, W / 2 - 220, 702, 440, 84, 'KE MENU', () => go('menu'), { col: '#6a5a72', size: 40 }); if (Pt.touch) button(c, W / 2 - 330, 820, 660, 84, otomatis() ? 'TEMBAK OTOMATIS: NYALA' : 'TEMBAK OTOMATIS: MATI', () => { Save.d.otomatis = !otomatis(); Save.put(); }, { col: '#d98a1f', size: 40 }); muteBtn(c); }
}
function hasilB(c, ok) {
  const g = R; btns = []; if (!g.res) { const ac = g.shotN ? Math.min(1, g.hitN / g.shotN) : 0, sisa = clamp(1 - g.pos / g.q.jarak), bon = ok ? Math.round(ac * 100) * 15 + g.hp * 300 + Math.round(sisa * 100) * 25 : 0; g.res = { t: 0, ac, bon, sisa, st: ok ? 1 + (g.hp >= 3 ? 1 : 0) + (g.hp >= 5 || g.hp >= 3 && sisa > .4 ? 1 : 0) : 0 }; g.score += bon; if (ok) Save.d.bukaB = Math.max(Save.d.bukaB || 0, Math.min(2, g.li + 1)); Save.d.skor = Math.max(Save.d.skor, g.score); const q = Save.d.papan[g.hi] ||= { b: 0, s: 0 }; if (ok) q.b++; q.s = Math.max(q.s, g.score); gagalB[g.li] = ok ? 0 : gagalB[g.li] + 1; Save.put(); Online.sinkron(); }
  const r = g.res; r.t += 1 / 60; const a = easeOut(r.t / .35); c.fillStyle = `rgba(20,10,24,${.55 * a})`; penuh(c); c.save(); c.translate(0, (1 - a) * 500); panel(c, 480, 190, 960, 720, '#fff6dc', 24); c.save(); rr(c, 480, 190, 960, 720, 24); c.clip(); dots(c, ok ? 'rgba(80,180,110,.22)' : 'rgba(230,80,70,.2)', 480, 420, 960, 490, 1.1); c.restore(); sfxText(c, ok ? 'MOBILNYA MOGOK!' : 'YAAH, KABUR!', W / 2, 226, 118, ok ? '#59c06f' : '#e5484d', -.035);
  if (ok) for (let i = 0; i < 3; i++) { const k = backOut((r.t - .4 - i * .25) / .3), on = i < r.st; c.save(); c.translate(W / 2 + (i - 1) * 150, 368 - (i === 1 ? 14 : 0)); c.scale(on ? k : 1, on ? k : 1); c.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 - Math.PI / 2, q = j % 2 ? 29 : 64; c.lineTo(C(b) * q, S(b) * q); } c.closePath(); fs(c, on ? '#ffc62e' : '#d9ceb0', 7); c.restore(); } else { text(c, g.why, W / 2, 352, 40, { col: '#b3262e', w: 800 }); text(c, 'Bensinnya menipis: percobaan berikutnya lebih mudah!', W / 2, 408, 34, { col: '#2f7d47', w: 800 }); }
  [['Akurasi', Math.round(r.ac * 100) + '%'], ['Nyaris nabrak', g.nyaris], ['Sisa jalan', Math.round(r.sisa * 100) + '%'], ['Combo terbaik', 'x' + g.best], ['Bonus', '+' + r.bon]].forEach((q, i) => { const y = 478 + i * 50; text(c, q[0], 590, y, 34, { al: 'left' }); text(c, q[1], 1330, y, 38, { al: 'right', w: 800 }); line(c, 590, y + 25, 1330, y + 25, 2, '#d9c79a'); }); text(c, 'SKOR', 590, 744, 44, { al: 'left', w: 800, col: '#b3262e' }); text(c, g.score, 1330, 744, 60, { al: 'right', w: 800, col: '#b3262e' }); c.restore(); if (r.t < .5) return;
  if (ok) button(c, 930, 800, 450, 88, g.li < 2 ? 'LEVEL BERIKUTNYA' : 'LIHAT ENDING', () => { if (g.li < 2) startBalap(g.li + 1, g.score); else go('komik', () => { finSkor = g.score; Snd.music('menu'); startKomik(TAMAT_BALAP, () => go('tamat')); }); }, { main: true, size: 42, col: '#3b9a5f' }); else button(c, 930, 800, 450, 88, 'COBA LAGI', () => startBalap(g.li, g.start), { main: true, size: 44 }); button(c, 540, 800, 330, 88, ok ? 'ULANGI' : 'GANTI HERO', () => ok ? startBalap(g.li, g.start) : go('pilih', () => lvSel = g.li), { size: 38, col: '#6a5a72' }); button(c, W / 2 - 170, 936, 340, 76, 'PAPAN SKOR', bukaPapan, { size: 38, col: '#d98a1f' });
}
