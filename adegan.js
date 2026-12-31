'use strict';
/* ============================================================
   ADEGAN HIDUP: latar 3D untuk menu utama (kantor) dan layar TAMAT kedua permainan.
   Bentuk adegan sama dengan babak film: mk(), cam(u, t), tiap(s, t, dt), atau kota: 1 dengan siap(r), benda(add, Sn, Sp, t).
   ============================================================ */
let AD = null; // adegan yang sedang tampil
function mulaiAdegan(b, li = 0) {
  try { if (!(b.kota ? D3.mulai() : siapkanKantor()) || !siapFilmKota([b], li)) return false; } catch (e) { return false; }
  Pk.bersih(); const f = AD = { b, t: 0, min: b.d || 14, a: b.mk ? b.mk() : [], n: 0 }; f.s = { a: f.a }; D3.warna = b.gelap || SIANG; if (b.kota) mulaiBabakKota(b, f); else { Object.assign(D3.cam, b.cam(0, 0)); D3.aturCam(); giliranLukis(f.a, true); } return true;
}
function tutupAdegan() { if (!AD) return; AD = null; D3.warna = SIANG; Pk.bersih(); }
const _ad = { cv: null };
/* perangkat ringan menggambar latar setiap dua bingkai saja */
function gbrAdegan(c, dt) {
  const f = AD; if (!f) return false; const hemat = KUAL > 1; f.dt = (f.dt || 0) + dt; f.n++; if (hemat && f.n % 2 && _ad.cv && _ad.ini === f) { c.drawImage(_ad.cv, 0, 0, W, H); return true; }
  dt = Math.min(.08, f.dt); f.dt = 0; f.t += dt; const b = f.b, u = clamp(f.t / f.min); if (b.tiap) b.tiap(f.s, f.t, dt); for (const q of f.a) q.langkah(dt); Pk.update(dt);
  if (b.kota) langkahKota(c, b, f, dt); else {
    Object.assign(D3.cam, b.cam(u, f.t)); D3.aturCam(); giliranLukis(f.a); const noda = k => { const uv = k.uvSel('bayang'); Pk.gambarNoda(k); for (const q of f.a) if (q.tampak) { const s = .46 - (q.y || 0) * .1; k.kertas(q.x, .014, q.z, s, 0, 0, 0, 0, -s, uv, 1, 1, 1, .8); } };
    D3.gambar({ kaca: gambarKaca, noda, tokoh: f.a.filter(q => q.tampak).sort((a, b) => (b.d || 0) - (a.d || 0)), partikel: k => Pk.gambar(k) }); if (D3.hidup) c.drawImage(D3.cv, 0, 0, W, H);
  }
  if (hemat && D3.hidup) { const v = _ad.cv ||= mkCanvas(2, 2), w = D3.cv.width, h = D3.cv.height; if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } v.getContext('2d').drawImage(D3.cv, 0, 0); _ad.ini = f; } return D3.hidup;
}
const pegangS = (s, x = 82, y = -200, a = -.2) => ({ weapon: s, aim: { x, y }, aimAng: a, hand: 'fist', wk: 1.05 });

