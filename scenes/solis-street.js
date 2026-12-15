(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;
  var scene = T.scenes.solis;

  scene.setupStreet = function () {
    this.player = new T.Player(110, 432);
    this.bounds = { left: 36, top: 344, right: 918, bottom: 504 };
    this.solids = [
      { x: 730, y: 236, w: 200, h: 96 }
    ];
    this.interactables = [
      { x: 300, y: 334, radius: 68, promptY: 300, kind: 'sign' },
      { x: 820, y: 360, radius: 80, promptY: 334, kind: 'tram' }
    ];
    this.wardenGreeted = false;
    this.boarding = false;
    this.chimeTimer = 9;
    this.rain = T.atmos.streaks(45, W, H);
    this.near = null;
  };

  scene.updateStreet = function (dt) {
    if (this.boarding) {
      if (!T.ui.open) {
        this.boarding = false;
        T.go('solis', { stage: 'tram' });
      }
      return;
    }

    if (!T.ui.open) {
      this.player.update(dt, this.solids, this.bounds);
    }

    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = 15;
      T.hud.chime(Math.random() * 1.4 - 0.7);
    }

    if (!this.wardenGreeted && !T.ui.open) {
      var wd = Math.hypot(this.player.x - 520, this.player.y - 372);
      if (wd < 145) {
        this.wardenGreeted = true;
        T.audio.bell(1046.5, { dur: 1.4, gain: 0.028, pan: 0.2 });
        T.ui.show(T.data.solis.street.warden);
      }
    }

    this.near = this.findNear();
    if (this.near && !T.ui.open && T.input.consume('KeyE')) {
      if (this.near.kind === 'sign') {
        T.ui.show(T.data.solis.street.sign);
      } else if (this.near.kind === 'tram') {
        if (!this.wardenGreeted) {
          T.ui.show(T.data.solis.street.wardenAgain);
        } else {
          this.boarding = true;
          T.ui.show(T.data.solis.street.tram);
          T.audio.bell(659.25, { dur: 0.9, gain: 0.03, pan: 0.4 });
        }
      }
    }
  };

  scene.drawStreet = function (ctx) {
    var sky = ctx.createLinearGradient(0, 0, 0, 236);
    sky.addColorStop(0, '#f7f4ec');
    sky.addColorStop(1, '#ece6d9');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 236);

    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(0, 236, W, H - 236);

    this.drawStreetCity(ctx);
    this.drawPlatform(ctx);
    this.drawStreetSign(ctx);
    this.drawWarden(ctx);
    this.drawParkedTram(ctx);
    this.player.draw(ctx);

    this.drawRain(ctx, 'rgba(198, 170, 106, 0.45)');
    this.drawPrompts(ctx, true);
    this.drawCaption(ctx, false);
    this.drawStreetHud(ctx);
    T.draw.vignette(ctx, 0.45);
  };

  scene.drawStreetCity = function (ctx) {
    ctx.save();

    var towers = [
      { x: 30, y: 62, w: 170, h: 174, roof: 'dome', cols: 7 },
      { x: 214, y: 34, w: 130, h: 202, roof: 'spire', cols: 5 },
      { x: 360, y: 84, w: 150, h: 152, roof: 'flat', cols: 6 },
      { x: 526, y: 48, w: 96, h: 188, roof: 'spire', cols: 4 },
      { x: 636, y: 88, w: 66, h: 148, roof: 'flat', cols: 3 }
    ];

    for (var i = 0; i < towers.length; i++) {
      var t = towers[i];
      var cx = t.x + t.w / 2;

      // body
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(t.x, t.y, t.w, t.h);

      // cornice band
      ctx.fillStyle = 'rgba(222, 214, 198, 0.7)';
      ctx.fillRect(t.x - 4, t.y - 4, t.w + 8, 5);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.3)';
      ctx.fillRect(t.x, t.y + 1, t.w, 1);

      ctx.strokeStyle = 'rgba(196, 187, 168, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(t.x + 0.5, t.y + 0.5, t.w - 1, t.h - 1);

      // roof
      if (t.roof === 'dome') {
        var dome = ctx.createLinearGradient(t.x, 0, t.x + t.w, 0);
        dome.addColorStop(0, '#e6e0d2');
        dome.addColorStop(0.45, '#fbf8f2');
        dome.addColorStop(1, '#cfc6b4');
        ctx.fillStyle = dome;
        ctx.beginPath();
        ctx.ellipse(cx, t.y - 4, t.w * 0.42, 34, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(168, 152, 122, 0.4)';
        ctx.beginPath();
        ctx.ellipse(cx, t.y - 4, t.w * 0.42, 34, 0, Math.PI, Math.PI * 2);
        ctx.moveTo(cx - t.w * 0.28, t.y - 24);
        ctx.quadraticCurveTo(cx, t.y - 44, cx + t.w * 0.28, t.y - 24);
        ctx.stroke();
        ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
        ctx.fillRect(cx - 0.75, t.y - 56, 1.5, 20);
        ctx.beginPath();
        ctx.arc(cx, t.y - 58, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (t.roof === 'spire') {
        var spire = ctx.createLinearGradient(t.x, 0, t.x + t.w, 0);
        spire.addColorStop(0, '#ddd6c6');
        spire.addColorStop(0.5, '#fdfbf6');
        spire.addColorStop(1, '#c9c0ae');
        ctx.fillStyle = spire;
        ctx.beginPath();
        ctx.moveTo(t.x - 2, t.y - 4);
        ctx.lineTo(cx, t.y - 70);
        ctx.lineTo(t.x + t.w + 2, t.y - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(168, 152, 122, 0.35)';
        ctx.beginPath();
        ctx.moveTo(t.x + t.w * 0.28, t.y - 4);
        ctx.lineTo(cx, t.y - 70);
        ctx.lineTo(t.x + t.w * 0.72, t.y - 4);
        ctx.stroke();
        ctx.fillStyle = 'rgba(201, 164, 88, 0.65)';
        ctx.fillRect(cx - 0.75, t.y - 84, 1.5, 14);
        ctx.beginPath();
        ctx.arc(cx, t.y - 84, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // balustrade on the flat roof
        ctx.fillStyle = 'rgba(236, 230, 218, 0.9)';
        ctx.fillRect(t.x + 6, t.y - 14, t.w - 12, 2);
        for (var bx = t.x + 10; bx < t.x + t.w - 8; bx += 9) {
          ctx.fillRect(bx, t.y - 12, 2, 9);
        }
        ctx.fillRect(t.x + 4, t.y - 4, t.w - 8, 2);
      }

      // clean gold spine
      ctx.fillStyle = 'rgba(201, 164, 88, 0.55)';
      ctx.fillRect(cx - 0.75, t.y + 16, 1.5, t.h - 24);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.3)';
      ctx.beginPath();
      ctx.arc(cx, t.y + 12, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // window grid
      var gap = t.w / (t.cols + 1);
      ctx.fillStyle = 'rgba(196, 214, 220, 0.34)';
      for (var c = 0; c < t.cols; c++) {
        var wx = t.x + gap * (c + 1) - 5;
        if (Math.abs(wx + 5 - cx) < 6) continue;
        for (var wy = t.y + 24; wy < t.y + t.h - 44; wy += 24) {
          ctx.fillRect(wx, wy, 10, 14);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.fillRect(wx, wy, 10, 2);
          ctx.fillStyle = 'rgba(196, 214, 220, 0.34)';
        }
      }

      // floor bands
      ctx.strokeStyle = 'rgba(206, 198, 182, 0.34)';
      ctx.lineWidth = 1;
      for (var fy = t.y + 46; fy < t.y + t.h - 40; fy += 24) {
        ctx.beginPath();
        ctx.moveTo(t.x + 6, fy + 0.5);
        ctx.lineTo(t.x + t.w - 6, fy + 0.5);
        ctx.stroke();
      }

      // arched arcade base
      var arches = Math.max(2, Math.floor(t.w / 34));
      var aw = t.w / arches;
      ctx.fillStyle = 'rgba(110, 102, 86, 0.34)';
      for (var a = 0; a < arches; a++) {
        var ax = t.x + a * aw + aw * 0.22;
        var awid = aw * 0.56;
        ctx.beginPath();
        ctx.moveTo(ax, t.y + t.h);
        ctx.lineTo(ax, t.y + t.h - 20);
        ctx.quadraticCurveTo(ax + awid / 2, t.y + t.h - 36, ax + awid, t.y + t.h - 20);
        ctx.lineTo(ax + awid, t.y + t.h);
        ctx.closePath();
        ctx.fill();
      }

      // plinth
      ctx.fillStyle = 'rgba(222, 214, 198, 0.8)';
      ctx.fillRect(t.x - 5, t.y + t.h - 5, t.w + 10, 6);
    }

    // clock tower between the library and the research hall
    ctx.fillStyle = 'rgba(252, 250, 244, 0.92)';
    ctx.fillRect(344, 96, 24, 140);
    ctx.fillStyle = 'rgba(214, 206, 190, 0.8)';
    ctx.fillRect(341, 92, 30, 4);
    ctx.beginPath();
    ctx.moveTo(342, 92);
    ctx.lineTo(356, 58);
    ctx.lineTo(370, 92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(201, 164, 88, 0.7)';
    ctx.fillRect(355, 44, 2, 14);
    ctx.beginPath();
    ctx.arc(356, 142, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbf8f0';
    ctx.beginPath();
    ctx.arc(356, 142, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f7a4c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(356, 142);
    ctx.lineTo(356, 136.5);
    ctx.moveTo(356, 142);
    ctx.lineTo(360, 144);
    ctx.stroke();
    ctx.fillStyle = 'rgba(110, 102, 86, 0.34)';
    ctx.fillRect(352, 206, 8, 30);

    ctx.fillStyle = 'rgba(201, 164, 88, 0.22)';
    ctx.fillRect(0, 228, W, 1);

    ctx.fillStyle = 'rgba(114, 102, 80, 0.55)';
    ctx.font = '7px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'PEACH MARKET', 48, 86, 1.8, 'left');
    T.draw.spaced(ctx, 'LIBRARY', 248, 24, 1.8, 'left');
    T.draw.spaced(ctx, 'RESEARCH', 556, 38, 1.8, 'left');

    // distant clean towers and birds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(700, 128, 34, 110);
    ctx.fillRect(742, 106, 26, 132);
    ctx.beginPath();
    ctx.moveTo(718, 128);
    ctx.lineTo(735, 104);
    ctx.lineTo(752, 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(780, 142, 40, 96);
    ctx.fillStyle = 'rgba(201, 164, 88, 0.28)';
    ctx.fillRect(717, 132, 1, 100);
    ctx.fillRect(742, 124, 1, 110);
    ctx.fillRect(800, 150, 1, 84);

    ctx.strokeStyle = 'rgba(120, 112, 96, 0.4)';
    ctx.lineWidth = 1;
    var birds = [[262, 78], [284, 64], [300, 82]];
    for (var bi = 0; bi < birds.length; bi++) {
      var bxp = birds[bi][0];
      var byp = birds[bi][1];
      ctx.beginPath();
      ctx.moveTo(bxp - 5, byp - 2);
      ctx.quadraticCurveTo(bxp - 2, byp - 5, bxp, byp);
      ctx.quadraticCurveTo(bxp + 2, byp - 5, bxp + 5, byp - 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  scene.drawPlatform = function (ctx) {
    ctx.save();

    ctx.fillStyle = '#ddd5c4';
    ctx.fillRect(0, 330, W, 8);

    ctx.fillStyle = '#f4efe5';
    ctx.fillRect(0, 338, W, H - 338);

    ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
    ctx.fillRect(0, 338, W, 1.5);

    ctx.strokeStyle = 'rgba(126, 112, 86, 0.09)';
    ctx.lineWidth = 1;
    for (var x = 20; x < W; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 340);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (var y = 380; y < H; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(60, 48, 28, 0.08)';
    ctx.fillRect(720, 328, 210, 8);

    // clean inlaid border along the platform edge
    ctx.strokeStyle = 'rgba(201, 164, 88, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 343.5);
    ctx.lineTo(W, 343.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160, 144, 112, 0.22)';
    ctx.lineWidth = 1;
    for (var dx = 24; dx < W; dx += 92) {
      ctx.beginPath();
      ctx.moveTo(dx, 352);
      ctx.lineTo(dx + 12, 358);
      ctx.lineTo(dx, 364);
      ctx.lineTo(dx - 12, 358);
      ctx.closePath();
      ctx.stroke();
    }

    // lamp posts
    var lampXs = [78, 470, 700];
    for (var li = 0; li < lampXs.length; li++) {
      var lx = lampXs[li];
      ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
      ctx.beginPath();
      ctx.ellipse(lx, 342, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bdb3a0';
      ctx.fillRect(lx - 2, 198, 4, 144);
      ctx.fillRect(lx - 7, 336, 14, 6);
      ctx.strokeStyle = '#bdb3a0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lx, 200);
      ctx.quadraticCurveTo(lx, 184, lx + 14, 186);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 246, 220, 0.9)';
      ctx.beginPath();
      ctx.arc(lx + 16, 194, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 136, 86, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
      var glow = ctx.createRadialGradient(lx + 16, 194, 2, lx + 16, 194, 34);
      glow.addColorStop(0, 'rgba(255, 232, 178, 0.26)');
      glow.addColorStop(1, 'rgba(255, 232, 178, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx + 16, 194, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // stone planters with clipped trees
    var planters = [140, 620, 668];
    for (var pi = 0; pi < planters.length; pi++) {
      var px = planters[pi];
      ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
      ctx.beginPath();
      ctx.ellipse(px, 344, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8d0c0';
      T.draw.roundRect(ctx, px - 16, 326, 32, 18, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
      ctx.fillRect(px - 16, 332, 32, 1.5);
      ctx.strokeStyle = '#8f8168';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, 326);
      ctx.lineTo(px, 302);
      ctx.stroke();
      ctx.fillStyle = 'rgba(112, 138, 108, 0.6)';
      ctx.beginPath();
      ctx.arc(px, 288, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(150, 174, 140, 0.5)';
      ctx.beginPath();
      ctx.arc(px - 5, 283, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // a clean bench
    ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
    ctx.beginPath();
    ctx.ellipse(410, 348, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(196, 180, 150, 0.85)';
    T.draw.roundRect(ctx, 384, 330, 52, 5, 2);
    ctx.fill();
    T.draw.roundRect(ctx, 386, 318, 48, 4, 2);
    ctx.fill();
    T.draw.roundRect(ctx, 388, 308, 44, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#b9ad98';
    ctx.fillRect(388, 335, 4, 12);
    ctx.fillRect(428, 335, 4, 12);

    ctx.restore();
  };

  scene.drawStreetSign = function (ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
    ctx.beginPath();
    ctx.ellipse(300, 376, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#bdb3a0';
    ctx.fillRect(298, 314, 4, 62);

    ctx.fillStyle = '#fcfaf4';
    T.draw.roundRect(ctx, 250, 286, 100, 34, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 136, 86, 0.5)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(110, 92, 58, 0.8)';
    ctx.font = '8px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'LINE 9  →  WALL', 266, 303, 1.3, 'left');

    ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
    ctx.fillRect(258, 310, 84, 1);
    ctx.restore();
  };

  scene.drawWarden = function (ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(60, 48, 28, 0.16)';
    ctx.beginPath();
    ctx.ellipse(520, 380, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e9e4d8';
    T.draw.roundRect(ctx, 500, 328, 40, 44, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 134, 102, 0.6)';
    ctx.stroke();

    ctx.fillStyle = '#f4f1e8';
    ctx.fillRect(504, 332, 32, 8);

    ctx.fillStyle = '#b08d43';
    ctx.fillRect(516, 340, 8, 28);

    ctx.fillStyle = '#d9c3a7';
    ctx.beginPath();
    ctx.arc(520, 320, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c9a44c';
    ctx.beginPath();
    ctx.arc(520, 318, 10, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(510, 312, 20, 4);

    ctx.fillStyle = '#2f2b24';
    ctx.fillRect(512, 320, 16, 2);

    ctx.strokeStyle = '#e8e1d1';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(536, 340);
    ctx.lineTo(544, 322);
    ctx.lineTo(552, 308);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(150, 134, 102, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(539, 340);
    ctx.lineTo(547, 322);
    ctx.lineTo(555, 309);
    ctx.stroke();

    ctx.fillStyle = '#c9a44c';
    T.draw.roundRect(ctx, 546, 293, 13, 14, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 249, 230, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#e8e1d1';
    T.draw.roundRect(ctx, 543, 305, 11, 6, 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(90, 78, 54, 0.5)';
    ctx.font = '7px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARDEN', 520, 402);
    ctx.restore();
  };

  scene.drawParkedTram = function (ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(60, 48, 28, 0.13)';
    T.draw.roundRect(ctx, 736, 246, 196, 96, 14);
    ctx.fill();

    ctx.fillStyle = '#fbfaf6';
    T.draw.roundRect(ctx, 730, 236, 198, 96, 14);
    ctx.fill();
    ctx.strokeStyle = '#d7d0c2';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(201, 164, 88, 0.7)';
    ctx.fillRect(738, 282, 182, 2);

    ctx.fillStyle = 'rgba(210, 224, 226, 0.8)';
    var windows = [746, 786, 866, 902];
    for (var i = 0; i < windows.length; i++) {
      T.draw.roundRect(ctx, windows[i], 250, 26, 24, 3);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(38, 40, 42, 0.82)';
    T.draw.roundRect(ctx, 816, 248, 40, 74, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(201, 164, 88, 0.45)';
    ctx.fillRect(834, 248, 1.5, 74);

    ctx.fillStyle = '#f7f4ec';
    ctx.beginPath();
    ctx.arc(850, 322, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c7c38';
    ctx.font = '10px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('9', 850, 326);

    ctx.fillStyle = 'rgba(110, 92, 58, 0.65)';
    ctx.font = '7px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'LINE 9', 746, 306, 1.8, 'left');

    ctx.restore();
  };

  scene.drawStreetHud = function (ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(96, 86, 66, 0.72)';
    ctx.font = '9px Georgia, "Times New Roman", serif';
    T.draw.spaced(ctx, 'SOLIS  ·  LINE 9 PLATFORM', 30, 32, 2.4, 'left');

    ctx.fillStyle = 'rgba(120, 108, 84, 0.3)';
    ctx.fillRect(30, 44, 156, 1);
    ctx.restore();

    T.hud.draw(ctx);
    T.hud.drawWall(ctx, false);
  };
})();
