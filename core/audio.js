(function () {
  'use strict';

  window.T = window.T || {};

  var ctx = null;
  var master = null;
  var muted = false;
  var button = null;
  var drone = null;

  function refreshButton() {
    if (!button) return;
    button.textContent = muted ? 'Sound off' : 'Sound on';
    button.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }

  function ensure() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;

    if (!ctx) {
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.85;
        master.connect(ctx.destination);
      } catch (e) {
        ctx = null;
        master = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function setMuted(value) {
    muted = !!value;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.02);
    }
    refreshButton();
  }

  function toggleMute() {
    setMuted(!muted);
  }

  function bell(freq, opts) {
    if (muted) return;
    var c = ensure();
    if (!c) return;

    opts = opts || {};
    var dur = opts.dur || 1.6;
    var gain = opts.gain == null ? 0.08 : opts.gain;
    var pan = opts.pan || 0;
    var t0 = c.currentTime + (opts.delay || 0);

    var out = c.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (c.createStereoPanner) {
      var panner = c.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      out.connect(panner);
      panner.connect(master);
    } else {
      out.connect(master);
    }

    var partials = [
      [1, 1],
      [2.01, 0.32],
      [3.02, 0.1]
    ];

    partials.forEach(function (part) {
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * part[0];
      g.gain.value = part[1];
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    });
  }

  function tick(gain) {
    if (muted) return;
    var c = ensure();
    if (!c) return;

    var t0 = c.currentTime;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1500, t0);
    osc.frequency.exponentialRampToValueAtTime(700, t0 + 0.045);
    g.gain.setValueAtTime(gain == null ? 0.05 : gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + 0.08);
  }

  function thud(freq, opts) {
    if (muted) return;
    var c = ensure();
    if (!c) return;

    opts = opts || {};
    var dur = opts.dur || 0.55;
    var gain = opts.gain == null ? 0.22 : opts.gain;
    var t0 = c.currentTime + (opts.delay || 0);

    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq || 84, t0);
    osc.frequency.exponentialRampToValueAtTime((freq || 84) * 0.55, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, freq, type) {
    if (muted) return;
    var c = ensure();
    if (!c) return;

    var length = Math.max(1, Math.floor(c.sampleRate * dur));
    var buffer = c.createBuffer(1, length, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.4);
    }

    var src = c.createBufferSource();
    src.buffer = buffer;

    var filter = c.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = freq || 1200;
    filter.Q.value = 0.7;

    var g = c.createGain();
    g.gain.value = gain == null ? 0.08 : gain;

    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(c.currentTime);
  }

  function blade() {
    noise(0.22, 0.14, 3600, 'bandpass');
    bell(2100, { dur: 0.5, gain: 0.022 });
  }

  function setDrone(on) {
    if (on) {
      if (drone || muted) return;
      var c = ensure();
      if (!c) return;

      var g = c.createGain();
      g.gain.value = 0;
      g.connect(master);

      var o1 = c.createOscillator();
      var o2 = c.createOscillator();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.value = 52;
      o2.frequency.value = 52.7;

      var lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 180;

      o1.connect(lp);
      o2.connect(lp);
      lp.connect(g);
      o1.start();
      o2.start();
      g.gain.linearRampToValueAtTime(0.028, c.currentTime + 2.5);

      drone = { g: g, o1: o1, o2: o2 };
    } else if (drone) {
      var c2 = ensure();
      var d = drone;
      drone = null;
      if (!c2) return;
      var now = c2.currentTime;
      d.g.gain.cancelScheduledValues(now);
      d.g.gain.setValueAtTime(d.g.gain.value, now);
      d.g.gain.linearRampToValueAtTime(0, now + 1.2);
      d.o1.stop(now + 1.3);
      d.o2.stop(now + 1.3);
    }
  }

  T.audio = {
    ensure: ensure,
    setMuted: setMuted,
    toggleMute: toggleMute,
    bell: bell,
    tick: tick,
    thud: thud,
    noise: noise,
    blade: blade,
    drone: setDrone,

    bind: function (btn) {
      button = btn;
      refreshButton();
      if (!button) return;
      button.addEventListener('click', function () {
        ensure();
        toggleMute();
      });
    }
  };
})();
