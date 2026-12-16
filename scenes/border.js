(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  T.register('border', {
    enter: function () {
      this.t = 0;
      this.phase = 'active';
      this.player = new T.Player(110, 432);
      this.bounds = { left: 38, top: 334, right: 914, bottom: 504 };
      this.solids = [
        { x: 464, y: 344, w: 38, h: 16 }
      ];
      this.crossed = false;
      this.caption = null;
      this.captionAge = 0;
      this.near = null;
      this.leaving = false;
      this.leaveT = 0;
      this.revealT = 0;
      this.sawBack = false;
      this.crossLine2T = 0;
      this.crossLine2Shown = false;
      this.haze = T.atmos.haze(10, W, H);
      this.showCaption('At the end of Line 9, a sign gives both names.');
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    update: function (dt) {
      this.t += dt;
      T.atmos.update(this.haze, dt, W, H);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 3.8) this.caption = null;
      }

      if (this.leaving) {
        this.leaveT += dt;
        if (this.leaveT > 1.2) T.go('silos');
        return;
      }

      if (this.phase === 'reveal') {
        this.revealT += dt;
        if (!T.ui.open) this.phase = 'active';
        return;
      }

      if (!T.ui.open) {
        this.player.update(dt, this.solids, this.bounds);
      }
      T.hud.setWall((482 - this.player.x) * 1.5);

      if (this.crossLine2T > 0 && !this.crossLine2Shown) {
        this.crossLine2T -= dt;
        if (this.crossLine2T <= 0) {
          this.crossLine2Shown = true;
          this.showCaption(T.data.border.crossing[1]);
        }
      }

      if (!this.crossed && this.player.x > 474) {
        this.crossed = true;
        this.showCaption(T.data.border.crossing[0]);
        this.crossLine2T = 2.4;
      }

      if (!this.crossed && !this.sawBack &&
          Math.hypot(this.player.x - 552, this.player.y - 384) < 124) {
        this.sawBack = true;
        this.showCaption(T.data.border.westLook[0]);
      }

      if (this.player.x > 900) {
        this.leaving = true;
        this.leaveT = 0;
        this.showCaption(T.data.border.entering);
        return;
      }

      this.near = null;
      if (!T.ui.open) {
        var d = Math.hypot(this.player.x - 552, this.player.y - 384);
        if (d < 104) {
          this.near = { x: 552, y: 330 };
        }
      }

      if (this.near && T.input.consume('KeyE')) {
        this.phase = 'reveal';
        this.revealT = 0;
        T.ui.show(T.data.border.lookBack);
        T.audio.thud(48, { gain: 0.08, dur: 0.9 });
        T.audio.bell(73.42, { dur: 4.2, gain: 0.03, pan: 0 });
        T.audio.bell(110, { dur: 3.4, gain: 0.016, pan: 0.16 });
      }
    },

    draw: function (ctx) {
      var day = ctx.createLinearGradient(0, 0, 0, H);
      day.addColorStop(0, '#0e131a');
      day.addColorStop(0.48, '#252b2e');
      day.addColorStop(1, '#191c1e');
      ctx.fillStyle = day;
      ctx.fillRect(0, 0, W, H);

      // west of the Wall: cold, clean light. east: smog.
      var westLight = ctx.createLinearGradient(0, 0, 482, 0);
      westLight.addColorStop(0, 'rgba(208, 206, 190, 0.2)');
      westLight.addColorStop(1, 'rgba(208, 206, 190, 0)');
      ctx.fillStyle = westLight;
      ctx.fillRect(0, 0, 482, H);

      var eastSmog = ctx.createLinearGradient(482, 0, W, 0);
      eastSmog.addColorStop(0, 'rgba(42, 44, 24, 0)');
      eastSmog.addColorStop(1, 'rgba(42, 44, 24, 0.44)');
      ctx.fillStyle = eastSmog;
      ctx.fillRect(482, 0, W - 482, H);

      var sun = ctx.createRadialGradient(150, 196, 10, 150, 196, 190);
      sun.addColorStop(0, 'rgba(234, 224, 190, 0.2)');
      sun.addColorStop(0.4, 'rgba(234, 224, 190, 0.06)');
      sun.addColorStop(1, 'rgba(234, 224, 190, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, 482, 340);
      ctx.fillStyle = 'rgba(232, 224, 194, 0.16)';
      ctx.beginPath();
      ctx.arc(150, 176, 20, 0, Math.PI * 2);
      ctx.fill();

      this.drawCities(ctx);
      this.drawRoad(ctx);
      this.drawWall(ctx);
      this.drawSign(ctx);
      this.drawSentinelBack(ctx);

      if (!this.leaving) this.player.draw(ctx);
      this.drawPrompts(ctx);
      T.atmos.drawHaze(ctx, this.haze, 'rgba(180, 162, 108, 1)');
      this.drawCaption(ctx);
      this.drawHud(ctx);
      T.draw.vignette(ctx, 0.86);

      if (this.phase === 'reveal') {
        this.drawSentinelFront(ctx);
      }

      if (this.leaving) {
        ctx.save();
        ctx.fillStyle = 'rgba(3, 4, 7, ' + Math.min(0.94, this.leaveT) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },

    drawCities: function (ctx) {
      ctx.save();

      // Solis, west: clean towers, domes and finials in cold pale light
      var west = [
        { x: 0, y: 118, w: 92, h: 206, roof: 'dome' },
        { x: 108, y: 158, w: 62, h: 166, roof: 'spire' },
        { x: 186, y: 92, w: 86, h: 232, roof: 'dome' },
        { x: 296, y: 136, w: 58, h: 188, roof: 'spire' }
      ];

      for (var i = 0; i < west.length; i++) {
        var b = west[i];
        var cx = b.x + b.w / 2;

        ctx.fillStyle = 'rgba(214, 214, 204, 0.15)';
        ctx.fillRect(b.x, b.y, b.w, b.h);

        if (b.roof === 'dome') {
          ctx.beginPath();
          ctx.ellipse(cx, b.y, b.w * 0.62, 28, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(201, 164, 88, 0.28)';
          ctx.fillRect(cx - 0.75, b.y - 30, 1.5, 16);
          ctx.beginPath();
          ctx.arc(cx, b.y - 32, 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(b.x + 6, b.y);
          ctx.lineTo(cx, b.y - 44);
          ctx.lineTo(b.x + b.w - 6, b.y);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(201, 164, 88, 0.28)';
          ctx.fillRect(cx - 0.75, b.y - 54, 1.5, 14);
        }

        // clean vertical gold inlay
        ctx.fillStyle = 'rgba(201, 164, 88, 0.2)';
        ctx.fillRect(cx - 1, b.y + 12, 2, b.h - 30);

        // window rows and mullions
        ctx.strokeStyle = 'rgba(188, 190, 184, 0.16)';
        ctx.lineWidth = 1;
        for (var wy = b.y + 30; wy < b.y + b.h - 26; wy += 24) {
          ctx.beginPath();
          ctx.moveTo(b.x + 8, wy + 0.5);
          ctx.lineTo(b.x + b.w - 8, wy + 0.5);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(188, 190, 184, 0.09)';
        for (var wx = b.x + 12; wx < b.x + b.w - 8; wx += 14) {
          ctx.beginPath();
          ctx.moveTo(wx + 0.5, b.y + 30);
          ctx.lineTo(wx + 0.5, b.y + b.h - 24);
          ctx.stroke();
        }

        // arched base
        ctx.fillStyle = 'rgba(22, 25, 28, 0.35)';
        ctx.beginPath();
        ctx.moveTo(cx - 12, b.y + b.h);
        ctx.lineTo(cx - 12, b.y + b.h - 22);
        ctx.quadraticCurveTo(cx, b.y + b.h - 40, cx + 12, b.y + b.h - 22);
        ctx.lineTo(cx + 12, b.y + b.h);
        ctx.closePath();
        ctx.fill();
      }

      // clock tower
      ctx.fillStyle = 'rgba(222, 220, 210, 0.2)';
      ctx.fillRect(348, 148, 24, 174);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.34)';
      ctx.beginPath();
      ctx.arc(360, 172, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(34, 36, 36, 0.7)';
      ctx.beginPath();
      ctx.arc(360, 172, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220, 214, 196, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(360, 172);
      ctx.lineTo(360, 168);
      ctx.moveTo(360, 172);
      ctx.lineTo(363, 173);
      ctx.stroke();
      ctx.fillStyle = 'rgba(201, 164, 88, 0.26)';
      ctx.beginPath();
      ctx.moveTo(348, 148);
      ctx.lineTo(360, 118);
      ctx.lineTo(372, 148);
      ctx.closePath();
      ctx.fill();

      // Solis chimneys lean east
      ctx.strokeStyle = 'rgba(154, 150, 134, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(212, 94);
      ctx.lineTo(240, 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(278, 138);
      ctx.lineTo(302, 90);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(126, 158);
      ctx.lineTo(142, 122);
      ctx.stroke();
      ctx.fillStyle = 'rgba(154, 150, 134, 0.42)';
      ctx.fillRect(235, 34, 10, 3);
      ctx.fillRect(299, 88, 9, 3);

      // Silos, east: ruined shells, rust, leaning iron
      var east = [
        { x: 548, w: 64, top: 172, lean: 0.035 },
        { x: 628, w: 80, top: 146, lean: -0.025 },
        { x: 720, w: 88, top: 184, lean: 0.045 },
        { x: 820, w: 66, top: 156, lean: -0.035 },
        { x: 892, w: 76, top: 194, lean: 0.025 }
      ];

      ctx.fillStyle = 'rgba(14, 15, 11, 0.42)';
      ctx.fillRect(530, 316, 430, 8);

      for (var j = 0; j < east.length; j++) {
        var e = east[j];
        var h = 322 - e.top;

        ctx.save();
        ctx.translate(e.x, 322);
        ctx.rotate(e.lean);

        ctx.fillStyle = 'rgba(20, 21, 15, 0.72)';
        ctx.fillRect(0, -h, e.w, h);

        // jagged broken roofline
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(e.w * 0.18, -h - 12);
        ctx.lineTo(e.w * 0.32, -h + 2);
        ctx.lineTo(e.w * 0.52, -h - 18);
        ctx.lineTo(e.w * 0.66, -h - 4);
        ctx.lineTo(e.w * 0.84, -h - 10);
        ctx.lineTo(e.w, -h + 4);
        ctx.lineTo(e.w, -h);
        ctx.closePath();
        ctx.fill();

        // exposed iron ribs
        ctx.strokeStyle = 'rgba(26, 24, 18, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(10, -h);
        ctx.lineTo(e.w - 10, -h + 6);
        ctx.lineTo(e.w - 4, 0);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(26, 24, 18, 0.5)';
        ctx.lineWidth = 1;
        for (var r = -h + 22; r < -8; r += 21) {
          ctx.beginPath();
          ctx.moveTo(6, r);
          ctx.lineTo(e.w - 6, r + 5);
          ctx.stroke();
        }

        // rust streaks
        ctx.strokeStyle = 'rgba(132, 80, 42, 0.28)';
        ctx.lineWidth = 1.5;
        for (var s = 0; s < 4; s++) {
          var sx = 10 + s * (e.w - 20) / 3;
          ctx.beginPath();
          ctx.moveTo(sx, -h + 14);
          ctx.lineTo(sx + 2, -h + 34 + (s % 2) * 22);
          ctx.stroke();
        }

        // broken dark windows
        ctx.fillStyle = 'rgba(8, 9, 7, 0.75)';
        ctx.fillRect(e.w * 0.22, -h + 44, 12, 18);
        ctx.fillRect(e.w * 0.58, -h + 70, 14, 20);

        ctx.restore();
      }

      // leaning smokestack and low smoke
      ctx.strokeStyle = 'rgba(22, 20, 14, 0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(866, 322);
      ctx.lineTo(886, 146);
      ctx.stroke();
      ctx.fillStyle = 'rgba(22, 20, 14, 0.9)';
      ctx.fillRect(878, 142, 16, 5);
      ctx.fillStyle = 'rgba(40, 40, 28, 0.12)';
      ctx.beginPath();
      ctx.ellipse(900, 126, 22, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(924, 108, 30, 15, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(952, 88, 38, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // hanging wires
      ctx.strokeStyle = 'rgba(18, 18, 13, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(612, 166);
      ctx.quadraticCurveTo(660, 194, 710, 168);
      ctx.moveTo(796, 164);
      ctx.quadraticCurveTo(840, 196, 884, 170);
      ctx.stroke();

      ctx.restore();
    },

    drawRoad: function (ctx) {
      ctx.save();

      // west: clean pale paving
      var west = ctx.createLinearGradient(0, 300, 0, H);
      west.addColorStop(0, 'rgba(190, 188, 178, 0.24)');
      west.addColorStop(1, 'rgba(150, 146, 132, 0.18)');
      ctx.fillStyle = west;
      ctx.fillRect(0, 300, 482, H - 300);

      ctx.strokeStyle = 'rgba(224, 218, 200, 0.12)';
      ctx.lineWidth = 1;
      for (var py = 322; py < H; py += 30) {
        ctx.beginPath();
        ctx.moveTo(0, py + 0.5);
        ctx.lineTo(470, py + 0.5);
        ctx.stroke();
      }
      for (var row = 0; row < 8; row++) {
        var oy = 322 + row * 30;
        var offset = (row % 2) * 29;
        for (var vx = offset; vx < 470; vx += 58) {
          ctx.beginPath();
          ctx.moveTo(vx + 0.5, oy);
          ctx.lineTo(vx + 0.5, oy + 30);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(201, 164, 88, 0.22)';
      ctx.fillRect(0, 392, 466, 1.5);
      ctx.fillRect(0, 482, 466, 1.5);

      // clean curb on the west side
      ctx.fillStyle = 'rgba(232, 226, 210, 0.2)';
      ctx.fillRect(462, 300, 8, H - 300);

      // east: stained, cracked ground
      var east = ctx.createLinearGradient(482, 300, 482, H);
      east.addColorStop(0, 'rgba(46, 44, 32, 0.36)');
      east.addColorStop(1, 'rgba(30, 29, 21, 0.46)');
      ctx.fillStyle = east;
      ctx.fillRect(482, 300, W - 482, H - 300);

      // broken curb on the east side
      ctx.fillStyle = 'rgba(74, 70, 52, 0.55)';
      ctx.beginPath();
      ctx.moveTo(486, 300);
      ctx.lineTo(498, 300);
      ctx.lineTo(494, 366);
      ctx.lineTo(500, 414);
      ctx.lineTo(490, 480);
      ctx.lineTo(484, H);
      ctx.lineTo(478, H);
      ctx.closePath();
      ctx.fill();

      // cracks
      ctx.strokeStyle = 'rgba(12, 12, 9, 0.5)';
      ctx.lineWidth = 1;
      var cracks = [
        [520, 340, 548, 356, 542, 374, 568, 392],
        [610, 420, 640, 432, 636, 452, 668, 468],
        [720, 344, 754, 360, 748, 380, 780, 398],
        [804, 436, 838, 450, 832, 468, 866, 486],
        [900, 352, 934, 370, 928, 390, 952, 404]
      ];
      for (var c = 0; c < cracks.length; c++) {
        var cr = cracks[c];
        ctx.beginPath();
        ctx.moveTo(cr[0], cr[1]);
        for (var k = 2; k < cr.length; k += 2) {
          ctx.lineTo(cr[k], cr[k + 1]);
        }
        ctx.stroke();
      }

      // potholes and stains
      ctx.fillStyle = 'rgba(8, 9, 7, 0.35)';
      ctx.beginPath();
      ctx.ellipse(600, 470, 28, 6, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(852, 388, 22, 5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(96, 72, 36, 0.18)';
      ctx.beginPath();
      ctx.ellipse(700, 500, 50, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(910, 448, 42, 8, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // rubble along the Silos side
      ctx.fillStyle = 'rgba(92, 86, 64, 0.5)';
      for (var rb = 0; rb < 9; rb++) {
        var rx = 520 + rb * 46;
        var ry = 342 + (rb % 3) * 34;
        ctx.fillRect(rx, ry, 5 + (rb % 2) * 3, 3);
      }

      ctx.restore();
    },

    drawWall: function (ctx) {
      ctx.save();
      var g = ctx.createLinearGradient(468, 0, 498, 0);
      g.addColorStop(0, 'rgba(236, 230, 214, 0.05)');
      g.addColorStop(0.35, 'rgba(248, 244, 231, 0.7)');
      g.addColorStop(0.6, 'rgba(252, 249, 240, 0.74)');
      g.addColorStop(1, 'rgba(226, 218, 198, 0.12)');
      ctx.fillStyle = g;

      ctx.beginPath();
      ctx.moveTo(470, 404);
      ctx.lineTo(494, 404);
      ctx.lineTo(500, H);
      ctx.lineTo(464, H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(126, 114, 88, 0.35)';
      ctx.lineWidth = 1;
      for (var y = 420; y < H; y += 26) {
        ctx.beginPath();
        ctx.moveTo(469 + (y - 404) * 0.01, y + 0.5);
        ctx.lineTo(495 - (y - 404) * 0.01, y + 0.5);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(160, 148, 120, 0.28)';
      ctx.beginPath();
      ctx.moveTo(482, 404);
      ctx.lineTo(482, H);
      ctx.stroke();

      // the benchmark stone: zero, where every address starts
      ctx.fillStyle = 'rgba(236, 230, 214, 0.88)';
      ctx.beginPath();
      ctx.ellipse(482, 432, 25, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 108, 84, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(120, 108, 84, 0.42)';
      ctx.beginPath();
      ctx.moveTo(463, 432);
      ctx.lineTo(468, 432);
      ctx.moveTo(496, 432);
      ctx.lineTo(501, 432);
      ctx.stroke();

      ctx.fillStyle = 'rgba(74, 66, 48, 0.85)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText('0', 482, 435);

      ctx.fillStyle = 'rgba(201, 164, 88, 0.45)';
      ctx.beginPath();
      ctx.arc(482, 422, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawSign: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 20, 18, 0.55)';
      ctx.fillRect(308, 218, 6, 92);
      ctx.fillRect(654, 218, 6, 92);

      ctx.fillStyle = 'rgba(218, 210, 190, 0.08)';
      ctx.fillRect(232, 158, 168, 70);
      ctx.fillRect(566, 158, 180, 70);

      ctx.fillStyle = 'rgba(230, 224, 208, 0.86)';
      T.draw.roundRect(ctx, 232, 150, 168, 68, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 137, 100, 0.45)';
      ctx.stroke();

      ctx.fillStyle = '#4c4436';
      ctx.font = '22px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SOLIS', 252, 194, 7, 'left');

      ctx.fillStyle = 'rgba(120, 108, 80, 0.7)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'ROUND AS PEBBLES', 252, 207, 1.4, 'left');

      ctx.strokeStyle = 'rgba(178, 146, 84, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(238.5, 156.5, 155, 55);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.6)';
      ctx.beginPath();
      ctx.arc(244, 163, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(178, 146, 84, 0.3)';
      ctx.fillRect(252, 212, 88, 1);

      // SILOS sign: sharp, turned
      ctx.save();
      ctx.translate(566, 218);
      ctx.fillStyle = 'rgba(206, 198, 174, 0.92)';
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(174, -60);
      ctx.lineTo(166, 0);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(78, 66, 44, 0.6)';
      ctx.stroke();

      ctx.rotate(-0.012);
      ctx.fillStyle = '#3b3427';
      ctx.font = '22px "Courier New", monospace';
      T.draw.spaced(ctx, 'SILOS', 22, -22, 3, 'left');

      ctx.strokeStyle = 'rgba(122, 54, 40, 0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, -12);
      ctx.lineTo(150, -20);
      ctx.stroke();

      ctx.fillStyle = 'rgba(122, 54, 40, 0.8)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'CUT LIKE KNIVES', 22, -8, 1.3, 'left');

      // rust running from the nails
      ctx.strokeStyle = 'rgba(104, 62, 34, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(118, -60);
      ctx.lineTo(114, -34);
      ctx.moveTo(152, -58);
      ctx.lineTo(148, -26);
      ctx.stroke();

      // the Registry files the east under Stock
      ctx.save();
      ctx.translate(132, -34);
      ctx.rotate(0.06);
      ctx.strokeStyle = 'rgba(122, 54, 40, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-24, -9, 48, 14);
      ctx.fillStyle = 'rgba(122, 54, 40, 0.68)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'STOCK', 0, 1, 1.8, 'center');
      ctx.restore();

      // chipped corner and crack
      ctx.fillStyle = 'rgba(12, 14, 11, 0.85)';
      ctx.beginPath();
      ctx.moveTo(174, -60);
      ctx.lineTo(158, -60);
      ctx.lineTo(170, -47);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(70, 58, 40, 0.5)';
      ctx.beginPath();
      ctx.moveTo(158, -60);
      ctx.lineTo(146, -50);
      ctx.lineTo(150, -42);
      ctx.stroke();

      // bent nail
      ctx.strokeStyle = 'rgba(30, 28, 22, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, -64);
      ctx.lineTo(14, -56);
      ctx.stroke();
      ctx.fillStyle = 'rgba(30, 28, 22, 0.8)';
      ctx.beginPath();
      ctx.arc(7, -65, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.restore();
    },

    drawSentinelBack: function (ctx) {
      ctx.save();
      ctx.translate(482, 0);

      ctx.fillStyle = 'rgba(3, 4, 6, 0.3)';
      ctx.beginPath();
      ctx.ellipse(8, 362, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      var body = ctx.createLinearGradient(-32, 0, 34, 0);
      body.addColorStop(0, 'rgba(226, 224, 216, 0.7)');
      body.addColorStop(0.45, 'rgba(250, 248, 241, 0.96)');
      body.addColorStop(1, 'rgba(196, 194, 186, 0.75)');
      ctx.fillStyle = body;

      T.draw.roundRect(ctx, -34, 242, 68, 112, 10);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-48, 258);
      ctx.bezierCurveTo(-70, 290, -52, 332, -40, 346);
      ctx.lineTo(40, 346);
      ctx.bezierCurveTo(52, 332, 70, 290, 48, 258);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(246, 244, 236, 0.95)';
      ctx.beginPath();
      ctx.ellipse(0, 190, 23, 56, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(150, 146, 132, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 258);
      ctx.lineTo(0, 346);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, 278);
      ctx.lineTo(-40, 316);
      ctx.moveTo(22, 278);
      ctx.lineTo(40, 316);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(201, 164, 88, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-34, 252);
      ctx.lineTo(34, 252);
      ctx.stroke();

      ctx.fillStyle = 'rgba(198, 196, 186, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-6, 205, 5, 14, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // collar ring
      ctx.strokeStyle = 'rgba(201, 164, 88, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 246, 34, 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      // closed hatch on the back
      ctx.strokeStyle = 'rgba(128, 124, 110, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 294, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(201, 164, 88, 0.36)';
      ctx.beginPath();
      ctx.arc(0, 294, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(96, 94, 86, 0.5)';
      ctx.beginPath();
      ctx.arc(0, 294, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // shoulder rivets
      ctx.fillStyle = 'rgba(150, 146, 132, 0.42)';
      var rivets = [[-46, 266], [-54, 286], [-48, 306], [46, 266], [54, 286], [48, 306]];
      for (var rv = 0; rv < rivets.length; rv++) {
        ctx.beginPath();
        ctx.arc(rivets[rv][0], rivets[rv][1], 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // warm light on the Solis side
      ctx.strokeStyle = 'rgba(255, 248, 228, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-30, 252);
      ctx.lineTo(-26, 340);
      ctx.stroke();

      ctx.restore();
    },

    drawSentinelFront: function (ctx) {
      var reveal = this.revealT || 0;
      var zoom = 1 + Math.min(0.08, reveal * 0.006);

      ctx.save();
      ctx.fillStyle = 'rgba(3, 4, 6, 0.985)';
      ctx.fillRect(0, 0, W, H);

      var g = ctx.createRadialGradient(480, 152, 30, 480, 178, 430);
      g.addColorStop(0, 'rgba(176, 190, 196, 0.14)');
      g.addColorStop(0.46, 'rgba(126, 140, 148, 0.05)');
      g.addColorStop(1, 'rgba(126, 140, 148, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // the Wall, barely behind it
      ctx.fillStyle = 'rgba(226, 222, 210, 0.055)';
      ctx.fillRect(462, 0, 40, 420);
      ctx.strokeStyle = 'rgba(226, 222, 210, 0.045)';
      ctx.lineWidth = 1;
      for (var wy = 14; wy < 420; wy += 30) {
        ctx.beginPath();
        ctx.moveTo(462, wy + 0.5);
        ctx.lineTo(502, wy + 0.5);
        ctx.stroke();
      }

      ctx.translate(480, 280);
      ctx.scale(zoom, zoom);
      ctx.translate(-480, -280);
      ctx.translate(480, 0);

      // shoulders, a dark folded cloak
      ctx.fillStyle = 'rgba(13, 15, 18, 0.94)';
      ctx.beginPath();
      ctx.moveTo(-306, 424);
      ctx.lineTo(-250, 346);
      ctx.lineTo(-174, 306);
      ctx.lineTo(-86, 292);
      ctx.lineTo(86, 292);
      ctx.lineTo(174, 306);
      ctx.lineTo(250, 346);
      ctx.lineTo(306, 424);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(186, 194, 194, 0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-302, 420);
      ctx.lineTo(-246, 344);
      ctx.lineTo(-170, 304);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(302, 420);
      ctx.lineTo(246, 344);
      ctx.lineTo(170, 304);
      ctx.stroke();

      // high collar
      ctx.fillStyle = 'rgba(24, 27, 30, 0.96)';
      ctx.beginPath();
      ctx.moveTo(-116, 306);
      ctx.lineTo(-72, 246);
      ctx.lineTo(-38, 270);
      ctx.lineTo(-58, 314);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(116, 306);
      ctx.lineTo(72, 246);
      ctx.lineTo(38, 270);
      ctx.lineTo(58, 314);
      ctx.closePath();
      ctx.fill();

      // chest plate
      var chest = ctx.createLinearGradient(-82, 0, 82, 0);
      chest.addColorStop(0, '#9c998e');
      chest.addColorStop(0.3, '#d6d2c5');
      chest.addColorStop(0.62, '#e8e4d8');
      chest.addColorStop(1, '#aaa79b');
      ctx.fillStyle = chest;
      ctx.beginPath();
      ctx.moveTo(-84, 300);
      ctx.lineTo(-72, 392);
      ctx.quadraticCurveTo(-64, 424, 0, 424);
      ctx.quadraticCurveTo(64, 424, 72, 392);
      ctx.lineTo(84, 300);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(90, 88, 80, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-66, 312);
      ctx.lineTo(-56, 400);
      ctx.moveTo(66, 312);
      ctx.lineTo(56, 400);
      ctx.stroke();

      // collar plate
      var collar = ctx.createLinearGradient(-112, 0, 112, 0);
      collar.addColorStop(0, '#7e7c72');
      collar.addColorStop(0.35, '#c8c4b7');
      collar.addColorStop(0.65, '#dedacd');
      collar.addColorStop(1, '#8e8b80');
      ctx.fillStyle = collar;
      ctx.beginPath();
      ctx.moveTo(-112, 310);
      ctx.lineTo(-62, 280);
      ctx.lineTo(0, 274);
      ctx.lineTo(62, 280);
      ctx.lineTo(112, 310);
      ctx.lineTo(78, 326);
      ctx.lineTo(-78, 326);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 164, 88, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-104, 308);
      ctx.lineTo(-60, 282);
      ctx.lineTo(0, 276);
      ctx.lineTo(60, 282);
      ctx.lineTo(104, 308);
      ctx.stroke();

      // neck
      var neck = ctx.createLinearGradient(-22, 0, 22, 0);
      neck.addColorStop(0, '#8e8b80');
      neck.addColorStop(0.5, '#d8d4c7');
      neck.addColorStop(1, '#a6a398');
      ctx.fillStyle = neck;
      ctx.beginPath();
      ctx.moveTo(-23, 248);
      ctx.lineTo(-30, 306);
      ctx.lineTo(30, 306);
      ctx.lineTo(23, 248);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(28, 30, 32, 0.5)';
      ctx.beginPath();
      ctx.ellipse(0, 300, 30, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // the long face
      ctx.save();
      ctx.translate(0, 0);
      ctx.rotate(-0.022);

      var face = ctx.createLinearGradient(-78, 0, 78, 0);
      face.addColorStop(0, '#a9a69a');
      face.addColorStop(0.28, '#ddd9cc');
      face.addColorStop(0.52, '#f3f0e6');
      face.addColorStop(0.78, '#d4d0c3');
      face.addColorStop(1, '#a19e92');
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.bezierCurveTo(48, 34, 73, 86, 73, 154);
      ctx.bezierCurveTo(73, 224, 38, 284, 0, 298);
      ctx.bezierCurveTo(-38, 284, -73, 224, -73, 154);
      ctx.bezierCurveTo(-73, 86, -48, 34, 0, 34);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.clip();
      var crown = ctx.createLinearGradient(0, 30, 0, 180);
      crown.addColorStop(0, 'rgba(68, 70, 66, 0.24)');
      crown.addColorStop(0.55, 'rgba(68, 70, 66, 0.05)');
      crown.addColorStop(1, 'rgba(68, 70, 66, 0)');
      ctx.fillStyle = crown;
      ctx.fillRect(-80, 30, 160, 160);
      ctx.restore();

      // a seam down the mask
      ctx.strokeStyle = 'rgba(116, 112, 100, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3, 42);
      ctx.lineTo(-5, 290);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 253, 246, 0.35)';
      ctx.beginPath();
      ctx.moveTo(-1, 44);
      ctx.lineTo(-3, 288);
      ctx.stroke();

      // jaw panel lines
      ctx.strokeStyle = 'rgba(126, 122, 110, 0.16)';
      ctx.beginPath();
      ctx.moveTo(-56, 184);
      ctx.quadraticCurveTo(-44, 250, -10, 290);
      ctx.moveTo(56, 184);
      ctx.quadraticCurveTo(44, 250, 10, 290);
      ctx.stroke();

      // temple port
      ctx.strokeStyle = 'rgba(118, 114, 102, 0.28)';
      ctx.beginPath();
      ctx.arc(64, 196, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(72, 70, 64, 0.35)';
      ctx.beginPath();
      ctx.arc(64, 196, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // black lenses
      var lensXs = [-38, 38];
      for (var li = 0; li < 2; li++) {
        var lx = lensXs[li];
        var ly = 148;

        var lens = ctx.createRadialGradient(lx - 8, ly - 16, 2, lx, ly, 48);
        lens.addColorStop(0, '#39434b');
        lens.addColorStop(0.3, '#101417');
        lens.addColorStop(0.72, '#040506');
        lens.addColorStop(1, '#000000');
        ctx.fillStyle = lens;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 25, 45, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(218, 224, 220, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 25, 45, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(180, 190, 192, 0.12)';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 21, 40, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(246, 248, 242, 0.72)';
        ctx.beginPath();
        ctx.arc(lx - 9, ly - 20, 1.6, 0, Math.PI * 2);
        ctx.fill();

        // the reflection: a small figure in a coat
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(lx, ly, 23, 43, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = 'rgba(184, 196, 198, 0.16)';
        ctx.fillRect(lx - 16, ly + 10, 32, 1);

        var fx = lx + (li === 0 ? 1.5 : -1.5);
        var fy = ly + 24;
        ctx.fillStyle = 'rgba(190, 202, 204, 0.26)';
        ctx.beginPath();
        ctx.moveTo(fx - 6, fy + 12);
        ctx.lineTo(fx - 4, fy - 4);
        ctx.lineTo(fx + 4, fy - 4);
        ctx.lineTo(fx + 6, fy + 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(232, 226, 210, 0.36)';
        ctx.beginPath();
        ctx.arc(fx, fy - 7, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(201, 164, 76, 0.7)';
        ctx.beginPath();
        ctx.arc(fx + 3.4, fy - 8, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 250, 0.12)';
        ctx.beginPath();
        ctx.moveTo(lx - 20, ly + 8);
        ctx.lineTo(lx - 8, ly + 8);
        ctx.stroke();
        ctx.restore();
      }

      // the slit
      ctx.fillStyle = '#040405';
      ctx.beginPath();
      ctx.moveTo(-56, 238);
      ctx.quadraticCurveTo(-2, 237, 54, 242);
      ctx.quadraticCurveTo(-2, 246, -56, 238);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 244, 232, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-50, 242);
      ctx.quadraticCurveTo(-2, 243, 48, 246);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(110, 106, 94, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 246);
      ctx.lineTo(0, 288);
      ctx.stroke();

      ctx.restore();

      // the hatch the girl will knock on
      ctx.strokeStyle = 'rgba(78, 76, 68, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 326, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(201, 164, 88, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 326, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(18, 19, 21, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 326, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(201, 164, 88, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 326, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // blades, folded across the chest
      this.drawSentinelBlade(ctx, 132, 296, -352, 466, 46, 12, -1);
      this.drawSentinelBlade(ctx, -132, 296, 352, 466, 46, 12, 1);

      // clasp at the crossing
      ctx.fillStyle = 'rgba(96, 96, 90, 0.98)';
      T.draw.roundRect(ctx, -24, 352, 48, 26, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46, 46, 42, 0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
      ctx.beginPath();
      ctx.arc(-13, 365, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(13, 365, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 230, 220, 0.35)';
      ctx.beginPath();
      ctx.moveTo(-18, 360);
      ctx.lineTo(18, 360);
      ctx.stroke();

      ctx.fillStyle = 'rgba(214, 208, 190, 0.3)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE SENTINEL', 0, 28, 2.6, 'center');

      ctx.restore();
    },

    drawSentinelBlade: function (ctx, hx, hy, tx, ty, w, teeth, side) {
      var len = Math.hypot(tx - hx, ty - hy);
      var ang = Math.atan2(ty - hy, tx - hx);

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      if (side < 0) ctx.scale(1, -1);

      var grad = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
      grad.addColorStop(0, '#eae8de');
      grad.addColorStop(0.4, '#d6d4ca');
      grad.addColorStop(0.75, '#b8b8b0');
      grad.addColorStop(1, '#9c9d96');

      var e = w * 0.17;

      ctx.beginPath();
      ctx.moveTo(0, -w / 2);
      ctx.lineTo(len * 0.42, -w * 0.36);
      ctx.lineTo(len * 0.74, -w * 0.2);
      ctx.lineTo(len * 0.94, -w * 0.06);
      ctx.lineTo(len, 0);
      ctx.lineTo(len * 0.975, w * 0.08);

      for (var i = 0; i <= teeth; i++) {
        var t = 0.975 - (0.975 - 0.1) * (i / teeth);
        var edge = w * 0.46 - w * 0.34 * t + (i % 2 ? e : 0);
        ctx.lineTo(len * t, edge);
      }

      ctx.lineTo(0, w * 0.46);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(28, 30, 28, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // dark spine along the back edge
      ctx.strokeStyle = 'rgba(52, 54, 52, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(len * 0.02, -w * 0.44);
      ctx.lineTo(len * 0.4, -w * 0.32);
      ctx.lineTo(len * 0.72, -w * 0.17);
      ctx.lineTo(len * 0.92, -w * 0.04);
      ctx.stroke();

      // bright serrated edge
      ctx.strokeStyle = 'rgba(255, 255, 252, 0.62)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var j = 0; j <= teeth; j++) {
        var tt = 0.975 - (0.975 - 0.1) * (j / teeth);
        var py = w * 0.46 - w * 0.34 * tt + (j % 2 ? e : 0);
        if (j === 0) ctx.moveTo(len * tt, py);
        else ctx.lineTo(len * tt, py);
      }
      ctx.stroke();

      // fuller
      ctx.strokeStyle = 'rgba(96, 98, 94, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(len * 0.1, w * 0.02);
      ctx.lineTo(len * 0.86, w * 0.04);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(252, 252, 246, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(len * 0.1, -w * 0.3);
      ctx.lineTo(len * 0.9, -w * 0.09);
      ctx.stroke();

      // cold glint at the point
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(len * 0.9, -w * 0.09);
      ctx.lineTo(len * 0.976, -w * 0.01);
      ctx.stroke();

      // old stains near the hilt
      ctx.fillStyle = 'rgba(48, 34, 28, 0.3)';
      ctx.beginPath();
      ctx.ellipse(len * 0.11, w * 0.06, len * 0.04, w * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(len * 0.19, -w * 0.04, len * 0.028, w * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawPrompts: function (ctx) {
      if (!this.near || T.ui.open) return;
      var alpha = 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(this.t * 3));
      ctx.save();
      ctx.globalAlpha = alpha;
      T.draw.keycap(ctx, this.near.x, this.near.y, 'E', 'dark');
      ctx.fillStyle = 'rgba(222, 214, 194, 0.5)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'LOOK BACK', this.near.x, this.near.y + 30, 1.5, 'center');
      ctx.restore();
    },

    drawCaption: function (ctx) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.35) alpha = this.captionAge / 0.35;
      if (this.captionAge > 3.0) alpha = Math.max(0, (3.8 - this.captionAge) / 0.8);

      ctx.save();
      ctx.globalAlpha = alpha * 0.82;
      ctx.fillStyle = '#d9d2c0';
      ctx.font = 'italic 14px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, 480, 72);
      ctx.restore();
    },

    drawHud: function (ctx) {
      if (this.phase === 'reveal') return;
      ctx.save();
      ctx.fillStyle = 'rgba(206, 198, 178, 0.4)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE WALL  ·  LINE 9', 30, 32, 2.2, 'left');
      ctx.fillStyle = 'rgba(206, 198, 178, 0.12)';
      ctx.fillRect(30, 44, 128, 1);
      ctx.restore();

      T.hud.drawWall(ctx, true);
    }
  });
})();
