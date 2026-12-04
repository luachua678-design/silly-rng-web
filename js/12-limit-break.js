
/* LIMIT BREAKER — Ngôi Sao Bạc Mệnh. Không sửa logic game gốc ngoài các điểm móc (stat, rơi sao, aura). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var MAXLV = 13, DROP_RATE = 0.32;
  /* Mức ĐẠT ĐƯỢC -> { g: vàng, r: tỉ lệ %, b: tổng % chỉ số gốc cộng thêm ở mức đó } */
  var STEPS = {
2: { g: 100, r: 100, b: 1.5 },  3: { g: 200, r: 81, b: 2.1 },  4: { g: 400, r: 64, b: 4.1 },
    5: { g: 600, r: 50, b: 6.7 },   6: { g: 800, r: 26, b: 8.1 },  7: { g: 1100, r: 15, b: 11 },
    8: { g: 1500, r: 7, b: 15 },    9: { g: 1900, r: 4, b: 50 },   10: { g: 2000, r: 3, b: 110 },
    11: { g: 2000, r: 1, b: 150 },  12: { g: 2000, r: 1, b: 200 }, 13: { g: 2000, r: 1, b: 345 }
  };
  function guardCost(t) { return t >= 11 ? 500 : (t >= 8 ? 300 : 0); }
  function fmt(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function toast(msg, type) { if (window.rxToast) window.rxToast(msg, type); else if (window.console) console.log(msg); }

  /* ---------- Dữ liệu ---------- */
  var stars = parseInt(localStorage.getItem('lbStars'), 10) || 0;
  var levels = {};
  try { levels = JSON.parse(localStorage.getItem('lbLevels')) || {}; } catch (e) { levels = {}; }
  var auraOn = localStorage.getItem('lbAuraOn') !== '0';
  function lbSave() {
    try { localStorage.setItem('lbStars', String(stars)); localStorage.setItem('lbLevels', JSON.stringify(levels)); } catch (e) {}
  }
  function lvOf(id) { var v = parseInt(levels[id], 10); return v >= 1 && v <= MAXLV ? v : 1; }
  function bonusOf(id) { var s = STEPS[lvOf(id)]; return s ? s.b / 100 : 0; }
  function tierOf(l) { return l >= 11 ? 3 : (l >= 6 ? 2 : (l >= 2 ? 1 : 0)); }
  function zoneOf(l) { return l >= 11 ? 3 : (l >= 6 ? 2 : 1); }

  /* API cho phần còn lại của game */
  window.lbBonus = bonusOf;
  window.lbLevel = lvOf;
  window.lbAttr = function (id) { var t = tierOf(lvOf(id)); return t ? 'data-lb-tier="' + t + '"' : ''; };
  var SPARKS = [0, 3, 5, 7];
  window.lbAura = function (id) {
    if (window.vsPvpMode) return '';
    var t = tierOf(lvOf(id)); if (!t) return '';
    var phase = ((Date.now() % 12000) / 1000).toFixed(2);   /* giữ pha animation khi UI vẽ lại (chu kỳ chia hết cho 12s) */
    var s = '', i; for (i = 0; i < SPARKS[t]; i++) s += '<i></i>';
    return '<span class="lb-aura lbt' + t + '" style="--lbd:-' + phase + 's" aria-hidden="true">' + s + (t === 3 ? '<b class="lb-sw"></b>' : '') + '</span>';
  };

  /* ---------- Vật phẩm: Ngôi Sao Bạc Mệnh ---------- */
  function starHTML(px) {
    return '<span class="lb-star" style="--s:' + px + 'px"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.94 6.26 6.86.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.56l1.4-6.8-5.1-4.7 6.86-.8z" fill="url(#lb-silver)" stroke="#eef0ff" stroke-width=".7" stroke-linejoin="round"/></svg><i class="lb-sa"></i><i class="lb-sb"></i></span>';
  }
  function updateHud() {
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    set('lb-star-count', fmt(stars)); set('lb-btn-count', fmt(stars)); set('lb-m-star', fmt(stars));
    set('lb-m-gold', fmt(typeof gold === 'number' ? gold : 0));
  }
  function pulseHud() {
    var h = $('lb-hud'); if (!h) return;
    h.classList.remove('lb-gain'); void h.offsetWidth; h.classList.add('lb-gain');
  }
  /* 32% rơi sao mỗi trận THẮNG PVE / RANK — không pity */
  window.lbOnWin = function () {
    try {
      if (Math.random() < DROP_RATE) {
        stars++; lbSave(); updateHud(); pulseHud();
        toast('🌟 Nhận được 1 Ngôi Sao Bạc Mệnh!', 'good');
      }
    } catch (e) { console.warn('lbOnWin', e); }
  };
  window.lbAddStars = function (n) { stars += (parseInt(n, 10) || 0); lbSave(); updateHud(); return stars; };   /* tiện test: lbAddStars(50) */

  /* ---------- Bật / tắt aura (Cài đặt) ---------- */
  function applyAura() {
    document.documentElement.classList.toggle('lb-aura-off', !auraOn);
    var b = $('btn-lb-aura'); if (b) b.textContent = auraOn ? '✨ AURA THẺ: BẬT' : '✨ AURA THẺ: TẮT';
  }
  window.lbToggleAura = function () {
    auraOn = !auraOn; try { localStorage.setItem('lbAuraOn', auraOn ? '1' : '0'); } catch (e) {}
    applyAura();
  };

  /* ---------- Giao diện ---------- */
  var selId = null, guardOn = false, busy = false;
  function owned() {
    if (typeof rarities === 'undefined') return [];
    return rarities.filter(function (c) { return c.type !== 'item' && unlockedIds.indexOf(c.id) >= 0; });
  }
  function findChar(id) { return typeof rarities === 'undefined' ? null : rarities.filter(function (c) { return c.id === id; })[0] || null; }

  function renderList() {
    var q = norm($('lb-search').value);
    var arr = owned().filter(function (c) { return !q || norm(c.name).indexOf(q) >= 0; })
      .sort(function (a, b) { return (lvOf(b.id) - lvOf(a.id)) || String(a.name).localeCompare(String(b.name), 'vi'); });
    $('lb-grid').innerHTML = arr.length ? arr.map(function (c) {
      var l = lvOf(c.id);
      return '<button type="button" class="lb-cell" data-id="' + c.id + '" ' + lbAttr(c.id) + '><div class="lb-cell-av">' + c.content + '</div><div class="lb-cell-name">' + c.name +
        '</div><div class="lb-cell-lv ' + (l > 1 ? 'lb-z' + zoneOf(l) : '') + '">Mức ' + l + '</div>' + lbAura(c.id) + '</button>';
    }).join('') : '<div class="lb-empty">' + (owned().length ? 'Không tìm thấy nhân vật.' : 'Bạn chưa sở hữu nhân vật nào.<br>Hãy quay Gacha trước nhé!') + '</div>';
  }

  function statLine(label, base, dupe, fromLv, toLv) {
    var a = Math.floor(base * (1 + dupe * 0.01 + (STEPS[fromLv] ? STEPS[fromLv].b / 100 : 0)));
    var b = Math.floor(base * (1 + dupe * 0.01 + (STEPS[toLv] ? STEPS[toLv].b / 100 : 0)));
    return '<div class="lb-row"><span>' + label + '</span><b>' + fmt(a) + ' <span style="color:#7ee7a6">→ ' + fmt(b) + '</span></b></div>';
  }

  function renderForge() {
    var c = findChar(selId); if (!c) { showList(); return; }
    var lv = lvOf(c.id), tgt = lv + 1, max = lv >= MAXLV, st = STEPS[tgt];
    var dupe = (typeof dupeCounts !== 'undefined' && dupeCounts[c.id]) || 0;
    var gc = max ? 0 : guardCost(tgt);
    if (!gc) guardOn = false;
    var useGuard = guardOn && gc > 0;
    var cost = max ? 0 : st.g + (useGuard ? gc : 0);
    var enoughStar = stars >= 1, enoughGold = typeof gold === 'number' && gold >= cost;
    var pips = '', i;
    for (i = 1; i <= MAXLV; i++) pips += '<i class="lb-z' + zoneOf(i) + (i <= lv ? ' lb-on' : '') + (i === lv ? ' lb-cur' : '') + '"></i>';
    var rows = '';
    for (i = 2; i <= MAXLV; i++) {
      var s = STEPS[i], g = guardCost(i);
      rows += '<tr class="' + (i === tgt ? 'lb-cur' : '') + '"><td>' + (i - 1) + '→' + i + '</td><td>' + s.r + '%</td><td>' + fmt(s.g) + '</td><td>+' + s.b + '%</td><td>' + (g ? fmt(g) : '—') + '</td></tr>';
    }
    var stats = '';
    if (!max) {
      stats = statLine('⚔️ ATK', c.atk || 0, dupe, lv, tgt) + statLine('❤️ HP', c.hp || 0, dupe, lv, tgt) + ((c.shield || 0) > 0 ? statLine('🛡️ Khiên', c.shield, dupe, lv, tgt) : '');
    }
    var html =
      '<button type="button" class="lb-back" id="lb-back">‹ Danh sách</button>' +
      '<div class="lb-stage" id="lb-stage" ' + lbAttr(c.id) + '>' +
        '<div class="lb-core"></div><div class="lb-ring lb-r1"></div><div class="lb-ring lb-r2"></div><div class="lb-beam"></div>' +
        '<div class="lb-av">' + c.content + '</div>' +
        '<svg class="lb-crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M52 0 L46 20 L58 38 L42 58 L56 78 L49 100"/><path d="M46 20 L22 30"/><path d="M58 38 L84 46"/><path d="M42 58 L18 70"/></svg>' +
        '<div class="lb-shield"></div><div class="lb-fx" id="lb-fx"></div><div class="lb-banner" id="lb-banner"></div>' + lbAura(c.id) +
      '</div>' +
      '<div class="lb-name">' + c.name + '</div>' +
      '<div class="lb-curline">Mức <b>' + lv + '</b>/' + MAXLV + ' · Cộng hiện tại <b>+' + (STEPS[lv] ? STEPS[lv].b : 0) + '%</b> chỉ số gốc</div>' +
      '<div class="lb-track">' + pips + '</div><div class="lb-track-l"><span>1</span><span></span><span></span><span></span><span>5</span><span>6</span><span></span><span></span><span></span><span>10</span><span>11</span><span></span><span>13</span></div>' +
      (max ? '<div class="lb-info" style="text-align:center;color:#7fefff;font-weight:800">✨ Đã đạt mức tối đa — +' + STEPS[MAXLV].b + '% chỉ số gốc ✨</div>' :
      '<div class="lb-info">' +
        '<div class="lb-row"><span>Đập lên mức ' + tgt + '</span><span class="lb-rate">' + st.r + '%</span></div>' +
        stats +
        '<div class="lb-row"><span>Chi phí</span><b class="' + ((enoughStar && enoughGold) ? '' : 'lb-bad') + '">' + starHTML(14) + ' 1 + <span style="color:#ffd76a">💰 ' + fmt(cost) + '</span></b></div>' +
        '<div class="lb-note">Hụt: rớt ngẫu nhiên về mức <b>1–' + lv + '</b> (xác suất đều nhau, trúng mức ' + lv + ' = giữ nguyên).' + (gc ? '' : ' Từ mức 7→8 trở đi có thể bỏ vàng bảo hộ.') + '</div>' +
      '</div>' +
      (gc ? '<div class="lb-guard' + (useGuard ? ' lb-on' : '') + '" id="lb-guard" role="switch" aria-checked="' + useGuard + '"><div>🛡️ Bảo hộ (+' + fmt(gc) + ' vàng)<small>Đập hụt sẽ không bị rớt mức</small></div><div class="lb-switch"></div></div>' : '')) +
      '<details class="lb-details"><summary>📊 Bảng mức Limit Breaker</summary><table class="lb-tbl"><tr><th>Mức</th><th>Tỉ lệ</th><th>Vàng</th><th>Chỉ số</th><th>Bảo hộ</th></tr>' + rows + '</table></details>' +
      '<div class="lb-foot">' + (max ? '<button class="lb-go lb-max" disabled>✨ ĐÃ ĐẠT MỨC TỐI ĐA</button>' :
        '<button class="lb-go' + ((enoughStar && enoughGold) ? '' : ' lb-poor') + '" id="lb-go">⚡ ĐẬP LÊN MỨC ' + tgt + '<small>' + starHTML(14) + ' 1 · 💰 ' + fmt(cost) + (useGuard ? ' · 🛡️' : '') + '</small></button>') + '</div>';
    $('lb-view-forge').innerHTML = html;
    $('lb-back').onclick = function () { if (!busy) showList(); };
    var g = $('lb-guard'); if (g) g.onclick = function () { if (busy) return; guardOn = !guardOn; renderForge(); };
    var go = $('lb-go'); if (go) go.onclick = attempt;
    updateHud();
  }
  function showList() {
    selId = null; guardOn = false;
    $('lb-view-forge').style.display = 'none'; $('lb-view-list').style.display = '';
    renderList();
  }
  function openForge(id) {
    selId = id; guardOn = false;
    $('lb-view-list').style.display = 'none'; $('lb-view-forge').style.display = 'flex';
    $('lb-view-forge').style.flexDirection = 'column';
    renderForge();
    var mc = $('modal-lb').querySelector('.modal-content'); if (mc) mc.scrollTop = 0;
  }
  window.openLimitBreaker = function () {
    $('lb-title-star').innerHTML = starHTML(22); $('lb-m-icon').innerHTML = starHTML(16);
    $('lb-search').value = ''; showList(); updateHud();
    $('modal-lb').style.display = 'flex';
  };

  /* ---------- Hiệu ứng ---------- */
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function burst(stage, mode, n, colors, dist, ms) {
    var fx = stage.querySelector('#lb-fx'); if (!fx) return;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('b'); p.className = 'lb-p' + (mode === 'in' ? ' lb-pin' : '') + (mode === 'fall' ? ' lb-pdn' : '');
      var ang = Math.random() * Math.PI * 2, d = rnd(dist * 0.5, dist);
      p.style.setProperty('--x', (Math.cos(ang) * d).toFixed(0) + 'px');
      p.style.setProperty('--y', (mode === 'fall' ? 0 : Math.sin(ang) * d).toFixed(0) + 'px');
      p.style.setProperty('--sz', rnd(3, mode === 'out' ? 8 : 6).toFixed(1) + 'px');
      p.style.setProperty('--c', colors[i % colors.length]);
      p.style.setProperty('--t', Math.round(ms * rnd(.7, 1.15)) + 'ms');
      p.style.animationDelay = mode === 'in' ? Math.round(rnd(0, ms * .45)) + 'ms' : '0ms';
      p.addEventListener('animationend', function () { if (this.parentNode) this.parentNode.removeChild(this); });
      fx.appendChild(p);
    }
  }
  function cosmic(o, c) {
    var el = document.createElement('div'); el.id = 'lb-cosmic';
    var st = '', i; for (i = 0; i < 40; i++) st += '<i style="left:' + rnd(0, 100).toFixed(1) + '%;top:' + rnd(0, 100).toFixed(1) + '%;--d:' + rnd(0, 1.6).toFixed(2) + 's;--s:' + rnd(2, 5).toFixed(1) + 'px"></i>';
    el.innerHTML = '<div class="cz-flash"></div><div class="cz-rays"></div><div class="cz-ring"></div><div class="cz-ring b"></div><div class="cz-stars">' + st + '</div>' +
      '<div class="cz-text"><small>LIMIT BREAK</small><b>MỨC ' + o.newLv + '</b><span>' + c.name + '</span><em>+' + STEPS[o.newLv].b + '% chỉ số gốc</em></div>';
    el.onclick = function () { el.remove(); };
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 2700);
  }
  async function playFx(o, c) {
    var stage = $('lb-stage'); if (!stage) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ct = o.tgt >= 11 ? 3 : (o.tgt >= 6 ? 2 : 1);
    var charge = reduce ? 250 : (ct === 3 ? 1300 : ct === 2 ? 1000 : 750);
    var banner = $('lb-banner');
    stage.style.setProperty('--ch', charge + 'ms');
    stage.className = 'lb-stage lb-charging lb-ct' + ct;
    var cols = ct === 3 ? ['#5ff0ff', '#b78bff', '#ffffff'] : ct === 2 ? ['#a77fff', '#7fe9ff', '#ffffff'] : ['#7fa0ff', '#b9c6ff', '#ffffff'];
    if (!reduce) { burst(stage, 'in', 10 + ct * 8, cols, 130, charge); }
    buzz(ct === 3 ? [30, 40, 30, 40, 60] : 20);
    await wait(charge);
    if (!document.body.contains(stage)) return;
    stage.classList.remove('lb-charging');
    if (o.ok) {
      var wt = o.newLv >= 11 ? 3 : (o.newLv >= 6 ? 2 : 1);
      stage.classList.add('lb-win', 'lb-w' + wt);
      if (!reduce) burst(stage, 'out', 14 + wt * 14, wt === 3 ? ['#5ff0ff', '#b78bff', '#fff', '#8a7bff'] : wt === 2 ? ['#a77fff', '#7fe9ff', '#fff'] : ['#7fa0ff', '#cfd8ff', '#fff'], 70 + wt * 40, 900 + wt * 150);
      banner.textContent = '✨ LÊN MỨC ' + o.newLv + '! +' + STEPS[o.newLv].b + '%'; banner.classList.add('lb-show');
      buzz(wt === 3 ? [60, 40, 120, 40, 200] : wt === 2 ? [50, 30, 90] : 40);
      if (wt === 3 && !reduce) cosmic(o, c);
      await wait(wt === 3 ? 2500 : wt === 2 ? 1700 : 1200);
    } else if (o.guarded) {
      stage.classList.add('lb-gd');
      banner.textContent = '🛡️ BẢO HỘ! Giữ nguyên mức ' + o.newLv; banner.classList.add('lb-show');
      if (!reduce) burst(stage, 'out', 16, ['#6fe9ff', '#fff', '#9fd8ff'], 80, 800);
      buzz(40);
      await wait(1300);
    } else {
      stage.classList.add('lb-lose');
      banner.textContent = o.dropped ? '💔 HỤT! Rớt về mức ' + o.newLv : '💥 HỤT! Giữ nguyên mức ' + o.newLv; banner.classList.add('lb-show');
      if (!reduce) burst(stage, 'fall', 18, ['#ff7a8c', '#9a8cb8', '#ffb3be'], 80, 1000);
      buzz([80, 40, 80]);
      await wait(1400);
    }
  }

  /* ---------- Đập thẻ ---------- */
  async function attempt() {
    if (busy || !selId) return;
    var c = findChar(selId); if (!c) return;
    var lv = lvOf(c.id); if (lv >= MAXLV) return;
    var tgt = lv + 1, st = STEPS[tgt], gc = guardCost(tgt), useGuard = guardOn && gc > 0;
    var cost = st.g + (useGuard ? gc : 0);
    if (stars < 1) return toast('Bạn cần 1 🌟 Ngôi Sao Bạc Mệnh. Thắng PVE/Rank để có 32% rơi sao!', 'bad');
    if (gold < cost) return toast('Không đủ vàng! Cần ' + fmt(cost) + ' vàng.', 'bad');
    busy = true;
    var go = $('lb-go'); if (go) go.disabled = true;
    stars -= 1; gold -= cost;
    var ok = Math.random() * 100 < st.r, newLv = lv, guarded = false, dropped = false;
    if (ok) newLv = tgt;
    else if (useGuard) guarded = true;
    else { newLv = 1 + Math.floor(Math.random() * lv); dropped = newLv < lv; }
    if (newLv <= 1) delete levels[c.id]; else levels[c.id] = newLv;
    lbSave(); try { save(); } catch (e) {} try { updateUI(); } catch (e) {} updateHud();
    try { await playFx({ ok: ok, tgt: tgt, newLv: newLv, guarded: guarded, dropped: dropped }, c); } catch (e) { console.warn('LB fx', e); }
    busy = false;
    if ($('modal-lb').style.display === 'flex' && selId === c.id) renderForge();
    try { if (typeof updateBestTeam === 'function') updateBestTeam(); if (typeof renderTeamManagement === 'function') renderTeamManagement(); } catch (e) {}
  }

  /* ---------- Gắn vào trang ---------- */
  $('lb-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.lb-cell'); if (b) openForge(b.getAttribute('data-id'));
  });
  $('lb-search').addEventListener('input', renderList);

  /* HUD: chip sao cạnh vàng */
  var hud = $('lb-hud'); if (hud) hud.innerHTML = starHTML(16) + '<b id="lb-star-count">0</b>';
  /* Nút dưới Tặng Quà / Tiệm Đá Quirk */
  var qt = Array.prototype.slice.call(document.querySelectorAll('.shop-title')).filter(function (el) { return el.textContent.indexOf('Tiệm Đá Quirk') >= 0; })[0];
  var qb = qt && qt.closest('.box-ui');
  if (qb && !$('open-lb-btn')) {
    qb.insertAdjacentHTML('beforeend', '<button id="open-lb-btn" class="potion-btn lb-open-btn" onclick="openLimitBreaker()"><span class="lb-btn-l">' + starHTML(20) + ' Limit Breaker</span><span class="lb-btn-r">' + starHTML(14) + '<b id="lb-btn-count">0</b></span></button>');
  }
  /* updateUI → cập nhật số sao / vàng */
  if (typeof window.updateUI === 'function') {
    var _u = window.updateUI;
    window.updateUI = function () { var r = _u.apply(this, arguments); updateHud(); return r; };
  }
  applyAura(); updateHud();
})();
