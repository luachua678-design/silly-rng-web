/* CombatLog — nhật ký chiến đấu (tách từ 04-battle-engine.js) */
const CombatLog = (() => {
  const W = { dmg: 40, taken: 15, heal: 15, kill: 8, cc: 4, alive: 10, winBonus: 1.1 }; // chỉnh trọng số tại đây
  const stats = new Map();
  let log = [], units = [], t0 = 0, actor = null, active = false, result = null;
  const _st = window.setTimeout;
  window.setTimeout = function (fn, ms, ...a) { // giữ "người ra đòn" cho sát thương trễ
    if (!active || typeof fn !== 'function') return _st(fn, ms, ...a);
    const who = actor;
    return _st(() => { const prev = actor; actor = who; try { fn(...a); } finally { actor = prev; } }, ms);
  };
  const foe = (a, b) => !!a.isEnemy !== !!b.isEnemy;
  const push = (type, src, dst, v) => { if (log.length > 1000) log.shift(); log.push({ t: Date.now() - t0, type, src, dst, v }); };

  function hook(u) {
    let hp = u.currentHp, stun = u.stunnedUntil;
    const s = { dmg: 0, taken: 0, heal: 0, kills: 0, cc: 0 };
    stats.set(u, s);
    Object.defineProperty(u, 'currentHp', {
      configurable: true, enumerable: true, get: () => hp,
      set(v) {
        const old = hp; hp = v;
        if (!active || typeof v !== 'number' || isNaN(v) || old <= 0) return;
        const me = actor && stats.get(actor), hit = me && foe(actor, u);
        const d = old - Math.max(Math.min(v, u.maxHp || Infinity), 0);
        if (d > 0) {
          s.taken += d; if (hit) me.dmg += d;
          push('dmg', hit ? actor : null, u, d);
          if (v <= 0) { if (hit) me.kills++; push('kill', hit ? actor : null, u, 0); }
        } else if (d < 0 && me && !foe(actor, u)) { me.heal += -d; push('heal', actor, u, -d); }
      }
    });
    Object.defineProperty(u, 'stunnedUntil', {
      configurable: true, enumerable: true, get: () => stun,
      set(v) {
        const me = actor && stats.get(actor), n = Date.now();
        if (active && me && foe(actor, u) && v > n && v > (stun || 0)) {
          const sec = Math.min(v - n, 3000) / 1000; me.cc += sec; push('cc', actor, u, sec);
        }
        stun = v;
      }
    });
  }

  function finish(win) {
    if (!active) return;
    active = false; actor = null;
    const rows = [];
    [false, true].forEach(e => {
      const us = units.filter(u => !!u.isEnemy === e), won = e ? !win : win;
      const sum = k => us.reduce((a, u) => a + stats.get(u)[k], 0) || 1;
      const part = us.map(u => {
        const s = stats.get(u);
        let sc = W.dmg * s.dmg / sum('dmg') + W.taken * s.taken / sum('taken') + W.heal * s.heal / sum('heal')
          + Math.min(s.kills * W.kill, 24) + Math.min(s.cc * W.cc, 12) + (u.currentHp > 0 ? W.alive : 0);
        if (won) sc *= W.winBonus;
        return { u, s, e, won, sc, tags: [], best: false };
      });
      if (part.length) {
        part.reduce((a, b) => (b.sc > a.sc ? b : a)).best = true;
        [['dmg', '🗡 Sát thủ'], ['taken', '🛡 Tanker'], ['heal', '💚 Y sĩ'], ['cc', '⚡ Khống chế'], ['kills', '💀 Đồ tể']].forEach(([k, label]) => {
          const top = part.reduce((a, b) => (b.s[k] > a.s[k] ? b : a));
          if (top.s[k] > 0) top.tags.push(label);
        });
      }
      rows.push(...part);
    });
    result = { win, rows };
  }

  function show() {
    if (!result || !on()) return;
    const fmt = n => Math.round(n).toLocaleString();
    const mx = Math.max(1, ...result.rows.map(r => r.s.dmg));
    const tbl = e => result.rows.filter(r => r.e === e).sort((a, b) => b.sc - a.sc).map(r =>
      `<div style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:5px 0;border-bottom:1px solid #fff2">
        <b style="min-width:140px">${r.best ? (r.won ? '👑 MVP ' : '🥈 SVP ') : ''}${r.u.name}</b>
        <span style="font-size:11px">${r.tags.join(' ')}</span>
        <div style="flex:1;min-width:80px;background:#fff1;height:8px;border-radius:4px"><div style="width:${r.s.dmg / mx * 100}%;height:100%;background:${e ? '#e55' : '#4af'};border-radius:4px"></div></div>
        <span style="font-size:11px">⚔${fmt(r.s.dmg)} 🛡${fmt(r.s.taken)} 💚${fmt(r.s.heal)} 💀${r.s.kills} ⚡${r.s.cc.toFixed(1)}s</span>
        <b style="min-width:44px;text-align:right">${r.sc.toFixed(1)}</b></div>`).join('');
    const mm = t => `${Math.floor(t / 60000)}:${String(Math.floor(t / 1000) % 60).padStart(2, '0')}`;
    const lines = log.slice(-200).map(l => `<div>${mm(l.t)} ` + (
      l.type === 'dmg' ? `${l.src ? l.src.name : '☠ hiệu ứng'} ➜ ${l.dst.name} −${fmt(l.v)}` :
      l.type === 'heal' ? `${l.src.name} 💚 ${l.dst.name} +${fmt(l.v)}` :
      l.type === 'cc' ? `${l.src.name} ⚡ choáng ${l.dst.name} ${l.v.toFixed(1)}s` :
      `💀 ${l.dst.name} gục${l.src ? ' bởi ' + l.src.name : ''}`) + '</div>').join('');
    let el = document.getElementById('clog-ov');
    if (!el) { el = document.createElement('div'); el.id = 'clog-ov'; document.body.appendChild(el); }
    el.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;color:#fff';
    el.innerHTML = `<div style="background:#12141c;border:1px solid #fff3;border-radius:12px;padding:16px;width:min(760px,94vw);max-height:90vh;overflow:auto">
      <h2 style="margin:0 0 8px">${result.win ? '🏆 THẮNG' : '💔 THUA'} — Tổng kết trận</h2>
      <div style="opacity:.7;margin:6px 0">Phe ta</div>${tbl(false)}
      <div style="opacity:.7;margin:10px 0 6px">Phe địch</div>${tbl(true)}
      <details style="margin-top:10px"><summary>📜 Combat log (${log.length})</summary><div style="font-size:12px;max-height:200px;overflow:auto">${lines}</div></details>
      <button onclick="this.closest('#clog-ov').remove()" style="margin-top:12px;padding:8px 20px">Đóng</button></div>`;
  }

  const KEY = 'sillyrng_combatlog'; // mặc định TẮT
  const on = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  function refreshBtn() {
    const b = document.getElementById('btn-combatlog'); if (!b) return;
    b.textContent = '📜 COMBAT LOG: ' + (on() ? 'BẬT' : 'TẮT');
    b.style.background = on() ? '#0984e3' : '#2d3436';
  }
  function toggle() { try { localStorage.setItem(KEY, on() ? '0' : '1'); } catch (e) {} refreshBtn(); }

  return {
    begin(p, e) {
      stats.clear(); log = []; result = null; actor = null;
      if (!on()) { active = false; return; } // tắt thì không theo dõi gì cả, không tốn hiệu năng
      units = [...p, ...e]; t0 = Date.now(); units.forEach(hook); active = true;
    },
    as(u) { actor = u; }, finish, show, on, toggle, refreshBtn
  };
})();
