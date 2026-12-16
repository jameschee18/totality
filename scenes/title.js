(function () {
  'use strict';

  window.T = window.T || {};

  T.register('title', {
    enter: function () {
      this.t = 0;
      this.starting = false;
      if (T.hud) T.hud.reset();
      if (T.audio) T.audio.drone(false);
    },

    update: function (dt) {
      this.t += dt;

      if (this.starting) return;
      if (T.input.consume('Enter') || T.input.consume('Space') || T.input.consume('KeyE')) {
        this.starting = true;
        T.audio.bell(523.25, { dur: 2.4, gain: 0.055 });
        T.go('solis');
      }
    },

    draw: function (ctx) {
      var bg = ctx.createLinearGradient(0, 0, 0, T.H);
      bg.addColorStop(0, '#101216');
      bg.addColorStop(1, '#07080a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, T.W, T.H);

      var cx = T.W / 2;
      var cy = 244;

      var glow = ctx.createRadialGradient(cx, cy, 90, cx, cy, 320);
      glow.addColorStop(0, 'rgba(218, 201, 158, 0.05)');
      glow.addColorStop(0.5, 'rgba(218, 201, 158, 0.02)');
      glow.addColorStop(1, 'rgba(218, 201, 158, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, T.W, T.H);

      ctx.save();
      ctx.strokeStyle = 'rgba(228, 217, 188, 0.13)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 206, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(228, 217, 188, 0.05)';
      ctx.beginPath();
      ctx.arc(cx, cy, 214, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.textBaseline = 'alphabetic';

      ctx.fillStyle = 'rgba(190, 168, 118, 0.78)';
      ctx.font = '9px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'THE REGISTRY OF POSITION', cx, 172, 4, 'center');

      ctx.fillStyle = '#ece6d8';
      ctx.font = '600 58px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'TOTALITY', cx, 260, 14, 'center');

      ctx.fillStyle = 'rgba(205, 194, 168, 0.25)';
      ctx.fillRect(cx - 100, 284, 200, 1);

      ctx.fillStyle = '#8b867c';
      ctx.font = 'italic 16px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText('A story of the wall, on the day of the eclipse', cx, 312);

      var pulse = 0.4 + 0.35 * (0.5 + 0.5 * Math.sin(this.t * 2.1));
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#d8cfba';
      ctx.font = '10px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'PRESS ENTER', cx, 422, 3.5, 'center');
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(235, 228, 212, 0.2)';
      ctx.font = '10px Georgia, "Times New Roman", serif';
      T.draw.spaced(ctx, 'WASD / ARROWS TO WALK   ·   E TO LOOK   ·   M TO MUTE', cx, 506, 2, 'center');

      T.draw.vignette(ctx, 0.9);
    }
  });
})();
