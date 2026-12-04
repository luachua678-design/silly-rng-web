/* =====================================================================
   SILLY RNG — Sảnh Hội Quán (giao diện NIKKE)
   Thay modal Hội Quán cũ. Logic nằm ở 15-vx-rework.js (window.vx),
   phòng Guild War nằm ở 08-server-ao.js (vsGuildRoom...). File này chỉ VẼ + điều hướng.
   Nạp SAU 21-nikke-battle.js và 15-vx-rework.js.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, ov = null, cur = 'info', isOpen = false, invOpen = false;
  var TABS = [
    ['info', '🏛️', 'Tổng quan'], ['quest', '📜', 'Nhiệm vụ'], ['skill', '🌟', 'Kỹ năng'],
    ['mem', '👥', 'Hội viên'], ['war', '⚔️', 'Chiến trường'], ['chat', '💬', 'Trò chuyện']
  ];
  var X = function () { return window.vx; };
  var api = function () { return X().api; };
  var esc = function (s) { return window.vsEscape ? window.vsEscape(String(s == null ? '' : s)) : String(s); };
  var G = function () { return X().G(); };
  var pct = function (a, b) { return b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0; };
  var bar = function (a, b, cls) { return '<div class="nkg-bar ' + (cls || '') + '"><i style="width:' + pct(a, b).toFixed(1) + '%"></i></div>'; };
  var fundMul = function () { return 1 + 0.1 * X().perkLv('fund'); };

  /* ---------- khung ---------- */
  function ensure() {
    if (ov) return;
    ov = D.createElement('div'); ov.id = 'nkg-ov'; ov.className = 'nkx-ov';
    ov.innerHTML = '<div class="nkx-panel nkg-panel" id="nkg-panel"></div>' +
      /* các hàm phòng cũ ở 08-server-ao.js (vsCreateGuildRoom/vsDisbandRoom/vsOpenInviteFriendList) ghi vào phần tử này — giữ 1 bản ẩn để không lỗi */
      '<div id="vs-guild-invite-list" style="display:none"></div>';
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    D.body.appendChild(ov);
    D.addEventListener('keydown', function (e) { if (isOpen && e.key === 'Escape') close(); });
  }
  function open(tab) {
    ensure(); isOpen = true; ov.classList.add('on'); D.documentElement.classList.add('nkg-open');
    try { api().gTick(); } catch (e) {}
    render(tab || (G() ? cur : 'info'));
  }
  function close() { if (!ov) return; isOpen = false; ov.classList.remove('on'); D.documentElement.classList.remove('nkg-open'); }

  /* ---------- đầu trang ---------- */
  function head() {
    var g = G(), x = X();
    if (!g) return '<div class="nkg-head"><div class="nkg-emb">🏛️</div><div class="nkg-hm"><small>GUILD HALL</small><h3>HỘI QUÁN</h3></div><button class="nkg-x" onclick="NKG.close()" aria-label="Đóng">✕</button></div>';
    var l = g.lv, max = l >= 10;
    return '<div class="nkg-head"><div class="nkg-emb">' + esc(g.emb) + '</div>' +
      '<div class="nkg-hm"><small>GUILD HALL · CẤP ' + l + '</small><h3>' + esc(g.name) + '</h3>' +
      '<div class="nkg-xp">' + bar(max ? 1 : g.xp, max ? 1 : x.need(l)) + '<span>' + (max ? 'CẤP TỐI ĐA' : 'EXP ' + Math.floor(g.xp) + '/' + x.need(l)) + '</span></div></div>' +
      '<div class="nkg-hr"><span class="nkg-pill sp" title="Điểm kỹ năng">🌟 ' + (g.sp || 0) + '</span>' +
      '<span class="nkg-pill" title="Hội viên">👥 ' + g.mem.length + '/' + x.cap(l) + '</span>' +
      '<span class="nkg-pill gold" title="Vàng">💰 ' + (typeof gold !== 'undefined' ? gold : 0) + '</span></div>' +
      '<button class="nkg-x" onclick="NKG.close()" aria-label="Đóng">✕</button></div>';
  }
  function dots() {
    var g = G(), d = {}; if (!g) return d;
    var x = X(), q = x.dq();
    d.quest = x.DQ.some(function (t, i) { return !q.got[i] && q[t.k] >= t.goal; }) || (g.prog >= g.goal && !g.claimed);
    d.skill = (g.sp || 0) > 0 && x.PERKS.some(function (p) { var lv = x.perkLv(p.k); return lv < p.max && g.sp >= lv + 1; });
    d.info = g.stip !== api().day();
    return d;
  }
  function rail() {
    var g = G(), dt = dots();
    var list = g ? TABS : [TABS[0]];
    return '<nav class="nkg-rail">' + list.map(function (t) {
      return '<button class="nkg-tab' + (t[0] === cur ? ' on' : '') + '" onclick="NKG.go(\'' + t[0] + '\')"><b>' + t[1] + '</b><span>' + t[2] + '</span>' + (dt[t[0]] ? '<i class="nkg-dot"></i>' : '') + '</button>';
    }).join('') + '</nav>';
  }

  /* ---------- các tab ---------- */
  function create() {
    var a = api(), name = '';
    var emb = a.EMB.map(function (e) { return '<span class="nkg-embp' + (e === a.emb() ? ' on' : '') + '" onclick="vx.emb(\'' + e + '\')">' + e + '</span>'; }).join('');
    return '<div class="nkg-cols"><div class="nkg-card"><h4>THÀNH LẬP HỘI QUÁN</h4>' +
      '<label class="nkg-lbl">Tên Hội Quán</label><input id="vx-gname" class="nkg-in" maxlength="16" placeholder="VD: Hắc Long Hội">' +
      '<label class="nkg-lbl">Huy hiệu</label><div class="nkg-embs">' + emb + '</div>' +
      '<button class="nkg-btn cyan wide" onclick="vx.create()">🏛️ THÀNH LẬP</button></div>' +
      '<div class="nkg-card"><h4>QUYỀN LỢI</h4><ul class="nkg-list">' +
      '<li>📜 <b>Nhiệm vụ ngày/tuần</b> — nhận vàng + EXP hội</li>' +
      '<li>🌟 <b>Kỹ năng hội</b> — +% vàng PvE, +% thưởng Guild War, +% lương</li>' +
      '<li>⚔️ <b>Guild War BO5</b> — đấu đội 5 người, cấm/chọn tướng luân phiên</li>' +
      '<li>🔥 <b>Chuỗi thắng</b> — mỗi trận thắng liên tiếp +2% thưởng (tối đa +10%)</li>' +
      '<li>💬 Trò chuyện & kết bạn với hội viên</li></ul></div></div>';
  }
  function info() {
    var g = G(), x = X(), l = g.lv, ok = g.prog >= g.goal, st = g.stip === api().day();
    var warPct = Math.round((0.03 * l + 0.02 * x.perkLv('war')) * 100);
    var stip = Math.floor(150 * l * fundMul()), wk = Math.floor(1000 * l * fundMul());
    var amt = [100, 500, 2000].map(function (a) {
      return '<button class="nkg-btn' + (typeof gold !== 'undefined' && gold >= a ? '' : ' off') + '" onclick="vx.donate(' + a + ')">' + a + ' 💰</button>';
    }).join('');
    return '<div class="nkg-stats">' +
      '<div class="nkg-stat"><small>CẤP HỘI</small><b>' + l + '</b></div>' +
      '<div class="nkg-stat"><small>THƯỞNG GUILD WAR</small><b class="g">+' + warPct + '%</b></div>' +
      '<div class="nkg-stat"><small>LƯƠNG NGÀY</small><b class="a">' + stip + '</b></div>' +
      '<div class="nkg-stat"><small>ĐIỂM KỸ NĂNG</small><b class="c">' + (g.sp || 0) + '</b></div></div>' +
      '<div class="nkg-cols">' +
      '<div class="nkg-card"><h4>📜 NHIỆM VỤ TUẦN · CẢ HỘI CÙNG CÀY</h4>' + bar(g.prog, g.goal, ok ? 'g' : 'a') +
      '<div class="nkg-sub">' + Math.floor(g.prog) + ' / ' + g.goal + ' · thưởng ' + wk + ' 💰 + 100 EXP + 1 🌟</div>' +
      '<div class="nkg-row"><button class="nkg-btn green' + (ok && !g.claimed ? '' : ' off') + '" onclick="vx.weekly()">' + (g.claimed ? '✅ ĐÃ NHẬN' : '🎁 NHẬN THƯỞNG TUẦN') + '</button>' +
      '<button class="nkg-btn' + (st ? ' off' : ' amber') + '" onclick="vx.stipend()">' + (st ? '✅ ĐÃ NHẬN LƯƠNG' : '💵 LƯƠNG NGÀY +' + stip) + '</button></div></div>' +
      '<div class="nkg-card"><h4>💎 QUYÊN GÓP</h4><div class="nkg-sub">Quyên góp → EXP hội, tiến độ tuần, điểm cống hiến của bạn.</div>' +
      '<div class="nkg-row">' + amt + '</div>' +
      '<div class="nkg-row"><button class="nkg-btn violet" onclick="vx.recruit()">➕ TUYỂN HỘI VIÊN</button><button class="nkg-btn red sm" onclick="vx.leave()">🚪 GIẢI TÁN</button></div></div></div>';
  }
  function quest() {
    var g = G(), x = X(), q = x.dq(), s = api().S(), st = Math.min(s.st || 0, 5);
    var rows = x.DQ.map(function (t, i) {
      var v = Math.min(q[t.k], t.goal), done = v >= t.goal, got = q.got[i];
      var gd = Math.floor(t.gold * g.lv * fundMul());
      return '<div class="nkg-q' + (got ? ' got' : done ? ' ready' : '') + '"><div class="nkg-qm"><b>' + t.t + '</b>' + bar(v, t.goal, done ? 'g' : '') +
        '<small>' + v + '/' + t.goal + ' · +' + gd + ' 💰 · +' + t.xp + ' EXP hội</small></div>' +
        '<button class="nkg-btn' + (got ? ' off' : done ? ' green' : ' off') + '" onclick="vx.dqClaim(' + i + ')">' + (got ? '✅' : done ? 'NHẬN' : '…') + '</button></div>';
    }).join('');
    return '<div class="nkg-card"><h4>📜 NHIỆM VỤ NGÀY <small>làm mới 00:00 (giờ VN)</small></h4>' + rows + '</div>' +
      '<div class="nkg-cols"><div class="nkg-card"><h4>🔥 CHUỖI THẮNG GUILD WAR</h4><div class="nkg-big">' + (s.st || 0) + '<small> trận liên tiếp</small></div>' +
      bar(st, 5, 'a') + '<div class="nkg-sub">Thưởng cộng thêm: <b>+' + st * 2 + '%</b> (tối đa +10%) · Kỷ lục: ' + (s.best || 0) + '</div></div>' +
      '<div class="nkg-card"><h4>🌟 CÁCH NHẬN ĐIỂM KỸ NĂNG</h4><ul class="nkg-list"><li>Hội lên cấp: <b>+1</b></li><li>Hoàn thành nhiệm vụ tuần: <b>+1</b></li><li>Thắng Guild War: <b>+1</b></li></ul></div></div>';
  }
  function skill() {
    var g = G(), x = X();
    var cards = x.PERKS.map(function (p) {
      var lv = x.perkLv(p.k), max = lv >= p.max, cost = lv + 1, can = !max && (g.sp || 0) >= cost;
      var pips = ''; for (var i = 0; i < p.max; i++) pips += '<i class="' + (i < lv ? 'on' : '') + '"></i>';
      return '<div class="nkg-perk' + (max ? ' max' : '') + '"><div class="nkg-pi">' + p.ic + '</div><div class="nkg-pm"><b>' + p.n + '</b><small>' + p.d + '</small>' +
        '<div class="nkg-pips">' + pips + '</div><small>Hiện tại: <b>+' + Math.round(p.per * lv * 100) + '%</b>' + (max ? ' · TỐI ĐA' : ' → +' + Math.round(p.per * (lv + 1) * 100) + '%') + '</small></div>' +
        '<button class="nkg-btn' + (max ? ' off' : can ? ' cyan' : ' off') + '" onclick="vx.perkBuy(\'' + p.k + '\')">' + (max ? 'MAX' : cost + ' 🌟') + '</button></div>';
    }).join('');
    return '<div class="nkg-card"><h4>🌟 KỸ NĂNG HỘI <small>điểm còn lại: <b>' + (g.sp || 0) + '</b></small></h4><div class="nkg-perks">' + cards + '</div>' +
      '<div class="nkg-sub">Chi phí = cấp kế tiếp (1→5 🌟). Kỹ năng áp dụng cho mọi hội viên trong hội của bạn.</div></div>';
  }
  function mem() {
    var g = G(), a = api(), fr = window.vsFriends || [];
    var rows = g.mem.map(a.bot).filter(Boolean).map(function (b) { return { b: b, c: g.con[b.id] || 0 }; })
      .concat([{ me: 1, c: Math.floor(g.me) }]).sort(function (p, q) { return q.c - p.c; });
    return '<div class="nkg-card"><h4>👥 HỘI VIÊN <small>xếp theo điểm cống hiến (CH)</small></h4>' + rows.map(function (r, i) {
      var rk = ['🥇', '🥈', '🥉'][i] || (i + 1) + '.';
      if (r.me) return '<div class="nkg-m me"><span class="rk">' + rk + '</span><span class="nm">👤 ' + esc(window.vsPlayerName || 'Bạn') + ' <em>(Bạn)</em></span><span class="ch">' + r.c + ' CH</span></div>';
      var b = r.b, on = a.on(b);
      return '<div class="nkg-m"><span class="rk">' + rk + '</span><span class="nm"><i class="nkg-on' + (on ? ' y' : '') + '"></i>' + esc(b.name) + ' ' + a.pers(b).e + ' ' + a.botChip(b) +
        (fr.indexOf(b.id) >= 0 ? ' <span class="nkg-chip">❤️ Lv' + a.flv(a.fd(b.id).pts) + '</span>' : '') + '</span>' +
        '<span class="pw">⚔️ ' + a.bpow(b) + '</span><span class="ch">' + r.c + ' CH</span><button class="nkg-btn red xs" onclick="vx.kick(\'' + b.id + '\')">✕</button></div>';
    }).join('') + '</div>';
  }
  function war() {
    var g = G(), a = api(), x = X(), room = (typeof vsGuildRoom !== 'undefined') ? vsGuildRoom : null, fr = window.vsFriends || [], s = a.S();
    var intro = '<div class="nkg-card"><h4>⚔️ GUILD WAR · BO5</h4><div class="nkg-sub">Tạo phòng 5 người, đấu đội 5 người có lực chiến tương đương. Cấm/chọn tướng luân phiên; tướng đã chọn bị khóa trong cả loạt. Thắng 3 trước là thắng. <b>Chuỗi thắng hiện tại: ' + (s.st || 0) + '</b></div></div>';
    if (!room) return intro + '<button class="nkg-btn cyan wide big" onclick="vsCreateGuildRoom()">➕ TẠO PHÒNG</button>';
    var slots = room.slots.map(function (sl, i) {
      if (!sl) return '<div class="nkg-slot empty"><b>+</b><small>Trống</small></div>';
      if (sl.isPlayer) return '<div class="nkg-slot me"><b>👤</b><span>' + esc(window.vsPlayerName || 'Bạn') + '</span><small>⚔️ ' + a.myPow() + '</small><em>CHỈ HUY</em></div>';
      var b = a.bot(sl.botId); if (!b) return '<div class="nkg-slot empty"><b>?</b></div>';
      var tags = (fr.indexOf(b.id) >= 0 ? '<i class="nkg-chip">❤️ Lv' + a.flv(a.fd(b.id).pts) + '</i>' : '') + (g.mem.indexOf(b.id) >= 0 ? '<i class="nkg-chip g">🏛️ Hội</i>' : '');
      return '<div class="nkg-slot"><b>🤖</b><span>' + esc(b.name) + '</span><small>⚔️ ' + a.bpow(b) + '</small><div>' + tags + '</div><button class="nkg-rm" onclick="vsKickGuildSlot(' + i + ')">✕</button></div>';
    }).join('');
    var filled = room.slots.filter(Boolean), full = filled.length === room.slots.length, w = x.warBonus(filled);
    var P = function (n) { return Math.round(n * 100); };
    var bonus = '<div class="nkg-bonus"><span>THƯỞNG THẮNG DỰ KIẾN</span><b>+' + P(w.t) + '%</b>' +
      '<i>Hội +' + P(w.g) + '%</i><i>Bạn bè +' + P(w.f) + '%</i><i>Hội viên +' + P(w.gm) + '%</i><i>Chuỗi thắng +' + P(w.st) + '%</i></div>';
    var inv = '';
    if (invOpen) {
      var used = filled.map(function (z) { return z.botId; }).filter(Boolean);
      var cand = fr.concat(g.mem.filter(function (id) { return fr.indexOf(id) < 0; })).map(a.bot)
        .filter(function (b) { return b && a.on(b) && used.indexOf(b.id) < 0; });
      inv = '<div class="nkg-card"><h4>MỜI VÀO ĐỘI <small>bạn bè & hội viên đang online</small></h4>' + (cand.length ? cand.map(function (b) {
        return '<div class="nkg-m"><span class="nm"><i class="nkg-on y"></i>' + esc(b.name) + ' ' + a.pers(b).e + '</span><span class="pw">⚔️ ' + a.bpow(b) + '</span><button class="nkg-btn cyan xs" onclick="vsInviteToGuildRoom(\'' + b.id + '\')">MỜI</button></div>';
      }).join('') : '<div class="nkg-sub">Không có ai đang online để mời. Hãy dùng "Ghép ngẫu nhiên".</div>') + '</div>';
    }
    return intro + '<div class="nkg-slots">' + slots + '</div>' + bonus +
      '<div class="nkg-row"><button class="nkg-btn" onclick="NKG.toggleInvite()">📨 MỜI BẠN</button><button class="nkg-btn" onclick="vsFillRandomRoom()">🎲 GHÉP NGẪU NHIÊN</button><button class="nkg-btn red" onclick="vsDisbandRoom()">GIẢI TÁN PHÒNG</button></div>' +
      inv + (full ? '<button class="nkg-btn go wide big" onclick="NKG.start()">⚔️ BẮT ĐẦU GUILD WAR</button>' : '<div class="nkg-sub c">Cần đủ 5 người để bắt đầu.</div>');
  }
  function chat() {
    var g = G(), E = esc;
    return '<div class="nkg-card nkg-chatc"><h4>💬 KÊNH HỘI</h4><div id="vx-chat">' + (g.chat.map(function (m) {
      return '<p class="' + (m.c || '') + '"><b>' + E(m.n) + ':</b> ' + E(m.t) + '</p>';
    }).join('') || '<p class="sys">Chưa có tin nhắn</p>') + '</div>' +
      '<div class="nkg-row"><input id="vx-msg" class="nkg-in" maxlength="80" placeholder="Nhắn cho cả hội..." onkeydown="if(event.key===\'Enter\')vx.send()"><button class="nkg-btn cyan sm" onclick="vx.send()">GỬI</button></div></div>';
  }

  /* ---------- dựng giao diện ---------- */
  function render(tab) {
    if (!isOpen) return; if (tab) cur = tab;
    var g = G(); if (!g) cur = 'info';
    var panel = D.getElementById('nkg-panel'); if (!panel) return;
    var keep = D.getElementById('vx-gname'), name = keep ? keep.value : '', msg = D.getElementById('vx-msg'), mv = msg ? msg.value : '';
    var old = panel.querySelector('.nkg-body'), sc = old ? old.scrollTop : 0;
    var body = !g ? create() : ({ info: info, quest: quest, skill: skill, mem: mem, war: war, chat: chat }[cur] || info)();
    panel.innerHTML = head() + '<div class="nkg-main">' + rail() + '<section class="nkg-body" data-tab="' + cur + '">' + body + '</section></div>';
    var nb = panel.querySelector('.nkg-body'); if (nb) nb.scrollTop = sc;
    var ni = D.getElementById('vx-gname'); if (ni && name) ni.value = name;
    var mi = D.getElementById('vx-msg'); if (mi && mv) mi.value = mv;
    if (cur === 'chat') { var c = D.getElementById('vx-chat'); if (c) c.scrollTop = c.scrollHeight; if (nb) nb.scrollTop = 0; }
  }
  window.NKG = {
    open: open, close: close, isOpen: function () { return isOpen; }, render: render,
    renderWar: function () { if (isOpen && cur === 'war') render('war'); },
    go: function (t) { X().gtab(t); },
    toggleInvite: function () { invOpen = !invOpen; render('war'); },
    start: function () { try { vsStartGuildMatch(); } catch (e) { console.error(e); } if (typeof vsGuildMatch !== 'undefined' && vsGuildMatch) close(); }
  };
})();
