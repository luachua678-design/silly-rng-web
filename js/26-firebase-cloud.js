/* =========================================================================
 * 26-firebase-cloud.js — Silly RNG Native Hybrid Server (Real Firebase + Bot)
 * - Không tạo Hub Online tách biệt; gắn trực tiếp vào UI gốc của Server Ảo:
 *   + Hồ sơ gốc (#modal-profile-name / #vx-prof-body): nhúng thẻ Đăng nhập & Cloud Save
 *   + Bạn bè gốc (#modal-friends / #vx-fr-body): gộp chung Người thật & Bot vào
 *     cùng danh sách Bạn, Mời, Tìm, Tin, BXH, Nhắn tin DM, Đội hình & Giao hữu 5v5 thật
 *   + Hội Quán NIKKE gốc (#nkg-ov): đồng bộ tạo/vào hội thật, Mời người thật,
 *     danh sách Hội viên thật + Bot và Chat hội realtime ngay trong sảnh NIKKE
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

  // -------------------------------------------------------------------------
  // SAVE SNAPSHOT HELPERS & WORKBENCH EMULATOR BRIDGE
  // -------------------------------------------------------------------------
  function collectLocalSaveMap() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('__srng_cloud_') === 0) continue;
        var v = localStorage.getItem(k);
        if (typeof v !== 'string') continue;
        // Never upload transient real_<uid> entries inside vsBots to Cloud Save
        if (k === 'vsBots') {
          try {
            var arr = JSON.parse(v);
            if (Array.isArray(arr)) {
              v = JSON.stringify(arr.filter(function (b) { return b && !b.isRealPlayer && String(b.id || '').indexOf('real_') !== 0; }));
            }
          } catch (e) {}
        } else if (k === 'vsFriends') {
          try {
            var fArr = JSON.parse(v);
            if (Array.isArray(fArr)) {
              v = JSON.stringify(fArr.filter(function (id) { return String(id || '').indexOf('real_') !== 0; }));
            }
          } catch (e) {}
        }
        out[k] = v;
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

  // -------------------------------------------------------------------------
  // SHARED UTILS & LEXICAL GAME READERS
  // -------------------------------------------------------------------------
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

  function isRealBotId(id) {
    return typeof id === 'string' && id.indexOf('real_') === 0;
  }

  function uidFromRealId(id) {
    return isRealBotId(id) ? id.slice(5) : '';
  }

  function realIdFromUid(uid) {
    return 'real_' + String(uid || '');
  }

  function getGlobalOrLexical(name) {
    if (window[name] !== undefined) return window[name];
    try {
      if (name === 'rarities' && typeof rarities !== 'undefined') return rarities;
      if (name === 'CHARACTERS' && typeof CHARACTERS !== 'undefined') return CHARACTERS;
      if (name === 'playerTeam' && typeof playerTeam !== 'undefined') return playerTeam;
      if (name === 'unlockedIds' && typeof unlockedIds !== 'undefined') return unlockedIds;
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
      if (name === 'vsFriends' && typeof vsFriends !== 'undefined') return vsFriends;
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

    var calcPower = 0;
    if (window.vx && window.vx.api && typeof window.vx.api.myPow === 'function') {
      try { calcPower = Number(window.vx.api.myPow()) || 0; } catch (e) {}
    }
    if (!calcPower) {
      for (var j = 0; j < units.length; j++) {
        calcPower += Math.round(units[j].atk * 3 + units[j].hp * 0.6);
      }
    }
    var power = Math.min(1000000000000, Math.max(0, Math.round(calcPower)));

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
    if (!u) return readNativePlayerName() || 'Người chơi';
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
      return 'Chủ game cần bật "Email/Password" trong Firebase Console -> Authentication -> Sign-in method để dùng Tài khoản riêng.';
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
      return 'Trình duyệt đang chặn popup Google. Hãy cho phép popup hoặc đăng nhập bằng Tên + Mật khẩu.';
    }
    if (code === 'auth/requires-recent-login') {
      return 'Phiên đăng nhập đã cũ. Hãy đăng xuất rồi đăng nhập lại trước khi đổi mật khẩu.';
    }
    return msg || 'Xác thực thất bại.';
  }

  function formatTime(ts) {
    try {
      var d = ts && typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts || Date.now());
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function msgTimeMs(m) {
    if (!m || !m.createdAt) return Date.now();
    if (typeof m.createdAt === 'number') return m.createdAt;
    if (typeof m.createdAt.toMillis === 'function') return m.createdAt.toMillis();
    return Date.now();
  }

  // -------------------------------------------------------------------------
  // FIREBASE LAZY LOADER & RUNTIME STATE
  // -------------------------------------------------------------------------
  var cloudApi = null;
  var currentUser = null;
  var redirectChecked = false;

  var state = {
    authMode: 'login',
    authUsername: '',
    authPassword: '',
    authShowPw: false,
    authBusy: false,
    authError: '',
    pwChangeOpen: false,
    guildInvSearch: '',
    myProfile: null,
    realProfilesByUid: {},
    friends: [], // accepted friendRequests docs
    pendingIncoming: [], // incoming pending friendRequests
    pendingOutgoing: [], // outgoing pending friendRequests
    guild: null,
    guildMembers: [],
    guildInvites: [],
    guildMessages: [],
    directMessagesByPartner: {}, // uid -> array
    activeDmPartnerUid: null,
    pvpMatches: [],
    onlineScanBusy: false,
    lastOnlineScanAt: 0
  };

  var unsubs = [];
  var activeDmUnsub = null;
  var activeGuildUnsubs = [];

  function clearGuildListeners() {
    while (activeGuildUnsubs.length) {
      try { activeGuildUnsubs.pop()(); } catch (e) {}
    }
  }

  function clearAllListeners() {
    while (unsubs.length) {
      try { unsubs.pop()(); } catch (e) {}
    }
    if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
    clearGuildListeners();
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

  // -------------------------------------------------------------------------
  // NATIVE UI STYLES (Only minimal badges & PvP summary card matching game CSS)
  // -------------------------------------------------------------------------
  function injectHybridStyles() {
    // Clean up any legacy Hub UI remnants if present
    ['srng-cloud-fab', 'srng-cloud-sheet', 'srng-mount-friends', 'srng-mount-guild', 'srng-mount-profile', 'srng-nkg-bridge', 'srng-online-style'].forEach(function (oldId) {
      var el = document.getElementById(oldId);
      if (el) el.remove();
    });

    if (document.getElementById('srng-hybrid-style')) return;
    var style = document.createElement('style');
    style.id = 'srng-hybrid-style';
    style.textContent = [
      '#srng-global-toast{display:none;position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:100025;max-width:92vw;padding:8px 13px;border-radius:10px;background:#0f293a;border:1px solid #00b4d8;font:700 11.5px/1.35 system-ui,sans-serif;color:#e0f2fe;box-shadow:0 8px 24px rgba(0,0,0,.55);pointer-events:none;text-align:center}',
      '.srng-tag{display:inline-block;padding:1px 6px;border-radius:6px;font-size:9.5px;font-weight:700;vertical-align:middle;margin-left:4px}',
      '.srng-tag.real{background:#064e3b;color:#6ee7b7;border:1px solid #10b981}',
      '.srng-tag.bot{background:#1e1b4b;color:#c7d2fe;border:1px solid #6366f1}',
      '.srng-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:5px;background:#090d18;border:1px solid #1f2a44;border-radius:9px;padding:3px;margin:6px 0 8px}',
      '.srng-auth-tabs button{min-height:36px;border:1px solid transparent;border-radius:7px;background:transparent;color:#9aa3c7;font:700 11.5px/1.2 system-ui,sans-serif;cursor:pointer;margin:0}',
      '.srng-auth-tabs button.on{background:#19233c;color:#fff;border-color:#00b4d8}',
      '.srng-pw-wrap{position:relative;display:flex;align-items:center}',
      '.srng-pw-wrap input{padding-right:48px}',
      '.srng-pw-eye{position:absolute;right:4px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:#9aa3c7;font-size:11px;font-weight:700;cursor:pointer;padding:6px 8px}',
      '.srng-err{background:#450a0a;border:1px solid #ef4444;color:#fecaca;border-radius:8px;padding:7px 9px;font-size:11px;line-height:1.35;margin:6px 0}',
      '.srng-nkg-inv-list{max-height:160px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;margin-top:6px}',
      '.srng-nkg-inv-row{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0b1020;border:1px solid #223052;border-radius:8px;padding:6px 8px;font-size:11.5px}',
      '#srng-pvp-arena{display:none;position:fixed;inset:0;z-index:100010;background:rgba(4,7,14,.86);align-items:center;justify-content:center;padding:8px}',
      '#srng-pvp-card{width:100%;max-width:460px;max-height:92dvh;display:flex;flex-direction:column;background:#0d131f;border:1px solid #00b4d8;border-radius:16px;padding:12px;color:#e6edf7;font:400 11.5px/1.35 system-ui,sans-serif;overflow:hidden}',
      '.srng-arena-teams{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:7px 0}',
      '.srng-unit{background:#131c2e;border:1px solid #293854;border-radius:9px;padding:5px 6px;margin-bottom:5px}',
      '.srng-unit.dead{opacity:.42;filter:grayscale(1)}',
      '.srng-hpbar{height:6px;background:#070a10;border-radius:99px;overflow:hidden;margin-top:3px}',
      '.srng-hpbar i{display:block;height:100%;background:#10b981}',
      '.srng-hpbar.enemy i{background:#f43f5e}'
    ].join('');
    document.head.appendChild(style);
  }

  function notify(msg) {
    if (typeof window.vsEscape === 'function') {
      var vc = document.getElementById('vs-toast-container');
      if (vc) {
        var tEl = document.createElement('div');
        tEl.className = 'vs-toast';
        tEl.innerHTML = '<div class="vs-toast-text" style="margin:0">' + esc(msg) + '</div>';
        vc.appendChild(tEl);
        setTimeout(function () { tEl.remove(); }, 3800);
        return;
      }
    }
    var toastEl = document.getElementById('srng-global-toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    setTimeout(function () {
      if (toastEl.textContent === msg) toastEl.style.display = 'none';
    }, 3600);
  }

  // -------------------------------------------------------------------------
  // UNIFIED ROSTER BRIDGE: MERGE REAL PLAYERS INTO NATIVE vsBots & vsFriends
  // -------------------------------------------------------------------------
  function estimateRankStars(rankName, power) {
    var rn = String(rankName || '').toLowerCase();
    if (/bá vương|huyền thoại|truyền thuyết|thần thoại/.test(rn)) return 45;
    if (/quán quân|cao thủ|đại cao thủ/.test(rn)) return 28;
    if (/chiến tướng|tinh anh/.test(rn)) return 18;
    if (/chiến sĩ|dũng sĩ/.test(rn)) return 8;
    return Math.min(60, Math.max(0, Math.floor(Math.sqrt(Math.max(0, Number(power) || 0) / 120))));
  }

  function profileToVirtualResident(profile, prevEntry) {
    if (!profile || !profile.uid) return null;
    var snap = Array.isArray(profile.teamSnapshot) ? profile.teamSnapshot : [];
    var teamIds = [];
    for (var i = 0; i < snap.length && teamIds.length < 5; i++) {
      var u = snap[i];
      if (!u) continue;
      var meta = findCharMeta(u.id) || findCharMeta(u.name);
      if (meta && meta.id && teamIds.indexOf(meta.id) === -1) {
        teamIds.push(meta.id);
      }
    }

    var pool = getGlobalOrLexical('rarities') || [];
    var unlockedCount = Math.min(pool.length || 40, Math.max(teamIds.length, Math.min(80, Math.floor((Number(profile.playerLevel) || 1) * 1.4) + teamIds.length)));
    var unlockedIds = teamIds.slice();
    for (var p = 0; p < pool.length && unlockedIds.length < unlockedCount; p++) {
      if (pool[p] && pool[p].id && unlockedIds.indexOf(pool[p].id) === -1) {
        unlockedIds.push(pool[p].id);
      }
    }

    var updMs = profile.updatedAt && typeof profile.updatedAt.toMillis === 'function'
      ? profile.updatedAt.toMillis()
      : (Number(profile.updatedAtMs) || Date.now());
    // Consider a real player "online" if updated recently (within 6h) or synced in current session
    var isOnline = (Date.now() - updMs) < (6 * 3600 * 1000);

    var realPower = Math.max(0, Number(profile.power) || 0);
    teamIds.__srngPower = realPower;

    return {
      id: realIdFromUid(profile.uid),
      realUid: profile.uid,
      isRealPlayer: true,
      name: String(profile.nickname || 'Player').slice(0, 32),
      gold: 999,
      level: Math.max(1, Number(profile.playerLevel) || 1),
      exp: 0,
      teamIds: teamIds,
      teamSnapshot: snap,
      power: realPower,
      rankName: String(profile.rankName || 'Dũng Sĩ 1'),
      guildId: String(profile.guildId || ''),
      guildName: String(profile.guildName || ''),
      unlockedIds: unlockedIds,
      rankStars: estimateRankStars(profile.rankName, profile.power),
      wins: prevEntry && typeof prevEntry.wins === 'number' ? prevEntry.wins : Math.max(1, Math.floor((Number(profile.playerLevel) || 1) / 3)),
      createdAt: prevEntry ? prevEntry.createdAt : Date.now(),
      lastSimTime: Date.now(),
      offlineSince: isOnline ? null : updMs
    };
  }

  function syncRealProfilesIntoVsBots() {
    var botsArr = getGlobalOrLexical('vsBots');
    if (!Array.isArray(botsArr)) return;

    var myUid = currentUser ? currentUser.uid : '';
    var idxById = {};
    for (var i = botsArr.length - 1; i >= 0; i--) {
      var b = botsArr[i];
      if (!b) { botsArr.splice(i, 1); continue; }
      if (isRealBotId(b.id) || b.isRealPlayer) {
        var rUid = uidFromRealId(b.id) || b.realUid;
        if (!currentUser || !rUid || rUid === myUid || !state.realProfilesByUid[rUid]) {
          botsArr.splice(i, 1);
          continue;
        }
      }
      idxById[b.id] = i;
    }

    if (!currentUser) return;
    var uids = Object.keys(state.realProfilesByUid);
    for (var u = 0; u < uids.length; u++) {
      var uid = uids[u];
      if (uid === myUid) continue;
      var prof = state.realProfilesByUid[uid];
      var rid = realIdFromUid(uid);
      var existingIdx = idxById[rid];
      var mapped = profileToVirtualResident(prof, existingIdx != null ? botsArr[existingIdx] : null);
      if (!mapped) continue;
      if (existingIdx != null) {
        botsArr[existingIdx] = mapped;
      } else {
        botsArr.unshift(mapped);
      }
    }
  }

  function syncRealFriendsIntoVsFriends() {
    var frArr = getGlobalOrLexical('vsFriends');
    if (!Array.isArray(frArr)) return;

    var expectedRealIds = {};
    if (currentUser) {
      for (var i = 0; i < state.friends.length; i++) {
        var f = state.friends[i];
        var partnerUid = f.fromUid === currentUser.uid ? f.toUid : f.fromUid;
        if (partnerUid && partnerUid !== currentUser.uid) {
          expectedRealIds[realIdFromUid(partnerUid)] = true;
          if (!state.realProfilesByUid[partnerUid]) {
            state.realProfilesByUid[partnerUid] = {
              uid: partnerUid,
              nickname: (f.fromUid === currentUser.uid ? f.toName : f.fromName) || 'Player',
              playerLevel: 1,
              power: 0,
              rankName: 'Dũng Sĩ 1',
              teamSnapshot: []
            };
          }
        }
      }
    }

    var changed = false;
    for (var r = frArr.length - 1; r >= 0; r--) {
      if (isRealBotId(frArr[r]) && !expectedRealIds[frArr[r]]) {
        frArr.splice(r, 1);
        changed = true;
      }
    }
    var needIds = Object.keys(expectedRealIds);
    for (var n = 0; n < needIds.length; n++) {
      if (frArr.indexOf(needIds[n]) === -1) {
        frArr.unshift(needIds[n]);
        changed = true;
      }
    }
    if (changed && typeof window.vsSaveFriends === 'function') {
      try { window.vsSaveFriends(); } catch (e) {}
    }
  }

  function purgeRealEntriesFromSavedLists() {
    try {
      var rawB = localStorage.getItem('vsBots');
      if (rawB) {
        var pb = JSON.parse(rawB);
        if (Array.isArray(pb)) {
          var cleanB = pb.filter(function (x) { return x && !x.isRealPlayer && !isRealBotId(x.id); });
          if (cleanB.length !== pb.length) localStorage.setItem('vsBots', JSON.stringify(cleanB));
        }
      }
      var rawF = localStorage.getItem('vsFriends');
      if (rawF) {
        var pf = JSON.parse(rawF);
        if (Array.isArray(pf)) {
          var cleanF = pf.filter(function (id) { return !isRealBotId(id); });
          if (cleanF.length !== pf.length) localStorage.setItem('vsFriends', JSON.stringify(cleanF));
        }
      }
    } catch (e) {}
  }

  function wrapNativeStorageAndSimulation() {
    if (typeof window.vsSaveBots === 'function' && !window.vsSaveBots.__srngWrapped) {
      var origSaveBots = window.vsSaveBots;
      var wSaveBots = function () {
        var botsArr = getGlobalOrLexical('vsBots');
        if (!Array.isArray(botsArr)) return origSaveBots.apply(this, arguments);
        var realOnly = botsArr.filter(function (x) { return x && (x.isRealPlayer || isRealBotId(x.id)); });
        var botOnly = botsArr.filter(function (x) { return x && !x.isRealPlayer && !isRealBotId(x.id); });
        try {
          localStorage.setItem('vsBots', JSON.stringify(botOnly));
        } catch (e) {}
        return;
      };
      wSaveBots.__srngWrapped = true;
      window.vsSaveBots = wSaveBots;
    }

    if (typeof window.vsSaveFriends === 'function' && !window.vsSaveFriends.__srngWrapped) {
      var wSaveFriends = function () {
        var frArr = getGlobalOrLexical('vsFriends');
        if (!Array.isArray(frArr)) return;
        try {
          var botFriendsOnly = frArr.filter(function (id) { return !isRealBotId(id); });
          localStorage.setItem('vsFriends', JSON.stringify(botFriendsOnly));
        } catch (e) {}
      };
      wSaveFriends.__srngWrapped = true;
      window.vsSaveFriends = wSaveFriends;
    }

    if (typeof window.vsSimulateBotGrowth === 'function' && !window.vsSimulateBotGrowth.__srngWrapped) {
      var origSim = window.vsSimulateBotGrowth;
      var wSim = function () {
        var botsArr = getGlobalOrLexical('vsBots');
        if (!Array.isArray(botsArr)) return origSim.apply(this, arguments);
        var realBackups = [];
        for (var i = botsArr.length - 1; i >= 0; i--) {
          if (botsArr[i] && (botsArr[i].isRealPlayer || isRealBotId(botsArr[i].id))) {
            realBackups.push(botsArr[i]);
            botsArr.splice(i, 1);
          }
        }
        try {
          return origSim.apply(this, arguments);
        } finally {
          for (var r = 0; r < realBackups.length; r++) botsArr.unshift(realBackups[r]);
        }
      };
      wSim.__srngWrapped = true;
      window.vsSimulateBotGrowth = wSim;
    }

    if (typeof window.vsUpdateOnlineStatuses === 'function' && !window.vsUpdateOnlineStatuses.__srngWrapped) {
      var origStat = window.vsUpdateOnlineStatuses;
      var wStat = function () {
        var botsArr = getGlobalOrLexical('vsBots');
        if (!Array.isArray(botsArr)) return origStat.apply(this, arguments);
        var saved = [];
        for (var i = 0; i < botsArr.length; i++) {
          if (botsArr[i] && botsArr[i].isRealPlayer) {
            saved.push({ idx: i, offlineSince: botsArr[i].offlineSince });
          }
        }
        var res = origStat.apply(this, arguments);
        for (var j = 0; j < saved.length; j++) {
          if (botsArr[saved[j].idx] && botsArr[saved[j].idx].isRealPlayer) {
            botsArr[saved[j].idx].offlineSince = saved[j].offlineSince;
          }
        }
        return res;
      };
      wStat.__srngWrapped = true;
      window.vsUpdateOnlineStatuses = wStat;
    }

    // Wrap vsCalcTeamPower so real players show their true synced power (including stars/quirks)
    if (typeof window.vsCalcTeamPower === 'function' && !window.vsCalcTeamPower.__srngWrapped) {
      var origPow = window.vsCalcTeamPower;
      var wPow = function (teamIds) {
        if (Array.isArray(teamIds) && teamIds.__srngPower != null) {
          return Number(teamIds.__srngPower) || 0;
        }
        return origPow.apply(this, arguments);
      };
      wPow.__srngWrapped = true;
      window.vsCalcTeamPower = wPow;
    }
  }

  function refreshAllNativeSocialViews() {
    syncRealFriendsIntoVsFriends();
    syncRealProfilesIntoVsBots();

    // Update badge with combined Bot + Real requests & guild invites
    var badge = document.getElementById('vs-friend-badge');
    if (badge) {
      var curNum = parseInt(badge.textContent, 10);
      if (isNaN(curNum) || badge.style.display === 'none') curNum = 0;
      var extra = state.pendingIncoming.length + state.guildInvites.length;
      if (extra > 0) {
        badge.style.display = 'flex';
        badge.textContent = String(Math.max(extra, curNum));
      }
    }

    var fm = document.getElementById('modal-friends');
    if (fm && fm.style.display === 'flex' && window.vx && typeof window.vx.tab === 'function') {
      var activeEl = document.activeElement;
      var typingInFr = activeEl && fm.contains(activeEl) && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
      if (!typingInFr && state.activeDmPartnerUid == null) {
        // Only auto-refresh if not typing in search or DM
        if (window.__srngLastFrTab !== 'find') {
          try { window.vx.tab(window.__srngLastFrTab || 'list'); } catch (e) {}
        }
      } else if (state.activeDmPartnerUid) {
        renderRealDmIntoNativeBox(state.activeDmPartnerUid);
      }
    }

    var pm = document.getElementById('modal-profile-name');
    if (pm && pm.style.display === 'flex') {
      injectProfileAccountCard();
    }

    if (window.NKG && typeof window.NKG.isOpen === 'function' && window.NKG.isOpen()) {
      syncFirestoreGuildToNativeG();
      var panel = document.getElementById('nkg-panel');
      var act = document.activeElement;
      var typingInNkg = act && panel && panel.contains(act) && (act.tagName === 'INPUT' || act.tagName === 'TEXTAREA');
      if (!typingInNkg) {
        try { window.NKG.render(); } catch (e) {}
      } else {
        var chatEl = document.getElementById('vx-chat');
        var gCur = window.vx && typeof window.vx.G === 'function' ? window.vx.G() : null;
        if (chatEl && gCur && Array.isArray(gCur.chat)) {
          chatEl.innerHTML = gCur.chat.map(function (c) {
            return '<p class="' + (c.c || '') + '"><b>' + esc(c.n || '') + (c.n ? ': ' : '') + '</b>' + esc(c.t || '') + '</p>';
          }).join('');
          chatEl.scrollTop = chatEl.scrollHeight;
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // FIRESTORE OPS: PROFILE, SEARCH, FRIENDS, GUILD, DM, PVP
  // -------------------------------------------------------------------------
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

  async function syncPublicProfileAndTeam(customNickname) {
    if (!currentUser) return null;
    var api = await ensureFirebase();
    var fs = api.fsMod;
    var snapInfo = readGameTeamSnapshot();
    var pubRef = fs.doc(api.db, 'publicProfiles', currentUser.uid);
    var existingPub = await fs.getDoc(pubRef);
    var prevData = existingPub.exists() ? existingPub.data() : null;

    var nick = (customNickname || (prevData && prevData.nickname) || readNativePlayerName() || getUserDisplayLabel(currentUser) || 'Player_' + currentUser.uid.slice(0, 5)).trim().slice(0, 32);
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
        await fs.updateDoc(fs.doc(api.db, 'guilds', guildId, 'members', currentUser.uid), {
          nickname: nick,
          playerLevel: snapInfo.playerLevel,
          power: snapInfo.power,
          updatedAt: fs.serverTimestamp()
        });
      } catch (e) {}
    }
    return nick;
  }

  async function refreshOnlineRealPlayers(forceScan) {
    if (!currentUser) return [];
    if (state.onlineScanBusy) return Object.values(state.realProfilesByUid);
    if (!forceScan && Date.now() - state.lastOnlineScanAt < 25000 && Object.keys(state.realProfilesByUid).length > 0) {
      return Object.values(state.realProfilesByUid);
    }
    state.onlineScanBusy = true;
    try {
      var api = await ensureFirebase();
      var fs = api.fsMod;
      var snap = await fs.getDocs(
        fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(50))
      );
      snap.forEach(function (d) {
        var item = d.data();
        if (item && item.uid && item.uid !== currentUser.uid) {
          state.realProfilesByUid[item.uid] = item;
        }
      });
      state.lastOnlineScanAt = Date.now();
      syncRealProfilesIntoVsBots();
      return Object.values(state.realProfilesByUid);
    } catch (e) {
      return Object.values(state.realProfilesByUid);
    } finally {
      state.onlineScanBusy = false;
    }
  }

  async function fetchRealProfileByUid(uid) {
    if (!currentUser || !uid) return null;
    try {
      var api = await ensureFirebase();
      var fs = api.fsMod;
      var s = await fs.getDoc(fs.doc(api.db, 'publicProfiles', uid));
      if (s.exists()) {
        state.realProfilesByUid[uid] = s.data();
        syncRealProfilesIntoVsBots();
        return s.data();
      }
    } catch (e) {}
    return state.realProfilesByUid[uid] || null;
  }

  async function bootUserOnlineSession(api, user) {
    clearAllListeners();
    var fs = api.fsMod;

    try {
      await ensurePrivateUserDoc(api, user, null);
      await syncPublicProfileAndTeam(null);
    } catch (e) {
      try { await syncPublicProfileAndTeam('Player_' + user.uid.slice(0, 6)); } catch (e2) {}
    }

    refreshOnlineRealPlayers(true).then(function () {
      refreshAllNativeSocialViews();
    });

    unsubs.push(
      fs.onSnapshot(fs.doc(api.db, 'publicProfiles', user.uid), function (snap) {
        var prevGuildId = state.myProfile ? state.myProfile.guildId : '';
        state.myProfile = snap.exists() ? snap.data() : null;
        if (state.myProfile && state.myProfile.nickname) {
          try {
            var shortNick = String(state.myProfile.nickname).slice(0, 18);
            if (!readNativePlayerName()) {
              localStorage.setItem('vsPlayerName', shortNick);
            }
          } catch (e) {}
        }
        var nextGuildId = state.myProfile ? state.myProfile.guildId : '';
        if (nextGuildId !== prevGuildId) {
          subscribeGuildRoom(api, nextGuildId);
        }
        refreshAllNativeSocialViews();
      }, function () {})
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(fs.collection(api.db, 'friendRequests'), fs.where('participants', 'array-contains', user.uid), fs.limit(50)),
        function (snap) {
          var friends = [];
          var inc = [];
          var out = [];
          var fetchUids = [];
          snap.forEach(function (d) {
            var item = d.data();
            var partnerUid = item.fromUid === user.uid ? item.toUid : item.fromUid;
            if (partnerUid && !state.realProfilesByUid[partnerUid]) fetchUids.push(partnerUid);
            if (item.status === 'accepted') friends.push(item);
            else if (item.status === 'pending') {
              if (item.toUid === user.uid) inc.push(item);
              else out.push(item);
            }
          });
          state.friends = friends;
          state.pendingIncoming = inc;
          state.pendingOutgoing = out;
          if (fetchUids.length > 0) {
            Promise.all(fetchUids.slice(0, 10).map(fetchRealProfileByUid)).then(refreshAllNativeSocialViews);
          }
          refreshAllNativeSocialViews();
        },
        function () {}
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(fs.collection(api.db, 'guildInvites'), fs.where('toUid', '==', user.uid), fs.limit(30)),
        function (snap) {
          var list = [];
          snap.forEach(function (d) {
            var item = d.data();
            if (item.status === 'pending') list.push(item);
          });
          state.guildInvites = list;
          refreshAllNativeSocialViews();
        },
        function () {}
      )
    );

    unsubs.push(
      fs.onSnapshot(
        fs.query(fs.collection(api.db, 'pvpMatches'), fs.where('participants', 'array-contains', user.uid), fs.limit(25)),
        function (snap) {
          var list = [];
          snap.forEach(function (d) { list.push(d.data()); });
          list.sort(function (a, b) {
            var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
            var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
            return tb - ta;
          });
          state.pvpMatches = list;
        },
        function () {}
      )
    );
  }

  function subscribeGuildRoom(api, guildId) {
    clearGuildListeners();
    state.guild = null;
    state.guildMembers = [];
    state.guildMessages = [];
    if (!guildId) {
      refreshAllNativeSocialViews();
      return;
    }
    var fs = api.fsMod;

    activeGuildUnsubs.push(
      fs.onSnapshot(fs.doc(api.db, 'guilds', guildId), function (s) {
        if (!s.exists()) {
          // Guild was disbanded by leader; clear stale guildId on profile
          state.guild = null;
          if (currentUser && state.myProfile && state.myProfile.guildId === guildId) {
            fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
              guildId: '',
              guildName: '',
              updatedAt: fs.serverTimestamp()
            }).catch(function () {});
          }
          refreshAllNativeSocialViews();
          return;
        }
        state.guild = s.data();
        syncFirestoreGuildToNativeG();
        refreshAllNativeSocialViews();
      }, function () {})
    );

    activeGuildUnsubs.push(
      fs.onSnapshot(
        fs.query(fs.collection(api.db, 'guilds', guildId, 'members'), fs.where('guildId', '==', guildId), fs.limit(50)),
        function (snap) {
          var arr = [];
          var toFetch = [];
          snap.forEach(function (d) {
            var m = d.data();
            arr.push(m);
            if (m.uid && currentUser && m.uid !== currentUser.uid && !state.realProfilesByUid[m.uid]) {
              toFetch.push(m.uid);
            }
          });
          arr.sort(function (a, b) { return (b.power || 0) - (a.power || 0); });
          state.guildMembers = arr;
          if (currentUser && arr.length > 0 && !arr.some(function (m) { return m.uid === currentUser.uid; })) {
            fs.getDoc(fs.doc(api.db, 'guilds', guildId, 'members', currentUser.uid)).then(function (ms) {
              if (!ms.exists() && state.myProfile && state.myProfile.guildId === guildId) {
                try { localStorage.removeItem('vxGuild'); } catch (e) {}
                fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
                  guildId: '',
                  guildName: '',
                  updatedAt: fs.serverTimestamp()
                }).catch(function () {});
              }
            }).catch(function () {});
          }
          if (toFetch.length > 0) {
            Promise.all(toFetch.slice(0, 10).map(fetchRealProfileByUid)).then(function () {
              syncFirestoreGuildToNativeG();
              refreshAllNativeSocialViews();
            });
          } else {
            syncFirestoreGuildToNativeG();
            refreshAllNativeSocialViews();
          }
        },
        function () {}
      )
    );

    activeGuildUnsubs.push(
      fs.onSnapshot(
        fs.query(fs.collection(api.db, 'guilds', guildId, 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(45)),
        function (snap) {
          var arr = [];
          snap.forEach(function (d) { arr.push(d.data()); });
          arr.reverse();
          state.guildMessages = arr;
          syncFirestoreGuildToNativeG();
          refreshAllNativeSocialViews();
        },
        function () {}
      )
    );
  }

  function syncFirestoreGuildToNativeG() {
    if (!currentUser || !state.guild) return;
    // Ensure all real guild members (except self) exist in realProfilesByUid & vsBots
    for (var i = 0; i < state.guildMembers.length; i++) {
      var m = state.guildMembers[i];
      if (!m || !m.uid || m.uid === currentUser.uid) continue;
      if (!state.realProfilesByUid[m.uid]) {
        state.realProfilesByUid[m.uid] = {
          uid: m.uid,
          nickname: m.nickname || 'Hội viên',
          playerLevel: m.playerLevel || 1,
          power: m.power || 0,
          rankName: 'Dũng Sĩ 1',
          guildId: state.guild.guildId,
          guildName: state.guild.name,
          teamSnapshot: []
        };
      }
    }
    syncRealProfilesIntoVsBots();

    // Hydrate / update native vxGuild in localStorage if G is missing or name differs,
    // and ensure NKG's G() sees all real guild members + real guild chat messages
    if (window.vx && typeof window.vx.G === 'function') {
      var gObj = window.vx.G();
      var dayNow = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
      var weekNow = Math.floor((Math.floor(Date.parse(dayNow + 'T00:00:00Z') / 864e5) + 3) / 7);
      if (!gObj) {
        var newG = {
          name: String(state.guild.name || 'Hội Quán').slice(0, 16),
          emb: '🏛️',
          xp: 0,
          lv: 1,
          mem: [],
          con: {},
          me: 0,
          wk: weekNow,
          prog: 0,
          goal: 200,
          claimed: false,
          stip: '',
          tick: Date.now(),
          chat: []
        };
        try {
          localStorage.setItem('vxGuild', JSON.stringify(newG));
          var hKey = '__srng_g_reload_' + String(state.guild.guildId || '');
          if (state.guild.guildId && !sessionStorage.getItem(hKey)) {
            sessionStorage.setItem(hKey, '1');
            setTimeout(function () { window.location.reload(); }, 200);
          }
        } catch (e) {}
        gObj = newG;
      }

      if (gObj && typeof gObj === 'object') {
        gObj.name = String(state.guild.name || gObj.name || 'Hội Quán').slice(0, 16);
        if (!Array.isArray(gObj.mem)) gObj.mem = [];
        // Replace real_* IDs in gObj.mem with exact current state.guildMembers
        var realMemberIds = {};
        for (var rm = 0; rm < state.guildMembers.length; rm++) {
          var gm = state.guildMembers[rm];
          if (gm && gm.uid && gm.uid !== currentUser.uid) {
            var rId = realIdFromUid(gm.uid);
            realMemberIds[rId] = true;
            if (gObj.mem.indexOf(rId) === -1) gObj.mem.unshift(rId);
            if (!gObj.con) gObj.con = {};
            if (gObj.con[rId] == null) gObj.con[rId] = Math.round((gm.power || 0) / 100);
          }
        }
        gObj.mem = gObj.mem.filter(function (id) {
          return !isRealBotId(id) || Boolean(realMemberIds[id]);
        });

        // Merge realtime Firestore guildMessages into gObj.chat (preserve system/bot msgs)
        if (!Array.isArray(gObj.chat)) gObj.chat = [];
        var nonRealChats = gObj.chat.filter(function (c) { return c && !c._realMsgId; });
        var realChats = state.guildMessages.map(function (msg) {
          var isMe = currentUser && msg.senderUid === currentUser.uid;
          return {
            _realMsgId: msg.msgId,
            n: isMe ? (msg.senderName || 'Bạn') : ('🌐 ' + (msg.senderName || 'Hội viên')),
            t: msg.text || '',
            c: isMe ? 'me' : ''
          };
        });
        gObj.chat = nonRealChats.slice(-12).concat(realChats.slice(-30));
        try { localStorage.setItem('vxGuild', JSON.stringify(gObj)); } catch (e) {}
      }
    }
  }

  // -------------------------------------------------------------------------
  // PROFILE AUTH & CLOUD SAVE CARD (Injected cleanly inside #vx-prof-body)
  // -------------------------------------------------------------------------
  async function doUsernamePasswordSubmit() {
    var uErr = validateUsername(state.authUsername);
    if (uErr) { state.authError = uErr; injectProfileAccountCard(true); return; }
    if (!state.authPassword || state.authPassword.length < 6) {
      state.authError = 'Mật khẩu phải dài ít nhất 6 ký tự.';
      injectProfileAccountCard(true);
      return;
    }
    var uname = normalizeUsername(state.authUsername);
    var syntheticEmail = uname + SYNTHETIC_DOMAIN;
    state.authError = '';
    state.authBusy = true;
    injectProfileAccountCard(true);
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
        notify('Tạo tài khoản "' + uname + '" thành công! Đã kết nối Server Thật.');
      } else {
        var loginCred = await api.authMod.signInWithEmailAndPassword(api.auth, syntheticEmail, state.authPassword);
        currentUser = loginCred.user;
        await ensurePrivateUserDoc(api, loginCred.user, uname);
        state.authPassword = '';
        notify('Đăng nhập "' + uname + '" thành công!');
      }
    } catch (e) {
      state.authError = translateAuthErr(e);
    } finally {
      state.authBusy = false;
      injectProfileAccountCard(true);
    }
  }

  async function doGoogleLogin() {
    state.authError = '';
    state.authBusy = true;
    injectProfileAccountCard(true);
    try {
      var api = await ensureFirebase();
      var capPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
      var isApkWebView = /;\s*wv\)|Capacitor/i.test(navigator.userAgent) || Boolean(window.Capacitor) || (document.referrer && document.referrer.indexOf('android-app://') === 0);

      if (capPlugin && typeof capPlugin.signInWithGoogle === 'function') {
        notify('Đang mở đăng nhập Google của điện thoại...');
        var nativeRes = await capPlugin.signInWithGoogle();
        var idToken = nativeRes && nativeRes.credential && nativeRes.credential.idToken;
        if (!idToken) {
          throw new Error('Không nhận được Google ID Token từ Android. Hãy kiểm tra lại SHA-1 và Web Client ID.');
        }
        var credential = api.authMod.GoogleAuthProvider.credential(idToken);
        var userCred = await api.authMod.signInWithCredential(api.auth, credential);
        currentUser = userCred.user;
        notify('Đăng nhập Google thành công!');
        return;
      }

      if (isApkWebView) {
        state.authError = 'Bản APK chưa có cầu nối Google Native nên Android WebView bị Google chặn. Hãy dùng Tên đăng nhập + Mật khẩu ngay bên trên!';
        return;
      }

      var provider = new api.authMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      var res = await api.authMod.signInWithPopup(api.auth, provider);
      currentUser = res.user;
      notify('Đăng nhập Google thành công!');
    } catch (e) {
      state.authError = translateAuthErr(e);
    } finally {
      state.authBusy = false;
      injectProfileAccountCard(true);
    }
  }

  function injectProfileAccountCard(forceRebuild) {
    var profBody = document.getElementById('vx-prof-body');
    if (!profBody) return;
    var existing = document.getElementById('srng-prof-account-card');
    if (existing && !forceRebuild) return;
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'srng-prof-account-card';
      existing.className = 'vx-card';
      existing.style.borderColor = '#00b4d8';
      existing.style.marginBottom = '10px';
      profBody.insertBefore(existing, profBody.firstChild);
    }

    if (!currentUser) {
      var isReg = state.authMode === 'register';
      existing.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
        '<b style="color:#7fdfff;font-size:12.5px">🌐 Tài khoản Server Thật & Cloud Save</b>' +
        '<span class="srng-tag bot">Đang dùng Server Bot</span>' +
        '</div>' +
        '<div style="font-size:11px;color:#9aa3c7;margin-bottom:6px">Đăng nhập để gặp Người chơi thật chung trong Bạn bè, BXH, Hội Quán & lưu tiến độ lên Cloud.</div>' +
        '<div class="srng-auth-tabs">' +
        '<button type="button" data-pauth="tlogin" class="' + (!isReg ? 'on' : '') + '">Đăng nhập</button>' +
        '<button type="button" data-pauth="treg" class="' + (isReg ? 'on' : '') + '">Đăng ký mới</button>' +
        '</div>' +
        '<input data-pauth="user" class="vx-in" autocomplete="username" maxlength="24" value="' + esc(state.authUsername) + '" placeholder="Tên đăng nhập (a-z, 0-9, _ -)">' +
        '<div class="srng-pw-wrap">' +
        '<input data-pauth="pass" class="vx-in" type="' + (state.authShowPw ? 'text' : 'password') + '" autocomplete="' + (isReg ? 'new-password' : 'current-password') + '" maxlength="128" value="' + esc(state.authPassword) + '" placeholder="Mật khẩu (tối thiểu 6 ký tự)">' +
        '<button type="button" data-pauth="eye" class="srng-pw-eye">' + (state.authShowPw ? 'Ẩn' : 'Hiện') + '</button>' +
        '</div>' +
        (state.authError ? '<div class="srng-err">' + esc(state.authError) + '</div>' : '') +
        '<div style="display:flex;gap:6px;margin-top:6px">' +
        '<button type="button" data-pauth="submit" class="action-btn" style="flex:1;background:#2ecc71;color:#05140e;margin:0"' + (state.authBusy ? ' disabled' : '') + '>' +
        (state.authBusy ? 'Đang xử lý...' : (isReg ? 'Tạo tài khoản' : 'Đăng nhập')) +
        '</button>' +
        '<button type="button" data-pauth="google" class="action-btn" style="flex:1;background:#1d2b48;color:#fff;margin:0"' + (state.authBusy ? ' disabled' : '') + '>Google</button>' +
        '</div>';

      var uEl = existing.querySelector('[data-pauth="user"]');
      var pEl = existing.querySelector('[data-pauth="pass"]');
      if (uEl) uEl.oninput = function () { state.authUsername = uEl.value; };
      if (pEl) {
        pEl.oninput = function () { state.authPassword = pEl.value; };
        pEl.onkeydown = function (ev) { if (ev.key === 'Enter') doUsernamePasswordSubmit(); };
      }
      existing.querySelector('[data-pauth="tlogin"]').onclick = function () { state.authMode = 'login'; state.authError = ''; injectProfileAccountCard(true); };
      existing.querySelector('[data-pauth="treg"]').onclick = function () { state.authMode = 'register'; state.authError = ''; injectProfileAccountCard(true); };
      existing.querySelector('[data-pauth="eye"]').onclick = function () { state.authShowPw = !state.authShowPw; injectProfileAccountCard(true); };
      existing.querySelector('[data-pauth="submit"]').onclick = doUsernamePasswordSubmit;
      existing.querySelector('[data-pauth="google"]').onclick = doGoogleLogin;
      return;
    }

    var myNick = (state.myProfile && state.myProfile.nickname) || getUserDisplayLabel(currentUser);
    var myPow = (state.myProfile && state.myProfile.power) || readGameTeamSnapshot().power || 0;
    var isPw = isPasswordUser(currentUser);
    existing.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">' +
      '<div><b style="color:#6ee7b7">🌐 Đã vào Server Thật</b> · <b>' + esc(myNick) + '</b><div style="font-size:10.5px;color:#9aa3c7">Tài khoản: @' + esc(getUserDisplayLabel(currentUser)) + ' · ⚔️ ' + Number(myPow).toLocaleString('vi-VN') + '</div></div>' +
      '<button type="button" data-pcloud="logout" class="vs-mini-btn danger">Đăng xuất</button>' +
      '</div>' +
      '<div class="vx-row" style="margin:0">' +
      '<button type="button" data-pcloud="push" class="vs-mini-btn" style="background:#2ecc71;color:#05140e">☁️ Lưu Cloud</button>' +
      '<button type="button" data-pcloud="pull" class="vs-mini-btn" style="background:#00b4d8">📥 Tải Cloud</button>' +
      '<button type="button" data-pcloud="sync" class="vs-mini-btn" style="background:#6366f1">🔄 Đồng bộ đội</button>' +
      (isPw ? '<button type="button" data-pcloud="toggle-pw" class="vs-mini-btn" style="background:#334155">🔑 Đổi MK</button>' : '') +
      '</div>' +
      (isPw && state.pwChangeOpen
        ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #223052">' +
          '<input data-pcloud="curpw" type="password" class="vx-in" placeholder="Mật khẩu hiện tại">' +
          '<input data-pcloud="newpw" type="password" class="vx-in" placeholder="Mật khẩu mới (tối thiểu 6 ký tự)">' +
          '<button type="button" data-pcloud="savepw" class="vs-mini-btn" style="width:100%;background:#f59e0b;color:#05140e">Xác nhận đổi mật khẩu</button>' +
          '</div>'
        : '');

    existing.querySelector('[data-pcloud="logout"]').onclick = async function () {
      var api = await ensureFirebase();
      var capPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
      if (capPlugin && typeof capPlugin.signOut === 'function') {
        try { await capPlugin.signOut(); } catch (e) {}
      }
      await api.authMod.signOut(api.auth);
      notify('Đã đăng xuất.');
    };

    existing.querySelector('[data-pcloud="sync"]').onclick = async function () {
      try {
        await syncPublicProfileAndTeam(readNativePlayerName() || null);
        await refreshOnlineRealPlayers(true);
        refreshAllNativeSocialViews();
        notify('Đã đồng bộ tên & đội hình lên Server Thật!');
      } catch (e) { notify(e.message || 'Lỗi đồng bộ.'); }
    };

    existing.querySelector('[data-pcloud="push"]').onclick = async function () {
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
        await syncPublicProfileAndTeam(readNativePlayerName() || null);
        notify('Đã lưu Cloud Save thành công (' + Object.keys(map).length + ' mục)!');
      } catch (e) { notify('Lỗi lưu Cloud: ' + (e.message || e)); }
    };

    existing.querySelector('[data-pcloud="pull"]').onclick = async function () {
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var snap = await fs.getDoc(fs.doc(api.db, 'users', currentUser.uid, 'saves', 'auto_main'));
        if (!snap.exists()) { notify('Chưa có bản lưu nào trên Cloud.'); return; }
        var count = applyLocalSaveMap(snap.data().saveData);
        notify('Đã tải ' + count + ' mục từ Cloud! Đang nạp lại game...');
        setTimeout(function () { window.location.reload(); }, 450);
      } catch (e) { notify('Lỗi tải Cloud: ' + (e.message || e)); }
    };

    var tPw = existing.querySelector('[data-pcloud="toggle-pw"]');
    if (tPw) {
      tPw.onclick = function () { state.pwChangeOpen = !state.pwChangeOpen; injectProfileAccountCard(true); };
    }
    var sPw = existing.querySelector('[data-pcloud="savepw"]');
    if (sPw) {
      sPw.onclick = async function () {
        var curPw = (existing.querySelector('[data-pcloud="curpw"]').value || '');
        var newPw = (existing.querySelector('[data-pcloud="newpw"]').value || '');
        if (!curPw || newPw.length < 6) { notify('Mật khẩu mới cần dài ít nhất 6 ký tự.'); return; }
        try {
          var api = await ensureFirebase();
          var cred = api.authMod.EmailAuthProvider.credential(currentUser.email, curPw);
          await api.authMod.reauthenticateWithCredential(currentUser, cred);
          await api.authMod.updatePassword(currentUser, newPw);
          state.pwChangeOpen = false;
          injectProfileAccountCard(true);
          notify('Đã đổi mật khẩu thành công!');
        } catch (e) { notify(translateAuthErr(e)); }
      };
    }
  }

  // -------------------------------------------------------------------------
  // REAL 5v5 FRIENDLY PVP ENGINE (Uses game's real #modal-battle!)
  // -------------------------------------------------------------------------
  function buildRealBattleEnemyTeamFromSnap(teamSnapshot) {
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

  function buildBotBattleTeam(botObj) {
    if (botObj && Array.isArray(botObj.teamSnapshot) && botObj.teamSnapshot.length > 0) {
      return buildRealBattleEnemyTeamFromSnap(botObj.teamSnapshot);
    }
    var ids = (botObj && botObj.teamIds) || [];
    return ids.slice(0, 5).map(function (cid, idx) {
      var meta = findCharMeta(cid) || {};
      var base = Object.assign({}, meta);
      base.id = String(meta.id || cid || ('bot_e_' + idx));
      base.name = String(meta.name || cid);
      base.rarity = String(meta.rarity || 'Epic');
      base.class = String(meta.class || 'c_epic');
      base.atk = Math.max(10, Math.round(Number(meta.atk) || 160));
      base.hp = Math.max(50, Math.round(Number(meta.hp) || 900));
      base.shield = Math.max(0, Math.round(Number(meta.shield) || 0));
      base.isBoss = false;
      base.isEnemy = true;
      return base;
    });
  }

  async function persistRealPvpMatch(me, op, playerWon, aLeft, eLeft, sec) {
    if (!currentUser || !op || !op.uid || op.uid === me.uid) return;
    try {
      var api = await ensureFirebase();
      var fs = api.fsMod;
      var matchId = 'pvp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      var myNick = String(me.nickname || 'Bạn').trim().slice(0, 40) || 'Bạn';
      var opNick = String(op.nickname || 'Đối thủ').trim().slice(0, 40) || 'Đối thủ';
      var summary = (playerWon ? myNick : opNick) + ' thắng sau ' + Math.max(1, Math.min(100, sec)) + 's (' + aLeft + ' vs ' + eLeft + ' sống sót)';
      await fs.setDoc(fs.doc(api.db, 'pvpMatches', matchId), {
        matchId: matchId,
        challengerUid: me.uid,
        challengerName: myNick,
        opponentUid: op.uid,
        opponentName: opNick,
        participants: [me.uid, op.uid],
        winnerUid: playerWon ? me.uid : op.uid,
        rounds: Math.max(1, Math.min(100, Math.floor(sec))),
        challengerPower: Math.max(0, Math.round(Number(me.power || 0))),
        opponentPower: Math.max(0, Math.round(Number(op.power || 0))),
        challengerSurvivors: Math.max(0, Math.min(5, Math.floor(aLeft))),
        opponentSurvivors: Math.max(0, Math.min(5, Math.floor(eLeft))),
        summaryText: summary.slice(0, 240),
        createdAt: fs.serverTimestamp()
      });
    } catch (e) {}
  }

  function showPvpResultModal(me, op, playerWon, pTeamSnap, eTeamSnap, sec, onRematch) {
    var arena = document.getElementById('srng-pvp-arena');
    if (!arena) {
      arena = document.createElement('div');
      arena.id = 'srng-pvp-arena';
      arena.innerHTML = '<div id="srng-pvp-card"></div>';
      document.body.appendChild(arena);
    }
    var cardEl = document.getElementById('srng-pvp-card');
    function snapUnit(u, isEnemy) {
      var maxH = Math.max(1, Number(u.maxHp || u.hp || 1));
      var curH = Math.max(0, Number(u.currentHp != null ? u.currentHp : u.hp || 0));
      var pct = Math.max(0, Math.min(100, Math.round((curH / maxH) * 100)));
      return '<div class="srng-unit' + (curH <= 0 ? ' dead' : '') + '">' +
        '<div style="display:flex;justify-content:space-between;font-size:10.5px"><b style="color:' + esc(u.color || (isEnemy ? '#fb7185' : '#7fdfff')) + '">' + esc(u.name || 'Hero') + '</b><span>' + pct + '%</span></div>' +
        '<div class="srng-hpbar' + (isEnemy ? ' enemy' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
    }
    var aAlive = (pTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
    var eAlive = (eTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
    var canLog = typeof CombatLog !== 'undefined' && CombatLog && typeof CombatLog.show === 'function' && typeof CombatLog.on === 'function' && CombatLog.on();

    arena.style.display = 'flex';
    cardEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
      '<strong style="font-size:13.5px;color:' + (playerWon ? '#2ecc71' : '#fb7185') + '">' + (playerWon ? '🏆 CHIẾN THẮNG GIAO HỮU!' : '💀 THẤT BẠI GIAO HỮU!') + '</strong>' +
      '<button type="button" id="srng-pvp-x" class="vs-mini-btn">Đóng</button>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;font-size:11px;margin:6px 0;color:#cbd5e1">' +
      '<span><b style="color:#7fdfff">' + esc(me.nickname) + '</b> (' + aAlive + '/' + (pTeamSnap ? pTeamSnap.length : 0) + ')</span>' +
      '<span><b style="color:#fb7185">' + esc(op.nickname) + '</b> (' + eAlive + '/' + (eTeamSnap ? eTeamSnap.length : 0) + ')</span>' +
      '</div>' +
      '<div class="srng-arena-teams">' +
      '<div>' + (pTeamSnap || []).map(function (u) { return snapUnit(u, false); }).join('') + '</div>' +
      '<div>' + (eTeamSnap || []).map(function (u) { return snapUnit(u, true); }).join('') + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;margin-top:8px">' +
      '<button type="button" id="srng-pvp-re" class="vs-mini-btn" style="flex:1;background:#00b4d8">⚔️ Đấu lại</button>' +
      (canLog ? '<button type="button" id="srng-pvp-lg" class="vs-mini-btn" style="background:#475569">📜 Log</button>' : '') +
      '<button type="button" id="srng-pvp-ok" class="vs-mini-btn" style="flex:1;background:#2ecc71;color:#05140e">Xong</button>' +
      '</div>';

    document.getElementById('srng-pvp-x').onclick = function () { arena.style.display = 'none'; };
    document.getElementById('srng-pvp-ok').onclick = function () { arena.style.display = 'none'; };
    document.getElementById('srng-pvp-re').onclick = function () {
      arena.style.display = 'none';
      if (onRematch) onRematch();
    };
    var lgBtn = document.getElementById('srng-pvp-lg');
    if (lgBtn) {
      lgBtn.onclick = function () {
        arena.style.display = 'none';
        try { CombatLog.show(); } catch (e) {}
      };
    }
  }

  function launchNative5v5Duel(me, op, customEnemyTeam, onFinishedCallback, onRematch) {
    var startFn = getGlobalOrLexical('start3v3Battle');
    var realTeam = getGlobalOrLexical('playerTeam');
    if (typeof startFn !== 'function' || !Array.isArray(realTeam) || realTeam.length === 0) {
      notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
      return false;
    }
    if (!Array.isArray(customEnemyTeam) || customEnemyTeam.length === 0) {
      notify(op.nickname + ' chưa có đội hình hợp lệ để giao hữu.');
      return false;
    }

    ['modal-friends', 'modal-guild-hall', 'modal-profile-name', 'modal-bot-team'].forEach(function (mid) {
      var m = document.getElementById(mid);
      if (m) m.style.display = 'none';
    });
    if (window.NKG && typeof window.NKG.isOpen === 'function' && window.NKG.isOpen()) {
      try { window.NKG.close(); } catch (e) {}
    }

    var prevHandler = (window.vsHandlePvpBattleEnd && !window.vsHandlePvpBattleEnd.__srngDuel)
      ? window.vsHandlePvpBattleEnd
      : (window.__srngSavedPvpHandler || null);
    if (prevHandler) window.__srngSavedPvpHandler = prevHandler;

    var battleStartMs = Date.now();
    var nkbHud = document.getElementById('nkb-hud');
    var prevHudDisp = nkbHud ? nkbHud.style.display : '';

    var duelEndHandler = function (playerWon, pTeamSnap, eTeamSnap) {
      window.vsPvpMode = false;
      window.vsHandlePvpBattleEnd = prevHandler || function () {};
      if (nkbHud) nkbHud.style.display = prevHudDisp;
      var bm = document.getElementById('modal-battle');
      if (bm) bm.style.display = 'none';

      var aLeft = (pTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
      var eLeft = (eTeamSnap || []).filter(function (c) { return c && c.currentHp > 0; }).length;
      var sec = Math.max(1, Math.round((Date.now() - battleStartMs) / 1000));

      if (onFinishedCallback) {
        try { onFinishedCallback(playerWon, aLeft, eLeft, sec); } catch (e) {}
      }
      setTimeout(function () {
        var clogOverlay = document.getElementById('clog-ov');
        if (clogOverlay) clogOverlay.remove();
        showPvpResultModal(me, op, playerWon, pTeamSnap, eTeamSnap, sec, onRematch);
      }, 90);
    };
    duelEndHandler.__srngDuel = true;

    window.vsPvpMode = true;
    window.vsHandlePvpBattleEnd = duelEndHandler;
    try {
      startFn(false, customEnemyTeam);
    } catch (e) {
      window.vsPvpMode = false;
      window.vsHandlePvpBattleEnd = prevHandler || function () {};
      if (nkbHud) nkbHud.style.display = prevHudDisp;
      notify('Không thể mở trận đấu: ' + (e && e.message ? e.message : e));
      return false;
    }

    if (nkbHud) nkbHud.style.display = 'none';
    var titleEl = document.getElementById('battle-title');
    if (titleEl) {
      titleEl.style.display = '';
      titleEl.textContent = '⚔️ GIAO HỮU: ' + me.nickname + ' vs ' + op.nickname;
    }
    return true;
  }

  // -------------------------------------------------------------------------
  // NATIVE FRIENDS + DM + SEARCH + REQUESTS + BXH DECORATORS & WRAPPERS
  // -------------------------------------------------------------------------
  function renderRealDmIntoNativeBox(partnerUid) {
    var box = document.getElementById('vx-dm');
    if (!box) return;
    var msgs = state.directMessagesByPartner[partnerUid] || [];
    var prof = state.realProfilesByUid[partnerUid];
    var pName = (prof && prof.nickname) || 'Bạn bè';
    if (msgs.length === 0) {
      box.innerHTML = '<p class="sys">Chưa có tin nhắn nào với ' + esc(pName) + '. Hãy gửi lời chào!</p>';
    } else {
      box.innerHTML = msgs.map(function (m) {
        var isMe = currentUser && m.senderUid === currentUser.uid;
        return '<p class="' + (isMe ? 'me' : '') + '"><b>' + (isMe ? 'Bạn' : esc(m.senderName || pName)) + ':</b> ' + esc(m.text) + '</p>';
      }).join('');
    }
    box.scrollTop = box.scrollHeight;
  }

  async function subscribeDirectMessages(partnerUid, partnerName) {
    if (!currentUser || !partnerUid) return;
    if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
    state.activeDmPartnerUid = partnerUid;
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
        fs.query(fs.collection(api.db, 'directChats', cid, 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(45)),
        function (snap) {
          var list = [];
          snap.forEach(function (d) { list.push(d.data()); });
          list.reverse();
          state.directMessagesByPartner[partnerUid] = list;
          if (state.activeDmPartnerUid === partnerUid) {
            renderRealDmIntoNativeBox(partnerUid);
          }
        },
        function (err) {
          notify('Không đọc được tin nhắn: ' + (err && err.message ? err.message : err));
        }
      );
    } catch (e) {
      notify('Không mở được khung chat với ' + partnerName + ': ' + (e && e.message ? e.message : e));
    }
  }

  async function acceptGuildInvite(invId, gid, gname) {
    if (!currentUser) return;
    if (state.myProfile && state.myProfile.guildId) {
      notify('Bạn đang ở trong Hội Quán khác. Hãy rời hội hiện tại trước.');
      return;
    }
    try {
      var api = await ensureFirebase();
      var fs = api.fsMod;
      var me = state.myProfile || readGameTeamSnapshot();
      var nick = (String(me.nickname || readNativePlayerName() || 'Player').trim() || 'Player').slice(0, 40);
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
        guildName: String(gname || gData.name || '').slice(0, 48),
        updatedAt: fs.serverTimestamp()
      });
      state.guild = gData;
      syncFirestoreGuildToNativeG();
      notify('Đã gia nhập Hội Quán "' + (gname || gData.name) + '"! Đang mở sảnh hội...');
      if (window.vx && typeof window.vx.G === 'function' && !window.vx.G()) {
        setTimeout(function () { window.location.reload(); }, 450);
      }
    } catch (e) {
      notify('Không vào được hội: ' + (e && e.message ? e.message : e));
    }
  }

  async function declineGuildInvite(invId) {
    if (!currentUser) return;
    try {
      var api = await ensureFirebase();
      await api.fsMod.deleteDoc(api.fsMod.doc(api.db, 'guildInvites', invId));
      notify('Đã từ chối lời mời vào hội.');
    } catch (e) {}
  }

  async function sendGuildInvite(toUid, toName) {
    if (!currentUser || !state.guild) {
      notify('Bạn cần đăng nhập & ở trong Hội Quán mới mời được người thật.');
      return;
    }
    if (toUid === currentUser.uid) { notify('Bạn đã ở trong hội rồi.'); return; }
    if (state.guildMembers.some(function (m) { return m.uid === toUid; })) {
      notify(toName + ' đã là thành viên hội rồi.');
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
      var safeFromName = (String((state.myProfile && state.myProfile.nickname) || readNativePlayerName() || 'Leader').trim() || 'Leader').slice(0, 40);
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
    } catch (e) {
      notify('Không thể mời vào hội: ' + (e && e.message ? e.message : e));
    }
  }

  function decorateNativeFriendsDom(tabName) {
    var body = document.getElementById('vx-fr-body');
    if (!body) return;

    // 1. Tag real players inside friend list, search results, BXH via exact real_<uid> match first
    var rows = body.querySelectorAll('.vs-friend-row, .vs-addfriend-row, .vs-guild-slot');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.dataset.srngTagged) continue;
      var nameEl = row.querySelector('.vs-fr-name');
      var matchedProf = null;
      var idMatch = (row.innerHTML || '').match(/real_([A-Za-z0-9_-]+)/);
      if (idMatch && idMatch[1] && state.realProfilesByUid[idMatch[1]]) {
        matchedProf = state.realProfilesByUid[idMatch[1]];
      } else if (nameEl) {
        var cleanName = String(nameEl.textContent || '').replace(/🌐\s*Thật/g, '').trim();
        var headTok = cleanName.split(/\s*·\s*|\n/)[0].replace(/^#\d+\s*/, '').trim();
        var uids = Object.keys(state.realProfilesByUid);
        for (var u = 0; u < uids.length; u++) {
          var cand = state.realProfilesByUid[uids[u]];
          if (cand && cand.nickname && (cleanName === cand.nickname || headTok === cand.nickname)) {
            matchedProf = cand;
            break;
          }
        }
      }
      if (!matchedProf) continue;

      row.dataset.srngTagged = '1';
      if (nameEl && !nameEl.querySelector('.srng-tag.real')) {
        var tag = document.createElement('span');
        tag.className = 'srng-tag real';
        tag.textContent = '🌐 Thật';
        nameEl.appendChild(tag);
      }
      var addBtn = row.querySelector('button[onclick*="vx.add"]');
      if (addBtn && state.pendingOutgoing.some(function (o) { return o.toUid === matchedProf.uid; })) {
        addBtn.textContent = 'Đã gửi mời';
        addBtn.classList.add('vx-btn-off');
      }
    }

    // 2. On 'req' tab, prepend Real Friend Requests + Incoming Guild Invites cleanly
    if (tabName === 'req' && !document.getElementById('srng-real-req-box')) {
      var box = document.createElement('div');
      box.id = 'srng-real-req-box';
      var html = '';

      if (state.guildInvites.length > 0) {
        html += '<div style="font-size:11.5px;font-weight:bold;color:#c084fc;margin-bottom:5px">🏛️ LỜI MỜI VÀO HỘI QUÁN (' + state.guildInvites.length + ')</div>';
        html += state.guildInvites.map(function (iv) {
          return '<div class="vs-addfriend-row" style="border-color:#7c3aed">' +
            '<div><div class="vs-fr-name">' + esc(iv.guildName) + ' <span class="srng-tag real">🌐 Hội thật</span></div>' +
            '<div style="font-size:10.5px;color:#9aa3c7">Từ: ' + esc(iv.fromName) + '</div></div>' +
            '<div style="display:flex;flex-direction:column;gap:4px">' +
            '<button type="button" class="vs-mini-btn" style="background:#2ecc71;color:#05140e" data-sginv="acc" data-id="' + esc(iv.inviteId) + '" data-gid="' + esc(iv.guildId) + '" data-gname="' + esc(iv.guildName) + '">Vào hội</button>' +
            '<button type="button" class="vs-mini-btn danger" data-sginv="del" data-id="' + esc(iv.inviteId) + '">Từ chối</button>' +
            '</div></div>';
        }).join('');
      }

      if (state.pendingIncoming.length > 0) {
        html += '<div style="font-size:11.5px;font-weight:bold;color:#7fdfff;margin:6px 0 5px">🌐 LỜI MỜI KẾT BẠN NGƯỜI THẬT (' + state.pendingIncoming.length + ')</div>';
        html += state.pendingIncoming.map(function (r) {
          var prof = state.realProfilesByUid[r.fromUid];
          var metaSub = prof ? ('Lv ' + (prof.playerLevel || 1) + ' · ⚔️ ' + Number(prof.power || 0).toLocaleString('vi-VN')) : 'Người chơi thật';
          return '<div class="vs-addfriend-row" style="border-color:#00b4d8">' +
            '<div><div class="vs-fr-name">' + esc(r.fromName) + ' <span class="srng-tag real">🌐 Thật</span></div>' +
            '<div style="font-size:10.5px;color:#9aa3c7">' + metaSub + '</div></div>' +
            '<div style="display:flex;flex-direction:column;gap:4px">' +
            '<button type="button" class="vs-mini-btn" data-sfr="acc" data-pid="' + esc(r.pairId) + '" data-uid="' + esc(r.fromUid) + '">Chấp nhận</button>' +
            '<button type="button" class="vs-mini-btn danger" data-sfr="del" data-pid="' + esc(r.pairId) + '">Bỏ qua</button>' +
            '</div></div>';
        }).join('');
      }

      if (html) {
        box.innerHTML = html;
        body.insertBefore(box, body.firstChild);
        box.onclick = async function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
          if (!btn || !currentUser) return;
          var sginv = btn.getAttribute('data-sginv');
          if (sginv === 'acc') {
            await acceptGuildInvite(btn.getAttribute('data-id'), btn.getAttribute('data-gid'), btn.getAttribute('data-gname'));
            decorateNativeFriendsDom('req');
            return;
          }
          if (sginv === 'del') {
            await declineGuildInvite(btn.getAttribute('data-id'));
            return;
          }
          var sfr = btn.getAttribute('data-sfr');
          var pid = btn.getAttribute('data-pid');
          if (!pid) return;
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            if (sfr === 'acc') {
              var myNick = (state.myProfile && state.myProfile.nickname) || readNativePlayerName() || 'Player';
              await fs.updateDoc(fs.doc(api.db, 'friendRequests', pid), {
                status: 'accepted',
                toName: String(myNick).slice(0, 40),
                updatedAt: fs.serverTimestamp()
              });
              notify('Đã chấp nhận kết bạn!');
            } else if (sfr === 'del') {
              await fs.deleteDoc(fs.doc(api.db, 'friendRequests', pid));
              notify('Đã từ chối lời mời kết bạn.');
            }
          } catch (e) { notify('Lỗi xử lý lời mời: ' + (e && e.message ? e.message : e)); }
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // NATIVE NIKKE GUILD (#nkg-ov) DECORATOR (Real Invites, Members, Guild Chat)
  // -------------------------------------------------------------------------
  function decorateNikkeGuildPanel() {
    var panel = document.getElementById('nkg-panel');
    if (!panel) return;
    var sec = panel.querySelector('.nkg-body');
    if (!sec) return;
    var tab = sec.getAttribute('data-tab') || 'info';

    // 1. If user is NOT in a guild yet (or viewing info without G), show incoming Real Guild Invites right on #nkg-ov!
    var hasGuild = Boolean(window.vx && typeof window.vx.G === 'function' && window.vx.G());
    if (!hasGuild && state.guildInvites.length > 0 && !document.getElementById('srng-nkg-invites')) {
      var invCard = document.createElement('div');
      invCard.id = 'srng-nkg-invites';
      invCard.className = 'nkg-card';
      invCard.style.borderColor = '#a855f7';
      invCard.style.marginBottom = '10px';
      invCard.innerHTML =
        '<h4>💌 LỜI MỜI VÀO HỘI QUÁN ONLINE (' + state.guildInvites.length + ')</h4>' +
        state.guildInvites.map(function (iv) {
          return '<div class="srng-nkg-inv-row">' +
            '<span><b>' + esc(iv.guildName) + '</b> <small style="color:#9aa3c7">(từ ' + esc(iv.fromName) + ')</small></span>' +
            '<div style="display:flex;gap:5px">' +
            '<button type="button" class="nkg-btn green xs" data-nkginv="acc" data-id="' + esc(iv.inviteId) + '" data-gid="' + esc(iv.guildId) + '" data-gname="' + esc(iv.guildName) + '">Vào hội</button>' +
            '<button type="button" class="nkg-btn red xs" data-nkginv="del" data-id="' + esc(iv.inviteId) + '">Từ chối</button>' +
            '</div></div>';
        }).join('');
      sec.insertBefore(invCard, sec.firstChild);
      invCard.onclick = async function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-nkginv]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-nkginv');
        if (act === 'acc') {
          await acceptGuildInvite(btn.getAttribute('data-id'), btn.getAttribute('data-gid'), btn.getAttribute('data-gname'));
          if (window.NKG && typeof window.NKG.render === 'function') window.NKG.render('info');
        } else if (act === 'del') {
          await declineGuildInvite(btn.getAttribute('data-id'));
        }
      };
    }

    // 2. On 'mem' tab inside #nkg-ov, inject "📨 MỜI NGƯỜI CHƠI THẬT VÀO HỘI" card + tag real members!
    if (tab === 'mem' && hasGuild) {
      var rows = sec.querySelectorAll('.nkg-m');
      for (var r = 0; r < rows.length; r++) {
        var nm = rows[r].querySelector('.nm');
        if (!nm) continue;
        var rowMatch = (rows[r].innerHTML || '').match(/real_([A-Za-z0-9_-]+)/);
        var nmText = String(nm.textContent || '').replace(/🌐\s*Thật/g, '').trim();
        var isRealMem = false;
        if (rowMatch && rowMatch[1] && rowMatch[1] !== (currentUser ? currentUser.uid : '')) {
          isRealMem = state.guildMembers.some(function (m) { return m.uid === rowMatch[1]; });
        } else {
          for (var mIdx = 0; mIdx < state.guildMembers.length; mIdx++) {
            var gm = state.guildMembers[mIdx];
            if (gm && gm.uid && currentUser && gm.uid !== currentUser.uid && nmText === gm.nickname) {
              isRealMem = true;
              break;
            }
          }
        }
        if (isRealMem && !nm.querySelector('.srng-tag.real')) {
          var tg = document.createElement('span');
          tg.className = 'srng-tag real';
          tg.textContent = '🌐 Thật';
          nm.appendChild(tg);
        }
      }

      if (!document.getElementById('srng-nkg-real-invite')) {
        var card = document.createElement('div');
        card.id = 'srng-nkg-real-invite';
        card.className = 'nkg-card';
        card.style.marginBottom = '10px';
        card.style.borderColor = '#00b4d8';

        var memberUidMap = {};
        for (var k = 0; k < state.guildMembers.length; k++) {
          memberUidMap[state.guildMembers[k].uid] = true;
        }
        var candidates = [];
        var seen = {};
        if (currentUser) seen[currentUser.uid] = true;

        for (var f = 0; f < state.friends.length; f++) {
          var fr = state.friends[f];
          var fUid = currentUser && fr.fromUid === currentUser.uid ? fr.toUid : fr.fromUid;
          var fName = currentUser && fr.fromUid === currentUser.uid ? fr.toName : fr.fromName;
          if (!fUid || seen[fUid] || memberUidMap[fUid]) continue;
          seen[fUid] = true;
          var pInfo = state.realProfilesByUid[fUid];
          candidates.push({ uid: fUid, nickname: (pInfo && pInfo.nickname) || fName, isFriend: true, playerLevel: pInfo ? pInfo.playerLevel : null, power: pInfo ? pInfo.power : null });
        }
        var pubUids = Object.keys(state.realProfilesByUid);
        for (var pu = 0; pu < pubUids.length; pu++) {
          var uId = pubUids[pu];
          if (seen[uId] || memberUidMap[uId]) continue;
          var prof = state.realProfilesByUid[uId];
          seen[uId] = true;
          candidates.push({ uid: uId, nickname: prof.nickname, isFriend: false, playerLevel: prof.playerLevel, power: prof.power });
        }

        var filterLow = String(state.guildInvSearch || '').trim().toLowerCase();
        if (filterLow) {
          candidates = candidates.filter(function (c) {
            return String(c.nickname || '').toLowerCase().indexOf(filterLow) !== -1;
          });
        }

        card.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">' +
          '<h4 style="margin:0">📨 MỜI NGƯỜI CHƠI THẬT VÀO HỘI</h4>' +
          '<div style="display:flex;gap:4px">' +
          '<button type="button" data-ngi="scan" class="nkg-btn cyan xs">' + (state.onlineScanBusy ? 'Đang quét...' : '🔄 Quét') + '</button>' +
          '<button type="button" data-ngi="bot" class="nkg-btn xs">🤖 +1 Bot</button>' +
          '</div></div>' +
          (!currentUser
            ? '<div class="nkg-sub">Hãy đăng nhập trong mục <b>Hồ Sơ</b> để tạo hội online & mời người chơi thật (hiện vẫn có thể tuyển Bot).</div>'
            : '<div class="nkg-row" style="margin-bottom:6px">' +
              '<input data-ngi="inp" class="nkg-in" style="margin:0;flex:1" value="' + esc(state.guildInvSearch) + '" placeholder="Nhập tên người chơi thật...">' +
              '<button type="button" data-ngi="send" class="nkg-btn cyan sm">MỜI</button>' +
              '</div>' +
              (candidates.length === 0
                ? '<div class="nkg-sub">Chưa thấy người chơi thật khác ngoài hội. Bấm <b>🔄 Quét</b> hoặc nhập chính xác tên để mời.</div>'
                : '<div class="srng-nkg-inv-list">' +
                  candidates.slice(0, 15).map(function (c) {
                    var sub = c.playerLevel != null ? ('Lv ' + c.playerLevel + ' · ⚔️ ' + Number(c.power || 0).toLocaleString('vi-VN')) : 'Bạn bè thật';
                    return '<div class="srng-nkg-inv-row">' +
                      '<div><b>' + esc(c.nickname) + '</b> <span class="srng-tag real">' + (c.isFriend ? '❤️ Bạn' : '🌐 Thật') + '</span>' +
                      '<div style="font-size:10px;color:#9aa3c7">' + sub + '</div></div>' +
                      '<button type="button" class="nkg-btn green xs" data-ngi-uid="' + esc(c.uid) + '" data-ngi-name="' + esc(c.nickname) + '">📨 Mời</button>' +
                      '</div>';
                  }).join('') +
                  '</div>'));

        sec.insertBefore(card, sec.firstChild);

        var botBtn = card.querySelector('[data-ngi="bot"]');
        if (botBtn) {
          botBtn.onclick = function () {
            if (window.vx && typeof window.vx.recruit === 'function') {
              window.vx.recruit();
              if (window.NKG && typeof window.NKG.render === 'function') window.NKG.render('mem');
            }
          };
        }
        var scanBtn = card.querySelector('[data-ngi="scan"]');
        if (scanBtn) {
          scanBtn.onclick = function () {
            refreshOnlineRealPlayers(true).then(function () {
              if (window.NKG && typeof window.NKG.render === 'function') window.NKG.render('mem');
            });
          };
        }
        var inp = card.querySelector('[data-ngi="inp"]');
        if (inp) {
          inp.oninput = function () { state.guildInvSearch = inp.value; };
        }
        var sendBtn = card.querySelector('[data-ngi="send"]');
        if (sendBtn) {
          sendBtn.onclick = async function () {
            if (!state.guild) {
              // Auto-create Firebase guild if user created local G before signing in!
              await ensureCurrentGuildOnFirestore();
            }
            var rawNick = (inp ? inp.value : state.guildInvSearch || '').trim();
            if (rawNick.length < 2) { notify('Nhập tên người chơi thật (tối thiểu 2 ký tự).'); return; }
            try {
              var api = await ensureFirebase();
              var fs = api.fsMod;
              var targetUid = '';
              var targetName = rawNick;
              var slug = slugifyNickname(rawNick);
              if (slug.length >= 2) {
                var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
                if (nSnap.exists()) { targetUid = nSnap.data().ownerUid; targetName = nSnap.data().nickname; }
              }
              if (!targetUid) {
                var qLow = rawNick.toLowerCase();
                var pSnap = await fs.getDocs(fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(50)));
                pSnap.forEach(function (ds) {
                  var it = ds.data();
                  if (!targetUid && it && it.uid !== currentUser.uid) {
                    var low = String(it.nicknameLower || it.nickname || '').toLowerCase();
                    if (low === qLow || low.indexOf(qLow) !== -1) { targetUid = it.uid; targetName = it.nickname; }
                  }
                });
              }
              if (!targetUid) { notify('Không tìm thấy người chơi thật tên "' + rawNick + '".'); return; }
              state.guildInvSearch = '';
              await sendGuildInvite(targetUid, targetName);
            } catch (e) { notify('Lỗi tìm & mời hội: ' + (e && e.message ? e.message : e)); }
          };
        }
        card.onclick = async function (ev) {
          var b = ev.target && ev.target.closest ? ev.target.closest('button[data-ngi-uid]') : null;
          if (!b) return;
          if (!state.guild) await ensureCurrentGuildOnFirestore();
          await sendGuildInvite(b.getAttribute('data-ngi-uid'), b.getAttribute('data-ngi-name') || 'Player');
        };
      }
    }
  }

  async function ensureCurrentGuildOnFirestore() {
    if (!currentUser || state.guild) return state.guild;
    var gObj = (window.vx && typeof window.vx.G === 'function') ? window.vx.G() : null;
    if (!gObj) return null;
    try {
      var api = await ensureFirebase();
      var fs = api.fsMod;
      if (!state.myProfile) await syncPublicProfileAndTeam(null);
      var gid = 'g_' + Date.now() + '_' + currentUser.uid.slice(0, 6);
      var me = state.myProfile || readGameTeamSnapshot();
      var nick = (String((me && me.nickname) || readNativePlayerName() || 'Leader').trim() || 'Leader').slice(0, 40);
      var gName = (String(gObj.name || 'Hội Quán').trim() || 'Hội Quán').slice(0, 40);
      if (gName.length < 2) gName = 'Hội Quán';
      var myPow = Math.max(0, Math.min(1000000000000, Math.round(Number((me && me.power) || 0) || 0)));
      var myLv = Math.max(1, Math.min(1000000, Math.floor(Number((me && me.playerLevel) || 1) || 1)));

      await fs.setDoc(fs.doc(api.db, 'guilds', gid), {
        guildId: gid,
        name: gName,
        nameLower: gName.toLowerCase().slice(0, 40),
        tag: 'SRNG',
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
      return true;
    } catch (e) {
      notify('Không thể đồng bộ Hội Quán lên Server: ' + (e && e.message ? e.message : e));
      return null;
    }
  }

  // -------------------------------------------------------------------------
  // HOOK NATIVE WINDOW FUNCTIONS (window.vx, window.NKG, openers)
  // -------------------------------------------------------------------------
  var searchDebounce = null;

  function installNativeHybridHooks() {
    wrapNativeStorageAndSimulation();

    // 1. Profile modal & Save profile -> inject Auth/Cloud card + sync public profile
    if (typeof window.vsOpenProfileModal === 'function' && !window.vsOpenProfileModal.__srngHooked) {
      var origProfOpen = window.vsOpenProfileModal;
      var wProfOpen = function () {
        var r = origProfOpen.apply(this, arguments);
        setTimeout(function () { injectProfileAccountCard(true); }, 0);
        return r;
      };
      wProfOpen.__srngHooked = true;
      window.vsOpenProfileModal = wProfOpen;
    }

    if (window.vx && typeof window.vx.saveProf === 'function' && !window.vx.saveProf.__srngHooked) {
      var origSaveProf = window.vx.saveProf;
      var wSaveProf = function () {
        var r = origSaveProf.apply(this, arguments);
        setTimeout(function () { injectProfileAccountCard(true); }, 0);
        if (currentUser) {
          var savedName = readNativePlayerName();
          syncPublicProfileAndTeam(savedName || null)
            .then(function () { injectProfileAccountCard(true); })
            .catch(function (err) { notify(err && err.message ? err.message : 'Tên đã tồn tại trên server'); });
        }
        return r;
      };
      wSaveProf.__srngHooked = true;
      window.vx.saveProf = wSaveProf;
    }

    // 2. Friends modal opener
    if (typeof window.vsOpenFriendsModal === 'function' && !window.vsOpenFriendsModal.__srngHooked) {
      var origFrOpen = window.vsOpenFriendsModal;
      var wFrOpen = function () {
        syncRealFriendsIntoVsFriends();
        syncRealProfilesIntoVsBots();
        var r = origFrOpen.apply(this, arguments);
        refreshOnlineRealPlayers(false).then(function () {
          decorateNativeFriendsDom(window.__srngLastFrTab || 'list');
        });
        return r;
      };
      wFrOpen.__srngHooked = true;
      window.vsOpenFriendsModal = wFrOpen;
    }

    if (window.vx) {
      // Tab switching in Friends
      if (typeof window.vx.tab === 'function' && !window.vx.tab.__srngHooked) {
        var origTab = window.vx.tab;
        var wTab = function (t) {
          window.__srngLastFrTab = t;
          if (t !== 'dm') {
            state.activeDmPartnerUid = null;
            if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
          }
          syncRealFriendsIntoVsFriends();
          syncRealProfilesIntoVsBots();
          var r = origTab.apply(this, arguments);
          setTimeout(function () { decorateNativeFriendsDom(t); }, 0);
          if (t === 'find' || t === 'lb') {
            refreshOnlineRealPlayers(false).then(function () {
              decorateNativeFriendsDom(t);
            });
          }
          return r;
        };
        wTab.__srngHooked = true;
        window.vx.tab = wTab;
      }

      // Search in Friends -> merge Firestore query + vsBots search
      if (typeof window.vx.search === 'function' && !window.vx.search.__srngHooked) {
        var origSearch = window.vx.search;
        var wSearch = function (qStr) {
          var r = origSearch.apply(this, arguments);
          setTimeout(function () { decorateNativeFriendsDom('find'); }, 0);
          var trimmed = String(qStr || '').trim();
          if (currentUser && trimmed.length >= 2) {
            if (searchDebounce) clearTimeout(searchDebounce);
            searchDebounce = setTimeout(async function () {
              try {
                var api = await ensureFirebase();
                var fs = api.fsMod;
                var slug = slugifyNickname(trimmed);
                if (slug.length >= 2) {
                  var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
                  if (nSnap.exists() && nSnap.data().ownerUid !== currentUser.uid) {
                    await fetchRealProfileByUid(nSnap.data().ownerUid);
                  }
                }
                await refreshOnlineRealPlayers(true);
                if (window.__srngLastFrTab === 'find') {
                  origSearch.call(window.vx, trimmed);
                  decorateNativeFriendsDom('find');
                }
              } catch (e) {}
            }, 350);
          }
          return r;
        };
        wSearch.__srngHooked = true;
        window.vx.search = wSearch;
      }

      // Add Friend -> Firestore pending request (or accept incoming) if real_<uid>
      if (typeof window.vx.add === 'function' && !window.vx.add.__srngHooked) {
        var origAdd = window.vx.add;
        var wAdd = function (id) {
          if (!isRealBotId(id)) return origAdd.apply(this, arguments);
          var targetUid = uidFromRealId(id);
          if (!currentUser) {
            notify('Hãy mở Hồ Sơ để đăng nhập trước khi kết bạn với người chơi thật!');
            return;
          }
          (async function () {
            try {
              var api = await ensureFirebase();
              var fs = api.fsMod;
              if (!state.myProfile) await syncPublicProfileAndTeam(null);
              var pid = pairKey(currentUser.uid, targetUid);
              var prof = state.realProfilesByUid[targetUid] || (await fetchRealProfileByUid(targetUid));
              var targetName = (prof && prof.nickname) || 'Player';
              var myName = (state.myProfile && state.myProfile.nickname) || readNativePlayerName() || 'Player';

              var incMatch = state.pendingIncoming.find(function (x) { return x.fromUid === targetUid; });
              if (incMatch) {
                await fs.updateDoc(fs.doc(api.db, 'friendRequests', incMatch.pairId), {
                  status: 'accepted',
                  toName: String(myName).slice(0, 40),
                  updatedAt: fs.serverTimestamp()
                });
                notify('🤝 Đã trở thành bạn bè thật với ' + targetName + '!');
                return;
              }
              if (state.friends.some(function (x) { return x.fromUid === targetUid || x.toUid === targetUid; })) {
                notify('Bạn và ' + targetName + ' đã là bạn bè rồi.');
                return;
              }
              if (state.pendingOutgoing.some(function (x) { return x.toUid === targetUid; })) {
                notify('Bạn đã gửi lời mời kết bạn tới ' + targetName + ' rồi.');
                return;
              }
              await fs.setDoc(fs.doc(api.db, 'friendRequests', pid), {
                pairId: pid,
                fromUid: currentUser.uid,
                toUid: targetUid,
                fromName: String(myName).slice(0, 40),
                toName: String(targetName).slice(0, 40),
                participants: [currentUser.uid, targetUid],
                status: 'pending',
                createdAt: fs.serverTimestamp(),
                updatedAt: fs.serverTimestamp()
              });
              notify('📨 Đã gửi lời mời kết bạn tới ' + targetName + '!');
            } catch (e) { notify('Không gửi được lời mời: ' + (e && e.message ? e.message : e)); }
          })();
        };
        wAdd.__srngHooked = true;
        window.vx.add = wAdd;
      }

      // Unfriend -> delete friendRequests doc if real_<uid>
      if (typeof window.vx.unfriend === 'function' && !window.vx.unfriend.__srngHooked) {
        var origUnfriend = window.vx.unfriend;
        var wUnfriend = function (id) {
          if (!isRealBotId(id)) return origUnfriend.apply(this, arguments);
          var targetUid = uidFromRealId(id);
          if (!currentUser) return;
          var rec = state.friends.find(function (f) { return f.fromUid === targetUid || f.toUid === targetUid; });
          origUnfriend.apply(this, arguments);
          var frArr = getGlobalOrLexical('vsFriends');
          if (Array.isArray(frArr) && frArr.indexOf(id) !== -1) return;
          if (rec) {
            ensureFirebase().then(function (api) {
              return api.fsMod.deleteDoc(api.fsMod.doc(api.db, 'friendRequests', rec.pairId));
            }).catch(function () {});
          }
        };
        wUnfriend.__srngHooked = true;
        window.vx.unfriend = wUnfriend;
      }

      // Direct Message open -> subscribe Firestore DM if real_<uid>
      if (typeof window.vx.dm === 'function' && !window.vx.dm.__srngHooked) {
        var origDm = window.vx.dm;
        var wDm = function (id) {
          window.__srngLastFrTab = 'dm';
          var r = origDm.apply(this, arguments);
          if (isRealBotId(id)) {
            var targetUid = uidFromRealId(id);
            var prof = state.realProfilesByUid[targetUid];
            renderRealDmIntoNativeBox(targetUid);
            subscribeDirectMessages(targetUid, (prof && prof.nickname) || 'Bạn bè');
          } else {
            state.activeDmPartnerUid = null;
            if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
          }
          return r;
        };
        wDm.__srngHooked = true;
        window.vx.dm = wDm;
      }

      // Direct Message send -> write Firestore DM if activeDmPartnerUid
      if (typeof window.vx.dmSend === 'function' && !window.vx.dmSend.__srngHooked) {
        var origDmSend = window.vx.dmSend;
        var wDmSend = function () {
          if (!state.activeDmPartnerUid) return origDmSend.apply(this, arguments);
          var inp = document.getElementById('vx-dmi');
          var text = inp ? (inp.value || '').trim().slice(0, 400) : '';
          if (!text || !currentUser) return;
          inp.value = '';
          var partnerUid = state.activeDmPartnerUid;
          var myName = (String((state.myProfile && state.myProfile.nickname) || readNativePlayerName() || 'Bạn').trim() || 'Bạn').slice(0, 40);
          var msgId = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
          var cid = pairKey(currentUser.uid, partnerUid);
          ensureFirebase().then(async function (api) {
            var fs = api.fsMod;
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
          }).catch(function (err) {
            notify('Gửi tin nhắn thất bại: ' + (err && err.message ? err.message : err));
          });
        };
        wDmSend.__srngHooked = true;
        window.vx.dmSend = wDmSend;
      }

      // Friendly Duel -> ALWAYS run real #modal-battle 5v5 for both Real Players & Bots!
      if (typeof window.vx.duel === 'function' && !window.vx.duel.__srngHooked) {
        var origDuel = window.vx.duel;
        var wDuel = function (id) {
          var localSnap = readGameTeamSnapshot();
          if (!localSnap.teamSnapshot || localSnap.teamSnapshot.length === 0) {
            notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
            return;
          }
          var myName = (state.myProfile && state.myProfile.nickname) || readNativePlayerName() || getUserDisplayLabel(currentUser) || 'Bạn';
          var meObj = { uid: currentUser ? currentUser.uid : 'local', nickname: myName, power: localSnap.power };

          if (isRealBotId(id)) {
            var targetUid = uidFromRealId(id);
            (async function () {
              var opProf = await fetchRealProfileByUid(targetUid);
              if (!opProf || !Array.isArray(opProf.teamSnapshot) || opProf.teamSnapshot.length === 0) {
                notify(((opProf && opProf.nickname) || 'Đối thủ') + ' chưa đồng bộ đội hình ra trận.');
                return;
              }
              var enemyTeam = buildRealBattleEnemyTeamFromSnap(opProf.teamSnapshot);
              var opObj = { uid: targetUid, nickname: opProf.nickname, power: opProf.power || 0 };
              var runBattle = function () {
                launchNative5v5Duel(meObj, opObj, enemyTeam, function (playerWon, aLeft, eLeft, sec) {
                  persistRealPvpMatch(meObj, opObj, playerWon, aLeft, eLeft, sec);
                  // Award intimacy & gold through localStorage vxFD + game gold safely
                  try {
                    if (typeof window.vx.api === 'object' && window.vx.api && typeof window.vx.api.fd === 'function') {
                      var f = window.vx.api.fd(id);
                      f.pts = (f.pts || 0) + (playerWon ? 15 : 5);
                    }
                  } catch (e) {}
                }, runBattle);
              };
              runBattle();
            })();
            return;
          }

          var botsArr = getGlobalOrLexical('vsBots');
          var botObj = Array.isArray(botsArr) ? botsArr.find(function (x) { return x && x.id === id; }) : null;
          if (botObj && typeof getGlobalOrLexical('start3v3Battle') === 'function') {
            var botTeam = buildBotBattleTeam(botObj);
            if (botTeam.length > 0) {
              var opBot = { uid: botObj.id, nickname: botObj.name, power: botObj.power || 0 };
              var runBotBattle = function () {
                launchNative5v5Duel(meObj, opBot, botTeam, function (playerWon) {
                  try {
                    if (typeof window.vx.api === 'object' && window.vx.api && typeof window.vx.api.fd === 'function') {
                      var f = window.vx.api.fd(id);
                      f.pts = (f.pts || 0) + (playerWon ? 15 : 5);
                    }
                  } catch (e) {}
                }, runBotBattle);
              };
              runBotBattle();
              return;
            }
          }
          return origDuel.apply(this, arguments);
        };
        wDuel.__srngHooked = true;
        window.vx.duel = wDuel;
      }

      // Guild Create -> also create Firebase Guild when signed in
      if (typeof window.vx.create === 'function' && !window.vx.create.__srngHooked) {
        var origCreate = window.vx.create;
        var wCreate = function () {
          var r = origCreate.apply(this, arguments);
          if (currentUser && window.vx.G && window.vx.G()) {
            ensureCurrentGuildOnFirestore().then(function () {
              if (window.NKG && window.NKG.isOpen && window.NKG.isOpen()) window.NKG.render();
            });
          }
          return r;
        };
        wCreate.__srngHooked = true;
        window.vx.create = wCreate;
      }

      // Guild Kick -> also kick from Firestore guilds/{gid}/members
      if (typeof window.vx.kick === 'function' && !window.vx.kick.__srngHooked) {
        var origKick = window.vx.kick;
        var wKick = function (id) {
          if (isRealBotId(id) && currentUser && state.guild) {
            var targetUid = uidFromRealId(id);
            if (state.guild.leaderUid !== currentUser.uid) {
              notify('Chỉ Hội trưởng mới có quyền mời ra khỏi hội.');
              return;
            }
            origKick.apply(this, arguments);
            ensureFirebase().then(async function (api) {
              var fs = api.fsMod;
              await fs.deleteDoc(fs.doc(api.db, 'guilds', state.guild.guildId, 'members', targetUid));
              await fs.updateDoc(fs.doc(api.db, 'guilds', state.guild.guildId), {
                memberCount: Math.max(1, Math.floor((Number(state.guild.memberCount) || 2) - 1)),
                updatedAt: fs.serverTimestamp()
              });
            }).catch(function (err) { notify('Lỗi xóa hội viên: ' + (err && err.message ? err.message : err)); });
            return;
          }
          return origKick.apply(this, arguments);
        };
        wKick.__srngHooked = true;
        window.vx.kick = wKick;
      }

      // Guild Leave / Disband -> also leave/disband Firestore Guild
      if (typeof window.vx.leave === 'function' && !window.vx.leave.__srngHooked) {
        var origLeave = window.vx.leave;
        var wLeave = function () {
          var hadGuild = Boolean(window.vx.G && window.vx.G());
          var r = origLeave.apply(this, arguments);
          var stillHasGuild = Boolean(window.vx.G && window.vx.G());
          if (hadGuild && !stillHasGuild && currentUser && state.guild) {
            var gid = state.guild.guildId;
            var isLeader = state.guild.leaderUid === currentUser.uid;
            var memSnapshot = state.guildMembers.slice();
            ensureFirebase().then(async function (api) {
              var fs = api.fsMod;
              if (isLeader) {
                for (var m = 0; m < memSnapshot.length; m++) {
                  if (memSnapshot[m].uid !== currentUser.uid) {
                    try { await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', memSnapshot[m].uid)); } catch (e) {}
                  }
                }
                await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid));
                await fs.deleteDoc(fs.doc(api.db, 'guilds', gid));
              } else {
                await fs.updateDoc(fs.doc(api.db, 'guilds', gid), {
                  memberCount: Math.max(1, Math.floor((Number(state.guild.memberCount) || 2) - 1)),
                  updatedAt: fs.serverTimestamp()
                });
                await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid));
              }
              await fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
                guildId: '',
                guildName: '',
                updatedAt: fs.serverTimestamp()
              });
            }).catch(function () {});
          }
          return r;
        };
        wLeave.__srngHooked = true;
        window.vx.leave = wLeave;
      }

      // Guild Chat send -> write to Firestore guilds/{gid}/messages
      if (typeof window.vx.send === 'function' && !window.vx.send.__srngHooked) {
        var origSend = window.vx.send;
        var wSend = function () {
          if (currentUser && state.guild) {
            var inp = document.getElementById('vx-msg');
            var text = inp ? (inp.value || '').trim().slice(0, 400) : '';
            if (!text) return;
            var myName = (String((state.myProfile && state.myProfile.nickname) || readNativePlayerName() || 'Bạn').trim() || 'Bạn').slice(0, 40);
            var msgId = 'gm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
            var gid = state.guild.guildId;
            inp.value = '';
            ensureFirebase().then(function (api) {
              return api.fsMod.setDoc(api.fsMod.doc(api.db, 'guilds', gid, 'messages', msgId), {
                msgId: msgId,
                channelId: gid,
                senderUid: currentUser.uid,
                senderName: myName,
                text: text,
                createdAt: api.fsMod.serverTimestamp()
              });
            }).catch(function (err) {
              notify('Gửi chat hội thất bại: ' + (err && err.message ? err.message : err));
            });
            return;
          }
          return origSend.apply(this, arguments);
        };
        wSend.__srngHooked = true;
        window.vx.send = wSend;
      }
    }

    // 3. Patch NKG.render so #nkg-ov natively shows Real Guild Invites + Real Member Invite Panel
    if (window.NKG && typeof window.NKG.render === 'function' && !window.NKG.render.__srngHooked) {
      var origNkgRender = window.NKG.render;
      var wNkgRender = function () {
        syncFirestoreGuildToNativeG();
        var r = origNkgRender.apply(this, arguments);
        try { decorateNikkeGuildPanel(); } catch (e) {}
        return r;
      };
      wNkgRender.__srngHooked = true;
      window.NKG.render = wNkgRender;
    }

    if (window.NKG && typeof window.NKG.open === 'function' && !window.NKG.open.__srngHooked) {
      var origNkgOpen = window.NKG.open;
      var wNkgOpen = function () {
        syncFirestoreGuildToNativeG();
        var r = origNkgOpen.apply(this, arguments);
        refreshOnlineRealPlayers(false).then(function () {
          if (window.NKG.isOpen && window.NKG.isOpen()) {
            try { decorateNikkeGuildPanel(); } catch (e) {}
          }
        });
        return r;
      };
      wNkgOpen.__srngHooked = true;
      window.NKG.open = wNkgOpen;
    }

    // 4. Keep vsOpenBotTeamModal showing real power for real_<uid>
    if (typeof window.vsOpenBotTeamModal === 'function' && !window.vsOpenBotTeamModal.__srngHooked) {
      var origBotTeam = window.vsOpenBotTeamModal;
      var wBotTeam = function (botId) {
        var r = origBotTeam.apply(this, arguments);
        if (isRealBotId(botId)) {
          var uid = uidFromRealId(botId);
          var prof = state.realProfilesByUid[uid];
          if (prof) {
            var powEl = document.getElementById('vs-bot-team-power');
            if (powEl) powEl.textContent = Number(prof.power || 0).toLocaleString('vi-VN');
            var ttlEl = document.getElementById('vs-bot-team-title');
            if (ttlEl) ttlEl.textContent = '🌐 ĐỘI HÌNH CỦA ' + prof.nickname;
          }
        }
        return r;
      };
      wBotTeam.__srngHooked = true;
      window.vsOpenBotTeamModal = wBotTeam;
    }
  }

  // -------------------------------------------------------------------------
  // BOOTSTRAP
  // -------------------------------------------------------------------------
  function bootHybridServer() {
    injectHybridStyles();
    purgeRealEntriesFromSavedLists();

    var toastEl = document.getElementById('srng-global-toast');
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'srng-global-toast';
      document.body.appendChild(toastEl);
    }

    installNativeHybridHooks();
    setTimeout(installNativeHybridHooks, 250);
    setTimeout(installNativeHybridHooks, 900);
    setTimeout(installNativeHybridHooks, 2200);

    ensureFirebase().then(function (api) {
      api.authMod.onAuthStateChanged(api.auth, function (u) {
        currentUser = u;
        if (u) {
          bootUserOnlineSession(api, u);
        } else {
          clearAllListeners();
          state.myProfile = null;
          state.realProfilesByUid = {};
          state.friends = [];
          state.pendingIncoming = [];
          state.pendingOutgoing = [];
          state.guild = null;
          state.guildMembers = [];
          state.guildInvites = [];
          state.guildMessages = [];
          state.directMessagesByPartner = {};
          state.activeDmPartnerUid = null;
          state.pvpMatches = [];
          refreshAllNativeSocialViews();
        }
      });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootHybridServer);
  } else {
    bootHybridServer();
  }
})();
