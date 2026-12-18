/* =====================================================================
   COMBAT v2 — nâng cấp sâu chiến đấu (nạp SAU 21-nikke-battle.js)
   - Vai trò (Xung Kích / Sát Thủ / Hộ Vệ / Hỗ Trợ) + 6 Hệ khắc chế, tự gán cho mọi tướng
   - Năng lượng + TUYỆT KỸ bấm tay (nút dưới sân đấu, hoặc phím 1-5)
   - Chí mạng, sát thương hiển thị nổi, Boss nạp chiêu có cảnh báo (né bằng Hộ Vệ)
   - PvE: Chiến Dịch 3 sóng, hoặc THÁP VÔ TẬN; giữa các sóng chọn 1 trong 3 Di Vật (roguelike)
   - Không đụng Rank/Guild PvP: Rank vẫn 1 sóng (có tuyệt kỹ + chí mạng + hệ), PvP giữ nguyên.
   Engine (04) chỉ có 3 dòng móc: CombatV2.paused / inDmg / hit.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  function $(id) { return D.getElementById(id); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fmt(n) { return Math.round(n).toLocaleString('vi-VN'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ------------------------- Dữ liệu cấu hình ------------------------- */
  var EL = {
    hoa: { i: '🔥', n: 'Hỏa' }, moc: { i: '🌿', n: 'Mộc' }, loi: { i: '⚡', n: 'Lôi' },
    thuy: { i: '💧', n: 'Thủy' }, quang: { i: '✨', n: 'Quang' }, am: { i: '🌑', n: 'Ám' }
  };
  var EL_KEYS = ['hoa', 'moc', 'loi', 'thuy', 'quang', 'am'];
  var BEATS = { hoa: 'moc', moc: 'loi', loi: 'thuy', thuy: 'hoa', quang: 'am', am: 'quang' }; // a khắc b
  var EL_RX = [  // chỉ từ khoá THẬT SỰ đặc trưng; còn lại băm đều theo id
    ['hoa', /lửa|hỏa|nham thạch|phượng hoàng|flame|fire/],
    ['thuy', /nước|thủy|băng|đóng băng|biển|ice|water/],
    ['loi', /sét|lôi|điện|chớp|thunder|lightning/],
    ['moc', /mộc|gỗ|rừng|thực vật|sinh mệnh/],
    ['quang', /thánh|thiên thần|ngôi sao|thần thánh/],
    ['am', /bóng tối|u minh|địa ngục|hollow|vực thẳm/]
  ];
  var ROLE = {
    striker:  { i: '⚔️', n: 'Xung Kích', ult: 'Bão Kiếm',        d: 'Chém TOÀN BỘ kẻ địch 220% ATK' },
    assassin: { i: '🗡️', n: 'Sát Thủ',   ult: 'Truy Sát',        d: '500% ATK lên kẻ địch yếu máu nhất' },
    guardian: { i: '🛡️', n: 'Hộ Vệ',     ult: 'Tường Thép',      d: 'Khiên 25% HP + giảm 50% sát thương nhận 6s' },
    support:  { i: '💚', n: 'Hỗ Trợ',    ult: 'Ánh Sáng Hồi Sinh', d: 'Hồi 25% HP toàn đội + 8s tăng 25% sát thương' }
  };
  var DIFF_RW = { easy: 0.7, normal: 1, hard: 1.6, night: 2.5 };

  var RELICS = [
    { id: 'blade',  w: 60, t: 'c', i: '⚔️', n: 'Lưỡi Dao Máu',        d: '+15% ATK toàn đội' },
    { id: 'heart',  w: 60, t: 'c', i: '❤️', n: 'Trái Tim Cự Long',    d: '+15% HP tối đa, hồi 15% ngay' },
    { id: 'eagle',  w: 60, t: 'c', i: '🎯', n: 'Mắt Ưng',              d: '+12% tỉ lệ chí mạng' },
    { id: 'coin',   w: 60, t: 'c', i: '💰', n: 'Túi Tiền Bất Tận',     d: '+30% vàng từ mỗi sóng' },
    { id: 'aegis',  w: 60, t: 'c', i: '🛡️', n: 'Khiên Khởi Chiến',     d: 'Đầu mỗi sóng: khiên 12% HP toàn đội' },
    { id: 'spring', w: 60, t: 'c', i: '🌿', n: 'Suối Sinh Mệnh',       d: 'Hồi 1,2% HP tối đa mỗi giây' },
    { id: 'fang',   w: 30, t: 'r', i: '🩸', n: 'Nanh Hút Máu',         d: 'Hút 8% sát thương gây ra' },
    { id: 'charge', w: 30, t: 'r', i: '🔋', n: 'Pin Vô Cực',           d: '+35% tốc độ nạp năng lượng' },
    { id: 'crit',   w: 30, t: 'r', i: '💥', n: 'Chiến Thần Kinh',      d: '+40% sát thương chí mạng' },
    { id: 'hunter', w: 30, t: 'r', i: '🏹', n: 'Kẻ Săn Boss',          d: '+30% sát thương lên Boss' },
    { id: 'plate',  w: 30, t: 'r', i: '🧱', n: 'Giáp Gai',             d: '−10% sát thương nhận' },
    { id: 'ember',  w: 30, t: 'r', i: '🔥', n: 'Lửa Âm Ỉ',             d: '35% đòn đánh gây Bỏng 4s' },
    { id: 'rage',   w: 10, t: 'e', i: '🌋', n: 'Cuồng Nộ Tuyệt Kỹ',    d: '+50% sát thương tuyệt kỹ, +20 năng lượng mỗi sóng' },
    { id: 'phoenix',w: 10, t: 'e', i: '🕊️', n: 'Lông Phượng Hoàng',    d: 'Mỗi sóng 1 tướng gục sẽ hồi sinh với 40% HP' },
    { id: 'over',   w: 10, t: 'e', i: '⚙️', n: 'Quá Tải',              d: '+25% ATK, +25% nạp năng lượng nhưng nhận +10% sát thương' },
    { id: 'thorn',  w: 60, t: 'c', i: '🌵', n: 'Giáp Phản Đòn',        d: 'Phản 15% sát thương nhận lại kẻ tấn công' },
    { id: 'mend',   w: 60, t: 'c', i: '🍵', n: 'Trà Hồi Phục',         d: 'Giữa các sóng hồi thêm 15% HP' },
    { id: 'start',  w: 60, t: 'c', i: '🚀', n: 'Khởi Động Nhanh',      d: 'Đầu mỗi sóng +35 năng lượng cho cả đội' },
    { id: 'unity',  w: 60, t: 'c', i: '🤝', n: 'Đồng Lòng',            d: '+5% sát thương cho mỗi đồng đội còn sống' },
    { id: 'berserk',w: 60, t: 'c', i: '😡', n: 'Máu Nóng',             d: '+25% sát thương khi HP dưới 50%' },
    { id: 'exec',   w: 30, t: 'r', i: '🪓', n: 'Đao Phủ',              d: '+40% sát thương lên kẻ địch dưới 35% HP' },
    { id: 'poison', w: 30, t: 'r', i: '☠️', n: 'Độc Dược',             d: '25% đòn đánh gây Độc 5s (1,2% HP tối đa/giây, Boss 0,6%)' },
    { id: 'mark',   w: 30, t: 'r', i: '🔖', n: 'Dấu Ấn Săn Mồi',       d: 'Kẻ địch chịu thêm 12% sát thương từ mọi nguồn' },
    { id: 'echo',   w: 30, t: 'r', i: '🔔', n: 'Dư Âm',                d: 'Tung Tuyệt Kỹ hoàn lại 35 năng lượng cho người tung' },
    { id: 'stone',  w: 30, t: 'r', i: '🪨', n: 'Giáp Đá',              d: 'Mỗi giây tự sinh khiên 0,8% HP (tối đa 20% HP)' },
    { id: 'reson',  w: 30, t: 'r', i: '🌈', n: 'Cộng Hưởng Hệ',        d: 'Khắc hệ mạnh hơn (+15%), bị khắc giảm nhẹ hơn (tối đa ×2)' },
    { id: 'orbs',   w: 30, t: 'r', i: '🔮', n: 'Pha Lê Năng Lượng',    d: 'Mỗi đòn chí mạng nạp +8 năng lượng' },
    { id: 'dice',   w: 10, t: 'e', i: '🎲', n: 'Xúc Xắc Định Mệnh',    d: '+2 lượt đổi lại bộ Di Vật đang được chọn' },
    { id: 'chest',  w: 10, t: 'e', i: '🗝️', n: 'Hòm Mở Rộng',          d: 'Các lần chọn Di Vật sau có thêm 1 lựa chọn' },
    { id: 'sacri',  w: 10, t: 'e', i: '🩸', n: 'Hiến Tế',              d: '−20% HP tối đa, +40% ATK toàn đội' },
    { id: 'curse',  w: 10, t: 'e', i: '🪙', n: 'Đồng Tiền Nguyền',     d: '+60% vàng từ sóng nhưng −8% ATK' },
    { id: 'star',   w: 10, t: 'e', i: '🌟', n: 'Sao May Mắn',          d: '+10% ATK, +10% HP, +8% chí mạng, +15% nạp năng lượng' },
    { id: 'twin',   w: 10, t: 'e', i: '💫', n: 'Tuyệt Kỹ Kép',         d: '25% tung Tuyệt Kỹ xong được nạp đầy lại ngay' }
  ];
  var TIER = { c: 'THƯỜNG', r: 'HIẾM', e: 'SỬ THI' };

  /* --------------------------- Trạng thái run --------------------------- */
  var R = { active: false, paused: false };
  var M = {};
  var seenTip = false;

  function emptyMods() { return { crit: 0, critDmg: 0, ls: 0, en: 0, burn: 0, shieldW: 0, gold: 0, ult: 0, regen: 0, dr: 0, boss: 0, rush: 0, phx: 0, thorn: 0, mend: 0, start: 0, unity: 0, berserk: 0, exec: 0, poison: 0, vuln: 0, echo: 0, stone: 0, reson: 0, orbs: 0, choices: 3, twin: 0 }; }
  function calcMods() {
    var m = emptyMods(), r = R.relics || {};
    function n(id) { return r[id] || 0; }
    m.crit = Math.min(0.85, 0.12 * n('eagle') + 0.08 * n('star')); m.critDmg = 0.4 * n('crit'); m.ls = 0.08 * n('fang');
    m.en = 0.35 * n('charge') + 0.25 * n('over') + 0.15 * n('star'); m.burn = n('ember'); m.shieldW = 0.12 * n('aegis');
    m.gold = 0.3 * n('coin') + 0.6 * n('curse'); m.ult = 0.5 * n('rage'); m.regen = 0.012 * n('spring');
    m.dr = Math.min(0.5, 0.1 * n('plate')) - 0.1 * n('over'); m.boss = 0.3 * n('hunter');
    m.rush = 20 * n('rage'); m.phx = n('phoenix');
    m.thorn = 0.15 * n('thorn'); m.mend = 0.15 * n('mend'); m.start = 35 * n('start'); m.unity = 0.05 * n('unity'); m.berserk = 0.25 * n('berserk');
    m.exec = 0.4 * n('exec'); m.poison = n('poison'); m.vuln = 0.12 * n('mark'); m.echo = 35 * n('echo'); m.stone = n('stone');
    m.reson = Math.min(2, n('reson')); m.orbs = 8 * n('orbs'); m.choices = Math.min(6, 3 + n('chest')); m.twin = Math.min(0.75, 0.25 * n('twin'));
    M = m; return m;
  }
  calcMods();

  /* --------------------------- Hệ & Vai trò --------------------------- */
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function descOf(u) { return String((u.passive && u.passive.desc) || ''); }
  function pickElement(u) {
    var txt = (String(u.name || '') + ' ' + descOf(u)).toLowerCase();
    for (var i = 0; i < EL_RX.length; i++) if (EL_RX[i][1].test(txt)) return EL_RX[i][0];
    return EL_KEYS[hash(u.id || u.name) % EL_KEYS.length];
  }
  function pickRole(u) {
    var d = descOf(u).toLowerCase(), heal = (d.match(/hồi/g) || []).length, sh = (d.match(/khiên/g) || []).length;
    var ratio = (u.maxHp || u.hp || 1) / Math.max(1, u.atk || 1);
    if (heal >= 2) return 'support';
    if (ratio >= 1.55 || (sh >= 3 && ratio > 1.0)) return 'guardian';
    if (ratio < 0.94) return 'striker';
    return 'assassin';
  }
  function elMult(a, b, ally) {  // ally=false: kẻ địch là bên tấn công
    if (!a || !b) return 1; var rs = M.reson || 0;
    if (BEATS[a] === b) return ally === false ? Math.max(1, 1.25 - 0.1 * rs) : 1.25 + 0.15 * rs;
    if (BEATS[b] === a) return ally === false ? 0.8 : Math.min(1, 0.8 + 0.1 * rs);
    return 1;
  }
  function ultMult(u, x) { var m = elMult(u._el, x._el) * (1 + M.vuln); if (M.exec && x.currentHp / x.maxHp < 0.35) m *= 1 + M.exec; return m; }
  function counterOf(el) { for (var k in BEATS) if (BEATS[k] === el) return k; return null; }

  /* --------------------------- Tiện ích trận --------------------------- */
  function alive(a) { return a.filter(function (x) { return x.currentHp > 0; }); }
  function healUnit(u, amt) { if (u.currentHp > 0) u.currentHp = Math.min(u.maxHp, u.currentHp + amt); }
  function hurtPlayer(u, d) {
    d = Math.max(1, Math.floor(d));
    if (u.shield > 0) { var b = Math.min(u.shield, d); u.shield -= b; d -= b; }
    if (d > 0 && u.shieldStat > 0 && typeof calcShieldReduction === 'function') d = Math.floor(d * (1 - calcShieldReduction(u.shieldStat)));
    u.currentHp -= Math.max(0, d);
  }
  function fighterEl(side, idx) { var els = D.querySelectorAll(side + ' .fighter'); return els[idx] || null; }
  function floatTxt(side, arr, unit, txt, cls) {
    try {
      if ((R.floats || 0) > 9) return;
      var el = fighterEl(side, arr.indexOf(unit)); if (!el) return;
      var f = D.createElement('div'); f.className = 'cv2-fl ' + (cls || ''); f.textContent = txt; el.appendChild(f);
      R.floats = (R.floats || 0) + 1;
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); R.floats = Math.max(0, (R.floats || 1) - 1); }, 950);
    } catch (e) {}
  }
  function banner(html, ms, cls) {
    var b = $('cv2-banner'); if (!b) { b = D.createElement('div'); b.id = 'cv2-banner'; D.body.appendChild(b); }
    b.className = 'cv2-banner on ' + (cls || ''); b.innerHTML = html;
    clearTimeout(banner.t); banner.t = setTimeout(function () { b.className = 'cv2-banner'; }, ms || 1600);
  }
  function toast(m, t) { if (typeof window.rxToast === 'function') window.rxToast(m, t); }
  function isRanked() { return typeof isRankedMode !== 'undefined' && !!isRankedMode; }

  /* ------------------------ Chuẩn bị đơn vị ------------------------ */
  function prepAlly(u) {
    u._el = pickElement(u); u._role = pickRole(u);
    u.energy = 20; u._buffUntil = 0; u._guardUntil = 0;
  }
  function prepFoe(u, theme) {
    u._el = (theme && Math.random() < 0.7) ? theme : rnd(EL_KEYS); u._cv = 0; u._burnUntil = 0; u._burnDmg = 0;
    if (u.isBoss) u._cv = 0;
  }

  /* ------------------------ Sinh sóng quái ------------------------ */
  function baseStats(e) {
    var hp = 0, atk = 0, n = 0;
    e.forEach(function (x) { if (!x.isBoss && !x.isVillain) { hp += x.maxHp; atk += x.atk; n++; } });
    if (!n) e.forEach(function (x) { hp += x.maxHp / 2; atk += x.atk / 2; n++; });
    return { hp: hp / Math.max(1, n), atk: atk / Math.max(1, n) };
  }
  function makeWave(isBossWave) {
    var theme = rnd(EL_KEYS), b = R.base, k, ka;
    if (R.mode === 'tower') {
      var f = R.floor - 1; k = 1 + 0.14 * f + 0.01 * f * f; ka = 1 + 0.08 * f + 0.005 * f * f;
    } else { k = 1 + 0.38 * (R.wave - 1); ka = 1 + 0.22 * (R.wave - 1); }
    var out = [], n = Math.min(5, 2 + Math.ceil((R.mode === 'tower' ? R.floor : R.wave) / 3));
    var icons = ['🐉', '💀', '👾', '🦂', '🐺', '🕷️'];
    if (isBossWave) {
      out.push({ name: EL[theme].i + ' Chúa Tể ' + EL[theme].n, content: '👹', maxHp: Math.floor(b.hp * k * 4.2), currentHp: Math.floor(b.hp * k * 4.2),
        atk: Math.floor(b.atk * ka * 1.7), isBoss: true, stunChance: 0.3, isEnemy: true, _theme: theme });
      n = Math.max(1, n - 2);
    }
    for (var i = 0; i < n; i++) {
      var hp = Math.floor(b.hp * k * (0.85 + Math.random() * 0.3));
      out.push({ name: EL[theme].i + ' Quái ' + (i + 1), content: rnd(icons), maxHp: hp, currentHp: hp, atk: Math.floor(b.atk * ka * (0.9 + Math.random() * 0.2)),
        isBoss: false, stunChance: 0, isEnemy: true, _theme: theme });
    }
    out.forEach(function (u) { prepFoe(u, theme); });
    R.theme = theme; R.waveN = out.length;
    return out;
  }

  /* ------------------------ Khởi tạo / kết thúc ------------------------ */
  function begin(p, e) {
    var mode = isRanked() ? 'rank' : (lsGet('cv2-mode', 'camp') === 'tower' ? 'tower' : 'camp');
    R = { active: true, paused: false, p: p, e: e, mode: mode, wave: 1, waves: mode === 'camp' ? 3 : 1, floor: 1, relics: {}, floats: 0, auto: lsGet('cv2-auto', '0') === '1', rerolls: 0, bossWave: false, autoRR: 0,
      base: baseStats(e), t: 0, theme: null, waveN: e.length, phxUsed: false, lastTick: 0, best: parseInt(lsGet('cv2-best', '0'), 10) || 0 };
    calcMods();
    p.forEach(prepAlly);
    var th = rnd(EL_KEYS); R.theme = th; e.forEach(function (x) { prepFoe(x, th); });
    var pk = $('cv2-pick'); if (pk) pk.classList.remove('on');
  }
  function end(win) {
    if (!R.active) return;
    R.active = false; R.paused = false;
    if (R.mode === 'tower') toast('🗼 Tháp Vô Tận: dừng ở tầng ' + R.floor + ' · Kỷ lục ' + Math.max(R.best, R.floor), 'good');
    var pk = $('cv2-pick'); if (pk) pk.classList.remove('on');
  }

  /* ---------------------------- Chiến đấu ---------------------------- */
  function hit(p, target, dMult, now) {
    try {
      if (!R.active) { target.currentHp -= (p.atk * dMult); return; }
      var m = elMult(p._el, target._el), dmg = p.atk * dMult * m;
      if (p._role === 'assassin' && target.currentHp / target.maxHp < 0.5) dmg *= 1.25;
      if (target.isBoss) dmg *= 1 + M.boss;
      dmg *= 1 + M.vuln;
      if (M.exec && target.currentHp / target.maxHp < 0.35) dmg *= 1 + M.exec;
      if (M.berserk && p.currentHp / p.maxHp < 0.5) dmg *= 1 + M.berserk;
      if (M.unity) dmg *= 1 + M.unity * alive(R.p).length;
      if ((p._buffUntil || 0) > now) dmg *= 1.25;
      var crit = Math.random() < (0.08 + M.crit + (p._role === 'striker' ? 0.05 : 0));
      if (crit) { dmg *= 1.5 + M.critDmg; if (M.orbs) p.energy = Math.min(100, (p.energy || 0) + M.orbs); }
      dmg = Math.max(1, Math.floor(dmg));
      target.currentHp -= dmg;
      p.energy = Math.min(100, (p.energy || 0) + 4 * (1 + M.en));
      if (M.ls) healUnit(p, dmg * M.ls);
      if (M.burn && Math.random() < 0.35) { target._burnUntil = now + 4000; target._burnDmg = Math.max(target._burnDmg || 0, p.atk * 0.15 * M.burn); }
      if (M.poison && Math.random() < 0.25) target._psnUntil = now + 5000;
      if (crit) floatTxt('#enemy-side', R.e, target, '💥' + fmt(dmg), 'crit');
      else if (m !== 1) floatTxt('#enemy-side', R.e, target, (m > 1 ? '▲' : '▼') + fmt(dmg), m > 1 ? 'adv' : 'dis');
    } catch (err) { target.currentHp -= (p.atk * dMult); }
  }
  function inDmg(e, target, dmg, now) {
    try {
      if (!R.active) return dmg;
      dmg *= elMult(e._el, target._el, false);
      var dr = M.dr + (target._role === 'guardian' ? 0.1 : 0);
      dmg *= 1 - Math.max(-0.5, Math.min(0.6, dr));
      if ((target._guardUntil || 0) > now) dmg *= 0.5;
      target.energy = Math.min(100, (target.energy || 0) + 5);
      dmg = Math.max(1, Math.floor(dmg));
      if (M.thorn && e && e.currentHp > 0) e.currentHp -= Math.floor(dmg * M.thorn);
      return dmg;
    } catch (err) { return dmg; }
  }

  function cast(i) {
    if (!R.active || R.paused) return;
    var u = R.p[i]; if (!u || u.currentHp <= 0 || (u.energy || 0) < 100) return;
    var foes = alive(R.e), allies = alive(R.p); if (!foes.length) return;
    var now = Date.now(), up = 1 + M.ult, role = u._role, r = ROLE[role];
    u.energy = 0;
    if (role === 'striker') {
      foes.forEach(function (x) { var d = Math.floor(u.atk * 2.2 * up * ultMult(u, x)); x.currentHp -= d; floatTxt('#enemy-side', R.e, x, '⚡' + fmt(d), 'ult'); });
    } else if (role === 'assassin') {
      var t = foes.slice().sort(function (a, b) { return a.currentHp / a.maxHp - b.currentHp / b.maxHp; })[0];
      var d = Math.floor(u.atk * 5 * up * ultMult(u, t)); t.currentHp -= d; floatTxt('#enemy-side', R.e, t, '⚡' + fmt(d), 'ult');
      if (t.currentHp <= 0) u.energy = 50;
    } else if (role === 'guardian') {
      allies.forEach(function (a) { a.shield = (a.shield || 0) + Math.floor(u.maxHp * 0.25); a._guardUntil = now + 6000; floatTxt('#player-side', R.p, a, '🛡', 'guard'); });
    } else {
      allies.forEach(function (a) { healUnit(a, a.maxHp * 0.25 * (1 + M.ult * 0.5)); a._buffUntil = now + 8000; floatTxt('#player-side', R.p, a, '💚', 'heal'); });
    }
    u.energy = Math.min(100, (u.energy || 0) + M.echo); u._held = 0;
    if (M.twin && Math.random() < M.twin) { u.energy = 100; floatTxt('#player-side', R.p, u, '💫 Kép!', 'ult'); }
    var el = fighterEl('#player-side', i); if (el) { el.classList.remove('cv2-cast'); void el.offsetWidth; el.classList.add('cv2-cast'); }
    var es = $('enemy-side'); if (es && (role === 'striker' || role === 'assassin')) { es.classList.remove('cv2-shake'); void es.offsetWidth; es.classList.add('cv2-shake'); }
    banner('<b>' + EL[u._el].i + ' ' + esc(u.name) + '</b><span>' + r.i + ' ' + r.ult + '!</span>', 1100, 'ult');
    refreshBar();
    if (typeof updateBattleUI === 'function') updateBattleUI(R.p, R.e);
    checkClear(R.p, R.e);
  }

  function bossSlam(x, p, now) {
    var any = false;
    alive(p).forEach(function (u) { any = true; var d = inDmg(x, u, x.atk * 1.6, now); hurtPlayer(u, d); floatTxt('#player-side', p, u, '-' + fmt(d), 'slam'); });
    if (any) { banner('<b>💢 ' + esc(x.name) + '</b><span>ĐÒN TOÀN THÂN!</span>', 900, 'slam'); }
    var ps = $('player-side'); if (ps) { ps.classList.remove('cv2-shake'); void ps.offsetWidth; ps.classList.add('cv2-shake'); }
  }

  /* --------------------------- Mỗi nhịp 1 giây --------------------------- */
  function tick(p, e) {
    var now = Date.now();
    if (now - R.lastTick < 600) return; R.lastTick = now; R.t++;
    alive(p).forEach(function (u) {
      u.energy = Math.min(100, (u.energy || 0) + 6 * (1 + M.en));
      if (M.regen) healUnit(u, u.maxHp * M.regen);
      if (M.stone && (u.shield || 0) < u.maxHp * 0.2) u.shield = (u.shield || 0) + u.maxHp * 0.008 * M.stone;
      if (u._role === 'support') { var low = alive(p).sort(function (a, b) { return a.currentHp / a.maxHp - b.currentHp / b.maxHp; })[0]; if (low) healUnit(low, u.maxHp * 0.012); }
    });
    // Hồi sinh Lông Phượng Hoàng (1 lần/sóng/tầng sở hữu)
    if (M.phx && !R.phxUsed) {
      var dead = p.filter(function (u) { return u.currentHp <= 0 && !u._phx; })[0];
      if (dead && alive(p).length) { dead._phx = true; dead._deadProcessed = false; dead.currentHp = Math.floor(dead.maxHp * 0.4); R.phxCnt = (R.phxCnt || 0) + 1; if (R.phxCnt >= M.phx) R.phxUsed = true; floatTxt('#player-side', p, dead, '🕊️ Hồi sinh', 'heal'); }
    }
    e.forEach(function (x) {
      if (x.currentHp <= 0) return;
      if (x._psnUntil > now) { var pd = x.maxHp * (x.isBoss ? 0.006 : 0.012) * M.poison; x.currentHp -= pd; floatTxt('#enemy-side', e, x, '☠' + fmt(pd), 'burn'); }
      if (x._burnUntil > now) { x.currentHp -= x._burnDmg; floatTxt('#enemy-side', e, x, '🔥' + fmt(x._burnDmg), 'burn'); }
      if (x.isBoss && !window.vsPvpMode) {
        x._cv = (x._cv || 0) + 1;
        var fe = fighterEl('#enemy-side', e.indexOf(x));
        if (x._cv >= 10) { x._cv = 0; if (fe) fe.classList.remove('cv2-warn'); bossSlam(x, p, now); }
        else if (x._cv >= 7) { if (fe) fe.classList.add('cv2-warn'); banner('<b>⚠ ' + esc(x.name) + '</b><span>nạp chiêu… ' + (10 - x._cv) + 's — dùng Hộ Vệ!</span>', 1000, 'warn'); }
      }
    });
    if (R.auto && !R.paused) autoCast(p, e, now);
    checkClear(p, e);
    refreshBar();
  }
  function checkClear(p, e) {
    if (R.active && !R.paused && !alive(e).length && alive(p).length) nextWave(p, e);
  }
  /* Engine gọi đầu MỖI nhịp: trả true nếu phải bỏ qua nhịp (đang chọn Di Vật) */
  function pre(p, e) {
    try { if (R.active && R.p === p) checkClear(p, e); } catch (err) { console.warn('[cv2] pre', err); }
    return !!(R.active && R.paused);
  }

  function waveGold() {
    var dm = DIFF_RW[lsGet('nkb-diff', 'normal')] || 1;
    var w = R.mode === 'tower' ? R.floor : R.wave;
    return Math.floor((8 + R.waveN * 6) * dm * (1 + 0.06 * (w - 1)) * (1 + M.gold));
  }
  function addGold(n) { try { gold += n; if (typeof updateUI === 'function') updateUI(); if (typeof save === 'function') save(); } catch (e) {} }

  function nextWave(p, e) {
    var tower = R.mode === 'tower';
    if (R.mode === 'rank') return;                       // rank: 1 sóng, để engine xử lý thắng
    if (!tower && R.wave >= R.waves) return;              // chiến dịch: hết sóng cuối → engine xử lý thắng
    var g = waveGold(); addGold(g);
    if (tower) {
      if (typeof addExp === 'function') addExp(15 + R.floor * 4);
      if (R.floor % 5 === 0 && typeof lbOnWin === 'function') { try { lbOnWin(); } catch (x) {} }
      if (R.floor > R.best) { R.best = R.floor; lsSet('cv2-best', String(R.best)); }
      if (R.floor % 10 === 0) { var big = 100 * R.floor / 10; addGold(big); toast('🏆 Mốc tầng ' + R.floor + '! Thưởng thêm +' + big + 'G', 'good'); }
      R.floor++;
    } else { R.wave++; }
    var bossWave = tower ? (R.floor % 5 === 0) : (R.wave === R.waves);
    R.bossWave = bossWave;
    var wv = makeWave(bossWave);
    e.splice.apply(e, [0, e.length].concat(wv));
    alive(p).forEach(function (u) {
      healUnit(u, u.maxHp * (0.2 + M.mend));
      if (M.shieldW) u.shield = (u.shield || 0) + Math.floor(u.maxHp * M.shieldW);
      u.energy = Math.min(100, (u.energy || 0) + 15 + M.rush + M.start);
    });
    R.phxUsed = false; R.phxCnt = 0; p.forEach(function (u) { u._phx = false; });
    if (typeof renderBattle === 'function') renderBattle(p, e);
    var lbl = tower ? 'TẦNG ' + R.floor + (bossWave ? ' · BOSS' : '') : 'SÓNG ' + R.wave + '/' + R.waves + (bossWave ? ' · BOSS' : '');
    var cn = counterOf(R.theme);
    banner('<b>' + lbl + '</b><span>' + EL[R.theme].i + ' Hệ ' + EL[R.theme].n + (cn ? ' — khắc chế: ' + EL[cn].i + ' ' + EL[cn].n : '') + ' · +' + fmt(g) + '💰</span>', 2200, bossWave ? 'warn' : '');
    var offer = tower ? (R.floor % 2 === 0 || bossWave) : true;
    if (offer) openPick();
  }

  /* --------------------------- Chọn Di Vật --------------------------- */
  function rollRelics() {
    var pool = RELICS.slice(), out = [];
    for (var k = 0; k < M.choices && pool.length; k++) {
      var tot = pool.reduce(function (s, r) { return s + r.w; }, 0), x = Math.random() * tot, idx = 0;
      for (; idx < pool.length; idx++) { x -= pool[idx].w; if (x <= 0) break; }
      idx = Math.min(idx, pool.length - 1); out.push(pool[idx]); pool.splice(idx, 1);
    }
    return out;
  }
  function tgOn(kind) { return kind === 'auto' ? !!R.auto : lsGet('cv2-autopick', '0') === '1'; }
  function tgHTML(kind) {
    var on = tgOn(kind), lab = kind === 'auto' ? 'AUTO ⚡ Tuyệt kỹ' : 'AUTO 🎁 Chọn Di Vật';
    return '<button class="cv2-tg' + (on ? ' on' : '') + '" data-cv2t="' + kind + '">' + lab + ' · <b>' + (on ? 'BẬT' : 'TẮT') + '</b></button>';
  }
  function repaintToggles() {
    ['auto', 'autopick'].forEach(function (k) {
      var bs = D.querySelectorAll('[data-cv2t="' + k + '"]'), on = tgOn(k);
      for (var i = 0; i < bs.length; i++) { bs[i].classList.toggle('on', on); var b = bs[i].querySelector('b'); if (b) b.textContent = on ? 'BẬT' : 'TẮT'; }
    });
  }
  function toggle(kind) {
    if (kind === 'auto') { R.auto = !R.auto; lsSet('cv2-auto', R.auto ? '1' : '0'); }
    else { lsSet('cv2-autopick', tgOn('autopick') ? '0' : '1'); }
    repaintToggles();
    if (kind === 'autopick' && tgOn('autopick') && R.paused && R.offer) autoChoose();
    if (kind === 'autopick' && !tgOn('autopick')) { clearTimeout(autoChoose.t); var n = $('cv2-note'); if (n) n.textContent = ''; }
  }

  /* ----- Chọn Di Vật tự động "thông minh": chấm điểm theo đội hình, máu, Boss sắp tới, độ chồng ----- */
  function ctx() {
    var al = alive(R.p), roles = { striker: 0, assassin: 0, guardian: 0, support: 0 };
    al.forEach(function (u) { roles[u._role]++; });
    var avg = al.length ? al.reduce(function (s, u) { return s + u.currentHp / u.maxHp; }, 0) / al.length : 0;
    return { roles: roles, avg: avg, n: al.length, boss: !!R.bossWave, tower: R.mode === 'tower', deep: R.mode === 'tower' && R.floor >= 10, auto: !!R.auto };
  }
  function scoreRelic(r) {
    var c = ctx(), st = R.relics[r.id] || 0, s = { c: 50, r: 58, e: 70 }[r.t], why = '', best = 0, dm = c.roles.striker + c.roles.assassin;
    function add(v, w) { s += v; if (v > best) { best = v; why = w; } }
    s -= st * 10;
    switch (r.id) {
      case 'blade': add(6 + dm * 3, 'đội nhiều sát thương'); break;
      case 'heart': add(c.avg < 0.7 ? 16 : 6, 'đội đang yếu máu'); break;
      case 'eagle': add(M.critDmg > 0 ? 10 : 3, 'ăn khớp chí mạng'); if (0.08 + M.crit >= 0.8) s -= 99; break;
      case 'crit': add(M.crit >= 0.2 ? 16 : -8, 'đã có nhiều chí mạng'); break;
      case 'fang': add(c.avg < 0.7 ? 12 : 2, 'cần hút máu'); break;
      case 'charge': add(c.auto ? 10 : 5, 'nhả Tuyệt Kỹ nhanh hơn'); if (M.en >= 1.4) s -= 30; break;
      case 'hunter': add(c.boss ? 26 : (R.mode === 'camp' && R.wave === R.waves - 1 ? 14 : 0), 'đang/sắp gặp Boss'); break;
      case 'plate': add(c.deep ? 12 : 5, 'giảm sát thương nhận'); if (M.dr >= 0.4) s -= 99; break;
      case 'ember': case 'poison': add(c.boss ? 12 : 6, 'sát thương theo thời gian'); break;
      case 'rage': add(dm * 4 + (c.auto ? 6 : 0), 'Tuyệt Kỹ mạnh hơn'); break;
      case 'phoenix': add(c.tower ? 20 : 10, 'bảo hiểm sống sót'); if (M.phx >= 3) s -= 40; break;
      case 'over': add(c.roles.guardian ? 0 : 8, 'bùng nổ sát thương'); if (c.avg < 0.6) s -= 15; break;
      case 'coin': add(c.tower ? -4 : -8, 'thêm vàng'); break;
      case 'curse': add(-12, 'đổi sức mạnh lấy vàng'); break;
      case 'aegis': case 'stone': add(c.roles.guardian ? 9 : 6, 'thêm khiên'); break;
      case 'spring': case 'mend': add(c.avg < 0.75 ? 14 : 5, 'hồi phục'); break;
      case 'thorn': add(c.tower ? 6 : 3, 'phản đòn'); break;
      case 'start': case 'echo': case 'orbs': add(c.auto ? 9 : 4, 'nhịp Tuyệt Kỹ'); break;
      case 'twin': add(M.en > 0 || M.echo > 0 ? 14 : 6, 'chuỗi Tuyệt Kỹ'); break;
      case 'unity': add(c.n >= 3 ? c.n * 2 : 0, 'đội đông'); break;
      case 'berserk': add(c.avg < 0.6 ? 10 : 2, 'khi nguy cấp'); break;
      case 'exec': add(8, 'kết liễu'); break;
      case 'mark': add(10, 'tăng sát thương cả đội'); break;
      case 'reson': add(M.reson >= 2 ? -99 : 8, 'khắc hệ'); break;
      case 'dice': add(R.rerolls ? 2 : 6, 'thêm lượt đổi'); break;
      case 'chest': add(c.tower ? 10 : 2, 'nhiều lựa chọn hơn'); break;
      case 'sacri': add(c.tower && c.avg > 0.8 ? 8 : -6, 'đổi máu lấy sát thương'); if (c.roles.guardian >= 2) s -= 20; break;
      case 'star': add(18, 'chỉ số cân bằng'); break;
    }
    return { r: r, s: s, why: why || 'cân bằng nhất' };
  }
  function autoChoose() {
    clearTimeout(autoChoose.t);
    if (!R.active || !R.paused || !R.offer) return;
    var sc = R.offer.map(scoreRelic).sort(function (a, b) { return b.s - a.s; }), best = sc[0];
    if (best.s < 52 && R.rerolls > 0 && R.autoRR < 2) { R.rerolls--; R.autoRR++; R.offer = rollRelics(); openPick(true); return; }
    var card = D.querySelector('#cv2-pick .cv2-card[data-rel="' + best.r.id + '"]'); if (card) card.classList.add('auto');
    var note = $('cv2-note'); if (note) note.innerHTML = '🤖 Tự chọn: <b>' + best.r.i + ' ' + esc(best.r.n) + '</b> — ' + esc(best.why);
    autoChoose.t = setTimeout(function () { if (R.active && R.paused && tgOn('autopick')) pickRelic(best.r.id); }, 1100);
  }

  /* ----- Auto Tuyệt kỹ: chỉ tung khi đáng giá; ôm quá 8 giây thì tung để khỏi phí năng lượng ----- */
  function autoCast(p, e, now) {
    for (var i = 0; i < p.length; i++) {
      if (!R.active || R.paused) return;
      var u = p[i]; if (u.currentHp <= 0 || (u.energy || 0) < 100) { u._held = 0; continue; }
      var foes = alive(e), allies = alive(p); if (!foes.length) return;
      u._held = (u._held || 0) + 1;
      var avg = allies.reduce(function (s, a) { return s + a.currentHp / a.maxHp; }, 0) / Math.max(1, allies.length);
      var foeHp = foes.reduce(function (s, x) { return s + x.currentHp; }, 0), go = false;
      if (u._role === 'striker') go = (foes.length >= 2 && foeHp > u.atk * 2) || foes.some(function (x) { return x.isBoss && x.currentHp > u.atk * 2; });
      else if (u._role === 'assassin') { var t = foes.slice().sort(function (a, b) { return a.currentHp / a.maxHp - b.currentHp / b.maxHp; })[0]; go = t.currentHp > u.atk * 1.5 && (t.isBoss || t.currentHp / t.maxHp < 0.7); }
      else if (u._role === 'guardian') { var warn = foes.some(function (x) { return x.isBoss && (x._cv || 0) >= 6; }), gd = allies.some(function (a) { return (a._guardUntil || 0) > now; }); go = !gd && (warn || avg < 0.55); }
      else go = allies.some(function (a) { return a.currentHp / a.maxHp < 0.55; }) || avg < 0.72;
      if (go || u._held >= 8) cast(i);
    }
  }

  function openPick(keep) {
    if (!keep) { R.paused = true; R.pauseT = Date.now(); R.offer = rollRelics(); R.autoRR = 0; }
    var ov = $('cv2-pick'); if (!ov) { ov = D.createElement('div'); ov.id = 'cv2-pick'; ov.className = 'cv2-ov'; D.body.appendChild(ov); }
    ov.innerHTML = '<div class="cv2-panel"><small>CHỌN 1 DI VẬT</small><h3>Sức mạnh mới cho đội hình</h3><div class="cv2-cards">' +
      R.offer.map(function (r) {
        return '<button class="cv2-card t-' + r.t + '" data-rel="' + r.id + '"><em>' + TIER[r.t] + '</em><span class="ic">' + r.i + '</span><b>' + r.n + '</b><p>' + r.d +
          (R.relics[r.id] ? '</p><u>Đang có ×' + R.relics[r.id] + '</u>' : '</p>') + '</button>';
      }).join('') + '</div><div class="cv2-pickbar">' + tgHTML('autopick') +
      (R.rerolls > 0 ? '<button class="cv2-tg" data-cv2rr="1">🎲 Đổi lại (' + R.rerolls + ')</button>' : '') + '</div><div class="cv2-note" id="cv2-note"></div></div>';
    ov.classList.add('on');
    if (tgOn('autopick')) autoChoose();
  }
  function pickRelic(id) {
    var r = RELICS.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    R.relics[id] = (R.relics[id] || 0) + 1;
    if (id === 'blade') R.p.forEach(function (u) { u.atk = Math.floor(u.atk * 1.15); });
    if (id === 'over') R.p.forEach(function (u) { u.atk = Math.floor(u.atk * 1.25); });
    if (id === 'heart') R.p.forEach(function (u) { var add = Math.floor(u.maxHp * 0.15); u.maxHp += add; if (u.currentHp > 0) u.currentHp = Math.min(u.maxHp, u.currentHp + add + Math.floor(u.maxHp * 0.0)); });
    if (id === 'sacri') R.p.forEach(function (u) { u.atk = Math.floor(u.atk * 1.4); u.maxHp = Math.floor(u.maxHp * 0.8); u.currentHp = Math.min(u.currentHp, u.maxHp); });
    if (id === 'curse') R.p.forEach(function (u) { u.atk = Math.floor(u.atk * 0.92); });
    if (id === 'star') R.p.forEach(function (u) { u.atk = Math.floor(u.atk * 1.1); var add = Math.floor(u.maxHp * 0.1); u.maxHp += add; if (u.currentHp > 0) u.currentHp += add; });
    if (id === 'dice') R.rerolls = (R.rerolls || 0) + 2;
    clearTimeout(autoChoose.t); R.autoRR = 0;
    calcMods();
    var dt = Date.now() - (R.pauseT || Date.now());
    R.p.concat(R.e).forEach(function (u) {
      ['stunnedUntil', '_burnUntil', '_guardUntil', '_buffUntil'].forEach(function (k) { if (u[k] > 0) u[k] += dt; });
    });
    var ov = $('cv2-pick'); if (ov) ov.classList.remove('on');
    R.paused = false;
    refreshBar();
    toast(r.i + ' ' + r.n + ' — ' + r.d, 'good');
  }

  /* ------------------------------ Giao diện ------------------------------ */
  function ensureBar() {
    var field = $('player-side') && $('player-side').parentElement; if (!field) return null;
    var bar = $('cv2-bar');
    if (!bar) { bar = D.createElement('div'); bar.id = 'cv2-bar'; }
    if (bar.previousElementSibling !== field) field.parentNode.insertBefore(bar, field.nextSibling);
    return bar;
  }
  function buildBar() {
    var bar = ensureBar(); if (!bar) return;
    bar.innerHTML = '<div class="cv2-info" id="cv2-info"></div><div class="cv2-tgs">' + tgHTML('auto') + tgHTML('autopick') + '</div><div class="cv2-relics" id="cv2-relics"></div><div class="cv2-ults">' +
      R.p.map(function (u, i) {
        var r = ROLE[u._role];
        return '<button class="cv2-ult" data-i="' + i + '" title="' + esc(r.ult + ': ' + r.d) + '"><i class="fill"></i><span class="k">' + (i + 1) + '</span>' +
          '<span class="ic">' + EL[u._el].i + r.i + '</span><b>' + esc(String(u.name).replace(/\s*\(.*$/, '').slice(0, 14)) + '</b><em>' + r.ult + '</em></button>';
      }).join('') + '</div>';
    refreshBar();
  }
  function refreshBar() {
    if (!R.active) return;
    var info = $('cv2-info');
    if (info) {
      var lbl = R.mode === 'tower' ? '🗼 TẦNG ' + R.floor + ' <small>kỷ lục ' + Math.max(R.best, R.floor - 1) + '</small>' : R.mode === 'camp' ? '🚩 SÓNG ' + R.wave + '/' + R.waves : '🏆 RANK';
      info.innerHTML = '<span>' + lbl + '</span><span>Hệ địch: ' + (R.theme ? EL[R.theme].i + ' ' + EL[R.theme].n : '?') + (counterOf(R.theme) ? ' <small>(khắc: ' + EL[counterOf(R.theme)].i + ')</small>' : '') + '</span>';
    }
    var rl = $('cv2-relics');
    if (rl) rl.innerHTML = RELICS.filter(function (r) { return R.relics[r.id]; }).map(function (r) { return '<span class="t-' + r.t + '" title="' + esc(r.n + ': ' + r.d) + '">' + r.i + (R.relics[r.id] > 1 ? '<sup>' + R.relics[r.id] + '</sup>' : '') + '</span>'; }).join('');
    var btns = D.querySelectorAll('#cv2-bar .cv2-ult');
    for (var i = 0; i < btns.length; i++) {
      var u = R.p[i]; if (!u) continue;
      var en = Math.min(100, u.energy || 0), b = btns[i];
      b.querySelector('.fill').style.height = en + '%';
      b.classList.toggle('ready', en >= 100 && u.currentHp > 0);
      b.classList.toggle('dead', u.currentHp <= 0);
    }
    // thanh năng lượng nhỏ trên thẻ chiến binh
    var pf = D.querySelectorAll('#player-side .fighter');
    for (var j = 0; j < pf.length; j++) { var uu = R.p[j], eb = pf[j].querySelector('.cv2-en i'); if (uu && eb) eb.style.width = Math.min(100, uu.energy || 0) + '%'; }
  }
  function decorate(p, e) {
    if (!R.active) return;
    var pf = D.querySelectorAll('#player-side .fighter'), ef = D.querySelectorAll('#enemy-side .fighter');
    p.forEach(function (u, i) {
      var el = pf[i]; if (!el) return;
      if (!el.querySelector('.cv2-bdg')) el.insertAdjacentHTML('beforeend', '<span class="cv2-bdg" title="' + esc(EL[u._el].n + ' · ' + ROLE[u._role].n) + '">' + EL[u._el].i + ROLE[u._role].i + '</span>');
      var info = el.children[1]; if (info && !info.querySelector('.cv2-en')) info.insertAdjacentHTML('beforeend', '<div class="cv2-en"><i></i></div>');
    });
    e.forEach(function (x, i) {
      var el = ef[i]; if (!el || !x._el) return;
      if (!el.querySelector('.cv2-bdg')) el.insertAdjacentHTML('beforeend', '<span class="cv2-bdg foe">' + EL[x._el].i + (x.isBoss ? '👑' : '') + '</span>');
    });
    buildBar();
    if (!seenTip) { seenTip = true; setTimeout(function () { banner('<b>Chạm nút dưới sân đấu</b><span>khi thanh năng lượng đầy để tung TUYỆT KỸ · phím 1–5</span>', 2600); }, 700); }
  }

  /* ------------------------ Móc vào các hàm sẵn có ------------------------ */
  var _rb = window.renderBattle;
  window.renderBattle = function (p, e) {
    var r = _rb.apply(this, arguments);
    try { if (!window.vsPvpMode) { if (R.p !== p) begin(p, e); decorate(p, e); } else { R.active = false; } } catch (err) { console.warn('[cv2] render', err); }
    return r;
  };
  var _ub = window.updateBattleUI;
  window.updateBattleUI = function (p, e) {
    try { if (R.active && R.p === p) { if (R.mode !== 'none') tick(p, e); } } catch (err) { console.warn('[cv2] tick', err); }
    return _ub.apply(this, arguments);
  };
  if (typeof CombatLog !== 'undefined' && CombatLog && CombatLog.finish) {
    var _fin = CombatLog.finish;
    CombatLog.finish = function (w) { try { end(w); } catch (err) {} return _fin.apply(this, arguments); };
  }

  D.addEventListener('click', function (ev) {
    var t = ev.target;
    var ult = t.closest && t.closest('#cv2-bar .cv2-ult'); if (ult) { cast(parseInt(ult.getAttribute('data-i'), 10)); return; }
    var card = t.closest && t.closest('#cv2-pick .cv2-card'); if (card) { pickRelic(card.getAttribute('data-rel')); return; }
    var tg = t.closest && t.closest('[data-cv2t]'); if (tg) { toggle(tg.getAttribute('data-cv2t')); return; }
    var rr = t.closest && t.closest('[data-cv2rr]');
    if (rr) { if (R.active && R.paused && R.rerolls > 0) { R.rerolls--; clearTimeout(autoChoose.t); R.offer = rollRelics(); openPick(true); } return; }
    var mode = t.closest && t.closest('[data-cv2m]');
    if (mode) {
      lsSet('cv2-mode', mode.getAttribute('data-cv2m'));
      var all = mode.parentNode.querySelectorAll('[data-cv2m]'); for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === mode);
    }
  });
  D.addEventListener('keydown', function (ev) {
    if (!R.active || R.paused || ev.target && /input|textarea/i.test(ev.target.tagName)) return;
    if (ev.key === 'a' || ev.key === 'A') { toggle('auto'); return; }
    var n = parseInt(ev.key, 10); if (n >= 1 && n <= 9) cast(n - 1);
  });

  /* Chèn bộ chọn chế độ vào màn Triển khai (21-nikke-battle) cho PvE */
  function injectModes() {
    var br = $('nkb-brief'); if (!br || !br.classList.contains('on')) return;
    var panel = br.querySelector('.nkb-bpanel'); if (!panel || panel.querySelector('.cv2-modes')) return;
    if (!panel.querySelector('.nkx-tag.pve')) return;
    var secs = panel.querySelectorAll('.nkb-sec'); if (secs.length < 2) return;
    var cur = lsGet('cv2-mode', 'camp'), best = parseInt(lsGet('cv2-best', '0'), 10) || 0;
    var h = D.createElement('div'); h.className = 'nkb-sec cv2-modes';
    h.innerHTML = '<h4>Chế độ</h4><div class="nkb-diffs">' +
      '<button class="nkb-diff' + (cur !== 'tower' ? ' on' : '') + '" data-cv2m="camp"><b>Chiến Dịch</b><small>3 sóng · chọn Di Vật · Boss cuối</small></button>' +
      '<button class="nkb-diff' + (cur === 'tower' ? ' on' : '') + '" data-cv2m="tower"><b>Tháp Vô Tận</b><small>' + (best ? 'Kỷ lục: tầng ' + best : 'Leo tầng không giới hạn') + '</small></button></div>' +
      '<p class="nkb-note">Hệ khắc chế ×1,25 · Tuyệt kỹ bấm tay · Boss nạp chiêu mỗi 10s</p>';
    panel.querySelector('.nkx-body').insertBefore(h, secs[1]);
  }
  new MutationObserver(function () { try { injectModes(); } catch (e) {} }).observe(D.body, { childList: true, subtree: true });

  window.CombatV2 = {
    get paused() { return R.paused; }, pre: pre, hit: hit, inDmg: inDmg, cast: cast, autoCast: autoCast, scoreRelic: scoreRelic,
    info: { EL: EL, ROLE: ROLE, RELICS: RELICS, pickElement: pickElement, pickRole: pickRole, elMult: elMult },
    _state: function () { return R; }, _pick: pickRelic
  };
})();
