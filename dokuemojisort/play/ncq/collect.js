/* NcqCollect: presentation-only resource collection. ES2017, no wallet/storage/network APIs.
 * NcqCollect.create().play({id, amount, from, to, image?, spin?, value?, targetIcon?, size?, accent?, onHit?, onComplete?})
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
  function coin_frames() {
      return 12;
  }
  function spin_period(c) {
      return (440.0 + (c.rotation * 4.0));
  }
  function coin_frame(c, time) {
      return (Math.floor(((Math.max(0.0, (time - c.birth)) * coin_frames()) / spin_period(c))) % coin_frames());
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
  function coin_png() {
      return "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";
  }
  return { accept, clamp, mix, smooth, plan, coin_frames, spin_period, coin_frame, impact_at, source_glow, impact_glow, pulse_scale, piece, bezier, tangent, sample, coin_png };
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
function flightFrames(c, spin) {
  const coin = [], trail = [];
  const times = new Set([0, c.birth, c.birth + c.release, c.birth + c.reveal,
    c.birth + c.appear, c.pull, c.launch, c.hit]);
  for (let time = 0; time < c.hit; time += 12) times.add(time);
  for (const time of [...times].sort((a, b) => a - b)) {
    const f = core.sample(c, time), offset = time / c.hit;
    coin.push({ offset, opacity: f.opacity,
      transform: `translate3d(${f.x}px,${f.y}px,0) translate(-50%,-50%) rotate(${spin ? 0 : f.rotation}deg) scale(${f.scale * f.stretch},${f.scale})` });
    trail.push({ offset, opacity: f.tail,
      transform: `translate3d(${f.x - 42}px,${f.y - 4}px,0) rotate(${f.angle}deg) scaleX(${f.trail_scale})` });
  }
  return { coin, trail };
}

// Shift the entire strip under a one-frame clip. Only the transform changes during playback.
const spinKeys = Array.from({length: core.coin_frames() + 1}, (_, i) => ({
  transform: `translateX(${-100 * (i % core.coin_frames()) / core.coin_frames()}%)`,
  easing: "steps(1, end)"
}));
function roll(piece, c, rate, doc) {
  const strip = doc.createElement("span");
  strip.className = "ncq-collect-strip";
  strip.style.width = core.coin_frames() * 100 + "%";
  piece.style.overflow = "hidden";
  piece.style.background = "none";
  piece.append(strip);
  const period = core.spin_period(c);
  return strip.animate(spinKeys, {
    delay: c.birth / rate, duration: period / rate,
    iterations: (c.hit - c.birth) / period, fill: "both"
  });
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
.ncq-collect-strip {
  display: block;
  height: 100%;
  background: var(--ncq-collect-image) left top / 100% 100% no-repeat;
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
      const custom = typeof p.image === "string" && p.image;
      const spin = !custom && (p.spin === undefined ? options.spin : p.spin) !== false;
      const image = custom || (spin ? "data:image/png;base64," + core.coin_png() : DEFAULT_IMAGE);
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
        if (spin) {
          badgeIcon.style.backgroundSize = core.coin_frames() * 100 + "% 100%";
          badgeIcon.style.backgroundPosition = "left top";
        }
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
        if (spin) current.animations.push(roll(piece, c, rate, d));
        const frames = flightFrames(c, spin);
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
