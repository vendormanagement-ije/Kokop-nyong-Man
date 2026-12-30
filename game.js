'use strict';
/* ===== Inti permainan ===== */
const M2U = 244;              // 1 meter = 244 satuan rangka
const HERO_Y = 1128, HERO_S = .96;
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
  confetti() { for (let i = 0; i < 90; i++) this.add({ x: rand(W), y: rand(-500, -10), vx: rand(-60, 60), vy: rand(180, 420), l: 4, s: rand(9, 18), k: 'conf', col: pick(['#e5484d', '#f5b83d', '#3fa7d6', '#59b36a', '#d65aa0']), vr: rand(-9, 9) }); },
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

/* ---------- pembuatan level ---------- */
function newGame(li, hi, score = 0) {
  const cfg = LEVELS[li], sc = getScene(cfg.bg), h = HEROES[hi], w = WEAPONS[h.senjata];
  Fx.clear();
  G = { li, hi, cfg, sc, w, score, start: score, t: 0, phase: 'intro', pt: 0, cam: 0, shake: 0, stop: 0, slow: 0, spicy: 0, shield: 0, combo: 0, best: 0, shotN: 0, hitN: 0, resah: 0, saved: 0, shots: [], kiss: [], drops: [], decoy: [], steam: [], splat: 0, tipT: 0, tip: 0, flash: 0, veh: null, vehT: 7, bibT: 9, wargaHit: 0, words: [],
    hero: { x: W / 2, vx: 0, rig: new Rig(h.tampil), hp: NYAWA, ammo: w.mag, rel: 0, cd: 0, fire: 0, roll: 0, rd: 1, inv: 0, look: h.tampil }, warga: [], v: null };
  G.hero.rig.play('siaga');
  const n = cfg.warga; for (let i = 0; i < n; i++) { const ln = sc.lanes[i % 3], x = ((i * 2.37) % 1.9 - .95) * ln[1]; const r = new Rig(WARGA[cfg.tokoh[i % cfg.tokoh.length]]); G.warga.push({ x, z: ln[0] + (i > 2 ? .35 : 0), lane: ln, rig: r, st: 'diam', t: rand(1, 3), dir: i % 2 ? 1 : -1, anim: i % 2 ? 'ngobrol' : 'kerja', sp: 0 }); }
  G.v = { x: 0, z: sc.lanes[0][0], rig: new Rig(KOKOP), st: 'gone', t: 1.6, hp: cfg.hp, max: cfg.hp, poise: 0, dir: 1, tgt: null, vis: false, aimT: 0, dodge: 0, special: 9, thr: 3, sp: 0 };
  G.warga.forEach(w => w.rig.snap()); G.hero.rig.snap();
}
const fury = () => G.v.hp < G.v.max * .5;
const sx = (x, z) => PX(x, z) - G.cam * F / z;
const face = (o, d) => { o.dir = d < 0 ? -1 : 1; };

function vGo(st, t = 0) { const v = G.v; v.st = st; v.t = t; v.at = 0; }
function vHead(v = G.v) { const s = zScale(v.z), h = headLocal(v.rig); return [sx(v.x, v.z) + h[0] * s * v.rig.d, PY(0, v.z) + h[1] * s, 44 * s]; }
function puffAt(o) { const s = zScale(o.z); Fx.puff(sx(o.x, o.z), PY(0, o.z) - 200 * s, .8 + s * .5, '#3a2b4a'); }
function tujuan(v) { const ln = pick(G.sc.lanes); let x; do { x = rand(-1, 1) * ln[1]; } while (Math.abs(x - v.x) < 1.1); return [x, ln[0] + .02]; }
function jejakHitam(x, y, s) { Fx.add({ x: x + rand(-26, 26) * s, y: y + rand(-50, 50) * s, vx: rand(-30, 30), vy: rand(-90, -20), l: rand(.3, .55), s: rand(20, 36) * s, k: 'puff', col: '#33253f' }); }
function vAppear() {
  const v = G.v, [x, z] = v.ke || tujuan(v);
  v.x = x; v.z = z; v.ke = null; v.vis = true; v.poise = 0; v.tgt = null; v.aimT = 0; v.rig.play(Math.random() < .5 ? 'cool' : 'ejek'); v.rig.snap(); face(v, -x); v.rig.d = v.dir; vGo('gaya', rand(.75, 1.35) * (fury() ? .75 : 1)); puffAt(v); Snd.play('puff');
  if (G.cfg.jurus.includes('bayangan') && Math.random() < (fury() ? .85 : .5)) for (let i = 0; i < 2; i++) { if (!i) Snd.play('bayangan'); const l = pick(G.sc.lanes), r = new Rig({ ...KOKOP, lens: '#5b2a86', lens2: '#c07be8' }); r.play('cool'); r.snap(); const d = { x: rand(-1, 1) * l[1], z: l[0] + .04, rig: r, t: rand(2.6, 4), dir: Math.random() < .5 ? 1 : -1, vis: true }; G.decoy.push(d); puffAt(d); }
}
function vHide(gap) { const v = G.v; if (!v.vis) return; puffAt(v); Snd.play('puff'); v.vis = false; if (v.tgt && v.tgt.st === 'takut') release(v.tgt, true); v.tgt = null; v.ke = tujuan(v); vGo('gone', gap ?? rand(.5, 1.0) * (fury() ? .7 : 1)); v.lama = v.t; }
/* posisi gumpalan hitam saat ia berpindah tempat */
function posPindah(v) { const u = smooth(1 - v.t / v.lama), z = lerp(v.z, v.ke[1], u), s = zScale(z); return [sx(lerp(v.x, v.ke[0], u), z), PY(0, z) - 210 * s - S(u * Math.PI) * 60 * s, s, z]; }
/* salah sasaran: orangnya memerah, tanda silang, dan tepi layar ikut merah */
function salahSasaran(w, x, y) { w.merah = 1; G.merah = 1; Fx.ring(x, y, 95, '#ff2b3a'); Fx.star(x, y, 9, '#ff3b45'); Fx.wet(x, y, 8, '#ff8d92'); Fx.add({ x, y, l: .75, s: 50, k: 'silang', r: 0, vr: 0 }); getar(70); }
function release(w, saved) { w.st = saved ? 'lega' : 'jijik'; w.t = saved ? 1.5 : 2.6; if (saved) { G.saved++; } }

function hurtHero(txt) {
  const h = G.hero; if (h.inv > 0 || G.phase !== 'main') return;
  if (G.shield > 0) { G.shield = 0; h.inv = 1; Fx.word('DITAHAN MASKER!', h.x, 640, 56, '#6cc4ea'); Snd.play('puff'); return; }
  h.hp--; h.inv = 1.5; G.shake = 26; G.combo = 0; h.rig.play('sakit'); Fx.word(txt || 'ADUH!', h.x, 660, 84, '#ff5a4f'); Snd.play('aduh'); getar(140); if (h.hp <= 0) lose('Hero tumbang kena kokop!');
}
function lose(why) { if (G.phase !== 'main') return; G.phase = 'kalah'; G.pt = 0; G.why = why; Snd.music(null); Snd.play('kalah'); const v = G.v; if (!v.vis) { v.x = 0; v.z = G.sc.lanes[0][0]; v.vis = true; puffAt(v); } v.rig.play('ejek'); vGo('beku', 99); }
function win() { G.phase = 'menang'; G.pt = 0; G.slow = 0; G.stop = .16; Snd.music(null); Snd.play('ko'); const v = G.v; v.hp = 0; v.vis = true; v.rig.play('ko'); vGo('beku', 99); G.kiss.length = 0; G.decoy.forEach(puffAt); G.decoy.length = 0; G.shake = 30; Fx.ledak(sx(v.x, v.z), PY(0, v.z) - 200 * zScale(v.z), 1.2); Snd.play('ledak'); Fx.word('GEDEBUKK!', sx(v.x, v.z), PY(0, v.z) - 420 * zScale(v.z), 130, '#ffb52e', { l: 1.5 }); G.warga.forEach(w => { w.st = 'lega'; w.t = 99; }); }

