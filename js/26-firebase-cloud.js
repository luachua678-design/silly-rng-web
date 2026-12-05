/* =========================================================================
 * 26-firebase-cloud.js — Silly RNG Live Cloud, Real PvP, Friends, Guild & Chat
 * - Cloud Save: Google Auth + Firestore sync
 * - Public Nickname Search & Real Friend Requests
 * - Real Team-vs-Team Friendly PvP Arena (5v5 turn-based with skills & logs)
 * - Real Guilds, Guild Invites & Live 1-1 / Guild Chat (onSnapshot)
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

  function getGlobalOrLexical(name) {
    if (window[name] !== undefined) return window[name];
    try {
      if (name === 'rarities' && typeof rarities !== 'undefined') return rarities;
      if (name === 'CHARACTERS' && typeof CHARACTERS !== 'undefined') return CHARACTERS;
      if (name === 'team' && typeof team !== 'undefined') return team;
      if (name === 'currentTeam' && typeof currentTeam !== 'undefined') return currentTeam;
      if (name === 'myTeam' && typeof myTeam !== 'undefined') return myTeam;
      if (name === 'lbData' && typeof lbData !== 'undefined') return lbData;
      if (name === 'equippedQuirks' && typeof equippedQuirks !== 'undefined') return equippedQuirks;
    } catch (e) {}
    return undefined;
  }

  function findCharMeta(idOrName) {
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

  function readGameTeamSnapshot() {
    var rawTeam = null;
    var globalCandidates = [
      getGlobalOrLexical('currentTeam'),
      getGlobalOrLexical('team'),
      getGlobalOrLexical('myTeam'),
      window.playerTeam,
      window.selectedTeam
    ];
    for (var g = 0; g < globalCandidates.length; g++) {
      if (Array.isArray(globalCandidates[g]) && globalCandidates[g].length > 0) {
        rawTeam = globalCandidates[g];
        break;
      }
    }

    if (!rawTeam) {
      var lsKeys = ['team', 'currentTeam', 'myTeam', 'selectedTeam', 'silly_rng_team', 'playerTeam', 'party', 'lineup'];
      for (var k = 0; k < lsKeys.length; k++) {
        var parsed = safeParseJson(localStorage.getItem(lsKeys[k]));
        if (Array.isArray(parsed) && parsed.length > 0) {
          rawTeam = parsed;
          break;
        }
      }
    }

    // Fallback: inspect JSON save objects in localStorage
    if (!rawTeam) {
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (!key || key.indexOf('__srng') === 0) continue;
          var obj = safeParseJson(localStorage.getItem(key));
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            var cand = obj.team || obj.currentTeam || obj.myTeam || obj.equippedTeam || obj.squad || obj.party || obj.lineup;
            if (Array.isArray(cand) && cand.length > 0) {
              rawTeam = cand;
              break;
            }
          }
        }
      } catch (e) {}
    }

    // Read Limit Break stars & Quirks if present
    var lbMap = getGlobalOrLexical('lbData') || safeParseJson(localStorage.getItem('lb_data')) || safeParseJson(localStorage.getItem('limitBreak')) || {};
    var quirkMap = getGlobalOrLexical('equippedQuirks') || safeParseJson(localStorage.getItem('equippedQuirks')) || safeParseJson(localStorage.getItem('quirks')) || {};

    var units = [];
    if (Array.isArray(rawTeam)) {
      for (var u = 0; u < rawTeam.length && units.length < 5; u++) {
        var entry = rawTeam[u];
        if (!entry) continue;
        var id = typeof entry === 'string' ? entry : String(entry.id || entry.charId || entry.name || ('unit_' + u));
        var meta = findCharMeta(id) || (typeof entry === 'object' ? entry : {});
        var name = String((meta && meta.name) || (entry && entry.name) || id).slice(0, 60);
        var rarity = String((meta && meta.rarity) || (entry && entry.rarity) || 'Rare').slice(0, 32);
        var baseAtk = Math.max(10, Number((meta && meta.atk) || (entry && entry.atk) || 120) || 120);
        var baseHp = Math.max(50, Number((meta && meta.hp) || (entry && entry.hp) || 680) || 680);

        var stars = 0;
        if (lbMap && lbMap[id] != null) stars = Number(lbMap[id]) || 0;
        else if (entry && entry.stars != null) stars = Number(entry.stars) || 0;
        stars = Math.min(20, Math.max(0, Math.floor(stars)));

        var qAtk = 0;
        var qHp = 0;
        var qEntry = quirkMap && quirkMap[id];
        if (qEntry && typeof qEntry === 'object') {
          qAtk = Math.min(5000, Math.max(0, Number(qEntry.atkPct || qEntry.atk || 0) || 0));
          qHp = Math.min(5000, Math.max(0, Number(qEntry.hpPct || qEntry.hp || 0) || 0));
        }

        var starMult = 1 + stars * 0.12;
        var finalAtk = Math.round(baseAtk * starMult * (1 + qAtk / 100));
        var finalHp = Math.round(baseHp * starMult * (1 + qHp / 100));

        var passiveText = String((meta && (meta.skillName || meta.passiveName || meta.passive)) || '').replace(/<[^>]*>/g, '').trim();
        var skillName = passiveText ? passiveText.slice(0, 48) : (rarity + ' Burst');
        var color = String((meta && meta.color) || (entry && entry.color) || '#38bdf8').slice(0, 32);

        units.push({
          id: id.slice(0, 64),
          name: name,
          rarity: rarity,
          atk: Math.min(1000000000, finalAtk),
          hp: Math.min(10000000000, finalHp),
          stars: stars,
          quirkAtk: qAtk,
          quirkHp: qHp,
          color: color,
          skillName: skillName
        });
      }
    }

    // Last-resort DOM fallback from #current-team-slots if JS globals are scoped inside closures
    if (units.length === 0) {
      var slotEls = document.querySelectorAll('#current-team-slots > *');
      for (var s = 0; s < slotEls.length && units.length < 5; s++) {
        var txt = (slotEls[s].textContent || '').trim();
        if (!txt || /trống|empty/i.test(txt)) continue;
        var cleanName = txt.split('\n')[0].trim().slice(0, 60);
        if (!cleanName) continue;
        var domMeta = findCharMeta(cleanName);
        units.push({
          id: ((domMeta && domMeta.id) || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_')).slice(0, 64),
          name: cleanName,
          rarity: String((domMeta && domMeta.rarity) || 'Fighter').slice(0, 32),
          atk: Math.max(10, Number(domMeta && domMeta.atk) || 180),
          hp: Math.max(50, Number(domMeta && domMeta.hp) || 950),
          stars: 0,
          quirkAtk: 0,
          quirkHp: 0,
          color: String((domMeta && domMeta.color) || '#38bdf8').slice(0, 32),
          skillName: String((domMeta && domMeta.skillName) || 'Chiến Kỹ').slice(0, 48)
        });
      }
    }

    var lvEl = document.getElementById('level-display');
    var playerLevel = Math.min(1000000, Math.max(1, Number((lvEl && lvEl.textContent) || localStorage.getItem('level') || 1) || 1));

    var rankEl = document.getElementById('rank-name');
    var rankName = String((rankEl && rankEl.textContent) || localStorage.getItem('rankName') || 'Dũng Sĩ 1').trim().slice(0, 40) || 'Dũng Sĩ 1';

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

  var cloudApi = null;
  var currentUser = null;
  var redirectChecked = false;

  var state = {
    tab: 'profile',
    myProfile: null,
    friends: [],
    pendingIncoming: [],
    pendingOutgoing: [],
    searchResults: [],
    guild: null,
    guildMembers: [],
    guildInvites: [],
    guildMessages: [],
    directChats: [],
    activeChatPartner: null,
    directMessages: [],
    pvpMatches: [],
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

  function injectOnlineStyles() {
    if (document.getElementById('srng-online-style')) return;
    var style = document.createElement('style');
    style.id = 'srng-online-style';
    style.textContent = [
      '#srng-cloud-fab{position:fixed;right:10px;bottom:10px;z-index:99990;background:linear-gradient(135deg,#0f172a,#1e293b);color:#e2e8f0;border:1px solid #38bdf8;border-radius:12px;padding:7px 11px;font:700 11.5px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5);display:flex;align-items:center;gap:6px}',
      '#srng-cloud-fab .srng-dot{background:#ef4444;color:#fff;border-radius:99px;padding:1px 5px;font-size:10px;display:none}',
      '#srng-cloud-sheet,#srng-pvp-arena{display:none;position:fixed;inset:0;z-index:100000;background:rgba(4,7,14,.86);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:8px}',
      '#srng-cloud-card{width:100%;max-width:440px;max-height:92dvh;display:flex;flex-direction:column;background:#111827;border:1px solid #263248;border-radius:16px;padding:12px;color:#e6edf7;font:400 12px/1.4 system-ui,sans-serif;overflow:hidden}',
      '.srng-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:8px 0}',
      '.srng-tabs button{margin:0;padding:6px 2px;font-size:10.5px;font-weight:700;border-radius:8px;border:1px solid #263248;background:#0b0f17;color:#94a3b8;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.srng-tabs button.on{background:#0ea5e9;color:#05140e;border-color:#38bdf8}',
      '#srng-tab-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding-right:2px}',
      '.srng-box{background:#0b0f17;border:1px solid #222c3e;border-radius:10px;padding:9px;margin-bottom:8px}',
      '.srng-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #1b2435}',
      '.srng-row:last-child{border-bottom:0}',
      '.srng-btn{border-radius:8px;padding:6px 9px;font-weight:700;font-size:11px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer}',
      '.srng-btn.pri{background:#10b981;color:#05140e;border-color:#10b981}',
      '.srng-btn.sky{background:#0284c7;color:#f8fafc;border-color:#38bdf8}',
      '.srng-btn.warn{background:#b45309;color:#fff;border-color:#f59e0b}',
      '.srng-btn.danger{background:#7f1d1d;color:#fecaca;border-color:#ef4444}',
      '.srng-inp{width:100%;box-sizing:border-box;background:#070a10;border:1px solid #2b3850;border-radius:8px;padding:7px 9px;color:#f1f5f9;font-size:12px}',
      '.srng-chat-box{max-height:210px;overflow-y:auto;background:#070a10;border:1px solid #1e293b;border-radius:8px;padding:7px;margin-bottom:7px;display:flex;flex-direction:column;gap:5px}',
      '.srng-msg{padding:5px 8px;border-radius:8px;background:#162033;font-size:11.5px;max-width:86%;word-break:break-word}',
      '.srng-msg.me{align-self:flex-end;background:#064e3b;border:1px solid #10b981}',
      '.srng-banner{background:linear-gradient(135deg,#082f49,#0f172a);border:1px solid #38bdf8;border-radius:10px;padding:8px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px}',
      /* Real PvP Arena */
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
      '.srng-pvp-log{height:110px;overflow-y:auto;background:#070a10;border:1px solid #1f2a3e;border-radius:8px;padding:6px;font-size:11px;line-height:1.35}'
    ].join('');
    document.head.appendChild(style);
  }

  function injectStandaloneCloudUi() {
    injectOnlineStyles();

    ensureFirebase().then(function (api) {
      api.authMod.onAuthStateChanged(api.auth, function (u) {
        currentUser = u;
        if (u) {
          bootUserOnlineSession(api, u);
        } else {
          clearAllListeners();
          state.myProfile = null;
          state.friends = [];
          state.pendingIncoming = [];
          state.pendingOutgoing = [];
          state.guild = null;
          state.guildMembers = [];
          state.guildInvites = [];
          state.guildMessages = [];
          state.directChats = [];
          state.directMessages = [];
          state.pvpMatches = [];
          renderAll();
        }
      });
    }).catch(function () {});

    var fab = document.createElement('button');
    fab.id = 'srng-cloud-fab';
    fab.type = 'button';
    fab.innerHTML = '<span>🌐 Online · PvP</span><span class="srng-dot" id="srng-fab-dot">0</span>';

    var sheet = document.createElement('div');
    sheet.id = 'srng-cloud-sheet';
    sheet.innerHTML =
      '<div id="srng-cloud-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
      '<strong style="font-size:14px;color:#38bdf8">🌐 Silly RNG Online Hub</strong>' +
      '<button id="srng-c-close" class="srng-btn" style="padding:4px 9px">Đóng</button>' +
      '</div>' +
      '<div id="srng-auth-bar" style="margin-top:6px"></div>' +
      '<div class="srng-tabs" id="srng-tabs">' +
      '<button type="button" data-tab="profile" class="on">Save & Tên</button>' +
      '<button type="button" data-tab="friends">Bạn bè</button>' +
      '<button type="button" data-tab="guild">Hội quán</button>' +
      '<button type="button" data-tab="chat">Nhắn tin</button>' +
      '<button type="button" data-tab="pvp">Đấu PvP</button>' +
      '</div>' +
      '<div id="srng-msg-toast" style="display:none;margin-bottom:6px;padding:6px 8px;border-radius:8px;background:#0f293a;border:1px solid #38bdf8;font-size:11px;color:#e0f2fe"></div>' +
      '<div id="srng-tab-body"></div>' +
      '</div>';

    var arena = document.createElement('div');
    arena.id = 'srng-pvp-arena';
    arena.innerHTML = '<div id="srng-pvp-card"></div>';

    document.body.appendChild(fab);
    document.body.appendChild(sheet);
    document.body.appendChild(arena);

    var toastEl = document.getElementById('srng-msg-toast');
    function notify(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.style.display = 'block';
      setTimeout(function () {
        if (toastEl.textContent === msg) toastEl.style.display = 'none';
      }, 3600);
    }

    fab.onclick = function () {
      sheet.style.display = 'flex';
      renderAll();
    };

    document.getElementById('srng-c-close').onclick = function () {
      sheet.style.display = 'none';
    };

    document.getElementById('srng-tabs').onclick = function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-tab]') : null;
      if (!btn) return;
      state.tab = btn.getAttribute('data-tab') || 'profile';
      renderAll();
    };

    // Also attach smart Online banners inside Silly RNG's native Friends / Guild / Profile modals
    function attachNativeModalShortcuts() {
      var targets = [
        { hostId: 'vx-fr-body', tab: 'friends', modalId: 'modal-friends', label: 'Mở Bạn Bè & Giao Hữu Thật (Online)' },
        { hostId: 'vx-g-body', tab: 'guild', modalId: 'modal-guild-hall', label: 'Mở Hội Quán · Mời Hội · Chat Hội (Online)' },
        { hostId: 'vx-prof-body', tab: 'profile', modalId: 'modal-profile-name', label: 'Đặt Nickname & Đồng Bộ Đội Hình (Online)' }
      ];
      for (var t = 0; t < targets.length; t++) {
        (function (cfgItem) {
          var host = document.getElementById(cfgItem.hostId);
          if (!host || host.querySelector('.srng-banner')) return;
          var ban = document.createElement('div');
          ban.className = 'srng-banner';
          ban.innerHTML =
            '<span>Bản gốc là server ảo (bot offline). Chuyển sang server thật để chơi cùng bạn bè!</span>' +
            '<button type="button" class="srng-btn sky" style="white-space:nowrap">' + esc(cfgItem.label) + '</button>';
          ban.querySelector('button').onclick = function () {
            if (typeof window.closeModal === 'function') window.closeModal(cfgItem.modalId);
            state.tab = cfgItem.tab;
            sheet.style.display = 'flex';
            renderAll();
          };
          host.insertBefore(ban, host.firstChild);
        })(targets[t]);
      }
    }

    try {
      var mo = new MutationObserver(attachNativeModalShortcuts);
      mo.observe(document.body, { childList: true, subtree: true });
      attachNativeModalShortcuts();
    } catch (e) {}

    async function doGoogleLogin() {
      try {
        var api = await ensureFirebase();
        var provider = new api.authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        var isApkWebView = /;\s*wv\)|Capacitor/i.test(navigator.userAgent) || Boolean(window.Capacitor) || (document.referrer && document.referrer.indexOf('android-app://') === 0);
        if (isApkWebView) {
          notify('Đang chuyển tới trang đăng nhập Google...');
          await api.authMod.signInWithRedirect(api.auth, provider);
          return;
        }
        try {
          var res = await api.authMod.signInWithPopup(api.auth, provider);
          currentUser = res.user;
          renderAll();
        } catch (popupErr) {
          var code = popupErr && popupErr.code ? popupErr.code : '';
          if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/internal-error') {
            await api.authMod.signInWithRedirect(api.auth, provider);
          } else {
            throw popupErr;
          }
        }
      } catch (e) {
        var msg = e && e.message ? e.message : String(e);
        if (msg.indexOf('unauthorized-domain') !== -1) {
          notify('Domain ' + window.location.hostname + ' chưa được thêm vào Authorized domains trong Firebase Console.');
        } else {
          notify('Đăng nhập thất bại: ' + msg);
        }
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

      var nick = (customNickname || (prevData && prevData.nickname) || currentUser.displayName || 'Player_' + currentUser.uid.slice(0, 5)).trim().slice(0, 32);
      if (nick.length < 2) nick = 'Player_' + currentUser.uid.slice(0, 4);
      var nickLower = nick.toLowerCase();
      var slug = slugifyNickname(nick);

      // Claim unique nickname index if slug is free or owned by us
      if (slug.length >= 2) {
        var nickRef = fs.doc(api.db, 'nicknames', slug);
        var nickSnap = await fs.getDoc(nickRef);
        if (nickSnap.exists() && nickSnap.data().ownerUid !== currentUser.uid) {
          throw new Error('Tên "' + nick + '" đã có người chơi khác dùng. Hãy chọn tên khác!');
        }
        // Release old nickname slug if changing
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

      // Keep guild member stats in sync if in a guild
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

      // Ensure private profile & initial public profile exist
      try {
        var userRef = fs.doc(api.db, 'users', user.uid);
        var uSnap = await fs.getDoc(userRef);
        if (!uSnap.exists()) {
          await fs.setDoc(userRef, {
            uid: user.uid,
            displayName: (user.displayName || 'Player').slice(0, 80),
            email: (user.email || '').slice(0, 160),
            createdAt: fs.serverTimestamp(),
            updatedAt: fs.serverTimestamp()
          });
        }
        await syncPublicProfileAndTeam(null);
      } catch (e) {}

      // 1. Live My Public Profile
      unsubs.push(
        fs.onSnapshot(fs.doc(api.db, 'publicProfiles', user.uid), function (snap) {
          var prevGuildId = state.myProfile ? state.myProfile.guildId : '';
          state.myProfile = snap.exists() ? snap.data() : null;
          var nextGuildId = state.myProfile ? state.myProfile.guildId : '';
          if (nextGuildId !== prevGuildId) {
            subscribeGuildRoom(api, nextGuildId);
          }
          renderAll();
        }, function () {})
      );

      // 2. Live Friendships & Friend Requests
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
          renderAll();
        }, function () {})
      );

      // 3. Live Guild Invites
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
          renderAll();
        }, function () {})
      );

      // 4. Live Direct Chats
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
          renderAll();
        }, function () {})
      );

      // 5. Live PvP Match History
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
          renderAll();
        }, function () {})
      );
    }

    function subscribeGuildRoom(api, guildId) {
      clearGuildListeners();
      state.guild = null;
      state.guildMembers = [];
      state.guildMessages = [];
      if (!guildId) { renderAll(); return; }
      var fs = api.fsMod;

      activeGuildUnsubs.push(
        fs.onSnapshot(fs.doc(api.db, 'guilds', guildId), function (s) {
          state.guild = s.exists() ? s.data() : null;
          renderAll();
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
            renderAll();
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
            renderAll();
          },
          function () {}
        )
      );
    }

    async function openDirectChat(partnerUid, partnerName) {
      if (!currentUser) return;
      state.activeChatPartner = { uid: partnerUid, name: partnerName };
      state.tab = 'chat';
      if (activeDmUnsub) { try { activeDmUnsub(); } catch (e) {} activeDmUnsub = null; }
      state.directMessages = [];
      renderAll();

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
          renderAll();
        },
        function (err) {
          notify('Không đọc được tin nhắn: ' + err.message);
        }
      );
    }

    function updateUnreadBadge() {
      var total = state.pendingIncoming.length + state.guildInvites.length;
      state.unreadCount = total;
      var dot = document.getElementById('srng-fab-dot');
      if (dot) {
        dot.textContent = String(total);
        dot.style.display = total > 0 ? 'inline-block' : 'none';
      }
    }

    async function startRealPvpBattle(opponentUid) {
      if (!currentUser) { notify('Hãy đăng nhập Google trước.'); return; }
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        await syncPublicProfileAndTeam(null);
        var mySnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid));
        var opSnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', opponentUid));
        if (!opSnap.exists()) { notify('Không tìm thấy dữ liệu đội hình đối thủ.'); return; }

        var me = mySnap.data();
        var op = opSnap.data();
        if (!me.teamSnapshot || me.teamSnapshot.length === 0) {
          notify('Đội hình của bạn đang trống! Hãy xếp tướng vào Đội Hình rồi thử lại.');
          return;
        }
        if (!op.teamSnapshot || op.teamSnapshot.length === 0) {
          notify(op.nickname + ' chưa đồng bộ đội hình ra trận.');
          return;
        }
        runRealPvpArena(me, op);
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
      var logs = ['⚔️ Bắt đầu giao hữu thật: ' + me.nickname + ' vs ' + op.nickname + '!'];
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
          '<strong style="font-size:13px;color:#fbbf24">⚔️ GIAO HỮU PVP ĐỘI HÌNH THẬT</strong>' +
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

      async function saveMatchRecord() {
        if (resultSaved || !currentUser) return;
        resultSaved = true;
        try {
          var api = await ensureFirebase();
          var fs = api.fsMod;
          var aLeft = living(ally).length;
          var eLeft = living(enemy).length;
          var winUid = winnerSide === 'ally' ? me.uid : op.uid;
          var matchId = 'pvp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
          var summary = (winnerSide === 'ally' ? me.nickname : op.nickname) + ' thắng sau ' + round + ' hiệp (' + aLeft + ' vs ' + eLeft + ' sống sót)';
          await fs.setDoc(fs.doc(api.db, 'pvpMatches', matchId), {
            matchId: matchId,
            challengerUid: me.uid,
            challengerName: me.nickname.slice(0, 40),
            opponentUid: op.uid,
            opponentName: op.nickname.slice(0, 40),
            participants: [me.uid, op.uid],
            winnerUid: winUid,
            rounds: Math.max(1, Math.min(100, round)),
            challengerPower: Number(me.power || 0),
            opponentPower: Number(op.power || 0),
            challengerSurvivors: aLeft,
            opponentSurvivors: eLeft,
            summaryText: summary.slice(0, 240),
            createdAt: fs.serverTimestamp()
          });
        } catch (e) {}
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
          saveMatchRecord();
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
            // Heavy burst skill
            var burstDmg = Math.round(actor.atk * 1.85 * (isCrit ? 1.5 : 1) * variance);
            var absorbed = Math.min(target.shield, burstDmg);
            target.shield -= absorbed;
            target.hp = Math.max(0, target.hp - (burstDmg - absorbed));
            target.hitFlash = true;
            logs.push('💥 [' + actor.name + '] tung "' + actor.skillName + '" trúng ' + target.name + ' gây ' + burstDmg + (isCrit ? ' (CHÍ MẠNG!)' : '') + ' ST!');
          } else if (skillRoll === 1) {
            // AoE cleave to up to 3 foes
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
            // Team heal + shield + counter strike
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

    function renderAll() {
      var authBar = document.getElementById('srng-auth-bar');
      var tabBody = document.getElementById('srng-tab-body');
      var tabBtns = document.querySelectorAll('#srng-tabs button[data-tab]');
      for (var i = 0; i < tabBtns.length; i++) {
        tabBtns[i].classList.toggle('on', tabBtns[i].getAttribute('data-tab') === state.tab);
      }
      if (!authBar || !tabBody) return;

      if (!currentUser) {
        authBar.innerHTML = '';
        tabBody.innerHTML =
          '<div class="srng-box" style="text-align:center;padding:18px 12px">' +
          '<div style="font-size:13px;font-weight:700;margin-bottom:6px">Đăng nhập Google để mở chế độ Online thật</div>' +
          '<div style="color:#94a3b8;font-size:11.5px;margin-bottom:12px">Đồng bộ Save Cloud, đặt tên kết bạn, mời vào Hội Quán, nhắn tin trực tiếp & đấu PvP đội hình thật giữa nhiều máy.</div>' +
          '<button type="button" id="srng-btn-login" class="srng-btn pri" style="width:100%;padding:10px">Đăng nhập Google ngay</button>' +
          '</div>';
        document.getElementById('srng-btn-login').onclick = doGoogleLogin;
        return;
      }

      var myNick = (state.myProfile && state.myProfile.nickname) || currentUser.displayName || 'Player';
      var myPower = (state.myProfile && state.myProfile.power) || 0;
      authBar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;background:#0b0f17;border:1px solid #1e293b;border-radius:9px;padding:6px 9px;font-size:11px">' +
        '<div><b style="color:#38bdf8">' + esc(myNick) + '</b> · ⚔️ ' + Number(myPower).toLocaleString('vi-VN') + '</div>' +
        '<button type="button" id="srng-btn-logout" class="srng-btn" style="padding:3px 8px;font-size:10px">Đăng xuất</button>' +
        '</div>';
      document.getElementById('srng-btn-logout').onclick = async function () {
        var api = await ensureFirebase();
        await api.authMod.signOut(api.auth);
      };

      if (state.tab === 'profile') renderProfileTab(tabBody);
      else if (state.tab === 'friends') renderFriendsTab(tabBody);
      else if (state.tab === 'guild') renderGuildTab(tabBody);
      else if (state.tab === 'chat') renderChatTab(tabBody);
      else renderPvpTab(tabBody);
    }

    function renderProfileTab(el) {
      var myNick = (state.myProfile && state.myProfile.nickname) || '';
      var team = (state.myProfile && state.myProfile.teamSnapshot) || [];
      el.innerHTML =
        '<div class="srng-box">' +
        '<div style="font-weight:700;margin-bottom:6px;color:#38bdf8">📝 Tên công khai (để bạn bè tìm kiếm)</div>' +
        '<div style="display:flex;gap:6px">' +
        '<input id="srng-nick-inp" class="srng-inp" maxlength="32" value="' + esc(myNick) + '" placeholder="Nhập tên nhân vật (2-32 ký tự)">' +
        '<button type="button" id="srng-nick-save" class="srng-btn pri" style="white-space:nowrap">Lưu tên</button>' +
        '</div>' +
        '<div style="color:#94a3b8;font-size:10.5px;margin-top:5px">Người chơi khác có thể tìm đúng tên này để kết bạn, mời hội & đấu giao hữu thật.</div>' +
        '</div>' +
        '<div class="srng-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
        '<span style="font-weight:700;color:#fbbf24">⚔️ Đội hình PvP đang đồng bộ (' + team.length + '/5)</span>' +
        '<button type="button" id="srng-sync-team" class="srng-btn sky">Cập nhật đội hình</button>' +
        '</div>' +
        (team.length === 0
          ? '<div style="color:#f59e0b;font-size:11px">Chưa thấy tướng nào trong Đội Hình. Hãy vào mục Đội Hình trong game xếp tướng rồi bấm "Cập nhật đội hình".</div>'
          : team.map(function (u) {
              return '<div class="srng-row"><span><b style="color:' + esc(u.color) + '">' + esc(u.name) + '</b> <small style="color:#94a3b8">(' + esc(u.rarity) + (u.stars ? ' ★' + u.stars : '') + ')</small></span><span style="color:#cbd5e1;font-size:10.5px">ATK ' + u.atk + ' · HP ' + u.hp + '</span></div>';
            }).join('')) +
        '</div>' +
        '<div class="srng-box">' +
        '<div style="font-weight:700;margin-bottom:6px;color:#10b981">☁️ Cloud Save (Tiến độ máy)</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<button type="button" id="srng-push-save" class="srng-btn pri">Lưu lên Cloud</button>' +
        '<button type="button" id="srng-pull-save" class="srng-btn">Tải về máy</button>' +
        '</div></div>';

      document.getElementById('srng-nick-save').onclick = async function () {
        var val = (document.getElementById('srng-nick-inp').value || '').trim();
        if (val.length < 2) { notify('Tên phải dài từ 2 đến 32 ký tự.'); return; }
        try {
          await syncPublicProfileAndTeam(val);
          notify('Đã lưu tên "' + val + '" và đồng bộ đội hình!');
        } catch (e) { notify(e.message || 'Không lưu được tên.'); }
      };
      document.getElementById('srng-sync-team').onclick = async function () {
        try {
          await syncPublicProfileAndTeam(null);
          notify('Đã cập nhật đội hình PvP mới nhất lên server!');
        } catch (e) { notify(e.message || 'Lỗi đồng bộ.'); }
      };
      document.getElementById('srng-push-save').onclick = async function () {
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
          var fields = {
            label: 'Auto Cloud Save',
            schemaVersion: 1,
            playerLevel: snapInfo.playerLevel,
            gold: Math.min(1000000000000, Math.max(0, Number(map.gold || 0) || 0)),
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
      document.getElementById('srng-pull-save').onclick = async function () {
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
    }

    function renderFriendsTab(el) {
      var friendUids = {};
      for (var f = 0; f < state.friends.length; f++) {
        var fr = state.friends[f];
        var otherId = fr.fromUid === currentUser.uid ? fr.toUid : fr.fromUid;
        friendUids[otherId] = true;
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

      var friendsHtml =
        '<div class="srng-box"><div style="font-weight:700;color:#10b981;margin-bottom:4px">👥 Danh sách bạn bè (' + state.friends.length + ')</div>' +
        (state.friends.length === 0
          ? '<div style="color:#94a3b8;font-size:11px">Chưa có bạn bè. Hãy tìm theo tên bên trên để kết bạn!</div>'
          : state.friends.map(function (fr) {
              var isFrom = fr.fromUid === currentUser.uid;
              var fid = isFrom ? fr.toUid : fr.fromUid;
              var fname = isFrom ? fr.toName : fr.fromName;
              var inviteBtn = state.guild ? '<button type="button" class="srng-btn warn" data-act="inv-guild" data-uid="' + esc(fid) + '" data-name="' + esc(fname) + '">Mời hội</button>' : '';
              return '<div class="srng-row"><span style="font-weight:700">' + esc(fname) + '</span>' +
                '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
                '<button type="button" class="srng-btn pri" data-act="pvp" data-uid="' + esc(fid) + '">⚔️ Giao hữu</button>' +
                '<button type="button" class="srng-btn sky" data-act="dm" data-uid="' + esc(fid) + '" data-name="' + esc(fname) + '">💬</button>' +
                inviteBtn +
                '<button type="button" class="srng-btn danger" data-act="del-fr" data-id="' + esc(fr.pairId) + '">Xóa</button>' +
                '</div></div>';
            }).join('')) + '</div>';

      var searchHtml =
        '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:6px">🔍 Tìm người chơi theo tên</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px">' +
        '<input id="srng-search-inp" class="srng-inp" placeholder="Nhập tên hoặc 1 phần tên...">' +
        '<button type="button" id="srng-search-btn" class="srng-btn sky" style="white-space:nowrap">Tìm</button>' +
        '</div>' +
        (state.searchResults.length === 0
          ? '<div style="color:#64748b;font-size:10.5px">Bấm Tìm để xem các người chơi đang online/công khai.</div>'
          : state.searchResults.map(function (p) {
              var isFriend = !!friendUids[p.uid];
              return '<div class="srng-row">' +
                '<div><b>' + esc(p.nickname) + '</b> <small style="color:#94a3b8">Lv ' + p.playerLevel + ' · ⚔️ ' + Number(p.power || 0).toLocaleString('vi-VN') + '</small></div>' +
                '<div style="display:flex;gap:4px">' +
                (!isFriend ? '<button type="button" class="srng-btn pri" data-act="add-fr" data-uid="' + esc(p.uid) + '" data-name="' + esc(p.nickname) + '">Kết bạn</button>' : '<span style="color:#10b981;font-size:10.5px;padding:4px">Đã KB</span>') +
                '<button type="button" class="srng-btn sky" data-act="pvp" data-uid="' + esc(p.uid) + '">⚔️ Đấu</button>' +
                '</div></div>';
            }).join('')) +
        '</div>';

      el.innerHTML = searchHtml + incHtml + friendsHtml;

      document.getElementById('srng-search-btn').onclick = async function () {
        var qRaw = (document.getElementById('srng-search-inp').value || '').trim();
        var qLower = qRaw.toLowerCase();
        try {
          var api = await ensureFirebase();
          var fs = api.fsMod;
          var results = [];
          var seen = {};
          var slug = slugifyNickname(qRaw);
          if (slug.length >= 2) {
            var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
            if (nSnap.exists() && nSnap.data().ownerUid !== currentUser.uid) {
              var pSnap = await fs.getDoc(fs.doc(api.db, 'publicProfiles', nSnap.data().ownerUid));
              if (pSnap.exists()) { results.push(pSnap.data()); seen[pSnap.data().uid] = true; }
            }
          }
          var listSnap = await fs.getDocs(fs.query(fs.collection(api.db, 'publicProfiles'), fs.where('isPublic', '==', true), fs.limit(50)));
          listSnap.forEach(function (d) {
            var item = d.data();
            if (item.uid === currentUser.uid || seen[item.uid]) return;
            if (!qLower || String(item.nicknameLower || '').indexOf(qLower) !== -1) {
              results.push(item);
            }
          });
          state.searchResults = results.slice(0, 20);
          renderAll();
        } catch (e) { notify('Lỗi tìm kiếm: ' + (e.message || e)); }
      };

      el.onclick = async function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-act]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-act');
        var api = await ensureFirebase();
        var fs = api.fsMod;
        try {
          if (act === 'add-fr') {
            var toUid = btn.getAttribute('data-uid');
            var toName = btn.getAttribute('data-name');
            var pid = pairKey(currentUser.uid, toUid);
            var myName = (state.myProfile && state.myProfile.nickname) || 'Player';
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
          } else if (act === 'pvp') {
            startRealPvpBattle(btn.getAttribute('data-uid'));
          } else if (act === 'dm') {
            openDirectChat(btn.getAttribute('data-uid'), btn.getAttribute('data-name'));
          } else if (act === 'inv-guild') {
            sendGuildInvite(btn.getAttribute('data-uid'), btn.getAttribute('data-name'));
          }
        } catch (e) { notify('Thao tác thất bại: ' + (e.message || e)); }
      };
    }

    async function sendGuildInvite(toUid, toName) {
      if (!currentUser || !state.guild) { notify('Bạn cần ở trong Hội Quán mới mời được.'); return; }
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var invId = state.guild.guildId + '__' + toUid;
        var invRef = fs.doc(api.db, 'guildInvites', invId);
        var oldInv = await fs.getDoc(invRef);
        if (oldInv.exists()) {
          await fs.deleteDoc(invRef);
        }
        await fs.setDoc(invRef, {
          inviteId: invId,
          guildId: state.guild.guildId,
          guildName: state.guild.name.slice(0, 40),
          fromUid: currentUser.uid,
          fromName: ((state.myProfile && state.myProfile.nickname) || 'Leader').slice(0, 40),
          toUid: toUid,
          toName: toName.slice(0, 40),
          status: 'pending',
          createdAt: fs.serverTimestamp(),
          updatedAt: fs.serverTimestamp()
        });
        notify('Đã gửi lời mời vào hội "' + state.guild.name + '" tới ' + toName + '!');
      } catch (e) { notify('Không thể mời vào hội: ' + (e.message || e)); }
    }

    function renderGuildTab(el) {
      var invHtml = state.guildInvites.length === 0 ? '' :
        '<div class="srng-box"><div style="font-weight:700;color:#fbbf24;margin-bottom:4px">💌 Lời mời vào Hội Quán (' + state.guildInvites.length + ')</div>' +
        state.guildInvites.map(function (iv) {
          return '<div class="srng-row"><span><b>' + esc(iv.guildName) + '</b> (từ ' + esc(iv.fromName) + ')</span>' +
            '<div style="display:flex;gap:5px">' +
            '<button type="button" class="srng-btn pri" data-gact="acc-inv" data-id="' + esc(iv.inviteId) + '" data-gid="' + esc(iv.guildId) + '" data-gname="' + esc(iv.guildName) + '">Vào hội</button>' +
            '<button type="button" class="srng-btn danger" data-gact="del-inv" data-id="' + esc(iv.inviteId) + '">Từ chối</button>' +
            '</div></div>';
        }).join('') + '</div>';

      if (!state.myProfile || !state.myProfile.guildId || !state.guild) {
        el.innerHTML = invHtml +
          '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:6px">🏛️ Tạo Hội Quán Mới</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px">' +
          '<input id="srng-g-name" class="srng-inp" maxlength="40" placeholder="Tên Hội Quán (2-40 ký tự)">' +
          '<input id="srng-g-tag" class="srng-inp" maxlength="6" placeholder="Tag viết tắt (vd: SRNG)">' +
          '<button type="button" id="srng-g-create" class="srng-btn pri">Thành lập Hội Quán</button>' +
          '</div></div>';

        var createBtn = document.getElementById('srng-g-create');
        if (createBtn) {
          createBtn.onclick = async function () {
            var gName = (document.getElementById('srng-g-name').value || '').trim();
            var gTag = (document.getElementById('srng-g-tag').value || 'GUILD').trim().toUpperCase().slice(0, 6);
            if (gName.length < 2) { notify('Tên hội phải có ít nhất 2 ký tự.'); return; }
            if (gTag.length < 2) gTag = 'GV';
            try {
              var api = await ensureFirebase();
              var fs = api.fsMod;
              var gid = 'g_' + Date.now() + '_' + currentUser.uid.slice(0, 6);
              var me = state.myProfile || readGameTeamSnapshot();
              var nick = (me.nickname || currentUser.displayName || 'Leader').slice(0, 40);
              var myPow = Number(me.power || 0);
              var myLv = Number(me.playerLevel || 1);

              await fs.setDoc(fs.doc(api.db, 'guilds', gid), {
                guildId: gid,
                name: gName,
                nameLower: gName.toLowerCase(),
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
                guildName: gName,
                updatedAt: fs.serverTimestamp()
              });
              notify('Đã lập Hội Quán [' + gTag + '] ' + gName + '!');
            } catch (e) { notify('Lỗi tạo hội: ' + (e.message || e)); }
          };
        }
      } else {
        var g = state.guild;
        var isLeader = g.leaderUid === currentUser.uid;
        el.innerHTML = invHtml +
          '<div class="srng-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div><span style="color:#fbbf24;font-weight:700">[' + esc(g.tag) + '] ' + esc(g.name) + '</span><div style="font-size:10.5px;color:#94a3b8">Thành viên: ' + state.guildMembers.length + '/50 · Hội trưởng: ' + esc(g.leaderName) + '</div></div>' +
          '<button type="button" id="srng-g-leave" class="srng-btn danger">' + (isLeader && state.guildMembers.length <= 1 ? 'Giải tán' : 'Rời hội') + '</button>' +
          '</div></div>' +
          '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:5px">📨 Mời bạn bè theo Nickname</div>' +
          '<div style="display:flex;gap:6px"><input id="srng-inv-nick" class="srng-inp" placeholder="Nhập đúng Nickname bạn bè..."><button type="button" id="srng-inv-send" class="srng-btn pri" style="white-space:nowrap">Mời</button></div></div>' +
          '<div class="srng-box"><div style="font-weight:700;color:#10b981;margin-bottom:4px">👥 Thành viên Hội (' + state.guildMembers.length + ')</div>' +
          state.guildMembers.map(function (m) {
            return '<div class="srng-row"><span>' + (m.role === 'leader' ? '👑 ' : '') + '<b>' + esc(m.nickname) + '</b> <small style="color:#94a3b8">Lv ' + m.playerLevel + '</small></span>' +
              '<div style="display:flex;gap:4px;align-items:center"><span style="color:#cbd5e1;font-size:10.5px">⚔️ ' + Number(m.power || 0).toLocaleString('vi-VN') + '</span>' +
              (m.uid !== currentUser.uid ? '<button type="button" class="srng-btn sky" data-gact="gpvp" data-uid="' + esc(m.uid) + '">⚔️</button>' : '') +
              '</div></div>';
          }).join('') + '</div>';

        document.getElementById('srng-inv-send').onclick = async function () {
          var rawNick = (document.getElementById('srng-inv-nick').value || '').trim();
          var slug = slugifyNickname(rawNick);
          if (slug.length < 2) { notify('Hãy nhập Nickname hợp lệ.'); return; }
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            var nSnap = await fs.getDoc(fs.doc(api.db, 'nicknames', slug));
            if (!nSnap.exists()) { notify('Không tìm thấy người chơi tên "' + rawNick + '".'); return; }
            var d = nSnap.data();
            if (d.ownerUid === currentUser.uid) { notify('Bạn đã ở trong hội rồi.'); return; }
            await sendGuildInvite(d.ownerUid, d.nickname);
          } catch (e) { notify('Lỗi mời hội: ' + (e.message || e)); }
        };

        document.getElementById('srng-g-leave').onclick = async function () {
          try {
            var api = await ensureFirebase();
            var fs = api.fsMod;
            var gid = g.guildId;
            if (isLeader && state.guildMembers.length <= 1) {
              await fs.deleteDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid));
              await fs.deleteDoc(fs.doc(api.db, 'guilds', gid));
            } else {
              await fs.updateDoc(fs.doc(api.db, 'guilds', gid), {
                memberCount: Math.max(1, (g.memberCount || 1) - 1),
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
            var nick = (me.nickname || 'Player').slice(0, 40);
            var gSnap = await fs.getDoc(fs.doc(api.db, 'guilds', gid));
            if (!gSnap.exists()) { notify('Hội Quán này không còn tồn tại.'); return; }
            var gData = gSnap.data();

            await fs.setDoc(fs.doc(api.db, 'guilds', gid, 'members', currentUser.uid), {
              uid: currentUser.uid,
              guildId: gid,
              nickname: nick,
              role: 'member',
              playerLevel: Number(me.playerLevel || 1),
              power: Number(me.power || 0),
              joinedAt: fs.serverTimestamp(),
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'guilds', gid), {
              memberCount: Math.min(50, (gData.memberCount || 1) + 1),
              totalPower: Number(gData.totalPower || 0) + Number(me.power || 0),
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'guildInvites', invId), {
              status: 'accepted',
              toName: nick,
              updatedAt: fs.serverTimestamp()
            });
            await fs.updateDoc(fs.doc(api.db, 'publicProfiles', currentUser.uid), {
              guildId: gid,
              guildName: gname.slice(0, 48),
              updatedAt: fs.serverTimestamp()
            });
            notify('Đã gia nhập Hội Quán ' + gname + '!');
          } else if (gact === 'del-inv') {
            await fs.deleteDoc(fs.doc(api.db, 'guildInvites', btn.getAttribute('data-id')));
            notify('Đã từ chối lời mời vào hội.');
          } else if (gact === 'gpvp') {
            startRealPvpBattle(btn.getAttribute('data-uid'));
          }
        } catch (e) { notify('Lỗi xử lý Hội Quán: ' + (e.message || e)); }
      };
    }

    function renderChatTab(el) {
      var hasGuild = Boolean(state.myProfile && state.myProfile.guildId && state.guild);
      var activePartner = state.activeChatPartner;

      var threadBtns = state.friends.map(function (fr) {
        var isFrom = fr.fromUid === currentUser.uid;
        var fid = isFrom ? fr.toUid : fr.fromUid;
        var fname = isFrom ? fr.toName : fr.fromName;
        var isOn = activePartner && activePartner.uid === fid;
        return '<button type="button" class="srng-btn ' + (isOn ? 'pri' : '') + '" data-chat-uid="' + esc(fid) + '" data-chat-name="' + esc(fname) + '">' + esc(fname) + '</button>';
      }).join('');

      var activeMessages = activePartner ? state.directMessages : (hasGuild ? state.guildMessages : []);
      var channelTitle = activePartner
        ? ('💬 Nhắn riêng với ' + activePartner.name)
        : (hasGuild ? ('🏛️ Chat Hội: ' + state.guild.name) : '💬 Chọn bạn bè ở tab Bạn bè hoặc vào Hội Quán để chat');

      el.innerHTML =
        '<div class="srng-box">' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">' +
        (hasGuild ? '<button type="button" id="srng-chat-guild-btn" class="srng-btn ' + (!activePartner ? 'sky' : '') + '">🏛️ Chat Hội</button>' : '') +
        threadBtns +
        '</div>' +
        '<div style="font-weight:700;color:#38bdf8;margin-bottom:5px;font-size:11.5px">' + esc(channelTitle) + '</div>' +
        '<div class="srng-chat-box" id="srng-chat-scroll">' +
        (activeMessages.length === 0
          ? '<div style="color:#64748b;font-size:11px;text-align:center;margin:auto">Chưa có tin nhắn nào. Hãy gửi lời chào!</div>'
          : activeMessages.map(function (m) {
              var isMe = m.senderUid === currentUser.uid;
              return '<div class="srng-msg' + (isMe ? ' me' : '') + '">' +
                '<div style="font-size:9.5px;color:#94a3b8"><b>' + esc(m.senderName) + '</b> · ' + esc(formatTime(m.createdAt)) + '</div>' +
                '<div>' + esc(m.text) + '</div></div>';
            }).join('')) +
        '</div>' +
        ((activePartner || hasGuild)
          ? '<div style="display:flex;gap:6px"><input id="srng-chat-inp" class="srng-inp" maxlength="400" placeholder="Nhập tin nhắn..."><button type="button" id="srng-chat-send" class="srng-btn pri" style="white-space:nowrap">Gửi</button></div>'
          : '') +
        '</div>';

      var scrollBox = document.getElementById('srng-chat-scroll');
      if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

      var guildBtn = document.getElementById('srng-chat-guild-btn');
      if (guildBtn) {
        guildBtn.onclick = function () {
          state.activeChatPartner = null;
          renderAll();
        };
      }

      var pBtns = el.querySelectorAll('button[data-chat-uid]');
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].onclick = function () {
          openDirectChat(this.getAttribute('data-chat-uid'), this.getAttribute('data-chat-name'));
        };
      }

      var sendBtn = document.getElementById('srng-chat-send');
      var inp = document.getElementById('srng-chat-inp');
      async function sendCurrentMsg() {
        if (!inp) return;
        var text = (inp.value || '').trim().slice(0, 400);
        if (!text) return;
        inp.value = '';
        try {
          var api = await ensureFirebase();
          var fs = api.fsMod;
          var myName = ((state.myProfile && state.myProfile.nickname) || 'Player').slice(0, 40);
          var msgId = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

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
          }
        } catch (e) { notify('Gửi tin nhắn thất bại: ' + (e.message || e)); }
      }
      if (sendBtn) sendBtn.onclick = sendCurrentMsg;
      if (inp) inp.onkeydown = function (ev) { if (ev.key === 'Enter') sendCurrentMsg(); };
    }

    function renderPvpTab(el) {
      el.innerHTML =
        '<div class="srng-box">' +
        '<div style="font-weight:700;color:#fbbf24;margin-bottom:5px">⚔️ Giao hữu đội hình thật</div>' +
        '<div style="color:#94a3b8;font-size:11px;margin-bottom:8px">Chọn bạn bè bên dưới hoặc sang tab Bạn bè tìm tên người chơi bất kỳ để đấu 5v5 bằng đội hình thật của 2 bên.</div>' +
        (state.friends.length === 0
          ? '<div style="color:#64748b;font-size:11px">Chưa có bạn bè để thách đấu nhanh.</div>'
          : state.friends.map(function (fr) {
              var isFrom = fr.fromUid === currentUser.uid;
              var fid = isFrom ? fr.toUid : fr.fromUid;
              var fname = isFrom ? fr.toName : fr.fromName;
              return '<div class="srng-row"><b>' + esc(fname) + '</b><button type="button" class="srng-btn pri" data-pvp-uid="' + esc(fid) + '">⚔️ Đấu đội hình thật</button></div>';
            }).join('')) +
        '</div>' +
        '<div class="srng-box"><div style="font-weight:700;color:#38bdf8;margin-bottom:4px">📜 Lịch sử đấu gần đây (' + state.pvpMatches.length + ')</div>' +
        (state.pvpMatches.length === 0
          ? '<div style="color:#64748b;font-size:11px">Chưa có trận PvP nào được ghi nhận.</div>'
          : state.pvpMatches.map(function (m) {
              var iWon = m.winnerUid === currentUser.uid;
              return '<div class="srng-row" style="flex-direction:column;align-items:flex-start;gap:2px">' +
                '<div style="font-weight:700;color:' + (iWon ? '#10b981' : '#fb7185') + '">' + (iWon ? '🏆 THẮNG' : '💀 THUA') + ' · ' + esc(m.challengerName) + ' vs ' + esc(m.opponentName) + '</div>' +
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStandaloneCloudUi);
  } else {
    injectStandaloneCloudUi();
  }
})();
