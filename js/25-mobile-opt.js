/* =========================================================================
 * 25-mobile-opt.js — Silly RNG Lossless Runtime Optimizer & Non-Destructive Sync
 * - Tạm dừng animation ngoài khung nhìn, modal đang đóng & khi ẩn app.
 * - Giải mã ảnh bất đồng bộ trong lưới nhân vật & gom nhịp DOM MutationObserver.
 * - Gom nhịp cập nhật giao diện trận đấu (rAF batching) để chống giật khung hình.
 * - Tự động đồng bộ rate nhân vật mới từ code game vào dữ liệu localStorage mà
 *   KHÔNG làm mất vàng, lượt quay, nhân vật, sao hay đội hình đang cày.
 * ========================================================================= */
(function () {
  'use strict';

  var CFG = {
    offscreenAnimCulling: true,
    modalPauseCulling: true,
    battleRafBatching: true
  };

  var SCROLL_ROOT_SELECTORS = [
    '#dex-grid',
    '#available-chars-grid',
    '#vs-draft-grid',
    '#lb-grid',
    '#hd-grid',
    '#quirk-inv-grid',
    '#vx-g-body',
    '#vx-fr-body',
    '.nk-dex-grid',
    '.nk-cgrid'
  ];

  var observersByRoot = new WeakMap();

  function getCatalogGlobals() {
    var list = [];
    var candidates = [
      window.rarities,
      window.CHARACTERS,
      window.CHARS,
      window.charPool,
      window.gachaPool
    ];
    try { if (typeof rarities !== 'undefined') candidates.unshift(rarities); } catch (e) {}
    try { if (typeof CHARACTERS !== 'undefined') candidates.push(CHARACTERS); } catch (e) {}
    try { if (typeof CHARS !== 'undefined') candidates.push(CHARS); } catch (e) {}

    for (var c = 0; c < candidates.length; c++) {
      var arr = candidates[c];
      if (Array.isArray(arr) && arr.length > 0) {
        list = arr;
        break;
      }
    }
    return list;
  }

  function syncLiveCharRatesIntoLocalStorage() {
    try {
      var catalog = getCatalogGlobals();
      if (!catalog || catalog.length === 0) return 0;

      var liveByKey = {};
      var sigParts = [];
      for (var i = 0; i < catalog.length; i++) {
        var item = catalog[i];
        if (!item || typeof item !== 'object') continue;
        var hasRateField =
          typeof item.chance === 'number' ||
          typeof item.rate === 'number' ||
          typeof item.weight === 'number';
        if (!hasRateField) continue;

        var entry = {
          chance: typeof item.chance === 'number' ? item.chance : undefined,
          rate: typeof item.rate === 'number' ? item.rate : undefined,
          weight: typeof item.weight === 'number' ? item.weight : undefined
        };

        var keys = [];
        if (item.id != null) keys.push(String(item.id));
        if (item.key != null) keys.push(String(item.key));
        if (item.name != null) {
          keys.push(String(item.name));
          keys.push(String(item.name).trim().toLowerCase());
        }
        for (var k = 0; k < keys.length; k++) {
          if (keys[k]) liveByKey[keys[k]] = entry;
        }
        sigParts.push(
          String(item.id || item.name || i) +
            ':' +
            String(entry.chance != null ? entry.chance : '') +
            ':' +
            String(entry.rate != null ? entry.rate : '') +
            ':' +
            String(entry.weight != null ? entry.weight : '')
        );
      }

      if (sigParts.length === 0) return 0;
      var catalogSig = String(sigParts.length) + '|' + sigParts.join(',').slice(0, 1800);

      function patchObjRates(node, keyHint, depth) {
        if (!node || typeof node !== 'object' || depth > 5) return 0;
        var changes = 0;

        if (Array.isArray(node)) {
          for (var a = 0; a < node.length; a++) {
            changes += patchObjRates(node[a], '', depth + 1);
          }
          return changes;
        }

        // Check if this object itself represents a character snapshot with cached chance/rate/weight
        var lookupKeys = [
          node.id != null ? String(node.id) : '',
          node.charId != null ? String(node.charId) : '',
          node.key != null ? String(node.key) : '',
          node.name != null ? String(node.name) : '',
          node.name != null ? String(node.name).trim().toLowerCase() : '',
          keyHint || '',
          keyHint ? String(keyHint).trim().toLowerCase() : ''
        ];

        var matched = null;
        for (var lk = 0; lk < lookupKeys.length; lk++) {
          var candKey = lookupKeys[lk];
          if (candKey && liveByKey[candKey]) {
            matched = liveByKey[candKey];
            break;
          }
        }

        if (matched) {
          if (matched.chance !== undefined && typeof node.chance === 'number' && node.chance !== matched.chance) {
            node.chance = matched.chance;
            changes++;
          }
          if (matched.rate !== undefined && typeof node.rate === 'number' && node.rate !== matched.rate) {
            node.rate = matched.rate;
            changes++;
          }
          if (matched.weight !== undefined && typeof node.weight === 'number' && node.weight !== matched.weight) {
            node.weight = matched.weight;
            changes++;
          }
        }

        var objKeys = Object.keys(node);
        for (var o = 0; o < objKeys.length; o++) {
          var prop = objKeys[o];
          var val = node[prop];
          if (val && typeof val === 'object') {
            changes += patchObjRates(val, prop, depth + 1);
          }
        }
        return changes;
      }

      // 1. Patch in-memory global save/inventory structures if exposed
      var memNames = ['inventory', 'collection', 'unlocked', 'unlockedChars', 'chars', 'gameState', 'saveData', 'playerData'];
      for (var m = 0; m < memNames.length; m++) {
        try {
          if (window[memNames[m]] && typeof window[memNames[m]] === 'object') {
            patchObjRates(window[memNames[m]], '', 0);
          }
        } catch (e) {}
      }

      // 2. Patch persisted localStorage JSON save keys non-destructively (never touch gold/rolls/counts)
      var totalPatched = 0;
      for (var s = 0; s < localStorage.length; s++) {
        var lsKey = localStorage.key(s);
        if (!lsKey || lsKey.indexOf('__srng_') === 0) continue;
        var raw = localStorage.getItem(lsKey);
        if (!raw || (raw.charAt(0) !== '{' && raw.charAt(0) !== '[')) continue;
        try {
          var parsed = JSON.parse(raw);
          var patched = patchObjRates(parsed, '', 0);
          if (patched > 0) {
            localStorage.setItem(lsKey, JSON.stringify(parsed));
            totalPatched += patched;
          }
        } catch (e) {}
      }

      localStorage.setItem('__srng_catalog_sig_v1', catalogSig);

      // If stale rates were patched in localStorage and the game already loaded closure state,
      // reload once per session for this catalog version so closure state reads fresh rates cleanly.
      if (totalPatched > 0) {
        try {
          if (sessionStorage.getItem('__srng_rate_reloaded_v1') !== catalogSig) {
            sessionStorage.setItem('__srng_rate_reloaded_v1', catalogSig);
            setTimeout(function () {
              window.location.reload();
            }, 120);
          }
        } catch (e) {}
      }
      return totalPatched;
    } catch (e) {
      return 0;
    }
  }

  window.__srngSyncCharRates = syncLiveCharRatesIntoLocalStorage;

  function observeGridContainer(container) {
    if (!CFG.offscreenAnimCulling || !container || !('IntersectionObserver' in window)) return;

    var io = observersByRoot.get(container);
    if (!io) {
      io = new IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            var entry = entries[i];
            if (entry.isIntersecting) {
              entry.target.classList.remove('srng-offscreen');
            } else {
              entry.target.classList.add('srng-offscreen');
            }
          }
        },
        {
          root: container,
          rootMargin: '80px 0px',
          threshold: 0.01
        }
      );
      observersByRoot.set(container, io);
    }

    var children = container.children;
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (!child.dataset.srngObserved) {
        child.dataset.srngObserved = '1';
        var imgs = child.querySelectorAll ? child.querySelectorAll('img') : [];
        for (var k = 0; k < imgs.length; k++) {
          try {
            imgs[k].decoding = 'async';
            if (!imgs[k].getAttribute('loading')) imgs[k].setAttribute('loading', 'lazy');
          } catch (e) {}
        }
        io.observe(child);
      }
    }
  }

  function isElementVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function syncModalAndBackgroundAnimations() {
    if (!CFG.modalPauseCulling || document.hidden) return;

    var modals = document.querySelectorAll('.modal, #gacha-cutscene-overlay, #axe-cutscene-overlay, #srng-cloud-sheet, #srng-pvp-arena');
    var hasOpenFullscreenModal = false;

    for (var i = 0; i < modals.length; i++) {
      var m = modals[i];
      var visible = isElementVisible(m);
      if (visible) {
        m.classList.remove('srng-paused-tree');
        hasOpenFullscreenModal = true;
      } else {
        m.classList.add('srng-paused-tree');
      }
    }

    // Nếu sảnh NIKKE đang phủ lên #ui-shell cũ thì tạm dừng animation của #ui-shell ẩn
    var uiShell = document.getElementById('ui-shell');
    if (uiShell) {
      var shellHidden = !isElementVisible(uiShell) || document.body.classList.contains('nk-active');
      uiShell.classList.toggle('srng-paused-tree', shellHidden && !hasOpenFullscreenModal);
    }

    // Khi có modal toàn màn hình che nền, tạm dừng animation nền bay phía sau để tiết kiệm GPU
    var bgIds = ['ambient-flight-zone', 'dynamic-bg-container'];
    for (var b = 0; b < bgIds.length; b++) {
      var bg = document.getElementById(bgIds[b]);
      if (bg) {
        bg.classList.toggle('srng-bg-paused', hasOpenFullscreenModal);
      }
    }
  }

  function attachAllGridObservers() {
    for (var i = 0; i < SCROLL_ROOT_SELECTORS.length; i++) {
      var list = document.querySelectorAll(SCROLL_ROOT_SELECTORS[i]);
      for (var j = 0; j < list.length; j++) {
        observeGridContainer(list[j]);
      }
    }
  }

  // Throttle + rAF coalesce rapid DOM mutations so auto-roll bursts never thrash WebView layout
  var syncScheduled = false;
  var syncThrottleTimer = null;
  var lastSyncAt = 0;
  var MIN_SYNC_GAP_MS = 160;

  function runSyncNow() {
    syncScheduled = false;
    lastSyncAt = Date.now();
    syncModalAndBackgroundAnimations();
    attachAllGridObservers();
  }

  function scheduleSync() {
    if (document.hidden || syncScheduled) return;
    var elapsed = Date.now() - lastSyncAt;
    if (elapsed < MIN_SYNC_GAP_MS) {
      if (!syncThrottleTimer) {
        syncThrottleTimer = setTimeout(function () {
          syncThrottleTimer = null;
          scheduleSync();
        }, MIN_SYNC_GAP_MS - elapsed);
      }
      return;
    }
    syncScheduled = true;
    requestAnimationFrame(runSyncNow);
  }

  function setupBattleRafBatching() {
    if (!CFG.battleRafBatching) return;

    function wrapFn(fnName) {
      var orig = window[fnName];
      if (typeof orig !== 'function' || orig.__srngWrapped) return;
      var queued = false;
      var latestArgs = null;
      var latestCtx = null;

      var wrapped = function () {
        latestCtx = this;
        latestArgs = arguments;
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          orig.apply(latestCtx, latestArgs);
        });
      };
      wrapped.__srngWrapped = true;
      wrapped.__srngOrig = orig;
      window[fnName] = wrapped;
    }

    wrapFn('updateBattleUI');
    wrapFn('renderBattle');
  }

  function handleVisibilityChange() {
    try {
      document.documentElement.classList.toggle('srng-doc-hidden', Boolean(document.hidden));
      if (!document.hidden) scheduleSync();
    } catch (e) {}
  }

  // Run non-destructive rate sync ASAP on parse, then again after game init
  syncLiveCharRatesIntoLocalStorage();

  function boot() {
    syncLiveCharRatesIntoLocalStorage();
    syncModalAndBackgroundAnimations();
    attachAllGridObservers();
    setupBattleRafBatching();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    handleVisibilityChange();

    var mo = new MutationObserver(function () {
      scheduleSync();
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });

    // Re-check late-loaded wrappers & late save initializations
    setTimeout(setupBattleRafBatching, 400);
    setTimeout(function () {
      setupBattleRafBatching();
      syncLiveCharRatesIntoLocalStorage();
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
