/* ============================================================================
   《界线》环境视觉层 · fx.js
   ----------------------------------------------------------------------------
   全站五个页面共用，手写 Canvas 2D，零第三方库。只做两件事：

   1) 入场（bindReveal）
      带 data-reveal 的元素滚动进入视口时依次浮现。停留在视口里的元素
      （比如首屏）在页面打开的瞬间就开始，所以打开网站是「显影」而不是「刷新」。

   2) 环境（startAmbient）
      一道极缓慢横扫的测量光束，扫到浮尘才把它照亮——丁达尔效应。
      平时你几乎看不见尘埃，只有光路穿过它的时候才显形。
      这是「光学测量」这个定调里最自然的动：不是霓虹在闪，是空气里有东西。

   为什么不用 WebGL：这一层的全部内容是几十个半透明圆点加一条渐变带，
   Canvas 2D 足够，而且不用为它背 150KB 运行时和手机发热。

   降级路径：
   - prefers-reduced-motion → 只画一帧静态，光束停在 38% 的位置
   - 标签页切到后台 → 完全停帧，不空耗 CPU
   - 没有 canvas / IntersectionObserver → 内容直接可见，不影响阅读
   ========================================================================== */

(function () {
  "use strict";

  var reduce = !!(window.matchMedia &&
                  window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ── 1. 入场 ─────────────────────────────────────────────────────────── */

  var revealArmed = false;    // bindReveal 是否完整跑完（兜底靠它判断）

  function showAll(items) {
    for (var i = 0; i < items.length; i++) items[i].classList.add("is-in");
  }

  /* 把「已经在视口里、却还藏着」的元素放出来。
     这个函数会被调用好几次（脚本执行时、load 之后、以及一次延时兜底），
     因为布局稳定的时刻并不确定：字体回流、窗口尺寸迟到、深链接跳到页面中段，
     都会让脚本执行那一刻量到的位置不作数。
     多跑几次是廉价的；漏掉一次，用户看到的就是一片空白。 */
  function sweep() {
    var items = document.querySelectorAll("[data-reveal]:not(.is-in)");
    if (!items.length) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!vh) return;                       // 视口还没量出来，这一轮不作数
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) items[i].classList.add("is-in");
    }
  }

  function bindReveal(root) {
    var items = (root || document).querySelectorAll("[data-reveal]:not(.is-in)");
    var i;
    revealArmed = true;
    if (!items.length) return;

    // 关掉动效、或浏览器太老 → 立刻全部可见。绝不能让内容停在隐藏态。
    if (reduce || !("IntersectionObserver" in window)) {
      showAll(items);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) {
        if (!entries[k].isIntersecting) continue;
        entries[k].target.classList.add("is-in");
        io.unobserve(entries[k].target);   // 只演一次，回滚不重放
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    for (i = 0; i < items.length; i++) {
      // data-reveal="2" → 比同组第一个晚两拍。顺序本身是内容的一部分。
      var order = items[i].getAttribute("data-reveal");
      if (order) items[i].style.setProperty("--rv", order);
      io.observe(items[i]);
    }

    sweep();   // 别等观察器的第一次异步派发，屏幕上的先亮
  }

  /* ── 2. 环境：光束 + 浮尘 ────────────────────────────────────────────── */

  var SWEEP = 27000;          // 光束横扫一次的周期（毫秒），慢到不抢注意力
  var FPS   = 30;             // 这层内容不需要 60 帧，省一半 CPU
  var STEP  = 1000 / FPS;

  function now() {
    return window.performance ? performance.now() : Date.now();
  }

  function startAmbient() {
    if (!window.requestAnimationFrame) return;

    var cv = document.createElement("canvas");
    cv.className = "jx-fx";
    cv.setAttribute("aria-hidden", "true");
    var ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return;
    document.body.appendChild(cv);

    var W = 0, H = 0, motes = [], lastDraw = 0, raf = 0, running = false;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width  = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      // 密度按面积给，但封顶 56 —— 大屏不该因为大就多画
      var n = Math.max(14, Math.min(56, Math.round(W * H / 26000)));
      motes.length = 0;
      for (var i = 0; i < n; i++) {
        var z = 0.28 + Math.random() * 0.72;        // 景深：越近越大越亮越快
        motes.push({
          x:  Math.random() * W,
          y:  Math.random() * H,
          z:  z,
          r:  0.5 + z * 1.5,
          vx: (Math.random() - 0.5) * 0.16 * z,
          vy: -(0.05 + Math.random() * 0.12) * z    // 尘埃缓慢上浮
        });
      }
    }

    // 画光束，并把它这一帧的位置交给浮尘用
    function drawBeam(t) {
      var bw = W * 0.17;
      var bx = ((t % SWEEP) / SWEEP) * (W + bw * 2) - bw;

      var g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0);
      g.addColorStop(0,   "rgba(110,140,255,0)");
      g.addColorStop(0.5, "rgba(110,140,255,0.055)");
      g.addColorStop(1,   "rgba(110,140,255,0)");

      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.085);                            // 轻微倾斜，避免像扫描仪
      ctx.translate(-W / 2, -H / 2);
      ctx.fillStyle = g;
      ctx.fillRect(-W * 0.25, -H * 0.35, W * 1.5, H * 1.7);
      ctx.restore();

      return { x: bx, w: bw };
    }

    function drawMotes(beam, k) {
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.vx * k;
        m.y += m.vy * k;
        if (m.y < -6) { m.y = H + 6; m.x = Math.random() * W; }
        if (m.x < -6) m.x = W + 6; else if (m.x > W + 6) m.x = -6;

        // 离光路中心越近越亮，二次衰减让边缘干净
        var d = Math.abs(m.x - beam.x) / beam.w;
        var lit = d < 1 ? (1 - d) * (1 - d) : 0;
        var a = (0.045 + lit * 0.5) * m.z;
        if (a < 0.012) continue;                     // 淡到看不见就别占一次绘制

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, 6.2832);
        ctx.fillStyle = "rgba(178,199,240," + a.toFixed(3) + ")";
        ctx.fill();
      }
    }

    // 画一帧。k=0 表示只画不推进（用于静止帧）。
    function paint(t, k) {
      ctx.clearRect(0, 0, W, H);
      drawMotes(drawBeam(t), k);
    }

    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      if (now - lastDraw < STEP) return;
      var k = Math.min((now - lastDraw) / STEP, 4);  // 卡顿后别让尘埃瞬移
      lastDraw = now;
      paint(now, k);
    }

    function start() {
      if (running) return;
      running = true;
      lastDraw = now();
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
    }

    resize();

    // 先同步画一帧再说。等第一次 rAF 回调的那段时间里画布是空的，
    // 而且页面如果是在后台标签打开的，rAF 会一直不触发——那样用户切回来
    // 之前，这一层等于不存在。
    // 时间戳用 now() 而不是 0：和后面循环里的相位对得上，接管时不会跳一下。
    paint(reduce ? SWEEP * 0.38 : now(), 0);

    if (reduce) return;                              // 静止一帧就够了

    var rt = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); paint(now(), 0); }, 180);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    if (!document.hidden) start();

    api.paint = function () { paint(now(), 0); };
  }

  /* ── 启动 ────────────────────────────────────────────────────────────── */
  // 两块互不牵连：环境层出任何问题都不能连累入场，否则内容会停在隐藏态。

  // 动态渲染出来的卡片（Deck、证据库）渲染完自己喊一声；paint 由环境层挂上来
  var api = { reveal: bindReveal, sweep: sweep };

  try { bindReveal(); }   catch (e) { /* 兜底见下 */ }
  try { startAmbient(); } catch (e) { /* 没有环境层，页面照常可读 */ }

  // 万一 bindReveal 中途抛了，兜底把内容放出来。
  // 注意不能用「有没有元素已经 is-in」来判断：IntersectionObserver 的回调是异步的，
  // 跑到这一行时正常情况下也一个都还没亮，那样判断会把动效直接判死。
  if (!revealArmed) showAll(document.querySelectorAll("[data-reveal]"));

  // 布局稳定的时刻不确定，所以补扫两次：图片字体都到位之后、以及一次延时保底。
  // 到这两个时点还留在屏幕上没显影的元素，一律直接放出来。
  window.addEventListener("load", sweep);
  setTimeout(sweep, 1400);

  window.JiexianFX = api;
})();
