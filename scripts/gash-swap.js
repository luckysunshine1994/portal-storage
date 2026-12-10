// gash-swap.js v18  (Open to Stay - Hasna chapter)  10 Dec 2026
// v18: crocodiles 40 cm lower (crocWaterY -0.42), a third one closer to the balcony; the fish jump straight after the
//      crocodiles appear (fishAt 24.5); the end evaporation turns splats into round grey puffs (no flat flakes).
// v17: dusk veil drawn with its own small shader (the v15 one stayed invisible).
// v16: Lagan's sky is left alone until Lagan has gone; Gash's sky then moves evenly to the sunset moment (skySunriseAt)
//      and runs its normal course after (second sunset cue ignored).
// v15: Lagan -> Gash changes through dusk (Lagan dims to near-dark, then Gash fades up; never both at once);
//      fish may come after the crocodiles (fishAt later than crocAt).
// Sits on the Camera next to xrPortal, laganSunset, sunsetRail and laganBirds. Wraps xrPortal at
// runtime; the other scripts are not edited by this file.
//
// Flow:
//  1. Green cube -> Lagan voice (Hasna_01) streams. The door appears with the Lagan scan held at
//     its lightest detail level (150k). Only when you step through onto the balcony (+ laganOpenDelay)
//     does the full detail stream in.
//  2. Lagan voice ends -> Gash voice (Hasna_02) starts ("And I will show you...") and that is the cue:
//     birds + Lagan water go, Lagan drops to its lightest level, Gash loads ON TOP, and once loaded
//     Gash builds up out of particles while Lagan burns away underneath (crossfade). Then Lagan is
//     unloaded completely and Gash takes its place in the portal.
//  3. Gash river: ~splats laid on the scan's water, rolling swells + silt streaks towards you.
//  4. Crocodiles: two ghost heads surface when she says "crocodiles", drift slowly with the current
//     towards the balcony, sink away after crocShowFor s.
//  5. When the Gash voice ends, the whole Gash world evaporates.
// Orange >> button by the green cube jumps straight to step 2 (for testing).

var GashSwap = pc.createScript('gashSwap');

