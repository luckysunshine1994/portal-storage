// israel-library.js v9.1  (Open to Stay - Israel chapter, Lagan Test)  9 Dec 2026
// v9.1: the book's third place is higher (on the books of the eye-level shelf, to the right).
// v9: the bookshelf slides sideways into the wall on the left when touched (Door motion = slide), then is gone for good;
//     only the frame stays. Swinging is still there (Door motion = swing). Door smaller: size 0.82 = 1.67 m tall opening.
// v8: the first place loads (hidden) as soon as you step off the footprints and dissolves in as the door opens.
//     Bookshop: the shelf in front of you at the scan's full detail (book spines, the piles).
// v7: the voice no longer stops when you open the door. The first place loads only once the door has swung open and
//     dissolves in as you walk through (nothing loads while the door sways). The book is Katya's ancient brown book,
//     lying on top of the books on a shelf in front of you; while he talks about it, it pulses with warm white light.
//     Touch it (or pinch / trigger near it) and it carefully slides out and moves to another shelf; again, a third.
//     If nobody moves it, it hides itself once when he says "hide it somewhere".
// v6: Israel's new edit (v6 cut 2, 3:55). His voice starts and the door starts to sway as soon as you step off the
//     footprints (it stays still until then). Places follow the new timings. Dome hall: you start 2.5 m further back.
//     Bookshop: only what you can see from where you stand, sharp close by, fading out to your own room ~4 m away.
//     The book: a closed book on the shelf in front of you slides out a little and glows; pinch / trigger to take it,
//     let go and it goes back; when he hides it, it moves to another shelf and sinks in. Universities: the gothic
//     college courtyard, facing its arched doors. Ormeau: branches and leaves above you sharper, the library front
//     sharper, behind you lighter. At "we have seen the riots" Ormeau dissolves away. Next place loads 30 s early.
// v5: first place is the 3D dome hall (Katya's .spz): you stand in the far chamber, your back to the big room.
// v5: bookshop and Ormeau Library are now one fixed file each, cut for where you stand: full detail close to you
//     (sculpture, pillar, tree trunk, leaves at your feet), lighter further away, and nothing that cannot be seen from
//     there (behind shelves, behind the trunk, the far side of the library). Bookshop: you start on the dark-blue
//     carpet at the last crossroads. Ormeau: a step right and forward, under the tree, sculpture front-left.
//     Schools appear at 66 s ("one of the streams is the School of Sanctuary"), nearer the far building.
// v4: first place is the 360 photo of the neoclassical library hall with the dome (no splat outside); the door opens
//     wider (swings to 125 deg, door 15% bigger); schools = the Irish schoolyard scan, facing the red-brick school; bookshop is
//     the fixed 300k version (no streaming while you walk), you arrive at the crossroads halfway down the aisle facing
//     the wall where the book gets hidden; only one place loads at a time (the next one 6 s before it is needed, once
//     the current one is in), each is unloaded when it is over; Ormeau Library: the sculpture, its pillar and the tree
//     trunk come from the scan's finest level, always loaded (the coarse ones are hidden there).
// v4: the bookshelf door is now the photo-textured model of the real secret door (props/israel/secret-bookcase-door.glb):
//     177 books cut from Katya's photos, gnome, leather pull loop, grey frame. Shows the photo's own colours (unlit).
//     Empty 'Door model' = the old door built from boxes.
// v3: outside the Central Library you now stand much closer to the front; at 1:39 you stand in the reading room
//     itself (walls, columns, ceiling; tables, chairs and people taken out) instead of the kaleidoscope.
// v2: the ceiling moment is now Katya's 360 photo of the reading room: you stand in it for a few seconds, then the
//     ceiling folds into a slowly turning, zooming kaleidoscope (mirrored wedges, floor and tables gone).
// Fourth doorway: a secret bookshelf door, already ajar and slowly swinging. Touch it and it swings open; walk
// through and Israel's voice starts. His words move you through the places (seconds into his recording):
//    0.0  "I've been in Belfast now for 20 years"        Belfast Central Library, outside, across the road (when its scan is uploaded)
//   19.6  "the library provided that space for me"      the bookshop: you stand on the yellow mat facing down the long aisle
//   22    "I would pick a book, read"                   an open book appears in front of you ...
//   43    "hide it somewhere"                           ... and slides into the shelf beside you
//   66    "one of the streams is the School of Sanctuary"  the schoolyard, at its far end
//   99.5  "Higher education ... opened their doors"     the Central Library ceiling as a slow kaleidoscope (when its scan is uploaded)
//  120.5  "the Libraries of Sanctuary stream"           Ormeau Library: beside the bronze reading woman and the tree, facing the library
//   end   everything dissolves back to your room and the footprints.
// A place that is not uploaded yet is simply skipped (the one before it stays longer).
// Needs xrPortal (layers, stencils), ormeauGate (doorway frame, footprints), laganSunset (fingertips), ots-fx.js.
// Desktop test: L = open this doorway, ; = touch the door, ' = step in, J = jump 10 s.

var IsraelLibrary = pc.createScript('israelLibrary');

