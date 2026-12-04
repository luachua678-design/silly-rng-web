/* =====================================================================
   Móc asset vào game cũ mà KHÔNG sửa logic gốc:
   - nền: thêm ảnh/video + nhạc theo nền (bọc changeBg)
   - nút bấm: âm thanh click
   - nút "ÂM THANH" trong Cài đặt
   ===================================================================== */
(function () {
  'use strict';
  const M = window.GAME_ASSETS;

  // 1) Đăng ký nền mới khai báo trong manifest (nếu chưa có trong bgData)
  Object.keys(M.backgrounds).forEach(id => {
    if (!bgData[id] && M.backgrounds[id].name) bgData[id] = { name: M.backgrounds[id].name, html: '' };
  });

  // 2) Áp ảnh/video/nhạc cho nền hiện tại
  function applyBackgroundMedia(id) {
    const cont = document.getElementById('dynamic-bg-container');
    const old = cont && cont.querySelector('.asset-bg-layer'); if (old) old.remove();
    const cfg = M.backgrounds[id] || {};
    if (cont && (cfg.video || cfg.image)) {
      const html = cfg.video
        ? '<video class="asset-bg-layer" src="' + cfg.video + '" autoplay loop muted playsinline></video>'
        : '<img class="asset-bg-layer" src="' + cfg.image + '" alt="" draggable="false">';
      cont.insertAdjacentHTML('afterbegin', html);
      document.body.style.backgroundColor = 'transparent';
    }
    GameAudio.playBgm(cfg.bgm || M.audio.defaultBgm || null);
  }
  const _changeBg = window.changeBg;
  window.changeBg = function (id) { _changeBg.apply(this, arguments); applyBackgroundMedia(id); };
  applyBackgroundMedia(currentBg);   // nền đã lưu từ lần chơi trước

  // 3) SFX click cho mọi nút
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) GameAudio.sfx('click'); }, true);

  // 4) Nút Âm thanh trong Cài đặt
  const box = document.querySelector('#modal-settings .modal-content > div');
  if (box && !document.getElementById('btn-audio')) {
    const b = document.createElement('button');
    b.id = 'btn-audio'; b.className = 'action-btn';
    b.style.cssText = 'background:#2d3436;color:#fff;';
    b.onclick = () => { closeModal('modal-settings'); GameAudio.openPanel(); };
    box.insertBefore(b, box.firstChild); GameAudio._refreshUi();
  }

  // 5) Tải trước file khai báo trong manifest.preload
  if (M.preload && M.preload.length) Assets.preload(M.preload);
})();
