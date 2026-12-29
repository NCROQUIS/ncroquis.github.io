// NcqToast · 게임 입력을 막지 않는 짧은 안내 (ES2017).
(function (w) {
  "use strict";
  if (w.NcqToast) return;
// BEGIN NcqToastCore
// Generated from tools/ncq_core/toast.py by tools/ncq_core/generate.py. Do not edit.
const NcqToastCore = (function () {
  function Frame(alpha, finished) { return { alpha, finished }; }
  function duration(seconds) {
      if (!(((seconds >= 0) || (seconds < 0)))) {
          return 2.0;
      }
      return Math.max(0.5, Math.min(10.0, seconds));
  }
  function frame(elapsed, seconds) {
      let end = duration(seconds);
      let alpha = Math.max(0.0, Math.min(1.0, Math.min((elapsed / 0.12), ((end - elapsed) / 0.2))));
      return Frame(alpha, (elapsed >= end));
  }
  return { duration, frame };
})();
// END NcqToastCore
  var active = null, request = null;
  function hide() {
    if (request !== null) w.cancelAnimationFrame(request);
    request = null;
    if (active) active.remove();
    active = null;
  }
  function show(text, seconds) {
    if (typeof text !== "string" || !text.trim() || !w.document.body) return;
    hide();
    var node = w.document.createElement("div");
    node.setAttribute("role", "status");
    node.className = "ncq-toast";
    node.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;" +
      "bottom:calc(24px + var(--ncq-banner-bottom,0px) + var(--ncq-safe-bottom,env(safe-area-inset-bottom,0px)));" +
      "max-width:84vw;width:max-content;box-sizing:border-box;overflow-wrap:anywhere;white-space:pre-wrap;" +
      "text-align:center;padding:10px 16px;background:rgba(19,29,50,.92);color:white;border-radius:16px;opacity:0";
    node.textContent = text;
    active = node;
    w.document.body.appendChild(node);
    var start = w.performance.now(), duration = typeof seconds === "number" ? seconds : 2;
    function tick(now) {
      if (active !== node) return;
      var frame = NcqToastCore.frame((now - start) / 1000, duration);
      if (frame.finished) { hide(); return; }
      node.style.opacity = String(frame.alpha);
      request = w.requestAnimationFrame(tick);
    }
    request = w.requestAnimationFrame(tick);
  }
  w.NcqToast = Object.freeze({show: show, hide: hide});
})(window);
