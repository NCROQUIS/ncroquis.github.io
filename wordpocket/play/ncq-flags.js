/* 엔크로키 출시 빌드 표시 (ncq_build.py가 만들어요) */
window.NCQ = (function (flags) {
  var c = flags.NCQ_WEB_ADS;
  var site = location.origin === c.origin;
  var localTest = c.h5 === "test" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  for (var [slot, format] of Object.entries(c.formats)) {
    var on = format === "BANNER" ? site && !!c.banner_slot : site || localTest;
    if (on) { flags.NCQ_ADS = true; flags["NCQ_ADS_" + slot] = true; }
  }
  return Object.freeze(flags);
})({"NCQ_MARKET_WEB": true, "NCQ_TRACK_PUBLIC": true, "NCQ_PLATFORM": "web", "NCQ_VERSION": "0.6.1", "NCQ_VERSION_CODE": 0, "NCQ_PACKAGE": "com.ncroquis.wordpocket", "NCQ_WEB_ADS": {"origin": "https://ncroquis.github.io", "client": "ca-pub-6070264274618756", "site_ready": false, "banner_slot": "", "h5": "off", "formats": {"BANNER": "BANNER", "JOKER": "REWARDED", "STAGE_CLEAR": "INTERSTITIAL", "WIN_DOUBLE": "REWARDED"}}, "NCQ_SURVEY": {"schema_version": "1", "game": "wordpocket", "environment": "live", "url": "https://kickoff-476465444216.asia-northeast3.run.app/ncq/v1/surveys/live/wordpocket"}, "NCQ_FEEDBACK": {"url": "https://kickoff-476465444216.asia-northeast3.run.app/ncq/v1/feedback/wordpocket", "board": "https://ncroquis.github.io/wordpocket/feedback/"}, "NCQ_SAVE": true, "NCQ_AUTH": {"url": "https://ncq-game-api-476465444216.asia-northeast3.run.app", "game": "wordpocket", "environment": "test", "platform": "web", "firebase": {"projectId": "ncq-auth-test", "apiKey": "AIzaSyD4CoZ5Zgu5tn1I_xcEqyA-8OdNQY4hoFI", "appId": "1:1092518000531:web:59b3357077a1178a329a66"}}, "NCQ_WEB_DESTINATION": "public", "NCQ_WEB_PRODUCTS": {"COIN_1000": {"id": "coin_1000", "type": "consumable"}, "COIN_10000": {"id": "coin_10000", "type": "consumable"}, "COIN_2500": {"id": "coin_2500", "type": "consumable"}, "COIN_25000": {"id": "coin_25000", "type": "consumable"}, "COIN_500": {"id": "coin_500", "type": "consumable"}, "COIN_50000": {"id": "coin_50000", "type": "consumable"}}, "NCQ_SOURCE_COMMIT": "c5f934be07331689915eae8d7aaaf670fbb3cf43", "NCQ_VIEWPORT": {"pageScroll": false, "keyboardFocus": false}, "NCQ_DISPLAY": {"zoom": "locked", "awake": true, "textScale": "web"}});
Object.assign(window, window.NCQ);
// NcqRuntime — browser capabilities shared by development and release builds.
// ES5. No network/storage. UUIDs always use the browser's cryptographic RNG.
(function () {
  "use strict";
  var w = typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : null;
  if (!w || (w.NcqRuntime && w.NcqRuntime.version >= 1)) return;
  var c = w.crypto;
  var nativeUuid = c && typeof c.randomUUID === "function" ? c.randomUUID : null;

  function uuid() {
    if (nativeUuid) return nativeUuid.call(c);
    if (!c || typeof c.getRandomValues !== "function") {
      var error = new Error("Cryptographic random values are unavailable");
      error.code = "NCQ_CRYPTO_UNAVAILABLE";
      throw error;
    }
    var bytes = new Uint8Array(16);
    c.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    var hex = [], i;
    for (i = 0; i < bytes.length; i++) hex.push((bytes[i] + 256).toString(16).slice(1));
    return hex.slice(0, 4).join("") + "-" + hex.slice(4, 6).join("") + "-" +
      hex.slice(6, 8).join("") + "-" + hex.slice(8, 10).join("") + "-" + hex.slice(10).join("");
  }

  // LAN HTTP has getRandomValues but no randomUUID. Keep existing game calls working.
  // Never replace a native method or fall back to Math.random for request IDs.
  if (c && !nativeUuid && typeof c.getRandomValues === "function") {
    try {
      Object.defineProperty(c, "randomUUID", {value: uuid, configurable: true, writable: true});
    } catch (e) { /* A locked-down host can still use NcqRuntime.uuid(). */ }
  }
  w.NcqRuntime = Object.freeze({version: 1, uuid: uuid});
}());

/* NcqFocus — visual keyboard outlines are explicit opt-in; focus and input remain native. */
(function (w, d) {
  "use strict";
  if (!w || !d || !d.documentElement || !d.createElement || w.NcqFocus) return;
  var root = d.documentElement, config = (w.NCQ || {}).NCQ_VIEWPORT || {};
  var visible = config.keyboardFocus === true;
  var style = d.createElement("style"), rule = "html[data-ncq-keyboard-focus=hidden] :focus{outline:none!important}";
  style.id = "ncq-focus-style";
  // A named important layer also wins over an app's ID-specific important outline.
  // The unlayered fallback covers older WebViews without cascade-layer support.
  style.textContent = rule + "@layer ncq-keyboard-focus{" + rule + "}";
  (d.head || root).appendChild(style);
  function apply() { root.setAttribute("data-ncq-keyboard-focus", visible ? "visible" : "hidden"); }
  w.NcqFocus = {
    configure: function (options) {
      if (options && typeof options.keyboardFocus === "boolean") { visible = options.keyboardFocus; apply(); }
      return { keyboardFocus: visible };
    },
    status: function () { return { keyboardFocus: visible }; }
  };
  apply();
})(typeof window !== "undefined" ? window : null, typeof document !== "undefined" ? document : null);

/* NcqViewport — fixed game page, native inner scrolling and editable controls. ES2017. */
(function (w, d) {
  "use strict";
  if (!w || !d || !d.documentElement || !d.createElement || w.NcqViewport) return;
  var root = d.documentElement, gesture = null;
  var editable = "input,textarea,select,[contenteditable]:not([contenteditable='false']),[data-ncq-selectable],[data-copyable]";
  var config = (w.NCQ || {}).NCQ_VIEWPORT || {};
  var pageScroll = root.getAttribute("data-ncq-page-scroll") === "true" || config.pageScroll === true;
  var css = "html[data-ncq-viewport=locked]{height:100%;overflow:hidden;overscroll-behavior:none}" +
    "html[data-ncq-viewport=locked] body{height:100%;overflow:hidden;overscroll-behavior:none}" +
    "html[data-ncq-viewport] *{-webkit-tap-highlight-color:transparent}" +
    "html[data-ncq-viewport=locked] *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    editable.split(",").map(function (selector) { return "html[data-ncq-viewport] " + selector; }).join(",") + "," +
    "html[data-ncq-viewport] [contenteditable]:not([contenteditable=false]) *,html[data-ncq-viewport] [data-ncq-selectable] *,html[data-ncq-viewport] [data-copyable] *" +
    "{-webkit-touch-callout:default;-webkit-user-select:text;user-select:text}" +
    "html[data-ncq-viewport=locked] img{-webkit-user-drag:none}";
  var style = d.createElement("style"); style.id = "ncq-viewport-style"; style.textContent = css;
  (d.head || root).appendChild(style);
  function apply() {
    root.setAttribute("data-ncq-viewport", pageScroll ? "scroll" : "locked");
    if (!pageScroll) w.scrollTo(0, 0);
  }
  function path(event) {
    if (event.composedPath) return event.composedPath().filter(function (node) { return node && node.nodeType === 1; });
    var nodes = [], node = event.target;
    while (node) { if (node.nodeType === 1) nodes.push(node); node = node.parentElement; }
    return nodes;
  }
  d.addEventListener("touchstart", function (event) {
    if (pageScroll || event.touches.length !== 1) { gesture = null; return; }
    var point = event.touches[0], nodes = path(event);
    gesture = { id:point.identifier, x:point.clientX, y:point.clientY, startX:point.clientX, startY:point.clientY, axis:null, nodes:nodes,
      editing:nodes.some(function (node) { return node.matches(editable); }) };
  }, { passive:true });
  d.addEventListener("touchmove", function (event) {
    if (pageScroll || !gesture || event.touches.length !== 1 || gesture.editing) return;
    var point = Array.prototype.find.call(event.touches, function (touch) { return touch.identifier === gesture.id; });
    if (!point) return;
    var dx = gesture.x - point.clientX, dy = gesture.y - point.clientY;
    gesture.x = point.clientX; gesture.y = point.clientY;
    if (!dx && !dy) return;
    var totalX = gesture.startX - point.clientX, totalY = gesture.startY - point.clientY;
    if (gesture.axis === null) {
      if (Math.max(Math.abs(totalX), Math.abs(totalY)) < 4) return;
      gesture.axis = Math.abs(totalY) >= Math.abs(totalX) ? "y" : "x";
    }
    var vertical = gesture.axis === "y", delta = vertical ? dy : dx;
    if (!delta) return;
    for (var i = 0; i < gesture.nodes.length; i++) {
      var node = gesture.nodes[i];
      if (node === d.body || node === root) break;
      var computed = w.getComputedStyle(node), overflow = vertical ? computed.overflowY : computed.overflowX;
      if (!/^(auto|scroll)$/.test(overflow)) continue;
      var position = vertical ? node.scrollTop : node.scrollLeft;
      var limit = vertical ? node.scrollHeight - node.clientHeight : node.scrollWidth - node.clientWidth;
      var direction = delta;
      if (!vertical && computed.direction === "rtl") { position = -position; direction = -delta; }
      if (limit > 1 && (direction < 0 ? position > 0 : position < limit - 1)) return;
    }
    if (event.cancelable) event.preventDefault();
  }, { passive:false });
  ["touchend", "touchcancel"].forEach(function (type) {
    d.addEventListener(type, function () { gesture = null; }, { passive:true });
  });
  w.NcqViewport = {
    configure:function (options) {
      if (options && typeof options.pageScroll === "boolean") { pageScroll = options.pageScroll; gesture = null; apply(); }
      if (options && typeof options.keyboardFocus === "boolean") w.NcqFocus.configure(options);
      return { pageScroll:pageScroll, keyboardFocus:w.NcqFocus.status().keyboardFocus };
    },
    status:function () { return { pageScroll:pageScroll, keyboardFocus:w.NcqFocus.status().keyboardFocus }; }
  };
  apply();
})(typeof window !== "undefined" ? window : null, typeof document !== "undefined" ? document : null);

