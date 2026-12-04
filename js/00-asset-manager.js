/* =====================================================================
   AssetManager — đọc assets/manifest.js, tạo HTML ảnh/GIF/video, tải trước.
   Dùng thẻ <script> thường: chạy được khi mở file trực tiếp (file://).
   ===================================================================== */
(function () {
  'use strict';
  const M = window.GAME_ASSETS || (window.GAME_ASSETS = {});
  M.characters = M.characters || {}; M.backgrounds = M.backgrounds || {};
  M.audio = M.audio || {}; M.audio.bgm = M.audio.bgm || {}; M.audio.sfx = M.audio.sfx || {};

  const VIDEO_RE = /\.(webm|mp4|m4v|ogv)(\?.*)?$/i;
  const AUDIO_RE = /\.(mp3|ogg|wav|m4a|aac)(\?.*)?$/i;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const Assets = {
    isVideo: p => VIDEO_RE.test(p),
    isAudio: p => AUDIO_RE.test(p),

    /* HTML cho 1 file media. opts: {cls, fallbackId} */
    mediaHTML(path, opts) {
      opts = opts || {};
      const src = esc(path), cls = 'char-art ' + (opts.cls || '');
      const fb = opts.fallbackId ? ' data-fb="' + esc(opts.fallbackId) + '"' : '';
      if (Assets.isVideo(path))
        return '<video class="' + cls + '" src="' + src + '" autoplay loop muted playsinline webkit-playsinline disablepictureinpicture' + fb + ' onerror="Assets._fail(this)"></video>';
      return '<img class="' + cls + '" src="' + src + '" alt="" draggable="false" decoding="async"' + fb + ' onerror="Assets._fail(this)">';
    },

    /* File lỗi -> trả lại hình CSS cũ của nhân vật */
    _fail(el) {
      try {
        const id = el.getAttribute('data-fb');
        const c = (typeof rarities !== 'undefined') && rarities.find(x => x.id === id);
        const wrap = el.closest('.char-art-wrap');
        console.warn('[Assets] không tải được', el.currentSrc || el.src, '-> dùng hình CSS cũ');
        if (c && c.contentCss != null) {
          c.content = c.contentCss; c.hasArt = false;           // lần render sau dùng CSS cũ
          if (wrap) wrap.outerHTML = c.contentCss;              // và thay ngay tại chỗ
        } else if (wrap) wrap.style.visibility = 'hidden';
      } catch (e) { /* bỏ qua */ }
    },

    /* Thay content của các nhân vật có art trong manifest.
       Toàn bộ game đọc c.content nên mọi màn hình tự dùng art mới. */
    applyCharacterArt() {
      if (typeof rarities === 'undefined') return 0;
      let n = 0;
      rarities.forEach(c => {
        const cfg = M.characters[c.id];
        if (!cfg || !cfg.art) return;
        if (c.contentCss == null) c.contentCss = c.content;     // giữ bản gốc để fallback
        const size = cfg.size ? ' style="--art-size:' + (+cfg.size || 48) + 'px"' : '';
        c.content = '<div class="char-art-wrap' + (cfg.float ? ' art-float' : '') + '"' + size + '>' +
                    Assets.mediaHTML(cfg.art, { fallbackId: c.id }) + '</div>';
        c.hasArt = true; n++;
      });
      if (n) console.log('[Assets] đã áp dụng art cho', n, 'nhân vật');
      return n;
    },

    /* Tải trước danh sách đường dẫn. Không bao giờ reject. onProgress(done,total) */
    preload(paths, onProgress) {
      paths = (paths || []).filter(Boolean);
      let done = 0; const total = paths.length;
      const tick = () => { done++; onProgress && onProgress(done, total); };
      return Promise.all(paths.map(p => new Promise(res => {
        let fin = false; const end = () => { if (!fin) { fin = true; tick(); res(); } };
        setTimeout(end, 8000);
        try {
          if (Assets.isVideo(p)) { const v = document.createElement('video'); v.preload = 'auto'; v.muted = true; v.onloadeddata = end; v.onerror = end; v.src = p; }
          else if (Assets.isAudio(p)) { const a = new Audio(); a.preload = 'auto'; a.oncanplaythrough = end; a.onerror = end; a.src = p; }
          else { const i = new Image(); i.onload = end; i.onerror = end; i.src = p; }
        } catch (e) { end(); }
      }))).then(() => ({ total }));
    },

    /* Tất cả đường dẫn đang khai báo (để preload hết nếu muốn) */
    allPaths() {
      const out = [];
      Object.values(M.characters).forEach(c => c.art && out.push(c.art));
      Object.values(M.backgrounds).forEach(b => { b.image && out.push(b.image); b.video && out.push(b.video); });
      Object.values(M.audio.bgm).forEach(p => out.push(p));
      Object.values(M.audio.sfx).forEach(p => out.push(p));
      return out;
    }
  };
  window.Assets = Assets;
})();
