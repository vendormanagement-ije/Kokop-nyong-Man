'use strict';
/* ===== Efek 2D dan alat gambar bersama (dipakai kedua permainan) ===== */
const M2U = 244;              // 1 meter = 244 satuan rangka
let G = null;
/* ---------- efek ---------- */
const Fx = {
  p: [], t: [],
  clear() { this.p.length = 0; this.t.length = 0; },
  add(o) { if (this.p.length > 420) this.p.shift(); this.p.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, l: 1, m: 1, s: 10, r: rand(TAU), vr: rand(-4, 4), k: 'c', col: '#fff' }, o, { m: o.l || 1 })); },
  puff(x, y, s = 1, col = '#fbf4e6') { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + rand(.3), v = i % 3 ? rand(110, 280) * s : rand(10, 90) * s; this.add({ x: x + C(a) * 20 * s, y: y + S(a) * 60 * s, vx: C(a) * v, vy: S(a) * v - 30, l: rand(.38, .62), s: rand(24, 44) * s, k: 'puff', col, dr: 5 }); } for (let i = 0; i < 5; i++) this.add({ x, y, vx: rand(-190, 190) * s, vy: rand(-260, -40) * s, g: 260, l: .7, s: 13 * s, k: 'lip' }); },
  star(x, y, n = 6, col = '#ffd23f') { for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(160, 420); this.add({ x, y, vx: C(a) * v, vy: S(a) * v, g: 420, l: rand(.35, .7), s: rand(9, 19), k: 'star', col }); } },
  wet(x, y, n = 10, col = '#a9ddf5') { for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(100, 430); this.add({ x, y, vx: C(a) * v, vy: S(a) * v - 120, g: 900, l: rand(.35, .65), s: rand(4, 10), k: 'drop', col }); } },
  love(x, y, n = 8) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = n > 2 ? rand(90, 380) : 30; this.add({ x, y, vx: C(a) * v, vy: S(a) * v * .8 - 110, g: -40, l: rand(.6, 1.15), s: rand(13, 28), k: 'love', col: pick(LOVE), r: rand(-.4, .4), vr: rand(-.8, .8), dr: 2 }); } },
  feather(x, y) { for (let i = 0; i < 20; i++) { const a = rand(TAU), v = rand(80, 360); this.add({ x, y, vx: C(a) * v, vy: S(a) * v, g: 90, l: rand(.8, 1.6), s: rand(9, 17), k: 'feather', dr: 3 }); } },
  confetti() { for (let i = 0; i < 90; i++) this.add({ x: rand(-UX, W + UX), y: rand(-500, -10), vx: rand(-60, 60), vy: rand(180, 420), l: 4, s: rand(9, 18), k: 'conf', col: pick(['#e5484d', '#f5b83d', '#3fa7d6', '#59b36a', '#d65aa0']), vr: rand(-9, 9) }); },
  ring(x, y, s, col = '#fff') { this.add({ x, y, l: .28, s, k: 'ring', col, vr: 0 }); },
  word(s, x, y, size, col, o = {}) { this.t.push({ s, x: clamp(x, 190, W - 190), y: clamp(y, 110, H - 60), size, col, l: o.l || .85, m: o.l || .85, r: o.r ?? rand(-.16, .16), vy: o.vy ?? -46 }); if (this.t.length > 14) this.t.shift(); },
  update(dt) {
    for (const q of this.p) { q.l -= dt; q.vy += q.g * dt; if (q.dr) { const k = Math.exp(-q.dr * dt); q.vx *= k; q.vy *= k; } q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; }
    this.p = this.p.filter(q => q.l > 0); for (const q of this.t) { q.l -= dt; q.y += q.vy * dt; } this.t = this.t.filter(q => q.l > 0);
  },
  draw(c) {
    const pr = q => { const u = q.l / q.m; return q.s * (1.25 - u * .6) * Math.min(1, u * 3); };
    for (const [d, k] of [[3.4, 0], [0, 1], [0, 2]]) for (const q of this.p) if (q.k === 'puff' || q.k === 'api') { const r = pr(q), w = q.k === 'api' ? warnaApi(q.l / q.m) : q.col; if (r > 1) { if (k < 2) ell(c, q.x, q.y, r + d, r * .9 + d, k ? shade(w, -.13) : INK); else ell(c, q.x - r * .12, q.y - r * .16, r * .84, r * .72, w); } }
    for (const q of this.p) {
      const u = q.l / q.m; if (q.k === 'puff' || q.k === 'api') continue;
      if (q.k === 'ring') { c.globalAlpha = u; c.beginPath(); c.arc(q.x, q.y, q.s * (1.5 - u), 0, TAU); c.lineWidth = 9 * u; c.strokeStyle = q.col; c.stroke(); c.globalAlpha = 1; }
      else { c.save(); c.translate(q.x, q.y); c.globalAlpha = Math.min(1, u * 2.4); if (q.k !== 'drop') c.rotate(q.r);
        if (gbrPartikel(c, q, u)) { } else if (q.k === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? q.s * .45 : q.s; c.lineTo(C(a) * r, S(a) * r); } c.closePath(); fs(c, q.col, 2.4); }
        else if (q.k === 'drop') { ell(c, 0, 0, q.s, q.s * 1.15, q.col, 2); ell(c, -q.s * .3, -q.s * .4, q.s * .3, q.s * .3, '#fff'); }
        else if (q.k === 'feather') { c.beginPath(); c.moveTo(-q.s, 0); c.quadraticCurveTo(0, -q.s * .7, q.s, 0); c.quadraticCurveTo(0, q.s * .5, -q.s, 0); fs(c, '#fffaf0', 2); line(c, -q.s, 0, q.s * .5, 0, 1.3); }
        else if (q.k === 'silang') { const z = q.s * backOut((1 - u) * 5); for (const [lw, col] of [[30, '#fff'], [22, INK], [14, '#ff2b3a']]) { line(c, -z, -z, z, z, lw, col); line(c, z, -z, -z, z, lw, col); } }
        else if (q.k === 'love') heart(c, 0, 0, q.s * (.6 + .4 * u), true, q.col);
        else if (q.k === 'lip') { drawLips(c, q.s / 40); }
        else { c.scale(1, S(q.r * 2)); c.fillStyle = q.col; c.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); }
        c.restore(); }
    }
    for (const q of this.t) { const a = q.m - q.l; sfxText(c, q.s, q.x, q.y, q.size, q.col, q.r, backOut(a / .16), Math.min(1, q.l * 5)); }
  }
};
function drawLips(c, s = 1, wob = 0) { // bibir monyong terbang
  c.save(); c.scale(s * (1 + wob * .1), s * (1 - wob * .1));
  c.beginPath(); c.moveTo(-40, -2); c.bezierCurveTo(-34, 34, 34, 34, 40, -2); c.quadraticCurveTo(0, 8, -40, -2); fs(c, '#cf3f4c', 5);
  c.beginPath(); c.moveTo(-42, 0); c.bezierCurveTo(-34, -20, -18, -36, 0, -20); c.bezierCurveTo(18, -36, 34, -20, 42, 0); c.quadraticCurveTo(0, 14, -42, 0); fs(c, '#ea5a62', 5);
  c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, 10, 26, 0); c.lineWidth = 7; c.strokeStyle = '#5b1015'; c.stroke();
  c.globalAlpha *= .85; ell(c, -18, -14, 8, 4, '#ffd6d2', 0, -.5); ell(c, -10, 16, 11, 3.6, '#ffd6d2'); c.restore();
}
const LOVE = ['#ee3f4f', '#ff6fa8', '#ff3f8a', '#ff9ac4'];
function heart(c, x, y, s, on, col = '#ee3f4f') { c.save(); c.translate(x, y); c.scale(s / 30, s / 30); c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-42, -4, -24, -34, 0, -14); c.bezierCurveTo(24, -34, 42, -4, 0, 24); fs(c, on ? col : '#4a4148', 5); if (on) ell(c, -11, -11, 6, 4, '#ffc3c6', 0, -.6); c.restore(); }
let _tm; function tepiMerah() { if (_tm) return _tm; _tm = mkCanvas(480, 270); const c = _tm.getContext('2d'), g = c.createRadialGradient(240, 135, 110, 240, 135, 285); g.addColorStop(0, 'rgba(255,20,40,0)'); g.addColorStop(.6, 'rgba(255,20,40,.32)'); g.addColorStop(1, 'rgba(225,0,24,.88)'); c.fillStyle = g; c.fillRect(0, 0, 480, 270); return _tm; }
let _vg; function vignette() { if (_vg) return _vg; _vg = mkCanvas(480, 270); const c = _vg.getContext('2d'), g = c.createRadialGradient(240, 130, 120, 240, 135, 300); g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(1, 'rgba(20,10,30,.5)'); c.fillStyle = g; c.fillRect(0, 0, 480, 270); return _vg; }
const _pt = {};
function portrait(i) { if (_pt[i]) return _pt[i]; const cv = mkCanvas(220, 220), c = cv.getContext('2d'), r = new Rig(HEROES[i].tampil); r.play('pose'); r.t = 1; r.snap(); r.nextBlink = 9; r.blink = 0; const h = headLocal(r), s = 1.55 / Math.sqrt(HEROES[i].tampil.w || 1) / (HEROES[i].tampil.h || 1); Timbul2D.gambar(r, c, 110 - h[0] * s, 128 - h[1] * s, s, { shadow: false }); return _pt[i] = cv; }
function faceCircle(c, i, x, y, R) { c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = '#ffd978'; c.fill(); c.clip(); const im = imgReady(i); if (im) { const k = Math.max(2 * R / im.width, 2 * R / im.height); c.drawImage(im, x - im.width * k / 2, y - im.height * k / 2, im.width * k, im.height * k); } else c.drawImage(portrait(i), x - R, y - R, R * 2, R * 2); c.restore(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
function panel(c, x, y, w, h, col = '#fff6dc', r = 14) { c.fillStyle = 'rgba(20,12,20,.35)'; rr(c, x + 6, y + 8, w, h, r); c.fill(); rr(c, x, y, w, h, r); fs(c, col, 5); }

/* ---------- barang dan peluru 2D (balapan) ---------- */
function drawDrop(c, k, s = 1) { c.save(); c.scale(s, s);
  if (k === 'kopi') { rr(c, -20, -22, 40, 46, 6); fs(c, '#fdf6e8', 4); c.fillStyle = '#9b5f35'; c.fillRect(-18, -6, 36, 17); rr(c, -24, -31, 48, 11, 4); fs(c, '#6b4226', 4); text(c, 'KOPI', 0, 3, 14, { col: '#fff', w: 800 }); }
  else if (k === 'masker') { c.beginPath(); c.moveTo(-28, -14); c.quadraticCurveTo(0, -24, 28, -14); c.lineTo(26, 12); c.quadraticCurveTo(0, 30, -26, 12); c.closePath(); fs(c, '#8fd0ee', 4); for (const y of [-6, 3, 11]) { c.beginPath(); c.moveTo(-22, y); c.quadraticCurveTo(0, y + 6, 22, y); c.lineWidth = 2.4; c.strokeStyle = '#4b93b6'; c.stroke(); } c.beginPath(); c.arc(-30, -2, 11, 1.4, 4.8); c.moveTo(34, -12); c.arc(30, -2, 11, -1.6, 1.7); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  else if (k === 'sambal') { rr(c, -15, -18, 30, 46, 7); fs(c, '#e2342a', 4); c.beginPath(); c.moveTo(-7, -18); c.lineTo(-4, -36); c.lineTo(4, -36); c.lineTo(7, -18); fs(c, '#3f9a4e', 4); ell(c, 0, 6, 11, 11, '#ffe08a', 2.4); c.beginPath(); c.moveTo(-6, 8); c.quadraticCurveTo(2, 10, 6, -1); c.lineWidth = 5; c.strokeStyle = '#c9211b'; c.stroke(); }
  else heart(c, 0, 0, 30, true); c.restore(); }
function drawShot(c, q, w, ty) {
  const u = q.t / q.d, arc = { sendal: 60, bantal: 90, gelembung: 40, galon: 26 }[ty] || 8, x = lerp(q.x0, q.x1, u), y = lerp(q.y0, q.y1, u) - S(u * Math.PI) * arc, s = lerp(1.15, .55, u), a = Math.atan2(q.y1 - q.y0, q.x1 - q.x0); c.save();
  if (ty !== 'gelembung' && ty !== 'bantal') { const b = Math.max(0, u - .4), X = lerp(q.x0, q.x1, b), Y = lerp(q.y0, q.y1, b) - S(b * Math.PI) * arc; c.globalAlpha = .65; line(c, X, Y, x, y, 13 * s, w.col); c.globalAlpha = 1; }
  c.translate(x, y); c.scale(s, s);
  if (ty === 'sendal') { c.rotate(q.r + q.t * 34); drawSandal(c, 1.3); } else if (ty === 'bantal') { c.rotate(q.r + q.t * 12); rr(c, -42, -28, 84, 56, 20); fs(c, '#fff7e6', 5); line(c, -20, -8, 14, -6, 3, '#d9c7a4'); } else if (ty === 'gelembung') { c.globalAlpha = .9; ell(c, 0, 0, 22, 22, 'rgba(196,236,255,.65)', 4); ell(c, -8, -8, 6, 5, '#fff'); } else if (ty === 'karet') { c.rotate(a); ell(c, 0, 0, 26, 8, null, 9); c.lineWidth = 5; c.strokeStyle = w.col; c.stroke(); } else if (ty === 'gabus') { c.rotate(a); rr(c, -18, -11, 36, 22, 6); fs(c, w.col, 4); } else if (ty === 'jitu') { c.rotate(a); rr(c, -30, -5, 60, 10, 5); fs(c, w.col, 3); } else { for (let i = 0; i < (ty === 'galon' ? 7 : 3); i++) ell(c, S(i * 9 + q.r) * (ty === 'galon' ? 44 : 10), C(i * 7 + q.r) * (ty === 'galon' ? 34 : 10), 13 - i, 13 - i, ty === 'termos' ? '#a0623a' : '#8fdcf8', 3); }
  c.restore();
}
