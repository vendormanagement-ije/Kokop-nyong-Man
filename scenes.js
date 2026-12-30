'use strict';
/* ===== Latar: digambar sekali dalam perspektif 3D, lalu digeser per kedalaman (parallax) ===== */
const MG = 384; // margin kiri-kanan untuk geseran kamera
const P3 = (x, y, z) => [PX(x, z), PY(y, z)];
const lwz = z => clamp(13 / z, .9, 3.2);
const qX = (c, x, z0, z1, y0, y1, f, lw) => poly(c, [P3(x, y0, z0), P3(x, y1, z0), P3(x, y1, z1), P3(x, y0, z1)], f, lw ?? lwz((z0 + z1) / 2));
const qY = (c, y, x0, x1, z0, z1, f, lw) => poly(c, [P3(x0, y, z0), P3(x1, y, z0), P3(x1, y, z1), P3(x0, y, z1)], f, lw ?? lwz((z0 + z1) / 2));
const qZ = (c, z, x0, x1, y0, y1, f, lw) => poly(c, [P3(x0, y0, z), P3(x1, y0, z), P3(x1, y1, z), P3(x0, y1, z)], f, lw ?? lwz(z));
/* gambar dalam satuan meter pada bidang z: fungsi menerima ctx berskala (1 unit = 1 cm, y ke atas = negatif) */
function at(c, x, z, fn, y = 0) { c.save(); c.translate(PX(x, z), PY(y, z)); c.scale(F / z / 100, F / z / 100); fn(c); c.restore(); }

function prop(x0, x1, h, z0, z1, draw, extra = {}) {
  const L = Math.min(PX(x0, z0), PX(x0, z1)) - 30, R = Math.max(PX(x1, z0), PX(x1, z1)) + 30, T = PY(h, h > YC ? z0 : z1) - 30, B = PY(0, z0) + 26;
  const cv = mkCanvas(R - L, B - T), c = cv.getContext('2d'); c.translate(-L, -T);
  c.save(); c.filter = 'none'; c.fillStyle = 'rgba(24,16,28,.26)'; const s = [P3(x0 - .05, 0, z0 - .06), P3(x1 + .15, 0, z0 - .06), P3(x1 + .12, 0, z1), P3(x0, 0, z1)]; if (extra.shadow !== false) poly(c, s, 'rgba(24,16,28,.26)', 0); c.restore();
  draw(c); return { img: cv, x: L, y: T, z: z0, x0, x1, ...extra };
}
function newBg(col) { const cv = mkCanvas(W + MG * 2, H), c = cv.getContext('2d'); c.translate(MG, 0); c.fillStyle = col; c.fillRect(-MG, 0, W + MG * 2, H); return [cv, c]; }
function finish(c, haze, light, seed) { // kabut jarak, cahaya, dan butiran kertas komik
  const h = c.createRadialGradient(W / 2, HOR + 40, 40, W / 2, HOR + 40, 820); h.addColorStop(0, alpha(haze, .5)); h.addColorStop(.45, alpha(haze, .2)); h.addColorStop(1, alpha(haze, 0)); c.fillStyle = h; c.fillRect(-MG, 0, W + MG * 2, H);
  if (light) { const g = c.createLinearGradient(light[0], 0, light[1], H); g.addColorStop(0, light[2]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-MG, 0, W + MG * 2, H); }
  const g = rng(seed); for (let i = 0; i < 5200; i++) { c.fillStyle = g() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(20,12,20,.07)'; const s = 1 + g() * 2.4; c.fillRect(-MG + g() * (W + MG * 2), g() * H, s, s); }
}

/* ---------- barang-barang kecil (satuan cm) ---------- */
const O = {
  laptop(c, x, y, back) { c.save(); c.translate(x, y); if (back) { poly(c, [[-17, 0], [17, 0], [15, -22], [-15, -22]], '#3b4454', 1.3); ell(c, 0, -11, 2.4, 2.4, '#e05a5a'); } else { poly(c, [[-17, -3], [17, -3], [16, -25], [-16, -25]], '#20242c', 1.4); poly(c, [[-15, -5], [15, -5], [14, -23], [-14, -23]], '#bfe0f2', .6); c.fillStyle = '#5f86a8'; for (let i = 0; i < 4; i++) c.fillRect(-12, -20 + i * 3.6, 10 + (i * 7) % 13, 1.5); poly(c, [[-18, -3], [18, -3], [21, 2], [-21, 2]], '#4a5262', 1.4); } c.restore(); },
  tumbler(c, x, y, col, lid = '#f4f1ea') { c.save(); c.translate(x, y); rr(c, -5, -24, 10, 24, 2.5); fs(c, col, 1.4); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(1.5, -22, 3, 21); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-3.4, -20, 1.4, 15); rr(c, -5.6, -28, 11.2, 5, 1.6); fs(c, lid, 1.3); c.restore(); },
  mug(c, x, y, col) { c.save(); c.translate(x, y); c.beginPath(); c.arc(6, -5, 3.4, -1.5, 1.6); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); rr(c, -5, -10, 11, 10, 1.6); fs(c, col, 1.3); c.restore(); },
  tissue(c, x, y) { c.save(); c.translate(x, y); rr(c, -17, -14, 34, 14, 2); fs(c, '#2f9e72', 1.5); c.save(); c.clip(); c.beginPath(); c.moveTo(2, 1); c.quadraticCurveTo(6, -15, 20, -15); c.lineTo(20, 2); c.fillStyle = '#f08a35'; c.fill(); c.restore(); text(c, 'TISU', -5, -7, 8, { col: '#fff' }); c.beginPath(); c.moveTo(-6, -14); c.quadraticCurveTo(-7, -22, -1, -20); c.quadraticCurveTo(5, -24, 6, -14); fs(c, '#fff', 1.2); c.restore(); },
  paper(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[-9, 1], [8, 2], [11, -3], [-6, -4]], '#fbf8f0', 1); c.beginPath(); c.moveTo(-5, -.5); c.lineTo(6, 0); c.moveTo(-4, -2); c.lineTo(7, -1.6); c.lineWidth = .7; c.strokeStyle = '#8d8a86'; c.stroke(); c.restore(); },
  books(c, x, y) { ['#c0483c', '#e3b04b', '#4674a8'].forEach((k, i) => { rr(c, x - 11 + i, y - 4 - i * 4, 22, 4, 1); fs(c, k, 1.1); }); },
  snack(c, x, y, col = '#d63d32') { c.save(); c.translate(x, y); poly(c, [[-8, 0], [-9, -17], [-5, -15], [0, -17], [5, -15], [9, -17], [8, 0]], col, 1.3); ell(c, 0, -8, 4.6, 4, '#ffd75a', .8); c.restore(); },
  files(c, x, y) { for (let i = 0; i < 4; i++) { rr(c, x + i * 5, y - 25, 5, 25, 1); fs(c, ['#ee4f86', '#3f8fc0', '#f0b13c', '#5aa66c'][i], 1.2); c.fillStyle = '#fff'; c.fillRect(x + 1.2 + i * 5, y - 19, 2.6, 7); } },
  plant(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(i * 3, -36, i * 8.5, -38 + Math.abs(i) * 6); c.quadraticCurveTo(i * 7 + 4, -22, 0, -13); fs(c, i % 2 ? '#4e9a51' : '#3c7f47', 1.3); } poly(c, [[-8, -14], [8, -14], [6, 0], [-6, 0]], '#c4673c', 1.5); c.restore(); },
  sauce(c, x, y, col) { rr(c, x - 3, y - 16, 6, 16, 2); fs(c, col, 1.2); poly(c, [[x - 1.8, y - 16], [x + 1.8, y - 16], [x + .7, y - 22], [x - .7, y - 22]], shade(col, -.2), 1); },
  kerupuk(c, x, y) { rr(c, x - 13, y - 36, 26, 36, 3); fs(c, '#d9423a', 1.7); rr(c, x - 9.5, y - 29, 19, 22, 2); fs(c, '#cfe8ee', 1.3); c.save(); c.clip(); const g = rng(5); for (let i = 0; i < 15; i++) ell(c, x - 8 + g() * 16, y - 9 - g() * 17, 4, 3.2, '#f7e6bd', .8, g() * 3); c.restore(); rr(c, x - 14, y - 40, 28, 5, 2); fs(c, '#f1c040', 1.5); text(c, 'KERUPUK', x, y - 4, 4.6, { col: '#fff' }); },
  teh(c, x, y, col = '#c9742b') { poly(c, [[x - 4, y - 14], [x + 4, y - 14], [x + 3, y], [x - 3, y]], 'rgba(230,245,250,.8)', 1.2); poly(c, [[x - 3.6, y - 11], [x + 3.6, y - 11], [x + 2.8, y - 1], [x - 2.8, y - 1]], col, 0); rr(c, x - 2.4, y - 11.5, 3, 3, .6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); },
  plate(c, x, y, k = 0) { ell(c, x, y - 1.5, 13, 3.6, '#fbf7ee', 1.2); ell(c, x, y - 2.4, 9, 2.3, '#e8dfcd'); c.beginPath(); c.arc(x - 2, y - 3, 6, Math.PI, 0); fs(c, '#fffdf5', 1.1); if (!k) { ell(c, x + 5, y - 4, 4.4, 2.8, '#a65a2a', 1); ell(c, x + 1, y - 2.8, 3, 1.4, '#5a9c4a', .7); } else ell(c, x + 4, y - 4, 5, 2.6, '#f2c14e', 1); }
};
function chair(c, x, z, o = {}) { at(c, x, z, c => {
  line(c, 0, -46, 0, -14, 6); line(c, 0, -46, 0, -14, 3, '#4a4c55'); for (const k of [-26, -13, 13, 26]) { line(c, 0, -14, k, -5, 4.4); ell(c, k, -3.4, 3.4, 3.4, '#26262c', 1); }
  rr(c, -25, -54, 50, 11, 5); fs(c, '#2f3037', 2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 24, -49); c.lineTo(s * 29, -66); c.lineTo(s * 26, -73); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); line(c, s * 29, -73, s * 21, -73, 5.6); }
  const b = () => { c.beginPath(); c.moveTo(-21, -58); c.quadraticCurveTo(-27, -90, -22, -108); c.quadraticCurveTo(0, -115, 22, -108); c.quadraticCurveTo(27, -90, 21, -58); c.quadraticCurveTo(0, -52, -21, -58); c.closePath(); }; b(); c.fillStyle = 'rgba(52,55,66,.86)'; c.fill(); c.save(); c.clip(); c.beginPath(); for (let i = -26; i < 28; i += 2.6) { c.moveTo(i, -116); c.lineTo(i, -50); } for (let i = -114; i < -50; i += 2.6) { c.moveTo(-28, i); c.lineTo(28, i); } c.lineWidth = .5; c.strokeStyle = 'rgba(150,158,176,.4)'; c.stroke(); c.restore(); b(); c.lineWidth = 4.4; c.strokeStyle = '#202127'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#5b5e6b'; c.stroke();
  if (o.jacket) { const k = o.jacket; c.beginPath(); c.moveTo(-22, -110); c.quadraticCurveTo(0, -119, 23, -110); c.bezierCurveTo(33, -84, 32, -52, 35, -30); c.quadraticCurveTo(26, -25, 19, -29); c.quadraticCurveTo(6, -40, -4, -36); c.quadraticCurveTo(-22, -25, -31, -34); c.bezierCurveTo(-31, -60, -31, -90, -22, -110); fs(c, k, 2); c.beginPath(); c.moveTo(-14, -108); c.quadraticCurveTo(-18, -76, -20, -34); c.moveTo(4, -112); c.quadraticCurveTo(2, -80, 4, -40); c.moveTo(16, -106); c.quadraticCurveTo(20, -78, 22, -34); c.lineWidth = 1.5; c.strokeStyle = shade(k, -.38); c.stroke(); }
}); }
function clutter(c, x0, x1, y, z, seed) { const g = rng(seed), n = Math.floor((x1 - x0) / .27); at(c, 0, z, c => { for (let i = 0; i < n; i++) { const x = (x0 + .2 + i * .27) * 100, k = Math.floor(g() * 9); if (k < 2) O.tumbler(c, x, 0, ['#f1ede4', '#8ebfe0', '#efa9bc', '#3c5a8c', '#7fae94'][Math.floor(g() * 5)]); else if (k === 2) O.laptop(c, x, 0, true); else if (k === 3) O.mug(c, x, 0, ['#e06b4f', '#5b9bb8', '#f0c04f'][i % 3]); else if (k === 4) O.books(c, x, 0); else if (k === 5) O.snack(c, x, 0, ['#d63d32', '#e8973a', '#3b8f5c'][i % 3]); else if (k === 6) O.files(c, x - 10, 0); else if (k === 7) O.paper(c, x, 0); } }, y); }
/* orang latar yang dibekukan ke dalam gambar */
function extra(c, look, x, z, anim, dir = 1, y = 0) { const r = new Rig(look); r.play(anim); r.t = x * 7 + z; r.d = dir; r.snap(); r.blink = 0; r.nextBlink = 9; r.draw(c, PX(x, z), PY(y, z), zScale(z)); }
function desk(c, x0, x1, z0, z1, seed, col = '#b98f68') {
  for (const x of [x0 + .06, x1 - .1]) { box3(c, x, x + .06, 0, .7, z1 - .1, z1 - .05, '#2c2d33'); }
  box3(c, x0 + .1, x1 - .1, .28, .7, z1 - .06, z1 - .03, '#3a3b43');
  for (const x of [x0 + .03, x1 - .1]) box3(c, x, x + .07, 0, .7, z0 + .02, z0 + .08, '#2a2b31');
  box3(c, x0, x1, .7, .76, z0, z1, col, { top: shade(col, .2) });
  c.save(); c.beginPath(); for (let i = 1; i < 4; i++) { const z = lerp(z0, z1, i / 4); c.moveTo(...P3(x0 + .1, .76, z)); c.lineTo(...P3(x1 - .1, .76, z)); } c.lineWidth = 1.2; c.strokeStyle = alpha('#6b4526', .4); c.stroke(); c.restore();
  if (seed) { clutter(c, x0, x1, .76, (z0 + z1) / 2 + .1, seed); }
}

