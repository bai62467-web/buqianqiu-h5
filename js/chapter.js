/* 第一章：墓室模型展示（three.js r128） */
(function () {
  'use strict';

  /* ---------- DOM ---------- */
  var stage = document.getElementById('stage');
  var sceneTomb = document.getElementById('sceneTomb');
  var tombIntro = document.getElementById('tombIntro');
  var introContinue = document.getElementById('introContinue');
  var tombMain = document.getElementById('tombMain');
  var tombPanel = document.getElementById('tombPanel');
  var tombCanvas = document.getElementById('tombCanvas');
  var sealCanvas = document.getElementById('sealCanvas');
  var hotSeal = document.getElementById('hotSeal');
  var hotWall = document.getElementById('hotWall');
  var modelHint = document.getElementById('modelHint');
  var textWrap = document.querySelector('.tomb-text');
  var textEyebrow = document.getElementById('textEyebrow');
  var textTitle = document.getElementById('textTitle');
  var textBody = document.getElementById('textBody');
  var textTip = document.getElementById('textTip');
  var curtain = document.getElementById('curtain');
  var wallEntry = document.getElementById('wallEntry');
  var wallEnterBtn = document.getElementById('wallEnterBtn');
  var wallEntryHint = document.getElementById('wallEntryHint');
  var wallToast = document.getElementById('wallToast');
  var sealExample = document.getElementById('sealExample');
  var muralHot = document.getElementById('muralHot');
  var backwallFull = document.getElementById('backwallFull');
  var backwallText = document.getElementById('backwallText');
  var backwallEyebrow = document.getElementById('backwallEyebrow');
  var backwallTitle = document.getElementById('backwallTitle');
  var backwallBody = document.getElementById('backwallBody');
  var backwallTip = document.getElementById('backwallTip');
  var fxsWrap = document.getElementById('fxsWrap');
  var fxsCanvas = document.getElementById('fxsCanvas');
  var qinglongWrap = document.getElementById('qinglongWrap');
  var qinglongCanvas = document.getElementById('qinglongCanvas');
  var baihuWrap = document.getElementById('baihuWrap');
  var baihuCanvas = document.getElementById('baihuCanvas');
  var exorciseBtn = document.getElementById('exorciseBtn');
  var gameScene = document.getElementById('gameScene');
  var gameDoor = document.getElementById('gameDoor');
  var gameShowcase = document.getElementById('gameShowcase');
  var gameHud = document.getElementById('gameHud');
  var ghostDefeatedEl = document.getElementById('ghostDefeated');
  var ghostLayer = document.getElementById('ghostLayer');
  var gameRules = document.getElementById('gameRules');
  var gameStartBtn = document.getElementById('gameStartBtn');
  var gameRulesTip = document.getElementById('gameRulesTip');
  var gameToast = document.getElementById('gameToast');
  var endingScene = document.getElementById('endingScene');
  var endingTip = document.getElementById('endingTip');
  var ascendLink = document.getElementById('ascendLink');
  var puzzleIntro = document.getElementById('puzzleIntro');
  var puzzlePieces = document.getElementById('puzzlePieces');
  var puzzleText = document.getElementById('puzzleText');
  var puzzleStartBtn = document.getElementById('puzzleStartBtn');
  var puzzleTip = document.getElementById('puzzleTip');
  var puzzleGame = document.getElementById('puzzleGame');
  var puzzleFrame = document.getElementById('puzzleFrame');
  var puzzleGameHint = document.getElementById('puzzleGameHint');
  var puzzleGamePieces = document.getElementById('puzzleGamePieces');
  var puzzleHalves = document.getElementById('puzzleHalves');
  var figureScene = document.getElementById('figureScene');
  var finaleScene = document.getElementById('finaleScene');
  var finaleMoon = document.getElementById('finaleMoon');
  var endScene = document.getElementById('endScene');
  var endFade = document.getElementById('endFade');
  var figStage = document.getElementById('figStage');
  var figLayer = document.getElementById('figLayer');
  var figBrick = document.getElementById('figBrick');
  var figBrickImg = document.getElementById('figBrickImg');
  var figBrickCap = document.getElementById('figBrickCap');
  var figDesc = document.getElementById('figDesc');
  var figName = document.getElementById('figName');
  var figBody = document.getElementById('figBody');
  var figTip = document.getElementById('figTip');
  var ascendScene = document.getElementById('ascendScene');
  var ascendScroll = document.getElementById('ascendScroll');
  var ascendMapHot = document.getElementById('ascendMapHot');
  var ascendTip = document.getElementById('ascendTip');
  var ascendRidgeHot = document.getElementById('ascendRidgeHot');
  var ascendModelCanvas = document.getElementById('ascendModelCanvas');

  /* ---------- 状态 ---------- */
  var state = 'idle';        // idle | intro | loading | tombModel | seal | wallFocus | backwallFull
  var entered = false;
  var sealDone = false;

  // 科普滞留期：带文案介绍的界面至少停留 5s 才允许进入下一步
  var DWELL_MS = 5000;
  var dwellReady = true, dwellTimer = null, dwellSeq = 0;
  // 调试/审核跳转：默认跳过 5s 滞留锁；带 dwell=1 时保留真实滞留
  if (/[?&]scene=(tomb|game|ascend|puzzle)/.test(window.location.search) && !/[?&]dwell=1/.test(window.location.search)) {
    window.__NO_DWELL__ = true;
  }

  /* ---------- three 变量 ---------- */
  var threeReady = false;
  var modelsReady = false;
  var readyWaiters = [];
  var renderer, scene, camera, controls, tombModel;
  var sealRenderer, sealScene, sealCamera, sealGroup, sealPivot = null;
  var muralPlane = null, muralMat = null;
  var muralGlow = null, muralGlowMat = null;
  var camTween = null;
  var savedCamPos = new THREE.Vector3(), savedCamTgt = new THREE.Vector3();
  var draggingSeal = false, sealMoved = false;
  var lastPX = 0, lastPY = 0, downCX = 0, downCY = 0, downOnCanvas = false;
  var curScale = 1;
  var LENS_SHIFT_NORMAL = 0.33333;  // 常规状态：模型视觉中心从 960 左移到 640（左 2/3 区域）
  var curLensShift = 0;

  // 贴在模型后山墙上的壁画（矩形包围盒，画心为梯形透明角）
  var MURAL_X = -2.292, MURAL_YB = 1.70, MURAL_W = 1.75, MURAL_RATIO = 445 / 1179;
  var muralHover = false;           // 鼠标悬停在壁画上

  // 动态方相氏（WebGL 网格形变）
  var fxsRenderer = null, fxsScene = null, fxsCamera = null, fxsMat = null;
  var fxsReady = false, fxsInited = false, fxsT0 = 0;
  var fxsMode = 'mural';            // mural = 覆盖在壁画上；info = 壁画淡出、单看方相氏
  var fxsRetired = false;           // 从考释回到原壁画后，方相氏淡出并不再出现

  // 动态青龙白虎（同一图层热区集合）
  var qhlhMode = 'mural', qhlhRetired = false, qhlhInited = false;
  var qlRenderer = null, qlScene = null, qlCamera = null, qlMat = null, qlReady = false, qlT0 = 0;
  var bhRenderer = null, bhScene = null, bhCamera = null, bhMat = null, bhReady = false, bhT0 = 0;
  var QHLH_TEXTS = {
    info: {
      eyebrow: '壁画考释', title: '青龙白虎',
      body: '下绘青龙白虎，也是为了避邪，打鬼助威，正如王充《论衡·解除篇》所说：“夫解除（大傩）所驱逐鬼，……青龙、白虎列十二位。龙虎猛神，天之正鬼也。飞尸流凶，安敢妄集！”'
    }
  };

  // 辟邪打鬼小游戏数据（6 种鬼怪，资产来自 可用资产/鬼怪.psd）
  var GHOST_DEFS = {
    ma:   { img: 'assets/ghosts/ma.webp',   aspect: 930 / 337, h: 120, hp: 4,  speed: 122, label: '马' },
    he:   { img: 'assets/ghosts/he.webp',   aspect: 382 / 456, h: 180, hp: 4,  speed: 128, label: '鹤' },
    she:  { img: 'assets/ghosts/she.webp',  aspect: 485 / 457, h: 156, hp: 4,  speed: 100, label: '蛇' },
    gong: { img: 'assets/ghosts/gong.webp', aspect: 374 / 306, h: 144, hp: 3,  speed: 78,  label: '弓' },
    gun:  { img: 'assets/ghosts/gun.webp',  aspect: 328 / 418, h: 168, hp: 3,  speed: 84,  label: '棍' },
    boss: { img: 'assets/ghosts/boss.webp', aspect: 575 / 721, h: 294, hp: 10, speed: 72,  label: 'boss' }
  };
  var GHOST_PLAN = [
    'ma', 'ma', 'ma', 'ma', 'ma', 'ma', 'ma',
    'he', 'he', 'he', 'he', 'he', 'he',
    'she', 'she', 'she', 'she', 'she', 'she',
    'gong', 'gong', 'gong', 'gong', 'gong', 'gong',
    'gun', 'gun', 'gun', 'gun', 'gun', 'gun'
  ];  // 31 只普通邪祟 + 最后 1 只 boss = 32 只
  var GHOST_TOTAL = 32;
  var GAME_AUTO_KILL_X = 600;
  // 四条互不重叠的横向泳道（鬼怪按泳道分配，同一泳道内保持间距，热区永不相交）
  var GHOST_LANES = [150, 350, 550, 750];   // 每条泳道顶部 y，泳道高 200
  var GHOST_LANE_H = 200;
  var GHOST_GAP_X = 26;                     // 同泳道前后最小间距
  var GHOST_GAP_Y = 10;                     // 上下最小间隙

  // 小游戏运行状态
  var gameState = 'none';   // none | intro | rules | play | end
  var liveGhosts = [];
  var ghostSpawnQueue = [];
  var gameDefeated = 0;
  var gameLastT = 0;
  var assistToastTimer = null;

  // 升仙图场景（下半屏左半的可旋转墓室模型；画布紧接画幅下方）
  var ASCEND_W = 960, ASCEND_H = 700;
  var ascendRenderer = null, ascendScene3D = null, ascendCam = null, ascendControls = null;
  var ascendModel = null, ascendRidgeAnchor = null, ascendInited = false;

  // 青龙：蛇形扭动（沿身体方向的竖向行波 + 头部轻摆）
  var QL_VERT_SRC = [
    'varying vec2 vUv;', 'uniform float uTime;', 'void main(){',
    '  vUv = uv;', '  vec3 p = position;', '  float t = uTime;', '  float u = uv.x;',
    '  float env = 0.5 + 0.5 * sin(clamp(u, 0.0, 1.0) * 3.14159);',
    '  p.y += sin(u * 11.0 - t * 3.2) * 0.075 * env;',
    '  p.x += sin(u * 11.0 - t * 3.2 + 1.57) * 0.016 * env;',
    '  float head = 1.0 - smoothstep(0.10, 0.26, u);',
    '  p.y += sin(t * 2.6) * 0.035 * head;',
    '  p.x += sin(t * 2.1 + 0.5) * 0.028 * head;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);', '}'
  ].join('\n');
  // 白虎：捕食扑击（前探/起伏/探头前爪猛扑/尾巴甩动/后腿蹬踏）
  var BH_VERT_SRC = [
    'varying vec2 vUv;', 'uniform float uTime;', 'void main(){',
    '  vUv = uv;', '  vec3 p = position;', '  float t = uTime;', '  float u = uv.x;',
    '  float ph = t * 2.0;',
    '  float leap = sin(ph);',
    '  float lift = sin(ph * 2.0);',
    '  float front = smoothstep(0.45, 1.0, u);',
    '  float rear = 1.0 - smoothstep(0.0, 0.45, u);',
    '  float head = smoothstep(0.70, 0.98, u);',
    '  p.x += leap * 0.060 * (0.25 + 0.75 * front);',
    '  p.y += lift * 0.045 * front + 0.03 * rear * (0.5 - 0.5 * cos(ph));',
    '  p.x += leap * 0.075 * head;',
    '  p.y += sin(ph + 0.7) * 0.05 * head;',
    '  float tail = 1.0 - smoothstep(0.05, 0.35, u);',
    '  p.y += sin(t * 3.4) * 0.06 * tail;',
    '  float hind = smoothstep(0.14, 0.28, u) * (1.0 - smoothstep(0.28, 0.42, u));',
    '  p.x += leap * 0.045 * hind;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);', '}'
  ].join('\n');
  var FXS_ASPECT = 1314 / 872;
  var FXS_TEXTS = {
    mural: {
      eyebrow: '后山墙壁画', title: '方相氏与青龙白虎',
      body: '在后山墙正中绘一大耳熊面的怪兽，赤膊裸足，着紫衣红裙，作推拿状，以下绘青龙白虎。'
    },
    info: {
      eyebrow: '怪兽考释', title: '方相氏',
      body: '此图考为方相氏。据《周礼·夏官司马》所载，方相氏是古代举行傩戏仪式时的打鬼者。他“掌蒙熊皮”，戴着“黄金四目”的铜制面具，“玄衣朱裳，执戈扬盾”，率领百余个隶仆，在宫室里搜索驱赶疫疠之鬼。如果举行大丧礼，则先在灵柩前驱疫，然后进入墓室，“以戈击四隅”，驱逐地下恶鬼。与画面相验，可以看出方相氏正窥视墓门，使恶鬼望而止步。'
    }
  };

  var PANEL_W = 1920, PANEL_H = 1080, SEAL_W = 960, SEAL_H = 1080;
  var sealAnchor = new THREE.Vector3(0.30, 0.10, 0.00);   // 主室地面（小黑方块）
  var wallAnchor = new THREE.Vector3(-2.28, 2.12, 0.00);  // 后山墙正中
  var worldUp = new THREE.Vector3(0, 1, 0);

  function readScale() { curScale = (window.__STAGE_SCALE__ || 1); }

  /* ---------- 科普滞留期（dwell） ---------- */
  function beginDwell(ms, opts, onReady) {
    opts = opts || {};
    dwellSeq++;
    var seq = dwellSeq;
    clearTimeout(dwellTimer);
    dwellReady = false;
    if (opts.lock) opts.lock.forEach(function (el) { if (el) el.classList.add('is-locked'); });

    var finish = function () {
      if (seq !== dwellSeq) return;
      dwellReady = true;
      if (opts.lock) opts.lock.forEach(function (el) { if (el) el.classList.remove('is-locked'); });
      if (opts.tipEl && opts.tipReady !== undefined) opts.tipEl.textContent = opts.tipReady;
      if (onReady) onReady();
    };

    if ((window.__NO_DWELL__ && !opts.noSkip) || !ms || ms <= 0) { finish(); return; }

    var end = performance.now() + ms;
    var tick = function () {
      if (seq !== dwellSeq) return;
      var left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      if (left > 0) {
        if (opts.tipEl) opts.tipEl.textContent = (opts.tipWait || '请先阅读介绍') + '（' + left + 's）';
        dwellTimer = setTimeout(tick, 200);
      } else {
        finish();
      }
    };
    tick();
  }

  function cancelDwell() {
    dwellSeq++;
    clearTimeout(dwellTimer);
  }

  /* 镜头水平偏移（投影矩阵 skew），用于把模型视觉中心左移到左 2/3 区域 */
  function applyLensShift(v) {
    if (!camera) return;
    curLensShift = v;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = v;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /* ================= three 初始化 ================= */
  function ensureInit() {
    if (threeReady) return;
    threeReady = true;
    readScale();
    // 移动端降低渲染开销（低分辨率+关抗锯齿），避免手机 GPU/内存不足导致页面被浏览器重载
    var mob = /Android|iPhone|iPad|iPod|Mobile|MicroMessenger|HarmonyOS/i.test(navigator.userAgent || '');
    if (!mob) {
      try {
        mob = window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches;
      } catch (e) { mob = false; }
    }

    /* --- 墓室 --- */
    renderer = new THREE.WebGLRenderer({ canvas: tombCanvas, antialias: !mob, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.25 : 2));
    renderer.setSize(PANEL_W, PANEL_H, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, PANEL_W / PANEL_H, 0.1, 300);
    applyLensShift(LENS_SHIFT_NORMAL);

    scene.add(new THREE.AmbientLight(0xffffff, 0.50));
    var key = new THREE.DirectionalLight(0xffffff, 0.62);
    key.position.set(12, 18, 10);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xfff0dc, 0.22);
    fill.position.set(-10, 8, -12);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.16);
    rim.position.set(2, 6, -16);
    scene.add(rim);

    controls = new THREE.OrbitControls(camera, tombCanvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.rotateSpeed = 0.78;
    controls.zoomSpeed = 0.75;
    controls.minPolarAngle = THREE.MathUtils.degToRad(8);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(62);
    controls.minDistance = 8;
    controls.maxDistance = 30;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };

    /* --- 印章 --- */
    sealRenderer = new THREE.WebGLRenderer({ canvas: sealCanvas, antialias: !mob, alpha: true });
    sealRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.25 : 2));
    sealRenderer.setSize(SEAL_W, SEAL_H, false);
    sealRenderer.setClearColor(0x000000, 0);
    sealRenderer.outputEncoding = THREE.sRGBEncoding;

    sealScene = new THREE.Scene();
    sealCamera = new THREE.PerspectiveCamera(30, SEAL_W / SEAL_H, 0.1, 100);
    // 模型中心位于原点；相机距离比原先放远 25%（画面缩小 20%）
    sealCamera.position.set(4.875, 4.3125, 9.25);
    sealCamera.lookAt(0, 0, 0);

    sealScene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var sk = new THREE.DirectionalLight(0xfff2df, 1.05);
    sk.position.set(5, 8, 7);
    sealScene.add(sk);
    var sf = new THREE.DirectionalLight(0xffe6cc, 0.45);
    sf.position.set(-7, 4, -4);
    sealScene.add(sf);
    var sr = new THREE.DirectionalLight(0xffffff, 0.40);
    sr.position.set(0, -5, 4);
    sealScene.add(sr);

    /* --- 贴在后山墙山花位置的壁画（按后山墙壁画示意图的位置） --- */
    // 用普通 <img> 加载再包成 THREE.Texture，避免 TextureLoader 的 crossOrigin 在 file:// 下被 CORS 拦截
    var muralImg = new Image();
    muralImg.onload = function () {
      var tex = new THREE.Texture(muralImg);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      // 非 2 的幂贴图：关闭 mipmap 并夹边，避免 WebGL1 下贴图不完整显示为黑
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      // 矩形贴图面（画心本身是梯形、四角透明），贴在山西山墙上部山花位置：
      // 底 z=1.70，宽 1.75m，高按原图比例 445/1179 ≈ 0.66m
      // 几何体以自身中心为原点，方便悬停时绕中心轻微放大
      var g = new THREE.BufferGeometry();
      var W = MURAL_W, H = W * MURAL_RATIO, hw = W / 2, hh = H / 2;
      var pos = new Float32Array([
        0, -hh, hw,
        0, -hh, -hw,
        0, hh, -hw,
        0, hh, hw
      ]);
      var uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.computeVertexNormals();
      muralMat = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0, depthWrite: false,
        side: THREE.DoubleSide, toneMapped: false
      });
      muralPlane = new THREE.Mesh(g, muralMat);
      muralPlane.position.set(MURAL_X, MURAL_YB + hh, 0);
      muralPlane.renderOrder = 5;
      muralPlane.visible = false;
      scene.add(muralPlane);
      if (state === 'wallFocus') {
        muralMat.opacity = 1;
        muralPlane.visible = true;
      }
    };
    muralImg.onerror = function () { console.error('mural image load error'); };
    // 优先用内嵌 data URI（file:// 下 WebGL 上传本地图片会被视为跨源而变黑）
    muralImg.src = window.__BACKWALL_IMG_DATA__ || 'assets/images/backwall.png';

    /* --- 悬停时的淡白辉光圈（3D 白环，位于壁画后方，只露出壁画四周） --- */
    (function () {
      var gc = document.createElement('canvas');
      gc.width = gc.height = 256;
      var gx = gc.getContext('2d');
      var grad = gx.createRadialGradient(128, 128, 10, 128, 128, 128);
      grad.addColorStop(0.00, 'rgba(255,255,255,0)');
      grad.addColorStop(0.56, 'rgba(255,252,244,0)');
      grad.addColorStop(0.71, 'rgba(255,250,240,0.55)');
      grad.addColorStop(0.84, 'rgba(255,250,240,0.20)');
      grad.addColorStop(1.00, 'rgba(255,250,240,0)');
      gx.fillStyle = grad; gx.fillRect(0, 0, 256, 256);
      var gtex = new THREE.CanvasTexture(gc);
      gtex.encoding = THREE.sRGBEncoding;
      gtex.needsUpdate = true;
      var GW = 2.2, GH = 1.28, ghw = GW / 2, ghh = GH / 2;
      var gg = new THREE.BufferGeometry();
      var gp = new Float32Array([0, -ghh, ghw, 0, -ghh, -ghw, 0, ghh, -ghw, 0, ghh, ghw]);
      var guv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
      gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
      gg.setAttribute('uv', new THREE.BufferAttribute(guv, 2));
      gg.setIndex([0, 1, 2, 0, 2, 3]);
      gg.computeVertexNormals();
      muralGlowMat = new THREE.MeshBasicMaterial({
        map: gtex, transparent: true, opacity: 0, depthWrite: false,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false
      });
      muralGlow = new THREE.Mesh(gg, muralGlowMat);
      muralGlow.position.set(MURAL_X - 0.0015, MURAL_YB + MURAL_W * MURAL_RATIO / 2, 0);
      muralGlow.renderOrder = 4;
      muralGlow.visible = false;
      scene.add(muralGlow);
    })();

    /* --- 加载模型（内嵌 base64，避免 file:// 下 XHR 被拦截） --- */
    var loader = new THREE.GLTFLoader();
    var loaded = 0;
    function onModelLoaded() {
      loaded++;
      if (loaded >= 2) {
        modelsReady = true;
        var ws = readyWaiters; readyWaiters = [];
        ws.forEach(function (fn) { fn(); });
      }
    }
    function b64ToArrayBuffer(b64) {
      var bin = atob(b64);
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    }
    function parseGLB(varName, onLoad, onError) {
      var b64 = window[varName];
      if (!b64) { onError(new Error('missing ' + varName)); return; }
      try {
        loader.parse(b64ToArrayBuffer(b64), '', onLoad, onError);
      } catch (err) { onError(err); }
    }

    parseGLB('__MODEL_TOMB_B64__', function (gltf) {
      tombModel = gltf.scene;
      scene.add(tombModel);
      ['屋顶_北坡', '屋顶_南坡', '屋脊_平脊砖', '主室_墙顶楔_北', '主室_墙顶楔_南', 'Surface_顶脊升仙图'].forEach(function (n) {
        var o = tombModel.getObjectByName(n);
        if (o) o.visible = false;
      });
      tombModel.traverse(function (o) {
        if (o.isMesh && o.material) {
          o.material.roughness = Math.min(1, (o.material.roughness || 0.9) * 0.95);
        }
      });
      var box = new THREE.Box3().setFromObject(tombModel);
      var c = box.getCenter(new THREE.Vector3());
      controls.target.copy(c);
      var offset = new THREE.Vector3(11.2, 12.8, 11.4);
      camera.position.copy(c).add(offset);
      controls.update();
      onModelLoaded();
    }, function (err) { console.error('tomb load error', err); onModelLoaded(); });

    parseGLB('__MODEL_SEAL_B64__', function (gltf) {
      sealGroup = gltf.scene;
      sealGroup.traverse(function (o) {
        if (o.isMesh && o.material) {
          o.material.metalness = 0.55;
          o.material.roughness = 0.30;
          o.material.needsUpdate = true;
        }
      });
      // 以模型包围盒中心为旋转轴心（原先绕底部原点转，手感奇怪）
      var sbox = new THREE.Box3().setFromObject(sealGroup);
      var scenter = sbox.getCenter(new THREE.Vector3());
      sealGroup.position.sub(scenter);
      sealPivot = new THREE.Group();
      sealPivot.add(sealGroup);
      sealScene.add(sealPivot);
      onModelLoaded();
    }, function (err) { console.error('seal load error', err); onModelLoaded(); });

    renderLoop();
  }

  /* ================= 相机补间 ================= */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function startCamTween(toPos, toTgt, dur, done, toShift) {
    camTween = {
      t0: performance.now(), dur: dur,
      fromPos: camera.position.clone(), toPos: toPos,
      fromTgt: controls.target.clone(), toTgt: toTgt,
      fromShift: curLensShift, toShift: (toShift === undefined ? curLensShift : toShift),
      done: done
    };
  }
  function updateCamTween() {
    if (!camTween) return;
    var tv = Math.min(1, (performance.now() - camTween.t0) / camTween.dur);
    var e = easeInOutCubic(tv);
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
    var tgt = camTween.fromTgt.clone().lerp(camTween.toTgt, e);
    camera.lookAt(tgt);
    controls.target.copy(tgt);
    applyLensShift(camTween.fromShift + (camTween.toShift - camTween.fromShift) * e);
    if (tv >= 1) {
      var d = camTween.done;
      camTween = null;
      if (d) d();
    }
  }

  function renderLoop() {
    requestAnimationFrame(renderLoop);
    if (!threeReady || !modelsReady) return;

    // 「后山墙壁画（全）」/ 小游戏状态：渲染三个动态守护体（方相氏、青龙、白虎）
    if (state === 'backwallFull' || state === 'game') {
      var fixed = window.__FXS_FIX_T__;
      if (fxsReady && fxsMat && fxsRenderer) {
        var ft = (fixed !== undefined) ? fixed : (performance.now() - fxsT0) / 1000;
        fxsMat.uniforms.uTime.value = ft;
        fxsRenderer.render(fxsScene, fxsCamera);
      }
      if (qlReady && qlMat && qlRenderer) {
        var qt = (fixed !== undefined) ? fixed : (performance.now() - qlT0) / 1000;
        qlMat.uniforms.uTime.value = qt;
        qlRenderer.render(qlScene, qlCamera);
      }
      if (bhReady && bhMat && bhRenderer) {
        var bt = (fixed !== undefined) ? fixed : (performance.now() - bhT0) / 1000;
        bhMat.uniforms.uTime.value = bt;
        bhRenderer.render(bhScene, bhCamera);
      }
      if (state === 'game') updateGame();
      return;
    }

    // 升仙图场景：渲染下半屏的可旋转墓室小模型
    if (state === 'ascend') {
      if (ascendInited && ascendRenderer && ascendScene3D && ascendCam) {
        ascendControls.update();
        ascendRenderer.render(ascendScene3D, ascendCam);
        updateAscendHot();
      }
      return;
    }

    var active = (state === 'tombModel' || state === 'seal' || state === 'wallFocus');
    if (!active) return;

    if (camTween) {
      updateCamTween();
    } else if (state !== 'wallFocus') {
      controls.update();
    }

    // 壁画透明度渐变
    if (muralMat) {
      var targetOp = (state === 'wallFocus') ? 1 : 0;
      muralMat.opacity += (targetOp - muralMat.opacity) * 0.10;
      if (Math.abs(muralMat.opacity - targetOp) < 0.004) muralMat.opacity = targetOp;
      muralPlane.visible = muralMat.opacity > 0.003;
    }

    // 悬停壁画：3D 壁画绕自身中心略微放大并微微浮起；淡白辉光圈淡入
    if (muralPlane) {
      var mcs = 1;
      if (state === 'wallFocus') {
        var ts = muralHover ? 1.045 : 1;
        mcs = muralPlane.scale.x + (ts - muralPlane.scale.x) * 0.14;
        muralPlane.scale.setScalar(mcs);
        muralPlane.position.x = MURAL_X + (mcs - 1) * 0.12;
      } else {
        muralPlane.scale.setScalar(1);
        muralPlane.position.x = MURAL_X;
      }
      if (muralGlow && muralGlowMat) {
        var gto = (state === 'wallFocus' && muralHover) ? 1 : 0;
        muralGlowMat.opacity += (gto - muralGlowMat.opacity) * 0.14;
        if (Math.abs(muralGlowMat.opacity - gto) < 0.004) muralGlowMat.opacity = gto;
        muralGlow.visible = muralGlowMat.opacity > 0.003;
        muralGlow.scale.setScalar(mcs);
        muralGlow.position.x = MURAL_X - 0.0015 + (mcs - 1) * 0.12;
      }
    }

    renderer.render(scene, camera);
    if (state === 'tombModel') {
      updateHotspotPositions();
    } else {
      hotSeal.style.display = 'none';
      hotWall.style.display = 'none';
    }
    if (state === 'seal' && sealPivot) {
      if (!draggingSeal) sealPivot.rotateOnWorldAxis(worldUp, 0.0035);
      sealRenderer.render(sealScene, sealCamera);
    }
  }

  function updateHotspotPositions() {
    var showA = (state === 'tombModel') && !sealDone;
    var showB = (state === 'tombModel') && sealDone;
    placeHotspot(hotSeal, sealAnchor, showA);
    placeHotspot(hotWall, wallAnchor, showB);
  }

  function placeHotspot(el, anchor, show) {
    if (!show) { el.style.display = 'none'; el.hidden = true; return; }
    el.hidden = false;
    el.style.display = '';
    var v = anchor.clone().project(camera);
    var x = (v.x * 0.5 + 0.5) * PANEL_W;
    var y = (-v.y * 0.5 + 0.5) * PANEL_H;
    var ok = v.z < 1 && x > -30 && x < PANEL_W + 30 && y > -30 && y < PANEL_H + 30;
    el.style.visibility = ok ? 'visible' : 'hidden';
    el.style.left = x.toFixed(1) + 'px';
    el.style.top = y.toFixed(1) + 'px';
  }

  function whenModelsReady(fn) {
    if (modelsReady) { fn(); return; }
    readyWaiters.push(fn);
  }

  /* ================= 文本 ================= */
  function setText(eyebrow, title, body, tip) {
    textEyebrow.textContent = eyebrow;
    textTitle.textContent = title;
    textBody.textContent = body;
    textTip.textContent = tip;
    textWrap.classList.remove('swap');
    void textWrap.offsetWidth;
    textWrap.classList.add('swap');
  }
  function setTextModel() {
    setText('墓室结构', '空心砖砌筑',
      '墓室用空心砖砌筑，深邃坚固，结构工巧。由墓道、主室、左右耳室等部分组成。',
      '点击墓室中的小黑方块，查看卜千秋印');
  }
  function setTextSeal() {
    setText('墓主身份', '卜千秋印',
      '因墓中有一枚铜质阴刻篆书“卜千秋印”，得知墓主人姓名为卜千秋。',
      '拖动印章可任意翻看 · 点击模型收回印章');
  }
  function setTextWall() {
    setText('后山墙', '后山墙正中',
      '交互点已高亮至后山墙正中，点击进入后山墙壁画。',
      '点击发光的圆点 · 后山墙正中');
  }

  /* ================= 流程 ================= */
  function showChapter() {
    if (entered) return;
    entered = true;
    ensureInit();
    stage.classList.add('is-chapter');
    sceneTomb.hidden = false;
    state = 'intro';
    tombIntro.style.display = 'flex';
    tombMain.hidden = true;
    curtain.classList.remove('is-down');
    textTip.textContent = '';
    // 背景介绍需停留 5s
    beginDwell(DWELL_MS, {
      lock: [introContinue], tipEl: introContinue,
      tipWait: '请先阅读介绍', tipReady: '点击继续'
    });
  }

  function onContinue() {
    if (state !== 'intro' || !dwellReady) return;
    state = 'loading';
    whenModelsReady(startCurtain);
  }

  function startCurtain() {
    curtain.classList.add('is-down');
    setTimeout(function () {
      tombIntro.style.display = 'none';
      tombMain.hidden = false;
      hotSeal.hidden = false;
      hotWall.hidden = true;
      setTextModel();
      state = 'tombModel';
      curtain.classList.remove('is-down');
      // 墓室介绍需停留 5s 才可点击小黑方块
      beginDwell(DWELL_MS, {
        lock: [hotSeal], tipEl: textTip,
        tipWait: '请先阅读墓室介绍', tipReady: '点击墓室中的小黑方块，查看卜千秋印'
      });
    }, 880);
  }

  function enterSeal() {
    if (state !== 'tombModel' || sealDone || !dwellReady) return;
    state = 'seal';
    hotSeal.hidden = true;
    hotWall.hidden = true;
    tombPanel.classList.add('is-seal');
    sealCanvas.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { sealCanvas.classList.add('is-on'); });
    });
    if (sealExample) sealExample.hidden = false;
    setTextSeal();
    // 印文介绍需停留 5s 才可点击模型收回印章（期间仍可自由翻转印章）
    beginDwell(DWELL_MS, {
      tipEl: textTip,
      tipWait: '请先阅读印文介绍', tipReady: '拖动印章可任意翻看 · 点击模型收回印章'
    });
  }

  function returnFromSeal() {
    if (state !== 'seal' || !dwellReady) return;
    state = 'tombModel';
    sealDone = true;
    tombPanel.classList.remove('is-seal');
    sealCanvas.classList.remove('is-on');
    setTimeout(function () { sealCanvas.hidden = true; }, 520);
    if (sealExample) sealExample.hidden = true;
    setTextWall();
    // 后山墙引导文案需停留 5s 才可点击后山墙热区
    beginDwell(DWELL_MS, {
      lock: [hotWall], tipEl: textTip,
      tipWait: '请先阅读介绍', tipReady: '点击发光的圆点 · 后山墙正中'
    });
  }

  /* ---------- 点击后山墙 → 镜头拉近并居中到后山墙，壁画贴到模型对应位置 ---------- */
  function enterWallFocus(instant) {
    if (state !== 'tombModel' || !sealDone || !dwellReady || camTween) return;
    state = 'wallFocus';
    hotWall.hidden = true;
    hotSeal.hidden = true;
    sealCanvas.hidden = true;
    tombPanel.classList.remove('is-seal');
    sealCanvas.classList.remove('is-on');
    muralHover = false;
    if (muralHot) { muralHot.classList.remove('show', 'is-hover'); muralHot.hidden = true; }

    savedCamPos.copy(camera.position);
    savedCamTgt.copy(controls.target);
    controls.enabled = false;
    // 隐藏模型自带的壁画位平板，露出山花墙面，壁画由贴图面显示
    var plate0 = tombModel && tombModel.getObjectByName('Surface_后山墙壁画');
    if (plate0) plate0.visible = false;

    sceneTomb.classList.add('is-wallfocus');
    wallEntry.hidden = true;
    wallEntry.classList.remove('show');
    if (wallToast) wallToast.hidden = true;

    // 终点：镜头进入主室内，正对后山墙内壁，让后山墙位于画面正中
    var target = new THREE.Vector3(-2.295, 1.88, 0);
    var d = 4.25;
    var el = THREE.MathUtils.degToRad(9);
    var camEnd = new THREE.Vector3(target.x + d * Math.cos(el), target.y + d * Math.sin(el), target.z);

    if (instant) {
      camera.position.copy(camEnd);
      camera.lookAt(target);
      controls.target.copy(target);
      applyLensShift(0);
      if (muralMat) muralMat.opacity = 1;
      if (muralPlane) muralPlane.visible = true;
      showWallEntry();
    } else {
      startCamTween(camEnd, target, 1450, function () {
        showWallEntry();
      }, 0);
    }
  }

  function showWallEntry() {
    wallEntry.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wallEntry.classList.add('show');
        layoutMuralHot();
        muralHot.hidden = false;
        requestAnimationFrame(function () { muralHot.classList.add('show'); });
        // 后山墙入口几乎无长文案：交互锁缩短为 2s
        beginDwell(2000, {
          lock: [muralHot, wallEnterBtn], tipEl: wallEntryHint,
          tipWait: '请先阅读壁画', tipReady: '点击壁画，进入「后山墙壁画」展示'
        });
      });
    });
  }

  /* 把 3D 壁画矩形的四个角投影到舞台坐标，作为透明悬停热区 */
  function layoutMuralHot() {
    if (!camera || !muralHot) return;
    camera.updateMatrixWorld();
    var hw = MURAL_W / 2, yt = MURAL_YB + MURAL_W * MURAL_RATIO;
    var corners = [
      [MURAL_X, MURAL_YB, hw],   // 左下（南）
      [MURAL_X, MURAL_YB, -hw],  // 右下（北）
      [MURAL_X, yt, -hw],        // 右上
      [MURAL_X, yt, hw]          // 左上
    ].map(function (c) {
      var v = new THREE.Vector3(c[0], c[1], c[2]).project(camera);
      return [ (v.x * 0.5 + 0.5) * PANEL_W, (-v.y * 0.5 + 0.5) * PANEL_H ];
    });
    var xs = corners.map(function (p) { return p[0]; });
    var ys = corners.map(function (p) { return p[1]; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    muralHot.style.left = minX.toFixed(1) + 'px';
    muralHot.style.top = minY.toFixed(1) + 'px';
    muralHot.style.width = w.toFixed(1) + 'px';
    muralHot.style.height = h.toFixed(1) + 'px';
    var poly = corners.map(function (p) {
      return ((p[0] - minX) / w * 100).toFixed(2) + '% ' + ((p[1] - minY) / h * 100).toFixed(2) + '%';
    }).join(',');
    muralHot.style.clipPath = 'polygon(' + poly + ')';
    muralHot.style.webkitClipPath = 'polygon(' + poly + ')';
  }

  /* ---------- 动态方相氏（WebGL 网格形变：腿部带身体左右摆 + 右手上下摆） ---------- */
  function ensureFxs() {
    if (fxsInited) return;
    fxsInited = true;
    fxsRenderer = new THREE.WebGLRenderer({ canvas: fxsCanvas, antialias: true, alpha: true });
    fxsRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    fxsRenderer.setClearColor(0x000000, 0);
    fxsScene = new THREE.Scene();
    fxsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    fxsCamera.position.z = 1;

    var vert = [
      'varying vec2 vUv;',
      'uniform float uTime;',
      'void main(){',
      '  vUv = uv;',
      '  vec3 p = position;',
      '  float t = uTime;',
      '  // 下半身（裙摆+双腿）左右摆动：幅度比上一版 -10%',
      '  float low = 1.0 - smoothstep(-0.35, 0.30, p.y);',
      '  float sway = sin(t * 1.15) * 0.047 + sin(t * 0.62 + 1.0) * 0.016;',
      '  p.x += sway * low;',
      '  // 身体整体轻摆',
      '  p.x += sin(t * 1.15 + 0.5) * 0.014 * (0.35 - 0.55 * p.y);',
      '  // 头部：上下 + 左右弹性晃动（加大幅度，参考植物大战僵尸向日葵/豌豆射手的弹性点头）',
      '  float wh = smoothstep(0.56, 0.80, uv.y);',
      '  float hf = t * 2.05;',
      '  p.x += sin(hf) * 0.030 * wh;',
      '  p.y += sin(hf + 1.15) * 0.026 * wh;',
      '  // 右手（画面右侧伸展的手臂/手掌）以肩为轴上下摆动',
      '  float wv = smoothstep(0.24, 0.40, uv.y) * (1.0 - smoothstep(0.70, 0.86, uv.y));',
      '  float wu = smoothstep(0.50, 0.80, uv.x);',
      '  float arm = sin(t * 1.65);',
      '  p.y += arm * 0.30 * (uv.x - 0.48) * wu * wv;',
      '  p.y += sin(t * 1.65 + 0.6) * 0.035 * wu * wv;',
      '  p.x -= arm * 0.06 * (uv.x - 0.48) * wu * wv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
      '}'
    ].join('\n');
    var frag = [
      'varying vec2 vUv;',
      'uniform sampler2D map;',
      'void main(){ gl_FragColor = texture2D(map, vUv); }'
    ].join('\n');
    fxsMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, uTime: { value: 0 } },
      vertexShader: vert, fragmentShader: frag,
      transparent: true, depthTest: false, depthWrite: false
    });
    var geo = new THREE.PlaneGeometry(2, 2, 64, 42);
    fxsScene.add(new THREE.Mesh(geo, fxsMat));

    var img = new Image();
    img.onload = function () {
      var tex = new THREE.Texture(img);
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      fxsMat.uniforms.map.value = tex;
      fxsMat.needsUpdate = true;
      fxsReady = true;
    };
    img.onerror = function () { console.error('fangxiangshi image load error'); };
    img.src = window.__FXS_IMG_DATA__ || 'assets/images/fangxiangshi.webp';
    fxsT0 = performance.now();
  }

  /* 方相氏的两种展示位置：
     mural → 壁画上对应位置（占位宽 450px 的 1.15 倍）
     info  → 全画幅左侧 2/3 区域正中 (640,540)，在壁画占位基础上再放大 50% */
  function fxsBox(mode) {
    var dispW = 1380, dispH = dispW * 1072 / 1920;
    var imgLeft = (1280 - dispW) / 2, imgTop = (1080 - dispH) / 2;
    var k = dispW / 1920;
    var w0 = 450 * 1.15 * k, h0 = w0 / FXS_ASPECT;
    if (mode === 'info') {
      var w1 = w0 * 1.5, h1 = w1 / FXS_ASPECT;
      return { left: 640 - w1 / 2, top: 540 - h1 / 2, w: w1, h: h1 };
    }
    var cx = imgLeft + 990 * k, cy = imgTop + 395 * k;
    return { left: cx - w0 / 2, top: cy - h0 / 2, w: w0, h: h0 };
  }

  function applyFxsBox(mode) {
    if (!fxsWrap) return;
    var b = fxsBox(mode);
    fxsWrap.style.left = b.left.toFixed(1) + 'px';
    fxsWrap.style.top = b.top.toFixed(1) + 'px';
    fxsWrap.style.width = b.w.toFixed(1) + 'px';
    fxsWrap.style.height = b.h.toFixed(1) + 'px';
  }

  function layoutFxs() {
    if (!fxsWrap) return;
    applyFxsBox('mural');
    if (fxsRenderer) {
      // 渲染分辨率取较大的 info 尺寸，CSS 缩放时两者都清晰
      var ib = fxsBox('info');
      fxsRenderer.setSize(Math.max(2, Math.round(ib.w)), Math.max(2, Math.round(ib.h)), false);
    }
  }

  function setFxsMode(mode, revealAfterGate) {
    fxsMode = mode;
    var info = (mode === 'info');
    var t = FXS_TEXTS[mode];
    backwallFull.classList.toggle('is-info', info);
    backwallText.classList.toggle('is-long', info);
    backwallEyebrow.textContent = t.eyebrow;
    backwallTitle.textContent = t.title;
    backwallBody.textContent = t.body;
    backwallText.classList.remove('swap');
    void backwallText.offsetWidth;
    backwallText.classList.add('swap');
    fxsWrap.classList.remove('is-hint', 'is-locked');

    if (info) {
      // 点击后：方相氏平滑移动到全画幅左侧 2/3 正中，并放大 50%
      applyFxsBox('info');
      beginDwell(DWELL_MS, {
        lock: [fxsWrap], tipEl: backwallTip,
        tipWait: '请先阅读方相氏介绍', tipReady: '点击方相氏，回到原壁画'
      }, function () {
        if (state !== 'backwallFull' || fxsMode !== 'info' || fxsRetired) return;
        fxsWrap.classList.add('show', 'is-hint');
      });
      return;
    }

    // 回到原壁画：若方相氏已"退场"，淡出后不再出现，为后续青龙白虎腾出焦点
    if (fxsRetired) {
      // 回到已读过的原壁画：不再加 5s 文案锁，方相氏淡出的同时青龙白虎直接淡入并开始动态
      cancelDwell();
      dwellReady = true;
      fxsWrap.classList.remove('show');
      setTimeout(function () {
        if (fxsRetired) fxsWrap.hidden = true;
      }, 850);
      showQhlhIntro();
      return;
    }

    // 首次在壁画上出现：5s 滞留结束后才在原位置淡入并亮起米黄特效
    if (revealAfterGate) fxsWrap.classList.remove('show');
    beginDwell(DWELL_MS, {
      lock: [fxsWrap], tipEl: backwallTip,
      tipWait: '请先阅读壁画介绍', tipReady: '点击方相氏，查看考释'
    }, function () {
      if (state !== 'backwallFull' || fxsMode !== 'mural' || fxsRetired) return;
      fxsWrap.classList.add('show', 'is-hint');
    });
  }

  function showFxs(mode, revealAfterGate) {
    ensureFxs();
    fxsWrap.hidden = false;
    layoutFxs();
    setFxsMode(mode, revealAfterGate);
  }

  /* ---------- 动态青龙白虎（同一图层热区集合：同一个状态、同一个点击处理） ---------- */
  function qhlhBox(which, mode) {
    var dispW = 1380, dispH = dispW * 1072 / 1920;
    var imgLeft = (1280 - dispW) / 2, imgTop = (1080 - dispH) / 2;
    var k = dispW / 1920;
    // 原壁画占位：白虎 x195..905（宽 710）；青龙 x950..1820（宽 870）
    // 叠加上屏：按宽度 ×1.08（略大于原图约 8%），两者水平错开保证互不交叠
    var defs = {
      baihu: { cx: 525, cy: 682.5, w: 710 * 1.08, aspect: 1900 / 594 },
      qinglong: { cx: 1395, cy: 692.5, w: 870 * 1.08, aspect: 1901 / 575 }
    };
    var d = defs[which];
    var ws = d.w * k, hs = ws / d.aspect;
    var cx = imgLeft + d.cx * k, cy = imgTop + d.cy * k;
    if (mode !== 'info') return { left: cx - ws / 2, top: cy - hs / 2, w: ws, h: hs };
    // 信息态：上下排列于全画幅左侧 2/3 正中 (640,540)，各自再放大 50%（青龙上、白虎下，互不交叠）
    var w1 = ws * 1.5, h1 = hs * 1.5;
    var gap = 34;
    var bhDef = defs.baihu;
    var hsBh = (bhDef.w * k) / bhDef.aspect;
    var qhH = hs * 1.5, bhH = hsBh * 1.5;
    var total = qhH + bhH + gap;
    var top = 540 - total / 2;
    if (which === 'qinglong') return { left: 640 - w1 / 2, top: top, w: w1, h: h1 };
    return { left: 640 - w1 / 2, top: top + qhH + gap, w: w1, h: h1 };
  }

  function applyQhlhBoxes(mode) {
    var a = qhlhBox('qinglong', mode), b = qhlhBox('baihu', mode);
    [ [qinglongWrap, a], [baihuWrap, b] ].forEach(function (pair) {
      var el = pair[0], box = pair[1];
      el.style.left = box.left.toFixed(1) + 'px';
      el.style.top = box.top.toFixed(1) + 'px';
      el.style.width = box.w.toFixed(1) + 'px';
      el.style.height = box.h.toFixed(1) + 'px';
    });
  }

  function ensureQhlh() {
    if (qhlhInited) return;
    qhlhInited = true;
    function makeSprite(canvas, vert, imgData, onReady) {
      var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      r.setClearColor(0x000000, 0);
      var sc = new THREE.Scene();
      var cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      cam.position.z = 1;
      var frag = 'varying vec2 vUv;\nuniform sampler2D map;\nvoid main(){ gl_FragColor = texture2D(map, vUv); }';
      var mat = new THREE.ShaderMaterial({
        uniforms: { map: { value: null }, uTime: { value: 0 } },
        vertexShader: vert, fragmentShader: frag,
        transparent: true, depthTest: false, depthWrite: false
      });
      sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 80, 26), mat));
      var img = new Image();
      img.onload = function () {
        var tex = new THREE.Texture(img);
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        mat.uniforms.map.value = tex;
        mat.needsUpdate = true;
        onReady();
      };
      img.onerror = function () { console.error('qhlh sprite image load error'); };
      img.src = imgData;
      return { renderer: r, scene: sc, camera: cam, mat: mat };
    }
    var ql = makeSprite(qinglongCanvas, QL_VERT_SRC, window.__QL_IMG_DATA__ || 'assets/images/qinglong.webp',
      function () { qlReady = true; });
    qlRenderer = ql.renderer; qlScene = ql.scene; qlCamera = ql.camera; qlMat = ql.mat;
    qlT0 = performance.now();
    var bh = makeSprite(baihuCanvas, BH_VERT_SRC, window.__BH_IMG_DATA__ || 'assets/images/baihu.webp',
      function () { bhReady = true; });
    bhRenderer = bh.renderer; bhScene = bh.scene; bhCamera = bh.camera; bhMat = bh.mat;
    bhT0 = performance.now();
    // 渲染分辨率按放大后的信息态尺寸
    var iq = qhlhBox('qinglong', 'info'), ib = qhlhBox('baihu', 'info');
    qlRenderer.setSize(Math.max(2, Math.round(iq.w)), Math.max(2, Math.round(iq.h)), false);
    bhRenderer.setSize(Math.max(2, Math.round(ib.w)), Math.max(2, Math.round(ib.h)), false);
  }

  function setSpriteText(t, isLong) {
    backwallText.classList.toggle('is-long', !!isLong);
    backwallEyebrow.textContent = t.eyebrow;
    backwallTitle.textContent = t.title;
    backwallBody.textContent = t.body;
    backwallText.classList.remove('swap');
    void backwallText.offsetWidth;
    backwallText.classList.add('swap');
  }

  // 方相氏退场、壁画回来并完成 5s 滞留后：青龙白虎自动淡入并开始动态引导点击
  function showQhlhIntro() {
    ensureQhlh();
    qhlhMode = 'mural';
    applyQhlhBoxes('mural');
    qinglongWrap.hidden = false;
    baihuWrap.hidden = false;
    qinglongWrap.classList.remove('show', 'is-hint', 'is-locked');
    baihuWrap.classList.remove('show', 'is-hint', 'is-locked');
    backwallTip.textContent = '点击青龙白虎，查看考释';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (state !== 'backwallFull' || qhlhRetired) return;
        qinglongWrap.classList.add('show', 'is-hint');
        baihuWrap.classList.add('show', 'is-hint');
      });
    });
  }

  function setQhlhMode(mode) {
    var info = (mode === 'info');
    qhlhMode = mode;
    var t = info ? QHLH_TEXTS.info : FXS_TEXTS.mural;
    backwallFull.classList.toggle('is-info', info);
    setSpriteText(t, info);
    [qinglongWrap, baihuWrap].forEach(function (el) { el.classList.remove('is-hint', 'is-locked'); });
    if (info) {
      applyQhlhBoxes('info');
      beginDwell(DWELL_MS, {
        lock: [qinglongWrap, baihuWrap], tipEl: backwallTip,
        tipWait: '请先阅读青龙白虎介绍', tipReady: '点击青龙白虎，返回原壁画'
      }, function () {
        if (state !== 'backwallFull' || qhlhMode !== 'info' || qhlhRetired) return;
        qinglongWrap.classList.add('show', 'is-hint');
        baihuWrap.classList.add('show', 'is-hint');
      });
      return;
    }
    if (qhlhRetired) {
      // 回到已读过的原壁画：不加文案锁，为后续「辟邪打鬼」让出重心
      cancelDwell();
      dwellReady = true;
      backwallTip.textContent = '';
      qinglongWrap.classList.remove('show');
      baihuWrap.classList.remove('show');
      setTimeout(function () {
        if (qhlhRetired) { qinglongWrap.hidden = true; baihuWrap.hidden = true; }
      }, 850);
      // 右下角（文案介绍下方）渐入【辟邪打鬼】入口
      setTimeout(function () {
        if (qhlhRetired && state === 'backwallFull' && exorciseBtn) {
          exorciseBtn.hidden = false;
          requestAnimationFrame(function () { exorciseBtn.classList.add('show'); });
        }
      }, 700);
    }
  }

  function onQhlhClick(e) {
    if (e) e.stopPropagation();
    if (state !== 'backwallFull' || !dwellReady || qhlhRetired) return;
    if (qhlhMode === 'mural') {
      setQhlhMode('info');
    } else {
      // 看完再点：回到原壁画，青龙白虎淡出退场，为后续辟邪打鬼让出画面重心
      qhlhRetired = true;
      setQhlhMode('mural');
    }
  }

  /* ================= 辟邪打鬼小游戏 ================= */
  // 三个守护体在游戏中的两个站位：row = 画幅中央一字排开；col = 左侧 1/4 竖排（缩小 20%）
  function applyGameGuardBox(mode) {
    var set = function (el, l, t, w, h) {
      el.style.left = l + 'px'; el.style.top = t + 'px';
      el.style.width = w + 'px'; el.style.height = h + 'px';
    };
    if (mode === 'row') {
      // 画幅中央一字排开（整体比上一版 +20%，中心 x=880 避开右侧小鬼图）
      set(fxsWrap, 143.8, 412.6, 384, 254.9);
      set(qinglongWrap, 543.8, 454.6, 564.5, 170.7);
      set(baihuWrap, 1124.2, 463.0, 492, 153.9);
    } else {
      // 比 row 缩小 20% 后，竖排在左侧 1/4（x 0~480），居中于 x=240；比上一版 +25%
      set(fxsWrap, 86.4, 274.2, 307.2, 203.9);
      set(qinglongWrap, 14.2, 512.1, 451.6, 136.6);
      set(baihuWrap, 43.2, 682.7, 393.6, 123.1);
    }
  }

  function startGameIntro() {
    if (state !== 'backwallFull' || !qhlhRetired || gameState !== 'none' || !dwellReady) return;
    cancelDwell();
    dwellReady = false;
    gameState = 'intro';
    state = 'game';
    if (exorciseBtn) { exorciseBtn.classList.remove('show'); exorciseBtn.hidden = true; }
    // 原壁画（连同右侧文案）淡出
    backwallFull.classList.remove('show');
    setTimeout(function () { backwallFull.hidden = true; }, 650);

    // 显示游戏场景
    gameScene.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { gameScene.classList.add('show'); });
    });

    // 三个动态守护体迁移到游戏场景（保持 WebGL 动态）
    ensureFxs();
    ensureQhlh();
    [fxsWrap, qinglongWrap, baihuWrap].forEach(function (el) {
      gameScene.insertBefore(el, ghostLayer);
      el.hidden = false;
      el.classList.remove('is-hint', 'is-locked');
      el.classList.add('no-trans');
    });
    // 青龙沿 Y 轴镜像翻转（scaleX(-1)），与白虎头部朝向一致
    qinglongWrap.style.transform = 'scaleX(-1)';
    fxsWrap.style.transform = '';
    baihuWrap.style.transform = '';
    applyGameGuardBox('row');
    void fxsWrap.offsetWidth;
    [fxsWrap, qinglongWrap, baihuWrap].forEach(function (el) { el.classList.remove('no-trans'); });

    // 门扉 + 右侧动态小鬼图
    gameDoor.hidden = false;
    gameShowcase.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        gameShowcase.classList.add('show');
        [fxsWrap, qinglongWrap, baihuWrap].forEach(function (el) { el.classList.add('show'); });
      });
    });

    // 时序：中央一字排开淡入 → 缩小 20% 移至左侧 1/4 竖排 → 灰色蒙版 + 规则
    setTimeout(function () {
      if (gameState === 'intro') applyGameGuardBox('col');
    }, 1600);
    setTimeout(function () {
      if (gameState === 'intro') showRulesOverlay();
    }, 1600 + 1000 + 550);
  }

  function showRulesOverlay() {
    if (state !== 'game') return;
    gameState = 'rules';
    gameRules.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { gameRules.classList.add('show'); });
    });
    // 规则与字幕需停留 5s 才可点击【开始打鬼】
    beginDwell(DWELL_MS, {
      lock: [gameStartBtn], tipEl: gameRulesTip,
      tipWait: '请先阅读游戏规则', tipReady: '阅读完毕，点击“开始打鬼”'
    });
  }

  function startGamePlay() {
    if (state !== 'game' || gameState !== 'rules' || !dwellReady) return;
    gameState = 'play';
    gameRules.classList.remove('show');
    setTimeout(function () { gameRules.hidden = true; }, 420);
    gameShowcase.classList.remove('show');
    setTimeout(function () { gameShowcase.hidden = true; }, 420);
    if (gameHud) {
      gameHud.hidden = false;
      requestAnimationFrame(function () { gameHud.classList.add('show'); });
    }
    // 清空旧状态
    ghostLayer.innerHTML = '';
    liveGhosts = [];
    ghostSpawnQueue = [];
    gameDefeated = 0;
    if (ghostDefeatedEl) ghostDefeatedEl.textContent = '0';

    // 生成出怪队列：19 只普通邪祟（洗牌）依次出现，最后 boss
    var now = performance.now();
    var types = GHOST_PLAN.slice();
    for (var i = types.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = types[i]; types[i] = types[j]; types[j] = tmp;
    }
    var t = now + 700;
    for (var k = 0; k < types.length; k++) {
      ghostSpawnQueue.push({ type: types[k], at: t });
      if (k < 6) {
        t += 1350 + Math.random() * 700;   // 前 5~6 只：维持原速（约 1.35~2.05s 一只）
      } else {
        t += 950 + Math.random() * 500;    // 之后提速：约 0.95~1.45s 一只（比原来快约 30%）
      }
    }
    ghostSpawnQueue.push({ type: 'boss', at: t + 1000 });
    gameLastT = now;
  }

  // 两个矩形（中心 x/y + 宽高）是否冲突（含间距），用于保证鬼怪热区互不叠加
  function rectConflict(ax, ay, aw, ah, bx, by, bw, bh, gapX, gapY) {
    gapX = (gapX === undefined) ? GHOST_GAP_X : gapX;
    gapY = (gapY === undefined) ? GHOST_GAP_Y : gapY;
    return !(
      ax + aw / 2 + gapX <= bx - bw / 2 ||
      bx + bw / 2 + gapX <= ax - aw / 2 ||
      ay + ah / 2 + gapY <= by - bh / 2 ||
      by + bh / 2 + gapY <= ay - ah / 2
    );
  }

  // 找到一个不与现存鬼怪冲突的出生位置；找不到则返回 null（下一帧再试）
  function pickSpawnSpot(type, w, h) {
    var i, lane, y, x, ok;
    if (type === 'boss') {
      // boss 更高：占两条相邻泳道，找一组没被占用的
      var pairs = [[0, 1], [1, 2], [2, 3]];
      for (i = pairs.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = pairs[i]; pairs[i] = pairs[j]; pairs[j] = t;
      }
      for (i = 0; i < pairs.length; i++) {
        y = GHOST_LANES[pairs[i][0]] + GHOST_LANE_H;   // 两泳道交界处
        x = 1550 + Math.random() * 70;
        ok = true;
        for (var k = 0; k < liveGhosts.length; k++) {
          var o = liveGhosts[k];
          if (o.dead) continue;
          if (rectConflict(x, y, w, h, o.x, o.y, o.w, o.h, GHOST_GAP_X, GHOST_GAP_Y + 6)) { ok = false; break; }
        }
        if (ok) return { x: x, y: y };
      }
      return null;
    }
    var order = [0, 1, 2, 3];
    for (i = order.length - 1; i > 0; i--) {
      var jj = Math.floor(Math.random() * (i + 1));
      var tt = order[i]; order[i] = order[jj]; order[jj] = tt;
    }
    for (i = 0; i < order.length; i++) {
      lane = order[i];
      y = GHOST_LANES[lane] + GHOST_LANE_H / 2 + (Math.random() * 8 - 4);
      x = 1590 + Math.random() * 140;
      ok = true;
      for (var m = 0; m < liveGhosts.length; m++) {
        var og = liveGhosts[m];
        if (og.dead) continue;
        if (rectConflict(x, y, w, h, og.x, og.y, og.w, og.h)) { ok = false; break; }
      }
      if (ok) return { x: x, y: y };
    }
    return null;
  }

  function spawnGhost(type) {
    var d = GHOST_DEFS[type];
    if (!d || !ghostLayer) return null;
    var w = d.h * d.aspect, h = d.h;
    var spot = pickSpawnSpot(type, w, h);
    if (!spot) return null;
    var el = document.createElement('div');
    el.className = 'ghost ghost--' + type;
    el.style.width = w.toFixed(1) + 'px';
    el.style.height = h.toFixed(1) + 'px';
    el.innerHTML = '<img src="' + d.img + '" alt="" draggable="false">';
    var g = {
      type: type, def: d, el: el,
      x: spot.x, y: spot.y, w: w, h: h,
      hp: d.hp, scale: 1, dead: false,
      phase: Math.random() * 6.28
    };
    el.style.transform = 'translate3d(' + (g.x - w / 2).toFixed(1) + 'px,' + (g.y - h / 2).toFixed(1) + 'px,0) scale(1)';
    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      hitGhost(g);
    });
    ghostLayer.appendChild(el);
    liveGhosts.push(g);
    return g;
  }

  function ghostTransform(g, yy) {
    return 'translate3d(' + (g.x - g.w / 2).toFixed(1) + 'px,' + (yy - g.h / 2).toFixed(1) + 'px,0) scale(' + g.scale.toFixed(3) + ')';
  }

  function hitGhost(g) {
    if (state !== 'game' || gameState !== 'play' || g.dead) return;
    g.hp--;
    g.scale *= 0.9;   // 受击：每次点击形态缩小 10%
    g.el.style.transform = ghostTransform(g, g.y);
    g.el.classList.add('hit');
    setTimeout(function () { g.el.classList.remove('hit'); }, 130);
    if (g.hp <= 0) killGhost(g, true);
  }

  function killGhost(g, byPlayer) {
    if (g.dead) return;
    g.dead = true;
    g.el.classList.add('dead');
    g.el.style.pointerEvents = 'none';
    setTimeout(function () {
      if (g.el.parentNode) g.el.parentNode.removeChild(g.el);
    }, 380);
    var idx = liveGhosts.indexOf(g);
    if (idx >= 0) liveGhosts.splice(idx, 1);
    gameDefeated++;
    if (ghostDefeatedEl) ghostDefeatedEl.textContent = String(gameDefeated);
    if (!byPlayer) guardAssist();
    if (gameDefeated >= GHOST_TOTAL) {
      setTimeout(function () { if (gameState === 'play' && state === 'game') finishGame(); }, 450);
    }
  }

  function guardAssist() {
    [fxsWrap, qinglongWrap, baihuWrap].forEach(function (el) {
      el.classList.add('assist');
      setTimeout(function () { el.classList.remove('assist'); }, 420);
    });
    showGameToast('方相氏与青龙白虎及时赶到，替你驱除了一只漏网邪祟');
  }

  function showGameToast(msg) {
    if (!gameToast) return;
    gameToast.textContent = msg;
    gameToast.hidden = false;
    requestAnimationFrame(function () { gameToast.classList.add('show'); });
    clearTimeout(assistToastTimer);
    assistToastTimer = setTimeout(function () {
      gameToast.classList.remove('show');
      setTimeout(function () { if (gameToast) gameToast.hidden = true; }, 320);
    }, 1600);
  }

  function updateGame() {
    if (state !== 'game') return;
    var now = performance.now();
    if (gameState !== 'play') { gameLastT = now; return; }
    var dt = Math.min(0.05, Math.max(0, (now - gameLastT) / 1000));
    gameLastT = now;

    // 出怪（时间不定、低频）：若当前没有不重叠的空位，则压后并整体顺延后续队列，避免堆叠
    while (ghostSpawnQueue.length && now >= ghostSpawnQueue[0].at) {
      var job = ghostSpawnQueue[0];
      var spawned = spawnGhost(job.type);
      if (!spawned) break;
      ghostSpawnQueue.shift();
      var wait = now - job.at;
      if (wait > 0) {
        for (var qi = 0; qi < ghostSpawnQueue.length; qi++) ghostSpawnQueue[qi].at += wait;
      }
    }

    // 鬼怪向左移动；同泳道（垂直范围有交叠）内保持前后间距，热区永不叠加
    for (var i = liveGhosts.length - 1; i >= 0; i--) {
      var g = liveGhosts[i];
      if (g.dead) continue;
      g.x -= g.def.speed * dt;
      if (g.x <= GAME_AUTO_KILL_X) { killGhost(g, false); continue; }
      for (var j = 0; j < liveGhosts.length; j++) {
        var o = liveGhosts[j];
        if (o === g || o.dead) continue;
        // 垂直方向有交叠时，不能越过前方（x 更小）的鬼怪
        if (Math.abs(g.y - o.y) * 2 < g.h + o.h + 18 && o.x < g.x) {
          var limit = o.x + o.w / 2 + GHOST_GAP_X + g.w / 2;
          if (g.x < limit) g.x = limit;
        }
      }
      var yy = g.y + Math.sin(now / 640 + g.phase) * 4;
      g.el.style.transform = ghostTransform(g, yy);
    }
  }

  function finishGame() {
    if (gameState !== 'play') return;
    gameState = 'end';
    ghostSpawnQueue = [];
    // 清掉画面上残余（理论上已全部消灭）
    liveGhosts.slice().forEach(function (g) { if (!g.dead) killGhost(g, true); });
    // 淡出游戏场景
    gameScene.classList.remove('show');
    setTimeout(function () { gameScene.hidden = true; }, 700);
    // 切换到"打鬼与升仙"结束屏
    state = 'ending';
    gameState = 'none';
    if (endingScene) {
      endingScene.hidden = false;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { endingScene.classList.add('show'); });
      });
    }
    // 结束文案需停留 5s 后「升仙」高亮可点
    beginDwell(DWELL_MS, {
      lock: [ascendLink], tipEl: endingTip,
      tipWait: '请先阅读介绍', tipReady: '点击高亮的“升仙”，继续升仙之旅'
    });
  }

  /* ================= 升仙图场景：画幅展开 + 下半屏墓室小模型 ================= */
  function ensureAscend() {
    if (ascendInited) return;
    if (!tombModel) return;
    ascendInited = true;
    ascendRenderer = new THREE.WebGLRenderer({ canvas: ascendModelCanvas, antialias: true, alpha: true });
    ascendRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ascendRenderer.setSize(ASCEND_W, ASCEND_H, false);
    ascendRenderer.setClearColor(0x000000, 0);
    ascendRenderer.outputEncoding = THREE.sRGBEncoding;

    ascendScene3D = new THREE.Scene();
    ascendCam = new THREE.PerspectiveCamera(32, ASCEND_W / ASCEND_H, 0.1, 300);
    ascendScene3D.add(new THREE.AmbientLight(0xffffff, 0.50));
    var key = new THREE.DirectionalLight(0xffffff, 0.62);
    key.position.set(12, 18, 10);
    ascendScene3D.add(key);
    var fill = new THREE.DirectionalLight(0xfff0dc, 0.22);
    fill.position.set(-10, 8, -12);
    ascendScene3D.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.16);
    rim.position.set(2, 6, -16);
    ascendScene3D.add(rim);

    // 克隆主墓室模型（保留剖视隐藏状态：屋顶/屋脊等不可见，露出室内）
    ascendModel = tombModel.clone(true);
    ascendScene3D.add(ascendModel);
    // 升仙图所在位置：墓顶平脊下表面的贴图面（隐藏中，但包围盒仍可用于定位）
    var plate = ascendModel.getObjectByName('Surface_顶脊升仙图');
    if (plate) {
      var pbox = new THREE.Box3().setFromObject(plate);
      ascendRidgeAnchor = pbox.getCenter(new THREE.Vector3());
    }

    var box = new THREE.Box3().setFromObject(ascendModel);
    var c = box.getCenter(new THREE.Vector3());
    if (!ascendRidgeAnchor) ascendRidgeAnchor = c.clone();
    ascendControls = new THREE.OrbitControls(ascendCam, ascendModelCanvas);
    ascendControls.enableDamping = true;
    ascendControls.dampingFactor = 0.08;
    ascendControls.enablePan = false;
    ascendControls.enableZoom = false;   // 取消任意缩放：模型固定大小，只允许拖动旋转
    ascendControls.rotateSpeed = 0.78;
    ascendControls.minPolarAngle = THREE.MathUtils.degToRad(8);
    ascendControls.maxPolarAngle = THREE.MathUtils.degToRad(62);
    ascendControls.minDistance = 8;
    ascendControls.maxDistance = 32;
    ascendControls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.ROTATE };
    ascendControls.target.copy(c);
    // 画布 960×700：相机拉近，让墓室模型占满左半幅（固定大小）
    var offset = new THREE.Vector3(11.2, 12.8, 11.4).multiplyScalar(0.74);
    ascendCam.position.copy(c).add(offset);
    ascendControls.update();
  }

  // 把「升仙图所在 · 墓顶平脊」标记投影到小模型画布上
  function updateAscendHot() {
    if (!ascendRidgeAnchor || !ascendRidgeHot || !ascendCam) return;
    var v = ascendRidgeAnchor.clone().project(ascendCam);
    var x = (v.x * 0.5 + 0.5) * ASCEND_W;
    var y = (-v.y * 0.5 + 0.5) * ASCEND_H;
    var ok = v.z < 1 && x > -20 && x < ASCEND_W + 20 && y > -20 && y < ASCEND_H + 20;
    ascendRidgeHot.style.visibility = ok ? 'visible' : 'hidden';
    ascendRidgeHot.style.left = x.toFixed(1) + 'px';
    ascendRidgeHot.style.top = y.toFixed(1) + 'px';
  }

  function startAscendScene() {
    if (state !== 'ending') return;
    cancelDwell();
    dwellReady = false;
    state = 'ascend';
    // 淡出「打鬼与升仙」
    if (endingScene) {
      endingScene.classList.remove('show');
      setTimeout(function () { if (state !== 'ending') endingScene.hidden = true; }, 700);
    }
    // 显示升仙图场景
    ascendScene.hidden = false;
    ensureAscend();
    ascendScroll.classList.remove('is-open', 'is-hint');
    ascendMapHot.hidden = true;
    ascendMapHot.classList.remove('is-locked');
    ascendTip.textContent = '';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ascendScene.classList.add('show');
        // 画幅从中轴向两侧展开
        setTimeout(function () {
          if (state === 'ascend') ascendScroll.classList.add('is-open');
        }, 300);
      });
    });
    // 文案需停留 5s，之后升仙图略微放大高亮并可点击
    beginDwell(DWELL_MS, {
      lock: [ascendMapHot], tipEl: ascendTip,
      tipWait: '请先阅读介绍', tipReady: '点击放大的升仙图，查看细节'
    }, function () {
      if (state !== 'ascend') return;
      ascendScroll.classList.add('is-hint');
      ascendMapHot.hidden = false;
    });
    window.dispatchEvent(new CustomEvent('h5:ascend-open'));
  }

  /* ---------- 升仙图：分砖（20 块 → 5×4 排在左半幅）+ 拼图介绍 ---------- */
  // 20 块碎片：竖切成 20 条，5 列 × 4 行排在画幅左半（960 宽）并放大
  var PUZZLE_STRIP_W = 85, PUZZLE_STRIP_H = 121.7, PUZZLE_IMG_LEFT = 110, PUZZLE_IMG_TOP = 479.2;
  var PUZZLE_GRID_W = 128, PUZZLE_GRID_H = 183.3, PUZZLE_GRID_X0 = 128, PUZZLE_GRID_Y0 = 149.4;
  var PUZZLE_GAP_X = 144, PUZZLE_GAP_Y = 199.3;

  function buildPuzzlePieces(finalGrid) {
    if (!puzzlePieces) return;
    puzzlePieces.innerHTML = '';
    for (var i = 0; i < 20; i++) {
      var p = document.createElement('div');
      p.className = 'ppiece' + (finalGrid ? ' is-grid' : '');
      p.style.backgroundImage = 'url(assets/images/ascend_map.webp)';
      p.style.backgroundSize = '2000% 100%';
      p.style.backgroundPosition = (i / 19 * 100).toFixed(4) + '% 0%';
      var col = i % 5, row = Math.floor(i / 5);
      if (finalGrid) {
        p.style.left = (PUZZLE_GRID_X0 + col * PUZZLE_GAP_X) + 'px';
        p.style.top = (PUZZLE_GRID_Y0 + row * PUZZLE_GAP_Y) + 'px';
        p.style.width = PUZZLE_GRID_W + 'px';
        p.style.height = PUZZLE_GRID_H + 'px';
      } else {
        p.style.left = (PUZZLE_IMG_LEFT + i * PUZZLE_STRIP_W) + 'px';
        p.style.top = PUZZLE_IMG_TOP + 'px';
        p.style.width = PUZZLE_STRIP_W + 'px';
        p.style.height = PUZZLE_STRIP_H + 'px';
      }
      puzzlePieces.appendChild(p);
    }
    if (finalGrid) return;
    // 先按居中整图位置铺好（与卷轴图重合），下一帧起错峰飞向 5×4 网格并放大
    void puzzlePieces.offsetWidth;
    var pieces = puzzlePieces.children;
    for (var k = 0; k < pieces.length; k++) {
      (function (el, idx) {
        var delay = (idx * 35) + 'ms';
        el.style.transition = 'left .9s cubic-bezier(.22,.68,.3,1) ' + delay +
          ', top .9s cubic-bezier(.22,.68,.3,1) ' + delay +
          ', width .9s cubic-bezier(.22,.68,.3,1) ' + delay +
          ', height .9s cubic-bezier(.22,.68,.3,1) ' + delay;
        var c = idx % 5, r = Math.floor(idx / 5);
        el.style.left = (PUZZLE_GRID_X0 + c * PUZZLE_GAP_X) + 'px';
        el.style.top = (PUZZLE_GRID_Y0 + r * PUZZLE_GAP_Y) + 'px';
        el.style.width = PUZZLE_GRID_W + 'px';
        el.style.height = PUZZLE_GRID_H + 'px';
        el.classList.add('is-grid');
      })(pieces[k], k);
    }
  }

  function beginPuzzleTextDwell() {
    beginDwell(DWELL_MS, {
      lock: [puzzleStartBtn], tipEl: puzzleTip,
      tipWait: '请先阅读介绍', tipReady: '阅读完毕，点击“开始拼图”'
    }, function () {
      if (state !== 'puzzleIntro') return;
      puzzleStartBtn.hidden = false;
      requestAnimationFrame(function () { puzzleStartBtn.classList.add('show'); });
    });
  }

  function startPuzzleIntro() {
    if (state !== 'ascend') return;
    cancelDwell();
    dwellReady = false;
    state = 'puzzleIntro';
    ascendMapHot.hidden = true;
    ascendMapHot.classList.remove('is-locked');
    // 模型和文字淡出，升仙图转移到屏幕正中
    ascendScroll.classList.remove('is-hint');
    ascendScroll.classList.add('is-center');
    ascendScene.classList.add('is-step2');
    // 准备分砖场景
    puzzleIntro.hidden = false;
    puzzleIntro.classList.remove('is-leave');
    puzzlePieces.innerHTML = '';
    puzzleText.classList.remove('show');
    puzzleTip.textContent = '';
    puzzleStartBtn.hidden = true;
    puzzleStartBtn.classList.remove('show', 'is-locked');
    // 850ms 后卷轴到达正中 → 碎片接替并飞向左侧 5×4 网格
    setTimeout(function () {
      if (state !== 'puzzleIntro') return;
      ascendScene.classList.add('is-split');
      buildPuzzlePieces(false);
    }, 880);
    // 碎片飞行时右侧配文淡入，随后 5s 滞留，结束后下方出现【开始拼图】
    setTimeout(function () {
      if (state !== 'puzzleIntro') return;
      puzzleText.classList.add('show');
      beginPuzzleTextDwell();
    }, 1150);
    window.dispatchEvent(new CustomEvent('h5:puzzle-intro'));
  }

  function onAscendMapClick(e) {
    if (e) e.stopPropagation();
    if (state !== 'ascend' || !dwellReady) return;
    window.dispatchEvent(new CustomEvent('h5:ascend-map-click'));
    startPuzzleIntro();
  }

  function onPuzzleStart(e) {
    if (e) e.stopPropagation();
    if (state !== 'puzzleIntro' || !dwellReady) return;
    cancelDwell();
    state = 'puzzleGame';
    window.dispatchEvent(new CustomEvent('h5:puzzle-start'));
    if (puzzleIntro) puzzleIntro.classList.add('is-leave');
    setTimeout(function () { if (state === 'puzzleGame' && puzzleIntro) puzzleIntro.hidden = true; }, 650);
    if (ascendScene) ascendScene.classList.remove('show');
    // 显示拼图游戏场景并开始
    puzzleGame.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        puzzleGame.classList.add('show');
        startPuzzleGame();
      });
    });
  }

  /* ================= 升仙图拼图游戏 ================= */
  // 上半屏 10×2 随机散乱区；下半屏长矩形浅白框（20 个 87×125 槽位，合起来 1740×125）
  var PG_GRID = { x0: 138, y0: 47, w: 150, h: 215, gapX: 16, gapY: 16, cols: 10 };
  var PG_FRAME = { x: 90, y: 747.5, w: 1740, h: 125, slotW: 87, slotH: 125 };
  var PG_CENTER = { x: 110, y: 479.2, w: 85, h: 121.7 };
  var PG_HALF = { x: 160, yTop: 300, yBot: 559.1, w: 160, h: 229.1 };
  var pgPieces = [];       // { idx, el, x, y, w, h, placed, group }
  var pgGroups = [];       // { pieces: [..], placed }
  var pgPlaced = 0, pgDrag = null, pgSub = 'grid';

  function stagePoint(e) {
    var r = stage.getBoundingClientRect();
    var sc = r.width / 1920 || 1;
    return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
  }

  function pgSetPiece(p, x, y, w, h, dur, delay) {
    p.x = x; p.y = y; p.w = w; p.h = h;
    var el = p.el;
    if (dur) {
      var d = dur + 'ms';
      var dl = delay ? (' ' + delay + 'ms') : '';
      el.style.transition = 'left ' + d + ' ease' + dl + ', top ' + d + ' ease' + dl +
        ', width ' + d + ' ease' + dl + ', height ' + d + ' ease' + dl;
    } else {
      el.style.transition = 'none';
    }
    el.style.left = x.toFixed(1) + 'px';
    el.style.top = y.toFixed(1) + 'px';
    el.style.width = w.toFixed(1) + 'px';
    el.style.height = h.toFixed(1) + 'px';
    if (!dur) void el.offsetWidth;
  }

  function buildPuzzleGame(finalGrid) {
    puzzleFrame.innerHTML = '';
    for (var s = 0; s < 20; s++) {
      var sl = document.createElement('div');
      sl.className = 'puzzle-slot';
      puzzleFrame.appendChild(sl);
    }
    puzzleGamePieces.innerHTML = '';
    puzzleGamePieces.style.display = '';
    puzzleGamePieces.style.opacity = '1';
    puzzleGamePieces.style.transition = 'none';
    puzzleHalves.hidden = true;
    puzzleHalves.classList.remove('show');
    if (puzzleFrame) puzzleFrame.classList.remove('is-hidden');
    if (puzzleGameHint) puzzleGameHint.classList.remove('is-hidden');
    pgPieces = []; pgGroups = []; pgPlaced = 0; pgSub = 'grid';
    // 洗牌：20 个碎片内容随机分配到 10×2 格子
    var order = [];
    for (var i = 0; i < 20; i++) order.push(i);
    for (var a = order.length - 1; a > 0; a--) {
      var b = Math.floor(Math.random() * (a + 1));
      var tt = order[a]; order[a] = order[b]; order[b] = tt;
    }
    for (var k = 0; k < 20; k++) {
      var idx = order[k];
      var el = document.createElement('div');
      el.className = 'gpiece';
      el.style.backgroundImage = 'url(assets/images/ascend_map.webp)';
      el.style.backgroundSize = '2000% 100%';
      el.style.backgroundPosition = (idx / 19 * 100).toFixed(4) + '% 0%';
      var p = { idx: idx, el: el, x: 0, y: 0, w: 0, h: 0, placed: false, group: null };
      if (finalGrid) {
        var col = k % 10, row = Math.floor(k / 10);
        pgSetPiece(p,
          PG_GRID.x0 + col * (PG_GRID.w + PG_GRID.gapX),
          PG_GRID.y0 + row * (PG_GRID.h + PG_GRID.gapY),
          PG_GRID.w, PG_GRID.h, 0, 0);
      } else {
        // 过渡起点：分砖介绍页左侧 5×4 的坐标
        pgSetPiece(p,
          PUZZLE_GRID_X0 + (k % 5) * PUZZLE_GAP_X,
          PUZZLE_GRID_Y0 + Math.floor(k / 5) * PUZZLE_GAP_Y,
          PUZZLE_GRID_W, PUZZLE_GRID_H, 0, 0);
      }
      attachPieceDrag(p);
      puzzleGamePieces.appendChild(el);
      pgPieces.push(p);
    }
    for (var g = 0; g < pgPieces.length; g++) {
      var grp = { pieces: [pgPieces[g]], placed: false };
      pgPieces[g].group = grp;
      pgGroups.push(grp);
    }
  }

  // 从 5×4 左侧位置飞散到上半屏 10×2 随机网格
  function shuffleToUpperGrid() {
    for (var slot = 0; slot < 20; slot++) {
      var p = pgPieces[slot];
      var col = slot % 10, row = Math.floor(slot / 10);
      pgSetPiece(p,
        PG_GRID.x0 + col * (PG_GRID.w + PG_GRID.gapX),
        PG_GRID.y0 + row * (PG_GRID.h + PG_GRID.gapY),
        PG_GRID.w, PG_GRID.h, 760, slot * 12);
    }
  }

  function startPuzzleGame() {
    buildPuzzleGame(false);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (state === 'puzzleGame' && pgSub === 'grid') shuffleToUpperGrid();
      });
    });
  }

  function attachPieceDrag(p) {
    p.el.addEventListener('pointerdown', function (e) {
      if (state !== 'puzzleGame' || pgSub !== 'grid') return;
      if (p.placed) return;
      e.preventDefault();
      startPieceDrag(p, e);
    });
  }

  function groupBounds(grp) {
    var left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    grp.pieces.forEach(function (q) {
      left = Math.min(left, q.x); top = Math.min(top, q.y);
      right = Math.max(right, q.x + q.w); bottom = Math.max(bottom, q.y + q.h);
    });
    return { left: left, top: top, right: right, bottom: bottom, w: right - left, h: bottom - top };
  }
  function groupMinIdx(grp) {
    var m = Infinity; grp.pieces.forEach(function (q) { if (q.idx < m) m = q.idx; }); return m;
  }
  function groupMaxIdx(grp) {
    var m = -1; grp.pieces.forEach(function (q) { if (q.idx > m) m = q.idx; }); return m;
  }

  function startPieceDrag(p, e) {
    var grp = p.group;
    if (!grp || grp.placed) return;
    var pt = stagePoint(e);
    var b = groupBounds(grp);
    pgDrag = {
      group: grp,
      startX: pt.x, startY: pt.y,
      bounds: b,
      orig: grp.pieces.map(function (q) { return { piece: q, ox: q.x, oy: q.y }; }),
      moved: false
    };
    grp.pieces.forEach(function (q) {
      q.el.classList.add('is-dragging');
      q.el.style.transition = 'none';
      q.el.style.zIndex = 40 + q.idx;
    });
    window.addEventListener('pointermove', onPieceDragMove);
    window.addEventListener('pointerup', onPieceDragEnd);
    window.addEventListener('pointercancel', onPieceDragEnd);
  }

  function onPieceDragMove(e) {
    if (!pgDrag) return;
    var pt = stagePoint(e);
    var dx = pt.x - pgDrag.startX, dy = pt.y - pgDrag.startY;
    dx = Math.max(-pgDrag.bounds.left, Math.min(1920 - pgDrag.bounds.right, dx));
    dy = Math.max(-pgDrag.bounds.top, Math.min(1080 - pgDrag.bounds.bottom, dy));
    if (Math.abs(dx) + Math.abs(dy) > 4) pgDrag.moved = true;
    pgDrag.orig.forEach(function (o) {
      o.piece.x = o.ox + dx; o.piece.y = o.oy + dy;
      o.piece.el.style.left = o.piece.x.toFixed(1) + 'px';
      o.piece.el.style.top = o.piece.y.toFixed(1) + 'px';
    });
  }

  function onPieceDragEnd() {
    if (!pgDrag) return;
    var drag = pgDrag;
    pgDrag = null;
    window.removeEventListener('pointermove', onPieceDragMove);
    window.removeEventListener('pointerup', onPieceDragEnd);
    window.removeEventListener('pointercancel', onPieceDragEnd);
    drag.group.pieces.forEach(function (q) {
      q.el.classList.remove('is-dragging');
      q.el.style.zIndex = '';
    });
    if (!drag.moved) return;
    trySnapOnDrop(drag.group);
  }

  function moveGroupBy(grp, dx, dy, dur) {
    grp.pieces.forEach(function (q) {
      pgSetPiece(q, q.x + dx, q.y + dy, q.w, q.h, dur, 0);
    });
  }

  function mergeGroups(leftGrp, rightGrp) {
    // leftGrp 在左、rightGrp 在右，且编号连续
    var merged = { pieces: leftGrp.pieces.concat(rightGrp.pieces), placed: false };
    merged.pieces.sort(function (a, b) { return a.idx - b.idx; });
    merged.pieces.forEach(function (q) {
      q.group = merged;
      if (merged.pieces.length > 1) q.el.classList.add('is-snapped');
    });
    var li = pgGroups.indexOf(leftGrp), ri = pgGroups.indexOf(rightGrp);
    pgGroups = pgGroups.filter(function (g) { return g !== leftGrp && g !== rightGrp; });
    pgGroups.push(merged);
    return merged;
  }

  function placeGroupInFrame(grp) {
    grp.placed = true;
    grp.pieces.forEach(function (q) {
      q.placed = true;
      q.el.classList.remove('is-snapped', 'is-dragging');
      q.el.classList.add('is-placed');
      q.el.style.pointerEvents = 'none';
      pgSetPiece(q, PG_FRAME.x + q.idx * PG_FRAME.slotW, PG_FRAME.y, PG_FRAME.slotW, PG_FRAME.slotH, 240, 0);
    });
    pgPlaced += grp.pieces.length;
    if (pgPlaced >= 20) {
      pgSub = 'done';
      setTimeout(puzzleComplete, 520);
    }
  }

  function trySnapOnDrop(grp) {
    if (grp.placed) return;
    var b = groupBounds(grp);
    // 1) 拖到下方框内自己的正确位置 → 固定内嵌
    var lo = groupMinIdx(grp), hi = groupMaxIdx(grp);
    var tx = PG_FRAME.x + lo * PG_FRAME.slotW;
    var tCenterY = PG_FRAME.y + PG_FRAME.slotH / 2;
    var cCenterY = (b.top + b.bottom) / 2;
    if (Math.abs(b.left - tx) < 95 && Math.abs(cCenterY - tCenterY) < 90) {
      placeGroupInFrame(grp);
      return;
    }
    // 2) 与相邻的正确碎片/整块吸附
    for (var i = 0; i < pgGroups.length; i++) {
      var H = pgGroups[i];
      if (H === grp || H.placed) continue;
      var hb = groupBounds(H);
      // grp 在左，H 在右
      if (hi + 1 === groupMinIdx(H)) {
        if (Math.abs(b.right - hb.left) < 70 &&
            Math.abs((b.top + b.bottom) / 2 - (hb.top + hb.bottom) / 2) < 55) {
          var dy = (hb.top + hb.bottom) / 2 - (b.top + b.bottom) / 2;
          var dx = hb.left - b.w - b.left;
          moveGroupBy(grp, dx, dy, 180);
          setTimeout(function (a, b2) { return function () { mergeGroups(a, b2); }; }(grp, H), 190);
          return;
        }
      }
      // H 在左，grp 在右
      if (groupMaxIdx(H) + 1 === lo) {
        if (Math.abs(b.left - hb.right) < 70 &&
            Math.abs((b.top + b.bottom) / 2 - (hb.top + hb.bottom) / 2) < 55) {
          var dy2 = (hb.top + hb.bottom) / 2 - (b.top + b.bottom) / 2;
          var dx2 = hb.right - b.left;
          moveGroupBy(grp, dx2, dy2, 180);
          setTimeout(function (h, g2) { return function () { mergeGroups(h, g2); }; }(H, grp), 190);
          return;
        }
      }
    }
  }

  function puzzleComplete() {
    if (state !== 'puzzleGame') return;
    // 1) 重新聚成整块，移到全图正中
    var all = pgPieces.slice().sort(function (a, b) { return a.idx - b.idx; });
    all.forEach(function (q) {
      q.el.classList.remove('is-placed', 'is-snapped');
      q.el.classList.add('is-whole');
      pgSetPiece(q, PG_CENTER.x + q.idx * PG_CENTER.w, PG_CENTER.y, PG_CENTER.w, PG_CENTER.h, 800, 0);
    });
    if (puzzleFrame) puzzleFrame.classList.add('is-hidden');
    if (puzzleGameHint) puzzleGameHint.classList.add('is-hidden');
    // 2) 随后分为两半，动态变为上下两张图
    setTimeout(function () {
      if (state !== 'puzzleGame') return;
      all.forEach(function (q) {
        var isTop = q.idx < 10;
        var i = isTop ? q.idx : q.idx - 10;
        pgSetPiece(q, PG_HALF.x + i * PG_HALF.w, isTop ? PG_HALF.yTop : PG_HALF.yBot,
          PG_HALF.w, PG_HALF.h, 900, 0);
      });
      setTimeout(function () {
        if (state !== 'puzzleGame') return;
        pgSub = 'split';
        // 无缝换成两张完整图（左半在上、右半在下）
        puzzleGamePieces.style.transition = 'opacity .35s ease';
        puzzleGamePieces.style.opacity = '0';
        puzzleHalves.hidden = false;
        requestAnimationFrame(function () { puzzleHalves.classList.add('show'); });
        setTimeout(function () {
          if (state === 'puzzleGame') puzzleGamePieces.style.display = 'none';
        }, 380);
        window.dispatchEvent(new CustomEvent('h5:puzzle-split'));
        // 分成两张后停住：整幅图黄色光晕呼吸，鼠标悬浮放大发光，点击才进入人物动态环节
        setTimeout(function () {
          if (state === 'puzzleGame' && pgSub === 'split') puzzleHalves.classList.add('is-ready');
        }, 420);
      }, 960);
    }, 900);
  }

  /* ================= 升仙图：神仙人物动态 + 依次高亮讲解 ================= */
  // box = [u0, v0, u1, v1]：在全卷图中的归一化区域（u 横向 0~100，v 纵向 0~100）
  var FIGURES = [
    { key: 'nvwa', name: '女娲', box: [1.6, 5, 5.5, 77],
      cutouts: [{ src: 'assets/figures/nvwa.webp', box: [1.6, 5, 5.5, 77] }], brick: 'assets/originals/nvwa.webp',
      desc: '女娲：人首蛇身，高髻绾发，着蓝紫衣，端坐云气之间，蛇尾盘曲。女娲是传说中的造人与补天大神，与伏羲并称，象征生命繁衍与宇宙初创；她出现在升仙图前端，护卫墓主夫妇踏上升仙之路。' },
    { key: 'yueliang', name: '月亮', box: [6.6, 4, 11.6, 93],
      cutouts: [{ src: 'assets/figures/yueliang.webp', box: [6.6, 4, 11.6, 93] }], brick: 'assets/originals/yueliang.webp',
      desc: '月亮：一轮圆月，月中蟾蜍伏卧、桂树折枝，衬以朱红地色。月宫是汉代人心中的仙境，月中蟾蜍与桂树象征长生不死；月亮与太阳金乌遥相呼应，日月同辉，寓意阴阳和合、周行不息。' },
    { key: 'chijie', name: '持节方士', box: [13.7, 3, 17.7, 94],
      cutouts: [{ src: 'assets/figures/chijie.webp', box: [13.7, 3, 17.7, 94] }], brick: null,
      desc: '持节方士：白发长须的羽衣仙翁，双手持三节节杖，着紫衣红裙，侧身而行。方士持节“导引”墓主夫妇的灵魂升天，是升仙队伍的向导，也是汉代方术之士与神仙信仰的生动写照。' },
    { key: 'erqinglong', name: '二青龙', box: [17.6, 8, 26.2, 94],
      cutouts: [{ src: 'assets/figures/erqinglong.webp', box: [17.6, 8, 26.2, 94] }], brick: 'assets/originals/erqinglong.webp',
      desc: '二青龙：青色鳞身长龙，长角长须，张口腾跃，四足翻飞，两龙前后相随。青龙为东方之神、四象之首，主生机与祥瑞；双龙并游，为升仙队伍护航开道，象征乘云驾雾、飞升天界。' },
    { key: 'shuangxiaoyang', name: '双枭羊', box: [22, 4, 27.8, 68],
      cutouts: [{ src: 'assets/figures/shuangxiaoyang.webp', box: [22, 4, 27.8, 68] }], brick: 'assets/originals/shuangxiaoyang.webp',
      desc: '双枭羊：白色羽兽之身，长角卷耳，展翅腾跃，两只前后相随。枭羊是汉代想象中的瑞兽，翼兽腾跃、祥光相随，寓意祥瑞护佑、驱避邪祟，为升仙队伍助威开道。' },
    { key: 'zhuque', name: '朱雀', box: [50, 4, 56, 95],
      cutouts: [{ src: 'assets/figures/zhuque.webp', box: [50, 4, 56, 95] }], brick: 'assets/originals/zhuque.webp',
      desc: '朱雀：朱红羽身，长颈回首，张喙高冠，双翼舒展，长尾羽飘逸，赤足而行。朱雀为南方之神、四象之一，也是引导灵魂飞升的神鸟，正如贾谊《惜誓》所言“飞朱雀使先驱兮”，为升仙队伍先驱开道。' },
    { key: 'baihu', name: '白虎', box: [58.5, 6, 72, 76],
      cutouts: [{ src: 'assets/figures/baihu.webp', box: [58.5, 6, 72, 76] }], brick: 'assets/originals/baihu.webp',
      desc: '白虎：白色虎身，浓墨虎纹，张口露齿，四足腾跃，长尾后伸。白虎为西方之神、四象之一，主威猛驱邪；与青龙、朱雀相配，一路为墓主夫妇驱邪护法、佑护升仙。' },
    { key: 'xiannv', name: '仙女', box: [74.4, 3, 77.4, 64],
      cutouts: [{ src: 'assets/figures/xiannv.webp', box: [74.4, 3, 77.4, 64] }], brick: null,
      desc: '仙女：汉代仙女形象，高髻长裙，飘带飞举，侧身行进，衣袂飘飘。仙女是天上仙界的使者，前来接引墓主夫妇进入仙境，寄托着汉人对永生与美好境界的憧憬与向往。' },
    { key: 'bentu', name: '奔兔', box: [77, 25, 80.4, 64],
      cutouts: [{ src: 'assets/figures/bentu.webp', box: [77, 25, 80.4, 64] }], brick: null,
      desc: '奔兔：白兔长耳，四肢腾空疾奔，身姿矫健。兔为月中之精（玉兔），与月亮同出一脉，象征长生不死与祥瑞；腾跃奔行的姿态更添升仙队伍的动势与韵律。' },
    { key: 'liequan', name: '猎犬', box: [80.5, 36, 84.8, 64],
      cutouts: [{ src: 'assets/figures/liequan.webp', box: [80.5, 36, 84.8, 64] }], brick: null,
      desc: '猎犬：细腰长腿的猎犬，昂首疾走，身形修长，紧随升仙队伍。猎犬是墓主生前田猎所用的名犬，随主人一同升天；汉代升仙图常以生前所有之物入画，寓“事死如事生”。' },
    { key: 'chanchu', name: '蟾蜍', box: [81.3, 68, 85.2, 96],
      cutouts: [{ src: 'assets/figures/chanchu.webp', box: [81.3, 68, 85.2, 96] }], brick: null,
      desc: '蟾蜍：伏卧之蟾，背部有斑点，四肢屈曲，石青为身、手足留白。蟾蜍为月宫灵物，与桂树、月亮相配，象征长寿与不死；同时也有辟除毒邪、护佑平安之意。' },
    { key: 'fufu', name: '卜千秋夫妇', box: [80.5, 1, 86, 68],
      cutouts: [
        { src: 'assets/figures/qi.webp', box: [80.8, 1, 86, 34] },
        { src: 'assets/figures/fu.webp', box: [80.5, 31, 84.8, 68] }
      ], brick: 'assets/originals/fufu.webp',
      desc: '卜千秋夫妇：墓主卜千秋与夫人，男乘龙蛇（腾蛇），女乘三头凤，前后相随，翩翩而行。乘龙御凤正是汉代升仙想象的形式，寓墓主夫妇灵魂脱离尘世、飞升仙界；他们是整幅升仙图的核心主角。' },
    { key: 'fuxi', name: '伏羲', box: [84.2, 2, 89.6, 97],
      cutouts: [{ src: 'assets/figures/fuxi.webp', box: [84.2, 2, 89.6, 97] }], brick: 'assets/originals/fuxi.webp',
      desc: '伏羲：人首蛇身，黑发束顶、长须，着蓝领朱红长袍，蛇尾盘曲，尾端作扇形鳍。伏羲与女娲并称，是人文始祖、阴阳之始，在汉代图像中象征宇宙秩序与生命繁衍；与女娲遥相呼应，护佑升仙之旅圆满。' },
    { key: 'taiyang', name: '太阳', box: [90.5, 2, 96, 96],
      cutouts: [{ src: 'assets/figures/taiyang.webp', box: [90.5, 2, 96, 96] }], brick: 'assets/originals/taiyang.webp',
      desc: '太阳：朱红圆日一轮，日中黑色三足金乌展翅，四周火焰纹翻卷。日中有金乌，是汉人心中的太阳仙境；太阳与月亮相对，日月同辉、阴阳相济，象征天道运行与永恒光明。' },
    { key: 'huangshe', name: '黄蛇', box: [96, 1, 100, 98],
      cutouts: [{ src: 'assets/figures/huangshe.webp', box: [96, 1, 100, 98] }], brick: 'assets/originals/huangshe.webp',
      desc: '黄蛇：修长蛇身，通体朱砂红、黑色横斑，蛇首昂起，长尾盘曲。蛇是龙的原型，在汉代常被视为神灵的化身，寓意通行天地、护佑升仙；黄蛇位列全图最末，为升仙队伍收尾护行。' }
  ];
  var figBuilt = false, figIndex = -1, figFinaleTimer = null;
  var finaleMoonTimer = null, finaleMoonActive = false, endResetTimer = null;

  // 各形象宽高比（按抠图素材原始比例）与三行排版参数：
  // 原底图淡出后，动态单图按原顺序（女娲…黄蛇）整齐排在上半屏 3 行里，不再依赖与底图对齐
  var FIG_ASPECT = {
    nvwa: 548 / 760, yueliang: 773 / 760, chijie: 356 / 760, erqinglong: 2441 / 760,
    shuangxiaoyang: 766 / 385, zhuque: 1502 / 760, baihu: 883 / 330, xiannv: 576 / 760,
    bentu: 518 / 261, liequan: 889 / 409, chanchu: 524 / 306, fufu: 2.1,
    fuxi: 575 / 760, taiyang: 670 / 760, huangshe: 518 / 760
  };
  var FIG_ROW_DEFS = [
    { y: 22.5,  h: 160, gap: 26, items: ['nvwa', 'yueliang', 'chijie', 'erqinglong', 'shuangxiaoyang'] },
    { y: 196.5, h: 132, gap: 22, items: ['zhuque', 'baihu', 'xiannv', 'bentu', 'liequan'] },
    { y: 342.5, h: 175, gap: 24, items: ['chanchu', 'fufu', 'fuxi', 'taiyang', 'huangshe'] }
  ];
  // 成对出现的抠图（卜千秋夫妇：女乘三头凤在上、男乘龙蛇在下）
  var FIG_PARTS = {
    fufu: [
      { src: 'assets/figures/qi.webp', left: 0, top: 6, width: 54, height: 66 },
      { src: 'assets/figures/fu.webp', left: 45, top: 30, width: 55, height: 68 }
    ]
  };

  function buildFigureScene() {
    if (figBuilt || !figLayer) return;
    figBuilt = true;
    figLayer.innerHTML = '';
    var figByKey = {};
    FIGURES.forEach(function (f) { figByKey[f.key] = f; });
    var geometries = [];
    FIG_ROW_DEFS.forEach(function (row) {
      var widths = row.items.map(function (k) { return FIG_ASPECT[k] * row.h; });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) + row.gap * (row.items.length - 1);
      var x = (1920 - total) / 2;
      row.items.forEach(function (k, i) {
        geometries.push({ fig: figByKey[k], x: x, y: row.y, w: widths[i], h: row.h });
        x += widths[i] + row.gap;
      });
    });
    geometries.forEach(function (geo, gi) {
      var fig = geo.fig;
      if (!fig) return;
      var g = document.createElement('div');
      g.className = 'fig-group';
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', fig.name);
      g.style.left = geo.x.toFixed(1) + 'px';
      g.style.top = geo.y.toFixed(1) + 'px';
      g.style.width = geo.w.toFixed(1) + 'px';
      g.style.height = geo.h.toFixed(1) + 'px';
      g.style.setProperty('--fig-delay', (gi * 55) + 'ms');
      var glow = document.createElement('div');
      glow.className = 'fig-glow';
      g.appendChild(glow);
      var parts = FIG_PARTS[fig.key] || [{ src: fig.cutouts[0].src, left: 0, top: 0, width: 100, height: 100 }];
      parts.forEach(function (pt) {
        var img = document.createElement('img');
        img.src = pt.src;
        img.alt = fig.name;
        img.draggable = false;
        img.style.left = pt.left + '%';
        img.style.top = pt.top + '%';
        img.style.width = pt.width + '%';
        img.style.height = pt.height + '%';
        img.style.animationDuration = (2.8 + (gi % 5) * 0.42).toFixed(2) + 's';
        img.style.animationDelay = (-((gi * 0.37) % 2)).toFixed(2) + 's';
        g.appendChild(img);
      });
      g.addEventListener('click', function (e) { onFigureClick(gi, e); });
      figLayer.appendChild(g);
    });
  }

  function activateFigure(idx) {
    var groups = figLayer.children;
    for (var i = 0; i < groups.length; i++) {
      groups[i].classList.toggle('is-active', i === idx);
      groups[i].classList.remove('is-current', 'is-locked');
    }
    figIndex = idx;
  }

  function setFigureDesc(fig) {
    figName.textContent = fig.name;
    figBody.textContent = fig.desc;
    figDesc.classList.remove('swap');
    void figDesc.offsetWidth;
    figDesc.classList.add('swap');
  }

  function showFigureInfo(idx) {
    var fig = FIGURES[idx];
    if (!fig) return;
    setFigureDesc(fig);
    if (fig.brick) {
      figBrick.classList.remove('is-empty');
      figBrickImg.src = fig.brick;
      figBrickImg.style.display = 'block';
      figBrickCap.textContent = '原砖图 · ' + fig.name;
    } else {
      figBrick.classList.add('is-empty');
      figBrickImg.removeAttribute('src');
      figBrickImg.style.display = 'none';
      figBrickCap.textContent = '';
    }
    window.dispatchEvent(new CustomEvent('h5:figure-info', {
      detail: { index: idx, key: fig.key, name: fig.name, hasBrick: !!fig.brick }
    }));
  }

  function onFigureClick(idx, e) {
    if (e) e.stopPropagation();
    if (state !== 'figure' || idx !== figIndex || !dwellReady) return;
    var grp = figLayer.children[idx];
    showFigureInfo(idx);
    // 当前查询对象：黄色"下一个"高亮撤销，改为白色特效光，并保持放大状态
    grp.classList.remove('is-active');
    grp.classList.add('is-current');
    figIndex = idx;
    var next = idx + 1;
    if (next < FIGURES.length) {
      // 阅读期间当前对象为白色放大态（对应上方说明）；5s 后它恢复常态，下一个变为黄色高亮
      beginDwell(2000, {
        noSkip: true,   // 当前查询对象的白色高亮态始终保留 2s，即使调试时跳过其它滞留锁
        tipEl: figTip,
        tipWait: '请先阅读形象说明',
        tipReady: '下一个「' + FIGURES[next].name + '」已高亮，点击查看'
      }, function () {
        if (state !== 'figure') return;
        grp.classList.remove('is-current');
        activateFigure(next);
        figTip.textContent = '点击高亮的神仙或人物，查看其原砖图与形象说明';
      });
    } else {
      cancelDwell();
      dwellReady = true;
      figTip.textContent = '已依次看完十五组神仙与人物';
      window.dispatchEvent(new CustomEvent('h5:figure-done'));
      // 依次介绍完毕后，稍作停顿进入尾声：动态形象占上 2/3、文字占下 1/3
      setTimeout(function () {
        if (state === 'figure' && figIndex === idx) enterFigureClosing();
      }, 1800);
    }
  }

  // 尾声阶段：动态单图占上半 2/3（更大、更有活力），文字占下半 1/3
  function applyFigureFinalLayout() {
    var defs = [
      { y: 17,  h: 215, gap: 26, items: FIG_ROW_DEFS[0].items },
      { y: 257, h: 180, gap: 20, items: FIG_ROW_DEFS[1].items },
      { y: 462, h: 240, gap: 22, items: FIG_ROW_DEFS[2].items }
    ];
    var geoms = [];
    defs.forEach(function (row) {
      var widths = row.items.map(function (k) { return FIG_ASPECT[k] * row.h; });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) + row.gap * (row.items.length - 1);
      var x = (1920 - total) / 2;
      row.items.forEach(function (k, i) {
        geoms.push({ x: x, y: row.y, w: widths[i], h: row.h });
        x += widths[i] + row.gap;
      });
    });
    var groups = figLayer.children;
    for (var i = 0; i < groups.length && i < geoms.length; i++) {
      var g = groups[i], geo = geoms[i];
      g.style.left = geo.x.toFixed(1) + 'px';
      g.style.top = geo.y.toFixed(1) + 'px';
      g.style.width = geo.w.toFixed(1) + 'px';
      g.style.height = geo.h.toFixed(1) + 'px';
      var imgs = g.querySelectorAll('img');
      for (var j = 0; j < imgs.length; j++) {
        // 更有活力的动态：周期更短、幅度更大（配合 figLively）
        imgs[j].style.animationDuration = (1.35 + ((i + j) % 5) * 0.22).toFixed(2) + 's';
        imgs[j].style.animationDelay = (-((i * 0.23 + j * 0.17) % 1.2)).toFixed(2) + 's';
      }
    }
  }

  function enterFigureClosing() {
    if (state !== 'figure') return;
    activateFigure(-1);
    figStage.classList.add('is-final');
    applyFigureFinalLayout();
    figureScene.classList.add('is-closing');
    figTip.textContent = '';
    window.dispatchEvent(new CustomEvent('h5:figure-closing'));
    // 尾声有序动态 8s 后：抠图四散淡出 + 进入结尾画面
    scheduleFinaleAuto();
  }

  function scheduleFinaleAuto() {
    clearTimeout(figFinaleTimer);
    if (window.__NO_AUTO__) return;
    figFinaleTimer = setTimeout(function () {
      if (state === 'figure' && figureScene.classList.contains('is-closing')) enterFinale();
    }, 8000);
  }

  function enterFinale() {
    if (state !== 'figure') return;
    clearTimeout(figFinaleTimer);
    // 1) 动态抠图四散移动并淡出
    var groups = figLayer.children;
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      g.classList.remove('is-active', 'is-current', 'is-locked');
      g.classList.add('is-scatter');
      var ang = Math.random() * Math.PI * 2;
      var dist = 420 + Math.random() * 430;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      var rot = (Math.random() * 2 - 1) * 28;
      g.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) rotate(' + rot.toFixed(1) + 'deg)';
    }
    // 2) 稍后半拍：结尾画面三层同时渐入（上：后山墙壁画，中：升仙图原图，下：字幕）
    setTimeout(function () {
      if (state !== 'figure') return;
      finaleScene.hidden = false;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          finaleScene.classList.add('show');
          state = 'finale';
          setTimeout(function () {
            figureScene.classList.remove('show');
            setTimeout(function () {
              if (state === 'finale') figureScene.hidden = true;
            }, 650);
          }, 450);
          window.dispatchEvent(new CustomEvent('h5:finale'));
          // 5s 后：升仙图中的月亮高亮引导点击
          scheduleFinaleMoonAuto();
        });
      });
    }, 380);
  }

  function scheduleFinaleMoonAuto() {
    clearTimeout(finaleMoonTimer);
    if (window.__NO_AUTO__) return;
    finaleMoonTimer = setTimeout(function () {
      if (state === 'finale' && !finaleMoonActive) activateFinaleMoon();
    }, 5000);
  }

  function scheduleEndReset() {
    clearTimeout(endResetTimer);
    if (window.__NO_AUTO__) return;
    endResetTimer = setTimeout(function () {
      if (state !== 'end') return;
      if (endFade) {
        endFade.hidden = false;
        requestAnimationFrame(function () { endFade.classList.add('show'); });
      }
      setTimeout(function () {
        // 去掉查询参数回到最原始的 index.html（重新开始整段流程）
        var clean = window.location.href.split('?')[0].split('#')[0];
        if (clean === window.location.href) window.location.reload();
        else window.location.href = clean;
      }, 1300);
    }, 15000);
  }

  function activateFinaleMoon() {
    if (!finaleMoon) return;
    finaleMoon.hidden = false;
    finaleMoonActive = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { finaleMoon.classList.add('is-active'); });
    });
    window.dispatchEvent(new CustomEvent('h5:finale-moon'));
  }

  // 结尾其它内容粒子化四散
  function spawnFinaleParticles() {
    var layer = document.createElement('div');
    layer.className = 'finale-particles';
    finaleScene.appendChild(layer);
    var colors = ['#c8412b', '#e2b25c', '#b04a2c', '#7a5a3a', '#d9c6a4', '#8b3a25', '#f0dfbf', '#5c3a22'];
    var regions = [
      { x: 150, y: 10, w: 1620, h: 340 },   // 后山墙壁画区
      { x: 80, y: 470, w: 1760, h: 150 },   // 升仙图区
      { x: 120, y: 730, w: 1680, h: 330 }   // 字幕区
    ];
    for (var i = 0; i < 96; i++) {
      var r = regions[i % regions.length];
      var el = document.createElement('span');
      el.className = 'finale-particle';
      var s = 4 + Math.random() * 9;
      el.style.width = s.toFixed(1) + 'px';
      el.style.height = s.toFixed(1) + 'px';
      el.style.left = (r.x + Math.random() * r.w).toFixed(0) + 'px';
      el.style.top = (r.y + Math.random() * r.h).toFixed(0) + 'px';
      el.style.background = colors[(Math.random() * colors.length) | 0];
      el.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
      layer.appendChild(el);
      (function (node) {
        var ang = Math.random() * Math.PI * 2;
        var dist = 190 + Math.random() * 430;
        var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
        var rot = (Math.random() * 2 - 1) * 180;
        var dur = 0.9 + Math.random() * 0.5;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            node.style.transition = 'transform ' + dur.toFixed(2) + 's cubic-bezier(.2,.6,.4,1), opacity ' + dur.toFixed(2) + 's ease';
            node.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) rotate(' + rot.toFixed(0) + 'deg) scale(.35)';
            node.style.opacity = '0';
          });
        });
      })(el);
    }
    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 1800);
  }

  function startFinalDissolve() {
    if (state !== 'finale' || !finaleMoonActive) return;
    finaleMoonActive = false;
    state = 'dissolve';
    cancelDwell();
    finaleMoon.classList.remove('is-active');
    finaleMoon.style.pointerEvents = 'none';
    // 其它内容像粒子一样四散（包含字幕）
    spawnFinaleParticles();
    finaleScene.classList.add('is-dissolving');
    // 月亮放大飞向居中，然后显现与开头一样的结束画面（夫妇一左一右 + 中心月亮 + 竖排“结束”）
    setTimeout(function () {
      if (state !== 'dissolve') return;
      endScene.hidden = false;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          endScene.classList.add('show');
          state = 'end';
          finaleScene.classList.remove('show');
          setTimeout(function () { if (state === 'end') finaleScene.hidden = true; }, 750);
          window.dispatchEvent(new CustomEvent('h5:end-open'));
          // 15s 后全屏淡出，重置回原开头界面
          scheduleEndReset();
        });
      });
    }, 1050);
  }

  function openFigureScene() {
    if (state !== 'puzzleGame') return;
    state = 'figure';
    cancelDwell();
    dwellReady = true;
    puzzleHalves.classList.remove('is-ready');
    figureScene.hidden = false;
    puzzleGame.classList.remove('show');
    setTimeout(function () { if (state === 'figure') puzzleGame.hidden = true; }, 560);
    buildFigureScene();
    figStage.classList.remove('is-dynamic', 'is-up');
    figIndex = -1;
    activateFigure(-1);
    figName.textContent = '';
    figBody.textContent = '点击上方高亮的神仙或人物，查看其原砖图与形象说明。';
    figTip.textContent = '';
    figBrick.classList.add('is-empty');
    figBrickImg.removeAttribute('src');
    figBrickCap.textContent = '';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        figureScene.classList.add('show');
        // 先把两张图整体上移到上半屏（y 36~524），随后淡出的同时渐入动态单图
        setTimeout(function () {
          if (state === 'figure') figStage.classList.add('is-up');
        }, 120);
        setTimeout(function () {
          if (state === 'figure') figStage.classList.add('is-dynamic');
        }, 120 + 950);
        setTimeout(function () {
          if (state !== 'figure') return;
          activateFigure(0);
          figTip.textContent = '点击高亮的神仙或人物，查看其原砖图与形象说明';
        }, 120 + 950 + 850);
      });
    });
    window.dispatchEvent(new CustomEvent('h5:figure-open'));
  }

  /* 点击壁画：模型消失，后山墙壁画（全）放大位于左侧 2/3 */
  function goBackwallFull() {
    if (state !== 'wallFocus' || !dwellReady) return;
    state = 'backwallFull';
    muralHover = false;
    muralHot.classList.remove('show');
    setTimeout(function () { muralHot.hidden = true; }, 350);
    wallEntry.classList.remove('show');
    setTimeout(function () { wallEntry.hidden = true; }, 400);
    sceneTomb.classList.add('is-backwall');
    backwallFull.hidden = false;
    showFxs('mural', true);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { backwallFull.classList.add('show'); });
    });
    window.dispatchEvent(new CustomEvent('h5:backwall-full'));
  }



  function onWallEnter() {
    window.dispatchEvent(new CustomEvent('h5:backwall-enter'));
    if (wallToast) {
      wallToast.hidden = false;
      clearTimeout(onWallEnter._t);
      onWallEnter._t = setTimeout(function () { wallToast.hidden = true; }, 2600);
    }
  }

  /* ================= 指针交互 ================= */
  function onPointerDown(e) {
    readScale();
    downCX = e.clientX; downCY = e.clientY;
    lastPX = e.clientX; lastPY = e.clientY;
    sealMoved = false;
    downOnCanvas = (e.target === tombCanvas || e.target === sealCanvas);
    if (state === 'seal' && e.target === sealCanvas) {
      draggingSeal = true;
      try { sealCanvas.setPointerCapture(e.pointerId); } catch (err) { }
    }
  }
  function onPointerMove(e) {
    if (!draggingSeal || state !== 'seal' || !sealPivot) return;
    var dx = (e.clientX - lastPX) / (curScale || 1);
    var dy = (e.clientY - lastPY) / (curScale || 1);
    lastPX = e.clientX; lastPY = e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 0.01) {
      // 交互灵敏度下调 30%（0.008 → 0.0056）
      var qy = new THREE.Quaternion().setFromAxisAngle(worldUp, dx * 0.0056);
      var qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.0056);
      sealPivot.quaternion.premultiply(qy);
      sealPivot.quaternion.premultiply(qx);
    }
    if (Math.hypot(e.clientX - downCX, e.clientY - downCY) / (curScale || 1) > 6) sealMoved = true;
  }
  function onPointerUp(e) {
    var wasDrag = draggingSeal;
    draggingSeal = false;
    if (wasDrag) { try { sealCanvas.releasePointerCapture(e.pointerId); } catch (err) { } }
    if (e.type !== 'pointerup') return;
    if (state === 'seal' && !sealMoved) {
      returnFromSeal();
    }
  }

  /* ================= 事件绑定 ================= */
  window.addEventListener('h5:start-enter', function () { ensureInit(); });
  window.addEventListener('h5:enter-chapter', showChapter);

  tombIntro.addEventListener('click', onContinue);
  introContinue.addEventListener('click', function (e) { e.stopPropagation(); onContinue(); });

  hotSeal.addEventListener('click', function (e) { e.stopPropagation(); enterSeal(); });
  hotWall.addEventListener('click', function (e) { e.stopPropagation(); enterWallFocus(false); });

  tombPanel.addEventListener('pointerdown', onPointerDown);
  tombPanel.addEventListener('pointermove', onPointerMove);
  tombPanel.addEventListener('pointerup', onPointerUp);
  tombPanel.addEventListener('pointercancel', onPointerUp);

  wallEnterBtn.addEventListener('click', function (e) { e.stopPropagation(); goBackwallFull(); });
  if (muralHot) {
    muralHot.addEventListener('pointerenter', function () { muralHover = true; muralHot.classList.add('is-hover'); });
    muralHot.addEventListener('pointerleave', function () { muralHover = false; muralHot.classList.remove('is-hover'); });
    muralHot.addEventListener('click', function (e) { e.stopPropagation(); goBackwallFull(); });
  }
  [qinglongWrap, baihuWrap].forEach(function (el) {
    if (!el) return;
    el.addEventListener('click', onQhlhClick);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        onQhlhClick(e);
      }
    });
  });
  if (fxsWrap) {
    fxsWrap.addEventListener('click', function (e) {
      e.stopPropagation();
      if (state !== 'backwallFull' || !dwellReady || fxsRetired) return;
      if (fxsMode === 'mural') {
        setFxsMode('info');
      } else {
        // 考释看完再点：回到原壁画，方相氏淡出退场，不再出现
        fxsRetired = true;
        setFxsMode('mural');
      }
    });
    fxsWrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        fxsWrap.click();
      }
    });
  }

  if (exorciseBtn) {
    exorciseBtn.addEventListener('click', function (e) { e.stopPropagation(); startGameIntro(); });
  }
  if (gameStartBtn) {
    gameStartBtn.addEventListener('click', function (e) { e.stopPropagation(); startGamePlay(); });
  }
  if (ascendLink) {
    ascendLink.addEventListener('click', function (e) {
      e.stopPropagation();
      if (state !== 'ending' || !dwellReady) return;
      window.dispatchEvent(new CustomEvent('h5:ascend-enter'));
      startAscendScene();
    });
  }
  if (ascendMapHot) {
    ascendMapHot.addEventListener('click', onAscendMapClick);
    ascendMapHot.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        onAscendMapClick(e);
      }
    });
  }
  if (puzzleStartBtn) puzzleStartBtn.addEventListener('click', onPuzzleStart);
  if (finaleMoon) finaleMoon.addEventListener('click', function (e) { e.stopPropagation(); startFinalDissolve(); });
  if (puzzleHalves) {
    puzzleHalves.addEventListener('click', function () {
      // 分成两张后点击整幅图 → 进入神仙人物动态环节
      if (state === 'puzzleGame' && pgSub === 'split') openFigureScene();
    });
  }

  /* ================= 调试跳转：?scene=tomb&step=intro|model|seal|wall|wallfocus ================= */
  var qs = window.location.search;
  /* 调试跳转：?scene=game&step=intro|rules|play|ending */
  if (/[?&]scene=game/.test(qs)) {
    var gstep = (qs.match(/[?&]step=(\w+)/) || [])[1] || 'rules';
    if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
    if (!/[?&]dwell=1/.test(qs)) window.__NO_DWELL__ = true;
    ensureInit();
    ensureFxs();
    ensureQhlh();
    whenModelsReady(function () {
      stage.classList.add('is-chapter');
      sceneTomb.hidden = false;
      window.__FXS_FIX_T__ = 0.95;
      gameScene.hidden = false;
      gameScene.classList.add('show');
      state = 'game';
      [fxsWrap, qinglongWrap, baihuWrap].forEach(function (el) {
        gameScene.insertBefore(el, ghostLayer);
        el.hidden = false;
        el.classList.remove('is-hint', 'is-locked');
        el.classList.add('show', 'no-trans');
      });
      qinglongWrap.style.transform = 'scaleX(-1)';
      gameDoor.hidden = false;
      if (gstep === 'intro') {
        gameState = 'intro';
        applyGameGuardBox('row');
        gameShowcase.hidden = false;
        gameShowcase.classList.add('show');
      } else if (gstep === 'rules') {
        gameState = 'intro';
        applyGameGuardBox('col');
        gameShowcase.hidden = false;
        gameShowcase.classList.add('show');
        showRulesOverlay();
      } else if (gstep === 'play') {
        gameState = 'intro';
        applyGameGuardBox('col');
        gameShowcase.hidden = true;
        gameHud.hidden = false;
        gameHud.classList.add('show');
        gameState = 'rules';
        dwellReady = true;
        startGamePlay();
        spawnGhost('boss'); spawnGhost('ma'); spawnGhost('she');
        spawnGhost('gong'); spawnGhost('gun'); spawnGhost('he');
      } else if (gstep === 'ending') {
        gameState = 'none';
        gameScene.hidden = true;
        state = 'ending';
        endingScene.hidden = false;
        endingScene.classList.add('show');
        beginDwell(DWELL_MS, {
          lock: [ascendLink], tipEl: endingTip,
          tipWait: '请先阅读介绍', tipReady: '点击高亮的“升仙”，继续升仙之旅'
        });
      } else if (gstep === 'ascend') {
        // 直接落到「卜千秋夫妇升仙图」占位屏（滞留结束/免滞留后自动点击“升仙”）
        gameState = 'none';
        gameScene.hidden = true;
        state = 'ending';
        endingScene.hidden = false;
        endingScene.classList.add('show');
        beginDwell(DWELL_MS, {
          lock: [ascendLink], tipEl: endingTip,
          tipWait: '请先阅读介绍', tipReady: '点击高亮的“升仙”，继续升仙之旅'
        }, function () {
          if (ascendLink) ascendLink.click();
        });
      }
    });
  }
  /* 调试跳转：?scene=ascend&step=map|next */
  if (/[?&]scene=ascend/.test(qs)) {
    var astep = (qs.match(/[?&]step=(\w+)/) || [])[1] || 'map';
    if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
    if (!/[?&]dwell=1/.test(qs)) window.__NO_DWELL__ = true;
    ensureInit();
    whenModelsReady(function () {
      stage.classList.add('is-chapter');
      sceneTomb.hidden = false;
      ascendScene.hidden = false;
      ensureAscend();
      state = 'ascend';
      if (astep === 'next') {
        // 直接到分砖完成态（5×4 网格 + 右侧文字 + 开始拼图）
        state = 'puzzleIntro';
        ascendScene.hidden = false;
        ascendScene.classList.add('show', 'is-step2', 'is-split');
        puzzleIntro.hidden = false;
        buildPuzzlePieces(true);
        puzzleText.classList.add('show');
        beginPuzzleTextDwell();
        return;
      }
      ascendScene.classList.add('show');
      ascendScroll.classList.add('is-open');
      beginDwell(DWELL_MS, {
        lock: [ascendMapHot], tipEl: ascendTip,
        tipWait: '请先阅读介绍', tipReady: '点击放大的升仙图，查看细节'
      }, function () {
        if (state !== 'ascend') return;
        ascendScroll.classList.add('is-hint');
        ascendMapHot.hidden = false;
      });
    });
  }
  /* 调试跳转：?scene=puzzle&step=intro|game|split */
  if (/[?&]scene=puzzle/.test(qs)) {
    var pstep = (qs.match(/[?&]step=(\w+)/) || [])[1] || 'intro';
    // 默认保留 8s / 5s / 15s 等自动换界；静态截图需要定格时加 &auto=0
    window.__NO_AUTO__ = /[?&]auto=0/.test(qs);
    if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
    if (!/[?&]dwell=1/.test(qs)) window.__NO_DWELL__ = true;
    ensureInit();
    whenModelsReady(function () {
      stage.classList.add('is-chapter');
      sceneTomb.hidden = false;
      if (pstep === 'game' || pstep === 'split') {
        state = 'puzzleGame';
        puzzleGame.hidden = false;
        puzzleGame.classList.add('show');
        buildPuzzleGame(true);
        if (pstep === 'split') {
          // 直接到「分为两半、变成上下两张图」的终态
          puzzleGamePieces.style.display = 'none';
          puzzleFrame.classList.add('is-hidden');
          puzzleGameHint.classList.add('is-hidden');
          puzzleHalves.hidden = false;
          puzzleHalves.classList.add('show');
          pgSub = 'split';
          puzzleHalves.classList.add('is-ready');
        }
        return;
      }
      if (pstep === 'closing') {
        // 尾声：动态形象占上半 2/3（更有活力）+ 文字占下半 1/3
        state = 'figure';
        figureScene.hidden = false;
        figureScene.classList.add('show', 'is-closing');
        puzzleGame.hidden = true;
        buildFigureScene();
        figStage.classList.add('is-up', 'is-dynamic', 'is-final');
        activateFigure(-1);
        applyFigureFinalLayout();
        scheduleFinaleAuto();
        return;
      }
      if (pstep === 'finale') {
        // 结尾：上 1/3 后山墙壁画 + 中 1/3 升仙图原图 + 下 1/3 字幕
        state = 'finale';
        puzzleGame.hidden = true;
        figureScene.hidden = true;
        finaleScene.hidden = false;
        finaleScene.classList.add('show');
        scheduleFinaleMoonAuto();
        return;
      }
      if (pstep === 'moon') {
        // 结尾 5s 后：月亮高亮可点
        state = 'finale';
        puzzleGame.hidden = true;
        figureScene.hidden = true;
        finaleScene.hidden = false;
        finaleScene.classList.add('show');
        activateFinaleMoon();
        return;
      }
      if (pstep === 'end') {
        // 结束画面：夫妇一左一右 + 中间月亮 + 竖排“结束”
        state = 'end';
        puzzleGame.hidden = true;
        figureScene.hidden = true;
        finaleScene.hidden = true;
        endScene.hidden = false;
        endScene.classList.add('show');
        scheduleEndReset();
        return;
      }
      if (pstep === 'figure') {
        // 神仙人物动态 + 紧凑在上半屏 + 当前高亮（&fi=N 可预览第 N 个的说明）
        state = 'figure';
        figureScene.hidden = false;
        figureScene.classList.add('show');
        puzzleGame.hidden = true;
        buildFigureScene();
        figStage.classList.add('is-up', 'is-dynamic');
        activateFigure(0);
        figTip.textContent = '点击高亮的神仙或人物，查看其原砖图与形象说明';
        var fi = parseInt((qs.match(/[?&]fi=(\d+)/) || [])[1] || '', 10);
        if (!isNaN(fi) && fi >= 0 && fi < FIGURES.length) {
          // 预览「当前查询」态：白色光 + 放大 + 对应说明与原砖图
          showFigureInfo(fi);
          activateFigure(-1);
          figLayer.children[fi].classList.add('is-current');
          figIndex = fi;
        }
        return;
      }
      ascendScene.hidden = false;
      ensureAscend();
      state = 'puzzleIntro';
      ascendScene.classList.add('show', 'is-step2', 'is-split');
      puzzleIntro.hidden = false;
      buildPuzzlePieces(true);
      puzzleText.classList.add('show');
      beginPuzzleTextDwell();
    });
  }
  if (/[?&]scene=tomb/.test(qs)) {
    var step = (qs.match(/[?&]step=(\w+)/) || [])[1] || 'intro';
    if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
    ensureInit();
    whenModelsReady(function () {
      stage.classList.add('is-chapter');
      sceneTomb.hidden = false;
      if (step === 'intro') {
        state = 'intro';
        tombIntro.style.display = 'flex';
        tombMain.hidden = true;
      } else {
        tombIntro.style.display = 'none';
        tombMain.hidden = false;
        setTextModel();
        state = 'tombModel';
        if (step === 'seal') {
          enterSeal();
          sealCanvas.classList.add('is-on');
        } else if (step === 'wall') {
          sealDone = true;
          setTextWall();
        } else if (step === 'wallfocus') {
          sealDone = true;
          if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
          sceneTomb.classList.add('is-wallfocus');
          enterWallFocus(true);
          if (/[?&]hover=1/.test(qs)) {
            muralHover = true;
            muralHot.classList.add('is-hover');
            if (muralGlowMat) { muralGlowMat.opacity = 1; muralGlow.visible = true; }
            if (muralPlane) { muralPlane.scale.setScalar(1.045); }
          }
        } else if (step === 'full' || step === 'fxs') {
          sealDone = true;
          if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
          sceneTomb.classList.add('is-wallfocus');
          window.__FXS_FIX_T__ = 0.95;
          enterWallFocus(true);
          goBackwallFull();
          if (step === 'fxs') setFxsMode('info');
        } else if (step === 'ql' || step === 'ql_info') {
          sealDone = true;
          if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
          sceneTomb.classList.add('is-wallfocus');
          window.__FXS_FIX_T__ = 0.95;
          enterWallFocus(true);
          goBackwallFull();
          // 模拟已看完方相氏：方相氏退场
          fxsRetired = true;
          fxsWrap.classList.remove('show', 'is-hint', 'is-locked');
          fxsWrap.hidden = true;
          showQhlhIntro();
          if (step === 'ql_info') setQhlhMode('info');
        } else if (step === 'ql_out') {
          sealDone = true;
          if (!/[?&]real=1/.test(qs)) document.documentElement.classList.add('no-anim');
          sceneTomb.classList.add('is-wallfocus');
          window.__FXS_FIX_T__ = 0.95;
          enterWallFocus(true);
          goBackwallFull();
          // 模拟方相氏、青龙白虎均已看完退场：回到原壁画 + 右下角出现【辟邪打鬼】
          fxsRetired = true;
          fxsWrap.classList.remove('show', 'is-hint', 'is-locked');
          fxsWrap.hidden = true;
          qhlhRetired = true;
          setQhlhMode('mural');
        }
      }
    });
  }
})();
