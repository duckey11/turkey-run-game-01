// render.js - semua gambar digambar dengan kode canvas, tanpa aset eksternal.
// Palet musim gugur: oranye, cokelat, emas, krem.

import { CANVAS, COLORS, PLAYER, FARMER, STAGES, OBSTACLES } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  }

  drawBackground(stage, distancePx, time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS.height);
    grad.addColorStop(0, stage.sky[0]);
    grad.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);

    // Matahari sore.
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 830, 76, 34, 34);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ellipse(ctx, 830, 76, 52, 52);

    // Awan melayang pelan.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 - distancePx * 0.08) % 1100 + 1100) % 1100 - 60;
      const cy = 60 + i * 46;
      ellipse(ctx, cx, cy, 44, 16);
      ellipse(ctx, cx + 30, cy + 6, 34, 13);
      ellipse(ctx, cx - 32, cy + 7, 30, 12);
    }

    this._drawDecor(stage, distancePx);

    // Tanah.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CANVAS.groundY, CANVAS.width, CANVAS.height - CANVAS.groundY);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, CANVAS.groundY, CANVAS.width, 10);
    // Garis rumput / kerikil bergerak.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 97 - distancePx) % 1000 + 1000) % 1000 - 20;
      ctx.fillRect(gx, CANVAS.groundY + 22 + (i % 3) * 16, 14, 3);
    }
  }

  _drawDecor(stage, distancePx) {
    const ctx = this.ctx;
    if (stage.decor === 'farm') {
      // Pohon musim gugur di kejauhan.
      for (let i = 0; i < 4; i++) {
        const tx = ((i * 260 - distancePx * 0.3) % 1100 + 1100) % 1100 - 40;
        ctx.fillStyle = '#7a4a21';
        ctx.fillRect(tx - 4, 330, 9, 80);
        ctx.fillStyle = i % 2 ? '#d97b2f' : '#e8a13c';
        ellipse(ctx, tx, 315, 52, 42);
        ellipse(ctx, tx - 30, 330, 30, 24);
        ellipse(ctx, tx + 32, 330, 30, 24);
      }
      // Rumah peternakan kecil.
      const hx = ((700 - distancePx * 0.3) % 1400 + 1400) % 1400 - 200;
      ctx.fillStyle = '#f4e3c2';
      ctx.fillRect(hx, 330, 130, 82);
      ctx.fillStyle = '#a34d2d';
      ctx.beginPath();
      ctx.moveTo(hx - 12, 332);
      ctx.lineTo(hx + 65, 288);
      ctx.lineTo(hx + 142, 332);
      ctx.closePath();
      ctx.fill();
    } else if (stage.decor === 'barn') {
      // Lumbung merah besar.
      const bx = ((500 - distancePx * 0.3) % 1300 + 1300) % 1300 - 180;
      ctx.fillStyle = '#a63a26';
      ctx.fillRect(bx, 300, 190, 112);
      ctx.fillStyle = '#7c2a1a';
      ctx.beginPath();
      ctx.moveTo(bx - 10, 302);
      ctx.lineTo(bx + 95, 252);
      ctx.lineTo(bx + 200, 302);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4e3c2';
      ctx.fillRect(bx + 70, 340, 50, 72);
      ctx.strokeStyle = '#7c2a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 70, 340);
      ctx.lineTo(bx + 120, 412);
      ctx.moveTo(bx + 120, 340);
      ctx.lineTo(bx + 70, 412);
      ctx.stroke();
    } else {
      // Dapur: jendela + rak di kejauhan (dinding hangat).
      ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
      for (let i = 0; i < 3; i++) {
        const wx = 120 + i * 320;
        roundRect(ctx, wx, 120, 110, 130, 10);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(120, 60, 20, 0.35)';
      ctx.fillRect(0, 300, CANVAS.width, 8);
    }
  }

  drawObstacle(o) {
    const ctx = this.ctx;
    switch (o.type) {
      case 'fence': {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(o.x, o.y + 6, o.w, 8);
        ctx.fillRect(o.x, o.y + 26, o.w, 8);
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(o.x + 3, o.y, 7, o.h);
        ctx.fillRect(o.x + o.w - 10, o.y, 7, o.h);
        break;
      }
      case 'hay': {
        ctx.fillStyle = '#e8b64c';
        ellipse(ctx, o.x + o.w / 2, o.y + o.h - 8, o.w / 2, o.h / 2 - 4);
        ctx.strokeStyle = '#c98f2e';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(o.x + o.w / 2 + i * 9, o.y + 8);
          ctx.quadraticCurveTo(o.x + o.w / 2 + i * 12, o.y + o.h / 2, o.x + o.w / 2 + i * 9, o.y + o.h - 10);
          ctx.stroke();
        }
        break;
      }
      case 'puddle': {
        ctx.fillStyle = '#7fa8c9';
        ellipse(ctx, o.x + o.w / 2, o.y + 6, o.w / 2, 7);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ellipse(ctx, o.x + o.w / 2 - 12, o.y + 4, 16, 2);
        break;
      }
      case 'crate': {
        ctx.fillStyle = '#b07a3e';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#7a4a21';
        ctx.lineWidth = 3;
        ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(o.x + o.w, o.y + o.h);
        ctx.moveTo(o.x + o.w, o.y);
        ctx.lineTo(o.x, o.y + o.h);
        ctx.stroke();
        break;
      }
      case 'pitchfork': {
        ctx.fillStyle = '#8a8f96';
        ctx.fillRect(o.x + o.w / 2 - 2, o.y + 18, 4, o.h - 18);
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(o.x + o.w / 2 + i * 9, o.y + 20);
          ctx.lineTo(o.x + o.w / 2 + i * 9, o.y);
          ctx.lineTo(o.x + o.w / 2 + i * 9 + 5, o.y + 8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(o.x + o.w / 2 - 3, o.y + 34, 6, o.h - 34);
        break;
      }
      case 'pot': {
        ctx.fillStyle = '#5a5f66';
        roundRect(ctx, o.x, o.y + 8, o.w, o.h - 8, 8);
        ctx.fill();
        ctx.fillStyle = '#3c4046';
        ellipse(ctx, o.x + o.w / 2, o.y + 10, o.w / 2, 6);
        ctx.fillStyle = '#8a8f96';
        ctx.fillRect(o.x - 8, o.y + 16, 10, 5);
        ctx.fillRect(o.x + o.w - 2, o.y + 16, 10, 5);
        break;
      }
      case 'knife': {
        // Pisau mengayun dari atas, bilah ke bawah.
        const sway = Math.sin(o.swing) * 14;
        ctx.save();
        ctx.translate(o.x + o.w / 2 + sway, o.y);
        ctx.rotate(Math.sin(o.swing) * 0.25);
        ctx.fillStyle = '#c8ccd2';
        ctx.beginPath();
        ctx.moveTo(-6, 26);
        ctx.lineTo(6, 26);
        ctx.lineTo(6, 78);
        ctx.lineTo(0, 96);
        ctx.lineTo(-6, 78);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4a2c14';
        ctx.fillRect(-6, 0, 12, 28);
        ctx.restore();
        break;
      }
      case 'oven': {
        // Oven + api menyembur dari atas.
        const flame = 0.6 + 0.4 * Math.sin(o.swing * 2);
        ctx.fillStyle = '#3c4046';
        roundRect(ctx, o.x, o.y + 22, o.w, o.h - 22, 6);
        ctx.fill();
        ctx.fillStyle = '#e8a13c';
        ctx.beginPath();
        ctx.moveTo(o.x + 8, o.y + 26);
        ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 26 - 46 * flame, o.x + o.w - 8, o.y + 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f2d13c';
        ctx.beginPath();
        ctx.moveTo(o.x + 18, o.y + 26);
        ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 26 - 26 * flame, o.x + o.w - 18, o.y + 26);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'branch': {
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(o.x, o.y + 8, o.w, 10);
        ctx.fillStyle = '#7a9a3a';
        for (let i = 0; i < 5; i++) {
          ellipse(ctx, o.x + 10 + i * 17, o.y + 4, 12, 7);
        }
        break;
      }
      case 'laundry': {
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(o.x, o.y + 2, o.w, 4);
        const cols = ['#e8e3d3', '#d94f3d', '#3e6b8f'];
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = cols[i];
          ctx.fillRect(o.x + 8 + i * 26, o.y + 6, 20, 22);
        }
        break;
      }
      default:
        break;
    }
  }

  drawPickup(p, time) {
    const ctx = this.ctx;
    const bob = Math.sin(time * 4 + p.x * 0.05) * 3;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x + 9, p.y + 9 + bob);
      ctx.fillStyle = COLORS.corn;
      ellipse(ctx, 0, 0, 8, 11);
      ctx.strokeStyle = '#c98f2e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -6);
      ctx.lineTo(-4, 6);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.moveTo(4, -6);
      ctx.lineTo(4, 6);
      ctx.stroke();
      ctx.fillStyle = '#7a9a3a';
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(-7, 16);
      ctx.lineTo(7, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Bulu emas.
      ctx.save();
      ctx.translate(p.x + 9, p.y + 9 + bob);
      ctx.rotate(Math.sin(time * 3) * 0.3);
      ctx.fillStyle = COLORS.featherGold;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(0, -4, 2.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTurkey(player, time, invincible) {
    const ctx = this.ctx;
    const run = Math.sin(time * 14) * 4;
    ctx.save();
    if (invincible && Math.floor(time * 12) % 2 === 0) {
      ctx.globalAlpha = 0.45; // berkedip saat kebal
    }
    const x = player.x;
    const y = player.y;
    const w = player.w;
    const h = player.h;
    // Ekor (kipas bulu).
    ctx.fillStyle = COLORS.turkeyFeather;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(x + 8, y + h * 0.55);
      ctx.rotate(i * 0.35 - 0.4);
      ctx.beginPath();
      ctx.ellipse(-14, 0, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Badan.
    ctx.fillStyle = COLORS.turkeyBody;
    ellipse(ctx, x + w / 2, y + h * 0.62, 22, 19);
    // Sayap.
    ctx.fillStyle = COLORS.turkeyWing;
    ctx.save();
    ctx.translate(x + w / 2 - 2, y + h * 0.6);
    ctx.rotate(player.onGround ? Math.sin(time * 14) * 0.25 : -0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Leher + kepala.
    ctx.fillStyle = COLORS.turkeyHead;
    ctx.fillRect(x + w - 16, y + 2, 10, 18);
    ellipse(ctx, x + w - 10, y + 4, 11, 10);
    // Jengger.
    ctx.fillStyle = '#d94f3d';
    ellipse(ctx, x + w - 12, y - 6, 5, 4);
    ellipse(ctx, x + w - 6, y - 7, 4, 3);
    // Paruh + mata.
    ctx.fillStyle = COLORS.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(x + w - 1, y + 2);
    ctx.lineTo(x + w + 8, y + 5);
    ctx.lineTo(x + w - 1, y + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, x + w - 8, y + 2, 2, 2.5);
    // Kaki (berlari).
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 6, y + h - 4);
    ctx.lineTo(x + w / 2 - 8 + run, y + h + 2);
    ctx.moveTo(x + w / 2 + 6, y + h - 4);
    ctx.lineTo(x + w / 2 + 8 - run, y + h + 2);
    ctx.stroke();
    ctx.restore();
  }

  drawFarmer(x, time) {
    const ctx = this.ctx;
    const y = CANVAS.groundY - FARMER.height;
    const run = Math.sin(time * 12) * 5;
    ctx.save();
    // Topi jerami.
    ctx.fillStyle = COLORS.farmerHat;
    ellipse(ctx, x + FARMER.width / 2, y + 6, 26, 7);
    ctx.fillStyle = '#d9b42c';
    ctx.fillRect(x + FARMER.width / 2 - 13, y - 12, 26, 18);
    // Kepala.
    ctx.fillStyle = '#e8b98a';
    ellipse(ctx, x + FARMER.width / 2, y + 22, 11, 11);
    // Badan (kemeja kotak).
    ctx.fillStyle = COLORS.farmerShirt;
    roundRect(ctx, x + 10, y + 34, 32, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#2c4a63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 44);
    ctx.lineTo(x + 42, y + 44);
    ctx.moveTo(x + 26, y + 34);
    ctx.lineTo(x + 26, y + 60);
    ctx.stroke();
    // Lengan terulur ke depan (mengejar).
    ctx.strokeStyle = COLORS.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 38, y + 40);
    ctx.lineTo(x + 56, y + 34);
    ctx.stroke();
    // Celana + kaki berlari.
    ctx.fillStyle = COLORS.farmerPants;
    ctx.fillRect(x + 12, y + 60, 12, 16);
    ctx.fillRect(x + 28, y + 60, 12, 16);
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(x + 8 + run, y + 74, 16, 5);
    ctx.fillRect(x + 28 - run, y + 74, 16, 5);
    ctx.restore();
  }

  drawHUD(state) {
    const ctx = this.ctx;
    // Panel atas.
    ctx.fillStyle = COLORS.hudPanel;
    roundRect(ctx, 12, 10, 360, 64, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Skor: ' + state.score, 26, 30);
    ctx.font = '16px sans-serif';
    ctx.fillText('Jarak: ' + Math.floor(state.distanceM) + ' m', 26, 56);
    ctx.fillText('Tahap: ' + state.stageName, 190, 56);
    // Hati.
    for (let i = 0; i < 3; i++) {
      const hx = 300 + i * 26;
      const hy = 30;
      ctx.fillStyle = i < state.lives ? COLORS.heart : 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 6);
      ctx.bezierCurveTo(hx - 9, hy - 3, hx - 5, hy - 10, hx, hy - 4);
      ctx.bezierCurveTo(hx + 5, hy - 10, hx + 9, hy - 3, hx, hy + 6);
      ctx.fill();
    }
    // Ikon mute / pause di kanan atas.
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText((state.muted ? 'Suara: MATI (M)' : 'Suara: HIDUP (M)') + '   |   P: jeda', CANVAS.width - 16, 26);
    ctx.fillText('Space lompat  |  Bawah menunduk', CANVAS.width - 16, 48);
  }

  drawButton(rect, label, hover) {
    const ctx = this.ctx;
    ctx.fillStyle = hover ? '#f2c230' : '#e8a13c';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.stroke();
    ctx.fillStyle = '#3a2410';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  }

  drawTitleScreen() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(58, 36, 16, 0.45)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TURKEY TROT', CANVAS.width / 2, 120);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#f2c230';
    ctx.fillText('Thanksgiving Escape', CANVAS.width / 2, 158);
    ctx.fillStyle = '#fff4d6';
    ctx.font = '18px sans-serif';
    const lines = [
      'Kalkun kabur dari meja Thanksgiving! Lari, lompat, menunduk,',
      'kumpulkan jagung, dan jangan sampai petani menangkapmu.',
      '',
      'Space / Atas / W : lompat      Bawah / S : menunduk',
      'P : jeda      M : suara mati/hidup      R : mulai lagi',
      '',
      'Lewati 3 tahap: Halaman Peternakan, Lumbung, Dapur.',
      'Sampai ke hutan dan kamu LOLOS!',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, CANVAS.width / 2, 210 + i * 26));
    return { x: CANVAS.width / 2 - 110, y: 400, w: 220, h: 56 };
  }

  drawPauseScreen() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JEDA', CANVAS.width / 2, 250);
    ctx.font = '18px sans-serif';
    ctx.fillText('Tekan P untuk lanjut', CANVAS.width / 2, 292);
  }

  drawEndScreen(won, score, distanceM, corn) {
    const ctx = this.ctx;
    ctx.fillStyle = won ? 'rgba(30, 90, 40, 0.55)' : 'rgba(90, 30, 20, 0.55)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#c8f2a0' : '#ffd9a0';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', CANVAS.width / 2, 180);
    ctx.fillStyle = '#fff4d6';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      won
        ? 'Kalkun sampai ke hutan. Thanksgiving tahun ini aman!'
        : 'Petani menangkap kalkun. Besok kamu jadi menu utama.',
      CANVAS.width / 2, 228
    );
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Skor: ' + score + '    Jarak: ' + Math.floor(distanceM) + ' m    Jagung: ' + corn, CANVAS.width / 2, 290);
    ctx.font = '18px sans-serif';
    ctx.fillText('Tekan R atau klik tombol di bawah untuk main lagi', CANVAS.width / 2, 330);
    return { x: CANVAS.width / 2 - 110, y: 380, w: 220, h: 56 };
  }
}
