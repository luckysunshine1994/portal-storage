// kowther-home.js v2  (Open to Stay - Kowther chapter, Lagan Test)  4 Dec 2026
// v2: the house is the tunnel model from the start, with a separate plywood door in front (caution note on it);
//     house 1.2x smaller; once you are in, the tunnel becomes the plain brick wall and its doorway shows your real
//     room, dimmed; the floor around you stays faintly see-through (about 1 m) so nobody trips; the room starts with
//     its curtains open and they swing shut in the first ~18 s of her voice (Katya's six frames, painted on the
//     curtain wall; the scan's own curtain wall is removed behind them).
// Third doorway. Sits on the Camera after ormeauGate; ormeauGate opens it (arrows at the start, or the footprints
// after the palm farm). Needs xrPortal (layers, stencils), ormeauGate (doorway frame), ots-fx.js and lagan-birds.js
// (the starling flock code, LbFlock).
//
//  closed : a brick wall with a plywood-boarded door where the other doors stood, an A4 note taped on it:
//           "If you want to enter, touch the door".
//  open   : touch the plywood: it is gone, the doorway is a black tunnel. Nothing to see through it but dark.
//  inside : step through: Kowther's voice starts, the dark room with curtains is around you (tunnel fades as you go in).
//  Her words drive the rest (times are seconds into her recording, from the transcript):
//   89.7  "we don't have any problem with the food"  white shopping bags gather out of light
//  100.5  "we don't have anything"                    bags break into white particles
//  141.7  "even the police cannot stop them"          five slow blue flashes in the room
//  168.4  "my right is to feel safe"                  white starlings slip out from the light behind the curtains,
//                                                      a few, then more and more, circling the room ...
//  179.5  "I was scared about 12th of July"           ... until the room has gone white
//  184.4  "I'm from Muslim background"                a dark tower with a boat rises on your left, bottom to top
//  195.0  "they put the mosque on top"                a dark tower with a mosque rises on your right
//  200.5  (after "they burn it at the end")           both towers break into black particles that become starlings
//  211.6  "I felt, no, I'm not really safe here"      the starlings spell NOT SAFE, then scatter
//  end of the recording                                everything fades with the voice
// Desktop test: K = open this doorway, O = touch the door, I = step in, J = jump 10 s on in her recording.

var KowtherHome = pc.createScript('kowtherHome');

var KH_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/';
KowtherHome.attributes.add('plywoodUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-plywood-door.glb', title: 'Plywood door (blocks the doorway at first)' });
KowtherHome.attributes.add('wallUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-home-wall.glb', title: 'Brick wall with open doorway (once you are inside)' });
KowtherHome.attributes.add('tunnelUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-home-tunnel.glb', title: 'House with black tunnel' });
KowtherHome.attributes.add('roomUrl', { type: 'string', default: KH_GH + 'KowtherRoomDec2026Original/kowther-room-open-300k-v2.sog', title: 'Room (splat; curtain wall removed, the painted curtains go there)' });
KowtherHome.attributes.add('voiceUrl', { type: 'string', default: KH_GH + 'audio/Kowther_Home_edit_v2_4dec.mp3', title: 'Kowther voice' });
KowtherHome.attributes.add('bagUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-grocery-bag-white.glb', title: 'Shopping bag (white)' });
KowtherHome.attributes.add('boatTowerUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-tower-boat.glb', title: 'Tower with boat' });
KowtherHome.attributes.add('mosqueTowerUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-tower-mosque.glb', title: 'Tower with mosque' });
KowtherHome.attributes.add('volume', { type: 'number', default: 1, min: 0, max: 1, title: 'Voice volume' });
KowtherHome.attributes.add('houseScale', { type: 'number', default: 2.92, title: 'House size (2.92 = door opening ~0.63 x 1.75 m)' });
KowtherHome.attributes.add('noteHeight', { type: 'number', default: 1.45, title: 'A4 note: centre height (m)' });
KowtherHome.attributes.add('roomAhead', { type: 'number', default: 2.2, title: 'Room centre: this far beyond the door (m)' });
KowtherHome.attributes.add('roomTurn', { type: 'number', default: 0, title: 'Room: extra turn (deg)' });
KowtherHome.attributes.add('curtainUrls', { type: 'string', default: KH_GH + 'props/kowther/curtains-upper-{n}.jpg', title: 'Curtain frames 1-6, upper wall ({n} = frame)' });
KowtherHome.attributes.add('curtainsStart', { type: 'number', default: 6, title: 'Curtains start to swing shut at (s into her voice)' });
KowtherHome.attributes.add('curtainsEnd', { type: 'number', default: 18, title: 'Curtains fully shut by (s)' });
KowtherHome.attributes.add('nearSeeThrough', { type: 'number', default: 0.35, min: 0, max: 1, title: 'Floor around you: how solid (0 = your real room, 1 = scan)' });
KowtherHome.attributes.add('nearRadius', { type: 'number', default: 1.1, title: 'See-through radius around you (m)' });
KowtherHome.attributes.add('doorDim', { type: 'number', default: 0.55, min: 0, max: 1, title: 'Looking back out of the doorway: how dark (0 = clear)' });
KowtherHome.attributes.add('roomGain', { type: 'number', default: 1, title: 'Room brightness (1 = as darkened; lower = darker)' });
KowtherHome.attributes.add('cueBags', { type: 'number', default: 89.7, title: 'Bags appear (s)' });
KowtherHome.attributes.add('cueBagsGo', { type: 'number', default: 100.5, title: 'Bags break up (s)' });
KowtherHome.attributes.add('cuePolice', { type: 'number', default: 141.7, title: 'Blue flashes start (s)' });
KowtherHome.attributes.add('flashes', { type: 'number', default: 5, title: 'Number of blue flashes' });
KowtherHome.attributes.add('flashEvery', { type: 'number', default: 1.7, title: 'Seconds per flash (slow, no strobe)' });
KowtherHome.attributes.add('cueBirds', { type: 'number', default: 168.4, title: 'White starlings start (s)' });
KowtherHome.attributes.add('cueWhite', { type: 'number', default: 179.5, title: 'Room fully white by (s)' });
KowtherHome.attributes.add('cueBoat', { type: 'number', default: 184.4, title: 'Boat tower rises (s)' });
KowtherHome.attributes.add('cueMosque', { type: 'number', default: 195.0, title: 'Mosque tower rises (s)' });
KowtherHome.attributes.add('riseTime', { type: 'number', default: 7, title: 'Tower rises over (s)' });
KowtherHome.attributes.add('cueBreak', { type: 'number', default: 200.5, title: 'Towers break into black starlings (s)' });
KowtherHome.attributes.add('cueWords', { type: 'number', default: 211.6, title: 'Starlings spell NOT SAFE (s)' });
KowtherHome.attributes.add('wordsHold', { type: 'number', default: 4.5, title: 'Words hold for (s)' });
KowtherHome.attributes.add('towerHeight', { type: 'number', default: 7, title: 'Tower height (m)' });
KowtherHome.attributes.add('towerSide', { type: 'number', default: 3.2, title: 'Towers: this far left / right of you (m)' });
KowtherHome.attributes.add('towerAhead', { type: 'number', default: 3.0, title: 'Towers: this far ahead (m)' });
KowtherHome.attributes.add('birdCount', { type: 'number', default: 1100, title: 'Starlings (each flock)' });
KowtherHome.attributes.add('birdSize', { type: 'number', default: 0.05, title: 'Starling size (m)' });

