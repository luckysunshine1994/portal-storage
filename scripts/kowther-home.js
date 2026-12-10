// kowther-home.js v6  (Open to Stay - Kowther chapter, Lagan Test)  10 Dec 2026
// v6: the left curtain (painted, Katya's frames) opens a little at "fresh air from the balcony", letting light in, and
//     closes back on "you cannot go out"; towers 14 m out and 1.6x thicker, the boat tower builds from the white to
//     "the boat", the mosque tower straight after to "the mosque"; a split second of orange as they break into black.
//     House and doorway 10% smaller (houseScale 2.63).
// v5: note in one letter size; plywood turned round (its smooth side faces you, the note flat on it); her voice starts
//     as you step into the corridor; you come into the room beside the bed (left of it, facing the left window) with
//     a clear path masked in, so nothing of the scan stands in your way; the see-through around you is the floor only;
//     curtain frames power-of-two (512 x 1024) so the headset loads them for sure.
// v4: the note is a bigger page with big, short lines (readable from where you stand); after the door opens the
//     corridor ends in darkness with a faint window of light; her room appears only once you step into the corridor;
//     you come into the room half a step further in, so nothing of the scan hangs in the doorway; only the LEFT
//     window is painted (open, then closing), the right curtain and the walls stay the scan as they are.
// v3: you walk through the house's own brick corridor (rubble floor, ceiling) and come out into her room at its end;
//     the A4 note is flat on the plywood, sharp (mip-mapped) and fits the page; curtains: Katya's 11 reference frames
//     (frames 1-9 used, floor to ceiling, twice as fast, shut by 18 s) and then the original scan's own curtains take
//     over; police light rebuilt from the technical brief (20 s, two strong + two weak pulses every 1.6 s, light comes
//     in at the window and falls off into the room; reduced and non-flashing modes); white starlings replaced by soft
//     points of light, 100 -> 1,000 -> 10,000, slow, never closer than ~1 m to your eyes, then white; towers fixed in
//     the distance (22 m, 1.7x taller), they evaporate in black into a sky murmuration; NOT SAFE, 5 s, then the birds
//     reshape into I DON'T BELONG, scatter, and everything fades back to your room and the footprints.
// Third doorway. Sits on the Camera after ormeauGate; ormeauGate opens it. Needs xrPortal (layers, stencils),
// ormeauGate (doorway frame, footprints), ots-fx.js and lagan-birds.js (LbFlock).
//
//  closed : the brick house, the plywood door blocking it, the note taped flat on the plywood.
//  open   : touch the plywood: it is gone. The corridor behind is the model's own: walk through it.
//  inside : step out of the corridor's far end into her room: her voice starts.
//  Her words drive the rest (seconds into her recording):
//   12-18  curtains swing shut (painted frames), 18-19.5 the scan's own curtains take over
//  141.7  "even the police cannot stop them"          police light for 20 s
//  168.4  "my right is to feel safe"                  points of light drift out of the curtain light, more and more
//  179.5  "I was scared about 12th of July"           ... the room has gone white
//  184.4  "I'm from Muslim background"                a dark tower with a boat rises far to the left
//  195.0  "they put the mosque on top"                a dark tower with a mosque rises far to the right
//  200.5  (after "they burn it at the end")           both evaporate in black, the specks become a murmuration
//  211.6  "I felt, no, I'm not really safe here"      the starlings spell NOT SAFE; 5 s later I DON'T BELONG
//  then   they scatter and everything fades back to your room; the footprints come back.
// Desktop test: K = open this doorway, O = touch the door, U = walk into the corridor, I = step into the room,
// J = jump 10 s on in her recording.

var KowtherHome = pc.createScript('kowtherHome');

var KH_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/';
KowtherHome.attributes.add('plywoodUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-plywood-door.glb', title: 'Plywood door (blocks the doorway at first)' });
KowtherHome.attributes.add('wallUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-home-wall.glb', title: 'Brick wall with open doorway (behind you, once in the room)' });
KowtherHome.attributes.add('tunnelUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-home-tunnel.glb', title: 'House with brick corridor' });
KowtherHome.attributes.add('roomUrl', { type: 'string', default: KH_GH + 'KowtherRoomDec2026Original/kowther-room-300k.sog', title: 'Room (splat, original scan with its curtains, 300k)' });
KowtherHome.attributes.add('voiceUrl', { type: 'string', default: KH_GH + 'audio/Kowther_Home_edit_v2_4dec.mp3', title: 'Kowther voice' });
KowtherHome.attributes.add('bagUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-grocery-bag-white.glb', title: 'Shopping bag (white)' });
KowtherHome.attributes.add('bagsOn', { type: 'boolean', default: false, title: 'Show the shopping bags (off until a new model)' });
KowtherHome.attributes.add('boatTowerUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-tower-boat.glb', title: 'Tower with boat' });
KowtherHome.attributes.add('mosqueTowerUrl', { type: 'string', default: KH_GH + 'props/kowther/kowther-tower-mosque.glb', title: 'Tower with mosque' });
KowtherHome.attributes.add('volume', { type: 'number', default: 1, min: 0, max: 1, title: 'Voice volume' });
KowtherHome.attributes.add('houseScale', { type: 'number', default: 2.63, title: 'House size (2.63 = door opening ~0.57 x 1.58 m; was 2.92)' });
KowtherHome.attributes.add('noteHeight', { type: 'number', default: 1.25, title: 'Note: centre height (m)' });
KowtherHome.attributes.add('previewLight', { type: 'number', default: 0.55, min: 0, max: 1, title: 'Before you step into the corridor: brightness of the light at its end' });
KowtherHome.attributes.add('roomTurn', { type: 'number', default: 0, title: 'Room: extra turn (deg)' });
KowtherHome.attributes.add('curtainUrls', { type: 'string', default: KH_GH + 'props/kowther/curtains-bay-{n}.jpg', title: 'Left window frames, floor to ceiling ({n} = frame)' });
KowtherHome.attributes.add('curtainFrames', { type: 'number', default: 9, title: 'Curtain frames used (1 = open ... 9 = just shut)' });
KowtherHome.attributes.add('curtainsStart', { type: 'number', default: 12, title: 'Curtains start to swing shut at (s into her voice)' });
KowtherHome.attributes.add('curtainsEnd', { type: 'number', default: 18, title: 'Curtains shut by (s)' });
KowtherHome.attributes.add('cueCurtainOpen', { type: 'number', default: 45.6, title: 'Left curtain starts to open (s; "I want to take fresh air from the balcony")' });
KowtherHome.attributes.add('curtainOpenTo', { type: 'number', default: 6, title: 'It opens as far as frame (1 = open ... 9 = shut)' });
KowtherHome.attributes.add('cueCurtainClose', { type: 'number', default: 48.6, title: 'It starts to close again (s; "my mom said no")' });
KowtherHome.attributes.add('curtainShutBy', { type: 'number', default: 51.8, title: 'Shut again by (s)' });
KowtherHome.attributes.add('curtainsHandover', { type: 'number', default: 1.5, title: 'Then the scan\'s own curtains take over in (s)' });
KowtherHome.attributes.add('nearSeeThrough', { type: 'number', default: 0.35, min: 0, max: 1, title: 'Floor around you: how solid (0 = your real room, 1 = scan)' });
KowtherHome.attributes.add('nearRadius', { type: 'number', default: 1.1, title: 'See-through radius around you (m)' });
KowtherHome.attributes.add('doorDim', { type: 'number', default: 0.55, min: 0, max: 1, title: 'Looking back out of the doorway: how dark (0 = clear)' });
KowtherHome.attributes.add('roomGain', { type: 'number', default: 1, title: 'Room brightness (1 = scan as it is)' });
KowtherHome.attributes.add('cueBags', { type: 'number', default: 89.7, title: 'Bags appear (s)' });
KowtherHome.attributes.add('cueBagsGo', { type: 'number', default: 100.5, title: 'Bags break up (s)' });
// police light (technical brief, 5 Dec 2026)
KowtherHome.attributes.add('cuePolice', { type: 'number', default: 141.7, title: 'Police light starts (s)' });
KowtherHome.attributes.add('policeMode', { type: 'string', default: 'flash', enum: [{ flash: 'flash' }, { reduced: 'reduced' }, { steady: 'steady' }], title: 'Police light: flash / reduced / steady (no flashing)' });
KowtherHome.attributes.add('policeDuration', { type: 'number', default: 20, title: 'Police light lasts (s)' });
KowtherHome.attributes.add('policeCycle', { type: 'number', default: 1.6, title: 'Cycle (s): strong pair, pause, weak pair, pause' });
KowtherHome.attributes.add('policeA', { type: 'vec2', default: [0.85, 0.75], title: 'Strong pair peaks (light A)' });
KowtherHome.attributes.add('policeB', { type: 'vec2', default: [0.40, 0.35], title: 'Weak pair peaks (light B)' });
KowtherHome.attributes.add('policeBase', { type: 'vec2', default: [1.0, 1.0], title: 'Base intensity A, B (calibrate in the headset)' });
KowtherHome.attributes.add('policeColor', { type: 'rgb', default: [0.157, 0.392, 1.0], title: 'Police blue (#2864FF)' });
KowtherHome.attributes.add('policeFalloff', { type: 'number', default: 1.5, title: 'Blue falls off into the room over (m)' });
KowtherHome.attributes.add('policeCurtain', { type: 'number', default: 1.0, title: 'Curtain edges / gaps: extra blue' });
KowtherHome.attributes.add('policeCeiling', { type: 'number', default: 1.0, title: 'Ceiling near the window: extra blue' });
KowtherHome.attributes.add('policeResidual', { type: 'boolean', default: false, title: 'Faint glow (0.05) between paired pulses' });
// light points, white, towers, starlings
KowtherHome.attributes.add('whiteMode', { type: 'string', default: 'light', enum: [{ light: 'light' }, { birds: 'birds' }], title: 'Before the white: points of light, or the old white starlings' });
KowtherHome.attributes.add('cueBirds', { type: 'number', default: 168.4, title: 'Points of light start (s)' });
KowtherHome.attributes.add('cueWhite', { type: 'number', default: 179.5, title: 'Room fully white by (s)' });
KowtherHome.attributes.add('lightCount', { type: 'number', default: 10000, title: 'Points of light at most (100 -> 1,000 -> this)' });
KowtherHome.attributes.add('lightSize', { type: 'number', default: 0.022, title: 'Point of light: glow size (m)' });
KowtherHome.attributes.add('lightSpeed', { type: 'number', default: 1, title: 'Points of light: speed (1 = slow drift)' });
KowtherHome.attributes.add('lightKeepAway', { type: 'number', default: 1.1, title: 'Points of light keep this far from your eyes (m)' });
KowtherHome.attributes.add('cueBoat', { type: 'number', default: 179.5, title: 'Boat tower starts to rise (s; as the room turns white)' });
KowtherHome.attributes.add('cueBoatTop', { type: 'number', default: 187.2, title: 'Boat tower complete, the boat on top (s; "the boat")' });
KowtherHome.attributes.add('cueMosque', { type: 'number', default: 187.4, title: 'Mosque tower starts to rise (s; straight after the boat)' });
KowtherHome.attributes.add('cueMosqueTop', { type: 'number', default: 194.4, title: 'Mosque tower complete (s; "the mosque")' });
KowtherHome.attributes.add('towerThick', { type: 'number', default: 1.6, title: 'Towers: thicker by (x, height unchanged)' });
KowtherHome.attributes.add('riseTime', { type: 'number', default: 7, title: 'Tower rises over (s)' });
KowtherHome.attributes.add('towerHeight', { type: 'number', default: 11.9, title: 'Tower height (m; 7 x 1.7)' });
KowtherHome.attributes.add('towerDistance', { type: 'number', default: 14, title: 'Towers: distance from the room centre (m)' });
KowtherHome.attributes.add('towerAngle', { type: 'number', default: 40, title: 'Towers: this far left / right of straight ahead (deg)' });
KowtherHome.attributes.add('cueBreak', { type: 'number', default: 200.5, title: 'Towers evaporate into black starlings (s)' });
KowtherHome.attributes.add('breakTime', { type: 'number', default: 6, title: 'Evaporation into starlings takes (s)' });
KowtherHome.attributes.add('breakParticles', { type: 'number', default: 8000, title: 'Black specks per tower as they evaporate' });
KowtherHome.attributes.add('birdCount', { type: 'number', default: 1500, title: 'Starlings in the sky murmuration' });
KowtherHome.attributes.add('birdSize', { type: 'number', default: 0.22, title: 'Starling size in the sky (m)' });
KowtherHome.attributes.add('skyDistance', { type: 'number', default: 18, title: 'Murmuration: this far ahead (m)' });
KowtherHome.attributes.add('skyHeight', { type: 'number', default: 10, title: 'Murmuration: height (m)' });
KowtherHome.attributes.add('cueWords', { type: 'number', default: 211.6, title: 'Starlings spell NOT SAFE (s)' });
KowtherHome.attributes.add('wordsHold', { type: 'number', default: 5, title: 'NOT SAFE holds for (s), then the sentence' });
KowtherHome.attributes.add('sentence', { type: 'string', default: "I DON'T BELONG", title: 'Second words' });
KowtherHome.attributes.add('sentenceHold', { type: 'number', default: 5, title: 'Sentence holds for (s)' });
KowtherHome.attributes.add('wordsDistance', { type: 'number', default: 11, title: 'Words: this far in front of you (m)' });
KowtherHome.attributes.add('wordsWidth', { type: 'number', default: 12, title: 'Words: width (m)' });