var IL_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/';
IsraelLibrary.attributes.add('voiceUrl', { type: 'string', default: IL_GH + 'audio/Israel_Library_Story_edit_v6_cut2.mp3', title: 'Israel voice (v6 cut 2)' });
IsraelLibrary.attributes.add('voiceLength', { type: 'number', default: 235.0, title: 'Voice length (s) if the file has not loaded' });
IsraelLibrary.attributes.add('volume', { type: 'number', default: 1, min: 0, max: 1, title: 'Voice volume' });
// the door
IsraelLibrary.attributes.add('doorAjar', { type: 'number', default: 14, title: 'Door: how far ajar at first (deg)' });
IsraelLibrary.attributes.add('doorSwing', { type: 'number', default: 4, title: 'Door: slow swing either side (deg)' });
IsraelLibrary.attributes.add('doorModelUrl', { type: 'string', default: IL_GH + 'props/israel/secret-bookcase-door.glb', title: 'Door model (.glb; empty = boxes)' });
IsraelLibrary.attributes.add('doorOpen', { type: 'number', default: 125, title: 'Door: fully open (deg) - swing only' });
IsraelLibrary.attributes.add('doorMotion', { type: 'string', default: 'slide', enum: [{ 'slide into the wall (left)': 'slide' }, { 'swing open': 'swing' }], title: 'Door: how it opens' });
IsraelLibrary.attributes.add('doorSlideAjar', { type: 'number', default: 0.05, title: 'Slide: open a crack at first (m)' });
IsraelLibrary.attributes.add('doorSlideSway', { type: 'number', default: 0.015, title: 'Slide: slow sway either side (m)' });
IsraelLibrary.attributes.add('doorSlideTime', { type: 'number', default: 3.2, title: 'Slide: seconds to disappear into the wall' });
IsraelLibrary.attributes.add('doorScale', { type: 'number', default: 0.82, title: 'Door: size (0.82 = opening 0.65 m wide, 1.67 m tall; 1.15 = 2.34 m tall)' });
IsraelLibrary.attributes.add('firstPanoUrl', { type: 'string', default: '', title: 'First place: 360 photo (empty = the first scan below; was LibraryHallDomePanoramaDec2026/library-hall-dome-panorama-4096.jpg)' });
IsraelLibrary.attributes.add('firstPanoTurn', { type: 'number', default: 0, title: 'First 360 photo: turn (deg)' });
// places (scan coordinates; tilt like xrPortal's skateTiltX / Z; ground = a floor point where you arrive; face = the way you look)
IsraelLibrary.attributes.add('outsideUrl', { type: 'string', default: IL_GH + 'LibraryHallDomeDec2026/dome-far-room-322k.sog', title: 'First place scan: dome hall (old: BelfastCityLibraryOutdoorsPoorQualityDec2026Splat300K/lod-meta.json)' });
IsraelLibrary.attributes.add('outsideUp', { type: 'vec3', default: [0, 0, 0], title: 'First scan: which way is up (0,0,0 = use tilt; old outside scan: -0.007, -0.9554, 0.2951)' });
IsraelLibrary.attributes.add('outsideTilt', { type: 'vec2', default: [4.8, 0], title: 'First scan: tilt X, Z (dome hall: levels the far chamber floor)' });
IsraelLibrary.attributes.add('outsideScale', { type: 'number', default: 1, title: 'First scan: scale' });
IsraelLibrary.attributes.add('outsideGround', { type: 'vec3', default: [0, -0.345, -9], title: 'First scan: dome hall, entering the far chamber (scan)' });
IsraelLibrary.attributes.add('outsideFace', { type: 'vec3', default: [0, 0, -1], title: 'First scan: facing on, away from the big room (scan direction)' });
IsraelLibrary.attributes.add('bookshopUrl', { type: 'string', default: IL_GH + 'BookshopSpotDec2026/bookshop-spot-titles-274k.sog', title: 'Bookshop (what you see from the spot; shelf in front at full detail, 274k)' });
IsraelLibrary.attributes.add('bookshopTilt', { type: 'vec2', default: [4.25, 179], title: 'Bookshop: tilt X, Z' });
IsraelLibrary.attributes.add('bookshopScale', { type: 'number', default: 1, title: 'Bookshop: scale' });
IsraelLibrary.attributes.add('bookshopGround', { type: 'vec3', default: [-1.079, 1.734, 0.924], title: 'Bookshop: on the dark-blue carpet at the last crossroads (scan)' });
IsraelLibrary.attributes.add('bookshopFace', { type: 'vec3', default: [-1, -0.017, 0.001], title: 'Bookshop: facing the wall of the hidden book (yellow mat to your left, barrel end to your right)' });
IsraelLibrary.attributes.add('schoolyardUrl', { type: 'string', default: IL_GH + 'IrishSchoolyardAutumnDec2026/schoolyard-autumn-300k.sog', title: 'Schoolyard scan (empty = the model below)' });
IsraelLibrary.attributes.add('schoolyardGround', { type: 'vec3', default: [4.5, 0.16, -13], title: 'Schoolyard: at the far end, ~10 m from the far building (scan)' });
IsraelLibrary.attributes.add('schoolyardFace', { type: 'vec3', default: [-0.301, 0, -0.954], title: 'Schoolyard: facing the far building (scan)' });
IsraelLibrary.attributes.add('ormeauHdUrl', { type: 'string', default: '', title: 'Ormeau Library: extra detail patch (empty = none; the view file has it)' });
IsraelLibrary.attributes.add('schoolUrl', { type: 'string', default: '', title: 'School of Sanctuary model (.glb; empty = skip)' });
IsraelLibrary.attributes.add('schoolCount', { type: 'number', default: 111, title: 'Schools at most' });
IsraelLibrary.attributes.add('schoolSize', { type: 'number', default: 1.2, title: 'Each school: width (m)' });
IsraelLibrary.attributes.add('panoUrl', { type: 'string', default: '', title: 'Reading room 360 photo kaleidoscope (empty = stand in the reading room scan instead)' });
IsraelLibrary.attributes.add('panoTurn', { type: 'number', default: 0, title: '360 photo: turn (deg) so the dome sits where you want' });
IsraelLibrary.attributes.add('kaleidoSegments', { type: 'number', default: 8, title: 'Kaleidoscope: mirrored wedges' });
IsraelLibrary.attributes.add('kaleidoAfter', { type: 'number', default: 4, title: 'Kaleidoscope: plain room photo for (s) before it folds' });
IsraelLibrary.attributes.add('ceilingUrl', { type: 'string', default: IL_GH + 'GothicCollegeCourtyardDec2026/gothic-college-305k.sog', title: 'Universities: gothic college courtyard (was GrandLibraryReadingRoomDec2026/reading-room-no-tables-300k.sog)' });
IsraelLibrary.attributes.add('readingKaleido', { type: 'boolean', default: false, title: 'Reading room as the splat kaleidoscope (needs the ceiling-only file)' });
IsraelLibrary.attributes.add('ceilingFace', { type: 'vec3', default: [0, 0, -1], title: 'Universities: facing the arched doors (scan)' });
IsraelLibrary.attributes.add('ceilingTilt', { type: 'vec2', default: [0, 0], title: 'Ceiling scan: tilt X, Z' });
IsraelLibrary.attributes.add('ceilingScale', { type: 'number', default: 1, title: 'Ceiling scan: scale' });
IsraelLibrary.attributes.add('ceilingGround', { type: 'vec3', default: [0, -0.06, -4], title: 'Universities: ~8 m from the steps (scan)' });
IsraelLibrary.attributes.add('ceilingCut', { type: 'number', default: 0, title: 'Ceiling: keep only what is higher than this above the floor (m)' });
IsraelLibrary.attributes.add('kaleidoCopies', { type: 'number', default: 6, title: 'Kaleidoscope: copies around you' });
IsraelLibrary.attributes.add('ormeauUrl', { type: 'string', default: IL_GH + 'OrmeauLibrarySpotDec2026/ormeau-spot-435k.sog', title: 'Ormeau Library outside (cut for the spot, 435k)' });
IsraelLibrary.attributes.add('ormeauTilt', { type: 'vec2', default: [-0.75, 181], title: 'Ormeau Library: tilt X, Z' });
IsraelLibrary.attributes.add('ormeauScale', { type: 'number', default: 1.9, title: 'Ormeau Library: scale' });
IsraelLibrary.attributes.add('ormeauGround', { type: 'vec3', default: [0.969, 0.658, -0.676], title: 'Ormeau Library: under the tree, sculpture front-left (scan)' });
IsraelLibrary.attributes.add('ormeauFace', { type: 'vec3', default: [-0.129, -0.011, 0.992], title: 'Ormeau Library: towards the library (scan)' });
// timing (s into his voice)
IsraelLibrary.attributes.add('cueBookshop', { type: 'number', default: 41.3, title: 'Bookshop from (s)' });
IsraelLibrary.attributes.add('cueBook', { type: 'number', default: 45.4, title: 'The book slides out and glows (s)' });
IsraelLibrary.attributes.add('cueHide', { type: 'number', default: 63.4, title: 'The book moves to another shelf (s)' });
IsraelLibrary.attributes.add('cueSchools', { type: 'number', default: 112.5, title: 'Schools from (s)' });
IsraelLibrary.attributes.add('cueSchoolsMany', { type: 'number', default: 74, title: '1 school becomes 111 (s)' });
IsraelLibrary.attributes.add('cueCeiling', { type: 'number', default: 148.3, title: 'Universities from (s)' });
IsraelLibrary.attributes.add('cueRiot', { type: 'number', default: 196.4, title: 'The riots: the last place dissolves away (s)' });
IsraelLibrary.attributes.add('stepOff', { type: 'number', default: 0.35, title: 'Step this far off the footprints to start the voice (m)' });
IsraelLibrary.attributes.add('cueOrmeau', { type: 'number', default: 158.8, title: 'Ormeau Library from (s)' });
IsraelLibrary.attributes.add('changeTime', { type: 'number', default: 4, title: 'One place dissolves into the next over (s)' });
IsraelLibrary.attributes.add('bookUrl', { type: 'string', default: '', title: 'Old open-book splat (unused)' });
IsraelLibrary.attributes.add('bookModelUrl', { type: 'string', default: IL_GH + 'props/israel/ancient-brown-book.glb', title: 'The book he hides (.glb)' });
IsraelLibrary.attributes.add('bookGlowEnd', { type: 'number', default: 80, title: 'The book stops pulsing (s)' });

var IL_DISSOLVE_GLSL = [
    'uniform float uShow; uniform float uCut; uniform float uCutDir; uniform float uWob; uniform float uTime; uniform vec4 uHole0; uniform vec4 uHole1; uniform vec4 uHoleY;',
    'float ilHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }',
    'void modifySplatCenter(inout vec3 center) {',
    '  if (uWob > 0.0) { float a = atan(center.z, center.x); center += vec3(0.0, sin(a * 6.0 + uTime * 0.5) * uWob, 0.0); }',
    '}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  float k = clamp((uShow * 1.25 - ilHash(originalCenter)) / 0.25, 0.0, 1.0);',
    '  scale *= mix(0.15, 1.0, k);',
    '}',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  float k = clamp((uShow * 1.25 - ilHash(center)) / 0.25, 0.0, 1.0);',
    '  color.rgb = mix(color.rgb + vec3(0.35), color.rgb, k);',
    '  color.a *= k * step(0.0, (center.y - uCut) * uCutDir);',
    '  if (uHole0.w > 0.0) {',
    '    if (length(center.xz - uHole0.xy) < uHole0.z && center.y > uHoleY.x && center.y < uHoleY.y) color.a = 0.0;',
    '    if (length(center.xz - uHole1.xy) < uHole1.z && center.y > uHoleY.z && center.y < uHoleY.w) color.a = 0.0;',
    '  }',
    '}'
].join('\n');
var IL_DISSOLVE_WGSL = [
    'uniform uShow: f32; uniform uCut: f32; uniform uCutDir: f32; uniform uWob: f32; uniform uTime: f32; uniform uHole0: vec4f; uniform uHole1: vec4f; uniform uHoleY: vec4f;',
    'fn ilHash(p: vec3f) -> f32 { return fract(sin(dot(p, vec3f(12.9898, 78.233, 37.719))) * 43758.5453); }',
    'fn modifySplatCenter(center: ptr<function, vec3f>) {',
    '  if (uniform.uWob > 0.0) { let c = *center; let a = atan2(c.z, c.x); *center = c + vec3f(0.0, sin(a * 6.0 + uniform.uTime * 0.5) * uniform.uWob, 0.0); }',
    '}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  let k = clamp((uniform.uShow * 1.25 - ilHash(originalCenter)) / 0.25, 0.0, 1.0);',
    '  *scale = *scale * mix(0.15, 1.0, k);',
    '}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  let k = clamp((uniform.uShow * 1.25 - ilHash(center)) / 0.25, 0.0, 1.0);',
    '  let c = *color;',
    '  var a = c.a * k * step(0.0, (center.y - uniform.uCut) * uniform.uCutDir);',
    '  if (uniform.uHole0.w > 0.0) {',
    '    if (length(center.xz - uniform.uHole0.xy) < uniform.uHole0.z && center.y > uniform.uHoleY.x && center.y < uniform.uHoleY.y) { a = 0.0; }',
    '    if (length(center.xz - uniform.uHole1.xy) < uniform.uHole1.z && center.y > uniform.uHoleY.z && center.y < uniform.uHoleY.w) { a = 0.0; }',
    '  }',
    '  *color = vec4f(mix(c.rgb + vec3f(0.35), c.rgb, k), a);',
    '}'
].join('\n');