/* ---------- menu: Kokop-nyong Man melayang di tengah kantor, dikepung sembilan jagoan ---------- */
const MENU3 = {
  d: 20, gelap: [.8, .72, .9], mk() {
    const P = [[-1.35, .1], [1.35, .1], [-2.05, -.35], [2.05, -.35], [-2.75, .05], [2.75, .05], [-3.45, -.4], [3.45, -.4], [4.1, 0]], L = [orang(KOKOP, 14.6, 9.45, Math.PI, 'terbang', { utama: true, y: .1, tajam: 1 })];
    urutHero().forEach((h, i) => { const kiri = P[i][0] < 0; L.push(orang(HEROES[h].tampil, 14.6 + P[i][0], 9.4 + P[i][1], kiri ? Math.PI * .72 : -Math.PI * .72, 'siaga', { utama: i < 4, opsi: pegangS(HEROES[h].senjata, 84, -262, -.55) })); });
    ['karyawan', 'batik', 'hijab', 'dasi'].forEach((k, i) => L.push(orang(k, 8 + i * 3.6, 6.4 - i % 2 * .5, i % 2 ? -Math.PI / 2 : Math.PI / 2, 'run'))); return L;
  },
  cam(u, t) { const a = S(t * .16) * .2; return miring(camKe(14.6 + S(a) * 4.3, 1.22 + S(t * .23) * .12, 9.4 + C(a) * 4.3, 14.6 + S(t * .11) * .12, 1.1, 9.4, .82), S(t * .19) * .014); },
  tiap(s, t, dt) {
    const L = s.a, k = L[0], p = t % 7; k.y = .1 + S(t * 1.7) * .08; k.anim = p > 4.2 && p < 5.7 ? 'monyong' : p > 5.7 && p < 6.6 ? 'ejek' : 'terbang'; k.x = 14.6 + (p > 4.2 && p < 5.7 ? S((p - 4.2) / 1.5 * Math.PI) * .32 * (Math.floor(t / 7) % 2 ? 1 : -1) : S(t * .6) * .07); if (p > 4.5 && !(s.c > t)) { s.c = t + 6; for (let i = 0; i < 9; i++) Pk.tambah({ x: k.x + rand(-.4, .4), y: 1.7, z: k.z + .3, vx: rand(-1.6, 1.6), vy: rand(.2, 1.3), vz: rand(.2, 1), l: 1.6, s0: .07, s1: .13, sel: 'hati', vr: rand(-2, 2) }); }
    for (let i = 1; i < 10; i++) { const q = L[i], w = p - 4.4 - (i >> 1) * .1; q.anim = w > 0 && w < 1.2 ? 'takut' : w >= 1.2 && w < 2 ? 'marah' : 'siaga'; } for (let i = 10; i < L.length; i++) { const q = L[i], d = i % 2 ? -1 : 1; q.x += d * 2.3 * dt; q.sp = 2.3; if (q.x > 23) q.x = 6; if (q.x < 6) q.x = 23; }
    if (Math.random() < dt * 22) asapHitam(k.x + rand(-.6, .6), .4 + k.y + rand(0, 1), k.z - .35, 1, 1.1); if (Math.random() < dt * 12) Pk.tambah({ x: 14.6 + rand(-3.6, 3.6), y: rand(.2, 2.2), z: rand(9, 12), vx: rand(-.1, .1), vy: rand(.03, .16), l: 3, s0: .012, s1: .02, c: [1, .8, .5], add: 1, sel: 'cahaya' }); if (!(s.l > t)) { s.l = t + .35; Pk.terang(k.x, 1.9, k.z - .7, [1, .28, .42], 2.7 + S(t * 3) * .5, .6); Pk.terang(14.6 + S(t * .5) * 2.4, 2.4, 11.6, [1, .82, .6], 1.5, .6); }
  }
};

/* ============================================================
   LAYAR TAMAT: pesta di kantor (tembak-tembakan) atau kembang api di kota (balapan).
   Huruf jatuh satu per satu, skor menghitung naik, dan bibir terkutuk masih iseng melompati huruf.
   ============================================================ */
