/* =====================================================================
   SANJI (Pre-TS) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/đốt/khiên/hồi máu tính trong js/battle/skills-08.js)
   Mẫu giống 02c-pack-nami-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API: SanjiFX.cast(S, p, { mode:'diable'|'ame'|'kick', hits:[{t,d}], hits2:[{t,d}]|null, rose:{shield}|null, heal, atkUp })
   Mốc thời gian (ms) khớp CSS 30-chars-sanji.css:
     Diable Jambe  tụ lực 0–450 · phóng 450–900 · dư âm 900–1500
     Âme d'Espoir  như trên + đợt xoáy thứ 2 (hits2) ~1000–1800
     Đá thường     tụ lực 0–160 · phóng 160–460 · dư âm tới ~900
   ===================================================================== */
window.SanjiFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'sjx-fx-layer';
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
        var n = mk('sjx-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 950, { delay: delay || 0 });
    }
    function ring(at, big, gold, delay, heavy) {
        var r = mk('sjx-fx-ring' + (gold ? ' sjx-fx-ring-gold' : '') + (heavy ? ' sjx-fx-ring-big' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(' + big + ')', opacity: 0 }], gold ? 560 : 380, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('sjx-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480), { delay: delay || 0 });
        }
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: 'brightness(1.8) sepia(1) saturate(4) hue-rotate(-20deg)', offset: .2 },
                    { translate: k + 'px 0', filter: 'brightness(1.8) sepia(1) saturate(4) hue-rotate(-20deg)', offset: .45 },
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

    // lưỡi đá lửa bay từ a tới b + vệt lửa kéo đuôi (bay 300ms)
    function crescent(a, b, delay, big) {
        var dx = b.x - a.x, dy = b.y - a.y;
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var c = mk('sjx-fx-crescent' + (big ? ' sjx-fx-crescent-big' : ''), a.x, a.y);
        c.style.rotate = (ang + 180) + 'deg';
        play(c, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 },
                 { transform: 'translate(0,0) scale(.9)', opacity: 1, offset: .12 },
                 { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (big ? 1.7 : 1.3) + ')', opacity: 1, offset: .86 },
                 { transform: 'translate(' + dx * 1.05 + 'px,' + dy * 1.05 + 'px) scale(1.9)', opacity: 0 }], 300, { delay: delay, easing: 'ease-in' });
        for (var i = 1; i <= 4; i++) {
            var f = mk('sjx-fx-trail', a.x, a.y), k = i / 5;
            play(f, [{ transform: 'translate(' + dx * k * .1 + 'px,' + dy * k * .1 + 'px) scale(.6)', opacity: 0 },
                     { transform: 'translate(' + dx * k * .8 + 'px,' + dy * k * .8 + 'px) scale(1.1)', opacity: .9, offset: .5 },
                     { transform: 'translate(' + dx * k + 'px,' + dy * k + 'px) scale(.3)', opacity: 0 }], 320, { delay: delay + i * 26, easing: 'ease-in' });
        }
    }
    // xoáy đá quanh Sanji: lưỡi liềm bay xoắn ốc ra ngoài (Flambage / lốc Âme d'Espoir)
    function whirl(at, a0, R, ms, delay, big) {
        var c = mk('sjx-fx-crescent' + (big ? ' sjx-fx-crescent-big' : ''), at.x, at.y), frames = [], n = 8;
        for (var i = 0; i <= n; i++) {
            var t = i / n, a = a0 + t * 220, r = R * (.25 + .75 * t), rad = a * Math.PI / 180;
            frames.push({ transform: 'translate(' + (Math.cos(rad) * r).toFixed(1) + 'px,' + (Math.sin(rad) * r).toFixed(1) + 'px) rotate(' + (a + 90) + 'deg) scale(' + (.6 + .9 * t).toFixed(2) + ')',
                          offset: t, opacity: t < .12 ? t / .12 : (t > .8 ? Math.max(0, (1 - t) / .2) : 1) });
        }
        play(c, frames, ms, { delay: delay, easing: 'linear' });
    }
    function pillar(to, delay, big) {
        var p = mk('sjx-fx-pillar', to.x, to.y + (to.h || 50) * .32);
        play(p, [{ transform: 'scale(.4,.05)', opacity: 0 },
                 { transform: 'scale(' + (big ? 1.3 : 1) + ',1)', opacity: 1, offset: .3 },
                 { transform: 'scale(' + (big ? 1.1 : .8) + ',1.15)', opacity: .8, offset: .7 },
                 { transform: 'scale(.4,1.3)', opacity: 0 }], 640, { delay: delay });
    }
    function embers(to, n, delay) {
        for (var i = 0; i < n; i++) {
            var e = mk('sjx-fx-ember', to.x + rnd(-18, 18), to.y + rnd(0, 16)), rise = rnd(36, 72), dr = rnd(-14, 14);
            play(e, [{ transform: 'translate(0,0) scale(1)', opacity: 0 },
                     { transform: 'translate(' + dr * .4 + 'px,' + -rise * .3 + 'px) scale(1.1)', opacity: .95, offset: .2 },
                     { transform: 'translate(' + dr + 'px,' + -rise + 'px) scale(.3)', opacity: 0 }], rnd(450, 650), { delay: delay + i * 45, easing: 'ease-out' });
        }
    }
    function impact(to, dmg, t, strong, small) {
        var fl = mk('sjx-fx-flash', to.x, to.y);
        play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(' + (strong ? 2 : 1.5) + ')', opacity: 0 }], 440, { delay: t });
        ring(to, strong ? 3.6 : 2.8, false, t); ring(to, 2, true, t + 70);
        sparks(to, small ? 6 : (strong ? 14 : 10), 42, t);
        (function (el, t0) { setTimeout(function () { shake(el, !small); }, t0); })(to.el, t);
        floatText(small ? { x: to.x, y: to.y + 22 } : to, '-' + dmg, small ? '' : 'sjx-fx-num-big', 32, t + 20);
    }

    function cast(S, p, o) {
        if (lite() || !o || !o.hits || !o.hits.length) return;
        var allySel = S.vsAllySel || '#player-side';
        var fe = document.querySelector(allySel + ' .fighter[data-id="' + p.id + '"]') || document.querySelector('.fighter[data-id="' + p.id + '"]');
        if (!fe) return;
        var me = pos(fe); if (!me) return;
        var leg = { x: me.x, y: me.y + 14 };
        var mode = o.mode || 'diable', ame = mode === 'ame', kick = mode === 'kick';

        var els = foeEls(S, p, o.hits.map(function (h) { return h.t; }));
        var tos = els.map(function (e) { return pos(e); });

        // hướng lao tới (CSS --sjx-dx/dy)
        var cont = fe.querySelector('.sanji-prts-container');
        var first = tos.filter(Boolean)[0];
        if (cont && first) {
            var vx = first.x - me.x, vy = first.y - me.y, L = Math.hypot(vx, vy) || 1;
            cont.style.setProperty('--sjx-dx', String(Math.round(vx / L * 12)));
            cont.style.setProperty('--sjx-dy', String(Math.round(vy / L * 12)));
        }

        // ================= Đá thường =================
        if (kick) {
            var kt = tos[0]; if (!kt) return;
            for (var q = 0; q < 6; q++) {
                var qa = rnd(0, 6.283), qr = rnd(30, 60), m0 = mk('sjx-fx-mote');
                flyAlong(m0, arc({ x: leg.x + Math.cos(qa) * qr, y: leg.y + Math.sin(qa) * qr }, leg, rnd(-14, 14), 5), rnd(150, 200), q * 15, 'ease-in');
            }
            crescent(leg, kt, 160, false);
            impact(kt, o.hits[0].d, 460, false, false);
            embers(kt, 3, 560);
            return;
        }

        // ---- Pha 1 · tụ lực (0–450ms): tàn lửa bị hút xuống chân + vòng co lại (+ lóe vàng khi Âme d'Espoir) ----
        for (var i = 0; i < 12; i++) {
            var ang = rnd(0, 6.283), r = rnd(46, 98), m = mk('sjx-fx-mote');
            flyAlong(m, arc({ x: leg.x + Math.cos(ang) * r, y: leg.y + Math.sin(ang) * r }, leg, rnd(-24, 24), 6), rnd(330, 420), i * 28, 'ease-in');
        }
        var ch = mk('sjx-fx-ring' + (ame ? ' sjx-fx-ring-gold' : ''), leg.x, leg.y);
        play(ch, [{ transform: 'scale(3.6)', opacity: 0 }, { transform: 'scale(2.5)', opacity: .9, offset: .3 }, { transform: 'scale(.4)', opacity: 1 }], 450);
        if (ame) {
            var fr = mk('sjx-fx-flare', me.x, me.y);
            play(fr, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.6)', opacity: 1, offset: .55 }, { transform: 'scale(2.6)', opacity: 0 }], 560);
            if (o.heal > 0) floatText({ x: me.x, y: me.y + 6 }, '+' + o.heal + ' HP', 'sjx-fx-num-heal', 30, 140);
            if (o.atkUp) floatText({ x: me.x, y: me.y - 16 }, 'ATK +40%', 'sjx-fx-num-atk', 30, 320);
        }

        // ---- Pha 2 · phóng (450–900ms): xoáy chân quanh Sanji + lưỡi đá lửa bay tới từng địch ----
        var hitAt = 450, flight = 300;
        ring(me, ame ? 5.2 : 4, false, hitAt + 10, true);
        ring(me, ame ? 3.4 : 2.6, true, hitAt + 80);
        var wn = ame ? 8 : 4;
        for (var w = 0; w < wn; w++) whirl(me, w * (360 / wn), ame ? 78 : 62, 460, hitAt + 10 + w * 14, ame);
        if (ame) {
            var sc = mk('sjx-fx-screen');
            play(sc, [{ opacity: 0 }, { opacity: .5, offset: .18 }, { opacity: 0 }], 380, { delay: hitAt + 20, easing: 'linear' });
        }
        tos.forEach(function (to, k) {
            if (!to) return;
            crescent(leg, to, hitAt + k * 40, ame);
            var tHit = hitAt + flight + k * 60;
            impact(to, o.hits[k].d, tHit, ame, false);
            // ---- Pha 3 · dư âm (900–1500ms): cột lửa cháy lại, tàn lửa bay lên, chữ ĐỐT ----
            pillar(to, tHit + 20, ame);
            embers(to, 6, 900 + k * 30);
            floatText({ x: to.x, y: to.y - 20 }, '🔥 ĐỐT', 'sjx-fx-num-burn', 22, 1000 + k * 60);
        });

        // Âme d'Espoir: đợt xoáy thứ 2 (Flambage Shot ngay sau đó)
        if (ame && o.hits2 && o.hits2.length) {
            var els2 = foeEls(S, p, o.hits2.map(function (h) { return h.t; }));
            els2.map(function (e) { return pos(e); }).forEach(function (to, k) {
                if (!to) return;
                var t2 = 1050 + k * 70;
                crescent(leg, to, 760 + k * 40, true);
                impact(to, o.hits2[k].d, t2, false, true);
                pillar(to, t2 + 20, false);
            });
            ring(me, 4, false, 1000, true);
        }

        // Cánh hoa hồng + khiên (có đồng đội nữ)
        if (o.rose) {
            for (var pt = 0; pt < 7; pt++) {
                var pe = mk('sjx-fx-petal', me.x + rnd(-26, 26), me.y - 12), dxp = rnd(-34, 34);
                play(pe, [{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
                          { transform: 'translate(' + dxp * .4 + 'px,10px) rotate(90deg)', opacity: 1, offset: .25 },
                          { transform: 'translate(' + dxp + 'px,' + rnd(46, 74) + 'px) rotate(' + rnd(240, 520) + 'deg)', opacity: 0 }], rnd(560, 760), { delay: 900 + pt * 55, easing: 'ease-out' });
            }
            floatText({ x: me.x, y: me.y + 6 }, '🛡 +' + o.rose.shield, 'sjx-fx-num-shield', 30, 980);
        }
    }

    return { cast: cast };
})();
