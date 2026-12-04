
/* TRAO ĐỔI DANH DỰ VÀNG — bộ khung. Thêm nhân vật độc quyền: xem HONOR_SHOP bên dưới. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* =====================================================================
     DANH SÁCH VẬT PHẨM ĐỔI — thêm nhân vật exclusive vào đây
     1) Thêm nhân vật vào mảng `rarities` của game với:  exclusive: true, chance: 0
     2) Thêm 1 dòng ở đây:  { id: 'ten_duy_nhat', char: 'id_nhan_vat', price: 500, limit: 1 }
        - price: giá (Danh Dự Vàng)   - limit: số lần được đổi tối đa (đổi lại khi đã có = +1 dupe)
     Nhân vật chưa tồn tại trong game sẽ hiện thành ô "Sắp ra mắt".
     ===================================================================== */
  var HONOR_SHOP = [
  { id: 'ex_veldora', char: 'veldora_tempest', price: 2500, limit: 4 },
    { id: 'ex_benimaru', char: 'benimaru_flame_lord', price: 4500, limit: 4 },
    { id: 'ex_shion', char: 'shion_kijin', price: 1500, limit: 4 },
  ];
  window.HONOR_SHOP = HONOR_SHOP;     /* có thể thêm vật phẩm từ nơi khác: HONOR_SHOP.push({...}) */
  var SOON_SLOTS = 4;                 /* số ô "Sắp ra mắt" hiển thị để làm bộ khung */
  var DROP_PVE = 0.05, DROP_GACHA = 0.20, MIN_AMT = 1, MAX_AMT = 333;

  function fmt(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function toast(m, t) { if (window.rxToast) window.rxToast(m, t); }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- Dữ liệu ---------- */
  var honor = parseInt(localStorage.getItem('honorPts'), 10) || 0;
  var bought = {}; try { bought = JSON.parse(localStorage.getItem('honorBought')) || {}; } catch (e) { bought = {}; }
  var stats = {}; try { stats = JSON.parse(localStorage.getItem('honorStats')) || {}; } catch (e) { stats = {}; }
  function persist() {
    try { localStorage.setItem('honorPts', String(honor)); localStorage.setItem('honorBought', JSON.stringify(bought)); localStorage.setItem('honorStats', JSON.stringify(stats)); } catch (e) {}
  }

  /* ---------- Biểu tượng ---------- */
  function emblem(px) {
    return '<span class="hd-emblem" style="--s:' + px + 'px"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="url(#hd-gold)" stroke="#fff3b8" stroke-width="1"/><circle cx="16" cy="16" r="10.6" fill="none" stroke="#8a5a00" stroke-width=".9" opacity=".7"/>' +
      '<path d="M9 20.5 L8 11 L13 15 L16 8.5 L19 15 L24 11 L23 20.5 Z" fill="#fff8d6" stroke="#a8740a" stroke-width=".9" stroke-linejoin="round"/><rect x="9" y="21.4" width="14" height="2.2" rx="1" fill="#fff8d6" stroke="#a8740a" stroke-width=".7"/>' +
      '<circle cx="16" cy="8.2" r="1.2" fill="#ff5a7a"/></svg><i></i><i></i></span>';
  }
  function updateHud() {
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    set('hd-hud-n', fmt(honor)); set('hd-bal', fmt(honor)); set('hd-enter-n', fmt(honor));
    document.querySelectorAll('.hd-cnt-n').forEach(function (e) { e.textContent = fmt(honor); });
  }
  function pulseHud() { var h = $('hd-hud'); if (!h) return; h.classList.remove('hd-gain'); void h.offsetWidth; h.classList.add('hd-gain'); }

  /* ---------- Nhân vật ---------- */
  function findChar(id) { return typeof rarities === 'undefined' ? null : rarities.filter(function (c) { return c.id === id; })[0] || null; }
  function owned(id) { return typeof unlockedIds !== 'undefined' && unlockedIds.indexOf(id) >= 0; }

  /* ---------- Shop ---------- */
  function renderShop() {
    var html = '', i;
    HONOR_SHOP.forEach(function (it, idx) {
      var c = findChar(it.char);
      if (!c) { html += soonCard(); return; }
      var n = bought[it.id] || 0, lim = it.limit || 1, maxed = n >= lim && owned(c.id);
      var can = honor >= it.price;
      html += '<div class="hd-card ' + (maxed ? 'hd-owned' : (can ? '' : 'hd-poor')) + '" data-i="' + idx + '"><div class="hd-ribbon">EXCLUSIVE</div>' +
        '<div class="hd-frame"><div class="hd-av">' + c.content + '</div></div><div class="hd-name">' + c.name + '</div>' +
        '<div class="hd-stats">⚔️ ' + (c.atk || 0) + ' · ❤️ ' + (c.hp || 0) + ((c.shield || 0) ? ' · 🛡️ ' + c.shield : '') + '</div>' +
        '<button type="button" class="hd-buy" ' + (maxed ? 'disabled' : '') + '>' + (maxed ? '✔ ĐÃ SỞ HỮU' : emblem(18) + ' ' + fmt(it.price)) + '</button></div>';
    });
    var soon = Math.max(0, SOON_SLOTS - HONOR_SHOP.filter(function (it) { return !!findChar(it.char); }).length);
    for (i = 0; i < soon; i++) html += soonCard();
    $('hd-grid').innerHTML = html;
    $('hd-bal-ic').innerHTML = emblem(24);
    updateHud();
  }
  function soonCard() {
    return '<div class="hd-card hd-soon"><div class="hd-ribbon">EXCLUSIVE</div><div class="hd-frame"><div class="hd-av">🔒</div></div><div class="hd-name">Sắp ra mắt</div><div class="hd-stats">Nhân vật độc quyền</div><button type="button" class="hd-buy" disabled>' + emblem(18) + ' ???</button></div>';
  }
  window.honorOpenShop = function () {
    ['gift-banner-select', 'modal-gacha'].forEach(function (id) { var m = $(id); if (m) m.style.display = 'none'; });
    $('hd-crest').innerHTML = emblem(54);
    renderShop(); var mc = $('modal-honor').querySelector('.modal-content'); if (mc) mc.scrollTop = 0;
    $('modal-honor').style.display = 'flex';
  };
  $('hd-grid').addEventListener('click', function (e) {
    var card = e.target.closest('.hd-card'); if (!card || !card.hasAttribute('data-i')) return;
    if (card.classList.contains('hd-owned')) return;
    var it = HONOR_SHOP[+card.getAttribute('data-i')], c = it && findChar(it.char); if (!c) return;
    if (honor < it.price) return toast('Chưa đủ Danh Dự Vàng! Cần ' + fmt(it.price) + ', bạn có ' + fmt(honor) + '.', 'bad');
    askBuy(it, c);
  });
  function askBuy(it, c) {
    var dupe = owned(c.id);
    $('hd-cbox').innerHTML = '<div class="hd-frame"><div class="hd-av">' + c.content + '</div></div><div style="font-weight:900;font-size:16px">' + c.name + '</div>' +
      '<p>Đổi <b>' + fmt(it.price) + '</b> ' + emblem(15) + ' Danh Dự Vàng để nhận nhân vật độc quyền này?' + (dupe ? '<br><span style="color:#9fe6ff">Bạn đã có — sẽ nhận +1 cấp trùng (dupe).</span>' : '') + '<br><small>Còn lại sau khi đổi: ' + fmt(honor - it.price) + '</small></p>' +
      '<div class="hd-crow"><button class="hd-no">HỦY</button><button class="hd-yes">XÁC NHẬN ĐỔI</button></div>';
    $('hd-confirm').classList.add('hd-on');
    $('hd-cbox').querySelector('.hd-no').onclick = function () { $('hd-confirm').classList.remove('hd-on'); };
    $('hd-cbox').querySelector('.hd-yes').onclick = function () { $('hd-confirm').classList.remove('hd-on'); doBuy(it, c); };
  }
  function doBuy(it, c) {
    if (honor < it.price) return;
    var n = bought[it.id] || 0; if (n >= (it.limit || 1) && owned(c.id)) return;
    honor -= it.price; bought[it.id] = n + 1; stats.spent = (stats.spent || 0) + it.price;
    var dupe = owned(c.id);
    if (dupe) dupeCounts[c.id] = (dupeCounts[c.id] || 0) + 1; else unlockedIds.push(c.id);
    persist(); try { save(); } catch (e) {} try { updateUI(); } catch (e) {}
    try { if (typeof updateBestTeam === 'function') updateBestTeam(); if (typeof renderTeamManagement === 'function') renderTeamManagement(); } catch (e) {}
    renderShop(); showClaim(c, dupe);
  }

  /* ---------- Overlay: rương / nhận nhân vật ---------- */
  var queue = [], showing = false, fx = null;
  function chestSVG() {
    var body = '<svg class="hd-body" viewBox="0 0 220 120" aria-hidden="true"><rect x="12" y="14" width="196" height="100" rx="12" fill="url(#hd-wood)" stroke="#ffd54a" stroke-width="3"/>' +
      '<rect x="48" y="14" width="18" height="100" fill="url(#hd-gold)"/><rect x="154" y="14" width="18" height="100" fill="url(#hd-gold)"/><rect x="12" y="92" width="196" height="12" fill="url(#hd-gold)" opacity=".9"/>' +
      '<rect x="12" y="14" width="196" height="12" fill="url(#hd-gold)"/><rect x="92" y="6" width="36" height="42" rx="7" fill="url(#hd-gold)" stroke="#8a5a00" stroke-width="2"/>' +
      '<circle cx="110" cy="24" r="6" fill="#3a1a00"/><rect x="107.5" y="24" width="5" height="14" rx="2" fill="#3a1a00"/></svg>';
    var lid = '<svg class="hd-lid" viewBox="0 0 220 88" aria-hidden="true"><path d="M12 80 Q12 8 110 8 Q208 8 208 80 Z" fill="url(#hd-wood)" stroke="#ffd54a" stroke-width="3"/>' +
      '<path d="M48 80 Q50 12 66 10 L66 80 Z" fill="url(#hd-gold)"/><path d="M154 80 L154 10 Q170 12 172 80 Z" fill="url(#hd-gold)"/><rect x="12" y="70" width="196" height="14" rx="4" fill="url(#hd-gold)" stroke="#8a5a00" stroke-width="1.5"/>' +
      '<circle cx="110" cy="22" r="10" fill="#ff4f7a" stroke="#fff3b0" stroke-width="2.5"/><circle cx="106" cy="18" r="3" fill="#fff" opacity=".8"/></svg>';
    return body + lid;
  }
  function makeFx(cls) {
    if (fx) fx.remove();
    fx = document.createElement('div'); fx.id = 'hd-fx'; fx.className = cls || '';
    var st = '', i; for (i = 0; i < 34; i++) st += '<i style="left:' + rnd(0, 100).toFixed(1) + '%;top:' + rnd(0, 100).toFixed(1) + '%;--d:' + rnd(0, 2).toFixed(2) + 's;--s:' + rnd(2, 5).toFixed(1) + 'px"></i>';
    fx.innerHTML = '<div class="hd-rays"></div><div class="hd-stars">' + st + '</div><div class="hd-flash"></div><div class="hd-stage" id="hd-stage"></div>';
    document.body.appendChild(fx); return fx;
  }
  function burst(n, big) {
    if (!fx) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
    var st = $('hd-stage'), i;
    for (i = 0; i < n; i++) {
      var p = document.createElement('b'); p.className = 'hd-pcl' + (i % 3 === 0 ? ' hd-sp' : '');
      var ang = rnd(-Math.PI * .95, -Math.PI * .05), d = rnd(70, big ? 190 : 150);
      p.style.setProperty('--x', (Math.cos(ang) * d * 1.2).toFixed(0) + 'px'); p.style.setProperty('--y', (Math.sin(ang) * d).toFixed(0) + 'px');
      p.style.setProperty('--g', rnd(180, 420).toFixed(0) + 'px'); p.style.setProperty('--sz', rnd(6, i % 3 === 0 ? 16 : 11).toFixed(1) + 'px'); p.style.setProperty('--t', rnd(1.1, 1.9).toFixed(2) + 's');
      p.addEventListener('animationend', function () { if (this.parentNode) this.parentNode.removeChild(this); });
      st.appendChild(p);
    }
  }
  function countUp(el, to, ms) {
    var t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / ms); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1 && document.body.contains(el)) requestAnimationFrame(step); })(t0);
  }
  function tierOf(a) { return a >= 250 ? 3 : (a >= 100 ? 2 : 1); }
  var TIER_TXT = { 1: 'RƯƠNG DANH DỰ', 2: '✦ RƯƠNG DANH DỰ VÀNG ✦', 3: '👑 RƯƠNG HOÀNG GIA 👑' };

  function showChest(c) {
    showing = true; var t = tierOf(c.amt), opened = false;
    makeFx('hd-t' + t);
    $('hd-stage').innerHTML = '<div class="hd-src">' + c.src + '</div><div class="hd-chest" id="hd-chestbtn"><div class="hd-glow"></div>' + chestSVG() + '<i class="hd-gl"></i><i class="hd-gl"></i><i class="hd-gl"></i></div>' +
      '<div class="hd-hint" id="hd-hint">CHẠM ĐỂ MỞ RƯƠNG</div>' +
      '<div class="hd-reveal"><div class="hd-big">' + emblem(46) + '</div><div class="hd-num" id="hd-num">0</div><div class="hd-lbl">DANH DỰ VÀNG</div><div class="hd-tier">' + TIER_TXT[t] + '</div><div class="hd-bal">Số dư: <b>' + fmt(honor) + '</b></div></div>' +
      '<div class="hd-actions"><button id="hd-ok">TIẾP TỤC</button><button class="hd-alt" id="hd-go">👑 Đến cửa hàng</button></div>';
    var open = function () {
      if (opened) return; opened = true; var hint = $('hd-hint'); if (hint) hint.style.visibility = 'hidden';
      fx.classList.add('hd-shake'); buzz(25);
      setTimeout(function () {
        fx.classList.remove('hd-shake'); fx.classList.add('hd-open'); burst(t === 3 ? 56 : t === 2 ? 38 : 24, t === 3); buzz(t === 3 ? [60, 40, 120, 40, 200] : [60, 30, 80]);
        setTimeout(function () { if (t === 3) burst(36, true); }, 350);
        setTimeout(function () { fx.classList.add('hd-done'); countUp($('hd-num'), c.amt, t === 3 ? 1400 : 900); }, 750);
      }, 520);
    };
    $('hd-chestbtn').onclick = open; fx.addEventListener('click', function (e) { if (!opened && !e.target.closest('button')) open(); });
    $('hd-ok').onclick = function () { closeFx(); };
    $('hd-go').onclick = function () { closeFx(true); honorOpenShop(); };
  }
  function showClaim(ch, dupe) {
    showing = true; makeFx('hd-t3 hd-open hd-done'); $('hd-stage').style.justifyContent = 'center';
    $('hd-stage').innerHTML = '<div class="hd-reveal" style="position:relative;top:0;opacity:1;transform:none"><div class="hd-lbl" style="margin-bottom:10px">' + (dupe ? 'NHẬN THÊM' : 'CHÀO MỪNG') + '</div><div class="hd-claimav">' + ch.content + '</div>' +
      '<div class="hd-num" style="font-size:30px;margin-top:14px;line-height:1.2">' + ch.name + '</div><div class="hd-tier">👑 NHÂN VẬT ĐỘC QUYỀN 👑</div></div>' +
      '<div class="hd-actions" style="position:relative;top:0;display:flex;margin-top:22px"><button id="hd-ok">TUYỆT VỜI</button></div>';
    burst(60, true); setTimeout(function () { burst(40, true); }, 400); buzz([60, 40, 120, 40, 200]);
    $('hd-ok').onclick = function () { closeFx(); };
  }
  function closeFx(skipNext) {
    if (fx) { fx.remove(); fx = null; }
    showing = false; updateHud(); pulseHud();
    if (!skipNext) next();
  }
  function next() { var c = queue.shift(); if (c) showChest(c); }
  function enqueue(src) {
    var amt = MIN_AMT + Math.floor(Math.random() * (MAX_AMT - MIN_AMT + 1));
    honor += amt; stats.chests = (stats.chests || 0) + 1; stats.earned = (stats.earned || 0) + amt; persist();
    queue.push({ amt: amt, src: src }); updateHud();
    if (!showing) next();
    return amt;
  }
  /* Điểm móc từ game */
  window.honorOnWin = function () { try { if (Math.random() < DROP_PVE) enqueue('Rương rơi từ chiến thắng'); } catch (e) { console.warn('honorOnWin', e); } };
  window.honorOnGacha = function () { try { if (Math.random() < DROP_GACHA) enqueue('Quà tặng kèm Gacha'); } catch (e) { console.warn('honorOnGacha', e); } };
  window.honorAdd = function (n) { honor += (parseInt(n, 10) || 0); persist(); updateHud(); return honor; };           /* test: honorAdd(1000) */
  window.honorTestChest = function () { return enqueue('Rương thử nghiệm'); };                                          /* test: honorTestChest() */

  /* ---------- Gắn vào trang ---------- */
  var hud = $('hd-hud'); if (hud) { hud.innerHTML = emblem(16) + '<b id="hd-hud-n">0</b>'; hud.onclick = function () { honorOpenShop(); }; }
  var enterHTML = function () { return '<button type="button" class="hd-enter" onclick="honorOpenShop()">' + emblem(26) + '<span style="text-align:left">TRAO ĐỔI DANH DỰ VÀNG<small>Đổi nhân vật độc quyền · không thể gacha</small></span><span class="hd-cnt">' + emblem(13) + ' <b class="hd-cnt-n">0</b></span></button>'; };
  var grid = document.querySelector('#gift-banner-select .gift-choice-grid');
  if (grid && !grid.querySelector('.hd-enter')) grid.insertAdjacentHTML('beforeend', enterHTML());
  var bg = document.querySelector('#modal-gacha .btn-group');
  if (bg && !document.querySelector('#modal-gacha .hd-enter')) bg.insertAdjacentHTML('afterend', enterHTML());
  if (typeof window.updateUI === 'function') { var _u = window.updateUI; window.updateUI = function () { var r = _u.apply(this, arguments); updateHud(); return r; }; }
  updateHud();
})();
