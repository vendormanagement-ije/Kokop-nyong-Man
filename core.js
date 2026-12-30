'use strict';
/* ===== Dasar: matematika, proyeksi, pena komik ===== */
const TENGAH = 1920, H = 1080; let W = TENGAH, UX = 0, SA = 0; /* W melebar mengikuti layar HP; UX = sisa lebar di kiri-kanan bingkai tengah; SA = ruang aman dari poni kamera */ //            // resolusi virtual
const HOR = 430, F = 1113, YC = 1.9; // kamera: garis horizon, fokal, tinggi mata (meter)
const TAU = Math.PI * 2;
const INK = '#1c1512';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

function rng(seed) {                 // acak tetap, supaya latar selalu sama
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const _sh = new Map();
function shade(hex, f) {             // f<0 gelap, f>0 terang
  const key = hex + f; let r = _sh.get(key); if (r) return r;
  const n = parseInt(hex.slice(1), 16);
  let c = [n >> 16 & 255, n >> 8 & 255, n & 255];
  // bayangan digeser sedikit ke ungu agar terasa seperti pewarnaan komik
  c = f < 0 ? [c[0] * (1 + f), c[1] * (1 + f * 1.08), c[2] * (1 + f * .86)] : c.map(v => v + (255 - v) * f);
  r = '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  _sh.set(key, r); return r;
}
function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}

/* dunia (meter) -> layar */
const PX = (x, z) => W / 2 + x * F / z;
const PY = (y, z) => HOR + (YC - y) * F / z;
const zScale = z => 4.55 / z;        // skala rangka karakter pada jarak z

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

/* ---- alat gambar ---- */
function poly(c, pts, fill, lw = 2.5, stroke = INK) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); }
}
function line(c, x0, y0, x1, y1, lw = 2, col = INK) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
}
function rr(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry, fill, lw = 0, a = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
}
function fs(c, fill, lw = 2.5, stroke = INK) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
/* balok 3D berperspektif: x0..x1, y0..y1 (tinggi), z0(dekat)..z1(jauh) */
function box3(c, x0, x1, y0, y1, z0, z1, col, o = {}) {
  const P = (x, y, z) => [PX(x, z), PY(y, z)], lw = o.lw ?? Math.max(1.2, 13 / z0);
  const top = o.top || shade(col, .16), side = o.side || shade(col, -.28);
  if (y1 < YC) poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], top, lw);
  if (y0 > YC) poly(c, [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], o.bottom || shade(col, -.35), lw);
  if (x0 > 0) poly(c, [P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], side, lw);
  if (x1 < 0) poly(c, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], side, lw);
  poly(c, [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], col, lw);
}