IsraelLibrary.prototype.initialize = function () {
    var self = this;
    this._time = 0;
    this._state = 'off';          // off -> closed (ajar) -> open -> inside -> done
    this._inside = false;
    this._mats = [];
    this._maskedMats = [];
    this._scenes = {};
    this._props = new pc.Layer({ name: 'LibraryProps' });
    this.app.scene.layers.push(this._props);
    this._ensureCam(this._props);
    // drawn after the props: an invisible 'wall pocket' first, then the sliding shelf, so the shelf vanishes into the wall
    this._pocket = new pc.Layer({ name: 'LibraryDoorPocket', opaqueSortMode: pc.SORTMODE_MANUAL });
    this.app.scene.layers.push(this._pocket);
    this._ensureCam(this._pocket);
    this._au = new Audio();
    this._au.crossOrigin = 'anonymous'; this._au.preload = 'none'; this._au.src = this.voiceUrl; this._au.volume = this.volume;
    this._au.addEventListener('error', function () { self._noAudio = true; });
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
        if (!p || layer !== p.riverInsideLayer || self._state === 'off' || self._state === 'done') return;
        if (self._mats.indexOf(material) === -1) self._mats.push(material);
    };
    this.app.systems.gsplat.on('material:created', this._onMat);
    this._onKey = function (e) {
        if (self.app.xr && self.app.xr.active) return;
        var k = e.key;
        if (k === 'l' || k === 'L') self.openDoorway(true);
        else if (k === ';') self._touchDoor();
        else if (k === 'b' || k === 'B') self._bookTouched();
        else if (k === "'") { self._inside = true; self._enter(); }
        else if ((k === 'j' || k === 'J') && self._voiceOn && self._state !== 'done') { self._t0 -= 10; if (!self._au.paused) self._au.currentTime += 10; }
    };
    window.addEventListener('keydown', this._onKey);
    this.on('destroy', function () {
        self.app.systems.gsplat.off('material:created', self._onMat);
        window.removeEventListener('keydown', self._onKey);
        self._au.pause(); self._au.src = '';
    });
};

IsraelLibrary.prototype.postInitialize = function () {
    this._portal = this.entity.script.xrPortal;
    this._og = this.entity.script.ormeauGate;
};

IsraelLibrary.prototype._ensureCam = function (layer) {
    var cam = this.entity.camera;
    if (cam && cam.layers.indexOf(layer.id) === -1) cam.layers = cam.layers.concat([layer.id]);
};

IsraelLibrary.prototype._frame = function () { return this._og._frame(); };

// ================= the bookshelf door (built in code: frame, shelving unit, ~150 books) =================
// one mesh from boxes; each box: centre, size, colour (sRGB 0..1)
IsraelLibrary.boxMesh = function (dev, boxes) {
    var pos = [], nrm = [], col = [], idx = [];
    var faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    boxes.forEach(function (b) {
        var c = b.c, h = [b.s[0] / 2, b.s[1] / 2, b.s[2] / 2], k = b.k;
        faces.forEach(function (n, fi) {
            var a = fi >> 1, u = (a + 1) % 3, v = (a + 2) % 3, sgn = n[a];
            var base = pos.length / 3, shade = fi === 2 ? 1.0 : (fi === 3 ? 0.55 : (a === 0 ? 0.8 : 0.92));
            var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            corners.forEach(function (q) {
                var p = [0, 0, 0]; p[a] = c[a] + sgn * h[a]; p[u] = c[u] + q[0] * h[u]; p[v] = c[v] + q[1] * h[v];
                pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]);
                col.push(k[0] * shade, k[1] * shade, k[2] * shade, 1);
            });
            if (sgn > 0) idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            else idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
        });
    });
    var m = new pc.Mesh(dev);
    m.setPositions(pos); m.setNormals(nrm); m.setColors(col); m.setIndices(idx); m.update();
    return m;
};

IsraelLibrary.prototype._vcMat = function () {
    var m = new pc.StandardMaterial();
    m.diffuse = new pc.Color(1, 1, 1); m.diffuseVertexColor = true;
    m.emissive = new pc.Color(1, 1, 1); m.emissiveVertexColor = true; m.emissiveIntensity = 0.28;   // readable in a dim room
    m.useMetalness = true; m.metalness = 0; m.gloss = 0.25;
    m.update();
    return m;
};

IsraelLibrary.prototype._buildDoor = function () {
    var dev = this.app.graphicsDevice, model = !!this.doorModelUrl;
    var Wo = model ? 0.796 : 0.92, Ho = model ? 2.033 : 2.05;     // model: 0.79 x 2.03 leaf + 3 mm gaps
    var root = new pc.Entity('LibraryDoor'), dsc = Math.max(0.5, this.doorScale || 1);
    root.setLocalScale(dsc, dsc, dsc);
    this.app.root.addChild(root);
    var hinge = new pc.Entity('LibraryDoorHinge');
    hinge.setLocalPosition(-Wo / 2 + (model ? 0.003 : 0), 0.005, 0);
    root.addChild(hinge);
    var pe = new pc.Entity('LibraryDoorPanel');
    hinge.addChild(pe);
    this._door = { root: root, hinge: hinge, panel: pe, Wo: Wo, Ho: Ho, ang: this.doorAjar, openT: -1, scale: dsc, hx: -Wo / 2 + (model ? 0.003 : 0) };
    if (model) this._loadDoorModel(root, pe, Wo); else this._buildDoorBoxes(root, pe);
    this._buildDoorMask(root, Wo, Ho);
};

// the real door, from the glb: Leaf (hinge at its front-left bottom corner, +z = front) and Frame
IsraelLibrary.prototype._loadDoorModel = function (root, pe, Wo) {
    var self = this, a = new pc.Asset('secretBookcaseDoor', 'container', { url: this.doorModelUrl });
    a.on('error', function (e) {
        console.warn('israelLibrary: door model failed, using boxes:', e);
        self._buildDoorBoxes(root, pe);
    });
    a.ready(function () {
        var inst = a.resource.instantiateRenderEntity();
        var leaf = inst.findByName('Leaf'), frame = inst.findByName('Frame');
        if (!leaf || !frame) { console.warn('israelLibrary: door model has no Leaf/Frame'); self._buildDoorBoxes(root, pe); return; }
        [[leaf, pe, 0], [frame, root, -Wo / 2 + 0.003]].forEach(function (t) {
            t[0].parent.removeChild(t[0]); t[1].addChild(t[0]);
            t[0].setLocalPosition(t[2], 0, 0); t[0].setLocalEulerAngles(0, 0, 0); t[0].setLocalScale(1, 1, 1);
        });
        inst.destroy();
        var done = [];
        [leaf, frame].forEach(function (e) {
            var inPocket = e === leaf;
            e.findComponents('render').forEach(function (r) {
                r.layers = [inPocket ? self._pocket.id : self._props.id]; r.castShadows = false;
                r.meshInstances.forEach(function (mi) {
                    if (inPocket) mi.drawOrder = 10;
                    var m = mi.material;
                    if (!m || done.indexOf(m) !== -1) return;
                    done.push(m);
                    if (m.name === 'BookcasePhoto') {          // light and shade are already in the photo
                        m.useLighting = false; m.useSkybox = false;
                        m.emissiveMap = m.diffuseMap; m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = 1;
                    } else {                                     // painted parts: lit, plus a lift for a dim room
                        m.emissive = m.diffuse.clone(); m.emissiveMap = m.diffuseMap; m.emissiveIntensity = 0.45;
                    }
                    m.update();
                });
            });
        });
    });
    this.app.assets.add(a);
    this.app.assets.load(a);
};

