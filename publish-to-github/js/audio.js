(function (Tudi) {
  'use strict';

  var KEY = 'tudi.sound';
  var ctx = null;
  var on = false;
  var bed = null;

  function readDevice() {
    try { return localStorage.getItem(KEY) === 'on'; }
    catch (err) { return false; }
  }

  function ensure() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep(freq, dur, type, peak) {
    var ac = ensure();
    if (!ac) return;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ac.destination);
    var now = ac.currentTime;
    var top = peak || 0.05;
    gain.gain.exponentialRampToValueAtTime(top, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function react(name) {
    if (!Tudi.cast || !Tudi.cast.pose) return;
    if (name === 'ok' || name === 'win') Tudi.cast.pose('cheer');
    else if (name === 'bad') Tudi.cast.pose('flop');
    else if (name === 'combo') Tudi.cast.pose('combo');
  }

  function stopBed() {
    if (!bed) return;
    bed.nodes.forEach(function (node) {
      try { if (node.stop) node.stop(); } catch (err) { /* already stopped */ }
    });
    clearInterval(bed.timer);
    bed = null;
  }

  function startBed() {
    var ac = ensure();
    if (!ac || bed) return;
    var master = ac.createGain();
    master.gain.value = 0.035;
    master.connect(ac.destination);
    var nodes = [master];
    function tone(freq, type, gainValue) {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = gainValue;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      nodes.push(osc, gain);
    }
    tone(196, 'sine', 0.35);
    tone(247, 'triangle', 0.18);
    tone(294, 'sine', 0.12);
    var lfo = ac.createOscillator();
    var lfoGain = ac.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
    nodes.push(lfo);
    bed = { nodes: nodes, timer: null };
    bed.timer = setInterval(function () {
      if (!on || !bed) return;
      beep(392, 0.06, 'sine', 0.02);
    }, 2100);
  }

  function apply(next) {
    on = !!next;
    if (on) {
      ensure();
      startBed();
    } else stopBed();
  }

  Tudi.audio = {
    enabled: function () { return on; },
    bind: function (player) {
      apply(player ? !!player.sound : readDevice());
    },
    setEnabled: function (next) {
      apply(next);
      try { localStorage.setItem(KEY, next ? 'on' : 'off'); }
      catch (err) { /* private mode */ }
    },
    play: function (name) {
      react(name);
      try {
        if (navigator.vibrate) navigator.vibrate(name === 'bad' || name === 'wrong' ? 28 : 12);
      } catch (err) {}
      if (!on) return;
      if (name === 'tap') beep(520, 0.07, 'sine');
      else if (name === 'bad' || name === 'wrong') beep(170, 0.18, 'triangle');
      else if (name === 'countdown') beep(660, 0.08, 'square', 0.03);
      else if (name === 'combo') {
        beep(520, 0.08, 'sine');
        setTimeout(function () { beep(780, 0.1, 'sine'); }, 80);
        setTimeout(function () { beep(1040, 0.14, 'sine'); }, 160);
      } else if (name === 'ok' || name === 'correct') {
        beep(660, 0.09, 'sine');
        setTimeout(function () { beep(880, 0.12, 'sine'); }, 90);
      } else if (name === 'win' || name === 'finale') {
        [523, 659, 784, 1046].forEach(function (freq, i) {
          setTimeout(function () { if (on) beep(freq, 0.13, 'sine'); }, i * 110);
        });
      }
    }
  };
})(window.Tudi = window.Tudi || {});
