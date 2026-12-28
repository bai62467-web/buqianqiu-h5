/* 开发 / 审核快捷导航（?dev=1 或 Alt+D 开关；仅开发审核用，不影响正常流程）
   用法：
   - 地址后加 ?dev=1 打开面板；按 Alt+D 可随时开关（开关状态记在 localStorage）
   - 点击任意环节直接跳到该状态；之后继续按真实流程交互
   - 默认「跳过 5s 滞留锁」+「保留 CSS 动画」，可按需切换
   - 后续新章节开发时：window.H5DevNav.add({ label: 'xxx', query: 'scene=xxx&step=yyy' })
*/
(function () {
  'use strict';
  var STORAGE_DWELL = 'h5-devnav-dwell';
  var STORAGE_ANIM = 'h5-devnav-anim';

  var STAGES = [
    { label: '开始界面', query: '' },
    { label: '第一章 · 背景介绍', query: 'scene=tomb&step=intro' },
    { label: '第一章 · 墓室模型', query: 'scene=tomb&step=model' },
    { label: '第一章 · 卜千秋印', query: 'scene=tomb&step=seal' },
    { label: '第一章 · 后山墙高亮', query: 'scene=tomb&step=wall' },
    { label: '第一章 · 后山墙入口', query: 'scene=tomb&step=wallfocus' },
    { label: '后山墙 · 壁画悬停', query: 'scene=tomb&step=wallfocus&hover=1' },
    { label: '后山墙壁画（全）· 方相氏引导', query: 'scene=tomb&step=full' },
    { label: '方相氏考释', query: 'scene=tomb&step=fxs' },
    { label: '青龙白虎引导', query: 'scene=tomb&step=ql' },
    { label: '青龙白虎考释', query: 'scene=tomb&step=ql_info' },
    { label: '辟邪打鬼入口', query: 'scene=tomb&step=ql_out' },
    { label: '辟邪打鬼 · 开场', query: 'scene=game&step=intro' },
    { label: '辟邪打鬼 · 规则', query: 'scene=game&step=rules' },
    { label: '辟邪打鬼 · 游玩', query: 'scene=game&step=play' },
    { label: '打鬼与升仙', query: 'scene=game&step=ending' },
    { label: '升仙图 · 画幅展开', query: 'scene=ascend&step=map' },
    { label: '升仙图 · 分砖（5×4）', query: 'scene=puzzle&step=intro' },
    { label: '升仙图拼图 · 拼图', query: 'scene=puzzle&step=game' },
    { label: '升仙图拼图 · 分成两张', query: 'scene=puzzle&step=split' },
    { label: '升仙图 · 动态形象', query: 'scene=puzzle&step=figure' },
    { label: '升仙图 · 尾声', query: 'scene=puzzle&step=closing' },
    { label: '结尾 · 壁画与字幕', query: 'scene=puzzle&step=finale' },
    { label: '结尾 · 月亮高亮', query: 'scene=puzzle&step=moon' },
    { label: '结束 · 月亮与夫妇', query: 'scene=puzzle&step=end' }
  ];

  var qs = window.location.search;
  var panel = null;
  var optSkipDwell = true;
  var optKeepAnim = true;
  try {
    if (localStorage.getItem(STORAGE_DWELL) === '0') optSkipDwell = false;
    if (localStorage.getItem(STORAGE_ANIM) === '0') optKeepAnim = false;
  } catch (e) {}

  function buildUrl(query) {
    var parts = [];
    if (query) parts.push(query);
    parts.push('dev=1');
    if (optKeepAnim) parts.push('real=1');
    if (!optSkipDwell) parts.push('dwell=1');
    return window.location.pathname + '?' + parts.join('&');
  }

  function currentIndex() {
    var cur = qs.replace(/^\?/, '').split('&').filter(function (p) {
      return p && !/^(dev|real|dwell)=/.test(p);
    }).join('&');
    for (var i = 0; i < STAGES.length; i++) {
      if (STAGES[i].query === cur) return i;
    }
    for (var j = 0; j < STAGES.length; j++) {
      if (STAGES[j].query && cur.indexOf(STAGES[j].query) === 0) return j;
    }
    return 0;
  }

  function go(i) {
    if (i < 0) i = 0;
    if (i >= STAGES.length) i = STAGES.length - 1;
    window.location.href = buildUrl(STAGES[i].query);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function buildList(listBox) {
    listBox.innerHTML = '';
    var cur = currentIndex();
    for (var i = 0; i < STAGES.length; i++) {
      (function (idx) {
        var b = el('button', 'devnav__item', (idx + 1) + '. ' + STAGES[idx].label);
        b.type = 'button';
        if (idx === cur) b.classList.add('is-current');
        b.addEventListener('click', function () { go(idx); });
        listBox.appendChild(b);
      })(i);
    }
  }

  function openPanel() {
    if (panel) { panel.style.display = ''; return; }
    panel = el('div', 'devnav');
    panel.id = 'devNavPanel';

    var head = el('div', 'devnav__head');
    head.appendChild(el('span', 'devnav__title', '开发/审核导航'));
    var closeBtn = el('button', 'devnav__btn', '收起 (Alt+D)');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closePanel);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var opts = el('div', 'devnav__opts');
    var lbDwell = el('label');
    var cbDwell = document.createElement('input');
    cbDwell.type = 'checkbox';
    cbDwell.checked = optSkipDwell;
    cbDwell.addEventListener('change', function () {
      optSkipDwell = cbDwell.checked;
      try { localStorage.setItem(STORAGE_DWELL, optSkipDwell ? '1' : '0'); } catch (e) {}
    });
    lbDwell.appendChild(cbDwell);
    lbDwell.appendChild(document.createTextNode('跳过 5s 滞留锁'));
    opts.appendChild(lbDwell);

    var lbAnim = el('label');
    var cbAnim = document.createElement('input');
    cbAnim.type = 'checkbox';
    cbAnim.checked = optKeepAnim;
    cbAnim.addEventListener('change', function () {
      optKeepAnim = cbAnim.checked;
      try { localStorage.setItem(STORAGE_ANIM, optKeepAnim ? '1' : '0'); } catch (e) {}
    });
    lbAnim.appendChild(cbAnim);
    lbAnim.appendChild(document.createTextNode('保留 CSS 动画'));
    opts.appendChild(lbAnim);
    panel.appendChild(opts);

    var listBox = el('div', 'devnav__grid');
    listBox.id = 'devNavList';
    panel.appendChild(listBox);
    buildList(listBox);

    var foot = el('div', 'devnav__foot');
    var prev = el('button', 'devnav__btn', '← 上一环节');
    prev.type = 'button';
    prev.addEventListener('click', function () { go(currentIndex() - 1); });
    var next = el('button', 'devnav__btn', '下一环节 →');
    next.type = 'button';
    next.addEventListener('click', function () { go(currentIndex() + 1); });
    foot.appendChild(prev);
    foot.appendChild(next);
    panel.appendChild(foot);

    panel.appendChild(el('div', 'devnav__hint',
      '跳转后按真实流程继续交互；默认跳过滞留锁、保留动画。新章节用 window.H5DevNav.add({label, query}) 追加条目。'));

    document.body.appendChild(panel);
  }

  function closePanel() {
    if (panel) panel.style.display = 'none';
  }

  function refreshList() {
    var listBox = document.getElementById('devNavList');
    if (listBox) buildList(listBox);
  }

  window.H5DevNav = {
    stages: STAGES,
    add: function (item) { STAGES.push(item); refreshList(); },
    open: openPanel,
    close: closePanel,
    go: go
  };

  document.addEventListener('keydown', function (e) {
    if (e.altKey && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      if (panel && panel.style.display !== 'none') closePanel(); else openPanel();
    }
  });

  // 仅 ?dev=1 / #dev 时自动打开；按 Alt+D 可随时开关（不在正常浏览时自动弹出）
  if (/[?&]dev=1/.test(qs) || window.location.hash === '#dev') openPanel();
})();
