// NcqLocalNotify · 설치형 게임의 1회성 로컬 알림 (ES2017).
(function (w) {
  "use strict";
  if (w.NcqLocalNotify) return;
// BEGIN NcqLocalNotifyCore
// Generated from tools/ncq_core/local_notify.py by tools/ncq_core/generate.py. Do not edit.
const NcqLocalNotifyCore = (function () {
  function valid_id(number) {
      return ((number >= 1) && (number <= 2147483647) && (Math.floor(number) === number));
  }
  function valid(number, at_ms, now_ms, title, body) {
      return (valid_id(number) && (at_ms > now_ms) && (at_ms <= 8640000000000000) && (title.length > 0) && (body.length > 0));
  }
  function should_request(requested, prompt, pending) {
      return (requested && prompt && !(pending));
  }
  function opened(number, ours, dismissed, duplicate) {
      return (ours && !(dismissed) && !(duplicate) && valid_id(number));
  }
  return { valid_id, valid, should_request, opened };
})();
// END NcqLocalNotifyCore
  var core = NcqLocalNotifyCore;
  var cap = w.Capacitor;
  var platform = cap && cap.getPlatform && cap.getPlatform();
  var plugin = w.NCQ && w.NCQ.NCQ_LOCAL_NOTIFY && (platform === "ios" || platform === "android") &&
    cap.Plugins && cap.Plugins.LocalNotifications;
  var listeners = new Set(), pending = [];
  var operations = Promise.resolve();

  function result(status) { return {status: status}; }
  function serialize(action) {
    var next = operations.then(action);
    operations = next.catch(function () {});
    return next;
  }
  async function permission(request) {
    if (!plugin) return "unsupported";
    var state = (await plugin.checkPermissions()).display;
    if (core.should_request(request, state === "prompt" || state === "prompt-with-rationale", false)) {
      state = (await plugin.requestPermissions()).display;
    }
    return state;
  }
  function schedule(options) {
    if (!plugin) return Promise.resolve(result("unsupported"));
    var o = options || {}, id = o.id, title = o.title, body = o.body;
    var time = o.at instanceof Date ? o.at.getTime() : o.at;
    return serialize(async function () {
      if (typeof id !== "number" || !Number.isFinite(time) || typeof title !== "string" || typeof body !== "string" ||
          !core.valid(id, time, Date.now(), title.trim(), body.trim())) {
        return result("invalid");
      }
      var state = await permission(false);
      if (state !== "granted") return result(state);
      await plugin.schedule({notifications: [{id: id, title: title, body: body, schedule: {at: new Date(time)},
        isExactNotification: false, extra: {ncqLocalNotify: true}}]});
      return result("scheduled");
    });
  }
  function cancel(id) {
    if (!plugin) return Promise.resolve(result("unsupported"));
    if (typeof id !== "number" || !core.valid_id(id)) return Promise.resolve(result("invalid"));
    return serialize(async function () {
      await plugin.cancel({notifications: [{id: id}]});
      return result("cancelled");
    });
  }
  function onOpen(fn) {
    if (typeof fn !== "function") throw new TypeError("onOpen expects a function");
    listeners.add(fn);
    pending.splice(0).forEach(fn);
    return function () { listeners.delete(fn); };
  }
  if (plugin) {
    Promise.resolve(plugin.addListener("localNotificationActionPerformed", function (action) {
      var n = action.notification;
      if (!n || typeof n.id !== "number" ||
          !core.opened(n.id, !!n.extra && n.extra.ncqLocalNotify === true, action.actionId === "dismiss", false)) return;
      var event = {id: n.id};
      if (!listeners.size) pending.push(event);
      else listeners.forEach(function (fn) { fn(event); });
    })).catch(function (err) { console.warn("NcqLocalNotify listener", err); });
  }
  w.NcqLocalNotify = {supported: function () { return !!plugin; }, permission: function () { return permission(false); },
    requestPermission: function () { return serialize(function () { return permission(true); }); },
    schedule: schedule, cancel: cancel, onOpen: onOpen};
})(window);
