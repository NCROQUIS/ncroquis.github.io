/* 엔크로키 광고 도구 NcqAds — 출시 빌드(ncq_build.py)가 웹 빌드에 넣어요. 출시 서버가 최신으로 바꾸니 직접 고치지 마세요.
 * ncq-ads 5
 *
 * 게임 코드에서 (지면 이름은 코드의 광고 지면 표시 NCQ_ADS_<이름>의 <이름>, 예: REVIVE)
 *   NcqAds.can(지면)                 이 빌드에서 이 지면 광고를 보여 줄 수 있으면 true (보상 버튼을 보일지 정할 때).
 *                                    보상형 지면은 이때부터 광고를 미리 불러 둬요
 *   NcqAds.preload(지면)              곧 쓸 보상형 지면을 미리 불러 둬요 (버튼이 보이기 전에 알려 주고 싶을 때, 선택)
 *   await NcqAds.rewarded(지면)       보상형 광고. 끝까지 봤을 때만 true (그때만 보상). 불러오는 동안은 NcqAds가 안내해요
 *   await NcqAds.interstitial(지면)   전면 광고. 닫힐 때까지 기다려요. 못 보여 주면(준비 전, 앱을 연 지 30초 안,
 *                                    앞 광고 뒤 60초 안) 바로 false. 두 간격은 게임마다 레포 release/android.json의
 *                                    ad_start·ad_gap(초)으로 바꿔요 (빌드가 window.NCQ.NCQ_AD_TIMING으로 넣어요, 없으면 30·60)
 *   NcqAds.banner(지면, {position: "bottom" | "top"}) · NcqAds.hideBanner()
 *   await NcqAds.ready()   광고 준비(동의 확인)가 끝날 때까지. 광고를 쓸 수 있으면 true
 *   NcqAds.privacyRequired() · NcqAds.showPrivacyOptions()   설정 화면의 '개인정보 설정' 버튼이 필요한지 · 열기
 *   NcqAds.bannerSpace()   배너가 가린 높이 {top, bottom} (CSS 변수 --ncq-banner-top·--ncq-banner-bottom, window 이벤트 ncq-banner)
 *   NcqAds.status()        지금 상태 (확인용)
 *
 * 어디서 도는지에 따라
 *   안드로이드 출시 빌드(광고 지면을 켠 빌드): 관리자가 승인한 광고 (테스트 기능을 켠 빌드는 구글 테스트 광고).
 *                        광고 플랫폼이 AppLovin MAX인 빌드(NCQ_ADMOB.engine "max")는 MAX 플러그인(NcqMax), 아니면 AdMob
 *                        플러그인으로 불러요. 두 플러그인은 같은 명령·신호라 나머지는 같아요 (MAX는 지면 이름을 placement로 붙여요)
 *   토스(앱인토스) 빌드: 토스 인앱 광고 (테스트 빌드는 토스 테스트 광고, 배포용 빌드는 콘솔에서 만든 광고 그룹).
 *                        빌드가 넣는 ncq-toss.js(window.NcqToss)의 웹 프레임워크 광고 함수로 불러요.
 *                        실제 기기 대응: 광고는 한 번에 하나씩 불러요(동시에 부르면 이벤트가 빠지는 안드로이드 기기).
 *                        닫힘 신호가 끝내 안 오는 기기는 광고가 뜬 뒤 화면에 들어온 첫 터치를 '닫힘'으로 봐요
 *                        (광고가 떠 있는 동안 웹뷰는 터치를 받지 않아요). 광고를 띄웠는데 8초 동안 아무 신호가 없으면 실패예요
 *   공유 테스트(웹): 진짜 광고 대신 '광고 자리' 화면 (어디서 어떻게 나오는지 미리 봐요)
 *   광고를 끈 빌드: 아무것도 하지 않아요 (can·rewarded·interstitial 모두 false)
 * 광고 동의(유럽 등)는 안드로이드 앱을 열 때 NcqAds가 구글 동의 화면(UMP)으로 물어요.
 * iOS 앱은 그 뒤 광고를 준비하기 전에 앱 추적 투명성(ATT) 동의 창을 한 번 띄워요 (아직 묻지 않은 기기만, 앱이 화면에 있을 때).
 * 공용 소리 모듈(NcqSound, 게임 레포의 ncq/sound.js)이 있으면 전면·보상형 광고(공유 테스트의 광고 자리 포함)를 보여 주는
 * 동안 모든 소리를 멈췄다가(NcqSound.pause("ad")) 닫히면 다시 켜요(resume("ad")). 게임이 소리를 NcqSound로 내면 할 일이 없어요.
 * 지표 모듈(NcqMetrics)이 있으면 광고 기록을 보내요 (게임 코드는 할 일이 없어요): ad_load(불러옴)·ad_fail(못 불러옴·못 보여 줌)·
 * ad_show(노출, 배너는 새로 불러올 때마다)·ad_reward(보상)·ad_call(게임이 전면·보상형 광고를 보여 달라고 한 결과 result:
 * shown·rewarded·closed·not_ready·no_ad·too_soon·busy·canceled·failed·off). 켠 지면만 적고, 오류가 나도 광고는 그대로예요.
 */