// the light behind the curtains: bright splats of the room (room coordinates, metres), measured from the scan
var KH_CURTAIN = [-1.46,3.08,-1.49,0.05,3.14,-3.81,-1.68,3.12,-1.14,-0.48,1.26,-3.02,-1.43,3.04,-1.59,0.76,2.24,-4.69,-1.95,3.08,-0.78,-1.70,3.14,-1.08,-1.48,3.12,-1.38,0.67,3.17,-4.54,-1.59,3.14,-1.24,-1.80,3.15,-0.98,-1.45,2.80,-1.67,-1.84,3.11,-1.08,0.91,2.23,-4.57,-1.84,3.14,-0.98,-1.61,3.12,-1.25,0.79,2.09,-4.66,0.86,2.70,-4.57,0.58,3.18,-4.41,-1.65,3.12,-1.26,-0.31,3.15,-3.21,-1.75,3.13,-1.08,0.92,2.37,-4.55,-0.10,3.15,-3.57,-2.43,2.41,0.04,-0.33,3.15,-3.15,0.79,1.90,-4.67,-1.60,3.15,-1.28,-1.92,3.12,-0.92,-1.64,3.12,-1.27,-2.46,2.66,0.03,-0.47,1.54,-3.00,0.57,3.17,-4.30,-1.48,1.73,-1.66,-1.69,3.13,-1.12,0.84,3.02,-4.59,0.16,3.17,-3.85,-1.84,3.15,-0.87,0.79,2.27,-4.67,-1.47,1.30,-1.64,-1.78,3.10,-1.08,-0.27,3.16,-3.35,-1.43,2.99,-1.56,-2.45,3.15,-0.02,-1.50,1.20,-1.64,-1.99,3.12,-0.74,-0.36,3.05,-3.27,-0.35,3.11,-3.17,-1.44,3.12,-1.43,1.00,3.14,-4.41,-1.42,3.12,-1.60,-1.54,3.15,-1.34,0.83,1.89,-4.63,-2.45,3.15,-0.01,0.11,3.07,-3.85,0.80,1.88,-4.65,-1.85,3.11,-1.01,-1.85,3.13,-0.98,0.77,2.61,-4.67,-1.59,3.13,-1.18,0.80,2.27,-4.65,0.91,2.31,-4.56,-1.52,3.12,-1.31,-1.45,3.09,-1.56,-1.46,1.25,-1.64,-1.87,3.16,-0.91,-1.48,3.12,-1.40,-0.10,2.98,-3.55,0.78,1.64,-4.67,-0.27,3.15,-3.29,0.13,3.17,-3.86,-1.72,3.02,-1.10,-1.37,3.12,-1.52,0.80,1.94,-4.66,-1.49,3.10,-1.44,-1.41,3.06,-1.61,-1.45,3.04,-1.50,-1.89,3.13,-0.92,-0.25,3.15,-3.31,-1.58,3.07,-1.40,-0.47,3.12,-2.99,-1.40,3.12,-1.55,-1.41,2.98,-1.54,-0.32,3.15,-3.22,-1.38,3.13,-1.51,0.78,1.76,-4.68,-1.65,3.13,-1.24,-1.50,1.64,-1.65,-1.44,3.06,-1.52,-1.65,3.15,-1.18,-1.46,3.08,-1.53,-1.88,3.15,-0.88,0.86,2.37,-4.60,-2.34,2.94,0.08,-0.40,3.17,-3.06,0.04,3.17,-3.73,-1.46,3.03,-1.51,0.05,3.20,-3.74,-1.73,3.12,-1.13,-0.47,1.61,-3.00,-1.85,3.06,-1.08,-1.45,3.09,-1.52,-1.52,3.11,-1.40,-1.40,3.12,-1.48,-2.41,2.38,0.05,-1.45,3.03,-1.49,0.74,2.09,-4.71,-1.74,3.13,-1.07,-1.82,3.14,-1.05,-1.47,3.12,-1.44,-0.09,2.95,-3.53,-2.27,3.14,-0.34,-1.46,2.70,-1.66,0.87,2.00,-4.59,-0.19,3.15,-3.34,0.22,3.15,-4.02,-1.35,3.12,-1.55,0.76,2.87,-4.65,0.21,3.15,-4.05,-1.75,3.15,-0.99,0.83,2.15,-4.62,-0.14,3.15,-3.47,-1.55,3.12,-1.40,-2.49,2.92,-0.02,-1.84,3.02,-1.01,-1.37,3.16,-1.54,-1.68,3.17,-1.07,-0.11,3.05,-3.52,-1.83,3.13,-1.05,0.09,3.15,-3.83,0.81,2.29,-4.64,-1.46,3.07,-1.54,-1.94,3.14,-0.90,-2.43,2.59,0.03,-1.67,3.13,-1.19,-1.92,3.04,-0.89,-1.91,3.15,-0.73,0.83,2.94,-4.59,-1.64,3.13,-1.24,-2.15,3.11,-0.50,0.77,2.30,-4.69,-1.63,3.12,-1.28,-0.04,3.16,-3.62,-2.36,2.31,0.09,-2.10,3.16,-0.62,-1.44,3.11,-1.49,-1.55,3.12,-1.41,-1.67,3.14,-1.20,-1.56,3.14,-1.40];
// room footprint centre (room coordinates) and the direction from it to the curtain light
// curtain wall: plane through KH_WALL.c, along a, facing n (room coords); painted frames cover along +-2.85 m, 0..3.17 m high
var KH_WALL = { c: [-0.88, -2.32], a: [-0.575, 0.818], n: [0.818, 0.575], off: -0.2, half: 2.85, y0: 0.95, h: 3.17 };   // upper wall only: the bed is the scan's own
var KH_ROOM_CENTRE = [0.07, -1.31], KH_CURTAIN_DIR = [-0.99, -0.95];
// door opening of the house model (model units; wall front at z ~0.04, plywood at z -0.019)
var KH_DOOR = { halfW: 0.108, bottom: -0.42, top: 0.18, ground: -0.476, plywoodZ: -0.019, tunnelShift: -0.168, tunnelBack: -0.474 };

var KH_ROOM_GLSL = [
    'uniform float uGain;', 'uniform float uWhite;', 'uniform vec3 uFlash;', 'uniform vec3 uEyeL;', 'uniform float uNear;', 'uniform float uNearR;',
    'void modifySplatCenter(inout vec3 center) {}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {}',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  float l = dot(color.rgb, vec3(0.333));',
    '  color.rgb = color.rgb * uGain + uFlash * (0.25 + l * 2.0);',
    '  color.rgb = mix(color.rgb, vec3(1.0), uWhite);',
    '  float dh = length(center.xz - uEyeL.xz);',                              // faintly see-through floor around you
    '  float near = (1.0 - smoothstep(uNearR * 0.6, uNearR, dh)) * (1.0 - smoothstep(0.9, 1.4, center.y));',
    '  color.a *= mix(1.0, uNear, near * (1.0 - uWhite));',
    '}'
].join('\n');
var KH_ROOM_WGSL = [
    'uniform uGain: f32;', 'uniform uWhite: f32;', 'uniform uFlash: vec3f;', 'uniform uEyeL: vec3f;', 'uniform uNear: f32;', 'uniform uNearR: f32;',
    'fn modifySplatCenter(center: ptr<function, vec3f>) {}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  var c = *color; let l = dot(c.rgb, vec3f(0.333));',
    '  var rgb = c.rgb * uniform.uGain + uniform.uFlash * (0.25 + l * 2.0);',
    '  rgb = mix(rgb, vec3f(1.0), uniform.uWhite);',
    '  let dh = length(center.xz - uniform.uEyeL.xz);',
    '  let near = (1.0 - smoothstep(uniform.uNearR * 0.6, uniform.uNearR, dh)) * (1.0 - smoothstep(0.9, 1.4, center.y));',
    '  *color = vec4f(rgb, c.a * mix(1.0, uniform.uNear, near * (1.0 - uniform.uWhite)));',
    '}'
].join('\n');

