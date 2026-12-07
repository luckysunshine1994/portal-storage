// ormeau-gate.js v8  (Open to Stay - Tayo chapter, Lagan Test)  7 Dec 2026
// v8: Chapter 4 (israelLibrary, the bookshelf door) joins the arrows.
// v7: park entry another 0.5 m closer to the bench; robin 2.5 cm further back; dogs turned round on the same stretch
//     of road, so they come towards you.
// v6: park entry halfway closer to the bench (bench still ahead on your left); robin turned 90 deg clockwise; the
//     dogs back on the tarmac where they ran before (fixed to the bench, not to where you enter); a tree only
//     evaporates when a fingertip is on its leaves or trunk (within ~12 cm of the tree's surface).
// v5: arrows at every stop on the footprints, labelled Previous chapter / Next chapter (no left arrow at chapter 1;
//     only chapters not yet heard); the footprint sign lies on the floor in front of the footprints, bigger; park
//     entered from the far side (bench ahead on your left, dogs come from where you used to enter); robin 5 cm
//     further back and 2.5 cm higher; touch the robin, a dog or a cocoa tree and it evaporates; cocoa trunks longer
//     (tree-cocoa-v2.glb); the park burns into the farm only once voice 1 has ended, as voice 2 starts; picnic
//     basket b. Kowther's chapter hands back here when it ends (chapterEnded).
// v3: park entered on the road beside the bench (not facing it); dogs kept on the road and come and go as white
//     ghost particles; picnic basket on the bench at "picnic"; four cocoa trees around you in the farm; when the farm
//     voice ends the farm dissolves in light green and the footprints come back for the next story (Kowther's home).
//     Footprint mark turns green when it has you, the sign goes first, then the doorway opens. Arrows cycle 3 doorways.
//     Needs ots-fx.js (particles) in the project.
// v2: you start 3 steps from the door; a footprint mark 2 steps in front of it replaces the green cube (step on it
//     to start Lagan; the same mark is the return spot for the gate). Robin closer to the bench and turned 90 deg,
//     dogs 10 s earlier, mango + cocoa trees grow either side of you in the palm farm.
// Sits LAST on the Camera after xrPortal, laganSunset, sunsetRail, laganBirds, gashSwap. Edits none of them:
// it reads their state and wraps xrPortal's cube press from here.
//
// Flow:
//  0. Launch: the door stands startDistance in front of you, the footprint mark markDistance in front of the door.
//     Step on the mark: the Lagan story starts (what the green cube did; the cube is gone).
//  1. Start: balcony door as before, plus two arrow buttons left and right of it. Touch either arrow to swap the
//     doorway between the balcony door and the Ormeau Park gate (only before a story has started).
//  2. When the Lagan + Gash story has ended (gashSwap evaporated it), two footprints and "Please return to the
//     start position" appear where you started. Stand on them: the stone park gate appears where the door was,
//     with the Ormeau Park scan visible only inside its arch (light detail, already loading while you walk back).
//  3. Step through the gate: Tayo's voice starts, the park sharpens to full detail. A robin sits on the bench
//     back for robinShowFor s (head turns, tilts, curtsy, tail flicks, all in code). The two Cascadeur dogs
//     appear when Tayo mentions them (dogsAt).
//  4. As in Ormeau Test: the park burns away burnBeforeEnd s before voice 1 ends while the palm farm builds up
//     out of orange fire; voice 2 starts voiceGap s after voice 1. Then the park is unloaded.
// Desktop (Launch, no headset) for testing: G = jump to the gate, ] / [ = swap doorway, P = pretend you stepped in.

var OrmeauGate = pc.createScript('ormeauGate');

var OG_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/';
OrmeauGate.attributes.add('parkUrl', { type: 'string', default: OG_GH + 'OrmeauParkBenchNov2026Stream5M/lod-meta.json', title: 'Park scan (streamed)' });
OrmeauGate.attributes.add('farmUrl', { type: 'string', default: OG_GH + 'PalmFarmStream2M/lod-meta.json', title: 'Palm farm scan (streamed)' });
OrmeauGate.attributes.add('voice1Url', { type: 'string', default: OG_GH + 'audio/Tayo_01_Ormeau_Park.mp3', title: 'Voice 1 (park)' });
OrmeauGate.attributes.add('voice2Url', { type: 'string', default: OG_GH + 'audio/Tayo_02_Reminds_Me_Of_The_Farm.mp3', title: 'Voice 2 (farm)' });
OrmeauGate.attributes.add('volume', { type: 'number', default: 1, min: 0, max: 1, title: 'Voice volume' });
OrmeauGate.attributes.add('gateUrl', { type: 'string', default: OG_GH + 'props/tayo/park-gate.glb', title: 'Gate model' });
OrmeauGate.attributes.add('crestUrl', { type: 'string', default: OG_GH + 'props/tayo/park-gate-seahorse-crest.glb', title: 'Seahorse crest model' });
OrmeauGate.attributes.add('robinUrl', { type: 'string', default: OG_GH + 'props/tayo/robin-rigged.glb', title: 'Robin model (rigged)' });
OrmeauGate.attributes.add('collieUrl', { type: 'string', default: OG_GH + 'props/tayo/dog-bordercollie-road-30s.glb', title: 'Dog 1 (Cascadeur, re-mapped onto the road)' });
OrmeauGate.attributes.add('puppyUrl', { type: 'string', default: OG_GH + 'props/tayo/dog-labrador-puppy-road-30s.glb', title: 'Dog 2 (Cascadeur, re-mapped onto the road)' });
// gate
OrmeauGate.attributes.add('gateScale', { type: 'number', default: 3.6, title: 'Gate size (3.6 = 3.6 m wide, arch opening 1.45 x 2.1 m)' });
OrmeauGate.attributes.add('gateBrightness', { type: 'number', default: 0.35, title: 'Gate: self-light (stone stays readable in a dark room)' });
OrmeauGate.attributes.add('crestScale', { type: 'number', default: 0.5, title: 'Crest width (m)' });
OrmeauGate.attributes.add('crestHeight', { type: 'number', default: 1.5, title: 'Crest centre height (m)' });
OrmeauGate.attributes.add('crestOut', { type: 'number', default: 0.34, title: 'Crest: distance in front of the gate centre line (m)' });
OrmeauGate.attributes.add('arrowSide', { type: 'number', default: 0.5, title: 'Arrows: this far left / right of the footprint mark (m)' });
OrmeauGate.attributes.add('arrowHeight', { type: 'number', default: 1.0, title: 'Arrows: height (m)' });
OrmeauGate.attributes.add('chapterLabels', { type: 'boolean', default: true, title: 'Chapter 1 / 2 / 3 on the floor before the doorway' });
OrmeauGate.attributes.add('arrows', { type: 'boolean', default: true, title: 'Arrow buttons to swap doorway (before a story starts)' });
OrmeauGate.attributes.add('startDistance', { type: 'number', default: 2.1, title: 'At launch the door stands this far in front of you (m, ~3 steps)' });
OrmeauGate.attributes.add('markDistance', { type: 'number', default: 1.4, title: 'Footprint mark: this far in front of the door/gate (m, ~2 steps)' });
OrmeauGate.attributes.add('markUrl', { type: 'string', default: OG_GH + 'props/tayo/start-footprints-white.png', title: 'Footprint mark picture (white, tinted in code)' });
OrmeauGate.attributes.add('markColor', { type: 'rgb', default: [1, 0.84, 0.47], title: 'Footprint mark colour' });
OrmeauGate.attributes.add('markOnColor', { type: 'rgb', default: [0.45, 1, 0.55], title: 'Footprint mark colour once it has you' });
OrmeauGate.attributes.add('footprintRadius', { type: 'number', default: 0.3, title: 'Start position: counts as standing on it within (m)' });
// park placement (Ormeau Test values; start spot = on the path 1 m in front of the bench, facing it)
OrmeauGate.attributes.add('parkTiltX', { type: 'number', default: -11, title: 'Park tilt X' });
OrmeauGate.attributes.add('parkTiltZ', { type: 'number', default: 185.25, title: 'Park tilt Z' });
OrmeauGate.attributes.add('parkScale', { type: 'number', default: 1.8, title: 'Park scale' });
OrmeauGate.attributes.add('parkSpotAhead', { type: 'number', default: 0.8, title: 'Start spot lands this far beyond the gate (m)' });
OrmeauGate.attributes.add('parkDrop', { type: 'number', default: 0, title: 'Park: lower by (m)' });
OrmeauGate.attributes.add('parkEntry', { type: 'vec2', default: [1.71, 1.09], title: 'Park entry spot from the bench: [m along the bench (+ = its left end as you face it), m out in front] (on the road)' });
OrmeauGate.attributes.add('parkFace', { type: 'vec2', default: [-0.857, 0.514], title: 'Facing on entry, in the same bench frame (along the road, bench ahead on your left)' });
OrmeauGate.attributes.add('bench', { type: 'vec3', default: [1.5292, 0.7838, 0.1432], title: 'Bench (ground under the seat), scan coords' });
OrmeauGate.attributes.add('benchFront', { type: 'vec3', default: [-0.4719, 0.2098, -0.8563], title: 'Bench front direction, scan coords' });
OrmeauGate.attributes.add('openDelay', { type: 'number', default: 1.2, title: 'Full park detail this many s after you step through' });
// robin
OrmeauGate.attributes.add('robinAt', { type: 'number', default: 2, title: 'Robin appears at (s into voice 1)' });
OrmeauGate.attributes.add('robinShowFor', { type: 'number', default: 30, title: 'Robin stays for (s)' });
OrmeauGate.attributes.add('robinSize', { type: 'number', default: 0.14, title: 'Robin length beak to tail (m)' });
OrmeauGate.attributes.add('robinHeight', { type: 'number', default: 0.815, title: 'Robin: height above the ground under the bench (m)' });
OrmeauGate.attributes.add('robinBack', { type: 'number', default: -0.085, title: 'Robin: behind the seat front, on the backrest (m)' });
OrmeauGate.attributes.add('robinSide', { type: 'number', default: 0.35, title: 'Robin: along the bench, + = your right (m)' });
OrmeauGate.attributes.add('robinForward', { type: 'number', default: 0.15, title: 'Robin: moved this far the way it faces (m)' });
OrmeauGate.attributes.add('robinFace', { type: 'number', default: -35, title: 'Robin: which way it looks (deg from facing the bench front; + = towards your entry)' });
OrmeauGate.attributes.add('robinTurn', { type: 'number', default: -55, title: 'Robin: body turned from facing you (deg, + = anticlockwise from above)' });
// dogs
OrmeauGate.attributes.add('dogsAt', { type: 'number', default: 21, title: 'Dogs appear at (s into voice 1; Tayo mentions them at 0:31)' });
OrmeauGate.attributes.add('dogRoad', { type: 'vec4', default: [0.771, 1.658, -0.857, 0.514], title: 'Dogs: road point + direction in the bench frame (on the tarmac)' });
OrmeauGate.attributes.add('dogsAhead', { type: 'number', default: 1.5, title: 'Dogs: closest they come, ahead of you along the road (m)' });
OrmeauGate.attributes.add('collieSide', { type: 'number', default: -0.5, title: 'Collie: across the road (m, + = right)' });
OrmeauGate.attributes.add('puppySide', { type: 'number', default: 0.6, title: 'Puppy: across the road (m, + = right)' });
// picnic basket
OrmeauGate.attributes.add('basketUrl', { type: 'string', default: OG_GH + 'props/tayo/picnic-basket-b.sog', title: 'Picnic basket (small splat)' });
OrmeauGate.attributes.add('basketAt', { type: 'number', default: 23, title: 'Basket appears at (s into voice 1, "during the picnic")' });
OrmeauGate.attributes.add('basketFor', { type: 'number', default: 15, title: 'Basket stays for (s)' });
OrmeauGate.attributes.add('basketSpot', { type: 'vec3', default: [0.2, 0.5, -0.25], title: 'Basket on the bench: [m along (+ = left end as you face it), m up, m back]' });
// trees in the palm farm
OrmeauGate.attributes.add('cocoaUrl', { type: 'string', default: OG_GH + 'props/tayo/tree-cocoa-v2.glb', title: 'Cocoa tree (four of them around you)' });
OrmeauGate.attributes.add('treesAt', { type: 'number', default: 38, title: 'Trees grow in at (s into voice 2, when he talks about crops)' });
OrmeauGate.attributes.add('treeRadius', { type: 'number', default: 3.4, title: 'Trees: distance from you (m)' });
OrmeauGate.attributes.add('treeGrow', { type: 'number', default: 4, title: 'Trees grow in over (s)' });
OrmeauGate.attributes.add('farmEndColor', { type: 'rgb', default: [0.72, 0.95, 0.6], title: 'Farm dissolves in this colour when voice 2 ends' });
OrmeauGate.attributes.add('farmEndTime', { type: 'number', default: 5, title: 'Farm dissolve (s)' });
// palm farm (Ormeau Test values)
OrmeauGate.attributes.add('burnBeforeEnd', { type: 'number', default: 0, title: 'Park burns away this many s before voice 1 ends (0 = as it ends)' });
OrmeauGate.attributes.add('crossfade', { type: 'number', default: 5, title: 'Park -> farm burn (s)' });
OrmeauGate.attributes.add('voiceGap', { type: 'number', default: 0.5, title: 'Voice 2 starts this long after voice 1 (s)' });
OrmeauGate.attributes.add('touchVanish', { type: 'boolean', default: true, title: 'Touch the robin, a dog or a tree: it evaporates' });
OrmeauGate.attributes.add('farmDrop', { type: 'number', default: -1.7, title: 'Farm vertical offset (riverVerticalOffset in Ormeau Test)' });
OrmeauGate.attributes.add('farmYaw', { type: 'number', default: 0, title: 'Farm turn (deg)' });
OrmeauGate.attributes.add('burnColor', { type: 'rgb', default: [1, 0.55, 0.15], title: 'Fire colour' });

