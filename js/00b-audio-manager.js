/* =====================================================================
   GameAudio — nhạc nền (BGM, lặp, crossfade) + hiệu ứng (SFX).
   - Tự mở khóa âm thanh ở lần chạm đầu tiên (trình duyệt/itch.io/Android bắt buộc)
   - Tự dừng khi thoát tab/app, tự phát lại khi quay lại
   - Lưu âm lượng + tắt tiếng vào localStorage
   ===================================================================== */
(function () {
  'use strict';
  const M = () => (window.GAME_ASSETS && window.GAME_ASSETS.audio) || { bgm: {}, sfx: {} };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const S = { muted: !!ls.get('audio.muted', false), bgmVol: ls.get('audio.bgm', 0.6), sfxVol: ls.get('audio.sfx', 0.8),
              unlocked: false, bgmId: null, bgmEl: null, wantBgm: null, wasPlaying: false };

  const resolve = (id, kind) => { const t = M()[kind]; return (t && t[id]) || (/[\/.]/.test(id) ? id : null); };
  const target = () => S.muted ? 0 : S.bgmVol;

  function fade(el, to, ms, done) {
    if (!el) return; clearInterval(el._f);
    const from = el.volume, steps = Math.max(1, ms / 50); let i = 0;
    el._f = setInterval(() => {
      i++; el.volume = Math.min(1, Math.max(0, from + (to - from) * i / steps));
      if (i >= steps) { clearInterval(el._f); done && done(); }
    }, 50);
  }

  const GameAudio = {
    state: S,
    unlock() {
      if (S.unlocked) return; S.unlocked = true;
      if (S.wantBgm) GameAudio.playBgm(S.wantBgm, true);
    },
    playBgm(id, force) {
      if (!id) return GameAudio.stopBgm();
      S.wantBgm = id;
      if (!force && S.bgmId === id && S.bgmEl) return;
      const src = resolve(id, 'bgm');
      if (!src) { console.warn('[Audio] không có bgm:', id); return; }
      if (!S.unlocked) return;                      // chờ chạm đầu tiên
      const old = S.bgmEl, el = new Audio(src);
      el.loop = true; el.preload = 'auto'; el.volume = 0;
      S.bgmEl = el; S.bgmId = id;
      const p = el.play(); if (p && p.catch) p.catch(e => console.warn('[Audio] bgm bị chặn:', e && e.name));
      fade(el, target(), 800);
      if (old) fade(old, 0, 600, () => { old.pause(); old.src = ''; });
    },
    stopBgm() {
      S.wantBgm = null; S.bgmId = null;
      const old = S.bgmEl; S.bgmEl = null;
      if (old) fade(old, 0, 500, () => { old.pause(); old.src = ''; });
    },
    sfx(id, vol) {
      if (S.muted || !S.unlocked) return;
      const src = resolve(id, 'sfx'); if (!src) return;
      try {
        const a = new Audio(src); a.volume = Math.min(1, S.sfxVol * (vol == null ? 1 : vol));
        const p = a.play(); if (p && p.catch) p.catch(() => { });
      } catch (e) { }
    },
    setMuted(m) {
      S.muted = !!m; ls.set('audio.muted', S.muted);
      if (S.bgmEl) fade(S.bgmEl, target(), 200);
      GameAudio._refreshUi();
    },
    toggleMute() { GameAudio.setMuted(!S.muted); },
    setBgmVolume(v) { S.bgmVol = Math.min(1, Math.max(0, +v)); ls.set('audio.bgm', S.bgmVol); if (S.bgmEl && !S.muted) S.bgmEl.volume = S.bgmVol; },
    setSfxVolume(v) { S.sfxVol = Math.min(1, Math.max(0, +v)); ls.set('audio.sfx', S.sfxVol); },

    /* ---- Bảng âm thanh trong Cài đặt ---- */
    _refreshUi() {
      const b = document.getElementById('btn-audio'); if (b) b.textContent = S.muted ? '🔇 ÂM THANH: TẮT' : '🔊 ÂM THANH: BẬT';
    },
    openPanel() {
      let m = document.getElementById('modal-audio');
      if (!m) {
        m = document.createElement('div'); m.id = 'modal-audio'; m.className = 'modal';
        m.innerHTML =
          '<div class="modal-content" style="max-width:340px"><h3 style="color:#00d2d3;margin-top:0">🔊 ÂM THANH</h3>' +
          '<div class="aud-row"><span style="width:70px">Nhạc nền</span><input id="aud-bgm" type="range" min="0" max="100"></div>' +
          '<div class="aud-row"><span style="width:70px">Hiệu ứng</span><input id="aud-sfx" type="range" min="0" max="100"></div>' +
          '<button class="action-btn" id="aud-mute" style="background:#2d3436;color:#fff;width:100%"></button>' +
          '<button class="action-btn" style="background:#444;width:100%;margin-top:12px" onclick="closeModal(\'modal-audio\')">ĐÓNG</button></div>';
        document.body.appendChild(m);
        m.querySelector('#aud-bgm').oninput = e => GameAudio.setBgmVolume(e.target.value / 100);
        m.querySelector('#aud-sfx').oninput = e => GameAudio.setSfxVolume(e.target.value / 100);
        m.querySelector('#aud-mute').onclick = () => { GameAudio.toggleMute(); m.querySelector('#aud-mute').textContent = S.muted ? 'BẬT TIẾNG' : 'TẮT TIẾNG'; };
      }
      m.querySelector('#aud-bgm').value = Math.round(S.bgmVol * 100);
      m.querySelector('#aud-sfx').value = Math.round(S.sfxVol * 100);
      m.querySelector('#aud-mute').textContent = S.muted ? 'BẬT TIẾNG' : 'TẮT TIẾNG';
      m.style.display = 'flex';
    }
  };
  window.GameAudio = GameAudio;

  // Mở khóa ở lần tương tác đầu tiên
  const un = () => { GameAudio.unlock(); ['pointerdown', 'touchend', 'keydown'].forEach(e => document.removeEventListener(e, un, true)); };
  ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, un, true));

  // Dừng khi ẩn tab / thoát app, phát lại khi quay lại
  document.addEventListener('visibilitychange', () => {
    const el = S.bgmEl; if (!el) return;
    if (document.hidden) { S.wasPlaying = !el.paused; el.pause(); }
    else if (S.wasPlaying && !S.muted) { const p = el.play(); p && p.catch && p.catch(() => { }); }
  });
})();
