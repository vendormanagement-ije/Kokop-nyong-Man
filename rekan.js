'use strict';
/* ============================================================
   REKAN KANTOR & DINDING KARYAWAN
   Jagoan yang tidak dipilih menjadi orang kantor, ditambah karyawati acak.
   Potret kartun para jagoan dipasang di dinding: karyawan terbaik dan terburuk.
   ============================================================ */
/* alasan lucu di bawah potret; urutannya sama dengan HEROES */
const PIAGAM = [
  { baik: 'Tidak pernah panik, bahkan saat printer macet', buruk: 'Rapat lima menit jadi dua jam' },
  { baik: 'Sendalnya selalu siap untuk keadaan darurat', buruk: 'Ke rapat direksi pakai sendal jepit' },
  { baik: 'Mengetik lebih cepat daripada wifi', buruk: 'Karet gelang kantor hilang semua' },
  { baik: 'Galon tidak pernah kosong', buruk: 'Bilang OTW, padahal baru bangun' },
  { baik: 'Daftar lagu kantor paling asyik', buruk: 'Karaoke saat atasan menelepon' },
  { baik: 'Penjaga gorengan paling adil', buruk: 'Gorengan jatah rapat lenyap misterius' },
  { baik: 'Senyumnya menerangi satu lantai', buruk: 'Tidur siang sampai besok pagi' },
  { baik: 'Rambut paling aerodinamis', buruk: 'Sisiran 40 menit saat jam kerja' },
  { baik: 'Topinya pengganti lampu saat mati listrik', buruk: 'Topinya membuat alarm api berbunyi' }
];
const FOTO = { w: 246, h: 334, kol: 8 }, selFoto = i => [(i % FOTO.kol) * 254 + 4, Math.floor(i / FOTO.kol) * 340 + 2, FOTO.w, FOTO.h], PAPANNAMA = [[520, 690, 1000, 150], [520, 850, 1000, 150]];

function gbrFoto(c) {
  c.fillStyle = '#3a2c24'; c.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 18; i++) {
    const h = HEROES[i % 9], ok = i < 9, [x, y, w, t] = selFoto(i); c.save(); c.beginPath(); c.rect(x, y, w, t); c.clip(); c.translate(x, y); c.fillStyle = ok ? '#e2b13c' : '#8d8a86'; c.fillRect(0, 0, w, t); c.fillStyle = ok ? '#fff6dc' : '#e9e6e0'; c.fillRect(10, 10, w - 20, t - 20);
    c.save(); c.beginPath(); c.rect(16, 48, w - 32, 178); c.clip(); const g = c.createLinearGradient(0, 48, 0, 226); g.addColorStop(0, ok ? '#7cc7e8' : '#a9a49c'); g.addColorStop(1, ok ? '#d9f1f7' : '#d3cec4'); c.fillStyle = g; c.fillRect(16, 48, w - 32, 178); if (ok) { c.globalAlpha = .4; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; poly(c, [[w / 2, 150], [w / 2 + C(a) * 260, 150 + S(a) * 260], [w / 2 + C(a + .26) * 260, 150 + S(a + .26) * 260]], '#fff', 0); } c.globalAlpha = 1; } else { c.strokeStyle = 'rgba(70,64,58,.35)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) line(c, 16, 70 + k * 28, w - 16, 70 + k * 28, 3, 'rgba(70,64,58,.3)'); }
    const r = new Rig(h.tampil), s = i % 9 === 5 ? .8 : 1; r.play(ok ? 'pose' : 'takut'); r.t = .7; r.snap(); r.blink = 0; r.nextBlink = 9; if (!ok) { r.p.lean = 0; r.p.hx = 0; r.p.head = .1; r.p.open = .5; r.p.eye = 1.25; } r.p.turn = .2; r.p.lean = 0; r.draw(c, w / 2 - 6, 148 + 376 * s * (h.tampil.h || 1), s, { shadow: false }); if (!ok) { c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(140,126,106,.45)'; c.fillRect(16, 48, w - 32, 178); c.globalCompositeOperation = 'source-over'; } c.restore();
    c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(16, 48, w - 32, 178); c.fillStyle = ok ? '#c8282f' : '#4b4a50'; c.fillRect(10, 10, w - 20, 36); text(c, ok ? 'TERBAIK' : 'TERBURUK', w / 2, 30, 31, { w: 800, col: '#fff' });
    if (ok) { c.save(); c.translate(w - 40, 76); c.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 - Math.PI / 2, q = j % 2 ? 11 : 24; c.lineTo(C(b) * q, S(b) * q); } c.closePath(); fs(c, '#ffd23f', 4); c.restore(); } else { c.save(); c.translate(w / 2 + 38, 206); c.rotate(-.16); rr(c, -74, -17, 148, 34, 6); c.lineWidth = 4; c.strokeStyle = '#c8282f'; c.fillStyle = 'rgba(255,250,240,.85)'; c.fill(); c.stroke(); text(c, 'BERCANDA', 0, 2, 27, { w: 800, col: '#c8282f' }); c.restore(); }
    text(c, h.nama.toUpperCase(), w / 2, 246, 34, { w: 800, col: ok ? '#b3262e' : '#3a3a42' }); const L = wrap(c, PIAGAM[i % 9][ok ? 'baik' : 'buruk'], w - 34, 21); L.slice(0, 3).forEach((l, j) => text(c, l, w / 2, 273 + j * 20 - (L.length > 2 ? 3 : 0), 21, { w: 700, col: INK })); c.restore();
  }
  [['KARYAWAN TERBAIK', 'Bulan ini, bulan lalu, dan bulan depan', '#c8282f', '#ffe9b0'], ['KARYAWAN TERBURUK', 'Tetap kami sayang. Tolong kopinya diganti.', '#3b3c46', '#ffffff']].forEach((q, i) => { const [x, y, w, h] = PAPANNAMA[i]; c.fillStyle = q[2]; c.fillRect(x, y, w, h); c.lineWidth = 8; c.strokeStyle = q[3]; c.strokeRect(x + 10, y + 10, w - 20, h - 20); text(c, q[0], x + w / 2, y + 60, 82, { w: 800, col: q[3] }); text(c, q[1], x + w / 2, y + 118, 36, { w: 700, col: q[3] }); });
}
function pasangFoto(J) {
  const bidang = (q, x, y, z, ry, w, col) => { const h = w * q[3] / q[2], e = .8, uv = [[(q[0] + e) / 2048, (q[1] + q[3] - e) / 1024], [(q[0] + q[2] - e) / 2048, (q[1] + q[3] - e) / 1024], [(q[0] + q[2] - e) / 2048, (q[1] + e) / 1024], [(q[0] + e) / 2048, (q[1] + e) / 1024]]; J.di(x, y, z, -ry, () => { J.kotak('putih', -w / 2 - .025, -h / 2 - .025, -.05, w / 2 + .025, h / 2 + .025, -.004, col); J.segi('foto', [-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], '#ffffff', { uv, garis: false, terang: 1 }); }); }, foto = (i, x, z, ry = 0, y = 1.66, w = .74) => bidang(selFoto(i), x, y, z, ry, w, i < 9 ? '#c9963a' : '#4b4a50');
  /* dinding kehormatan di lorong utara */
  bidang(PAPANNAMA[0], 26.85, 2.52, 7.63, 0, 3.4, '#c9963a'); [5, 8, 0, 1].forEach((i, k) => foto(i, 25.4 + k * .97, 7.63)); bidang(PAPANNAMA[1], 20.95, 2.52, 7.63, 0, 3, '#4b4a50'); [6, 7, 2, 3].forEach((i, k) => foto(9 + i, 19.62 + k * .88, 7.63));
  /* sisi pilar yang masih kosong: setiap orang tampil sebagai yang terbaik dan yang terburuk */
  const U = Math.PI, B = -Math.PI / 2, T = Math.PI / 2, P = [[7.2, 14.2, [0, T, B]], [14.7, 14.2, [U, T, B]], [22.2, 14.2, [U, T, B]], [7.2, 23.6, [U, T, B]], [14.7, 23.6, [0, T, B]], [22.2, 23.6, [0, U, T]]], urut = [2, 14, 6, 9, 4, 17, 7, 10, 3, 13, 0, 11, 5, 12, 8, 15, 1, 16]; let n = 0; for (const [x, z, R] of P) for (const r of R) foto(urut[n++], x + S(r) * .445, z + C(r) * .445, r, 1.7, .7);
  /* ruang rapat, pantry, dan ruang direktur */
  foto(4, 18.88, 2.4, B); foto(16, 18.88, 3.5, B); foto(1, 40.6 - 1.5, .11, 0, 1.72); foto(12, 8.88, 2, B); foto(8, 8.88, 3.1, B);
}