IsraelLibrary.prototype._buildDoorBoxes = function (root, pe) {
    if (this._door) { this._door.Wo = 0.92; this._door.Ho = 2.05; this._door.hx = -0.46; this._door.hinge.setLocalPosition(-0.46, 0.005, 0); }
    var dev = this.app.graphicsDevice, rnd = OtsFx._rng(404);
    var Wo = 0.92, Ho = 2.05, D = 0.28, grey = [0.27, 0.255, 0.235], wood = [0.66, 0.47, 0.30], dark = [0.2, 0.19, 0.18];
    // frame (local: x right, y up, +z towards you; doorway plane at z = 0)
    var fb = [];
    var post = 0.13, pd = 0.2;
    fb.push({ c: [-(Wo / 2 + post / 2), Ho / 2 + 0.05, -0.02], s: [post, Ho + 0.1, pd], k: grey });
    fb.push({ c: [(Wo / 2 + post / 2), Ho / 2 + 0.05, -0.02], s: [post, Ho + 0.1, pd], k: grey });
    fb.push({ c: [0, Ho + 0.12, -0.02], s: [Wo + post * 2 + 0.04, 0.16, pd + 0.02], k: grey });
    fb.push({ c: [0, Ho + 0.235, -0.01], s: [Wo + post * 2 + 0.16, 0.07, pd + 0.1], k: grey });     // cornice
    fb.push({ c: [0, Ho + 0.2, 0.0], s: [Wo + post * 2 + 0.1, 0.03, pd + 0.06], k: dark });
    fb.push({ c: [-(Wo / 2 + post / 2), 0.06, 0.0], s: [post + 0.04, 0.12, pd + 0.04], k: dark });  // plinths
    fb.push({ c: [(Wo / 2 + post / 2), 0.06, 0.0], s: [post + 0.04, 0.12, pd + 0.04], k: dark });
    var mat = this._vcMat();
    var fe = new pc.Entity('LibraryDoorFrame');
    fe.addComponent('render', { meshInstances: [new pc.MeshInstance(IsraelLibrary.boxMesh(dev, fb), mat)], layers: [this._props.id], castShadows: false });
    root.addChild(fe);
    // the shelving unit (hinge on the left edge; swings out towards you)
    var Wp = Wo - 0.01, Hp = Ho - 0.01, st = 0.065, pb = [];
    var x0 = 0, cx = Wp / 2;
    pb.push({ c: [st / 2, Hp / 2, -D / 2], s: [st, Hp, D], k: grey });                         // stiles
    pb.push({ c: [Wp - st / 2, Hp / 2, -D / 2], s: [st, Hp, D], k: grey });
    pb.push({ c: [cx, Hp - 0.05, -D / 2], s: [Wp, 0.1, D], k: grey });                         // top rail
    pb.push({ c: [cx, 0.04, -D / 2], s: [Wp, 0.08, D], k: grey });                             // bottom rail
    pb.push({ c: [cx, Hp / 2, -D + 0.01], s: [Wp - 2 * st, Hp - 0.18, 0.02], k: wood });       // back
    pb.push({ c: [st + 0.006, Hp / 2, -D / 2], s: [0.012, Hp - 0.18, D - 0.04], k: wood });    // inner sides
    pb.push({ c: [Wp - st - 0.006, Hp / 2, -D / 2], s: [0.012, Hp - 0.18, D - 0.04], k: wood });
    pb.push({ c: [Wp + 0.008, Hp / 2, -D / 2], s: [0.016, Hp, D], k: wood });                  // the edge you see when it opens
    var pal = [[0.13, 0.17, 0.29], [0.42, 0.12, 0.1], [0.62, 0.42, 0.17], [0.15, 0.32, 0.34], [0.85, 0.8, 0.68], [0.17, 0.25, 0.18],
        [0.35, 0.22, 0.14], [0.66, 0.2, 0.13], [0.22, 0.31, 0.45], [0.5, 0.38, 0.3], [0.12, 0.12, 0.13], [0.7, 0.58, 0.32]];
    var shelfY = [0.08, 0.42, 0.75, 1.07, 1.38, 1.68];
    var inW0 = st + 0.015, inW1 = Wp - st - 0.015;
    for (var s = 0; s < shelfY.length; s++) {
        var y = shelfY[s];
        if (s > 0) pb.push({ c: [cx, y - 0.012, -D / 2 + 0.01], s: [inW1 - inW0, 0.024, D - 0.04], k: grey });
        var top = (s + 1 < shelfY.length ? shelfY[s + 1] : Hp - 0.1) - 0.04;
        var x = inW0 + 0.01 + rnd() * 0.03;
        while (x < inW1 - 0.03) {
            if (rnd() < 0.07) { x += 0.04 + rnd() * 0.08; continue; }                           // a gap
            var w = 0.018 + rnd() * 0.035, hh = Math.min(top - y, 0.17 + rnd() * 0.11), d = 0.15 + rnd() * 0.06;
            if (x + w > inW1) break;
            var k = pal[Math.floor(rnd() * pal.length)], f = 0.8 + rnd() * 0.35;
            pb.push({ c: [x + w / 2, y + hh / 2, -D + 0.02 + d / 2], s: [w, hh, d], k: [k[0] * f, k[1] * f, k[2] * f] });
            if (rnd() < 0.25) pb.push({ c: [x + w / 2, y + hh * 0.7, -D + 0.02 + d + 0.001], s: [w * 0.8, 0.012, 0.002], k: [0.78, 0.62, 0.3] });   // gilt band
            x += w + 0.002;
        }
    }
    var pmi = new pc.MeshInstance(IsraelLibrary.boxMesh(dev, pb), mat); pmi.drawOrder = 10;
    pe.addComponent('render', { meshInstances: [pmi], layers: [this._pocket.id], castShadows: false });
};

IsraelLibrary.prototype._buildDoorMask = function (root, Wo, Ho) {
    var dev = this.app.graphicsDevice;
    // wall pocket: an invisible box left of the opening that only writes depth, drawn just before the shelf.
    // Passthrough and the frame still show; the shelf is hidden wherever it has slid into the wall.
    var ob = IsraelLibrary.boxMesh(dev, [{ c: [-Wo / 2 - 0.6 - 0.0005, Ho / 2 + 0.05, -0.16], s: [1.2, Ho + 0.3, 0.42], k: [0, 0, 0] }]);
    var om = new pc.StandardMaterial();
    om.redWrite = om.greenWrite = om.blueWrite = om.alphaWrite = false; om.depthWrite = true; om.cull = pc.CULLFACE_NONE; om.update();
    var omi = new pc.MeshInstance(ob, om); omi.drawOrder = 0;
    var oe = new pc.Entity('LibraryDoorPocket');
    oe.addComponent('render', { meshInstances: [omi], layers: [this._pocket.id], castShadows: false });
    root.addChild(oe);
    this._door.pocket = oe;
    // doorway mask (writes the stencil like xrPortal's mask plane): the place shows through the opening
    var p = this._portal;
    if (p && p.portalMaskLayer) {
        var mesh = new pc.Mesh(dev), hw = Wo / 2 + 0.01;
        mesh.setPositions([-hw, -0.02, 0, hw, -0.02, 0, hw, Ho + 0.02, 0, -hw, Ho + 0.02, 0]);
        mesh.setNormals([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]); mesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]);
        mesh.setIndices([0, 1, 2, 0, 2, 3]); mesh.update();
        var mm = new pc.StandardMaterial();
        mm.depthWrite = false; mm.redWrite = mm.greenWrite = mm.blueWrite = mm.alphaWrite = false; mm.cull = pc.CULLFACE_NONE;
        mm.stencilFront = mm.stencilBack = p.maskStencil; mm.update();
        var me = new pc.Entity('LibraryDoorMask');
        me.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mm)], layers: [p.portalMaskLayer.id], castShadows: false });
        me.setLocalPosition(0, 0, -0.1);
        root.addChild(me);
        this._mask = me;
    }
    // a little light for the props
    var lr = new pc.Entity('LibraryLight');
    lr.addComponent('light', { type: 'directional', color: new pc.Color(1, 0.96, 0.9), intensity: 0.9, castShadows: false, layers: [this._props.id, this._pocket.id] });
    lr.setEulerAngles(45, 30, 0);
    this.app.root.addChild(lr);
};

IsraelLibrary.prototype.openDoorway = function (on) {
    if (!on) {
        if (this._door) this._door.root.enabled = false;
        if (this._state === 'closed') {                     // chose another chapter before walking in: stop and rewind
            this._state = 'off'; this._armed = false;
            if (this._voiceOn) { this._voiceOn = false; try { this._au.pause(); this._au.currentTime = 0; } catch (e) { } }
            var self = this; Object.keys(this._scenes).forEach(function (k) { self._dropScene(k); }); this._cur = null; this._prevKey = null;
            this._dropBook();
        }
        return;
    }
    if (this._state === 'done') return;
    if (!this._door) this._buildDoor();
    this._door.root.enabled = true;
    if (this._state === 'off') { this._state = 'closed'; this._openEye = null; this._placesOn = false; this._au.preload = 'auto'; this._au.load(); }
    this._placeDoor();                                      // the first place loads once the door is open (see _updateDoor)
};

IsraelLibrary.prototype._placeDoor = function () {
    var F = this._frame();
    this._door.root.setPosition(F.P);
    this._door.root.setEulerAngles(0, F.yawFacingUser, 0);
};

IsraelLibrary.prototype._checkStepOff = function () {
    var e = this.entity.getPosition();                       // measured from where you stood when the doorway opened
    if (!this._openEye) { this._openEye = e.clone(); return; }
    var dx = e.x - this._openEye.x, dz = e.z - this._openEye.z;
    if (Math.sqrt(dx * dx + dz * dz) > this.stepOff) this._arm();
};

// stepped off the footprints: the door starts to sway and his voice starts
IsraelLibrary.prototype._arm = function () {
    if (this._armed) return;
    this._armed = true; this._armT = this._time;
    this._startVoice();
    this._preloadFirst();
};

IsraelLibrary.prototype._touchDoor = function () {
    if (this._state !== 'closed') return;
    this._arm();
    this._state = 'open';
    this._door.openT = this._time;
    this._door.from = this._door.ang;
    this._startPlaces();                                    // the first place dissolves in as the door swings open
};