// arch opening of park-gate.glb in model units (measured from the mesh); y from -0.4388 (ground) up
var OG_ARCH = { halfW: 0.205, ground: -0.4388, spring: -0.01, rise: 0.18, pillarX: 0.398, front: 0.134 };

OrmeauGate.prototype.initialize = function () {
    var self = this;
    this._time = 0;
    this._phase = 'start';          // start | return | gate | park | farm
    this._choice = 'door';          // what the doorway shows in 'start'
    this._inPark = false;
    this._mats = [];                // park/farm layer splat materials (one per eye)
    this._propMats = [];            // robin + dogs materials (masked like the park)
    this._layer = new pc.Layer({ name: 'OrmeauGateLayer' });
    this.app.scene.layers.push(this._layer);
    this._ensureCamLayer();

    this._v1 = this._makeVoice(this.voice1Url);
    this._v2 = this._makeVoice(this.voice2Url);
    var unlock = function () {
        window.removeEventListener('pointerdown', unlock, true);
        [self._v1, self._v2].forEach(function (au) {
            if (!au || self._v1On) return;
            au.muted = true;
            var p = au.play();
            var stop = function () { if (!self._v1On) { au.pause(); au.currentTime = 0; } au.muted = false; };
            if (p && p.then) p.then(stop, function () { au.muted = false; }); else stop();
        });
    };
    window.addEventListener('pointerdown', unlock, true);

    this._onMat = function (material, camera, layer) {
        var p = self._portal;
        if (!p || layer !== p.riverInsideLayer) return;
        if (self._mats.indexOf(material) === -1) self._mats.push(material);
        self._stencilKey = null;    // re-apply
    };
    this.app.systems.gsplat.on('material:created', this._onMat);

    this._onKey = function (e) {
        if (self.app.xr && self.app.xr.active) return;
        var k = e.key;
        if (k === 'g' || k === 'G') { self._toReturn(); self._toGate(); }
        else if (k === ']' || k === '[') self._swapChoice(k === ']' ? 1 : -1);
        else if (k === 'p' || k === 'P') { self._inPark = !self._inPark; if (self._inPark && self._phase === 'gate') self._enterPark(); }
    };
    window.addEventListener('keydown', this._onKey);

    this.on('destroy', function () {
        self.app.systems.gsplat.off('material:created', self._onMat);
        window.removeEventListener('keydown', self._onKey);
        [self._v1, self._v2].forEach(function (au) { if (au) { au.pause(); au.src = ''; } });
    });
};

OrmeauGate.prototype._makeVoice = function (url) {
    if (!url) return null;
    var au = new Audio();
    au.crossOrigin = 'anonymous';
    au.preload = 'auto';
    au.src = url;
    au.volume = this.volume;
    au.addEventListener('error', function () { console.error('ormeauGate: voice failed to load: ' + url); });
    return au;
};

OrmeauGate.prototype._play = function (au) {
    if (!au) return;
    au.muted = false; au.currentTime = 0;
    var p = au.play();
    if (p && p.catch) p.catch(function (e) { console.error('ormeauGate: voice could not play:', e); });
};

OrmeauGate.prototype._ensureCamLayer = function () {
    var cam = this.entity.camera;
    if (cam && cam.layers.indexOf(this._layer.id) === -1) cam.layers = cam.layers.concat([this._layer.id]);
};

OrmeauGate.prototype.postInitialize = function () {
    var self = this, p = this.entity.script && this.entity.script.xrPortal;
    this._portal = p;
    if (!p) { console.error('ormeauGate: no xrPortal on this entity'); return; }
    // the green cube does nothing while the gate is up (it would start the Lagan story)
    var orig = p._onActivationButtonPressed;
    p._onActivationButtonPressed = function () {
        if (self._phase !== 'start' || self._choice !== 'door') return;
        return orig.apply(this, arguments);
    };
    // the green cube is replaced by the footprint mark: out of sight and out of reach
    if (p.activationButton) { p.activationButton.setLocalPosition(0, -60, 0); p.activationButton.enabled = false; }
    // launch: door straight ahead, startDistance away (laganSunset put it 0.55 m away, shifted for the cube)
    var sun = this.entity.script.laganSunset;
    if (sun) {
        sun._updatePortalPlacement = function () {
            var xr = this.app.xr;
            if (!xr || !xr.active || !p || this._portalMoved) return;
            var state = p._calibrationState;
            if (state !== 'ready' && state !== 'done') return;
            this._portalWait = (this._portalWait || 0) + 1;
            if (this._portalWait < 30) return;                      // let the head pose settle
            if (p._anchor && p._onAnchorChange) p._anchor.off('change', p._onAnchorChange, p);
            p.calibrationLongPressTime = 99999;
            p._calibrationState = 'done';
            if (p.calibReticle) p.calibReticle.enabled = false;
            var head = this.entity.getPosition().clone();
            var fwd = this.entity.forward.clone(); fwd.y = 0;
            if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
            fwd.normalize();
            var origin = head.clone();
            if (p._startPos) origin.y = p._startPos.y;
            var keep = p.portalDistance;
            p.portalDistance = self.startDistance;
            p._placePortalFrom(origin, fwd);
            p.portalDistance = keep;
            if (p.activationButton) p.activationButton.setLocalPosition(0, -60, 0);
            this._portalMoved = true;
            this._rackPlacedFor = null;
            this._xrWait = 30;
        };
    }
};

// ================= geometry: where things are =================
OrmeauGate.prototype._floorY = function () {
    return this.entity.parent ? this.entity.parent.getPosition().y : 0;
};

// P = doorway centre on the floor, S = start position on the floor, f = unit forward (start -> door), r = right
OrmeauGate.prototype._frame = function () {
    var p = this._portal, fy = this._floorY();
    var P, S;
    if (p && p._portalPlaced && p.portalGroup && p._startPos) {
        P = p.portalGroup.getPosition().clone(); S = p._startPos.clone();
    } else {
        // desktop test: doorway 2 m in front of the camera
        if (!this._deskFrame) {
            var e = this.entity.getPosition().clone(), fw = this.entity.forward.clone(); fw.y = 0;
            if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1);
            fw.normalize();
            this._deskFrame = { P: e.clone().add(fw.clone().mulScalar(2)), S: e.clone() };
        }
        P = this._deskFrame.P.clone(); S = this._deskFrame.S.clone();
    }
    P.y = fy; S.y = fy;
    var f = P.clone().sub(S); f.y = 0;
    if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
    f.normalize();
    S = P.clone().sub(f.clone().mulScalar(this.markDistance));   // the footprint mark, 2 steps in front of the doorway
    var r = new pc.Vec3().cross(f, pc.Vec3.UP).normalize();
    return { P: P, S: S, f: f, r: r, yawFacingUser: Math.atan2(-f.x, -f.z) * pc.math.RAD_TO_DEG, fy: fy };
};

// ================= loading helpers =================
OrmeauGate.prototype._loadGlb = function (name, url, cb) {
    var self = this;
    var a = new pc.Asset(name, 'container', { url: url });
    this.app.assets.add(a);
    a.ready(function () { cb(a); });
    a.on('error', function (err) { console.error('ormeauGate: ' + name + ' failed: ' + err); });
    this.app.assets.load(a);
    return a;
};