GashSwap.attributes.add('laganVoice', { type: 'asset', assetType: 'audio', title: 'Lagan voice (starts on green cube)' });
GashSwap.attributes.add('gashVoice', { type: 'asset', assetType: 'audio', title: 'Gash voice (starts when Lagan voice ends)' });
GashSwap.attributes.add('volume', { type: 'number', default: 1, min: 0, max: 1, title: 'Voice volume' });
GashSwap.attributes.add('startOnDoor', { type: 'boolean', default: true, title: 'Door handle starts the story (green cube still works too)' });
GashSwap.attributes.add('laganRevealAt', { type: 'number', default: 10, title: 'Lagan scan comes in at (s into Lagan voice)', description: 'Set to the moment she says "every day".' });
GashSwap.attributes.add('laganOpenDelay', { type: 'number', default: 1.2, title: 'Full Lagan detail this many s after you step onto the balcony' });
GashSwap.attributes.add('gashUrl', { type: 'string', default: 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/RiverNileGashSplat/lod-meta.json', title: 'Second world' });
GashSwap.attributes.add('gashFaceAngle', { type: 'number', default: 210, title: 'Turn Gash (deg)', description: '210 = mountains on your left, river in front.' });
GashSwap.attributes.add('gashDrop', { type: 'number', default: 1, title: 'Gash sits this many m lower (balcony higher)' });
GashSwap.attributes.add('gashSkyDistance', { type: 'number', default: 9999, title: 'Gash: painted sky only beyond (m)' });
GashSwap.attributes.add('crossfade', { type: 'number', default: 5, title: 'Gash river reveal after the change (s)' });
GashSwap.attributes.add('duskTime', { type: 'number', default: 3, title: 'Lagan -> Gash: dim to dark, and fade up again, over (s)' });
GashSwap.attributes.add('duskDepth', { type: 'number', default: 0.94, min: 0, max: 1, title: 'How dark the changeover gets (1 = black)' });
GashSwap.attributes.add('endEvaporate', { type: 'number', default: 7, title: 'Gash evaporates over (s) after the last words' });
GashSwap.attributes.add('burnColor', { type: 'rgb', default: [1.0, 0.82, 0.55], title: 'Particle edge colour (transitions)' });
GashSwap.attributes.add('hideBirds', { type: 'boolean', default: true, title: 'Remove birds at the cue' });
GashSwap.attributes.add('hideWater', { type: 'boolean', default: true, title: 'Remove Lagan water at the cue' });
GashSwap.attributes.add('freePreviewInXR', { type: 'boolean', default: true, title: 'Free Lagan desktop preview in headset' });
GashSwap.attributes.add('skipButton', { type: 'boolean', default: true, title: 'Show skip-to-Gash button (by the green cube)' });
GashSwap.attributes.add('debugPanel', { type: 'boolean', default: true, title: 'Status panel by the green cube' });

GashSwap.attributes.add('skyAtCue', { type: 'number', default: 4, title: 'Sky when Gash starts (0 grey day, 1 golden, 2 amber, 3 pink, 4 blue hour, 5 night)' });
GashSwap.attributes.add('skySunriseAt', { type: 'number', default: 38, title: 'Golden sunrise sky from (s into Gash voice; "early morning ... the sunrise")' });
GashSwap.attributes.add('skySunsetAt', { type: 'number', default: 43, title: 'Amber sunset sky from (s; "...the sunset"; -1 = off)' });
GashSwap.attributes.add('riverEnabled', { type: 'boolean', default: true, title: 'Gash river (splats)' });
GashSwap.attributes.add('riverSpacing', { type: 'number', default: 0.12, title: 'River: splat spacing near you (m)' });
GashSwap.attributes.add('riverFarThin', { type: 'number', default: 12, title: 'River: splats get sparser/larger past this distance (m)' });
GashSwap.attributes.add('riverLift', { type: 'number', default: 0.05, title: 'River surface up/down (m)' });
GashSwap.attributes.add('riverSpeed', { type: 'number', default: 0.6, title: 'Current speed (x)' });
GashSwap.attributes.add('riverWaves', { type: 'number', default: 0.22, title: 'Swell height (m)' });
GashSwap.attributes.add('riverColor', { type: 'rgb', default: [0.47, 0.34, 0.24], title: 'Water colour (muddy Gash)' });
GashSwap.attributes.add('riverFlowAngle', { type: 'number', default: 0, title: 'Flow direction (deg, 0 = straight at you)' });

GashSwap.attributes.add('fishEnabled', { type: 'boolean', default: true, title: 'Jumping fish (Nile barbel)' });
GashSwap.attributes.add('fishAsset', { type: 'asset', assetType: 'gsplat', title: 'Fish splat (cleaned Meshy model)' });
GashSwap.attributes.add('fishAt', { type: 'number', default: 24.5, title: 'Fish start jumping at (s into Gash voice)', description: 'v12: before the crocodiles; no jumps after them.' });
GashSwap.attributes.add('fishLength', { type: 'number', default: 0.75, title: 'Fish length (m)' });
GashSwap.attributes.add('fishSlow', { type: 'number', default: 0.55, title: 'Jump speed (1 = real time, lower = slow motion)' });
GashSwap.attributes.add('fishTint', { type: 'rgb', default: [0.45, 0.44, 0.37], title: 'Fish colour (dimmed further by the sky state)' });
GashSwap.attributes.add('fishLift', { type: 'number', default: 0.5, title: 'Fish jump from this many m above the baked river surface' });
GashSwap.attributes.add('fishBursts', { type: 'number', default: 3, title: 'Bursts of jumping' });

GashSwap.attributes.add('crocEnabled', { type: 'boolean', default: true, title: 'Crocodiles' });
GashSwap.attributes.add('crocAsset', { type: 'asset', assetType: 'gsplat', title: 'Crocodile splat (Katya Meshy model, 3 Dec)' });
GashSwap.attributes.add('crocAbove', { type: 'number', default: 0.18, title: 'Part of its height above water (0-1)' });
GashSwap.attributes.add('crocTint', { type: 'rgb', default: [0.72, 0.72, 0.66], title: 'Crocodile colour' });
GashSwap.attributes.add('crocHeadLift', { type: 'number', default: 0, title: 'Slow head lift (m)' });
GashSwap.attributes.add('crocSway', { type: 'number', default: 0.07, title: 'Body + tail sway behind a still head (m)' });
GashSwap.attributes.add('crocAt', { type: 'number', default: 21.9, title: 'Crocodiles appear at (s into Gash voice)', description: '"crocodiles" is said at about 23 s.' });
GashSwap.attributes.add('crocShowFor', { type: 'number', default: 15, title: 'Crocodiles visible for (s)' });
GashSwap.attributes.add('crocLocalX', { type: 'number', default: 2.5, title: 'Crocodile X in Gash scan' });
GashSwap.attributes.add('crocLocalZ', { type: 'number', default: -9.5, title: 'Crocodile Z in Gash scan' });
GashSwap.attributes.add('crocWaterY', { type: 'number', default: -0.42, title: 'Crocodiles up/down from the river surface (m)' });
GashSwap.attributes.add('crocScale', { type: 'number', default: 4.9, title: 'Crocodile length (m)' });
GashSwap.attributes.add('crocDrift', { type: 'number', default: 0.04, title: 'Drift with the current (m/s)' });
GashSwap.attributes.add('crocFaceOffset', { type: 'number', default: 0, title: 'Crocodile heading fix (deg, 0 = snout towards the balcony)' });

// ---------- shared noise ----------
var GN_GLSL = [
    'float gnH(vec3 p) { p = fract(p * vec3(443.8975, 397.2973, 491.1871)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }',
    'float gnN(vec3 p) { vec3 i = floor(p); vec3 f = fract(p); vec3 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(gnH(i), gnH(i + vec3(1.0,0.0,0.0)), u.x), mix(gnH(i + vec3(0.0,1.0,0.0)), gnH(i + vec3(1.0,1.0,0.0)), u.x), u.y),',
    '             mix(mix(gnH(i + vec3(0.0,0.0,1.0)), gnH(i + vec3(1.0,0.0,1.0)), u.x), mix(gnH(i + vec3(0.0,1.0,1.0)), gnH(i + vec3(1.0,1.0,1.0)), u.x), u.y), u.z); }'
].join('\n');
var GN_WGSL = [
    'fn gnH(pIn: vec3f) -> f32 { var p = fract(pIn * vec3f(443.8975, 397.2973, 491.1871)); p = p + dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }',
    'fn gnN(p: vec3f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(gnH(i), gnH(i + vec3f(1.0,0.0,0.0)), u.x), mix(gnH(i + vec3f(0.0,1.0,0.0)), gnH(i + vec3f(1.0,1.0,0.0)), u.x), u.y),',
    '             mix(mix(gnH(i + vec3f(0.0,0.0,1.0)), gnH(i + vec3f(1.0,0.0,1.0)), u.x), mix(gnH(i + vec3f(0.0,1.0,1.0)), gnH(i + vec3f(1.0,1.0,1.0)), u.x), u.y), u.z); }'
].join('\n');

// ---------- scan burn (Lagan out / Gash in / Gash evaporates) ----------
// uBurn 0 = whole, 1 = gone. Burning splats rise, drift, shrink and glow at the edge.
var BURN_GLSL = [
    'uniform float uBurn;', 'uniform float uBTime;', 'uniform float uBFreq;', 'uniform float uBLift;', 'uniform vec3 uBEdge;',
    'float g_b;', GN_GLSL,
    'void modifySplatCenter(inout vec3 center) {',
    '  float n = gnN(center * uBFreq);',
    '  g_b = clamp((uBurn * 1.25 - n) / 0.25, 0.0, 1.0);',
    '  if (g_b <= 0.0) return;',
    '  float t = g_b * g_b;',
    '  center += vec3(sin(center.y * 3.1 + n * 40.0 + uBTime) * 0.12, 1.0, cos(center.x * 3.1 + n * 40.0 + uBTime * 0.8) * 0.12) * t * uBLift;',
    '}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  if (g_b <= 0.0) return; if (g_b >= 1.0) { scale = vec3(0.0); return; } scale *= (1.0 - g_b * 0.8); }',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  if (g_b <= 0.0) return;',
    '  color.rgb = mix(color.rgb, uBEdge, smoothstep(0.0, 0.5, g_b));',
    '  color.a *= 1.0 - smoothstep(0.55, 1.0, g_b);',
    '}'
].join('\n');
var BURN_WGSL = [
    'uniform uBurn: f32;', 'uniform uBTime: f32;', 'uniform uBFreq: f32;', 'uniform uBLift: f32;', 'uniform uBEdge: vec3f;',
    'var<private> g_b: f32;', GN_WGSL,
    'fn modifySplatCenter(center: ptr<function, vec3f>) {',
    '  var c = *center; let n = gnN(c * uniform.uBFreq);',
    '  g_b = clamp((uniform.uBurn * 1.25 - n) / 0.25, 0.0, 1.0);',
    '  if (g_b > 0.0) { let t = g_b * g_b;',
    '    c = c + vec3f(sin(c.y * 3.1 + n * 40.0 + uniform.uBTime) * 0.12, 1.0, cos(c.x * 3.1 + n * 40.0 + uniform.uBTime * 0.8) * 0.12) * t * uniform.uBLift; }',
    '  *center = c;',
    '}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  if (g_b <= 0.0) { return; } if (g_b >= 1.0) { *scale = vec3f(0.0); return; } *scale = (*scale) * (1.0 - g_b * 0.8); }',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  if (g_b <= 0.0) { return; } var c = *color;',
    '  c = vec4f(mix(c.rgb, uniform.uBEdge, smoothstep(0.0, 0.5, g_b)), c.a * (1.0 - smoothstep(0.55, 1.0, g_b)));',
    '  *color = c;',
    '}'
].join('\n');

// ---------- ghost crocodile head: only the part above uCut shows ----------
var CROC_GLSL = [
    'uniform float uCrocBurn;', 'uniform float uTime;', 'uniform float uWiggle;', 'uniform float uCut;', 'uniform float uGhostOpacity;', 'uniform vec3 uGhostTint;', 'uniform vec3 uEdgeColor;',
    'float g_burn;', 'float g_cut;', GN_GLSL,
    'void modifySplatCenter(inout vec3 center) {',
    '  g_cut = center.y < uCut ? 1.0 : 0.0;',
    '  float tail = 0.3 + abs(center.z) * 0.45;',
    '  center.x += sin(center.z * 1.8 - uTime * 1.1) * uWiggle * tail;',
    '  float n = gnN(center * 1.2);',
    '  g_burn = clamp((uCrocBurn * 1.14 - n) / 0.14, 0.0, 1.0);',
    '  if (g_burn <= 0.0) return;',
    '  float t = g_burn * g_burn;',
    '  center += vec3(sin(center.y * 5.8 + n * 43.7 + uTime * 2.0) * 0.08 * t, t * 0.3, cos(center.x * 5.8 + n * 43.7 + uTime * 1.7) * 0.08 * t);',
    '}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  if (g_cut > 0.5 || g_burn >= 1.0) { scale = vec3(0.0); return; }',
    '  if (g_burn > 0.0) scale *= (1.0 - g_burn);',
    '}',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  color.rgb = mix(color.rgb, uGhostTint * (0.72 + 0.28 * dot(color.rgb, vec3(0.333))), 0.75);',
    '  color.a *= uGhostOpacity;',
    '  if (g_burn <= 0.0) return;',
    '  color.rgb = mix(color.rgb, uEdgeColor, smoothstep(0.0, 0.4, g_burn));',
    '  color.a *= 1.0 - smoothstep(0.5, 1.0, g_burn);',
    '}'
].join('\n');
var CROC_WGSL = [
    'uniform uCrocBurn: f32;', 'uniform uTime: f32;', 'uniform uWiggle: f32;', 'uniform uCut: f32;', 'uniform uGhostOpacity: f32;', 'uniform uGhostTint: vec3f;', 'uniform uEdgeColor: vec3f;',
    'var<private> g_burn: f32;', 'var<private> g_cut: f32;', GN_WGSL,
    'fn modifySplatCenter(center: ptr<function, vec3f>) {',
    '  var c = *center;',
    '  g_cut = select(0.0, 1.0, c.y < uniform.uCut);',
    '  let tail = 0.3 + abs(c.z) * 0.45;',
    '  c.x = c.x + sin(c.z * 1.8 - uniform.uTime * 1.1) * uniform.uWiggle * tail;',
    '  let n = gnN(c * 1.2);',
    '  g_burn = clamp((uniform.uCrocBurn * 1.14 - n) / 0.14, 0.0, 1.0);',
    '  if (g_burn > 0.0) { let t = g_burn * g_burn;',
    '    c = c + vec3f(sin(c.y * 5.8 + n * 43.7 + uniform.uTime * 2.0) * 0.08 * t, t * 0.3, cos(c.x * 5.8 + n * 43.7 + uniform.uTime * 1.7) * 0.08 * t); }',
    '  *center = c;',
    '}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  if (g_cut > 0.5 || g_burn >= 1.0) { *scale = vec3f(0.0); return; }',
    '  if (g_burn > 0.0) { *scale = (*scale) * (1.0 - g_burn); }',
    '}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  var c = *color;',
    '  c = vec4f(mix(c.rgb, uniform.uGhostTint * (0.72 + 0.28 * dot(c.rgb, vec3f(0.333))), 0.75), c.a * uniform.uGhostOpacity);',
    '  if (g_burn > 0.0) { c = vec4f(mix(c.rgb, uniform.uEdgeColor, smoothstep(0.0, 0.4, g_burn)), c.a * (1.0 - smoothstep(0.5, 1.0, g_burn))); }',
    '  *color = c;',
    '}'
].join('\n');

// v13: Katya's crocodile (Meshy, 3 Dec), true colours. Model is 1 unit long, snout at +z, y up.
// Everything below the waterline (uCut, model units) is cut away; the head lifts a touch, slowly.
var CROCM_GLSL = [
    'uniform float uCrocBurn;', 'uniform float uTime;', 'uniform float uCut;', 'uniform float uLift;', 'uniform float uSway;', 'uniform vec3 uTint;', 'uniform vec3 uEdgeColor;',
    'float g_burn;', 'float g_cut;', GN_GLSL,
    'void modifySplatCenter(inout vec3 center) {',
    '  float head = smoothstep(0.22, 0.5, center.z);',
    '  center.y += head * uLift;',
    '  float body = smoothstep(0.18, -0.5, center.z);',
    '  center.x += sin(center.z * 5.0 - uTime * 0.9) * uSway * body * body;',
    '  g_cut = center.y < uCut ? 1.0 : 0.0;',
    '  float n = gnN(center * 14.0);',
    '  g_burn = clamp((uCrocBurn * 1.14 - n) / 0.14, 0.0, 1.0);',
    '  if (g_burn > 0.0) { float t = g_burn * g_burn; center.y += t * 0.08; }',
    '}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  if (g_cut > 0.5 || g_burn >= 1.0) { scale = vec3(0.0); return; }',
    '  if (g_burn > 0.0) scale *= (1.0 - g_burn);',
    '}',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  color.rgb *= uTint;',
    '  if (g_burn > 0.0) { color.rgb = mix(color.rgb, uEdgeColor, smoothstep(0.0, 0.4, g_burn)); color.a *= 1.0 - smoothstep(0.5, 1.0, g_burn); }',
    '}'
].join('\n');
var CROCM_WGSL = [
    'uniform uCrocBurn: f32;', 'uniform uTime: f32;', 'uniform uCut: f32;', 'uniform uLift: f32;', 'uniform uSway: f32;', 'uniform uTint: vec3f;', 'uniform uEdgeColor: vec3f;',
    'var<private> g_burn: f32;', 'var<private> g_cut: f32;', GN_WGSL,
    'fn modifySplatCenter(center: ptr<function, vec3f>) {',
    '  var c = *center;',
    '  let head = smoothstep(0.22, 0.5, c.z);',
    '  c.y = c.y + head * uniform.uLift;',
    '  let body = smoothstep(0.18, -0.5, c.z);',
    '  c.x = c.x + sin(c.z * 5.0 - uniform.uTime * 0.9) * uniform.uSway * body * body;',
    '  g_cut = select(0.0, 1.0, c.y < uniform.uCut);',
    '  let n = gnN(c * 14.0);',
    '  g_burn = clamp((uniform.uCrocBurn * 1.14 - n) / 0.14, 0.0, 1.0);',
    '  if (g_burn > 0.0) { let t = g_burn * g_burn; c.y = c.y + t * 0.08; }',
    '  *center = c;',
    '}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  if (g_cut > 0.5 || g_burn >= 1.0) { *scale = vec3f(0.0); return; }',
    '  if (g_burn > 0.0) { *scale = (*scale) * (1.0 - g_burn); }',
    '}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  var c = *color; c = vec4f(c.rgb * uniform.uTint, c.a);',
    '  if (g_burn > 0.0) { c = vec4f(mix(c.rgb, uniform.uEdgeColor, smoothstep(0.0, 0.4, g_burn)), c.a * (1.0 - smoothstep(0.5, 1.0, g_burn))); }',
    '  *color = c;',
    '}'
].join('\n');

// v18: the end evaporation: burning splats turn into round, colourless puffs (no flat flakes going up)
var END_GLSL = BURN_GLSL
    .replace('  if (g_b <= 0.0) return; if (g_b >= 1.0) { scale = vec3(0.0); return; } scale *= (1.0 - g_b * 0.8); }',
        '  if (g_b <= 0.0) return; if (g_b >= 1.0) { scale = vec3(0.0); return; }\n' +
        '  float r = pow(max(scale.x * scale.y * scale.z, 1e-12), 1.0 / 3.0);\n' +
        '  scale = mix(scale, vec3(r), smoothstep(0.0, 0.25, g_b)) * (1.0 - g_b * 0.8); }')
    .replace('  color.rgb = mix(color.rgb, uBEdge, smoothstep(0.0, 0.5, g_b));',
        '  float gy = dot(color.rgb, vec3(0.299, 0.587, 0.114));\n' +
        '  color.rgb = mix(color.rgb, vec3(gy * 1.15), smoothstep(0.0, 0.25, g_b));\n' +
        '  color.rgb = mix(color.rgb, uBEdge, smoothstep(0.2, 0.7, g_b));');
var END_WGSL = BURN_WGSL
    .replace('  if (g_b <= 0.0) { return; } if (g_b >= 1.0) { *scale = vec3f(0.0); return; } *scale = (*scale) * (1.0 - g_b * 0.8); }',
        '  if (g_b <= 0.0) { return; } if (g_b >= 1.0) { *scale = vec3f(0.0); return; }\n' +
        '  let s0 = *scale; let r = pow(max(s0.x * s0.y * s0.z, 1e-12), 1.0 / 3.0);\n' +
        '  *scale = mix(s0, vec3f(r), smoothstep(0.0, 0.25, g_b)) * (1.0 - g_b * 0.8); }')
    .replace('  c = vec4f(mix(c.rgb, uniform.uBEdge, smoothstep(0.0, 0.5, g_b)), c.a * (1.0 - smoothstep(0.55, 1.0, g_b)));',
        '  let gy = dot(c.rgb, vec3f(0.299, 0.587, 0.114));\n' +
        '  c = vec4f(mix(c.rgb, vec3f(gy * 1.15), smoothstep(0.0, 0.25, g_b)), c.a);\n' +
        '  c = vec4f(mix(c.rgb, uniform.uBEdge, smoothstep(0.2, 0.7, g_b)), c.a * (1.0 - smoothstep(0.55, 1.0, g_b)));');

// ---------- river ----------
var WATER_GLSL = [
    'uniform float uWTime;', 'uniform vec2 uWFlow;', 'uniform float uWAmp;', 'uniform vec3 uWLight;', 'uniform float uWReveal;',
    'float wh(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract(p.x * p.y); }',
    'float wn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), u.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float wHgt(vec2 ab) { float a = ab.x; float b = ab.y; float t = uWTime;',
    '  float h = 0.55 * sin(0.55 * (a - 2.4 * t) + 0.9 * sin(b * 0.23 + 0.3 * t));',
    '  h += 0.30 * sin(1.25 * (a - 2.9 * t) + b * 0.35);',
    '  h += 0.45 * (wn(vec2(a - 3.1 * t, b * 1.3) * 0.45) - 0.5) * 2.0;',
    '  h += 0.18 * (wn(vec2(a - 3.6 * t, b * 2.1) * 1.3) - 0.5) * 2.0;',
    '  return h; }',
    'vec2 wAB(vec3 c) { return vec2(dot(c.xz, uWFlow), dot(c.xz, vec2(-uWFlow.y, uWFlow.x))); }',
    'void modifySplatCenter(inout vec3 center) { center.y += wHgt(wAB(center)) * uWAmp; }',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  if (wh(originalCenter.xz * 3.7) > uWReveal) scale = vec3(0.0); }',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  vec2 ab = wAB(center); float t = uWTime;',
    '  float h = wHgt(ab);',
    '  vec3 base = color.rgb;',
    '  vec3 col = mix(base * 0.55, base * 1.2, smoothstep(-0.8, 0.9, h));',
    '  float st = wn(vec2(ab.x * 0.7 - t * 3.2, ab.y * 5.0)) * 0.6 + 0.4 * wn(vec2(ab.x * 1.6 - t * 3.8, ab.y * 11.0));',
    '  float foam = smoothstep(0.62, 0.86, st) * smoothstep(-0.1, 0.9, h);',
    '  col = mix(col, base * 1.6 + vec3(0.05), foam * 0.55);',
    '  col *= 0.9 + 0.2 * wn(vec2(ab.x * 2.5 - t * 4.0, ab.y * 2.5));',
    '  color.rgb = col * uWLight;',
    '}'
].join('\n');

var WATER_WGSL = [
    'uniform uWTime: f32;', 'uniform uWFlow: vec2f;', 'uniform uWAmp: f32;', 'uniform uWLight: vec3f;', 'uniform uWReveal: f32;',
    'fn wh(pIn: vec2f) -> f32 { var p = fract(pIn * vec2f(443.897, 441.423)); p = p + dot(p, p.yx + 19.19); return fract(p.x * p.y); }',
    'fn wn(p: vec2f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(wh(i), wh(i + vec2f(1.0, 0.0)), u.x), mix(wh(i + vec2f(0.0, 1.0)), wh(i + vec2f(1.0, 1.0)), u.x), u.y); }',
    'fn wHgt(ab: vec2f) -> f32 { let a = ab.x; let b = ab.y; let t = uniform.uWTime;',
    '  var h = 0.55 * sin(0.55 * (a - 2.4 * t) + 0.9 * sin(b * 0.23 + 0.3 * t));',
    '  h = h + 0.30 * sin(1.25 * (a - 2.9 * t) + b * 0.35);',
    '  h = h + 0.45 * (wn(vec2f(a - 3.1 * t, b * 1.3) * 0.45) - 0.5) * 2.0;',
    '  h = h + 0.18 * (wn(vec2f(a - 3.6 * t, b * 2.1) * 1.3) - 0.5) * 2.0;',
    '  return h; }',
    'fn wAB(c: vec3f) -> vec2f { let fl = uniform.uWFlow; return vec2f(dot(c.xz, fl), dot(c.xz, vec2f(-fl.y, fl.x))); }',
    'fn modifySplatCenter(center: ptr<function, vec3f>) { var c = *center; c.y = c.y + wHgt(wAB(c)) * uniform.uWAmp; *center = c; }',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  if (wh(originalCenter.xz * 3.7) > uniform.uWReveal) { *scale = vec3f(0.0); } }',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  var c = *color; let ab = wAB(center); let t = uniform.uWTime; let h = wHgt(ab);',
    '  let base = c.rgb;',
    '  var col = mix(base * 0.55, base * 1.2, smoothstep(-0.8, 0.9, h));',
    '  let st = wn(vec2f(ab.x * 0.7 - t * 3.2, ab.y * 5.0)) * 0.6 + 0.4 * wn(vec2f(ab.x * 1.6 - t * 3.8, ab.y * 11.0));',
    '  let foam = smoothstep(0.62, 0.86, st) * smoothstep(-0.1, 0.9, h);',
    '  col = mix(col, base * 1.6 + vec3f(0.05), foam * 0.55);',
    '  col = col * (0.9 + 0.2 * wn(vec2f(ab.x * 2.5 - t * 4.0, ab.y * 2.5)));',
    '  *color = vec4f(col * uniform.uWLight, c.a);',
    '}'
].join('\n');