IsraelLibrary.prototype._updateDoor = function () {
    var Dr = this._door;
    if (!Dr || !Dr.root.enabled) return;
    this._placeDoor();
    var ang;
    if (this._state === 'closed' && !this._armed) this._checkStepOff();
    if (Dr.openT < 0) ang = this.doorAjar + (this._armed ? this.doorSwing * Math.sin((this._time - this._armT) * 0.55) : 0);   // still, then slowly swinging
    else {
        var k = pc.math.clamp((this._time - Dr.openT) / 2.8, 0, 1); k = 1 - Math.pow(1 - k, 3); ang = Dr.from + (this.doorOpen - Dr.from) * k;
        if (k >= 1 && !this._placesOn) this._startPlaces();
    }
    Dr.ang = ang;
    if (this.doorMotion === 'slide') {                       // slides left into the wall, then is gone
        var full = Dr.Wo + 0.01, sl;
        if (Dr.openT < 0) sl = this.doorSlideAjar + (this._armed ? this.doorSlideSway * Math.sin((this._time - this._armT) * 0.55) : 0);
        else {
            if (Dr.slFrom === undefined) Dr.slFrom = Dr.sl || 0;
            var ks = pc.math.clamp((this._time - Dr.openT) / Math.max(0.5, this.doorSlideTime), 0, 1);
            ks = ks * ks * (3 - 2 * ks);                         // heavy: eases in and out
            sl = Dr.slFrom + (full - Dr.slFrom) * ks;
            if (ks >= 1 && Dr.panel.enabled) { Dr.panel.enabled = false; if (Dr.pocket) Dr.pocket.enabled = false; }
        }
        Dr.sl = sl;
        Dr.hinge.setLocalEulerAngles(0, 0, 0);
        Dr.hinge.setLocalPosition(Dr.hx - sl, 0.005, 0);
    } else {
        if (Dr.pocket) Dr.pocket.enabled = false;
        Dr.hinge.setLocalEulerAngles(0, -ang, 0);            // negative: the free edge comes towards you
    }
    // touch: a fingertip on the shelves or the free edge
    if (this._state === 'closed') {
        var sun = this.entity.script.laganSunset, tips = (sun && sun._fingertips) ? sun._fingertips() : [];
        if (tips.length) {
            var inv = Dr.panel.getWorldTransform().clone().invert();
            for (var i = 0; i < tips.length; i++) {
                var q = inv.transformPoint(tips[i]);
                if (q.x > -0.05 && q.x < Dr.Wo + 0.08 && q.y > 0.3 && q.y < Dr.Ho && q.z > -0.32 && q.z < 0.1) { this._touchDoor(); break; }
            }
        }
    }
};

// ================= places =================
IsraelLibrary.prototype._sceneDefs = function () {
    var self = this, list = [];
    var add = function (key, url, cue, tilt, scale, ground, face, extra) {
        if (!url) return;
        var d = { key: key, url: url, cue: cue, tilt: tilt, scale: scale, ground: ground, face: face };
        for (var k in extra || {}) d[k] = extra[k];
        list.push(d);
    };
    if (this.firstPanoUrl) list.push({ key: 'outside', pano: this.firstPanoUrl, plain: true, turn: this.firstPanoTurn, cue: 0 });
    else add('outside', this.outsideUrl, 0, this.outsideTilt, this.outsideScale, this.outsideGround, this.outsideFace, { up: this.outsideUp });
    add('bookshop', this.bookshopUrl, this.cueBookshop, this.bookshopTilt, this.bookshopScale, this.bookshopGround, this.bookshopFace);
    if (this.schoolyardUrl) add('schools', this.schoolyardUrl, this.cueSchools, new pc.Vec2(0, 0), 1, this.schoolyardGround, this.schoolyardFace);
    else if (this.schoolUrl) list.push({ key: 'schools', model: this.schoolUrl, cue: this.cueSchools });
    if (this.panoUrl) list.push({ key: 'ceiling', pano: this.panoUrl, cue: this.cueCeiling });
    else add('ceiling', this.ceilingUrl, this.cueCeiling, this.ceilingTilt, this.ceilingScale, this.ceilingGround, this.ceilingFace, { kaleido: this.readingKaleido });
    list.push({ key: 'riot', none: true, cue: this.cueRiot });
    add('ormeau', this.ormeauUrl, this.cueOrmeau, this.ormeauTilt, this.ormeauScale, this.ormeauGround, this.ormeauFace, this.ormeauHdUrl ? { hd: this.ormeauHdUrl, holes: [[0.7, -0.45, 0.36, -0.556, 0.714], [1.6, 0.2, 0.32, -1.28, 0.689]] } : undefined);
    list.sort(function (a, b) { return a.cue - b.cue; });
    if (list.length) list[0].cue = 0;
    return list;
};

IsraelLibrary.prototype._loadScene = function (def) {
    if (this._scenes[def.key]) return this._scenes[def.key];
    var self = this, p = this._portal;
    var layer = (p && p.riverInsideLayer) || this.app.scene.layers.getLayerById(pc.LAYERID_WORLD);
    var S = { def: def, ready: false, show: 0, ents: [] };
    this._scenes[def.key] = S;
    if (def.none) { S.ready = true; return S; }
    if (def.model) { this._loadSchools(S); return S; }
    if (def.pano) { this._loadPano(S); return S; }
    var a = new pc.Asset('israel_' + def.key, 'gsplat', { url: def.url });
    this.app.assets.add(a);
    S.asset = a;
    var root = new pc.Entity('Israel_' + def.key);
    this.app.root.addChild(root);
    S.root = root;
    a.on('load', function () {
        if (self._scenes[def.key] !== S) return;
        var n = def.kaleido ? Math.max(1, Math.round(self.kaleidoCopies)) : 1;
        for (var i = 0; i < n; i++) {
            var e = new pc.Entity('Israel_' + def.key + '_' + i);
            root.addChild(e);
            e.addComponent('gsplat', { asset: a, layers: [layer.id] });
            if (e.gsplat.setWorkBufferModifier) e.gsplat.setWorkBufferModifier({ glsl: IL_DISSOLVE_GLSL, wgsl: IL_DISSOLVE_WGSL });
            e.gsplat.lodRangeMin = def.kaleido ? 4 : 5; e.gsplat.lodRangeMax = 5;
            if (S.hidden) e.gsplat.enabled = false;              // loaded early, shown when the door opens
            S.ents.push(e);
        }
        if (def.hd) {                                           // finest-level patch (sculpture, pillar, tree trunk), same frame
            var ha = new pc.Asset('israel_' + def.key + '_hd', 'gsplat', { url: def.hd });
            self.app.assets.add(ha); S.hdAsset = ha;
            ha.on('load', function () {
                if (self._scenes[def.key] !== S) return;
                var he = new pc.Entity('Israel_' + def.key + '_hd');
                root.addChild(he);
                he.addComponent('gsplat', { asset: ha, layers: [layer.id] });
                if (he.gsplat.setWorkBufferModifier) he.gsplat.setWorkBufferModifier({ glsl: IL_DISSOLVE_GLSL, wgsl: IL_DISSOLVE_WGSL });
                he._hd = true;
                S.ents.push(he);
                S.ents[0]._holes = true;
            });
            self.app.assets.load(ha);
        }
        S.ready = true;
        self._placeScene(S, S.at || self._firstSpot());
        self._sceneParams(S);
    });
    a.on('error', function (err) { console.error('israelLibrary: ' + def.key + ' failed:', err); S.failed = true; });
    this.app.assets.load(a);
    return S;
};

IsraelLibrary.prototype._dropScene = function (key) {
    var S = this._scenes[key];
    if (!S) return;
    delete this._scenes[key];
    try { if (S.root) S.root.destroy(); } catch (e) { }
    try { if (S.asset) { S.asset.unload(); this.app.assets.remove(S.asset); } } catch (e2) { }
    try { if (S.hdAsset) { S.hdAsset.unload(); this.app.assets.remove(S.hdAsset); } } catch (e4) { }
    if (S.inst) S.inst.forEach(function (o) { try { o.destroy(); } catch (e3) { } });
};

// where the first place's spot sits: just through the doorway, facing on
IsraelLibrary.prototype._firstSpot = function () {
    var F = this._frame(), at = F.P.clone().add(F.f.clone().mulScalar(0.7)); at.y = F.fy;
    return { pos: at, dir: F.f.clone() };
};

// later places: where you are standing, facing where you look
IsraelLibrary.prototype._hereSpot = function () {
    var F = this._frame(), eye = this.entity.getPosition(), fw = this.entity.forward.clone(); fw.y = 0;
    if (fw.lengthSq() < 1e-4) fw.copy(F.f); fw.normalize();
    return { pos: new pc.Vec3(eye.x, F.fy, eye.z), dir: fw };
};

