(() => {
  const config = document.currentScript.dataset.rules;
  window.LTBalance = {};
  window.LTReady = (async () => {
    let timeout;
    try {
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 1400);
      const result = await fetch(config, { cache: "no-store", signal: controller.signal });
      if (!result.ok) return;
      const data = await result.json();
      if ((data == null ? void 0 : data.schema) !== 1) return;
      for (const key of ["achieve", "daily", "league", "altPercent"]) {
        const n = data[key], rate = key === "altPercent";
        if (Number.isInteger(n) && n >= (rate ? 0 : 4) && n <= (rate ? 100 : 30)) window.LTBalance[key] = n;
      }
    } catch {
    } finally {
      clearTimeout(timeout);
    }
  })();
  const milestones = { start: 0, first_touch: 1, quarter: 2, half: 3, three_quarters: 4, clear: 5 };
  const states = new Set("start first_touch quarter half three_quarters clear abandon fail recover defeat zoom hint goal_claim chain_three chain_gift chain_frame leave_prompt retry quit lobby suspend resume pause profile goals result selected unpause leave_cancel restore_failed expired_save".split(" "));
  const appStates = /* @__PURE__ */ new Set(["daily_select", "daily_locked"]);
  const menus = new Set("loading loading_failed languages language_selected language_closed saved".split(" "));
  window.LTProgress = (stage, event, address, score, variant, mode = "campaign") => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    if (mode === "app") {
      if (appStates.has(event)) (_b = (_a = window.NcqMetrics) == null ? void 0 : _a.flow) == null ? void 0 : _b.call(_a, event, { mode: "app" });
      return;
    }
    if (!["campaign", "daily"].includes(mode) || !states.has(event) && event !== "ready") return;
    (_c = window.LineTangleAttribution) == null ? void 0 : _c.stage(mode === "campaign" ? stage : 0);
    if (mode === "campaign" && stage === 15 && event === "clear") (_d = window.NcqReview) == null ? void 0 : _d.achieve("stage_15");
    if (mode === "campaign" && event === "result" && stage >= 15 && !((_f = (_e = window.NcqFeedback) == null ? void 0 : _e.isOpen) == null ? void 0 : _f.call(_e)))
      (_g = window.NcqReview) == null ? void 0 : _g.maybeAsk({ screen: "result" });
    const NcqMetrics = window.NcqMetrics;
    if (!NcqMetrics) return;
    const name = mode === "daily" ? "daily" : "stage-" + stage, layout = variant ? "alt" : "control";
    if (event === "ready") {
      NcqMetrics.step("001_loading_done");
      if (mode === "campaign") (_h = NcqMetrics.experiment) == null ? void 0 : _h.call(NcqMetrics, "campaign", layout);
      (_i = NcqMetrics.flow) == null ? void 0 : _i.call(NcqMetrics, "loading_done", { mode: "app" });
      return;
    }
    if (mode === "campaign" && ["start", "clear", "defeat"].includes(event) && (!Number.isInteger(stage) || stage < 1)) return;
    if (event === "start") {
      const map = String(address || "").toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 40);
      NcqMetrics.levelStart(name, mode === "daily" ? { map, rules: "v1" } : { map, layout, rules: "v1" });
    } else if (event === "clear") NcqMetrics.levelEnd(name, true, { score });
    else if (event === "defeat") NcqMetrics.levelEnd(name, false);
    if (mode === "campaign" && Number.isInteger(stage) && stage > 0 && stage <= 20 && Object.hasOwn(milestones, event)) {
      const id = String(2 + 6 * (stage - 1) + milestones[event]).padStart(3, "0");
      NcqMetrics.step(id + "_s" + stage + "_" + event);
    }
    if (mode === "daily" && ["start", "first_touch", "half", "clear", "result", "fail", "recover", "resume"].includes(event))
      NcqMetrics.step("daily_first_" + event);
    (_j = NcqMetrics.flow) == null ? void 0 : _j.call(NcqMetrics, event, { mode });
  };
  window.LTAnalytics = { ui(event) {
    var _a, _b, _c, _d;
    if (!menus.has(event)) return;
    (_b = (_a = window.NcqMetrics) == null ? void 0 : _a.flow) == null ? void 0 : _b.call(_a, event, { mode: "app" });
    if (event === "languages") (_c = window.NcqMetrics) == null ? void 0 : _c.step("languages_first_open");
    if (event === "language_selected") (_d = window.NcqMetrics) == null ? void 0 : _d.step("language_first_selected");
  } };
  window.LTAnalytics.ui("loading");
})();
