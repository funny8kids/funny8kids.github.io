/* ==========================================================================
   器物志 — sound. Everything is synthesised with WebAudio: no samples shipped.

   The museum is quiet by default. Sound only exists after the visitor turns it
   on, and it never plays while the tab is hidden.
   ========================================================================== */
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var enabled = false;

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (e) {
      return false;
    }
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    var len = Math.floor(ctx.sampleRate * 1.2);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function env(node, peak, attack, decay) {
    var t = ctx.currentTime;
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  function burst(opts) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    var filter = ctx.createBiquadFilter();
    filter.type = opts.type || 'bandpass';
    filter.frequency.value = opts.freq;
    filter.Q.value = opts.q || 1;
    var gain = ctx.createGain();
    env(gain, opts.peak, opts.attack || 0.004, opts.decay);
    src.connect(filter).connect(gain).connect(master);
    src.start(ctx.currentTime, Math.random() * 0.8);
    src.stop(ctx.currentTime + (opts.attack || 0.004) + opts.decay + 0.05);
  }

  function tone(opts) {
    var osc = ctx.createOscillator();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq, ctx.currentTime);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, ctx.currentTime + opts.decay);
    var gain = ctx.createGain();
    env(gain, opts.peak, opts.attack || 0.003, opts.decay);
    osc.connect(gain).connect(master);
    osc.start();
    osc.stop(ctx.currentTime + (opts.attack || 0.003) + opts.decay + 0.05);
  }

  var api = {
    get enabled() { return enabled; },

    set: function (on) {
      if (on && !ensure()) return false;
      enabled = !!on;
      if (!ctx) return enabled;
      if (enabled && ctx.state === 'suspended') ctx.resume();
      master.gain.setTargetAtTime(enabled ? 0.5 : 0, ctx.currentTime, 0.06);
      return enabled;
    },

    /* drawer sliding on its runners; v is 0..1 */
    slide: function (v) {
      if (!enabled) return;
      burst({ freq: 520 + v * 500, q: 0.9, peak: 0.05 + v * 0.12, decay: 0.11 });
    },

    /* drawer reaching its stop */
    thunk: function () {
      if (!enabled) return;
      tone({ freq: 96, to: 58, peak: 0.34, decay: 0.16 });
      burst({ type: 'lowpass', freq: 380, q: 0.6, peak: 0.12, decay: 0.07 });
    },

    /* a card or a page being turned */
    paper: function () {
      if (!enabled) return;
      burst({ type: 'highpass', freq: 2600, q: 0.5, peak: 0.07, attack: 0.01, decay: 0.13 });
    },

    /* glass, used sparingly */
    glass: function () {
      if (!enabled) return;
      tone({ freq: 1480, peak: 0.06, decay: 0.5 });
      tone({ freq: 2217, peak: 0.03, decay: 0.36 });
    }
  };

  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    else if (enabled) master.gain.setTargetAtTime(0.5, ctx.currentTime, 0.08);
  });

  window.CabinetSound = api;
})();