/* ---------- tembakan ---------- */
function muzzle() { const h = G.hero, a = h.aim || { x: h.x, y: 500 }; return [h.x + a.ux * 150, HERO_Y - 292 * HERO_S + a.uy * 150]; }
function shoot() {
  const h = G.hero, w = G.w; if (h.cd > 0 || h.rel > 0 || h.roll > 0 || G.phase !== 'main') return;
  if (h.ammo <= 0) { reload(); return; }
  h.ammo--; h.cd = w.cd; h.fire = h.nyala = 1; G.shotN++; const [x, y] = muzzle(), [bx, by] = bantu(In.x, In.y); G.shots.push({ x0: x, y0: y, x1: bx + rand(-3, 3), y1: by + rand(-3, 3), t: 0, d: w.t, r: rand(TAU) }); Snd.play(w.sfx); Fx.ring(x, y, 24, w.col); G.shake = Math.max(G.shake, w.dmg * 2.2); if (h.ammo === 0) reload();
}
/* bantuan bidik untuk jari: tembakan yang nyaris kena ditarik ke sasaran terdekat */
function bantu(x, y) {
  if (!Pt.touch) return [x, y]; let best = 105, out = [x, y]; const cek = (px, py, d) => { if (d < best) { best = d; out = [px, py]; } }, v = G.v;
  for (const k of G.kiss) if (k.t >= 0) cek(k.x, k.y, Math.max(0, Math.hypot(x - k.x, y - k.y) - 44 * k.s)); for (const d of G.drops) cek(d.x, d.y, Math.max(0, Math.hypot(x - d.x, y - d.y) - 46));
  if (v.vis) { const s = zScale(v.z), cx = sx(v.x, v.z), gy = PY(0, v.z), hd = vHead(), px = clamp(x, cx - 38 * s, cx + 38 * s), py = clamp(y, hd[1], gy - 20 * s); const t = v.rig.name === 'melesat' ? titikTerbang(v, x, y) : [px, py]; cek(t[0], t[1], Math.hypot(x - t[0], y - t[1])); }
  return out;
}
function reload() { const h = G.hero; if (h.rel > 0 || h.ammo === G.w.mag) return; h.rel = G.w.rl; Snd.play('isi'); }
function blocked(x, y, z) { // properti atau kendaraan di depan sasaran menahan peluru
  if (G.veh) { const s = F / G.veh.z / 100, vx = sx(G.veh.x, G.veh.z), gy = PY(0, G.veh.z); if (z > G.veh.z && Math.abs(x - vx) < 195 * s && y > gy - 200 * s && y < gy - 30 * s) return 'veh'; }
  for (const p of G.sc.props) if (p.z < z && p.x1 - p.x0 > 1) { const hh = p.x1 - p.x0 > 2.1 && G.cfg.bg !== 'kota' ? .78 : 1.0; if (x > sx(p.x0, p.z) && x < sx(p.x1, p.z) && y > PY(hh, p.z) && y < PY(hh > .9 ? .1 : .42, p.z)) return 'prop'; }
  return null;
}
/* titik tubuh terdekat saat terbang mendatar: garis dari kaki ke kepala */
function titikTerbang(o, x, y) { const s = zScale(o.z), d = o.rig.d < 0 ? -1 : 1, cx = sx(o.x, o.z), gy = PY(0, o.z), ax = cx - 150 * d * s, ay = gy - 180 * s, bx = cx + 105 * d * s, by = gy - 350 * s, u = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); return [lerp(ax, bx, u), lerp(ay, by, u)]; }
function impact(q) {
  const x = q.x1, y = q.y1, w = G.w, R = w.rad, v = G.v; G.hitAny = false;
  Fx.ring(x, y, R + 12, w.col); if (w.sfx === 'air' || w.sfx === 'gelembung') Fx.wet(x, y, 6, w.col); if (w.sfx === 'bantal') { Fx.ledak(x, y, .5); Snd.play('ledak'); Fx.feather(x, y); G.shake = 14; } if (w.sfx === 'sendal' || w.sfx === 'gabus') Fx.star(x, y, 3, w.col);
  const near = (cx, cy, r) => Math.hypot(x - cx, y - cy) < r + R; let hit = false;
  for (const d of G.drops) if (!d.dead && near(d.x, d.y, 46)) { take(d); hit = true; }
  for (const k of G.kiss) if (!k.dead && near(k.x, k.y, 44 * k.s)) { if (k.mon && (k.hp -= w.dmg) > 0) { hit = true; Fx.star(k.x, k.y, 5, '#ffb8cc'); Snd.play('kena'); continue; } k.dead = true; hit = true; addScore(60, k.x, k.y); Fx.wet(k.x, k.y, 12, '#ff9aa5'); Fx.word(pick(['CIPRAT!', 'PLOP!']), k.x, k.y, 46, '#ff7d86', { l: .5 }); Snd.play('kena'); if (k.bib && Math.random() < .55 || k.gift) drop(k.x, k.y); }
  if (hit) { G.hitN++; return; }
  const body = (o, wd = 50, RR = R * .8) => { if (o.rig.name === 'melesat') { const t = titikTerbang(o, x, y); return Math.hypot(x - t[0], y - t[1]) < 48 * zScale(o.z) + RR; } const s = zScale(o.z), cx = sx(o.x, o.z), gy = PY(0, o.z), top = gy + (headLocal(o.rig)[1] - 50) * s; const dx = Math.max(0, Math.abs(x - cx - (headLocal(o.rig)[0] * .5) * s * o.rig.d) - wd * s), dy = y < top ? top - y : y > gy ? y - gy : 0; return Math.hypot(dx, dy) < RR; };
  const L = []; if (v.vis && G.phase === 'main') { const hd = vHead(); const hh = near(hd[0], hd[1], hd[2]); if (hh || body(v)) L.push({ z: v.z - .3, k: 'v', head: hh }); }
  for (const d of G.decoy) if (!d.dead && body(d)) L.push({ z: d.z, k: 'd', d });
  for (const g of G.warga) if (!['dikokop', 'takut', 'marah', 'lega'].includes(g.st) && body(g, 30, 4) && !(v.vis && body(v, 50, 70))) L.push({ z: g.z, k: 'w', g });
  L.sort((a, b) => a.z - b.z); const f = L[0];
  if (f) { const b = blocked(x, y, f.z); if (b && !(w.rad > 50)) { Fx.star(x, y, 4, '#d8c7a4'); Fx.word(b === 'veh' ? 'TENG!' : 'TOK!', x, y - 20, 42, '#cbb894', { l: .45 }); return; } }
  if (!f) { G.combo = 0; const g = G.warga.find(g => body(g, 30, 4) && !blocked(x, y, g.z)); if (g) salahSasaran(g, x, y); return; }
  if (f.k === 'd') { f.d.dead = true; puffAt(f.d); Snd.play('puff'); Fx.word('CUMA BAYANGAN!', x, y - 40, 52, '#b06be0'); G.hitN++; addScore(30, x, y); return; }
  if (f.k === 'w') { salahSasaran(f.g, x, y); if (G.wargaHit > 0) return; G.wargaHit = 1.4; f.g.st = 'marah'; f.g.t = 1.5; face(f.g, G.hero.x - sx(f.g.x, f.g.z)); G.score = Math.max(0, G.score - 200); G.combo = 0; Snd.play('woi'); G.salah = (G.salah || 0) + 1; const tiga = G.salah % 3 === 0; Fx.word(tiga ? 'WARGA NGAMUK! -1 NYAWA' : 'SALAH SASARAN!', x, y - 100, 70, '#ff2b3a', { l: 1.1 }); G.shake = 10; if (tiga) G.hero.hp--; if (G.hero.hp <= 0) lose('Kebanyakan salah tembak warga!'); return; }
  // kena Kokop-nyong Man
  let dmg = w.dmg * (f.head ? (w.head || 1.35) : 1) * (G.spicy > 0 ? 2 : 1); const pre = v.st; v.hp -= dmg; v.poise += dmg; v.rig.damage = 1 - v.hp / v.max; Fx.add({ x, y, l: .18, s: 90 + dmg * 30, k: 'sinar', col: '#ffd98a', vr: 0 }); for (let i = 0; i < 3 + dmg * 2; i++) Fx.add({ x, y, vx: rand(-460, 460), vy: rand(-460, 80), g: 900, l: .35, s: 5, k: 'bara', col: '#ffe08a' }); G.combo++; G.best = Math.max(G.best, G.combo); G.hitN++; G.stop = Math.min(.075, .02 + dmg * .016); G.shake = Math.max(G.shake, 7 + dmg * 3);
  addScore(Math.round((100 * dmg + (pre === 'siap' ? 150 : 0)) * (1 + Math.min(G.combo, 20) * .1) / 10) * 10, x, y - 70); Fx.star(x, y, 7); Snd.play(f.head ? 'kepala' : 'kena');
  Fx.word(f.head ? pick(['JIDAT!', 'KENA JIDAT!', 'PLETAK!']) : pick(['PLAK!', 'BUK!', 'DUAK!', 'PLETAK!', 'BUGH!']), x + rand(-70, 70), y - 50, f.head ? 82 : 66, f.head ? '#ffd23f' : '#ff7a2f');
  if (v.hp <= 0) { win(); return; }
  if (pre === 'monster') { v.monD += dmg; if (v.monD < 3.5) return; Fx.word('JURUS BATAL!', W / 2, 420, 84, '#63d08a'); addScore(300, x, y - 120); }
  if (pre === 'siap' || pre === 'kejar' || pre === 'kokop') { if (v.tgt && pre !== 'kokop' && v.poise >= 1.5) { release(v.tgt, true); v.tgt = null; Fx.word('SELAMAT!', sx(v.x, v.z), PY(0, v.z) - 470 * zScale(v.z), 58, '#63d08a'); } }
  v.rig.play('kena'); v.rig.at = 0; v.v0 = v.dir; if (v.poise >= 3.4) vGo('kena', .3); else if (pre === 'siap' && v.tgt) { v.keep = v.left; vGo('sentak', .16); } else vGo('kena', .42);
}
function addScore(n, x, y) { G.score += n; G.words.push({ s: '+' + n, x, y, l: .8 }); }
function drop(x, y) { const h = G.hero.hp < NYAWA; G.drops.push({ k: pick(h ? ['kopi', 'masker', 'sambal', 'hati', 'hati'] : ['kopi', 'masker', 'sambal']), x: clamp(x, 200, W - 200), y, vy: -260, l: 7.5, t: 0, fl: rand(560, 680) }); }
function take(d) { d.dead = true; Snd.play('ambil'); Fx.star(d.x, d.y, 12, '#fff0a0'); const n = { kopi: ['KOPI! WAKTU MELAMBAT', '#c58a52'], masker: ['MASKER ANTI-KOKOP!', '#6cc4ea'], sambal: ['SAMBAL! PEDAS 2X', '#ff5436'], hati: ['+1 NYAWA', '#ff6b81'] }[d.k]; Fx.word(n[0], W / 2, 330, 72, n[1], { l: 1.3, r: -.03 }); if (d.k === 'kopi') G.slow = 5; if (d.k === 'masker') G.shield = 1; if (d.k === 'sambal') G.spicy = 8; if (d.k === 'hati') G.hero.hp = Math.min(NYAWA, G.hero.hp + 1); }
function drawDrop(c, k, s = 1) { c.save(); c.scale(s, s);
  if (k === 'kopi') { rr(c, -20, -22, 40, 46, 6); fs(c, '#fdf6e8', 4); c.fillStyle = '#9b5f35'; c.fillRect(-18, -6, 36, 17); rr(c, -24, -31, 48, 11, 4); fs(c, '#6b4226', 4); text(c, 'KOPI', 0, 3, 14, { col: '#fff', w: 800 }); }
  else if (k === 'masker') { c.beginPath(); c.moveTo(-28, -14); c.quadraticCurveTo(0, -24, 28, -14); c.lineTo(26, 12); c.quadraticCurveTo(0, 30, -26, 12); c.closePath(); fs(c, '#8fd0ee', 4); for (const y of [-6, 3, 11]) { c.beginPath(); c.moveTo(-22, y); c.quadraticCurveTo(0, y + 6, 22, y); c.lineWidth = 2.4; c.strokeStyle = '#4b93b6'; c.stroke(); } c.beginPath(); c.arc(-30, -2, 11, 1.4, 4.8); c.moveTo(34, -12); c.arc(30, -2, 11, -1.6, 1.7); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  else if (k === 'sambal') { rr(c, -15, -18, 30, 46, 7); fs(c, '#e2342a', 4); c.beginPath(); c.moveTo(-7, -18); c.lineTo(-4, -36); c.lineTo(4, -36); c.lineTo(7, -18); fs(c, '#3f9a4e', 4); ell(c, 0, 6, 11, 11, '#ffe08a', 2.4); c.beginPath(); c.moveTo(-6, 8); c.quadraticCurveTo(2, 10, 6, -1); c.lineWidth = 5; c.strokeStyle = '#c9211b'; c.stroke(); }
  else heart(c, 0, 0, 30, true); c.restore(); }
const LOVE = ['#ee3f4f', '#ff6fa8', '#ff3f8a', '#ff9ac4'];
function heart(c, x, y, s, on, col = '#ee3f4f') { c.save(); c.translate(x, y); c.scale(s / 30, s / 30); c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-42, -4, -24, -34, 0, -14); c.bezierCurveTo(24, -34, 42, -4, 0, 24); fs(c, on ? col : '#4a4148', 5); if (on) ell(c, -11, -11, 6, 4, '#ffc3c6', 0, -.6); c.restore(); }

