// 14 Dec 2026 (d): ormeau-gate v20.
//  - The palm farm is placed from the floor (floor + 1.6 m + farmDrop), not from the eye height of whoever placed the
//    doorway, so it always sits at the same height as the trees (which already stand on the floor).
//  - The launch-page voice loop and its Sound on chip are off (onboardLoopOff): Katya taps the screen herself.
//  - The welcome's green flashes follow the new welcome (Intro_Onboarding.mp3) when that file is the welcome:
//    chapter label on "the first chapter is ready", footprints on "step onto the footmarks" and "return to the footmarks".
window.OG20_APPLY = function (s) {
  var bad = [];
  var re = /var py = p\._lastPortalPos \? p\._lastPortalPos\.y : F\.fy \+ 1\.6;/;
  if (!re.test(s)) bad.push('py'); else s = s.replace(re, "var py = F.fy + 1.6;   // v20: from the floor, not from the eye height of whoever placed the doorway");
  var a = "OrmeauGate.attributes.add('basketSize',";
  if (s.split(a).length !== 2) bad.push('attr'); else s = s.replace(a, function () { return "OrmeauGate.attributes.add('onboardLoopOff', { type: 'boolean', default: true, title: 'No launch-page voice loop (you tap the screen yourself)' });\n" + a; });
  if (s.indexOf('var OG_ONB_CUES') < 0) bad.push('cues');
  s += "\n" + [
"// ---- v20 (14 Dec 2026) ----",
"OrmeauGate.prototype._onbLoop = (function (orig) { return function (on) { if (this.onboardLoopOff) on = false; return orig.call(this, on); }; })(OrmeauGate.prototype._onbLoop);",
"var OG_ONB_CUES_V3 = OG_ONB_CUES.slice();",
"var OG_ONB_CUES_INTRO = [",
"    { at: 15.9, len: 1.8, what: 'chapter' },   // the first chapter is ready for you   (Intro_Onboarding.mp3)",
"    { at: 18.6, len: 2.0, what: 'feet' },      // step onto the footmarks, they'll turn green",
"    { at: 26.1, len: 1.6, what: 'feet' }       // please return to the footmarks",
"];",
"OrmeauGate.prototype._onbXrStart = (function (orig) { return function () {",
"    var src = /Intro_?Onboarding/i.test(this.onboardWelcomeUrl || '') ? OG_ONB_CUES_INTRO : OG_ONB_CUES_V3;",
"    OG_ONB_CUES.length = 0; Array.prototype.push.apply(OG_ONB_CUES, src);",
"    return orig.apply(this, arguments);",
"}; })(OrmeauGate.prototype._onbXrStart);"].join('\n');
  return { ok: !bad.length, bad: bad, src: s.replace(/^\/\/ ormeau-gate\.js v19c/, '// ormeau-gate.js v20 (14 Dec 2026): farm from the floor, no launch loop, cues for the new welcome.\n// ormeau-gate.js v19c') };
};