if(window.NcqFocus && typeof window.NcqFocus.configure === 'function' && window.NCQ.NCQ_VIEWPORT){window.NcqFocus.configure(window.NCQ.NCQ_VIEWPORT);}
if(window.NcqViewport && typeof window.NcqViewport.configure === 'function' && window.NCQ.NCQ_VIEWPORT){window.NcqViewport.configure(window.NCQ.NCQ_VIEWPORT);}

/* NcqDisplay — 기기 화면 설정 한 곳 (엔크로키 공용 모듈). ES5로 써요 (오래된 WebView에서 게임 코드보다 먼저 돌아요).
 * 출시 빌드는 ncq-flags.js에 붙이고(설정은 window.NCQ.NCQ_DISPLAY), 개발 화면은 <head>에서 불러 같은 동작을 해요.
 *   확대·축소 막기  viewport에 maximum-scale=1·user-scalable=no, 두 번 탭은 *{touch-action:manipulation}(게임이 요소에 적은
 *                   touch-action이 이겨요), 아이폰 사파리의 손가락 두 개 확대는 gesture 이벤트를 막아요. 게임이 받는 터치는 그대로.
 *                   열기: 설정 zoom "open"(release/android.json의 "zoom": true) 또는 <html data-ncq-zoom="open">.
 *   글자 크기 고정  브라우저의 자동 글자 확대를 꺼요 (text-size-adjust:100%). 설정 textScale "system"이면 그대로.
 *   화면 켜 두기    웹(브라우저)은 Screen Wake Lock을 보이는 동안 잡아요. 안드로이드·iOS 앱은 빌드가 네이티브로, 토스는
 *                   ncq-toss.js가 앱인토스 Screen으로 해요. 설정 awake false면 아무것도 안 해요.
 * 상태는 NcqDisplay.state(). 예전 이름 NcqNoZoom·NcqAwake도 그대로 둬요 (두 번 불려도 한 번만 설치). */
(function (w, d) {
  "use strict";
  if (!w || w.NcqDisplay) return;
// BEGIN NcqDisplayCore
// Generated from tools/ncq_core/display.py by tools/ncq_core/generate.py. Do not edit.
var NcqDisplayCore = (function () {
  function orientation(portrait, landscape) {
      if ((portrait && landscape)) {
          return "both";
      }
      if (landscape) {
          return "landscape";
      }
      if (portrait) {
          return "portrait";
      }
      return "";
  }
  function wide(width, height) {
      return (width > height);
  }
  function rotate_notice(mode, width, height) {
      return (((mode === "portrait") && wide(width, height)) || ((mode === "landscape") && wide(height, width)));
  }
  function keep_awake(enabled, foreground) {
      return (enabled && foreground);
  }
  return { orientation: orientation, wide: wide, rotate_notice: rotate_notice, keep_awake: keep_awake };
})();
// END NcqDisplayCore
  var NCQ = w.NCQ || {};
  var cfg = NCQ.NCQ_DISPLAY || {};
  var platform = String(NCQ.NCQ_PLATFORM || "");
  var root = d && d.documentElement;
  var zoomOpen = cfg.zoom === "open" || !!(root && root.getAttribute("data-ncq-zoom") === "open");
  var textScale = cfg.textScale === "system" ? "system" : "web";
  var awakeOn = cfg.awake !== false;
  var awakeHow = !awakeOn ? false : (platform === "" || platform === "web") ? "web"
    : (platform === "android" || platform === "ios") ? "native" : platform;
  var wake = null;

  function head() { return d.head || d.getElementsByTagName("head")[0] || root; }
  function firstStyle(id, css) {  // <head> 맨 앞에 (게임 CSS가 뒤에서 이기게). 빌드가 이미 넣었으면 그대로
    if (!d || d.getElementById(id)) return;
    var s = d.createElement("style");
    s.id = id;
    s.appendChild(d.createTextNode(css));
    var h = head();
    if (h) h.insertBefore(s, h.firstChild);
  }
  function lockViewport() {
    var meta = d.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = d.createElement("meta");
      meta.setAttribute("name", "viewport");
      meta.setAttribute("content", "width=device-width, initial-scale=1");
      var h = head();
      if (h) h.insertBefore(meta, h.firstChild);
    }
    var parts = String(meta.getAttribute("content") || "").split(",");
    var kept = [], locked = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/^\s+|\s+$/g, "");
      if (!p) continue;
      if (/^user-scalable\s*=\s*(no|0)$/i.test(p) || /^maximum-scale\s*=\s*1(\.0*)?$/i.test(p)) locked++;
      if (/^(maximum-scale|user-scalable)\s*=/i.test(p)) continue;
      kept.push(p);
    }
    if (locked < 2) meta.setAttribute("content", kept.concat(["maximum-scale=1", "user-scalable=no"]).join(", "));
  }
  function noZoom() {
    if (w.NcqNoZoom) return;  // 예전 빌드의 NCQ_NO_ZOOM이 이미 막고 있어요
    var stop = function (e) { if (e && e.cancelable !== false && e.preventDefault) e.preventDefault(); };
    var names = ["gesturestart", "gesturechange", "gestureend"];
    for (var i = 0; i < names.length; i++) d.addEventListener(names[i], stop, {passive: false});
    w.NcqNoZoom = Object.freeze({version: 1});
  }
  function keepAwake() {  // 브라우저의 Screen Wake Lock: 화면을 내리면 브라우저가 풀고, 다시 보면 다시 잡아요
    var nav = w.navigator, wl = nav && nav.wakeLock;
    if (!wl || typeof wl.request !== "function" || w.NcqAwake) return;
    var lock = null, asking = false, refused = 0;
    var held = function () { return !!lock && lock.released !== true; };
    var grab = function () {
      if (held() || asking || !NcqDisplayCore.keep_awake(awakeOn, d.visibilityState !== "hidden") ||
          new Date().getTime() - refused < 1000) return;
      var p = wl.request("screen");
      if (!p || typeof p.then !== "function") return;
      asking = true;
      p.then(function (s) {
        asking = false;
        if (!s || s.released === true) return;
        lock = s;
        try { s.addEventListener("release", function () { if (lock === s) lock = null; }); } catch (e) { /* 다음 확인 때 */ }
      }, function () { asking = false; refused = new Date().getTime(); });
    };
    var poke = function () { try { grab(); } catch (e) { asking = false; refused = new Date().getTime(); } };
    d.addEventListener("visibilitychange", poke);
    w.addEventListener("pageshow", poke);
    w.addEventListener("focus", poke);
    var taps = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
    for (var i = 0; i < taps.length; i++) d.addEventListener(taps[i], poke, true);
    w.NcqAwake = Object.freeze({version: 1, held: held});
    wake = held;
    poke();
  }
  function orientationNotice(direction) {
    var notice;
    function update() {
      if (!d.body) return;
      var wrong = NcqDisplayCore.rotate_notice(direction, w.innerWidth, w.innerHeight);
      if (!wrong) {
        if (notice && notice.open) notice.close();
        if (notice && !notice.showModal) {
          root.removeAttribute("data-ncq-rotate");
          notice.hidden = true;
        }
        return;
      }
      if (!notice) {
        notice = d.createElement("dialog");
        if (!notice.showModal) {
          notice = d.createElement("div");
          notice.setAttribute("role", "alert");
          firstStyle("ncq-orientation-legacy", "html[data-ncq-rotate] body > :not(#ncq-orientation-notice){visibility:hidden!important}html[data-ncq-rotate] #ncq-orientation-notice{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:1em;background:#171a18;color:white;text-align:center;font:1rem/1.5 system-ui}");
        }
        notice.id = "ncq-orientation-notice";
        var korean = /^(ko)(-|$)/i.test(root.lang || w.navigator.language || "ko");
        notice.textContent = direction === "portrait"
          ? (korean ? "세로로 돌리거나 창을 세로로 조절해 주세요." : "Rotate your device or resize the window to portrait.")
          : (korean ? "가로로 돌리거나 창을 가로로 조절해 주세요." : "Rotate your device or resize the window to landscape.");
        notice.setAttribute("aria-label", notice.textContent);
        notice.addEventListener("cancel", function (event) { event.preventDefault(); });
        firstStyle("ncq-orientation-style", "#ncq-orientation-notice[open]{position:fixed;inset:0;margin:auto;padding:1em 1.4em;max-width:85vw;border:0;border-radius:.5em;background:#202421;color:white;text-align:center;font:1rem/1.5 system-ui}#ncq-orientation-notice::backdrop{background:#171a18}");
        d.body.appendChild(notice);
      }
      if (!notice.open && notice.showModal) notice.showModal();
      if (!notice.showModal) {
        notice.hidden = false;
        root.setAttribute("data-ncq-rotate", "");
      }
    }
    w.addEventListener("resize", update);
    w.addEventListener("pageshow", update);
    if (!d.body) d.addEventListener("DOMContentLoaded", update);
    else update();
  }
  function step(fn) { try { fn(); } catch (e) { /* 하나가 안 돼도 게임과 나머지는 그대로 */ } }

  if (d) {
    var mode = NcqDisplayCore.orientation(cfg.orientation !== "landscape", cfg.orientation !== "portrait");
    if (!w.NCQ_LAYOUT_PREVIEW && mode !== "both")
      step(function () { orientationNotice(mode); });
    if (!zoomOpen) {
      // 게임의 viewport 태그가 이 스크립트 뒤에 있으면(<head> 맨 앞에서 불렀을 때) 다 읽은 뒤에 맞춰요 (태그를 둘로 만들지 않게)
      if (d.querySelector('meta[name="viewport"]') || d.readyState !== "loading") step(lockViewport);
      else d.addEventListener("DOMContentLoaded", function () { step(lockViewport); });
      step(function () { firstStyle("ncq-no-zoom", "*{touch-action:manipulation}"); });
      step(noZoom);
    }
    if (textScale === "web") {
      step(function () {
        firstStyle("ncq-text-scale", ":where(html){font-size:16px}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}");
      });
    }
    if (awakeHow === "web") step(keepAwake);
  }
  w.NcqDisplay = Object.freeze({
    version: 1,
    state: function () {
      var vp = w.NcqViewport && typeof w.NcqViewport.status === "function" ? w.NcqViewport.status() : null;
      return {
        zoom: zoomOpen ? "open" : "locked",
        textScale: textScale,
        awake: awakeHow,
        awakeHeld: wake ? wake() : null,
        pageScroll: vp ? !!vp.pageScroll : null,
        keyboardFocus: w.NcqFocus ? w.NcqFocus.status().keyboardFocus : null,
        motion: w.NcqMotion && w.NcqMotion.policy ? String(w.NcqMotion.policy) : null
      };
    }
  });
})(typeof window !== "undefined" ? window : null, typeof document !== "undefined" ? document : null);
/* One display owner per document. Only opted-in web games use scoped game dialogs. */
(function (w, d) {
  "use strict";
  if (!d || w.NcqPresentation) return;
  var root, host, owner, activatedControl, stack = [];
  var registered = new WeakSet();
  var disabled = new Set();

  function restoreGame() {
    disabled.forEach(function (node) { node.inert = false; });
    disabled.clear();
  }
  function syncDialogs() {
    restoreGame();
    if (!stack.length) return;
    var top = stack[stack.length - 1].wrapper;
    Array.from(root.children).concat(Array.from(host.children)).forEach(function (node) {
      if (node !== host && node !== top && !node.inert) { node.inert = true; disabled.add(node); }
    });
  }
  function closeEntry(entry) {
    var index = stack.indexOf(entry);
    if (index < 0) return;
    var wasTop = index === stack.length - 1;
    stack.splice(index, 1);
    if (entry.anchor.parentNode && entry.dialog.parentNode === entry.wrapper)
      entry.anchor.replaceWith(entry.dialog);
    else entry.anchor.remove();
    entry.wrapper.remove();
    syncDialogs();
    if (wasTop && !owner && entry.focus && entry.focus.isConnected && !entry.focus.closest("[inert]"))
      entry.focus.focus({preventScroll:true});
  }
  function register(dialog) {
    if (!root || !root.contains(dialog) || registered.has(dialog)) return;
    registered.add(dialog);
    var entry;
    var close = dialog.close;
    dialog.showModal = function () {
      if (dialog.open) return;
      var wrapper = d.createElement("div"), anchor = d.createComment("game dialog");
      var focus = d.activeElement;
      var shade = w.getComputedStyle(dialog, "::backdrop").backgroundColor;
      wrapper.style.cssText = "position:absolute;inset:0;pointer-events:auto;isolation:isolate;";
      wrapper.style.backgroundColor = shade || "rgba(0,0,0,.45)";
      dialog.before(anchor);
      host.appendChild(wrapper);
      wrapper.appendChild(dialog);
      var position = dialog.style.position;
      dialog.style.position = "fixed";
      var aria = dialog.getAttribute("aria-modal");
      dialog.setAttribute("aria-modal","true");
      entry = {dialog:dialog, anchor:anchor, wrapper:wrapper, focus:focus, position:position, aria:aria};
      stack.push(entry);
      syncDialogs();
      dialog.show();
    };
    function cleanup() {
      if (!entry || dialog.open) return;
      dialog.style.position = entry.position;
      if (entry.aria === null) dialog.removeAttribute("aria-modal"); else dialog.setAttribute("aria-modal",entry.aria);
      closeEntry(entry);
      entry = null;
    }
    dialog.close = function () {
      var result = close.apply(dialog,arguments);
      cleanup();
      return result;
    };
    dialog.addEventListener("close",cleanup);
  }
  function attach(game) {
    if (root || !game || !w.NCQ || w.NCQ.NCQ_PLATFORM !== "web"
        || !["office","public"].includes(w.NCQ.NCQ_WEB_DESTINATION)) return;
    root = game;
    root.dataset.ncqScoped = "";
    root.style.display = "block";
    root.style.isolation = "isolate";
    host = d.createElement("div");
    host.dataset.ncqDialogHost = "";
    host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483000;";
    root.appendChild(host);
    // Touch WebKit can leave document.activeElement on the dialog when a button is tapped.
    root.addEventListener("click", function (event) {
      var control = event.target.closest && event.target.closest("button,input,select,a[href],[tabindex]");
      activatedControl = control;
      w.setTimeout(function () { if (activatedControl === control) activatedControl = null; }, 0);
    }, true);
    root.querySelectorAll("dialog").forEach(register);
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.matches("dialog")) register(node);
          node.querySelectorAll("dialog").forEach(register);
        });
      });
      stack.slice().forEach(function (e) { if (!e.dialog.isConnected || !e.dialog.open) closeEntry(e); });
    }).observe(root,{childList:true,subtree:true});
    d.addEventListener("keydown", function (event) {
      if (owner || !stack.length) return;
      var dialog = stack[stack.length-1].dialog;
      if (event.key === "Escape") {
        event.preventDefault(); event.stopImmediatePropagation();
        if (w.NcqPopup) w.NcqPopup.back("escape");
        else if (dialog.dispatchEvent(new Event("cancel",{cancelable:true}))) dialog.close("cancel");
      } else if (event.key === "Tab") {
        var tabs = Array.from(dialog.querySelectorAll("button,input,select,textarea,a[href],[tabindex]"))
          .filter(function (n) { return n.tabIndex >= 0 && !n.disabled && !n.closest("[inert]") && n.getClientRects().length; });
        var target = event.shiftKey ? tabs[tabs.length-1] : tabs[0];
        if (target && (event.shiftKey ? tabs[0] : tabs[tabs.length-1]) === d.activeElement) {
          event.preventDefault(); target.focus();
        }
      }
    },true);
  }
  function reserve() {
    if (owner) return null;
    var focus = activatedControl || d.activeElement, active = false, wasInert;
    function hide() {
      if (owner !== lease || !active) return;
      active = false;
      if (root) root.inert = wasInert;
      if (focus && focus.isConnected && !focus.closest("[inert]") && (!root || root.contains(focus)))
        focus.focus({preventScroll:true});
    }
    var lease = {
      show:function () {
        if (owner !== lease || active) return;
        active = true;
        if (root) { wasInert = root.inert; root.inert = true; }
      },
      hide:hide, onBack:null,
      release:function () { if (owner === lease) { hide(); owner = null; } }
    };
    owner = lease;
    return lease;
  }
  w.NcqPresentation = Object.freeze({attach:attach, register:register, reserve:reserve,
    back:function () { if (!owner) return false; if (owner.onBack) owner.onBack(); return true; },
    get scoped() { return !!root; }, get busy() { return !!owner; }});
})(typeof window === "undefined" ? null : window, typeof document === "undefined" ? null : document);


