// story-atmos.js v2  (Open to Stay, Lagan Test)  11 Dec 2026  (v2: Israel atmos = Katya's quieter unedited2)
// Katya's atmos tracks, layered under the story voices. Sits on the same entity as the chapter scripts and
// wraps their voice start, so their own files stay untouched:
//   Tayo:    park atmos with voice 1 (Ormeau Park), farm atmos with voice 2 (Nigeria), same moment.
//   Kowther: atmos starts, her voice follows exactly kowtherLead (2 s) later.
//   Israel:  atmos with his voice, same moment.
// Atmos tracks may run longer than the voices; they just play out. Stopped if the entity is destroyed.
var StoryAtmos = pc.createScript('storyAtmos');
var SA_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/audio/atmos/';

StoryAtmos.attributes.add('tayoParkUrl', { type: 'string', default: SA_GH + 'ATMOS_Tayo_Belfast_Ormeau.mp3', title: 'Tayo: Ormeau Park atmos' });
StoryAtmos.attributes.add('tayoFarmUrl', { type: 'string', default: SA_GH + 'ATMOS_Tayo_Nigeria_02v2_cut.mp3', title: 'Tayo: Nigeria farm atmos' });
StoryAtmos.attributes.add('kowtherUrl', { type: 'string', default: SA_GH + 'ATMOS_Kowther_unedited.mp3', title: 'Kowther atmos' });
StoryAtmos.attributes.add('israelUrl', { type: 'string', default: SA_GH + 'ATMOS_Israel_unedited2.mp3', title: 'Israel atmos' });
StoryAtmos.attributes.add('kowtherLead', { type: 'number', default: 2.0, title: 'Kowther: atmos starts this long before her voice (s)' });
StoryAtmos.attributes.add('volume', { type: 'number', default: 1.0, min: 0, max: 1, title: 'Atmos volume' });

StoryAtmos.prototype.initialize = function () {
    var self = this;
    this._tracks = {};
    ['tayoPark', 'tayoFarm', 'kowther', 'israel'].forEach(function (k) {
        var url = self[k + 'Url'];
        if (!url) return;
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
        if (self._kTimer) clearTimeout(self._kTimer);
    });
};

StoryAtmos.prototype._go = function (k) {
    var au = this._tracks[k];
    if (!au || au._started) return;
    au._started = true;
    au.muted = false; au.currentTime = 0; au.volume = this.volume;
    var p = au.play();
    if (p && p.catch) p.catch(function (e) { console.error('storyAtmos: ' + k + ' could not play:', e); });
};

StoryAtmos.prototype.postInitialize = function () {
    var self = this, s = this.entity.script;
    if (!s) return;
    // Tayo: both voices go through _play(au)
    var og = s.ormeauGate;
    if (og && og._play) {
        var play = og._play;
        og._play = function (au) {
            if (au && au === this._v1) self._go('tayoPark');
            else if (au && au === this._v2) self._go('tayoFarm');
            return play.apply(this, arguments);
        };
    }
    // Kowther: atmos now, her voice kowtherLead later (the story clock starts with her voice, so nothing else moves)
    var kh = s.kowtherHome;
    if (kh && kh._startVoice) {
        var startK = kh._startVoice;
        kh._startVoice = function () {
            var me = this, args = arguments;
            if (this._voiceOn || self._kPending) return;
            if (!self._tracks.kowther || self.kowtherLead <= 0) { self._go('kowther'); return startK.apply(me, args); }
            self._kPending = true;
            self._go('kowther');
            self._kTimer = setTimeout(function () { self._kPending = false; startK.apply(me, args); }, self.kowtherLead * 1000);
        };
    }
    // Israel: atmos with his voice
    var il = s.israelLibrary;
    if (il && il._startVoice) {
        var startI = il._startVoice;
        il._startVoice = function () {
            if (!this._voiceOn) self._go('israel');
            return startI.apply(this, arguments);
        };
    }
};
