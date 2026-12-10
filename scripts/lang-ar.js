// lang-ar.js v1  (Open to Stay, Arabic twin scene)  10 Dec 2026
// Attach ONLY in the Arabic scene, FIRST in the Camera's script order. It turns every visible English word of the
// experience into Arabic without touching the chapter scripts: text drawn on canvases (chapter labels, arrows,
// footprint signs, the door notes, the starling words) and the launch page buttons. Hasna's two voices are
// PlayCanvas audio assets, so they are swapped here for the Arabic files on GitHub; every other voice is set in the
// Arabic scene's own script attributes.
var LangAr = pc.createScript('langAr');
var LA_GH = 'https://raw.githubusercontent.com/luckysunshine1994/portal-storage/main/audio/arabic/';

LangAr.attributes.add('hasnaLaganUrl', { type: 'string', default: LA_GH + 'Hasna_01_River_Lagan_Belfast_2026-11-25_ar_dubbed.mp3', title: 'Hasna 1 (Lagan), Arabic' });
LangAr.attributes.add('hasnaGashUrl', { type: 'string', default: LA_GH + 'Hasna_02_River_Gash_Sudan_v6_ar_dubbed.mp3', title: 'Hasna 2 (Gash), Arabic' });

var LA_DICT = {
    'previous chapter': 'الفصل السابق',
    'next chapter': 'الفصل التالي',
    'stand here for': 'قف هنا',
    'the next story': 'للقصة التالية',
    'step onto the footprints': 'قف على آثار الأقدام',
    'to begin': 'للبدء',
    'touch the screen here': 'المس الشاشة هنا',
    'touch the screen here to begin': 'المس الشاشة هنا للبدء',
    'sound on': 'الصوت مُفعّل',
    'please note': 'يُرجى الانتباه',
    'this story': 'هذه القصة',
    'speaks about': 'تتحدث عن',
    'racism and fear.': 'العنصرية والخوف.',
    'touch the door': 'المس الباب',
    'to enter,': 'للدخول،',
    'or choose': 'أو اختر',
    'another chapter.': 'فصلاً آخر.',
    'not safe': 'لسنا بأمان',
    "i don't belong": 'لا أنتمي',
    'i don’t belong': 'لا أنتمي',
    'it will happen again': 'سيحدث مجدداً'
};
var LA_ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];

LangAr.tr = function (t) {
    if (typeof t !== 'string' || !t) return t;
    var m = /^(\s*)([^A-Za-z]*?)\s*([A-Za-z].*?)(\s*)$/.exec(t);          // keep any leading emoji / spaces
    if (!m) return t;
    var core = m[3], key = core.toLowerCase(), out = LA_DICT[key];
    if (!out) {
        var c = /^chapter\s+(\d+)$/i.exec(core);
        if (c) out = 'الفصل ' + (LA_ORD[+c[1]] || c[1]);
        var v = /^voice starts in\s+(\d+)\s*s$/i.exec(core);
        if (v) out = 'يبدأ الصوت بعد ' + v[1] + ' ث';
    }
    if (!out) return t;
    return m[1] + (m[2] ? m[2] + ' ' : '') + out + m[4];
};

LangAr.prototype.initialize = function () {
    var self = this, P = CanvasRenderingContext2D.prototype;
    // canvases: translate what is measured and drawn (so the scripts' own fitting still works)
    if (!P._laOrig) {
        P._laOrig = { fillText: P.fillText, strokeText: P.strokeText, measureText: P.measureText };
        P.fillText = function (t) { arguments[0] = LangAr.tr(t); return P._laOrig.fillText.apply(this, arguments); };
        P.strokeText = function (t) { arguments[0] = LangAr.tr(t); return P._laOrig.strokeText.apply(this, arguments); };
        P.measureText = function (t) { arguments[0] = LangAr.tr(t); return P._laOrig.measureText.apply(this, arguments); };
    }
    // page buttons and labels (launch page, sound button, countdown)
    var fix = function (node) {
        if (node.nodeType === 3) { var n = LangAr.tr(node.nodeValue); if (n !== node.nodeValue) node.nodeValue = n; return; }
        if (node.nodeType !== 1 || node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
        for (var c = node.firstChild; c; c = c.nextSibling) fix(c);
    };
    this._mo = new MutationObserver(function (list) {
        list.forEach(function (r) {
            if (r.type === 'characterData') fix(r.target);
            else r.addedNodes.forEach(function (n) { fix(n); });
        });
    });
    this._mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    if (document.body) fix(document.body);
    // Hasna's voices: the Arabic files in place of the English audio assets
    if (window.GashSwap && GashSwap.prototype._makeVoice && !GashSwap.prototype._laWrapped) {
        var mk = GashSwap.prototype._makeVoice;
        GashSwap.prototype._laWrapped = true;
        GashSwap.prototype._makeVoice = function (asset) {
            var au = mk.apply(this, arguments);
            if (au && asset && asset.name) {
                if (/Hasna_01/i.test(asset.name) && self.hasnaLaganUrl) au.src = self.hasnaLaganUrl;
                else if (/Hasna_02/i.test(asset.name) && self.hasnaGashUrl) au.src = self.hasnaGashUrl;
            }
            return au;
        };
    }
    this.on('destroy', function () { if (self._mo) self._mo.disconnect(); });
};
