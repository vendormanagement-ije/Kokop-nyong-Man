'use strict';
/* ============================================================
   TAMPAK BELAKANG JAGOAN: dipakai kamera di belakang punggung.
   Digambar khusus dengan perbandingan tubuh orang dewasa: tinggi sekitar enam kali kepala,
   dua tangan memegang senjata ke depan, dan langkah kaki yang mengangkat tumit.
   Satuan sama dengan rangka: telapak kaki = 0,0; ujung kepala sekitar -455.
   ============================================================ */
const Punggung = {
  ukur(L) { const f = L.fat || 0, g = L.tebal || 1; return { g, bahu: 50 + ((L.sh || 54) - 54) * .62 + f * .1, pinggang: (L.slim ? 32 : 37) + f * .62, pinggul: (L.slim ? 32 : 36) + f * .46 }; },
  /* letak tangan kanan; dipakai juga untuk menghitung asal tembakan */
  tangan(L) { const u = this.ukur(L); return [u.bahu + 36 * u.g, -276]; },
  sepatu(c, x, y, L, angkat, s) {
    const col = L.shoeCol || '#2b2a30', sd = L.shoe === 'sandal'; c.save(); c.translate(x, y); c.rotate(s * .05);
    if (angkat > .22) { /* tumit terangkat: telapak sepatu terlihat */
      const h = 11 + angkat * 17; c.beginPath(); c.moveTo(-11, -13); c.bezierCurveTo(-14, -4, -14, h * .4, -10, h); c.quadraticCurveTo(0, h + 7, 10, h); c.bezierCurveTo(14, h * .4, 14, -4, 11, -13); c.closePath(); fs(c, sd ? L.skin : col, 3); c.beginPath(); c.ellipse(0, h * .5, 9, h * .52, 0, 0, TAU); fs(c, sd ? col : '#d9d3c6', 2.4); c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(-6, h * .5 + i * 6); c.lineTo(6, h * .5 + i * 6); } c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .45); c.stroke();
    } else { c.beginPath(); c.moveTo(-11, -15); c.bezierCurveTo(-14, -8, -15, 0, -14, 6); c.lineTo(14, 6); c.bezierCurveTo(15, 0, 14, -8, 11, -15); c.closePath(); fs(c, sd ? L.skin : col, 3); rr(c, -16, 3, 32, 7, 3); fs(c, sd ? col : L.shoe === 'pantofel' ? '#17120f' : '#f1ece2', 2.6); if (!sd) { line(c, 0, -13, 0, 1, 2, shade(col, -.35)); } }
    c.restore();
  },
  kaki(c, L, U, s, q) {
    const col = L.pants || '#2c3d5c', r = (L.slim ? [21, 16, 11.5] : L.longgar ? [25, 20, 16.5] : [23.5, 18, 13.5]).map(v => v * (1 + (U.g - 1) * .75)), h = [s * U.pinggul * .5, q.pinggul], f = [s * (U.pinggul * .5 + 3 + q.rendah * 14) + q.geser * .3, -11 - q.maju * 11 * q.a - q.angkat * 46 * q.a], k = [s * (U.pinggul * .53 + 4 + q.rendah * 26), lerp(h[1], f[1], .5) - Math.max(0, q.maju) * 9 * q.a + (q.angkat > .1 && q.maju < 0 ? 6 : 0)];
    this.sepatu(c, f[0], f[1] + 3, L, q.maju < .35 ? q.angkat * q.a : 0, s); limb(c, h, k, [f[0], f[1] - 7], r, q.maju > 0 ? shade(col, -.08) : col, { lit: L.jeans ? alpha('#7f9cc9', .3) : null });
    if (!LOD) { c.beginPath(); c.moveTo(k[0] - 11, k[1] - 2); c.quadraticCurveTo(k[0], k[1] + 4, k[0] + 11, k[1] - 3); c.moveTo(k[0] - 9, k[1] + 5); c.quadraticCurveTo(k[0], k[1] + 10, k[0] + 9, k[1] + 4); c.lineWidth = 1.7; c.strokeStyle = alpha(INK, .5); c.stroke(); }
  },
  badan(c, L, U, a, hem) { /* bahu, lengkung ketiak, pinggang, ujung baju */
    const B = U.bahu - 5, P = U.pinggang, y = -352; c.beginPath(); c.moveTo(-15, y - 5); c.quadraticCurveTo(-B * .55, y + 1, -B + 4, y + 9); c.quadraticCurveTo(-B - 5, y + 16, -B - 3, y + 36); c.bezierCurveTo(-B + 3, y + 68, -P - 2, y + 92, -P - 1, y + 122); c.bezierCurveTo(-P - 2, hem - 22, -P - 4 + a * .4, hem - 12, -P - 3 + a, hem); c.quadraticCurveTo(a, hem + 8, P + 3 + a, hem); c.bezierCurveTo(P + 4 + a * .4, hem - 12, P + 2, hem - 22, P + 1, y + 122); c.bezierCurveTo(P + 2, y + 92, B - 3, y + 68, B + 3, y + 36); c.quadraticCurveTo(B + 5, y + 16, B - 4, y + 9); c.quadraticCurveTo(B * .55, y + 1, 15, y - 5); c.closePath();
  },
  baju(c, L, U, a) {
    const ty = L.type || 'shirt', col = L.top, Y = -352, hem = ty === 'shirt' ? -170 : -178, B = U.bahu, P = U.pinggang; this.badan(c, L, U, a, hem); c.fillStyle = col; c.fill(); c.save(); c.clip();
    if (L.camo) { const g = rng(11); for (let i = 0; i < 34; i++) { const x = -70 + g() * 140, y = Y + g() * 180; ell(c, x, y, 8 + g() * 10, 4 + g() * 7, L.camo[i % L.camo.length], 0, g() * 3); } }
    if (L.pita) { c.beginPath(); c.moveTo(-100, Y + 52); c.quadraticCurveTo(0, Y + 60, 100, Y + 52); c.lineTo(100, Y + 88); c.quadraticCurveTo(0, Y + 96, -100, Y + 88); c.closePath(); fs(c, L.pita, 2.4); }
    if (ty === 'track') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 18, Y - 2); c.quadraticCurveTo(s * B * .66, Y + 14, s * (B + 6), Y + 36); c.lineWidth = 5; c.strokeStyle = L.motif; c.stroke(); }
    /* cahaya dari kiri, bayangan di sisi kanan dan bawah */
    c.beginPath(); c.moveTo(100, Y - 10); c.lineTo(B * .62, Y - 6); c.bezierCurveTo(B * .5, Y + 60, P * .62, Y + 100, P * .5, hem + 12); c.lineTo(100, hem + 12); c.closePath(); c.fillStyle = 'rgba(16,10,30,.2)'; c.fill(); const g = c.createLinearGradient(0, Y, 0, hem); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(14,8,26,.2)'); c.fillStyle = g; c.fillRect(-120, Y - 20, 240, 230);
    if (ty === 'puffer') { c.beginPath(); for (let i = 1; i < 7; i++) { c.moveTo(-100, Y + 6 + i * 25); c.quadraticCurveTo(0, Y + 17 + i * 25, 100, Y + 6 + i * 25); } c.lineWidth = 2.6; c.strokeStyle = alpha(INK, .5); c.stroke(); }
    /* tulang belikat, tulang punggung, dan lipatan pinggang */
    c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = alpha(INK, .42); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * B * .72, Y + 34); c.quadraticCurveTo(s * B * .42, Y + 52, s * B * .44, Y + 78); c.moveTo(s * (P + 2), Y + 116); c.quadraticCurveTo(s * P * .6, Y + 126, s * P * .42, Y + 121); c.moveTo(s * (P + 2), Y + 138); c.quadraticCurveTo(s * P * .66, Y + 146, s * P * .46, Y + 143); } c.moveTo(-1, Y + 40); c.quadraticCurveTo(3 + a * .2, Y + 84, a * .4, Y + 122); c.stroke();
    if (['bomber', 'track', 'hoodie', 'puffer'].includes(ty)) { c.beginPath(); c.moveTo(-100, hem - 15); c.quadraticCurveTo(a, hem - 7, 100, hem - 15); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.beginPath(); for (let i = -9; i <= 9; i++) { c.moveTo(i * 8 + a, hem - 10); c.lineTo(i * 8 + a, hem + 3); } c.lineWidth = 1.4; c.strokeStyle = alpha(INK, .45); c.stroke(); }
    if (ty === 'shirt') { c.beginPath(); c.moveTo(-100, Y + 24); c.quadraticCurveTo(0, Y + 34, 100, Y + 24); c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .5); c.stroke(); }
    c.restore(); this.badan(c, L, U, a, hem); c.lineWidth = 3.6; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
  },
  /* satu lengan utuh dari bahu, siku, sampai pergelangan; digambar sebelum badan supaya bahu menyatu */
  lengan(c, L, U, s, el, wr) {
    const g = U.g, sh = [s * (U.bahu - 3), -331], lg = L.sleeve || L.top, tb = L.puff ? 18.5 : 16.5, a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), titik = u => [lerp(sh[0], el[0], u), lerp(sh[1], el[1], u)], potong = (u, r, col) => { const p = titik(u); limb(c, sh, titik(u / 2), p, r.map(v => v * g), col, { fold: false }); return p; }, bola = (r, col) => ell(c, sh[0], sh[1], r * g + 1.8, r * g + 1.8, INK);
    if (L.short) { limb(c, sh, el, wr, [14 * g, 12.5 * g, 8.8 * g], L.skin, { fold: false }); bola(17.5); const p = potong(.7, [17.5, 17.5, L.longgar ? 19 : 17], lg); if (L.lisLengan) { const q = Math.atan2(el[1] - sh[1], el[0] - sh[0]); c.save(); c.translate(p[0], p[1]); c.rotate(q); rr(c, -7, -15.5 * g, 4, 31 * g, 1); c.fillStyle = L.lisLengan; c.fill(); c.restore(); } if (L.watch && s < 0) { c.save(); c.translate(wr[0], wr[1]); c.rotate(a); rr(c, -5, -10, 9, 20, 3); fs(c, '#24242a', 2); c.restore(); } return; }
    bola(tb); limb(c, sh, el, wr, [tb * g, (tb - 2) * g, (L.puff ? 13.5 : 10.5) * g], lg, { fold: false }); if (L.pundak) potong(.66, [tb + .6, tb + .3, tb], L.pundak);
    if (L.lisLengan) { c.beginPath(); c.moveTo(sh[0] + s * 8 * g, sh[1] + 4); c.quadraticCurveTo(el[0] + s * 8 * g, el[1] - 12, el[0] + s * 5 * g, el[1] - 2); c.lineWidth = 5; c.strokeStyle = L.lisLengan; c.lineCap = 'round'; c.stroke(); } cuff(c, wr[0], wr[1], a, (L.puff ? 13 : 10.5) * g, shade(lg, -.14));
    if (!LOD) { c.beginPath(); c.moveTo(el[0] - s * 10 * g, el[1] - 14); c.quadraticCurveTo(el[0], el[1] - 7, el[0] + s * 8 * g, el[1] - 9); c.moveTo(el[0] - s * 8 * g, el[1] - 21); c.quadraticCurveTo(el[0], el[1] - 16, el[0] + s * 5 * g, el[1] - 18); c.lineWidth = 1.8; c.strokeStyle = alpha(INK, .5); c.stroke(); }
  },  kerah(c, L) {
    const Y = -352, k = L.collar || (['tee', 'stripe'].includes(L.type) ? 'bulat' : 'lipat'), kc = L.collarCol || L.top; if (k === 'tudung') { c.beginPath(); c.moveTo(-31, Y + 5); c.quadraticCurveTo(-29, Y - 17, 0, Y - 19); c.quadraticCurveTo(29, Y - 17, 31, Y + 5); c.quadraticCurveTo(25, Y + 38, 0, Y + 43); c.quadraticCurveTo(-25, Y + 38, -31, Y + 5); fs(c, shade(kc, -.07), 3.2); c.beginPath(); c.moveTo(-20, Y - 2); c.quadraticCurveTo(0, Y + 11, 20, Y - 2); c.moveTo(0, Y + 9); c.lineTo(0, Y + 38); c.lineWidth = 2; c.strokeStyle = alpha(INK, .5); c.stroke(); return; }
    const t = k === 'tegak' ? 15 : k === 'lipat' ? 12 : 5; c.beginPath(); c.moveTo(-19, Y + 3); c.lineTo(-17, Y - t); c.quadraticCurveTo(0, Y - t - 5, 17, Y - t); c.lineTo(19, Y + 3); c.quadraticCurveTo(0, Y + 9, -19, Y + 3); c.closePath(); fs(c, shade(kc, -.08), 3); if (L.lisKerah) { c.beginPath(); c.moveTo(-17, Y - t + 4); c.quadraticCurveTo(0, Y - t, 17, Y - t + 4); c.lineWidth = 2.6; c.strokeStyle = L.lisKerah; c.stroke(); }
  },
  tas(c, L, a) {
    const Y = -352, col = L.tas; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 25, Y + 2); c.quadraticCurveTo(s * 33, Y + 8, s * 32, Y + 26); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = col; c.stroke(); }
    c.save(); c.translate(a * .4, 0); c.beginPath(); c.moveTo(-33, Y + 36); c.bezierCurveTo(-34, Y + 6, 34, Y + 6, 33, Y + 36); c.lineTo(38, Y + 116); c.quadraticCurveTo(38, Y + 130, 24, Y + 131); c.lineTo(-24, Y + 131); c.quadraticCurveTo(-38, Y + 130, -38, Y + 116); c.closePath(); fs(c, col, 3.6); c.save(); c.clip(); c.fillStyle = shade(col, -.26); c.fillRect(17, Y, 40, 140); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-29, Y + 18, 7, 90); c.restore();
    c.beginPath(); c.moveTo(-10, Y + 15); c.quadraticCurveTo(0, Y + 1, 10, Y + 15); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-31, Y + 48); c.quadraticCurveTo(0, Y + 28, 31, Y + 48); c.lineWidth = 3; c.stroke(); rr(c, -26, Y + 72, 52, 47, 9); fs(c, '#2a2a31', 3); line(c, -19, Y + 82, 19, Y + 82, 3, '#8f949e'); rr(c, 14, Y + 81, 5, 10, 2); fs(c, col, 1.8); c.restore();
  },
  kepala(c, r, L, dx, a) {
    const m = L.muka, w = m.lebar || 36, z = .66 * (m.skala || 1), g = L.tebal || 1; c.save(); c.translate(dx, -349); c.rotate(a); /* leher dan otot pundak */ const q = 13.5 * (1 + (g - 1) * .7); c.beginPath(); c.moveTo(-q - 7, 5); c.quadraticCurveTo(-q, -5, -q + 1, -34); c.lineTo(q - 1, -34); c.quadraticCurveTo(q, -5, q + 7, 5); c.closePath(); fs(c, L.skin, 3); c.beginPath(); c.moveTo(3, -34); c.quadraticCurveTo(5, -10, 6, 5); c.lineTo(q + 5, 5); c.lineTo(q - 1, -34); c.closePath(); c.fillStyle = shade(L.skin, -.2); c.fill();
    c.translate(0, -49 * (1 + (z - .66) * .6)); c.scale(z, z); if (m.topi && m.topi.nyala) Muka.api(c, r, 1); Muka.telinga(c, -w + 1, m, L.skin, -1); Muka.telinga(c, w - 1, m, L.skin, 1); c.beginPath(); c.moveTo(-w + 2, -30); c.bezierCurveTo(-w, 10, -w * .82, 30, -w * .52, 38); c.quadraticCurveTo(0, 46, w * .52, 38); c.bezierCurveTo(w * .82, 30, w, 10, w - 2, -30); c.closePath(); fs(c, L.skin, 4); c.beginPath(); c.moveTo(w * .3, 0); c.lineTo(w - 3, 0); c.quadraticCurveTo(w * .8, 30, w * .5, 36); c.lineTo(w * .2, 39); c.closePath(); c.fillStyle = shade(L.skin, -.18); c.fill();
    Muka.rambutBelakang(c, L, m, r.sway * .6); if (m.topi) Muka.topi(c, r, L, m, 0, true); c.restore();
  },
  gambar(c, r, L, x, y, o) {
    const U = this.ukur(L), A = o.langkah || 0, f = r.phase, u = S(f), b = C(f), J = o.rendah || 0, rusuh = o.rusuh || 0, t = r.t, napas = S(t * 2.1) * (1 - Math.min(1, A)) * 1.6; LS = 1; LSH = 1; LOD = false; c.save(); c.translate(x, y); c.scale(L.w || L.h || 1, L.h || 1); if (J) { c.translate(0, 0); c.rotate(-(o.miring || 1) * J * .3); }
    ell(c, 0, 0, 58, 10, 'rgba(24,16,28,.0)'); const lompat = Math.abs(b) * A, turun = 7 + J * 92 - lompat * 7, px = b * 3.4 * A + (rusuh ? S(t * 40) * 6 * rusuh : 0), ayun = clamp(r.sway * .3, -9, 9), q = s => ({ a: Math.min(1.35, A), maju: s * u, angkat: Math.max(0, -s * b) * (.55 + .45 * Math.max(0, -s * u) * 2) * .9, pinggul: -200 + turun, rendah: J, geser: px }), kiri = q(-1), kanan = q(1);
    for (const [s, k] of kiri.maju > kanan.maju ? [[-1, kiri], [1, kanan]] : [[1, kanan], [-1, kiri]]) this.kaki(c, L, U, s, k);
    c.save(); c.translate(px, turun); c.beginPath(); c.moveTo(-U.pinggul - 1, -222); c.lineTo(-U.pinggul - 3, -190); c.quadraticCurveTo(-U.pinggul * .4, -170, 0, -176); c.quadraticCurveTo(U.pinggul * .4, -170, U.pinggul + 3, -190); c.lineTo(U.pinggul + 1, -222); c.closePath(); fs(c, L.pants, 3.2); line(c, 0, -200, 0, -176, 2.2, alpha(INK, .6));
    c.translate(0, -200); c.rotate(b * .022 * A + (rusuh ? S(t * 33) * .07 * rusuh : 0)); c.translate(0, 200); c.translate(0, -napas); const T = this.tangan(L), k = o.fire || 0, gy = u * 3.4 * A, an = o.ang ?? -.52, lari = o.lari || 0, B = U.bahu;
    if (o.weapon) { /* kedua tangan memegang senjata di depan dada */
      const hx = T[0] - k * 5, hy = T[1] + gy - lari * 6 + k * 4, eR = [B + 9 * U.g - k * 3, -262 + gy * .6 + k * 4], eL = [-B - 13 * U.g, -266 - gy * .8]; this.lengan(c, L, U, -1, eL, [-B * .3, -250 + gy * .4]); drawWeapon(c, o.weapon, hx + 3, hy - 3, an + lari * .12, k, .98); hand(c, hx - 4, hy + 2, -.5, 'fist', L.skin, .96 + (U.g - 1) * .5); this.lengan(c, L, U, 1, eR, [hx - 7, hy + 4]); this.baju(c, L, U, ayun);
    } else { /* tangan bebas: berayun, atau melambai panik saat dikokop */
      const e = s => rusuh ? [s * (B + 38), -372 + S(t * 21 + s) * 16] : [s * (B + 9), -276 + s * u * 8 * A], w = s => rusuh ? [s * (B + 28 + S(t * 26 + s * 2) * 14), -428] : [s * (B + 8), -218 + s * u * 16 * A]; for (const s of [-1, 1]) { const a = e(s), z = w(s), g = Math.atan2(z[1] - a[1], z[0] - a[0]); hand(c, z[0] + C(g) * 5, z[1] + S(g) * 5, g, rusuh ? 'open' : 'fist', L.skin, .94 + (U.g - 1) * .5); this.lengan(c, L, U, s, a, z); } this.baju(c, L, U, ayun);
    }
    if (L.tas) this.tas(c, L, ayun); const kerahDulu = L.collar !== 'tudung' && L.collar !== 'tegak'; if (kerahDulu) this.kerah(c, L); this.kepala(c, r, L, -b * 1.2 * A, -b * .02 * A + (o.toleh || 0) + (rusuh ? S(t * 37) * .16 * rusuh : 0)); if (!kerahDulu) this.kerah(c, L); c.restore(); c.restore();
  }
};

/* pose tampak belakang untuk poster menu */
ANIM.siap3 = (r, t) => ({ hy: 5 + S(t * 2.4) * 2, hx: S(t * 1.2) * 1.5, aRs: -.3, aRe: .55, fLx: 22, fRx: -22, turn: .14, f: 14, z: .8 });
ANIM.maju3 = (r, t) => { const p = r.phase, a = C(p), b = S(p); return { hy: 5 + C(2 * p) * 4, hx: a * 3.4, lean: a * .025, aRs: -.24 - b * .1, aRe: .6 + b * .3, fLx: 17, fRx: -17, fLy: -Math.max(0, -b) * 30, fRy: -Math.max(0, b) * 30, turn: .14, f: 42, z: 1 }; };
ANIM.lari3 = (r, t) => { const p = r.phase, a = C(p), b = S(p); return { hy: 6 + C(2 * p) * 8, hx: a * 6, lean: a * .06, head: -a * .04, aRs: -.5 - b * .2, aRe: 1.3 + b * .5, fLx: 15, fRx: -15, fLy: -Math.max(0, -b) * 66, fRy: -Math.max(0, b) * 66, turn: .16, f: 48, z: 1 }; };