/* ================= LEVEL 1: KANTOR ================= */
function sceneKantor() {
  const [cv, c] = newBg('#cbbfae'), Hc = 4.3, X = 7.6, Z = 24, g = rng(11);
  // plafon beton
  qY(c, Hc, -X, X, 2.6, Z, '#c9bfb0', 0);
  for (let i = 0; i < 90; i++) { const z = 3 + g() * 14, x = (g() - .5) * 14; c.globalAlpha = .12; ell(c, PX(x, z), PY(Hc, z), F / z * (.2 + g() * .6), F / z * .05, g() > .5 ? '#8f8577' : '#efe7da'); } c.globalAlpha = 1;
  // lantai kayu
  qY(c, 0, -X - 3, X + 3, 1.2, Z, '#b89a79', 0);
  for (let i = -26; i <= 26; i++) { const x = i * .42; line(c, ...P3(x, 0, Z), ...P3(x, 0, 1.3), 1.4, alpha('#6e4d33', .42)); for (let k = 0; k < 7; k++) { const z = 2.6 + ((k * 2.9 + (i & 1) * 1.4) % 18); line(c, ...P3(x, 0, z), ...P3(x + .42, 0, z), 1.3, alpha('#6e4d33', .42)); if (g() > .6) { c.globalAlpha = .12; qY(c, 0, x, x + .42, z, z + 2.4, g() > .5 ? '#7d5a3c' : '#e6cba6', 0); c.globalAlpha = 1; } } }
  // dinding ujung: kaca & kota di luar
  qZ(c, Z, -X, X, 0, Hc, '#9fb9c4');
  { const a = P3(-X, 0, Z), b = P3(X, Hc, Z), s = c.createLinearGradient(0, b[1], 0, a[1]); s.addColorStop(0, '#d6ecf3'); s.addColorStop(1, '#a9c6cf'); c.fillStyle = s; c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); for (let i = 0; i < 18; i++) { const x = -X + i * .86; c.fillStyle = i % 2 ? '#8fb0bd' : '#9dbcc7'; const h = 1.4 + g() * 1.7, p = P3(x, h, Z); c.fillRect(p[0], p[1], F / Z * .8, a[1] - p[1]); } for (let i = 0; i <= 16; i++) { const x = -X + i * .95; line(c, ...P3(x, 0, Z), ...P3(x, Hc, Z), 2, '#3c4650'); } }
  // jendela tinggi di kiri
  for (let z = 3; z < Z; z += 1.25) {
    const p0 = P3(-X, 0, z), p1 = P3(-X, Hc, z), gr = c.createLinearGradient(0, p1[1], 0, p0[1]); gr.addColorStop(0, '#e9f6fa'); gr.addColorStop(.55, '#bfe0ec'); gr.addColorStop(1, '#8eb6c6'); qX(c, -X, z, z + 1.25, .1, Hc - .35, gr, 1.5);
    c.save(); c.beginPath(); [P3(-X, .1, z), P3(-X, Hc - .35, z), P3(-X, Hc - .35, z + 1.25), P3(-X, .1, z + 1.25)].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.clip(); for (let k = 0; k < 3; k++) { const h = .8 + g() * 1.6; qX(c, -X, z + k * .42, z + k * .42 + .4, 0, h, k % 2 ? '#7fa2b1' : '#92b4c1', 0); } c.restore();
    qX(c, -X + .02, z, z + .16, 0, Hc, '#4b5058', lwz(z)); qX(c, -X + .34, z + .15, z + .3, .1, Hc - .3, alpha('#eef4f4', .5), 0);
  }
  qX(c, -X, 2.4, Z, Hc - .35, Hc, '#a79c8d'); qX(c, -X, 2.4, Z, 0, .14, '#5c5a5b');
  // sinar jendela di lantai
  c.save(); c.globalAlpha = .34; for (let z = 4; z < 18; z += 2.5) poly(c, [P3(-X, 0, z), P3(-X, 0, z + 1.5), P3(-3.6, 0, z + 1.1), P3(-3.4, 0, z - .3)], '#fff1c9', 0); c.restore();
  // partisi kaca kanan
  qX(c, X, 2.4, Z, 0, Hc, '#a8bcc0'); for (let z = 3; z < Z; z += 1.9) { qX(c, X, z, z + 1.9, .1, 3.2, z % 3.8 < 1.9 ? '#bccfd1' : '#b0c5c9'); qX(c, X, z + .3, z + .9, .2, 3.1, alpha('#ffffff', .22), 0); for (let k = 0; k < 6; k++) qX(c, X, z, z + 1.9, 1.15 + k * .13, 1.22 + k * .13, alpha('#f7fbfb', .75), 0); }
  qX(c, X, 2.4, Z, 3.2, Hc, '#59524f');
  // balok beton
  for (const z of [20, 16, 12, 8.6, 5.6]) { box3(c, -X, X, 3.85, Hc, z, z + .5, '#b9ae9f', { bottom: '#988d80' }); }
  for (const x of [-4.4, 0.2, 4.6]) { poly(c, [P3(x, 3.95, 3), P3(x + .4, 3.95, 3), P3(x + .4, 3.95, Z), P3(x, 3.95, Z)], '#9c9183', 2); qX(c, x < 0 ? x + .4 : x, 3, Z, 3.95, Hc, '#c3b8a9'); }
  // saluran AC perak
  const duct = (x0, x1, y0, y1, z0, z1) => { box3(c, x0, x1, y0, y1, z0, z1, '#c4c9cc', { bottom: '#a9b0b5', side: '#8c949b' }); for (let z = z0 + .7; z < z1; z += .9) { line(c, ...P3(x0, y0, z), ...P3(x1, y0, z), 2.4, '#e9edef'); line(c, ...P3(x0, y0, z + .05), ...P3(x1, y0, z + .05), 1.3, '#6e777e'); } for (let i = 0; i < 26; i++) { const z = z0 + g() * (z1 - z0), x = lerp(x0 + .1, x1 - .1, g()); c.globalAlpha = .28; ell(c, PX(x, z), PY(y0, z), 38 / z, 9 / z, g() > .5 ? '#f3f6f7' : '#868f96'); c.globalAlpha = 1; } };
  duct(-3.7, -2.1, 3.45, 3.95, 5.2, 14); duct(-2.1, .1, 3.5, 3.9, 9.4, 10.4); duct(2.0, 2.9, 3.5, 3.9, 11, 20);
  // pipa merah sprinkler
  const pipe = (a, b, r) => { const p = P3(...a), q = P3(...b), w0 = r * F / a[2], w1 = r * F / b[2], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; const quad = (k0, k1, f, lw) => poly(c, [[p[0] + nx * w0 * k0, p[1] + ny * w0 * k0], [q[0] + nx * w1 * k0, q[1] + ny * w1 * k0], [q[0] + nx * w1 * k1, q[1] + ny * w1 * k1], [p[0] + nx * w0 * k1, p[1] + ny * w0 * k1]], f, lw); quad(-1, 1, '#d2323a', 2.4); quad(.2, 1, '#97202c', 0); quad(-.6, -.25, '#f38a86', 0); };
  pipe([3.6, 3.62, 3.4], [.9, 3.62, 21], .06); for (const z of [5, 7.4, 10, 14]) { const x = lerp(3.6, .9, (z - 3.4) / 17.6); pipe([x - 3.6, 3.7, z], [x + 2.4, 3.7, z], .028); for (const k of [-3.4, -1.2, 2.2]) at(c, x + k, z, c => { rr(c, -3, 0, 6, 9, 2); fs(c, '#d2323a', 1.4); ell(c, 0, 11, 5, 2, '#e9a13b', 1.2); }, 3.7); }
  // rangka hitam & lampu garis
  const track = (x0, x1, z0, z1) => { const w = .06; x0 === x1 ? qY(c, 3.3, x0 - w, x0 + w, z0, z1, '#24242a', 1.6) : qY(c, 3.3, x0, x1, z0, z0 + .12, '#24242a', 1.6); };
  for (const x of [-4.9, -.9, 3.4]) { track(x, x, 3.4, 22); for (let z = 5; z < 21; z += 3.2) { qY(c, 3.28, x - .05, x + .05, z, z + 1.7, '#fffbe6', 1.2); const p = P3(x, 3.28, z + .8); const gl = c.createRadialGradient(p[0], p[1], 2, p[0], p[1], 520 / z); gl.addColorStop(0, 'rgba(255,248,214,.55)'); gl.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = gl; c.fillRect(p[0] - 200, p[1] - 200, 400, 400); } }
  for (const z of [6.4, 9.6, 13.4, 18]) track(-X, X, z, z);
  // pilar gelap
  const pilar = (x, z, w = .8) => { box3(c, x, x + w, 0, Hc, z, z + w, '#3f3a3c', { side: '#2a2629' }); c.save(); c.globalAlpha = .3; for (let i = 1; i < 6; i++) line(c, ...P3(x + w * i / 6, 0, z), ...P3(x + w * i / 6 + .02, Hc, z), 1, '#6d6466'); c.restore(); };
  // baris meja jauh + pekerja
  const keys = ['karyawan', 'kacamata', 'hijab', 'dasi', 'batik'];
  for (const [z, s] of [[19, 1], [15.6, 2], [12.4, 3]]) { for (const [a, b] of [[-6.6, -2.4], [-1.4, 2.4], [3.4, 6.8]]) { for (let k = 0; k < 2; k++) { const x = lerp(a, b, .28 + k * .46); if (g() > .25) extra(c, WARGA[keys[Math.floor(g() * 5)]], x, z + 1.4, 'kerja', k ? -1 : 1, -.42); } desk(c, a, b, z, z + 1, s * 7 + Math.floor(a + 9)); for (let k = 0; k < 3; k++) if (g() > .35) chair(c, lerp(a + .5, b - .5, k / 2), z - .3, { jacket: g() > .72 ? pick(['#a9a3c0', '#c7a06b', '#4d5a72']) : null }); } if (z === 15.6) pilar(-2.3, 15); if (z === 19) pilar(2.6, 18.4); }
  pilar(2.5, 11.2);
  // papan EXIT
  { const p = P3(4.4, 3.2, 8.6), k = F / 8.6 / 100; c.save(); c.translate(...p); c.scale(k, k); line(c, -18, -20, -18, -60, 2); line(c, 18, -20, 18, -60, 2); rr(c, -34, -22, 68, 8, 2); fs(c, '#eef1ee', 2); rr(c, -34, -14, 68, 34, 3); fs(c, '#159a55', 2.6); text(c, 'EXIT', 0, 4, 28, { col: '#fff' }); c.restore(); }
  { const p = P3(2.9, 1.7, 11.2), k = F / 11.2 / 100; c.save(); c.translate(...p); c.scale(k, k); rr(c, -13, -11, 26, 22, 2); fs(c, '#f7f3ea', 1.6); for (const x of [-5, 6]) { c.beginPath(); c.arc(x, -2, 4, 0, TAU); c.moveTo(x - 3, -5); c.lineTo(x + 3, 1); c.lineWidth = 1.5; c.strokeStyle = '#d23a35'; c.stroke(); } c.restore(); }
  finish(c, '#f3ead9', [-100, 1300, 'rgba(255,240,200,.3)'], 21);
  const props = [
    prop(-5.9, -1.9, 1.35, 8.1, 9.1, c => { desk(c, -5.9, -1.9, 8.3, 9.1, 31); chair(c, -4.9, 8.12); chair(c, -2.8, 8.12, { jacket: '#a9a3c0' }); }),
    prop(1.5, 5.6, 1.35, 8.1, 9.1, c => { desk(c, 1.5, 5.6, 8.3, 9.1, 47); chair(c, 2.4, 8.12, { jacket: '#c7a06b' }); chair(c, 4.6, 8.12); }),
    prop(-4.35, -1.75, 1.25, 5.65, 6.4, c => { desk(c, -4.35, -1.75, 5.7, 6.4, 0); at(c, 0, 6.0, c => { O.laptop(c, -390, 0, true); O.tissue(c, -340, 0); O.tumbler(c, -305, 0, '#f1ede4'); O.tumbler(c, -290, 0, '#efa9bc', '#6fa8d8'); O.mug(c, -272, 0, '#5b9bb8'); O.files(c, -255, 0); O.snack(c, -215, 0); O.paper(c, -195, 0); }, .76); }),
    prop(1.75, 4.35, 1.25, 5.65, 6.4, c => { desk(c, 1.75, 4.35, 5.7, 6.4, 0); at(c, 0, 6.0, c => { O.plant(c, 200, 0, .8); O.laptop(c, 245, 0, true); O.tumbler(c, 282, 0, '#3c5a8c'); O.books(c, 312, 0); O.tumbler(c, 342, 0, '#7fae94'); O.laptop(c, 380, 0, true); O.mug(c, 412, 0, '#f0c04f'); }, .76); })
  ];
  return { bg: cv, props, Hc, Z, lanes: [[5.05, 3.3], [7.2, 4.6], [10, 5.4]], tint: '#fff2d6', ambient: ambientKantor };
}
function ambientKantor(c, t, cam) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = -60 + i * 175 - cam * 70, a = .05 + .018 * S(t * .6 + i); const g = c.createLinearGradient(x, 150, x + 430, 900); g.addColorStop(0, `rgba(255,236,186,${a * 1.8})`); g.addColorStop(1, 'rgba(255,236,186,0)'); poly(c, [[x, 120], [x + 85, 110], [x + 560, 900], [x + 360, 940]], g, 0); } for (let i = 0; i < 30; i++) { const u = (t * .02 + i * .137) % 1, x = (i * 71 + t * 9 + S(t * .5 + i) * 30) % 1000, y = 150 + u * 800; c.globalAlpha = S(u * Math.PI) * .5; ell(c, x, y, 2, 2, '#fff3cf'); } c.restore(); }

