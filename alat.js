'use strict';
/* ============================================================
   ALAT TEMPUR, LEDAKAN, BAYANGAN, dan rintangan tambahan (mode balapan)
   peluang = seberapa sering keluar dari kotak ?, dmg = kerusakan ke mobil musuh
   ============================================================ */
const ALAT = {
  rudal: { nama: 'RUDAL SENDAL', tombol: 'RUDAL', peluang: 5, dmg: 13, col: '#ff7a2f' },
  tiga: { nama: 'RUDAL TIGA', tombol: 'RUDAL 3', peluang: 3, dmg: 7, col: '#ff4d3d' },
  oli: { nama: 'BOM OLI', tombol: 'BOM OLI', peluang: 5, dmg: 5, col: '#8a6ad0' },
  bom: { nama: 'BOM SAMBAL', tombol: 'SAMBAL', peluang: 4, dmg: 13, col: '#e5342a' },
  bakso: { nama: 'MESIN BAKSO', tombol: 'BAKSO', peluang: 3, dmg: .75, col: '#c98a55' },
  petir: { nama: 'PETIR KUTUKAN', tombol: 'PETIR', peluang: 2, dmg: 11, col: '#ffe14d' },
  raksasa: { nama: 'RUDAL RAKSASA', tombol: 'RAKSASA', peluang: 2, dmg: 26, col: '#ff3b2e' }
};

/* ---------- cahaya & ledakan ---------- */
const _cy = {};
function cahaya(c, x, y, r, col, a = 1) { // sinar lembut yang menambah terang
  let g = _cy[col]; if (!g) { g = _cy[col] = mkCanvas(96, 96); const q = g.getContext('2d'), s = q.createRadialGradient(48, 48, 2, 48, 48, 48); s.addColorStop(0, alpha(col, 1)); s.addColorStop(.35, alpha(col, .45)); s.addColorStop(1, alpha(col, 0)); q.fillStyle = s; q.fillRect(0, 0, 96, 96); }
  const o = c.globalCompositeOperation, b = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = b * clamp(a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = b;
}
const warnaApi = u => u > .82 ? '#fff6c8' : u > .64 ? '#ffd23f' : u > .46 ? '#ff8a2f' : u > .3 ? '#d8442a' : '#51454f';
Fx.ledak = function (x, y, s = 1) {
  const n = KUAL > 2 ? .6 : 1; this.add({ x, y, l: .5, s: 330 * s, k: 'sinar', col: '#ffb347', vr: 0 }); this.add({ x, y, l: .26, s: 175 * s, k: 'pecah', col: '#ffd23f', r: rand(TAU), vr: 0 }); this.ring(x, y, 150 * s, '#fff1c0');
  for (let i = 0; i < 15 * n; i++) { const a = rand(TAU), v = rand(40, 330) * s; this.add({ x: x + C(a) * 16 * s, y: y + S(a) * 16 * s, vx: C(a) * v, vy: S(a) * v - 90 * s, l: rand(.45, 1.0), s: rand(26, 58) * s, k: 'api', dr: 4.5 }); }
  for (let i = 0; i < 12 * n; i++) { const a = rand(TAU), v = rand(300, 820) * s; this.add({ x, y, vx: C(a) * v, vy: S(a) * v - 160, g: 900, l: rand(.35, .75), s: rand(4, 8) * Math.sqrt(s), k: 'bara', col: pick(['#fff1a8', '#ffb52e', '#ff6a2f']) }); }
  for (let i = 0; i < 8 * n; i++) this.add({ x, y, vx: rand(-460, 460) * s, vy: rand(-720, -180) * s, g: 1500, l: rand(.6, 1), s: rand(9, 20) * s, k: 'puing', col: pick(['#4a4d56', '#8b939b', '#7b2fa0', '#c9ced4']), vr: rand(-14, 14) });
  for (let i = 0; i < 6 * n; i++) this.add({ x: x + rand(-50, 50) * s, y: y - 20 * s, vx: rand(-50, 50) * s, vy: rand(-190, -80) * s, l: rand(.9, 1.5), s: rand(28, 52) * s, k: 'puff', col: pick(['#4a4452', '#5d5764']), dr: .8 });
};
/* jenis partikel tambahan, dipanggil dari Fx.draw */
function gbrPartikel(c, q, u) {
  if (q.k === 'sinar') { cahaya(c, 0, 0, q.s * (1.15 - u * .3), q.col, u * 1.2); return true; }
  if (q.k === 'pecah') { const z = q.s * (.35 + (1 - u) * .85); for (const [k, col] of [[1.12, INK], [1, '#ff6a2f'], [.74, q.col], [.42, '#fffbe6']]) { c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = z * k * (i % 2 ? .58 : 1 + .16 * S(i * 5.3)); c.lineTo(C(a) * r, S(a) * r); } c.closePath(); c.fillStyle = col; c.fill(); } return true; }
  if (q.k === 'bara') { c.rotate(-q.r + Math.atan2(q.vy, q.vx)); line(c, -q.s * 5 * u, 0, 0, 0, q.s, q.col); return true; }
  if (q.k === 'puing') { poly(c, [[-q.s, -q.s * .5], [q.s * .7, -q.s * .7], [q.s, q.s * .4], [-q.s * .4, q.s * .7]], q.col, 3); return true; }
  return false;
}

