(function () {
  'use strict';

  window.T = window.T || {};

  var vignetteGradient = null;

  T.draw = {
    init: function (ctx) {
      vignetteGradient = ctx.createRadialGradient(
        T.W * 0.5, T.H * 0.52, 150,
        T.W * 0.5, T.H * 0.52, 580
      );
      vignetteGradient.addColorStop(0, 'rgba(6, 6, 8, 0)');
      vignetteGradient.addColorStop(0.55, 'rgba(6, 6, 8, 0.10)');
      vignetteGradient.addColorStop(1, 'rgba(6, 6, 8, 0.72)');
    },

    roundRect: function (ctx, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r);
      ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h);
      ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
    },

    spaced: function (ctx, text, x, y, spacing, align) {
      var chars = Array.from(text);
      var widths = chars.map(function (ch) {
        return ctx.measureText(ch).width;
      });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) +
        spacing * Math.max(0, chars.length - 1);

      var cx = x;
      if (align === 'center') cx = x - total / 2;
      else if (align === 'right') cx = x - total;

      var previousAlign = ctx.textAlign;
      ctx.textAlign = 'left';
      for (var i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], cx, y);
        cx += widths[i] + spacing;
      }
      ctx.textAlign = previousAlign;
      return total;
    },

    wrapText: function (ctx, text, maxWidth) {
      var paragraphs = String(text).split('\n');
      var lines = [];

      paragraphs.forEach(function (paragraph) {
        var words = paragraph.split(/\s+/).filter(Boolean);
        if (!words.length) {
          lines.push('');
          return;
        }

        var line = words[0];
        for (var i = 1; i < words.length; i++) {
          var test = line + ' ' + words[i];
          if (ctx.measureText(test).width <= maxWidth) {
            line = test;
          } else {
            lines.push(line);
            line = words[i];
          }
        }
        lines.push(line);
      });

      return lines;
    },

    vignette: function (ctx, alpha) {
      if (!vignetteGradient) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = vignetteGradient;
      ctx.fillRect(0, 0, T.W, T.H);
      ctx.restore();
    },

    keycap: function (ctx, x, y, label, theme) {
      var size = 22;
      var dark = theme === 'dark';

      ctx.save();
      ctx.translate(x - size / 2, y - size / 2);

      T.draw.roundRect(ctx, 0, 0, size, size, 3);
      ctx.fillStyle = dark ? 'rgba(13, 14, 16, 0.9)' : 'rgba(255, 253, 246, 0.94)';
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(222, 205, 168, 0.5)' : 'rgba(150, 128, 78, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = dark ? '#e9e2d1' : '#6d5b32';
      ctx.font = '11px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, size / 2, size / 2 + 0.5);

      ctx.restore();
    }
  };
})();
