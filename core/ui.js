(function () {
  'use strict';

  window.T = window.T || {};

  var BOX_W = 780;
  var BOX_X = (T.W - BOX_W) / 2;
  var BOX_BOTTOM = 26;
  var PAD_X = 28;
  var PAD_Y = 22;

  T.ui = {
    open: false,
    pages: null,
    index: 0,
    t: 0,

    show: function (pages) {
      if (typeof pages === 'string') pages = [pages];
      if (!Array.isArray(pages) || !pages.length) return;

      this.pages = pages;
      this.index = 0;
      this.open = true;
      this.t = 0;
    },

    advance: function () {
      if (!this.open) return;
      this.index++;
      if (this.index >= this.pages.length) {
        this.open = false;
        this.pages = null;
        this.index = 0;
        this.t = 0;
      }
    },

    close: function () {
      this.open = false;
      this.pages = null;
      this.index = 0;
      this.t = 0;
    },

    update: function (dt) {
      if (this.open) this.t = Math.min(1, this.t + dt / 0.14);
    },

    draw: function (ctx) {
      if (!this.open || !this.pages) return;

      var page = this.pages[this.index];
      ctx.save();
      ctx.globalAlpha = this.t;

      ctx.font = '19px Georgia, "Times New Roman", serif';
      var lines = T.draw.wrapText(ctx, page, BOX_W - PAD_X * 2);
      var lineHeight = 27;
      var boxH = Math.max(94, PAD_Y * 2 + lines.length * lineHeight + 10);
      var boxY = T.H - BOX_BOTTOM - boxH;

      T.draw.roundRect(ctx, BOX_X, boxY, BOX_W, boxH, 2);
      ctx.fillStyle = 'rgba(10, 11, 13, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 199, 162, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(201, 168, 96, 0.4)';
      ctx.fillRect(BOX_X + 12, boxY + PAD_Y + 2, 1, lines.length * lineHeight - 6);

      ctx.fillStyle = '#ece7da';
      ctx.font = '19px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      for (var i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], BOX_X + PAD_X, boxY + PAD_Y + 20 + i * lineHeight);
      }

      var promptAlpha = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(performance.now() / 420));
      ctx.globalAlpha = this.t * promptAlpha;
      T.draw.keycap(ctx, BOX_X + BOX_W - 27, boxY + boxH - 23, 'E', 'dark');

      ctx.restore();
    }
  };
})();