// bright splats of the room behind the curtains (room coordinates, metres): where the points of light come from
var KH_CURTAIN = [-1.46,3.08,-1.49,0.05,3.14,-3.81,-1.68,3.12,-1.14,-0.48,1.26,-3.02,-1.43,3.04,-1.59,0.76,2.24,-4.69,-1.95,3.08,-0.78,-1.70,3.14,-1.08,-1.48,3.12,-1.38,0.67,3.17,-4.54,-1.59,3.14,-1.24,-1.80,3.15,-0.98,-1.45,2.80,-1.67,-1.84,3.11,-1.08,0.91,2.23,-4.57,-1.84,3.14,-0.98,-1.61,3.12,-1.25,0.79,2.09,-4.66,0.86,2.70,-4.57,0.58,3.18,-4.41,-1.65,3.12,-1.26,-0.31,3.15,-3.21,-1.75,3.13,-1.08,0.92,2.37,-4.55,-0.10,3.15,-3.57,-2.43,2.41,0.04,-0.33,3.15,-3.15,0.79,1.90,-4.67,-1.60,3.15,-1.28,-1.92,3.12,-0.92,-1.64,3.12,-1.27,-2.46,2.66,0.03,-0.47,1.54,-3.00,0.57,3.17,-4.30,-1.48,1.73,-1.66,-1.69,3.13,-1.12,0.84,3.02,-4.59,0.16,3.17,-3.85,-1.84,3.15,-0.87,0.79,2.27,-4.67,-1.47,1.30,-1.64,-1.78,3.10,-1.08,-0.27,3.16,-3.35,-1.43,2.99,-1.56,-2.45,3.15,-0.02,-1.50,1.20,-1.64,-1.99,3.12,-0.74,-0.36,3.05,-3.27,-0.35,3.11,-3.17,-1.44,3.12,-1.43,1.00,3.14,-4.41,-1.42,3.12,-1.60,-1.54,3.15,-1.34,0.83,1.89,-4.63,-2.45,3.15,-0.01,0.11,3.07,-3.85,0.80,1.88,-4.65,-1.85,3.11,-1.01,-1.85,3.13,-0.98,0.77,2.61,-4.67,-1.59,3.13,-1.18,0.80,2.27,-4.65,0.91,2.31,-4.56,-1.52,3.12,-1.31,-1.45,3.09,-1.56,-1.46,1.25,-1.64,-1.87,3.16,-0.91,-1.48,3.12,-1.40,-0.10,2.98,-3.55,0.78,1.64,-4.67,-0.27,3.15,-3.29,0.13,3.17,-3.86,-1.72,3.02,-1.10,-1.37,3.12,-1.52,0.80,1.94,-4.66,-1.49,3.10,-1.44,-1.41,3.06,-1.61,-1.45,3.04,-1.50,-1.89,3.13,-0.92,-0.25,3.15,-3.31,-1.58,3.07,-1.40,-0.47,3.12,-2.99,-1.40,3.12,-1.55,-1.41,2.98,-1.54,-0.32,3.15,-3.22,-1.38,3.13,-1.51,0.78,1.76,-4.68,-1.65,3.13,-1.24,-1.50,1.64,-1.65,-1.44,3.06,-1.52,-1.65,3.15,-1.18,-1.46,3.08,-1.53,-1.88,3.15,-0.88,0.86,2.37,-4.60,-2.34,2.94,0.08,-0.40,3.17,-3.06,0.04,3.17,-3.73,-1.46,3.03,-1.51,0.05,3.20,-3.74,-1.73,3.12,-1.13,-0.47,1.61,-3.00,-1.85,3.06,-1.08,-1.45,3.09,-1.52,-1.52,3.11,-1.40,-1.40,3.12,-1.48,-2.41,2.38,0.05,-1.45,3.03,-1.49,0.74,2.09,-4.71,-1.74,3.13,-1.07,-1.82,3.14,-1.05,-1.47,3.12,-1.44,-0.09,2.95,-3.53,-2.27,3.14,-0.34,-1.46,2.70,-1.66,0.87,2.00,-4.59,-0.19,3.15,-3.34,0.22,3.15,-4.02,-1.35,3.12,-1.55,0.76,2.87,-4.65,0.21,3.15,-4.05,-1.75,3.15,-0.99,0.83,2.15,-4.62,-0.14,3.15,-3.47,-1.55,3.12,-1.40,-2.49,2.92,-0.02,-1.84,3.02,-1.01,-1.37,3.16,-1.54,-1.68,3.17,-1.07,-0.11,3.05,-3.52,-1.83,3.13,-1.05,0.09,3.15,-3.83,0.81,2.29,-4.64,-1.46,3.07,-1.54,-1.94,3.14,-0.90,-2.43,2.59,0.03,-1.67,3.13,-1.19,-1.92,3.04,-0.89,-1.91,3.15,-0.73,0.83,2.94,-4.59,-1.64,3.13,-1.24,-2.15,3.11,-0.50,0.77,2.30,-4.69,-1.63,3.12,-1.28,-0.04,3.16,-3.62,-2.36,2.31,0.09,-2.10,3.16,-0.62,-1.44,3.11,-1.49,-1.55,3.12,-1.41,-1.67,3.14,-1.20,-1.56,3.14,-1.40];
// room frame: curtain wall plane through c, along a (+a = your left as you face it), n into the room
var KH_WALL = { c: [-0.88, -2.32], a: [-0.575, 0.818], n: [0.818, 0.575], off: -0.2, half: 2.85, y0: -0.03, h: 3.17, paintL: 2.3, paintR: 0.82 };   // painted: the left window bay only (along 0.82..2.3); the wall left of it stays the scan
var KH_ROOM_CENTRE = [0.07, -1.31];
var KH_EXIT_D = 2.35, KH_EXIT_AL = 1.8;   // where the corridor opens into the room: beside the bed, in front of the left window
// house model units: front door opening, plywood, the corridor (open at the back, z = tunnelBack after the shift)
var KH_DOOR = { halfW: 0.108, bottom: -0.42, top: 0.18, ground: -0.476, plywoodFront: -0.011, tunnelShift: -0.168, tunnelBack: -0.474 };
var KH_TUN = { halfW: 0.235, top: 0.38 };
var KH_WALLDOOR = { halfW: 0.14, top: 0.207, front: 0.043 };   // kowther-home-wall.glb doorway and front face

