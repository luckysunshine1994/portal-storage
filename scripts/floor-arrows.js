// floor-arrows.js v2  (Open to Stay, Lagan Test + Arabic twin)  14 Dec 2026
// v2: shown a few seconds after a chapter's own end (her Gash voice over, the farm dissolving, Kowther's room gone,
//     Israel's riots line), not only when no story is running; cleared when you are back on the footprints or a story starts.
// White arrows on the floor, like road markings, that lead the visitor back to the footprints after a story.
// They appear `delay` s after a story has finished (or been left), from wherever the visitor stands, and a soft wave of
// light runs along them toward the footprints. They go as soon as the visitor is back on the footprints or a new story
// starts. Reads ormeauGate (the footprints spot and whether a story is running); changes nothing in other scripts.
var FloorArrows = pc.createScript('floorArrows');

FloorArrows.attributes.add('delay', { type: 'number', default: 4, title: 'Appear this long after a story ends (s)' });
FloorArrows.attributes.add('spacing', { type: 'number', default: 0.6, title: 'Gap between arrows (m)' });
FloorArrows.attributes.add('length', { type: 'number', default: 0.42, title: 'Arrow length (m)' });
FloorArrows.attributes.add('maxArrows', { type: 'number', default: 10, title: 'Most arrows shown' });
FloorArrows.attributes.add('nearSpot', { type: 'number', default: 0.7, title: 'Gone when you are this close to the footprints (m)' });
FloorArrows.attributes.add('brightness', { type: 'number', default: 0.9, title: 'Brightness (0-1)' });

FloorArrows.prototype.initialize = function () {
    this._pool = [];
    this._endT = null;
    this._wasActive = false;
    this._time = 0;
    this._show = 0;
};

FloorArrows.prototype._tex = function () {
    if (this._texture) return this._texture;
    var w = 512, h = 192, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var c = cv.getContext('2d');
    c.fillStyle = '#ffffff';
    // head (pointing to +u, the arrow's direction)
    c.beginPath(); c.moveTo(w - 8, h / 2); c.lineTo(w - 150, 12); c.lineTo(w - 150, h - 12); c.closePath(); c.fill();
    // striped tail, the stripes thinner and shorter further back (as in the floor stickers)
    for (var i = 0; i < 7; i++) {
        var x1 = w - 160 - i * 46, bw = 30 - i * 3, bh = (h * 0.5) * (1 - i * 0.07);
        c.beginPath(); c.moveTo(x1, h / 2 - bh / 2); c.lineTo(x1 - bw, h / 2 - bh / 2 - 6); c.lineTo(x1 - bw, h / 2 + bh / 2 + 6); c.lineTo(x1, h / 2 + bh / 2); c.closePath();
        c.fillRect(x1 - bw, h / 2 - bh / 2, bw, bh);
    }
    var t = new pc.Texture(this.app.graphicsDevice, { width: w, height: h, mipmaps: true, anisotropy: 8, minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE });
    t.setSource(cv);
    return (this._texture = t);
};

FloorArrows.prototype._make = function (og) {
    var m = new pc.ShaderMaterial({
        uniqueName: 'otsFloorArrow',
        vertexGLSL: 'attribute vec3 aPosition; attribute vec2 aUv0; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; void main() { vUv = aUv0; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }',
        fragmentGLSL: 'precision mediump float; uniform sampler2D uMap; uniform float uAlpha; varying vec2 vUv; void main() { vec4 c = texture2D(uMap, vUv); gl_FragColor = vec4(c.rgb, c.a * uAlpha); }',
        attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 }
    });
    m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uMap', this._tex()); m.setParameter('uAlpha', 0);
    m.update();
    var e = new pc.Entity('OtsFloorArrow');
    e.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: false, layers: og && og._layer ? [og._layer.id] : undefined });
    e.render.meshInstances[0].material = m;
    e._m = m;
    e.enabled = false;
    this.app.root.addChild(e);
    return e;
};

FloorArrows.prototype.update = function (dt) {
    this._time += dt;
    var og = this.entity.script && this.entity.script.ormeauGate;
    if (!og || !og._frame || !og._storyActive) return;
    var s = this.entity.script, g = s.gashSwap, kh = s.kowtherHome, il = s.israelLibrary;
    var vt = il && il._vt ? il._vt() : -1, riot = il && typeof il.cueRiot === 'number' ? il.cueRiot : 196.4;
    // each chapter: [has started, has ended]
    var ch = [
        [!!(g && g._started), !!(g && (g._endT !== undefined || g._ended))],
        [!!(og._v1On || og._inPark || og._phase === 'park' || og._phase === 'farm'), og._farmEndT !== undefined],
        [!!(kh && (kh._voiceOn || kh._state === 'inside')), !!(kh && kh._ended)],
        [vt >= 0, vt >= riot || !!(il && il._state === 'done')]
    ];
    if (!this._prev) this._prev = ch.map(function () { return [false, false]; });
    for (var c = 0; c < ch.length; c++) {
        if (ch[c][1] && !this._prev[c][1]) this._endT = this._time;           // a chapter has just ended
        else if (ch[c][0] && !this._prev[c][0] && !ch[c][1]) this._endT = null; // a chapter has just started
        this._prev[c] = ch[c];
    }
    var active = !!og._storyActive();
    if (this._wasActive && !active && this._endT === null) this._endT = this._time;   // left a story some other way
    this._wasActive = active;

    var F = og._frame(), eye = this.entity.getPosition();
    var dx = F.S.x - eye.x, dz = F.S.z - eye.z, dist = Math.sqrt(dx * dx + dz * dz);
    if (this._endT !== null && dist < this.nearSpot) this._endT = null;  // back on the footprints: done
    var want = this._endT !== null && this._time - this._endT >= this.delay && (!og._portalReady || og._portalReady());
    this._show = pc.math.clamp(this._show + (want ? dt : -dt * 2), 0, 1);

    var n = 0;
    if (this._show > 0) {
        var ux = dx / Math.max(dist, 1e-3), uz = dz / Math.max(dist, 1e-3), yaw = Math.atan2(-uz, ux) * pc.math.RAD_TO_DEG;
        var startD = 0.55, endD = dist - 0.45;                           // from just ahead of you to just before the footprints
        var cnt = Math.min(this.maxArrows, Math.max(0, Math.floor((endD - startD) / this.spacing) + 1));
        for (var i = 0; i < cnt; i++) {
            var e = this._pool[i] || (this._pool[i] = this._make(og));
            var d = startD + i * this.spacing;
            e.setPosition(eye.x + ux * d, F.fy + 0.006 + i * 0.0005, eye.z + uz * d);
            e.setEulerAngles(0, yaw, 0);
            e.setLocalScale(this.length, 1, this.length * 0.375);
            // a wave of light running toward the footprints
            var ph = this._time * 1.1 - i * 0.16;
            var wave = Math.pow(Math.max(0, Math.sin((ph - Math.floor(ph)) * Math.PI)), 3);
            e._m.setParameter('uAlpha', this._show * this.brightness * (0.35 + 0.65 * wave));
            e.enabled = true;
            n++;
        }
    }
    for (var j = n; j < this._pool.length; j++) this._pool[j].enabled = false;
};
