/* =====================================================================
   GACHA v2 (nạp SAU 31-combat-v2.js — ghi đè `roll` ở lớp ngoài cùng)
   - Hạng hiển thị theo XÁC SUẤT từng tướng (vì 146/223 tướng cùng nhãn "Mythic"):
       Phổ Thông (≥80) · Hiếm (10–15) · Sử Thi (2–6) · Thần Thoại (1)
   - KHÔNG có bảo hiểm (pity): tỉ lệ gốc thuần, tướng hiếm thật sự hiếm.
   - Màn triệu hồi: orb → lật bài (bài hiếm lật sau cùng), Bỏ qua, Quay tiếp ngay trong màn.
   doRoll gốc (03) giữ nguyên; module chỉ đếm thống kê & dựng màn triệu hồi.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var TIERS = { N: { n: 'Phổ Thông', k: 0 }, R: { n: 'Hiếm', k: 1 }, SR: { n: 'Sử Thi', k: 2 }, SSR: { n: 'Thần Thoại', k: 3 } };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function tierOf(r) { var c = r.chance; return c >= 80 ? 'N' : c >= 10 ? 'R' : c >= 2 ? 'SR' : 'SSR'; }
  function load() {
    try { var o = JSON.parse(localStorage.getItem('g2') || 'null'); if (o && o.st) return o; } catch (e) {}
    return { total: 0, st: { N: 0, R: 0, SR: 0, SSR: 0 } };
  }
  var ST = load();
  function persist() { try { localStorage.setItem('g2', JSON.stringify(ST)); } catch (e) {} }

  /* doRoll lớp ngoài cùng: ghi thống kê cho MỌI lượt quay, bất kể ai gọi */
  var _dr = window.doRoll, last = null;
  window.doRoll = function () {
    var n0 = unlockedIds.length, r = _dr.apply(this, arguments);
    try {
      var t = tierOf(r), isNew = unlockedIds.length > n0;
      ST.total++; ST.st[t]++;
      persist();
      last = { r: r, tier: t, isNew: isNew, dupe: dupeCounts[r.id] || 0 };
    } catch (e) { last = { r: r, tier: 'N', isNew: false, dupe: 0 }; }
    return r;
  };

  /* ---------------------------- Âm thanh tổng hợp ---------------------------- */
  var actx = null;
  function ding(tier) {
    try {
      if (JSON.parse(localStorage.getItem('audio.muted') || 'false')) return;
      var vol = JSON.parse(localStorage.getItem('audio.sfx') || '0.8');
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var base = { N: 440, R: 523, SR: 659, SSR: 880 }[tier], seq = tier === 'SSR' ? [1, 1.25, 1.5, 2] : tier === 'SR' ? [1, 1.25, 1.5] : [1];
      seq.forEach(function (m, i) {
        var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * 0.09;
        o.type = tier === 'N' ? 'sine' : 'triangle'; o.frequency.value = base * m;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12 * vol + 0.0001, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.55);
      });
    } catch (e) {}
  }

  /* ------------------------------ Màn triệu hồi ------------------------------ */
  var timers = [], busy = false, cur = null;
  function later(ms, f) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function artHTML(c) { var t = D.createElement('template'); t.innerHTML = String(c || ''); return t.innerHTML; }

  function ensureOv() {
    var ov = $('g2-ov'); if (ov) return ov;
    ov = D.createElement('div'); ov.id = 'g2-ov'; ov.className = 'g2-ov';
    ov.innerHTML = '<div class="g2-rays"></div><div class="g2-orb"><i></i></div><div class="g2-flash"></div>' +
      '<div class="g2-cards" id="g2-cards"></div><div class="g2-sum" id="g2-sum"></div>' +
      '<div class="g2-btns"><button class="g2-b skip" id="g2-skip">BỎ QUA ›</button>' +
      '<button class="g2-b" id="g2-r1">QUAY ×1 <small>36G</small></button><button class="g2-b main" id="g2-r10">QUAY ×10 <small>350G</small></button>' +
      '<button class="g2-b ghost" id="g2-done">XONG</button></div>';
    D.body.appendChild(ov);
    $('g2-skip').onclick = function () { flipAll(); };
    $('g2-done').onclick = closeOv;
    $('g2-r1').onclick = function () { window.roll(1); };
    $('g2-r10').onclick = function () { window.roll(10); };
    ov.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.g2-card'); if (c) flip(parseInt(c.getAttribute('data-i'), 10)); });
    return ov;
  }
  function closeOv() { clearTimers(); busy = false; var ov = $('g2-ov'); if (ov) ov.className = 'g2-ov'; cur = null; }

  function present(res, times, skipOrb) {
    var ov = ensureOv(); clearTimers();
    var best = res.reduce(function (m, x) { return TIERS[x.tier].k > TIERS[m].k ? x.tier : m; }, 'N');
    cur = { res: res, flipped: [], best: best, times: times };
    $('g2-cards').innerHTML = res.map(function (x, i) {
      return '<div class="g2-card t-' + x.tier.toLowerCase() + '" data-i="' + i + '"><div class="g2-in">' +
        '<div class="g2-face g2-back"><span>?</span></div>' +
        '<div class="g2-face g2-front"><span class="g2-tier">' + x.tier + '</span><div class="g2-art">' + artHTML(x.r.content) + '</div>' +
        '<b>' + esc(x.r.name.replace(/\s*\(.*$/, '')) + '</b>' +
        (x.isNew ? '<em class="n">MỚI!</em>' : '<em class="d">×' + (x.dupe + 1) + ' · +1%</em>') + '</div></div></div>';
    }).join('');
    $('g2-cards').className = 'g2-cards n' + res.length;
    $('g2-sum').innerHTML = '';
    $('g2-r1').disabled = $('g2-r10').disabled = true;
    ov.className = 'g2-ov on phase-orb b-' + best.toLowerCase();
    var orb = (reduced || skipOrb) ? 200 : (times === 1 ? 1000 : 1500) + TIERS[best].k * 250;
    later(orb, function () {
      ov.classList.remove('phase-orb'); ov.classList.add('phase-cards');
      var order = res.map(function (x, i) { return i; }).sort(function (a, b) { return TIERS[res[a].tier].k - TIERS[res[b].tier].k || a - b; });
      var t = 250;
      order.forEach(function (i) { later(t, function () { flip(i); }); t += (times === 1 ? 0 : 300) + (TIERS[res[i].tier].k >= 2 ? 650 : 0); });
    });
  }
  function flip(i) {
    if (!cur || cur.flipped[i]) return; cur.flipped[i] = true;
    var x = cur.res[i], el = D.querySelector('#g2-cards .g2-card[data-i="' + i + '"]'); if (!el) return;
    el.classList.add('flip'); ding(x.tier);
    if (TIERS[x.tier].k >= 2) {
      el.classList.add('glow'); var ov = $('g2-ov'), f = ov.querySelector('.g2-flash');
      f.className = 'g2-flash'; void f.offsetWidth; f.className = 'g2-flash go t-' + x.tier.toLowerCase();
      var c = $('g2-cards'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
    }
    if (cur.flipped.filter(Boolean).length === cur.res.length) finish();
  }
  function flipAll() { if (!cur) return; clearTimers(); var ov = $('g2-ov'); ov.classList.remove('phase-orb'); ov.classList.add('phase-cards'); cur.res.forEach(function (x, i) { if (!cur.flipped[i]) { cur.flipped[i] = true; var el = D.querySelector('#g2-cards .g2-card[data-i="' + i + '"]'); if (el) el.classList.add('flip', TIERS[x.tier].k >= 2 ? 'glow' : 'x'); } }); ding(cur.best); finish(); }
  function finish() {
    clearTimers(); busy = false;
    var c = { N: 0, R: 0, SR: 0, SSR: 0 }, nw = 0;
    cur.res.forEach(function (x) { c[x.tier]++; if (x.isNew) nw++; });
    $('g2-sum').innerHTML = ['SSR', 'SR', 'R', 'N'].filter(function (k) { return c[k]; }).map(function (k) { return '<span class="t-' + k.toLowerCase() + '">' + k + ' ×' + c[k] + '</span>'; }).join('') +
      (nw ? '<span class="nw">🆕 ' + nw + ' tướng mới</span>' : '');
    $('g2-r1').disabled = gold < 36; $('g2-r10').disabled = gold < 350;
  }

  /* ------------------------------ Hàm roll mới ------------------------------ */
  window.roll = function (times) {
    if (busy) return; times = times === 10 ? 10 : 1;
    var cost = times === 1 ? 36 : 350;
    if (gold < cost) return alert('Không đủ vàng!');
    gold -= cost; busy = true;
    var res = [];
    try { for (var i = 0; i < times; i++) { window.doRoll(); res.push(last); } }
    catch (e) { console.error('[g2] lỗi roll', e); gold += cost; busy = false; if (typeof updateUI === 'function') updateUI(); return; }
    try { if (typeof honorOnGacha === 'function') honorOnGacha(); } catch (e) {}
    updateUI(); save();
    var dc = $('display-content'), l = res[res.length - 1];
    if (dc && l) dc.innerHTML = '<div class="item-display" style="transform:scale(1.2);margin-bottom:8px">' + l.r.content + '</div><div class="' + l.r.class + '">' + esc(l.r.name) + '</div>';
    if (typeof cutsceneEnabled !== 'undefined' && cutsceneEnabled && typeof showCutscene === 'function') showCutscene(times === 1 ? 'star' : 'axe', function () { present(res, times, true); });
    else present(res, times, false);
  };

  window.G2 = { tierOf: tierOf, state: function () { return ST; } };
})();
