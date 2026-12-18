/* NcqCollect: presentation-only resource collection. ES2017, no wallet/storage/network APIs.
 * NcqCollect.create().play({id, amount, from, to, image?, value?, targetIcon?, size?, accent?, onHit?, onComplete?})
 * Load via <script src> or side-effect import. Currency is granted BEFORE calling this module.
 */
(function (root) {
  "use strict";
  if (!root || root.NcqCollect) return;
// BEGIN NcqCollectCore
// Generated from tools/ncq_core/collect.py by tools/ncq_core/generate.py. Do not edit.
const NcqCollectCore = (function () {
  function Plan(count, size, rate, radius, margin, left, top, right, bottom, gather, interval, first, last, end, flash, impact, pulse) { return { count, size, rate, radius, margin, left, top, right, bottom, gather, interval, first, last, end, flash, impact, pulse }; }
  function Piece(x, y, sx, sy, ex, ey, ax, ay, cx, cy, dx, dy, rotation, birth, reveal, release, appear, pull, launch, hit) { return { x, y, sx, sy, ex, ey, ax, ay, cx, cy, dx, dy, rotation, birth, reveal, release, appear, pull, launch, hit }; }
  function Frame(x, y, scale, stretch, opacity, rotation, tail, angle, trail_scale) { return { x, y, scale, stretch, opacity, rotation, tail, angle, trail_scale }; }
  function Glow(opacity, scale) { return { opacity, scale }; }
  function accept(history, receipt, amount) {
      if (((receipt.length < 1) || (receipt.length > 512) || history.includes(receipt))) {
          return false;
      }
      if (!(((amount > 0) && (amount <= 9007199254740991.0) && (amount === Math.floor(amount))))) {
          return false;
      }
      history.push(receipt);
      if ((history.length > 256)) {
          history.shift();
      }
      return true;
  }
  function clamp(value, low, high) {
      return Math.max(low, Math.min(high, value));
  }
  function mix(a, b, t) {
      return (a + ((b - a) * t));
  }
  function smooth(t) {
      return ((t * t) * (3 - (2 * t)));
  }
  function plan(amount, size, rate, width, left, top, right, bottom) {
      let count = 8;
      while (((count < 20) && (Math.pow((amount + 1), 2) > Math.pow(2, count)))) {
          count = (count + 1);
      }
      let speed = clamp(rate, 0.25, 2);
      let diameter = clamp(size, 12, 80);
      let margin = Math.max(22.0, ((diameter / 2) + 4));
      let radius = Math.min((46 + (count * 1.7)), (width * 0.22));
      let gather = (((((count - 1) * 14) + 12) + 305) + 90);
      let interval = (72 * Math.max(1.0, speed));
      let first = ((gather + 400) + 68);
      let last = (first + ((count - 1) * interval));
      return Plan(count, diameter, speed, radius, margin, left, top, right, bottom, gather, interval, first, last, (last + 240), ((count * 14) + 140), 180, 210);
  }
  function impact_at(p, i) {
      return ((i === 0) || (i === Math.floor((p.count / 2.0))) || (i === (p.count - 1)));
  }
  function source_glow(t) {
      if ((t < 0.15)) {
          return Glow(mix(0, 0.8, (t / 0.15)), mix(0.5, 1, (t / 0.15)));
      }
      if ((t < 0.65)) {
          return Glow(mix(0.8, 0.5, ((t - 0.15) / 0.5)), mix(1, 0.9, ((t - 0.15) / 0.5)));
      }
      return Glow(mix(0.5, 0, ((t - 0.65) / 0.35)), mix(0.9, 0.7, ((t - 0.65) / 0.35)));
  }
  function impact_glow(t) {
      if ((t < 0.25)) {
          return Glow(mix(0.95, 0.7, (t / 0.25)), mix(0.35, 1.25, (t / 0.25)));
      }
      return Glow(mix(0.7, 0, ((t - 0.25) / 0.75)), mix(1.25, 1.8, ((t - 0.25) / 0.75)));
  }
  function pulse_scale(t) {
      if ((t < 0.22)) {
          return mix(1, 1.09, (t / 0.22));
      }
      if ((t < 0.6)) {
          return mix(1.09, 0.985, ((t - 0.22) / 0.38));
      }
      return mix(0.985, 1, ((t - 0.6) / 0.4));
  }
  function piece(p, i, x, y, ex, ey, rx, ry, rb, ra, rr, rc) {
      let angle = ((i * 2.399963) + (rx * 0.8));
      let radius = (Math.sqrt(ry) * p.radius);
      let sx = clamp((x + (Math.cos(angle) * radius)), (p.left + p.margin), (p.right - p.margin));
      let sy = clamp((y + (Math.sin(angle) * radius)), (p.top + p.margin), (p.bottom - p.margin));
      let length = Math.sqrt((Math.pow((ex - sx), 2) + Math.pow((ey - sy), 2)));
      let distance = ((length > 0) ? length : 1.0);
      let ux = ((ex - sx) / distance);
      let uy = ((ey - sy) / distance);
      let ax = (sx - (ux * 5));
      let ay = (sy - (uy * 5));
      let bend = ((rc * 28) - 14);
      let cx = ((ax + ((ux * distance) * 0.16)) - (uy * bend));
      let cy = ((ay + ((uy * distance) * 0.16)) + (ux * bend));
      let dx = ((ex - ((ux * distance) * 0.2)) - ((uy * bend) * 0.6));
      let dy = ((ey - ((uy * distance) * 0.2)) + ((ux * bend) * 0.6));
      let birth = ((i * 14) + (rb * 12));
      let appear = (260 + (ra * 45));
      let reveal = Math.min(72.0, (appear * 0.26));
      let hit = (p.first + (i * p.interval));
      let launch = (hit - Math.min(400.0, (300 + (length * 0.15))));
      return Piece(x, y, sx, sy, ex, ey, ax, ay, cx, cy, dx, dy, ((rr * 36) - 18), birth, reveal, (reveal * 0.78), appear, (launch - 68), launch, hit);
  }
  function bezier(a, b, c, d, t) {
      let u = (1 - t);
      return ((((Math.pow(u, 3) * a) + ((((3 * u) * u) * t) * b)) + ((((3 * u) * t) * t) * c)) + (Math.pow(t, 3) * d));
  }
  function tangent(a, b, c, d, t) {
      let u = (1 - t);
      return (((((3 * u) * u) * (b - a)) + (((6 * u) * t) * (c - b))) + (((3 * t) * t) * (d - c)));
  }
  function sample(c, time) {
      if ((time <= (c.birth + c.appear))) {
          let elapsed = Math.max(0.0, (time - c.birth));
          let visible = clamp((elapsed / c.reveal), 0, 1);
          let progress = clamp(((elapsed - c.release) / (c.appear - c.release)), 0, 1);
          let spread = (1 - Math.pow((1 - progress), 3));
          let px = bezier(c.x, c.x, mix(c.x, c.sx, 0.7), c.sx, spread);
          let py = bezier(c.y, (c.y - 30), (c.sy - 12), c.sy, spread);
          let size = (0.22 + (0.78 * (1 - Math.pow((1 - (elapsed / c.appear)), 2))));
          return Frame(px, py, size, 1, smooth(visible), mix((-(0.5) * c.rotation), c.rotation, spread), 0, 0, 0.25);
      }
      if ((time < c.pull)) {
          let hover = (((time - c.birth) - c.appear) / ((c.pull - c.birth) - c.appear));
          return Frame(c.sx, (c.sy - (Math.sin((hover * Math.PI)) * 2)), 1, 1, 1, c.rotation, 0, 0, 0.25);
      }
      if ((time < c.launch)) {
          let back = smooth(((time - c.pull) / (c.launch - c.pull)));
          return Frame(mix(c.sx, c.ax, back), mix(c.sy, c.ay, back), (1 - (0.045 * back)), 1, 1, c.rotation, 0, 0, 0.25);
      }
      let t = clamp(((time - c.launch) / (c.hit - c.launch)), 0, 1);
      let s = Math.pow(t, 2.65);
      let x = bezier(c.ax, c.cx, c.dx, c.ex, s);
      let y = bezier(c.ay, c.cy, c.dy, c.ey, s);
      let vx = tangent(c.ax, c.cx, c.dx, c.ex, s);
      let vy = tangent(c.ay, c.cy, c.dy, c.ey, s);
      let tail = ((t >= 1) ? 0.0 : (clamp(((t - 0.28) / 0.6), 0, 1) * 0.55));
      let fade = (1 - smooth(clamp(((t - 0.92) / 0.08), 0, 1)));
      return Frame(x, y, mix(0.955, 0.72, s), (1 + (tail * 0.22)), fade, (c.rotation + (s * 28)), tail, ((Math.atan2(vy, vx) * 180) / Math.PI), (0.25 + (tail * 1.8)));
  }
  return { accept, clamp, mix, smooth, plan, impact_at, source_glow, impact_glow, pulse_scale, piece, bezier, tangent, sample };
})();
// END NcqCollectCore
const core = NcqCollectCore;

function glowFrames(sample) {
  return Array.from({length: 21}, (_, i) => {
    const f = sample(i / 20);
    return { opacity: f.opacity, transform: `translate(-50%,-50%) scale(${f.scale})` };
  });
}

// Web Animations interpolates these samples on the compositor.
function flightFrames(c) {
  const coin = [], trail = [];
  const times = new Set([0, c.birth, c.birth + c.release, c.birth + c.reveal,
    c.birth + c.appear, c.pull, c.launch, c.hit]);
  for (let time = 0; time < c.hit; time += 12) times.add(time);
  for (const time of [...times].sort((a, b) => a - b)) {
    const f = core.sample(c, time), offset = time / c.hit;
    coin.push({ offset, opacity: f.opacity,
      transform: `translate3d(${f.x}px,${f.y}px,0) translate(-50%,-50%) rotate(${f.rotation}deg) scale(${f.scale * f.stretch},${f.scale})` });
    trail.push({ offset, opacity: f.tail,
      transform: `translate3d(${f.x - 42}px,${f.y - 4}px,0) rotate(${f.angle}deg) scaleX(${f.trail_scale})` });
  }
  return { coin, trail };
}

const STYLE_ID = "ncq-collect-style";
const CSS = `.ncq-collect-layer {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: visible;
  background: transparent;
  color: #fff9d9;
  pointer-events: none;
}
.ncq-collect-layer::backdrop { background: transparent; pointer-events: none; }
.ncq-collect-surface { position: absolute; top: 0; left: 0; transform-origin: 0 0; }
.ncq-collect-piece,
.ncq-collect-wallet i {
  display: block;
  width: var(--ncq-collect-size, 28px);
  height: var(--ncq-collect-size, 28px);
  background: var(--ncq-collect-image) center / contain no-repeat;
}
.ncq-collect-piece {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  filter: drop-shadow(0 2px 2px #0004) drop-shadow(0 0 3px var(--ncq-collect-accent));
  will-change: transform, opacity;
}
.ncq-collect-trail {
  position: absolute;
  left: 0;
  top: 0;
  width: 42px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(90deg, transparent, var(--ncq-collect-accent) 65%, #fff9e5);
  transform-origin: right center;
  opacity: 0;
  filter: blur(1px);
  will-change: transform, opacity;
}
.ncq-collect-impact {
  position: absolute;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: radial-gradient(circle, #fffbe5 4%, var(--ncq-collect-accent) 28%, transparent 72%);
  opacity: 0;
  pointer-events: none;
}
.ncq-collect-impact::after { content: ""; position: absolute; inset: 2px; border: 1px solid var(--ncq-collect-accent); border-radius: 50%; }
.ncq-collect-source {
  position: absolute;
  width: 26px;
  height: 12px;
  border-radius: 50%;
  background: radial-gradient(ellipse, #fff4bf 3%, var(--ncq-collect-accent) 36%, transparent 72%);
  opacity: 0;
  pointer-events: none;
}
.ncq-collect-wallet {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: var(--ncq-collect-size, 28px);
  padding: 3px 9px;
  border: 1px solid var(--ncq-collect-accent);
  border-radius: 999px;
  background: #18251ff2;
  box-shadow: 0 0 12px #0003;
  transform: translate(-20px, -50%);
  white-space: nowrap;
}
.ncq-collect-wallet i { width: 19px; height: 19px; }
.ncq-collect-wallet strong { font: inherit; font-weight: 700; font-size: 14px; }
`;
const DEFAULT_IMAGE = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2040%2040%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x2%3D%22.8%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23fff3a1%22/%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23ffcd46%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23db920f%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2220%22%20r%3D%2218%22%20fill%3D%22url%28%23g%29%22%20stroke%3D%22%23a96a08%22%20stroke-width%3D%222%22/%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2220%22%20r%3D%2213%22%20fill%3D%22none%22%20stroke%3D%22%23fff0a0%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M20%2011v18m5-15c-7-5-14%204-5%206s3%2010-5%205%22%20fill%3D%22none%22%20stroke%3D%22%23aa6c0b%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E";

function create(options) {
  options = options || {};
  const w = options.window || root, d = options.document || w.document;
  const random = options.random || Math.random;
  const setTimer = options.setTimer || function (fn, ms) { return w.setTimeout(fn, ms); };
  const clearTimer = options.clearTimer || function (id) { w.clearTimeout(id); };
  const seen = [];
  let active = null, disposed = false, listening = false;
  function element(value) {
    if (typeof value === "string") {
      try { return d.querySelector(value); } catch (e) { return null; }
    }
    return value && typeof value.getBoundingClientRect === "function" ? value : null;
  }
  function point(value) {
    const node = element(value);
    if (node) {
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
    }
    return value && Number.isFinite(value.x) && Number.isFinite(value.y) ? { x: value.x, y: value.y } : null;
  }
  function call(callback) { if (typeof callback === "function") try { callback(); } catch (e) { /* visual callbacks are isolated */ } }
  function stop() {
    if (!active) return;
    const current = active;
    active = null;
    current.timers.forEach(function (id) { clearTimer(id); });
    current.animations.forEach(function (animation) { try { animation.cancel(); } catch (e) { /* detached target */ } });
    current.layer.remove();
  }
  function hidden() { if (d.hidden) stop(); }
  function listen() {
    if (listening) return;
    listening = true;
    w.addEventListener("resize", stop);
    w.addEventListener("pagehide", stop);
    d.addEventListener("visibilitychange", hidden);
    d.addEventListener("pause", stop);
  }
  function play(input) {
    const p = input || {}, id = p.id;
    if (disposed || !d || !d.body || typeof id !== "string" || typeof p.amount !== "number") return false;
    let current;
    try {
      const target = element(p.to);
      const icon = target && target.querySelector && target.querySelector(p.targetIcon || "[data-ncq-collect-icon]");
      const destination = point(icon) || point(p.to);
      if (!destination || !core.accept(seen, id, p.amount)) return false;
      stop();
      if (d.hidden || (w.NcqMotion && w.NcqMotion.reduced())) return false;
      const width = w.innerWidth, height = w.innerHeight;
      const layout = p.layout || options.layout;
      const frame = layout && element(layout.frame);
      const rect = frame && frame.getBoundingClientRect();
      const fitted = rect && rect.width > 0 && rect.height > 0 && Number.isFinite(layout.referenceWidth) && layout.referenceWidth > 0;
      const gameScale = fitted ? rect.width / layout.referenceWidth : 1;
      const safe = w.NcqSafe ? w.NcqSafe.space() : { top: 0, right: 0, bottom: 0, left: 0 };
      const left = Math.max(safe.left, fitted ? rect.left : 0), top = Math.max(safe.top, fitted ? rect.top : 0);
      const right = Math.min(width - safe.right, fitted ? rect.right : width);
      const bottom = Math.min(height - safe.bottom, fitted ? rect.bottom : height);
      const start = point(p.from) || { x: width / 2, y: height / 2 };
      const layer = d.createElement("div");
      layer.className = "ncq-collect-layer";
      layer.setAttribute("aria-hidden", "true");
      const image = typeof p.image === "string" && p.image ? p.image : DEFAULT_IMAGE;
      layer.style.setProperty("--ncq-collect-image", "url(" + JSON.stringify(image) + ")");
      layer.style.setProperty("--ncq-collect-accent", /^#[\da-f]{3,4}$|^#[\da-f]{6}([\da-f]{2})?$/i.test(p.accent || "") ? p.accent : "#ffd36b");
      if (!d.getElementById(STYLE_ID)) {
        const style = d.createElement("style");
        style.id = STYLE_ID;
        style.textContent = CSS;
        (d.head || d.body).append(style);
      }
      const gameRoot = w.NcqPresentation && w.NcqPresentation.scoped && d.querySelector("[data-ncq-game-root]");
      const topLayer = !gameRoot && typeof layer.showPopover === "function";
      if (topLayer) layer.setAttribute("popover", "manual");
      const dialogs = d.querySelectorAll("dialog[open]");
      const parent = gameRoot || (topLayer ? d.body : dialogs[dialogs.length - 1] || d.body);
      parent.append(layer);
      current = active = { layer: layer, animations: [], timers: new Set() };
      listen();
      const schedule = function (ms, callback) {
        const timer = setTimer(function () {
          current.timers.delete(timer);
          if (active !== current) return;
          try { callback(); } catch (e) { stop(); }
        }, ms / rate);
        current.timers.add(timer);
      };
      if (topLayer) layer.showPopover();
      // Viewport CSS pixels; compensate for a transformed dialog in old WebViews.
      const bounds = layer.getBoundingClientRect();
      const scaleX = layer.offsetWidth / bounds.width || 1, scaleY = layer.offsetHeight / bounds.height || 1;
      let surface = layer;
      if (fitted) {
        // All artwork and paths share design units. Cancel any scale inherited from the fallback dialog.
        surface = d.createElement("div");
        surface.className = "ncq-collect-surface";
        surface.style.transform = `scale(${gameScale * scaleX},${gameScale * scaleY})`;
        layer.append(surface);
      }
      const unitX = fitted ? 1 / gameScale : scaleX, unitY = fitted ? 1 / gameScale : scaleY;
      const local = function (v) { return { x: (v.x - bounds.left) * unitX, y: (v.y - bounds.top) * unitY }; };
      const end = local(destination), from = local(start);
      const min = local({x: left, y: top}), max = local({x: right, y: bottom});
      const plan = core.plan(p.amount, Number(p.size) || 28, Number(options.playbackRate) || 1,
        (fitted ? rect.width : width) * unitX, min.x, min.y, max.x, max.y);
      const {count, rate} = plan;
      layer.style.setProperty("--ncq-collect-size", plan.size + "px");
      const hit = d.elementFromPoint(destination.x, destination.y);
      const blocker = hit && hit.getBoundingClientRect();
      const covered = hit && hit !== target && !(target && target.contains(hit)) && blocker
        && destination.x >= blocker.left && destination.x <= blocker.right
        && destination.y >= blocker.top && destination.y <= blocker.bottom;
      const visibleTarget = target && !covered;
      if (!visibleTarget && p.value !== undefined) {
        const badge = d.createElement("span");
        badge.className = "ncq-collect-wallet";
        badge.style.left = end.x + "px"; badge.style.top = end.y + "px";
        const badgeIcon = d.createElement("i"), countLabel = d.createElement("strong");
        countLabel.textContent = String(p.value);
        badge.append(badgeIcon, countLabel); surface.append(badge);
      }
      let firstPull = Infinity;
      const onArrival = function () {
        if (active === current && !d.hidden && w.NcqDevice && typeof w.NcqDevice.vibrate === "function") {
          w.NcqDevice.vibrate("light");
        }
      };
      const source = d.createElement("i");
      source.className = "ncq-collect-source";
      source.style.left = from.x + "px"; source.style.top = from.y + "px";
      surface.append(source);
      current.animations.push(source.animate(glowFrames(core.source_glow),
        { duration: plan.flash / rate, easing: "ease-out" }));
      for (let i = 0; i < count; i++) {
        const piece = d.createElement("i"), trail = d.createElement("i");
        piece.className = "ncq-collect-piece"; trail.className = "ncq-collect-trail";
        surface.append(trail, piece);
        const c = core.piece(plan, i, from.x, from.y, end.x, end.y, random(), random(), random(), random(), random(), random());
        const frames = flightFrames(c);
        const timing = { duration: c.hit / rate, easing: "linear", fill: "both" };
        const animation = piece.animate(frames.coin, timing);
        animation.onfinish = onArrival;
        current.animations.push(animation, trail.animate(frames.trail, timing));
        firstPull = Math.min(firstPull, c.pull);
      }
      current.timing = { pullAt: firstPull, hitAt: plan.first, endAt: plan.end };
      const impact = d.createElement("i");
      impact.className = "ncq-collect-impact";
      impact.style.left = end.x + "px"; impact.style.top = end.y + "px"; surface.append(impact);
      for (let i = 0; i < count; i++) {
        if (!core.impact_at(plan, i)) continue;
        schedule(plan.first + i * plan.interval, function () {
          current.animations.push(impact.animate(glowFrames(core.impact_glow),
            { duration: plan.impact / rate, easing: "ease-out" }));
          if (visibleTarget && target.isConnected && !d.hidden) current.animations.push(target.animate([
            { scale: "1", filter: "brightness(1)" },
            { scale: String(core.pulse_scale(.22)), filter: "brightness(1.55)", offset: .22 },
            { scale: String(core.pulse_scale(.6)), filter: "brightness(1.05)", offset: .6 },
            { scale: "1", filter: "brightness(1)" }
          ], { duration: plan.pulse / rate, easing: "ease-out" }));
        });
      }
      schedule(plan.first, function () { call(p.onHit); });
      schedule(plan.end, function () { stop(); call(p.onComplete); });
      return true;
    } catch (e) {
      // Missing animation APIs must never interrupt the caller's reward handling.
      if (active === current) stop();
      return false;
    }
  }
  return { play: play, stop: stop, point: point,
    get timing() {
      const t = active && active.timing;
      return t ? { pullAt: t.pullAt, hitAt: t.hitAt, endAt: t.endAt } : null;
    },
    dispose: function () {
      stop(); disposed = true;
      if (!listening) return;
      w.removeEventListener("resize", stop); w.removeEventListener("pagehide", stop);
      d.removeEventListener("visibilitychange", hidden); d.removeEventListener("pause", stop);
      listening = false;
    }
  };
}
let shared;
root.NcqCollect = { create: create,
  play: function (options) { if (!shared) shared = create(); return shared.play(options); },
  stop: function () { if (shared) shared.stop(); }
};
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
