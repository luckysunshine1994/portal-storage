// 14 Dec 2026 (b): basket scaled from its real (node-transformed) size; chapter signs stay signsGrace s after you step
// off the footprints; Kowther: milk 20 cm off the paper bag, two top forms moved under the left-wall one, more of the
// boat tower's base shown (boatBaseShow); Hasna: third crocodile moved out to the other side so it can be seen.
window.OG19B_APPLY = function (s) {
  var bad = [], rep = function (k, a, b) { if (s.split(a).length !== 2) bad.push(k); else s = s.replace(a, function () { return b; }); };
  rep('attr', "OrmeauGate.attributes.add('basketSize',", "OrmeauGate.attributes.add('signsGrace', { type: 'number', default: 10, title: 'Chapter signs: stay this long after you step off the footprints (s)' });\nOrmeauGate.attributes.add('basketSize',");
  rep('spot', "    return this._spotT > 0.4;\n};", "    if (this._spotT > 0.4) this._spotLastT = this._time;\n    return this._spotT > 0.4 || (this._spotLastT !== undefined && this._time - this._spotLastT < this.signsGrace);\n};");
  rep('bbox', "e.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { var b = mi.mesh.aabb; mn.min(b.getMin()); mx.max(b.getMax()); }); });",
    "holder.syncHierarchy(); e.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { var b = new pc.BoundingBox(); b.setFromTransformedAabb(mi.mesh.aabb, mi.node.getWorldTransform()); mn.min(b.getMin()); mx.max(b.getMax()); }); });   // v19b: real size (the model's own nodes are scaled)");
  return { ok: !bad.length, bad: bad, src: s.replace(/^\/\/ ormeau-gate\.js v19 patch/, '// ormeau-gate.js v19b patch (14 Dec 2026): signs stay 10 s off the footprints, basket real size.\n// ormeau-gate.js v19 patch') };
};
window.KH87B_APPLY = function (s) {
  var bad = [], rep = function (k, a, b) { if (s.split(a).length !== 2) bad.push(k); else s = s.replace(a, function () { return b; }); };
  rep('milk', "milkB1: [0.08, 0.88, -1.5, 0] };", "milkB1: [-0.12, 0.89, -1.52, 0] };   // v8.7b: 20 cm off the paper bag");
  rep('f5', "[-1.3, 2.4, 1.0, -3, 'c', 0.18]", "[1.1, 0.75, 0.8, -3, 'l']");
  rep('f10', "[1.95, 2.75, 0.8, -4, 'c', 0.18],", "[0.35, 1.05, 0.8, 4, 'l'],");
  rep('attr', "KowtherHome.attributes.add('boatTowerScale',", "KowtherHome.attributes.add('boatBaseShow', { type: 'number', default: 2.6, title: 'Boat tower: show this much of its base below the floor line (m)' });\nKowtherHome.attributes.add('boatTowerScale',");
  rep('tower', "self['_' + key] = { state: 'on', entity: e, mats: mats, floor: F.fy - self.towerDrop, h: self.towerHeight * hs };",
    "var bs = key === 'boat' ? self.boatBaseShow : 0;   // v8.7b: more of the boat tower's base\n        self['_' + key] = { state: 'on', entity: e, mats: mats, floor: F.fy - self.towerDrop - bs, h: self.towerHeight * hs + bs };");
  return { ok: !bad.length, bad: bad, src: s.replace(/^\/\/ kowther-home\.js v8\.7 patch/, '// kowther-home.js v8.7b (14 Dec 2026): milk off the bag, top forms under the left one, more boat-tower base.\n// kowther-home.js v8.7 patch') };
};
window.GS192_APPLY = function (s) {
  var a = "[1.0, -4.0, 0.85, 2.4, 3.3]";
  if (s.split(a).length !== 2) return { ok: false, bad: ['croc3'] };
  return { ok: true, bad: [], src: "// gash-swap.js v19.2 (14 Dec 2026): third crocodile out to the other side of the first, where it can be seen.\n" + s.replace(a, "[2.4, 1.0, 0.85, 2.4, 3.3]") };
};