/* Windows punya Bahnschrift & Impact; perangkat lain memakai font web yang bentuknya mirip */
const WIN = /Windows/.test(navigator.userAgent);
const FONT = (WIN ? '"Bahnschrift SemiCondensed","Bahnschrift",' : '"Barlow Semi Condensed",') + '"Roboto Condensed","Avenir Next Condensed","Arial Narrow",sans-serif-condensed,"Helvetica Neue",Arial,sans-serif';
const FONT_X = (WIN ? 'Impact,"Haettenschweiler",' : '') + '"Anton",Impact,"HelveticaNeue-CondensedBlack","Roboto Condensed","Arial Black",sans-serif';
let fontSiap = WIN;
if (!WIN) { // dimuat di samping; tanpa internet pun game tetap jalan dengan font bawaan
  const selesai = () => { fontSiap = true; }, l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Semi+Condensed:wght@700;800&display=swap';
  l.onload = () => document.fonts && document.fonts.load ? Promise.all(['400 40px Anton', '700 40px "Barlow Semi Condensed"', '800 40px "Barlow Semi Condensed"'].map(q => document.fonts.load(q))).then(selesai, selesai) : selesai();
  l.onerror = selesai; document.head.append(l); setTimeout(selesai, 4000);
}
/* letak tombol sentuh (satuan resolusi virtual) */
const PAD = { kiri: [140, 925], kanan: [392, 925], guling: [W - 145, 925], isi: [W - 372, 965], peluru: 700 };
const getar = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
function text(c, s, x, y, size, o = {}) {
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sc) c.scale(o.sc, o.sc);
  c.font = `${o.w || 700} ${size}px ${o.x ? FONT_X : FONT}`;
  c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle'; c.lineJoin = 'round';
  if (o.out) { c.lineWidth = o.out; c.strokeStyle = o.oc || INK; c.strokeText(s, 0, 0); }
  c.fillStyle = o.col || INK; c.fillText(s, 0, 0); c.restore();
}
function wrap(c, s, max, size, w = 700) {
  c.save(); c.font = `${w} ${size}px ${FONT}`;
  const out = [];
  for (const para of s.split('\n')) {
    let l = '';
    for (const word of para.split(' ')) { const t = l ? l + ' ' + word : word; if (c.measureText(t).width > max && l) { out.push(l); l = word; } else l = t; }
    out.push(l);
  }
  c.restore(); return out;
}
/* teks efek suara bergaya komik */
function sfxText(c, s, x, y, size, col, rot = 0, sc = 1, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.transform(1, 0, -.18, 1, 0, 0);
  c.font = `400 ${size}px ${FONT_X}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * .26; c.strokeStyle = '#fff'; c.strokeText(s, 0, 0);
  c.lineWidth = size * .14; c.strokeStyle = INK; c.strokeText(s, size * .03, size * .03);
  const g = c.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, shade(col, .35)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.2));
  c.fillStyle = g; c.fillText(s, 0, 0); c.restore();
}
/* balon kata: 'say' | 'shout' | 'think' */
function balloon(c, s, x, y, o = {}) {
  const size = o.size || 34, kind = o.kind || 'say', L = wrap(c, s, o.max || 380, size), lh = size * 1.16;
  c.save(); c.font = `700 ${size}px ${FONT}`;
  const tw = Math.max(...L.map(l => c.measureText(l).width)), bw = tw / 2 + size * 1.05, bh = L.length * lh / 2 + size * .75;
  c.translate(x, y); c.scale(o.sc ?? 1, o.sc ?? 1);
  const tx = (o.tx ?? x) - x, ty = (o.ty ?? y + bh + 60) - y, lw = 5;
  const body = () => {
    c.beginPath();
    if (kind === 'shout') { const n = 26; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, k = i % 2 ? 1.02 : 1.2 + .07 * Math.sin(i * 2.7); const ex = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .72), ey = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .72); c.lineTo(ex * bw * k, ey * bh * k); } }
    else if (kind === 'think') { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2; if (!i) c.moveTo(bw * 1.05, 0); c.quadraticCurveTo(Math.cos(m) * bw * 1.36, Math.sin(m) * bh * 1.4, Math.cos(b) * bw * 1.05, Math.sin(b) * bh * 1.08); } }
    else { rr(c, -bw, -bh, bw * 2, bh * 2, Math.min(bh, size * 1.5)); }
    c.closePath();
  };
  const ang = Math.atan2(ty, tx), nx = -Math.sin(ang) * size * .55, ny = Math.cos(ang) * size * .55, r0x = Math.cos(ang) * bw * .55, r0y = Math.sin(ang) * bh * .55;
  const tail = () => { c.beginPath(); c.moveTo(r0x + nx, r0y + ny); c.quadraticCurveTo(tx * .7 + nx * .3, ty * .7 + ny * .3, tx, ty); c.quadraticCurveTo(tx * .6 - nx * .4, ty * .6 - ny * .4, r0x - nx, r0y - ny); c.closePath(); };
  c.lineJoin = 'round';
  body(); c.fillStyle = 'rgba(28,21,18,.22)'; c.save(); c.translate(7, 9); c.fill(); c.restore();
  if (kind === 'think') { for (let i = 0; i < 3; i++) { const k = .62 + i * .15; ell(c, tx * k * 1.05, ty * k * 1.05, 15 - i * 4, 12 - i * 3, '#fff', 4); } body(); fs(c, '#fff', lw); }
  else { tail(); fs(c, '#fff', lw); body(); fs(c, '#fff', lw); tail(); c.fillStyle = '#fff'; c.save(); body(); c.clip(); tail(); c.lineWidth = 2; c.fill(); c.restore(); }
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  L.forEach((l, i) => c.fillText(l, 0, (i - (L.length - 1) / 2) * lh + size * .04)); c.restore();
}
function captionBox(c, s, x, y, max, size = 38, a = 1) {
  const L = wrap(c, s, max, size), lh = size * 1.2; c.save(); c.globalAlpha *= a; c.font = `700 ${size}px ${FONT}`;
  const w = Math.max(...L.map(l => c.measureText(l).width)) + 56, h = L.length * lh + 34;
  c.fillStyle = 'rgba(28,21,18,.3)'; c.fillRect(x + 8, y + 9, w, h);
  c.fillStyle = '#fbe39b'; c.fillRect(x, y, w, h); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(x, y, w, h);
  c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; L.forEach((l, i) => c.fillText(l, x + 28, y + 17 + lh * (i + .52))); c.restore(); return h;
}
