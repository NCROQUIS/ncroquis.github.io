/* 공개 웹 전용 NcqAds. 배너는 허브 페이지가 게임 프레임 밖에 그린다. */
(function (w, d) {
  "use strict";
  if (w.NcqAds) return;
  const flags = w.NCQ;
  const config = flags.NCQ_WEB_ADS;
  const started = Date.now();
  let lastShown = null;
  let busy = false;
  let initialized = false, unavailable = false;
  let bannerSlot = null;
  const preview = config.h5 === "test" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const h5 = Object.values(config.formats).some(f => f !== "BANNER") &&
    ((location.origin === config.origin && config.h5 === "live") || preview);

  function slotKey(slot) {
    return String(slot || "").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^NCQ_ADS_/, "");
  }
  function rail() {
    if (location.origin !== config.origin || !config.banner_slot || w.parent === w) return null;
    try { return w.parent.NcqPublicBanner || null; } catch (_) { return null; }
  }
  function can(slot) {
    const key = slotKey(slot);
    if (!key || !flags["NCQ_ADS_" + key]) return false;
    if (config.formats[key] === "BANNER") return !!rail()?.available();
    return h5 && !unavailable;
  }
  function push(options) {
    (w.adsbygoogle = w.adsbygoogle || []).push(options);
  }
  function initialize() {
    if (!h5) return Promise.resolve(false);
    return new Promise(resolve => {
      function failed() { unavailable = true; resolve(false); }
      const timer = setTimeout(failed, 10000);
      const tag = d.createElement("script");
      tag.async = true;
      tag.crossOrigin = "anonymous";
      tag.dataset.adClient = config.client;
      if (preview) tag.dataset.adbreakTest = "on";
      tag.onerror = () => { clearTimeout(timer); failed(); };
      tag.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + config.client;
      push({preloadAdBreaks: "on", onReady() {
        unavailable = false;
        initialized = true;
        clearTimeout(timer);
        resolve(true);
      }});
      d.head.appendChild(tag);
    });
  }
  const initialization = initialize();
  function timing(field, fallback, max) {
    const value = flags.NCQ_AD_TIMING?.[field];
    return Number.isFinite(value) && value >= 0 && value <= max ? value : fallback;
  }
  const gaps = {start: timing("start", 30, 600), gap: timing("gap", 60, 300)};
  function note(event, key, extra) {
    try { w.NcqMetrics?._tool(event, {slot: key, format: config.formats[key].toLowerCase(), ...extra}); } catch (_) {}
  }
  function sound(action) {
    try { w.NcqSound?.[action]("ad"); } catch (_) {}
  }
  function full(slot, reward) {
    const key = slotKey(slot);
    const now = Date.now();
    if (!can(key) || config.formats[key] !== (reward ? "REWARDED" : "INTERSTITIAL")) return Promise.resolve(false);
    if (!initialized) { note("ad_call", key, {result: "not_ready"}); return Promise.resolve(false); }
    if (busy || (!reward && (now - started < gaps.start * 1000 ||
        (lastShown !== null && now - lastShown < gaps.gap * 1000)))) {
      note("ad_call", key, {result: busy ? "busy" : "too_soon"});
      return Promise.resolve(false);
    }
    busy = true;
    return new Promise(resolve => {
      let done = false, shown = false, paused = false, viewed = false;
      let timer = setTimeout(() => finish(false), 10000);
      function resume() {
        if (paused) { paused = false; sound("resume"); }
      }
      function finish(result) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resume();
        if (shown) lastShown = Date.now();
        busy = false;
        if (result && reward) note("ad_reward", key, {});
        note("ad_call", key, {result: result ? (reward ? "rewarded" : "shown") : (shown ? "closed" : "no_ad")});
        resolve(result);
      }
      const placement = {
        type: reward ? "reward" : "next", name: key,
        beforeAd() {
          if (done || shown) return;
          clearTimeout(timer);
          timer = setTimeout(() => finish(false), 300000);
          paused = shown = true;
          sound("pause");
          note("ad_show", key, {});
        },
        afterAd: resume,
        adBreakDone(info) { finish(reward ? viewed : shown && info?.breakStatus === "viewed"); }
      };
      if (reward) {
        // 게임의 보상 버튼에서 사용자가 시청을 선택한 경우에만 rewarded()를 부른다.
        placement.beforeReward = show => { if (!done) show(); };
        placement.adViewed = () => { if (!done && shown) viewed = true; };
        placement.adDismissed = () => { viewed = false; };
      }
      try { push(placement); } catch (_) { finish(false); }
    });
  }
  const space = () => ({top: 0, bottom: 0});
  w.NcqAds = Object.freeze({
    version: 10, can, interstitial: slot => full(slot, false), rewarded: slot => full(slot, true),
    ready: async () => !!rail()?.available() || initialized || await initialization,
    async banner(slot) {
      const key = slotKey(slot);
      if (config.formats[key] !== "BANNER" || !can(key) || !rail().show()) return false;
      bannerSlot = key;
      return true;
    },
    async hideBanner() { rail()?.hide(); bannerSlot = null; },
    bannerSpace: space, privacyRequired: () => false, showPrivacyOptions: async () => false,
    status() {
      const slots = {};
      for (const [key, format] of Object.entries(config.formats)) {
        slots[key] = {on: can(key), format: format.toLowerCase(), loaded: false};
      }
      const enabled = h5 || !!rail()?.available();
      return {version: 10, platform: "web", mode: enabled ? "adsense" : "off", plugin: enabled,
        ready: initialized || !!rail()?.available(), off: !enabled, test: preview, busy, privacyRequired: false,
        slots, gaps, space: space(), banner: bannerSlot ? {slot: bannerSlot, position: "side", hidden: false} : null};
    }
  });
})(window, document);
