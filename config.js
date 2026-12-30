'use strict';
/* ============================================================
   KONFIGURASI GAME: aman diubah tanpa menyentuh kode lain.

   MENGGANTI TAMPILAN HERO:
   - foto   : unggah gambar sejajar index.html lalu tulis 'hendra.png'.
              Gambar itu tampil di layar Pilih Hero.
   - tampil : ciri karakter di dalam game (kulit, rambut, baju, celana).
     hair   : slick | short | messy | curly | side | crew | thin | bald
     muka   : bentuk wajah, mata, alis, kumis, jenggot, rambut (penjelasan di wajah.js)
     hat    : cap | band | peci | helm      type : tee | shirt | polo | flannel | jacket | bomber | batik | stripe
   ============================================================ */
const HEROES = [
  { nama: 'Hendra', julukan: 'Si Kalem', foto: null, senjata: 'air',
    tampil: { skin: '#d6a074', hairCol: '#1b1719', type: 'polo', short: true, top: '#27375c', lisKerah: '#f4f4f0', lisLengan: '#f4f4f0', pants: '#4a5060', shoe: 'pantofel', watch: true, sh: 54,
      muka: { lebar: 34.5, rahang: 29, dagu: 12, tinggi: 51, telinga: 1.22, rambut: 'mundur', mata: { w: 9.6, h: 7, sayu: .05 }, alis: { t: 4.6, l: 11.5, y: -17, a: 4 }, hidung: 8.8, bibir: { w: 13, t: 4.6, col: '#b9705f' }, senyum: .42, gigi: true, kumis: 'tipis' } } },
  { nama: 'Acep', julukan: 'Raja Sendal', foto: null, senjata: 'sendal',
    tampil: { skin: '#cf986c', hairCol: '#17141a', type: 'bomber', puff: true, collar: 'tegak', top: '#2d5a48', inner: '#1f2026', kaos: true, pita: '#f1efe7', sleeve: '#f1efe7', pundak: '#2d5a48', tas: '#cf2430', pants: '#3a5590', jeans: true, shoe: 'sandal', shoeCol: '#3f8fd0', sh: 56,
      muka: { lebar: 34.5, rahang: 31.5, dagu: 16, tinggi: 51, telinga: 1.05, rambut: 'samping', mata: { w: 8.6, h: 5, sayu: .55, kantung: true, miring: -1.4 }, alis: { t: 4.6, l: 10.5, y: -15.5, a: 1.6 }, hidung: 8.6, bibir: { w: 11.5, t: 5.4, col: '#a9604f' }, senyum: .05 } } },
  { nama: 'Rully', julukan: 'Jari Kilat', foto: null, senjata: 'karet',
    tampil: { skin: '#d8a478', hairCol: '#1d181a', type: 'tee', short: true, longgar: true, top: '#5c3b2c', pants: '#ece6d8', shoeCol: '#f2efe8', watch: true, sh: 56,
      muka: { lebar: 37.5, rahang: 32, dagu: 14, tinggi: 49, rambut: 'poni', bingkai: '#5b3a28', mata: { w: 8.6, h: 5.4, sipit: 1 }, alis: { t: 5.8, l: 11.5, y: -19.5, a: 3 }, hidung: 9.4, bibir: { w: 15.5, t: 4.4, col: '#b4675a' }, senyum: .62, gigi: true, kumis: 'tipis', jenggot: 'tipis' } } },
  { nama: 'Ridho', julukan: 'Tukang Galon', foto: null, senjata: 'galon',
    tampil: { skin: '#c58c62', hairCol: '#141217', type: 'track', collar: 'tegak', top: '#2f343e', motif: '#2f343e', pants: '#2c3d5c', jeans: true, lanyard: '#3f7fd0', watch: true, fat: 10, sh: 58, tebal: 1.08,
      muka: { lebar: 38, rahang: 35, dagu: 16, tinggi: 47, rambut: 'jambul', dagu2: true, mata: { w: 8.4, h: 5.2, sayu: .55 }, alis: { t: 4.6, l: 11, y: -15.5, a: 2.6 }, hidung: 9.4, bibir: { w: 11, t: 5.6, col: '#a85f50' }, senyum: .06, kumis: 'tipis' } } },
  { nama: 'Dimas', julukan: 'Anak Skena', foto: null, senjata: 'gabus',
    tampil: { skin: '#c1845a', hairCol: '#1a1516', type: 'tee', short: true, longgar: true, top: '#8a8f98', gambar: '#33363e', pants: '#3f5a86', jeans: true, shoeCol: '#f2efe8', sh: 55, fat: 5,
      muka: { lebar: 37.5, rahang: 33, dagu: 15, tinggi: 48, rambut: 'poni', topi: { col: '#3d3633' }, mata: { w: 9, h: 5, sipit: 1.1 }, alis: { t: 6.4, l: 11.5, y: -14.5, a: 3.4 }, hidung: 9.8, bibir: { w: 15, t: 4.6, col: '#b0604f' }, senyum: .62, gigi: true, kumis: 'sedang', jenggot: 'kambing' } } },
  { nama: 'Ihsan', julukan: 'Mata Elang', foto: null, senjata: 'jitu',
    tampil: { skin: '#b87747', hairCol: '#171316', type: 'track', collar: 'tegak', top: '#26272e', sleeve: '#c9252d', lisLengan: '#f6f6f2', motif: '#f6f6f2', pants: '#2c3c5a', jeans: true, shoeCol: '#e6d9bd', fat: 36, sh: 76, tebal: 1.42, h: 1.07, w: 1.12,
      muka: { skala: 1.1, lebar: 40.5, rahang: 38, dagu: 18, tinggi: 47, rambut: 'ikal', dagu2: true, mata: { w: 8, h: 4.6, sipit: 1.1 }, alis: { t: 5.6, l: 11, y: -14.5, a: 3.4 }, hidung: 10.4, bibir: { w: 14.5, t: 4.6, col: '#a4584a' }, senyum: .5, kumis: 'tebal', jenggot: 'tipis' } } },
  { nama: 'Hasan', julukan: 'Bantal Maut', foto: null, senjata: 'bantal',
    tampil: { skin: '#ca8f64', hairCol: '#1d1719', type: 'shirt', top: '#76804a', pants: '#3a3d49', shoeCol: '#4a382c', slim: true, sh: 50,
      muka: { lebar: 33.5, rahang: 26.5, dagu: 11, tinggi: 53, telinga: 1.18, rambut: 'sisir', mata: { w: 9, h: 5.2, sipit: .8, miring: .8 }, alis: { t: 4.6, l: 11, y: -15.5, a: 1.8 }, hidung: 8.8, bibir: { w: 16, t: 4.2, col: '#b06455' }, senyum: .72, gigi: true } } },
  { nama: 'Rio', julukan: 'Dobel Gelembung', foto: null, senjata: 'gelembung',
    tampil: { skin: '#cd966a', hairCol: '#2a1c1a', type: 'hoodie', collar: 'tudung', puff: true, top: '#6b6275', pants: '#2d3144', jeans: true, shoeCol: '#f2f0ea', sh: 54,
      muka: { lebar: 35.5, rahang: 29.5, dagu: 13, tinggi: 49, telinga: 1.06, rambut: 'tirai', mata: { w: 9.4, h: 6.2, sayu: .1 }, alis: { t: 5, l: 11.5, y: -15.5, a: 2 }, hidung: 9.2, bibir: { w: 12.5, t: 5, col: '#a65b4e' }, senyum: .34, gigi: true, kumis: 'tipis' }, mole: .62 } },
  { nama: 'Devi', julukan: 'Topi Merah Membara', foto: null, senjata: 'termos',
    tampil: { skin: '#d5a37a', hairCol: '#1c1719', type: 'puffer', top: '#5d7fae', camo: ['#3f5f8e', '#87a5cb', '#2f486f', '#a9bfda'], inner: '#3f6fae', sleeve: '#3f6fae', collar: 'tegak', pants: '#3d5784', jeans: true, shoeCol: '#3b2a22', sh: 57,
      muka: { lebar: 35, rahang: 30, dagu: 14, tinggi: 51, rambut: 'poni', topi: { col: '#e3181f', cap: '#ffe9d8', nyala: true }, mata: { w: 9, h: 5.4, sayu: .45 }, alis: { t: 4.4, l: 11, y: -14, a: 2 }, hidung: 9, bibir: { w: 12, t: 5, col: '#ad6655' }, senyum: .02, kumis: 'tipis', jenggot: 'dagu' } } }
];
/* dmg=kerusakan, cd=jeda tembak(dtk), mag=isi peluru, rl=waktu isi ulang, rad=radius kena(px), t=waktu peluru terbang */
const WEAPONS = {
  air:       { nama: 'Pistol Air',        info: 'Seimbang, cocok untuk pemula',  dmg: 1.0, cd: .22, mag: 12, rl: 1.1, rad: 26, t: .12, col: '#4db8ee', bar: [3, 3, 3], sfx: 'air' },
  sendal:    { nama: 'Ketapel Sendal',    info: 'Sekali kena, langsung oleng',   dmg: 2.5, cd: .58, mag: 6,  rl: 1.3, rad: 30, t: .17, col: '#3f8fd0', bar: [5, 2, 2], sfx: 'sendal' },
  karet:     { nama: 'Blaster Karet',     info: 'Tembakan paling cepat',         dmg: .58, cd: .11, mag: 24, rl: 1.4, rad: 20, t: .1,  col: '#d6335c', bar: [2, 5, 4], sfx: 'karet' },
  galon:     { nama: 'Semprotan Galon',   info: 'Area semprot lebar',            dmg: .95, cd: .32, mag: 10, rl: 1.4, rad: 58, t: .14, col: '#7cc8ee', bar: [3, 2, 3], sfx: 'air' },
  gabus:     { nama: 'Pistol Gabus',      info: 'Isi ulang super cepat',         dmg: 1.25, cd: .28, mag: 8, rl: .55, rad: 24, t: .11, col: '#d9b283', bar: [3, 3, 2], sfx: 'gabus' },
  jitu:      { nama: 'Senapan Jitu',      info: 'Kena kepala, kerusakan 2x',     dmg: 2.0, cd: .48, mag: 6,  rl: 1.2, rad: 20, t: .05, col: '#ff6b5e', bar: [4, 2, 1], sfx: 'gabus', head: 2 },
  bantal:    { nama: 'Bazoka Bantal',     info: 'Meledak jadi hujan bulu',       dmg: 2.6, cd: 1.0,  mag: 3,  rl: 1.7, rad: 70, t: .24, col: '#fff7e6', bar: [5, 1, 1], sfx: 'bantal' },
  gelembung: { nama: 'Dobel Gelembung',   info: 'Peluru paling banyak',          dmg: .68, cd: .13, mag: 30, rl: 1.6, rad: 28, t: .2,  col: '#bfeaff', bar: [2, 5, 5], sfx: 'gelembung' },
  termos:    { nama: 'Termos Kopi',       info: 'Cipratan kopi dingin, bikin melek', dmg: 1.4, cd: .32, mag: 9, rl: 1.2, rad: 40, t: .14, col: '#a0623a', bar: [4, 3, 2], sfx: 'air' }
};

