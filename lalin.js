'use strict';
/* ============================================================
   LALU LINTAS & PENGGAMBAR BALAPAN 3D
   Mengumpulkan semua benda di jalan lalu menyerahkannya ke Kota.gambar
   ============================================================ */
/* setengah lebar dan setengah panjang (m), letak pengemudi (x, y, z) di tiap kendaraan */
const UKUR = { mobil: [1.05, 2.1], lawan: [1.05, 2.1], angkot: [1.05, 2], truk: [1.3, 3.2], bus: [1.4, 4.85], bajaj: [.75, 1.2], motor: [.42, 1], lawanmotor: [.42, 1], becak: [.75, 1.2], sepeda: [.4, .9], bakso: [1.15, .6], sayur: [1.15, .6], nasgor: [1.15, .6], galian: [1.5, .5], kasur: [1.25, .9], drum: [.45, .4], kardus: [.75, .5], kerucut: [.32, .3], ban: [.4, .45], batang: [2.7, .5], durian: [.7, .5], peti: [.7, .5] };
const KEMUDI = { mobil: [1.28, .2], lawan: [1.28, .2], angkot: [1.8, -.5], truk: [2.2, -2.5], bus: [2.85, -3.6], bajaj: [1.46, 0], motor: [.6, .3], lawanmotor: [.6, .3], becak: [.72, .72], sepeda: [.62, .25] };
const RAGAM = { mobil: 5, lawan: 5, angkot: 3, truk: 3, bus: 2, motor: 4, lawanmotor: 4 };
const geserB = e => Kota.on && UKUR[e.k] ? UKUR[e.k][1] - .1 : 0; // badan kendaraan ada di depan titik tabrakannya