// plain colour + alpha, alpha set per frame with setParameter('uAlpha') (StandardMaterial ignores that without update())
KowtherHome.veilMaterial = function (name, col, blend) {
    var m = new pc.ShaderMaterial({
        uniqueName: 'khVeil',
        vertexGLSL: 'attribute vec3 aPosition; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; void main() { gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }',
        fragmentGLSL: 'precision highp float; uniform vec3 uColor; uniform float uAlpha; void main() { gl_FragColor = vec4(uColor, uAlpha); }',
        attributes: { aPosition: pc.SEMANTIC_POSITION }
    });
    m.blendType = blend; m.depthTest = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uColor', col); m.setParameter('uAlpha', 0);
    m.update();
    return m;
};

KowtherHome.prototype.initialize = function () {
    var self = this;
    this._time = 0;
    this._state = 'off';
    this._inside = false;
    this._mats = [];
    this._maskedMats = [];
    var layers = this.app.scene.layers;
    this._props = new pc.Layer({ name: 'KowtherProps' });
    layers.push(this._props);
    this._ensureCam(this._props);
    this._au = new Audio();
    this._au.crossOrigin = 'anonymous'; this._au.preload = 'none'; this._au.src = this.voiceUrl; this._au.volume = this.volume;
    var unlock = function () {
        window.removeEventListener('pointerdown', unlock, true);
        if (self._voiceOn) return;
        var au = self._au; au.preload = 'auto'; au.muted = true;
        var p = au.play();
        var stop = function () { if (!self._voiceOn) { au.pause(); au.currentTime = 0; } au.muted = false; };
        if (p && p.then) p.then(stop, function () { au.muted = false; }); else stop();
    };
    window.addEventListener('pointerdown', unlock, true);
    this._onMat = function (material, camera, layer) {
        var p = self._portal;
        if (!p || layer !== p.riverInsideLayer || !self._room) return;
        if (self._mats.indexOf(material) === -1) self._mats.push(material);
    };
    this.app.systems.gsplat.on('material:created', this._onMat);
    this._onKey = function (e) {
        if (self.app.xr && self.app.xr.active) return;
        var k = e.key.toLowerCase();
        if (k === 'k') self.openDoorway(true);
        else if (k === 'o') self._openDoor();
        else if (k === 'i') { self._inside = true; self._enter(); }
        else if (k === 'j' && self._voiceOn) { self._t0 -= 10; if (!self._au.paused) self._au.currentTime += 10; }
    };
    window.addEventListener('keydown', this._onKey);
    this.on('destroy', function () {
        self.app.systems.gsplat.off('material:created', self._onMat);
        window.removeEventListener('keydown', self._onKey);
        self._au.pause(); self._au.src = '';
    });
};

KowtherHome.prototype.postInitialize = function () {
    this._portal = this.entity.script.xrPortal;
    this._og = this.entity.script.ormeauGate;
};

KowtherHome.prototype._ensureCam = function (layer) {
    var cam = this.entity.camera;
    if (cam && cam.layers.indexOf(layer.id) === -1) cam.layers = cam.layers.concat([layer.id]);
};

KowtherHome.prototype._frame = function () { return this._og._frame(); };

KowtherHome.prototype._loadGlb = function (name, url, cb) {
    var a = new pc.Asset(name, 'container', { url: url });
    this.app.assets.add(a);
    a.ready(function () { cb(a); });
    a.on('error', function (err) { console.error('kowtherHome: ' + name + ' failed: ' + err); });
    this.app.assets.load(a);
    return a;
};

KowtherHome.prototype._toProps = function (ent, masked) {
    var rs = ent.findComponents('render');
    for (var i = 0; i < rs.length; i++) {
        rs[i].layers = [this._props.id];
        rs[i].castShadows = false; rs[i].receiveShadows = false;
        if (masked) (rs[i].meshInstances || []).forEach(function (mi) { if (mi.material && this._maskedMats.indexOf(mi.material) === -1) this._maskedMats.push(mi.material); }, this);
    }
};

KowtherHome.prototype._lights = function () {
    if (this._lightRoot) return;
    var root = new pc.Entity('KowtherLights');
    var add = function (type, col, i, rot) {
        var l = new pc.Entity();
        l.addComponent('light', { type: type, color: new pc.Color(col[0], col[1], col[2]), intensity: i, castShadows: false, layers: [this._props.id] });
        l.setEulerAngles(rot[0], rot[1], rot[2]); root.addChild(l);
    }.bind(this);
    add('directional', [1, 0.97, 0.92], 1.0, [50, 20, 0]);
    add('directional', [0.8, 0.85, 0.95], 0.4, [-25, 200, 0]);
    this.app.root.addChild(root);
    this._lightRoot = root;
};

// ================= the doorway (called by ormeauGate) =================
KowtherHome.prototype.openDoorway = function (on) {
    if (!on) { if (this._house) this._house.enabled = false; if (this._state === 'closed' || this._state === 'open') this._state = 'off'; return; }
    this._maskedMats = this._maskedMats || [];
    this._lights();
    if (!this._house) this._buildHouse();
    this._house.enabled = true;
    if (this._state === 'off') this._state = 'closed';
    this._placeHouse();
};