/* 엔크로키 지표 모듈 (ncq_build.py가 ncq-flags.js 뒤에 붙여요. 직접 고치지 마세요)
   ncq-metrics 12 (2: 판 시작·끝 NcqMetrics.levelStart·levelEnd, 3: 광고·결제 도구가 보내는 광고·결제 이벤트,
   4: 저장 모듈의 save_tamper, 5: 게임 오류 app_error, 6: 토스 포인트 지급 promo_reward, 7: 진행 단계 NcqMetrics.step,
   8: 초기 반복 동선 NcqMetrics.flow — 20판·300건·14일, 9: 비정상 종료 app_exit·웹뷰 되살림 app_recover,
   10: 판 속성 levelStart·levelEnd의 map·layout·rules, 실험 배정 NcqMetrics.experiment — 더하기만 했어요: 속성 없이 부르는
       예전 호출과 예전 이벤트는 그대로예요. 11: 실행·복구 사건 연결, 서버 수신 뒤 네이티브 ACK, 종료 원인 진단. 12: 설치별 첫 유입 경로)

   아래 이벤트는 게임 코드가 할 일 없이 저절로 모아 킥오프 서버로 보내요.
     first_open     이 기기에서 처음 실행 (설치 ID를 만들 때)
     session_start  세션 시작 (30분 넘게 쉬었다 다시 열면 새 세션)
     engagement     화면을 보고 있던 시간(ms). 화면을 벗어날 때와 5분마다
     app_update     버전이 바뀐 뒤 처음 실행
   한 판씩 하는 게임은 판 시작·끝을 알려요 (Firebase 추천 이벤트와 같은 이름. 경험치로 오르는 유저 레벨이 아니에요):
     NcqMetrics.levelStart("stage-3")                  → level_start {level_name, round}
     NcqMetrics.levelEnd("stage-3", true, {score: 120}) → level_end {level_name, round, success, ms, score}
   판 이름(스테이지 번호)은 그대로 두고, 그 판이 어느 맵인지는 판 속성으로 실어요 (지표 모듈 10, 스테이지 순서를 바꿔도 같은
   맵끼리 묶어 보려고). 정해 둔 키 map·layout·rules만, 값은 영문 소문자·숫자·하이픈 40자까지이고 어긋난 값은 조용히 버려요:
     NcqMetrics.levelStart("stage-12", {map: "green-room", layout: "9b9649ea"}) → level_start {level_name, round, map, layout}
     NcqMetrics.levelEnd("stage-12", true)             → level_end {…, map, layout}  (시작 때 실은 속성이 끝에도 붙어요)
   실험(대조군·실험군) 배정은 설치마다 실험 이름당 처음 한 번만 알려요 (지표 모듈 10, 이름·값 규칙은 판 속성과 같아요):
     NcqMetrics.experiment("help", "ladder")           → experiment {exp_name, variant}
   진행 단계는 처음 거친 단계를 알려요 (이탈 지점: 새로 온 사람이 어느 단계까지 왔다가 떠나는지):
     NcqMetrics.step("03_first_match")                 → step {step_name}  (설치마다 단계 이름당 처음 한 번만 보내요)
   판 이름은 스테이지나 모드(예: "endless")예요. ms는 시작부터 끝까지 화면을 보고 있던 시간이고, 끝을 알리지 않은 판은
   서버가 '그만둔 판'으로 세요.
   광고·결제는 공용 도구(NcqAds·NcqIap)가 NcqMetrics._tool로 알려요 (게임 코드는 할 일이 없어요):
     ad_load·ad_fail·ad_show·ad_reward·ad_call {slot, format, stage, why, result}
     purchase_start·purchase·purchase_cancel·purchase_fail·purchase_restore {product, kind, amount, currency, qty, code}
   공용 저장 모듈(NcqSave)은 기기 저장이 바깥에서 바뀐 걸 알아채면 save_tamper {where}를 알려요 (지표 모듈 4).
   게임 스크립트에서 잡히지 않은 오류는 app_error {kind, msg, src, line}로 알려요 (지표 모듈 5, 업데이트 뒤 깨진 버전을
   찾으려고). 글의 주소·이메일·긴 숫자는 지우고 120자까지, 한 번 열 때 같은 오류는 한 번·모두 10개까지예요.
   화면을 보던 중에 앱이 끝났으면(크래시·응답 없음 강제 종료·메모리 부족 — 사용자가 닫으면 화면을 먼저 벗어나서 세지 않아요)
   다음에 열 때 app_exit {up, pvn, pvc}로 알려요 (지표 모듈 9, 끝난 때의 시각·버전으로). 안드로이드 앱이 죽은 웹뷰를 되살렸으면
   (빌드가 넣는 NcqSystem) 그 일은 app_recover {n, crashed, fg}로 알리고 app_exit로 또 세지 않아요.
   설치 ID는 코드네임별 무작위 값이라 기기·광고 ID·개인정보와 이어지지 않아요. 앱을 지우면 함께 지워져요.
   보내지 못한 이벤트는 기기에 모아 뒀다가(최대 300개) 다음에 보내요. 서버가 받았다고 답한 것만 지워요.
   같은 이벤트가 두 번 가도 서버 집계가 이벤트 ID로 한 번만 세요. 오류가 나도 게임은 그대로 돌아가요. */
