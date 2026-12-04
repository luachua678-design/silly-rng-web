/* =====================================================================
   STUDIO PROJECT — "bám" vào thư mục dự án (File System Access API)
   - Kết nối thư mục gốc 1 lần (nhớ trong IndexedDB; mỗi phiên trình duyệt có thể cần bấm cấp quyền lại).
   - Đọc index.html → tự sinh danh sách CSS/JS cho studio (js/studio/studio-manifest.js) → nhân vật/item/CSS mới
     thêm vào index.html sẽ tự xuất hiện trong studio (hết cảnh phải thêm tay vào studio.html / studio-app.js).
   - Theo dõi lastModified các file game (poll ~1.3s, chỉ xử lý khi 2 lần quét liên tiếp thấy cùng bản mới → tránh file ghi dở):
       index.html đổi        → so lại danh sách, cần thì nạp lại studio
       js được studio nạp đổi → nạp lại studio (bản nháp được giữ)
       css khung xem đổi      → nạp lại khung xem (không mất vị trí)
       bất kỳ file game đổi   → cửa sổ game tự tải lại
   - Key localStorage mới: 'silly-studio-auto' (bật/tắt tự đồng bộ). IndexedDB kv: 'indexHtml' (bản sao index.html để mở cửa sổ game).
   ===================================================================== */
