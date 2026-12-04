
/* ===== VX: REWORK HỒ SƠ / BẠN BÈ / HỘI QUÁN (ghi đè các hàm vs* cũ, giữ nguyên engine trận đấu) ===== */
(function () {
'use strict';
const $ = i => document.getElementById(i), E = vsEscape, V = window.vx = {};
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
const week = () => Math.floor((Math.floor(Date.parse(day() + 'T00:00:00Z') / 864e5) + 3) / 7);
let P = ld('vxProfile', { bio: '', title: '', fav: '', ach: {} }), S = ld('vxStats', { w: 0, l: 0, sw: 0, sl: 0, st: 0, best: 0, gifts: 0, duels: 0 }),
    FD = ld('vxFD', {}), REQ = ld('vxReq', []), G = ld('vxGuild', null);
const saveAll = () => { sv('vxProfile', P); sv('vxStats', S); sv('vxFD', FD); sv('vxReq', REQ); sv('vxGuild', G); };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h };
const bot = id => vsBots.find(b => b.id === id), on = b => b.offlineSince == null;
const pool = () => vsDraftPool(), own = () => pool().filter(c => unlockedIds.includes(c.id)).length;
const bpow = b => vsCalcTeamPower(b.teamIds);
const myPow = () => playerTeam.reduce((s, c) => s + Math.round(vsCharPower(c) * (1 + (typeof lbBonus === 'function' ? lbBonus(c.id) : 0))), 0);
const bar = (a, b, c) => `<div class="vx-bar"><i style="width:${Math.min(100, a / b * 100)}%;background:${c || '#00b4d8'}"></i></div>`;
const BIOS = ['Cày cuốc mỗi ngày 🌙', 'Tìm đồng đội Guild War!', 'Nghiện gacha, hết thuốc chữa', 'Main DPS, cần healer', 'Chơi vui là chính 😄', 'Săn tướng Huyền Thoại', 'Rank Bá Vương là ước mơ', 'Ai kết bạn mình tặng quà'];
const ACT = ['đang quay gacha 🎰', 'đang cày rank ⚔️', 'đang ngắm bộ sưu tập ✨', 'đang tìm đồng đội 🔎', 'đang săn quái 👾'];
const bTitle = b => b.level >= 20 ? 'Huyền Thoại' : b.level >= 12 ? 'Cao Thủ' : b.level >= 6 ? 'Lão Làng' : 'Tân Binh';
const FL = [0, 30, 90, 200, 400], flv = p => FL.reduce((l, t, i) => p >= t ? i + 1 : l, 1);
const fd = id => FD[id] || (FD[id] = { pts: 0, sent: '', claim: '', dd: '', dn: 0 });
function toast(m, ms) { const c = $('vs-toast-container'); if (!c) return; const e = document.createElement('div'); e.className = 'vs-toast'; e.innerHTML = `<div class="vs-toast-text" style="margin:0">${m}</div>`; c.appendChild(e); setTimeout(() => e.remove(), ms || 4500); }
const money = n => { gold += n; save(); updateUI(); };
const stat = b => `${on(b) ? '🟢 ' + ACT[(hash(b.id) + Math.floor(Date.now() / 6e5)) % ACT.length] : '⚪ ' + vsFormatOfflineDuration(b.offlineSince)}`;
const stCls = b => on(b) ? 'online' : 'offline';

/* ================= HỒ SƠ ================= */
const ACH = [
  ['col25', 'Sưu Tầm Gia', 'Sở hữu 25% tướng', () => [own(), Math.ceil(pool().length * .25)], 500],
  ['col50', 'Nhà Sưu Tập', 'Sở hữu 50% tướng', () => [own(), Math.ceil(pool().length * .5)], 1500],
  ['col80', 'Bảo Tàng Sống', 'Sở hữu 80% tướng', () => [own(), Math.ceil(pool().length * .8)], 4000],
  ['lv10', 'Lão Luyện', 'Đạt cấp 10', () => [level, 10], 600],
  ['lv20', 'Bậc Thầy', 'Đạt cấp 20', () => [level, 20], 2000],
  ['rank', 'Quán Quân', 'Đạt rank Quán Quân', () => [rankStars, 27], 2500],
  ['fr5', 'Quảng Giao', 'Có 5 bạn bè', () => [vsFriends.length, 5], 400],
  ['fr15', 'Nhân Duyên', 'Có 15 bạn bè', () => [vsFriends.length, 15], 1500],
  ['bff', 'Tri Kỷ', 'Có 1 bạn Thân thiết cấp 5', () => [Object.values(FD).some(f => f.pts >= 400) ? 1 : 0, 1], 1500],
  ['gift', 'Hào Phóng', 'Tặng quà bạn bè 20 lần', () => [S.gifts, 20], 800],
  ['gw1', 'Tân Binh Chiến Trường', 'Thắng 1 Guild War', () => [S.sw, 1], 500],
  ['gw5', 'Chiến Tướng', 'Thắng 5 Guild War', () => [S.sw, 5], 2000],
  ['gw15', 'Chiến Thần', 'Thắng 15 Guild War', () => [S.sw, 15], 6000],
  ['gld5', 'Hội Trưởng Uy Tín', 'Hội Quán đạt cấp 5', () => [G ? G.lv : 0, 5], 3000]
];
const favChar = () => pool().find(c => c.id === P.fav && unlockedIds.includes(c.id)) || playerTeam[0] || null;
const ownedAch = () => ACH.filter(a => P.ach[a[0]]);
function profRender() {
  const c = favChar(), rk = getRankInfo(rankStars), done = ownedAch();
  const total = pool().length || 1, o = own(), pt = ttChip(P.title, 1);
  const favOpts = pool().filter(x => unlockedIds.includes(x.id)).map(x => `<option value="${x.id}" ${x.id === P.fav ? 'selected' : ''}>${E(x.name)}</option>`).join('');
  $('vx-prof-body').innerHTML = `
  <div class="vx-card" style="display:flex;gap:12px;align-items:center">
    <div style="width:64px;height:64px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#131a2e;border-radius:12px;border:1px solid #00b4d8"><div style="transform:scale(.8)">${c ? c.content || '' : '👤'}</div></div>
    <div style="min-width:0"><div style="font-size:16px;font-weight:bold;color:#fff">${E(vsPlayerName)} ${pt}</div>
    <div style="color:#ffca28;font-size:11px">${E(rk.name)} · Lv ${level}</div><div style="color:#9aa3c7;font-size:11px;margin-top:3px">${E(P.bio || 'Chưa có lời giới thiệu')}</div></div>
  </div>
  <div class="vx-grid">
    <div>⚔️ Lực chiến<b>${myPow()}</b></div><div>📖 Bộ sưu tập<b>${o}/${total}</b></div><div>👥 Bạn bè<b>${vsFriends.length}</b></div>
    <div>🏆 Guild War thắng<b>${S.sw}</b></div><div>💔 Thua<b>${S.sl}</b></div><div>🔥 Chuỗi thắng tốt nhất<b>${S.best}</b></div>
    <div>🏛️ Hội quán<b style="font-size:11px">${G ? E(G.name) : '—'}</b></div><div>🎁 Quà đã tặng<b>${S.gifts}</b></div><div>🤝 Giao hữu<b>${S.duels}</b></div>
  </div>
  <div class="vx-card">Bộ sưu tập ${(o / total * 100).toFixed(1)}%${bar(o, total, '#a29bfe')}
    <label>Tên hiển thị</label><input id="vx-name" class="vx-in" maxlength="18" value="${E(vsPlayerName === 'Người chơi' ? '' : vsPlayerName)}" placeholder="Nhập tên...">
    <label>Giới thiệu</label><input id="vx-bio" class="vx-in" maxlength="40" value="${E(P.bio)}" placeholder="Một câu về bạn...">
    <label>Tướng đại diện</label><select id="vx-fav" class="vx-in"><option value="">(Tự động: tướng đầu đội hình)</option>${favOpts}</select>
    <label>Danh hiệu</label><select id="vx-title" class="vx-in" onchange="vx.prevT(this.value)"><option value="">(Không)</option>${done.map(a => `<option ${a[1] === P.title ? 'selected' : ''}>${E(a[1])}</option>`).join('')}</select><div style="margin:-2px 0 10px;font-size:11px;color:#9aa3c7">Xem trước: <span id="vx-tprev">${ttChip(P.title, 1) || '—'}</span></div>
    <button class="action-btn" style="background:#00b4d8;width:100%" onclick="vx.saveProf()">💾 LƯU HỒ SƠ</button></div>
  <div style="font-size:12px;color:#ffca28;font-weight:bold;margin:6px 0">🏅 THÀNH TỰU (${done.length}/${ACH.length}) — nhận thưởng để mở danh hiệu</div>
  ${ACH.map(a => { const [cur, max] = a[3](), ok = cur >= max, cl = P.ach[a[0]];
    return `<div class="vx-card" style="display:flex;gap:8px;align-items:center"><div style="flex:1"><span style="${ok || cl ? '' : 'filter:grayscale(1) opacity(.55)'}">${ttChip(a[1])}</span><span style="color:#9aa3c7"> — ${a[2]}</span>${bar(Math.min(cur, max), max, cl ? '#2ecc71' : '#ffca28')}<span style="font-size:10px">${Math.min(cur, max)}/${max}</span></div>
    ${cl ? '<span style="color:#2ecc71">✅</span>' : `<button class="vs-mini-btn ${ok ? '' : 'vx-btn-off'}" ${ok ? `onclick="vx.claimAch('${a[0]}')"` : ''}>+${a[4]}💰</button>`}</div>`; }).join('')}`;
}
V.saveProf = () => {
  const n = ($('vx-name').value || '').trim().slice(0, 18); vsPlayerName = n || 'Người chơi'; localStorage.setItem('vsPlayerName', vsPlayerName);
  P.bio = ($('vx-bio').value || '').trim().slice(0, 40); P.fav = $('vx-fav').value; P.title = $('vx-title').value; saveAll(); profRender(); toast('💾 Đã lưu hồ sơ');
};
V.claimAch = id => { const a = ACH.find(x => x[0] === id); if (!a || P.ach[id] || a[3]()[0] < a[3]()[1]) return; P.ach[id] = 1; money(a[4]); saveAll(); toast(`🏅 Thành tựu "${a[1]}" +${a[4]} vàng`); profRender(); };
window.vsOpenProfileModal = () => { $('modal-profile-name').style.display = 'flex'; profRender(); };

/* ================= BẠN BÈ ================= */
let frT = 'list';
function updBadge() { const b = $('vs-friend-badge'), n = REQ.length + unread(); if (b) { b.style.display = n ? 'flex' : 'none'; b.textContent = n || '!'; } }
function frTab(t) {
  frT = t; const un = unread();
  $('vx-fr-tabs').innerHTML = [['list', '📋 Bạn' + (un ? ` 💬${un}` : '')], ['req', '📨 Mời' + (REQ.length ? ` (${REQ.length})` : '')], ['find', '🔍 Tìm'], ['feed', '📰 Tin'], ['lb', '🏆 BXH']]
    .map(x => `<button class="vs-tab-btn ${x[0] === t || (t === 'dm' && x[0] === 'list') ? 'active' : ''}" style="font-size:11px;padding:7px 2px" onclick="vx.tab('${x[0]}')">${x[1]}</button>`).join('');
  $('vx-fr-cap').textContent = vsFriends.length + '/30';
  $('vx-fr-body').innerHTML = t === 'list' ? frList() : t === 'req' ? frReq() : t === 'feed' ? frFeed() : t === 'lb' ? frLb() : t === 'dm' ? frDm() : `<input class="vx-in" placeholder="Tìm theo tên..." oninput="vx.search(this.value)"><div id="vx-find-res">${findRows('')}</div>`;
  updBadge();
}
V.tab = frTab;
const brief = b => `<div style="display:flex;gap:8px;align-items:center">${avatar(b)}<div style="min-width:0"><div class="vs-fr-name">${E(b.name)}${botChip(b)}</div><div class="vs-fr-status ${stCls(b)}">${stat(b)}</div><div style="font-size:10px;color:#9aa3c7">🏅 ${E(getRankInfo(b.rankStars).name)} · ⚔️ ${bpow(b)} · <span class="vx-chip">${pers(b).k}</span></div></div></div>`;
function frList() {
  const fs = vsFriends.map(bot).filter(Boolean).sort((a, b) => (on(b) - on(a)) || (fd(b.id).pts - fd(a.id).pts));
  if (!fs.length) return '<p style="font-size:12px;color:#888;text-align:center">Chưa có bạn bè. Sang tab "Tìm bạn" hoặc "Lời mời"!</p>';
  const claimable = fs.filter(b => fd(b.id).claim !== day()).length;
  return `<div class="vx-row" style="margin:0 0 8px"><button class="vs-mini-btn ${claimable ? '' : 'vx-btn-off'}" onclick="vx.claimAll()">🎁 Nhận quà tất cả (${claimable})</button><button class="vs-mini-btn" style="background:#9c27b0" onclick="vx.giftAll()">💝 Tặng quà tất cả</button></div>` +
    fs.map(b => { const f = fd(b.id), l = flv(f.pts), open = vsActiveFriendMenuId === b.id, nx = FL[l] || f.pts;
      return `<div class="vs-friend-row" onclick="vx.menu('${b.id}')"><div style="min-width:0">${brief(b)}</div><div style="text-align:right;font-size:11px;color:#ff6b9d">❤️ Lv${l}${f.un ? '<div style="color:#ffca28">💬 ' + f.un + '</div>' : ''}<div style="color:#888">${open ? '▲' : '▼'}</div></div></div>` +
        (open ? `<div class="vs-friend-menu" onclick="event.stopPropagation()">
        <div style="font-size:11px;color:#ccc">💞 Thân thiết: ${f.pts}${l < 5 ? '/' + nx : ' (MAX)'}${bar(f.pts, nx, '#ff6b9d')}<span style="color:#9aa3c7">Lv thân thiết tăng thưởng Guild War khi cùng đội · "${E(BIOS[hash(b.id) % BIOS.length])}"</span></div>
        <div class="vx-row"><button class="vs-mini-btn ${f.sent === day() ? 'vx-btn-off' : ''}" onclick="vx.gift('${b.id}')">🎁 Tặng quà</button>
        <button class="vs-mini-btn ${f.claim === day() ? 'vx-btn-off' : ''}" style="background:#2ecc71" onclick="vx.claim('${b.id}')">💰 Nhận quà</button>
        <button class="vs-mini-btn ${f.dn >= 3 && f.dd === day() ? 'vx-btn-off' : ''}" style="background:#ff9f43" onclick="vx.duel('${b.id}')">⚔️ Giao hữu (${f.dd === day() ? f.dn : 0}/3)</button>
        <button class="vs-mini-btn" style="background:#5c6bc0" onclick="vx.dm('${b.id}')">💬 Nhắn tin${f.un ? ' (' + f.un + ')' : ''}</button>
        <button class="vs-mini-btn" onclick="vsOpenBotTeamModal('${b.id}')">👁️ Đội hình</button>
        <button class="vs-mini-btn danger" onclick="vx.unfriend('${b.id}')">🗑️ Xóa</button></div></div>` : ''); }).join('');
}
function frReq() {
  const rs = REQ.map(bot).filter(Boolean);
  if (!rs.length) return '<p style="font-size:12px;color:#888;text-align:center">Chưa có lời mời nào. Người chơi khác sẽ gửi lời mời theo thời gian!</p>';
  return rs.map(b => `<div class="vs-addfriend-row"><div>${brief(b)}</div><div style="display:flex;flex-direction:column;gap:4px"><button class="vs-mini-btn" onclick="vx.add('${b.id}')">Chấp nhận</button><button class="vs-mini-btn danger" onclick="vx.deny('${b.id}')">Bỏ qua</button></div></div>`).join('');
}
function findRows(q) {
  const base = vsBots.filter(b => !vsFriends.includes(b.id)); q = q.trim().toLowerCase(); const m = myPow();
  const list = q ? base.filter(b => b.name.toLowerCase().includes(q)).slice(0, 8) : base.slice().sort((a, b) => Math.abs(bpow(a) - m) - Math.abs(bpow(b) - m)).slice(0, 6);
  if (!list.length) return '<p style="font-size:12px;color:#888;text-align:center">Không tìm thấy ai.</p>';
  return (q ? '' : '<div style="font-size:10px;color:#7fdfff;margin-bottom:6px">✨ Gợi ý: người chơi có lực chiến gần bạn nhất</div>') +
    list.map(b => `<div class="vs-addfriend-row"><div>${brief(b)}</div><button class="vs-mini-btn" onclick="vx.add('${b.id}')">Kết bạn</button></div>`).join('');
}
V.search = q => { $('vx-find-res').innerHTML = findRows(q); };
V.menu = id => { vsActiveFriendMenuId = vsActiveFriendMenuId === id ? null : id; frTab('list'); };
V.add = id => {
  if (vsFriends.length >= 30) return toast('⚠️ Danh sách bạn bè đã đầy (30)');
  if (!vsFriends.includes(id)) { vsFriends.push(id); vsSaveFriends(); fd(id); toast(`🤝 Đã kết bạn với ${E((bot(id) || {}).name)}`); }
  REQ = REQ.filter(x => x !== id); saveAll(); frTab(frT);
};
V.deny = id => { REQ = REQ.filter(x => x !== id); saveAll(); frTab('req'); };
V.unfriend = id => { if (!confirm('Xóa bạn này? Điểm thân thiết sẽ mất.')) return; vsRemoveFriend(id); delete FD[id]; saveAll(); frTab('list'); };
function lvTxt(id, before) { const a = flv(before), b = flv(fd(id).pts); return b > a ? ` 🎉 Thân thiết lên Lv${b}!` : ''; }
V.gift = id => { const f = fd(id); if (f.sent === day()) return toast('Hôm nay bạn đã tặng quà bạn này rồi'); const o = f.pts; f.sent = day(); f.pts += 8; S.gifts++; saveAll(); toast(`🎁 Đã tặng quà ${E(bot(id).name)} (+8 thân thiết)${lvTxt(id, o)}`); frTab('list'); };
V.giftAll = () => { let n = 0; vsFriends.forEach(id => { const f = fd(id); if (f.sent !== day()) { f.sent = day(); f.pts += 8; S.gifts++; n++; } }); saveAll(); toast(n ? `💝 Đã tặng quà ${n} người bạn` : 'Hôm nay đã tặng hết rồi'); frTab('list'); };
V.claim = id => { const f = fd(id); if (f.claim === day()) return toast('Hôm nay bạn đã nhận quà từ bạn này rồi'); const r = 40 + 30 * flv(f.pts); f.claim = day(); money(r); saveAll(); toast(`💰 ${E(bot(id).name)} tặng bạn ${r} vàng`); frTab('list'); };
V.claimAll = () => { let t = 0; vsFriends.forEach(id => { const f = fd(id); if (f.claim !== day()) { f.claim = day(); t += 40 + 30 * flv(f.pts); } }); if (!t) return toast('Hôm nay đã nhận hết rồi'); money(t); saveAll(); toast(`💰 Nhận tổng cộng ${t} vàng từ bạn bè`); frTab('list'); };
V.duel = id => {
  const f = fd(id), b = bot(id); if (f.dd !== day()) { f.dd = day(); f.dn = 0; } if (f.dn >= 3) return toast('Hôm nay đã giao hữu đủ 3 trận với bạn này');
  const m = myPow(), t = bpow(b), p = m + t ? Math.min(.85, Math.max(.15, m / (m + t))) : .5, win = Math.random() < p, o = f.pts;
  f.dn++; S.duels++; f.pts += win ? 15 : 5; if (win) money(60);
  saveAll(); toast(`${win ? '🏆 Thắng' : '💔 Thua'} giao hữu với ${E(b.name)} (tỉ lệ thắng ${(p * 100) | 0}%) · +${win ? 15 : 5} thân thiết${win ? ' · +60 vàng' : ''}${lvTxt(id, o)}`); frTab('list');
};
window.vsOpenFriendsModal = () => { $('modal-friends').style.display = 'flex'; frTab(frT); };
window.vsRefreshOpenFriendUI = () => { const m = $('modal-friends'); if (m && m.style.display === 'flex' && (frT === 'list' || frT === 'feed')) frTab(frT); };
function genReq() {
  if (REQ.length >= 10) return null; const m = myPow();
  const c = vsBots.filter(b => !vsFriends.includes(b.id) && !REQ.includes(b.id)).sort((a, b) => Math.abs(bpow(a) - m) - Math.abs(bpow(b) - m)).slice(0, 30);
  if (!c.length) return null; const b = vsPick(c); REQ.push(b.id); saveAll(); updBadge(); return b;
}
window.vsShowFriendRequestToast = () => { const b = genReq(); if (b) { toast(`📨 <b>${E(b.name)}</b> vừa gửi lời mời kết bạn — mở 👥 để xem`); if (frT === 'req') vsRefreshOpenFriendUI(); } };

/* ================= HỘI QUÁN ================= */
const need = l => 200 * l, cap = l => 10 + 2 * l, EMB = ['🐉', '🦅', '🐺', '🔥', '⚔️', '👑'];
let gT = 'info', gEmb = '🐉';
function gTick() {
  if (!G) return; const now = Date.now(), h = Math.min((now - G.tick) / 36e5, 48); G.tick = now;
  if (G.wk !== week()) { G.wk = week(); G.prog = 0; G.claimed = false; G.goal = 150 + 50 * G.lv; }
  G.prog += G.mem.length * .4 * h; G.mem.forEach(id => { G.con[id] = (G.con[id] || 0) + Math.floor(.4 * h * (.5 + Math.random())); });
}
function gXp(n) { G.xp += n; while (G.lv < 10 && G.xp >= need(G.lv)) { G.xp -= need(G.lv); G.lv++; G.sp = (G.sp || 0) + 1; toast(`🏛️ Hội quán lên cấp ${G.lv}!`); } }
/* ---- Cơ chế Hội Quán v2: Kỹ năng hội (điểm kỹ năng), Nhiệm vụ ngày, Chuỗi thắng Guild War ---- */
const PERKS = [
  { k: 'gold', ic: '💰', n: 'Thịnh Vượng', d: '+4% vàng khi thắng PvE', per: .04, max: 5 },
  { k: 'war', ic: '⚔️', n: 'Chiến Ý', d: '+2% thưởng thắng Guild War', per: .02, max: 5 },
  { k: 'fund', ic: '🏦', n: 'Quỹ Hội', d: '+10% lương ngày & thưởng tuần', per: .10, max: 5 }
];
const DQ = [
  { k: 'win', t: 'Thắng 3 trận (PvE/Rank)', goal: 3, xp: 30, gold: 200 },
  { k: 'don', t: 'Quyên góp cho hội 1 lần', goal: 1, xp: 15, gold: 100 },
  { k: 'war', t: 'Chơi hết 1 Guild War', goal: 1, xp: 40, gold: 400 }
];
function gFix() { if (!G) return; if (!G.perk) G.perk = { gold: 0, war: 0, fund: 0 }; if (typeof G.sp !== 'number') G.sp = Math.max(0, G.lv - 1); }
const perkLv = k => (G && G.perk && G.perk[k]) || 0;
const fundMul = () => 1 + .10 * perkLv('fund');
function dq() { gFix(); if (!G.dq || G.dq.d !== day()) G.dq = { d: day(), win: 0, don: 0, war: 0, got: [false, false, false] }; return G.dq; }
gFix();
V.G = () => G; V.PERKS = PERKS; V.DQ = DQ; V.perkLv = perkLv; V.dq = dq; V.need = need; V.cap = cap; V.warBonus = warBonus;
V.pveGoldBonus = () => G ? .04 * perkLv('gold') : 0;
V.perkBuy = k => {
  gFix(); const p = PERKS.find(x => x.k === k); if (!G || !p) return;
  const lv = perkLv(k); if (lv >= p.max) return toast('Kỹ năng đã đạt cấp tối đa');
  const c = lv + 1; if (G.sp < c) return toast(`Cần ${c} điểm kỹ năng (đang có ${G.sp})`);
  G.sp -= c; G.perk[k] = lv + 1; chat('Hệ thống', `Nâng kỹ năng "${p.n}" lên cấp ${lv + 1}`, 'sys'); saveAll(); toast(`${p.ic} ${p.n} → cấp ${lv + 1}`); gTab(gT);
};
V.dqClaim = i => {
  const q = dq(), d = DQ[i]; if (!d || q.got[i]) return; if (q[d.k] < d.goal) return toast('Chưa hoàn thành nhiệm vụ');
  q.got[i] = true; const g = Math.floor(d.gold * G.lv * fundMul()); money(g); gXp(d.xp); saveAll(); toast(`📜 +${g} vàng · +${d.xp} EXP hội`); gTab(gT);
};
window.addEventListener('nk:battle-end', e => {
  if (!G || !e.detail || !e.detail.won) return;
  dq().win++; G.prog += 2; G.me += 1; saveAll(); if (window.NKG && NKG.isOpen()) NKG.render();
});
Object.defineProperty(V, 'api', { get: () => ({ bot, on, pers, bpow, fd, flv, myPow, chat, botSay, gTick, saveAll, day, E, emb: () => gEmb, EMB, S: () => S, gT: () => gT, botChip, need, cap }) }); // getter: tránh TDZ (pers/botChip khai báo phía dưới)
const CH = ['Sáng nay ai quay gacha ra hàng hiếm chưa? 🎰', 'Tối nay đánh Guild War không mọi người?', 'Vừa nhận lương hội quán, quá đã 💰', 'Ai cần đồng đội thì ới nhé!', 'Mình vừa lên rank rồi nha 🎉', 'Nhớ quyên góp để hội lên cấp nhé', 'Ghép đúng combo là bất bại 😎', 'Hôm nay đen quá, quay 10 lần toàn thường 😭', 'Chiến thôi anh em!', 'Có ai online không?'];
function chat(n, t, cls) { if (!G) return; G.chat.push({ n, t, c: cls || '' }); if (G.chat.length > 40) G.chat.shift(); saveAll(); const c = $('vx-chat'); if (c) { const p = document.createElement('p'); p.className = cls || ''; p.innerHTML = `<b>${E(n)}:</b> ${E(t)}`; c.appendChild(p); c.scrollTop = c.scrollHeight; } }
function botSay(msgs) { if (!G || !G.mem.length) return; const b = bot(vsPick(G.mem)); if (b) chat(b.name + ' ' + pers(b).e, msgs ? vsPick(msgs) : vsPick(pers(b).chat.concat(CH))); }
function warBonus(seats) {
  let g = G ? .03 * G.lv + .02 * perkLv('war') : 0, f = 0, gm = 0, st = G ? Math.min(S.st || 0, 5) * .02 : 0;
  seats.forEach(s => { if (s.isPlayer || !s.botId) return; if (vsFriends.includes(s.botId)) f += .02 * flv(fd(s.botId).pts); if (G && G.mem.includes(s.botId)) gm += .02; });
  return { g, f, gm, st, t: g + f + gm + st };
}
function gTab(t) {
  gT = t; gTick(); if (window.NKG && NKG.isOpen()) { NKG.render(t); return; } const tabs = G ? [['info', '🏛️ Hội'], ['mem', '👥 Hội viên'], ['war', '⚔️ Chiến'], ['chat', '💬 Chat']] : [['info', '🏛️ Hội quán']];
  $('vx-g-tabs').innerHTML = tabs.map(x => `<button class="vs-tab-btn ${x[0] === t ? 'active' : ''}" onclick="vx.gtab('${x[0]}')">${x[1]}</button>`).join('');
  const el = $('vx-g-body'); if (!G) { el.innerHTML = gCreate(); return; }
  el.innerHTML = t === 'info' ? gInfo() : t === 'mem' ? gMem() : t === 'war' ? gWar() : gChat();
  if (t === 'war') vsRenderGuildHall(); if (t === 'chat') { const c = $('vx-chat'); c.scrollTop = c.scrollHeight; }
}
V.gtab = gTab;
const gCreate = () => `<div class="vx-card">Hội Quán là nơi bạn cùng <b>hội viên</b> làm nhiệm vụ tuần, nhận <b>lương hằng ngày</b>, và được <b>+% thưởng Guild War</b> khi lên cấp. Quyên góp vàng để hội mạnh hơn!</div>
  <label>Tên Hội Quán</label><input id="vx-gname" class="vx-in" maxlength="16" placeholder="VD: Hắc Long Hội">
  <label>Huy hiệu</label><div class="vx-row" style="margin:4px 0 12px">${EMB.map(e => `<span class="vx-emb ${e === gEmb ? 'on' : ''}" onclick="vx.emb('${e}')">${e}</span>`).join('')}</div>
  <button class="action-btn" style="background:#00b4d8;width:100%" onclick="vx.create()">🏛️ THÀNH LẬP HỘI QUÁN</button>`;
V.emb = e => { gEmb = e; const n = $('vx-gname') ? $('vx-gname').value : ''; gTab('info'); if (n) $('vx-gname').value = n; };
V.create = () => {
  const n = ($('vx-gname').value || '').trim().slice(0, 16); if (!n) return toast('Hãy đặt tên Hội Quán');
  const fr = vsFriends.map(bot).filter(Boolean).slice(0, 5).map(b => b.id), rest = vsBots.filter(b => !fr.includes(b.id)).sort(() => Math.random() - .5).slice(0, 9 - fr.length).map(b => b.id);
  G = { name: n, emb: gEmb, xp: 0, lv: 1, mem: fr.concat(rest), con: {}, me: 0, wk: week(), prog: 0, goal: 200, claimed: false, stip: '', tick: Date.now(), chat: [] };
  chat('Hệ thống', `Hội Quán "${n}" đã được thành lập!`, 'sys'); botSay(['Chào leader! 👋', 'Hội mới, cố lên mọi người!']); saveAll(); gTab('info');
};
function gInfo() {
  const l = G.lv, ok = G.prog >= G.goal;
  return `<div class="vx-card" style="text-align:center"><div style="font-size:36px">${G.emb}</div><b style="color:#fff;font-size:15px">${E(G.name)}</b> <span class="vx-chip g">Cấp ${l}</span>
    ${bar(G.xp, l >= 10 ? 1 : need(l))}<span style="font-size:10px">${l >= 10 ? 'Cấp tối đa' : `EXP ${Math.floor(G.xp)}/${need(l)}`} · Hội viên ${G.mem.length}/${cap(l)}</span>
    <div style="margin-top:6px;color:#2ecc71">Thưởng Guild War +${l * 3}% · Lương hằng ngày ${l * 150}💰</div></div>
  <div class="vx-card"><b style="color:#ffca28">📜 Nhiệm vụ tuần: Cả hội cùng cày</b>${bar(G.prog, G.goal, ok ? '#2ecc71' : '#ffca28')}<span style="font-size:10px">${Math.floor(Math.min(G.prog, G.goal))}/${G.goal} (hội viên tự tích lũy theo thời gian, bạn đóng góp qua thắng trận & quyên góp)</span>
    <div class="vx-row"><button class="vs-mini-btn ${ok && !G.claimed ? '' : 'vx-btn-off'}" style="background:#2ecc71" onclick="vx.weekly()">${G.claimed ? '✅ Đã nhận' : `🎁 Nhận thưởng ${1000 * l}💰`}</button>
    <button class="vs-mini-btn ${G.stip === day() ? 'vx-btn-off' : ''}" onclick="vx.stipend()">💵 Lương ngày</button></div></div>
  <div class="vx-card"><b style="color:#7fdfff">💎 Quyên góp</b> <span style="font-size:10px">(100💰 = 10 EXP hội + 2 tiến độ + 10 cống hiến)</span>
    <div class="vx-row">${[100, 500, 2000].map(a => `<button class="vs-mini-btn ${gold >= a ? '' : 'vx-btn-off'}" onclick="vx.donate(${a})">${a}💰</button>`).join('')}</div>
    <div class="vx-row"><button class="vs-mini-btn" style="background:#9c27b0" onclick="vx.recruit()">➕ Tuyển hội viên (ưu tiên bạn bè)</button><button class="vs-mini-btn danger" onclick="vx.leave()">🚪 Giải tán</button></div></div>`;
}
V.weekly = () => { if (G.prog < G.goal || G.claimed) return toast('Chưa đủ tiến độ hoặc đã nhận'); G.claimed = true; const wr = Math.floor(1000 * G.lv * fundMul()); money(wr); gXp(100); G.sp = (G.sp || 0) + 1; chat('Hệ thống', `Cả hội hoàn thành nhiệm vụ tuần! +${wr} vàng, +1 điểm kỹ năng`, 'sys'); saveAll(); gTab('info'); };
V.stipend = () => { if (G.stip === day()) return toast('Hôm nay đã nhận lương rồi'); G.stip = day(); const sr = Math.floor(150 * G.lv * fundMul()); money(sr); gXp(10); saveAll(); toast(`💵 Lương hội quán +${sr} vàng`); gTab('info'); };
V.donate = a => { if (gold < a) return toast('Không đủ vàng'); gold -= a; save(); updateUI(); gXp(a / 10); G.prog += a / 50; G.me += a / 10; dq().don++; chat('Hệ thống', `${vsPlayerName} quyên góp ${a} vàng`, 'sys'); botSay(['Cảm ơn leader! 🙏', 'Hào phóng quá!', 'Hội mình giàu rồi 💰']); saveAll(); gTab('info'); };
V.recruit = () => {
  if (G.mem.length >= cap(G.lv)) return toast('Hội quán đã đầy, hãy nâng cấp hội!');
  const c = vsFriends.filter(id => bot(id) && !G.mem.includes(id)).concat(vsBots.filter(b => !G.mem.includes(b.id)).sort(() => Math.random() - .5).map(b => b.id));
  if (!c.length) return; G.mem.push(c[0]); chat('Hệ thống', `${bot(c[0]).name} gia nhập hội quán`, 'sys'); saveAll(); gTab('info');
};
V.leave = () => { if (!confirm('Giải tán Hội Quán? Mọi tiến độ sẽ mất.')) return; G = null; saveAll(); gTab('info'); };
V.kick = id => { G.mem = G.mem.filter(x => x !== id); saveAll(); gTab('mem'); };
function gMem() {
  const rows = G.mem.map(bot).filter(Boolean).map(b => ({ b, c: G.con[b.id] || 0 })).concat([{ me: 1, c: Math.floor(G.me) }]).sort((a, b) => b.c - a.c);
  return `<div style="font-size:11px;color:#9aa3c7;margin-bottom:6px">Xếp theo điểm cống hiến</div>` + rows.map((r, i) => r.me ?
    `<div class="vs-guild-slot" style="margin-bottom:6px;border-color:#ffca28"><span>${i + 1}. 👤 ${E(vsPlayerName)} (Bạn)</span><span style="color:#ffca28">${r.c} CH</span></div>` :
    `<div class="vs-guild-slot" style="margin-bottom:6px"><span style="min-width:0">${i + 1}. ${on(r.b) ? '🟢' : '⚪'} ${E(r.b.name)} ${botChip(r.b)}${vsFriends.includes(r.b.id) ? ' <span class="vx-chip">❤️ bạn</span>' : ''}<br><span style="font-size:10px;color:#9aa3c7">⚔️ ${bpow(r.b)} · ${E(getRankInfo(r.b.rankStars).name)}</span></span><span>${r.c} CH <button class="vs-mini-btn danger" onclick="vx.kick('${r.b.id}')">✕</button></span></div>`).join('');
}
function gWar() {
  return `<div class="vx-card">⚔️ <b>Guild War BO5</b>: tạo phòng 5 người, đấu đội 5 người có lực chiến tương đương. Cấm/chọn tướng luân phiên; tướng đã được chọn bị khóa cả series. Mọi tướng được nhân <b>x2 công / x70 máu</b>.<br>
  🎁 Thắng nhận <b>1500–3000💰</b> × (1 + thưởng hội + ❤️ bạn bè cùng đội + 🏛️ hội viên cùng đội). Thua vẫn nhận 250💰.</div>
  <div id="vs-guild-no-room"><button class="action-btn" style="background:#00b4d8;width:100%" onclick="vsCreateGuildRoom()">➕ TẠO PHÒNG</button></div>
  <div id="vs-guild-room-view" style="display:none">
    <div id="vs-guild-slots" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px"></div>
    <div id="vx-bonus" class="vx-card" style="text-align:center;color:#2ecc71"></div>
    <div class="vx-row" style="margin:0 0 10px"><button class="vs-mini-btn" onclick="vsOpenInviteFriendList()">📨 Mời bạn (Online)</button><button class="vs-mini-btn" style="background:#9c27b0" onclick="vsFillRandomRoom()">🎲 Ghép (ưu tiên hội viên)</button></div>
    <div id="vs-guild-invite-list" style="display:none;max-height:170px;overflow-y:auto;margin-bottom:10px"></div>
    <button id="vs-guild-start-btn" class="action-btn" style="background:linear-gradient(to right,#ff416c,#ff4b2b);width:100%;display:none" onclick="vsStartGuildMatch()">⚔️ VÀO TRẬN (BO5)</button>
    <button class="vs-mini-btn danger" style="width:100%;margin-top:8px;padding:8px" onclick="vsDisbandRoom()">Hủy phòng</button></div>`;
}
window.vsRenderGuildHall = () => {
  if (window.NKG && NKG.isOpen()) { NKG.renderWar(); return; }
  const nr = $('vs-guild-no-room'), rv = $('vs-guild-room-view'); if (!nr || !rv) return;
  nr.style.display = vsGuildRoom ? 'none' : 'block'; rv.style.display = vsGuildRoom ? 'block' : 'none'; if (!vsGuildRoom) return;
  $('vs-guild-slots').innerHTML = vsGuildRoom.slots.map((s, i) => {
    if (!s) return '<div class="vs-guild-slot empty">Trống — mời bạn, hội viên hoặc ghép ngẫu nhiên</div>';
    if (s.isPlayer) return `<div class="vs-guild-slot"><span>👤 ${E(vsPlayerName)} (Bạn) · ⚔️ ${myPow()}</span><span style="color:#2ecc71;font-size:11px">Chỉ huy</span></div>`;
    const b = bot(s.botId); if (!b) return '';
    const tags = (vsFriends.includes(b.id) ? `<span class="vx-chip">❤️ Lv${flv(fd(b.id).pts)}</span>` : '') + (G && G.mem.includes(b.id) ? '<span class="vx-chip g">🏛️ Hội</span>' : '');
    return `<div class="vs-guild-slot"><span>🤖 ${E(b.name)} ${tags}<br><span style="font-size:10px;color:#9aa3c7">⚔️ ${bpow(b)}</span></span><button class="vs-mini-btn danger" onclick="vsKickGuildSlot(${i})">Xóa</button></div>`;
  }).join('');
  const full = vsGuildRoom.slots.every(Boolean); $('vs-guild-start-btn').style.display = full ? 'block' : 'none';
  const w = warBonus(vsGuildRoom.slots.filter(Boolean)); $('vx-bonus').innerHTML = `Thưởng thắng dự kiến: <b>+${Math.round(w.t * 100)}%</b> <span style="font-size:10px;color:#9aa3c7">(hội +${Math.round(w.g * 100)}% · bạn bè +${Math.round(w.f * 100)}% · hội viên +${Math.round(w.gm * 100)}%)</span>`;
};
window.vsFillRandomRoom = () => {
  if (!vsGuildRoom) return; const used = new Set(vsGuildRoom.slots.filter(Boolean).map(s => s.botId).filter(Boolean)), live = id => bot(id) && on(bot(id));
  const prio = (G ? G.mem.filter(live) : []).concat(vsFriends.filter(live));
  for (let i = 0; i < 5; i++) {
    if (vsGuildRoom.slots[i]) continue; let id = prio.find(x => !used.has(x));
    if (!id) { const r = vsBots.filter(b => !used.has(b.id)); if (!r.length) break; id = vsPick(r).id; }
    used.add(id); vsGuildRoom.slots[i] = { isPlayer: false, botId: id };
  }
  vsRenderGuildHall();
};
function gChat() {
  return `<div id="vx-chat">${G.chat.map(m => `<p class="${m.c}"><b>${E(m.n)}:</b> ${E(m.t)}</p>`).join('') || '<p class="sys">Chưa có tin nhắn</p>'}</div>
  <div style="display:flex;gap:6px"><input id="vx-msg" class="vx-in" style="margin:0" maxlength="80" placeholder="Nhắn cho cả hội..." onkeydown="if(event.key==='Enter')vx.send()"><button class="vs-mini-btn" onclick="vx.send()">Gửi</button></div>`;
}
V.send = () => { const i = $('vx-msg'), t = (i.value || '').trim(); if (!t) return; chat(vsPlayerName, t, 'me'); if (Math.random() < .75) setTimeout(() => botSay(['Đồng ý! 👍', 'Ok luôn', 'Haha 😂', 'Chuẩn rồi leader', 'Để mình xem thử']), 1200); $('vx-msg') && $('vx-msg').focus(); };
window.vsOpenGuildHall = tab => { if (window.NKG && NKG.open) { NKG.open(G ? (typeof tab === 'string' ? tab : gT) : 'info'); return; } $('modal-guild-hall').style.display = 'flex'; gTab(G ? gT : 'info'); };

/* ================= VY: BOT SỐNG ĐỘNG (tính cách, bảng tin, nhắn tin, BXH, sự kiện chủ động) ================= */
const PERS = [
  { k: 'Hào phóng', e: '🤗', dm: ['Có gì mình chia sẻ nha! 🎁', 'Bạn cần gì cứ nói mình nhé', 'Mình vừa gửi quà cho bạn đó'], chat: ['Ai cần vàng mình cho mượn nè 💰', 'Quyên góp đi mọi người, hội mạnh lên!'] },
  { k: 'Cày cuốc', e: '🧑‍🌾', dm: ['Mình đang cày rank, mệt xỉu 😮‍💨', 'Hôm nay đánh được 20 trận rồi', 'Cày thêm chút nữa là lên rank'], chat: ['Cày đêm cày ngày 🌙', 'Rank này khó nhằn thật'] },
  { k: 'Nhây', e: '🤪', dm: ['Haha bạn nói gì mình hông hiểu 🤣', 'Quay gacha ra toàn thường, tại bạn đó!', 'Đố bạn biết mình đang làm gì 😜'], chat: ['Ai ra mythic thì khao nhé 🤣', 'Mình là chúa hên đen 😭'] },
  { k: 'Cao thủ', e: '😎', dm: ['Muốn thắng Guild War thì cấm tướng mạnh nhất trước', 'Đội hình bạn ổn đó, cần thêm tank', 'Thử draft theo combo xem'], chat: ['Meta tuần này là đội cân bằng 😎', 'Cấm tướng đầu tiên rất quan trọng'] },
  { k: 'Rụt rè', e: '🥺', dm: ['Ơ... chào bạn, mình hơi ngại 😳', 'Cảm ơn bạn đã kết bạn nha', 'Mình chơi dở lắm, bạn thông cảm 🥺'], chat: ['Xin chào mọi người ạ...', 'Mình mới vào hội, mong được giúp đỡ'] }
];
const pers = b => PERS[hash(b.id + 'p') % PERS.length];
const avatar = b => `<div class="vx-av" style="background:hsl(${hash(b.id) % 360},55%,32%)">${pers(b).e}<i class="${on(b) ? 'on' : ''}"></i></div>`;
const ttOf = n => ACH.find(a => a[1] === n);
const ttChip = (n, big) => n ? `<span class="tt tt-${(ttOf(n) || ['x'])[0]}${big ? ' tt-lg' : ''}">${E(n)}</span>` : '';
const botTid = b => { const h = hash(b.id), c = []; if (b.level >= 20) c.push('lv20'); else if (b.level >= 10) c.push('lv10'); if (b.rankStars >= 27) c.push('rank'); if (b.wins >= 30) c.push('gw5');
  ['fr5', 'col25', 'gift', 'fr15', 'bff', 'col50'].forEach((x, i) => { if ((h >> i) % 3 === 0) c.push(x); }); return c.length && h % 5 ? c[h % c.length] : null; };
const botChip = b => { const t = botTid(b); return t ? ttChip(ttOf2(t)) : `<span class="vx-chip">${bTitle(b)}</span>`; };
const ttOf2 = id => ACH.find(a => a[0] === id)[1];
const ago = ts => { const m = Math.floor((Date.now() - ts) / 6e4); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : Math.floor(m / 60) + ' giờ trước'; };
let FEED = ld('vxFeed', []), dmId = null, lbM = 'pow';
function feed(t) { FEED.unshift({ t, ts: Date.now() }); FEED.length = Math.min(FEED.length, 40); sv('vxFeed', FEED); }
const frFeed = () => FEED.length ? FEED.map(e => `<div class="vx-card" style="margin-bottom:6px">${e.t}<div style="font-size:9px;color:#778;margin-top:2px">${ago(e.ts)}</div></div>`).join('') : '<p style="font-size:12px;color:#888;text-align:center">Chưa có hoạt động nào.</p>';
const unread = () => Object.values(FD).reduce((s, f) => s + (f.un || 0), 0);
const dmPush = (f, me, t) => { (f.dm = f.dm || []).push({ me, t }); if (f.dm.length > 30) f.dm.shift(); if (!me) f.un = (f.un || 0) + 1; };
const dmHtml = (b, h) => h.map(m => `<p class="${m.me ? 'me' : ''}"><b>${m.me ? 'Bạn' : E(b.name)}:</b> ${E(m.t)}</p>`).join('') || '<p class="sys">Thử nhắn: "đánh war không?", "rank", "lực chiến", "quà"...</p>';
function frDm() {
  const b = bot(dmId); if (!b) return ''; const f = fd(dmId);
  return `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button class="vs-mini-btn" onclick="vx.tab('list')">←</button>${avatar(b)}<div>${E(b.name)} ${botChip(b)}<div class="vs-fr-status ${stCls(b)}">${stat(b)}</div></div></div>
  <div id="vx-dm">${dmHtml(b, f.dm || [])}</div><div style="display:flex;gap:6px"><input id="vx-dmi" class="vx-in" style="margin:0" maxlength="80" placeholder="Nhắn tin..." onkeydown="if(event.key==='Enter')vx.dmSend()"><button class="vs-mini-btn" onclick="vx.dmSend()">Gửi</button></div>`;
}
V.dm = id => { dmId = id; fd(id).un = 0; saveAll(); frTab('dm'); };
function dmReply(b, t) {
  t = t.toLowerCase(); const p = pers(b);
  if (/quà|gift|vàng/.test(t)) return { m: 'Quà ngày nhớ nhận ở tab Bạn nhé 🎁' };
  if (/đánh|war|team|đội|chơi/.test(t)) return { m: 'Ok luôn! Vào đội thôi ⚔️', inv: 1 };
  if (/rank|hạng/.test(t)) return { m: `Mình đang ${getRankInfo(b.rankStars).name}, bạn ${getRankInfo(rankStars).name}. ${b.rankStars > rankStars ? 'Cố đuổi theo mình nha 😏' : 'Bạn đang dẫn trước rồi 👏'}` };
  if (/lực|mạnh|power/.test(t)) { const m = myPow(), q = bpow(b); return { m: `Lực chiến mình ${q}, bạn ${m}. ${m > q ? 'Bạn mạnh hơn rồi!' : 'Còn phải cày nữa nha!'}` }; }
  return { m: vsPick(p.dm) };
}
V.dmSend = () => {
  const i = $('vx-dmi'), t = (i.value || '').trim(); if (!t) return; const id = dmId, b = bot(id), f = fd(id); i.value = ''; dmPush(f, 1, t);
  const el = () => $('vx-dm'), draw = () => { if (el() && dmId === id) { el().innerHTML = dmHtml(b, f.dm); el().scrollTop = el().scrollHeight; } };
  draw(); if (!on(b)) { dmPush(f, 0, '(đang offline — sẽ xem tin sau)'); f.un = 0; saveAll(); return draw(); }
  el().insertAdjacentHTML('beforeend', '<p class="sys" id="vx-typ">…đang gõ</p>'); el().scrollTop = el().scrollHeight;
  setTimeout(() => { const r = dmReply(b, t); dmPush(f, 0, r.m); f.un = 0; if (f.cd !== day()) { f.cd = day(); f.cn = 0; } if (f.cn < 10) { f.cn++; f.pts++; } saveAll(); draw(); if (r.inv && G) toast(`⚔️ <b>${E(b.name)}</b> sẵn sàng!<br><button class="vs-mini-btn" onclick="vx.invite('${id}')">Lập đội</button>`, 8000); }, 900 + Math.random() * 900);
};
V.cheer = id => { fd(id).pts += 3; saveAll(); toast('🎉 Bạn đã chúc mừng — +3 thân thiết'); };
V.invite = id => {
  if (!G) return toast('Hãy thành lập Hội Quán để vào Guild War');
  closeModal('modal-friends'); vsOpenGuildHall('war'); if (!vsGuildRoom) vsCreateGuildRoom();
  if (!vsGuildRoom.slots.some(s => s && s.botId === id)) vsInviteToGuildRoom(id); else vsRenderGuildHall();
};
const LBM = { pow: ['⚔️ Lực chiến', b => bpow(b), () => myPow()], rank: ['🏅 Rank', b => b.rankStars, () => rankStars], col: ['📖 Sưu tập', b => b.unlockedIds.length, () => own()] };
V.lb = k => { lbM = k; frTab('lb'); };
function frLb() {
  const fb = LBM[lbM][1], me = LBM[lbM][2](), all = vsBots.map(b => ({ b, v: fb(b) })).concat([{ me: 1, v: me }]).sort((a, c) => c.v - a.v), pos = all.findIndex(x => x.me) + 1;
  const row = (x, i) => `<div class="vs-guild-slot" style="margin-bottom:6px${x.me ? ';border-color:#ffca28' : ''}"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${x.me ? '👤 ' + E(vsPlayerName) + ' (Bạn)' + ttChip(P.title) : E(x.b.name) + botChip(x.b) + (vsFriends.includes(x.b.id) ? ' ❤️' : '')}</span><b style="color:#ffca28">${x.v}</b></div>`;
  return `<div class="vx-row" style="margin:0 0 8px">${Object.keys(LBM).map(k => `<button class="vs-mini-btn ${k === lbM ? '' : 'vx-btn-off'}" onclick="vx.lb('${k}')">${LBM[k][0]}</button>`).join('')}</div>
  <div class="vx-card" style="text-align:center">Bạn đứng hạng <b style="color:#ffca28;font-size:16px">#${pos}</b>/${all.length}${pos > 1 ? `<br><span style="font-size:10px">Cần thêm ${all[pos - 2].v - me + 1} để vượt ${E(all[pos - 2].b.name)}</span>` : ''}</div>` +
    all.slice(0, 10).map(row).join('') + (pos > 10 ? '<div style="text-align:center;color:#666">⋮</div>' + row(all[pos - 1], pos - 1) : '');
}
function friendAct(b) {
  const p = pers(b), f = fd(b.id), k = Math.random();
  if (k < .34) { const amt = Math.floor((30 + vsRand(0, 40)) * (p.k === 'Hào phóng' ? 1.6 : 1) * (1 + flv(f.pts) * .2)); money(amt); f.pts += 2; dmPush(f, 0, `Tặng bạn ${amt} vàng nè 🎁`); toast(`🎁 <b>${E(b.name)}</b> ${p.e} tặng bạn <b>${amt}💰</b>!`); }
  else if (k < .7) { const t = vsPick(p.dm); dmPush(f, 0, t); toast(`💬 <b>${E(b.name)}</b>: ${E(t)}<br><button class="vs-mini-btn" onclick="vx.dm('${b.id}');vsOpenFriendsModal()">Trả lời</button>`, 7000); }
  else if (G) toast(`⚔️ <b>${E(b.name)}</b> rủ bạn lập đội Guild War!<br><button class="vs-mini-btn" onclick="vx.invite('${b.id}')">Vào đội</button>`, 9000);
  saveAll(); updBadge(); vsRefreshOpenFriendUI();
}
function botEvent() {
  if (!vsBots.length) return; const live = vsBots.filter(on), fr = live.filter(b => vsFriends.includes(b.id)), gm = G ? live.filter(b => G.mem.includes(b.id)) : [];
  const b = vsPick(Math.random() < .35 && fr.length ? fr : Math.random() < .2 && gm.length ? gm : live.length ? live : vsBots), isF = vsFriends.includes(b.id), n = E(b.name), r = Math.random();
  if (r < .28) { const m = rarities.filter(c => c.class === 'c_mythic'); if (m.length) { const c = vsPick(m); if (!b.unlockedIds.includes(c.id)) b.unlockedIds.push(c.id); vsMaybeUpdateBotTeam(b, c);
    feed(`🌟 ${n} vừa quay ra <b style="color:#ff5555">${E(c.name)}</b> (Mythic)!`); if (isF) toast(`🌟 <b>${n}</b> vừa quay ra Mythic <b>${E(c.name)}</b>!<br><button class="vs-mini-btn" onclick="this.disabled=true;vx.cheer('${b.id}')">🎉 Chúc mừng</button>`, 8000); } }
  else if (r < .5) { b.rankStars = Math.min(60, b.rankStars + 1); feed(`🏅 ${n} lên hạng <b>${E(getRankInfo(b.rankStars).name)}</b>`); }
  else if (r < .65) { b.wins++; feed(`⚔️ ${n} vừa thắng Guild War ${vsPick(['3-0', '3-1', '3-2'])}`); }
  else if (r < .78) { const t = botTid(b); feed(t ? `🏅 ${n} đang mang danh hiệu ${ttChip(ttOf2(t))}` : `👋 ${n} vừa online`); }
  else if (r < .86) vsShowFriendRequestToast();
  if (isF && Math.random() < .45) friendAct(b);
  botEvent.c = (botEvent.c || 0) + 1; if (botEvent.c % 6 === 0) vsSaveBots(); vsRefreshOpenFriendUI();
}
const _dr = window.doRoll;
if (typeof _dr === 'function') window.doRoll = function () {
  const r = _dr.apply(this, arguments);
  try { if (r && (r.class === 'c_mythic' || r.class === 'c_exclusive')) { feed(`🌟 <b>${E(vsPlayerName)}</b> (Bạn) vừa quay ra <b style="color:#ff5555">${E(r.name)}</b>!`); if (G && G.mem.length) { botSay(['WOW mythic!! 🤩', 'Leader hên quá trời!', 'Khao hội đi leader 😂']); } } } catch (e) {}
  return r;
};
V.prevT = v => { $('vx-tprev').innerHTML = ttChip(v, 1) || '<span style="color:#666">—</span>'; };


/* ================= KẾT THÚC GUILD WAR (ghi đè: thêm thưởng, thống kê, thân thiết, cống hiến) ================= */
window.vsHandlePvpBattleEnd = function (playerWon) {
  window.vsPvpMode = false; $('modal-battle').style.display = 'none';
  playerWon ? vsGuildMatch.score.ally++ : vsGuildMatch.score.enemy++; playerWon ? S.w++ : S.l++;
  const sc = vsGuildMatch.score, over = sc.ally >= 3 || sc.enemy >= 3, txt = `${sc.ally} - ${sc.enemy}`;
  if (!over) { saveAll(); setTimeout(() => { alert(`${playerWon ? '🏆 ĐỘI BẠN THẮNG' : '💔 ĐỘI BẠN THUA'} trận ${vsGuildMatch.gameNum}! Tỉ số hiện tại: ${txt}`); vsGuildMatch.gameNum++; vsStartDraftPhase(); }, 300); return; }
  const won = sc.ally >= 3, seats = vsGuildMatch.allySeats, w = warBonus(seats); playerTeam = vsGuildMatch.originalPlayerTeam;
  let msg = '';
  if (won) { const base = vsRand(1500, 3000), r = Math.floor(base * (1 + w.t)); gold += r; msg = `\n💰 +${r} vàng (gốc ${base} + ${Math.round(w.t * 100)}% thưởng hội/bạn bè)`; }
  else { gold += 250; msg = '\n💰 +250 vàng an ủi'; }
  won ? (S.sw++, S.st++, S.best = Math.max(S.best, S.st)) : (S.sl++, S.st = 0);
  const fr = seats.filter(s => !s.isPlayer && vsFriends.includes(s.botId)); fr.forEach(s => fd(s.botId).pts += won ? 20 : 8);
  if (fr.length) msg += `\n❤️ +${won ? 20 : 8} thân thiết với ${fr.length} người bạn cùng đội`;
  if (G) { gTick(); dq().war++; if (won) G.sp = (G.sp || 0) + 1; gXp(won ? 60 : 20); G.prog += won ? 10 : 3; G.me += won ? 10 : 3; chat('Hệ thống', `${vsPlayerName} ${won ? 'thắng' : 'thua'} Guild War ${txt}`, 'sys'); botSay(won ? ['GG! Hội mình bá quá 🔥', 'Thắng rồi, cảm ơn leader!'] : ['Không sao, trận sau gỡ lại nha', 'Đối thủ mạnh thật 😮']); msg += `\n🏛️ Hội quán +${won ? 60 : 20} EXP`; }
  save(); updateUI(); saveAll();
  setTimeout(() => alert(`${won ? '🎉 ĐỘI BẠN ĐÃ THẮNG GUILD WAR' : '💔 ĐỘI BẠN ĐÃ THUA GUILD WAR'} với tỉ số ${txt}!${msg}`), 300);
  vsGuildMatch = null; vsGuildRoom = null; vsDraft = null;
};

/* ================= KHỞI ĐỘNG (sửa lỗi: trước đây các hàm mô phỏng không bao giờ được gọi) ================= */
setTimeout(() => {
  try { vsSimulateBotGrowth(); } catch (e) { console.warn(e); }
  vsUpdateOnlineStatuses(); setInterval(vsUpdateOnlineStatuses, 60000);
  vsFriends.forEach(id => fd(id));
  if (REQ.length < 2) { genReq(); genReq(); }
  updBadge(); vsScheduleFriendRequestPopup(); gTick(); saveAll();
  if (!FEED.length) { for (let i = 0; i < 8; i++) botEvent(); FEED.forEach((e, i) => e.ts -= i * 17 * 6e4); sv('vxFeed', FEED); }
  setTimeout(botEvent, 8000); setInterval(botEvent, 30000);
  setInterval(() => { if (G && Math.random() < .6) botSay(); }, 45000);
}, 400);
})();
