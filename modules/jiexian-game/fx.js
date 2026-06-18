// 《界线》2.5D 视觉引擎 —— 指针/陀螺仪视差 + 漂浮粒子（纯原生，无依赖）
// 降级链：指针 → 陀螺仪 → 静止（永不破）。尊重 prefers-reduced-motion。
// 用法：给图层加 class="plx" data-depth="像素位移量"（前景大、背景小）；
//      给某屏加 <canvas class="fx-particles"> 即自动挂粒子。
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 指针/陀螺仪 → 平滑归一化 (cx,cy) ∈ [-1,1] ----
  var tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener("pointermove", function (e) {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  addEventListener("deviceorientation", function (e) {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 35));
    ty = Math.max(-1, Math.min(1, (e.beta - 40) / 35));
  }, { passive: true });

  var layers = [];
  function scan() {
    layers = [].slice.call(document.querySelectorAll(".plx"));
    [].slice.call(document.querySelectorAll(".fx-particles")).forEach(function (c) {
      if (!c._fx) { c._fx = 1; particles(c, {
        count: +c.getAttribute("data-count") || 46,
        hue: c.getAttribute("data-hue") === "warm"
          ? ["rgba(255,236,200,", "rgba(253,253,252,"]
          : ["rgba(199,210,254,", "rgba(253,253,252,"]
      }); }
    });
  }

  function tick() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i], d = parseFloat(el.getAttribute("data-depth") || "12");
      el.style.setProperty("--mx", (cx * d).toFixed(2) + "px");
      el.style.setProperty("--my", (cy * d).toFixed(2) + "px");
    }
    requestAnimationFrame(tick);
  }

  // ---- 漂浮粒子（尘埃光斑） ----
  function particles(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var DPR = Math.min(2, window.devicePixelRatio || 1);
    var hue = opts.hue || ["rgba(199,210,254,", "rgba(253,253,252,"];
    var N = opts.count || 46, ps = [];
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && (canvas.width !== (w * DPR | 0))) { canvas.width = w * DPR; canvas.height = h * DPR; }
    }
    function mk(yTop) {
      return { x: Math.random() * (canvas.width || 1),
        y: yTop ? Math.random() * (canvas.height || 1) : (canvas.height || 1) + 4,
        r: (Math.random() * 1.8 + 0.4) * DPR, s: (Math.random() * 0.35 + 0.06) * DPR,
        a: Math.random() * 0.5 + 0.12, c: hue[(Math.random() * hue.length) | 0],
        drift: (Math.random() - 0.5) * 0.25 * DPR };
    }
    for (var i = 0; i < N; i++) ps.push(mk(true));
    function draw() {
      if (!canvas.isConnected) return;
      size();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        p.y -= p.s; p.x += p.drift + cx * p.r * 0.5;
        if (p.y < -4) { ps[i] = mk(false); continue; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = p.c + p.a + ")"; ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  function start() {
    scan();
    new MutationObserver(function () {
      clearTimeout(start._t); start._t = setTimeout(scan, 150);
    }).observe(document.body, { childList: true, subtree: true });
    if (!reduce) requestAnimationFrame(tick);
    window.FX = { particles: particles, refresh: scan };
  }
  if (document.readyState !== "loading") start();
  else addEventListener("DOMContentLoaded", start);
})();