/* partikel di jalan: x sisi, rel jarak dari gokart, y tinggi; ikut = bagian laju gokart yang terbawa */
function asapB(x, rel, y, o, ikut = 0) { const z = R.pos + rel, p = Kota.di(z, x, y), h = Kota.arah(z), v = R.v * ikut; Pk.alas = p[1] - y; const q = Pk.tambah({ ...o, x: p[0], y: p[1], z: p[2] }); q.bx = S(h) * v; q.bz = -C(h) * v; Pk.alas = 0; return q; }
/* warna api yang makin gelap: putih, kuning, jingga, merah tua, jelaga */
const apiB = u => { const P = [[1, 1.6, 1.45, 1.1], [.86, 1.5, 1.05, .45], [.66, 1.35, .62, .16], [.46, .85, .28, .1], [.3, .28, .2, .19], [0, .2, .19, .2]]; for (let i = 1; i < P.length; i++) if (u >= P[i][0]) { const a = P[i], b = P[i - 1], t = (u - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; } return [.2, .19, .2]; };
/* ledakan di dunia: kilat, api, asap, puing, dan bekas gosong di aspal */
function ledakB(x, rel, y = .8, s = 1, o = {}) {
  if (!Kota.on) { const p = pj(x, rel, y); Fx.ledak(p[0], p[1], s * clamp(p[2] / 70, .35, 1.3)); return; }
  const z = R.pos + rel, p = Kota.di(z, x, y), h = Kota.arah(z), v = o.v ?? R.v * .82, n = Pk.no, vx = S(h) * v, vz = -C(h) * v; Pk.alas = p[1] - y; ledak3(p[0], p[1], p[2], s, o.air);
  if (!o.air) { Pk.sebar(7 * s, p[0], p[1] + .4 * s, p[2], 2.6 * s, () => ({ sel: 'kepul', warna: apiB, add: .25, l: rand(.8, 1.5), s0: .35 * s, s1: 1.25 * s, dr: 2.4, vr: rand(-1.4, 1.4), pop: 1, pd: 2 }), 2.2 * s); Pk.sebar(9 * s, p[0], p[1] + .7 * s, p[2], 1.6 * s, () => ({ sel: 'kepul', l: rand(1.6, 3), s0: .5 * s, s1: 2.3 * s, c: pick([[.2, .18, .2], [.3, .27, .29], [.42, .38, .38]]), a: .72, dr: .9, vr: rand(-.7, .7) }), 2.6 * s); if (s > 1.2) Pk.sebar(14, p[0], p[1], p[2], 15 * s, () => ({ sel: 'garis', garis: 1.1, s0: .1, s1: .02, l: rand(.6, 1.3), g: 9, c: pick([[1, .9, .5], [1, .6, .2]]), add: 1 }), 5); }
  for (const q of Pk.p) if (q.no > n) { if (!o.air) { if (q.sel === 'api') { q.sel = 'kepul'; q.warna = apiB; q.add = .35; q.s0 *= 1.2; q.s1 *= 1.35; } else if (q.sel === 'pecah') { q.sel = 'cahaya'; q.add = 1; q.s1 *= 1.5; } else if (q.sel === 'asap') { q.sel = 'kepul'; q.s1 *= 1.3; } } q.bx = vx; q.bz = vz; if (q.sel === 'puing' || q.sel === 'garis') q.bs = .3; } const L = Pk.cahaya[Pk.cahaya.length - 1]; if (L) { L.bx = vx; L.bz = vz; L.i0 *= 2.2; } Pk.alas = 0;
}
const percikB = (x, rel, y, n, c, v = 6, o = {}) => { const z = R.pos + rel, p = Kota.di(z, x, y), h = Kota.arah(z), V = R.v * .85; Pk.alas = p[1] - y; Pk.sebar(n, p[0], p[1], p[2], v, () => ({ sel: 'garis', garis: .5, s0: .06, s1: .015, l: rand(.25, .6), g: 12, c: typeof c === 'function' ? c() : c, add: 1, bx: S(h) * V, bz: -C(h) * V, ...o }), 2); Pk.alas = 0; };

/* karakter komik sebagai papan; up = arah atas (ikut miring dengan mobilnya) */
function kertasTok(k, t, p, sk, up = [0, 1, 0]) { const L = t.lb; if (!L || !t.tek) return; const w = L[0] / SAT / 2 * sk, h = L[1] / SAT / 2 * sk, b = L[3] / SAT * sk - h, n = k.kn, c = k.warna, f = k.fogDi(Kota.jr(p)); k.kertas(p[0] + up[0] * b, p[1] + up[1] * b, p[2] + up[2] * b, n[0] * w, -up[0] * n[0] * w, n[2] * w, up[0] * h, up[1] * h, up[2] * h, [0, 0, 1, 1], c[0], c[1], c[2], 1, 0, f); }
const jokDpn = (hi, a, f) => spr(`jokd_${hi}_${a}_${f}`, 300, 260, c => { const r = new Rig(HEROES[hi].tampil); r.play(a); r.t = .5 + f * .16; r.snap(); r.blink = 0; r.nextBlink = 9; r.p.hy = 0; c.save(); c.beginPath(); c.rect(-150, -255, 300, 262); c.clip(); r.draw(c, 0, 92, .52, { shadow: false }); c.restore(); }, KUAL > 1 ? 1.2 : 1.7, 4);

/* siapkan gambar dan jaring satu level di balik layar transisi */
function siapkanLalin(li, hi) {
  jar3.stiker(); const q = R.q; for (const k of [...q.isi, 'peti']) for (let j = 0; j < (RAGAM[k] || 1); j++) jar3.bodi(k, j); jar3.kart(hi); jar3.rodaD(); jar3.rodaB(); jar3.kokop(); jar3.rodaK(); for (const n of ['bibir', 'monster', 'tajam', 'mungil', 'rudal', 'lidah', 'mobilN', 'bakwan', 'lendir', 'gumpal']) jar3[n]();
  for (let i = -2; i < 3; i++) { Kota.sprTek(jokH(hi, i)); Kota.sprTek(jokH(hi, i, 1)); } for (let n = 0; n < 8; n++) { const h = lainnya(n); Kota.sprTek(jokiH(h, 0)); if (q.isi.includes('lawan')) Kota.sprTek(jokiH(h, 1)); for (let f = 0; f < 6; f++) Kota.sprTek(pejalanH(h, f)); }
  for (const k of [...q.isi, 'turbo', 'genangan', 'bekasoli']) if (!UKUR[k] && k !== 'orang' && k !== 'tidur') for (let f = 0; f < (JENIS[k].hidup ? 4 : 1); f++) Kota.sprTek(JENIS[k].s({ k, J: JENIS[k], j: 0, sd: f / 9 + .01 })); if (KUAL < 3) for (let n = 0; n < 6; n++) for (let f = 0; f < 3; f++) Kota.sprTek(orangKota(n, f));
}

const M4t = (m, x, y, z) => M4.kali(m, M4.geser(x, y, z));
const titikM = (m, x, y, z) => { const k = D3.cam; return [m[0] * x + m[4] * y + m[8] * z + m[12] + k.x, m[1] * x + m[5] * y + m[9] * z + m[13] + k.y, m[2] * x + m[6] * y + m[10] * z + m[14] + k.z]; };
function gbrKota3(c) {
  const r = R, k = r.k, benda = [], Bay = [], Dt = [], Sp = [], Sn = [], K1 = [], add = (j, m) => { if (j) benda.push([j, m]); }, li = r.li, mlm = CUACA[li].malam, jauh = [210, 190, 165, 140][KUAL];
  for (const e of r.E) {
    const rel = e.z - r.pos, of = geserB(e); if (rel > jauh || rel < -KZ - of * 2) continue; const z = e.z + of, U = UKUR[e.k], y = e.y || 0;
    if (e.J.datar && e.k !== 'tidur') { const s = e.J.s(e); Dt.push([e, s]); if (e.k === 'turbo') Sn.push([e.x, rel + 1.2, .5, 1.5, [1, .65, .2], .5 + .2 * S(r.t * 8)]); continue; }
    if (U || e.k === 'tidur') {
      const n = RAGAM[e.k] || 1, j = jar3.bodi(e.k, e.j % n), dt = e.J.vz < 0 && e.k !== 'ban', sp = e.putar || e.vy && !e.J.hidup ? e.t9 = (e.t9 || 0) + .12 : e.t9 || 0; let m;
      if (e.k === 'ban') m = M4t(M4.kali(M4t(Kota.mat(z, e.x, y), 0, .46, 0), M4.rx(r.t * 14)), 0, -.46, 0); else if (e.k === 'peti') m = Kota.mat(z, e.x, .12 + S(r.t * 4 + e.sd * 9) * .1, r.t * 1.8 + e.sd * 6); else m = Kota.mat(z, e.x, y + (e.J.vz ? S(r.t * 30 + e.sd * 9) * .012 : 0), (dt ? Math.PI : 0) + sp * 1.3 + (e.oleng || 0), sp * .5, sp * .9 + (e.oleng || 0) * .3);
      add(j, m); if (e.k !== 'tidur') Bay.push([z, e.x, U[0] * 1.35, U[1] * 1.25, y > .4 ? .45 : .85]);
      const q = KEMUDI[e.k]; if (q && !e.lepas && rel < 95) { const s = jokiH(e.h ?? 0, dt && !e.oleng), p = titikM(m, 0, q[0], q[1]); Sp.push([p[0], p[1] + (s.h / 2 - s.mb) / 100, p[2], s.w / 200, s.h / 200, s]); }
      if (e.k === 'peti') { const p = titikM(m, 0, .72, 0); Sn.push([e.x, rel, .85, 1.5, [1, .8, .3], .55]); const t = spr('tanyab', 90, 110, c => text(c, '?', 0, -50, 92, { x: 1, w: 800, col: '#ffffff', out: 14, oc: '#c25a00' }), 1.2, 6); Sp.push([p[0] - D3.dp[0] * .7, p[1] - D3.dp[1] * .7, p[2] - D3.dp[2] * .7, .42, .52, t]); } if (e.k === 'drum') Sn.push([e.x, rel, .6, 1.3, [1, .3, .15], .3 + S(r.t * 7) * .15]);
      if (mlm > .2 && e.J.vz && rel < 120) { const w = U[0] * .66, zz = rel + (dt ? -.15 : -.05), yy = e.k === 'truk' || e.k === 'bus' ? .8 : .72, L = U[0] < .5 ? [0] : [-w, w]; for (const a of L) Sn.push([e.x + a, zz, yy, dt ? 1.5 : .62, dt ? [1, .95, .75] : [1, .16, .1], (dt ? .85 : .7) * (mlm > .5 ? 1 : .6)]); if (dt && mlm > .5) K1.push(k => Kota.datar(k, e.z - 5, e.x, 1.5, 5, k.uvSel('cahaya'), 1, .92, .7, .25, { add: 1 })); }
      continue;
    }
    if (e.k === 'ranjau') { const b = 1 + S(r.t * 9 + e.sd * 9) * .08; add(jar3.mungil(), Kota.mat(z, e.x, .42, 0, -.5, 0, [.62 * b, .62, .62])); Bay.push([z, e.x, .8, .55, .8]); Sn.push([e.x, rel, .45, 1.2, [1, .3, .55], .5]); continue; }
    if (e.k === 'pental') { const s = gayaH(e.h, e.gaya, Math.floor(r.t * 7) % 3), p = Kota.di(z, e.x, y + (s.h / 2 - s.mb) / 100); Sp.push([p[0], p[1], p[2], s.w / 200, s.h / 200, s, 1, y > .1 ? e.guling || 0 : 0]); Bay.push([z, e.x, .6, .4, .7]); continue; }
    { const s = e.k === 'orang' ? e.kaget ? gayaH(e.h, e.gaya || 'terpental', Math.floor(r.t * 7) % 3) : pejalanH(e.h ?? 0, Math.floor(r.t * 9 + e.sd * 6) % 6) : e.J.s(e), sk = e.k === 'orang' || e.k === 'sapi' ? 1 : 1.3, p = Kota.di(z, e.x, y + (s.h / 2 - s.mb) / 100 * sk); Sp.push([p[0], p[1], p[2], s.w / 200 * sk, s.h / 200 * sk, s, e.vx < 0 ? -1 : 1, 0]); Bay.push([z, e.x, s.w / 260 * sk, .42, .75]); }
  }
  /* gokart pemain */
  const depan = D3.dp[0] * S(Kota.arah(r.pos)) - D3.dp[2] * C(Kota.arah(r.pos)) < .05, bl = r.vx * .028, ln = (r.licin > 0 ? S(r.t * 12) * .5 : 0) + (r.puter || 0), kedip = r.inv > 0 && r.phase === 'main' && !r.film && S(r.t * 38) > .35;
  const mk = Kota.mat(r.pos, r.x, r.y + S(r.t * 36) * .012 * (r.v / r.q.v), bl + ln, (r.turbo > 0 ? .05 : 0) + clamp(r.vy * .025, -.2, .25) + r.nyala * .03, r.vx * -.006 + S(r.t * 23) * .004); if (!kedip && !r.tanpaKart) {
    add(jar3.kart(r.hi), mk); const pt = -r.pos; for (const m of [-1, 1]) { add(jar3.rodaD(), M4.kali(M4.kali(M4t(mk, m * .72, .33, -.98), M4.ry(-r.vx * .035)), M4.rx(pt / .33 % TAU))); add(jar3.rodaB(), M4.kali(M4t(mk, m * .84, .43, .82), M4.rx(pt / .43 % TAU))); }
    const st = clamp(Math.round(r.vx / 9.2 * 2), -2, 2), s = depan ? jokDpn(r.hi, r.film && r.film.gaya || 'takut', Math.floor(r.t * 8) % 3) : jokH(r.hi, st, r.nyala > .4 ? 1 : 0), p = titikM(mk, 0, .5 + (s.h / 2 - s.mb) / 100, .16); Sp.push([p[0], p[1], p[2], s.w / 200, s.h / 200, s, 1, 0, r.basah > 0 ? [.62, .86, 1] : r.racun > 0 ? [.7, 1, .5] : null]);
  }
  for (const q of r.figur || []) Bay.push([q.z, q.x, .55, .4, q.y > .3 ? .4 : .8]); if (!r.tanpaKart) Bay.push([r.pos, r.x, 1.25, 1.85, r.y > .1 ? .5 : .95]); if (r.nyala > .05 && !depan) Sn.push([r.x + .3, .6, 1.95 + r.y, 1.5 * r.nyala, warnaRGB(r.w.col.length === 7 ? r.w.col : '#ffd23f'), .8 * r.nyala], [r.x + .3, .6, 1.95 + r.y, .7 * r.nyala, [1, 1, .8], r.nyala]); if (r.tameng) Sn.push([r.x, 0, .9 + r.y, 2, [.4, .8, 1], .42 + S(r.t * 5) * .1]);
  /* mobil Kokop-nyong Man */
  const T = k.tok, kz = r.pos + k.gap, tb = k.terbang; { const jg = S(r.t * 34) * .014 * (r.phase === 'menang' ? 0 : 1), sp = k.st === 'mogok' ? easeOut(k.putar) * (TAU + .7) : 0, m = Kota.mat(kz, k.x, (tb ? tb.y : 0) + jg, (k.mir || 0) * 1.6 + sp + (tb ? tb.ry : 0), tb ? tb.rx : S(r.t * 60) * (k.goyang || 0) * .02, -(k.mir || 0) * .3 + S(r.t * 60) * (k.goyang || 0) * .05 + (tb ? tb.rz : 0)); k.m3 = m; add(jar3.kokop(), m); for (const s of [-1, 1]) for (const z of [-1.55, 1.5]) add(jar3.rodaK(), M4.kali(M4t(m, s * 1.02, .4, z), M4.rx(-kz / .4 % TAU))); Bay.push([kz, k.x, 1.5, 3, tb && tb.y > .5 ? .5 : .95]); if (mlm > .2) for (const s of [-.94, .94]) { const p = titikM(m, s, .96, 2.6); Sp.push([p[0], p[1], p[2], .75, .75, null, 1, 0, [1, .15, .2], .85]); } }
  if (T && !T.sembunyi) { T.d = Math.max(3, Kota.jr(Kota.di(kz, k.x, 1)) / 1.5); if (!T.tek || KUAL < 2 || FRAME % 2) T.lukis(D3); }
  const N = r.nz; if (N) { N.tok.d = Math.max(3, Kota.jr(Kota.di(N.z, N.x, 1)) / 2.4); if (!N.tok.tek || FRAME % 2) N.tok.lukis(D3); if (N.mobil) Bay.push([N.z, N.x, 1.6, 2.9, .95]); else Bay.push([N.z, N.x, 1.6, .8, .9]); } gbrNazrul3(add, K1, Sn);
  /* peluru alat */
  for (const q of r.P) { if (q.tunda > 0 || q.k !== 'rudal') continue; add(jar3.rudal(), Kota.mat(q.z, q.x, q.y, (k.x - q.x) * .03, .06 - q.t * .1, q.t * 5, (q.s || 1) * 1.5)); Sn.push([q.x, q.z - r.pos - 1.1 * q.s, q.y, 1.5 * q.s, [1, .55, .2], .95], [q.x, q.z - r.pos - 1.1 * q.s, q.y, .6 * q.s, [1, .95, .7], 1]); Bay.push([q.z, q.x, .6 * q.s, .9 * q.s, .5]); }
  if (r.film && r.film.benda) r.film.benda(add, Sn, Sp); gbrJurus3(add, K1, Sn);
  Sp.sort((a, b) => ((b[0] - D3.cam.x) * D3.dp[0] + (b[2] - D3.cam.z) * D3.dp[2]) - ((a[0] - D3.cam.x) * D3.dp[0] + (a[2] - D3.cam.z) * D3.dp[2]));
  Kota.gambar({ benda, kertas(q, isi, A) {
    isi(A, .002, false, () => { const uv = q.uvSel('bayang'); for (const [z, x, w, p, a] of Bay) Kota.datar(q, z, x, w, p, uv, 1, 1, 1, a, { y: .03 }); });
    for (const [e, s] of Dt) { const w = s.w / 200, p = e.k === 'turbo' ? 1.9 : w * .78, t = q.warna, g = e.k === 'turbo' ? 1.1 : 1; isi(Kota.sprTek(s), .02, false, () => Kota.datar(q, e.z + (e.k === 'turbo' ? 1.4 : p * .7), e.x, w, p, [0, 0, 1, 1], t[0] * g, t[1] * g, t[2] * g, 1, { y: .045 })); }
    Kota.hiasan(q, isi, A);
    const tok = () => { if (T && T.tek && !T.sembunyi) { const m = k.m3, p = titikM(m, 0, -.62, .1); isi(T.tek, .2, true, () => kertasTok(q, T, p, 1.42, [m[4], m[5], m[6]]), T.timbul()); } if (N && N.tok.tek) isi(N.tok.tek, .2, true, () => N.mobil ? kertasTok(q, N.tok, titikM(N.m3, 0, N.st === 'rusak' ? -.2 : -1.15, .1), 2.1, [N.m3[4], N.m3[5], N.m3[6]]) : kertasTok(q, N.tok, Kota.di(N.z, N.x, N.y || 0), 3), N.tok.timbul()); }; let sudah = false; const dk = Kota.jr(Kota.di(kz, k.x, 1));
    for (const [x, y, z, w, h, s, fl, rr2, wr, al] of Sp) { if (!sudah && Kota.jr([x, y, z]) < dk) { sudah = true; tok(); } if (!s) continue; isi(Kota.sprTek(s), .25, true, () => Kota.papan(q, [x, y, z], w, h, [0, 0, 1, 1], al || 1, { balik: fl < 0, r: rr2 || 0, c: wr }), { x: .46 / s.w, y: .46 / s.h, h: Kota.sprPeta(s), f: fl < 0 ? -1 : 1 }); } if (!sudah) tok(); for (const f of (r.figur || []).slice().sort((a, b) => b.tok.d - a.tok.d)) if (f.tok.tek) isi(f.tok.tek, .2, true, () => kertasTok(q, f.tok, Kota.di(f.z, f.x, f.y), f.sk || 1), f.tok.timbul());
    isi(A, .004, false, () => { Pk.gambarNoda(q); for (const f of K1) f(q); const uv = q.uvSel('cahaya'); for (const [x, y, z, w, h, s, , , wr, al] of Sp) if (!s) Kota.papan(q, [x, y, z], w, h, uv, al, { c: wr, add: 1, polos: 1 }); for (const [x, rel, y, s, w, a] of Sn) Kota.papan(q, Kota.di(r.pos + rel, x, y), s, s, uv, a, { c: w, add: 1, polos: 1 }); Kota.sinar(q); Pk.gambar(q); });
  } });
  if (D3.hidup) c.drawImage(D3.cv, 0, 0, W, H);
}
/* tulisan dan efek 2D di atas gambar 3D */
function gbrAtas3(c) {
  const r = R, li = r.li, k = r.k; if (li === 2 && !(KUAL > 2)) { const g = rng(Math.floor(r.t * 30)); c.save(); c.globalAlpha = .26; c.strokeStyle = '#c9d8ff'; c.lineWidth = 2.4; c.beginPath(); const n = KUAL > 1 ? 34 : 64; for (let i = 0; i < n; i++) { const x = g() * (W + 200) - 100, y = g() * H, l = 40 + g() * 90, d = (x - W / 2) * .0004 * l; c.moveTo(x, y); c.lineTo(x + d * l * .5 - 6, y + l); } c.stroke(); c.restore(); }
  if (!r.film) for (const e of r.E) { const rel = e.z - r.pos; if (!(e.J.hidup || KEMUDI[e.k]) || rel < 7 || rel > 60 || e.lepas) continue; const o = e.k === 'orang', t = o ? 2.05 : KEMUDI[e.k] ? KEMUDI[e.k][0] + 1.5 : 1.3, p = pj(e.x, rel + geserB(e), t); if (p[3] < 0) continue; if (e.J.hidup && !e.kaget && rel > 12 && Math.abs(e.x) < 7) { const z = clamp(p[2] / 38, .6, 1.2); c.save(); c.translate(p[0], p[1] - 24); c.scale(z, z); poly(c, [[0, -30], [24, 12], [-24, 12]], '#ffd23f', 5); text(c, '!', 0, -3, 30, { x: 1, w: 400 }); c.restore(); } if (e.h != null && (o || KEMUDI[e.k]) && rel < 34) { const z = clamp(p[2] * .55, 20, 34); c.globalAlpha = clamp((34 - rel) / 8); text(c, HEROES[e.h].nama.toUpperCase(), p[0], p[1] - (o ? 66 : 8) * clamp(p[2] / 45, .6, 1), z, { col: '#fff', out: 7, w: 800 }); c.globalAlpha = 1; } }
  for (const q of r.P) if (q.k !== 'rudal') { const p = pj(q.x, q.z - r.pos, q.y), s = p[2] / 62 * 1.2; c.save(); c.translate(p[0], p[1]); c.rotate(q.t * 11); ikonAlat(c, q.n, s); c.restore(); }
  if (r.petir > 0) { const p = pj(k.x, k.gap, 1.6); kilat(c, p[0], p[1], r.t); cahaya(c, p[0], p[1], 330, '#c9a0ff', r.petir * 2); } if (r.kilat > 0) { c.fillStyle = `rgba(255,248,224,${r.kilat * .55})`; c.fillRect(0, 0, W, H); }
  gbrJurus2(c); gbrNazrul2(c);
}
