/* =====================================================================
   STUDIO CORE + APPLY — dùng chung cho index.html (áp chỉnh sửa) và studio.html (editor)
   Dữ liệu: window.STUDIO_EDITS (js/90-studio-data.js), mỗi nhân vật:
     { root:'.rpi-container', rootAdd?:'stu-root-x', css:{ '<selector>': { prop:[value, important(0|1)] } },
       added:[{cls,tag:'div|img|video',parent:'<selector>',src?,name?}], extra:'<css thô>' }
   Trong index.html: nạp SAU mọi pack nhân vật (02c-*), TRƯỚC 02b-character-art.js.
   studio.html đặt window.__STUDIO_NO_AUTO = true trước khi nạp để KHÔNG tự áp (tránh áp 2 lần).
   ===================================================================== */
(function () {
    'use strict';
    var Core = {};

    var clean = function (v) { return String(v).replace(/[{}<]/g, ''); };

    /* Tăng độ ưu tiên: .root.root + <selector bắt đầu bằng .root> → thắng CSS gốc (không cần !important) */
    Core.boost = function (root, sel) { return root + root + sel; };

    Core.buildCss = function (edits) {
        var out = [];
        Object.keys(edits || {}).forEach(function (id) {
            var e = edits[id]; if (!e || !e.root) return;
            Object.keys(e.css || {}).forEach(function (sel) {
                var props = e.css[sel], decl = [];
                Object.keys(props).forEach(function (p) {
                    var a = props[p], val = Array.isArray(a) ? a[0] : a, imp = Array.isArray(a) ? a[1] : 0;
                    if (val === '' || val == null) return;
                    decl.push(clean(p) + ':' + clean(val) + (imp ? ' !important' : '') + ';');
                });
                if (decl.length) out.push(Core.boost(e.root, sel) + '{' + decl.join('') + '}');
            });
            if (e.extra) out.push('/* extra: ' + id + ' */\n' + String(e.extra).replace(/<\/style/gi, ''));
        });
        return out.join('\n');
    };

    Core.makeLayer = function (doc, a) {
        var el = doc.createElement(a.tag || 'div');
        el.className = a.cls;
        if (a.src) el.setAttribute('src', a.src);
        if (a.tag === 'video') {
            el.setAttribute('autoplay', ''); el.setAttribute('loop', ''); el.setAttribute('muted', '');
            el.setAttribute('playsinline', ''); el.muted = true;
        }
        if (a.tag === 'img') { el.setAttribute('alt', ''); el.setAttribute('draggable', 'false'); }
        return el;
    };

    /* Trả về HTML content đã chèn layer thêm / class gốc. Chỉ dùng DOM trong <template> (không chạy script). */
    Core.patchContent = function (html, e) {
        if (!e || (!(e.added && e.added.length) && !e.rootAdd)) return html;
        var t = document.createElement('template'); t.innerHTML = html;
        var root = t.content.firstElementChild; if (!root) return html;
        if (e.rootAdd) root.classList.add(e.rootAdd);
        (e.added || []).forEach(function (a) {
            var parent = null;
            try { parent = t.content.querySelector(a.parent); } catch (x) {}
            if (parent) parent.appendChild(Core.makeLayer(document, a));
        });
        return t.innerHTML;
    };

    /* Thứ tự: trả về MẢNG MỚI các phần tử của base theo `order` (mảng id).
       Id lạ/thừa bị bỏ; phần tử của base không có trong order chèn ngay sau phần tử đứng trước nó trong base. */
    Core.orderList = function (base, order) {
        var map = {}, seen = {}, known = [];
        base.forEach(function (r) { map[r.id] = r; });
        (order || []).forEach(function (id) { if (map[id] && !seen[id]) { seen[id] = 1; known.push(map[id]); } });
        if (!known.length) return base.slice();
        var res = known.slice(), prev = null;
        base.forEach(function (r) {
            if (seen[r.id]) { prev = r; return; }
            res.splice(prev ? res.indexOf(prev) + 1 : 0, 0, r); prev = r;
        });
        return res;
    };

    window.StudioCore = Core;
    if (window.__STUDIO_NO_AUTO) return;

    var O = window.STUDIO_ORDER;
    if (O && O.length && typeof rarities !== 'undefined') {
        var ord = Core.orderList(rarities, O);
        rarities.splice.apply(rarities, [0, rarities.length].concat(ord));   // đổi tại chỗ (rarities là const)
    }

    var E = window.STUDIO_EDITS;
    if (!E || typeof rarities === 'undefined') return;
    rarities.forEach(function (r) { if (E[r.id] && r.content) r.content = Core.patchContent(r.content, E[r.id]); });
    var css = Core.buildCss(E);
    if (css) {
        var st = document.createElement('style');
        st.id = 'studio-overrides'; st.textContent = css;
        document.head.appendChild(st);   // cuối <head> → sau mọi <link> CSS
    }
})();