// Builds a small .ply of flat muddy splats on the baked river surface, in Gash scan coordinates.

// River surface baked from the Gash scan: heights follow the scan's water, mask = 1 on water.
// 96 m patch, 2 m grid, scan coordinates (v11: twice as far out as v9, same width as v9).
var GASH_RIVER = {"x0":-44.34,"z0":-68.35,"step":2.0,"n":49,"h":[3.58,3.6,3.65,3.67,3.68,3.69,3.69,3.69,3.69,3.68,3.67,3.61,3.41,3.04,2.68,2.48,2.41,2.41,2.46,2.64,2.95,3.25,3.43,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.58,3.6,3.64,3.67,3.68,3.69,3.69,3.69,3.69,3.68,3.67,3.61,3.41,3.04,2.68,2.48,2.41,2.41,2.46,2.64,2.94,3.25,3.43,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.57,3.59,3.63,3.67,3.68,3.68,3.69,3.69,3.69,3.68,3.67,3.61,3.41,3.05,2.68,2.48,2.41,2.41,2.46,2.63,2.93,3.24,3.42,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.55,3.57,3.62,3.66,3.68,3.68,3.69,3.69,3.69,3.68,3.67,3.62,3.42,3.06,2.7,2.49,2.42,2.41,2.45,2.6,2.88,3.19,3.39,3.47,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.53,3.55,3.6,3.65,3.67,3.68,3.69,3.69,3.69,3.68,3.68,3.63,3.45,3.12,2.76,2.52,2.43,2.41,2.44,2.55,2.79,3.1,3.34,3.45,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.52,3.54,3.58,3.64,3.67,3.68,3.68,3.69,3.69,3.68,3.68,3.64,3.51,3.23,2.86,2.58,2.44,2.41,2.42,2.5,2.7,3.01,3.29,3.44,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.51,3.53,3.57,3.62,3.66,3.68,3.68,3.69,3.69,3.69,3.68,3.66,3.57,3.33,2.96,2.63,2.46,2.41,2.41,2.47,2.64,2.95,3.25,3.42,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.51,3.52,3.55,3.6,3.65,3.67,3.68,3.69,3.69,3.69,3.68,3.67,3.6,3.39,3.02,2.67,2.47,2.41,2.41,2.45,2.6,2.88,3.19,3.39,3.47,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.51,3.54,3.58,3.64,3.67,3.68,3.68,3.69,3.69,3.68,3.67,3.61,3.4,3.04,2.68,2.47,2.41,2.41,2.44,2.55,2.79,3.1,3.34,3.45,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.51,3.52,3.57,3.62,3.66,3.68,3.68,3.69,3.69,3.68,3.67,3.61,3.41,3.05,2.68,2.48,2.41,2.4,2.42,2.5,2.7,3.01,3.29,3.44,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.52,3.55,3.6,3.65,3.67,3.68,3.69,3.69,3.68,3.67,3.62,3.42,3.06,2.7,2.49,2.42,2.4,2.41,2.47,2.64,2.95,3.25,3.42,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.51,3.54,3.58,3.64,3.67,3.68,3.68,3.69,3.68,3.68,3.63,3.45,3.12,2.76,2.52,2.43,2.41,2.41,2.45,2.6,2.88,3.19,3.39,3.47,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.5,3.52,3.57,3.62,3.66,3.68,3.68,3.69,3.68,3.68,3.64,3.51,3.23,2.86,2.58,2.44,2.41,2.41,2.44,2.55,2.79,3.1,3.34,3.45,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.5,3.52,3.55,3.6,3.65,3.67,3.68,3.69,3.69,3.68,3.66,3.57,3.33,2.96,2.63,2.46,2.41,2.4,2.42,2.5,2.7,3.0,3.28,3.43,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.5,3.51,3.54,3.58,3.64,3.67,3.68,3.68,3.69,3.68,3.67,3.6,3.38,3.02,2.66,2.47,2.41,2.4,2.41,2.46,2.62,2.9,3.21,3.4,3.47,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.5,3.5,3.52,3.57,3.62,3.66,3.68,3.68,3.69,3.68,3.67,3.61,3.39,3.02,2.65,2.46,2.41,2.4,2.41,2.44,2.56,2.81,3.12,3.35,3.46,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.5,3.5,3.5,3.5,3.52,3.55,3.6,3.65,3.67,3.68,3.69,3.68,3.67,3.6,3.36,2.96,2.58,2.41,2.38,2.39,2.4,2.43,2.51,2.72,3.02,3.29,3.44,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.48,3.48,3.48,3.48,3.48,3.5,3.5,3.5,3.5,3.51,3.54,3.58,3.64,3.67,3.68,3.68,3.68,3.67,3.58,3.29,2.82,2.41,2.28,2.32,2.37,2.4,2.42,2.48,2.65,2.94,3.22,3.4,3.47,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.48,3.48,3.48,3.47,3.45,3.43,3.42,3.42,3.42,3.5,3.5,3.5,3.5,3.5,3.52,3.57,3.62,3.66,3.68,3.68,3.68,3.66,3.56,3.21,2.65,2.18,2.06,2.17,2.3,2.37,2.41,2.46,2.59,2.83,3.12,3.33,3.44,3.48,3.49,3.49,3.49,3.49,3.49,3.49,3.49,3.48,3.48,3.48,3.47,3.45,3.43,3.41,3.37,3.32,3.26,3.23,3.22,3.21,3.5,3.5,3.5,3.5,3.5,3.52,3.55,3.6,3.65,3.67,3.68,3.68,3.66,3.52,3.12,2.48,1.93,1.78,1.94,2.15,2.3,2.38,2.43,2.53,2.71,2.96,3.2,3.36,3.43,3.46,3.48,3.48,3.48,3.48,3.48,3.47,3.45,3.43,3.41,3.37,3.32,3.25,3.2,3.14,3.03,2.93,2.87,2.85,2.85,3.49,3.49,3.5,3.5,3.5,3.51,3.54,3.58,3.63,3.66,3.67,3.67,3.63,3.44,2.98,2.29,1.71,1.53,1.66,1.92,2.14,2.29,2.37,2.44,2.56,2.75,2.96,3.15,3.28,3.36,3.4,3.41,3.41,3.41,3.4,3.37,3.32,3.25,3.2,3.14,3.03,2.93,2.85,2.77,2.67,2.56,2.51,2.49,2.48,3.47,3.47,3.48,3.49,3.49,3.5,3.52,3.56,3.6,3.62,3.63,3.63,3.55,3.28,2.72,2.02,1.51,1.33,1.42,1.64,1.9,2.1,2.22,2.28,2.36,2.47,2.63,2.81,2.98,3.11,3.17,3.19,3.2,3.2,3.19,3.13,3.03,2.93,2.85,2.77,2.67,2.56,2.49,2.44,2.38,2.32,2.28,2.26,2.26,3.38,3.39,3.42,3.45,3.47,3.48,3.5,3.51,3.51,3.52,3.51,3.49,3.38,3.03,2.4,1.74,1.33,1.2,1.25,1.39,1.59,1.79,1.92,2.0,2.08,2.17,2.29,2.44,2.59,2.71,2.78,2.8,2.82,2.82,2.82,2.77,2.67,2.56,2.5,2.44,2.38,2.32,2.28,2.26,2.23,2.19,2.16,2.14,2.13,3.22,3.24,3.29,3.34,3.38,3.42,3.44,3.43,3.38,3.33,3.3,3.25,3.08,2.68,2.05,1.48,1.19,1.12,1.14,1.2,1.3,1.43,1.55,1.65,1.76,1.88,2.01,2.15,2.26,2.34,2.38,2.41,2.44,2.46,2.46,2.44,2.38,2.32,2.29,2.26,2.24,2.21,2.18,2.15,2.12,2.09,2.04,2.01,1.99,3.06,3.08,3.12,3.18,3.23,3.29,3.33,3.32,3.25,3.17,3.1,2.99,2.74,2.27,1.69,1.26,1.07,1.04,1.05,1.06,1.08,1.13,1.22,1.34,1.47,1.61,1.78,1.94,2.05,2.11,2.15,2.2,2.24,2.26,2.27,2.26,2.24,2.22,2.2,2.18,2.15,2.12,2.09,2.04,2.0,1.95,1.91,1.87,1.86,2.95,2.96,2.99,3.03,3.07,3.14,3.21,3.24,3.21,3.14,3.04,2.85,2.45,1.88,1.36,1.06,0.97,0.95,0.94,0.92,0.9,0.92,0.98,1.09,1.22,1.38,1.57,1.77,1.92,2.01,2.08,2.14,2.18,2.2,2.2,2.19,2.17,2.15,2.12,2.08,2.04,2.0,1.95,1.91,1.87,1.84,1.81,1.79,1.79,2.91,2.91,2.92,2.94,2.97,3.04,3.14,3.24,3.29,3.26,3.13,2.79,2.22,1.57,1.1,0.9,0.85,0.82,0.78,0.74,0.72,0.74,0.8,0.88,1.0,1.16,1.38,1.61,1.82,1.98,2.08,2.14,2.16,2.16,2.14,2.12,2.08,2.04,2.0,1.95,1.91,1.87,1.84,1.82,1.8,1.8,1.81,1.82,1.83,2.89,2.9,2.9,2.91,2.93,3.01,3.15,3.31,3.42,3.41,3.21,2.71,1.98,1.3,0.91,0.76,0.71,0.66,0.59,0.54,0.53,0.56,0.62,0.7,0.82,0.98,1.21,1.47,1.73,1.94,2.06,2.11,2.11,2.08,2.04,2.0,1.96,1.91,1.87,1.84,1.82,1.81,1.82,1.83,1.85,1.89,1.95,2.02,2.05,2.87,2.87,2.87,2.88,2.9,2.99,3.15,3.35,3.48,3.45,3.16,2.51,1.69,1.06,0.76,0.65,0.57,0.48,0.4,0.34,0.33,0.37,0.43,0.52,0.65,0.82,1.04,1.32,1.59,1.83,1.97,2.01,1.99,1.95,1.91,1.87,1.85,1.83,1.83,1.84,1.86,1.89,1.96,2.03,2.09,2.17,2.3,2.42,2.47,2.81,2.81,2.81,2.81,2.83,2.89,3.03,3.2,3.32,3.3,2.95,2.23,1.42,0.87,0.65,0.56,0.46,0.34,0.23,0.17,0.16,0.18,0.25,0.36,0.49,0.67,0.89,1.16,1.43,1.66,1.81,1.87,1.86,1.84,1.83,1.83,1.85,1.89,1.96,2.03,2.09,2.17,2.3,2.43,2.52,2.61,2.74,2.86,2.91,2.69,2.68,2.67,2.66,2.66,2.66,2.68,2.74,2.79,2.78,2.53,1.92,1.21,0.76,0.59,0.5,0.38,0.24,0.12,0.04,0.01,0.03,0.09,0.2,0.35,0.55,0.78,1.03,1.29,1.53,1.7,1.78,1.82,1.84,1.88,1.96,2.05,2.16,2.3,2.43,2.52,2.61,2.74,2.86,2.95,3.01,3.08,3.15,3.18,2.55,2.52,2.46,2.43,2.36,2.23,2.06,1.91,1.83,1.84,1.78,1.46,0.99,0.67,0.53,0.44,0.31,0.16,0.04,-0.05,-0.09,-0.09,-0.04,0.08,0.25,0.47,0.71,0.98,1.25,1.51,1.71,1.84,1.94,2.03,2.14,2.29,2.44,2.58,2.73,2.86,2.95,3.01,3.08,3.15,3.19,3.22,3.24,3.26,3.27,2.47,2.4,2.25,2.11,1.92,1.6,1.25,0.95,0.79,0.79,0.88,0.84,0.68,0.52,0.43,0.34,0.22,0.08,-0.03,-0.1,-0.15,-0.16,-0.11,0.01,0.21,0.46,0.74,1.03,1.34,1.63,1.89,2.1,2.27,2.43,2.57,2.72,2.87,2.98,3.08,3.15,3.19,3.22,3.24,3.26,3.28,3.28,3.29,3.29,3.29,2.5,2.4,2.16,1.84,1.44,0.95,0.52,0.23,0.07,0.03,0.1,0.21,0.27,0.29,0.27,0.21,0.11,-0.01,-0.1,-0.14,-0.17,-0.18,-0.13,0.0,0.23,0.52,0.84,1.18,1.55,1.9,2.22,2.49,2.71,2.86,2.97,3.07,3.15,3.2,3.24,3.26,3.28,3.28,3.29,3.29,3.29,3.29,3.29,3.29,3.29,2.6,2.51,2.23,1.79,1.18,0.56,0.1,-0.16,-0.32,-0.42,-0.45,-0.36,-0.18,-0.02,0.07,0.07,-0.01,-0.1,-0.15,-0.17,-0.17,-0.17,-0.12,0.02,0.26,0.55,0.88,1.3,1.76,2.18,2.55,2.84,3.04,3.15,3.2,3.24,3.26,3.28,3.28,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,2.69,2.63,2.41,1.95,1.25,0.5,-0.04,-0.35,-0.54,-0.71,-0.82,-0.79,-0.61,-0.36,-0.17,-0.1,-0.13,-0.18,-0.2,-0.18,-0.17,-0.16,-0.11,0.01,0.2,0.41,0.71,1.21,1.8,2.31,2.72,3.02,3.19,3.25,3.28,3.28,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,2.74,2.71,2.57,2.19,1.5,0.67,0.0,-0.4,-0.66,-0.87,-1.02,-1.04,-0.91,-0.68,-0.45,-0.3,-0.25,-0.24,-0.22,-0.19,-0.16,-0.15,-0.12,-0.05,0.04,0.13,0.34,0.84,1.51,2.13,2.65,3.02,3.2,3.26,3.27,3.28,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,3.29,2.81,2.79,2.7,2.38,1.75,0.94,0.23,-0.27,-0.61,-0.87,-1.05,-1.11,-1.05,-0.89,-0.68,-0.51,-0.38,-0.3,-0.24,-0.2,-0.17,-0.18,-0.2,-0.21,-0.21,-0.21,-0.09,0.29,0.88,1.58,2.28,2.8,3.05,3.13,3.17,3.21,3.24,3.26,3.27,3.27,3.27,3.27,3.27,3.28,3.28,3.29,3.29,3.29,3.29,2.89,2.88,2.81,2.55,2.03,1.35,0.7,0.16,-0.28,-0.63,-0.87,-1.0,-1.02,-0.95,-0.82,-0.68,-0.53,-0.4,-0.31,-0.25,-0.25,-0.31,-0.4,-0.48,-0.54,-0.58,-0.53,-0.3,0.15,0.84,1.64,2.27,2.59,2.72,2.82,2.95,3.06,3.13,3.15,3.15,3.15,3.15,3.16,3.18,3.21,3.24,3.26,3.27,3.27,2.94,2.94,2.89,2.73,2.39,1.92,1.39,0.86,0.35,-0.12,-0.49,-0.76,-0.9,-0.93,-0.89,-0.81,-0.7,-0.58,-0.47,-0.4,-0.43,-0.56,-0.71,-0.83,-0.91,-0.94,-0.91,-0.76,-0.39,0.22,0.95,1.52,1.83,1.99,2.16,2.39,2.6,2.71,2.74,2.75,2.75,2.75,2.77,2.84,2.95,3.06,3.13,3.15,3.15,2.96,2.96,2.95,2.89,2.72,2.44,2.04,1.58,1.07,0.53,-0.0,-0.45,-0.75,-0.89,-0.93,-0.93,-0.89,-0.82,-0.74,-0.69,-0.73,-0.88,-1.04,-1.14,-1.19,-1.2,-1.16,-0.98,-0.59,-0.04,0.5,0.89,1.12,1.27,1.45,1.68,1.88,2.0,2.03,2.04,2.04,2.04,2.08,2.19,2.39,2.6,2.71,2.74,2.75,2.98,2.98,2.99,2.98,2.89,2.69,2.39,2.03,1.61,1.08,0.45,-0.17,-0.61,-0.86,-0.99,-1.05,-1.08,-1.07,-1.04,-1.01,-1.05,-1.15,-1.25,-1.31,-1.32,-1.31,-1.24,-1.01,-0.57,-0.05,0.36,0.62,0.77,0.88,0.99,1.12,1.24,1.3,1.32,1.33,1.33,1.33,1.37,1.48,1.68,1.88,2.0,2.03,2.04,2.99,3.0,3.01,3.0,2.9,2.7,2.44,2.18,1.89,1.44,0.79,0.07,-0.51,-0.87,-1.06,-1.17,-1.22,-1.24,-1.25,-1.24,-1.26,-1.3,-1.34,-1.35,-1.34,-1.32,-1.23,-0.98,-0.52,-0.0,0.39,0.61,0.72,0.78,0.82,0.87,0.9,0.92,0.93,0.93,0.93,0.93,0.95,1.02,1.13,1.24,1.3,1.32,1.33,3.01,3.01,3.02,2.97,2.84,2.61,2.37,2.17,1.96,1.6,1.0,0.26,-0.4,-0.85,-1.11,-1.23,-1.29,-1.32,-1.34,-1.34,-1.34,-1.35,-1.34,-1.33,-1.3,-1.26,-1.15,-0.92,-0.5,0.01,0.42,0.65,0.74,0.78,0.79,0.8,0.8,0.81,0.81,0.81,0.81,0.81,0.81,0.83,0.87,0.9,0.92,0.93,0.93,3.03,3.03,3.01,2.93,2.75,2.51,2.29,2.12,1.93,1.64,1.14,0.48,-0.2,-0.72,-1.05,-1.23,-1.31,-1.35,-1.36,-1.36,-1.35,-1.34,-1.31,-1.27,-1.21,-1.13,-1.03,-0.84,-0.5,-0.02,0.42,0.67,0.76,0.78,0.78,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.8,0.8,0.81,0.81,0.81,3.04,3.04,3.0,2.89,2.7,2.47,2.29,2.14,1.98,1.76,1.4,0.86,0.22,-0.37,-0.83,-1.13,-1.28,-1.34,-1.36,-1.36,-1.35,-1.32,-1.25,-1.16,-1.07,-0.98,-0.9,-0.77,-0.52,-0.09,0.35,0.64,0.75,0.78,0.78,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,3.04,3.03,2.98,2.86,2.7,2.54,2.41,2.31,2.21,2.08,1.83,1.39,0.79,0.14,-0.46,-0.93,-1.2,-1.32,-1.35,-1.35,-1.34,-1.28,-1.17,-1.04,-0.93,-0.86,-0.82,-0.75,-0.57,-0.22,0.23,0.57,0.73,0.78,0.78,0.78,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,3.04,3.01,2.95,2.84,2.73,2.64,2.57,2.53,2.48,2.41,2.23,1.85,1.3,0.64,-0.08,-0.72,-1.12,-1.29,-1.34,-1.35,-1.33,-1.25,-1.11,-0.95,-0.85,-0.81,-0.78,-0.75,-0.63,-0.34,0.1,0.5,0.71,0.77,0.78,0.78,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,3.03,3.01,2.93,2.83,2.74,2.68,2.64,2.62,2.6,2.54,2.37,2.02,1.5,0.84,0.08,-0.62,-1.08,-1.28,-1.34,-1.35,-1.32,-1.24,-1.09,-0.92,-0.83,-0.79,-0.78,-0.76,-0.66,-0.39,0.05,0.48,0.7,0.77,0.78,0.78,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79,0.79],"m":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.03,0.09,0.09,0.03,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.04,0.19,0.4,0.4,0.19,0.04,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.04,0.2,0.54,0.82,0.82,0.54,0.2,0.04,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.04,0.2,0.54,0.88,1.0,1.0,0.88,0.54,0.2,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.04,0.2,0.54,0.88,1.0,1.0,1.0,1.0,0.88,0.54,0.2,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.03,0.19,0.53,0.88,1.0,1.0,1.0,1.0,1.0,1.0,0.87,0.48,0.12,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.09,0.38,0.8,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.67,0.19,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.03,0.17,0.43,0.73,0.88,0.95,1.0,1.0,0.98,0.98,1.0,1.0,0.67,0.19,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.11,0.35,0.58,0.75,0.88,0.95,1.0,1.0,0.92,0.82,0.85,0.81,0.47,0.12,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.2,0.6,0.88,0.95,1.0,1.0,1.0,1.0,0.93,0.7,0.52,0.41,0.18,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.04,0.13,0.37,0.78,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.76,0.36,0.13,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.03,0.18,0.48,0.75,0.92,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.9,0.51,0.13,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.09,0.41,0.82,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.68,0.2,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.12,0.51,0.9,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.75,0.3,0.05,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.14,0.58,0.95,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.9,0.56,0.2,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.19,0.68,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.85,0.46,0.11,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.98,0.65,0.18,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.69,0.21,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.7,0.22,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.7,0.22,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.7,0.22,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.22,0.7,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.7,0.22,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.02,0.19,0.65,0.97,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.97,0.65,0.19,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.11,0.4,0.65,0.7,0.7,0.7,0.7,0.71,0.75,0.9,0.99,0.9,0.75,0.7,0.65,0.4,0.11,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.03,0.11,0.19,0.22,0.22,0.22,0.22,0.23,0.3,0.5,0.64,0.5,0.3,0.22,0.19,0.11,0.03,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.02,0.02,0.02,0.02,0.02,0.02,0.05,0.12,0.16,0.12,0.05,0.02,0.02,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.01,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]};

