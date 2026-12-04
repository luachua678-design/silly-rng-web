/* =====================================================================
   SILLY RNG — Bộ sưu tập & Top 3 theo concept NIKKE
   - openDex      : giữ nguyên logic cũ, bọc thêm: vòng tiến độ, lọc độ hiếm, sắp xếp, nhãn thẻ
   - updateBestTeam: viết lại phần hiển thị thành bục vinh quang (cùng công thức tính lực chiến)
   Nạp SAU 21-nikke-battle.js.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Math.round(n).toLocaleString('vi-VN'); }

  /* HTML `content` của một số nhân vật thiếu thẻ đóng → nuốt luôn thẻ của khung chứa.
     Cho trình duyệt phân tích rồi xuất lại để tự cân bằng thẻ. */
  var _safeBox = D.createElement('div'), _safeCache = {};
  function safe(html) {
    html = html || '';
    if (_safeCache[html] !== undefined) return _safeCache[html];
    _safeBox.innerHTML = html; var out = _safeBox.innerHTML; _safeBox.innerHTML = '';
    return (_safeCache[html] = out);
  }
  var toastT = 0;
  function toast(msg) {
    var t = $('nk-toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------- Độ hiếm ---------- */
  var RAR = [
    { k: 'mythic',    n: 'Mythic',    c: '#ff4d6d' },
    { k: 'legendary', n: 'Legendary', c: '#ffc23d' },
    { k: 'epic',      n: 'Epic',      c: '#a78bfa' },
    { k: 'rare',      n: 'Rare',      c: '#4da3ff' },
    { k: 'uncommon',  n: 'Uncommon',  c: '#5be37d' },
    { k: 'exclusive', n: 'Exclusive', c: '#ff2e2e' }
  ];
  var RMAP = {}; RAR.forEach(function (r, i) { RMAP[r.k] = { i: i, n: r.n, c: r.c }; });
  function rkey(r) { var m = /c_([a-z]+)/.exec(r.class || ''); return m && RMAP[m[1]] ? m[1] : 'other'; }
  function rinfo(k) { return RMAP[k] || { i: 99, n: 'Vật phẩm', c: '#8b9cb8' }; }
  function basePower(r) { return (r.atk || 0) + (r.hp || 0) + Math.floor((r.shield || 0) * 0.9); }

  /* ============================================================
     BỘ SƯU TẬP
     ============================================================ */
  var st = { rar: 'all', sort: 'def' };
  var RING = 2 * Math.PI * 26;

  function buildDexHead() {
    var mc = $('modal-dex') && $('modal-dex').querySelector('.modal-content'); if (!mc || $('nkd-head')) return;
    var h = D.createElement('div'); h.id = 'nkd-head';
    h.innerHTML =
      '<div class="nkd-title"><small>HỒ SƠ CHIẾN BINH</small><h3>BỘ SƯU TẬP</h3>' +
        '<div class="nkd-sub"><span id="nkd-owned">0</span> / <span id="nkd-total">0</span> thu thập · <span id="nkd-evo" class="evo"></span></div></div>' +
      '<div class="nkd-ring"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" class="bg"/><circle id="nkd-arc" cx="30" cy="30" r="26" class="fg" stroke-dasharray="' + RING + '" stroke-dashoffset="' + RING + '"/></svg><b id="nkd-pct">0%</b></div>';
    var bar = D.createElement('div'); bar.id = 'nkd-rar';
    var sort = D.createElement('div'); sort.id = 'nkd-sortrow';
    sort.innerHTML = '<span>Sắp xếp</span>' + [['def', 'Mặc định'], ['rar', 'Độ hiếm'], ['pow', 'Lực chiến'], ['name', 'Tên']]
      .map(function (x) { return '<button type="button" data-s="' + x[0] + '"' + (x[0] === 'def' ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('');
    var xw = mc.querySelector('.u3-xwrap'); mc.insertBefore(h, xw ? xw.nextSibling : mc.firstChild);
    var tools = mc.querySelector('.u3-dextools');
    if (tools) { tools.parentNode.insertBefore(bar, tools); tools.parentNode.insertBefore(sort, tools.nextSibling); }
    else { mc.insertBefore(bar, h.nextSibling); mc.insertBefore(sort, bar.nextSibling); }

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]'); if (!b) return;
      st.rar = st.rar === b.getAttribute('data-r') ? 'all' : b.getAttribute('data-r');
      applyDexView(); $('dex-grid').scrollTop = 0;
    });
    sort.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-s]'); if (!b) return;
      st.sort = b.getAttribute('data-s');
      [].forEach.call(sort.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      applyDexView(); $('dex-grid').scrollTop = 0;
    });
  }

  function applyDexView() {
    var grid = $('dex-grid'); if (!grid) return;
    var kids = grid.children, order = [];
    [].forEach.call(kids, function (el, i) {
      var r = rarities[i]; if (!r) return;
      var k = rkey(r), own = unlockedIds.indexOf(r.id) >= 0;
      el.classList.toggle('nkd-hide', st.rar !== 'all' && k !== st.rar);
      order.push({ el: el, i: i, r: r, k: k, own: own });
    });
    order.sort(function (a, b) {
      if (st.sort === 'rar') return (rinfo(a.k).i - rinfo(b.k).i) || (a.i - b.i);
      if (st.sort === 'pow') return (b.own - a.own) || (basePower(b.r) - basePower(a.r)) || (a.i - b.i);
      if (st.sort === 'name') return (b.own - a.own) || String(a.r.name).localeCompare(String(b.r.name), 'vi');
      return a.i - b.i;
    });
    order.forEach(function (o, pos) { o.el.style.order = pos; });
    [].forEach.call(D.querySelectorAll('#nkd-rar button'), function (b) { b.classList.toggle('on', b.getAttribute('data-r') === st.rar); });
  }

  function decorateDex() {
    buildDexHead();
    var grid = $('dex-grid'); if (!grid) return;
    var kids = grid.children, own = 0, evo = 0, cnt = {}, tot = {};
    [].forEach.call(kids, function (el, i) {
      var r = rarities[i]; if (!r) return;
      var k = rkey(r), ri = rinfo(k), has = unlockedIds.indexOf(r.id) >= 0;
      tot[k] = (tot[k] || 0) + 1; if (has) { cnt[k] = (cnt[k] || 0) + 1; own++; }
      el.setAttribute('data-r', k); el.style.setProperty('--rc', ri.c);
      if (has && typeof canEvolve === 'function' && typeof getEvolveData === 'function' && getEvolveData(r.id) && canEvolve(r.id)) { evo++; el.classList.add('nkd-evoready'); }
      if (!el.querySelector('.nkd-rtag')) {
        el.insertAdjacentHTML('beforeend', '<i class="nkd-rtag">' + ri.n + '</i>' +
          (has && r.type !== 'item' ? '<div class="nkd-foot"><span>⚔ ' + fmt(r.atk || 0) + '</span><span>❤ ' + fmt(r.hp || 0) + '</span></div>' : ''));
      }
    });
    var total = rarities.length || 1;
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    set('nkd-owned', own); set('nkd-total', total); set('nkd-pct', Math.floor(own / total * 100) + '%');
    set('nkd-evo', evo ? evo + ' có thể tiến hóa' : 'Chưa có tướng tiến hóa được');
    var arc = $('nkd-arc'); if (arc) arc.style.strokeDashoffset = RING * (1 - own / total);
    var bar = $('nkd-rar');
    if (bar) {
      var keys = RAR.map(function (r) { return r.k; }).filter(function (k) { return tot[k]; });
      bar.innerHTML = keys.map(function (k) {
        var ri = rinfo(k);
        return '<button type="button" data-r="' + k + '" style="--rc:' + ri.c + '"><b>' + ri.n + '</b><small>' + (cnt[k] || 0) + '/' + tot[k] + '</small></button>';
      }).join('');
    }
    applyDexView();
    var se = $('u3-dex-search'); if (se) se.dispatchEvent(new Event('input'));   /* chạy lại applyDex của 14-ui-v3 */
  }

  /* Trong game này openDex() là màn CHỌN (nhân vật / quà tặng) do 10-banner-gift.js tạo;
     bộ sưu tập nhân vật thật mở qua giftChooseDex('characters') → bọc ở đó. */
  function safeDecorate() { try { decorateDex(); } catch (e) { console.warn('[nkd]', e); } }
  if (typeof window.giftChooseDex === 'function') {
    var _gcd = window.giftChooseDex;
    window.giftChooseDex = function (type) {
      var r = _gcd.apply(this, arguments);
      if (type === 'characters') safeDecorate();
      return r;
    };
  } else if (typeof window.openDex === 'function') {
    var _od = window.openDex;
    window.openDex = function () { var r = _od.apply(this, arguments); safeDecorate(); return r; };
  }

  /* ============================================================
     TOP 3 — bục vinh quang
     ============================================================ */
  var MEDAL = ['#ffd24a', '#cfd8e8', '#e09a5a'];
  var CROWN = '<svg viewBox="0 0 24 24"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/></svg>';

  function rankedOwned() {
    return rarities.filter(function (i) { return unlockedIds.indexOf(i.id) >= 0 && i.type !== 'item'; }).map(function (c) {
      var s = window.nkFinalStats(c);
      return { c: c, atk: s.atk, hp: s.hp, power: s.power };
    }).sort(function (a, b) { return b.power - a.power; });
  }

  function slotHTML(o, rank, maxA, maxH) {
    var c = o.c, q = equippedQuirks[c.id], lb = typeof lbLevel === 'function' ? lbLevel(c.id) : 0, du = dupeCounts[c.id] || 0;
    var ri = rinfo(rkey(c));
    var chips = (q ? '<span class="q ' + q.type + '">' + (q.type === 'atk' ? 'ATK' : q.type === 'hp' ? 'HP' : 'KHIÊN') + ' +' + Math.round(q.bonus * 100) + '%</span>' : '') +
      (lb ? '<span class="lb">★ LB' + lb + '</span>' : '') + (du ? '<span class="du">+' + du + '</span>' : '');
    return '<div role="button" tabindex="0" class="nkt-slot r' + rank + '" data-id="' + esc(c.id) + '" style="--mc:' + MEDAL[rank - 1] + ';--rc:' + ri.c + '"' +
      (typeof lbAttr === 'function' ? ' ' + lbAttr(c.id) : '') + '>' +
      '<span class="nkt-crown">' + (rank === 1 ? CROWN : '') + '</span>' +
      '<span class="nkt-medal">' + rank + '</span>' +
      '<span class="nkt-art"><span class="nkt-artin">' + safe(c.content) + '</span></span>' +
      '<b class="nkt-name">' + esc(c.name) + '</b><em class="nkt-rar">' + ri.n + '</em>' +
      '<span class="nkt-pow"><small>LỰC CHIẾN</small><b>' + fmt(o.power) + '</b></span>' +
      '<span class="nkt-stat"><i>⚔</i><u><s style="width:' + Math.max(8, o.atk / maxA * 100) + '%"></s></u><b>' + fmt(o.atk) + '</b></span>' +
      '<span class="nkt-stat hp"><i>❤</i><u><s style="width:' + Math.max(8, o.hp / maxH * 100) + '%"></s></u><b>' + fmt(o.hp) + '</b></span>' +
      '<span class="nkt-chips">' + chips + '</span></div>';
  }

  function buildTopHead() {
    var mc = $('modal-top3') && $('modal-top3').querySelector('.modal-content'); if (!mc || $('nkt-head')) return;
    var h = D.createElement('div'); h.id = 'nkt-head';
    h.innerHTML = '<small>BẢNG VINH DANH</small><h3>TOP 3 MẠNH NHẤT</h3><p>Xếp theo ATK + HP + Khiên, đã cộng Quirk, Limit Break, Trùng lặp &amp; Quà.</p>';
    var xw = mc.querySelector('.u3-xwrap'); mc.insertBefore(h, xw ? xw.nextSibling : mc.firstChild);
    mc.addEventListener('click', function (e) {
      var s = e.target.closest('.nkt-slot, .nkt-row'); if (s && s.getAttribute('data-id') && typeof showPassive === 'function') { showPassive(s.getAttribute('data-id')); return; }
      if (e.target.closest('#nkt-deploy')) deployTop();
    });
  }

  function deployTop() {
    var top = rankedOwned().slice(0, maxTeamSize);
    if (!top.length) { toast('Chưa có tướng để xếp đội'); return; }
    playerTeam = top.map(function (o) { return rarities.filter(function (r) { return r.id === o.c.id; })[0]; });
    if (typeof save === 'function') save();
    if (typeof renderTeamManagement === 'function') { try { renderTeamManagement(); } catch (e) {} }
    if (typeof updateUI === 'function') updateUI();
    updateBestTeam();
    toast('✅ Đã xếp ' + top.length + ' tướng mạnh nhất vào đội hình');
  }

  window.updateBestTeam = function () {
    var box = $('team-list'); if (!box) return;
    buildTopHead();
    var list = rankedOwned();
    if (!list.length) { box.innerHTML = '<div class="nkt-empty"><b>Chưa có chiến binh</b><small>Quay Gacha để mở khóa tướng đầu tiên.</small></div>'; return; }
    var top = list.slice(0, 3);
    var maxA = Math.max.apply(null, top.map(function (o) { return o.atk; })) || 1;
    var maxH = Math.max.apply(null, top.map(function (o) { return o.hp; })) || 1;
    var sum = top.reduce(function (a, o) { return a + o.power; }, 0);
    var ids = playerTeam.map(function (c) { return c.id; });
    var want = list.slice(0, maxTeamSize).map(function (o) { return o.c.id; });
    var match = want.filter(function (id) { return ids.indexOf(id) >= 0; }).length;
    var ok = match === want.length && ids.length === want.length;

    var podium = '<div class="nkt-stage">' +
      (top[1] ? slotHTML(top[1], 2, maxA, maxH) : '<div class="nkt-slot ghost r2"></div>') +
      slotHTML(top[0], 1, maxA, maxH) +
      (top[2] ? slotHTML(top[2], 3, maxA, maxH) : '<div class="nkt-slot ghost r3"></div>') + '</div>';

    var rest = list.slice(3, 8).map(function (o, i) {
      var ri = rinfo(rkey(o.c));
      return '<div role="button" tabindex="0" class="nkt-row" data-id="' + esc(o.c.id) + '" style="--rc:' + ri.c + '"><span class="n">' + (i + 4) + '</span>' +
        '<span class="av">' + safe(o.c.content) + '</span><b>' + esc(o.c.name) + '</b>' +
        '<span class="bar"><s style="width:' + Math.max(6, o.power / list[0].power * 100) + '%"></s></span><span class="p">' + fmt(o.power) + '</span></div>';
    }).join('');

    box.innerHTML = podium +
      '<div class="nkt-sum"><div><small>TỔNG LỰC CHIẾN TOP 3</small><b>' + fmt(sum) + '</b></div>' +
        '<button type="button" id="nkt-deploy" class="nkx-btn go"' + (ok ? ' disabled' : '') + '><span>' + (ok ? 'ĐỘI HÌNH ĐANG TỐI ƯU' : 'XẾP VÀO ĐỘI HÌNH') + '</span></button></div>' +
      (rest ? '<div class="nkt-restT">HẠNG 4 – ' + (3 + list.slice(3, 8).length) + '</div><div class="nkt-rest">' + rest + '</div>' : '');
  };
})();
