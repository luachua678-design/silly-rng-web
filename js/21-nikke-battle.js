/* =====================================================================
   SILLY RNG — Trận đấu kiểu NIKKE: Màn triển khai · HUD · Kết quả · Cơ chế mới
   Không sửa engine (04-battle-engine.js). Chỉ "móc" vào 4 điểm:
     start3v3Battle  → hiện màn Triển khai (chọn độ khó, xem lực chiến) rồi mới đánh
     renderBattle    → nhận đội hình lúc vào trận: áp độ khó + affix quái
     updateBattleUI  → mỗi tick: cập nhật HUD, hồi máu quái "Tái Sinh"
     alert           → bắt thông báo thắng/thua, thay bằng màn Kết quả
   Nạp SAU 20-nikke-ui.js.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Math.round(n).toLocaleString('vi-VN'); }
  function numTxt(id) { var e = $(id); return e ? (parseInt((e.textContent || '').replace(/\D/g, ''), 10) || 0) : 0; }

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

  /* ---------- Cấu hình cơ chế ---------- */
  /* Độ khó PvE: nhân HP/ATK quái, nhân thưởng vàng, tỉ lệ quái có affix, mở khóa theo cấp */
  var DIFFS = [
    { id: 'easy',   name: 'Dễ',       hp: 0.8, atk: 0.8,  rw: 0.7, aff: 0,    lv: 1,  note: 'Thưởng ×0,7' },
    { id: 'normal', name: 'Thường',   hp: 1,   atk: 1,    rw: 1,   aff: 0,    lv: 1,  note: 'Chuẩn' },
    { id: 'hard',   name: 'Khó',      hp: 1.5, atk: 1.25, rw: 1.6, aff: 0.45, lv: 5,  note: 'Thưởng ×1,6 · 50% thêm lượt rơi Sao' },
    { id: 'night',  name: 'Ác Mộng',  hp: 2.2, atk: 1.6,  rw: 2.5, aff: 0.85, lv: 10, note: 'Thưởng ×2,5 · chắc chắn thêm lượt rơi Sao' }
  ];
  /* Affix quái: HP/ATK cộng thêm hoặc hiệu ứng mỗi tick (1 giây) */
  var AFFIX = {
    armor: { n: 'Giáp Dày',  d: 'HP +40%' },
    rage:  { n: 'Cuồng Nộ',  d: 'ATK +30%' },
    regen: { n: 'Tái Sinh',  d: 'Hồi 1,2% HP mỗi giây' }
  };
  var AFFIX_KEYS = ['armor', 'rage', 'regen'];
  /* Bậc rank: đứng đúng mốc bậc thì thua không rớt sao (Bảo hộ bậc) */
  var TIER_FLOORS = [9, 18, 27, 37, 52];
  function rankAffixChance(s) { return s < 9 ? 0 : s < 18 ? 0.15 : s < 27 ? 0.3 : s < 37 ? 0.45 : 0.6; }
  function tierName(s) { return s < 9 ? 'Dũng Sĩ' : s < 18 ? 'Kỵ Sĩ' : s < 27 ? 'Tinh Anh' : s < 37 ? 'Quán Quân' : s < 52 ? 'Tiểu Bá Vương' : 'Bá Vương'; }

  /* Hợp lực đã có sẵn trong engine (xem syncSunBloodSynergy) → hiển thị trước trận */
  var SYN = [
    { n: 'Taka × Rina',            need: [['taka_mythic'], ['rina_mythic']],                         e: '+20% ATK / HP' },
    { n: 'Justice Trinity',        need: [['wonder_woman_dc'], ['batman_dc'], ['superman_dc']],      e: '+15% ATK / HP' },
    { n: 'Tanjiro × Nezuko',       need: [['tanjiro_mythic'], ['gojfwww']],                          e: 'Hợp lực Huyết Nhật' },
    { n: 'Huynh Đệ Uchiha',        need: [['sasuke_ems'], ['itachi_akatsuki']],                      e: 'Hắc Viêm bạo phát & hồi phục' },
    { n: 'Eren × Mikasa',          need: [['eren_s2'], ['mikasa_mythic']],                           e: 'Tọa Độ bạo phát & khiên' },
    { n: 'Cặp Đôi Tối Cường',      need: [['geto_suguru'], ['gojfwfeww']],                           e: 'Cực Chi Phiên Uzumaki' },
    { n: 'Kỳ Phùng Địch Thủ',      need: [['conan_mythic'], ['kaito_kid_mythic']],                   e: 'Hợp lực Conan × Kid' },
    { n: 'Kamui Resonance',        need: [['obito_war_unmasked'], ['kakashi_zabuza_arc', 'kakashi_double_ms']], e: 'Cộng hưởng Kamui' },
    { n: 'Kình Địch Tối Thượng',   need: [['bakugo_mythic'], ['deku_mythic', 'deku_50', 'deku_100']], e: 'Bakugo × Deku' }
  ];

  /* ---------- Chỉ số & ước tính ---------- */
  function finalStats(c) {
    var q = equippedQuirks[c.id];
    var dupe = 1 + ((dupeCounts[c.id] || 0) * 0.01) + (typeof lbBonus === 'function' ? lbBonus(c.id) : 0);
    var g = typeof affGiftStats === 'function' ? affGiftStats(c.id) : { atk: 0, hp: 0, shield: 0 };
    var atk = Math.floor(c.atk * dupe * (q && q.type === 'atk' ? 1 + q.bonus : 1)) + g.atk;
    var hp = Math.floor(c.hp * dupe * (q && q.type === 'hp' ? 1 + q.bonus : 1)) + g.hp;
    var sh = Math.floor((c.shield || 0) * dupe * (q && q.type === 'shield' ? 1 + q.bonus : 1)) + g.shield;
    return { atk: atk, hp: hp, shield: sh, power: atk + hp + Math.floor(sh * 0.9) };
  }
  window.nkFinalStats = finalStats;

  function teamSums() {
    var A = 0, H = 0, P = 0;
    playerTeam.forEach(function (c) { var s = finalStats(c); A += s.atk; H += s.hp; P += s.power; });
    return { A: A, H: H, P: P };
  }
  /* Ước tính quái theo đúng công thức engine (quái thường & elite), chưa tính nội tại tướng */
  function enemyEstimate(ranked, diff) {
    var lv = level, hl = lv + lv * lv * 0.08, mult = ranked ? getRankMultiplier(rankStars) : { hp: 1, atk: 1 };
    var hpN = ranked ? 300 + hl * 50 : 250 + hl * 40, atkN = ranked ? 20 + lv * 2 : 15 + lv * 1.5;
    var hpB = ranked ? 1000 + hl * 150 : 800 + hl * 100, atkB = ranked ? 45 + lv * 5 : 40 + lv * 4;
    var pb = 0.28, n = 3.5;
    var hp = ((1 - pb) * hpN + pb * hpB) * mult.hp * (ranked ? 1 : diff.hp);
    var atk = ((1 - pb) * atkN + pb * atkB) * mult.atk * (ranked ? 1 : diff.atk);
    return { A: atk * n, H: hp * n, n: n };
  }
  function verdict(ratio) {
    if (ratio >= 1.6) return { t: 'ÁP ĐẢO', c: 'ok' };
    if (ratio >= 1.1) return { t: 'CÓ LỢI', c: 'ok' };
    if (ratio >= 0.8) return { t: 'CÂN BẰNG', c: 'mid' };
    if (ratio >= 0.55) return { t: 'NGUY HIỂM', c: 'bad' };
    return { t: 'RẤT NGUY HIỂM', c: 'bad' };
  }
  function activeSynergies() {
    var ids = playerTeam.map(function (c) { return c.id; });
    return SYN.filter(function (s) {
      return s.need.every(function (grp) { return grp.some(function (id) { return ids.indexOf(id) >= 0; }); });
    });
  }
  function vnDate() { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }
  function firstWinAvailable() { return lsGet('nk-fw-date', '') !== vnDate(); }
  function pveStreak() { return parseInt(lsGet('nk-pve-streak', '0'), 10) || 0; }
  function curDiff() {
    var id = lsGet('nkb-diff', 'normal'), d = DIFFS.filter(function (x) { return x.id === id; })[0] || DIFFS[1];
    return d.lv > level ? DIFFS[1] : d;
  }

  /* ---------- Trạng thái trận ---------- */
  var B = { go: false, pending: false, active: false, cfg: null, t0: 0, p: null, e: null, n0: 0, rankBefore: 0, done: false, extras: [], ranked: false };

  /* ============================================================
     1) MÀN TRIỂN KHAI (trước trận)
     ============================================================ */
  var briefEl = null, briefRanked = false, briefDiff = DIFFS[1];

  function ensureBrief() {
    if (briefEl) return briefEl;
    briefEl = D.createElement('div'); briefEl.id = 'nkb-brief'; briefEl.className = 'nkx-ov';
    D.body.appendChild(briefEl);
    briefEl.addEventListener('click', function (e) {
      var t = e.target;
      if (t === briefEl || t.closest('[data-act="cancel"]')) { closeBrief(); return; }
      var d = t.closest('[data-diff]');
      if (d) {
        var df = DIFFS.filter(function (x) { return x.id === d.getAttribute('data-diff'); })[0];
        if (df.lv > level) { toast('Mở khóa ở cấp ' + df.lv); return; }
        briefDiff = df; lsSet('nkb-diff', df.id); renderBrief(); return;
      }
      if (t.closest('[data-act="squad"]')) { closeBrief(); if (typeof openTeamModal === 'function') openTeamModal(); return; }
      if (t.closest('[data-act="go"]')) { launch(briefRanked, briefDiff); }
    });
  }
  function openBrief(ranked) {
    ensureBrief(); briefRanked = !!ranked; briefDiff = curDiff();
    renderBrief(); briefEl.classList.add('on');
  }
  function closeBrief() { if (briefEl) briefEl.classList.remove('on'); }

  function renderBrief() {
    var ranked = briefRanked, d = briefDiff;
    var ts = teamSums(), es = enemyEstimate(ranked, d);
    var pDmg = ts.A * (potions.damage.active ? 2 : 1);
    var ratio = Math.sqrt((pDmg * ts.H) / Math.max(1, es.A * es.H));
    var vd = verdict(ratio);
    var bar = Math.max(6, Math.min(100, ratio / 2 * 100));
    var syn = activeSynergies();
    var tier = tierName(rankStars), protectOn = ranked && TIER_FLOORS.indexOf(rankStars) >= 0;

    var squad = playerTeam.map(function (c) {
      var s = finalStats(c), lb = typeof lbLevel === 'function' ? lbLevel(c.id) : 0;
      return '<div class="nkb-unit"><div class="nkb-uart">' + safe(c.content) + '</div><b>' + esc(c.name) + '</b>' +
        '<small>⚔ ' + fmt(s.atk) + ' · ❤ ' + fmt(s.hp) + (lb ? ' · LB' + lb : '') + '</small></div>';
    }).join('');

    var diffs = '';
    if (!ranked) {
      diffs = '<div class="nkb-sec"><h4>Độ khó</h4><div class="nkb-diffs">' + DIFFS.map(function (x) {
        var lock = x.lv > level;
        return '<button class="nkb-diff' + (x.id === d.id ? ' on' : '') + (lock ? ' lock' : '') + '" data-diff="' + x.id + '">' +
          '<b>' + x.name + '</b><small>' + (lock ? '🔒 Cấp ' + x.lv : 'HP ×' + x.hp + ' · ATK ×' + x.atk) + '</small></button>';
      }).join('') + '</div><p class="nkb-note">' + d.note + (d.aff ? ' · ' + Math.round(d.aff * 100) + '% quái có affix' : '') + '</p></div>';
    } else {
      var m = getRankMultiplier(rankStars);
      diffs = '<div class="nkb-sec"><h4>Rank · ' + esc(getRankInfo(rankStars).name) + '</h4>' +
        '<div class="nkb-kv"><span>Quái mạnh hơn</span><b>HP ×' + m.hp + ' · ATK ×' + m.atk + '</b></div>' +
        '<div class="nkb-kv"><span>Affix quái</span><b>' + Math.round(rankAffixChance(rankStars) * 100) + '%</b></div>' +
        '<div class="nkb-kv"><span>Chuỗi thắng</span><b>' + winStreak + ' (≥3 → +2 sao)</b></div>' +
        '<div class="nkb-kv"><span>Bảo hộ bậc</span><b class="' + (protectOn ? 'ok' : '') + '">' + (protectOn ? 'ĐANG BẬT — thua không rớt sao' : 'Bật khi đứng đúng mốc bậc') + '</b></div></div>';
    }

    var perks = [];
    if (firstWinAvailable()) perks.push('<span class="nkb-perk">🎁 Thắng đầu ngày +50% vàng</span>');
    if (!ranked && pveStreak() > 0) perks.push('<span class="nkb-perk">🔥 Chuỗi PvE ' + pveStreak() + ' · +' + Math.min(5, pveStreak()) * 5 + '% vàng</span>');
    if (potions.damage.active) perks.push('<span class="nkb-perk">💥 Thuốc Sát Thương ×2</span>');
    if (potions.luck.active) perks.push('<span class="nkb-perk">🍀 Thuốc May Mắn</span>');
    syn.forEach(function (s) { perks.push('<span class="nkb-perk syn" title="' + esc(s.e) + '">❤ ' + esc(s.n) + '</span>'); });

    briefEl.innerHTML =
      '<div class="nkx-panel nkb-bpanel">' +
        '<header class="nkx-head"><div><small>' + (ranked ? 'TRẬN XẾP HẠNG' : 'NHIỆM VỤ TIÊU DIỆT') + '</small><h3>TRIỂN KHAI</h3></div>' +
        '<span class="nkx-tag ' + (ranked ? 'rank' : 'pve') + '">' + (ranked ? 'RANK' : 'PVE') + '</span></header>' +
        '<div class="nkx-body">' +
          '<div class="nkb-sec"><h4>Đội hình <em>' + playerTeam.length + '/' + maxTeamSize + '</em></h4><div class="nkb-squad">' + squad + '</div>' +
            '<button class="nkb-link" data-act="squad">Chỉnh đội hình ›</button></div>' +
          diffs +
          '<div class="nkb-sec"><h4>Sức mạnh hiệu dụng <em>ước tính</em></h4>' +
            '<div class="nkb-vs"><div><small>ĐỘI TA</small><b>' + fmt(Math.sqrt(pDmg * ts.H)) + '</b></div><div class="nkb-vd ' + vd.c + '">' + vd.t + '</div><div><small>~' + es.n + ' QUÁI</small><b>' + fmt(Math.sqrt(es.A * es.H)) + '</b></div></div>' +
            '<div class="nkb-meter"><i style="width:' + bar + '%" class="' + vd.c + '"></i><u></u></div>' +
            '<p class="nkb-note">Tính theo √(ATK × HP) của cả hai bên, chưa tính nội tại &amp; kỹ năng của tướng.</p></div>' +
          (perks.length ? '<div class="nkb-sec"><h4>Hiệu ứng đang có</h4><div class="nkb-perks">' + perks.join('') + '</div></div>' : '') +
        '</div>' +
        '<footer class="nkx-foot"><button class="nkx-btn ghost" data-act="cancel">HỦY</button>' +
        '<button class="nkx-btn go ' + (ranked ? 'rank' : '') + '" data-act="go"><span>XUẤT KÍCH</span></button></footer>' +
      '</div>';
  }

  function launch(ranked, diff) {
    closeBrief();
    B.cfg = { ranked: !!ranked, diff: diff || DIFFS[1] };
    B.ranked = !!ranked; B.rankBefore = rankStars; B.pending = true; B.done = false; B.extras = [];
    B.go = true;
    try { _start.call(window, !!ranked); } finally { B.go = false; }
    var ti = $('battle-title'); if (ti) ti.innerHTML = '';
  }

  var _start = window.start3v3Battle;
  window.start3v3Battle = function (isRanked, customEnemy) {
    if (customEnemy || window.vsPvpMode || B.go || !playerTeam || !playerTeam.length) {
      if (!B.go) { B.active = false; B.pending = false; }
      return _start.apply(this, arguments);
    }
    openBrief(!!isRanked);
  };

  /* ============================================================
     2) VÀO TRẬN: áp độ khó + affix + dựng HUD
     ============================================================ */
  function applyAffix(en, key) {
    var a = AFFIX[key]; if (!a) return;
    en._affix = key;
    if (key === 'armor') { en.maxHp = Math.floor(en.maxHp * 1.4); en.currentHp = en.maxHp; }
    if (key === 'rage') { en.atk = Math.floor(en.atk * 1.3); }
  }
  function initBattle(p, e) {
    var cfg = B.cfg || { ranked: isRankedMode, diff: DIFFS[1] };
    B.active = true; B.done = false; B.t0 = Date.now(); B.p = p; B.e = e; B.n0 = e.length; B.ranked = cfg.ranked;
    if (!cfg.ranked) {
      e.forEach(function (x) {
        x.maxHp = Math.floor(x.maxHp * cfg.diff.hp); x.currentHp = x.maxHp; x.atk = Math.floor(x.atk * cfg.diff.atk);
      });
    }
    var ch = cfg.ranked ? rankAffixChance(rankStars) : cfg.diff.aff;
    e.forEach(function (x) { if (Math.random() < ch) applyAffix(x, AFFIX_KEYS[Math.floor(Math.random() * AFFIX_KEYS.length)]); });
  }

  function buildHud() {
    var mc = $('modal-battle') && $('modal-battle').querySelector('.modal-content'); if (!mc) return;
    if (!$('nkb-hud')) {
      var h = D.createElement('div'); h.id = 'nkb-hud';
      h.innerHTML =
        '<div class="nkb-top"><span class="nkb-mode" id="nkb-mode">PVE</span>' +
          '<span class="nkb-time" id="nkb-time">00:00</span><span class="nkb-foes">ĐỊCH <b id="nkb-foes">0/0</b></span></div>' +
        '<div class="nkb-bars">' +
          '<div class="nkb-bar ally"><i id="nkb-a"></i><span id="nkb-at">ĐỘI TA</span></div>' +
          '<div class="nkb-bar foe"><i id="nkb-f"></i><span id="nkb-ft">ĐỊCH</span></div></div>' +
        '<div class="nkb-affs" id="nkb-affs"></div>';
      var t = $('battle-title'); t.parentNode.insertBefore(h, t.nextSibling);
    }
    var f = $('player-side').parentElement; if (f) f.classList.add('nkb-field');
  }

  function decorate(p, e) {
    buildHud();
    var m = $('nkb-mode'), cfg = B.cfg;
    if (m && cfg) {
      m.className = 'nkb-mode ' + (cfg.ranked ? 'rank' : 'pve');
      m.textContent = cfg.ranked ? 'RANK · ' + getRankInfo(rankStars).name : 'PVE · ' + cfg.diff.name.toUpperCase();
    }
    var seen = {};
    var ef = D.querySelectorAll('#enemy-side .fighter');
    e.forEach(function (x, i) {
      var el = ef[i]; if (!el) return;
      el.classList.toggle('nkb-boss', !!x.isBoss);
      if (x._affix) { el.classList.add('nkb-elite'); seen[x._affix] = 1; }
      var info = el.children[1]; if (!info || info.querySelector('.nkb-tags')) return;
      var tags = (x.isBoss ? '<span class="boss">BOSS</span>' : '') + (x._affix ? '<span class="af" title="' + AFFIX[x._affix].d + '">' + AFFIX[x._affix].n + '</span>' : '');
      if (tags) info.insertAdjacentHTML('beforeend', '<div class="nkb-tags">' + tags + '</div>');
    });
    var pf = D.querySelectorAll('#player-side .fighter');
    p.forEach(function (x, i) {
      var el = pf[i]; if (!el) return;
      var info = el.children[1]; if (!info || info.querySelector('.nkb-num')) return;
      info.insertAdjacentHTML('beforeend', '<div class="nkb-num"><span class="hp">' + fmt(x.currentHp) + '</span> / ' + fmt(x.maxHp) + ' · ⚔ ' + fmt(x.atk) + '</div>');
    });
    var aff = $('nkb-affs');
    if (aff) aff.innerHTML = Object.keys(seen).map(function (k) { return '<span title="' + AFFIX[k].d + '"><b>' + AFFIX[k].n + '</b> ' + AFFIX[k].d + '</span>'; }).join('');
  }

  var _render = window.renderBattle;
  window.renderBattle = function (p, e) {
    try { if (B.pending && !window.vsPvpMode) { B.pending = false; initBattle(p, e); } } catch (err) { console.warn('[nkb] init', err); }
    var r = _render.apply(this, arguments);
    try { if (B.active) decorate(p, e); } catch (err) { console.warn('[nkb] decorate', err); }
    return r;
  };

  /* ============================================================
     3) MỖI TICK: HUD + hồi máu "Tái Sinh"
     ============================================================ */
  function hudTick(p, e) {
    var ah = 0, am = 0, eh = 0, em = 0, ea = 0;
    p.forEach(function (x) { ah += Math.max(0, x.currentHp); am += x.maxHp; });
    e.forEach(function (x) {
      if (x.currentHp > 0 && x._affix === 'regen') x.currentHp = Math.min(x.maxHp, x.currentHp + x.maxHp * 0.012);
      eh += Math.max(0, x.currentHp); em += x.maxHp; if (x.currentHp > 0) ea++;
    });
    var ap = am ? ah / am * 100 : 0, ep = em ? eh / em * 100 : 0;
    var a = $('nkb-a'), f = $('nkb-f');
    if (a) a.style.width = ap + '%'; if (f) f.style.width = ep + '%';
    var at = $('nkb-at'), ft = $('nkb-ft');
    if (at) at.textContent = 'ĐỘI TA ' + Math.ceil(ap) + '%'; if (ft) ft.textContent = 'ĐỊCH ' + Math.ceil(ep) + '%';
    var fo = $('nkb-foes'); if (fo) fo.textContent = ea + '/' + e.length;
    var s = Math.floor((Date.now() - B.t0) / 1000), tm = $('nkb-time');
    if (tm) tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    var pf = D.querySelectorAll('#player-side .fighter'), ef = D.querySelectorAll('#enemy-side .fighter');
    p.forEach(function (x, i) {
      var el = pf[i]; if (!el) return;
      el.classList.toggle('nkb-low', x.currentHp > 0 && x.currentHp / x.maxHp < 0.3);
      el.classList.toggle('nkb-dead', x.currentHp <= 0);
      var n = el.querySelector('.nkb-num .hp'); if (n) n.textContent = fmt(Math.max(0, x.currentHp));
    });
    e.forEach(function (x, i) { var el = ef[i]; if (el) el.classList.toggle('nkb-dead', x.currentHp <= 0); });
  }
  var _ubi = window.updateBattleUI;
  window.updateBattleUI = function (p, e) {
    var r = _ubi.apply(this, arguments);
    try { if (B.active && p && e) hudTick(p, e); } catch (err) { console.warn('[nkb] tick', err); }
    return r;
  };

  /* ============================================================
     4) KẾT QUẢ: bắt alert() của engine → màn Kết quả
     ============================================================ */
  var resEl = null, lastRanked = false;
  function ensureRes() {
    if (resEl) return resEl;
    resEl = D.createElement('div'); resEl.id = 'nkb-result'; resEl.className = 'nkx-ov';
    D.body.appendChild(resEl);
    resEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="home"]')) { resEl.classList.remove('on'); return; }
      if (e.target.closest('[data-act="again"]')) { resEl.classList.remove('on'); window.start3v3Battle(lastRanked); }
    });
    return resEl;
  }

  function onResult(msg) {
    B.done = true; B.active = false;
    var win = /THẮNG/.test(msg), ranked = /RANK/.test(msg);
    var base = (msg.match(/Nhận (\d+)G/) || [0, 0])[1] | 0;
    var gained = (msg.match(/\+(\d+) Sao/) || [0, 0])[1] | 0;
    var stolen = (msg.match(/Trộm được thêm: (\d+)/) || [0, 0])[1] | 0;
    var tips = msg.split('\n').slice(1).map(function (s) { return s.trim(); }).filter(function (s) { return s && !/Trộm được|Chưa trộm/.test(s); });
    var cfg = B.cfg || { ranked: ranked, diff: DIFFS[1] }, d = cfg.diff;
    var lines = [], extra = 0, protect = false, streakBefore = pveStreak();
    var starsBefore = numTxt('lb-star-count');

    if (win) {
      if (!ranked) {
        var dl = Math.round(base * (d.rw - 1));
        if (dl) { extra += dl; lines.push([(dl > 0 ? 'Độ khó ' + d.name : 'Độ khó Dễ'), dl]); }
        var sb = Math.round(base * 0.05 * Math.min(5, streakBefore));
        if (sb > 0) { extra += sb; lines.push(['Chuỗi PvE ' + streakBefore, sb]); }
        lsSet('nk-pve-streak', streakBefore + 1);
        var rolls = d.id === 'night' ? 1 : (d.id === 'hard' && Math.random() < 0.5 ? 1 : 0);
        for (var i = 0; i < rolls; i++) { try { if (typeof lbOnWin === 'function') lbOnWin(); } catch (e) {} }
      }
      if (firstWinAvailable()) {
        var fw = Math.round(base * 0.5); extra += fw; lines.push(['Thắng đầu ngày', fw]); lsSet('nk-fw-date', vnDate());
      }
      try { /* Hội Quán · kỹ năng "Thịnh Vượng": +% vàng thắng PvE */
        var gb = (window.vx && vx.pveGoldBonus) ? vx.pveGoldBonus() : 0;
        if (gb > 0 && !ranked) { var gg = Math.round(base * gb); if (gg > 0) { extra += gg; lines.push(['Hội Quán · Thịnh Vượng', gg]); } }
      } catch (e) {}
      if (extra) gold += extra;
    } else {
      if (!ranked) lsSet('nk-pve-streak', 0);
      if (ranked && B.rankBefore > 0 && TIER_FLOORS.indexOf(B.rankBefore) >= 0 && rankStars < B.rankBefore) {
        rankStars = B.rankBefore; protect = true;
      }
    }

    var p = B.p || [], e = B.e || [];
    var R = {
      win: win, ranked: ranked, d: d, base: base, stolen: stolen, lines: lines, extra: extra,
      total: base + extra + stolen, stars: win ? gained : (protect ? 0 : (ranked ? -1 : 0)), protect: protect,
      streak: winStreak, exp: win ? 50 + B.n0 * 10 : 0, tips: tips,
      time: Math.floor((Date.now() - B.t0) / 1000),
      alive: p.filter(function (x) { return x.currentHp > 0; }).length, pn: p.length,
      kills: e.filter(function (x) { return x.currentHp <= 0; }).length, en: e.length,
      squad: p.map(function (x) { return { name: x.name, content: x.content, pct: Math.max(0, x.currentHp / x.maxHp * 100) }; }),
      starsBefore: starsBefore
    };
    lastRanked = ranked;
    try { window.dispatchEvent(new CustomEvent('nk:battle-end', { detail: { won: win, ranked: ranked } })); } catch (e) {}
    setTimeout(function () {
      R.starDrop = Math.max(0, numTxt('lb-star-count') - R.starsBefore);
      showResult(R);
    }, 160);
  }

  function showResult(R) {
    ensureRes();
    var mm = String(Math.floor(R.time / 60)).padStart(2, '0') + ':' + String(R.time % 60).padStart(2, '0');
    var rows = (R.win ? '<div class="nkb-rw"><span>Vàng thưởng</span><b>+' + fmt(R.base) + '</b></div>' : '') +
      R.lines.map(function (l) { return '<div class="nkb-rw bonus"><span>' + esc(l[0]) + '</span><b>' + (l[1] > 0 ? '+' : '') + fmt(l[1]) + '</b></div>'; }).join('') +
      (R.stolen ? '<div class="nkb-rw bonus"><span>Trộm được</span><b>+' + fmt(R.stolen) + '</b></div>' : '') +
      (R.win ? '<div class="nkb-rw"><span>EXP</span><b>+' + fmt(R.exp) + '</b></div>' : '') +
      (R.ranked ? '<div class="nkb-rw ' + (R.stars < 0 ? 'neg' : 'star') + '"><span>Sao xếp hạng</span><b>' + (R.stars > 0 ? '+' : '') + R.stars + ' ★' + (R.win ? ' · chuỗi ' + R.streak : '') + '</b></div>' : '') +
      (R.protect ? '<div class="nkb-rw shield"><span>🛡 Bảo hộ bậc</span><b>Giữ nguyên sao</b></div>' : '') +
      (R.starDrop ? '<div class="nkb-rw star"><span>Ngôi Sao Bạc Mệnh</span><b>+' + R.starDrop + ' ★</b></div>' : '');
    var squad = R.squad.map(function (u) {
      return '<div class="nkb-ru' + (u.pct <= 0 ? ' dead' : '') + '"><div class="nkb-uart">' + safe(u.content) + '</div><i><u style="width:' + u.pct + '%"></u></i></div>';
    }).join('');
    resEl.className = 'nkx-ov on ' + (R.win ? 'win' : 'lose');
    resEl.innerHTML =
      '<div class="nkx-panel nkb-rpanel">' +
        '<div class="nkb-banner"><small>' + (R.ranked ? 'ĐẤU RANK' : 'PVE · ' + R.d.name.toUpperCase()) + '</small>' +
          '<h2>' + (R.win ? 'CHIẾN THẮNG' : 'THẤT BẠI') + '</h2></div>' +
        '<div class="nkx-body">' +
          '<div class="nkb-stats"><div><small>THỜI GIAN</small><b>' + mm + '</b></div>' +
            '<div><small>CÒN SỐNG</small><b>' + R.alive + '/' + R.pn + '</b></div>' +
            '<div><small>HẠ GỤC</small><b>' + R.kills + '/' + R.en + '</b></div></div>' +
          '<div class="nkb-ruSquad">' + squad + '</div>' +
          '<div class="nkb-rwList">' + rows + '</div>' +
          (R.win || R.stolen ? '<div class="nkb-total"><span>TỔNG VÀNG</span><b>+' + fmt(R.total) + '</b></div>' : '') +
          '<div id="nkb-special">' + R.tips.map(function (t) { return '<p class="nkb-spec">' + esc(t) + '</p>'; }).join('') + '</div>' +
        '</div>' +
        '<footer class="nkx-foot"><button class="nkx-btn ghost" data-act="home">VỀ SẢNH</button>' +
        '<button class="nkx-btn go ' + (R.ranked ? 'rank' : '') + '" data-act="again"><span>CHIẾN TIẾP</span></button></footer>' +
      '</div>';
  }
  function addSpecial(msg) {
    var box = $('nkb-special');
    if (box && resEl && resEl.classList.contains('on')) box.insertAdjacentHTML('beforeend', '<p class="nkb-spec hot">' + esc(msg) + '</p>');
    else toast(msg);
  }

  var _alert = window.alert;
  window.alert = function (msg) {
    try {
      if (typeof msg === 'string') {
        if (B.active && !B.done && /^(🏆 )?THẮNG (PVE|RANK)|THUA (PVE|RANK)/.test(msg)) return onResult(msg);
        if (/KINH NGẠC! Bạn đã thu phục|HUYỀN THOẠI XUẤT HIỆN/.test(msg) && (B.done || B.active)) return addSpecial(msg);
      }
    } catch (err) { console.warn('[nkb] alert', err); }
    return _alert.apply(this, arguments);
  };

  /* ---------- Khởi động ---------- */
  function init() { buildHud(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  window.NikkeBattle = { diffs: DIFFS, affix: AFFIX, openBrief: openBrief, state: B };
})();
