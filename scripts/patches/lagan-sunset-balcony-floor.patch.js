// lagan-sunset balcony floor patch (11 Dec 2026): the balcony room's floor is see-through (your real floor shows,
// so nobody trips over anything). Attributes: balconyFloorAlpha (0 = invisible, 1 = solid), balconyFloorBand (m).
window.LS_FLOOR_APPLY = function (src) {
  var bad = [], rep = function (i, a, b) { var n = src.split(a).length - 1; if (n !== 1) { bad.push(i + ':' + n); return; } src = src.replace(a, function () { return b; }); };
  rep(0, "LaganSunset.attributes.add('balconyMesh',",
    "LaganSunset.attributes.add('balconyFloorAlpha', { type: 'number', default: 0.3, min: 0, max: 1, title: 'Balcony floor: how solid (0 = your real floor only, 1 = solid)' });\n" +
    "LaganSunset.attributes.add('balconyFloorBand', { type: 'number', default: 0.15, title: 'Balcony floor: height counted as floor (m)' });\n" +
    "LaganSunset.attributes.add('balconyMesh',");
  rep(1, "'uniform sampler2D uMap; uniform vec3 uTint; uniform vec3 uEye; uniform vec3 uMin; uniform vec3 uMax; uniform float uSrgb; uniform float uBackZ;',",
    "'uniform sampler2D uMap; uniform vec3 uTint; uniform vec3 uEye; uniform vec3 uMin; uniform vec3 uMax; uniform float uSrgb; uniform float uBackZ; uniform float uFloorA; uniform float uFloorY;',");
  rep(2, "'  gl_FragColor = vec4(c * uTint, 1.0);',\n            '}'].join('\\n');\n            inst.findComponents",
    "'  gl_FragColor = vec4(c * uTint, vLocal.y < uFloorY ? uFloorA : 1.0);',\n            '}'].join('\\n');\n            inst.findComponents");
  var u = src.indexOf("uniqueName: 'laganBalconyRoom'"), c = u < 0 ? -1 : src.indexOf("m.cull = pc.CULLFACE_NONE;", u);
  if (c < 0 || c - u > 400) bad.push('3'); else src = src.slice(0, c) + "m.cull = pc.CULLFACE_NONE; m.blendType = pc.BLEND_NORMAL; m.depthWrite = true;" + src.slice(c + "m.cull = pc.CULLFACE_NONE;".length);
  rep(4, "m.setParameter('uBackZ', F.backZ + 0.015);",
    "m.setParameter('uBackZ', F.backZ + 0.015);\n                m.setParameter('uFloorA', self.balconyFloorAlpha); m.setParameter('uFloorY', mn.y + self.balconyFloorBand / F.k);   // see-through floor");
  return { ok: bad.length === 0, bad: bad, src: "// lagan-sunset.js + balcony floor patch (11 Dec 2026): see-through balcony floor (balconyFloorAlpha).\n" + src };
};
