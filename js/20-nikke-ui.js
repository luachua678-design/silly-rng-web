/* =====================================================================
   SILLY RNG — Lobby kiểu NIKKE + chế độ xoay Dọc / Ngang / Tự động
   Chỉ dựng giao diện và gọi lại các hàm có sẵn của game. Không đổi logic.
   Nạp CUỐI CÙNG trong index.html.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, root = D.documentElement;
  var $ = function (id) { return D.getElementById(id); };
  var LS_MODE = 'nk-orient', LS_HERO = 'nk-hero';
  var MODE_LABEL = { auto: 'Tự động', landscape: 'Ngang', portrait: 'Dọc' };

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function call(name) {
    var a = [].slice.call(arguments, 1);
    try { var f = window[name]; if (typeof f === 'function') return f.apply(window, a); } catch (e) { console.warn('[nk]', name, e); }
  }
  function g(name, fb) { try { return (0, eval)('typeof ' + name + ' !== "undefined" ? ' + name + ' : undefined'); } catch (e) { return fb; } }
  function buzz() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }

  /* ---------- Biểu tượng (SVG nét mảnh) ---------- */
  var P = {
    squad: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    dex: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    lobby: '<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="12" r="2.6"/>',
    top: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/>',
    gacha: '<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/>',
    friends: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c3 .3 5 2.5 5 5.8"/>',
    guild: '<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
    quest: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    gift: '<rect x="4" y="10" width="16" height="10"/><path d="M12 10v10M3 7h18v3H3zM12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
    rot: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
    pve: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
    rank: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.6h-3a1.8 1.8 0 0 0 0 3.6h4"/>',
    star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    lb: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/><path d="M12 21.5V18"/>'
  };
  function ic(n, cls) { return '<i class="' + (cls || '') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg></i>'; }

  /* ---------- Dựng giao diện ---------- */
  function build() {
    var r = D.createElement('div');
    r.id = 'nk-root';
    r.innerHTML =
      '<div class="nk-bg"></div><div class="nk-shade"></div>' +

      '<section class="nk-hero" id="nk-hero">' +
        '<div class="nk-pad"></div>' +
        '<div class="nk-hc" id="nk-hc"></div>' +
        '<button class="nk-hc-hit" id="nk-hc-hit" aria-label="Mở đội hình"></button>' +
        '<div class="nk-empty" id="nk-empty" style="display:none"><b>Chưa có tướng ra trận</b><small>Quay Gacha để nhận tướng, rồi xếp vào đội hình.</small>' +
          '<button class="nk-cta" id="nk-empty-go"><span>Mở Gacha</span></button></div>' +
        '<div class="nk-plate" id="nk-plate">' +
          '<button class="nk-arrow" id="nk-prev" aria-label="Tướng trước">' + ic('prev') + '</button>' +
          '<div class="nk-plate-box"><b id="nk-hname">—</b><small id="nk-hsub"></small></div>' +
          '<button class="nk-arrow" id="nk-next" aria-label="Tướng sau">' + ic('next') + '</button>' +
          '<div class="nk-dots" id="nk-dots"></div>' +
        '</div>' +
      '</section>' +

      '<header class="nk-top">' +
        '<button class="nk-me" id="nk-me" aria-label="Hồ sơ">' +
          '<span class="nk-lv"><b id="nk-lv">1</b><small>LV</small></span>' +
          '<span class="nk-me-body"><span class="nk-name" id="nk-name">Người chơi</span>' +
            '<span class="nk-exp"><i id="nk-expf"></i></span>' +
            '<span class="nk-pow">Lực chiến <b id="nk-pow">0</b></span></span>' +
        '</button>' +
        '<div class="nk-res">' +
          '<div class="nk-chip gold">' + ic('coin') + '<b id="nk-gold">0</b></div>' +
          '<button class="nk-chip star" id="nk-star" aria-label="Limit Breaker">' + ic('star') + '<b id="nk-starn">0</b></button>' +
          '<button class="nk-chip honor" id="nk-honor" aria-label="Danh Dự Vàng">' + ic('crown') + '<b id="nk-honorn">0</b></button>' +
        '</div>' +
        '<div class="nk-tr"><div class="nk-clock"><span id="nk-clock">--:--:--</span><small>GIỜ VN</small></div>' +
          '<button class="nk-eye" id="nk-eye" aria-label="Độ mờ giao diện">' + ic('eye') + '<small id="nk-eye-l">100%</small></button>' +
          '<button class="nk-gear" id="nk-gear" aria-label="Cài đặt">' + ic('gear') + '</button></div>' +
      '</header>' +

      '<aside class="nk-rail">' +
        '<button class="nk-rb" id="nk-b-friends">' + ic('friends') + '<span>Bạn bè</span><b class="nk-dot" id="nk-d-friends"></b></button>' +
        '<button class="nk-rb" id="nk-b-guild">' + ic('guild') + '<span>Hội quán</span></button>' +
        '<button class="nk-rb" id="nk-b-quest">' + ic('quest') + '<span>Nhiệm vụ</span><b class="nk-dot" id="nk-d-quest"></b></button>' +
        '<button class="nk-rb" id="nk-b-gift">' + ic('gift') + '<span>Quà ngày</span><b class="nk-dot plain" id="nk-d-gift"></b></button>' +
        '<button class="nk-rb" id="nk-b-rot" aria-label="Xoay màn hình">' + ic('rot') + '<span id="nk-rot-l">Tự động</span></button>' +
      '</aside>' +

      '<section class="nk-band">' +
        '<div class="nk-shops">' +
          '<button class="nk-tile" id="nk-t-shop">' + ic('flask', 'ic') + '<span class="tx"><b>Cửa hàng</b><small id="nk-shop-s">Thuốc buff</small></span><span class="buff">●</span></button>' +
          '<button class="nk-tile lb" id="nk-t-lb">' + ic('lb', 'ic') + '<span class="tx"><b>Limit Break</b><small>★ <b id="nk-lbn">0</b> sao</small></span></button>' +
          '<button class="nk-tile quirk" id="nk-t-quirk">' + ic('gem', 'ic') + '<span class="tx"><b>Đá Quirk</b><small>Tăng chỉ số</small></span></button>' +
        '</div>' +
        '<div class="nk-act">' +
          '<div class="nk-rank"><b id="nk-rank">Dũng Sĩ 1</b><small id="nk-streak">Chuỗi thắng 0</small></div>' +
          '<button class="nk-tile nk-big pve" id="nk-t-pve">' + ic('pve', 'ic') + '<span class="tx"><b>PVE</b><small>Tiêu diệt quái</small></span></button>' +
          '<button class="nk-tile nk-big rank" id="nk-t-rank">' + ic('rank', 'ic') + '<span class="tx"><b>Đấu Rank</b><small>Leo bảng xếp hạng</small></span></button>' +
        '</div>' +
      '</section>' +

      '<nav class="nk-dock"><div class="nk-dock-in">' +
        '<button class="nk-nav" id="nk-n-squad">' + ic('squad') + '<span>Đội hình</span></button>' +
        '<button class="nk-nav" id="nk-n-dex">' + ic('dex') + '<span>Sưu tập</span></button>' +
        '<button class="nk-nav on" id="nk-n-lobby">' + ic('lobby') + '<span>Sảnh</span></button>' +
        '<button class="nk-nav" id="nk-n-top">' + ic('top') + '<span>Top 3</span></button>' +
        '<button class="nk-nav" id="nk-n-gacha">' + ic('gacha') + '<span>Gacha</span></button>' +
      '</div></nav>' +
      '<div id="nk-toast" role="status"></div>';
    D.body.appendChild(r);

    /* cửa sổ cửa hàng thuốc (dùng lớp .modal của game để đồng bộ giao diện) */
    var m = D.createElement('div');
    m.id = 'nk-shop'; m.className = 'modal';
    m.innerHTML = '<div class="modal-content"><h3 style="color:#3fdcff;margin-top:0">🛒 CỬA HÀNG</h3>' +
      '<p style="font-size:12px;color:#9aa3c7;margin:0">Thuốc buff có hiệu lực theo thời gian thực.</p>' +
      '<button class="nk-pbtn" data-p="luck">🧪 Thuốc May Mắn <span>90G · 20 phút</span></button>' +
      '<div class="nk-pstat" id="nk-pl"></div>' +
      '<button class="nk-pbtn" data-p="damage">⚔️ Thuốc Sát Thương <span>100G · 30 phút</span></button>' +
      '<div class="nk-pstat" id="nk-pd"></div>' +
      '<button class="action-btn" style="background:#444;width:100%;margin-top:14px" onclick="closeModal(\'nk-shop\')">ĐÓNG</button></div>';
    D.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) call('closeModal', 'nk-shop'); });
    [].forEach.call(m.querySelectorAll('.nk-pbtn'), function (b) {
      b.addEventListener('click', function () { call('buyPotion', b.getAttribute('data-p')); setTimeout(sync, 60); });
    });
    return r;
  }

  /* ---------- Nối nút → hàm game ---------- */
  function wire() {
    var on = function (id, fn) { var e = $(id); if (e) e.addEventListener('click', function (ev) { buzz(); fn(ev); }); };
    on('nk-me', function () { call('vsOpenProfileModal'); });
    on('nk-gear', function () { call('openSettingsModal'); });
    on('nk-star', function () { call('openLimitBreaker'); });
    on('nk-t-lb', function () { call('openLimitBreaker'); });
    on('nk-eye', cycleOpacity);
    on('nk-honor', function () { call('honorOpenShop'); });
    on('nk-b-friends', function () { call('vsOpenFriendsModal'); });
    on('nk-b-guild', function () { call('vsOpenGuildHall'); });
    on('nk-b-quest', function () { var b = $('rx-qbtn'); if (b) b.click(); });
    on('nk-b-gift', function () { var b = $('rx-daily'); if (b) b.click(); setTimeout(sync, 80); });
    on('nk-b-rot', cycleMode);
    on('nk-t-shop', function () { $('nk-shop').style.display = 'flex'; });
    on('nk-t-quirk', function () { call('openQuirkModal'); });
    on('nk-t-pve', function () { call('start3v3Battle', false); });
    on('nk-t-rank', function () { call('start3v3Battle', true); });
    on('nk-n-squad', function () { call('openTeamModal'); });
    on('nk-n-dex', function () { call('openDex'); });
    on('nk-n-top', function () { call('openTop3Modal'); });
    on('nk-n-gacha', function () { call('openGachaModal'); });
    on('nk-n-lobby', function () { toast('Bạn đang ở Sảnh'); });
    on('nk-hc-hit', function () { call('openTeamModal'); });
    on('nk-empty-go', function () { call('openGachaModal'); });
    on('nk-prev', function () { shiftHero(-1); });
    on('nk-next', function () { shiftHero(1); });
  }

  /* ---------- Nhân vật chủ lực ---------- */
  var heroIdx = parseInt(lsGet(LS_HERO, '0'), 10) || 0, heroSig = '';
  function team() { var t = g('playerTeam', []); return Array.isArray(t) ? t : []; }
  function shiftHero(d) {
    var t = team(); if (!t.length) return;
    heroIdx = (heroIdx + d + t.length) % t.length; lsSet(LS_HERO, heroIdx); heroSig = ''; renderHero(true);
  }
  function renderHero(animate) {
    var t = team(), sig = t.map(function (c) { return c.id; }).join(',') + '|' + heroIdx;
    if (sig === heroSig) return; heroSig = sig;
    var has = t.length > 0;
    $('nk-empty').style.display = has ? 'none' : 'block';
    $('nk-plate').style.display = has ? 'flex' : 'none';
    $('nk-hc').style.display = has ? 'grid' : 'none';
    $('nk-hc-hit').style.display = has ? 'block' : 'none';
    if (!has) return;
    if (heroIdx >= t.length) heroIdx = 0;
    var c = t[heroIdx], hc = $('nk-hc');
    hc.innerHTML = c.content || '';
    $('nk-hname').textContent = c.name || '—';
    $('nk-hsub').textContent = 'Tướng ' + (heroIdx + 1) + '/' + t.length + (typeof lbLevel === 'function' && lbLevel(c.id) ? ' · LB ' + lbLevel(c.id) : '');
    var dots = ''; for (var i = 0; i < t.length; i++) dots += '<i' + (i === heroIdx ? ' class="on"' : '') + '></i>';
    $('nk-dots').innerHTML = dots; $('nk-dots').style.display = t.length > 1 ? 'flex' : 'none';
    $('nk-prev').style.visibility = $('nk-next').style.visibility = t.length > 1 ? 'visible' : 'hidden';
    if (animate) { hc.classList.remove('nk-swap'); void hc.offsetWidth; hc.classList.add('nk-swap'); }
  }

  /* ---------- Đồng bộ số liệu từ phần tử cũ (ẩn) ---------- */
  var cache = {};
  function setT(id, v) { if (cache[id] !== v) { cache[id] = v; var e = $(id); if (e) e.textContent = v; } }
  function setOn(id, on, txt) { var e = $(id); if (!e) return; e.classList.toggle('on', !!on); if (txt !== undefined) setT(id, txt); }
  function txt(id) { var e = $(id); return e ? (e.textContent || '').trim() : ''; }
  function sync() {
    try {
      var lv = g('level', 1), ex = g('exp', 0), need = lv * 200;
      setT('nk-gold', String(g('gold', 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
      setT('nk-lv', String(lv));
      var f = $('nk-expf'); if (f) f.style.width = Math.max(0, Math.min(100, ex / need * 100)) + '%';
      setT('nk-name', g('vsPlayerName', 'Người chơi'));
      setT('nk-pow', txt('vs-player-power-value') || '0');
      setT('nk-starn', txt('lb-star-count') || '0');
      setT('nk-lbn', txt('lb-star-count') || '0');
      setT('nk-honorn', txt('hd-hud-n') || '0');
      setT('nk-clock', txt('vs-clock-text') || '--:--:--');
      var rn = $('rank-name'); setT('nk-rank', rn ? rn.textContent : '');
      if (rn) { var col = getComputedStyle(rn).color; var re = $('nk-rank'); if (re && re.style.color !== col) re.style.color = col; }
      setT('nk-streak', 'Chuỗi thắng ' + g('winStreak', 0));

      var fb = $('vs-friend-badge'), fOn = fb && fb.style.display !== 'none' && fb.textContent;
      setOn('nk-d-friends', fOn, fOn ? fb.textContent : '');
      var qd = $('rx-qdot'), qOn = qd && qd.style.display !== 'none' && qd.textContent && qd.textContent !== '0';
      setOn('nk-d-quest', qOn, qOn ? qd.textContent : '');
      var dl = $('rx-daily'); setOn('nk-d-gift', dl && !dl.classList.contains('rx-done'));

      var pt = g('potions', null), lk = pt && pt.luck && pt.luck.active, dm = pt && pt.damage && pt.damage.active;
      var sh = $('nk-t-shop'); if (sh) sh.classList.toggle('has-buff', !!(lk || dm));
      setT('nk-shop-s', lk || dm ? 'Đang có buff' : 'Thuốc buff');
      setT('nk-pl', lk ? '🍀 May mắn còn ' + txt('l-time') : '');
      setT('nk-pd', dm ? '💥 Sát thương còn ' + txt('d-time') : '');
      renderHero(false);
    } catch (e) { /* bỏ qua một nhịp */ }
  }

  /* ---------- Độ mờ UI ---------- */
  var LS_OP = 'nk-opacity', OPS = [100, 70, 40, 15];
  var opacity = Math.max(10, Math.min(100, parseInt(lsGet(LS_OP, '100'), 10) || 100));
  function applyOpacity(v, silent) {
    opacity = Math.max(10, Math.min(100, Math.round(v))); lsSet(LS_OP, opacity);
    root.style.setProperty('--nk-op', (opacity / 100).toFixed(2));
    var l = $('nk-eye-l'); if (l) l.textContent = opacity + '%';
    var e = $('nk-eye'); if (e) e.classList.toggle('dim', opacity < 100);
    var r = $('nk-set-op'); if (r && +r.value !== opacity) r.value = opacity;
    var rl = $('nk-set-opv'); if (rl) rl.textContent = opacity + '%';
    if (!silent) toast('Độ mờ giao diện: ' + opacity + '%');
  }
  function cycleOpacity() {
    var next = OPS.filter(function (x) { return x < opacity; })[0];
    applyOpacity(next === undefined ? 100 : next);
  }

  /* ---------- Xoay màn hình: Tự động / Ngang / Dọc ---------- */
  var mode = lsGet(LS_MODE, 'auto');
  if (!MODE_LABEL[mode]) mode = 'auto';
  var toastT = 0;
  function toast(msg) {
    var t = $('nk-toast'); if (!t) return; t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function lockOrientation(m) {
    try {
      var so = screen.orientation; if (!so) return;
      if (m === 'auto') { so.unlock && so.unlock(); return; }
      if (!so.lock || !(window.matchMedia && matchMedia('(pointer:coarse)').matches)) return;
      var want = m === 'landscape' ? 'landscape' : 'portrait';
      var go = function () { return so.lock(want); };
      var p = D.fullscreenElement ? go() : (root.requestFullscreen ? root.requestFullscreen().then(go) : Promise.reject());
      p.catch(function () {});
    } catch (e) {}
  }
  function cycleMode() {
    mode = mode === 'auto' ? 'landscape' : (mode === 'landscape' ? 'portrait' : 'auto');
    lsSet(LS_MODE, mode); lockOrientation(mode); layout();
    toast('Màn hình: ' + MODE_LABEL[mode] + (mode === 'auto' ? ' (theo thiết bị)' : ''));
  }
  function layout() {
    var W = window.innerWidth, H = window.innerHeight, physLand = W > H;
    var land = mode === 'auto' ? physLand : mode === 'landscape';
    var rot = mode === 'landscape' && !physLand;
    var frame = mode === 'portrait' && physLand;
    var fw = W, fh = H;
    if (rot) { fw = H; fh = W; } else if (frame) { fw = Math.min(W, Math.round(H * 0.5625)); }
    var cl = root.classList;
    cl.toggle('nk-land', land); cl.toggle('nk-port', !land); cl.toggle('nk-rot', rot); cl.toggle('nk-frame', frame);
    var s = root.style;
    s.setProperty('--nk-fw', fw + 'px'); s.setProperty('--nk-fh', fh + 'px');
    s.setProperty('--nk-W', W + 'px'); s.setProperty('--nk-left', Math.round((W - fw) / 2) + 'px');
    s.setProperty('--nk-vh', (fh / 100) + 'px');
    var us = parseFloat(getComputedStyle(root).getPropertyValue('--ui-scale')) || 1;
    us = Math.max(.8, Math.min(1.2, us));
    var base = land ? Math.min(fw / 800, fh / 390) : Math.min(fw / 390, fh / 780);
    var fs = Math.max(10, Math.min(24, 16 * base)) * us;
    var r = $('nk-root'); if (r) r.style.fontSize = fs.toFixed(2) + 'px';
    var l = $('nk-rot-l'); if (l) l.textContent = MODE_LABEL[mode];
    var sb = $('nk-set-rot'); if (sb) sb.textContent = '🔄 XOAY MÀN HÌNH: ' + MODE_LABEL[mode].toUpperCase();
    requestAnimationFrame(fitHero);
  }
  function fitHero() {
    var h = $('nk-hero'); if (!h) return;
    var w = h.offsetWidth, ht = h.offsetHeight;
    var avail = Math.min(w * 0.9, (ht - 6.2 * parseFloat($('nk-root').style.fontSize || 16)) );
    var hs = Math.max(1.1, Math.min(3.4, avail / 110));
    root.style.setProperty('--nk-hs', hs.toFixed(2));
  }

  /* ---------- Thêm nút vào cửa sổ Cài đặt ---------- */
  function extendSettings() {
    var ref = D.querySelector('#modal-settings button[onclick*="openBgModal"]'); var box = ref && ref.parentElement; if (!box || $('nk-set-rot')) return;
    box.classList.add('nk-setbox');
    var a = D.createElement('button'); a.id = 'nk-set-rot'; a.className = 'action-btn';
    a.style.cssText = 'background:linear-gradient(135deg,#1fb6e0,#1678d4);color:#fff;';
    a.addEventListener('click', cycleMode);
    var b = D.createElement('button'); b.id = 'nk-set-cut'; b.className = 'action-btn';
    b.style.cssText = 'background:#2d3436;color:#fff;';
    var lab = function () { b.textContent = '🎬 CUTSCENE: ' + (g('cutsceneEnabled', true) ? 'BẬT' : 'TẮT'); };
    b.addEventListener('click', function () { call('toggleCutscene'); lab(); });
    lab();
    var o = D.createElement('div'); o.className = 'nk-oprow';
    o.innerHTML = '<div><span>👁️ ĐỘ MỜ GIAO DIỆN</span><span id="nk-set-opv">100%</span></div><input type="range" id="nk-set-op" min="10" max="100" step="5" value="100">';
    o.querySelector('input').addEventListener('input', function (e) { applyOpacity(+e.target.value, true); });
    box.insertBefore(o, box.firstChild); box.insertBefore(b, box.firstChild); box.insertBefore(a, box.firstChild);
    applyOpacity(opacity, true);
  }

  /* ---------- Nền động của game: có nền thì bỏ nền mặc định của sảnh ---------- */
  function watchBg() {
    var c = $('dynamic-bg-container'); if (!c) return;
    var up = function () { root.classList.toggle('nk-has-bg', c.childElementCount > 0); };
    new MutationObserver(up).observe(c, { childList: true }); up();
  }

  function init() {
    build(); wire(); extendSettings(); watchBg(); applyOpacity(opacity, true);
    layout(); sync(); renderHero(false);
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', function () { setTimeout(layout, 120); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
    setInterval(sync, 400);
    var ou = window.updateUI;
    if (typeof ou === 'function') window.updateUI = function () { var r = ou.apply(this, arguments); sync(); return r; };
    var lastUs = getComputedStyle(root).getPropertyValue('--ui-scale');
    var obs = new MutationObserver(function () {
      var u = getComputedStyle(root).getPropertyValue('--ui-scale');
      if (u !== lastUs) { lastUs = u; layout(); }
    });
    obs.observe(root, { attributes: true, attributeFilter: ['style'] });   /* đổi tỉ lệ UI → tính lại cỡ chữ */
    window.NikkeUI = { setMode: function (m) { if (MODE_LABEL[m]) { mode = m; lsSet(LS_MODE, m); lockOrientation(m); layout(); } }, mode: function () { return mode; } };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
