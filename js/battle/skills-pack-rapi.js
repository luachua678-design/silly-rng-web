/* =====================================================================
   RAPI (rapi_nikke) – Red Hood · c_epic
   Đăng ký run 2 (ngay sau đòn đánh thường, trước khối villain).
   Trạng thái riêng: p._rpInit, p._rpAmmo (0..5), p._rpLast, p._rpGuardAt, p._rpWill
   Nạp SAU skills-12.js, TRƯỚC 04-battle-engine.js.
   Phần 1: RapiFX – lớp FX gắn <body> (đạn bay tới kẻ địch, tâm ngắm, tia khiên, sóng xung kích).
           Chỉ là hình ảnh; sát thương/khiên luôn tính trong JS ở Phần 2. Bỏ qua khi perf-low.
   Phần 2: BattleSkills.add(2, 'rapi_nikke', ...)
   ===================================================================== */
window.RapiFX = (function () {
    'use strict';
    let layer = null;
    const lite = () => document.documentElement.classList.contains('perf-low');
    const rnd = (a, b) => a + Math.random() * (b - a);

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'rpi-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el, mode) {
        if (!el || !el.getBoundingClientRect) return null;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        if (mode === 'muzzle') return { x: r.right, y: r.top + r.height * 0.45, el };
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
    }
    function mk(cls, x, y, text) {
        const d = document.createElement('div');
        d.className = cls;
        if (x != null) { d.style.left = x + 'px'; d.style.top = y + 'px'; }
        if (text != null) d.textContent = text;
        getLayer().appendChild(d);
        return d;
    }
    function play(el, frames, ms, opts) {
        if (!el.animate) { setTimeout(() => el.remove(), 0); return; }
        // fill:'backwards' → trong lúc chờ delay phần tử đứng ở keyframe đầu (ẩn), không lộ trạng thái nền
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(() => el.remove(), ms + ((opts && opts.delay) || 0) + 80);
    }
    function lookup(S, sel, team, unit) {
        const list = document.querySelectorAll(sel + ' .fighter');
        const i = team ? team.indexOf(unit) : -1;
        return (i >= 0 && list[i]) || null;
    }
    function foeEl(S, t) {
        const sel = S.vsFoeSel || '#enemy-side';
        const el = lookup(S, sel, S.vsFoeTeam || S.eTeam, t);
        if (el) return el;
        const list = document.querySelectorAll(sel + ' .fighter');
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }
    function allyEl(S, a) {
        const sel = S.vsAllySel || '#player-side';
        return lookup(S, sel, sel === '#enemy-side' ? S.eTeam : S.pTeam, a);
    }

    function tint(from, hot, ms) {
        if (!from) return;
        const t = mk('rpi-fx-tint' + (hot ? ' rpi-fx-tint-hot' : ''));
        t.style.setProperty('--x', from.x + 'px'); t.style.setProperty('--y', from.y + 'px');
        play(t, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], ms || 520, { easing: 'linear' });
    }
    function impact(to, big) {
        const ring = mk('rpi-fx-ring', to.x, to.y);
        play(ring, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big ? 2.6 : 1.7) + ')', opacity: 0 }], big ? 460 : 360);
        const n = big ? 9 : 6;
        for (let i = 0; i < n; i++) {
            const a = rnd(0, 6.283), d = rnd(big ? 24 : 16, big ? 46 : 32);
            const sp = mk('rpi-fx-spark', to.x, to.y);
        	const deg = a * 180 / Math.PI;
            play(sp, [{ transform: 'rotate(' + deg + 'deg) translateX(2px)', opacity: 1 },
                      { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.4)', opacity: 0 }], 340);
        }
        if (to.el) { to.el.classList.remove('rpi-hit'); void to.el.offsetWidth; to.el.classList.add('rpi-hit'); setTimeout(() => to.el.classList.remove('rpi-hit'), 320); }
    }
    function floatText(to, txt, cls, dy) {
        const n = mk('rpi-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 800, { easing: 'ease-out' });
    }
    function bolt(from, to, delay, big, dmg) {
        setTimeout(() => {
            const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
            const ang = Math.atan2(dy, dx) * 180 / Math.PI, dur = Math.max(140, Math.min(260, len / 2.2));
            const b = mk('rpi-fx-bolt' + (big ? ' rpi-fx-bolt-big' : ''), from.x, from.y);
            play(b, [{ transform: 'rotate(' + ang + 'deg) translateX(0px)', opacity: 1 },
                     { transform: 'rotate(' + ang + 'deg) translateX(' + len + 'px)', opacity: 1 }], dur, { easing: 'linear' });
            setTimeout(() => {
                impact(to, big);
                if (dmg > 0) floatText(to, '-' + dmg, big ? 'rpi-fx-num-big' : '');
            }, dur);
        }, delay);
    }
    function reticle(to, delay, ms) {
        setTimeout(() => {
            const r = mk('rpi-fx-reticle', to.x, to.y);
            play(r, [{ transform: 'scale(2.6) rotate(90deg)', opacity: 0 },
                     { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .55 },
                     { transform: 'scale(.9) rotate(0deg)', opacity: 1, offset: .85 },
                     { transform: 'scale(1.4) rotate(0deg)', opacity: 0 }], ms, { easing: 'ease-in-out' });
        }, delay);
    }

    /* Burst: shots = [{t, d, big}] ; kẻ địch đã bị trừ máu trong JS, đây chỉ vẽ đường đạn */
    function burst(S, p, shots) {
        if (lite()) return;
        const gun = document.querySelector('.fighter[data-id="' + p.id + '"] .rpi-gun');
        const from = pos(gun, 'muzzle'); if (!from) return;
        tint(from, false, 700);
        shots.forEach((s, i) => {
            const to = pos(foeEl(S, s.t)); if (!to) return;
            if (s.big) reticle(to, 280, 480);
            bolt(from, to, [470, 610, 760][i] || 760, !!s.big, s.d);
        });
    }
    /* Lệnh Chỉ Huy: tia sáng nối Rapi → đồng đội, khiên bung ở đồng đội */
    function guard(S, p, ally, amount) {
        if (lite()) return;
        const from = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .rpi-core'));
        const to = pos(allyEl(S, ally)); if (!from || !to) return;
        const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
        setTimeout(() => {
            const bm = mk('rpi-fx-beam', from.x, from.y);
            bm.style.width = len + 'px';
            play(bm, [{ transform: 'rotate(' + ang + 'deg) scaleX(0)', opacity: 1 },
                      { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 1, offset: .45 },
                      { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 0 }], 560, { easing: 'ease-out' });
        }, 220);
        setTimeout(() => {
            const bb = mk('rpi-fx-bubble', to.x, to.y);
            play(bb, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .35 },
                      { transform: 'scale(1)', opacity: .9, offset: .7 }, { transform: 'scale(1.3)', opacity: 0 }], 900);
            floatText(to, '+' + amount + ' 🛡', 'rpi-fx-num-guard');
        }, 560);
    }
    /* Ý Chí Chỉ Huy: cột sáng, 2 sóng xung kích, tàn lửa, phủ đỏ màn hình */
    function awaken(p) {
        if (lite()) return;
        const c = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .rpi-core')); if (!c) return;
        tint(c, true, 1100);
        const pil = mk('rpi-fx-pillar', c.x, c.y + 14);
        pil.style.top = (c.y + 14 - 190) + 'px';
        play(pil, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: .3 }, { transform: 'scaleY(1)', opacity: 0 }], 900, { delay: 350, easing: 'ease-out' });
        [0, 200].forEach(d => {
            const sk = mk('rpi-fx-shock', c.x, c.y);
            play(sk, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .95, offset: .15 }, { transform: 'scale(7)', opacity: 0 }], 700, { delay: 450 + d });
        });
        for (let i = 0; i < 12; i++) {
            const a = rnd(-3.14, 0.3), r = rnd(40, 95), e = mk('rpi-fx-ember', c.x, c.y);
            play(e, [{ transform: 'translate(0,0) scale(1)', opacity: 1 },
                     { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 14) + 'px) scale(.2)', opacity: 0 }], rnd(650, 950), { delay: 480 });
        }
    }
    return { burst: burst, guard: guard, awaken: awaken };
})();