(function (cfg) {
  "use strict";
  if (!cfg || !cfg.url || !cfg.cn || typeof window === "undefined" || typeof document === "undefined") return;

  // @@ncq-metrics-spec 시작 — server/metrics/spec.json에서 만들어요. 여기를 고치지 말고 명세를 고친 뒤 python -m server.metrics.spec
  var SDK = 12;                                 // 지표 모듈 판 (이벤트의 sdk). 모듈이 하는 일이 바뀌면 명세에서 올려요
  var SESSION_GAP = 1800000;                    // 이만큼(30분) 쉬면 새 세션
  var BEAT = 15000;                             // 살아 있음 기록 (꺼져도 그때까지 시간은 남는다)
  var ENGAGE_EVERY = 300000;                    // 오래 켜 둬도 이만큼(5분)마다 플레이 시간을 보낸다
  var ENGAGE_MIN = 1000;                        // 이보다 짧은 플레이 시간은 보내지 않는다
  var FLUSH_EVERY = 10000;                      // 이만큼(10초)마다 보내기
  var FIRST_FLUSH = 2000;                       // 시작하고 첫 보내기
  var INFLIGHT_TIMEOUT = 60000;                 // 이만큼 지나도 답이 없으면 다시 보낼 수 있다
  var BATCH = 50;                               // 한 번에 보내는 이벤트 수
  var MAX_QUEUE = 300;                          // 기기에 모아 두는 이벤트 수
  var FLUSH_AT = 20;                            // 이만큼 쌓이면 바로 보낸다
  var RETRY_FIRST = 15000;                      // 다시 보내기 간격: 15초에서 두 배씩
  var RETRY_MAX = 600000;                       // 다시 보내기 간격 최대 10분
  var MAX_ROUNDS = 20;                          // 끝을 알리지 않은 판을 이만큼만 기억한다
  var MAX_ROUND_MS = 14400000;                  // 판 시간 상한 4시간 (서버의 플레이 시간 상한과 같다)
  var ROUND_NAME_MAX = 60;                      // 판 이름 글자 수
  var STEP_NAME_MAX = 40;                       // 진행 단계 이름 글자 수
  var STEP_MAX = 200;                           // 설치 하나가 보내는 진행 단계 수
  var INSTALL_ID_LEN = 22;                      // 설치 ID 글자 수 (코드네임별 무작위)
  var SESSION_ID_LEN = 12;                      // 세션 ID 글자 수
  var EVENT_ID_LEN = 16;                        // 이벤트 ID 글자 수
  var ROUND_ID_LEN = 12;                        // 판 ID 글자 수
  var DROP_STATUS = [400, 403, 413];            // 2xx와 이 답은 다시 보내도 안 되는 묶음이라 큐에서 지워요 (429·5xx·연결 실패는 남겨 두고 다시)
  var INSTALL_RE = /^[A-Za-z0-9_-]{16,40}$/;    // 설치 ID (서버 collect.INSTALL_RE)
  var NAME_RE = /^[a-z][a-z0-9_]{0,39}$/;       // 동선 상태·모드 이름 (서버 collect.NAME_RE)
  var TAG_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;     // 판 속성·실험 이름과 값 (서버 collect.TAG_RE)
  var LEVEL_KEYS = ["map", "layout", "rules"];  // 판 속성으로 받는 키 (서버 collect.LEVEL_TAGS)
  var ID_ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";  // 무작위 ID 글자
  // @@ncq-metrics-spec 끝
// BEGIN NcqMetricsPolicy
// Generated from tools/ncq_core/metrics.py by tools/ncq_core/generate.py. Do not edit.
var NcqMetricsPolicy = (function () {
  function experiment_allowed(name, variant, seen, count) {
      return (!(((name === "") || (variant === ""))) && !(seen) && (count < 20));
  }
  function source_pending(first, pending, known) {
      return ((first || pending) && !(known));
  }
  function referral_domain(domain) {
      if ((domain === "naver.com")) {
          return "naver";
      }
      if ((domain === "kakao.com")) {
          return "kakao";
      }
      if ((domain === "google.com")) {
          return "google";
      }
      if ((domain === "youtube.com")) {
          return "youtube";
      }
      return "";
  }
  function source_allowed(source) {
      return !(((source === "") || (source === "unknown")));
  }
  function updated(first, previous, current) {
      return (!(first) && !(((previous === "") || (previous === current))));
  }
  function new_session(exists, elapsed, gap) {
      return (!(exists) || (elapsed > gap));
  }
  function slept(elapsed, beat) {
      return (elapsed > (beat * 3));
  }
  function visible(elapsed, gap) {
      return Math.max(0, Math.min(elapsed, gap));
  }
  function engagement_due(elapsed, interval) {
      return (elapsed >= interval);
  }
  function report_engagement(pending, minimum) {
      return (pending >= minimum);
  }
  function evict_round(count, restarting, limit) {
      return (!(restarting) && (count >= limit));
  }
  function round_ms(elapsed, away, hidden_ms, limit) {
      return Math.max(0, Math.min(limit, ((elapsed - away) - Math.max(0, hidden_ms))));
  }
  function clipped(value, limit) {
      return ((value.length > limit) ? value.slice(0, limit) : value);
  }
  function first_step(name, seen, count, limit) {
      return (!((name === "")) && !(seen) && (count < limit));
  }
  function excess(size, limit) {
      return Math.max(0, (size - limit));
  }
  function flush_due(size, threshold) {
      return (size >= threshold);
  }
  function busy(active, elapsed, timeout) {
      return (active && (elapsed < timeout));
  }
  function can_send(now, started, retry_at, timeout) {
      return ((now >= retry_at) && !(busy((started > 0), (now - started), timeout)));
  }
  function settled(status, drop_status) {
      return (((status >= 200) && (status < 300)) || (drop_status.indexOf(status) >= 0));
  }
  function retry_delay(failures, first, cap) {
      var delay = first;
      while (((failures > 1) && (delay > 0) && (delay < cap))) {
          delay = Math.min(cap, (delay + delay));
          failures = (failures - 1);
      }
      return Math.min(delay, cap);
  }
  function leaving_batches() {
      return 3;
  }
  function drain_delay() {
      return 1000;
  }
  function journey_expired(elapsed) {
      return (elapsed >= (14 * 86400000));
  }
  function journey_rounds() {
      return 20;
  }
  function journey_max() {
      return 300;
  }
  function flow_action(duplicate, count) {
      if (duplicate) {
          return "skip";
      }
      return ((count >= (journey_max() - 1)) ? "event_limit" : "record");
  }
  function ad_event(name) {
      return ((name === "ad_load") || (name === "ad_fail") || (name === "ad_show") || (name === "ad_reward") || (name === "ad_call"));
  }
  function purchase_event(name) {
      return ((name === "purchase_start") || (name === "purchase") || (name === "purchase_cancel") || (name === "purchase_fail") || (name === "purchase_restore"));
  }
  function error_limit() {
      return 10;
  }
  function uptime_seconds(elapsed) {
      return Math.max(0, Math.min(86400, Math.floor(((elapsed + 500) / 1000.0))));
  }
  function exit_cause(reason) {
      if ((reason === 1)) {
          return "exit_self";
      }
      if ((reason === 2)) {
          return "signal";
      }
      if ((reason === 3)) {
          return "low_memory";
      }
      if ((reason === 4)) {
          return "java_crash";
      }
      if ((reason === 5)) {
          return "native_crash";
      }
      if ((reason === 6)) {
          return "anr";
      }
      if ((reason === 7)) {
          return "initialization";
      }
      if ((reason === 8)) {
          return "permission_changed";
      }
      if ((reason === 9)) {
          return "resource_usage";
      }
      if ((reason === 10)) {
          return "user_or_update";
      }
      if ((reason === 11)) {
          return "user_stopped";
      }
      if ((reason === 12)) {
          return "dependency";
      }
      if ((reason === 13)) {
          return "system_other";
      }
      if ((reason === 14)) {
          return "freezer";
      }
      if ((reason === 15)) {
          return "package_changed";
      }
      if ((reason === 16)) {
          return "package_updated";
      }
      if ((reason === 17)) {
          return "memory_limit";
      }
      return "unknown";
  }
  return { experiment_allowed: experiment_allowed, source_pending: source_pending, referral_domain: referral_domain, source_allowed: source_allowed, updated: updated, new_session: new_session, slept: slept, visible: visible, engagement_due: engagement_due, report_engagement: report_engagement, evict_round: evict_round, round_ms: round_ms, clipped: clipped, first_step: first_step, excess: excess, flush_due: flush_due, busy: busy, can_send: can_send, settled: settled, retry_delay: retry_delay, leaving_batches: leaving_batches, drain_delay: drain_delay, journey_expired: journey_expired, journey_rounds: journey_rounds, journey_max: journey_max, flow_action: flow_action, ad_event: ad_event, purchase_event: purchase_event, error_limit: error_limit, uptime_seconds: uptime_seconds, exit_cause: exit_cause };
})();
// END NcqMetricsPolicy
  var policy = NcqMetricsPolicy;
  var PREFIX = "ncq:" + cfg.cn + ":";    // 공개 페이지는 여러 게임이 같은 주소라 코드네임별로 따로 둔다

  var mem = {};
  function load(key) {
    try { var v = window.localStorage.getItem(PREFIX + key); return v === null ? (mem[key] || null) : v; }
    catch (e) { return mem[key] || null; }
  }
  function save(key, value) {
    mem[key] = value;
    try { window.localStorage.setItem(PREFIX + key, value); } catch (e) { /* 저장소가 없거나 가득 참 */ }
  }
  function loadJson(key) {
    try { return JSON.parse(load(key) || "null"); } catch (e) { return null; }
  }
  function rand(n) {
    var abc = ID_ABC, out = "", i, bytes = null;
    try {
      bytes = new Uint8Array(n);
      (window.crypto || window.msCrypto).getRandomValues(bytes);
    } catch (e) { bytes = null; }
    for (i = 0; i < n; i++) out += abc.charAt(bytes ? bytes[i] & 63 : Math.floor(Math.random() * 64));
    return out;
  }
  function now() { return Date.now(); }
  function osName() {
    var ua = (navigator.userAgent || "").toLowerCase();
    if (ua.indexOf("android") >= 0) return "android";
    if (/iphone|ipad|ipod/.test(ua) || (ua.indexOf("macintosh") >= 0 && navigator.maxTouchPoints > 1)) return "ios";
    if (ua.indexOf("cros") >= 0) return "chromeos";
    if (ua.indexOf("windows") >= 0) return "windows";
    if (ua.indexOf("mac os") >= 0) return "mac";
    if (ua.indexOf("linux") >= 0) return "linux";
    return "other";
  }
  function timezone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
  }

  // ------------------------------------------------------------ 상태
  var ctx = {cn: cfg.cn, pf: cfg.pf || "", mk: cfg.mk || "", tr: cfg.tr || "", vn: cfg.vn || "",
             vc: cfg.vc || 0, cm: cfg.cm || "", ft: cfg.ft || []};
  var ctxKey = [ctx.pf, ctx.mk, ctx.tr, ctx.vn, ctx.vc, ctx.cm, ctx.ft.join(",")].join("|");
  var device = {tz: timezone(), lg: navigator.language || "", os: osName(), sdk: SDK};
  var iid = load("iid");
  var firstOpen = !iid || !INSTALL_RE.test(iid);
  if (firstOpen) { iid = rand(INSTALL_ID_LEN); save("iid", iid); }
  var seq = parseInt(load("seq") || "0", 10) || 0;
  var queue = loadJson("q");
  if (!queue || typeof queue !== "object" || !queue.e || !queue.c) queue = {c: {}, e: []};
  queue.c[ctxKey] = ctx;
  var session = loadJson("sess");
  var visibleSince = null, pendingMs = 0, lastEngage = now(), lastBeat = now();
  var sendingAt = 0, sendTicket = 0, failures = 0, retryAt = 0;  // 정기 전송은 한 번에 하나 (답이 1분 넘게 없으면 다음)
  var inflight = {};  // 보내는 중인 이벤트 ID → 보낸 시각 (답을 받기 전에 같은 이벤트를 또 보내지 않게)
  var rounds = {};    // 진행 중인 판: 판 이름 → {r: 판 ID, t: 시작, away: 안 보고 있던 시간, hid: 숨은 시각, p: 판 속성}

  function persistQueue() {
    var used = {}, c = {}, k;
    for (var i = 0; i < queue.e.length; i++) used[queue.e[i].k] = true;
    used[ctxKey] = true;
    for (k in queue.c) if (used[k]) c[k] = queue.c[k];
    queue.c = c;
    save("q", JSON.stringify(queue));
  }
  function track(name, props, stamp) {
    if (stamp && stamp.id) {
      for (var prior = 0; prior < queue.e.length; prior++) if (queue.e[prior].i === stamp.id) return;
    }
    seq += 1;
    save("seq", String(seq));
    var ev = {i: stamp && stamp.id || rand(EVENT_ID_LEN), n: name, t: stamp ? stamp.time : now(), s: stamp ? stamp.session : session ? session.id : undefined, q: seq, k: ctxKey};
    if (props) ev.p = props;
    queue.e.push(ev);
    var excess = policy.excess(queue.e.length, MAX_QUEUE);
    if (excess) queue.e.splice(0, excess);
    persistQueue();
    if (policy.flush_due(queue.e.length, FLUSH_AT)) flush(false);
  }

  // ------------------------------------------------------------ 보내기
  function busy(id, t) {
    return policy.busy(Object.prototype.hasOwnProperty.call(inflight, id), t - inflight[id], INFLIGHT_TIMEOUT);
  }
  function batch() {  // 보내는 중이 아닌 이벤트 중 같은 빌드 정보(k)인 것을 BATCH개까지
    var t = now(), k = null, picked = [], ids = {}, count = 0;
    for (var i = 0; i < queue.e.length && picked.length < BATCH; i++) {
      var ev = queue.e[i];
      if (busy(ev.i, t)) continue;
      if (k === null) k = ev.k;
      if (ev.k !== k) continue;
      var out = {i: ev.i, n: ev.n, t: ev.t, q: ev.q};
      if (ev.s) out.s = ev.s;
      if (ev.p) out.p = ev.p;
      picked.push(out);
      ids[ev.i] = true;
      count += 1;
    }
    if (!count) return null;
    var c = queue.c[k] || ctx, body = {};
    for (var key in c) body[key] = c[key];
    body.iid = iid;
    for (var d in device) body[d] = device[d];
    return {ids: ids, json: JSON.stringify({v: 1, st: now(), c: body, e: picked})};
  }
  function drop(ids) {
    var keep = [];
    for (var i = 0; i < queue.e.length; i++) if (!ids[queue.e[i].i]) keep.push(queue.e[i]);
    queue.e = keep;
    persistQueue();
  }
  function post(b, done) {  // keepalive: 화면을 벗어나거나 페이지가 닫혀도 브라우저가 끝까지 보낸다
    var t = now(), id;
    for (id in b.ids) inflight[id] = t;
    var finished = false;
    var finish = function (status) {
      if (finished) return;
      finished = true;
      for (var j in b.ids) if (inflight[j] === t) delete inflight[j];
      // 400·403·413은 다시 보내도 안 되는 묶음이라 버린다. 429·5xx·연결 실패는 남겨 두고 나중에 다시.
      var settled = policy.settled(status, DROP_STATUS);
      if (status >= 200 && status < 300) acknowledgeNative(b);
      if (settled) drop(b.ids);
      done(settled);
    };
    try {
      fetch(cfg.url, {method: "POST", body: b.json, headers: {"Content-Type": "text/plain"}, keepalive: true,
                      credentials: "omit", mode: "cors"}).then(function (r) { finish(r.status); },
                                                             function () { finish(0); });
    } catch (e) { finish(0); }
  }
  function beaconAll() {  // fetch가 없는 옛 브라우저만: 결과를 알 수 없어서 넘긴 것으로 친다
    for (var tries = 0, b; tries < policy.leaving_batches() && (b = batch()); tries++) {
      var sent = false;
      try {
        sent = !!(navigator.sendBeacon && navigator.sendBeacon(cfg.url, new Blob([b.json], {type: "text/plain"})));
      } catch (e) { sent = false; }
      if (!sent) break;
      drop(b.ids);
    }
  }
  function flush(leaving) {
    var b;
    if (typeof fetch !== "function") {
      if (leaving) beaconAll();
      return;
    }
    if (leaving) {  // 화면을 벗어날 때: 보내는 중인 것을 기다리지 않고 나머지를 바로 보낸다
      for (var n = 0; n < policy.leaving_batches() && (b = batch()); n++) post(b, function () {});
      return;
    }
    if (!policy.can_send(now(), sendingAt, retryAt, INFLIGHT_TIMEOUT) || !(b = batch())) return;
    var ticket = ++sendTicket;
    sendingAt = now();
    post(b, function (ok) {
      if (ticket !== sendTicket) return;  // 늦게 온 옛 답
      sendingAt = 0;
      if (ok) {
        failures = 0;
        if (queue.e.length) window.setTimeout(safe(function () { flush(false); }), policy.drain_delay());
      } else {
        failures += 1;
        retryAt = now() + policy.retry_delay(failures, RETRY_FIRST, RETRY_MAX);
      }
    });
  }

  // ------------------------------------------------------------ 세션과 플레이 시간
  // 기존 설치의 업데이트·재방문 링크를 신규 유입으로 소급하지 않는다.
  var sourceRecord = loadJson("firstSource");
  var firstSource = !firstOpen && sourceRecord && sourceRecord.iid === iid ? sourceRecord.labels : null;
  function captureSource() {
    function remember(query, fallback) {
      var fields = new URLSearchParams(query || "");
      var source = tag(fields.get("utm_source")) || fallback;
      if (policy.source_allowed(source)) {
        firstSource = {source: source};
        ["medium", "campaign"].forEach(function (key) {
          var value = tag(fields.get("utm_" + key));
          if (value) firstSource[key] = value;
        });
        save("firstSource", JSON.stringify({iid: iid, labels: firstSource}));
        track("first_source", firstSource);
      }
      save("sourcePending", "");
    }
    if (ctx.mk === "web" && firstOpen) {
      var fallback = "";
      try {
        // 같은 출처의 공개 플레이 프레임이면 바깥 페이지로 들어온 경로를 본다.
        var page = window.parent && window.parent.location.origin === window.location.origin ? window.parent.document : document;
        var host = new URL(page.referrer).hostname.toLowerCase();
        if (host !== window.location.hostname) {
          fallback = policy.referral_domain(host.split(".").slice(-2).join("."));
        }
      } catch (e) { /* 직접 방문·다른 출처의 프레임 */ }
      remember(window.location.search, fallback);
    } else if (ctx.mk === "googleplay" && policy.source_pending(firstOpen, load("sourcePending") === iid, !!firstSource)) {
      save("sourcePending", iid);
      var plugins = window.Capacitor && window.Capacitor.Plugins;
      var native = plugins && plugins.NcqInviteNative;
      if (native && native.getInstallReferrer) {
        native.getInstallReferrer().then(function (result) {
          if (result && result.available !== false) remember(result.referrer, "");
        }).catch(function () { /* 다음 실행에서 다시 확인 */ });
      }
    }
  }

  function startSession(t) {
    var n = session && session.n ? session.n + 1 : 1;
    session = {id: rand(SESSION_ID_LEN), start: t, last: t, n: n};
    save("sess", JSON.stringify(session));
    track("session_start", firstSource ? {n: n, acquisition: firstSource} : {n: n});
  }
  function touch(t) {
    if (!session) return;
    session.last = t;
    save("sess", JSON.stringify(session));
  }
  function settle(t) {  // 보고 있던 시간을 쌓아 둔 몫에 더한다
    if (visibleSince !== null) {
      pendingMs += policy.visible(t - visibleSince, SESSION_GAP);
      visibleSince = t;
    }
  }
  function engage(t) {
    settle(t);
    if (policy.report_engagement(pendingMs, ENGAGE_MIN)) track("engagement", {ms: Math.round(pendingMs)});
    pendingMs = 0;
    lastEngage = t;
  }
  function roundsAway(t, hid) {  // 화면을 벗어나면 진행 중인 판의 시간을 멈추고, 돌아오면 다시 잰다
    for (var name in rounds) {
      var rd = rounds[name];
      if (hid) { if (rd.hid === null) rd.hid = t; }
      else if (rd.hid !== null) { rd.away += Math.max(0, t - rd.hid); rd.hid = null; }
    }
  }
  function hidden() {
    var t = now();
    runMark(t, false);
    roundsAway(t, true);
    engage(t);
    visibleSince = null;
    lastBeat = t;
    touch(t);
    flush(true);
  }
  function shown() {
    var t = now();
    runMark(t, true);
    roundsAway(t, false);
    if (policy.new_session(!!session, session ? t - session.last : 0, SESSION_GAP)) startSession(t);
    else touch(t);
    if (visibleSince === null) visibleSince = t;
    lastBeat = t;
    flush(false);
    if (lastFlow) flow(lastFlow.state, {mode: lastFlow.mode});
  }
  function beat() {
    if (isHidden()) return;
    var t = now();
    if (policy.slept(t - lastBeat, BEAT)) {  // 타이머가 멈췄었다 (화면 알림 없이 앱이 뒤로 갔거나 기기가 잠들었다)
      for (var name in rounds) if (rounds[name].hid === null) rounds[name].away += t - lastBeat;
      if (visibleSince !== null) pendingMs += policy.visible(lastBeat - visibleSince, SESSION_GAP);
      visibleSince = t;
      if (session && policy.new_session(true, t - session.last, SESSION_GAP)) {
        engage(t);
        startSession(t);
      }
    } else {
      settle(t);
    }
    lastBeat = t;
    touch(t);
    runMark(t, true);
    if (policy.engagement_due(t - lastEngage, ENGAGE_EVERY)) engage(t);
  }
  function isHidden() { return document.visibilityState ? document.visibilityState === "hidden" : !!document.hidden; }
  function safe(fn) {  // 이벤트·타이머 안에서 난 오류도 게임으로 번지지 않게
    return function (e) { try { fn(e); } catch (err) { /* 무시 */ } };
  }

  // ------------------------------------------------------------ 판 (게임이 부르는 함수)
  function roundName(v) {
    if (typeof v === "number" && isFinite(v)) v = String(v);
    if (typeof v !== "string") return "";
    return policy.clipped(v.replace(/[\u0000-\u001f\u007f]/g, "").replace(/^\s+|\s+$/g, ""), ROUND_NAME_MAX);
  }
  // 판 속성·실험 이름과 값: 영문 소문자·숫자·하이픈 40자까지 (첫 글자는 영문·숫자). 0 이상의 정수는 글자로 바꿔 받는다 (규칙 판 3 → "3")
  function tag(v) {
    if (typeof v === "number" && isFinite(v) && v >= 0 && Math.floor(v) === v) v = String(v);
    return typeof v === "string" && TAG_RE.test(v) ? v : "";
  }
  function levelTags(from, into) {  // from(게임이 준 옵션)에서 정해 둔 키만 골라 into에 담는다. 이미 있는 키는 그대로 둔다
    if (!from || typeof from !== "object") return into;
    for (var i = 0; i < LEVEL_KEYS.length; i++) {
      var key = LEVEL_KEYS[i], v = Object.prototype.hasOwnProperty.call(into, key) ? "" : tag(from[key]);
      if (v) into[key] = v;
    }
    return into;
  }
  function levelStart(name, options, more) {  // more: 판 속성을 levelEnd처럼 세 번째 자리에 적어도 받아요
    name = roundName(name);
    if (!name) return;
    diagnosticState.level = name; nativeContext(false);
    var t = now(), keys = [], k;
    for (k in rounds) keys.push(k);
    if (policy.evict_round(keys.length, !!rounds[name], MAX_ROUNDS)) {  // 가장 오래된 판은 잊는다 (서버는 그만둔 판으로 세요)
      keys.sort(function (a, b) { return rounds[a].t - rounds[b].t; });
      delete rounds[keys[0]];
    }
    var rd = {r: rand(ROUND_ID_LEN), t: t, away: 0, hid: isHidden() ? t : null, p: levelTags(more, levelTags(options, {}))};
    rounds[name] = rd;  // 끝내지 않고 같은 판을 다시 시작하면 앞 판은 그만둔 판이에요
    var started = {level_name: name, round: rd.r};
    for (k in rd.p) started[k] = rd.p[k];
    track("level_start", started);
    journeyWork(function (j) {
      if (j.closed) return;
      var key = options && options.round;
      if (typeof key === "string" && key.length <= 128) {
        j.keys = j.keys || [];
        if (j.keys.indexOf(key) >= 0) return;
        j.keys.push(key);
      }
      if (j.rounds >= policy.journey_rounds()) { journeyStop(j, "round_limit"); return; }
      j.rounds += 1;
      journeySave(j);
    });
  }
  function levelEnd(name, success, extra) {
    name = roundName(name);
    if (!name) return;
    var t = now(), rd = rounds[name], props = {level_name: name};
    if (rd) {
      var hiddenMs = rd.hid !== null ? t - rd.hid : 0;
      props.round = rd.r;
      props.ms = policy.round_ms(t - rd.t, rd.away, hiddenMs, MAX_ROUND_MS);
      for (var key in rd.p) props[key] = rd.p[key];  // 시작 때 실은 판 속성이 끝에도 붙는다 (한 판의 시작과 끝이 같은 맵으로 묶이게)
      delete rounds[name];
    }
    if (success === true || success === "true" || success === 1) props.success = true;
    else if (success === false || success === "false" || success === 0) props.success = false;
    var score = extra && typeof extra === "object" ? extra.score : undefined;
    if (typeof score === "number" && isFinite(score)) props.score = score;
    levelTags(extra, props);  // 끝에서 준 속성은 시작 때 없던 키만 (시작을 기억하지 못하는 판은 끝의 속성으로)
    track("level_end", props);
  }
  // ------------------------------------------------------------ 진행 단계 (게임이 부르는 함수, 이탈 지점)
  // 설치마다 단계 이름당 처음 한 번만 보낸다 (같은 단계를 몇 번 불러도 돼요). 서버는 첫 실행부터 어느 단계까지 왔는지 세요
  var stepsSent = loadJson("steps");
  if (!stepsSent || typeof stepsSent !== "object") stepsSent = {};
  function step(name) {
    name = policy.clipped(roundName(name), STEP_NAME_MAX);
    var n = 0, k;
    for (k in stepsSent) n += 1;
    if (!policy.first_step(name, Object.prototype.hasOwnProperty.call(stepsSent, name), n, STEP_MAX)) return;
    stepsSent[name] = 1;
    save("steps", JSON.stringify(stepsSent));
    track("step", {step_name: name});
  }
  // ------------------------------------------------------------ 실험 배정 (게임이 부르는 함수, 지표 모듈 10)
  // 설치마다 실험 이름당 처음 한 번만 보낸다 (열 때마다 불러도 돼요). 먼저 알린 값이 그 설치의 실험군이고 나중에 다른 값으로
  // 불러도 바꾸지 않는다 (서버도 가장 먼저 온 배정으로 세요). 누구를 어느 군에 넣을지는 게임이 정한다
  var expsSent = loadJson("exps");
  if (!expsSent || typeof expsSent !== "object") expsSent = {};
  function experiment(name, variant) {
    name = tag(name);
    variant = tag(variant);
    var n = 0, k;
    for (k in expsSent) n += 1;
    if (!policy.experiment_allowed(name, variant, Object.prototype.hasOwnProperty.call(expsSent, name), n)) return;
    expsSent[name] = variant;
    save("exps", JSON.stringify(expsSent));
    track("experiment", {exp_name: name, variant: variant});
  }
  // ------------------------------------------------------------ 초기 반복 동선 (설치·게임별 공용 상한)
  // 기존 설치는 SDK 8 도입 이후의 관측임을 별도 표시한다. 판 지표·리텐션 수집은 멈추지 않는다.
  var JOURNEY_MAX = policy.journey_max(), journeyBoot = now(), lastFlow = null, journeyDisabled = false;
  function journeySave(j) {
    try {
      // 영속 저장이 안 되는 환경에서는 상세 동선만 끈다. 다시 열 때 예산이 초기화되지 않게.
      var value = JSON.stringify(j);
      window.localStorage.setItem(PREFIX + "journey", value);
      if (window.localStorage.getItem(PREFIX + "journey") !== value) throw new Error("storage");
    } catch (e) { journeyDisabled = true; }
  }
  function journeyLoad() {
    var j = loadJson("journey");
    if (!j || j.v !== 1 || typeof j.started !== "number" || typeof j.events !== "number" || typeof j.rounds !== "number") {
      j = {v: 1, started: journeyBoot, events: 0, rounds: 0, cohort: firstOpen ? "new" : "existing", active: false, closed: ""};
      journeySave(j);
    }
    return j;
  }
  function journeyProps(j) {
    var last = lastFlow || j.last || {mode: "app", state: "unknown"};
    return {mode: last.mode, state_name: last.state,
      sample: 1, sample_index: j.events, sample_round: Math.min(j.rounds, policy.journey_rounds()),
      sample_started: j.started, sample_cohort: j.cohort};
  }
  function journeyStop(j, reason) {
    if (j.closed) return;
    j.closed = reason;
    if (j.active && j.events < JOURNEY_MAX) {
      j.events += 1;
      var props = journeyProps(j); props.reason = reason;
      // 상한도달은 관측 종료다. 보고서는 이 세션을 이탈로 세지 않는다.
      track("flow_stop", props);
    }
    journeySave(j);
  }
  function journeyWork(work) {
    var run = function () {
      if (journeyDisabled) return;
      var j = journeyLoad();
      if (journeyDisabled) return;
      if (!j.closed && policy.journey_expired(now() - j.started)) journeyStop(j, "day_limit");
      work(j);
    };
    // 지원 브라우저에서는 여러 탭도 같은 설치의 예산을 직렬로 사용한다.
    if (navigator.locks && typeof navigator.locks.request === "function") {
      navigator.locks.request(PREFIX + "journey", run).catch(function () {});
    } else run();
  }
  function flow(name, options) {
    if (typeof name !== "string" || !NAME_RE.test(name)) return;
    var mode = options && options.mode || "app";
    if (typeof mode !== "string" || !NAME_RE.test(mode)) return;
    var at = now();
    diagnosticState.state = name; diagnosticState.mode = mode; nativeContext(false);
    if (policy.new_session(!!session, session ? at - session.last : 0, SESSION_GAP)) startSession(at);
    touch(at);
    var state = {state: name, mode: mode, session: session.id};
    journeyWork(function (j) {
      if (j.closed) return;
      j.active = true;
      lastFlow = state;
      var action = policy.flow_action(!!j.last && j.last.state === state.state && j.last.mode === state.mode && j.last.session === state.session, j.events);
      if (action === "skip") return;
      if (action === "event_limit") { journeyStop(j, action); return; }
      j.last = state; j.events += 1;
      var props = journeyProps(j);
      journeySave(j);
      if (!journeyDisabled) track("flow_state", props, {time: at, session: state.session});
    });
  }
  // ------------------------------------------------------------ 광고·결제 (공용 도구 NcqAds·NcqIap가 부르는 함수)
  // 이름은 정해 둔 것만 받고, 값은 짧은 글·숫자·참거짓만 남긴다 (게임 코드가 부르는 함수가 아니에요)
  var TOOL_EVENTS = {save_tamper: 1,
                     survey_prompt_shown: 1, survey_open: 1, survey_dismiss: 1, survey_submit_attempt: 1, survey_submit_confirmed: 1,
                     review_eligible: 1, review_request_attempt: 1, review_request_result: 1, review_manual_store_open: 1,
                     promo_reward: 1};
  function toolEvent(name, props) {
    if (typeof name !== "string" || (!policy.ad_event(name) && !policy.purchase_event(name) && !Object.prototype.hasOwnProperty.call(TOOL_EVENTS, name))) return;
    if (name.indexOf("ad_") === 0) { diagnosticState.ad = name; nativeContext(false); }
    var out = {}, n = 0;
    if (props && typeof props === "object") {
      for (var k in props) {
        if (!Object.prototype.hasOwnProperty.call(props, k) || n >= 12 || !/^[a-z_]{1,20}$/.test(k)) continue;
        var v = props[k];
        if (typeof v === "string") v = v.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 60);
        else if (!(typeof v === "number" && isFinite(v)) && typeof v !== "boolean") continue;
        out[k] = v;
        n += 1;
      }
    }
    track(name, out);
  }
  // ------------------------------------------------------------ 게임 오류 (업데이트 뒤 깨진 버전을 찾으려고)
  // 개인정보가 섞이지 않게 주소·이메일·긴 숫자를 지우고, 한 번 열 때 같은 오류는 한 번·모두 ERR_MAX개까지만 보낸다
  var ERR_MAX = policy.error_limit(), errCount = 0, errSeen = {};
  function cleanText(s, n) {
    return String(s || "").replace(/[a-z][a-z0-9+.-]*:\/\/[^\s)'"]+/gi, "<url>")
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "<email>").replace(/\d{4,}/g, "#")
      .replace(/[\u0000-\u001f\u007f]/g, " ").replace(/^\s+|\s+$/g, "").slice(0, n);
  }
  function fileOf(src) {  // 주소에서 파일 이름만 (쿼리·조각 빼고)
    var m = /([^\/?#]+)(?:[?#].*)?$/.exec(String(src || ""));
    return m ? cleanText(m[1], 40) : "";
  }
  function appError(kind, msg, src, line) {
    if (errCount >= ERR_MAX) return;
    var m = cleanText(msg, 120) || "?", f = fileOf(src), key = kind + "|" + m + "|" + f + "|" + line;
    if (errSeen[key]) return;
    errSeen[key] = 1;
    errCount += 1;
    var category = /^ResizeObserver loop (?:limit exceeded|completed with undelivered notifications)/.test(m) ? "resize_loop" :
      /SyntaxError|Unexpected token/.test(m) ? "syntax" : "runtime";
    var props = {kind: kind, msg: m, category: category};
    if (f) props.src = f;
    if (typeof line === "number" && isFinite(line) && line > 0) props.line = Math.round(line);
    diagnosticState.error = category + ":" + f + ":" + (props.line || 0); nativeContext(false);
    track("app_error", props);
  }
  function reasonText(r) {
    if (r && typeof r === "object" && typeof r.message === "string") return (r.name ? r.name + ": " : "") + r.message;
    try { return String(r); } catch (err) { return "?"; }
  }

  // ------------------------------------------------------------ 비정상 종료 (지표 모듈 9)
  // 실행마다 기기에 '켜져 있음' 표시(runs)를 두고 화면을 보는 동안 BEAT마다 시각을 고친다. 화면을 벗어나면 '안 보임'으로 바꾼다.
  // 다음에 열 때 '보이는 채'로 멈춘 표시가 남아 있으면 앞 실행이 화면을 보던 중에 끝났다는 뜻이라 app_exit로 알린다 (그 실행의
  // 마지막 시각·버전으로). 웹은 다른 탭이 아직 켜져 있을 수 있어서 RUN_STALE만큼 소식이 없는 표시만 끝난 실행으로 본다.
  // 안드로이드 앱이 죽은 웹뷰를 되살렸으면(NcqSystem.takeRecovered, 빌드가 넣어요) app_recover로 알리고, 보던 중에 되살린 수만큼
  // app_exit를 빼요 (같은 일을 두 번 세지 않게). 크래시와 사용자의 강제 종료를 가르지 못해서 서버·화면은 '추정'이라고 불러요.
  var RUN_STALE = BEAT * 4, RUN_MAX = 5, EXIT_MAX = 3, RECOVER_WAIT = 3000;
  var diagnosticState = {}, diagnosticRuns = {}, diagnosticEnvironment = {}, nativeState = "unavailable", contextSent = "";
  var single = ctx.pf === "android" || ctx.pf === "ios" || ctx.pf === "toss";  // 한 번에 하나만 켜지는 앱
  var runId = rand(12), runStart = now(), deadRuns = [];
  function runsLoad() {
    var r = loadJson("runs");
    return r && typeof r === "object" ? r : {};
  }
  function runMark(t, visible) {
    var r = runsLoad();
    r[runId] = {r: runId, s: runStart, l: t, v: visible ? 1 : 0, vn: ctx.vn, vc: ctx.vc, cm: ctx.cm, sid: session ? session.id : ""};
    save("runs", JSON.stringify(r));
    nativeContext(true);
  }
  function runsOpen(t) {  // 시작할 때: 끝난 실행 중 보던 채로 멈춘 것을 고르고, 아직 켜져 있을 수 있는 다른 탭만 남긴다
    var r = runsLoad(), keep = {}, kept = 0, k, e;
    for (k in r) {
      e = r[k];
      if (!e || typeof e !== "object" || typeof e.l !== "number" || !/^[A-Za-z0-9_-]{8,36}$/.test(k)) continue;
      if (!single && e.v === 1 && t - e.l < RUN_STALE && t >= e.l) {
        if (kept < RUN_MAX - 1) { keep[k] = e; kept += 1; }
      } else if (e.v === 1 && deadRuns.length < EXIT_MAX) { e.r = k; deadRuns.push(e); }
    }
    keep[runId] = {r: runId, s: runStart, l: t, v: isHidden() ? 0 : 1, vn: ctx.vn, vc: ctx.vc, cm: ctx.cm, sid: session ? session.id : ""};
    save("runs", JSON.stringify(keep));
  }
  function runsReport(recoveredFg) {
    deadRuns.sort(function (a, b) { return a.l - b.l; });
    for (var i = 0; i < deadRuns.length; i++) {
      var e = deadRuns[i];
      var native = diagnosticRuns[e.r];
      if (native && (native.normal_end || native.live === true || native.visible === false || native.recovered)) continue;
      if (recoveredFg > 0) { recoveredFg -= 1; continue; }  // 앱이 웹뷰를 되살린 실행 (app_recover로 셌어요)
      var props = {up: policy.uptime_seconds(e.l - (e.s || e.l))};
      props.dv = 1; props.rid = e.r; props.ns = nativeState;
      if (e.cm) props.pcm = e.cm;
      if (typeof e.vn === "string" && e.vn) props.pvn = e.vn.slice(0, 40);
      if (typeof e.vc === "number" && isFinite(e.vc)) props.pvc = e.vc;
      var sid = typeof e.sid === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(e.sid) ? e.sid : undefined;
      track("app_exit", props, {time: e.l, session: sid, id: "xe_" + e.r});
    }
    deadRuns = [];
  }
  function nativePlugin() {
    var cap = window.Capacitor;
    if (ctx.pf !== "android" || !cap || !cap.Plugins
        || (typeof cap.isPluginAvailable === "function" && !cap.isPluginAvailable("NcqSystem"))) return null;
    return cap.Plugins.NcqSystem || null;
  }
  function nativeContext(force) {
    try {
      var plugin = nativePlugin();
      if (!plugin || typeof plugin.recordDiagnostics !== "function") return;
      var data = {run: runId, version: ctx.vn || "", code: ctx.vc || 0, commit: ctx.cm || "", visible: !isHidden(),
        state: diagnosticState.state || "", mode: diagnosticState.mode || "", level: diagnosticState.level || "",
        error: diagnosticState.error || "", ad: diagnosticState.ad || ""};
      var text = JSON.stringify(data);
      if (!force && contextSent === text) return;
      contextSent = text;
      var promise = plugin.recordDiagnostics(data);
      if (promise && typeof promise.then === "function") promise.then(safe(function (r) {
        if ((!r || !r.ok) && contextSent === text) contextSent = "";
      }), safe(function () { if (contextSent === text) contextSent = ""; }));
    } catch (e) { contextSent = ""; }
  }
  function acknowledgeNative(batch) {
    try {
      var plugin = nativePlugin(), body = JSON.parse(batch.json), ids = [], events = body.e || [];
      if (!plugin || typeof plugin.ackDiagnostics !== "function") return;
      for (var i = 0; i < events.length; i++) {
        var id = events[i].p && events[i].p.nid;
        if (typeof id === "string" && /^[0-9a-f]{32}$/.test(id) && ids.indexOf(id) < 0) ids.push(id);
      }
      if (!ids.length) return;
      var promise = plugin.ackDiagnostics({ids: ids});
      if (promise && typeof promise.catch === "function") promise.catch(function () {});
    } catch (e) { /* 원장은 남아 있으므로 다음 실행에 같은 사건 번호로 다시 전송한다 */ }
  }
  function diagnosticCause(row) {
    if (row.normal_end || row.live === true) return "normal";
    if (row.kind === "renderer") return row.crashed ? "renderer_crash" : "renderer_killed";
    if (row.kind === "legacy_renderer") return "legacy_recovery";
    return row.os_status === "available" ? policy.exit_cause(row.reason) : "unknown";
  }
  function diagnosticProps(row) {
    var p = {dv: 1, cause: diagnosticCause(row), ns: nativeState};
    if (typeof row.run === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(row.run)) p.rid = row.run;
    if (row.version) p.pvn = String(row.version).slice(0, 40);
    if (typeof row.code === "number") p.pvc = row.code;
    if (typeof row.commit === "string" && /^[0-9a-f]{7,40}$/.test(row.commit)) p.pcm = row.commit;
    if (typeof row.visible === "boolean") p.vis = row.visible ? 1 : 0;
    if (typeof row.resumed === "boolean") p.resumed = row.resumed ? 1 : 0;
    if (typeof row.focus === "boolean") p.focus = row.focus ? 1 : 0;
    var words = {lifecycle: "phase", state: "state", mode: "mode", level: "level", error: "error", ad: "ad", os_status: "os_status"};
    for (var key in words) if (typeof row[key] === "string" && /^[A-Za-z0-9_.: /-]{0,60}$/.test(row[key])) p[words[key]] = row[key].slice(0, 32);
    var nums = {reason: "reason", reason_at: "reason_at", exit_status: "status", importance: "importance", pss_mb: "pss", rss_mb: "rss", priority: "priority", trim: "trim", trim_at: "trim_at"};
    for (key in nums) if (typeof row[key] === "number" && isFinite(row[key])) p[nums[key]] = row[key];
    var env = row.api ? row : diagnosticEnvironment;
    if (typeof env.api === "number") p.api = env.api;
    if (typeof env.webview === "string" && /^[A-Za-z0-9_. -]{1,60}$/.test(env.webview)) p.wv = env.webview;
    if (typeof env.low_ram === "boolean") p.lr = env.low_ram;
    if (typeof env.low_memory === "boolean") p.post_lm = env.low_memory;
    return p;
  }
  function diagnosticReport(info, pending) {
    diagnosticEnvironment = info.environment || {};
    var rows = info.runs || [], events = info.events || [], i, row, p, time, found;
    for (i = 0; i < rows.length && i < 8; i++) {
      row = rows[i];
      if (row && typeof row.run === "string") diagnosticRuns[row.run] = row;
    }
    for (i = 0; i < events.length && i < 24; i++) {
      row = events[i];
      if (!row || !/^[0-9a-f]{32}$/.test(row.id || "")) continue;
      if (row.run && diagnosticRuns[row.run]) diagnosticRuns[row.run].recovered = true;
      p = diagnosticProps(row); p.nid = row.id;
      p.pvn = p.pvn || "unknown";
      p.n = Math.max(1, Math.min(20, Math.floor(row.n || 1)));
      p.crashed = Math.max(0, Math.min(p.n, row.crash_count === undefined ? (row.crashed ? 1 : 0) : row.crash_count));
      p.fg = Math.max(0, Math.min(p.n, row.focus_count === undefined ? (row.focus ? 1 : 0) : row.focus_count));
      time = typeof row.at === "number" && row.at > 1500000000000 ? row.at : now();
      track("app_recover", p, {time: time, session: undefined, id: "nr_" + row.id});
    }
    for (i = 0; i < pending.length; i++) {
      found = diagnosticRuns[pending[i].r];
      p = diagnosticProps(found || {run: pending[i].r, os_status: "unavailable"});
      p.pvn = pending[i].vn || "unknown"; p.pvc = pending[i].vc || 0;
      if (pending[i].cm) p.pcm = pending[i].cm;
      if (found && (found.normal_end || found.live === true)) p.normal = 1;
      if (found && found.recovered) p.recovered = 1;
      track("app_exit_info", p, {time: pending[i].l, session: pending[i].sid, id: "xi_" + pending[i].r});
    }
  }
  function recovered(done) {
    var finished = false, pending = deadRuns.slice(0), plugin;
    var finish = function (n) { if (!finished) { finished = true; done(n); } };
    try { plugin = nativePlugin(); } catch (e) { plugin = null; }
    if (!plugin) { nativeState = "unavailable"; finish(0); return; }
    nativeState = "pending";
    window.setTimeout(safe(function () { if (!finished) { nativeState = "timeout"; finish(0); } }), RECOVER_WAIT);
    var legacy = function () {
      nativeState = "legacy";
      if (typeof plugin.takeRecovered !== "function") { finish(0); return; }
      try {
        plugin.takeRecovered().then(safe(function (r) {
          var n = r && typeof r.count === "number" ? Math.max(0, Math.min(20, Math.floor(r.count))) : 0;
          var fg = r && typeof r.fg === "number" ? Math.max(0, Math.min(n, Math.floor(r.fg))) : 0;
          var crashed = r && typeof r.crashed === "number" ? Math.max(0, Math.min(n, Math.floor(r.crashed))) : 0;
          if (n) track("app_recover", {n: n, crashed: crashed, fg: fg});
          finish(fg);
        }), safe(function () { nativeState = "failed"; finish(0); }));
      } catch (e) { nativeState = "failed"; finish(0); }
    };
    if (typeof plugin.getDiagnostics !== "function") { legacy(); return; }
    var ids = []; for (var i = 0; i < pending.length; i++) ids.push(pending[i].r);
    try {
      plugin.getDiagnostics({runs: ids}).then(safe(function (info) {
        if (!info || info.v !== 1) { legacy(); return; }
        nativeState = finished ? "late" : "ok";
        diagnosticReport(info, pending);
        finish(0);
      }), safe(legacy));
    } catch (e) { legacy(); }
  }

  function guard(fn) {  // 게임이 부르는 함수: 어떤 값이 와도 오류를 게임으로 넘기지 않는다
    return function (a, b, c) { try { fn(a, b, c); } catch (err) { /* 무시 */ } };
  }
  try {
    window.NcqMetrics = {levelStart: guard(levelStart), levelEnd: guard(levelEnd), step: guard(step), flow: guard(flow),
                         experiment: guard(experiment), _tool: guard(toolEvent), sdk: SDK};
  } catch (e) { /* 무시 */ }
  try {
    var t0 = now();
    if (firstOpen) track("first_open", null);
    try { captureSource(); } catch (e) { /* 유입 정보가 없어도 세션은 기록한다 */ }
    var verKey = [ctx.vc, ctx.vn, ctx.cm].join("|"), lastVer = load("ver");
    if (policy.updated(firstOpen, lastVer || "", verKey)) {
      var parts = lastVer.split("|");
      track("app_update", {from_vc: parseInt(parts[0], 10) || 0, from_vn: parts[1] || ""});
    }
    save("ver", verKey);
    if (policy.new_session(!!session, session ? t0 - session.last : 0, SESSION_GAP)) startSession(t0);
    else touch(t0);
    try { runsOpen(t0); nativeContext(true); recovered(safe(runsReport)); } catch (e) { /* 비정상 종료 기록은 덤이에요 */ }
    journeyWork(function () {});
    if (!isHidden()) visibleSince = t0;

    document.addEventListener("visibilitychange", safe(function () { if (isHidden()) hidden(); else shown(); }));
    window.addEventListener("pagehide", safe(hidden));
    window.addEventListener("pageshow", safe(function (e) { if (e && e.persisted) shown(); }));
    document.addEventListener("pause", safe(hidden), false);   // Capacitor·Cordova 앱이 뒤로 갈 때
    document.addEventListener("resume", safe(shown), false);
    window.addEventListener("online", safe(function () { retryAt = 0; flush(false); }));
    window.addEventListener("error", safe(function (e) {  // 스크립트 오류만 (이미지·소리 못 불러옴은 빼요)
      if (!e || (e.target && e.target !== window)) return;
      appError("error", e.message, e.filename, e.lineno);
    }));
    window.addEventListener("unhandledrejection", safe(function (e) {
      appError("promise", reasonText(e && e.reason));
    }));
    window.setInterval(safe(beat), BEAT);
    window.setInterval(safe(function () { flush(false); }), FLUSH_EVERY);
    window.setTimeout(safe(function () { flush(false); }), FIRST_FLUSH);
  } catch (e) { /* 지표 때문에 게임이 멈추면 안 된다 */ }
})({"url":"https://kickoff-476465444216.asia-northeast3.run.app/ncq/v1/sync","cn":"wordpocket","pf":"web","mk":"web","tr":"share","vn":"0.6.1","vc":0,"cm":"c5f934b","ft":[]});

