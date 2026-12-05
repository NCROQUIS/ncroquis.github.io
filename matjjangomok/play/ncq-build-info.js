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

window.NCQ_BUILD_INFO = Object.freeze({"schema":1,"source_sha":"923b946bdea789b55e278c4359467acefcfc06b1","dirty":false,"version":"1.23.1","platform":"web","built_at":"2026-12-05T06:43:08+00:00"});
// NcqBuild — immutable build source identity, shared version labels and copy.
// ES2017, no network, storage, authentication or game-state changes.
(function () {
  "use strict";
  var w = typeof window !== "undefined" ? window : null;
  if (!w || (w.NcqBuild && w.NcqBuild.version >= 1)) return;
  var d = w.document;
  var source = w.NCQ_BUILD_INFO || {};
  var commit = /^[0-9a-f]{40}([0-9a-f]{24})?$/i.test(source.source_sha || "") ? source.source_sha.toLowerCase() : "";
  var observed = false;
  var pending = false;
  var selector = "[data-ncq-version],#app-version,.app-version";

  function info() {
    var n = w.NCQ || {};
    return Object.freeze({version: String(n.NCQ_VERSION || source.version || ""),
      source_sha: commit, short_sha: commit.slice(0, 12), dirty: source.dirty === true,
      platform: String(n.NCQ_PLATFORM || source.platform || ""),
      built_at: String(source.built_at || ""), schema: 1});
  }
  function label() {
    var b = info();
    return (b.version ? "v" + b.version : "dev") + " · " + (b.short_sha || "unknown") + (b.dirty ? " *" : "");
  }
  function text() {
    var b = info();
    return label() + "\ncommit: " + (b.source_sha || "unknown") + "\nplatform: " + b.platform +
      "\nbuilt: " + b.built_at + "\nmodified: " + b.dirty;
  }
  function copy() {
    var value = text();
    function fallback() {
      if (!d || !d.body || !d.execCommand) return false;
      var active = d.activeElement, el = d.createElement("textarea");
      el.value = value;
      el.readOnly = true;
      el.style.cssText = "position:fixed;left:0;top:0;opacity:0;pointer-events:none";
      var ok = false;
      try {
        d.body.appendChild(el);
        el.select();
        ok = d.execCommand("copy") === true;
      } catch (e) { /* unsupported clipboard */ }
      if (el.parentNode) el.parentNode.removeChild(el);
      try { if (active && active.focus) active.focus({preventScroll: true}); } catch (e) { /* detached */ }
      return ok;
    }
    try {
      if (w.navigator && w.navigator.clipboard && w.navigator.clipboard.writeText) {
        return Promise.resolve(w.navigator.clipboard.writeText(value)).then(function () { return true; }, fallback);
      }
    } catch (e) { /* WebView can throw synchronously */ }
    return Promise.resolve(fallback());
  }
  function mount(el) {
    if (!el || !el.setAttribute) return;
    var value = label();
    if (el.textContent !== value) el.textContent = value;
    if (!el.hasAttribute("data-ncq-version")) el.setAttribute("data-ncq-version", "");
    el.setAttribute("data-ncq-selectable", "");
    el.style.cursor = "pointer";
    if (!el.__ncqBuildCopy) {
      el.__ncqBuildCopy = true;
      if (el.tagName !== "BUTTON" && el.tagName !== "A") {
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copy(); }
        });
      }
      el.addEventListener("click", function () { copy(); });
    }
  }
  function refresh() {
    if (!d || !d.querySelectorAll) return;
    Array.prototype.forEach.call(d.querySelectorAll(selector), mount);
  }
  function schedule() {
    if (pending) return;
    pending = true;
    Promise.resolve().then(function () { pending = false; refresh(); });
  }
  function start() {
    refresh();
    if (!observed && w.MutationObserver && d.documentElement) {
      observed = true;
      new w.MutationObserver(schedule).observe(d.documentElement, {childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ["data-ncq-version", "id", "class"]});
      // HyperLane may fill NCQ_VERSION asynchronously without changing the DOM.
      var ticks = 0, timer = w.setInterval(function () {
        refresh();
        if (++ticks >= 60) w.clearInterval(timer);
      }, 1000);
    }
  }
  w.NcqBuild = Object.freeze({version: 1, info: info, label: label, text: text, copy: copy, mount: mount, refresh: refresh});
  if (d) {
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start, {once: true});
    else start();
  }
})();

;(function(){
// Shared by the installed web build and the offline preview. The lobby owns its lifecycle.
function showNcqTitle(parent, src, settings, finished) {
  const layer = document.createElement("div");
  layer.dataset.ncqBrandTitle = "";
  layer.setAttribute("aria-hidden", "true");
  const fixed = parent === document.documentElement;
  const dark = settings.logo === "monoLight";
  layer.style.cssText = "all:initial;display:flex;align-items:center;justify-content:center;pointer-events:none;" +
    "top:0;left:0;width:100%;height:100%;opacity:1;z-index:2147483646;position:" +
    (fixed ? "fixed" : "absolute") + ";background:" + (dark ? "#14161c" : "#fff");
  const image = new Image();
  image.alt = "";
  image.style.cssText = "display:block;width:58%;height:42%;object-fit:contain;pointer-events:none";
  image.style.opacity = settings.fadeIn ? "0" : "1";
  const duration = (settings.fadeIn + settings.hold + settings.fadeOut) * 1000;
  let guard, reveal, exit, ended = false;
  function close() {
    if (ended) return;
    ended = true;
    clearTimeout(guard);
    image.onload = image.onerror = null;
    if (reveal) reveal.cancel();
    if (exit) exit.cancel();
    layer.remove();
    window.removeEventListener("pagehide", close);
    if (finished) finished();
  }
  if (!duration) { close(); return close; }
  image.onload = function () {
    clearTimeout(guard);
    if (!layer.animate) { close(); return; }
    if (settings.fadeIn) {
      reveal = image.animate([{opacity: 0}, {opacity: 1}], {duration: settings.fadeIn * 1000, fill: "both"});
    }
    exit = layer.animate([{opacity: 1}, {opacity: settings.fadeOut ? 0 : 1}], {
      delay: (settings.fadeIn + settings.hold) * 1000, duration: settings.fadeOut * 1000, fill: "both"
    });
    exit.onfinish = close;
    guard = setTimeout(close, duration + 150);
  };
  image.onerror = close;
  layer.appendChild(image);
  parent.appendChild(layer);  // Cover the lobby immediately, including while the PNG is decoding.
  window.addEventListener("pagehide", close);
  // If a local asset never arrives, don't play a late title over an active lobby.
  guard = setTimeout(close, duration);
  image.src = src;
  return close;
}

var s=document.currentScript;if(s && s.hasAttribute('data-ncq-title'))showNcqTitle(document.documentElement,new URL('ncq-brand-title.png?v=d7ebd0d4e25d',s.src).href,{"logo":"secondary","fadeIn":1,"hold":1,"fadeOut":1});
})();