/* ---------- pembaruan tiap frame ---------- */
function updateGame(rdt) {
  const g = G, h = g.hero, v = g.v; g.pt += rdt; if (g.stop > 0) { g.stop -= rdt; Fx.update(rdt * .3); return; }
  let dt = rdt; const ts = g.phase === 'menang' && g.pt < 1.3 ? .35 : 1; dt *= ts; const ws = g.slow > 0 ? .45 : 1, wd = dt * ws; g.t += dt;
  g.slow = Math.max(0, g.slow - dt); g.spicy = Math.max(0, g.spicy - dt); g.wargaHit = Math.max(0, g.wargaHit - dt); g.splat = Math.max(0, g.splat - dt * .7); g.merah = Math.max(0, (g.merah || 0) - dt * 1.5); for (const w of g.warga) w.merah = Math.max(0, (w.merah || 0) - dt * 1.3); g.shake = damp(g.shake, 0, 9, dt); Fx.update(dt); g.words.forEach(q => { q.l -= dt; q.y -= 60 * dt; }); g.words = g.words.filter(q => q.l > 0);
  if (g.phase === 'intro' && g.pt > 2.6) { g.phase = 'main'; g.pt = 0; }
  // hero
  const mv = g.phase === 'main' ? (In.right ? 1 : 0) - (In.left ? 1 : 0) : 0; h.cd = Math.max(0, h.cd - dt); h.inv = Math.max(0, h.inv - dt); h.fire = damp(h.fire, 0, 16, dt); h.nyala = damp(h.nyala || 0, 0, 9, dt);
  if (h.roll > 0) { h.roll -= dt; h.vx = h.rd * 1080; if (h.roll <= 0) h.rig.play('siaga'); } else { h.vx = damp(h.vx, mv * 560, 13, dt); if (In.roll && g.phase === 'main') { h.roll = .44; h.rd = mv || (In.x < h.x ? -1 : 1); h.inv = Math.max(h.inv, .5); h.rig.play('guling'); Snd.play('guling'); } else if (h.rig.name === 'sakit' && h.rig.at > .35 || h.rig.name === 'guling') h.rig.play('siaga'); if (h.rig.name !== 'sakit') h.rig.play(Math.abs(h.vx) > 90 ? 'walk' : 'siaga'); }
  In.roll = false; h.x = clamp(h.x + h.vx * dt, 190, W - 190);
  if (h.rel > 0) { h.rel -= dt; if (h.rel <= 0) { h.ammo = g.w.mag; Snd.play('siap'); } }
  { const ax = In.x - h.x, ay = In.y - (HERO_Y - 292 * HERO_S), d = Math.hypot(ax, ay) || 1; h.aim = { ux: ax / d, uy: ay / d }; h.rig.update(dt, h.vx * (h.rig.d > 0 ? 1 : 1), ax < 0 ? -1 : 1); }
  g.cam = damp(g.cam, (h.x - W / 2) / 770 * .3 + (In.x - W / 2) / 960 * .06, 7, dt);
  if ((In.fire || In.tap) && !In.ui) shoot(); if (In.reload) { reload(); In.reload = false; }
  for (const q of g.shots) { q.t += dt; if (q.t >= q.d) { q.dead = true; impact(q); if (g.phase === 'menang') break; } } g.shots = g.shots.filter(q => !q.dead);
  for (const w of g.warga) updWarga(w, wd); updV(v, wd);
  for (const d of g.decoy) { d.t -= wd; d.rig.update(wd, 0, d.dir); if (d.t < 1.4) d.rig.play('monyong'); if (d.t <= 0 && !d.dead) { d.dead = true; puffAt(d); } } g.decoy = g.decoy.filter(d => !d.dead);
  // bibir terbang
  for (const k of g.kiss) { k.t += wd; const u = k.t / k.d;
    if (k.bib && k.t < k.hv) { k.x = k.x0 + S(k.t * 1.7 + k.sd) * 170; k.y = k.y0 + S(k.t * 2.9 + k.sd) * 60; k.s = .62 + S(k.t * 6) * .04; if (k.t + wd >= k.hv) { k.x1 = k.x; k.y1 = k.y; k.tx = h.x; Snd.play('sun'); } }
    else { const a = k.bib ? clamp((k.t - k.hv) / 1.15) : clamp(u), X0 = k.bib ? k.x1 : k.x0, Y0 = k.bib ? k.y1 : k.y0, e = a * a * .6 + a * .4; k.x = lerp(X0, k.tx, e) + S(k.t * 5 + k.sd) * 16 * (1 - a); k.y = lerp(Y0, 900, e) - S(a * Math.PI) * (k.rain ? 0 : 130); k.s = k.mon ? lerp(1, MONL / 104, a * a) : lerp(k.bib ? .62 : .36, 1.7, a * a); if (a >= 1) { k.dead = true; if (k.mon) { g.shake = Math.max(g.shake, 20); Fx.wet(k.x, 940, 24, '#ff9ab5'); Snd.play('chup'); } if (Math.abs(h.x - k.x) < (k.lebar || 125) && h.inv <= 0) { g.splat = 1; Snd.play('chup'); hurtHero(k.mon ? 'DIKOKOP MONSTER!' : 'MUACHH!'); } else Fx.wet(k.x, 960, 9, '#ff9aa5'); } } }
  g.kiss = g.kiss.filter(k => !k.dead);
  for (const d of g.drops) { d.t += dt; d.l -= dt; d.vy = Math.min(d.vy + 700 * dt, 230); if (d.y < d.fl || d.vy < 0) d.y += d.vy * dt; if (d.l <= 0) d.dead = true; } g.drops = g.drops.filter(d => !d.dead);
  if (g.phase !== 'main') return;
  if (g.loseT) { g.loseT -= dt; if (g.loseT <= 0) { lose('Warga keburu resah: ' + KOKOP_MAKS + ' kali kokop!'); return; } }
  g.tipT += dt;
  g.bibT -= wd; if (g.bibT <= 0 && g.kiss.length < 5) { g.bibT = rand(9, 13) - g.li; g.kiss.push({ bib: 1, x0: rand(480, 1440), y0: rand(260, 420), x: W / 2, y: -50, t: 0, hv: rand(3.6, 5), sd: rand(9), s: .6, d: 9 }); Snd.play('kepak'); }
  if (g.cfg.jurus.includes('kendaraan')) { if (g.veh) { g.veh.x += g.veh.v * wd; if (Math.abs(g.veh.x) > 8) g.veh = null; } else if ((g.vehT -= wd) < 0) { const d = Math.random() < .5 ? 1 : -1; g.vehT = rand(9, 14); g.veh = { x: -7.6 * d, z: 4.62, v: 4.1 * d, d, col: pick(['#2c8fb8', '#3b9a5f', '#c9503a']) }; Snd.play('klakson'); Fx.word('TIN! TIN!', d > 0 ? 260 : W - 260, 470, 64, '#ffd23f'); } }
  if (g.cfg.jurus.includes('asap')) { if (Math.random() < wd * 1.5 && g.steam.length < 9) g.steam.push({ x: rand(200, 1700), y: rand(640, 780), t: 0, s: rand(60, 110) }); g.steam.forEach(s => { s.t += wd; s.y -= 40 * wd; }); g.steam = g.steam.filter(s => s.t < 5); }
}
function updWarga(w, dt) {
  w.t -= dt; let sp = 0, r = w.rig;
  switch (w.st) {
    case 'diam': r.play(w.anim); if (w.t <= 0) { w.st = 'jalan'; w.tx = rand(-1, 1) * w.lane[1]; w.t = 9; } break;
    case 'jalan': { const d = w.tx - w.x; face(w, d); sp = .95; w.x += Math.sign(d) * sp * dt; r.play('walk'); if (Math.abs(d) < .06 || w.t <= 0) { w.st = 'diam'; w.t = rand(1.5, 5); w.anim = pick(['ngobrol', 'kerja', 'idle']); sp = 0; } break; }
    case 'takut': r.play('takut'); if (G.v.vis) face(w, G.v.x - w.x); break;
    case 'dikokop': r.play('dikokop'); break;
    case 'jijik': r.play('jijik'); if (w.t <= 0) { w.st = 'kabur'; w.tx = w.x < 0 ? -w.lane[1] : w.lane[1]; w.t = 3; } break;
    case 'kabur': { const d = w.tx - w.x; face(w, d); sp = 3.2; w.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt); r.play('run'); if (Math.abs(d) < .08 || w.t <= 0) { w.st = 'diam'; w.t = 2; sp = 0; } break; }
    case 'lega': r.play('lega'); if (w.t <= 0) { w.st = 'diam'; w.t = 1; } break;
    case 'marah': r.play('marah'); if (w.t <= 0) { w.st = 'diam'; w.t = 1; } break;
  }
  r.update(dt, sp * M2U, w.dir);
}
function updV(v, dt) {
  v.t -= dt; v.at = (v.at || 0) + dt; v.dodge -= dt; v.thr -= dt; v.special -= dt; v.mon = (v.mon ?? 11) - dt; const r = v.rig, g = G; let sp = 0;
  if (g.phase === 'main') switch (v.st) {
    case 'gone': if (v.t <= 0) vAppear(); else if (v.ke && Math.random() < dt * 45) { const q = posPindah(v); jejakHitam(q[0], q[1], q[2]); } break;
    case 'gaya': {
      const hd = vHead(), cy = PY(0, v.z) - 200 * zScale(v.z), on = Math.abs(In.x - sx(v.x, v.z)) < 95 * zScale(v.z) + 20 && Math.abs(In.y - cy) < 250 * zScale(v.z); v.aimT = on ? v.aimT + dt : 0;
      if (on && v.aimT > .5 && v.dodge < 0 && Math.random() < .55) { v.dodge = 3.2; Fx.word(pick(['ENAK AJA!', 'GAK KENA!', 'WLEEE!']), hd[0], hd[1] - 90, 48, '#fff2c2'); vHide(.32); break; } else if (on && v.aimT > .5) v.aimT = -.5;
      if (v.t <= 0) {
        if (g.cfg.jurus.includes('hujan') && v.special < 0) { v.special = rand(13, 17); r.play('terbang'); v.rain = 0; vGo('hujan', 3.4); Fx.word('JURUS HUJAN KOKOP!', W / 2, 300, 92, '#ff5a78', { l: 1.5, r: -.04 }); Snd.play('hujan'); break; }
        if (v.mon < 0) { mulaiMonster(v); break; }
        if (v.thr < 0 && Math.random() < .6) { v.thr = g.cfg.lempar * (fury() ? .65 : 1); r.play('lempar'); r.at = 0; v.shot = 0; vGo('lempar', .8); break; }
        const c = g.warga.filter(w => ['diam', 'jalan', 'kabur'].includes(w.st)); if (!c.length) { v.t = .5; break; }
        v.tgt = pick(c); v.tgt.st = 'takut'; v.side = v.x < v.tgt.x ? -1 : 1; vGo('kejar', 5); r.play('melesat'); const s = zScale(v.tgt.z); Fx.word('AWAS!', sx(v.tgt.x, v.tgt.z), PY(0, v.tgt.z) - 460 * s, 56, '#ffd23f'); Snd.play('melesat');
      } break; }
    case 'lempar': if (v.at > .42 && !v.shot) { v.shot = 1; const n = fury() && g.li ? 2 : 1, hd = vHead(); for (let i = 0; i < n; i++) g.kiss.push({ x0: hd[0], y0: hd[1] + 20, x: hd[0], y: hd[1], tx: clamp(g.hero.x + (i ? (Math.random() < .5 ? -1 : 1) * 260 : 0), 190, W - 190), t: -i * .16, d: 1.55 - g.li * .14, sd: rand(9), s: .36 }); Snd.play('sun'); } if (v.t <= 0) { r.play('cool'); vGo('gaya', .35); } break;
    case 'monster': updMonster(v, dt); break;
    case 'hujan': v.rain -= dt; if (v.rain <= 0 && v.t > .5) { v.rain = .34; g.kiss.push({ rain: 1, x0: rand(260, W - 260), y0: -60, x: 0, y: -60, tx: clamp(g.hero.x + rand(-520, 520), 190, W - 190), t: 0, d: 2.0, sd: rand(9), s: .4 }); Snd.play('tetes'); } if (v.t <= 0) vHide(); break;
    case 'kejar': {
      const w = v.tgt; if (!w) { vHide(); break; } const tx = w.x + v.side * .5, dx = tx - v.x, dz = w.z - .02 - v.z; sp = g.cfg.lari * (fury() ? 1.2 : 1); const st = sp * dt, d = Math.hypot(dx, dz * .9);
      if (d < st + .03) { v.x = tx; v.z = w.z - .02; face(v, w.x - v.x); r.play('monyong'); const T = g.cfg.siap * (fury() ? .82 : 1); v.full = T; v.left = T; vGo('siap', T); } else { v.x += dx / d * st; v.z += dz / d * st; if (g.cfg.jurus.includes('zigzag')) v.z = clamp(v.z + S(v.at * 11) * 1.3 * dt, 4.95, 11); face(v, dx || 1); if (Math.random() < dt * 34) { const s = zScale(v.z); jejakHitam(sx(v.x, v.z) - v.dir * 170 * s, PY(0, v.z) - 260 * s, s); } } if (v.t <= 0) vHide(); break; }
    case 'siap': v.left -= dt; if (v.left <= 0 && v.tgt) { const w = v.tgt; w.st = 'dikokop'; r.play('kokop'); vGo('kokop', 1.35); g.resah++; g.combo = 0; g.shake = 18; Snd.play('kokop'); getar([60, 50, 60]); const s = zScale(v.z), X = sx((v.x + w.x) / 2, v.z), Y = PY(0, v.z); Fx.word('CHUUUPPP!', X, Y - 500 * s, 118, '#ff4d6d', { l: 1.3 }); Fx.wet(X, Y - 330 * s, 26); if (g.resah >= KOKOP_MAKS) g.loseT = .9; } break;
    case 'kokop': if (v.tgt) { v.x = damp(v.x, v.tgt.x + v.side * .37, 16, dt); if (Math.random() < dt * 12) Fx.wet(sx(v.tgt.x, v.z), PY(0, v.z) - 340 * zScale(v.z), 2); } if (v.t <= 0) { if (v.tgt) release(v.tgt, false); v.tgt = null; r.play('ejek'); vGo('puas', .8); } break;
    case 'puas': if (v.t <= 0) vHide(); break;
    case 'sentak': if (v.t <= 0) { if (v.tgt) { r.play('monyong'); vGo('siap', 9); v.left = v.keep; } else vHide(); } break;
    case 'kena': v.x -= v.dir * dt * .8; if (v.t <= 0) vHide(); break;
  }
  if (v.vis) r.update(dt, sp * M2U, v.dir);
}

