(function () {
  'use strict';

  window.T = window.T || {};

  T.input = {
    down: Object.create(null),
    pressed: Object.create(null),
    clicked: false,
    clickX: 0,
    clickY: 0,
    pointerDown: false,

    init: function (canvas) {
      var self = this;

      window.addEventListener('keydown', function (e) {
        if (e.code === 'Space' || e.code.indexOf('Arrow') === 0) {
          e.preventDefault();
        }
        if (e.repeat) return;

        self.down[e.code] = true;
        self.pressed[e.code] = true;
        if (T.audio) T.audio.ensure();
      });

      window.addEventListener('keyup', function (e) {
        self.down[e.code] = false;
      });

      window.addEventListener('blur', function () {
        self.down = Object.create(null);
        self.pointerDown = false;
      });

      canvas.addEventListener('pointerdown', function (e) {
        var rect = canvas.getBoundingClientRect();
        self.clickX = (e.clientX - rect.left) * (T.W / rect.width);
        self.clickY = (e.clientY - rect.top) * (T.H / rect.height);
        self.clicked = true;
        self.pointerDown = true;
        if (T.audio) T.audio.ensure();
      });

      window.addEventListener('pointerup', function () {
        self.pointerDown = false;
      });
    },

    isDown: function (code) {
      return !!this.down[code];
    },

    wasPressed: function (code) {
      return !!this.pressed[code];
    },

    consume: function (code) {
      if (this.pressed[code]) {
        delete this.pressed[code];
        return true;
      }
      return false;
    },

    clearPressed: function () {
      this.pressed = Object.create(null);
      this.clicked = false;
    },

    endFrame: function () {
      this.pressed = Object.create(null);
      this.clicked = false;
    }
  };
})();
