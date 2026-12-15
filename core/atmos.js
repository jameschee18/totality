(function () {
  'use strict';

  window.T = window.T || {};

  T.atmos = {
    streaks: function (count, w, h, opts) {
      opts = opts || {};
      var out = [];
      for (var i = 0; i < count; i++) {
        out.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 6 + Math.random() * 12,
          speed: 14 + Math.random() * 30,
          drift: -3 + Math.random() * 6,
          alpha: 0.08 + Math.random() * 0.24
        });
      }
      return out;
    },

    haze: function (count, w, h) {
      var out = [];
      for (var i = 0; i < count; i++) {
        out.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 18 + Math.random() * 52,
          vx: 3 + Math.random() * 7,
          vy: -2 + Math.random() * 4,
          alpha: 0.015 + Math.random() * 0.04
        });
      }
      return out;
    },

    update: function (list, dt, w, h) {
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        p.x += (p.drift || p.vx || 0) * dt;
        p.y += (p.speed || p.vy || 0) * dt;
        if (p.y > h + 20) p.y = -20;
        if (p.y < -40) p.y = h + 20;
        if (p.x > w + 60) p.x = -60;
        if (p.x < -60) p.x = w + 60;
      }
    },

    drawStreaks: function (ctx, list, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.drift * 0.3, p.y + p.len);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawHaze: function (ctx, list, color) {
      ctx.save();
      ctx.fillStyle = color;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };
})();
