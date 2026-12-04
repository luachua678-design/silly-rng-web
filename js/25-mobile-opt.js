/* =========================================================================
 * 25-mobile-opt.js — Silly RNG Lossless Runtime Optimizer
 * - Tạm dừng animation ngoài khung nhìn & trong các modal đang đóng.
 * - Gom nhịp cập nhật giao diện trận đấu (rAF batching) để chống giật khung hình.
 * - Giữ nguyên 100% đồ họa & logic gốc của trò chơi.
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
    if (!CFG.modalPauseCulling) return;

    var modals = document.querySelectorAll('.modal, #gacha-cutscene-overlay, #axe-cutscene-overlay');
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

  // Coalesce rapid DOM mutations within a single animation frame
  var syncScheduled = false;
  function scheduleSync() {
    if (syncScheduled) return;
    syncScheduled = true;
    requestAnimationFrame(function () {
      syncScheduled = false;
      syncModalAndBackgroundAnimations();
      attachAllGridObservers();
    });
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
  }

  function boot() {
    syncModalAndBackgroundAnimations();
    attachAllGridObservers();
    setupBattleRafBatching();

    var mo = new MutationObserver(function () {
      scheduleSync();
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });

    // Re-check late-loaded wrappers (e.g., 21-nikke-battle.js)
    setTimeout(setupBattleRafBatching, 400);
    setTimeout(setupBattleRafBatching, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
