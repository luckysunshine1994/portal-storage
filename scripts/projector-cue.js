// projector-cue.js v4.1  (Open to Stay, Lagan Test + Arabic twin)  11 Dec 2026  (v4.1: films silent by default so they always start; a film that cannot start goes back to black)
// A film on the real projector at the end of every chapter.
//   1 Hasna:   the moment her Gash voice ends.
//   2 Tayo:    when his Nigerian farm has finished dissolving (after the second voice, not the park).
//   3 Kowther: when her room has gone (after the riots, the towers and the starlings).
//   4 Israel:  the Murmuration film, `lead` seconds before "we have seen the riots" (before Ormeau dissolves).
//
// HEADSET (normal launch link): sends PLAY:n through ntfy.sh at those moments.
// PROJECTOR LAPTOP: the same launch link with ?projector=1 added. The story is switched off on that laptop. Choose the
// four films once at the start (they stay on the laptop, nothing is uploaded), then click for fullscreen.
// One projector, several headsets: a later chapter always wins. While a film plays, a request for the same or an
// earlier chapter is ignored; a request for a later chapter cuts straight to that film. Black before and after.
// Keys on the laptop: F fullscreen, C choose films again, 1-4 test a film, B black, S show/hide the status line.
var ProjectorCue = pc.createScript('projectorCue');

ProjectorCue.attributes.add('topic', { type: 'string', default: 'ots-projector-k8-4tq7wz', title: 'Relay channel (same on headset and laptop)' });
ProjectorCue.attributes.add('lead', { type: 'number', default: 6, title: 'Chapter 4: start the film this long before his riots cue (s)' });
ProjectorCue.attributes.add('filmSound', { type: 'boolean', default: false, title: 'Play the films with their sound (off = silent, always allowed to start)' });
ProjectorCue.attributes.add('videoUrl', { type: 'string', default: '', title: 'Optional: chapter 4 film URL (empty = choose on the laptop)' });

var PC_NAMES = ['', 'Chapter 1 - Hasna', 'Chapter 2 - Tayo', 'Chapter 3 - Kowther', 'Chapter 4 - Israel (Murmuration)'];

ProjectorCue.prototype.initialize = function () {
    this._projector = /[?&]projector/.test(window.location.search);
    this._sent = {};
    if (this._projector) this._buildScreen();
};

// ---------------- headset side ----------------
ProjectorCue.prototype._send = function (n) {
    fetch('https://ntfy.sh/' + this.topic, { method: 'POST', body: 'PLAY:' + n }).catch(function (e) { console.error('projectorCue: send failed', e); });
};

// once per run of each chapter: sends when `now` turns true, re-arms when `rearm` (the chapter is back at its start)
ProjectorCue.prototype._edge = function (n, now, rearm) {
    if (rearm) { this._sent[n] = false; return; }
    if (now && !this._sent[n]) { this._sent[n] = true; this._send(n); }
};

ProjectorCue.prototype.update = function () {
    if (this._projector) return;
    var s = this.entity.script;
    if (!s) return;
    var g = s.gashSwap;                                                  // 1: Hasna's Gash voice has ended
    if (g) this._edge(1, g._endT !== undefined || !!g._ended, g._endT === undefined && !g._ended && !g._gashVoiceOn);
    var og = s.ormeauGate;                                               // 2: the farm has dissolved
    if (og) {
        var fe = og._farmEndT;
        this._edge(2, fe !== undefined && og._time - fe >= Math.max(og.farmEndTime || 0, 0.5), fe === undefined && og._phase !== 'farm');
    }
    var kh = s.kowtherHome;                                              // 3: her room has gone
    if (kh) this._edge(3, !!kh._ended, !kh._ended && !kh._voiceOn);
    var il = s.israelLibrary;                                            // 4: before the riots line
    if (il && il._vt) {
        var vt = il._vt(), at = (typeof il.cueRiot === 'number' ? il.cueRiot : 196.4) - this.lead;
        this._edge(4, vt >= at && vt < at + 20, vt < 0);
    }
};