/* ---------- bayangan jatuh: siluet benda dimiringkan di atas tanah ---------- */
const SURYA = [{ m: .85, t: .3, a: .3 }, { m: 1.35, t: .24, a: .3 }, { m: .55, t: .26, a: .34 }];
function siluet(s) { if (s.sh) return s.sh; const k = .24, cv = s.sh = mkCanvas(s.cv.width * k, s.cv.height * k), c = cv.getContext('2d'); c.drawImage(s.cv, 0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1a1030'; c.fillRect(0, 0, cv.width, cv.height); return cv; }
function gbrBayang(c, s, x, y, k, flip = 1, kuat = 1) { if (k < (KUAL > 2 ? 16 : 9)) return; const q = k / 100, L = SURYA[R.li]; c.save(); c.globalAlpha *= L.a * kuat; c.translate(x, y); c.transform(flip, 0, L.m, L.t, 0, 0); c.drawImage(siluet(s), -s.w / 2 * q, -(s.h - s.mb) * q, s.w * q, s.h * q); c.restore(); }
/* pencahayaan seluruh layar: matahari, senja, malam */
const _oc = []; function gbrSuasana(c, li) {
  let g = _oc[li]; if (!g) { g = _oc[li] = mkCanvas(480, 270); const q = g.getContext('2d'), P = [[400, -10, 380, 'rgba(255,240,180,.42)', 'rgba(255,240,180,0)'], [140, 100, 420, 'rgba(255,190,90,.4)', 'rgba(255,120,60,.05)'], [300, 20, 400, 'rgba(150,130,255,.14)', 'rgba(20,10,60,.2)']][li], s = q.createRadialGradient(P[0], P[1], 8, P[0], P[1], P[2]); s.addColorStop(0, P[3]); s.addColorStop(1, P[4]); q.fillStyle = s; q.fillRect(0, 0, 480, 270); const b = q.createLinearGradient(0, 150, 0, 270); b.addColorStop(0, 'rgba(24,10,40,0)'); b.addColorStop(1, 'rgba(24,10,40,.26)'); q.fillStyle = b; q.fillRect(0, 150, 480, 120); } c.drawImage(g, 0, 0, W, H);
}
/* lampu kendaraan & lampu jalan di level malam */
function gbrLampu(c, e, x, y, k) { const d = e.J.vz < 0, m = e.J.w * .74; if (!e.J.vz || k < 7) return; const t = (e.k.includes('motor') ? .92 : e.k === 'truk' || e.k === 'bus' ? .6 : .74) * 1.08, S2 = e.k.includes('motor') || e.k === 'sepeda' ? [0] : [-m, m]; for (const a of S2) cahaya(c, x + a * k, y - t * k, k * (d ? 1.25 : .62), d ? '#fff0b0' : '#ff3a30', d ? .95 : .8); }

/* ---------- gambar alat (kotak 100x100, tengah 0,0) ---------- */
function gbrRudal(c, k = 1) { c.save(); c.scale(k, k); for (const m of [-1, 1]) poly(c, [[-34, m * 9], [-50, m * 25], [-14, m * 12]], '#2f6fb5', 3.4); rr(c, -38, -13, 60, 26, 9); fs(c, '#f4f0e4', 4); c.beginPath(); c.moveTo(20, -13); c.quadraticCurveTo(48, -8, 52, 0); c.quadraticCurveTo(48, 8, 20, 13); c.closePath(); fs(c, '#e5342a', 4); c.save(); c.translate(-8, 0); c.scale(.52, .52); drawSandal(c, 1); c.restore(); c.restore(); }
function ikonAlat(c, n, k = 1) {
  c.save(); c.scale(k, k); if (n === 'rudal') { c.rotate(-.7); gbrRudal(c, .86); }
  else if (n === 'tiga') { c.rotate(-.7); for (const y of [-25, 0, 25]) { c.save(); c.translate(-Math.abs(y) * .35, y); gbrRudal(c, .56); c.restore(); } }
  else if (n === 'oli') { rr(c, -26, -30, 52, 62, 8); fs(c, '#3a3444', 4); c.fillStyle = '#f2b632'; c.fillRect(-24, -12, 48, 24); text(c, 'OLI', 0, 1, 22, { w: 800 }); rr(c, -10, -42, 20, 14, 4); fs(c, '#8b939b', 4); c.beginPath(); c.moveTo(18, 28); c.quadraticCurveTo(38, 26, 34, 40); c.quadraticCurveTo(12, 50, -6, 38); c.closePath(); fs(c, '#17121f', 3); }
  else if (n === 'bom') { ell(c, 0, 6, 32, 32, '#e5342a', 4.4); ell(c, -11, -6, 9, 7, 'rgba(255,255,255,.6)'); rr(c, -9, -34, 18, 13, 3); fs(c, '#3f9a4e', 4); c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(8, -50, 22, -42); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); ell(c, 24, -42, 8, 8, '#ffd23f', 3); text(c, 'PEDAS', 0, 10, 16, { w: 800, col: '#fff', out: 4 }); }
  else if (n === 'bakso') { rr(c, -34, -4, 46, 28, 8); fs(c, '#4a4d56', 4); for (const y of [2, 10, 18]) { rr(c, 8, y - 4, 34, 8, 3); fs(c, '#8b939b', 3); } for (const [x, y] of [[-26, -14], [-8, -16], [10, -13], [-17, -28], [1, -29]]) { ell(c, x, y, 11, 11, '#a9755a', 3.4); ell(c, x - 3, y - 4, 3.4, 2.6, '#e0b79c'); } }
  else if (n === 'raksasa') { cahaya(c, 0, 0, 62, '#ff9a3f', .8); c.rotate(-.7); gbrRudal(c, 1.08); } else if (n === 'petir') poly(c, [[8, -46], [-28, 6], [-4, 6], [-12, 46], [28, -10], [4, -10]], '#ffe14d', 5);
  c.restore();
}

/* ---------- alat dari kotak ?: disimpan dulu (paling banyak tiga), lalu ditembakkan sendiri: tombol E di komputer, tombol besar di HP ---------- */
const _und = Object.entries(ALAT).flatMap(([n, a]) => Array(a.peluang).fill(n));
function beriPeti(p) {
  const r = R, langsung = Math.random() < (r.hp < 3 ? .5 : .24); Snd.play('ambil'); Fx.star(p[0], p[1], 14, '#fff0a0'); for (let i = 0; i < 9; i++) Fx.add({ x: p[0], y: p[1], vx: rand(-420, 420), vy: rand(-560, -120), g: 1300, l: .7, s: rand(9, 17), k: 'puing', col: pick(['#ffe27a', '#f0922e']), vr: rand(-12, 12) });
  if (!langsung) { let n; do { n = pick(_und); } while (n === r.alatN && Math.random() < .7); r.alatN = n; Fx.word(ALAT[n].nama + '!', W / 2, 330, 74, ALAT[n].col, { l: 1.1, r: -.03 }); Snd.play('kunci'); if (r.alat.length < 3) { r.alat.push(n); r.alatB = r.t; getar(40); } else if (Pt.touch) pakaiAlat(n); else { r.alat.shift(); r.alat.push(n); r.alatB = r.t; } return; }
  const n = pick(r.hp < NYAWA_B ? ['hati', 'hati', 'masker', 'sambal', 'turbo'] : ['masker', 'sambal', 'turbo']), m = { hati: ['+1 NYAWA', '#ff6b81'], masker: ['MASKER ANTI-KOKOP!', '#6cc4ea'], sambal: ['SAMBAL! PEDAS 2X', '#ff5436'], turbo: ['TURBO!', '#ffb52e'] }[n]; Fx.word(m[0], W / 2, 330, 74, m[1], { l: 1.2, r: -.03 }); if (n === 'hati') r.hp++; if (n === 'masker') r.tameng = 1; if (n === 'sambal') r.pedas = 8; if (n === 'turbo') { r.turbo = 1.9; Snd.play('turbo'); }
}
function pakaiAlat(n) {
  const r = R; r.fire = r.nyala = 1; const z = r.pos + 1.2, kirim = o => r.P.push({ t: 0, x: r.x, x0: r.x, z, y: 1.3, n, ...o });
  const nz = dekatN({ k: 1 }); if (n === 'rudal') { kirim({ k: 'rudal', s: 1.25, nz }); Snd.play('rudal'); } else if (n === 'tiga') { for (let i = 0; i < 3; i++) kirim({ k: 'rudal', s: .85, nz: nz && i !== 1, geser: (i - 1) * 2.6, tunda: i * .16 }); Snd.play('rudal'); }
  else if (n === 'oli' || n === 'bom') { kirim({ k: 'lempar', d: .75 }); Snd.play('lempar'); } else if (n === 'raksasa') { if (r.film) r.alat.unshift(n); else sinemaRudal(); } else if (n === 'bakso') { r.bakso = Math.max(0, r.bakso) + 4.5; r.bkT = 0; }
  else { r.kilat = 1; const p = pj(r.k.x, r.k.gap, 1.6); r.petir = .55; Snd.play('petir'); kenaMusuh(ALAT.petir.dmg, p, 'JEGERRR!'); r.k.oli = Math.max(r.k.oli || 0, 1.7); ledakB(r.k.x, r.k.gap, 1.4, 1.1); }
}
/* musuh terkena alat berat atau ledakan */
function kenaMusuh(d, p, kata) {
  const r = R, k = r.k; if (r.phase !== 'main') return; if (r.pedas > 0) d *= 1.5; k.hp -= d; k.goyang = 1.6; k.rig.damage = clamp(1 - k.hp / k.max); r.combo++; r.best = Math.max(r.best, r.combo); tambahSkor(Math.round(d * 7) * 10, p[0], p[1] - 80); r.shake = Math.max(r.shake, 16); getar(50); if (kata) Fx.word(kata, p[0], p[1] - 110, 92, '#ffb52e', { l: .8 }); if (k.hp <= 0) menangB();
}
/* drum minyak meledak; mobil musuh di dekatnya ikut kena */
function ledakDrum(e) { const r = R, rel = e.z - r.pos, p = pj(e.x, rel, .7); e.kena = e.mati = 1; ledakB(e.x, rel, .7, 1.5); Snd.play('ledak'); r.shake = Math.max(r.shake, 14); tambahSkor(100, p[0], p[1] - 60); if (Math.abs(rel - r.k.gap) < 11) kenaMusuh(9, pj(r.k.x, r.k.gap, 1.4), 'KENA LEDAKAN!'); for (const q of r.E) if (q !== e && !q.kena && !q.J.bonus && !q.J.datar && !q.J.hidup && Math.abs(q.z - e.z) < 7 && Math.abs(q.x - e.x) < 3.4) { if (q.k === 'drum') ledakDrum(q); else { q.kena = 1; q.vy = 7; q.vx = (q.x < e.x ? -1 : 1) * 7; q.putar = 1; } } }
function updAlat(dt) {
  const r = R, k = r.k; r.kilat = Math.max(0, (r.kilat || 0) - dt * 3); r.petir = Math.max(0, (r.petir || 0) - dt);
  if (r.alat.length && r.phase === 'main' && In.alat) { r.alatT = r.t; pakaiAlat(r.alat.shift()); } In.alat = false;
  if (r.bakso > 0 && r.phase === 'main') { r.bakso -= dt; r.bkT -= dt; if (r.bkT <= 0) { r.bkT = .12; const m = pj(r.x, .4, 1.6 + r.y); r.shots.push({ t: 0, d: .2, x0: m[0] + rand(-24, 24), y0: m[1], x1: 0, y1: 0, r: 0, tg: dekatN({ k: 1 }) ? { nz: 1 } : { k: 1 }, bola: 1, dmg: ALAT.bakso.dmg }); arahkan(r.shots[r.shots.length - 1]); Snd.play('bakso'); r.fire = r.nyala = 1; r.shake = Math.max(r.shake, 4); } }
  for (const q of r.P) {
    q.t += dt; const kz = r.pos + k.gap; if (q.tunda > 0) { q.tunda -= dt; q.z = r.pos + 1.2; q.x = q.x0 = r.x; if (q.tunda <= 0) Snd.play('rudal'); continue; }
    if (q.k === 'rudal') { const N = q.nz && r.nz && r.nz.st === 'mobil' ? r.nz : null, tx = N ? N.x : k.x, tz = N ? N.z : kz; q.v = Math.min(r.v + 62, (q.v || r.v + 6) + 95 * dt); q.z += q.v * dt; const u = clamp((q.z - r.pos) / Math.max(4, tz - r.pos)); q.x = lerp(q.x0, tx, smooth(u)) + S(u * Math.PI) * (q.geser || 0); q.y = 1.3 + S(u * Math.PI) * 1.5; const p = pj(q.x, q.z - r.pos, q.y); for (let i = 0; i < 2; i++) if (Kota.on) asapB(q.x + rand(-.06, .06), q.z - r.pos - 1.1 * q.s - i * .5, q.y, i ? { sel: 'kepul', c: [.86, .83, .83], a: .55, l: rand(.6, 1.1), s0: .16 * q.s, s1: .75 * q.s } : { sel: 'kepul', warna: apiB, add: .3, l: rand(.2, .4), s0: .2 * q.s, s1: .4 * q.s, vr: rand(-3, 3) }, .4); else Fx.add({ x: p[0] + rand(-5, 5), y: p[1] + 8, vx: rand(-20, 20), vy: rand(10, 60), l: rand(.25, .5), s: p[2] * .17 * q.s, k: 'api' }); if (N && q.z >= tz - .6) { q.mati = 1; ledakB(N.x, tz - r.pos - 1.4, 1, 1.15 * q.s); Snd.play('ledak'); r.kilat = .35 * q.s; r.shake = Math.max(r.shake, 14); const h = pj(N.x, tz - r.pos, 3.4); kenaNazrul(ALAT[q.n].dmg); Fx.word('DUAR!', h[0], h[1], 92, '#ffb52e', { l: .8 }); } else if (!N && q.z >= kz - .6) { q.mati = 1; const h = pj(k.x, k.gap, 1.2); ledakB(k.x, k.gap - 1.6, 1, 1.15 * q.s); Snd.play('ledak'); r.kilat = .35 * q.s; kenaMusuh(ALAT[q.n].dmg, h, q.s > 1 ? 'DUAAARR!' : 'DUAR!'); } }
    else { const u = clamp(q.t / q.d); q.z = lerp(r.pos + 1.2, kz + (q.n === 'oli' ? 1.5 : 0), u); q.x = lerp(q.x0, k.x, u); q.y = lerp(1.3, .4, u) + S(u * Math.PI) * 3.4; if (u >= 1) { q.mati = 1; const h = pj(k.x, k.gap, .8); if (q.n === 'oli') { munculkan('bekasoli', k.x, kz + 1.5); k.oli = 3.4; k.st = 'jalan'; k.L = []; k.t = Math.max(k.t, 3.8); Fx.wet(h[0], h[1], 26, '#2a2036'); Snd.play('oli'); Snd.play('rem'); kenaMusuh(ALAT.oli.dmg, h, 'KEPLESET!'); } else { ledakB(k.x, k.gap - .8, .9, 1.7); Snd.play('ledak'); r.kilat = .5; k.api = 4; kenaMusuh(ALAT.bom.dmg, h, 'HUHAAAH!'); } } }
  } r.P = r.P.filter(q => !q.mati);
  if (k.api > 0 && r.phase === 'main') { k.api -= dt; k.hp -= dt * 1.4; const p = pj(k.x + rand(-.9, .9), k.gap, 1.2); if (Kota.on) { asapB(k.x + rand(-.9, .9), k.gap + rand(-1.6, 1.6), rand(.9, 1.3), { sel: 'kepul', warna: apiB, add: .3, vy: rand(1, 2.6), l: rand(.35, .7), s0: rand(.2, .4), s1: rand(.4, .7), vr: rand(-2, 2) }, .85); } else Fx.add({ x: p[0], y: p[1], vx: rand(-20, 20), vy: rand(-170, -80), l: rand(.3, .6), s: p[2] * rand(.18, .34), k: 'api' }); if (k.hp <= 0) menangB(); }
  // ban menciut saat belok tajam
  if (r.phase === 'main' && r.y <= 0 && Math.abs(r.vx) > 6.5) { r.ciut = (r.ciut || 0) - dt; if (r.ciut <= 0) { r.ciut = .55; Snd.play('ciut'); } if (Kota.on) { for (const m of [-.84, .84]) asapB(r.x + m, -.9, .1, { sel: 'asap', c: [.9, .88, .86], a: .5, l: rand(.4, .8), s0: .2, s1: .85, vy: .5 }, .25); } else if (KUAL < 3 || Math.random() < .4) { const p = pj(r.x, -.2); Fx.add({ x: p[0] - Math.sign(r.vx) * 110 + rand(-20, 20), y: p[1], vx: -r.vx * 12, vy: rand(-60, -20), l: .4, s: rand(14, 26), k: 'puff', col: '#e6e0d8' }); } }
}
function gbrAlat(c) {
  const r = R; for (const q of r.P) { if (q.tunda > 0) continue; const p = pj(q.x, q.z - r.pos, q.y), g = pj(q.x, q.z - r.pos, 0), s = p[2] / 62 * (q.s || 1.1); ell(c, g[0], g[1], 38 * s, 8 * s, 'rgba(20,12,30,.35)'); c.save(); c.translate(p[0], p[1]); if (q.k === 'rudal') { const e = pj(lerp(q.x, r.k.x, .5), q.z - r.pos + 3, q.y + .3); c.rotate(Math.atan2(e[1] - p[1], e[0] - p[0])); cahaya(c, -40 * s, 0, 90 * s, '#ff9a3f', .9); gbrRudal(c, s * 1.15); } else { c.rotate(q.t * 11); ikonAlat(c, q.n, s * 1.1); } c.restore(); }
  if (r.petir > 0) { const p = pj(r.k.x, r.k.gap, 1.6); kilat(c, p[0], p[1], r.t); cahaya(c, p[0], p[1], 330, '#c9a0ff', r.petir * 2); } if (r.kilat > 0) { c.fillStyle = `rgba(255,248,224,${r.kilat * .6})`; c.fillRect(0, 0, W, H); }
}
function hudAlat(c) { const r = R; gbrTunjukB(c); if (!(r.bakso > 0)) return; const y = Pt.touch ? 330 : 190; ell(c, 186, y, 42, 42, '#fff6dc', 5); c.beginPath(); c.arc(186, y, 42, -1.57, -1.57 + TAU * Math.min(1, r.bakso / 4.5)); c.lineWidth = 8; c.strokeStyle = '#e07a2f'; c.stroke(); c.save(); c.translate(186, y); ikonAlat(c, 'bakso', .62); c.restore(); }

/* komputer: senjata dari kotak ? menunggu tombol E; petunjuk lengkap muncul 9 detik, lalu mengecil */
const GUNA_ALAT = { rudal: 'Terbang mengejar mobilnya sendiri', tiga: 'Tiga rudal sekaligus', oli: 'Mobilnya tergelincir oli', bom: 'Meledak, mobilnya kepedasan', bakso: 'Berondongan bakso 4,5 detik', petir: 'Menyambar dari langit, pasti kena', raksasa: 'Ledakan paling besar!' };
addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && scr === 'balap' && !paused && R && R.phase === 'main' && !R.film && R.alat.length) In.alat = true; });
function gbrTunjukB(c) {
  const r = R; if (Pt.touch || r.phase !== 'main' || !r.alat.length) return; const n = r.alat[0], a = ALAT[n], u = r.t - (r.alatB ?? -99), penuh = u < 9, z = backOut(Math.min(1, u / .3)), w = penuh ? 500 : 236, h = penuh ? 176 : 104, x = W - 36 - w, y = H - 164 - h;
  c.save(); c.translate(x + w, y + h); c.scale(z, z); c.translate(-x - w, -y - h); panel(c, x, y, w, h, '#ffe27a', 18); tutsTombol(c, x + 58, y + (penuh ? 62 : 56), 'E', true);
  if (penuh) { text(c, 'TEKAN E', x + 108, y + 44, 40, { al: 'left', w: 800, col: '#b3262e' }); text(c, 'untuk ' + a.nama, x + 108, y + 84, Math.min(29, 460 / (6 + a.nama.length) * 1.15), { al: 'left', w: 800 }); c.save(); c.translate(x + w - 66, y + 62); ikonAlat(c, n, .82); c.restore(); c.fillStyle = 'rgba(43,34,51,.2)'; c.fillRect(x + 22, y + 118, w - 44, 3); text(c, GUNA_ALAT[n], x + w / 2, y + 147, 26, { w: 800, col: '#6a4a2a' }); }
  else { c.save(); c.translate(x + 152, y + 52); ikonAlat(c, n, .86); c.restore(); }
  if (r.alat.length > 1) { ell(c, x + w - 18, y + 14, 27, 27, '#e5342a', 5); text(c, 'x' + r.alat.length, x + w - 18, y + 16, 28, { w: 800, col: '#fff' }); } c.restore();
}

