var _a, _b;
const lang = window.NcqLang;
lang.init({ id: "linetangle", texts: window.LTWords });
const codes = lang.list().map((x) => x.code);
const tr = (k) => lang.has(k) ? lang.t(k) : k;
function canvasText(key) {
  const text = tr(key);
  if (lang.lang === "ko") return text;
  const latin = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/Ł/g, "L").replace(/ł/g, "l").replace(/Đ/g, "D").replace(/đ/g, "d").replace(/ß/g, "ss").replace(/¡/g, "");
  return /^[\x20-\x7E]+$/.test(latin) ? latin : window.LTWords.en[key] || key;
}
const menu = document.querySelector("#languages");
const refresh = () => {
  document.title = tr("라인 탱글");
  document.querySelector("#game").setAttribute("aria-label", document.title);
  const banner = document.querySelector(".test-banner");
  if (banner) banner.textContent = lang.lang === "en" ? "AD · Test banner" : "AD · 테스트 배너";
  document.querySelector("#load b").textContent = tr("라인 탱글");
  document.querySelector("#load small").textContent = tr("퍼즐을 준비하고 있어요");
};
lang.onChange(refresh);
refresh();
NcqViewport.configure({ pageScroll: false });
NcqPopup.watch(document);
NcqPopup.sound("pop");
NcqReview.init({ id: "linetangle", achievements: ["stage_15"] });
NcqSave.init({ id: "linetangle", data: { prefs: {} } });
let prefs = NcqSave.get("prefs") || {};
NcqSave.onChange((data) => {
  prefs = data.prefs || {};
});
let gameView = 0, pending = false, voice = null, lastTrack = false, brush, buffer, gain, muted = false;
const doubleMs = (_a = NcqDevice.presetDuration) == null ? void 0 : _a.call(NcqDevice, "doubleTick");
const hitMs = doubleMs || 60;
const tickEffect = ((_b = NcqDevice.presetDuration) == null ? void 0 : _b.call(NcqDevice, "heavyClick")) ? "heavyClick" : doubleMs ? "micro" : "light";
const hitEffect = tickEffect === "heavyClick" ? "heavyClick" : doubleMs ? "doubleTick" : hitMs;
const pulseGapMs = 45, hitGapMs = 90, hitTailMs = 500;
let lastTick = -Infinity, hitUntil = -Infinity, pendingHit = 0;
function cancelMarbles() {
  clearTimeout(pendingHit);
  pendingHit = 0;
  if (performance.now() < hitUntil) NcqDevice.vibrate(0);
  hitUntil = lastTick = -Infinity;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelMarbles();
});
function marbleTick() {
  if (!pendingHit && performance.now() >= hitUntil && NcqDevice.vibrate(tickEffect))
    lastTick = performance.now();
}
function scheduleHit(delay, play) {
  pendingHit = setTimeout(() => {
    pendingHit = 0;
    if (gameView === 1 && !menu.open && !document.hidden) play();
  }, delay);
}
function marbleHit() {
  const now = performance.now();
  if (pendingHit || now < hitUntil) return;
  const remaining = lastTick + pulseGapMs - now;
  if (remaining > 0) {
    scheduleHit(Math.ceil(remaining), marbleHit);
  } else if (NcqDevice.vibrate(hitEffect)) {
    if (hitEffect === "heavyClick") {
      scheduleHit(hitGapMs, () => {
        if (NcqDevice.vibrate(hitTailMs)) hitUntil = performance.now() + hitTailMs;
      });
    } else hitUntil = now + hitMs;
  }
}
const audio = (name) => "audio/" + name + (name === "ResultFanfare" ? ".mp3" : ".wav");
const effects = "AwardCount AwardStar1 AwardStar2 AwardStar3 BrushAttack GoldenGlass ResultFanfare Sound_GameFail Sound_GetCoin Sound_Hit Sound_Resurrection StageChime WetPop1 WetPop2 WetPop3 WetPop4 sound_clickbutton ComboNice ComboGood ComboWow ComboGreat ComboSuper ComboAwesome ComboAmazing ComboFantastic ComboIncredible ComboUnbelievable".split(" ");
NcqSound.load(effects.map(audio));
fetch(audio("BrushGlide")).then((r) => r.arrayBuffer()).then((b) => NcqSound.context().decodeAudioData(b)).then((b) => buffer = b).catch(() => {
});
function glide(v, pitch) {
  if (!v || muted) {
    if (brush) {
      brush.stop();
      brush.disconnect();
      gain.disconnect();
      brush = null;
    }
    return 1;
  }
  if (!buffer) return 0;
  const ctx = NcqSound.context();
  if (!brush) {
    brush = ctx.createBufferSource();
    brush.buffer = buffer;
    brush.loop = true;
    gain = ctx.createGain();
    gain.gain.value = 0;
    brush.connect(gain);
    gain.connect(NcqSound.output("sfx"));
    brush.start();
  }
  brush.playbackRate.value = pitch;
  gain.gain.setTargetAtTime(v, ctx.currentTime, 8e-3);
  return 1;
}
function languages() {
  var _a2;
  if (!NcqSettings.open()) return;
  (_a2 = window.LTAnalytics) == null ? void 0 : _a2.ui("languages");
  const list = menu.querySelector("div");
  list.replaceChildren();
  for (const item of NcqSettings.languages()) {
    const button = document.createElement("button");
    button.textContent = item.back ? "×" : item.name;
    if (item.current) button.className = "active";
    button.onclick = () => {
      var _a3;
      if (item.code) {
        NcqSettings.select(item.code);
        (_a3 = window.LTAnalytics) == null ? void 0 : _a3.ui("language_selected");
      }
      menu.close();
    };
    list.append(button);
  }
  NcqPopup.open(menu);
}
menu.addEventListener("close", () => {
  var _a2;
  NcqSettings.close();
  (_a2 = window.LTAnalytics) == null ? void 0 : _a2.ui("language_closed");
  document.getElementById("game").focus();
});
window.ncqBack = () => {
  var _a2, _b2;
  if (NcqPopup.back()) return true;
  if ((_b2 = (_a2 = window.NcqFeedback) == null ? void 0 : _a2.isOpen) == null ? void 0 : _b2.call(_a2)) return true;
  if (gameView === 0) return false;
  pending = true;
  return true;
};
window.LTCommon = {
  read(k) {
    return Object.hasOwn(prefs, k) ? prefs[k] : null;
  },
  write(k, v, d) {
    const raw = d ? "-" : "+" + v;
    if (prefs[k] === raw) return 1;
    return NcqSave.update((s) => {
      s.prefs[k] = raw;
    }) ? 1 : 0;
  },
  language() {
    return lang.lang === "ko" ? 0 : codes.indexOf(lang.lang) + 1;
  },
  label(k) {
    if (k === "@name") return lang.lang === "ko" ? "한국어" : lang.lang === "en" ? "English" : lang.lang.toUpperCase();
    if (lang.has(k)) return canvasText(k);
    const wins = k.match(/^(\d+)연승(!?)$/);
    if (wins) return wins[1] + " " + canvasText("연승") + wins[2];
    const days = k.match(/^출석 (\d+)일$/);
    if (days) return canvasText("출석") + " " + days[1];
    return k;
  },
  call(op, v, t) {
    var _a2, _b2, _c;
    if (op.startsWith("fx/")) {
      const name = op.slice(3);
      const combo = name.startsWith("Combo");
      if (combo) (_a2 = voice == null ? void 0 : voice.stop) == null ? void 0 : _a2.call(voice);
      const h = NcqSound.sfx(audio(name), { volume: v, gap: 0 });
      if (combo) voice = h;
      return 1;
    }
    switch (op) {
      case "view":
        if (gameView === 1 && v !== 1) cancelMarbles();
        gameView = v;
        return menu.open ? 1 : 0;
      case "back": {
        const take = pending;
        pending = false;
        return take ? 1 : 0;
      }
      case "languages":
        languages();
        return 1;
      case "saved":
        NcqToast.show(tr("진행 상황을 저장했어요"), 1.4);
        (_b2 = window.LTAnalytics) == null ? void 0 : _b2.ui("saved");
        return 1;
      case "settings":
        muted = !(v & 1);
        NcqSound.enabled("sfx", !muted);
        NcqSound.enabled("bgm", !!(v & 2));
        if (!(v & 4)) cancelMarbles();
        NcqDevice.vibration(!!(v & 4));
        return 1;
      case "english":
        return lang.lang === "en" ? 1 : 0;
      case "marble":
        marbleTick();
        return 1;
      case "hit":
        marbleHit();
        return 1;
      case "win":
        cancelMarbles();
        NcqDevice.vibrate("success");
        return 1;
      case "stopVoice":
        (_c = voice == null ? void 0 : voice.stop) == null ? void 0 : _c.call(voice);
        voice = null;
        return 1;
      case "glide":
        return glide(v, t);
      case "music":
        if (lastTrack !== !!v) {
          lastTrack = !!v;
          NcqSound.bgm(v ? "audio/SpringTheme.mp3" : null, { volume: 0.255 });
        }
        return 1;
    }
    return 0;
  }
};
