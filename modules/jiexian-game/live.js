// 《界线》角色微动作（Live2D-lite）：呼吸 / 缓慢摇摆 / 鼠标视差 / 说话点头。纯原生，无依赖。
// 接管 .vn-character 与场景 .hs-fig-real 的 transform（对应 CSS 已关掉它们的 keyframe 动画）。
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nx = 0, ny = 0, cx = 0, cy = 0;
  addEventListener("pointermove", function (e) {
    nx = (e.clientX / innerWidth) * 2 - 1;
    ny = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  var t0 = performance.now();
  function loop(now) {
    var t = (now - t0) / 1000;
    cx += (nx - cx) * 0.06; cy += (ny - cy) * 0.06;

    // —— VN 大立绘 ——
    var vc = document.getElementById("vn-character");
    if (vc) {
      if (vc.classList.contains("active")) {
        var breath = Math.sin(t * 1.4) * 1.0;          // 呼吸（上下）
        var sway = Math.sin(t * 0.5) * 0.7;            // 缓慢身体摇摆（角度）
        var vt = document.getElementById("vn-text"), talk = 0;
        if (vt) { var L = vt.textContent.length; if (L > (vc._tl || 0)) talk = Math.sin(t * 18) * 1.0; vc._tl = L; }
        var px = cx * 12, py = cy * 7;                  // 鼠标视差
        var s = 1 + Math.sin(t * 1.4) * 0.004;
        vc.style.transform = "translate(calc(-50% + " + px.toFixed(1) + "px), " +
          (breath + talk + py).toFixed(1) + "px) rotate(" + (sway * 0.6).toFixed(2) + "deg) scale(" + s.toFixed(3) + ")";
      } else { vc._tl = 0; }
    }

    // —— 场景里的真立绘热点 ——
    var figs = document.getElementsByClassName("hs-fig-real");
    for (var i = 0; i < figs.length; i++) {
      var f = figs[i];
      var b = Math.sin(t * 1.3 + i * 1.7) * 1.2, sw = Math.sin(t * 0.45 + i) * 0.7;
      f.style.transform = "translateY(" + b.toFixed(1) + "px) rotate(" + (sw * 0.5).toFixed(2) + "deg)";
    }
    requestAnimationFrame(loop);
  }
  if (!reduce) requestAnimationFrame(loop);
})();
