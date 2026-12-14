// projector-cue.js v7  (Open to Stay, Lagan Test + Arabic twin)  14 Dec 2026
// v7: each chapter's film starts the moment its voice starts (Israel too: film 4 from his first words); when a visitor
//     starts a new story, the film of the story they just finished is cut at once (no waiting for its last pass).
// v6: two lanes (two projectors). Lane A / Lane B buttons under the start button on each headset, and on the projector
//     laptop's film panel; each remembers its lane. Switching lane needs no reload. ?set=A / ?set=B still works.
// The real projector follows the visitors' stories. Six films, chosen on the projector laptop:
//   1 Hasna painted     loops from her voice (your first step toward the balcony door) until her Gash voice ends
//   2 Tayo painted      loops from stepping through the park gates until the farm starts to dissolve
//   3 Kowther painted   loops while you are inside her home, until her room has gone
//   4 Israel painted    loops from the bookshop until the libraries / schools / universities part is over
//   5 Murmuration       loops whenever nobody is inside a story (I on the laptop: idle on black instead)
//   6 Murmuration slow  (readable tabloid) plays once from `lead` s before "we have seen the riots", then idle again
// When a chapter ends (or the visitor skips it) its painted film is not restarted: it finishes the pass it is on, then
// fades out. Films cross-fade (`fade` s).
//
// HEADSET (normal launch link): tells the laptop through ntfy.sh what its visitor is in:
//   S:<headset id>:<state>   state = 0 | L1..L4 (inside chapter n) | E1..E4 (chapter n over) | M (riots film)
// PROJECTOR LAPTOP: the same launch link with ?projector=1. The story is switched off there.
// One projector, several headsets: the visitor furthest on in the story wins (1 < 2 < 3 < 4 < riots film).
// Keys on the laptop: F fullscreen, C choose films, 1-6 test a film once, I idle Murmuration/black, B black, S status.
// ?set=2 (on the headsets AND that laptop) gives a second, separate projector channel: two setups, one project.
var ProjectorCue = pc.createScript('projectorCue');

ProjectorCue.attributes.add('topic', { type: 'string', default: 'ots-projector-k8-4tq7wz', title: 'Relay channel (same on headset and laptop)' });
ProjectorCue.attributes.add('lead', { type: 'number', default: 6, title: 'Riots film: start this long before his riots cue (s)' });
ProjectorCue.attributes.add('fade', { type: 'number', default: 1.5, title: 'Projector fades (s)' });
ProjectorCue.attributes.add('filmSound', { type: 'boolean', default: false, title: 'Play the films with their sound (off = silent, always allowed to start)' });

var PC_FILMS = ['', '1  Hasna - painted (loops in her story)', '2  Tayo - painted (loops in his story)', '3  Kowther - painted (loops in her story)',
    '4  Israel - painted (loops from the bookshop)', '5  Murmuration (loops when nobody is in a story)', '6  Murmuration slow / tabloid (the riots, plays once)'];
var PC_RANK = { L1: 1, E1: 1, L2: 2, E2: 2, L3: 3, E3: 3, L4: 4, E4: 4, M: 5 };

ProjectorCue.prototype.initialize = function () {
    var q = window.location.search;
    this._projector = /[?&]projector/.test(q);
    var set = /[?&]set=([\w-]+)/.exec(q), lane = null;
    try { lane = window.localStorage.getItem(this._projector ? 'otsLaneProjector' : 'otsLane'); } catch (e) { }
    this._lane = set ? set[1].toUpperCase() : (lane || 'A');
    this._topic = this._laneTopic(this._lane);
    if (this._projector) { this._buildScreen(); return; }
    var id = null;
    try { id = window.localStorage.getItem('otsHeadsetId'); } catch (e) { }
    if (!id) { id = Math.random().toString(36).slice(2, 8); try { window.localStorage.setItem('otsHeadsetId', id); } catch (e) { } }
    this._id = id;
    this._state = null;
    this._sentM = false;
    this._say('0');                                                      // a reloaded headset clears what it said before
    this._lanePicker();
};

ProjectorCue.prototype._laneTopic = function (lane) { return lane === 'A' ? this.topic : this.topic + '-' + lane; };

ProjectorCue.prototype._setLane = function (lane) {
    if (lane === this._lane) return;
    if (!this._projector && this._state && this._state !== '0') {             // tell the old lane's projector this headset left
        fetch('https://ntfy.sh/' + this._topic, { method: 'POST', body: 'S:' + this._id + ':0' }).catch(function () { });
    }
    this._lane = lane; this._topic = this._laneTopic(lane);
    try { window.localStorage.setItem(this._projector ? 'otsLaneProjector' : 'otsLane', lane); } catch (e) { }
    if (!this._projector) { var st = this._state; this._state = null; this._say(st || '0'); }
};