const ombakT = (t, i) => { const p = (t * .95 - i * .17) % 2.4; return p > 0 && p < .62 ? S(p / .62 * Math.PI) : 0; }; // lompat bergiliran dari kiri ke kanan
const WARNA_P = [[1, .4, .6], [.4, .8, 1], [1, .85, .3], [.6, 1, .5]];
const TAMAT3 = [
  { d: 5, gelap: [.9, .84, .96], mk() {
    const L = urutHero().map((h, i) => { const k = i ? Math.ceil(i / 2) * (i % 2 ? -1 : 1) : 0, bl = i > 4; const q = orang(HEROES[h].tampil, 14.6 + (bl ? (k > 0 ? k - 2.35 : k + 2.35) * 1.3 : k * 1.18), (bl ? 8.5 : 9.75) - Math.abs(k) * .06, Math.PI - k * .09, 'lega', { utama: i < 5, tajam: i ? 1 : 1.2, opsi: i ? {} : pegangS(HEROES[h].senjata, 78, -292, -1) }); q.no = (k + 4) * .8; q.dsr = i ? pick(['lega', 'cool', 'lega']) : 'pose'; return q; });
    L.push(orang(KAPOK, 18, 10, -Math.PI / 2, 'idle', { utama: true, opsi: { hand: 'fist', held: sapu, polos: true } })); return L;
  },
  cam(u, t) { const e = easeOut(t / 2.6), a = lerp(-.75, 0, e) + S(t * .21) * .1, r = lerp(3.1, 4.25, e); return miring(camKe(14.6 + S(a) * r, lerp(2.5, 1.2, e) + S(t * .3) * .06, 9.4 + C(a) * r, 14.6, lerp(1.5, .92, e), 9.4, lerp(.8, 1.12, e)), lerp(.12, 0, e) + S(t * .27) * .012); },
  tiap(s, t, dt) {
    s.a.forEach((q, i) => { if (i > 8) return; const g = ombakT(t, q.no); q.y = g * .5; q.anim = g > .05 ? 'lega' : q.dsr; });
    const p = s.a[9]; if (p) { const d = Math.floor(t / 1.3) % 2 ? 1 : -1; p.x += d * .5 * dt; p.sp = .5; p.hadap = d > 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.random() < dt * 5) Pk.tambah({ x: p.x + d * .5, y: .06, z: p.z, vx: d * rand(.2, .9), vy: rand(.3, .9), g: 4, l: .6, s0: .03, s1: .05, sel: 'tetes' }); }
    pestaAdegan(s, t, dt, 14.6, 9.2);
  } },
  { d: 5, kota: 1, gaya: 'pose', siap(r) {
    Object.assign(r, { pos: 1000, x: 0, v: 0, tanpaKart: true }); r.k.gap = -60; r.k.tok.sembunyi = true;
    r.figur = urutHero().map((h, i) => { const k = i ? Math.ceil(i / 2) * (i % 2 ? -1 : 1) : 0, bl = i > 4, q = figur(HEROES[h].tampil, bl ? 1002.6 : 1004 - Math.abs(k) * .1, bl ? (k > 0 ? k - 2.35 : k + 2.35) * 1.45 : k * 1.3, i ? 'lega' : 'pose', { sk: 1.12, balik: k > 0, tok: i ? {} : { opsi: pegangS(HEROES[h].senjata, 78, -292, -1) } }); q.no = (k + 4) * .8; q.dsr = i ? pick(['lega', 'cool', 'lega']) : 'pose'; return q; });
  },
  cam(u, t) { const e = easeOut(t / 2.6), a = S(t * .21) * .8; return camKota(lerp(1015, 1008.7, e), lerp(-4.6, 0, e) + a * .7, lerp(5, 1.35, e), 1003.4, a * .1, lerp(2.4, 1.24, e), 1.02, lerp(-.14, 0, e) + S(t * .27) * .012); }, mundur: 240,
  benda(add, Sn, Sp) { urutHero().slice(1, 5).forEach((h, i) => gokartLain(h, 998.6 - (i > 1 ? 2.4 : 0), [-3.1, 3.1, -5.8, 5.8][i], add, Sp, { ry: Math.PI + [.25, -.25, .4, -.4][i], anim: i % 2 ? 'pose' : 'lega' })); },
  tiap(s, t, dt) {
    for (const q of R.figur) { const g = ombakT(t, q.no); q.y = g * .55; q.tok.rig.play(g > .05 ? 'lega' : q.dsr); }
    if (!(s.kb > t)) { s.kb = t + rand(.4, .8); const x = pick([-1, 1]) * rand(2.5, 9), y = rand(4.6, 8.4), c = pick(WARNA_P), n = [64, 48, 34, 22][KUAL], v0 = rand(3.6, 6); for (let i = 0; i < n; i++) { const a = rand(TAU), b = Math.acos(rand(-1, 1)), v = v0 * rand(.85, 1); asapB(x, -11, y, { sel: 'cahaya', c: i % 5 ? c : [1, 1, .9], add: 1, vx: C(a) * S(b) * v, vy: C(b) * v, vz: S(a) * S(b) * v, g: 2.2, dr: 1, l: rand(1, 1.8), s0: .32, s1: .07 }); } Pk.terang(...Kota.di(R.pos - 7, x, y), c, 9, .45); if (Math.random() < .4) Snd.play('dentum', .3); }
    if (!(s.l > t)) { s.l = t + .3; for (const x of [-3, 3]) Pk.terang(...Kota.di(1006.6, x + S(t) * 1.4, 2.4), [1, .82, .62], 5, .5); }
  } }
];
/* konfeti 3D dan lampu pesta yang berputar */
function pestaAdegan(s, t, dt, x, z) { if (Math.random() < dt * [46, 34, 22, 14][KUAL]) Pk.tambah({ x: x + rand(-4, 4), y: 2.9, z: z + rand(-1.4, 2.6), vx: rand(-.3, .3), vy: -rand(.5, 1), vz: rand(-.2, .2), l: 3, s0: rand(.03, .06), s1: .04, c: pick(WARNA_P), sel: 'kepul', vr: rand(-6, 6) }); if (!(s.l > t)) { s.l = t + .3; const i = Math.floor(t / .3); Pk.terang(x + S(t * 1.3) * 3, 2.2, z + 1.4, WARNA_P[i % 4], 2.4, .5); Pk.terang(x - S(t * 1.3) * 3, 2.2, z + 1.4, WARNA_P[(i + 2) % 4], 2.4, .5); Pk.terang(x, 1.8, z + 3, [1, .86, .66], 1.6, .5); } }
function mulaiTamat() { endR = null; _akh.jat = 0; _akh.sk = 0; _akh.r = null; const b = mode === 'balap' ? 1 : 0; mulaiAdegan(TAMAT3[b], b ? 2 : 0); }

