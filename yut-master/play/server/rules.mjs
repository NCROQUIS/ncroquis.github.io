const qb_0x4fbd5b = qb_0x38b0;
(function(_0x1d10f3, _0x137ba0) {
  const _0x35b589 = qb_0x38b0, _0x5f076c = _0x1d10f3();
  while (!![]) {
    try {
      const _0x2bad80 = parseInt(_0x35b589(242)) / 1 * (parseInt(_0x35b589(252)) / 2) + -parseInt(_0x35b589(289)) / 3 * (-parseInt(_0x35b589(260)) / 4) + parseInt(_0x35b589(249)) / 5 + parseInt(_0x35b589(282)) / 6 * (parseInt(_0x35b589(261)) / 7) + -parseInt(_0x35b589(267)) / 8 * (-parseInt(_0x35b589(253)) / 9) + parseInt(_0x35b589(231)) / 10 + -parseInt(_0x35b589(254)) / 11;
      if (_0x2bad80 === _0x137ba0) break;
      else _0x5f076c["push"](_0x5f076c["shift"]());
    } catch (_0x33e771) {
      _0x5f076c["push"](_0x5f076c["shift"]());
    }
  }
})(qb_0x3302, 351377);
const RULES_VERSION = qb_0x4fbd5b(299), R = { "A": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 0, "E"], "B": [0, 1, 2, 3, 4, 5, 20, 21, 22, 23, 24, 15, 16, 17, 18, 19, 0, "E"], "C": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 25, 26, 22, 27, 28, 0, "E"], "D": [0, 1, 2, 3, 4, 5, 20, 21, 22, 27, 28, 0, "E"] }, ODDS = [[1, 19.4], [2, 38.7], [3, 25.8], [4, 6.05], [5, 6.05], [-1, 3]], NAK_RATE = 0.01, TURN_TIMEOUT = 20, teamOf = (_0x4bb088) => (_0x4bb088 - 1) % 2, nodeOf = (_0x4e2735) => R[_0x4e2735[qb_0x4fbd5b(258)]][_0x4e2735[qb_0x4fbd5b(250)]];
function rollYut() {
  if (Math["random"]() < NAK_RATE) return { "nak": !![], "v": 0 };
  const _0x570661 = ODDS["reduce"]((_0x43809d, _0x5d1f5a) => _0x43809d + _0x5d1f5a[1], 0);
  let _0x45b504 = Math["random"]() * _0x570661, _0x159671 = ODDS[0][0];
  for (const [_0x509341, _0x373f3f] of ODDS) {
    if ((_0x45b504 -= _0x373f3f) < 0) {
      _0x159671 = _0x509341;
      break;
    }
  }
  return { "nak": ![], "v": _0x159671 };
}
function walk(_0x2e7089, _0x6222da, _0x217e1f) {
  const _0x90fc0e = qb_0x4fbd5b, _0x1fcd25 = R[_0x2e7089], _0x1d3432 = [];
  for (let _0x2d562e = 1; _0x2d562e <= _0x217e1f; _0x2d562e++) {
    const _0x1249e2 = _0x1fcd25[_0x6222da + _0x2d562e];
    if (_0x1249e2 === void 0 || _0x1249e2 === "E") return { "finish": !![], "path": _0x1d3432, "route": _0x2e7089 };
    _0x1d3432[_0x90fc0e(279)](_0x1249e2);
  }
  return { "finish": ![], "route": _0x2e7089, "idx": _0x6222da + _0x217e1f, "node": _0x1fcd25[_0x6222da + _0x217e1f], "path": _0x1d3432 };
}
function groupAt(_0x12ecb1, _0x202d03, _0x9fea37) {
  const _0x3a6b63 = qb_0x4fbd5b, _0x1ef777 = [];
  return _0x12ecb1[_0x202d03][_0x3a6b63(296)]((_0x1739e1, _0x3629d2) => {
    const _0x98f3fb = _0x3a6b63;
    if (_0x1739e1["st"] === _0x98f3fb(246) && nodeOf(_0x1739e1) === _0x9fea37) _0x1ef777[_0x98f3fb(279)](_0x3629d2);
  }), _0x1ef777;
}
function plan(_0x473a9a, _0x40a481, _0x3b885f, _0x59877e) {
  const _0x1596a8 = qb_0x4fbd5b;
  if (_0x3b885f < 0) {
    if (_0x59877e < 0) return null;
    if (!_0x473a9a[_0x40a481][_0x1596a8(247)]((_0xa5636f) => _0xa5636f["st"] === _0x1596a8(235))) return null;
    return walk("A", 0, _0x59877e);
  }
  const _0x576c2e = _0x473a9a[_0x40a481][_0x3b885f];
  if (!_0x576c2e || _0x576c2e["st"] !== _0x1596a8(246)) return null;
  const _0x1548a9 = nodeOf(_0x576c2e);
  if (_0x1548a9 === 0) {
    if (_0x59877e > 0) return { "finish": !![], "path": [0], "route": _0x576c2e["route"] };
    if (_0x576c2e["idx"] === 0) return { "finish": ![], "route": "A", "idx": 19, "node": 19, "path": [19] };
  }
  if (_0x59877e < 0) {
    const _0x28d47f = _0x576c2e[_0x1596a8(250)] - 1;
    return { "finish": ![], "route": _0x576c2e[_0x1596a8(258)], "idx": _0x28d47f, "node": R[_0x576c2e[_0x1596a8(258)]][_0x28d47f], "path": [R[_0x576c2e[_0x1596a8(258)]][_0x28d47f]] };
  }
  let _0x1e5800 = _0x576c2e[_0x1596a8(258)];
  if (_0x1548a9 === 5) _0x1e5800 = "B";
  else {
    if (_0x1548a9 === 10) _0x1e5800 = "C";
    else {
      if (_0x1548a9 === 22) _0x1e5800 = "D";
    }
  }
  return walk(_0x1e5800, R[_0x1e5800][_0x1596a8(280)](_0x1548a9), _0x59877e);
}
function units(_0x38819c, _0x3cb111) {
  const _0x5a6265 = qb_0x4fbd5b, _0xe21136 = [], _0x3d57f7 = /* @__PURE__ */ new Set();
  if (_0x38819c[_0x3cb111]["some"]((_0x5e2e2e) => _0x5e2e2e["st"] === _0x5a6265(235))) _0xe21136[_0x5a6265(279)](-1);
  return _0x38819c[_0x3cb111][_0x5a6265(296)]((_0x256894, _0x3aba79) => {
    const _0x47711d = _0x5a6265;
    if (_0x256894["st"] === _0x47711d(246)) {
      const _0x2710e5 = nodeOf(_0x256894);
      !_0x3d57f7[_0x47711d(237)](_0x2710e5) && (_0x3d57f7[_0x47711d(283)](_0x2710e5), _0xe21136[_0x47711d(279)](_0x3aba79));
    }
  }), _0xe21136;
}
function legalMoves(_0x453dce, _0x702e) {
  const _0x33339d = qb_0x4fbd5b, _0x8c5be2 = [], _0x293954 = /* @__PURE__ */ new Set();
  for (const _0x42b848 of _0x453dce[_0x33339d(301)]) {
    if (_0x293954[_0x33339d(237)](_0x42b848)) continue;
    _0x293954["add"](_0x42b848);
    for (const _0x4ceba2 of units(_0x453dce[_0x33339d(244)], _0x702e)) {
      const _0x41ea3c = plan(_0x453dce["pieces"], _0x702e, _0x4ceba2, _0x42b848);
      if (_0x41ea3c) _0x8c5be2[_0x33339d(279)]({ "pi": _0x4ceba2, "st": _0x42b848, "pn": _0x41ea3c });
    }
  }
  return _0x8c5be2;
}
const fresh = () => [0, 1][qb_0x4fbd5b(270)](() => [0, 1, 2, 3][qb_0x4fbd5b(270)](() => ({ "st": qb_0x4fbd5b(235), "route": "A", "idx": 0 }))), clone = (_0x49f457) => JSON[qb_0x4fbd5b(234)](JSON[qb_0x4fbd5b(272)](_0x49f457));
function thinkSeconds(_0x2ec4ea) {
  const _0x177bbb = qb_0x4fbd5b, _0x52cd00 = Math[_0x177bbb(232)]();
  let _0x4ab8fd = _0x2ec4ea["phase"] === "move" ? 0.9 + _0x52cd00 * 1.6 + Math[_0x177bbb(290)](1.2, Math["max"](0, legalMoves(_0x2ec4ea, teamOf(_0x2ec4ea[_0x177bbb(256)]))["length"] - 1) * 0.3) : 0.7 + _0x52cd00 * 1.3;
  if (Math[_0x177bbb(232)]() < 0.12) _0x4ab8fd += 1 + Math[_0x177bbb(232)]() * 1.5;
  return Math["round"](_0x4ab8fd * 10) / 10;
}
function automation(_0x905603, _0x2f2941) {
  const _0x3c9b98 = qb_0x4fbd5b;
  return { "protocol": _0x905603[_0x3c9b98(286)] > 2 ? "ncq-board-table-autoplay-v1" : _0x3c9b98(241), "startedAt": _0x905603[_0x3c9b98(275)] ? _0x905603[_0x3c9b98(275)][_0x3c9b98(257)] : Date[_0x3c9b98(238)](), "timeoutSeconds": TURN_TIMEOUT, "disconnectSeconds": 15, "delaySeconds": thinkSeconds(_0x905603), "readySeconds": _0x2f2941 };
}
function nextStep(_0x4d1ed2) {
  const _0x11741b = qb_0x4fbd5b;
  if (_0x4d1ed2[_0x11741b(278)] > 0) {
    _0x4d1ed2[_0x11741b(276)] = _0x11741b(273);
    return;
  }
  if (_0x4d1ed2[_0x11741b(301)]["length"]) {
    if (legalMoves(_0x4d1ed2, teamOf(_0x4d1ed2["turn"]))[_0x11741b(295)]) {
      _0x4d1ed2["phase"] = "move";
      return;
    }
    _0x4d1ed2[_0x11741b(301)] = [], _0x4d1ed2[_0x11741b(265)] = !![];
  }
  _0x4d1ed2[_0x11741b(256)] = _0x4d1ed2[_0x11741b(256)] % _0x4d1ed2[_0x11741b(286)] + 1, _0x4d1ed2[_0x11741b(278)] = 1, _0x4d1ed2["results"] = [], _0x4d1ed2[_0x11741b(276)] = _0x11741b(273);
}
export function initial(_0x3650e6) {
  const _0x4490b9 = qb_0x4fbd5b, _0x137188 = Math[_0x4490b9(271)](2, Math[_0x4490b9(290)](4, Number(_0x3650e6 && _0x3650e6[_0x4490b9(286)]) || 2)) === 4 ? 4 : 2, _0x5c209a = Math[_0x4490b9(232)]() < 0.5 ? 1 : 2, _0x9bb9da = { "rulesVersion": RULES_VERSION, "players": _0x137188, "first": _0x5c209a, "turn": _0x5c209a, "pieces": fresh(), "results": [], "throwsLeft": 1, "phase": _0x4490b9(273), "ym": [0, 0], "seq": 0, "last": null, "winner": null, "done": ![] };
  return _0x9bb9da[_0x4490b9(275)] = automation(_0x9bb9da, 6), _0x9bb9da;
}
export function apply(_0x49f4d4, _0x29d9b0, _0x559154) {
  const _0x6668c6 = qb_0x4fbd5b;
  if (_0x49f4d4["done"] || _0x49f4d4[_0x6668c6(262)] != null) throw new Error(_0x6668c6(239));
  if (_0x29d9b0 !== _0x49f4d4["turn"]) throw new Error(_0x6668c6(259));
  const _0x20c68b = _0x559154 || {}, _0x4075b6 = clone(_0x49f4d4), _0x3c4b00 = teamOf(_0x29d9b0);
  _0x4075b6["skipped"] = ![], _0x4075b6[_0x6668c6(248)] = (_0x4075b6["seq"] || 0) + 1;
  let _0x543a67 = 1.2;
  if (_0x20c68b["type"] === "throw") {
    if (_0x4075b6[_0x6668c6(276)] !== _0x6668c6(273) || _0x4075b6[_0x6668c6(278)] <= 0) throw new Error(_0x6668c6(268));
    const _0xc5ba6a = rollYut();
    _0x4075b6["throwsLeft"]--, _0xc5ba6a[_0x6668c6(303)] ? (_0x4075b6[_0x6668c6(274)] && _0x4075b6[_0x6668c6(274)] !== _0x6668c6(293) && (_0x4075b6[_0x6668c6(301)] = [], _0x4075b6[_0x6668c6(278)] = 0), _0x4075b6[_0x6668c6(269)] = { "kind": _0x6668c6(273), "seat": _0x29d9b0, "nak": !![], "seq": _0x4075b6["seq"] }) : (_0x4075b6[_0x6668c6(301)][_0x6668c6(279)](_0xc5ba6a["v"]), _0xc5ba6a["v"] >= 4 && (_0x4075b6[_0x6668c6(278)]++, _0x4075b6["ym"][_0x3c4b00]++), _0x4075b6[_0x6668c6(269)] = { "kind": _0x6668c6(273), "seat": _0x29d9b0, "v": _0xc5ba6a["v"], "seq": _0x4075b6["seq"] }), _0x543a67 = 3, nextStep(_0x4075b6);
  } else {
    if (_0x20c68b[_0x6668c6(284)] === _0x6668c6(291)) {
      if (_0x4075b6[_0x6668c6(276)] !== _0x6668c6(291)) throw new Error("not move phase");
      const _0x1f6375 = Number(_0x20c68b["st"]), _0x2e4810 = Number(_0x20c68b["pi"]), _0xa3e33b = _0x4075b6["results"]["indexOf"](_0x1f6375);
      if (_0xa3e33b < 0 || !Number[_0x6668c6(294)](_0x2e4810) || _0x2e4810 < -1 || _0x2e4810 > 3) throw new Error(_0x6668c6(281));
      const _0x44f217 = plan(_0x4075b6["pieces"], _0x3c4b00, _0x2e4810, _0x1f6375);
      if (!_0x44f217) throw new Error(_0x6668c6(240));
      let _0x5b1fef;
      if (_0x2e4810 < 0) {
        const _0x4e7f9f = Number[_0x6668c6(294)](_0x20c68b["slot"]) && _0x4075b6[_0x6668c6(244)][_0x3c4b00][_0x20c68b[_0x6668c6(263)]] && _0x4075b6[_0x6668c6(244)][_0x3c4b00][_0x20c68b[_0x6668c6(263)]]["st"] === "home" ? _0x20c68b["slot"] : _0x4075b6[_0x6668c6(244)][_0x3c4b00][_0x6668c6(302)]((_0x418941) => _0x418941["st"] === _0x6668c6(235));
        _0x5b1fef = [_0x4e7f9f];
      } else _0x5b1fef = groupAt(_0x4075b6[_0x6668c6(244)], _0x3c4b00, nodeOf(_0x4075b6[_0x6668c6(244)][_0x3c4b00][_0x2e4810]));
      _0x4075b6[_0x6668c6(301)]["splice"](_0xa3e33b, 1);
      const _0x517a68 = { "kind": _0x6668c6(291), "seat": _0x29d9b0, "pi": _0x2e4810, "st": _0x1f6375, "ids": _0x5b1fef, "seq": _0x4075b6[_0x6668c6(248)], "finish": !!_0x44f217[_0x6668c6(264)], "node": _0x44f217[_0x6668c6(264)] ? null : _0x44f217[_0x6668c6(266)], "path": _0x44f217[_0x6668c6(255)], "caught": [], "stacked": ![] };
      if (_0x44f217["finish"]) _0x5b1fef["forEach"]((_0x3b6474) => {
        const _0x3e2ba8 = _0x6668c6;
        _0x4075b6[_0x3e2ba8(244)][_0x3c4b00][_0x3b6474]["st"] = _0x3e2ba8(297);
      });
      else {
        const _0xd098f9 = groupAt(_0x4075b6["pieces"], _0x3c4b00, _0x44f217[_0x6668c6(266)]);
        _0x517a68[_0x6668c6(285)] = _0xd098f9["some"]((_0x3cd06c) => !_0x5b1fef["includes"](_0x3cd06c)), _0xd098f9[_0x6668c6(233)](_0x5b1fef)[_0x6668c6(296)]((_0x396aea) => {
          const _0x4bffc0 = _0x6668c6, _0x301c1b = _0x4075b6["pieces"][_0x3c4b00][_0x396aea];
          _0x301c1b["st"] = _0x4bffc0(246), _0x301c1b[_0x4bffc0(258)] = _0x44f217[_0x4bffc0(258)], _0x301c1b[_0x4bffc0(250)] = _0x44f217["idx"];
        });
        const _0x5d8c68 = 1 - _0x3c4b00, _0x199094 = groupAt(_0x4075b6[_0x6668c6(244)], _0x5d8c68, _0x44f217[_0x6668c6(266)]);
        _0x199094[_0x6668c6(295)] && (_0x199094[_0x6668c6(296)]((_0x21918a) => Object[_0x6668c6(288)](_0x4075b6[_0x6668c6(244)][_0x5d8c68][_0x21918a], { "st": _0x6668c6(235), "route": "A", "idx": 0 })), _0x4075b6[_0x6668c6(278)]++, _0x517a68[_0x6668c6(277)] = _0x199094);
      }
      _0x4075b6[_0x6668c6(269)] = _0x517a68, _0x543a67 = 1.2 + 0.25 * _0x44f217["path"][_0x6668c6(295)] + (_0x517a68[_0x6668c6(277)][_0x6668c6(295)] ? 0.9 : 0);
      if (_0x4075b6[_0x6668c6(244)][_0x3c4b00][_0x6668c6(251)]((_0x32b133) => _0x32b133["st"] === _0x6668c6(297))) _0x4075b6["winner"] = _0x3c4b00 + 1, _0x4075b6[_0x6668c6(297)] = !![], _0x4075b6[_0x6668c6(276)] = _0x6668c6(292), _0x4075b6[_0x6668c6(278)] = 0, _0x4075b6["results"] = Array[_0x6668c6(287)]({ "length": _0x4075b6[_0x6668c6(286)] }, (_0x16e7f9, _0x40fc0b) => teamOf(_0x40fc0b + 1) === _0x3c4b00 ? "win" : _0x6668c6(243));
      else nextStep(_0x4075b6);
    } else throw new Error(_0x6668c6(300));
  }
  return _0x4075b6[_0x6668c6(275)] = automation(_0x4075b6, _0x543a67), _0x4075b6;
}
function score(_0x3e99b8, _0x4d1576, _0x5bdbe0) {
  const _0x58e665 = qb_0x4fbd5b;
  if (_0x5bdbe0["pn"][_0x58e665(264)]) return 1e3 + (_0x5bdbe0["pi"] < 0 ? 1 : groupAt(_0x3e99b8[_0x58e665(244)], _0x4d1576, nodeOf(_0x3e99b8[_0x58e665(244)][_0x4d1576][_0x5bdbe0["pi"]]))["length"]) * 10;
  let _0x59a9b1 = 0;
  const _0x4847c5 = groupAt(_0x3e99b8[_0x58e665(244)], 1 - _0x4d1576, _0x5bdbe0["pn"]["node"])[_0x58e665(295)];
  if (_0x4847c5) _0x59a9b1 += 500 + _0x4847c5 * 50;
  if (groupAt(_0x3e99b8[_0x58e665(244)], _0x4d1576, _0x5bdbe0["pn"]["node"])[_0x58e665(295)]) _0x59a9b1 += 30;
  if ([5, 10, 22]["includes"](_0x5bdbe0["pn"][_0x58e665(266)])) _0x59a9b1 += 25;
  return _0x59a9b1 += _0x5bdbe0["st"] * 5 + (_0x5bdbe0["pi"] < 0 ? 8 : 0), _0x59a9b1;
}
function qb_0x3302() {
  const _0x45da07 = ["yM90", "AgfZ", "BM93", "zMLUAxnOzwq", "AwXSzwDHBcbTB3zL", "BMnXlwjVyxjKlwf1Dg9WBgf5lxyX", "m2PiwgrvCq", "Bg9ZCW", "CgLLy2vZ", "C29YDa", "yM9HCMq", "C29Tzq", "C2vX", "mty1mJG5mhPkt0X6tq", "Awr4", "zxzLCNK", "mtaZndy4B3n1vM9T", "odfMAM1dA0y", "mtuYodeWmtnfvNn1CeK", "Cgf0Aa", "DhvYBG", "C3rHCNrLzef0", "CM91Dgu", "BM90ihLVDxiGDhvYBG", "odyWqKPJvejy", "nZDkrhnwvxK", "D2LUBMvY", "C2XVDa", "zMLUAxnO", "C2TPChbLza", "BM9Kzq", "mZm2mtiWB3Pzvg5v", "BM90ihrOCM93ihbOyxnL", "BgfZDa", "BwfW", "Bwf4", "C3rYAw5NAwz5", "DgHYB3C", "CNvSzxnwzxjZAw9U", "BMnXqxv0B21HDgLVBG", "CgHHC2u", "y2f1z2H0", "DgHYB3DZtgvMDa", "ChvZAa", "Aw5KzxHpzG", "yMfKig1VDMu", "mZaYnZe4r2LYu2T0", "ywrK", "DhLWzq", "C3rHy2TLza", "CgXHEwvYCW", "zNjVBq", "yxnZAwDU", "mtuWownOv0zTEa", "BwLU", "Bw92zq", "B3zLCG", "Exv0lxyX", "AxnjBNrLz2vY", "BgvUz3rO", "zM9YrwfJAa", "zg9Uzq", "C3rHDgu", "Exv0lxyY", "Dw5RBM93BIbHy3rPB24", "CMvZDwX0CW", "zMLUzeLUzgv4", "BMfR", "mJeZnte3mgHpuMTmuq", "CMfUzg9T", "y29Uy2f0", "CgfYC2u", "Ag9Tzq"];
  qb_0x3302 = function() {
    return _0x45da07;
  };
  return qb_0x3302();
}
function qb_0x38b0(_0x53de26, _0x2d6426) {
  _0x53de26 = _0x53de26 - 231;
  const _0x330256 = qb_0x3302();
  let _0x38b0fb = _0x330256[_0x53de26];
  if (qb_0x38b0["mKowOW"] === void 0) {
    var _0x2a250e = function(_0x9811b4) {
      const _0x169ee6 = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
      let _0x3c406b = "", _0x4bb088 = "";
      for (let _0x4e2735 = 0, _0x570661, _0x45b504, _0x159671 = 0; _0x45b504 = _0x9811b4["charAt"](_0x159671++); ~_0x45b504 && (_0x570661 = _0x4e2735 % 4 ? _0x570661 * 64 + _0x45b504 : _0x45b504, _0x4e2735++ % 4) ? _0x3c406b += String["fromCharCode"](255 & _0x570661 >> (-2 * _0x4e2735 & 6)) : 0) {
        _0x45b504 = _0x169ee6["indexOf"](_0x45b504);
      }
      for (let _0x43809d = 0, _0x5d1f5a = _0x3c406b["length"]; _0x43809d < _0x5d1f5a; _0x43809d++) {
        _0x4bb088 += "%" + ("00" + _0x3c406b["charCodeAt"](_0x43809d)["toString"](16))["slice"](-2);
      }
      return decodeURIComponent(_0x4bb088);
    };
    qb_0x38b0["mbeWTZ"] = _0x2a250e, qb_0x38b0["HMAryZ"] = {}, qb_0x38b0["mKowOW"] = !![];
  }
  const _0x1031d9 = _0x330256[0];
  qb_0x38b0["ZvvVzl"] !== _0x1031d9 && (qb_0x38b0["HMAryZ"] = {}, qb_0x38b0["ZvvVzl"] = _0x1031d9);
  const _0x2d0225 = qb_0x38b0["HMAryZ"][_0x53de26];
  return _0x2d0225 === void 0 ? (_0x38b0fb = qb_0x38b0["mbeWTZ"](_0x38b0fb), qb_0x38b0["HMAryZ"][_0x53de26] = _0x38b0fb) : _0x38b0fb = _0x2d0225, _0x38b0fb;
}
function autoAction(_0x24849e) {
  const _0x5175ce = qb_0x4fbd5b;
  if (!_0x24849e || _0x24849e[_0x5175ce(297)]) return null;
  if (_0x24849e[_0x5175ce(276)] === _0x5175ce(273)) return { "type": _0x5175ce(273) };
  if (_0x24849e[_0x5175ce(276)] === _0x5175ce(291)) {
    const _0x53762b = teamOf(_0x24849e[_0x5175ce(256)]), _0x63cd79 = legalMoves(_0x24849e, _0x53762b);
    if (!_0x63cd79["length"]) return null;
    return _0x63cd79["sort"]((_0x20ae4d, _0x16aa7d) => score(_0x24849e, _0x53762b, _0x16aa7d) - score(_0x24849e, _0x53762b, _0x20ae4d)), { "type": "move", "pi": _0x63cd79[0]["pi"], "st": _0x63cd79[0]["st"] };
  }
  return null;
}
function threat(_0xdca7a8, _0x4e2449, _0x258755) {
  const _0x2c9531 = qb_0x4fbd5b;
  let _0x23bed5 = 0;
  for (const _0x1edff0 of units(_0xdca7a8["pieces"], 1 - _0x4e2449)) for (const _0x38850b of [-1, 1, 2, 3, 4, 5]) {
    const _0x4cd1c2 = plan(_0xdca7a8[_0x2c9531(244)], 1 - _0x4e2449, _0x1edff0, _0x38850b);
    if (_0x4cd1c2 && !_0x4cd1c2["finish"] && _0x4cd1c2[_0x2c9531(266)] === _0x258755) _0x23bed5 += _0x38850b >= 4 ? 0.3 : 1;
  }
  return _0x23bed5;
}
function botAction(_0x575187) {
  const _0x31cbe8 = qb_0x4fbd5b;
  if (!_0x575187 || _0x575187["done"] || _0x575187[_0x31cbe8(276)] !== _0x31cbe8(291)) return autoAction(_0x575187);
  const _0x2c82cb = teamOf(_0x575187["turn"]), _0x1b7ec2 = legalMoves(_0x575187, _0x2c82cb);
  if (!_0x1b7ec2[_0x31cbe8(295)]) return null;
  const _0x557240 = Number(_0x575187[_0x31cbe8(275)] && _0x575187["ncqAutomation"][_0x31cbe8(257)]) || 0, _0x389319 = 10 + (_0x557240 + _0x575187[_0x31cbe8(256)] * 37) % 100 * 0.3, _0x5218fb = (_0x387060) => {
    const _0x237288 = _0x31cbe8;
    let _0x278a90 = score(_0x575187, _0x2c82cb, _0x387060);
    if (!_0x387060["pn"][_0x237288(264)]) _0x278a90 -= threat(_0x575187, _0x2c82cb, _0x387060["pn"]["node"]) * 12;
    if (_0x387060["pi"] >= 0) _0x278a90 += threat(_0x575187, _0x2c82cb, nodeOf(_0x575187[_0x237288(244)][_0x2c82cb][_0x387060["pi"]])) * 8;
    return _0x278a90 + Math[_0x237288(232)]() * _0x389319;
  }, _0xd85680 = _0x1b7ec2["map"]((_0x40ddbc) => ({ "m": _0x40ddbc, "v": _0x5218fb(_0x40ddbc) }))[_0x31cbe8(245)]((_0x18cf40, _0x2844c5) => _0x2844c5["v"] - _0x18cf40["v"])[0]["m"];
  return { "type": _0x31cbe8(291), "pi": _0xd85680["pi"], "st": _0xd85680["st"] };
}
const stateOf = (_0x4451ea) => _0x4451ea && _0x4451ea[qb_0x4fbd5b(298)] || _0x4451ea;
export function automatic(_0x4d54cd, _0x3b8096) {
  const _0x17dfb0 = qb_0x4fbd5b;
  return _0x3b8096 === _0x17dfb0(236) ? botAction(stateOf(_0x4d54cd)) : autoAction(stateOf(_0x4d54cd));
}
export function bot(_0x2dd1b8) {
  return botAction(stateOf(_0x2dd1b8));
}
export function timeout(_0xdae6e1) {
  return autoAction(stateOf(_0xdae6e1));
}
export function view(_0x1940dd, _0x57af75) {
  const _0x3efb94 = qb_0x4fbd5b;
  return { "rulesVersion": _0x1940dd[_0x3efb94(274)], "players": _0x1940dd[_0x3efb94(286)], "first": _0x1940dd["first"], "turn": _0x1940dd[_0x3efb94(256)], "pieces": _0x1940dd[_0x3efb94(244)], "results": _0x1940dd[_0x3efb94(301)], "throwsLeft": _0x1940dd[_0x3efb94(278)], "phase": _0x1940dd[_0x3efb94(276)], "ym": _0x1940dd["ym"], "seq": _0x1940dd[_0x3efb94(248)], "last": _0x1940dd[_0x3efb94(269)], "skipped": !!_0x1940dd["skipped"], "winner": _0x1940dd[_0x3efb94(262)], "done": _0x1940dd[_0x3efb94(297)], "ncqAutomation": _0x1940dd["ncqAutomation"] };
}
export default { "initial": initial, "apply": apply, "view": view, "bot": bot, "timeout": timeout, "automatic": automatic };
