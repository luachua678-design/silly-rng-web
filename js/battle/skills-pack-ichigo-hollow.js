/* =====================================================================
   ICHIGO (HOLLOW) – Vasto Lorde: Hắc Nguyệt & Gran Rey Cero · c_mythic
   Đăng ký run 2 (ngay sau đòn đánh thường, trước khối villain).
   Trạng thái riêng: p._ihwInit, p._ihwStk (0..3), p._ihwFrenzy (bool), p._ihwLast (ms)
   Nạp SAU skills-12.js (và các skills-pack-* khác), TRƯỚC 04-battle-engine.js.
   Tương thích PvP 5v5 gương (dùng S.vsAllySel / S.vsFoeSel) & perf-low.
   ===================================================================== */
window.IhwFX = (function () {
    'use strict';
    var layer = null;
    var lite = function () {
        return document.documentElement.classList.contains('perf-low');
    };
    var rnd = function (a, b) {
        return a + Math.random() * (b - a);
    };

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'ihw-fx-layer';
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
        if (!el.animate) {
            setTimeout(function () { el.remove(); }, 0);
            return;
        }
        el.animate(frames, Object.assign({ duration: ms, easing: 'ease-out', fill: 'backwards' }, opts || {}));
        setTimeout(function () { el.remove(); }, ms + ((opts && opts.delay) || 0) + 80);
    }

    function allyFighterEl(S, p) {
        var sel = S.vsAllySel || '#player-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        if (S.pTeam && list.length) {
            var idx = S.pTeam.indexOf(p);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return document.querySelector(sel + ' .fighter[data-id="' + p.id + '"]');
    }

    function foeFighterEl(S, t) {
        var sel = S.vsFoeSel || '#enemy-side';
        var list = document.querySelectorAll(sel + ' .fighter');
        var team = S.vsFoeTeam || S.eTeam;
        if (team && list.length) {
            var idx = team.indexOf(t);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }

    function impact(to, big) {
        var ring = mk('ihw-fx-ring', to.x, to.y);
        play(ring, [
            { transform: 'scale(.2)', opacity: 1 },
            { transform: 'scale(' + (big ? 2.8 : 1.7) + ')', opacity: 0 }
        ], big ? 480 : 320);

        var slashes = big ? 3 : 2;
        for (var i = 0; i < slashes; i++) {
            var deg = rnd(-55, 55) + (i * 45);
            var sl = mk('ihw-fx-slash', to.x, to.y);
            play(sl, [
                { transform: 'rotate(' + deg + 'deg) scaleX(.2)', opacity: 1 },
                { transform: 'rotate(' + deg + 'deg) scaleX(' + (big ? 1.55 : 1.05) + ')', opacity: 0 }
            ], 340, { delay: i * 45 });
        }
    }

    function floatText(to, txt, cls) {
        var n = mk('ihw-fx-num ' + (cls || ''), to.x, to.y - 10, txt);
        play(n, [
            { transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
            { transform: 'translate(-50%,-95%) scale(1.15)', opacity: 1, offset: 0.22 },
            { transform: 'translate(-50%,-155%) scale(1)', opacity: 0 }
        ], 850);
    }

    function getsuga(S, p, main, extras, dmgMain, dmgSplash) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.ihw-core')) || allyEl);
        if (!from) return;

        var m = pos(foeFighterEl(S, main));
        if (m) {
            var dx = m.x - from.x, dy = m.y - from.y;
            var angle = Math.atan2(dy, dx) * (180 / Math.PI);
            var wave = mk('ihw-fx-crescent', from.x, from.y);
            play(wave, [
                { transform: 'rotate(' + angle + 'deg) scale(.45)', opacity: 0.95 },
                { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + angle + 'deg) scale(1.35)', opacity: 1 }
            ], 240, { easing: 'ease-in' });
            setTimeout(function () {
                impact(m, true);
                if (dmgMain > 0) floatText(m, '-' + dmgMain, '');
            }, 240);
        }

        extras.forEach(function (e, i) {
            var t = pos(foeFighterEl(S, e));
            if (!t) return;
            var dx2 = t.x - from.x, dy2 = t.y - from.y;
            var ang2 = Math.atan2(dy2, dx2) * (180 / Math.PI);
            setTimeout(function () {
                var w2 = mk('ihw-fx-crescent', from.x, from.y);
                play(w2, [
                    { transform: 'rotate(' + ang2 + 'deg) scale(.35)', opacity: 0.9 },
                    { transform: 'translate(' + dx2 + 'px,' + dy2 + 'px) rotate(' + ang2 + 'deg) scale(1)', opacity: 0.9 }
                ], 210, { easing: 'ease-in' });
                setTimeout(function () {
                    impact(t, false);
                    if (dmgSplash > 0) floatText(t, '-' + dmgSplash, '');
                }, 210);
            }, 90 + i * 75);
        });
    }

    function cero(S, p, main, allOthers, dmgMain, dmgAoe, healed) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.ihw-cero-orb')) || (allyEl && allyEl.querySelector('.ihw-core')) || allyEl);
        if (!from) return;

        var v = mk('ihw-fx-vig');
        v.style.setProperty('--x', from.x + 'px');
        v.style.setProperty('--y', from.y + 'px');
        play(v, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], 1050, { easing: 'linear' });

        var m = pos(foeFighterEl(S, main));
        if (m) {
            var dx = m.x - from.x, dy = m.y - from.y;
            var len = Math.hypot(dx, dy) || 1;
            var ang = Math.atan2(dy, dx) * (180 / Math.PI);
            var beam = mk('ihw-fx-beam', from.x, from.y);
            beam.style.width = len + 'px';
            play(beam, [
                { transform: 'rotate(' + ang + 'deg) scaleX(0) scaleY(.4)', opacity: 0.95 },
                { transform: 'rotate(' + ang + 'deg) scaleX(1) scaleY(1.35)', opacity: 1, offset: 0.35 },
                { transform: 'rotate(' + ang + 'deg) scaleX(1) scaleY(.15)', opacity: 0 }
            ], 520);
            setTimeout(function () {
                impact(m, true);
                if (dmgMain > 0) floatText(m, '-' + dmgMain, '');
            }, 190);
        }

        allOthers.forEach(function (e, i) {
            var t = pos(foeFighterEl(S, e));
            if (!t) return;
            setTimeout(function () {
                impact(t, false);
                if (dmgAoe > 0) floatText(t, '-' + dmgAoe, '');
            }, 240 + i * 50);
        });

        if (healed > 0) {
            floatText(from, '+' + healed, 'ihw-fx-num-heal');
        }
    }

    function frenzy(S, p, healed) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var c = pos((allyEl && allyEl.querySelector('.ihw-core')) || allyEl);
        if (!c) return;
        impact(c, true);
        if (healed > 0) floatText(c, '+' + healed, 'ihw-fx-num-heal');
    }

    return { getsuga: getsuga, cero: cero, frenzy: frenzy, allyFighterEl: allyFighterEl, lite: lite };
})();

