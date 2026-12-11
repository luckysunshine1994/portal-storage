// projector-cue.js v3  (Open to Stay, Lagan Test + Arabic twin)  11 Dec 2026
// v3: film starts 6 s before the riots cue (was 1.5), so it is on the wall before Ormeau starts to dissolve.
// v2: several headsets: the first one to reach the cue starts the film; while it plays, every other PLAY is ignored,
//     and headsets no longer send BLACK (one starting Israel's chapter must not cut the film another one started).
// The Murmuration film on the real projector, just before Israel starts talking about the riots.
//
// HEADSET (normal launch link): when Israel's voice reaches (his riots cue - lead) it sends PLAY through ntfy.sh
// (same relay as the Projector Trigger Test, 117 ms there).
//
// PROJECTOR LAPTOP: open the same launch link with ?projector=1 added. The whole story is switched off on that
// laptop; the page is just black. Choose the video file once (it stays on the laptop, nothing is uploaded), click
// once for fullscreen. Black until PLAY, plays the film from the start, black again when it ends.
// Keys on the laptop: F fullscreen, P test play, B black, S show/hide the status line.
var ProjectorCue = pc.createScript('projectorCue');

ProjectorCue.attributes.add('topic', { type: 'string', default: 'ots-projector-k8-4tq7wz', title: 'Relay channel (same on headset and laptop)' });
ProjectorCue.attributes.add('lead', { type: 'number', default: 6, title: 'Start the film this long before his riots cue (s)' });
ProjectorCue.attributes.add('videoUrl', { type: 'string', default: '', title: 'Optional: film URL (empty = choose the file on the laptop)' });

ProjectorCue.prototype.initialize = function () {
    this._projector = /[?&]projector/.test(window.location.search);
    if (this._projector) this._buildScreen();
};

// ---------------- headset side ----------------
ProjectorCue.prototype._send = function (msg) {
    fetch('https://ntfy.sh/' + this.topic, { method: 'POST', body: msg }).catch(function (e) { console.error('projectorCue: send failed', e); });
};

ProjectorCue.prototype.update = function () {
    if (this._projector) return;
    var il = this.entity.script && this.entity.script.israelLibrary;
    if (!il || !il._vt) return;
    var vt = il._vt();
    if (vt < 0) { this._sentPlay = false; return; }
    var at = (typeof il.cueRiot === 'number' ? il.cueRiot : 196.4) - this.lead;
    if (!this._sentPlay && vt >= at && vt < at + 20) { this._sentPlay = true; this._send('PLAY'); }
};

// ---------------- projector laptop side ----------------
ProjectorCue.prototype._buildScreen = function () {
    var self = this, app = this.app;
    // nothing of the story runs on this laptop
    var sc = this.entity.script;
    sc.scripts.forEach(function (s) { if (s !== self) s.enabled = false; });
    app.autoRender = false;
    if (app.graphicsDevice && app.graphicsDevice.canvas) app.graphicsDevice.canvas.style.visibility = 'hidden';

    var screen = document.createElement('div');
    screen.style.cssText = 'position:fixed;inset:0;background:#000;z-index:100000;cursor:none;';
    var video = document.createElement('video');
    video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;visibility:hidden;';
    video.playsInline = true; video.preload = 'auto';
    screen.appendChild(video);
    var status = document.createElement('div');
    status.style.cssText = 'position:fixed;left:16px;bottom:16px;font:16px monospace;color:#aaa;background:rgba(0,0,0,.75);padding:10px 14px;border-radius:6px;z-index:100002;cursor:default;';
    var pick = document.createElement('label');
    pick.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100002;padding:28px 40px;border:3px solid #ffe1a0;border-radius:24px;color:#ffe1a0;font:600 28px sans-serif;cursor:pointer;background:#111;text-align:center;';
    pick.innerHTML = 'Choose the film<br><span style="font-size:18px;opacity:.7">Murmuration v3 1080p25.mp4</span>';
    var input = document.createElement('input'); input.type = 'file'; input.accept = 'video/*'; input.style.display = 'none';
    pick.appendChild(input);
    document.body.appendChild(screen); document.body.appendChild(status); document.body.appendChild(pick);

    var ready = false, fileName = '';
    var log = function (t) { status.textContent = new Date().toLocaleTimeString() + '  ' + t + (fileName ? '   [' + fileName + ']' : '   [no film yet]') + '   F fullscreen  P test  B black  S hide'; };
    var black = function () { video.pause(); try { video.currentTime = 0; } catch (e) { } video.style.visibility = 'hidden'; };
    var play = function () {
        if (!ready) { log('PLAY arrived, but no film chosen'); return; }
        if (!video.paused && !video.ended && video.style.visibility === 'visible') { log('PLAY from another headset: film already playing, carries on'); return; }
        video.currentTime = 0; video.style.visibility = 'visible';
        var p = video.play(); if (p && p.catch) p.catch(function (e) { log('could not play: ' + e.message); });
        log('PLAYING');
    };
    video.addEventListener('ended', function () { black(); log('film ended, black'); });
    var load = function (src, name) { video.src = src; fileName = name; ready = true; pick.style.display = 'none'; black(); log('ready, black, waiting for the cue'); };
    input.addEventListener('change', function () { var f = input.files && input.files[0]; if (f) load(URL.createObjectURL(f), f.name); });
    if (this.videoUrl) load(this.videoUrl, this.videoUrl.split('/').pop());

    screen.addEventListener('click', function () { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); });
    window.addEventListener('keydown', function (e) {
        var k = e.key.toLowerCase();
        if (k === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () { }); else document.exitFullscreen(); }
        else if (k === 'p') play();
        else if (k === 'b') { black(); log('black'); }
        else if (k === 's') status.style.display = status.style.display === 'none' ? '' : 'none';
    });

    // listen on the relay (reconnects by itself)
    var es = new EventSource('https://ntfy.sh/' + this.topic + '/sse');
    es.onopen = function () { log('listening on ' + self.topic); };
    es.onerror = function () { log('relay connection lost, retrying...'); };
    es.onmessage = function (e) {
        var m = ''; try { m = JSON.parse(e.data).message; } catch (err) { }
        if (m === 'PLAY') play();
    };
    this.on('destroy', function () { es.close(); });
    log('connecting...');
};
