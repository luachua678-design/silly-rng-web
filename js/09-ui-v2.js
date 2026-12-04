
/* =====================================================================
   SILLY RNG — UI/UX v2 (bổ sung). Không sửa logic game gốc.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  /* 0) Di chuyển tỉ lệ UI mặc định cũ (92%) sang 100% cho giao diện mới — chỉ 1 lần */
  try {
    if (!localStorage.getItem('ui2-migrated')) {
      var s = localStorage.getItem('ui-zoom-level');
      if (s === null || s === '92' || s === '88') localStorage.setItem('ui-zoom-level', '100');
      localStorage.setItem('ui2-migrated', '1');
    }
    var z = parseInt(localStorage.getItem('ui-zoom-level'), 10);
    if (z >= 30 && z <= 115) root.style.setProperty('--ui-scale', String(z / 100));
  } catch (e) {}

  /* 1) Máy yếu → tắt hiệu ứng trang trí đắt đỏ ở màn hình chính */
  try {
    var weak = (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
               (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    if (weak) root.classList.add('u-lite');
  } catch (e) {}

  /* 2) Nhãn cho thanh điều hướng dưới (+ trợ năng) */
  function labelNav() {
    var nav = document.querySelector('.bottom-controls');
    if (!nav) return;
    var map = { openSettingsModal: 'Cài đặt', vsOpenFriendsModal: 'Bạn bè', vsOpenProfileModal: 'Hồ sơ', vsOpenGuildHall: 'Hội quán' };
    [].forEach.call(nav.querySelectorAll('button[onclick]'), function (b) {
      var m = /^(\w+)/.exec(b.getAttribute('onclick') || '');
      var label = m && map[m[1]];
      if (label) { b.setAttribute('data-label', label); b.setAttribute('aria-label', label); if (!b.title) b.title = label; }
    });
  }

  /* 3) HUD: thanh EXP + sửa mốc EXP (game gốc ghi cứng /200, thực tế = level × 200) */
  function syncHud() {
    try {
      var gd = $('gold-display'); if (!gd) return;
      var bar = gd.querySelector('.hud-exp');
      if (!bar) { bar = document.createElement('span'); bar.className = 'hud-exp'; bar.innerHTML = '<i></i>'; gd.appendChild(bar); }
      var need = (typeof level === 'number' ? level : 1) * 200;
      var cur = typeof exp === 'number' ? exp : 0;
      bar.firstChild.style.width = Math.min(100, Math.max(0, cur / need * 100)) + '%';
      var ex = $('exp-display');
      if (ex && ex.nextSibling && ex.nextSibling.nodeType === 3) {
        var t = '/' + need + ')';
        if (ex.nextSibling.nodeValue.indexOf(t) !== 0) ex.nextSibling.nodeValue = t;
      }
    } catch (e) {}
  }
  if (typeof window.updateUI === 'function') {
    var _updateUI = window.updateUI;
    window.updateUI = function () { var r = _updateUI.apply(this, arguments); syncHud(); return r; };
  }

  /* 4) Đo chiều cao HUD để chừa chỗ cho nội dung bên dưới */
  function watchHud() {
    var hud = document.querySelector('.top-info-panel');
    if (!hud) return;
    var apply = function () { root.style.setProperty('--u-hud-h', hud.offsetHeight + 'px'); };
    apply();
    if (window.ResizeObserver) new ResizeObserver(apply).observe(hud);
    else window.addEventListener('resize', apply);
  }

  /* 5) Theo dõi cửa sổ đang mở → tạm dừng nền động (tiết kiệm CPU/GPU khi đánh trận) */
  function watchModals() {
    var modals = [].slice.call(document.querySelectorAll('.modal'));
    var update = function () {
      var open = modals.some(function (m) { var d = m.style.display; return d && d !== 'none'; });
      document.body.classList.toggle('u-has-modal', open);
    };
    var mo = new MutationObserver(update);
    modals.forEach(function (m) { mo.observe(m, { attributes: true, attributeFilter: ['style'] }); });
    update();

    /* chạm nền tối để đóng (chỉ các cửa sổ an toàn — KHÔNG áp dụng cho trận đấu / cấm-chọn) */
    var closable = { 'modal-settings': 1, 'modal-bg': 1, 'modal-zoom': 1, 'modal-top3': 1, 'modal-dex': 1,
      'passive-modal': 1, 'modal-friends': 1, 'modal-bot-team': 1, 'modal-profile-name': 1,
      'modal-guild-hall': 1, 'team-modal': 1, 'quirk-modal': 1, 'modal-gacha': 1 };
    modals.forEach(function (m) {
      if (!closable[m.id]) return;
      m.addEventListener('click', function (e) {
        if (e.target === m && typeof closeModal === 'function') closeModal(m.id);
      });
    });
  }

  function init() { labelNav(); syncHud(); watchHud(); watchModals(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