OrmeauGate.prototype._toLayer = function (ent, masked) {
    var self = this, rs = ent.findComponents('render');
    for (var i = 0; i < rs.length; i++) {
        rs[i].layers = [this._layer.id];
        rs[i].castShadows = false; rs[i].receiveShadows = false;
        var mis = rs[i].meshInstances || [];
        for (var j = 0; j < mis.length; j++) {
            var m = mis[j].material;
            if (masked && m && this._propMats.indexOf(m) === -1) this._propMats.push(m);
        }
    }
};

OrmeauGate.prototype._lights = function () {
    if (this._lightRoot) return;
    var root = new pc.Entity('OrmeauGateLights');
    var add = function (name, type, col, i, rot) {
        var l = new pc.Entity(name);
        l.addComponent('light', { type: type, color: new pc.Color(col[0], col[1], col[2]), intensity: i, castShadows: false, layers: [this._layer.id] });
        l.setEulerAngles(rot[0], rot[1], rot[2]);
        root.addChild(l);
    }.bind(this);
    add('ogSun', 'directional', [1.0, 0.95, 0.86], 1.1, [45, 30, 0]);
    add('ogFill', 'directional', [0.75, 0.82, 0.95], 0.45, [-30, 200, 0]);
    this.app.root.addChild(root);
    this._lightRoot = root;
};

// ================= the gate =================
OrmeauGate.prototype._buildGate = function () {
    if (this._gate) return;
    var self = this, S = this.gateScale;
    var root = new pc.Entity('OrmeauParkGate');
    this.app.root.addChild(root);
    this._gate = root;
    this._lights();
    // arch-shaped stencil mask (writes the doorway like xrPortal's mask plane, in its mask layer)
    var p = this._portal;
    if (p && p.portalMaskLayer) {
        var A = OG_ARCH, g = 0.03, hw = A.halfW * S + g, h0 = (A.spring - A.ground) * S + g, rise = A.rise * S + g;
        var pos = [0, 0, 0], idx = [], n = 24;
        pos.push(hw, 0, 0, hw, h0, 0);
        for (var i = 1; i < n; i++) { var t = Math.PI * i / n; pos.push(hw * Math.cos(t), h0 + rise * Math.sin(t), 0); }
        pos.push(-hw, h0, 0, -hw, 0, 0);
        // fan from the bottom centre (the shape is convex)
        var cnt = pos.length / 3;
        for (var k = 1; k < cnt - 1; k++) idx.push(0, k, k + 1);
        var mesh = new pc.Mesh(this.app.graphicsDevice);
        mesh.setPositions(pos); mesh.setIndices(idx); mesh.update();
        var mm = new pc.StandardMaterial();
        mm.depthWrite = false; mm.redWrite = mm.greenWrite = mm.blueWrite = mm.alphaWrite = false;
        mm.cull = pc.CULLFACE_NONE;
        mm.stencilFront = mm.stencilBack = p.maskStencil;
        mm.update();
        var me = new pc.Entity('OrmeauGateMask');
        me.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mm)], layers: [p.portalMaskLayer.id], castShadows: false });
        root.addChild(me);
        this._mask = me;
    }
    this._loadGlb('ormeauGateGlb', this.gateUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        e.setLocalScale(S, S, S);
        e.setLocalPosition(0, -OG_ARCH.ground * S, 0);
        root.addChild(e);
        self._toLayer(e, false);
        self._selfLight(e);
    });
    this._loadGlb('ormeauCrestGlb', this.crestUrl, function (a) {
        [-1, 1].forEach(function (side) {
            var e = a.resource.instantiateRenderEntity();
            var c = self.crestScale;
            e.setLocalScale(c, c, c);
            e.setLocalPosition(side * OG_ARCH.pillarX * S, self.crestHeight, self.crestOut);
            root.addChild(e);
            self._toLayer(e, false);
            self._selfLight(e);
        });
    });
};

// stone stays readable however dark the room is: base colour also used as a soft glow (set once, never per frame)
OrmeauGate.prototype._selfLight = function (ent, bright) {
    var b = bright !== undefined ? bright : this.gateBrightness, rs = ent.findComponents('render');
    for (var i = 0; i < rs.length; i++) {
        var mis = rs[i].meshInstances || [];
        for (var j = 0; j < mis.length; j++) {
            var m = mis[j].material;
            if (!m || m._ogLit) continue;
            m._ogLit = true;
            if (m.diffuseMap) { m.emissiveMap = m.diffuseMap; m.emissive = new pc.Color(b, b, b); }
            else if (m.diffuse) m.emissive = new pc.Color(m.diffuse.r * b, m.diffuse.g * b, m.diffuse.b * b);
            m.useSkybox = false;
            m.update();
        }
    }
};

OrmeauGate.prototype._placeGate = function () {
    if (!this._gate) return;
    var F = this._frame();
    this._gate.setPosition(F.P);
    this._gate.setEulerAngles(0, F.yawFacingUser, 0);
};

// ================= arrows: previous / next chapter, at every stop on the footprints =================
var OG_CHAPTERS = ['door', 'gate', 'home', 'library'];

OrmeauGate.prototype._textTex = function (w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    var tex = new pc.Texture(this.app.graphicsDevice, { width: w, height: h, mipmaps: true, anisotropy: 8, minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR });
    tex.setSource(cv);
    return tex;
};

OrmeauGate.prototype._unlitMat = function (tex) {
    var m = new pc.StandardMaterial();
    m.useLighting = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1);
    if (tex) { m.emissiveMap = tex; m.opacityMap = tex; m.opacityMapChannel = 'a'; }
    m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update();
    return m;
};

OrmeauGate.prototype._buildArrows = function () {
    if (this._arrowL) return;
    var self = this;
    var make = function (name, dir) {
        var mat = new pc.StandardMaterial();
        mat.useLighting = false; mat.diffuse = new pc.Color(0, 0, 0); mat.emissive = new pc.Color(0.95, 0.93, 0.88); mat.update();
        var e = new pc.Entity(name);
        e.addComponent('render', { type: 'cylinder', material: mat, castShadows: false, layers: [self._layer.id] });
        var tex = self._textTex(128, 128, function (c) {
            c.fillStyle = '#23303a'; c.beginPath();
            if (dir < 0) { c.moveTo(44, 24); c.lineTo(96, 64); c.lineTo(44, 104); } else { c.moveTo(84, 24); c.lineTo(32, 64); c.lineTo(84, 104); }   // drawn mirrored: the icon faces you
            c.closePath(); c.fill();
        });
        var icon = new pc.Entity(name + 'Icon');
        icon.addComponent('render', { type: 'plane', material: self._unlitMat(tex), castShadows: false, layers: [self._layer.id] });
        icon.setLocalPosition(0, 0.51, 0);
        e.addChild(icon);
        self.app.root.addChild(e);
        e._dir = dir;
        // the words under it
        var lt = self._textTex(512, 128, function (c, w, h) {
            c.fillStyle = '#1d2329'; c.beginPath(); if (c.roundRect) c.roundRect(4, 4, w - 8, h - 8, 30); else c.rect(4, 4, w - 8, h - 8); c.fill();
            c.fillStyle = '#ffe1a0'; c.font = '600 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(dir < 0 ? 'Previous chapter' : 'Next chapter', w / 2, h / 2 + 2);
        });
        var lab = new pc.Entity(name + 'Label');
        lab.addComponent('render', { type: 'plane', material: self._unlitMat(lt), castShadows: false, layers: [self._layer.id] });
        lab.setLocalScale(0.3, 1, 0.075);
        self.app.root.addChild(lab);
        e._label = lab;
        return e;
    };
    this._arrowL = make('OrmeauArrowLeft', -1);
    this._arrowR = make('OrmeauArrowRight', 1);
    this._arrowCool = 0;
};

OrmeauGate.prototype._portalReady = function () {
    var p = this._portal, inXr = !!(this.app.xr && this.app.xr.active);
    return !inXr || !!(p && p._portalPlaced);
};

// chapters already heard (or under way) can't be chosen again
OrmeauGate.prototype._chDone = function (c) {
    var g = this.entity.script.gashSwap, kh = this.entity.script.kowtherHome;
    if (c === 'door') return !!(g && g._started) || !!this._markUsed;
    if (c === 'gate') return !!this._v1On;
    if (c === 'home') return !kh || !kh.openDoorway || !!(kh._voiceOn || kh._state === 'done');
    if (c === 'library') { var il = this.entity.script.israelLibrary; return !il || !il.openDoorway || !!(il._voiceOn || il._state === 'done'); }
    return true;
};

OrmeauGate.prototype._avail = function () {
    var out = [];
    for (var i = 0; i < OG_CHAPTERS.length; i++) if (OG_CHAPTERS[i] === this._choice || !this._chDone(OG_CHAPTERS[i])) out.push(OG_CHAPTERS[i]);
    return out;
};

// next chapter not heard yet after `after` (wrapping round), or null
OrmeauGate.prototype._nextAvail = function (after) {
    var i0 = OG_CHAPTERS.indexOf(after);
    for (var k = 1; k <= OG_CHAPTERS.length; k++) { var c = OG_CHAPTERS[(i0 + k) % OG_CHAPTERS.length]; if (!this._chDone(c)) return c; }
    return null;
};

// a story is playing (Lagan, the park / farm, Kowther's room or her open door)
OrmeauGate.prototype._storyActive = function () {
    var g = this.entity.script.gashSwap, kh = this.entity.script.kowtherHome;
    if (g && g._started && !g._ended) return true;
    if (this._v1On && (this._phase === 'park' || this._phase === 'farm' || this._phase === 'gate')) return true;
    if (kh && (kh._state === 'open' || kh._state === 'inside')) return true;
    var il = this.entity.script.israelLibrary;
    if (il && (il._state === 'open' || il._state === 'inside')) return true;
    return false;
};
OrmeauGate.prototype._storyStarted = OrmeauGate.prototype._storyActive;

// standing at the footprints with a choice to make
OrmeauGate.prototype._canChoose = function () {
    if (!this._portalReady()) return false;
    var ph = this._phase, kh = this.entity.script.kowtherHome;
    if (ph === 'start') return !this._storyActive() && !this._markUsed;
    if (ph === 'return' || ph === 'next') return true;
    if (ph === 'gate') return !this._v1On && !this._inPark;
    if (ph === 'home') return !!(kh && kh._state === 'closed');
    if (ph === 'lib') { var il = this.entity.script.israelLibrary; return !!(il && il._state === 'closed'); }
    return false;
};

