// ormeau-door.js  (Ormeau Test, Dec 2026)
// The white uPVC balcony door from Lagan Test (lagan-sunset.js), used here as the way into the Ormeau Park
// bench scan, plus a start spot so you step through the door on the path about 1 m in front of the bench,
// facing it. Works alongside xr-portal.js without editing it (same method as lagan-sunset.js): it hooks
// _placeSkateparkSplat and adds the door to the portal opening. The palm farm change (voice 1 ends -> park
// burns away -> farm appears) is untouched and still run by xr-portal.js.
//
// Headset: the green cube and the door appear right in front of you when you start. Touch the cube to open the
// portal (as before); touch the door handle to swing the door open or shut; walk through.
// Desktop (Launch, no headset): a preview of the park loads with the door in front of you.
//   Right-drag or left-drag = look around.  Arrows / WASD = walk.  Q / E = down / up.
//
// Copied from Lagan Test's lagan-sunset.js (not changed there): _doorMat, _buildBalconyDoor,
// _updateBalconyDoor, _updatePortalPlacement, _fingertips. Left out: sunset, water, balcony room, spheres.

var OrmeauDoor = pc.createScript('ormeauDoor');

OrmeauDoor.attributes.add('balconyDoor', { type: 'boolean', default: true, title: 'White balcony door in the portal opening' });
OrmeauDoor.attributes.add('doorScale', { type: 'number', default: 0.588, title: 'Door and portal opening width (x 1.2 m; 0.588 = 0.7 m)' });
OrmeauDoor.attributes.add('doorHeight', { type: 'number', default: 2.0, title: 'Door and portal opening height (m)' });
OrmeauDoor.attributes.add('doorOnFloor', { type: 'boolean', default: true, title: 'Stand the door and portal opening on the floor' });
OrmeauDoor.attributes.add('doorOpenAngle', { type: 'number', default: 100, title: 'Door: how far it swings open (degrees)' });
OrmeauDoor.attributes.add('doorAutoOpen', { type: 'boolean', default: false, title: 'Door opens by itself when the park has loaded (off = touch the handle)' });
OrmeauDoor.attributes.add('doorOpenDelay', { type: 'number', default: 1.5, title: 'Door: wait this long after the park appears (s)' });
OrmeauDoor.attributes.add('doorOpenTime', { type: 'number', default: 2.5, title: 'Door: swing time (s)' });
OrmeauDoor.attributes.add('doorHingeLeft', { type: 'boolean', default: false, title: 'Door: hinges on your left (off = right)' });
OrmeauDoor.attributes.add('portalInFront', { type: 'boolean', default: true, title: 'Put the green cube + door in front of you at start' });
OrmeauDoor.attributes.add('cubeDistance', { type: 'number', default: 0.55, title: 'Cube: distance in front of you (m)' });
// Start spot: measured 1 Dec 2026 from the scan's cameras (scripts\find_bench.py in the OrmeauParkBench project).
// Bench seat centre in scan coords [1.508, 0.557, 0.100]; the spot is on the path in front of it, at ground level.
OrmeauDoor.attributes.add('startSpot', { type: 'boolean', default: true, title: 'Step through the door in front of the bench' });
OrmeauDoor.attributes.add('benchDistance', { type: 'number', default: 1.0, title: 'Start spot: distance in front of the bench (m)' });
OrmeauDoor.attributes.add('benchX', { type: 'number', default: 1.5292, title: 'Bench (ground under the seat): scan x' });
OrmeauDoor.attributes.add('benchY', { type: 'number', default: 0.7838, title: 'Bench (ground under the seat): scan y' });
OrmeauDoor.attributes.add('benchZ', { type: 'number', default: 0.1432, title: 'Bench (ground under the seat): scan z' });
OrmeauDoor.attributes.add('frontX', { type: 'number', default: -0.4719, title: 'Bench front (toward the path): scan x' });
OrmeauDoor.attributes.add('frontY', { type: 'number', default: 0.2098, title: 'Bench front (toward the path): scan y' });
OrmeauDoor.attributes.add('frontZ', { type: 'number', default: -0.8563, title: 'Bench front (toward the path): scan z' });
OrmeauDoor.attributes.add('desktopPreview', { type: 'boolean', default: true, title: 'Desktop preview of the park' });
OrmeauDoor.attributes.add('desktopPreviewUrl', { type: 'string', default: 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/OrmeauParkBenchNov2026Splat300K/lod-meta.json', title: 'Desktop preview splat URL' });

OrmeauDoor.prototype.initialize = function () {
    this._time = 0;
    // own layer at the very end: drawn after the splat and the portal, never masked by the doorway
    this.btnLayer = new pc.Layer({ name: 'OrmeauDoorLayer' });
    this.app.scene.layers.push(this.btnLayer);
    this._ensureCameraLayer();
    if (this.app.xr) {
        this.app.xr.on('start', this._onXrStart, this);
        this.app.xr.on('end', this._onXrEnd, this);
    }
    this._setupDesktop();
    var self = this;
    this.on('destroy', function () {
        if (self.app.xr) { self.app.xr.off('start', self._onXrStart, self); self.app.xr.off('end', self._onXrEnd, self); }
        self._teardownDesktop();
    });
};

OrmeauDoor.prototype._ensureCameraLayer = function () {
    var cam = this.entity.camera;
    if (cam && cam.layers.indexOf(this.btnLayer.id) === -1) cam.layers = cam.layers.concat([this.btnLayer.id]);
};

OrmeauDoor.prototype.update = function (dt) {
    this._time += dt;
    this._ensureCameraLayer();
    var inXr = !!(this.app.xr && this.app.xr.active);
    if (!inXr) { this._updateDesktop(dt); return; }
    this._hookStartSpot();
    if (this.portalInFront) this._updatePortalPlacement();
    var portal = this.entity.script && this.entity.script.xrPortal;
    var stencilSrc = null;
    if (portal && portal.portalOnlyStencil && portal._skateEntity) {
        var through = (portal._insideSkatepark === !!portal._swapped);
        stencilSrc = { stencilFront: through ? portal.portalOnlyStencil : portal.outsidePortalStencil };
    }
    this._updateBalconyDoor(dt, stencilSrc);
};

// ---------- start spot ----------

// Where you step through, in scan coords: on the ground, benchDistance metres in front of the bench.
OrmeauDoor.prototype._spotLocal = function (scale) {
    var f = new pc.Vec3(this.frontX, this.frontY, this.frontZ).normalize();
    var d = this.benchDistance / Math.max(scale || 1, 1e-3);
    return new pc.Vec3(this.benchX + f.x * d, this.benchY + f.y * d, this.benchZ + f.z * d);
};

// Turn the scan around the vertical through the door so you face the bench, then shift it so the start spot's
// ground sits at the door on your real floor. Tilt and scale still come from xrPortal (skateTiltX/Z, skateScale);
// skateYaw and skateVerticalOffset are overridden by this while startSpot is on.
OrmeauDoor.prototype._applyStartSpot = function (ent, P, S0, floorY) {
    var sc = ent.getLocalScale().x;
    var spot = this._spotLocal(sc);
    var faceL = new pc.Vec3(-this.frontX, -this.frontY, -this.frontZ);
    var fwd = P.clone().sub(S0); fwd.y = 0;
    var faceW = ent.getWorldTransform().transformVector(faceL); faceW.y = 0;
    if (fwd.lengthSq() > 1e-6 && faceW.lengthSq() > 1e-6) {
        var turn = (Math.atan2(fwd.x, fwd.z) - Math.atan2(faceW.x, faceW.z)) * pc.math.RAD_TO_DEG;
        var q = new pc.Quat().setFromAxisAngle(pc.Vec3.UP, turn);
        var rel = ent.getPosition().clone().sub(P); q.transformVector(rel, rel);
        ent.setPosition(P.clone().add(rel));
        ent.setRotation(new pc.Quat().mul2(q, ent.getRotation()));
    }
    var spotW = ent.getWorldTransform().transformPoint(spot);
    ent.setPosition(ent.getPosition().clone().add(new pc.Vec3(P.x - spotW.x, floorY - spotW.y, P.z - spotW.z)));
};

OrmeauDoor.prototype._hookStartSpot = function () {
    var portal = this.entity.script && this.entity.script.xrPortal;
    if (!portal || portal._odSpotHooked) return;
    portal._odSpotHooked = true;
    var self = this;
    var orig = portal._placeSkateparkSplat;
    if (typeof orig !== 'function') return;
    portal._placeSkateparkSplat = function () {
        var r = orig.apply(this, arguments);
        var ent = this._skateEntity, P = this._portalPos, S0 = this._startPos;
        if (self.startSpot && ent && P && S0) {
            var floorY = self.entity.parent ? self.entity.parent.getPosition().y : 0;
            self._applyStartSpot(ent, P, S0, floorY);
        }
        return r;
    };
    // already placed before the hook went in: place again through the hook
    if (portal._skateEntity && portal._lastPortalPos) portal._placeSkateparkSplat(portal._lastPortalPos, portal._lastPortalYaw);
};

// ---------- door (copied from Lagan Test's lagan-sunset.js) ----------

// White uPVC balcony door fitted into the portal opening: frame in your room, sash (top glass, bottom panel,
// silver handle) closed until the park has loaded, then it swings open away from you.
OrmeauDoor.prototype._doorMat = function (rgb, opacity, masked, kind) {
    // lit by the door's own two lamps: satin uPVC sheen, soft shading on every face
    var m = new pc.StandardMaterial();
    m.useLighting = true;
    m.diffuse = new pc.Color(rgb[0], rgb[1], rgb[2]);
    m.emissive = new pc.Color(rgb[0] * 0.30, rgb[1] * 0.30, rgb[2] * 0.30);   // stands in for room light from all around
    m.useMetalness = false;
    m.specular = kind === 'metal' ? new pc.Color(0.55, 0.55, 0.56) : kind === 'glass' ? new pc.Color(0.6, 0.6, 0.6) : new pc.Color(0.16, 0.16, 0.16);
    m.gloss = kind === 'metal' ? 0.72 : kind === 'glass' ? 0.9 : 0.58;
    m.useSkybox = false;
    if (opacity < 1) { m.opacity = opacity; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; }
    m.cull = pc.CULLFACE_NONE;
    m._lsMasked = masked;
    m.update();
    return m;
};

OrmeauDoor.prototype._buildBalconyDoor = function (parent, portalWidth) {
    // sizes: width from doorScale (x 1.2 m), height in metres
    var W = portalWidth * this.doorScale, H = this.doorHeight;
    var layer = [this.btnLayer.id];
    var root = new pc.Entity('OrmeauBalconyDoor');
    var box = function (parent, name, mat, x, y, z, sx, sy, sz) {
        var e = new pc.Entity(name);
        e.addComponent('render', { type: 'box', material: mat, layers: layer, castShadows: false, receiveShadows: false });
        e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz);
        parent.addChild(e);
        return e;
    };
    // uPVC, as in the reference photos: warm off-white, never pure white; faces in slightly different tones read as moulded plastic
    var PV = [0.86, 0.85, 0.81], PVlight = [0.90, 0.89, 0.86], PVshade = [0.76, 0.75, 0.71], PVdeep = [0.66, 0.65, 0.61];
    var frameMat = this._doorMat(PV, 1, false), frameLip = this._doorMat(PVshade, 1, false), sillMat = this._doorMat(PVdeep, 1, false);
    var F = 0.075, D = 0.09, z0 = 0.03;
    // outer frame + its inner stepped lip
    box(root, 'jambL', frameMat, -W / 2 - F / 2, 0, z0, F, H + 2 * F, D);
    box(root, 'jambR', frameMat, W / 2 + F / 2, 0, z0, F, H + 2 * F, D);
    box(root, 'head', frameMat, 0, H / 2 + F / 2, z0, W + 2 * F, F, D);
    box(root, 'lipL', frameLip, -W / 2 + 0.006, 0, z0 + D / 2 - 0.01, 0.012, H, 0.02);
    box(root, 'lipR', frameLip, W / 2 - 0.006, 0, z0 + D / 2 - 0.01, 0.012, H, 0.02);
    box(root, 'lipT', frameLip, 0, H / 2 - 0.006, z0 + D / 2 - 0.01, W, 0.012, 0.02);
    box(root, 'sill', sillMat, 0, -H / 2 + 0.012, z0, W + 2 * F, 0.024, D + 0.05);
    // sash: full glass like the real door; pivot on the hinge side; masked like the park once it swings through the doorway
    var sashMat = this._doorMat(PVlight, 1, true), beadMat = this._doorMat(PVshade, 1, true), sealMat = this._doorMat([0.09, 0.09, 0.10], 1, true);
    var glassMat = this._doorMat([0.30, 0.34, 0.37], 0.24, true, 'glass');
    var metalMat = this._doorMat([0.62, 0.63, 0.64], 1, true, 'metal'), lockMat = this._doorMat([0.42, 0.42, 0.40], 1, true), hingeMat = this._doorMat([0.33, 0.31, 0.28], 1, true);
    var left = this.doorHingeLeft, sgn = left ? 1 : -1;      // sash extends from the hinge across the opening
    var pivot = new pc.Entity('sashPivot');
    pivot.setLocalPosition(left ? -W / 2 : W / 2, 0, z0);
    root.addChild(pivot);
    var sw = W - 0.01, sh = H - 0.01, st = 0.085, T = 0.065, cx = sgn * sw / 2, br = 0.11;
    box(pivot, 'stileHinge', sashMat, sgn * st / 2, 0, 0, st, sh, T);
    box(pivot, 'stileLock', sashMat, sgn * (sw - st / 2), 0, 0, st, sh, T);
    box(pivot, 'topRail', sashMat, cx, sh / 2 - st / 2, 0, sw, st, T);
    box(pivot, 'bottomRail', sashMat, cx, -sh / 2 + br / 2, 0, sw, br, T);
    // glass opening, glazing bead (grey-ish step) and black rubber seal around the glass
    var gw = sw - 2 * st, gh = sh - st - br, gy = (sh / 2 - st + (-sh / 2 + br)) / 2, bz = T / 2 - 0.012, b = 0.022;
    box(pivot, 'beadT', beadMat, cx, gy + gh / 2 - b / 2, bz, gw, b, 0.018);
    box(pivot, 'beadB', beadMat, cx, gy - gh / 2 + b / 2, bz, gw, b, 0.018);
    box(pivot, 'beadL', beadMat, cx - gw / 2 + b / 2, gy, bz, b, gh, 0.018);
    box(pivot, 'beadR', beadMat, cx + gw / 2 - b / 2, gy, bz, b, gh, 0.018);
    var iw = gw - 2 * b, ih = gh - 2 * b, s2 = 0.007;
    box(pivot, 'sealT', sealMat, cx, gy + ih / 2 - s2 / 2, bz - 0.004, iw, s2, 0.012);
    box(pivot, 'sealB', sealMat, cx, gy - ih / 2 + s2 / 2, bz - 0.004, iw, s2, 0.012);
    box(pivot, 'sealL', sealMat, cx - iw / 2 + s2 / 2, gy, bz - 0.004, s2, ih, 0.012);
    box(pivot, 'sealR', sealMat, cx + iw / 2 - s2 / 2, gy, bz - 0.004, s2, ih, 0.012);
    box(pivot, 'glass', glassMat, cx, gy, 0, iw, ih, 0.012);
    // handle: long satin backplate, lever, cylinder lock below, at about 1.05 m
    var hy = -H / 2 + Math.min(1.05, H * 0.5), hx = sgn * (sw - st / 2);
    box(pivot, 'handlePlate', metalMat, hx, hy - 0.03, T / 2 + 0.006, 0.032, 0.25, 0.012);
    box(pivot, 'handleNeck', metalMat, hx, hy + 0.04, T / 2 + 0.022, 0.022, 0.022, 0.034);
    root._handle = box(pivot, 'handleLever', metalMat, hx - sgn * 0.065, hy + 0.04, T / 2 + 0.042, 0.14, 0.02, 0.022);
    box(pivot, 'lock', lockMat, hx, hy - 0.10, T / 2 + 0.013, 0.014, 0.03, 0.006);
    // three hinges on the hinge edge
    [-0.38, 0.0, 0.38].forEach(function (f, i) {
        box(pivot, 'hinge' + i, hingeMat, sgn * 0.004, f * sh, -T / 2 - 0.004, 0.03, 0.09, 0.012);
    });
    root._pivot = pivot; root._sgn = sgn;
    metalMat._lsUser = lockMat._lsUser = hingeMat._lsUser = true;
    root._masked = [sashMat, beadMat, sealMat, glassMat, metalMat, lockMat, hingeMat];
    // two soft lamps that light only the door (key from your upper left, fill from the right)
    var lamp = function (name, x, y, z, i, col) {
        var l = new pc.Entity(name);
        l.addComponent('light', { type: 'omni', color: new pc.Color(col[0], col[1], col[2]), intensity: i, range: 6, castShadows: false, layers: layer });
        l.setLocalPosition(x, y, z); root.addChild(l);
    };
    lamp('doorKey', -0.9, H / 2 + 0.6, 1.6, 1.3, [1.0, 0.95, 0.88]);
    lamp('doorFill', 1.2, 0.0, 1.2, 0.55, [0.85, 0.9, 1.0]);
    lamp('doorBack', 0.0, H / 2, -1.5, 0.6, [1.0, 0.97, 0.92]);
    parent.addChild(root);
    root.setLocalPosition(0, 0, 0);
    root.setLocalEulerAngles(0, 0, 0);
    return root;
};

OrmeauDoor.prototype._updateBalconyDoor = function (dt, stencilSrc) {
    var portal = this.entity.script && this.entity.script.xrPortal;
    if (!portal || !portal.portalGroup || !this.btnLayer) return;
    if (!this.balconyDoor) { if (this._door) this._door.enabled = false; if (portal.doorFrame) portal.doorFrame.enabled = true; return; }
    if (portal.doorFrame && portal.doorFrame.enabled) portal.doorFrame.enabled = false;   // the old frame model: hidden while the balcony door is on
    // resize the portal opening to match the door, and stand both on the floor
    var ds = this.doorScale, W = portal.portalWidth * ds, H = this.doorHeight;
    [portal.maskPlane, portal.glassPlane].forEach(function (pl) {
        if (pl) { var ls0 = pl.getLocalScale(); if (Math.abs(ls0.x - W) > 1e-4 || Math.abs(ls0.z - H) > 1e-4) pl.setLocalScale(W, 1, H); }
    });
    if (this.doorOnFloor && this.app.xr && this.app.xr.active) {
        var floorY = this.entity.parent ? this.entity.parent.getPosition().y : 0;
        var gp = portal.portalGroup.getPosition();
        if (Math.abs(gp.y - (floorY + H / 2)) > 1e-3) portal.portalGroup.setPosition(gp.x, floorY + H / 2, gp.z);
    }
    if (!this._door || this._door._hingeLeft !== this.doorHingeLeft || this._door._ds !== ds + ':' + H) {
        if (this._door) this._door.destroy();
        this._door = this._buildBalconyDoor(portal.portalGroup, portal.portalWidth);
        this._door._hingeLeft = this.doorHingeLeft; this._door._ds = ds + ':' + H;
        this._doorT = 0; this._doorWait = 0;
    }
    this._door.enabled = true;
    // touch the handle to open or close it; optional auto-open once the park has loaded
    var inXr = !!(this.app.xr && this.app.xr.active);
    var ready = !inXr || !!(portal._splatLoaded && portal._skateEntity);
    if (this._doorTarget === undefined) { this._doorTarget = 0; this._doorCool = 0; this._doorAuto = false; }
    if (ready) this._doorWait += dt; else { this._doorWait = 0; this._doorAuto = false; }
    if (this.doorAutoOpen && ready && !this._doorAuto && this._doorWait > this.doorOpenDelay) { this._doorAuto = true; this._doorTarget = 1; }
    this._doorCool = Math.max(0, this._doorCool - dt);
    if (inXr && this._door._handle && this._doorCool <= 0) {
        var hp = this._door._handle.getPosition(), tips = this._fingertips();
        for (var ti = 0; ti < tips.length; ti++) {
            if (tips[ti].distance(hp) < 0.08) { this._doorTarget = this._doorTarget > 0.5 ? 0 : 1; this._doorCool = 1.2; break; }
        }
    }
    this._swingDoor(dt);
    // handle, lock and hinges stick out on your side of the doorway: never clip them to the portal outline
    // (that cut them off when you looked at the door from an angle); the sash is clipped only once it swings open
    var e = this._doorEase(), sf = stencilSrc ? stencilSrc.stencilFront : null, ms = this._door._masked;
    for (var i = 0; i < ms.length; i++) {
        var want = (ms[i]._lsUser || e < 0.02) ? null : sf;
        if (ms[i].stencilFront !== want) { ms[i].stencilFront = ms[i].stencilBack = want; ms[i].update(); }
    }
};

OrmeauDoor.prototype._doorEase = function () { var t = this._doorT || 0; return t * t * (3 - 2 * t); };

OrmeauDoor.prototype._swingDoor = function (dt) {
    var step = dt / Math.max(this.doorOpenTime, 0.1);
    this._doorT = this._doorTarget > this._doorT ? Math.min(this._doorTarget, this._doorT + step) : Math.max(this._doorTarget, this._doorT - step);
    // swings away from you (into the doorway, into the park)
    this._door._pivot.setLocalEulerAngles(0, this._door._sgn * this.doorOpenAngle * this._doorEase(), 0);
};

// Move xrPortal's green cube (and the door beside it) to right in front of where you stand when the headset
// session starts, instead of the old saved calibration spot. Also switches off its long-press recalibration,
// which a pinch could trigger by accident (that was the "world jumps" moment in Lagan Test).
OrmeauDoor.prototype._updatePortalPlacement = function () {
    var xr = this.app.xr;
    var portal = this.entity.script && this.entity.script.xrPortal;
    if (!xr || !xr.active || !portal || this._portalMoved) return;
    var state = portal._calibrationState;
    if (state !== 'ready' && state !== 'done') return;
    this._portalWait = (this._portalWait || 0) + 1;
    if (this._portalWait < 30) return; // let the head pose settle

    // stop the saved anchor and long-press from moving it back
    if (portal._anchor && portal._onAnchorChange) portal._anchor.off('change', portal._onAnchorChange, portal);
    portal.calibrationLongPressTime = 99999;
    portal._calibrationState = 'done';
    if (portal.calibReticle) portal.calibReticle.enabled = false;

    var head = this.entity.getPosition().clone();
    var fwd = this.entity.forward.clone(); fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    fwd.normalize();
    var origin = head.clone();
    if (portal._startPos) origin.y = portal._startPos.y; // keep the height xrPortal already uses

    var keepDist = portal.portalDistance;
    portal.portalDistance = this.cubeDistance;
    portal._placePortalFrom(origin, fwd);
    // the cube sits to the side of the door: shift everything so the cube itself is straight ahead
    if (portal.activationButton) {
        var side = portal.activationButton.getPosition().clone().sub(portal.portalGroup.getPosition());
        side.y = 0;
        side.sub(fwd.clone().mulScalar(side.dot(fwd)));
        portal._placePortalFrom(origin.clone().sub(side), fwd);
    }
    portal.portalDistance = keepDist;
    this._portalMoved = true;
};

OrmeauDoor.prototype._fingertips = function () {
    var out = [];
    var xr = this.app.xr;
    if (!xr || !xr.active || !xr.input) return out;
    var sources = xr.input.inputSources;
    for (var i = 0; i < sources.length; i++) {
        var src = sources[i], p = null;
        if (src.hand && src.hand.getJointById) {
            var tip = src.hand.getJointById('index-finger-tip');
            if (tip && tip.getPosition) p = tip.getPosition();
        }
        if (!p && src.getPosition) p = src.getPosition();
        if (p) out.push(p);
    }
    return out;
};

OrmeauDoor.prototype._onXrStart = function () {
    this._portalMoved = false;
    this._portalWait = 0;
    this._doorTarget = 0; this._doorT = 0;   // the desktop preview leaves it open: shut in the headset until you touch the handle
    if (this._preview) this._preview.enabled = false;
    if (this._previewDoorGroup) this._previewDoorGroup.enabled = false;
    if (this._hidden) for (var i = 0; i < this._hidden.length; i++) this._hidden[i].enabled = true;
};

OrmeauDoor.prototype._onXrEnd = function () {
    if (this._preview) {
        this._preview.enabled = true;
        if (this._previewDoorGroup) this._previewDoorGroup.enabled = true;
        if (this._hidden) for (var i = 0; i < this._hidden.length; i++) this._hidden[i].enabled = false;
        this._placePreviewCamera();
    }
};

// ---------- desktop preview & controls ----------

OrmeauDoor.prototype._setupDesktop = function () {
    if (!this.desktopPreview || (this.app.xr && this.app.xr.active)) return;
    if (/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent || '')) return;   // headset: no desktop preview scan
    var app = this.app, self = this;
    var portal = this.entity.script && this.entity.script.xrPortal;
    // the editor-time placeholder box and plane would sit in the middle of the park
    this._hidden = [];
    ['Box', 'Plane'].forEach(function (n) { var e = app.root.findByName(n); if (e && e.enabled) { e.enabled = false; self._hidden.push(e); } });
    // a door in front of you, as in the headset: door at P, you 1.5 m back from it, both facing -z
    this._P = new pc.Vec3(0, 0, 0);
    this._S0 = new pc.Vec3(0, 0, 1.5);
    var group = new pc.Entity('OrmeauDoorPreviewGroup');
    app.root.addChild(group);
    group.setPosition(0, this.doorHeight / 2, 0);
    this._previewDoorGroup = group;
    var width = portal ? portal.portalWidth : 1.2;
    this._door = this._buildBalconyDoor(group, width);
    this._door._hingeLeft = this.doorHingeLeft; this._door._ds = 'preview';
    this._doorT = 0; this._doorTarget = 1;   // swings open on desktop so you can see through
    // the park, placed exactly as the headset will place it
    var asset = new pc.Asset('ormeauPreview', 'gsplat', { url: this.desktopPreviewUrl });
    app.assets.add(asset);
    var ent = new pc.Entity('OrmeauParkPreview');
    ent.addComponent('gsplat', { asset: asset });
    app.root.addChild(ent);
    this._preview = ent;
    this._placePreview();
    asset.on('load', function () { console.log('ormeauDoor: desktop preview loaded'); });
    asset.on('error', function (err) { console.error('ormeauDoor: desktop preview failed to load', err); });
    app.assets.load(asset);
    this._placePreviewCamera();
    // mouse look + keyboard walk
    this._yaw = 0; this._pitch = -5;
    var m = this._mouse = { down: false, x: 0, y: 0 };
    this._onDown = function (e) { m.down = true; m.x = e.clientX; m.y = e.clientY; };
    this._onUp = function () { m.down = false; };
    this._onMove = function (e) {
        if (!m.down) return;
        self._yaw -= (e.clientX - m.x) * 0.25; self._pitch = pc.math.clamp(self._pitch - (e.clientY - m.y) * 0.25, -85, 85);
        m.x = e.clientX; m.y = e.clientY;
    };
    this._onCtx = function (e) { e.preventDefault(); };
    var cv = app.graphicsDevice.canvas;
    cv.addEventListener('mousedown', this._onDown); window.addEventListener('mouseup', this._onUp);
    window.addEventListener('mousemove', this._onMove); cv.addEventListener('contextmenu', this._onCtx);
};

