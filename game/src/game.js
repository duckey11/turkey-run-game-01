// game.js - state machine, loop utama, fisika pemain, HUD.
// Status: 'title' | 'playing' | 'paused' | 'end'

import { CANVAS, GAME, PLAYER, FARMER, STAGES } from './config.js';
import { World, clamp } from './world.js';
import { Renderer } from './render.js';
import { SoundFX } from './audio.js';
import { Input, pointInRect } from './input.js';

export class Game {
  constructor(canvas, seed) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.renderer = new Renderer(this.ctx);
    this.input = new Input(canvas);
    this.sfx = new SoundFX();
    this.seed = seed || 1;
    this.world = new World(this.seed);
    this.state = 'title';
    this.won = false;
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.lives = GAME.lives;
    this.lastTs = 0;
    this.time = 0;
    this.startButton = null;
    this.restartButton = null;
    this.player = this._freshPlayer();
    this._raf = 0;
    this._running = false;
  }

  _freshPlayer() {
    return {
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
  }

  start() {
    if (this._running) return;
    this._running = true;
    this.lastTs = performance.now();
    const loop = (ts) => {
      if (!this._running) return;
      const dt = clamp((ts - this.lastTs) / 1000, 0, 0.05);
      this.lastTs = ts;
      this.update(dt);
      this.render();
      this.input.endFrame();
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  stop() {
    this._running = false;
    cancelAnimationFrame(this._raf);
  }

  // Dipakai ?shot= dan tes: lompat ke status tertentu tanpa input.
  setState(s) {
    this.state = s;
  }

  beginRun() {
    this.sfx.unlock();
    this.sfx.resume();
    this.world = new World(this.seed);
    this.player = this._freshPlayer();
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.lives = GAME.lives;
    this.won = false;
    this.state = 'playing';
    this.sfx.click();
  }

  endRun(won) {
    this.won = won;
    this.state = 'end';
    if (won) this.sfx.fanfare();
    else this.sfx.caught();
  }

  update(dt) {
    this.time += dt;

    if (this.state === 'title') {
      if (this.input.wasPressed('Enter', ' ', 'Spacebar')) {
        this.beginRun();
        return;
      }
      const click = this.input.consumeClick();
      if (click && this.startButton && pointInRect(click.x, click.y, this.startButton)) {
        this.beginRun();
      }
      return;
    }

    if (this.state === 'end') {
      if (this.input.wasPressed('r', 'R', 'Enter', ' ', 'Spacebar')) {
        this.beginRun();
        return;
      }
      const click = this.input.consumeClick();
      if (click && this.restartButton && pointInRect(click.x, click.y, this.restartButton)) {
        this.beginRun();
      }
      return;
    }

    if (this.state === 'paused') {
      if (this.input.wasPressed('p', 'P')) this.state = 'playing';
      this.input.consumeClick();
      return;
    }

    // --- playing ---
    if (this.input.wasPressed('p', 'P')) {
      this.state = 'paused';
      return;
    }
    if (this.input.wasPressed('m', 'M')) {
      this.sfx.toggleMute();
    }
    this.sfx.resume();

    const p = this.player;
    const wantJump = this.input.wasPressed(' ', 'Spacebar', 'ArrowUp', 'w', 'W');
    const duckHeld = this.input.isDown('ArrowDown', 's', 'S');

    // Menunduk: badan lebih pendek, tidak bisa lompat sambil menunduk.
    p.ducking = duckHeld && p.onGround;
    p.h = p.ducking ? PLAYER.duckHeight : PLAYER.height;
    if (p.ducking) p.y = CANVAS.groundY - p.h;

    if (wantJump && (p.onGround || p.coyote > 0) && !p.ducking) {
      p.vy = PLAYER.jumpVelocity;
      p.onGround = false;
      p.coyote = 0;
      this.sfx.jump();
    }

    // Gravitasi.
    p.vy += PLAYER.gravity * dt;
    p.y += p.vy * dt;
    if (p.y >= CANVAS.groundY - p.h) {
      p.y = CANVAS.groundY - p.h;
      p.vy = 0;
      if (!p.onGround) p.onGround = true;
    } else {
      p.onGround = false;
    }
    if (p.onGround) p.coyote = PLAYER.coyoteMs / 1000;
    else p.coyote = Math.max(0, p.coyote - dt);

    // Efek lambat setelah kena rintangan.
    if (p.slowTimer > 0) p.slowTimer -= dt;

    this.world.update(dt, p);

    // Skor dari jarak.
    this.score = Math.floor(this.world.distanceM) * GAME.meterScore
      + this.corn * GAME.cornScore
      + this.feathers * GAME.featherScore;

    const events = this.world.checkCollisions(p);
    if (events.corn > 0) {
      this.corn += events.corn;
      this.sfx.corn();
    }
    if (events.feather > 0) {
      this.feathers += events.feather;
      this.sfx.feather();
    }
    if (events.hit) {
      this.lives -= 1;
      p.slowTimer = 1.1; // kalkun tersandung, petani mendekat
      this.sfx.hit();
      if (this.lives <= 0) {
        this.endRun(false);
        return;
      }
    }

    // Petani menyentuh kalkun.
    if (this.world.isCaught()) {
      this.endRun(false);
      return;
    }

    // Sampai hutan setelah tahap dapur.
    if (this.world.isFinished()) {
      this.endRun(true);
    }
  }

  render() {
    const stage = this.world.stage();
    this.renderer.clear();
    this.renderer.drawBackground(stage, this.world.distancePx, this.time);

    if (this.state === 'title') {
      // Kalkun idle di halaman, petani jauh di kiri.
      this.renderer.drawTurkey(this.player, this.time, false);
      this.renderer.drawFarmer(20, this.time);
      this.startButton = this.renderer.drawTitleScreen();
      const hover = pointInRect(this.input.mouse.x, this.input.mouse.y, this.startButton);
      this.renderer.drawButton(this.startButton, 'MULAI', hover);
      return;
    }

    // Dunia (rintangan + item + pemain + petani).
    for (const o of this.world.obstacles) this.renderer.drawObstacle(o);
    for (const pk of this.world.pickups) this.renderer.drawPickup(pk, this.time);
    const invincible = this.time - this.world.lastHitAt < GAME.hitCooldownMs / 1000;
    this.renderer.drawTurkey(this.player, this.time, invincible);
    this.renderer.drawFarmer(this.world.farmerX(), this.time);

    this.renderer.drawHUD({
      score: this.score,
      distanceM: this.world.distanceM,
      lives: this.lives,
      stageName: STAGES[this.world.stageIndex()].name,
      muted: this.sfx.muted,
    });

    if (this.state === 'paused') {
      this.renderer.drawPauseScreen();
      return;
    }

    if (this.state === 'end') {
      this.restartButton = this.renderer.drawEndScreen(
        this.won, this.score, this.world.distanceM, this.corn
      );
      const hover = pointInRect(this.input.mouse.x, this.input.mouse.y, this.restartButton);
      this.renderer.drawButton(this.restartButton, 'MAIN LAGI (R)', hover);
    }
  }
}
