
/* ============================================================
   HỆ THỐNG SERVER ẢO (VIRTUAL SERVER / FAKE ONLINE SYSTEM)
   Toàn bộ biến & hàm dùng tiền tố "vs" để không đụng code cũ.
============================================================ */

// ---------- 1. ĐỒNG HỒ THỜI GIAN THỰC (GIỜ VIỆT NAM UTC+7) ----------
function vsUpdateClock() {
    const el = document.getElementById('vs-clock-text');
    if (!el) return;
    el.textContent = new Date().toLocaleTimeString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour12: false
    });
}
setInterval(vsUpdateClock, 1000);

// ---------- 2. DỮ LIỆU TÊN NGẪU NHIÊN CHO BOT ----------
const VS_VN_NAMES = ["Khoa", "Hieu", "Linh", "Tuan", "Trang", "Duy", "Minh", "Huy", "Nam", "Anh", "Trung", "Phong", "Quang", "Thao", "Ngoc", "Hoang", "Dat", "Vy", "Bao", "Kiet", "Yen", "Thu", "Long", "Son", "Nhi", "Han", "Tam", "Vinh", "Loc", "My"];
const VS_US_NAMES = ["John", "Alex", "Sarah", "Kirito", "Mike", "Kevin", "Jenny", "Ryan", "Emma", "Leo", "Jason", "Nina", "Chris", "Derek", "Lucas", "Kate", "Ethan", "Zoe", "Ivan", "Max", "Tom", "Amy", "Jack", "Luna", "Eren"];
const VS_TAGS = ["Pro", "Gaming", "Cute", "Gamer", "Lord", "King", "Queen", "VN", "Boss", "TV", "Dev", "Senpai", "Chan", "Sama", "Uwu", "Ngau", "Xin", "Beast", "God", "Legend", "Style", "Moew"];

function vsRand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function vsPick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function vsGenerateBotName() {
    const base = Math.random() < 0.55 ? vsPick(VS_VN_NAMES) : vsPick(VS_US_NAMES);
    const tag = vsPick(VS_TAGS);
    const numLen = Math.random() < 0.5 ? 2 : 3;
    const num = String(vsRand(0, numLen === 2 ? 99 : 999)).padStart(numLen, '0');
    const sep = vsPick(['', '_', '']);
    return `${base}${sep}${tag}${num}`;
}

// ---------- 3. TẠO & QUẢN LÝ BOT (200-300 bot) ----------
const VS_BOT_COUNT = 260;
const VS_GOLD_PER_HOUR_BASE = 60;
const VS_ROLL_COST = 36;
const VS_MAX_ROLLS_PER_SYNC = 400;
const VS_MAX_BATTLES_PER_SYNC = 200;

function vsGetVNHour() {
    const s = new Date().toLocaleString('en-US', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour12: false,
        hour: '2-digit'
    });
    return parseInt(s, 10);
}

// Tỉ lệ % bot online mục tiêu theo khung giờ hiện tại (VN)
function vsTargetOnlineRatio() {
    const h = vsGetVNHour();
    if (h >= 7 && h < 20) return vsRand(70, 85) / 100; // giờ cao điểm
    if (h >= 22 || h < 7) return vsRand(10, 20) / 100; // giờ nghỉ / "cú đêm"
    return vsRand(35, 55) / 100; // 20h-22h: giờ giao thoa
}

function vsCreateBot(index) {
    // Giả lập bot đã "cày" trước đó 1h - 30 ngày để server trông có người ngay từ đầu
    const backdatedHours = vsRand(1, 30 * 24);
    const ratio = vsTargetOnlineRatio();
    const isOnline = Math.random() < ratio;
    return {
        id: 'bot_' + index + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
        name: vsGenerateBotName(),
        gold: vsRand(200, 1500),
        level: 1,
        exp: 0,
        teamIds: [],
        unlockedIds: [],
        rankStars: 0,
        wins: 0,
        createdAt: Date.now(),
        lastSimTime: Date.now() - backdatedHours * 3600 * 1000,
        offlineSince: isOnline ? null : (Date.now() - vsRand(1, 23 * 60) * 60 * 1000)
    };
}

