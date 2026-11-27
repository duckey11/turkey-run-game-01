// world.js - level, rintangan, AI petani, tabrakan, dan item.
// Dunia bergerak ke kiri; kalkun diam di PLAYER.x. Semua posisi dalam px
// relatif layar; jarak tempuh dalam meter (1 m = 10 px dunia).

import { CANVAS, GAME, PLAYER, FARMER, STAGES, OBSTACLES, OVERHEAD_POOL } from './config.js';

// RNG kecil berbasis seed (mulberry32) supaya ?shot= deterministik.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed || 1);
    this.reset();
  }

  reset() {
    this.distancePx = 0;      // total px dunia yang sudah dilewati
    this.distanceM = 0;
    this.speed = GAME.baseSpeed;
    this.obstacles = [];      // {type, x, y, w, h, kind, passed, swing}
    this.pickups = [];        // {kind:'corn'|'feather', x, y, taken}
    this.nextSpawnX = 900;    // x layar tempat rintangan berikutnya muncul
    this.time = 0;
    this.farmerGap = FARMER.baseGap; // jarak petani di belakang kalkun
    this.farmerAnim = 0;
    this.lastHitAt = -9999;
  }

  stageIndex() {
    return Math.min(STAGES.length - 1, Math.floor(this.distanceM / GAME.stageLength));
  }

  stage() {
    return STAGES[this.stageIndex()];
  }

  isFinished() {
    return this.distanceM >= GAME.stageLength * GAME.stageCount;
  }

  update(dt, player) {
    this.time += dt;
    // Kecepatan naik seiring jarak.
    this.speed = Math.min(
      GAME.maxSpeed,
      GAME.baseSpeed + this.distanceM * GAME.speedPerMeter
    );
    const dx = this.speed * dt;
    this.distancePx += dx;
    this.distanceM = this.distancePx / 10;

    this._spawnAhead();
    this._moveEntities(dx);
    this._updateFarmer(dt, player);
    this._cleanup();
  }

  _spawnAhead() {
    const stage = this.stage();
    const diff = this.stageIndex(); // 0..2, makin sulit
    while (this.nextSpawnX < CANVAS.width + 500) {
      const pool = stage.obstacles;
      let type = pool[Math.floor(this.rng() * pool.length)];
      // ~22% rintangan atas (harus menunduk), makin sering di tahap akhir.
      if (this.rng() < 0.18 + diff * 0.06) {
        type = OVERHEAD_POOL[Math.floor(this.rng() * OVERHEAD_POOL.length)];
      }
      const def = OBSTACLES[type];
      const y = def.kind === 'duck'
        ? CANVAS.groundY - 96 // gantung di udara, kepala kalkun berdiri kena
        : CANVAS.groundY - def.h;
      this.obstacles.push({
        type,
        x: this.nextSpawnX,
        y,
        w: def.w,
        h: def.h,
        kind: def.kind,
        passed: false,
        swing: this.rng() * Math.PI * 2,
      });
      // Kadang taruh jagung di atas rintangan lompat (reward lompatan).
      if (def.kind === 'jump' && this.rng() < 0.55) {
        this.pickups.push({
          kind: 'corn',
          x: this.nextSpawnX + def.w / 2 - 9,
          y: CANVAS.groundY - def.h - 46,
          taken: false,
        });
      } else if (this.rng() < 0.35) {
        // Baris jagung di tanah.
        const n = 2 + Math.floor(this.rng() * 3);
        for (let i = 0; i < n; i++) {
          this.pickups.push({
            kind: 'corn',
            x: this.nextSpawnX + 70 + i * 34,
            y: CANVAS.groundY - 46,
            taken: false,
          });
        }
      }
      // Bulu emas jarang, melayang tinggi (butuh lompat penuh).
      if (this.rng() < 0.12) {
        this.pickups.push({
          kind: 'feather',
          x: this.nextSpawnX + 130,
          y: CANVAS.groundY - 150,
          taken: false,
        });
      }
      const gap = GAME.spawnMinGap + this.rng() * (GAME.spawnMaxGap - GAME.spawnMinGap);
      this.nextSpawnX += Math.max(240, gap - diff * 60);
    }
  }

  _moveEntities(dx) {
    for (const o of this.obstacles) {
      o.x -= dx;
      o.swing += dx * 0.01;
    }
    for (const p of this.pickups) p.x -= dx;
    this.nextSpawnX -= dx;
  }

  _cleanup() {
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
  }

  // Petani: mendekat kalau kalkun lambat / kena rintangan, menjauh kalau
  // kalkun lari mulus. Animasi lari dari waktu.
  _updateFarmer(dt, player) {
    this.farmerAnim += dt * 10;
    const target = player.slowTimer > 0 ? FARMER.catchGap + 40 : FARMER.baseGap;
    // Petani berlari sedikit lebih cepat dari kalkun saat kalkun melambat.
    const rate = player.slowTimer > 0 ? 140 : 55;
    if (this.farmerGap > target) {
      this.farmerGap = Math.max(target, this.farmerGap - rate * dt);
    } else {
      this.farmerGap = Math.min(FARMER.maxGap, this.farmerGap + 26 * dt);
    }
  }

  farmerX() {
    return PLAYER.x - this.farmerGap - FARMER.width;
  }

  // Cek tabrakan kalkun vs rintangan + item. Kembalikan event.
  // player: {x, y, w, h, vy, onGround, slowTimer}
  // Mengembalikan { hit: obstacle|null, corn: n, feather: n }
  checkCollisions(player) {
    const result = { hit: null, corn: 0, feather: 0 };
    const box = { x: player.x, y: player.y, w: player.w, h: player.h };
    const now = this.time;

    for (const o of this.obstacles) {
      // Rintangan yang sudah dilewati tidak dihitung lagi.
      if (o.passed) continue;
      // Pisau mengayun: hitbox menyempit saat ayunan ke samping.
      let ob = { x: o.x, y: o.y, w: o.w, h: o.h };
      if (o.type === 'knife') {
        const sway = Math.sin(o.swing) * 14;
        ob.x += sway;
        ob.w = 14;
      }
      if (o.type === 'oven') {
        // Api menyembur naik-turun; saat api rendah hitbox lebih pendek.
        const flame = 0.6 + 0.4 * Math.sin(o.swing * 2);
        ob.h = o.h * flame;
        ob.y = o.y + o.h - ob.h;
      }
      if (rectsOverlap(box, ob)) {
        o.passed = true;
        if (now - this.lastHitAt > GAME.hitCooldownMs / 1000) {
          this.lastHitAt = now;
          result.hit = o;
        }
      } else if (o.x + o.w < player.x) {
        o.passed = true;
      }
    }

    for (const p of this.pickups) {
      if (p.taken) continue;
      const pb = { x: p.x, y: p.y, w: 18, h: 18 };
      if (rectsOverlap(box, pb)) {
        p.taken = true;
        if (p.kind === 'corn') result.corn += 1;
        else result.feather += 1;
      }
    }
    return result;
  }

  // Kalkun tertangkap kalau petani sudah terlalu dekat.
  isCaught() {
    return this.farmerGap <= FARMER.catchGap;
  }
}
