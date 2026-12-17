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

window.NCQ_BUILD_INFO = Object.freeze({"schema":1,"source_sha":"1976a3a0b10b843f5ba6d93fb8661dadda4b535b","dirty":false,"version":"4.13.1","platform":"web","built_at":"2026-12-17T04:17:46+00:00"});
// NcqBuild — immutable build source identity, shared version labels and copy.
// ES2017, no network, storage, authentication or game-state changes.
(function () {
  "use strict";
  var w = typeof window !== "undefined" ? window : null;
  if (!w || (w.NcqBuild && w.NcqBuild.version >= 1)) return;
  var d = w.document;
  var source = w.NCQ_BUILD_INFO || {};
// BEGIN NcqBuildCore
// Generated from tools/ncq_core/build.py by tools/ncq_core/generate.py. Do not edit.
const NcqBuildCore = (function () {
  function commit(value) {
      if (!(((value.length === 40) || (value.length === 64)))) {
          return "";
      }
      for (const digit of value) {
          if (!("0123456789abcdefABCDEF".includes(digit))) {
              return "";
          }
      }
      return value.toLowerCase();
  }
  function short_sha(sha) {
      return ((sha.length >= 12) ? sha.slice(0, 12) : "");
  }
  function label(version, sha, dirty) {
      let prefix = ((version === "") ? "dev" : ("v" + version));
      return (((prefix + " \u00b7 ") + ((sha === "") ? "unknown" : short_sha(sha))) + (dirty ? " *" : ""));
  }
  function details(version, sha, dirty, platform, built_at) {
      return ((((((((label(version, sha, dirty) + "\ncommit: ") + ((sha === "") ? "unknown" : sha)) + "\nplatform: ") + platform) + "\nbuilt: ") + built_at) + "\nmodified: ") + (dirty ? "true" : "false"));
  }
  return { commit, short_sha, label, details };
})();
// END NcqBuildCore
  var commit = NcqBuildCore.commit(String(source.source_sha || ""));
  var observed = false;
  var pending = false;
  var selector = "[data-ncq-version],#app-version,.app-version";

  function info() {
    var n = w.NCQ || {};
    return Object.freeze({version: String(n.NCQ_VERSION || source.version || ""),
      source_sha: commit, short_sha: NcqBuildCore.short_sha(commit), dirty: source.dirty === true,
      platform: String(n.NCQ_PLATFORM || source.platform || ""),
      built_at: String(source.built_at || ""), schema: 1});
  }
  function label() {
    var b = info();
    return NcqBuildCore.label(b.version, b.source_sha, b.dirty);
  }
  function text() {
    var b = info();
    return NcqBuildCore.details(b.version, b.source_sha, b.dirty, b.platform, b.built_at);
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
