// main.js - boot: baca query ?shot= / ?seed=, buat Game, jalan loop.

import { Game } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = params.get('seed') || '1';

const game = new Game(canvas, Number(seed) || 1);
window.__game = game; // untuk play-test otomatis via DevTools/CDP

if (shot) {
  applyShot(game, shot, seed);
}

game.start();
