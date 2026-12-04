/* =====================================================================
   STUDIO HEALTH — 🩺 Kiểm tra dự án: gom các bẫy hay gặp khi thêm nhân vật/item vào MỘT bảng.
   Chạy trên dữ liệu studio đã nạp (rarities…) + (khi đã 🔌 kết nối) đọc thư mục dự án để so với index.html.
   Lỗi (err) = game sẽ sai/không hiện · Cảnh báo (warn) = dễ vỡ · Thông tin (info) = để biết.
   ===================================================================== */
window.StudioHealth = (function () {
    'use strict';
    var S = null, PR = window.StudioProject, $ = function (s) { return document.querySelector(s); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var VOID = { br: 1, img: 1, hr: 1, input: 1, meta: 1, link: 1, source: 1, wbr: 1 };
    var FILT = { err: true, warn: true, info: true };

    /* Kiểm tra cân bằng thẻ HTML (bẫy D1: content thiếu thẻ đóng) */
    function unbalanced(html) {
        var re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g, st = [], m;
        while ((m = re.exec(html))) {
            if (m[0].indexOf('<!--') === 0) continue;
            var t = m[2].toLowerCase();
            if (VOID[t] || m[3] === '/') continue;
            if (m[1]) {
                var k = st.lastIndexOf(t);
                if (k < 0) return 'thẻ đóng thừa </' + t + '>';
                if (k !== st.length - 1) return 'thiếu thẻ đóng <' + st[st.length - 1] + '> trước </' + t + '>';
                st.pop();
            } else st.push(t);
        }
        return st.length ? 'thiếu thẻ đóng: ' + st.slice(-3).map(function (x) { return '</' + x + '>'; }).join('') : '';
    }
    var med = function (a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; };

    async function run() {
        var out = [], add = function (lv, id, msg) { out.push({ lv: lv, id: id, msg: msg }); };
        var R = (typeof rarities !== 'undefined' ? rarities : []), byId = {}, cnt = {};
        R.forEach(function (r) { byId[r.id] = r; cnt[r.id] = (cnt[r.id] || 0) + 1; });
        Object.keys(cnt).forEach(function (id) { if (cnt[id] > 1) add('err', id, 'id bị trùng ' + cnt[id] + ' lần trong rarities'); });

        var noSkill = [], stats = {};
        var hasSkill = function (id) { try { return window.BattleSkills && BattleSkills.has(id); } catch (e) { return true; } };
        R.forEach(function (r) {
            var item = r.type === 'item';
            if (r.content) { var u = unbalanced(r.content); if (u) add('warn', r.id, 'content HTML không cân thẻ: ' + u); }
            if (!r.content) add('warn', r.id, 'không có content (thẻ trống)');
            if (r.evolveFrom && !byId[r.evolveFrom]) add('err', r.id, 'evolveFrom "' + r.evolveFrom + '" không tồn tại');
            if (r.evolvedOnly && r.chance !== 0) add('warn', r.id, 'evolvedOnly nhưng chance = ' + r.chance + ' (nên 0 để không roll ra)');
            if (r.evolvedOnly && !r.evolveFrom) add('warn', r.id, 'evolvedOnly nhưng thiếu evolveFrom');
            if (!item && !/^c_(uncommon|rare|epic|legendary|mythic|exclusive)$/.test(r.class || '')) add('warn', r.id, 'class lạ: "' + r.class + '"');
            if (item && (r.atk || r.hp)) add('warn', r.id, 'là vật phẩm (type:item) nhưng có atk/hp');
            if (r.isVillain) {
                if (r.dropRate == null) add('warn', r.id, 'villain thiếu dropRate');
                else if (r.dropRate > 1) add('err', r.id, 'dropRate = ' + r.dropRate + ' (phải là PHÂN SỐ 0..1) → boss này LUÔN rơi');
            }
            if (!item && !r.isVillain && r.atk > 0 && !hasSkill(r.id)) noSkill.push(r.id);
            if (!item && r.class) { var k = r.class.replace('c_', ''); (stats[k] = stats[k] || { atk: [], hp: [] }); stats[k].atk.push(r.atk || 0); stats[k].hp.push(r.hp || 0); }
        });
        if (noSkill.length) add('info', null, noSkill.length + ' nhân vật chưa có khối skill đăng ký trong BattleSkills (có thể là nhân vật không skill): ' + noSkill.join(', '));
        var cnn = (window.StudioBoot && StudioBoot.missing) || [];
        cnn.forEach(function (f) { add('err', null, 'studio không nạp được file ' + f + ' (index.html có nhắc nhưng file không tồn tại?)'); });

        /* --- so với thư mục dự án (cần 🔌) --- */
        var connected = PR && PR.state() === 'on';
        if (!connected) add('info', null, 'Chưa 🔌 kết nối thư mục dự án → bỏ qua các kiểm tra CSS/pack so với index.html.');
        else {
            try {
                var parsed = PR.parsed(), linkedJs = new Set(parsed.js), linkedCss = new Set(parsed.css);
                var jsFiles = await PR.listDir('js'), btFiles = await PR.listDir('js/battle'), cssFiles = await PR.listDir('css');
                jsFiles.filter(function (e) { return e.kind === 'file' && /^02c-pack-.*\.js$/.test(e.name); }).forEach(function (e) {
                    if (!linkedJs.has('js/' + e.name)) add('err', null, 'js/' + e.name + ' có trong thư mục nhưng index.html CHƯA nạp');
                });
                btFiles.filter(function (e) { return e.kind === 'file' && /^skills-pack-.*\.js$/.test(e.name); }).forEach(function (e) {
                    if (!linkedJs.has('js/battle/' + e.name)) add('err', null, 'js/battle/' + e.name + ' có trong thư mục nhưng index.html CHƯA nạp');
                });
                var sets = {};
                for (var i = 0; i < cssFiles.length; i++) {
                    var e = cssFiles[i]; if (e.kind !== 'file' || !/\.css$/.test(e.name)) continue;
                    var p = 'css/' + e.name, txt = await PR.readText(p), set = new Set(), mm = txt.match(/\.-?[_a-zA-Z][\w-]*/g) || [];
                    mm.forEach(function (t) { set.add(t.slice(1)); }); sets[p] = set;
                    if (/^css\/30-chars-/.test(p) && !linkedCss.has(p)) add('err', null, p + ' có trong thư mục nhưng index.html CHƯA <link>');
                }
                R.forEach(function (r) {
                    var m = r.content && /class\s*=\s*"([^"]+)"/.exec(r.content); if (!m) return;
                    var cls = m[1].trim().split(/\s+/)[0], where = Object.keys(sets).filter(function (f) { return sets[f].has(cls); });
                    if (!where.length) add('warn', r.id, 'không tìm thấy CSS cho class gốc .' + cls + ' trong thư mục css/ (nhân vật dùng ảnh/CSS inline?)');
                    else if (!where.some(function (f) { return linkedCss.has(f); })) add('err', r.id, 'CSS của .' + cls + ' nằm ở ' + where[0] + ' nhưng index.html chưa <link> → thẻ không có hình');
                });
            } catch (e2) { add('warn', null, 'Không đọc hết thư mục dự án: ' + (e2 && e2.message || e2)); }
        }
        return { items: out, stats: stats };
    }

    function render(res) {
        var order = { err: 0, warn: 1, info: 2 }, items = res.items.slice().sort(function (a, b) { return order[a.lv] - order[b.lv]; });
        var n = { err: 0, warn: 0, info: 0 }; items.forEach(function (i) { n[i.lv]++; });
        $('#hSum').innerHTML = ['err', 'warn', 'info'].map(function (k) {
            return '<button data-f="' + k + '" class="' + (FILT[k] ? 'on' : '') + '">' + ({ err: '⛔ Lỗi', warn: '⚠ Cảnh báo', info: 'ℹ Thông tin' }[k]) + ' ' + n[k] + '</button>';
        }).join('') + '<span class="muted" style="margin-left:auto">' + (typeof rarities !== 'undefined' ? rarities.length : 0) + ' mục dữ liệu</span>';
        var h = items.filter(function (i) { return FILT[i.lv]; }).map(function (i) {
            return '<div class="hrow ' + i.lv + '"' + (i.id ? ' data-id="' + esc(i.id) + '"' : '') + '><b>' + ({ err: '⛔', warn: '⚠', info: 'ℹ' }[i.lv]) + '</b>' +
                (i.id ? '<span class="hid">' + esc(i.id) + '</span>' : '') + '<span>' + esc(i.msg) + '</span></div>';
        }).join('') || '<div class="muted" style="padding:10px">Không có mục nào ở bộ lọc này 🎉</div>';
        var st = res.stats, order2 = ['uncommon', 'rare', 'epic', 'legendary', 'mythic', 'exclusive'];
        h += '<div class="hstat"><h4>Khung chỉ số theo độ hiếm (tính từ dữ liệu hiện tại — dùng để cân bằng nhân vật mới)</h4><table><tr><th>Độ hiếm</th><th>n</th><th>ATK min / giữa / max</th><th>HP min / giữa / max</th></tr>' +
            order2.filter(function (k) { return st[k]; }).map(function (k) {
                var a = st[k].atk, b = st[k].hp;
                return '<tr><td>' + k + '</td><td>' + a.length + '</td><td>' + Math.min.apply(0, a) + ' / ' + med(a) + ' / ' + Math.max.apply(0, a) + '</td><td>' + Math.min.apply(0, b) + ' / ' + med(b) + ' / ' + Math.max.apply(0, b) + '</td></tr>';
            }).join('') + '</table></div>';
        $('#hList').innerHTML = h;
    }
    var last = null;
    async function open() {
        $('#health').style.display = 'flex'; $('#hList').innerHTML = '<div class="muted" style="padding:10px">Đang kiểm tra…</div>';
        last = await run(); render(last);
    }
    function init(S_) {
        S = S_;
        $('#btnHealth').onclick = open;
        $('#hClose').onclick = function () { $('#health').style.display = 'none'; };
        $('#hSum').addEventListener('click', function (e) { var b = e.target.closest('button[data-f]'); if (!b) return; FILT[b.dataset.f] = !FILT[b.dataset.f]; if (last) render(last); });
        $('#hList').addEventListener('click', function (e) { var r = e.target.closest('.hrow[data-id]'); if (!r) return; $('#health').style.display = 'none'; S.openInStudio(r.dataset.id); });
    }
    return { init: init, run: run, open: open, unbalanced: unbalanced };
})();
