// 13 Dec 2026 patches (applied live in the browser, on whatever version is live):
//  gash-swap v19: Hasna's voice waits for one step toward the open balcony door (stepToDoor), or waitOnFeet s on the
//    footprints while her chapter is the chosen one, or starts at once if you are already at the door (touched the handle).
//  ormeau-gate v18: Hasna only counts as heard once her voice has started (choosing her on the footprints no longer
//    marks her done); Previous/Next chapter signs arrowSize x bigger (editor: further in front of the footprints).
window.GS19_APPLY = function (s) {
  var bad = [];
  var a = "GashSwap.attributes.add('crocWaterY',";
  if (s.split(a).length !== 2) bad.push('attr'); else s = s.replace(a, function () {
    return "GashSwap.attributes.add('stepToDoor', { type: 'number', default: 0.35, title: 'Hasna starts after this step toward the open balcony door (m)' });\n" +
      "GashSwap.attributes.add('waitOnFeet', { type: 'number', default: 30, title: '...or after this long on the footprints (s)' });\n" + a; });
  var i0 = s.indexOf('if (this.startOnDoor'), i1 = i0 < 0 ? -1 : s.indexOf('this._prevDoor = target;', i0);
  var blk = i0 < 0 || i1 < 0 ? '' : s.slice(i0, i1);
  if (!blk || blk.length > 400 || blk.indexOf('_startTrack()') < 0 || blk.indexOf('_viaDoor = true') < 0 || s.indexOf('if (this.startOnDoor', i0 + 5) >= 0) bad.push('door');
  else s = s.slice(0, i0) +
    "if (this.startOnDoor && !this._started && target > 0.5) {\n" +
    "            // v19: the door is open; her voice waits for a step toward it, or waitOnFeet s while her chapter is the chosen one\n" +
    "            var ogs = this.entity.script.ormeauGate, mine = !ogs || (ogs._choice === 'door' && ogs._phase === 'start');\n" +
    "            var cp = this.entity.getPosition(), dp = sun._door ? sun._door.getPosition() : null;\n" +
    "            var dd = dp ? Math.sqrt((cp.x - dp.x) * (cp.x - dp.x) + (cp.z - dp.z) * (cp.z - dp.z)) : 0;\n" +
    "            if (!mine) this._doorOpenAt = undefined;\n" +
    "            else {\n" +
    "                if (this._doorOpenAt === undefined) { this._doorOpenAt = this._time; this._doorOpenDist = dd; }\n" +
    "                if (!dp || dd < 0.8 || dd <= this._doorOpenDist - this.stepToDoor || this._time - this._doorOpenAt >= this.waitOnFeet) {\n" +
    "                    this._startTrack();\n" +
    "                    this._viaDoor = true;\n" +
    "                }\n" +
    "            }\n" +
    "        } else if (!this._started) this._doorOpenAt = undefined;\n        " + s.slice(i1);
  return { ok: !bad.length, bad: bad, src: "// gash-swap.js v19 (13 Dec 2026): Hasna starts on a step toward the balcony door, or after 30 s on the footprints.\n" + s };
};
window.OG18_APPLY = function (s) {
  var bad = [], rep = function (k, a, b) { if (s.split(a).length !== 2) bad.push(k); else s = s.replace(a, function () { return b; }); };
  rep('chdone', "if (c === 'door') return !!(g && g._started) || !!this._markUsed;", "if (c === 'door') return g ? !!g._started : !!this._markUsed;   // v18: heard only once her voice has started");
  rep('attr', "OrmeauGate.attributes.add('arrowSide',", "OrmeauGate.attributes.add('arrowSize', { type: 'number', default: 1.6, title: 'Previous / Next chapter signs: size x' });\nOrmeauGate.attributes.add('arrowSide',");
  rep('lab', "lab.setLocalScale(0.3, 1, 0.075);", "lab.setLocalScale(0.3 * self.arrowSize, 1, 0.075 * self.arrowSize);");
  rep('btn', "b.setLocalScale(0.11, 0.025, 0.11);", "b.setLocalScale(0.11 * this.arrowSize, 0.025, 0.11 * this.arrowSize);");
  rep('lp', "var lp = pos.clone(); lp.y -= 0.12;", "var lp = pos.clone(); lp.y -= 0.12 * this.arrowSize;");
  return { ok: !bad.length, bad: bad, src: "// ormeau-gate.js v18 patch (13 Dec 2026): Hasna counts as heard only once her voice starts; bigger chapter signs.\n" + s };
};
