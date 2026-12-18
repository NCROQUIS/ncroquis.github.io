function createUnityInstance(t, r, l) {
  function d(e2, t2) {
    if (!d.aborted && r.showBanner) return "error" == t2 && (d.aborted = true), r.showBanner(e2, t2);
    switch (t2) {
      case "error":
        console.error(e2);
        break;
      case "warning":
        console.warn(e2);
        break;
      default:
        console.log(e2);
    }
  }
  function n(e2) {
    var t2 = e2.reason || e2.error, r2 = t2 ? t2.toString() : e2.message || e2.reason || "", n2 = e2.filename || t2 && (t2.fileName || t2.sourceURL) || "", e2 = e2.lineno || t2 && (t2.lineNumber || t2.line) || 0, t2 = t2 && t2.stack ? t2.stack.toString() : n2 && e2 ? "at " + n2 + ":" + e2 : "";
    "" === r2 && (r2 = "An unspecified error occured."), h(r2 += "\n" + (t2 = t2.startsWith(r2) ? t2.substring(r2.length) : t2).trim(), n2, e2);
  }
  function e(e2, t2, r2) {
    var n2 = e2[t2];
    void 0 !== n2 && n2 || (console.warn('Config option "' + t2 + '" is missing or empty. Falling back to default value: "' + r2 + '". Consider updating your WebGL template to include the missing config option.'), e2[t2] = r2);
  }
  l = l || function() {
  };
  var o, b = { canvas: t, webglContextAttributes: { preserveDrawingBuffer: false, powerPreference: 2 }, wasmFileSize: 28596140, streamingAssetsUrl: "StreamingAssets", downloadProgress: {}, deinitializers: [], intervals: {}, setInterval: function(e2, t2) {
    e2 = window.setInterval(e2, t2);
    return this.intervals[e2] = true, e2;
  }, clearInterval: function(e2) {
    delete this.intervals[e2], window.clearInterval(e2);
  }, preRun: [], postRun: [], print: function(e2) {
    console.log(e2);
  }, printErr: function(e2) {
    console.error(e2), "string" == typeof e2 && -1 != e2.indexOf("wasm streaming compile failed") && (-1 != e2.toLowerCase().indexOf("mime") ? d('HTTP Response Header "Content-Type" configured incorrectly on the server for file ' + b.codeUrl + ' , should be "application/wasm". Startup time performance will suffer.', "warning") : d('WebAssembly streaming compilation failed! This can happen for example if "Content-Encoding" HTTP header is incorrectly enabled on the server for file ' + b.codeUrl + ", but the file is not pre-compressed on disk (or vice versa). Check the Network tab in browser Devtools to debug server header configuration.", "warning"));
  }, locateFile: function(e2) {
    return e2;
  }, disabledCanvasEvents: ["contextmenu", "dragstart"] };
  for (o in e(r, "companyName", "Unity"), e(r, "productName", "WebGL Player"), e(r, "productVersion", "1.0"), r) b[o] = r[o];
  b.streamingAssetsUrl = new URL(b.streamingAssetsUrl, document.URL).href;
  var i = b.disabledCanvasEvents.slice();
  function a(e2) {
    e2.preventDefault();
  }
  i.forEach(function(e2) {
    t.addEventListener(e2, a);
  }), window.addEventListener("error", n), window.addEventListener("unhandledrejection", n);
  var s = "", f = "";
  function u(e2) {
    document.webkitCurrentFullScreenElement === t ? t.style.width && (s = t.style.width, f = t.style.height, t.style.width = "100%", t.style.height = "100%") : s && (t.style.width = s, t.style.height = f, f = s = "");
  }
  document.addEventListener("webkitfullscreenchange", u), b.deinitializers.push(function() {
    for (var e2 in b.disableAccessToMediaDevices(), i.forEach(function(e3) {
      t.removeEventListener(e3, a);
    }), window.removeEventListener("error", n), window.removeEventListener("unhandledrejection", n), document.removeEventListener("webkitfullscreenchange", u), b.intervals) window.clearInterval(e2);
    b.intervals = {};
  }), b.QuitCleanup = function() {
    for (var e2 = 0; e2 < b.deinitializers.length; e2++) b.deinitializers[e2]();
    b.deinitializers = [], "function" == typeof b.onQuit && b.onQuit();
  };
  var c = { Module: b, SetFullscreen: function() {
    if (b.SetFullscreen) return b.SetFullscreen.apply(b, arguments);
    b.print("Failed to set Fullscreen mode: Player not loaded yet.");
  }, SendMessage: function() {
    if (b.SendMessage) return b.SendMessage.apply(b, arguments);
    b.print("Failed to execute SendMessage: Player not loaded yet.");
  }, ConnectToProfiler: function() {
    if (b.ConnectToProfiler) return b.ConnectToProfiler.apply(b, arguments);
    b.print("Failed to execute ConnectToProfiler: Player not loaded yet.");
  }, StopProfiling: function() {
    if (b.StopProfiling) return b.StopProfiling.apply(b, arguments);
    b.print("Failed to execute StopProfiling: Player not loaded yet.");
  }, IsConnectedToProfiler: function() {
    if (b.IsConnectedToProfiler) return b.IsConnectedToProfiler.apply(b, arguments);
    b.print("Failed to execute IsConnectedToProfiler: Player not loaded yet.");
  }, Quit: function() {
    return new Promise(function(e2, t2) {
      b.shouldQuit = true, b.onQuit = e2;
    });
  }, GetMetricsInfo: function() {
    var e2 = Number(b._getMetricsInfo()) >>> 0, t2 = 4 + e2, r2 = 4 + t2, n2 = 8 + r2, o2 = 8 + n2, i2 = 4 + o2, a2 = 4 + i2, s2 = 8 + a2, l2 = 8 + s2, d2 = 4 + l2, f2 = 4 + d2, u2 = 4 + f2;
    return { totalWASMHeapSize: b.HEAPU32[e2 >> 2], usedWASMHeapSize: b.HEAPU32[t2 >> 2], totalJSHeapSize: b.HEAPF64[r2 >> 3], usedJSHeapSize: b.HEAPF64[n2 >> 3], pageLoadTime: b.HEAPU32[o2 >> 2], pageLoadTimeToFrame1: b.HEAPU32[i2 >> 2], fps: b.HEAPF64[a2 >> 3], movingAverageFps: b.HEAPF64[s2 >> 3], assetLoadTime: b.HEAPU32[l2 >> 2], webAssemblyStartupTime: b.HEAPU32[d2 >> 2] - (b.webAssemblyTimeStart || 0), codeDownloadTime: b.HEAPU32[f2 >> 2], gameStartupTime: b.HEAPU32[u2 >> 2], numJankedFrames: b.HEAPU32[4 + u2 >> 2] };
  } };
  function h(e2, t2, r2) {
    -1 == e2.indexOf("fullscreen error") && (b.startupErrorHandler ? b.startupErrorHandler(e2, t2, r2) : b.errorHandler && b.errorHandler(e2, t2, r2) || (console.log("Invoking error handler due to\n" + e2), "function" == typeof dump && dump("Invoking error handler due to\n" + e2), h.didShowErrorMessage || (-1 != (e2 = "An error occurred running the Unity content on this page. See your browser JavaScript console for more info. The error was:\n" + e2).indexOf("DISABLE_EXCEPTION_CATCHING") ? e2 = "An exception has occurred, but exception handling has been disabled in this build. If you are the developer of this content, enable exceptions in your project WebGL player settings to be able to catch the exception or see the stack trace." : -1 != e2.indexOf("Cannot enlarge memory arrays") ? e2 = "Out of memory. If you are the developer of this content, try allocating more memory to your WebGL build in the WebGL player settings." : -1 == e2.indexOf("Invalid array buffer length") && -1 == e2.indexOf("Invalid typed array length") && -1 == e2.indexOf("out of memory") && -1 == e2.indexOf("could not allocate memory") || (e2 = "The browser could not allocate enough memory for the WebGL content. If you are the developer of this content, try allocating less memory to your WebGL build in the WebGL player settings."), alert(e2), h.didShowErrorMessage = true)));
  }
  function m(e2, t2) {
    if ("symbolsUrl" != e2) {
      var r2 = b.downloadProgress[e2], n2 = (r2 = r2 || (b.downloadProgress[e2] = { started: false, finished: false, lengthComputable: false, total: 0, loaded: 0 }), "object" != typeof t2 || "progress" != t2.type && "load" != t2.type || (r2.started || (r2.started = true, r2.lengthComputable = t2.lengthComputable), r2.total = t2.total, r2.loaded = t2.loaded, "load" == t2.type && (r2.finished = true)), 0), o2 = 0, i2 = 0, a2 = 0, s2 = 0;
      for (e2 in b.downloadProgress) {
        if (!(r2 = b.downloadProgress[e2]).started) return;
        i2++, r2.lengthComputable ? (n2 += r2.loaded, o2 += r2.total, a2++) : r2.finished || s2++;
      }
      l(0.9 * (i2 ? (i2 - s2 - (o2 ? a2 * (o2 - n2) / o2 : 0)) / i2 : 0));
    }
  }
  b.SystemInfo = (function() {
    var e2, t2, r2, n2, o2, i2 = navigator.userAgent + " ", a2 = [["Firefox", "Firefox"], ["OPR", "Opera"], ["Edg", "Edge"], ["SamsungBrowser", "Samsung Browser"], ["Trident", "Internet Explorer"], ["MSIE", "Internet Explorer"], ["Chrome", "Chrome"], ["CriOS", "Chrome on iOS Safari"], ["FxiOS", "Firefox on iOS Safari"], ["Safari", "Safari"]];
    function s2(e3, t3, r3) {
      return (e3 = RegExp(e3, "i").exec(t3)) && e3[r3];
    }
    for (var l2 = 0; l2 < a2.length; ++l2) if (t2 = s2(a2[l2][0] + "[/ ](.*?)[ \\)]", i2, 1)) {
      e2 = a2[l2][1];
      break;
    }
    "Safari" == e2 && (t2 = s2("Version/(.*?) ", i2, 1)), "Internet Explorer" == e2 && (t2 = s2("rv:(.*?)\\)? ", i2, 1) || t2);
    for (var d2 = [["Windows (.*?)[;)]", "Windows"], ["Android ([0-9_.]+)", "Android"], ["iPhone OS ([0-9_.]+)", "iPhoneOS"], ["iPad.*? OS ([0-9_.]+)", "iPadOS"], ["FreeBSD( )", "FreeBSD"], ["OpenBSD( )", "OpenBSD"], ["Linux|X11()", "Linux"], ["Mac OS X ([0-9_\\.]+)", "MacOS"], ["bot|google|baidu|bing|msn|teoma|slurp|yandex", "Search Bot"]], f2 = 0; f2 < d2.length; ++f2) if (n2 = s2(d2[f2][0], i2, 1)) {
      r2 = d2[f2][1], n2 = n2.replace(/_/g, ".");
      break;
    }
    var u2;
    function c2() {
      try {
        return window.WebAssembly ? WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 3, 1, 0, 1, 10, 13, 1, 11, 0, 65, 0, 65, 0, 65, 1, 252, 11, 0, 11])) ? WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 11, 1, 9, 1, 1, 125, 32, 0, 252, 0, 26, 11])) ? WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 10, 1, 8, 1, 1, 126, 32, 0, 194, 26, 11])) ? WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 9, 1, 7, 0, 65, 0, 253, 15, 26, 11])) ? !!WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 10, 1, 8, 0, 6, 64, 1, 25, 1, 11, 11])) || "wasm-exceptions" : "wasm-simd128" : "sign-extend" : "non-trapping fp-to-int" : "bulk-memory" : "WebAssembly";
      } catch (e3) {
        return "Exception: " + e3;
      }
    }
    n2 = { "NT 5.0": "2000", "NT 5.1": "XP", "NT 5.2": "Server 2003", "NT 6.0": "Vista", "NT 6.1": "7", "NT 6.2": "8", "NT 6.3": "8.1", "NT 10.0": "10" }[n2] || n2, webgpuVersion = 0, (h2 = document.createElement("canvas")) && (u2 = (m2 = h2.getContext("webgl2")) ? 2 : 0, m2 || (m2 = h2 && h2.getContext("webgl")) && (u2 = 1), m2 && (o2 = m2.getExtension("WEBGL_debug_renderer_info") && m2.getParameter(37446) || m2.getParameter(7937)));
    var h2 = "undefined" != typeof SharedArrayBuffer, m2 = "object" == typeof WebAssembly && "function" == typeof WebAssembly.compile, b2 = m2 && true === c2();
    return { width: screen.width, height: screen.height, userAgent: i2.trim(), browser: e2 || "Unknown browser", browserVersion: t2 || "Unknown version", mobile: /Mobile|Android|iP(ad|hone)/.test(navigator.appVersion), os: r2 || "Unknown OS", osVersion: n2 || "Unknown OS Version", gpu: o2 || "Unknown GPU", language: navigator.userLanguage || navigator.language, hasWebGL: u2, hasWebGPU: webgpuVersion, hasCursorLock: !!document.body.requestPointerLock, hasFullscreen: !!document.body.requestFullscreen || !!document.body.webkitRequestFullscreen, hasThreads: h2, hasWasm: m2, hasWasm2023: b2, missingWasm2023Feature: b2 ? null : c2(), hasWasmThreads: false };
  })(), b.abortHandler = function(e2) {
    return h(e2, "", 0), true;
  }, Error.stackTraceLimit = Math.max(Error.stackTraceLimit || 0, 50), b.readBodyWithProgress = function(i2, a2, s2) {
    var e2 = i2.body ? i2.body.getReader() : void 0, l2 = void 0 !== i2.headers.get("Content-Length"), d2 = (function(e3, t2) {
      if (!t2) return 0;
      var t2 = e3.headers.get("Content-Encoding"), r2 = parseInt(e3.headers.get("Content-Length")), n2 = 536870912;
      switch (t2) {
        case "br":
          return Math.min(Math.round(2 * r2), n2);
        case "gzip":
          return Math.min(Math.round(1.6 * r2), n2);
        default:
          return r2;
      }
    })(i2, l2), f2 = new Uint8Array(d2), u2 = [], c2 = 0, h2 = 0;
    return l2 || console.warn("[UnityCache] Response is served without Content-Length header. Please reconfigure server to include valid Content-Length for better download performance."), (function o2() {
      return void 0 === e2 ? i2.arrayBuffer().then(function(e3) {
        var t2 = new Uint8Array(e3);
        return a2({ type: "progress", response: i2, total: e3.length, loaded: 0, lengthComputable: l2, chunk: s2 ? t2 : null }), t2;
      }) : e2.read().then(function(e3) {
        if (e3.done) {
          if (c2 === d2) return f2;
          if (c2 < d2) return f2.slice(0, c2);
          for (var t2 = new Uint8Array(c2), r2 = (t2.set(f2, 0), h2), n2 = 0; n2 < u2.length; ++n2) t2.set(u2[n2], r2), r2 += u2[n2].length;
          return t2;
        }
        return c2 + e3.value.length <= f2.length ? (f2.set(e3.value, c2), h2 = c2 + e3.value.length) : u2.push(e3.value), c2 += e3.value.length, a2({ type: "progress", response: i2, total: Math.max(d2, c2), loaded: c2, lengthComputable: l2, chunk: s2 ? e3.value : null }), o2();
      });
    })().then(function(e3) {
      return a2({ type: "load", response: i2, total: e3.length, loaded: e3.length, lengthComputable: l2, chunk: null }), i2.parsedBody = e3, i2;
    });
  }, b.fetchWithProgress = function(e2, t2) {
    var r2 = function() {
    };
    return t2 && t2.onProgress && (r2 = t2.onProgress), fetch(e2, t2).then(function(e3) {
      return b.readBodyWithProgress(e3, r2, t2.enableStreamingDownload);
    });
  };
  var g = { gzip: { require: function(e2) {
    var t2, r2 = { "inflate.js": function(e3, t3, r3) {
      "use strict";
      var u2 = e3("./zlib/inflate"), c2 = e3("./utils/common"), h2 = e3("./utils/strings"), m2 = e3("./zlib/constants"), n3 = e3("./zlib/messages"), o3 = e3("./zlib/zstream"), i3 = e3("./zlib/gzheader"), b2 = Object.prototype.toString;
      function a2(e4) {
        if (!(this instanceof a2)) return new a2(e4);
        this.options = c2.assign({ chunkSize: 16384, windowBits: 0, to: "" }, e4 || {});
        var t4 = this.options;
        if (t4.raw && 0 <= t4.windowBits && t4.windowBits < 16 && (t4.windowBits = -t4.windowBits, 0 === t4.windowBits && (t4.windowBits = -15)), !(0 <= t4.windowBits && t4.windowBits < 16) || e4 && e4.windowBits || (t4.windowBits += 32), 15 < t4.windowBits && t4.windowBits < 48 && 0 == (15 & t4.windowBits) && (t4.windowBits |= 15), this.err = 0, this.msg = "", this.ended = false, this.chunks = [], this.strm = new o3(), this.strm.avail_out = 0, (e4 = u2.inflateInit2(this.strm, t4.windowBits)) !== m2.Z_OK) throw new Error(n3[e4]);
        this.header = new i3(), u2.inflateGetHeader(this.strm, this.header);
      }
      function s2(e4, t4) {
        if ((t4 = new a2(t4)).push(e4, true), t4.err) throw t4.msg || n3[t4.err];
        return t4.result;
      }
      a2.prototype.push = function(e4, t4) {
        var r4, n4, o4, i4, a3, s3 = this.strm, l2 = this.options.chunkSize, d2 = this.options.dictionary, f2 = false;
        if (this.ended) return false;
        n4 = t4 === ~~t4 ? t4 : true === t4 ? m2.Z_FINISH : m2.Z_NO_FLUSH, "string" == typeof e4 ? s3.input = h2.binstring2buf(e4) : "[object ArrayBuffer]" === b2.call(e4) ? s3.input = new Uint8Array(e4) : s3.input = e4, s3.next_in = 0, s3.avail_in = s3.input.length;
        do {
          if (0 === s3.avail_out && (s3.output = new c2.Buf8(l2), s3.next_out = 0, s3.avail_out = l2), (r4 = u2.inflate(s3, m2.Z_NO_FLUSH)) === m2.Z_NEED_DICT && d2 && (a3 = "string" == typeof d2 ? h2.string2buf(d2) : "[object ArrayBuffer]" === b2.call(d2) ? new Uint8Array(d2) : d2, r4 = u2.inflateSetDictionary(this.strm, a3)), r4 === m2.Z_BUF_ERROR && true === f2 && (r4 = m2.Z_OK, f2 = false), r4 !== m2.Z_STREAM_END && r4 !== m2.Z_OK) return this.onEnd(r4), !(this.ended = true);
        } while (!s3.next_out || 0 !== s3.avail_out && r4 !== m2.Z_STREAM_END && (0 !== s3.avail_in || n4 !== m2.Z_FINISH && n4 !== m2.Z_SYNC_FLUSH) || ("string" === this.options.to ? (a3 = h2.utf8border(s3.output, s3.next_out), o4 = s3.next_out - a3, i4 = h2.buf2string(s3.output, a3), s3.next_out = o4, s3.avail_out = l2 - o4, o4 && c2.arraySet(s3.output, s3.output, a3, o4, 0), this.onData(i4)) : this.onData(c2.shrinkBuf(s3.output, s3.next_out))), 0 === s3.avail_in && 0 === s3.avail_out && (f2 = true), (0 < s3.avail_in || 0 === s3.avail_out) && r4 !== m2.Z_STREAM_END);
        return (n4 = r4 === m2.Z_STREAM_END ? m2.Z_FINISH : n4) === m2.Z_FINISH ? (r4 = u2.inflateEnd(this.strm), this.onEnd(r4), this.ended = true, r4 === m2.Z_OK) : n4 !== m2.Z_SYNC_FLUSH || (this.onEnd(m2.Z_OK), !(s3.avail_out = 0));
      }, a2.prototype.onData = function(e4) {
        this.chunks.push(e4);
      }, a2.prototype.onEnd = function(e4) {
        e4 === m2.Z_OK && ("string" === this.options.to ? this.result = this.chunks.join("") : this.result = c2.flattenChunks(this.chunks)), this.chunks = [], this.err = e4, this.msg = this.strm.msg;
      }, r3.Inflate = a2, r3.inflate = s2, r3.inflateRaw = function(e4, t4) {
        return (t4 = t4 || {}).raw = true, s2(e4, t4);
      }, r3.ungzip = s2;
    }, "utils/common.js": function(e3, t3, r3) {
      "use strict";
      var n3 = "undefined" != typeof Uint8Array && "undefined" != typeof Uint16Array && "undefined" != typeof Int32Array, o3 = (r3.assign = function(e4) {
        for (var t4 = Array.prototype.slice.call(arguments, 1); t4.length; ) {
          var r4 = t4.shift();
          if (r4) {
            if ("object" != typeof r4) throw new TypeError(r4 + "must be non-object");
            for (var n4 in r4) r4.hasOwnProperty(n4) && (e4[n4] = r4[n4]);
          }
        }
        return e4;
      }, r3.shrinkBuf = function(e4, t4) {
        if (e4.length !== t4) {
          if (e4.subarray) return e4.subarray(0, t4);
          e4.length = t4;
        }
        return e4;
      }, { arraySet: function(e4, t4, r4, n4, o4) {
        if (t4.subarray && e4.subarray) e4.set(t4.subarray(r4, r4 + n4), o4);
        else for (var i4 = 0; i4 < n4; i4++) e4[o4 + i4] = t4[r4 + i4];
      }, flattenChunks: function(e4) {
        for (var t4, r4, n4, o4 = 0, i4 = 0, a2 = e4.length; i4 < a2; i4++) o4 += e4[i4].length;
        for (n4 = new Uint8Array(o4), i4 = t4 = 0, a2 = e4.length; i4 < a2; i4++) r4 = e4[i4], n4.set(r4, t4), t4 += r4.length;
        return n4;
      } }), i3 = { arraySet: function(e4, t4, r4, n4, o4) {
        for (var i4 = 0; i4 < n4; i4++) e4[o4 + i4] = t4[r4 + i4];
      }, flattenChunks: function(e4) {
        return [].concat.apply([], e4);
      } };
      r3.setTyped = function(e4) {
        e4 ? (r3.Buf8 = Uint8Array, r3.Buf16 = Uint16Array, r3.Buf32 = Int32Array, r3.assign(r3, o3)) : (r3.Buf8 = Array, r3.Buf16 = Array, r3.Buf32 = Array, r3.assign(r3, i3));
      }, r3.setTyped(n3);
    }, "utils/strings.js": function(e3, t3, r3) {
      "use strict";
      var l2 = e3("./common"), o3 = true, i3 = true;
      try {
        String.fromCharCode.apply(null, [0]);
      } catch (e4) {
        o3 = false;
      }
      try {
        String.fromCharCode.apply(null, new Uint8Array(1));
      } catch (e4) {
        i3 = false;
      }
      for (var d2 = new l2.Buf8(256), n3 = 0; n3 < 256; n3++) d2[n3] = 252 <= n3 ? 6 : 248 <= n3 ? 5 : 240 <= n3 ? 4 : 224 <= n3 ? 3 : 192 <= n3 ? 2 : 1;
      function f2(e4, t4) {
        if (t4 < 65537 && (e4.subarray && i3 || !e4.subarray && o3)) return String.fromCharCode.apply(null, l2.shrinkBuf(e4, t4));
        for (var r4 = "", n4 = 0; n4 < t4; n4++) r4 += String.fromCharCode(e4[n4]);
        return r4;
      }
      d2[254] = d2[254] = 1, r3.string2buf = function(e4) {
        for (var t4, r4, n4, o4, i4 = e4.length, a2 = 0, s2 = 0; s2 < i4; s2++) 55296 == (64512 & (r4 = e4.charCodeAt(s2))) && s2 + 1 < i4 && 56320 == (64512 & (n4 = e4.charCodeAt(s2 + 1))) && (r4 = 65536 + (r4 - 55296 << 10) + (n4 - 56320), s2++), a2 += r4 < 128 ? 1 : r4 < 2048 ? 2 : r4 < 65536 ? 3 : 4;
        for (t4 = new l2.Buf8(a2), s2 = o4 = 0; o4 < a2; s2++) 55296 == (64512 & (r4 = e4.charCodeAt(s2))) && s2 + 1 < i4 && 56320 == (64512 & (n4 = e4.charCodeAt(s2 + 1))) && (r4 = 65536 + (r4 - 55296 << 10) + (n4 - 56320), s2++), r4 < 128 ? t4[o4++] = r4 : (r4 < 2048 ? t4[o4++] = 192 | r4 >>> 6 : (r4 < 65536 ? t4[o4++] = 224 | r4 >>> 12 : (t4[o4++] = 240 | r4 >>> 18, t4[o4++] = 128 | r4 >>> 12 & 63), t4[o4++] = 128 | r4 >>> 6 & 63), t4[o4++] = 128 | 63 & r4);
        return t4;
      }, r3.buf2binstring = function(e4) {
        return f2(e4, e4.length);
      }, r3.binstring2buf = function(e4) {
        for (var t4 = new l2.Buf8(e4.length), r4 = 0, n4 = t4.length; r4 < n4; r4++) t4[r4] = e4.charCodeAt(r4);
        return t4;
      }, r3.buf2string = function(e4, t4) {
        for (var r4, n4, o4 = t4 || e4.length, i4 = new Array(2 * o4), a2 = 0, s2 = 0; s2 < o4; ) if ((r4 = e4[s2++]) < 128) i4[a2++] = r4;
        else if (4 < (n4 = d2[r4])) i4[a2++] = 65533, s2 += n4 - 1;
        else {
          for (r4 &= 2 === n4 ? 31 : 3 === n4 ? 15 : 7; 1 < n4 && s2 < o4; ) r4 = r4 << 6 | 63 & e4[s2++], n4--;
          1 < n4 ? i4[a2++] = 65533 : r4 < 65536 ? i4[a2++] = r4 : (r4 -= 65536, i4[a2++] = 55296 | r4 >> 10 & 1023, i4[a2++] = 56320 | 1023 & r4);
        }
        return f2(i4, a2);
      }, r3.utf8border = function(e4, t4) {
        for (var r4 = (t4 = (t4 = t4 || e4.length) > e4.length ? e4.length : t4) - 1; 0 <= r4 && 128 == (192 & e4[r4]); ) r4--;
        return !(r4 < 0) && 0 !== r4 && r4 + d2[e4[r4]] > t4 ? r4 : t4;
      };
    }, "zlib/inflate.js": function(e3, t3, r3) {
      "use strict";
      var B = e3("../utils/common"), I = e3("./adler32"), L = e3("./crc32"), O = e3("./inffast"), z = e3("./inftrees"), F = 0, R = -2, H = 1, n3 = 852, o3 = 592;
      function N(e4) {
        return (e4 >>> 24 & 255) + (e4 >>> 8 & 65280) + ((65280 & e4) << 8) + ((255 & e4) << 24);
      }
      function i3() {
        this.mode = 0, this.last = false, this.wrap = 0, this.havedict = false, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new B.Buf16(320), this.work = new B.Buf16(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0;
      }
      function a2(e4) {
        var t4;
        return e4 && e4.state ? (t4 = e4.state, e4.total_in = e4.total_out = t4.total = 0, e4.msg = "", t4.wrap && (e4.adler = 1 & t4.wrap), t4.mode = H, t4.last = 0, t4.havedict = 0, t4.dmax = 32768, t4.head = null, t4.hold = 0, t4.bits = 0, t4.lencode = t4.lendyn = new B.Buf32(n3), t4.distcode = t4.distdyn = new B.Buf32(o3), t4.sane = 1, t4.back = -1, F) : R;
      }
      function s2(e4) {
        var t4;
        return e4 && e4.state ? ((t4 = e4.state).wsize = 0, t4.whave = 0, t4.wnext = 0, a2(e4)) : R;
      }
      function l2(e4, t4) {
        var r4, n4;
        return !e4 || !e4.state || (n4 = e4.state, t4 < 0 ? (r4 = 0, t4 = -t4) : (r4 = 1 + (t4 >> 4), t4 < 48 && (t4 &= 15)), t4 && (t4 < 8 || 15 < t4)) ? R : (null !== n4.window && n4.wbits !== t4 && (n4.window = null), n4.wrap = r4, n4.wbits = t4, s2(e4));
      }
      function d2(e4, t4) {
        var r4;
        return e4 ? (r4 = new i3(), (e4.state = r4).window = null, (r4 = l2(e4, t4)) !== F && (e4.state = null), r4) : R;
      }
      var W, Z, M = true;
      function D(e4, t4, r4, n4) {
        var o4;
        return null === (e4 = e4.state).window && (e4.wsize = 1 << e4.wbits, e4.wnext = 0, e4.whave = 0, e4.window = new B.Buf8(e4.wsize)), n4 >= e4.wsize ? (B.arraySet(e4.window, t4, r4 - e4.wsize, e4.wsize, 0), e4.wnext = 0, e4.whave = e4.wsize) : (n4 < (o4 = e4.wsize - e4.wnext) && (o4 = n4), B.arraySet(e4.window, t4, r4 - n4, o4, e4.wnext), (n4 -= o4) ? (B.arraySet(e4.window, t4, r4 - n4, n4, 0), e4.wnext = n4, e4.whave = e4.wsize) : (e4.wnext += o4, e4.wnext === e4.wsize && (e4.wnext = 0), e4.whave < e4.wsize && (e4.whave += o4))), 0;
      }
      r3.inflateReset = s2, r3.inflateReset2 = l2, r3.inflateResetKeep = a2, r3.inflateInit = function(e4) {
        return d2(e4, 15);
      }, r3.inflateInit2 = d2, r3.inflate = function(e4, t4) {
        var r4, n4, o4, i4, a3, s3, l3, d3, f2, u2, c2, h2, m2, b2, g2, p2, w2, v, y, k, _, x, S, E, U = 0, A = new B.Buf8(4), C = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        if (!e4 || !e4.state || !e4.output || !e4.input && 0 !== e4.avail_in) return R;
        12 === (r4 = e4.state).mode && (r4.mode = 13), a3 = e4.next_out, o4 = e4.output, l3 = e4.avail_out, i4 = e4.next_in, n4 = e4.input, s3 = e4.avail_in, d3 = r4.hold, f2 = r4.bits, u2 = s3, c2 = l3, x = F;
        e: for (; ; ) switch (r4.mode) {
          case H:
            if (0 === r4.wrap) r4.mode = 13;
            else {
              for (; f2 < 16; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              if (2 & r4.wrap && 35615 === d3) A[r4.check = 0] = 255 & d3, A[1] = d3 >>> 8 & 255, r4.check = L(r4.check, A, 2, 0), f2 = d3 = 0, r4.mode = 2;
              else if (r4.flags = 0, r4.head && (r4.head.done = false), !(1 & r4.wrap) || (((255 & d3) << 8) + (d3 >> 8)) % 31) e4.msg = "incorrect header check", r4.mode = 30;
              else if (8 != (15 & d3)) e4.msg = "unknown compression method", r4.mode = 30;
              else {
                if (f2 -= 4, _ = 8 + (15 & (d3 >>>= 4)), 0 === r4.wbits) r4.wbits = _;
                else if (_ > r4.wbits) {
                  e4.msg = "invalid window size", r4.mode = 30;
                  break;
                }
                r4.dmax = 1 << _, e4.adler = r4.check = 1, r4.mode = 512 & d3 ? 10 : 12, f2 = d3 = 0;
              }
            }
            break;
          case 2:
            for (; f2 < 16; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            if (r4.flags = d3, 8 != (255 & r4.flags)) {
              e4.msg = "unknown compression method", r4.mode = 30;
              break;
            }
            if (57344 & r4.flags) {
              e4.msg = "unknown header flags set", r4.mode = 30;
              break;
            }
            r4.head && (r4.head.text = d3 >> 8 & 1), 512 & r4.flags && (A[0] = 255 & d3, A[1] = d3 >>> 8 & 255, r4.check = L(r4.check, A, 2, 0)), f2 = d3 = 0, r4.mode = 3;
          case 3:
            for (; f2 < 32; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            r4.head && (r4.head.time = d3), 512 & r4.flags && (A[0] = 255 & d3, A[1] = d3 >>> 8 & 255, A[2] = d3 >>> 16 & 255, A[3] = d3 >>> 24 & 255, r4.check = L(r4.check, A, 4, 0)), f2 = d3 = 0, r4.mode = 4;
          case 4:
            for (; f2 < 16; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            r4.head && (r4.head.xflags = 255 & d3, r4.head.os = d3 >> 8), 512 & r4.flags && (A[0] = 255 & d3, A[1] = d3 >>> 8 & 255, r4.check = L(r4.check, A, 2, 0)), f2 = d3 = 0, r4.mode = 5;
          case 5:
            if (1024 & r4.flags) {
              for (; f2 < 16; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              r4.length = d3, r4.head && (r4.head.extra_len = d3), 512 & r4.flags && (A[0] = 255 & d3, A[1] = d3 >>> 8 & 255, r4.check = L(r4.check, A, 2, 0)), f2 = d3 = 0;
            } else r4.head && (r4.head.extra = null);
            r4.mode = 6;
          case 6:
            if (1024 & r4.flags && ((h2 = s3 < (h2 = r4.length) ? s3 : h2) && (r4.head && (_ = r4.head.extra_len - r4.length, r4.head.extra || (r4.head.extra = new Array(r4.head.extra_len)), B.arraySet(r4.head.extra, n4, i4, h2, _)), 512 & r4.flags && (r4.check = L(r4.check, n4, h2, i4)), s3 -= h2, i4 += h2, r4.length -= h2), r4.length)) break e;
            r4.length = 0, r4.mode = 7;
          case 7:
            if (2048 & r4.flags) {
              if (0 === s3) break e;
              for (h2 = 0; _ = n4[i4 + h2++], r4.head && _ && r4.length < 65536 && (r4.head.name += String.fromCharCode(_)), _ && h2 < s3; ) ;
              if (512 & r4.flags && (r4.check = L(r4.check, n4, h2, i4)), s3 -= h2, i4 += h2, _) break e;
            } else r4.head && (r4.head.name = null);
            r4.length = 0, r4.mode = 8;
          case 8:
            if (4096 & r4.flags) {
              if (0 === s3) break e;
              for (h2 = 0; _ = n4[i4 + h2++], r4.head && _ && r4.length < 65536 && (r4.head.comment += String.fromCharCode(_)), _ && h2 < s3; ) ;
              if (512 & r4.flags && (r4.check = L(r4.check, n4, h2, i4)), s3 -= h2, i4 += h2, _) break e;
            } else r4.head && (r4.head.comment = null);
            r4.mode = 9;
          case 9:
            if (512 & r4.flags) {
              for (; f2 < 16; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              if (d3 !== (65535 & r4.check)) {
                e4.msg = "header crc mismatch", r4.mode = 30;
                break;
              }
              f2 = d3 = 0;
            }
            r4.head && (r4.head.hcrc = r4.flags >> 9 & 1, r4.head.done = true), e4.adler = r4.check = 0, r4.mode = 12;
            break;
          case 10:
            for (; f2 < 32; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            e4.adler = r4.check = N(d3), f2 = d3 = 0, r4.mode = 11;
          case 11:
            if (0 === r4.havedict) return e4.next_out = a3, e4.avail_out = l3, e4.next_in = i4, e4.avail_in = s3, r4.hold = d3, r4.bits = f2, 2;
            e4.adler = r4.check = 1, r4.mode = 12;
          case 12:
            if (5 === t4 || 6 === t4) break e;
          case 13:
            if (r4.last) d3 >>>= 7 & f2, f2 -= 7 & f2, r4.mode = 27;
            else {
              for (; f2 < 3; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              switch (r4.last = 1 & d3, --f2, 3 & (d3 >>>= 1)) {
                case 0:
                  r4.mode = 14;
                  break;
                case 1:
                  var T, T = P = void 0, P = r4;
                  if (M) {
                    for (W = new B.Buf32(512), Z = new B.Buf32(32), T = 0; T < 144; ) P.lens[T++] = 8;
                    for (; T < 256; ) P.lens[T++] = 9;
                    for (; T < 280; ) P.lens[T++] = 7;
                    for (; T < 288; ) P.lens[T++] = 8;
                    for (z(1, P.lens, 0, 288, W, 0, P.work, { bits: 9 }), T = 0; T < 32; ) P.lens[T++] = 5;
                    z(2, P.lens, 0, 32, Z, 0, P.work, { bits: 5 }), M = false;
                  }
                  if (P.lencode = W, P.lenbits = 9, P.distcode = Z, P.distbits = 5, r4.mode = 20, 6 !== t4) break;
                  d3 >>>= 2, f2 -= 2;
                  break e;
                case 2:
                  r4.mode = 17;
                  break;
                case 3:
                  e4.msg = "invalid block type", r4.mode = 30;
              }
              d3 >>>= 2, f2 -= 2;
            }
            break;
          case 14:
            for (d3 >>>= 7 & f2, f2 -= 7 & f2; f2 < 32; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            if ((65535 & d3) != (d3 >>> 16 ^ 65535)) {
              e4.msg = "invalid stored block lengths", r4.mode = 30;
              break;
            }
            if (r4.length = 65535 & d3, f2 = d3 = 0, r4.mode = 15, 6 === t4) break e;
          case 15:
            r4.mode = 16;
          case 16:
            if (h2 = r4.length) {
              if (0 === (h2 = l3 < (h2 = s3 < h2 ? s3 : h2) ? l3 : h2)) break e;
              B.arraySet(o4, n4, i4, h2, a3), s3 -= h2, i4 += h2, l3 -= h2, a3 += h2, r4.length -= h2;
            } else r4.mode = 12;
            break;
          case 17:
            for (; f2 < 14; ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            if (r4.nlen = 257 + (31 & d3), d3 >>>= 5, f2 -= 5, r4.ndist = 1 + (31 & d3), d3 >>>= 5, f2 -= 5, r4.ncode = 4 + (15 & d3), d3 >>>= 4, f2 -= 4, 286 < r4.nlen || 30 < r4.ndist) {
              e4.msg = "too many length or distance symbols", r4.mode = 30;
              break;
            }
            r4.have = 0, r4.mode = 18;
          case 18:
            for (; r4.have < r4.ncode; ) {
              for (; f2 < 3; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              r4.lens[C[r4.have++]] = 7 & d3, d3 >>>= 3, f2 -= 3;
            }
            for (; r4.have < 19; ) r4.lens[C[r4.have++]] = 0;
            if (r4.lencode = r4.lendyn, r4.lenbits = 7, S = { bits: r4.lenbits }, x = z(0, r4.lens, 0, 19, r4.lencode, 0, r4.work, S), r4.lenbits = S.bits, x) {
              e4.msg = "invalid code lengths set", r4.mode = 30;
              break;
            }
            r4.have = 0, r4.mode = 19;
          case 19:
            for (; r4.have < r4.nlen + r4.ndist; ) {
              for (; p2 = (U = r4.lencode[d3 & (1 << r4.lenbits) - 1]) >>> 16 & 255, w2 = 65535 & U, !((g2 = U >>> 24) <= f2); ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              if (w2 < 16) d3 >>>= g2, f2 -= g2, r4.lens[r4.have++] = w2;
              else {
                if (16 === w2) {
                  for (E = g2 + 2; f2 < E; ) {
                    if (0 === s3) break e;
                    s3--, d3 += n4[i4++] << f2, f2 += 8;
                  }
                  if (d3 >>>= g2, f2 -= g2, 0 === r4.have) {
                    e4.msg = "invalid bit length repeat", r4.mode = 30;
                    break;
                  }
                  _ = r4.lens[r4.have - 1], h2 = 3 + (3 & d3), d3 >>>= 2, f2 -= 2;
                } else if (17 === w2) {
                  for (E = g2 + 3; f2 < E; ) {
                    if (0 === s3) break e;
                    s3--, d3 += n4[i4++] << f2, f2 += 8;
                  }
                  _ = 0, h2 = 3 + (7 & (d3 >>>= g2)), d3 >>>= 3, f2 = f2 - g2 - 3;
                } else {
                  for (E = g2 + 7; f2 < E; ) {
                    if (0 === s3) break e;
                    s3--, d3 += n4[i4++] << f2, f2 += 8;
                  }
                  _ = 0, h2 = 11 + (127 & (d3 >>>= g2)), d3 >>>= 7, f2 = f2 - g2 - 7;
                }
                if (r4.have + h2 > r4.nlen + r4.ndist) {
                  e4.msg = "invalid bit length repeat", r4.mode = 30;
                  break;
                }
                for (; h2--; ) r4.lens[r4.have++] = _;
              }
            }
            if (30 === r4.mode) break;
            if (0 === r4.lens[256]) {
              e4.msg = "invalid code -- missing end-of-block", r4.mode = 30;
              break;
            }
            if (r4.lenbits = 9, S = { bits: r4.lenbits }, x = z(1, r4.lens, 0, r4.nlen, r4.lencode, 0, r4.work, S), r4.lenbits = S.bits, x) {
              e4.msg = "invalid literal/lengths set", r4.mode = 30;
              break;
            }
            if (r4.distbits = 6, r4.distcode = r4.distdyn, S = { bits: r4.distbits }, x = z(2, r4.lens, r4.nlen, r4.ndist, r4.distcode, 0, r4.work, S), r4.distbits = S.bits, x) {
              e4.msg = "invalid distances set", r4.mode = 30;
              break;
            }
            if (r4.mode = 20, 6 === t4) break e;
          case 20:
            r4.mode = 21;
          case 21:
            if (6 <= s3 && 258 <= l3) {
              e4.next_out = a3, e4.avail_out = l3, e4.next_in = i4, e4.avail_in = s3, r4.hold = d3, r4.bits = f2, O(e4, c2), a3 = e4.next_out, o4 = e4.output, l3 = e4.avail_out, i4 = e4.next_in, n4 = e4.input, s3 = e4.avail_in, d3 = r4.hold, f2 = r4.bits, 12 === r4.mode && (r4.back = -1);
              break;
            }
            for (r4.back = 0; p2 = (U = r4.lencode[d3 & (1 << r4.lenbits) - 1]) >>> 16 & 255, w2 = 65535 & U, !((g2 = U >>> 24) <= f2); ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            if (p2 && 0 == (240 & p2)) {
              for (v = g2, y = p2, k = w2; p2 = (U = r4.lencode[k + ((d3 & (1 << v + y) - 1) >> v)]) >>> 16 & 255, w2 = 65535 & U, !(v + (g2 = U >>> 24) <= f2); ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              d3 >>>= v, f2 -= v, r4.back += v;
            }
            if (d3 >>>= g2, f2 -= g2, r4.back += g2, r4.length = w2, 0 === p2) {
              r4.mode = 26;
              break;
            }
            if (32 & p2) {
              r4.back = -1, r4.mode = 12;
              break;
            }
            if (64 & p2) {
              e4.msg = "invalid literal/length code", r4.mode = 30;
              break;
            }
            r4.extra = 15 & p2, r4.mode = 22;
          case 22:
            if (r4.extra) {
              for (E = r4.extra; f2 < E; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              r4.length += d3 & (1 << r4.extra) - 1, d3 >>>= r4.extra, f2 -= r4.extra, r4.back += r4.extra;
            }
            r4.was = r4.length, r4.mode = 23;
          case 23:
            for (; p2 = (U = r4.distcode[d3 & (1 << r4.distbits) - 1]) >>> 16 & 255, w2 = 65535 & U, !((g2 = U >>> 24) <= f2); ) {
              if (0 === s3) break e;
              s3--, d3 += n4[i4++] << f2, f2 += 8;
            }
            if (0 == (240 & p2)) {
              for (v = g2, y = p2, k = w2; p2 = (U = r4.distcode[k + ((d3 & (1 << v + y) - 1) >> v)]) >>> 16 & 255, w2 = 65535 & U, !(v + (g2 = U >>> 24) <= f2); ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              d3 >>>= v, f2 -= v, r4.back += v;
            }
            if (d3 >>>= g2, f2 -= g2, r4.back += g2, 64 & p2) {
              e4.msg = "invalid distance code", r4.mode = 30;
              break;
            }
            r4.offset = w2, r4.extra = 15 & p2, r4.mode = 24;
          case 24:
            if (r4.extra) {
              for (E = r4.extra; f2 < E; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              r4.offset += d3 & (1 << r4.extra) - 1, d3 >>>= r4.extra, f2 -= r4.extra, r4.back += r4.extra;
            }
            if (r4.offset > r4.dmax) {
              e4.msg = "invalid distance too far back", r4.mode = 30;
              break;
            }
            r4.mode = 25;
          case 25:
            if (0 === l3) break e;
            if (r4.offset > (h2 = c2 - l3)) {
              if ((h2 = r4.offset - h2) > r4.whave && r4.sane) {
                e4.msg = "invalid distance too far back", r4.mode = 30;
                break;
              }
              m2 = h2 > r4.wnext ? (h2 -= r4.wnext, r4.wsize - h2) : r4.wnext - h2, h2 > r4.length && (h2 = r4.length), b2 = r4.window;
            } else b2 = o4, m2 = a3 - r4.offset, h2 = r4.length;
            for (l3 -= h2 = l3 < h2 ? l3 : h2, r4.length -= h2; o4[a3++] = b2[m2++], --h2; ) ;
            0 === r4.length && (r4.mode = 21);
            break;
          case 26:
            if (0 === l3) break e;
            o4[a3++] = r4.length, l3--, r4.mode = 21;
            break;
          case 27:
            if (r4.wrap) {
              for (; f2 < 32; ) {
                if (0 === s3) break e;
                s3--, d3 |= n4[i4++] << f2, f2 += 8;
              }
              if (c2 -= l3, e4.total_out += c2, r4.total += c2, c2 && (e4.adler = r4.check = (r4.flags ? L : I)(r4.check, o4, c2, a3 - c2)), c2 = l3, (r4.flags ? d3 : N(d3)) !== r4.check) {
                e4.msg = "incorrect data check", r4.mode = 30;
                break;
              }
              f2 = d3 = 0;
            }
            r4.mode = 28;
          case 28:
            if (r4.wrap && r4.flags) {
              for (; f2 < 32; ) {
                if (0 === s3) break e;
                s3--, d3 += n4[i4++] << f2, f2 += 8;
              }
              if (d3 !== (4294967295 & r4.total)) {
                e4.msg = "incorrect length check", r4.mode = 30;
                break;
              }
              f2 = d3 = 0;
            }
            r4.mode = 29;
          case 29:
            x = 1;
            break e;
          case 30:
            x = -3;
            break e;
          case 31:
            return -4;
          default:
            return R;
        }
        return e4.next_out = a3, e4.avail_out = l3, e4.next_in = i4, e4.avail_in = s3, r4.hold = d3, r4.bits = f2, (r4.wsize || c2 !== e4.avail_out && r4.mode < 30 && (r4.mode < 27 || 4 !== t4)) && D(e4, e4.output, e4.next_out, c2 - e4.avail_out) ? (r4.mode = 31, -4) : (u2 -= e4.avail_in, c2 -= e4.avail_out, e4.total_in += u2, e4.total_out += c2, r4.total += c2, r4.wrap && c2 && (e4.adler = r4.check = (r4.flags ? L : I)(r4.check, o4, c2, e4.next_out - c2)), e4.data_type = r4.bits + (r4.last ? 64 : 0) + (12 === r4.mode ? 128 : 0) + (20 === r4.mode || 15 === r4.mode ? 256 : 0), (0 == u2 && 0 === c2 || 4 === t4) && x === F ? -5 : x);
      }, r3.inflateEnd = function(e4) {
        var t4;
        return e4 && e4.state ? ((t4 = e4.state).window && (t4.window = null), e4.state = null, F) : R;
      }, r3.inflateGetHeader = function(e4, t4) {
        return e4 && e4.state && 0 != (2 & (e4 = e4.state).wrap) ? ((e4.head = t4).done = false, F) : R;
      }, r3.inflateSetDictionary = function(e4, t4) {
        var r4, n4 = t4.length;
        return !e4 || !e4.state || 0 !== (r4 = e4.state).wrap && 11 !== r4.mode ? R : 11 === r4.mode && I(1, t4, n4, 0) !== r4.check ? -3 : D(e4, t4, n4, n4) ? (r4.mode = 31, -4) : (r4.havedict = 1, F);
      }, r3.inflateInfo = "pako inflate (from Nodeca project)";
    }, "zlib/constants.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = { Z_NO_FLUSH: 0, Z_PARTIAL_FLUSH: 1, Z_SYNC_FLUSH: 2, Z_FULL_FLUSH: 3, Z_FINISH: 4, Z_BLOCK: 5, Z_TREES: 6, Z_OK: 0, Z_STREAM_END: 1, Z_NEED_DICT: 2, Z_ERRNO: -1, Z_STREAM_ERROR: -2, Z_DATA_ERROR: -3, Z_BUF_ERROR: -5, Z_NO_COMPRESSION: 0, Z_BEST_SPEED: 1, Z_BEST_COMPRESSION: 9, Z_DEFAULT_COMPRESSION: -1, Z_FILTERED: 1, Z_HUFFMAN_ONLY: 2, Z_RLE: 3, Z_FIXED: 4, Z_DEFAULT_STRATEGY: 0, Z_BINARY: 0, Z_TEXT: 1, Z_UNKNOWN: 2, Z_DEFLATED: 8 };
    }, "zlib/messages.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = { 2: "need dictionary", 1: "stream end", 0: "", "-1": "file error", "-2": "stream error", "-3": "data error", "-4": "insufficient memory", "-5": "buffer error", "-6": "incompatible version" };
    }, "zlib/zstream.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = function() {
        this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0;
      };
    }, "zlib/gzheader.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = function() {
        this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = false;
      };
    }, "zlib/adler32.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = function(e4, t4, r4, n3) {
        for (var o3 = 65535 & e4 | 0, i3 = e4 >>> 16 & 65535 | 0, a2 = 0; 0 !== r4; ) {
          for (r4 -= a2 = 2e3 < r4 ? 2e3 : r4; i3 = i3 + (o3 = o3 + t4[n3++] | 0) | 0, --a2; ) ;
          o3 %= 65521, i3 %= 65521;
        }
        return o3 | i3 << 16 | 0;
      };
    }, "zlib/crc32.js": function(e3, t3, r3) {
      "use strict";
      var s2 = (function() {
        for (var e4 = [], t4 = 0; t4 < 256; t4++) {
          for (var r4 = t4, n3 = 0; n3 < 8; n3++) r4 = 1 & r4 ? 3988292384 ^ r4 >>> 1 : r4 >>> 1;
          e4[t4] = r4;
        }
        return e4;
      })();
      t3.exports = function(e4, t4, r4, n3) {
        var o3 = s2, i3 = n3 + r4;
        e4 ^= -1;
        for (var a2 = n3; a2 < i3; a2++) e4 = e4 >>> 8 ^ o3[255 & (e4 ^ t4[a2])];
        return -1 ^ e4;
      };
    }, "zlib/inffast.js": function(e3, t3, r3) {
      "use strict";
      t3.exports = function(e4, t4) {
        var r4, n3, o3, i3, a2, s2, l2 = e4.state, d2 = e4.next_in, f2 = e4.input, u2 = d2 + (e4.avail_in - 5), c2 = e4.next_out, h2 = e4.output, m2 = c2 - (t4 - e4.avail_out), b2 = c2 + (e4.avail_out - 257), g2 = l2.dmax, p2 = l2.wsize, w2 = l2.whave, v = l2.wnext, y = l2.window, k = l2.hold, _ = l2.bits, x = l2.lencode, S = l2.distcode, E = (1 << l2.lenbits) - 1, U = (1 << l2.distbits) - 1;
        e: do {
          for (_ < 15 && (k += f2[d2++] << _, _ += 8, k += f2[d2++] << _, _ += 8), r4 = x[k & E]; ; ) {
            if (k >>>= n3 = r4 >>> 24, _ -= n3, 0 == (n3 = r4 >>> 16 & 255)) h2[c2++] = 65535 & r4;
            else {
              if (!(16 & n3)) {
                if (0 == (64 & n3)) {
                  r4 = x[(65535 & r4) + (k & (1 << n3) - 1)];
                  continue;
                }
                if (32 & n3) {
                  l2.mode = 12;
                  break e;
                }
                e4.msg = "invalid literal/length code", l2.mode = 30;
                break e;
              }
              for (o3 = 65535 & r4, (n3 &= 15) && (_ < n3 && (k += f2[d2++] << _, _ += 8), o3 += k & (1 << n3) - 1, k >>>= n3, _ -= n3), _ < 15 && (k += f2[d2++] << _, _ += 8, k += f2[d2++] << _, _ += 8), r4 = S[k & U]; ; ) {
                if (k >>>= n3 = r4 >>> 24, _ -= n3, !(16 & (n3 = r4 >>> 16 & 255))) {
                  if (0 == (64 & n3)) {
                    r4 = S[(65535 & r4) + (k & (1 << n3) - 1)];
                    continue;
                  }
                  e4.msg = "invalid distance code", l2.mode = 30;
                  break e;
                }
                if (i3 = 65535 & r4, _ < (n3 &= 15) && (k += f2[d2++] << _, (_ += 8) < n3 && (k += f2[d2++] << _, _ += 8)), g2 < (i3 += k & (1 << n3) - 1)) {
                  e4.msg = "invalid distance too far back", l2.mode = 30;
                  break e;
                }
                if (k >>>= n3, _ -= n3, (n3 = c2 - m2) < i3) {
                  if (w2 < (n3 = i3 - n3) && l2.sane) {
                    e4.msg = "invalid distance too far back", l2.mode = 30;
                    break e;
                  }
                  if (s2 = y, (a2 = 0) === v) {
                    if (a2 += p2 - n3, n3 < o3) {
                      for (o3 -= n3; h2[c2++] = y[a2++], --n3; ) ;
                      a2 = c2 - i3, s2 = h2;
                    }
                  } else if (v < n3) {
                    if (a2 += p2 + v - n3, (n3 -= v) < o3) {
                      for (o3 -= n3; h2[c2++] = y[a2++], --n3; ) ;
                      if (a2 = 0, v < o3) {
                        for (o3 -= n3 = v; h2[c2++] = y[a2++], --n3; ) ;
                        a2 = c2 - i3, s2 = h2;
                      }
                    }
                  } else if (a2 += v - n3, n3 < o3) {
                    for (o3 -= n3; h2[c2++] = y[a2++], --n3; ) ;
                    a2 = c2 - i3, s2 = h2;
                  }
                  for (; 2 < o3; ) h2[c2++] = s2[a2++], h2[c2++] = s2[a2++], h2[c2++] = s2[a2++], o3 -= 3;
                  o3 && (h2[c2++] = s2[a2++], 1 < o3 && (h2[c2++] = s2[a2++]));
                } else {
                  for (a2 = c2 - i3; h2[c2++] = h2[a2++], h2[c2++] = h2[a2++], h2[c2++] = h2[a2++], 2 < (o3 -= 3); ) ;
                  o3 && (h2[c2++] = h2[a2++], 1 < o3 && (h2[c2++] = h2[a2++]));
                }
                break;
              }
            }
            break;
          }
        } while (d2 < u2 && c2 < b2);
        k &= (1 << (_ -= (o3 = _ >> 3) << 3)) - 1, e4.next_in = d2 -= o3, e4.next_out = c2, e4.avail_in = d2 < u2 ? u2 - d2 + 5 : 5 - (d2 - u2), e4.avail_out = c2 < b2 ? b2 - c2 + 257 : 257 - (c2 - b2), l2.hold = k, l2.bits = _;
      };
    }, "zlib/inftrees.js": function(e3, t3, r3) {
      "use strict";
      var O = e3("../utils/common"), z = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0, 0], F = [16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 72, 78], R = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 0, 0], H = [16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 64, 64];
      t3.exports = function(e4, t4, r4, n3, o3, i3, a2, s2) {
        for (var l2, d2, f2, u2, c2, h2, m2, b2, g2, p2 = s2.bits, w2 = 0, v = 0, y = 0, k = 0, _ = 0, x = 0, S = 0, E = 0, U = 0, A = 0, C = null, T = 0, P = new O.Buf16(16), B = new O.Buf16(16), I = null, L = 0, w2 = 0; w2 <= 15; w2++) P[w2] = 0;
        for (v = 0; v < n3; v++) P[t4[r4 + v]]++;
        for (_ = p2, k = 15; 1 <= k && 0 === P[k]; k--) ;
        if (k < _ && (_ = k), 0 === k) o3[i3++] = 20971520, o3[i3++] = 20971520, s2.bits = 1;
        else {
          for (y = 1; y < k && 0 === P[y]; y++) ;
          for (_ < y && (_ = y), w2 = E = 1; w2 <= 15; w2++) if ((E = (E <<= 1) - P[w2]) < 0) return -1;
          if (0 < E && (0 === e4 || 1 !== k)) return -1;
          for (B[1] = 0, w2 = 1; w2 < 15; w2++) B[w2 + 1] = B[w2] + P[w2];
          for (v = 0; v < n3; v++) 0 !== t4[r4 + v] && (a2[B[t4[r4 + v]]++] = v);
          if (h2 = 0 === e4 ? (C = I = a2, 19) : 1 === e4 ? (C = z, T -= 257, I = F, L -= 257, 256) : (C = R, I = H, -1), w2 = y, c2 = i3, S = v = A = 0, f2 = -1, u2 = (U = 1 << (x = _)) - 1, 1 === e4 && 852 < U || 2 === e4 && 592 < U) return 1;
          for (; ; ) {
            for (g2 = a2[v] < h2 ? (b2 = 0, a2[v]) : a2[v] > h2 ? (b2 = I[L + a2[v]], C[T + a2[v]]) : (b2 = 96, 0), l2 = 1 << (m2 = w2 - S), y = d2 = 1 << x; o3[c2 + (A >> S) + (d2 -= l2)] = m2 << 24 | b2 << 16 | g2 | 0, 0 !== d2; ) ;
            for (l2 = 1 << w2 - 1; A & l2; ) l2 >>= 1;
            if (A = 0 !== l2 ? (A & l2 - 1) + l2 : 0, v++, 0 == --P[w2]) {
              if (w2 === k) break;
              w2 = t4[r4 + a2[v]];
            }
            if (_ < w2 && (A & u2) !== f2) {
              for (c2 += y, E = 1 << (x = w2 - (S = 0 === S ? _ : S)); x + S < k && !((E -= P[x + S]) <= 0); ) x++, E <<= 1;
              if (U += 1 << x, 1 === e4 && 852 < U || 2 === e4 && 592 < U) return 1;
              o3[f2 = A & u2] = _ << 24 | x << 16 | c2 - i3 | 0;
            }
          }
          0 !== A && (o3[c2 + A] = w2 - S << 24 | 64 << 16 | 0), s2.bits = _;
        }
        return 0;
      };
    } };
    for (t2 in r2) r2[t2].folder = t2.substring(0, t2.lastIndexOf("/") + 1);
    function n2(e3, t3) {
      var r3 = t3.match(/^\//) ? null : e3 ? t3.match(/^\.\.?\//) ? o2(e3.folder + t3) : i2(e3, t3) : o2(t3);
      if (r3) return r3.exports || (r3.parent = e3, r3(n2.bind(null, r3), r3, r3.exports = {})), r3.exports;
      throw "module not found: " + t3;
    }
    var o2 = function(e3) {
      var t3 = [];
      return (e3 = e3.split("/").every(function(e4) {
        return ".." == e4 ? t3.pop() : "." == e4 || "" == e4 || t3.push(e4);
      }) ? t3.join("/") : null) ? r2[e3] || r2[e3 + ".js"] || r2[e3 + "/index.js"] : null;
    }, i2 = function(e3, t3) {
      return e3 ? o2(e3.folder + "node_modules/" + t3) || i2(e3.parent, t3) : null;
    };
    return n2(null, e2);
  }, decompress: function(e2) {
    this.exports || (this.exports = this.require("inflate.js"));
    try {
      return this.exports.inflate(e2);
    } catch (e3) {
    }
  }, hasUnityMarker: function(e2) {
    var t2 = 10, r2 = "UnityWeb Compressed Content (gzip)";
    if (t2 > e2.length || 31 != e2[0] || 139 != e2[1]) return false;
    var n2 = e2[3];
    if (4 & n2) {
      if (t2 + 2 > e2.length) return false;
      if ((t2 += 2 + e2[t2] + (e2[t2 + 1] << 8)) > e2.length) return false;
    }
    if (8 & n2) {
      for (; t2 < e2.length && e2[t2]; ) t2++;
      if (t2 + 1 > e2.length) return false;
      t2++;
    }
    return 16 & n2 && String.fromCharCode.apply(null, e2.subarray(t2, t2 + r2.length + 1)) == r2 + "\0";
  } }, br: { hasUnityMarker: function(e2) {
    var t2 = "UnityWeb Compressed Content (brotli)";
    if (!e2.length) return false;
    var r2 = 1 & e2[0] ? 14 & e2[0] ? 4 : 7 : 1, n2 = e2[0] & (1 << r2) - 1, o2 = 1 + (Math.log(t2.length - 1) / Math.log(2) >> 3);
    if (commentOffset = 1 + r2 + 2 + 1 + 2 + (o2 << 3) + 7 >> 3, 17 == n2 || commentOffset > e2.length) return false;
    for (var i2 = n2 + (6 + (o2 << 4) + (t2.length - 1 << 6) << r2), a2 = 0; a2 < commentOffset; a2++, i2 >>>= 8) if (e2[a2] != (255 & i2)) return false;
    return String.fromCharCode.apply(null, e2.subarray(commentOffset, commentOffset + t2.length)) == t2;
  } } };
  function p(t2) {
    m(t2);
    var e2 = b.fetchWithProgress, r2 = b[t2], n2 = /file:\/\//.exec(r2) ? "same-origin" : void 0;
    return e2(b[t2], { method: "GET", companyName: b.companyName, productName: b.productName, productVersion: b.productVersion, control: "no-store", mode: n2, onProgress: function(e3) {
      m(t2, e3);
    } }).then(function(e3) {
      return a2 = e3.parsedBody, s2 = b[t2], new Promise(function(e4, t3) {
        try {
          for (var r3 in g) {
            var n3, o2, i2;
            if (g[r3].hasUnityMarker(a2)) return s2 && console.log('You can reduce startup time if you configure your web server to add "Content-Encoding: ' + r3 + '" response header when serving "' + s2 + '" file.'), (n3 = g[r3]).worker || (o2 = URL.createObjectURL(new Blob(["this.require = ", n3.require.toString(), "; this.decompress = ", n3.decompress.toString(), "; this.onmessage = ", function(e5) {
              e5 = { id: e5.data.id, decompressed: this.decompress(e5.data.compressed) };
              postMessage(e5, e5.decompressed ? [e5.decompressed.buffer] : []);
            }.toString(), "; postMessage({ ready: true });"], { type: "application/javascript" })), n3.worker = new Worker(o2), n3.worker.onmessage = function(e5) {
              e5.data.ready ? URL.revokeObjectURL(o2) : (this.callbacks[e5.data.id](e5.data.decompressed), delete this.callbacks[e5.data.id]);
            }, n3.worker.callbacks = {}, n3.worker.nextCallbackId = 0), i2 = n3.worker.nextCallbackId++, n3.worker.callbacks[i2] = e4, void n3.worker.postMessage({ id: i2, compressed: a2 }, [a2.buffer]);
          }
          e4(a2);
        } catch (e5) {
          t3(e5);
        }
      });
      var a2, s2;
    }).catch(function(e3) {
      var t3 = "Failed to download file " + r2;
      "file:" == location.protocol ? d(t3 + ". Loading web pages via a file:// URL without a web server is not supported by this browser. Please use a local development web server to host Unity content, or use the Unity Build and Run option.", "error") : console.error(t3);
    });
  }
  function w() {
    var t2 = performance.now(), m2 = (Promise.all([p("frameworkUrl").then(function(e3) {
      var s2 = URL.createObjectURL(new Blob([e3], { type: "application/javascript" }));
      return new Promise(function(i2, e4) {
        var a2 = document.createElement("script");
        a2.src = s2, a2.onload = function() {
          if ("undefined" == typeof unityFramework || !unityFramework) {
            var e5, t3 = [["br", "br"], ["gz", "gzip"]];
            for (e5 in t3) {
              var r2, n2 = t3[e5];
              if (b.frameworkUrl.endsWith("." + n2[0])) return r2 = "Unable to parse " + b.frameworkUrl + "!", "file:" == location.protocol ? void d(r2 + " Loading pre-compressed (brotli or gzip) content via a file:// URL without a web server is not supported by this browser. Please use a local development web server to host compressed Unity content, or use the Unity Build and Run option.", "error") : (r2 += ' This can happen if build compression was enabled but web server hosting the content was misconfigured to not serve the file with HTTP Response Header "Content-Encoding: ' + n2[1] + '" present. Check browser Console and Devtools Network tab to debug.', "br" == n2[0] && "http:" == location.protocol && (n2 = -1 != ["localhost", "127.0.0.1"].indexOf(location.hostname) ? "" : "Migrate your server to use HTTPS.", r2 = /Firefox/.test(navigator.userAgent) ? "Unable to parse " + b.frameworkUrl + '!<br>If using custom web server, verify that web server is sending .br files with HTTP Response Header "Content-Encoding: br". Brotli compression may not be supported in Firefox over HTTP connections. ' + n2 + ' See <a href="https://bugzilla.mozilla.org/show_bug.cgi?id=1670675">https://bugzilla.mozilla.org/show_bug.cgi?id=1670675</a> for more information.' : "Unable to parse " + b.frameworkUrl + '!<br>If using custom web server, verify that web server is sending .br files with HTTP Response Header "Content-Encoding: br". Brotli compression may not be supported over HTTP connections. Migrate your server to use HTTPS.'), void d(r2, "error"));
            }
            d("Unable to parse " + b.frameworkUrl + "! The file is corrupt, or compression was misconfigured? (check Content-Encoding HTTP Response Header on web server)", "error");
          }
          var o2 = unityFramework;
          unityFramework = null, a2.onload = null, URL.revokeObjectURL(s2), i2(o2);
        }, a2.onerror = function(e5) {
          d("Unable to load file " + b.frameworkUrl + "! Check that the file exists on the remote server. (also check browser Console and Devtools Network tab to debug)", "error");
        }, document.body.appendChild(a2), b.deinitializers.push(function() {
          document.body.removeChild(a2);
        });
      });
    }), p("codeUrl")]).then(function(e3) {
      b.wasmBinary = e3[1], e3[0](b), b.codeDownloadTimeEnd = performance.now() - t2;
    }), performance.now()), e2 = p("dataUrl");
    b.preRun.push(function() {
      b.addRunDependency("dataUrl"), e2.then(function(t3) {
        var e3 = new TextDecoder("utf-8"), r2 = 0;
        function n2() {
          var e4 = (t3[r2] | t3[r2 + 1] << 8 | t3[r2 + 2] << 16 | t3[r2 + 3] << 24) >>> 0;
          return r2 += 4, e4;
        }
        function o2(e4) {
          if (g.gzip.hasUnityMarker(t3)) throw e4 + '. Failed to parse binary data file, because it is still gzip-compressed and should have been uncompressed by the browser. Web server has likely provided gzip-compressed data without specifying the HTTP Response Header "Content-Encoding: gzip" with it to instruct the browser to decompress it. Please verify your web server hosting configuration.';
          if (g.br.hasUnityMarker(t3)) throw e4 + '. Failed to parse binary data file, because it is still brotli-compressed and should have been uncompressed by the browser. Web server has likely provided brotli-compressed data without specifying the HTTP Response Header "Content-Encoding: br" with it to instruct the browser to decompress it. Please verify your web server hosting configuration.';
          throw e4;
        }
        var i2 = "UnityWebData1.0\0", a2 = e3.decode(t3.subarray(0, i2.length)), s2 = (a2 != i2 && o2('Unknown data format (id="' + a2 + '")'), r2 += i2.length, n2());
        for (r2 + s2 > t3.length && o2("Invalid binary data file header! (pos=" + r2 + ", headerSize=" + s2 + ", file length=" + t3.length + ")"); r2 < s2; ) {
          var l2 = n2(), d2 = n2(), f2 = (l2 + d2 > t3.length && o2("Invalid binary data file size! (offset=" + l2 + ", size=" + d2 + ", file length=" + t3.length + ")"), n2()), u2 = (r2 + f2 > t3.length && o2("Invalid binary data file path name! (pos=" + r2 + ", length=" + f2 + ", file length=" + t3.length + ")"), e3.decode(t3.subarray(r2, r2 + f2)));
          r2 += f2;
          for (var c2 = 0, h2 = u2.indexOf("/", c2) + 1; 0 < h2; c2 = h2, h2 = u2.indexOf("/", c2) + 1) b.FS_createPath(u2.substring(0, c2), u2.substring(c2, h2 - 1), true, true);
          b.FS_createDataFile(u2, null, t3.subarray(l2, l2 + d2), true, true, true);
        }
        b.removeRunDependency("dataUrl"), b.dataUrlLoadEndTime = performance.now() - m2;
      });
    });
  }
  return new Promise(function(e2, t2) {
    var r2;
    b.SystemInfo.hasWebGL ? 1 == b.SystemInfo.hasWebGL ? (r2 = 'Your browser does not support graphics API "WebGL 2" which is required for this content.', "Safari" == b.SystemInfo.browser && parseInt(b.SystemInfo.browserVersion) < 15 && (b.SystemInfo.mobile || 1 < navigator.maxTouchPoints ? r2 += "\nUpgrade to iOS 15 or later." : r2 += "\nUpgrade to Safari 15 or later."), t2(r2)) : b.SystemInfo.hasWasm ? (b.startupErrorHandler = t2, l(0), b.postRun.push(function() {
      l(1), b.WebPlayer.WaitForInitialization().then(function() {
        delete b.startupErrorHandler, e2(c), b.pageStartupTime = performance.now();
      });
    }), b.SystemInfo.hasWebGPU = false, Promise.resolve(false).then(function() {
      w();
    })) : t2("Your browser does not support WebAssembly.") : t2("Your browser does not support WebGL.");
  });
}