BattleSkills.add(2, "rapi_nikke", function (S) {
    const { now, target } = S;
    if (S.p.id === 'rapi_nikke' && S.aliveE.length > 0) {
        const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
        if (p._rpInit === undefined) { p._rpInit = true; p._rpAmmo = 0; p._rpLast = 0; p._rpGuardAt = 0; p._rpWill = false; }

        const rpEl = document.querySelector(`.fighter[data-id="${p.id}"] .rpi-container`);
        const rpPlay = (cls, ms) => {
            if (!rpEl) return;
            rpEl.classList.remove('rpi-active-skill', 'rpi-active-guard', 'rpi-active-awaken');
            void rpEl.offsetWidth;
            rpEl.classList.add(cls);
            setTimeout(() => { if (rpEl) rpEl.classList.remove(cls); }, ms);
        };
        const rpText = (txt, grad, glow, bottom) => {
            // Theo chuẩn: append vào #battle-title. Nhưng 21-nikke-game.css đang ẩn #battle-title (display:none !important)
            // nên con fixed bên trong không vẽ ra → nếu host bị ẩn thì gắn vào #modal-battle (không transform → fixed theo viewport).
            let host = document.getElementById('battle-title');
            if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
            if (!host) return;
            const msg = document.createElement('div');
            msg.innerText = txt; msg.className = 'rpi-txt';
            msg.style.cssText = `
                position: fixed; bottom: ${bottom || 35}px; left: 50%; transform: translateX(-50%);
                background: ${grad}; color: #fff; padding: 10px 28px; border-radius: 20px;
                font-weight: 900; font-size: 15px; box-shadow: 0 0 30px ${glow}, 0 0 55px ${glow};
                text-shadow: 0 0 8px #000, 0 0 14px #fff; border: 2px solid #fff;
                z-index: 99999; white-space: nowrap; animation: rpi-text-rise 1.8s ease-out;
            `;
            host.appendChild(msg);
            setTimeout(() => msg.remove(), 1800);
        };
        const rpPips = () => { if (rpEl) rpEl.setAttribute('data-stacks', String(p._rpAmmo)); };
        const hit = (t, k) => {
            if (!t || t.currentHp <= 0) return 0;
            const d = Math.floor(p.atk * S.dMult * k);
            t.currentHp -= d;
            return d;
        };
        const ratio = (t) => t.currentHp / (t.maxHp || t.currentHp || 1);

        // Điểm yếu: bị choáng (lỡ ≥1 nhịp) → mất 3 Đạn Đỏ
        if (p._rpLast && (now - p._rpLast) > 1500 && p._rpAmmo > 0) p._rpAmmo = Math.max(0, p._rpAmmo - 3);
        p._rpLast = now;

        // Nạp đạn theo mỗi đòn đánh
        p._rpAmmo = Math.min(5, p._rpAmmo + 1);

        // Lệnh Của Chỉ Huy: chuyển khiên cho đồng đội sắp gục (hồi chiêu 10s)
        if (now - p._rpGuardAt >= 10000) {
            const weak = S.aliveP
                .filter(a => a !== p && a.currentHp > 0 && ratio(a) < 0.35)
                .sort((a, b) => ratio(a) - ratio(b))[0];
            if (weak) {
                p._rpGuardAt = now;
                const given = (p.shield || 0) + Math.floor(weak.maxHp * 0.15);
                p.shield = 0;
                weak.shield = (weak.shield || 0) + given;
                p.currentHp = Math.max(1, p.currentHp - Math.floor(p.maxHp * 0.05));
                rpPlay('rpi-active-guard', 1200);
                RapiFX.guard(S, p, weak, given);
                rpText("🛡️ LỆNH CỦA CHỈ HUY: BẢO VỆ!",
                    "linear-gradient(90deg, #5c0a1c, #ff2d4d, #ffb24d, #5c0a1c)", "#ff6a3d", 80);
            }
        }

        // Ý Chí Chỉ Huy (1 lần/trận): nổi điên khi HP < 30%
        let rpAwoke = false;
        if (!p._rpWill && p.currentHp > 0 && ratio(p) < 0.30) {
            p._rpWill = true; rpAwoke = true;
            p.atk = Math.floor(p.atk * 1.2);
            p._rpAmmo = 5;
            rpPlay('rpi-active-awaken', 1800);
            RapiFX.awaken(p);
            rpText("🔥 CHỈ HUY… XIN HÃY ĐỨNG SAU TÔI!",
                "linear-gradient(90deg, #2a0008, #ff1744, #fff3e0, #ff6a3d)", "#ff1744", 125);
        }

        // Burst Red Hood: đủ 5 Đạn → 3 phát liên thanh
        if (p._rpAmmo >= 5) {
            p._rpAmmo = 0;
            if (!rpAwoke) rpPlay('rpi-active-skill', 1500);
            const alive = () => S.aliveE.filter(e => e.currentHp > 0);
            const shots = [];
            // Phát 1: xuyên giáp mục tiêu chính
            const main = (target && target.currentHp > 0) ? target : alive()[Math.floor(Math.random() * alive().length)];
            if (main) {
                const brokenShield = main.shield || 0;
                main.shield = 0;
                const bonus = Math.floor(Math.min(p.atk * S.dMult, brokenShield * 0.5));
                const d1 = hit(main, 0.85);
                if (bonus > 0) main.currentHp -= bonus;
                shots.push({ t: main, d: d1 + Math.max(0, bonus) });
            }
            // Phát 2: ngẫu nhiên
            let pool = alive();
            if (pool.length) { const t2 = pool[Math.floor(Math.random() * pool.length)]; shots.push({ t: t2, d: hit(t2, 0.85) }); }
            // Phát 3: truy sát kẻ địch %HP thấp nhất, x1.6 nếu < 35%
            pool = alive();
            if (pool.length) {
                const weakest = pool.reduce((a, b) => (ratio(b) < ratio(a) ? b : a));
                shots.push({ t: weakest, d: hit(weakest, ratio(weakest) < 0.35 ? 0.85 * 1.6 : 0.85), big: true });
            }
            RapiFX.burst(S, p, shots);
            rpText("🔴 RED HOOD – TẬP HỎA!",
                "linear-gradient(90deg, #5c0a1c, #ff2d4d, #ffd27a, #ffffff)", "#ff2d4d", 35);
        }
        rpPips();
    }
});
