/* =====================================================================
   GOJO TEEN (gojo_teen_awakened) – Hách: Đảo Nghịch Cực Chi Phiên · c_mythic
   Đăng ký run 2 (ngay sau đòn đánh thường, trước khối villain).
   Trạng thái riêng: p._gawInit, p._gawStk (0..4), p._gawRctAt (mốc ms được dùng lại Đảo Nghịch), p._gawLast (mốc nhịp trước)
   Nạp SAU skills-12.js, TRƯỚC 04-battle-engine.js.
   Phần 1: GawFX – lớp FX fixed gắn <body> (chỉ hình ảnh; sát thương/hồi máu/choáng luôn tính trong JS ở Phần 2). Bỏ qua khi perf-low.
   Phần 2: BattleSkills.add(2, 'gojo_teen_awakened', ...)
   ===================================================================== */
window.GawFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () { return document.documentElement.classList.contains('perf-low'); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'gaw-fx-layer';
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
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }
    function foeEl(S, t) {
        var sel = S.vsFoeSel || '#enemy-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        var team = S.vsFoeTeam || S.eTeam;
        var i = team ? team.indexOf(t) : -1;
        if (i >= 0 && list[i]) return list[i];
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }
    function impact(to, big) {
        var ring = mk('gaw-fx-ring', to.x, to.y);
        play(ring, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (big ? 2.8 : 1.6) + ')', opacity: 0 }], big ? 520 : 340);
        var n = big ? 8 : 4;
        for (var i = 0; i < n; i++) {
            var deg = (360 / n) * i + rnd(-10, 10);
            var sp = mk('gaw-fx-spike', to.x, to.y);
            play(sp, [{ transform: 'rotate(' + deg + 'deg) scaleX(.2)', opacity: 1 }, { transform: 'rotate(' + deg + 'deg) scaleX(' + (big ? 1.6 : 1) + ')', opacity: 0 }], big ? 460 : 320);
        }
    }
    function floatText(to, txt, cls) {
        var n = mk('gaw-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
                 { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .2 },
                 { transform: 'translate(-50%,-150%) scale(1)', opacity: 0 }], 850);
    }
    function orb(from, to, delay, big, dmg) {
        setTimeout(function () {
            var dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
            var dur = Math.max(160, Math.min(300, len / 2.2));
            var o = mk('gaw-fx-orb' + (big ? ' gaw-fx-orb-big' : ''), from.x, from.y);
            play(o, [{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 1 }], dur, { easing: 'ease-in' });
            setTimeout(function () {
                impact(to, big);
                if (dmg > 0) floatText(to, '-' + dmg, '');
                if (to.el) {
                    var tgt = to.el;
                    tgt.style.transition = 'transform .12s';
                    tgt.style.transform = 'translateX(' + (dx > 0 ? 8 : -8) + 'px)';
                    setTimeout(function () { tgt.style.transform = ''; setTimeout(function () { tgt.style.transition = ''; }, 150); }, 130);
                }
            }, dur);
        }, delay);
    }

    /* Hách: vòng chú lực hội tụ (0.5s) → quả cầu đỏ bay ra, phụ kích theo sau; màn hình ám đỏ */
    function hach(S, p, main, extras, dmgMain, dmgSplash) {
        if (lite()) return;
        var self = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .gaw-orb'));
        var from = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .gaw-core'));
        if (!self || !from) return;
        var v = mk('gaw-fx-vig');
        v.style.setProperty('--x', from.x + 'px'); v.style.setProperty('--y', from.y + 'px');
        play(v, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], 1100, { easing: 'linear' });
        var m = pos(foeEl(S, main));
        if (m) orb(self, m, 520, true, dmgMain);
        extras.forEach(function (e, i) {
            var t = pos(foeEl(S, e));
            if (t) orb(self, t, 640 + i * 90, false, dmgSplash);
        });
    }
    /* Đảo Nghịch: trụ sáng vàng-đỏ + dấu cộng bay lên + số hồi */
    function reverse(p, healed) {
        if (lite()) return;
        var c = pos(document.querySelector('.fighter[data-id="' + p.id + '"] .gaw-core'));
        if (!c) return;
        var pil = mk('gaw-fx-pillar', c.x, c.y + 18);
        play(pil, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: .35 }, { transform: 'scaleY(1)', opacity: 0 }], 950);
        for (var i = 0; i < 6; i++) {
            var pl = mk('gaw-fx-plus', c.x + rnd(-22, 22), c.y + rnd(0, 14));
            play(pl, [{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { transform: 'translateY(-14px) scale(1)', opacity: 1, offset: .3 }, { transform: 'translateY(-46px) scale(1.1)', opacity: 0 }], rnd(800, 1100), { delay: i * 90 });
        }
        floatText(c, '+' + healed, 'gaw-fx-num-heal');
    }
    return { hach: hach, reverse: reverse, lite: lite };
})();

