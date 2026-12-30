'use strict';
/* ============================================================
   PAPAN SKOR ONLINE
   Tempel URL aplikasi web Google Apps Script (berakhiran /exec)
   di antara tanda kutip. Kosong = skor hanya di perangkat ini.
   ============================================================ */
const SERVER_SKOR = 'https://script.google.com/macros/s/AKfycbxsTXRDG0XLwLZ2Ax-iILthngt9UHa3FeeZSkgDI8QtGAyxsIJm3lLS56xt-6xoOos2/exec';

const Online = {
  url: SERVER_SKOR.trim(), st: 'mati', d: null, sibuk: false, lagi: false,
  aktif() { return this.url.startsWith('https://script.google.com/'); },
  async minta(isi) {
    const batal = new AbortController(), jam = setTimeout(() => batal.abort(), 25000);
    // text/plain supaya browser tidak mengirim permintaan awal (preflight) yang tidak didukung Apps Script
    try { const r = await fetch(this.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi), signal: batal.signal }), j = await r.json(); if (!j.ok) throw Error(j.pesan || 'gagal'); return j; } finally { clearTimeout(jam); }
  },
  /* kirim catatan skor per jagoan dari perangkat ini (tanpa nama orang); server mengambil angka tertinggi, jadi aman dikirim berulang */
  async sinkron() {
    if (!this.aktif()) return; if (this.sibuk) { this.lagi = true; return; }
    this.sibuk = true; if (!this.d) this.st = 'muat'; const q = Save.d;
    try { this.d = await this.minta(q.pid ? { aksi: 'simpan', id: q.pid, nama: (HEROES[q.hero] || HEROES[0]).nama, main: q.main || 0, jagoan: q.hero || 0, papan: q.papan } : { aksi: 'lihat' }); this.st = 'siap'; } catch (e) { this.st = 'gagal'; }
    this.sibuk = false; if (this.lagi) { this.lagi = false; this.sinkron(); }
  }
};

/* nomor acak perangkat, supaya kiriman ulang tidak menggandakan skor */
function siapkanId() { Save.d.pid ||= (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }

/* ---------- papan skor: peringkat jagoan, gabungan semua yang memainkannya ---------- */
const bukaPapan = () => { papan = true; papanT = 0; Online.sinkron(); };
const urut = (a, b) => b.b - a.b || b.s - a.s;
function dataJagoan() { const g = Online.d ? Online.d.h : null; return HEROES.map((h, i) => { const l = Save.d.papan[i] || {}, o = g && g[i] || {}; return { i, nama: h.nama, sub: WEAPONS[h.senjata].nama, b: Math.max(l.b || 0, o.b || 0), s: Math.max(l.s || 0, o.s || 0), pakai: Save.d.main > 0 && i === hero }; }).sort(urut); }
function drawPapan(c, dt) {
  papanT += dt; btns = []; const t = papanT, L = dataJagoan();
  const mx = Math.max(1, L[0].b), X = 250, PW = W - 500, RH = 688 / L.length, rk = RH / 86, kx = x => W / 2 + (x - W / 2) * rk;
  rays(c, '#ffd467', '#ffc84a', t, W / 2, 420); dots(c, 'rgba(230,110,50,.22)', 0, 0, W, H); sfxText(c, 'PAPAN SKOR JAGOAN', W / 2, 78, 104, '#e5484d', -.025, backOut(t / .35));
  const ket = { mati: 'Papan online belum aktif: ini skor di perangkat ini saja', muat: 'Mengambil skor semua jagoan...', gagal: 'Papan online belum tersambung. Skormu aman dan dikirim nanti.', siap: 'Siapa jagoan pembasmi Kokop-nyong Man terbanyak?' }[Online.st];
  text(c, ket, W / 2, 166, 34, { w: 800, col: Online.st === 'gagal' ? '#b3262e' : INK });
  text(c, 'BASMI', kx(X + 1040), 212, 27, { w: 800, col: '#8a4a1a' }); text(c, 'SKOR TERTINGGI', kx(X + PW - 28), 212, 27, { al: 'right', w: 800, col: '#8a4a1a' });
  L.forEach((q, j) => {
    const n = j, a = easeOut((t - .12 - j * .06) / .35), y = 232 + j * RH, main = q.b || q.s, md = q.b ? ['#ffc62e', '#cfd6de', '#e0975a'][n] : null; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate((1 - a) * 260 + kx(0), y); c.scale(rk, rk);
    panel(c, X, 0, PW, 74, q.pakai ? '#c9ecd0' : n === 0 && md ? '#ffeeb0' : '#fff6dc', 14); ell(c, X + 52, 37, 28, 28, md || '#e8dcbc', 5); text(c, n + 1, X + 52, 40, n > 98 ? 27 : 36, { w: 800 });
    faceCircle(c, q.i, X + 136, 37, 32); if (n === 0 && md) { c.save(); c.translate(X + 136, 2); c.rotate(-.12 + S(t * 3) * .05); poly(c, [[-27, 8], [-31, -20], [-14, -7], [0, -28], [14, -7], [31, -20], [27, 8]], '#ffc62e', 4.5); c.restore(); }
    text(c, q.nama.toUpperCase() + (q.pakai ? ' (JAGOANMU)' : ''), X + 192, 26, q.pakai ? 30 : 36, { al: 'left', w: 800 }); text(c, q.sub, X + 192, 57, 25, { al: 'left', col: '#8a5a2a' });
    rr(c, X + 560, 24, 400, 26, 9); fs(c, '#e2d6b6', 4); if (q.b) { rr(c, X + 560, 24, Math.max(26, 400 * q.b / mx * easeOut((t - .4 - j * .06) / .6)), 26, 9); fs(c, md || '#e5484d', 4); }
    text(c, q.b, X + 1040, 40, 46, { w: 800, col: q.b ? '#b3262e' : '#b8a888' }); text(c, main ? q.s : '-', X + PW - 28, 40, 42, { al: 'right', w: 800, col: main ? INK : '#b8a888' }); c.restore();
  });
  button(c, W / 2 - 170, 952, 340, 86, 'TUTUP', () => papan = false, { main: true, size: 44 });
}
