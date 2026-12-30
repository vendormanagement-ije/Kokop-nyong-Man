'use strict';
/* ============================================================
   CAHAYA TEMBAKAN JAGOAN, JURUS BIBIR MONSTER, dan TOMBOL SENTUH
   ============================================================ */

/* ---------- kilat di ujung senjata; f = 1 saat menembak lalu meredup ---------- */
function kilatLaras(c, x, y, a, col, f, s = 1) {
  if (f < .05) return; cahaya(c, x, y, 165 * s * (.55 + f * .45), col, f * .6); cahaya(c, x, y, 70 * s, '#fff3c0', f * .7);
  if (f < .3) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s * f, s * f);
  for (const [k, w] of [[1, col], [.55, '#ffffff']]) { c.beginPath(); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, r = (i % 2 ? 15 : i === 0 ? 74 : i === 2 || i === 10 ? 44 : 30) * k; c.lineTo(C(b) * r, S(b) * r); } c.closePath(); if (k === 1) fs(c, w, 4); else { c.fillStyle = w; c.fill(); } } c.restore();
}

/* ---------- gambar bibir monster: setengah lebar 100 satuan, buka = 0..1 ---------- */
function bibirMonster(c, x, y, s, buka, t) {
  const h = 12 + buka * 44; cahaya(c, x, y, 230 * s, '#ff3f8a', .55); c.save(); c.translate(x, y); c.rotate(S(t * 23) * .035); c.scale(s, s * (1 + S(t * 31) * .03));
  c.beginPath(); c.moveTo(-108, 0); c.bezierCurveTo(-84, -44 - h, -32, -66 - h, 0, -38 - h); c.bezierCurveTo(32, -66 - h, 84, -44 - h, 108, 0); c.bezierCurveTo(80, 58 + h, -80, 58 + h, -108, 0); fs(c, '#dd2f4e', 9);
  c.beginPath(); c.moveTo(-84, 24); c.bezierCurveTo(-50, 50 + h, 50, 50 + h, 84, 24); c.lineWidth = 9; c.strokeStyle = '#a3163a'; c.stroke(); ell(c, -46, -34 - h * .72, 20, 7, '#ffc2cf', 0, -.35); ell(c, 40, -36 - h * .72, 12, 5, '#ffc2cf', 0, .3);
  c.save(); c.beginPath(); c.ellipse(0, 0, 82, h, 0, 0, TAU); c.fillStyle = '#35061a'; c.fill(); c.clip(); ell(c, 0, h * .85, 46, h * .62, '#ff7f9c', 3); const g = Math.min(26, h * .75); for (let i = 0; i < 7; i++) { const X = -78 + i * 26, q = h * Math.sqrt(Math.max(0, 1 - (X / 84) ** 2)); poly(c, [[X - 12, -q - 6], [X + 12, -q - 6], [X, -q + g]], '#fffbe8', 3); if (i % 2) poly(c, [[X - 9, q + 5], [X + 9, q + 5], [X, q - g * .7]], '#fffbe8', 3); } c.restore();
  c.beginPath(); c.ellipse(0, 0, 82, h, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); for (const [X, d] of [[-52, 0], [30, 1.7], [64, 3]]) { const u = (t * 1.4 + d) % 1; ell(c, X, 34 + h * .6 + u * 46, 6 * (1 - u * .5), 10 * (1 - u * .4), '#c9efff', 2.4); } c.restore();
}