OrmeauGate.prototype._updateArrows = function (dt) {
    var show = this.arrows && this._canChoose();
    var list = show ? this._avail() : [], i = list.indexOf(this._choice);
    var hasL = show && i > 0, hasR = show && i >= 0 && i < list.length - 1;
    if (!hasL && !hasR) { if (this._arrowL) { this._arrowL.enabled = this._arrowR.enabled = false; this._arrowL._label.enabled = this._arrowR._label.enabled = false; } return; }
    this._buildArrows();
    var F = this._frame(), eye = this.entity.getPosition(), fl = this._flip || 1;
    this._arrowCool = Math.max(0, this._arrowCool - dt);
    var sun = this.entity.script.laganSunset, tips = (sun && sun._fingertips) ? sun._fingertips() : [];
    [this._arrowL, this._arrowR].forEach(function (b) {
        var on = b._dir < 0 ? hasL : hasR;
        b.enabled = on; b._label.enabled = on;
        if (!on) return;
        var pos = F.S.clone().add(F.r.clone().mulScalar(b._dir * this.arrowSide * fl)).sub(F.f.clone().mulScalar(0.1 * fl));
        pos.y = F.fy + this.arrowHeight;
        b.setPosition(pos);
        b.lookAt(eye); b.rotateLocal(-90, 0, 0);
        b.setLocalScale(0.11, 0.025, 0.11);
        var lp = pos.clone(); lp.y -= 0.12;
        b._label.setPosition(lp);
        b._label.lookAt(eye); b._label.rotateLocal(-90, 0, 0); b._label.rotateLocal(0, 180, 0);
        if (this._arrowCool <= 0) {
            for (var k = 0; k < tips.length; k++) {
                if (tips[k].distance(pos) < 0.08) { this._arrowCool = 1.2; this._swapChoice(b._dir); break; }
            }
        }
    }, this);
};

OrmeauGate.prototype._swapChoice = function (dir) {
    if (!this._canChoose()) return;
    var list = this._avail(), i = list.indexOf(this._choice), j = (i < 0 ? 0 : i) + (dir < 0 ? -1 : 1);
    if (j < 0 || j >= list.length) return;
    var kh = this.entity.script.kowtherHome, prev = this._choice, next = list[j], ph = this._phase;
    this._choice = next;
    if (ph === 'return' || ph === 'next') return;                 // nothing open yet: the label changes, the mark opens it
    // a doorway is up: close it, open the next one
    if (prev === 'gate') { if (this._gate) this._gate.enabled = false; this._dropPark(); this._gateOn = false; }
    if (prev === 'home' && kh) kh.openDoorway(false);
    var il = this.entity.script.israelLibrary;
    if (prev === 'library' && il) il.openDoorway(false);
    if (next === 'gate') { this._showGate(true); this._prevSide = null; if (ph !== 'start') this._phase = 'gate'; }
    else if (next === 'home') { this._showGate(true, true); kh.openDoorway(true); if (ph !== 'start') this._phase = 'home'; }
    else if (next === 'library') { this._showGate(true, true); il.openDoorway(true); if (ph !== 'start') this._phase = 'lib'; }
    else { this._showGate(false); if (ph !== 'start') { this._phase = 'start'; this._startShown = false; } }
};

// the mark has you at a stop: open the chosen doorway
OrmeauGate.prototype._openChosen = function () {
    var kh = this.entity.script.kowtherHome, c = this._choice;
    if (this._feet) this._feet.enabled = false;
    if (c === 'gate') this._toGate();
    else if (c === 'home') { this._phase = 'home'; this._showGate(true, true); if (kh) kh.openDoorway(true); }
    else if (c === 'library') { var il = this.entity.script.israelLibrary; this._phase = 'lib'; this._showGate(true, true); if (il) il.openDoorway(true); }
    else if (c === 'door') {
        this._phase = 'start'; this._showGate(false); this._markUsed = true;
        var p = this._portal;
        if (p && p._onActivationButtonPressed) p._onActivationButtonPressed();
    }
};

// called by kowtherHome when her chapter has faded out
OrmeauGate.prototype.chapterEnded = function (which) {
    var next = this._nextAvail(which);
    if (!next) { this._phase = 'end'; if (this._feet) this._feet.enabled = false; return; }
    this._choice = next;
    this._phase = 'next';
    this._resetMark();
};

// ================= doorway: balcony door <-> gate =================
// noGate: hide the balcony door and Lagan's things only (another doorway, Kowther's home, takes the place)
OrmeauGate.prototype._showGate = function (on, noGate) {
    var p = this._portal, sun = this.entity.script.laganSunset;
    if (sun) sun.balconyDoor = !on;
    if (p && p.maskPlane && p.maskPlane.render) p.maskPlane.render.enabled = !on;
    if (on && noGate) { if (this._gate) this._gate.enabled = false; }
    else if (on) { this._buildGate(); this._placeGate(); this._gate.enabled = true; this._loadPark(); }
    else { if (this._gate) this._gate.enabled = false; if (!this._chDone('door') || this._choice === 'door') this._restoreLagan(); }
    this._gateOn = on;
};

// things of the Lagan chapter that must stay out of the way while the gate is up
OrmeauGate.prototype._keepLaganAway = function () {
    var p = this._portal, sun = this.entity.script.laganSunset;
    if (p && p.doorFrame && p.doorFrame.enabled) p.doorFrame.enabled = false;
    if (sun && sun._door && sun._door.enabled) sun._door.enabled = false;
    if (p && p.activationButton && p.activationButton.enabled) p.activationButton.enabled = false;
    if (p && p.maskPlane && p.maskPlane.render && p.maskPlane.render.enabled) p.maskPlane.render.enabled = false;
    if (sun && sun._rack && sun._rack.enabled) sun._rack.enabled = false;
    // Lagan's sky, water and balcony are drawn through the doorway too: keep them out of the arch
    if (!this._laganEnts) {
        this._laganEnts = [];
        ['LaganSkyDome', 'LaganSunDisc', 'LaganWaterRipples', 'LaganReflection', 'LaganWaterOccluder', 'LaganBalcony', 'LaganBalconyRoomModel'].forEach(function (n) {
            var e = this.app.root.findByName(n); if (e) this._laganEnts.push(e);
        }, this);
    }
    for (var i = 0; i < this._laganEnts.length; i++) {
        var e = this._laganEnts[i];
        if (e.enabled) { e.enabled = false; e._ogHid = true; }
    }
};

// back to the balcony door (arrows, before any story): give Lagan its things back
OrmeauGate.prototype._restoreLagan = function () {
    var p = this._portal, sun = this.entity.script.laganSunset;
    if (p && p.activationButton) p.activationButton.enabled = true;
    if (sun && sun._rack) sun._rack.enabled = true;
    var L = this._laganEnts || [];
    for (var i = 0; i < L.length; i++) if (L[i]._ogHid) { L[i].enabled = true; L[i]._ogHid = false; }
    this._laganEnts = null;
};

// ================= return to the start position =================
OrmeauGate.prototype._toReturn = function () {
    if (this._phase !== 'start') return;
    this._phase = 'return';
    this._choice = this._nextAvail('door') || 'gate';
    this._freeGash();
    this._loadPark();                 // download while you walk back; nothing shows until the gate's mask is up
    this._resetMark();
};

// Gash is gone (evaporated): free its memory before the park comes in
OrmeauGate.prototype._freeGash = function () {
    var g = this.entity.script.gashSwap, p = this._portal;
    var e = g && g._gashEnt;
    if (e && e.gsplat) { try { e.removeComponent('gsplat'); } catch (err) { } }
    var a = g && g._gashAsset;
    if (a) { try { a.unload(); this.app.assets.remove(a); } catch (err2) { } g._gashAsset = null; }
    if (p && p._skateAsset === a) p._skateAsset = null;
};

OrmeauGate.prototype._buildFootprints = function () {
    if (this._feet) { this._feet.enabled = true; return; }
    var self = this, dev = this.app.graphicsDevice;
    var unlit = function (tex) {
        var m = new pc.StandardMaterial();
        m.useLighting = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1);
        if (tex) { m.emissiveMap = tex; m.opacityMap = tex; m.opacityMapChannel = 'a'; }
        m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update();
        return m;
    };
    var root = new pc.Entity('OrmeauStartFootprints');
    // floor: the footprint mark (Katya's symbol, glow colour), toes towards the doorway
    var floorMat = unlit(null);
    floorMat.opacity = 0; floorMat.update();
    this._feetMat = floorMat;
    var ta = new pc.Asset('ormeauFootprintsTex', 'texture', { url: this.markUrl }, { mipmaps: true });
    ta.on('load', function () {
        floorMat.emissiveMap = ta.resource; floorMat.opacityMap = ta.resource; floorMat.opacityMapChannel = 'a';
        floorMat.opacity = 1;
        floorMat.emissive = new pc.Color(self.markColor.r, self.markColor.g, self.markColor.b);
        floorMat.update();
    });
    ta.on('error', function (err) { console.error('ormeauGate: footprint picture failed: ' + err); });
    this.app.assets.add(ta); this.app.assets.load(ta);
    var fl = new pc.Entity('feet');
    fl.addComponent('render', { type: 'plane', material: floorMat, castShadows: false, layers: [this._layer.id] });
    fl.setLocalScale(0.62, 1, 0.62);
    fl.setLocalPosition(0, 0.01, 0);
    root.addChild(fl);
    // v5: the sign lies on the floor in front of the footprints (your side); its words change with what the mark does
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    var tex = new pc.Texture(dev, { width: 1024, height: 256, mipmaps: true, anisotropy: 8, minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR });
    var sg = new pc.Entity('sign');
    this._signMat = unlit(tex);
    sg.addComponent('render', { type: 'plane', material: this._signMat, castShadows: false, layers: [this._layer.id] });
    sg.setLocalScale(OG_SIGN[0], 1, OG_SIGN[1]);
    this.app.root.addChild(sg);
    this.app.root.addChild(root);
    this._feet = root; this._feetPlane = fl; this._sign = sg;
    this._signCanvas = cv; this._signTex = tex; this._signText = null;
};

OrmeauGate.prototype._setSign = function (l1, l2) {
    var key = l1 + '|' + l2;
    if (this._signText === key) return;
    this._signText = key;
    var c = this._signCanvas.getContext('2d');
    c.clearRect(0, 0, 1024, 256);
    c.fillStyle = '#1d2329';                       // v4: solid, so it reads over anything behind it
    c.beginPath(); if (c.roundRect) c.roundRect(8, 8, 1008, 240, 40); else c.rect(8, 8, 1008, 240); c.fill();
    c.fillStyle = '#ffe1a0'; c.font = '600 64px sans-serif'; c.textAlign = 'center';
    c.fillText(l1, 512, 108);
    c.fillText(l2, 512, 188);
    this._signTex.setSource(this._signCanvas);
};