KowtherHome.prototype._buildHouse = function () {
    var self = this, S = this.houseScale, p = this._portal;
    var root = new pc.Entity('KowtherHouse');
    this.app.root.addChild(root);
    this._house = root;
    this._loadGlb('khTunnel', this.tunnelUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        e.setLocalScale(S, S, S); e.setLocalPosition(0, -KH_DOOR.ground * S, KH_DOOR.tunnelShift * S);
        root.addChild(e); self._toProps(e, false); self._tunnel = e;
        e.enabled = !self._wallOn;
    });
    this._loadGlb('khPlywood', this.plywoodUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        e.setLocalScale(S, S, S); e.setLocalPosition(0, -KH_DOOR.ground * S, 0);
        root.addChild(e); self._toProps(e, false); self._plywood = e;
        e.enabled = self._state === 'closed';
    });
    this._loadGlb('khWall', this.wallUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        e.setLocalScale(S, S, S); e.setLocalPosition(0, -KH_DOOR.ground * S, 0);
        root.addChild(e); self._toProps(e, false); self._wall = e;
        e.enabled = !!self._wallOn;
    });
    // looking back out through the doorway from inside: your real room, dimmed so it does not pull you out
    var dm = KowtherHome.veilMaterial('khDoorDim', [0, 0, 0], pc.BLEND_NORMAL);
    dm.setParameter('uAlpha', this.doorDim); dm.update();
    var dmesh = new pc.Mesh(this.app.graphicsDevice), dw = KH_DOOR.halfW * S + 0.01, dh1 = (KH_DOOR.top - KH_DOOR.ground) * S;
    dmesh.setPositions([-dw, 0, 0, dw, 0, 0, dw, dh1, 0, -dw, dh1, 0]); dmesh.setIndices([0, 1, 2, 0, 2, 3]); dmesh.update();
    var dimE = new pc.Entity('KowtherDoorDim');
    dimE.addComponent('render', { meshInstances: [new pc.MeshInstance(dmesh, dm)], layers: [this._props.id], castShadows: false });
    dimE.enabled = false;
    root.addChild(dimE);
    this._doorDim = dimE;
    // the dark inside of the tunnel: a black box behind the doorway, shown once the plywood has gone
    var bm = KowtherHome.veilMaterial('khTunnelDark', [0.005, 0.005, 0.008], pc.BLEND_NORMAL);
    bm.setParameter('uAlpha', 1); bm.depthTest = true; bm.update();
    var depthT = -KH_DOOR.tunnelBack * S + 0.1, wT = KH_DOOR.halfW * 2 * S + 0.12, hT = (KH_DOOR.top - KH_DOOR.ground) * S + 0.1;
    var box = new pc.Entity('KowtherTunnelDark');
    box.addComponent('render', { type: 'box', material: bm, castShadows: false, layers: [this._props.id] });
    box.setLocalScale(wT, hT, depthT);
    box.setLocalPosition(0, hT / 2, -depthT / 2 + 0.02);
    box.enabled = false;
    root.addChild(box);
    this._tunnelDark = box;
    // A4 note, taped on the plywood
    var cv = document.createElement('canvas'); cv.width = 420; cv.height = 594;
    var c = cv.getContext('2d');
    c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 420, 594);
    c.fillStyle = 'rgba(210,200,170,0.85)';
    [[-20, 10, -0.5], [360, 6, 0.45], [-16, 560, 0.4], [356, 556, -0.5]].forEach(function (t) { c.save(); c.translate(t[0] + 40, t[1] + 12); c.rotate(t[2]); c.fillRect(-42, -13, 84, 26); c.restore(); });
    c.fillStyle = '#1b1b1b'; c.textAlign = 'center';
    c.font = '700 40px Georgia, serif'; c.fillText('Please note', 210, 150);
    c.font = '500 32px Georgia, serif';
    ['This story speaks about', 'racism and fear.'].forEach(function (l, i) { c.fillText(l, 210, 225 + i * 44); });
    c.font = '600 36px Georgia, serif';
    ['Touch the door to enter,', 'or choose another door.'].forEach(function (l, i) { c.fillText(l, 210, 355 + i * 52); });
    var tex = new pc.Texture(this.app.graphicsDevice, { width: 420, height: 594, mipmaps: false }); tex.setSource(cv);
    var nm = new pc.StandardMaterial();
    nm.useLighting = false; nm.diffuse = new pc.Color(0, 0, 0); nm.emissive = new pc.Color(0.85, 0.85, 0.85); nm.emissiveMap = tex; nm.cull = pc.CULLFACE_NONE; nm.update();
    var note = new pc.Entity('KowtherNote');
    note.addComponent('render', { type: 'plane', material: nm, castShadows: false, layers: [this._props.id] });
    note.setLocalScale(0.21, 1, 0.297);
    note.setLocalEulerAngles(90, 0, 0);
    note.setLocalPosition(0.01, Math.min(this.noteHeight, (KH_DOOR.top - KH_DOOR.ground) * S - 0.25), -0.011 * S + 0.012);
    root.addChild(note);
    this._note = note;
    // doorway mask (writes the stencil like xrPortal's mask plane)
    if (p && p.portalMaskLayer) {
        var hw = KH_DOOR.halfW * S + 0.02, h0 = (KH_DOOR.bottom - KH_DOOR.ground) * S, h1 = (KH_DOOR.top - KH_DOOR.ground) * S + 0.02;
        var mesh = new pc.Mesh(this.app.graphicsDevice);
        mesh.setPositions([-hw, 0, 0, hw, 0, 0, hw, h1, 0, -hw, h1, 0]); mesh.setIndices([0, 1, 2, 0, 2, 3]); mesh.update();
        var mm = new pc.StandardMaterial();
        mm.depthWrite = false; mm.redWrite = mm.greenWrite = mm.blueWrite = mm.alphaWrite = false; mm.cull = pc.CULLFACE_NONE;
        mm.stencilFront = mm.stencilBack = p.maskStencil; mm.update();
        var me = new pc.Entity('KowtherDoorMask');
        me.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mm)], layers: [p.portalMaskLayer.id], castShadows: false });
        root.addChild(me);
        this._mask = me;
    }
};

KowtherHome.prototype._placeHouse = function () {
    if (!this._house) return;
    var F = this._frame();
    this._house.setPosition(F.P);
    this._house.setEulerAngles(0, F.yawFacingUser, 0);
};

KowtherHome.prototype._openDoor = function () {
    if (this._state !== 'closed') return;
    this._state = 'open';
    if (this._plywood) this._plywood.enabled = false;
    if (this._note) this._note.enabled = false;
    if (this._tunnelDark) this._tunnelDark.enabled = true;
    this._loadRoom();                                           // download now, show only once you are inside
    this._au.preload = 'auto'; this._au.load();
};

KowtherHome.prototype._updateDoorTouch = function () {
    if (this._state !== 'closed' || !this._house) return;
    var sun = this.entity.script.laganSunset, tips = (sun && sun._fingertips) ? sun._fingertips() : [];
    if (!tips.length) return;
    var F = this._frame(), S = this.houseScale;
    for (var i = 0; i < tips.length; i++) {
        var rel = tips[i].clone().sub(F.P);
        var along = rel.dot(F.f), lat = Math.abs(rel.dot(F.r)), y = tips[i].y - F.fy;
        var plyPlane = 0.011 * S;                             // plywood front face, just beyond the door centre line
        if (Math.abs(along - plyPlane) < 0.12 && lat < KH_DOOR.halfW * S + 0.05 && y > 0.3 && y < (KH_DOOR.top - KH_DOOR.ground) * S) { this._openDoor(); return; }
    }
};

// ================= the room =================
KowtherHome.prototype._loadRoom = function () {
    if (this._room) return;
    var self = this, p = this._portal;
    var layer = (p && p.riverInsideLayer) || this.app.scene.layers.getLayerById(pc.LAYERID_WORLD);
    var a = new pc.Asset('kowtherRoom', 'gsplat', { url: this.roomUrl });
    this.app.assets.add(a);
    var e = new pc.Entity('KowtherRoom');
    this.app.root.addChild(e);
    this._room = { entity: e, asset: a, ready: false };
    a.on('load', function () {
        e.addComponent('gsplat', { asset: a, layers: [layer.id] });
        if (e.gsplat.setWorkBufferModifier) e.gsplat.setWorkBufferModifier({ glsl: KH_ROOM_GLSL, wgsl: KH_ROOM_WGSL });
        e.gsplat.enabled = self._inside;
        self._room.ready = true;
        self._placeRoom();
    });
    a.on('error', function (err) { console.error('kowtherHome: room failed:', err); });
    this.app.assets.load(a);
    // darkness behind the room (its gaps are dark, not your real room) and two veils in front of it
    var layers = this.app.scene.layers;
    var mkLayer = function (name, before) {
        var L = new pc.Layer({ name: name });
        var ref = p && p.riverInsideLayer ? layers.getTransparentIndex(p.riverInsideLayer) : layers.layerList.length - 1;
        layers.insertTransparent(L, before ? ref : ref + 1);
        self._ensureCam(L);
        return L;
    };
    this._backLayer = mkLayer('KowtherBack', true);
    this._veilLayer = mkLayer('KowtherVeil', false);
    var sphere = function (name, layer, col, blend) {
        var m = KowtherHome.veilMaterial(name, col, blend);
        var s = new pc.Entity(name);
        s.addComponent('render', { type: 'sphere', material: m, castShadows: false, layers: [layer.id] });
        s.setLocalScale(30, 30, 30);
        s.enabled = false;
        self.app.root.addChild(s);
        self._maskedMats.push(m);
        return { e: s, m: m };
    };
    this._back = sphere('KowtherDark', this._backLayer, [0.004, 0.004, 0.006], pc.BLEND_NORMAL);
    // the backdrop thins out below the horizon, so the floor around you stays faintly visible (with uNear on the splats)
    var bmat = new pc.ShaderMaterial({
        uniqueName: 'khBackdrop',
        vertexGLSL: 'attribute vec3 aPosition; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying float vDy; void main() { vDy = normalize(aPosition).y; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }',
        fragmentGLSL: 'precision highp float; uniform float uAlpha; uniform float uLow; varying float vDy; void main() { gl_FragColor = vec4(0.004, 0.004, 0.006, uAlpha * mix(uLow, 1.0, smoothstep(-0.85, -0.35, vDy))); }',
        attributes: { aPosition: pc.SEMANTIC_POSITION }
    });
    bmat.blendType = pc.BLEND_NORMAL; bmat.depthTest = false; bmat.depthWrite = false; bmat.cull = pc.CULLFACE_NONE;
    bmat.setParameter('uAlpha', 1); bmat.setParameter('uLow', this.nearSeeThrough); bmat.update();
    this._back.e.render.meshInstances[0].material = bmat;
    this._maskedMats.splice(this._maskedMats.indexOf(this._back.m), 1, bmat);
    this._back.m = bmat;
    // the painted curtains: their own layer between the backdrop and the room scan
    this._curtLayer = mkLayer('KowtherCurtains', true);
    this._buildCurtains();
    this._white = sphere('KowtherWhite', this._veilLayer, [1, 1, 1], pc.BLEND_NORMAL);
    this._blue = sphere('KowtherBlue', this._veilLayer, [0.15, 0.35, 1.0], pc.BLEND_ADDITIVEALPHA);
};

