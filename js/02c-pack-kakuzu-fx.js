/* =====================================================================
   KAKUZU (AKATSUKI) – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/choáng/đốt/khiên/hồi sinh/vàng tính trong js/battle/skills-08.js)
   Mẫu giống 02c-pack-kabuto-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API:
     KakuzuFX.cast(S, p, { hits:[{t, d, el:'fire'|'wind'|'bolt'}] })                 – Ngũ Hành Mặt Nạ
     KakuzuFX.revive(S, p, { hp, shield, atkPct, stunned:[enemy…], stunSec })       – Địa Oán Ngu hồi sinh
     KakuzuFX.loot(S, p, { t, n })                                                  – cướp vàng khi hạ gục
   Mốc thời gian (ms) khớp CSS 30-chars-kakuzu.css:
     Cast    chuẩn bị 0–560 (chỉ bung, mặt nạ bị hút) · thi triển 560–1100 (mặt nạ bay 340ms, trúng ~900+) · kết thúc 1100–2000 (mặt nạ quay về)
     Revive  chuẩn bị 0–900 (khâu lại) · bùng 900–1450 (tim đập, chỉ trói địch) · kết thúc 1450–2400
   ===================================================================== */
window.KakuzuFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var NS = 'http://www.w3.org/2000/svg';

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'kzx-fx-layer';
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
    // MỌI khung hình phải có opacity (phần tử ẩn tới khi tới lượt delay)
    function play(el, frames, ms, opts) {
        if (!el.animate) { setTimeout(function () { el.remove(); }, 0); return; }
        el.style.opacity = '0';
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    function sideEl(S, isFoe) {
        var allySel = S.vsAllySel || '#player-side';
        return isFoe ? (allySel === '#player-side' ? '#enemy-side' : '#player-side') : allySel;
    }
    function foeEls(S, targets) {
        var all = Array.prototype.slice.call(document.querySelectorAll(sideEl(S, true) + ' .fighter'));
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
        return document.querySelector(sideEl(S, false) + ' .fighter[data-id="' + p.id + '"]') || document.querySelector('.fighter[data-id="' + p.id + '"]');
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('kzx-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 1000, { delay: delay || 0 });
    }
    function ring(at, big, kind, delay, heavy) {
        var r = mk('kzx-fx-ring' + (kind ? ' kzx-fx-ring-' + kind : '') + (heavy ? ' kzx-fx-ring-big' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(' + big + ')', opacity: 0 }], 520, { delay: delay || 0 });
    }
    function flash(at, kind, big, delay) {
        var f = mk('kzx-fx-flash kzx-fx-flash-' + kind, at.x, at.y);
        play(f, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(' + big + ')', opacity: 0 }], 460, { delay: delay || 0 });
    }
    function sparks(at, n, dist, delay, kind) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('kzx-fx-spark kzx-fx-spark-' + (kind || 'fire'), at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 500), { delay: delay || 0 });
        }
    }
    function shake(el, strong, tint) {
        if (!el || !el.animate) return;
        var k = strong ? 6 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: tint, offset: .2 },
                    { translate: k + 'px 0', filter: tint, offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 520 : 360 });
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
    function flyAlong(el, pts, ms, delay, easing, fadeEnd, spin, s0, s1) {
        var o = pts[0];
        var frames = pts.map(function (q) {
            var sc = (s0 == null) ? 1 : (s0 + ((s1 == null ? s0 : s1) - s0) * q.o);
            return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px) rotate(' + ((spin || 0) * q.o) + 'deg) scale(' + sc + ')', offset: q.o, opacity: (fadeEnd && q.o > .92) ? 0 : 1 };
        });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }
    // sợi chỉ nối a → b: mọc ra (grow ms), giữ (hold ms), rồi mờ dần (180ms)
    function link(a, b, delay, grow, hold, kind) {
        var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var e = mk('kzx-fx-link' + (kind ? ' kzx-fx-link-' + kind : ''), a.x, a.y);
        e.style.width = L + 'px';
        var tot = grow + hold + 180, r = 'rotate(' + ang + 'deg) ';
        play(e, [{ transform: r + 'scaleX(0)', opacity: 1 },
                 { transform: r + 'scaleX(1)', opacity: 1, offset: grow / tot },
                 { transform: r + 'scaleX(1)', opacity: 1, offset: (grow + hold) / tot },
                 { transform: r + 'scaleX(1)', opacity: 0 }], tot, { delay: delay, easing: 'linear' });
    }
    // tia sét giật từ trên xuống (SVG zigzag, nhấp nháy)
    function bolt(to, delay) {
        var top = { x: to.x + rnd(-20, 20), y: to.y - 170 }, n = 7, pts = [], i;
        for (i = 0; i <= n; i++) {
            var t = i / n;
            pts.push((top.x + (to.x - top.x) * t + ((i > 0 && i < n) ? rnd(-15, 15) : 0)).toFixed(1) + ',' + (top.y + (to.y - top.y) * t).toFixed(1));
        }
        var s = document.createElementNS(NS, 'svg');
        s.setAttribute('class', 'kzx-fx-bolt'); s.setAttribute('width', '1'); s.setAttribute('height', '1');
        s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;opacity:0;';
        var g = document.createElementNS(NS, 'polyline');
        g.setAttribute('points', pts.join(' ')); g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#ffe840'); g.setAttribute('stroke-width', '7'); g.setAttribute('stroke-linejoin', 'round'); g.setAttribute('opacity', '.55');
        g.style.filter = 'drop-shadow(0 0 6px #ffe840)';
        var c = document.createElementNS(NS, 'polyline');
        c.setAttribute('points', pts.join(' ')); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', '2.4'); c.setAttribute('stroke-linejoin', 'round');
        s.appendChild(g); s.appendChild(c);
        getLayer().appendChild(s);
        if (s.animate) s.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: .25, offset: .26 }, { opacity: 1, offset: .42 }, { opacity: 0 }], { duration: 380, delay: delay });
        setTimeout(function () { s.remove(); }, 380 + delay + 80);
    }

    // ---------- trúng đòn theo nguyên tố ----------
    function hitFire(to, d, t) {
        flash(to, 'fire', 2, t);
        ring(to, 3, null, t, false);
        var fl = mk('kzx-fx-flame', to.x, to.y + 14);
        play(fl, [{ transform: 'scale(.4,.3)', opacity: 0 }, { transform: 'scale(1.2,1.25) translateY(-6px)', opacity: 1, offset: .3 }, { transform: 'scale(.8,1.7) translateY(-26px)', opacity: 0 }], 620, { delay: t });
        for (var i = 0; i < 9; i++) {
            var e = mk('kzx-fx-ember', to.x + rnd(-14, 14), to.y + rnd(0, 12)), rise = rnd(34, 72), dr = rnd(-18, 18);
            play(e, [{ transform: 'translate(0,0) scale(.7)', opacity: 0 },
                     { transform: 'translate(' + dr * .4 + 'px,' + -rise * .35 + 'px) scale(1)', opacity: 1, offset: .25 },
                     { transform: 'translate(' + dr + 'px,' + -rise + 'px) scale(.3)', opacity: 0 }], rnd(520, 780), { delay: t + i * 35 });
        }
        sparks(to, 8, 40, t, 'fire');
        setTimeout(function () { shake(to.el, false, 'brightness(1.8) sepia(1) saturate(5) hue-rotate(-20deg)'); }, t);
        floatText(to, '-' + d, 'kzx-fx-num-big kzx-fx-num-fire', 32, t + 20);
        floatText({ x: to.x, y: to.y - 22 }, '🔥 THIÊU ĐỐT', 'kzx-fx-num-fire', 22, t + 480);
    }
    function hitWind(to, d, t) {
        flash(to, 'wind', 1.8, t);
        ring(to, 3.2, 'wind', t, false);
        [-1, 1].forEach(function (s, k) {
            var sl = mk('kzx-fx-slash', to.x, to.y);
            play(sl, [{ transform: 'rotate(' + (s * 40 - 30) + 'deg) scale(.4)', opacity: 0 },
                      { transform: 'rotate(' + (s * 40 + 40) + 'deg) scale(1.1)', opacity: 1, offset: .35 },
                      { transform: 'rotate(' + (s * 40 + 150) + 'deg) scale(1.5)', opacity: 0 }], 440, { delay: t + k * 70 });
        });
        sparks(to, 9, 46, t, 'wind');
        setTimeout(function () { shake(to.el, false, 'brightness(1.7) sepia(1) saturate(4) hue-rotate(120deg)'); }, t);
        floatText(to, '-' + d, 'kzx-fx-num-big kzx-fx-num-wind', 32, t + 20);
        floatText({ x: to.x, y: to.y - 22 }, '💫 CHOÁNG', 'kzx-fx-num-wind', 22, t + 480);
    }
    function hitBolt(to, d, t) {
        bolt(to, Math.max(0, t - 90));
        flash(to, 'bolt', 2.2, t);
        ring(to, 3.4, 'bolt', t, true);
        sparks(to, 12, 48, t, 'bolt');
        setTimeout(function () { shake(to.el, true, 'brightness(2.2) sepia(1) saturate(5) hue-rotate(5deg)'); }, t);
        floatText(to, '-' + d, 'kzx-fx-num-big kzx-fx-num-bolt', 32, t + 20);
        floatText({ x: to.x, y: to.y - 22 }, '⚡ XUYÊN GIÁP', 'kzx-fx-num-bolt', 22, t + 480);
    }

    // ======================= Ngũ Hành Mặt Nạ =======================
    function cast(S, p, o) {
        if (lite() || !o || !o.hits || !o.hits.length) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;
        var els = foeEls(S, o.hits.map(function (h) { return h.t; }));
        var tos = els.map(function (e) { return pos(e); });

        // hướng lao tới (CSS --kzx-dx/dy)
        var cont = fe.querySelector('.kakuzu-container'), first = tos.filter(Boolean)[0];
        if (cont && first) {
            var vx = first.x - me.x, vy = first.y - me.y, L = Math.hypot(vx, vy) || 1;
            cont.style.setProperty('--kzx-dx', String(Math.round(vx / L * 12)));
            cont.style.setProperty('--kzx-dy', String(Math.round(vy / L * 12)));
        }

        // ---- Pha 1 · chuẩn bị (0–560ms): trận đồ mở, sợi chỉ bung, chakra đen bị hút vào, 3 mặt nạ lao vào ngực ----
        var sg = mk('kzx-fx-sigil', me.x, me.y + 18);
        play(sg, [{ transform: 'scale(.3) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(60deg)', opacity: .95, offset: .45 },
                  { transform: 'scale(1.35) rotate(150deg)', opacity: 0 }], 1000, { easing: 'ease-out' });
        var scr = mk('kzx-fx-screen');
        play(scr, [{ opacity: 0 }, { opacity: .9, offset: .3 }, { opacity: 0 }], 1200, { easing: 'linear' });
        for (var i = 0; i < 7; i++) {
            var ang = i * (360 / 7) + rnd(-14, 14), len = rnd(46, 82);
            var th = mk('kzx-fx-thread', me.x, me.y); th.style.width = len + 'px';
            play(th, [{ transform: 'rotate(' + ang + 'deg) scaleX(0)', opacity: 1 },
                      { transform: 'rotate(' + (ang + 10) + 'deg) scaleX(1)', opacity: 1, offset: .5 },
                      { transform: 'rotate(' + (ang + 30) + 'deg) scaleX(.9)', opacity: 0 }], 720, { delay: i * 28 });
        }
        for (i = 0; i < 12; i++) {
            var a2 = rnd(0, 6.283), r2 = rnd(48, 96), m = mk('kzx-fx-mote');
            flyAlong(m, arc({ x: me.x + Math.cos(a2) * r2, y: me.y + Math.sin(a2) * r2 }, me, rnd(-24, 24), 6), rnd(320, 430), i * 28, 'ease-in');
        }
        var rc = mk('kzx-fx-ring kzx-fx-ring-dark', me.x, me.y);
        play(rc, [{ transform: 'scale(3.2)', opacity: 0 }, { transform: 'scale(2.2)', opacity: .9, offset: .3 }, { transform: 'scale(.4)', opacity: 1 }], 500);

        // ---- Pha 2 · thi triển (560–1100ms): mặt nạ phóng tới từng địch, chỉ nối theo ----
        var launch = 560, fly = 340;
        ring(me, 4.4, 'dark', launch + 10, true);
        flash(me, 'dark', 2.2, launch);
        var sf = mk('kzx-fx-screen-flash');
        play(sf, [{ opacity: 0 }, { opacity: .5, offset: .2 }, { opacity: 0 }], 460, { delay: launch + 20, easing: 'linear' });
        tos.forEach(function (to, k) {
            if (!to) return;
            var h = o.hits[k], kind = h.el || 'fire', t0 = launch + k * 70, tHit = t0 + fly;
            var mask = mk('kzx-fx-mask kzx-fx-mask-' + kind, me.x, me.y);
            flyAlong(mask, arc(me, to, (k - 1) * 34, 12), fly, t0, 'cubic-bezier(.4,.1,.7,.6)', true, 540 + k * 90, .55, 1.15);
            for (var q = 1; q <= 4; q++) {
                var orb = mk('kzx-fx-orb kzx-fx-orb-' + kind, me.x, me.y);
                flyAlong(orb, arc(me, to, (k - 1) * 34, 12), fly, t0 + q * 28, 'cubic-bezier(.4,.1,.7,.6)', true, 0, 1 - q * .15, 1 - q * .2);
            }
            link(me, to, t0, fly, 380, kind);
            if (kind === 'wind') hitWind(to, h.d, tHit);
            else if (kind === 'bolt') hitBolt(to, h.d, tHit);
            else hitFire(to, h.d, tHit);
            // ---- Pha 3 · kết thúc (1100–2000ms): mặt nạ lao ngược về chủ nhân ----
            var back = mk('kzx-fx-mask kzx-fx-mask-' + kind, to.x, to.y);
            flyAlong(back, arc(to, me, -(k - 1) * 26, 10), 420, tHit + 260, 'ease-in-out', true, -360, 1, .6);
        });
        var bk = launch + fly + 260 + 420;
        ring(me, 3, 'gold', bk, false);
        sparks(me, 8, 34, bk, 'dark');
    }

    // ======================= Địa Oán Ngu · hồi sinh =======================
    function revive(S, p, o) {
        if (lite() || !o) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;

        // ---- Pha 1 · chuẩn bị (0–900ms): trận đồ co lại, chỉ khâu dồn vào xác, vết khâu ✕ hiện dần ----
        var sg = mk('kzx-fx-sigil', me.x, me.y + 18);
        play(sg, [{ transform: 'scale(1.7) rotate(0deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(-80deg)', opacity: 1, offset: .5 },
                  { transform: 'scale(.4) rotate(-180deg)', opacity: 1, offset: .75 }, { transform: 'scale(2.4) rotate(-260deg)', opacity: 0 }], 1100, { easing: 'ease-in-out' });
        var scr = mk('kzx-fx-screen');
        play(scr, [{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1, offset: .6 }, { opacity: 0 }], 1400, { easing: 'linear' });
        for (var i = 0; i < 16; i++) {
            var a2 = rnd(0, 6.283), r2 = rnd(54, 110), m = mk('kzx-fx-mote');
            flyAlong(m, arc({ x: me.x + Math.cos(a2) * r2, y: me.y + Math.sin(a2) * r2 }, me, rnd(-30, 30), 6), rnd(420, 560), 80 + i * 34, 'ease-in');
        }
        for (i = 0; i < 6; i++) {
            var st = mk('kzx-fx-stitch', me.x + rnd(-15, 15), me.y + rnd(-14, 16), '✕');
            play(st, [{ transform: 'scale(.3) rotate(0deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(20deg)', opacity: 1, offset: .35 },
                      { transform: 'scale(1) rotate(-10deg)', opacity: 1, offset: .75 }, { transform: 'scale(1.6) rotate(10deg)', opacity: 0 }], 780, { delay: 120 + i * 80 });
        }

        // ---- Pha 2 · bùng (900–1450ms): chớp trắng, 5 trái tim bung ra, chỉ trói toàn bộ địch ----
        var burst = 900;
        flash(me, 'dark', 3, burst);
        ring(me, 5, 'dark', burst, true);
        ring(me, 3.2, 'gold', burst + 90);
        var sf = mk('kzx-fx-screen-flash');
        play(sf, [{ opacity: 0 }, { opacity: .8, offset: .18 }, { opacity: 0 }], 620, { delay: burst, easing: 'linear' });
        for (i = 0; i < 5; i++) {
            var hang = -90 + (i - 2) * 38, rr = rnd(44, 66), hh = mk('kzx-fx-heart', me.x, me.y, '♥');
            var tx = Math.cos(hang * Math.PI / 180) * rr, ty = Math.sin(hang * Math.PI / 180) * rr - 6, keep = i < 3;
            play(hh, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 },
                      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(1.5)', opacity: 1, offset: .4 },
                      { transform: 'translate(' + (keep ? 0 : tx * 1.3) + 'px,' + (keep ? 0 : ty * 1.3 - 16) + 'px) scale(' + (keep ? .4 : 1.9) + ')', opacity: 0 }], 760, { delay: burst + i * 30 });
        }
        sparks(me, 14, 52, burst, 'dark');
        var foes = (o.stunned || []);
        var els = foeEls(S, foes);
        els.forEach(function (e, k) {
            var to = pos(e); if (!to) return;
            link(me, to, burst + 120 + k * 50, 260, 520, null);
            ring(to, 2.2, 'dark', burst + 380 + k * 50);
            floatText({ x: to.x, y: to.y - 18 }, '💫 CHOÁNG ' + (o.stunSec || .6) + 's', 'kzx-fx-num-stun', 24, burst + 420 + k * 50);
        });

        // ---- Pha 3 · kết thúc (1450–2400ms): chữ nổi ----
        if (o.hp > 0) floatText({ x: me.x, y: me.y - 14 }, '♥ HỒI SINH +' + o.hp, 'kzx-fx-num-big kzx-fx-num-heal', 34, burst + 160);
        if (o.atkPct) floatText({ x: me.x, y: me.y + 4 }, 'ATK +' + o.atkPct + '%', 'kzx-fx-num-atk', 30, burst + 320);
        if (o.shield > 0) floatText({ x: me.x, y: me.y + 18 }, '🛡 +' + o.shield, 'kzx-fx-num-shield', 30, burst + 480);
    }

    // ======================= Cướp vàng =======================
    function loot(S, p, o) {
        if (lite() || !o) return;
        var fe = myEl(S, p); if (!fe) return;
        var me = pos(fe); if (!me) return;
        var te = foeEls(S, [o.t])[0], from = pos(te) || { x: me.x + rnd(-60, 60), y: me.y - 70 };
        for (var i = 0; i < 4; i++) {
            var c = mk('kzx-fx-coin');
            flyAlong(c, arc({ x: from.x + rnd(-8, 8), y: from.y + rnd(-6, 6) }, me, rnd(-30, 30), 8), 520, i * 70, 'ease-in', true, 540, 1, .6);
        }
        ring(me, 2.2, 'gold', 520 + 3 * 70);
        floatText({ x: me.x, y: me.y - 20 }, '+' + o.n + ' 🪙', 'kzx-fx-num-gold', 28, 560);
    }

    return { cast: cast, revive: revive, loot: loot };
})();