OrmeauDoor.prototype._placePreview = function () {
    var portal = this.entity.script && this.entity.script.xrPortal;
    var tx = portal ? portal.skateTiltX : -11, tz = portal ? portal.skateTiltZ : 185.25, sc = portal ? (portal.skateScale || 1) : 1.8;
    var P = this._P, S0 = this._S0;
    var fwd = P.clone().sub(S0); var yaw = Math.atan2(fwd.x, fwd.z) * pc.math.RAD_TO_DEG + 180;
    var tilt = new pc.Quat().setFromEulerAngles(tx, 0, tz);
    var yq = new pc.Quat().setFromAxisAngle(pc.Vec3.UP, yaw + (portal ? (portal.skateYaw || 0) : 0));
    this._preview.setPosition(P);
    this._preview.setRotation(new pc.Quat().mul2(yq, tilt));
    this._preview.setLocalScale(sc, sc, sc);
    if (this.startSpot) this._applyStartSpot(this._preview, P, S0, 0);
};

OrmeauDoor.prototype._placePreviewCamera = function () {
    if (!this._S0) return;
    this._camPos = new pc.Vec3(this._S0.x, 1.6, this._S0.z);
    this._yaw = 0; this._pitch = -5;
    this.entity.setPosition(this._camPos);
    this.entity.setEulerAngles(this._pitch, this._yaw, 0);
};

