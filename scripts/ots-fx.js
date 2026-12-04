// ots-fx.js v1  (Open to Stay, Lagan Test)  4 Dec 2026
// Shared effects, no script component: defines window.OtsFx for ormeau-gate.js and kowther-home.js.
//  OtsFx.samplePoints(ent, n)       -> Float32Array of n world points on a model's surface (skinned models posed as now)
//  OtsFx.burst(app, opts)           -> particles flying from points A to points B (or scattering away), then gone
//  OtsFx.ghostIn(app, ent, opts)    -> model gathers out of glowing particles, then shows
//  OtsFx.ghostOut(app, ent, opts)   -> model breaks into particles that drift away and fade
// Particles are camera-facing soft dots drawn in one mesh per burst; nothing is rebuilt per frame except positions'
// timing uniform. Keep counts modest on Quest (1000-2500 per burst).

var OtsFx = window.OtsFx = window.OtsFx || {};

OtsFx._rng = function (seed) {
    var a = (seed || 1) >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

// world-space points spread over the model's vertices (skinned meshes use the current pose)
OtsFx.samplePoints = function (ent, n, seed) {
    var rnd = OtsFx._rng(seed || 7);
    var mis = [];
    ent.findComponents('render').forEach(function (r) { (r.meshInstances || []).forEach(function (mi) { mis.push(mi); }); });
    var pools = [], total = 0;
    for (var i = 0; i < mis.length; i++) {
        var mesh = mis[i].mesh, pos = [];
        try { mesh.getPositions(pos); } catch (e) { pos = []; }
        var cnt = pos.length / 3;
        if (!cnt) continue;
        var bi = null, bw = null, skin = mis[i].skinInstance;
        if (skin) { bi = []; bw = []; try { mesh.getVertexStream(pc.SEMANTIC_BLENDINDICES, bi); mesh.getVertexStream(pc.SEMANTIC_BLENDWEIGHT, bw); } catch (e2) { bi = null; } }
        pools.push({ mi: mis[i], pos: pos, cnt: cnt, bi: bi, bw: bw, skin: skin });
        total += cnt;
    }
    var out = new Float32Array(n * 3);
    if (!total) {
        var c = ent.getPosition();
        for (var k = 0; k < n; k++) { out[k * 3] = c.x + (rnd() - 0.5) * 0.3; out[k * 3 + 1] = c.y + rnd() * 0.4; out[k * 3 + 2] = c.z + (rnd() - 0.5) * 0.3; }
        return out;
    }
    var v = new pc.Vec3(), w = new pc.Vec3(), acc = new pc.Vec3(), M = new pc.Mat4();
    for (var s = 0; s < n; s++) {
        var r = rnd() * total, P = pools[0];
        for (var q = 0; q < pools.length; q++) { if (r < pools[q].cnt) { P = pools[q]; break; } r -= pools[q].cnt; }
        var vi = Math.min(P.cnt - 1, Math.floor(r));
        v.set(P.pos[vi * 3], P.pos[vi * 3 + 1], P.pos[vi * 3 + 2]);
        if (P.skin && P.bi && P.bi.length) {
            acc.set(0, 0, 0);
            var ibp = P.mi.mesh.skin.inverseBindPose, bones = P.skin.bones, wsum = 0;
            for (var b = 0; b < 4; b++) {
                var wt = P.bw[vi * 4 + b]; if (!wt) continue;
                var bone = bones[P.bi[vi * 4 + b]]; if (!bone) continue;
                M.mul2(bone.getWorldTransform(), ibp[P.bi[vi * 4 + b]]);
                M.transformPoint(v, w);
                acc.add(w.mulScalar(wt)); wsum += wt;
            }
            if (wsum > 0) acc.mulScalar(1 / wsum); else P.mi.node.getWorldTransform().transformPoint(v, acc);
            out[s * 3] = acc.x; out[s * 3 + 1] = acc.y; out[s * 3 + 2] = acc.z;
        } else {
            P.mi.node.getWorldTransform().transformPoint(v, w);
            out[s * 3] = w.x; out[s * 3 + 1] = w.y; out[s * 3 + 2] = w.z;
        }
    }
    return out;
};

OtsFx._mat = function (additive) {
    var vs = [
        'attribute vec3 aPosition; attribute vec2 aCorner; attribute vec4 aSeed; attribute vec3 aTo;',
        'uniform mat4 matrix_viewProjection;',
        'uniform vec3 uRight; uniform vec3 uUp;',
        'uniform float uT; uniform float uStagger; uniform float uSize; uniform float uSwirl; uniform float uTime;',
        'varying vec2 vUv; varying float vA;',
        'void main() {',
        '  float e = clamp((uT - aSeed.x * uStagger) / max(1.0 - uStagger, 0.001), 0.0, 1.0);',
        '  float k = e * e * (3.0 - 2.0 * e);',
        '  vec3 p = mix(aPosition, aTo, k);',
        '  float arc = sin(3.14159 * k);',
        '  p += vec3(sin(aSeed.y * 40.0 + uTime * 1.7), cos(aSeed.z * 33.0 + uTime * 1.3), sin(aSeed.w * 27.0 + uTime * 1.1)) * uSwirl * arc;',
        '  vA = (0.55 + 0.45 * aSeed.w) * smoothstep(0.0, 0.08, e + 0.08 * (1.0 - uStagger)) ;',
        '  vUv = aCorner;',
        '  float sz = uSize * (0.6 + 0.8 * aSeed.z);',
        '  vec3 wp = p + (uRight * aCorner.x + uUp * aCorner.y) * sz;',
        '  gl_Position = matrix_viewProjection * vec4(wp, 1.0);',
        '}'
    ].join('\n');
    var fs = [
        'precision highp float;',
        'uniform vec3 uColor; uniform float uAlpha;',
        'varying vec2 vUv; varying float vA;',
        'void main() {',
        '  float d = length(vUv);',
        '  float a = smoothstep(1.0, 0.15, d) * vA * uAlpha;',
        '  if (a < 0.004) discard;',
        '  gl_FragColor = vec4(uColor, a);',
        '}'
    ].join('\n');
    var mat = new pc.ShaderMaterial({
        uniqueName: 'otsFxParticles' + (additive ? 'Add' : 'Norm'),
        vertexGLSL: vs,
        fragmentGLSL: fs,
        attributes: { aPosition: pc.SEMANTIC_POSITION, aCorner: pc.SEMANTIC_TEXCOORD0, aSeed: pc.SEMANTIC_TEXCOORD1, aTo: pc.SEMANTIC_TEXCOORD2 }
    });
    mat.blendType = additive ? pc.BLEND_ADDITIVEALPHA : pc.BLEND_NORMAL;
    mat.depthWrite = false;
    mat.depthTest = false;
    mat.cull = pc.CULLFACE_NONE;
    mat.update();
    return mat;
};

// opts: points (Float32Array, from), to (Float32Array or null), scatter, rise, color [r,g,b], size, duration,
//       stagger (0..0.9), swirl, additive, layer (pc.Layer), stencil (fn returning a StencilParameters or null),
//       fadeIn (s), fadeOut (s, at the end), hold (s after arriving, for 'to'), onDone, seed
OtsFx.burst = function (app, o) {
    var A = o.points, N = A.length / 3, rnd = OtsFx._rng(o.seed || 11);
    var B = o.to;
    if (!B) {
        B = new Float32Array(N * 3);
        var sc = o.scatter !== undefined ? o.scatter : 0.5, rise = o.rise !== undefined ? o.rise : 0.4;
        for (var i = 0; i < N; i++) {
            var x, y, z; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; } while (x * x + y * y + z * z > 1);
            B[i * 3] = A[i * 3] + x * sc; B[i * 3 + 1] = A[i * 3 + 1] + y * sc * 0.6 + rise * (0.5 + rnd()); B[i * 3 + 2] = A[i * 3 + 2] + z * sc;
        }
    }
    if (o.reverse) { var tmp = A; A = B; B = tmp; }
    var pos = new Float32Array(N * 12), to = new Float32Array(N * 12), corner = new Float32Array(N * 8), seed = new Float32Array(N * 16);
    var idx = N * 4 > 65535 ? new Uint32Array(N * 6) : new Uint16Array(N * 6), c = [-1, -1, 1, -1, 1, 1, -1, 1];
    for (var p = 0; p < N; p++) {
        var s0 = rnd(), s1 = rnd(), s2 = rnd(), s3 = rnd();
        for (var v = 0; v < 4; v++) {
            var o3 = (p * 4 + v) * 3;
            pos[o3] = A[p * 3]; pos[o3 + 1] = A[p * 3 + 1]; pos[o3 + 2] = A[p * 3 + 2];
            to[o3] = B[p * 3]; to[o3 + 1] = B[p * 3 + 1]; to[o3 + 2] = B[p * 3 + 2];
            var o4 = (p * 4 + v) * 4; seed[o4] = s0; seed[o4 + 1] = s1; seed[o4 + 2] = s2; seed[o4 + 3] = s3;
        }
        corner.set(c, p * 8);
        var b = p * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], p * 6);
    }
    var mesh = new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(pos);
    mesh.setUvs(0, corner);
    mesh.setVertexStream(pc.SEMANTIC_TEXCOORD1, seed, 4);
    mesh.setVertexStream(pc.SEMANTIC_TEXCOORD2, to, 3);
    mesh.setIndices(idx);
    mesh.update(pc.PRIMITIVE_TRIANGLES);
    var mat = OtsFx._mat(o.additive !== false);
    var mi = new pc.MeshInstance(mesh, mat);
    mi.cull = false;
    var e = new pc.Entity('OtsFxBurst');
    e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [o.layer ? o.layer.id : pc.LAYERID_WORLD] });
    app.root.addChild(e);
    var col = o.color || [1, 1, 1], dur = Math.max(o.duration || 1.5, 0.05), hold = o.hold || 0;
    var fadeIn = o.fadeIn !== undefined ? o.fadeIn : 0.25, fadeOut = o.fadeOut !== undefined ? o.fadeOut : dur * 0.4;
    var h = { entity: e, mat: mat, t: 0, done: false, stKey: null, alpha: 1 };
    var cam = null;
    var step = function (dt) {
        if (h.done) return;
        h.t += dt;
        if (!cam) cam = (app.root.findByName('Camera') || app.root);
        var r = cam.right, u = cam.up;
        var total = dur + hold, k = Math.min(h.t / dur, 1);
        var a = Math.min(1, h.t / Math.max(fadeIn, 0.001));
        if (fadeOut > 0) a *= 1 - pc.math.clamp((h.t - (total - fadeOut)) / fadeOut, 0, 1);
        mat.setParameter('uT', k);
        mat.setParameter('uStagger', o.stagger !== undefined ? o.stagger : 0.35);
        mat.setParameter('uSize', o.size || 0.012);
        mat.setParameter('uSwirl', o.swirl !== undefined ? o.swirl : 0.08);
        mat.setParameter('uTime', h.t);
        mat.setParameter('uRight', [r.x, r.y, r.z]);
        mat.setParameter('uUp', [u.x, u.y, u.z]);
        mat.setParameter('uColor', col);
        mat.setParameter('uAlpha', a * h.alpha);
        var st = o.stencil ? o.stencil() : null;
        if (st !== h.stKey) { h.stKey = st; mat.stencilFront = mat.stencilBack = st; mat.update(); }
        if (h.t >= total) {
            h.done = true;
            app.off('update', step);
            e.destroy();
            if (o.onDone) o.onDone();
        }
    };
    app.on('update', step);
    step(0);
    h.stop = function () { if (!h.done) { h.done = true; app.off('update', step); e.destroy(); } };
    return h;
};

