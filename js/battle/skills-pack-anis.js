/* =====================================================================
   ANIS (anis_nikke) – Sunny Rush · c_epic
   Đăng ký run 2 (ngay sau đòn đánh thường, trước khối villain).
   Trạng thái riêng: p._anInit, p._anHype (0..8, có thể lẻ .5), p._anHeat (nhịp Quá Nhiệt còn lại),
                     p._anLast, p._anAllies (số đồng đội còn sống lần trước), p._anVow (Barrage kế +25%), p._anOk (đã dùng Tớ Ổn Mà)
   Nạp SAU skills-12.js, TRƯỚC 04-battle-engine.js.
   Phần 1: AnisFX – lớp FX gắn <body> (đạn bay, vòng mặt trời, sao choáng, tim, dấu +). Chỉ là hình ảnh;
           sát thương/hồi máu/choáng luôn tính trong JS ở Phần 2. Bỏ qua khi perf-low.
   Phần 2: BattleSkills.add(2, 'anis_nikke', ...)
   ===================================================================== */
window.AnisFX = (function () {
    'use strict';
    let layer = null;
    const lite = () => document.documentElement.classList.contains('perf-low');
    const rnd = (a, b) => a + Math.random() * (b - a);

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'anis-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el, mode) {
        if (!el || !el.getBoundingClientRect) return null;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        if (mode === 'muzzle') return { x: r.right, y: r.top + r.height * 0.4, el };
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
        // fill:'backwards' → trong lúc chờ delay phần tử đứng ở keyframe đầu (ẩn)
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(() => el.remove(), ms + ((opts && opts.delay) || 0) + 80);
    }
    function lookup(sel, team, unit) {
        const list = document.querySelectorAll(sel + ' .fighter');
        const i = team ? team.indexOf(unit) : -1;
        return (i >= 0 && list[i]) || null;
    }
    function foeEl(S, t) {
        const sel = S.vsFoeSel || '#enemy-side';
        const el = lookup(sel, S.vsFoeTeam || S.eTeam, t);
        if (el) return el;
        const list = document.querySelectorAll(sel + ' .fighter');
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }
    function tint(from, hot, ms) {
        if (!from) return;
        const t = mk('anis-fx-tint' + (hot ? ' anis-fx-tint-hot' : ''));
        t.style.setProperty('--x', from.x + 'px'); t.style.setProperty('--y', from.y + 'px');
        play(t, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], ms || 520, { easing: 'linear' });
    }
    function floatText(to, txt, cls, dy) {
        const n = mk('anis-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 800, { easing: 'ease-out' });
    }
    function impact(to, big) {
        const ring = mk('anis-fx-ring', to.x, to.y);
        play(ring, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big ? 2.6 : 1.5) + ')', opacity: 0 }], big ? 460 : 300);
        const n = big ? 9 : 4;
        for (let i = 0; i < n; i++) {
            const a = rnd(0, 6.283), d = rnd(big ? 24 : 12, big ? 46 : 26);
            const sp = mk('anis-fx-spark', to.x, to.y);
            const deg = a * 180 / Math.PI;
            play(sp, [{ transform: 'rotate(' + deg + 'deg) translateX(2px)', opacity: 1 },
                      { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.4)', opacity: 0 }], 320);
        }
        if (to.el) { to.el.classList.remove('anis-hit'); void to.el.offsetWidth; to.el.classList.add('anis-hit'); setTimeout(() => to.el.classList.remove('anis-hit'), 300); }
    }
    function bolt(from, to, delay, big, dmg, fast) {
        setTimeout(() => {
            const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
            const ang = Math.atan2(dy, dx) * 180 / Math.PI;
            const dur = fast ? Math.max(90, Math.min(150, len / 3.4)) : Math.max(120, Math.min(200, len / 2.8));
            const b = mk('anis-fx-bolt' + (big ? ' anis-fx-bolt-big' : ''), from.x, from.y);
            play(b, [{ transform: 'rotate(' + ang + 'deg) translateX(0px)', opacity: 1 },
                     { transform: 'rotate(' + ang + 'deg) translateX(' + len + 'px)', opacity: 1 }], dur, { easing: 'linear' });
            setTimeout(() => {
                impact(to, big);
                if (dmg > 0) floatText(to, '-' + dmg, big ? 'anis-fx-num-big' : '');
            }, dur);
        }, delay);
    }
    function confetti(at, n, delay) {
        const cols = ['#ffe27a', '#ffb300', '#ff7aa8', '#fff3d0'];
        for (let i = 0; i < n; i++) {
            const st = mk('anis-fx-star', at.x, at.y); st.style.color = cols[i % cols.length];
            const a = rnd(-3.14, 0.1), r = rnd(30, 80);
            play(st, [{ transform: 'translate(0,0) scale(.4) rotate(0)', opacity: 1 },
                      { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 10) + 'px) scale(1) rotate(' + rnd(-180, 180) + 'deg)', opacity: 0 }], rnd(600, 900), { delay: delay || 0 });
        }
    }

    /* Sunny Barrage: bánh xe mặt trời ở nòng → 6 viên đạn (phát cuối lớn + sao choáng) */
    function barrage(S, p, shots) {
        if (lite()) return;
        const gun = document.querySelector('.fighter[data-id="' + p.id + '"] .anis-gun');
        const core = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .anis-core'));
        const from = pos(gun, 'muzzle'); if (!from) return;
        tint(core || from, true, 1500);
        if (core) {
            const wh = mk('anis-fx-wheel', core.x, core.y);
            play(wh, [{ transform: 'rotate(0) scale(.3)', opacity: 0 }, { transform: 'rotate(120deg) scale(1.2)', opacity: .95, offset: .3 },
                      { transform: 'rotate(300deg) scale(1.9)', opacity: .8, offset: .75 }, { transform: 'rotate(380deg) scale(2.3)', opacity: 0 }], 1500, { easing: 'ease-in-out' });
        }
        const T = [540, 655, 770, 880, 990, 1100];
        shots.forEach((s, i) => {
            const to = pos(foeEl(S, s.t)); if (!to) return;
            bolt(from, to, T[i] || 1100, !!s.big, s.d, true);
            if (s.big) {
                setTimeout(() => {
                    const dz = mk('anis-fx-dizzy', to.x, to.y - 26);
                    play(dz, [{ transform: 'rotate(0) scale(.5)', opacity: 0 }, { transform: 'rotate(180deg) scale(1)', opacity: 1, offset: .2 },
                              { transform: 'rotate(720deg) scale(1)', opacity: 1, offset: .8 }, { transform: 'rotate(900deg) scale(.6)', opacity: 0 }], 1200, { easing: 'linear' });
                    confetti(to, 8);
                }, (T[i] || 1100) + 170);
            }
        });
    }
    /* Loạt đạn phụ: 2 vệt đạn nhỏ rất nhanh */
    function volley(S, p, t, d) {
        if (lite()) return;
        const gun = document.querySelector('.fighter[data-id="' + p.id + '"] .anis-gun');
        const from = pos(gun, 'muzzle'), to = pos(foeEl(S, t)); if (!from || !to) return;
        bolt(from, to, 20, false, d, true);
        bolt(from, { x: to.x + rnd(-6, 6), y: to.y + rnd(-6, 6), el: null }, 90, false, 0, true);
    }
    /* Không Bỏ Ai Lại: trụ nắng + tim bay lên + vòng xung kích */
    function vow(p, gain) {
        if (lite()) return;
        const c = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .anis-core')); if (!c) return;
        tint(c, true, 1200);
        const pil = mk('anis-fx-pillar', c.x, c.y + 14);
        pil.style.top = (c.y + 14 - 170) + 'px';
        play(pil, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: .3 }, { transform: 'scaleY(1)', opacity: 0 }], 900, { delay: 350 });
        [0, 220].forEach(d => {
            const sk = mk('anis-fx-shock', c.x, c.y);
            play(sk, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .95, offset: .15 }, { transform: 'scale(7)', opacity: 0 }], 700, { delay: 480 + d });
        });
        for (let i = 0; i < 7; i++) {
            const h = mk('anis-fx-heart', c.x + rnd(-14, 14), c.y);
            play(h, [{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { transform: 'translateY(-14px) scale(1)', opacity: 1, offset: .25 },
                     { transform: 'translateY(' + rnd(-60, -90) + 'px) scale(.7)', opacity: 0 }], rnd(800, 1100), { delay: 420 + i * 70 });
        }
        floatText(c, '+' + gain + ' Hype', 'anis-fx-num-big', 34);
    }
    /* Tớ Ổn Mà!: dấu + bay lên, vòng hồi máu, số hồi */
    function heal(p, amount) {
        if (lite()) return;
        const c = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .anis-core')); if (!c) return;
        for (let i = 0; i < 8; i++) {
            const pl = mk('anis-fx-plus', c.x + rnd(-18, 18), c.y + rnd(0, 14));
            play(pl, [{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { transform: 'translateY(-10px) scale(1)', opacity: 1, offset: .25 },
                      { transform: 'translateY(-48px) scale(.8)', opacity: 0 }], rnd(700, 1000), { delay: 120 + i * 60 });
        }
        const rg = mk('anis-fx-ring', c.x, c.y);
        play(rg, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], 700, { delay: 200 });
        floatText(c, '+' + amount, 'anis-fx-num-heal', 30);
    }
    return { barrage: barrage, volley: volley, vow: vow, heal: heal };
})();