window.StudioProject = (function () {
    'use strict';
    var IO = window.StudioIO, S = null, AUTO = 'silly-studio-auto';
    var P = { handle: null, pending: null, name: '', state: 'off', auto: true, sigs: {}, pend: {}, fh: {}, parsed: null, watchList: [], lastSync: 0, busy: false, hold: 0 };
    var $ = function (s) { return document.querySelector(s); };
    var base = function (p) { return p.split('/').pop(); };
    var pad = function (n) { return String(n).padStart(2, '0'); };

    /* ---------- đọc file qua handle ---------- */
    async function fileHandle(path) {
        var parts = path.split('/'), dir = P.handle;
        for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
        return dir.getFileHandle(parts[parts.length - 1]);
    }
    async function getFile(path) {
        var fh = P.fh[path];
        if (!fh) { fh = await fileHandle(path); P.fh[path] = fh; }
        try { return await fh.getFile(); } catch (e) { delete P.fh[path]; throw e; }
    }
    async function readText(path) { return (await getFile(path)).text(); }
    async function listDir(path) {
        var dir = P.handle, out = [];
        if (path) { var ps = path.split('/'); for (var i = 0; i < ps.length; i++) dir = await dir.getDirectoryHandle(ps[i]); }
        for await (var e of dir.entries()) out.push({ name: e[0], kind: e[1].kind });
        return out;
    }

    /* ---------- index.html → danh sách ---------- */
    function parse(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html'), css = [], js = [], seen = {};
        doc.querySelectorAll('link[rel~="stylesheet"][href], script[src]').forEach(function (el) {
            var u = (el.getAttribute('href') || el.getAttribute('src') || '').split('?')[0].split('#')[0].replace(/^\.\//, '');
            if (!u || /^(https?:)?\/\//.test(u) || /^data:/.test(u) || seen[u]) return;
            seen[u] = 1; (el.tagName === 'LINK' ? css : js).push(u);
        });
        return { css: css, js: js };
    }
    /* Phần studio cần: CSS nhân vật (00, 01–05, 30-*) + dữ liệu nhân vật/pack/đăng ký skill (đọc tên class kích hoạt) */
    function manifestOf(p) {
        return {
            css: p.css.filter(function (u) { return /^css\/(00|0[1-5]|3\d)-[^/]*\.css$/.test(u); }),
            js: p.js.filter(function (u) {
                return (/^js\/(01|02|02c|90)-[^/]*\.js$/.test(u) || /^js\/battle\/[^/]*\.js$/.test(u)) && !/-fx\.js$/.test(u);
            })
        };
    }
    /* tạm dừng theo dõi trong lúc studio tự ghi file (tránh tự phản ứng với chính mình) */
    function hold(on) { P.hold = Math.max(0, P.hold + (on ? 1 : -1)); }
    async function writeManifest(man) {
        var txt = '/* TỰ SINH bởi studio.html từ index.html — danh sách CSS/JS mà studio nạp. Đừng sửa tay. */\n' +
            'window.STUDIO_MANIFEST = ' + JSON.stringify({ generated: new Date().toISOString(), css: man.css, js: man.js }, null, 1) + ';\n';
        await IO.saveToFolder([{ name: 'js/studio/studio-manifest.js', data: new TextEncoder().encode(txt) }]);
    }
    var guardOk = function () { return Date.now() - (+sessionStorage.getItem('studio-rl') || 0) > 8000; };
    var markReload = function () { try { sessionStorage.setItem('studio-rl', String(Date.now())); } catch (e) { } };

    async function syncIndex() {
        var html = await readText('index.html');
        try { await IO.kvPut('indexHtml', { html: html, t: Date.now() }); } catch (e) { }
        P.parsed = parse(html);
        var man = manifestOf(P.parsed), B = window.StudioBoot || { css: [], js: [] };
        var same = JSON.stringify([man.css, man.js]) === JSON.stringify([B.css, B.js]);
        var seen = {}; P.watchList = ['index.html'].concat(P.parsed.css, P.parsed.js).filter(function (p) { return !seen[p] && (seen[p] = 1); });
        if (!same) {
            await writeManifest(man);
            if (guardOk()) { markReload(); S.hardReload('index.html đã đổi (nhân vật / CSS mới) → nạp lại studio'); return 'reload'; }
            S.toast('index.html đổi nhưng danh sách studio chưa khớp — xem js/studio/studio-manifest.js', 6000);
        } else if (!B.fromManifest) await writeManifest(man);
        return 'same';
    }

    /* ---------- theo dõi ---------- */
    async function scan() {
        var changed = [];
        await Promise.all(P.watchList.map(async function (p) {
            var sig; try { var f = await getFile(p); sig = f.lastModified + ':' + f.size; } catch (e) { sig = 'missing'; }
            var old = P.sigs[p];
            if (old === undefined) { P.sigs[p] = sig; return; }
            if (sig !== old) { if (P.pend[p] === sig) { P.sigs[p] = sig; delete P.pend[p]; changed.push(p); } else P.pend[p] = sig; }
            else delete P.pend[p];
        }));
        return changed;
    }
    async function onChanged(ch) {
        var B = window.StudioBoot, sj = new Set(B.js), sc = new Set(B.css), idx = false, stage = false, game = false, hard = [];
        ch.forEach(function (p) {
            game = true;
            if (p === 'index.html') { idx = true; return; }
            if (/^css\//.test(p)) { if (sc.has(p)) stage = true; return; }
            if (sj.has(p)) hard.push(p);
        });
        if (idx && (await syncIndex()) === 'reload') return;
        if (hard.length && guardOk()) { markReload(); S.hardReload('Đổi ' + hard.map(base).join(', ') + ' → nạp lại dữ liệu (bản nháp được giữ)'); return; }
        if (stage) { S.toast('CSS nhân vật đổi → nạp lại khung xem'); S.reloadStage(); }
        else if (game) S.toast('Phát hiện thay đổi: ' + ch.slice(0, 3).map(base).join(', ') + (ch.length > 3 ? '…' : ''));
        if (game && window.StudioGame) StudioGame.onGameFilesChanged(ch);
    }
    async function tick() {
        if (P.busy || P.hold || P.state !== 'on' || !P.auto) return;
        P.busy = true;
        try { var ch = await scan(); P.lastSync = Date.now(); render(); if (ch.length) await onChanged(ch); }
        catch (e) { console.warn('studio-project', e); }
        P.busy = false;
    }
    /* sau khi studio tự ghi file → cập nhật mốc để không tự kích hoạt */
    async function refresh(names) {
        await Promise.all((names || []).map(async function (n) {
            delete P.pend[n]; if (P.sigs[n] === undefined) return;
            try { var f = await getFile(n); P.sigs[n] = f.lastModified + ':' + f.size; } catch (e) { }
        }));
    }

    /* ---------- kết nối ---------- */
    async function adopt(h) {
        P.handle = h; P.pending = null; P.name = h.name; P.fh = {}; P.sigs = {}; P.pend = {};
        try { await h.getFileHandle('index.html'); } catch (e) { P.state = 'off'; render(); throw new Error('Thư mục này không có index.html'); }
        P.state = 'on';
        var r = await syncIndex(); if (r === 'reload') return;
        await scan(); P.lastSync = Date.now(); render();
    }
    async function connect(force) {
        try {
            var h = await IO.getDir(!!force);
            await adopt(h);
            S.toast('Đã kết nối "' + h.name + '": tự đồng bộ index.html và file game theo thời gian thực', 4200);
        } catch (e) { if (e && e.name === 'AbortError') return; S.toast(e && e.message || String(e), 5000); }
    }
    function render() {
        var b = $('#btnConn'); if (!b) return;
        b.className = P.state === 'on' ? 'conn on' : P.state === 'pending' ? 'conn pend' : 'conn';
        if (P.state === 'on') {
            var d = new Date(P.lastSync || Date.now());
            b.textContent = '🟢 ' + P.name + (P.auto ? ' · live' : ' · tạm dừng');
            b.title = 'Đã kết nối — đồng bộ lúc ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' · theo dõi ' + P.watchList.length + ' file. Bấm để quét ngay.';
        } else if (P.state === 'pending') { b.textContent = '🔌 Cấp quyền "' + P.name + '"'; b.title = 'Bấm một lần để cho phép studio đọc/ghi thư mục dự án trong phiên này'; }
        else { b.textContent = '🔌 Kết nối dự án'; b.title = 'Chọn thư mục gốc dự án (chỗ có index.html) để studio tự bám theo file game'; }
        var m = $('#mAuto'); if (m) m.textContent = (P.auto ? '⏸ Tạm dừng' : '▶ Bật') + ' tự đồng bộ khi file đổi';
    }
    async function init(S_) {
        S = S_;
        P.auto = localStorage.getItem(AUTO) !== '0';
        render();
        $('#btnConn').onclick = async function () {
            if (P.state === 'on') { P.sigs = {}; P.busy = false; await syncIndex(); await scan(); P.lastSync = Date.now(); render(); return S.toast('Đã quét lại dự án (' + P.watchList.length + ' file)'); }
            connect(false);
        };
        $('#mAuto').onclick = function () { P.auto = !P.auto; localStorage.setItem(AUTO, P.auto ? '1' : '0'); P.sigs = {}; P.pend = {}; render(); $('#menu').style.display = 'none'; S.toast(P.auto ? 'Đã bật tự đồng bộ' : 'Đã tạm dừng tự đồng bộ'); };
        $('#mConnNew').onclick = function () { $('#menu').style.display = 'none'; connect(true); };
        try {
            var h = await IO.kvGet('projectDir');
            if (h) {
                var perm = await h.queryPermission({ mode: 'readwrite' });
                if (perm === 'granted') await adopt(h);
                else { P.state = 'pending'; P.pending = h; P.name = h.name; render(); }
            }
        } catch (e) { console.warn('studio-project resume', e); }
        setInterval(tick, 1300);
    }
    async function indexHtml() {
        if (P.state === 'on') { try { return await readText('index.html'); } catch (e) { } }
        try { var c = await IO.kvGet('indexHtml'); return c && c.html || null; } catch (e) { return null; }
    }
    return {
        init: init, refresh: refresh, hold: hold, indexHtml: indexHtml, readText: readText, listDir: listDir, connect: connect,
        state: function () { return P.state; }, parsed: function () { return P.parsed; }, name: function () { return P.name; }
    };
})();