/* huruf TAMAT: bayangan, tepi putih, isi emas, dan pantulan kilau */
let _ht; const _akh = { jat: 0, sk: 0, r: null };
const hurufT = () => _ht ||= [...'TAMAT'].map(l => { const m = mkCanvas(8, 8).getContext('2d'); m.font = `400 270px ${FONT_X}`; const w = m.measureText(l).width + 12; return { w, im: [0, 1, 2, 3].map(p => { const v = mkCanvas(Math.ceil(w + 120), 420), c = v.getContext('2d'); c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.translate(v.width / 2, 210); if (!p) { c.lineWidth = 74; c.strokeStyle = INK; c.strokeText(l, 0, 4); for (let i = 1; i < 9; i++) { c.lineWidth = 46; c.strokeStyle = '#7a1526'; c.strokeText(l, i, 6 + i * 2.2); } } else if (p === 1) { c.lineWidth = 44; c.strokeStyle = '#fff'; c.strokeText(l, 0, 0); c.lineWidth = 20; c.strokeStyle = INK; c.strokeText(l, 2, 6); } else if (p === 2) { const g = c.createLinearGradient(0, -110, 0, 115); g.addColorStop(0, '#fff3a6'); g.addColorStop(.46, '#ffc62e'); g.addColorStop(.5, '#ff8a1f'); g.addColorStop(1, '#e5304a'); c.fillStyle = g; c.fillText(l, 0, 0); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.save(); c.clip(); c.restore(); } else { c.fillStyle = '#fff'; c.fillText(l, 0, 0); } return v; }) }; });
const bintangT = (c, x, y, r, sudut, isi, lw = 5) => { c.save(); c.translate(x, y); c.rotate(sudut); c.beginPath(); for (let j = 0; j < 10; j++) { const b = j / 10 * TAU - Math.PI / 2, w = j % 2 ? r * .46 : r; c.lineTo(C(b) * w, S(b) * w); } c.closePath(); c.lineJoin = 'round'; fs(c, isi, lw); c.restore(); };
function judulTamat(c, x, y, sk) {
  const L = hurufT(), tot = L.reduce((a, l) => a + l.w, 0), t0 = .7, sela = .24, lama = .34, putar = Math.max(0, st - 4.2) % 8, bibir = putar < 3.2 && st > 4.2 ? putar / 3.2 * 6.4 - .7 : -9, P = []; let X = -tot / 2;
  L.forEach((l, i) => { const t = st - t0 - i * sela, u = clamp(t / lama), v = t - lama; if (v > 0 && !(_akh.jat & 1 << i)) { _akh.jat |= 1 << i; Snd.play('tabrak', .7); getar(25); _akh.g = 1; for (let k = 0; k < 14; k++) Fx.add({ x: x + (X + l.w / 2) * sk + rand(-70, 70), y: y + 95 * sk, vx: rand(-420, 420), vy: rand(-380, -60), g: 900, l: rand(.4, .8), s: rand(8, 16), k: 'conf', col: pick(['#ffe08a', '#fff', '#ff8a2f']), vr: rand(-9, 9) }); }
    const kn = Math.max(0, 1 - Math.abs(bibir - i) * 2.2), py = v > 0 ? 1 - Math.exp(-v * 5) * C(v * 17) * .34 : 1; P.push({ l, X: X + l.w / 2, dy: (u < 1 ? (u * u - 1) * 900 : S(st * 2.2 - i * .6) * 5) + kn * 16, r: (i - 2) * .028 + (u < 1 ? (1 - u) * (i % 2 ? .7 : -.7) : S(st * 1.6 + i) * .012), sx: 2 - py + kn * .1, sy: py - kn * .16, u }); X += l.w; });
  _akh.g = Math.max(0, (_akh.g || 0) - .07); c.save(); c.translate(x + rand(-7, 7) * _akh.g, y + rand(-9, 9) * _akh.g); c.scale(sk, sk);
  for (const n of [0, 1, 2]) for (const p of P) { if (p.u <= 0) continue; c.save(); c.translate(p.X, p.dy + 100); c.rotate(p.r); c.scale(p.sx, p.sy); c.drawImage(p.l.im[n], -p.l.im[n].width / 2, -310); c.restore(); }
  const kl = (st - 2.4) % 3.6; if (kl > 0 && kl < 1.1) { const s = lerp(-tot / 2 - 160, tot / 2 + 160, kl / 1.1); c.save(); c.beginPath(); c.moveTo(s - 10, -220); c.lineTo(s + 90, -220); c.lineTo(s - 10, 220); c.lineTo(s - 110, 220); c.closePath(); c.clip(); c.globalAlpha = .78; for (const p of P) { c.save(); c.translate(p.X, p.dy + 100); c.rotate(p.r); c.scale(p.sx, p.sy); c.drawImage(p.l.im[3], -p.l.im[3].width / 2, -310); c.restore(); } c.restore(); }
  if (bibir > -1) { const k = clamp((bibir + .7) / 6.4), bx = lerp(P[0].X, P[4].X, bibir / 4), f = ((bibir % 1) + 1) % 1, by = -128 - Math.abs(S(f * Math.PI)) * 92; c.save(); c.globalAlpha = Math.min(1, k * 12, (1 - k) * 12); c.translate(bx, by); c.rotate((f - .5) * .5); drawLips(c, 1.15, S(st * 16)); c.restore(); if (f < .12 && bibir > -.1 && bibir < 4.2 && _akh.h !== Math.round(bibir)) { _akh.h = Math.round(bibir); Snd.play('chup', .6); } } else _akh.h = -1;
  c.restore();
}
/* Kokop-nyong Man mengintip dari tepi layar, lalu kabur saat ketahuan */
function intipTamat(c, dt) {
  const p = (st - 6) % 11; if (st < 6 || p > 4.4) { if (_akh.r) _akh.r = null; return; } const kn = Math.floor((st - 6) / 11) % 2, r = _akh.r ||= new Rig(mode === 'balap' ? KOKOP : NAZRUL); r.play(p > 3.4 ? 'takut' : mode !== 'balap' ? 'lega' : p > 1.6 ? 'monyong' : 'ejek'); r.update(dt, 0, kn ? -1 : 1); const m = backOut(p / .5) * (p > 3.8 ? 1 - smooth((p - 3.8) / .45) : 1), x = kn ? W + 150 - m * 215 : -150 + m * 215;
  c.save(); c.translate(x, 1060); c.rotate((kn ? -1 : 1) * (.2 + S(st * 3) * .03) * m); Timbul2D.gambar(r, c, 0, 0, 1.7, { shadow: false }); c.restore(); if (mode === 'balap' && p > 1.7 && p < 3.3) for (let i = 0; i < 3; i++) { const u = (p * .8 + i / 3) % 1; c.save(); c.globalAlpha = S(u * Math.PI); c.translate(kn ? W - 170 - u * 260 : 170 + u * 260, 560 - u * 110 - S(u * 6 + i) * 22); drawLips(c, .3 + u * .4, S(st * 9 + i)); c.restore(); }
}
/* kembang api di langit kota: roket naik, meledak jadi bunga, lalu rontok */
function apiLangit(c, t) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const n = [6, 5, 4, 3][KUAL];
  for (let i = 0; i < n; i++) {
    const L = 2.3 + i * .23, a = t / L + i * .37, no = Math.floor(a), u = a - no, q = S(no * 91.7 + i * 47.3) * .5 + .5, sisi = (no + i) % 2 ? 1 : -1, x = W / 2 + sisi * (W * .19 + q * W * .27), y = 90 + (q * 7.3 % 1) * 190, w = ['#ff6ea0', '#6ecdff', '#ffd75a', '#96ff8c', '#d296ff'][(no + i * 2) % 5];
    if (u < .24) { const v = u / .24, e = 1 - (1 - v) ** 2, py = lerp(640, y, e); line(c, x + S(v * 9) * 5, py + 70 * (1 - v) + 14, x, py, 5, alpha('#ffe1a0', .85 * v)); continue; }
    const v = (u - .24) / .76, r = (1 - (1 - v) ** 3) * (150 + q * 90), al = (1 - v) ** 1.3, jt = v * v * 90; if (v < .22) sinarK(c, x, y, 260 * (1 - v * 3), w, .7 * (1 - v / .22));
    for (let k = 0; k < 26; k++) { const s = k / 26 * TAU + no, d = r * (k % 2 ? 1 : .62), px = x + C(s) * d, py = y + S(s) * d + jt; line(c, x + C(s) * d * .74, y + S(s) * d * .74 + jt * .6, px, py, 3.4 * al + .6, alpha(w, al * .55)); c.globalAlpha = al * (v > .55 ? .5 + .5 * S(t * 38 + k * 3) : 1); ell(c, px, py, 5 * al + 1, 5 * al + 1, k % 3 ? w : '#fff', 0); c.globalAlpha = 1; }
  }
  c.restore();
}
function drawEnd(c, dt) {
  const b = mode === 'balap'; if (!gbrAdegan(c, dt)) { rays(c, '#ffd467', '#ffbf3a', st * 2, W / 2, 470); dots(c, 'rgba(230,90,50,.25)', 0, 0, W, H); if (!endR) endR = [[b ? KOKOP : KAPOK, b ? 'ampun' : 'idle', -520, 1], [HEROES[hero].tampil, 'lega', 0, -1], [HEROES[(hero + 1) % 9].tampil, 'pose', 330, -1], [HEROES[(hero + 2) % 9].tampil, 'lega', -240, 1]].map(q => { const r = new Rig(q[0]); r.play(q[1]); r.d = q[3]; r.snap(); return [r, q]; }); for (const [r, q] of endR) { r.update(dt, 0, q[3]); Timbul2D.gambar(r, c, W / 2 + q[2], 800 - ombakT(st, q[2] / 300 + 2) * 70, 1.05, {}); } }
  /* bingkai film: tepi gelap di atas dan bawah supaya tulisan jelas */
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(18,6,30,.62)'); g.addColorStop(.3, 'rgba(18,6,30,0)'); g.addColorStop(.62, 'rgba(18,6,30,0)'); g.addColorStop(.8, 'rgba(18,6,30,.66)'); g.addColorStop(1, 'rgba(18,6,30,.94)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = W * (.14 + i * .24), a = S(st * .7 + i * 1.7) * .34; c.save(); c.translate(x, -40); c.rotate(a); const q = c.createLinearGradient(0, 0, 0, 900), w = ['255,90,130', '90,190,255', '255,205,80', '140,255,130'][i]; q.addColorStop(0, `rgba(${w},.3)`); q.addColorStop(1, `rgba(${w},0)`); c.fillStyle = q; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(150, 900); c.lineTo(-150, 900); c.fill(); c.restore(); } c.restore();
  if (b) apiLangit(c, st); if (st > 2.3 && !(_akh.jat & 1024)) { _akh.jat |= 1024; Ucap.kata(b ? 'Tamat! Kota aman, pipi kering, gorengan pun utuh!' : 'Tamat! Kantor aman, kepala kering, tinggal Rudiee yang mengepel!', { siapa: 'narator' }); } intipTamat(c, dt); if (Fx.p.length < [70, 50, 34, 20][KUAL]) Fx.confetti(); Fx.update(dt); Fx.draw(c); judulTamat(c, W / 2, 158, .76);
  bingkai(c, TENGAH, () => {
    const m = W / 2, k = backOut((st - 2.1) / .45); if (k <= .01) return; const u = clamp((st - 2.5) / 1.5), nilai = Math.round(finSkor * easeOut(u)), rekor = finSkor > 0 && finSkor >= (Save.d.skor || 0); if (u > 0 && u < 1 && !(_akh.sk > st)) { _akh.sk = st + .08; Snd.play('klik', .5); }
    c.save(); c.translate(m, 806); c.scale(k, k); panel(c, -430, -58, 860, 116, '#fff6dc', 26); c.save(); rr(c, -430, -58, 860, 116, 26); c.clip(); c.fillStyle = '#e5304a'; c.fillRect(-430, -58, 250, 116); c.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-430 + i * 70, 58); c.lineTo(-400 + i * 70, 58); c.lineTo(-360 + i * 70, -58); c.lineTo(-390 + i * 70, -58); c.fill(); } c.restore();
    text(c, 'SKOR AKHIR', -306, 2, 42, { w: 800, col: '#fff', out: 8 }); const den = u >= 1 ? 1 + Math.max(0, 1 - (st - 4) * 3) * .16 : 1; c.save(); c.translate(20, 4); c.scale(den, den); text(c, nilai.toLocaleString('id-ID'), 0, 0, 84, { w: 800, col: '#b3262e' }); c.restore(); text(c, rekor ? 'REKOR BARU!' : 'TERBAIK', 306, rekor ? 0 : -22, rekor ? 36 : 28, { w: 800, col: rekor ? '#e5304a' : '#8a5a2a' }); if (!rekor) text(c, (Save.d.skor || 0).toLocaleString('id-ID'), 306, 20, 40, { w: 800, col: '#5a3a20' }); c.restore();
    for (let i = 0; i < 3; i++) { const v = st - 3.1 - i * .28, q = backOut(v / .35); if (v <= 0) continue; if (!(_akh.jat & 64 << i)) { _akh.jat |= 64 << i; Snd.play('siap', .5); } bintangT(c, m + (i - 1) * 96, 730 - (i === 1 ? 14 : 0) + S(st * 3 + i) * 3, (i === 1 ? 46 : 38) * q * (2 - clamp(v / .35)), (i - 1) * .22 + S(st * 2 + i) * .06, '#ffc62e', 6); }
    if (st > 2.6) { c.globalAlpha = clamp((st - 2.6) / .4); text(c, b ? 'Moral: jangan parkir sembarangan, nanti mobilnya dipakai kabur tukang kokop!' : 'Moral: marah jangan sampai muncrat, nanti dikutuk jadi tukang kokop!', m, 908, 36, { col: '#ffe9b0', out: 9, w: 800, max: 1500 }); c.globalAlpha = 1; }
    if (st > 1.2) { button(c, m - 420, 960, 400, 84, 'PAPAN SKOR', bukaPapan, { size: 40, col: '#d98a1f' }); button(c, m + 20, 960, 400, 84, 'KE MENU', () => go('menu'), { main: true, size: 42 }); }
  });
}