BattleSkills.add(2, 'gojo_teen_awakened', function (S) {
    var p = S.p;
    if (p.id !== 'gojo_teen_awakened') return;
    var now = S.now, target = S.target;

    // --- khởi tạo lười ---
    if (p._gawInit === undefined) {
        p._gawInit = true;
        p._gawStk = 0;
        p._gawRctAt = 0;
        p._gawLast = 0;
        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.12);   // Lục Nhãn Thức Tỉnh
    }

    // --- điểm yếu: vừa bị choáng giữa 2 nhịp → mất 2 tầng ---
    if (p._gawLast && (p.stunnedUntil || 0) > p._gawLast) p._gawStk = Math.max(0, p._gawStk - 2);
    p._gawLast = now;

    // --- text UI (#battle-title bị 21-nikke-game.css ẩn → gắn vào #modal-battle/body, fixed theo viewport) ---
    function gawText(txt, cls) {
        var host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (!host) host = document.body;
        var msg = document.createElement('div');
        msg.className = 'gaw-skill-text' + (cls ? ' ' + cls : '');
        msg.innerText = txt;
        host.appendChild(msg);
        setTimeout(function () { msg.remove(); }, 1800);
    }
    function pulse(cls, ms) {
        var el = document.querySelector('.fighter[data-id="' + p.id + '"] .gaw-container');
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
        setTimeout(function () { el.classList.remove(cls); }, ms);
    }

    // --- Thuật Thức Đảo Nghịch: HP < 40%, hồi chiêu 8s ---
    if (p.currentHp > 0 && p.currentHp < p.maxHp * 0.4 && now >= p._gawRctAt) {
        p._gawRctAt = now + 8000;
        var heal = Math.floor(p.maxHp * 0.22);
        p.currentHp = Math.min(p.maxHp, p.currentHp + heal);
        if (p.burns && p.burns.length) p.burns = [];
        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.10);
        pulse('gaw-skill-heal', 1400);
        try { GawFX.reverse(p, heal); } catch (e) { }
        gawText('✨ THUẬT THỨC ĐẢO NGHỊCH!', 'heal');
    }

    // --- Hách ---
    if (!target) return;
    p._gawStk = Math.min(4, p._gawStk + 1);
    var go = p._gawStk >= 4 || (p._gawStk >= 2 && Math.random() < 0.22);
    if (!go) return;
    p._gawStk = 0;

    var dmgMain = Math.floor(p.atk * S.dMult * 2.3);
    var dmgSplash = Math.floor(p.atk * S.dMult * 0.9);
    target.currentHp -= dmgMain;
    target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 600);

    var extras = S.aliveE.filter(function (e) { return e.currentHp > 0 && e !== target; })
        .sort(function () { return 0.5 - Math.random(); }).slice(0, 2);
    extras.forEach(function (e) {
        e.currentHp -= dmgSplash;
        e.stunnedUntil = Math.max(e.stunnedUntil || 0, now + 300);
    });

    p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.10));

    pulse('gaw-active', 1500);
    try { GawFX.hach(S, p, target, extras, dmgMain, dmgSplash); } catch (e) { }
    gawText('🔴 CỰC CHI PHIÊN: HÁCH!');
});
