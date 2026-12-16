(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  T.register('ending', {
    enter: function () {
      this.t = 0;
      this.phase = 'dawn';
      this.phaseT = 0;

      this.line = null;
      this.lineAge = 0;
      this.lineDur = 4.6;

      this.dawnStep = 0;
      this.bellsRung = false;
      this.card = null;

      this.girl = { x: 790, y: 470, walk: 0, moving: false };
      this.knocked = false;
      this.crossed = false;
      this.crossedT = 0;
      this.idleT = 0;
      this.waveShown = false;
      this.tramX = -260;
      this.tramActive = false;
      this.fade = 0;
      this.endT = 0;

      this.btn = { x: 386, y: 400, w: 188, h: 42 };
      this.haze = T.atmos.haze(10, W, H);

      T.audio.drone(false);
    },

    setLine: function (text, dur) {
      this.line = text;
      this.lineAge = 0;
      this.lineDur = dur || 4.6;
    },

    update: function (dt) {
      this.t += dt;
      this.phaseT += dt;
      T.atmos.update(this.haze, dt, W, H);

      if (this.line) {
        this.lineAge += dt;
        if (this.lineAge > this.lineDur) this.line = null;
      }

      if (this.phase === 'dawn') {
        this.updateDawn();
      } else if (this.phase === 'bulletin') {
        if (this.phaseT > 6.4) this.toLog();
      } else if (this.phase === 'log') {
        if (this.phaseT > 7.0) this.toWall();
      } else if (this.phase === 'wall') {
        this.updateWall(dt);
      } else if (this.phase === 'end') {
        this.updateEnd(dt);
      }
    },

    updateDawn: function () {
      var lines = T.data.ending.dawn;
      if (!this.bellsRung) {
        this.bellsRung = true;
        var freqs = [523.25, 659.25, 783.99, 1046.5];
        for (var i = 0; i < freqs.length; i++) {
          T.audio.bell(freqs[i], {
            delay: 0.7 + i * 0.42,
            dur: 2.6,
            gain: 0.035,
            pan: -0.5 + i * 0.34
          });
        }
      }

      if (this.dawnStep === 0 && this.phaseT > 0.6) {
        this.dawnStep = 1;
        this.setLine(lines[0], 3.4);
      }
      if (this.dawnStep === 1 && this.phaseT > 3.2) {
        this.dawnStep = 2;
        this.setLine(lines[1], 3.6);
      }
      if (this.dawnStep === 2 && this.phaseT > 6.4) {
        this.dawnStep = 3;
        this.setLine(T.data.ending.dawnAlone, 3.8);
      }
      if (this.phaseT > 10.0) {
        this.toBulletin();
      }
    },

    toBulletin: function () {
      this.phase = 'bulletin';
      this.phaseT = 0;
      this.line = null;
      this.card = T.data.ending.bulletin;
      T.audio.tick(0.03);
    },

    toLog: function () {
      this.phase = 'log';
      this.phaseT = 0;
      this.card = T.data.ending.log;
      T.audio.tick(0.02);
    },

    toWall: function () {
      this.phase = 'wall';
      this.phaseT = 0;
      this.card = null;
      this.line = null;
      this.setLine(T.data.ending.girl, 5.4);
    },

    updateWall: function (dt) {
      var g = this.girl;
      var dx = 0;

      if (T.input.isDown('KeyA') || T.input.isDown('ArrowLeft')) dx -= 1;
      if (T.input.isDown('KeyD') || T.input.isDown('ArrowRight')) dx += 1;

      if (dx) this.idleT = 0;
      else this.idleT += dt;

      if (!dx && this.idleT > 9 && !this.crossed) dx = -1;
      if (!dx && this.idleT > 9 && this.crossed) dx = -1;

      g.moving = !!dx;
      if (dx) {
        g.x = clamp(g.x + dx * 150 * dt, 74, 860);
        g.walk += dt * 9;
      } else {
        g.walk += dt * 2;
      }
      T.hud.setWall((489 - g.x) * 1.4);

      if (!this.knocked && g.x < 636) {
        this.knocked = true;
        this.setLine(T.data.ending.knock[0], 4.2);
        T.audio.thud(96, { gain: 0.14, dur: 1.7 });
        T.audio.bell(146.83, { dur: 2.2, gain: 0.02, pan: -0.2 });
      }

      if (this.knocked && !this.crossed && g.x < 640 && g.x > 512 && !this.line) {
        this.setLine(T.data.ending.knock[1], 3.6);
      }

      if (!this.crossed && g.x < 486) {
        this.crossed = true;
        this.crossedT = 0;
        this.tramActive = true;
        this.tramX = 1120;
        this.setLine(T.data.ending.cross[0], 3.2);
        T.audio.tick(0.02);
      }

      if (this.crossed) {
        this.crossedT += dt;

        if (this.crossedT > 3.0 && this.crossedT - dt <= 3.0) {
          this.setLine(T.data.ending.cross[1], 4.0);
        }
        if (this.crossedT > 5.2 && !this.waveShown) {
          this.waveShown = true;
          this.setLine(T.data.ending.after[1], 4.2);
        }
        if (this.crossedT > 7.6) {
          this.fade = Math.min(1, this.fade + dt * 0.55);
          if (this.fade >= 1) {
            this.phase = 'end';
            this.phaseT = 0;
            this.line = null;
          }
        }
      }

      if (this.tramActive) {
        this.tramX -= dt * 120;
        if (this.tramX < -360) this.tramActive = false;
      }
    },

    updateEnd: function (dt) {
      this.endT += dt;

      if (this.endT < 0.9) return;
      if (T.input.consume('Enter') || T.input.consume('Space') || T.input.consume('KeyE')) {
        this.replay();
        return;
      }
      if (T.input.clicked) {
        var b = this.btn;
        if (T.input.clickX >= b.x && T.input.clickX <= b.x + b.w &&
            T.input.clickY >= b.y && T.input.clickY <= b.y + b.h) {
          this.replay();
        }
      }
    },

    replay: function () {
      T.hud.reset();
      T.audio.drone(false);
      T.go('title');
    },

    draw: function (ctx) {
      if (this.phase === 'dawn') this.drawDawn(ctx);
      else if (this.phase === 'bulletin' || this.phase === 'log') this.drawCard(ctx);
      else if (this.phase === 'wall') this.drawWall(ctx);
      else if (this.phase === 'end') this.drawEnd(ctx);

      if (this.phase === 'dawn' || this.phase === 'wall') {
        this.drawLine(ctx);
      }

      if (this.phase === 'wall' && this.fade > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(4, 5, 7, ' + this.fade + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },

    drawDawn: function (ctx) {
      var p = clamp(this.phaseT / 6.5, 0, 1);

      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, 'rgb(' + Math.round(22 + 128 * p) + ',' +
        Math.round(28 + 108 * p) + ',' + Math.round(44 + 74 * p) + ')');
      sky.addColorStop(0.62, 'rgb(' + Math.round(40 + 160 * p) + ',' +
        Math.round(42 + 130 * p) + ',' + Math.round(50 + 88 * p) + ')');
      sky.addColorStop(1, 'rgb(' + Math.round(24 + 84 * p) + ',' +
        Math.round(24 + 66 * p) + ',' + Math.round(28 + 44 * p) + ')');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // sun, returning over Solis
      var sunX = 300;
      var sunY = 300 - p * 96;
      var glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 240);
      glow.addColorStop(0, 'rgba(255, 214, 140, ' + (0.16 + p * 0.3) + ')');
      glow.addColorStop(0.45, 'rgba(255, 198, 118, ' + (0.06 + p * 0.12) + ')');
      glow.addColorStop(1, 'rgba(255, 198, 118, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 226, 166, ' + (0.35 + p * 0.55) + ')';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();

      this.drawDawnCity(ctx, p);
      this.drawDawnGround(ctx, p);

      T.atmos.drawHaze(ctx, this.haze, 'rgba(255, 208, 138, 1)');
      T.draw.vignette(ctx, 0.82);
    },

    drawDawnCity: function (ctx, p) {
      ctx.save();

      var blocks = [
        [60, 214, 84, 174],
        [156, 188, 64, 200],
        [232, 226, 96, 162],
        [340, 200, 58, 188],
        [408, 238, 84, 150],
        [612, 226, 78, 162],
        [700, 198, 62, 190],
        [772, 236, 96, 152],
        [878, 212, 58, 176]
      ];

      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        ctx.fillStyle = 'rgba(24, 26, 30, ' + (0.5 + p * 0.16) + ')';
        ctx.fillRect(b[0], b[1], b[2], b[3]);

        ctx.fillStyle = 'rgba(255, 210, 144, ' + (0.04 + p * 0.07) + ')';
        for (var wy = b[1] + 18; wy < b[1] + b[3] - 18; wy += 24) {
          ctx.fillRect(b[0] + 10, wy, b[2] - 20, 1);
        }
      }

      ctx.strokeStyle = 'rgba(16, 18, 20, 0.6)';
      ctx.lineWidth = 2;
      for (var c = 0; c < 7; c++) {
        var cx = 90 + c * 128;
        var top = 148 + (c % 3) * 26;
        ctx.beginPath();
        ctx.moveTo(cx, 246);
        ctx.lineTo(cx + 22, top);
        ctx.stroke();
      }

      ctx.restore();
    },

    drawDawnGround: function (ctx, p) {
      var g = ctx.createLinearGradient(0, 384, 0, H);
      g.addColorStop(0, 'rgba(58, 54, 44, ' + (0.5 + p * 0.2) + ')');
      g.addColorStop(1, 'rgba(22, 21, 18, 0.9)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 384, W, H - 384);

      ctx.fillStyle = 'rgba(255, 208, 140, ' + (0.06 + p * 0.1) + ')';
      ctx.fillRect(0, 384, W, 2);

      ctx.strokeStyle = 'rgba(255, 214, 150, ' + (0.04 + p * 0.05) + ')';
      ctx.lineWidth = 1;
      for (var x = 30; x < W; x += 110) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 400);
        ctx.lineTo(x + 0.5, H);
        ctx.stroke();
      }
    },

    drawCard: function (ctx) {
      ctx.fillStyle = '#0c0d0f';
      ctx.fillRect(0, 0, W, H);

      var glow = ctx.createRadialGradient(W / 2, 210, 40, W / 2, 210, 460);
      glow.addColorStop(0, 'rgba(214, 196, 152, 0.09)');
      glow.addColorStop(1, 'rgba(214, 196, 152, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      var x = 172;
      var y = 108;
      var w = 616;
      var h = 324;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(x + 10, y + 12, w, h);

      ctx.fillStyle = this.phase === 'log' ? '#e9e4d6' : '#f4efe1';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(188, 174, 144, 0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      var lines = this.card || [];
      var isLog = this.phase === 'log';

      ctx.fillStyle = 'rgba(104, 92, 72, 0.78)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, isLog ? 'REGISTRY OF POSITION  ·  LOG' : 'SOLIS  ·  POSTED NOTICE',
        x + 36, y + 42, 2.4, 'left');

      ctx.strokeStyle = 'rgba(146, 126, 90, 0.45)';
      ctx.beginPath();
      ctx.moveTo(x + 36, y + 56);
      ctx.lineTo(x + w - 36, y + 56);
      ctx.stroke();

      ctx.fillStyle = '#3c352a';

      if (isLog) {
        ctx.font = '600 22px Georgia, "Times New Roman", serif';
        T.draw.spaced(ctx, 'AUDITOR J. SMITH', x + 36, y + 100, 1.4, 'left');

        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#5f5644';
        ctx.textAlign = 'left';
        ctx.fillText('06:10  CONFIRMED', x + 36, y + 140);
        ctx.fillText('11:04  AT DESK', x + 36, y + 166);
        ctx.fillText('11:05  AT DESK', x + 36, y + 192);
        ctx.fillText('17:22  AT DESK', x + 36, y + 244);

        ctx.fillStyle = 'rgba(92, 82, 64, 0.6)';
        ctx.font = '11px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'left';
        var ty = y + 280;
        for (var li = 0; li < lines.length; li++) {
          var wrapped = T.draw.wrapText(ctx, lines[li] || '', w - 72);
          ctx.fillStyle = li === lines.length - 1
            ? 'rgba(64, 54, 36, 0.88)'
            : 'rgba(92, 82, 64, 0.6)';
          for (var i = 0; i < wrapped.length; i++) {
            ctx.fillText(wrapped[i], x + 36, ty);
            ty += 17;
          }
          ty += 5;
        }
      } else {
        ctx.font = '600 24px Georgia, "Times New Roman", serif';
        T.draw.spaced(ctx, lines[0] || '', x + 36, y + 110, 2, 'left');

        ctx.fillStyle = '#4a4234';
        ctx.font = '17px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'left';
        ctx.fillText(lines[1] || '', x + 36, y + 162);

        ctx.fillStyle = 'rgba(96, 82, 60, 0.85)';
        ctx.font = 'italic 16px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'left';
        ctx.fillText(lines[2] || '', x + 36, y + 208);

        ctx.fillStyle = 'rgba(130, 112, 82, 0.35)';
        ctx.fillRect(x + 36, y + 236, w - 72, 1);
      }

      ctx.restore();

      var reveal = Math.min(1, this.phaseT / 0.6);
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.fillStyle = 'rgba(200, 188, 160, 0.3)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, this.phase === 'log'
        ? 'TRANSCRIBED FROM THE AUDIT FILE'
        : 'POSTED AT EVERY TRAM STOP',
        W / 2, 474, 2.2, 'center');
      ctx.restore();

      T.draw.vignette(ctx, 0.9);
    },

    drawWall: function (ctx) {
      var dawn = clamp(this.phaseT / 3, 0, 1);

      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#e7dcc2');
      sky.addColorStop(0.42, '#dcc9a2');
      sky.addColorStop(0.72, '#b09a72');
      sky.addColorStop(1, '#6e6048');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      var sun = ctx.createRadialGradient(150, 190, 20, 150, 190, 300);
      sun.addColorStop(0, 'rgba(255, 236, 190, 0.85)');
      sun.addColorStop(0.25, 'rgba(255, 224, 164, 0.36)');
      sun.addColorStop(1, 'rgba(255, 214, 150, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 240, 206, 0.85)';
      ctx.beginPath();
      ctx.arc(150, 190, 38, 0, Math.PI * 2);
      ctx.fill();

      this.drawWallCities(ctx);
      this.drawWallGround(ctx);

      if (this.tramActive) this.drawPassingTram(ctx);

      this.drawStone(ctx);
      this.drawSentinel(ctx);
      this.drawEndGirl(ctx);

      T.atmos.drawHaze(ctx, this.haze, 'rgba(255, 214, 150, 1)');

      this.drawWallHint(ctx);
      if (this.fade < 0.2) T.hud.drawWall(ctx, false);
      T.draw.vignette(ctx, 0.72);
    },

    drawWallCities: function (ctx) {
      ctx.save();

      // Solis, west: round white towers in warm light
      var west = [
        [28, 234, 78, 150],
        [118, 206, 58, 178],
        [188, 240, 88, 144],
        [288, 218, 52, 166],
        [352, 246, 74, 138]
      ];
      for (var i = 0; i < west.length; i++) {
        var b = west[i];
        ctx.fillStyle = 'rgba(246, 240, 226, ' + (0.5 + i * 0.04) + ')';
        ctx.fillRect(b[0], b[1], b[2], b[3]);
        ctx.fillStyle = 'rgba(198, 154, 82, 0.4)';
        ctx.fillRect(b[0] + b[2] * 0.5, b[1] + 14, 1.5, b[3] - 22);
      }

      // Silos, east: leaning iron ribs in shadow
      ctx.strokeStyle = 'rgba(42, 38, 28, 0.75)';
      ctx.lineWidth = 2;
      var east = [640, 720, 806, 884];
      for (var j = 0; j < east.length; j++) {
        var x = east[j];
        var top = 196 + (j % 2) * 26;
        ctx.beginPath();
        ctx.moveTo(x, 384);
        ctx.lineTo(x + 14, top);
        ctx.lineTo(x + 56, top + 8);
        ctx.lineTo(x + 48, 384);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(42, 38, 28, 0.3)';
        for (var r = top + 22; r < 382; r += 20) {
          ctx.beginPath();
          ctx.moveTo(x + 6, r);
          ctx.lineTo(x + 50, r + 4);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(42, 38, 28, 0.75)';
      }

      ctx.restore();
    },

    drawWallGround: function (ctx) {
      var g = ctx.createLinearGradient(0, 384, 0, H);
      g.addColorStop(0, '#8a7a58');
      g.addColorStop(1, '#574c38');
      ctx.fillStyle = g;
      ctx.fillRect(0, 384, W, H - 384);

      ctx.fillStyle = 'rgba(255, 234, 190, 0.16)';
      ctx.fillRect(0, 384, W, 2);

      ctx.strokeStyle = 'rgba(58, 50, 34, 0.16)';
      ctx.lineWidth = 1;
      for (var x = 20; x < W; x += 86) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 390);
        ctx.lineTo(x + 0.5, H);
        ctx.stroke();
      }
      for (var y = 420; y < H; y += 46) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(W, y + 0.5);
        ctx.stroke();
      }

      // clean benches in Solis
      ctx.fillStyle = 'rgba(240, 234, 216, 0.5)';
      ctx.fillRect(150, 452, 74, 5);
      ctx.fillRect(158, 457, 3, 12);
      ctx.fillRect(212, 457, 3, 12);

      ctx.fillStyle = 'rgba(240, 234, 216, 0.34)';
      ctx.fillRect(56, 490, 60, 4);
      ctx.fillRect(64, 494, 3, 10);
      ctx.fillRect(106, 494, 3, 10);
    },

    drawStone: function (ctx) {
      var g = ctx.createLinearGradient(466, 0, 512, 0);
      g.addColorStop(0, 'rgba(246, 241, 226, 0.16)');
      g.addColorStop(0.4, 'rgba(250, 246, 234, 0.82)');
      g.addColorStop(0.6, 'rgba(250, 246, 234, 0.86)');
      g.addColorStop(1, 'rgba(230, 220, 196, 0.15)');
      ctx.fillStyle = g;
      ctx.fillRect(466, 356, 46, H - 356);

      ctx.strokeStyle = 'rgba(132, 118, 88, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(476.5, 356);
      ctx.lineTo(476.5, H);
      ctx.moveTo(501.5, 356);
      ctx.lineTo(501.5, H);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(132, 118, 88, 0.22)';
      for (var y = 372; y < H; y += 28) {
        ctx.beginPath();
        ctx.moveTo(466, y + 0.5);
        ctx.lineTo(512, y + 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(206, 194, 168, 0.4)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE WALL', 489, 346, 1.8, 'center');
    },

    drawSentinel: function (ctx) {
      ctx.save();
      ctx.translate(558, 0);

      ctx.fillStyle = 'rgba(30, 26, 18, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 486, 46, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      var body = ctx.createLinearGradient(-46, 0, 46, 0);
      body.addColorStop(0, '#c9c4b6');
      body.addColorStop(0.45, '#f3f0e6');
      body.addColorStop(1, '#b8b3a4');
      ctx.fillStyle = body;

      ctx.beginPath();
      ctx.moveTo(-34, 486);
      ctx.lineTo(-44, 340);
      ctx.bezierCurveTo(-46, 262, -30, 232, 0, 228);
      ctx.bezierCurveTo(30, 232, 46, 262, 44, 340);
      ctx.lineTo(34, 486);
      ctx.closePath();
      ctx.fill();

      // folded blades across the chest
      ctx.fillStyle = 'rgba(166, 164, 154, 0.95)';
      ctx.beginPath();
      ctx.moveTo(62, 372);
      ctx.lineTo(-196, 312);
      ctx.lineTo(-200, 328);
      ctx.lineTo(54, 386);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-62, 372);
      ctx.lineTo(196, 312);
      ctx.lineTo(200, 328);
      ctx.lineTo(-54, 386);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 246, 238, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-190, 317);
      ctx.lineTo(52, 374);
      ctx.moveTo(190, 317);
      ctx.lineTo(-52, 374);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(74, 72, 64, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-192, 324);
      ctx.lineTo(56, 382);
      ctx.moveTo(192, 324);
      ctx.lineTo(-56, 382);
      ctx.stroke();

      ctx.fillStyle = 'rgba(126, 124, 114, 0.95)';
      T.draw.roundRect(ctx, -20, 350, 40, 22, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 68, 60, 0.6)';
      ctx.stroke();

      // long smooth face
      ctx.fillStyle = 'rgba(244, 241, 232, 0.98)';
      ctx.beginPath();
      ctx.ellipse(0, 292, 26, 56, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(150, 145, 130, 0.4)';
      ctx.beginPath();
      ctx.moveTo(0, 246);
      ctx.lineTo(0, 344);
      ctx.stroke();

      // black lenses
      ctx.fillStyle = '#131416';
      ctx.beginPath();
      ctx.ellipse(-13, 282, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(13, 282, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 246, 238, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(-13, 282, 8, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(13, 282, 8, 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      // slit mouth
      ctx.fillStyle = '#161618';
      T.draw.roundRect(ctx, -13, 316, 26, 4, 2);
      ctx.fill();

      // knock ripple on the chest
      if (this.knocked) {
        var kp = clamp((this.crossed ? 1 : this.phaseT % 3) / 3, 0, 1);
        ctx.strokeStyle = 'rgba(255, 250, 234, ' + (0.3 * (1 - kp)) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 368, 6 + kp * 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    },

    drawEndGirl: function (ctx) {
      var g = this.girl;
      var bob = Math.sin(g.walk) * (g.moving ? 1.4 : 0.3);

      ctx.save();
      ctx.translate(g.x, g.y + bob);

      ctx.fillStyle = 'rgba(40, 32, 20, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      var legOffset = g.moving ? Math.sin(g.walk) * 3 : 0;

      ctx.fillStyle = '#3a352b';
      ctx.fillRect(-6 + legOffset, -13, 4, 14);
      ctx.fillRect(2 - legOffset, -13, 4, 14);

      ctx.fillStyle = '#4a4436';
      ctx.beginPath();
      ctx.moveTo(-11, -34);
      ctx.lineTo(-14, -10);
      ctx.lineTo(14, -10);
      ctx.lineTo(11, -34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d8c6a4';
      ctx.beginPath();
      ctx.arc(0, -41, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3a3024';
      ctx.beginPath();
      ctx.arc(0, -43, 6.5, Math.PI, Math.PI * 2);
      ctx.fill();

      // pinned empty sleeve
      ctx.fillStyle = '#4a4436';
      T.draw.roundRect(ctx, -14, -33, 6, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#c9b48c';
      ctx.fillRect(-15, -22, 8, 2);

      // pipe, held in the good hand
      ctx.strokeStyle = '#8d8266';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(13, -26);
      ctx.lineTo(24, 4);
      ctx.stroke();

      ctx.fillStyle = '#c9b48c';
      ctx.beginPath();
      ctx.arc(13, -27, 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawPassingTram: function (ctx) {
      var x = this.tramX;
      var y = 330;

      ctx.save();
      ctx.globalAlpha = 0.8;

      ctx.fillStyle = 'rgba(248, 244, 232, 0.9)';
      T.draw.roundRect(ctx, x, y, 150, 46, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 108, 82, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(190, 214, 214, 0.85)';
      for (var i = 0; i < 4; i++) {
        T.draw.roundRect(ctx, x + 12 + i * 34, y + 9, 22, 18, 2);
        ctx.fill();
      }

      // the child in the third window, waving
      var wx = x + 12 + 2 * 34 + 11;
      ctx.fillStyle = 'rgba(210, 190, 150, 0.95)';
      ctx.beginPath();
      ctx.arc(wx, y + 19, 4, 0, Math.PI * 2);
      ctx.fill();

      var wave = Math.sin(this.t * 5) * 3;
      ctx.strokeStyle = 'rgba(210, 190, 150, 0.95)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wx + 2, y + 24);
      ctx.lineTo(wx + 8, y + 16 + wave);
      ctx.stroke();

      ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
      ctx.fillRect(x, y + 36, 150, 1.5);

      ctx.fillStyle = 'rgba(120, 108, 82, 0.6)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'LINE 9', x + 10, y + 58, 2, 'left');

      ctx.restore();
    },

    drawWallHint: function (ctx) {
      if (this.crossed) return;
      if (this.phaseT < 2.2) return;

      var alpha = 0.66 + 0.22 * (0.5 + 0.5 * Math.sin(this.t * 2.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#33290f';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, this.knocked ? 'A / D  —  WALK WEST' : 'A / D  —  WALK TO THE WALL',
        W / 2, 512, 2.2, 'center');
      ctx.restore();
    },

    drawLine: function (ctx) {
      if (!this.line) return;

      var a = 1;
      if (this.lineAge < 0.4) a = this.lineAge / 0.4;
      if (this.lineAge > this.lineDur - 0.8) a = Math.max(0, (this.lineDur - this.lineAge) / 0.8);

      ctx.save();
      ctx.globalAlpha = a * (this.phase === 'wall' ? 0.94 : 0.9);
      ctx.fillStyle = this.phase === 'wall' ? '#4a3d25' : '#f4ecda';
      ctx.font = 'italic 20px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = this.phase === 'wall' ? 'rgba(255, 246, 220, 0.55)' : 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 8;
      ctx.fillText(this.line, W / 2, this.phase === 'wall' ? 92 : 430);
      ctx.restore();
    },

    drawEnd: function (ctx) {
      ctx.fillStyle = '#060708';
      ctx.fillRect(0, 0, W, H);

      var glow = ctx.createRadialGradient(W / 2, 220, 40, W / 2, 220, 380);
      glow.addColorStop(0, 'rgba(214, 198, 158, 0.07)');
      glow.addColorStop(1, 'rgba(214, 198, 158, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      var reveal = clamp(this.endT / 1.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = reveal;

      ctx.strokeStyle = 'rgba(228, 217, 188, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(W / 2, 208, 168, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(190, 168, 118, 0.7)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE REGISTRY OF POSITION', W / 2, 156, 4, 'center');

      ctx.fillStyle = '#ece6d8';
      ctx.font = '600 54px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'TOTALITY', W / 2, 232, 13, 'center');

      ctx.fillStyle = 'rgba(205, 194, 168, 0.22)';
      ctx.fillRect(W / 2 - 92, 254, 184, 1);

      ctx.fillStyle = 'rgba(200, 190, 166, 0.55)';
      ctx.font = 'italic 14px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText('A story of the wall, on the day of the eclipse', W / 2, 278);

      ctx.fillStyle = 'rgba(180, 170, 148, 0.34)';
      ctx.font = '10px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'WRITTEN FOR THE SCREEN', W / 2, 326, 2.6, 'center');
      T.draw.spaced(ctx, 'ART AND SOUND DRAWN IN CODE', W / 2, 346, 2.6, 'center');

      T.draw.spaced(ctx, 'WASD / ARROWS   ·   E TO LOOK   ·   M TO MUTE', W / 2, 372, 2, 'center');

      var b = this.btn;
      var hover = T.input.clickX >= b.x && T.input.clickX <= b.x + b.w &&
        T.input.clickY >= b.y && T.input.clickY <= b.y + b.h;

      T.draw.roundRect(ctx, b.x, b.y, b.w, b.h, 2);
      ctx.fillStyle = hover ? 'rgba(222, 208, 174, 0.12)' : 'rgba(10, 11, 13, 0.4)';
      ctx.fill();
      ctx.strokeStyle = hover ? 'rgba(226, 210, 174, 0.65)' : 'rgba(222, 208, 174, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = hover ? '#f2ecde' : '#d8cfba';
      ctx.font = '10px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'PLAY AGAIN', b.x + b.w / 2, b.y + 26, 3, 'center');

      ctx.fillStyle = 'rgba(200, 190, 166, 0.18)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'ENTER', W / 2, 480, 2.4, 'center');

      ctx.restore();

      T.draw.vignette(ctx, 0.92);
    }
  });
})();