/* ---------- jurus CIUM MANJAH (balapan): rentetan bibir monyong beterbangan bersama love ---------- */
const CIUM = 1.05, SAMPAI = .3; // lama serangan & waktu bibir pertama tiba (dtk)
function mulaiManjah() {
  const r = R, k = r.k, q = r.q; k.st = 'bidik'; k.t = k.T = 1.45 * (r.li === 2 ? .88 : 1) * (r.kendur > 1 ? 1.12 : 1); k.L = [r.x]; if (q.ganda && Math.random() < .55) k.L.push(clamp(r.x + (r.x > 0 ? -1 : 1) * 4, -4.8, 4.8));
  k.rig.play('semprot'); const p = pj(k.x, k.gap, 3); Fx.word('CIUM MANJAH!', W / 2, Math.min(330, p[1] - 60), 88, '#ff6fa8', { l: 1.1, r: -.04 }); Snd.play('manjah');
}
function updManjah(dt) {
  const r = R, k = r.k, q = r.q; if (k.st === 'bidik') {
    if (k.t > k.T * .42) k.L[0] += clamp(r.x - k.L[0], -5 * dt, 5 * dt); if (Math.random() < dt * 9) { const p = pj(k.x, k.gap, 2.6); Fx.love(p[0] + rand(-50, 50), p[1], 1); }
    if (k.t <= 0) { k.st = 'cium'; k.t = CIUM; k.sp = k.L.length > 1 ? 0 : q.sapu * Math.sign(r.x - k.L[0] || 1); Snd.play('manjahlepas'); r.shake = Math.max(r.shake, 7); } return; }
  k.L[0] = clamp(k.L[0] + (k.sp || 0) * dt, -5.6, 5.6); const tiba = CIUM - k.t > SAMPAI;
  if (tiba && r.y < 9 && k.L.some(x => Math.abs(x - r.x) < 1.3) && r.inv <= 0) { const ts = r.tameng, p = pj(r.x, .2, 1); if (lukaB('DICIUM MANJAH!')) { r.splat = 1; r.v *= .6; Snd.play('chup'); } else if (ts) Fx.wet(W / 2, 700, 14); Fx.love(p[0], p[1], 16); }
  if (tiba && Math.random() < dt * 22) { const p = pj(pick(k.L), 0, .3); Fx.love(p[0] + rand(-90, 90), p[1], 1); }
  if (k.t <= 0) { k.st = 'jalan'; k.L = []; k.t = q.cium * (k.hp < k.max * .5 ? .72 : 1) * rand(.85, 1.15) * r.kendur; }
}
function gbrManjah(c) {
  const r = R, k = r.k; if (!k.L.length || r.phase !== 'main') return; const m = pj(k.x, k.gap, 2.45), siap = k.st === 'bidik', g = Math.max(.5, k.gap - 1.2);
  for (const x of k.L) {
    c.beginPath(); for (let i = 0; i <= 8; i++) { const q = pj(x - 1.15, lerp(-2.4, g, i / 8), .02); c.lineTo(q[0], q[1]); } for (let i = 8; i >= 0; i--) { const q = pj(x + 1.15, lerp(-2.4, g, i / 8), .02); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = `rgba(255,80,150,${.32 + .16 * S(r.t * 20)})`; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ff4f94'; c.setLineDash([22, 14]); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 12; i++) { const u = (r.t * .8 + i / 12) % 1, q = pj(x + S(i * 2.4) * .85, lerp(g, -1, u), .08); c.globalAlpha = .85 * Math.min(1, u * 5); heart(c, q[0], q[1], q[2] * (.13 + i % 3 * .04), true, LOVE[i % 4]); } c.globalAlpha = 1;
    if (siap) { const q = pj(x, .5, .1); sfxText(c, 'AWAS!', q[0], q[1] - 30, 58, '#ff4f94', 0, 1 + S(r.t * 20) * .06); continue; }
    const e = CIUM - k.t; for (let i = 5; i >= 0; i--) { const w = (e - i * .145) / (SAMPAI + .03); if (w <= 0 || w >= 1) continue; const u = 1 - (1 - w) ** 1.7; const at = (v, y) => pj(lerp(k.x, x, v) + S(v * 7 + i * 2) * .25 * (1 - v), lerp(k.gap - .6, .1, v), lerp(2.45, .95, v) + S(v * Math.PI) * .7 + y);
      const o = at(u, 0); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + r.t * 4 + i, z = o[2] * (1.35 + .25 * S(r.t * 9 + j)); heart(c, o[0] + C(a) * z, o[1] + S(a) * z * .72, o[2] * (.17 + j % 3 * .05), true, LOVE[j % 4]); }
      const p = o, s = p[2] * 1.15 / 42; cahaya(c, p[0], p[1], p[2] * 1.7, '#ff7db4', .55); c.save(); c.translate(p[0], p[1]); c.rotate(S(r.t * 18 + i) * .14); drawLips(c, s, S(r.t * 30 + i) * 1.6); c.restore(); }
  }
  if (siap) { const u = 1 - k.t / k.T; cahaya(c, m[0], m[1], 90 + u * 110, '#ff7db4', .6); for (let i = 0; i < 6; i++) { const a = r.t * 3.4 + i / 6 * TAU, d = 46 + u * 52; heart(c, m[0] + C(a) * d, m[1] + S(a) * d * .7, 11 + u * 9, true, LOVE[i % 4]); } c.save(); c.translate(m[0], m[1]); drawLips(c, .35 + u * .75, S(r.t * 26) * 1.8); c.restore(); }
}