var OG_SIGN = [1.1, 0.275];
// which side of the footprints you are on: 1 = the start side, -1 = the doorway side (you came back from a story)
OrmeauGate.prototype._updateFlip = function (F, eye) {
    var d = (eye.x - F.S.x) * F.f.x + (eye.z - F.S.z) * F.f.z;
    if (this._flip === undefined) this._flip = 1;
    if (d > 0.5) this._flip = -1; else if (d < -0.5) this._flip = 1;
    return this._flip;
};

// the mark on the floor: returns true once you have stood on it for a moment
OrmeauGate.prototype._updateMark = function (dt) {
    this._buildFootprints();
    var F = this._frame(), eye = this.entity.getPosition();
    this._feet.setPosition(F.S);
    this._feet.setEulerAngles(0, F.yawFacingUser, 0);   // toes point at the doorway
    var reg = this._markRegT !== undefined;
    var pulse = reg ? 1.06 : 1 + 0.04 * Math.sin(this._time * 3);
    this._feetPlane.setLocalScale(0.62 * pulse, 1, 0.62 * pulse);
    var fl = this._updateFlip(F, eye), ff = F.f.clone().mulScalar(fl);
    var sp = F.S.clone().sub(ff.clone().mulScalar(0.62)); sp.y = F.fy + 0.014;
    this._sign.setPosition(sp);
    this._sign.setEulerAngles(0, F.yawFacingUser + (fl < 0 ? 180 : 0), 0);    // reads from where you stand
    if (!reg) {
        var d = Math.hypot(eye.x - F.S.x, eye.z - F.S.z);
        this._onSpot = d < this.footprintRadius ? (this._onSpot || 0) + dt : 0;
        if (this._onSpot > 0.6) {
            // v3: it has you: footprints turn green, the sign goes first, then the doorway acts
            this._markRegT = this._time;
            this._tintMark(this.markOnColor);
        }
        this._signVis = true;
        return false;
    }
    var k = pc.math.clamp((this._time - this._markRegT) / 0.5, 0, 1);
    var sc = 1 - k;                                              // sign shrinks away first
    this._sign.setLocalScale(OG_SIGN[0] * Math.max(sc, 0.001), 1, OG_SIGN[1] * Math.max(sc, 0.001));
    if (k >= 1) this._signVis = false;
    if (this._time - this._markRegT >= 0.7 && !this._markFired) { this._markFired = true; return true; }
    return false;
};

OrmeauGate.prototype._tintMark = function (c) {
    if (!this._feetMat || !this._feetMat.emissiveMap) return;
    this._feetMat.emissive = new pc.Color(c.r, c.g, c.b);
    this._feetMat.update();
};

// show the mark again, waiting for you
OrmeauGate.prototype._resetMark = function () {
    this._markRegT = undefined; this._markFired = false; this._onSpot = 0;
    this._buildFootprints();
    this._feet.enabled = true;
    this._signVis = true;
    if (this._sign) this._sign.setLocalScale(OG_SIGN[0], 1, OG_SIGN[1]);
    this._tintMark(this.markColor);
};

// a stop between stories (after Lagan, after the farm, after Kowther): the mark opens the chosen chapter
OrmeauGate.prototype._updateReturn = function (dt) {
    this._setSign('Stand here for', 'the next story');
    if (this._updateMark(dt)) this._openChosen();
};

// before any story: the mark starts the Lagan story (in place of the green cube)
OrmeauGate.prototype._updateStartMark = function (dt) {
    var want = this._phase === 'start' && this._choice === 'door' && this._portalReady() && !this._storyActive() && !this._markUsed;
    if (!want) { if (this._feet && this._phase === 'start') this._feet.enabled = false; return; }
    if (!this._startShown) { this._startShown = true; this._resetMark(); }
    this._feet.enabled = true;
    this._setSign('Step onto the footprints', 'to begin');
    if (this._updateMark(dt)) {
        this._markUsed = true;
        this._feet.enabled = false;
        var p = this._portal;
        if (p && p._onActivationButtonPressed) p._onActivationButtonPressed();   // same as touching the cube
    }
};

OrmeauGate.prototype._toGate = function () {
    if (this._phase === 'gate' || this._phase === 'park' || this._phase === 'farm') return;
    this._phase = 'gate';
    this._choice = 'gate';
    this._onSpot = 0;
    if (this._feet) this._feet.enabled = false;
    this._showGate(true);
    this._inPark = false;
    this._prevSide = null;
};

// ================= the park scan =================
OrmeauGate.prototype._loadPark = function () {
    if (this._park) return;
    var self = this, p = this._portal;
    if (!p || !p.riverInsideLayer) return;
    var a = new pc.Asset('ormeauParkSplat', 'gsplat', { url: this.parkUrl });
    this.app.assets.add(a);
    var e = new pc.Entity('OrmeauParkSplat');
    this.app.root.addChild(e);
    this._park = { entity: e, asset: a, ready: false };
    a.on('load', function () {
        if (!self._park || self._park.asset !== a) return;
        e.addComponent('gsplat', { asset: a, layers: [p.riverInsideLayer.id] });
        if (e.gsplat) { e.gsplat.lodRangeMin = 5; e.gsplat.lodRangeMax = 5; }   // light (150k) until you step in
        self._park.ready = true;
        self._placePark();
    });
    a.on('error', function (err) { console.error('ormeauGate: park failed to load:', err); });
    this.app.assets.load(a);
};

OrmeauGate.prototype._dropPark = function () {
    var pk = this._park;
    if (!pk) return;
    this._park = null;
    try { pk.entity.destroy(); } catch (e) { }
    try { pk.asset.unload(); this.app.assets.remove(pk.asset); } catch (e2) { }
};

// tilt + scale from Ormeau Test; then turned (vertical only) so you face the bench, and shifted so the spot
// in front of the bench sits on your floor parkSpotAhead beyond the gate
OrmeauGate.prototype._placePark = function () {
    var pk = this._park;
    if (!pk) return;
    var e = pk.entity, F = this._frame(), sc = this.parkScale;
    e.setLocalScale(sc, sc, sc);
    e.setPosition(F.P);
    e.setRotation(new pc.Quat().setFromEulerAngles(this.parkTiltX, 0, this.parkTiltZ));
    var fr = new pc.Vec3(this.benchFront.x, this.benchFront.y, this.benchFront.z).normalize();
    var self = this;
    // bench frame in the world: fw = out of the bench towards the road, r = along the bench
    var frame = function () {
        var wt = e.getWorldTransform();
        var fw = wt.transformVector(fr); fw.y = 0; fw.normalize();
        var r = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize();
        var b = wt.transformPoint(new pc.Vec3(self.bench.x, self.bench.y, self.bench.z));
        return { fw: fw, r: r, b: b };
    };
    // v3: turn (vertical only) so you face along the road, then put the entry spot on your floor beyond the gate
    var B = frame();
    var faceW = B.r.clone().mulScalar(this.parkFace.x).add(B.fw.clone().mulScalar(this.parkFace.y));
    var turn = (Math.atan2(F.f.x, F.f.z) - Math.atan2(faceW.x, faceW.z)) * pc.math.RAD_TO_DEG;
    e.setRotation(new pc.Quat().mul2(new pc.Quat().setFromAxisAngle(pc.Vec3.UP, turn), e.getRotation()));
    B = frame();
    var spotW = B.b.clone().add(B.r.clone().mulScalar(this.parkEntry.x)).add(B.fw.clone().mulScalar(this.parkEntry.y));
    var target = F.P.clone().add(F.f.clone().mulScalar(this.parkSpotAhead));
    target.y = spotW.y - (B.b.y - (F.fy - this.parkDrop));        // bench ground level on your floor
    var shift = new pc.Vec3(target.x - spotW.x, (F.fy - this.parkDrop) - B.b.y, target.z - spotW.z);
    e.setPosition(e.getPosition().clone().add(shift));
    pk.placedAt = F.P.clone();
    B = frame();
    pk.benchW = B.b;
    pk.benchFrontW = B.fw;
    pk.benchAlongW = B.r;
    pk.spotW = F.P.clone().add(F.f.clone().mulScalar(this.parkSpotAhead)); pk.spotW.y = F.fy;
    pk.roadDir = F.f.clone();                                     // you face along the road
    var DR = this.dogRoad;                                        // v6: the dogs' tarmac, fixed to the bench
    pk.dogOrigin = B.b.clone().add(B.r.clone().mulScalar(DR.x)).add(B.fw.clone().mulScalar(DR.y)); pk.dogOrigin.y = F.fy;
    pk.dogDir = B.r.clone().mulScalar(DR.z).add(B.fw.clone().mulScalar(DR.w)); pk.dogDir.y = 0; pk.dogDir.normalize();
    this._spotW = pk.spotW.clone();
};

// ================= stencil: the park (and robin + dogs) only inside the arch until you step through =================
OrmeauGate.prototype._applyStencil = function () {
    var p = this._portal;
    if (!p || !p.portalOnlyStencil) return;
    var through = !this._inPark;
    var key = (through ? 'in' : 'out') + this._mats.length + ':' + this._propMats.length;
    if (key === this._stencilKey) return;
    this._stencilKey = key;
    var st = through ? p.portalOnlyStencil : p.outsidePortalStencil;
    this._propStencil = st;
    for (var i = 0; i < this._mats.length; i++) {
        var m = this._mats[i];
        m.depthTest = false; m.depthWrite = false;
        m.stencilFront = m.stencilBack = st; m.update();
    }
    for (var j = 0; j < this._propMats.length; j++) {
        var pm = this._propMats[j];
        pm.stencilFront = pm.stencilBack = st; pm.update();
    }
};

// stepping through the arch (your own test, so the gate works whatever xrPortal's door state is)
OrmeauGate.prototype._updateCrossing = function () {
    var F = this._frame(), eye = this.entity.getPosition();
    var rel = eye.clone().sub(F.P);
    var side = rel.dot(F.f) > 0, lat = Math.abs(rel.dot(F.r));
    if (this._prevSide !== null && this._prevSide !== undefined && side !== this._prevSide && lat < OG_ARCH.halfW * this.gateScale + 0.35) {
        this._inPark = side;
        this._stencilKey = null;
        if (side && (this._phase === 'gate' || (this._phase === 'start' && this._choice === 'gate'))) this._enterPark();
    }
    this._prevSide = side;
};

// ================= the park story =================
OrmeauGate.prototype._enterPark = function () {
    if (this._v1On) return;
    this._phase = 'park';
    this._v1On = true;
    this._crossT = this._time;
    this._v1T0 = this._time;
    this._play(this._v1);
};

OrmeauGate.prototype._v1Time = function () {
    if (!this._v1On) return -1;
    var au = this._v1;
    if (au && !au.paused && au.currentTime > 0) return au.currentTime;
    return this._time - this._v1T0;
};
OrmeauGate.prototype._v1Length = function () {
    var d = this._v1 && this._v1.duration;
    return (d && isFinite(d)) ? d : 45.4;
};

