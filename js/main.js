(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var sun = document.getElementById('sun');
  var entering = false;

  /* ---------- 1920x1080 舞台等比缩放，适配任意屏幕 ---------- */
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    window.__STAGE_SCALE__ = s;
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);

  /* ---------- 端口判断：触屏/手机端常驻太阳悬浮金光引导 ---------- */
  function isMobileLike() {
    var ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile|HarmonyOS|Windows Phone|MicroMessenger/i.test(ua)) return true;
    try {
      if (window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches) return true;
    } catch (e) { }
    return false;
  }
  var touchLike = false;
  try {
    touchLike = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  } catch (e) { touchLike = false; }
  if (touchLike || isMobileLike()) {
    sun.classList.add('is-touch');
  }

  /* ---------- 手机端强制横屏：竖屏时全屏提示且不可阅览 ---------- */
  var rotateHint = document.getElementById('rotateHint');
  function checkOrientation() {
    if (!rotateHint) return;
    var portrait = window.innerHeight > window.innerWidth;
    rotateHint.hidden = !(isMobileLike() && portrait);
  }
  checkOrientation();
  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', function () {
    setTimeout(checkOrientation, 150);
    setTimeout(checkOrientation, 600);
  });

  /* ---------- 进入下一界面 ---------- */
  function enterNext() {
    if (entering) return;
    entering = true;
    stage.classList.add('is-entering');
    window.dispatchEvent(new CustomEvent('h5:start-enter'));

    // 红日转场铺满后，交由 chapter.js 显示墓室模型展示
    setTimeout(function () {
      window.dispatchEvent(new CustomEvent('h5:enter-chapter'));
    }, 1050);
  }

  // 暴露给移动端入口（m.html）直接触发，避免部分移动浏览器触摸/全屏导致 click 丢失
  window.__H5_enterNext = enterNext;
  sun.addEventListener('click', enterNext);
  sun.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      enterNext();
    }
  });

  /* ---------- 调试/演示：?demo=hover 强制展示太阳悬停态；?demo=enter 自动触发点击转场 ---------- */
  if (/[?&]demo=hover/.test(window.location.search)) {
    sun.classList.add('is-hover');
  }
  if (/[?&]demo=touch/.test(window.location.search)) {
    sun.classList.add('is-touch');
  }
  if (/[?&]demo=enter/.test(window.location.search)) {
    setTimeout(enterNext, 1500);
  }
})();