BattleSkills.add(2, 'ichigo_hollow', function (S) {
    if (!S || !S.p || S.p.id !== 'ichigo_hollow') return;
    var p = S.p;
    var now = S.now;
    var target = S.target;

    // --- Khởi tạo lười đầu trận ---
    if (p._ihwInit === undefined) {
        p._ihwInit = true;
        p._ihwStk = 0;
        p._ihwFrenzy = false;
        p._ihwLast = 0;
        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.10);
    }

    // --- Điểm yếu: bị choáng giữa 2 nhịp mất 1 tầng [Áp Lực Hư] ---
    if (p._ihwLast && (p.stunnedUntil || 0) > p._ihwLast) {
        p._ihwStk = Math.max(0, p._ihwStk - 1);
    }
    p._ihwLast = now;

    function ihwText(txt, cls) {
        var host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') {
            host = document.getElementById('modal-battle') || document.body;
        }
        if (!host) host = document.body;
        var msg = document.createElement('div');
        msg.className = 'ihw-skill-text' + (cls ? ' ' + cls : '');
        msg.innerText = txt;
        host.appendChild(msg);
        setTimeout(function () { msg.remove(); }, 1800);
    }

    function pulse(cls, ms) {
        var fighter = IhwFX.allyFighterEl(S, p);
        var el = fighter ? fighter.querySelector('.ihw-container') : null;
        if (!el) return;
        el.classList.remove('ihw-skill-getsuga', 'ihw-active-cero', 'ihw-skill-frenzy');
        void el.offsetWidth;
        el.classList.add(cls);
        setTimeout(function () {
            if (el) el.classList.remove(cls);
        }, ms);
    }

    // --- Hư Hóa Cuồng Nộ: HP < 45%, 1 lần/trận ---
    if (!p._ihwFrenzy && p.currentHp > 0 && p.currentHp < p.maxHp * 0.45) {
        p._ihwFrenzy = true;
        var healFrenzy = Math.floor(p.maxHp * 0.18);
        p.currentHp = Math.min(p.maxHp, p.currentHp + healFrenzy);
        if (p.burns && p.burns.length) p.burns = [];
        p.atk = Math.floor(p.atk * 1.25);
        pulse('ihw-skill-frenzy', 1250);
        try { IhwFX.frenzy(S, p, healFrenzy); } catch (e) { }
        ihwText('👹 VASTO LORDE: HƯ HÓA CUỒNG NỘ!', 'frenzy');
    }

    if (!target || !S.aliveE || S.aliveE.length === 0) return;

    p._ihwStk = Math.min(3, (p._ihwStk || 0) + 1);
    var useCero = (p._ihwFrenzy && (p._ihwStk >= 2 || Math.random() < 0.35)) ||
        (p._ihwStk >= 2 && Math.random() < 0.18);
    var useGetsuga = !useCero && (p._ihwStk >= 3 || Math.random() < 0.24);

    if (!useCero && !useGetsuga) return;
    p._ihwStk = 0;

    if (useCero) {
        // === GRAN REY CERO ===
        var dmgMain = Math.floor(p.atk * S.dMult * 3.1);
        var dmgAoe = Math.floor(p.atk * S.dMult * 1.2);
        target.currentHp -= dmgMain;
        target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 700);

        var others = S.aliveE.filter(function (e) { return e.currentHp > 0 && e !== target; });
        others.forEach(function (e) {
            e.currentHp -= dmgAoe;
        });

        var lifesteal = Math.floor(p.maxHp * 0.12);
        p.currentHp = Math.min(p.maxHp, p.currentHp + lifesteal);

        pulse('ihw-active-cero', 1400);
        try { IhwFX.cero(S, p, target, others, dmgMain, dmgAoe, lifesteal); } catch (e) { }
        ihwText('🔴 GRAN REY CERO!!', 'cero');
    } else {
        // === HẮC NGUYỆT NHA THIÊN XUNG (BLACK GETSUGA) ===
        if (target.shield && target.shield > 0) {
            target.shield = Math.floor(target.shield * 0.5);
        }
        var dmgSlash = Math.floor(p.atk * S.dMult * 2.4);
        var dmgSplash = Math.floor(p.atk * S.dMult * 0.95);
        target.currentHp -= dmgSlash;

        if (!target.burns) target.burns = [];
        target.burns.push({
            damage: Math.max(1, Math.floor(p.atk * S.dMult * 0.18)),
            remaining: 3
        });

        var extras = S.aliveE
            .filter(function (e) { return e.currentHp > 0 && e !== target; })
            .sort(function () { return 0.5 - Math.random(); })
            .slice(0, 2);
        extras.forEach(function (e) {
            e.currentHp -= dmgSplash;
        });

        pulse('ihw-skill-getsuga', 1200);
        try { IhwFX.getsuga(S, p, target, extras, dmgSlash, dmgSplash); } catch (e) { }
        ihwText('⚔️ HẮC NGUYỆT NHA THIÊN XUNG!');
    }
});
