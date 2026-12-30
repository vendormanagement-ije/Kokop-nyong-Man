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
  /* kirim seluruh catatan pemain ini; server mengambil angka tertinggi, jadi aman dikirim berulang */
  async sinkron() {
    if (!this.aktif()) return; if (this.sibuk) { this.lagi = true; return; }
    this.sibuk = true; if (!this.d) this.st = 'muat'; const q = Save.d;
    try { this.d = await this.minta(q.nama ? { aksi: 'simpan', id: q.pid, nama: q.nama, main: q.main || 0, jagoan: q.hero || 0, papan: q.papan } : { aksi: 'lihat' }); this.st = 'siap'; } catch (e) { this.st = 'gagal'; }
    this.sibuk = false; if (this.lagi) { this.lagi = false; this.sinkron(); }
  }
};

/* ---------- nama pemain ---------- */
let kotakNama = null;
const bersihNama = s => s.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, 14);
/* tanpa isian di awal: pemain baru diberi nama jagoannya + nomor; bisa diganti di papan skor */
function siapkanNama() { const q = Save.d; if (!q.nama) q.nama = HEROES[hero].nama + ' ' + (1000 + Math.floor(Math.random() * 9000)); q.pid ||= (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
function mintaNama(lanjut, ganti) {
  if (kotakNama) return; if (Save.d.nama && !ganti) { lanjut(); return; }
  const k = kotakNama = document.createElement('form'); k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Nama pemain');
  k.style.cssText = 'position:fixed;inset:0;z-index:5;display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px 0;box-sizing:border-box;background:rgba(20,10,24,.72);touch-action:manipulation';
  k.innerHTML = `<div style="width:min(420px,100%);box-sizing:border-box;padding:18px 20px 20px;background:#fff6dc;border:4px solid ${INK};border-radius:16px;font-family:${FONT.replace(/"/g, "'")};color:${INK};text-align:center"><label for="nama" style="display:block;font-weight:800;font-size:24px">Siapa namamu, jagoan?</label><p style="margin:4px 0 12px;font-weight:700;font-size:16px;color:#7a4a1c">Nama ini tampil di papan skor dan dilihat semua pemain.</p><input id="nama" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" placeholder="Nama panggilan" style="width:100%;box-sizing:border-box;padding:10px 12px;font:700 22px ${FONT.replace(/"/g, "'")};text-align:center;color:${INK};background:#fff;border:3px solid ${INK};border-radius:10px;user-select:text;-webkit-user-select:text"><button style="margin-top:12px;width:100%;padding:10px;font:800 24px ${FONT.replace(/"/g, "'")};color:#fff;background:#d23a40;border:3px solid ${INK};border-radius:12px;cursor:pointer">SIMPAN</button></div>`;
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'keydown', 'keyup', 'touchend', 'click', 'contextmenu']) k.addEventListener(n, e => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Escape' && ganti) tutup(); });
  const inp = k.querySelector('input'), tutup = () => { k.remove(); kotakNama = null; }; inp.value = Save.d.nama || '';
  k.addEventListener('submit', e => { e.preventDefault(); Save.d.nama = bersihNama(inp.value) || Save.d.nama || 'Pemain ' + (1000 + Math.floor(Math.random() * 9000)); siapkanNama(); Save.put(); tutup(); Snd.init(); Online.sinkron(); if (lanjut) lanjut(); });
  document.body.append(k); inp.focus();
}

/* ---------- papan skor: tab PEMAIN (semua orang) dan JAGOAN (9 karakter) ---------- */
let tabPapan = 'pemain', halPapan = 0;
const bukaPapan = () => { papan = true; papanT = 0; tabPapan = 'pemain'; halPapan = Online.d && Online.d.saya > 7 ? Math.floor(Online.d.saya / 8) : 0; Online.sinkron(); };
const urut = (a, b) => b.b - a.b || b.s - a.s;
function dataJagoan() { const g = Online.d ? Online.d.h : null; return HEROES.map((h, i) => { const l = Save.d.papan[i] || {}, o = g && g[i] || {}; return { i, nama: h.nama, sub: WEAPONS[h.senjata].nama, b: Math.max(l.b || 0, o.b || 0), s: Math.max(l.s || 0, o.s || 0) }; }).sort(urut); }
function dataPemain() {
  if (Online.d) return Online.d.p.map((q, n) => ({ nama: q[0], b: q[1], s: q[2], i: HEROES[q[3]] ? q[3] : 0, sub: `Jagoan: ${(HEROES[q[3]] || HEROES[0]).nama}`, saya: n === Online.d.saya }));
  if (!Save.d.nama) return []; const L = Object.entries(Save.d.papan).map(([i, q]) => ({ i: +i, ...q })).sort(urut), t = L[0] || { i: hero };
  return [{ nama: Save.d.nama, b: L.reduce((a, q) => a + q.b, 0), s: L.reduce((a, q) => Math.max(a, q.s), 0), i: t.i, sub: `Jagoan: ${HEROES[t.i].nama}`, saya: true }];
}
function drawPapan(c, dt) {
  papanT += dt; btns = []; const t = papanT, org = tabPapan === 'pemain', A = org ? dataPemain() : dataJagoan(), per = org ? 8 : A.length, hal = Math.max(1, Math.ceil(A.length / per)); halPapan = clamp(halPapan, 0, hal - 1); const awal = org ? halPapan * per : 0;
  const L = A.slice(awal, awal + per), mx = Math.max(1, A.length ? A[0].b : 1), X = 250, PW = W - 500, RH = 688 / per, rk = RH / 86, kx = x => W / 2 + (x - W / 2) * rk;
  rays(c, '#ffd467', '#ffc84a', t, W / 2, 420); dots(c, 'rgba(230,110,50,.22)', 0, 0, W, H); sfxText(c, 'PAPAN SKOR', W / 2, 78, 104, '#e5484d', -.025, backOut(t / .35));
  const ganti = s => () => { if (tabPapan !== s) { tabPapan = s; halPapan = 0; papanT = .1; } }; button(c, 250, 44, 300, 78, 'PEMAIN', ganti('pemain'), { size: 38, col: org ? '#e5484d' : '#a08f78' }); button(c, W - 550, 44, 300, 78, 'JAGOAN', ganti('jagoan'), { size: 38, col: org ? '#a08f78' : '#e5484d' });
  const ket = { mati: 'Papan online belum aktif: ini skor di perangkat ini saja', muat: 'Mengambil skor semua pemain...', gagal: 'Papan online belum tersambung. Skormu aman dan dikirim nanti.', siap: org ? `${Online.d && Online.d.total} pemain sudah ikut membasmi` : 'Gabungan skor semua pemain' }[Online.st];
  text(c, ket, W / 2, 166, 34, { w: 800, col: Online.st === 'gagal' ? '#b3262e' : INK });
  text(c, 'BASMI', kx(X + 1040), 212, 27, { w: 800, col: '#8a4a1a' }); text(c, 'SKOR TERTINGGI', kx(X + PW - 28), 212, 27, { al: 'right', w: 800, col: '#8a4a1a' });
  if (!L.length) text(c, Online.st === 'muat' ? 'Sebentar...' : 'Belum ada pemain. Ayo jadi yang pertama!', W / 2, 520, 48, { w: 800, col: '#8a4a1a' });
  L.forEach((q, j) => {
    const n = awal + j, a = easeOut((t - .12 - j * .06) / .35), y = 232 + j * RH, main = q.b || q.s, md = q.b ? ['#ffc62e', '#cfd6de', '#e0975a'][n] : null; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate((1 - a) * 260 + kx(0), y); c.scale(rk, rk);
    panel(c, X, 0, PW, 74, q.saya ? '#c9ecd0' : n === 0 && md ? '#ffeeb0' : '#fff6dc', 14); ell(c, X + 52, 37, 28, 28, md || '#e8dcbc', 5); text(c, n + 1, X + 52, 40, n > 98 ? 27 : 36, { w: 800 });
    faceCircle(c, q.i, X + 136, 37, 32); if (n === 0 && md) { c.save(); c.translate(X + 136, 2); c.rotate(-.12 + S(t * 3) * .05); poly(c, [[-27, 8], [-31, -20], [-14, -7], [0, -28], [14, -7], [31, -20], [27, 8]], '#ffc62e', 4.5); c.restore(); }
    text(c, q.nama.toUpperCase() + (q.saya ? ' (KAMU)' : ''), X + 192, 26, q.nama.length + (q.saya ? 7 : 0) > 15 ? 29 : 36, { al: 'left', w: 800 }); text(c, q.sub, X + 192, 57, 25, { al: 'left', col: '#8a5a2a' });
    rr(c, X + 560, 24, 400, 26, 9); fs(c, '#e2d6b6', 4); if (q.b) { rr(c, X + 560, 24, Math.max(26, 400 * q.b / mx * easeOut((t - .4 - j * .06) / .6)), 26, 9); fs(c, md || '#e5484d', 4); }
    text(c, q.b, X + 1040, 40, 46, { w: 800, col: q.b ? '#b3262e' : '#b8a888' }); text(c, main ? q.s : '-', X + PW - 28, 40, 42, { al: 'right', w: 800, col: main ? INK : '#b8a888' }); c.restore();
  });
  button(c, W / 2 - 170, 952, 340, 86, 'TUTUP', () => papan = false, { main: true, size: 44 });
  if (org) { button(c, 250, 958, 290, 74, Save.d.nama ? 'GANTI NAMA' : 'ISI NAMA', () => mintaNama(null, true), { size: 36, col: '#2f86b8' }); if (hal > 1) { button(c, W - 550, 958, 90, 74, '<', () => halPapan = Math.max(0, halPapan - 1), { size: 44, col: '#6a5a72' }); text(c, `${halPapan + 1} / ${hal}`, W - 400, 998, 36, { w: 800 }); button(c, W - 340, 958, 90, 74, '>', () => halPapan = Math.min(hal - 1, halPapan + 1), { size: 44, col: '#6a5a72' }); } }
}