// a quad on the curtain wall (room coordinates, child of the room) crossfading Katya's six frames
KowtherHome.prototype._buildCurtains = function () {
    var self = this, W = KH_WALL, dev = this.app.graphicsDevice;
    var P = function (al, y) { return [W.c[0] + W.a[0] * al + W.n[0] * W.off, y, W.c[1] + W.a[1] * al + W.n[1] * W.off]; };
    // image left edge = +a side (seen from the room, +a is to your left)
    var pos = [].concat(P(W.half, W.h), P(-W.half, W.h), P(-W.half, W.y0), P(W.half, W.y0));
    var mesh = new pc.Mesh(dev);
    mesh.setPositions(pos); mesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]); mesh.setIndices([0, 1, 2, 0, 2, 3]); mesh.update();
    var vs = 'attribute vec3 aPosition; attribute vec2 aUv0; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; void main() { vUv = aUv0; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }';
    var fs = [
        'precision highp float;',
        'uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uGain; uniform float uWhite; uniform vec3 uFlash;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec3 c = mix(texture2D(uA, vUv).rgb, texture2D(uB, vUv).rgb, uMix);',
        '  c *= uGain;',
        '  float l = dot(c, vec3(0.333));',
        '  c += uFlash * (0.25 + l * 2.0);',
        '  float a = smoothstep(0.0, 0.1, vUv.y > 0.0 ? 1.0 - vUv.y : 0.0);',   // soft bottom edge into the scan below
        '  gl_FragColor = vec4(mix(c, vec3(1.0), uWhite), a);',
        '}'
    ].join('\n');
    var m = new pc.ShaderMaterial({ uniqueName: 'khCurtains', vertexGLSL: vs, fragmentGLSL: fs, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.blendType = pc.BLEND_NORMAL; m.depthTest = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uMix', 0); m.setParameter('uGain', 1); m.setParameter('uWhite', 0); m.setParameter('uFlash', [0, 0, 0]);
    m.update();
    this._maskedMats.push(m);
    var e = new pc.Entity('KowtherCurtains');
    e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, m)], layers: [this._curtLayer.id], castShadows: false });
    e.enabled = false;
    this._room.entity.addChild(e);
    this._curt = { entity: e, mat: m, tex: [], shown: -1 };
    for (var i = 1; i <= 6; i++) (function (i) {
        var a = new pc.Asset('khCurtain' + i, 'texture', { url: self.curtainUrls.replace('{n}', i) }, { mipmaps: true });
        a.ready(function () { self._curt.tex[i - 1] = a.resource; self._curt.shown = -1; });
        self.app.assets.add(a); self.app.assets.load(a);
    })(i);
};

KowtherHome.prototype._updateCurtains = function (vt, gain, white, flash) {
    var C = this._curt;
    if (!C) return;
    C.entity.enabled = this._inside && !this._ended && !!C.tex[0];
    if (!C.entity.enabled) return;
    // 0..5 through the six frames between curtainsStart and curtainsEnd; before: open, after: shut
    var f = vt < 0 ? 0 : pc.math.clamp((vt - this.curtainsStart) / Math.max(this.curtainsEnd - this.curtainsStart, 1), 0, 1) * 5;
    var i0 = Math.floor(f), i1 = Math.min(5, i0 + 1), k = f - i0;
    k = k * k * (3 - 2 * k);
    var A = C.tex[i0] || C.tex[0], B = C.tex[i1] || A;
    var key = i0 + ':' + i1 + ':' + (A ? 1 : 0) + (B ? 1 : 0);
    if (key !== C.shown) { C.shown = key; C.mat.setParameter('uA', A); C.mat.setParameter('uB', B); }
    C.mat.setParameter('uMix', k);
    C.mat.setParameter('uGain', gain);
    C.mat.setParameter('uWhite', white);
    C.mat.setParameter('uFlash', flash);
};

KowtherHome.prototype._placeRoom = function () {
    var r = this._room;
    if (!r) return;
    var F = this._frame();
    var want = Math.atan2(F.f.x, F.f.z), have = Math.atan2(KH_CURTAIN_DIR[0], KH_CURTAIN_DIR[1]);
    var yaw = (want - have) * pc.math.RAD_TO_DEG + this.roomTurn;
    r.entity.setEulerAngles(0, yaw, 0);
    var c = r.entity.getWorldTransform().transformVector(new pc.Vec3(KH_ROOM_CENTRE[0], 0, KH_ROOM_CENTRE[1]));
    var target = F.P.clone().add(F.f.clone().mulScalar(this.roomAhead));
    r.entity.setPosition(target.x - c.x, F.fy, target.z - c.z);
    this._roomYaw = yaw;
};

KowtherHome.prototype._curtainWorld = function (i) {
    var r = this._room, k = i % (KH_CURTAIN.length / 3);
    var v = new pc.Vec3(KH_CURTAIN[k * 3], KH_CURTAIN[k * 3 + 1], KH_CURTAIN[k * 3 + 2]);
    return r ? r.entity.getWorldTransform().transformPoint(v) : v;
};

// ================= stepping in =================
KowtherHome.prototype._updateCrossing = function () {
    if (this._state !== 'open' && this._state !== 'inside') return;
    var F = this._frame(), eye = this.entity.getPosition();
    var rel = eye.clone().sub(F.P), side = rel.dot(F.f) > 0, lat = Math.abs(rel.dot(F.r));
    if (this._prevSide !== undefined && side !== this._prevSide && lat < KH_DOOR.halfW * this.houseScale + 0.4) {
        this._inside = side;
        if (side) this._enter();
    }
    this._prevSide = side;
};

KowtherHome.prototype._enter = function () {
    if (this._state === 'open' || this._state === 'closed') { this._state = 'inside'; if (!this._room) this._loadRoom(); }
    if (this._voiceOn) return;
    this._voiceOn = true;
    this._t0 = this._time;
    this._au.muted = false; this._au.currentTime = 0;
    var pr = this._au.play();
    if (pr && pr.catch) pr.catch(function (e) { console.error('kowtherHome: voice could not play:', e); });
};

KowtherHome.prototype._vt = function () {
    if (!this._voiceOn) return -1;
    var au = this._au;
    if (au && !au.paused && au.currentTime > 0) return au.currentTime;
    return this._time - this._t0;
};

// ================= stencil: the room and everything in it only inside =================
KowtherHome.prototype._stencil = function () {
    var p = this._portal;
    if (!p || !p.portalOnlyStencil) return null;
    return this._inside ? p.outsidePortalStencil : p.portalOnlyStencil;
};

KowtherHome.prototype._applyStencil = function () {
    var st = this._stencil(), i;
    for (i = 0; i < this._mats.length; i++) {
        var m = this._mats[i];
        if (m.stencilFront !== st || m.depthTest) { m.depthTest = false; m.depthWrite = false; m.stencilFront = m.stencilBack = st; m.update(); }
    }
    var mm = this._maskedMats || [];
    for (i = 0; i < mm.length; i++) if (mm[i].stencilFront !== st) { mm[i].stencilFront = mm[i].stencilBack = st; mm[i].update(); }
};

