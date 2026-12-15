(function () {
  'use strict';

  window.T = window.T || {};

  function overlaps(a, b) {
    return a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;
  }

  function blocked(x, y, w, h, solids) {
    var box = { x: x - w / 2, y: y - h / 2, w: w, h: h };
    for (var i = 0; i < solids.length; i++) {
      if (overlaps(box, solids[i])) return true;
    }
    return false;
  }

  T.Player = function (x, y, opts) {
    opts = opts || {};
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 14;
    this.speed = opts.speed || 170;
    this.walk = 0;
    this.moving = false;
  };

  T.Player.prototype.update = function (dt, solids, bounds) {
    var dx = 0;
    var dy = 0;

    if (T.input.isDown('KeyA') || T.input.isDown('ArrowLeft')) dx -= 1;
    if (T.input.isDown('KeyD') || T.input.isDown('ArrowRight')) dx += 1;
    if (T.input.isDown('KeyW') || T.input.isDown('ArrowUp')) dy -= 1;
    if (T.input.isDown('KeyS') || T.input.isDown('ArrowDown')) dy += 1;

    if (dx && dy) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }

    this.moving = !!(dx || dy);

    if (dx) {
      var nx = this.x + dx * this.speed * dt;
      if (!blocked(nx, this.y, this.w, this.h, solids)) {
        this.x = nx;
      }
    }

    if (dy) {
      var ny = this.y + dy * this.speed * dt;
      if (!blocked(this.x, ny, this.w, this.h, solids)) {
        this.y = ny;
      }
    }

    if (bounds) {
      this.x = Math.max(bounds.left + this.w / 2, Math.min(bounds.right - this.w / 2, this.x));
      this.y = Math.max(bounds.top + this.h / 2, Math.min(bounds.bottom - this.h / 2, this.y));
    }

    this.walk += dt * (this.moving ? 9 : 2.2);
  };

  T.Player.prototype.draw = function (ctx) {
    var bob = Math.sin(this.walk) * (this.moving ? 1.3 : 0.35);

    ctx.save();
    ctx.translate(this.x, this.y + bob);

    ctx.fillStyle = 'rgba(32, 27, 17, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    var legOffset = this.moving ? Math.sin(this.walk) * 2.5 : 0;

    ctx.fillStyle = '#23272d';
    ctx.fillRect(-7 + legOffset, -13, 5, 14);
    ctx.fillRect(2 - legOffset, -13, 5, 14);

    ctx.fillStyle = '#15171b';
    ctx.fillRect(-8 + legOffset, 0, 6, 3);
    ctx.fillRect(2 - legOffset, 0, 6, 3);

    ctx.fillStyle = '#2c313a';
    T.draw.roundRect(ctx, -11, -35, 22, 27, 5);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -31);
    ctx.lineTo(0, -10);
    ctx.stroke();

    ctx.fillStyle = '#353b45';
    T.draw.roundRect(ctx, -14, -33, 5, 19, 2.5);
    ctx.fill();
    T.draw.roundRect(ctx, 9, -33, 5, 19, 2.5);
    ctx.fill();

    ctx.fillStyle = '#c9a44c';
    ctx.beginPath();
    ctx.arc(-11.5, -15.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d9c3a7';
    ctx.beginPath();
    ctx.arc(0, -42, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2a2622';
    ctx.beginPath();
    ctx.arc(0, -43.5, 7.6, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ece8de';
    ctx.beginPath();
    ctx.moveTo(-5, -37);
    ctx.lineTo(0, -33.5);
    ctx.lineTo(5, -37);
    ctx.lineTo(4, -34.5);
    ctx.lineTo(0, -31.5);
    ctx.lineTo(-4, -34.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };
})();
