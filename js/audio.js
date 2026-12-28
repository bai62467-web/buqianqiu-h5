/* 背景音乐（BGM）管理（低内存流式双缓冲交叉淡化循环，移动端/PC 通用）
   - 音乐：assets/audio/bgm.mp3（直接流式播放，不再整首解码成 AudioBuffer，避免手机内存不足导致页面刷新重置）
   - 循环：两个 <audio> 交替播放；当前曲目剩余约 4s 时开始播放下一遍并从 0s 起等功率交叉淡化，
           尾音淡出的同时开头淡入 —— 结尾与开头自然衔接
   - 浏览器自动播放策略：首次 pointerdown / keydown 时启动并淡入，循环播放
*/
(function () {
  'use strict';
  var BGM_SRC = 'assets/audio/bgm.mp3';
  var BGM_VOLUME = 0.42;
  var CROSSFADE_SEC = 4.0;

  var a = new Audio(BGM_SRC);
  var b = new Audio(BGM_SRC);
  [a, b].forEach(function (el) {
    el.preload = 'auto';
    el.loop = false;
    el.volume = 0;
  });

  var active = a, idle = b;
  var started = false, crossfading = false;
  var watchdog = null;

  function ramp(el, from, to, ms, done) {
    var t0 = performance.now();
    (function step() {
      var k = Math.min(1, (performance.now() - t0) / ms);
      try { el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (e) {}
      if (k < 1) requestAnimationFrame(step);
      else if (done) done();
    })();
  }

  function startCrossfade() {
    if (crossfading || !started) return;
    crossfading = true;
    var cur = active, nxt = idle;
    try { nxt.pause(); nxt.currentTime = 0; } catch (e) {}
    nxt.volume = 0;
    try {
      var pr = nxt.play();
      if (pr && pr.catch) pr.catch(function () { crossfading = false; });
    } catch (e) { crossfading = false; return; }
    var t0 = performance.now();
    (function step() {
      var k = Math.min(1, (performance.now() - t0) / (CROSSFADE_SEC * 1000));
      try {
        // 等功率交叉淡化：尾巴 cos 淡出，开头 sin 淡入
        cur.volume = BGM_VOLUME * Math.cos(k * Math.PI / 2);
        nxt.volume = BGM_VOLUME * Math.sin(k * Math.PI / 2);
      } catch (e) {}
      if (k < 1) {
        requestAnimationFrame(step);
      } else {
        try { cur.pause(); cur.currentTime = 0; cur.volume = 0; } catch (e) {}
        active = nxt;
        idle = cur;
        crossfading = false;
      }
    })();
  }

  function startBgm() {
    if (started) return;
    started = true;
    try {
      active.currentTime = 0;
      active.volume = 0;
      // 顺手解锁第二个音频元素（iOS 要求每个 audio 都要在用户手势里播放过才允许后续 play）
      try {
        idle.volume = 0;
        var pIdle = idle.play();
        if (pIdle && pIdle.then) {
          pIdle.then(function () {
            try { idle.pause(); idle.currentTime = 0; } catch (e) {}
          }).catch(function () {});
        }
      } catch (e) {}
      var pr = active.play();
      if (pr && pr.then) {
        pr.then(function () { ramp(active, 0, BGM_VOLUME, 1400); });
        pr.catch(function () { started = false; });
      } else {
        ramp(active, 0, BGM_VOLUME, 1400);
      }
    } catch (e) { started = false; }
  }

  function onFirstGesture() {
    startBgm();
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  }
  window.addEventListener('pointerdown', onFirstGesture, true);
  window.addEventListener('keydown', onFirstGesture, true);

  // 每 200ms 检查一次：当前曲目剩余 ≤ 交叉淡化时长就开始下一遍的无缝衔接
  watchdog = setInterval(function () {
    if (!started || crossfading) return;
    var d = active.duration;
    if (!d || isNaN(d) || !isFinite(d)) return;
    if (active.currentTime >= d - CROSSFADE_SEC) startCrossfade();
  }, 200);

  window.H5Audio = {
    startBgm: startBgm,
    setBgmVolume: function (v) {
      BGM_VOLUME = Math.max(0, Math.min(1, v));
      if (started && !crossfading) {
        try { active.volume = BGM_VOLUME; } catch (e) {}
      }
    }
  };
})();
