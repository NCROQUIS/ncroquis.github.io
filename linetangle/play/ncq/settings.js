// Optional settings controller for a game's own UI. No DOM, independent storage or automatic popup.
(function (w) {
  "use strict";
  if (!w || w.NcqSettings) return;
// BEGIN NcqSettingsCore
// Generated from tools/ncq_core/settings.py by tools/ncq_core/generate.py. Do not edit.
const NcqSettingsCore = (function () {
  function can_open(ready, opened) {
      return (ready && !(opened));
  }
  function back(opened, choosing_language) {
      if (!(opened)) {
          return "";
      }
      return (choosing_language ? "languages" : "settings");
  }
  function adjust(current, increase) {
      let value = (current + (increase ? 0.1 : -(0.1)));
      if ((value < 1e-06)) {
          return 0.0;
      }
      if ((value > 0.999999)) {
          return 1.0;
      }
      return value;
  }
  function percent(current) {
      return Math.floor(((Math.max(0.0, Math.min(1.0, current)) * 100.0) + 0.5));
  }
  function Cell(left, top, width, height) { return { left, top, width, height }; }
  function language_cell(index, count) {
      let rows = (Math.floor((count / 2.0)) + 1.0);
      let left = (((index % 2) === 0) ? 0.025 : 0.51);
      return Cell(left, (Math.floor((index / 2.0)) / rows), 0.465, (1.0 / rows));
  }
  return { can_open, back, adjust, percent, language_cell };
})();
// END NcqSettingsCore
  var core = NcqSettingsCore;
  var opened = false, choosing = false;

  function open() {
    if (!core.can_open(!!(w.NcqLang && w.NcqLang.ready), opened)) return false;
    opened = true;
    return true;
  }
  function close() { opened = choosing = false; }
  function back() {
    var target = core.back(opened, choosing);
    if (target === "languages") choosing = false;
    else if (target === "settings") close();
    return !!target;
  }
  function languages() {
    if (!opened) return [];
    choosing = true;
    var list = w.NcqLang.list();
    var count = list.length;
    // The last cell closes the language sheet.
    return list.concat([{back: true}]).map(function (item, index) {
      return Object.assign({}, item, {cell: core.language_cell(index, count)});
    });
  }
  function select(code) {
    if (!choosing || !w.NcqLang.set(code)) return false;
    choosing = false;
    return true;
  }
  function percent(channel) {
    return w.NcqSound ? core.percent(w.NcqSound.volume(channel)) : null;
  }
  function adjust(channel, increase) {
    if (!opened || !w.NcqSound || (channel !== "bgm" && channel !== "sfx") || typeof increase !== "boolean")
      return false;
    w.NcqSound.volume(channel, core.adjust(w.NcqSound.volume(channel), increase));
    return true;
  }
  function toggleVibration() {
    if (!opened || !w.NcqDevice) return false;
    w.NcqDevice.vibration(!w.NcqDevice.vibration());
    return true;
  }
  function state() {
    return {open: opened, choosingLanguage: choosing, language: w.NcqLang && w.NcqLang.lang,
      bgm: percent("bgm"), sfx: percent("sfx"), vibration: w.NcqDevice ? w.NcqDevice.vibration() : null};
  }
  w.NcqSettings = {version: 1, open: open, close: close, back: back, languages: languages,
    select: select, adjust: adjust, toggleVibration: toggleVibration, state: state};
})(typeof window !== "undefined" ? window : null);
