// NcqLocalNotify · 설치형 게임의 1회성 로컬 알림 (ES2017).
(function (w) {
  "use strict";
  if (w.NcqLocalNotify) return;
  var cap = w.Capacitor;
  var platform = cap && cap.getPlatform && cap.getPlatform();
  var plugin = w.NCQ && w.NCQ.NCQ_LOCAL_NOTIFY && (platform === "ios" || platform === "android") &&
    cap.Plugins && cap.Plugins.LocalNotifications;
  var listeners = new Set(), pending = [];
  var operations = Promise.resolve();

  function validId(id) { return Number.isInteger(id) && id > 0 && id <= 2147483647; }
  function result(status) { return {status: status}; }
  function serialize(action) {
    var next = operations.then(action);
    operations = next.catch(function () {});
    return next;
  }
  async function permission(request) {
    if (!plugin) return "unsupported";
    var state = (await plugin.checkPermissions()).display;
    if (request && (state === "prompt" || state === "prompt-with-rationale")) {
      state = (await plugin.requestPermissions()).display;
    }
    return state;
  }
  function schedule(options) {
    if (!plugin) return Promise.resolve(result("unsupported"));
    var o = options || {}, id = o.id, title = o.title, body = o.body;
    var time = o.at instanceof Date ? o.at.getTime() : o.at;
    return serialize(async function () {
      if (!validId(id) || !Number.isFinite(time) || !Number.isFinite(new Date(time).getTime()) ||
          time <= Date.now() || typeof title !== "string" || !title.trim() || typeof body !== "string" || !body.trim()) {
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
    if (!validId(id)) return Promise.resolve(result("invalid"));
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
      if (action.actionId === "dismiss") return;
      var n = action.notification;
      if (!n || !validId(n.id) || !n.extra || n.extra.ncqLocalNotify !== true) return;
      var event = {id: n.id};
      if (!listeners.size) pending.push(event);
      else listeners.forEach(function (fn) { fn(event); });
    })).catch(function (err) { console.warn("NcqLocalNotify listener", err); });
  }
  w.NcqLocalNotify = {supported: function () { return !!plugin; }, permission: function () { return permission(false); },
    requestPermission: function () { return serialize(function () { return permission(true); }); },
    schedule: schedule, cancel: cancel, onOpen: onOpen};
})(window);