function vsLoadBots() {
    try {
        const raw = localStorage.getItem('vsBots');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch (e) {}
    const list = [];
    for (let i = 0; i < VS_BOT_COUNT; i++) list.push(vsCreateBot(i));
    return list;
}

let vsBots = vsLoadBots();
// Dọn dữ liệu cũ (nếu có): loại bỏ tướng trùng lặp trong đội hình bot đã lưu từ trước
vsBots.forEach(bot => {
    if (Array.isArray(bot.teamIds) && bot.teamIds.length !== new Set(bot.teamIds).size) {
        bot.teamIds = [...new Set(bot.teamIds)];
    }
});

function vsSaveBots() {
    try {
        localStorage.setItem('vsBots', JSON.stringify(vsBots));
    } catch (e) {
        console.warn('Không thể lưu dữ liệu bot:', e);
    }
}

// ---------- 4. QUAY GACHA GIẢ LẬP CHO BOT (DÙNG CHUNG BẢNG TỈ LỆ rarities) ----------
function vsWeightedRollCharacter() {
    if (typeof rarities === 'undefined' || !rarities.length) return null;
    const total = rarities.reduce((s, r) => s + (r.chance || 1), 0);
    let x = Math.random() * total;
    for (const r of rarities) {
        const w = r.chance || 1;
        if (x < w) return r;
        x -= w;
    }
    return rarities[0];
}

function vsCharPower(c) {
    if (!c) return 0;
    return Math.round((c.atk || 0) * 3 + (c.hp || 0) * 0.6 + (c.shield || 0) * 0.5);
}

function vsGetCharById(id) {
    if (typeof rarities === 'undefined') return null;
    return rarities.find(r => r.id === id) || null;
}

function vsCalcTeamPower(teamIds) {
    return (teamIds || []).reduce((sum, id) => sum + vsCharPower(vsGetCharById(id)), 0);
}

function vsMaxSlotsForLevel(level) {
    return level >= 10 ? 5 : (level >= 5 ? 4 : 3);
}

function vsMaybeUpdateBotTeam(bot, newChar) {
    if (!newChar) return;
    if (bot.teamIds.includes(newChar.id)) return; // đã có tướng này trong đội hình rồi, không thêm trùng
    const maxSlots = vsMaxSlotsForLevel(bot.level);
    if (bot.teamIds.length < maxSlots) {
        bot.teamIds.push(newChar.id);
        return;
    }
    let weakestIdx = -1,
        weakestPower = Infinity;
    bot.teamIds.forEach((id, idx) => {
        const p = vsCharPower(vsGetCharById(id));
        if (p < weakestPower) {
            weakestPower = p;
            weakestIdx = idx;
        }
    });
    const newPower = vsCharPower(newChar);
    if (weakestIdx >= 0 && newPower > weakestPower) {
        bot.teamIds[weakestIdx] = newChar.id;
    }
}

// ---------- 5. MÔ PHỎNG "CÀY CUỐC" CHO BOT (chạy mỗi khi mở game) ----------
function vsSimulateBotGrowth() {
    if (typeof rarities === 'undefined') return; // bảng tướng chưa sẵn sàng
    const now = Date.now();
    vsBots.forEach(bot => {
        let elapsedMs = now - (bot.lastSimTime || now);
        if (elapsedMs <= 0) {
            bot.lastSimTime = now;
            return;
        }
        // Chặn tối đa 30 ngày mỗi lần đồng bộ để tránh xử lý quá nặng
        let elapsedHours = Math.min(elapsedMs / 3600000, 24 * 30);

        // Cộng tài nguyên theo thời gian vắng mặt
        const goldPerHour = VS_GOLD_PER_HOUR_BASE + bot.level * 5;
        bot.gold += Math.floor(elapsedHours * goldPerHour);

        // Tự động quay gacha bằng vàng đang có
        let rolls = Math.min(Math.floor(bot.gold / VS_ROLL_COST), VS_MAX_ROLLS_PER_SYNC);
        for (let i = 0; i < rolls; i++) {
            if (bot.gold < VS_ROLL_COST) break;
            bot.gold -= VS_ROLL_COST;
            const result = vsWeightedRollCharacter();
            if (!result) break;
            if (!bot.unlockedIds.includes(result.id)) bot.unlockedIds.push(result.id);
            vsMaybeUpdateBotTeam(bot, result);
        }

        // Tự động đấu PVE/PVP Rank
        const battles = Math.min(Math.floor(elapsedHours * 2.2), VS_MAX_BATTLES_PER_SYNC);
        const teamPower = vsCalcTeamPower(bot.teamIds);
        for (let i = 0; i < battles; i++) {
            const winChance = Math.min(0.85, 0.5 + teamPower / 25000);
            if (Math.random() < winChance) {
                bot.wins++;
                bot.rankStars = Math.min(60, bot.rankStars + 1);
                bot.exp += 45;
            } else if (Math.random() < 0.5) {
                bot.rankStars = Math.max(0, bot.rankStars - 1);
            }
        }
        while (bot.exp >= bot.level * 150) {
            bot.exp -= bot.level * 150;
            bot.level++;
        }
        bot.lastSimTime = now;
    });
    vsSaveBots();
}

// ---------- 6. TRẠNG THÁI ONLINE / OFFLINE THEO KHUNG GIỜ ----------
function vsUpdateOnlineStatuses() {
    const now = Date.now();
    const ratio = vsTargetOnlineRatio();
    vsBots.forEach(bot => {
        if (bot.offlineSince == null) {
            // Đang online -> thỉnh thoảng chuyển offline nếu tỉ lệ mục tiêu thấp
            if (Math.random() < 0.05 && Math.random() > ratio) {
                bot.offlineSince = now;
            }
        } else {
            const offlineMs = now - bot.offlineSince;
            if (offlineMs >= 24 * 3600 * 1000) {
                bot.offlineSince = null; // ép online lại sau tối đa 24h
            } else if (Math.random() < ratio * 0.08) {
                bot.offlineSince = null;
            }
        }
    });
    vsSaveBots();
    vsRefreshOpenFriendUI();
}

function vsFormatOfflineDuration(ts) {
    const diffMs = Date.now() - ts;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Vừa mới offline';
    if (mins < 60) return `Offline ${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Offline ${hours} giờ trước`;
    return 'Offline 1 ngày trước';
}

// ---------- 7. HỆ THỐNG BẠN BÈ ----------
let vsFriends = (function() {
    try {
        return JSON.parse(localStorage.getItem('vsFriends')) || [];
    } catch (e) {
        return [];
    }
})();
let vsCurrentAddSample = [];
let vsActiveFriendMenuId = null;

function vsSaveFriends() {
    localStorage.setItem('vsFriends', JSON.stringify(vsFriends));
}

function vsEscape(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    } [m]));
}

function vsOpenFriendsModal() {
    document.getElementById('modal-friends').style.display = 'flex';
    const badge = document.getElementById('vs-friend-badge');
    if (badge) badge.style.display = 'none';
    vsRefreshAddFriends();
    vsRenderFriendList();
}