/* ---------- orang yang lalu-lalang ---------- */
const DASAR_WANITA = ['karyawan', 'hijab', 'mahasiswi', 'ibu'];
function wanitaAcak(i) { const L = WARGA[DASAR_WANITA[i % 4]], q = { ...L, wanita: true, skin: pick(['#e3b086', '#dba67c', '#cf9768', '#e8bc94', '#c98f62']), top: pick(['#e7789a', '#4aa3ad', '#f0e4d0', '#8b6fc0', '#e59a3c', '#6f9e5b', '#5f8fc8']) }; if (L.hijab) q.hijab = pick(['#7fb7a8', '#d98aa0', '#8f86c4', '#d9a85c', '#5f7fa8']); else q.hairCol = pick(['#2a1c1a', '#1d191c', '#4a2c20', '#3a2320']); if (L.skirt) q.skirt = L.type === 'daster' ? q.top : pick(['#5d5478', '#3f4a5c', '#7a4a3c']); return q; }
/* rekan(n) = penampilan jagoan ke-n yang sedang tidak dimainkan */
const rekan = n => HEROES[(hero + 1 + n % (HEROES.length - 1)) % HEROES.length].tampil;
function susunWarga(hi, n, tahan = []) { const L = HEROES.map((h, i) => ({ look: h.tampil, nama: h.nama, i })).filter(q => q.i !== hi && !tahan.includes(q.i)), w = []; for (let i = 0; i < n - L.length; i++) w.push({ look: wanitaAcak(i) }); return [...L, ...w]; }
/* nama rekan di atas kepala saat dekat */
function labelRekan(c) { const g = G; if (g.phase !== 'main') return; for (const w of g.warga) { if (w.zom || w.st === 'sadar' || !w.nama || !w.tampak || w.d > 6.5 || w.st === 'jatuh' || w.st === 'omel') continue; const p = D3.layar(w.x, w.tinggi + .28, w.z); if (p[2] < .6 || p[0] < 60 || p[0] > W - 60 || !lihatHero(w)) continue; text(c, w.nama, p[0], p[1], clamp(62 / p[2] + 16, 22, 34), { col: '#fff6dc', out: 7, w: 800, a: .9 }); } }
