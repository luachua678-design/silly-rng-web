/* =====================================================================
   SILLY RNG STUDIO — editor layer/CSS nhân vật (studio.html)
   Nguyên tắc: KHÔNG sửa css/01..05 hay content gốc. Mọi chỉnh sửa lưu thành dữ liệu
   (js/90-studio-data.js) + media (assets/studio/<id>/…); js/90-studio-apply.js áp lại lúc game chạy.
   Di chuyển/xoay/co giãn dùng thuộc tính CSS riêng `translate` / `rotate` / `scale`
   → KHÔNG đè lên @keyframes dùng `transform` của nhân vật.
   Key localStorage mới: 'silly-studio-draft' (bản nháp tự lưu). IndexedDB: 'silly-studio'.
   ===================================================================== */
(function () {
    'use strict';
    var Core = window.StudioCore, IO = window.StudioIO;
    var $ = function (s) { return document.querySelector(s); };
    var DRAFT = 'silly-studio-draft';
    /* Danh sách CSS nhân vật lấy từ manifest tự sinh từ index.html (studio-boot.js / studio-project.js) → css/30-chars-*.css mới tự có mặt */
    var CSS_LINKS = (window.StudioBoot && window.StudioBoot.css) || [];
    var QUICK = ['width', 'height', 'left', 'top', 'right', 'bottom', 'opacity', 'z-index', 'background', 'border-radius', 'border', 'box-shadow',
        'filter', 'mix-blend-mode', 'transform-origin', 'color', 'font-size', 'object-fit'];
    var TRIO = ['translate', 'rotate', 'scale'];
    var DEFAULTS = {
        rect: { position: 'absolute', left: '50%', top: '50%', width: '16px', height: '16px', margin: '-8px 0 0 -8px', background: '#ff3b55', 'border-radius': '3px', 'z-index': '20' },
        circle: { position: 'absolute', left: '50%', top: '50%', width: '16px', height: '16px', margin: '-8px 0 0 -8px', background: '#ff3b55', 'border-radius': '50%', 'z-index': '20' },
        ring: { position: 'absolute', left: '50%', top: '50%', width: '30px', height: '30px', margin: '-15px 0 0 -15px', border: '2px solid #ffd27a', 'border-radius': '50%', 'box-shadow': '0 0 8px #ffd27a', 'z-index': '20' },
        glow: { position: 'absolute', left: '50%', top: '50%', width: '44px', height: '44px', margin: '-22px 0 0 -22px', background: 'radial-gradient(circle, rgba(255,255,255,.9), rgba(255,59,85,.5) 45%, transparent 70%)', 'border-radius': '50%', 'z-index': '20' },
        media: { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', 'object-fit': 'contain', 'z-index': '20' }
    };
    var STAGE_CSS = '<style>html{background:none !important}html,body{margin:0;height:100%;overflow:hidden;background:#10141c}' +
        'html body.bg-grid{background:#10141c linear-gradient(#1b2230 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,#1b2230 1px,transparent 1px) 0 0/20px 20px !important}' +
        'html body.bg-dark{background:#07090d !important}html body.bg-light{background:#e8ecf3 !important}html body.bg-card{background:radial-gradient(circle at 50% 40%,#1c2a44,#0a0f18) !important}' +
        '#zoomwrap{position:absolute;left:0;top:0;transform-origin:0 0}#holder{width:160px;height:160px;display:flex;align-items:center;justify-content:center}' +
        'html.frozen #zoomwrap *{animation:none !important;transition:none !important}</style>';

    if (window.StudioGame) StudioGame.prepare();   // áp thứ tự (STUDIO_ORDER / bản nháp) lên rarities trước khi dựng danh sách
    var chars = (typeof rarities !== 'undefined' ? rarities : []).filter(function (r) { return r && r.content; });
    var byId = {}; chars.forEach(function (c) { byId[c.id] = c; });

    var S = window.Studio = {
        mode: 'studio', cssStamp: 0, cur: null, edits: {}, project: {}, root: null, sel: null, hover: null, selMap: new Map(), elems: [], doc: null, win: null,
        zoom: 4, panX: 0, panY: 0, freeze: true, ctx: 'plain', hist: [], fut: [], urls: {}, drag: null, typing: false,
        anim: { cls: new Set(), list: [], rate: 1, targets: [], ok: new Set() }, mediaMode: 'child', saveT: 0
    };

    /* ---------- tiện ích ---------- */
    var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var r2 = function (n) { return Math.round(n * 100) / 100; };
    var toastT = 0;
    function toast(msg, ms) { var t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(function () { t.style.display = 'none'; }, ms || 2800); }
    function slug(id) { return id.replace(/[^a-z0-9]/gi, '').slice(0, 14); }
    function ensure(id) { id = id || S.cur; return S.edits[id] || (S.edits[id] = { root: null, css: {}, added: [], extra: '' }); }
    var E = function () { return ensure(S.cur); };
    function hasContent(e) {
        return !!e && ((e.added && e.added.length) || (e.extra && e.extra.trim()) ||
            Object.keys(e.css || {}).some(function (k) { return Object.keys(e.css[k]).length; }));
    }
    function exportEdits() {
        var out = {};
        Object.keys(S.edits).forEach(function (id) {
            var e = S.edits[id]; if (!hasContent(e)) return;
            var c = clone(e);
            Object.keys(c.css).forEach(function (k) { if (!Object.keys(c.css[k]).length) delete c.css[k]; });
            if (!c.extra || !c.extra.trim()) delete c.extra;
            out[id] = c;
        });
        return out;
    }
    function dataJs(out) {
        return '/* TỰ SINH bởi studio.html (nút "Lưu vào dự án" / "Tải ZIP"). Đừng sửa tay.\n   Chứa chỉnh sửa layer/CSS/media của từng nhân vật. Được áp bởi js/90-studio-apply.js */\n' +
            'window.STUDIO_EDITS = ' + JSON.stringify(out, null, 1) + ';\n';
    }

    /* ---------- lịch sử / nháp ---------- */
    function snap() { return { id: S.cur, s: JSON.stringify(S.edits[S.cur] || null) }; }
    function pushHist() { S.hist.push(snap()); if (S.hist.length > 200) S.hist.shift(); S.fut.length = 0; }
    function restore(h) {
        if (h.s === 'null') delete S.edits[h.id]; else S.edits[h.id] = JSON.parse(h.s);
        loadChar(h.id, { sel: S.sel ? S.selMap.get(S.sel) : null });
        saveDraftSoon();
    }
    function undo() { if (S.mode === 'game' && window.StudioGame) return StudioGame.undo(); var h = S.hist.pop(); if (!h) return toast('Hết lịch sử'); S.fut.push({ id: h.id, s: JSON.stringify(S.edits[h.id] || null) }); restore(h); }
    function redo() { if (S.mode === 'game' && window.StudioGame) return StudioGame.redo(); var h = S.fut.pop(); if (!h) return toast('Không có gì để làm lại'); S.hist.push({ id: h.id, s: JSON.stringify(S.edits[h.id] || null) }); restore(h); }
    function saveDraftSoon() {
        clearTimeout(S.saveT);
        S.saveT = setTimeout(function () {
            try { if (dirtyEdits()) localStorage.setItem(DRAFT, JSON.stringify(exportEdits())); else localStorage.removeItem(DRAFT); } catch (e) {}
            updateBanner();
        }, 350);
    }
    function dirtyEdits() { return JSON.stringify(exportEdits()) !== JSON.stringify(S.project); }
    function dirty() { return dirtyEdits() || !!(window.StudioGame && StudioGame.dirty()); }
    function updateBanner() {
        var b = $('#banner'), d = dirty();
        b.style.display = d ? 'block' : 'none';
        if (d) b.textContent = 'Có thay đổi CHƯA lưu vào dự án' + (window.StudioGame && StudioGame.dirty() ? ' (gồm thứ tự Bộ Sưu Tập)' : '') + ' — đang giữ ở bản nháp trong trình duyệt. Bấm "💾 Lưu vào dự án" hoặc "⬇ ZIP".';
    }

    /* ---------- stage (iframe cô lập CSS game) ---------- */
    function stageHtml() {
        return '<!doctype html><html><head><meta charset="utf-8">' + CSS_LINKS.map(function (h) { return '<link rel="stylesheet" href="' + h + '?t=' + (S.cssStamp || 0) + '">'; }).join('') +
            STAGE_CSS + '<style id="stu-live"></style></head><body class="bg-' + $('#selBg').value + '"><div id="zoomwrap"><div id="holder"></div></div></body></html>';
    }
    function waitCss(doc) {
        var links = [].slice.call(doc.querySelectorAll('link[rel=stylesheet]'));
        return Promise.race([Promise.all(links.map(function (l) {
            return new Promise(function (res) { if (l.sheet) return res(); l.addEventListener('load', res); l.addEventListener('error', res); });
        })), new Promise(function (res) { setTimeout(res, 8000); })]);
    }
    function initStage() {
        var fr = $('#stage'), doc = fr.contentDocument;
        doc.open(); doc.write(stageHtml()); doc.close();
        S.doc = doc; S.win = fr.contentWindow;
        return waitCss(doc).then(layoutStage);
    }
    function layoutStage() {
        if (!S.doc) return;
        var fr = $('#stage'), z = S.zoom, hw = 160 * z;
        var x = (fr.clientWidth - hw) / 2 + S.panX, y = (fr.clientHeight - hw) / 2 + S.panY;
        S.doc.getElementById('zoomwrap').style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
        $('#zLbl').textContent = Math.round(z * 100) + '%';
    }
    function setFreeze(on, silent) {
        S.freeze = on; S.doc.documentElement.classList.toggle('frozen', on);
        $('#btnFreeze').classList.toggle('on', on);
        if (!silent) toast(on ? 'Đóng băng: thấy bố cục gốc' : 'Đang chạy animation');
    }
    function applyLive() {
        var st = S.doc.getElementById('stu-live'); if (!st) return;
        st.textContent = Core.buildCss((function () { var o = {}; o[S.cur] = E(); return o; })());
    }

    /* ---------- nạp nhân vật ---------- */
    function tok(c) { return c.classList.length ? '.' + [].map.call(c.classList, function (x) { return CSS.escape(x); }).join('.') : c.tagName.toLowerCase(); }
    function computeSel() {
        S.selMap = new Map(); S.elems = [];
        (function walk(el, path) {
            S.selMap.set(el, path); S.elems.push(el);
            [].slice.call(el.children).forEach(function (c, i) {
                var cand = path + ' > ' + tok(c), m = S.doc.querySelectorAll(cand);
                if (!(m.length === 1 && m[0] === c)) cand += ':nth-child(' + (i + 1) + ')';   // trùng (vd .x và .x.y) → định danh theo vị trí
                walk(c, cand);
            });
        })(S.root, E().root);
    }
    function resolveMedia(root) {
        [].forEach.call(root.querySelectorAll('[src^="assets/studio/"]'), function (el) {
            var u = S.urls[el.getAttribute('src')]; if (u) el.src = u;
        });
    }
    function loadChar(id, opt) {
        opt = opt || {};
        var r = byId[id]; if (!r) return;
        var holder = S.doc.getElementById('holder');
        S.cur = id; try { history.replaceState(null, '', '#' + id); } catch (x) {}
        $('#btnPick').textContent = r.name + ' · ' + id;
        var base = r.contentCss || r.content, e = ensure(id);
        var probe = document.createElement('template'); probe.innerHTML = base;
        var pr = probe.content.firstElementChild; if (!pr) { toast('Nhân vật không có HTML'); return; }
        if (!pr.classList.length && !e.rootAdd) e.rootAdd = 'stu-root-' + slug(id);
        holder.innerHTML = S.ctx === 'fighter' ? '<div class="fighter"><div class="e-icon" id="char"></div></div>' : '<div id="char"></div>';
        S.doc.getElementById('char').innerHTML = Core.patchContent(base, e);
        S.root = S.doc.getElementById('char').firstElementChild;
        e.root = '.' + [].map.call(S.root.classList, function (x) { return CSS.escape(x); }).join('.');
        resolveMedia(S.root); computeSel();
        S.anim = { cls: new Set(), list: [], rate: +$('#animRate').value, targets: [], ok: S.anim.ok };
        var want = opt.sel && S.elems.filter(function (el) { return S.selMap.get(el) === opt.sel; })[0];
        S.sel = want || S.root; S.hover = null;
        $('#rawText').value = e.extra || '';
        applyLive(); setFreeze(S.freeze, true);
        renderTree(); renderProps(); renderAnimChips(); layoutStage();
    }

    /* ---------- cây layer ---------- */
    function isAdded(el) { return [].some.call(el.classList, function (c) { return /^stu-/.test(c) && c.indexOf('stu-root-') !== 0; }); }
    function labelOf(el) {
        var t = el.tagName.toLowerCase(), c = [].join.call(el.classList, '.');
        var ic = t === 'img' ? '🖼 ' : t === 'video' ? '🎞 ' : '';
        return ic + (c ? '.' + c : '<' + t + '>');
    }
    function renderTree() {
        var box = $('#tree'), e = E(); box.innerHTML = '';
        S.elems.forEach(function (el, i) {
            var sel = S.selMap.get(el), depth = (sel.match(/ > /g) || []).length, o = e.css[sel] || {};
            var hid = o.display && o.display[0] === 'none';
            var n = Object.keys(o).filter(function (k) { return k !== 'display'; }).length;
            var d = document.createElement('div');
            d.className = 'row' + (el === S.sel ? ' sel' : ''); d.dataset.i = i; d.style.paddingLeft = (6 + depth * 12) + 'px';
            d.innerHTML = '<button class="eye' + (hid ? ' off' : '') + '" data-eye="1" title="Ẩn/hiện">' + (hid ? '🚫' : '👁') + '</button><span class="nm">' + esc(labelOf(el)) + '</span>' +
                (isAdded(el) ? '<span class="tg">mới</span>' : '') + (n ? '<span class="ov">●' + n + '</span>' : '');
            box.appendChild(d);
        });
        $('#treeCount').textContent = S.elems.length + ' layer';
    }
    function select(el) {
        S.sel = el;
        [].forEach.call($('#tree').children, function (d) { d.classList.toggle('sel', S.elems[+d.dataset.i] === el); });
        renderProps();
    }

    /* ---------- biến đổi (translate / rotate / scale) ---------- */
    function getT(sel) {
        var c = E().css[sel] || {};
        var tr = c.translate ? c.translate[0].trim().split(/\s+/).map(parseFloat) : [0, 0];
        var sc = c.scale ? c.scale[0].trim().split(/\s+/).map(parseFloat) : [1, 1];
        var sx = isFinite(sc[0]) ? sc[0] : 1;
        return { tx: tr[0] || 0, ty: tr[1] || 0, rot: c.rotate ? (parseFloat(c.rotate[0]) || 0) : 0, sx: sx, sy: sc.length > 1 && isFinite(sc[1]) ? sc[1] : sx };
    }
    function setT(sel, t) {
        var e = E(), css = e.css[sel] || (e.css[sel] = {});
        if (Math.abs(t.tx) < .005 && Math.abs(t.ty) < .005) delete css.translate; else css.translate = [r2(t.tx) + 'px ' + r2(t.ty) + 'px', 0];
        if (Math.abs(t.rot) < .005) delete css.rotate; else css.rotate = [r2(t.rot) + 'deg', 0];
        if (Math.abs(t.sx - 1) < .0005 && Math.abs(t.sy - 1) < .0005) delete css.scale; else css.scale = [Math.round(t.sx * 1000) / 1000 + ' ' + Math.round(t.sy * 1000) / 1000, 0];
        if (!Object.keys(css).length) delete e.css[sel];
        applyLive();
    }
    function setProp(sel, p, v, imp) {
        var e = E(), css = e.css[sel] || (e.css[sel] = {});
        if (v === '' || v == null) { delete css[p]; if (!Object.keys(css).length) delete e.css[sel]; }
        else css[p] = [v, imp != null ? imp : (css[p] ? css[p][1] : 0)];
        applyLive();
    }

    /* ---------- inspector ---------- */
    function renderProps() {
        var el = S.sel, box = $('#props');
        if (!el || !el.isConnected) { box.innerHTML = '<div class="sec muted">Chọn một layer</div>'; return; }
        var sel = S.selMap.get(el), e = E(), css = e.css[sel] || {}, cs = S.win.getComputedStyle(el), t = getT(sel);
        var hidden = css.display && css.display[0] === 'none', added = isAdded(el);
        var h = '<div class="sec"><div class="path mono">' + esc(sel) + '</div><div class="muted">' + el.offsetWidth + '×' + el.offsetHeight + 'px · position: ' + cs.position + '</div></div>';
        h += '<div class="sec"><h4>Biến đổi (không đè animation gốc)</h4><div class="grid4">' +
            [['tx', 'X', t.tx, 1], ['ty', 'Y', t.ty, 1], ['rot', '↻°', t.rot, 1], ['sx', 'SX', t.sx, .05], ['sy', 'SY', t.sy, .05]].map(function (f) {
                return '<div class="field"><b>' + f[1] + '</b><input type="number" step="' + f[3] + '" data-t="' + f[0] + '" value="' + r2(f[2]) + '"></div>';
            }).join('') + '<button data-act="resetT">Reset</button></div></div>';
        h += '<div class="sec"><h4>CSS</h4>' + QUICK.map(function (p) {
            var o = css[p], v = o ? o[0] : '';
            return '<div class="prow"><label title="' + p + '">' + p + '</label><input class="mono' + (o ? ' ov' : '') + '" data-p="' + p + '" value="' + esc(v) + '" placeholder="' + esc(cs.getPropertyValue(p)) + '">' +
                (o ? '<button data-imp="' + p + '" class="' + (o[1] ? 'imp' : '') + '" title="!important (thắng cả animation)">!</button>' : '<span></span>') + '</div>';
        }).join('') + '</div>';
        var other = Object.keys(css).filter(function (k) { return QUICK.indexOf(k) < 0 && TRIO.indexOf(k) < 0; });
        h += '<div class="sec"><h4>Thuộc tính khác</h4>' + other.map(function (p) {
            return '<div class="prow"><label title="' + p + '">' + p + '</label><input class="mono ov" data-p="' + p + '" value="' + esc(css[p][0]) + '"><button data-del="' + p + '">×</button></div>';
        }).join('') +
            '<div class="prow" style="grid-template-columns:96px 1fr 50px"><input id="npName" class="mono" placeholder="thuộc tính" list="cssprops"><input id="npVal" class="mono" placeholder="giá trị"><button data-act="addProp">Thêm</button></div>' +
            '<datalist id="cssprops"><option>mask-image<option>clip-path<option>animation-duration<option>animation-delay<option>animation-timing-function<option>transform<option>margin<option>padding<option>display<option>position<option>overflow<option>text-shadow<option>backdrop-filter<option>pointer-events<option>letter-spacing<option>line-height</datalist></div>';
        h += '<div class="sec"><h4>Layer</h4><div class="chips">' +
            '<button data-act="hide">' + (hidden ? '👁 Hiện' : '🚫 Ẩn') + '</button><button data-act="zdn">z −</button><button data-act="zup">z +</button>' +
            '<button data-act="resetL">Xóa chỉnh sửa layer này</button>' + (added ? '<button data-act="del">🗑 Xóa layer</button>' : '') +
            '<button data-act="media">🖼 Gán PNG/GIF/MP4 vào layer</button><button data-act="mediaAll">⛶ Thay CẢ nhân vật bằng PNG/GIF/MP4</button></div></div>';
        box.innerHTML = h;
    }
    function onPropsInput(ev) {
        var i = ev.target, sel = S.sel && S.selMap.get(S.sel); if (!sel) return;
        if (i.dataset.t) {
            if (!S.typing) { pushHist(); S.typing = true; }
            var t = getT(sel), v = parseFloat(i.value); if (!isFinite(v)) return;
            t[i.dataset.t] = v; setT(sel, t); saveDraftSoon(); renderTreeMarks();
        }
    }
    function onPropsChange(ev) {
        var i = ev.target, sel = S.sel && S.selMap.get(S.sel); if (!sel) return;
        S.typing = false;
        if (i.dataset.p) { pushHist(); setProp(sel, i.dataset.p, i.value.trim()); saveDraftSoon(); renderProps(); renderTree(); }
    }
    function renderTreeMarks() { /* nhẹ: chỉ cập nhật khi thả */ }
    function onPropsClick(ev) {
        var b = ev.target.closest('button'); if (!b) return;
        var sel = S.sel && S.selMap.get(S.sel); if (!sel) return;
        var css = (E().css[sel] || {});
        if (b.dataset.imp) { pushHist(); css[b.dataset.imp][1] = css[b.dataset.imp][1] ? 0 : 1; applyLive(); saveDraftSoon(); renderProps(); return; }
        if (b.dataset.del) { pushHist(); setProp(sel, b.dataset.del, ''); saveDraftSoon(); renderProps(); renderTree(); return; }
        var a = b.dataset.act; if (!a) return;
        if (a === 'resetT') { pushHist(); setT(sel, { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 }); }
        else if (a === 'addProp') {
            var n = $('#npName').value.trim(), v = $('#npVal').value.trim(); if (!n || !v) return toast('Nhập tên và giá trị');
            pushHist(); setProp(sel, n, v, TRIO.indexOf(n) < 0 && /^(animation|transform|opacity|filter)/.test(n) ? 0 : 0);
        }
        else if (a === 'hide') { pushHist(); var hid = css.display && css.display[0] === 'none'; setProp(sel, 'display', hid ? '' : 'none', 1); }
        else if (a === 'zup' || a === 'zdn') {
            pushHist(); var cs = S.win.getComputedStyle(S.sel), n0 = parseInt(css['z-index'] ? css['z-index'][0] : cs.zIndex) || 0;
            if (cs.position === 'static' && !css.position) setProp(sel, 'position', 'relative');
            setProp(sel, 'z-index', String(n0 + (a === 'zup' ? 1 : -1)));
        }
        else if (a === 'resetL') { pushHist(); delete E().css[sel]; applyLive(); }
        else if (a === 'del') { delLayer(S.sel); return; }
        else if (a === 'media') { pickMedia('child'); return; }
        else if (a === 'mediaAll') { pickMedia('all'); return; }
        saveDraftSoon(); renderProps(); renderTree();
    }

    /* ---------- thêm / xóa layer, media ---------- */
    function nextN() {
        var m = 0; E().added.forEach(function (a) { var x = /-(\d+)$/.exec(a.cls); if (x) m = Math.max(m, +x[1]); }); return m + 1;
    }
    function addLayerRec(spec, parentEl, kind) {
        var e = E(), parentSel = S.selMap.get(parentEl), cls = 'stu-' + slug(S.cur) + '-' + nextN();
        e.added.push({ cls: cls, tag: spec.tag || 'div', parent: parentSel, src: spec.src, name: spec.name });
        var sel = parentSel + ' > .' + cls, d = DEFAULTS[kind], css = e.css[sel] = {};
        Object.keys(d).forEach(function (k) { css[k] = [d[k], 0]; });
        return sel;
    }
    function addShape(kind) {
        pushHist(); var sel = addLayerRec({ tag: 'div' }, S.sel || S.root, kind);
        saveDraftSoon(); loadChar(S.cur, { sel: sel });
    }
    function delLayer(el) {
        var sel = S.selMap.get(el), e = E(); pushHist();
        e.added = e.added.filter(function (a) { var full = a.parent + ' > .' + a.cls; return !(full === sel || full.indexOf(sel + ' ') === 0); });
        Object.keys(e.css).forEach(function (k) { if (k === sel || k.indexOf(sel + ' ') === 0) delete e.css[k]; });
        saveDraftSoon(); loadChar(S.cur, { sel: sel.slice(0, sel.lastIndexOf(' > ')) });
    }
    function pickMedia(mode) { S.mediaMode = mode; var f = $('#fileMedia'); f.value = ''; f.click(); }
    function uniqueName(name) {
        var safe = name.replace(/[^\w.\-]+/g, '_'), used = E().added.map(function (a) { return a.src; }), i = 1, cand = safe;
        while (used.indexOf('assets/studio/' + S.cur + '/' + cand) >= 0) cand = (i++) + '_' + safe;
        return cand;
    }
    function onMediaFile(ev) {
        var f = ev.target.files[0]; if (!f) return;
        var isVid = /^video\//.test(f.type) || /\.(mp4|webm|mov)$/i.test(f.name), safe = uniqueName(f.name), key = S.cur + '/' + safe, path = 'assets/studio/' + key;
        IO.putMedia(key, f).then(function () {
            S.urls[path] = URL.createObjectURL(f);
            pushHist();
            var all = S.mediaMode === 'all', parent = all ? S.root : (S.sel || S.root);
            var sel = addLayerRec({ tag: isVid ? 'video' : 'img', src: path, name: f.name }, parent, 'media');
            if (all) {
                var rs = S.selMap.get(S.root), e = E();
                [].forEach.call(S.root.children, function (c) { var cs = S.selMap.get(c); (e.css[cs] || (e.css[cs] = {})).display = ['none', 1]; });
            }
            saveDraftSoon(); loadChar(S.cur, { sel: sel });
            toast((isVid ? 'Video' : 'Ảnh') + ' đã thêm: ' + f.name + (all ? ' (đã ẩn các layer CSS gốc)' : ''));
        });
    }

    /* ---------- overlay & thao tác chuột ---------- */
    var cap = $('#capture'), selBox = $('#sel'), hovBox = $('#hover');
    function pt(e) { var r = cap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function boxOf(el, box) {
        if (!el || !el.isConnected) { box.style.display = 'none'; return null; }
        var r = el.getBoundingClientRect();
        if (r.width <= 0 && r.height <= 0) { box.style.display = 'none'; return null; }
        box.style.display = 'block'; box.style.left = r.left + 'px'; box.style.top = r.top + 'px';
        box.style.width = Math.max(r.width, 4) + 'px'; box.style.height = Math.max(r.height, 4) + 'px';
        return r;
    }
    function draw() { if (!S.doc) return; boxOf(S.sel, selBox); boxOf(S.hover, hovBox); }
    function pick(p, cycle) {
        var hits = [];
        S.elems.forEach(function (el) {
            var r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return;
            if (p.x < r.left || p.x > r.right || p.y < r.top || p.y > r.bottom) return;
            var cs = S.win.getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.02) return;
            hits.push({ el: el, a: r.width * r.height });
        });
        hits.sort(function (a, b) { return a.a - b.a; });
        if (!hits.length) return null;
        if (cycle && S.sel) { var i = hits.map(function (h) { return h.el; }).indexOf(S.sel); return hits[(i + 1) % hits.length].el; }
        return hits[0].el;
    }
    function startT(kind, p, h) {
        var sel = S.selMap.get(S.sel), r = S.sel.getBoundingClientRect();
        pushHist();
        S.drag = { type: kind, p0: p, t0: getT(sel), sel: sel, h: h, c: { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
    }
    cap.addEventListener('pointerdown', function (e) {
        if (!S.doc || e.button > 1) return;
        cap.setPointerCapture(e.pointerId);
        var p = pt(e), h = e.target.dataset && e.target.dataset.h;
        if (h && S.sel) return startT(h === 'rot' ? 'rot' : 'scale', p, h);
        if (e.target === selBox && S.sel && !e.altKey) return startT('move', p);
        var el = pick(p, e.altKey);
        if (el) { select(el); startT('move', p); }
        else S.drag = { type: 'pan', p0: p, px: S.panX, py: S.panY };
    });
    cap.addEventListener('pointermove', function (e) {
        var p = pt(e), d = S.drag;
        if (!d) { // hover thô
            S.hover = null; return;
        }
        if (d.type === 'pan') { S.panX = d.px + (p.x - d.p0.x); S.panY = d.py + (p.y - d.p0.y); return layoutStage(); }
        var t = { tx: d.t0.tx, ty: d.t0.ty, rot: d.t0.rot, sx: d.t0.sx, sy: d.t0.sy };
        var dot = function (a, b) { return a.x * b.x + a.y * b.y; };
        if (d.type === 'move') {
            var dx = (p.x - d.p0.x) / S.zoom, dy = (p.y - d.p0.y) / S.zoom;
            if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
            t.tx += dx; t.ty += dy;
        } else if (d.type === 'rot') {
            var a1 = Math.atan2(p.y - d.c.y, p.x - d.c.x) * 180 / Math.PI, a0 = Math.atan2(d.p0.y - d.c.y, d.p0.x - d.c.x) * 180 / Math.PI;
            t.rot = d.t0.rot + (a1 - a0); if (e.shiftKey) t.rot = Math.round(t.rot / 15) * 15;
        } else if (d.type === 'scale') {
            var v0 = { x: d.p0.x - d.c.x, y: d.p0.y - d.c.y }, v = { x: p.x - d.c.x, y: p.y - d.c.y }, th = d.t0.rot * Math.PI / 180;
            var ex = { x: Math.cos(th), y: Math.sin(th) }, ey = { x: -Math.sin(th), y: Math.cos(th) }, k;
            if (d.h.length === 2) { k = Math.hypot(v.x, v.y) / Math.max(1, Math.hypot(v0.x, v0.y)); t.sx = d.t0.sx * k; t.sy = d.t0.sy * k; }
            else if (d.h === 'e' || d.h === 'w') { k = Math.abs(dot(v, ex)) / Math.max(1, Math.abs(dot(v0, ex))); t.sx = d.t0.sx * k; }
            else { k = Math.abs(dot(v, ey)) / Math.max(1, Math.abs(dot(v0, ey))); t.sy = d.t0.sy * k; }
            t.sx = Math.max(.02, t.sx); t.sy = Math.max(.02, t.sy);
        }
        setT(d.sel, t);
    });
    function endDrag() { if (!S.drag) return; var was = S.drag.type; S.drag = null; if (was !== 'pan') { saveDraftSoon(); renderProps(); renderTree(); } }
    cap.addEventListener('pointerup', endDrag); cap.addEventListener('pointercancel', endDrag);
    cap.addEventListener('wheel', function (e) { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    function zoomBy(k) { S.zoom = Math.max(.5, Math.min(24, S.zoom * k)); layoutStage(); }

    $('#tree').addEventListener('click', function (e) {
        var row = e.target.closest('.row'); if (!row) return;
        var el = S.elems[+row.dataset.i];
        if (e.target.closest('[data-eye]')) {
            var sel = S.selMap.get(el), css = E().css[sel] || {}, hid = css.display && css.display[0] === 'none';
            pushHist(); setProp(sel, 'display', hid ? '' : 'none', 1); saveDraftSoon(); renderTree(); renderProps(); return;
        }
        select(el);
    });
    $('#tree').addEventListener('mouseover', function (e) { var row = e.target.closest('.row'); S.hover = row ? S.elems[+row.dataset.i] : null; });
    $('#tree').addEventListener('mouseleave', function () { S.hover = null; });
    $('#props').addEventListener('input', onPropsInput);
    $('#props').addEventListener('change', onPropsChange);
    $('#props').addEventListener('click', onPropsClick);
    $('#fileMedia').addEventListener('change', onMediaFile);
    document.querySelectorAll('[data-add]').forEach(function (b) { b.addEventListener('click', function () { addShape(b.dataset.add); }); });
    $('#btnMedia').addEventListener('click', function () { pickMedia('child'); });

    document.addEventListener('keydown', function (e) {
        var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
        var k = e.key, ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && (k === 'z' || k === 'Z')) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
        if (ctrl && (k === 'y' || k === 'Y')) { e.preventDefault(); redo(); return; }
        if (S.mode === 'game' || !S.sel) return;
        var sel = S.selMap.get(S.sel);
        if (k === 'Delete' && isAdded(S.sel)) { e.preventDefault(); delLayer(S.sel); return; }
        var step = e.shiftKey ? 10 : 1, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
        if (mv) { e.preventDefault(); pushHist(); var t = getT(sel); t.tx += mv[0]; t.ty += mv[1]; setT(sel, t); saveDraftSoon(); renderProps(); }
    });

    /* ---------- animation ---------- */
    function candidates() {
        var set = new Set(), id = S.cur, tbl = window.BattleSkills && BattleSkills._table;
        if (tbl) Object.keys(tbl).forEach(function (k) {
            if (k.slice(k.indexOf('|') + 1) !== id) return;
            tbl[k].forEach(function (fn) {
                var src = fn.toString(), re = /['"`]([A-Za-z][\w-]*(?:active|cast|skill|ultimate|awaken)[\w-]*)['"`]/g, m;
                while ((m = re.exec(src))) if (m[1].indexOf('-') > 0 && !/\s/.test(m[1])) set.add(m[1]);
                /* class bật/tắt qua classList.add/remove/toggle(...) dù tên không chứa active/cast/skill... (vd sasuke-hebi-nagashi) */
                var rcl = /classList\.(?:add|remove|toggle)\(([^)]*)\)/g, mc, rt = /['"`]([A-Za-z][\w]*-[\w-]+)['"`]/g, mt;
                while ((mc = rcl.exec(src))) { rt.lastIndex = 0; while ((mt = rt.exec(mc[1]))) set.add(mt[1]); }
            });
        });
        try { // đọc CSS (bị trình duyệt chặn khi chạy file:// → bỏ qua; chạy trên http/APK thì có)
            var rc = S.root.classList[0];
            for (var s = 0; s < S.doc.styleSheets.length; s++) {
                var rules; try { rules = S.doc.styleSheets[s].cssRules; } catch (x) { continue; }
                for (var i = 0; i < rules.length; i++) {
                    var st = rules[i].selectorText; if (!st || st.indexOf(rc) < 0) continue;
                    var re2 = /\.([\w-]*(?:active|cast|skill|ultimate|awaken)[\w-]*)/g, m2;
                    while ((m2 = re2.exec(st))) set.add(m2[1]);
                }
            }
        } catch (e) {}
        S.anim.cls.forEach(function (c) { set.add(c); });
        return Array.from(set);
    }
    function renderAnimChips() {
        var box = $('#animChips'), list = candidates();
        box.innerHTML = list.length ? list.map(function (c) {
            return '<button data-cls="' + esc(c) + '" class="' + (S.anim.cls.has(c) ? 'on' : '') + '">' + esc(c) + (S.anim.ok.has(S.cur + '|' + c) ? ' <span class="ck">✓</span>' : '') + '</button>';
        }).join('') + '<button data-replay="1">↻ Chạy lại</button><button data-clear="1">Tắt hết</button>' : '<span class="muted">Chưa tìm thấy class kích hoạt trong code skill. Gõ tay vào ô bên dưới (vd <b>' + esc((S.root.classList[0] || 'x').split('-')[0]) + '-active-skill</b>).</span>';
        renderAnimInfo();
    }
    function collectAnims() {
        S.anim.list = S.root.getAnimations({ subtree: true });
        S.anim.list.forEach(function (a) { a.playbackRate = S.anim.rate; });
        var fin = S.anim.list.filter(function (a) { var t = a.effect.getComputedTiming(); return isFinite(t.endTime); });
        var max = fin.reduce(function (m, a) { return Math.max(m, a.effect.getComputedTiming().endTime); }, 0);
        $('#animSlider').max = Math.max(100, Math.round(max || 1500));
        renderAnimInfo();
    }
    function renderAnimInfo() {
        var box = $('#animList'), L = S.root ? S.root.getAnimations({ subtree: true }) : [];
        S.anim.targets = L.map(function (a) { return a.effect.target; });
        $('#animInfo').textContent = L.length + ' animation đang chạy · class: ' + (Array.from(S.anim.cls).join(', ') || '—');
        box.innerHTML = L.slice(0, 14).map(function (a, i) {
            var t = a.effect.getComputedTiming();
            return '<a href="#" data-ai="' + i + '" style="color:#8fb7ff;margin-right:10px">' + esc(a.animationName || 'anim') + ' · ' + (isFinite(t.endTime) ? Math.round(t.endTime) + 'ms' : '∞') + '</a>';
        }).join('');
    }
    function activate(cls) {
        var root = S.root;
        if (root.classList.contains(cls)) { root.classList.remove(cls); S.anim.cls.delete(cls); }
        else {
            if (S.freeze) setFreeze(false, true);
            root.classList.add(cls); S.anim.cls.add(cls);
            requestAnimationFrame(function () {
                collectAnims();
                var any = S.root.getAnimations({ subtree: true }).length > 0;
                if (any) S.anim.ok.add(S.cur + '|' + cls); else toast('Class "' + cls + '" không tạo animation nào trên nhân vật này');
                renderAnimChips();
            });
        }
        renderAnimChips();
    }
    $('#animChips').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.cls) return activate(b.dataset.cls);
        if (b.dataset.clear) { S.anim.cls.forEach(function (c) { S.root.classList.remove(c); }); S.anim.cls.clear(); S.anim.list = []; renderAnimChips(); }
        if (b.dataset.replay) {
            var cl = Array.from(S.anim.cls); cl.forEach(function (c) { S.root.classList.remove(c); }); void S.root.offsetWidth;
            cl.forEach(function (c) { S.root.classList.add(c); }); requestAnimationFrame(collectAnims);
        }
    });
    $('#animAdd').addEventListener('click', function () { var v = $('#animCustom').value.trim(); if (v) activate(v); });
    $('#animList').addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (!a) return; e.preventDefault();
        var t = S.anim.targets[+a.dataset.ai]; if (t && S.selMap.has(t)) select(t);
    });
    $('#animPause').addEventListener('click', function () { S.anim.list.forEach(function (a) { a.pause(); }); });
    $('#animPlay').addEventListener('click', function () { S.anim.list.forEach(function (a) { a.playbackRate = S.anim.rate; a.play(); }); });
    $('#animRate').addEventListener('change', function () { S.anim.rate = +$('#animRate').value; S.anim.list.forEach(function (a) { a.playbackRate = S.anim.rate; }); });
    $('#animSlider').addEventListener('input', function () { var v = +$('#animSlider').value; S.anim.list.forEach(function (a) { a.pause(); a.currentTime = v; }); });
    function animTick() {
        var L = S.anim.list; if (!L.length) { $('#animTime').textContent = '—'; return; }
        var a = L.filter(function (x) { return isFinite(x.effect.getComputedTiming().endTime); })[0] || L[0];
        if (a.playState === 'running') $('#animSlider').value = Math.min(+$('#animSlider').max, a.currentTime || 0);
        $('#animTime').textContent = Math.round(a.currentTime || 0) + ' / ' + $('#animSlider').max + ' ms';
    }

    /* ---------- thanh trên cùng ---------- */
    $('#zIn').onclick = function () { zoomBy(1.25); }; $('#zOut').onclick = function () { zoomBy(.8); };
    $('#zFit').onclick = function () { S.panX = S.panY = 0; layoutStage(); };
    $('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
    $('#btnFreeze').onclick = function () { setFreeze(!S.freeze); };
    $('#selBg').onchange = function () { S.doc.body.className = 'bg-' + $('#selBg').value; };
    $('#selCtx').onchange = function () { S.ctx = $('#selCtx').value; loadChar(S.cur, { sel: S.sel && S.selMap.get(S.sel) }); };
    $('#tabProps').onclick = function () { $('#props').style.display = ''; $('#raw').style.display = 'none'; $('#tabProps').classList.add('on'); $('#tabRaw').classList.remove('on'); };
    $('#tabRaw').onclick = function () { $('#props').style.display = 'none'; $('#raw').style.display = ''; $('#tabRaw').classList.add('on'); $('#tabProps').classList.remove('on'); };
    $('#rawText').addEventListener('change', function () { pushHist(); E().extra = $('#rawText').value; applyLive(); saveDraftSoon(); });
    window.addEventListener('resize', layoutStage);

    /* chọn nhân vật */
    function renderPicker() {
        var q = $('#pSearch').value.trim().toLowerCase(), box = $('#plist');
        var list = chars.filter(function (c) { return !q || c.id.toLowerCase().indexOf(q) >= 0 || String(c.name).toLowerCase().indexOf(q) >= 0; }).slice(0, 300);
        box.innerHTML = list.map(function (c) {
            return '<div data-id="' + esc(c.id) + '">' + (hasContent(S.edits[c.id]) ? '<span class="dot">●</span>' : '') + '<span>' + esc(c.name) + '</span><span class="cl">' + esc(c.id) + ' · ' + esc((c.class || '').replace('c_', '')) + '</span></div>';
        }).join('') || '<div class="muted">Không có</div>';
    }
    $('#btnPick').onclick = function (e) {
        S.pickCb = null;
        var p = $('#picker'), r = e.currentTarget.getBoundingClientRect();
        p.style.left = r.left + 'px'; p.style.top = (r.bottom + 4) + 'px'; p.style.display = 'flex'; $('#pSearch').value = ''; renderPicker(); $('#pSearch').focus();
        e.stopPropagation();
    };
    $('#pSearch').addEventListener('input', renderPicker);
    function chosen(id) { $('#picker').style.display = 'none'; var cb = S.pickCb; S.pickCb = null; if (cb) cb(id); else loadChar(id); }
    $('#pSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = $('#plist div[data-id]'); if (f) chosen(f.dataset.id); } });
    $('#plist').addEventListener('click', function (e) { var d = e.target.closest('div[data-id]'); if (!d) return; chosen(d.dataset.id); });
    /* mở bảng chọn ở chế độ "chọn mục tiêu" (dùng cho Cửa sổ game: Đặt SAU/TRƯỚC…) */
    S.pickChar = function (cb, anchor) {
        S.pickCb = cb; var p = $('#picker'), r = anchor.getBoundingClientRect();
        p.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 350)) + 'px'; p.style.top = (r.bottom + 4) + 'px'; p.style.display = 'flex';
        $('#pSearch').value = ''; renderPicker(); $('#pSearch').focus();
    };
    document.addEventListener('click', function (e) {
        if (!e.target.closest('#picker')) $('#picker').style.display = 'none';
        if (!e.target.closest('#menu') && e.target.id !== 'btnMenu') $('#menu').style.display = 'none';
    });
    $('#btnMenu').onclick = function (e) { var m = $('#menu'); m.style.display = m.style.display === 'flex' ? 'none' : 'flex'; e.stopPropagation(); };

    /* ---------- lưu / xuất ---------- */
    async function collectFiles() {
        var out = exportEdits(), files = [], missing = [], enc = new TextEncoder(), seen = {};
        files.push({ name: 'js/90-studio-data.js', data: enc.encode(dataJs(out)) });
        if (window.StudioGame && StudioGame.dirty()) files.push({ name: 'js/90-studio-order.js', data: enc.encode(StudioGame.orderJs()) });
        for (var id in out) {
            var L = out[id].added || [];
            for (var i = 0; i < L.length; i++) {
                var a = L[i]; if (!a.src || seen[a.src]) continue; seen[a.src] = 1;
                var blob = await IO.getMedia(a.src.replace(/^assets\/studio\//, ''));
                if (blob) files.push({ name: a.src, data: new Uint8Array(await blob.arrayBuffer()) }); else missing.push(a.src);
            }
        }
        return { files: files, missing: missing, out: out };
    }
    function markSaved(out) { S.project = clone(out); try { localStorage.removeItem(DRAFT); } catch (e) {} if (window.StudioGame) StudioGame.markSaved(); updateBanner(); }
    async function doZip() {
        var c = await collectFiles(), enc = new TextEncoder();
        c.files.push({ name: 'README-studio.txt', data: enc.encode('Giải nén ĐÈ vào thư mục gốc dự án (cùng chỗ với index.html).\nCác file: js/90-studio-data.js và assets/studio/<id>/… (media).\n') });
        var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
        IO.download('silly-studio-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + '.zip', IO.zip(c.files));
        toast('Đã tải ZIP (' + c.files.length + ' file). Giải nén đè vào thư mục dự án.' + (c.missing.length ? ' Lưu ý: thiếu media ' + c.missing.join(', ') : ''), 5000);
        return c;
    }
    $('#btnZip').onclick = function () { doZip(); };
    $('#btnSave').onclick = async function () {
        if (window.StudioProject) StudioProject.hold(true);
        try {
            var c = await collectFiles();
            var name = await IO.saveToFolder(c.files);
            if (window.StudioProject) await StudioProject.refresh(c.files.map(function (f) { return f.name; }));
            markSaved(c.out);
            toast('Đã lưu ' + c.files.length + ' file vào thư mục "' + name + '". Mở lại index.html để thấy kết quả.' + (c.missing.length ? ' (media thiếu: ' + c.missing.length + ')' : ''), 5000);
        } catch (e) {
            if (e && e.name === 'AbortError') return toast('Đã hủy chọn thư mục');
            if (e && e.message === 'NO_FS') { toast('Trình duyệt này không cho ghi thẳng vào thư mục → tải ZIP thay thế.', 4500); return doZip(); }
            toast('Không lưu thẳng được: ' + (e && e.message || e) + ' → tải ZIP.', 5000); doZip();
        } finally { if (window.StudioProject) StudioProject.hold(false); }
    };
    $('#mDataJs').onclick = function () { IO.download('90-studio-data.js', new Blob([dataJs(exportEdits())], { type: 'text/javascript' })); $('#menu').style.display = 'none'; };
    $('#mRevert').onclick = function () {
        $('#menu').style.display = 'none';
        if (!confirm('Bỏ mọi thay đổi chưa lưu và nạp lại dữ liệu đang có trong dự án?')) return;
        try { localStorage.removeItem(DRAFT); } catch (e) {}
        S.edits = clone(S.project); S.hist = []; S.fut = []; loadChar(S.cur); if (window.StudioGame) StudioGame.revert(); updateBanner();
    };
    $('#mResetChar').onclick = function () {
        $('#menu').style.display = 'none';
        if (!confirm('Xóa MỌI chỉnh sửa của nhân vật này?')) return;
        pushHist(); delete S.edits[S.cur]; saveDraftSoon(); loadChar(S.cur);
    };
    $('#mForget').onclick = function () { IO.kvDel('projectDir').then(function () { toast('Đã quên thư mục. Lần lưu tới sẽ hỏi chọn lại.'); }); $('#menu').style.display = 'none'; };
    window.addEventListener('beforeunload', function (e) { if (!S.noPrompt && dirty()) { e.preventDefault(); e.returnValue = ''; } });

    S.loadChar = loadChar; S.collectFiles = collectFiles;
    S.toast = toast; S.updateBanner = updateBanner; S.layout = layoutStage;
    S.resort = function () { var pos = {}; rarities.forEach(function (r, i) { pos[r.id] = i; }); chars.sort(function (a, b) { return pos[a.id] - pos[b.id]; }); };
    S.openInStudio = function (id) { if (window.StudioGame) StudioGame.setMode('studio'); if (byId[id]) loadChar(id); else toast('Mục này không có hình (content) để chỉnh trong Studio'); };
    /* nạp lại cả studio (khi file game đổi): giữ bản nháp chỉnh sửa + thứ tự, nhớ nhân vật đang mở qua #hash */
    S.hardReload = function (why) {
        try { if (dirtyEdits()) localStorage.setItem(DRAFT, JSON.stringify(exportEdits())); else localStorage.removeItem(DRAFT); } catch (e) {}
        if (window.StudioGame) StudioGame.flushDraft();
        S.noPrompt = true; toast((why || 'Nạp lại studio') + ' …', 2500);
        setTimeout(function () { location.reload(); }, 700);
    };
    /* CSS nhân vật đổi → dựng lại khung xem, giữ nhân vật + layer đang chọn */
    S.reloadStage = function () {
        S.cssStamp = Date.now();
        initStage().then(function () { if (S.cur) loadChar(S.cur, { sel: S.sel ? S.selMap.get(S.sel) : null }); });
    };
    /* ---------- khởi động ---------- */
    function frame() { draw(); animTick(); requestAnimationFrame(frame); }
    async function init() {
        await IO.open();
        S.project = clone(window.STUDIO_EDITS || {});
        var draft = null; try { draft = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) {}
        S.edits = draft ? draft : clone(S.project);
        var paths = []; Object.keys(S.edits).forEach(function (id) { (S.edits[id].added || []).forEach(function (a) { if (a.src) paths.push(a.src); }); });
        await Promise.all(paths.map(function (p) { return IO.getMedia(p.replace(/^assets\/studio\//, '')).then(function (b) { if (b) S.urls[p] = URL.createObjectURL(b); }); }));
        await initStage();
        var fr = $('#stage'); S.zoom = Math.max(1.5, Math.min(5, Math.min(fr.clientWidth, fr.clientHeight) / 190));
        var h = decodeURIComponent((location.hash || '').slice(1)), id = byId[h] ? h : (byId.rapi_nikke ? 'rapi_nikke' : chars[0] && chars[0].id);
        if (id) loadChar(id);
        updateBanner(); requestAnimationFrame(frame);
        if (window.StudioProject) StudioProject.init(S);
        if (window.StudioHealth) StudioHealth.init(S);
        if (window.StudioGame) StudioGame.init(S);
        window.__studioReady = true;
    }
    init();
})();