var KH_ROOM_GLSL = [
    'uniform float uGain; uniform float uWhite; uniform vec3 uEyeL; uniform float uNear; uniform float uNearR;',
    'uniform float uHide; uniform float uClip; uniform vec2 uPol; uniform vec3 uPolCol; uniform vec3 uPolK;',
    'void modifySplatCenter(inout vec3 center) {}',
    'void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {}',
    'void modifySplatColor(vec3 center, inout vec4 color) {',
    '  vec2 q = center.xz - vec2(-0.88, -2.32);',
    '  float d = dot(q, vec2(0.818, 0.575));',                       // metres in front of the curtain wall
    '  float al = dot(q, vec2(-0.575, 0.818));',                     // along it (+ = left window)
    '  float l = dot(color.rgb, vec3(0.333));',
    '  vec3 c = color.rgb * uGain;',
    '  if (uPol.x + uPol.y > 0.0) {',
    '    float wall = exp(-max(d, 0.0) / uPolK.x);',
    '    float hgt = mix(0.55, 1.0, smoothstep(0.0, 0.6, center.y)) * (1.0 + 0.5 * uPolK.z * smoothstep(1.4, 3.1, center.y));',
    '    float wl = smoothstep(0.6, 1.2, al) * (1.0 - smoothstep(2.6, 3.1, al));',
    '    float wr = (1.0 - smoothstep(-1.0, -0.4, al)) * smoothstep(-3.1, -2.6, al);',
    '    float sA = mix(0.5, 1.0, max(wl, 0.7 * wr)), sB = mix(0.5, 1.0, max(wr, 0.7 * wl));',
    '    float curt = 1.0 - smoothstep(0.08, 0.25, d);',
    '    float resp = mix(0.3 + 1.4 * l, 0.12 + 3.0 * l * uPolK.y, curt);',
    '    c += uPolCol * (uPol.x * sA + uPol.y * sB) * wall * hgt * resp;',
    '  }',
    '  c = mix(c, vec3(1.0), uWhite);',
    '  float dh = length(center.xz - uEyeL.xz);',
    '  float near = (1.0 - smoothstep(uNearR * 0.6, uNearR, dh)) * (1.0 - smoothstep(0.12, 0.35, center.y));',
    '  float a = color.a * mix(1.0, uNear, near * (1.0 - uWhite));',
    '  float slab = (1.0 - step(0.45, d)) * step(0.88, al) * step(al, 2.27) * step(-0.15, center.y) * step(center.y, 3.35);',
    '  a *= 1.0 - uHide * slab;',                                     // painted curtains in front of the scan's own
    '  a *= 1.0 - uClip * step(2.32, d);',
    '  a *= 1.0 - step(1.45, d) * step(abs(al - 1.8), 0.75) * step(0.08, center.y) * step(center.y, 2.95);',   // a clear way in                            // from the corridor: no back wall in the way
    '  color = vec4(c, a);',
    '}'
].join('\n');
var KH_ROOM_WGSL = [
    'uniform uGain: f32; uniform uWhite: f32; uniform uEyeL: vec3f; uniform uNear: f32; uniform uNearR: f32;',
    'uniform uHide: f32; uniform uClip: f32; uniform uPol: vec2f; uniform uPolCol: vec3f; uniform uPolK: vec3f;',
    'fn modifySplatCenter(center: ptr<function, vec3f>) {}',
    'fn modifySplatRotationScale(originalCenter: vec3f, modifiedCenter: vec3f, rotation: ptr<function, vec4f>, scale: ptr<function, vec3f>) {}',
    'fn modifySplatColor(center: vec3f, color: ptr<function, vec4f>) {',
    '  let col = *color;',
    '  let q = center.xz - vec2f(-0.88, -2.32);',
    '  let d = dot(q, vec2f(0.818, 0.575));',
    '  let al = dot(q, vec2f(-0.575, 0.818));',
    '  let l = dot(col.rgb, vec3f(0.333));',
    '  var c = col.rgb * uniform.uGain;',
    '  if (uniform.uPol.x + uniform.uPol.y > 0.0) {',
    '    let wall = exp(-max(d, 0.0) / uniform.uPolK.x);',
    '    let hgt = mix(0.55, 1.0, smoothstep(0.0, 0.6, center.y)) * (1.0 + 0.5 * uniform.uPolK.z * smoothstep(1.4, 3.1, center.y));',
    '    let wl = smoothstep(0.6, 1.2, al) * (1.0 - smoothstep(2.6, 3.1, al));',
    '    let wr = (1.0 - smoothstep(-1.0, -0.4, al)) * smoothstep(-3.1, -2.6, al);',
    '    let sA = mix(0.5, 1.0, max(wl, 0.7 * wr)); let sB = mix(0.5, 1.0, max(wr, 0.7 * wl));',
    '    let curt = 1.0 - smoothstep(0.08, 0.25, d);',
    '    let resp = mix(0.3 + 1.4 * l, 0.12 + 3.0 * l * uniform.uPolK.y, curt);',
    '    c = c + uniform.uPolCol * (uniform.uPol.x * sA + uniform.uPol.y * sB) * wall * hgt * resp;',
    '  }',
    '  c = mix(c, vec3f(1.0), uniform.uWhite);',
    '  let dh = length(center.xz - uniform.uEyeL.xz);',
    '  let near = (1.0 - smoothstep(uniform.uNearR * 0.6, uniform.uNearR, dh)) * (1.0 - smoothstep(0.12, 0.35, center.y));',
    '  var a = col.a * mix(1.0, uniform.uNear, near * (1.0 - uniform.uWhite));',
    '  let slab = (1.0 - step(0.45, d)) * step(0.88, al) * step(al, 2.27) * step(-0.15, center.y) * step(center.y, 3.35);',
    '  a = a * (1.0 - uniform.uHide * slab);',
    '  a = a * (1.0 - uniform.uClip * step(2.32, d));',
    '  a = a * (1.0 - step(1.45, d) * step(abs(al - 1.8), 0.75) * step(0.08, center.y) * step(center.y, 2.95));',
    '  *color = vec4f(c, a);',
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

// police light envelope from the brief: elapsed time only (no frame counting, no catch-up flashes)
KowtherHome.pulse = function (t, start, peak, base) {
    var x = t - start;                 // 80 ms pulse: 20 ms rise, 40 ms hold, 20 ms fall (inside the 80 ms)
    if (x < 0 || x >= 0.08) return base;
    if (x < 0.02) return base + (peak - base) * (x / 0.02);
    if (x < 0.06) return peak;
    return base + (peak - base) * (1 - (x - 0.06) / 0.02);
};

KowtherHome.prototype._policeLevels = function (vt) {
    var e = vt - this.cuePolice, D = this.policeDuration;
    if (e < 0 || e >= D) return [0, 0];
    var mode = this.policeMode, base = this.policeBase;
    if (mode === 'steady') {                                     // no flashing: one gentle fade in and out
        var g = Math.min(1, e / 2, (D - e) / 2);
        return [0.35 * g * base.x, 0.2 * g * base.y];
    }
    var cyc = Math.max(this.policeCycle, 0.8), s = cyc / 1.6;   // the brief's 1.6 s cycle, scaled if changed
    var t = e % cyc, r = this.policeResidual ? 0.05 : 0;
    var a = Math.max(KowtherHome.pulse(t, 0, this.policeA.x, 0), KowtherHome.pulse(t, 0.24 * s, this.policeA.y, 0));
    var b = Math.max(KowtherHome.pulse(t, 0.8 * s, this.policeB.x, 0), KowtherHome.pulse(t, 1.04 * s, this.policeB.y, 0));
    if (r > 0) { if (t > 0.08 && t < 0.24 * s) a = Math.max(a, r); if (t > 0.88 * s && t < 1.04 * s) b = Math.max(b, r); }
    var k = mode === 'reduced' ? 0.5 : 1;
    return [a * base.x * k, b * base.y * k];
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

// the corridor's far end (where her room begins), metres beyond the front door
KowtherHome.prototype._exitDepth = function () { return -KH_DOOR.tunnelBack * this.houseScale; };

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
    if (!on) { if (this._house) this._house.enabled = false; if (this._state === 'closed') this._state = 'off'; return; }
    if (this._state === 'done') return;
    this._lights();
    if (!this._house) this._buildHouse();
    this._house.enabled = true;
    if (this._state === 'off') this._state = 'closed';
    this._placeHouse();
};

// a sharp, mip-mapped canvas texture (text stays steady at a distance and at an angle)
KowtherHome.canvasTexture = function (dev, cv) {
    var tex = new pc.Texture(dev, { width: cv.width, height: cv.height, mipmaps: true, anisotropy: 8, minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR });
    tex.setSource(cv);
    return tex;
};

KowtherHome.prototype._buildHouse = function () {
    var self = this, S = this.houseScale, p = this._portal, X = KH_DOOR.tunnelBack * S;   // X: corridor end (house z)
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
        e.setLocalScale(S, S, S); e.setLocalPosition(0.0078 * S, -KH_DOOR.ground * S, -0.075 * S);
        e.setLocalEulerAngles(0, 180, 0);                               // v5: its smooth back faces you, flat at the old front
        root.addChild(e); self._toProps(e, false); self._plywood = e;
        e.enabled = self._state === 'closed';
    });
    // the plain brick wall stands at the corridor's far end, facing her room (seen once you are in the room)
    this._loadGlb('khWall', this.wallUrl, function (a) {
        var e = a.resource.instantiateRenderEntity();
        e.setLocalScale(S, S, S); e.setLocalPosition(0, -KH_DOOR.ground * S, X + KH_WALLDOOR.front * S);
        e.setLocalEulerAngles(0, 180, 0);
        root.addChild(e); self._toProps(e, false); self._wall = e;
        e.enabled = !!self._wallOn;
    });
    // looking back out through that wall's doorway: your real room, dimmed
    var dm = KowtherHome.veilMaterial('khDoorDim', [0, 0, 0], pc.BLEND_NORMAL);
    dm.setParameter('uAlpha', this.doorDim); dm.update();
    var dmesh = new pc.Mesh(this.app.graphicsDevice), dw = KH_WALLDOOR.halfW * S + 0.01, dh1 = (KH_WALLDOOR.top - KH_DOOR.ground) * S;
    dmesh.setPositions([-dw, 0, 0, dw, 0, 0, dw, dh1, 0, -dw, dh1, 0]); dmesh.setIndices([0, 1, 2, 0, 2, 3]); dmesh.update();
    var dimE = new pc.Entity('KowtherDoorDim');
    dimE.addComponent('render', { meshInstances: [new pc.MeshInstance(dmesh, dm)], layers: [this._props.id], castShadows: false });
    dimE.setLocalPosition(0, 0, X - 0.01);
    dimE.enabled = false;
    root.addChild(dimE);
    this._doorDim = dimE;
    // the note, flat on the plywood: a bigger page, few words, big letters (readable from ~1.5 m)
    var W = 720, H = 1160, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(205,195,165,0.9)';                           // tape at the corners
    [[26, 30, -0.5], [W - 26, 26, 0.45], [30, H - 30, 0.4], [W - 30, H - 26, -0.5]].forEach(function (t) { c.save(); c.translate(t[0], t[1]); c.rotate(t[2]); c.fillRect(-70, -20, 140, 40); c.restore(); });
    c.fillStyle = '#111316'; c.textAlign = 'center'; c.textBaseline = 'middle';
    var fit = function (txt, px, weight, y) {
        var f = px; c.font = weight + ' ' + f + 'px sans-serif';
        while (c.measureText(txt).width > W * 0.88 && f > 20) { f -= 2; c.font = weight + ' ' + f + 'px sans-serif'; }
        c.fillText(txt, W / 2, y);
    };
    var lines = [['Please note', '800'], ['', ''], ['This story', '600'], ['speaks about', '600'], ['racism and fear.', '600'], ['', ''],
        ['Touch the door', '800'], ['to enter,', '800'], ['or choose', '800'], ['another chapter.', '800']];
    var px = 80; c.font = '800 ' + px + 'px sans-serif';
    lines.forEach(function (l) { while (c.measureText(l[0]).width > W * 0.86 && px > 20) { px -= 2; c.font = '800 ' + px + 'px sans-serif'; } });
    var lh = px * 1.22, y0 = H / 2 - (lines.length - 1) * lh / 2;
    lines.forEach(function (l, i) { if (!l[0]) return; c.fillStyle = i >= 6 ? '#7a1d14' : '#111316'; c.font = l[1] + ' ' + px + 'px sans-serif'; c.fillText(l[0], W / 2, y0 + i * lh); });
    var tex = KowtherHome.canvasTexture(this.app.graphicsDevice, cv);
    var nm = new pc.StandardMaterial();
    nm.useLighting = false; nm.diffuse = new pc.Color(0, 0, 0); nm.emissive = new pc.Color(0.86, 0.86, 0.86); nm.emissiveMap = tex; nm.cull = pc.CULLFACE_NONE; nm.update();
    var note = new pc.Entity('KowtherNote');
    note.addComponent('render', { type: 'plane', material: nm, castShadows: false, layers: [this._props.id] });
    note.setLocalScale(0.36, 1, 0.58);
    note.setLocalEulerAngles(90, 0, 0);
    note.setLocalPosition(0.012, Math.min(this.noteHeight, (KH_DOOR.top - KH_DOOR.ground) * S - 0.35), KH_DOOR.plywoodFront * S + 0.004);   // 4 mm off the board
    root.addChild(note);
    this._note = note;
    // until you step into the corridor: darkness at its end with a faint window of light (her room comes later)
    var pvs = 'attribute vec3 aPosition; attribute vec2 aUv0; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; void main() { vUv = aUv0; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }';
    var pfs = [
        'precision highp float; uniform float uAlpha; uniform float uLight; varying vec2 vUv;',
        'void main() {',
        '  vec2 q = abs(vUv - vec2(0.5, 0.58)) / vec2(0.16, 0.3);',
        '  float r = max(q.x, q.y);',
        '  float glow = (1.0 - smoothstep(0.75, 1.0, r)) + 0.35 * exp(-r * r * 1.6);',
        '  gl_FragColor = vec4(vec3(0.93, 0.95, 1.0) * glow * uLight, uAlpha);',
        '}'].join('\n');
    var pm = new pc.ShaderMaterial({ uniqueName: 'khPreview', vertexGLSL: pvs, fragmentGLSL: pfs, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    pm.blendType = pc.BLEND_NORMAL; pm.depthWrite = false; pm.cull = pc.CULLFACE_NONE;
    pm.setParameter('uAlpha', 1); pm.setParameter('uLight', this.previewLight); pm.update();
    var phw = KH_TUN.halfW * S + 0.03, ph1 = (KH_TUN.top - KH_DOOR.ground) * S + 0.03;
    var pmesh = new pc.Mesh(this.app.graphicsDevice);
    pmesh.setPositions([-phw, -0.05, 0, phw, -0.05, 0, phw, ph1, 0, -phw, ph1, 0]); pmesh.setUvs(0, [1, 0, 0, 0, 0, 1, 1, 1]); pmesh.setIndices([0, 1, 2, 0, 2, 3]); pmesh.update();
    var pe = new pc.Entity('KowtherCorridorEnd');
    pe.addComponent('render', { meshInstances: [new pc.MeshInstance(pmesh, pm)], layers: [this._props.id], castShadows: false });
    pe.setLocalPosition(0, 0, X + 0.02);
    pe.enabled = false;
    root.addChild(pe);
    this._preview = { e: pe, m: pm };
    // doorway mask at the corridor's far end (writes the stencil like xrPortal's mask plane): her room shows there
    if (p && p.portalMaskLayer) {
        var hw = KH_TUN.halfW * S + 0.03, h1 = (KH_TUN.top - KH_DOOR.ground) * S + 0.03;
        var mesh = new pc.Mesh(this.app.graphicsDevice);
        mesh.setPositions([-hw, -0.05, 0, hw, -0.05, 0, hw, h1, 0, -hw, h1, 0]); mesh.setNormals([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]); mesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]); mesh.setIndices([0, 1, 2, 0, 2, 3]); mesh.update();
        var mm = new pc.StandardMaterial();
        mm.depthWrite = false; mm.redWrite = mm.greenWrite = mm.blueWrite = mm.alphaWrite = false; mm.cull = pc.CULLFACE_NONE;
        mm.stencilFront = mm.stencilBack = p.maskStencil; mm.update();
        var me = new pc.Entity('KowtherDoorMask');
        me.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mm)], layers: [p.portalMaskLayer.id], castShadows: false });
        me.setLocalPosition(0, 0, X);
        me.enabled = false;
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
    if (this._mask) this._mask.enabled = true;
    if (this._preview) this._preview.e.enabled = true;
    this._loadRoom();                                           // loads now; shows once you step into the corridor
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
        var plyPlane = -KH_DOOR.plywoodFront * S;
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
        self._room.ready = true;
        self._placeRoom();
        self._roomParams(-1);
    });
    a.on('error', function (err) { console.error('kowtherHome: room failed:', err); });
    this.app.assets.load(a);
    // darkness behind the room (its gaps are dark, not your real room) and the white veil in front of it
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
    // the painted curtains: their own layer between the backdrop and the room scan (the bed etc. stay in front)
    this._curtLayer = mkLayer('KowtherCurtains', true);
    this._buildCurtains();
    this._white = sphere('KowtherWhite', this._veilLayer, [1, 1, 1], pc.BLEND_NORMAL);
};

