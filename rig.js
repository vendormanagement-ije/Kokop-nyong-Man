'use strict';
/* ===== Karakter berkerangka: semua sendi dihitung tiap frame dengan pegas ===== */
const BASE = { hx: 0, hy: 0, lean: 0, head: 0, aLs: .12, aLe: .2, aRs: -.12, aRe: .25, fLx: 15, fLy: 0, fRx: -15, fRy: 0, fLa: 0, fRa: 0,
  pucker: 0, open: 0, smile: 0, brow: 0, eye: 1, sq: 1, turn: .5, spin: 0, lift: 0 };
const KEYS = Object.keys(BASE);

const S = Math.sin, C = Math.cos;
/* setiap animasi mengembalikan target pose; f = kekakuan pegas, z = redaman */
const ANIM = {
  idle: (r, t) => ({ hy: 2 + S(t * 2.1) * 2, aLs: .16 + S(t * 2.1) * .03, aLe: .28, aRs: -.14 - S(t * 2.1) * .03, aRe: .3, head: S(t * 1.1) * .03 }),
  cool: (r, t) => ({ hy: 2 + S(t * 2.4) * 2.4, hx: S(t * 1.2) * 4, lean: -.04, aLs: .24, aLe: -.3, aRs: -.36, aRe: .42, fLx: 24, fRx: -20, head: -.06 + S(t * 1.2) * .05, smile: .8, turn: .28, pucker: .3 }),
  walk: (r, t) => { const p = r.phase, a = C(p); return { hy: 3 + C(2 * p) * 3.5, lean: .05, aLs: .05 - a * .5, aLe: .35 + a * -.15, aRs: a * .5, aRe: .35 + a * .15, fLx: a * 40, fLy: -Math.max(0, -S(p)) * 20, fRx: -a * 40, fRy: -Math.max(0, S(p)) * 20, fLa: -S(p) * .2 * (a > 0 ? 1 : 2), fRa: S(p) * .2 * (a < 0 ? 1 : 2), f: 42, z: 1, turn: .72 }; },
  run: (r, t) => { const p = r.phase, a = C(p); return { hy: -2 + C(2 * p) * 9, lean: .3, aLs: .1 - a * 1.05, aLe: 1.55, aRs: .1 + a * 1.05, aRe: 1.55, fLx: a * 74 - 6, fLy: -Math.max(0, -S(p + .3)) * 52, fRx: -a * 74 - 6, fRy: -Math.max(0, S(p + .3)) * 52, fLa: a < 0 ? .75 * -a : -.28 * a, fRa: a > 0 ? .75 * a : .28 * a, head: -.16, f: 48, z: 1, turn: .8 }; },
  /* --- Kokop-nyong Man --- */
  monyong: (r, t) => ({ hx: 10 + S(t * 22) * 1.6, hy: 7, lean: .34 + S(t * 7) * .04, head: .02, aLs: 1.45, aLe: .3 + S(t * 9) * .1, aRs: 1.25, aRe: .35 - S(t * 9) * .1, fLx: 34, fRx: -36, fRa: .35, fRy: -4, pucker: 1.05 + S(t * 12) * .12, brow: .7, turn: .92, f: 16, z: .55 }),
  kokop: (r, t) => ({ hx: 26 + S(t * 26) * 3, hy: 4, lean: .42 + S(t * 13) * .05, head: -.04 + S(t * 13) * .06, aLs: 1.62, aLe: .42, aRs: 1.38, aRe: .5, fLx: 42, fRx: -44, fRa: .6, fRy: -8, pucker: 1.4, brow: 1, turn: .96, f: 24, z: .6 }),
  lempar: (r, t) => { const k = clamp(r.at / .42), b = r.at < .42; return { lean: b ? -.2 : .3, hx: b ? -10 : 14, aLs: b ? 1.9 : 1.5, aLe: b ? 1.6 : .1, aRs: -.5, aRe: .8, head: b ? -.15 : .1, pucker: b ? 1.3 * k : .8, fLx: 32, fRx: -28, turn: .35, brow: .6, f: 20, z: .55 }; },
  ejek: (r, t) => ({ hx: S(t * 9) * 12, hy: 6 + Math.abs(C(t * 9)) * 9, lean: S(t * 9) * .12, aLs: 1.1 + S(t * 9) * .4, aLe: 2.1, aRs: -1.1 + S(t * 9) * .4, aRe: -2.0, head: S(t * 9 + 1) * .2, smile: 1, open: .35, pucker: .2, fLx: 26, fRx: -26, turn: .12, f: 22, z: .7 }),
  kena: (r, t) => ({ hx: -22, hy: 10, lean: -.5, head: -.42, aLs: 1.9, aLe: .5, aRs: -1.7, aRe: -.4, fLx: 44, fLy: -26, fLa: -.5, fRx: -34, open: .95, brow: 1, pucker: .1, turn: .5, f: 26, z: .42 }),
  ko: (r, t) => ({ lift: 0, spin: -1.5, hy: 0, lean: .06, head: .1 + S(t * 3) * .1, aLs: 2.5, aLe: .5, aRs: -1.5, aRe: -.3, fLx: 32, fLy: -10, fRx: -22, open: .5, brow: 1, turn: .3, f: 12, z: .55 }),
  ampun: (r, t) => ({ hy: 74, lean: .22 + S(t * 5) * .06, head: .12, aLs: 1.25, aLe: 1.1, aRs: 1.15, aRe: 1.2, fLx: 6, fRx: -70, fRa: 1.2, fLa: 0, open: .5 + S(t * 11) * .25, brow: 1, turn: .7, f: 14, z: .7 }),
  minum: (r, t) => ({ lean: -.12, head: -.3, aLs: 1.5, aLe: 1.75, aRs: -.3, aRe: .5, pucker: .5, turn: .8, f: 12, z: .8 }),
  setrum: (r, t) => ({ hx: S(t * 70) * 5, hy: -6, lift: 34 + S(t * 6) * 8, lean: -.1, head: -.2 + S(t * 60) * .07, aLs: 1.8 + S(t * 50) * .15, aLe: .3, aRs: -1.8 - S(t * 55) * .15, aRe: -.3, fLx: 36, fRx: -36, fLa: .6, fRa: .6, pucker: 1.3, brow: 1, turn: .15, f: 30, z: .8 }),
  terbang: (r, t) => ({ lift: 30 + S(t * 3) * 9, lean: -.08, aLs: .9 + S(t * 3) * .1, aLe: 1.2, aRs: -.9 - S(t * 3) * .1, aRe: -1.2, fLx: 22, fRx: -14, fRy: -30, fLa: .5, fRa: .8, pucker: .9, smile: .5, turn: .2, f: 12, z: .7 }),
  melesat: (r, t) => ({ hx: -24, hy: -8 + S(t * 9) * 4, lift: 44 + S(t * 6) * 6, lean: .98, head: -.62, aLs: 2.0, aLe: .04, aRs: .1, aRe: -.35, fLx: -168, fLy: -128 + S(t * 13) * 7, fRx: -150, fRy: -104 - S(t * 13) * 7, fLa: 1.3, fRa: 1.3, pucker: 1.1, brow: -.5, turn: .92, f: 20, z: .75 }),
  /* --- warga --- */
  kerja: (r, t) => ({ hy: 2, lean: .1, head: .14 + S(t * .9) * .04, aLs: .7 + S(t * 13) * .05, aLe: .95, aRs: .62 + S(t * 11) * .05, aRe: 1.05, turn: .55, f: 14, z: .9 }),
  ngobrol: (r, t) => ({ hy: 2 + S(t * 3) * 1.5, lean: S(t * 1.4) * .04, aLs: .7 + S(t * 3.1) * .3, aLe: 1.3 + S(t * 4.3) * .35, aRs: -.1, aRe: .4, open: .25 + .25 * S(t * 11) * S(t * 2.7), smile: .7, head: S(t * 2) * .06, f: 14, z: .8 }),
  takut: (r, t) => ({ hx: -10 + S(t * 40) * 2, hy: 9, lean: -.24, head: -.1 + S(t * 34) * .03, aLs: 1.6, aLe: 1.1, aRs: 1.2, aRe: 1.35, fLx: 22, fRx: -30, open: .85 + S(t * 20) * .12, brow: 1, eye: 1.35, turn: .5, f: 24, z: .5 }),
  dikokop: (r, t) => ({ hx: -18 + S(t * 26) * 3, hy: 8, lean: -.36, head: -.34 + S(t * 13) * .08, aLs: 1.9 + S(t * 19) * .4, aLe: .5, aRs: -1.5 + S(t * 21) * .4, aRe: -.4, fLx: 30, fLy: -14, fRx: -24, open: 1, brow: 1, eye: 1.45, turn: .2, f: 24, z: .5 }),
  jijik: (r, t) => ({ hy: 16, lean: .3, head: .22 + S(t * 16) * .07, aLs: 1.0 + S(t * 16) * .12, aLe: 2.15, aRs: .3, aRe: .8, open: .45, brow: 1, eye: .6, turn: .4, f: 18, z: .6 }),
  lega: (r, t) => ({ hy: -Math.abs(S(t * 7)) * 22, lift: 0, aLs: 2.6 + S(t * 14) * .2, aLe: .25, aRs: -2.6 - S(t * 14) * .2, aRe: -.25, smile: 1, open: .6, head: S(t * 7) * .06, turn: .2, f: 26, z: .6 }),
  marah: (r, t) => ({ hy: 4, lean: .16, aLs: 1.55 + S(t * 10) * .1, aLe: .1, aRs: -2.5 + S(t * 10) * .25, aRe: -.5, open: .8 + S(t * 15) * .2, brow: -1, fLx: 26, fRx: -26, turn: .7, f: 20, z: .6 }),
  /* --- hero --- */
  pose: (r, t) => ({ hy: 3 + S(t * 2.2) * 2, hx: S(t * 1.1) * 2, lean: -.04, aLs: .95, aLe: 1.35 + S(t * 2.2) * .03, aRs: -.55, aRe: .95, fLx: 28, fRx: -26, smile: .75, brow: -.5, head: S(t * 1.3) * .03, turn: .4, f: 12, z: .7 }),
  siaga: (r, t) => ({ hy: 10 + S(t * 2.6) * 2, lean: 0, fLx: 30, fRx: -30, aLs: .6, aLe: 1.4, aRs: -.4, aRe: .6, turn: .22, brow: -.6, f: 18, z: .8 }),
  guling: (r, t) => ({ hy: 58, lean: .7, head: .5, aLs: 1.4, aLe: 1.6, aRs: 1.2, aRe: 1.6, fLx: 20, fLy: -46, fRx: -10, fRy: -50, turn: .8, f: 34, z: .8 }),
  sakit: (r, t) => ({ hx: -8, hy: 14, lean: -.2, head: -.2, aLs: 1.2, aLe: 1.6, aRs: -.8, aRe: -.4, open: .8, brow: 1, turn: .3, f: 26, z: .5 })
};