/* ================= LEVEL 2: PERKOTAAN ================= */
function cloud(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const q = [[-60, 0, 34], [-24, -22, 40], [22, -28, 46], [62, -4, 34], [10, 6, 50]]; for (const [f, d] of [['#c3dbe6', 8], ['#fbfdfd', 0]]) for (const k of q) ell(c, k[0], k[1] + d, k[2], k[2] * .72, f); c.restore(); }
function tree(c, x, z, s = 1, seed = 1) { const g = rng(seed); at(c, x, z, c => { c.scale(s, s); c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-5, -90, -22, -170); c.lineTo(16, -170); c.quadraticCurveTo(7, -90, 12, 0); fs(c, '#7a5338', 3); const b = []; for (let i = 0; i < 15; i++) b.push([(g() - .5) * 190, -205 - g() * 130, 38 + g() * 30]); b.forEach(q => ell(c, ...q.slice(0, 2), q[2] + 3, q[2] * .86 + 3, INK)); b.forEach(q => ell(c, q[0], q[1], q[2], q[2] * .86, '#4f8f4a')); b.forEach(q => ell(c, q[0] - 7, q[1] - 9, q[2] * .7, q[2] * .56, '#6fae58')); for (let i = 0; i < 44; i++) { const q = b[i % 15], a = g() * TAU; c.beginPath(); c.arc(q[0] + C(a) * q[2] * .5, q[1] + S(a) * q[2] * .4, 7, 3.4, 5.9); c.lineWidth = 2.4; c.strokeStyle = i % 2 ? '#34693a' : '#9ccd74'; c.stroke(); } }); }
function motor(c, col) { // menghadap kanan, satuan cm
  for (const x of [-60, 62]) { ell(c, x, -27, 27, 27, '#1f1f24', 2); ell(c, x, -27, 17, 17, '#8f979f', 2); ell(c, x, -27, 13, 13, '#d5dadd'); c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.256; c.moveTo(x, -27); c.lineTo(x + C(a) * 15, -27 + S(a) * 15); } c.lineWidth = 3; c.strokeStyle = '#5a6068'; c.stroke(); ell(c, x, -27, 4, 4, '#3a3d44', 1); }
  c.beginPath(); c.moveTo(62, -27); c.lineTo(43, -98); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a8b0b6'; c.stroke();
  c.beginPath(); c.moveTo(-82, -36); c.lineTo(-22, -32); c.lineTo(-22, -22); c.lineTo(-84, -24); c.closePath(); fs(c, '#a9b1b7', 2.4);
  c.beginPath(); c.moveTo(-88, -70); c.quadraticCurveTo(-60, -84, -18, -78); c.quadraticCurveTo(-6, -46, 20, -40); c.quadraticCurveTo(28, -84, 36, -104); c.lineTo(50, -100); c.quadraticCurveTo(52, -62, 40, -38); c.quadraticCurveTo(30, -26, 6, -27); c.quadraticCurveTo(-20, -26, -30, -44); c.quadraticCurveTo(-54, -56, -88, -58); c.closePath(); fs(c, col, 3);
  c.beginPath(); c.moveTo(-70, -66); c.quadraticCurveTo(-34, -64, -22, -44); c.moveTo(30, -44); c.quadraticCurveTo(38, -66, 41, -96); c.lineWidth = 2.6; c.strokeStyle = shade(col, .5); c.stroke(); c.beginPath(); c.moveTo(-84, -62); c.quadraticCurveTo(-50, -56, -30, -42); c.lineWidth = 4; c.strokeStyle = shade(col, -.35); c.stroke();
  c.beginPath(); c.moveTo(-94, -78); c.quadraticCurveTo(-60, -92, -20, -84); c.quadraticCurveTo(-10, -80, -16, -74); c.quadraticCurveTo(-56, -80, -92, -70); c.closePath(); fs(c, '#26262b', 2.4);
  c.beginPath(); c.moveTo(44, -52); c.quadraticCurveTo(66, -66, 84, -46); c.lineTo(80, -40); c.quadraticCurveTo(64, -56, 48, -42); c.closePath(); fs(c, col, 2.6);
  c.beginPath(); c.moveTo(30, -100); c.quadraticCurveTo(44, -124, 58, -104); c.quadraticCurveTo(56, -94, 48, -94); c.closePath(); fs(c, col, 2.8); ell(c, 54, -101, 5.6, 6.6, '#fff4c4', 2); line(c, 40, -114, 26, -116, 6); line(c, 40, -114, 48, -132, 2.6); ell(c, 50, -136, 7, 5, '#33353c', 2); rr(c, -98, -72, 9, 9, 3); fs(c, '#e5412f', 2);
}
function ruko(c, side, z0, z1, h, col, sign, sc, aw, g) {
  const X = 5.5, x = side * X, back = side * 12; const f = (za, zb, y0, y1, fill, lw) => qX(c, x, za, zb, y0, y1, fill, lw);
  qZ(c, z0, Math.min(x, back), Math.max(x, back), 0, h, shade(col, -.22)); f(z0, z1, 0, h, col); const D = z1 - z0;
  c.save(); c.globalAlpha = .16; for (let i = 0; i < 5; i++) { const z = z0 + g() * D; f(z, z + .3, h * .3 * g(), h * (.5 + g() * .5), g() > .5 ? '#3a2a28' : '#ffffff', 0); } c.restore();
  // lantai dua
  for (let y = 3.7; y < h - 1; y += 2.2) for (let k = 0; k < 3; k++) { const za = z0 + D * (.1 + k * .3), zb = za + D * .2; f(za, zb, y, y + 1.3, '#f1ede2'); f(za + D * .015, zb - D * .015, y + .08, y + 1.22, '#6f9bb0'); f(za + D * .02, za + D * .08, y + .1, y + 1.2, '#a9cfdd', 0); f((za + zb) / 2 - .02, (za + zb) / 2 + .02, y, y + 1.3, '#f1ede2', 1); f(za - .1, zb + .1, y - .12, y, shade(col, .3)); if (k === 1) { const p = [z0 + D * .72, y - .05]; f(p[0], p[0] + .6, p[1], p[1] + .45, '#dfe3e2'); f(p[0] + .1, p[0] + .35, p[1] + .08, p[1] + .36, '#8e979c', 1); } }
  // atap
  poly(c, [P3(x - side * .5, h - .1, z0 - .1), P3(x - side * .5, h - .1, z1), P3(x + side * 2, h + 1.0, z1), P3(x + side * 2, h + 1.0, z0 - .1)], '#b2543a'); for (let i = 1; i < 12; i++) { const z = lerp(z0, z1, i / 12); line(c, ...P3(x - side * .5, h - .1, z), ...P3(x + side * 2, h + 1, z), 1.3, '#7c3526'); }
  // toko lantai dasar
  f(z0 + D * .06, z1 - D * .06, 0, 2.5, '#3b3132'); f(z0 + D * .06, z0 + D * .5, .95, 2.4, '#6a4f3c', 1); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const z = z0 + D * (.09 + k * .092), y = .95 + r * .48; f(z, z + D * .06, y, y + .2 + g() * .2, ['#d8493c', '#eeb540', '#4f94b8', '#6cab62', '#e9e2d0', '#d97aa0'][Math.floor(g() * 6)], .8); }
  f(z0 + D * .06, z1 - D * .3, 0, .9, shade(sc, .1)); f(z0 + D * .06, z1 - D * .3, .9, 1.0, '#d9b98a');
  // kanopi bergaris
  const n = 10; for (let i = 0; i < n; i++) { const a = lerp(z0 + .1, z1 - .1, i / n), b = lerp(z0 + .1, z1 - .1, (i + 1) / n), xx = x - side * 1.15; poly(c, [P3(x, 2.95, a), P3(x, 2.95, b), P3(xx, 2.45, b), P3(xx, 2.45, a)], i % 2 ? '#f6f0e2' : aw, 1.4); poly(c, [P3(xx, 2.45, a), P3(xx, 2.45, b), P3(xx, 2.22, (a + b) / 2)], i % 2 ? '#e2d9c6' : shade(aw, -.18), 1.4); }
  // papan nama tegak lurus jalan
  const zs = z0 + .3, k = F / zs / 100, sx = x - side * .75; c.save(); c.translate(...P3(sx, 3.5, zs)); c.scale(k, k); rr(c, -72, -28, 144, 56, 5); fs(c, sc, 3); rr(c, -67, -23, 134, 46, 4); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); const L = sign.split('|'); L.forEach((s, i) => text(c, s, 0, (i - (L.length - 1) / 2) * 22, i || L.length === 1 ? 23 : 18, { col: i ? '#ffe28a' : '#fff', w: 800 })); c.restore();
}
function sceneKota() {
  const [cv, c] = newBg('#bfe0ea'), g = rng(5);
  const sk = c.createLinearGradient(0, 0, 0, HOR + 30); sk.addColorStop(0, '#6fb8dc'); sk.addColorStop(.6, '#b9e0ea'); sk.addColorStop(1, '#fbe9c8'); c.fillStyle = sk; c.fillRect(-MG, 0, W + MG * 2, HOR + 60);
  cloud(c, 620, 90, 1.3); cloud(c, 1180, 150, 1.05); cloud(c, 930, 235, .7); cloud(c, 380, 200, .8);
  for (const [x, w, h, k] of [[610, 90, 190, 0], [690, 70, 260, 1], [775, 84, 170, 2], [1040, 76, 235, 1], [1108, 96, 180, 0], [1200, 80, 250, 2], [905, 60, 130, 2], [530, 80, 220, 2], [1290, 90, 200, 1]]) { const col = ['#8fb4c4', '#7fa7ba', '#a0c1cc'][k]; c.fillStyle = col; c.fillRect(x, HOR - h, w, h + 20); c.fillStyle = shade(col, -.12); c.fillRect(x + w * .7, HOR - h, w * .3, h + 20); c.fillStyle = 'rgba(255,250,220,.55)'; for (let a = 0; a < 5; a++) for (let b = 0; b < h / 20 - 1; b++) if (g() > .35) c.fillRect(x + 8 + a * (w - 12) / 5, HOR - h + 10 + b * 20, 8, 9); }
  // tanah, trotoar, jalan
  qY(c, 0, -30, 30, 1.2, 90, '#a9a4a0', 0); qY(c, 0, -3.9, 3.9, 1.2, 90, '#77757c', 0);
  for (let i = 0; i < 240; i++) { const z = 1.6 + g() * 14, x = (g() - .5) * 7.6; c.globalAlpha = .25; ell(c, PX(x, z), PY(0, z), F / z * .05 * (.4 + g()), F / z * .012, g() > .5 ? '#4c4a52' : '#a5a3aa'); } c.globalAlpha = 1;
  for (const s of [-1, 1]) { qY(c, .14, s * 3.9, s * 5.5, 1.4, 60, '#c4bdb2', 1.5); qX(c, s * 3.9, 1.4, 60, 0, .14, '#8b857d', 1.6); for (let z = 2; z < 30; z += 1) line(c, ...P3(s * 3.9, .14, z), ...P3(s * 5.5, .14, z), 1.1, alpha('#6e675f', .55)); for (let z = 2; z < 30; z += 2) qX(c, s * 3.9, z, z + 1, 0, .14, z % 4 ? '#f0ead8' : '#38363c', .8); }
  for (let z = 11; z < 50; z += 3.4) qY(c, 0, -.08, .08, z, z + 1.7, '#f5efdc', 0);
  for (let i = 0; i < 8; i++) qY(c, 0, -3.5 + i * .92, -3.5 + i * .92 + .5, 7.9, 9.6, '#efe9da', 0);
  { const p = P3(-1.9, 0, 6.6), k = F / 6.6; ell(c, p[0], p[1], k * .36, k * .085, '#55535a', 2.4); ell(c, p[0], p[1], k * .29, k * .066, '#6a6870', 1.4); }
  c.strokeStyle = alpha('#3e3c44', .7); c.lineWidth = 2; c.beginPath(); c.moveTo(...P3(1.2, 0, 4)); for (let i = 1; i < 9; i++) c.lineTo(...P3(1.2 + S(i * 2.1) * .35 + i * .17, 0, 4 + i * .6)); c.stroke();
  // deretan toko (jauh -> dekat)
  const N = [['TOKO|MAJU MUNDUR', '#c0392b', '#d8503c'], ['BENGKEL|CINTA', '#2d6a9f', '#3f86bd'], ['FOTOKOPI|KILAT', '#2f855a', '#48a06b'], ['PANGKAS|RAMBUT', '#7a3f8f', '#b0559a'], ['PULSA|& GALON', '#d17a22', '#e79a3c'], ['LAUNDRY|WANGI', '#1f7f8c', '#3aa6ad']], cols = ['#e3c08c', '#cfd8c4', '#e6b39a', '#bfd0dc', '#e9d79b', '#d8c3d4'];
  for (let i = 5; i >= 0; i--) { const z0 = [6.2, 10.4, 15, 20.5, 27, 35][i], z1 = [10.2, 14.8, 20.2, 26.6, 34.6, 46][i]; ruko(c, -1, z0, z1, [6.4, 5.4, 7, 6, 7.4, 6][i], cols[i], N[i][0], N[i][1], N[i][2], g); ruko(c, 1, z0, z1, [5.6, 7, 5.8, 7.2, 6, 7][i], cols[(i + 3) % 6], N[(i + 3) % 6][0], N[(i + 3) % 6][1], N[(i + 3) % 6][2], g); if (i === 2 || i === 4) { tree(c, -4.8, z0 - .3, 1.1, i); tree(c, 4.9, z0 + 1.6, 1.15, i + 8); } }
  const wk = ['bapak', 'ibu', 'mahasiswi', 'peci', 'proyek', 'ojek']; for (let i = 0; i < 9; i++) { const z = 26 - i * 1.7, s = i % 2 ? 1 : -1; extra(c, WARGA[wk[i % 6]], s * (4.5 + g() * .5), z, i % 3 ? 'walk' : 'ngobrol', -s, .14); }
  // tiang & kabel jauh
  for (const z of [30, 19, 12.6]) { box3(c, 4.02, 4.2, 0, 7.2, z, z + .1, '#77716c'); box3(c, 3.5, 4.75, 6.5, 6.62, z, z + .08, '#5f5650'); }
  for (let k = 0; k < 4; k++) { const x = 3.6 + k * .34, zs = [30, 19, 12.6, 5]; for (let i = 0; i < 3; i++) { const a = P3(x, 6.6, zs[i]), b = P3(x, 6.6, zs[i + 1]); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 60 - i * 6, ...b); c.lineWidth = 2; c.strokeStyle = '#2b2628'; c.stroke(); } }
  // umbul-umbul merah putih melintang
  { const a = P3(-5, 4.9, 13), b = P3(5, 4.9, 13); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(W / 2, a[1] + 95, ...b); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); for (let i = 1; i < 22; i++) { const u = i / 22, q = 1 - u, x = q * q * a[0] + 2 * q * u * W / 2 + u * u * b[0], y = q * q * a[1] + 2 * q * u * (a[1] + 95) + u * u * b[1]; poly(c, [[x - 11, y], [x + 11, y], [x, y + 24]], i % 2 ? '#d8342f' : '#fbf8f1', 1.6); } }
  finish(c, '#fff0d2', [1700, 700, 'rgba(255,226,160,.24)'], 33);
  const props = [
    prop(-4.7, -2.9, 1.5, 7.3, 7.5, c => at(c, -3.75, 7.35, c => motor(c, '#d23b35'))),
    prop(2.6, 4.6, 1.5, 7.9, 8.1, c => at(c, 3.6, 7.95, c => { c.scale(-1, 1); motor(c, '#2f78b7'); })),
    prop(1.5, 3.75, 2.5, 5.75, 6.5, c => { gerobak(c); }),
    prop(-3.9, -2.6, 1.05, 5.6, 6.1, c => { for (const x of [-3.7, -3.05]) at(c, x + .2, 5.85, c => { rr(c, -24, -88, 48, 88, 5); fs(c, x < -3.5 ? '#3f7fae' : '#d8872f', 3); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(6, -85, 16, 83); ell(c, 0, -88, 24, 6, '#2d3136', 2.4); for (const y of [-60, -30]) { line(c, -24, y, 24, y, 2.4); line(c, -22, y + 2.6, 22, y + 2.6, 1.4, 'rgba(255,255,255,.45)'); } }); at(c, -2.95, 5.75, c => O.plant(c, 0, 0, 1.4)); }),
    prop(-4.4, -3.8, 7, 6.6, 6.8, c => { box3(c, -4.18, -4.03, 0, 7.4, 6.6, 6.75, '#8a837b'); at(c, -4.1, 6.6, c => { rr(c, -14, -190, 28, 36, 2); fs(c, '#f7f1df', 2); text(c, 'SEDOT', 0, -180, 9); text(c, 'WC', 0, -168, 13, { col: '#c0392b' }); rr(c, -12, -146, 25, 30, 2); fs(c, '#ffe28a', 2); text(c, 'AWAS', 0, -137, 9, { col: '#c0392b' }); text(c, 'KOKOP', 0, -126, 8); }); }, { shadow: false })
  ];
  return { bg: cv, props, Hc: 5.6, Z: 60, lanes: [[5.05, 3.2], [6.95, 3.4], [9.3, 4.2]], tint: '#ffe9c4', ambient: ambientKota, vehicle: true };
}
function gerobak(c) { // gerobak bakso
  at(c, 2.6, 5.95, c => {
    for (const x of [-62, 58]) { ell(c, x, -26, 26, 26, '#2a2523', 3); ell(c, x, -26, 19, 19, '#a9774a', 2); ell(c, x, -26, 14, 14, '#6e4a2c'); c.beginPath(); for (let i = 0; i < 8; i++) { c.moveTo(x, -26); c.lineTo(x + C(i * .785) * 19, -26 + S(i * .785) * 19); } c.lineWidth = 3; c.strokeStyle = '#c99561'; c.stroke(); ell(c, x, -26, 5, 5, '#3a2a20', 1.5); }
    rr(c, -96, -102, 188, 62, 5); fs(c, '#2f7fb8', 3.2); c.fillStyle = 'rgba(0,0,0,.17)'; c.fillRect(20, -100, 70, 58); rr(c, -84, -94, 100, 44, 4); fs(c, '#f7efd8', 2.4); text(c, 'BAKSO', -34, -80, 25, { col: '#c0392b', x: 1, w: 400 }); text(c, 'ANTI KOKOP', -34, -60, 13, { col: '#1f4f78', w: 800 });
    rr(c, 28, -92, 52, 38, 3); fs(c, '#e9b949', 2.2); text(c, 'Rp', 54, -80, 14); text(c, '10 RB', 54, -65, 16, { col: '#c0392b' });
    rr(c, -102, -110, 200, 11, 3); fs(c, '#d7dde0', 2.8);
    rr(c, -92, -178, 104, 69, 3); fs(c, 'rgba(205,232,240,.55)', 2.8); const g = rng(9); for (let r = 0; r < 2; r++) { line(c, -90, -114 - r * 32, 10, -114 - r * 32, 2.6); for (let i = 0; i < 9; i++) ell(c, -84 + i * 11, -120 - r * 32, 5.6, 5.6, r ? '#e9d9a8' : '#a98a72', 1.6); } c.globalAlpha = .5; poly(c, [[-80, -176], [-62, -176], [-84, -112], [-90, -112]], '#fff', 0); c.globalAlpha = 1;
    rr(c, 28, -140, 56, 32, 5); fs(c, '#b9c1c6', 2.8); ell(c, 56, -140, 28, 7, '#e7ecee', 2.4); ell(c, 56, -140, 22, 4.6, '#8a5a35'); line(c, 66, -142, 82, -170, 3);
    for (const x of [-98, 94]) { line(c, x, -108, x, -218, 6); line(c, x, -108, x, -218, 3, '#9b6b41'); }
    for (let i = 0; i < 9; i++) { const a = -118 + i * 26; c.beginPath(); c.moveTo(a + 8, -240); c.lineTo(a + 34 - 4, -240); c.lineTo(a + 26, -212); c.quadraticCurveTo(a + 13, -200, a, -212); c.closePath(); fs(c, i % 2 ? '#fbf6ea' : '#d8392f', 2.2); }
    line(c, 92, -92, 128, -98, 7); line(c, 92, -92, 128, -98, 3.6, '#9b6b41');
    ['#d8392f', '#2b2420', '#e8a13a'].forEach((k, i) => O.sauce(c, -80 + i * 9 + 98, -110, k));
  });
}
function angkot(c, col = '#2c8fb8', d = 1) { // kendaraan lewat (satuan cm), menghadap kanan
  for (const x of [-118, 112]) { ell(c, x, -30, 31, 31, '#1e1e23', 3); ell(c, x, -30, 17, 17, '#b9c0c5', 2.4); ell(c, x, -30, 6, 6, '#5a6068', 1.6); }
  c.beginPath(); c.moveTo(-198, -44); c.lineTo(-200, -165); c.quadraticCurveTo(-198, -200, -168, -202); c.lineTo(92, -202); c.quadraticCurveTo(126, -200, 148, -150); c.lineTo(186, -112); c.quadraticCurveTo(200, -104, 199, -44); c.lineTo(150, -40); c.arc(112, -30, 39, -.2, Math.PI + .2, true); c.lineTo(-78, -36); c.arc(-118, -30, 40, -.15, Math.PI + .2, true); c.closePath(); fs(c, col, 4);
  c.save(); c.clip(); c.fillStyle = shade(col, -.24); c.fillRect(-210, -66, 420, 40); c.fillStyle = '#f7f2e4'; c.fillRect(-210, -103, 420, 13); c.fillStyle = '#f2b632'; c.fillRect(-210, -90, 420, 6); c.restore();
  const win = p => { poly(c, p, '#bfe2ec', 3.4); c.save(); c.clip(); c.globalAlpha = .5; const x = p[0][0]; poly(c, [[x + 18, -196], [x + 34, -196], [x + 4, -110], [x - 14, -110]], '#fff', 0); c.restore(); };
  win([[-184, -186], [-104, -186], [-104, -112], [-186, -112]]); win([[-94, -186], [-34, -186], [-34, -112], [-94, -112]]); win([[78, -186], [98, -186], [140, -118], [78, -112]]);
  poly(c, [[-22, -190], [66, -190], [66, -44], [-22, -44]], '#3a3034', 3.4); rr(c, -14, -92, 72, 15, 4); fs(c, '#a33d3d', 2.4);
  const r = new Rig(WARGA.proyek); r.play('ngobrol'); r.snap(); c.save(); c.beginPath(); c.rect(80, -190, 62, 78); c.clip(); r.draw(c, 104, -6, .4, { shadow: false }); c.restore();
  rr(c, 184, -94, 14, 24, 5); fs(c, '#fff4c4', 2.6); rr(c, -203, -100, 9, 26, 3); fs(c, '#e5412f', 2.4); rr(c, 148, -58, 56, 14, 5); fs(c, '#4a4d55', 2.8); rr(c, -206, -58, 50, 14, 5); fs(c, '#4a4d55', 2.8);
  const tulis = (s, x, y, z, o) => { c.save(); c.translate(x, y); c.scale(d, 1); text(c, s, 0, 0, z, o); c.restore(); }; tulis('JODOH - MANTAN', -124, -75, 17, { col: '#fff', w: 800 }); rr(c, -60, -222, 110, 22, 4); fs(c, '#f7f2e4', 3); tulis('ANGKOT 07', -5, -210, 16, { col: '#c0392b', w: 800 });
}
function ambientKota(c, t, cam) { for (let i = 0; i < 5; i++) { const x = (t * 46 + i * 60 + (i * i * 17) % 90) % 2400 - 200, y = 110 + i * 22 % 60 + S(t * .8 + i) * 12, w = S(t * 9 + i * 2) * 9; c.beginPath(); c.moveTo(x - 13, y - w); c.quadraticCurveTo(x - 5, y - 3, x, y); c.quadraticCurveTo(x + 5, y - 3, x + 13, y - w); c.lineWidth = 2.6; c.strokeStyle = '#3b3f4a'; c.lineCap = 'round'; c.stroke(); } c.save(); for (let i = 0; i < 12; i++) { const u = (t * .06 + i * .21) % 1, x = (i * 190 + t * 40 + S(t + i) * 60) % 2000 - 40, y = 300 + u * 720; c.globalAlpha = S(u * Math.PI) * .8; c.save(); c.translate(x, y); c.rotate(t * 1.6 + i); c.scale(1, S(t * 2 + i)); ell(c, 0, 0, 8, 4, i % 2 ? '#7fae4e' : '#d8a83e', 1.2); c.restore(); } c.restore(); }