// ================= towers: dark, rising bottom to top =================
KowtherHome.prototype._towerMat = function (src) {
    var vs = [
        'attribute vec3 aPosition; attribute vec3 aNormal; attribute vec2 aUv0;',
        'uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; uniform mat3 matrix_normal;',
        'varying vec2 vUv; varying vec3 vN; varying float vY;',
        'void main() { vec4 w = matrix_model * vec4(aPosition, 1.0); vY = w.y; vUv = aUv0; vN = normalize(matrix_normal * aNormal); gl_Position = matrix_viewProjection * w; }'
    ].join('\n');
    var fs = [
        'precision highp float;',
        'uniform sampler2D uTex; uniform float uReveal; uniform float uDark; uniform float uFloor;',
        'varying vec2 vUv; varying vec3 vN; varying float vY;',
        'void main() {',
        '  if (vY - uFloor > uReveal) discard;',
        '  vec3 c = texture2D(uTex, vUv).rgb;',
        '  float sh = 0.55 + 0.45 * max(dot(normalize(vN), normalize(vec3(0.3, 0.8, 0.4))), 0.0);',
        '  float edge = smoothstep(0.35, 0.0, uReveal - (vY - uFloor));',      // soft dark band at the rising edge
        '  vec3 lin = c * uDark * sh * (1.0 - edge * 0.7);',
        '  gl_FragColor = vec4(pow(lin, vec3(0.4545)), 1.0);',   // texture is read as linear: back to screen colours
        '}'
    ].join('\n');
    var m = new pc.ShaderMaterial({ uniqueName: 'kowtherTower', vertexGLSL: vs, fragmentGLSL: fs,
        attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.cull = pc.CULLFACE_NONE;
    m.setParameter('uTex', src.diffuseMap || this.app.graphicsDevice.whiteTexture || null);
    m.setParameter('uDark', 0.45);   // colours kept, darker: more of a shadow
    m.setParameter('uReveal', 0);
    m.update();
    return m;
};

KowtherHome.prototype._spawnTower = function (url, side, key) {
    var self = this;
    this['_' + key] = { state: 'loading' };
    this._loadGlb('kh' + key, url, function (a) {
        var e = a.resource.instantiateRenderEntity();
        var F = self._frame(), cam = self.entity;
        var fw = cam.forward.clone(); fw.y = 0; if (fw.lengthSq() < 1e-4) fw.copy(F.f); fw.normalize();
        var rt = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize();
        var eye = cam.getPosition();
        var s = self.towerHeight / 0.952;
        e.setLocalScale(s, s, s);
        var pos = new pc.Vec3(eye.x, F.fy + 0.476 * s, eye.z).add(fw.clone().mulScalar(self.towerAhead)).add(rt.clone().mulScalar(side * self.towerSide));
        e.setPosition(pos);
        e.setEulerAngles(0, Math.atan2(fw.x, fw.z) * pc.math.RAD_TO_DEG + 180 + side * 25, 0);
        self.app.root.addChild(e);
        var mats = [];
        e.findComponents('render').forEach(function (r) {
            r.layers = [self._props.id]; r.castShadows = false;
            r.meshInstances.forEach(function (mi) { var m = self._towerMat(mi.material); mi.material = m; mats.push(m); self._maskedMats.push(m); });
        });
        self['_' + key] = { state: 'on', entity: e, mats: mats, t0: null, floor: F.fy };
    });
};

KowtherHome.prototype._updateTower = function (key, cue, vt) {
    var T = this['_' + key];
    if (!T || T.state !== 'on') return;
    var k = pc.math.clamp((vt - cue) / Math.max(this.riseTime, 0.5), 0, 1);
    k = k * k * (3 - 2 * k);
    for (var i = 0; i < T.mats.length; i++) { T.mats[i].setParameter('uReveal', k * (this.towerHeight + 0.4)); T.mats[i].setParameter('uFloor', T.floor); }
};

// ================= starlings (LbFlock from lagan-birds.js, room-sized) =================
KowtherHome.prototype._makeFlock = function (n) {
    if (typeof LbFlock === 'undefined' || typeof LB_DEFAULTS === 'undefined') return null;
    var o = {};
    for (var k in LB_DEFAULTS) o[k] = LB_DEFAULTS[k];
    o.count = n; o.neighbours = 7; o.spacing = 0.16;
    o.cruiseSpeed = 2.2; o.minSpeed = 1.4; o.maxSpeed = 3.4; o.speedTime = 0.8;
    o.roostRadius = 1.4; o.roostPull = 2.2; o.altBand = 0.6; o.altPull = 1.6;
    o.noise = 0.25; o.inertia = 0.6; o.torque = 5.0; o.maxBank = 70;
    var f = new LbFlock(o);
    return f;
};

KowtherHome.prototype._birdMesh = function (N) {
    var dev = this.app.graphicsDevice;
    var pos = new Float32Array(N * 12), info = new Float32Array(N * 8), corner = new Float32Array(N * 8);
    var idx = N * 4 > 65535 ? new Uint32Array(N * 6) : new Uint16Array(N * 6), c = [-1, -1, 1, -1, 1, 1, -1, 1];
    for (var i = 0; i < N; i++) {
        corner.set(c, i * 8); var ph = Math.random();
        for (var v = 0; v < 4; v++) info[i * 8 + v * 2] = ph;
        var b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6);
    }
    var mesh = new pc.Mesh(dev);
    mesh.setPositions(pos); mesh.setUvs(0, corner); mesh.setUvs(1, info); mesh.setIndices(idx); mesh.update(pc.PRIMITIVE_TRIANGLES);
    var vs = [
        'attribute vec3 aPosition; attribute vec2 aCorner; attribute vec2 aInfo;',
        'uniform mat4 matrix_viewProjection; uniform vec3 uRight; uniform vec3 uUp; uniform float uSize; uniform float uTime;',
        'varying vec2 vUv; varying float vA;',
        'void main() {',
        '  float flap = 0.7 + 0.3 * sin(uTime * 40.0 + aInfo.x * 6.2832);',
        '  vA = aInfo.y; vUv = aCorner;',
        '  vec3 w = aPosition + (uRight * aCorner.x * 1.6 + uUp * aCorner.y * flap) * uSize * 0.5;',
        '  gl_Position = matrix_viewProjection * vec4(w, 1.0);',
        '}'
    ].join('\n');
    var fs = [
        'precision highp float;', 'uniform vec3 uColor; uniform float uOpacity;', 'varying vec2 vUv; varying float vA;',
        'void main() { float a = smoothstep(1.0, 0.35, length(vUv)) * vA * uOpacity; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a); }'
    ].join('\n');
    var mat = new pc.ShaderMaterial({ uniqueName: 'kowtherBirds', vertexGLSL: vs, fragmentGLSL: fs,
        attributes: { aPosition: pc.SEMANTIC_POSITION, aCorner: pc.SEMANTIC_TEXCOORD0, aInfo: pc.SEMANTIC_TEXCOORD1 } });
    mat.blendType = pc.BLEND_NORMAL; mat.depthWrite = false; mat.depthTest = false; mat.cull = pc.CULLFACE_NONE; mat.update();
    this._maskedMats.push(mat);
    var mi = new pc.MeshInstance(mesh, mat); mi.cull = false;
    var e = new pc.Entity('KowtherStarlings');
    e.addComponent('render', { meshInstances: [mi], castShadows: false, layers: [this._props.id] });
    this.app.root.addChild(e);
    return { entity: e, mesh: mesh, mat: mat, pos: pos, info: info, N: N };
};

// flock state: kind 'white' (from the curtains) or 'black' (from the towers)
KowtherHome.prototype._startFlock = function (kind, startPts) {
    var N = Math.max(50, Math.round(this.birdCount));
    var f = this._makeFlock(N);
    if (!f) { console.error('kowtherHome: lagan-birds.js (LbFlock) not loaded'); return null; }
    var F = this._frame(), rc = this._roomCentreW();
    f.reset(rc.x, F.fy + 2.0, rc.z, F.f.x, F.f.z);
    if (startPts) for (var i = 0; i < N; i++) { var k = (i * 7) % (startPts.length / 3); f.p[i * 3] = startPts[k * 3]; f.p[i * 3 + 1] = startPts[k * 3 + 1]; f.p[i * 3 + 2] = startPts[k * 3 + 2]; }
    var B = { kind: kind, f: f, draw: this._birdMesh(N), acc: 0, prev: new Float32Array(N * 3), alpha: new Float32Array(N), active: kind === 'black' ? N : 0, t0: this._time, opacity: 1, target: null, tk: 0 };
    B.prev.set(f.p);
    return B;
};

KowtherHome.prototype._roomCentreW = function () {
    var F = this._frame();
    return F.P.clone().add(F.f.clone().mulScalar(this.roomAhead));
};

KowtherHome.prototype._stepFlock = function (B, dt, color, frozen) {
    var f = B.f, N = f.N, eye = this.entity.getPosition(), F = this._frame(), rc = this._roomCentreW();
    var env = { roost: [rc.x, rc.z], alt: F.fy + 1.9, guide: null, guideAmt: 0, guideAll: false, avoid: [eye.x, eye.y, eye.z], avoidR: 0.55, boost: 0 };
    var h = 1 / 30;
    B.acc += dt;
    var steps = 0;
    if (frozen) B.acc = 0;
    while (B.acc >= h && steps < 3) {
        B.prev.set(f.p);
        f.step(h, env);
        // white birds waiting their turn sit in the light behind the curtains
        if (B.kind === 'white') for (var i = Math.floor(B.active); i < N; i++) { var c = this._curtainWorld(i); f.p[i * 3] = c.x; f.p[i * 3 + 1] = c.y; f.p[i * 3 + 2] = c.z; }
        B.acc -= h; steps++;
    }
    if (B.acc > h) B.acc = 0;
    var a = B.acc / h, d = B.draw, pos = d.pos, info = d.info, tk = B.tk, T = B.target;
    for (var j = 0; j < N; j++) {
        var j3 = j * 3;
        var x = B.prev[j3] + (f.p[j3] - B.prev[j3]) * a, y = B.prev[j3 + 1] + (f.p[j3 + 1] - B.prev[j3 + 1]) * a, z = B.prev[j3 + 2] + (f.p[j3 + 2] - B.prev[j3 + 2]) * a;
        if (T && tk > 0) {
            var jt = j % (T.length / 3);
            x += (T[jt * 3] - x) * tk; y += (T[jt * 3 + 1] - y) * tk; z += (T[jt * 3 + 2] - z) * tk;
        }
        var o = j * 12;
        pos[o] = pos[o + 3] = pos[o + 6] = pos[o + 9] = x;
        pos[o + 1] = pos[o + 4] = pos[o + 7] = pos[o + 10] = y;
        pos[o + 2] = pos[o + 5] = pos[o + 8] = pos[o + 11] = z;
        var want = j < B.active ? 1 : 0;
        B.alpha[j] += (want - B.alpha[j]) * Math.min(1, dt * 2.5);
        var k = j * 8 + 1; info[k] = info[k + 2] = info[k + 4] = info[k + 6] = B.alpha[j];
    }
    d.mesh.setPositions(pos); d.mesh.setUvs(1, info); d.mesh.update(pc.PRIMITIVE_TRIANGLES, false);
    var r = this.entity.right, u = this.entity.up, m = d.mat;
    m.setParameter('uRight', [r.x, r.y, r.z]); m.setParameter('uUp', [u.x, u.y, u.z]);
    m.setParameter('uSize', this.birdSize); m.setParameter('uTime', this._time);
    m.setParameter('uColor', color); m.setParameter('uOpacity', B.opacity);
};

KowtherHome.prototype._removeFlock = function (B) { if (B && B.draw) B.draw.entity.destroy(); };

// points spelling the words, upright in front of you
KowtherHome.prototype._wordPoints = function (text, n) {
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    var c = cv.getContext('2d'); c.fillStyle = '#000'; c.font = '900 190px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, 512, 132);
    var img = c.getImageData(0, 0, 1024, 256).data, pts = [];
    for (var y = 0; y < 256; y += 3) for (var x = 0; x < 1024; x += 3) if (img[(y * 1024 + x) * 4 + 3] > 128) pts.push(x, y);
    var cam = this.entity, F = this._frame();
    var fw = cam.forward.clone(); fw.y = 0; if (fw.lengthSq() < 1e-4) fw.copy(F.f); fw.normalize();
    var rt = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize();
    var eye = cam.getPosition(), centre = eye.clone().add(fw.clone().mulScalar(3.2)); centre.y = F.fy + 1.9;
    var W = 3.6, out = new Float32Array(n * 3), cnt = pts.length / 2, rnd = OtsFx._rng(5);
    for (var i = 0; i < n; i++) {
        var k = Math.floor(rnd() * cnt), px = pts[k * 2] + (rnd() - 0.5) * 3, py = pts[k * 2 + 1] + (rnd() - 0.5) * 3;
        var u = (px / 1024 - 0.5) * W, v = (0.5 - py / 256) * W * 0.25;
        out[i * 3] = centre.x + rt.x * u; out[i * 3 + 1] = centre.y + v; out[i * 3 + 2] = centre.z + rt.z * u;
    }
    return out;
};

// ================= bags =================
KowtherHome.prototype._spawnBags = function () {
    var self = this;
    this._bags = { state: 'loading', list: [] };
    this._loadGlb('khBag', this.bagUrl, function (a) {
        var cam = self.entity, F = self._frame();
        var fw = cam.forward.clone(); fw.y = 0; if (fw.lengthSq() < 1e-4) fw.copy(F.f); fw.normalize();
        var rt = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize(), eye = cam.getPosition();
        [[-0.55, 1.5, 20], [0.1, 1.75, -35], [0.62, 1.45, 70]].forEach(function (b, i) {
            var e = a.resource.instantiateRenderEntity();
            var s = 0.42 / 16.9;
            e.setLocalScale(s, s, s);
            var pos = eye.clone().add(fw.clone().mulScalar(b[1])).add(rt.clone().mulScalar(b[0])); pos.y = F.fy;
            e.setPosition(pos); e.setEulerAngles(0, b[2], 0);
            self.app.root.addChild(e);
            self._toProps(e, true);
            e.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { var m = mi.material; if (!m._khLit) { m._khLit = true; if (m.diffuseMap) { m.emissiveMap = m.diffuseMap; m.emissive = new pc.Color(0.55, 0.55, 0.55); } m.update(); } }); });
            OtsFx.ghostIn(self.app, e, { count: 900, size: 0.008, layer: self._props, stencil: function () { return self._stencil(); }, duration: 1.8, seed: 71 + i });
            self._bags.list.push(e);
        });
        self._bags.state = 'on';
    });
};

