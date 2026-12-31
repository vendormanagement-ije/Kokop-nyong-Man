'use strict';
/* ============================================================
   MESIN 3D KECIL (WebGL murni, tanpa pustaka)
   - dunia  : jaring segitiga diam bertekstur, garis tinta di tiap tepi supaya senada dengan komiknya
   - tokoh  : karakter komik digambar ke kanvas, lalu berdiri sebagai benda timbul bersinar dan berbayang (lihat TIMBUL)
   - partikel: asap, api, percikan, cipratan, bibir terbang
   Sumbu: x ke kanan denah, z ke bawah denah, y ke atas. Yaw 0 menghadap -z.
   ============================================================ */
const M4 = {
  persp(fy, as, n, f) { const t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
  kali(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; },
  geser: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  rx(a) { const c = C(a), s = S(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry(a) { const c = C(a), s = S(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz(a) { const c = C(a), s = S(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
};
const warnaRGB = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

/* ---------- pembuat jaring: kotak, tabung, bola, papan ---------- */
const VK_KERTAS = `attribute vec3 p;attribute vec2 u;attribute vec4 w;attribute float f;uniform mat4 vp;varying vec2 U;varying vec4 Wn;varying float Fg;void main(){U=u;Wn=w;Fg=f;gl_Position=vp*vec4(p,1.);}`;
class Jaring {
  constructor() { this.m = {}; this.T = null; }
  isi(mat) { return this.m[mat] ||= []; }
  /* jalankan fn dengan pergeseran + putaran sumbu y (dan x) */
  di(x, y, z, ry, fn, rx = 0) { const L = this.T, m = M4.kali(M4.geser(x, y, z), M4.kali(M4.ry(-ry), M4.rx(rx))); this.T = L ? M4.kali(L, m) : m; fn(); this.T = L; }
  _p(p) { const m = this.T; return m ? [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]] : p; }
  _t(n) { return .87 + .16 * n[1] - .08 * n[0] + .04 * n[2]; }
  /* segi empat; a kiri-bawah, b kanan-bawah, c kanan-atas, d kiri-atas dilihat dari luar */
  segi(mat, a, b, c, d, col = '#ffffff', o = {}) {
    const V = this.isi(mat), P = [a, b, c, d].map(p => this._p(p)), k = typeof col === 'string' ? warnaRGB(col) : col;
    const u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]], w = Math.hypot(...u), h = Math.hypot(...v);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const q = Math.hypot(...n) || 1; n = n.map(x => x / q);
    const s = o.s || 1, U = o.uv || [[0, h / s], [w / s, h / s], [w / s, 0], [0, 0]], g = o.garis === false ? null : [w, h], t = o.terang ?? this._t(n);
    const f = i => { const p = P[i], ao = o.ao && p[1] < .15 ? o.ao : 1, E = g ? [[0, 0], [w, 0], [w, h], [0, h]][i] : [500, 500]; V.push(p[0], p[1], p[2], U[i][0], U[i][1], E[0], E[1], g ? w : 1000, g ? h : 1000, k[0] * t * ao, k[1] * t * ao, k[2] * t * ao); };
    f(0); f(1); f(2); f(0); f(2); f(3); if (o.dua) { f(0); f(2); f(1); f(0); f(3); f(2); }
  }
  /* o.tanpa: huruf sisi yang tidak digambar: a(tas) b(awah) k(iri) n(kanan) d(epan,+z) t(utup belakang,-z) */
  kotak(mat, x0, y0, z0, x1, y1, z1, col, o = {}) {
    const no = o.tanpa || (y0 <= .001 ? 'b' : ''), q = (h, ...a) => no.includes(h) || this.segi(mat, ...a, h === 'a' && o.atas || col, o);
    q('d', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q('t', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    q('n', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q('k', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    q('a', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); q('b', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (o.tepi) { const e = o.tepi; this.kulit(() => this.kotak(mat, x0 - e, y0 - e, z0 - e, x1 + e, y1 + e, z1 + e, '#1c1512', { garis: false, terang: 1, tanpa: '-' })); }
  }
  /* bungkus hitam terbalik = garis luar tebal ala komik */
  kulit(fn) { const L = this.m; this.m = {}; fn(); const N = this.m; this.m = L; for (const k in N) { const a = N[k], V = this.isi(k); for (let i = 0; i < a.length; i += 36) for (const j of [0, 24, 12]) for (let q = 0; q < 12; q++) V.push(a[i + j + q]); } }
  _tri(mat, L, col, o) { const V = this.isi(mat), k = typeof col === 'string' ? warnaRGB(col) : col; for (const [p0, n0, u, v] of L) { const p = this._p(p0); let n = n0; if (this.T) { const m = this.T; n = [m[0] * n0[0] + m[4] * n0[1] + m[8] * n0[2], m[1] * n0[0] + m[5] * n0[1] + m[9] * n0[2], m[2] * n0[0] + m[6] * n0[1] + m[10] * n0[2]]; } const t = o.terang ?? this._t(n) * 1.02; V.push(p[0], p[1], p[2], u || 0, v || 0, 500, 500, 1000, 1000, k[0] * t, k[1] * t, k[2] * t); } }
  /* tabung tegak dari y0 (jari r0) ke y1 (jari r1) */
  tabung(mat, x, y0, z, r0, y1, r1, col, o = {}) {
    const n = o.n || 12, L = [], P = (i, y, r) => { const a = i / n * TAU; return [x + C(a) * r, y, z + S(a) * r]; }, N = i => { const a = i / n * TAU; return [C(a), 0, S(a)]; }, s = o.s || 1;
    for (let i = 0; i < n; i++) { const j = i + 1, u0 = i / n * TAU * r0 / s, u1 = j / n * TAU * r0 / s, v = (y1 - y0) / s; const a = [P(j, y0, r0), N(j), u1, v], b = [P(i, y0, r0), N(i), u0, v], c = [P(i, y1, r1), N(i), u0, 0], d = [P(j, y1, r1), N(j), u1, 0]; L.push(a, b, c, a, c, d); if (r1 > .001 && !o.lubang) L.push([[x, y1, z], [0, 1, 0]], [P(j, y1, r1), [0, 1, 0]], [P(i, y1, r1), [0, 1, 0]]); if (y0 > .01 && r0 > .001) L.push([[x, y0, z], [0, -1, 0]], [P(i, y0, r0), [0, -1, 0]], [P(j, y0, r0), [0, -1, 0]]); }
    this._tri(mat, L, col, o); if (o.tepi) { const e = o.tepi; this.kulit(() => this.tabung(mat, x, y0 - (y0 > .01 ? e : 0), z, r0 + e, y1 + e, r1 + e, '#1c1512', { n, terang: 1 })); }
  }
  /* tabung di antara dua titik sembarang */
  pipa(mat, a, b, r, col, o = {}) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), ry = Math.atan2(d[0], d[2]), rx = Math.acos(clamp(d[1] / l, -1, 1)); this.di(a[0], a[1], a[2], -ry, () => this.tabung(mat, 0, .012, 0, r, l, o.r1 ?? r, col, o), rx); }
  bola(mat, x, y, z, r, col, o = {}) {
    const n = o.n || 10, m = o.m || 7, k = o.k || [1, 1, 1], L = [], P = (i, j) => { const a = i / n * TAU, b = j / m * Math.PI, q = [S(b) * C(a), C(b), S(b) * S(a)]; return [[x + q[0] * r * k[0], y + q[1] * r * k[1], z + q[2] * r * k[2]], q]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); L.push(a, b, c, a, c, d); }
    this._tri(mat, L, col, o); if (o.tepi) { const e = o.tepi; this.kulit(() => this.bola(mat, x, y, z, r + e, '#1c1512', { ...o, tepi: 0, terang: 1 })); }
  }
}

/* ---------- peta gambar partikel & barang ---------- */
const SEL = {}; // nama -> [x, y, lebar, tinggi] dalam atlas 1024
function atlasPartikel() {
  const cv = mkCanvas(2048, 1024), c = cv.getContext('2d'); let X = 0, Y = 0, bh = 0;
  const besar = (n, fn) => sel(n, 256, 256, c => { c.scale(2, 2); fn(c); }), sel = (n, w, h, fn) => { if (X + w > 2048) { X = 0; Y += bh; bh = h; } SEL[n] = [X, Y, w, h]; c.save(); c.beginPath(); c.rect(X + 1, Y + 1, w - 2, h - 2); c.clip(); c.translate(X + w / 2, Y + h / 2); fn(c); c.restore(); X += w; bh = Math.max(bh, h); };
  const bulat = (st) => c => { const g = c.createRadialGradient(0, 0, 1, 0, 0, 62); st.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); };
  const awan = (isi, bay, garis) => c => { const q = [[0, 4, 34], [-27, 8, 25], [27, 8, 25], [-14, -20, 26], [17, -18, 25], [0, 24, 25]]; if (garis) for (const [x, y, r] of q) ell(c, x, y, r + 5, r + 5, garis); for (const [x, y, r] of q) ell(c, x, y, r, r, bay); for (const [x, y, r] of q) ell(c, x - 4, y - 6, r * .8, r * .76, isi); };
  const segi = (n, a, b, ph = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI + ph, r = i % 2 ? b : a * (1 + .14 * S(i * 5.3)); c.lineTo(C(t) * r, S(t) * r); } c.closePath(); };
  sel('asap', 128, 128, bulat([[0, 'rgba(255,255,255,.85)'], [.5, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]));
  besar('awan', awan('#ffffff', '#d9d4dc', INK));
  sel('cahaya', 128, 128, bulat([[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.72)'], [.5, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]));
  besar('api', awan('#ffffff', '#ffc9a0', 'rgba(90,20,10,.9)'));
  /* gumpalan lembut bertekstur untuk api dan asap yang tampak nyata */
  sel('kepul', 256, 256, c => { const g = rng(17), bl = (x, y, r, k, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${k},${a})`); q.addColorStop(.55, `rgba(${k},${a * .55})`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }; for (let i = 0; i < 46; i++) { const a = g() * TAU, r = Math.sqrt(g()) * 62; bl(C(a) * r, S(a) * r, 26 + g() * 26, '205,198,196', .5); } for (let i = 0; i < 60; i++) { const a = g() * TAU, r = Math.sqrt(g()) * 74, x = C(a) * r, y = S(a) * r; bl(x, y, 10 + g() * 20, y < 8 ? '255,255,255' : '92,84,86', .34); } });
  besar('pecah', c => { for (const [a, b, k] of [[60, 33, INK], [54, 29, '#ff7a2a'], [42, 21, '#ffd23f'], [27, 13, '#fffbe6']]) { segi(11, a, b); c.fillStyle = k; c.fill(); } });
  besar('pecahair', c => { for (const [a, b, k] of [[60, 33, INK], [54, 29, '#2f9fe0'], [42, 21, '#9fe2ff'], [27, 13, '#ffffff']]) { segi(11, a, b); c.fillStyle = k; c.fill(); } });
  sel('cincin', 128, 128, c => { c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); });
  sel('garis', 128, 128, c => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, '#fff'); g.addColorStop(1, '#fff'); c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(20, -18, 58, 0); c.quadraticCurveTo(20, 18, -60, 0); c.fillStyle = g; c.fill(); });
  sel('tetes', 128, 128, c => { c.scale(3.4, 3.4); tetes(c, 0, 2, 10); });
  sel('hati', 128, 128, c => heart(c, 0, 0, 40, true, '#ff5a8a'));
  sel('hatiungu', 128, 128, c => heart(c, 0, 0, 40, true, '#b06adf'));
  sel('bintang', 128, 128, c => { segi(5, 52, 24, -Math.PI / 2); fs(c, '#ffd23f', 6); });
  sel('bulu', 128, 128, c => { c.rotate(-.5); c.beginPath(); c.moveTo(-48, 0); c.quadraticCurveTo(0, -34, 48, 0); c.quadraticCurveTo(0, 26, -48, 0); fs(c, '#fffaf0', 5); line(c, -52, 0, 26, 0, 3); });
  sel('puing', 128, 128, c => poly(c, [[-44, -22], [30, -34], [46, 18], [-16, 36]], '#ffffff', 7));
  sel('noda', 128, 128, c => { const g = rng(5); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 30 + g() * 14 + (i % 4 === 0 ? 16 : 0); c.lineTo(C(a) * r, S(a) * r); } c.fill(); for (let i = 0; i < 7; i++) { const a = g() * TAU; ell(c, C(a) * 52, S(a) * 52, 3 + g() * 4, 3 + g() * 4, '#fff'); } });
  sel('bayang', 128, 128, bulat([[0, 'rgba(20,10,30,.75)'], [.55, 'rgba(20,10,30,.42)'], [1, 'rgba(20,10,30,0)']]));
  sel('pair', 128, 128, c => { ell(c, 4, 0, 44, 30, '#2b8fd6', 6); ell(c, 0, -6, 34, 18, '#8fe0f7'); ell(c, -12, -12, 10, 6, '#fff'); });
  sel('pkopi', 128, 128, c => { ell(c, 4, 0, 44, 30, '#5b3218', 6); ell(c, 0, -6, 34, 18, '#a0623a'); ell(c, -12, -12, 10, 6, '#f2d7b0'); });
  sel('psendal', 128, 128, c => drawSandal(c, 1.6));
  sel('pkaret', 128, 128, c => { for (const [w, k] of [[17, INK], [9, '#ff4f86']]) { c.beginPath(); c.ellipse(0, 0, 40, 24, .3, 0, TAU); c.lineWidth = w; c.strokeStyle = k; c.stroke(); } });
  sel('pgabus', 128, 128, c => { rr(c, -34, -22, 68, 44, 10); fs(c, '#d9b283', 7); for (const [x, y] of [[-14, -6], [8, 6], [16, -8]]) ell(c, x, y, 5, 4, '#a97c4c'); });
  sel('pjitu', 128, 128, c => { ell(c, 0, 0, 24, 24, '#ff6b5e', 7); ell(c, -7, -8, 8, 6, '#ffe0dc'); });
  sel('pbantal', 128, 128, c => { c.beginPath(); c.moveTo(-50, -34); c.quadraticCurveTo(0, -48, 50, -34); c.quadraticCurveTo(42, 0, 50, 34); c.quadraticCurveTo(0, 48, -50, 34); c.quadraticCurveTo(-42, 0, -50, -34); fs(c, '#fff7e6', 7); for (const x of [-20, 0, 20]) line(c, x, -30, x * .9, 30, 5, '#8b5fbf'); });
  sel('pbusa', 128, 128, c => { ell(c, 0, 0, 46, 46, 'rgba(190,235,255,.55)', 5); c.beginPath(); c.arc(0, 0, 36, 3.4, 4.6); c.lineWidth = 8; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); ell(c, 18, 18, 7, 7, '#ffb8dc'); });
  besar('bibir', c => drawLips(c, 1.32));
  sel('seru', 128, 128, c => { rr(c, -13, -52, 26, 66, 10); fs(c, '#ff3b45', 7); ell(c, 0, 38, 15, 15, '#ff3b45', 7); });
  /* barang penambah stamina */
  sel('kopi', 128, 128, c => { poly(c, [[-32, -26], [32, -26], [24, 46], [-24, 46]], '#fff6e4', 6); poly(c, [[-29, -4], [29, -4], [26, 24], [-26, 24]], '#8a5432', 4); rr(c, -37, -38, 74, 15, 6); fs(c, '#5b3218', 6); heart(c, 0, 10, 10, true, '#ffd9b0'); for (const x of [-12, 10]) { c.beginPath(); c.moveTo(x, -42); c.quadraticCurveTo(x + 9, -50, x, -60); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); } });
  sel('gorengan', 128, 128, c => { ell(c, 0, 34, 54, 17, '#fbf7ee', 6); ell(c, 0, 30, 40, 10, '#e8dfcd'); for (const [x, y, r, k] of [[-22, 14, -.3, '#e09a3a'], [22, 14, .4, '#d58a2c'], [0, -8, .1, '#eeb04c']]) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.moveTo(-28, 8); c.bezierCurveTo(-32, -20, 26, -26, 30, 4); c.quadraticCurveTo(4, 20, -28, 8); fs(c, k, 5); for (const [a, b] of [[-12, -4], [4, -8], [14, 0]]) ell(c, a, b, 4, 3, '#a8641c'); c.restore(); } line(c, 26, -26, 38, -46, 9); line(c, 26, -26, 38, -46, 5, '#5aa64a'); });
  sel('keripik', 128, 128, c => { poly(c, [[-34, -44], [34, -44], [38, 48], [-38, 48]], '#d63d32', 6); poly(c, [[-34, -44], [34, -44], [35, -30], [-35, -30]], '#ffd23f', 4); ell(c, 0, 8, 25, 20, '#fff6dc', 4); ell(c, -5, 8, 12, 8, '#f0b33c', 3, .4); ell(c, 8, 12, 11, 7, '#f7c95a', 3, -.3); });
  sel('donat', 128, 128, c => { ell(c, 0, 8, 48, 34, '#c98a4a', 6); ell(c, 0, 0, 44, 28, '#ff8fb8', 4); ell(c, 0, 0, 14, 8, '#7a4a24', 4); const g = rng(3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.translate(C(a) * 29, S(a) * 18); c.rotate(g() * 6); c.fillStyle = ['#fff', '#ffe14d', '#6fd0ff'][i % 3]; c.fillRect(-5, -2, 10, 4); c.restore(); } });
  sel('teh', 128, 128, c => { rr(c, -20, -30, 40, 82, 10); fs(c, '#a9551d', 6); rr(c, -11, -54, 22, 26, 5); fs(c, '#c9742b', 5); rr(c, -14, -60, 28, 11, 4); fs(c, '#e5342a', 5); rr(c, -20, -8, 40, 30, 2); fs(c, '#fff6dc', 4); text(c, 'TEH', 0, 8, 22, { w: 800, col: '#2f7d47' }); });
  sel('masker', 128, 128, c => { for (const m of [-1, 1]) { c.beginPath(); c.arc(m * 40, 0, 17, 0, TAU); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); } c.beginPath(); c.moveTo(-42, -20); c.quadraticCurveTo(0, -36, 42, -20); c.quadraticCurveTo(40, 24, 0, 34); c.quadraticCurveTo(-40, 24, -42, -20); fs(c, '#6cc4ea', 6); for (const y of [-8, 4, 16]) line(c, -28, y, 28, y, 4, '#d8f2ff'); });
  /* benda yang bisa diledakkan */
  sel('galon', 128, 192, c => { rr(c, -34, -6, 68, 92, 8); fs(c, '#f4f1ea', 6); rr(c, -24, 14, 48, 26, 5); fs(c, '#3a4150', 5); ell(c, -10, 26, 6, 6, '#e5342a', 3); ell(c, 10, 26, 6, 6, '#3f97c8', 3); rr(c, -31, -86, 62, 76, 14); fs(c, '#5cb8ec', 6); for (const y of [-68, -52, -36]) line(c, -26, y, 26, y, 4, '#a9ddf5'); rr(c, -24, -78, 12, 58, 6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); });
  sel('apar', 128, 192, c => { rr(c, -25, -34, 50, 120, 18); fs(c, '#e0322e', 6); rr(c, -18, -24, 10, 96, 5); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); rr(c, -21, 6, 42, 36, 3); fs(c, '#fff6dc', 4); text(c, 'APAR', 0, 25, 17, { w: 800, col: '#b3262e' }); rr(c, -11, -56, 22, 24, 4); fs(c, '#2b2d34', 5); c.beginPath(); c.moveTo(-8, -52); c.lineTo(28, -70); c.moveTo(-8, -46); c.quadraticCurveTo(-48, -40, -36, 10); for (const [w, k] of [[14, INK], [7, '#3a3d46']]) { c.lineWidth = w; c.strokeStyle = k; c.lineCap = 'round'; c.stroke(); } });
  for (const [n, k] of [['rrudal', 'rudal'], ['spk', 'spk'], ['kopibasi', 'kopi']]) sel(n, 128, 128, c => GBR_R[k](c));
  sel('monster', 256, 256, c => bibirMonster(c, 0, 0, 1.02, .95, 1));
  sel('putih', 32, 32, c => { c.fillStyle = '#fff'; c.fillRect(-16, -16, 32, 32); });
  return cv;
}

/* ---------- penggambar ---------- */
const D3 = {
  ok: null, gl: null, cv: null, hidup: false, cam: { x: 0, y: 1.62, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 1.02 }, vp: null, kabut: [.91, .88, .83], warna: [1, 1, 1], kilat: [], jar: {}, tek: {},
  mulai() {
    if (this.ok !== null) return this.ok; const cv = this.cv = mkCanvas(640, 360), O = { alpha: false, antialias: KUAL < 2, depth: true, powerPreference: 'high-performance' }; let gl = null; try { gl = cv.getContext('webgl', O) || cv.getContext('experimental-webgl', O); } catch (e) { }
    if (!gl) return this.ok = false; this.gl = gl; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.hidup = false; }); cv.addEventListener('webglcontextrestored', () => { this.pasang(); });
    this.pasang(); return this.ok = true;
  },
  prog(v, f, tetap) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } if (tetap) tetap.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const o = { p, u: {}, a: {} }; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i).name.replace('[0]', ''); o.u[q] = gl.getUniformLocation(p, q); } const m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES) || 0; for (let i = 0; i < m; i++) { const q = gl.getActiveAttrib(p, i).name; o.a[q] = gl.getAttribLocation(p, q); } return o; },
  pasang() {
    const gl = this.gl, der = gl.getExtension('OES_standard_derivatives'), an = this.an = gl.getExtension('EXT_texture_filter_anisotropic');
    this.pD = this.prog(`attribute vec3 p;attribute vec2 u;attribute vec4 e;attribute vec3 w;uniform mat4 vp;varying vec3 P;varying vec2 U;varying vec4 E;varying vec3 Wn;void main(){P=p;U=u;E=e;Wn=w;gl_Position=vp*vec4(p,1.);}`,
      `${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}precision highp float;uniform sampler2D tx,lm;uniform vec3 mata,kab,tin;uniform vec4 lam;uniform vec4 kp[3];uniform vec3 kc[3];varying vec3 P;varying vec2 U;varying vec4 E;varying vec3 Wn;
void main(){vec4 t=texture2D(tx,U);if(t.a<.4)discard;vec3 c=t.rgb*Wn;float d=length(P-mata)*lam.w;if(lam.x>.5)c*=texture2D(lm,P.xz/vec2(${KW}.,${KD}.)).rgb*1.42;
${der ? 'vec2 f=fwidth(E.xy)+1e-5,q=min(E.xy,E.zw-E.xy)/f;float s=min(E.z/f.x,E.w/f.y),k=(1.-smoothstep(.55,1.75,min(q.x,q.y)))*smoothstep(5.,18.,s)*clamp(1.2-d/26.,.12,.86);c=mix(c,vec3(.1,.075,.07),k);' : ''}
if(lam.y<.5){c*=tin;for(int i=0;i<3;i++){vec3 r=P-kp[i].xyz;c+=(c+.05)*kc[i]*kp[i].w/(1.+dot(r,r)*.55);}c=mix(c,kab*tin,(1.-exp(-d*.026))*.62);}else c*=mix(tin,vec3(1.),lam.z);
float mx=max(c.r,max(c.g,c.b));if(mx>.9)c*=(.9+(1.-exp((.9-mx)*1.4))*.16)/mx;gl_FragColor=vec4(c,1.);}`);
    this.pT = {}; this.pK = this.prog(VK_KERTAS,
      `precision mediump float;uniform sampler2D tx;uniform vec3 kab;uniform float bts;varying vec2 U;varying vec4 Wn;varying float Fg;void main(){vec4 t=texture2D(tx,U);if(t.a<bts)discard;vec4 c=t*Wn;c.rgb=mix(c.rgb,kab*c.a,Fg);gl_FragColor=c;}`, ['p', 'u', 'w', 'f']);
    this.tek = {}; this.jar = {}; this.bufK = gl.createBuffer(); this.arr = new Float32Array(10 * 6 * 1100); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.tek.atlas = this.tekstur(atlasPartikel(), { mip: true }); this.hidup = true; for (const f of this.ulang) f();
  },
  ulang: [], // dipanggil lagi bila konteks grafis hilang lalu kembali
  tekstur(src, o = {}) { const gl = this.gl, t = o.t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (o.t && t.lebar === src.width && t.tinggi === src.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); /* ukuran sama: isi ulang tanpa memesan memori baru */ else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); t.lebar = src.width; t.tinggi = src.height; } if (!o.t) { const w = o.ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (o.mip && this.an) gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, KUAL > 1 ? 2 : 8); } if (o.mip) gl.generateMipmap(gl.TEXTURE_2D); return t; },
  /* unggah jaring; bahan[nama] = { tek, lm, nyala, pudar } */
  simpan(nama, jr) { const gl = this.gl, L = {}; for (const k in jr.m) { const b = gl.createBuffer(), q = nama === 'kantor' && jr.m[k].length > 36 * 60 ? this.petak(jr.m[k]) : null; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, q ? q.d : new Float32Array(jr.m[k]), gl.STATIC_DRAW); L[k] = { b, n: jr.m[k].length / 12, ptk: q && q.L }; } this.jar[nama] = L; },
  /* kelompokkan segitiga per petak 8 x 8 meter supaya bagian di luar pandangan tidak ikut digambar */
  petak(a) {
    const n = a.length / 36, U = 8, M = new Map(); for (let i = 0; i < n; i++) { const o = i * 36, x = (a[o] + a[o + 12] + a[o + 24]) / 3, z = (a[o + 2] + a[o + 14] + a[o + 26]) / 3, k = Math.floor(z / U) * 64 + Math.floor(x / U); let q = M.get(k); if (!q) M.set(k, q = []); q.push(o); }
    const d = new Float32Array(a.length), L = []; let p = 0; for (const [, q] of [...M].sort((a, b) => a[0] - b[0])) { const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], i = p / 12; for (const o of q) { for (let j = 0; j < 36; j++) { const v = d[p++] = a[o + j], s = j % 12; if (s < 3) { if (v < B[s]) B[s] = v; if (v > B[s + 3]) B[s + 3] = v; } } } L.push({ i, n: q.length * 3, B }); } return { d, L };
  },
  /* kotak di luar salah satu bidang pandang kamera tidak perlu digambar */
  tampakKotak(B, m) { const x = [B[0], B[3]], y = [B[1], B[4]], z = [B[2], B[5]]; let kr = 0, kn = 0, bw = 0, at = 0, dk = 0; for (let i = 0; i < 8; i++) { const a = x[i & 1], b = y[i >> 1 & 1], c = z[i >> 2], w = m[3] * a + m[7] * b + m[11] * c + m[15], X = m[0] * a + m[4] * b + m[8] * c + m[12], Y = m[1] * a + m[5] * b + m[9] * c + m[13]; if (X < -w) kr++; if (X > w) kn++; if (Y < -w) bw++; if (Y > w) at++; if (w < .02) dk++; } return !(kr === 8 || kn === 8 || bw === 8 || at === 8 || dk === 8); },
  bahan: { putih: {}, beton: {}, lantai: { lm: 1 }, karpet: { lm: 1 }, kayu: {}, dinding: {}, buram: {}, papan: {}, foto: {}, galeri: {}, slide: { nyala: 1, sisa: .5 }, daun: {}, layar: { nyala: 1, tek: 'papan', sisa: .55 }, lampu: { nyala: 1, tek: 'putih', sisa: .5 }, kota: { nyala: 1, sisa: 0 } },
  _jaring(L, vp, jarak = 1) {
    const gl = this.gl, p = this.pD, a = p.a, on = [a.p, a.u, a.e, a.w]; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.vp, false, vp); on.forEach(i => gl.enableVertexAttribArray(i));
    gl.uniform3f(p.u.mata, this.cam.x, this.cam.y, this.cam.z); gl.uniform3fv(p.u.kab, this.kabut); gl.uniform3fv(p.u.tin, this.warna); gl.uniform1i(p.u.tx, 0); gl.uniform1i(p.u.lm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tek.lm || this.tek.putih); gl.activeTexture(gl.TEXTURE0);
    const kp = new Float32Array(12), kc = new Float32Array(9); this.kilat.slice(-3).forEach((k, i) => { kp.set([k.x, k.y, k.z, k.i], i * 4); kc.set(k.c, i * 3); }); if (!jarak) this.kilat.slice(-3).forEach((k, i) => kp.set([0, .1, -.55, k.laras ? k.i * .35 : k.i * .12], i * 4)); gl.uniform4fv(p.u.kp, kp); gl.uniform3fv(p.u.kc, kc);
    for (const k in L) { const q = L[k], b = this.bahan[k]; if (!b) continue; gl.bindTexture(gl.TEXTURE_2D, this.tek[b.tek || k] || this.tek.putih); gl.uniform4f(p.u.lam, b.lm ? 1 : 0, b.nyala ? 1 : 0, b.sisa || 0, jarak); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.vertexAttribPointer(a.p, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(a.u, 2, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(a.e, 4, gl.FLOAT, false, 48, 20); gl.vertexAttribPointer(a.w, 3, gl.FLOAT, false, 48, 36); if (!q.ptk) gl.drawArrays(gl.TRIANGLES, 0, q.n); else { let a = -1, n = 0; for (const s of q.ptk) if (this.tampakKotak(s.B, vp)) { if (a >= 0 && a + n === s.i) n += s.n; else { if (n) gl.drawArrays(gl.TRIANGLES, a, n); a = s.i; n = s.n; } } if (n) gl.drawArrays(gl.TRIANGLES, a, n); } }
    on.forEach(i => gl.disableVertexAttribArray(i));
  },
  n: 0,
  /* masukkan satu segi empat ke tumpukan gambar kertas: pusat, dua sumbu setengah ukuran, potongan gambar, warna + pengali tembus */
  kertas(px, py, pz, ax, ay, az, bx, by, bz, uv, r, g, b, a, tambah = 0, fog = 0) {
    const A = this.arr; if ((this.n + 6) * 10 > A.length) return; let i = this.n * 10; const [u0, v0, u1, v1] = uv, al = a * (1 - tambah), V = (sx, sy, u, v) => { A[i++] = px + ax * sx + bx * sy; A[i++] = py + ay * sx + by * sy; A[i++] = pz + az * sx + bz * sy; A[i++] = u; A[i++] = v; A[i++] = r * a; A[i++] = g * a; A[i++] = b * a; A[i++] = al; A[i++] = fog; };
    V(-1, -1, u0, v1); V(1, -1, u1, v1); V(1, 1, u1, v0); V(-1, -1, u0, v1); V(1, 1, u1, v0); V(-1, 1, u0, v0); this.n += 6;
  },
  uvSel(n) { const q = SEL[n]; return q.uv ||= [(q[0] + 1) / 2048, (q[1] + 1) / 1024, (q[0] + q[2] - 1) / 2048, (q[1] + q[3] - 1) / 1024]; },
  /* TIMBUL: tokoh komik diberi isi. Tinggi permukaan ditaksir dari bentuk dan garis tintanya, lalu disinari seperti benda bulat:
     sisi terang, sisi teduh, cahaya tepi, dan kilap (n = jumlah contoh per lingkaran). Kepala (wa, wb = pusat dan jari-jari)
     disinari sebagai satu bulatan mulus, supaya garis mata, hidung, dan pipi tidak terbaca sebagai cekungan */
  progT(n) { return this.pT[n] ||= this.prog(VK_KERTAS, `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tx,hm;uniform vec3 kab,ch;uniform float bts,kuat;uniform vec4 rl,wa,wb;varying vec2 U;varying vec4 Wn;varying float Fg;
float tg(vec2 q){vec4 s=texture2D(hm,q);return s.a*(.4+.6*smoothstep(.05,.6,dot(s.rgb,vec3(.5,.6,.4))));}
void main(){vec4 t=texture2D(tx,U);if(t.a<bts)discard;vec2 r=rl.xy,g=vec2(0.),e=vec2(0.);vec2 pa=(U-wa.xy)/wa.zw,pb=(U-wb.xy)/wb.zw;float da=length(pa),db=length(pb),w=1.-smoothstep(.88,1.14,min(da,db));vec2 p=da<db?pa:pb;
for(int i=0;i<${n};i++){float a=(float(i)+.25)*${(Math.PI * 2 / n).toFixed(5)};vec2 d=vec2(cos(a),sin(a));g+=d*texture2D(hm,U+d*r*24.).a;}
for(int i=0;i<${n};i++){float a=float(i)*${(Math.PI * 2 / n).toFixed(5)};vec2 d=vec2(cos(a),sin(a));e+=d*tg(U+d*r*9.);}
g*=${(2 / n).toFixed(5)};e*=${(2 / n).toFixed(5)};vec2 m=g*1.05+e*.95;vec3 N=normalize(mix(normalize(vec3(-m.x*rl.w,m.y,.62)),normalize(vec3(p.x*.62,-p.y*.5,1.)),w));
float l=dot(N,ch),s=1.-N.z,tp=max(0.,dot(N.xy,-normalize(ch.xy+1e-4)));vec3 k=mix(vec3(.5,.47,.66),vec3(1.16,1.13,1.05),smoothstep(-.3,.86,l));k=mix(k,mix(vec3(.9,.86,.87),vec3(1.08,1.065,1.02),smoothstep(.15,.9,l)),w);
vec3 c=t.rgb*mix(vec3(1.),k,kuat);float gl=pow(max(0.,dot(N,normalize(ch+vec3(0.,0.,1.)))),26.)*smoothstep(.12,.5,s)*(1.-w);
c+=(vec3(1.,.97,.9)*gl*.2+vec3(.34,.5,.72)*tp*tp*s*mix(.55,.3,w))*t.a*kuat*smoothstep(.1,.4,dot(t.rgb,vec3(.5)));
vec4 o=vec4(min(c,vec3(t.a)),t.a)*Wn;o.rgb=mix(o.rgb,kab*o.a,Fg);gl_FragColor=o;}`, ['p', 'u', 'w', 'f']); },
  /* salinan kecil gambar tokoh: sudah halus dengan sendirinya, dipakai menaksir tinggi permukaan */
  peta(src, w, h, t) { const g = kanvasGores(w, h), c = g.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = KUAL > 1 ? 'low' : 'medium'; c.drawImage(src, 0, 0, w, h); return this.tekstur(g.cv, { t }); },
  surya: [-.46, .72, .5], // arah datangnya cahaya di dunia
  sinari(f = 1) { const L = this.surya, n = this.kn, h = Math.hypot(this.dp[0], this.dp[2]) || 1; let x = L[0] * n[0] + L[2] * n[2], z = -(L[0] * this.dp[0] + L[2] * this.dp[2]) / h; x = Math.abs(x) < .3 ? .3 * (x < 0 ? -1 : 1) : x; z = Math.max(.42, z); const l = Math.hypot(x, L[1], z); return [x / l * f, L[1] / l, z / l]; },
  _kertas(L) { // L = [[tekstur, awal, jumlah, batas]]
    const gl = this.gl, p = this.pK, a = p.a, on = [a.p, a.u, a.w, a.f]; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.vp, false, this.vp); const kb = [this.kabut[0] * this.warna[0], this.kabut[1] * this.warna[1], this.kabut[2] * this.warna[2]]; gl.uniform3fv(p.u.kab, kb); gl.uniform1i(p.u.tx, 0); let kini = p; const pt = L.some(q => q[5]) ? this.progT([10, 8, 6, 4][KUAL]) : null; if (pt) { gl.useProgram(pt.p); gl.uniformMatrix4fv(pt.u.vp, false, this.vp); gl.uniform3fv(pt.u.kab, kb); gl.uniform1i(pt.u.tx, 0); gl.uniform1i(pt.u.hm, 1); gl.uniform3fv(pt.u.ch, this.sinari()); gl.useProgram(p.p); } gl.bindBuffer(gl.ARRAY_BUFFER, this.bufK); gl.bufferData(gl.ARRAY_BUFFER, this.arr.subarray(0, this.n * 10), gl.DYNAMIC_DRAW); on.forEach(i => gl.enableVertexAttribArray(i));
    gl.vertexAttribPointer(a.p, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(a.u, 2, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(a.w, 4, gl.FLOAT, false, 40, 20); gl.vertexAttribPointer(a.f, 1, gl.FLOAT, false, 40, 36);
    for (const [t, i, n, b, tulis, rl] of L) if (n) { const P = rl ? pt : p; if (P !== kini) { gl.useProgram(P.p); kini = P; } gl.depthMask(!!tulis); gl.uniform1f(P.u.bts, b); if (rl) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rl.h); gl.activeTexture(gl.TEXTURE0); gl.uniform4f(P.u.rl, rl.x, rl.y, rl.k || 0, rl.f || 1); gl.uniform1f(P.u.kuat, rl.s ?? 1); gl.uniform4fv(P.u.wa, rl.wa || JAUH_K); gl.uniform4fv(P.u.wb, rl.wb || JAUH_K); } gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLES, i, n); } gl.depthMask(true); on.forEach(i => gl.disableVertexAttribArray(i));
  },
  fogDi: d => D3.pekat ? 1 - Math.exp(-Math.pow(d * D3.pekat / 2.4, 1.35) * 1.55) : (1 - Math.exp(-d * .026)) * .62,
  aturCam() { const k = this.cam, cy = C(k.yaw), sy = S(k.yaw), cp = C(k.pitch), sp = S(k.pitch); this.kn = [cy, 0, sy]; this.dp = [sy * cp, sp, -cy * cp]; this.at = [-sy * sp, cp, cy * sp]; let v = M4.kali(M4.rx(-k.pitch), M4.kali(M4.ry(k.yaw), M4.geser(-k.x, -k.y, -k.z))); if (k.roll) v = M4.kali(M4.rz(k.roll), v); this.pj = M4.persp(k.fov, W / H, this.dekat || .06, this.jauh || 130); this.vp = M4.kali(this.pj, v); },
  layar(x, y, z) { const m = this.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15], X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13]; return [W / 2 + X / Math.abs(w) * W / 2, H / 2 - Y / Math.abs(w) * H / 2, w]; },
  /* gambar satu bingkai. o: { tokoh:[Tokoh], partikel, noda, senjata:{jaring, m} } */
  gambar(o) {
    if (!this.hidup) return; const gl = this.gl, k = KUAL > 2 ? .62 : KUAL > 1 ? .8 : 1, w = Math.min(cv.width, Math.max(640, Math.round(cv.width * k))), h = Math.round(w * cv.height / cv.width); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.aturCam();
    gl.viewport(0, 0, w, h); gl.clearColor(...this.kabut.map((q, i) => q * this.warna[i]), 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    this._jaring(this.jar.kantor, this.vp); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.n = 0; const L = [], T = this.tek.atlas, awal = () => this.n; let a = awal(); if (o.kaca) o.kaca(this); L.push([T, a, this.n - a, .002]); a = awal(); if (o.noda) o.noda(this); L.push([T, a, this.n - a, .002]);
    const Tk = (o.tokoh || []).filter(t => t.siapGambar(this)); for (const t of Tk) if (t.jatuh !== false) { a = awal(); t.bayang(this); L.push([t.tek, a, this.n - a, .3]); } for (const t of Tk) { a = awal(); t.kertas(this); L.push([t.tek, a, this.n - a, .22, true, t.timbul()]); }
    a = awal(); if (o.partikel) o.partikel(this); L.push([T, a, this.n - a, .004]); this._kertas(L);
    if (o.senjata) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); const P = M4.persp(.82, W / H, .02, 10); this._jaring(this.jar[o.senjata.jaring], M4.kali(P, o.senjata.m), 0); this.pS = M4.kali(P, o.senjata.m); }
  },
  senjataKeLayar(p) { const m = this.pS, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [W / 2 + (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * W / 2, H / 2 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * H / 2]; }
};

/* ============================================================
   TOKOH: karakter komik (Rig) sebagai papan di dunia 3D
   ============================================================ */
const JAUH_K = [9, 9, 1, 1]; // tanpa kepala
const SAT = 218; // satuan rangka per meter
const GORES_CPU = true; // kanvas CPU: waktunya merata di semua browser, tanpa lonjakan sinkronisasi GPU
const _gores = {}; // kanvas bersama untuk menggambar tokoh sebelum diunggah
function kanvasGores(w, h) { const k = w + 'x' + h; return _gores[k] ||= (() => { const cv = mkCanvas(w, h); return { cv, c: cv.getContext('2d', { willReadFrequently: GORES_CPU }) }; })(); }
class Tokoh {
  constructor(look, o = {}) { this.look = look; this.rig = new Rig(look); this.x = this.z = this.y = 0; this.hadap = 0; this.anim = 'idle'; this.sp = 0; this.basah = 0; this.merah = 0; this.opsi = {}; this.tampak = true; this.umur = 9; this.sisi = 1; this.tinggi = 1.72 * (look.h || 1); this.luas = look.cape ? [760, 760, 380, 690] : [480, 540, 240, 495]; Object.assign(this, o); this.rig.play(this.anim); this.rig.snap(); }
  /* arah hadap diterjemahkan menjadi tampak samping / depan / belakang */
  langkah(dt) { const k = D3, r = this.rig, s = k.kn ? S(this.hadap) * k.kn[0] - C(this.hadap) * k.kn[2] : 1, m = k.dp ? S(this.hadap) * k.dp[0] - C(this.hadap) * k.dp[2] : -1; if (Math.abs(s) > .12) this.sisi = Math.sign(s); this.belakang = m > (this.belakang ? .45 : .62); const lama = r.d; r.play(this.anim); r.update(dt, this.sp * SAT * .62, null); r.d = damp(lama, this.sisi * clamp(Math.abs(s) * 1.25, .3, 1), 12, dt); this.basah = Math.max(0, this.basah - dt / 26); this.merah = Math.max(0, this.merah - dt * 1.6); this.umur += dt; }
  jarak(k) { return Math.hypot(this.x - k.cam.x, this.z - k.cam.z); }
  siapGambar(k) { if (!this.tampak) return false; const dx = this.x - k.cam.x, dz = this.z - k.cam.z, d = Math.hypot(dx, dz); this.d = d; if (d < .15 || d > 1.6 && dx * k.dp[0] + dz * k.dp[2] < -.6) return false; return !!this.tek; }
  /* gambar ulang posenya lalu unggah; dipanggil bergiliran agar ringan */
  lukis(k) {
    const d = (this.d ?? this.jarak(k)) / (this.skala || 1), hp = KUAL > 1 ? .74 : 1, q = this.tajam ? this.tajam * [1, .9, .74, .6][KUAL] : (d < 2.6 ? .78 : d < 7 ? .48 : .28) * hp, L = this.duo ? DUO : this.luas, w = Math.ceil(L[0] * q / 16) * 16, h = Math.ceil(L[1] * q / 16) * 16, g = kanvasGores(w, h), c = g.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(w / L[0], 0, 0, h / L[1], 0, 0);
    KEPALA.length = 0; if (this.duo) gbrDuo(c, this, this.duo); else {
      const o = { ...this.opsi, shadow: false, back: this.belakang, lod: q < .4 }; if (this.look.cape && !this.opsi.polos) auraHitam(c, L[2], L[3], .92, this.rig); if (this.jagoan && this.belakang) { Punggung.gambar(c, this.rig, this.look, L[2], L[3], this.blk || {}); if (this.basah > .02) { c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, L[3] - 460, 0, L[3] - 180); g.addColorStop(0, `rgba(110,190,235,${.5 * Math.min(1, this.basah * 1.6)})`); g.addColorStop(1, 'rgba(110,190,235,0)'); c.fillStyle = g; c.fillRect(0, 0, L[0], L[1]); c.restore(); } } else { if (!this.look.cape) o.kep = this.jagoan ? .74 : .86; this.rig.draw(c, L[2], L[3], 1, o); if (this.basah > .02) gbrBasah(c, L, this.rig, this.basah); } }
    if (this.merah > .02) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(${this.putihan ? '255,255,255' : '255,24,36'},${this.merah * .7})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
    this.kpl = kepalaUv(w, h); this.tek = k.tekstur(g.cv, { t: this.tek }); this.umur = 0; this.lb = L; this.tkH = k.peta(g.cv, L[0] >> 3, L[1] >> 3, this.tkH);
  }
  /* ukuran satuan rangka pada gambarnya + letak kepala */
  timbul() { const L = this.lb, q = this._tb ||= {}; q.x = 1 / L[0]; q.y = 1 / L[1]; [q.wa, q.wb] = this.kpl; q.h = this.tkH; return q; }
  /* bayangan badan rebah di lantai: gambar yang sama, digelapkan, condong menjauhi cahaya */
  bayang(k) { const L = this.lb; if (this.putar || KUAL > 2 && this.d > 9) return; const q = (this.duo ? 1 : this.skala || 1) / SAT / 2, w = L[0] * q * (this.gemuk || 1), h = L[1] * q * .62, n = k.kn, m = Math.hypot(k.dp[0], k.dp[2]) || 1, u = k.sinari(), dx = k.dp[0] / m * .8 - n[0] * Math.sign(u[0]) * .6, dz = k.dp[2] / m * .8 - n[2] * Math.sign(u[0]) * .6, b = L[3] * q * 1.24 - h, a = .34 * clamp(1.25 - (this.y || 0) * .5, 0, 1) * clamp(1.5 - this.d / 16); if (a > .02) k.kertas(this.x + dx * b, .02, this.z + dz * b, n[0] * w, 0, n[2] * w, dx * h, 0, dz * h, [0, 0, 1, 1], .03, .02, .06, a, 0, 0); }
  kertas(k) { const L = this.lb, q = (this.duo ? 1 : this.skala || 1) / SAT / 2, w = L[0] * q * (this.gemuk || 1), h = L[1] * q, b = L[3] * q * 2 - h, r = this.putar || 0, s = S(r), o = C(r), f = k.fogDi(this.d), t = k.warna; /* putar = berputar di kaki (tawanan tergantung), skala = monster besar */ k.kertas(this.x - k.kn[0] * s * b, this.y + o * b, this.z - k.kn[2] * s * b, k.kn[0] * w * o, s * w, k.kn[2] * w * o, -k.kn[0] * h * s, h * o, -k.kn[2] * h * s, [0, 0, 1, 1], t[0], t[1], t[2], 1, 0, f); }
}
/* giliran menggambar ulang: yang dekat dan yang lama tidak diperbarui didahulukan */
function giliranLukis(L, wajib) { const k = D3, m = [4, 3, 2, 1][KUAL], q = L.filter(t => t.tampak && !(t.jagoan && t.tek && KUAL > 1 && !wajib && FRAME % 2)).map(t => { const d = t.d = t.jarak(k), dx = t.x - k.cam.x, dz = t.z - k.cam.z, dpn = !k.dp || d < 1.6 || dx * k.dp[0] + dz * k.dp[2] > d * .5; return [!t.tek ? 1e3 / (d + 1) : dpn ? t.umur * (t.jagoan ? 200 : t.utama ? 4 : 1) / (1 + d * .16) : 0, t]; }).filter(a => a[0] > 0).sort((a, b) => b[0] - a[0]); const t0 = performance.now(), batas = KUAL > 1 ? 4 : 5; for (let i = 0; i < q.length && (wajib || i < m); i++) { if (i && !wajib && performance.now() - t0 > batas) break; q[i][1].lukis(k); } }

/* basah kuyup: rambut lepek mengilap, baju lembap, dan air liur menetes */
function gbrBasah(c, L, r, b) {
  const h = headLocal(r), d = r.d < 0 ? -1 : 1, x = L[2] + h[0] * d, y = L[3] + h[1], t = r.t, a = Math.min(1, b * 1.6); c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, y - 60, 0, y + 190); g.addColorStop(0, `rgba(96,176,226,${.6 * a})`); g.addColorStop(.35, `rgba(110,190,235,${.42 * a})`); g.addColorStop(1, 'rgba(110,190,235,0)'); c.fillStyle = g; c.fillRect(x - 118, y - 90, 236, 300);
  c.globalAlpha = a; for (const [q, w, l, s] of [[-24, -30, 11, -.5], [8, -38, 14, -.2], [-30, 40, 9, .3], [22, 64, 13, .2], [-10, 88, 10, .1]]) { c.beginPath(); c.ellipse(x + q, y + w, l * .42, l, s, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); } c.restore();
  c.save(); c.globalAlpha = a; for (const [q, l] of [[-34, 30], [-14, 42], [12, 36], [33, 26]]) { const z = l + S(t * 2 + q) * 5; c.beginPath(); c.moveTo(x + q - 6, y + 12); c.quadraticCurveTo(x + q - 3, y + 12 + z * .6, x + q, y + 12 + z); c.quadraticCurveTo(x + q + 4, y + 12 + z * .5, x + q + 6, y + 12); c.fillStyle = 'rgba(190,232,250,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3f86a8'; c.stroke(); }
  for (let i = 0; i < 6; i++) { const u = (t * 1.1 + i * .37) % 1, q = [-40, 30, -8, 44, -26, 16][i]; tetes(c, x + q, y + 36 + u * u * 250, 7 * (1 - u * .3)); } c.restore();
}

/* ============================================================
   JURUS KOKOP: bibir membesar dan memanjang, menelan kepala korban
   u = 0..1. Kepala masuk ke bibir, disedot, lalu lepas basah kuyup.
   ============================================================ */
const DUO = [1000, 900, 500, 830];
function gbrDuo(c, a, q) {
  const m = q.sisi || 1, k = a.rig, w = q.korban.rig, X = DUO[2], Y = DUO[3], u = q.u, kd = k.d, wd = w.d; c.save(); if (m < 0) { c.translate(DUO[0], 0); c.scale(-1, 1); }
  k.d = 1; w.d = -1; const jx = X - 175, kx = X + 135; auraHitam(c, jx, Y, .92, k); w.draw(c, kx, Y, 1, { shadow: false }); if (q.korban.basah > .02) gbrBasah(c, [DUO[0], DUO[1], kx, Y], w, q.korban.basah); k.draw(c, jx, Y, 1, { shadow: false, hand: 'grab' });
  const h = headLocal(k), t = clamp(k.p.turn), mx = jx + h[0] + 18 + t * 26, my = Y + h[1] + 27, g = headLocal(w), hx = kx - g[0], hy = Y + g[1], wh = q.korban.look.h || 1, py = Y + g[1] * wh, tm = k.t;
  const e = smooth(u / .2) * (1 - smooth((u - .9) / .1)), tl = smooth((u - .2) / .16) * (1 - smooth((u - .8) / .1)), sd = u > .36 && u < .8 ? 1 : 0; // panjang, menelan, menyedot
  if (e > .03) {
    /* dua daun bibir panjang yang melebar seperti corong: bibir atas terang, bibir bawah gelap, celah mulut di tengah */
    const R = lerp(24, 76, e), ex = lerp(mx + 34, hx + S(tm * 24) * 4 * sd, e), ey = lerp(my, lerp(py - 136, py + 40, tl), e) + S(tm * 19) * 4 * sd, cx = lerp(mx, (mx + ex) / 2 - 8, e), cy = lerp(my, Math.min(my, ey) - 190, e), n = 18, A = [], B = [], M = [], pt = v => [(1 - v) ** 2 * mx + 2 * v * (1 - v) * cx + v * v * ex, (1 - v) ** 2 * my + 2 * v * (1 - v) * cy + v * v * ey];
    for (let i = 0; i <= n; i++) { const v = i / n, p = pt(v), p2 = pt(Math.min(1, v + .01)), p1 = pt(Math.max(0, v - .01)); let dx = p2[0] - p1[0], dy = p2[1] - p1[1]; if (v > .7) { const z = (v - .7) / .3 * e; dx = lerp(dx, 0, z); dy = lerp(dy, Math.hypot(dx, dy) + 1, z); } const l = Math.hypot(dx, dy) || 1, gl = sd ? Math.pow(Math.max(0, S(v * 9 + tm * 13)), 2) * 13 : 0, r = lerp(24, R, Math.pow(v, .85)) + gl + S(v * Math.PI) * 9; M.push(p); A.push([p[0] - dy / l * r, p[1] + dx / l * r]); B.push([p[0] + dy / l * r, p[1] - dx / l * r]); }
    const jl = (P, mv) => { P.forEach((p, i) => i || !mv ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }, antara = (P, Q, u) => P.map((p, i) => [lerp(p[0], Q[i][0], u), lerp(p[1], Q[i][1], u)]);
    c.beginPath(); jl(A, 1); jl([...B].reverse()); c.closePath(); fs(c, '#c92a48', 7); c.save(); c.clip(); c.beginPath(); jl(B, 1); jl([...M].reverse()); c.closePath(); c.fillStyle = '#f0596c'; c.fill();
    c.lineCap = 'round'; for (const [P, Q, u, k, w] of [[B, M, .3, 'rgba(255,214,220,.95)', 11], [B, M, .62, 'rgba(160,28,58,.5)', 4], [A, M, .34, 'rgba(255,150,168,.75)', 8], [A, M, .66, 'rgba(110,12,38,.5)', 4]]) { const G1 = antara(P, Q, u).slice(3, -2); c.beginPath(); jl(G1, 1); c.lineWidth = w; c.strokeStyle = k; c.stroke(); }
    c.beginPath(); jl(antara(M, A, .1), 1); jl(antara(M, B, .1).reverse()); c.closePath(); c.fillStyle = '#4a0a1c'; c.fill(); c.beginPath(); jl(M, 1); c.lineWidth = 6; c.strokeStyle = '#4a0a1c'; c.stroke(); c.restore();
    /* mulut raksasa di ujungnya: bibir tebal, lekuk di atas, gigi, dan lidah */
    const s = R * (1.24 + S(tm * 17) * .05 * sd), b = tl < .5; c.save(); c.translate(ex, ey);
    if (b) { ell(c, 0, 6, s * .92, s * .46, '#3a0716', 5); c.save(); c.beginPath(); c.ellipse(0, 6, s * .92, s * .46, 0, 0, TAU); c.clip(); ell(c, 0, s * .42, s * .56, s * .26, '#ff7f9c', 3); for (let i = -2; i <= 2; i++) { rr(c, i * s * .27 - s * .13, -s * .5, s * .26, s * .27, 5); fs(c, '#fffbe8', 3); } c.restore(); }
    c.beginPath(); c.moveTo(-s * 1.16, 0); c.bezierCurveTo(-s * 1.1, s * .78, s * 1.1, s * .78, s * 1.16, 0); if (b) c.bezierCurveTo(s * .8, s * .46, -s * .8, s * .46, -s * 1.16, 0); else c.bezierCurveTo(s * .8, -s * .34, -s * .8, -s * .34, -s * 1.16, 0); fs(c, '#c92a48', 7);
    c.beginPath(); c.moveTo(-s * 1.16, b ? 0 : -s * .04); c.bezierCurveTo(-s * .9, -s * .6, -s * .32, -s * .74, 0, -s * .4); c.bezierCurveTo(s * .32, -s * .74, s * .9, -s * .6, s * 1.16, b ? 0 : -s * .04); if (b) c.bezierCurveTo(s * .7, -s * .3, -s * .7, -s * .3, -s * 1.16, 0); else c.quadraticCurveTo(0, s * .3, -s * 1.16, -s * .04); fs(c, '#f0596c', 7);
    ell(c, -s * .46, -s * .42, s * .2, s * .075, '#ffd6dc', 0, -.35); ell(c, -s * .4, s * .47, s * .26, s * .075, '#ffd6dc', 0, .15); ell(c, s * .34, s * .5, s * .13, s * .05, '#ffd6dc'); c.restore();
    for (let i = 0; i < 6; i++) { const v = (tm * 1.7 + i * .29) % 1; if (tl > .1) tetes(c, ex + (i - 2.5) * s * .36, ey + s * .4 + v * v * 170, 11 * (1 - v * .4)); }
  }
  if (u > .84) { const z = 1 - (u - .84) / .16; c.globalAlpha = z; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, r = (1 - z) * 190 + 50; tetes(c, hx + C(an) * r, py + S(an) * r * .8, 13 * z + 3); } c.globalAlpha = 1; } c.restore(); k.d = kd; w.d = wd;
}

/* ---------- partikel dunia ---------- */
const Pk = {
  p: [], noda: [], cahaya: [], alas: 0, no: 0, // alas = tinggi tanah tempat partikel jatuh
  bersih() { this.p.length = this.noda.length = this.cahaya.length = 0; },
  tambah(o) { const max = [520, 420, 260, 180][KUAL]; if (this.p.length >= max) this.p.shift(); const q = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, g: 0, l: 1, s0: .2, s1: .2, r: rand(TAU), vr: 0, sel: 'asap', c: [1, 1, 1], a: 1, add: 0, dr: 0, y0: this.alas, ...o }; if (q.bebas) q.y0 = -1e4; q.m = q.l; q.no = ++this.no; this.p.push(q); return q; },
  sebar(n, x, y, z, v, o, atas = 0) { for (let i = 0; i < n * (KUAL > 2 ? .5 : KUAL > 1 ? .75 : 1); i++) { const a = rand(TAU), b = rand(-1, 1), s = Math.sqrt(1 - b * b), k = rand(.35, 1) * v; this.tambah({ x, y, z, vx: C(a) * s * k, vy: b * k + atas, vz: S(a) * s * k, ...(typeof o === 'function' ? o(i) : o) }); } },
  terang(x, y, z, c, i, l, laras) { this.cahaya.push({ x, y, z, c, i0: i, i, l, m: l, laras }); if (this.cahaya.length > 6) this.cahaya.shift(); },
  tempel(x, y, z, n, s, sel, c, a = .8, l = 14) { if (this.noda.length > 46) this.noda.shift(); this.noda.push({ x, y: y + this.alas, z, n, s, sel, c, a, l, m: l, r: rand(TAU) }); },
  update(dt) {
    for (const q of this.p) { q.l -= dt; if (q.dr) { const k = Math.exp(-q.dr * dt); q.vx *= k; q.vy *= k; q.vz *= k; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.vr * dt; if (q.bx != null) { q.x += q.bx * dt; q.z += q.bz * dt; const k = Math.exp(-(q.bs || .8) * dt); q.bx *= k; q.bz *= k; } if (q.g && q.y < q.y0 + .04) { q.y = q.y0 + .04; if (q.pantul) { q.vy *= -.35; q.vx *= .6; q.vz *= .6; q.vr *= .5; } else if (q.g > 3) q.l = Math.min(q.l, .05); } }
    this.p = this.p.filter(q => q.l > 0); for (const q of this.noda) q.l -= dt; this.noda = this.noda.filter(q => q.l > 0); for (const q of this.cahaya) { q.l -= dt; if (q.bx != null) { q.x += q.bx * dt; q.z += q.bz * dt; } q.i = q.i0 * Math.max(0, q.l / q.m); } this.cahaya = this.cahaya.filter(q => q.l > 0); D3.kilat = this.cahaya;
  },
  gambarNoda(k) { for (const q of this.noda) { const a = q.a * Math.min(1, q.l / 2), n = q.n, s = q.s * Math.min(1, (q.m - q.l) * 7 + .3), c = C(q.r) * s, d = S(q.r) * s, uv = k.uvSel(q.sel), t = k.warna; if (n === 'y') k.kertas(q.x, q.y + .013, q.z, c, 0, d, d, 0, -c, uv, q.c[0] * t[0], q.c[1] * t[1], q.c[2] * t[2], a); else if (n === 'x') k.kertas(q.x, q.y, q.z, 0, c, d, 0, -d, c, uv, q.c[0], q.c[1], q.c[2], a); else k.kertas(q.x, q.y, q.z, c, d, 0, -d, c, 0, uv, q.c[0], q.c[1], q.c[2], a); } },
  gambar(k) {
    const K = k.kn, A = k.at, D = k.dp, cx = k.cam.x, cy = k.cam.y, cz = k.cam.z; for (const q of this.p) q.jd = (q.x - cx) * D[0] + (q.y - cy) * D[1] + (q.z - cz) * D[2]; this.p.sort((a, b) => b.jd - a.jd);
    for (const q of this.p) {
      if (q.jd < .12) continue; const u = q.l / q.m, v = 1 - u, s = lerp(q.s0, q.s1, q.pop ? 1 - (1 - v) ** 3 : v), uv = k.uvSel(q.sel); let col = q.c, a = q.a * Math.min(1, u * (q.pd || 2.5)); if (q.warna) { col = q.warna(u); if (col[3] != null) a *= col[3]; } if (k.pekat && q.jd < 6) a *= clamp((q.jd - 1.2) / 4.8); // asap di depan kamera dibuat tipis supaya jalan tetap terlihat
      const tr = q.add > .5 ? [1, 1, 1] : k.warna, f = q.add > .5 ? 0 : k.fogDi(q.jd) * .8;
      if (q.datar) { k.kertas(q.x, Math.max(q.y0 + .03, q.y), q.z, s, 0, 0, 0, 0, -s, uv, col[0], col[1], col[2], a, q.add, f); continue; }
      if (q.garis) { let vx = q.vx, vy = q.vy, vz = q.vz; const l = Math.hypot(vx, vy, vz) || 1, L = Math.min(q.garis, l * .035 + .05); vx /= l; vy /= l; vz /= l; const dx = q.x - cx, dy = q.y - cy, dz = q.z - cz; let nx = vy * dz - vz * dy, ny = vz * dx - vx * dz, nz = vx * dy - vy * dx; const m = Math.hypot(nx, ny, nz) || 1; k.kertas(q.x, q.y, q.z, vx * L, vy * L, vz * L, nx / m * s, ny / m * s, nz / m * s, uv, col[0], col[1], col[2], a, q.add, f); continue; }
      const c = C(q.r) * s, d = S(q.r) * s, h = q.rasio || 1; k.kertas(q.x, q.y, q.z, K[0] * c + A[0] * d, A[1] * d, K[2] * c + A[2] * d, (-K[0] * d + A[0] * c) * h, A[1] * c * h, (-K[2] * d + A[2] * c) * h, uv, col[0] * tr[0], col[1] * tr[1], col[2] * tr[2], a, q.add, f);
    }
  }
};
/* warna api menurut sisa umur: putih, kuning, jingga, merah, lalu asap */
const apiWarna = u => { const P = [[1, 1, .98, .82], [.8, 1, .82, .3], [.6, 1, .5, .14], [.42, .82, .22, .12], [.26, .3, .25, .28], [0, .36, .33, .37]]; for (let i = 1; i < P.length; i++) if (u >= P[i][0]) { const a = P[i], b = P[i - 1], t = (u - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; } return [.36, .33, .37]; };
const airWarna = u => u > .7 ? [1, 1, 1] : u > .4 ? [.72, .91, 1] : [.42, .76, .96];
/* ledakan: kilat, bintang, gelombang, gumpalan api, bara, puing, dan asap */
function ledak3(x, y, z, s = 1, air = false) {
  const w = air ? airWarna : apiWarna, hg = air ? [.6, .88, 1] : [1, .66, .28]; Pk.terang(x, y + .3, z, hg, 2.6 * s, .5);
  Pk.tambah({ x, y, z, sel: 'cahaya', s0: 1.6 * s, s1: 3.6 * s, l: .34, c: hg, add: 1, pop: 1 }); Pk.tambah({ x, y, z, sel: 'cahaya', s0: 1.3 * s, s1: .5 * s, l: .2, c: [1, 1, .9], add: 1 });
  Pk.tambah({ x, y, z, sel: air ? 'pecahair' : 'pecah', s0: .5 * s, s1: 1.75 * s, l: .24, pop: 1, pd: 4 }); Pk.tambah({ x, y, z, sel: 'cincin', s0: .3 * s, s1: 2.9 * s, l: .42, c: air ? [.8, .95, 1] : [1, .9, .65], pop: 1, add: .4, pd: 1.4 }); Pk.tambah({ x, y: Pk.alas + .04, z, sel: 'cincin', datar: 1, s0: .3 * s, s1: 3.8 * s, l: .55, c: hg, pop: 1, add: .6, pd: 1.4 });
  Pk.sebar(16 * s + 5, x, y, z, 4.4 * s, () => ({ sel: 'api', warna: w, l: rand(.5, 1.05), s0: rand(.2, .42) * s, s1: rand(.45, .85) * s, dr: 4.2, vr: rand(-2, 2), pop: 1, pd: 3 }), .9);
  Pk.sebar(20 * s, x, y, z, 11 * s, () => ({ sel: 'garis', garis: .5, s0: .055, s1: .015, l: rand(.3, .75), g: 11, c: air ? [.75, .94, 1] : pick([[1, .95, .6], [1, .72, .25], [1, .45, .2]]), add: air ? .3 : 1, pd: 3 }), 2.4);
  Pk.sebar(9 * s, x, y, z, 6 * s, () => ({ sel: air ? 'tetes' : 'puing', pantul: !air, g: 13, l: rand(.8, 1.5), s0: rand(.05, .11), s1: rand(.04, .08), vr: rand(-14, 14), c: air ? [1, 1, 1] : pick([[.35, .36, .4], [.6, .62, .66], [.75, .5, .3]]) }), 3);
  if (!air) Pk.sebar(7, x, y + .3, z, 1.1 * s, () => ({ sel: 'asap', l: rand(1.3, 2.3), s0: .4 * s, s1: 1.3 * s, c: [.3, .27, .32], a: .5, vr: rand(-.6, .6), dr: 1 }), .8); Pk.tempel(x, 0, z, 'y', 1.25 * s, 'noda', air ? [.45, .72, .88] : [.16, .13, .15], air ? .5 : .6, 16);
}

/* ============================================================
   TIMBUL2D: efek benda bulat yang sama untuk tokoh di menu dan sinematik 2D.
   Memakai kanvas WebGL kecil tersendiri; bila tidak tersedia, tokoh digambar biasa.
   ============================================================ */
const Timbul2D = {
  siap() {
    if (this.k !== undefined) return this.k; this.k = null; if (!D3.ok) return null; const v = mkCanvas(64, 64), gl = v.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return null;
    try { const k = Object.create(D3); Object.assign(k, { gl, pT: {}, an: null, cv: v, tek2: null }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); k.buf = gl.createBuffer(); v.addEventListener('webglcontextlost', () => { this.k = null; }); this.k = k; } catch (e) { this.k = null; } return this.k;
  },
  /* src digambar ulang dengan pencahayaan; u = piksel per satuan rangka. Hasilnya harus segera disalin */
  olah(src, w, h, u, f = 1) {
    const k = this.siap(); if (!k || k.gl.isContextLost()) return null; const gl = k.gl, v = k.cv; if (v.width < w || v.height < h) { v.width = Math.max(v.width, w); v.height = Math.max(v.height, h); }
    const n = [10, 8, 6, 4][KUAL], P = k.progT(n), W0 = src.width, H0 = src.height; k.t1 = k.tekstur(src, { t: k.t1 }); k.t2 = k.peta(src, Math.max(8, Math.round(W0 / u / 8)), Math.max(8, Math.round(H0 / u / 8)), k.t2);
    const a = w / W0, b = h / H0, V = []; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) V.push(x, y, 0, x < 0 ? 0 : a, y < 0 ? b : 0, 1, 1, 1, 1, 0);
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, k.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 4, 20], [3, 1, 36]].forEach(([i, m, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, m, gl.FLOAT, false, 40, o); });
    gl.uniformMatrix4fv(P.u.vp, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform3f(P.u.kab, 0, 0, 0); gl.uniform3f(P.u.ch, -.5 * f, .62, .6); gl.uniform1f(P.u.bts, .01); gl.uniform1f(P.u.kuat, 1); gl.uniform4f(P.u.rl, u / W0, u / H0, 0, 1); const K = kepalaUv(W0, H0); gl.uniform4fv(P.u.wa, K[0] || JAUH_K); gl.uniform4fv(P.u.wb, K[1] || JAUH_K); gl.uniform1i(P.u.tx, 0); gl.uniform1i(P.u.hm, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, k.t2); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, k.t1); gl.drawArrays(gl.TRIANGLES, 0, 6); return v;
  },
  /* pengganti rig.draw untuk tokoh besar yang jadi pusat perhatian */
  gambar(r, c, x, y, s, o = {}) {
    if (KUAL > 2 || !this.siap()) return r.draw(c, x, y, s, o); const m = c.getTransform(), kk = Math.min(Math.hypot(m.a, m.b) * s, [1.7, 1.3, .8][KUAL]), w = Math.ceil(900 * kk / 16) * 16, h = Math.ceil(860 * kk / 16) * 16, g = kanvasGores(w, h), q = g.c; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.setTransform(w / 900, 0, 0, h / 860, 0, 0); KEPALA.length = 0; r.draw(q, 450, 740, 1, o);
    const v = this.olah(g.cv, w, h, w / 900); if (!v) return r.draw(c, x, y, s, o); c.drawImage(v, 0, v.height - h, w, h, x - 450 * s, y - 740 * s, 900 * s, 860 * s);
  }
};