/* =====================================================================
   THE FLASH (JL) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/choáng/khiên/hồi/ATK tính trong js/battle/skills-03.js)
   Mẫu giống 02c-pack-kabuto-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API:
     FlashFX.cast(S, p, { hits:[{t,per,total}], finale:{t,d}|null, ally:{t,amt}|null })   – Phantom Barrage (đủ 4 Xung)
     FlashFX.rewind(S, p, { heal, shield, atkPct })                                       – Đảo Ngược Thời Gian (HP ≤ 35%)
   Mốc thời gian (ms) khớp CSS 30-chars-flash.css:
     Barrage  chuẩn bị 0–400 · thi triển 400–~1000 (Flash lao xuyên địch 3 lượt) · kết thúc ~1000–1500 (Lightning Strike, hiện lại)
     Rewind   chuẩn bị 0–400 · thi triển 400–1000 (đồng hồ quay ngược) · kết thúc 1000–1500 (bùng sáng, hồi)
   ===================================================================== */
window.FlashFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var NS = 'http://www.w3.org/2000/svg';

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'flx-fx-layer';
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
        el.style.opacity = '0'; // ẩn tới giờ chạy (delay)
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    function sideSel(S, isFoe) {
        var a = S.vsAllySel || '#player-side';
        return isFoe ? (a === '#player-side' ? '#enemy-side' : '#player-side') : a;
    }
    function foeEls(S, targets) {
        var all = Array.prototype.slice.call(document.querySelectorAll(sideSel(S, true) + ' .fighter'));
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
    function myEl(S, p) {
        return document.querySelector(sideSel(S, false) + ' .fighter[data-id="' + p.id + '"]') || document.querySelector('.fighter[data-id="' + p.id + '"]');
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('flx-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 950, { delay: delay || 0 });
    }
    function ring(at, big, kind, delay, heavy, from) {
        var r = mk('flx-fx-ring' + (kind === 'gold' ? ' flx-fx-ring-gold' : '') + (heavy ? ' flx-fx-ring-big' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(' + (from || .3) + ')', opacity: 1 }, { transform: 'scale(' + big + ')', opacity: 0 }], 460, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('flx-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(280, 440), { delay: delay || 0 });
        }
    }
    function shake(el, strong, tint) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3, f = tint || 'brightness(1.9) hue-rotate(150deg) saturate(2)';
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: f, offset: .2 },
                    { translate: k + 'px 0', filter: f, offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 520 : 300 });
    }
    function flyAlong(el, pts, ms, delay, easing, fadeEnd) {
        var o = pts[0];
        var frames = pts.map(function (q) { return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px)', offset: q.o, opacity: (fadeEnd && q.o > .92) ? 0 : 1 }; });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }
    function line2(a, b) { return [{ x: a.x, y: a.y, o: 0 }, { x: b.x, y: b.y, o: 1 }]; }
    function arc(a, b, bend, steps) {
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var cx = mx - dy / len * bend, cy = my + dx / len * bend, pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps, u = 1 - t;
            pts.push({ x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, o: t });
        }
        return pts;
    }
    // đường sét răng cưa a → b
    function jag(a, b, n, amp) {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, pts = [a];
        for (var i = 1; i < n; i++) {
            var t = i / n, off = rnd(-amp, amp) * Math.sin(t * Math.PI);
            pts.push({ x: a.x + dx * t + nx * off, y: a.y + dy * t + ny * off });
        }
        pts.push(b);
        return pts;
    }
    function bolt(a, b, delay, w, n, amp, ms, gold) {
        var pts = jag(a, b, n || 7, amp == null ? 14 : amp).map(function (q) { return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' ');
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'flx-fx-svg');
        var under = document.createElementNS(NS, 'polyline'), top = document.createElementNS(NS, 'polyline');
        [under, top].forEach(function (pl, i) {
            pl.setAttribute('points', pts); pl.setAttribute('fill', 'none');
            pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round');
            pl.setAttribute('stroke', i === 0 ? (gold ? '#ffcb3a' : '#35d8ff') : '#ffffff');
            pl.setAttribute('stroke-width', i === 0 ? String(w + 4) : String(w));
            if (i === 0) pl.setAttribute('stroke-opacity', '.65');
            svg.appendChild(pl);
        });
        getLayer().appendChild(svg);
        play(svg, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .8, offset: .45 }, { opacity: 0 }], ms || 260, { delay: delay || 0, easing: 'linear' });
    }
    function whiteout(delay, peak, ms) {
        var w = mk('flx-fx-whiteout');
        play(w, [{ opacity: 0 }, { opacity: peak, offset: .25 }, { opacity: 0 }], ms || 160, { delay: delay, easing: 'linear' });
    }
    function setDir(fe, me, to) {
        var cont = fe.querySelector('.flash-jl-container');
        if (cont && to) {
            var vx = to.x - me.x, vy = to.y - me.y, L = Math.hypot(vx, vy) || 1;
            cont.style.setProperty('--flx-dx', String(Math.round(vx / L * 14)));
            cont.style.setProperty('--flx-dy', String(Math.round(vy / L * 14)));
        }
    }

    // ======================= Phantom Barrage =======================
    function cast(S, p, o) {
        if (lite() || !o || !o.hits || !o.hits.length) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;
        var els = foeEls(S, o.hits.map(function (h) { return h.t; }));
        var tos = [], info = [];
        els.forEach(function (e, i) { var q = pos(e); if (q) { tos.push(q); info.push(o.hits[i]); } });
        if (!tos.length) return;
        setDir(fe, me, tos[0]);

        // ---- Pha 1 · chuẩn bị (0–400ms): vòng điện dưới chân co lại, điện tích tụ, màn hình nhuốm xanh ----
        ring(me, .5, null, 0, false, 3.6);
        ring({ x: me.x, y: me.y + 16 }, .4, 'gold', 90, false, 3);
        for (var i = 0; i < 12; i++) {
            var ang = rnd(0, 6.283), r = rnd(50, 98), m = mk('flx-fx-mote');
            flyAlong(m, arc({ x: me.x + Math.cos(ang) * r, y: me.y + Math.sin(ang) * r }, me, rnd(-24, 24), 6), rnd(240, 340), i * 18, 'ease-in');
        }
        for (var k = 0; k < 3; k++) bolt({ x: me.x + rnd(-30, 30), y: me.y + rnd(-26, 26) }, { x: me.x + rnd(-8, 8), y: me.y + rnd(-8, 8) }, 120 + k * 90, 2, 4, 8, 180);
        var sc = mk('flx-fx-screen');
        play(sc, [{ opacity: 0 }, { opacity: .6, offset: .35 }, { opacity: 0 }], 900, { easing: 'linear' });

        // ---- Pha 2 · thi triển (400–~1000ms): bùng nổ rồi lao xuyên toàn đội địch 3 lượt ----
        var t0 = 400, N = tos.length, legs = 3 * N, step = Math.min(88, Math.floor(600 / legs)), legMs = Math.max(46, step - 10);
        ring(me, 4, null, t0, true); ring(me, 2.6, 'gold', t0 + 40);
        whiteout(t0 - 20, .4, 180);
        sparks(me, 12, 44, t0);
        var prev = me, seq = [], pass, j;
        for (pass = 0; pass < 3; pass++) {
            var order = []; for (j = 0; j < N; j++) order.push(j);
            if (pass === 1) order.reverse();
            for (j = 0; j < N; j++) seq.push({ idx: order[j], pass: pass });
        }
        seq.forEach(function (s, n) {
            var to = tos[s.idx], t = t0 + n * step, from = (n === 0) ? me : tos[seq[n - 1].idx];
            if (n > 0 && from === to) from = { x: to.x - 30, y: to.y - 18 };
            var ang2 = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
            var head = mk('flx-fx-runner', from.x, from.y), tail = mk('flx-fx-runner-tail', from.x, from.y);
            head.style.rotate = ang2 + 'deg'; tail.style.rotate = ang2 + 'deg';
            flyAlong(head, line2(from, to), legMs, t, 'linear'); flyAlong(tail, line2(from, to), legMs, t, 'linear');
            bolt(from, to, t, s.pass === 2 ? 4 : 3, 6, 12, 240);
            var tHit = t + legMs - 6, h = info[s.idx];
            flash(to, s.pass === 2, tHit);
            sparks(to, s.pass === 2 ? 9 : 5, 34, tHit);
            (function (el, tt, big) { setTimeout(function () { shake(el, big); }, tt); })(to.el, tHit, s.pass === 2);
            if (s.pass < 2) floatText({ x: to.x + rnd(-16, 16), y: to.y + rnd(-6, 8) }, '-' + h.per, 'flx-fx-num-hit', 18, tHit);
            else {
                floatText({ x: to.x, y: to.y - 8 }, '-' + h.total, 'flx-fx-num-big', 34, tHit + 20);
                floatText({ x: to.x, y: to.y - 30 }, '⚡ CHOÁNG', 'flx-fx-num-stun', 20, tHit + 160);
            }
        });
        var tEnd = t0 + legs * step;

        // ---- Pha 3 · kết thúc (~1000–1500ms): Lightning Strike giáng từ trời, Flash hiện lại ----
        if (o.finale) {
            var fe2 = foeEls(S, [o.finale.t])[0], fp = pos(fe2);
            if (fp) {
                var tf = tEnd + 40;
                bolt({ x: fp.x + rnd(-26, 26), y: -10 }, fp, tf, 6, 12, 26, 320);
                bolt({ x: fp.x + rnd(-40, 40), y: -10 }, { x: fp.x, y: fp.y - 6 }, tf + 40, 3, 10, 22, 280);
                whiteout(tf + 120, .5, 220);
                flash(fp, true, tf + 130);
                ring(fp, 3.8, null, tf + 130, true); ring(fp, 2.6, 'gold', tf + 190);
                sparks(fp, 16, 52, tf + 130);
                (function (el, tt) { setTimeout(function () { shake(el, true, 'brightness(2.4) hue-rotate(150deg) saturate(2)'); }, tt); })(fp.el, tf + 130);
                floatText({ x: fp.x, y: fp.y - 4 }, '-' + o.finale.d, 'flx-fx-num-big', 38, tf + 150);
                floatText({ x: fp.x, y: fp.y - 34 }, '⚡ LIGHTNING STRIKE', 'flx-fx-num-atk', 24, tf + 300);
            }
        }
        if (o.ally && o.ally.t) {
            var ae = document.querySelector(sideSel(S, false) + ' .fighter[data-id="' + o.ally.t.id + '"]'), ap = pos(ae);
            if (ap) {
                var ta = tEnd + 80;
                bolt(me, ap, ta, 2, 7, 10, 300, true);
                ring(ap, 2.6, 'gold', ta + 220); sparks(ap, 6, 30, ta + 220);
                floatText({ x: ap.x, y: ap.y + 4 }, '🛡 +' + o.ally.amt, 'flx-fx-num-shield', 28, ta + 240);
            }
        }
        // Flash hiện lại sau cú phanh (CSS ~1050ms)
        ring(me, 3, null, 1040); sparks(me, 8, 36, 1040);
    }
    function flash(at, strong, t) {
        var fl = mk('flx-fx-flash', at.x, at.y);
        play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(' + (strong ? 1.9 : 1.3) + ')', opacity: 0 }], 360, { delay: t });
    }

    // ======================= Đảo Ngược Thời Gian =======================
    function rewind(S, p, o) {
        if (lite() || !o) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;

        // ---- Pha 1 · chuẩn bị (0–400ms): màn hình nhuốm màu cũ, vòng thời gian vỡ ra ----
        var sp = mk('flx-fx-sepia');
        play(sp, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .7 }, { opacity: 0 }], 1100, { easing: 'linear' });
        ring(me, 3.4, 'gold', 0, true);
        sparks(me, 10, 54, 40);
        for (var i = 0; i < 6; i++) bolt({ x: me.x + Math.cos(i) * 18, y: me.y + Math.sin(i) * 18 }, { x: me.x + Math.cos(i) * rnd(60, 90), y: me.y + Math.sin(i) * rnd(60, 90) }, 60 + i * 30, 2, 5, 8, 220, true);

        // ---- Pha 2 · thi triển (400–1000ms): đồng hồ lớn quay NGƯỢC, vòng sóng co vào, bóng quá khứ bay về ----
        var big = mk('flx-fx-clockbig', me.x, me.y), mh = mk('flx-fx-clockhand', me.x, me.y), hh = mk('flx-fx-clockhand h', me.x, me.y);
        play(big, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: .9, offset: .25 }, { transform: 'scale(1)', opacity: .9, offset: .8 }, { transform: 'scale(1.5)', opacity: 0 }], 760, { delay: 340 });
        play(mh, [{ transform: 'rotate(0deg) scale(.4)', opacity: 0 }, { transform: 'rotate(-90deg) scale(1)', opacity: 1, offset: .15 }, { transform: 'rotate(-900deg) scale(1)', opacity: 1, offset: .85 }, { transform: 'rotate(-1000deg) scale(1.3)', opacity: 0 }], 760, { delay: 340, easing: 'cubic-bezier(.5,0,.2,1)' });
        play(hh, [{ transform: 'rotate(60deg) scale(.4)', opacity: 0 }, { transform: 'rotate(40deg) scale(1)', opacity: 1, offset: .15 }, { transform: 'rotate(-120deg) scale(1)', opacity: 1, offset: .85 }, { transform: 'rotate(-150deg) scale(1.3)', opacity: 0 }], 760, { delay: 340, easing: 'cubic-bezier(.5,0,.2,1)' });
        for (var q = 0; q < 3; q++) ring(me, .3, q === 1 ? 'gold' : null, 420 + q * 130, false, 3.8);
        for (var m = 0; m < 16; m++) {
            var ang = rnd(0, 6.283), r = rnd(70, 130), mt = mk('flx-fx-mote');
            flyAlong(mt, arc({ x: me.x + Math.cos(ang) * r, y: me.y + Math.sin(ang) * r }, me, rnd(-34, 34), 8), rnd(360, 480), 420 + m * 22, 'ease-in');
        }
        // kẻ địch bị "đóng băng" 0.8s (khớp stunnedUntil trong JS)
        var foes = Array.prototype.slice.call(document.querySelectorAll(sideSel(S, true) + ' .fighter'));
        foes.forEach(function (e, k) {
            var ep = pos(e); if (!ep || !e.animate) return;
            e.animate([{ filter: 'none' }, { filter: 'grayscale(1) brightness(1.4) sepia(.6)', offset: .15 }, { filter: 'grayscale(1) brightness(1.4) sepia(.6)', offset: .85 }, { filter: 'none' }], { duration: 800, delay: 700 + k * 40 });
            ring(ep, 2.2, 'gold', 700 + k * 40);
            floatText({ x: ep.x, y: ep.y - 14 }, '⏸ ĐÓNG BĂNG', 'flx-fx-num-time', 20, 760 + k * 40);
        });

        // ---- Pha 3 · kết thúc (1000–1500ms): bùng sáng, hồi máu, khiên, ATK ----
        whiteout(1000, .42, 260);
        flash(me, true, 1010);
        ring(me, 4.4, null, 1010, true); ring(me, 3, 'gold', 1060);
        sparks(me, 16, 58, 1010);
        floatText({ x: me.x, y: me.y - 26 }, '⏳ TUA NGƯỢC', 'flx-fx-num-time', 26, 1020);
        if (o.heal > 0) floatText({ x: me.x, y: me.y - 8 }, '+' + o.heal + ' HP', 'flx-fx-num-heal', 30, 1080);
        if (o.shield > 0) floatText({ x: me.x, y: me.y + 8 }, '🛡 +' + o.shield, 'flx-fx-num-shield', 30, 1160);
        if (o.atkPct) floatText({ x: me.x, y: me.y + 22 }, 'ATK +' + o.atkPct + '%', 'flx-fx-num-atk', 30, 1240);
    }

    return { cast: cast, rewind: rewind };
})();
