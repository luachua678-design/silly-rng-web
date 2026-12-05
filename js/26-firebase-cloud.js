/* =========================================================================
 * 26-firebase-cloud.js — Silly RNG Unified Server (Real Firebase + Bot Server)
 * - Gắn trực tiếp vào Server Ảo gốc của game (#modal-friends, #modal-guild-hall, #modal-profile-name)
 * - Hỗ trợ song song Người chơi thật (Firebase) + Bot Server trong cùng 1 giao diện
 * - Cloud Save: Username/Password + Google Native Auth & Firestore sync
 * - Real 5v5 PvP Arena: Đấu đội hình thật với cả Người chơi thật & Bot Server
 * ========================================================================= */
(function () {
  'use strict';

  var FIREBASE_CFG = {
  "apiKey": "AIzaSyCS_f4g73Zb7ZDNV1piatPQGdO33d3pUec",
  "authDomain": "data-orb-pbcxw.firebaseapp.com",
  "projectId": "data-orb-pbcxw",
  "storageBucket": "data-orb-pbcxw.firebasestorage.app",
  "messagingSenderId": "337916627603",
  "appId": "1:337916627603:web:52cd9874fdd02f66addb66",
  "firestoreDatabaseId": "ai-studio-sillyrngmobileop-5cc20ddc-9210-4566-a119-e2e10873ead2"
};
  var SDK_VER = '10.14.1';
  var isInIframe = false;
  try { isInIframe = window.self !== window.top; } catch (e) { isInIframe = true; }

  function collectLocalSaveMap() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('__srng_cloud_') === 0) continue;
        var v = localStorage.getItem(k);
        if (typeof v === 'string') out[k] = v;
      }
    } catch (e) {}
    return out;
  }

  function applyLocalSaveMap(map) {
    if (!map || typeof map !== 'object') return 0;
    var count = 0;
    try {
      var keys = Object.keys(map);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = map[k];
        if (typeof v === 'string') {
          localStorage.setItem(k, v);
          count++;
        }
      }
    } catch (e) {}
    return count;
  }

  // Workbench emulator postMessage bridge
  window.addEventListener('message', function (ev) {
    if (!ev || !ev.data) return;
    if (ev.data.type === 'SRNG_REQ_SAVE_SNAPSHOT') {
      try {
        window.parent.postMessage({
          type: 'SRNG_SAVE_SNAPSHOT',
          payload: collectLocalSaveMap()
        }, '*');
      } catch (e) {}
    } else if (ev.data.type === 'SRNG_APPLY_SAVE_SNAPSHOT' && ev.data.payload) {
      var applied = applyLocalSaveMap(ev.data.payload);
      try {
        window.parent.postMessage({
          type: 'SRNG_SAVE_APPLIED',
          payload: { count: applied }
        }, '*');
      } catch (e) {}
      if (applied > 0) {
        setTimeout(function () { window.location.reload(); }, 180);
      }
    }
  });

  if (isInIframe) return;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugifyNickname(raw) {
    var base = String(raw || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return base.slice(0, 32);
  }

  function safeParseJson(str) {
    if (typeof str !== 'string') return null;
    try { return JSON.parse(str); } catch (e) { return null; }
  }

  function pairKey(a, b) {
    return a < b ? a + '__' + b : b + '__' + a;
  }

  function q(root, ref) {
    return root ? root.querySelector('[data-ref="' + ref + '"]') : null;
  }

  function getGlobalOrLexical(name) {
    if (window[name] !== undefined) return window[name];
    try {
      if (name === 'rarities' && typeof rarities !== 'undefined') return rarities;
      if (name === 'CHARACTERS' && typeof CHARACTERS !== 'undefined') return CHARACTERS;
      if (name === 'playerTeam' && typeof playerTeam !== 'undefined') return playerTeam;
      if (name === 'team' && typeof team !== 'undefined') return team;
      if (name === 'currentTeam' && typeof currentTeam !== 'undefined') return currentTeam;
      if (name === 'myTeam' && typeof myTeam !== 'undefined') return myTeam;
      if (name === 'lbData' && typeof lbData !== 'undefined') return lbData;
      if (name === 'equippedQuirks' && typeof equippedQuirks !== 'undefined') return equippedQuirks;
      if (name === 'dupeCounts' && typeof dupeCounts !== 'undefined') return dupeCounts;
      if (name === 'level' && typeof level !== 'undefined') return level;
      if (name === 'rankStars' && typeof rankStars !== 'undefined') return rankStars;
      if (name === 'gold' && typeof gold !== 'undefined') return gold;
      if (name === 'vsPlayerName' && typeof vsPlayerName !== 'undefined') return vsPlayerName;
      if (name === 'vsBots' && typeof vsBots !== 'undefined') return vsBots;
      if (name === 'vsGetCharById' && typeof vsGetCharById !== 'undefined') return vsGetCharById;
      if (name === 'lbBonus' && typeof lbBonus !== 'undefined') return lbBonus;
      if (name === 'affGiftStats' && typeof affGiftStats !== 'undefined') return affGiftStats;
      if (name === 'getRankInfo' && typeof getRankInfo !== 'undefined') return getRankInfo;
      if (name === 'start3v3Battle' && typeof start3v3Battle !== 'undefined') return start3v3Battle;
    } catch (e) {}
    return undefined;
  }

  function findCharMeta(idOrName) {
    var getById = getGlobalOrLexical('vsGetCharById');
    if (typeof getById === 'function' && idOrName) {
      try {
        var found = getById(idOrName);
        if (found) return found;
      } catch (e) {}
    }
    var list = getGlobalOrLexical('rarities') || getGlobalOrLexical('CHARACTERS') || window.CHARS || [];
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c) continue;
        if (c.id === idOrName || c.name === idOrName || c.key === idOrName) return c;
      }
    }
    return null;
  }

  function readNativePlayerName() {
    try {
      var lexicalName = getGlobalOrLexical('vsPlayerName');
      if (typeof lexicalName === 'string' && lexicalName.trim().length >= 2 && lexicalName.trim() !== 'Người chơi') {
        return lexicalName.trim().slice(0, 32);
      }
      var kList = ['vsPlayerName', 'vs_player_name', 'playerName', 'nickname'];
      for (var i = 0; i < kList.length; i++) {
        var val = localStorage.getItem(kList[i]);
        if (val && val.trim().length >= 2 && val.trim() !== 'Người chơi') return val.trim().slice(0, 32);
      }
    } catch (e) {}
    return '';
  }

  function readGameTeamSnapshot() {
    var rawTeam = null;
    var globalCandidates = [
      getGlobalOrLexical('playerTeam'),
      getGlobalOrLexical('currentTeam'),
      getGlobalOrLexical('team'),
      getGlobalOrLexical('myTeam'),
      window.selectedTeam
    ];
    for (var g = 0; g < globalCandidates.length; g++) {
      if (Array.isArray(globalCandidates[g]) && globalCandidates[g].length > 0) {
        rawTeam = globalCandidates[g];
        break;
      }
    }

    if (!rawTeam) {
      var lsKeys = ['playerTeam', 'team', 'currentTeam', 'myTeam', 'selectedTeam', 'silly_rng_team', 'party', 'lineup'];
      for (var k = 0; k < lsKeys.length; k++) {
        var parsed = safeParseJson(localStorage.getItem(lsKeys[k]));
        if (Array.isArray(parsed) && parsed.length > 0) {
          rawTeam = parsed;
          break;
        }
      }
    }

    if (!rawTeam) {
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (!key || key.indexOf('__srng') === 0) continue;
          var obj = safeParseJson(localStorage.getItem(key));
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            var cand = obj.playerTeam || obj.team || obj.currentTeam || obj.myTeam || obj.equippedTeam || obj.squad || obj.party || obj.lineup;
            if (Array.isArray(cand) && cand.length > 0) {
              rawTeam = cand;
              break;
            }
          }
        }
      } catch (e) {}
    }

    var lbMap = getGlobalOrLexical('lbData') || safeParseJson(localStorage.getItem('lb_data')) || safeParseJson(localStorage.getItem('limitBreak')) || {};
    var quirkMap = getGlobalOrLexical('equippedQuirks') || safeParseJson(localStorage.getItem('equippedQuirks')) || safeParseJson(localStorage.getItem('quirks')) || {};
    var dupeMap = getGlobalOrLexical('dupeCounts') || safeParseJson(localStorage.getItem('dupeCounts')) || {};
    var lbBonusFn = getGlobalOrLexical('lbBonus');
    var affGiftFn = getGlobalOrLexical('affGiftStats');

    var units = [];
    if (Array.isArray(rawTeam)) {
      for (var u = 0; u < rawTeam.length && units.length < 5; u++) {
        var entry = rawTeam[u];
        if (!entry) continue;
        var id = typeof entry === 'string' ? entry : String(entry.id || entry.charId || entry.name || ('unit_' + u));
        var meta = findCharMeta(id) || (typeof entry === 'object' ? entry : {});
        var name = String((meta && meta.name) || (entry && entry.name) || id).slice(0, 60);
        var rarity = String((meta && meta.rarity) || (entry && entry.rarity) || 'Rare').slice(0, 32);
        var baseAtk = Math.max(10, Number((entry && entry.atk) || (meta && meta.atk) || 120) || 120);
        var baseHp = Math.max(50, Number((entry && entry.hp) || (meta && meta.hp) || 680) || 680);

        var lbExtra = 0;
        if (typeof lbBonusFn === 'function') {
          try { lbExtra = Number(lbBonusFn(id)) || 0; } catch (e) {}
        }
        var stars = 0;
        if (lbMap && lbMap[id] != null) stars = Number(lbMap[id]) || 0;
        else if (entry && entry.stars != null) stars = Number(entry.stars) || 0;
        else if (lbExtra > 0) stars = Math.round(lbExtra / 0.1);
        stars = Math.min(20, Math.max(0, Math.floor(stars)));

        var dupeCount = Number(dupeMap && dupeMap[id]) || 0;
        var dupeBonus = 1 + dupeCount * 0.01 + (lbExtra > 0 ? lbExtra : stars * 0.12);

        var qAtk = 0;
        var qHp = 0;
        var qEntry = quirkMap && quirkMap[id];
        if (qEntry && typeof qEntry === 'object') {
          if (typeof qEntry.type === 'string' && qEntry.bonus != null) {
            var pctVal = Math.round((Number(qEntry.bonus) || 0) * 100);
            if (qEntry.type === 'atk') qAtk = pctVal;
            else if (qEntry.type === 'hp') qHp = pctVal;
          } else {
            qAtk = Number(qEntry.atkPct || qEntry.atk || 0) || 0;
            qHp = Number(qEntry.hpPct || qEntry.hp || 0) || 0;
          }
          qAtk = Math.min(5000, Math.max(0, Math.round(qAtk)));
          qHp = Math.min(5000, Math.max(0, Math.round(qHp)));
        }

        var affAtk = 0;
        var affHp = 0;
        if (typeof affGiftFn === 'function') {
          try {
            var aff = affGiftFn(id);
            if (aff) {
              affAtk = Number(aff.atk) || 0;
              affHp = Number(aff.hp) || 0;
            }
          } catch (e) {}
        }

        var finalAtk = Math.floor(baseAtk * dupeBonus * (1 + qAtk / 100)) + affAtk;
        var finalHp = Math.floor(baseHp * dupeBonus * (1 + qHp / 100)) + affHp;

        var passiveText = String((meta && (meta.skillName || meta.passiveName || meta.passive)) || '').replace(/<[^>]*>/g, '').trim();
        var skillName = passiveText ? passiveText.slice(0, 48) : (rarity + ' Burst');
        var color = String((meta && meta.color) || (entry && entry.color) || '#38bdf8').slice(0, 32);

        units.push({
          id: (id || ('unit_' + u)).slice(0, 64),
          name: (name || id || 'Hero').slice(0, 60),
          rarity: (rarity || 'Rare').slice(0, 32),
          atk: Math.max(0, Math.min(1000000000, Math.round(finalAtk) || 0)),
          hp: Math.max(1, Math.min(10000000000, Math.round(finalHp) || 100)),
          stars: Math.max(0, Math.min(20, Math.floor(stars) || 0)),
          quirkAtk: Math.max(0, Math.min(5000, Math.round(qAtk) || 0)),
          quirkHp: Math.max(0, Math.min(5000, Math.round(qHp) || 0)),
          color: (color || '#38bdf8').slice(0, 32),
          skillName: (skillName || 'Chiến Kỹ').slice(0, 64)
        });
      }
    }

    if (units.length === 0) {
      var slotEls = document.querySelectorAll('#current-team-slots > *');
      for (var s = 0; s < slotEls.length && units.length < 5; s++) {
        var txt = (slotEls[s].textContent || '').trim();
        if (!txt || /trống|empty/i.test(txt)) continue;
        var cleanName = txt.split('\n')[0].trim().slice(0, 60);
        if (!cleanName) continue;
        var domMeta = findCharMeta(cleanName);
        var domId = ((domMeta && domMeta.id) || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_')).slice(0, 64);
        if (!domId) domId = 'unit_' + s;
        units.push({
          id: domId,
          name: cleanName,
          rarity: String((domMeta && domMeta.rarity) || 'Fighter').slice(0, 32) || 'Fighter',
          atk: Math.max(0, Math.min(1000000000, Number(domMeta && domMeta.atk) || 180)),
          hp: Math.max(1, Math.min(10000000000, Number(domMeta && domMeta.hp) || 950)),
          stars: 0,
          quirkAtk: 0,
          quirkHp: 0,
          color: String((domMeta && domMeta.color) || '#38bdf8').slice(0, 32),
          skillName: String((domMeta && domMeta.skillName) || 'Chiến Kỹ').slice(0, 64)
        });
      }
    }

    var lvLex = getGlobalOrLexical('level');
    var lvEl = document.getElementById('level-display');
    var playerLevel = Math.min(1000000, Math.max(1, Math.floor(Number(lvLex || (lvEl && lvEl.textContent) || localStorage.getItem('level') || 1) || 1)));

    var rankFn = getGlobalOrLexical('getRankInfo');
    var rStarsLex = getGlobalOrLexical('rankStars');
    var rankFromFn = '';
    if (typeof rankFn === 'function' && rStarsLex != null) {
      try {
        var rInfo = rankFn(rStarsLex);
        if (rInfo && rInfo.name) rankFromFn = rInfo.name;
      } catch (e) {}
    }
    var rankEl = document.getElementById('rank-name');
    var rankName = String(rankFromFn || (rankEl && rankEl.textContent) || localStorage.getItem('rankName') || 'Dũng Sĩ 1').trim().slice(0, 40) || 'Dũng Sĩ 1';

    var powerEl = document.getElementById('vs-player-power-value');
    var domPower = powerEl ? Number(String(powerEl.textContent || '').replace(/[^0-9]/g, '')) : 0;
    var calcPower = 0;
    for (var j = 0; j < units.length; j++) {
      calcPower += Math.round(units[j].atk * 1.4 + units[j].hp * 0.25);
    }
    var power = Math.min(1000000000000, Math.max(domPower || 0, calcPower));

    return {
      playerLevel: playerLevel,
      rankName: rankName,
      power: power,
      teamSnapshot: units
    };
  }

  var SYNTHETIC_DOMAIN = '@player.sillyrng.app';
  var USERNAME_RE = /^[a-z0-9_-]{3,24}$/;

  function normalizeUsername(raw) {
    return String(raw || '').trim().toLowerCase();
  }

  function validateUsername(raw) {
    var u = normalizeUsername(raw);
    if (!USERNAME_RE.test(u)) {
      return 'Tên đăng nhập chỉ dùng 3-24 ký tự chữ thường không dấu (a-z), số (0-9), _ hoặc -.';
    }
    return null;
  }

  function isPasswordUser(u) {
    if (!u) return false;
    if (u.email && String(u.email).indexOf(SYNTHETIC_DOMAIN) !== -1) return true;
    var pd = u.providerData || [];
    for (var i = 0; i < pd.length; i++) {
      if (pd[i] && pd[i].providerId === 'password') return true;
    }
    return false;
  }

  function getUserDisplayLabel(u) {
    if (!u) return readNativePlayerName() || 'Bạn';
    if (u.displayName) return u.displayName;
    if (u.email && String(u.email).indexOf(SYNTHETIC_DOMAIN) !== -1) {
      return String(u.email).replace(SYNTHETIC_DOMAIN, '');
    }
    return u.email || 'Player';
  }

  function translateAuthErr(e) {
    var code = e && e.code ? String(e.code) : '';
    var msg = e && e.message ? String(e.message) : String(e || '');
    if (code === 'auth/operation-not-allowed' || msg.indexOf('operation-not-allowed') !== -1) {
      return 'Chủ game cần bật "Email/Password" trong Firebase Console -> Authentication -> Sign-in method để kích hoạt Tài khoản riêng.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Tên đăng nhập này đã có người dùng. Hãy chọn tên khác hoặc chuyển sang tab Đăng nhập.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Sai tên đăng nhập hoặc mật khẩu.';
    }
    if (code === 'auth/weak-password') {
      return 'Mật khẩu quá yếu (cần ít nhất 6 ký tự).';
    }
    if (code === 'auth/too-many-requests') {
      return 'Thao tác quá liên tục. Vui lòng đợi khoảng 30 giây rồi thử lại.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Lỗi mạng khi kết nối máy chủ. Hãy kiểm tra Wi-Fi/4G.';
    }
    if (code === 'auth/unauthorized-domain' || msg.indexOf('unauthorized-domain') !== -1) {
      return 'Domain ' + window.location.hostname + ' chưa được thêm vào Authorized domains trong Firebase Console.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Trình duyệt đang chặn popup Google. Hãy cho phép popup hoặc đăng nhập bằng Tên + Mật khẩu bên trên.';
    }
    if (code === 'auth/requires-recent-login') {
      return 'Phiên đăng nhập đã cũ. Hãy đăng xuất rồi đăng nhập lại trước khi đổi mật khẩu.';
    }
    return msg || 'Xác thực thất bại.';
  }

  // =========================================================================
  // HYBRID BOT SERVER ENGINE (Chạy chung trong Server Ảo, không ghi Firestore)
  // =========================================================================
  var SERVER_BOTS_META = [
    { uid: 'bot_kaito', nickname: 'Kaito_VN', playerLevel: 38, tier: 'starter', guildId: 'botg_thienha', guildName: 'Thiên Hà', guildTag: 'TH', greet: 'Chào bạn mới! Giao hữu 1 trận khởi động không?' },
    { uid: 'bot_luna', nickname: 'LunaStar', playerLevel: 52, tier: 'starter', guildId: 'botg_binhminh', guildName: 'Bình Minh', guildTag: 'BM', greet: 'Hôm nay roll có ra hàng hiếm không bạn ơi ✨' },
    { uid: 'bot_minh_vip', nickname: 'MinhGacha99', playerLevel: 76, tier: 'mid', guildId: 'botg_thienha', guildName: 'Thiên Hà', guildTag: 'TH', greet: 'Mới nâng thêm sao cho đội hình, vào test thử sức đi!' },
    { uid: 'bot_sakura', nickname: 'SakuraBlossom', playerLevel: 95, tier: 'mid', guildId: 'botg_binhminh', guildName: 'Bình Minh', guildTag: 'BM', greet: 'Chào đồng đạo! Hội mình lúc nào cũng sẵn sàng giao lưu 🌸' },
    { uid: 'bot_akira', nickname: 'AkiraZero', playerLevel: 118, tier: 'mid', guildId: 'botg_haclong', guildName: 'Hắc Long', guildTag: 'HL', greet: 'Đội hình của bạn xếp 5 tướng đủ chưa? Solo nhẹ phát nhé!' },
    { uid: 'bot_satoru', nickname: 'Satoru_Gojo', playerLevel: 145, tier: 'high', guildId: 'botg_haclong', guildName: 'Hắc Long', guildTag: 'HL', greet: 'Lãnh địa đã mở, qua tab Đấu PvP thử chiêu đi!' },
    { uid: 'bot_baolong', nickname: 'BaoLong_Pro', playerLevel: 172, tier: 'high', guildId: 'botg_thienha', guildName: 'Thiên Hà', guildTag: 'TH', greet: 'Cày Quirk lên cao rồi hẵng khiêu chiến mình nhé 🔥' },
    { uid: 'bot_yuki', nickname: 'YukiChan', playerLevel: 198, tier: 'high', guildId: 'botg_binhminh', guildName: 'Bình Minh', guildTag: 'BM', greet: 'Tuyển mình vào Hội Quán là chat hội vui hẳn luôn đó!' },
    { uid: 'bot_zenith', nickname: 'ZenithKing', playerLevel: 235, tier: 'boss', guildId: 'botg_haclong', guildName: 'Hắc Long', guildTag: 'HL', greet: 'Đỉnh cao server đây, thắng được team này mới đáng nể!' },
    { uid: 'bot_phantom', nickname: 'PhantomBoss', playerLevel: 270, tier: 'boss', guildId: 'botg_haclong', guildName: 'Hắc Long', guildTag: 'HL', greet: 'Boss ẩn của Server Bot đã sẵn sàng tiếp chiêu 👑' }
  ];

  var BOT_GUILDS_META = [
    { guildId: 'botg_thienha', tag: 'TH', name: 'Thiên Hà', leaderUid: 'bot_baolong', leaderName: 'BaoLong_Pro', desc: 'Hội Bot giao hữu nhẹ nhàng, phù hợp người mới & tầm trung.' },
    { guildId: 'botg_binhminh', tag: 'BM', name: 'Bình Minh', leaderUid: 'bot_yuki', leaderName: 'YukiChan', desc: 'Hội Bot cân bằng giữa sát thương và hồi phục.' },
    { guildId: 'botg_haclong', tag: 'HL', name: 'Hắc Long', leaderUid: 'bot_phantom', leaderName: 'PhantomBoss', desc: 'Hội Bot cấp cao chuyên thử thách đội hình mạnh.' }
  ];

  var FALLBACK_BOT_HEROES = [
    { id: 'bh_1', name: 'Shadow Blade', rarity: 'Epic', atk: 320, hp: 1650, color: '#a855f7', skillName: 'Ảnh Trảm' },
    { id: 'bh_2', name: 'Crimson Valkyrie', rarity: 'Mythic', atk: 540, hp: 2800, color: '#f43f5e', skillName: 'Huyết Hoa Nở' },
    { id: 'bh_3', name: 'Azure Sage', rarity: 'Legendary', atk: 420, hp: 2250, color: '#38bdf8', skillName: 'Thủy Long Ấn' },
    { id: 'bh_4', name: 'Solar Paladin', rarity: 'Mythic', atk: 480, hp: 3400, color: '#fbbf24', skillName: 'Thánh Quang Giáp' },
    { id: 'bh_5', name: 'Void Reaver', rarity: 'Secret', atk: 760, hp: 3900, color: '#ec4899', skillName: 'Hư Vô Phá Toái' },
    { id: 'bh_6', name: 'Frost Archer', rarity: 'Rare', atk: 240, hp: 1200, color: '#22d3ee', skillName: 'Mưa Tên Băng' },
    { id: 'bh_7', name: 'Storm Ronin', rarity: 'Legendary', atk: 460, hp: 2100, color: '#60a5fa', skillName: 'Lôi Kiếm Nhất Kích' },
    { id: 'bh_8', name: 'Emerald Cleric', rarity: 'Epic', atk: 270, hp: 1950, color: '#10b981', skillName: 'Thiên Nhiên Chữa Lành' }
  ];

  function isBotUid(uid) {
    return typeof uid === 'string' && uid.indexOf('bot_') === 0;
  }

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function getServerBotsMeta() {
    var list = SERVER_BOTS_META.slice();
    try {
      var nativeBots = window.botPlayers || window.FAKE_PLAYERS || window.SERVER_BOTS;
      if (Array.isArray(nativeBots)) {
        for (var i = 0; i < nativeBots.length && i < 6; i++) {
          var nb = nativeBots[i];
          var nbName = String((nb && (nb.name || nb.nickname)) || '').trim();
          if (!nbName) continue;
          var nbUid = 'bot_native_' + slugifyNickname(nbName);
          var exists = false;
          for (var j = 0; j < list.length; j++) {
            if (list[j].uid === nbUid || list[j].nickname.toLowerCase() === nbName.toLowerCase()) { exists = true; break; }
          }
          if (!exists) {
            list.push({
              uid: nbUid,
              nickname: nbName.slice(0, 32),
              playerLevel: Math.max(15, Number((nb && (nb.level || nb.lv)) || (40 + i * 22)) || 50),
              tier: i < 2 ? 'starter' : (i < 4 ? 'mid' : 'high'),
              guildId: 'botg_thienha',
              guildName: 'Thiên Hà',
              guildTag: 'TH',
              greet: 'Chào bạn! Mình là ' + nbName + ', đấu giao hữu 5v5 nhé!'
            });
          }
        }
      }
    } catch (e) {}
    return list;
  }

  function findBotMeta(botUid) {
    var all = getServerBotsMeta();
    for (var i = 0; i < all.length; i++) {
      if (all[i].uid === botUid) return all[i];
    }
    return null;
  }

  function buildBotProfile(botMeta) {
    if (!botMeta) return null;
    var poolRaw = getGlobalOrLexical('rarities') || getGlobalOrLexical('CHARACTERS') || window.CHARS || [];
    var pool = [];
    if (Array.isArray(poolRaw) && poolRaw.length > 0) {
      for (var p = 0; p < poolRaw.length; p++) {
        var c = poolRaw[p];
        if (!c || !c.name) continue;
        pool.push({
          id: String(c.id || c.key || c.name),
          name: String(c.name),
          rarity: String(c.rarity || 'Rare'),
          atk: Math.max(40, Number(c.atk) || 180),
          hp: Math.max(200, Number(c.hp) || 900),
          color: String(c.color || '#38bdf8'),
          skillName: String(c.skillName || c.passiveName || c.passive || 'Chiến Kỹ').replace(/<[^>]*>/g, '').trim() || 'Chiến Kỹ'
        });
      }
    }
    if (pool.length < 5) pool = FALLBACK_BOT_HEROES.slice();

    pool.sort(function (a, b) {
      return (a.atk * 1.4 + a.hp * 0.25) - (b.atk * 1.4 + b.hp * 0.25);
    });

    var tierCfg = {
      starter: { minIdxRatio: 0.0, maxIdxRatio: 0.45, statMult: 0.9, stars: 1, quirk: 10 },
      mid:     { minIdxRatio: 0.25, maxIdxRatio: 0.72, statMult: 1.25, stars: 3, quirk: 25 },
      high:    { minIdxRatio: 0.50, maxIdxRatio: 0.92, statMult: 1.65, stars: 6, quirk: 55 },
      boss:    { minIdxRatio: 0.70, maxIdxRatio: 1.00, statMult: 2.15, stars: 10, quirk: 95 }
    }[botMeta.tier] || { minIdxRatio: 0.2, maxIdxRatio: 0.7, statMult: 1.1, stars: 2, quirk: 20 };

    var startIdx = Math.floor(pool.length * tierCfg.minIdxRatio);
    var endIdx = Math.max(startIdx + 1, Math.ceil(pool.length * tierCfg.maxIdxRatio));
    var slicePool = pool.slice(startIdx, endIdx);
    if (slicePool.length < 5) slicePool = pool;

    var seed = hashSeed(botMeta.uid);
    var units = [];
    var used = {};
    for (var u = 0; u < 5; u++) {
      var pickIdx = (seed + u * 7 + u * u) % slicePool.length;
      var tries = 0;
      while (used[pickIdx] && tries < slicePool.length) {
        pickIdx = (pickIdx + 1) % slicePool.length;
        tries++;
      }
      used[pickIdx] = true;
      var base = slicePool[pickIdx];
      var stars = Math.min(20, tierCfg.stars + ((seed + u) % 3));
      var qAtk = tierCfg.quirk + ((seed + u * 5) % 20);
      var qHp = tierCfg.quirk + ((seed + u * 3) % 20);
      var starMult = 1 + stars * 0.12;
      var finalAtk = Math.round(base.atk * tierCfg.statMult * starMult * (1 + qAtk / 100));
      var finalHp = Math.round(base.hp * tierCfg.statMult * starMult * (1 + qHp / 100));
      units.push({
        id: base.id.slice(0, 64),
        name: base.name.slice(0, 60),
        rarity: base.rarity.slice(0, 32),
        atk: Math.max(20, finalAtk),
        hp: Math.max(120, finalHp),
        stars: stars,
        quirkAtk: qAtk,
        quirkHp: qHp,
        color: base.color.slice(0, 32),
        skillName: base.skillName.slice(0, 48)
      });
    }

    var totalPow = 0;
    for (var j = 0; j < units.length; j++) {
      totalPow += Math.round(units[j].atk * 1.4 + units[j].hp * 0.25);
    }

    return {
      uid: botMeta.uid,
      isBot: true,
      nickname: botMeta.nickname,
      nicknameLower: botMeta.nickname.toLowerCase(),
      playerLevel: botMeta.playerLevel,
      rankName: botMeta.tier === 'boss' ? 'Huyền Thoại' : (botMeta.tier === 'high' ? 'Cao Thủ' : (botMeta.tier === 'mid' ? 'Tinh Anh' : 'Dũng Sĩ')),
      power: totalPow,
      guildId: botMeta.guildId,
      guildName: botMeta.guildName,
      guildTag: botMeta.guildTag,
      greet: botMeta.greet,
      teamSnapshot: units
    };
  }

  function getBotProfile(botUid) {
    return buildBotProfile(findBotMeta(botUid));
  }

  function getBotStoreKey(uid) {
    return '__srng_cloud_bots_v1_' + String(uid || 'guest');
  }

  function loadBotStore(uid) {
    var safeUid = String(uid || 'guest');
    var fallback = {
      seeded: true,
      botFriends: ['bot_kaito', 'bot_luna'],
      guildBotsByGuildId: {},
      botGuildMessages: {},
      botDms: {},
      botPvpMatches: []
    };
    var parsed = safeParseJson(localStorage.getItem(getBotStoreKey(safeUid)));
    if (!parsed || typeof parsed !== 'object') {
      saveBotStore(safeUid, fallback);
      return fallback;
    }
    if (!Array.isArray(parsed.botFriends)) parsed.botFriends = [];
    if (!parsed.guildBotsByGuildId || typeof parsed.guildBotsByGuildId !== 'object') parsed.guildBotsByGuildId = {};
    if (!parsed.botGuildMessages || typeof parsed.botGuildMessages !== 'object') parsed.botGuildMessages = {};
    if (!parsed.botDms || typeof parsed.botDms !== 'object') parsed.botDms = {};
    if (!Array.isArray(parsed.botPvpMatches)) parsed.botPvpMatches = [];
    return parsed;
  }

  function saveBotStore(uid, store) {
    if (!store) return;
    try { localStorage.setItem(getBotStoreKey(uid || 'guest'), JSON.stringify(store)); } catch (e) {}
  }

  function generateBotReplyText(botName, userText, inGuild) {
    var t = String(userText || '').toLowerCase();
    if (/pvp|đấu|solo|chiến|thách|đánh/i.test(t)) {
      return 'Ok luôn bạn ơi! Bấm nút ⚔️ Đấu ngay cạnh tên ' + botName + ' hoặc qua mục Đấu PvP để vào trận 5v5 nhé!';
    }
    if (/roll|quay|gacha|rate|megumi|nhân vật|tướng|hiếm/i.test(t)) {
      return 'Chúc bạn roll phát nổ luôn hàng hiếm nha 🍀 Nhớ vào Hồ Sơ bấm Cập nhật đội hình để đi PvP cho lực!';
    }
    if (/hội|guild|bang|mời/i.test(t)) {
      return inGuild
        ? 'Anh em trong hội cứ tích cực giao hữu & tuyển thêm đồng đội nhé! 🏛️'
        : 'Nếu bạn lập Hội Quán rồi thì bấm "Mời hội" hoặc "Tuyển Bot hỗ trợ" là mình vào ngay!';
    }
    if (/chào|hello|hi|hey|alo/i.test(t)) {
      return 'Chào bạn! Hôm nay cày lực chiến tới đâu rồi? Cần test đội hình thì ới ' + botName + ' nhé!';
    }
    var pool = [
      'Chuẩn luôn bạn ơi 👍 Khi nào rảnh làm vài ván giao hữu 5v5 kiểm tra đội hình nha!',
      'Đội hình bên mình vừa chỉnh lại Quirk, tự tin tiếp chiêu mọi lúc luôn 🔥',
      'Vừa đi săn boss xong, qua xem lực chiến của mình trong tab Đấu PvP thử đi!',
      'Hay đấy! Có thêm người chơi thật vào hội nữa là server đông vui hết sảy 🌐'
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  var cloudApi = null;
  var currentUser = null;
  var redirectChecked = false;

  function getActiveUid() {
    return currentUser ? currentUser.uid : 'guest';
  }

  var state = {
    tab: 'profile', // Fallback sheet tab
    friendsTab: 'friends', // 'friends' | 'chat' | 'pvp' | 'legacy' inside #modal-friends
    guildTab: 'guild', // 'guild' | 'chat' | 'legacy' inside #modal-guild-hall
    inlineAuthOpen: false,
    authMode: 'login',
    authUsername: '',
    authPassword: '',
    authShowPw: false,
    authBusy: false,
    authError: '',
    searchQuery: '',
    guildNameInput: '',
    guildTagInput: '',
    guildInvNickInput: '',
    myProfile: null,
    friends: [],
    pendingIncoming: [],
    pendingOutgoing: [],
    searchResults: [],
    onlineRealPlayers: [],
    onlineScanBusy: false,
    lastOnlineScanAt: 0,
    guild: null,
    guildMembers: [],
    guildInvites: [],
    guildMessages: [],
    directChats: [],
    activeChatPartner: null,
    directMessages: [],
    pvpMatches: [],
    botStore: loadBotStore('guest'),
    unreadCount: 0
  };

  var unsubs = [];
  var activeDmUnsub = null;
  var activeGuildUnsubs = [];

  function clearAllListeners() {
    while (unsubs.length) {
      try { unsubs.pop()(); } catch (e) {}
    }
    if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
    clearGuildListeners();
  }

  function clearGuildListeners() {
    while (activeGuildUnsubs.length) {
      try { activeGuildUnsubs.pop()(); } catch (e) {}
    }
  }

  async function ensureFirebase() {
    if (cloudApi) return cloudApi;
    var base = 'https://www.gstatic.com/firebasejs/' + SDK_VER + '/';
    var appMod = await import(base + 'firebase-app.js');
    var authMod = await import(base + 'firebase-auth.js');
    var fsMod = await import(base + 'firebase-firestore.js');

    var fbApp = appMod.initializeApp(FIREBASE_CFG);
    var fbAuth = authMod.getAuth(fbApp);
    var fbDb = fsMod.getFirestore(fbApp, FIREBASE_CFG.firestoreDatabaseId);
    cloudApi = { authMod: authMod, fsMod: fsMod, auth: fbAuth, db: fbDb };

    if (!redirectChecked) {
      redirectChecked = true;
      try {
        var res = await authMod.getRedirectResult(fbAuth);
        if (res && res.user) currentUser = res.user;
      } catch (e) {}
    }

    return cloudApi;
  }

  function formatTime(ts) {
    try {
      var d = ts && typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts || Date.now());
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function isModalVisible(el) {
    if (!el) return false;
    if (el.classList.contains('show') || el.classList.contains('active') || el.classList.contains('open')) return true;
    var disp = el.style && el.style.display;
    if (disp && disp !== 'none') return true;
    try {
      var cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    } catch (e) { return false; }
  }

  function hasNativeServerModals() {
    return Boolean(
      document.getElementById('modal-friends') ||
      document.getElementById('modal-guild-hall') ||
      document.getElementById('modal-profile-name')
    );
  }

  function openModalById(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (isModalVisible(el)) return;
    if (id === 'modal-friends' && typeof window.vsOpenFriendsModal === 'function') {
      try { window.vsOpenFriendsModal(); return; } catch (e) {}
    }
    if (id === 'modal-guild-hall' && typeof window.vsOpenGuildHall === 'function') {
      try { window.vsOpenGuildHall(); return; } catch (e) {}
    }
    if (id === 'modal-profile-name' && typeof window.vsOpenProfileModal === 'function') {
      try { window.vsOpenProfileModal(); return; } catch (e) {}
    }
    if (typeof window.openModal === 'function') {
      try { window.openModal(id); return; } catch (e) {}
    }
    el.classList.add('show');
    el.style.display = 'flex';
  }

  function injectOnlineStyles() {
    if (document.getElementById('srng-online-style')) return;
    var style = document.createElement('style');
    style.id = 'srng-online-style';
    style.textContent = [
      '#srng-global-toast{display:none;position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:100025;max-width:92vw;padding:8px 13px;border-radius:10px;background:#0f293a;border:1px solid #38bdf8;font:700 11.5px/1.35 system-ui,sans-serif;color:#e0f2fe;box-shadow:0 8px 24px rgba(0,0,0,.55);pointer-events:none;text-align:center}',
      '.srng-native-modal-content{display:block!important;max-height:92dvh!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch}',
      '.srng-native-mount{display:block;width:100%;color:#e6edf7;font:400 12px/1.4 system-ui,sans-serif;text-align:left;margin-bottom:8px}',
      '.srng-native-mount.compact{margin-bottom:8px}',
      '.srng-mount-scroll{width:100%}',
      '#srng-cloud-card .srng-native-mount{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;margin-bottom:0}',
      '#srng-cloud-card .srng-mount-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:2px}',
      '#srng-nkg-bridge{display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,#0f293a,#1e1b4b);border-bottom:1px solid #38bdf8;padding:7px 11px;font:600 11px/1.3 system-ui,sans-serif;color:#e0f2fe;flex-shrink:0}',
      '#srng-cloud-fab{position:fixed;right:10px;bottom:10px;z-index:99990;background:linear-gradient(135deg,#0f172a,#1e293b);color:#e2e8f0;border:1px solid #38bdf8;border-radius:12px;padding:7px 11px;font:700 11.5px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5);display:flex;align-items:center;gap:6px}',
      '#srng-cloud-fab .srng-dot{background:#ef4444;color:#fff;border-radius:99px;padding:1px 5px;font-size:10px;display:none}',
      '#srng-cloud-sheet,#srng-pvp-arena{display:none;position:fixed;inset:0;z-index:100010;background:rgba(4,7,14,.86);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:8px}',
      '#srng-cloud-card{width:100%;max-width:440px;max-height:92dvh;display:flex;flex-direction:column;background:#111827;border:1px solid #263248;border-radius:16px;padding:12px;color:#e6edf7;font:400 12px/1.4 system-ui,sans-serif;overflow:hidden}',
      '.srng-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:6px 0}',
      '.srng-tabs.t3{grid-template-columns:repeat(3,minmax(0,1fr))}',
      '.srng-tabs.t4{grid-template-columns:repeat(4,minmax(0,1fr))}',
      '.srng-tabs button{margin:0;padding:7px 3px;font-size:11px;font-weight:700;border-radius:8px;border:1px solid #263248;background:#0b0f17;color:#94a3b8;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.srng-tabs button.on{background:#0ea5e9;color:#05140e;border-color:#38bdf8}',
      '.srng-box{background:#0b0f17;border:1px solid #222c3e;border-radius:10px;padding:9px;margin-bottom:8px}',
      '.srng-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #1b2435}',
      '.srng-row:last-child{border-bottom:0}',
      '.srng-btn{border-radius:8px;padding:6px 9px;font-weight:700;font-size:11px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer}',
      '.srng-btn.pri{background:#10b981;color:#05140e;border-color:#10b981}',
      '.srng-btn.sky{background:#0284c7;color:#f8fafc;border-color:#38bdf8}',
      '.srng-btn.warn{background:#b45309;color:#fff;border-color:#f59e0b}',
      '.srng-btn.danger{background:#7f1d1d;color:#fecaca;border-color:#ef4444}',
      '.srng-inp{width:100%;box-sizing:border-box;background:#070a10;border:1px solid #2b3850;border-radius:8px;padding:7px 9px;color:#f1f5f9;font-size:12px}',
      '.srng-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#070a10;border:1px solid #1e293b;border-radius:10px;padding:4px;margin-bottom:10px}',
      '.srng-auth-tabs button{min-height:42px;border:1px solid transparent;border-radius:8px;background:transparent;color:#94a3b8;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer}',
      '.srng-auth-tabs button.on{background:#1e293b;color:#f8fafc;border-color:#334155}',
      '.srng-auth-inp{width:100%;box-sizing:border-box;min-height:42px;background:#070a10;border:1px solid #2b3850;border-radius:9px;padding:9px 11px;color:#f1f5f9;font-size:13.5px}',
      '.srng-auth-pw-wrap{position:relative;display:flex;align-items:center}',
      '.srng-auth-pw-wrap .srng-auth-inp{padding-right:52px}',
      '.srng-auth-eye{position:absolute;right:4px;min-width:40px;min-height:38px;border:0;background:transparent;color:#94a3b8;font-size:11.5px;font-weight:700;cursor:pointer}',
      '.srng-auth-btn{width:100%;min-height:42px;border-radius:10px;padding:9px 12px;font:700 12.5px/1.2 system-ui,sans-serif;cursor:pointer;border:1px solid #334155;background:#1e293b;color:#f8fafc}',
      '.srng-auth-btn.pri{background:#10b981;color:#05140e;border-color:#10b981}',
      '.srng-auth-btn:disabled{opacity:.55;cursor:not-allowed}',
      '.srng-auth-err{background:#450a0a;border:1px solid #ef4444;color:#fecaca;border-radius:9px;padding:8px 10px;font-size:11.5px;line-height:1.4;margin-bottom:8px;text-align:left}',
      '.srng-auth-div{display:flex;align-items:center;gap:8px;margin:9px 0;color:#64748b;font-size:11px}',
      '.srng-auth-div span{flex:1;height:1px;background:#1e293b}',
      '.srng-chat-box{max-height:220px;min-height:110px;overflow-y:auto;background:#070a10;border:1px solid #1e293b;border-radius:8px;padding:7px;margin-bottom:7px;display:flex;flex-direction:column;gap:5px}',
      '.srng-msg{padding:5px 8px;border-radius:8px;background:#162033;font-size:11.5px;max-width:86%;word-break:break-word}',
      '.srng-msg.me{align-self:flex-end;background:#064e3b;border:1px solid #10b981}',
      '#srng-pvp-card{width:100%;max-width:480px;max-height:94dvh;display:flex;flex-direction:column;background:#0d131f;border:1px solid #38bdf8;border-radius:16px;padding:11px;color:#e6edf7;font:400 11.5px/1.35 system-ui,sans-serif;overflow:hidden}',
      '.srng-arena-teams{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:7px 0}',
      '.srng-unit{background:#131c2e;border:1px solid #293854;border-radius:9px;padding:5px 6px;margin-bottom:5px;transition:transform .16s,border-color .16s,opacity .2s}',
      '.srng-unit.acting{border-color:#fbbf24;transform:scale(1.03);box-shadow:0 0 10px rgba(251,191,36,.35)}',
      '.srng-unit.hit{border-color:#ef4444;background:#2a121a}',
      '.srng-unit.dead{opacity:.38;filter:grayscale(1)}',
      '.srng-hpbar{height:6px;background:#070a10;border-radius:99px;overflow:hidden;margin-top:3px}',
      '.srng-hpbar i{display:block;height:100%;background:#10b981;transition:width .18s}',
      '.srng-hpbar.enemy i{background:#f43f5e}',
      '.srng-enbar{height:3px;background:#070a10;border-radius:99px;overflow:hidden;margin-top:2px}',
      '.srng-enbar i{display:block;height:100%;background:#38bdf8;transition:width .18s}',
      '.srng-pvp-log{height:110px;overflow-y:auto;background:#070a10;border:1px solid #1f2a3e;border-radius:8px;padding:6px;font-size:11px;line-height:1.35}',
      '.srng-tag{display:inline-block;padding:1px 5px;border-radius:6px;font-size:9.5px;font-weight:700;vertical-align:middle;margin-left:3px}',
      '.srng-tag.bot{background:#312e81;color:#c7d2fe;border:1px solid #6366f1}',
      '.srng-tag.real{background:#064e3b;color:#a7f3d0;border:1px solid #10b981}',
      '@media (max-width:860px){#srng-cloud-sheet,#srng-pvp-arena{backdrop-filter:none;-webkit-backdrop-filter:none}}'
    ].join('');
    document.head.appendChild(style);
  }

  function injectUnifiedServerUi() {
    injectOnlineStyles();

    var renderDebounceTimer = null;
    function scheduleRenderAll(force) {
      if (force) {
        if (renderDebounceTimer) { clearTimeout(renderDebounceTimer); renderDebounceTimer = null; }
        renderAll(true);
        return;
      }
      if (renderDebounceTimer) return;
      renderDebounceTimer = setTimeout(function () {
        renderDebounceTimer = null;
        renderAll(false);
      }, 65);
    }

    ensureFirebase().then(function (api) {
      api.authMod.onAuthStateChanged(api.auth, function (u) {
        currentUser = u;
        if (u) {
          state.inlineAuthOpen = false;
          state.botStore = loadBotStore(u.uid);
          bootUserOnlineSession(api, u);
        } else {
          clearAllListeners();
          state.myProfile = null;
          state.friends = [];
          state.pendingIncoming = [];
          state.pendingOutgoing = [];
          state.onlineRealPlayers = [];
          state.guild = null;
          state.guildMembers = [];
          state.guildInvites = [];
          state.guildMessages = [];
          state.directChats = [];
          state.activeChatPartner = null;
          state.directMessages = [];
          state.pvpMatches = [];
          state.botStore = loadBotStore('guest');
          updateUnreadBadge();
          scheduleRenderAll(true);
        }
      });
    }).catch(function () {});

    var toastEl = document.getElementById('srng-global-toast');
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'srng-global-toast';
      document.body.appendChild(toastEl);
    }

    var arena = document.getElementById('srng-pvp-arena');
    if (!arena) {
      arena = document.createElement('div');
      arena.id = 'srng-pvp-arena';
      arena.innerHTML = '<div id="srng-pvp-card"></div>';
      document.body.appendChild(arena);
    }

    // Fallback floating Hub ONLY if game does not have native Server Ao modals
    var fab = null;
    var sheet = null;
    function syncFallbackVisibility() {
      var useNative = hasNativeServerModals();
      if (useNative) {
        if (fab) fab.style.display = 'none';
        if (sheet) sheet.style.display = 'none';
        return;
      }
      if (!fab) {
        fab = document.createElement('button');
        fab.id = 'srng-cloud-fab';
        fab.type = 'button';
        fab.innerHTML = '<span>🌐 Online · PvP</span><span class="srng-dot" id="srng-fab-dot">0</span>';
        sheet = document.createElement('div');
        sheet.id = 'srng-cloud-sheet';
        sheet.innerHTML =
          '<div id="srng-cloud-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<strong style="font-size:14px;color:#38bdf8">🌐 Silly RNG Online Hub</strong>' +
          '<button type="button" id="srng-c-close" class="srng-btn" style="padding:4px 9px">Đóng</button>' +
          '</div>' +
          '<div id="srng-fallback-root" class="srng-native-mount" style="margin-top:6px"></div>' +
          '</div>';
        document.body.appendChild(fab);
        document.body.appendChild(sheet);
        fab.onclick = function () {
          sheet.style.display = 'flex';
          scheduleRenderAll(true);
        };
        document.getElementById('srng-c-close').onclick = function () {
          sheet.style.display = 'none';
        };
      }
      fab.style.display = 'flex';
    }

    function notify(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.style.display = 'block';
      setTimeout(function () {
        if (toastEl.textContent === msg) toastEl.style.display = 'none';
      }, 3600);
    }

    // Ensure mounts inside native Server Ao modals (#modal-friends, #modal-guild-hall, #modal-profile-name)
    function ensureSingleMount(modalId, mountId, insertAfterTitleOnly) {
      var modal = document.getElementById(modalId);
      if (!modal) return null;
      var content = modal.querySelector('.modal-content') || modal;
      content.classList.add('srng-native-modal-content');
      content.style.maxHeight = '92dvh';
      content.style.overflowY = 'auto';
      content.style.overflowX = 'hidden';

      var mount = document.getElementById(mountId);
      if (!mount) {
        mount = document.createElement('div');
        mount.id = mountId;
        mount.className = 'srng-native-mount';
        var titleEl = content.querySelector('h3');
        if (insertAfterTitleOnly && titleEl && titleEl.parentNode === content) {
          titleEl.insertAdjacentElement('afterend', mount);
        } else {
          var closeBtn = content.querySelector('button[onclick*="closeModal"]');
          if (closeBtn && closeBtn.parentNode === content) {
            content.insertBefore(mount, closeBtn);
          } else {
            content.appendChild(mount);
          }
        }
      }
      return mount;
    }

    function toggleLegacyNode(el, visible) {
      if (!el) return;
      if (visible) {
        el.style.removeProperty('display');
      } else {
        el.style.setProperty('display', 'none', 'important');
      }
    }

    function ensureNativeMounts() {
      syncFallbackVisibility();
      var frMount = ensureSingleMount('modal-friends', 'srng-mount-friends', true);
      if (frMount) {
        var showFrLegacy = state.friendsTab === 'legacy';
        toggleLegacyNode(document.getElementById('vx-fr-tabs'), showFrLegacy);
        toggleLegacyNode(document.getElementById('vx-fr-body'), showFrLegacy);
      }

      var gMount = ensureSingleMount('modal-guild-hall', 'srng-mount-guild', true);
      if (gMount) {
        var showGLegacy = state.guildTab === 'legacy';
        toggleLegacyNode(document.getElementById('vx-g-tabs'), showGLegacy);
        toggleLegacyNode(document.getElementById('vx-g-body'), showGLegacy);
      }

      // Profile keeps #vx-prof-body visible below compact Online Cloud card!
      var pMount = ensureSingleMount('modal-profile-name', 'srng-mount-profile', true);
      if (pMount) {
        pMount.classList.add('compact');
        var pBody = document.getElementById('vx-prof-body');
        if (pBody) pBody.style.display = '';
      }
    }

    function decorateNkgOverlay() {
      var panel = document.getElementById('nkg-panel');
      if (!panel) return;
      var bridge = document.getElementById('srng-nkg-bridge');
      if (!bridge) {
        bridge = document.createElement('div');
        bridge.id = 'srng-nkg-bridge';
        bridge.innerHTML =
          '<span>🤖 Võ Hội Bot · <b style="color:#38bdf8">Mời người thật & Chat Online</b></span>' +
          '<button type="button" id="srng-nkg-go-online" class="srng-btn pri" style="padding:4px 9px;font-size:10.5px;white-space:nowrap">🏛️ Hội Quán Online</button>';
        panel.insertBefore(bridge, panel.firstChild);
        var btn = document.getElementById('srng-nkg-go-online');
        if (btn) {
          btn.onclick = function () {
            if (window.NKG && typeof window.NKG.close === 'function') {
              try { window.NKG.close(); } catch (e) {}
            }
            state.guildTab = 'guild';
            if (typeof window.vsOpenGuildHall === 'function') {
              window.vsOpenGuildHall('guild');
            } else {
              openModalById('modal-guild-hall');
            }
          };
        }
      }
    }

    // Hook native opener functions (including 23-nikke-guild NKG & vx.duel) & watch modal visibility
    function installModalWatchers() {
      var modalIds = ['modal-friends', 'modal-guild-hall', 'modal-profile-name'];
      for (var i = 0; i < modalIds.length; i++) {
        (function (mid) {
          var m = document.getElementById(mid);
          if (!m || m.dataset.srngWatched) return;
          m.dataset.srngWatched = '1';
          try {
            var mo = new MutationObserver(function () {
              if (isModalVisible(m)) {
                ensureNativeMounts();
                if (currentUser && (mid === 'modal-friends' || mid === 'modal-guild-hall') && Date.now() - state.lastOnlineScanAt > 20000) {
                  refreshOnlineRealPlayers(false);
                }
                scheduleRenderAll(true);
              }
            });
            mo.observe(m, { attributes: true, attributeFilter: ['style', 'class'] });
          } catch (e) {}
        })(modalIds[i]);
      }

      // 1. Friends & Profile modal wrappers
      var standardOpeners = ['vsOpenFriendsModal', 'vsOpenProfileModal'];
      for (var k = 0; k < standardOpeners.length; k++) {
        (function (fnName) {
          var orig = window[fnName];
          if (typeof orig === 'function' && !orig.__srngWrapped) {
            var wrapped = function () {
              var res = orig.apply(this, arguments);
              setTimeout(function () {
                ensureNativeMounts();
                if (currentUser && fnName === 'vsOpenFriendsModal' && Date.now() - state.lastOnlineScanAt > 20000) {
                  refreshOnlineRealPlayers(false);
                }
                scheduleRenderAll(true);
              }, 0);
              return res;
            };
            wrapped.__srngWrapped = true;
            window[fnName] = wrapped;
          }
        })(standardOpeners[k]);
      }

      // 2. Guild Hall opener: override 23-nikke-guild.js so tapping 🏛️ opens unified #modal-guild-hall
      var gFn = window.vsOpenGuildHall;
      if (typeof gFn !== 'function' || !gFn.__srngGuildWrapped) {
        var origGuild = gFn;
        var wrappedGuild = function (tab) {
          if (tab === '__nkg__' && window.NKG && typeof window.NKG.open === 'function') {
            var cm = document.getElementById('modal-guild-hall');
            if (cm) cm.style.display = 'none';
            return window.NKG.open();
          }
          if (window.NKG && typeof window.NKG.isOpen === 'function' && window.NKG.isOpen()) {
            try { window.NKG.close(); } catch (e) {}
          }
          var gm = document.getElementById('modal-guild-hall');
          if (gm) {
            if (typeof window.vx === 'object' && window.vx && typeof window.vx.gtab === 'function') {
              try { window.vx.gtab('info'); } catch (e) {}
            }
            gm.style.display = 'flex';
            gm.classList.add('show');
            if (tab === 'guild' || tab === 'chat' || tab === 'legacy') state.guildTab = tab;
            ensureNativeMounts();
            if (currentUser && Date.now() - state.lastOnlineScanAt > 20000) {
              refreshOnlineRealPlayers(false);
            }
            scheduleRenderAll(true);
            return;
          }
          if (typeof origGuild === 'function') return origGuild.apply(this, arguments);
        };
        wrappedGuild.__srngGuildWrapped = true;
        window.vsOpenGuildHall = wrappedGuild;
      }

      // 3. Patch NKG.render so #nkg-ov always has a 1-tap bridge button back to Online Guild Hall
      if (window.NKG && typeof window.NKG.render === 'function' && !window.NKG.render.__srngNkgPatched) {
        var origNkgRender = window.NKG.render;
        var patchedNkgRender = function () {
          var r = origNkgRender.apply(this, arguments);
          try { decorateNkgOverlay(); } catch (e) {}
          return r;
        };
        patchedNkgRender.__srngNkgPatched = true;
        window.NKG.render = patchedNkgRender;
      }
      try { decorateNkgOverlay(); } catch (e) {}

      // 4. Patch vx.duel so clicking "⚔️ Giao hữu" on native bot friends uses real start3v3Battle!
      if (window.vx && typeof window.vx.duel === 'function' && !window.vx.duel.__srngDuelWrapped) {
        var origDuel = window.vx.duel;
        var wrappedDuel = function (botId) {
          var vsList = getGlobalOrLexical('vsBots');
          var nativeBot = Array.isArray(vsList) ? vsList.find(function (x) { return x && x.id === botId; }) : null;
          if (nativeBot && typeof getGlobalOrLexical('start3v3Battle') === 'function') {
            var teamSnap = (nativeBot.teamIds || []).slice(0, 5).map(function (cid, idx) {
              var m = findCharMeta(cid) || {};
              return {
                id: String(m.id || cid || ('nb_' + idx)),
                name: String(m.name || cid),
                rarity: String(m.rarity || 'Epic'),
                atk: Number(m.atk) || 180,
                hp: Number(m.hp) || 950,
                stars: 0,
                quirkAtk: 0,
                quirkHp: 0,
                color: String(m.color || '#fb7185'),
                skillName: String(m.skillName || 'Chiến Kỹ')
              };
            });
            if (teamSnap.length > 0) {
              var localSnap = readGameTeamSnapshot();
              if (!localSnap.teamSnapshot.length) {
                notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
                return;
              }
              var myName = (state.myProfile && state.myProfile.nickname) || readNativePlayerName() || getUserDisplayLabel(currentUser) || 'Bạn';
              launchRealInGamePvpBattle(
                { uid: getActiveUid(), nickname: myName, power: localSnap.power, teamSnapshot: localSnap.teamSnapshot },
                { uid: 'bot_vs_' + nativeBot.id, isBot: true, nickname: nativeBot.name, power: 0, teamSnapshot: teamSnap }
              );
              return;
            }
          }
          return origDuel.apply(this, arguments);
        };
        wrappedDuel.__srngDuelWrapped = true;
        window.vx.duel = wrappedDuel;
      }
    }

    ensureNativeMounts();
    installModalWatchers();
    setTimeout(installModalWatchers, 350);
    setTimeout(installModalWatchers, 1200);

    var domWatchTimer = null;
    try {
      var bodyMo = new MutationObserver(function () {
        if (domWatchTimer) return;
        domWatchTimer = setTimeout(function () {
          domWatchTimer = null;
          ensureNativeMounts();
          installModalWatchers();
        }, 120);
      });
      bodyMo.observe(document.body, { childList: true, subtree: false });
    } catch (e) {}

    async function ensurePrivateUserDoc(api, user, fallbackName) {
      var fs = api.fsMod;
      var userRef = fs.doc(api.db, 'users', user.uid);
      var uSnap = await fs.getDoc(userRef);
      var rawEmail = user.email ? String(user.email) : '';
      var isSyn = rawEmail.indexOf(SYNTHETIC_DOMAIN) !== -1;
      var displayName = (user.displayName || fallbackName || (isSyn ? rawEmail.replace(SYNTHETIC_DOMAIN, '') : '') || 'Player').slice(0, 80);
      if (!uSnap.exists()) {
        var docBody = {
          uid: user.uid,
          displayName: displayName,
          createdAt: fs.serverTimestamp(),
          updatedAt: fs.serverTimestamp()
        };
        if (!isSyn && rawEmail) docBody.email = rawEmail.slice(0, 160);
        await fs.setDoc(userRef, docBody);
      }
    }

    async function doUsernamePasswordSubmit() {
      var uErr = validateUsername(state.authUsername);
      if (uErr) {
        state.authError = uErr;
        renderAll(true);
        return;
      }
      if (!state.authPassword || state.authPassword.length < 6) {
        state.authError = 'Mật khẩu phải dài ít nhất 6 ký tự.';
        renderAll(true);
        return;
      }
      var uname = normalizeUsername(state.authUsername);
      var syntheticEmail = uname + SYNTHETIC_DOMAIN;
      state.authError = '';
      state.authBusy = true;
      renderAll(true);
      try {
        var api = await ensureFirebase();
        if (state.authMode === 'register') {
          var cred = await api.authMod.createUserWithEmailAndPassword(api.auth, syntheticEmail, state.authPassword);
          await api.authMod.updateProfile(cred.user, { displayName: uname });
          currentUser = cred.user;
          await ensurePrivateUserDoc(api, cred.user, uname);
          try {
            await syncPublicProfileAndTeam(uname);
          } catch (nickErr) {
            await syncPublicProfileAndTeam(uname + '_' + cred.user.uid.slice(0, 4)).catch(function () {});
          }
          state.authPassword = '';
          state.inlineAuthOpen = false;
          notify('Tạo tài khoản "' + uname + '" thành công!');
        } else {
          var loginCred = await api.authMod.signInWithEmailAndPassword(api.auth, syntheticEmail, state.authPassword);
          currentUser = loginCred.user;
          await ensurePrivateUserDoc(api, loginCred.user, uname);
          state.authPassword = '';
          state.inlineAuthOpen = false;
          notify('Đăng nhập tài khoản "' + uname + '" thành công!');
        }
      } catch (e) {
        state.authError = translateAuthErr(e);
      } finally {
        state.authBusy = false;
        renderAll(true);
      }
    }

    async function doGoogleLogin() {
      state.authError = '';
      state.authBusy = true;
      renderAll(true);
      try {
        var api = await ensureFirebase();
        var capPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
        var isApkWebView = /;\s*wv\)|Capacitor/i.test(navigator.userAgent) || Boolean(window.Capacitor) || (document.referrer && document.referrer.indexOf('android-app://') === 0);

        if (capPlugin && typeof capPlugin.signInWithGoogle === 'function') {
          notify('Đang mở đăng nhập Google của điện thoại...');
          var nativeRes = await capPlugin.signInWithGoogle();
          var idToken = nativeRes && nativeRes.credential && nativeRes.credential.idToken;
          if (!idToken) {
            throw new Error('Không nhận được Google ID Token từ Android. Hãy kiểm tra lại SHA-1 và Web Client ID trong Firebase Console.');
          }
          var credential = api.authMod.GoogleAuthProvider.credential(idToken);
          var userCred = await api.authMod.signInWithCredential(api.auth, credential);
          currentUser = userCred.user;
          state.inlineAuthOpen = false;
          notify('Đăng nhập Google thành công!');
          return;
        }

        if (isApkWebView) {
          state.authError = 'Bản APK hiện tại chưa có cầu nối Google Native nên Android WebView bị Google chặn (lỗi 404 malformed). Hãy dùng tab "Đăng ký mới" hoặc "Đăng nhập" bằng Tên + Mật khẩu ngay phía trên để chơi luôn!';
          return;
        }

        var provider = new api.authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        var res = await api.authMod.signInWithPopup(api.auth, provider);
        currentUser = res.user;
        state.inlineAuthOpen = false;
        notify('Đăng nhập Google thành công!');
      } catch (e) {
        state.authError = translateAuthErr(e);
      } finally {
        state.authBusy = false;
        renderAll(true);
      }
    }

    async function syncPublicProfileAndTeam(customNickname) {
      if (!currentUser) return;
      var api = await ensureFirebase();
      var fs = api.fsMod;
      var snapInfo = readGameTeamSnapshot();
      var pubRef = fs.doc(api.db, 'publicProfiles', currentUser.uid);
      var existingPub = await fs.getDoc(pubRef);
      var prevData = existingPub.exists() ? existingPub.data() : null;

      var nick = (customNickname || (prevData && prevData.nickname) || getUserDisplayLabel(currentUser) || 'Player_' + currentUser.uid.slice(0, 5)).trim().slice(0, 32);
      if (nick.length < 2) nick = 'Player_' + currentUser.uid.slice(0, 4);
      var nickLower = nick.toLowerCase().slice(0, 32);
      if (nickLower.length < 2) nickLower = ('p_' + currentUser.uid).slice(0, 32);
      var slug = slugifyNickname(nick);

      if (slug.length >= 2) {
        var nickRef = fs.doc(api.db, 'nicknames', slug);
        var nickSnap = await fs.getDoc(nickRef);
        if (nickSnap.exists() && nickSnap.data().ownerUid !== currentUser.uid) {
          if (customNickname) {
            throw new Error('Tên "' + nick + '" đã có người chơi khác dùng. Hãy chọn tên khác!');
          }
          nick = (nick.slice(0, 25) + '_' + currentUser.uid.slice(0, 5)).slice(0, 32);
          nickLower = nick.toLowerCase().slice(0, 32);
          slug = slugifyNickname(nick);
          nickRef = fs.doc(api.db, 'nicknames', slug);
          nickSnap = await fs.getDoc(nickRef);
        }
        if (prevData && prevData.nickname) {
          var oldSlug = slugifyNickname(prevData.nickname);
          if (oldSlug && oldSlug !== slug) {
            try {
              var oldRef = fs.doc(api.db, 'nicknames', oldSlug);
              var oldSnap = await fs.getDoc(oldRef);
              if (oldSnap.exists() && oldSnap.data().ownerUid === currentUser.uid) {
                await fs.deleteDoc(oldRef);
              }
            } catch (e) {}
          }
        }
        if (!nickSnap.exists()) {
          await fs.setDoc(nickRef, {
            slug: slug,
            ownerUid: currentUser.uid,
            nickname: nick,
            createdAt: fs.serverTimestamp(),
            updatedAt: fs.serverTimestamp()
          });
        } else {
          await fs.updateDoc(nickRef, {
            nickname: nick,
            updatedAt: fs.serverTimestamp()
          });
        }
      }

      var guildId = (prevData && prevData.guildId) || '';
      var guildName = (prevData && prevData.guildName) || '';

      if (!existingPub.exists()) {
        await fs.setDoc(pubRef, {
          uid: currentUser.uid,
          nickname: nick,
          nicknameLower: nickLower,
          isPublic: true,
          playerLevel: snapInfo.playerLevel,
          power: snapInfo.power,
          rankName: snapInfo.rankName,
          guildId: guildId,
          guildName: guildName,
          teamSnapshot: snapInfo.teamSnapshot,
          createdAt: fs.serverTimestamp(),
          updatedAt: fs.serverTimestamp()
        });
      } else {
        await fs.updateDoc(pubRef, {
          nickname: nick,
          nicknameLower: nickLower,
          isPublic: true,
          playerLevel: snapInfo.playerLevel,
          power: snapInfo.power,
          rankName: snapInfo.rankName,
          guildId: guildId,
          guildName: guildName,
          teamSnapshot: snapInfo.teamSnapshot,
          updatedAt: fs.serverTimestamp()
        });
      }

      if (guildId) {
        try {
          var memRef = fs.doc(api.db, 'guilds', guildId, 'members', currentUser.uid);
          await fs.updateDoc(memRef, {
            nickname: nick,
            playerLevel: snapInfo.playerLevel,
            power: snapInfo.power,
            updatedAt: fs.serverTimestamp()
          });
        } catch (e) {}
      }
    }

    async function bootUserOnlineSession(api, user) {
      clearAllListeners();
      var fs = api.fsMod;

      try {
        await ensurePrivateUserDoc(api, user, null);
        await syncPublicProfileAndTeam(null);
      } catch (e) {
        try {
          await syncPublicProfileAndTeam('Player_' + user.uid.slice(0, 6));
        } catch (e2) {}
      }

      unsubs.push(
        fs.onSnapshot(fs.doc(api.db, 'publicProfiles', user.uid), function (snap) {
          var prevGuildId = state.myProfile ? state.myProfile.guildId : '';
          state.myProfile = snap.exists() ? snap.data() : null;
          var nextGuildId = state.myProfile ? state.myProfile.guildId : '';
          if (nextGuildId !== prevGuildId) {
            subscribeGuildRoom(api, nextGuildId);
          }
          scheduleRenderAll(false);
        }, function () {})
      );

      var frQ = fs.query(
        fs.collection(api.db, 'friendRequests'),
        fs.where('participants', 'array-contains', user.uid),
        fs.limit(50)
      );
      unsubs.push(
        fs.onSnapshot(frQ, function (snap) {
          var friends = [];
          var inc = [];
          var out = [];
          snap.forEach(function (d) {
            var item = d.data();
            if (item.status === 'accepted') friends.push(item);
            else if (item.status === 'pending') {
              if (item.toUid === user.uid) inc.push(item);
              else out.push(item);
            }
          });
          state.friends = friends;
          state.pendingIncoming = inc;
          state.pendingOutgoing = out;
          updateUnreadBadge();
          scheduleRenderAll(false);
        }, function () {})
      );

      var giQ = fs.query(
        fs.collection(api.db, 'guildInvites'),
        fs.where('toUid', '==', user.uid),
        fs.limit(30)
      );
      unsubs.push(
        fs.onSnapshot(giQ, function (snap) {
          var list = [];
          snap.forEach(function (d) {
            var item = d.data();
            if (item.status === 'pending') list.push(item);
          });
          state.guildInvites = list;
          updateUnreadBadge();
          scheduleRenderAll(false);
        }, function () {})
      );

      var dcQ = fs.query(
        fs.collection(api.db, 'directChats'),
        fs.where('participants', 'array-contains', user.uid),
        fs.limit(30)
      );
      unsubs.push(
        fs.onSnapshot(dcQ, function (snap) {
          var list = [];
          snap.forEach(function (d) { list.push(d.data()); });
          list.sort(function (a, b) {
            var ta = a.updatedAt && a.updatedAt.toMillis ? a.updatedAt.toMillis() : 0;
            var tb = b.updatedAt && b.updatedAt.toMillis ? b.updatedAt.toMillis() : 0;
            return tb - ta;
          });
          state.directChats = list;
          scheduleRenderAll(false);
        }, function () {})
      );

      var pvpQ = fs.query(
        fs.collection(api.db, 'pvpMatches'),
        fs.where('participants', 'array-contains', user.uid),
        fs.limit(25)
      );
      unsubs.push(
        fs.onSnapshot(pvpQ, function (snap) {
          var list = [];
          snap.forEach(function (d) { list.push(d.data()); });
          list.sort(function (a, b) {
            var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
            var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
            return tb - ta;
          });
          state.pvpMatches = list;
          scheduleRenderAll(false);
        }, function () {})
      );
    }

    function subscribeGuildRoom(api, guildId) {
      clearGuildListeners();
      state.guild = null;
      state.guildMembers = [];
      state.guildMessages = [];
      if (!guildId) { scheduleRenderAll(false); return; }
      var fs = api.fsMod;

      activeGuildUnsubs.push(
        fs.onSnapshot(fs.doc(api.db, 'guilds', guildId), function (s) {
          state.guild = s.exists() ? s.data() : null;
          scheduleRenderAll(false);
        }, function () {})
      );
      activeGuildUnsubs.push(
        fs.onSnapshot(
          fs.query(fs.collection(api.db, 'guilds', guildId, 'members'), fs.where('guildId', '==', guildId), fs.limit(50)),
          function (snap) {
            var arr = [];
            snap.forEach(function (d) { arr.push(d.data()); });
            arr.sort(function (a, b) { return (b.power || 0) - (a.power || 0); });
            state.guildMembers = arr;
            scheduleRenderAll(false);
          },
          function () {}
        )
      );
      activeGuildUnsubs.push(
        fs.onSnapshot(
          fs.query(fs.collection(api.db, 'guilds', guildId, 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(50)),
          function (snap) {
            var arr = [];
            snap.forEach(function (d) { arr.push(d.data()); });
            arr.reverse();
            state.guildMessages = arr;
            scheduleRenderAll(false);
          },
          function () {}
        )
      );
    }

    async function openDirectChat(partnerUid, partnerName) {
      var botPartner = isBotUid(partnerUid);
      if (!botPartner && !currentUser) {
        state.inlineAuthOpen = true;
        notify('Hãy đăng nhập tài khoản để nhắn tin với người chơi thật!');
        renderAll(true);
        return;
      }

      state.activeChatPartner = { uid: partnerUid, name: partnerName, isBot: botPartner };
      state.friendsTab = 'chat';
      state.tab = 'chat';
      if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }

      if (hasNativeServerModals()) {
        openModalById('modal-friends');
      }

      if (botPartner) {
        var botMeta = findBotMeta(partnerUid);
        var dms = (state.botStore && state.botStore.botDms && state.botStore.botDms[partnerUid]) || [];
        if (dms.length === 0 && botMeta) {
          dms = [{
            msgId: 'bm_init_' + partnerUid,
            senderUid: partnerUid,
            senderName: botMeta.nickname,
            text: botMeta.greet || 'Chào bạn! Rảnh thì giao hữu 5v5 với mình nha!',
            createdAt: Date.now()
          }];
          state.botStore.botDms[partnerUid] = dms;
          saveBotStore(getActiveUid(), state.botStore);
        }
        state.directMessages = dms.slice();
        renderAll(true);
        return;
      }

      state.directMessages = [];
      renderAll(true);

      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var cid = pairKey(currentUser.uid, partnerUid);
        var chatRef = fs.doc(api.db, 'directChats', cid);
        var chatSnap = await fs.getDoc(chatRef);
        if (!chatSnap.exists()) {
          await fs.setDoc(chatRef, {
            chatId: cid,
            participants: [currentUser.uid, partnerUid],
            lastMessage: '',
            lastSenderUid: currentUser.uid,
            createdAt: fs.serverTimestamp(),
            updatedAt: fs.serverTimestamp()
          });
        }
        activeDmUnsub = fs.onSnapshot(
          fs.query(fs.collection(api.db, 'directChats', cid, 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(50)),
          function (snap) {
            var list = [];
            snap.forEach(function (d) { list.push(d.data()); });
            list.reverse();
            state.directMessages = list;
            scheduleRenderAll(false);
          },
          function (err) {
            notify('Không đọc được tin nhắn: ' + (err && err.message ? err.message : err));
          }
        );
      } catch (err) {
        notify('Không mở được khung chat: ' + (err && err.message ? err.message : err));
      }
    }

    function updateUnreadBadge() {
      var total = state.pendingIncoming.length + state.guildInvites.length;
      state.unreadCount = total;
      var dot = document.getElementById('srng-fab-dot');
      if (dot) {
        dot.textContent = String(total);
        dot.style.display = total > 0 ? 'inline-block' : 'none';
      }
      var nativeBadge = document.getElementById('vs-friend-badge');
      if (nativeBadge) {
        nativeBadge.textContent = total > 9 ? '9+' : String(total);
        nativeBadge.style.display = total > 0 ? 'inline-flex' : 'none';
      }
      var capEl = document.getElementById('vx-fr-cap');
      if (capEl) {
        capEl.textContent = '(' + getBlendedFriends().length + ')';
      }
    }

    async function refreshOnlineRealPlayers(showToastOnFail) {
      if (!currentUser) {
        state.onlineRealPlayers = [];
        return [];
      }
      if (state.onlineScanBusy) return state.onlineRealPlayers;
      state.onlineScanBusy = true;
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var listSnap = await fs.getDocs(
          fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(35))
        );
        var list = [];
        listSnap.forEach(function (d) {
          var item = d.data();
          if (item && item.uid && item.uid !== currentUser.uid) {
            list.push(item);
          }
        });
        list.sort(function (a, b) {
          var ta = a.updatedAt && a.updatedAt.toMillis ? a.updatedAt.toMillis() : 0;
          var tb = b.updatedAt && b.updatedAt.toMillis ? b.updatedAt.toMillis() : 0;
          return tb - ta;
        });
        state.onlineRealPlayers = list;
        state.lastOnlineScanAt = Date.now();
        return list;
      } catch (e) {
        if (showToastOnFail) notify('Không tải được danh sách người chơi thật: ' + (e.message || e));
        return state.onlineRealPlayers;
      } finally {
        state.onlineScanBusy = false;
        scheduleRenderAll(false);
      }
    }

    async function persistPvpMatchRecord(me, op, playerWon, aLeft, eLeft, rounds) {
      var winnerSide = playerWon ? 'ally' : 'enemy';
      var winUid = playerWon ? me.uid : op.uid;
      var matchId = 'pvp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      var safeRounds = Math.max(1, Math.min(100, Math.floor(Number(rounds) || 1)));
      var safeA = Math.max(0, Math.min(5, Math.floor(Number(aLeft) || 0)));
      var safeE = Math.max(0, Math.min(5, Math.floor(Number(eLeft) || 0)));
      var myNick = String(me.nickname || 'Bạn').trim().slice(0, 40) || 'Bạn';
      var opNick = String(op.nickname || 'Đối thủ').trim().slice(0, 40) || 'Đối thủ';
      var summary = (winnerSide === 'ally' ? myNick : opNick) + ' thắng sau ' + safeRounds + ' nhịp (' + safeA + ' vs ' + safeE + ' sống sót)';

      if (op.isBot || isBotUid(op.uid)) {
        var localRec = {
          matchId: matchId,
          challengerUid: me.uid,
          challengerName: myNick,
          opponentUid: op.uid,
          opponentName: opNick,
          winnerUid: winUid,
          rounds: safeRounds,
          challengerPower: Number(me.power || 0),
          opponentPower: Number(op.power || 0),
          challengerSurvivors: safeA,
          opponentSurvivors: safeE,
          summaryText: summary.slice(0, 240),
          createdAtMs: Date.now(),
          isBot: true
        };
        state.botStore.botPvpMatches.unshift(localRec);
        state.botStore.botPvpMatches = state.botStore.botPvpMatches.slice(0, 25);
        saveBotStore(getActiveUid(), state.botStore);
        scheduleRenderAll(true);
        return;
      }

      if (!currentUser) return;
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        await fs.setDoc(fs.doc(api.db, 'pvpMatches', matchId), {
          matchId: matchId,
          challengerUid: me.uid,
          challengerName: myNick,
          opponentUid: op.uid,
          opponentName: opNick,
          participants: [me.uid, op.uid],
          winnerUid: winUid,
          rounds: safeRounds,
          challengerPower: Math.max(0, Math.round(Number(me.power || 0))),
          opponentPower: Math.max(0, Math.round(Number(op.power || 0))),
          challengerSurvivors: safeA,
          opponentSurvivors: safeE,
          summaryText: summary.slice(0, 240),
          createdAt: fs.serverTimestamp()
        });
      } catch (e) {}
    }

    function showNativePvpResultOverlay(me, op, playerWon, pTeamSnap, eTeamSnap, durationSec) {
      var arenaEl = document.getElementById('srng-pvp-arena');
      var cardEl = document.getElementById('srng-pvp-card');
      if (!arenaEl || !cardEl) return;

      function snapCard(u, isEnemy) {
        var maxH = Math.max(1, Number(u.maxHp || u.hp || 1));
        var curH = Math.max(0, Number(u.currentHp != null ? u.currentHp : u.hp || 0));
        var pct = Math.max(0, Math.min(100, Math.round((curH / maxH) * 100)));
        return '<div class="srng-unit' + (curH <= 0 ? ' dead' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px">' +
          '<span style="font-weight:700;color:' + esc(u.color || (isEnemy ? '#fb7185' : '#38bdf8')) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.name || 'Hero') + '</span>' +
          '<span style="font-size:9.5px;color:#cbd5e1">' + pct + '%</span>' +
          '</div>' +
          '<div class="srng-hpbar' + (isEnemy ? ' enemy' : '') + '"><i style="width:' + pct + '%"></i></div>' +
          '</div>';
      }

      var aAlive = (pTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
      var eAlive = (eTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
      var canCombatLog = typeof CombatLog !== 'undefined' && CombatLog && typeof CombatLog.show === 'function' && typeof CombatLog.on === 'function' && CombatLog.on();

      arenaEl.style.display = 'flex';
      cardEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
        '<strong style="font-size:13.5px;color:' + (playerWon ? '#10b981' : '#fb7185') + '">' + (playerWon ? '🏆 CHIẾN THẮNG GIAO HỮU!' : '💀 THẤT BẠI GIAO HỮU!') + '</strong>' +
        '<button type="button" id="srng-pvp-exit" class="srng-btn" style="padding:4px 8px">Đóng</button>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11px;margin-top:6px;color:#cbd5e1">' +
        '<span><b style="color:#38bdf8">' + esc(me.nickname) + '</b> (' + aAlive + '/' + (pTeamSnap ? pTeamSnap.length : 0) + ' sống)</span>' +
        '<span><b style="color:#fb7185">' + esc(op.nickname) + '</b> (' + eAlive + '/' + (eTeamSnap ? eTeamSnap.length : 0) + ' sống)</span>' +
        '</div>' +
        '<div style="text-align:center;font-size:11px;color:#fbbf24;margin:4px 0">Trận đấu thật · Thời gian: ' + durationSec + 's</div>' +
        '<div class="srng-arena-teams">' +
        '<div>' + (pTeamSnap || []).map(function (u) { return snapCard(u, false); }).join('') + '</div>' +
        '<div>' + (eTeamSnap || []).map(function (u) { return snapCard(u, true); }).join('') + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<button type="button" id="srng-pvp-rematch" class="srng-btn pri" style="flex:1">⚔️ Đấu lại</button>' +
        (canCombatLog ? '<button type="button" id="srng-pvp-clog" class="srng-btn sky">📜 Log</button>' : '') +
        '<button type="button" id="srng-pvp-done" class="srng-btn" style="flex:1">Xong</button>' +
        '</div>';

      document.getElementById('srng-pvp-exit').onclick = function () { arenaEl.style.display = 'none'; };
      document.getElementById('srng-pvp-done').onclick = function () { arenaEl.style.display = 'none'; };
      document.getElementById('srng-pvp-rematch').onclick = function () {
        arenaEl.style.display = 'none';
        launchRealInGamePvpBattle(me, op);
      };
      var clogBtn = document.getElementById('srng-pvp-clog');
      if (clogBtn) {
        clogBtn.onclick = function () {
          arenaEl.style.display = 'none';
          try { CombatLog.show(); } catch (e) {}
        };
      }
    }

    function buildRealBattleEnemyTeam(teamSnapshot) {
      return (teamSnapshot || []).slice(0, 5).map(function (u, idx) {
        var meta = findCharMeta(u.id) || findCharMeta(u.name);
        var cCol = String(u.color || (meta && meta.color) || '#fb7185');
        var fallbackArt = '<div style="width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,#1e293b,#0f172a);border:2px solid ' + esc(cCol) + ';display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;color:' + esc(cCol) + '">' + esc(String(u.name || '?').charAt(0).toUpperCase()) + '</div>';
        var base = meta ? Object.assign({}, meta) : {};
        base.id = String((meta && meta.id) || u.id || ('pvp_e_' + idx));
        base.name = String(u.name || (meta && meta.name) || ('Đối thủ ' + (idx + 1)));
        base.rarity = String(u.rarity || (meta && meta.rarity) || 'Epic');
        base.class = String((meta && meta.class) || 'c_epic');
        base.content = (meta && meta.content) ? meta.content : fallbackArt;
        base.color = cCol;
        base.atk = Math.max(10, Math.round(Number(u.atk) || (meta && meta.atk) || 120));
        base.hp = Math.max(50, Math.round(Number(u.hp) || (meta && meta.hp) || 700));
        base.shield = Math.max(0, Math.round(Number(u.shield) || (meta && meta.shield) || 0));
        base.isBoss = false;
        base.isEnemy = true;
        return base;
      });
    }

    function launchRealInGamePvpBattle(me, op) {
      var startFn = getGlobalOrLexical('start3v3Battle');
      var realTeam = getGlobalOrLexical('playerTeam');
      if (typeof startFn !== 'function' || !Array.isArray(realTeam) || realTeam.length === 0) {
        runRealPvpArena(me, op);
        return;
      }

      // Close open modals so #modal-battle opens cleanly on top
      var toHide = ['modal-friends', 'modal-guild-hall', 'modal-profile-name', 'srng-cloud-sheet'];
      for (var m = 0; m < toHide.length; m++) {
        var el = document.getElementById(toHide[m]);
        if (el) el.style.display = 'none';
      }
      if (window.NKG && typeof window.NKG.isOpen === 'function' && window.NKG.isOpen()) {
        try { window.NKG.close(); } catch (e) {}
      }

      var customEnemyTeam = buildRealBattleEnemyTeam(op.teamSnapshot);
      if (customEnemyTeam.length === 0) {
        notify('Đối thủ chưa có đội hình hợp lệ.');
        return;
      }

      var prevHandler = (window.vsHandlePvpBattleEnd && !window.vsHandlePvpBattleEnd.__srngFriendPvp)
        ? window.vsHandlePvpBattleEnd
        : (window.__srngSavedPvpEndHandler || null);
      if (prevHandler) window.__srngSavedPvpEndHandler = prevHandler;

      var battleStartMs = Date.now();
      var nkbHud = document.getElementById('nkb-hud');
      var prevHudDisp = nkbHud ? nkbHud.style.display : '';

      var pvpEndHandler = function (playerWon, pTeamSnap, eTeamSnap) {
        window.vsPvpMode = false;
        window.vsHandlePvpBattleEnd = prevHandler || function () {};
        if (nkbHud) nkbHud.style.display = prevHudDisp;
        var bm = document.getElementById('modal-battle');
        if (bm) bm.style.display = 'none';

        var aLeft = (pTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
        var eLeft = (eTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
        var sec = Math.max(1, Math.round((Date.now() - battleStartMs) / 1000));

        persistPvpMatchRecord(me, op, playerWon, aLeft, eLeft, sec);
        setTimeout(function () {
          var clogOverlay = document.getElementById('clog-ov');
          if (clogOverlay) clogOverlay.remove();
          showNativePvpResultOverlay(me, op, playerWon, pTeamSnap, eTeamSnap, sec);
        }, 90);
      };
      pvpEndHandler.__srngFriendPvp = true;

      if (!op || !op.uid || op.uid === me.uid) {
        notify('Đối thủ PvP không hợp lệ.');
        return;
      }

      window.vsPvpMode = true;
      window.vsHandlePvpBattleEnd = pvpEndHandler;
      try {
        startFn(false, customEnemyTeam);
      } catch (err) {
        window.vsPvpMode = false;
        window.vsHandlePvpBattleEnd = prevHandler || function () {};
        if (nkbHud) nkbHud.style.display = prevHudDisp;
        runRealPvpArena(me, op);
        return;
      }

      if (nkbHud) nkbHud.style.display = 'none';
      var titleEl = document.getElementById('battle-title');
      if (titleEl) {
        titleEl.style.display = '';
        titleEl.textContent = '⚔️ GIAO HỮU: ' + me.nickname + ' vs ' + op.nickname;
      }
    }

    async function startRealPvpBattle(opponentUid) {
      var botBattle = isBotUid(opponentUid);
      if (!botBattle && !currentUser) {
        state.inlineAuthOpen = true;
        notify('Hãy đăng nhập tài khoản để đấu PvP với người chơi thật!');
        scheduleRenderAll(true);
        return;
      }
      try {
        var me = null;
        if (botBattle) {
          var botOp = getBotProfile(opponentUid);
          if (!botOp) { notify('Không tìm thấy dữ liệu Bot đối thủ.'); return; }
          var localSnap = readGameTeamSnapshot();
          var myUid = getActiveUid();
          var myDisplay = (state.myProfile && state.myProfile.nickname) || readNativePlayerName() || getUserDisplayLabel(currentUser);
          me = state.myProfile && state.myProfile.teamSnapshot && state.myProfile.teamSnapshot.length > 0
            ? Object.assign({}, state.myProfile, {
                teamSnapshot: localSnap.teamSnapshot.length > 0 ? localSnap.teamSnapshot : state.myProfile.teamSnapshot,
                power: Math.max(localSnap.power || 0, state.myProfile.power || 0)
              })
            : {
                uid: myUid,
                nickname: myDisplay,
                playerLevel: localSnap.playerLevel,
                power: localSnap.power,
                teamSnapshot: localSnap.teamSnapshot
              };
          if (!me.teamSnapshot || me.teamSnapshot.length === 0) {
            notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
            return;
          }
          if (currentUser) syncPublicProfileAndTeam(null).catch(function () {});
          launchRealInGamePvpBattle(me, botOp);
          return;
        }

        var api = await ensureFirebase();
        var fs = api.fsMod;
        await syncPublicProfileAndTeam(null);
        var mySnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid));
        var opSnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', opponentUid));
        if (!opSnap.exists()) { notify('Không tìm thấy dữ liệu đội hình đối thủ.'); return; }

        me = mySnap.data();
        var op = opSnap.data();
        if (!me.teamSnapshot || me.teamSnapshot.length === 0) {
          notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
          return;
        }
        if (!op.teamSnapshot || op.teamSnapshot.length === 0) {
          notify(op.nickname + ' chưa đồng bộ đội hình ra trận.');
          return;
        }
        launchRealInGamePvpBattle(me, op);
      } catch (e) {
        notify('Lỗi mở PvP: ' + (e && e.message ? e.message : e));
      }
    }

    function runRealPvpArena(me, op) {
      var arenaEl = document.getElementById('srng-pvp-arena');
      var cardEl = document.getElementById('srng-pvp-card');
      arenaEl.style.display = 'flex';

      function cloneRoster(units, side) {
        return units.map(function (u, idx) {
          return {
            key: side + '_' + idx,
            name: u.name,
            rarity: u.rarity,
            atk: Number(u.atk) || 120,
            maxHp: Math.max(100, Number(u.hp) || 800),
            hp: Math.max(100, Number(u.hp) || 800),
            stars: Number(u.stars) || 0,
            quirkAtk: Number(u.quirkAtk) || 0,
            quirkHp: Number(u.quirkHp) || 0,
            color: u.color || '#38bdf8',
            skillName: u.skillName || 'Kỹ Năng',
            energy: 25 * (idx % 2),
            shield: 0,
            hitFlash: false,
            acting: false
          };
        });
      }

      var ally = cloneRoster(me.teamSnapshot, 'A');
      var enemy = cloneRoster(op.teamSnapshot, 'E');
      var logs = ['⚔️ Bắt đầu giao hữu: ' + me.nickname + ' vs ' + op.nickname + '!'];
      var round = 1;
      var finished = false;
      var winnerSide = null;
      var speedMs = 520;
      var timer = null;
      var turnQueue = [];
      var resultSaved = false;

      function rebuildQueue() {
        turnQueue = [];
        var maxLen = Math.max(ally.length, enemy.length);
        for (var i = 0; i < maxLen; i++) {
          if (ally[i] && ally[i].hp > 0) turnQueue.push({ side: 'ally', idx: i });
          if (enemy[i] && enemy[i].hp > 0) turnQueue.push({ side: 'enemy', idx: i });
        }
      }
      rebuildQueue();

      function living(arr) {
        return arr.filter(function (u) { return u.hp > 0; });
      }

      function renderArena() {
        function unitHtml(u, isEnemy) {
          var pct = Math.max(0, Math.min(100, Math.round((u.hp / u.maxHp) * 100)));
          var cls = 'srng-unit' + (u.hp <= 0 ? ' dead' : '') + (u.acting ? ' acting' : '') + (u.hitFlash ? ' hit' : '');
          return (
            '<div class="' + cls + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px">' +
            '<span style="font-weight:700;color:' + esc(u.color) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.name) + '</span>' +
            '<span style="font-size:9.5px;color:#fbbf24">' + (u.stars > 0 ? '★' + u.stars : esc(u.rarity)) + '</span>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;font-size:9.5px;color:#94a3b8;margin-top:2px">' +
            '<span>HP ' + Math.max(0, Math.round(u.hp)).toLocaleString('vi-VN') + '</span>' +
            '<span>ATK ' + Math.round(u.atk).toLocaleString('vi-VN') + (u.shield > 0 ? ' 🛡️' : '') + '</span>' +
            '</div>' +
            '<div class="srng-hpbar' + (isEnemy ? ' enemy' : '') + '"><i style="width:' + pct + '%"></i></div>' +
            '<div class="srng-enbar"><i style="width:' + Math.min(100, u.energy) + '%"></i></div>' +
            '</div>'
          );
        }

        var aLive = living(ally).length;
        var eLive = living(enemy).length;
        var statusLine = finished
          ? (winnerSide === 'ally' ? '🏆 CHIẾN THẮNG! Đội hình bạn áp đảo!' : '💀 THẤT BẠI! ' + esc(op.nickname) + ' giành chiến thắng!')
          : ('Hiệp ' + round + ' · Còn sống: ' + aLive + ' vs ' + eLive);

        cardEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
          '<strong style="font-size:13px;color:#fbbf24">⚔️ GIAO HỮU PVP</strong>' +
          '<div style="display:flex;gap:5px">' +
          '<button type="button" id="srng-pvp-spd" class="srng-btn sky" style="padding:4px 8px">' + (speedMs < 400 ? '2x' : '1x') + '</button>' +
          '<button type="button" id="srng-pvp-exit" class="srng-btn" style="padding:4px 8px">Đóng</button>' +
          '</div></div>' +
          '<div style="display:flex;justify-content:space-between;font-size:11px;margin-top:5px;color:#cbd5e1">' +
          '<span><b style="color:#38bdf8">' + esc(me.nickname) + '</b> (' + Number(me.power || 0).toLocaleString('vi-VN') + ')</span>' +
          '<span><b style="color:#fb7185">' + esc(op.nickname) + '</b> (' + Number(op.power || 0).toLocaleString('vi-VN') + ')</span>' +
          '</div>' +
          '<div style="text-align:center;font-weight:700;color:#fbbf24;margin-top:4px;font-size:11.5px">' + statusLine + '</div>' +
          '<div class="srng-arena-teams">' +
          '<div>' + ally.map(function (u) { return unitHtml(u, false); }).join('') + '</div>' +
          '<div>' + enemy.map(function (u) { return unitHtml(u, true); }).join('') + '</div>' +
          '</div>' +
          '<div class="srng-pvp-log" id="srng-pvp-log-box">' + logs.slice(-24).map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>' +
          (finished
            ? '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" id="srng-pvp-rematch" class="srng-btn pri" style="flex:1">⚔️ Đấu lại</button><button type="button" id="srng-pvp-done" class="srng-btn" style="flex:1">Xong</button></div>'
            : '');

        var logBox = document.getElementById('srng-pvp-log-box');
        if (logBox) logBox.scrollTop = logBox.scrollHeight;

        document.getElementById('srng-pvp-exit').onclick = function () {
          if (timer) clearTimeout(timer);
          arenaEl.style.display = 'none';
        };
        document.getElementById('srng-pvp-spd').onclick = function () {
          speedMs = speedMs < 400 ? 520 : 220;
          renderArena();
        };
        if (finished) {
          document.getElementById('srng-pvp-done').onclick = function () {
            arenaEl.style.display = 'none';
          };
          document.getElementById('srng-pvp-rematch').onclick = function () {
            runRealPvpArena(me, op);
          };
        }
      }

      function stepTurn() {
        if (finished) return;
        for (var c = 0; c < ally.length; c++) { ally[c].acting = false; ally[c].hitFlash = false; }
        for (var d = 0; d < enemy.length; d++) { enemy[d].acting = false; enemy[d].hitFlash = false; }

        var aLive = living(ally);
        var eLive = living(enemy);
        if (aLive.length === 0 || eLive.length === 0 || round > 35) {
          finished = true;
          if (aLive.length > eLive.length) winnerSide = 'ally';
          else if (eLive.length > aLive.length) winnerSide = 'enemy';
          else {
            var aPct = ally.reduce(function (s, u) { return s + Math.max(0, u.hp) / u.maxHp; }, 0);
            var ePct = enemy.reduce(function (s, u) { return s + Math.max(0, u.hp) / u.maxHp; }, 0);
            winnerSide = aPct >= ePct ? 'ally' : 'enemy';
          }
          logs.push((winnerSide === 'ally' ? '🏆 ' + me.nickname : '🏆 ' + op.nickname) + ' thắng sau ' + round + ' hiệp!');
          renderArena();
          if (!resultSaved) {
            resultSaved = true;
            persistPvpMatchRecord(me, op, winnerSide === 'ally', aLive.length, eLive.length, round);
          }
          return;
        }

        if (turnQueue.length === 0) {
          round++;
          rebuildQueue();
        }

        var next = null;
        while (turnQueue.length > 0 && !next) {
          var cand = turnQueue.shift();
          var actorPool = cand.side === 'ally' ? ally : enemy;
          if (actorPool[cand.idx] && actorPool[cand.idx].hp > 0) next = cand;
        }

        if (!next) {
          timer = setTimeout(stepTurn, 60);
          return;
        }

        var friendsPool = next.side === 'ally' ? ally : enemy;
        var foesPool = living(next.side === 'ally' ? enemy : ally);
        var actor = friendsPool[next.idx];
        var target = foesPool[Math.floor(Math.random() * foesPool.length)];
        if (!actor || !target) {
          timer = setTimeout(stepTurn, 60);
          return;
        }

        actor.acting = true;
        var useSkill = actor.energy >= 100;
        var critChance = Math.min(0.5, 0.12 + actor.stars * 0.02);
        var isCrit = Math.random() < critChance;
        var variance = 0.92 + Math.random() * 0.16;

        if (useSkill) {
          actor.energy = 0;
          var skillRoll = next.idx % 3;
          if (skillRoll === 0) {
            var burstDmg = Math.round(actor.atk * 1.85 * (isCrit ? 1.5 : 1) * variance);
            var absorbed = Math.min(target.shield, burstDmg);
            target.shield -= absorbed;
            target.hp = Math.max(0, target.hp - (burstDmg - absorbed));
            target.hitFlash = true;
            logs.push('💥 [' + actor.name + '] tung "' + actor.skillName + '" trúng ' + target.name + ' gây ' + burstDmg + (isCrit ? ' (CHÍ MẠNG!)' : '') + ' ST!');
          } else if (skillRoll === 1) {
            var hitTargets = foesPool.slice(0, 3);
            var totalAoE = 0;
            for (var h = 0; h < hitTargets.length; h++) {
              var dAoE = Math.round(actor.atk * 0.95 * variance);
              hitTargets[h].hp = Math.max(0, hitTargets[h].hp - dAoE);
              hitTargets[h].hitFlash = true;
              totalAoE += dAoE;
            }
            logs.push('🌪️ [' + actor.name + '] quét "' + actor.skillName + '" lên ' + hitTargets.length + ' địch (' + totalAoE + ' tổng ST)!');
          } else {
            var liveAllies = living(friendsPool);
            var healAmt = Math.round(actor.maxHp * 0.14);
            for (var al = 0; al < liveAllies.length; al++) {
              liveAllies[al].hp = Math.min(liveAllies[al].maxHp, liveAllies[al].hp + healAmt);
              liveAllies[al].shield += Math.round(actor.atk * 0.45);
            }
            var chipDmg = Math.round(actor.atk * 1.1 * variance);
            target.hp = Math.max(0, target.hp - chipDmg);
            target.hitFlash = true;
            logs.push('✨ [' + actor.name + '] kích "' + actor.skillName + '" hồi ' + healAmt + ' HP + giáp cho đội & đánh ' + chipDmg + ' ST!');
          }
        } else {
          actor.energy = Math.min(100, actor.energy + 35);
          var dmg = Math.round(actor.atk * (isCrit ? 1.55 : 1) * variance);
          var abs = Math.min(target.shield, dmg);
          target.shield -= abs;
          target.hp = Math.max(0, target.hp - (dmg - abs));
          target.hitFlash = true;
          target.energy = Math.min(100, target.energy + 15);
          logs.push('⚔️ [' + actor.name + '] đánh ' + target.name + ' -' + dmg + (isCrit ? ' CRIT!' : ' HP'));
        }

        if (target.hp <= 0) {
          logs.push('☠️ ' + target.name + ' đã bị hạ gục!');
        }

        renderArena();
        timer = setTimeout(stepTurn, speedMs);
      }

      renderArena();
      timer = setTimeout(stepTurn, 450);
    }

    // -----------------------------------------------------------------------
    // AUTH & TOP BAR RENDERING (Scoped per mount — zero duplicate IDs)
    // -----------------------------------------------------------------------
    function buildAuthBarHtml(compactBannerOnly) {
      if (currentUser) {
        var myNick = (state.myProfile && state.myProfile.nickname) || getUserDisplayLabel(currentUser);
        var myPower = (state.myProfile && state.myProfile.power) || readGameTeamSnapshot().power || 0;
        return '<div style="display:flex;justify-content:space-between;align-items:center;background:#0b0f17;border:1px solid #1e293b;border-radius:9px;padding:6px 9px;font-size:11px;margin-bottom:6px;flex-shrink:0">' +
          '<div>🌐 <b style="color:#38bdf8">' + esc(myNick) + '</b> · ⚔️ ' + Number(myPower).toLocaleString('vi-VN') + '</div>' +
          '<button type="button" data-ref="btn-logout" class="srng-btn" style="padding:3px 8px;font-size:10px">Đăng xuất</button>' +
          '</div>';
      }
      if (!compactBannerOnly) return '';
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;background:#0b1322;border:1px solid #1e3a5f;border-radius:9px;padding:6px 9px;font-size:11px;margin-bottom:6px;flex-shrink:0">' +
        '<span>🤖 <b style="color:#a5b4fc">Server Bot đang chạy</b> <span style="color:#94a3b8">(Đăng nhập để gặp Người Thật)</span></span>' +
        '<button type="button" data-ref="toggle-inline-auth" class="srng-btn sky" style="padding:4px 8px;font-size:10.5px;white-space:nowrap">' + (state.inlineAuthOpen ? 'Thu gọn' : '🔐 Đăng nhập') + '</button>' +
        '</div>';
    }

    function bindAuthBarEvents(container) {
      var logoutBtn = q(container, 'btn-logout');
      if (logoutBtn) {
        logoutBtn.onclick = async function () {
          var api = await ensureFirebase();
          var capPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
          if (capPlugin && typeof capPlugin.signOut === 'function') {
            try { await capPlugin.signOut(); } catch (e) {}
          }
          await api.authMod.signOut(api.auth);
          notify('Đã đăng xuất.');
        };
      }
      var toggleBtn = q(container, 'toggle-inline-auth');
      if (toggleBtn) {
        toggleBtn.onclick = function () {
          state.inlineAuthOpen = !state.inlineAuthOpen;
          renderAll(true);
        };
      }
    }

    function buildAuthCardHtml() {
      var isReg = state.authMode === 'register';
      return '<div class="srng-box" style="padding:12px">' +
        '<div style="font-size:13px;font-weight:700;margin-bottom:4px;text-align:center;color:#e2e8f0">Tài khoản Server Online Silly RNG</div>' +
        '<div style="color:#94a3b8;font-size:11px;margin-bottom:9px;text-align:center">Đăng nhập để tìm người chơi thật, lập Hội Quán thật, đấu 5v5 & lưu Cloud Save.</div>' +
        '<div class="srng-auth-tabs">' +
        '<button type="button" data-ref="auth-tlogin" class="' + (!isReg ? 'on' : '') + '">Đăng nhập</button>' +
        '<button type="button" data-ref="auth-treg" class="' + (isReg ? 'on' : '') + '">Đăng ký mới</button>' +
        '</div>' +
        '<div style="margin-bottom:8px">' +
        '<div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Tên đăng nhập (3-24 ký tự, a-z 0-9 _ -)</div>' +
        '<input data-ref="auth-user" class="srng-auth-inp" type="text" autocomplete="username" maxlength="24" value="' + esc(state.authUsername) + '" placeholder="vd: khang_pro">' +
        '</div>' +
        '<div style="margin-bottom:10px">' +
        '<div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Mật khẩu (tối thiểu 6 ký tự)</div>' +
        '<div class="srng-auth-pw-wrap">' +
        '<input data-ref="auth-pass" class="srng-auth-inp" type="' + (state.authShowPw ? 'text' : 'password') + '" autocomplete="' + (isReg ? 'new-password' : 'current-password') + '" maxlength="128" value="' + esc(state.authPassword) + '" placeholder="Nhập mật khẩu...">' +
        '<button type="button" data-ref="auth-eye" class="srng-auth-eye">' + (state.authShowPw ? 'Ẩn' : 'Hiện') + '</button>' +
        '</div></div>' +
        (state.authError ? '<div class="srng-auth-err">' + esc(state.authError) + '</div>' : '') +
        '<button type="button" data-ref="auth-submit" class="srng-auth-btn pri"' + (state.authBusy ? ' disabled' : '') + '>' +
        (state.authBusy ? 'Đang xác thực...' : (isReg ? 'Tạo tài khoản & Vào Server' : 'Đăng nhập bằng Tài khoản')) +
        '</button>' +
        '<div class="srng-auth-div"><span></span>hoặc<span></span></div>' +
        '<button type="button" data-ref="btn-login-google" class="srng-auth-btn"' + (state.authBusy ? ' disabled' : '') + '>Tiếp tục bằng Google</button>' +
        '</div>';
    }

    function bindAuthCardEvents(container) {
      var uInp = q(container, 'auth-user');
      var pInp = q(container, 'auth-pass');
      if (uInp) uInp.oninput = function () { state.authUsername = uInp.value; };
      if (pInp) {
        pInp.oninput = function () { state.authPassword = pInp.value; };
        pInp.onkeydown = function (ev) { if (ev.key === 'Enter') doUsernamePasswordSubmit(); };
      }
      var tLogin = q(container, 'auth-tlogin');
      var tReg = q(container, 'auth-treg');
      var eye = q(container, 'auth-eye');
      var sub = q(container, 'auth-submit');
      var gBtn = q(container, 'btn-login-google');
      if (tLogin) tLogin.onclick = function () { state.authMode = 'login'; state.authError = ''; renderAll(true); };
      if (tReg) tReg.onclick = function () { state.authMode = 'register'; state.authError = ''; renderAll(true); };
      if (eye) eye.onclick = function () { state.authShowPw = !state.authShowPw; renderAll(true); };
      if (sub) sub.onclick = doUsernamePasswordSubmit;
      if (gBtn) gBtn.onclick = doGoogleLogin;
    }

    // -----------------------------------------------------------------------
    // PROFILE CONTENT (HỒ SƠ)
    // -----------------------------------------------------------------------
    function renderProfileSection(el) {
      if (!currentUser) {
        if (!state.inlineAuthOpen && hasNativeServerModals()) {
          el.innerHTML =
            '<div class="srng-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
            '<div><b style="color:#38bdf8">🌐 Tài khoản Online & Cloud Save</b><div style="font-size:10.5px;color:#94a3b8">Đăng nhập để lưu tiến độ lên Cloud, đặt tên công khai & kết bạn thật.</div></div>' +
            '<button type="button" data-ref="open-prof-auth" class="srng-btn pri" style="white-space:nowrap">🔐 Đăng nhập</button>' +
            '</div>';
          q(el, 'open-prof-auth').onclick = function () {
            state.inlineAuthOpen = true;
            renderProfileMount(true);
          };
          return;
        }
        el.innerHTML =
          (hasNativeServerModals()
            ? '<div style="display:flex;justify-content:flex-end;margin-bottom:4px"><button type="button" data-ref="close-prof-auth" class="srng-btn" style="padding:3px 8px;font-size:10.5px">Thu gọn</button></div>'
            : '') +
          buildAuthCardHtml();
        var closeAuth = q(el, 'close-prof-auth');
        if (closeAuth) {
          closeAuth.onclick = function () {
            state.inlineAuthOpen = false;
            renderProfileMount(true);
          };
        }
        bindAuthCardEvents(el);
        return;
      }

      var myNick = (state.myProfile && state.myProfile.nickname) || '';
      var liveSnap = readGameTeamSnapshot();
      var team = (liveSnap.teamSnapshot && liveSnap.teamSnapshot.length > 0)
        ? liveSnap.teamSnapshot
        : ((state.myProfile && state.myProfile.teamSnapshot) || []);
      var isPwAcc = isPasswordUser(currentUser);
      el.innerHTML =
        '<div class="srng-box">' +
        '<div style="font-weight:700;margin-bottom:6px;color:#38bdf8">📝 Tên công khai (để bạn bè & hội quán tìm thấy bạn)</div>' +
        '<div style="display:flex;gap:6px">' +
        '<input data-ref="nick-inp" class="srng-inp" maxlength="32" value="' + esc(myNick) + '" placeholder="Nhập tên nhân vật (2-32 ký tự)">' +
        '<button type="button" data-ref="nick-save" class="srng-btn pri" style="white-space:nowrap">Lưu tên</button>' +
        '</div>' +
        '<div style="color:#94a3b8;font-size:10.5px;margin-top:5px">Lưu xong sẽ đồng bộ luôn với tên hồ sơ trong game & Server Online.</div>' +
        '</div>' +
        '<div class="srng-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
        '<span style="font-weight:700;color:#fbbf24">⚔️ Đội hình PvP (' + team.length + '/5 · ' + Number(liveSnap.power || (state.myProfile && state.myProfile.power) || 0).toLocaleString('vi-VN') + ')</span>' +
        '<button type="button" data-ref="sync-team" class="srng-btn sky">Đồng bộ lên Server</button>' +
        '</div>' +
        (team.length === 0
          ? '<div style="color:#f59e0b;font-size:11px">Chưa có tướng trong Đội Hình. Hãy vào Đội Hình xếp tướng rồi bấm "Đồng bộ lên Server".</div>'
          : team.map(function (u) {
              return '<div class="srng-row"><span><b style="color:' + esc(u.color) + '">' + esc(u.name) + '</b> <small style="color:#94a3b8">(' + esc(u.rarity) + (u.stars ? ' ★' + u.stars : '') + ')</small></span><span style="color:#cbd5e1;font-size:10.5px">ATK ' + Number(u.atk).toLocaleString('vi-VN') + ' · HP ' + Number(u.hp).toLocaleString('vi-VN') + '</span></div>';
            }).join('')) +
        '</div>' +
        '<div class="srng-box">' +
        '<div style="font-weight:700;margin-bottom:6px;color:#10b981">☁️ Cloud Save (Tiến độ máy)</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<button type="button" data-ref="push-save" class="srng-btn pri">Lưu lên Cloud</button>' +
        '<button type="button" data-ref="pull-save" class="srng-btn">Tải về máy</button>' +
        '</div></div>' +
        (isPwAcc
          ? '<div class="srng-box">' +
            '<div style="font-weight:700;margin-bottom:6px;color:#fbbf24">🔐 Đổi mật khẩu (@' + esc(getUserDisplayLabel(currentUser)) + ')</div>' +
            '<div style="display:flex;flex-direction:column;gap:6px">' +
            '<input data-ref="cur-pw" class="srng-inp" type="password" placeholder="Mật khẩu hiện tại">' +
            '<input data-ref="new-pw" class="srng-inp" type="password" placeholder="Mật khẩu mới (tối thiểu 6 ký tự)">' +
            '<button type="button" data-ref="pw-save" class="srng-btn">Cập nhật mật khẩu</button>' +
            '</div></div>'
          : '');

      q(el, 'nick-save').onclick = async function () {
        var val = (q(el, 'nick-inp').value || '').trim();
        if (val.length < 2) { notify('Tên phải dài từ 2 đến 32 ký tự.'); return; }
        try {
          await syncPublicProfileAndTeam(val);
          try {
            localStorage.setItem('vsPlayerName', val.slice(0, 18));
            var vxName = document.getElementById('vx-name');
            if (vxName) vxName.value = val.slice(0, 18);
          } catch (e) {}
          notify('Đã lưu tên "' + val + '" và đồng bộ đội hình!');
        } catch (e) { notify(e.message || 'Không lưu được tên.'); }
      };
      q(el, 'sync-team').onclick = async function () {
        try {
          await syncPublicProfileAndTeam(null);
          notify('Đã cập nhật đội hình PvP mới nhất lên server!');
        } catch (e) { notify(e.message || 'Lỗi đồng bộ.'); }
      };
      q(el, 'push-save').onclick = async function () {
        try {
          notify('Đang lưu tiến độ lên Cloud...');
          var api = await ensureFirebase();
          var fs = api.fsMod;
          var rawMap = collectLocalSaveMap();
          var map = {};
          var rawKeys = Object.keys(rawMap).slice(0, 115);
          var bytes = 0;
          for (var rk = 0; rk < rawKeys.length; rk++) {
            var keyName = rawKeys[rk].slice(0, 120);
            var keyVal = rawMap[rawKeys[rk]];
            if (bytes + keyName.length + keyVal.length > 760000) break;
            map[keyName] = keyVal;
            bytes += keyName.length + keyVal.length;
          }
          var saveRef = fs.doc(api.db, 'users', currentUser.uid, 'saves', 'auto_main');
          var saveSnap = await fs.getDoc(saveRef);
          var snapInfo = readGameTeamSnapshot();
          var goldLex = getGlobalOrLexical('gold');
          var fields = {
            label: 'Auto Cloud Save',
            schemaVersion: 1,
            playerLevel: snapInfo.playerLevel,
            gold: Math.min(1000000000000, Math.max(0, Number(goldLex != null ? goldLex : (map.gold || 0)) || 0)),
            rolls: Math.min(1000000000, Math.max(0, Number(map.rolls || 0) || 0)),
            charCount: snapInfo.teamSnapshot.length,
            byteSize: bytes,
            saveData: map,
            updatedAt: fs.serverTimestamp()
          };
          if (!saveSnap.exists()) {
            await fs.setDoc(saveRef, Object.assign({ saveId: 'auto_main', ownerUid: currentUser.uid, createdAt: fs.serverTimestamp() }, fields));
          } else {
            await fs.updateDoc(saveRef, fields);
          }
          await syncPublicProfileAndTeam(null);
          notify('Đã lưu Cloud Save thành công (' + Object.keys(map).length + ' mục)!');
        } catch (e) { notify('Lỗi lưu Cloud: ' + (e.message || e)); }
      };
      q(el, 'pull-save').onclick = async function () {
        try {
          var api = await ensureFirebase();
          var fs = api.fsMod;
          var snap = await fs.getDoc(fs.doc(api.db, 'users', currentUser.uid, 'saves', 'auto_main'));
          if (!snap.exists()) { notify('Chưa có bản lưu nào trên Cloud.'); return; }
          var count = applyLocalSaveMap(snap.data().saveData);
          notify('Đã tải ' + count + ' mục về máy! Đang tải lại game...');
          setTimeout(function () { window.location.reload(); }, 500);
        } catch (e) { notify('Lỗi tải Cloud: ' + (e.message || e)); }
      };
      var pwSaveBtn = q(el, 'pw-save');
      if (pwSaveBtn) {
        pwSaveBtn.onclick = async function () {
          var curPw = (q(el, 'cur-pw').value || '');
          var newPw = (q(el, 'new-pw').value || '');
          if (!curPw || newPw.length < 6) {
            notify('Mật khẩu mới cần dài ít nhất 6 ký tự.');
            return;
          }
          try {
            var api = await ensureFirebase();
            var cred = api.authMod.EmailAuthProvider.credential(currentUser.email, curPw);
            await api.authMod.reauthenticateWithCredential(currentUser, cred);
            await api.authMod.updatePassword(currentUser, newPw);
            q(el, 'cur-pw').value = '';
            q(el, 'new-pw').value = '';
            notify('Đã cập nhật mật khẩu thành công!');
          } catch (e) {
            notify(translateAuthErr(e));
          }
        };
      }
    }

    // -----------------------------------------------------------------------
    // FRIENDS + SEARCH (UNIFIED REAL + BOT)
    // -----------------------------------------------------------------------
    function getBlendedFriends() {
      var list = [];
      var botFriendMap = {};
      if (currentUser) {
        for (var f = 0; f < state.friends.length; f++) {
          var fr = state.friends[f];
          var isFrom = fr.fromUid === currentUser.uid;
          list.push({
            isBot: false,
            pairId: fr.pairId,
            uid: isFrom ? fr.toUid : fr.fromUid,
            name: isFrom ? fr.toName : fr.fromName
          });
        }
      }
      var bf = (state.botStore && state.botStore.botFriends) || [];
      for (var b = 0; b < bf.length; b++) {
        var bMeta = findBotMeta(bf[b]);
        if (!bMeta || botFriendMap[bMeta.uid]) continue;
        botFriendMap[bMeta.uid] = true;
        var bp = buildBotProfile(bMeta);
        list.push({
          isBot: true,
          pairId: bMeta.uid,
          uid: bMeta.uid,
          name: bMeta.nickname,
          playerLevel: bMeta.playerLevel,
          power: bp ? bp.power : 0
        });
      }
      return list;
    }

    function renderFriendsSection(el) {
      var allFriends = getBlendedFriends();
      var friendUids = {};
      for (var f = 0; f < allFriends.length; f++) {
        friendUids[allFriends[f].uid] = true;
      }

      var displayResults = state.searchResults;
      var showingDefaultMixed = false;
      if (!displayResults || displayResults.length === 0) {
        showingDefaultMixed = true;
        var botsDefault = getServerBotsMeta().slice(0, 6).map(buildBotProfile).filter(Boolean);
        displayResults = (state.onlineRealPlayers || []).slice(0, 8).concat(botsDefault);
      }

      var incHtml = state.pendingIncoming.length === 0 ? '' :
        '<div class="srng-box"><div style="font-weight:700;color:#fbbf24;margin-bottom:4px">📩 Lời mời kết bạn (' + state.pendingIncoming.length + ')</div>' +
        state.pendingIncoming.map(function (r) {
          return '<div class="srng-row"><span><b>' + esc(r.fromName) + '</b> muốn kết bạn</span>' +
            '<div style="display:flex;gap:5px">' +
            '<button type="button" class="srng-btn pri" data-act="acc-fr" data-id="' + esc(r.pairId) + '">Đồng ý</button>' +
            '<button type="button" class="srng-btn danger" data-act="del-fr" data-id="' + esc(r.pairId) + '">Từ chối</button>' +
            '</div></div>';
        }).join('') + '</div>';

      var gInvHtml = state.guildInvites.length === 0 ? '' :
        '<div class="srng-box"><div style="font-weight:700;color:#c084fc;margin-bottom:4px">🏛️ Lời mời vào Hội Quán (' + state.guildInvites.length + ')</div>' +
        state.guildInvites.map(function (iv) {
          return '<div class="srng-row"><span><b>' + esc(iv.guildName) + '</b> (từ ' + esc(iv.fromName) + ')</span>' +
            '<button type="button" class="srng-btn pri" data-act="go-guild-inv">Xem & Vào</button></div>';
        }).join('') + '</div>';

      var friendsHtml =
        '<div class="srng-box"><div style="font-weight:700;color:#10b981;margin-bottom:4px">👥 Bạn bè trên Server (' + allFriends.length + ')</div>' +
        (allFriends.length === 0
          ? '<div style="color:#94a3b8;font-size:11px">Chưa có bạn bè. Hãy tìm người chơi thật hoặc Bot bên trên để kết bạn!</div>'
          : allFriends.map(function (fr) {
              var alreadyInMyGuild = !fr.isBot && state.guildMembers.some(function (m) { return m.uid === fr.uid; });
              var inviteBtn = state.guild && !alreadyInMyGuild
                ? '<button type="button" class="srng-btn warn" data-act="inv-guild" data-uid="' + esc(fr.uid) + '" data-name="' + esc(fr.name) + '">Mời hội</button>'
                : '';
              var badge = fr.isBot ? '<span class="srng-tag bot">🤖 Bot</span>' : '<span class="srng-tag real">🌐 Thật</span>';
              var subPower = fr.isBot && fr.power ? '<div style="font-size:10px;color:#94a3b8">Lv ' + fr.playerLevel + ' · ⚔️ ' + Number(fr.power).toLocaleString('vi-VN') + '</div>' : '';
              return '<div class="srng-row"><div><span style="font-weight:700">' + esc(fr.name) + '</span>' + badge + subPower + '</div>' +
                '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
                '<button type="button" class="srng-btn pri" data-act="pvp" data-uid="' + esc(fr.uid) + '">⚔️ Đấu</button>' +
                '<button type="button" class="srng-btn sky" data-act="dm" data-uid="' + esc(fr.uid) + '" data-name="' + esc(fr.name) + '">💬</button>' +
                inviteBtn +
                '<button type="button" class="srng-btn danger" data-act="' + (fr.isBot ? 'del-bot-fr' : 'del-fr') + '" data-id="' + esc(fr.pairId) + '">Xóa</button>' +
                '</div></div>';
            }).join('')) + '</div>';

      var searchHtml =
        '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:6px">🔍 Tìm Người chơi thật & Bot Server</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px">' +
        '<input data-ref="search-inp" class="srng-inp" value="' + esc(state.searchQuery) + '" placeholder="Nhập tên người chơi hoặc tên Bot...">' +
        '<button type="button" data-ref="search-btn" class="srng-btn sky" style="white-space:nowrap">Tìm</button>' +
        '</div>' +
        (showingDefaultMixed
          ? '<div style="color:#94a3b8;font-size:10.5px;margin-bottom:4px">' +
            (currentUser
              ? '🌐 Đang hiện người chơi thật & Bot trên Server (' + state.onlineRealPlayers.length + ' người thật đang mở):'
              : '🤖 Đang hiện Bot Server (đăng nhập để thấy & kết bạn Người chơi thật):') +
            '</div>'
          : '') +
        displayResults.map(function (p) {
          var isFriend = !!friendUids[p.uid];
          var isBot = Boolean(p.isBot || isBotUid(p.uid));
          var badge = isBot ? '<span class="srng-tag bot">🤖 Bot</span>' : '<span class="srng-tag real">🌐 Thật</span>';
          var inGuildInv = !isBot && state.guild && !state.guildMembers.some(function (m) { return m.uid === p.uid; });
          return '<div class="srng-row">' +
            '<div><b>' + esc(p.nickname) + '</b>' + badge + ' <div style="color:#94a3b8;font-size:10px">Lv ' + p.playerLevel + ' · ⚔️ ' + Number(p.power || 0).toLocaleString('vi-VN') + (p.guildName ? ' · [' + esc(p.guildName) + ']' : '') + '</div></div>' +
            '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            (!isFriend
              ? '<button type="button" class="srng-btn pri" data-act="' + (isBot ? 'add-bot-fr' : 'add-fr') + '" data-uid="' + esc(p.uid) + '" data-name="' + esc(p.nickname) + '">Kết bạn</button>'
              : '<span style="color:#10b981;font-size:10.5px;padding:4px">Đã KB</span>') +
            (inGuildInv
              ? '<button type="button" class="srng-btn warn" data-act="inv-guild" data-uid="' + esc(p.uid) + '" data-name="' + esc(p.nickname) + '">Mời hội</button>'
              : '') +
            '<button type="button" class="srng-btn sky" data-act="pvp" data-uid="' + esc(p.uid) + '">⚔️ Đấu</button>' +
            '</div></div>';
        }).join('') +
        '</div>';

      el.innerHTML = gInvHtml + incHtml + searchHtml + friendsHtml;

      var sInp = q(el, 'search-inp');
      if (sInp) {
        sInp.oninput = function () { state.searchQuery = sInp.value; };
        sInp.onkeydown = function (ev) { if (ev.key === 'Enter') q(el, 'search-btn').click(); };
      }

      q(el, 'search-btn').onclick = async function () {
        var qRaw = (sInp ? sInp.value : state.searchQuery || '').trim();
        state.searchQuery = qRaw;
        var qLower = qRaw.toLowerCase();
        var results = [];
        var seen = {};

        var allBots = getServerBotsMeta();
        for (var b = 0; b < allBots.length; b++) {
          var bm = allBots[b];
          if (!qLower || bm.nickname.toLowerCase().indexOf(qLower) !== -1) {
            var bp = buildBotProfile(bm);
            if (bp) results.push(bp);
          }
        }

        if (currentUser) {
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            var realResults = [];
            var slug = slugifyNickname(qRaw);
            if (slug.length >= 2) {
              var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
              if (nSnap.exists() && nSnap.data().ownerUid !== currentUser.uid) {
                var pSnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', nSnap.data().ownerUid));
                if (pSnap.exists()) { realResults.push(pSnap.data()); seen[pSnap.data().uid] = true; }
              }
            }
            var listSnap = await fs.getDocs(fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(50)));
            var allReal = [];
            listSnap.forEach(function (d) {
              var item = d.data();
              if (item.uid === currentUser.uid) return;
              allReal.push(item);
              if (!seen[item.uid] && (!qLower || String(item.nicknameLower || item.nickname || '').toLowerCase().indexOf(qLower) !== -1)) {
                realResults.push(item);
                seen[item.uid] = true;
              }
            });
            state.onlineRealPlayers = allReal;
            state.lastOnlineScanAt = Date.now();
            results = realResults.concat(results);
          } catch (e) { notify('Lỗi tìm người chơi thật: ' + (e.message || e)); }
        } else {
          notify('Đang lọc Bot Server (Đăng nhập để tìm thêm Người chơi thật).');
        }

        state.searchResults = results.slice(0, 24);
        renderAll(true);
      };

      el.onclick = async function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-act]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-act');
        try {
          if (act === 'go-guild-inv') {
            var fm = document.getElementById('modal-friends');
            if (fm) fm.style.display = 'none';
            state.guildTab = 'guild';
            if (typeof window.vsOpenGuildHall === 'function') window.vsOpenGuildHall('guild');
            else openModalById('modal-guild-hall');
            return;
          } else if (act === 'add-bot-fr') {
            var bUid = btn.getAttribute('data-uid');
            var bName = btn.getAttribute('data-name') || 'Bot';
            if (state.botStore.botFriends.indexOf(bUid) === -1) {
              state.botStore.botFriends.push(bUid);
              saveBotStore(getActiveUid(), state.botStore);
            }
            updateUnreadBadge();
            notify('Đã kết bạn ngay với ' + bName + ' (🤖 Bot)!');
            renderAll(true);
            return;
          } else if (act === 'del-bot-fr') {
            var remId = btn.getAttribute('data-id');
            state.botStore.botFriends = state.botStore.botFriends.filter(function (id) { return id !== remId; });
            saveBotStore(getActiveUid(), state.botStore);
            updateUnreadBadge();
            notify('Đã xóa Bot khỏi danh sách bạn bè.');
            renderAll(true);
            return;
          } else if (act === 'pvp') {
            startRealPvpBattle(btn.getAttribute('data-uid'));
            return;
          } else if (act === 'dm') {
            openDirectChat(btn.getAttribute('data-uid'), btn.getAttribute('data-name'));
            return;
          } else if (act === 'inv-guild') {
            sendGuildInvite(btn.getAttribute('data-uid'), btn.getAttribute('data-name'));
            return;
          }

          if (!currentUser) {
            state.inlineAuthOpen = true;
            notify('Hãy đăng nhập để kết bạn với người chơi thật!');
            renderAll(true);
            return;
          }

          var api = await ensureFirebase();
          var fs = api.fsMod;
          if (act === 'add-fr') {
            if (!state.myProfile) await syncPublicProfileAndTeam(null);
            var toUid = btn.getAttribute('data-uid');
            var toName = btn.getAttribute('data-name') || 'Player';
            var pid = pairKey(currentUser.uid, toUid);
            var myName = (state.myProfile && state.myProfile.nickname) || getUserDisplayLabel(currentUser) || 'Player';
            await fs.setDoc(fs.doc(api.db, 'friendRequests', pid), {
              pairId: pid,
              fromUid: currentUser.uid,
              toUid: toUid,
              fromName: myName.slice(0, 40),
              toName: toName.slice(0, 40),
              participants: [currentUser.uid, toUid],
              status: 'pending',
              createdAt: fs.serverTimestamp(),
              updatedAt: fs.serverTimestamp()
            });
            notify('Đã gửi lời mời kết bạn tới ' + toName + '!');
          } else if (act === 'acc-fr') {
            var idAcc = btn.getAttribute('data-id');
            var nickNow = (state.myProfile && state.myProfile.nickname) || 'Player';
            await fs.updateDoc(fs.doc(api.db, 'friendRequests', idAcc), {
              status: 'accepted',
              toName: nickNow.slice(0, 40),
              updatedAt: fs.serverTimestamp()
            });
            notify('Đã chấp nhận kết bạn!');
          } else if (act === 'del-fr') {
            await fs.deleteDoc(fs.doc(api.db, 'friendRequests', btn.getAttribute('data-id')));
            notify('Đã cập nhật danh sách bạn bè.');
          }
        } catch (e) { notify('Thao tác thất bại: ' + (e.message || e)); }
      };
    }

    // -----------------------------------------------------------------------
    // GUILD + HYBRID BOTS + REAL PLAYER INVITE BROWSER
    // -----------------------------------------------------------------------
    async function sendGuildInvite(toUid, toName) {
      if (!currentUser || !state.guild) { notify('Bạn cần đăng nhập & ở trong Hội Quán mới mời được.'); return; }
      if (isBotUid(toUid)) {
        var gid = state.guild.guildId;
        var list = state.botStore.guildBotsByGuildId[gid] || [];
        if (list.indexOf(toUid) !== -1) {
          notify(toName + ' đã là thành viên của hội rồi!');
          return;
        }
        list.push(toUid);
        state.botStore.guildBotsByGuildId[gid] = list;
        if (!state.botStore.botGuildMessages[gid]) state.botStore.botGuildMessages[gid] = [];
        state.botStore.botGuildMessages[gid].push({
          msgId: 'bgm_join_' + Date.now(),
          senderUid: toUid,
          senderName: toName,
          text: 'Xin chào cả hội [' + state.guild.tag + ']! Rất vui được gia nhập cùng mọi người 🎉',
          createdAt: Date.now(),
          isBot: true
        });
        saveBotStore(getActiveUid(), state.botStore);
        notify('Bot ' + toName + ' đã nhận lời và gia nhập Hội Quán!');
        renderAll(true);
        return;
      }

      if (toUid === currentUser.uid) { notify('Bạn đang ở trong hội rồi.'); return; }
      if (state.guildMembers.some(function (m) { return m.uid === toUid; })) {
        notify(toName + ' đã là thành viên của hội rồi.');
        return;
      }

      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var invId = state.guild.guildId + '__' + toUid;
        var invRef = fs.doc(api.db, 'guildInvites', invId);
        var oldInv = await fs.getDoc(invRef);
        if (oldInv.exists()) {
          var od = oldInv.data();
          if (od && od.status === 'pending') {
            notify('Đã gửi lời mời tới ' + toName + ' trước đó rồi (đang chờ nhận).');
            return;
          }
          if (od && (od.fromUid === currentUser.uid || od.toUid === currentUser.uid)) {
            await fs.deleteDoc(invRef);
          }
        }
        var safeGName = (String(state.guild.name || '').trim() || 'Guild').slice(0, 40);
        if (safeGName.length < 2) safeGName = 'Guild';
        var safeFromName = (String((state.myProfile && state.myProfile.nickname) || '').trim() || 'Leader').slice(0, 40);
        var safeToName = (String(toName || '').trim() || 'Player').slice(0, 40);
        await fs.setDoc(invRef, {
          inviteId: invId,
          guildId: state.guild.guildId,
          guildName: safeGName,
          fromUid: currentUser.uid,
          fromName: safeFromName,
          toUid: toUid,
          toName: safeToName,
          status: 'pending',
          createdAt: fs.serverTimestamp(),
          updatedAt: fs.serverTimestamp()
        });
        notify('Đã gửi lời mời vào hội "' + safeGName + '" tới ' + safeToName + '!');
      } catch (e) { notify('Không thể mời vào hội: ' + (e.message || e)); }
    }

    function getGuildBotProfiles(guildId) {
      if (!guildId || !state.botStore || !state.botStore.guildBotsByGuildId) return [];
      var ids = state.botStore.guildBotsByGuildId[guildId] || [];
      var out = [];
      for (var i = 0; i < ids.length; i++) {
        var bp = getBotProfile(ids[i]);
        if (bp) out.push(bp);
      }
      return out;
    }

    function renderGuildSection(el) {
      var invHtml = state.guildInvites.length === 0 ? '' :
        '<div class="srng-box"><div style="font-weight:700;color:#fbbf24;margin-bottom:4px">💌 Lời mời vào Hội Quán (' + state.guildInvites.length + ')</div>' +
        state.guildInvites.map(function (iv) {
          return '<div class="srng-row"><span><b>' + esc(iv.guildName) + '</b> (từ ' + esc(iv.fromName) + ')</span>' +
            '<div style="display:flex;gap:5px">' +
            '<button type="button" class="srng-btn pri" data-gact="acc-inv" data-id="' + esc(iv.inviteId) + '" data-gid="' + esc(iv.guildId) + '" data-gname="' + esc(iv.guildName) + '">Vào hội</button>' +
            '<button type="button" class="srng-btn danger" data-gact="del-inv" data-id="' + esc(iv.inviteId) + '">Từ chối</button>' +
            '</div></div>';
        }).join('') + '</div>';

      if (!currentUser || !state.myProfile || !state.myProfile.guildId || !state.guild) {
        var botGuildHtml =
          '<div class="srng-box"><div style="font-weight:700;color:#a5b4fc;margin-bottom:5px">🤖 Hội Quán Bot trên Server (Thử sức giao hữu)</div>' +
          BOT_GUILDS_META.map(function (bg) {
            return '<div class="srng-row">' +
              '<div><b style="color:#fbbf24">[' + esc(bg.tag) + '] ' + esc(bg.name) + '</b><div style="font-size:10px;color:#94a3b8">' + esc(bg.desc) + '</div></div>' +
              '<button type="button" class="srng-btn sky" data-gact="gpvp" data-uid="' + esc(bg.leaderUid) + '" style="white-space:nowrap">⚔️ Đấu hội trưởng</button>' +
              '</div>';
          }).join('') + '</div>';

        el.innerHTML = invHtml +
          '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:6px">🏛️ Tạo Hội Quán Mới (Mời được cả Người Thật & Bot)</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px">' +
          '<input data-ref="g-name" class="srng-inp" maxlength="40" value="' + esc(state.guildNameInput) + '" placeholder="Tên Hội Quán (2-40 ký tự)">' +
          '<input data-ref="g-tag" class="srng-inp" maxlength="6" value="' + esc(state.guildTagInput) + '" placeholder="Tag viết tắt (vd: SRNG)">' +
          '<button type="button" data-ref="g-create" class="srng-btn pri">' + (currentUser ? 'Thành lập Hội Quán' : '🔐 Đăng nhập để Thành lập Hội') + '</button>' +
          '</div></div>' + botGuildHtml;

        var gNameInp = q(el, 'g-name');
        var gTagInp = q(el, 'g-tag');
        if (gNameInp) gNameInp.oninput = function () { state.guildNameInput = gNameInp.value; };
        if (gTagInp) gTagInp.oninput = function () { state.guildTagInput = gTagInp.value; };

        var createBtn = q(el, 'g-create');
        if (createBtn) {
          createBtn.onclick = async function () {
            if (!currentUser) {
              state.inlineAuthOpen = true;
              notify('Hãy đăng nhập tài khoản để lập Hội Quán Online!');
              renderAll(true);
              return;
            }
            var gName = (gNameInp ? gNameInp.value : state.guildNameInput || '').trim();
            var gTag = (gTagInp ? gTagInp.value : state.guildTagInput || 'GUILD').trim().toUpperCase().slice(0, 6);
            if (gName.length < 2) { notify('Tên hội phải có ít nhất 2 ký tự.'); return; }
            if (gTag.length < 2) gTag = 'GV';
            try {
              var api = await ensureFirebase();
              var fs = api.fsMod;
              if (!state.myProfile) await syncPublicProfileAndTeam(null);
              var gid = 'g_' + Date.now() + '_' + currentUser.uid.slice(0, 6);
              var me = state.myProfile || readGameTeamSnapshot();
              var nick = ((me && me.nickname) || getUserDisplayLabel(currentUser) || 'Leader').slice(0, 40);
              var myPow = Math.max(0, Math.min(1000000000000, Math.round(Number((me && me.power) || 0) || 0)));
              var myLv = Math.max(1, Math.min(1000000, Math.floor(Number((me && me.playerLevel) || 1) || 1)));

              await fs.setDoc(fs.doc(api.db, 'guilds', gid), {
                guildId: gid,
                name: gName,
                nameLower: gName.toLowerCase().slice(0, 40),
                tag: gTag,
                leaderUid: currentUser.uid,
                leaderName: nick,
                description: 'Hội quán Silly RNG',
                memberCount: 1,
                totalPower: myPow,
                createdAt: fs.serverTimestamp(),
                updatedAt: fs.serverTimestamp()
              });
              await fs.setDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid), {
                uid: currentUser.uid,
                guildId: gid,
                nickname: nick,
                role: 'leader',
                playerLevel: myLv,
                power: myPow,
                joinedAt: fs.serverTimestamp(),
                updatedAt: fs.serverTimestamp()
              });
              await fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
                guildId: gid,
                guildName: gName.slice(0, 48),
                updatedAt: fs.serverTimestamp()
              });
              state.guildNameInput = '';
              state.guildTagInput = '';
              notify('Đã lập Hội Quán [' + gTag + '] ' + gName + '!');
            } catch (e) { notify('Lỗi tạo hội: ' + (e.message || e)); }
          };
        }
      } else {
        var g = state.guild;
        var isLeader = g.leaderUid === currentUser.uid;
        var guildBots = getGuildBotProfiles(g.guildId);
        var memberUidMap = {};
        for (var gm = 0; gm < state.guildMembers.length; gm++) {
          memberUidMap[state.guildMembers[gm].uid] = true;
        }

        // Build list of inviteable real friends + online real players (excluding self & current guild members)
        var inviteCandidates = [];
        var seenCand = {};
        seenCand[currentUser.uid] = true;
        for (var rf = 0; rf < state.friends.length; rf++) {
          var fr = state.friends[rf];
          var fUid = fr.fromUid === currentUser.uid ? fr.toUid : fr.fromUid;
          var fName = fr.fromUid === currentUser.uid ? fr.toName : fr.fromName;
          if (!fUid || seenCand[fUid] || memberUidMap[fUid]) continue;
          seenCand[fUid] = true;
          inviteCandidates.push({ uid: fUid, nickname: fName, isFriend: true, playerLevel: null, power: null, guildName: '' });
        }
        for (var rp = 0; rp < state.onlineRealPlayers.length; rp++) {
          var p = state.onlineRealPlayers[rp];
          if (!p || !p.uid || seenCand[p.uid] || memberUidMap[p.uid]) continue;
          seenCand[p.uid] = true;
          inviteCandidates.push({ uid: p.uid, nickname: p.nickname, isFriend: false, playerLevel: p.playerLevel, power: p.power, guildName: p.guildName || '' });
        }

        var combinedMembers = state.guildMembers.map(function (m) {
          return Object.assign({}, m, { isBot: false });
        }).concat(guildBots.map(function (bp) {
          return {
            uid: bp.uid,
            nickname: bp.nickname,
            role: 'bot',
            playerLevel: bp.playerLevel,
            power: bp.power,
            isBot: true
          };
        }));
        combinedMembers.sort(function (a, b) { return (b.power || 0) - (a.power || 0); });

        el.innerHTML = invHtml +
          '<div class="srng-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div><span style="color:#fbbf24;font-weight:700">[' + esc(g.tag) + '] ' + esc(g.name) + '</span><div style="font-size:10.5px;color:#94a3b8">Thành viên: ' + state.guildMembers.length + ' Thật + ' + guildBots.length + ' Bot · Hội trưởng: ' + esc(g.leaderName) + '</div></div>' +
          '<button type="button" data-ref="g-leave" class="srng-btn danger">' + (isLeader && state.guildMembers.length <= 1 ? 'Giải tán' : 'Rời hội') + '</button>' +
          '</div></div>' +
          '<div class="srng-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
          '<span style="font-weight:700;color:#38bdf8">📨 Mời Người Chơi Thật Vào Hội</span>' +
          '<button type="button" data-ref="g-scan-real" class="srng-btn sky" style="padding:4px 8px;font-size:10.5px">' + (state.onlineScanBusy ? 'Đang quét...' : '🔄 Quét người thật') + '</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;margin-bottom:6px"><input data-ref="inv-nick" class="srng-inp" value="' + esc(state.guildInvNickInput) + '" placeholder="Tìm theo tên người chơi thật..."><button type="button" data-ref="inv-send" class="srng-btn pri" style="white-space:nowrap">Mời</button></div>' +
          (inviteCandidates.length === 0
            ? '<div style="color:#94a3b8;font-size:10.5px;margin-bottom:6px">Chưa thấy người chơi thật khác ngoài hội. Bấm <b>🔄 Quét người thật</b> hoặc nhập tên để mời.</div>'
            : '<div style="max-height:155px;overflow-y:auto;border:1px solid #1b2435;border-radius:8px;padding:0 6px;margin-bottom:6px">' +
              inviteCandidates.slice(0, 15).map(function (c) {
                var metaStr = c.playerLevel != null
                  ? ('Lv ' + c.playerLevel + ' · ⚔️ ' + Number(c.power || 0).toLocaleString('vi-VN') + (c.guildName ? ' · [' + esc(c.guildName) + ']' : ''))
                  : (c.isFriend ? 'Bạn bè thật' : '');
                return '<div class="srng-row">' +
                  '<div><b>' + esc(c.nickname) + '</b> <span class="srng-tag real">' + (c.isFriend ? '❤️ Bạn thật' : '🌐 Thật') + '</span>' +
                  (metaStr ? '<div style="font-size:10px;color:#94a3b8">' + metaStr + '</div>' : '') +
                  '</div>' +
                  '<button type="button" class="srng-btn pri" data-gact="inv-real" data-uid="' + esc(c.uid) + '" data-name="' + esc(c.nickname) + '" style="white-space:nowrap">📨 Mời hội</button>' +
                  '</div>';
              }).join('') +
              '</div>') +
          '<button type="button" data-ref="g-add-bot" class="srng-btn sky" style="width:100%">🤖 Tuyển thêm 1 Bot Server vào Hội</button>' +
          '</div>' +
          '<div class="srng-box"><div style="font-weight:700;color:#10b981;margin-bottom:4px">👥 Thành viên Hội (' + combinedMembers.length + ')</div>' +
          combinedMembers.map(function (m) {
            var tagBadge = m.isBot ? '<span class="srng-tag bot">🤖 Bot</span>' : '<span class="srng-tag real">🌐</span>';
            return '<div class="srng-row"><span>' + (m.role === 'leader' ? '👑 ' : '') + '<b>' + esc(m.nickname) + '</b>' + tagBadge + ' <small style="color:#94a3b8">Lv ' + m.playerLevel + '</small></span>' +
              '<div style="display:flex;gap:4px;align-items:center"><span style="color:#cbd5e1;font-size:10.5px">⚔️ ' + Number(m.power || 0).toLocaleString('vi-VN') + '</span>' +
              (m.uid !== currentUser.uid ? '<button type="button" class="srng-btn sky" data-gact="gpvp" data-uid="' + esc(m.uid) + '">⚔️</button>' : '') +
              (m.isBot ? '<button type="button" class="srng-btn danger" data-gact="kick-bot" data-uid="' + esc(m.uid) + '">Loại</button>' : '') +
              '</div></div>';
          }).join('') + '</div>';

        var invNickInp = q(el, 'inv-nick');
        if (invNickInp) invNickInp.oninput = function () { state.guildInvNickInput = invNickInp.value; };

        var scanBtn = q(el, 'g-scan-real');
        if (scanBtn) {
          scanBtn.onclick = function () {
            refreshOnlineRealPlayers(true).then(function () { renderAll(true); });
          };
        }

        q(el, 'g-add-bot').onclick = function () {
          var existingIds = state.botStore.guildBotsByGuildId[g.guildId] || [];
          var allBots = getServerBotsMeta();
          var picked = null;
          for (var i = 0; i < allBots.length; i++) {
            if (existingIds.indexOf(allBots[i].uid) === -1) { picked = allBots[i]; break; }
          }
          if (!picked) {
            notify('Tất cả Bot trên server đều đã ở trong hội của bạn!');
            return;
          }
          sendGuildInvite(picked.uid, picked.nickname);
        };

        q(el, 'inv-send').onclick = async function () {
          var rawNick = (invNickInp ? invNickInp.value : state.guildInvNickInput || '').trim();
          var slug = slugifyNickname(rawNick);
          if (rawNick.length < 2) { notify('Hãy nhập Nickname hợp lệ (tối thiểu 2 ký tự).'); return; }
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            var targetUid = '';
            var targetName = rawNick;
            if (slug.length >= 2) {
              var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
              if (nSnap.exists()) {
                targetUid = nSnap.data().ownerUid;
                targetName = nSnap.data().nickname;
              }
            }
            if (!targetUid) {
              var qLow = rawNick.toLowerCase();
              var pSnap = await fs.getDocs(fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(50)));
              pSnap.forEach(function (docSnap) {
                var item = docSnap.data();
                if (!targetUid && item && item.uid !== currentUser.uid) {
                  var low = String(item.nicknameLower || item.nickname || '').toLowerCase();
                  if (low === qLow || low.indexOf(qLow) !== -1) {
                    targetUid = item.uid;
                    targetName = item.nickname;
                  }
                }
              });
            }
            if (!targetUid) { notify('Không tìm thấy người chơi thật tên "' + rawNick + '".'); return; }
            if (targetUid === currentUser.uid) { notify('Bạn đã ở trong hội rồi.'); return; }
            state.guildInvNickInput = '';
            await sendGuildInvite(targetUid, targetName);
          } catch (e) { notify('Lỗi mời hội: ' + (e.message || e)); }
        };

        q(el, 'g-leave').onclick = async function () {
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            var gid = g.guildId;
            if (isLeader && state.guildMembers.length <= 1) {
              await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid));
              await fs.deleteDoc(fs.doc(api.db, 'guilds', gid));
            } else {
              await fs.updateDoc(fs.doc(api.db, 'guilds', gid), {
                memberCount: Math.max(1, Math.floor((Number(g.memberCount) || 1) - 1)),
                updatedAt: fs.serverTimestamp()
              });
              await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid));
            }
            await fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
              guildId: '',
              guildName: '',
              updatedAt: fs.serverTimestamp()
            });
            notify('Đã rời Hội Quán.');
          } catch (e) { notify('Không thể rời hội: ' + (e.message || e)); }
        };
      }

      el.onclick = async function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-gact]') : null;
        if (!btn) return;
        var gact = btn.getAttribute('data-gact');
        if (gact === 'gpvp') {
          startRealPvpBattle(btn.getAttribute('data-uid'));
          return;
        }
        if (gact === 'inv-real') {
          sendGuildInvite(btn.getAttribute('data-uid'), btn.getAttribute('data-name') || 'Player');
          return;
        }
        if (gact === 'kick-bot' && state.guild) {
          var kUid = btn.getAttribute('data-uid');
          var arr = state.botStore.guildBotsByGuildId[state.guild.guildId] || [];
          state.botStore.guildBotsByGuildId[state.guild.guildId] = arr.filter(function (id) { return id !== kUid; });
          saveBotStore(getActiveUid(), state.botStore);
          notify('Đã đưa Bot ra khỏi hội.');
          renderAll(true);
          return;
        }
        if (!currentUser) return;
        var api = await ensureFirebase();
        var fs = api.fsMod;
        try {
          if (gact === 'acc-inv') {
            if (state.myProfile && state.myProfile.guildId) {
              notify('Hãy rời Hội Quán hiện tại trước khi nhận lời mời mới.');
              return;
            }
            var gid = btn.getAttribute('data-gid');
            var gname = btn.getAttribute('data-gname');
            var invId = btn.getAttribute('data-id');
            var me = state.myProfile || readGameTeamSnapshot();
            var nick = String(me.nickname || 'Player').slice(0, 40);
            var gSnap = await fs.getDoc(fs.doc(api.db, 'guilds', gid));
            if (!gSnap.exists()) { notify('Hội Quán này không còn tồn tại.'); return; }
            var gData = gSnap.data();

            await fs.setDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid), {
              uid: currentUser.uid,
              guildId: gid,
              nickname: nick,
              role: 'member',
              playerLevel: Math.max(1, Math.floor(Number(me.playerLevel || 1))),
              power: Math.max(0, Math.round(Number(me.power || 0))),
              joinedAt: fs.serverTimestamp(),
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'guilds', gid), {
              memberCount: Math.floor(Math.min(50, (Number(gData.memberCount) || 1) + 1)),
              totalPower: Math.round(Number(gData.totalPower || 0) + Number(me.power || 0)),
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'guildInvites', invId), {
              status: 'accepted',
              toName: nick,
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
              guildId: gid,
              guildName: String(gname || '').slice(0, 48),
              updatedAt: fs.serverTimestamp()
            });
            notify('Đã gia nhập Hội Quán ' + gname + '!');
          } else if (gact === 'del-inv') {
            await fs.deleteDoc(fs.doc(api.db, 'guildInvites', btn.getAttribute('data-id')));
            notify('Đã từ chối lời mời vào hội.');
          }
        } catch (e) { notify('Lỗi xử lý Hội Quán: ' + (e.message || e)); }
      };
    }

    // -----------------------------------------------------------------------
    // CHAT SECTION (guildOnly = true inside #modal-guild-hall, false inside #modal-friends)
    // -----------------------------------------------------------------------
    function msgTimeMs(m) {
      if (!m || !m.createdAt) return Date.now();
      if (typeof m.createdAt === 'number') return m.createdAt;
      if (typeof m.createdAt.toMillis === 'function') return m.createdAt.toMillis();
      return Date.now();
    }

    function renderChatSection(el, guildOnly) {
      var hasGuild = Boolean(currentUser && state.myProfile && state.myProfile.guildId && state.guild);
      var activePartner = guildOnly ? null : state.activeChatPartner;
      var allFriends = guildOnly ? [] : getBlendedFriends();

      // Auto-pick first friend in Friends->Chat if none selected and no guild
      if (!guildOnly && !activePartner && !hasGuild && allFriends.length > 0) {
        openDirectChat(allFriends[0].uid, allFriends[0].name);
        return;
      }

      var threadBtns = guildOnly ? '' : allFriends.map(function (fr) {
        var isOn = activePartner && activePartner.uid === fr.uid;
        return '<button type="button" class="srng-btn ' + (isOn ? 'pri' : '') + '" data-chat-uid="' + esc(fr.uid) + '" data-chat-name="' + esc(fr.name) + '">' + (fr.isBot ? '🤖 ' : '') + esc(fr.name) + '</button>';
      }).join('');

      var activeMessages = [];
      if (activePartner) {
        activeMessages = state.directMessages;
      } else if (hasGuild) {
        var botMsgs = (state.botStore && state.botStore.botGuildMessages && state.botStore.botGuildMessages[state.guild.guildId]) || [];
        activeMessages = state.guildMessages.concat(botMsgs);
        activeMessages.sort(function (a, b) { return msgTimeMs(a) - msgTimeMs(b); });
      }

      var channelTitle = activePartner
        ? ('💬 Nhắn riêng với ' + (activePartner.isBot ? '🤖 ' : '') + activePartner.name)
        : (hasGuild
            ? ('🏛️ Chat Hội: ' + state.guild.name)
            : (guildOnly
                ? '🏛️ Bạn chưa tham gia Hội Quán nào (hãy lập hội ở tab Hội Quán trước!)'
                : '💬 Hãy kết bạn với Bot hoặc Người chơi thật để bắt đầu nhắn tin'));

      var myUid = getActiveUid();
      el.innerHTML =
        '<div class="srng-box">' +
        (!guildOnly
          ? '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">' +
            (hasGuild ? '<button type="button" data-ref="chat-guild-btn" class="srng-btn ' + (!activePartner ? 'sky' : '') + '">🏛️ Chat Hội</button>' : '') +
            threadBtns +
            '</div>'
          : '') +
        '<div style="font-weight:700;color:#38bdf8;margin-bottom:5px;font-size:11.5px">' + esc(channelTitle) + '</div>' +
        '<div class="srng-chat-box" data-ref="chat-scroll">' +
        (activeMessages.length === 0
          ? '<div style="color:#64748b;font-size:11px;text-align:center;margin:auto">Chưa có tin nhắn nào. Hãy gửi lời chào!</div>'
          : activeMessages.map(function (m) {
              var isMe = m.senderUid === myUid;
              return '<div class="srng-msg' + (isMe ? ' me' : '') + '">' +
                '<div style="font-size:9.5px;color:#94a3b8"><b>' + esc(m.senderName) + '</b> · ' + esc(formatTime(m.createdAt)) + '</div>' +
                '<div>' + esc(m.text) + '</div></div>';
            }).join('')) +
        '</div>' +
        ((activePartner || hasGuild)
          ? '<div style="display:flex;gap:6px"><input data-ref="chat-inp" class="srng-inp" maxlength="400" placeholder="Nhập tin nhắn..."><button type="button" data-ref="chat-send" class="srng-btn pri" style="white-space:nowrap">Gửi</button></div>'
          : '') +
        '</div>';

      var scrollBox = q(el, 'chat-scroll');
      if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

      var guildBtn = q(el, 'chat-guild-btn');
      if (guildBtn) {
        guildBtn.onclick = function () {
          state.activeChatPartner = null;
          renderAll(true);
        };
      }

      var pBtns = el.querySelectorAll('button[data-chat-uid]');
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].onclick = function () {
          openDirectChat(this.getAttribute('data-chat-uid'), this.getAttribute('data-chat-name'));
        };
      }

      var sendBtn = q(el, 'chat-send');
      var inp = q(el, 'chat-inp');
      async function sendCurrentMsg() {
        if (!inp) return;
        var text = (inp.value || '').trim().slice(0, 400);
        if (!text) return;
        inp.value = '';
        var myName = ((state.myProfile && state.myProfile.nickname) || getUserDisplayLabel(currentUser) || 'Bạn').slice(0, 40);
        var msgId = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

        if (activePartner && isBotUid(activePartner.uid)) {
          var bUid = activePartner.uid;
          if (!state.botStore.botDms[bUid]) state.botStore.botDms[bUid] = [];
          state.botStore.botDms[bUid].push({
            msgId: msgId,
            senderUid: myUid,
            senderName: myName,
            text: text,
            createdAt: Date.now()
          });
          state.botStore.botDms[bUid] = state.botStore.botDms[bUid].slice(-40);
          saveBotStore(myUid, state.botStore);
          state.directMessages = state.botStore.botDms[bUid].slice();
          renderAll(true);

          setTimeout(function () {
            var replyText = generateBotReplyText(activePartner.name, text, false);
            state.botStore.botDms[bUid].push({
              msgId: 'bm_' + Date.now(),
              senderUid: bUid,
              senderName: activePartner.name,
              text: replyText,
              createdAt: Date.now()
            });
            state.botStore.botDms[bUid] = state.botStore.botDms[bUid].slice(-40);
            saveBotStore(getActiveUid(), state.botStore);
            if (state.activeChatPartner && state.activeChatPartner.uid === bUid) {
              state.directMessages = state.botStore.botDms[bUid].slice();
              renderAll();
            }
          }, 650);
          return;
        }

        if (!currentUser) {
          notify('Hãy đăng nhập để nhắn tin với người chơi thật!');
          return;
        }
        try {
          var api = await ensureFirebase();
          var fs = api.fsMod;
          if (activePartner) {
            var cid = pairKey(currentUser.uid, activePartner.uid);
            await fs.setDoc(fs.doc(api.db, 'directChats', cid, 'messages', msgId), {
              msgId: msgId,
              channelId: cid,
              senderUid: currentUser.uid,
              senderName: myName,
              text: text,
              createdAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'directChats', cid), {
              lastMessage: text,
              lastSenderUid: currentUser.uid,
              updatedAt: fs.serverTimestamp()
            });
          } else if (hasGuild) {
            var gid = state.guild.guildId;
            await fs.setDoc(fs.doc(api.db, 'guilds', gid, 'messages', msgId), {
              msgId: msgId,
              channelId: gid,
              senderUid: currentUser.uid,
              senderName: myName,
              text: text,
              createdAt: fs.serverTimestamp()
            });

            var gBots = getGuildBotProfiles(gid);
            if (gBots.length > 0 && Math.random() < 0.65) {
              var responder = gBots[Math.floor(Math.random() * gBots.length)];
              setTimeout(function () {
                if (!currentUser || !state.guild || state.guild.guildId !== gid) return;
                if (!state.botStore.botGuildMessages[gid]) state.botStore.botGuildMessages[gid] = [];
                state.botStore.botGuildMessages[gid].push({
                  msgId: 'bgm_' + Date.now(),
                  senderUid: responder.uid,
                  senderName: responder.nickname + ' (🤖)',
                  text: generateBotReplyText(responder.nickname, text, true),
                  createdAt: Date.now(),
                  isBot: true
                });
                state.botStore.botGuildMessages[gid] = state.botStore.botGuildMessages[gid].slice(-30);
                saveBotStore(getActiveUid(), state.botStore);
                renderAll();
              }, 750);
            }
          }
        } catch (e) { notify('Gửi tin nhắn thất bại: ' + (e.message || e)); }
      }
      if (sendBtn) sendBtn.onclick = sendCurrentMsg;
      if (inp) inp.onkeydown = function (ev) { if (ev.key === 'Enter') sendCurrentMsg(); };
    }

    // -----------------------------------------------------------------------
    // PVP SECTION (REAL FRIENDS + SERVER BOTS)
    // -----------------------------------------------------------------------
    function renderPvpSection(el) {
      var realFriends = currentUser
        ? state.friends.map(function (fr) {
            var isFrom = fr.fromUid === currentUser.uid;
            return {
              uid: isFrom ? fr.toUid : fr.fromUid,
              name: isFrom ? fr.toName : fr.fromName,
              isBot: false
            };
          })
        : [];
      var serverBots = getServerBotsMeta().map(buildBotProfile).filter(Boolean);
      var myUid = getActiveUid();

      var mergedMatches = state.pvpMatches.map(function (m) {
        var ms = m.createdAt && typeof m.createdAt.toMillis === 'function' ? m.createdAt.toMillis() : (Number(m.createdAtMs) || 0);
        return Object.assign({}, m, { _sortMs: ms, isBot: Boolean(m.isBot) });
      }).concat(((state.botStore && state.botStore.botPvpMatches) || []).map(function (bm) {
        return Object.assign({}, bm, { _sortMs: Number(bm.createdAtMs) || 0, isBot: true });
      }));
      mergedMatches.sort(function (a, b) { return b._sortMs - a._sortMs; });
      mergedMatches = mergedMatches.slice(0, 20);

      el.innerHTML =
        '<div class="srng-box">' +
        '<div style="font-weight:700;color:#fbbf24;margin-bottom:5px">⚔️ Giao hữu đội hình thật (Server Thật + Bot)</div>' +
        '<div style="color:#94a3b8;font-size:11px;margin-bottom:8px">Đấu 5v5 theo lượt bằng đội hình thật của bạn với bạn bè thật hoặc dàn Bot Server từ dễ đến Boss!</div>' +
        (realFriends.length > 0
          ? '<div style="font-size:10.5px;font-weight:700;color:#10b981;margin:4px 0">🌐 Bạn bè thật</div>' +
            realFriends.map(function (rf) {
              return '<div class="srng-row"><b>' + esc(rf.name) + ' <span class="srng-tag real">Thật</span></b><button type="button" class="srng-btn pri" data-pvp-uid="' + esc(rf.uid) + '">⚔️ Đấu 5v5</button></div>';
            }).join('')
          : '') +
        '<div style="font-size:10.5px;font-weight:700;color:#a5b4fc;margin:6px 0 3px">🤖 Đấu trường Bot Server (' + serverBots.length + ' đối thủ)</div>' +
        serverBots.map(function (bp) {
          return '<div class="srng-row">' +
            '<div><b>' + esc(bp.nickname) + '</b> <span class="srng-tag bot">' + esc(bp.rankName) + '</span><div style="font-size:10px;color:#94a3b8">Lv ' + bp.playerLevel + ' · ⚔️ ' + Number(bp.power || 0).toLocaleString('vi-VN') + '</div></div>' +
            '<button type="button" class="srng-btn sky" data-pvp-uid="' + esc(bp.uid) + '">⚔️ Thách đấu</button></div>';
        }).join('') +
        '</div>' +
        '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:4px">📜 Lịch sử đấu gần đây (' + mergedMatches.length + ')</div>' +
        (mergedMatches.length === 0
          ? '<div style="color:#64748b;font-size:11px">Chưa có trận PvP nào được ghi nhận.</div>'
          : mergedMatches.map(function (m) {
              var iWon = m.winnerUid === myUid;
              var tag = m.isBot ? '<span class="srng-tag bot">Bot</span>' : '<span class="srng-tag real">Thật</span>';
              return '<div class="srng-row" style="flex-direction:column;align-items:flex-start;gap:2px">' +
                '<div style="font-weight:700;color:' + (iWon ? '#10b981' : '#fb7185') + '">' + (iWon ? '🏆 THẮNG' : '💀 THUA') + ' · ' + esc(m.challengerName) + ' vs ' + esc(m.opponentName) + ' ' + tag + '</div>' +
                '<div style="font-size:10.5px;color:#94a3b8">' + esc(m.summaryText) + '</div>' +
                '</div>';
            }).join('')) +
        '</div>';

      var btns = el.querySelectorAll('button[data-pvp-uid]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].onclick = function () {
          startRealPvpBattle(this.getAttribute('data-pvp-uid'));
        };
      }
    }

    // -----------------------------------------------------------------------
    // UNIFIED MOUNT RENDERERS (Focus-safe & Native Modal Integrated)
    // -----------------------------------------------------------------------
    function mountIsTyping(mountEl) {
      if (!mountEl) return false;
      var active = document.activeElement;
      return Boolean(active && mountEl.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA'));
    }

    function renderFriendsMount(force) {
      var mount = document.getElementById('srng-mount-friends');
      var modal = document.getElementById('modal-friends');
      if (!mount || (!force && !isModalVisible(modal))) return;
      if (!force && mountIsTyping(mount)) return;

      var mc = modal ? modal.querySelector('.modal-content') : null;
      var savedScroll = mc ? mc.scrollTop : 0;

      var isLegacy = state.friendsTab === 'legacy';
      toggleLegacyNode(document.getElementById('vx-fr-tabs'), isLegacy);
      toggleLegacyNode(document.getElementById('vx-fr-body'), isLegacy);

      mount.innerHTML =
        buildAuthBarHtml(true) +
        '<div class="srng-tabs t4" style="flex-shrink:0">' +
        '<button type="button" data-ftab="friends" class="' + (state.friendsTab === 'friends' ? 'on' : '') + '">👥 Bạn bè</button>' +
        '<button type="button" data-ftab="chat" class="' + (state.friendsTab === 'chat' ? 'on' : '') + '">💬 Nhắn tin</button>' +
        '<button type="button" data-ftab="pvp" class="' + (state.friendsTab === 'pvp' ? 'on' : '') + '">⚔️ Giao hữu</button>' +
        '<button type="button" data-ftab="legacy" class="' + (state.friendsTab === 'legacy' ? 'on' : '') + '">📰 BXH & Quà</button>' +
        '</div>' +
        (isLegacy ? '' : '<div class="srng-mount-scroll" data-ref="scroll-body"></div>');

      bindAuthBarEvents(mount);

      var tabBtns = mount.querySelectorAll('button[data-ftab]');
      for (var i = 0; i < tabBtns.length; i++) {
        tabBtns[i].onclick = function () {
          state.friendsTab = this.getAttribute('data-ftab') || 'friends';
          renderFriendsMount(true);
        };
      }

      if (!isLegacy) {
        var bodyEl = q(mount, 'scroll-body');
        if (!currentUser && state.inlineAuthOpen) {
          bodyEl.innerHTML = buildAuthCardHtml();
          bindAuthCardEvents(bodyEl);
        } else if (state.friendsTab === 'friends') {
          renderFriendsSection(bodyEl);
        } else if (state.friendsTab === 'chat') {
          renderChatSection(bodyEl, false);
        } else {
          renderPvpSection(bodyEl);
        }
      }

      if (mc && savedScroll > 0) mc.scrollTop = savedScroll;
    }

    function renderGuildMount(force) {
      var mount = document.getElementById('srng-mount-guild');
      var modal = document.getElementById('modal-guild-hall');
      if (!mount || (!force && !isModalVisible(modal))) return;
      if (!force && mountIsTyping(mount)) return;

      var mc = modal ? modal.querySelector('.modal-content') : null;
      var savedScroll = mc ? mc.scrollTop : 0;

      var isLegacy = state.guildTab === 'legacy';
      toggleLegacyNode(document.getElementById('vx-g-tabs'), isLegacy);
      toggleLegacyNode(document.getElementById('vx-g-body'), isLegacy);
      mount.classList.toggle('compact', isLegacy);

      mount.innerHTML =
        buildAuthBarHtml(true) +
        '<div class="srng-tabs t3" style="flex-shrink:0">' +
        '<button type="button" data-gtab="guild" class="' + (state.guildTab === 'guild' ? 'on' : '') + '">🏛️ Hội Quán</button>' +
        '<button type="button" data-gtab="chat" class="' + (state.guildTab === 'chat' ? 'on' : '') + '">💬 Chat Hội</button>' +
        '<button type="button" data-gtab="legacy" class="' + (state.guildTab === 'legacy' ? 'on' : '') + '">⚔️ Võ Hội / Guild War</button>' +
        '</div>' +
        (isLegacy ? '' : '<div class="srng-mount-scroll" data-ref="scroll-body"></div>');

      bindAuthBarEvents(mount);

      var tabBtns = mount.querySelectorAll('button[data-gtab]');
      for (var i = 0; i < tabBtns.length; i++) {
        tabBtns[i].onclick = function () {
          var nextTab = this.getAttribute('data-gtab') || 'guild';
          if (nextTab === 'legacy' && window.NKG && typeof window.NKG.open === 'function') {
            if (modal) modal.style.display = 'none';
            window.NKG.open();
            return;
          }
          state.guildTab = nextTab;
          renderGuildMount(true);
        };
      }

      if (!isLegacy) {
        var bodyEl = q(mount, 'scroll-body');
        if (!currentUser && state.inlineAuthOpen) {
          bodyEl.innerHTML = buildAuthCardHtml();
          bindAuthCardEvents(bodyEl);
        } else if (state.guildTab === 'chat') {
          renderChatSection(bodyEl, true);
        } else {
          renderGuildSection(bodyEl);
        }
      }

      if (mc && savedScroll > 0) mc.scrollTop = savedScroll;
    }

    function renderProfileMount(force) {
      var mount = document.getElementById('srng-mount-profile');
      var modal = document.getElementById('modal-profile-name');
      if (!mount || (!force && !isModalVisible(modal))) return;
      if (!force && mountIsTyping(mount)) return;

      var mc = modal ? modal.querySelector('.modal-content') : null;
      var savedScroll = mc ? mc.scrollTop : 0;

      // Always keep native #vx-prof-body visible (Rank, Lực chiến, Bộ sưu tập, Thành tựu, Danh hiệu)
      var pBody = document.getElementById('vx-prof-body');
      if (pBody) pBody.style.display = '';

      mount.innerHTML =
        buildAuthBarHtml(false) +
        '<div class="srng-mount-scroll" data-ref="scroll-body"></div>';

      bindAuthBarEvents(mount);
      renderProfileSection(q(mount, 'scroll-body'));

      if (mc && savedScroll > 0) mc.scrollTop = savedScroll;
    }

    function renderFallbackSheet(force) {
      var fbRoot = document.getElementById('srng-fallback-root');
      if (!fbRoot || !sheet || (!force && sheet.style.display === 'none')) return;
      if (!force && mountIsTyping(fbRoot)) return;

      fbRoot.innerHTML =
        buildAuthBarHtml(true) +
        '<div class="srng-tabs" style="flex-shrink:0">' +
        '<button type="button" data-tab="profile" class="' + (state.tab === 'profile' ? 'on' : '') + '">Save & Tên</button>' +
        '<button type="button" data-tab="friends" class="' + (state.tab === 'friends' ? 'on' : '') + '">Bạn bè</button>' +
        '<button type="button" data-tab="guild" class="' + (state.tab === 'guild' ? 'on' : '') + '">Hội quán</button>' +
        '<button type="button" data-tab="chat" class="' + (state.tab === 'chat' ? 'on' : '') + '">Nhắn tin</button>' +
        '<button type="button" data-tab="pvp" class="' + (state.tab === 'pvp' ? 'on' : '') + '">Đấu PvP</button>' +
        '</div>' +
        '<div class="srng-mount-scroll" data-ref="scroll-body"></div>';

      bindAuthBarEvents(fbRoot);
      var tBtns = fbRoot.querySelectorAll('button[data-tab]');
      for (var i = 0; i < tBtns.length; i++) {
        tBtns[i].onclick = function () {
          state.tab = this.getAttribute('data-tab') || 'profile';
          renderFallbackSheet(true);
        };
      }

      var bodyEl = q(fbRoot, 'scroll-body');
      if (!currentUser && (state.tab === 'profile' || state.inlineAuthOpen)) {
        bodyEl.innerHTML = buildAuthCardHtml();
        bindAuthCardEvents(bodyEl);
        return;
      }
      if (state.tab === 'profile') renderProfileSection(bodyEl);
      else if (state.tab === 'friends') renderFriendsSection(bodyEl);
      else if (state.tab === 'guild') renderGuildSection(bodyEl);
      else if (state.tab === 'chat') renderChatSection(bodyEl, false);
      else renderPvpSection(bodyEl);
    }

    function renderAll(force) {
      ensureNativeMounts();
      updateUnreadBadge();
      if (hasNativeServerModals()) {
        renderFriendsMount(force);
        renderGuildMount(force);
        renderProfileMount(force);
      } else {
        renderFallbackSheet(force);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectUnifiedServerUi);
  } else {
    injectUnifiedServerUi();
  }
})();