/* ---------- jurus di mode balapan: menutup sekitar setengah lebar jalan ---------- */
const MON = 2.55; // setengah lebar serangan (meter)
function mulaiMonsterB() { const r = R, k = r.k; k.st = 'mbidik'; k.M = { x: clamp(r.x, -3.3, 3.3), t: 1.9 * (r.kendur > 1 ? 1.12 : 1), f: 0 }; k.M.T = k.M.t; k.L = []; k.rig.play('semprot'); const p = pj(k.x, k.gap, 3); Fx.word('BIBIR MONSTER!', W / 2, Math.min(330, p[1] - 60), 104, '#ff3f7a', { l: 1.3, r: -.04 }); Snd.play('monster'); getar(60); }
function updMonsterB(dt) {
  const r = R, k = r.k, m = k.M; if (!m) return; if (k.st !== 'mbidik' && k.st !== 'mterbang') { k.M = null; return; }
  if (k.st === 'mbidik') { m.t -= dt; if (m.t > m.T * .46) m.x += clamp(clamp(r.x, -3.3, 3.3) - m.x, -4.5 * dt, 4.5 * dt); if (m.t <= 0) { k.st = 'mterbang'; Snd.play('lempar'); Snd.play('monsterlepas'); r.shake = Math.max(r.shake, 14); } return; }
  m.f += dt / .5; if (m.f < 1) return; const p = pj(m.x, .3, .6); Fx.wet(p[0], p[1], 26, '#ff9ab5'); Fx.ring(p[0], p[1], 190, '#ff7da0'); r.shake = Math.max(r.shake, 20); Snd.play('chup'); if (Math.abs(m.x - r.x) < MON && lukaB('DIKOKOP MONSTER!')) { r.splat = 1; r.v *= .55; } else if (Math.abs(m.x - r.x) >= MON) { tambahSkor(150, W / 2, 620); Fx.word('LOLOS!', pj(r.x, 0)[0], 560, 64, '#8fe08a', { l: .7 }); }
  k.M = null; k.st = 'jalan'; k.t = Math.max(k.t, 2.4); k.mt = (15 - r.li * 1.5) * rand(.9, 1.2) * r.kendur; k.rig.play('ejek');
}
function gbrMonsterB(c) {
  const r = R, k = r.k, m = k.M; if (!m || r.phase !== 'main') return; const a = pj(k.x, k.gap, 2.2);
  { const g = Math.max(.5, k.gap - 1.2), al = .26 + .2 * S(r.t * 22); c.beginPath(); for (let i = 0; i <= 8; i++) { const q = pj(m.x - MON, lerp(-2.4, g, i / 8), .02); c.lineTo(q[0], q[1]); } for (let i = 8; i >= 0; i--) { const q = pj(m.x + MON, lerp(-2.4, g, i / 8), .02); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = `rgba(255,30,110,${al})`; c.fill(); c.lineWidth = 7; c.strokeStyle = '#ff2b6d'; c.setLineDash([26, 16]); c.stroke(); c.setLineDash([]); }
  if (k.st === 'mbidik') { const u = 1 - m.t / m.T, d = m.x > 0 ? -1 : 1, q = pj(m.x + d * (MON + 1.3), Pt.touch ? 5.5 : 1.5, .1), z = 1 + S(r.t * 18) * .1; if (Math.abs(r.x - m.x) < MON) { c.save(); c.translate(q[0], q[1] - 40); c.scale(z * d, z); poly(c, [[62, 0], [6, -52], [6, -22], [-52, -22], [-52, 22], [6, 22], [6, 52]], '#7be08a', 7); c.restore(); } bibirMonster(c, a[0], a[1], .35 + u * 1.05, .25 + u * .75, r.t); }
  else { const u = m.f * m.f, e = pj(m.x, .4, .9), s = lerp(1.4, MON * e[2] / 104, u); bibirMonster(c, lerp(a[0], e[0], u), lerp(a[1], e[1], u) - S(m.f * Math.PI) * 60, s, 1, r.t); }
}

/* ---------- jurus di mode tembak-tembakan ---------- */
const MONL = 320; // setengah lebar serangan di lantai jagoan (piksel virtual)
function mulaiMonster(v) { v.mon = rand(15, 19) - G.li * 1.5; v.mx = G.hero.x; v.monD = 0; v.rig.play('semprot'); vGo('monster', 1.8); v.full = 1.8; Fx.word('JURUS BIBIR MONSTER!', W / 2, 300, 96, '#ff3f7a', { l: 1.4, r: -.04 }); Snd.play('monster'); getar(60); }
function updMonster(v, dt) {
  if (v.t > .7) v.mx = damp(v.mx, clamp(G.hero.x, 420, W - 420), 6, dt); if (v.t > 0) return; const hd = vHead();
  G.kiss.push({ mon: 1, hp: 4, lebar: MONL, x0: hd[0], y0: hd[1], x: hd[0], y: hd[1], tx: v.mx, t: 0, d: .85, sd: rand(9), s: 1 }); Snd.play('lempar'); Snd.play('monsterlepas'); G.shake = 12; v.rig.play('ejek'); vGo('gaya', .7);
}
function gbrZona(c, x, l, a = .4) { c.beginPath(); c.ellipse(x, 1010, l, 44, 0, 0, TAU); c.fillStyle = `rgba(255,30,100,${a})`; c.fill(); c.lineWidth = 7; c.strokeStyle = '#ff3f7a'; c.setLineDash([26, 16]); c.stroke(); c.setLineDash([]); }
function gbrMonster(c) { const v = G.v; if (v.st !== 'monster' || !v.vis || G.phase !== 'main') return; const u = clamp(1 - v.t / v.full), hd = vHead(); gbrZona(c, v.mx, MONL, .28 + .16 * S(G.t * 22)); bibirMonster(c, hd[0], hd[1], .3 + u * .95, .25 + u * .75, G.t); }

/* ---------- tombol sentuh: digambar di kanvas selebar layar, jadi ada di tepi layar, bukan di tepi gambar ---------- */
const otomatis = () => Pt.touch && Save.d.otomatis === true; // balapan: menembak sendiri saat sejalur; bawaannya mati, dinyalakan di menu jeda
const kon = document.createElement('canvas'); kon.id = 'kontrol'; kon.setAttribute('aria-hidden', 'true'); document.getElementById('game').after(kon);
const aman = document.createElement('div'); aman.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(aman);
let konSig = '', konK = 1, konD = 1;
/* ukuran tombol dihitung dari ukuran layar sebenarnya, sekitar selebar jempol di semua HP */
function aturTombol(iw, ih) {
  const lw = rebah ? ih : iw, lh = rebah ? iw : ih, k = cssW / W, p = getComputedStyle(aman), n = s => parseFloat(p['padding' + s]) || 0, [kr, kn, bw] = rebah ? [n('Top'), n('Bottom'), n('Left')] : [n('Left'), n('Right'), n('Bottom')];
  konK = k; konD = Math.min(devicePixelRatio || 1, 2); const w = Math.round(lw * konD), h = Math.round(lh * konD); if (kon.width !== w || kon.height !== h) { kon.width = w; kon.height = h; } kon.style.width = lw + 'px'; kon.style.height = lh + 'px'; kon.style.transform = 'translate(-50%,-50%)' + (rebah ? ' rotate(90deg)' : ''); konSig = null;
  const s = 1 / k, m = 14 * s, ex = (lw * s - W) / 2, ey = (lh * s - H) / 2, rB = clamp(Math.min(lw, lh) * .15, 46, 78) * s, rA = rB * .92, rC = rB * .72, xl = -ex + kr * s + m, xr = W + ex - kn * s - m, yb = H + ey - bw * s - m;
  PAD.rA = rA; PAD.rB = rB; PAD.rC = rC; PAD.kiri = [xl + rA, yb - rA]; PAD.kanan = [xl + rA * 3 + 10 * s, yb - rA]; PAD.guling = [xr - rB, yb - rB]; PAD.rD = rB * 1.08; PAD.alat = [xr - PAD.rD, yb - rB * 2 - 12 * s - PAD.rD]; PAD.isi = [xr - rB * 2 - rC - 8 * s, yb - rC]; PAD.peluru = Math.min(700, Math.round(PAD.guling[1] - rB - 100));
}
function peranSentuh(x, y) {
  if (!Pt.touch || paused || !mainkah() || fase() !== 'main') return 'aim'; const B = scr === 'balap' ? otomatis() ? ['roll'] : ['tembak', 'roll'] : ['roll', 'isi'];
  if (scr === 'balap' && jarak(x, y, PAD.alat) < PAD.rD * 1.12) { if (R.alat.length) return 'alat'; if (R.t - R.alatT < .7) return 'diam'; } // sesudah dipakai, ketukan lebih tidak dihitung bidikan
  if (x < PAD.kanan[0] + PAD.rA * 1.35 && y > PAD.kiri[1] - PAD.rA * 1.6) return sisi(x); if (B[1] && jarak(x, y, PAD.isi) < PAD.rC * 1.25) return B[1]; if (jarak(x, y, PAD.guling) < PAD.rB * 1.25 || x > PAD.guling[0] && y > PAD.guling[1]) return B[0]; return 'aim';
}
function gbrKontrol() {
  const on = Pt.touch && mainkah() && fase() === 'main' && !paused && !papan && !petunjuk && !wipe, bl = scr === 'balap', sig = on ? [scr, In.left, In.right, In.auto, otomatis(), bl ? R.y > 0 : G.hero.roll > 0, bl ? R.alat.join('+') + (R.alat.length ? Math.floor(R.t * 5) % 2 : '') : G.hero.rel > 0].join() : ''; if (sig === konSig) return; konSig = sig;
  const c = kon.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kon.width, kon.height); if (!on) return; const q = konK * konD; c.setTransform(q, 0, 0, q, kon.width / 2 - W / 2 * q, kon.height / 2 - H / 2 * q);
  const B = (p, r, s, a) => { c.globalAlpha = a ? .95 : .6; ell(c, p[0], p[1], r, r, a ? '#ffd23f' : '#fff6dc', 6); c.globalAlpha = a ? 1 : .85; if (s.length > 1) text(c, s, p[0], p[1] + 3, r * (s.length > 5 ? .42 : .48), { w: 800 }); else { const d = (s === '<' ? -1 : 1) * r / 112; poly(c, [[p[0] + 50 * d, p[1]], [p[0] - 32 * d, p[1] - 52 * r / 112], [p[0] - 32 * d, p[1] + 52 * r / 112]], INK, 6); } c.globalAlpha = 1; };
  B(PAD.kiri, PAD.rA, '<', In.left); B(PAD.kanan, PAD.rA, '>', In.right);
  if (!bl) { B(PAD.guling, PAD.rB, 'GULING', G.hero.roll > 0); B(PAD.isi, PAD.rC, 'ISI', G.hero.rel > 0); } else if (otomatis()) B(PAD.guling, PAD.rB, 'LOMPAT', R.y > 0); else { B(PAD.guling, PAD.rB, 'TEMBAK', In.auto); B(PAD.isi, PAD.rC, 'LOMPAT', R.y > 0); }
  if (bl && R.alat.length) { // tombol besar untuk menembakkan alat dari kotak ?
    const n = R.alat[0], a = ALAT[n], [x, y] = PAD.alat, r = PAD.rD, kd = Math.floor(R.t * 5) % 2; ell(c, x, y, r, r, kd ? '#fff' : a.col, 7); ell(c, x, y, r * .87, r * .87, '#ffe27a', 5); c.save(); c.translate(x, y - r * .2); ikonAlat(c, n, r / 92); c.restore();
    text(c, a.tombol, x, y + r * .5, r * .32, { w: 800, col: '#fff', out: 9 }); if (R.alat.length > 1) { ell(c, x - r * .72, y - r * .7, r * .27, r * .27, '#e5342a', 5); text(c, 'x' + R.alat.length, x - r * .72, y - r * .7 + 2, r * .3, { w: 800, col: '#fff' }); }
  }
}
