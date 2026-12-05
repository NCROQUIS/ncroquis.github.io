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
