/* =====================================================================
   NAMI (Pre TS) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/trộm vàng/khiên tính trong js/battle/skills-01.js)
   Mẫu giống 02c-pack-tsunade-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API: NamiFX.cast(S, p, { hits:[{t,d}], finale, mirage:{shield}|null, stolen })
   Mốc thời gian (ms) khớp CSS 30-chars-nami.css:  tụ lực 0–450 · phóng 450–900 · dư âm 900–1500
   ===================================================================== */
window.NamiFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'nmx-fx-layer';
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
        el.style.opacity = '0'; // ẩn tới giờ chạy (delay); animation tự bật lên
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    // phần tử thẻ kẻ địch: khớp data-id, tránh trùng thẻ đã dùng (nhiều địch cùng id)
    function foeEls(S, p, targets) {
        var allySel = S.vsAllySel || '#player-side';
        var foeSel = allySel === '#player-side' ? '#enemy-side' : '#player-side';
        var all = Array.prototype.slice.call(document.querySelectorAll(foeSel + ' .fighter'));
        var used = [];
        return targets.map(function (t) {
            var el = null, i;
            for (i = 0; i < all.length; i++) {
                if (used.indexOf(all[i]) < 0 && t && t.id && all[i].getAttribute('data-id') === t.id) { el = all[i]; break; }
            }
            if (!el) for (i = 0; i < all.length; i++) { if (used.indexOf(all[i]) < 0) { el = all[i]; break; } }
            if (el) used.push(el);
            return el;
        });
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('nmx-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 950, { delay: delay || 0 });
    }
    function ring(at, big, gold, delay) {
        var r = mk('nmx-fx-ring' + (gold ? ' nmx-fx-ring-gold' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big || 1.6) + ')', opacity: 0 }], big > 2 ? 560 : 380, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('nmx-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480), { delay: delay || 0 });
        }
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: 'brightness(1.8) hue-rotate(160deg)', offset: .2 },
                    { translate: k + 'px 0', filter: 'brightness(1.8) hue-rotate(160deg)', offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 520 : 340 });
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
    // tia sét zigzag SVG từ (x1,y1) xuống (x2,y2)
    function bolt(x1, y1, x2, y2, thick, delay) {
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'nmx-fx-bolt');
        svg.setAttribute('width', String(window.innerWidth || 800));
        svg.setAttribute('height', String(window.innerHeight || 600));
        var n = 7, pts = [], i;
        for (i = 0; i <= n; i++) {
            var t = i / n, jx = (i === 0 || i === n) ? 0 : rnd(-1, 1) * (thick ? 13 : 9);
            pts.push([x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t]);
        }
        var d = pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
        var bi = 3 + Math.floor(rnd(0, 2)), b0 = pts[bi];
        var fork = b0[0].toFixed(1) + ',' + b0[1].toFixed(1) + ' ' + (b0[0] + rnd(-26, 26)).toFixed(1) + ',' + (b0[1] + rnd(14, 28)).toFixed(1);
        function line(pointsStr, w, col) {
            var l = document.createElementNS(ns, 'polyline');
            l.setAttribute('points', pointsStr); l.setAttribute('fill', 'none'); l.setAttribute('stroke', col);
            l.setAttribute('stroke-width', String(w)); l.setAttribute('stroke-linejoin', 'round'); l.setAttribute('stroke-linecap', 'round');
            svg.appendChild(l);
        }
        line(d, thick ? 11 : 8, '#19c8ff'); line(fork, 3.5, '#7ff0ff'); line(d, thick ? 5 : 3.6, '#ffffff');
        getLayer().appendChild(svg);
        play(svg, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .25, offset: .32 }, { opacity: 1, offset: .5 }, { opacity: .5, offset: .72 }, { opacity: 0 }], 380, { delay: delay || 0, easing: 'linear' });
    }

    function cast(S, p, o) {
        if (lite() || !o || !o.hits || !o.hits.length) return;
        var allySel = S.vsAllySel || '#player-side';
        var fe = document.querySelector(allySel + ' .fighter[data-id="' + p.id + '"]') || document.querySelector('.fighter[data-id="' + p.id + '"]');
        if (!fe) return;
        var me = pos(fe); if (!me) return;
        var cloudEl = fe.querySelector('.nami-storm-cloud');
        var from = pos(cloudEl) || { x: me.x, y: me.y - 24 };
        var finale = !!o.finale;

        var els = foeEls(S, p, o.hits.map(function (h) { return h.t; }));
        var tos = els.map(function (e) { return pos(e); });

        // hướng lao tới (CSS --nmx-dx/dy)
        var cont = fe.querySelector('.nami-prets-container');
        var first = tos.filter(Boolean)[0];
        if (cont && first) {
            var vx = first.x - me.x, vy = first.y - me.y, L = Math.hypot(vx, vy) || 1;
            cont.style.setProperty('--nmx-dx', String(Math.round(vx / L * 12)));
            cont.style.setProperty('--nmx-dy', String(Math.round(vy / L * 12)));
        }

        // ---- Pha 1 · tụ lực (0–450ms): tia điện hút về mây Nami + vòng co lại + mây dông bay tới đầu từng địch ----
        for (var i = 0; i < 10; i++) {
            var ang = rnd(0, 6.283), r = rnd(46, 96);
            var m = mk('nmx-fx-mote');
            flyAlong(m, arc({ x: from.x + Math.cos(ang) * r, y: from.y + Math.sin(ang) * r }, from, rnd(-24, 24), 6), rnd(330, 420), i * 30, 'ease-in');
        }
        var ch = mk('nmx-fx-ring', from.x, from.y);
        play(ch, [{ transform: 'scale(3.4)', opacity: 0 }, { transform: 'scale(2.4)', opacity: .9, offset: .3 }, { transform: 'scale(.4)', opacity: 1 }], 450);

        var cloudDur = 1250, hitAt = 450;
        tos.forEach(function (to, k) {
            if (!to) return;
            var top = { x: to.x, y: Math.max(14, to.y - (to.h || 50) * .5 - 30) };
            var cl = mk('nmx-fx-cloud');
            var o0 = from;
            cl.style.left = o0.x + 'px'; cl.style.top = o0.y + 'px';
            var dx = top.x - o0.x, dy = top.y - o0.y, big = finale ? 1.3 : 1.05;
            play(cl, [
                { transform: 'translate(0,0) scale(.25)', opacity: 0, filter: 'brightness(1)' },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + big + ')', opacity: 1, filter: 'brightness(.7)', offset: .26 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + big + ')', opacity: 1, filter: 'brightness(.7)', offset: .3 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (big * 1.1) + ')', opacity: 1, filter: 'brightness(3.2)', offset: .34 },
                { transform: 'translate(' + dx + 'px,' + (dy - 6) + 'px) scale(' + big + ')', opacity: 1, filter: 'brightness(1.2)', offset: .6 },
                { transform: 'translate(' + (dx + 18) + 'px,' + (dy - 12) + 'px) scale(' + (big * 1.25) + ')', opacity: 0, filter: 'brightness(.9)' }
            ], cloudDur, { delay: 100 + k * 40, easing: 'ease-out' });

            // ---- Pha 2 · phóng (450–900ms): sét giáng từ mây xuống địch ----
            var tHit = hitAt + k * 70;
            var fl = mk('nmx-fx-flash', to.x, to.y);
            play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(' + (finale ? 2 : 1.6) + ')', opacity: 0 }], 440, { delay: tHit + 30 });
            ring(to, finale ? 3.8 : 3, false, tHit + 30); ring(to, 2, true, tHit + 100);
            sparks(to, finale ? 14 : 10, 42, tHit + 30);
            bolt(top.x, top.y + 8, to.x, to.y + (to.h || 40) * .1, finale, tHit);
            (function (el, t0) { setTimeout(function () { shake(el, true); }, t0 + 30); })(to.el, tHit);
            floatText(to, '-' + o.hits[k].d, 'nmx-fx-num-big', 32, tHit + 50);

            // ---- Pha 3 · dư âm (900–1500ms): mưa rơi từ mây + xu bay về Nami ----
            for (var dr = 0; dr < 6; dr++) {
                var dp = mk('nmx-fx-drop', top.x + rnd(-20, 20), top.y + 8);
                play(dp, [{ transform: 'translateY(0)', opacity: 0 }, { transform: 'translateY(8px)', opacity: .9, offset: .2 }, { transform: 'translateY(' + rnd(34, 58) + 'px)', opacity: 0 }], rnd(380, 520), { delay: 900 + dr * 50 + k * 30, easing: 'ease-in' });
            }
            var coins = Math.min(3, Math.max(1, Math.round((o.stolen || 0) / (finale ? 4 : 3) / Math.max(1, tos.length) * (finale ? 2 : 1.4))));
            for (var cn = 0; cn < coins; cn++) {
                var cg = mk('nmx-fx-coin');
                flyAlong(cg, arc({ x: to.x, y: to.y }, { x: me.x, y: me.y - 4 }, rnd(-36, 36), 7), 520, 930 + cn * 70 + k * 40, 'ease-in-out');
            }
        });

        // Zeus: chớp trắng toàn màn hình + sóng xung kích từ Nami
        if (finale) {
            var sc = mk('nmx-fx-screen');
            play(sc, [{ opacity: 0 }, { opacity: .55, offset: .18 }, { opacity: 0 }], 360, { delay: hitAt + 10, easing: 'linear' });
            ring({ x: me.x, y: me.y }, 5, false, hitAt + 20); ring({ x: me.x, y: me.y }, 3.4, true, hitAt + 90);
        }

        // Mirage Tempo: sương mờ + khiên (dư âm)
        if (o.mirage) {
            var hz = mk('nmx-fx-haze', me.x, me.y);
            play(hz, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: .35 }, { transform: 'scale(2)', opacity: 0 }], 900, { delay: 900 });
            floatText({ x: me.x, y: me.y + 6 }, '🛡 +' + o.mirage.shield, 'nmx-fx-num-shield', 30, 960);
            tos.forEach(function (to, k) { if (to) floatText({ x: to.x, y: to.y - 18 }, 'ATK -15%', 'nmx-fx-num-debuff', 20, 1000 + k * 60); });
        }

        // vàng trộm được
        if (o.stolen > 0) floatText({ x: me.x, y: me.y + 24 }, '+' + o.stolen + ' 💰', 'nmx-fx-num-gold', 30, 1250);
    }

    return { cast: cast };
})();
