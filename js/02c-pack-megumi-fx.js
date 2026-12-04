/* =====================================================================
   MEGUMI FUSHIGURO – lớp FX gắn <body> (chỉ là hình ảnh; sát thương/khiên/choáng tính trong js/battle/skills-03.js)
   Mẫu giống 02c-pack-geto-fx.js: FX vẫn chạy khi nhân vật bị thay bằng ảnh. Bỏ qua hoàn toàn khi perf-low.
   API: MegumiFX.cast(S,p,'mgm-active-<dogs|nue|ele|domain>',ms,nextIdx) – bật class đó trên .megumi-container (chạy cả perf-low)
        MegumiFX.dogs(S,p,target,[d1,d2],shield)  · MegumiFX.nue(S,p,[{t,d}])
        MegumiFX.tide(S,p,[{t,d}],shield)         · MegumiFX.domain(S,p,[{t,d}])
   CSS: css/30-chars-megumi.css (.mgm-fx-*)
   ===================================================================== */
window.MegumiFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var SVGNS = 'http://www.w3.org/2000/svg';

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'mgm-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, bottom: r.bottom, left: r.left, right: r.right, top: r.top };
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
    function myFighter(S, p) {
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
    function selfPos(S, p) {
        var fe = myFighter(S, p); if (!fe) return null;
        var po = pos(fe.querySelector('.mgm-pool')) || pos(fe);
        return po;
    }
    function floatText(to, txt, cls, dy, delay) {
        var n = mk('mgm-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,' + (-90 - (dy || 26)) + '%) scale(1)', opacity: 0 }], 900, { delay: delay || 0 });
    }
    function ring(at, big, dark, delay) {
        var r = mk('mgm-fx-ring' + (dark ? ' mgm-fx-ring-dark' : ''), at.x, at.y);
        play(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big || 1.6) + ')', opacity: 0 }], big > 2 ? 640 : 380, { delay: delay || 0 });
    }
    function sparks(at, n, dist, cls, delay) {
        for (var i = 0; i < n; i++) {
            var deg = rnd(0, 360), d = rnd(dist * .5, dist);
            var s = mk('mgm-fx-spark ' + (cls || ''), at.x, at.y);
            play(s, [{ transform: 'rotate(' + deg + 'deg) translateX(3px)', opacity: 1 },
                     { transform: 'rotate(' + deg + 'deg) translateX(' + d + 'px) scaleX(.3)', opacity: 0 }], rnd(300, 480), { delay: delay || 0 });
        }
    }
    function shake(el, strong) {
        if (!el || !el.animate) return;
        var k = strong ? 5 : 3;
        el.animate([{ translate: '0 0', filter: 'none' },
                    { translate: -k + 'px 0', filter: 'brightness(.6) saturate(1.4)', offset: .2 },
                    { translate: k + 'px 0', filter: 'brightness(.6) saturate(1.4)', offset: .45 },
                    { translate: -k / 2 + 'px 0', offset: .7 },
                    { translate: '0 0', filter: 'none' }], { duration: strong ? 520 : 320 });
    }
    /* Đường cong bậc 2 a → b */
    function arc(a, b, bend, steps) {
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var cx = mx - dy / len * bend, cy = my + dx / len * bend, pts = [];
        for (var i = 0; i <= steps; i++) {
            var t = i / steps, u = 1 - t;
            pts.push({ x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, o: t });
        }
        return pts;
    }
    function flyAlong(el, pts, ms, delay, easing, flip) {
        var o = pts[0];
        var frames = pts.map(function (q) {
            return { transform: 'translate(' + (q.x - o.x) + 'px,' + (q.y - o.y) + 'px)' + (flip ? ' scaleX(' + flip + ')' : ''), offset: q.o, opacity: 1 };
        });
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        play(el, frames, ms, { delay: delay || 0, easing: easing || 'ease-in' });
    }
    /* Tia sét gãy khúc a → b (SVG), nhấp nháy rồi tắt */
    function bolt(a, b, delay, ms) {
        var segs = 7, pts = [a.x + ',' + a.y];
        for (var i = 1; i < segs; i++) {
            var t = i / segs;
            pts.push((a.x + (b.x - a.x) * t + rnd(-11, 11)).toFixed(1) + ',' + (a.y + (b.y - a.y) * t + rnd(-6, 6)).toFixed(1));
        }
        pts.push(b.x + ',' + b.y);
        var s = document.createElementNS(SVGNS, 'svg');
        s.setAttribute('class', 'mgm-fx-svg');
        [['#ffb400', 7, .55], ['#fff6c9', 2.4, 1]].forEach(function (c) {
            var pl = document.createElementNS(SVGNS, 'polyline');
            pl.setAttribute('points', pts.join(' ')); pl.setAttribute('fill', 'none');
            pl.setAttribute('stroke', c[0]); pl.setAttribute('stroke-width', c[1]); pl.setAttribute('stroke-linecap', 'round');
            pl.setAttribute('stroke-linejoin', 'round'); pl.setAttribute('opacity', c[2]);
            s.appendChild(pl);
        });
        getLayer().appendChild(s);
        play(s, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .3, offset: .35 }, { opacity: 1, offset: .55 }, { opacity: 0 }], ms || 420, { delay: delay || 0, easing: 'linear' });
    }
    function slash(at, delay, big) {
        for (var i = 0; i < 3; i++) {
            var c = mk('mgm-fx-claw', at.x + (i - 1) * 6, at.y + (i - 1) * 3);
            var ang = -35 + i * 3;
            play(c, [{ transform: 'rotate(' + ang + 'deg) scaleX(0)', opacity: 0 },
                     { transform: 'rotate(' + ang + 'deg) scaleX(' + (big || 1) + ')', opacity: 1, offset: .35 },
                     { transform: 'rotate(' + ang + 'deg) scaleX(' + (big || 1) + ') translateX(6px)', opacity: 0 }], 360, { delay: (delay || 0) + i * 35 });
        }
    }

    /* Bật class thi triển trên .megumi-container + cập nhật con thức thần kế tiếp. Không phụ thuộc perf-low. */
    function cast(S, p, kind, ms, nextIdx) {
        var fe = myFighter(S, p); if (!fe) return;
        var el = fe.querySelector('.megumi-container'); if (!el) return;
        if (nextIdx != null) el.setAttribute('data-next', String(nextIdx));
        var cls = kind;  /* tên class đầy đủ (mgm-active-dogs|nue|ele|domain) — viết thẳng trong skills-03.js để studio đọc được */
        el.classList.remove('mgm-active-dogs', 'mgm-active-nue', 'mgm-active-ele', 'mgm-active-domain');
        void el.offsetWidth;
        el.classList.add(cls);
        setTimeout(function () { el.classList.remove(cls); }, ms);
    }

    /* Ngọc Khuyển: hai con chó (đen/trắng) nhảy từ vũng Ảnh tới mục tiêu, cào/cắn song song */
    function dogs(S, p, target, dmgs, shield) {
        if (lite()) return;
        var from = selfPos(S, p), fe = foeEl(S, target), to = pos(fe); if (!from || !to) return;
        dmgs.forEach(function (d, i) {
            var dog = mk('mgm-fx-dog' + (i ? ' mgm-fx-dog-w' : ''));
            var a = { x: from.x + (i ? 14 : -14), y: from.y };
            var b = { x: to.x + (i ? 8 : -8), y: to.y + (i ? 6 : -6) };
            var delay = 300 + i * 170;
            flyAlong(dog, arc(a, b, i ? -34 : 34, 8), 380, delay, 'ease-in', b.x < a.x ? -1 : 1);
            var tHit = delay + 380;
            slash(b, tHit, 1);
            sparks(b, 6, 28, '', tHit);
            floatText({ x: b.x, y: b.y - 6 - i * 8 }, '-' + d, 'mgm-fx-num-big', 30, tHit + 40);
        });
        shake(fe, false);
        setTimeout(function () { shake(fe, false); }, 470);
        if (shield > 0) floatText({ x: from.x, y: from.y - 26 }, '+' + shield + ' 🛡', 'mgm-fx-num-shd', 26, 850);
    }

    /* Nue: chim sét lao từ trên cao xuống mục tiêu chính, tia sét nhảy sang các mục tiêu phụ */
    function nue(S, p, hits) {
        if (lite() || !hits.length) return;
        var from = selfPos(S, p); if (!from) return;
        var pts = hits.map(function (h) { return pos(foeEl(S, h.t)); });
        if (!pts[0]) return;
        var top = { x: pts[0].x - 40, y: Math.max(20, pts[0].y - 190) };
        var bird = mk('mgm-fx-nue');
        flyAlong(bird, arc({ x: from.x, y: from.y - 10 }, top, 30, 6), 340, 250, 'ease-out');
        var bird2 = mk('mgm-fx-nue');
        flyAlong(bird2, arc(top, pts[0], -25, 6), 260, 600, 'ease-in');
        var tHit = 860;
        bolt(top, pts[0], tHit - 30, 460);
        var fl = mk('mgm-fx-flash mgm-fx-flash-y', pts[0].x, pts[0].y);
        play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .3 }, { transform: 'scale(2)', opacity: 0 }], 420, { delay: tHit });
        sparks(pts[0], 10, 40, 'mgm-fx-spark-y', tHit);
        floatText(pts[0], '-' + hits[0].d, 'mgm-fx-num-big mgm-fx-num-y', 30, tHit + 60);
        shake(foeEl(S, hits[0].t), true);
        for (var i = 1; i < hits.length; i++) {
            if (!pts[i]) continue;
            var t2 = tHit + 160 * i;
            bolt(pts[i - 1] || pts[0], pts[i], t2, 380);
            sparks(pts[i], 7, 30, 'mgm-fx-spark-y', t2);
            floatText(pts[i], '-' + hits[i].d, 'mgm-fx-num-y', 26, t2 + 60);
            shake(foeEl(S, hits[i].t), false);
        }
    }

    /* Đại Tượng: con sóng nước quét ngang bên địch, bắn bọt nước */
    function tide(S, p, hits, shield) {
        if (lite() || !hits.length) return;
        var from = selfPos(S, p);
        var side = pos(document.querySelector(S.vsFoeSel || '#enemy-side')); if (!side) return;
        var vw = window.innerWidth;
        var w = mk('mgm-fx-wave', side.left - 10, side.bottom - 6);
        w.style.width = (side.w + 20) + 'px';
        play(w, [{ transform: 'translateX(' + (-vw * .6) + 'px) scaleY(.3)', opacity: 0 },
                 { transform: 'translateX(' + (-side.w * .25) + 'px) scaleY(1)', opacity: 1, offset: .35 },
                 { transform: 'translateX(' + (side.w * .1) + 'px) scaleY(1.15)', opacity: 1, offset: .7 },
                 { transform: 'translateX(' + (vw * .5) + 'px) scaleY(.5)', opacity: 0 }], 1000, { delay: 350, easing: 'ease-in-out' });
        hits.forEach(function (h, i) {
            var to = pos(foeEl(S, h.t)); if (!to) return;
            var td = 650 + i * 110;
            for (var k = 0; k < 6; k++) {
                var dr = mk('mgm-fx-drop', to.x + rnd(-14, 14), to.y + rnd(0, 18));
                play(dr, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-22, 22) + 'px,' + rnd(-38, -14) + 'px)', opacity: 0 }], 520, { delay: td });
            }
            floatText(to, '-' + h.d, 'mgm-fx-num-big mgm-fx-num-b', 28, td + 50);
            setTimeout(function () { shake(foeEl(S, h.t), false); }, td);
        });
        if (from && shield > 0) floatText({ x: from.x, y: from.y - 26 }, '+' + shield + ' 🛡', 'mgm-fx-num-shd', 26, 900);
    }

    /* Khảm Hợp Ám Ế Đình: tối sầm, vũng Ảnh lan, tay bóng trồi lên từ chân kẻ địch, đôi mắt trắng, nghiền nát */
    function domain(S, p, hits) {
        if (lite()) return;
        var from = selfPos(S, p); if (!from) return;
        var t = mk('mgm-fx-tint'); t.style.setProperty('--x', from.x + 'px'); t.style.setProperty('--y', from.y + 'px');
        play(t, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .78 }, { opacity: 0 }], 2500, { easing: 'linear' });
        ring(from, 5, true, 0); ring(from, 7, true, 220);
        ring(from, 4, false, 420);
        hits.forEach(function (h, i) {
            var fe = foeEl(S, h.t), to = pos(fe); if (!to) return;
            var base = 650 + i * 110;
            for (var k = 0; k < 4; k++) {
                var hd = mk('mgm-fx-hand', to.x + (k - 1.5) * 11, to.bottom - 2);
                hd.style.marginTop = '-34px';
                var lean = (k - 1.5) * 10;
                play(hd, [{ transform: 'scaleY(0) rotate(' + lean + 'deg)', opacity: 0 },
                          { transform: 'scaleY(1.1) rotate(' + lean + 'deg)', opacity: 1, offset: .3 },
                          { transform: 'scaleY(1.5) rotate(' + (lean * 1.6) + 'deg)', opacity: 1, offset: .75 },
                          { transform: 'scaleY(.2) rotate(' + lean + 'deg)', opacity: 0 }], 1100, { delay: base + k * 50, easing: 'ease-in-out' });
            }
            var ey = mk('mgm-fx-eyes', to.x, to.y - (to.h || 40) / 2 - 8);
            play(ey, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .25 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 1100, { delay: base + 150 });
            var tHit = base + 800;
            var fl = mk('mgm-fx-flash', to.x, to.y);
            play(fl, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: .3 }, { transform: 'scale(2.2)', opacity: 0 }], 520, { delay: tHit });
            sparks(to, 10, 46, '', tHit);
            floatText(to, '-' + h.d, 'mgm-fx-num-big', 34, tHit + 80);
            setTimeout(function () { shake(fe, true); }, tHit);
        });
        var endAt = 650 + hits.length * 110 + 1000;
        var cr = mk('mgm-fx-flash', from.x, from.y);
        play(cr, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.6)', opacity: 1, offset: .3 }, { transform: 'scale(3.4)', opacity: 0 }], 700, { delay: Math.min(endAt, 1700) });
        floatText({ x: from.x, y: from.y - 30 }, 'ATK +20%', 'mgm-fx-num-big', 30, Math.min(endAt, 1700) + 100);
    }
    return { cast: cast, dogs: dogs, nue: nue, tide: tide, domain: domain };
})();
