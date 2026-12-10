// ormeau-gate v16 patch (10 Dec 2026) on top of v15. A wider ring of trees around you: the two front cocoa trees move
// out to the sides (75 deg), the cashew and blossoming trees appear in the gaps between them (25 deg), all at the same
// distance (editor: treeRadius 4.5, newTreeDist 4.5). Gate trees unchanged.
window.OG_V16_EDITS = [
  ["(i === 2 ? 45 : -45)", "(i === 2 ? 75 : -75)"],
  ["[[this.cashewUrl, 40, this.cueCashew,", "[[this.cashewUrl, 25, this.cueCashew,"],
  ["[this.colaUrl, -40, this.cueCola,", "[this.colaUrl, -25, this.cueCola,"]
];
window.OG_V16_HEAD = "// ormeau-gate.js v16 patch (10 Dec 2026): ring of six trees: front cocoa at +-75 deg, cashew/blossoming at +-25 deg.\n";
window.OG_V16_APPLY = function (src) {
  var bad = [];
  window.OG_V16_EDITS.forEach(function (e, i) { var n = src.split(e[0]).length - 1; if (n !== 1) bad.push(i + ':' + n); else src = src.replace(e[0], function () { return e[1]; }); });
  return { ok: bad.length === 0, bad: bad, src: window.OG_V16_HEAD + src };
};
