/* =====================================================================
   MINATO KCM (minato_kcm) – Kurama Link: Phi Lôi Thần Hào Quang · c_mythic
   Đăng ký run 2 (ngay sau đòn đánh thường, trước khối villain).
   Trạng thái riêng: p._mkcInit, p._mkcStk (0..3), p._mkcLast (ms)
   Nạp SAU skills-12.js (và các skills-pack-* khác), TRƯỚC 04-battle-engine.js.
   Tương thích PvP 5v5 gương (dùng S.vsAllySel / S.vsFoeSel) & perf-low.
   ===================================================================== */
window.MkcFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () {
        return document.documentElement.classList.contains('perf-low');
    };
    var rnd = function (a, b) {
        return a + Math.random() * (b - a);
    };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'mkc-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }

    function pos(el) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el };
    }

    function mk(cls, x, y, text) {
        var d = document.createElement('div');
        d.className = cls;
        if (x != null) { d.style.left = x + 'px'; d.style.top = y + 'px'; }
        if (text != null) d.textContent = text;
        getLayer().appendChild(d);
        return d;
    }

    function play(el, frames, ms, opts) {
        if (!el.animate) {
            setTimeout(function () { el.remove(); }, 0);
            return;
        }
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }

    function allyFighterEl(S, p) {
        var sel = S.vsAllySel || '#player-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        if (S.pTeam && list.length) {
            var idx = S.pTeam.indexOf(p);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return document.querySelector(sel + ' .fighter[data-id="' + p.id + '"]');
    }

    function foeFighterEl(S, t) {
        var sel = S.vsFoeSel || '#enemy-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        var team = S.vsFoeTeam || S.eTeam;
        if (team && list.length) {
            var idx = team.indexOf(t);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }

    function impact(to, big) {
        var ring = mk('mkc-fx-ring', to.x, to.y);
        play(ring, [
            { transform: 'scale(.2)', opacity: 1 },
            { transform: 'scale(' + (big ? 2.8 : 1.65) + ')', opacity: 0 }
        ], big ? 480 : 320);

        var slashes = big ? 4 : 2;
        for (var i = 0; i < slashes; i++) {
            var deg = rnd(-60, 60) + (i * 45);
            var sl = mk('mkc-fx-slash', to.x, to.y);
            play(sl, [
                { transform: 'rotate(' + deg + 'deg) scaleX(.2)', opacity: 1 },
                { transform: 'rotate(' + deg + 'deg) scaleX(' + (big ? 1.55 : 1.05) + ')', opacity: 0 }
            ], 320, { delay: i * 40 });
        }
    }

    function floatText(to, txt, cls) {
        var n = mk('mkc-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [
            { transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
            { transform: 'translate(-50%,-95%) scale(1.15)', opacity: 1, offset: 0.22 },
            { transform: 'translate(-50%,-155%) scale(1)', opacity: 0 }
        ], 850);
    }

    function kunaiBlitz(S, p, targets, dmgEach) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.mkc-core')) || allyEl);
        if (!from) return;

        targets.forEach(function (enemy, i) {
            var t = pos(foeFighterEl(S, enemy));
            if (!t) return;
            var dx = t.x - from.x, dy = t.y - from.y;
            var ang = Math.atan2(dy, dx) * (180 / Math.PI);
            setTimeout(function () {
                var k = mk('mkc-fx-kunai', from.x, from.y);
                play(k, [
                    { transform: 'rotate(' + ang + 'deg) scale(.6)', opacity: 1 },
                    { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ang + 'deg) scale(1.15)', opacity: 1 }
                ], 190, { easing: 'ease-in' });
                setTimeout(function () {
                    impact(t, false);
                    if (dmgEach > 0) floatText(t, '-' + dmgEach, '');
                }, 190);
            }, i * 75);
        });
    }

    function oodamaRasengan(S, p, main, others, dmgMain, dmgAoe, healed) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.mkc-core')) || allyEl);
        if (!from) return;

        var v = mk('mkc-fx-vig');
        v.style.setProperty('--x', from.x + 'px');
        v.style.setProperty('--y', from.y + 'px');
        play(v, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], 980, { easing: 'linear' });

        var m = pos(foeFighterEl(S, main));
        if (m) {
            var dx = m.x - from.x, dy = m.y - from.y;
            var orb = mk('mkc-fx-rasengan', from.x, from.y);
            play(orb, [
                { transform: 'translate(0,0) scale(.55)', opacity: 1 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.35)', opacity: 1 }
            ], 240, { easing: 'ease-in' });
            setTimeout(function () {
                impact(m, true);
                if (dmgMain > 0) floatText(m, '-' + dmgMain, '');
            }, 240);
        }

        others.forEach(function (enemy, i) {
            var t = pos(foeFighterEl(S, enemy));
            if (!t) return;
            setTimeout(function () {
                impact(t, false);
                if (dmgAoe > 0) floatText(t, '-' + dmgAoe, '');
            }, 260 + i * 50);
        });

        if (healed > 0) {
            floatText(from, '+' + healed, 'mkc-fx-num-heal');
        }
    }

    return { kunaiBlitz: kunaiBlitz, oodamaRasengan: oodamaRasengan, allyFighterEl: allyFighterEl, lite: lite };
})();

