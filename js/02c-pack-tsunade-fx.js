/* =====================================================================
   TSUNADE (Sanin) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/hồi/choáng tính trong js/battle/skills-10.js)
   Mẫu giống 02c-pack-geto-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API: TsunadeFX.cast(S, p, { main:{t,d}, others:[{t,d}], heal, ally:{u,h}|null, boosted })
   Mốc thời gian (ms) khớp CSS 30-chars-tsunade.css:  tụ lực 0–450 · phóng 450–900 · dư âm 900–1500
   ===================================================================== */
window.TsunadeFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'tsu-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el, w: r.width, h: r.height };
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
        // không dùng fill:backwards: phần tử có delay phải ẩn tới giờ chạy (opacity gốc 0, animation tự bật lên)
        el.style.opacity = '0';
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    function sideEl(S, p, t, isFoe) {
        var sel = isFoe ? (S.vsFoeSel || '#enemy-side') : (S.vsAllySel || '#player-side');
        var list = document.querySelectorAll(sel + ' .fighter');
        var team = isFoe ? (S.vsFoeTeam || S.eTeam) : null;
        var i = team ? team.indexOf(t) : -1;
        if (i >= 0 && list[i]) return list[i];
        if (!isFoe && t) {
            return document.querySelector(sel + ' .fighter[data-id="' + t.id + '"]') || document.querySelector('.fighter[data-id="' + t.id + '"]');
        }
        return null;
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('tsu-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 950, { delay: delay || 0 });
    }
    function ring(at, big, gold, delay) {
        var r = mk('tsu-fx-ring' + (gold ? ' tsu-fx-ring-gold' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big || 1.6) + ')', opacity: 0 }], big > 2 ? 560 : 380, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('tsu-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480), { delay: delay || 0 });
        }
    }
    function rocks(at, n, delay) {
        for (var i = 0; i < n; i++) {
            var dx = rnd(-46, 46), up = rnd(26, 62);
            var r = mk('tsu-fx-rock', at.x, at.y);
            play(r, [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
                     { transform: 'translate(' + dx * .6 + 'px,' + (-up) + 'px) rotate(180deg)', opacity: 1, offset: .45 },
                     { transform: 'translate(' + dx + 'px,' + (rnd(8, 22)) + 'px) rotate(380deg)', opacity: 0 }], rnd(520, 760), { delay: delay || 0, easing: 'ease-in-out' });
        }
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: 'brightness(1.5) sepia(.6)', offset: .2 },
                    { translate: k + 'px 0', filter: 'brightness(1.5) sepia(.6)', offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 560 : 340 });
    }
    function arc(a, b, bend, steps) {
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var cx = mx - dy / len * bend, cy = my + dx / len * bend, pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps, u = 1 - t;
            pts.push({ x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, o: t });
        }
        return pts;
    }
    function flyAlong(el, pts, ms, delay, easing) {
        var o = pts[0];
        var frames = pts.map(function (q) { return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px)', offset: q.o, opacity: 1 }; });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }

    function cast(S, p, o) {
        if (lite() || !o) return;
        var fe = sideEl(S, p, p, false); if (!fe) return;
        var fist = pos(fe.querySelector('.tsunade-fist')) || pos(fe); if (!fist) return;
        var from = { x: fist.x, y: fist.y };
        var me = pos(fe) || from;

        // ---- Pha 1 · tụ lực (0–450ms): lá chakra xanh hút về nắm đấm + vòng co lại ----
        for (var i = 0; i < 9; i++) {
            var ang = rnd(0, 6.283), r = rnd(46, 96);
            var m = mk('tsu-fx-mote');
            flyAlong(m, arc({ x: from.x + Math.cos(ang) * r, y: from.y + Math.sin(ang) * r }, from, rnd(-24, 24), 6), rnd(340, 420), i * 34, 'ease-in');
        }
        var ch = mk('tsu-fx-ring', from.x, from.y);
        play(ch, [{ transform: 'scale(3.4)', opacity: 0 }, { transform: 'scale(2.4)', opacity: .9, offset: .3 }, { transform: 'scale(.4)', opacity: 1 }], 450);

        // ---- Pha 2 · phóng (450–900ms): vết nứt đất lao tới mục tiêu chính, nổ tung ----
        var mainTo = o.main && pos(sideEl(S, p, o.main.t, true));
        if (mainTo) {
            var dx = mainTo.x - from.x, dy = mainTo.y - from.y, dist = Math.hypot(dx, dy) || 1, angDeg = Math.atan2(dy, dx) * 180 / Math.PI;
            var fis = mk('tsu-fx-fissure', from.x, from.y);
            fis.style.width = dist + 'px';
            play(fis, [{ transform: 'rotate(' + angDeg + 'deg) scaleX(0)', opacity: 1 },
                       { transform: 'rotate(' + angDeg + 'deg) scaleX(1)', opacity: 1, offset: .4 },
                       { transform: 'rotate(' + angDeg + 'deg) scaleX(1)', opacity: 1, offset: .75 },
                       { transform: 'rotate(' + angDeg + 'deg) scaleX(1)', opacity: 0 }], 760, { delay: 450, easing: 'ease-out' });
            var tHit = 450 + 300;
            var fl = mk('tsu-fx-flash', mainTo.x, mainTo.y);
            play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(1.7)', opacity: 0 }], 460, { delay: tHit, easing: 'ease-out' });
            ring(mainTo, 3.4, false, tHit); ring(mainTo, 2.2, true, tHit + 80);
            rocks(mainTo, 8, tHit); sparks(mainTo, 10, 40, tHit);
            setTimeout(function () { shake(mainTo.el, true); }, tHit);
            floatText(mainTo, '-' + o.main.d, 'tsu-fx-num-big', 32, tHit + 20);
            // vết nứt còn lại dưới chân mục tiêu (dư âm)
            var wv = mk('tsu-fx-wave', mainTo.x, mainTo.y + (mainTo.h || 40) * .32);
            play(wv, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(2.4)', opacity: 0 }], 620, { delay: tHit + 40 });
        }
        // địch còn lại: sóng chấn động lan theo hàng (nhỏ hơn)
        (o.others || []).forEach(function (h, k) {
            var to = pos(sideEl(S, p, h.t, true)); if (!to) return;
            var d = 780 + k * 120;
            var wv2 = mk('tsu-fx-wave', to.x, to.y + (to.h || 40) * .3);
            play(wv2, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(2)', opacity: 0 }], 520, { delay: d });
            rocks(to, 4, d); sparks(to, 5, 26, d);
            setTimeout(function () { shake(to.el, false); }, d);
            floatText(to, '-' + h.d, '', 24, d + 20);
        });

        // ---- Pha 3 · dư âm (900–1500ms): chakra chữa trị xanh bay lên quanh Tsunade ----
        if (o.heal > 0) {
            for (var k2 = 0; k2 < 6; k2++) {
                var mt = mk('tsu-fx-mote');
                var sx = me.x + rnd(-22, 22), sy = me.y + rnd(8, 24);
                play(mt, [{ transform: 'translate(0,0) scale(.6)', opacity: 0 },
                          { transform: 'translate(' + rnd(-8, 8) + 'px,-18px) scale(1)', opacity: 1, offset: .3 },
                          { transform: 'translate(' + rnd(-14, 14) + 'px,-52px) scale(.5)', opacity: 0 }], rnd(560, 760), { delay: 900 + k2 * 60 });
                mt.style.left = sx + 'px'; mt.style.top = sy + 'px';
            }
            ring({ x: me.x, y: me.y }, 2.6, false, 920);
            floatText({ x: me.x, y: me.y + 22 }, '+' + o.heal, 'tsu-fx-num-heal', 30, 980);
        }
        // Sakura được hồi: lá chakra bay sang Sakura
        if (o.ally && o.ally.u) {
            var ae = sideEl(S, p, o.ally.u, false), at = pos(ae);
            if (at) {
                for (var k3 = 0; k3 < 4; k3++) {
                    var mt2 = mk('tsu-fx-mote');
                    flyAlong(mt2, arc(me, at, rnd(-34, 34), 7), 520, 940 + k3 * 70, 'ease-in-out');
                }
                ring(at, 2.2, false, 1480 - 480);
                floatText({ x: at.x, y: at.y + 18 }, '+' + o.ally.h, 'tsu-fx-num-heal', 28, 1500);
            }
        }
    }

    return { cast: cast };
})();