OtsFx._showRenders = function (ent, on) {
    ent.findComponents('render').forEach(function (r) { r.enabled = on; });
};

// model gathers out of particles: renders hidden, particles fly in from a cloud, model shows at the end
OtsFx.ghostIn = function (app, ent, o) {
    o = o || {};
    var pts = OtsFx.samplePoints(ent, o.count || 1500, o.seed);
    OtsFx._showRenders(ent, false);
    var dur = o.duration || 1.6;
    var shown = false;
    var h = OtsFx.burst(app, {
        points: pts, reverse: true, scatter: o.scatter || 0.7, rise: o.rise !== undefined ? o.rise : 0.25,
        color: o.color || [1, 1, 1], size: o.size || 0.012, duration: dur, hold: 0.5, stagger: 0.45, swirl: 0.06,
        fadeIn: 0.3, fadeOut: 0.5, layer: o.layer, stencil: o.stencil, additive: o.additive !== false, seed: o.seed,
        onDone: o.onDone
    });
    var tick = function () {
        if (!shown && (h.t >= dur * 0.92 || h.done)) { shown = true; OtsFx._showRenders(ent, true); app.off('update', tick); }
    };
    app.on('update', tick);
    return h;
};

// model breaks into particles: renders hidden at once, particles drift away and fade
OtsFx.ghostOut = function (app, ent, o) {
    o = o || {};
    var pts = OtsFx.samplePoints(ent, o.count || 1500, o.seed);
    OtsFx._showRenders(ent, false);
    return OtsFx.burst(app, {
        points: pts, to: o.to || null, scatter: o.scatter || 0.8, rise: o.rise !== undefined ? o.rise : 0.5,
        color: o.color || [1, 1, 1], size: o.size || 0.012, duration: o.duration || 2.0, hold: o.hold || 0, stagger: o.stagger !== undefined ? o.stagger : 0.3,
        swirl: o.swirl !== undefined ? o.swirl : 0.1, fadeIn: 0.05, fadeOut: o.fadeOut !== undefined ? o.fadeOut : (o.duration || 2.0) * 0.6,
        layer: o.layer, stencil: o.stencil, additive: o.additive !== false, seed: o.seed, onDone: o.onDone
    });
};
