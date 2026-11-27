// shots.js - keadaan tetap untuk ?shot=title | play | end (&seed=1).
// Dipakai untuk screenshot deterministik. Tidak ada acak di luar seed:
// dunia di-seed, lalu di-simulasikan sejumlah langkah tetap.

import { CANVAS, PLAYER, GAME } from './config.js';
import { World } from './world.js';

// Jalankan simulasi dunia tanpa input selama `steps` frame 1/60 detik.
function simulate(world, player, steps) {
  for (let i = 0; i < steps; i++) {
    player.y = CANVAS.groundY - player.h;
    player.vy = 0;
    player.onGround = true;
    world.update(1 / 60, player);
  }
}

export function applyShot(game, shot, seed) {
  const seedNum = Number(seed) || 1;
  game.seed = seedNum;

  if (shot === 'title') {
    game.state = 'title';
    game.world = new World(seedNum);
    game.player = {
      x: PLAYER.x,
      y: CANVAS.groundY - PLAYER.height,
      w: PLAYER.width,
      h: PLAYER.height,
      vy: 0,
      onGround: true,
      ducking: false,
      coyote: 0,
      slowTimer: 0,
    };
    game.score = 0;
    game.corn = 0;
    game.feathers = 0;
    game.lives = GAME.lives;
    game.time = 1.2; // pose lari yang enak dilihat
    return;
  }

  if (shot === 'play') {
    game.beginRun();
    // Simulasi ~7 detik permainan: dunia sudah ramai, petani mengejar,
    // kalkun di udara (baru saja lompat) supaya adegan hidup.
    simulate(game.world, game.player, 420);
    game.player.y = CANVAS.groundY - PLAYER.height - 90;
    game.player.vy = -260;
    game.player.onGround = false;
    game.world.farmerGap = 150; // petani sudah dekat
    game.lives = GAME.lives; // HUD penuh untuk screenshot
    game.score = Math.floor(game.world.distanceM) * GAME.meterScore + 30;
    game.corn = 3;
    game.state = 'playing';
    game.time = 7.0;
    return;
  }

  if (shot === 'end') {
    game.beginRun();
    simulate(game.world, game.player, 300);
    game.score = 1234;
    game.corn = 12;
    game.lives = 0;
    game.endRun(false);
    game.time = 5.0;
    return;
  }

  // Tanpa ?shot=: layar judul biasa.
  game.state = 'title';
}
