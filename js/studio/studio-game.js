/* =====================================================================
   STUDIO GAME — 🎮 Cửa sổ game: chạy GAME THẬT (index.html) ngay trong studio và kéo thả để đổi vị trí trong Bộ Sưu Tập.
   - Game chạy trong iframe cùng gốc (nạp từ bản index.html đọc qua 🔌 kết nối, hoặc fetch khi chạy http) với localStorage GIẢ
     trong bộ nhớ → KHÔNG đụng save thật của bạn. Mở khóa toàn bộ nhân vật để thấy hết thẻ.
   - Kéo thẻ (hoặc dòng trong danh sách bên trái) → thả: đổi thứ tự mảng `rarities` NGAY trong game đang chạy.
   - Lưu: js/90-studio-order.js (window.STUDIO_ORDER = [id…]) — index.html nạp file này trước 90-studio-apply.js, game tự áp.
   - Game đổi file (qua 🔌 theo dõi) → cửa sổ game tự tải lại, thứ tự chưa lưu được giữ.
   - Bản nháp thứ tự: localStorage 'silly-studio-order-draft'. Chế độ hiện tại: sessionStorage 'silly-studio-mode'.
   ===================================================================== */
window.StudioGame = (function () {
    'use strict';
    var S = null, Core = null;
    var G = { order: [], base: [], saved: [], hist: [], fut: [], sel: null, last: null, win: null, frame: null, ready: false, loading: false, started: false,
        stale: false, size: '390x780', filt: '', dragId: null, drop: null, ldrag: null, ldrop: null, mo: null, scr: null };
    var LS = 'silly-studio-order-draft', MODE = 'silly-studio-mode', rmap = {};
    var $ = function (s) { return document.querySelector(s); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var RC = { mythic: '#ff4d6d', legendary: '#ffc23d', epic: '#a78bfa', rare: '#4da3ff', uncommon: '#5be37d', exclusive: '#ff2e2e' };
    var rcol = function (r) { var m = /c_([a-z]+)/.exec(r.class || ''); return m && RC[m[1]] || '#8b9cb8'; };
    var nm = function (id) { return rmap[id] ? rmap[id].name : id; };
    var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

    function applyToArray(arr, ids) {
        var m = {}; arr.forEach(function (r) { m[r.id] = r; });
        var res = ids.map(function (i) { return m[i]; }).filter(Boolean);
        if (res.length === arr.length) arr.splice.apply(arr, [0, arr.length].concat(res));
    }

    /* ---------- dữ liệu thứ tự (gọi TRƯỚC khi studio-app dựng danh sách nhân vật) ---------- */
    function prepare() {
        Core = window.StudioCore;
        if (typeof rarities === 'undefined' || !Core) return;
        rarities.forEach(function (r) { rmap[r.id] = r; });
        G.base = rarities.map(function (r) { return r.id; });
        G.saved = Core.orderList(rarities, window.STUDIO_ORDER || []).map(function (r) { return r.id; });
        var draft = null; try { draft = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { }
        G.order = Array.isArray(draft) ? Core.orderList(rarities, draft).map(function (r) { return r.id; }) : G.saved.slice();
        applyToArray(rarities, G.order);
    }
    var dirty = function () { return !same(G.order, G.saved); };
    function flushDraft() { try { if (dirty()) localStorage.setItem(LS, JSON.stringify(G.order)); else localStorage.removeItem(LS); } catch (e) { } }
    function markSaved() { G.saved = G.order.slice(); try { localStorage.removeItem(LS); } catch (e) { } renderInfo(); }
    function orderJs() {
        var arr = same(G.order, G.base) ? [] : G.order;
        return '/* TỰ SINH bởi studio.html (🎮 Cửa sổ game → kéo thả → 💾 Lưu vào dự án).\n   Thứ tự hiển thị nhân vật / vật phẩm trong Bộ Sưu Tập (thứ tự mảng `rarities`).\n' +
            '   Id không có trong danh sách (nhân vật thêm sau) tự chèn ngay sau phần tử đứng trước nó trong code gốc.\n' +
            '   Xóa nội dung về [] để trở lại thứ tự gốc. Được áp bởi js/90-studio-apply.js (nạp NGAY TRƯỚC file đó). */\n' +
            'window.STUDIO_ORDER = ' + (arr.length ? '[\n' + arr.map(function (id) { return ' ' + JSON.stringify(id); }).join(',\n') + '\n]' : '[]') + ';\n';
    }
    function revert() { G.order = G.saved.slice(); G.hist = []; G.fut = []; apply('Đã hủy thay đổi thứ tự chưa lưu'); }

    /* ---------- thao tác đổi thứ tự ---------- */
    function commit(o, msg) {
        if (same(o, G.order)) return;
        G.hist.push(G.order.slice()); if (G.hist.length > 200) G.hist.shift(); G.fut = [];
        G.order = o; apply(msg);
    }
    function undo() { var h = G.hist.pop(); if (!h) return S.toast('Hết lịch sử thứ tự'); G.fut.push(G.order.slice()); G.order = h; apply('↶ Hoàn tác thứ tự'); }
    function redo() { var h = G.fut.pop(); if (!h) return S.toast('Không có gì để làm lại'); G.hist.push(G.order.slice()); G.order = h; apply('↷ Làm lại thứ tự'); }
    function move(id, tid, after) {
        if (id === tid) return;
        var o = G.order.slice(), i = o.indexOf(id); if (i < 0 || o.indexOf(tid) < 0) return;
        o.splice(i, 1); var j = o.indexOf(tid); o.splice(after ? j + 1 : j, 0, id);
        G.sel = id; G.last = id;
        commit(o, 'Đặt "' + nm(id) + '" ' + (after ? 'sau' : 'trước') + ' "' + nm(tid) + '"');
    }
    function moveEdge(id, first) {
        var o = G.order.filter(function (x) { return x !== id; }); if (first) o.unshift(id); else o.push(id);
        G.sel = id; G.last = id; commit(o, 'Đặt "' + nm(id) + '" ' + (first ? 'lên ĐẦU' : 'xuống CUỐI'));
    }
    function apply(msg) {
        applyToArray(rarities, G.order);
        if (S.resort) S.resort();
        flushDraft(); if (S.updateBanner) S.updateBanner();
        renderList(); renderInfo();
        if (G.ready) { pushToGame(); rerenderDex(); }
        if (msg) S.toast(msg);
    }
    /* `rarities` là const toàn cục của game → không phải thuộc tính window; đọc qua eval trong cửa sổ game */
    function hasR(w) { try { return !!w.eval('typeof rarities!=="undefined"'); } catch (e) { return false; } }
    function pushToGame() { var w = G.win; if (w && hasR(w)) applyToArray(w.eval('rarities'), G.order); }
    function rerenderDex() {
        var w = G.win; if (!w) return;
        try {
            var g = w.document.getElementById('dex-grid'), st = g ? g.scrollTop : 0;
            w.giftChooseDex('characters'); attach();
            requestAnimationFrame(function () { var g2 = w.document.getElementById('dex-grid'); if (g2) g2.scrollTop = st; markSel(); flash(G.last); });
        } catch (e) { console.warn('studio-game rerender', e); }
    }

    /* ---------- chọn / làm nổi bật ---------- */
    function cardOf(id) { var g = G.win && G.win.document.getElementById('dex-grid'); return g && id ? g.querySelector('[data-stu-id="' + String(id).replace(/["\\]/g, '') + '"]') : null; }
    function markSel() {
        var g = G.win && G.win.document.getElementById('dex-grid'); if (!g) return;
        [].forEach.call(g.querySelectorAll('.stu-sel'), function (c) { c.classList.remove('stu-sel'); });
        var c = cardOf(G.sel); if (c) c.classList.add('stu-sel');
    }
    function flash(id) {
        var c = cardOf(id); if (!c) return;
        c.classList.remove('stu-flash'); void c.offsetWidth; c.classList.add('stu-flash');
        setTimeout(function () { c.classList.remove('stu-flash'); }, 2000);
    }
    function select(id, opt) {
        opt = opt || {}; G.sel = id; markSel(); renderList(); renderInfo();
        var row = $('#oRows .orow.sel'); if (row && !opt.fromList) row.scrollIntoView({ block: 'nearest' });
        if (!opt.noScroll && !opt.fromGrid) { var c = cardOf(id); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); flash(id); } }
    }

    /* ---------- danh sách thứ tự (cột trái, chế độ game) ---------- */
    function renderList() {
        var box = $('#oRows'); if (!box) return;
        var q = G.filt.trim().toLowerCase(), sc = box.scrollTop;
        box.innerHTML = G.order.map(function (id, i) {
            var r = rmap[id]; if (!r) return '';
            if (q && (r.id + ' ' + r.name).toLowerCase().indexOf(q) < 0) return '';
            return '<div class="orow' + (id === G.sel ? ' sel' : '') + '" draggable="true" data-id="' + esc(id) + '"><span class="ix">' + (i + 1) + '</span><i class="dot" style="background:' + rcol(r) + '"></i><span class="nm">' +
                esc(r.name) + '</span><span class="idc">' + esc(id) + '</span></div>';
        }).join('');
        box.scrollTop = sc;
        var cnt = $('#oCount'); if (cnt) cnt.textContent = G.order.length + ' mục' + (dirty() ? ' · chưa lưu' : '');
    }
    function renderInfo() {
        var b = $('#gInfo'); if (!b) return;
        var tips = '<div class="sec muted" style="line-height:1.55"><b>Cách dùng</b><br>• Kéo thẻ trong game (hoặc dòng bên trái) rồi thả: thả nửa TRÁI thẻ = đặt TRƯỚC, nửa PHẢI = đặt SAU.<br>' +
            '• Kéo sát mép trên/dưới để tự cuộn. Ctrl+Z / Ctrl+Y hoàn tác thứ tự.<br>• Nhấp đúp thẻ = mở nhân vật đó trong Studio.<br>' +
            '• Đổi lọc/sắp xếp trong game khác “Mặc định” thì studio sẽ tự trả về Mặc định khi bạn kéo.<br>• Xong bấm <b>💾 Lưu vào dự án</b> (ghi js/90-studio-order.js).</div>';
        var id = G.sel, r = id && rmap[id];
        if (!r) { b.innerHTML = '<div class="sec muted">Bấm một thẻ trong game (hoặc một dòng ở danh sách) để chọn.</div>' + tips; return; }
        var i = G.order.indexOf(id), pv = rmap[G.order[i - 1]], nx = rmap[G.order[i + 1]], flags = [];
        if (r.type === 'item') flags.push('vật phẩm'); if (r.evolvedOnly) flags.push('chỉ có khi tiến hóa'); if (r.isVillain) flags.push('villain'); if (r.exclusive) flags.push('exclusive');
        b.innerHTML = '<div class="sec"><div style="font-weight:800;font-size:14px;color:' + rcol(r) + '">' + esc(r.name) + '</div><div class="mono muted">' + esc(id) + ' · ' + esc((r.class || '').replace('c_', '')) + '</div>' +
            '<div style="margin-top:6px">⚔ ' + (r.atk || 0) + ' · ❤ ' + (r.hp || 0) + ' · chance ' + (r.chance == null ? '—' : r.chance) + (flags.length ? '<br><span class="muted">' + flags.join(' · ') + '</span>' : '') + '</div>' +
            '<div style="margin-top:6px">Vị trí <b>#' + (i + 1) + '</b> / ' + G.order.length + '</div>' +
            '<div class="muted">Trước: ' + (pv ? esc(pv.name) : '— (đầu danh sách)') + '<br>Sau: ' + (nx ? esc(nx.name) : '— (cuối danh sách)') + '</div></div>' +
            '<div class="sec"><h4>Di chuyển nhanh</h4><div class="chips"><button data-a="first">⤒ Lên đầu</button><button data-a="last">⤓ Xuống cuối</button>' +
            '<button data-a="after">⇢ Đặt SAU…</button><button data-a="before">⇠ Đặt TRƯỚC…</button><button data-a="studio">🎨 Mở trong Studio</button></div></div>' +
            '<div class="sec" style="color:' + (dirty() ? '#ffd27a' : '#41d37e') + '">' + (dirty() ? '● Thứ tự có thay đổi chưa lưu' : '✓ Thứ tự đã khớp với dự án') + '</div>' + tips;
    }

    /* ---------- game thật trong iframe ---------- */
    async function getHtml() {
        if (location.protocol !== 'file:') try { var r = await fetch('index.html', { cache: 'no-store' }); if (r.ok) { var t = await r.text(); if (t.length > 1000) return t; } } catch (e) { }
        if (window.StudioProject) { var t2 = await StudioProject.indexHtml(); if (t2) return t2; }
        return null;
    }
    var SHIM = '<script>(function(){function M(){var m={};return {getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}' +
        'try{Object.defineProperty(window,"localStorage",{value:M(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:M(),configurable:true});}catch(e){}' +
        'window.__STUDIO_EMBED=1;window.__studioErrs=[];window.addEventListener("error",function(e){window.__studioErrs.push((e.message||"lỗi")+" @"+String(e.filename||"").split("/").pop()+":"+(e.lineno||0))});' +
        'window.addEventListener("unhandledrejection",function(e){window.__studioErrs.push("promise: "+(e.reason&&e.reason.message||e.reason))});})();<\/script>';
    function build(html) {
        var t = Date.now();
        html = html.replace(/(src|href)="((?:js|css)\/[^"?#]+)"/g, '$1="$2?t=' + t + '"');
        return /<head[^>]*>/i.test(html) ? html.replace(/<head([^>]*)>/i, '<head$1>' + SHIM) : SHIM + html;
    }
    var GSTYLE = '#dex-grid .dex-item{cursor:grab;position:relative}#dex-grid .dex-item.stu-dragging{opacity:.35}' +
        '#dex-grid .dex-item.stu-drop-before{box-shadow:-5px 0 0 0 #ffd27a,-10px 0 16px -2px rgba(255,210,122,.8)}' +
        '#dex-grid .dex-item.stu-drop-after{box-shadow:5px 0 0 0 #ffd27a,10px 0 16px -2px rgba(255,210,122,.8)}' +
        '#dex-grid .dex-item.stu-sel{outline:2px solid #ff3b55;outline-offset:1px}' +
        '#dex-grid .dex-item.stu-flash{animation:stuflash .9s ease-out 2}@keyframes stuflash{0%,100%{filter:none}50%{filter:brightness(1.9) drop-shadow(0 0 10px #ffd27a)}}' +
        '#dex-grid .stu-ix{position:absolute;left:3px;top:3px;font:700 9px/1 sans-serif;background:rgba(0,0,0,.72);color:#ffd27a;padding:2px 4px;border-radius:6px;z-index:30;pointer-events:none}';

    function setMsg(html) { var m = $('#gwMsg'); if (!m) return; m.style.display = html ? 'flex' : 'none'; m.innerHTML = html || ''; }
    async function start() {
        if (G.loading) return;
        G.loading = true; G.ready = false; G.started = true; G.stale = false;
        setMsg('<div>⏳ Đang nạp game thật…</div>');
        var html = await getHtml();
        if (!html) {
            G.loading = false; G.started = false;
            return setMsg('<div style="text-align:center;max-width:340px">Cửa sổ game cần đọc <b>index.html</b> của dự án.<br><br>Bấm <b>🔌 Kết nối dự án</b> (chọn thư mục gốc, chỗ có index.html) — chỉ cần một lần.<br><br><button id="gwConn" class="pri">🔌 Kết nối dự án</button></div>');
        }
        var old = $('#gframe'), nf = document.createElement('iframe'); nf.id = 'gframe'; nf.title = 'game';
        old.replaceWith(nf); G.frame = nf; layoutFrame();
        var doc = nf.contentDocument; doc.open(); doc.write(build(html)); doc.close();
        G.win = nf.contentWindow;
        var t0 = Date.now();
        var ok = await new Promise(function (res) {
            (function poll() {
                var w = G.win;
                try { if (w.document.readyState === 'complete' && hasR(w) && typeof w.giftChooseDex === 'function' && w.document.getElementById('dex-grid')) return setTimeout(function () { res(true); }, 200); } catch (e) { }
                if (Date.now() - t0 > 30000) return res(false);
                setTimeout(poll, 150);
            })();
        });
        G.loading = false;
        if (!ok) return setMsg('<div style="text-align:center;max-width:360px">⚠ Game không nạp được trong cửa sổ này (quá 30 giây hoặc lỗi script).<br><br><button id="gwRetry">↻ Thử lại</button></div>');
        var w = G.win;
        try {
            var st = w.document.createElement('style'); st.textContent = GSTYLE; w.document.head.appendChild(st);
            w.eval('unlockedIds.splice(0,unlockedIds.length,...rarities.map(function(r){return r.id}))');
            pushToGame();
            [].forEach.call(w.document.querySelectorAll('.modal'), function (m) { m.style.display = 'none'; });
            w.giftChooseDex('characters');
            w.document.addEventListener('keydown', function (e) {   // phím tắt vẫn chạy khi đang bấm bên trong khung game
                var k = (e.key || '').toLowerCase();
                if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); if (k === 'y' || e.shiftKey) redo(); else undo(); }
            });
            G.ready = true; attach(); markSel(); setMsg('');
        } catch (e) { setMsg('<div style="text-align:center;max-width:360px">⚠ Không mở được Bộ Sưu Tập trong game: ' + esc(e && e.message || e) + '<br><br><button id="gwRetry">↻ Thử lại</button></div>'); }
        renderInfo();
    }
    function reload(why) { if (why) S.toast(why); G.started = true; start(); }
    function onGameFilesChanged() { if (S.mode === 'game') reload('Game đổi file → tải lại cửa sổ game (thứ tự chưa lưu được giữ)'); else G.stale = true; }

    function layoutFrame() {
        var st = $('#gwStage'), box = $('#gwBox'), fr = $('#gframe'); if (!st || !box || !fr || !st.clientWidth) return;
        var cw = st.clientWidth - 20, ch = st.clientHeight - 20, w, h, k = 1;
        if (G.size === 'fit') { w = Math.max(300, cw); h = Math.max(300, ch); }
        else { var p = G.size.split('x'); w = +p[0]; h = +p[1]; k = Math.min(1, cw / w, ch / h); if (!(k > 0)) k = 1; }
        box.style.width = Math.round(w * k) + 'px'; box.style.height = Math.round(h * k) + 'px';
        fr.style.cssText = 'position:absolute;left:0;top:0;border:1px solid #2a3345;border-radius:12px;background:#000;width:' + w + 'px;height:' + h + 'px;transform:scale(' + k + ');transform-origin:0 0';
    }

    /* ---------- kéo thả trong game ---------- */
    function sortNotDefault() { var b = G.win.document.querySelector('#nkd-sortrow button.on'); return !!(b && b.getAttribute('data-s') !== 'def'); }
    function clearMarks() { var g = G.win.document.getElementById('dex-grid'); if (g) [].forEach.call(g.querySelectorAll('.stu-drop-before,.stu-drop-after'), function (c) { c.classList.remove('stu-drop-before', 'stu-drop-after'); }); }
    function scroller(g) {
        var el = g, w = G.win;
        while (el && el !== w.document.documentElement) {
            var cs = w.getComputedStyle(el);
            if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) return el;
            el = el.parentElement;
        }
        return g;
    }
    function autoscroll(sc, y, w) {
        var r = sc.getBoundingClientRect(), top = Math.max(r.top, 0), bot = Math.min(r.bottom, w.innerHeight), z = 70;
        if (y < top + z) sc.scrollTop -= Math.ceil((top + z - y) / 3);
        else if (y > bot - z) sc.scrollTop += Math.ceil((y - (bot - z)) / 3);
    }
    function endDrag() {
        G.dragId = null; G.drop = null; G.scr = null;
        try { clearMarks(); [].forEach.call(G.win.document.querySelectorAll('.stu-dragging'), function (c) { c.classList.remove('stu-dragging'); }); } catch (e) { }
    }
    function attach() {
        var w = G.win; if (!w) return;
        var d = w.document, g = d.getElementById('dex-grid'); if (!g) return;
        var WR = w.eval('rarities');
        var tag = function () {
            [].forEach.call(g.children, function (el, i) {
                var r = WR[i]; if (!r) return;
                el.draggable = true; el.dataset.stuId = r.id;
                var ix = el.querySelector(':scope > .stu-ix');
                if (!ix) { ix = d.createElement('i'); ix.className = 'stu-ix'; el.appendChild(ix); }
                ix.textContent = i + 1;
            });
        };
        tag();
        if (G.mo) G.mo.disconnect();
        G.mo = new w.MutationObserver(function () { G.mo.disconnect(); tag(); markSel(); G.mo.observe(g, { childList: true }); });
        G.mo.observe(g, { childList: true });
        if (!d.__stuAuto) { d.__stuAuto = 1; d.addEventListener('dragover', function (e) { if (G.dragId) autoscroll(G.scr || g, e.clientY, w); }, true); }   // tự cuộn kể cả khi con trỏ ở ngoài lưới (tiêu đề/nút ĐÓNG)
        if (g.__stu) return; g.__stu = 1;
        g.addEventListener('dragstart', function (e) {
            var el = e.target.closest && e.target.closest('.dex-item'); if (!el || !el.dataset.stuId) return;
            if (sortNotDefault()) {
                e.preventDefault(); var b = d.querySelector('#nkd-sortrow button[data-s="def"]'); if (b) b.click();
                return S.toast('Đang sắp xếp theo kiểu khác “Mặc định” → đã trả về Mặc định, kéo lại nhé');
            }
            G.dragId = el.dataset.stuId; G.scr = scroller(g);
            e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', G.dragId); } catch (x) { }
            setTimeout(function () { el.classList.add('stu-dragging'); }, 0);
            select(G.dragId, { noScroll: true });
        });
        g.addEventListener('dragover', function (e) {
            if (!G.dragId) return;
            var el = e.target.closest && e.target.closest('.dex-item'); clearMarks(); G.drop = null;
            if (!el || el.dataset.stuId === G.dragId || /u3-hide|nkd-hide/.test(el.className)) return;
            e.preventDefault(); e.dataTransfer.dropEffect = 'move';
            var r = el.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
            el.classList.add(after ? 'stu-drop-after' : 'stu-drop-before'); G.drop = { id: el.dataset.stuId, after: after };
        });
        g.addEventListener('drop', function (e) {
            if (!G.dragId || !G.drop) return; e.preventDefault();
            var id = G.dragId, t = G.drop; endDrag(); move(id, t.id, t.after);
        });
        g.addEventListener('dragend', endDrag);
        g.addEventListener('click', function (e) {
            var el = e.target.closest && e.target.closest('.dex-item'); if (!el || !el.dataset.stuId) return;
            e.stopPropagation(); e.preventDefault(); select(el.dataset.stuId, { fromGrid: true });
        }, true);
        g.addEventListener('dblclick', function (e) { var el = e.target.closest && e.target.closest('.dex-item'); if (el && el.dataset.stuId) S.openInStudio(el.dataset.stuId); });
    }

    /* ---------- chế độ ---------- */
    function setMode(m) {
        S.mode = m; try { sessionStorage.setItem(MODE, m); } catch (e) { }
        document.body.classList.toggle('mode-game', m === 'game');
        $('#modeStudio').classList.toggle('on', m === 'studio'); $('#modeGame').classList.toggle('on', m === 'game');
        if (m === 'game') {
            renderList(); renderInfo();
            if (!G.started || G.stale) start(); else layoutFrame();
        } else if (S.layout) S.layout();
    }

    function init(S_) {
        S = S_;
        $('#modeStudio').onclick = function () { setMode('studio'); };
        $('#modeGame').onclick = function () { setMode('game'); };
        $('#gwReload').onclick = function () { reload('Đang tải lại game…'); };
        $('#gwSize').onchange = function () { G.size = $('#gwSize').value; layoutFrame(); };
        $('#gwSearch').addEventListener('input', function () { G.filt = $('#gwSearch').value; renderList(); });
        $('#gwSearch').addEventListener('keydown', function (e) {
            if (e.key !== 'Enter') return; var q = G.filt.trim().toLowerCase(); if (!q) return;
            var id = G.order.filter(function (i) { return (i + ' ' + nm(i)).toLowerCase().indexOf(q) >= 0; })[0]; if (id) select(id);
        });
        $('#gwMsg').addEventListener('click', function (e) {
            if (e.target.id === 'gwConn') { if (window.StudioProject) StudioProject.connect(false).then(function () { if (StudioProject.state() === 'on') start(); }); }
            if (e.target.id === 'gwRetry') start();
        });
        $('#gwErr').onclick = function () { var l = (G.win && G.win.__studioErrs) || []; S.toast(l.length ? 'Lỗi JS trong game: ' + l.slice(-3).join(' | ') : 'Game chưa báo lỗi JS nào', 7000); };
        setInterval(function () {
            var l = G.win && G.win.__studioErrs, b = $('#gwErr'); if (!b) return;
            b.style.display = l && l.length ? '' : 'none'; if (l && l.length) b.textContent = '⚠ ' + l.length + ' lỗi JS';
        }, 1500);
        var box = $('#oRows');
        box.addEventListener('dragstart', function (e) { var r = e.target.closest('.orow'); if (!r) return; G.ldrag = r.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', G.ldrag); } catch (x) { } });
        var clearL = function () { [].forEach.call(box.querySelectorAll('.d-before,.d-after'), function (r) { r.classList.remove('d-before', 'd-after'); }); };
        box.addEventListener('dragover', function (e) {
            if (!G.ldrag) return; clearL(); G.ldrop = null;
            var br = box.getBoundingClientRect(); if (e.clientY < br.top + 40) box.scrollTop -= 12; else if (e.clientY > br.bottom - 40) box.scrollTop += 12;
            var r = e.target.closest('.orow'); if (!r || r.dataset.id === G.ldrag) return; e.preventDefault();
            var b = r.getBoundingClientRect(), after = e.clientY > b.top + b.height / 2; r.classList.add(after ? 'd-after' : 'd-before'); G.ldrop = { id: r.dataset.id, after: after };
        });
        box.addEventListener('drop', function (e) { if (!G.ldrag || !G.ldrop) return; e.preventDefault(); var id = G.ldrag, t = G.ldrop; G.ldrag = G.ldrop = null; clearL(); move(id, t.id, t.after); });
        box.addEventListener('dragend', function () { G.ldrag = G.ldrop = null; clearL(); });
        box.addEventListener('click', function (e) { var r = e.target.closest('.orow'); if (r) select(r.dataset.id, { fromList: true }); });
        box.addEventListener('dblclick', function (e) { var r = e.target.closest('.orow'); if (r) S.openInStudio(r.dataset.id); });
        $('#gInfo').addEventListener('click', function (e) {
            var b = e.target.closest('button[data-a]'); if (!b || !G.sel) return; var id = G.sel, a = b.dataset.a;
            if (a === 'first') moveEdge(id, true); else if (a === 'last') moveEdge(id, false);
            else if (a === 'studio') S.openInStudio(id);
            else { e.stopPropagation(); S.pickChar(function (t) { move(id, t, a === 'after'); }, b); }
        });
        $('#mOrderJs').onclick = function () { StudioIO.download('90-studio-order.js', new Blob([orderJs()], { type: 'text/javascript' })); $('#menu').style.display = 'none'; };
        $('#mOrderReset').onclick = function () {
            $('#menu').style.display = 'none';
            if (!confirm('Trả thứ tự về đúng thứ tự gốc trong code (xóa mọi sắp xếp)? Vẫn phải bấm Lưu để ghi vào dự án.')) return;
            commit(G.base.slice(), 'Đã trả về thứ tự gốc trong code');
        };
        window.addEventListener('resize', layoutFrame);
        renderList(); renderInfo();
        if (sessionStorage.getItem(MODE) === 'game') setMode('game');
    }
    return { prepare: prepare, init: init, dirty: dirty, orderJs: orderJs, markSaved: markSaved, revert: revert, undo: undo, redo: redo, setMode: setMode,
        onGameFilesChanged: onGameFilesChanged, flushDraft: flushDraft, layoutFrame: layoutFrame, reload: reload, _G: G };
})();
