// ormeau-gate v13 patch (10 Dec 2026). Applied in the PlayCanvas editor tab to the LIVE ormeau-gate.js
// (another session edits it too, so it is patched in place rather than replaced). Each edit must match exactly once.
// v13: the farm comes in 1.2 m further on (farmBack), so the patch of farm ground behind you, level with your floor,
//      is where you stand; the park gate stays in the farm, so you can look back into the room you came from;
//      the white puppy keeps facing you while it stands close (no turning its back), then turns and runs off.
window.OG_V13_EDITS = [
  ["OrmeauGate.attributes.add('farmYaw', { type: 'number', default: 0, title: 'Farm turn (deg)' });",
   "OrmeauGate.attributes.add('farmYaw', { type: 'number', default: 0, title: 'Farm turn (deg)' });\n" +
   "OrmeauGate.attributes.add('farmBack', { type: 'number', default: 1.2, title: 'Farm: you arrive this far further back in it (m)' });"],
  ["    e.setPosition(F.P.x, py + this.farmDrop, F.P.z);\n    e.setEulerAngles(0, pyaw + this.farmYaw, 0);",
   "    e.setPosition(F.P.x + F.f.x * this.farmBack, py + this.farmDrop, F.P.z + F.f.z * this.farmBack);   // v13\n    e.setEulerAngles(0, pyaw + this.farmYaw, 0);"],
  ["        if (this._gate) this._gate.enabled = false;            // the farm is all around you now\n",
   "        // v13: the park gate stays, so you can look back into the room you came from\n"],
  ["            var d = { holder: holder, model: e, side: side, t0: self._time, wait: 12 };",
   "            var d = { holder: holder, model: e, side: side, t0: self._time, wait: 12, name: name };"],
  ["    d.holder.setPosition(pos);\n    d.holder.setEulerAngles(0, Math.atan2(-dir.z, dir.x) * pc.math.RAD_TO_DEG, 0);\n};",
   "    d.holder.setPosition(pos);\n    d.holder.setEulerAngles(0, Math.atan2(-dir.z, dir.x) * pc.math.RAD_TO_DEG, 0);\n" +
   "    d.basePos = d.holder.getPosition().clone(); d.baseRot = d.holder.getRotation().clone();\n};\n\n" +
   "// v13: the puppy's clip turns it round (its back to you) while it stands close, 11-16 s. Turn it about its own\n" +
   "// root so it keeps facing you, then let it turn and run off. Table: [clip s, facing deg, root x, root z].\n" +
   "var OG_PUPPY = [[10.6,-95,1.21,0.36],[10.8,-96,0.81,0.31],[11.0,-103,0.45,0.24],[11.2,-117,0.19,0.15],[11.4,-148,0.03,0.05],[11.6,168,0.01,-0.07],[11.8,130,0.10,-0.17],[12.0,111,0.22,-0.23],[12.2,99,0.28,-0.24],[12.4,90,0.28,-0.24],[12.6,79,0.28,-0.24],[12.8,70,0.28,-0.24],[13.0,64,0.28,-0.24],[13.2,60,0.28,-0.24],[13.4,56,0.28,-0.24],[13.6,54,0.28,-0.24],[13.8,52,0.28,-0.24],[14.0,50,0.28,-0.24],[14.2,49,0.28,-0.24],[14.4,49,0.28,-0.24],[14.6,48,0.28,-0.24],[14.8,48,0.28,-0.24],[15.0,48,0.28,-0.24],[15.2,47,0.28,-0.24],[15.4,47,0.28,-0.24],[15.6,47,0.28,-0.24],[15.8,55,0.28,-0.24],[16.0,70,0.28,-0.24],[16.2,84,0.33,-0.24],[16.4,86,0.46,-0.22],[16.6,86,0.67,-0.21],[16.8,87,0.88,-0.20],[17.0,87,1.10,-0.19],[17.2,87,1.31,-0.17],[17.4,87,1.53,-0.16]];\n" +
   "OrmeauGate.prototype._puppyFace = function (d) {\n" +
   "    if (d.name !== 'OrmeauDogPuppy' || !d.basePos || !d.model.anim || !d.model.anim.baseLayer) return;\n" +
   "    var t = d.model.anim.baseLayer.activeStateCurrentTime, T = OG_PUPPY;\n" +
   "    if (!(t >= T[0][0] && t <= T[T.length - 1][0])) { if (d.faced) { d.holder.setPosition(d.basePos); d.holder.setRotation(d.baseRot); d.faced = false; } return; }\n" +
   "    var k = Math.min(T.length - 2, Math.floor((t - T[0][0]) / 0.2)), u = (t - T[k][0]) / 0.2;\n" +
   "    var wrap = function (a) { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };\n" +
   "    var clip = T[k][1] + wrap(T[k + 1][1] - T[k][1]) * u, rx = T[k][2] + (T[k + 1][2] - T[k][2]) * u, rz = T[k][3] + (T[k + 1][3] - T[k][3]) * u;\n" +
   "    var sm = function (x) { x = pc.math.clamp(x, 0, 1); return x * x * (3 - 2 * x); };\n" +
   "    var w = sm((t - 10.8) / 0.3) * (1 - sm((t - 16.0) / 0.8));        // how much it keeps facing you\n" +
   "    var th = wrap(-95 - clip) * w;\n" +
   "    var q = new pc.Quat().setFromEulerAngles(0, th, 0), p = new pc.Vec3(rx, 0, rz), pr = q.transformVector(p);\n" +
   "    var off = d.baseRot.transformVector(p.clone().sub(pr));\n" +
   "    d.holder.setPosition(d.basePos.clone().add(off));\n" +
   "    d.holder.setRotation(new pc.Quat().mul2(d.baseRot, q));\n" +
   "    d.faced = true;\n" +
   "};"],
  ["        var d = this._dogs[i];\n        if (d.wait > 0)",
   "        var d = this._dogs[i];\n        this._puppyFace(d);\n        if (d.wait > 0)"]
];
window.OG_V13_HEAD = "// ormeau-gate.js v13 patch (10 Dec 2026): farm 1.2 m further on (farmBack), park gate stays in the farm,\n//   the white puppy keeps facing you while it stands close. Editor: treeRadius 2.6, robinBack -0.098, collieSide 1.5,\n//   cocoaUrl tree-cocoa-v3.glb (pods coloured from Katya's photos), parkUrl OrmeauParkSpotDec2026/park-spot-336k.sog.\n";
window.OG_V13_APPLY = function (src) {
  var bad = [];
  window.OG_V13_EDITS.forEach(function (e, i) { var n = src.split(e[0]).length - 1; if (n !== 1) bad.push(i + ':' + n); else src = src.replace(e[0], function () { return e[1]; }); });
  return { ok: bad.length === 0, bad: bad, src: window.OG_V13_HEAD + src };
};