OrmeauGate.prototype._updatePark = function (dt) {
    var pk = this._park;
    if (pk && pk.ready && pk.entity.gsplat) {
        if (pk.placedAt && pk.placedAt.distance(this._frame().P) > 0.02) this._placePark();
        var full = this._inPark && this._crossT !== undefined && this._time - this._crossT >= this.openDelay;
        var g = pk.entity.gsplat, lo = full ? 0 : 5;
        if (g.lodRangeMin !== lo) g.lodRangeMin = lo;
        if (g.lodRangeMax !== 5) g.lodRangeMax = 5;
    }
    var t = this._v1Time();
    if (t < 0) return;
    // robin
    if (!this._robin && t >= this.robinAt) this._spawnRobin();
    if (this._robin) this._updateRobin(dt, t);
    // dogs
    if (!this._dogs && t >= this.dogsAt) this._spawnDogs();
    this._updateDogs();
    this._updateBasket(t);
    // park -> farm
    var burnAt = this._v1Length() - this.burnBeforeEnd;
    if (!this._farmLoaded && t >= burnAt - 8) { this._farmLoaded = true; this._loadFarm(); }
    if (this._farmBurnT === undefined && t >= burnAt) this._farmBurnT = this._time;
    if (!this._v2On && t >= this._v1Length() + this.voiceGap - 0.05) { this._v2On = true; this._v2T0 = this._time; this._play(this._v2); }
    if (this._v1 && this._v1.ended && !this._v2On) { this._v2On = true; this._v2T0 = this._time + this.voiceGap; var self = this; setTimeout(function () { self._play(self._v2); }, this.voiceGap * 1000); }
    this._updateBurn();
};

// ================= robin: perched idle, animated in code (Katya's robin brief, 3 variations) =================
// keys per variation: [time s, headYaw deg (+ = its left), headTilt (roll), headPitch (+ = down), dip 0..1, tail 0..1, wing 0..1]
var OG_ROBIN = {
    A: { len: 10, k: [[0, 0, 0, 0, 0, 0, 0], [1.5, 0, 0, 0, 0, 0, 0], [1.65, 35, 0, 0, 0, 0, 0], [3.0, 35, 0, 0, 0, 0, 0], [3.3, 35, 0, 5, 1, 1, 0.3], [4.5, 35, 0, 0, 0, 0, 0],
        [4.7, -45, 0, 0, 0, 0, 0], [6.0, -45, 18, 12, 0, 0, 0], [6.5, -45, 18, 12, 0, 0, 1], [8.0, -45, 18, 12, 0, 0, 0], [8.2, 0, 0, 0, 0, 0, 0], [10, 0, 0, 0, 0, 0, 0]] },
    B: { len: 10, k: [[0, 0, 0, 0, 0, 0, 0], [0.9, 0, 0, 0, 0, 0, 0], [1.05, -20, 22, 20, 0.25, 0, 0], [3.2, -20, 22, 20, 0.25, 0, 0], [3.35, 15, -14, 24, 0.3, 0, 0],
        [5.4, 15, -14, 24, 0.3, 0, 0], [5.6, 15, -14, 24, 0.3, 1, 0], [6.2, 15, -14, 24, 0.3, 0, 0], [7.4, 15, -14, 24, 0.3, 0, 0], [7.6, 0, 0, 0, 0, 0, 0], [10, 0, 0, 0, 0, 0, 0]] },
    C: { len: 10, k: [[0, 0, 0, 0, 0, 0, 0], [2.4, 0, 0, 0, 0, 0, 0], [2.6, 0, 0, 0, 0, 0, 1], [3.2, 0, 0, 0, 0, 0, 0], [5.0, 0, 0, 0, 0, 0, 0], [5.3, 0, 0, 4, 1, 1, 0.4],
        [6.6, 0, 0, 0, 0, 0, 0], [7.8, 0, 0, 0, 0, 0, 0], [7.95, 40, 10, 0, 0, 0, 0], [9.0, 40, 10, 0, 0, 0, 0], [9.2, 0, 0, 0, 0, 0, 0], [10, 0, 0, 0, 0, 0, 0]] }
};

OrmeauGate.prototype._spawnRobin = function () {
    var self = this;
    this._robin = { state: 'loading' };
    this._loadGlb('ormeauRobinGlb', this.robinUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        var holder = new pc.Entity('OrmeauRobin');
        holder.addChild(e);
        self.app.root.addChild(holder);
        self._toLayer(e, true);
        self._stencilKey = null;
        var s = self.robinSize / 4.7;                    // model is 4.7 units beak to tail, standing on y = 0, facing +z
        e.setLocalScale(s, s, s);
        var b = function (n) { return e.findByName(n); };
        var bones = { root: b('Root_M_01_38'), chest: b('Chest_M_023_27'), neck: b('Neck_M_024_26'), head: b('Head_M_025_25'), tail: b('Tail1_M_011_20'), spine: b('Spine1_M_022_28') };
        var rest = {};
        for (var k in bones) if (bones[k]) rest[k] = { r: bones[k].getLocalRotation().clone(), p: bones[k].getLocalPosition().clone() };
        self._robin = { state: 'on', holder: holder, model: e, bones: bones, rest: rest, t0: self._time, seq: ['A', 'C', 'B'], seqI: 0, clipT0: 0, amp: 1, blinkSeed: Math.random() * 10 };
        self._placeRobin();
    });
};

OrmeauGate.prototype._placeRobin = function () {
    var R = this._robin, pk = this._park;
    if (!R || !R.holder || !pk || !pk.benchW) return;
    var fw = pk.benchFrontW, right = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize();
    // fw points from the bench towards the path (towards you); your right when facing the bench = -right
    var pos = pk.benchW.clone().add(pc.Vec3.UP.clone().mulScalar(this.robinHeight)).sub(fw.clone().mulScalar(this.robinBack)).sub(right.clone().mulScalar(this.robinSide));
    var yaw = Math.atan2(fw.x, fw.z) * pc.math.RAD_TO_DEG + this.robinTurn;   // model +z (beak) towards you, turned a little
    var yr = yaw * pc.math.DEG_TO_RAD;
    pos.x += Math.sin(yr) * this.robinForward; pos.z += Math.cos(yr) * this.robinForward;   // v3: along the way it faces
    R.holder.setPosition(pos);
    R.holder.setEulerAngles(0, Math.atan2(fw.x, fw.z) * pc.math.RAD_TO_DEG + this.robinFace, 0);   // v5: turned towards the new entry
    R.base = pos.clone();
};

var _ogQ = new pc.Quat(), _ogQ2 = new pc.Quat(), _ogQ3 = new pc.Quat(), _ogV = new pc.Vec3();
// rotate a bone by q (given in the robin's own frame: y up, z beak-forward) on top of its rest pose
OrmeauGate.prototype._boneRot = function (bone, rest, q) {
    if (!bone) return;
    bone.setLocalRotation(rest.r);
    var mw = this._robin.model.getRotation();                       // robin frame -> world
    _ogQ2.copy(mw).invert();
    _ogQ3.mul2(mw, q).mul(_ogQ2);                                   // q in world
    _ogQ.mul2(_ogQ3, bone.getRotation());
    bone.setRotation(_ogQ);
};

OrmeauGate.prototype._robinKeys = function (clip, t) {
    var K = OG_ROBIN[clip].k, a = K[0], b = K[K.length - 1];
    for (var i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t <= K[i + 1][0]) { a = K[i]; b = K[i + 1]; break; }
    var span = Math.max(b[0] - a[0], 1e-3), u = pc.math.clamp((t - a[0]) / span, 0, 1);
    // quick moves (< 0.4 s) snap with fast-in / fast-out; slow ones (recoveries) ease softly
    var e = span < 0.4 ? 1 - Math.pow(1 - u, 3) : u * u * (3 - 2 * u);
    var out = [];
    for (var c = 1; c < 7; c++) out.push(a[c] + (b[c] - a[c]) * e);
    return out;
};

OrmeauGate.prototype._updateRobin = function (dt, vt) {
    var R = this._robin;
    if (!R || R.state !== 'on') return;
    var life = this._time - R.t0;
    var gone = vt >= this.robinAt + this.robinShowFor || this._farmBurnT !== undefined;
    if (gone && R.leaveT === undefined) R.leaveT = this._time;
    if (!R.placed && this._park && this._park.benchW) { this._placeRobin(); R.placed = true; }
    // which 10 s clip, with the order shuffled a little each round
    var ct = life - R.clipT0, clip = R.seq[R.seqI % R.seq.length];
    if (ct >= OG_ROBIN[clip].len) {
        R.clipT0 = life; R.seqI++; ct = 0; clip = R.seq[R.seqI % R.seq.length];
        R.amp = 0.8 + Math.random() * 0.35; R.mirror = Math.random() < 0.5 ? -1 : 1;
    }
    var k = this._robinKeys(clip, ct), amp = R.amp, mir = R.mirror || 1;
    var yaw = k[0] * amp * mir, tilt = k[1] * amp * mir, pitch = k[2] * amp, dip = k[3] * amp, tail = k[4], wing = k[5];
    // tiny breathing, never rhythmic bouncing
    var breath = Math.sin(life * 2 * Math.PI * 0.9) * 0.6;
    var B = R.bones, S = R.rest;
    if (B.root && S.root) {
        // curtsy: legs flex, body drops ~15% and leans forward (root translation is in the rig's own units)
        B.root.setLocalPosition(S.root.p.x, S.root.p.y, S.root.p.z);
        var rw = B.root.getPosition().clone();
        var downW = R.model.getWorldTransform().transformVector(new pc.Vec3(0, -0.28 * dip, 0.05 * dip));
        B.root.setPosition(rw.add(downW));
    }
    this._boneRot(B.spine, S.spine, _ogQ.setFromEulerAngles(14 * dip + breath * 0.5, 0, wing * 4 * Math.sin(this._time * 30) * (wing > 0.05 ? 1 : 0)).clone());
    this._boneRot(B.neck, S.neck, new pc.Quat().setFromEulerAngles(pitch * 0.3, yaw * 0.3, tilt * 0.3));
    this._boneRot(B.head, S.head, new pc.Quat().setFromEulerAngles(pitch * 0.7 - 10 * dip, yaw * 0.7, tilt * 0.7));
    // tail: quick flick up (lagging the dip a touch), slower return
    var tf = tail * (32 + 6 * Math.sin(R.seqI * 1.7));
    this._boneRot(B.tail, S.tail, new pc.Quat().setFromEulerAngles(tf, 0, 0));
    // arrive / leave: a little hop in and out
    var sIn = pc.math.clamp(life / 0.35, 0, 1), sOut = R.leaveT !== undefined ? 1 - pc.math.clamp((this._time - R.leaveT) / 0.35, 0, 1) : 1;
    var vis = Math.min(sIn, sOut);
    if (R.base) R.holder.setPosition(R.base.x, R.base.y + (1 - vis) * 0.05, R.base.z);
    R.holder.setLocalScale(vis, vis, vis);
    if (sOut <= 0) { R.holder.destroy(); R.state = 'gone'; }
};

