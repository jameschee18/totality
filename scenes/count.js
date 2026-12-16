(function () {
  'use strict';

  window.T = window.T || {};

  var W = T.W;
  var H = T.H;

  T.register('count', {
    enter: function () {
      this.t = 0;
      this.phase = 'count';
      this.caption = null;
      this.captionAge = 0;
      this.choiceT = 0;
      this.choiceDuration = 9;
      this.tapped = [];
      this.tapIndex = 0;
      this.children = [
        { x: 556, y: 398, s: 1 },
        { x: 606, y: 400, s: 0.96 },
        { x: 654, y: 402, s: 0.92 },
        { x: 702, y: 404, s: 0.88 },
        { x: 750, y: 406, s: 0.82 },
        { x: 796, y: 408, s: 0.76 },
        { x: 840, y: 410, s: 0.68 }
      ];
      this.breakT = 0;
      this.breakSecond = false;
      this.chaosT = 0;
      this.chaosIndex = 0;
      this.finalT = 0;
      this.flashes = [];
      this.haze = T.atmos.haze(18, W, H);
      this.shownShort = false;
      this.shownRaise = false;
      this.bladeSound = false;
      this.impactSound = false;
      this.john = new T.Player(168, 466);
      this.john.speed = 0;
      this.johnX = 286;
      this.johnY = 0;
      this.johnLean = 0;

      T.audio.drone(true);
      this.showCaption(T.data.count.intro);
    },

    showCaption: function (text) {
      this.caption = text;
      this.captionAge = 0;
    },

    update: function (dt) {
      this.t += dt;
      T.hud.setWall(-1844);
      T.atmos.update(this.haze, dt, W, H);

      if (this.caption) {
        this.captionAge += dt;
        if (this.captionAge > 4.0) this.caption = null;
      }

      for (var f = this.flashes.length - 1; f >= 0; f--) {
        this.flashes[f].age += dt;
        if (this.flashes[f].age > 1.4) this.flashes.splice(f, 1);
      }

      if (this.phase === 'count') {
        this.updateCount(dt);
        return;
      }

      if (this.phase === 'choice') {
        this.choiceT += dt;
        if (T.input.consume('KeyE')) {
          this.choose('speak');
          return;
        }
        if (T.input.consume('Space')) {
          this.choose('rush');
          return;
        }
        if (this.choiceT >= this.choiceDuration) {
          this.choose('speak');
        }
        return;
      }

      if (this.phase === 'speak') {
        if (!T.ui.open) {
          this.phase = 'break';
          this.breakT = 0;
          this.showCaption(T.data.count.speakBreak);
        }
        return;
      }

      if (this.phase === 'break') {
        this.breakT += dt;
        if (this.breakT > 1.5 && !this.breakSecond) {
          this.breakSecond = true;
          this.showCaption(T.data.count.speakBreak2);
        }
        if (this.breakT > 2.9) this.startChaos();
        return;
      }

      if (this.phase === 'chaos') {
        this.updateChaos(dt);
        return;
      }

      if (this.phase === 'final') {
        this.finalT += dt;
        if (this.finalT > 4.6) T.go('ending');
      }
    },

    updateCount: function (dt) {
      if (this.t > 1.1 && this.tapIndex === 0 && !this.tapped[0]) {
        this.showCaption(T.data.count.tap);
      }

      for (var i = 0; i < this.children.length; i++) {
        if (!this.tapped[i] && this.t > 1.9 + i * 0.34) {
          this.tapped[i] = true;
          this.tapIndex = i + 1;
          T.audio.tick(0.035);
          this.flashes.push({
            x: this.children[i].x,
            y: this.children[i].y - 54 * this.children[i].s,
            age: 0
          });
        }
      }

      if (this.t > 4.6 && !this.shownShort) {
        this.shownShort = true;
        this.showCaption(T.data.count.short);
      }

      if (this.t > 5.6 && !this.shownRaise) {
        this.shownRaise = true;
        this.showCaption(T.data.count.raise);
        T.audio.thud(46, { gain: 0.12, dur: 1.2 });
      }

      if (this.t > 6.5) {
        this.phase = 'choice';
        this.choiceT = 0;
      }
    },

    choose: function (which) {
      if (which === 'speak') {
        this.phase = 'speak';
        T.ui.show(T.data.count.speak);
      } else {
        this.showCaption('A sound comes out of your throat. You do not know the throat.');
        this.startChaos();
      }
    },

    startChaos: function () {
      if (this.phase === 'chaos' || this.phase === 'final') return;
      this.phase = 'chaos';
      this.chaosT = 0;
      this.chaosIndex = 0;
      this.john.x = 286;
      T.audio.noise(0.35, 0.12, 900, 'lowpass');
    },

    updateChaos: function (dt) {
      this.chaosT += dt;
      var t = this.chaosT;

      if (t < 0.72) {
        this.johnX = 286 + (t / 0.72) * 318;
        this.johnY = 0;
        this.johnLean = 0.1 + (t / 0.72) * 0.1;
      } else if (t < 0.96) {
        var k = (t - 0.72) / 0.24;
        this.johnX = 604 + k * 46;
        this.johnY = -Math.sin(k * Math.PI) * 30;
        this.johnLean = 0.22;
      } else if (t < 1.34) {
        this.johnX = 642;
        this.johnY = -26;
        this.johnLean = 0.3;
      } else if (t < 1.7) {
        var r = (t - 1.34) / 0.36;
        this.johnX = 642 - r * 6;
        this.johnY = -26 + r * 26;
        this.johnLean = 0.3 - r * 0.16;
      } else if (t < 2.3) {
        var r2 = (t - 1.7) / 0.6;
        this.johnX = 636 - r2 * 12;
        this.johnY = 0;
        this.johnLean = 0.14;
      } else {
        this.johnX = 624 + Math.sin((t - 2.3) * 2.6) * 1.3;
        this.johnY = 0;
        this.johnLean = 0.12 + Math.sin(t * 1.7) * 0.02;
      }

      if (t > 0.96 && !this.impactSound) {
        this.impactSound = true;
        T.audio.thud(58, { gain: 0.2, dur: 0.5 });
        T.audio.noise(0.28, 0.1, 2400, 'bandpass');
      }

      var events = [
        { t: 1.0, text: T.data.count.chaos[0] },
        { t: 1.8, text: T.data.count.chaos[1] },
        { t: 2.6, text: T.data.count.chaos[1] },
        { t: 3.4, text: T.data.count.chaos[1] },
        { t: 4.3, text: T.data.count.chaos[2] }
      ];

      while (this.chaosIndex < events.length && this.chaosT >= events[this.chaosIndex].t) {
        this.showCaption(events[this.chaosIndex].text);
        if (this.chaosT < 4) T.audio.tick(0.02);
        this.chaosIndex++;
      }

      if (this.chaosT > 4.55 && !this.bladeSound) {
        this.bladeSound = true;
        T.audio.blade();
      }

      if (this.chaosT > 5.2) {
        this.phase = 'final';
        this.finalT = 0;
        T.audio.drone(false);
      }
    },

    draw: function (ctx) {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#161508');
      bg.addColorStop(0.5, '#2a2410');
      bg.addColorStop(1, '#191708');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      var shakeX = 0;
      var shakeY = 0;
      if (this.phase === 'chaos' && this.chaosT < 4.4) {
        var amp = 7 * (1 - this.chaosT / 4.4);
        if (this.chaosT > 0.94 && this.chaosT < 1.24) {
          amp += 10 * (1 - (this.chaosT - 0.94) / 0.3);
        }
        shakeX = (Math.random() * 2 - 1) * amp;
        shakeY = (Math.random() * 2 - 1) * amp;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      this.drawSchool(ctx);
      this.drawChildren(ctx);
      this.drawGirl(ctx);
      this.drawWardens(ctx);

      if (this.phase !== 'final') this.drawJohnAttack(ctx);

      if (this.phase === 'chaos' && this.chaosT > 0.94) {
        this.drawCrack(ctx);
      }

      if (this.phase === 'chaos') this.drawBladeCut(ctx);

      T.atmos.drawHaze(ctx, this.haze, 'rgba(184, 158, 80, 1)');

      ctx.restore();

      if (this.phase === 'chaos') this.drawDistortion(ctx);

      this.drawFlashes(ctx);
      this.drawCaption(ctx);
      this.drawChoice(ctx);
      this.drawHud(ctx);
      T.draw.vignette(ctx, 0.9);

      if (this.phase === 'chaos' && this.chaosT > 4.85) {
        var a = Math.min(0.94, (this.chaosT - 4.85) * 0.6);
        ctx.save();
        ctx.fillStyle = 'rgba(2, 2, 3, ' + a + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      if (this.phase === 'final') {
        ctx.save();
        ctx.fillStyle = 'rgba(2, 2, 3, ' + Math.min(0.98, this.finalT * 0.7) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = Math.min(1, Math.max(0, (this.finalT - 1.2) * 0.5));
        ctx.fillStyle = '#e7dfcf';
        ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.fillText(T.data.count.final, W / 2, 270);
        ctx.restore();
      }
    },

    drawJohnAttack: function (ctx) {
      var t = this.chaosT;
      var alpha = 1;
      if (t > 4.6) alpha = Math.max(0, 1 - (t - 4.6) / 0.55);
      if (alpha <= 0) return;

      var punch = 0;
      if (t > 0.82 && t < 1.52) {
        punch = Math.min(1, (t - 0.82) / 0.13);
        if (t > 1.36) punch *= Math.max(0, 1 - (t - 1.36) / 0.16);
      }

      var fall = t > 4.55 ? t - 4.55 : 0;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.johnX, 466 + this.johnY);
      if (fall > 0) {
        ctx.translate(0, fall * 10);
        ctx.rotate(fall * 0.85);
      }

      if (t < 1.5) {
        var fade = t < 0.96 ? 1 : Math.max(0, 1 - (t - 0.96) / 0.54);
        ctx.strokeStyle = 'rgba(226, 210, 168, ' + (0.22 * fade) + ')';
        ctx.lineWidth = 1;
        for (var s = 0; s < 4; s++) {
          var sy = -12 - s * 9;
          ctx.beginPath();
          ctx.moveTo(-16 - s * 3, sy);
          ctx.lineTo(-32 - s * 12, sy);
          ctx.stroke();
        }
      }

      // warm rim so the figure reads against the dark yard
      var rim = ctx.createRadialGradient(0, -30, 4, 0, -30, 62);
      rim.addColorStop(0, 'rgba(226, 198, 128, ' + (0.16 * alpha) + ')');
      rim.addColorStop(1, 'rgba(226, 198, 128, 0)');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(0, -30, 62, 0, Math.PI * 2);
      ctx.fill();

      this.john.x = 0;
      this.john.y = 0;
      this.john.moving = t < 1.25;
      this.john.walk = t * 21;
      this.john.draw(ctx);

      if (punch > 0.02) {
        var ax = 2;
        var ay = -33;
        var bx = ax + punch * 14;
        var by = ay - punch * 14;
        var fx = ax + punch * 34;
        var fy = ay - punch * 33;

        ctx.strokeStyle = '#2c313a';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.strokeStyle = '#d9c3a7';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(fx, fy);
        ctx.stroke();

        ctx.fillStyle = '#c9a44c';
        ctx.beginPath();
        ctx.arc(bx + (fx - bx) * 0.62, by + (fy - by) * 0.62, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#d9c3a7';
        ctx.beginPath();
        ctx.arc(fx, fy, 5.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(128, 102, 78, 0.45)';
        ctx.beginPath();
        ctx.arc(fx + 1.4, fy + 1.6, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (t > 0.96 && t < 1.4) {
          var flash = Math.max(0, 1 - (t - 0.96) / 0.26);
          var burst = ctx.createRadialGradient(fx, fy, 1, fx, fy, 34);
          burst.addColorStop(0, 'rgba(255, 250, 232, ' + (0.55 * flash) + ')');
          burst.addColorStop(0.5, 'rgba(255, 236, 190, ' + (0.2 * flash) + ')');
          burst.addColorStop(1, 'rgba(255, 236, 190, 0)');
          ctx.fillStyle = burst;
          ctx.beginPath();
          ctx.arc(fx, fy, 34, 0, Math.PI * 2);
          ctx.fill();

          var b = Math.min(1, (t - 0.96) / 0.1) * Math.max(0, 1 - (t - 1.14) / 0.2);
          ctx.strokeStyle = 'rgba(255, 250, 230, ' + (0.72 * b) + ')';
          ctx.lineWidth = 1.4;
          for (var q = 0; q < 7; q++) {
            var ang = -1.0 + q * 0.32;
            ctx.beginPath();
            ctx.moveTo(fx + Math.cos(ang) * 5, fy + Math.sin(ang) * 5);
            ctx.lineTo(fx + Math.cos(ang) * (11 + (q % 3) * 6), fy + Math.sin(ang) * (11 + (q % 3) * 6));
            ctx.stroke();
          }
        }
      }

      ctx.restore();
    },

    drawBladeCut: function (ctx) {
      var t = this.chaosT;
      if (t < 4.55) return;
      var a = Math.max(0, 1 - (t - 4.55) / 0.5);
      if (a <= 0) return;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(588, 366);
      ctx.quadraticCurveTo(634, 412, 692, 474);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.92)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(584, 362);
      ctx.quadraticCurveTo(632, 408, 690, 470);
      ctx.stroke();
      ctx.restore();
    },

    drawSchool: function (ctx) {
      ctx.save();

      // shadow cast on the yard
      ctx.fillStyle = 'rgba(10, 9, 5, 0.55)';
      ctx.fillRect(508, 86, 434, 250);

      // massive windowless slab, sagging roofline
      var wall = ctx.createLinearGradient(0, 80, 0, 330);
      wall.addColorStop(0, '#3d3620');
      wall.addColorStop(0.5, '#332d1a');
      wall.addColorStop(1, '#262212');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(510, 334);
      ctx.lineTo(514, 86);
      ctx.quadraticCurveTo(704, 72, 890, 82);
      ctx.lineTo(934, 76);
      ctx.lineTo(948, 334);
      ctx.closePath();
      ctx.fill();

      // collapsed corner on the right
      ctx.fillStyle = 'rgba(8, 8, 5, 0.92)';
      ctx.beginPath();
      ctx.moveTo(946, 78);
      ctx.lineTo(920, 88);
      ctx.lineTo(936, 104);
      ctx.lineTo(922, 122);
      ctx.lineTo(948, 116);
      ctx.closePath();
      ctx.fill();

      // exposed rebar and girders along the roof
      ctx.strokeStyle = 'rgba(8, 8, 5, 0.95)';
      ctx.lineWidth = 2;
      for (var rb = 0; rb < 20; rb++) {
        var rx = 526 + rb * 20;
        var ry = 86 - Math.sin((rb / 19) * Math.PI) * 10;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + (rb % 2 ? 5 : -4), ry - 16);
        ctx.lineTo(rx + (rb % 3 === 0 ? -3 : 3), ry - 26);
        ctx.stroke();
      }

      // barbed wire strung above the roof
      ctx.strokeStyle = 'rgba(10, 9, 6, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(516, 70);
      ctx.quadraticCurveTo(640, 56, 760, 66);
      ctx.quadraticCurveTo(860, 74, 930, 62);
      ctx.stroke();
      for (var bw = 0; bw < 22; bw++) {
        var bx = 532 + bw * 18;
        var byy = 64 - Math.sin((bw / 22) * Math.PI) * 8;
        ctx.beginPath();
        ctx.moveTo(bx - 3, byy - 3);
        ctx.lineTo(bx + 3, byy + 3);
        ctx.moveTo(bx + 3, byy - 3);
        ctx.lineTo(bx - 3, byy + 3);
        ctx.stroke();
      }

      // concrete panel joints and ties
      ctx.fillStyle = 'rgba(14, 12, 7, 0.6)';
      for (var x = 530; x < 900; x += 30) {
        ctx.fillRect(x, 92, 2.5, 232);
      }
      ctx.fillStyle = 'rgba(10, 9, 5, 0.55)';
      for (var ty = 0; ty < 4; ty++) {
        for (var tx = 0; tx < 12; tx++) {
          ctx.beginPath();
          ctx.arc(540 + tx * 30, 136 + ty * 38, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.moveTo(512, 214);
      ctx.lineTo(944, 208);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(12, 10, 6, 0.5)';
      ctx.stroke();

      // rust and seepage
      ctx.fillStyle = 'rgba(122, 70, 32, 0.34)';
      ctx.beginPath();
      ctx.moveTo(594, 94);
      ctx.lineTo(618, 94);
      ctx.lineTo(608, 170);
      ctx.lineTo(600, 140);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(790, 86);
      ctx.lineTo(818, 86);
      ctx.lineTo(808, 210);
      ctx.lineTo(796, 160);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(78, 68, 42, 0.45)';
      ctx.fillRect(650, 216, 44, 34);
      ctx.fillStyle = 'rgba(122, 70, 32, 0.4)';
      ctx.fillRect(704, 228, 30, 52);

      // blind niches in a row
      ctx.fillStyle = 'rgba(10, 9, 5, 0.62)';
      for (var nx = 534; nx < 852; nx += 34) {
        ctx.fillRect(nx, 236, 18, 6);
      }

      // heavy iron door with bars
      ctx.fillStyle = 'rgba(8, 7, 4, 0.95)';
      ctx.fillRect(862, 246, 56, 88);
      ctx.fillStyle = 'rgba(164, 140, 68, 0.16)';
      ctx.fillRect(868, 252, 44, 78);
      ctx.strokeStyle = 'rgba(8, 7, 4, 0.95)';
      ctx.lineWidth = 3;
      for (var dx = 876; dx <= 906; dx += 10) {
        ctx.beginPath();
        ctx.moveTo(dx, 246);
        ctx.lineTo(dx, 334);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(862, 282);
      ctx.lineTo(918, 280);
      ctx.moveTo(862, 306);
      ctx.lineTo(918, 304);
      ctx.stroke();
      ctx.fillStyle = 'rgba(150, 132, 84, 0.5)';
      ctx.fillRect(892, 290, 3, 3);

      // crooked school board
      ctx.save();
      ctx.translate(704, 66);
      ctx.rotate(-0.02);
      ctx.fillStyle = 'rgba(10, 9, 5, 0.9)';
      ctx.fillRect(-52, -11, 104, 17);
      ctx.fillStyle = 'rgba(204, 184, 124, 0.6)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SCHOOL', 0, 1, 3, 'center');
      ctx.restore();

      // cracked step
      ctx.fillStyle = 'rgba(40, 35, 20, 0.75)';
      ctx.fillRect(300, 330, 660, 14);
      ctx.fillStyle = 'rgba(14, 12, 7, 0.55)';
      ctx.fillRect(300, 330, 660, 2);
      ctx.strokeStyle = 'rgba(12, 10, 6, 0.55)';
      ctx.lineWidth = 1;
      for (var ck = 0; ck < 8; ck++) {
        var cx = 350 + ck * 78;
        ctx.beginPath();
        ctx.moveTo(cx, 331);
        ctx.lineTo(cx + 6, 340);
        ctx.lineTo(cx + 2, 344);
        ctx.stroke();
      }

      ctx.restore();
    },

    drawChildren: function (ctx) {
      for (var i = 0; i < this.children.length; i++) {
        var c = this.children[i];
        var s = c.s;

        ctx.save();
        ctx.fillStyle = 'rgba(10, 9, 5, 0.4)';
        ctx.beginPath();
        ctx.ellipse(c.x + 8, c.y + 2, 12 * s, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(58, 52, 36, 0.95)';
        T.draw.roundRect(ctx, c.x - 9 * s, c.y - 36 * s, 18 * s, 36 * s, 4);
        ctx.fill();

        ctx.fillStyle = 'rgba(198, 182, 142, 0.9)';
        ctx.beginPath();
        ctx.arc(c.x, c.y - 43 * s, 6.5 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(38, 33, 20, 0.95)';
        ctx.beginPath();
        ctx.arc(c.x, c.y - 45 * s, 6.2 * s, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(120, 108, 76, 0.5)';
        ctx.fillRect(c.x - 5 * s, c.y - 24 * s, 10 * s, 3);

        ctx.restore();
      }
    },

    drawGirl: function (ctx) {
      var x = 898;
      var y = 362;
      ctx.save();

      ctx.fillStyle = 'rgba(10, 9, 5, 0.45)';
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 2, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // the pipe she leans on
      ctx.strokeStyle = 'rgba(158, 142, 100, 0.95)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + 14, y - 32);
      ctx.lineTo(x + 18, y + 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(118, 104, 72, 0.9)';
      ctx.fillRect(x + 12.5, y - 34, 5, 2);

      // dress
      ctx.fillStyle = 'rgba(52, 46, 32, 0.98)';
      T.draw.roundRect(ctx, x - 9, y - 36, 18, 36, 4);
      ctx.fill();

      // empty sleeve pinned at the shoulder
      ctx.fillStyle = 'rgba(30, 26, 18, 0.95)';
      ctx.beginPath();
      ctx.moveTo(x + 7, y - 34);
      ctx.lineTo(x + 12.5, y - 27);
      ctx.lineTo(x + 9, y - 18);
      ctx.lineTo(x + 5.5, y - 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(176, 158, 118, 0.85)';
      ctx.beginPath();
      ctx.arc(x + 8.4, y - 25, 1.4, 0, Math.PI * 2);
      ctx.fill();

      // other arm holding the pipe
      ctx.strokeStyle = 'rgba(178, 160, 120, 0.88)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 30);
      ctx.lineTo(x - 8, y - 19);
      ctx.lineTo(x + 12, y - 26);
      ctx.stroke();

      // head and hair
      ctx.fillStyle = 'rgba(196, 178, 138, 0.9)';
      ctx.beginPath();
      ctx.arc(x, y - 43, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(38, 33, 20, 0.95)';
      ctx.beginPath();
      ctx.arc(x, y - 45, 6.6, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 7.2, y - 45, 2.6, 9);
      ctx.fillStyle = 'rgba(30, 26, 16, 0.9)';
      ctx.beginPath();
      ctx.arc(x + 2, y - 42, 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawWardens: function (ctx) {
      var sergeant = (this.t > 5.6 && this.phase === 'count') ||
        this.phase === 'choice' || this.phase === 'speak' ||
        this.phase === 'break' || this.phase === 'chaos';
      var cracked = this.phase === 'chaos' && this.chaosT > 0.96;
      this.drawWarden(ctx, 512, 456, 1, false, false);
      this.drawWarden(ctx, 694, 448, 1.15, sergeant, cracked);
      this.drawWarden(ctx, 830, 462, 0.95, false, false);
    },

    drawWarden: function (ctx, x, y, scale, raised, cracked) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      ctx.fillStyle = 'rgba(8, 7, 4, 0.4)';
      ctx.beginPath();
      ctx.ellipse(4, 4, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(34, 31, 23, 0.98)';
      T.draw.roundRect(ctx, -22, -54, 44, 56, 6);
      ctx.fill();

      ctx.fillStyle = 'rgba(54, 48, 32, 0.95)';
      T.draw.roundRect(ctx, -13, -72, 26, 26, 9);
      ctx.fill();

      ctx.fillStyle = 'rgba(12, 12, 11, 0.98)';
      ctx.beginPath();
      ctx.arc(-6, -64, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -64, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(196, 190, 162, 0.35)';
      ctx.beginPath();
      ctx.arc(-6, -64, 5.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, -64, 5.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(22, 21, 18, 0.95)';
      ctx.fillRect(-5, -56, 10, 7);
      ctx.fillStyle = 'rgba(92, 86, 68, 0.75)';
      ctx.fillRect(-4, -55, 8, 3);

      ctx.fillStyle = 'rgba(38, 34, 24, 0.95)';
      ctx.fillRect(-22, -54, 8, 8);

      if (raised) {
        ctx.save();
        ctx.translate(18, -48);
        ctx.rotate(-0.65);
        ctx.fillStyle = 'rgba(72, 64, 48, 0.95)';
        T.draw.roundRect(ctx, 0, -6, 48, 12, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(178, 176, 164, 0.9)';
        this.bladeShape(ctx, 44, -4, 58);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(18, -42);
        ctx.rotate(0.32);
        ctx.fillStyle = 'rgba(72, 64, 48, 0.95)';
        T.draw.roundRect(ctx, 0, -6, 38, 12, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(162, 160, 148, 0.8)';
        this.bladeShape(ctx, 34, -4, 46);
        ctx.restore();
      }

      if (cracked) {
        var k = Math.min(1, (this.chaosT - 0.96) / 0.18);
        ctx.strokeStyle = 'rgba(12, 10, 7, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-11, -71);
        ctx.lineTo(-4, -64);
        ctx.lineTo(-9, -57);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(240, 236, 222, 0.85)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-12, -72);
        ctx.lineTo(-5, -65);
        ctx.lineTo(-10, -58);
        ctx.lineTo(-3, -52);
        ctx.stroke();
        for (var c = 0; c < 5; c++) {
          var ca = c * 1.3 + 0.3;
          ctx.beginPath();
          ctx.moveTo(-6, -64);
          ctx.lineTo(-6 + Math.cos(ca) * 8 * k, -64 + Math.sin(ca) * 8 * k);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(240, 236, 222, ' + (0.5 * k) + ')';
        ctx.beginPath();
        ctx.arc(-9, -60, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },

    bladeShape: function (ctx, x, y, len) {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + len * 0.86, y - 3);
      ctx.lineTo(x + len, y);
      ctx.lineTo(x + len * 0.9, y + 2);
      for (var i = 1; i <= 8; i++) {
        var t = i / 8;
        ctx.lineTo(x + len * (0.9 - t * 0.82), y + 2 + (i % 2 ? 5 : 1));
      }
      ctx.lineTo(x, y + 4);
      ctx.closePath();
      ctx.fill();
    },

    drawCrack: function (ctx) {
      var age = this.chaosT - 0.96;
      if (age < 0) return;
      var k = Math.min(1, age / 0.16);
      var settle = Math.max(0, 1 - age / 0.7);

      ctx.save();
      ctx.strokeStyle = 'rgba(240, 238, 226, ' + (0.55 + 0.35 * settle) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(688, 366);
      ctx.lineTo(688 + 7 * k, 366 + 8 * k);
      ctx.lineTo(688 + 3 * k, 366 + 17 * k);
      ctx.lineTo(688 + 12 * k, 366 + 27 * k);
      ctx.lineTo(688 + 6 * k, 366 + 38 * k);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(14, 12, 8, ' + (0.7 * k) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(688, 366);
      ctx.lineTo(688 + 6 * k, 366 + 9 * k);
      ctx.lineTo(688 + 2 * k, 366 + 18 * k);
      ctx.lineTo(688 + 11 * k, 366 + 26 * k);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(240, 238, 226, ' + (0.45 * k) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(690, 372);
      ctx.lineTo(701, 368);
      ctx.moveTo(691, 382);
      ctx.lineTo(703, 382);
      ctx.moveTo(690, 392);
      ctx.lineTo(700, 398);
      ctx.stroke();
      ctx.restore();
    },

    drawDistortion: function (ctx) {
      ctx.save();
      var a = Math.max(0.06, 0.22 - this.chaosT * 0.03);
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(180, 40, 28, ' + a + ')' : 'rgba(30, 100, 120, ' + a + ')';
        var y = (i * 97 + this.chaosT * 60) % H;
        ctx.fillRect(-10, y, W + 20, 10 + (i % 3) * 8);
      }
      ctx.restore();
    },

    drawFlashes: function (ctx) {
      ctx.save();
      ctx.textAlign = 'center';
      for (var i = 0; i < this.flashes.length; i++) {
        var f = this.flashes[i];
        ctx.globalAlpha = Math.max(0, 1 - f.age / 1.4) * 0.8;
        ctx.fillStyle = '#ddd3b8';
        ctx.font = '10px Georgia, "Times New Roman", serif';
        ctx.fillText('One.', f.x, f.y - f.age * 8);
      }
      ctx.restore();
    },

    drawChoice: function (ctx) {
      if (this.phase !== 'choice') return;

      var x = 236;
      var y = 424;
      var w = 488;
      var h = 90;

      ctx.save();
      ctx.fillStyle = 'rgba(8, 8, 7, 0.9)';
      T.draw.roundRect(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(210, 194, 154, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(210, 194, 154, 0.18)';
      ctx.fillRect(x + w / 2, y + 14, 1, h - 40);

      T.draw.keycap(ctx, x + 42, y + 38, 'E', 'dark');
      ctx.fillStyle = '#e3dac4';
      ctx.font = '11px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, T.data.count.choiceSpeak, x + 60, y + 42, 1.8, 'left');

      ctx.fillStyle = 'rgba(196, 180, 142, 0.45)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'RECONCILE THE COUNT', x + 24, y + 64, 1.2, 'left');

      // wide space key
      var sx = x + w / 2 + 22;
      var sy = y + 27;
      T.draw.roundRect(ctx, sx, sy, 56, 22, 3);
      ctx.fillStyle = 'rgba(13, 14, 16, 0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(222, 205, 168, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e9e2d1';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SPACE', sx + 28, sy + 11.5);

      ctx.fillStyle = '#e3dac4';
      ctx.font = '11px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      T.draw.spaced(ctx, T.data.count.choiceRush, sx + 68, y + 42, 1.8, 'left');

      ctx.fillStyle = 'rgba(196, 180, 142, 0.45)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'STOP BEING AN AUDITOR', x + w / 2 + 16, y + 64, 1.2, 'left');

      var remain = Math.max(0, 1 - this.choiceT / this.choiceDuration);
      ctx.fillStyle = 'rgba(196, 180, 142, 0.18)';
      ctx.fillRect(x + 24, y + h - 12, w - 48, 2);
      ctx.fillStyle = 'rgba(196, 180, 142, 0.6)';
      ctx.fillRect(x + 24, y + h - 12, (w - 48) * remain, 2);

      ctx.restore();
    },

    drawCaption: function (ctx) {
      if (!this.caption) return;
      var alpha = 1;
      if (this.captionAge < 0.3) alpha = this.captionAge / 0.3;
      if (this.captionAge > 3.2) alpha = Math.max(0, (4.0 - this.captionAge) / 0.8);

      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = 'rgba(226, 216, 188, 0.9)';
      ctx.font = 'italic 15px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.caption, 480, 54);
      ctx.restore();
    },

    drawHud: function (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(222, 206, 160, 0.62)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'SILOS  ·  SCHOOL WALL', 30, 32, 2.2, 'left');
      ctx.fillStyle = 'rgba(222, 206, 160, 0.2)';
      ctx.fillRect(30, 44, 142, 1);
      ctx.restore();

      T.hud.drawWall(ctx, true);
    }
  });
})();