/* ---------- penggambaran ---------- */
function drawGame(c) {
  const g = G, h = g.hero, v = g.v; c.save(); if (g.shake > .4) c.translate(S(g.t * 91) * g.shake * .6, C(g.t * 77) * g.shake * .6);
  drawBg(c, g.sc, g.cam);
  const L = []; for (const p of g.sc.props) L.push([p.z, () => c.drawImage(p.img, p.x - g.cam * F / p.z, p.y)]);
  for (const w of g.warga) { const s = zScale(w.z); const fokus = w.st === 'takut' || w.st === 'dikokop'; L.push([w.z, () => { w.rig.paint(c, sx(w.x, w.z), PY(0, w.z), s, w.merah > 0 ? { merah: Math.min(1, w.merah * 1.6) * .68 } : {}, fokus); }]); }
  for (const d of g.decoy) L.push([d.z, () => { auraHitam(c, sx(d.x, d.z), PY(0, d.z), zScale(d.z), d.rig); c.save(); c.globalAlpha = .9; d.rig.paint(c, sx(d.x, d.z), PY(0, d.z), zScale(d.z), { shadow: false, hand: 'open' }); c.restore(); }]);
  if (v.vis) L.push([v.z, () => { const s = zScale(v.z), X = sx(v.x, v.z), Y = PY(0, v.z); if (g.phase !== 'menang') auraHitam(c, X, Y, s, v.rig);
    if (v.st === 'kejar') { c.save(); for (let i = 1; i < 6; i++) { const y = Y - 60 * s - i * 58 * s; c.globalAlpha = .5; line(c, X - v.dir * (70 + i * 13) * s, y, X - v.dir * (165 + (i * 47 + g.t * 900) % 90) * s, y, 4 * s, '#fff'); } c.restore(); }
    v.rig.paint(c, X, Y, s, { hand: v.st === 'siap' || v.st === 'kokop' ? 'grab' : 'open' }, true); if (g.phase === 'menang') { for (let i = 0; i < 4; i++) { const a = g.t * 4 + i * 1.57; c.save(); c.translate(X - 250 * s * v.rig.d + C(a) * 60 * s, Y - 120 * s + S(a) * 17 * s); c.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5, q = (j % 2 ? 7 : 15) * s; c.lineTo(C(b) * q, S(b) * q); } c.closePath(); fs(c, '#ffd23f', 2.4); c.restore(); } } }]);
  else if (v.ke && v.st === 'gone' && v.t > 0) { const q = posPindah(v); L.push([q[3], () => { const R = 175 * q[2]; for (const k of [1.5, 1, .7]) c.drawImage(kabutHitam(), q[0] - R * k, q[1] - R * k * 1.15, R * 2 * k, R * 2.3 * k); }]); }
  if (g.veh) L.push([g.veh.z, () => { const q = g.veh, k = F / q.z / 100; c.save(); c.translate(sx(q.x, q.z), PY(0, q.z) + S(g.t * 24) * 2); ell(c, 0, 4, 215 * k, 20 * k, 'rgba(24,16,28,.36)'); c.scale(k * q.d, k); angkot(c, q.col, q.d); c.restore(); }]);
  L.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
  if (KUAL < 3) g.sc.ambient(c, g.t, g.cam);
  for (const s of g.steam) { const u = s.t / 5; c.globalAlpha = S(u * Math.PI) * .34; for (let i = 0; i < 4; i++) ell(c, s.x + C(i * 1.6) * s.s * .7, s.y + S(i * 1.6) * s.s * .4 - u * 90, s.s * (.7 + u), s.s * (.55 + u * .7), '#fffaf0'); c.globalAlpha = 1; }
  // tanda bahaya & hitung mundur
  if (v.tgt && (v.st === 'siap' || v.st === 'kejar' || v.st === 'sentak') && g.phase === 'main') { const w = v.tgt, s = zScale(w.z), X = sx((w.x + (v.st === 'kejar' ? w.x : v.x)) / 2, w.z), Y = PY(0, w.z) - 505 * s, R = 34 + 12 * s, u = v.st === 'kejar' ? 1 : clamp((v.st === 'sentak' ? v.keep : v.left) / v.full), hot = u < .4; c.save(); c.translate(X, Math.max(150, Y)); const q = 1 + (hot ? S(g.t * 26) * .1 : S(g.t * 9) * .04); c.scale(q, q); ell(c, 0, 0, R + 8, R + 8, '#fff', 5); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.closePath(); c.fillStyle = hot ? '#e5333f' : '#ffb52e'; c.fill(); text(c, '!', 0, 3, R * 1.5, { x: 1, w: 400, col: '#fff', out: 9 }); c.restore(); }
  gbrMonster(c); for (const k of g.kiss) if (k.t >= 0) { if (k.mon) { gbrZona(c, k.tx, MONL); bibirMonster(c, k.x, k.y, k.s, 1, k.t); continue; } if (!k.bib || k.t > k.hv) { const a = clamp((k.s - .4) / 1.2); c.globalAlpha = .2 + a * .4; ell(c, k.tx, 1015, 125 * (1.25 - a * .25), 26, null, 0); c.beginPath(); c.ellipse(k.tx, 1015, 125, 26, 0, 0, TAU); c.fillStyle = 'rgba(230,50,70,.45)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ff5a6e'; c.stroke(); c.globalAlpha = 1; } c.save(); c.translate(k.x, k.y); c.rotate(S(k.t * 7 + k.sd) * .2); if (k.bib && k.t < k.hv) for (const m of [-1, 1]) { c.save(); c.scale(m, 1); c.rotate(S(g.t * 32) * .45 - .2); c.beginPath(); c.moveTo(16, -8); c.quadraticCurveTo(46, -52, 66, -26); c.quadraticCurveTo(56, -4, 16, -2); fs(c, 'rgba(240,250,255,.86)', 3); c.restore(); } drawLips(c, k.s, S(k.t * 13)); c.restore(); }
  for (const d of g.drops) { if (d.l < 2 && S(d.l * 20) > .3) continue; c.save(); c.translate(d.x, d.y + S(d.t * 4) * 8); const gl = c.createRadialGradient(0, 0, 10, 0, 0, 92); gl.addColorStop(0, 'rgba(255,244,170,.85)'); gl.addColorStop(1, 'rgba(255,244,170,0)'); c.fillStyle = gl; c.fillRect(-92, -92, 184, 184); drawDrop(c, d.k, 1.25 + S(d.t * 5) * .06); c.restore(); }
  for (const q of g.shots) drawShot(c, q);
  Fx.draw(c); for (const q of g.words) { c.globalAlpha = Math.min(1, q.l * 3); text(c, q.s, q.x, q.y, 40, { col: '#fff6c9', out: 9, w: 800 }); c.globalAlpha = 1; }
  // hero dari belakang
  { const a = h.aim || { ux: .5, uy: -.8 }, d = h.rig.d < 0 ? -1 : 1, hx = 42 + a.ux * d * 84, hy = -292 + a.uy * 84; c.save(); if (h.inv > 0 && h.roll <= 0 && S(g.t * 38) > .2) c.globalAlpha = .55; if (g.shield) { c.save(); c.globalAlpha = .3 + S(g.t * 5) * .1; ell(c, h.x, HERO_Y - 210, 150, 250, '#8fd8f7', 6); c.restore(); }
    const ny = h.nyala || 0, gx = h.x - a.ux * 16 * ny, gy = HERO_Y + 12 * ny; h.rig.paint(c, gx, gy, HERO_S, { back: true, roll: h.roll > 0 ? (1 - h.roll / .44) * TAU * (h.rd * d) : 0, aim: h.roll > 0 ? null : { x: hx, y: hy - 14 * ny }, aim2: h.roll > 0 ? null : { x: hx - 22, y: hy + 20 - 14 * ny }, aimAng: Math.atan2(a.uy, a.ux * d) - .1 * ny, weapon: HEROES[g.hi].senjata, fire: h.fire, wk: 1.16, hand: 'fist' }, true); c.restore(); if (ny > .05 && h.roll <= 0) { const m = muzzle(); cahaya(c, h.x + a.ux * 40, HERO_Y - 320 * HERO_S, 200, g.w.col, ny * .26); kilatLaras(c, m[0] + a.ux * 26, m[1] + a.uy * 26 - 10, Math.atan2(a.uy, a.ux), g.w.col, ny, 1.25); } if (g.spicy > 0 && Math.random() < .5) { const m = muzzle(); Fx.add({ x: m[0], y: m[1], vy: -120, vx: rand(-30, 30), l: .3, s: 12, k: 'star', col: '#ff7a2f' }); } }
  c.restore();
  if (g.splat > 0) { c.save(); c.globalAlpha = Math.min(1, g.splat * 1.4) * .85; const q = rng(4); for (let i = 0; i < 6; i++) { c.save(); c.translate(200 + q() * 1520, 180 + q() * 620 + (1 - g.splat) * 130); c.rotate((q() - .5)); drawLips(c, 1.7 + q() * 2); c.restore(); } c.restore(); }
  if (g.slow > 0) { c.fillStyle = 'rgba(120,72,30,.16)'; c.fillRect(0, 0, W, H); } if (h.hp === 1 && g.phase === 'main') { c.fillStyle = `rgba(220,30,40,${.1 + .07 * S(g.t * 6)})`; c.fillRect(0, 0, W, H); }
  c.drawImage(vignette(), 0, 0, W, H); if (g.merah > 0) { c.globalAlpha = Math.min(1, g.merah * 1.5); c.drawImage(tepiMerah(), 0, 0, W, H); c.globalAlpha = 1; }
}
let _tm; function tepiMerah() { if (_tm) return _tm; _tm = mkCanvas(480, 270); const c = _tm.getContext('2d'), g = c.createRadialGradient(240, 135, 110, 240, 135, 285); g.addColorStop(0, 'rgba(255,20,40,0)'); g.addColorStop(.6, 'rgba(255,20,40,.32)'); g.addColorStop(1, 'rgba(225,0,24,.88)'); c.fillStyle = g; c.fillRect(0, 0, 480, 270); return _tm; }
let _vg; function vignette() { if (_vg) return _vg; _vg = mkCanvas(480, 270); const c = _vg.getContext('2d'), g = c.createRadialGradient(240, 130, 120, 240, 135, 300); g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(1, 'rgba(20,10,30,.5)'); c.fillStyle = g; c.fillRect(0, 0, 480, 270); return _vg; }
function drawShot(c, q, w = G.w, ty = HEROES[G.hi].senjata) {
  const u = q.t / q.d, arc = { sendal: 60, bantal: 90, gelembung: 40, galon: 26 }[ty] || 8, x = lerp(q.x0, q.x1, u), y = lerp(q.y0, q.y1, u) - S(u * Math.PI) * arc, s = lerp(1.15, .55, u), a = Math.atan2(q.y1 - q.y0, q.x1 - q.x0); c.save();
  if (ty !== 'gelembung' && ty !== 'bantal') { const b = Math.max(0, u - .4), X = lerp(q.x0, q.x1, b), Y = lerp(q.y0, q.y1, b) - S(b * Math.PI) * arc; c.globalAlpha = .65; line(c, X, Y, x, y, 13 * s, w.col); c.globalAlpha = 1; }
  c.translate(x, y); c.scale(s, s);
  if (ty === 'sendal') { c.rotate(q.r + q.t * 34); drawSandal(c, 1.3); } else if (ty === 'bantal') { c.rotate(q.r + q.t * 12); rr(c, -42, -28, 84, 56, 20); fs(c, '#fff7e6', 5); line(c, -20, -8, 14, -6, 3, '#d9c7a4'); } else if (ty === 'gelembung') { c.globalAlpha = .9; ell(c, 0, 0, 22, 22, 'rgba(196,236,255,.65)', 4); ell(c, -8, -8, 6, 5, '#fff'); } else if (ty === 'karet') { c.rotate(a); ell(c, 0, 0, 26, 8, null, 9); c.lineWidth = 5; c.strokeStyle = w.col; c.stroke(); } else if (ty === 'gabus') { c.rotate(a); rr(c, -18, -11, 36, 22, 6); fs(c, w.col, 4); } else if (ty === 'jitu') { c.rotate(a); rr(c, -30, -5, 60, 10, 5); fs(c, w.col, 3); } else { for (let i = 0; i < (ty === 'galon' ? 7 : 3); i++) ell(c, S(i * 9 + q.r) * (ty === 'galon' ? 44 : 10), C(i * 7 + q.r) * (ty === 'galon' ? 34 : 10), 13 - i, 13 - i, ty === 'termos' ? '#a0623a' : '#8fdcf8', 3); }
  c.restore();
}
const _pt = {};
function portrait(i) { if (_pt[i]) return _pt[i]; const cv = mkCanvas(220, 220), c = cv.getContext('2d'), r = new Rig(HEROES[i].tampil); r.play('pose'); r.t = 1; r.snap(); r.nextBlink = 9; r.blink = 0; const h = headLocal(r); r.draw(c, 110 - h[0] * 1.55, 128 - h[1] * 1.55, 1.55, { shadow: false }); return _pt[i] = cv; }
function faceCircle(c, i, x, y, R) { c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = '#ffd978'; c.fill(); c.clip(); const im = imgReady(i); if (im) { const k = Math.max(2 * R / im.width, 2 * R / im.height); c.drawImage(im, x - im.width * k / 2, y - im.height * k / 2, im.width * k, im.height * k); } else c.drawImage(portrait(i), x - R, y - R, R * 2, R * 2); c.restore(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
const TIPS = ['Arahkan bidikan, lalu klik (tahan untuk menembak terus)', 'Tembak dia SEBELUM lingkaran di atas korban habis!', 'Tombol A / D untuk geser, SPASI untuk berguling menghindar', 'Bibir terbang bisa ditembak dan kadang menjatuhkan bonus', 'Jangan sampai salah tembak warga!'];
const TIPS_T = ['Sentuh sasaran untuk menembak', 'Tembak dia SEBELUM lingkaran di atas korban habis!', 'Pakai tombol panah untuk geser dan GULING untuk menghindar', 'Bibir terbang bisa ditembak dan kadang menjatuhkan bonus', 'Jangan sampai salah tembak warga!'];
function panel(c, x, y, w, h, col = '#fff6dc', r = 14) { c.fillStyle = 'rgba(20,12,20,.35)'; rr(c, x + 6, y + 8, w, h, r); c.fill(); rr(c, x, y, w, h, r); fs(c, col, 5); }
let _hud, _hsig = '';
function drawHUD(c) {
  const g = G, h = g.hero, v = g.v; g.hpv = damp(g.hpv ?? 1, clamp(v.hp / v.max), 7, .016); g.hpl = damp(g.hpl ?? 1, clamp(v.hp / v.max), 2.2, .016);
  const k = c.canvas.width / W, foto = imgReady(g.hi) ? 1 : 0, sig = [k, g.hi, h.hp, g.score, g.resah, h.ammo, h.rel > 0 ? Math.round(h.rel * 24) : 0, Math.round(g.hpv * 320), Math.round(g.hpl * 320), fury(), Pt.touch, PAD.peluru, foto].join();
  if (sig !== _hsig) { _hsig = sig; if (!_hud || _hud.width !== c.canvas.width) _hud = mkCanvas(c.canvas.width, c.canvas.height); const q = _hud.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, _hud.width, _hud.height); q.setTransform(k, 0, 0, k, 0, 0); hudTetap(q); }
  const K = (x, y, w, hh) => c.drawImage(_hud, x * k, y * k, w * k, hh * k, x, y, w, hh); K(0, 0, W, 180); const ay = Pt.touch ? PAD.peluru : H - 104; K(W - 470, ay - 44, 470, 130);
  hudGerak(c);
}
function hudTetap(c) {
  const g = G, h = g.hero, v = g.v;
  // kiri: hero
  const zk = Pt.touch ? 1.18 : 1, zm = (x, f) => { c.save(); c.translate(x * (1 - zk), 0); c.scale(zk, zk); f(); c.restore(); }; // papan info lebih besar di HP
  zm(0, () => { panel(c, 96, 34, 372, 92); faceCircle(c, g.hi, 90, 80, 62); text(c, HEROES[g.hi].nama.toUpperCase(), 172, 60, 33, { al: 'left', w: 800 }); for (let i = 0; i < NYAWA; i++) heart(c, 188 + i * 46, 98, 18, i < h.hp); });
  // tengah: Kokop
  zm(W / 2, () => { const bw = 640, bx = W / 2 - bw / 2; panel(c, bx - 16, 28, bw + 32, 84, '#2a2030'); text(c, 'KOKOP-NYONG MAN', W / 2, 52, 28, { col: fury() ? '#ff8f7a' : '#ffe9b0', w: 800 }); rr(c, bx, 70, bw, 28, 9); c.fillStyle = '#120c14'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffe9c0'; c.fillRect(bx, 70, bw * g.hpl, 28); const gr = c.createLinearGradient(0, 70, 0, 98); gr.addColorStop(0, '#ff8a70'); gr.addColorStop(.5, '#e5333f'); gr.addColorStop(1, '#a31c33'); c.fillStyle = gr; c.fillRect(bx, 70, bw * g.hpv, 28); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx, 73, bw * g.hpv, 6); c.restore(); rr(c, bx, 70, bw, 28, 9); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); });
  // kanan: skor & keresahan
  zm(W, () => { panel(c, W - 440, 34, 404, 92); text(c, 'SKOR', W - 416, 60, 28, { al: 'left', col: '#8a5a2a' }); text(c, String(g.score).padStart(6, '0'), W - 60, 62, 43, { al: 'right', w: 800 }); text(c, 'RESAH', W - 416, 101, 28, { al: 'left', col: '#8a5a2a' }); for (let i = 0; i < KOKOP_MAKS; i++) { c.save(); c.translate(W - 302 + i * 232 / (KOKOP_MAKS - 1), 101); if (i >= g.resah) { c.globalAlpha = .2; } drawLips(c, KOKOP_MAKS > 5 ? .39 : .5); c.restore(); } });
  // peluru
  const mg = g.w.mag, pw = Math.min(19, 330 / mg), aw = mg * pw + 44, ax = W - aw - 36, ay = Pt.touch ? PAD.peluru : H - 104; panel(c, ax, ay, aw, 68); if (h.rel > 0) { rr(c, ax + 18, ay + 38, aw - 36, 16, 6); c.fillStyle = '#c9b98f'; c.fill(); rr(c, ax + 18, ay + 38, (aw - 36) * (1 - h.rel / g.w.rl), 16, 6); c.fillStyle = '#e07a2f'; c.fill(); text(c, 'ISI ULANG', ax + aw / 2, ay + 21, 22, { w: 800 }); } else for (let i = 0; i < mg; i++) { rr(c, ax + 22 + i * pw, ay + 15, pw - 4, 38, 4); fs(c, i < h.ammo ? shade(g.w.col, -.05) : '#d9ceb0', 2.4); }
  text(c, g.w.nama, ax + aw - 4, ay - 20, 26, { al: 'right', col: '#fff', out: 7, w: 800 });
}
function hudGerak(c) {
  const g = G;
  if (g.combo > 2) { const q = 1 + .06 * S(g.t * 16); sfxText(c, `COMBO x${g.combo}`, W - (Pt.touch ? 370 : 250), Pt.touch ? 218 : 182, 56, '#ffb52e', -.05, q); }
  let by = 190; for (const [k, a, n] of [['kopi', g.slow / 5, g.slow], ['sambal', g.spicy / 8, g.spicy], ['masker', g.shield ? 1 : 0, g.shield]]) if (n > 0) { ell(c, 76, by, 42, 42, '#fff6dc', 5); c.beginPath(); c.arc(76, by, 42, -1.57, -1.57 + TAU * a); c.lineWidth = 8; c.strokeStyle = '#e07a2f'; c.stroke(); c.save(); c.translate(76, by); drawDrop(c, k, .85); c.restore(); by += 104; }
  if (g.li === 0 && g.phase === 'main') { const i = Math.floor(g.tipT / 6), T = Pt.touch ? TIPS_T : TIPS; if (i < T.length) { const u = g.tipT % 6, a = Math.min(1, u * 4, (6 - u) * 4), z = Pt.touch ? 38 : 30, w = T[i].length * z / 2 + 90; c.save(); c.globalAlpha = a; const y = Pt.touch ? 156 : 136; panel(c, W / 2 - w / 2, y, w, z + 28, '#fbe39b', 10); text(c, T[i], W / 2, y + 15 + z / 2, z); c.restore(); } }
}
function crosshair(c) { const g = G, h = g.hero; c.save(); c.translate(In.x, In.y); const R = Math.max(24, g.w.rad) + h.fire * 12; c.rotate(h.rel > 0 ? g.t * 6 : 0); for (const [lw, col] of [[10, INK], [5, g.spicy > 0 ? '#ff5436' : '#fff']]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.moveTo(C(a + .35) * R, S(a + .35) * R); c.arc(0, 0, R, a + .35, a + 1.22); c.moveTo(C(a) * R * .62, S(a) * R * .62); c.lineTo(C(a) * (R + 13), S(a) * (R + 13)); } c.stroke(); } ell(c, 0, 0, 5, 5, '#ff3d3d', 3); c.restore(); }
