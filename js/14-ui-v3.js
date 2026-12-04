
/* SILLY RNG — UI/UX v3 (quản lý cửa sổ, bộ sưu tập, chọn đá, thông báo). Không đổi logic game. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var modals = [].slice.call(document.querySelectorAll('.modal'));

  /* ---------- Toast ---------- */
  var toastEl = document.createElement('div');
  toastEl.id = 'u3-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- Bảng chọn nhân vật (thay cho prompt) ---------- */
  var picker = document.createElement('div');
  picker.id = 'u3-picker'; picker.className = 'modal';
  picker.innerHTML = '<div class="modal-content" style="max-width:520px"><h3 id="u3-pk-title" style="margin-top:0"></h3><p id="u3-pk-sub"></p>' +
    '<input id="u3-pk-search" type="search" placeholder="🔍 Tìm theo tên..." autocomplete="off"><div id="u3-pk-grid"></div>' +
    '<button class="action-btn" style="background:#444;width:100%;margin-top:10px" onclick="closeModal(\'u3-picker\')">HỦY</button></div>';
  document.body.appendChild(picker);
  modals.push(picker);
  var pkList = [], pkPick = null;
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function renderPicker() {
    var q = norm($('u3-pk-search').value), html = '';
    pkList.forEach(function (it, i) {
      if (q && norm(it.name).indexOf(q) < 0) return;
      html += '<button type="button" class="u3-pk-card" data-i="' + i + '"><div class="u3-pk-av">' + it.content + '</div><div class="u3-pk-name">' + it.name + '</div><div class="u3-pk-tag">' + (it.tag || '') + '</div></button>';
    });
    $('u3-pk-grid').innerHTML = html || '<div class="u3-empty" style="grid-column:1/-1">Không tìm thấy nhân vật.</div>';
  }
  function openPicker(title, sub, list, onPick) {
    pkList = list; pkPick = onPick;
    $('u3-pk-title').textContent = title; $('u3-pk-sub').textContent = sub; $('u3-pk-search').value = '';
    renderPicker(); picker.style.display = 'flex'; $('u3-pk-grid').scrollTop = 0;
  }
  $('u3-pk-search').addEventListener('input', renderPicker);
  $('u3-pk-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.u3-pk-card'); if (!b) return;
    var it = pkList[+b.getAttribute('data-i')]; closeModal('u3-picker'); if (it && pkPick) pkPick(it);
  });

  function refreshAfterStone() {
    save(); renderQuirkInventory(); updateBestTeam();
    var qg = $('quirk-gold'); if (qg) qg.innerText = gold;
  }
  var statName = { atk: 'Công', hp: 'HP', shield: 'Khiên' };
  window.useStone = function (stoneId) {
    var stoneIdx = quirkInventory.findIndex(function (s) { return s.id == stoneId; });
    var stone = quirkInventory[stoneIdx]; if (!stone) return;
    if (isDeleteMode) {
      if (confirm('Bạn có chắc muốn bán đá ' + stone.type.toUpperCase() + ' Cấp ' + stone.tier + ' lấy 30 Vàng không?')) {
        quirkInventory.splice(stoneIdx, 1); gold += 30; updateUI(); refreshAfterStone();
      }
      return;
    }
    if (unlockedIds.length === 0) return toast('Bạn chưa sở hữu nhân vật nào để lắp đá!');
    var owned = rarities.filter(function (r) { return unlockedIds.includes(r.id); }).map(function (c) {
      return { id: c.id, name: c.name, content: c.content, tag: equippedQuirks[c.id] ? 'Đang lắp đá' : '' };
    });
    openPicker('🔮 Chọn nhân vật lắp đá', 'Đá ' + (statName[stone.type] || stone.type) + ' cấp ' + stone.tier + ' · +' + (stone.bonus * 100).toFixed(1) + '%', owned, function (it) {
      var idx = quirkInventory.findIndex(function (s) { return s.id == stoneId; }); if (idx < 0) return;
      var st = quirkInventory[idx];
      if (equippedQuirks[it.id]) quirkInventory.push(equippedQuirks[it.id]);
      equippedQuirks[it.id] = st;
      quirkInventory.splice(quirkInventory.findIndex(function (s) { return s.id == stoneId; }), 1);
      refreshAfterStone(); toast('Đã lắp đá cấp ' + st.tier + ' cho ' + it.name);
    });
  };
  window.promptUnequip = function () {
    var ids = Object.keys(equippedQuirks);
    if (!ids.length) return toast('Chưa có nhân vật nào được lắp đá!');
    var list = ids.map(function (id) {
      var c = rarities.find(function (r) { return r.id === id; }), s = equippedQuirks[id];
      return c ? { id: id, name: c.name, content: c.content, tag: s.type.toUpperCase() + ' · cấp ' + s.tier } : null;
    }).filter(Boolean);
    openPicker('🔓 Chọn nhân vật tháo đá', 'Đá sẽ được cất lại vào kho.', list, function (it) {
      quirkInventory.push(equippedQuirks[it.id]); delete equippedQuirks[it.id];
      refreshAfterStone(); toast('Đã tháo đá khỏi ' + it.name);
    });
  };

  /* ---------- Quản lý lớp cửa sổ: cửa sổ "con" ẩn cửa sổ phía dưới, đóng thì trả lại ---------- */
  var CHILD = { 'modal-x10': 1, 'passive-modal': 1, 'modal-gift-results': 1, 'u3-picker': 1 };
  var NOX = { 'modal-battle': 1, 'modal-draft': 1 };
  var opened = {}, hiddenBy = {};
  function isOpen(m) { var d = m.style.display; return !!d && d !== 'none'; }
  function saveScroll(m) {
    var out = [];
    m.querySelectorAll('.modal-content, .dex-grid, .gift-grid, [id$="grid"], [id$="list"]').forEach(function (el) { if (el.scrollTop > 0) out.push([el, el.scrollTop]); });
    return out;
  }
  function onModalChange(m) {
    var now = isOpen(m), was = !!opened[m.id];
    opened[m.id] = now;
    if (now === was || !CHILD[m.id]) return;
    if (now) {
      var hidden = [];
      modals.forEach(function (o) {
        if (o !== m && isOpen(o)) { hidden.push({ el: o, display: o.style.display, sc: saveScroll(o) }); o.style.display = 'none'; }
      });
      hiddenBy[m.id] = hidden;
    } else {
      var h = hiddenBy[m.id]; delete hiddenBy[m.id];
      if (!h || modals.some(isOpen)) return;           /* đã mở cửa sổ khác → không bật lại cửa sổ cũ */
      h.forEach(function (r) { r.el.style.display = r.display; });
      requestAnimationFrame(function () { h.forEach(function (r) { r.sc.forEach(function (s) { s[0].scrollTop = s[1]; }); }); });
    }
  }
  var mo = new MutationObserver(function (list) { list.forEach(function (r) { onModalChange(r.target); }); });
  modals.forEach(function (m) { opened[m.id] = isOpen(m); mo.observe(m, { attributes: true, attributeFilter: ['style'] }); });

  /* nút ✕ + chạm nền đóng + phím Esc */
  var oldBackdrop = { 'modal-settings': 1, 'modal-bg': 1, 'modal-zoom': 1, 'modal-top3': 1, 'modal-dex': 1, 'passive-modal': 1, 'modal-friends': 1, 'modal-bot-team': 1, 'modal-profile-name': 1, 'modal-guild-hall': 1, 'team-modal': 1, 'quirk-modal': 1, 'modal-gacha': 1 };
  modals.forEach(function (m) {
    if (NOX[m.id]) return;
    var c = m.querySelector('.modal-content'); if (!c || c.querySelector('.u3-xwrap')) return;
    var w = document.createElement('div'); w.className = 'u3-xwrap';
    w.innerHTML = '<button type="button" class="u3-x" aria-label="Đóng">✕</button>';
    w.firstChild.addEventListener('click', function () { closeModal(m.id); });
    c.insertBefore(w, c.firstChild);
    if (!oldBackdrop[m.id]) m.addEventListener('click', function (e) { if (e.target === m) closeModal(m.id); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    for (var i = modals.length - 1; i >= 0; i--) {
      var m = modals[i]; if (isOpen(m) && !NOX[m.id]) { closeModal(m.id); e.preventDefault(); return; }
    }
  });

  /* ---------- Gacha: vàng, trạng thái nút, hiệu ứng lộ kết quả, roll lại ---------- */
  function syncGacha() {
    var g = $('u3-gacha-gold'); if (g) g.textContent = (typeof gold === 'number' ? gold : 0).toLocaleString('vi-VN');
    var b1 = $('roll-btn'), b10 = $('roll-x10-btn'), ag = $('u3-roll-again');
    if (b1) b1.classList.toggle('u3-poor', gold < 36);
    if (b10) b10.classList.toggle('u3-poor', gold < 350);
    if (ag) ag.classList.toggle('u3-poor', gold < 350);
  }
  if (typeof window.updateUI === 'function') {
    var _u = window.updateUI;
    window.updateUI = function () { var r = _u.apply(this, arguments); syncGacha(); return r; };
  }
  var mg = $('modal-gacha'); if (mg) new MutationObserver(function () { if (isOpen(mg)) syncGacha(); }).observe(mg, { attributes: true, attributeFilter: ['style'] });
  var dc = $('display-content');
  if (dc) new MutationObserver(function () { dc.classList.remove('u3-flash'); void dc.offsetWidth; dc.classList.add('u3-flash'); }).observe(dc, { childList: true });
  window.ui3RollAgain = function () { closeModal('modal-x10'); roll(10); };
  syncGacha();

  /* ---------- Nút Cutscene trên thanh dưới ---------- */
  var cb = $('toggle-cutscene-btn');
  function syncCut() {
    if (!cb) return;
    var on = typeof cutsceneEnabled !== 'undefined' && cutsceneEnabled;
    cb.setAttribute('data-on', on ? '1' : '0'); cb.setAttribute('aria-pressed', on ? 'true' : 'false');
    cb.innerHTML = '<span class="u3-ni">🎬</span><span class="u3-nl">Cutscene ' + (on ? 'bật' : 'tắt') + '</span>';
  }
  if (cb) {
    new MutationObserver(function () { if (/CUTSCENE:/.test(cb.textContent)) syncCut(); }).observe(cb, { childList: true });
    syncCut();
  }

  /* ---------- Bộ sưu tập: bộ lọc + tìm kiếm + tiến độ ---------- */
  var dexF = 'all', dexIO = null;
  function applyDex() {
    var grid = $('dex-grid'); if (!grid) return;
    var q = norm($('u3-dex-search').value), shown = 0;
    [].forEach.call(grid.children, function (el, i) {
      var r = rarities[i]; if (!r) return;
      var own = unlockedIds.includes(r.id), ok = true;
      if (dexF === 'owned') ok = own;
      else if (dexF === 'missing') ok = !own;
      else if (dexF === 'evo') ok = own && !!getEvolveData(r.id) && canEvolve(r.id);
      if (ok && q) ok = own && norm(r.name).indexOf(q) >= 0;
      el.classList.toggle('u3-hide', !ok); if (ok) shown++;
    });
    $('u3-dex-empty').style.display = shown ? 'none' : 'block';
  }
  function setupDex() {
    var total = rarities.length || 1;
    $('u3-dex-bar').style.width = Math.min(100, unlockedIds.length / total * 100) + '%';
    applyDex();
    /* tạm dừng animation các thẻ nằm ngoài khung nhìn → mượt hơn trên điện thoại */
    if (dexIO) dexIO.disconnect();
    if ('IntersectionObserver' in window) {
      dexIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('u3-off', !e.isIntersecting); }); }, { root: $('dex-grid'), rootMargin: '120px' });
      [].forEach.call($('dex-grid').children, function (el) { dexIO.observe(el); });
    }
  }
  if (typeof window.openDex === 'function') {
    var _od = window.openDex;
    window.openDex = function () { var r = _od.apply(this, arguments); setupDex(); $('dex-grid').scrollTop = 0; return r; };
  }
  $('u3-dex-search').addEventListener('input', applyDex);
  $('u3-dex-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    dexF = b.getAttribute('data-f');
    [].forEach.call($('u3-dex-chips').children, function (x) { x.classList.toggle('on', x === b); });
    applyDex(); $('dex-grid').scrollTop = 0;
  });
})();

