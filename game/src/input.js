// input.js - keyboard + mouse, tanpa network.
// Mengumpulkan aksi sekali-tekan (pressed) dan status tahan (held).

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set(); // aksi sekali tekan, dikonsumsi tiap frame
    this.mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
    this._onKeyDown = (e) => this._keydown(e);
    this._onKeyUp = (e) => this._keyup(e);
    this._onMouseMove = (e) => this._mousemove(e);
    this._onMouseDown = (e) => this._mousedown(e);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
  }

  _keydown(e) {
    const k = e.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      this.pressed.add(k);
    }
    this.keys.add(k);
  }

  _keyup(e) {
    this.keys.delete(e.key);
  }

  _mousemove(e) {
    const r = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - r.left) * (this.canvas.width / r.width);
    this.mouse.y = (e.clientY - r.top) * (this.canvas.height / r.height);
  }

  _mousedown(e) {
    this._mousemove(e);
    this.mouse.clicked = true;
    this.mouse.clickX = this.mouse.x;
    this.mouse.clickY = this.mouse.y;
  }

  // Apakah tombol baru saja ditekan (sekali saja, lalu dikonsumsi).
  wasPressed(...names) {
    for (const n of names) {
      if (this.pressed.has(n)) return true;
    }
    return false;
  }

  isDown(...names) {
    for (const n of names) {
      if (this.keys.has(n)) return true;
    }
    return false;
  }

  // Klik mouse sekali tekan, dikembalikan sebagai koordinat lalu dikonsumsi.
  consumeClick() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    return { x: this.mouse.clickX, y: this.mouse.clickY };
  }

  // Dipanggil di akhir tiap frame: bersihkan aksi sekali-tekan.
  endFrame() {
    this.pressed.clear();
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
  }
}

// Uji titik di dalam tombol persegi (dipakai render.js + game.js).
export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
