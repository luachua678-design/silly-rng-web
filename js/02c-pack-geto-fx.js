/* =====================================================================
   GETO SUGURU – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/hồi/choáng tính trong js/battle/skills-01.js)
   Mẫu giống 02c-pack-rin-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API: GetoFX.absorb(S,p,n) · GetoFX.release(S,p,hits,heal) · GetoFX.uzumaki(S,p,results,heal,duo)
   CSS: css/30-chars-geto.css (.gto-fx-*)
   ===================================================================== */
window.GetoFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'gto-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el, mode) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        if (mode === 'palm') return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el };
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
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    function myEl(S, p) {
        var sel = (S.vsAllySel || '#player-side') + ' .fighter[data-id="' + p.id + '"]';
        return document.querySelector(sel) || document.querySelector('.fighter[data-id="' + p.id + '"]');
    }
    function foeEl(S, t) {
        var sel = S.vsFoeSel || '#enemy-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        var team = S.vsFoeTeam || S.eTeam;
        var i = team ? team.indexOf(t) : -1;
        if (i >= 0 && list[i]) return list[i];
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }
    function sideCenter(S) {
        var side = document.querySelector(S.vsFoeSel || '#enemy-side');
        return pos(side);
    }
    function palmOf(S, p) {
        var fe = myEl(S, p);
        if (!fe) return null;
        return pos(fe.querySelector('.gto-hand'), 'palm') || pos(fe);
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('gto-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 900, { delay: delay || 0 });
    }
    function ring(at, big, dark, delay) {
        var r = mk('gto-fx-ring' + (dark ? ' gto-fx-ring-dark' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big || 1.6) + ')', opacity: 0 }], big ? 520 : 320, { delay: delay || 0 });
    }
    function sparks(at, n, dist) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('gto-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480));
        }
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 5 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: 'hue-rotate(250deg) saturate(1.8) brightness(.8)', offset: .2 },
                    { translate: k + 'px 0', filter: 'hue-rotate(250deg) saturate(1.8) brightness(.8)', offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 520 : 320 });
    }
    function tint(at, ms) {
        var t = mk('gto-fx-tint');
        t.style.setProperty('--x', at.x + 'px'); t.style.setProperty('--y', at.y + 'px');
        play(t, [{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 1, offset: .75 }, { opacity: 0 }], ms, { easing: 'linear' });
    }
    /* Đường cong bậc 2 từ a → b, trả về các điểm + góc tiếp tuyến */
    function arc(a, b, bend, steps) {
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var cx = mx - dy / len * bend, cy = my + dx / len * bend, pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps, u = 1 - t;
            var x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
            var tx = 2 * u * (cx - a.x) + 2 * t * (b.x - cx), ty = 2 * u * (cy - a.y) + 2 * t * (b.y - cy);
            pts.push({ x: x, y: y, ang: Math.atan2(ty, tx) * 180 / Math.PI, o: t });
        }
        return pts;
    }
    function flyAlong(el, pts, ms, delay, easing) {
        var o = pts[0];
        var frames = pts.map(function (q) {
            return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px) rotate(' + q.ang + 'deg)', offset: q.o, opacity: 1 };
        });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }
    /* Lọn xoáy nhiều nhánh vẽ bằng SVG: xoay ngược chiều nhau → cảm giác hút vào tâm */
    function spiralSVG() {
        function arm(off, w, col, op) {
            var d = '';
            for (var i = 0; i <= 40; i++) {
                var t = i / 40, a = off + t * 9.4, r = 5 + t * 88;
                d += (i ? 'L' : 'M') + (100 + Math.cos(a) * r).toFixed(1) + ' ' + (100 + Math.sin(a) * r).toFixed(1);
            }
            return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
        }
        var s = '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="95" fill="rgba(10,0,25,.5)"/>';
        for (var k = 0; k < 4; k++) { s += arm(k * 1.5708, 9, '#4b1a9a', .55) + arm(k * 1.5708, 3, '#ff7af0', .95) + arm(k * 1.5708 + .35, 1.6, '#e8d2ff', .8); }
        return s + '<circle cx="100" cy="100" r="13" fill="#02000a" stroke="#b266ff" stroke-width="2"/></svg>';
    }

    /* Thu phục: các làn hồn bay từ phía địch về Geto + chữ +N Hồn */
    function absorb(S, p, n) {
        if (lite()) return;
        var to = palmOf(S, p), from = sideCenter(S); if (!to || !from) return;
        for (var i = 0; i < 5; i++) {
            var w = mk('gto-fx-wisp');
            var a = { x: from.x + rnd(-30, 30), y: from.y + rnd(-40, 40) };
            flyAlong(w, arc(a, to, rnd(-40, 40), 6), rnd(500, 700), i * 70, 'ease-in');
        }
        floatText({ x: to.x - 6, y: to.y - 18 }, '+' + n + ' Hồn', 'gto-fx-num-soul', 22, 480);
        ring(to, 1.8, false, 520);
    }

    /* Nguyền Hồn Cắn Xé: mở miệng → bầy nguyền hồn lao theo đường cong → vết cắn → hồn hút máu bay về */
    function release(S, p, hits, heal) {
        if (lite()) return;
        var fe = myEl(S, p); if (!fe) return;
        var maw = pos(fe.querySelector('.gto-maw'), 'palm'); var head = pos(fe.querySelector('.gto-head'), 'palm');
        var from = maw || head; if (!from) return;
        from = { x: from.x, y: from.y };
        ring(from, 2.2, true, 180);
        var T0 = 420, last = null;
        hits.forEach(function (h, i) {
            var to = pos(foeEl(S, h.t)); if (!to) return;
            var delay = T0 + i * 130, dur = 300;
            var sp = mk('gto-fx-spirit');
            flyAlong(sp, arc(from, to, rnd(-50, 50), 8), dur, delay, 'ease-in');
            setTimeout(function () {
                [38, -38].forEach(function (a) {
                    var f = mk('gto-fx-fang', to.x, to.y);
                    play(f, [{ transform: 'rotate(' + a + 'deg) scaleX(.2)', opacity: 0 }, { transform: 'rotate(' + a + 'deg) scaleX(1.4)', opacity: 1, offset: .35 }, { transform: 'rotate(' + a + 'deg) scaleX(1.6)', opacity: 0 }], 320);
                });
                ring(to, 1.7, true); sparks(to, 6, 26); shake(to.el);
                floatText(to, '-' + h.d, 'gto-fx-num-big', 28);
            }, delay + dur);
            last = { to: to, at: delay + dur };
        });
        if (last && heal > 0) {
            for (var k = 0; k < 3; k++) {
                var w = mk('gto-fx-wisp');
                flyAlong(w, arc(last.to, from, rnd(-30, 30), 6), 480, last.at + 120 + k * 80, 'ease-in');
            }
            floatText({ x: from.x, y: from.y + 22 }, '+' + heal, 'gto-fx-num-heal', 30, last.at + 560);
        }
    }

    /* Uzumaki: tụ hồn (0–700ms) → ném quả cầu, vòng xoáy nuốt cả hàng địch (700–1600ms) → nổ nén & tan khói */
    function uzumaki(S, p, results, heal, duo) {
        if (lite()) return;
        var palm = palmOf(S, p), c = sideCenter(S); if (!palm || !c) return;
        var self = { x: palm.x, y: palm.y };
        tint(c, 2000);
        // 1) Chuẩn bị: hồn từ mọi hướng nén về lòng bàn tay
        for (var i = 0; i < 9; i++) {
            var ang = rnd(0, 6.283), r = rnd(60, 130);
            var w = mk('gto-fx-wisp');
            flyAlong(w, arc({ x: self.x + Math.cos(ang) * r, y: self.y + Math.sin(ang) * r }, self, rnd(-30, 30), 6), rnd(420, 560), i * 45, 'ease-in');
        }
        var ch = mk('gto-fx-ring', self.x, self.y);
        play(ch, [{ transform: 'scale(3.2)', opacity: 0 }, { transform: 'scale(2.4)', opacity: .9, offset: .3 }, { transform: 'scale(.3)', opacity: 1 }], 680);
        // 2) Thi triển: quả cầu Uzumaki bay vòng cung tới tâm hàng địch
        var orb = mk('gto-fx-orb');
        var pts = arc(self, c, -26, 10);
        var frames = pts.map(function (q) { return { transform: 'translate(' + (q.x - self.x) + 'px,' + (q.y - self.y) + 'px) rotate(' + (q.o * 1080) + 'deg) scale(' + (1.2 - q.o * .5) + ')', offset: q.o, opacity: 1 }; });
        orb.style.left = self.x + 'px'; orb.style.top = self.y + 'px';
        play(orb, frames, 380, { delay: 700, easing: 'ease-in' });
        var tHit = 1080, size = Math.max(130, Math.min(210, (c.h || 160) * (duo ? .95 : .8)));
        var vx = mk('gto-fx-vortex', c.x, c.y);
        vx.style.width = size + 'px'; vx.style.height = size + 'px'; vx.style.marginLeft = (-size / 2) + 'px'; vx.style.marginTop = (-size / 2) + 'px';
        vx.innerHTML = spiralSVG();
        var svg = vx.firstChild;
        if (svg && svg.animate) svg.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-540deg)' }], { duration: 1000, delay: tHit, easing: 'ease-in', fill: 'backwards' });
        play(vx, [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .22 }, { transform: 'scale(1)', opacity: 1, offset: .7 }, { transform: 'scale(.12)', opacity: 0 }], 1000, { delay: tHit, easing: 'ease-in-out' });
        // đường hút vào tâm + thẻ địch bị kéo, xoay, nhuộm tím
        results.forEach(function (res, i) {
            var el = foeEl(S, res.t), to = pos(el); if (!to) return;
            var dx = (c.x - to.x) * .35, dy = (c.y - to.y) * .35;
            if (el && el.animate) el.animate([{ translate: '0 0', rotate: '0deg', filter: 'none' },
                { translate: dx + 'px ' + dy + 'px', rotate: '5deg', filter: 'hue-rotate(250deg) saturate(1.8) brightness(.75)', offset: .3 },
                { translate: dx + 'px ' + dy + 'px', rotate: '-5deg', filter: 'hue-rotate(250deg) saturate(1.8) brightness(.75)', offset: .75 },
                { translate: '0 0', rotate: '0deg', filter: 'none' }], { duration: 950, delay: tHit + 100, easing: 'ease-in-out' });
            for (var k = 0; k < 3; k++) {
                var w = mk('gto-fx-wisp');
                flyAlong(w, arc({ x: to.x + rnd(-20, 20), y: to.y + rnd(-20, 20) }, c, rnd(-30, 30), 5), 520, tHit + 150 + k * 90 + i * 40, 'ease-in');
            }
            var dz = mk('gto-fx-dizzy', to.x, to.y - (to.h || 40) / 2 - 6, '🌀');
            play(dz, [{ transform: 'rotate(0deg) scale(.4)', opacity: 0 }, { transform: 'rotate(240deg) scale(1)', opacity: 1, offset: .2 }, { transform: 'rotate(900deg) scale(1)', opacity: 1, offset: .8 }, { transform: 'rotate(1100deg) scale(.5)', opacity: 0 }], 1200, { delay: tHit + 700 });
            floatText(to, '-' + res.d, 'gto-fx-num-big', 34, tHit + 650 + i * 90);
            sparks(to, 0, 0);
        });
        // 3) Kết thúc: nén nổ – chớp trắng tím, sóng xung kích tối, khói tan
        var tEnd = tHit + 1000;
        var fl = mk('gto-fx-flash', c.x, c.y);
        play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.4)', opacity: 1, offset: .25 }, { transform: 'scale(2.6)', opacity: 0 }], 520, { delay: tEnd });
        ring(c, 4.2, true, 0); ring(c, 3, false, 0);
        [0, 120].forEach(function (d) { var r = mk('gto-fx-ring', c.x, c.y); play(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (duo ? 5.2 : 4) + ')', opacity: 0 }], 640, { delay: tEnd + d }); });
        for (var s = 0; s < 8; s++) {
            var a2 = s * 45 + rnd(-10, 10), sm = mk('gto-fx-smoke', c.x, c.y);
            play(sm, [{ transform: 'rotate(' + a2 + 'deg) translateX(0) scale(.4)', opacity: .9 }, { transform: 'rotate(' + a2 + 'deg) translateX(' + rnd(40, 80) + 'px) scale(1.6)', opacity: 0 }], 800, { delay: tEnd + 40 });
        }
        sparks({ x: c.x, y: c.y }, 14, 70);
        if (heal > 0) floatText({ x: self.x, y: self.y + 20 }, '+' + heal + (duo ? ' (x2)' : ''), 'gto-fx-num-heal', 30, tEnd + 100);
    }
    return { absorb: absorb, release: release, uzumaki: uzumaki };
})();