BattleSkills.add(2, "anis_nikke", function (S) {
    const { now, target } = S;
    if (S.p.id === 'anis_nikke' && S.aliveE.length > 0) {
        const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
        if (p._anInit === undefined) { p._anInit = true; p._anHype = 0; p._anHeat = 0; p._anLast = 0; p._anAllies = undefined; p._anVow = false; p._anOk = false; }

        const anEl = document.querySelector(`.fighter[data-id="${p.id}"] .anis-container`);
        const anPlay = (cls, ms) => {
            if (!anEl) return;
            anEl.classList.remove('anis-active-skill', 'anis-active-vow', 'anis-active-heal');
            void anEl.offsetWidth;
            anEl.classList.add(cls);
            setTimeout(() => { if (anEl) anEl.classList.remove(cls); }, ms);
        };
        const anText = (txt, grad, glow, bottom) => {
            // Theo chuẩn: append vào #battle-title. 21-nikke-game.css ẩn #battle-title (display:none !important)
            // nên con fixed bên trong không vẽ ra → nếu host bị ẩn thì gắn vào #modal-battle (không transform → fixed theo viewport).
            let host = document.getElementById('battle-title');
            if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
            if (!host) return;
            const msg = document.createElement('div');
            msg.innerText = txt; msg.className = 'anis-txt';
            msg.style.cssText = `
                position: fixed; bottom: ${bottom || 35}px; left: 50%; transform: translateX(-50%);
                background: ${grad}; color: #fff; padding: 10px 28px; border-radius: 20px;
                font-weight: 900; font-size: 15px; box-shadow: 0 0 30px ${glow}, 0 0 55px ${glow};
                text-shadow: 0 0 8px #000, 0 0 14px #fff; border: 2px solid #fff;
                z-index: 99999; white-space: nowrap; animation: anis-text-rise 1.8s ease-out;
            `;
            host.appendChild(msg);
            setTimeout(() => msg.remove(), 1800);
        };
        const anAttr = () => {
            if (!anEl) return;
            anEl.setAttribute('data-stacks', String(Math.floor(p._anHype)));
            anEl.setAttribute('data-heat', p._anHeat > 0 ? '1' : '0');
        };
        const ratio = (t) => t.currentHp / (t.maxHp || t.currentHp || 1);
        // Mọi phát bắn: sát thương thật (không qua khiên), x1.5 nếu mục tiêu dưới 25% HP (kết liễu)
        const hit = (t, k) => {
            if (!t || t.currentHp <= 0) return 0;
            const d = Math.floor(p.atk * S.dMult * k * (ratio(t) < 0.25 ? 1.5 : 1));
            t.currentHp -= d;
            return d;
        };
        const foes = () => S.aliveE.filter(e => e.currentHp > 0);

        // Điểm yếu: bị choáng (stunnedUntil mới hơn lần hành động trước) → mất nửa Hype
        if (p._anLast && (p.stunnedUntil || 0) > p._anLast && p._anHype > 0) p._anHype = Math.floor(p._anHype / 2);
        p._anLast = now;

        // Không Bỏ Ai Lại: đồng đội gục → +3 Hype mỗi người, Barrage kế +25%
        const allies = S.aliveP.filter(a => a !== p && a.currentHp > 0).length;
        if (p._anAllies !== undefined && allies < p._anAllies && p.currentHp > 0) {
            const fell = p._anAllies - allies;
            const before = p._anHype;
            p._anHype = Math.min(8, p._anHype + 3 * fell);
            p._anVow = true;
            anPlay('anis-active-vow', 1400);
            AnisFX.vow(p, p._anHype - before);
            anText("💛 KHÔNG BỎ AI LẠI! – ANIS ĐANG NỔI NẮNG!",
                "linear-gradient(90deg, #8a2a4a, #ff5fa2, #ffc24a, #fff3d0)", "#ff8ab4", 80);
        }
        p._anAllies = allies;

        // Tớ Ổn Mà! (1 lần/trận): HP < 40% → hồi 15% HP tối đa, +2 Hype
        if (!p._anOk && p.currentHp > 0 && ratio(p) < 0.40) {
            p._anOk = true;
            const amt = Math.floor(p.maxHp * 0.15);
            p.currentHp = Math.min(p.maxHp, p.currentHp + amt);
            p._anHype = Math.min(8, p._anHype + 2);
            anPlay('anis-active-heal', 1200);
            AnisFX.heal(p, amt);
            anText("✨ TỚ ỔN MÀ! – CHƯA NGÃ ĐÂU!",
                "linear-gradient(90deg, #2d7a3a, #8fe36a, #ffe27a, #fff3d0)", "#8fe36a", 125);
        }

        if (p._anHype >= 8 && p._anHeat === 0 && foes().length) {
            // SUNNY BARRAGE: 6 phát x 45% ATK, phát cuối choáng 1.2s; kết thúc → Quá Nhiệt 2 nhịp
            const k = 0.45 * (p._anVow ? 1.25 : 1);
            p._anVow = false;
            p._anHype = 0;
            p._anHeat = 2;
            const shots = [];
            for (let i = 0; i < 6; i++) {
                const pool = foes();
                if (!pool.length) break;
                // phát đầu ưu tiên mục tiêu chính của đòn đánh thường
                const t = (i === 0 && target && target.currentHp > 0) ? target : pool[Math.floor(Math.random() * pool.length)];
                const last = (i === 5);
                const d = hit(t, k);
                if (last && t.currentHp > 0) t.stunnedUntil = Math.max(t.stunnedUntil || 0, now + 1200);
                shots.push({ t: t, d: d, big: last });
            }
            anPlay('anis-active-skill', 1600);
            AnisFX.barrage(S, p, shots);
            anText("☀️ SUNNY BARRAGE – XẢ HẾT NẮNG!",
                "linear-gradient(90deg, #b34700, #ff9d1a, #ffe27a, #fff3d0)", "#ffb300", 35);
        } else if (p._anHeat > 0) {
            p._anHeat--; // Quá Nhiệt: không nạp Hype, không bắn loạt phụ
        } else {
            // Sunny Rush: nạp Hype (Rapi cùng đội còn sống: +1.5) + loạt đạn phụ 30% ATK
            const rapi = S.aliveP.some(a => a.id === 'rapi_nikke' && a.currentHp > 0);
            p._anHype = Math.min(8, p._anHype + (rapi ? 1.5 : 1));
            const pool = foes();
            if (pool.length) {
                const others = pool.filter(e => e !== target);
                const src = others.length ? others : pool;
                const t = src[Math.floor(Math.random() * src.length)];
                const d = hit(t, 0.30);
                AnisFX.volley(S, p, t, d);
            }
        }
        anAttr();
    }
});