// a quad on the curtain wall (room coordinates, child of the room), floor to ceiling, crossfading the frames
KowtherHome.prototype._buildCurtains = function () {
    var self = this, W = KH_WALL, dev = this.app.graphicsDevice;
    var P = function (al, y) { return [W.c[0] + W.a[0] * al + W.n[0] * W.off, y, W.c[1] + W.a[1] * al + W.n[1] * W.off]; };
    // image left edge = +a side (seen from the room, +a is to your left)
    var pos = [].concat(P(W.paintL, W.h), P(W.paintR, W.h), P(W.paintR, W.y0), P(W.paintL, W.y0));
    var mesh = new pc.Mesh(dev);
    mesh.setPositions(pos); mesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]); mesh.setIndices([0, 1, 2, 0, 2, 3]); mesh.update();
    var vs = 'attribute vec3 aPosition; attribute vec2 aUv0; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; void main() { vUv = aUv0; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }';
    var fs = [
        'precision highp float;',
        'uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uGain; uniform float uAlpha;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec3 c = mix(texture2D(uA, vUv).rgb, texture2D(uB, vUv).rgb, uMix) * uGain;',
        '  gl_FragColor = vec4(c, uAlpha);',
        '}'
    ].join('\n');
    var m = new pc.ShaderMaterial({ uniqueName: 'khCurtains', vertexGLSL: vs, fragmentGLSL: fs, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.blendType = pc.BLEND_NORMAL; m.depthTest = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uMix', 0); m.setParameter('uGain', 1); m.setParameter('uAlpha', 1);
    m.update();
    this._maskedMats.push(m);
    var e = new pc.Entity('KowtherCurtains');
    e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, m)], layers: [this._curtLayer.id], castShadows: false });
    e.enabled = false;
    this._room.entity.addChild(e);
    var n = Math.max(2, Math.round(this.curtainFrames));
    this._curt = { entity: e, mat: m, tex: [], shown: -1, n: n };
    for (var i = 1; i <= n; i++) (function (i) {
        var a = new pc.Asset('khCurtain' + i, 'texture', { url: self.curtainUrls.replace('{n}', i) }, { mipmaps: true });
        a.ready(function () { self._curt.tex[i - 1] = a.resource; self._curt.shown = -1; });
        self.app.assets.add(a); self.app.assets.load(a);
    })(i);
};