KowtherHome.prototype._bagsGo = function () {
    var self = this, B = this._bags;
    if (!B || B.state !== 'on') return;
    B.state = 'gone';
    B.list.forEach(function (e, i) {
        OtsFx.ghostOut(self.app, e, { count: 1200, size: 0.009, scatter: 0.9, rise: 0.8, layer: self._props, stencil: function () { return self._stencil(); }, duration: 2.6, seed: 81 + i });
        setTimeout(function () { try { e.destroy(); } catch (err) { } }, 3000);
    });
};

// ================= update =================
KowtherHome.prototype.update = function (dt) {
    try { this._update(Math.min(dt, 0.1)); } catch (e) {
        if (this._err !== String(e)) { console.error('kowtherHome:', e); this._err = String(e); }
    }
};

KowtherHome.prototype._update = function (dt) {
    this._time += dt;
    if (!this._og) return;
    if (this._state === 'off') return;
    this._ensureCam(this._props);
    this._placeHouse();
    this._updateDoorTouch();
    this._updateCrossing();
    var r = this._room;
    if (r && r.ready && r.entity.gsplat) {
        if (r.entity.gsplat.enabled !== this._inside) r.entity.gsplat.enabled = this._inside;
        if (r.entity.gsplat.lodRangeMin !== 0) { r.entity.gsplat.lodRangeMin = 0; r.entity.gsplat.lodRangeMax = 5; }
    }
    var eye = this.entity.getPosition();
    if (this._back) { this._back.e.enabled = this._inside && !this._ended; this._back.e.setPosition(eye); }
    // most of the way through the tunnel: it becomes the plain brick wall behind you, its doorway a dimmed view
    // of your real room (like the other portals), so the room never feels sealed off
    if (this._house && this._state === 'inside') {
        var F = this._frame(), depth = eye.clone().sub(F.P).dot(F.f), len = -KH_DOOR.tunnelBack * this.houseScale;
        var wallOn = this._inside && depth > len * 0.7;
        if (wallOn !== !!this._wallOn) {
            this._wallOn = wallOn;
            if (this._tunnel) this._tunnel.enabled = !wallOn;
            if (this._tunnelDark) this._tunnelDark.enabled = !wallOn;
            if (this._wall) this._wall.enabled = wallOn;
        }
        if (this._doorDim) this._doorDim.enabled = this._inside && !this._ended;
    }
    // faint see-through around your feet: room splats and the dark backdrop thin out near you / below the horizon
    if (r && r.ready && r.entity.gsplat) {
        var inv = r.entity.getWorldTransform().clone().invert(), eL = inv.transformPoint(eye);
        r.entity.gsplat.setParameter('uEyeL', [eL.x, eL.y, eL.z]);
        r.entity.gsplat.setParameter('uNear', this.nearSeeThrough);
        r.entity.gsplat.setParameter('uNearR', this.nearRadius);
    }
    var vt = this._vt();
    if (vt >= 0) this._story(dt, vt);
    else this._updateCurtains(-1, this.roomGain, 0, [0, 0, 0]);
    this._applyStencil();
};

