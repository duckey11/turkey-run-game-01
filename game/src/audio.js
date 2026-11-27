// audio.js - efek suara yang disintesis dengan WebAudio, tanpa file audio.
// Semua bunyi dibuat dari oscillator + gain envelope di kode.

import { AUDIO } from './config.js';

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._unlocked = false;
  }

  // AudioContext hanya boleh dibuat setelah gestur pengguna; panggil dari
  // handler start / keydown pertama.
  unlock() {
    if (this._unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._unlocked = true;
    } catch (e) {
      this.ctx = null;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, durMs, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + durMs / 1000);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + durMs / 1000 + 0.02);
    } catch (e) {
      // Abaikan: suara tidak boleh mematikan game.
    }
  }

  jump() {
    this._tone(AUDIO.jumpFreq, 160, 'square', 0.12, AUDIO.jumpFreq * 1.8);
  }

  corn() {
    this._tone(AUDIO.coinFreq, 90, 'sine', 0.16);
    if (!this.ctx || this.muted) return;
    // Nada kedua sedikit lebih tinggi, dijadwalkan setelah yang pertama.
    setTimeout(() => this._tone(AUDIO.coinFreq * 1.5, 120, 'sine', 0.14), 70);
  }

  feather() {
    this._tone(660, 100, 'triangle', 0.16, 990);
    setTimeout(() => this._tone(990, 140, 'triangle', 0.14, 1320), 80);
  }

  hit() {
    this._tone(AUDIO.hitFreq, 240, 'sawtooth', 0.2, 70);
  }

  caught() {
    this._tone(392, 200, 'sawtooth', 0.18, 300);
    setTimeout(() => this._tone(311, 220, 'sawtooth', 0.18, 220), 180);
    setTimeout(() => this._tone(233, 420, 'sawtooth', 0.18, 110), 380);
  }

  fanfare() {
    AUDIO.fanfareNotes.forEach((n, i) => {
      setTimeout(() => this._tone(n, 220, 'triangle', 0.18), i * 150);
    });
  }

  click() {
    this._tone(700, 50, 'square', 0.08);
  }
}