function vsSwitchFriendTab(tab) {
    const isAdd = tab === 'add';
    document.getElementById('vs-tab-add-btn').classList.toggle('active', isAdd);
    document.getElementById('vs-tab-list-btn').classList.toggle('active', !isAdd);
    document.getElementById('vs-tab-add-content').style.display = isAdd ? 'block' : 'none';
    document.getElementById('vs-tab-list-content').style.display = isAdd ? 'none' : 'block';
    if (!isAdd) vsRenderFriendList();
}

function vsRefreshAddFriends() {
    const pool = vsBots.filter(b => !vsFriends.includes(b.id));
    const sampleSize = Math.min(vsRand(5, 10), pool.length);
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    vsCurrentAddSample = shuffled.slice(0, sampleSize);
    const container = document.getElementById('vs-addfriend-list');
    if (!container) return;
    if (vsCurrentAddSample.length === 0) {
        container.innerHTML = '<p style="font-size:12px; color:#888; text-align:center;">Bạn đã kết bạn với tất cả mọi người rồi!</p>';
        return;
    }
    container.innerHTML = vsCurrentAddSample.map(bot => {
        const online = bot.offlineSince == null;
        return `
        <div class="vs-addfriend-row">
            <div>
                <div class="vs-fr-name">${vsEscape(bot.name)}</div>
                <div class="vs-fr-status ${online?'online':'offline'}">${online ? '🟢 Online' : '⚪ ' + vsFormatOfflineDuration(bot.offlineSince)}</div>
            </div>
            <button class="vs-mini-btn" onclick="vsAddFriend('${bot.id}')">Kết bạn</button>
        </div>`;
    }).join('');
}

function vsAddFriend(botId) {
    if (!vsFriends.includes(botId)) {
        vsFriends.push(botId);
        vsSaveFriends();
    }
    vsRefreshAddFriends();
}

function vsRemoveFriend(botId) {
    vsFriends = vsFriends.filter(id => id !== botId);
    vsSaveFriends();
    vsActiveFriendMenuId = null;
    vsRenderFriendList();
}

