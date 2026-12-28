/* 自适应增强（PC 与移动端同一入口 index.html 都加载本文件）：
   - 仅触屏/手机设备启用移动端行为；PC 上本文件基本不改变原有体验
   - 移动端：触屏体验优化、防下拉刷新/页面回弹、「点太阳开始」在 pointerdown 直接触发 enterNext
   - 不再请求全屏（全屏会改视口尺寸导致舞台重排 / 点击失效 / 页面横跳）
*/
(function () {
  'use strict';

  function detectTouch() {
    var ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile|HarmonyOS|Windows Phone|MicroMessenger/i.test(ua)) return true;
    try {
      return window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches;
    } catch (e) { return false; }
  }
  var IS_TOUCH = detectTouch();

  if (IS_TOUCH) {
    var st = document.createElement('style');
    st.textContent =
      'html.is-mobile, html.is-mobile body { position: fixed; inset: 0; width: 100%; height: 100%; overflow: hidden;' +
      ' overscroll-behavior: none; touch-action: none; -webkit-user-select: none; user-select: none;' +
      ' -webkit-tap-highlight-color: transparent; }' +
      'html.is-mobile img { -webkit-user-drag: none; }' +
      'html.is-mobile .devnav { display: none !important; }' +
      'html.is-mobile #sun { touch-action: manipulation; cursor: pointer; }';
    document.head.appendChild(st);
    document.documentElement.classList.add('is-mobile');
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // 防下拉刷新 / 页面整体滚动（应用内交互都用 pointer 事件，不受影响）
    document.addEventListener('touchmove', function (e) {
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  }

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
  if (sun && IS_TOUCH) {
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

  // 竖屏提示只对触屏设备生效（PC 窄窗口不显示）
  var rh = document.getElementById('rotateHint');
  function forceOrientation() {
    if (!rh || !IS_TOUCH) return;
    var portrait = window.innerHeight > window.innerWidth;
    rh.hidden = !portrait;
  }
  if (IS_TOUCH) {
    forceOrientation();
    window.addEventListener('resize', forceOrientation);
    window.addEventListener('orientationchange', function () {
      setTimeout(forceOrientation, 200);
      setTimeout(forceOrientation, 600);
    });
  }
})();
