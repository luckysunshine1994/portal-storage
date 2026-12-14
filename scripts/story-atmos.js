// story-atmos.js v3  (Open to Stay, Lagan Test + Arabic twin)  14 Dec 2026
// The chapters' sound, two ways (one switch, `mixMode`, per scene):
//  ENGLISH (mixMode on): each chapter plays JD's final mix (voice + music + effects) as its voice. Every chapter's
//    clock is read in voice time: the mix's lead-in (where the voice starts inside the file) is taken off, so every
//    cue still lands on the same words. Tayo's park mix hands over to the farm `tayoParkCut` s before its end.
//    Kowther's mix is set in her own script (voiceUrl + voiceLead).
//  ARABIC (mixMode off): the Arabic voices as before, with JD's music beds (the mixes without speech) under them,
//    started so that the bed's lead-in plays first and the voice comes in where the English voice does.
// Never edits the chapter scripts: it wraps their voice functions from here.
var StoryAtmos = pc.createScript('storyAtmos');
var SA_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/audio/';

StoryAtmos.attributes.add('mixMode', { type: 'boolean', default: false, title: 'Voices are the final mixes (English scene: on)' });
StoryAtmos.attributes.add('mixHasna', { type: 'string', default: SA_GH + 'mix2026dec/1_Hasna_Gash_mix.mp3', title: 'Mix: Hasna (Gash)' });
StoryAtmos.attributes.add('mixTayoPark', { type: 'string', default: SA_GH + 'mix2026dec/2_Tayo_Ormeau_mix.mp3', title: 'Mix: Tayo park' });
StoryAtmos.attributes.add('mixTayoFarm', { type: 'string', default: SA_GH + 'mix2026dec/3_Tayo_Farm_mix.mp3', title: 'Mix: Tayo farm' });
StoryAtmos.attributes.add('mixIsrael', { type: 'string', default: SA_GH + 'mix2026dec/5_Israel_mix.mp3', title: 'Mix: Israel' });
StoryAtmos.attributes.add('hasnaUrl', { type: 'string', default: '', title: 'Bed under Hasna (Gash)' });
StoryAtmos.attributes.add('tayoParkUrl', { type: 'string', default: '', title: 'Bed under Tayo park' });
StoryAtmos.attributes.add('tayoFarmUrl', { type: 'string', default: '', title: 'Bed under Tayo farm' });
StoryAtmos.attributes.add('kowtherUrl', { type: 'string', default: '', title: 'Bed under Kowther' });
StoryAtmos.attributes.add('israelUrl', { type: 'string', default: '', title: 'Bed under Israel' });
StoryAtmos.attributes.add('hasnaLead', { type: 'number', default: 4.40, title: 'Hasna: voice starts this far into the mix (s)' });
StoryAtmos.attributes.add('hasnaBedLead', { type: 'number', default: 4.30, title: 'Hasna: voice comes in this far into the bed (s)' });
StoryAtmos.attributes.add('tayoParkLead', { type: 'number', default: 2.18, title: 'Tayo park: voice starts into mix / bed (s)' });
StoryAtmos.attributes.add('tayoFarmLead', { type: 'number', default: 1.73, title: 'Tayo farm: voice starts into mix / bed (s)' });
StoryAtmos.attributes.add('kowtherLead', { type: 'number', default: 3.60, title: 'Kowther: voice comes in this far into the bed (s)' });
StoryAtmos.attributes.add('israelLead', { type: 'number', default: 1.83, title: 'Israel: voice starts into mix / bed (s)' });
StoryAtmos.attributes.add('tayoParkCut', { type: 'number', default: 10, title: 'Tayo park mix: go to the farm this long before its end (s)' });
StoryAtmos.attributes.add('volume', { type: 'number', default: 1.0, min: 0, max: 1, title: 'Bed volume' });

