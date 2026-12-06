/* =====================================================================
   IORI YAGAMI (KOF) – FX gắn <body> (tương thích manifest.js art, PvP gương & perf-low)
   Gồm 2 kỹ năng:
     1) IoriFX.yaSakazuki(S, p, target, dmg, shieldGain) — Ura 108 Shiki: Bát Tửu Bôi
     2) IoriFX.yaotome(S, p, hits, lifesteal)            — Bạo Tẩu: Bát Nữ (Yaotome)
   ===================================================================== */
window.IoriFX = (function () {
    'use strict';
    var layer = null;

    function lite() {
        return document.documentElement.classList.contains('perf-low');
    }

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'ior-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }

    function pos(el) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el };
    }

    function mk(cls, x, y, txt) {
        var d = document.createElement('div');
        d.className = cls;
        if (x != null) { d.style.left = x + 'px'; d.style.top = y + 'px'; }
        if (txt != null) d.textContent = txt;
        getLayer().appendChild(d);
        return d;
    }

    function play(el, frames, ms, opts) {
        if (!el.animate) {
            setTimeout(function () { el.remove(); }, 0);
            return;
        }
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 90);
    }

    function allyFighterEl(S, p) {
        var sel = (S && S.vsAllySel) || '#player-side';
        var team = (sel === '#enemy-side') ? S.eTeam : S.pTeam;
        var list = document.querySelectorAll(sel + ' .fighter');
        if (team && list.length) {
            var idx = team.indexOf(p);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return document.querySelector(sel + ' .fighter[data-id="' + p.id + '"]');
    }

    function foeFighterEl(S, t) {
        var sel = (S && S.vsFoeSel) || '#enemy-side';
        var team = S.vsFoeTeam || ((sel === '#player-side') ? S.pTeam : S.eTeam);
        var list = document.querySelectorAll(sel + ' .fighter');
        if (team && list.length) {
            var idx = team.indexOf(t);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return (t && t.id) ? document.querySelector(sel + ' .fighter[data-id="' + t.id + '"]') : (list.length ? list[0] : null);
    }

    function clawBurst(pt, riot, delay) {
        var ring = mk('ior-fx-ring' + (riot ? ' riot' : ''), pt.x, pt.y);
        play(ring, [
            { transform: 'scale(.25)', opacity: 1 },
            { transform: 'scale(' + (riot ? 2.4 : 1.9) + ')', opacity: 0 }
        ], riot ? 460 : 380, { delay: delay || 0 });

        var pillar = mk('ior-fx-pillar' + (riot ? ' riot' : ''), pt.x, pt.y + 10);
        play(pillar, [
            { transform: 'scaleY(.2) scaleX(.7)', opacity: 0 },
            { transform: 'scaleY(1.2) scaleX(1.1)', opacity: 0.95, offset: 0.28 },
            { transform: 'scaleY(1.45) scaleX(.5)', opacity: 0 }
        ], 420, { delay: delay || 0 });

        var angles = riot ? [-42, 42, -16, 16] : [-30, 0, 30];
        for (var i = 0; i < angles.length; i++) {
            var c = mk('ior-fx-claw', pt.x, pt.y);
            play(c, [
                { transform: 'rotate(' + angles[i] + 'deg) scaleX(.2)', opacity: 1 },
                { transform: 'rotate(' + angles[i] + 'deg) scaleX(' + (riot ? 1.35 : 1.1) + ')', opacity: 0 }
            ], 320, { delay: (delay || 0) + i * 45 });
        }

        var embers = riot ? 7 : 5;
        for (var j = 0; j < embers; j++) {
            var a = (Math.PI * 2 * j) / embers + Math.random() * 0.45;
            var dist = (riot ? 42 : 30) + Math.random() * 18;
            var em = mk('ior-fx-ember' + (riot ? ' riot' : ''), pt.x, pt.y);
            play(em, [
                { transform: 'scale(1)', opacity: 1 },
                { transform: 'translate(' + (Math.cos(a) * dist).toFixed(1) + 'px,' + (Math.sin(a) * dist).toFixed(1) + 'px) scale(.15)', opacity: 0 }
            ], 400, { delay: (delay || 0) + 40 });
        }
    }

    function floatNum(pt, txt, cls, delay) {
        var n = mk('ior-fx-num ' + (cls || ''), pt.x, pt.y - 12, txt);
        play(n, [
            { transform: 'translate(-50%,-50%) scale(.72)', opacity: 0 },
            { transform: 'translate(-50%,-95%) scale(1.15)', opacity: 1, offset: 0.24 },
            { transform: 'translate(-50%,-155%) scale(1)', opacity: 0 }
        ], 860, { delay: delay || 0 });
    }

    // 1) Bát Tửu Bôi (Ura 108 Shiki)
    function yaSakazuki(S, p, target, dmg, shieldGain) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.iori-core')) || allyEl);
        if (!from) return;

        // Pha 1: Tụ lực lửa tím
        var prep = mk('ior-fx-ring', from.x, from.y);
        play(prep, [
            { transform: 'scale(1.45)', opacity: 0.3 },
            { transform: 'scale(0.35)', opacity: 1, offset: 0.55 },
            { transform: 'scale(1.2)', opacity: 0 }
        ], 300);

        if (shieldGain > 0) floatNum(from, '+' + shieldGain + ' 🛡️', 'ior-fx-num-shield', 180);

        // Pha 2 & 3: Phóng sóng trăng tím tới mục tiêu + bùng cột lửa tím + dư âm
        var tPt = target ? pos(foeFighterEl(S, target)) : null;
        if (tPt) {
            var dx = tPt.x - from.x, dy = tPt.y - from.y;
            var ang = Math.atan2(dy, dx) * (180 / Math.PI);
            var wave = mk('ior-fx-crescent', from.x, from.y);
            play(wave, [
                { transform: 'rotate(' + ang + 'deg) scale(.45)', opacity: 0.95 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ang + 'deg) scale(1.3)', opacity: 1 }
            ], 260, { delay: 220, easing: 'ease-in' });

            clawBurst(tPt, false, 460);
            if (dmg > 0) floatNum(tPt, '-' + dmg + ' 🔥', '', 500);
        }
    }

    // 2) Bạo Tẩu: Bát Nữ (Riot of the Blood - Yaotome)
    function yaotome(S, p, hits, lifesteal) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.iori-core')) || allyEl);
        if (!from) return;

        // Pha 1: Huyết Nguyệt & tụ lực Bạo Tẩu
        var vig = mk('ior-fx-vig');
        vig.style.setProperty('--x', from.x + 'px');
        vig.style.setProperty('--y', from.y + 'px');
        play(vig, [{ opacity: 0 }, { opacity: 1, offset: 0.28 }, { opacity: 0 }], 1150, { easing: 'linear' });

        var prep = mk('ior-fx-ring riot', from.x, from.y);
        play(prep, [
            { transform: 'scale(1.7)', opacity: 0.35 },
            { transform: 'scale(0.3)', opacity: 1, offset: 0.5 },
            { transform: 'scale(2.8)', opacity: 0 }
        ], 420);

        // Pha 2 & 3: Cào xé Bát Nữ trên toàn bộ địch + dư âm hút máu
        hits.forEach(function (item, idx) {
            var tPt = pos(foeFighterEl(S, item.foe));
            if (!tPt) return;
            var dly = 300 + idx * 95;
            var dx = tPt.x - from.x, dy = tPt.y - from.y;
            var ang = Math.atan2(dy, dx) * (180 / Math.PI);
            var dash = mk('ior-fx-crescent riot', from.x, from.y);
            play(dash, [
                { transform: 'rotate(' + ang + 'deg) scale(.4)', opacity: 0.9 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ang + 'deg) scale(1.25)', opacity: 0 }
            ], 220, { delay: dly - 90, easing: 'ease-in' });

            clawBurst(tPt, true, dly);
            if (item.dmg > 0) floatNum(tPt, '-' + item.dmg + ' 🩸', 'riot', dly + 40);
        });

        if (lifesteal > 0) {
            floatNum(from, '+' + lifesteal + ' 💚', 'ior-fx-num-heal', 760);
        }
    }

    return {
        yaSakazuki: yaSakazuki,
        yaotome: yaotome,
        allyFighterEl: allyFighterEl
    };
})();