// ================= dogs (Cascadeur, 30 s each, played once and held on the last pose) =================
OrmeauGate.prototype._spawnDogs = function () {
    var self = this;
    this._dogs = [];
    var spawn = function (name, url, side) {
        self._loadGlb(name, url, function (a) {
            var e = a.resource.instantiateRenderEntity();
            var holder = new pc.Entity(name);
            holder.addChild(e);
            self.app.root.addChild(holder);
            self._toLayer(e, true);
            self._stencilKey = null;
            OtsFx._showRenders(e, false);                        // hidden until the ghost particles have gathered
            var tr = a.resource.animations && a.resource.animations[0];
            if (tr) {
                e.addComponent('anim', { activate: true });
                e.anim.assignAnimation('park', tr.resource, undefined, 1, false);
            }
            var d = { holder: holder, model: e, side: side, t0: self._time, wait: 12 };   // let the animation pose the dog first
            self._dogs.push(d);
            self._placeDog(d);
        });
    };
    spawn('OrmeauDogCollie', this.collieUrl, this.collieSide);
    spawn('OrmeauDogPuppy', this.puppyUrl, this.puppySide);
};

// v3: the dogs' paths were re-mapped onto a straight road: their +x runs along the road away from you, z across it
OrmeauGate.prototype._placeDog = function (d) {
    var pk = this._park, F = this._frame();
    var S = pk && pk.dogOrigin ? pk.dogOrigin : (pk && pk.spotW ? pk.spotW : F.P.clone().add(F.f.clone().mulScalar(this.parkSpotAhead)));
    var dir = pk && pk.dogDir ? pk.dogDir : (pk && pk.roadDir ? pk.roadDir : F.f), right = new pc.Vec3().cross(dir, pc.Vec3.UP).normalize();
    var pos = S.clone().add(dir.clone().mulScalar(this.dogsAhead)).add(right.clone().mulScalar(d.side));
    pos.y = F.fy;
    d.holder.setPosition(pos);
    d.holder.setEulerAngles(0, Math.atan2(-dir.z, dir.x) * pc.math.RAD_TO_DEG, 0);
};

OrmeauGate.prototype._fxStencil = function () {
    var self = this;
    return function () { return self._propStencil || null; };
};

OrmeauGate.prototype._updateDogs = function () {
    if (!this._dogs) return;
    for (var i = 0; i < this._dogs.length; i++) {
        var d = this._dogs[i];
        if (d.wait > 0) { d.wait--; if (d.wait === 0) OtsFx.ghostIn(this.app, d.model, { count: 1400, size: 0.01, layer: this._layer, stencil: this._fxStencil(), duration: 1.6, seed: 31 + i }); }
        if (this._farmBurnT !== undefined && !d.out) {
            d.out = true;
            OtsFx.ghostOut(this.app, d.model, { count: 1400, size: 0.01, layer: this._layer, stencil: this._fxStencil(), duration: 2.2, seed: 41 + i });
            (function (h) { setTimeout(function () { try { h.destroy(); } catch (e) { } }, 2600); })(d.holder);
        }
    }
};

// ================= touch the robin, a dog or a cocoa tree: it evaporates =================
OrmeauGate.prototype._touching = function (ent, tips, pad) {
    var rs = ent.findComponents('render');
    for (var i = 0; i < rs.length; i++) {
        if (!rs[i].enabled) continue;
        var mis = rs[i].meshInstances || [];
        for (var j = 0; j < mis.length; j++) {
            var b = mis[j].aabb, c = b.center, h = b.halfExtents;
            for (var k = 0; k < tips.length; k++) {
                var t = tips[k];
                if (Math.abs(t.x - c.x) < h.x + pad && Math.abs(t.y - c.y) < h.y + pad && Math.abs(t.z - c.z) < h.z + pad) return true;
            }
        }
    }
    return false;
};

OrmeauGate.prototype._updateTouch = function () {
    if (!this.touchVanish) return;
    var sun = this.entity.script.laganSunset, tips = (sun && sun._fingertips) ? sun._fingertips() : [];
    if (!tips.length) return;
    var self = this, st = this._fxStencil();
    var R = this._robin;
    if (R && R.state === 'on' && R.model && this._touching(R.model, tips, 0.05)) {
        R.state = 'gone';
        OtsFx.ghostOut(this.app, R.model, { count: 700, size: 0.006, scatter: 0.35, rise: 0.3, layer: this._layer, stencil: st, duration: 1.8, seed: 21 });
        (function (h) { setTimeout(function () { try { h.destroy(); } catch (e) { } }, 300); })(R.holder);
    }
    (this._dogs || []).forEach(function (d, i) {
        if (d.out || d.wait > 0 || !d.model) return;
        if (self._touching(d.model, tips, 0.06)) {
            d.out = true;
            OtsFx.ghostOut(self.app, d.model, { count: 1400, size: 0.01, layer: self._layer, stencil: st, duration: 2.2, seed: 51 + i });
            (function (h) { setTimeout(function () { try { h.destroy(); } catch (e) { } }, 400); })(d.holder);
        }
    });
    var trees = this._trees || [];
    for (var i = trees.length - 1; i >= 0; i--) {
        var tr = trees[i];
        if (!tr.holder.enabled || !tr.grown) continue;
        if (!tr.pts) tr.pts = OtsFx.samplePoints(tr.model, 3000, 13 + i);     // the tree's own surface, once grown
        var hit = false, P3 = tr.pts;
        for (var k = 0; k < tips.length && !hit; k++) {
            var tx = tips[k].x, ty = tips[k].y, tz = tips[k].z;
            for (var q = 0; q < P3.length; q += 3) { var dx = P3[q] - tx, dy = P3[q + 1] - ty, dz = P3[q + 2] - tz; if (dx * dx + dy * dy + dz * dz < 0.0144) { hit = true; break; } }
        }
        if (!hit) continue;
        trees.splice(i, 1);
        OtsFx.ghostOut(this.app, tr.model, { count: 1600, size: 0.02, scatter: 1.4, rise: 1.0, color: [this.farmEndColor.r, this.farmEndColor.g, this.farmEndColor.b], duration: 3, layer: this._layer, stencil: st, seed: 71 + i });
        (function (h) { setTimeout(function () { try { h.destroy(); } catch (e) { } }, 400); })(tr.holder);
    }
};

// ================= palm farm: park burns away, farm builds out of fire =================
OrmeauGate.prototype._loadFarm = function () {
    var self = this, p = this._portal;
    var a = new pc.Asset('ormeauFarmSplat', 'gsplat', { url: this.farmUrl });
    this.app.assets.add(a);
    var e = new pc.Entity('OrmeauFarmSplat');
    this.app.root.addChild(e);
    this._farm = { entity: e, asset: a, ready: false };
    var F = this._frame();
    // as xrPortal places the farm in Ormeau Test: from the portal point at calibration (eye) height, turned with the portal
    var py = p._lastPortalPos ? p._lastPortalPos.y : F.fy + 1.6;
    var pyaw = p._lastPortalYaw !== undefined ? p._lastPortalYaw : Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG + 180;
    e.setPosition(F.P.x, py + this.farmDrop, F.P.z);
    e.setEulerAngles(0, pyaw + this.farmYaw, 0);
    a.on('load', function () {
        e.addComponent('gsplat', { asset: a, layers: [p.riverInsideLayer.id] });
        if (typeof BURN_GLSL !== 'undefined' && e.gsplat.setWorkBufferModifier) {
            e.gsplat.setWorkBufferModifier({ glsl: BURN_GLSL, wgsl: BURN_WGSL });
            self._burnParams(e.gsplat, 1, 0.9, 1.2);           // fully burnt = invisible until the swap
        }
        e.gsplat.lodRangeMin = 5; e.gsplat.lodRangeMax = 5;
        self._farm.ready = true;
    });
    this.app.assets.load(a);
};

OrmeauGate.prototype._burnParams = function (g, burn, freq, lift) {
    g.setParameter('uBurn', burn);
    g.setParameter('uBTime', this._time);
    g.setParameter('uBFreq', freq);
    g.setParameter('uBLift', lift);
    g.setParameter('uBEdge', [this.burnColor.r, this.burnColor.g, this.burnColor.b]);
};

OrmeauGate.prototype._updateBurn = function () {
    if (this._farmBurnT === undefined || this._burnDone) return;
    var pk = this._park, fm = this._farm, hasBurn = typeof BURN_GLSL !== 'undefined';
    if (pk && pk.entity.gsplat && hasBurn && !pk.burnOn) { pk.entity.gsplat.setWorkBufferModifier({ glsl: BURN_GLSL, wgsl: BURN_WGSL }); pk.burnOn = true; }
    if (fm && fm.ready && fm.readyAt === undefined) fm.readyAt = this._time;
    var aPark = pc.math.clamp((this._time - this._farmBurnT) / Math.max(this.crossfade, 0.5), 0, 1);
    var aFarm = fm && fm.readyAt !== undefined ? pc.math.clamp((this._time - Math.max(fm.readyAt, this._farmBurnT)) / Math.max(this.crossfade, 0.5), 0, 1) : 0;
    if (pk && pk.entity.gsplat && hasBurn) this._burnParams(pk.entity.gsplat, Math.min(1, aPark * 1.15), 0.9 * 6, 1.2 / 6);
    if (fm && fm.ready && hasBurn) {
        this._burnParams(fm.entity.gsplat, 1 - aFarm, 0.9, 1.2);
        if (aFarm > 0) { fm.entity.gsplat.lodRangeMin = 0; fm.entity.gsplat.lodRangeMax = 5; }
    }
    if (aPark >= 1 && (!fm || aFarm >= 1 || !hasBurn)) {
        this._dropPark();
        if (fm && fm.ready && fm.entity.gsplat) { try { fm.entity.gsplat.setWorkBufferModifier(null); } catch (e) { } fm.entity.gsplat.lodRangeMin = 0; }
        if (this._gate) this._gate.enabled = false;            // the farm is all around you now
        this._phase = 'farm';
        this._inPark = true; this._stencilKey = null;   // no doorway any more: the farm is everywhere
        this._burnDone = true;
    }
};

