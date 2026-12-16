(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var scene = T.scenes.solis;

  scene.setupTram = function () {
    this.rideT = 0;
    this.rideCaption = '';
    this.lastSight = -1;
    this.arriving = false;
    this.sway = null;
    this.swayDone = false;
  };

  scene.updateTram = function (dt) {
    this.rideT += dt;

    if (!this.swayDone && !this.arriving && this.rideT > 4.6) this.startSway();
    if (this.sway) this.updateSway(dt);

    var times = [0.8, 3.4, 6.0, 8.6];
    var sights = T.data.solis.tram.sights;
    var index = -1;
    for (var i = 0; i < times.length; i++) {
      if (this.rideT >= times[i]) index = i;
    }
    if (index !== this.lastSight) {
      this.lastSight = index;
      if (index >= 0) this.rideCaption = sights[index];
    }

    if (this.rideT > 11.6 && !this.arriving) {
      this.arriving = true;
      this.sway = null;
      this.swayDone = true;
      this.rideCaption = T.data.solis.tram.arrival;
      T.audio.bell(523.25, { dur: 2.2, gain: 0.045, pan: 0 });
    }

    if (this.rideT > 14.6) {
      T.go('registry');
    }
  };

  scene.startSway = function () {
    this.sway = { t: 0, pos: 0.78, hold: 0 };
    this.rideCaption = 'The tram leans. You shift your weight.';
  };

  scene.updateSway = function (dt) {
    var s = this.sway;
    s.t += dt;

    var dir = 0;
    if (T.input.isDown('KeyA') || T.input.isDown('ArrowLeft')) dir -= 1;
    if (T.input.isDown('KeyD') || T.input.isDown('ArrowRight')) dir += 1;
    if (!dir && T.input.pointerDown) dir = T.input.clickX < T.W / 2 ? -1 : 1;

    s.pos += (dir * 1.35 + 0.18 + Math.sin(s.t * 1.5) * 0.82) * dt;
    s.pos = Math.max(-1, Math.min(1, s.pos));

    if (Math.abs(s.pos) < 0.28) {
      s.hold += dt;
    } else {
      s.hold = Math.max(0, s.hold - dt * 1.4);
    }

    if (s.hold > 1.1) {
      this.sway = null;
      this.swayDone = true;
      this.rideCaption = 'You keep your feet.';
      T.audio.tick(0.02);
    } else if (s.t > 4.2) {
      this.sway = null;
      this.swayDone = true;
      this.rideCaption = 'You catch the strap.';
    }
  };

  scene.drawTramRide = function (ctx) {
    ctx.fillStyle = '#17181b';
    ctx.fillRect(0, 0, W, T.H);

    var inner = ctx.createLinearGradient(0, 0, 0, T.H);
    inner.addColorStop(0, '#202126');
    inner.addColorStop(1, '#121316');
    ctx.fillStyle = inner;
    ctx.fillRect(0, 0, W, T.H);

    ctx.save();
    T.draw.roundRect(ctx, 92, 104, 776, 274, 26);
    ctx.clip();

    var sky = ctx.createLinearGradient(0, 104, 0, 378);
    sky.addColorStop(0, '#e9edee');
    sky.addColorStop(0.55, '#f4eee1');
    sky.addColorStop(1, '#e5dccb');
    ctx.fillStyle = sky;
    ctx.fillRect(92, 104, 776, 274);

    this.drawPassingCity(ctx, 92, 104, 776, 274);
    ctx.restore();

    ctx.strokeStyle = 'rgba(198, 181, 145, 0.55)';
    ctx.lineWidth = 3;
    T.draw.roundRect(ctx, 92, 104, 776, 274, 26);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 252, 244, 0.06)';
    ctx.beginPath();
    ctx.moveTo(150, 104);
    ctx.lineTo(330, 104);
    ctx.lineTo(560, 378);
    ctx.lineTo(380, 378);
    ctx.closePath();
    ctx.fill();

    this.drawTramInterior(ctx);
    if (this.sway) this.drawSway(ctx);
    this.drawTramCaption(ctx);
    T.hud.drawWall(ctx, true);
    T.draw.vignette(ctx, 0.7);
  };

  scene.drawSway = function (ctx) {
    var s = this.sway;
    var x = 350;
    var y = 390;
    var w = 260;
    var h = 64;
    var mid = x + w / 2;

    ctx.save();
    T.draw.roundRect(ctx, x, y, w, h, 3);
    ctx.fillStyle = 'rgba(8, 10, 13, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 164, 88, 0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(238, 230, 208, 0.68)';
    ctx.font = '7px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'BRACE', x + 16, y + 18, 2, 'left');

    ctx.fillStyle = 'rgba(232, 224, 202, 0.5)';
    ctx.font = '7px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'A / D  ·  HOLD CLICK', x + w - 16, y + 18, 1.4, 'right');

    // track
    ctx.strokeStyle = 'rgba(238, 230, 208, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 43);
    ctx.lineTo(x + w - 24, y + 43);
    ctx.stroke();

    // centre zone
    ctx.fillStyle = 'rgba(201, 164, 88, ' + (0.1 + Math.min(1, s.hold / 1.15) * 0.18) + ')';
    ctx.fillRect(mid - 24, y + 38, 48, 10);
    ctx.strokeStyle = 'rgba(201, 164, 88, 0.55)';
    ctx.strokeRect(mid - 24.5, y + 37.5, 49, 11);

    // marker
    var mx = mid + s.pos * 100;
    ctx.fillStyle = '#e2c47a';
    ctx.beginPath();
    ctx.arc(mx, y + 43, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 196, 122, 0.3)';
    ctx.beginPath();
    ctx.arc(mx, y + 43, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  };

  scene.drawPassingCity = function (ctx, x, y, w, h) {
    var scroll = (this.rideT * 62) % 1240;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    for (var copy = 0; copy < 2; copy++) {
      var ox = x - scroll + copy * 1240;

      var blocks = [
        [0, 118, 90, 150, 'dome', 4],
        [104, 84, 66, 184, 'spire', 3],
        [186, 136, 104, 132, 'flat', 4],
        [306, 106, 54, 162, 'spire', 2],
        [514, 94, 80, 174, 'dome', 3],
        [610, 128, 142, 140, 'dome', 3],
        [766, 108, 64, 160, 'spire', 3],
        [846, 144, 92, 124, 'flat', 4],
        [952, 88, 70, 180, 'dome', 3],
        [1036, 130, 110, 138, 'flat', 5],
        [1160, 110, 80, 158, 'spire', 3]
      ];

      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var bx = ox + b[0];
        var by = y + b[1];
        var bw = b[2];
        var bh = b[3];
        var bcx = bx + bw / 2;

        ctx.fillStyle = i % 2 === 0 ? '#fbfaf6' : 'rgba(255, 255, 255, 0.82)';
        ctx.fillRect(bx, by, bw, bh);

        // cornice
        ctx.fillStyle = 'rgba(224, 216, 200, 0.8)';
        ctx.fillRect(bx - 3, by - 3, bw + 6, 4);

        // roof
        if (b[4] === 'dome') {
          ctx.fillStyle = 'rgba(250, 247, 240, 0.95)';
          ctx.beginPath();
          ctx.ellipse(bcx, by - 3, bw * 0.4, 18, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(186, 174, 150, 0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(bcx, by - 3, bw * 0.4, 18, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
          ctx.fillRect(bcx - 0.5, by - 32, 1, 12);
          ctx.beginPath();
          ctx.arc(bcx, by - 33, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (b[4] === 'spire') {
          ctx.fillStyle = 'rgba(246, 242, 233, 0.95)';
          ctx.beginPath();
          ctx.moveTo(bx, by - 3);
          ctx.lineTo(bcx, by - 36);
          ctx.lineTo(bx + bw, by - 3);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
          ctx.fillRect(bcx - 0.5, by - 44, 1, 9);
        } else {
          ctx.fillStyle = 'rgba(238, 232, 220, 0.9)';
          ctx.fillRect(bx + 3, by - 9, bw - 6, 2);
          for (var px = bx + 6; px < bx + bw - 4; px += 7) {
            ctx.fillRect(px, by - 7, 1.5, 5);
          }
        }

        // gold spine and crown dot
        ctx.fillStyle = 'rgba(201, 164, 88, 0.45)';
        ctx.fillRect(bcx - 0.5, by + 10, 1, bh - 16);
        ctx.beginPath();
        ctx.arc(bcx, by + 7, 2, 0, Math.PI * 2);
        ctx.fill();

        // window grid
        var cols = b[5];
        var gap = bw / (cols + 1);
        ctx.fillStyle = 'rgba(198, 216, 222, 0.36)';
        for (var c = 0; c < cols; c++) {
          var wx = bx + gap * (c + 1) - 4;
          if (Math.abs(wx + 4 - bcx) < 5) continue;
          for (var wy = by + 18; wy < by + bh - 34; wy += 20) {
            ctx.fillRect(wx, wy, 8, 11);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
            ctx.fillRect(wx, wy, 8, 1.5);
            ctx.fillStyle = 'rgba(198, 216, 222, 0.36)';
          }
        }

        // arched base gallery
        var arches = Math.max(2, Math.floor(bw / 26));
        var aw = bw / arches;
        ctx.fillStyle = 'rgba(116, 106, 88, 0.32)';
        for (var a = 0; a < arches; a++) {
          var ax = bx + a * aw + aw * 0.24;
          var awid = aw * 0.52;
          ctx.beginPath();
          ctx.moveTo(ax, by + bh);
          ctx.lineTo(ax, by + bh - 14);
          ctx.quadraticCurveTo(ax + awid / 2, by + bh - 25, ax + awid, by + bh - 14);
          ctx.lineTo(ax + awid, by + bh);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.fillStyle = '#f8f5ed';
      ctx.fillRect(ox + 186, y + 78, 104, 58);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
      ctx.fillRect(ox + 186, y + 74, 104, 5);
      ctx.strokeStyle = 'rgba(150, 136, 108, 0.4)';
      ctx.lineWidth = 1;
      for (var lx = ox + 202; lx < ox + 280; lx += 18) {
        ctx.beginPath();
        ctx.moveTo(lx + 0.5, y + 86);
        ctx.lineTo(lx + 0.5, y + 128);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(201, 164, 88, 0.45)';
      ctx.beginPath();
      ctx.moveTo(ox + 372, y + 78);
      ctx.lineTo(ox + 410, y + 62);
      ctx.lineTo(ox + 448, y + 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(240, 222, 176, 0.7)';
      ctx.fillRect(ox + 382, y + 78, 56, 34);

      ctx.fillStyle = 'rgba(219, 235, 236, 0.85)';
      for (var s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.moveTo(ox + 610 + s * 36, y + 88);
        ctx.lineTo(ox + 630 + s * 36, y + 74);
        ctx.lineTo(ox + 650 + s * 36, y + 88);
        ctx.lineTo(ox + 630 + s * 36, y + 102);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(238, 244, 242, 0.88)';
      ctx.fillRect(ox + 846, y + 70, 92, 60);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(ox + 852, y + 78, 80, 44);

      ctx.fillStyle = 'rgba(126, 116, 96, 0.28)';
      ctx.fillRect(ox, y + 228, 1240, 2);
    }

    ctx.restore();
  };

  scene.drawTramInterior = function (ctx) {
    ctx.save();

    ctx.strokeStyle = 'rgba(170, 152, 116, 0.32)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 6; i++) {
      var sx = 138 + i * 128;
      ctx.beginPath();
      ctx.moveTo(sx, 102);
      ctx.lineTo(sx, 136);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, 142, 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#23252a';
    T.draw.roundRect(ctx, 16, 424, 928, 116, 18);
    ctx.fill();
    ctx.fillStyle = 'rgba(201, 164, 88, 0.18)';
    ctx.fillRect(54, 438, 852, 2);

    ctx.fillStyle = 'rgba(245, 239, 225, 0.5)';
    ctx.font = '8px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'LINE 9', 54, 466, 2.6, 'left');

    ctx.fillStyle = '#2c313a';
    T.draw.roundRect(ctx, 690, 462, 200, 52, 20);
    ctx.fill();

    ctx.fillStyle = '#d9c3a7';
    T.draw.roundRect(ctx, 856, 470, 48, 30, 14);
    ctx.fill();

    ctx.fillStyle = '#c9a44c';
    ctx.beginPath();
    ctx.arc(846, 488, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(201, 164, 88, 0.3)';
    ctx.beginPath();
    ctx.arc(846, 488, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  scene.drawTramCaption = function (ctx) {
    if (!this.rideCaption) return;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#e9e2d2';
    ctx.font = 'italic 18px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.rideCaption, W / 2, 464);
    ctx.restore();
  };
})();