StoryAtmos.prototype.initialize = function () {
    var self = this;
    this._tracks = {};
    ['hasna', 'tayoPark', 'tayoFarm', 'kowther', 'israel'].forEach(function (k) {
        var url = self[k + 'Url'];
        if (!url || self.mixMode) return;
        var au = new Audio();
        au.crossOrigin = 'anonymous'; au.preload = 'auto'; au.src = url; au.volume = self.volume;
        au.addEventListener('error', function () { console.error('storyAtmos: could not load ' + url); });
        self._tracks[k] = au;
    });
    // headsets only allow sound started from a tap: warm every track up (muted) on the first one, like the voices
    var unlock = function () {
        window.removeEventListener('pointerdown', unlock, true);
        Object.keys(self._tracks).forEach(function (k) {
            var au = self._tracks[k];
            if (au._started) return;
            au.muted = true;
            var p = au.play();
            var stop = function () { if (!au._started) { au.pause(); au.currentTime = 0; } au.muted = false; };
            if (p && p.then) p.then(stop, function () { au.muted = false; }); else stop();
        });
    };
    window.addEventListener('pointerdown', unlock, true);
    this.on('destroy', function () {
        window.removeEventListener('pointerdown', unlock, true);
        Object.keys(self._tracks).forEach(function (k) { var au = self._tracks[k]; au.pause(); au.src = ''; });
        (self._timers || []).forEach(function (t) { clearTimeout(t); });
    });
};

StoryAtmos.prototype._go = function (k, from) {
    var au = this._tracks[k];
    if (!au || au._started) return;
    au._started = true;
    au.muted = false; au.currentTime = from || 0; au.volume = this.volume;
    var p = au.play();
    if (p && p.catch) p.catch(function (e) { console.error('storyAtmos: ' + k + ' could not play:', e); });
};

// a voice-start function that waits `lead` s while the bed plays its lead-in
StoryAtmos.prototype._delayStart = function (obj, fname, key, lead, isOn) {
    var self = this, orig = obj[fname];
    if (!orig) return;
    var pending = false;
    obj[fname] = function () {
        var me = this, args = arguments;
        if (pending || (isOn && isOn.call(me))) return;
        if (!self._tracks[key] || !(lead > 0)) { self._go(key); return orig.apply(me, args); }
        pending = true;
        self._go(key);
        (self._timers = self._timers || []).push(setTimeout(function () { pending = false; orig.apply(me, args); }, lead * 1000));
    };
};

// read a chapter's clock in voice time when its audio is a mix with a lead-in
StoryAtmos.prototype._shiftTime = function (obj, fname, lead) {
    var orig = obj[fname];
    if (!orig || !(lead > 0)) return;
    obj[fname] = function () { var t = orig.apply(this, arguments); return t < 0 ? t : Math.max(0, t - lead); };
};

StoryAtmos.prototype.postInitialize = function () {
    var self = this, s = this.entity.script;
    if (!s) return;
    var g = s.gashSwap, og = s.ormeauGate, kh = s.kowtherHome, il = s.israelLibrary;
    if (this.mixMode) {
        if (g && g._au2 && this.mixHasna) { g._au2.src = this.mixHasna; this._shiftTime(g, '_gashVoiceTime', this.hasnaLead); }
        if (og) {
            if (og._v1 && this.mixTayoPark) {
                og._v1.src = this.mixTayoPark; this._shiftTime(og, '_v1Time', this.tayoParkLead);
                var cut = this.tayoParkCut, lead1 = this.tayoParkLead;
                if (og._v1Length) og._v1Length = function () { var d = this._v1 && this._v1.duration; return (d && isFinite(d)) ? Math.max(1, d - lead1 - cut) : 45.4; };
                // stop the park mix where the farm takes over (the rest is only echo)
                og._v1.addEventListener('timeupdate', function () { var a = og._v1; if (a.duration && isFinite(a.duration) && a.currentTime >= a.duration - cut) a.pause(); });
            }
            if (og._v2 && this.mixTayoFarm) { og._v2.src = this.mixTayoFarm; this._shiftTime(og, '_v2Time', this.tayoFarmLead); }
        }
        if (il && il._au && this.mixIsrael) { il._au.src = this.mixIsrael; this._shiftTime(il, '_vt', this.israelLead); }
        return;
    }
    // ---- beds under the Arabic voices
    if (g && g._startGashVoice) this._delayStart(g, '_startGashVoice', 'hasna', this.hasnaBedLead, function () { return this._gashVoiceOn; });
    if (og && og._play) {
        var play = og._play;
        og._play = function (au) {
            // Tayo's clock starts when the voice is called, so here the bed starts at the voice: its lead-in is skipped
            if (au && au === this._v1) self._go('tayoPark', self.tayoParkLead);
            else if (au && au === this._v2) self._go('tayoFarm', self.tayoFarmLead);
            return play.apply(this, arguments);
        };
    }
    if (kh && kh._startVoice) this._delayStart(kh, '_startVoice', 'kowther', this.kowtherLead, function () { return this._voiceOn; });
    if (il && il._startVoice) this._delayStart(il, '_startVoice', 'israel', this.israelLead, function () { return this._voiceOn; });
};