// ================= voices =================
GashSwap.prototype._makeVoice = function (asset) {
    if (!asset) return null;
    var au = new Audio();
    au.crossOrigin = 'anonymous';
    au.preload = 'auto';
    au.src = asset.getFileUrl();
    au.volume = this.volume;
    au.addEventListener('error', function () { console.error('gashSwap: voice failed to load: ' + asset.name); });
    return au;
};

GashSwap.prototype.initialize = function () {
    var self = this;
    this._time = 0;
    this._started = false;      // Lagan voice started (cube)
    this._cued = false;         // Gash cue reached
    this._gashMode = false;
    this._gashVoiceOn = false;
    this._laganOpen = false;
    this._dbg = { err: '' };
    this._croc = null;

    this._au1 = this._makeVoice(this.laganVoice);
    this._au2 = this._makeVoice(this.gashVoice);
    if (this._au1) this._au1.addEventListener('ended', function () { self._cue(); });
    if (this._au2) this._au2.addEventListener('ended', function () { self._startEnd(); });

    var unlock = function () {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('click', unlock, true);
        [self._au1, self._au2].forEach(function (au) {
            if (!au || self._started) return;
            au.muted = true;
            var p = au.play();
            var stop = function () { if (!self._started) { au.pause(); au.currentTime = 0; } au.muted = false; };
            if (p && p.then) p.then(stop, function () { au.muted = false; }); else stop();
        });
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('click', unlock, true);

    var freePreview = function () {
        if (!self.freePreviewInXR) return;
        var sun = self.entity.script && self.entity.script.laganSunset;
        if (sun && sun._preview) { sun._preview.destroy(); sun._preview = null; }
        var pa = self.app.assets.find('laganSunsetPreview');
        if (pa) { pa.unload(); self.app.assets.remove(pa); }
    };
    if (this.app.xr) this.app.xr.on('start', freePreview);

    this.on('destroy', function () {
        if (self.app.xr) self.app.xr.off('start', freePreview);
        [self._au1, self._au2].forEach(function (au) { if (au) { au.pause(); au.src = ''; } });
    });
};

GashSwap.prototype._laganLength = function () {
    var d = this._au1 && this._au1.duration;
    return (d && isFinite(d)) ? d : 94.1;
};
GashSwap.prototype._gashLength = function () {
    var d = this._au2 && this._au2.duration;
    return (d && isFinite(d)) ? d : 77.3;
};

GashSwap.prototype.postInitialize = function () {
    var self = this;
    var portal = this.entity.script && this.entity.script.xrPortal;
    if (!portal) { console.error('gashSwap: no xrPortal on this entity'); return; }
    this._portal = portal;
    portal.dissolveDelay = 1e5;                     // xrPortal's own crossing dissolve is never used

    var origPress = portal._onActivationButtonPressed;
    portal._onActivationButtonPressed = function () {
        if (!this._primaryTriggered) self._startTrack();
        return origPress.apply(this, arguments);
    };
    portal._triggerSwap = function () { };          // its "other side of the door" swap is never used
};

GashSwap.prototype._startTrack = function () {
    if (this._started) return;
    this._started = true;
    this._t0 = this._time;
    var au = this._au1;
    if (au) {
        au.muted = false; au.currentTime = 0;
        var p = au.play();
        if (p && p.catch) p.catch(function (e) { console.error('gashSwap: Lagan voice could not play:', e); });
    }
};

// door handle -> voice starts; the scan itself is called in at laganRevealAt
GashSwap.prototype._updateDoorStart = function () {
    var sun = this.entity.script.laganSunset, p = this._portal;
    if (!sun) return;
    var target = sun._doorTarget || 0;
    if (this.startOnDoor && !this._started && target > 0.5 && (this._prevDoor || 0) <= 0.5) {
        this._startTrack();
        this._viaDoor = true;
    }
    this._prevDoor = target;
    if (this._started && !p._primaryTriggered && !this._cued && this._time - this._t0 >= (this._viaDoor ? this.laganRevealAt : 0)) {
        p._onActivationButtonPressed();               // same as the green cube: loads the Lagan scan
    }
};

GashSwap.prototype._startGashVoice = function () {
    if (this._gashVoiceOn) return;
    this._gashVoiceOn = true;
    this._gashVoiceT0 = this._time;
    var au = this._au2;
    if (au) {
        au.muted = false; au.currentTime = 0;
        var p = au.play();
        if (p && p.catch) p.catch(function (e) { console.error('gashSwap: Gash voice could not play:', e); });
    }
};

GashSwap.prototype._gashVoiceTime = function () {
    if (!this._gashVoiceOn) return -1;
    var au = this._au2;
    if (au && !au.paused && au.currentTime > 0) return au.currentTime;
    return this._time - this._gashVoiceT0;
};

// ================= the cue: "And I will show you" =================
GashSwap.prototype._cue = function () {
    if (this._cued) return;
    this._cued = true;
    this._skyStep = 0;
    // v16: no sky change here; it happens in the dark, at the swap
    if (this._au1) this._au1.pause();
    this._startGashVoice();
    this._beginGash();
};

GashSwap.prototype._skipToGash = function () {
    var p = this._portal;
    if (this._cued) return;
    if (!p._primaryTriggered) p._onActivationButtonPressed();
    this._cue();
};

GashSwap.prototype._burnParams = function (g, burn, freq, lift) {
    g.setParameter('uBurn', burn);
    g.setParameter('uBTime', this._time);
    g.setParameter('uBFreq', freq);
    g.setParameter('uBLift', lift);
    g.setParameter('uBEdge', [this.burnColor.r, this.burnColor.g, this.burnColor.b]);
};

GashSwap.prototype._beginGash = function () {
    var self = this, p = this._portal, sun = this.entity.script.laganSunset;
    this._gashMode = true;
    this._duskT = this._time;                         // v15: start dimming now; Lagan's water/birds go once it is dark
    this._laganEnt = p._skateEntity;
    // v11: Lagan keeps its full detail while Gash loads, so the ground round the balcony never goes
    // Gash start spot (turned, lowered). Applied only while placing Gash, then put back so the
    // balcony/room (which laganSunset positions from the current scan + start spot) never moves;
    // switched over for good at the handover, when Gash becomes the scan (v12).
    this._spotLagan = sun && sun.startSpot ? { fx: sun.startFaceX, fz: sun.startFaceZ, h: sun.startSpotHeight } : null;
    if (this._spotLagan) {
        var th = this.gashFaceAngle * pc.math.DEG_TO_RAD, fx = sun.startFaceX, fz = sun.startFaceZ;
        this._spotGash = { fx: fx * Math.cos(th) + fz * Math.sin(th), fz: -fx * Math.sin(th) + fz * Math.cos(th), h: sun.startSpotHeight + this.gashDrop };
    }
    var asset = new pc.Asset('gashSplat', 'gsplat', { url: this.gashUrl });
    this.app.assets.add(asset);
    var e = new pc.Entity('GashSplat');
    this.app.root.addChild(e);
    this._gashEnt = e; this._gashAsset = asset;
    // place with xrPortal's (and laganSunset's start-spot) placement, then hand the slot back to Lagan
    if (p._portalPlaced && p._lastPortalPos) {
        var keep = p._skateEntity, keepT = [p.skateTiltX, p.skateTiltZ, p.skateVerticalOffset, p.skateScale];
        p.skateTiltX = p.riverTiltX; p.skateTiltZ = p.riverTiltZ; p.skateVerticalOffset = p.riverVerticalOffset; p.skateScale = 1;
        this._setSpot(this._spotGash);
        p._skateEntity = e;
        try { p._placeSkateparkSplat(p._lastPortalPos, p._lastPortalYaw); } catch (err) { this._dbg.err = 'place: ' + err; }
        p._skateEntity = keep;
        this._setSpot(this._spotLagan);
        p.skateTiltX = keepT[0]; p.skateTiltZ = keepT[1]; p.skateVerticalOffset = keepT[2]; p.skateScale = keepT[3];
    }
    asset.on('load', function () {
        e.addComponent('gsplat', { asset: asset, layers: [p.insideLayer.id] });
        e.gsplat.enabled = false;                     // v15: hidden until the dusk is complete (same layer material as Lagan, so its stencil is already right)
        self._gashReadyT = self._time;
        self._swapT = self._time;
    });
    asset.on('error', function (err) { self._dbg.err = 'Gash load: ' + String(err).slice(0, 40); });
    this.app.assets.load(asset);
};

// Gash 'away from the balcony' direction in Gash scan coordinates
GashSwap.prototype._gashFace = function () {
    if (this._spotGash) return [this._spotGash.fx, this._spotGash.fz];
    var sun = this.entity.script.laganSunset;
    return sun ? [sun.startFaceX, sun.startFaceZ] : [0, -1];
};

GashSwap.prototype._updateSky = function () {
    // v16: from the swap, glide the sky evenly to the sunset sky (state 2) so it lands as she says "sunset"
    // (skySunriseAt), then let laganSunset run its own cycle. The second sunset cue (skySunsetAt) is ignored.
    var sun = this.entity.script.laganSunset, t = this._gashVoiceTime();
    if (!sun || !this._faded || this._skyFrom === undefined || this._skyDone || t < 0 || typeof LS_KEYS === 'undefined') return;
    var T = this.skySunriseAt, to = LS_KEYS[2].t;
    if (T <= this._skyFromT + 1) { this._skyDone = true; return; }
    var u = pc.math.clamp((t - this._skyFromT) / (T - this._skyFromT), 0, 1);
    sun._target = null; sun._paused = false; sun._dir = -1;
    sun.progress = this._skyFrom + (to - this._skyFrom) * u;
    if (u >= 1) this._skyDone = true;
};

GashSwap.prototype._dayLight = function () {
    this._sunLook();
    return pc.math.clamp((_rLight[0] + _rLight[1] + _rLight[2]) / 3 / 1.15, 0.3, 1);
};

GashSwap.prototype._setSpot = function (sp) {
    var sun = this.entity.script.laganSunset;
    if (!sun || !sp) return;
    sun.startFaceX = sp.fx; sun.startFaceZ = sp.fz; sun.startSpotHeight = sp.h;
};

GashSwap.prototype._updateCrossfade = function () {
    if (this._gashReadyT === undefined || this._faded) return;
    // v15: wait until the dusk veil is fully down, then swap the scans behind it in one frame
    var a = pc.math.clamp((this._time - this._duskT) / Math.max(this.duskTime, 0.3), 0, 1);
    this._dbg.fade = a;
    if (a < 1) return;
    this._clearLagan();
    // Lagan out for good; Gash takes its place in the portal
    var p = this._portal, mats = (p._skateMaterials || []).slice();
    p._skateEntity = this._laganEnt;
    try { p._unloadSkateparkSplat(); } catch (err) { this._dbg.err = 'unload: ' + err; }
    p._skateEntity = this._gashEnt;
    p._skateAsset = this._gashAsset;
    this._setSpot(this._spotGash);                    // same frame as the scan handover: room stays put
    p.skateTiltX = p.riverTiltX; p.skateTiltZ = p.riverTiltZ; p.skateVerticalOffset = p.riverVerticalOffset; p.skateScale = 1;
    p.splatUrl = this.gashUrl;
    p._splatLoadRequested = true;
    p._splatLoaded = true;
    p._skateMaterials = mats;                         // the layer's shared splat material
    if (this._gashEnt.gsplat) this._gashEnt.gsplat.enabled = true;
    var sunS = this.entity.script.laganSunset;               // v16: Gash's opening sky, set while it is dark
    if (sunS && typeof LS_KEYS !== 'undefined' && this.skyAtCue >= 0) {
        var ki = pc.math.clamp(this.skyAtCue, 0, LS_KEYS.length - 1);
        sunS.progress = LS_KEYS[ki].t; sunS._target = null; sunS._dir = -1; sunS._paused = false;
        this._skyFrom = LS_KEYS[ki].t; this._skyFromT = this._gashVoiceTime();
    }
    this._faded = true;
    this._fadeUpT = this._time;                       // veil lifts from here
};

// ================= the end: everything evaporates =================
GashSwap.prototype._startEnd = function () {
    if (this._endT !== undefined || !this._gashEnt) return;
    this._endT = this._time;
    if (this._gashEnt.gsplat) this._gashEnt.gsplat.setWorkBufferModifier({ glsl: END_GLSL, wgsl: END_WGSL });
    this._removeCroc();
};

GashSwap.prototype._updateEnd = function () {
    if (this._endT === undefined || this._ended) return;
    var e = pc.math.clamp((this._time - this._endT) / Math.max(this.endEvaporate, 0.5), 0, 1);
    if (this._gashEnt.gsplat) this._burnParams(this._gashEnt.gsplat, e, 0.9, 1.6);
    if (e >= 1) {
        this._gashEnt.enabled = false;                // balcony and sky go with it
        if (this._water) this._water.entity.enabled = false;
        this._ended = true;
    }
};

// after the end: the balcony door (and anything left of the balcony) stays gone
GashSwap.prototype._hideAfterEnd = function () {
    if (!this._ended) return;
    var sun = this.entity.script.laganSunset, p = this._portal;
    var list = this._endHide;
    if (!list) {
        list = [];
        ['LaganBalconyDoor', 'LaganBalcony', 'LaganBalconyRoomModel', 'LaganSkyDome', 'LaganSunDisc'].forEach(function (n) {
            var e = this.app.root.findByName(n); if (e) list.push(e);
        }, this);
        if (sun && sun._door) list.push(sun._door);
        if (p.doorFrame) list.push(p.doorFrame);
        this._endHide = list;
    }
    for (var i = 0; i < list.length; i++) if (list[i].enabled) list[i].enabled = false;
};

GashSwap.prototype._clearLagan = function () {
    var sc = this.entity.script;
    if (this.hideBirds && sc.laganBirds) sc.destroy('laganBirds');
    var sun = sc.laganSunset;
    if (this.hideWater && sun) {
        sun.waterPlane = false;
        sun.reflections = false;
        var names = ['LaganWaterRipples', 'LaganReflection', 'LaganWaterOccluder'];
        this._waterEnts = [];
        for (var i = 0; i < names.length; i++) {
            var e = this.app.root.findByName(names[i]);
            if (e) this._waterEnts.push(e);
        }
    }
};

// ================= Lagan: light until you step onto the balcony =================
GashSwap.prototype._updateLaganDetail = function () {
    var p = this._portal;
    if (this._laganOpen || this._cued || !p || !p._skateEntity || !p._skateEntity.gsplat) return;
    var g = p._skateEntity.gsplat;
    if (p._insideSkatepark) {
        if (this._crossT === undefined) this._crossT = this._time;
        if (this._time - this._crossT >= this.laganOpenDelay) {
            g.lodRangeMin = 0; g.lodRangeMax = 5;
            this._laganOpen = true;
            return;
        }
    }
    if (g.lodRangeMin !== 5) g.lodRangeMin = 5;
    if (g.lodRangeMax !== 5) g.lodRangeMax = 5;
};

// ================= sunset light colour =================
var _rLight = [1, 1, 1];
GashSwap.prototype._sunLook = function () {
    var sun = this.entity.script.laganSunset;
    var K = (typeof LS_KEYS !== 'undefined') ? LS_KEYS : null;
    if (!sun || !K || !K.length || !K[0].horizon) return;
    var pr = pc.math.clamp(sun.progress || 0, 0, 1), a = K[0], b = K[K.length - 1];
    for (var i = 0; i < K.length - 1; i++) if (pr >= K[i].t && pr <= K[i + 1].t) { a = K[i]; b = K[i + 1]; break; }
    var f = (b.t > a.t) ? (pr - a.t) / (b.t - a.t) : 0;
    for (var c = 0; c < 3; c++) _rLight[c] = 0.25 + 0.95 * (a.horizon[c] + (b.horizon[c] - a.horizon[c]) * f);
};

// ================= river made of splats =================
GashSwap.prototype._waterPly = function () {
    var F = GASH_RIVER, n = F.n, sp = Math.max(0.05, this.riverSpacing);
    var sun = this.entity.script.laganSunset;
    var sx = sun ? sun.startSpotX : 2.88, sz = sun ? sun.startSpotZ : -0.39;
    var size = (n - 1) * F.step, cnt = Math.floor(size / sp), far = Math.max(1, this.riverFarThin);
    var base = [this.riverColor.r, this.riverColor.g, this.riverColor.b];
    function at(arr, gi, gj) {
        var i0 = Math.min(n - 2, Math.floor(gi)), j0 = Math.min(n - 2, Math.floor(gj)), fx = gi - i0, fz = gj - j0;
        var a = arr[j0 * n + i0], b = arr[j0 * n + i0 + 1], c = arr[(j0 + 1) * n + i0], d = arr[(j0 + 1) * n + i0 + 1];
        return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
    }
    var seed = 12345;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var pts = [];
    for (var j = 0; j < cnt; j++) {
        for (var i = 0; i < cnt; i++) {
            var gx = (i + rnd()) * sp, gz = (j + rnd()) * sp;
            var x = F.x0 + gx, z = F.z0 + gz;
            var dist = Math.sqrt((x - sx) * (x - sx) + (z - sz) * (z - sz));
            var grow = dist > far ? dist / far : 1;           // further away: fewer, bigger splats
            if (grow > 1 && rnd() > 1 / (grow * grow)) continue;
            var gi = gx / F.step, gj = gz / F.step;
            var m = at(F.m, gi, gj);
            if (m < 0.3 || (m < 0.7 && rnd() > (m - 0.3) / 0.4)) continue;
            pts.push(x, at(F.h, gi, gj) + this.riverLift, z, grow);
        }
    }
    var N = pts.length / 4, props = ['x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity', 'scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3'];
    var header = 'ply\nformat binary_little_endian 1.0\nelement vertex ' + N + '\n' + props.map(function (q) { return 'property float ' + q; }).join('\n') + '\nend_header\n';
    var hb = new TextEncoder().encode(header);
    var f = new Float32Array(N * props.length);
    var SH = 0.28209479, lsY = Math.log(0.015), op = Math.log(0.96 / 0.04);
    for (var k = 0; k < N; k++) {
        var o = k * props.length, v = 0.9 + 0.2 * rnd(), ls = Math.log(sp * 0.9 * pts[k * 4 + 3]);
        f[o] = pts[k * 4]; f[o + 1] = pts[k * 4 + 1]; f[o + 2] = pts[k * 4 + 2];
        f[o + 3] = (base[0] * v - 0.5) / SH; f[o + 4] = (base[1] * v - 0.5) / SH; f[o + 5] = (base[2] * v - 0.5) / SH;
        f[o + 6] = op;
        f[o + 7] = ls; f[o + 8] = lsY; f[o + 9] = ls;
        f[o + 10] = 1; f[o + 11] = 0; f[o + 12] = 0; f[o + 13] = 0;
    }
    var buf = new Uint8Array(hb.length + f.byteLength);
    buf.set(hb, 0); buf.set(new Uint8Array(f.buffer), hb.length);
    this._dbg.water = N + ' splats';
    return buf.buffer;
};

GashSwap.prototype._buildWater = function () {
    if (this._water || !this.riverEnabled || !this._gashEnt) return;
    var p = this._portal, self = this;
    var url = URL.createObjectURL(new Blob([this._waterPly()], { type: 'application/octet-stream' }));
    var asset = new pc.Asset('gashRiverSplats', 'gsplat', { url: url + '#gash-river.ply', filename: 'gash-river.ply' });
    this.app.assets.add(asset);
    var e = new pc.Entity('GashRiverSplats');
    this._gashEnt.addChild(e);
    this._water = { entity: e, asset: asset, ready: false, t0: this._time };
    asset.on('load', function () {
        e.addComponent('gsplat', { asset: asset, layers: [p.insideLayer.id] });
        e.gsplat.setWorkBufferModifier({ glsl: WATER_GLSL, wgsl: WATER_WGSL });
        self._water.ready = true;
        URL.revokeObjectURL(url);
    });
    asset.on('error', function (err) { self._dbg.err = 'river splats: ' + String(err).slice(0, 40); });
    this.app.assets.load(asset);
};

GashSwap.prototype._updateWater = function () {
    var w = this._water;
    if (!w || !w.ready) { this._dbg.river = w ? 'splats loading' : 'not built'; return; }
    var g = w.entity.gsplat, sun = this.entity.script.laganSunset;
    var fx = 0, fz = 1;
    var gf = this._gashFace(); fx = -gf[0]; fz = -gf[1];
    var l = Math.sqrt(fx * fx + fz * fz) || 1; fx /= l; fz /= l;
    var an = this.riverFlowAngle * pc.math.DEG_TO_RAD, c = Math.cos(an), s = Math.sin(an);
    var reveal = this._fadeUpT !== undefined ? pc.math.clamp((this._time - this._fadeUpT) / Math.max(this.crossfade, 0.5), 0, 1) : 0;
    if (this._endT !== undefined) reveal = Math.min(reveal, 1 - pc.math.clamp((this._time - this._endT) / Math.max(this.endEvaporate, 0.5), 0, 1));
    g.setParameter('uWTime', (this._time - w.t0) * this.riverSpeed);
    g.setParameter('uWFlow', [fx * c + fz * s, -fx * s + fz * c]);
    g.setParameter('uWAmp', this.riverWaves);
    g.setParameter('uWLight', [1, 1, 1]);
    g.setParameter('uWReveal', reveal);
    this._dbg.river = 'splats drawn';
    this._dbg.reveal = reveal;
};

// river surface height (scan coordinates) at x, z
GashSwap.prototype._riverH = function (x, z) {
    var F = GASH_RIVER, n = F.n;
    var gi = pc.math.clamp((x - F.x0) / F.step, 0, n - 1.001), gj = pc.math.clamp((z - F.z0) / F.step, 0, n - 1.001);
    var i0 = Math.min(n - 2, Math.floor(gi)), j0 = Math.min(n - 2, Math.floor(gj)), fx = gi - i0, fz = gj - j0;
    var h = F.h;
    return (h[j0 * n + i0] * (1 - fx) + h[j0 * n + i0 + 1] * fx) * (1 - fz) + (h[(j0 + 1) * n + i0] * (1 - fx) + h[(j0 + 1) * n + i0 + 1] * fx) * fz + this.riverLift;
};

// ================= skip button =================
GashSwap.prototype._updateSkip = function () {
    var p = this._portal;
    if (!this.skipButton || !p || !p.activationButton) return;
    if (!this._skipBtn) {
        var mat = new pc.StandardMaterial();
        mat.useLighting = false; mat.diffuse = new pc.Color(0, 0, 0); mat.emissive = new pc.Color(1.0, 0.55, 0.1); mat.update();
        var layers = p.interactionLayer ? [p.interactionLayer.id] : [pc.LAYERID_WORLD];
        var e = new pc.Entity('SkipToGashButton');
        e.addComponent('render', { type: 'cylinder', material: mat, castShadows: false, receiveShadows: false, layers: layers });
        var cv = document.createElement('canvas'); cv.width = cv.height = 64;
        var c = cv.getContext('2d'); c.fillStyle = '#2a1600';
        c.beginPath(); c.moveTo(14, 14); c.lineTo(32, 32); c.lineTo(14, 50); c.fill();
        c.beginPath(); c.moveTo(32, 14); c.lineTo(50, 32); c.lineTo(32, 50); c.fill();
        var tex = new pc.Texture(this.app.graphicsDevice, { width: 64, height: 64 }); tex.setSource(cv);
        var lm = new pc.StandardMaterial();
        lm.useLighting = false; lm.diffuse = new pc.Color(0, 0, 0); lm.emissive = new pc.Color(1, 1, 1);
        lm.emissiveMap = tex; lm.opacityMap = tex; lm.opacityMapChannel = 'a'; lm.blendType = pc.BLEND_NORMAL; lm.depthWrite = false; lm.update();
        var icon = new pc.Entity('SkipIcon');
        icon.addComponent('render', { type: 'plane', material: lm, castShadows: false, receiveShadows: false, layers: layers });
        icon.setLocalPosition(0, 0.51, 0);
        e.addChild(icon);
        this.app.root.addChild(e);
        this._skipBtn = e; this._skipCool = 0;
    }
    var btn = this._skipBtn;
    if (this._cued) { btn.enabled = false; return; }
    var cube = p.activationButton, cp = cube.getPosition(), eye = this.entity.getPosition();
    var right = new pc.Vec3().sub2(cp, eye); right.y = 0;
    if (right.lengthSq() < 1e-6) right.set(0, 0, -1);
    right.normalize(); right.cross(right, pc.Vec3.UP).normalize();
    btn.enabled = cube.enabled !== false;
    btn.setPosition(cp.x + right.x * 0.22, cp.y, cp.z + right.z * 0.22);
    btn.lookAt(eye); btn.rotateLocal(-90, 0, 0);
    btn.setLocalScale(0.07, 0.02, 0.07);
    this._skipCool = Math.max(0, (this._skipCool || 0) - 1 / 60);
    var sun = this.entity.script.laganSunset;
    var tips = (sun && sun._fingertips) ? sun._fingertips() : [];
    if (this._skipCool <= 0) {
        for (var i = 0; i < tips.length; i++) {
            if (tips[i].distance(btn.getPosition()) < 0.06) { this._skipCool = 1; this._skipToGash(); break; }
        }
    }
};

// ================= crocodiles =================
GashSwap.prototype._crocLayer = function () {
    if (this._cLayer) return this._cLayer;
    var layers = this.app.scene.layers, sun = this.entity.script.laganSunset;
    this._cLayer = new pc.Layer({ name: 'GashCroc' });
    var top = sun && sun.waterTopLayer;
    var idx = top ? layers.getTransparentIndex(top) : -1;
    if (idx >= 0) layers.insertTransparent(this._cLayer, idx); else layers.pushTransparent(this._cLayer);
    var cams = this.app.root.findComponents('camera');
    for (var c = 0; c < cams.length; c++) {
        var ids = cams[c].layers.slice();
        if (ids.indexOf(this._cLayer.id) === -1) { ids.push(this._cLayer.id); cams[c].layers = ids; }
    }
    return this._cLayer;
};

// two crocodiles: [sideways offset m, further out m, size, delay s, phase]
var CROCS = [[0, 0, 1.0, 0, 0], [-2.2, 2.5, 0.9, 1.4, 2.1], [1.0, -4.0, 0.85, 2.4, 3.3]];   // v18: a third, ~5 m from the balcony

// v12: a crocodile lying still in the water, built from splats: only what shows above the surface
// in real life - closed snout with the nostril bump at the tip, the two eye bumps, the flat top of
// the skull and the rows of back scutes. y = 0 is the waterline, snout points to +z.
GashSwap.prototype._crocPly = function () {
    var seed = 4242;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var pts = [];                                       // x, y, z, r, g, b, size
    var skin = [0.30, 0.31, 0.22];
    function add(x, y, z, sz, c) { pts.push(x, y, z, c[0] * (0.85 + 0.3 * rnd()), c[1] * (0.85 + 0.3 * rnd()), c[2] * (0.85 + 0.3 * rnd()), sz); }
    var L = 0.55, i, k;
    // head: flat, tapering snout, closed
    for (i = 0; i < 2600; i++) {
        var z = rnd() * L, u = z / L;
        var w = 0.15 - 0.11 * Math.pow(u, 1.2);
        var x = (rnd() * 2 - 1) * w, q = 1 - (x / w) * (x / w);
        var h = (0.02 + 0.018 * (1 - u)) * Math.sqrt(Math.max(0, q));
        add(x, h - 0.004, z, 0.011, skin);
    }
    // bumps: eyes (yellow-green), nostrils
    function bump(cx, cz, r, hgt, n, c) {
        for (k = 0; k < n; k++) {
            var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r, bx = cx + Math.cos(a) * d, bz = cz + Math.sin(a) * d;
            var t = 1 - (d / r) * (d / r);
            add(bx, 0.02 + hgt * Math.sqrt(Math.max(0, t)), bz, 0.008, c);
        }
    }
    bump(0.07, 0.1, 0.036, 0.05, 260, skin); bump(-0.07, 0.1, 0.036, 0.05, 260, skin);
    bump(0.072, 0.112, 0.012, 0.062, 50, [0.55, 0.52, 0.22]); bump(-0.072, 0.112, 0.012, 0.062, 50, [0.55, 0.52, 0.22]);
    bump(0.014, 0.52, 0.02, 0.03, 90, skin); bump(-0.014, 0.52, 0.02, 0.03, 90, skin);
    // back: a low hump and two double rows of scutes fading into the water
    for (i = 0; i < 900; i++) {
        var bz2 = -rnd() * 1.9, fade = 1 + bz2 / 2.1;
        var bw = 0.16 * fade, bx2 = (rnd() * 2 - 1) * bw;
        add(bx2, 0.006 * fade * Math.sqrt(Math.max(0, 1 - (bx2 / bw) * (bx2 / bw))), bz2, 0.012, skin);
    }
    for (var row = 0; row < 4; row++) {
        var rx = [-0.12, -0.055, 0.055, 0.12][row];
        for (var zz = -0.12; zz > -1.9; zz -= 0.11) {
            var f2 = 1 + zz / 2.1;
            bump(rx * (0.6 + 0.4 * f2), zz, 0.026 * f2 + 0.006, (row === 1 || row === 2 ? 0.04 : 0.028) * f2, 26, skin);
        }
    }
    var N = pts.length / 7, props = ['x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity', 'scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3'];
    var header = 'ply\nformat binary_little_endian 1.0\nelement vertex ' + N + '\n' + props.map(function (q2) { return 'property float ' + q2; }).join('\n') + '\nend_header\n';
    var hb = new TextEncoder().encode(header), f = new Float32Array(N * props.length), SH = 0.28209479;
    for (k = 0; k < N; k++) {
        var o = k * props.length, p7 = k * 7;
        f[o] = pts[p7]; f[o + 1] = pts[p7 + 1]; f[o + 2] = pts[p7 + 2];
        f[o + 3] = (pts[p7 + 3] - 0.5) / SH; f[o + 4] = (pts[p7 + 4] - 0.5) / SH; f[o + 5] = (pts[p7 + 5] - 0.5) / SH;
        f[o + 6] = Math.log(0.95 / 0.05);
        f[o + 7] = Math.log(pts[p7 + 6]); f[o + 8] = Math.log(pts[p7 + 6] * 0.55); f[o + 9] = Math.log(pts[p7 + 6]);
        f[o + 10] = 1; f[o + 11] = 0; f[o + 12] = 0; f[o + 13] = 0;
    }
    var buf = new Uint8Array(hb.length + f.byteLength);
    buf.set(hb, 0); buf.set(new Uint8Array(f.buffer), hb.length);
    return buf.buffer;
};

GashSwap.prototype._loadCroc = function () {
    var self = this;
    var meshy = !!this.crocAsset, url = null, asset;
    if (meshy) asset = this.crocAsset;
    else {
        url = URL.createObjectURL(new Blob([this._crocPly()], { type: 'application/octet-stream' }));
        asset = new pc.Asset('gashCroc', 'gsplat', { url: url + '#gash-croc.ply', filename: 'gash-croc.ply' });
        this.app.assets.add(asset);
    }
    this._crocMeshy = meshy;
    var ents = CROCS.map(function (cfg, i) {
        var e = new pc.Entity('GashCrocodile' + (i + 1)); e.enabled = false; self.app.root.addChild(e); return e;
    });
    this._croc = { asset: asset, ents: ents, ready: false };
    asset.ready(function () {
        if (!self._croc || self._croc === 'done') return;
        ents.forEach(function (e) {
            e.addComponent('gsplat', { asset: asset, layers: [self._crocLayer().id] });
            e.gsplat.setWorkBufferModifier(meshy ? { glsl: CROCM_GLSL, wgsl: CROCM_WGSL } : { glsl: CROC_GLSL, wgsl: CROC_WGSL });
        });
        self._croc.ready = true;
        if (url) URL.revokeObjectURL(url);
    });
    asset.on('error', function (err) { self._dbg.err = 'croc: ' + String(err).slice(0, 40); });
    this.app.assets.load(asset);
};

GashSwap.prototype._removeCroc = function () {
    if (!this._croc || this._croc === 'done') { this._croc = 'done'; return; }
    this._croc.ents.forEach(function (e) { e.destroy(); });
    this._croc.asset.unload(); if (!this._crocMeshy) this.app.assets.remove(this._croc.asset);
    this._croc = 'done';
};

var _cLocal = new pc.Vec3(), _cWorld = new pc.Vec3(), _cRot = new pc.Quat(), _cYaw = new pc.Quat();
GashSwap.prototype._updateCroc = function () {
    if (!this.crocEnabled || this._croc === 'done') return;
    var t = this._gashVoiceTime();
    if (t < 0) return;
    var rel0 = t - this.crocAt;
    if (!this._croc && rel0 > -8) this._loadCroc();
    if (!this._croc || !this._croc.ready) return;
    var scan = this._gashEnt, sun = this.entity.script.laganSunset;
    if (!scan || !scan.enabled) return;
    if (rel0 > this.crocShowFor + 3) { this._removeCroc(); return; }
    // current direction in scan coordinates (towards you)
    var gf = this._gashFace(), fx = -gf[0], fz = -gf[1], l = Math.sqrt(fx * fx + fz * fz) || 1; fx /= l; fz /= l;
    var sideX = -fz, sideZ = fx;
    var heading = Math.atan2(fx, fz) * pc.math.RAD_TO_DEG + this.crocFaceOffset;
    var w = this._water, wt = w ? (this._time - w.t0) * this.riverSpeed : 0;
    for (var i = 0; i < CROCS.length; i++) {
        var cfg = CROCS[i], e = this._croc.ents[i];
        var rel = rel0 - cfg[3];
        if (rel < 0 || rel > this.crocShowFor) { e.enabled = false; continue; }
        var appear = this._crocMeshy ? 2 : 3.5, vanish = 4;
        var burn = rel < appear ? 1 - rel / appear : (rel > this.crocShowFor - vanish ? (rel - (this.crocShowFor - vanish)) / vanish : 0);
        var s = this.crocScale * cfg[2];
        var drift = this.crocDrift * rel;
        var cx = this.crocLocalX + sideX * cfg[0] + fx * (drift - cfg[1]);
        var cz = this.crocLocalZ + sideZ * cfg[0] + fz * (drift - cfg[1]);
        // ride the same swell as the river (main waves only), sink a touch as it goes
        var a = cx * fx + cz * fz, b = -cx * fz + cz * fx;
        var swell = (0.55 * Math.sin(0.55 * (a - 2.4 * wt) + 0.9 * Math.sin(b * 0.23 + 0.3 * wt)) + 0.30 * Math.sin(1.25 * (a - 2.9 * wt) + b * 0.35)) * this.riverWaves * 0.8;
        var wl = this._riverH(cx, cz) + this.crocWaterY + swell - 0.02 * (rel > this.crocShowFor - vanish ? (rel - (this.crocShowFor - vanish)) : 0);
        if (this._crocMeshy) wl -= (0.038 - 0.077 * this.crocAbove) * s;   // model waterline onto the river
        _cLocal.set(cx, wl, cz);
        scan.getWorldTransform().transformPoint(_cLocal, _cWorld);
        _cYaw.setFromEulerAngles(0, heading, 0);
        _cRot.mul2(scan.getRotation(), _cYaw);
        e.setPosition(_cWorld); e.setRotation(_cRot);
        var ws = s * scan.getLocalScale().x;
        e.setLocalScale(ws, ws, ws);
        e.enabled = true;
        var g = e.gsplat;
        g.setParameter('uCrocBurn', pc.math.clamp(burn, 0, 1));
        g.setParameter('uTime', this._time + cfg[4]);
        g.setParameter('uEdgeColor', [1.2, 1.44, 1.6]);
        if (this._crocMeshy) {
            // model: y from -0.039 to 0.038 (1 unit long); the waterline sits so crocAbove of it shows
            var lift = this.crocHeadLift / Math.max(ws, 0.01);
            g.setParameter('uCut', 0.038 - 0.077 * this.crocAbove);
            g.setParameter('uLift', lift * (0.5 + 0.5 * Math.sin((this._time + cfg[4]) * 0.35)));
            g.setParameter('uSway', this.crocSway / Math.max(ws, 0.01));
            var dlc = this._dayLight();
            g.setParameter('uTint', [this.crocTint.r * dlc, this.crocTint.g * dlc, this.crocTint.b * dlc]);
        } else {
            g.setParameter('uWiggle', 0);
            g.setParameter('uCut', -1);
            g.setParameter('uGhostOpacity', 0.85);
            g.setParameter('uGhostTint', [0.86, 0.93, 1.0]);
        }
    }
};

// ================= jumping fish (Nile barbel) =================
// Brief: short ballistic jumps (10-40 cm high, 25-60 deg, 0.3-0.6 s airborne), lateral tail flex,
// pitch follows the flight path, irregular bursts with 0.08-0.5 s staggered launches, most fish
// under water most of the time. Everything under the water surface is cut away per splat.
var FISH_GLSL = [
    'uniform float uFTime;', 'uniform float uFFlex;', 'uniform vec4 uPlane;', 'uniform vec3 uFTint;',
    'float g_under;',
    'void modifySplatCenter(inout vec3 center) {',
    '  g_under = (dot(uPlane.xyz, center) + uPlane.w) < 0.0 ? 1.0 : 0.0;',
    '  float tw = smoothstep(0.25, -0.48, center.z);',
    '  center.x += sin(center.z * 9.0 - uFTime * 17.0) * uFFlex * tw;',
    '}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {',
    '  if (g_under > 0.5) scale = vec3(0.0);',
    '}',
    'void modifySplatColor(vec3 center, inout vec4 color) { color.rgb *= uFTint; }'
].join('\n');
var FISH_WGSL = [
    'uniform uFTime: f32;', 'uniform uFFlex: f32;', 'uniform uPlane: vec4f;', 'uniform uFTint: vec3f;',
    'var<private> g_under: f32;',
    'fn modifySplatCenter(center: ptr<function, vec3f>) {',
    '  var c = *center;',
    '  g_under = select(0.0, 1.0, (dot(uniform.uPlane.xyz, c) + uniform.uPlane.w) < 0.0);',
    '  let tw = smoothstep(0.25, -0.48, c.z);',
    '  c.x = c.x + sin(c.z * 9.0 - uniform.uFTime * 17.0) * uniform.uFFlex * tw;',
    '  *center = c;',
    '}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {',
    '  if (g_under > 0.5) { *scale = vec3f(0.0); }',
    '}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) { var c = *color; *color = vec4f(c.rgb * uniform.uFTint, c.a); }'
].join('\n');

GashSwap.prototype._planJumps = function () {
    var seed = 777;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var F = GASH_RIVER, n = F.n, sun = this.entity.script.laganSunset;
    var sx = sun ? sun.startSpotX : 2.88, sz = sun ? sun.startSpotZ : -0.39;
    var gf = this._gashFace(), fx = gf[0], fz = gf[1], l = Math.sqrt(fx * fx + fz * fz) || 1; fx /= l; fz /= l;   // away from you
    var rx = -fz, rz = fx;
    function mask(x, z) {
        var i = Math.round((x - F.x0) / F.step), j = Math.round((z - F.z0) / F.step);
        if (i < 0 || j < 0 || i >= n || j >= n) return 0;
        return F.m[j * n + i];
    }
    var jumps = [], t = this.fishAt, bursts = Math.max(1, Math.round(this.fishBursts));
    for (var b = 0; b < bursts; b++) {
        var k = 1 + Math.floor(rnd() * 3), delay = 0;
        // burst centre somewhere on the river in front of you
        var bx, bz, tries = 0;
        do { var fw = 6 + rnd() * 12, sd = (rnd() - 0.5) * 8; bx = sx + fx * fw + rx * sd; bz = sz + fz * fw + rz * sd; } while (mask(bx, bz) < 0.9 && ++tries < 30);
        for (var q = 0; q < k; q++) {
            var h = 0.1 + rnd() * 0.3, ang = (25 + rnd() * 35) * Math.PI / 180, g = 9.81;
            var vy = Math.sqrt(2 * g * h), v = vy / Math.sin(ang), vh = v * Math.cos(ang);
            var yaw = Math.atan2(-fx, -fz) + Math.PI + (rnd() - 0.5) * 1.0;   // broadly upstream, away from you
            jumps.push({ t: t + delay, x: bx + (rnd() - 0.5) * 2.5, z: bz + (rnd() - 0.5) * 2.5, vy: vy, vh: vh, yaw: yaw,
                size: 0.8 + rnd() * 0.45, fish: (b + q) % 4, flex: 0.025 + rnd() * 0.02, roll: (rnd() - 0.5) * 0.3 });
            delay += 0.08 + rnd() * 0.42;
        }
        t += 2.5 + rnd() * 2.5;                             // quiet spell before the next burst
    }
    var stop = this.fishAt >= this.crocAt ? Infinity : this.crocAt - 0.5, self = this;   // v15: fish may follow the crocodiles
    this._jumps = jumps.filter(function (j) { return j.t < stop; });   // nothing after the crocodiles
    jumps = this._jumps;
    this._dbg.fish = jumps.length + ' jumps from ' + this.fishAt + ' s';
};

var _fLocal = new pc.Vec3(), _fWorld = new pc.Vec3(), _fQ = new pc.Quat(), _fQ2 = new pc.Quat(), _fR = new pc.Quat(), _fM = new pc.Mat4(), _fL = new pc.Mat4(), _fS = new pc.Vec3();
GashSwap.prototype._updateFish = function () {
    if (!this.fishEnabled || !this.fishAsset || this._endT !== undefined) { if (this._fish) this._fish.ents.forEach(function (e) { e.enabled = false; }); return; }
    var t = this._gashVoiceTime();
    if (t < 0 || t < this.fishAt - 6) return;
    var self = this, scan = this._gashEnt;
    if (!scan || !scan.enabled) return;
    if (!this._fish) {
        this._planJumps();
        var ents = [0, 1, 2, 3].map(function (i) { var e = new pc.Entity('GashFish' + (i + 1)); e.enabled = false; self.app.root.addChild(e); return e; });
        this._fish = { ents: ents, ready: false };
        var a = this.fishAsset;
        a.ready(function () {
            ents.forEach(function (e) {
                e.addComponent('gsplat', { asset: a, layers: [self._crocLayer().id] });
                e.gsplat.setWorkBufferModifier({ glsl: FISH_GLSL, wgsl: FISH_WGSL });
            });
            self._fish.ready = true;
        });
        this.app.assets.load(a);
        return;
    }
    if (!this._fish.ready) return;
    var used = [false, false, false, false], g = 9.81, sw = scan.getWorldTransform();
    for (var i = 0; i < this._jumps.length; i++) {
        var J = this._jumps[i], slowF = Math.max(0.1, this.fishSlow), dt = (t - J.t) * slowF, T = 2 * J.vy / g;
        if (dt < -0.15 || dt > T + 0.35 || used[J.fish]) continue;
        used[J.fish] = true;
        var e = this._fish.ents[J.fish];
        var c = Math.max(-0.15, dt);
        var water = this._riverH(J.x, J.z) + this.fishLift;
        var y = water - 0.12 + J.vy * c - 0.5 * g * c * c;          // centre starts just under the surface
        var dist = J.vh * c;
        _fLocal.set(J.x + Math.sin(J.yaw) * dist, y, J.z + Math.cos(J.yaw) * dist);
        var vyNow = J.vy - g * c, pitch = Math.atan2(vyNow, J.vh);
        _fQ.setFromEulerAngles(0, J.yaw * pc.math.RAD_TO_DEG, 0);
        _fQ2.setFromEulerAngles(-pitch * pc.math.RAD_TO_DEG, 0, J.roll * pc.math.RAD_TO_DEG);
        _fQ.mul(_fQ2);
        var s = this.fishLength / 0.96 * J.size;
        // fish model -> scan -> world
        _fL.setTRS(_fLocal, _fQ, _fS.set(s, s, s));
        _fM.mul2(sw, _fL);
        sw.transformPoint(_fLocal, _fWorld);
        e.setPosition(_fWorld);
        _fR.copy(scan.getRotation()).mul(_fQ);
        e.setRotation(_fR);
        var ws = s * scan.getLocalScale().x; e.setLocalScale(ws, ws, ws);
        e.enabled = true;
        // water plane in the fish's own model space: world y >= world water height
        _fLocal.set(J.x, water + 0.02, J.z);
        var wy = sw.transformPoint(_fLocal, _fWorld).y;
        var d = _fM.data;
        e.gsplat.setParameter('uPlane', [d[1], d[5], d[9], d[13] - wy]);
        e.gsplat.setParameter('uFTime', (this._time + i) * slowF);
        var dl = this._dayLight();
        e.gsplat.setParameter('uFTint', [this.fishTint.r * dl, this.fishTint.g * dl, this.fishTint.b * dl]);
        e.gsplat.setParameter('uFFlex', J.flex);
    }
    for (var f = 0; f < 4; f++) if (!used[f]) this._fish.ents[f].enabled = false;
};

// ================= status panel =================
GashSwap.prototype._updatePanel = function (dt) {
    var p = this._portal;
    if (!this.debugPanel || !p || !p.activationButton) { if (this._panel) this._panel.enabled = false; return; }
    if (!this._panel) {
        this._pcv = document.createElement('canvas'); this._pcv.width = 512; this._pcv.height = 256;
        this._ptex = new pc.Texture(this.app.graphicsDevice, { width: 512, height: 256, mipmaps: false });
        var m = new pc.StandardMaterial();
        m.useLighting = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1); m.emissiveMap = this._ptex;
        m.cull = pc.CULLFACE_NONE; m.update();
        var e = new pc.Entity('GashStatusPanel');
        e.addComponent('render', { type: 'plane', material: m, castShadows: false, receiveShadows: false,
            layers: p.interactionLayer ? [p.interactionLayer.id] : [pc.LAYERID_WORLD] });
        this.app.root.addChild(e);
        this._panel = e; this._pT = 1;
    }
    var e2 = this._panel, cp = p.activationButton.getPosition(), eye = this.entity.getPosition();
    e2.enabled = true;
    e2.setPosition(cp.x, cp.y + 0.28, cp.z);
    e2.lookAt(eye); e2.rotateLocal(-90, 0, 0); e2.rotateLocal(0, 180, 0);
    e2.setLocalScale(0.4, 1, 0.2);
    this._pT += dt;
    if (this._pT < 0.5) return;
    this._pT = 0;
    var d = this._dbg, c = this._pcv.getContext('2d');
    c.fillStyle = '#101418'; c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#ffd27a'; c.font = 'bold 26px sans-serif'; c.fillText('Gash status (gash-swap v14)', 14, 34);
    c.fillStyle = '#e8eef5'; c.font = '22px sans-serif';
    var stage = this._ended ? 'ended' : this._endT !== undefined ? 'evaporating' : this._faded ? 'Gash' :
        this._gashReadyT !== undefined ? 'crossfade ' + Math.round((d.fade || 0) * 100) + '%' : this._cued ? 'Gash loading' :
        this._started ? ('Lagan ' + (this._laganOpen ? 'full detail' : 'light')) : 'waiting for cube';
    var lines = [
        'stage: ' + stage,
        'voice: ' + (this._gashVoiceOn ? 'Gash ' + this._gashVoiceTime().toFixed(1) + ' s' : this._started ? 'Lagan' : '-'),
        'river: ' + (d.river || 'not built') + '  ' + (d.water || ''),
        'croc: ' + (this._croc === 'done' ? 'done' : this._croc ? (this._croc.ready ? 'ready' : 'loading') : 'at ' + this.crocAt + ' s') + '   fish: ' + (d.fish || (this.fishAsset ? 'at ' + this.fishAt + ' s' : 'no asset')),
        'error: ' + (d.err || 'none')
    ];
    for (var i = 0; i < lines.length; i++) c.fillText(lines[i], 14, 72 + i * 30);
    this._ptex.setSource(this._pcv);
};