// tilt + scale (as in xrPortal), turned so `face` looks along spot.dir, `ground` put on the floor at spot.pos
IsraelLibrary.prototype._placeScene = function (S, spot) {
    S.at = spot;
    if (S.def.pano || S.def.model) return;
    if (!S.root || !S.ready) return;
    var d = S.def, e = S.root, sc = d.scale || 1;
    e.setLocalScale(sc, sc, sc);
    e.setPosition(0, 0, 0);
    if (d.up && d.up.length() > 0.5) {                      // a scan that is not levelled: turn its own "up" to straight up
        var u = d.up.clone().normalize(), ax = new pc.Vec3().cross(u, pc.Vec3.UP), sn = ax.length();
        var ang = Math.atan2(sn, u.dot(pc.Vec3.UP)) * pc.math.RAD_TO_DEG;
        e.setRotation(sn > 1e-6 ? new pc.Quat().setFromAxisAngle(ax.normalize(), ang) : new pc.Quat());
    } else e.setRotation(new pc.Quat().setFromEulerAngles(d.tilt.x, 0, d.tilt.y));
    var wt = e.getWorldTransform();
    var fw = wt.transformVector(new pc.Vec3(d.face.x, d.face.y, d.face.z)); fw.y = 0; fw.normalize();
    var turn = (Math.atan2(spot.dir.x, spot.dir.z) - Math.atan2(fw.x, fw.z)) * pc.math.RAD_TO_DEG;
    e.setRotation(new pc.Quat().mul2(new pc.Quat().setFromAxisAngle(pc.Vec3.UP, turn), e.getRotation()));
    var g = e.getWorldTransform().transformPoint(new pc.Vec3(d.ground.x, d.ground.y, d.ground.z));
    e.setPosition(spot.pos.x - g.x, spot.pos.y - g.y, spot.pos.z - g.z);
    if (d.kaleido) {
        // copies turned around the vertical line through you; the scan's floor and walls are cut away (uCut)
        S.centre = spot.pos.clone();
        for (var i = 0; i < S.ents.length; i++) S.ents[i].setLocalRotation(new pc.Quat());
    }
};

IsraelLibrary.prototype._sceneParams = function (S) {
    for (var i = 0; i < S.ents.length; i++) {
        var g = S.ents[i].gsplat;
        if (!g) continue;
        g.setParameter('uShow', S.show);
        g.setParameter('uTime', this._time);
        g.setParameter('uWob', S.def.kaleido ? 0.12 : 0);
        // ceiling: cut below (local units, along the scan's own vertical at the ground point)
        g.setParameter('uCut', S.def.kaleido && S.cutLocal !== undefined ? S.cutLocal : -1e9);
        g.setParameter('uCutDir', S.def.kaleido && S.cutDir ? S.cutDir : 1);
        var H = S.def.holes, on = !!(H && S.ents[i]._holes);
        g.setParameter('uHole0', on ? [H[0][0], H[0][1], H[0][2], 1] : [0, 0, 0, 0]);
        g.setParameter('uHole1', on ? [H[1][0], H[1][1], H[1][2], 1] : [0, 0, 0, 0]);
        g.setParameter('uHoleY', on ? [H[0][3], H[0][4], H[1][3], H[1][4]] : [0, 0, 0, 0]);
    }
};

// kaleidoscope: copies of the ceiling turned around you, slowly revolving and breathing
IsraelLibrary.prototype._updateKaleido = function (S, vt) {
    if (!S.ready || !S.centre) return;
    var n = S.ents.length, spin = vt * 0.06, br = 1 + 0.06 * Math.sin(vt * 0.4);
    var d = S.def, sc = (d.scale || 1) * br;
    S.root.setLocalScale(sc, sc, sc);
    var base = S.baseRot || (S.baseRot = S.root.getRotation().clone());
    // the ground point of the scan sits on the vertical through you; copies at i * 360/n around it
    var c = S.centre;
    for (var i = 0; i < n; i++) {
        var e = S.ents[i];
        if (i === 0) continue;
        e.setLocalRotation(new pc.Quat());
    }
    // rotate the whole rosette around the vertical through the centre: done per copy in world space
    for (var j = 0; j < n; j++) {
        var q = new pc.Quat().setFromAxisAngle(pc.Vec3.UP, spin * pc.math.RAD_TO_DEG + j * 360 / n);
        var ent = S.ents[j];
        var rot = new pc.Quat().mul2(q, base);
        ent.setRotation(rot);
        ent.setLocalScale(1, 1, 1);
        var g = rot.transformVector(new pc.Vec3(d.ground.x, d.ground.y, d.ground.z).mulScalar(sc));
        ent.setPosition(c.x - g.x, c.y - g.y, c.z - g.z);
    }
    if (S.cutLocal === undefined) {                          // which way is up in the scan's own coordinates
        S.cutDir = base.transformVector(new pc.Vec3(0, 1, 0)).y >= 0 ? 1 : -1;
        S.cutLocal = d.ground.y + S.cutDir * this.ceilingCut / (d.scale || 1);
    }
};

// ================= schools: one, then many, around you (GPU instancing) =================
IsraelLibrary.prototype._loadSchools = function (S) {
    var self = this;
    var a = new pc.Asset('israelSchool', 'container', { url: S.def.model });
    this.app.assets.add(a);
    S.asset = a;
    a.ready(function () {
        if (self._scenes.schools !== S) return;
        var e = a.resource.instantiateRenderEntity();
        self.app.root.addChild(e);
        // size it: widest side = schoolSize
        var bb = null;
        e.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { if (!bb) bb = mi.aabb.clone(); else bb.add(mi.aabb); }); });
        var ext = bb ? Math.max(bb.halfExtents.x, bb.halfExtents.z) * 2 : 1;
        S.unit = self.schoolSize / ext;
        S.base = bb ? bb.getMin().y : 0;
        S.template = e;
        e.enabled = false;
        S.root = new pc.Entity('IsraelSchools');
        self.app.root.addChild(S.root);
        S.ready = true;
    });
    a.on('error', function (err) { console.error('israelLibrary: school model failed:', err); S.failed = true; });
    this.app.assets.load(a);
};

IsraelLibrary.prototype._updateSchools = function (S, vt) {
    if (!S.ready) return;
    if (!S.built) {
        S.built = true;
        var spot = this._hereSpot(), N = Math.max(1, Math.round(this.schoolCount)), rnd = OtsFx._rng(111);
        S.list = [];
        // the first one straight ahead, the rest in a widening spiral around you (golden angle)
        for (var i = 0; i < N; i++) {
            var r = i === 0 ? 4 : 5 + Math.sqrt(i) * 3.2, ang = i === 0 ? 0 : i * 2.39996;
            var dir = spot.dir, rt = new pc.Vec3().cross(dir, pc.Vec3.UP).normalize();
            var p = spot.pos.clone().add(dir.clone().mulScalar(Math.cos(ang) * r)).add(rt.clone().mulScalar(Math.sin(ang) * r));
            var e = S.template.clone();
            e.enabled = true;
            S.root.addChild(e);
            var s = S.unit * (i === 0 ? 1.3 : 0.9 + rnd() * 0.3);
            e.setLocalScale(s, s, s);
            e.setPosition(p.x, spot.pos.y - S.base * s, p.z);
            e.lookAt(spot.pos.x, p.y, spot.pos.z); e.rotateLocal(0, 180 + (rnd() - 0.5) * 40, 0);
            e.findComponents('render').forEach(function (rr) { rr.layers = [this._props.id]; rr.castShadows = false; }, this);
            e.setLocalScale(0.0001, 0.0001, 0.0001);
            S.list.push({ e: e, s: s, t: i === 0 ? this.cueSchools + 5 : this.cueSchoolsMany + (i / N) * 6 });
        }
    }
    for (var j = 0; j < S.list.length; j++) {
        var o = S.list[j], k = pc.math.clamp((vt - o.t) / 1.6, 0, 1) * S.show;
        k = k * k * (3 - 2 * k);
        o.e.enabled = k > 0.001;
        if (o.e.enabled) o.e.setLocalScale(o.s * k, o.s * k, o.s * k);
    }
};

// ================= the reading room 360 photo, folding into a kaleidoscope =================
var IL_PANO_FS = [
    'precision highp float;',
    'uniform sampler2D uTex; uniform float uAlpha; uniform float uK; uniform float uSeg; uniform float uSpin; uniform float uZoom; uniform float uTurn;',
    'varying vec3 vDir;',
    'const float PI = 3.14159265;',
    'vec3 pano(float lon, float lat) { return texture2D(uTex, vec2(fract(lon / (2.0 * PI) + 0.5 + uTurn), clamp(0.5 - lat / PI, 0.001, 0.999))).rgb; }',
    'void main() {',
    '  vec3 d = normalize(vDir);',
    '  float lon = atan(d.x, -d.z), lat = asin(clamp(d.y, -1.0, 1.0));',
    '  vec3 plain = pano(lon, lat);',
    '  vec3 col = plain;',
    '  if (uK > 0.001) {',
    '    float seg = 2.0 * PI / uSeg;',
    '    float a = mod(lon + uSpin, seg); a = min(a, seg - a);',             // mirrored wedge
    '    float t = 1.0 - abs(lat) / (0.5 * PI);',                                 // 0 at the top (and bottom), 1 at the horizon
    '    float z = fract(t * 1.6 - uZoom);',                                     // rings that keep zooming in
    '    float srcLat = 0.5 * PI - (0.03 + 0.62 * z) * 0.5 * PI;',               // only the ceiling: from the oculus to the coffers
    '    vec3 k = pano(a * 2.0 + uSpin * 0.25, srcLat);',
    '    float seam = smoothstep(0.0, 0.08, min(z, 1.0 - z));',                   // soften the ring joins
    '    k = mix(pano(a * 2.0 + uSpin * 0.25, 0.5 * PI - 0.05), k, seam);',
    '    col = mix(plain, k, uK);',
    '  }',
    '  gl_FragColor = vec4(col, uAlpha);',
    '}'
].join('\n');

