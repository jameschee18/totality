(function () {
  'use strict';

  window.T = window.T || {};

  T.W = 960;
  T.H = 540;
  T.scenes = {};

  var canvas = null;
  var ctx = null;
  var current = null;
  var currentId = '';
  var transition = null;
  var lastTime = 0;
  var started = false;

  T.register = function (id, scene) {
    T.scenes[id] = scene;
  };

  T.sceneId = function () {
    return currentId;
  };

  T.isTransitioning = function () {
    return !!transition;
  };

  function setScene(id, params) {
    var next = T.scenes[id];
    if (!next) {
      console.error('Totality: unknown scene "' + id + '"');
      return;
    }
    if (current && current.exit) current.exit();
    current = next;
    currentId = id;
    if (current.enter) current.enter(params || {});
    T.input.clearPressed();
  }

  T.start = function () {
    if (started) return;
    started = true;

    canvas = document.getElementById('game');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = T.W * dpr;
    canvas.height = T.H * dpr;

    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    T.canvas = canvas;
    T.ctx = ctx;

    T.input.init(canvas);
    T.audio.bind(document.getElementById('mute'));
    T.draw.init(ctx);

    setScene('title');
    transition = { phase: 'in', t: 0, dur: 0.7, to: null, params: null };

    lastTime = performance.now();
    requestAnimationFrame(frame);
  };

  T.go = function (id, params) {
    if (transition) return;
    transition = {
      phase: 'out',
      t: 0,
      dur: 0.5,
      to: id,
      params: params || {}
    };
  };

  function update(dt) {
    if (T.input.consume('KeyM')) T.audio.toggleMute();

    if (transition) {
      transition.t += dt;
      if (transition.phase === 'out' && transition.t >= transition.dur) {
        var to = transition.to;
        var params = transition.params;
        setScene(to, params);
        transition = { phase: 'in', t: 0, dur: 0.5, to: null, params: null };
      } else if (transition.phase === 'in' && transition.t >= transition.dur) {
        transition = null;
      }
      T.ui.update(dt);
      return;
    }

    if (T.ui.open) {
      if (T.input.consume('KeyE') || T.input.consume('Space') || T.input.consume('Enter')) {
        T.ui.advance();
      }
    }

    T.ui.update(dt);
    if (current && current.update) current.update(dt);
  }

  function draw() {
    ctx.clearRect(0, 0, T.W, T.H);

    if (current && current.draw) current.draw(ctx);
    T.ui.draw(ctx);

    if (transition) {
      var p = Math.min(1, transition.t / transition.dur);
      var alpha = transition.phase === 'out' ? p : 1 - p;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, T.W, T.H);
      ctx.restore();
    }
  }

  function frame(now) {
    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.05) dt = 0.05;

    update(dt);
    draw();
    T.input.endFrame();

    requestAnimationFrame(frame);
  }
})();
