/* =====================================================================
   SILLY RNG — Hiệu năng: Tự động / Cao / Thấp (máy yếu)
   - TỰ ĐỘNG: máy yếu (RAM ≤4GB, ≤4 nhân, Tiết kiệm dữ liệu, giảm chuyển động) → THẤP ngay;
              máy thường: đo FPS trong trận, nếu tụt dưới ~24 FPS 2 lần liên tiếp → tự chuyển THẤP.
   - Chỉ đổi phần HIỂN THỊ (css/24-perf.css). Không đụng logic chiến đấu.
   ===================================================================== */
(function () {
  'use strict';
  var R = document.documentElement, KEY = 'perf-mode', AUTO = 'perf-auto-low';
  var MODES = ['auto', 'high', 'low'], LABEL = { auto: 'TỰ ĐỘNG', high: 'CAO', low: 'THẤP (MÁY YẾU)' };
  var hadLite = R.classList.contains('u-lite');
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  function mode() { var m = get(KEY); return MODES.indexOf(m) >= 0 ? m : 'auto'; }
  function weak() {
    var n = navigator, c = n.connection || {};
    return !!((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || c.saveData === true ||
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  }
  function low() { var m = mode(); return m === 'low' ? true : m === 'high' ? false : (get(AUTO) === '1' || weak()); }
  function label() {
    var b = document.getElementById('btn-perf'); if (!b) return;
    b.textContent = '⚡ HIỆU NĂNG: ' + LABEL[mode()] + (mode() === 'auto' && low() ? ' → THẤP' : '');
  }
  function apply() { var l = low(); R.classList.toggle('perf-low', l); R.classList.toggle('u-lite', l || hadLite); label(); }
  function note(t) {
    var c = document.getElementById('vs-toast-container'); if (!c) return;
    var e = document.createElement('div'); e.className = 'vs-toast'; e.textContent = t; c.appendChild(e); setTimeout(function () { e.remove(); }, 5000);
  }
  window.perfCycle = function () {
    var next = MODES[(MODES.indexOf(mode()) + 1) % MODES.length]; set(KEY, next); set(AUTO, '0'); apply();
  };
  window.perfMode = function () { return { mode: mode(), low: low() }; };

  /* ----- theo dõi trận: bật .perf-battle khi khung trận hiện; đo FPS (chỉ ở chế độ TỰ ĐỘNG) ----- */
  var probe = null;
  function stopProbe() { if (probe) { probe.stop = true; probe = null; } }
  function startProbe() {
    if (probe || mode() !== 'auto' || low()) return;
    var P = probe = { stop: false }, last = performance.now(), t0 = last, sum = 0, n = 0, bad = 0, warm = true;
    (function tick(now) {
      if (P.stop) return;
      var d = now - last; last = now;
      if (d > 500) { t0 = now; sum = 0; n = 0; requestAnimationFrame(tick); return; } /* tab bị ẩn/treo → bỏ mẫu */
      sum += d; n++;
      if (now - t0 >= 2000) {
        var avg = sum / n; sum = 0; n = 0; t0 = now;
        if (warm) warm = false; /* 2 giây đầu: khởi động, bỏ qua */
        else {
          bad = avg > 42 ? bad + 1 : 0; /* >42ms/khung ≈ dưới 24 FPS */
          if (bad >= 2) { set(AUTO, '1'); apply(); note('⚡ Máy hơi chậm — đã bật chế độ hiệu năng THẤP (đổi lại trong Cài đặt)'); stopProbe(); return; }
        }
      }
      requestAnimationFrame(tick);
    })(last);
  }
  function sync() {
    var el = document.getElementById('modal-battle'), shown = !!el && getComputedStyle(el).display !== 'none';
    R.classList.toggle('perf-battle', shown); if (shown) startProbe(); else stopProbe();
  }
  function watch() {
    var el = document.getElementById('modal-battle'); if (!el) return;
    new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['style', 'class'] }); sync();
  }
  window.addEventListener('nk:battle-end', function () { R.classList.remove('perf-battle'); stopProbe(); });
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { watch(); label(); }); else { watch(); label(); }
})();