// ---------------- projector laptop side ----------------
ProjectorCue.prototype._buildScreen = function () {
    var self = this, app = this.app;
    this.entity.script.scripts.forEach(function (s) { if (s !== self) s.enabled = false; });   // no story on this laptop
    app.autoRender = false;
    if (app.graphicsDevice && app.graphicsDevice.canvas) app.graphicsDevice.canvas.style.visibility = 'hidden';

    var screen = document.createElement('div');
    screen.style.cssText = 'position:fixed;inset:0;background:#000;z-index:100000;cursor:none;';
    var video = document.createElement('video');
    video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;visibility:hidden;';
    video.playsInline = true; video.preload = 'auto'; video.muted = !this.filmSound;   // silent films may always start by themselves
    screen.appendChild(video);
    var status = document.createElement('div');
    status.style.cssText = 'position:fixed;left:16px;bottom:16px;font:16px monospace;color:#aaa;background:rgba(0,0,0,.75);padding:10px 14px;border-radius:6px;z-index:100002;cursor:default;';

    // set-up panel: one button per film
    var films = [null, null, null, null, null];
    var panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100003;padding:28px 34px;border:3px solid #ffe1a0;border-radius:24px;color:#ffe1a0;font:600 22px sans-serif;background:#111;min-width:520px;cursor:default;';
    panel.innerHTML = '<div style="font-size:26px;margin-bottom:16px">Choose the four films</div>';
    var rows = [];
    var paint = function () {
        for (var n = 1; n <= 4; n++) {
            rows[n].txt.innerHTML = PC_NAMES[n] + '<br><span style="font-size:16px;color:' + (films[n] ? '#9f9' : '#f99') + '">' + (films[n] ? films[n].name : 'click to choose the file') + '</span>';
            rows[n].row.style.borderColor = films[n] ? '#7c7' : '#555';
        }
    };
    for (var n = 1; n <= 4; n++) (function (n) {
        var row = document.createElement('label');
        row.style.cssText = 'display:block;margin:10px 0;padding:12px 16px;border:2px solid #555;border-radius:12px;cursor:pointer;';
        var input = document.createElement('input'); input.type = 'file'; input.accept = 'video/*'; input.style.display = 'none';
        input.addEventListener('change', function () {
            var f = input.files && input.files[0];
            if (!f) return;
            if (films[n] && films[n].url.indexOf('blob:') === 0) URL.revokeObjectURL(films[n].url);
            films[n] = { url: URL.createObjectURL(f), name: f.name };
            paint();
        });
        row.appendChild(input);
        var txt = document.createElement('span'); row.appendChild(txt);
        rows[n] = { row: row, txt: txt };
        panel.appendChild(row);
    })(n);
    var cur = 0;                                                         // the chapter now on the wall (0 = black)
    var log = function (t) {
        var have = []; for (var n = 1; n <= 4; n++) have.push(n + (films[n] ? '+' : '-'));
        status.textContent = new Date().toLocaleTimeString() + '  ' + t + '   [films ' + have.join(' ') + ']   F fullscreen  C choose  1-4 test  B black  S hide';
    };
    var black = function () { cur = 0; video.pause(); video.removeAttribute('src'); video.load(); video.style.visibility = 'hidden'; };
    var play = function (n, fromHeadset) {
        if (cur && n <= cur) { log('chapter ' + n + ' asked' + (fromHeadset ? ' by a headset' : '') + ', chapter ' + cur + ' is playing: carries on'); return; }
        if (!films[n]) { log('chapter ' + n + ' asked, but its film is not chosen'); return; }
        cur = n;
        video.src = films[n].url; video.currentTime = 0; video.style.visibility = 'visible';
        log('PLAYING chapter ' + n);
        var p = video.play(); if (p && p.catch) p.catch(function (e) { black(); log('could not play chapter ' + n + ': ' + e.message + ' (click the screen once)'); });
    };
    video.addEventListener('ended', function () { var n = cur; black(); log('chapter ' + n + ' ended, black'); });
    var done = document.createElement('div');
    done.style.cssText = 'margin-top:18px;padding:12px;text-align:center;border-radius:12px;background:#ffe1a0;color:#111;cursor:pointer;';
    done.textContent = 'Done: go black and wait for the headsets';
    done.addEventListener('click', function (e) {
        e.stopPropagation(); panel.style.display = 'none'; black(); log('waiting for the headsets');
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { });
    });
    panel.appendChild(done);
    if (this.videoUrl) films[4] = { url: this.videoUrl, name: this.videoUrl.split('/').pop() };
    paint();
    document.body.appendChild(screen); document.body.appendChild(status); document.body.appendChild(panel);

    screen.addEventListener('click', function () { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); });
    window.addEventListener('keydown', function (e) {
        var k = e.key.toLowerCase();
        if (k === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); else document.exitFullscreen(); }
        else if (k >= '1' && k <= '4') { if (cur) black(); play(+k); }
        else if (k === 'b') { black(); log('black'); }
        else if (k === 'c') { panel.style.display = ''; paint(); }
        else if (k === 's') status.style.display = status.style.display === 'none' ? '' : 'none';
    });

    var es = new EventSource('https://ntfy.sh/' + this.topic + '/sse');
    es.onopen = function () { log('listening on ' + self.topic); };
    es.onerror = function () { log('relay connection lost, retrying...'); };
    es.onmessage = function (e) {
        var m = ''; try { m = JSON.parse(e.data).message; } catch (err) { }
        var r = /^PLAY(?::([1-4]))?$/.exec(m || '');
        if (r) play(r[1] ? +r[1] : 4, true);
    };
    this.on('destroy', function () { es.close(); });
    log('connecting...');
};
