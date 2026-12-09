/* NcqAuth — 플랫폼 증명 교환과 Firebase 로그인. ES2017. */
(function (w) {
  "use strict";
  if (!w || w.NcqAuth) return;
  var cfg = (w.NCQ || {}).NCQ_AUTH;
  var enabled = !!(cfg && cfg.url && cfg.game && cfg.firebase && /^(test|prod)$/.test(cfg.environment));
  var base = enabled ? String(cfg.url).replace(/\/$/, "") : "";
  var prefix = enabled ? "ncq:invite:" + cfg.game + ":" + cfg.environment + ":" : "";
  var firebase, auth, starting, busy, identityProvider;
  var profileCache, profileAt = 0, profilePending, profileEpoch = 0, profileListeners = [];
  var accountUser = null, accountValue = null;
  var aliasAttempt, avatarAttempt;
  var gameCenterListener;
  var platformWork = null, connectionListeners = [];

  function error(code, status, message) {
    var e = new Error(message || code); e.code = code; e.status = status || 0; return e;
  }
  // Retry only Firebase transport failures, never a one-use platform-code exchange.
  function firebaseNetwork(work, guard) {
    var delays = [500, 1500], attempt = 0;
    function run() {
      return Promise.resolve().then(function () {
        guard();
        return work();
      }).catch(function (e) {
        if (!e || e.code !== "auth/network-request-failed" || attempt >= delays.length) throw e;
        return new Promise(function (resolve) { w.setTimeout(resolve, delays[attempt++]); }).then(run);
      });
    }
    return run();
  }
  function legacyCredential() {
    try { return JSON.parse(w.localStorage.getItem(prefix + "credential")); }
    catch (e) { return null; }
  }
  function init() {
    if (!enabled) return Promise.reject(error("disabled"));
    if (!starting) {
      starting = Promise.resolve().then(function () {
        firebase = typeof ncqFirebaseSdk !== "undefined" ? ncqFirebaseSdk : w.NcqFirebaseAuth;
        if (!firebase) throw error("auth_unavailable", 503, "Firebase 로그인 도구를 불러오지 못했어요.");
        var app = firebase.initializeApp(cfg.firebase, "ncq:" + cfg.environment + ":" + cfg.game);
        auth = firebase.initializeAuth(app, {persistence: [firebase.indexedDBLocalPersistence, firebase.browserLocalPersistence]});
        if (cfg.emulator) {
          if (cfg.environment !== "test" || !/^demo-/.test(cfg.firebase.projectId) ||
              !/^http:\/\/(?:127\.0\.0\.1|localhost):[0-9]{1,5}$/.test(cfg.emulator)) throw error("invalid_emulator");
          firebase.connectAuthEmulator(auth, cfg.emulator, {disableWarnings: true});
        }
        return auth.authStateReady();
      });
    }
    return starting;
  }
  function http(path, method, data, token, timeoutMs) {
    var headers = {}, options = {method: method || "GET", headers: headers, credentials: "omit", cache: "no-store"};
    if (token) {
      headers.Authorization = "Bearer " + token;
      headers["X-Ncq-Game"] = cfg.game;
      headers["X-Ncq-Environment"] = cfg.environment;
    }
    if (data !== undefined) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(data);
    }
    var controller = w.AbortController ? new w.AbortController() : null;
    if (controller) options.signal = controller.signal;
    var timeout;
    var fetchRequest = Promise.resolve().then(function () { return w.fetch(base + path, options); }).then(function (r) {
      return r.json().then(function (out) {
        if (!r.ok) {
          var e = error(out.code || "server_error", r.status, out.message);
          if (["AUTH_CODE_INVALID", "INVALID_PARAMS", "UPSTREAM_ERROR", "SERVER_ERROR"].indexOf(out.neptune_code) >= 0) {
            e.neptuneCode = out.neptune_code;
          }
          e.retryAfter = Math.min(3600, parseInt(r.headers.get("Retry-After") || "0", 10) || 0) * 1000;
          throw e;
        }
        return out;
      });
    });
    var deadline = new Promise(function (_, reject) {
      timeout = w.setTimeout(function () { if (controller) controller.abort(); reject(error("network_timeout")); }, timeoutMs || 15000);
    });
    return Promise.race([fetchRequest, deadline]).then(function (out) { w.clearTimeout(timeout); return out; }, function (e) {
      w.clearTimeout(timeout); throw e;
    });
  }
  function tossProof() {
    var user = (w.NcqToss || {}).User;
    if (!user || !user.createAnonymousKeyAuthCode) return Promise.reject(error("identity_unavailable", 403));
    var timer;
    // 지원하지 않는 네이티브 호출은 동기 오류·거절·미응답 어느 모양으로도 올 수 있어요.
    // 이 단계만 인증 불가로 바꾸고, 서버 교환·Firebase 오류는 그대로 호출자에게 돌려줘요.
    var proof = Promise.resolve().then(function () {
      return user.createAnonymousKeyAuthCode();
    }).then(function (out) {
      var code = typeof out === "string" ? out : out && out.code;
      if (typeof code !== "string" || !code.trim()) throw error("identity_unavailable", 403);
      return {provider: "toss", token: code};
    });
    var deadline = new Promise(function (_, reject) {
      timer = w.setTimeout(function () { reject(error("identity_unavailable", 403)); }, 5000);
    });
    return Promise.race([proof, deadline]).then(function (value) {
      w.clearTimeout(timer); return value;
    }, function () {
      w.clearTimeout(timer); throw error("identity_unavailable", 403);
    });
  }
  function exchange(proof, credential, token, refresh) {
    var owner = auth.currentUser ? auth.currentUser.uid : null;
    var request = {game: cfg.game, environment: cfg.environment, platform: cfg.platform || "web"};
    if (credential) request.credential = credential;
    if (proof) request.proof = proof;
    return http(refresh ? "/auth/v1/session/refresh" : "/auth/v1/session", "POST", request, token,
      proof && /^neptune_kakaopay_/.test(proof.provider) ? (proof.withdrawal ? 90000 : 35000) : proof && proof.provider === "play_games" ? 7500 : 0).then(function (out) {
      if (out.neptune) neptuneSession = out.neptune;
      return firebaseNetwork(function () { return firebase.signInWithCustomToken(auth, out.customToken); }, function () {
        if ((auth.currentUser ? auth.currentUser.uid : null) !== owner) throw error("identity_changed", 409);
      });
    }).then(function () {
      try { w.localStorage.removeItem(prefix + "credential"); } catch (e) { /* Firebase has saved the login */ }
      return auth.currentUser;
    });
  }
  function playGamesProof(timeoutMs) {
    var native = (((w.Capacitor || {}).Plugins || {}).NcqPlayGames);
    if (!cfg.playGamesClientId || !native || !native.getServerAuthCode) return Promise.resolve(null);
    var timer;
    var wait = new Promise(function (resolve) { timer = w.setTimeout(function () { resolve(null); }, timeoutMs || 3000); });
    var code = Promise.resolve().then(function () {
      return native.getServerAuthCode({clientId: cfg.playGamesClientId});
    }).then(function (out) {
      return out && typeof out.code === "string" && out.code ? {provider: "play_games", token: out.code} : null;
    }, function () { return null; });
    return Promise.race([code, wait]).then(function (proof) { w.clearTimeout(timer); return proof; });
  }
  function nativeDeadline(work, milliseconds) {
    var timer;
    return Promise.race([Promise.resolve().then(work), new Promise(function (_, reject) {
      timer = w.setTimeout(function () { reject(error("platform_auth_timeout")); }, milliseconds);
    })]).then(function (value) { w.clearTimeout(timer); return value; }, function (e) { w.clearTimeout(timer); throw e; });
  }
  function platformPlugin() {
    var plugins = (w.Capacitor || {}).Plugins || {};
    return !enabled ? null : cfg.platform === "googleplay" && cfg.playGamesClientId ? plugins.NcqPlayGames
      : cfg.platform === "appstore" ? plugins.NcqGameCenter : null;
  }
  function gameCenterProof() {
    var plugin = platformPlugin();
    if (!plugin || !plugin.getServerAuthProof) return Promise.resolve(null);
    return nativeDeadline(function () { return plugin.getServerAuthProof(); }, 10000).then(function (proof) {
      if (!proof || !proof.signature || !proof.playerId || !proof.bundleId || !proof.publicKeyUrl || !proof.salt || !proof.timestamp) return null;
      return {provider: "game_center", token: JSON.stringify(proof)};
    }, function () { return null; });
  }
  function platformProof() {
    return (cfg.platform === "googleplay" ? playGamesProof(12000) : gameCenterProof()).then(function (proof) {
      if (!proof) throw error("platform_auth_unavailable", 403);
      return proof;
    });
  }
  function firstLogin(restorePlayGames) {
    function start() {
      if (cfg.platform === "kakaopay") return Promise.reject(error("identity_required", 401));
      if (cfg.platform === "googleplay" && restorePlayGames !== false) {
        return playGamesProof().then(function (proof) {
          if (!proof) return exchange();
          return exchange(proof).catch(function (e) {
            if (e && (e.code === "auth/network-request-failed" || e.code === "identity_changed")) throw e;
            return exchange();
          });
        });
      }
      if (cfg.platform === "appstore") {
        return gameCenterProof().then(function (proof) {
          if (!proof) return exchange();
          // A lost response must not silently create a different account.
          return exchange(proof);
        });
      }
      if (cfg.platform === "toss") {
        return tossProof().then(function (proof) { return exchange(proof); }).catch(function (e) {
          if (e.code !== "identity_unavailable" && e.code !== "invalid_proof") throw e;
          return exchange();
        });
      }
      return exchange();
    }
    var credential = legacyCredential();
    return credential ? exchange(null, credential).catch(function (e) {
      if (e.code !== "invalid_credential") throw e;
      return start();
    }) : start();
  }
  function track(work) {
    busy = work;
    function done() { if (busy === work) busy = null; }
    work.then(done, done);
    return work;
  }
  function tokenSession(user, force, expectedPlayer, platformRefreshed, userRefreshed) {
    if (expectedPlayer && user.uid !== expectedPlayer) throw error("identity_changed", 409, "사용자가 바뀌었어요.");
    return firebaseNetwork(function () { return user.getIdTokenResult(!!force); }, function () {
      if (!auth.currentUser || auth.currentUser.uid !== user.uid) throw error("identity_changed", 409);
    }).then(function (result) {
      if (auth.currentUser !== user) {
        // A signed refresh replaces Firebase's User object while preserving its UID.
        if (!userRefreshed && auth.currentUser && auth.currentUser.uid === user.uid) {
          return tokenSession(auth.currentUser, force, expectedPlayer || user.uid, platformRefreshed, true);
        }
        throw error("identity_changed", 409, "사용자가 바뀌었어요.");
      }
      var scope = result.claims.ncq;
      if (!scope || scope.game !== cfg.game || scope.environment !== cfg.environment) {
        accountUser = null; accountValue = null;
        throw error("wrong_scope", 403, "이 게임과 환경에서 다시 사용자 확인을 해 주세요.");
      }
      if (scope.platform !== (cfg.platform || "web")) {
        accountUser = null; accountValue = null;
        if (!platformRefreshed && scope.platform === "web" && ["googleplay", "appstore"].indexOf(cfg.platform) >= 0) {
          var player = user.uid;
          var renewal = busy || track(exchange(null, null, result.token));
          return renewal.then(function (refreshed) {
            return tokenSession(refreshed, false, expectedPlayer || player, true);
          });
        }
        throw error("wrong_scope", 403, "이 게임과 환경에서 다시 사용자 확인을 해 주세요.");
      }
      if (profileCache && (profileCache.player !== user.uid || profileCache.identity !== scope.identity)) {
        profileCache = null; profileAt = 0; profilePending = null; aliasAttempt = null; profileEpoch++;
      }
      accountUser = user;
      accountValue = {player: user.uid, identity: scope.identity, platform: scope.platform};
      return {token: result.token, player: user.uid, identity: scope.identity, role: result.claims.role,
        photoUrl: scope.photoUrl || null, nickname: scope.nickname || null, profileVersion: scope.profileVersion || 0};
    });
  }
  function session(force, expectedPlayer) {
    return init().then(function () {
      return busy || auth.currentUser || track(firstLogin());
    }).then(function (user) {
      return tokenSession(user, force, expectedPlayer).catch(function (e) {
        // 네트워크 장애는 기존 사용자와 미지급 보상을 유지해요.
        if (cfg.platform !== "googleplay" || !/^auth\/(user-token-expired|invalid-user-token|user-disabled|user-not-found)$/.test(e.code)
            || (auth.currentUser && auth.currentUser !== user)) throw e;
        var restart = busy || track(Promise.resolve().then(function () {
          if (auth.currentUser === user) return auth.signOut();
        }).then(function () { return auth.currentUser || firstLogin(false); }));
        return restart.then(function (guest) { return tokenSession(guest, false, expectedPlayer); });
      });
    });
  }
  function summary(result) { return {player: result.player, identity: result.identity}; }
  function ready() { return session().then(summary); }
  function account() {
    return !busy && auth && auth.currentUser === accountUser && accountValue && accountUser.uid === accountValue.player
      ? Object.assign({}, accountValue) : null;
  }
  function currentPlayer(player) {
    if (!auth.currentUser || auth.currentUser.uid !== player) throw error("identity_changed", 409);
  }
  function publishProfile(value) {
    currentPlayer(value.player);
    if (value.platformProfileEnabled !== false && aliasAttempt && aliasAttempt.player === value.player && aliasAttempt.photoUrl) {
      value = Object.assign({}, value, {photoUrl: aliasAttempt.photoUrl});
    }
    var changed = !profileCache || profileCache.player !== value.player ||
      profileCache.profileVersion !== value.profileVersion || profileCache.nickname !== value.nickname ||
      profileCache.photoUrl !== value.photoUrl || profileCache.avatarUrl !== value.avatarUrl ||
      profileCache.avatarManaged !== value.avatarManaged;
    if (profileCache && profileCache.player === value.player && profileCache.profileVersion > value.profileVersion) return profileCache;
    profileCache = Object.assign({}, value);
    profileAt = Date.now();
    if (changed) profileListeners.slice().forEach(function (fn) { try { fn(Object.assign({}, value)); } catch (e) {} });
    return Object.assign({}, profileCache);
  }
  function refreshPlatformAvatar(value, session) {
    if (!value.avatarRefreshRequired || cfg.platform !== "googleplay" || !cfg.playGamesClientId) return;
    var plugin = ((w.Capacitor || {}).Plugins || {}).NcqPlayGames;
    if (!plugin || !plugin.getServerAuthCode || avatarAttempt && avatarAttempt.player === value.player &&
        Date.now() < avatarAttempt.retryAt) return;
    var attempt = {player: value.player, retryAt: Date.now() + 300000}, epoch = profileEpoch, timer;
    avatarAttempt = attempt;
    var native = Promise.resolve().then(function () { return plugin.getServerAuthCode({clientId: cfg.playGamesClientId}); });
    var timeout = new Promise(function (resolve) { timer = w.setTimeout(resolve, 8000); });
    Promise.race([native, timeout]).then(function (out) {
      w.clearTimeout(timer);
      currentPlayer(value.player);
      if (!out || typeof out.code !== "string" || !out.code || epoch !== profileEpoch) return;
      return http("/auth/v1/platform/profile", "POST", {proof: {provider: "play_games", token: out.code}}, session.token, 10000);
    }).then(function (updated) {
      if (!updated || epoch !== profileEpoch || avatarAttempt !== attempt) return;
      currentPlayer(value.player);
      if (updated.player === value.player) {
        updated.profileManaged = true;
        publishProfile(updated);
      }
    }).catch(function () { w.clearTimeout(timer); }); // Optional photo refresh never blocks login or the first screen.
  }
  function fillPlatformProfile(value, session) {
    if (value.player !== session.player || value.platformProfileEnabled === false) return value;
    refreshPlatformAvatar(value, session);
    var plugins = (w.Capacitor || {}).Plugins || {};
    var plugin = cfg.platform === "googleplay" && cfg.playGamesClientId ? plugins.NcqPlayGames
      : cfg.platform === "appstore" ? plugins.NcqGameCenter : null;
    if (!plugin || !plugin.getNickname) return value;
    if (cfg.platform === "appstore" && !gameCenterListener && plugin.addListener) {
      // The system sign-in sheet may finish after the lobby is already visible.
      gameCenterListener = Promise.resolve(plugin.addListener("nicknameAvailable", function () {
        var owner = account();
        if (!owner || !aliasAttempt || owner.player !== aliasAttempt.player) return;
        if (!aliasAttempt.pending) aliasAttempt.retryAt = 0;
        profile({forceRefresh: true}).catch(function () {});
      })).catch(function () { gameCenterListener = null; });
    }
    if (aliasAttempt && aliasAttempt.player === value.player) {
      if (aliasAttempt.pending) return aliasAttempt.pending;
      if (Date.now() < aliasAttempt.retryAt) return value;
    }
    var attempt = {player: value.player, retryAt: Date.now() + 15000};
    aliasAttempt = attempt;
    var timer;
    var timeout = new Promise(function (resolve) { timer = w.setTimeout(resolve, 2500); });
    var native = Promise.resolve().then(function () { return plugin.getNickname(); });
    attempt.pending = Promise.race([native, timeout]).then(function (out) {
      currentPlayer(value.player);
      if (aliasAttempt !== attempt) return value;
      var photo = out && out.photoUrl;
      if (typeof photo === "string" && photo.length <= 65536 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) {
        attempt.photoUrl = photo;
        attempt.retryAt = Date.now() + 300000;
      }
      var nickname = out && typeof out.nickname === "string" && Array.from(out.nickname.trim()).slice(0, 20).join("");
      if (value.nickname || !nickname || value.profileManaged === false) return value;
      return http("/auth/v1/profile", "POST", {nickname: nickname, platformDefault: true}, session.token, 3000);
    }).catch(function () { return value; }).then(function (profile) {
      w.clearTimeout(timer);
      attempt.pending = null;
      return profile;
    });
    return attempt.pending;
  }
  function profile(options) {
    options = options || {};
    return session().then(function (result) {
      if (profileCache && profileCache.player === result.player && !options.forceRefresh && Date.now() - profileAt < 3000) {
        return Object.assign({}, profileCache);
      }
      if (profilePending && profilePending.player === result.player && !options.forceRefresh) return profilePending.work;
      var epoch = profileEpoch;
      var pending = {player: result.player};
      var work = http("/auth/v1/profile", "GET", undefined, result.token).catch(function (e) {
        if (e.status !== 404) throw e;
        // Older servers remain readable while the shared API is rolled out.
        return {player: result.player, identity: result.identity, photoUrl: result.photoUrl,
          nickname: result.nickname, nicknameOverride: null, defaultNickname: result.nickname,
          profileVersion: 0, profileInitialized: false, profileManaged: false};
      }).then(function (value) {
        return fillPlatformProfile(value, result);
      }).then(function (value) {
        currentPlayer(result.player);
        if (value.player !== result.player) throw error("identity_changed", 409);
        if (epoch !== profileEpoch) {
          if (profileCache && profileCache.player === result.player) return Object.assign({}, profileCache);
          throw error("profile_changed", 409);
        }
        if (value.profileManaged !== false) value.profileManaged = true;
        return publishProfile(value);
      });
      pending.work = work.then(function (value) {
        if (profilePending === pending) profilePending = null;
        return value;
      }, function (e) { if (profilePending === pending) profilePending = null; throw e; });
      profilePending = pending;
      return pending.work;
    });
  }
  function updateProfile(changes, options) {
    options = options || {};
    if (!changes || Object.keys(changes).length !== 1 || typeof changes.nickname !== "string" ||
        Array.from(changes.nickname.trim()).length > 20) return Promise.reject(error("invalid_nickname", 400));
    return session(false, options.expectedPlayer).then(function (result) {
      var epoch = ++profileEpoch;
      profilePending = null;
      var input = {nickname: changes.nickname};
      if (options.ifUnset !== undefined) input.ifUnset = options.ifUnset;
      if (options.expectedVersion !== undefined) input.expectedVersion = options.expectedVersion;
      return http("/auth/v1/profile", "POST", input, result.token).then(function (value) {
        currentPlayer(result.player);
        if (value.player !== result.player) throw error("identity_changed", 409);
        if (epoch !== profileEpoch) throw error("profile_changed", 409);
        value.profileManaged = true;
        return publishProfile(value);
      });
    });
  }
  function onProfileChange(fn) {
    if (typeof fn !== "function") throw new TypeError("NcqAuth.onChange requires a function");
    profileListeners.push(fn);
    return function () { profileListeners = profileListeners.filter(function (item) { return item !== fn; }); };
  }
  function displayName(value, guestLabel) {
    var name = value && value.nickname;
    if (typeof name === "string" && name) return name.normalize("NFC");
    if (typeof guestLabel === "string") return guestLabel;
    return value && value.guestCode ? "Guest #" + value.guestCode : "Guest";
  }
  function getToken(options) {
    options = options || {};
    return session(options.forceRefresh, options.expectedPlayer).then(function (result) {
      var profileChanged = profileCache && profileCache.player === result.player && profileCache.profileManaged &&
        profileCache.profileVersion > result.profileVersion;
      if (!profileChanged && (options.role !== "authenticated" || result.role === "authenticated")) return result.token;
      // Upgrade an existing signed session in place. Never create another player for a missing claim.
      var renewal = busy || track(exchange(null, null, result.token, true));
      return renewal.then(function (user) { return tokenSession(user, true, result.player); }).then(function (fresh) {
        if (options.role === "authenticated" && fresh.role !== "authenticated") throw error("auth_unavailable", 503);
        return fresh.token;
      });
    });
  }
  function signIn(proof) {
    return init().then(function () {
      if (busy || platformWork) throw error("busy", 409);
      var getProof = proof ? Promise.resolve(proof) : cfg.platform === "toss" ? tossProof()
        : identityProvider ? Promise.resolve().then(identityProvider) : Promise.reject(error("identity_unavailable", 403));
      var user = auth.currentUser;
      return track(getProof.then(function (verified) {
        var token = user ? user.getIdToken() : Promise.resolve("");
        return token.then(function (idToken) { return exchange(verified, user ? null : legacyCredential(), idToken); });
      }));
    }).then(ready);
  }
  function request(path, method, data, expectedPlayer) {
    return session(false, expectedPlayer).then(function (s) {
      return http(path, method, data, s.token).catch(function (e) {
        if (e.status !== 401 || e.code !== "unauthorized") throw e;
        return session(true, s.player).then(function (fresh) { return http(path, method, data, fresh.token); });
      });
    });
  }
  function platformStatus(options) {
    options = options || {};
    var plugin = platformPlugin();
    if (!plugin || !plugin.connect || !plugin.getStatus ||
        !(cfg.platform === "googleplay" ? plugin.getServerAuthCode : plugin.getServerAuthProof)) {
      return Promise.resolve({available: false, connected: false});
    }
    return session(false, options.expectedPlayer).then(function (s) {
      return http("/auth/v1/platform", "GET", undefined, s.token).then(function (status) {
        currentPlayer(s.player);
        if (status.player !== s.player) throw error("identity_changed", 409);
        return Object.assign({available: true}, status);
      });
    });
  }
  function connectionChanged(kind, state) {
    aliasAttempt = null; profileCache = null; profilePending = null; profileAt = 0; profileEpoch++;
    var event = Object.assign({kind: kind}, state);
    connectionListeners.slice().forEach(function (fn) { try { fn(Object.assign({}, event)); } catch (e) {} });
    return state;
  }
  function platformOperation(options, work) {
    options = options || {};
    if (platformWork || busy) return Promise.reject(error("busy", 409));
    var plugin = platformPlugin();
    if (!plugin || !plugin.connect) return Promise.reject(error("platform_auth_unavailable", 403));
    var task = session(false, options.expectedPlayer).then(function (s) {
      function guard() { currentPlayer(s.player); }
      return work(s, plugin, guard);
    });
    platformWork = task;
    function done() { if (platformWork === task) platformWork = null; }
    task.then(done, done);
    return task;
  }
  function connectPlatform(options) {
    return platformOperation(options, function (s, plugin, guard) {
      return nativeDeadline(function () { guard(); return plugin.connect(); }, 125000).then(function (value) {
        guard();
        if (!value || !value.authenticated) throw error("platform_auth_cancelled");
        return platformProof();
      }).then(function (proof) {
        guard(); return http("/auth/v1/platform/connect", "POST", {proof: proof}, s.token);
      }).then(function (state) {
        guard();
        if (state.player !== s.player) throw error("identity_changed", 409);
        return connectionChanged("connect", state);
      });
    });
  }
  // Silent attempt. Never open native sign-in, restore an account, or replay a proof.
  var silentConnectionListeners = [];
  function tryConnectPlatform(options) {
    if (!enabled || cfg.platform !== "googleplay") return Promise.resolve(null);
    var work = platformOperation(options, function (s, _, guard) {
      return platformStatus({expectedPlayer: s.player}).then(function (status) {
        guard();
        if (!status.available) return null;
        if (status.connected) return status;
        // An older server has no atomic opt-out/version guard: leave it unchanged.
        if (status.autoConnectAllowed !== true || !Number.isInteger(status.version)) return null;
        // isAuthenticated waits for the SDK's startup sign-in, including a chooser
        // requested by the player's Play Games settings. Keep ready() nonblocking,
        // but do not discard that result after the short initial-session deadline.
        return playGamesProof(125000).then(function (proof) {
          guard();
          if (!proof) return null;
          return http("/auth/v1/platform/connect", "POST",
            {proof: proof, automatic: true, expectedVersion: status.version}, s.token).then(function (state) {
            guard();
            if (state.player !== s.player || state.connected !== true) throw error("identity_changed", 409);
            return connectionChanged("connect", state);
          });
        });
      });
    });
    function finish(state) {
      // Options may have opened while the silent operation was holding the shared lock.
      silentConnectionListeners.slice().forEach(function (fn) { try { fn(state); } catch (e) {} });
      return state;
    }
    return work.then(finish, function () { return finish(null); });
  }
  function disconnectPlatform(options) {
    options = options || {};
    return platformOperation(options, function (s, _, guard) {
      return http("/auth/v1/platform/disconnect", "POST", {expectedVersion: options.expectedVersion}, s.token).then(function (state) {
        guard();
        if (state.player !== s.player) throw error("identity_changed", 409);
        return connectionChanged("disconnect", state);
      });
    });
  }
  function restorePlatform(options) {
    return platformOperation(options, function (s, _, guard) {
      return platformProof().then(function (proof) {
        guard(); return http("/auth/v1/platform/restore", "POST", {proof: proof}, s.token);
      }).then(function (out) {
        guard();
        if (typeof out.player !== "string" || !out.customToken) throw error("invalid_response");
        return track(firebaseNetwork(function () { return firebase.signInWithCustomToken(auth, out.customToken); }, guard))
          .then(function () { return tokenSession(auth.currentUser, false, out.player); });
      }).then(function (value) {
        connectionChanged("restore", {player: value.player});
        return platformStatus({expectedPlayer: value.player});
      });
    });
  }
  function onConnectionChange(fn) {
    if (typeof fn !== "function") throw new TypeError("NcqAuth.onConnectionChange requires a function");
    connectionListeners.push(fn);
    return function () { connectionListeners = connectionListeners.filter(function (item) { return item !== fn; }); };
  }
  // Official Google / Apple artwork, uniformly downsampled; never redraw brand icons.
  var platformIcons = {googleplay: "data:image/png;base64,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", appstore: "data:image/png;base64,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"};
  var connectionWords = {
    en: ["Account connection", "Connect", "Disconnect", "Cancel", "Confirm", "Restore account", "Disconnect this account?", "Your data stays on this device. Reinstall recovery through this service will stop. The system account stays signed in.", "A game account is already connected. Restore it? Your current records and coins will not be merged.", "Please try again.", "Connecting…", "Finish the current game before restoring an account."],
    ko: ["계정 연동", "연동", "연동 해제", "취소", "확인", "계정 불러오기", "연동을 해제할까요?", "현재 기기의 게임 데이터는 유지돼요. 이 서비스로 재설치 후 복구할 수 없게 돼요. 기기의 로그인은 유지돼요.", "이미 연결된 게임 계정이 있어요. 불러올까요? 현재 전적·엽전과 합쳐지지 않아요.", "다시 시도해 주세요.", "연결 중…", "진행 중인 대국을 마친 뒤 계정을 불러와 주세요."],
    id: ["Hubungkan akun", "Hubungkan", "Putuskan", "Batal", "Konfirmasi", "Pulihkan akun", "Putuskan akun ini?", "Data tetap di perangkat ini. Pemulihan setelah instal ulang melalui layanan ini akan berhenti. Akun sistem tetap masuk.", "Akun game sudah terhubung. Pulihkan? Catatan dan koin saat ini tidak akan digabung.", "Coba lagi.", "Menghubungkan…", "Selesaikan permainan sebelum memulihkan akun."],
    pt: ["Conexão da conta", "Conectar", "Desconectar", "Cancelar", "Confirmar", "Restaurar conta", "Desconectar esta conta?", "Seus dados ficam neste aparelho. A restauração após reinstalar por este serviço será desativada. A conta do sistema continua conectada.", "Já existe uma conta de jogo conectada. Restaurar? Seus registros e moedas atuais não serão combinados.", "Tente novamente.", "Conectando…", "Termine a partida antes de restaurar uma conta."],
    es: ["Conexión de cuenta", "Conectar", "Desconectar", "Cancelar", "Confirmar", "Restaurar cuenta", "¿Desconectar esta cuenta?", "Los datos quedan en este dispositivo. Se desactivará la recuperación tras reinstalar mediante este servicio. La cuenta del sistema sigue conectada.", "Ya hay una cuenta de juego conectada. ¿Restaurarla? Los registros y monedas actuales no se combinarán.", "Inténtalo de nuevo.", "Conectando…", "Termina la partida antes de restaurar una cuenta."],
    th: ["เชื่อมต่อบัญชี", "เชื่อมต่อ", "ยกเลิกการเชื่อมต่อ", "ยกเลิก", "ยืนยัน", "กู้คืนบัญชี", "ยกเลิกการเชื่อมต่อบัญชีนี้ไหม?", "ข้อมูลยังอยู่ในอุปกรณ์นี้ แต่จะกู้คืนผ่านบริการนี้หลังติดตั้งใหม่ไม่ได้ บัญชีระบบยังเข้าสู่ระบบอยู่", "มีบัญชีเกมเชื่อมต่ออยู่แล้ว ต้องการกู้คืนไหม? สถิติและเหรียญปัจจุบันจะไม่ถูกรวมกัน", "ลองอีกครั้ง", "กำลังเชื่อมต่อ…", "จบเกมปัจจุบันก่อนกู้คืนบัญชี"],
    vi: ["Liên kết tài khoản", "Liên kết", "Hủy liên kết", "Hủy", "Xác nhận", "Khôi phục tài khoản", "Hủy liên kết tài khoản này?", "Dữ liệu vẫn ở thiết bị này. Không thể khôi phục qua dịch vụ này sau khi cài lại. Tài khoản hệ thống vẫn đăng nhập.", "Đã có tài khoản trò chơi liên kết. Khôi phục? Thành tích và xu hiện tại sẽ không được gộp.", "Hãy thử lại.", "Đang kết nối…", "Kết thúc ván hiện tại trước khi khôi phục tài khoản."],
    pl: ["Połączenie konta", "Połącz", "Odłącz", "Anuluj", "Potwierdź", "Przywróć konto", "Odłączyć to konto?", "Dane pozostaną na urządzeniu. Odzyskiwanie przez tę usługę po ponownej instalacji zostanie wyłączone. Konto systemowe pozostaje zalogowane.", "Konto gry jest już połączone. Przywrócić je? Obecne wyniki i monety nie zostaną połączone.", "Spróbuj ponownie.", "Łączenie…", "Zakończ grę przed przywróceniem konta."],
    tr: ["Hesap bağlantısı", "Bağla", "Bağlantıyı kes", "İptal", "Onayla", "Hesabı geri yükle", "Bu hesabın bağlantısı kesilsin mi?", "Veriler bu cihazda kalır. Yeniden yüklemeden sonra bu hizmetle kurtarma durur. Sistem hesabı açık kalır.", "Bir oyun hesabı zaten bağlı. Geri yüklensin mi? Mevcut kayıt ve paralar birleştirilmez.", "Tekrar deneyin.", "Bağlanıyor…", "Hesabı geri yüklemeden önce oyunu bitirin."],
    ms: ["Pautan akaun", "Pautkan", "Nyahpaut", "Batal", "Sahkan", "Pulihkan akaun", "Nyahpaut akaun ini?", "Data kekal pada peranti ini. Pemulihan selepas pemasangan semula melalui perkhidmatan ini akan dihentikan. Akaun sistem kekal dilog masuk.", "Akaun permainan sudah dipautkan. Pulihkan? Rekod dan syiling semasa tidak akan digabungkan.", "Cuba lagi.", "Menghubungkan…", "Tamatkan permainan sebelum memulihkan akaun."],
    fr: ["Connexion du compte", "Connecter", "Déconnecter", "Annuler", "Confirmer", "Restaurer le compte", "Déconnecter ce compte ?", "Les données restent sur cet appareil. La restauration via ce service après réinstallation sera désactivée. Le compte système reste connecté.", "Un compte de jeu est déjà connecté. Le restaurer ? Vos résultats et pièces actuels ne seront pas fusionnés.", "Réessayez.", "Connexion…", "Terminez la partie avant de restaurer un compte."],
    de: ["Kontoverknüpfung", "Verbinden", "Trennen", "Abbrechen", "Bestätigen", "Konto wiederherstellen", "Dieses Konto trennen?", "Die Daten bleiben auf diesem Gerät. Die Wiederherstellung über diesen Dienst nach einer Neuinstallation wird deaktiviert. Das Systemkonto bleibt angemeldet.", "Ein Spielkonto ist bereits verbunden. Wiederherstellen? Aktuelle Ergebnisse und Münzen werden nicht zusammengeführt.", "Bitte erneut versuchen.", "Verbindung läuft…", "Beende das Spiel, bevor du ein Konto wiederherstellst."],
    it: ["Collegamento account", "Collega", "Scollega", "Annulla", "Conferma", "Ripristina account", "Scollegare questo account?", "I dati rimangono su questo dispositivo. Il recupero tramite questo servizio dopo la reinstallazione verrà disattivato. L’account di sistema resta connesso.", "Un account di gioco è già collegato. Ripristinarlo? I risultati e le monete attuali non verranno uniti.", "Riprova.", "Connessione…", "Termina la partita prima di ripristinare un account."],
    ja: ["アカウント連携", "連携", "連携解除", "キャンセル", "確認", "アカウントを復元", "連携を解除しますか？", "この端末のデータは残ります。このサービス経由での再インストール後の復元は無効になります。端末のログインは維持されます。", "連携済みのゲームアカウントがあります。復元しますか？現在の戦績とコインは統合されません。", "もう一度お試しください。", "接続中…", "対局を終えてからアカウントを復元してください。"],
    "zh-hans": ["账号关联", "关联", "解除关联", "取消", "确认", "恢复账号", "解除此账号的关联？", "此设备上的数据会保留。重新安装后将无法通过此服务恢复。系统账号仍保持登录。", "已有相关联的游戏账号。是否恢复？当前战绩和金币不会合并。", "请重试。", "正在连接…", "请结束当前对局后恢复账号。"],
    "zh-hant": ["帳號連結", "連結", "解除連結", "取消", "確認", "還原帳號", "解除此帳號的連結？", "此裝置的資料會保留。重新安裝後將無法透過此服務還原。系統帳號仍保持登入。", "已有連結的遊戲帳號。是否還原？目前戰績和金幣不會合併。", "請重試。", "正在連接…", "請結束目前對局後還原帳號。"]
  };
  var connectionMounts = new WeakMap();
  function connectionText() {
    var lang = String((w.NcqLang || {}).lang || w.document.documentElement.lang || (w.navigator || {}).language || "en").toLowerCase().replace(/_/g, "-");
    if (/^zh/.test(lang)) lang = /^zh-(hant|tw|hk|mo)/.test(lang) ? "zh-hant" : "zh-hans";
    return connectionWords[lang] || connectionWords[lang.split("-")[0]] || connectionWords.en;
  }
  function mountConnection(host, options) {
    if (!host || !host.ownerDocument) throw new TypeError("NcqAuth.mountConnection requires an element");
    if (connectionMounts.has(host)) return connectionMounts.get(host);
    options = options || {};
    var d = host.ownerDocument, dialog = host.closest("dialog"), epoch = 0, disposed = false, state = null, pending = false;
    var confirmDialog = null, wasOpen = false;
    if (!d.getElementById("ncq-auth-connection-style")) {
      var style = d.createElement("style"); style.id = "ncq-auth-connection-style";
      style.textContent = '[data-ncq-auth][hidden]{display:none!important}[data-ncq-auth]{min-width:0;color:var(--ncq-auth-ink,#204e37)}.ncq-auth-title{display:block;font-weight:700;margin:0 0 6px}.ncq-auth-row{min-height:58px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid var(--ncq-auth-border,#c6cdb6);border-radius:12px;background:var(--ncq-auth-bg,#f9f3df);width:100%;min-width:0;font:inherit;color:inherit}.ncq-auth-row img{width:26px;height:26px;object-fit:contain;flex:none}.ncq-auth-name{flex:1;min-width:0;text-align:left;overflow:hidden}.ncq-auth-name b,.ncq-auth-name small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ncq-auth-row button{font:inherit;color:inherit;background:transparent;border:1px solid var(--ncq-auth-border,#c6cdb6);border-radius:8px;min-height:36px;max-width:48%;padding:4px 8px;white-space:normal}.ncq-auth-message{font-size:.85em;margin:6px 0 0}.ncq-auth-message:empty{display:none}dialog.ncq-auth-confirm{box-sizing:border-box;width:min(420px,calc(100vw - var(--ncq-left,0px) - var(--ncq-right,0px) - 32px));max-width:560px;max-height:calc(100dvh - var(--ncq-top,0px) - var(--ncq-bottom,0px) - 32px);margin:auto;border:1px solid var(--ncq-auth-border,#bda36d);border-radius:18px;padding:20px;background:var(--ncq-auth-bg,#faf3df);color:var(--ncq-auth-ink,#204e37);font:inherit;overflow:auto}dialog.ncq-auth-confirm h3{font:inherit;font-weight:700;margin:0 0 12px}dialog.ncq-auth-confirm p{line-height:1.5}dialog.ncq-auth-confirm .ncq-auth-actions{display:flex;gap:8px}dialog.ncq-auth-confirm button{flex:1;min-width:0;min-height:44px;font:inherit;white-space:normal;border:1px solid #b8c2a2;border-radius:12px;padding:8px;background:#e8e8d3;color:inherit}dialog.ncq-auth-confirm button[data-ncq-main]{background:#35684b;color:white}';
      (d.head || d.documentElement).appendChild(style);
    }
    host.setAttribute("data-ncq-auth", "");
    var title = d.createElement("span"), row = d.createElement("div"), image = d.createElement("img");
    var name = d.createElement("span"), brand = d.createElement("b"), nickname = d.createElement("small");
    var button = d.createElement("button"), message = d.createElement("p");
    title.className = "ncq-auth-title"; row.className = "ncq-auth-row"; name.className = "ncq-auth-name";
    image.alt = ""; button.type = "button"; message.className = "ncq-auth-message"; message.setAttribute("role", "status");
    name.appendChild(brand); name.appendChild(nickname); row.appendChild(image); row.appendChild(name); row.appendChild(button);
    host.appendChild(title); host.appendChild(row); host.appendChild(message);
    function visible() { return !disposed && host.isConnected && (!dialog || dialog.open); }
    function render() {
      var words = connectionText();
      var provider = cfg && cfg.platform;
      var plugin = platformPlugin();
      host.hidden = !plugin || !plugin.connect || !plugin.getStatus || !(provider === "appstore" ? plugin.getServerAuthProof : plugin.getServerAuthCode);
      if (host.hidden) return;
      image.src = platformIcons[provider]; title.textContent = words[0];
      brand.textContent = provider === "appstore" ? "Game Center" : words === connectionWords.ko ? "Play 게임즈" : "Play Games";
      nickname.textContent = state && state.connected && profileCache && profileCache.nickname ? displayName(profileCache) : "";
      button.textContent = pending ? words[10] : state ? words[state.connected ? 2 : 1] : words[9];
      button.setAttribute("aria-label", brand.textContent + " " + button.textContent);
      button.disabled = pending || !!platformWork || !!(state && !state.available);
    }
    function confirm(kind, alive) {
      if (!alive()) return Promise.resolve(false);
      var words = connectionText(), popup = d.createElement("dialog"), heading = d.createElement("h3"), detail = d.createElement("p");
      var actions = d.createElement("div"), cancel = d.createElement("button"), accept = d.createElement("button");
      popup.className = "ncq-auth-confirm"; heading.textContent = words[kind === "disconnect" ? 6 : 5];
      detail.textContent = words[kind === "disconnect" ? 7 : 8]; actions.className = "ncq-auth-actions";
      cancel.type = accept.type = "button"; cancel.textContent = words[3]; accept.textContent = words[kind === "disconnect" ? 4 : 5];
      accept.setAttribute("data-ncq-main", "Account connection confirmation");
      actions.appendChild(cancel); actions.appendChild(accept); popup.appendChild(heading); popup.appendChild(detail); popup.appendChild(actions);
      (d.querySelector("[data-ncq-game-root]") || d.body).appendChild(popup);
      if (w.NcqPopup) w.NcqPopup.register(popup);
      if (w.NcqPresentation) w.NcqPresentation.register(popup);
      confirmDialog = popup;
      return new Promise(function (resolve) {
        cancel.onclick = function () { popup.close("cancel"); };
        accept.onclick = function () { popup.close("confirm"); };
        popup.addEventListener("close", function () {
          var accepted = popup.returnValue === "confirm" && alive();
          if (confirmDialog === popup) confirmDialog = null;
          popup.remove(); resolve(accepted);
        }, {once: true});
        popup.showModal();
      });
    }
    function refresh() {
      render();
      if (!visible() || host.hidden || pending) return Promise.resolve();
      var current = ++epoch;
      return platformStatus().then(function (value) {
        if (!visible() || current !== epoch) return;
        state = value; message.textContent = ""; render();
        if (value.connected) return profile({forceRefresh: true}).then(function () { if (visible() && current === epoch) render(); });
      }).catch(function () { if (visible() && current === epoch) { state = null; message.textContent = connectionText()[9]; render(); } });
    }
    button.onclick = function () {
      if (pending) return;
      if (!state) { refresh(); return; }
      var current = ++epoch, owner = state.player, snapshot = state;
      var lease = dialog && w.NcqPopup ? w.NcqPopup.lease(dialog, "auth-connection") : null;
      function alive() { return visible() && current === epoch && (!lease || lease.isCurrent()); }
      pending = true; message.textContent = ""; render();
      var work = snapshot.connected ? confirm("disconnect", alive).then(function (yes) {
        if (yes && alive()) return disconnectPlatform({expectedPlayer: owner, expectedVersion: snapshot.version});
      }) : connectPlatform({expectedPlayer: owner}).catch(function (e) {
        if (e.code !== "platform_account_in_use" || !alive()) throw e;
        if (options.canRestore && options.canRestore() === false) throw error("platform_restore_unavailable");
        return confirm("restore", alive).then(function (yes) {
          if (yes && alive()) return restorePlatform({expectedPlayer: owner});
        });
      });
      work.then(function () {
        pending = false; if (alive()) refresh();
      }, function (e) {
        pending = false;
        if (alive()) { message.textContent = connectionText()[e.code === "platform_restore_unavailable" ? 11 : 9]; render(); }
      });
    };
    var unsubscribe = onConnectionChange(function () { if (!pending) refresh(); });
    function silentFinished(state) { if (state && state.connected) refresh(); else render(); }
    silentConnectionListeners.push(silentFinished);
    var observer = new w.MutationObserver(function () {
      var open = visible();
      if (!open && wasOpen) { epoch++; if (confirmDialog) confirmDialog.close("cancel"); }
      if (open && !wasOpen) refresh();
      wasOpen = open;
    });
    observer.observe(dialog || host, {attributes: true, attributeFilter: ["open", "hidden"]});
    var unsubscribeLang = w.NcqLang && w.NcqLang.onChange ? w.NcqLang.onChange(render) : null;
    var handle = Object.freeze({refresh: refresh, dispose: function () {
      disposed = true; epoch++; observer.disconnect(); unsubscribe();
      silentConnectionListeners = silentConnectionListeners.filter(function (fn) { return fn !== silentFinished; });
      if (typeof unsubscribeLang === "function") unsubscribeLang();
      if (confirmDialog) confirmDialog.close("cancel");
      host.textContent = ""; connectionMounts.delete(host);
    }});
    connectionMounts.set(host, handle); wasOpen = visible(); refresh();
    return handle;
  }
  var neptuneSession = null;
  function neptuneSignIn(code, environment, options) {
    if (cfg.platform !== "kakaopay" || (environment !== "sandbox" && environment !== "production")) {
      return Promise.reject(error("wrong_scope", 403));
    }
    return init().then(function () {
      if (busy) throw error("busy", 409);
      neptuneSession = null;
      // 새 플랫폼의 증명을 기존 게스트나 다른 계정에 자동으로 연결하지 않는다.
      return track(exchange(Object.assign({provider: environment === "sandbox" ? "neptune_kakaopay_dev" : "neptune_kakaopay_live",
        token: code}, options && options.withdrawal === "server-v1" ? {withdrawal: "server-v1"} : {}), null, ""));
    }).then(ready).then(function (session) {
      if (!neptuneSession || !neptuneSession.userKey) throw error("identity_unavailable", 503);
      if (options && options.withdrawal === "server-v1" && (!neptuneSession.withdrawal
          || neptuneSession.withdrawal.protocol !== "server-v1" || neptuneSession.withdrawal.account !== session.player)) {
        throw error("withdrawal_unavailable", 503);
      }
      return {player: session.player, identity: session.identity, neptune: Object.assign({}, neptuneSession)};
    });
  }
  w.NcqAuth = Object.freeze({profileContractVersion: 1, ready: ready, account: account, profile: profile, updateProfile: updateProfile,
    displayName: displayName, onChange: onProfileChange,
    platformStatus: platformStatus, connectPlatform: connectPlatform, tryConnectPlatform: tryConnectPlatform,
    disconnectPlatform: disconnectPlatform,
    restorePlatform: restorePlatform, onConnectionChange: onConnectionChange, mountConnection: mountConnection,
    signIn: signIn, getToken: getToken, request: request,
    neptuneSignIn: neptuneSignIn,
    publicRequest: function (path) { return enabled ? http(path) : Promise.reject(error("disabled")); },
    setIdentityProvider: function (fn) { identityProvider = fn; }
  });
  // Shared startup for every Play Games build; never delay ready() or the game's first screen.
  if (enabled && cfg.platform === "googleplay") {
    ready().then(function (session) {
      return tryConnectPlatform({expectedPlayer: session.player}).then(function (state) {
        if (!state || !state.connected) return;
        currentPlayer(session.player);
        // Publish through onChange even when a game has no connection-specific callback.
        // Share an existing refresh started by a connection listener instead of duplicating it.
        return profile();
      });
    }).catch(function () { /* Offline, unavailable, opted out or conflicting: keep playing. */ });
  }
})(typeof window !== "undefined" ? window : null);
