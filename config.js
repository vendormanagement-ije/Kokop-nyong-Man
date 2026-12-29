'use strict';
/* ============================================================
   KONFIGURASI GAME: aman diubah tanpa menyentuh kode lain.

   MENGGANTI TAMPILAN HERO:
   - foto   : unggah gambar sejajar index.html lalu tulis 'hendra.png'.
              Gambar itu tampil di layar Pilih Hero.
   - tampil : ciri karakter di dalam game (kulit, rambut, baju, celana).
     hair   : slick | short | messy | curly | side | crew | thin | bald
     hat    : cap | band | peci | helm      type : tee | shirt | polo | flannel | jacket | bomber | batik | stripe
   ============================================================ */
const HEROES = [
  { nama: 'Hendra', julukan: 'Si Kalem', foto: null, senjata: 'air',
    tampil: { skin: '#d9a273', hair: 'side', hairCol: '#1f1b1f', type: 'shirt', top: '#3f7fb5', pants: '#3a3f4b', motif: '#ffffff', shoe: 'pantofel', sh: 54 } },
  { nama: 'Acep', julukan: 'Raja Sendal', foto: null, senjata: 'sendal',
    tampil: { skin: '#b97d50', hair: 'messy', hairCol: '#251c1a', type: 'tee', short: true, top: '#d8452e', pants: '#4a4238', motif: '#ffe28a', shoe: 'sandal', shoeCol: '#3f8fd0', hat: 'band', hatCol: '#f4c430', sh: 55 } },
  { nama: 'Rully', julukan: 'Jari Kilat', foto: null, senjata: 'karet',
    tampil: { skin: '#e0ad80', hair: 'crew', hairCol: '#1b191c', type: 'jacket', top: '#2f9c76', motif: '#f2f2e6', pants: '#26304a', jeans: true, sh: 53, phones: '#e0483e' } },
  { nama: 'Ridho', julukan: 'Tukang Galon', foto: null, senjata: 'galon',
    tampil: { skin: '#c68c5c', hair: 'short', hairCol: '#1f1a1b', type: 'polo', short: true, top: '#e98b2a', pants: '#2c3d5c', jeans: true, fat: 13, sh: 58, hat: 'cap', hatCol: '#2563a8', hatMark: '#ffffff' } },
  { nama: 'Dimas', julukan: 'Anak Skena', foto: null, senjata: 'gabus',
    tampil: { skin: '#dba67a', hair: 'curly', hairCol: '#2a1d18', type: 'flannel', top: '#a33b3b', motif: '#1f2430', pants: '#1f2228', glasses: true, slim: true, sh: 50 } },
  { nama: 'Ihsan', julukan: 'Mata Elang', foto: null, senjata: 'jitu',
    tampil: { skin: '#cf9868', hair: 'slick', hairCol: '#1c181a', type: 'shirt', top: '#5f7a4a', pants: '#51493b', beard: .3, sh: 54, shoeCol: '#5a3d28' } },
  { nama: 'Hasan', julukan: 'Bantal Maut', foto: null, senjata: 'bantal',
    tampil: { skin: '#b67a4e', hair: 'thin', hairCol: '#221c1c', type: 'stripe', short: true, top: '#f1ead8', motif: '#7a4fb0', pants: '#33364a', fat: 20, stache: true, sh: 61 } },
  { nama: 'Rio', julukan: 'Dobel Gelembung', foto: null, senjata: 'gelembung',
    tampil: { skin: '#e3b48a', hair: 'messy', hairCol: '#5a3420', type: 'bomber', puff: true, top: '#e56b9a', inner: '#f4f1ea', pants: '#2d3144', jeans: true, sh: 53, shoeCol: '#f2f0ea' } },
  { nama: 'Devi', julukan: 'Bapak Komplek', foto: null, senjata: 'termos',
    tampil: { skin: '#bd8352', hair: 'short', hairCol: '#6a6361', hat: 'cap', hatCol: '#d8202c', hatMark: '#ffffff', type: 'polo', short: true, top: '#e9dfc4', pants: '#4b4a45', fat: 22, sh: 59, stache: true, beard: .14, kerut: true, watch: true, shoe: 'sandal', shoeCol: '#5a3a28' } }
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

/* hp = darah, siap = detik ancang-ancang sebelum kokop terjadi */
const LEVELS = [
  { nama: 'KANTOR', sub: 'Lembur Berujung Kokop', bg: 'kantor', hp: 26, siap: 3.3, lari: 3.0, lempar: 8, warga: 5, tokoh: ['karyawan', 'hijab', 'batik', 'kacamata', 'dasi'], jurus: [], musik: 0 },
  { nama: 'PERKOTAAN', sub: 'Kokop Turun ke Jalan', bg: 'kota', hp: 34, siap: 2.8, lari: 3.7, lempar: 7, warga: 5, tokoh: ['bapak', 'ibu', 'ojek', 'mahasiswi', 'proyek'], jurus: ['zigzag', 'kendaraan'], musik: 1 },
  { nama: 'WARUNG MAKAN', sub: 'Menu Spesial: Kokop Kuah', bg: 'warung', hp: 42, siap: 2.4, lari: 4.2, lempar: 6, warga: 5, tokoh: ['ibuwarung', 'peci', 'bapak', 'mahasiswi', 'proyek'], jurus: ['zigzag', 'bayangan', 'hujan', 'asap'], musik: 2 }
];
const NYAWA = 6, KOKOP_MAKS = 7;

const KOKOP = { skin: '#dda274', hair: 'slick', hairCol: '#1b191d', type: 'bomber', puff: true, top: '#efe8d8', inner: '#26262c', pants: '#2b3f63', jeans: true, shoe: 'sneaker', shoeCol: '#2a2a31', shades: true, minPucker: .34, lip: '#cf6459', sh: 54, watch: true, mole: true, cape: '#d92b3a' };
/* Rudiee sebelum kena kutukan: Direktur Dessnaram */
const RUDIEE = { ...KOKOP, minPucker: 0, cape: null, type: 'shirt', puff: false, jeans: false, top: '#f6f2ea', tie: '#a3222f', pants: '#23263a', shoe: 'pantofel', pocket: false };

const WARGA = {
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