KowtherHome.prototype._story = function (dt, vt) {
    var self = this, r = this._room, g = r && r.ready && r.entity.gsplat;
    var white = 0, flash = 0;
    // bags
    if (!this._bags && vt >= this.cueBags - 1) this._spawnBags();
    if (vt >= this.cueBagsGo) this._bagsGo();
    // police: slow blue flashes
    var pt = vt - this.cuePolice, total = this.flashes * this.flashEvery;
    if (pt > 0 && pt < total) { var ph = (pt % this.flashEvery) / this.flashEvery; flash = Math.pow(Math.sin(Math.PI * ph), 2); }
    // white starlings out of the curtain light, more and more, then white
    if (!this._wFlock && vt >= this.cueBirds) this._wFlock = this._startFlock('white');
    if (this._wFlock && !this._wFlock.gone) {
        var W = this._wFlock, u = pc.math.clamp((vt - this.cueBirds) / Math.max(this.cueWhite - this.cueBirds, 1), 0, 1);
        W.active = W.f.N * (0.02 + 0.98 * u * u);
        this._stepFlock(W, dt, [1, 1, 1]);
        white = pc.math.clamp((vt - (this.cueWhite - 5)) / 5, 0, 1);
        if (vt > this.cueWhite + 1.5) { W.gone = true; this._removeFlock(W); }
    } else if (vt >= this.cueWhite) white = 1;
    // towers
    if (!this._boat && vt >= this.cueBoat - 2) this._spawnTower(this.boatTowerUrl, -1, 'boat');
    if (!this._mosque && vt >= this.cueMosque - 2) this._spawnTower(this.mosqueTowerUrl, 1, 'mosque');
    if (!this._broken) { this._updateTower('boat', this.cueBoat, vt); this._updateTower('mosque', this.cueMosque, vt); }
    // towers break into black particles that become the starlings
    if (!this._broken && vt >= this.cueBreak && this._boat && this._boat.state === 'on' && this._mosque && this._mosque.state === 'on') {
        this._broken = true;
        var B = this._bFlock = this._startFlock('black');
        if (B) {
            B.opacity = 0;
            var N = B.f.N, half = Math.floor(N / 2);
            [this._boat, this._mosque].forEach(function (T, ti) {
                var n = ti === 0 ? half : N - half;
                var from = OtsFx.samplePoints(T.entity, n, 91 + ti), to = new Float32Array(n * 3);
                for (var i = 0; i < n; i++) { var j = (ti === 0 ? i : half + i) * 3; to[i * 3] = B.f.p[j]; to[i * 3 + 1] = B.f.p[j + 1]; to[i * 3 + 2] = B.f.p[j + 2]; }
                OtsFx._showRenders(T.entity, false);
                OtsFx.burst(self.app, { points: from, to: to, color: [0.03, 0.03, 0.04], size: self.birdSize * 0.5, duration: 3.2, stagger: 0.5, swirl: 0.25, additive: false, fadeIn: 0.05, fadeOut: 0.6, layer: self._props, stencil: function () { return self._stencil(); }, seed: 95 + ti });
                setTimeout(function () { try { T.entity.destroy(); } catch (e) { } }, 3500);
            });
            B.t0 = this._time;
        }
    }
    if (this._bFlock) {
        var BF = this._bFlock;
        BF.opacity = pc.math.clamp((this._time - BF.t0 - 2.6) / 0.8, 0, 1);       // take over from the particles
        // NOT SAFE
        if (vt >= this.cueWords && !BF.target) { BF.target = this._wordPoints('NOT SAFE', BF.f.N); BF.tw0 = vt; }
        if (BF.target) {
            var w = vt - BF.tw0, hold = this.wordsHold;
            BF.tk = w < 2.2 ? (w / 2.2) * (w / 2.2) * (3 - 2 * w / 2.2) : (w < 2.2 + hold ? 1 : Math.max(0, 1 - (w - 2.2 - hold) / 1.5));
        }
        this._stepFlock(BF, dt, [0.02, 0.02, 0.03], this._time - BF.t0 < 2.6);   // wait where the particles land
    }
    // end: everything fades with her voice
    var len = (this._au.duration && isFinite(this._au.duration)) ? this._au.duration : 223.5;
    var fade = pc.math.clamp((vt - (len - 4)) / 4, 0, 1);
    if (fade > 0) {
        white *= 1 - fade;
        if (this._bFlock) this._bFlock.opacity *= 1 - fade;
        if (fade >= 1 && !this._ended) {
            this._ended = true;
            this._removeFlock(this._bFlock); this._bFlock = null;
            if (r) { try { r.entity.destroy(); r.asset.unload(); this.app.assets.remove(r.asset); } catch (e) { } this._room = null; }
            if (this._house) this._house.enabled = false;
        }
    }
    this._updateCurtains(vt, this.roomGain * (1 - fade), white, [0.05 * flash, 0.14 * flash, 0.55 * flash]);
    if (g && !this._ended) {
        g.setParameter('uGain', this.roomGain * (1 - fade));
        g.setParameter('uWhite', white);
        g.setParameter('uFlash', [0.05 * flash, 0.14 * flash, 0.55 * flash]);
    }
    // veils: white (fills the gaps too), blue flash, dark backdrop
    if (this._white) {
        var eye = this.entity.getPosition();
        this._white.e.enabled = white > 0.001 && this._inside;
        this._white.e.setPosition(eye);
        this._white.m.setParameter('uAlpha', white);
        this._blue.e.enabled = flash > 0.001 && this._inside;
        this._blue.e.setPosition(eye);
        this._blue.m.setParameter('uAlpha', flash * 0.32);
        if (this._back) this._back.e.enabled = this._inside && !this._ended && fade < 1;
        if (fade > 0 && this._back) this._back.m.setParameter('uAlpha', 1 - fade);
        if (this._doorDim && fade > 0) this._doorDim.enabled = fade < 1;
    }
};