// two buttons under the start button (staff only): which projector this headset belongs to
ProjectorCue.prototype._lanePicker = function () {
    var self = this, box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:50%;bottom:6%;transform:translateX(-50%);z-index:1001;display:flex;gap:18px;font:600 26px sans-serif;';
    var btns = {};
    ['A', 'B'].forEach(function (l) {
        var b = document.createElement('div');
        b.textContent = 'Lane ' + l;
        b.style.cssText = 'padding:14px 30px;border-radius:16px;border:3px solid #ffe1a0;cursor:pointer;user-select:none;';
        b.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); self._setLane(l); paint(); }, true);
        b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); }, true);
        btns[l] = b; box.appendChild(b);
    });
    var paint = function () { Object.keys(btns).forEach(function (l) { var on = l === self._lane; btns[l].style.background = on ? '#ffe1a0' : 'rgba(29,35,41,0.88)'; btns[l].style.color = on ? '#1d2329' : '#ffe1a0'; }); };
    paint();
    document.body.appendChild(box);
    var xr = this.app.xr;
    var vis = function () { box.style.display = xr && xr.active ? 'none' : 'flex'; };
    if (xr) { xr.on('start', vis); xr.on('end', vis); }
    this.on('destroy', function () { if (box.parentNode) box.parentNode.removeChild(box); });
};

// ---------------- headset side ----------------
ProjectorCue.prototype._say = function (st) {
    if (st === this._state) return;
    this._state = st;
    fetch('https://ntfy.sh/' + this._topic, { method: 'POST', body: 'S:' + this._id + ':' + st }).catch(function (e) { console.error('projectorCue: send failed', e); });
};

ProjectorCue.prototype.update = function () {
    if (this._projector) return;
    var s = this.entity.script;
    if (!s) return;
    var g = s.gashSwap, og = s.ormeauGate, kh = s.kowtherHome, il = s.israelLibrary, L = null, st;
    if (g && g._started && !(g._endT !== undefined || g._ended)) L = 'L1';
    if (og && og._farmEndT === undefined && (og._v1On || og._inPark || og._phase === 'park' || og._phase === 'farm')) L = 'L2';
    if (kh && (kh._voiceOn || kh._state === 'inside') && !kh._ended) L = 'L3';
    var fresh = false;
    if (il && il._vt) {
        var vt = il._vt(), riot = (typeof il.cueRiot === 'number' ? il.cueRiot : 196.4) - this.lead;
        var shop = typeof il.cueBookshop === 'number' ? il.cueBookshop : 41.3;
        if (vt < 0) this._sentM = false;
        else if (vt >= 0 && vt < riot) L = 'L4';                    // v7: from his first words
        else if (vt >= riot && vt < riot + 20 && !this._sentM) fresh = true;
    }
    if (L) st = L;
    else if (fresh) { st = 'M'; this._sentM = true; }
    else if (this._state && this._state[0] === 'L') st = 'E' + this._state[1];   // left or finished that story: finish the pass
    else st = this._state || '0';                                         // an ended chapter / the riots film stays said
    this._say(st);
};