function vsRenderFriendList() {
    const container = document.getElementById('vs-friend-list');
    const empty = document.getElementById('vs-friend-empty');
    if (!container) return;
    if (vsFriends.length === 0) {
        container.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    const friendBots = vsFriends.map(id => vsBots.find(b => b.id === id)).filter(Boolean);
    friendBots.sort((a, b) => {
        const aOn = a.offlineSince == null ? 0 : 1;
        const bOn = b.offlineSince == null ? 0 : 1;
        return aOn - bOn;
    });
    container.innerHTML = friendBots.map(bot => {
        const online = bot.offlineSince == null;
        const isMenuOpen = vsActiveFriendMenuId === bot.id;
        const rankInfo = (typeof getRankInfo === 'function') ? getRankInfo(bot.rankStars) : {
            name: '—'
        };
        return `
        <div class="vs-friend-row" onclick="vsToggleFriendMenu('${bot.id}')">
            <div>
                <div class="vs-fr-name">${vsEscape(bot.name)}</div>
                <div class="vs-fr-status ${online?'online':'offline'}">${online ? '🟢 Online' : '⚪ ' + vsFormatOfflineDuration(bot.offlineSince)}</div>
            </div>
            <div style="font-size:16px;">${isMenuOpen ? '▲' : '▼'}</div>
        </div>
        ${isMenuOpen ? `
        <div class="vs-friend-menu" onclick="event.stopPropagation()">
            <div style="font-size:12px; color:#ccc; margin-bottom:8px; display:flex; justify-content:space-between;">
                <span>💰 Vàng: <b style="color:#ffca28;">${bot.gold}</b></span>
                <span>🏅 ${vsEscape(rankInfo.name)}</span>
            </div>
            <div style="display:flex; gap:8px;">
                <button class="vs-mini-btn" style="flex:1;" onclick="vsOpenBotTeamModal('${bot.id}')">👁️ Xem đội hình</button>
                <button class="vs-mini-btn danger" style="flex:1;" onclick="vsRemoveFriend('${bot.id}')">🗑️ Xóa bạn</button>
            </div>
        </div>` : ''}`;
    }).join('');
}

function vsToggleFriendMenu(botId) {
    vsActiveFriendMenuId = (vsActiveFriendMenuId === botId) ? null : botId;
    vsRenderFriendList();
}

function vsOpenBotTeamModal(botId) {
    const bot = vsBots.find(b => b.id === botId);
    if (!bot) return;
    document.getElementById('vs-bot-team-title').textContent = `⚔️ ĐỘI HÌNH CỦA ${bot.name}`;
    document.getElementById('vs-bot-team-power').textContent = vsCalcTeamPower(bot.teamIds);
    const grid = document.getElementById('vs-bot-team-grid');
    if (bot.teamIds.length === 0) {
        grid.innerHTML = '<p style="font-size:12px; color:#888; grid-column: 1/-1; text-align:center;">Chưa có tướng nào ra trận.</p>';
    } else {
        grid.innerHTML = bot.teamIds.map(id => {
            const c = vsGetCharById(id);
            if (!c) return '';
            return `<div class="vs-bot-char-card">
                <div style="transform:scale(0.55); height:40px; overflow:visible;">${c.content||''}</div>
                <div class="vs-mini-name">${vsEscape(c.name)}</div>
            </div>`;
        }).join('');
    }
    document.getElementById('modal-bot-team').style.display = 'flex';
}

function vsRefreshOpenFriendUI() {
    const modal = document.getElementById('modal-friends');
    if (modal && modal.style.display === 'flex') {
        vsRenderFriendList();
    }
}

// ---------- 8. THÔNG BÁO LỜI MỜI KẾT BẠN (TOAST) ----------
function vsShowFriendRequestToast() {
    const candidates = vsBots.filter(b => !vsFriends.includes(b.id));
    if (candidates.length === 0) return;
    const bot = vsPick(candidates);
    const toastId = 'vs-toast-' + Date.now();
    const container = document.getElementById('vs-toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'vs-toast';
    el.id = toastId;
    el.innerHTML = `
        <div class="vs-toast-icon">👤</div>
        <div style="flex:1;">
            <div class="vs-toast-text"><b>${vsEscape(bot.name)}</b> vừa gửi cho bạn một lời mời kết bạn</div>
            <div class="vs-toast-actions">
                <button onclick="vsAcceptToastFriend('${bot.id}','${toastId}')">Chấp nhận</button>
                <button onclick="vsDismissToast('${toastId}')">Bỏ qua</button>
            </div>
        </div>`;
    container.appendChild(el);
    const badge = document.getElementById('vs-friend-badge');
    if (badge) badge.style.display = 'flex';
    setTimeout(() => vsDismissToast(toastId), 15000);
}

function vsAcceptToastFriend(botId, toastId) {
    vsAddFriend(botId);
    vsDismissToast(toastId);
    vsRenderFriendList();
}

function vsDismissToast(toastId) {
    const el = document.getElementById(toastId);
    if (el) el.remove();
}

function vsScheduleFriendRequestPopup() {
    const delay = vsRand(3, 8) * 60 * 1000; // 3-8 phút thực tế mỗi lần
    setTimeout(() => {
        vsShowFriendRequestToast();
        vsScheduleFriendRequestPopup();
    }, delay);
}

// ---------- 9. LỰC CHIẾN NGƯỜI CHƠI ----------
function vsUpdatePlayerPower() {
    const el = document.getElementById('vs-player-power-value');
    if (!el || typeof playerTeam === 'undefined') return;
    const power = playerTeam.reduce((sum, c) => sum + Math.round(vsCharPower(c) * (1 + (typeof lbBonus === 'function' ? lbBonus(c.id) : 0))), 0);
    el.textContent = power;
}

// ---------- 10. TÊN NGƯỜI CHƠI (PROFILE) ----------
let vsPlayerName = localStorage.getItem('vsPlayerName') || 'Người chơi';

function vsOpenProfileModal() {
    document.getElementById('vs-profile-name-input').value = vsPlayerName === 'Người chơi' ? '' : vsPlayerName;
    document.getElementById('modal-profile-name').style.display = 'flex';
}

function vsSavePlayerName() {
    const input = document.getElementById('vs-profile-name-input');
    const val = (input.value || '').trim().slice(0, 18);
    vsPlayerName = val.length > 0 ? val : 'Người chơi';
    localStorage.setItem('vsPlayerName', vsPlayerName);
    vsUpdatePlayerNameTag();
    closeModal('modal-profile-name');
}

function vsUpdatePlayerNameTag() {
    const el = document.getElementById('vs-player-name-text');
    if (el) el.textContent = vsPlayerName;
}

// ---------- 11. SẢNH HỘI QUÁN (GUILD HALL - PHÒNG 5 NGƯỜI + DRAFT BO5) ----------
window.vsPvpMode = false;

function vsDraftPool() {
    if (typeof rarities === 'undefined') return [];
    return rarities.filter(r => !r.isVillain && r.type !== 'item');
}

let vsGuildRoom = null; // { slots: [ {isPlayer:true} | {isPlayer:false, botId} | null, ...5] }
let vsGuildMatch = null; // { allySeats, enemySeats, score:{ally,enemy}, gameNum, seriesPicked:Set, originalPlayerTeam }
let vsDraft = null; // { order, phase, turnIndex, gameBanned, gamePickedAlly, gamePickedEnemy }

function vsOpenGuildHall() {
    document.getElementById('modal-guild-hall').style.display = 'flex';
    vsRenderGuildHall();
}

function vsRenderGuildHall() {
    const noRoom = document.getElementById('vs-guild-no-room');
    const roomView = document.getElementById('vs-guild-room-view');
    if (!vsGuildRoom) {
        noRoom.style.display = 'block';
        roomView.style.display = 'none';
        return;
    }
    noRoom.style.display = 'none';
    roomView.style.display = 'block';
    const slotsEl = document.getElementById('vs-guild-slots');
    slotsEl.innerHTML = vsGuildRoom.slots.map((slot, idx) => {
        if (!slot) return `<div class="vs-guild-slot empty">Trống — mời bạn hoặc ghép ngẫu nhiên</div>`;
        if (slot.isPlayer) {
            return `<div class="vs-guild-slot"><span>👤 ${vsEscape(vsPlayerName)} (Bạn)</span><span style="color:#2ecc71; font-size:11px;">Chỉ huy</span></div>`;
        }
        const bot = vsBots.find(b => b.id === slot.botId);
        const name = bot ? bot.name : '???';
        return `<div class="vs-guild-slot"><span>🤖 ${vsEscape(name)}</span><button class="vs-mini-btn danger" onclick="vsKickGuildSlot(${idx})">Xóa</button></div>`;
    }).join('');
    const filled = vsGuildRoom.slots.every(s => s != null);
    document.getElementById('vs-guild-start-btn').style.display = filled ? 'block' : 'none';
}

function vsCreateGuildRoom() {
    vsGuildRoom = {
        slots: [{
            isPlayer: true
        }, null, null, null, null]
    };
    document.getElementById('vs-guild-invite-list').style.display = 'none';
    vsRenderGuildHall();
}

function vsDisbandRoom() {
    vsGuildRoom = null;
    document.getElementById('vs-guild-invite-list').style.display = 'none';
    vsRenderGuildHall();
}

function vsKickGuildSlot(idx) {
    if (!vsGuildRoom || idx === 0) return;
    vsGuildRoom.slots[idx] = null;
    vsRenderGuildHall();
}

function vsOpenInviteFriendList() {
    if (!vsGuildRoom) return;
    const container = document.getElementById('vs-guild-invite-list');
    const usedIds = vsGuildRoom.slots.filter(Boolean).map(s => s.botId).filter(Boolean);
    const onlineFriends = vsFriends
        .map(id => vsBots.find(b => b.id === id))
        .filter(b => b && b.offlineSince == null && !usedIds.includes(b.id));
    if (onlineFriends.length === 0) {
        container.innerHTML = '<p style="font-size:11px; color:#888; text-align:center;">Không có bạn bè nào đang online để mời.</p>';
    } else {
        container.innerHTML = onlineFriends.map(b => `
            <div class="vs-addfriend-row">
                <div class="vs-fr-name">${vsEscape(b.name)}</div>
                <button class="vs-mini-btn" onclick="vsInviteToGuildRoom('${b.id}')">Mời</button>
            </div>`).join('');
    }
    container.style.display = 'block';
}

function vsInviteToGuildRoom(botId) {
    if (!vsGuildRoom) return;
    const emptyIdx = vsGuildRoom.slots.findIndex(s => s == null);
    if (emptyIdx === -1) return;
    vsGuildRoom.slots[emptyIdx] = {
        isPlayer: false,
        botId
    };
    vsOpenInviteFriendList();
    vsRenderGuildHall();
}

function vsFillRandomRoom() {
    if (!vsGuildRoom) return;
    const usedIds = vsGuildRoom.slots.filter(Boolean).map(s => s.botId).filter(Boolean);
    for (let i = 0; i < vsGuildRoom.slots.length; i++) {
        if (vsGuildRoom.slots[i]) continue;
        const pool = vsBots.filter(b => !usedIds.includes(b.id));
        if (pool.length === 0) break;
        const chosen = vsPick(pool);
        vsGuildRoom.slots[i] = {
            isPlayer: false,
            botId: chosen.id
        };
        usedIds.push(chosen.id);
    }
    vsRenderGuildHall();
}

function vsStartGuildMatch() {
    if (!vsGuildRoom || !vsGuildRoom.slots.every(Boolean)) return;
    const usedBotIds = vsGuildRoom.slots.filter(s => !s.isPlayer).map(s => s.botId);
    const enemyPool = vsBots.filter(b => !usedBotIds.includes(b.id));
    if (enemyPool.length < 5) {
        alert('Không đủ đối thủ để ghép trận, hãy thử lại sau!');
        return;
    }

    const myTeamIds = (typeof playerTeam !== 'undefined') ? playerTeam.map(c => c.id) : [];
    const allyPowerTotal = vsGuildRoom.slots.reduce((sum, s) => {
        if (s.isPlayer) return sum + vsCalcTeamPower(myTeamIds);
        const b = vsBots.find(x => x.id === s.botId);
        return sum + (b ? vsCalcTeamPower(b.teamIds) : 0);
    }, 0);
    const targetAvg = allyPowerTotal / 5;

    const sortedByCloseness = enemyPool.slice().sort((a, b) =>
        Math.abs(vsCalcTeamPower(a.teamIds) - targetAvg) - Math.abs(vsCalcTeamPower(b.teamIds) - targetAvg)
    );
    const candidatePool = sortedByCloseness.slice(0, Math.min(30, sortedByCloseness.length));
    const enemyBots = candidatePool.sort(() => Math.random() - 0.5).slice(0, 5);

    const allySeats = vsGuildRoom.slots.map(s =>
        s.isPlayer ?
        {
            side: 'ally',
            isPlayer: true,
            botId: null,
            name: vsPlayerName
        } :
        {
            side: 'ally',
            isPlayer: false,
            botId: s.botId,
            name: (vsBots.find(b => b.id === s.botId) || {}).name || '???'
        }
    );
    const enemySeats = enemyBots.map(b => ({
        side: 'enemy',
        isPlayer: false,
        botId: b.id,
        name: b.name
    }));

    vsGuildMatch = {
        allySeats,
        enemySeats,
        score: {
            ally: 0,
            enemy: 0
        },
        gameNum: 1,
        seriesPicked: new Set(),
        originalPlayerTeam: (typeof playerTeam !== 'undefined') ? playerTeam.slice() : []
    };

    closeModal('modal-guild-hall');
    vsStartDraftPhase();
}

function vsStartDraftPhase() {
    if (!vsGuildMatch) return;
    const order = [];
    for (let i = 0; i < 5; i++) {
        order.push(vsGuildMatch.allySeats[i]);
        order.push(vsGuildMatch.enemySeats[i]);
    }
    vsDraft = {
        order,
        phase: 'ban',
        turnIndex: 0,
        gameBanned: [],
        gamePickedAlly: [],
        gamePickedEnemy: []
    };
    document.getElementById('modal-draft').style.display = 'flex';
    vsUpdateDraftHeader();
    vsAdvanceDraftTurn();
}

function vsUpdateDraftHeader() {
    document.getElementById('vs-draft-title').textContent = `⚔️ CẤM / CHỌN TƯỚNG - TRẬN ${vsGuildMatch.gameNum}/5`;
    document.getElementById('vs-draft-score-ally').textContent = vsGuildMatch.score.ally;
    document.getElementById('vs-draft-score-enemy').textContent = vsGuildMatch.score.enemy;
    const bannedNames = vsDraft.gameBanned.map(id => (vsGetCharById(id) || {}).name).filter(Boolean);
    document.getElementById('vs-draft-banned-list').textContent = bannedNames.length ? bannedNames.join(', ') : '—';
    document.getElementById('vs-draft-ally-picks').innerHTML = vsDraft.gamePickedAlly.map(id => vsDraftMiniSlot(id)).join('');
    document.getElementById('vs-draft-enemy-picks').innerHTML = vsDraft.gamePickedEnemy.map(id => vsDraftMiniSlot(id)).join('');
}

function vsDraftMiniSlot(champId) {
    const c = vsGetCharById(champId);
    if (!c) return '';
    return `<div class="vs-draft-mini-slot" title="${vsEscape(c.name)}"><div style="transform:scale(0.4);">${c.content||''}</div></div>`;
}

function vsIsChampValidForBan(id) {
    return !vsDraft.gameBanned.includes(id) && !vsDraft.gamePickedAlly.includes(id) && !vsDraft.gamePickedEnemy.includes(id);
}

function vsIsChampValidForPick(id) {
    return vsIsChampValidForBan(id) && !vsGuildMatch.seriesPicked.has(id);
}

function vsRenderDraftGrid() {
    const grid = document.getElementById('vs-draft-grid');
    const pool = vsDraftPool();
    const isBanPhase = vsDraft.phase === 'ban';
    grid.innerHTML = pool.map(c => {
        const valid = isBanPhase ? vsIsChampValidForBan(c.id) : vsIsChampValidForPick(c.id);
        return `<div class="vs-draft-cell ${valid?'':'disabled'}" ${valid?`onclick="vsPlayerDraftAction('${c.id}')"`:''}>
            <div style="transform:scale(0.5); height:26px; overflow:hidden; display:flex; align-items:center; justify-content:center;">${c.content||''}</div>
            <div class="name">${vsEscape(c.name)}</div>
        </div>`;
    }).join('');
}

function vsAdvanceDraftTurn() {
    if (!vsDraft) return;
    if (vsDraft.turnIndex >= vsDraft.order.length) {
        if (vsDraft.phase === 'ban') {
            vsDraft.phase = 'pick';
            vsDraft.turnIndex = 0;
        } else {
            vsFinishDraftAndBattle();
            return;
        }
    }
    const seat = vsDraft.order[vsDraft.turnIndex];
    const actionLabel = vsDraft.phase === 'ban' ? 'ĐANG CẤM TƯỚNG' : 'ĐANG CHỌN TƯỚNG';
    document.getElementById('vs-draft-turn-text').textContent =
        `${seat.side==='ally' ? 'ĐỘI BẠN' : 'ĐỐI THỦ'} - ${seat.name}: ${actionLabel}`;
    vsRenderDraftGrid();

    if (seat.isPlayer) return; // chờ người chơi bấm chọn trong lưới tướng
    setTimeout(() => vsAiDraftAction(seat), 550);
}

function vsAiDraftAction(seat) {
    if (!vsDraft) return;
    const pool = vsDraftPool().filter(c =>
        vsDraft.phase === 'ban' ? vsIsChampValidForBan(c.id) : vsIsChampValidForPick(c.id)
    );
    if (pool.length === 0) {
        vsDraft.turnIndex++;
        vsAdvanceDraftTurn();
        return;
    }
    const sortedByPower = pool.slice().sort((a, b) => vsCharPower(b) - vsCharPower(a));
    const topSlice = sortedByPower.slice(0, Math.max(5, Math.floor(sortedByPower.length * 0.25)));
    const chosen = vsPick(topSlice);
    vsCommitDraftAction(seat, chosen.id);
}

function vsPlayerDraftAction(champId) {
    if (!vsDraft) return;
    const seat = vsDraft.order[vsDraft.turnIndex];
    if (!seat || !seat.isPlayer) return;
    const valid = vsDraft.phase === 'ban' ? vsIsChampValidForBan(champId) : vsIsChampValidForPick(champId);
    if (!valid) return;
    vsCommitDraftAction(seat, champId);
}

function vsCommitDraftAction(seat, champId) {
    if (vsDraft.phase === 'ban') {
        vsDraft.gameBanned.push(champId);
    } else {
        if (seat.side === 'ally') vsDraft.gamePickedAlly.push(champId);
        else vsDraft.gamePickedEnemy.push(champId);
        vsGuildMatch.seriesPicked.add(champId);
    }
    vsDraft.turnIndex++;
    vsUpdateDraftHeader();
    vsAdvanceDraftTurn();
}

function vsFinishDraftAndBattle() {
    document.getElementById('modal-draft').style.display = 'none';
    const allyChamps = vsDraft.gamePickedAlly.map(id => vsGetCharById(id)).filter(Boolean);
    const enemyChamps = vsDraft.gamePickedEnemy.map(id => vsGetCharById(id)).filter(Boolean);

    playerTeam = allyChamps; // tạm dùng đội hình vừa draft để tái sử dụng engine chiến đấu có sẵn
    window.vsPvpMode = true;
    start3v3Battle(false, enemyChamps);

    const titleEl = document.getElementById('battle-title');
    if (titleEl) titleEl.textContent = `🏛️ GUILD WAR - TRẬN ${vsGuildMatch.gameNum}/5`;
}

function vsHandlePvpBattleEnd(playerWon, pTeamSnapshot, eTeamSnapshot) {
    window.vsPvpMode = false;
    document.getElementById('modal-battle').style.display = 'none';

    if (playerWon) vsGuildMatch.score.ally++;
    else vsGuildMatch.score.enemy++;

    const seriesOver = vsGuildMatch.score.ally >= 3 || vsGuildMatch.score.enemy >= 3;
    const scoreText = `${vsGuildMatch.score.ally} - ${vsGuildMatch.score.enemy}`;

    if (!seriesOver) {
        setTimeout(() => {
            alert(`${playerWon ? '🏆 ĐỘI BẠN THẮNG' : '💔 ĐỘI BẠN THUA'} trận ${vsGuildMatch.gameNum}! Tỉ số hiện tại: ${scoreText}`);
            vsGuildMatch.gameNum++;
            vsStartDraftPhase();
        }, 300);
    } else {
        const guildWon = vsGuildMatch.score.ally >= 3;
        // Khôi phục đội hình gốc TRƯỚC khi lưu, tránh ghi nhầm đội hình vừa draft vào dữ liệu lưu trữ
        playerTeam = vsGuildMatch.originalPlayerTeam;
        let rewardMsg = '';
        if (guildWon) {
            const reward = vsRand(1500, 3000);
            gold += reward;
            rewardMsg = `\n💰 Đội bạn nhận được ${reward} vàng!`;
        }
        save();
        updateUI();
        setTimeout(() => {
            alert(`${guildWon ? '🎉 ĐỘI BẠN ĐÃ THẮNG GUILD WAR' : '💔 ĐỘI BẠN ĐÃ THUA GUILD WAR'} với tỉ số ${scoreText}!${rewardMsg}`);
        }, 300);
        vsGuildMatch = null;
        vsGuildRoom = null;
        vsDraft = null;
    }
}

// ===== GACHA CUTSCENE SYSTEM =====
cutsceneEnabled = true; // (biến đã khai báo ở script phía trên, dùng lại - tránh trùng let)

// Hàm toggle cutscene từ Cài Đặt
function toggleCutscene() {
    cutsceneEnabled = !cutsceneEnabled;
    const btn = document.getElementById('toggle-cutscene-btn');
    if (btn) {
        btn.textContent = cutsceneEnabled ? '🎬 CUTSCENE: BẬT' : '🎬 CUTSCENE: TẮT';
        btn.style.borderColor = cutsceneEnabled ? '#00d2d3' : '#ff4757';
        btn.style.color = cutsceneEnabled ? '#00d2d3' : '#ff4757';
    }
    localStorage.setItem('cutsceneEnabled', cutsceneEnabled ? '1' : '0');
}

// Khôi phục trạng thái từ localStorage khi load
(function initCutscene() {
    const saved = localStorage.getItem('cutsceneEnabled');
    if (saved !== null) {
        cutsceneEnabled = saved === '1';
    }
    // Cập nhật nút nếu tồn tại
    const btn = document.getElementById('toggle-cutscene-btn');
    if (btn) {
        btn.textContent = cutsceneEnabled ? '🎬 CUTSCENE: BẬT' : '🎬 CUTSCENE: TẮT';
        btn.style.borderColor = cutsceneEnabled ? '#00d2d3' : '#ff4757';
        btn.style.color = cutsceneEnabled ? '#00d2d3' : '#ff4757';
    }
})();

// Hàm lấy màu sắc theo độ hiếm cao nhất trong danh sách
function getRarityColor(ids) {
    const rarityMap = {
        'c_uncommon': '#55ff55',
        'c_rare': '#5555ff',
        'c_epic': '#a29bfe',
        'c_legendary': '#ffff55',
        'c_mythic': '#ff3333',
        'c_exclusive': '#ff0000'
    };
    const priority = ['c_exclusive', 'c_mythic', 'c_legendary', 'c_epic', 'c_rare', 'c_uncommon'];
    let highest = 'c_uncommon';
    for (let id of ids) {
        const char = rarities.find(r => r.id === id);
        if (char) {
            const idx = priority.indexOf(char.class);
            const curIdx = priority.indexOf(highest);
            if (idx < curIdx) highest = char.class;
        }
    }
    return rarityMap[highest] || '#ffffff';
}

// CUTSCENE 1: STAR SPIRAL
function showStarSpiral(rollResults) {
    return new Promise((resolve) => {
        const overlay = document.getElementById('gacha-cutscene-overlay');
        const grid = document.getElementById('starResultGrid');
        grid.innerHTML = '';

        // Xác định màu sắc dựa trên độ hiếm cao nhất
        const ids = rollResults.map(r => r.id);
        const mainColor = getRarityColor(ids);

        // Cập nhật màu cho burst flash
        const burst = document.getElementById('starBurstFlash');
        if (burst) {
            burst.style.background = `radial-gradient(circle, ${mainColor} 0%, rgba(255,255,255,0.3) 40%, transparent 80%)`;
        }

        overlay.style.display = 'flex';

        // Reset animation cho core glow
        const core = overlay.querySelector('.star-core-glow');
        if (core) {
            core.style.animation = 'none';
            void core.offsetWidth;
            core.style.animation = 'core-charge 2.4s ease-in-out infinite alternate';
        }

        // Tạo grid kết quả
        rollResults.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.style.animationDelay = (index * 0.08) + 's';
            card.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center;">
                    ${item.content}
                    <div class="${item.class}" style="font-size:9px; margin-top:4px;">${item.name}</div>
                </div>
            `;
            grid.appendChild(card);
        });

        // Sau 1.5s, hiện kết quả
        setTimeout(() => {
            grid.style.opacity = '1';
            grid.style.animation = 'result-pop 0.5s cubic-bezier(0.1, 0.8, 0.3, 1) forwards';
        }, 1500);

        // Tự đóng sau 3.5s
        setTimeout(() => {
            overlay.style.display = 'none';
            resolve();
        }, 3500);
    });
}

// CUTSCENE 2: AXE OF THE LAKE
function showAxeCutscene(rollResults) {
    return new Promise((resolve) => {
        const overlay = document.getElementById('axe-cutscene-overlay');
        const grid = document.getElementById('axeResultGrid');
        grid.innerHTML = '';
        const fairy = document.getElementById('axeFairy');
        const item = document.getElementById('axeItem');

        // Xác định màu sắc và biểu tượng rìu
        const ids = rollResults.map(r => r.id);
        const mainColor = getRarityColor(ids);
        let axeEmoji = '🪓';
        let axeColor = mainColor;

        // Chọn biểu tượng rìu theo độ hiếm
        const highest = ids.reduce((acc, id) => {
            const char = rarities.find(r => r.id === id);
            if (!char) return acc;
            const priority = ['c_exclusive', 'c_mythic', 'c_legendary', 'c_epic', 'c_rare', 'c_uncommon'];
            const idx = priority.indexOf(char.class);
            return idx < priority.indexOf(acc) ? char.class : acc;
        }, 'c_uncommon');

        switch (highest) {
            case 'c_mythic':
            case 'c_exclusive':
                axeEmoji = '🌟🪓';
                break;
            case 'c_legendary':
                axeEmoji = '🪓✨';
                break;
            case 'c_epic':
                axeEmoji = '🪓💎';
                break;
            case 'c_rare':
                axeEmoji = '🪓🔹';
                break;
            default:
                axeEmoji = '🪓';
        }

        // Cập nhật màu cho fairy glow
        fairy.style.boxShadow = `0 0 40px ${mainColor}, 0 0 80px ${mainColor}44`;
        fairy.textContent = '🧚';

        overlay.style.display = 'flex';

        // Reset trạng thái
        fairy.classList.remove('show');
        item.classList.remove('show');
        fairy.style.transform = 'translate(-50%, 0) scale(0)';
        item.style.transform = 'translateX(-50%) scale(0)';
        item.textContent = axeEmoji;

        // Hiệu ứng: Cậu bé ném rìu (sau 0.5s)
        setTimeout(() => {
            // Fairy xuất hiện (sau 1s)
            setTimeout(() => {
                fairy.classList.add('show');
                fairy.style.transform = 'translate(-50%, -20px) scale(1.2)';
                fairy.style.opacity = '1';

                // Rìu xuất hiện (sau 0.6s)
                setTimeout(() => {
                    item.classList.add('show');
                    item.style.transform = 'translateX(-50%) scale(1.2)';
                    item.style.opacity = '1';
                }, 600);
            }, 1000);
        }, 500);

        // Tạo grid kết quả
        rollResults.forEach((itemData, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.style.animationDelay = (index * 0.08) + 's';
            card.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center;">
                    ${itemData.content}
                    <div class="${itemData.class}" style="font-size:9px; margin-top:4px;">${itemData.name}</div>
                </div>
            `;
            grid.appendChild(card);
        });

        // Hiện grid kết quả sau 2.2s
        setTimeout(() => {
            grid.style.opacity = '1';
            grid.style.animation = 'result-pop 0.5s cubic-bezier(0.1, 0.8, 0.3, 1) forwards';
        }, 2200);

        // Tự đóng sau 4s
        setTimeout(() => {
            overlay.style.display = 'none';
            resolve();
        }, 4000);
    });
}

