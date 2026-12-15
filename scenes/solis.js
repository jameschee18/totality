(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  T.register('solis', {
    enter: function (params) {
      this.stage = (params && params.stage) || 'apartment';
      this.t = 0;
      this.near = null;
      this.caption = null;
      this.captionAge = 0;
      this.chimeTimer = 14;
      this.rain = T.atmos.streaks(60, W, H);

      if (this.stage === 'apartment') this.setupApartment();
      else if (this.stage === 'street') this.setupStreet();
      else if (this.stage === 'tram') this.setupTram();
    },

    update: function (dt) {
      this.t += dt;
      T.hud.update(dt);
      if (this.stage === 'apartment' || this.stage === 'street') {
        T.hud.setWall(4112);
      } else if (this.stage === 'tram') {
        var ride = Math.max(0, Math.min(1, this.rideT / 11.6));
        T.hud.setWall(4112 - ride * (4112 - 3580));
      }
      T.atmos.update(this.rain, dt, W, H);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 3.6) this.caption = null;
      }

      if (this.stage === 'apartment') this.updateApartment(dt);
      else if (this.stage === 'street') this.updateStreet(dt);
      else if (this.stage === 'tram') this.updateTram(dt);
    },

    draw: function (ctx) {
      if (this.stage === 'apartment') this.drawApartment(ctx);
      else if (this.stage === 'street') this.drawStreet(ctx);
      else if (this.stage === 'tram') this.drawTramRide(ctx);
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    drawCaption: function (ctx, light) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.35) alpha = this.captionAge / 0.35;
      if (this.captionAge > 2.9) alpha = Math.max(0, (3.6 - this.captionAge) / 0.7);

      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = light ? 'rgba(238, 231, 214, 0.9)' : 'rgba(94, 84, 64, 0.9)';
      ctx.font = 'italic 14px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, W / 2, 62);
      ctx.restore();
    },

    findNear: function () {
      if (!this.player || T.ui.open) return null;
      var best = Infinity;
      var found = null;
      for (var i = 0; i < this.interactables.length; i++) {
        var item = this.interactables[i];
        if (item.disabled) continue;
        var d = Math.hypot(this.player.x - item.x, this.player.y - item.y);
        if (d < item.radius && d < best) {
          best = d;
          found = item;
        }
      }
      return found;
    },

    drawPrompts: function (ctx, light) {
      if (!this.near || T.ui.open) return;
      var alpha = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(this.t * 3.2));
      ctx.save();
      ctx.globalAlpha = alpha;
      T.draw.keycap(ctx, this.near.x, this.near.promptY, 'E', light ? 'light' : 'dark');
      ctx.restore();
    },

    drawRain: function (ctx, color) {
      T.atmos.drawStreaks(ctx, this.rain, color);
    },

    // ----- APARTMENT -----

    setupApartment: function () {
      this.clock = 368;
      this.confirmed = false;
      this.introDone = false;
      this.lying = true;
      this.playerVisible = false;
      this.player = new T.Player(310, 440);
      this.bounds = { left: 44, top: 232, right: 916, bottom: 504 };
      this.solids = [
        { x: 96, y: 272, w: 236, h: 112 },
        { x: 366, y: 318, w: 64, h: 52 }
      ];
      this.interactables = [
        { x: 420, y: 250, radius: 62, promptY: 222, kind: 'clock' },
        { x: 735, y: 252, radius: 72, promptY: 224, kind: 'window' },
        { x: 556, y: 250, radius: 58, promptY: 222, kind: 'mirror' },
        { x: 398, y: 372, radius: 58, promptY: 300, kind: 'coffee' },
        { x: 858, y: 380, radius: 60, promptY: 356, kind: 'door' }
      ];
      this.near = null;
      T.ui.show(T.data.solis.apartment.intro);
    },

    updateApartment: function (dt) {
      if (!this.introDone) {
        if (!T.ui.open) this.introDone = true;
        return;
      }

      if (this.lying) {
        this.clock = Math.min(370, this.clock + dt * 0.5);
        if (this.clock >= 370) {
          this.lying = false;
          this.confirmed = true;
          this.playerVisible = true;
          this.player.x = 310;
          this.player.y = 440;
          T.hud.confirm();
          this.showCaption('6:10  ·  CONFIRMED');
          this.chimeTimer = 18;
        }
        return;
      }

      if (!T.ui.open) {
        this.player.update(dt, this.solids, this.bounds);
      }

      this.chimeTimer -= dt;
      if (this.chimeTimer <= 0) {
        this.chimeTimer = 18;
        T.hud.chime(Math.random() * 1.4 - 0.7);
      }

      this.near = this.findNear();
      if (this.near && T.input.consume('KeyE')) {
        this.useApartment(this.near.kind);
      }
    },

    useApartment: function (kind) {
      var d = T.data.solis.apartment;
      if (kind === 'clock') {
        T.ui.show(this.confirmed ? d.clockAfter : d.clockBefore);
      } else if (kind === 'window') {
        T.ui.show(d.window);
      } else if (kind === 'mirror') {
        T.ui.show(d.mirror);
      } else if (kind === 'coffee') {
        T.ui.show(d.coffee);
        T.audio.tick(0.025);
      } else if (kind === 'door') {
        if (!this.confirmed) {
          T.ui.show(d.doorLocked);
        } else {
          T.go('solis', { stage: 'street' });
        }
      }
    },

    drawApartment: function (ctx) {
      var wall = ctx.createLinearGradient(0, 0, 0, 232);
      wall.addColorStop(0, '#f3eee3');
      wall.addColorStop(1, '#e9e2d4');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, W, 232);

      var floor = ctx.createLinearGradient(0, 224, 0, H);
      floor.addColorStop(0, '#e2d8c5');
      floor.addColorStop(1, '#d9ccb6');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 224, W, H - 224);

      ctx.fillStyle = 'rgba(120, 102, 72, 0.15)';
      ctx.fillRect(0, 222, W, 2);
      ctx.fillStyle = 'rgba(255, 252, 244, 0.65)';
      ctx.fillRect(0, 224, W, 1);

      ctx.strokeStyle = 'rgba(120, 104, 76, 0.08)';
      ctx.lineWidth = 1;
      for (var fy = 286; fy < H; fy += 34) {
        ctx.beginPath();
        ctx.moveTo(0, fy + 0.5);
        ctx.lineTo(W, fy + 0.5);
        ctx.stroke();
      }

      this.drawWallMolding(ctx);
      this.drawFramedPrint(ctx);
      this.drawWindowLight(ctx);
      this.drawWindow(ctx);
      this.drawClock(ctx);
      this.drawMirror(ctx);
      this.drawBed(ctx);
      this.drawNightstand(ctx);
      this.drawDoor(ctx);
      this.drawRug(ctx);

      if (this.playerVisible) this.player.draw(ctx);
      if (this.lying) this.drawLying(ctx);

      this.drawRain(ctx, 'rgba(198, 170, 106, 0.5)');
      this.drawPrompts(ctx, true);
      this.drawCaption(ctx, false);
      this.drawRoomHud(ctx);
      T.draw.vignette(ctx, 0.5);
    },

    drawWallMolding: function (ctx) {
      ctx.save();

      // cornice
      ctx.fillStyle = 'rgba(255, 252, 244, 0.55)';
      ctx.fillRect(0, 0, W, 9);
      ctx.fillStyle = 'rgba(160, 144, 112, 0.18)';
      ctx.fillRect(0, 9, W, 1);
      ctx.fillStyle = 'rgba(255, 252, 244, 0.32)';
      ctx.fillRect(0, 10, W, 1);

      // picture rail
      ctx.fillStyle = 'rgba(178, 158, 120, 0.26)';
      ctx.fillRect(0, 64, W, 1.5);
      ctx.fillStyle = 'rgba(255, 252, 244, 0.42)';
      ctx.fillRect(0, 65.5, W, 1);

      // wainscot panels
      ctx.strokeStyle = 'rgba(152, 136, 108, 0.13)';
      ctx.lineWidth = 1;
      for (var px = 20; px < W; px += 118) {
        T.draw.roundRect(ctx, px, 152, 104, 54, 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.35)';
      for (var px2 = 21; px2 < W; px2 += 118) {
        ctx.beginPath();
        ctx.moveTo(px2, 154);
        ctx.lineTo(px2 + 102, 154);
        ctx.stroke();
      }

      // baseboard
      ctx.fillStyle = 'rgba(250, 246, 236, 0.82)';
      ctx.fillRect(0, 208, W, 14);
      ctx.fillStyle = 'rgba(160, 142, 108, 0.22)';
      ctx.fillRect(0, 208, W, 1);
      ctx.fillRect(0, 221, W, 1);
      ctx.fillStyle = 'rgba(255, 252, 244, 0.5)';
      ctx.fillRect(0, 209, W, 1);

      ctx.restore();
    },

    drawFramedPrint: function (ctx) {
      ctx.save();

      // hook and wire
      ctx.strokeStyle = 'rgba(160, 142, 104, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(160, 92);
      ctx.lineTo(208, 68);
      ctx.lineTo(256, 92);
      ctx.stroke();
      ctx.fillStyle = 'rgba(178, 146, 84, 0.7)';
      ctx.beginPath();
      ctx.arc(208, 68, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // frame
      ctx.fillStyle = 'rgba(70, 58, 40, 0.12)';
      ctx.fillRect(160, 96, 104, 76);
      ctx.fillStyle = '#d9c9aa';
      T.draw.roundRect(ctx, 156, 92, 104, 76, 2);
      ctx.fill();
      ctx.fillStyle = '#fbf8f1';
      ctx.fillRect(163, 99, 90, 62);
      ctx.strokeStyle = 'rgba(160, 136, 86, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(156.5, 92.5, 103, 75);

      // the picture: the Wall, clean and exact
      var sky = ctx.createLinearGradient(0, 100, 0, 160);
      sky.addColorStop(0, '#e9eef0');
      sky.addColorStop(1, '#f4ead8');
      ctx.fillStyle = sky;
      ctx.fillRect(165, 101, 86, 58);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(170, 138, 14, 21);
      ctx.fillRect(188, 128, 12, 31);
      ctx.fillRect(224, 134, 16, 25);
      ctx.fillStyle = 'rgba(201, 164, 88, 0.6)';
      ctx.fillRect(188, 128, 1, 31);
      ctx.fillRect(224, 134, 1, 25);

      ctx.fillStyle = 'rgba(255, 226, 164, 0.8)';
      ctx.beginPath();
      ctx.arc(235, 116, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(247, 244, 236, 0.95)';
      ctx.fillRect(206, 96, 5, 68);
      ctx.strokeStyle = 'rgba(140, 132, 112, 0.35)';
      ctx.beginPath();
      ctx.moveTo(208.5, 100);
      ctx.lineTo(208.5, 160);
      ctx.stroke();

      ctx.fillStyle = 'rgba(150, 130, 92, 0.6)';
      ctx.font = '5px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE WALL', 208, 173, 1.4, 'center');

      ctx.restore();
    },

    drawWindowLight: function (ctx) {
      ctx.save();
      var g = ctx.createLinearGradient(620, 200, 780, 500);
      g.addColorStop(0, 'rgba(255, 244, 208, 0.35)');
      g.addColorStop(1, 'rgba(255, 244, 208, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(616, 206);
      ctx.lineTo(850, 206);
      ctx.lineTo(770, 510);
      ctx.lineTo(480, 510);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    drawWindow: function (ctx) {
      ctx.save();
      ctx.fillStyle = '#d8cfbf';
      ctx.fillRect(614, 56, 242, 140);

      ctx.fillStyle = '#eef2f2';
      ctx.fillRect(622, 64, 226, 124);

      var sky = ctx.createLinearGradient(0, 64, 0, 188);
      sky.addColorStop(0, '#e8eef0');
      sky.addColorStop(1, '#f4eada');
      ctx.fillStyle = sky;
      ctx.fillRect(622, 64, 226, 124);

      // low sun behind the clean towers
      ctx.fillStyle = 'rgba(246, 214, 150, 0.5)';
      ctx.beginPath();
      ctx.arc(676, 122, 20, 0, Math.PI * 2);
      ctx.fill();

      var towers = [
        { x: 636, y: 128, w: 30, h: 60, roof: 'dome' },
        { x: 674, y: 104, w: 24, h: 84, roof: 'spire' },
        { x: 706, y: 136, w: 34, h: 52, roof: 'flat' },
        { x: 774, y: 116, w: 28, h: 72, roof: 'dome' },
        { x: 810, y: 142, w: 26, h: 46, roof: 'spire' }
      ];
      for (var i = 0; i < towers.length; i++) {
        var t = towers[i];
        var cx = t.x + t.w / 2;

        ctx.fillStyle = '#fbfaf6';
        ctx.fillRect(t.x, t.y, t.w, t.h);

        // roofs: brass ears and gilded spires
        ctx.fillStyle = '#e9e1d0';
        if (t.roof === 'dome') {
          ctx.beginPath();
          ctx.ellipse(cx, t.y, t.w * 0.52, 10, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(201, 164, 76, 0.8)';
          ctx.beginPath();
          ctx.arc(cx, t.y - 11, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (t.roof === 'spire') {
          ctx.beginPath();
          ctx.moveTo(t.x + 1, t.y);
          ctx.lineTo(cx, t.y - 16);
          ctx.lineTo(t.x + t.w - 1, t.y);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(201, 164, 76, 0.8)';
          ctx.fillRect(cx - 0.6, t.y - 22, 1.2, 7);
        } else {
          ctx.fillRect(t.x + 2, t.y - 4, t.w - 4, 4);
        }

        // gilded spine and amber eyes (lit windows)
        ctx.fillStyle = 'rgba(201, 164, 76, 0.58)';
        ctx.fillRect(cx - 0.75, t.y + 6, 1.5, t.h - 10);

        for (var ey = t.y + 10; ey < t.y + t.h - 8; ey += 12) {
          ctx.fillStyle = 'rgba(214, 158, 66, 0.82)';
          ctx.fillRect(t.x + 4, ey, 3, 4);
          ctx.fillRect(t.x + t.w - 7, ey, 3, 4);
        }

        // gilded knuckle band at the base
        ctx.fillStyle = 'rgba(201, 164, 76, 0.5)';
        ctx.fillRect(t.x - 1, t.y + t.h - 8, t.w + 2, 2.5);
      }

      ctx.fillStyle = 'rgba(201, 164, 76, 0.55)';
      ctx.fillRect(674, 110, 2, 78);
      ctx.fillRect(774, 122, 2, 66);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(622, 64, 226, 124);

      ctx.fillStyle = '#f0e5d6';
      ctx.fillRect(596, 54, 16, 146);
      ctx.fillRect(856, 54, 16, 146);

      ctx.fillStyle = 'rgba(201, 164, 76, 0.35)';
      ctx.fillRect(614, 190, 242, 4);

      ctx.fillStyle = 'rgba(120, 104, 76, 0.18)';
      ctx.fillRect(732, 64, 3, 124);
      ctx.restore();
    },

    drawClock: function (ctx) {
      ctx.save();
      var minutes = Math.floor(this.clock);
      var hh = Math.floor(minutes / 60);
      var mm = minutes % 60;
      var label = hh + ':' + (mm < 10 ? '0' + mm : mm);

      ctx.fillStyle = 'rgba(70, 58, 40, 0.14)';
      T.draw.roundRect(ctx, 394, 84, 56, 32, 3);
      ctx.fill();

      ctx.fillStyle = '#fdfbf5';
      T.draw.roundRect(ctx, 392, 82, 56, 32, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190, 162, 100, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#8a7040';
      ctx.font = '15px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, 420, 104);

      ctx.fillStyle = 'rgba(125, 110, 82, 0.55)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'REGISTRY TIME', 420, 126, 1.4, 'center');
      ctx.restore();
    },

    drawMirror: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
      T.draw.roundRect(ctx, 530, 78, 54, 92, 4);
      ctx.fill();

      var mg = ctx.createLinearGradient(534, 82, 580, 166);
      mg.addColorStop(0, '#e8eff0');
      mg.addColorStop(0.5, '#f7f5ee');
      mg.addColorStop(1, '#dfe6e5');
      ctx.fillStyle = mg;
      T.draw.roundRect(ctx, 534, 82, 46, 84, 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(542, 154);
      ctx.lineTo(574, 96);
      ctx.stroke();

      // the small warm point behind the ear, reflected
      var dot = ctx.createRadialGradient(570, 112, 0.5, 570, 112, 9);
      dot.addColorStop(0, 'rgba(224, 168, 72, 0.95)');
      dot.addColorStop(0.45, 'rgba(224, 168, 72, 0.34)');
      dot.addColorStop(1, 'rgba(224, 168, 72, 0)');
      ctx.fillStyle = dot;
      ctx.beginPath();
      ctx.arc(570, 112, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a646';
      ctx.beginPath();
      ctx.arc(570, 112, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(92, 79, 56, 0.38)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'POSITION', 556, 184, 1.2, 'center');
      ctx.restore();
    },

    drawBed: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
      ctx.fillRect(106, 374, 236, 14);

      ctx.fillStyle = '#fbf9f3';
      T.draw.roundRect(ctx, 96, 272, 236, 112, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 142, 110, 0.45)';
      ctx.stroke();

      ctx.fillStyle = '#e7dcc8';
      T.draw.roundRect(ctx, 102, 278, 224, 100, 4);
      ctx.fill();

      ctx.fillStyle = '#fffdf8';
      T.draw.roundRect(ctx, 126, 290, 82, 38, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 162, 128, 0.35)';
      ctx.stroke();

      if (!this.lying) {
        ctx.fillStyle = 'rgba(201, 164, 88, 0.18)';
        T.draw.roundRect(ctx, 206, 286, 112, 92, 4);
        ctx.fill();
      }

      ctx.fillStyle = '#efe6d4';
      T.draw.roundRect(ctx, 210, 288, 108, 18, 3);
      ctx.fill();

      ctx.strokeStyle = 'rgba(164, 144, 106, 0.28)';
      ctx.beginPath();
      ctx.moveTo(206, 356);
      ctx.lineTo(320, 356);
      ctx.stroke();

      ctx.fillStyle = 'rgba(201, 164, 88, 0.5)';
      ctx.fillRect(98, 380, 3, 10);
      ctx.fillRect(326, 380, 3, 10);
      ctx.restore();
    },

    drawLying: function (ctx) {
      ctx.save();
      ctx.fillStyle = '#2a2622';
      ctx.beginPath();
      ctx.arc(174, 312, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d9c3a7';
      ctx.beginPath();
      ctx.arc(180, 318, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fbf9f3';
      T.draw.roundRect(ctx, 198, 288, 116, 82, 8);
      ctx.fill();

      ctx.fillStyle = '#eee5d4';
      T.draw.roundRect(ctx, 198, 288, 116, 22, 8);
      ctx.fill();

      ctx.fillStyle = '#c9a44c';
      ctx.beginPath();
      ctx.arc(258, 318, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawNightstand: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(60, 48, 28, 0.1)';
      ctx.fillRect(370, 366, 60, 6);

      ctx.fillStyle = '#f9f6ee';
      T.draw.roundRect(ctx, 366, 318, 64, 52, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(166, 146, 108, 0.4)';
      ctx.stroke();

      ctx.fillStyle = '#d8c9ad';
      ctx.fillRect(366, 318, 64, 3);

      ctx.fillStyle = '#fbf9f3';
      T.draw.roundRect(ctx, 384, 300, 26, 19, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 140, 102, 0.4)';
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(397, 292, 7, Math.PI, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(201, 164, 88, 0.35)';
      ctx.beginPath();
      ctx.arc(410, 312, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawDoor: function (ctx) {
      ctx.save();
      ctx.fillStyle = '#d9cfbe';
      ctx.fillRect(820, 212, 94, 172);

      ctx.fillStyle = '#fbf8f0';
      ctx.fillRect(828, 220, 78, 164);
      ctx.strokeStyle = 'rgba(170, 152, 118, 0.5)';
      ctx.strokeRect(828.5, 220.5, 77, 163);

      ctx.fillStyle = 'rgba(201, 164, 88, 0.72)';
      ctx.beginPath();
      ctx.arc(892, 302, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 252, 243, 0.5)';
      ctx.fillRect(828, 220, 78, 2);
      ctx.restore();
    },

    drawRug: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(198, 174, 128, 0.16)';
      ctx.beginPath();
      ctx.ellipse(500, 438, 150, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 150, 96, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(500, 438, 140, 44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },

    drawRoomHud: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(96, 86, 66, 0.7)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SOLIS  ·  APARTMENT', 30, 32, 2.4, 'left');

      ctx.fillStyle = 'rgba(120, 108, 84, 0.3)';
      ctx.fillRect(30, 44, 156, 1);
      ctx.restore();

      T.hud.draw(ctx);
      T.hud.drawWall(ctx, false);
    }
  });
})();
