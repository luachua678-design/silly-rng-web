/* =========================================================================
 * 26-firebase-cloud.js — Silly RNG Live Cloud Save (Serverless Firebase)
 * Tự động kết nối Firebase Auth (Google) & Firestore để lưu/khôi phục
 * dữ liệu localStorage của người chơi đa thiết bị không cần thuê VPS.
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

  // Cầu nối dành cho trình giả lập Workbench (gửi/nhận localStorage qua postMessage)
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

  // Nếu đang chạy độc lập trên Web/OTA hoặc APK, hiển thị nút Cloud Save gọn nhẹ
  if (isInIframe) return;

  var cloudApi = null;
  var currentUser = null;

  var redirectChecked = false;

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

  function injectStandaloneCloudUi() {
    // Kiểm tra kết quả redirect ngay khi mở lại từ màn hình đăng nhập Google
    ensureFirebase().then(function (api) {
      api.authMod.onAuthStateChanged(api.auth, function (u) {
        currentUser = u;
        if (typeof refreshUi === 'function') refreshUi();
      });
    }).catch(function () {});

    var style = document.createElement('style');
    style.textContent = [
      '#srng-cloud-fab{position:fixed;right:10px;bottom:10px;z-index:99999;background:#111827;color:#e2e8f0;border:1px solid #334155;border-radius:10px;padding:7px 11px;font:600 11px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45)}',
      '#srng-cloud-sheet{display:none;position:fixed;inset:0;z-index:100000;background:rgba(4,7,14,.82);align-items:center;justify-content:center;padding:12px}',
      '#srng-cloud-card{width:100%;max-width:360px;background:#131924;border:1px solid #263248;border-radius:14px;padding:14px;color:#e6edf7;font:400 12px/1.4 system-ui,sans-serif}',
      '#srng-cloud-card button{border-radius:8px;padding:8px 10px;font-weight:600;font-size:12px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer;width:100%;margin-top:8px}',
      '#srng-cloud-card button.pri{background:#10b981;color:#05140e;border-color:#10b981}'
    ].join('');
    document.head.appendChild(style);

    var fab = document.createElement('button');
    fab.id = 'srng-cloud-fab';
    fab.type = 'button';
    fab.textContent = 'Cloud Save';

    var sheet = document.createElement('div');
    sheet.id = 'srng-cloud-sheet';
    sheet.innerHTML =
      '<div id="srng-cloud-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<strong style="font-size:14px">Cloud Save (Firebase)</strong>' +
      '<button id="srng-c-close" style="width:auto;margin:0;padding:4px 8px">Đóng</button>' +
      '</div>' +
      '<div id="srng-c-status" style="color:#94a3b8;margin-bottom:8px">Chưa đăng nhập tài khoản Google.</div>' +
      '<button id="srng-c-login" class="pri">Đăng nhập Google</button>' +
      '<button id="srng-c-push" style="display:none" class="pri">Lưu tiến độ lên Cloud</button>' +
      '<button id="srng-c-pull" style="display:none">Tải tiến độ từ Cloud về máy</button>' +
      '<button id="srng-c-logout" style="display:none">Đăng xuất</button>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(sheet);

    var statusEl = document.getElementById('srng-c-status');
    var btnLogin = document.getElementById('srng-c-login');
    var btnPush = document.getElementById('srng-c-push');
    var btnPull = document.getElementById('srng-c-pull');
    var btnLogout = document.getElementById('srng-c-logout');

    function refreshUi() {
      var signedIn = !!currentUser;
      btnLogin.style.display = signedIn ? 'none' : 'block';
      btnPush.style.display = signedIn ? 'block' : 'none';
      btnPull.style.display = signedIn ? 'block' : 'none';
      btnLogout.style.display = signedIn ? 'block' : 'none';
      statusEl.textContent = signedIn
        ? 'Đã kết nối: ' + (currentUser.displayName || currentUser.email || currentUser.uid)
        : 'Chưa đăng nhập tài khoản Google.';
    }

    fab.onclick = async function () {
      sheet.style.display = 'flex';
      try {
        var api = await ensureFirebase();
        currentUser = api.auth.currentUser || currentUser;
        refreshUi();
      } catch (e) {
        statusEl.textContent = 'Không thể khởi tạo kết nối Firebase: ' + (e && e.message ? e.message : e);
      }
    };

    document.getElementById('srng-c-close').onclick = function () {
      sheet.style.display = 'none';
    };

    btnLogin.onclick = async function () {
      try {
        var api = await ensureFirebase();
        var provider = new api.authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        var isApkWebView = /;s*wv)|Capacitor/i.test(navigator.userAgent) || Boolean(window.Capacitor) || (document.referrer && document.referrer.indexOf('android-app://') === 0);
        if (isApkWebView) {
          statusEl.textContent = 'Đang chuyển tới trang đăng nhập Google...';
          await api.authMod.signInWithRedirect(api.auth, provider);
          return;
        }
        try {
          var res = await api.authMod.signInWithPopup(api.auth, provider);
          currentUser = res.user;
          refreshUi();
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
          statusEl.textContent = 'Domain ' + window.location.hostname + ' chưa được thêm vào Authorized domains trong Firebase Console -> Authentication -> Settings.';
        } else {
          statusEl.textContent = 'Đăng nhập thất bại: ' + msg;
        }
      }
    };

    btnLogout.onclick = async function () {
      var api = await ensureFirebase();
      await api.authMod.signOut(api.auth);
      currentUser = null;
      refreshUi();
    };

    btnPush.onclick = async function () {
      if (!currentUser) return;
      statusEl.textContent = 'Đang đồng bộ dữ liệu lên máy chủ...';
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var userRef = fs.doc(api.db, 'users', currentUser.uid);
        var userSnap = await fs.getDoc(userRef);
        if (!userSnap.exists()) {
          await fs.setDoc(userRef, {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Player').slice(0, 80),
            email: (currentUser.email || '').slice(0, 160),
            createdAt: fs.serverTimestamp(),
            updatedAt: fs.serverTimestamp()
          });
        }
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
        var mutableFields = {
          label: 'Auto Cloud Save',
          schemaVersion: 1,
          playerLevel: Math.min(1000000, Math.max(1, Number(map.level || 1) || 1)),
          gold: Math.min(1000000000000, Math.max(0, Number(map.gold || 0) || 0)),
          rolls: Math.min(1000000000, Math.max(0, Number(map.rolls || 0) || 0)),
          charCount: 0,
          byteSize: bytes,
          saveData: map,
          updatedAt: fs.serverTimestamp()
        };
        if (!saveSnap.exists()) {
          await fs.setDoc(saveRef, Object.assign({
            saveId: 'auto_main',
            ownerUid: currentUser.uid,
            createdAt: fs.serverTimestamp()
          }, mutableFields));
        } else {
          await fs.updateDoc(saveRef, mutableFields);
        }
        statusEl.textContent = 'Đã lưu thành công lên Cloud (' + Object.keys(map).length + ' mục)!';
      } catch (e) {
        statusEl.textContent = 'Lỗi lưu Cloud: ' + (e && e.message ? e.message : e);
      }
    };

    btnPull.onclick = async function () {
      if (!currentUser) return;
      statusEl.textContent = 'Đang tải bản lưu từ Cloud...';
      try {
        var api = await ensureFirebase();
        var fs = api.fsMod;
        var saveRef = fs.doc(api.db, 'users', currentUser.uid, 'saves', 'auto_main');
        var snap = await fs.getDoc(saveRef);
        if (!snap.exists()) {
          statusEl.textContent = 'Tài khoản này chưa có bản lưu Cloud nào.';
          return;
        }
        var data = snap.data();
        var count = applyLocalSaveMap(data.saveData);
        statusEl.textContent = 'Đã khôi phục ' + count + ' mục! Đang tải lại game...';
        setTimeout(function () { window.location.reload(); }, 500);
      } catch (e) {
        statusEl.textContent = 'Lỗi tải Cloud: ' + (e && e.message ? e.message : e);
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStandaloneCloudUi);
  } else {
    injectStandaloneCloudUi();
  }
})();