let _rollBusy = false;
async function rollWithCutscene(times) {
    if (!cutsceneEnabled || times !== 10) { originalRoll(times); return; }
    if (_rollBusy) return;
    const cost = 350;
    if (gold < cost) return alert("Không đủ vàng!");
    _rollBusy = true;
    gold -= cost;

    let results = [];
    try {
        for (let i = 0; i < 10; i++) results.push(doRoll());
    } catch (e) {
        console.error("Lỗi roll x10:", e);
        gold += cost;
        updateUI();
        _rollBusy = false;
        return;
    }
    updateUI();
    save();

    try {
        ['starResultGrid', 'axeResultGrid'].forEach(id => {
            const g = document.getElementById(id);
            if (g) { g.style.animation = 'none'; g.style.opacity = '0'; }
        });
        const burst = document.getElementById('starBurstFlash');
        if (burst) {
            burst.style.animation = 'none';
            void burst.offsetWidth;
            burst.style.animation = 'burst-flash 0.8s ease-out forwards';
        }
        if (Math.random() < 0.5) await showStarSpiral(results);
        else await showAxeCutscene(results);
    } catch (e) {
        console.error("Lỗi cutscene:", e);
        ['gacha-cutscene-overlay', 'axe-cutscene-overlay'].forEach(id => {
            const o = document.getElementById(id);
            if (o) o.style.display = 'none';
        });
    }

    const grid = document.getElementById('grid-results');
    grid.innerHTML = "";
    results.forEach(res => {
        grid.innerHTML += `<div class="card" style="display:flex; flex-direction:column; align-items:center">${res.content}<div class="${res.class}" style="font-size:9px; margin-top:5px">${res.name}</div></div>`;
    });
    document.getElementById('modal-x10').style.display = 'flex';
    _rollBusy = false;
}

// Ghi đè hàm roll ban đầu (giữ nguyên roll x1, roll x10 gọi cutscene)
const originalRoll = roll;
roll = function(times) {
    if (times === 10) {
        rollWithCutscene(times);
    } else {
        originalRoll(times);
    }
};
