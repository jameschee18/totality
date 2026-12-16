(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  T.register('registry', {
    enter: function () {
      this.t = 0;
      this.phase = 'intro';
      this.pages = T.data.audit.pages;
      this.index = 0;
      this.stamping = false;
      this.stampT = 0;
      this.lastStamped = false;
      this.target = { x: 620, y: 396, w: 160, h: 44 };
      this.stamped = [];
      this.missT = 0;
      this.missX = 0;
      this.missY = 0;
      this.resetStamp();
      this.doneT = 0;
      this.doneIndex = 0;
      this.dim = 0;
      this.eclipsed = false;
      this.chimeTimer = 10;
      this.caption = null;
      this.captionAge = 0;
      this.dots = this.makeDots();
      this.events = [
        { t: 0.3, text: 'Stock did not reconcile.' },
        { t: 1.8, text: 'You initialized it anyway.' },
        { t: 3.0, eclipse: true },
        { t: 4.0, text: 'At 11:04, the moon covered the sun.' },
        { t: 5.8, text: 'The light went. The chimes stopped.' },
        { t: 7.2, text: 'The tracker dot went out.' },
        { t: 9.0, go: true }
      ];

      T.ui.show(T.data.registry.intro);
    },

    makeDots: function () {
      var dots = [];
      var seed = 48271;
      function rand() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      }
      for (var i = 0; i < 118; i++) {
        dots.push({
          x: 74 + rand() * 194,
          y: 62 + rand() * 246,
          r: 1.1 + rand() * 1.7,
          phase: rand() * Math.PI * 2
        });
      }
      dots.push({ x: 206, y: 310, r: 3, phase: 0, john: true });
      return dots;
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    update: function (dt) {
      this.t += dt;
      T.hud.update(dt);
      T.hud.setWall(3580);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 3.4) this.caption = null;
      }

      if (this.phase === 'intro') {
        if (!T.ui.open) {
          this.phase = 'audit';
          this.showCaption('Initial each page.');
        }
        return;
      }

      if (this.phase === 'audit') {
        this.chimeTimer -= dt;
        if (this.chimeTimer <= 0) {
          this.chimeTimer = 13;
          T.hud.chime(Math.random() * 1.4 - 0.7);
        }

        if (this.stamping) {
          this.stampT += dt;
          if (this.stampT > 0.55) {
            this.stamping = false;
            this.stampT = 0;
            this.stamped[this.index] = true;
            if (this.index >= this.pages.length - 1) {
              this.lastStamped = true;
              this.phase = 'done';
              this.doneT = 0;
              T.audio.thud(58, { gain: 0.12, dur: 0.7 });
            } else {
              this.index++;
              this.resetStamp();
              T.audio.tick(0.025);
            }
          }
        } else if (!T.ui.open) {
          var speed = 280 * dt;
          if (T.input.isDown('KeyA') || T.input.isDown('ArrowLeft')) this.stampX -= speed;
          if (T.input.isDown('KeyD') || T.input.isDown('ArrowRight')) this.stampX += speed;
          if (T.input.isDown('KeyW') || T.input.isDown('ArrowUp')) this.stampY -= speed;
          if (T.input.isDown('KeyS') || T.input.isDown('ArrowDown')) this.stampY += speed;
          this.stampX = Math.max(440, Math.min(880, this.stampX));
          this.stampY = Math.max(140, Math.min(450, this.stampY));

          if (this.missT > 0) this.missT -= dt;

          if (T.input.clicked) {
            if (T.input.clickX >= 410 && T.input.clickX <= 910 &&
                T.input.clickY >= 102 && T.input.clickY <= 472) {
              this.stampX = T.input.clickX;
              this.stampY = T.input.clickY;
              if (this.onTarget()) this.tryStamp();
            }
          }
          if (T.input.consume('KeyE') || T.input.consume('Space')) this.tryStamp();
        }
        return;
      }

      if (this.phase === 'done') {
        this.doneT += dt;

        if (this.dim < 1 && this.doneT > 3.0) {
          this.dim = Math.min(1, this.dim + dt * 0.42);
        }

        while (this.doneIndex < this.events.length && this.doneT >= this.events[this.doneIndex].t) {
          var ev = this.events[this.doneIndex];
          if (ev.text) this.showCaption(ev.text);
          if (ev.eclipse) {
            this.eclipsed = true;
            T.hud.lose();
            T.audio.thud(40, { gain: 0.2, dur: 1.9 });
            T.audio.drone(true);
          }
          if (ev.go) {
            T.go('eclipse');
          }
          this.doneIndex++;
        }
      }
    },

    resetStamp: function () {
      this.stampX = 810;
      this.stampY = 432;
      this.missT = 0;
    },

    onTarget: function () {
      var t = this.target;
      return this.stampX > t.x + 5 && this.stampX < t.x + t.w - 5 &&
             this.stampY > t.y + 5 && this.stampY < t.y + t.h - 5;
    },

    tryStamp: function () {
      if (this.stamping || this.phase !== 'audit') return;

      if (!this.onTarget()) {
        this.missT = 0.7;
        this.missX = this.stampX;
        this.missY = this.stampY;
        this.showCaption('The stamp misses the line.');
        T.audio.tick(0.018);
        return;
      }

      this.stamping = true;
      this.stampT = 0;
      this.missT = 0;
      T.audio.tick(0.04);
    },

    draw: function (ctx) {
      var base = ctx.createLinearGradient(0, 0, 0, H);
      base.addColorStop(0, '#25231e');
      base.addColorStop(1, '#1b1a17');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      var lamp = ctx.createRadialGradient(650, 90, 30, 650, 90, 560);
      lamp.addColorStop(0, 'rgba(255, 232, 176, 0.16)');
      lamp.addColorStop(0.5, 'rgba(255, 232, 176, 0.05)');
      lamp.addColorStop(1, 'rgba(255, 232, 176, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, W, H);

      this.drawDesk(ctx);
      this.drawMap(ctx);
      this.drawPaper(ctx);
      this.drawInk(ctx);

      if (this.dim > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(4, 6, 11, ' + (this.dim * 0.72) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      this.drawHud(ctx);
      this.drawCaption(ctx);
      T.draw.vignette(ctx, 0.62);
    },

    drawDesk: function (ctx) {
      ctx.save();
      ctx.strokeStyle = 'rgba(214, 196, 160, 0.045)';
      ctx.lineWidth = 1;
      for (var y = 40; y < H; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(W, y + 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(0, 0, W, 24);
      ctx.fillRect(0, H - 22, W, 22);

      ctx.fillStyle = 'rgba(201, 168, 98, 0.16)';
      ctx.fillRect(0, 24, W, 1);
      ctx.restore();
    },

    drawMap: function (ctx) {
      var x = 46;
      var y = 126;
      var w = 326;
      var h = 330;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(x + 7, y + 9, w, h);

      ctx.fillStyle = '#0e1315';
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(201, 168, 98, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      ctx.fillStyle = 'rgba(214, 203, 176, 0.55)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'TRACKER MAP', x + 16, y + 24, 2.2, 'left');

      ctx.fillStyle = 'rgba(201, 168, 98, 0.55)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SOLIS', x + 16, y + 48, 2, 'left');
      T.draw.spaced(ctx, 'STOCK', x + 268, y + 48, 2, 'left');

      ctx.strokeStyle = 'rgba(122, 136, 128, 0.12)';
      for (var gx = x + 20; gx < x + w - 20; gx += 34) {
        ctx.beginPath();
        ctx.moveTo(gx + 0.5, y + 62);
        ctx.lineTo(gx + 0.5, y + h - 16);
        ctx.stroke();
      }
      for (var gy = y + 62; gy < y + h - 16; gy += 34) {
        ctx.beginPath();
        ctx.moveTo(x + 14, gy + 0.5);
        ctx.lineTo(x + w - 14, gy + 0.5);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(224, 214, 190, 0.3)';
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(x + 286.5, y + 62);
      ctx.lineTo(x + 286.5, y + h - 16);
      ctx.stroke();
      ctx.setLineDash([]);

      var pulse = 1 + T.hud.pulse * 0.8;
      var dotAlpha = 1 - this.dim * 0.85;

      for (var i = 0; i < this.dots.length; i++) {
        var d = this.dots[i];
        if (this.eclipsed) {
          ctx.globalAlpha = dotAlpha * (0.35 + 0.25 * Math.sin(this.t * 3 + d.phase));
        } else {
          ctx.globalAlpha = (d.john ? 1 : 0.58 + 0.35 * T.hud.pulse) * dotAlpha;
        }
        ctx.fillStyle = d.john ? '#f2d68c' : '#c9a44c';
        ctx.beginPath();
        ctx.arc(x + d.x, y + d.y, d.r * (d.john ? pulse : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!this.eclipsed) {
        ctx.strokeStyle = 'rgba(242, 214, 140, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x + 206, y + 310, 8 + T.hud.pulse * 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(180, 164, 130, 0.28)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'J. SMITH', x + 214, y + 326, 1.2, 'left');

      ctx.strokeStyle = 'rgba(160, 144, 112, 0.28)';
      ctx.lineWidth = 1;
      for (var k = 0; k < 5; k++) {
        var ty = y + 210 + k * 14;
        ctx.beginPath();
        ctx.moveTo(x + 302, ty);
        ctx.lineTo(x + 318, ty + 5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(201, 168, 98, 0.22)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'PAPER ONLY', x + w - 10, y + 304, 1.1, 'right');

      ctx.restore();
    },

    drawPaper: function (ctx) {
      var x = 410;
      var y = 102;
      var w = 500;
      var h = 370;
      var page = this.pages[this.index];

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.fillRect(x + 9, y + 11, w, h);

      ctx.fillStyle = '#f4efe1';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(190, 176, 146, 0.65)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      ctx.fillStyle = '#6f6350';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'REGISTRY OF POSITION', x + 30, y + 30, 2.4, 'left');

      ctx.fillStyle = 'rgba(111, 99, 80, 0.65)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'AUDIT OF TRACKERS  ·  FORM 9', x + 30, y + 46, 1.8, 'left');

      ctx.strokeStyle = 'rgba(148, 128, 92, 0.5)';
      ctx.beginPath();
      ctx.moveTo(x + 30, y + 58);
      ctx.lineTo(x + w - 30, y + 58);
      ctx.stroke();

      ctx.fillStyle = '#40382d';
      ctx.font = '600 24px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, page.name, x + 30, y + 96, 1.6, 'left');

      ctx.fillStyle = 'rgba(111, 99, 80, 0.45)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'ENTRY', x + w - 88, y + 96, 1.8, 'left');

      var rowY = y + 146;
      for (var i = 0; i < page.rows.length; i++) {
        var row = page.rows[i];
        ctx.fillStyle = page.mismatch && i === 1 ? '#7d3c2f' : '#5f5544';
        ctx.font = '13px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'left';
        ctx.fillText(row[0], x + 32, rowY);

        ctx.strokeStyle = 'rgba(130, 112, 82, 0.28)';
        ctx.setLineDash([1, 4]);
        ctx.beginPath();
        ctx.moveTo(x + 190, rowY - 4);
        ctx.lineTo(x + w - 124, rowY - 4);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = page.mismatch && i === 1 ? '#7d3c2f' : '#40382d';
        ctx.font = '13px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(row[1], x + w - 32, rowY);

        rowY += 46;
      }

      ctx.strokeStyle = 'rgba(148, 128, 92, 0.55)';
      ctx.beginPath();
      ctx.moveTo(x + 32, rowY - 20);
      ctx.lineTo(x + w - 32, rowY - 20);
      ctx.stroke();

      ctx.fillStyle = '#6f6350';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'TOTAL', x + 32, rowY + 6, 2, 'left');

      ctx.fillStyle = page.mismatch ? '#7d3c2f' : '#40382d';
      ctx.font = page.mismatch ? '13px Georgia, "Times New Roman", serif' : '15px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(page.total, x + w - 32, rowY + 8);

      if (page.mismatch) {
        ctx.fillStyle = 'rgba(125, 60, 47, 0.75)';
        ctx.font = '8px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'right';
        ctx.fillText('Δ 35', x + w - 32, rowY + 24);
      }

      ctx.fillStyle = 'rgba(111, 99, 80, 0.6)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'PAGE ' + (this.index + 1) + ' / ' + this.pages.length, x + 30, y + h - 24, 1.8, 'left');

      if (this.phase === 'audit') {
        this.drawStampTarget(ctx);
        if (this.missT > 0) this.drawMiss(ctx);
      }

      if (this.stamping || this.stamped[this.index] ||
          (this.phase === 'done' && this.lastStamped)) {
        var prog = this.phase === 'done' ? 1 : Math.min(1, this.stampT / 0.16);
        this.drawStamp(ctx, this.target.x + this.target.w / 2,
          this.target.y + this.target.h / 2, prog);
      }

      if (this.phase === 'audit' && !this.stamping) {
        this.drawStampTool(ctx, this.stampX, this.stampY);
      }

      ctx.restore();
    },

    drawStampTarget: function (ctx) {
      var t = this.target;
      var hot = this.onTarget();

      ctx.save();
      ctx.fillStyle = hot ? 'rgba(201, 168, 96, 0.08)' : 'rgba(46, 79, 140, 0.045)';
      ctx.fillRect(t.x, t.y, t.w, t.h);

      ctx.strokeStyle = hot ? 'rgba(201, 168, 96, 0.9)' : 'rgba(46, 79, 140, 0.48)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(t.x + 0.5, t.y + 0.5, t.w - 1, t.h - 1);
      ctx.setLineDash([]);

      ctx.fillStyle = hot ? 'rgba(125, 96, 38, 0.9)' : 'rgba(46, 79, 140, 0.55)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'INITIAL HERE', t.x + t.w / 2, t.y - 7, 1.6, 'center');
      ctx.restore();
    },

    drawMiss: function (ctx) {
      var a = Math.min(1, this.missT / 0.28) * 0.55;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#2e4f8c';
      ctx.beginPath();
      ctx.arc(this.missX, this.missY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * 0.55;
      ctx.beginPath();
      ctx.arc(this.missX + 7, this.missY + 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawStampTool: function (ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath();
      ctx.ellipse(5, 12, 28, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // handle
      ctx.strokeStyle = '#725d34';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(0, -14);
      ctx.stroke();
      ctx.fillStyle = '#a98548';
      T.draw.roundRect(ctx, -10, -44, 20, 12, 4);
      ctx.fill();

      // neck
      ctx.fillStyle = '#5f4f2e';
      ctx.fillRect(-3, -14, 6, 10);

      // brass body
      var body = ctx.createLinearGradient(-26, 0, 26, 0);
      body.addColorStop(0, '#8f7138');
      body.addColorStop(0.45, '#c6a258');
      body.addColorStop(1, '#8b6c34');
      ctx.fillStyle = body;
      T.draw.roundRect(ctx, -25, -5, 50, 17, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(74, 56, 26, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // ink pad edge
      ctx.fillStyle = '#2e4f8c';
      ctx.fillRect(-22, 10, 44, 5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(-22, 10, 44, 1);

      ctx.restore();
    },

    drawStamp: function (ctx, cx, cy, prog) {
      var scale = 1 + (1 - prog) * 0.5;
      var alpha = 0.82 * prog;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.09);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      ctx.strokeStyle = '#2e4f8c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 30, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#2e4f8c';
      ctx.font = 'italic 24px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText('J. S.', 0, 3);

      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'INITIALED', 0, - 42, 1.6, 'center');

      if (prog < 1) {
        ctx.globalAlpha = (1 - prog) * 0.4;
        ctx.beginPath();
        ctx.arc(0, -6, 30 + prog * 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    },

    drawInk: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(910, 474, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1d2740';
      T.draw.roundRect(ctx, 892, 440, 36, 36, 5);
      ctx.fill();
      ctx.fillStyle = '#2e4f8c';
      ctx.fillRect(900, 436, 20, 8);
      ctx.strokeStyle = 'rgba(190, 200, 220, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(892.5, 440.5, 35, 35);

      ctx.fillStyle = 'rgba(180, 164, 130, 0.35)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'BLUE INK', 910, 490, 1.1, 'center');
      ctx.restore();
    },

    drawHud: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(214, 203, 176, 0.65)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'REGISTRY OF POSITION  ·  11:02', 30, 32, 2.2, 'left');

      ctx.fillStyle = 'rgba(214, 203, 176, 0.18)';
      ctx.fillRect(30, 44, 190, 1);
      ctx.restore();

      T.hud.draw(ctx, true);
      T.hud.drawWall(ctx, true);

      if (this.phase === 'audit' && !this.stamping) {
        ctx.save();
        ctx.fillStyle = 'rgba(226, 216, 192, 0.6)';
        ctx.font = '8px Georgia, "Times New Roman", serif';
        T.draw.spaced(ctx, 'WASD / ARROWS  —  MOVE STAMP      E / SPACE / CLICK  —  PRESS', 480, 508, 1.4, 'center');
        ctx.restore();
      }
    },

    drawCaption: function (ctx) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.35) alpha = this.captionAge / 0.35;
      if (this.captionAge > 2.8) alpha = Math.max(0, (3.4 - this.captionAge) / 0.6);

      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = 'rgba(233, 224, 202, 0.9)';
      ctx.font = 'italic 15px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, 480, 70);
      ctx.restore();
    }
  });
})();
