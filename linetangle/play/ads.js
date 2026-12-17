(() => {
  "use strict";
  const local = () => !window.NCQ && !window.Capacitor && !window.NcqAds && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  let busy = false, ready = false;
  const english = () => {
    var _a;
    return ((_a = window.NcqLang) == null ? void 0 : _a.lang) === "en";
  };
  const en = { STAGE_END: "Stage end", HINT: "Hint", REVIVE: "Revive", NICKNAME_CHANGE: "Rename" };
  const labels = { STAGE_END: "판 종료", HINT: "힌트", REVIVE: "이어하기", NICKNAME_CHANGE: "닉네임 변경" };
  function can(key) {
    var _a;
    try {
      const NcqAds = window.NcqAds;
      if (key === "PRIVACY") return !!(ready && ((_a = NcqAds == null ? void 0 : NcqAds.privacyRequired) == null ? void 0 : _a.call(NcqAds)));
      if (!Object.hasOwn(labels, key)) return false;
      return NcqAds ? NcqAds.can(key) === true : local();
    } catch {
      return false;
    }
  }
  function testAd(key) {
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      dialog.className = "test-ad";
      const title = document.createElement("strong");
      title.textContent = english() ? en[key] + " · Test ad" : labels[key] + " · 테스트 광고";
      dialog.append(title);
      const close = (ok) => {
        document.removeEventListener("visibilitychange", lost);
        window.removeEventListener("pagehide", onExit);
        dialog.close();
        dialog.remove();
        resolve(ok);
      };
      const onExit = () => close(false);
      const lost = () => {
        if (document.hidden) onExit();
      };
      function button(text, ok) {
        const b = document.createElement("button");
        b.textContent = text;
        b.onclick = () => close(ok);
        dialog.append(b);
      }
      if (key !== "STAGE_END") button(english() ? "Finish watching" : "시청 완료", true);
      button(english() ? "Close" : "닫기", key === "STAGE_END");
      dialog.oncancel = (e) => {
        e.preventDefault();
        onExit();
      };
      document.body.append(dialog);
      window.NcqPopup.register(dialog);
      dialog.showModal();
      document.addEventListener("visibilitychange", lost);
      window.addEventListener("pagehide", onExit);
    });
  }
  async function play(key) {
    var _a;
    if (busy || !can(key)) return false;
    busy = true;
    window.NcqCollect.stop();
    window.NcqSound.pause("ltAd");
    try {
      const NcqAds = window.NcqAds;
      if (!NcqAds) return local() && await testAd(key);
      switch (key) {
        // NCQ_ADS_STAGE_END: 판 종료 전면 광고
        case "STAGE_END":
          return await NcqAds.interstitial("STAGE_END");
        // NCQ_ADS_HINT: 힌트 받기
        case "HINT":
          return await NcqAds.rewarded("HINT");
        // NCQ_ADS_REVIVE: 생명 회복
        case "REVIVE":
          return await NcqAds.rewarded("REVIVE");
        // NCQ_ADS_NICKNAME_CHANGE: 닉네임 변경
        case "NICKNAME_CHANGE":
          return await NcqAds.rewarded("NICKNAME_CHANGE");
        case "PRIVACY":
          return await NcqAds.showPrivacyOptions();
        default:
          return false;
      }
    } catch {
      return false;
    } finally {
      window.NcqSound.resume("ltAd");
      busy = false;
      (_a = document.getElementById("game")) == null ? void 0 : _a.focus({ preventScroll: true });
    }
  }
  window.lineAds = { can, play };
  async function init() {
    const NcqAds = window.NcqAds;
    if (NcqAds) {
      await NcqAds.ready();
      ready = true;
      if (NcqAds.can("BANNER")) await NcqAds.banner("BANNER");
    } else if (local() && !new URLSearchParams(location.search).has("ncq-banner")) {
      const banner = document.createElement("div");
      banner.className = "test-banner";
      banner.textContent = english() ? "AD · Test banner" : "AD · 테스트 배너";
      document.body.append(banner);
      document.documentElement.style.setProperty("--local-ad", "50px");
    }
  }
  let resizeFrame = 0;
  if (window.ResizeObserver) new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  }).observe(document.getElementById("game-frame"));
  window.addEventListener("load", () => init().catch(() => {
  }), { once: true });
})();