// ================= mango + cocoa trees in the palm farm =================
OrmeauGate.prototype._v2Time = function () {
    if (this._v2T0 === undefined) return -1;
    var au = this._v2;
    if (au && !au.paused && au.currentTime > 0) return au.currentTime;
    return this._time - this._v2T0;
};

OrmeauGate.prototype._updateTrees = function (dt) {
    var t = this._v2Time();
    if (t < 0 || this._farmEndT !== undefined) return;
    var self = this;
    if (!this._trees && t >= this.treesAt - 6) {
        // v3: four cocoa trees around you (load a little early, grow in on the cue)
        this._trees = [];
        var F = this._frame();
        var spot = this._spotW ? this._spotW.clone() : F.P.clone().add(F.f.clone().mulScalar(this.parkSpotAhead));
        this._loadGlb('OrmeauCocoaTree', this.cocoaUrl, function (a) {
            [45, 135, 225, 315].forEach(function (ang, i) {
                var e = a.resource.instantiateRenderEntity();
                var holder = new pc.Entity('OrmeauCocoaTree' + i);
                holder.addChild(e);
                self.app.root.addChild(holder);
                self._toLayer(e, true);
                if (i === 0) self._selfLight(e, 0.45);           // shared materials: once is enough
                self._stencilKey = null;
                var rad = (ang + Math.atan2(F.f.x, F.f.z) * pc.math.RAD_TO_DEG) * pc.math.DEG_TO_RAD;
                var R = self.treeRadius * (0.92 + 0.16 * ((i * 37) % 10) / 10);
                var pos = spot.clone().add(new pc.Vec3(Math.sin(rad) * R, 0, Math.cos(rad) * R));
                pos.y = F.fy;
                holder.setPosition(pos);
                holder.setEulerAngles(0, ang * 1.7 + 20 * i, 0);
                holder.setLocalScale(0.001, 0.001, 0.001);
                holder.enabled = false;
                self._trees.push({ holder: holder, model: e, scale: 0.9 + 0.2 * (i % 2) });
            });
        });
    }
    if (!this._trees || t < this.treesAt) return;
    var g = pc.math.clamp((t - this.treesAt) / Math.max(this.treeGrow, 0.3), 0, 1);
    g = 1 - Math.pow(1 - g, 3);                           // grows quickly, settles slowly
    for (var i = 0; i < this._trees.length; i++) {
        var h = this._trees[i].holder, s = Math.max(0.001, g) * this._trees[i].scale;
        if (!h.enabled) h.enabled = true;
        h.setLocalScale(s, s, s);
        if (g >= 1) this._trees[i].grown = true;
    }
};

// ================= picnic basket on the bench (small splat, comes and goes in white) =================
OrmeauGate.prototype._updateBasket = function (t) {
    var pk = this._park, p = this._portal, self = this;
    if (!this._basket && t >= this.basketAt - 3 && pk && pk.benchW && p && p.riverInsideLayer) {
        var a = new pc.Asset('ormeauBasket', 'gsplat', { url: this.basketUrl });
        this.app.assets.add(a);
        var e = new pc.Entity('OrmeauPicnicBasket');
        this.app.root.addChild(e);
        this._basket = { entity: e, asset: a, ready: false };
        var B = pk.benchW, fw = pk.benchFrontW, al = pk.benchAlongW || new pc.Vec3().cross(fw, pc.Vec3.UP);
        var pos = B.clone().add(al.clone().mulScalar(this.basketSpot.x)).add(pc.Vec3.UP.clone().mulScalar(this.basketSpot.y)).add(fw.clone().mulScalar(-this.basketSpot.z));
        e.setPosition(pos);
        e.setEulerAngles(0, Math.atan2(fw.x, fw.z) * pc.math.RAD_TO_DEG + 18, 0);
        a.on('load', function () {
            e.addComponent('gsplat', { asset: a, layers: [p.riverInsideLayer.id] });
            if (typeof BURN_GLSL !== 'undefined' && e.gsplat.setWorkBufferModifier) e.gsplat.setWorkBufferModifier({ glsl: BURN_GLSL, wgsl: BURN_WGSL });
            self._basket.ready = true;
        });
        this.app.assets.load(a);
    }
    var b = this._basket;
    if (!b || !b.ready || b.gone) return;
    var g = b.entity.gsplat;
    var rel = t - this.basketAt, burn;
    if (rel < 0) burn = 1;
    else if (rel < 1.6) burn = 1 - rel / 1.6;                                // gathers out of white
    else if (rel < this.basketFor - 1.6) burn = 0;
    else burn = Math.min(1, (rel - (this.basketFor - 1.6)) / 1.6);           // and goes again
    if (this._farmBurnT !== undefined) burn = 1;
    if (g && typeof BURN_GLSL !== 'undefined') {
        g.setParameter('uBurn', burn); g.setParameter('uBTime', this._time); g.setParameter('uBFreq', 9);
        g.setParameter('uBLift', 0.05); g.setParameter('uBEdge', [1.4, 1.4, 1.4]);
    }
    if (burn >= 1 && rel > 0) {
        b.gone = true;
        try { b.entity.destroy(); b.asset.unload(); this.app.assets.remove(b.asset); } catch (e) { }
    }
};

// ================= end of the farm voice: farm (and trees) dissolve in light green, footprints come back =================
OrmeauGate.prototype._updateFarmEnd = function () {
    var fm = this._farm, au = this._v2;
    if (this._phase !== 'farm' || !fm) return;
    var t = this._v2Time(), len = (au && au.duration && isFinite(au.duration)) ? au.duration : 77;
    if (this._farmEndT === undefined && (t >= len + 0.8 || (au && au.ended))) {
        this._farmEndT = this._time;
        var self = this;
        if (fm.entity.gsplat && typeof BURN_GLSL !== 'undefined') fm.entity.gsplat.setWorkBufferModifier({ glsl: BURN_GLSL, wgsl: BURN_WGSL });
        (this._trees || []).forEach(function (tr, i) {
            OtsFx.ghostOut(self.app, tr.model, { count: 1600, size: 0.02, scatter: 1.4, rise: 1.0, color: [self.farmEndColor.r, self.farmEndColor.g, self.farmEndColor.b], duration: 3, layer: self._layer, stencil: self._fxStencil(), seed: 61 + i });
            setTimeout(function () { try { tr.holder.destroy(); } catch (e) { } }, 3300);
        });
        this._trees = [];
    }
    if (this._farmEndT === undefined) return;
    var k = pc.math.clamp((this._time - this._farmEndT) / Math.max(this.farmEndTime, 0.5), 0, 1);
    if (fm.entity.gsplat && typeof BURN_GLSL !== 'undefined') {
        var g = fm.entity.gsplat;
        g.setParameter('uBurn', Math.min(1, k * 1.15)); g.setParameter('uBTime', this._time); g.setParameter('uBFreq', 0.9);
        g.setParameter('uBLift', 1.0); g.setParameter('uBEdge', [this.farmEndColor.r, this.farmEndColor.g, this.farmEndColor.b]);
    }
    if (k >= 1) {
        try { fm.entity.destroy(); fm.asset.unload(); this.app.assets.remove(fm.asset); } catch (e) { }
        this._farm = null;
        this._inPark = false; this._stencilKey = null;
        var nx = this._nextAvail('gate');
        if (nx) { this._choice = nx; this._phase = 'next'; this._resetMark(); } else this._phase = 'end';
    }
};

// footprints back: standing on them opens the next story (Kowther's home)
OrmeauGate.prototype._updateNext = function (dt) {
    if (this._phase !== 'next') return;
    this._updateReturn(dt);
};

// ================= Chapter 1 / 2 / 3 on the floor in front of the doorway =================
OrmeauGate.prototype._updateChapter = function () {
    var n = this.chapterLabels && this._canChoose() ? OG_CHAPTERS.indexOf(this._choice) + 1 : 0;
    if (!n) { if (this._chap) this._chap.enabled = false; return; }
    if (!this._chap) {
        var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
        var tex = new pc.Texture(this.app.graphicsDevice, { width: 1024, height: 256, mipmaps: true, anisotropy: 8, minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR });
        var m = new pc.StandardMaterial();
        m.useLighting = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1);
        m.emissiveMap = tex; m.opacityMap = tex; m.opacityMapChannel = 'a';
        m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update();
        var e = new pc.Entity('OrmeauChapterLabel');
        e.addComponent('render', { type: 'plane', material: m, castShadows: false, layers: [this._layer.id] });
        e.setLocalScale(0.9, 1, 0.225);
        this.app.root.addChild(e);
        this._chap = { e: e, cv: cv, tex: tex, n: 0 };
    }
    var C = this._chap;
    if (C.n !== n) {
        C.n = n;
        var c = C.cv.getContext('2d');
        c.clearRect(0, 0, 1024, 256);
        c.fillStyle = '#ffe1a0'; c.font = '600 150px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Chapter ' + n, 512, 132);
        C.tex.setSource(C.cv);
    }
    var F = this._frame();
    var fl = this._updateFlip(F, this.entity.getPosition());
    var pos = F.S.clone().add(F.f.clone().mulScalar(0.42 * fl)); pos.y = F.fy + 0.012;   // beyond the footprints as you face them
    C.e.setPosition(pos);
    C.e.setEulerAngles(0, F.yawFacingUser + (fl < 0 ? 180 : 0), 0);          // reads from where you stand
    C.e.enabled = true;
};

// ================= update =================
OrmeauGate.prototype.update = function (dt) {
    try { this._update(Math.min(dt, 0.1)); } catch (e) {
        if (this._err !== String(e)) { console.error('ormeauGate:', e); this._err = String(e); }
    }
};

OrmeauGate.prototype._update = function (dt) {
    this._time += dt;
    this._ensureCamLayer();
    var g = this.entity.script.gashSwap;
    if (g && g.debugPanel) g.debugPanel = false;                // the status panel by the cube is gone for good
    if (this._phase === 'start' && g && g._ended) this._toReturn();
    if (this._phase === 'return') { this._keepLaganAway(); this._updateReturn(dt); }
    else if (this._phase === 'next' && this._chDone('door')) this._keepLaganAway();
    if (this._gateOn) {
        this._keepLaganAway();
        this._placeGate();
        if (this._phase === 'gate' || this._phase === 'park' || this._phase === 'farm' || this._choice === 'gate') this._updateCrossing();
    }
    this._updateStartMark(dt);
    this._updateArrows(dt);
    this._updatePark(dt);
    this._updateTrees(dt);
    this._updateTouch();
    this._updateFarmEnd();
    this._updateNext(dt);
    this._updateChapter();
    if (this._sign) this._sign.enabled = !!(this._feet && this._feet.enabled && this._signVis);
    this._applyStencil();
};
