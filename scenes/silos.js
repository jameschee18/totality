(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  T.register('silos', {
    enter: function () {
      this.t = 0;
      this.phase = 'intro';
      this.worldW = 1580;
      this.camX = 0;
      this.player = new T.Player(100, 436);
      this.bounds = { left: 30, top: 350, right: this.worldW - 30, bottom: 504 };
      this.solids = [];
      this.near = null;
      this.caption = null;
      this.captionAge = 0;
      this.cartSeen = false;
      this.cartMoved = false;
      this.schoolT = 0;
      this.haze = T.atmos.haze(24, W, H);
      this.ambientTimer = 6;
      this.wardensShown = false;
      this.interactables = [
        { x: 196, y: 370, radius: 66, promptY: 338, kind: 'library' },
        { x: 428, y: 378, radius: 66, promptY: 346, kind: 'market' },
        { x: 664, y: 402, radius: 88, promptY: 364, kind: 'cart' },
        { x: 828, y: 386, radius: 70, promptY: 354, kind: 'clinic' },
        { x: 1012, y: 374, radius: 70, promptY: 342, kind: 'research' },
        { x: 1290, y: 382, radius: 88, promptY: 340, kind: 'school' }
      ];

      T.ui.show(T.data.silos.arrival);
      this.showCaption('Solis\'s chimneys all lean east. The wind obliges.');
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    update: function (dt) {
      this.t += dt;
      T.hud.setWall(-(627 + (this.player.x - 100) * 0.9));
      T.atmos.update(this.haze, dt, W, H);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 4.2) this.caption = null;
      }

      if (this.phase === 'intro') {
        if (!T.ui.open) {
          this.phase = 'active';
          this.showCaption('Solis\'s chimneys all lean east. The wind obliges.');
        }
        return;
      }

      if (this.phase === 'wardens') {
        this.schoolT += dt;
        if (this.schoolT > 1.5 && !this.wardensShown) {
          this.wardensShown = true;
          this.showCaption(T.data.silos.wardens);
          T.audio.thud(44, { gain: 0.14, dur: 1.6 });
        }
        if (this.schoolT > 3.6) T.go('count');
        return;
      }

      if (!T.ui.open) {
        this.player.update(dt, this.solids, this.bounds);
      }

      var targetCam = clamp(this.player.x - 470, 0, this.worldW - W);
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 7);

      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0) {
        this.ambientTimer = 7 + Math.random() * 7;
        T.audio.tick(0.012);
      }

      if (!this.cartSeen && this.player.x > 552 && !T.ui.open) {
        this.cartSeen = true;
        T.ui.show(T.data.silos.cart);
        return;
      }

      if (this.cartSeen && !this.cartMoved && !T.ui.open) {
        this.cartMoved = true;
        this.showCaption('The cart goes around you.');
      }

      if (this.player.x > 1452) {
        this.phase = 'wardens';
        this.schoolT = 0;
        this.showCaption('The school has no windows.');
        return;
      }

      this.near = null;
      if (!T.ui.open) {
        var best = Infinity;
        for (var i = 0; i < this.interactables.length; i++) {
          var it = this.interactables[i];
          if (it.kind === 'cart') continue;
          var d = Math.hypot(this.player.x - it.x, this.player.y - it.y);
          if (d < it.radius && d < best) {
            best = d;
            this.near = it;
          }
        }
      }

      if (this.near && T.input.consume('KeyE')) {
        if (this.near.kind === 'school') {
          T.ui.show(T.data.silos.school.concat(T.data.silos.girl));
        } else {
          T.ui.show(T.data.silos[this.near.kind]);
        }
      }
    },

    draw: function (ctx) {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#3a3322');
      bg.addColorStop(0.44, '#635733');
      bg.addColorStop(0.72, '#7b6c3e');
      bg.addColorStop(1, '#5a4f2f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-this.camX, 0);

      this.drawGround(ctx);
      this.drawSkyline(ctx);
      this.drawLibrary(ctx);
      this.drawMarket(ctx);
      this.drawClinic(ctx);
      this.drawResearch(ctx);
      this.drawSchool(ctx);
      this.drawCart(ctx);

      if (this.phase !== 'wardens') this.player.draw(ctx);
      this.drawPrompts(ctx);

      ctx.restore();

      T.atmos.drawHaze(ctx, this.haze, 'rgba(198, 170, 64, 1)');

      ctx.save();
      ctx.fillStyle = 'rgba(188, 156, 52, 0.07)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      this.drawChant(ctx);
      this.drawCaption(ctx);
      this.drawHud(ctx);
      T.draw.vignette(ctx, 0.88);
    },

    drawGround: function (ctx) {
      var slab = ctx.createLinearGradient(0, 320, 0, H);
      slab.addColorStop(0, '#5f5330');
      slab.addColorStop(0.35, '#6f6138');
      slab.addColorStop(1, '#4d4329');
      ctx.fillStyle = slab;
      ctx.fillRect(0, 320, this.worldW, H - 320);

      // cracked concrete slabs
      ctx.strokeStyle = 'rgba(28, 24, 14, 0.42)';
      ctx.lineWidth = 1;
      for (var x = 0; x < this.worldW; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 322);
        ctx.lineTo(x + 10, 380);
        ctx.lineTo(x - 4, 440);
        ctx.lineTo(x + 6, H);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(28, 24, 14, 0.3)';
      for (var j = 0; j < 40; j++) {
        var jx = (j * 89 + 30) % this.worldW;
        var jy = 346 + ((j * 47) % 140);
        ctx.beginPath();
        ctx.moveTo(jx, jy);
        ctx.lineTo(jx + 16 + (j % 5) * 8, jy + 4);
        ctx.lineTo(jx + 24 + (j % 5) * 8, jy + 1);
        ctx.stroke();
      }

      // oil and ash stains
      for (var p = 0; p < 18; p++) {
        var px = 50 + p * 88;
        var py = 420 + (p % 4) * 26;
        ctx.fillStyle = p % 3 === 0 ? 'rgba(20, 17, 10, 0.34)' : 'rgba(42, 34, 18, 0.32)';
        ctx.beginPath();
        ctx.ellipse(px, py, 20 + (p % 4) * 9, 4 + (p % 2) * 2, 0.16, 0, Math.PI * 2);
        ctx.fill();
      }

      // rust-coloured drain runnel
      ctx.fillStyle = 'rgba(34, 26, 14, 0.42)';
      ctx.fillRect(0, 334, this.worldW, 3);
      ctx.fillStyle = 'rgba(120, 74, 38, 0.32)';
      ctx.fillRect(0, 337, this.worldW, 1);

      // broken chunks of pavement
      ctx.fillStyle = 'rgba(108, 94, 56, 0.62)';
      ctx.strokeStyle = 'rgba(26, 22, 12, 0.4)';
      for (var r = 0; r < 16; r++) {
        var rx = 60 + r * 97;
        var ry = 356 + (r % 5) * 27;
        var rw = 5 + (r % 3) * 3;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + rw, ry - 3);
        ctx.lineTo(rx + rw + 4, ry + 2);
        ctx.lineTo(rx + 2, ry + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },

    drawSkyline: function (ctx) {
      ctx.save();

      // distant smokestacks
      ctx.strokeStyle = 'rgba(26, 22, 12, 0.55)';
      ctx.lineWidth = 6;
      for (var s = 0; s < 6; s++) {
        var sx = 150 + s * 290;
        ctx.beginPath();
        ctx.moveTo(sx, 250);
        ctx.lineTo(sx + 16, 96 + (s % 2) * 26);
        ctx.stroke();
        ctx.fillStyle = 'rgba(30, 26, 15, 0.12)';
        ctx.beginPath();
        ctx.ellipse(sx + 34, 84 + (s % 2) * 26, 24, 10, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(sx + 62, 68 + (s % 2) * 26, 34, 14, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // skeletal ruined blocks, jagged tops, leaning ribs
      for (var i = 0; i < 14; i++) {
        var x = i * 122 + 8;
        var top = 176 + ((i * 37) % 60);
        var w = 96;
        var lean = ((i % 3) - 1) * 0.03;

        ctx.save();
        ctx.translate(x, 322);
        ctx.rotate(lean);

        ctx.fillStyle = 'rgba(34, 30, 20, 0.72)';
        ctx.fillRect(0, -322 + top, w, 330 - top);
        ctx.beginPath();
        ctx.moveTo(0, top - 322);
        ctx.lineTo(w * 0.12, top - 322 - 10 - (i % 3) * 5);
        ctx.lineTo(w * 0.24, top - 322 + 2);
        ctx.lineTo(w * 0.37, top - 322 - 16 - (i % 4) * 4);
        ctx.lineTo(w * 0.5, top - 322 - 2);
        ctx.lineTo(w * 0.64, top - 322 - 12 - (i % 2) * 8);
        ctx.lineTo(w * 0.78, top - 322 + 3);
        ctx.lineTo(w * 0.9, top - 322 - 8 - (i % 3) * 3);
        ctx.lineTo(w, top - 322 + 4);
        ctx.lineTo(w, top - 322);
        ctx.closePath();
        ctx.fill();

        // exposed frame
        ctx.strokeStyle = 'rgba(20, 18, 12, 0.6)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, top - 321.5, w - 1, 329 - top);
        ctx.beginPath();
        ctx.moveTo(0, top - 322);
        ctx.lineTo(w, top - 322 + (w));
        ctx.moveTo(w, top - 322);
        ctx.lineTo(0, top - 322 + w);
        ctx.stroke();

        // broken floors and dark window holes
        ctx.fillStyle = 'rgba(12, 11, 8, 0.55)';
        for (var wy = top - 286; wy < -18; wy += 34) {
          ctx.fillRect(12, wy, 14, 16);
          ctx.fillRect(w * 0.5 - 7, wy, 14, 16);
          ctx.fillRect(w - 26, wy + 6, 14, 16);
        }

        // bent rebar on the roof
        ctx.strokeStyle = 'rgba(18, 16, 10, 0.75)';
        ctx.lineWidth = 1.5;
        for (var rb = 0; rb < 4; rb++) {
          var bx = 10 + rb * 22;
          ctx.beginPath();
          ctx.moveTo(bx, top - 322 + 2);
          ctx.lineTo(bx + (rb % 2 ? 5 : -4), top - 322 - 9);
          ctx.lineTo(bx + (rb % 2 ? 2 : 1), top - 322 - 15);
          ctx.stroke();
        }

        ctx.restore();
      }

      // cranes and hanging cables
      ctx.strokeStyle = 'rgba(24, 21, 13, 0.7)';
      ctx.lineWidth = 3;
      for (var c = 0; c < 5; c++) {
        var cx = 120 + c * 340;
        var cy = 84 + (c % 3) * 14;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 150);
        ctx.lineTo(cx + 18, cy);
        ctx.lineTo(cx + 108, cy + 6);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + 18, cy);
        ctx.lineTo(cx + 96, cy + 5);
        ctx.moveTo(cx + 86, cy + 5);
        ctx.lineTo(cx + 86, cy + 58);
        ctx.stroke();
        ctx.lineWidth = 3;
      }

      ctx.restore();
    },

    drawLibrary: function (ctx) {
      ctx.save();

      // ground shadow
      ctx.fillStyle = 'rgba(20, 17, 10, 0.4)';
      ctx.beginPath();
      ctx.ellipse(190, 356, 96, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // leaning concrete slab
      var wall = ctx.createLinearGradient(0, 206, 0, 336);
      wall.addColorStop(0, '#514a36');
      wall.addColorStop(0.55, '#443e2e');
      wall.addColorStop(1, '#352f22');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(120, 336);
      ctx.lineTo(126, 212);
      ctx.lineTo(256, 206);
      ctx.lineTo(270, 336);
      ctx.closePath();
      ctx.fill();

      // broken top-left notch
      ctx.fillStyle = '#5a5238';
      ctx.beginPath();
      ctx.moveTo(126, 212);
      ctx.lineTo(148, 212);
      ctx.lineTo(138, 224);
      ctx.lineTo(126, 230);
      ctx.closePath();
      ctx.fill();

      // board-form seams
      ctx.strokeStyle = 'rgba(24, 22, 15, 0.5)';
      ctx.lineWidth = 1;
      for (var sy = 236; sy < 336; sy += 22) {
        ctx.beginPath();
        ctx.moveTo(123 + (sy - 212) * 0.05, sy + 0.5);
        ctx.lineTo(266 - (sy - 206) * 0.03, sy - 1.5);
        ctx.stroke();
      }

      // exposed rebar along the roof
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.85)';
      ctx.lineWidth = 1.6;
      for (var rb = 0; rb < 7; rb++) {
        var rx = 150 + rb * 15;
        ctx.beginPath();
        ctx.moveTo(rx, 209 - rb * 0.4);
        ctx.lineTo(rx + (rb % 2 ? 4 : -3), 194 - rb * 0.4);
        ctx.lineTo(rx + (rb % 3 === 0 ? -2 : 3), 185);
        ctx.stroke();
      }

      // rust water streaks
      ctx.strokeStyle = 'rgba(126, 72, 34, 0.42)';
      ctx.lineWidth = 2;
      for (var rs = 0; rs < 5; rs++) {
        var rxx = 140 + rs * 26;
        ctx.beginPath();
        ctx.moveTo(rxx, 214);
        ctx.lineTo(rxx - 2, 252 + (rs % 3) * 16);
        ctx.stroke();
      }

      // cross-bracing scrap nailed over the wall
      ctx.strokeStyle = 'rgba(22, 20, 14, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(128, 240);
      ctx.lineTo(262, 328);
      ctx.moveTo(260, 232);
      ctx.lineTo(132, 330);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(126, 74, 36, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(130, 241);
      ctx.lineTo(262, 329);
      ctx.stroke();

      // barred window recess
      ctx.fillStyle = '#6a6044';
      ctx.fillRect(156, 252, 68, 82);
      ctx.fillStyle = 'rgba(13, 12, 9, 0.94)';
      ctx.fillRect(164, 260, 52, 74);

      // books inside, just visible
      ctx.fillStyle = '#a8955f';
      ctx.fillRect(170, 300, 8, 22);
      ctx.fillStyle = '#8d7b4b';
      ctx.fillRect(181, 306, 6, 16);
      ctx.fillStyle = '#b6a06a';
      ctx.fillRect(201, 296, 7, 26);

      // broken pane shard
      ctx.fillStyle = 'rgba(170, 186, 180, 0.22)';
      ctx.beginPath();
      ctx.moveTo(214, 262);
      ctx.lineTo(216, 290);
      ctx.lineTo(202, 278);
      ctx.closePath();
      ctx.fill();

      // iron bars
      ctx.strokeStyle = 'rgba(20, 19, 14, 0.95)';
      ctx.lineWidth = 2.4;
      for (var bx = 174; bx < 216; bx += 13) {
        ctx.beginPath();
        ctx.moveTo(bx + 0.5, 256);
        ctx.lineTo(bx + 0.5, 336);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(160, 300);
      ctx.lineTo(220, 298);
      ctx.stroke();

      // fallen book sculpture / lectern
      ctx.fillStyle = '#59503a';
      ctx.fillRect(238, 316, 34, 20);
      ctx.fillStyle = '#c0ac70';
      ctx.fillRect(240, 312, 30, 5);
      ctx.save();
      ctx.translate(242, 322);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#d6c48e';
      ctx.fillRect(0, -14, 8, 16);
      ctx.restore();

      // torn awning scrap
      ctx.fillStyle = 'rgba(132, 58, 38, 0.6)';
      ctx.beginPath();
      ctx.moveTo(236, 214);
      ctx.lineTo(276, 224);
      ctx.lineTo(262, 250);
      ctx.lineTo(252, 236);
      ctx.lineTo(240, 244);
      ctx.closePath();
      ctx.fill();

      // painted LIBRARY on a leaning board
      ctx.save();
      ctx.translate(176, 200);
      ctx.rotate(-0.03);
      ctx.fillStyle = 'rgba(30, 26, 16, 0.85)';
      ctx.fillRect(-54, -12, 108, 16);
      ctx.fillStyle = 'rgba(214, 196, 142, 0.78)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'LIBRARY', 0, 0, 2.4, 'center');
      ctx.restore();

      // rubble at the foot
      ctx.fillStyle = '#554c32';
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.6)';
      ctx.lineWidth = 1;
      var rubble = [[104, 342, 10], [280, 346, 12], [294, 350, 7], [114, 350, 6]];
      for (var r = 0; r < rubble.length; r++) {
        var rb2 = rubble[r];
        ctx.beginPath();
        ctx.moveTo(rb2[0], rb2[1]);
        ctx.lineTo(rb2[0] + rb2[2], rb2[1] - 4);
        ctx.lineTo(rb2[0] + rb2[2] + 4, rb2[1] + 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    drawMarket: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 17, 10, 0.4)';
      ctx.beginPath();
      ctx.ellipse(430, 368, 100, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // crooked stall frame
      ctx.strokeStyle = 'rgba(24, 21, 13, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(358, 348);
      ctx.lineTo(366, 250);
      ctx.moveTo(504, 348);
      ctx.lineTo(498, 246);
      ctx.stroke();

      // back wall of scavenged sheet metal
      ctx.fillStyle = '#453d28';
      ctx.beginPath();
      ctx.moveTo(368, 340);
      ctx.lineTo(370, 252);
      ctx.lineTo(496, 250);
      ctx.lineTo(500, 340);
      ctx.closePath();
      ctx.fill();

      // corrugated sheet lines and patches
      ctx.strokeStyle = 'rgba(22, 20, 13, 0.45)';
      ctx.lineWidth = 1;
      for (var cx = 378; cx < 496; cx += 9) {
        ctx.beginPath();
        ctx.moveTo(cx + 0.5, 254);
        ctx.lineTo(cx + 0.5, 338);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120, 72, 38, 0.5)';
      ctx.fillRect(452, 276, 34, 26);
      ctx.fillStyle = 'rgba(38, 34, 22, 0.5)';
      ctx.fillRect(384, 262, 26, 18);

      // torn, patched canopy
      ctx.fillStyle = 'rgba(150, 124, 58, 0.8)';
      ctx.beginPath();
      ctx.moveTo(346, 262);
      ctx.lineTo(366, 246);
      ctx.lineTo(396, 224);
      ctx.lineTo(432, 214);
      ctx.lineTo(470, 222);
      ctx.lineTo(500, 242);
      ctx.lineTo(514, 256);
      ctx.lineTo(498, 258);
      ctx.lineTo(488, 248);
      ctx.lineTo(478, 262);
      ctx.lineTo(462, 250);
      ctx.lineTo(446, 266);
      ctx.lineTo(430, 252);
      ctx.lineTo(412, 264);
      ctx.lineTo(398, 252);
      ctx.lineTo(380, 266);
      ctx.lineTo(364, 254);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(54, 44, 26, 0.7)';
      ctx.lineWidth = 1.2;
      for (var s = 0; s < 5; s++) {
        ctx.beginPath();
        ctx.moveTo(372 + s * 28, 252 - s * 5);
        ctx.lineTo(414 + s * 20, 218 + s * 3);
        ctx.stroke();
      }
      // patch sewn on the canopy
      ctx.fillStyle = 'rgba(92, 54, 34, 0.65)';
      ctx.beginPath();
      ctx.moveTo(436, 232);
      ctx.lineTo(462, 230);
      ctx.lineTo(466, 246);
      ctx.lineTo(442, 250);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(210, 190, 132, 0.4)';
      for (var st = 0; st < 4; st++) {
        ctx.beginPath();
        ctx.moveTo(440 + st * 6, 231 + st * 0.2);
        ctx.lineTo(442 + st * 6, 250);
        ctx.stroke();
      }

      // counter
      ctx.fillStyle = '#302a1b';
      ctx.fillRect(366, 310, 130, 9);
      ctx.fillStyle = 'rgba(128, 84, 42, 0.4)';
      ctx.fillRect(366, 310, 130, 2);
      ctx.fillStyle = '#322c1c';
      ctx.fillRect(374, 319, 5, 27);
      ctx.fillRect(484, 319, 5, 27);

      // hanging hooks and chains under the canopy
      ctx.strokeStyle = 'rgba(24, 22, 14, 0.85)';
      ctx.lineWidth = 1.4;
      for (var h = 0; h < 3; h++) {
        var hx = 392 + h * 34;
        ctx.beginPath();
        ctx.moveTo(hx, 252);
        ctx.lineTo(hx, 270 + (h % 2) * 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx, 274 + (h % 2) * 6, 4, -0.4, Math.PI + 0.3);
        ctx.stroke();
      }

      // crates
      ctx.fillStyle = '#3e3724';
      ctx.fillRect(372, 330, 22, 16);
      ctx.fillRect(480, 326, 18, 20);
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.6)';
      ctx.strokeRect(372.5, 330.5, 21, 15);
      ctx.strokeRect(480.5, 326.5, 17, 19);

      this.drawScales(ctx, 410, 290);
      this.drawScales(ctx, 456, 298);

      // hooded scale-keeper behind the counter
      ctx.fillStyle = '#2c2718';
      T.draw.roundRect(ctx, 416, 286, 28, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#6b5f3e';
      ctx.beginPath();
      ctx.arc(430, 282, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#262115';
      ctx.beginPath();
      ctx.arc(430, 280, 8.4, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(420, 280, 20, 3);
      ctx.fillStyle = 'rgba(198, 180, 132, 0.5)';
      ctx.fillRect(426, 283, 8, 1.4);

      // dark sign
      ctx.save();
      ctx.translate(432, 240);
      ctx.rotate(0.03);
      ctx.fillStyle = 'rgba(22, 20, 13, 0.85)';
      ctx.fillRect(-32, -9, 64, 14);
      ctx.fillStyle = 'rgba(208, 190, 138, 0.7)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'MARKET', 0, 2, 2, 'center');
      ctx.restore();

      ctx.restore();
    },

    drawScales: function (ctx, x, y) {
      ctx.save();
      ctx.strokeStyle = 'rgba(62, 52, 30, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 18);
      ctx.moveTo(x - 16, y);
      ctx.lineTo(x + 16, y);
      ctx.stroke();

      ctx.fillStyle = '#6a5b36';
      ctx.beginPath();
      ctx.ellipse(x - 14, y - 2, 10, 3, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + 14, y - 4, 10, 3, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(156, 150, 136, 0.85)';
      ctx.beginPath();
      ctx.arc(x - 14, y - 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 15, y - 7, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawClinic: function (ctx) {
      ctx.save();

      ctx.fillStyle = 'rgba(18, 16, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(832, 358, 112, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // concrete bunker, stained, with a sagging lean-to roof
      var wall = ctx.createLinearGradient(0, 252, 0, 344);
      wall.addColorStop(0, '#4f4834');
      wall.addColorStop(1, '#332e20');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(734, 344);
      ctx.lineTo(740, 260);
      ctx.lineTo(908, 250);
      ctx.lineTo(920, 344);
      ctx.closePath();
      ctx.fill();

      // broken corner cut
      ctx.fillStyle = 'rgba(22, 20, 13, 0.6)';
      ctx.beginPath();
      ctx.moveTo(908, 250);
      ctx.lineTo(900, 268);
      ctx.lineTo(918, 286);
      ctx.lineTo(920, 250);
      ctx.closePath();
      ctx.fill();

      // seams
      ctx.strokeStyle = 'rgba(22, 20, 13, 0.45)';
      ctx.lineWidth = 1;
      for (var sy = 276; sy < 344; sy += 20) {
        ctx.beginPath();
        ctx.moveTo(738 + (sy - 260) * 0.05, sy + 1);
        ctx.lineTo(914, sy - 3);
        ctx.stroke();
      }

      // corrugated roof sheet, rusted, with gaps
      ctx.strokeStyle = 'rgba(24, 21, 13, 0.95)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(742, 258);
      ctx.lineTo(894, 244);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(124, 72, 36, 0.62)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(752, 261);
      ctx.lineTo(838, 252);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(170, 140, 80, 0.2)';
      ctx.lineWidth = 1;
      for (var cor = 748; cor < 890; cor += 12) {
        ctx.beginPath();
        ctx.moveTo(cor, 257 - (cor - 742) * 0.09);
        ctx.lineTo(cor + 4, 251 - (cor - 742) * 0.09);
        ctx.stroke();
      }

      // bent rebar + hanging tarp flap
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.85)';
      ctx.lineWidth = 1.5;
      for (var rb = 0; rb < 5; rb++) {
        var rx = 760 + rb * 28;
        ctx.beginPath();
        ctx.moveTo(rx, 256 - rb * 2);
        ctx.lineTo(rx + (rb % 2 ? 4 : -3), 242 - rb * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(150, 128, 72, 0.46)';
      ctx.beginPath();
      ctx.moveTo(894, 246);
      ctx.lineTo(912, 248);
      ctx.lineTo(908, 280);
      ctx.lineTo(898, 268);
      ctx.lineTo(888, 284);
      ctx.closePath();
      ctx.fill();

      // bay openings, dark and leaking
      ctx.fillStyle = 'rgba(11, 10, 8, 0.86)';
      ctx.fillRect(756, 276, 42, 60);
      ctx.fillRect(808, 274, 42, 60);
      ctx.fillRect(860, 272, 36, 62);
      ctx.strokeStyle = 'rgba(142, 86, 44, 0.45)';
      ctx.lineWidth = 1.5;
      for (var st = 0; st < 3; st++) {
        ctx.beginPath();
        ctx.moveTo(760 + st * 14, 276);
        ctx.lineTo(762 + st * 14, 300 + (st % 2) * 14);
        ctx.stroke();
      }

      // a single weak lamp on a wire
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(800, 274);
      ctx.lineTo(800, 286);
      ctx.stroke();
      ctx.fillStyle = 'rgba(238, 214, 150, 0.72)';
      ctx.beginPath();
      ctx.arc(800, 290, 3, 0, Math.PI * 2);
      ctx.fill();
      var lamp = ctx.createRadialGradient(800, 290, 2, 800, 290, 34);
      lamp.addColorStop(0, 'rgba(238, 214, 150, 0.26)');
      lamp.addColorStop(1, 'rgba(238, 214, 150, 0)');
      ctx.fillStyle = lamp;
      ctx.beginPath();
      ctx.arc(800, 290, 34, 0, Math.PI * 2);
      ctx.fill();

      // long bench and sagging infirmary cot
      ctx.fillStyle = 'rgba(22, 20, 13, 0.85)';
      ctx.fillRect(748, 334, 164, 7);
      ctx.fillRect(762, 341, 5, 15);
      ctx.fillRect(896, 341, 5, 15);
      ctx.fillRect(830, 341, 5, 15);

      // hanging chain and torn curtain
      ctx.strokeStyle = 'rgba(22, 20, 13, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(908, 286);
      ctx.lineTo(912, 318);
      ctx.stroke();
      ctx.fillStyle = 'rgba(150, 140, 106, 0.34)';
      ctx.beginPath();
      ctx.moveTo(852, 272);
      ctx.lineTo(864, 272);
      ctx.lineTo(862, 310);
      ctx.lineTo(856, 320);
      ctx.lineTo(850, 304);
      ctx.closePath();
      ctx.fill();

      this.drawSeated(ctx, 774, 338);
      this.drawSeated(ctx, 806, 338);
      this.drawSeated(ctx, 844, 338);
      this.drawSeated(ctx, 874, 340);

      // crooked signboard
      ctx.save();
      ctx.translate(770, 242);
      ctx.rotate(-0.04);
      ctx.fillStyle = 'rgba(22, 20, 13, 0.88)';
      ctx.fillRect(-32, -10, 64, 15);
      ctx.fillStyle = 'rgba(208, 190, 140, 0.74)';
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'CLINIC', 0, 1, 2.2, 'center');
      ctx.restore();

      ctx.restore();
    },

    drawSeated: function (ctx, x, y) {
      ctx.save();
      ctx.fillStyle = 'rgba(30, 27, 18, 0.7)';
      T.draw.roundRect(ctx, x - 8, y - 18, 16, 20, 3);
      ctx.fill();

      ctx.fillStyle = 'rgba(178, 160, 118, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y - 24, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(34, 30, 20, 0.9)';
      ctx.fillRect(x - 6, y - 28, 12, 3);

      ctx.fillStyle = 'rgba(54, 52, 44, 0.9)';
      ctx.fillRect(x - 5, y - 19, 10, 4);
      ctx.fillStyle = 'rgba(126, 120, 104, 0.8)';
      ctx.fillRect(x - 4, y - 18, 8, 2);
      ctx.restore();
    },

    drawResearch: function (ctx) {
      ctx.save();

      ctx.fillStyle = 'rgba(18, 16, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(1016, 358, 92, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // massive leaning slab
      var wall = ctx.createLinearGradient(936, 0, 1094, 0);
      wall.addColorStop(0, '#2e2b20');
      wall.addColorStop(0.45, '#454031');
      wall.addColorStop(1, '#33301f');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(934, 338);
      ctx.lineTo(944, 190);
      ctx.lineTo(1064, 170);
      ctx.lineTo(1092, 338);
      ctx.closePath();
      ctx.fill();

      // broken top with exposed rebar
      ctx.fillStyle = 'rgba(16, 15, 10, 0.85)';
      ctx.beginPath();
      ctx.moveTo(1040, 174);
      ctx.lineTo(1052, 190);
      ctx.lineTo(1070, 178);
      ctx.lineTo(1092, 200);
      ctx.lineTo(1092, 170);
      ctx.lineTo(1064, 170);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(16, 15, 10, 0.9)';
      ctx.lineWidth = 1.8;
      for (var rb = 0; rb < 6; rb++) {
        var rx = 954 + rb * 18;
        ctx.beginPath();
        ctx.moveTo(rx, 189 - rb * 2.8);
        ctx.lineTo(rx + (rb % 2 ? 5 : -4), 172 - rb * 2.8);
        ctx.lineTo(rx + (rb % 3 === 0 ? 2 : -2), 160 - rb * 2.8);
        ctx.stroke();
      }

      // form-tie holes and ribs
      ctx.fillStyle = 'rgba(14, 13, 9, 0.55)';
      for (var row = 0; row < 5; row++) {
        for (var col = 0; col < 5; col++) {
          var hx = 958 + col * 24 + row * 2;
          var hy = 212 + row * 24 - col * 2;
          ctx.beginPath();
          ctx.arc(hx, hy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(22, 20, 13, 0.5)';
      for (var vx = 974; vx < 1070; vx += 28) {
        ctx.beginPath();
        ctx.moveTo(vx, 198);
        ctx.lineTo(vx + (vx - 1000) * 0.05, 336);
        ctx.lineTo(vx + 6, 336);
        ctx.lineTo(vx + 6, 198);
        ctx.closePath();
        ctx.fill();
      }

      // rust streaks
      ctx.strokeStyle = 'rgba(130, 76, 36, 0.42)';
      ctx.lineWidth = 2;
      for (var rs = 0; rs < 4; rs++) {
        var rxx = 970 + rs * 30;
        ctx.beginPath();
        ctx.moveTo(rxx, 196);
        ctx.lineTo(rxx + 2, 240 + (rs % 2) * 30);
        ctx.stroke();
      }

      // narrow slit windows, dark and shuttered
      ctx.fillStyle = 'rgba(10, 10, 8, 0.9)';
      for (var wx = 976; wx < 1050; wx += 26) {
        ctx.fillRect(wx, 264, 9, 46);
        ctx.fillStyle = 'rgba(96, 88, 62, 0.6)';
        ctx.fillRect(wx - 2, 284, 13, 2);
        ctx.fillRect(wx - 2, 300, 13, 2);
        ctx.fillStyle = 'rgba(10, 10, 8, 0.9)';
      }

      // heavy door and step
      ctx.fillStyle = 'rgba(12, 11, 8, 0.94)';
      ctx.fillRect(1006, 300, 28, 38);
      ctx.fillStyle = 'rgba(120, 70, 36, 0.5)';
      ctx.fillRect(1006, 300, 28, 3);
      ctx.fillStyle = 'rgba(150, 136, 96, 0.5)';
      ctx.fillRect(1028, 318, 3, 3);
      ctx.fillStyle = 'rgba(30, 27, 18, 0.8)';
      ctx.fillRect(998, 338, 44, 6);
      ctx.fillStyle = 'rgba(160, 142, 98, 0.35)';
      ctx.fillRect(1008, 344, 26, 3);

      // stencilled NO NAME board, slightly hanging crooked
      ctx.save();
      ctx.translate(1016, 150);
      ctx.rotate(-0.035);
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.lineTo(-24, -4);
      ctx.moveTo(28, -14);
      ctx.lineTo(26, -4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(20, 18, 12, 0.88)';
      ctx.fillRect(-46, -4, 92, 17);
      ctx.fillStyle = 'rgba(206, 188, 134, 0.72)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'NO NAME', 0, 8, 2.4, 'center');
      ctx.restore();

      // rubble and a bent pipe
      ctx.fillStyle = '#4a422c';
      ctx.strokeStyle = 'rgba(16, 15, 10, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(1100, 342);
      ctx.lineTo(1112, 338);
      ctx.lineTo(1116, 345);
      ctx.lineTo(1104, 348);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    },

    drawSchool: function (ctx) {
      ctx.save();

      ctx.fillStyle = 'rgba(16, 14, 9, 0.45)';
      ctx.beginPath();
      ctx.ellipse(1340, 358, 142, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // long windowless slab, sagging in the middle
      var wall = ctx.createLinearGradient(0, 180, 0, 338);
      wall.addColorStop(0, '#3a3629');
      wall.addColorStop(0.5, '#2e2b21');
      wall.addColorStop(1, '#242018');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(1212, 338);
      ctx.lineTo(1220, 196);
      ctx.quadraticCurveTo(1340, 184, 1464, 192);
      ctx.lineTo(1470, 338);
      ctx.closePath();
      ctx.fill();

      // jagged collapsed corner on the right
      ctx.fillStyle = 'rgba(14, 13, 9, 0.9)';
      ctx.beginPath();
      ctx.moveTo(1470, 192);
      ctx.lineTo(1444, 200);
      ctx.lineTo(1458, 214);
      ctx.lineTo(1442, 232);
      ctx.lineTo(1470, 226);
      ctx.closePath();
      ctx.fill();

      // exposed rebar and girders along the roof
      ctx.strokeStyle = 'rgba(14, 13, 9, 0.92)';
      ctx.lineWidth = 1.7;
      for (var rb = 0; rb < 12; rb++) {
        var rx = 1228 + rb * 18;
        var ry = 194 - Math.sin((rb / 11) * Math.PI) * 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + (rb % 2 ? 4 : -3), ry - 16);
        ctx.lineTo(rx + (rb % 3 === 0 ? -3 : 2), ry - 25);
        ctx.stroke();
      }

      // concrete panel joints, patched and stained
      ctx.strokeStyle = 'rgba(12, 11, 8, 0.5)';
      ctx.lineWidth = 1;
      for (var vx = 1252; vx < 1450; vx += 28) {
        ctx.beginPath();
        ctx.moveTo(vx + 0.5, 204);
        ctx.lineTo(vx + 0.5, 336);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(1214, 262);
      ctx.lineTo(1468, 256);
      ctx.stroke();

      // dark rust and water stains bleeding down
      ctx.fillStyle = 'rgba(118, 68, 34, 0.34)';
      ctx.beginPath();
      ctx.moveTo(1300, 200);
      ctx.lineTo(1322, 200);
      ctx.lineTo(1314, 258);
      ctx.lineTo(1306, 240);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1382, 198);
      ctx.lineTo(1404, 198);
      ctx.lineTo(1398, 288);
      ctx.lineTo(1388, 250);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(84, 74, 48, 0.4)';
      ctx.fillRect(1342, 264, 38, 30);
      ctx.fillStyle = 'rgba(120, 70, 36, 0.4)';
      ctx.fillRect(1430, 270, 24, 44);

      // a row of blind bricked-up niches
      ctx.fillStyle = 'rgba(14, 13, 9, 0.55)';
      for (var nx = 1244; nx < 1430; nx += 30) {
        ctx.fillRect(nx, 268, 15, 5);
      }

      // iron door, recessed, with a bar across it
      ctx.fillStyle = 'rgba(9, 9, 7, 0.95)';
      ctx.fillRect(1240, 278, 44, 60);
      ctx.fillStyle = 'rgba(24, 22, 16, 0.95)';
      ctx.fillRect(1240, 278, 44, 5);
      ctx.strokeStyle = 'rgba(110, 64, 34, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1238, 302);
      ctx.lineTo(1286, 300);
      ctx.moveTo(1238, 320);
      ctx.lineTo(1286, 318);
      ctx.stroke();
      ctx.fillStyle = 'rgba(150, 134, 96, 0.6)';
      ctx.fillRect(1278, 310, 3, 3);

      // the girl at the door
      this.drawGirl(ctx, 1298, 356);

      // a crooked lamp post with a dead bell
      ctx.strokeStyle = 'rgba(16, 15, 10, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1334, 338);
      ctx.lineTo(1340, 250);
      ctx.lineTo(1362, 244);
      ctx.stroke();
      ctx.fillStyle = 'rgba(18, 16, 11, 0.9)';
      ctx.beginPath();
      ctx.moveTo(1352, 244);
      ctx.quadraticCurveTo(1358, 232, 1364, 244);
      ctx.lineTo(1368, 256);
      ctx.lineTo(1348, 256);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(150, 132, 88, 0.5)';
      ctx.beginPath();
      ctx.arc(1358, 257, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // barbed wire across the roofline
      ctx.strokeStyle = 'rgba(18, 16, 11, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(1218, 186);
      ctx.quadraticCurveTo(1280, 176, 1340, 182);
      ctx.quadraticCurveTo(1400, 188, 1456, 182);
      ctx.stroke();
      for (var bw = 0; bw < 14; bw++) {
        var bx = 1228 + bw * 17;
        var byy = 182 - Math.sin((bw / 14) * Math.PI) * 5;
        ctx.beginPath();
        ctx.moveTo(bx - 3, byy - 3);
        ctx.lineTo(bx + 3, byy + 3);
        ctx.moveTo(bx + 3, byy - 3);
        ctx.lineTo(bx - 3, byy + 3);
        ctx.stroke();
      }

      // school board, rusted and bolted
      ctx.save();
      ctx.translate(1360, 162);
      ctx.fillStyle = 'rgba(18, 16, 11, 0.9)';
      ctx.fillRect(-48, -11, 96, 17);
      ctx.fillStyle = 'rgba(204, 186, 132, 0.66)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SCHOOL', 0, 1, 2.4, 'center');
      ctx.restore();

      // debris
      ctx.fillStyle = '#4a422c';
      ctx.strokeStyle = 'rgba(14, 13, 9, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(1434, 344);
      ctx.lineTo(1446, 340);
      ctx.lineTo(1452, 347);
      ctx.lineTo(1438, 350);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    },

    drawGirl: function (ctx, x, y) {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 12, 8, 0.45)';
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 1, 12, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // the length of pipe she leans on
      ctx.strokeStyle = 'rgba(158, 142, 100, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + 13, y - 30);
      ctx.lineTo(x + 16, y + 1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(96, 84, 56, 0.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x + 14.2, y - 30);
      ctx.lineTo(x + 17.2, y + 1);
      ctx.stroke();
      ctx.fillStyle = 'rgba(118, 104, 72, 0.9)';
      ctx.fillRect(x + 11.5, y - 32, 5, 2);

      // dress
      ctx.fillStyle = 'rgba(26, 23, 16, 0.82)';
      T.draw.roundRect(ctx, x - 9, y - 34, 18, 34, 4);
      ctx.fill();

      // the empty sleeve, pinned at the shoulder
      ctx.fillStyle = 'rgba(32, 28, 19, 0.9)';
      ctx.beginPath();
      ctx.moveTo(x + 7, y - 32);
      ctx.lineTo(x + 12, y - 26);
      ctx.lineTo(x + 8.5, y - 18);
      ctx.lineTo(x + 5.5, y - 23);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(176, 158, 118, 0.8)';
      ctx.beginPath();
      ctx.arc(x + 8, y - 24, 1.4, 0, Math.PI * 2);
      ctx.fill();

      // the other arm, holding the pipe
      ctx.strokeStyle = 'rgba(178, 160, 120, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 29);
      ctx.lineTo(x - 8, y - 18);
      ctx.lineTo(x + 11, y - 24);
      ctx.stroke();

      // head and hair
      ctx.fillStyle = 'rgba(196, 176, 134, 0.92)';
      ctx.beginPath();
      ctx.arc(x, y - 40, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(42, 36, 24, 0.96)';
      ctx.beginPath();
      ctx.arc(x, y - 42, 6.4, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 6.6, y - 42, 2.6, 8);
      ctx.fillStyle = 'rgba(30, 26, 16, 0.9)';
      ctx.beginPath();
      ctx.arc(x + 2, y - 39.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawCart: function (ctx) {
      var x = this.cartMoved ? 700 : 638;
      ctx.save();

      ctx.fillStyle = 'rgba(30, 27, 18, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x + 20, 422, 54, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(54, 46, 28, 0.95)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 30, 372, 82, 40);
      ctx.beginPath();
      ctx.moveTo(x - 20, 412);
      ctx.lineTo(x - 20, 426);
      ctx.moveTo(x + 38, 412);
      ctx.lineTo(x + 38, 426);
      ctx.stroke();

      ctx.fillStyle = 'rgba(58, 50, 32, 0.9)';
      ctx.fillRect(x - 28, 384, 78, 4);

      ctx.fillStyle = 'rgba(74, 66, 44, 0.95)';
      T.draw.roundRect(ctx, x + 54, 354, 18, 46, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(188, 170, 128, 0.8)';
      ctx.beginPath();
      ctx.arc(x + 62, 346, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(54, 50, 40, 0.95)';
      ctx.fillRect(x + 56, 360, 14, 5);
      ctx.fillStyle = 'rgba(122, 116, 98, 0.9)';
      ctx.fillRect(x + 58, 361, 10, 3);

      ctx.strokeStyle = 'rgba(96, 86, 58, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 40, 370);
      ctx.lineTo(x + 52, 390);
      ctx.stroke();

      ctx.fillStyle = 'rgba(150, 138, 104, 0.8)';
      ctx.beginPath();
      ctx.arc(x + 40, 370, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawPrompts: function (ctx) {
      if (!this.near || T.ui.open) return;
      var alpha = 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(this.t * 3));
      ctx.save();
      ctx.globalAlpha = alpha;
      T.draw.keycap(ctx, this.near.x, this.near.promptY, 'E', 'dark');
      ctx.restore();
    },

    drawChant: function (ctx) {
      var d = this.player.x;
      if (d < 850) return;
      var a = Math.min(0.3, (d - 850) / 300 * 0.3);
      ctx.save();
      ctx.globalAlpha = a * (0.65 + 0.35 * Math.sin(this.t * 2.1));
      ctx.fillStyle = '#d8ca9c';
      ctx.font = 'italic 16px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(T.data.silos.chant, 480, 120);
      ctx.restore();
    },

    drawCaption: function (ctx) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.35) alpha = this.captionAge / 0.35;
      if (this.captionAge > 3.2) alpha = Math.max(0, (4.2 - this.captionAge) / 1);

      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = '#e1d5ae';
      ctx.font = 'italic 14px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, 480, 72);
      ctx.restore();
    },

    drawHud: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(232, 216, 168, 0.7)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SILOS  ·  EAST OF THE WALL', 30, 32, 2.2, 'left');
      ctx.fillStyle = 'rgba(232, 216, 168, 0.24)';
      ctx.fillRect(30, 44, 164, 1);
      ctx.restore();

      T.hud.drawWall(ctx, true);
    }
  });
})();