const KOKOP = { skin: '#dda274', hair: 'slick', hairCol: '#1b191d', type: 'bomber', puff: true, top: '#efe8d8', inner: '#26262c', pants: '#2b3f63', jeans: true, shoe: 'sneaker', shoeCol: '#2a2a31', shades: true, minPucker: .34, lip: '#cf6459', sh: 54, watch: true, mole: true, cape: '#d92b3a' };
/* Rudiee sebelum kena kutukan: Direktur Dessnaram */
const RUDIEE = { ...KOKOP, minPucker: 0, cape: null, type: 'shirt', puff: false, jeans: false, top: '#f6f2ea', tie: '#a3222f', pants: '#23263a', shoe: 'pantofel', pocket: false };

/* Monster Nazrul: rekan kantor yang hobinya menghalangi tembakan sambil minta gorengan */
const NAZRUL = { skin: '#d8a47c', hairCol: '#17151a', type: 'shirt', short: true, top: '#6d7352', pants: '#242a3d', shoeCol: '#3a2e28', lanyard: '#26272f', watch: true, fat: 11, sh: 58, tebal: 1.08, h: 1.05, w: 1.05,
  muka: { lebar: 38, rahang: 33.5, dagu: 15, tinggi: 49, telinga: 1.12, rambut: 'belah', dagu2: true, mata: { w: 8.8, h: 5.2, sipit: 1.1, sayu: .3 }, alis: { t: 4.4, l: 11, y: -15, a: 2.4 }, hidung: 9.6, bibir: { w: 16.5, t: 4.6, col: '#b2665a' }, senyum: .66, gigi: true } };const WARGA = {
  karyawan: { skin: '#e3b086', hair: 'pony', hairCol: '#2a1c1a', lash: true, lip: '#d0555a', type: 'blouse', top: '#e7789a', pants: '#2b2d3a', slim: true, sh: 43, h: .95, lanyard: '#2f6fb5', shoe: 'pantofel' },
  hijab: { skin: '#dba67c', hair: 'hijab', hijab: '#7fb7a8', lash: true, lip: '#c9565c', type: 'blouse', top: '#f0e4d0', skirt: '#5d5478', sh: 43, h: .94, lanyard: '#d0453f', shoe: 'pantofel' },
  batik: { skin: '#c08657', hair: 'thin', hairCol: '#2b2524', stache: true, type: 'batik', top: '#8a4b2a', motif: '#e8b45a', motif2: '#3d2418', pants: '#26262e', fat: 14, sh: 55, short: true, shoe: 'pantofel', watch: true },
  kacamata: { skin: '#e0ab7e', hair: 'short', hairCol: '#1e1a1d', glasses: true, type: 'shirt', top: '#8fb4d9', pants: '#3b3f52', slim: true, sh: 50, lanyard: '#e0a030', shoe: 'pantofel' },
  dasi: { skin: '#cf9566', hair: 'side', hairCol: '#1f1b1f', type: 'shirt', top: '#f1f0ea', tie: '#b5342f', pants: '#2c2f3c', sh: 54, shoe: 'pantofel', pocket: false },
  bapak: { skin: '#c18755', hair: 'thin', hairCol: '#2a2422', type: 'polo', short: true, top: '#c79a35', pants: '#5b4636', fat: 16, sh: 56, shoe: 'sandal', shoeCol: '#5a3a28', beard: .16 },
  ibu: { skin: '#cf9768', hair: 'bun', hairCol: '#241b1b', lash: true, lip: '#cc4b52', type: 'daster', short: true, top: '#c2476f', motif: '#ffd3e0', skirt: '#c2476f', skirtY: 40, sh: 47, h: .92, fat: 10, shoe: 'sandal', shoeCol: '#e08a3a' },
  ojek: { skin: '#b97f52', hair: 'short', hairCol: '#1d1a1c', hat: 'helm', hatCol: '#3da35d', type: 'jacket', top: '#3da35d', motif: '#1d2a24', pants: '#2a2d36', sh: 55, stache: true },
  mahasiswi: { skin: '#e2ae84', hair: 'long', hairCol: '#2c1d1b', lash: true, lip: '#cf5a5f', type: 'tee', short: true, top: '#4aa3ad', pants: '#3a4d78', jeans: true, slim: true, sh: 43, h: .94, hairpin: '#f2c14e', shoe: 'sneaker', shoeCol: '#f0ece4' },
  proyek: { skin: '#ab7146', hair: 'short', hairCol: '#1d1a1c', hat: 'helm', hatCol: '#f2b632', type: 'tee', top: '#e8722c', vest: '#f3f08a', pants: '#4a5468', sh: 57, shoeCol: '#7a5a36', beard: .22 },
  ibuwarung: { skin: '#c78f60', hair: 'hijab', hijab: '#d98a3d', lash: true, lip: '#c4494f', type: 'blouse', top: '#6f9e5b', apron: '#f2ead8', skirt: '#7a4a3c', sh: 48, h: .92, fat: 14, shoe: 'sandal', shoeCol: '#8a4a7a' },
  peci: { skin: '#b67d50', hair: 'short', hairCol: '#5d5654', hat: 'peci', hatCol: '#1f2029', type: 'shirt', top: '#f3efe4', skirt: '#2e7a4a', plaid: '#d9e08a', sh: 53, stache: true, shoe: 'sandal', shoeCol: '#4a3a2c' }
};
