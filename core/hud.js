(function () {
  'use strict';

  window.T = window.T || {};

  function formatDistance(value) {
    return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  T.hud = {
    mode: 'pending',
    pulse: 0,
    ringT: 0,
    lostT: 0,
    wallDist: 4112,

    reset: function () {
      this.mode = 'pending';
      this.pulse = 0;
      this.ringT = 0;
      this.lostT = 0;
      this.wallDist = 4112;
    },

    confirm: function () {
      this.mode = 'tracked';
      this.pulse = 1;
      this.ringT = 0;

      var freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < freqs.length; i++) {
        T.audio.bell(freqs[i], {
          delay: i * 0.16,
          pan: -0.6 + i * 0.3,
          dur: 2.2,
          gain: 0.035
        });
      }
    },

    chime: function (pan, freq) {
      if (this.mode !== 'tracked') return;
      this.pulse = 1;
      this.ringT = 0;
      T.audio.bell(freq || 880, {
        dur: 1.8,
        gain: 0.05,
        pan: pan || 0
      });
    },

    lose: function () {
      this.mode = 'lost';
      this.pulse = 0;
      this.ringT = 0;
      this.lostT = 0;
    },

    update: function (dt) {
      this.pulse = Math.max(0, this.pulse - dt * 1.7);
      this.ringT += dt;
      if (this.mode === 'lost') this.lostT += dt;
    },

    setWall: function (distance) {
      this.wallDist = distance;
    },

    drawWall: function (ctx, onDark) {
      var d = this.wallDist;
      if (d == null || !isFinite(d)) return;

      var x = 930;
      var left = 772;
      var right = 930;
      var mid = 851;
      var y = 78;
      var half = 79;
      var atWall = Math.abs(d) < 8;
      var value = atWall ? 'AT THE WALL' : formatDistance(Math.abs(d)) + (d > 0 ? ' W' : ' E');

      var labelColor = onDark ? 'rgba(214, 203, 176, 0.5)' : 'rgba(126, 114, 90, 0.58)';
      var valueColor = onDark ? 'rgba(232, 224, 206, 0.92)' : 'rgba(68, 59, 44, 0.86)';
      var lineColor = onDark ? 'rgba(214, 203, 176, 0.2)' : 'rgba(126, 114, 90, 0.2)';
      var tickColor = onDark ? 'rgba(214, 203, 176, 0.3)' : 'rgba(126, 114, 90, 0.3)';
      var gold = onDark ? '#c9a44c' : '#a9863f';

      ctx.save();

      T.draw.roundRect(ctx, 758, 40, 180, 58, 2);
      ctx.fillStyle = onDark ? 'rgba(8, 9, 11, 0.34)' : 'rgba(250, 246, 236, 0.46)';
      ctx.fill();
      ctx.strokeStyle = onDark ? 'rgba(214, 203, 176, 0.12)' : 'rgba(126, 114, 90, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = labelColor;
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'FROM THE WALL', x, 52, 2, 'right');

      ctx.fillStyle = valueColor;
      ctx.font = atWall ? '9px Georgia, "Times New Roman", serif' : '13px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(value, x, 68);

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y + 0.5);
      ctx.lineTo(right, y + 0.5);
      ctx.stroke();

      for (var i = 0; i <= 8; i++) {
        var tx = left + (right - left) * i / 8;
        var tall = i === 4;
        ctx.strokeStyle = tall ? tickColor : lineColor;
        ctx.beginPath();
        ctx.moveTo(tx + 0.5, y - (tall ? 5 : 3));
        ctx.lineTo(tx + 0.5, y + (tall ? 6 : 3));
        ctx.stroke();
      }

      var mx;
      if (d >= 0) mx = mid - Math.min(1, d / 4500) * half;
      else mx = mid + Math.min(1, -d / 2000) * half;

      if (atWall) {
        var glow = ctx.createRadialGradient(mid, y, 1, mid, y, 12);
        glow.addColorStop(0, 'rgba(201, 164, 76, 0.45)');
        glow.addColorStop(1, 'rgba(201, 164, 76, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mid, y, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(mx, y, atWall ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = onDark ? 'rgba(214, 203, 176, 0.28)' : 'rgba(126, 114, 90, 0.28)';
      ctx.beginPath();
      ctx.moveTo(mx + 0.5, y + 4);
      ctx.lineTo(mx + 0.5, y + 9);
      ctx.stroke();

      ctx.fillStyle = onDark ? 'rgba(214, 203, 176, 0.32)' : 'rgba(126, 114, 90, 0.38)';
      ctx.font = '6px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'W', left, 94, 1, 'left');
      T.draw.spaced(ctx, 'E', right, 94, 1, 'right');

      ctx.restore();
    },

    draw: function (ctx, onDark) {
      if (this.mode === 'off') return;

      var x = 34;
      var y = 80;
      var status = 'AWAITING';
      var alpha = 1;

      if (this.mode === 'tracked') status = 'CONFIRMED';
      if (this.mode === 'lost') {
        status = 'NO SIGNAL';
        alpha = Math.max(0, 1 - this.lostT / 9);
        if (alpha <= 0) return;
      }

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.fillStyle = onDark ? 'rgba(214, 203, 176, 0.5)' : 'rgba(126, 114, 90, 0.55)';
      ctx.font = '8px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'POSITION', x - 4, y - 15, 2.4, 'left');

      if (this.mode === 'tracked') {
        var glow = ctx.createRadialGradient(x, y, 1, x, y, 15);
        glow.addColorStop(0, 'rgba(214, 177, 92, 0.5)');
        glow.addColorStop(1, 'rgba(214, 177, 92, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();

        if (this.ringT < 1) {
          ctx.strokeStyle = 'rgba(218, 182, 98, ' + (0.45 * (1 - this.ringT)) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 5 + this.ringT * 16, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(x, y, 3.4 + this.pulse * 1.2, 0, Math.PI * 2);
      if (this.mode === 'tracked') {
        ctx.fillStyle = '#c9a44c';
        ctx.fill();
      } else {
        ctx.strokeStyle = this.mode === 'lost'
          ? (onDark ? 'rgba(200, 188, 160, 0.35)' : 'rgba(150, 140, 118, 0.45)')
          : (onDark ? 'rgba(214, 203, 176, 0.5)' : 'rgba(150, 140, 118, 0.6)');
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = this.mode === 'lost'
        ? (onDark ? 'rgba(200, 188, 160, 0.4)' : 'rgba(170, 150, 120, 0.5)')
        : (onDark ? 'rgba(214, 203, 176, 0.65)' : 'rgba(126, 114, 90, 0.8)');
      ctx.font = '7px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, status, x + 13, y + 2.5, 1.6, 'left');

      ctx.restore();
    }
  };
})();