// ================= v15: dusk veil (Lagan dims to near-dark, Gash fades up) =================
// A dark sphere around your head, drawn just after the scans and Lagan's sky/water and before the door and room,
// masked to the doorway like the scan: it darkens everything you see of the other world, nothing in your room.
GashSwap.prototype._updateDusk = function () {
    var p = this._portal;
    if (this._duskT === undefined || this._veil === 'done' || !p || !p.portalOnlyStencil) return;
    var d = Math.max(this.duskTime, 0.3), k;
    if (!this._faded) k = pc.math.clamp((this._time - this._duskT) / d, 0, 1);
    else k = 1 - pc.math.clamp((this._time - this._fadeUpT) / d, 0, 1);
    k = k * k * (3 - 2 * k);
    if (!this._veil) {
        if (k <= 0) return;
        var layers = this.app.scene.layers;
        var L = new pc.Layer({ name: 'GashDusk' });
        var after = p.portalGlassLayer || p.riverInsideLayer || p.insideLayer;
        layers.insertTransparent(L, layers.getTransparentIndex(after) + 1);
        var cam = this.entity.camera;
        if (cam.layers.indexOf(L.id) === -1) cam.layers = cam.layers.concat([L.id]);
        // v17: own tiny shader, so its alpha can change per frame with setParameter alone
        var m = new pc.ShaderMaterial({
            uniqueName: 'gashDusk',
            vertexGLSL: 'attribute vec3 aPosition; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; void main() { gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }',
            fragmentGLSL: 'precision highp float; uniform float uAlpha; void main() { gl_FragColor = vec4(0.012, 0.014, 0.03, uAlpha); }',
            attributes: { aPosition: pc.SEMANTIC_POSITION }
        });
        m.blendType = pc.BLEND_NORMAL; m.depthTest = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
        m.setParameter('uAlpha', 0);
        m.update();
        var e = new pc.Entity('GashDuskVeil');
        e.addComponent('render', { type: 'sphere', material: m, castShadows: false, receiveShadows: false, layers: [L.id] });
        this.app.root.addChild(e);
        this._veil = { e: e, m: m, layer: L, through: null };
    }
    var v = this._veil, through = (p._insideSkatepark === !!p._swapped);
    if (v.through !== through) {
        v.through = through;
        v.m.stencilFront = v.m.stencilBack = through ? p.portalOnlyStencil : p.outsidePortalStencil;
        v.m.update();
    }
    v.e.setPosition(this.entity.getPosition());
    v.e.setLocalScale(60, 60, 60);
    v.m.setParameter('uAlpha', k * this.duskDepth);              // uniform only: never rebuild the material per frame
    v.e.enabled = k > 0.001;
    if (this._faded && k <= 0) { v.e.destroy(); this._veil = 'done'; }
};