(function(w){
  var items=w.NCQ && w.NCQ.NCQ_WEB_PRODUCTS || {};
  function no(){return false;}
  function preview(id){
    if (!Object.prototype.hasOwnProperty.call(items,id)) return unavailable(id);
    var lang=(w.NcqLang && w.NcqLang.lang) || w.navigator.language || "en";
    if (w.document.getElementById("ncq-store-preview")) return unavailable(id);
    var display=w.NcqPresentation, lease=display && display.reserve();
    if(display && !lease) return unavailable(id);
    var dialog=w.document.createElement("dialog"), text=w.document.createElement("p"), close=w.document.createElement("button");
    var korean=/^ko/i.test(lang);
    dialog.id="ncq-store-preview"; dialog.dataset.ncqProvider="";
    text.id="ncq-store-preview-text";
    text.textContent=korean ? "구매 기능 준비 중입니다." : "Purchases are coming soon.";
    dialog.setAttribute("aria-labelledby",text.id);
    close.type="button"; close.textContent=korean ? "닫기" : "Close";
    close.onclick=function(){dialog.close();};
    dialog.append(text,close); w.document.body.appendChild(dialog);
    return new Promise(function(resolve){
      dialog.addEventListener("close",function(){dialog.remove();if(lease) lease.release();resolve({ok:false,id:id,code:"COMING_SOON"});},{once:true});
      if(lease){lease.show();lease.onBack=close.onclick;}
      if(display && display.scoped){
        dialog.style.cssText="position:fixed;inset:0;margin:auto;width:max-content;max-width:90vw;height:max-content;z-index:2147483010;";
        dialog.show();close.focus();
        dialog.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();close.click();}if(e.key==="Tab")e.preventDefault();});
      }else dialog.showModal();
    });
  }
  function unavailable(id){return Promise.resolve({ok:false,id:id,code:"UNAVAILABLE"});}
  var api={version:5,onGrant:function(){return api;},can:no,price:function(){return "";},
    ready:function(){return Promise.resolve(false);},owned:function(){return Promise.resolve(false);},
    preview:preview,buy:preview,buyOnce:preview,restore:function(){return Promise.resolve({ok:false,restored:[],code:"UNAVAILABLE"});},
    status:function(){return {platform:"web",mode:"off",off:true,ready:false,products:items};}};
  w.NcqIap=Object.freeze(api);
})(window);
