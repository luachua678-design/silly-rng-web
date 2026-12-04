/* =====================================================================
   KABUTO SAGE MODE (CLOAK) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/đốt/khiên/ATK tính trong js/battle/skills-08.js)
   Mẫu giống 02c-pack-sanji-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API:
     KabutoFX.cast(S, p, { hits:[{t,d}], bite:{t,d}|null, shield })     – Hebi Xạ Ảnh Xà Trận (đủ 4 Vảy Rắn)
     KabutoFX.absorb(S, p, { ally, atkPct, shield, heal })              – Edo Tensei hấp thụ đồng đội đã ngã
   Mốc thời gian (ms) khớp CSS 30-chars-kabuto.css:
     Xà Trận   chuẩn bị 0–500 · thi triển 500–1000 (rắn bay 360ms, cắn ~860+) · kết thúc 1000–1900
     Hấp thụ   linh hồn bay 0–650 · bùng sáng 650–1300
   ===================================================================== */
window.KabutoFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'kbx-fx-layer';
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
    function sideEl(S, p, isFoe) {
        var allySel = S.vsAllySel || '#player-side';
        var sel = isFoe ? (allySel === '#player-side' ? '#enemy-side' : '#player-side') : allySel;
        return sel;
    }
    function foeEls(S, p, targets) {
        var all = Array.prototype.slice.call(document.querySelectorAll(sideEl(S, p, true) + ' .fighter'));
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
        return document.querySelector(sideEl(S, p, false) + ' .fighter[data-id="' + p.id + '"]') || document.querySelector('.fighter[data-id="' + p.id + '"]');
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('kbx-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 950, { delay: delay || 0 });
    }
    function ring(at, big, kind, delay, heavy) {
        var r = mk('kbx-fx-ring' + (kind === 'gold' ? ' kbx-fx-ring-gold' : '') + (kind === 'soul' ? ' kbx-fx-ring-soul' : '') + (heavy ? ' kbx-fx-ring-big' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(' + big + ')', opacity: 0 }], kind ? 560 : 400, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('kbx-fx-spark', at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480), { delay: delay || 0 });
        }
    }
    function shake(el, strong, tint) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3, f = tint || 'brightness(1.8) sepia(1) saturate(4) hue-rotate(40deg)';
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: f, offset: .2 },
                    { translate: k + 'px 0', filter: f, offset: .45 },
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
    function flyAlong(el, pts, ms, delay, easing, fadeEnd) {
        var o = pts[0];
        var frames = pts.map(function (q) { return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px)', offset: q.o, opacity: (fadeEnd && q.o > .92) ? 0 : 1 }; });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }
    // đường uốn lượn của rắn: a → b, lệch ngang theo sin (biên độ giảm dần khi tới đích)
    function slither(a, b, amp, waves, phase, steps) {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps, off = Math.sin(t * Math.PI * waves + phase) * amp * (1 - t * .75) * Math.sin(Math.min(1, t * 6) * Math.PI / 2);
            pts.push({ x: a.x + dx * t + nx * off, y: a.y + dy * t + ny * off, o: t });
        }
        return pts;
    }

    // ---- 1 con rắn: đầu + 7 đốt bay nối đuôi theo cùng đường uốn, biến mất khi cắn vào mục tiêu ----
    function snake(a, b, delay, gold, amp) {
        var ms = 360, pts = slither(a, b, amp || 18, 2.4, rnd(0, 6.28), 14);
        var head = mk('kbx-fx-seg kbx-fx-seg-head' + (gold ? ' kbx-fx-seg-gold' : ''), a.x, a.y);
        var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        head.style.rotate = ang + 'deg';
        flyAlong(head, pts, ms, delay, 'cubic-bezier(.45,.1,.75,.6)', true);
        for (var i = 1; i <= 7; i++) {
            var s = mk('kbx-fx-seg' + (gold ? ' kbx-fx-seg-gold' : ''), a.x, a.y);
            s.style.scale = String(Math.max(.4, 1 - i * .08));
            flyAlong(s, pts, ms, delay + i * 24, 'cubic-bezier(.45,.1,.75,.6)', true);
        }
    }
    function bite(to, dmg, t, strong, gold) {
        var fl = mk('kbx-fx-flash', to.x, to.y);
        play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(' + (strong ? 2 : 1.5) + ')', opacity: 0 }], 440, { delay: t });
        // 2 nanh khép lại
        for (var s = -1; s <= 1; s += 2) {
            var f = mk('kbx-fx-fang', to.x + s * 13, to.y - 18);
            play(f, [{ transform: 'translate(0,-8px) scaleY(.4)', opacity: 0 },
                     { transform: 'translate(' + (-s * 8) + 'px,6px) scaleY(1.1)', opacity: 1, offset: .35 },
                     { transform: 'translate(' + (-s * 10) + 'px,10px) scaleY(1)', opacity: 0 }], 360, { delay: t });
        }
        ring(to, strong ? 3.4 : 2.6, gold ? 'gold' : null, t); ring(to, 2, 'gold', t + 70);
        sparks(to, strong ? 12 : 8, 40, t);
        (function (el, t0) { setTimeout(function () { shake(el, !!strong); }, t0); })(to.el, t);
        floatText(to, '-' + dmg, 'kbx-fx-num-big', 32, t + 20);
    }
    function venom(to, n, delay) {
        var c = mk('kbx-fx-cloud', to.x, to.y + 6);
        play(c, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .9, offset: .3 }, { transform: 'scale(1.9)', opacity: 0 }], 800, { delay: delay });
        for (var i = 0; i < n; i++) {
            var b = mk('kbx-fx-bubble', to.x + rnd(-18, 18), to.y + rnd(0, 14)), rise = rnd(34, 70), dr = rnd(-12, 12);
            play(b, [{ transform: 'translate(0,0) scale(.6)', opacity: 0 },
                     { transform: 'translate(' + dr * .4 + 'px,' + -rise * .3 + 'px) scale(1)', opacity: .95, offset: .25 },
                     { transform: 'translate(' + dr + 'px,' + -rise + 'px) scale(.3)', opacity: 0 }], rnd(520, 760), { delay: delay + i * 50, easing: 'ease-out' });
        }
    }

    // ======================= Hebi Xạ Ảnh Xà Trận =======================
    function cast(S, p, o) {
        if (lite() || !o || !o.hits || !o.hits.length) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;

        var els = foeEls(S, p, o.hits.map(function (h) { return h.t; }));
        var tos = els.map(function (e) { return pos(e); });

        // hướng lao tới (CSS --kbx-dx/dy)
        var cont = fe.querySelector('.kabuto-sage-container');
        var first = tos.filter(Boolean)[0];
        if (cont && first) {
            var vx = first.x - me.x, vy = first.y - me.y, L = Math.hypot(vx, vy) || 1;
            cont.style.setProperty('--kbx-dx', String(Math.round(vx / L * 12)));
            cont.style.setProperty('--kbx-dy', String(Math.round(vy / L * 12)));
        }

        // ---- Pha 1 · chuẩn bị (0–500ms): pháp trận Vảy Rắn mở dưới chân + chakra tự nhiên bị hút vào ----
        var sg = mk('kbx-fx-sigil', me.x, me.y + 18);
        play(sg, [{ transform: 'scale(.3) rotate(0deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(120deg)', opacity: .9, offset: .5 },
                  { transform: 'scale(1.5) rotate(260deg)', opacity: 0 }], 900, { easing: 'ease-out' });
        for (var i = 0; i < 14; i++) {
            var ang = rnd(0, 6.283), r = rnd(54, 104), m = mk('kbx-fx-mote');
            flyAlong(m, arc({ x: me.x + Math.cos(ang) * r, y: me.y + Math.sin(ang) * r }, me, rnd(-26, 26), 6), rnd(340, 440), i * 26, 'ease-in');
        }
        var ch = mk('kbx-fx-ring kbx-fx-ring-gold', me.x, me.y);
        play(ch, [{ transform: 'scale(3.4)', opacity: 0 }, { transform: 'scale(2.3)', opacity: .9, offset: .3 }, { transform: 'scale(.4)', opacity: 1 }], 480);

        // ---- Pha 2 · thi triển (500–1000ms): sóng bùng + rắn phóng tới từng địch ----
        var hitAt = 500, flight = 360;
        ring(me, 4.6, null, hitAt + 10, true);
        ring(me, 3, 'gold', hitAt + 80);
        var sc = mk('kbx-fx-screen');
        play(sc, [{ opacity: 0 }, { opacity: .55, offset: .2 }, { opacity: 0 }], 520, { delay: hitAt + 20, easing: 'linear' });
        tos.forEach(function (to, k) {
            if (!to) return;
            var n = (k % 2 === 0) ? 2 : 1; // địch chẵn bị 2 rắn kẹp, địch lẻ 1 rắn
            for (var q = 0; q < n; q++) snake(me, to, hitAt + k * 55 + q * 70, false, 16 + q * 8);
            var tHit = hitAt + flight + k * 55 + 40;
            bite(to, o.hits[k].d, tHit, false, false);
            // ---- Pha 3 · kết thúc (1000–1900ms): nọc độc bốc lên, chữ NỌC ĐỘC ----
            venom(to, 6, tHit + 60);
            floatText({ x: to.x, y: to.y - 22 }, '☠ NỌC ĐỘC', 'kbx-fx-num-poison', 22, tHit + 520);
        });

        // Bạch xà kết liễu (rắn vàng) vào mục tiêu máu thấp nhất
        if (o.bite) {
            var be = foeEls(S, p, [o.bite.t])[0], bp = pos(be);
            if (bp) {
                snake(me, bp, hitAt + 260, true, 26);
                snake(me, bp, hitAt + 320, true, -22);
                var tb = hitAt + flight + 260 + 90;
                bite(bp, o.bite.d, tb, true, true);
                floatText({ x: bp.x, y: bp.y - 34 }, '🐍 KẾT LIỄU', 'kbx-fx-num-atk', 24, tb + 260);
            }
        }
        if (o.shield > 0) floatText({ x: me.x, y: me.y + 8 }, '🛡 +' + o.shield, 'kbx-fx-num-shield', 30, 980);
    }

    // ======================= Edo Tensei hấp thụ =======================
    function absorb(S, p, o) {
        if (lite() || !o) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;
        var ae = o.ally && o.ally.id ? document.querySelector(sideEl(S, p, false) + ' .fighter[data-id="' + o.ally.id + '"]') : null;
        var from = pos(ae) || { x: me.x + rnd(-80, 80), y: me.y - 90 };
        // linh hồn bay vòng cung từ xác đồng đội về Kabuto (+ vệt)
        var soul = mk('kbx-fx-soul');
        var pts = arc({ x: from.x, y: from.y }, { x: me.x, y: me.y }, rnd(-46, 46), 10);
        flyAlong(soul, pts, 650, 0, 'ease-in-out', true);
        for (var i = 1; i <= 5; i++) {
            var tr = mk('kbx-fx-trail');
            flyAlong(tr, pts, 650, i * 36, 'ease-in-out', true);
        }
        ring(from, 2.4, 'soul', 0);
        // bùng khi hấp thụ
        ring(me, 3.4, 'soul', 650, true);
        ring(me, 2.2, 'gold', 700);
        sparks(me, 10, 38, 650);
        if (o.atkPct) floatText({ x: me.x, y: me.y - 18 }, 'ATK +' + o.atkPct + '%', 'kbx-fx-num-atk', 30, 700);
        if (o.shield > 0) floatText({ x: me.x, y: me.y + 6 }, '🛡 +' + o.shield, 'kbx-fx-num-shield', 30, 800);
        if (o.heal > 0) floatText({ x: me.x, y: me.y + 20 }, '+' + o.heal + ' HP', 'kbx-fx-num-heal', 30, 900);
    }

    return { cast: cast, absorb: absorb };
})();
