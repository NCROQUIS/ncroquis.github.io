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
  window.LTProgress = (stage, event, address, score, variant) => {
    var _a, _b, _c, _d, _e, _f;
    if (stage === 15 && event === "clear") (_a = window.NcqReview) == null ? void 0 : _a.achieve("stage_15");
    if (event === "result" && stage >= 15 && !((_c = (_b = window.NcqFeedback) == null ? void 0 : _b.isOpen) == null ? void 0 : _c.call(_b)))
      (_d = window.NcqReview) == null ? void 0 : _d.maybeAsk({ screen: "result" });
    const NcqMetrics = window.NcqMetrics;
    if (!NcqMetrics) return;
    const name = "stage-" + stage, layout = variant ? "alt" : "control";
    if (event === "ready") {
      NcqMetrics.step("001_loading_done");
      (_e = NcqMetrics.experiment) == null ? void 0 : _e.call(NcqMetrics, "campaign", layout);
      return;
    }
    if (event === "start") {
      const map = address.toLowerCase().replace(/[^a-z0-9-]/g, "-");
      NcqMetrics.levelStart(name, { map, layout, rules: "v1" });
    } else if (event === "clear") NcqMetrics.levelEnd(name, true, { score });
    else if (event === "defeat") NcqMetrics.levelEnd(name, false);
    if (stage > 0 && stage <= 20 && Object.hasOwn(milestones, event)) {
      const id = String(2 + 6 * (stage - 1) + milestones[event]).padStart(3, "0");
      NcqMetrics.step(id + "_s" + stage + "_" + event);
    }
    (_f = NcqMetrics.flow) == null ? void 0 : _f.call(NcqMetrics, event, { mode: "campaign" });
  };
})();
