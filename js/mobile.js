/* 移动端入口增强：触屏体验优化、首次点击太阳尝试进入全屏、旋屏后重算缩放 */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent =
    'html.is-mobile, html.is-mobile body { touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }' +
    'html.is-mobile img { -webkit-user-drag: none; }' +
    'html.is-mobile .devnav { display: none !important; }';
  document.head.appendChild(st);
  document.documentElement.classList.add('is-mobile');

  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  function goFull() {
    try {
      var el = document.documentElement;
      if (document.fullscreenElement) return;
      if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (err) {}
  }
  var sun = document.getElementById('sun');
  if (sun) {
    // 触屏：pointerup 时主动触发一次 click（避免 iOS/部分浏览器把首次点击当作 hover 吞掉），
    // 并且全屏放在 click 之后请求，防止先全屏引起视口缩放导致点击落空。
    sun.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse') return;
      try { sun.click(); } catch (err) {}
      goFull();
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
