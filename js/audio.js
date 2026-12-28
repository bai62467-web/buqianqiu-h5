/* 背景音乐（BGM）管理
   - 音乐：assets/audio/bgm.mp3（由 assets/audio/bgm.js 以 base64 内嵌，file:// 下也能用 WebAudio 解码）
   - 循环：WebAudio 解码后在末尾/开头做 4s 等功率交叉淡化，生成无缝循环 buffer（loop=true），结尾与开头自然衔接
   - 浏览器自动播放策略：首次 pointerdown / keydown 后启动并淡入，循环播放
   - 若 WebAudio 解码不可用，自动退回 <audio src="bgm.mp3" loop> 播放
*/
(function () {
  'use strict';
  var BGM_SRC = 'assets/audio/bgm.mp3';
  var BGM_JS = 'assets/audio/bgm.js';
  var BGM_VOLUME = 0.42;
  var CROSSFADE_SEC = 4.0;

  var ctx = null, sourceNode = null, gainNode = null, loopBuffer = null;
  var started = false, loading = false, broken = false;
  var fallbackAudio = null;

  function loadScript(src, ok, fail) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = fail;
    document.head.appendChild(s);
  }

  // 把整首曲子首尾交叉淡化：尾巴淡出同时开头淡入 → 循环回到起点时无缝自然
  function makeSeamlessLoop(audioCtx, buffer) {
    var sr = buffer.sampleRate;
    var ch = buffer.numberOfChannels;
    var total = buffer.length;
    var C = Math.min(Math.floor(CROSSFADE_SEC * sr), Math.floor(total / 4));
    var outLen = total - C;
    var out = audioCtx.createBuffer(ch, outLen, sr);
    for (var c = 0; c < ch; c++) {
      var src = buffer.getChannelData(c);
      var dst = out.getChannelData(c);
      for (var i = 0; i < C; i++) {
        var t = i / C;
        var outGain = Math.cos(t * Math.PI / 2);
        var inGain = Math.sin(t * Math.PI / 2);
        dst[i] = src[total - C + i] * outGain + src[i] * inGain;
      }
      for (var j = C; j < outLen; j++) dst[j] = src[j];
    }
    return out;
  }

  function startFallback() {
    if (started || broken) return;
    try {
      if (!fallbackAudio) {
        fallbackAudio = new Audio(BGM_SRC);
        fallbackAudio.loop = true;
        fallbackAudio.preload = 'auto';
        fallbackAudio.volume = 0;
      }
      var pr = fallbackAudio.play();
      if (pr && pr.then) {
        pr.then(function () {
          var from = fallbackAudio.volume, t0 = performance.now();
          (function step() {
            var k = Math.min(1, (performance.now() - t0) / 1400);
            fallbackAudio.volume = from + (BGM_VOLUME - from) * k;
            if (k < 1) requestAnimationFrame(step);
          })();
        });
        pr.catch(function () { started = false; });
      }
      started = true;
    } catch (e) { started = false; }
  }

  function startWebAudio() {
    if (started || loading || broken) return;
    loading = true;
    function begin() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw new Error('no WebAudio');
        ctx = ctx || new AC();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        var b64 = window.__BGM_B64__;
        if (!b64) throw new Error('no bgm data');
        var bin = atob(b64);
        var len = bin.length;
        var buf = new Uint8Array(len);
        for (var i = 0; i < len; i++) buf[i] = bin.charCodeAt(i);
        ctx.decodeAudioData(buf.buffer, function (decoded) {
          try {
            loopBuffer = makeSeamlessLoop(ctx, decoded);
            sourceNode = ctx.createBufferSource();
            sourceNode.buffer = loopBuffer;
            sourceNode.loop = true;
            gainNode = ctx.createGain();
            gainNode.gain.value = 0;
            sourceNode.connect(gainNode);
            gainNode.connect(ctx.destination);
            sourceNode.start(0);
            var now = ctx.currentTime;
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(0.0001, now);
            gainNode.gain.exponentialRampToValueAtTime(Math.max(0.001, BGM_VOLUME), now + 1.4);
            started = true;
            loading = false;
          } catch (e2) { loading = false; startFallback(); }
        }, function () {
          loading = false;
          startFallback();
        });
      } catch (e) {
        loading = false;
        startFallback();
      }
    }
    if (window.__BGM_B64__) begin();
    else loadScript(BGM_JS, begin, function () { loading = false; startFallback(); });
  }

  function onFirstGesture() {
    startWebAudio();
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  }
  window.addEventListener('pointerdown', onFirstGesture, true);
  window.addEventListener('keydown', onFirstGesture, true);

  window.H5Audio = {
    startBgm: startWebAudio,
    setBgmVolume: function (v) {
      BGM_VOLUME = v;
      if (gainNode && ctx) {
        try { gainNode.gain.setTargetAtTime(Math.max(0.001, v), ctx.currentTime, 0.15); } catch (e) {}
      }
      if (fallbackAudio) fallbackAudio.volume = v;
    }
  };
})();