IsraelLibrary.prototype._loadPano = function (S) {
    var self = this, p = this._portal, layers = this.app.scene.layers;
    if (!this._panoLayer) {                                         // behind the splats: places dissolve over it
        var L = new pc.Layer({ name: 'LibraryPano' });
        var ref = p && p.riverInsideLayer ? layers.getTransparentIndex(p.riverInsideLayer) : layers.layerList.length - 1;
        layers.insertTransparent(L, ref);
        this._ensureCam(L);
        this._panoLayer = L;
    }
    var m = new pc.ShaderMaterial({
        uniqueName: 'ilPano',
        vertexGLSL: 'attribute vec3 aPosition; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec3 vDir; void main() { vDir = aPosition; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }',
        fragmentGLSL: IL_PANO_FS,
        attributes: { aPosition: pc.SEMANTIC_POSITION }
    });
    m.blendType = pc.BLEND_NORMAL; m.depthTest = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uAlpha', 0); m.setParameter('uK', 0); m.update();
    S.mat = m;
    var e = new pc.Entity('IsraelPano_' + S.def.key);
    e.addComponent('render', { type: 'sphere', material: m, castShadows: false, layers: [this._panoLayer.id] });
    e.setLocalScale(40, 40, 40);
    this.app.root.addChild(e);
    S.root = e;
    var a = new pc.Asset('israelPano', 'texture', { url: S.def.pano }, { mipmaps: true });
    S.asset = a;
    a.ready(function () { if (self._scenes[S.def.key] !== S) return; a.resource.addressU = pc.ADDRESS_REPEAT; a.resource.addressV = pc.ADDRESS_CLAMP_TO_EDGE; m.setParameter('uTex', a.resource); S.ready = true; });
    a.on('error', function (err) { console.error('israelLibrary: 360 photo failed:', err); S.failed = true; });
    this.app.assets.add(a); this.app.assets.load(a);
};

IsraelLibrary.prototype._updatePano = function (S, vt) {
    if (!S.mat) return;
    var st = this._stencil();
    if (S.mat.stencilFront !== st) { S.mat.stencilFront = S.mat.stencilBack = st; S.mat.update(); }
    S.root.setPosition(this.entity.getPosition());
    S.root.enabled = S.ready && S.show > 0.002;
    if (!S.ready) return;
    var e = S.t0 !== undefined ? this._time - S.t0 : 0, ka = Math.max(0, this.kaleidoAfter);
    var k = S.def.plain ? 0 : pc.math.clamp((e - ka) / 5, 0, 1); k = k * k * (3 - 2 * k);
    var m = S.mat;
    m.setParameter('uAlpha', S.show);
    m.setParameter('uK', k);
    m.setParameter('uSeg', Math.max(3, Math.round(this.kaleidoSegments)));
    m.setParameter('uSpin', e * 0.05);
    m.setParameter('uZoom', Math.max(0, e - ka) * 0.06);
    var dir = S.at ? S.at.dir : this._frame().f;              // the photo's middle goes where you face on arrival
    m.setParameter('uTurn', -Math.atan2(dir.x, -dir.z) / (2 * Math.PI) + (S.def.plain ? this.firstPanoTurn : this.panoTurn) / 360);
};

// ================= the book he hid =================
// Katya's ancient brown book, lying on top of the books on a shelf in front of you (where the bookshop arrives).
// While he talks about it (cueBook .. bookGlowEnd) it pulses with warm white light. Touch it, or pinch / trigger near
// it, and it carefully slides out, crosses and slides in on top of the books of another shelf; again, a third one.
// If nobody has moved it, it hides itself once at cueHide. Slots measured in the scan from the carpet (m):
// [ahead (book centre), to the right, height of the book tops].
IsraelLibrary.BOOK_SLOTS = [[0.66, 0.30, 1.09], [0.67, -0.32, 1.497], [0.69, 0.78, 1.065]];   // third: same shelf as the first, further right (was low, 0.70 m)
IsraelLibrary.BOOK_SIZE = 0.22;                                          // width of the cover (m)

IsraelLibrary.prototype._buildBook = function () {
    var self = this, root = new pc.Entity('IsraelBook');
    this.app.root.addChild(root);
    this._book = { e: root, slot: 0, from: null, moveT: -1, mis: [], mats: [], ready: false, moved: false, cool: 0 };
    if (!this.bookModelUrl) return;
    var a = new pc.Asset('israelBookModel', 'container', { url: this.bookModelUrl });
    this.app.assets.add(a);
    this._book.asset = a;
    a.ready(function () {
        var B = self._book; if (!B || B.asset !== a) return;
        var inst = a.resource.instantiateRenderEntity();
        // the model: cover 1.9 wide (x), 0.41 thick (y), 1.41 deep (z), centred
        var sc = IsraelLibrary.BOOK_SIZE / 1.9;
        inst.setLocalScale(sc, sc, sc);
        inst.setLocalPosition(0, 0.205 * sc, 0);                         // its underside at the entity origin
        root.addChild(inst);
        B.half = { x: 0.95 * sc, y: 0.41 * sc, z: 0.71 * sc };
        inst.findComponents('render').forEach(function (r) {
            r.layers = [self._props.id]; r.castShadows = false;
            r.meshInstances.forEach(function (mi) {
                var m = mi.material;
                if (B.mats.indexOf(m) === -1) { m.emissive = new pc.Color(0.001, 0.001, 0.001); m.update(); B.mats.push(m); }
                B.mis.push(mi);
            });
        });
        B.ready = true;
    });
    a.on('error', function (e) { console.warn('israelLibrary: book model failed:', e); });
    this.app.assets.load(a);
    var xr = this.app.xr;
    if (xr && xr.input) {
        this._bookStart = function (src) {
            var B = self._book; if (!B || !B.live) return;
            var hp = self._srcPos(src);
            if (hp && hp.distance(B.e.getPosition()) < 0.22) self._bookTouched();
        };
        xr.input.on('selectstart', this._bookStart);
    }
};

IsraelLibrary.prototype._srcPos = function (src) {
    if (src.hand && src.hand.tracking) {
        var j = src.hand.getJointById ? src.hand.getJointById('index-finger-tip') : null;
        var t = src.hand.getJointById ? src.hand.getJointById('thumb-tip') : null;
        if (j && t) return j.getPosition().clone().add(t.getPosition()).mulScalar(0.5);
    }
    if (src.grip && src.getPosition) return src.getPosition().clone();
    return src.getOrigin ? src.getOrigin().clone() : null;
};

IsraelLibrary.prototype._dropBook = function () {
    if (!this._book) return;
    var xr = this.app.xr;
    if (xr && xr.input && this._bookStart) xr.input.off('selectstart', this._bookStart);
    try { this._book.e.destroy(); } catch (e) { }
    try { if (this._book.asset) { this._book.asset.unload(); this.app.assets.remove(this._book.asset); } } catch (e2) { }
    this._book = null;
};

// a touch: it moves on to the next slot (not while already moving)
IsraelLibrary.prototype._bookTouched = function () {
    var B = this._book;
    if (!B || !B.live || B.moveT >= 0 || this._time < B.cool) return;
    B.from = B.slot; B.slot = (B.slot + 1) % IsraelLibrary.BOOK_SLOTS.length; B.moveT = this._time; B.moved = true;
};