OrmeauDoor.prototype._updateDesktop = function (dt) {
    if (!this._preview) return;
    if (this._door && this._door._pivot) this._swingDoor(dt);
    var kb = this.app.keyboard, v = new pc.Vec3();
    if (kb) {
        var f = this.entity.forward.clone(); f.y = 0; if (f.lengthSq() > 1e-6) f.normalize();
        var r = this.entity.right.clone(); r.y = 0; if (r.lengthSq() > 1e-6) r.normalize();
        if (kb.isPressed(pc.KEY_UP) || kb.isPressed(pc.KEY_W)) v.add(f);
        if (kb.isPressed(pc.KEY_DOWN) || kb.isPressed(pc.KEY_S)) v.sub(f);
        if (kb.isPressed(pc.KEY_RIGHT) || kb.isPressed(pc.KEY_D)) v.add(r);
        if (kb.isPressed(pc.KEY_LEFT) || kb.isPressed(pc.KEY_A)) v.sub(r);
        if (kb.isPressed(pc.KEY_E)) v.y += 1;
        if (kb.isPressed(pc.KEY_Q)) v.y -= 1;
    }
    this._camPos.add(v.mulScalar(1.4 * dt));
    this.entity.setPosition(this._camPos);
    this.entity.setEulerAngles(this._pitch, this._yaw, 0);
};

OrmeauDoor.prototype._teardownDesktop = function () {
    var cv = this.app.graphicsDevice && this.app.graphicsDevice.canvas;
    if (this._onDown && cv) cv.removeEventListener('mousedown', this._onDown);
    if (this._onCtx && cv) cv.removeEventListener('contextmenu', this._onCtx);
    if (this._onUp) window.removeEventListener('mouseup', this._onUp);
    if (this._onMove) window.removeEventListener('mousemove', this._onMove);
};
