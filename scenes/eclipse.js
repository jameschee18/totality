(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  T.register('eclipse', {
    enter: function () {
      this.t = 0;
      this.phase = 'intro';
      this.player = new T.Player(128, 438);
      this.bounds = { left: 42, top: 326, right: 916, bottom: 502 };
      this.solids = [
        { x: 770, y: 226, w: 176, h: 104 },
        { x: 250, y: 394, w: 90, h: 22 }
      ];
      this.near = null;
      this.caption = null;
      this.captionAge = 0;
      this.boarding = false;
      this.ridingT = 0;
      this.walking = false;
      this.walkingT = 0;
      this.saidUnknown = false;
      this.haze = T.atmos.haze(14, W, H);
      this.figures = [
        { x: 188, y: 352, h: 50, face: true },
        { x: 284, y: 366, h: 43, face: true },
        { x: 372, y: 348, h: 57, face: true, glass: true },
        { x: 468, y: 362, h: 48, face: true },
        { x: 570, y: 346, h: 54, face: true, glass: true },
        { x: 664, y: 364, h: 44, face: true },
        { x: 726, y: 350, h: 38, face: true, child: true }
      ];

      T.hud.lose();
      T.audio.drone(true);
      T.ui.show(T.data.eclipse.intro);
      this.chant = T.data.eclipse.chant;
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    update: function (dt) {
      this.t += dt;
      T.hud.update(dt);
      T.hud.setWall(3580 - Math.max(0, this.player.x - 128) * 0.1);
      T.atmos.update(this.haze, dt, W, H);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 3.6) this.caption = null;
      }

      if (this.phase === 'intro') {
        if (!T.ui.open) {
          this.phase = 'active';
          this.showCaption(T.data.eclipse.couldNot);
        }
        return;
      }

      if (this.ridingT > 0) {
        this.ridingT += dt;
        if (this.ridingT > 2.8) T.go('border');
        return;
      }

      if (this.walking) {
        this.walkingT += dt;
        if (this.walkingT > 1.4) T.go('border');
        return;
      }

      if (this.boarding) {
        if (!T.ui.open) {
          this.boarding = false;
          this.ridingT = 0.001;
          T.audio.bell(392, { dur: 2.4, gain: 0.03, pan: 0.4 });
        }
        return;
      }

      if (!T.ui.open) {
        this.player.update(dt, this.solids, this.bounds);
      }

      if (!this.saidUnknown && this.player.x > 430) {
        this.saidUnknown = true;
        this.showCaption(T.data.eclipse.unknown);
      }

      if (this.player.x > 902) {
        this.walking = true;
        this.walkingT = 0;
        this.showCaption(T.data.eclipse.walk);
        return;
      }

      this.near = null;
      if (!T.ui.open) {
        var d = Math.hypot(this.player.x - 846, this.player.y - 366);
        if (d < 88) this.near = { x: 846, y: 332 };
      }

      if (this.near && T.input.consume('KeyE')) {
        this.boarding = true;
        T.ui.show(T.data.eclipse.tram);
      }
    },

    draw: function (ctx) {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#111722');
      bg.addColorStop(0.5, '#1c222b');
      bg.addColorStop(1, '#22262c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      this.drawCorona(ctx);
      this.drawSkyline(ctx);
      this.drawTerrace(ctx);
      this.drawTram(ctx);

      for (var i = 0; i < this.figures.length; i++) {
        this.drawFrozen(ctx, this.figures[i]);
      }

      if (this.ridingT === 0 && !this.walking) {
        this.player.draw(ctx);
        this.drawPrompts(ctx);
      }

      T.atmos.drawHaze(ctx, this.haze, 'rgba(180, 166, 120, 1)');
      this.drawChant(ctx);
      this.drawCaption(ctx);
      this.drawHud(ctx);
      T.draw.vignette(ctx, 0.8);

      if (this.ridingT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(3, 4, 7, ' + Math.min(0.94, this.ridingT * 1.2) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = Math.min(1, Math.max(0, (this.ridingT - 0.45) * 1.6));
        ctx.fillStyle = '#d8d0bd';
        ctx.font = 'italic 17px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.fillText('The tram carries you east. No one checks your position.', W / 2, 278);
        ctx.restore();
      }

      if (this.walking) {
        ctx.save();
        ctx.fillStyle = 'rgba(3, 4, 7, ' + Math.min(0.9, this.walkingT * 1.2) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },

    drawCorona: function (ctx) {
      var cx = 650;
      var cy = 132;

      var glow = ctx.createRadialGradient(cx, cy, 42, cx, cy, 220);
      glow.addColorStop(0, 'rgba(224, 214, 184, 0.22)');
      glow.addColorStop(0.38, 'rgba(196, 188, 158, 0.08)');
      glow.addColorStop(1, 'rgba(196, 188, 158, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, 330);

      ctx.fillStyle = '#080a0d';
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(238, 230, 208, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(238, 230, 208, 0.12)';
      ctx.beginPath();
      ctx.arc(cx, cy, 76, 0, Math.PI * 2);
      ctx.stroke();
    },

    drawSkyline: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(18, 22, 29, 0.9)';
      var blocks = [
        [0, 196, 120, 130],
        [130, 172, 70, 154],
        [214, 208, 120, 118],
        [346, 184, 86, 142],
        [764, 194, 100, 132],
        [874, 176, 86, 150]
      ];
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        ctx.fillRect(b[0], b[1], b[2], b[3]);
      }

      ctx.fillStyle = 'rgba(170, 176, 178, 0.07)';
      for (var j = 0; j < blocks.length; j++) {
        var q = blocks[j];
        for (var wy = q[1] + 16; wy < q[1] + q[3] - 16; wy += 22) {
          ctx.fillRect(q[0] + 10, wy, q[2] - 20, 1);
        }
      }

      ctx.fillStyle = 'rgba(201, 164, 88, 0.14)';
      ctx.fillRect(0, 322, W, 1);
      ctx.restore();
    },

    drawTerrace: function (ctx) {
      ctx.save();
      var floor = ctx.createLinearGradient(0, 320, 0, H);
      floor.addColorStop(0, '#262c34');
      floor.addColorStop(1, '#1b1f25');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 320, W, H - 320);

      ctx.strokeStyle = 'rgba(160, 168, 168, 0.055)';
      ctx.lineWidth = 1;
      for (var x = 20; x < W; x += 84) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 324);
        ctx.lineTo(x + 0.5, H);
        ctx.stroke();
      }
      for (var y = 354; y < H; y += 52) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(W, y + 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(4, 6, 9, 0.24)';
      ctx.fillRect(0, 320, W, 7);

      ctx.fillStyle = 'rgba(210, 202, 180, 0.3)';
      ctx.fillRect(768, 318, 186, 2);

      ctx.fillStyle = 'rgba(210, 202, 180, 0.16)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'LINE 9  ·  EAST', 784, 344, 1.8, 'left');

      ctx.fillStyle = 'rgba(60, 48, 28, 0.16)';
      ctx.fillRect(250, 398, 90, 3);
      ctx.fillRect(256, 402, 3, 8);
      ctx.fillRect(330, 402, 3, 8);

      ctx.restore();
    },

    drawFrozen: function (ctx, f) {
      ctx.save();

      ctx.fillStyle = 'rgba(4, 5, 7, 0.28)';
      ctx.beginPath();
      ctx.ellipse(f.x + 8, f.y + 4, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      var top = f.y - f.h;
      ctx.fillStyle = 'rgba(58, 60, 63, 0.95)';
      T.draw.roundRect(ctx, f.x - 10, top + 12, 20, f.h - 12, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(180, 170, 150, 0.72)';
      ctx.beginPath();
      ctx.arc(f.x, top + 5, f.child ? 5 : 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(28, 26, 24, 0.9)';
      ctx.beginPath();
      ctx.arc(f.x, top + 3.6, f.child ? 5 : 6.4, Math.PI, Math.PI * 2);
      ctx.fill();

      if (f.glass) {
        ctx.fillStyle = 'rgba(18, 20, 22, 0.85)';
        ctx.fillRect(f.x - 8, top + 3, 16, 4);
        ctx.strokeStyle = 'rgba(180, 172, 154, 0.35)';
        ctx.strokeRect(f.x - 8.5, top + 2.5, 17, 5);
      }

      ctx.strokeStyle = 'rgba(201, 164, 88, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(f.x - 8, top + 28);
      ctx.lineTo(f.x + 8, top + 28);
      ctx.stroke();

      ctx.restore();
    },

    drawTram: function (ctx) {
      ctx.save();

      ctx.fillStyle = 'rgba(3, 4, 6, 0.3)';
      T.draw.roundRect(ctx, 780, 236, 172, 98, 12);
      ctx.fill();

      ctx.fillStyle = '#2c3138';
      T.draw.roundRect(ctx, 774, 226, 174, 100, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190, 181, 158, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(168, 182, 184, 0.1)';
      var wins = [788, 820, 880, 908];
      for (var i = 0; i < wins.length; i++) {
        T.draw.roundRect(ctx, wins[i], 238, 22, 22, 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(4, 5, 7, 0.55)';
      T.draw.roundRect(ctx, 846, 236, 30, 58, 3);
      ctx.fill();

      ctx.fillStyle = 'rgba(210, 200, 176, 0.3)';
      ctx.font = '10px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText('9', 861, 300);

      ctx.fillStyle = 'rgba(210, 200, 176, 0.16)';
      ctx.fillRect(780, 312, 162, 1);

      ctx.restore();
    },

    drawPrompts: function (ctx) {
      if (!this.near || T.ui.open) return;
      var alpha = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(this.t * 3));
      ctx.save();
      ctx.globalAlpha = alpha;
      T.draw.keycap(ctx, this.near.x, this.near.y, 'E', 'dark');
      ctx.fillStyle = 'rgba(220, 211, 190, 0.45)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'BOARD LINE 9', this.near.x, this.near.y + 30, 1.5, 'center');
      ctx.restore();
    },

    drawChant: function (ctx) {
      var intensity = Math.max(0, Math.min(1, (this.player.x - 240) / 600));
      if (intensity < 0.12) return;

      var pulse = 0.6 + 0.4 * Math.sin(this.t * 2.4);
      ctx.save();
      ctx.globalAlpha = intensity * 0.18 * pulse;
      ctx.fillStyle = '#d9d0b6';
      ctx.font = 'italic 17px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.chant, 480, 112);
      ctx.restore();
    },

    drawCaption: function (ctx) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.35) alpha = this.captionAge / 0.35;
      if (this.captionAge > 2.9) alpha = Math.max(0, (3.6 - this.captionAge) / 0.7);

      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = '#d8d0bd';
      ctx.font = 'italic 14px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, 480, 70);
      ctx.restore();
    },

    drawHud: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(200, 192, 172, 0.45)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SOLIS  ·  TERRACE', 30, 32, 2.2, 'left');
      ctx.fillStyle = 'rgba(200, 192, 172, 0.14)';
      ctx.fillRect(30, 44, 110, 1);
      ctx.restore();

      T.hud.draw(ctx, true);
      T.hud.drawWall(ctx, true);
    }
  });
})();