function tanduk(c, col) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -44); c.bezierCurveTo(s * 56, -58, s * 60, -84, s * 42, -104); c.bezierCurveTo(s * 42, -84, s * 30, -74, s * 14, -64); c.closePath(); fs(c, col, 3.4); } }
class Rig {
  constructor(look) {
    this.look = look; this.p = { ...BASE }; this.v = {}; KEYS.forEach(k => this.v[k] = 0);
    this.t = rand(20); this.at = 0; this.phase = rand(TAU); this.name = 'idle';
    this.d = 1; this.sway = 0; this.swayV = 0; this.nextBlink = rand(1, 4); this.blink = 0; this.lx = null; this.hurt = 0;
  }
  play(n) { if (this.name !== n) { this.name = n; this.at = 0; } }
  snap() { const g = { ...BASE, ...(ANIM[this.name](this, this.t)) }; KEYS.forEach(k => { this.p[k] = g[k]; this.v[k] = 0; }); }
  /* dx = perpindahan mendatar (satuan rangka/detik) untuk langkah kaki & kibasan baju */
  update(dt, speed = 0, dir = null) {
    this.t += dt; this.at += dt;
    const stride = this.name === 'run' ? 148 : 80;
    this.phase = (this.phase - Math.abs(speed) / stride * Math.PI * dt) % (TAU * 100);
    if (dir) this.d = damp(this.d, dir, 14, dt);
    const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n, g = ANIM[this.name](this, this.t), f = g.f || 13, z = g.z || .8;
    const lo = this.look.minPucker || 0;
    for (let i = 0; i < n; i++) {
      for (const k of KEYS) { let tg = g[k] ?? BASE[k]; if (k === 'pucker') tg = Math.max(tg, lo); const v = this.v; v[k] += (f * f * (tg - this.p[k]) - 2 * z * f * v[k]) * h; this.p[k] += v[k] * h; }
      const tgt = clamp(-speed * .05 - this.v.hx * .05 - this.v.lean * 6, -26, 26);
      this.swayV += (150 * (tgt - this.sway) - 11 * this.swayV) * h; this.sway += this.swayV * h;
    }
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink = .14; this.nextBlink = rand(1.6, 4.5); }
    this.blink = Math.max(0, this.blink - dt); this.hurt = Math.max(0, this.hurt - dt);
  }
  /* gambar di (x,y)=telapak kaki. o: {back, aim:{x,y}, weapon, held, shadow, ghost} */
  draw(c, x, y, s, o = {}) {
    const p = this.p, L = this.look, sg = this.d < 0 ? -1 : 1, t = clamp(p.turn * Math.min(1, Math.abs(this.d) * 1.05), 0, 1);
    if (o.shadow !== false) { const q = 1 - Math.min(.6, p.lift * .006); c.save(); c.translate(x, y + 2); c.transform(1, 0, .9, .24, 0, 0); c.globalAlpha *= .17 * q; c.beginPath(); c.moveTo(-34 * s, 0); c.lineTo(34 * s, 0); c.lineTo(48 * s, -190 * s); c.quadraticCurveTo(46 * s, -300 * s, 26 * s, -312 * s); c.arc(0, -340 * s, 38 * s, .6, 2.54, true); c.quadraticCurveTo(-46 * s, -300 * s, -48 * s, -190 * s); c.closePath(); c.fillStyle = '#1a1030'; c.fill(); c.restore(); ell(c, x + 6 * s, y + 2, (58 - p.lift * .25) * s, 13 * s, `rgba(24,16,28,${.34 - p.lift * .002})`); }
    LOD = o.lod ?? (s < (KUAL > 1 ? .95 : .55)); c.save(); c.translate(x, y - p.lift * s); c.scale(s * sg, s); if (L.h) c.scale(L.w || L.h, L.h);
    if (p.spin) { c.translate(0, -26 * Math.min(1, Math.abs(p.spin))); c.rotate(p.spin); c.translate(0, 0); }
    if (o.roll) { c.translate(0, -90); c.rotate(o.roll); c.translate(0, 90); }
    drawBody(c, this, p, L, t, sg, o);
    c.restore(); LOD = false;
  }
  /* pilih cara gambar menurut tingkat kualitas; utama = tokoh yang sedang jadi pusat perhatian */
  paint(c, x, y, s, o = {}, utama = false) { if (o.merah > 0) { this.drawHemat(c, x, y, s, o, 1); return; } const n = o.roll || Math.abs(this.p.spin) > .3 ? 0 : utama ? [0, 1, 2, 2][KUAL] : [0, 2, 3, 4][KUAL]; this.isi = utama; n || utama && KUAL < 3 && !(o.roll || Math.abs(this.p.spin) > .3) ? this.drawHemat(c, x, y, s, o, n || 1) : this.draw(c, x, y, s, o); }
  /* versi hemat: pose digambar ulang tiap beberapa frame, posisi tetap diperbarui tiap frame */
  drawHemat(c, x, y, s, o, tiap) {
    const k = c.canvas.width / (W + UX * 2), w = Math.ceil(560 * s * k), h = Math.ceil(660 * s * k), id = this.id ??= ++Rig.n;
    if (!this.cv || Math.abs(this.cs / s - 1) > .06 || this.ck !== k || (FRAME + id) % tiap === 0) {
      if (!this.cv) this.cv = mkCanvas(w, h); if (this.cv.width < w || this.cv.height < h) { this.cv.width = w; this.cv.height = h; }
      const q = this.cv.getContext('2d', { willReadFrequently: SPRITE_CPU }); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.cv.width, this.cv.height); q.setTransform(k, 0, 0, k, 0, 0); KEPALA.length = 0; this.draw(q, 280 * s, 610 * s, s, o); if (o.merah > 0) { q.save(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(255,24,36,${o.merah})`; q.fillRect(0, 0, 560 * s, 660 * s); q.restore(); } if (this.isi && KUAL < 3 && w <= this.cv.width) { const v = Timbul2D.olah(this.cv, this.cv.width, this.cv.height, k * s); if (v) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.cv.width, this.cv.height); q.drawImage(v, 0, v.height - this.cv.height, this.cv.width, this.cv.height, 0, 0, this.cv.width, this.cv.height); } } this.cs = s; this.ck = k;
    }
    const z = s / this.cs; c.drawImage(this.cv, x - 280 * s, y - 610 * s, this.cv.width / k * z, this.cv.height / k * z);
  }
}

/* posisi kepala relatif telapak kaki (satuan rangka, belum dibalik arah) */
function headLocal(r) { const p = r.p; if (Math.abs(p.spin) > .7) return [-300 * Math.sign(-p.spin) * -1, -40]; const t = p.turn, a = p.lean * .45 + p.head; return [p.hx + Math.sin(p.lean) * 134 + Math.sin(a) * 60 + t * 11, -186 + p.hy - Math.cos(p.lean) * 134 - Math.cos(a) * 56 - p.lift]; }
Rig.n = 0;
/* ---------- potongan tubuh ---------- */
let LS = 1; // arah cahaya lokal
let LOD = false, KUAL = 1, FRAME = 0, SPRITE_CPU = true; // KUAL 0 = penuh ... 3 = paling ringan
function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const m = l1 + l2 - .5; if (d > m) { dx *= m / d; dy *= m / d; d = m; } d = Math.max(d, Math.abs(l1 - l2) + 1);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) - a * bend;
  return [ax + C(b) * l1, ay + S(b) * l1, ax + dx, ay + dy];
}
function limb(c, p0, p1, p2, r, col, o = {}) {
  const [r0, r1, r2] = r, pts = [], k = .34, A = [lerp(p1[0], p0[0], k), lerp(p1[1], p0[1], k)], B = [lerp(p1[0], p2[0], k), lerp(p1[1], p2[1], k)];
  for (let i = 0; i < 4; i++) pts.push([lerp(p0[0], A[0], i / 4), lerp(p0[1], A[1], i / 4), lerp(r0, r1, i / 4 * .66)]);
  for (let i = 0; i <= 6; i++) { const u = i / 6, q = 1 - u; pts.push([q * q * A[0] + 2 * q * u * p1[0] + u * u * B[0], q * q * A[1] + 2 * q * u * p1[1] + u * u * B[1], lerp(lerp(r0, r1, .66), lerp(r1, r2, .34), u)]); }
  for (let i = 1; i <= 4; i++) pts.push([lerp(B[0], p2[0], i / 4), lerp(B[1], p2[1], i / 4), lerp(lerp(r1, r2, .34), r2, i / 4)]);
  const Lf = [], Rt = [], n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; pts[i][3] = -dy / d; pts[i][4] = dx / d; Lf.push([pts[i][0] - dy / d * pts[i][2], pts[i][1] + dx / d * pts[i][2]]); Rt.push([pts[i][0] + dy / d * pts[i][2], pts[i][1] - dx / d * pts[i][2]]); }
  const curve = (a, mv) => { if (mv) c.moveTo(a[0][0], a[0][1]); else c.lineTo(a[0][0], a[0][1]); for (let i = 1; i < a.length - 1; i++) c.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); c.lineTo(a[a.length - 1][0], a[a.length - 1][1]); };
  c.beginPath(); curve(Lf, 1); const e = pts[n - 1]; c.quadraticCurveTo(e[0] - (e[1] - pts[n - 2][1]) * 0 + e[4] * 0, e[1], Rt[n - 1][0], Rt[n - 1][1]); curve([...Rt].reverse()); c.closePath(); c.fillStyle = col; c.fill(); ell(c, p0[0], p0[1], r0 * .98, r0 * .98, col);
  // sisi bayangan
  let sm = 0; pts.forEach(q => sm += q[3] * .7 * LS + q[4] * .6); const E = sm > 0 ? Lf : Rt, sgn = sm > 0 ? 1 : -1;
  const inner = pts.map((q, i) => [q[0] + q[3] * q[2] * sgn * (.2 + .25 * S(i * .9)), q[1] + q[4] * q[2] * sgn * (.2 + .25 * S(i * .9))]);
  c.beginPath(); curve(E, 1); curve(inner.reverse()); c.closePath(); c.fillStyle = shade(col, o.dk ?? -.2); c.fill();
  if (o.lit && !LOD) { const l = (sm > 0 ? Rt : Lf).map((q, i) => [lerp(pts[i][0], q[0], .72), lerp(pts[i][1], q[1], .72)]).slice(2, -2); c.beginPath(); curve(l, 1); c.lineWidth = r1 * .22; c.strokeStyle = o.lit; c.lineCap = 'round'; c.stroke(); }
  // lipatan kain di siku / lutut
  const m = pts[6]; const bend = Math.abs((p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0])) / 7000;
  if (o.fold !== false && !LOD) { c.beginPath(); for (const j of [-1, 0, 1]) { const q = pts[6 + j * 2], w = q[2] * sgn; c.moveTo(q[0] - q[3] * w * .92, q[1] - q[4] * w * .92); c.quadraticCurveTo(q[0] - q[3] * w * .5 - q[4] * j * 2, q[1] - q[4] * w * .5 + q[3] * j * 2, q[0] + q[3] * w * (j ? -.1 : .2) + q[4] * j * 4 * sgn, q[1] + q[4] * w * (j ? -.1 : .2) - q[3] * j * 4 * sgn); } c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .6); c.lineCap = 'round'; c.stroke(); }
  c.lineWidth = 3.2; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
  const sk = o.skip ?? 2; c.beginPath(); curve(Lf.slice(sk), 1); c.lineTo(...Rt[n - 1]); curve(Rt.slice(sk), 1); c.stroke();
  if (!LOD) { c.beginPath(); curve(E.slice(sk + 1), 1); c.lineWidth = 4.6; c.stroke(); }
  return Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
}
function cuff(c, x, y, a, r, col) { c.save(); c.translate(x, y); c.rotate(a); rr(c, -7, -r - 1, 13, r * 2 + 2, 4); fs(c, col, 2.8); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(-5, i * r * .38); c.lineTo(4, i * r * .38); } c.lineWidth = 1.2; c.strokeStyle = alpha(INK, .5); c.stroke(); c.restore(); }
function hand(c, x, y, a, type, skin, k = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k * LSH);
  const fg = type === 'fist' ? [[12, -8, 17, -6], [13, -3, 19, -1], [13, 3, 18, 4], [11, 7, 15, 9]] : type === 'grab' ? [[11, -8, 27, -9, 31, -1], [13, -3, 31, -3, 34, 5], [13, 3, 29, 4, 31, 11], [10, 8, 23, 10, 24, 16]] : type === 'point' ? [[11, -7, 33, -8], [12, -2, 18, 0], [12, 3, 17, 5], [10, 7, 14, 9]] : [[9, -9, 25, -17], [12, -4, 31, -7], [12, 2, 31, 4], [10, 7, 25, 13]];
  const th = type === 'fist' ? [4, -7, 13, -12] : [2, -8, 13, -20];
  const st = () => { c.beginPath(); for (const f of fg) { c.moveTo(f[0], f[1]); f.length > 4 ? c.quadraticCurveTo(f[2], f[3], f[4], f[5]) : c.lineTo(f[2], f[3]); } c.moveTo(th[0], th[1]); c.lineTo(th[2], th[3]); c.stroke(); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = 13; st(); ell(c, 7, 0, 13, 12.5, INK);
  c.strokeStyle = skin; c.lineWidth = 8; st(); ell(c, 7, 0, 10.4, 10, skin); if (LOD) { c.restore(); return; }
  c.strokeStyle = shade(skin, -.22); c.lineWidth = 2; c.beginPath(); c.moveTo(3, 8); c.quadraticCurveTo(12, 9, 17, 6); c.stroke();
  c.strokeStyle = alpha(INK, .75); c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 3; i++) { const m = (fg[i][1] + fg[i + 1][1]) / 2; c.moveTo(11, m); c.lineTo(17, m + (fg[i][3] - fg[i][1]) * .4); } c.stroke();
  c.restore();
}
let LSH = 1;
function shoe(c, x, y, a, t, L) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(lerp(.74, 1, t), 1);
  const ty = L.shoe || 'sneaker', col = L.shoeCol || '#2b2a30';
  if (ty === 'sandal' || ty === 'bare') {
    c.beginPath(); c.moveTo(-13, -8); c.quadraticCurveTo(-17, 8, -8, 9); c.lineTo(28, 9); c.quadraticCurveTo(37, 7, 31, 0); c.quadraticCurveTo(18, -3, 11, -9); fs(c, L.skin, 2.8);
    c.beginPath(); c.moveTo(-15, 8); c.lineTo(33, 8); c.lineWidth = 6.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.moveTo(4, 7); c.quadraticCurveTo(14, -8, 23, 6); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = col; c.stroke();
  } else {
    c.beginPath(); c.moveTo(-13, -12); c.quadraticCurveTo(-18, 2, -16, 8); c.lineTo(34, 8); c.quadraticCurveTo(39, -1, 27, -5); c.quadraticCurveTo(16, -8, 12, -13); c.closePath(); fs(c, col, 3.2);
    c.beginPath(); c.moveTo(-15, 1); c.quadraticCurveTo(8, 6, 34, 2); c.lineTo(34, 8); c.lineTo(-16, 8); c.closePath(); c.fillStyle = shade(col, -.3); c.fill();
    rr(c, -18, 6, 56, 7, 3.4); fs(c, ty === 'sneaker' ? '#f1ece2' : '#17120f', 2.6);
    if (ty === 'sneaker') { c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(9 + i * 6, -9 + i * 2.6); c.lineTo(14 + i * 6, -3 + i * 1.4); } c.lineWidth = 2.6; c.strokeStyle = '#f1ece2'; c.stroke(); c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-2, 3, 9, -2); c.stroke(); }
    else { c.beginPath(); c.moveTo(19, -3); c.quadraticCurveTo(27, -3, 31, 1); c.lineWidth = 2; c.strokeStyle = shade(col, .45); c.stroke(); }
  }
  c.restore();
}

function drawBody(c, r, p, L, t, sg, o) {
  LS = sg; const skin = L.skin, back = !!o.back, sw = r.sway;
  const hipX = p.hx, hipY = -186 + p.hy;
  const hl = lerp(19, 7, t), cl = C(p.lean), sl = S(p.lean), tor = L.torso || 134;
  const T = (x, y) => [hipX + x * cl - y * sl * 1, hipY + x * sl + y * cl]; // kerangka badan -> lokal
  const gm = L.tebal || 1, shw = lerp(L.sh || 53, 17 * gm, t), pants = L.pants || '#2c3d5c';
  // kaki
  const leg = (sx, fx, fy, fa, far) => {
    const h = [hipX + sx, hipY + 4], ax = fx + sx * .5 - 4 * t, ay = fy - 13, k = ik(h[0], h[1], ax, ay, 88, 88, t < .12 && !far ? -1 : 1);
    if (L.skirt) { k[0] = (h[0] + k[2]) / 2; k[1] = (h[1] + k[3]) / 2; } else if (t < .5) k[0] = lerp((h[0] + k[2]) / 2 + Math.sign(sx) * 4, k[0], t * 2);
    shoe(c, k[2], k[3] + 1, fa, t, L);
    const col = L.skirt ? skin : far ? shade(pants, -.14) : pants;
    if (L.shorts) { limb(c, h, [k[0], k[1]], [k[2], k[3]], [15, 13, 9], skin, { fold: false }); const m = [lerp(h[0], k[0], 1), lerp(h[1], k[1], 1)]; limb(c, h, [(h[0] + m[0]) / 2, (h[1] + m[1]) / 2], m, [23, 22, 21], col, { fold: false }); }
    else limb(c, h, [k[0], k[1]], [k[2], k[3] - 1], (L.slim ? [21, 16, 11.5] : L.longgar ? [25, 22, 19] : [23, 18, 14.5]).map(v => v * (1 + (gm - 1) * .8)), col, { lit: L.jeans ? alpha('#7f9cc9', .35) : null });
  };
  const farArm = () => arm(shw * .84, p.aLs, p.aLe, true), nearArm = () => arm(-shw * .96, p.aRs, p.aRe, false);
  function arm(sx, a, e, far) {
    const s0 = T(sx, -tor + 16); let el, wr;
    if (o.aim && far) { const ax = o.aim.x, ay = o.aim.y; const k = ik(s0[0], s0[1], ax, ay, 60, 56, -1); el = [k[0], k[1]]; wr = [k[2], k[3]]; }
    else if (o.aim2 && !far) { const k = ik(s0[0], s0[1], o.aim2.x, o.aim2.y, 60, 56, 1); el = [k[0], k[1]]; wr = [k[2], k[3]]; }
    else { const A = a - p.lean * .4, B = A + e; el = [s0[0] + S(A) * 60, s0[1] + C(A) * 60]; wr = [el[0] + S(B) * 54, el[1] + C(B) * 54]; }
    const sc = L.sleeve || L.top, col = far ? shade(sc, -.12) : sc, ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hx = wr[0] + C(ang) * 5, hy = wr[1] + S(ang) * 5;
    const ht = far ? (o.handL || o.hand || L.hand || 'open') : (o.handR || o.hand || L.hand || 'open'); LSH = 1;
    if (o.weapon && o.aim && far) drawWeapon(c, o.weapon, hx, hy, o.aimAng ?? ang, o.fire || 0, o.wk || 1);
    if (L.short) { limb(c, s0, el, wr, [14 * gm, 11.5 * gm, 8.5 * gm], skin, { fold: false, dk: -.17 }); hand(c, hx, hy, ang, ht, skin, 1 + (gm - 1) * .5); const m = [lerp(s0[0], el[0], .82), lerp(s0[1], el[1], .82)]; limb(c, s0, [(s0[0] + m[0]) / 2, (s0[1] + m[1]) / 2], m, [18 * gm, 18 * gm, (L.longgar ? 21 : 18.5) * gm], col, { fold: false }); if (L.lipatLengan) { const q = Math.atan2(m[1] - s0[1], m[0] - s0[0]); cuff(c, m[0], m[1], q, (L.longgar ? 21 : 18.5) * gm, shade(sc, .12)); } if (L.lisLengan) { const q = Math.atan2(m[1] - s0[1], m[0] - s0[0]); c.save(); c.translate(m[0], m[1]); c.rotate(q); rr(c, -9, -18 * gm, 4, 36 * gm, 1); c.fillStyle = L.lisLengan; c.fill(); c.restore(); } }
    else { hand(c, hx, hy, ang, ht, skin, 1 + (gm - 1) * .5); const puff = (L.puff ? 21 : 17) * gm; limb(c, s0, el, [wr[0] - C(ang) * 3, wr[1] - S(ang) * 3], [puff, puff - 1, (L.puff ? 16 : 11.5) * gm], col); if (L.pundak) { const m = [lerp(s0[0], el[0], .72), lerp(s0[1], el[1], .72)]; limb(c, s0, [(s0[0] + m[0]) / 2, (s0[1] + m[1]) / 2], m, [puff + .6, puff + .6, puff + .4], far ? shade(L.pundak, -.12) : L.pundak, { fold: false }); } if (L.lisLengan) { c.beginPath(); c.moveTo(lerp(s0[0], el[0], .3), lerp(s0[1], el[1], .3)); c.quadraticCurveTo(el[0], el[1], lerp(el[0], wr[0], .8), lerp(el[1], wr[1], .8)); c.lineWidth = 5; c.strokeStyle = L.lisLengan; c.lineCap = 'round'; c.stroke(); } if (L.puff) cuff(c, wr[0] - C(ang) * 2, wr[1] - S(ang) * 2, ang, 12, shade(sc, -.08)); }
    if (L.watch && !far) { c.save(); c.translate(wr[0] + C(ang) * 5, wr[1] + S(ang) * 5); c.rotate(ang); rr(c, -4, -10, 9, 20, 3); fs(c, '#24242a', 2); ell(c, 1, 0, 5, 5, '#8d99a6', 1.6); c.restore(); }
    if (o.held && far) o.held(c, hx + C(ang) * 12, hy + S(ang) * 12, ang);
  }
  if (L.cape && !back) jubah(c, r, p, L, t, T, tor, shw);
  if (!back) farArm(); // lengan jauh di belakang badan
  if (!L.skirt) { leg(hl, p.fLx, p.fLy, p.fLa, true); leg(-hl, p.fRx, p.fRy, p.fRa, false); }
  else {
    leg(hl * .8, p.fLx * .85, p.fLy, p.fLa, true); leg(-hl * .8, p.fRx * .85, p.fRy, p.fRa, false);
    const x0 = Math.min(p.fLx, p.fRx) - 22, x1 = Math.max(p.fLx, p.fRx) + 22, by = -(L.skirtY ?? 26), ww = lerp(40, 31, t) + (L.fat || 0) * .5;
    c.beginPath(); c.moveTo(hipX - ww, hipY - 14); c.bezierCurveTo(hipX - ww - 12, hipY + 50, x0 - 4, by - 60, x0 + sw * .5, by); c.quadraticCurveTo((x0 + x1) / 2 + sw * .5, by + 11, x1 + sw * .5, by); c.bezierCurveTo(x1 + 4, by - 60, hipX + ww + 12, hipY + 50, hipX + ww, hipY - 14); c.closePath(); fs(c, L.skirt, 3.2);
    c.save(); c.clip(); c.beginPath(); c.moveTo(hipX + 8, hipY - 20); c.quadraticCurveTo(lerp(x0, x1, .55), by - 60, lerp(x0, x1, .5) + sw * .5, by + 14); c.lineTo(x1 + 40, by + 14); c.lineTo(hipX + 70, hipY - 20); c.fillStyle = shade(L.skirt, -.2); c.fill();
    if (L.plaid) { c.lineWidth = 3; c.strokeStyle = alpha(L.plaid, .75); c.beginPath(); for (let i = 0; i < 8; i++) { const yy = hipY + i * 24; c.moveTo(x0 - 20, yy); c.lineTo(x1 + 20, yy + 4); } for (let i = 0; i < 8; i++) { const u = i / 7; c.moveTo(lerp(hipX - ww, hipX + ww, u), hipY - 14); c.lineTo(lerp(x0, x1, u) + sw * .5, by + 10); } c.stroke(); }
    c.beginPath(); for (const u of [.25, .5, .72]) { c.moveTo(lerp(hipX - ww, hipX + ww, u), hipY + 30); c.quadraticCurveTo(lerp(x0, x1, u) + 6, by - 60, lerp(x0, x1, u) + sw * .5, by + 5); } c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .55); c.stroke(); c.restore();
  }
  if (!L.skirt) { const pw = lerp(35, 28, t) + (L.fat || 0) * .62; c.beginPath(); c.moveTo(hipX - pw, hipY - 16); c.lineTo(hipX - pw - 2, hipY + 12); c.quadraticCurveTo(hipX - 6, hipY + 30, hipX, hipY + 31); c.quadraticCurveTo(hipX + 6, hipY + 30, hipX + pw + 2, hipY + 12); c.lineTo(hipX + pw, hipY - 16); c.closePath(); c.fillStyle = pants; c.fill(); }
  // badan
  c.save(); c.translate(hipX, hipY); c.rotate(p.lean); drawTorso(c, L, t, tor, sw, back, r); c.restore();
  if (L.cape && !back) kerahJubah(c, L, t, T, tor, shw);
  // leher & kepala
  const nb = T(t * 5, -tor + 2), ha = p.lean * .45 + p.head;
  const headIt = () => { c.save(); c.translate(nb[0], nb[1]); c.rotate(ha); if (o.kep) c.scale(o.kep, o.kep); drawNeck(c, L, t, back); c.translate(t * 7, -56); drawHead(c, r, p, L, t, back, sw); c.restore(); };
  if (back && L.cape) { nearArm(); farArm(); jubah(c, r, p, L, t, T, tor, shw); headIt(); } else if (back) { nearArm(); headIt(); farArm(); } else { headIt(); nearArm(); }
}
/* aura hitam Kokop-nyong Man: kabut gelap + lidah api hitam, digambar di belakang badannya */
let _ag; function kabutHitam() { if (_ag) return _ag; _ag = mkCanvas(128, 128); const c = _ag.getContext('2d'), g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(10,3,18,.9)'); g.addColorStop(.55, 'rgba(14,5,26,.6)'); g.addColorStop(1, 'rgba(20,8,36,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return _ag; }
function auraHitam(c, x, y, s, r) {
  const t = r.t, fly = r.name === 'melesat', d = r.d < 0 ? -1 : 1, cx = x - (fly ? 30 * d * s : 0), cy = y - ((fly ? 285 : 190) + r.p.lift * (fly ? 0 : 1)) * s, rx = (fly ? 205 : 112) * s, ry = (fly ? 88 : 205) * s, n = KUAL > 2 ? 9 : 14;
  c.drawImage(kabutHitam(), cx - rx * 1.75, cy - ry * 1.6, rx * 3.5, ry * 3.2);
  const api = (k, col, garis) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU + .2, bx = cx + C(a) * rx * k, by = cy + S(a) * ry * k; if (!i) { c.moveTo(bx, by); continue; }
      const m = a - Math.PI / n, h = (58 + 30 * S(t * 8 + i * 2.3) + 16 * S(t * 13 + i * 4.1)) * s * k, tx = cx + C(m) * (rx * k + h * .75) - (fly ? d * h * .9 : S(t * 5 + i) * 10 * s), ty = cy + S(m) * (ry * k + h * .35) - (fly ? 0 : h * .6), ox = cx + C(a - TAU / n) * rx * k, oy = cy + S(a - TAU / n) * ry * k, qx = cx + C(m) * rx * k * 1.12, qy = cy + S(m) * ry * k * 1.12;
      c.quadraticCurveTo(lerp(ox, qx, .6), lerp(oy, qy, .6), tx, ty); c.quadraticCurveTo(lerp(bx, qx, .6), lerp(by, qy, .6), bx, by); }
    c.closePath(); c.fillStyle = col; c.fill(); if (garis) { c.lineWidth = 3.5 * s; c.strokeStyle = garis; c.lineJoin = 'round'; c.stroke(); } };
  api(1.06, 'rgba(18,6,30,.6)', 'rgba(150,84,214,.6)'); api(.86, 'rgba(6,2,10,.62)');
  for (let i = 0; i < (KUAL > 2 ? 3 : 7); i++) { const u = (t * .8 + i * .37) % 1, a = i * 2.4, w = (1 - u) * 15 * s; ell(c, cx + C(a) * rx * 1.1 - (fly ? d * u * 170 * s : 0), cy - ry * (u * 1.5 - .5) * (fly ? .5 : 1), w, w * 1.3, 'rgba(12,4,20,.8)'); }
}
/* jubah: kain dari pundak yang berkibar mengikuti gerak (sway), condong badan, dan angin */
function jubah(c, r, p, L, t, T, tor, shw) {
  const tm = r.t, fly = r.name === 'terbang' || r.name === 'setrum', sw = r.sway, M = T(-9 * t, -tor + 13), len = 232;
  const fi = clamp(-sw * .042 + .1 * t + Math.max(0, p.lean) * .8 + (fly ? .5 + S(tm * 2.3) * .16 : 0), -.55, 1.5), k = Math.min(1, Math.abs(fi) / 1.1);
  const n = 7, A = [], B = [], w0 = shw * .98 + 5, w1 = lerp(74, 50, t) * (fly ? 1.55 : 1) + k * 8;
  for (let i = 0; i <= n; i++) { const u = i / n, a = fi * (.35 + .65 * Math.min(1, u * 1.6)), l = len * u, dx = -S(a), dy = C(a), g = S(tm * (5 + k * 7) - u * 4.4) * (3 + 15 * k + (fly ? 9 : 0)) * u, w = lerp(w0, w1, Math.pow(u, .75)), cx = M[0] + dx * l + dy * g, cy = M[1] + dy * l - dx * g; A.push([cx - dy * w, cy + dx * w]); B.push([cx + dy * w, cy - dx * w]); }
  const a0 = A[n], b0 = B[n], hem = []; for (let i = 1; i < 6; i++) { const u = i / 6, q = (i % 2 ? 11 : -3) + S(tm * 6 + i * 1.7) * 4; hem.push([lerp(a0[0], b0[0], u) - S(fi) * q, lerp(a0[1], b0[1], u) + C(fi) * q]); }
  const jalur = a => { for (let i = 0; i < a.length - 1; i++) c.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); const e = a[a.length - 1]; c.lineTo(e[0], e[1]); };
  const bentuk = () => { c.beginPath(); c.moveTo(A[0][0], A[0][1]); jalur([...A.slice(1), ...hem, ...[...B].reverse()]); c.closePath(); };
  bentuk(); fs(c, L.cape, 4); c.save(); c.clip();
  for (const [u, v, d] of [[.08, .26, -.24], [.44, .6, -.3], [.8, 1.05, -.2]]) { c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(lerp(A[i][0], B[i][0], u + .03 * S(i)), lerp(A[i][1], B[i][1], u + .03 * S(i))); for (let i = n; i >= 0; i--) { const q = lerp(u + .05, v, i / n); c.lineTo(lerp(A[i][0], B[i][0], q) - S(fi) * 14 * (i === n), lerp(A[i][1], B[i][1], q) + C(fi) * 14 * (i === n)); } c.closePath(); c.fillStyle = shade(L.cape, d); c.fill(); }
  if (!LOD) { c.beginPath(); for (let i = 1; i <= n; i++) c.lineTo(lerp(A[i][0], B[i][0], .35), lerp(A[i][1], B[i][1], .35)); c.lineWidth = 5; c.strokeStyle = shade(L.cape, .25); c.lineCap = 'round'; c.stroke(); }
  c.restore(); bentuk(); fs(c, null, 4);
}
function kerahJubah(c, L, t, T, tor, shw) { // kain yang menyampir di kedua pundak
  for (const m of [-1, 1]) { const a = T(m * 13 + t * 5, -tor + 3), b = T(m * (shw + 3), -tor + 13), d = T(m * (shw * .72), -tor + 31), e = T(m * 15 + t * 6, -tor + 25), h = T(m * shw * .6, -tor - 5); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(h[0], h[1], b[0], b[1]); c.quadraticCurveTo(b[0], d[1], d[0], d[1]); c.quadraticCurveTo(e[0] + m * 10, d[1] - 3, e[0], e[1]); c.closePath(); fs(c, m > 0 ? shade(L.cape, -.12) : L.cape, 3); ell(c, e[0], e[1] - 2, 6, 6, '#ffd23f', 2.4); }
}
function drawNeck(c, L, t, back) {
  if (L.hair === 'hijab') return; if (L.tebal > 1.1) { c.save(); c.scale(1.45, 1); }
  c.beginPath(); c.moveTo(-14, 7); c.quadraticCurveTo(-13, -12, -15, -26); c.lineTo(15 + t * 4, -26); c.quadraticCurveTo(12, -8, 14, 7); fs(c, L.skin, 2.8);
  c.beginPath(); c.moveTo(-14, -21); c.quadraticCurveTo(4, -4, 16, -19); c.lineTo(16, -28); c.lineTo(-14, -28); c.fillStyle = shade(L.skin, back ? -.05 : -.26); c.fill(); if (L.tebal > 1.1) c.restore();
}
function drawTorso(c, L, t, tor, sw, back, r) {
  const ty = L.type || 'shirt', col = L.top, fat = L.fat || 0, hw = lerp(L.sh || 53, 31, t) + 3, ww = lerp(40, 31, t) + fat * (.6 + t * .3), f = t * 6, Y = -tor;
  const bomb = ty === 'bomber', len = bomb ? 14 : ty === 'blouse' || ty === 'daster' ? 26 : 18, bul = bomb ? 9 : 0, h = sw * .32;
  const path = () => { c.beginPath(); c.moveTo(-19 + f * .4, Y - 4); c.quadraticCurveTo(-hw + 6, Y + 1, -hw, Y + 17); c.bezierCurveTo(-hw - bul - 1, Y + 50, -ww - bul - 5 - fat * .3, -42, -ww - bul * .3 + h * .4, len - 7); c.quadraticCurveTo(h * .4, len + 5, ww + bul * .3 + h * .4 + fat * t * .5, len - 7); c.bezierCurveTo(ww + bul + 5 + fat * (.3 + t), -42, hw + bul, Y + 50, hw - 1, Y + 17); c.quadraticCurveTo(hw - 7, Y + 1, 19 + f * .6, Y - 4); c.closePath(); };
  path(); c.fillStyle = col; c.fill(); c.save(); c.clip();
  // bayangan sisi
  c.beginPath(); c.moveTo(LS > 0 ? 100 : -100, Y - 20); c.lineTo(LS * (hw * .5), Y - 10); c.bezierCurveTo(LS * hw * .35, Y + 50, LS * ww * .7, -50, LS * ww * .25, len + 10); c.lineTo(LS * 100, len + 10); c.closePath(); c.fillStyle = shade(col, -.17); c.fill();
  const cx = lerp(0, 13, t);
  if (L.pita) { c.beginPath(); c.moveTo(-90, Y + 56); c.quadraticCurveTo(0, Y + 64, 90, Y + 56); c.lineTo(90, Y + 86); c.quadraticCurveTo(0, Y + 94, -90, Y + 86); c.closePath(); fs(c, L.pita, 2.4); }
  if (bomb && !back) { // kemeja hitam di balik jaket
    c.beginPath(); c.moveTo(cx - 21, Y - 10); c.quadraticCurveTo(cx - 9, Y + 60, cx - 15 + h * .5, len + 10); c.lineTo(cx + 15 + h * .6, len + 10); c.quadraticCurveTo(cx + 10, Y + 60, cx + 20, Y - 10); c.closePath(); fs(c, L.inner, 3);
    if (!L.kaos) { c.beginPath(); c.moveTo(cx, Y + 6); c.quadraticCurveTo(cx - 1, Y + 70, cx + h * .5, len + 6); c.lineWidth = 1.8; c.strokeStyle = shade(L.inner, .28); c.stroke();
    for (let i = 0; i < 5; i++) ell(c, cx + 4 + h * .1 * i, Y + 28 + i * 23, 1.9, 1.9, shade(L.inner, .5));
    c.beginPath(); c.moveTo(cx - 2, Y + 14); c.lineTo(cx - 18, Y + 9); c.lineTo(cx - 14, Y - 10); c.lineTo(cx + 13, Y - 10); c.lineTo(cx + 17, Y + 9); c.lineTo(cx + 1, Y + 14); fs(c, shade(L.inner, .1), 2.4);
    } else { c.beginPath(); c.moveTo(cx - 15, Y - 10); c.quadraticCurveTo(cx, Y + 20, cx + 15, Y - 10); c.closePath(); fs(c, L.skin, 2.6); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 20, Y - 6); c.quadraticCurveTo(cx + s * 10, Y + 60, cx + s * 16 + h * .5, len + 6); c.lineWidth = 2; c.setLineDash([3, 3]); c.strokeStyle = '#d9d5c8'; c.stroke(); c.setLineDash([]); } }
    c.lineWidth = 1.7; c.strokeStyle = alpha(INK, .6); c.beginPath(); c.moveTo(cx - 25, Y + 6); c.quadraticCurveTo(cx - 15, Y + 60, cx - 21 + h * .5, len); c.moveTo(cx + 24, Y + 6); c.quadraticCurveTo(cx + 15, Y + 60, cx + 21 + h * .6, len); c.stroke();
    c.lineWidth = 2.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(-ww * .78, -42); c.lineTo(-ww * .5, -14); if (t < .7) { c.moveTo(ww * .86, -42); c.lineTo(ww * .62, -14); } c.stroke();
  }
  if (L.jas && !back) { /* jas: dasi dan kerah lebar */
    c.beginPath(); c.moveTo(cx - 6, Y + 8); c.lineTo(cx + 7, Y + 8); c.lineTo(cx + 5, Y + 20); c.lineTo(cx + 11, Y + 92); c.lineTo(cx + 1, Y + 106); c.lineTo(cx - 9, Y + 92); c.lineTo(cx - 4, Y + 20); c.closePath(); fs(c, L.jas, 2.6);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 17, Y - 8); c.lineTo(cx + s * 38, Y + 10); c.lineTo(cx + s * 34, Y + 34); c.lineTo(cx + s * 26, Y + 36); c.lineTo(cx + s * 8, Y + 92); c.quadraticCurveTo(cx + s * 17, Y + 44, cx + s * 17, Y - 8); c.closePath(); fs(c, shade(col, .1), 2.8); }
    poly(c, [[cx + 34, Y + 46], [cx + 47, Y + 43], [cx + 46, Y + 54], [cx + 35, Y + 56]], '#ffffff', 2);
  }  if (bomb) { c.beginPath(); c.moveTo(-90, len - 15); c.quadraticCurveTo(0, len - 5, 90, len - 15); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.beginPath(); for (let i = -9; i <= 9; i++) { const xx = i * 6.5; if (!back && Math.abs(xx - cx) < 17) continue; c.moveTo(xx, len - 10); c.lineTo(xx, len + 4); } c.lineWidth = 1.4; c.strokeStyle = alpha(INK, .5); c.stroke(); }
  if (ty === 'batik') { const g = rng(7); c.lineWidth = 2; for (let i = 0; i < 22; i++) { const x = -60 + (i % 5) * 28 + (Math.floor(i / 5) % 2) * 14, y = Y + 10 + Math.floor(i / 5) * 32; ell(c, x, y, 8, 5, alpha(L.motif, .85), 0, .7); ell(c, x + 7, y + 5, 4, 8, alpha(L.motif2 || L.motif, .8), 0, .7); ell(c, x, y, 2.4, 2.4, shade(col, -.3)); } }
  if (ty === 'stripe') { c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(-90, Y + 16 + i * 21); c.quadraticCurveTo(0, Y + 25 + i * 21, 90, Y + 16 + i * 21); } c.lineWidth = 8; c.strokeStyle = L.motif; c.stroke(); }
  if (ty === 'flannel') { c.beginPath(); for (let i = 0; i < 8; i++) { c.moveTo(-90, Y + 10 + i * 20); c.lineTo(90, Y + 14 + i * 20); c.moveTo(-70 + i * 20, Y - 20); c.lineTo(-66 + i * 19, 40); } c.lineWidth = 6; c.strokeStyle = alpha(L.motif, .5); c.stroke(); }
  if (L.camo) { const g = rng(11); for (let i = 0; i < 30; i++) { const x = -70 + g() * 140, y = Y + g() * (tor + 20); ell(c, x, y, 9 + g() * 11, 5 + g() * 8, L.camo[i % L.camo.length], 0, g() * 3); } }
  if (ty === 'puffer') { c.beginPath(); for (let i = 1; i < 7; i++) { c.moveTo(-90, Y + 4 + i * 20); c.quadraticCurveTo(-30, Y + 11 + i * 20, 0, Y + 4 + i * 20); c.quadraticCurveTo(30, Y + 11 + i * 20, 90, Y + 4 + i * 20); } c.lineWidth = 2.6; c.strokeStyle = alpha(INK, .62); c.stroke(); c.beginPath(); for (let i = 1; i < 7; i++) { c.moveTo(-90, Y + 9 + i * 20); c.quadraticCurveTo(0, Y + 17 + i * 20, 90, Y + 9 + i * 20); } c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); if (!back) { c.beginPath(); c.moveTo(cx - 17, Y - 10); c.lineTo(cx - 10 + h * .5, len + 10); c.lineTo(cx + 13 + h * .5, len + 10); c.lineTo(cx + 18, Y - 10); c.closePath(); fs(c, L.inner, 3); c.beginPath(); c.moveTo(cx, Y); c.lineTo(cx + h * .5, len + 8); c.lineWidth = 2; c.strokeStyle = alpha(INK, .6); c.stroke(); for (let i = 0; i < 5; i++) ell(c, cx + 4, Y + 22 + i * 23, 1.9, 1.9, '#e8eef6'); } }
  if (ty === 'track' && !back) { c.beginPath(); c.moveTo(cx, Y); c.quadraticCurveTo(cx + fat * .3 * t, -50, cx + h * .5, len + 8); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#d9dde2'; c.stroke(); ell(c, cx + 1, Y + 20, 2.6, 4.5, '#f2f4f6', 1.6); }
  if (ty === 'track') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 18 + f, Y - 2); c.quadraticCurveTo(s * hw * .66, Y + 18, s * (hw + 4), Y + 40); c.lineWidth = 5; c.strokeStyle = L.motif; c.stroke(); }
  if (ty === 'hoodie' && !back) { c.beginPath(); c.moveTo(cx - 24, -22); c.lineTo(cx - 15, -48); c.lineTo(cx + 17, -48); c.lineTo(cx + 27, -22); c.lineTo(cx + 27, 6); c.lineTo(cx - 24, 6); c.closePath(); c.lineWidth = 2.4; c.strokeStyle = alpha(INK, .7); c.stroke(); c.beginPath(); c.moveTo(cx - 8, Y + 12); c.quadraticCurveTo(cx - 11 + h * .3, Y + 34, cx - 8 + h * .5, Y + 50); c.moveTo(cx + 9, Y + 12); c.quadraticCurveTo(cx + 12 + h * .3, Y + 32, cx + 9 + h * .5, Y + 46); c.lineWidth = 3; c.strokeStyle = '#efe9e4'; c.stroke(); }
  if (L.gambar && !back && !LOD) { c.save(); c.translate(cx + 1, Y + 58); c.scale(1 - t * .3, 1); ell(c, 0, 0, 17, 17, L.gambar, 0); c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-15, -9 + i * 5); c.lineTo(15, -9 + i * 5); } c.lineWidth = 1.8; c.strokeStyle = col; c.stroke(); c.restore(); }
  if (ty === 'daster') { for (let i = 0; i < 20; i++) { const x = -55 + (i % 5) * 26 + (Math.floor(i / 5) % 2) * 12, y = Y + 16 + Math.floor(i / 5) * 34; for (let k = 0; k < 5; k++) ell(c, x + C(k * 1.256) * 4, y + S(k * 1.256) * 4, 3, 3, L.motif); ell(c, x, y, 2.4, 2.4, '#ffe28a'); } }
  if (!back) {
    if (['shirt', 'batik', 'flannel', 'polo', 'jacket'].includes(ty)) {
      c.beginPath(); c.moveTo(cx, Y + 4); c.quadraticCurveTo(cx + fat * .35 * t, -50, cx + h * .5, ty === 'polo' ? Y + 46 : len + 8); c.lineWidth = 2; c.strokeStyle = alpha(INK, .75); c.stroke();
      if (ty === 'jacket') { c.lineWidth = 4; c.setLineDash([3, 3]); c.strokeStyle = shade(col, .5); c.stroke(); c.setLineDash([]); if (L.motif) { c.beginPath(); c.moveTo(-90, Y + 46); c.lineTo(90, Y + 46); c.lineWidth = 15; c.strokeStyle = L.motif; c.stroke(); } }
      else for (let i = 0; i < (ty === 'polo' ? 2 : 6); i++) ell(c, cx + 5, Y + 22 + i * 20, 2, 2, ty === 'polo' ? '#fff' : shade(col, -.45));
      if (ty === 'shirt' && L.pocket !== false && t < .75) { rr(c, cx + 13, Y + 38, 17, 19, 2); c.lineWidth = 1.7; c.strokeStyle = alpha(INK, .6); c.stroke(); }
    }
    if (L.tie) { c.beginPath(); c.moveTo(cx - 5, Y + 6); c.lineTo(cx + 6, Y + 6); c.lineTo(cx + 10 + h, Y + 80); c.lineTo(cx + 2 + h, Y + 94); c.lineTo(cx - 7 + h, Y + 80); c.closePath(); fs(c, L.tie, 2.6); }
    if (L.lanyard) { c.beginPath(); c.moveTo(cx - 16, Y - 4); c.lineTo(cx + 1 + h, Y + 66); c.lineTo(cx + 17, Y - 4); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = L.lanyard; c.stroke(); rr(c, cx - 10 + h, Y + 64, 23, 30, 3); fs(c, '#f7f4ec', 2.4); rr(c, cx - 6 + h, Y + 70, 9, 11, 1); c.fillStyle = '#6d86a8'; c.fill(); c.fillStyle = '#9b968c'; c.fillRect(cx - 6 + h, Y + 85, 15, 2.5); }
    if (L.apron) { c.beginPath(); c.moveTo(cx - 17, Y + 26); c.lineTo(cx + 18, Y + 26); c.quadraticCurveTo(cx + 24, -56, cx + ww + 6, -46); c.lineTo(cx + ww + 6, len + 12); c.lineTo(cx - ww - 8, len + 12); c.lineTo(cx - ww - 8, -46); c.quadraticCurveTo(cx - 24, -56, cx - 17, Y + 26); fs(c, L.apron, 2.8); rr(c, cx - 16, -34, 34, 25, 4); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(cx - 16, Y + 28); c.lineTo(cx - 20, Y - 6); c.moveTo(cx + 17, Y + 28); c.lineTo(cx + 19, Y - 6); c.lineWidth = 4; c.stroke(); }
    if (L.vest) { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(cx + s * 24, Y - 5); c.lineTo(cx + s * 24, len + 8); } c.moveTo(-90, -44); c.lineTo(90, -44); c.lineWidth = 9; c.strokeStyle = L.vest; c.stroke(); }
    if (L.logo) { text(c, L.logo, cx + 1, Y + 58, 30 * (1 - t * .3), { x: 1, w: 400, col: L.motif || '#fff' }); }
    if (L.tas) for (const s of [-1, 1]) { const u = cx * .6 + s * lerp(37, 28, t); c.beginPath(); c.moveTo(u - s * 9, Y - 6); c.quadraticCurveTo(u + s * 2, Y + 34, u + s * 3, Y + 74); c.lineCap = 'butt'; c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11.5; c.strokeStyle = s > 0 ? shade(L.tas, -.16) : L.tas; c.stroke(); rr(c, u + s * 3 - 9, Y + 62, 18, 13, 3); fs(c, '#24242a', 2.4); c.beginPath(); c.moveTo(u + s * 3, Y + 76); c.lineTo(u + s * 9, Y + 118); c.lineWidth = 6; c.strokeStyle = '#24242a'; c.stroke(); }
  } else { c.lineWidth = 2; c.strokeStyle = alpha(INK, .55); c.beginPath(); c.moveTo(-3, Y + 34); c.quadraticCurveTo(3, Y + 70, -2, Y + 100); c.moveTo(-hw * .7, Y + 26); c.quadraticCurveTo(-hw * .45, Y + 48, -hw * .5, Y + 62); c.moveTo(hw * .7, Y + 26); c.quadraticCurveTo(hw * .45, Y + 48, hw * .5, Y + 62); c.stroke(); if (L.backLogo) text(c, L.backLogo, 0, Y + 52, 23, { x: 1, w: 400, col: L.motif || '#fff', out: 5 }); if (L.vest) { c.beginPath(); c.moveTo(-90, -44); c.lineTo(90, -44); c.lineWidth = 9; c.strokeStyle = L.vest; c.stroke(); } }
  // lipatan pinggang
  if (!LOD) { c.beginPath(); c.moveTo(-ww - 3, -40); c.quadraticCurveTo(-ww + 12, -30, -ww + 19, -33); c.moveTo(-ww - 1, -22); c.quadraticCurveTo(-ww + 13, -16, -ww + 23, -20); c.moveTo(ww + 3, -36); c.quadraticCurveTo(ww - 10, -26, ww - 17, -29); c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .55); c.stroke(); }
  c.restore(); path(); c.lineWidth = 3.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  // kerah
  const k = L.collar || (bomb ? 'rib' : ty === 'tee' || ty === 'stripe' || ty === 'daster' || ty === 'blouse' ? 'round' : 'fold'), kc = L.collarCol || col;
  if (k === 'tegak' || k === 'tudung') { const hd = k === 'tudung', y = hd ? 9 : 0, z = hd ? 33 : 24; if (back) { c.beginPath(); if (hd) { c.moveTo(-34, Y + 2); c.quadraticCurveTo(-30, Y - 18, 0, Y - 19); c.quadraticCurveTo(30, Y - 18, 34, Y + 2); c.quadraticCurveTo(26, Y + 40, 0, Y + 44); c.quadraticCurveTo(-26, Y + 40, -34, Y + 2); } else { c.moveTo(-24, Y + 4); c.lineTo(-22, Y - 19); c.quadraticCurveTo(0, Y - 25, 22, Y - 19); c.lineTo(24, Y + 4); c.quadraticCurveTo(0, Y + 12, -24, Y + 4); } c.closePath(); fs(c, shade(kc, -.06), 3); } else for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx * .5 + s * z, Y + 5); c.quadraticCurveTo(cx * .5 + s * (z + 1), Y - 12, cx * .5 + s * (z - 7), Y - (hd ? 13 : 20)); c.quadraticCurveTo(cx * .6 + s * (hd ? 17 : 14), Y - 3, cx + s * 2, Y + 9 + y); c.quadraticCurveTo(cx * .6 + s * 20, Y + 17 + y, cx * .5 + s * z, Y + 5); c.closePath(); fs(c, shade(kc, s > 0 ? -.1 : .05), 2.8); } }
  else if (back || k === 'rib') { if (back || t > .85) { c.beginPath(); c.moveTo(-21, Y - 1); c.quadraticCurveTo(0, Y - 15, 22, Y - 1); c.quadraticCurveTo(0, Y + 11, -21, Y - 1); fs(c, shade(kc, -.08), 2.8); } if (!back) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx * .4 + s * 21, Y - 9); c.quadraticCurveTo(cx * .6 + s * 29, Y + 4, cx + s * 15, Y + 27); c.lineTo(cx + s * 10.5, Y + 18); c.quadraticCurveTo(cx * .6 + s * 17, Y + 2, cx * .4 + s * 13, Y - 6); c.closePath(); fs(c, shade(kc, -.07), 2.7); } } }
  else if (k === 'fold') { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx * .5 + s * 5, Y + 3); c.lineTo(cx * .5 + s * 18, Y - 9); c.lineTo(cx * .5 + s * 27, Y + 4); c.lineTo(cx * .7 + s * 13, Y + 20); c.closePath(); fs(c, shade(kc, .06), 2.6); if (L.lisKerah) { c.beginPath(); c.moveTo(cx * .5 + s * 24.5, Y + 4.6); c.lineTo(cx * .7 + s * 13, Y + 16.5); c.lineWidth = 2.4; c.strokeStyle = L.lisKerah; c.stroke(); } } }
  else { c.beginPath(); c.moveTo(cx * .4 - 17, Y - 5); c.quadraticCurveTo(cx * .8, Y + 17, cx * .4 + 18, Y - 5); c.lineTo(cx * .4 + 14, Y - 9); c.lineTo(cx * .4 - 14, Y - 9); c.closePath(); fs(c, L.skin, 0); c.beginPath(); c.moveTo(cx * .4 - 18, Y - 5); c.quadraticCurveTo(cx * .8, Y + 18, cx * .4 + 19, Y - 5); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = shade(kc, -.12); c.stroke(); }
}

/* ---------- kepala ---------- */
/* letak kepala terakhir pada kanvas, supaya efek timbul menyinari wajah sebagai satu bentuk mulus */
const KEPALA = [];
function catatKepala(c) { if (KEPALA.length > 3) KEPALA.length = 0; const m = c.getTransform(), k = Math.hypot(m.a, m.b); KEPALA.push([m.e - m.c * 6, m.f - m.d * 6, 58 * k, 72 * k]); }
const kepalaUv = (w, h) => KEPALA.slice(0, 2).map(q => [q[0] / w, q[1] / h, q[2] / w, q[3] / h]);
function drawHead(c, r, p, L, t, back, sw) {
  catatKepala(c);
  if (L.muka) { Muka.kepala(c, r, p, L, t, back, sw); return; } // jagoan: lihat wajah.js
  const skin = L.skin, ph = t * .92, R = 37, X = th => R * S(th + ph), K = th => Math.max(.12, C(th + ph));
  const jaw = L.jaw || 0, chin = t * 9, hj = L.hair === 'hijab';
  const face = () => { c.beginPath(); c.moveTo(-36, -24); c.bezierCurveTo(-38, 6, -33 + t * 4, 22 + jaw, -17 + chin, 40 + jaw); c.quadraticCurveTo(chin, 49 + jaw, 13 + chin, 41 + jaw); c.bezierCurveTo(31 + t * 3, 27 + jaw, 37 - t, 10, 36, -22); c.bezierCurveTo(37, -56, -37, -56, -36, -24); c.closePath(); };
  const ear = x => { c.beginPath(); c.ellipse(x, 0, 8.5, 13, x < 0 ? -.16 : .16, 0, TAU); fs(c, skin, 2.8); c.beginPath(); c.arc(x, -1, 5, x < 0 ? 1.8 : 4.6, x < 0 ? 5 : 7.8); c.lineWidth = 1.8; c.strokeStyle = shade(skin, -.4); c.stroke(); };
  if (back) { ear(-37); ear(37); face(); fs(c, skin, 3); hairBack(c, L, sw); return; }
  hairBehind(c, L, t, sw); if (L.hair === 'long') { c.save(); c.translate(-t * 7, 56); drawNeck(c, L, t, false); c.restore(); }
  if (!hj && t < .4) ear(37 - t * 22);
  if (!hj) ear(-37 * C(ph) * 1.0 - (1 - t) * 1);
  face(); c.fillStyle = skin; c.fill(); c.save(); c.clip();
  c.beginPath(); const e = LS; c.moveTo(e * 60, -70); c.lineTo(e * 24 + (e > 0 ? 3 : 0), -40); c.bezierCurveTo(e * 32, 4, e * 24, 22, e * 2 + chin, 52 + jaw); c.lineTo(e * 60, 60); c.closePath(); c.fillStyle = shade(skin, -.14); c.fill();
  // bayangan di bawah rambut & rona pipi
  c.beginPath(); c.moveTo(-50, -34); c.quadraticCurveTo(X(0), -14, 50, -34); c.lineTo(50, -70); c.lineTo(-50, -70); c.fillStyle = shade(skin, -.14); c.fill();
  c.globalAlpha = .28; ell(c, X(-.55), 17, 10, 7, '#e0604a'); ell(c, X(.55), 17, 10 * K(.55), 7, '#e0604a'); c.globalAlpha = 1;
  if (L.beard) { c.beginPath(); c.moveTo(-40, 6); c.quadraticCurveTo(-24 + chin, 27, X(0), 12); c.quadraticCurveTo(28 + chin * .4, 26, 42, 6); c.lineTo(42, 70); c.lineTo(-40, 70); c.fillStyle = alpha(L.hairCol || '#1d1a1c', L.beard); c.fill(); }
  c.restore(); face(); c.lineWidth = 3.2; c.strokeStyle = INK; c.stroke();
  if (L.mole) ell(c, X(.5), 26, 1.8, 1.8, '#3a2018');
  mouth(c, p, L, t, X, K, r);
  // hidung
  const nx = X(0), nt = nx + 2 + t * 11; c.beginPath(); c.moveTo(nx + t * 3, -5); c.quadraticCurveTo(nx + 3 + t * 6, 4, nt + 1, 9); c.quadraticCurveTo(nt + 2, 15, nx + 1, 15); if (t < .5) c.quadraticCurveTo(nx - 8 * (1 - t), 16, nx - 8 * (1 - t), 10); c.save(); if (t > .55) { c.fillStyle = skin; c.fill(); } c.restore(); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
  if (L.kerut && !LOD) { c.beginPath(); for (const th of [-.44, .44]) { const x = X(th), k = K(th); c.moveTo(x - 7 * k, 7); c.quadraticCurveTo(x, 11, x + 7 * k, 7); } for (const m of [-1, 1]) { const x = X(m * .36); c.moveTo(x, 15); c.quadraticCurveTo(x + m * 6, 21, x + m * 4, 29); } c.lineWidth = 1.9; c.strokeStyle = shade(skin, -.4); c.lineCap = 'round'; c.stroke(); }
  // mata / kacamata
  const bl = r.blink > 0 ? .08 : 1;
  if (L.shades) sunglasses(c, t, X, K, p, L, r);
  else for (const th of [-.44, .44]) {
    const x = X(th), k = K(th), eh = 8.2 * clamp(p.eye, .1, 1.6) * bl, ew = 9.4 * k * lerp(1, 1.18, clamp(p.eye - 1, 0, 1));
    if (k < .16) continue;
    if (bl < .5) { c.beginPath(); c.moveTo(x - ew, -4); c.quadraticCurveTo(x, -1, x + ew, -4); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    else { ell(c, x, -5, ew, eh, '#fffdf6', 2.4); const pr = p.eye > 1.15 ? 2.9 : 4.6, ox = clamp(t * 3.5, 0, ew - pr); ell(c, x + ox, -4.5, pr * Math.min(1, k + .2), pr, '#1d1310'); if (p.eye <= 1.15) ell(c, x + ox - 1.4, -6.4, 1.5, 1.5, '#fff'); c.beginPath(); c.moveTo(x - ew - 1.5, -5); c.quadraticCurveTo(x, -5 - eh * 1.55, x + ew + 1.5, -5.5); c.lineWidth = L.lash ? 4 : 3; c.strokeStyle = INK; c.stroke(); if (L.lash) line(c, x + Math.sign(th) * ew, -7, x + Math.sign(th) * (ew + 4), -11, 2.6); }
    brow(c, x, -19 - Math.max(0, p.brow) * 5, k, th, p.brow, L.browCol || L.hairCol || '#1d1a1c', L.lash ? 3.6 : 5.4);
    if (L.glasses) { ell(c, x, -4, 13 * k + 1, 11.5, 'rgba(210,235,250,.28)', 3); if (th > 0) line(c, X(-.44) + 13 * K(-.44), -5, x - 13 * k, -5, 3); }
  }
  if (L.glasses) line(c, X(-.44) - 13 * K(-.44), -6, -36 * C(ph), -5, 3);
  if (L.stache) { c.beginPath(); c.moveTo(nx - 15, 20); c.quadraticCurveTo(nx - 4 + t * 3, 11, nx + 2 + t * 4, 16); c.quadraticCurveTo(nx + 8 + t * 4, 11, nx + 14 * K(.2) + t * 5, 20); c.quadraticCurveTo(nx + 2 + t * 4, 21, nx - 15, 20); fs(c, L.hairCol, 2); }
  hairFront(c, L, t, sw, X, r);
  // keringat, benjol, plester
  if (p.brow > .75 && !L.noSweat) { for (let i = 0; i < 3; i++) { const u = (r.t * 1.3 + i * .37) % 1, x = [-42, 40, -30][i] + (u * 10) * Math.sign([-1, 1, -1][i]), y = -30 + u * 34; c.globalAlpha = 1 - u; tetes(c, x, y, 4.6); c.globalAlpha = 1; } }
  const dm = r.damage || 0;
  if (dm > .3) { ell(c, -17, -55, 12, 10, '#e58a78', 2.8); ell(c, -20, -59, 3.4, 2.2, '#ffd9cd'); }
  if (dm > .55) { c.save(); c.translate(X(.7), 21); c.rotate(-.5); rr(c, -11 * K(.3) - 2, -4, 20 * K(.3) + 4, 8, 3); fs(c, '#f0c99a', 2); ell(c, 0, 0, 2.6, 2.6, '#c99565'); c.restore(); }
  if (dm > .75) { ell(c, 15, -53, 9, 8, '#e58a78', 2.6); c.globalAlpha = .5; ell(c, X(-.7), 14, 9, 6, '#7c3e78'); c.globalAlpha = 1; }
}
function tetes(c, x, y, s) { c.beginPath(); c.moveTo(x, y - s * 1.7); c.bezierCurveTo(x + s * 1.3, y, x + s, y + s, x, y + s); c.bezierCurveTo(x - s, y + s, x - s * 1.3, y, x, y - s * 1.7); fs(c, '#a9ddf5', 1.7); }
function brow(c, x, y, k, th, b, col, w) { const s = Math.sign(th), i = s * -11 * k, a = b < 0 ? -b * 7 : 0, d = b > 0 ? b * 6 : 0; c.beginPath(); c.moveTo(x + i, y + a - d); c.quadraticCurveTo(x, y - 4, x - i, y + d * .8 - a * .4 + 1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function sunglasses(c, t, X, K, p, L, r) {
  const y = -6, a = X(-.45), b = X(.45), ka = K(-.45), kb = K(.45), hw = 16, hh = 12;
  for (const th of [-.45, .45]) brow(c, X(th), -24 - Math.max(0, p.brow) * 6, K(th), th, p.brow * .8, L.hairCol, 5.6);
  line(c, a - hw * ka, y - 5, -37 * C(t * .92) - 1, y - 2, 5.5);
  const lens = (x, k, th) => {
    const w = hw * k; if (k < .15) return; c.beginPath(); c.moveTo(x - w, y - hh * .85); c.quadraticCurveTo(x, y - hh * 1.15, x + w, y - hh * .85); c.quadraticCurveTo(x + w * 1.05, y + hh * .5, x + w * .6, y + hh); c.quadraticCurveTo(x, y + hh * 1.15, x - w * .6, y + hh); c.quadraticCurveTo(x - w * 1.05, y + hh * .5, x - w, y - hh * .85); c.closePath();
    const g = c.createLinearGradient(0, y - hh, 0, y + hh); g.addColorStop(0, L.lens || '#17191f'); g.addColorStop(1, L.lens2 || '#4a515f'); fs(c, g, 4.4);
    c.save(); c.clip(); c.globalAlpha = .55; const q = S(r.t * .7) * 4; c.beginPath(); c.moveTo(x - w * .5 + q, y - 14); c.lineTo(x - w * .05 + q, y - 14); c.lineTo(x - w * .55 + q, y + 14); c.lineTo(x - w * 1.0 + q, y + 14); c.fillStyle = '#c4cfdd'; c.fill(); c.globalAlpha = .3; c.beginPath(); c.moveTo(x + w * .2 + q, y - 14); c.lineTo(x + w * .38 + q, y - 14); c.lineTo(x - w * .1 + q, y + 14); c.lineTo(x - w * .28 + q, y + 14); c.fill(); c.restore();
  };
  lens(a, ka, -1); lens(b, kb, 1); line(c, a + hw * ka, y - 6, b - hw * kb, y - 6, 5);
}
function mouth(c, p, L, t, X, K, r) {
  const x = X(0) - t * 3, y = 28, pk = clamp(p.pucker, 0, 1.6), lip = L.lip || '#c4695a', kl = r.keseleo || 0; if (kl > .02) { /* bibir keseleo: miring dan bergeser */ c.save(); c.translate(x + kl * 7, y + kl * 2); c.rotate(kl * (.72 + S(r.t * 21) * .07)); c.scale(1 + kl * .22, 1 + kl * .1); c.translate(-x, -y); }
  if (pk > .18) {
    const e = pk * lerp(2, 21, smooth(t * 1.15)), w = lerp(12 - pk * 1.5, 7, t) + pk * 2.2, q = 1 + S(r.t * 14) * .05 * pk, h = (6.5 + pk * 5.2) * q, bx = x + t * 4;
    // moncong kulit yang maju
    c.beginPath(); c.moveTo(bx - 3 + t * 2, y - 14); c.quadraticCurveTo(bx + e * .7, y - h - 2, bx + e, y - h * .8); c.lineTo(bx + e, y + h * .9); c.quadraticCurveTo(bx + e * .5, y + h + 3, bx - 6 + t * 3, y + 13); if (t > .3) { c.fillStyle = L.skin; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.globalAlpha = clamp((t - .3) * 3); c.stroke(); c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(bx - 12 * (1 - t * .3), y - 5); c.quadraticCurveTo(bx - 16 + t * 3, y + 2, bx - 11, y + 9); c.lineWidth = 2; c.strokeStyle = shade(L.skin, -.42); c.stroke(); if (t < .5) { c.beginPath(); c.moveTo(bx + 13, y - 5); c.quadraticCurveTo(bx + 17, y + 2, bx + 12, y + 9); c.stroke(); }
    const lx = bx + e;
    // bibir bawah lalu atas
    c.beginPath(); c.ellipse(lx, y + h * .46, w, h * .72, 0, 0, TAU); fs(c, shade(lip, -.1), 3);
    c.beginPath(); c.moveTo(lx - w, y + 1); c.bezierCurveTo(lx - w * 1.15, y - h * 1.25, lx - w * .1, y - h * 1.35, lx, y - h * .78); c.bezierCurveTo(lx + w * .1, y - h * 1.35, lx + w * 1.2, y - h * 1.2, lx + w, y + 1); c.quadraticCurveTo(lx, y + h * .45, lx - w, y + 1); fs(c, lip, 3);
    ell(c, lx + w * .12, y + h * .06, w * .3, h * .17, '#4a1210');
    c.globalAlpha = .85; ell(c, lx - w * .38, y - h * .5, w * .24, h * .16, '#ffd8cf', 0, -.5); ell(c, lx - w * .2, y + h * .66, w * .34, h * .14, '#ffd8cf'); c.globalAlpha = 1;
    if (pk > .75) { const u = (r.t * 1.1) % 1; tetes(c, lx + w * .3, y + h * 1.15 + u * u * 30, 3.4 * (1 - u * .4)); tetes(c, lx - w * .5, y + h * 1.1, 2.6 + S(r.t * 6)); }
  } else if (p.open > .16) {
    const o = clamp(p.open, 0, 1.1), w = lerp(12, 15, o) * lerp(1, .72, t), h = 4 + o * 15, mx = x + 1 + t * 3, sm = p.smile > .3;
    c.beginPath(); if (sm) { c.moveTo(mx - w - 2, y - 5); c.quadraticCurveTo(mx, y, mx + w + 2, y - 5); c.bezierCurveTo(mx + w, y + h, mx - w, y + h, mx - w - 2, y - 5); } else { c.moveTo(mx - w, y - 3); c.bezierCurveTo(mx - w * .8, y - 5 - h * .4, mx + w * .8, y - 5 - h * .4, mx + w, y - 3); c.bezierCurveTo(mx + w * 1.12, y + h, mx - w * 1.12, y + h, mx - w, y - 3); } c.closePath(); c.fillStyle = '#5b1512'; c.fill(); c.save(); c.clip();
    ell(c, mx, y + h * .78, w * .75, h * .42, '#d86a62'); c.fillStyle = '#fffaf0'; c.fillRect(mx - w - 4, y - 8 - (sm ? 0 : h * .3), w * 2 + 8, sm ? 9 : 6 + h * .16); c.restore(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  } else {
    const s = p.smile, w = 12 * lerp(1, .75, t), mx = x + t * 3; c.beginPath(); c.moveTo(mx - w, y - s * 2); c.quadraticCurveTo(mx, y + s * 7 - (p.brow < -.3 ? 2 : 0), mx + w, y - s * 3.4); c.lineWidth = 3; c.strokeStyle = L.lash ? shade(lip, -.25) : INK; c.stroke();
    if (L.lash) { c.lineWidth = 4.5; c.strokeStyle = lip; c.beginPath(); c.moveTo(mx - w * .6, y + 2 + s * 2); c.quadraticCurveTo(mx, y + 5 + s * 6, mx + w * .6, y + 1.5 + s * 2); c.stroke(); } else { c.beginPath(); c.moveTo(mx - 5, y + 9 + s * 3); c.lineTo(mx + 5, y + 9 + s * 3); c.lineWidth = 1.8; c.strokeStyle = shade(L.skin, -.38); c.stroke(); }
    if (s > .4) { c.beginPath(); c.moveTo(mx + w + 1, y - s * 6); c.quadraticCurveTo(mx + w + 5, y - 2, mx + w + 1, y + 2); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); }
  } if (kl > .02) c.restore();
}
/* ---------- rambut & tutup kepala ---------- */
function hairBehind(c, L, t, sw) {
  const col = L.hairCol || '#1f1b1f';
  if (L.hair === 'long') { c.beginPath(); c.moveTo(-34, -34); c.bezierCurveTo(-56, 0, -47 + sw * .5, 40, -45 + sw, 66); c.quadraticCurveTo(-10 + sw, 78, 22 + sw * .8, 62); c.bezierCurveTo(44, 40, 45, 0, 36, -34); c.closePath(); fs(c, shade(col, -.15), 3.2); }
  if (L.hair === 'bun') { ell(c, -24 - t * 14, -50, 17, 16, col, 3.2); c.beginPath(); c.arc(-24 - t * 14, -50, 9, 1, 4); c.lineWidth = 2; c.strokeStyle = shade(col, .35); c.stroke(); }
  if (L.hair === 'pony') { c.beginPath(); c.moveTo(-28, -38); c.bezierCurveTo(-72 + sw * .5, -40, -62 + sw * 1.3, 20, -50 + sw * 1.7, 44); c.bezierCurveTo(-40 + sw, 22, -34, 0, -28, -14); fs(c, col, 3.2); }
  if (L.hair === 'hijab') { c.beginPath(); c.moveTo(-40, -20); c.bezierCurveTo(-52, 30, -62 + sw * .3, 62, -48 + sw * .6, 84); c.lineTo(46 + sw * .4, 84); c.bezierCurveTo(56, 56, 46, 20, 40, -20); fs(c, shade(L.hijab, -.14), 3.2); }
}
function hairFront(c, L, t, sw, X, r) {
  const col = L.hairCol || '#1f1b1f', hi = shade(col, .3), st = L.hair || 'short', b = clamp(sw * .25, -7, 7), fx = t * 9;
  const strands = a => { if (LOD) return; c.beginPath(); for (const q of a) { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); } c.lineWidth = 2.4; c.strokeStyle = hi; c.lineCap = 'round'; c.stroke(); };
  const sides = (y1 = -2) => { c.beginPath(); c.moveTo(-37, -38); c.quadraticCurveTo(-42, -18, -37 * C(t * .9) - 3, y1 - 8); c.lineTo(-29 * C(t * .9) - t * 2, y1); c.quadraticCurveTo(-27 + fx * .3, -22, -20 + fx, -34); c.closePath(); c.fillStyle = shade(col, .1); c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); if (t < .45) { c.beginPath(); c.moveTo(37, -38); c.quadraticCurveTo(41, -18, 37 - t * 10, y1 - 8); c.lineTo(32, y1); c.quadraticCurveTo(29, -22, 23 + fx * .6, -34); c.closePath(); c.fillStyle = shade(col, .1); c.fill(); c.stroke(); } };
  if (st === 'slick') { // jambul klimis
    sides(); c.beginPath(); c.moveTo(-38, -28); c.bezierCurveTo(-47, -58, -28, -72, -4 + b, -74); c.bezierCurveTo(18 + b * 1.4, -80, 44 + b * 1.6, -68, 41 + b, -46); c.bezierCurveTo(41, -36, 39, -30, 37, -26); c.bezierCurveTo(34, -38, 26 + fx * .3, -44, 12 + fx, -42); c.bezierCurveTo(-6 + fx, -38, -20, -40, -28 + fx * .5, -31); c.closePath(); fs(c, col, 3.4);
    strands([[-32, -46, -20, -64, 4 + b, -66], [-22, -44, -8, -60, 18 + b, -65], [-8, -46, 8, -56, 30 + b, -60], [10, -48, 22, -54, 36 + b, -52]]);
  } else if (st === 'short' || st === 'thin') {
    sides(); c.beginPath(); c.moveTo(-38, -26); c.bezierCurveTo(-43, -54, -26, -65, 0, -65); c.bezierCurveTo(28, -66, 42, -52, 38, -26); c.quadraticCurveTo(33, -38, 24 + fx * .4, -41); c.quadraticCurveTo(0 + fx, -33 - (st === 'thin' ? 8 : 0), -26 + fx * .5, -37); c.closePath(); fs(c, col, 3.2); strands([[-28, -48, -14, -58, 2, -58], [-6, -48, 8, -56, 22, -54]]);
  } else if (st === 'messy') {
    sides(); c.beginPath(); c.moveTo(-39, -24); c.lineTo(-48, -40); c.lineTo(-39, -44); c.lineTo(-44, -60); c.lineTo(-28, -58); c.lineTo(-22 + b, -76); c.lineTo(-8 + b, -65); c.lineTo(6 + b, -80); c.lineTo(15 + b, -65); c.lineTo(32 + b, -72); c.lineTo(32, -56); c.lineTo(46, -50); c.lineTo(38, -40); c.lineTo(39, -24); c.lineTo(28 + fx * .4, -36); c.lineTo(20 + fx * .7, -26); c.lineTo(8 + fx, -37); c.lineTo(-4 + fx, -24); c.lineTo(-15 + fx * .8, -37); c.lineTo(-28, -28); c.closePath(); fs(c, col, 3.2); strands([[-26, -48, -18, -60, -14, -64], [0, -50, 4, -62, 7, -66], [20, -48, 24, -56, 26, -60]]);
  } else if (st === 'curly') {
    const q = [[-36, -30], [-40, -46], [-28, -58], [-12, -66], [6, -68], [23, -62], [35, -50], [38, -34], [22 + fx * .5, -42], [6 + fx, -40], [-10 + fx, -41], [-24, -40]]; q.forEach(a => ell(c, a[0] + b * .4, a[1], 14, 13, col, 5)); q.forEach(a => ell(c, a[0] + b * .4, a[1], 13, 12, col)); ell(c, 0, -52, 32, 14, col); c.beginPath(); q.forEach(a => { c.moveTo(a[0] + 5, a[1] - 3); c.arc(a[0], a[1], 6, -.5, 2.6); }); c.lineWidth = 2; c.strokeStyle = hi; c.stroke();
  } else if (st === 'side') {
    sides(); c.beginPath(); c.moveTo(-38, -22); c.bezierCurveTo(-46, -56, -24, -70, 2, -69); c.bezierCurveTo(32, -69, 45, -50, 38, -22); c.quadraticCurveTo(38, -34, 30, -40); c.bezierCurveTo(20 + fx * .5, -28 + b, -2 + fx, -24, -24 + fx * .6, -44); c.closePath(); fs(c, col, 3.2); strands([[-20, -50, 4, -36, 26, -44], [-16, -56, 8, -46, 30, -52], [-8, -62, 10, -56, 26, -60]]);
  } else if (st === 'crew') {
    sides(-6); c.beginPath(); c.moveTo(-38, -30); c.bezierCurveTo(-40, -58, -24, -66, 0, -66); c.bezierCurveTo(26, -66, 40, -56, 38, -30); c.quadraticCurveTo(20 + fx * .5, -44, -2 + fx, -42); c.quadraticCurveTo(-24, -44, -38, -30); fs(c, col, 3.2); c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(-26 + i * 7, -50 - S(i * .4) * 5); c.lineTo(-25 + i * 7, -57 - S(i * .4) * 5); } c.lineWidth = 2; c.strokeStyle = hi; c.stroke();
  } else if (st === 'long' || st === 'bun' || st === 'pony') {
    c.beginPath(); c.moveTo(-39, 6); c.bezierCurveTo(-50, -48, -30, -69, 2, -68); c.bezierCurveTo(34, -68, 48, -44, 39, 0 - t * 8); c.quadraticCurveTo(38, -24, 26 + fx * .4, -40); c.bezierCurveTo(12 + fx, -30, -10 + fx, -28, -22 + fx * .6, -34); c.quadraticCurveTo(-32, -18, -31 - t * 1, 4); c.closePath(); fs(c, col, 3.2); strands([[-34, -30, -28, -54, -4, -60], [-20, -42, -4, -52, 18, -56]]);
    if (L.hairpin) { c.save(); c.translate(-26, -38); c.rotate(-.6); rr(c, -9, -4, 18, 8, 3); fs(c, L.hairpin, 2.2); c.restore(); }
  } else if (st === 'hijab') {
    const h = L.hijab; c.beginPath(); c.moveTo(-40, 4); c.bezierCurveTo(-52, -52, -28, -70, 2, -70); c.bezierCurveTo(34, -70, 51, -46, 40 + t * 2, 6); c.bezierCurveTo(44, 38, 50 + sw * .3, 60, 34 + sw * .5, 88); c.quadraticCurveTo(-6 + sw * .5, 104, -44 + sw * .6, 84); c.bezierCurveTo(-56, 56, -42, 30, -40, 4); c.closePath();
    c.moveTo(-27 + fx * .5, -4); c.bezierCurveTo(-28 + fx * .5, 20, -16 + fx, 42, 3 + fx, 44); c.bezierCurveTo(24 + fx * .7, 42, 35, 18, 34, -6); c.bezierCurveTo(33, -44, -26 + fx * .4, -46, -27 + fx * .5, -4); c.closePath(); c.fillStyle = h; c.fill('evenodd'); c.lineWidth = 3.2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-34, 34); c.quadraticCurveTo(-4, 62, 36, 40); c.moveTo(-44, 58); c.quadraticCurveTo(-8, 80, 38, 60); c.moveTo(-36, -30); c.quadraticCurveTo(-26, -58, 4, -61); c.lineWidth = 2.4; c.strokeStyle = shade(h, -.36); c.stroke(); ell(c, 24 + fx * .3, 46, 3.6, 3.6, '#ffe9b0', 1.8);
  } else if (st === 'bald') { c.beginPath(); c.moveTo(-38, -2); c.quadraticCurveTo(-42, -24, -34, -34); c.quadraticCurveTo(-27, -20, -30, -2); fs(c, col, 2.6); c.globalAlpha = .7; ell(c, -10, -40, 10, 5, '#fff', 0, -.4); c.globalAlpha = 1; }
  if (L.hat === 'tanduk') tanduk(c, L.hatCol);
  if (L.hat === 'peci') { c.beginPath(); c.moveTo(-41, -28); c.lineTo(-35, -70); c.quadraticCurveTo(4, -84, 36, -68); c.lineTo(41, -28); c.quadraticCurveTo(4 + fx, -40, -41, -28); fs(c, L.hatCol || '#20202a', 3.4); c.beginPath(); c.moveTo(-28, -34); c.lineTo(-24, -70); c.lineWidth = 3; c.strokeStyle = shade(L.hatCol || '#20202a', .3); c.stroke(); }
  if (L.hat === 'helm') { c.beginPath(); c.moveTo(-45, -26); c.bezierCurveTo(-48, -84, 48, -84, 45, -26); c.closePath(); fs(c, L.hatCol, 3.4); c.beginPath(); c.moveTo(-50, -26); c.quadraticCurveTo(0, -38, 50 + t * 13, -26); c.lineTo(50 + t * 13, -20); c.quadraticCurveTo(0, -30, -50, -20); c.closePath(); fs(c, shade(L.hatCol, -.12), 3); c.beginPath(); c.moveTo(-12, -68); c.quadraticCurveTo(-15, -50, -14, -36); c.moveTo(12, -68); c.quadraticCurveTo(16, -50, 15, -36); c.lineWidth = 2.4; c.stroke(); c.globalAlpha = .6; ell(c, -26, -54, 5, 10, '#fff', 0, .5); c.globalAlpha = 1; }
  if (L.hat === 'cap') { c.beginPath(); c.moveTo(-41, -26); c.bezierCurveTo(-46, -76, 42, -80, 41, -28); c.closePath(); fs(c, L.hatCol, 3.4); c.beginPath(); c.moveTo(-14 + t * 26, -31); c.quadraticCurveTo(26 + t * 22, -46, 46 + t * 27, -25); c.quadraticCurveTo(26 + t * 22, -27, -14 + t * 26, -24); fs(c, shade(L.hatCol, -.18), 3.2); if (L.hatMark) ell(c, X(0), -50, 9, 8, L.hatMark, 2.2); }
  if (L.hat === 'band') { c.beginPath(); c.moveTo(-41, -34); c.quadraticCurveTo(fx, -23, 41, -34); c.lineTo(40, -45); c.quadraticCurveTo(fx, -35, -41, -45); c.closePath(); fs(c, L.hatCol, 2.8); c.beginPath(); c.moveTo(-41, -40); c.quadraticCurveTo(-60 + sw * .5, -44, -68 + sw, -26); c.moveTo(-41, -38); c.quadraticCurveTo(-56 + sw * .5, -28, -58 + sw, -12); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = L.hatCol; c.stroke(); }
  if (L.phones) { c.beginPath(); c.arc(0, -14, 47, Math.PI * 1.04, Math.PI * 1.96); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = L.phones; c.stroke(); rr(c, -37 * C(t * .9) - 11, -14, 17, 30, 7); fs(c, L.phones, 3); if (t < .4) { rr(c, 30, -14, 16, 30, 7); fs(c, L.phones, 3); } }
  if (L.mask) { c.beginPath(); c.moveTo(-30 + fx, 8); c.quadraticCurveTo(X(0) + 2, 0, 33 + t * 7, 8); c.quadraticCurveTo(36 + t * 7, 34, 14 + fx, 46); c.quadraticCurveTo(fx, 50, -14 + fx, 44); c.quadraticCurveTo(-30 + fx, 30, -30 + fx, 8); fs(c, '#8fc9e8', 3.2); c.beginPath(); for (const q of [18, 27, 36]) { c.moveTo(-22 + fx, q); c.quadraticCurveTo(X(0), q + 5, 28 + t * 7, q); } c.lineWidth = 2; c.strokeStyle = '#5b98b8'; c.stroke(); line(c, -30 + fx, 11, -37 * C(t * .9), -6, 3); }
}
function hairBack(c, L, sw) {
  const col = L.hairCol || '#1f1b1f', hi = shade(col, .28), st = L.hair, b = clamp(sw * .3, -8, 8);
  if (st === 'bald') return;
  c.beginPath(); c.moveTo(-37, 2);
  if (st === 'messy') { c.lineTo(-47, -14); c.lineTo(-40, -26); c.lineTo(-50, -42); c.lineTo(-38, -48); c.lineTo(-36, -64); c.lineTo(-20 + b, -62); c.lineTo(-8 + b, -80); c.lineTo(6 + b, -66); c.lineTo(24 + b, -76); c.lineTo(28, -60); c.lineTo(46, -52); c.lineTo(39, -34); c.lineTo(48, -18); c.lineTo(37, 2); }
  else if (st === 'slick') { c.bezierCurveTo(-48, -50, -30 + b, -78, 6 + b, -78); c.bezierCurveTo(38 + b, -76, 48, -46, 37, 2); }
  else { c.bezierCurveTo(-46, -46, -30, -68, 0, -68); c.bezierCurveTo(30, -68, 46, -46, 37, 2); }
  c.quadraticCurveTo(31, 17, 19, 18); c.quadraticCurveTo(0, 25, -19, 18); c.quadraticCurveTo(-31, 17, -37, 2); c.closePath(); fs(c, col, 3.4);
  c.beginPath(); for (const x of [-22, -8, 8, 22]) { c.moveTo(x + b * .6, -52); c.quadraticCurveTo(x * 1.35, -20, x * .8, 12); } c.lineWidth = 2.4; c.strokeStyle = hi; c.stroke();
  if (st === 'curly') { const g = rng(3); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ell(c, C(a) * 37, -20 + S(a) * 40, 12, 11, col, 3); } ell(c, 0, -20, 37, 40, col); c.beginPath(); for (let i = 0; i < 22; i++) { const x = (g() - .5) * 60, y = -20 + (g() - .5) * 62; c.moveTo(x + 5, y); c.arc(x, y, 5, 0, 4); } c.lineWidth = 2; c.strokeStyle = hi; c.stroke(); }
  if (L.hat === 'tanduk') tanduk(c, L.hatCol);
  if (L.hat === 'cap') { c.beginPath(); c.moveTo(-42, -16); c.bezierCurveTo(-46, -80, 46, -80, 42, -16); c.quadraticCurveTo(0, -6, -42, -16); fs(c, L.hatCol, 3.4); c.beginPath(); c.arc(0, -14, 13, Math.PI, 0); fs(c, col, 2.6); line(c, 0, -28, 0, -68, 2, alpha(INK, .6)); ell(c, 0, -66, 4, 3, shade(L.hatCol, -.2), 2); }
  if (L.hat === 'band') { c.beginPath(); c.moveTo(-41, -34); c.quadraticCurveTo(0, -24, 41, -34); c.lineTo(41, -46); c.quadraticCurveTo(0, -36, -41, -46); c.closePath(); fs(c, L.hatCol, 2.8); c.beginPath(); c.moveTo(0, -32); c.quadraticCurveTo(-16 + sw * .5, -10, -12 + sw, 14); c.moveTo(2, -32); c.quadraticCurveTo(18 + sw * .5, -12, 14 + sw, 8); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = L.hatCol; c.stroke(); ell(c, 1, -33, 7, 6, L.hatCol, 2.6); }
  if (L.phones) { c.beginPath(); c.arc(0, -16, 47, Math.PI * 1.02, Math.PI * 1.98); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = L.phones; c.stroke(); for (const s of [-1, 1]) { rr(c, s * 40 - 8, -14, 16, 30, 7); fs(c, L.phones, 3); } }
}

/* ---------- senjata kartun (titik 0,0 = gagang, mengarah ke +x) ---------- */
function drawWeapon(c, type, x, y, a, fire, k = 1) {
  c.save(); c.translate(x, y); c.rotate(a); if (Math.abs(a) > Math.PI / 2) c.scale(1, -1); c.scale(k, k); c.translate(-fire * 13, 0); c.rotate(-fire * .16);
  const B = (x, y, w, h, r, col, lw = 3) => { rr(c, x, y, w, h, r); fs(c, col, lw); c.save(); c.clip(); c.fillStyle = shade(col.startsWith('#') ? col : '#888888', -.22); c.fillRect(x, y + h * .62, w, h); c.restore(); rr(c, x, y, w, h, r); fs(c, null, lw); };
  const grip = col => { c.save(); c.rotate(.22); B(-8, -2, 15, 31, 5, col); c.restore(); };
  switch (type) {
    case 'air': grip('#e4572e'); B(-16, -18, 68, 22, 9, '#2ba6de'); B(-4, -42, 34, 25, 10, '#8fe0f7'); c.globalAlpha = .7; rr(c, 0, -34 + S(performance.now() / 180) * 2, 26, 14, 6); c.fillStyle = '#2b8fd6'; c.fill(); c.globalAlpha = 1; B(50, -13, 22, 11, 4, '#f7b733'); break;
    case 'sendal': grip('#8a5a34'); c.lineCap = 'round'; for (const q of [[11, INK], [6, '#a9713f']]) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); c.moveTo(4, -2); c.lineTo(20, -8); c.moveTo(20, -8); c.quadraticCurveTo(26, -26, 46, -27); c.moveTo(20, -8); c.quadraticCurveTo(30, 8, 48, 8); c.stroke(); } c.beginPath(); c.moveTo(46, -27); c.lineTo(12 + fire * 40, -11); c.lineTo(48, 8); c.lineWidth = 4; c.strokeStyle = '#d64545'; c.stroke(); if (fire < .3) { c.save(); c.translate(16, -11); drawSandal(c, .8); c.restore(); } break;
    case 'karet': grip('#3a3f58'); B(-14, -16, 84, 17, 5, '#e7a93b'); B(-2, -25, 24, 10, 4, '#c0392b'); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(20 + i * 3, -19); c.lineTo(70, -12 + i * 2); } c.lineWidth = 2.6; c.strokeStyle = '#d6335c'; c.stroke(); break;
    case 'galon': grip('#4b5563'); B(-34, -36, 56, 40, 13, '#7cc8ee'); c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-22 + i * 14, -34); c.lineTo(-22 + i * 14, 2); } c.lineWidth = 2; c.strokeStyle = '#3f8fbd'; c.stroke(); B(20, -28, 14, 23, 4, '#2563a8'); c.beginPath(); c.moveTo(34, -22); c.lineTo(66, -34); c.lineTo(66, 4); c.lineTo(34, -10); c.closePath(); fs(c, '#d9dee4', 3); break;
    case 'gabus': grip('#5b3a21'); B(-18, -17, 56, 20, 7, '#b5562f'); B(36, -21, 34, 27, 8, '#d8a24a'); if (fire < .3) B(64, -15, 17, 15, 5, '#d9b283'); break;
    case 'jitu': grip('#27313f'); B(-46, -13, 38, 19, 6, '#39495e'); B(-12, -15, 76, 14, 4, '#4f8a5b'); B(62, -12, 40, 7, 3, '#2d3440'); B(-2, -33, 40, 13, 6, '#27313f'); ell(c, 38, -26, 4, 7, '#ff6b5e', 2.4); break;
    case 'bantal': grip('#4a4a4a'); B(-46, -31, 106, 34, 13, '#8b5fbf'); ell(c, 60, -14, 10, 20, '#5c3a86', 3.2); ell(c, 60, -14, 6, 14, '#2a1a40'); if (fire < .3) { rr(c, 50, -28, 26, 28, 9); fs(c, '#fff7e6', 3); } B(-16, -42, 22, 12, 4, '#f2c14e'); break;
    case 'termos': grip('#3a2a22'); B(-40, -34, 66, 36, 11, '#c8313a'); B(-40, -24, 66, 8, 2, '#f4e6c8', 2); B(-52, -29, 16, 26, 5, '#d9dee4'); B(24, -30, 16, 28, 5, '#d9dee4'); B(38, -23, 26, 13, 5, '#3a2a22'); c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(-8, -58, 12, -34); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#d9dee4'; c.stroke(); break;
    case 'gelembung': for (const s of [1, 0]) { c.save(); c.translate(s * 9, s * -15); grip('#e0568a'); B(-12, -14, 44, 17, 8, s ? '#d94f86' : '#ff7fb0'); ell(c, 38, -6, 8, 13, '#ffe066', 3); ell(c, 38, -6, 4, 8, 'rgba(200,240,255,.9)'); c.restore(); } break;
  }
  c.restore();
}
function drawSandal(c, k = 1) { c.save(); c.scale(k, k); c.beginPath(); c.moveTo(-26, -8); c.bezierCurveTo(-34, 6, -20, 14, -4, 9); c.bezierCurveTo(12, 6, 30, 16, 33, 0); c.bezierCurveTo(34, -16, 8, -14, -4, -11); c.bezierCurveTo(-12, -10, -22, -16, -26, -8); fs(c, '#3f8fd0', 3); c.beginPath(); c.moveTo(24, 0); c.quadraticCurveTo(10, -12, 0, -10); c.moveTo(24, 0); c.quadraticCurveTo(10, 10, 0, 8); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#1d4f86'; c.stroke(); c.restore(); }
