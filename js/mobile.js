/* 移动端入口增强：触屏体验优化、可靠的「点太阳开始」、旋屏后重算缩放
   注意：不再在开始点击时请求全屏——全屏会改变视口尺寸导致舞台重排、点击失效/页面横跳 */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent =
    'html.is-mobile, html.is-mobile body { touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }' +
    'html.is-mobile img { -webkit-user-drag: none; }' +
    'html.is-mobile .devnav { display: none !important; }' +
    'html.is-mobile #sun { touch-action: manipulation; cursor: pointer; }';
  document.head.appendChild(st);
  document.documentElement.classList.add('is-mobile');

  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  var sun = document.getElementById('sun');
  function startFromTouch() {
    // 直接调用 main.js 暴露的 enterNext（内部有 entering 幂等保护），
    // 不再依赖 click 是否被浏览器派发、也不会被 :hover 首次点击吞掉
    if (typeof window.__H5_enterNext === 'function') {
      window.__H5_enterNext();
    } else if (sun) {
      try { sun.click(); } catch (err) {}
    }
  }
  if (sun) {
    // 触屏在按下瞬间就触发（响应更快，且在任何视口变化之前执行）
    sun.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      startFromTouch();
    }, { passive: true });
    // 老浏览器可能没有 PointerEvent，用 touchend 兜底
    sun.addEventListener('touchend', function () {
      if (window.PointerEvent) return;
      startFromTouch();
    }, { passive: true });
  }

  window.addEventListener('orientationchange', function () {
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 350);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () {
      window.dispatchEvent(new Event('resize'));
    });
  }

  // 移动端入口：竖屏一律显示「请横屏阅览」提示（不依赖 UA 判断）
  var rh = document.getElementById('rotateHint');
  function forceOrientation() {
    if (!rh) return;
    var portrait = window.innerHeight > window.innerWidth;
    rh.hidden = !portrait;
  }
  forceOrientation();
  window.addEventListener('resize', forceOrientation);
  window.addEventListener('orientationchange', function () {
    setTimeout(forceOrientation, 200);
    setTimeout(forceOrientation, 600);
  });
})();
