// ormeau-gate v15 patch (10 Dec 2026) on top of v14 (live). Four cocoa trees again: two by the gate (the one on the
// left, seen from the farm, a little further out) and two in front of you; the cashew and blossoming trees grow
// further back, behind them (6 m). Dogs 4 cm lower (dogDrop). Editor: collieSide 3.0 (1.5 m more to your right).
window.OG_V15_EDITS = [
  ["OrmeauGate.attributes.add('newTreeDist', { type: 'number', default: 3.2,",
   "OrmeauGate.attributes.add('dogDrop', { type: 'number', default: 0.04, title: 'Dogs: lower by (m)' });\nOrmeauGate.attributes.add('newTreeDist', { type: 'number', default: 6.0,"],
  ["            [45, 135, 225, 315].slice(0, 2).forEach(function (ang, i) {",
   "            [45, 135, 225, 315].forEach(function (ang, i) {"],
  ["                var side = i === 0 ? -1 : 1, px = OG_ARCH.pillarX * self.gateScale;\n                var pos = F.P.clone().add(F.r.clone().mulScalar(side * (px + 0.75))).add(F.f.clone().mulScalar(0.7));\n                pos.y = F.fy;\n                holder.setPosition(pos);\n                holder.setEulerAngles(0, Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG + (side > 0 ? 200 : 20), 0);",
   "                var side = i === 0 ? -1 : 1, px = OG_ARCH.pillarX * self.gateScale, fyaw2 = Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG, pos;\n" +
   "                if (i < 2) pos = F.P.clone().add(F.r.clone().mulScalar(side * (px + (side > 0 ? 1.45 : 1.0)))).add(F.f.clone().mulScalar(0.7));   // by the gate\n" +
   "                else { var rad2 = ((i === 2 ? 45 : -45) + fyaw2) * pc.math.DEG_TO_RAD; pos = spot.clone().add(new pc.Vec3(Math.sin(rad2) * self.treeRadius, 0, Math.cos(rad2) * self.treeRadius)); }   // in front of you\n" +
   "                pos.y = F.fy;\n                holder.setPosition(pos);\n                holder.setEulerAngles(0, fyaw2 + (i < 2 ? (side > 0 ? 200 : 20) : 70 * i), 0);"],
  ["    pos.y = F.fy;\n    d.holder.setPosition(pos);\n    d.holder.setEulerAngles(0, Math.atan2(-dir.z, dir.x) * pc.math.RAD_TO_DEG, 0);",
   "    pos.y = F.fy - this.dogDrop;\n    d.holder.setPosition(pos);\n    d.holder.setEulerAngles(0, Math.atan2(-dir.z, dir.x) * pc.math.RAD_TO_DEG, 0);"]
];
window.OG_V15_HEAD = "// ormeau-gate.js v15 patch (10 Dec 2026): four cocoa trees (two by the gate, two in front), cashew and blossoming\n//   trees 6 m out behind them, dogs 4 cm lower. Editor: collieSide 3.0.\n";
window.OG_V15_APPLY = function (src) {
  var bad = [];
  window.OG_V15_EDITS.forEach(function (e, i) { var n = src.split(e[0]).length - 1; if (n !== 1) bad.push(i + ':' + n); else src = src.replace(e[0], function () { return e[1]; }); });
  return { ok: bad.length === 0, bad: bad, src: window.OG_V15_HEAD + src };
};
