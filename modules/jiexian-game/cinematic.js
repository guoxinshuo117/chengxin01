// 《界线》电影层：界线式转场 + 飘动光束（注入标题/地图）+ 颗粒。纯原生，无依赖，零侵入。
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // —— 转场遮罩（一道斜光扫过，呼应「界线」）——
  var wipe = document.createElement("div");
  wipe.id = "line-wipe";
  document.body.appendChild(wipe);
  function playWipe() {
    if (reduce) return;
    wipe.classList.remove("play");
    void wipe.offsetWidth;
    wipe.classList.add("play");
  }

  // 监听屏幕切换 → 播放转场（首屏已 active，不触发）
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (muts[i].attributeName === "class" && t.classList.contains("active")) { playWipe(); break; }
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true });

  // —— 注入光束层 ——
  function addRays(parent, z) {
    if (!parent || parent.querySelector(":scope > .god-rays")) return;
    var r = document.createElement("div");
    r.className = "god-rays";
    if (z) r.style.zIndex = z;
    parent.appendChild(r);
  }
  addRays(document.getElementById("screen-title"), 1);
  addRays(document.querySelector(".map-stage"), 2);

  // —— 颗粒层 ——
  var grain = document.createElement("div");
  grain.id = "film-grain";
  if (!reduce) document.body.appendChild(grain);
})();
