/* =====================================================================
   RIN TOHSAKA – FX (không thêm nhân vật, chỉ cung cấp hiệu ứng)
   - Không ES module; dùng <script> thường; không thư viện ngoài.
   - Mọi FX nằm trong 1 lớp .rtj-fx-layer gắn vào <body> nên bay được tới
     kẻ địch và vẫn chạy khi nhân vật bị thay bằng ảnh qua manifest.
   - Engine truyền callback (onRuby, onTopaz...) → sát thương được tính đúng
     lúc hiệu ứng "trúng", nên hình và số liệu luôn khớp.
   ===================================================================== */
(function () {
    'use strict';

    const COL = {
        ruby:     { c: '#ff3b55', d: '#7a0c28' },
        topaz:    { c: '#ffd12e', d: '#a86a00' },
        sapphire: { c: '#3fa0ff', d: '#13338f' },
        prism:    { c: '#ff7ad9', d: '#5b2bd6' }
    };
    // Mốc thời gian từng pha (ms) – phải khớp với CSS 30-chars-rin.css
    const T = {
        triple: { prep: 520, cast: 700,  end: 600 },
        ultra:  { prep: 700, cast: 1300, end: 700 }
    };
    const PHASES = ['rtj-prep', 'rtj-cast', 'rtj-end', 'rtj-ultra', 'rtj-pulse'];
    let layer = null;
    let token = 0;

    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'rtj-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function center(el) {
        if (!el || !el.getBoundingClientRect) return null;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    }
    function canAnimate(el) { return !!el && typeof el.animate === 'function'; }
    // Trận còn diễn ra = modal trận đang hiện và màn kết quả chưa bật
    function live() {
        const m = document.getElementById('modal-battle');
        if (!m || m.getClientRects().length === 0) return false;
        const r = document.getElementById('nkb-result');
        return !(r && r.classList.contains('on'));
    }
    let watcher = null;
    function watch() {
        if (watcher) return;
        watcher = setInterval(() => {
            if (!layer || !layer.isConnected) { clearInterval(watcher); watcher = null; return; }
            if (!live()) layer.innerHTML = '';                      // hết trận: dọn FX đang dở
            if (!layer.childElementCount && !live()) { clearInterval(watcher); watcher = null; }
        }, 150);
    }
    function put(el) {                                              // gắn vào lớp FX nếu trận còn diễn ra
        if (!live()) return el;
        getLayer().appendChild(el);
        watch();
        return el;
    }
    function add(html, extraClass) {
        const d = document.createElement('div');
        if (extraClass) d.className = extraClass;
        if (html) d.innerHTML = html;
        return put(d);
    }
    function drop(el, ms) {
        setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); }, ms);
    }
    function later(ms, fn) { return setTimeout(fn, ms); }

    // ---------- Các khối FX cơ bản ----------
    function circle(pos, c1, c2, life, size) {
        if (!pos) return;
        const el = add('<i class="rtj-ca"></i><i class="rtj-cb"></i><i class="rtj-cc"></i><i class="rtj-cd"></i>', 'rtj-fx-circle');
        el.style.cssText = `left:${pos.x}px;top:${pos.y}px;--c1:${c1};--c2:${c2};` + (size ? `width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;` : '');
        if (canAnimate(el)) {
            el.animate([
                { opacity: 0, transform: 'scale(.3) rotate(-60deg)' },
                { opacity: .95, transform: 'scale(1) rotate(0deg)', offset: .22 },
                { opacity: .95, transform: 'scale(1.05) rotate(20deg)', offset: .8 },
                { opacity: 0, transform: 'scale(1.25) rotate(40deg)' }
            ], { duration: life, easing: 'ease-out', fill: 'forwards' });
        } else { el.style.opacity = .9; }
        drop(el, life + 80);
    }
    function orbEl(col, scale) {
        const el = add('<b></b>', 'rtj-fx-orb');
        el.style.setProperty('--c', col.c);
        el.style.setProperty('--d', col.d);
        el.style.transform = `translate(-100px,-100px) scale(${scale || 1})`;
        return el;
    }
    function burst(pos, col, scale) {
        if (!pos) return;
        let shards = '';
        for (let i = 0; i < 8; i++) shards += `<i style="--a:${i * 45}deg"></i>`;
        const el = add('<u></u><s></s>' + shards, 'rtj-fx-burst');
        el.style.cssText = `left:${pos.x}px;top:${pos.y}px;--c:${col.c};--s:${scale || 1};`;
        drop(el, 700);
    }
    function fly(from, to, col, dur, scale0, scale1, arc) {
        if (!from || !to) return;
        const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2 - (arc || 0);
        const frames = [
            { transform: `translate(${from.x}px,${from.y}px) scale(${scale0})`, opacity: 1 },
            { transform: `translate(${mx}px,${my}px) scale(${(scale0 + scale1) / 2 + .25})`, opacity: 1, offset: .5 },
            { transform: `translate(${to.x}px,${to.y}px) scale(${scale1})`, opacity: 1 }
        ];
        for (let i = 0; i < 5; i++) {              // đuôi mờ
            const g = orbEl(col, scale0);
            g.style.opacity = 0;
            if (canAnimate(g)) {
                g.animate(frames.map(f => Object.assign({}, f, { opacity: Math.max(.08, .5 - i * .1) })), {
                    duration: dur, delay: (i + 1) * 28, easing: 'cubic-bezier(.45,.05,.85,.55)', fill: 'both'
                });
            }
            drop(g, dur + 5 * 28 + 80);
        }
        const o = orbEl(col, scale0);
        if (canAnimate(o)) o.animate(frames, { duration: dur, easing: 'cubic-bezier(.45,.05,.85,.55)', fill: 'forwards' });
        drop(o, dur + 60);
    }
    function bolt(from, to) {
        if (!from || !to) return;
        const pts = [];
        const n = 8, dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let i = 0; i <= n; i++) {
            const k = i / n, j = (i === 0 || i === n) ? 0 : (Math.random() - .5) * 22;
            pts.push((from.x + dx * k + nx * j).toFixed(1) + ',' + (from.y + dy * k + ny * j).toFixed(1));
        }
        const d = 'M' + pts.join(' L');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'rtj-fx-bolt');
        svg.innerHTML = `<path class="rtj-bg" d="${d}"/><path class="rtj-bc" d="${d}"/>`;
        put(svg);
        if (canAnimate(svg)) svg.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .35, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 340, fill: 'forwards' });
        drop(svg, 380);
    }
    function ward(pos) {
        if (!pos) return;
        const el = add('', 'rtj-fx-ward');
        el.style.cssText = `left:${pos.x}px;top:${pos.y}px;`;
        if (canAnimate(el)) el.animate([
            { opacity: 0, transform: 'scale(.4)' },
            { opacity: 1, transform: 'scale(1)', offset: .3 },
            { opacity: .9, transform: 'scale(1.05)', offset: .75 },
            { opacity: 0, transform: 'scale(1.25)' }
        ], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
        drop(el, 1060);
    }
    function tint(pos, life, strength) {
        if (!pos) return;
        const el = add('', 'rtj-fx-tint');
        el.style.setProperty('--x', pos.x + 'px');
        el.style.setProperty('--y', pos.y + 'px');
        if (canAnimate(el)) el.animate([{ opacity: 0 }, { opacity: strength || 1, offset: .25 }, { opacity: 0 }], { duration: life, fill: 'forwards' });
        drop(el, life + 60);
    }
    function kaleido(pos) {
        if (!pos) return;
        const k = add('', 'rtj-fx-kal'), s = add('<i></i><i></i>', 'rtj-fx-star');
        k.style.cssText = `left:${pos.x}px;top:${pos.y}px;`;
        s.style.cssText = `left:${pos.x}px;top:${pos.y}px;`;
        if (canAnimate(k)) k.animate([
            { opacity: 0, transform: 'scale(.2) rotate(0deg)' },
            { opacity: 1, transform: 'scale(.9) rotate(120deg)', offset: .3 },
            { opacity: 0, transform: 'scale(1.6) rotate(260deg)' }
        ], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        if (canAnimate(s)) s.animate([
            { opacity: 0, transform: 'scale(.2) rotate(0deg)' },
            { opacity: 1, transform: 'scale(1) rotate(-90deg)', offset: .3 },
            { opacity: 0, transform: 'scale(1.5) rotate(-200deg)' }
        ], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        drop(k, 960); drop(s, 960);
    }

    // ---------- Điều khiển nhân vật ----------
    function container(rinEl) { return rinEl ? rinEl.querySelector('.rtj-container') : null; }

    function handPos(rinEl) {
        const f = rinEl && rinEl.querySelector('.rtj-figure');
        const c = center(f) || center(rinEl);
        return c ? { x: c.x + 9, y: c.y - 6 } : null;
    }
    function bodyPos(rinEl) {
        const f = rinEl && rinEl.querySelector('.rtj-figure');
        return center(f) || center(rinEl);
    }

    // Đặt số đá đang giữ (0..3). justCharged → vòng đá quay nhanh 1 nhịp.
    function setGems(rinEl, n, justCharged) {
        const c = container(rinEl);
        if (!c) return;
        c.setAttribute('data-gems', String(n));
        if (justCharged && n > 0) {
            c.classList.remove('rtj-pulse'); void c.offsetWidth; c.classList.add('rtj-pulse');
            setTimeout(() => c.classList.remove('rtj-pulse'), 1300);
            const pos = bodyPos(rinEl);
            if (pos) burst({ x: pos.x + Math.cos(n * 2.09) * 24, y: pos.y + Math.sin(n * 2.09) * 24 }, n === 1 ? COL.ruby : n === 2 ? COL.topaz : COL.sapphire, .45);
        }
    }

    // Chạy chuỗi class chuẩn bị → thi triển → kết thúc trên hình CSS
    function phase(rinEl, kind) {
        const c = container(rinEl);
        if (!c) return;
        const t = T[kind], tok = ++token;
        c._rtjTok = tok;
        c.classList.remove.apply(c.classList, PHASES);
        void c.offsetWidth;
        if (kind === 'ultra') c.classList.add('rtj-ultra');
        c.classList.add('rtj-prep');
        later(t.prep, () => { if (c._rtjTok !== tok) return; c.classList.remove('rtj-prep'); c.classList.add('rtj-cast'); });
        later(t.prep + t.cast, () => { if (c._rtjTok !== tok) return; c.classList.remove('rtj-cast'); c.classList.add('rtj-end'); });
        later(t.prep + t.cast + t.end, () => { if (c._rtjTok !== tok) return; c.classList.remove.apply(c.classList, PHASES); });
    }

    // ---------- TRIPLE JEWEL: Ruby → Topaz → Sapphire ----------
    // ctx: { rinEl, mainEl, secondEl, onRuby, onTopaz, onWard }
    function triple(ctx) {
        const call = fn => { try { if (fn) fn(); } catch (e) { console.error('RinFx', e); } };
        phase(ctx.rinEl, 'triple');
        const body = bodyPos(ctx.rinEl), hand = handPos(ctx.rinEl);
        const main = center(ctx.mainEl), second = center(ctx.secondEl) || main;
        circle(body, COL.ruby.c, COL.sapphire.c, 1750);
        later(T.triple.prep, () => setGems(ctx.rinEl, 0, false));
        // Ruby – quả cầu lửa bay tới mục tiêu chính
        later(T.triple.prep, () => fly(hand, main, COL.ruby, 380, .55, 1, 22));
        later(T.triple.prep + 380, () => { burst(main, COL.ruby, 1.15); call(ctx.onRuby); });
        // Topaz – tia sét giật vào mục tiêu thứ hai
        later(T.triple.prep + 190, () => bolt(hand, second));
        later(T.triple.prep + 250, () => { burst(second, COL.topaz, .95); call(ctx.onTopaz); });
        // Sapphire – khiên bao quanh Rin
        later(T.triple.prep + 500, () => { ward(body); call(ctx.onWard); });
    }

    // ---------- UNLIMITED JEWEL WORKS ----------
    // ctx: { rinEl, targets:[{el, hit}], mainEl, onFinale }
    function ultra(ctx) {
        const call = fn => { try { if (fn) fn(); } catch (e) { console.error('RinFx', e); } };
        phase(ctx.rinEl, 'ultra');
        const body = bodyPos(ctx.rinEl), hand = handPos(ctx.rinEl);
        const main = center(ctx.mainEl);
        const cols = [COL.ruby, COL.topaz, COL.sapphire];
        circle(body, COL.ruby.c, COL.sapphire.c, 2600, 190);
        tint(body, 2600, 1);
        later(T.ultra.prep, () => setGems(ctx.rinEl, 0, false));

        // Quả cầu ma lực tích tụ ở tay
        const charge = orbEl(COL.prism, .2);
        later(300, () => {
            if (hand && canAnimate(charge)) {
                charge.animate([
                    { transform: `translate(${hand.x}px,${hand.y}px) scale(.2)`, opacity: .2 },
                    { transform: `translate(${hand.x}px,${hand.y}px) scale(1.7)`, opacity: 1 }
                ], { duration: 1150, easing: 'ease-in', fill: 'forwards' });
            }
        });
        drop(charge, 1500);

        // Mưa đá lên từng kẻ địch (mỗi kẻ 4 viên rơi so le)
        ctx.targets.forEach((t, i) => {
            const pos = center(t.el);
            const base = T.ultra.prep + i * 130;
            for (let j = 0; j < 4; j++) {
                const col = cols[(i + j) % 3], delay = base + j * 70;
                later(delay, () => {
                    if (!pos) return;
                    const from = { x: pos.x + (j - 1.5) * 14, y: Math.max(8, pos.y - 190) };
                    const to = { x: pos.x + (j - 1.5) * 9, y: pos.y };
                    const o = orbEl(col, .8);
                    if (canAnimate(o)) o.animate([
                        { transform: `translate(${from.x}px,${from.y}px) scale(.7) rotate(0deg)`, opacity: 0 },
                        { opacity: 1, offset: .2 },
                        { transform: `translate(${to.x}px,${to.y}px) scale(1) rotate(300deg)`, opacity: 1 }
                    ], { duration: 360, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
                    drop(o, 420);
                    later(360, () => burst(to, col, .55));
                });
            }
            later(base + 3 * 70 + 360, () => call(t.hit));   // sát thương khi viên cuối chạm
        });

        // Đòn kết: quả cầu lăng kính bay tới mục tiêu chính → Vạn Hoa
        const finaleStart = T.ultra.prep + 800;
        later(finaleStart, () => fly(hand, main, COL.prism, 380, 1.7, 1.1, 30));
        later(finaleStart + 380, () => {
            kaleido(main);
            burst(main, COL.prism, 2);
            tint(main, 800, .9);
            call(ctx.onFinale);
        });
    }

    window.RinTohsakaFx = { setGems: setGems, triple: triple, ultra: ultra, T: T };
})();