BattleSkills.add(2, 'minato_kcm', function (S) {
    if (!S || !S.p || S.p.id !== 'minato_kcm') return;
    var p = S.p;
    var now = S.now;
    var target = S.target;

    // --- Khởi tạo lười đầu trận ---
    if (p._mkcInit === undefined) {
        p._mkcInit = true;
        p._mkcStk = 0;
        p._mkcLast = 0;
        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.14);
    }

    // --- Điểm yếu: bị choáng giữa 2 nhịp rơi 1 tầng [Ấn Ký Hoàng Kim] ---
    if (p._mkcLast && (p.stunnedUntil || 0) > p._mkcLast) {
        p._mkcStk = Math.max(0, p._mkcStk - 1);
    }
    p._mkcLast = now;

    function mkcText(txt, cls) {
        var host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') {
            host = document.getElementById('modal-battle') || document.body;
        }
        if (!host) host = document.body;
        var msg = document.createElement('div');
        msg.className = 'mkc-skill-text' + (cls ? ' ' + cls : '');
        msg.innerText = txt;
        host.appendChild(msg);
        setTimeout(function () { msg.remove(); }, 1800);
    }

    function pulse(cls, ms) {
        var fighter = MkcFX.allyFighterEl(S, p);
        var el = fighter ? fighter.querySelector('.mkc-container') : null;
        if (!el) return;
        el.classList.remove('mkc-skill-kunai', 'mkc-active-rasengan');
        void el.offsetWidth;
        el.classList.add(cls);
        setTimeout(function () {
            if (el) el.classList.remove(cls);
        }, ms);
    }

    if (!target || !S.aliveE || S.aliveE.length === 0) return;

    p._mkcStk = Math.min(3, (p._mkcStk || 0) + 1);
    var useUlt = (p._mkcStk >= 2 && p.currentHp < p.maxHp * 0.55 && Math.random() < 0.45) ||
        (p._mkcStk >= 3 && Math.random() < 0.20) ||
        (p._mkcStk >= 3 && p.currentHp < p.maxHp * 0.55);
    var useKunai = !useUlt && (p._mkcStk >= 3 || Math.random() < 0.25);

    if (!useUlt && !useKunai) return;
    p._mkcStk = 0;

    // Cộng hưởng cha con với Naruto (Kurama Link)
    var narutoAlly = (S.aliveP || []).filter(function (a) {
        return a && a.id === 'naruto_kurama_link' && a.currentHp > 0;
    })[0] || null;
    var synMult = narutoAlly ? 1.20 : 1.0;

    if (useUlt) {
        // === CỬU VĨ ĐẠI NGỌC RASENGAN ===
        target.shield = 0;
        var dmgMain = Math.floor(p.atk * S.dMult * 4.2 * synMult);
        var dmgAoe = Math.floor(p.atk * S.dMult * 1.5 * synMult);
        target.currentHp -= dmgMain;
        target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 1200);

        var others = S.aliveE.filter(function (e) { return e.currentHp > 0 && e !== target; });
        others.forEach(function (e) {
            e.currentHp -= dmgAoe;
        });

        var healed = Math.floor(p.maxHp * 0.12);
        p.currentHp = Math.min(p.maxHp, p.currentHp + healed);

        if (narutoAlly) {
            narutoAlly.shield = (narutoAlly.shield || 0) + Math.floor(narutoAlly.maxHp * 0.10);
        }

        pulse('mkc-active-rasengan', 1350);
        try { MkcFX.oodamaRasengan(S, p, target, others, dmgMain, dmgAoe, healed); } catch (e) { }
        mkcText(narutoAlly ? '🦊 CỘNG HƯỞNG CHA CON: ĐẠI NGỌC RASENGAN!! ⚡' : '⚡ CỬU VĨ ĐẠI NGỌC RASENGAN!! 🦊', 'ult');
    } else {
        // === PHI LÔI THẦN: TỐC ĐÁNH HOÀNG KIM ===
        var dmgEach = Math.floor(p.atk * S.dMult * 2.2 * synMult);
        var targets = [target].concat(
            S.aliveE.filter(function (e) { return e.currentHp > 0 && e !== target; })
                .sort(function () { return 0.5 - Math.random(); })
                .slice(0, 2)
        );
        targets.forEach(function (enemy) {
            enemy.currentHp -= dmgEach;
        });

        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.08);
        if (narutoAlly) {
            narutoAlly.shield = (narutoAlly.shield || 0) + Math.floor(narutoAlly.maxHp * 0.10);
        }

        pulse('mkc-skill-kunai', 1000);
        try { MkcFX.kunaiBlitz(S, p, targets, dmgEach); } catch (e) { }
        mkcText('⚡ PHI LÔI THẦN: TỐC ĐÁNH HOÀNG KIM!');
    }
});