/* ---------- rintangan tambahan ---------- */
function busBlk(c, col) { bygn(c, 146); ban(c, -98, 40, 48); ban(c, 98, 40, 48); rr(c, -134, -312, 268, 284, 22); fs(c, col, 4.6); c.save(); c.clip(); c.fillStyle = shade(col, -.2); c.fillRect(60, -320, 90, 300); c.fillStyle = '#ffd23f'; c.fillRect(-140, -150, 280, 12); c.restore(); rr(c, -108, -292, 216, 116, 14); fs(c, '#5d8296', 4); poly(c, [[-80, -290], [-46, -290], [-82, -178], [-104, -178]], 'rgba(255,255,255,.35)', 0); text(c, 'KOTA - KOKOPAN', 0, -122, 25, { col: '#fff', w: 800, out: 5 }); text(c, 'BUS EKONOMI', 0, -92, 21, { col: '#ffe9b0', w: 800, out: 5 }); lampu(c, -110, -84, 26, 34, '#e5382f'); lampu(c, 110, -84, 26, 34, '#e5382f'); rr(c, -136, -46, 272, 17, 6); fs(c, '#4a4d56', 3.6); plat(c, 'B 7 KKP', -70, 60); }
function becakBlk(c) { bygn(c, 78); for (const x of [-52, 52]) ban(c, x, 13, 56); c.beginPath(); c.moveTo(-60, -52); c.lineTo(-64, -120); c.quadraticCurveTo(0, -210, 64, -120); c.lineTo(60, -52); c.closePath(); fs(c, '#d8302c', 4); c.save(); c.clip(); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#ffd23f' : '#2f86b8'; c.fillRect(-70, -110 + i * 16, 140, 8); } c.restore(); motorOrg(c, false, WARGA.peci, '#2f86b8'); }
function sepedaBlk(c, f) { c.save(); motorOrg(c, false, WARGA.mahasiswi, '#e56b9a'); c.restore(); rr(c, -34, -112, 68, 34, 5); fs(c, '#c98a55', 3.4); for (let i = 0; i < 4; i++) ell(c, -23 + i * 15, -114, 9, 10, ['#e5382f', '#58a854', '#f0922e', '#ffd23f'][i], 2.6); }
function banGelinding(c, f) { bygn(c, 40); ell(c, 0, -44, 46, 46, '#1f1f25', 4.4); ell(c, 0, -44, 23, 23, '#8a7f78', 4); for (let i = 0; i < 9; i++) { const a = f + i * TAU / 9; line(c, C(a) * 33, -44 + S(a) * 33, C(a) * 43, -44 + S(a) * 43, 5, '#55555f'); } }
function batang(c) { ell(c, 0, 0, 262, 20, 'rgba(20,12,24,.4)'); rr(c, -258, -74, 516, 72, 32); fs(c, '#8a5f3a', 5); c.save(); c.clip(); c.fillStyle = shade('#8a5f3a', -.24); c.fillRect(-260, -30, 520, 40); for (let i = 0; i < 9; i++) line(c, -230 + i * 54, -62 + i % 3 * 16, -190 + i * 54, -60 + i % 3 * 16, 4, '#5f3f25'); c.restore(); ell(c, 232, -38, 26, 36, '#d9b283', 5); ell(c, 232, -38, 13, 19, '#b98a55', 3); line(c, -110, -72, -146, -132, 13); line(c, -110, -72, -146, -132, 7, '#8a5f3a'); for (const [x, y] of [[-146, -136], [-172, -122], [-126, -146]]) ell(c, x, y, 24, 18, '#58a854', 4); }
function drum(c) { bygn(c, 40); rr(c, -36, -98, 72, 98, 8); const g = c.createLinearGradient(-36, 0, 36, 0); g.addColorStop(0, '#ff6a4a'); g.addColorStop(.35, '#e5342a'); g.addColorStop(1, '#8f1a1c'); fs(c, g, 4.4); for (const y of [-68, -32]) line(c, -35, y, 35, y, 4); ell(c, 0, -97, 36, 9, '#b32c26', 4); poly(c, [[0, -70], [22, -34], [-22, -34]], '#ffd23f', 4); text(c, '!', 0, -46, 26, { x: 1, w: 400 }); }
function kardus(c) { bygn(c, 60); for (const [x, y, w, h] of [[-54, 0, 58, 48], [4, 0, 54, 42], [-28, -46, 56, 44]]) { rr(c, x, y - h, w, h, 2); fs(c, '#cf9f62', 4); c.fillStyle = '#e6cfa0'; c.fillRect(x + w / 2 - 6, y - h + 2, 12, h - 4); c.fillStyle = 'rgba(80,40,10,.2)'; c.fillRect(x + w * .7, y - h + 2, w * .3 - 2, h - 4); } }
function kasur(c) { ell(c, 0, 0, 128, 14, 'rgba(20,12,24,.4)'); rr(c, -122, -52, 244, 50, 18); fs(c, '#6fb6cf', 5); c.save(); c.clip(); for (let x = -120; x < 130; x += 40) { c.fillStyle = '#fff6dc'; c.fillRect(x, -60, 18, 70); } c.fillStyle = 'rgba(20,20,60,.18)'; c.fillRect(-130, -22, 260, 30); c.restore(); text(c, 'EMPUK', 0, -28, 32, { col: '#fff', out: 8, w: 800 }); }
function soang(c, f) { bygn(c, 40); for (const [x, p] of [[-6, 0], [10, 3.1]]) line(c, x, -30, x + S(f + p) * 13, 0, 6, '#e8862e'); c.beginPath(); c.moveTo(-44, -66); c.quadraticCurveTo(-30, -20, 14, -28); c.quadraticCurveTo(38, -36, 28, -58); c.quadraticCurveTo(-4, -72, -44, -66); fs(c, '#fffdf4', 4); poly(c, [[-22, -58], [-48 + S(f) * 8, -98], [12, -62]], '#efe9da', 3.6); c.beginPath(); c.moveTo(20, -50); c.quadraticCurveTo(34, -78, 54, -86); c.lineWidth = 19; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#fffdf4'; c.stroke(); ell(c, 58, -88, 13, 11, '#fffdf4', 3.6); poly(c, [[66, -96], [92, -98], [68, -87]], '#f0922e', 3); poly(c, [[66, -87], [88, -79], [66, -80]], '#f0922e', 3); ell(c, 60, -91, 3, 3.6, '#1d1310'); line(c, 53, -99, 65, -95, 3.6); }
function oliDatar(c) { c.beginPath(); c.moveTo(-120, -90); c.bezierCurveTo(-130, -180, -30, -170, 10, -190); c.bezierCurveTo(80, -200, 140, -140, 118, -84); c.bezierCurveTo(130, -20, 30, -34, -10, -18); c.bezierCurveTo(-70, -10, -120, -30, -120, -90); fs(c, '#17121f', 5); for (const [x, y, w, h, k] of [[-40, -120, 40, 18, '#7a4fd0'], [30, -80, 46, 16, '#3fa7d6'], [-20, -60, 30, 11, '#d65aa0']]) ell(c, x, y, w, h, alpha(k, .6), 0, -.2); }
Object.assign(JENIS, {
  bus: { w: 1.35, blok: 1, vz: 8, s: e => spr('bus' + e.j % 2, 310, 335, c => busBlk(c, ['#2f86b8', '#3b9a5f'][e.j % 2])) }, becak: { w: .8, blok: 1, vz: 4, s: () => spr('becak', 190, 240, becakBlk, 1.3) }, sepeda: { w: .42, blok: 1, vz: 6, s: () => spr('sepeda', 190, 230, sepedaBlk, 1.3) },
  ban: { w: .5, lompat: 1, vz: -7, kata: 'DUK!', s: e => { const f = fz(e, 16); return spr('bangl' + f, 110, 105, c => banGelinding(c, f / 4 * TAU / 9 * 2)); } }, batang: { w: 2.5, lompat: 1, vz: 0, kata: 'GEDUBRAK!', s: () => spr('batang', 560, 190, batang, .9, 16) }, drum: { w: .5, blok: 1, vz: 0, meledak: 1, kata: 'DUAAARR!', s: () => spr('drum', 100, 125, drum) },
  kardus: { w: .8, lompat: 1, vz: 0, ringan: 1, enteng: 1, kata: 'BRUK!', s: () => spr('kardus', 140, 115, kardus) }, kasur: { w: 1.15, vz: 0, mental: 1, s: () => spr('kasur', 270, 80, kasur, 1.1, 14) }, soang: { w: .5, hidup: 1, lompat: 1, vz: 0, vx: .5, kejar: 1, s: hewan('soang', 170, 125, soang, 14) },
  oli: { w: 1.1, lompat: 1, datar: 1, vz: 0, ringan: 1, licin: 1, kata: 'LICIIIN!', s: () => spr('olid', 290, 220, oliDatar) }, bekasoli: { w: 0, hias: 1, datar: 1, vz: 0, s: () => spr('olid', 290, 220, oliDatar) }
});
BALAPAN[0].isi.push('bus', 'becak', 'sepeda', 'drum', 'kardus', 'ban', 'kasur', 'drum'); BALAPAN[1].isi.push('batang', 'soang', 'soang', 'drum', 'sepeda', 'kasur', 'ban', 'becak', 'kardus'); BALAPAN[2].isi.push('bus', 'drum', 'drum', 'oli', 'ban', 'batang', 'kardus', 'kasur', 'soang', 'becak');