// ---------------- projector laptop side ----------------
ProjectorCue.prototype._buildScreen = function () {
    var self = this, app = this.app;
    this.entity.script.scripts.forEach(function (s) { if (s !== self) s.enabled = false; });   // no story on this laptop
    app.autoRender = false;
    if (app.graphicsDevice && app.graphicsDevice.canvas) app.graphicsDevice.canvas.style.visibility = 'hidden';

    var fadeS = Math.max(0.2, this.fade);
    var screen = document.createElement('div');
    screen.style.cssText = 'position:fixed;inset:0;background:#000;z-index:100000;cursor:none;';
    var mkVideo = function () {
        var v = document.createElement('video');
        v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;opacity:0;transition:opacity ' + fadeS + 's linear;';
        v.playsInline = true; v.preload = 'auto'; v.muted = !self.filmSound;
        screen.appendChild(v);
        return v;
    };
    var deck = [mkVideo(), mkVideo()], front = 0;                        // two players so films cross-fade
    var status = document.createElement('div');
    status.style.cssText = 'position:fixed;left:16px;bottom:16px;font:15px monospace;color:#aaa;background:rgba(0,0,0,.75);padding:10px 14px;border-radius:6px;z-index:100002;cursor:default;';

    var films = [null, null, null, null, null, null, null];
    var idleOn = true;                                                    // idle = Murmuration loop (I toggles black)
    var panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100003;padding:24px 30px;border:3px solid #ffe1a0;border-radius:24px;color:#ffe1a0;font:600 19px sans-serif;background:#111;min-width:600px;cursor:default;';
    panel.innerHTML = '<div style="font-size:24px;margin-bottom:12px">Choose the six films</div>';
    var rows = [];
    var paint = function () {
        for (var n = 1; n <= 6; n++) {
            rows[n].txt.innerHTML = PC_FILMS[n] + '<br><span style="font-size:15px;color:' + (films[n] ? '#9f9' : '#f99') + '">' + (films[n] ? films[n].name : 'click to choose the file') + '</span>';
            rows[n].row.style.borderColor = films[n] ? '#7c7' : '#555';
        }
    };
    for (var n = 1; n <= 6; n++) (function (n) {
        var row = document.createElement('label');
        row.style.cssText = 'display:block;margin:8px 0;padding:10px 14px;border:2px solid #555;border-radius:12px;cursor:pointer;';
        var input = document.createElement('input'); input.type = 'file'; input.accept = 'video/*'; input.style.display = 'none';
        input.addEventListener('change', function () {
            var f = input.files && input.files[0];
            if (!f) return;
            if (films[n]) URL.revokeObjectURL(films[n].url);
            films[n] = { url: URL.createObjectURL(f), name: f.name };
            paint();
        });
        row.appendChild(input);
        var txt = document.createElement('span'); row.appendChild(txt);
        rows[n] = { row: row, txt: txt };
        panel.appendChild(row);
    })(n);
    var laneRow = document.createElement('div');
    laneRow.style.cssText = 'margin-top:12px;display:flex;gap:14px;align-items:center;';
    laneRow.innerHTML = '<span>This projector is</span>';
    var laneBtns = {};
    ['A', 'B'].forEach(function (l) {
        var b = document.createElement('div'); b.textContent = 'Lane ' + l;
        b.style.cssText = 'padding:8px 22px;border-radius:12px;border:2px solid #ffe1a0;cursor:pointer;';
        b.addEventListener('click', function (e) { e.stopPropagation(); if (l !== self._lane) { self._setLane(l); connect(); } paintLane(); });
        laneBtns[l] = b; laneRow.appendChild(b);
    });
    var paintLane = function () { Object.keys(laneBtns).forEach(function (l) { var on = l === self._lane; laneBtns[l].style.background = on ? '#ffe1a0' : 'transparent'; laneBtns[l].style.color = on ? '#111' : '#ffe1a0'; }); };
    paintLane();
    panel.appendChild(laneRow);
    var done = document.createElement('div');
    done.style.cssText = 'margin-top:14px;padding:12px;text-align:center;border-radius:12px;background:#ffe1a0;color:#111;cursor:pointer;';
    done.textContent = 'Done: start, and wait for the headsets';
    panel.appendChild(done);
    paint();
    document.body.appendChild(screen); document.body.appendChild(status); document.body.appendChild(panel);

    var cur = 0;                                                          // film number on the wall (0 = black)
    var states = {};                                                      // headset id -> { st, t }
    var finishing = 0, finishingId = null;                                // chapter film finishing its last pass, and whose
    var test = 0, started = false;
    var log = function (t) {
        var have = []; for (var n = 1; n <= 6; n++) have.push(n + (films[n] ? '+' : '-'));
        var hs = Object.keys(states).map(function (k) { return k + ':' + states[k].st; }).join(' ');
        status.textContent = new Date().toLocaleTimeString() + '  LANE ' + self._lane + '  ' + t + '  | wall: ' + (cur || 'black') + '  | headsets: ' + (hs || 'none') +
            '  | films ' + have.join(' ') + '  | idle: ' + (idleOn ? 'Murmuration' : 'black') + '   F C 1-6 I B S';
    };
    window._pcDebug = function () { return { cur: cur, finishing: finishing, states: JSON.parse(JSON.stringify(states)), opacity: deck.map(function (v) { return v.style.opacity; }), loop: deck[front].loop }; };
    var show = function (n, loop) {
        if (n && !films[n]) n = 0;
        if (cur === n && n) { deck[front].loop = loop; return; }
        var old = deck[front];
        old.style.opacity = '0';
        setTimeout(function () { if (old !== deck[front]) old.pause(); }, fadeS * 1000 + 100);
        cur = n;
        if (!n) return;
        front = 1 - front;
        var v = deck[front];
        v.src = films[n].url; v.loop = loop; v.currentTime = 0;
        var p = v.play(); if (p && p.catch) p.catch(function (e) { log('could not play film ' + n + ': ' + e.message + ' (click the screen once)'); });
        requestAnimationFrame(function () { requestAnimationFrame(function () { v.style.opacity = '1'; }); });
    };
    var idle = function () { show(idleOn ? 5 : 0, true); };
    // the visitor furthest on in the story decides
    var decide = function () {
        if (test || !started) return;
        var best = null, bestR = 0, now = Date.now();
        Object.keys(states).forEach(function (k) {
            var s = states[k];
            if (now - s.t > 25 * 60 * 1000) { delete states[k]; return; }
            var r = PC_RANK[s.st] || 0;
            if (r > bestR) { bestR = r; best = { id: k, st: s.st }; }
        });
        if (finishing && (!best || bestR <= finishing)) return;              // an ended chapter finishes its pass first
        if (finishing && bestR > finishing) finishing = 0;
        if (!best) { idle(); return; }
        var st = best.st, n = +st.slice(1);
        if (st === 'M') {
            var mf = films[6] ? 6 : (films[5] ? 5 : 0);                       // no slow version chosen: the Murmuration once
            if (!mf) { delete states[best.id]; decide(); return; }
            if (cur !== mf || deck[front].loop) { cur = -1; show(mf, false); }
            return;
        }
        if (st[0] === 'L') { if (films[n]) show(n, true); else idle(); return; }
        // E: chapter n is over. If its film is on the wall, this pass finishes and then it fades; otherwise nothing to do.
        if (cur === n) { finishing = n; finishingId = best.id; deck[front].loop = false; return; }
        delete states[best.id]; decide();
    };
    deck.forEach(function (v) {
        v.addEventListener('ended', function () {
            if (v !== deck[front]) return;
            var n = cur;
            if (test) test = 0;
            if (finishing === n) { finishing = 0; Object.keys(states).forEach(function (k) { if (states[k].st === 'E' + n) delete states[k]; }); }
            if (n === 6 || n === 5) Object.keys(states).forEach(function (k) { if (states[k].st === 'M') delete states[k]; });
            cur = -1;                                                         // nothing chosen yet: decide afresh
            decide();
            if (cur === -1) idle();
            log('film ' + n + ' finished');
        });
    });

    done.addEventListener('click', function (e) {
        e.stopPropagation(); panel.style.display = 'none'; started = true;
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { });
        decide(); log('waiting for the headsets');
    });
    screen.addEventListener('click', function () { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); });
    window.addEventListener('keydown', function (e) {
        var k = e.key.toLowerCase();
        if (k === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); else document.exitFullscreen(); }
        else if (k >= '1' && k <= '6') { test = +k; show(0, false); setTimeout(function () { show(+k, false); log('test: film ' + k + ' (plays once)'); }, 60); }
        else if (k === 'b') { test = 0; finishing = 0; show(0, false); log('black (the next headset change takes over again)'); }
        else if (k === 'i') { idleOn = !idleOn; test = 0; decide(); log('idle is now ' + (idleOn ? 'Murmuration' : 'black')); }
        else if (k === 'c') { panel.style.display = ''; paint(); }
        else if (k === 's') status.style.display = status.style.display === 'none' ? '' : 'none';
    });
    setInterval(function () { decide(); log('ok'); }, 10000);

    var es = null;
    var onMsg = function (e) {
        var m = ''; try { m = JSON.parse(e.data).message; } catch (err) { }
        var r = /^S:([\w-]+):(0|L[1-4]|E[1-4]|M)$/.exec(m || '');
        if (!r) return;
        if (r[2] === '0') delete states[r[1]]; else states[r[1]] = { st: r[2], t: Date.now() };
        if (finishing && r[1] === finishingId && r[2][0] === 'L') { finishing = 0; finishingId = null; cur = -1; }   // new story: cut the old film now
        decide(); log('headset ' + r[1] + ': ' + r[2]);
    };
    var connect = function () {
        if (es) es.close();
        states = {}; finishing = 0;
        es = new EventSource('https://ntfy.sh/' + self._topic + '/sse');
        es.onopen = function () { log('listening'); };
        es.onerror = function () { log('relay connection lost, retrying...'); };
        es.onmessage = onMsg;
        decide();
    };
    connect();
    this.on('destroy', function () { if (es) es.close(); });
    log('choose the films, then Done');
};
