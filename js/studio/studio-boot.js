/* =====================================================================
   STUDIO BOOT — nạp dữ liệu game cho studio.html theo DANH SÁCH TỰ SINH từ index.html
   (không còn danh sách <script>/<link> viết tay trong studio.html / studio-app.js).
   - js/studio/studio-manifest.js (window.STUDIO_MANIFEST = {css:[..], js:[..]}) do studio-project.js ghi lại
     mỗi khi phát hiện index.html đổi (cần "🔌 Kết nối dự án" một lần).
   - Chưa có manifest → dùng danh sách mặc định bên dưới (chỉ là điểm xuất phát).
   ===================================================================== */
(function () {
    'use strict';
    window.__STUDIO_NO_AUTO = true;     // editor tự quản việc áp chỉnh sửa (tránh áp 2 lần)

    var DEF_CSS = ['css/00-assets.css', 'css/01-characters-1.css', 'css/02-characters-2.css', 'css/03-characters-3.css', 'css/04-characters-4.css',
        'css/05-ui-backgrounds.css', 'css/30-chars-rin.css', 'css/30-chars-rapi.css', 'css/30-chars-anis.css'];
    var DEF_JS = ['js/01-state-config.js', 'js/02-data-characters.js', 'js/02c-pack-rapi.js', 'js/02c-pack-anis.js',
        'js/90-studio-data.js', 'js/90-studio-order.js', 'js/90-studio-apply.js', 'js/battle/00-registry.js'];
    for (var i = 1; i <= 12; i++) DEF_JS.push('js/battle/skills-' + (i < 10 ? '0' : '') + i + '.js');
    DEF_JS.push('js/battle/skills-pack-rapi.js', 'js/battle/skills-pack-anis.js');

    var STAMP = Date.now();
    function load(src, optional) {
        return new Promise(function (res) {
            var s = document.createElement('script');
            s.async = false; s.src = src + (src.indexOf('?') < 0 ? '?t=' + STAMP : '');
            s.onload = function () { res(true); };
            s.onerror = function () { if (!optional) console.warn('studio-boot: không nạp được', src); res(false); };
            document.head.appendChild(s);
        });
    }
    (async function () {
        await load('js/studio/studio-manifest.js', true);
        var M = window.STUDIO_MANIFEST, ok = !!(M && M.css && M.css.length && M.js && M.js.length);
        window.StudioBoot = { css: ok ? M.css : DEF_CSS, js: ok ? M.js : DEF_JS, fromManifest: ok, defCss: DEF_CSS, defJs: DEF_JS, stamp: STAMP, missing: [] };
        for (var k = 0; k < StudioBoot.js.length; k++) { if (!(await load(StudioBoot.js[k], true))) StudioBoot.missing.push(StudioBoot.js[k]); }
        var mods = ['studio-io', 'studio-project', 'studio-health', 'studio-game', 'studio-app'];
        for (var m = 0; m < mods.length; m++) await load('js/studio/' + mods[m] + '.js');
    })();
})();