IsraelLibrary.prototype._updateBook = function (vt) {
    var S = this._scenes.bookshop;
    var live = !!(S && S.ready && S.at && (this._cur === 'bookshop' || this._prevKey === 'bookshop'));
    if (!live) { if (this._book) this._dropBook(); return; }
    if (!this._book) this._buildBook();
    var B = this._book; B.live = true;
    B.e.enabled = S.show > 0.3;
    var sp = S.at, dir = sp.dir, rt = new pc.Vec3().cross(dir, pc.Vec3.UP).normalize();
    var spot = function (i, out) {
        var q = IsraelLibrary.BOOK_SLOTS[i], v = sp.pos.clone().add(dir.clone().mulScalar(q[0] - (out || 0))).add(rt.clone().mulScalar(q[1]));
        v.y = sp.pos.y + q[2] + 0.002; return v;
    };
    if (vt >= this.cueHide && !B.moved) this._bookTouched();             // he hides it
    var pos, tilt = 0, yaw = Math.atan2(dir.x, dir.z) * pc.math.RAD_TO_DEG;
    var sm = function (x) { x = pc.math.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    if (B.moveT >= 0) {
        var u = (this._time - B.moveT) / 3.2;                            // out (0.9 s), across (1.4 s), in (0.9 s)
        var a0 = spot(B.from), a1 = spot(B.from, 0.2), b1 = spot(B.slot, 0.2), b0 = spot(B.slot);
        if (u < 0.28) { pos = new pc.Vec3().lerp(a0, a1, sm(u / 0.28)); tilt = 6 * sm(u / 0.28); }
        else if (u < 0.72) { var w = sm((u - 0.28) / 0.44); pos = new pc.Vec3().lerp(a1, b1, w); pos.y += Math.sin(w * Math.PI) * 0.05; tilt = 6; }
        else { pos = new pc.Vec3().lerp(b1, b0, sm((u - 0.72) / 0.28)); tilt = 6 * (1 - sm((u - 0.72) / 0.28)); }
        if (u >= 1) { B.moveT = -1; B.cool = this._time + 0.8; pos = b0; tilt = 0; }
    } else pos = spot(B.slot);
    B.e.setPosition(pos);
    B.e.setEulerAngles(tilt, yaw, 0);
    // a fingertip on it
    if (B.ready && B.moveT < 0 && this._time >= B.cool) {
        var sun = this.entity.script.laganSunset, tips = (sun && sun._fingertips) ? sun._fingertips() : [];
        if (tips.length) {
            var inv = B.e.getWorldTransform().clone().invert(), h = B.half;
            for (var i = 0; i < tips.length; i++) {
                var q = inv.transformPoint(tips[i]);
                if (Math.abs(q.x) < h.x + 0.03 && q.y > -0.02 && q.y < h.y + 0.04 && Math.abs(q.z) < h.z + 0.03) { this._bookTouched(); break; }
            }
        }
    }
    // pulse: warm white light while he talks about it
    var on = pc.math.clamp((vt - this.cueBook) / 1.5, 0, 1) * (1 - pc.math.clamp((vt - this.bookGlowEnd) / 4, 0, 1));
    var p = on * (0.55 + 0.45 * Math.sin(this._time * 2.6)) * S.show;
    var em = [0.62 * p, 0.55 * p, 0.38 * p];                            // warm white, keeps the leather showing
    var st = this._stencil();
    B.mis.forEach(function (mi) { mi.setParameter('material_emissive', em); mi.setParameter('material_emissiveIntensity', 1); });
    if (B.st !== st) { B.st = st; B.mats.forEach(function (m) { m.stencilFront = m.stencilBack = st; m.update(); }); }
};

// ================= walking in, voice, stencil =================
// stepped off the footprints: the first place starts loading, hidden, so it is there when the door opens
IsraelLibrary.prototype._preloadFirst = function () {
    var defs = this._sceneDefs();
    if (!defs.length || this._scenes[defs[0].key]) return;
    var S = this._loadScene(defs[0]);
    S.hidden = true;
    S.at = this._firstSpot();
};

IsraelLibrary.prototype._prepFirst = function () {
    var defs = this._sceneDefs();
    if (!defs.length) return;
    var S = this._loadScene(defs[0]);
    S.hidden = false;
    if (!S.at) S.at = this._firstSpot();
    S.t0 = this._time;                                      // dissolves in, stroke by stroke
    this._cur = defs[0].key;
};

// the door has swung open (or you walked in): the places start
IsraelLibrary.prototype._startPlaces = function () {
    if (this._placesOn) return;
    this._placesOn = true;
    var vt = this._vt(), defs = this._sceneDefs();
    if (defs.length && (vt < 0 || defs.length < 2 || vt < defs[1].cue)) this._prepFirst();
};

IsraelLibrary.prototype._updateCrossing = function () {
    if (this._state !== 'open' && this._state !== 'inside') return;
    var F = this._frame(), eye = this.entity.getPosition();
    var rel = eye.clone().sub(F.P), depth = rel.dot(F.f), lat = Math.abs(rel.dot(F.r));
    var side = depth > 0.05;
    if (this._prevSide !== undefined && side !== this._prevSide && lat < this._door.Wo * (this._door.scale || 1) / 2 + 0.35) {
        this._inside = side;
        if (side) this._enter();
    }
    this._prevSide = side;
};

IsraelLibrary.prototype._enter = function () {
    if (this._state === 'closed' || this._state === 'open') this._state = 'inside';
    this._startPlaces();
    this._startVoice();
};

IsraelLibrary.prototype._startVoice = function () {
    if (this._voiceOn) return;
    this._voiceOn = true;
    this._t0 = this._time;
    this._au.muted = false; this._au.currentTime = 0;
    var pr = this._au.play(), self = this;
    if (pr && pr.catch) pr.catch(function (e) { console.error('israelLibrary: voice could not play:', e); self._noAudio = true; });
};

IsraelLibrary.prototype._vt = function () {
    if (!this._voiceOn) return -1;
    var au = this._au;
    if (!this._noAudio && au && !au.paused && au.currentTime > 0) return au.currentTime;
    return this._time - this._t0;
};

IsraelLibrary.prototype._stencil = function () {
    var p = this._portal;
    if (!p || !p.portalOnlyStencil) return null;
    return this._inside ? p.outsidePortalStencil : p.portalOnlyStencil;
};

IsraelLibrary.prototype._applyStencil = function () {
    var st = this._stencil(), i;
    for (i = 0; i < this._mats.length; i++) {
        var m = this._mats[i];
        if (m.stencilFront !== st || m.depthTest) { m.depthTest = false; m.depthWrite = false; m.stencilFront = m.stencilBack = st; m.update(); }
    }
};

// ================= update =================
IsraelLibrary.prototype.update = function (dt) {
    try { this._update(Math.min(dt, 0.1)); } catch (e) {
        if (this._err !== String(e)) { console.error('israelLibrary:', e); this._err = String(e); }
    }
};

IsraelLibrary.prototype._update = function (dt) {
    this._time += dt;
    if (!this._og || this._state === 'off' || this._state === 'done') return;
    this._ensureCam(this._props);
    this._ensureCam(this._pocket);
    this._updateDoor();
    this._updateCrossing();
    var vt = this._vt(), defs = this._sceneDefs(), self = this;
    if (!defs.length) return;
    if (!this._placesOn) { this._applyStencil(); return; }   // voice may run; nothing loads until the door is open
    // which place now, which next
    var t = vt < 0 ? 0 : vt, ci = 0;
    for (var i = 0; i < defs.length; i++) if (t >= defs[i].cue && !(this._scenes[defs[i].key] && this._scenes[defs[i].key].failed)) ci = i;
    var cur = defs[ci], next = defs[ci + 1];
    if (cur.key !== this._cur) {                            // change of place: new one forms where you stand
        var Sn = this._loadScene(cur);
        if (!Sn.at || Sn.def.kaleido || this._cur) this._placeScene(Sn, this._hereSpot());
        Sn.t0 = this._time;
        this._prevKey = this._cur; this._prevT0 = this._time;
        this._cur = cur.key;
    }
    var curS = this._scenes[this._cur];                      // one at a time: the next only once the current one is in
    if (next && vt >= 0 && t > next.cue - 30 && curS && (curS.ready || curS.failed) && !this._prevKey) { var Sx = this._loadScene(next); if (!Sx.at) Sx.at = this._hereSpot(); }
    // fade the old one out, the new one in
    var ct = Math.max(0.5, this.changeTime);
    var end = (this._au.duration && isFinite(this._au.duration) && !this._noAudio) ? this._au.duration : this.voiceLength;
    var fade = vt < 0 ? 0 : pc.math.clamp((vt - end - 1) / 4, 0, 1);
    Object.keys(this._scenes).forEach(function (key) {
        var S = self._scenes[key];
        var want = key === self._cur ? 1 : 0;
        if (key === self._cur && !S.ready && S.t0 !== undefined) S.t0 = self._time;   // dissolve in once it is loaded
        if (key === self._cur && S.t0 !== undefined) want = pc.math.clamp((self._time - S.t0 - ct * 0.35) / (ct * 0.65), 0, 1);
        if (key === self._prevKey) want = 1 - pc.math.clamp((self._time - self._prevT0) / (ct * 0.65), 0, 1);
        if (vt < 0 && key === self._cur) want = 1;
        if (key !== self._cur && key !== self._prevKey) want = 0;
        S.show = want * (1 - fade);
        if (S.def.kaleido) self._updateKaleido(S, vt < 0 ? 0 : vt);
        if (S.def.model) self._updateSchools(S, vt);
        else if (S.def.pano) self._updatePano(S, vt);
        else self._sceneParams(S);
        // lighter until you are in; full detail for the place you are in
        S.ents.forEach(function (e) {
            if (!e.gsplat) return;
            var lo = self._inside && key === self._cur ? (S.def.kaleido ? 3 : 0) : 5;
            if (e.gsplat.lodRangeMin !== lo) e.gsplat.lodRangeMin = lo;
            var on = S.show > 0.002 || (key === self._cur);
            if (e.gsplat.enabled !== on) e.gsplat.enabled = on;
        });
        if (key === self._prevKey && S.show <= 0 && self._time - self._prevT0 > ct) { self._dropScene(key); self._prevKey = null; }
    });
    if (vt >= 0) this._updateBook(vt);
    if (fade >= 1 && !this._ended) this._finish();
    if (this._door && this._state === 'inside') this._door.root.enabled = fade < 0.5;
    this._applyStencil();
};

IsraelLibrary.prototype._finish = function () {
    this._ended = true;
    var self = this;
    Object.keys(this._scenes).forEach(function (k) { self._dropScene(k); });
    this._dropBook();
    if (this._door) this._door.root.enabled = false;
    this._mats = [];
    this._inside = false;
    this._state = 'done';
    if (this._og && this._og.chapterEnded) this._og.chapterEnded('library');
};