// returns how much of the scan's own curtain wall is hidden (1 = painted frames in front, 0 = scan only)
KowtherHome.prototype._updateCurtains = function (vt, gain) {
    var C = this._curt;
    if (!C) return 1;
    // v6: the scan's curtains stay shut; at "fresh air from the balcony" the painted left curtain takes over (shut),
    // swings open a little, letting light in, and on "you cannot go out" closes back; then the scan takes over again
    var o0 = this.cueCurtainOpen, c1 = this.curtainShutBy, ho = Math.max(this.curtainsHandover, 0.1);
    var alpha = vt < 0 ? 0 : pc.math.clamp((vt - (o0 - 1.2)) / 1.0, 0, 1) * (1 - pc.math.clamp((vt - c1) / ho, 0, 1));
    var visible = ((this._state === 'open' && this._inCorridor) || this._state === 'inside') && !this._ended && !!C.tex[0] && alpha > 0.001;
    C.entity.enabled = visible;
    if (!C.tex[0]) return 0;
    if (!visible) return alpha > 0.001 ? 1 : 0;
    var last = C.n - 1;
    var sm = function (x) { x = pc.math.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    var fo = pc.math.clamp(Math.round(this.curtainOpenTo) - 1, 0, last), o1 = o0 + 1.8, c0 = this.cueCurtainClose;
    var f = last;
    if (vt >= o0 && vt < o1) f = last + (fo - last) * sm((vt - o0) / 1.8);
    else if (vt >= o1 && vt < c0) f = fo + 0.6 * (0.5 - 0.5 * Math.cos((vt - o1) * 2.4));       // breathes in the air
    else if (vt >= c0 && vt < c1) f = (fo + 0.6 * (0.5 - 0.5 * Math.cos((c0 - o1) * 2.4))) + (last - fo - 0.6 * (0.5 - 0.5 * Math.cos((c0 - o1) * 2.4))) * sm((vt - c0) / Math.max(c1 - c0, 0.5));
    f = pc.math.clamp(f, 0, last);
    var i0 = Math.floor(f), i1 = Math.min(last, i0 + 1), k = f - i0;
    k = k * k * (3 - 2 * k);
    var A = C.tex[i0] || C.tex[0], B = C.tex[i1] || A;
    var key = i0 + ':' + i1 + ':' + (A ? 1 : 0) + (B ? 1 : 0);
    if (key !== C.shown) { C.shown = key; C.mat.setParameter('uA', A); C.mat.setParameter('uB', B); }
    C.mat.setParameter('uMix', k);
    C.mat.setParameter('uGain', gain);
    C.mat.setParameter('uAlpha', alpha);
    return alpha;
};

// room placement: you face the curtain wall square on; the corridor's far end is the room's entry spot
KowtherHome.prototype._placeRoom = function () {
    var r = this._room;
    if (!r) return;
    var F = this._frame(), W = KH_WALL;
    var want = Math.atan2(F.f.x, F.f.z), have = Math.atan2(-W.n[0], -W.n[1]);
    var yaw = (want - have) * pc.math.RAD_TO_DEG + this.roomTurn;
    r.entity.setPosition(0, 0, 0);
    r.entity.setEulerAngles(0, yaw, 0);
    var ex = W.c[0] + W.n[0] * KH_EXIT_D + W.a[0] * KH_EXIT_AL, ez = W.c[1] + W.n[1] * KH_EXIT_D + W.a[1] * KH_EXIT_AL;
    var c = r.entity.getWorldTransform().transformVector(new pc.Vec3(ex, 0, ez));
    var target = F.P.clone().add(F.f.clone().mulScalar(this._exitDepth()));
    r.entity.setPosition(target.x - c.x, F.fy, target.z - c.z);
    r.placedAt = F.P.clone();
};

KowtherHome.prototype._roomPoint = function (x, y, z) {
    var r = this._room, v = new pc.Vec3(x, y, z);
    return r ? r.entity.getWorldTransform().transformPoint(v) : v;
};

KowtherHome.prototype._roomCentreW = function () {
    var p = this._roomPoint(KH_ROOM_CENTRE[0], 0, KH_ROOM_CENTRE[1]); p.y = this._frame().fy; return p;
};

// straight ahead in the room (towards the curtain wall), world, flat
KowtherHome.prototype._roomAhead = function () {
    var r = this._room;
    if (!r) return this._frame().f.clone();
    var v = r.entity.getWorldTransform().transformVector(new pc.Vec3(-KH_WALL.n[0], 0, -KH_WALL.n[1])); v.y = 0;
    return v.normalize();
};

KowtherHome.prototype._curtainWorld = function (i) {
    var k = i % (KH_CURTAIN.length / 3);
    return this._roomPoint(KH_CURTAIN[k * 3], KH_CURTAIN[k * 3 + 1], KH_CURTAIN[k * 3 + 2]);
};

KowtherHome.prototype._roomParams = function (vt) {
    var r = this._room, g = r && r.ready && r.entity.gsplat;
    if (!g) return;
    g.setParameter('uGain', this.roomGain); g.setParameter('uWhite', 0);
    g.setParameter('uHide', 1); g.setParameter('uClip', 1);
    g.setParameter('uPol', [0, 0]); g.setParameter('uPolCol', [this.policeColor.r, this.policeColor.g, this.policeColor.b]);
    g.setParameter('uPolK', [this.policeFalloff, this.policeCurtain, this.policeCeiling]);
    g.setParameter('uEyeL', [0, -10, 0]); g.setParameter('uNear', this.nearSeeThrough); g.setParameter('uNearR', this.nearRadius);
};

// ================= walking in =================
KowtherHome.prototype._updateCrossing = function () {
    if (this._state !== 'open' && this._state !== 'inside') return;
    var F = this._frame(), eye = this.entity.getPosition();
    var rel = eye.clone().sub(F.P), depth = rel.dot(F.f), lat = Math.abs(rel.dot(F.r));
    var side = depth > this._exitDepth();
    if (this._prevSide !== undefined && side !== this._prevSide && lat < KH_TUN.halfW * this.houseScale + 0.4) {
        this._inside = side;
        if (side) this._enter();
    }
    this._prevSide = side;
};

KowtherHome.prototype._enter = function () {
    if (this._state === 'open' || this._state === 'closed') { this._state = 'inside'; if (!this._room) this._loadRoom(); if (this._mask) this._mask.enabled = true; if (!this._inCorridor) { this._inCorridor = true; this._corT = this._time; } }
    this._startVoice();
};

KowtherHome.prototype._startVoice = function () {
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

// ================= stencil: the room and everything in it only through the corridor's end, until you are in =================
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

// ================= towers: dark, rising bottom to top, far out in the white =================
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
        '  float edge = smoothstep(0.6, 0.0, uReveal - (vY - uFloor));',
        '  vec3 lin = c * uDark * sh * (1.0 - edge * 0.7);',
        '  gl_FragColor = vec4(pow(lin, vec3(0.4545)), 1.0);',
        '}'
    ].join('\n');
    var m = new pc.ShaderMaterial({ uniqueName: 'kowtherTower', vertexGLSL: vs, fragmentGLSL: fs,
        attributes: { aPosition: pc.SEMANTIC_POSITION, aNormal: pc.SEMANTIC_NORMAL, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.cull = pc.CULLFACE_NONE;
    m.setParameter('uTex', src.diffuseMap || this.app.graphicsDevice.whiteTexture || null);
    m.setParameter('uDark', 0.45);
    m.setParameter('uReveal', 0);
    m.update();
    return m;
};

// v3: fixed to the room (not to where you look): far beyond the left / right curtain
KowtherHome.prototype._towerPos = function (side) {
    var C = this._roomCentreW(), fw = this._roomAhead();
    var ang = -side * this.towerAngle * pc.math.DEG_TO_RAD;          // side -1 = left
    var d = new pc.Vec3(fw.x * Math.cos(ang) + fw.z * Math.sin(ang), 0, -fw.x * Math.sin(ang) + fw.z * Math.cos(ang));
    return { pos: C.clone().add(d.clone().mulScalar(this.towerDistance)), dir: d };
};

KowtherHome.prototype._spawnTower = function (url, side, key) {
    var self = this;
    this['_' + key] = { state: 'loading' };
    this._loadGlb('kh' + key, url, function (a) {
        var e = a.resource.instantiateRenderEntity();
        var F = self._frame(), T = self._towerPos(side);
        var s = self.towerHeight / 0.952;
        e.setLocalScale(s * self.towerThick, s, s * self.towerThick);
        e.setPosition(T.pos.x, F.fy + 0.476 * s, T.pos.z);
        e.setEulerAngles(0, Math.atan2(T.dir.x, T.dir.z) * pc.math.RAD_TO_DEG + 180 + side * 20, 0);
        self.app.root.addChild(e);
        var mats = [];
        e.findComponents('render').forEach(function (r) {
            r.layers = [self._props.id]; r.castShadows = false;
            r.meshInstances.forEach(function (mi) { var m = self._towerMat(mi.material); mi.material = m; mats.push(m); self._maskedMats.push(m); });
        });
        self['_' + key] = { state: 'on', entity: e, mats: mats, floor: F.fy };
    });
};

KowtherHome.prototype._updateTower = function (key, cue, vt, top) {
    var T = this['_' + key];
    if (!T || T.state !== 'on') return;
    var k = pc.math.clamp((vt - cue) / Math.max((top || cue + this.riseTime) - cue, 0.5), 0, 1);
    k = k * (2 - k);                                          // steady, easing into the top as the word comes
    for (var i = 0; i < T.mats.length; i++) { T.mats[i].setParameter('uReveal', k * (this.towerHeight + 0.6)); T.mats[i].setParameter('uFloor', T.floor); }
};

// ================= points of light (GPU only: 10,000 soft glows, slow, kept off your eyes) =================
KowtherHome.prototype._buildMotes = function () {
    var N = Math.max(100, Math.round(this.lightCount)), dev = this.app.graphicsDevice, rnd = OtsFx._rng(123);
    var nc = KH_CURTAIN.length / 3;
    var pos = new Float32Array(N * 12), corner = new Float32Array(N * 8), seed = new Float32Array(N * 16);
    var idx = N * 4 > 65535 ? new Uint32Array(N * 6) : new Uint16Array(N * 6), cc = [-1, -1, 1, -1, 1, 1, -1, 1];
    for (var i = 0; i < N; i++) {
        var k = Math.floor(rnd() * nc), s1 = rnd(), s2 = rnd(), s3 = rnd();
        for (var v = 0; v < 4; v++) {
            var o3 = (i * 4 + v) * 3, o4 = (i * 4 + v) * 4;
            pos[o3] = KH_CURTAIN[k * 3] + (rnd() - 0.5) * 0.15; pos[o3 + 1] = KH_CURTAIN[k * 3 + 1] - rnd() * 1.6; pos[o3 + 2] = KH_CURTAIN[k * 3 + 2];
            if (v > 0) { pos[o3] = pos[i * 12]; pos[o3 + 1] = pos[i * 12 + 1]; pos[o3 + 2] = pos[i * 12 + 2]; }
            seed[o4] = (i + 0.5) / N; seed[o4 + 1] = s1; seed[o4 + 2] = s2; seed[o4 + 3] = s3;
        }
        corner.set(cc, i * 8);
        var b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6);
    }
    var mesh = new pc.Mesh(dev);
    mesh.setPositions(pos); mesh.setUvs(0, corner); mesh.setVertexStream(pc.SEMANTIC_TEXCOORD1, seed, 4); mesh.setIndices(idx);
    mesh.update(pc.PRIMITIVE_TRIANGLES);
    var vs = [
        'attribute vec3 aPosition; attribute vec2 aCorner; attribute vec4 aSeed;',
        'uniform mat4 matrix_model; uniform mat4 matrix_viewProjection;',
        'uniform vec3 uRight; uniform vec3 uUp; uniform float uAge; uniform float uSpan; uniform float uMaxN; uniform float uSize;',
        'uniform float uOpacity; uniform float uSpeed; uniform float uKeep; uniform vec3 uEyeL; uniform vec2 uCen;',
        'varying vec2 vUv; varying float vA;',
        'void main() {',
        '  float i = aSeed.x * uMaxN;',
        // 100 at once, then ten times more every uSpan/2 s: 100 -> 1,000 -> 10,000
        '  float birth = i < 100.0 ? aSeed.y * 1.5 : uSpan * log(i / 100.0) / log(max(uMaxN, 101.0) / 100.0) + aSeed.y * 0.4;',
        '  float age = uAge - birth;',
        '  if (age < 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vA = 0.0; vUv = aCorner; return; }',
        '  float t = age * uSpeed;',
        '  float R = 0.9 + 1.9 * aSeed.z, H = 0.35 + 2.6 * aSeed.w;',
        '  float w = (0.05 + 0.09 * fract(aSeed.y * 7.31)) * (fract(aSeed.z * 13.1) > 0.5 ? 1.0 : -1.0);',
        '  float a0 = atan(aPosition.z - uCen.y, aPosition.x - uCen.x);',
        '  float ang = a0 + w * t;',
        '  vec3 orbit = vec3(uCen.x + cos(ang) * R, H + 0.3 * sin(t * 0.3 + aSeed.y * 20.0), uCen.y + sin(ang) * R);',
        '  float k = smoothstep(0.0, 7.0, t);',                       // leaves the curtain light slowly
        '  vec3 p = mix(aPosition, orbit, k);',
        '  p += 0.07 * vec3(sin(t * 0.6 + aSeed.z * 40.0), sin(t * 0.45 + aSeed.w * 30.0), cos(t * 0.5 + aSeed.y * 50.0));',
        '  vec3 de = p - uEyeL; float dd = length(de);',
        '  if (dd < uKeep) p = uEyeL + de / max(dd, 0.001) * uKeep;',
        '  vec3 wp = (matrix_model * vec4(p, 1.0)).xyz;',
        '  float sz = uSize * (0.6 + 0.8 * fract(aSeed.w * 17.0));',
        '  wp += (uRight * aCorner.x + uUp * aCorner.y) * sz;',
        '  vA = smoothstep(0.0, 2.0, age) * (0.6 + 0.4 * sin(t * 1.3 + aSeed.z * 30.0)) * uOpacity;',
        '  vUv = aCorner;',
        '  gl_Position = matrix_viewProjection * vec4(wp, 1.0);',
        '}'
    ].join('\n');
    var fs = [
        'precision highp float;', 'uniform vec3 uColor;', 'varying vec2 vUv; varying float vA;',
        'void main() {',
        '  float r2 = dot(vUv, vUv);',
        '  float a = (exp(-r2 * 22.0) * 0.9 + exp(-r2 * 4.0) * 0.28) * vA;',   // bright core, feathered glow
        '  if (a < 0.003) discard;',
        '  gl_FragColor = vec4(uColor, a);',
        '}'
    ].join('\n');
    var mat = new pc.ShaderMaterial({ uniqueName: 'kowtherMotes', vertexGLSL: vs, fragmentGLSL: fs,
        attributes: { aPosition: pc.SEMANTIC_POSITION, aCorner: pc.SEMANTIC_TEXCOORD0, aSeed: pc.SEMANTIC_TEXCOORD1 } });
    mat.blendType = pc.BLEND_ADDITIVEALPHA; mat.depthWrite = false; mat.depthTest = false; mat.cull = pc.CULLFACE_NONE; mat.update();
    this._maskedMats.push(mat);
    var mi = new pc.MeshInstance(mesh, mat); mi.cull = false;
    var e = new pc.Entity('KowtherLightPoints');
    e.addComponent('render', { meshInstances: [mi], castShadows: false, layers: [this._props.id] });
    this._room.entity.addChild(e);
    return { entity: e, mat: mat, N: N };
};

KowtherHome.prototype._updateMotes = function (vt) {
    var M = this._motes;
    if (!M) return;
    var span = Math.max(2, this.cueWhite - 3 - this.cueBirds);
    var r = this._room, inv = r.entity.getWorldTransform().clone().invert(), eL = inv.transformPoint(this.entity.getPosition());
    var rr = this.entity.right, uu = this.entity.up, m = M.mat;
    m.setParameter('uRight', [rr.x, rr.y, rr.z]); m.setParameter('uUp', [uu.x, uu.y, uu.z]);
    m.setParameter('uAge', vt - this.cueBirds); m.setParameter('uSpan', span); m.setParameter('uMaxN', M.N);
    m.setParameter('uSize', this.lightSize); m.setParameter('uSpeed', this.lightSpeed); m.setParameter('uKeep', this.lightKeepAway);
    m.setParameter('uEyeL', [eL.x, eL.y, eL.z]); m.setParameter('uCen', [KH_ROOM_CENTRE[0], KH_ROOM_CENTRE[1]]);
    m.setParameter('uColor', [1, 0.97, 0.9]);
    m.setParameter('uOpacity', 1 - pc.math.clamp((vt - this.cueWhite) / 1.5, 0, 1));
};

// ================= starlings (LbFlock from lagan-birds.js) =================
// kind 'white' (old room flock, from the curtains) or 'sky' (the black murmuration out over the white)
KowtherHome.prototype._makeFlock = function (n, sky) {
    if (typeof LbFlock === 'undefined' || typeof LB_DEFAULTS === 'undefined') return null;
    var o = {};
    for (var k in LB_DEFAULTS) o[k] = LB_DEFAULTS[k];
    o.count = n; o.neighbours = 7;
    if (sky) {
        o.spacing = 0.55; o.cruiseSpeed = 6; o.minSpeed = 4; o.maxSpeed = 9; o.speedTime = 1.2;
        o.roostRadius = 9; o.roostPull = 0.9; o.altBand = 3.5; o.altPull = 0.8;
        o.noise = 0.15; o.inertia = 0.7; o.torque = 3.5; o.maxBank = 60;
    } else {
        o.spacing = 0.16; o.cruiseSpeed = 2.2; o.minSpeed = 1.4; o.maxSpeed = 3.4; o.speedTime = 0.8;
        o.roostRadius = 1.4; o.roostPull = 2.2; o.altBand = 0.6; o.altPull = 1.6;
        o.noise = 0.25; o.inertia = 0.6; o.torque = 5.0; o.maxBank = 70;
    }
    return new LbFlock(o);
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

KowtherHome.prototype._skyCentre = function () {
    var C = this._roomCentreW(), fw = this._roomAhead();
    var s = C.clone().add(fw.mulScalar(this.skyDistance)); s.y = this._frame().fy + this.skyHeight;
    return s;
};

KowtherHome.prototype._startFlock = function (kind) {
    var sky = kind === 'black';
    var N = Math.max(50, Math.round(sky ? this.birdCount : 1100));
    var f = this._makeFlock(N, sky);
    if (!f) { console.error('kowtherHome: lagan-birds.js (LbFlock) not loaded'); return null; }
    var F = this._frame(), rc = sky ? this._skyCentre() : this._roomCentreW(), fw = this._roomAhead();
    f.reset(rc.x, sky ? rc.y : F.fy + 2.0, rc.z, fw.x, fw.z);
    var B = { kind: kind, sky: sky, f: f, draw: this._birdMesh(N), acc: 0, prev: new Float32Array(N * 3), alpha: new Float32Array(N), active: sky ? N : 0, t0: this._time, opacity: 1, targets: [], tk: 0, mix2: 0 };
    B.prev.set(f.p);
    return B;
};

KowtherHome.prototype._stepFlock = function (B, dt, color, frozen) {
    var f = B.f, N = f.N, eye = this.entity.getPosition(), F = this._frame();
    var env;
    if (B.sky) { var sc = this._skyCentre(); env = { roost: [sc.x, sc.z], alt: sc.y, guide: null, guideAmt: 0, guideAll: false, avoid: [eye.x, eye.y, eye.z], avoidR: 5, boost: 0 }; }
    else { var rc = this._roomCentreW(); env = { roost: [rc.x, rc.z], alt: F.fy + 1.9, guide: null, guideAmt: 0, guideAll: false, avoid: [eye.x, eye.y, eye.z], avoidR: 0.55, boost: 0 }; }
    var h = 1 / 30;
    B.acc += dt;
    var steps = 0;
    if (frozen) B.acc = 0;
    while (B.acc >= h && steps < 3) {
        B.prev.set(f.p);
        f.step(h, env);
        if (B.kind === 'white') for (var i = Math.floor(B.active); i < N; i++) { var c = this._curtainWorld(i); f.p[i * 3] = c.x; f.p[i * 3 + 1] = c.y; f.p[i * 3 + 2] = c.z; }
        B.acc -= h; steps++;
    }
    if (B.acc > h) B.acc = 0;
    var a = B.acc / h, d = B.draw, pos = d.pos, info = d.info, tk = B.tk, T1 = B.targets[0], T2 = B.targets[1], m2 = B.mix2;
    for (var j = 0; j < N; j++) {
        var j3 = j * 3;
        var x = B.prev[j3] + (f.p[j3] - B.prev[j3]) * a, y = B.prev[j3 + 1] + (f.p[j3 + 1] - B.prev[j3 + 1]) * a, z = B.prev[j3 + 2] + (f.p[j3 + 2] - B.prev[j3 + 2]) * a;
        if (T1 && tk > 0) {
            var tx = T1[j3], ty = T1[j3 + 1], tz = T1[j3 + 2];
            if (T2 && m2 > 0) { tx += (T2[j3] - tx) * m2; ty += (T2[j3 + 1] - ty) * m2; tz += (T2[j3 + 2] - tz) * m2; }
            x += (tx - x) * tk; y += (ty - y) * tk; z += (tz - z) * tk;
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
    m.setParameter('uSize', B.sky ? this.birdSize * (1 - 0.35 * tk) : 0.05); m.setParameter('uTime', this._time);
    m.setParameter('uColor', color); m.setParameter('uOpacity', B.opacity);
};

KowtherHome.prototype._removeFlock = function (B) { if (B && B.draw) B.draw.entity.destroy(); };

// n points spelling text, upright in the sky in front of you (fitted to the width)
KowtherHome.prototype._wordPoints = function (text, n, place) {
    var cw = 1024, ch = 256, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    var c = cv.getContext('2d'); c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle';
    var fpx = 190; c.font = '900 ' + fpx + 'px Arial Black, Arial, sans-serif';
    while (c.measureText(text).width > cw * 0.96 && fpx > 40) { fpx -= 6; c.font = '900 ' + fpx + 'px Arial Black, Arial, sans-serif'; }
    c.fillText(text, cw / 2, ch * 0.52);
    var img = c.getImageData(0, 0, cw, ch).data, pts = [];
    for (var y = 0; y < ch; y += 2) for (var x = 0; x < cw; x += 2) if (img[(y * cw + x) * 4 + 3] > 128) pts.push(x, y);
    var W = this.wordsWidth, out = new Float32Array(n * 3), cnt = pts.length / 2, rnd = OtsFx._rng(5 + text.length);
    for (var i = 0; i < n; i++) {
        var k = Math.floor(rnd() * cnt), px = pts[k * 2] + (rnd() - 0.5) * 2, py = pts[k * 2 + 1] + (rnd() - 0.5) * 2;
        var u = (px / cw - 0.5) * W, v = (0.5 - py / ch) * W * (ch / cw);
        out[i * 3] = place.c.x + place.r.x * u; out[i * 3 + 1] = place.c.y + v; out[i * 3 + 2] = place.c.z + place.r.z * u;
    }
    return out;
};

KowtherHome.prototype._wordPlace = function () {
    var cam = this.entity, F = this._frame();
    var fw = cam.forward.clone(); fw.y = 0; if (fw.lengthSq() < 1e-4) fw.copy(this._roomAhead()); fw.normalize();
    var rt = new pc.Vec3().cross(fw, pc.Vec3.UP).normalize();
    var eye = cam.getPosition(), c = eye.clone().add(fw.clone().mulScalar(this.wordsDistance)); c.y = eye.y + this.wordsDistance * 0.18;
    return { c: c, r: rt };
};

// ================= bags (off until there is a new model) =================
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
    if (this._state === 'off' || this._state === 'done') return;
    this._ensureCam(this._props);
    this._placeHouse();
    this._updateDoorTouch();
    this._updateCrossing();
    // past the front door frame: her room may show at the corridor's end (the dark preview fades away)
    if (!this._inCorridor && (this._state === 'open' || this._state === 'inside')) {
        var Fc = this._frame(), relc = this.entity.getPosition().clone().sub(Fc.P);
        if (this._state === 'inside' || (relc.dot(Fc.f) > 0.08 && Math.abs(relc.dot(Fc.r)) < KH_TUN.halfW * this.houseScale + 0.3)) { this._inCorridor = true; this._corT = this._time; this._startVoice(); }
    }
    if (this._preview && this._preview.e.enabled) {
        var pa = this._inCorridor ? 1 - pc.math.clamp((this._time - this._corT - 0.4) / 1.6, 0, 1) : 1;
        this._preview.m.setParameter('uAlpha', pa); this._preview.m.setParameter('uLight', this.previewLight);
        if (pa <= 0) this._preview.e.enabled = false;
    }
    var r = this._room, seen = (this._state === 'open' && this._inCorridor) || this._state === 'inside';
    if (r && r.ready && r.entity.gsplat) {
        if (r.placedAt && r.placedAt.distance(this._frame().P) > 0.02) this._placeRoom();
        var on = seen && !this._roomOff;
        if (r.entity.gsplat.enabled !== on) r.entity.gsplat.enabled = on;
        if (r.entity.gsplat.lodRangeMin !== 0) { r.entity.gsplat.lodRangeMin = 0; r.entity.gsplat.lodRangeMax = 5; }
    }
    var eye = this.entity.getPosition();
    if (this._back) { this._back.e.enabled = seen && !this._ended; this._back.e.setPosition(eye); }
    // in her room: the corridor becomes the plain brick wall behind you, its doorway a dimmed view of your real room
    if (this._house) {
        var wallOn = this._state === 'inside' && this._inside;
        if (wallOn !== !!this._wallOn) {
            this._wallOn = wallOn;
            if (this._tunnel) this._tunnel.enabled = !wallOn;
            if (this._wall) this._wall.enabled = wallOn;
        }
        if (this._doorDim) this._doorDim.enabled = wallOn && !this._ended;
    }
    // faint see-through around your feet; from the corridor, the room's back wall is not in the way
    if (r && r.ready && r.entity.gsplat) {
        var inv = r.entity.getWorldTransform().clone().invert(), eL = inv.transformPoint(eye), g = r.entity.gsplat;
        g.setParameter('uEyeL', [eL.x, eL.y, eL.z]);
        g.setParameter('uNear', this.nearSeeThrough);
        g.setParameter('uNearR', this.nearRadius);
        g.setParameter('uClip', this._inside ? 0 : 1);
    }
    var vt = this._vt();
    if (vt >= 0) this._story(dt, vt);
    else { var hide = this._updateCurtains(-1, this.roomGain); if (r && r.ready && r.entity.gsplat) r.entity.gsplat.setParameter('uHide', hide); }
    this._applyStencil();
};

KowtherHome.prototype._story = function (dt, vt) {
    var self = this, r = this._room, g = r && r.ready && r.entity.gsplat;
    var white = 0;
    // bags (off unless bagsOn)
    if (this.bagsOn) {
        if (!this._bags && vt >= this.cueBags - 1) this._spawnBags();
        if (vt >= this.cueBagsGo) this._bagsGo();
    }
    // police light (brief): two strong pulses, pause, two weak pulses, pause; in the room, not on your eyes
    var pol = this._policeLevels(vt);
    // points of light out of the curtain light, more and more, then white
    var whiteStart = this.cueWhite - 3;
    if (this.whiteMode === 'birds') {
        if (!this._wFlock && vt >= this.cueBirds) this._wFlock = this._startFlock('white');
        if (this._wFlock && !this._wFlock.gone) {
            var W = this._wFlock, u = pc.math.clamp((vt - this.cueBirds) / Math.max(this.cueWhite - this.cueBirds, 1), 0, 1);
            W.active = W.f.N * (0.02 + 0.98 * u * u);
            this._stepFlock(W, dt, [1, 1, 1]);
            if (vt > this.cueWhite + 1.5) { W.gone = true; this._removeFlock(W); }
        }
    } else if (vt >= this.cueBirds - 0.5 && !this._motesGone && r) {
        if (!this._motes) this._motes = this._buildMotes();
        this._updateMotes(vt);
        if (vt > this.cueWhite + 1.6) { this._motesGone = true; this._motes.entity.destroy(); this._motes = null; }
    }
    if (vt >= this.cueBirds) white = pc.math.clamp((vt - whiteStart) / Math.max(this.cueWhite - whiteStart, 0.5), 0, 1);
    // once all white: the scan is not needed any more (saves the headset for the towers and the birds)
    this._roomOff = vt > this.cueWhite + 0.5;
    // towers, far out in the white
    if (!this._boat && vt >= this.cueBoat - 2) this._spawnTower(this.boatTowerUrl, -1, 'boat');
    if (!this._mosque && vt >= this.cueMosque - 2) this._spawnTower(this.mosqueTowerUrl, 1, 'mosque');
    if (!this._broken) { this._updateTower('boat', this.cueBoat, vt, this.cueBoatTop); this._updateTower('mosque', this.cueMosque, vt, this.cueMosqueTop); }
    // towers evaporate in black; the specks gather into a murmuration in the sky
    if (!this._broken && vt >= this.cueBreak && this._boat && this._boat.state === 'on' && this._mosque && this._mosque.state === 'on') {
        this._broken = true;
        var B = this._bFlock = this._startFlock('black');
        if (B) {
            B.opacity = 0;
            var N = B.f.N, per = Math.max(500, Math.round(this.breakParticles));
            [this._boat, this._mosque].forEach(function (T, ti) {
                var from = OtsFx.samplePoints(T.entity, per, 91 + ti), to = new Float32Array(per * 3);
                for (var i = 0; i < per; i++) { var j = ((i * 7 + ti * 3) % N) * 3; to[i * 3] = B.f.p[j]; to[i * 3 + 1] = B.f.p[j + 1]; to[i * 3 + 2] = B.f.p[j + 2]; }
                OtsFx._showRenders(T.entity, false);
                // v6: a split second of orange embers, then the black
                OtsFx.burst(self.app, { points: from, to: null, scatter: 1.6, rise: 1.2, color: [1.0, 0.42, 0.06], size: self.birdSize * 0.45, duration: 0.9, stagger: 0.25, additive: true, fadeIn: 0.03, fadeOut: 0.6, layer: self._props, stencil: function () { return self._stencil(); }, seed: 195 + ti });
                OtsFx.burst(self.app, { points: from, to: to, color: [0.02, 0.02, 0.03], size: self.birdSize * 0.5, duration: self.breakTime, hold: 0.6, stagger: 0.6, swirl: 2.2, additive: false, fadeIn: 0.05, fadeOut: 1.0, layer: self._props, stencil: function () { return self._stencil(); }, seed: 95 + ti });
                setTimeout(function () { try { T.entity.destroy(); } catch (e) { } }, 1000);
            });
            B.t0 = this._time;
        }
    }
    var endAt = Infinity;
    if (this._bFlock) {
        var BF = this._bFlock, bt = this.breakTime;
        BF.opacity = pc.math.clamp((this._time - BF.t0 - bt * 0.8) / (bt * 0.3), 0, 1);   // birds take over from the specks
        if (vt >= this.cueWords && !BF.targets.length) {
            var place = this._wordPlace();
            BF.targets = [this._wordPoints('NOT SAFE', BF.f.N, place), this._wordPoints(this.sentence || "I DON'T BELONG", BF.f.N, place)];
            BF.tw0 = vt;
        }
        if (BF.targets.length) {
            var w = vt - BF.tw0, h1 = 2.2 + this.wordsHold, h2 = h1 + 2.5, h3 = h2 + this.sentenceHold;
            var sm = function (x) { x = pc.math.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
            BF.tk = w < 2.2 ? sm(w / 2.2) : (w < h3 ? 1 : 1 - sm((w - h3) / 2.5));
            BF.mix2 = sm((w - h1) / 2.5);
            endAt = BF.tw0 + h3 + 2.5;                                     // scattered: fade out
        }
        this._stepFlock(BF, dt, [0.02, 0.02, 0.03], this._time - BF.t0 < bt * 0.85);
    }
    // end: everything fades back to your room, then the footprints come back
    var len = (this._au.duration && isFinite(this._au.duration)) ? this._au.duration : 223.5;
    var fadeStart = Math.max(len - 4, endAt === Infinity ? len - 4 : endAt);
    if (this._bFlock && !this._bFlock.targets.length && vt < this.cueWords + 30) fadeStart = Math.max(fadeStart, this.cueWords + 20);
    var fade = pc.math.clamp((vt - fadeStart) / 4, 0, 1);
    if (fade > 0) {
        white *= 1 - fade;
        if (this._bFlock) this._bFlock.opacity *= 1 - fade;
        if (fade >= 1 && !this._ended) this._finish();
    }
    var hide = this._updateCurtains(vt, this.roomGain * (1 - fade));
    if (g && !this._ended) {
        g.setParameter('uGain', this.roomGain * (1 - fade));
        g.setParameter('uWhite', white);
        g.setParameter('uHide', hide);
        g.setParameter('uPol', pol);
        g.setParameter('uPolCol', [this.policeColor.r, this.policeColor.g, this.policeColor.b]);
        g.setParameter('uPolK', [this.policeFalloff, this.policeCurtain, this.policeCeiling]);
    }
    if (this._white && !this._ended) {
        var eye = this.entity.getPosition();
        this._white.e.enabled = white > 0.001 && this._inside;
        this._white.e.setPosition(eye);
        this._white.m.setParameter('uAlpha', white);
        if (this._back) this._back.e.enabled = this._inside && fade < 1;
        if (this._back) this._back.m.setParameter('uAlpha', 1 - fade);
        if (this._doorDim && fade > 0) this._doorDim.enabled = fade < 1;
    }
};

// all faded: free everything, hand back to the footprints
KowtherHome.prototype._finish = function () {
    this._ended = true;
    this._removeFlock(this._bFlock); this._bFlock = null;
    if (this._motes) { this._motes.entity.destroy(); this._motes = null; }
    var r = this._room;
    if (r) { try { r.entity.destroy(); r.asset.unload(); this.app.assets.remove(r.asset); } catch (e) { } this._room = null; }
    [this._white, this._back].forEach(function (s) { if (s) s.e.enabled = false; });
    if (this._house) this._house.enabled = false;
    if (this._preview) this._preview.e.enabled = false;
    this._mats = [];
    this._inside = false;
    this._state = 'done';
    if (this._og && this._og.chapterEnded) this._og.chapterEnded('home');
};