(function (w, d) {
  "use strict";
// BEGIN NcqAdsCore
// Generated from tools/ncq_core/ads.py by tools/ncq_core/generate.py. Do not edit.
const NcqAdsCore = (function () {
  function start_default() {
      return 30000;
  }
  function gap_default() {
      return 60000;
  }
  function reward_wait() {
      return 10000;
  }
  function safety() {
      return 300000;
  }
  function fresh(age) {
      return ((age >= 0) && (age < 3300000));
  }
  function retry_delay(fails) {
      if ((fails <= 1)) {
          return 30000;
      }
      if ((fails === 2)) {
          return 60000;
      }
      if ((fails === 3)) {
          return 120000;
      }
      return 300000;
  }
  function too_soon(elapsed, shown, since_close, start, gap) {
      return ((elapsed < start) || (shown && (since_close < gap)));
  }
  function success(rewarded, earned, shown) {
      if (rewarded) {
          return earned;
      }
      return shown;
  }
  return { start_default, gap_default, reward_wait, safety, fresh, retry_delay, too_soon, success };
})();
// END NcqAdsCore
  if (w.NcqAds && w.NcqAds.version) return; // 두 번 들어와도 하나만

  var VERSION = 10;
  var GAP = NcqAdsCore.gap_default(); // 전면 광고 사이 최소 간격 (보상형 광고를 본 뒤에도)
  var START_GAP = NcqAdsCore.start_default(); // 앱을 열고 이 시간 안에는 전면 광고를 띄우지 않아요
  var WAIT = NcqAdsCore.reward_wait(); // 보상형 광고를 불러오며 기다리는 최대 시간
  var SAFETY = NcqAdsCore.safety(); // 광고가 닫혔다는 신호가 끝내 안 오면 이 시간 뒤 정리
  var TRACKING_TRIES = 3; // iOS 추적 동의 창: 앱이 활성이 아니라 창 없이 끝났을 때 다시 묻는 횟수
  var CALL_WAIT = 4000; // 배너 명령이 이 시간 안에 대답이 없으면 (플러그인이 이미 떠 있는 배너를 보면 대답하지 않아요)
  var LOAD_WAIT = 30000; // 토스 광고 불러오기가 이 시간 안에 끝나지 않으면 실패로 보고 나중에 다시
  var SHOW_WAIT = 8000; // 토스 광고를 띄웠는데 이 시간 동안 아무 신호가 없으면 실패 (게임이 멈춘 채 남지 않게)
  var TOUCH_ARM = 500; // 토스 광고가 뜬 뒤 이만큼 지나서 화면에 들어온 터치는 '광고가 닫힘'으로 봐요
  var REWARD_GRACE = 600; // 보상 신호가 닫힘보다 늦게 오는 기기가 있어서 닫힌 뒤 이만큼 더 기다려요
  var TOSS_BANNER = 102; // 토스 배너 높이 (앱인토스 권장, 글이 길면 조금 달라질 수 있어요)
  // 배너를 두는 가장자리: 기기 안전 영역(상태 바·홈 인디케이터) 바로 안쪽. 안드로이드 AdMob 배너도 내비게이션 바 위에
  // 떠서, 어느 플랫폼에서나 --ncq-banner-*는 배너 높이만이고 게임은 안전 영역 + 배너를 비워요 (공용 모듈 NcqSafe의 --ncq-bottom).
  // 토스는 env(safe-area-inset-*)가 0일 수 있어서 빌드가 넣는 --ncq-safe-*가 먼저예요. 앞의 top:0·bottom:0은 오래된 엔진용
  var EDGE_TOP = "top:0;top:max(var(--ncq-toss-top,0px),var(--ncq-safe-top,env(safe-area-inset-top,0px)));";
  var EDGE_BOTTOM = "bottom:0;bottom:var(--ncq-safe-bottom,env(safe-area-inset-bottom,0px));";
  var KINDS = {
    interstitial: {prepare: "prepareInterstitial", show: "showInterstitial", showed: "interstitialAdShowed",
                   dismissed: "interstitialAdDismissed", failed: "interstitialAdFailedToShow"},
    rewarded: {prepare: "prepareRewardVideoAd", show: "showRewardVideoAd", showed: "onRewardedVideoAdShowed",
               dismissed: "onRewardedVideoAdDismissed", failed: "onRewardedVideoAdFailedToShow",
               reward: "onRewardedVideoAdReward"},
    rewarded_interstitial: {prepare: "prepareRewardInterstitialAd", show: "showRewardInterstitialAd",
                            showed: "onRewardedInterstitialAdShowed", dismissed: "onRewardedInterstitialAdDismissed",
                            failed: "onRewardedInterstitialAdFailedToShow", reward: "onRewardedInterstitialAdReward"}
  };
  // 안내 글자: 게임이 공용 언어 모듈(NcqLang)을 쓰면 게임에서 고른 언어, 아니면 기기 언어. 한국어가 아니면 영어
  var TEXT_KO = {
    loading: "광고를 불러오는 중이에요…", cancel: "취소", noAd: "지금은 볼 수 있는 광고가 없어요. 잠시 뒤 다시 해 주세요.",
    interstitial: "광고 화면입니다", rewarded: "광고 화면입니다", banner: "배너 광고 자리",
    note: "공유 테스트에서는 진짜 광고 대신 이 화면이 나와요.", close: "닫기",
    reward: "끝까지 봤어요 (보상 받기)", skip: "그만 볼래요 (보상 없음)", privacy: "개인정보 설정은 출시 앱에서 열려요."
  };
  var TEXT_EN = {
    loading: "Loading ad…", cancel: "Cancel", noAd: "No ad is available right now. Please try again later.",
    interstitial: "Interstitial ad", rewarded: "Rewarded ad", banner: "Banner ad",
    note: "Test builds show this placeholder instead of a real ad.", close: "Close",
    reward: "Watched it all (get reward)", skip: "Stop watching (no reward)",
    privacy: "Privacy settings open in the released app."
  };
  function T() {
    var lang = "";
    try {
      if (w.NcqLang && w.NcqLang.ready) lang = String(w.NcqLang.lang || "");
    } catch (e) { /* 언어 모듈이 없어도 기기 언어로 */ }
    if (!lang) lang = String((w.navigator && w.navigator.language) || "");
    return /^ko/i.test(lang) ? TEXT_KO : TEXT_EN;
  }

  var st = {
    init: null, ready: false, off: false, busy: false, started: Date.now(), last: 0, privacy: false,
    want: null, banner: null, bannerFails: 0, bannerTimer: 0, space: {top: 0, bottom: 0}, warned: {},
    shown: false // 마지막으로 띄운 전면·보상형 광고가 실제로 화면에 나왔는지 (ad_call의 결과)
  };
  var full = {}; // 광고 단위 ID → {loaded, at(불러온 때), loading, fails, timer}
  var tossChain = Promise.resolve(); // 토스 광고는 한 번에 하나씩 불러요 (동시에 부르면 이벤트가 빠지는 안드로이드 기기가 있어요)
  var bannerChain = Promise.resolve();
  var seen = null;

  /** 출시 빌드 표시 (ncq-flags.js의 window.NCQ). 처음 쓸 때 읽어요 (표시 파일이 이 파일보다 늦게 돌아도 되게).
   * cfg는 광고 설정 {test, units: {지면: 광고 ID}, formats: {지면: 형식}}: 안드로이드는 NCQ_ADMOB, 토스는 NCQ_TOSS_ADS. */
  function env() {
    if (seen) return seen;
    var ncq = w.NCQ || {};
    var platform = String(ncq.NCQ_PLATFORM || "");
    var admob = ncq.NCQ_ADMOB && typeof ncq.NCQ_ADMOB === "object" ? ncq.NCQ_ADMOB : null;
    var tossAds = ncq.NCQ_TOSS_ADS && typeof ncq.NCQ_TOSS_ADS === "object" ? ncq.NCQ_TOSS_ADS : null;
    var cfg = platform === "toss" ? tossAds : admob;
    var e = {ncq: ncq, cfg: cfg, platform: platform, sim: platform === "web" && ncq.NCQ_WEB_DESTINATION === "office", native: !!admob && (platform === "android" || platform === "ios"),
             toss: !!tossAds && platform === "toss"};
    if (w.NCQ) seen = e;
    return e;
  }

  function noop() {}

  function warn(text, err) {
    var why = err ? (err.message || err.errorMessage || err) : "";
    try { w.console.warn("[NcqAds] " + text, why); } catch (e) { /* 콘솔이 없어도 괜찮아요 */ }
  }

  function once(id, text, err) {
    if (st.warned[id]) return;
    st.warned[id] = true;
    warn(text, err);
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // ------------------------------------------------------------ 지표 (지표 모듈 NcqMetrics가 있으면 광고 기록을 보내요)
  /** 광고 기록 하나. fmt는 광고 단위 형식을 모를 때(공유 테스트의 광고 자리) 부른 함수의 형식 */
  function note(name, k, fmt, extra) {
    if (env().sim) return;
    try {
      var m = w.NcqMetrics;
      if (!k || !m || typeof m._tool !== "function") return;
      var p = {slot: k, format: formatOf(k) || fmt || ""};
      if (extra) {
        for (var x in extra) if (Object.prototype.hasOwnProperty.call(extra, x)) p[x] = extra[x];
      }
      m._tool(name, p);
    } catch (e) { /* 지표 때문에 광고가 멈추면 안 돼요 */ }
  }

  /** 오류를 짧게 (광고 네트워크의 오류 코드나 글). 객체만 오거나 한 겹 싸여 와도 '[object Object]'로 적지 않아요 */
  function why(e, depth) {
    if (e == null || e === "") return "";
    if (typeof e !== "object") return String(e).slice(0, 40);
    var keys = ["code", "errorCode", "message", "errorMessage", "type", "name"];
    for (var i = 0; i < keys.length; i++) {
      var v = e[keys[i]];
      if ((typeof v === "string" && v !== "" && v !== "Error") || (typeof v === "number" && isFinite(v))) {
        return String(v).slice(0, 40);
      }
    }
    if (e.error && typeof e.error === "object" && !depth) return why(e.error, 1) || "unknown";
    return "unknown";
  }

  /** 게임이 전면·보상형 광고를 보여 달라고 한 결과 (켠 지면만 적어요: 광고를 쓰지 않는 빌드의 호출은 남기지 않게) */
  function called(k, fmt, result) {
    if (env().sim || (flagOn(k) && unit(k))) note("ad_call", k, fmt, {result: result});
  }

  /** 대답이 끝내 없는 플러그인 명령에 묶이지 않게 시간 제한 */
  function timed(promise, ms) {
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () {
        var e = new Error("대답이 없어요");
        e.timeout = true;
        reject(e);
      }, ms);
      promise.then(function (v) { clearTimeout(timer); resolve(v); }, function (e) { clearTimeout(timer); reject(e); });
    });
  }

  /** 지면 이름 정리 (revive → REVIVE, 앞에 붙은 ncq_ads_는 뗀다) */
  function slotKey(slot) {
    var k = String(slot == null ? "" : slot).toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return k.indexOf("NCQ_ADS_") === 0 ? k.slice(8) : k;
  }

  function flagOn(k) { return env().ncq["NCQ_ADS_" + k] === true; }

  function units() { return (env().cfg && env().cfg.units) || {}; }

  function unit(k) { return typeof units()[k] === "string" ? units()[k] : ""; }

  function formatOf(k) {
    var formats = (env().cfg && env().cfg.formats) || {};
    return String(formats[k] || "").toLowerCase();
  }

  function isMax() { return !!(env().cfg && env().cfg.engine === "max"); }

  function plugin() {
    var cap = w.Capacitor;
    var plugins = cap && cap.Plugins;
    if (!plugins) return null;
    return (isMax() ? plugins.NcqMax : plugins.AdMob) || null;
  }

  function pluginName() { return isMax() ? "NcqMax" : "AdMob"; }

  function call(name, options) {
    var p = plugin();
    if (!p || typeof p[name] !== "function") return Promise.reject(new Error(pluginName() + "." + name + "을 찾지 못했어요"));
    try {
      return Promise.resolve(p[name](options || {}));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  function listen(name, fn) {
    var p = plugin();
    if (!p || typeof p.addListener !== "function") return noop;
    try {
      var handle = p.addListener(name, fn);
      return function () {
        Promise.resolve(handle).then(function (h) { if (h && h.remove) return h.remove(); }).catch(noop);
      };
    } catch (e) {
      return noop;
    }
  }

  // ------------------------------------------------------------ 토스 광고 함수 (ncq-toss.js가 window.NcqToss에 둬요)
  function bridge() {
    var b = w.NcqToss;
    return b && typeof b === "object" ? b : null;
  }

  /** 지금 토스 앱이 이 광고 함수를 지원하는지 (토스 밖 브라우저나 오래된 토스 앱이면 false) */
  function supported(fn) {
    try {
      return typeof fn === "function" && (typeof fn.isSupported !== "function" || !!fn.isSupported());
    } catch (e) {
      return false;
    }
  }

  function tossFull() {
    var b = bridge();
    return !!b && supported(b.loadFullScreenAd) && supported(b.showFullScreenAd);
  }

  function tossBanners() {
    var b = bridge();
    return !!b && !!b.TossAds && supported(b.TossAds.initialize) && supported(b.TossAds.attachBanner);
  }

  /** 구독을 끝내는 함수 (토스 광고 함수가 돌려준 것). 오류가 나도 게임을 멈추지 않게 */
  function stopper(fn) {
    return function () {
      try { if (typeof fn === "function") fn(); } catch (e) { /* 이미 끝난 구독 */ }
    };
  }

  function retryDelay(fails) { return NcqAdsCore.retry_delay(fails); }

  /** 부른 함수(banner·interstitial·rewarded)가 이 지면의 광고 단위 형식과 맞는지 */
  function fits(k, method) {
    var f = formatOf(k);
    var ok = method === "rewarded" ? f === "rewarded" || f === "rewarded_interstitial" : f === method;
    if (!ok && f) once("format-" + k, "이 지면의 광고 단위는 " + f + " 형식이라 " + method + "로 보여 줄 수 없어요 (" + k + ")");
    return ok || (!f && method === "banner");
  }

  // ------------------------------------------------------------ 준비 (안드로이드·토스)
  function init() {
    if (kakaoAds()) return kakaoAds().ready();
    if (st.init) return st.init;
    st.init = (async function () {
      if (env().toss) { // 토스: 동의는 토스 앱이 맡아요. 켠 지면의 전면·보상형 광고를 미리 불러 둬요 (한 번에 하나씩)
        if (!bridge()) {
          st.off = true;
          warn("토스 광고 함수(ncq-toss.js)가 없어서 광고를 보여 줄 수 없어요");
          return false;
        }
        st.ready = true;
        preload();
        if (st.want) applyBanner();
        return true;
      }
      if (!env().native) return false;
      if (!plugin()) {
        st.off = true;
        warn(pluginName() + " 플러그인이 없어서 광고를 보여 줄 수 없어요");
        return false;
      }
      var info = null;
      try {
        info = await call("requestConsentInfo", {});
      } catch (e) {
        warn("광고 동의 정보를 받지 못했어요 (광고는 그대로 시도해요)", e);
      }
      if (info && info.status === "REQUIRED" && info.isConsentFormAvailable) {
        try {
          info = await call("showConsentForm", {});
        } catch (e) {
          warn("광고 동의 화면을 열지 못했어요", e);
          info = {canRequestAds: false};
        }
      }
      if (info) {
        st.privacy = info.privacyOptionsRequirementStatus === "REQUIRED";
        if (info.canRequestAds === false) {
          st.off = true;
          warn("광고 동의를 받지 못해서 이번에는 광고를 쉬어요");
          return false;
        }
      }
      if (env().platform === "ios") await askTracking();
      await call("initialize", isMax() ? {sdkKey: String(env().cfg.sdk_key || "")} : {});
      // 새로 고침·다른 페이지로 오기 전에 띄운 배너가 남아 있으면 지운다 (남아 있으면 새 배너 명령이 대답하지 않아요)
      await timed(call("removeBanner", {}), CALL_WAIT).catch(noop);
      await sleep(300);
      st.ready = true;
      watchBanner();
      preload();
      if (st.want) applyBanner();
      return true;
    })().catch(function (e) {
      st.off = true;
      warn("광고를 준비하지 못했어요", e);
      return false;
    });
    return st.init;
  }

  /** 화면에 보일 때까지 기다린다 (iOS는 앱이 활성일 때만 추적 동의 창을 띄워요) */
  function visible() {
    if (d.visibilityState !== "hidden") return Promise.resolve();
    return new Promise(function (resolve) {
      function on() {
        if (d.visibilityState === "hidden") return;
        d.removeEventListener("visibilitychange", on);
        resolve();
      }
      d.addEventListener("visibilitychange", on);
    });
  }

  /** iOS 앱 추적 투명성(ATT): 아직 묻지 않았으면 광고를 준비하기 전에 동의 창을 띄운다. 앱이 활성이 아니면 iOS가 창 없이
   * 바로 대답해서(상태는 그대로 notDetermined) 화면에 보일 때 몇 번 더 물어요. 사용자의 답을 기다리는 동안은 시간 제한이 없어요. */
  async function askTracking() {
    try {
      var s = await timed(call("trackingAuthorizationStatus", {}), CALL_WAIT);
      for (var i = 0; i < TRACKING_TRIES && s && s.status === "notDetermined"; i++) {
        await visible();
        await sleep(i ? 1500 : 500);
        await call("requestTrackingAuthorization", {});
        s = await timed(call("trackingAuthorizationStatus", {}), CALL_WAIT);
      }
    } catch (e) {
      warn("추적 동의 창을 띄우지 못했어요 (광고는 그대로 시도해요)", e);
    }
  }

  /** 켠 지면의 전면 광고와, 게임이 쓰겠다고 알린 보상형 광고를 미리 불러 둔다.
   * 보상형은 앱을 열 때 모두 불러 두지 않아요 (버튼이 한 번도 안 보이는 지면이 헛요청만 하고, 토스는 한 번에 하나씩이라
   * 전면 광고 불러오기도 늦어져요). can·preload·rewarded를 부른 지면부터 불러 두고, 보여 준 뒤에는 다음 것을 불러요. */
  var wanted = {};
  function preload() {
    Object.keys(units()).forEach(function (k) {
      var f = formatOf(k);
      if (flagOn(k) && KINDS[f] && (f === "interstitial" || wanted[k])) load(k);
    });
  }

  /** 게임이 이 지면을 쓰겠다고 알렸다 (보상형: 그때부터 불러 둬요) */
  function want(k) {
    if (!k || wanted[k] || env().sim) return;
    wanted[k] = true;
    if (st.ready && flagOn(k) && KINDS[formatOf(k)]) load(k);
  }


  /** 전면·보상형 광고를 미리 불러온다. 불러왔으면 true. 실패하면 조금 뒤 다시 시도한다.
   * 다시 시도를 기다리는 중이면 건너뛴다 (force: 사용자가 보상형 광고를 직접 눌렀을 때는 바로). */
  function load(k, force) {
    var id = unit(k);
    var kind = KINDS[formatOf(k)];
    if (!id || !kind || !st.ready) return Promise.resolve(false);
    if (env().toss && !tossFull()) return Promise.resolve(false);
    var a = full[id] || (full[id] = {loaded: false, loading: null, fails: 0, timer: 0, stop: null});
    if (a.loaded) return Promise.resolve(true);
    if (a.loading) return a.loading;
    if (a.timer && !force) return Promise.resolve(false);
    clearTimeout(a.timer);
    a.timer = 0;
    a.loading = (env().toss ? tossQueue(a, id) : call(kind.prepare, {adId: id})).then(function () {
      a.loaded = true;
      a.at = Date.now();
      a.fails = 0;
      note("ad_load", k);
      return true;
    }, function (e) {
      a.fails += 1;
      note("ad_fail", k, "", {stage: "load", why: why(e)});
      warn("광고를 불러오지 못했어요 (" + k + ")", e);
      a.timer = setTimeout(function () { a.timer = 0; load(k); }, retryDelay(a.fails));
      return false;
    }).then(function (ok) {
      a.loading = null;
      return ok;
    });
    return a.loading;
  }

  /** 토스 광고 불러오기를 줄 세운다: 앞 광고 불러오기가 끝난 뒤에 시작해요 */
  function tossQueue(a, id) {
    var run = tossChain.then(function () { return tossLoad(a, id); });
    tossChain = run.then(noop, noop);
    return run;
  }

  /** 토스 전면·보상형 광고를 미리 불러온다 (loaded를 받으면 성공). 같은 광고 그룹은 한 번에 하나만 불러요. */
  function tossLoad(a, id) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = 0;
      function done(ok, err) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (ok) return resolve(true);
        if (a.stop) { a.stop(); a.stop = null; }
        reject(err || new Error("광고를 불러오지 못했어요"));
      }
      timer = setTimeout(function () { done(false, new Error("대답이 없어요")); }, LOAD_WAIT);
      try {
        a.stop = stopper(bridge().loadFullScreenAd({
          options: {adGroupId: id},
          onEvent: function (ev) { if (ev && ev.type === "loaded") done(true); },
          onError: function (e) { done(false, e); }
        }));
      } catch (e) {
        done(false, e);
      }
    });
  }

  /** 불러 둔 광고가 있고 아직 쓸 수 있는지 (오래됐으면 버리고 false) */
  function fresh(id) {
    var a = full[id];
    if (!a || !a.loaded) return false;
    if (NcqAdsCore.fresh(Date.now() - a.at)) return true;
    a.loaded = false;
    if (a.stop) { a.stop(); a.stop = null; }
    return false;
  }

  /** 공용 소리 모듈(NcqSound)이 있으면 광고 동안 모든 소리를 멈춰요 (게임 코드는 할 일이 없어요) */
  var displayLease = null;
  function sound(on) {
    if (displayLease) { if (on) displayLease.hide(); else displayLease.show(); }
    try {
      var s = w.NcqSound;
      if (s && typeof s.pause === "function" && typeof s.resume === "function") {
        if (on) s.resume("ad");
        else s.pause("ad");
      }
    } catch (e) { /* 소리 모듈이 없거나 오류가 나도 광고는 그대로 */ }
  }

  /** 불러 둔 전면·보상형 광고를 보여 주고 닫힐 때까지 기다린다. 보상형은 보상을 받았으면 true. */
  function showFull(k) {
    var id = unit(k);
    var fmt = formatOf(k);
    var kind = KINDS[fmt];
    var a = full[id];
    st.busy = true;
    st.shown = false;
    sound(false);
    return new Promise(function (resolve) {
      var stops = [];
      var done = false;
      var earned = false;
      var safety = 0;
      function impression() { // 광고가 화면에 나옴 (노출 신호, 없으면 보상·닫힘 신호로)
        if (st.shown || done) return;
        st.shown = true;
        note("ad_show", k, fmt);
      }
      function failShow(text, e) {
        note("ad_fail", k, fmt, {stage: "show", why: text});
        warn("광고를 보여 주지 못했어요 (" + k + ")", e);
      }
      function finish(result) {
        if (done) return;
        if (kind.reward && result) {
          impression();
          note("ad_reward", k, fmt);
        }
        done = true;
        clearTimeout(safety);
        stops.forEach(function (stop) { stop(); });
        if (a) {
          a.loaded = false;
          if (a.stop) { a.stop(); a.stop = null; } // 보여 준 광고의 불러오기 구독도 끝내요 (토스)
        }
        st.busy = false;
        st.last = Date.now();
        sound(true);
        setTimeout(function () { load(k); }, 1000); // 다음 광고를 미리
        resolve(result);
      }
      safety = setTimeout(function () { finish(NcqAdsCore.success(!!kind.reward, earned, true)); }, SAFETY);
      if (env().toss) { // 토스: 보상은 userEarnedReward를 받았을 때만, 닫히면(dismissed) 끝
        var seen = false;
        var armed = 0;
        var closing = false;
        var closed = function () { // 닫힘: dismissed, 또는 닫힘 신호가 안 오는 기기에서 광고가 뜬 뒤 첫 터치
          if (closing) return;
          closing = true;
          impression();
          if (kind.reward) setTimeout(function () { finish(earned); }, REWARD_GRACE); // 보상 신호가 늦게 와도 받게
          else finish(true);
        };
        var touched = function () { closed(); };
        var quiet = setTimeout(function () { // 띄웠는데 아무 신호가 없으면 실패 (게임이 멈춘 채 남지 않게)
          if (seen) return;
          note("ad_fail", k, fmt, {stage: "show", why: "no_signal"});
          warn("광고가 대답하지 않아요 (" + k + ")");
          finish(false);
        }, SHOW_WAIT);
        stops.push(function () {
          clearTimeout(quiet);
          clearTimeout(armed);
          d.removeEventListener("pointerdown", touched, true);
        });
        try {
          stops.push(stopper(bridge().showFullScreenAd({
            options: {adGroupId: id},
            onEvent: function (ev) {
              var type = ev && ev.type;
              seen = true;
              if (type === "show" || type === "impression") impression();
              if (type === "show" && !armed) { // 광고가 떠 있는 동안 웹뷰는 터치를 받지 않아요
                armed = setTimeout(function () { d.addEventListener("pointerdown", touched, true); }, TOUCH_ARM);
              } else if (type === "userEarnedReward") earned = true;
              else if (type === "dismissed") closed();
              else if (type === "failedToShow") {
                failShow("failed_to_show");
                finish(false);
              }
            },
            onError: function (e) {
              if (!st.shown) failShow(why(e), e);
              else warn("광고를 보여 주지 못했어요 (" + k + ")", e);
              finish(NcqAdsCore.success(!!kind.reward, earned, false));
            }
          })));
        } catch (e) {
          failShow(why(e), e);
          finish(false);
        }
        return;
      }
      stops.push(listen(kind.showed, impression));
      stops.push(listen(kind.dismissed, function () {
        impression();
        if (kind.reward) setTimeout(function () { finish(earned); }, 400); // 보상 신호가 닫힘보다 늦게 와도 받게
        else finish(true);
      }));
      stops.push(listen(kind.failed, function (e) {
        failShow(why(e), e);
        finish(false);
      }));
      if (kind.reward) stops.push(listen(kind.reward, function () { earned = true; }));
      call(kind.show, isMax() ? {adId: id, placement: k} : {adId: id}).then(function () {
        if (kind.reward) { // 보상형은 보상을 받았을 때 대답해요 (전면 광고는 띄우라고 한 뒤 바로 대답해서 노출은 신호로 봐요)
          earned = true;
          impression();
        }
      }, function (e) {
        failShow(why(e), e);
        finish(false);
      });
    });
  }

  // ------------------------------------------------------------ 게임이 부르는 것
  function can(slot) {
    var k = slotKey(slot);
    if (!k) return false;
    if (env().sim) return true;
    if (env().toss) return !st.off && flagOn(k) && !!unit(k) && (formatOf(k) === "banner" ? tossBanners() : tossFull());
    return env().native && !st.off && flagOn(k) && !!unit(k) && !!plugin();
  }

  /** 게임이 부르는 can: 보여 줄 수 있는 보상형 지면이면 미리 불러 두기 시작해요 (버튼을 보일지 물을 때가 곧 쓸 때) */
  function canShow(slot) {
    var ok = can(slot);
    if (ok) want(slotKey(slot));
    return ok;
  }

  /** 곧 쓸 지면의 전면·보상형 광고를 미리 불러 둔다. 불러 뒀으면 true (공유 테스트는 바로 true). */
  function preloadSlot(slot) {
    var k = slotKey(slot);
    if (env().sim) return Promise.resolve(!!k); // 공유 테스트: can처럼 true, 불러올 것은 없어요
    if (!can(k) || !KINDS[formatOf(k)]) return Promise.resolve(false);
    want(k);
    return init().then(function (ok) { return ok ? load(k) : false; }, function () { return false; });
  }

  // 전면 광고 간격: 빌드가 넣은 게임 설정(window.NCQ.NCQ_AD_TIMING의 start·gap, 초)이 있으면 그 값, 없으면 기본 (START_GAP·GAP)
  function timing(field, fallback, low, high) {
    try {
      var t = w.NCQ && w.NCQ.NCQ_AD_TIMING;
      var v = t && t[field];
      if (typeof v === "number" && isFinite(v) && v >= low && v <= high) return v * 1000;
    } catch (e) { /* 기본값으로 */ }
    return fallback;
  }

  function tooSoon() {
    var now = Date.now();
    return NcqAdsCore.too_soon(now - st.started, !!st.last, now - st.last,
      timing("start", START_GAP, 0, 600), timing("gap", GAP, 0, 300));
  }

  function interstitial(slot) {
    var k = slotKey(slot);
    if (!can(k) || st.busy || tooSoon()) {
      if (k) called(k, "interstitial", !can(k) ? "off" : st.busy ? "busy" : "too_soon");
      return Promise.resolve(false);
    }
    if (env().sim) {
      return simulate(k, "interstitial").then(function (r) {
        called(k, "interstitial", r ? "shown" : "closed");
        return r;
      });
    }
    if (!fits(k, "interstitial")) return Promise.resolve(false);
    if (!st.ready || !fresh(unit(k))) { // 기다리게 하지 않아요 (다음을 위해 불러 둬요)
      if (st.ready) load(k);
      else init();
      called(k, "interstitial", "not_ready");
      return Promise.resolve(false);
    }
    return showFull(k).then(function (r) {
      called(k, "interstitial", st.shown ? "shown" : "failed");
      return r;
    });
  }

  function rewarded(slot) {
    var k = slotKey(slot);
    if (!can(k) || st.busy) {
      if (k) called(k, "rewarded", !can(k) ? "off" : "busy");
      return Promise.resolve(false);
    }
    if (env().sim) {
      return simulate(k, "rewarded").then(function (r) {
        called(k, "rewarded", r ? "rewarded" : "closed");
        return r;
      });
    }
    if (!fits(k, "rewarded")) return Promise.resolve(false);
    want(k);
    st.busy = true; // 기다리는 동안 두 번 누르기·다른 광고를 막아요
    var id = unit(k);
    var box = null;
    var timer = 0;
    var canceled = false;
    return new Promise(function (resolve) {
      if (st.ready && fresh(id)) return resolve(true);
      box = waiting(function () { canceled = true; resolve(false); });
      timer = setTimeout(function () { resolve(false); }, WAIT);
      init().then(function (ok) { return ok ? load(k, true) : false; }).then(resolve, function () { resolve(false); });
    }).then(function (ready) {
      clearTimeout(timer);
      if (box) dismissLayer(box);
      if (canceled || !ready || !fresh(id)) {
        st.busy = false;
        if (!canceled) toast(T().noAd);
        called(k, "rewarded", canceled ? "canceled" : "no_ad");
        return false;
      }
      return showFull(k).then(function (r) {
        called(k, "rewarded", r ? "rewarded" : st.shown ? "closed" : "failed");
        return r;
      });
    }).catch(function (e) {
      st.busy = false;
      warn("보상형 광고 오류 (" + k + ")", e);
      return false;
    });
  }

  function banner(slot, options) {
    var k = slotKey(slot);
    var pos = options && String(options.position || "").toLowerCase() === "top" ? "top" : "bottom";
    if (!can(k) || (!env().sim && !fits(k, "banner"))) return Promise.resolve(false);
    st.want = {k: k, pos: pos};
    if (env().sim) {
      simBanner(k, pos);
      return Promise.resolve(true);
    }
    return init().then(function (ok) { return ok ? applyBanner() : false; });
  }

  function hideBanner() {
    st.want = null;
    if (env().sim) {
      simBanner(null);
      return Promise.resolve();
    }
    return st.ready ? applyBanner().then(noop) : Promise.resolve();
  }

  // ------------------------------------------------------------ 토스 배너 (TossAds: initialize를 한 번 기다린 뒤 attachBanner)
  var tossInit = null;

  function tossAdsInit() {
    if (tossInit) return tossInit;
    tossInit = new Promise(function (resolve) {
      var settled = false;
      function done(ok, e) {
        if (settled) return;
        settled = true;
        if (!ok) {
          warn("토스 배너를 준비하지 못했어요", e);
          setTimeout(function () { tossInit = null; }, 30000); // 조금 뒤 다시 해 볼 수 있게
        }
        resolve(ok);
      }
      setTimeout(function () { done(false, new Error("대답이 없어요")); }, 8000);
      try {
        bridge().TossAds.initialize({callbacks: {
          onInitialized: function () { done(true); },
          onInitializationFailed: function (e) { // 이미 준비돼 있으면 그대로 쓴다
            done(/already initialized/i.test(String((e && e.message) || e || "")), e);
          }
        }});
      } catch (e) {
        done(false, e);
      }
    });
    return tossInit;
  }

  function removeTossBanner() {
    var b = st.banner;
    if (!b) return;
    st.banner = null;
    try {
      if (b.slot && typeof b.slot.destroy === "function") b.slot.destroy();
    } catch (e) {
      warn("배너를 지우지 못했어요", e);
    }
    b.box.remove();
    setSpace(0, 0);
  }

  /** 토스 배너: 화면 너비 그대로, 아래(또는 위)에 붙여요. 다 그려지면 가린 높이를 알려요. 숨기면 지워요. */
  function applyTossBanner() {
    var run = bannerChain.then(async function () {
      if (!st.ready) return false;
      var want = st.want;
      var cur = st.banner;
      if (cur && (!want || cur.id !== unit(want.k) || cur.pos !== want.pos)) removeTossBanner();
      if (!want) return false;
      var id = unit(want.k);
      if (!id || !tossBanners()) return false;
      if (st.banner) return true; // 같은 배너가 이미 있어요
      if (!(await tossAdsInit()) || st.want !== want) return false;
      var top = want.pos === "top";
      var box = el("div", "position:fixed;left:0;right:0;z-index:" + Z + ";" + (top ? EDGE_TOP : EDGE_BOTTOM));
      var slotBox = el("div", "width:100%;min-height:" + TOSS_BANNER + "px");
      box.appendChild(slotBox);
      mount(box);
      var b = {k: want.k, id: id, pos: want.pos, box: box, slot: null};
      st.banner = b;
      function gone(text, e) {
        if (st.banner !== b) return;
        if (text) warn(text, e);
        box.style.display = "none";
        setSpace(0, 0);
      }
      b.slot = bridge().TossAds.attachBanner(id, slotBox, {theme: "auto", tone: "blackAndWhite", variant: "expanded",
        callbacks: {
          onAdRendered: function () {
            if (st.banner !== b) return;
            box.style.display = "";
            var h = Math.max(0, Math.round(box.getBoundingClientRect().height || 0));
            setSpace(top ? h : 0, top ? 0 : h);
            note("ad_show", b.k, "banner");
          },
          onNoFill: function () {
            if (st.banner === b) note("ad_fail", b.k, "banner", {stage: "load", why: "no_fill"});
            gone("");
          },
          onAdFailedToRender: function (p) {
            if (st.banner === b) note("ad_fail", b.k, "banner", {stage: "show", why: why(p && p.error)});
            gone("배너 광고를 보여 주지 못했어요", p && p.error);
          }
        }});
      return true;
    }).catch(function (e) {
      warn("배너를 보여 주지 못했어요", e);
      return false;
    });
    bannerChain = run.then(noop, noop);
    return run;
  }

  /** st.want(보이고 싶은 배너)에 맞춘다. 한 번에 하나씩 차례로. 플러그인 명령은 모두 시간 제한을 둔다. */
  function applyBanner() {
    if (env().toss) return applyTossBanner();
    var run = bannerChain.then(async function () {
      if (!st.ready) return false;
      var want = st.want;
      var cur = st.banner;
      if (!want) {
        if (cur && !cur.hidden) {
          cur.hidden = true;
          setSpace(0, 0);
          await timed(call("hideBanner", {}), CALL_WAIT).catch(noop);
        }
        return false;
      }
      var id = unit(want.k);
      if (!id) return false;
      if (cur && cur.id === id && cur.pos === want.pos) {
        if (cur.hidden) {
          cur.hidden = false;
          try {
            await timed(call("resumeBanner", {}), CALL_WAIT);
          } catch (e) {
            st.banner = null;
            throw e;
          }
        }
        return true;
      }
      if (cur) { // 다른 지면·자리: 지우고 새로 (지우기가 끝나기 전에 만들면 옛 배너를 다시 불러와요)
        st.banner = null;
        setSpace(0, 0);
        await timed(call("removeBanner", {}), CALL_WAIT).catch(noop);
        await sleep(400);
      }
      var options = {adId: id, adSize: "ADAPTIVE_BANNER", position: want.pos === "top" ? "TOP_CENTER" : "BOTTOM_CENTER",
                     margin: 0};
      st.banner = {k: want.k, id: id, pos: want.pos, hidden: false};
      try {
        await timed(call("showBanner", options), CALL_WAIT);
      } catch (e) {
        if (!e || !e.timeout) {
          st.banner = null;
          throw e;
        }
        // 대답이 없으면 이미 떠 있던 배너 때문이에요: 지우고 한 번 더
        await timed(call("removeBanner", {}), CALL_WAIT).catch(noop);
        await sleep(600);
        try {
          await timed(call("showBanner", options), CALL_WAIT);
        } catch (e2) {
          st.banner = null;
          throw e2;
        }
      }
      return true;
    }).catch(function (e) {
      warn("배너를 보여 주지 못했어요", e);
      return false;
    });
    bannerChain = run.then(noop, noop);
    return run;
  }

  function watchBanner() {
    listen("bannerAdSizeChanged", function (info) {
      var b = st.banner;
      if (!st.want || !b || b.hidden) return setSpace(0, 0); // 숨긴 뒤에 늦게 끝난 첫 불러오기도 자리를 차지하지 않게
      var h = Math.max(0, Math.round(Number(info && info.height) || 0));
      setSpace(b.pos === "top" ? h : 0, b.pos === "top" ? 0 : h);
    });
    listen("bannerAdLoaded", function () { // 새로 불러올 때마다(배너 새로 고침 포함): 보이는 배너면 노출 하나
      st.bannerFails = 0;
      var b = st.banner;
      if (st.want && b && !b.hidden) note("ad_show", b.k, "banner");
    });
    listen("bannerAdFailedToLoad", function (e) { // 플러그인이 배너를 지웠어요. 조금 뒤 다시
      var b = st.banner;
      if (st.want && b && !b.hidden) note("ad_fail", b.k, "banner", {stage: "load", why: why(e)});
      warn("배너 광고를 불러오지 못했어요", e);
      st.banner = null;
      setSpace(0, 0);
      st.bannerFails += 1;
      clearTimeout(st.bannerTimer);
      st.bannerTimer = setTimeout(function () { if (st.want) applyBanner(); }, retryDelay(st.bannerFails));
    });
  }

  function writeSpace(top, bottom) {
    var root = d.documentElement;
    if (root && root.style) {
      root.style.setProperty("--ncq-banner-top", top + "px");
      root.style.setProperty("--ncq-banner-bottom", bottom + "px");
    }
  }

  function setSpace(top, bottom) {
    if (st.space.top === top && st.space.bottom === bottom) return;
    st.space = {top: top, bottom: bottom};
    writeSpace(top, bottom);
    try {
      w.dispatchEvent(new CustomEvent("ncq-banner", {detail: {top: top, bottom: bottom}}));
    } catch (e) { /* 이벤트를 못 보내도 CSS 변수는 들어가요 */ }
  }

  function bannerSpace() { return {top: st.space.top, bottom: st.space.bottom}; }

  function privacyRequired() { return !!st.privacy; }

  /** 광고 준비(동의 확인·초기화)가 끝날 때까지. 광고를 쓸 수 있으면 true (공유 테스트는 바로 true). */
  function ready() {
    if (env().sim) return Promise.resolve(true);
    if (!env().native && !env().toss) return Promise.resolve(false);
    return init();
  }

  function showPrivacyOptions() {
    if (env().sim) {
      toast(T().privacy);
      return Promise.resolve(false);
    }
    if (!env().native || !plugin()) return Promise.resolve(false);
    return init().then(function () { return call("showPrivacyOptionsForm", {}); }).then(function () {
      return true;
    }, function (e) {
      warn("개인정보 설정을 열지 못했어요", e);
      return false;
    });
  }

  function status() {
    var slots = {};
    var e = env();
    Object.keys(units()).forEach(function (k) {
      var a = full[unit(k)];
      slots[k] = {on: flagOn(k), format: formatOf(k) || null, loaded: !!(a && a.loaded)};
    });
    return {
      version: VERSION, platform: e.platform, mode: e.sim ? "simulate" : e.native ? "admob" : e.toss ? "toss" : "off",
      plugin: e.toss ? !!bridge() : !!plugin(),
      ready: st.ready, off: st.off, test: !!(e.cfg && e.cfg.test), busy: st.busy, privacyRequired: st.privacy,
      banner: st.banner ? {slot: st.banner.k, position: st.banner.pos, hidden: st.banner.hidden} : null,
      space: bannerSpace(), slots: slots,
      gaps: {start: timing("start", START_GAP, 0, 600) / 1000, gap: timing("gap", GAP, 0, 300) / 1000}  // 전면 광고 간격(초)
    };
  }

  // ------------------------------------------------------------ 화면 (공유 테스트의 광고 자리, 불러오는 중, 알림)
  var FONT = "font:15px/1.5 system-ui,-apple-system,'Segoe UI','Apple SD Gothic Neo','Noto Sans KR',sans-serif;";
  var Z = 2147483000;

  function el(tag, css, text) {
    var e = d.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }

  function mount(node) {
    (d.body || d.documentElement).appendChild(node);
    return node;
  }

    // Included inside both standalone web adapters. Mount on demand, after the
  // caller's modal, so the browser puts checkout/ads at the top of its stack.
  function layer() {
    var o = el("dialog", "position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;" +
      "margin:0;border:0;border-radius:0;transform:none;z-index:" + (Z + 10) + ";display:flex;" +
      "align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:rgba(8,10,14,.82);" +
      "color:#fff;overscroll-behavior:contain;" + FONT);
    o.dataset.ncqProvider = "";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup", "click", "wheel",
      "contextmenu", "keydown", "keyup"].forEach(function (type) {
      o.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    return o;
  }

  function presentLayer(o, cancel) {
    o.addEventListener("cancel", function (event) { event.preventDefault(); cancel(); });
    o.addEventListener("close", cancel, {once:true});
    mount(o);
    if (displayLease) { displayLease.onBack = cancel; displayLease.show(); }
    if (w.NcqPresentation && w.NcqPresentation.scoped) {
      o.show();
      o.querySelector("button").focus();
      o.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { e.preventDefault(); cancel(); }
        if (e.key === "Tab") {
          var buttons = o.querySelectorAll("button"), first = buttons[0], last = buttons[buttons.length-1];
          if ((e.shiftKey ? first : last) === d.activeElement) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        }
      });
    }
    else if (typeof o.showModal === "function") o.showModal();
    else o.setAttribute("open", "");
    return o;
  }

  function dismissLayer(o) {
    if (displayLease) displayLease.onBack = null;
    if (o.open && typeof o.close === "function") o.close();
    o.remove();
  }


  function card() {
    return el("div", "width:100%;max-width:320px;box-sizing:border-box;padding:22px 20px;border-radius:14px;" +
      "background:#1d232b;border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 40px rgba(0,0,0,.45);text-align:center;" +
      "word-break:keep-all;overflow-wrap:anywhere");
  }

  function button(text, primary, onClick) {
    var b = el("button", "display:block;width:100%;min-height:46px;margin-top:10px;padding:10px 14px;border-radius:10px;" +
      "cursor:pointer;" + FONT + "font-weight:600;" + (primary ? "border:0;background:#3b7cf6;color:#fff;" :
      "border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;"), text);
    b.type = "button";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      onClick();
    });
    return b;
  }

  function simulate(k, kind) {
    st.busy = true;
    sound(false);
    return new Promise(function (resolve) {
      var o = layer();
      var c = card();
      c.appendChild(el("div", "font-size:12px;letter-spacing:.08em;opacity:.65", "AD · " + k));
      c.appendChild(el("div", "margin-top:6px;font-size:19px;font-weight:700", T()[kind]));
      c.appendChild(el("div", "margin:8px 0 6px;font-size:13px;opacity:.75", T().note));
      var ended = false;
      function cancel() { end(false); }
      function keydown(e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); cancel(); }
      }
      function end(result) {
        if (ended) return;
        ended = true;
        w.removeEventListener("keydown", keydown, true);
        w.removeEventListener("pagehide", cancel);
        w.removeEventListener("popstate", cancel);
        dismissLayer(o);
        resolve(result);
      }
      w.addEventListener("keydown", keydown, true);
      w.addEventListener("pagehide", cancel);
      w.addEventListener("popstate", cancel);
      c.appendChild(button(T().close, true, function () { end(true); }));
      o.appendChild(c);
      presentLayer(o, cancel);
      note("ad_show", k, kind);
    }).then(function (result) {
      if (kind === "rewarded" && result) note("ad_reward", k, kind);
      st.busy = false;
      st.last = Date.now();
      sound(true);
      return result;
    });
  }

  var simBar = null;
  var simShown = ""; // 지금 보이는 광고 자리 배너 (같은 배너를 다시 부르면 노출로 세지 않아요)

  function simBanner(k, pos) {
    if (simBar) {
      simBar.remove();
      simBar = null;
    }
    if (!k) {
      simShown = "";
      setSpace(0, 0);
      return;
    }
    if (simShown !== k + "|" + pos) note("ad_show", k, "banner");
    simShown = k + "|" + pos;
    var h = 50;
    simBar = el("div", "position:fixed;left:0;right:0;" + (pos === "top" ? EDGE_TOP : EDGE_BOTTOM) + "height:" + h +
      "px;z-index:" + Z + ";display:flex;align-items:center;justify-content:center;box-sizing:border-box;" +
      "background:repeating-linear-gradient(135deg,#eef1f4 0 12px,#e2e7ec 12px 24px);color:#4a5561;" +
      "border-" + (pos === "top" ? "bottom" : "top") + ":1px dashed #9aa6b2;" + FONT + "font-size:13px", T().banner + " · " + k);
    mount(simBar);
    setSpace(pos === "top" ? h : 0, pos === "top" ? 0 : h);
  }

  function waiting(onCancel) {
    var o = layer();
    var c = card();
    c.appendChild(el("div", "font-size:16px;font-weight:600", T().loading));
    c.appendChild(button(T().cancel, false, onCancel));
    o.appendChild(c);
    return presentLayer(o, onCancel);
  }

  function toast(text) {
    var gap = st.space.bottom + 24;
    var t = el("div", "position:fixed;left:50%;bottom:" + gap + "px;bottom:calc(" + gap +
      "px + var(--ncq-safe-bottom,env(safe-area-inset-bottom,0px)));transform:translateX(-50%);z-index:" + (Z + 20) +
      ";max-width:90vw;" +
      "max-width:min(90vw,360px);box-sizing:border-box;" +
      "padding:10px 16px;border-radius:999px;background:rgba(20,24,30,.92);color:#fff;text-align:center;" +
      "pointer-events:none;word-break:keep-all;" + FONT + "font-size:14px", text);
    mount(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  // ------------------------------------------------------------ 시작
  writeSpace(0, 0); // var(--ncq-banner-bottom)을 처음부터 쓸 수 있게
  var api = {
    version: VERSION, can: canShow, preload: preloadSlot, rewarded: rewarded, interstitial: interstitial, banner: banner, hideBanner: hideBanner,
    ready: ready, privacyRequired: privacyRequired, showPrivacyOptions: showPrivacyOptions, bannerSpace: bannerSpace,
    status: status
  };
  // 카카오 전용 ADX 도구는 같은 공개 API를 사용한다. 다른 플랫폼의 경로는 그대로 둔다.
  function kakaoAds() {
    return env().platform === "kakaopay" && w.NcqKakaoAds ? w.NcqKakaoAds : null;
  }
  Object.keys(api).forEach(function (name) {
    if (typeof api[name] !== "function") return;
    var original = api[name];
    api[name] = function () {
      var kakao = kakaoAds();
      var method = kakao ? kakao[name] : original;
      if (typeof method !== "function") return Promise.resolve(false); // 카카오 도구에 없는 함수 (preload)
      if (!w.NcqPresentation || (name !== "interstitial" && name !== "rewarded")) return method.apply(kakao, arguments);
      var lease = w.NcqPresentation.reserve();
      if (!lease) return Promise.resolve(false);
      displayLease = lease;
      function release() { lease.release(); if (displayLease === lease) displayLease = null; }
      try { return Promise.resolve(method.apply(kakao, arguments)).then(function (r) { release(); return r; },
        function (err) { release(); throw err; }); }
      catch (err) { release(); throw err; }
    };
  });
  try { Object.freeze(api); } catch (e) { /* 얼리지 못해도 괜찮아요 */ }
  w.NcqAds = api;
  function boot() { // 앱을 열 때 동의를 묻고(안드로이드) 광고를 미리 불러 둬요
    if (env().native || env().toss || kakaoAds()) init();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 0);
})(window, document);
