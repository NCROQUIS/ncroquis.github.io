const qb_0x1d479f = qb_0x59dd;
(function(_0x4d7cff, _0xc6b4c2) {
  const _0x532b1e = qb_0x59dd, _0xa471ec = _0x4d7cff();
  while (!![]) {
    try {
      const _0x5075dc = parseInt(_0x532b1e(128)) / 1 + -parseInt(_0x532b1e(146)) / 2 + parseInt(_0x532b1e(172)) / 3 + -parseInt(_0x532b1e(124)) / 4 + -parseInt(_0x532b1e(158)) / 5 + parseInt(_0x532b1e(115)) / 6 * (parseInt(_0x532b1e(130)) / 7) + -parseInt(_0x532b1e(133)) / 8;
      if (_0x5075dc === _0xc6b4c2) break;
      else _0xa471ec["push"](_0xa471ec["shift"]());
    } catch (_0x47f97d) {
      _0xa471ec["push"](_0xa471ec["shift"]());
    }
  }
})(qb_0x3caf, 860317);
const RULES_VERSION = "yut-v2", R = { "A": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 0, "E"], "B": [0, 1, 2, 3, 4, 5, 20, 21, 22, 23, 24, 15, 16, 17, 18, 19, 0, "E"], "C": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 25, 26, 22, 27, 28, 0, "E"], "D": [0, 1, 2, 3, 4, 5, 20, 21, 22, 27, 28, 0, "E"] }, ODDS = [[1, 19.4], [2, 38.7], [3, 25.8], [4, 6.05], [5, 6.05], [-1, 3]], NAK_RATE = 0.01, TURN_TIMEOUT = 20, teamOf = (_0x31bf23) => (_0x31bf23 - 1) % 2, nodeOf = (_0x5824a7) => R[_0x5824a7[qb_0x1d479f(112)]][_0x5824a7[qb_0x1d479f(143)]];
function qb_0x3caf() {
  const _0x30de95 = ["BM9Kzq", "ywrK", "BM90ig1VDMuGCgHHC2u", "BM90ihrOCM93ihbOyxnL", "zxzLCNK", "Bw92zq", "zMLUAxnO", "C29YDa", "mtuZmZu1nNruuwDlAW", "BgfZDa", "C2vX", "y2f1z2H0", "mJy3mZKZAxLvz0jx", "yM90", "nte4yMfMBKf3", "zMLUzeLUzgv4", "BwfW", "odu5otmWng9XsNvwra", "AxnjBNrLz2vY", "CMvZDwX0CW", "yxnZAwDU", "C2XVDa", "BM90ihLVDxiGDhvYBG", "C3rHDgu", "Ag9Tzq", "BMfR", "Exv0lxyX", "Awr4", "Aw5JBhvKzxm", "C29Tzq", "nJqYmti2A3r5z1Pz", "DgHYB3DZtgvMDa", "AgfZ", "zNjVBq", "BwLU", "zMLUAxnOzwq", "C3rHCNrLzef0", "Dw5RBM93BIbHy3rPB24", "DgHYB3C", "CMfUzg9T", "ChvZAa", "zM9YrwfJAa", "mJG2nty1whfgve5P", "B3zLCG", "DhLWzq", "BgvUz3rO", "D2LUBMvY", "CM91BMq", "AwXSzwDHBcbTB3zL", "BMnXlwjVyxjKlwf1Dg9WBgf5lxyX", "CgXHEwvYCW", "BM93", "C3bSAwnL", "zg9Uzq", "CMvKDwnL", "CNvSzxnwzxjZAw9U", "mZy2mJy1ogrrs2XKua", "Cgf0Aa", "CgHHC2u", "CgLLy2vZ", "CgfYC2u", "Bwf4", "yM9HCMq", "Aw5KzxHpzG", "C2TPChbLza", "BMnXqxv0B21HDgLVBG", "CM91Dgu", "C3rHy2TLza", "DhvYBG", "otGWmdr1qMnuyLi"];
  qb_0x3caf = function() {
    return _0x30de95;
  };
  return qb_0x3caf();
}
function rollYut() {
  const _0x199606 = qb_0x1d479f;
  if (Math[_0x199606(155)]() < NAK_RATE) return { "nak": !![], "v": 0 };
  const _0x4378ac = ODDS[_0x199606(170)]((_0x120eec, _0x49895f) => _0x120eec + _0x49895f[1], 0);
  let _0x186313 = Math[_0x199606(155)]() * _0x4378ac, _0x30e4e3 = ODDS[0][0];
  for (const [_0x3bdc67, _0x46c565] of ODDS) {
    if ((_0x186313 -= _0x46c565) < 0) {
      _0x30e4e3 = _0x3bdc67;
      break;
    }
  }
  return { "nak": ![], "v": _0x30e4e3 };
}
function walk(_0x403133, _0x593247, _0x366642) {
  const _0xa02011 = R[_0x403133], _0x1228c1 = [];
  for (let _0x56d25c = 1; _0x56d25c <= _0x366642; _0x56d25c++) {
    const _0x3031ff = _0xa02011[_0x593247 + _0x56d25c];
    if (_0x3031ff === void 0 || _0x3031ff === "E") return { "finish": !![], "path": _0x1228c1, "route": _0x403133 };
    _0x1228c1["push"](_0x3031ff);
  }
  return { "finish": ![], "route": _0x403133, "idx": _0x593247 + _0x366642, "node": _0xa02011[_0x593247 + _0x366642], "path": _0x1228c1 };
}
function groupAt(_0x24af97, _0x5003e8, _0x26ac5d) {
  const _0x5a6195 = qb_0x1d479f, _0x4642f4 = [];
  return _0x24af97[_0x5003e8][_0x5a6195(157)]((_0x5166aa, _0x5c2802) => {
    const _0x400aa6 = _0x5a6195;
    if (_0x5166aa["st"] === _0x400aa6(178) && nodeOf(_0x5166aa) === _0x26ac5d) _0x4642f4[_0x400aa6(156)](_0x5c2802);
  }), _0x4642f4;
}
function plan(_0x4fc822, _0x4840b3, _0x11107c, _0x2b0d91) {
  const _0x2afa6f = qb_0x1d479f;
  if (_0x11107c < 0) {
    if (_0x2b0d91 < 0) return null;
    if (!_0x4fc822[_0x4840b3][_0x2afa6f(145)]((_0x81409d) => _0x81409d["st"] === _0x2afa6f(140))) return null;
    return walk("A", 0, _0x2b0d91);
  }
  const _0x3200f1 = _0x4fc822[_0x4840b3][_0x11107c];
  if (!_0x3200f1 || _0x3200f1["st"] !== "board") return null;
  const _0x340d37 = nodeOf(_0x3200f1);
  if (_0x340d37 === 0) {
    if (_0x2b0d91 > 0) return { "finish": !![], "path": [0], "route": _0x3200f1[_0x2afa6f(112)] };
    if (_0x3200f1[_0x2afa6f(143)] === 0) return { "finish": ![], "route": "A", "idx": 19, "node": 19, "path": [19] };
  }
  if (_0x2b0d91 < 0) {
    const _0x27ce45 = _0x3200f1[_0x2afa6f(143)] - 1;
    return { "finish": ![], "route": _0x3200f1[_0x2afa6f(112)], "idx": _0x27ce45, "node": R[_0x3200f1[_0x2afa6f(112)]][_0x27ce45], "path": [R[_0x3200f1[_0x2afa6f(112)]][_0x27ce45]] };
  }
  let _0x392878 = _0x3200f1["route"];
  if (_0x340d37 === 5) _0x392878 = "B";
  else {
    if (_0x340d37 === 10) _0x392878 = "C";
    else {
      if (_0x340d37 === 22) _0x392878 = "D";
    }
  }
  return walk(_0x392878, R[_0x392878][_0x2afa6f(109)](_0x340d37), _0x2b0d91);
}
function units(_0x4a3741, _0x1eebbf) {
  const _0x38b183 = qb_0x1d479f, _0x37a4bf = [], _0x196ec1 = /* @__PURE__ */ new Set();
  if (_0x4a3741[_0x1eebbf][_0x38b183(145)]((_0x4d69b5) => _0x4d69b5["st"] === _0x38b183(140))) _0x37a4bf[_0x38b183(156)](-1);
  return _0x4a3741[_0x1eebbf][_0x38b183(157)]((_0xc5f1d4, _0x170d50) => {
    const _0x495524 = _0x38b183;
    if (_0xc5f1d4["st"] === _0x495524(178)) {
      const _0x1bcb1a = nodeOf(_0xc5f1d4);
      !_0x196ec1[_0x495524(148)](_0x1bcb1a) && (_0x196ec1[_0x495524(117)](_0x1bcb1a), _0x37a4bf[_0x495524(156)](_0x170d50));
    }
  }), _0x37a4bf;
}
function legalMoves(_0x3d73a4, _0x8bde4f) {
  const _0x38d1f7 = qb_0x1d479f, _0x5dbc24 = [], _0x182928 = /* @__PURE__ */ new Set();
  for (const _0x2e9448 of _0x3d73a4[_0x38d1f7(135)]) {
    if (_0x182928[_0x38d1f7(148)](_0x2e9448)) continue;
    _0x182928[_0x38d1f7(117)](_0x2e9448);
    for (const _0x1d0ae4 of units(_0x3d73a4[_0x38d1f7(175)], _0x8bde4f)) {
      const _0x5318ee = plan(_0x3d73a4["pieces"], _0x8bde4f, _0x1d0ae4, _0x2e9448);
      if (_0x5318ee) _0x5dbc24[_0x38d1f7(156)]({ "pi": _0x1d0ae4, "st": _0x2e9448, "pn": _0x5318ee });
    }
  }
  return _0x5dbc24;
}
function qb_0x59dd(_0xb565ce, _0x1162fa) {
  _0xb565ce = _0xb565ce - 109;
  const _0x3caf58 = qb_0x3caf();
  let _0x59dd47 = _0x3caf58[_0xb565ce];
  if (qb_0x59dd["LzmQhf"] === void 0) {
    var _0x57d4d1 = function(_0x4a079a) {
      const _0x5b7e00 = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
      let _0x54211d = "", _0x31bf23 = "";
      for (let _0x5824a7 = 0, _0x4378ac, _0x186313, _0x30e4e3 = 0; _0x186313 = _0x4a079a["charAt"](_0x30e4e3++); ~_0x186313 && (_0x4378ac = _0x5824a7 % 4 ? _0x4378ac * 64 + _0x186313 : _0x186313, _0x5824a7++ % 4) ? _0x54211d += String["fromCharCode"](255 & _0x4378ac >> (-2 * _0x5824a7 & 6)) : 0) {
        _0x186313 = _0x5b7e00["indexOf"](_0x186313);
      }
      for (let _0x120eec = 0, _0x49895f = _0x54211d["length"]; _0x120eec < _0x49895f; _0x120eec++) {
        _0x31bf23 += "%" + ("00" + _0x54211d["charCodeAt"](_0x120eec)["toString"](16))["slice"](-2);
      }
      return decodeURIComponent(_0x31bf23);
    };
    qb_0x59dd["gliKfU"] = _0x57d4d1, qb_0x59dd["KdhqTl"] = {}, qb_0x59dd["LzmQhf"] = !![];
  }
  const _0x3ae43d = _0x3caf58[0];
  qb_0x59dd["qqRUyC"] !== _0x3ae43d && (qb_0x59dd["KdhqTl"] = {}, qb_0x59dd["qqRUyC"] = _0x3ae43d);
  const _0x1dc27e = qb_0x59dd["KdhqTl"][_0xb565ce];
  return _0x1dc27e === void 0 ? (_0x59dd47 = qb_0x59dd["gliKfU"](_0x59dd47), qb_0x59dd["KdhqTl"][_0xb565ce] = _0x59dd47) : _0x59dd47 = _0x1dc27e, _0x59dd47;
}
const fresh = () => [0, 1][qb_0x1d479f(132)](() => [0, 1, 2, 3]["map"](() => ({ "st": "home", "route": "A", "idx": 0 }))), clone = (_0x655098) => JSON[qb_0x1d479f(176)](JSON["stringify"](_0x655098));
function thinkSeconds(_0x4b4b9e) {
  const _0x5e2f9a = qb_0x1d479f, _0x13ce5a = Math[_0x5e2f9a(155)]();
  let _0x4cfa45 = _0x4b4b9e[_0x5e2f9a(174)] === _0x5e2f9a(121) ? 0.9 + _0x13ce5a * 1.6 + Math[_0x5e2f9a(150)](1.2, Math[_0x5e2f9a(177)](0, legalMoves(_0x4b4b9e, teamOf(_0x4b4b9e[_0x5e2f9a(114)]))["length"] - 1) * 0.3) : 0.7 + _0x13ce5a * 1.3;
  if (Math[_0x5e2f9a(155)]() < 0.12) _0x4cfa45 += 1 + Math[_0x5e2f9a(155)]() * 1.5;
  return Math[_0x5e2f9a(163)](_0x4cfa45 * 10) / 10;
}
function automation(_0x130073, _0x461454) {
  const _0x1ecca8 = qb_0x1d479f;
  return { "protocol": _0x130073["players"] > 2 ? "ncq-board-table-autoplay-v1" : _0x1ecca8(165), "startedAt": _0x130073["ncqAutomation"] ? _0x130073[_0x1ecca8(111)][_0x1ecca8(152)] : Date[_0x1ecca8(167)](), "timeoutSeconds": TURN_TIMEOUT, "disconnectSeconds": 15, "delaySeconds": thinkSeconds(_0x130073), "readySeconds": _0x461454 };
}
function nextStep(_0x495394) {
  const _0x32a6dc = qb_0x1d479f;
  if (_0x495394[_0x32a6dc(147)] > 0) {
    _0x495394["phase"] = _0x32a6dc(154);
    return;
  }
  if (_0x495394["results"][_0x32a6dc(161)]) {
    if (legalMoves(_0x495394, teamOf(_0x495394[_0x32a6dc(114)]))[_0x32a6dc(161)]) {
      _0x495394[_0x32a6dc(174)] = _0x32a6dc(121);
      return;
    }
    _0x495394[_0x32a6dc(135)] = [], _0x495394["skipped"] = !![];
  }
  _0x495394[_0x32a6dc(114)] = _0x495394[_0x32a6dc(114)] % _0x495394[_0x32a6dc(166)] + 1, _0x495394["throwsLeft"] = 1, _0x495394[_0x32a6dc(135)] = [], _0x495394[_0x32a6dc(174)] = _0x32a6dc(154);
}
export function initial(_0x31c798) {
  const _0x18e886 = qb_0x1d479f, _0x4392ac = Math[_0x18e886(177)](2, Math["min"](4, Number(_0x31c798 && _0x31c798[_0x18e886(166)]) || 2)) === 4 ? 4 : 2, _0x10e278 = Math[_0x18e886(155)]() < 0.5 ? 1 : 2, _0x131004 = { "rulesVersion": RULES_VERSION, "players": _0x4392ac, "first": _0x10e278, "turn": _0x10e278, "pieces": fresh(), "results": [], "throwsLeft": 1, "phase": _0x18e886(154), "ym": [0, 0], "seq": 0, "last": null, "winner": null, "done": ![] };
  return _0x131004["ncqAutomation"] = automation(_0x131004, 6), _0x131004;
}
export function apply(_0xd6e9cc, _0x5a2914, _0x550de1) {
  const _0x2c2aca = qb_0x1d479f;
  if (_0xd6e9cc[_0x2c2aca(169)] || _0xd6e9cc[_0x2c2aca(162)] != null) throw new Error(_0x2c2aca(151));
  if (_0x5a2914 !== _0xd6e9cc[_0x2c2aca(114)]) throw new Error(_0x2c2aca(138));
  const _0x45d58b = _0x550de1 || {}, _0xdbb9d2 = clone(_0xd6e9cc), _0xd97e52 = teamOf(_0x5a2914);
  _0xdbb9d2[_0x2c2aca(110)] = ![], _0xdbb9d2["seq"] = (_0xdbb9d2["seq"] || 0) + 1;
  let _0x408ca3 = 1.2;
  if (_0x45d58b[_0x2c2aca(160)] === "throw") {
    if (_0xdbb9d2["phase"] !== _0x2c2aca(154) || _0xdbb9d2[_0x2c2aca(147)] <= 0) throw new Error(_0x2c2aca(119));
    const _0x5e5989 = rollYut();
    _0xdbb9d2["throwsLeft"]--, _0x5e5989[_0x2c2aca(141)] ? (_0xdbb9d2[_0x2c2aca(171)] && _0xdbb9d2[_0x2c2aca(171)] !== _0x2c2aca(142) && (_0xdbb9d2[_0x2c2aca(135)] = [], _0xdbb9d2["throwsLeft"] = 0), _0xdbb9d2[_0x2c2aca(125)] = { "kind": _0x2c2aca(154), "seat": _0x5a2914, "nak": !![], "seq": _0xdbb9d2[_0x2c2aca(126)] }) : (_0xdbb9d2[_0x2c2aca(135)][_0x2c2aca(156)](_0x5e5989["v"]), _0x5e5989["v"] >= 4 && (_0xdbb9d2[_0x2c2aca(147)]++, _0xdbb9d2["ym"][_0xd97e52]++), _0xdbb9d2["last"] = { "kind": "throw", "seat": _0x5a2914, "v": _0x5e5989["v"], "seq": _0xdbb9d2["seq"] }), _0x408ca3 = 3, nextStep(_0xdbb9d2);
  } else {
    if (_0x45d58b[_0x2c2aca(160)] === _0x2c2aca(121)) {
      if (_0xdbb9d2[_0x2c2aca(174)] !== _0x2c2aca(121)) throw new Error(_0x2c2aca(118));
      const _0x158d32 = Number(_0x45d58b["st"]), _0x45a808 = Number(_0x45d58b["pi"]), _0x456bb1 = _0xdbb9d2["results"][_0x2c2aca(109)](_0x158d32);
      if (_0x456bb1 < 0 || !Number[_0x2c2aca(134)](_0x45a808) || _0x45a808 < -1 || _0x45a808 > 3) throw new Error("bad move");
      const _0x47579e = plan(_0xdbb9d2[_0x2c2aca(175)], _0xd97e52, _0x45a808, _0x158d32);
      if (!_0x47579e) throw new Error(_0x2c2aca(164));
      let _0x2bf964;
      if (_0x45a808 < 0) {
        const _0x18f1b7 = Number["isInteger"](_0x45d58b["slot"]) && _0xdbb9d2[_0x2c2aca(175)][_0xd97e52][_0x45d58b["slot"]] && _0xdbb9d2["pieces"][_0xd97e52][_0x45d58b[_0x2c2aca(137)]]["st"] === "home" ? _0x45d58b[_0x2c2aca(137)] : _0xdbb9d2["pieces"][_0xd97e52][_0x2c2aca(131)]((_0x457f02) => _0x457f02["st"] === _0x2c2aca(140));
        _0x2bf964 = [_0x18f1b7];
      } else _0x2bf964 = groupAt(_0xdbb9d2[_0x2c2aca(175)], _0xd97e52, nodeOf(_0xdbb9d2[_0x2c2aca(175)][_0xd97e52][_0x45a808]));
      _0xdbb9d2[_0x2c2aca(135)][_0x2c2aca(168)](_0x456bb1, 1);
      const _0x43265f = { "kind": _0x2c2aca(121), "seat": _0x5a2914, "pi": _0x45a808, "st": _0x158d32, "ids": _0x2bf964, "seq": _0xdbb9d2[_0x2c2aca(126)], "finish": !!_0x47579e[_0x2c2aca(122)], "node": _0x47579e["finish"] ? null : _0x47579e[_0x2c2aca(116)], "path": _0x47579e[_0x2c2aca(173)], "caught": [], "stacked": ![] };
      if (_0x47579e["finish"]) _0x2bf964[_0x2c2aca(157)]((_0x2d30c2) => {
        const _0x3273b5 = _0x2c2aca;
        _0xdbb9d2[_0x3273b5(175)][_0xd97e52][_0x2d30c2]["st"] = _0x3273b5(169);
      });
      else {
        const _0x4c453f = groupAt(_0xdbb9d2[_0x2c2aca(175)], _0xd97e52, _0x47579e["node"]);
        _0x43265f[_0x2c2aca(113)] = _0x4c453f["some"]((_0x110ae7) => !_0x2bf964[_0x2c2aca(144)](_0x110ae7)), _0x4c453f["concat"](_0x2bf964)[_0x2c2aca(157)]((_0x5066dd) => {
          const _0x376e4f = _0x2c2aca, _0x2227fa = _0xdbb9d2[_0x376e4f(175)][_0xd97e52][_0x5066dd];
          _0x2227fa["st"] = _0x376e4f(178), _0x2227fa[_0x376e4f(112)] = _0x47579e[_0x376e4f(112)], _0x2227fa["idx"] = _0x47579e[_0x376e4f(143)];
        });
        const _0x1e559d = 1 - _0xd97e52, _0xe3af53 = groupAt(_0xdbb9d2[_0x2c2aca(175)], _0x1e559d, _0x47579e[_0x2c2aca(116)]);
        _0xe3af53[_0x2c2aca(161)] && (_0xe3af53[_0x2c2aca(157)]((_0x44d626) => Object[_0x2c2aca(136)](_0xdbb9d2[_0x2c2aca(175)][_0x1e559d][_0x44d626], { "st": _0x2c2aca(140), "route": "A", "idx": 0 })), _0xdbb9d2[_0x2c2aca(147)]++, _0x43265f[_0x2c2aca(127)] = _0xe3af53);
      }
      _0xdbb9d2[_0x2c2aca(125)] = _0x43265f, _0x408ca3 = 1.2 + 0.25 * _0x47579e[_0x2c2aca(173)]["length"] + (_0x43265f[_0x2c2aca(127)][_0x2c2aca(161)] ? 0.9 : 0);
      if (_0xdbb9d2[_0x2c2aca(175)][_0xd97e52][_0x2c2aca(120)]((_0x187270) => _0x187270["st"] === _0x2c2aca(169))) _0xdbb9d2[_0x2c2aca(162)] = _0xd97e52 + 1, _0xdbb9d2[_0x2c2aca(169)] = !![], _0xdbb9d2[_0x2c2aca(174)] = _0x2c2aca(159), _0xdbb9d2["throwsLeft"] = 0, _0xdbb9d2["results"] = Array[_0x2c2aca(149)]({ "length": _0xdbb9d2[_0x2c2aca(166)] }, (_0x3f676f, _0x5db8ce) => teamOf(_0x5db8ce + 1) === _0xd97e52 ? "win" : "loss");
      else nextStep(_0xdbb9d2);
    } else throw new Error(_0x2c2aca(153));
  }
  return _0xdbb9d2[_0x2c2aca(111)] = automation(_0xdbb9d2, _0x408ca3), _0xdbb9d2;
}
function score(_0x5efaed, _0x308c83, _0x471fe6) {
  const _0x1b04c6 = qb_0x1d479f;
  if (_0x471fe6["pn"][_0x1b04c6(122)]) return 1e3 + (_0x471fe6["pi"] < 0 ? 1 : groupAt(_0x5efaed[_0x1b04c6(175)], _0x308c83, nodeOf(_0x5efaed[_0x1b04c6(175)][_0x308c83][_0x471fe6["pi"]]))[_0x1b04c6(161)]) * 10;
  let _0x447316 = 0;
  const _0x15511b = groupAt(_0x5efaed[_0x1b04c6(175)], 1 - _0x308c83, _0x471fe6["pn"]["node"])["length"];
  if (_0x15511b) _0x447316 += 500 + _0x15511b * 50;
  if (groupAt(_0x5efaed["pieces"], _0x308c83, _0x471fe6["pn"][_0x1b04c6(116)])[_0x1b04c6(161)]) _0x447316 += 30;
  if ([5, 10, 22]["includes"](_0x471fe6["pn"][_0x1b04c6(116)])) _0x447316 += 25;
  return _0x447316 += _0x471fe6["st"] * 5 + (_0x471fe6["pi"] < 0 ? 8 : 0), _0x447316;
}
function autoAction(_0x188b06) {
  const _0x42745e = qb_0x1d479f;
  if (!_0x188b06 || _0x188b06["done"]) return null;
  if (_0x188b06[_0x42745e(174)] === "throw") return { "type": "throw" };
  if (_0x188b06[_0x42745e(174)] === _0x42745e(121)) {
    const _0x315740 = teamOf(_0x188b06[_0x42745e(114)]), _0x26ee71 = legalMoves(_0x188b06, _0x315740);
    if (!_0x26ee71[_0x42745e(161)]) return null;
    return _0x26ee71[_0x42745e(123)]((_0xfa5e8a, _0x5d4d05) => score(_0x188b06, _0x315740, _0x5d4d05) - score(_0x188b06, _0x315740, _0xfa5e8a)), { "type": _0x42745e(121), "pi": _0x26ee71[0]["pi"], "st": _0x26ee71[0]["st"] };
  }
  return null;
}
function threat(_0x142d60, _0x19b50d, _0x5d00f0) {
  const _0x24a738 = qb_0x1d479f;
  let _0x52a41c = 0;
  for (const _0x496584 of units(_0x142d60[_0x24a738(175)], 1 - _0x19b50d)) for (const _0x3476fe of [-1, 1, 2, 3, 4, 5]) {
    const _0x252dbd = plan(_0x142d60[_0x24a738(175)], 1 - _0x19b50d, _0x496584, _0x3476fe);
    if (_0x252dbd && !_0x252dbd[_0x24a738(122)] && _0x252dbd[_0x24a738(116)] === _0x5d00f0) _0x52a41c += _0x3476fe >= 4 ? 0.3 : 1;
  }
  return _0x52a41c;
}
function botAction(_0xd3a334) {
  const _0x48290f = qb_0x1d479f;
  if (!_0xd3a334 || _0xd3a334["done"] || _0xd3a334[_0x48290f(174)] !== _0x48290f(121)) return autoAction(_0xd3a334);
  const _0x3e382b = teamOf(_0xd3a334[_0x48290f(114)]), _0x2a3691 = legalMoves(_0xd3a334, _0x3e382b);
  if (!_0x2a3691[_0x48290f(161)]) return null;
  const _0x4ea1a8 = Number(_0xd3a334[_0x48290f(111)] && _0xd3a334[_0x48290f(111)][_0x48290f(152)]) || 0, _0x49ea10 = 10 + (_0x4ea1a8 + _0xd3a334[_0x48290f(114)] * 37) % 100 * 0.3, _0xc9bf6e = (_0x18cd16) => {
    const _0x56ecb1 = _0x48290f;
    let _0x27490d = score(_0xd3a334, _0x3e382b, _0x18cd16);
    if (!_0x18cd16["pn"][_0x56ecb1(122)]) _0x27490d -= threat(_0xd3a334, _0x3e382b, _0x18cd16["pn"][_0x56ecb1(116)]) * 12;
    if (_0x18cd16["pi"] >= 0) _0x27490d += threat(_0xd3a334, _0x3e382b, nodeOf(_0xd3a334[_0x56ecb1(175)][_0x3e382b][_0x18cd16["pi"]])) * 8;
    return _0x27490d + Math[_0x56ecb1(155)]() * _0x49ea10;
  }, _0x3bb9a8 = _0x2a3691[_0x48290f(132)]((_0x5457c7) => ({ "m": _0x5457c7, "v": _0xc9bf6e(_0x5457c7) }))[_0x48290f(123)]((_0xff59d2, _0x59ebdf) => _0x59ebdf["v"] - _0xff59d2["v"])[0]["m"];
  return { "type": "move", "pi": _0x3bb9a8["pi"], "st": _0x3bb9a8["st"] };
}
const stateOf = (_0x3be590) => _0x3be590 && _0x3be590[qb_0x1d479f(139)] || _0x3be590;
export function automatic(_0x257227, _0x4f0e37) {
  const _0x3e0b43 = qb_0x1d479f;
  return _0x4f0e37 === _0x3e0b43(129) ? botAction(stateOf(_0x257227)) : autoAction(stateOf(_0x257227));
}
export function bot(_0x3bdb3a) {
  return botAction(stateOf(_0x3bdb3a));
}
export function timeout(_0x45a1b4) {
  return autoAction(stateOf(_0x45a1b4));
}
export function view(_0x476f54, _0x44b188) {
  const _0x4a794c = qb_0x1d479f;
  return { "rulesVersion": _0x476f54[_0x4a794c(171)], "players": _0x476f54["players"], "first": _0x476f54["first"], "turn": _0x476f54[_0x4a794c(114)], "pieces": _0x476f54[_0x4a794c(175)], "results": _0x476f54[_0x4a794c(135)], "throwsLeft": _0x476f54[_0x4a794c(147)], "phase": _0x476f54["phase"], "ym": _0x476f54["ym"], "seq": _0x476f54[_0x4a794c(126)], "last": _0x476f54[_0x4a794c(125)], "skipped": !!_0x476f54[_0x4a794c(110)], "winner": _0x476f54[_0x4a794c(162)], "done": _0x476f54[_0x4a794c(169)], "ncqAutomation": _0x476f54[_0x4a794c(111)] };
}
export default { "initial": initial, "apply": apply, "view": view, "bot": bot, "timeout": timeout, "automatic": automatic };
