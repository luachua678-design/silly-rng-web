/* =====================================================================
   SUPERMAN (DC) – lớp FX gắn <body> cho Solar Heat Sweep & Man of Steel · Last Stand
   Khớp CSS 30-chars-superman.css:
     Chuẩn bị: 0–420ms | Thi triển: 420–1050ms | Kết thúc: 1050–1550ms
   ===================================================================== */
window.SupermanFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'sup-fx-layer';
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
        if (!el.animate) { setTimeout(function () { el.remove(); }, 0); return; }
        el.style.opacity = '0';
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 90);
    }
    function sideSel(S, isFoe) {
        var a = S.vsAllySel || '#player-side';
        return isFoe ? (a === '#player-side' ? '#enemy-side' : '#player-side') : a;
    }
    function unitEl(S, isFoe, unit) {
        if (!unit) return null;
        var sel = sideSel(S, isFoe);
        var byId = unit.id ? document.querySelector(sel + ' .fighter[data-id="' + unit.id + '"]') : null;
        if (byId) return byId;
        var team = isFoe
            ? (S.vsFoeTeam || S.eTeam)
            : (S.vsAllyTeam || (S.vsAllySel === '#enemy-side' ? S.eTeam : S.pTeam));
        var list = document.querySelectorAll(sel + ' .fighter');
        var idx = team ? team.indexOf(unit) : -1;
        return (idx >= 0 && list[idx]) || null;
    }
    function ring(at, scaleTo, crimson, delay, scaleFrom) {
        var r = mk('sup-fx-ring' + (crimson ? ' sup-fx-ring-crimson' : ''), at.x, at.y);
        play(r, [
            { transform: 'scale(' + (scaleFrom || 0.3) + ')', opacity: 1 },
            { transform: 'scale(' + scaleTo + ')', opacity: 0 }
        ], 480, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * 0.5, dist);
            var s = mk('sup-fx-spark', at.x, at.y);
            play(s, [
                { transform: 'rotate(' + deg + 'deg) translateX(4px) scaleX(1)', opacity: 1 },
                { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(0.25)', opacity: 0 }
            ], rnd(300, 460), { delay: delay || 0 });
        }
    }
    function floatNum(at, txt, cls, dy, delay) {
        var n = mk('sup-fx-num' + (cls ? ' ' + cls : ''), at.x, at.y - 10, txt);
        play(n, [
            { transform: 'translate(-50%,-40%) scale(0.75)', opacity: 0 },
            { transform: 'translate(-50%,-95%) scale(1.18)', opacity: 1, offset: 0.2 },
            { transform: 'translate(-50%,' + (-95 - (dy || 28)) + '%) scale(1)', opacity: 0 }
        ], 980, { delay: delay || 0 });
    }
    function beam(from, to, sub, delay, dur) {
        var dx = to.x - from.x, dy = to.y - from.y;
        var len = Math.max(24, Math.hypot(dx, dy));
        var deg = Math.atan2(dy, dx) * 180 / Math.PI;
        var b = mk('sup-fx-beam' + (sub ? ' sup-fx-beam-sub' : ''), from.x, from.y);
        b.style.width = len + 'px';
        play(b, [
            { transform: 'rotate(' + deg + 'deg) scaleX(0.08)', opacity: 0 },
            { transform: 'rotate(' + deg + 'deg) scaleX(1.04)', opacity: 1, offset: 0.18 },
            { transform: 'rotate(' + deg + 'deg) scaleX(1)', opacity: 0.95, offset: 0.72 },
            { transform: 'rotate(' + deg + 'deg) scaleX(1.08)', opacity: 0 }
        ], dur || 420, { delay: delay || 0 });
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 7 : 4;
        el.animate([
            { translate: '0 0', filter: 'none' },
            { translate: -k + 'px 0', filter: 'brightness(2) saturate(1.4)', offset: 0.2 },
            { translate: k + 'px 0', filter: 'brightness(1.7)', offset: 0.45 },
            { translate: (-k * 0.5) + 'px 0', offset: 0.72 },
            { translate: '0 0', filter: 'none' }
        ], { duration: strong ? 480 : 300 });
    }
    function setDir(fe, me, to) {
        var cont = fe && fe.querySelector('.superman-container');
        if (!cont || !me || !to) return;
        var vx = to.x - me.x, vy = to.y - me.y, L = Math.hypot(vx, vy) || 1;
        cont.style.setProperty('--sup-dx', String(Math.round((vx / L) * 16)));
        cont.style.setProperty('--sup-dy', String(Math.round((vy / L) * 14)));
    }

    // 1) Solar Heat Sweep
    function sweep(S, p, o) {
        if (lite() || !o || !o.main) return;
        var fe = unitEl(S, false, p);
        var me = pos(fe);
        var mp = pos(unitEl(S, true, o.main.t));
        if (!me || !mp) return;
        setDir(fe, me, mp);

        // Pha 1 (0–420ms): Tụ năng lượng mặt trời
        ring(me, 0.45, false, 0, 2.8);
        ring(me, 0.35, true, 120, 2.2);
        sparks(me, 8, 34, 80);

        // Pha 2 (420–1050ms): Lao tới bắn tia nhiệt chính + quét tia phụ
        var lunge = { x: me.x + (mp.x - me.x) * 0.28, y: me.y + (mp.y - me.y) * 0.24 };
        ring(me, 2.6, false, 420);
        beam(lunge, mp, false, 450, 480);
        ring(mp, 2.9, true, 520);
        sparks(mp, 14, 48, 520);
        setTimeout(function () { shake(mp.el, true); }, 520);
        floatNum(mp, '-' + o.main.d, o.crit ? 'sup-fx-crit' : '', 34, 540);
        floatNum({ x: mp.x, y: mp.y - 22 }, '☀️ CHOÁNG', '', 22, 680);

        if (o.splash && o.splash.length) {
            o.splash.forEach(function (item, idx) {
                var sp = pos(unitEl(S, true, item.t));
                if (!sp) return;
                var dly = 560 + idx * 85;
                beam(lunge, sp, true, dly, 380);
                ring(sp, 2.0, true, dly + 70);
                sparks(sp, 7, 32, dly + 70);
                setTimeout(function () { shake(sp.el, false); }, dly + 70);
                floatNum(sp, '-' + item.d, '', 24, dly + 90);
            });
        }

        // Pha 3 (1050–1550ms): Đáp đất + tạo khiên / hồi máu đồng đội
        ring(me, 2.2, false, 1060);
        if (o.shieldAlly && o.shieldAlly.t) {
            var ap = pos(unitEl(S, false, o.shieldAlly.t));
            if (ap) {
                ring(ap, 2.1, false, 980);
                floatNum(ap, '🛡 +' + o.shieldAlly.amt, 'sup-fx-shield', 28, 1020);
            }
        }
        if (o.healSelf > 0) floatNum({ x: me.x, y: me.y + 8 }, '+' + o.healSelf + ' HP', 'sup-fx-heal', 26, 1080);
        if (o.batmanHeal > 0 && o.batman) {
            var bp = pos(unitEl(S, false, o.batman));
            if (bp) floatNum(bp, '+' + o.batmanHeal + ' HP', 'sup-fx-heal', 26, 1120);
        }
    }

    // 2) Man of Steel · Last Stand (HP <= 38%)
    function lastStand(S, p, o) {
        if (lite() || !o) return;
        var me = pos(unitEl(S, false, p));
        if (!me) return;

        // Pha 1 (0–420ms): Trụ sáng mặt trời hạ xuống
        var pil = mk('sup-fx-pillar', me.x, me.y);
        play(pil, [
            { transform: 'scaleY(0.15) scaleX(0.6)', opacity: 0 },
            { transform: 'scaleY(1.05) scaleX(1.15)', opacity: 1, offset: 0.35 },
            { transform: 'scaleY(1) scaleX(1)', opacity: 0 }
        ], 1050, { delay: 60 });
        ring(me, 0.4, false, 0, 3.1);

        // Pha 2 (420–1050ms): Sóng xung kích đẩy lùi địch
        ring(me, 3.8, false, 430);
        ring(me, 2.8, true, 500);
        sparks(me, 18, 56, 440);
        var foes = Array.prototype.slice.call(document.querySelectorAll(sideSel(S, true) + ' .fighter'));
        foes.forEach(function (fEl, i) {
            var fp = pos(fEl);
            if (!fp) return;
            ring(fp, 1.8, true, 540 + i * 45);
            setTimeout(function () { shake(fEl, false); }, 540 + i * 45);
        });

        // Pha 3 (1050–1550ms): Hiện số hồi máu, khiên, +ATK
        if (o.heal > 0) floatNum({ x: me.x, y: me.y - 12 }, '+' + o.heal + ' HP', 'sup-fx-heal', 30, 980);
        if (o.shield > 0) floatNum({ x: me.x, y: me.y + 6 }, '🛡 +' + o.shield, 'sup-fx-shield', 30, 1080);
        if (o.atkPct) floatNum({ x: me.x, y: me.y + 22 }, 'ATK +' + o.atkPct + '%', 'sup-fx-crit', 28, 1180);
    }

    return { sweep: sweep, lastStand: lastStand };
})();
