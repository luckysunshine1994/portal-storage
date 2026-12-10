// ormeau-gate v14 patch (10 Dec 2026), applied in the editor tab to the LIVE ormeau-gate.js (on top of v13).
// v14: the two cocoa trees stand by the gate, hanging over it; a cashew tree grows in front of you on "cashew"
//      (voice 2, 50.7 s) and a blossoming cacao tree on "bitter cola" (57 s). Editor: farmDrop -1.4 (ground 30 cm up),
//      crestHeight -0.3 (the seahorses 30 cm lower).
window.OG_V14_EDITS = [
  ["OrmeauGate.attributes.add('farmBack',",
   "OrmeauGate.attributes.add('cashewUrl', { type: 'string', default: OG_GH + 'props/tayo/tree-cashew.glb', title: 'Cashew tree (grows on \"cashew\")' });\n" +
   "OrmeauGate.attributes.add('colaUrl', { type: 'string', default: OG_GH + 'props/tayo/tree-cacao-blossom.glb', title: 'Blossoming tree (grows on \"bitter cola\")' });\n" +
   "OrmeauGate.attributes.add('cueCashew', { type: 'number', default: 50.6, title: 'Cashew tree grows (voice 2 s)' });\n" +
   "OrmeauGate.attributes.add('cueCola', { type: 'number', default: 57.0, title: 'Blossoming tree grows (voice 2 s)' });\n" +
   "OrmeauGate.attributes.add('newTreeDist', { type: 'number', default: 3.2, title: 'Cashew / blossoming tree: distance in front of you (m)' });\n" +
   "OrmeauGate.attributes.add('farmBack',"],
  ["        this._loadGlb('OrmeauCocoaTree', this.cocoaUrl, function (a) {\n            [45, 135, 225, 315].forEach(function (ang, i) {",
   "        // v14: the two cocoa trees by the gate (hanging over it); cashew and blossoming trees in front, on their words\n" +
   "        var fyaw = Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG;\n" +
   "        [[this.cashewUrl, 40, this.cueCashew, 3.2 / 0.682, 0.341, 'Cashew'], [this.colaUrl, -40, this.cueCola, 3.4, 0.5, 'Cola']].forEach(function (T, k) {\n" +
   "            self._loadGlb('OrmeauTree' + T[5], T[0], function (a) {\n" +
   "                var e = a.resource.instantiateRenderEntity();\n" +
   "                e.setLocalPosition(0, T[4], 0);\n" +
   "                var holder = new pc.Entity('OrmeauTree' + T[5]);\n" +
   "                holder.addChild(e); self.app.root.addChild(holder);\n" +
   "                self._toLayer(e, true); self._selfLight(e, 0.45); self._stencilKey = null;\n" +
   "                var rad = (T[1] + fyaw) * pc.math.DEG_TO_RAD;\n" +
   "                var pos = spot.clone().add(new pc.Vec3(Math.sin(rad) * self.newTreeDist, 0, Math.cos(rad) * self.newTreeDist)); pos.y = F.fy;\n" +
   "                holder.setPosition(pos); holder.setEulerAngles(0, fyaw + 60 * k, 0);\n" +
   "                holder.setLocalScale(0.001, 0.001, 0.001); holder.enabled = false;\n" +
   "                self._trees.push({ holder: holder, model: e, scale: T[3], at: T[2] });\n" +
   "            });\n" +
   "        });\n" +
   "        this._loadGlb('OrmeauCocoaTree', this.cocoaUrl, function (a) {\n            [45, 135, 225, 315].slice(0, 2).forEach(function (ang, i) {"],
  ["                var rad = (ang + Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG) * pc.math.DEG_TO_RAD;\n                var R = self.treeRadius * (0.92 + 0.16 * ((i * 37) % 10) / 10);\n                var pos = spot.clone().add(new pc.Vec3(Math.sin(rad) * R, 0, Math.cos(rad) * R));\n                pos.y = F.fy;\n                holder.setPosition(pos);\n                holder.setEulerAngles(0, ang * 1.7 + 20 * i, 0);",
   "                var side = i === 0 ? -1 : 1, px = OG_ARCH.pillarX * self.gateScale;\n                var pos = F.P.clone().add(F.r.clone().mulScalar(side * (px + 0.75))).add(F.f.clone().mulScalar(0.7));\n                pos.y = F.fy;\n                holder.setPosition(pos);\n                holder.setEulerAngles(0, Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG + (side > 0 ? 200 : 20), 0);"],
  ["                self._trees.push({ holder: holder, model: e, scale: 0.9 + 0.2 * (i % 2) });",
   "                self._trees.push({ holder: holder, model: e, scale: 0.95 + 0.1 * i, at: self.treesAt });"],
  ["    if (!this._trees || t < this.treesAt) return;\n    var g = pc.math.clamp((t - this.treesAt) / Math.max(this.treeGrow, 0.3), 0, 1);\n    g = 1 - Math.pow(1 - g, 3);                           // grows quickly, settles slowly\n    for (var i = 0; i < this._trees.length; i++) {\n        var h = this._trees[i].holder, s = Math.max(0.001, g) * this._trees[i].scale;",
   "    if (!this._trees) return;\n    for (var i = 0; i < this._trees.length; i++) {\n        var at = this._trees[i].at !== undefined ? this._trees[i].at : this.treesAt;\n        if (t < at) continue;\n        var g = pc.math.clamp((t - at) / Math.max(this.treeGrow, 0.3), 0, 1);\n        g = 1 - Math.pow(1 - g, 3);                       // grows quickly, settles slowly\n        var h = this._trees[i].holder, s = Math.max(0.001, g) * this._trees[i].scale;"]
];
window.OG_V14_HEAD = "// ormeau-gate.js v14 patch (10 Dec 2026): cocoa trees by the gate; cashew tree on \"cashew\", blossoming tree on\n//   \"bitter cola\" (props/tayo/tree-cashew.glb, tree-cacao-blossom.glb). Editor: farmDrop -1.4, crestHeight -0.3.\n";
window.OG_V14_APPLY = function (src) {
  var bad = [];
  window.OG_V14_EDITS.forEach(function (e, i) { var n = src.split(e[0]).length - 1; if (n !== 1) bad.push(i + ':' + n); else src = src.replace(e[0], function () { return e[1]; }); });
  return { ok: bad.length === 0, bad: bad, src: window.OG_V14_HEAD + src };
};
