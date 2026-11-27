// config.js - konstanta dan tuning game "Turkey Trot: Thanksgiving Escape"
// Semua angka di satu tempat supaya mudah di-tune tanpa menyentuh logika.

export const CANVAS = {
  width: 960,
  height: 540,
  groundY: 452,
};

export const PLAYER = {
  x: 170,            // posisi horizontal tetap di layar (dunia bergerak)
  width: 46,
  height: 54,
  duckHeight: 32,
  jumpVelocity: -880,
  gravity: 2400,
  coyoteMs: 110,
};

export const FARMER = {
  width: 52,
  height: 78,
  baseGap: 210,      // jarak awal di belakang kalkun (px)
  catchGap: 34,      // kalau gap <= ini, kalkun tertangkap
  maxGap: 300,
};

export const GAME = {
  baseSpeed: 300,        // px/detik di awal
  maxSpeed: 560,
  speedPerMeter: 0.55,   // tambah kecepatan per meter jarak
  lives: 3,
  hitCooldownMs: 1400,  // kebal sesaat setelah kena rintangan
  stageLength: 400,      // meter per tahap
  stageCount: 3,
  cornScore: 10,
  featherScore: 25,
  meterScore: 1,         // skor per meter
  spawnMinGap: 300,      // jarak antar rintangan (px), menyempit per tahap
  spawnMaxGap: 620,
};

export const STAGES = [
  {
    name: 'Halaman Peternakan',
    sky: ['#ffd9a0', '#f7b267'],
    ground: '#a9713f',
    groundTop: '#c98f4e',
    obstacles: ['fence', 'hay', 'puddle'],
    decor: 'farm',
  },
  {
    name: 'Lumbung',
    sky: ['#e8a04c', '#c97b2d'],
    ground: '#8a5a2b',
    groundTop: '#a9743a',
    obstacles: ['crate', 'pitchfork', 'hay'],
    decor: 'barn',
  },
  {
    name: 'Dapur',
    sky: ['#f2c14e', '#d98e32'],
    ground: '#7c4a21',
    groundTop: '#96602c',
    obstacles: ['pot', 'knife', 'oven'],
    decor: 'kitchen',
  },
];

// Jenis rintangan: w/h, apakah harus lompat (jump) atau menunduk (duck),
// dan apakah bisa ditabrak dari samping saja (ground) atau jatuh dari atas.
export const OBSTACLES = {
  fence:     { w: 34, h: 52, kind: 'jump',  label: 'pagar' },
  hay:       { w: 56, h: 44, kind: 'jump',  label: 'tumpukan jerami' },
  puddle:    { w: 74, h: 12, kind: 'jump',  label: 'genangan' },
  crate:     { w: 52, h: 52, kind: 'jump',  label: 'peti' },
  pitchfork: { w: 30, h: 62, kind: 'jump',  label: 'garpu rumput' },
  pot:       { w: 58, h: 46, kind: 'jump',  label: 'panci' },
  knife:     { w: 26, h: 96, kind: 'duck',  label: 'pisau ukir' }, // mengayun dari atas
  oven:      { w: 66, h: 60, kind: 'duck',  label: 'semburan oven' }, // api dari atas
  branch:    { w: 90, h: 26, kind: 'duck',  label: 'dahan rendah' },
  laundry:   { w: 80, h: 30, kind: 'duck',  label: 'jemuran' },
};

// Rintangan "duck" ekstra yang muncul di semua tahap (dahan / jemuran).
export const OVERHEAD_POOL = ['branch', 'laundry'];

export const COLORS = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6b4423',
  turkeyHead: '#d97b4f',
  turkeyBeak: '#e8a13c',
  turkeyFeather: '#5d3a1a',
  farmerShirt: '#3e6b8f',
  farmerPants: '#4a3b2a',
  farmerHat: '#e8c33c',
  corn: '#f2c230',
  featherGold: '#e8a13c',
  heart: '#d94f3d',
  hudText: '#3a2410',
  hudPanel: 'rgba(255, 244, 214, 0.88)',
};

export const AUDIO = {
  jumpFreq: 520,
  coinFreq: 880,
  hitFreq: 160,
  fanfareNotes: [523, 659, 784, 1047],
};