/* ================= LEVEL 3: WARUNG ================= */
function sceneWarung() {
  const [cv, c] = newBg('#d8c9a0'), Hc = 3.5, X = 5.6, Z = 12.5, g = rng(77);
  // atap seng & kaso kayu
  qY(c, Hc, -X, X, 2.2, Z, '#a28f78', 0); for (let i = 0; i < 46; i++) { const x = -X + i * .245; line(c, ...P3(x, Hc, 2.4), ...P3(x, Hc, Z), i % 2 ? 2.2 : 1, i % 2 ? '#78675a' : '#c5b49c'); }
  // lantai ubin
  const TS = .62; for (let z = 1.4; z < Z; z += TS) for (let x = -X; x < X; x += TS) { const k = (Math.round(x / TS) + Math.round(z / TS)) & 1; qY(c, 0, x, x + TS, z, Math.min(Z, z + TS), k ? '#d9c6a3' : '#b3664a', 1.1); if (g() > .75) { c.globalAlpha = .12; qY(c, 0, x, x + TS, z, z + TS, '#3a2418', 0); c.globalAlpha = 1; } }
  // dinding belakang
  qZ(c, Z, -X, X, 1.25, Hc, '#f0e3bd'); qZ(c, Z, -X, X, 0, 1.25, '#5f9f86'); qZ(c, Z, -X, X, 1.2, 1.3, '#8a5a38');
  // dinding kiri: bukaan ke jalan
  qX(c, -X, 2, Z, 0, Hc, '#f0e3bd'); qX(c, -X, 2, Z, 0, 1.25, '#5f9f86'); { c.save(); c.beginPath(); [P3(-X, 0, 6.4), P3(-X, 2.7, 6.4), P3(-X, 2.7, 9.6), P3(-X, 0, 9.6)].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = '#c9ecf2'; c.fill(); c.clip(); qX(c, -X, 6.4, 9.6, 0, .7, '#a9a4a0', 1); qX(c, -X, 7, 8.2, .6, 2.1, '#e6b39a', 1.4); qX(c, -X, 8.3, 9.5, .6, 2.4, '#bfd0dc', 1.4); for (let i = 0; i < 6; i++) ell(c, PX(-X, 6.5 + i * .3), PY(1.4 + g(), 6.6 + i * .3), 26, 22, i % 2 ? '#5f9c50' : '#76b45f', 1.4); c.restore(); for (const z of [6.3, 9.6]) qX(c, -X + .02, z, z + .16, 0, 2.8, '#8a5a38'); qX(c, -X + .02, 6.3, 9.76, 2.7, 2.86, '#8a5a38'); for (let i = 0; i < 14; i++) { const z = 6.5 + i * .23; poly(c, [P3(-X + .05, 2.7, z), P3(-X + .05, 2.7, z + .21), P3(-X + .05, 2.05 + S(i) * .05, z + .21), P3(-X + .05, 2.05 + S(i) * .05, z)], i % 2 ? '#d8493c' : '#f0b13c', 1.2); } }
  qX(c, -X, 2, Z, 1.2, 1.3, '#8a5a38', 0);
  c.save(); c.globalAlpha = .4; poly(c, [P3(-X, 0, 6.5), P3(-X, 0, 9.5), P3(-1.8, 0, 8.8), P3(-1.4, 0, 5.4)], '#fff0c0', 0); c.restore();
  // dinding kanan
  qX(c, X, 2, Z, 0, Hc, '#e6d6ad'); qX(c, X, 2, Z, 0, 1.25, '#548f78'); qX(c, X, 2, Z, 1.2, 1.3, '#7c5032');
  qX(c, X - .02, 6.2, 7.4, 1.65, 2.75, '#fdf8ea'); qX(c, X - .03, 6.25, 7.35, 2.2, 2.7, '#6aa8c4', 1); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const z = 6.32 + k * .15; qX(c, X - .03, z, z + .06, 1.72 + r * .11, 1.78 + r * .11, k === 6 ? '#d8392f' : '#6d6560', 0); }
  qX(c, X - .02, 8.6, 10.6, 1.6, 2.6, '#c0392b'); qX(c, X - .03, 8.75, 10.45, 1.72, 2.48, '#ffe28a', 1);
  for (let i = 0; i < 30; i++) { const s = g() > .5 ? 1 : -1, z = 3 + g() * 9; c.globalAlpha = .1; qX(c, s * X, z, z + .3 + g(), 1.3 + g() * 1.4, 1.5 + g() * 2, '#8a6a3a', 0); c.globalAlpha = 1; }
  // dapur di belakang: rak, wajan, tirai pintu
  qZ(c, Z - .02, 2.4, 3.7, 0, 2.3, '#3a2a24'); for (let i = 0; i < 9; i++) { const x = 2.42 + i * .142, p = P3(x, 2.3, Z - .05), q = P3(x + .14, .75 + S(i * 2) * .04, Z - .05); rr(c, p[0], p[1], q[0] - p[0], q[1] - p[1], 3); fs(c, ['#d8493c', '#f0b13c', '#4d9a8a'][i % 3], 1.2); } qZ(c, Z - .05, 2.3, 3.8, 2.3, 2.42, '#8a5a38');
  // spanduk menu
  { const p = P3(-1.2, 2.72, Z - .1), k = F / (Z - .1) / 100; c.save(); c.translate(...p); c.scale(k, k); rr(c, -178, -52, 356, 126, 4); fs(c, '#d8392f', 3.4); c.fillStyle = '#ffd34d'; c.fillRect(-172, -46, 344, 42); text(c, 'WARUNG BU KOKOM', 0, -24, 37, { col: '#9c1f1b', w: 800 }); text(c, 'NASI CAMPUR   PECEL   SOTO   ES TEH', 0, 15, 18, { col: '#fff', w: 800 }); text(c, 'DILARANG KOKOP DI AREA MAKAN', 0, 46, 22, { col: '#ffe9a0', w: 800 }); for (const x of [-150, 150]) { ell(c, x, 14, 17, 15, '#fbf7ee', 2); c.beginPath(); c.arc(x, 13, 11, Math.PI, 0); fs(c, x < 0 ? '#e0a24a' : '#7db55c', 1.6); } c.restore(); }
  // jam, poster, sapu
  { const p = P3(1.5, 2.75, Z - .1), k = F / Z / 100; c.save(); c.translate(...p); c.scale(k, k); ell(c, 0, 0, 23, 23, '#fff', 4); line(c, 0, 0, 0, -15, 3); line(c, 0, 0, 10, 5, 3); c.restore(); }
  // rak piring
  { const z = Z - .3; box3(c, 3.95, 5.4, 1.5, 1.56, z, z + .25, '#9b6b41'); box3(c, 3.95, 5.4, 2.1, 2.16, z, z + .25, '#9b6b41'); at(c, 0, z, c => { for (let i = 0; i < 6; i++) ell(c, 412 + i * 22, -170, 11, 13, '#fbf7ee', 1.8); for (let i = 0; i < 9; i++) O.teh(c, 408 + i * 15, -216, '#dceef0'); }); }
  // etalase panjang
  const ez = 10.6; box3(c, -4.6, 1.7, 0, .95, ez, ez + .9, '#a86b3f'); for (let i = 0; i < 8; i++) { const x = -4.5 + i * .78; qZ(c, ez - .01, x, x + .68, .12, .83, '#c08450'); qZ(c, ez - .02, x + .1, x + .58, .22, .73, '#a86b3f', 1.2); }
  box3(c, -4.65, 1.75, .95, 1.02, ez - .05, ez + .95, '#e3c79a');
  extra(c, WARGA.ibuwarung, 2.3, 11.6, 'ngobrol', -1);
  { const x0 = -4.4, x1 = .5; qZ(c, ez + .7, x0, x1, 1.02, 1.85, 'rgba(190,220,214,.45)'); const food = ['#c0572d', '#e8a63c', '#5f9c46', '#8a4a28', '#d8392f', '#f0d27a', '#74502e', '#6fae58']; for (let r = 0; r < 2; r++) { qZ(c, ez + .3, x0, x1, 1.02 + r * .42, 1.05 + r * .42, '#dfe7e5', 1.4); at(c, 0, ez + .3, c => { for (let i = 0; i < 8; i++) { const x = x0 * 100 + 32 + i * 60; ell(c, x, 0, 25, 6, '#f7f3e8', 1.7); const k = food[(i + r * 3) % 8]; for (let j = 0; j < 9; j++) ell(c, x - 14 + (j % 5) * 7, -4 - Math.floor(j / 5) * 5, 6, 4.4, j % 3 ? k : shade(k, .22), 1); } }, 1.05 + r * .42); } qZ(c, ez, x0, x1, 1.02, 1.85, 'rgba(214,238,238,.2)', 2.6); c.save(); c.globalAlpha = .35; for (const x of [-4, -2.2, -.5]) poly(c, [P3(x, 1.85, ez), P3(x + .3, 1.85, ez), P3(x - .05, 1.02, ez), P3(x - .35, 1.02, ez)], '#fff', 0); c.restore(); box3(c, x0 - .05, x1 + .05, 1.85, 1.9, ez, ez + .75, '#c9d2d2'); }
  at(c, 0, ez + .3, c => { O.kerupuk(c, 90, 0); O.sauce(c, 124, 0, '#d8392f'); O.sauce(c, 134, 0, '#2b2420'); O.teh(c, 150, 0); }, 1.02);
  // rencengan & pisang gantung
  at(c, 0, 10.4, c => { for (let k = 0; k < 7; k++) { const x = -455 + k * 26; line(c, x, 0, x, 88, 1.6); for (let i = 0; i < 6; i++) { rr(c, x - 8, 4 + i * 14, 16, 12, 1.5); fs(c, ['#d8392f', '#3b8f5c', '#e8973a', '#3f86bd'][k % 4], 1.2); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x - 5, 8 + i * 14, 10, 3); } } c.save(); c.translate(120, 10); line(c, 0, -10, 0, 6, 3); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-6 + i * 1.6, 4); c.quadraticCurveTo(-26 + i * 7.5, 20, -20 + i * 5.6, 44); c.quadraticCurveTo(-12 + i * 5, 24, -2 + i * 1.6, 6); fs(c, '#f4cc3f', 1.6); } c.restore(); }, 3.35);
  for (const z of [10, 7.4, 4.9]) box3(c, -X, X, 3.2, 3.42, z, z + .18, '#8a5a38', { bottom: '#5f3c25' });
  for (const s of [-1, 1]) { const x = s < 0 ? -X + .1 : X - .32; box3(c, x, x + .22, 0, 3.4, 5.2, 5.42, '#94613c'); }
  finish(c, '#fbe7b8', [-200, 1200, 'rgba(255,214,130,.26)'], 41);
  const meja = (x0, x1, z0, z1, cl, items) => c => {
    for (const x of [x0 + .08, x1 - .16]) { box3(c, x, x + .08, 0, .72, z1 - .12, z1 - .05, '#6f4628'); }
    for (const x of [x0 + .06, x1 - .14]) box3(c, x, x + .09, 0, .72, z0 + .03, z0 + .1, '#8a5a38');
    box3(c, x0, x1, .72, .78, z0, z1, cl, { top: shade(cl, .14) }); const n = Math.round((x1 - x0) / .16); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); poly(c, [P3(a, .74, z0 - .01), P3(b, .74, z0 - .01), P3(b, .55, z0 - .01), P3((a + b) / 2, .5, z0 - .01), P3(a, .55, z0 - .01)], i % 2 ? '#f7f0de' : cl, 1.4); if (i % 2) qY(c, .782, a, b, z0, z1, alpha('#fff8e6', .55), 0); }
    at(c, 0, (z0 + z1) / 2, items, .78);
  };
  const kursi = (c, x, z, col) => at(c, x, z, c => { for (const s of [-1, 1]) { line(c, s * 13, -44, s * 18, 0, 7); line(c, s * 13, -44, s * 18, 0, 3.6, shade(col, -.15)); } rr(c, -14, -22, 28, 4, 2); fs(c, shade(col, -.25), 1.4); rr(c, -19, -49, 38, 8, 4); fs(c, col, 2.4); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-14, -47, 20, 2); });
  const props = [
    prop(-4.4, -1.4, 1.4, 7.6, 8.7, meja(-4.4, -1.4, 7.9, 8.7, '#3f86bd', c => { O.kerupuk(c, -400, 0); O.plate(c, -350, 0); O.teh(c, -322, 0); O.sauce(c, -298, 0, '#d8392f'); O.sauce(c, -288, 0, '#2b2420'); O.tissue(c, -255, 0); O.plate(c, -210, 0, 1); O.teh(c, -180, 0, '#e8a13a'); })),
    prop(1.3, 4.4, 1.4, 7.6, 8.7, meja(1.3, 4.4, 7.9, 8.7, '#d8493c', c => { O.plate(c, 165, 0); O.teh(c, 195, 0); O.tissue(c, 235, 0); O.sauce(c, 268, 0, '#d8392f'); O.sauce(c, 278, 0, '#e8a13a'); O.kerupuk(c, 315, 0); O.plate(c, 360, 0, 1); O.teh(c, 400, 0); })),
    prop(-3.9, -1.6, 1.4, 5.5, 6.4, c => { meja(-3.9, -1.6, 5.7, 6.4, '#48a06b', c => { O.teh(c, -370, 0); O.plate(c, -340, 0); O.kerupuk(c, -298, 0); O.sauce(c, -268, 0, '#d8392f'); O.sauce(c, -258, 0, '#2b2420'); O.tissue(c, -225, 0); O.plate(c, -186, 0, 1); })(c); kursi(c, -3.2, 5.52, '#d8392f'); kursi(c, -2.2, 5.52, '#3f86bd'); }),
    prop(1.7, 4.0, 1.4, 5.5, 6.4, c => { meja(1.7, 4.0, 5.7, 6.4, '#e8973a', c => { O.plate(c, 195, 0, 1); O.teh(c, 225, 0); O.kerupuk(c, 258, 0); O.sauce(c, 288, 0, '#d8392f'); O.plate(c, 322, 0); O.teh(c, 352, 0, '#e8a13a'); O.tissue(c, 380, 0); })(c); kursi(c, 2.4, 5.52, '#48a06b'); kursi(c, 3.4, 5.52, '#d8392f'); })
  ];
  return { bg: cv, props, Hc, Z, lanes: [[5.0, 3.0], [7.0, 3.7], [9.5, 4.0]], tint: '#ffdf9e', ambient: ambientWarung };
}
function ambientWarung(c, t, cam) {
  // kipas gantung
  const p = P3(0, 3.25, 7.2), sx = p[0] - cam * F / 7.2; line(c, sx, 60, sx, p[1] - 8, 7); for (let i = 0; i < 4; i++) { const a = t * 7 + i * Math.PI / 2, x = C(a) * 178, y = S(a) * 34; c.beginPath(); c.moveTo(sx, p[1]); c.lineTo(sx + x - S(a) * 14, p[1] + y + C(a) * 6); c.lineTo(sx + x + S(a) * 14, p[1] + y - C(a) * 6); c.closePath(); fs(c, 'rgba(236,228,206,.86)', 2.6); } ell(c, sx, p[1], 24, 13, '#d9d3c2', 3.2);
  // lampu bohlam bergoyang
  for (const [x, z] of [[-3, 8.8], [3, 8.8]]) { const a = S(t * 1.1 + x) * .07, X0 = PX(x, z) - cam * F / z, Y0 = PY(3.4, z); c.save(); c.translate(X0, Y0); c.rotate(a); line(c, 0, 0, 0, 62, 3); ell(c, 0, 72, 10, 13, '#fff6c9', 2.6); const g = c.createRadialGradient(0, 74, 4, 0, 74, 190); g.addColorStop(0, 'rgba(255,226,140,.42)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(-190, -116, 380, 380); poly(c, [[-22, 62], [22, 62], [9, 44], [-9, 44]], '#3f7a68', 2.8); c.restore(); }
  c.save(); for (let i = 0; i < 12; i++) { const u = (t * .16 + i / 12) % 1, x = 1040 + (i % 3) * 70 + S(t + i) * 26 - cam * 100; c.globalAlpha = S(u * Math.PI) * .16; ell(c, x, 500 - u * 330, 26 + u * 64, 20 + u * 46, '#fff'); } c.restore();
}

const _scn = {};
function getScene(n) { if (_scn[n]) return _scn[n]; const w = W; W = TENGAH; try { return buatScene(n); } finally { W = w; } } // latar selalu dibuat pada lebar baku
function buatScene(n) { return (_scn[n] = { kantor: sceneKantor, kota: sceneKota, warung: sceneWarung }[n]()); }
/* gambar latar dengan geseran per baris: lantai & plafon bergerak sesuai kedalaman */
function drawBg(c, sc, cam) {
  const far = F / sc.Z, step = 9;
  if (Math.abs(cam) < .002) { const e = Math.min(MG, (W - TENGAH) / 2); c.drawImage(sc.bg, MG - e, 0, W, H, 0, 0, W, H); return; }
  for (let y = 0; y < H; y += step) { const m = y + step / 2, k = m > HOR ? (m - HOR) / YC : (HOR - m) / (sc.Hc - YC), s = clamp(cam * Math.max(far, k), -MG, MG); c.drawImage(sc.bg, MG + s, y, TENGAH, step, 0, y, W, step + .6); }
}