// ================= update =================
GashSwap.prototype.update = function (dt) {
    try { this._update(dt); } catch (e) {
        if (this._dbg.err !== String(e)) console.error('gashSwap:', e);
        this._dbg.err = String(e).slice(0, 60);
    }
    try { this._updatePanel(dt); } catch (e2) { }
};

GashSwap.prototype._update = function (dt) {
    this._time += dt;
    if (!this._portal) return;
    if (this._waterEnts) {
        for (var i = 0; i < this._waterEnts.length; i++) if (this._waterEnts[i].enabled) this._waterEnts[i].enabled = false;
    }
    this._updateDoorStart();
    this._updateLaganDetail();
    this._updateSkip();
    // fallbacks if 'ended' events never fire
    if (this._started && !this._cued && this._time - this._t0 > this._laganLength() + 0.5) this._cue();
    if (this._gashVoiceOn && this._endT === undefined && this._faded && this._time - this._gashVoiceT0 > this._gashLength() + 0.5) this._startEnd();

    if (this._gashMode) {
        var mats = this._faded ? (this._portal._skateMaterials || []) : [];   // v15: Lagan keeps its own look until the swap
        for (var m = 0; m < mats.length; m++) {
            mats[m].setParameter('uLsSkyDist', this.gashSkyDistance);
            mats[m].setParameter('uLsNoGeoCut', 1);
        }
        this._updateCrossfade();
        if (!this._water && this._faded) this._buildWater();
        this._updateDusk();
        this._updateWater();
        this._updateCroc();
        this._updateSky();
        this._updateEnd();
        this._updateFish();
        this._hideAfterEnd();
    }
};
