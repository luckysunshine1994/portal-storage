// 14 Dec 2026 patches, applied live in the browser on whatever version is live.
//  ormeau-gate v19: chapter signs only while you stand on the footprints; HD picnic basket (.glb) 40 cm toward the gate;
//    collie kept on the ground (lowest bone on the floor); front cocoa trees frontTreeRaise higher; a big countdown
//    number in the headset until the welcome starts.
//  kowther-home v8.7: forms near the door moved onto the curtains in front; curtain forms set back onto the curtains;
//    the food on the bed evaporates when you touch it.
//  gash-swap v19.1: the far crocodile's own extra depth -0.3 -> -0.1 (all three go down with crocWaterY).
window.OG19_APPLY = function (s) {
  var bad = [], rep = function (k, a, b) { if (s.split(a).length !== 2) bad.push(k); else s = s.replace(a, function () { return b; }); };
  rep('attr', "OrmeauGate.attributes.add('dogDrop',",
    "OrmeauGate.attributes.add('basketSize', { type: 'number', default: 0.45, title: 'Basket (3D model): widest side (m)' });\n" +
    "OrmeauGate.attributes.add('basketTowardGate', { type: 'number', default: 0.4, title: 'Basket: along the bench toward the gate (m)' });\n" +
    "OrmeauGate.attributes.add('dogGround', { type: 'boolean', default: true, title: 'Keep the collie on the ground (its lowest paw on the floor)' });\n" +
    "OrmeauGate.attributes.add('frontTreeRaise', { type: 'number', default: 0.4, title: 'Front cocoa trees: raise (m)' });\n" +
    "OrmeauGate.attributes.add('countdown', { type: 'boolean', default: true, title: 'Big countdown number in the headset until the welcome starts' });\n" +
    "OrmeauGate.attributes.add('dogDrop',");
  // signs only on the footprints
  var u = s.indexOf('OrmeauGate.prototype._updateArrows'), m = u < 0 ? -1 : s.indexOf('var mid = ', u), e = m < 0 ? -1 : s.indexOf('\n', m);
  if (u < 0 || m < 0 || m - u > 600) bad.push('arrows'); else s = s.slice(0, e) + "\n    if (!this._onSpotFor(dt)) { show = false; mid = false; }   // v19: only while you stand on the footprints" + s.slice(e);
  // front cocoa trees higher
  var re = /pos\.y = F\.fy;(\s*holder\.setPosition\(pos\);\s*holder\.setEulerAngles\(0, fyaw2)/;
  if (!re.test(s)) bad.push('trees'); else s = s.replace(re, "pos.y = F.fy + (i >= 2 ? self.frontTreeRaise : 0);$1");
  s += "\n" + OG19_EXTRA;
  return { ok: !bad.length, bad: bad, src: "// ormeau-gate.js v19 patch (14 Dec 2026): signs only on the footprints, HD basket, collie on the ground, front trees up, countdown.\n" + s };
};
var OG19_EXTRA = [
"// ---- v19 (14 Dec 2026) ----",
"OrmeauGate.prototype._onSpotFor = function (dt) {",
"    var F = this._frame(), e = this.entity.getPosition(), d = Math.sqrt((e.x - F.S.x) * (e.x - F.S.x) + (e.z - F.S.z) * (e.z - F.S.z));",
"    var r = (this.footprintRadius || 0.35) + 0.12;",
"    this._spotT = d < r ? (this._spotT || 0) + (dt || 0) : 0;",
"    return this._spotT > 0.4;",
"};",
"// the picnic basket as a sharp 3D model when basketUrl is a .glb (the splat version stays for .sog)",
"OrmeauGate.prototype._updateBasket = (function (orig) { return function (t) {",
"    if (!/\\.glb($|\\?)/i.test(this.basketUrl || '')) return orig.apply(this, arguments);",
"    var pk = this._park, self = this;",
"    if (!this._basket && t >= this.basketAt - 3 && pk && pk.benchW) {",
"        this._basket = { ready: false, shown: false, gone: false };",
"        var B = pk.benchW, fw = pk.benchFrontW, al = pk.benchAlongW || new pc.Vec3().cross(fw, pc.Vec3.UP);",
"        var pos = B.clone().add(al.clone().mulScalar(this.basketSpot.x)).add(pc.Vec3.UP.clone().mulScalar(this.basketSpot.y)).add(fw.clone().mulScalar(-this.basketSpot.z));",
"        var F = this._frame(), sg = (F.P.x - B.x) * al.x + (F.P.z - B.z) * al.z;   // which way along the bench is the gate",
"        pos.add(al.clone().normalize().mulScalar((sg >= 0 ? 1 : -1) * this.basketTowardGate));",
"        var yaw = Math.atan2(fw.x, fw.z) * pc.math.RAD_TO_DEG + 18;",
"        this._loadGlb('ormeauBasketHd', this.basketUrl, function (a) {",
"            var holder = new pc.Entity('OrmeauPicnicBasketHd'), e = a.resource.instantiateRenderEntity();",
"            holder.addChild(e); self.app.root.addChild(holder);",
"            var mn = new pc.Vec3(Infinity, Infinity, Infinity), mx = new pc.Vec3(-Infinity, -Infinity, -Infinity);",
"            e.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { var b = mi.mesh.aabb; mn.min(b.getMin()); mx.max(b.getMax()); }); });",
"            var k = self.basketSize / Math.max(mx.x - mn.x, mx.z - mn.z, 1e-3);",
"            e.setLocalScale(k, k, k);",
"            e.setLocalPosition(-(mn.x + mx.x) / 2 * k, -mn.y * k, -(mn.z + mx.z) / 2 * k);",
"            holder.setPosition(pos); holder.setEulerAngles(0, yaw, 0);",
"            self._toLayer(e, true); self._selfLight(e, 0.45); self._stencilKey = null;",
"            OtsFx._showRenders(e, false);",
"            self._basket.e = holder; self._basket.model = e; self._basket.ready = true;",
"        });",
"    }",
"    var b = this._basket;",
"    if (!b || !b.ready || b.gone) return;",
"    var rel = t - this.basketAt;",
"    if (!b.shown && rel >= 0) { b.shown = true; OtsFx.ghostIn(this.app, b.model, { count: 700, size: 0.006, layer: this._layer, stencil: this._fxStencil(), duration: 1.6, seed: 77 }); }",
"    if (b.shown && (rel >= this.basketFor || this._farmBurnT !== undefined)) {",
"        b.gone = true;",
"        OtsFx.ghostOut(this.app, b.model, { count: 700, size: 0.006, scatter: 0.4, rise: 0.5, layer: this._layer, stencil: this._fxStencil(), duration: 1.8, seed: 78 });",
"        var h = b.e; setTimeout(function () { try { h.destroy(); } catch (err) { } }, 2200);",
"    }",
"}; })(OrmeauGate.prototype._updateBasket);",
"OrmeauGate.prototype.update = (function (orig) { return function (dt) {",
"    var r = orig.apply(this, arguments);",
"    try { this._groundDogs(dt); this._countdownTick(); } catch (err) { if (!this._v19err) { this._v19err = true; console.error('ormeauGate v19:', err); } }",
"    return r;",
"}; })(OrmeauGate.prototype.update);",
"// the collie's run clip lifts her off the road: keep her lowest bone on the floor",
"OrmeauGate.prototype._groundDogs = function (dt) {",
"    if (!this.dogGround || !this._dogs) return;",
"    var floor = this._frame().fy - (this.dogDrop || 0);",
"    this._dogs.forEach(function (d) {",
"        if (d.name !== 'OrmeauDogCollie' || !d.model || !d.holder) return;",
"        if (!d.bones) { var bs = []; d.model.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { if (mi.skinInstance) bs = bs.concat(mi.skinInstance.bones); }); }); d.bones = bs; d.off = 0; }",
"        if (!d.bones.length) return;",
"        var lo = Infinity; for (var i = 0; i < d.bones.length; i++) { var y = d.bones[i].getPosition().y; if (y < lo) lo = y; }",
"        var hp = d.holder.getPosition(), raw = (d.setY !== undefined && Math.abs(hp.y - d.setY) < 1e-5) ? hp.y - d.off : hp.y;",
"        var loRaw = lo - ((d.setY !== undefined && Math.abs(hp.y - d.setY) < 1e-5) ? d.off : 0);",
"        var want = Math.min(0, floor + 0.03 - loRaw);                // only ever lower (never lift into the air)",
"        d.off += (want - d.off) * Math.min(1, (dt || 0.016) * 6);",
"        d.holder.setPosition(hp.x, raw + d.off, hp.z); d.setY = raw + d.off;",
"    });",
"};",
"// a big number in front of the visitor until the welcome starts (you tap, hand the headset over, it counts down)",
"OrmeauGate.prototype._countdownTick = function () {",
"    var at = this._onbWelcomeAt, xr = this.app.xr, on = this.countdown && at !== undefined && xr && xr.active;",
"    var n = on ? Math.ceil(at - this._time) : 0;",
"    if (!on || n <= 0) { if (this._cd) this._cd.enabled = false; return; }",
"    if (!this._cd) {",
"        var e = new pc.Entity('OrmeauCountdown');",
"        e.addComponent('render', { type: 'plane', castShadows: false, layers: [this._layer.id] });",
"        this.entity.addChild(e); e.setLocalPosition(0, -0.05, -1.3); e.setLocalEulerAngles(90, 0, 0); e.setLocalScale(0.32, 1, 0.32);",
"        this._cd = e; this._cdN = -1;",
"    }",
"    this._cd.enabled = true;",
"    if (n !== this._cdN) {",
"        this._cdN = n;",
"        var tex = this._textTex(256, 256, function (c, w, h) {",
"            c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,225,160,0.9)'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); c.stroke();",
"            c.fillStyle = '#ffe1a0'; c.font = '600 120px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), w / 2, h / 2 + 6);",
"        });",
"        var old = this._cd.render.meshInstances[0].material;",
"        this._cd.render.meshInstances[0].material = this._unlitMat(tex);",
"        if (old && old._cdTex) { try { old._cdTex.destroy(); } catch (err) { } }",
"        this._cd.render.meshInstances[0].material._cdTex = tex;",
"    }",
"};"
].join('\n');

window.KH87_APPLY = function (s) {
  var bad = [], rep = function (k, a, b) { if (s.split(a).length !== 2) bad.push(k); else s = s.replace(a, function () { return b; }); };
  rep('f5', "var KH_FORM5_AT = [[0.0, 2.3, 1.24, -2, 'c'], [0.05, 1.5, 1.24, 3, 'c'], [1.05, 2.05, 1.24, 2, 'l'], [2.05, 1.85, 1.24, -3, 'l'], [-0.05, 0.85, 1.1, 1, 'c']];",
    "var KH_FORM5_AT = [[0.0, 2.3, 1.24, -2, 'c'], [0.05, 1.5, 1.24, 3, 'c'], [1.05, 2.05, 1.24, 2, 'l'], [-1.3, 2.4, 1.0, -3, 'c', 0.18], [-0.05, 0.85, 1.1, 1, 'c']];   // v8.7");
  rep('f10', "var KH_FORM10_AT = [[1.25, 2.2, 0.92, 6, 'c', 0.5], [1.55, 2.7, 0.92, -5, 'l'], [2.6, 2.6, 0.92, 4, 'l'], [1.95, 1.55, 0.92, -6, 'c', 0.5], [1.6, 1.1, 0.92, 5, 'l'],\n    [2.6, 1.25, 0.92, -4, 'l'],",
    "var KH_FORM10_AT = [[1.25, 2.2, 0.92, 6, 'c', 0.18], [-1.9, 1.65, 0.85, -5, 'c', 0.18], [-1.3, 0.95, 0.85, 4, 'c', 0.18], [1.95, 1.55, 0.92, -6, 'c', 0.18], [1.55, 0.85, 0.85, 5, 'c', 0.18],   // v8.7: off the far left wall, onto the curtains\n    [1.95, 2.75, 0.8, -4, 'c', 0.18],");
  s += "\n" + KH87_EXTRA;
  return { ok: !bad.length, bad: bad, src: "// kowther-home.js v8.7 patch (14 Dec 2026): forms moved onto the curtains in front, food evaporates when touched.\n" + s };
};
var KH87_EXTRA = [
"// ---- v8.7 (14 Dec 2026): touch the food on the bed and it evaporates (as the trees do in Tayo's farm) ----",
"KowtherHome.prototype.update = (function (orig) { return function (dt) {",
"    var r = orig.apply(this, arguments);",
"    try { this._touchFood(); } catch (err) { if (!this._v87err) { this._v87err = true; console.error('kowtherHome v8.7:', err); } }",
"    return r;",
"}; })(KowtherHome.prototype.update);",
"KowtherHome.prototype._touchFood = function () {",
"    if (!this._kp || !this._inside) return;",
"    var sun = this.entity.script && this.entity.script.laganSunset, tips = sun && sun._fingertips ? sun._fingertips() : [];",
"    if (!tips || !tips.length) return;",
"    var self = this;",
"    Object.keys(this._kp).forEach(function (key) {",
"        var P = self._kp[key];",
"        if (!P || P.state !== 'on' || !P.e || /^phone/.test(key)) return;",
"        var c = null, ext = 0;",
"        P.e.findComponents('render').forEach(function (rr) { rr.meshInstances.forEach(function (mi) { var b = mi.aabb; if (!c) { c = b.center.clone(); ext = Math.max(b.halfExtents.x, b.halfExtents.y, b.halfExtents.z); } }); });",
"        if (!c) return;",
"        for (var i = 0; i < tips.length; i++) {",
"            if (tips[i].distance(c) < ext + 0.06) {",
"                P.state = 'gone';",
"                var e = P.e;",
"                OtsFx.ghostOut(self.app, e, { count: 900, size: 0.007, scatter: 0.5, rise: 0.6, layer: self._props, stencil: function () { return self._stencil(); }, duration: 2.0, seed: 500 + key.length });",
"                setTimeout(function () { try { e.destroy(); } catch (err) { } }, 2400);",
"                return;",
"            }",
"        }",
"    });",
"};"
].join('\n');

window.GS191_APPLY = function (s) {
  var a = "[-2.2, 2.5, 0.9, 1.4, 2.1, -0.3]";
  if (s.split(a).length !== 2) return { ok: false, bad: ['croc'] };
  s = s.replace(a, "[-2.2, 2.5, 0.9, 1.4, 2.1, -0.1]");
  return { ok: true, bad: [], src: "// gash-swap.js v19.1 (14 Dec 2026): crocodiles 20 cm lower (crocWaterY -0.62); the far one's own extra depth -0.1.\n" + s };
};
