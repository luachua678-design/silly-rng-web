/* =====================================================================
   Kỹ năng chiến đấu — phần 10/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: orochi_chris_kof, shion_kijin, sakura_shippuden, tsunade_mythic, denji_chainsaw_man, ryu_exclusive, dante, gaara_war_commander, vergil_mythic, taka_mythic, dante_devil, wonder_woman_dc, rudy_mythic, iori_yagami_mythic, kula_kof, rudy_quaerens_magi, gojo_true_strongest, ace_ayb, zpow
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "orochi_chris_kof", function (S) {
    const { target } = S;
    if (S.p.id === 'orochi_chris_kof' && Math.random() < 0.20) {
                            if (S.p._orochiStack === undefined) S.p._orochiStack = 0;
                            S.p._orochiStack = Math.min(S.p._orochiStack + 1, 4);

                            const awakened = S.p._orochiStack >= 4;

                            if (awakened) {
                                // === BÙNG THỨC: Shooting Shower – đánh toàn bộ kẻ địch ===
                                S.aliveE.forEach(enemy => {
                                    if (enemy && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.7);
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.14),
                                            remaining: 3
                                        });
                                    }
                                });

                                // Tự hồi 12% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.12));

                                // Xóa Thiêu Đốt của toàn bộ đồng đội
                                S.aliveP.forEach(ally => {
                                    if (ally.burns) ally.burns = [];
                                });

                                S.p._orochiStack = 0;

                                // Kích hoạt visual burst trên avatar
                                const ochrisEl = document.querySelector(`.fighter[data-id="orochi_chris_kof"] .ochris-container`);
                                if (ochrisEl) {
                                    ochrisEl.style.transition = 'filter 0.15s';
                                    ochrisEl.style.filter = 'drop-shadow(0 0 36px rgba(255,255,255,1)) brightness(2.8)';
                                    setTimeout(() => {
                                        if (ochrisEl) ochrisEl.style.filter = '';
                                    }, 950);
                                }

                                // UI Text – bùng thức toàn diện
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌑 OROCHI CHRIS: SHOOTING SHOWER!! 🌑";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg,
                    #08001a, #4a0080, #c8b0ff, #ffffff, #c8b0ff, #4a0080, #08001a);
                color: #fff;
                padding: 12px 30px;
                border-radius: 10px;
                font-weight: 900;
                font-size: 15px;
                letter-spacing: 0.6px;
                box-shadow: 0 0 45px rgba(200,170,255,0.95), 0 0 90px rgba(160,80,255,0.45);
                border: 2px solid rgba(255,255,255,0.55);
                text-shadow: 0 0 8px #000, 0 0 18px rgba(210,185,255,0.9);
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 2100);
                                }

                            } else {
                                // === TÍCH STACK: đánh mục tiêu chính + Lửa Trắng Orochi ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.6);
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 2
                                    });
                                }

                                // UI Text – hiển thị stack gauge
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `🕯️ Orochi Chris: Di Thể [${S.p._orochiStack}/4]`;
                                    msg.style.cssText = `
                position: fixed; bottom: 28px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #14002e, #5a0090, #c8b0ff, #5a0090, #14002e);
                color: #f0e6ff;
                padding: 8px 22px;
                border-radius: 8px;
                font-weight: 700;
                font-size: 13px;
                box-shadow: 0 0 22px rgba(160,90,255,0.55);
                border: 1px solid rgba(210,185,255,0.4);
                text-shadow: 0 0 5px #000;
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(3, "shion_kijin", function (S) {
    const { now, target } = S;
    if (S.p.id === 'shion_kijin' && target) {
    if (S.p._shnStacks === undefined) { S.p._shnStacks = 0; S.p._shnAwake = false; }
    S.p._shnBusy = false;

    const shnEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .shn-container`);
    const shnPlay = (cls, ms) => {
        if (!shnEl) return;
        shnEl.classList.remove('shn-act-cleave', 'shn-act-cook', 'shn-act-awaken');
        void shnEl.offsetWidth;
        shnEl.classList.add(cls);
        setTimeout(() => { if (shnEl) shnEl.classList.remove(cls); }, ms);
    };
    const shnText = (txt, ms, grad, glow1, glow2) => {
        const bTitle = document.getElementById('battle-title');
        if (!bTitle) return;
        const msg = document.createElement('div');
        msg.innerText = txt;
        msg.style.cssText = `
            font-size: 15px;
            font-weight: 900;
            letter-spacing: 1px;
            background: linear-gradient(90deg, ${grad});
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: drop-shadow(0 0 10px ${glow1}) drop-shadow(0 0 22px ${glow2});
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: shn-text-rise ${ms}ms ease-out forwards;
        `;
        bTitle.appendChild(msg);
        setTimeout(() => msg.remove(), ms);
    };
    const shnBurn = (e, pct) => {
        if (!e.burns) e.burns = [];
        if (e.burns.length < 9) e.burns.push({ damage: Math.floor(S.p.atk * S.dMult * pct), remaining: 3 });
    };
    const shnLowestAlly = () => {
        const allies = S.aliveP.filter(a => a.currentHp > 0);
        return allies.reduce((l, c) => (c.currentHp / c.maxHp) < (l.currentHp / l.maxHp) ? c : l, allies[0] || S.p);
    };

    // Mỗi đòn: tích Sức Mạnh Kijin
    S.p._shnStacks = Math.min(5, S.p._shnStacks + 1);

    // === THỨC TỈNH: LINH HỒN ĐƯỢC CHUỘC LẠI (1 lần/trận khi HP <= 30%) ===
    if (!S.p._shnAwake && (S.p.currentHp / S.p.maxHp) <= 0.30) {
        S.p._shnAwake = true;
        S.p.atk = Math.floor(S.p.atk * 1.2);
        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
        S.p._shnStacks = 5; // đòn kế tiếp tung Đại Kiếm Trảm
        if (shnEl) shnEl.classList.add('shn-awakened');
        shnPlay('shn-act-awaken', 1900);
        shnText("🌸 LINH HỒN ĐƯỢC CHUỘC LẠI: KIJIN HỘ VỆ 🌸", 1900,
            "#ffffff, #ffc4f4, #ff4fd8, #b050ff, #ffe0f8, #ffffff", "rgba(255, 79, 216, 0.95)", "rgba(176, 80, 255, 0.8)");
    }

    // === ĐẠI KIẾM TRẢM (đủ 5 tầng) ===
    if (S.p._shnStacks >= 5 && target.currentHp > 0) {
        S.p._shnBusy = true;
        S.p._shnStacks = 0;
        const hasRimuru = S.aliveP.some(a => a !== S.p && a.currentHp > 0 && /rimuru/i.test(a.id || ''));
        const rimuruBonus = hasRimuru ? 1.15 : 1;
        const mainMult = (S.p._shnAwake ? 2.6 : 2.2) * rimuruBonus;
        const sideMult = (S.p._shnAwake ? 1.1 : 0.9) * rimuruBonus;

        shnPlay('shn-act-cleave', 2000);

        const mainT = target;
        mainT.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
        S.aliveE.forEach(enemy => {
            if (enemy === mainT || enemy.currentHp <= 0) return;
            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * sideMult);
        });

        // Hạ gục mục tiêu chính: hoàn 2 tầng
        if (mainT.currentHp <= 0) S.p._shnStacks = 2;

        // Hút máu + khiên khi có Rimuru-sama
        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
        if (hasRimuru) S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.06);

        shnText("🗡️ KIJIN: ĐẠI KIẾM TRẢM VÌ RIMURU-SAMA! 🗡️", 2000,
            "#ffffff, #e9b0ff, #b050ff, #ff4fd8, #ffe0f8, #ffffff", "rgba(176, 80, 255, 0.95)", "rgba(255, 79, 216, 0.75)");
    }

    // === DARK MATTER CUISINE (16%) ===
    if (S.p.id === 'shion_kijin' && !S.p._shnBusy && Math.random() < 0.16 && target.currentHp > 0) {
        const roll = Math.random();
        shnPlay('shn-act-cook', 1700);

        if (roll < 0.55) {
            // ĐỘC DƯỢC: sát thương + 3 Thiêu Đốt + Choáng, độc lan sang kẻ khác
            target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
            for (let i = 0; i < 3; i++) shnBurn(target, 0.12);
            target.stunnedUntil = now + 1000;
            S.aliveE.forEach(enemy => {
                if (enemy === target || enemy.currentHp <= 0) return;
                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.4);
                shnBurn(enemy, 0.08);
            });
            shnText("☠️ DARK MATTER: MÓN HÔM NAY LÀ... ĐỘC DƯỢC ☠️", 1700,
                "#f4ffe0, #9dff6a, #7dff4a, #b050ff, #e0ffd0, #ffffff", "rgba(125, 255, 74, 0.9)", "rgba(176, 80, 255, 0.7)");
        } else if (roll < 0.80) {
            // TUYỆT PHẨM?!: hồi cho đồng đội thấp máu nhất + khiên cho Shion
            target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.3);
            const lowest = shnLowestAlly();
            lowest.currentHp = Math.min(lowest.maxHp, lowest.currentHp + Math.floor(lowest.maxHp * 0.18));
            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);
            shnText("🍲 TUYỆT PHẨM?! SHION-SAN NẤU NGON THẬT SAO?! 🍲", 1700,
                "#ffffff, #ffe9b0, #ffb0ee, #ff4fd8, #fff0c0, #ffffff", "rgba(255, 150, 220, 0.9)", "rgba(255, 220, 120, 0.7)");
        } else {
            // NẤU HỎNG: Shion tự ăn thử, mất máu nhưng nạp thêm sức mạnh Kijin
            target.currentHp -= Math.floor(S.p.atk * S.dMult * 0.9);
            S.p.currentHp = Math.max(1, S.p.currentHp - Math.floor(S.p.maxHp * 0.05));
            S.p._shnStacks = Math.min(5, S.p._shnStacks + 2);
            shnText("💢 NẤU HỎNG?! SHION TỰ ĂN THỬ... VẪN KHỎE! 💢", 1700,
                "#ffffff, #d8b0ff, #8a4ad0, #b050ff, #e8d0ff, #ffffff", "rgba(138, 74, 208, 0.9)", "rgba(255, 79, 216, 0.6)");
        }
    }
}
});

BattleSkills.add(3, "sakura_shippuden", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sakura_shippuden' && Math.random() < 0.3) {
                            // 1. Animation: build-up -> release -> after effect
                            const sakEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sakura-shippuden-container`);
                            if (sakEl) {
                                sakEl.classList.remove('sakura-ocr-active');
                                void sakEl.offsetWidth; // reflow để chạy lại animation
                                sakEl.classList.add('sakura-ocr-active');
                                setTimeout(() => { if (sakEl) sakEl.classList.remove('sakura-ocr-active'); }, 1600);
                            }

                            // 2. Sát thương: nện chính 220% + choáng 1s, chấn động lan 60%
                            const hasTsunade = S.aliveP.some(a => a.id === 'tsunade_mythic' && a.currentHp > 0);
                            const ocrMult = hasTsunade ? 1.2 : 1;
                            const ocrHit = (enemy, mult) => {
                                let dmg = Math.floor(S.p.atk * S.dMult * mult * ocrMult);
                                if (enemy.shield > 0) {
                                    const blocked = Math.min(enemy.shield, dmg);
                                    enemy.shield -= blocked;
                                    dmg -= blocked;
                                }
                                enemy.currentHp -= Math.max(1, dmg);
                            };
                            if (target && target.currentHp > 0) {
                                ocrHit(target, 2.2);
                                target.stunnedUntil = now + 1000;
                            }
                            S.aliveE.forEach(enemy => {
                                if (enemy === target || enemy.currentHp <= 0) return;
                                ocrHit(enemy, 0.6);
                            });

                            // 3. Ấn Chữa Trị: hồi đồng đội HP% thấp nhất (kể cả bản thân)
                            const ocrAllies = S.aliveP.filter(a => a.currentHp > 0);
                            let ocrCritical = false;
                            if (ocrAllies.length > 0) {
                                const lowest = ocrAllies.reduce((l, c) =>
                                    (c.currentHp / c.maxHp) < (l.currentHp / l.maxHp) ? c : l);
                                ocrCritical = (lowest.currentHp / lowest.maxHp) < 0.4;
                                const healPct = ocrCritical ? 0.25 : 0.15;
                                lowest.currentHp = Math.min(lowest.maxHp, lowest.currentHp + Math.floor(lowest.maxHp * healPct));
                                if (ocrCritical) lowest.shield = (lowest.shield || 0) + Math.floor(lowest.maxHp * 0.08);
                            }

                            // 4. Khiên chakra cho Sakura
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.06);

                            // 5. Skill Announcement UI
                            const ocrTitle = document.getElementById('battle-title');
                            if (ocrTitle) {
                                const txt = document.createElement('div');
                                txt.innerText = ocrCritical
                                    ? "💚 SHANNARO!! ŌKASHŌ・ANH ĐÀO ẤN — CỨU LẤY ĐỒNG ĐỘI! 🌸"
                                    : "🌸 SHANNARO!! ŌKASHŌ・ANH ĐÀO ẤN! 🌸";
                                txt.style.cssText = `
                                    font-size: 15px;
                                    font-weight: 900;
                                    letter-spacing: 1px;
                                    background: linear-gradient(90deg, #ffffff, #ffb7c5, #ff4fa3, #7dffb0, #ffffff);
                                    -webkit-background-clip: text;
                                    -webkit-text-fill-color: transparent;
                                    filter: drop-shadow(0 0 10px rgba(255, 79, 163, 0.9)) drop-shadow(0 0 22px rgba(125, 255, 176, 0.7));
                                    margin-top: 5px;
                                    text-align: center;
                                    white-space: nowrap;
                                    animation: sakura-ocr-text-rise 1.6s ease-out forwards;
                                `;
                                ocrTitle.appendChild(txt);
                                setTimeout(() => txt.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "tsunade_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'tsunade_mythic') {
        const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
        if (p._tsuInit === undefined) { p._tsuInit = true; p._tsuCharge = 0; }
        const allies = p.isEnemy ? S.aliveE : S.aliveP;
        const foeTeam = S.vsFoeTeam || (p.isEnemy ? S.aliveP : S.aliveE);

        const sel = (S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .tsunade-container`;
        const tEl = document.querySelector(sel) || document.querySelector(`.fighter[data-id="${p.id}"] .tsunade-container`);
        const tAttr = () => { if (tEl) tEl.setAttribute('data-tsu-charge', String(p._tsuCharge)); };

        // Tích lực: mỗi lần đánh thường trượt +1 (tối đa 4) → lần thứ 5 chắc chắn tung Thiên Thủ Ấn
        const forced = p._tsuCharge >= 4;
        if (!(target && (forced || Math.random() < 0.18))) {
            if (target) { p._tsuCharge = Math.min(4, p._tsuCharge + 1); tAttr(); }
            return;
        }
        p._tsuCharge = 0; tAttr();

        // 1) Hợp lực Sakura: +15% sát thương kỹ năng
        const sakuras = allies.filter(a => (a.id === 'sakura_shippuden' || a.id === 'sakura_byakugou_mythic') && a.currentHp > 0);
        const hasSakura = sakuras.length > 0;
        const boost = hasSakura ? 1.15 : 1;

        // 2) Đấm nứt đất: mục tiêu chính 165% ATK + choáng 1s; địch còn lại chịu chấn động 40% ATK
        const mainD = Math.floor(p.atk * S.dMult * 1.65 * boost);
        target.currentHp -= mainD;
        target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 1000);
        const others = foeTeam.filter(e => e !== target && e.currentHp > 0).map(e => {
            const d = Math.floor(p.atk * S.dMult * 0.40 * boost);
            e.currentHp -= d;
            return { t: e, d: d };
        });

        // 3) Hồi 12% HP tối đa cho bản thân; Sakura (HP% thấp nhất) hồi 10% HP tối đa
        const healSelf = Math.floor(p.maxHp * 0.12);
        p.currentHp = Math.min(p.maxHp, p.currentHp + healSelf);
        let allyFx = null;
        if (hasSakura) {
            const low = sakuras.reduce((a, b) => (a.currentHp / a.maxHp) < (b.currentHp / b.maxHp) ? a : b);
            const hs = Math.floor(low.maxHp * 0.10);
            low.currentHp = Math.min(low.maxHp, low.currentHp + hs);
            allyFx = { u: low, h: hs };
        }

        // 4) Hoạt ảnh 3 pha (tụ lực → phóng → dư âm) trên thẻ + FX bay tới mục tiêu
        if (tEl) {
            const fi = foeTeam.indexOf(target), fl = document.querySelectorAll(`${S.vsFoeSel || '#enemy-side'} .fighter`)[fi];
            if (fl) {
                const a = tEl.getBoundingClientRect(), b = fl.getBoundingClientRect();
                const vx = (b.left + b.width / 2) - (a.left + a.width / 2), vy = (b.top + b.height / 2) - (a.top + a.height / 2), L = Math.hypot(vx, vy) || 1;
                tEl.style.setProperty('--tsu-dx', String(Math.round(vx / L * 14)));
                tEl.style.setProperty('--tsu-dy', String(Math.round(vy / L * 14)));
            }
            clearTimeout(p._tsuAnimT);
            tEl.classList.remove('tsunade-active-skill');
            void tEl.offsetWidth; // chạy lại animation
            tEl.classList.add('tsunade-active-skill');
            p._tsuAnimT = setTimeout(() => { if (tEl) tEl.classList.remove('tsunade-active-skill'); }, 1500);
        }
        if (window.TsunadeFX) TsunadeFX.cast(S, p, { main: { t: target, d: mainD }, others: others, heal: healSelf, ally: allyFx, boosted: hasSakura });

        // 5) Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (host) {
            const msg = document.createElement('div');
            msg.className = 'tsu-txt';
            msg.innerText = hasSakura ? "THIÊN THỦ ẤN・HỢP LỰC SAKURA" : "QUÁI LỰC・THIÊN THỦ ẤN";
            msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: ${hasSakura ? 'linear-gradient(90deg, #0b3d1e, #2fbf6a, #ff8fb8, #ffe27a)' : 'linear-gradient(90deg, #0b3d1e, #2fbf6a, #ffe27a)'};
                color: #fff; padding: 11px 22px; border-radius: 14px; font-weight: 900; font-size: clamp(12px, 3.9vw, 15px);
                white-space: nowrap; pointer-events: none; max-width: 94vw; box-sizing: border-box; text-align: center;
                box-shadow: 0 0 30px #4cff9a, 0 0 55px #2fbf6a, inset 0 0 10px rgba(255,255,255,.3);
                text-shadow: 0 0 8px #000, 0 0 14px #4cff9a; border: 2px solid #ffe27a; z-index: 99999;
            `;
            host.appendChild(msg);
            setTimeout(() => msg.remove(), 1800);
        }
    }
});

BattleSkills.add(3, "denji_chainsaw_man", function (S) {
    const { target, vsFoeSel, vsFoeTeam } = S;
    if (S.p.id === 'denji_chainsaw_man' && target) {
    if (S.p._dnjBlood === undefined) { S.p._dnjBlood = 0; S.p._dnjHero = false; }

    const dnjEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dnj-container`);
    const dnjFoeEl = e => document.querySelectorAll(`${vsFoeSel} .fighter`)[vsFoeTeam.indexOf(e)];
    const hasMakima = S.aliveP.some(a => a.id === 'makima_control_devil' && a.currentHp > 0);
    const leash = hasMakima ? 1.15 : 1; // Dây xích của Quỷ Chi Phối

    // --- Helpers ---
    const dnjFace = foe => {
        if (!dnjEl) return;
        const fe = foe && dnjFoeEl(foe);
        if (!fe) return;
        const a = dnjEl.getBoundingClientRect(), b = fe.getBoundingClientRect();
        dnjEl.style.setProperty('--dnj-dir', (b.left + b.width / 2) >= (a.left + a.width / 2) ? 1 : -1);
    };
    const dnjPlay = (cls, ms) => {
        if (!dnjEl) return;
        clearTimeout(S.p._dnjAnimT);
        dnjEl.classList.remove('dnj-rev', 'dnj-frenzy', 'dnj-hero');
        void dnjEl.offsetWidth; // restart animation
        dnjEl.classList.add(cls);
        S.p._dnjAnimT = setTimeout(() => dnjEl && dnjEl.classList.remove(cls), ms);
    };
    const dnjHit = e => {
        const el = dnjFoeEl(e);
        if (!el) return;
        el.classList.remove('dnj-hit'); void el.offsetWidth; el.classList.add('dnj-hit');
        setTimeout(() => el && el.classList.remove('dnj-hit'), 400);
    };
    const dnjBleed = (e, mult) => {
        if (!e.burns) e.burns = [];
        e.burns.push({ damage: Math.floor(S.p.atk * S.dMult * mult * leash), remaining: 3 });
    };
    const dnjBanner = (txt, grad, glow, size, ms) => {
        const host = document.getElementById('battle-title');
        if (!host) return;
        const m = document.createElement('div');
        m.className = 'dnj-banner';
        m.innerText = txt;
        m.style.cssText = `background-image:${grad}; --dnj-glow:${glow}; font-size:${size}px; animation-duration:${ms}ms;`;
        host.appendChild(m);
        setTimeout(() => m.remove(), ms);
    };
    const dnjSync = () => {
        if (!dnjEl) return;
        dnjEl.style.setProperty('--dnj-blood', S.p._dnjBlood);
        dnjEl.classList.toggle('dnj-hot', S.p._dnjBlood >= 4 || S.p._dnjHero);
    };

    let dnjActed = false;

    // === HERO OF HELL (1 lần/trận, HP < 30%) ===
    if (!S.p._dnjHero && S.p.currentHp > 0 && (S.p.currentHp / S.p.maxHp) < 0.30) {
        dnjActed = true;
        S.p._dnjHero = true;
        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30)); // hồi ngay để kịp cứu mạng
        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
        S.p.atk = Math.floor(S.p.atk * 1.20); // +20% ATK vĩnh viễn
        S.p._dnjBlood = 3;
        dnjFace(target);
        dnjPlay('dnj-hero', 2200);
        dnjBanner("❤️ HERO OF HELL — POCHITA!! ❤️",
            "linear-gradient(90deg,#ffe27a,#ffffff,#ff7a00,#ff1a1a)", "rgba(255,120,0,0.95)", 22, 2200);

        // Nổ cùng nhịp animation (~1s)
        setTimeout(() => {
            if (S.p.currentHp <= 0) return;
            S.aliveE.forEach(e => {
                if (e.currentHp <= 0) return;
                e.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5 * leash); // 250% ATK AoE
                e.stunnedUntil = Math.max(e.stunnedUntil || 0, Date.now() + 1000);
                dnjBleed(e, 0.08);
                dnjHit(e);
            });
        }, 1000);
    }

    // === TÍCH MÁU: +1 tầng mỗi đòn đánh ===
    S.p._dnjBlood = Math.min(5, S.p._dnjBlood + 1);

    // === CHAINSAW FRENZY (đủ 5 tầng → chắc chắn kích hoạt) / REV-UP RUSH (tỷ lệ tăng theo tầng) ===
    const dnjFrenzy = !dnjActed && S.p._dnjBlood >= 5;
    const dnjRate = 0.18 + S.p._dnjBlood * 0.04;

    if (!dnjActed && (dnjFrenzy || Math.random() < dnjRate)) {
        dnjFace(target);

        if (dnjFrenzy) {
            // ===== CHAINSAW FRENZY: bật lên rồi đập xuống (~1.0s) =====
            S.p._dnjBlood = 0;
            dnjPlay('dnj-frenzy', 1800);
            dnjBanner("🩸 CHAINSAW FRENZY!! 🩸",
                "linear-gradient(90deg,#ff2a2a,#ffb300,#fff2b0,#ffb300,#ff2a2a)", "rgba(255,40,0,0.9)", 20, 1800);

            // Hồi + khiên bản thân ngay lúc gồng
            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.08);
            if (hasMakima) {
                S.aliveP.forEach(ally => {
                    if (ally !== S.p && ally.currentHp > 0) {
                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.05);
                    }
                });
            }

            setTimeout(() => {
                if (S.p.currentHp <= 0) return;
                S.aliveE.forEach(e => {
                    if (e.currentHp <= 0) return;
                    e.currentHp -= Math.floor(S.p.atk * S.dMult * 1.4 * leash); // 140% ATK AoE
                    e.stunnedUntil = Math.max(e.stunnedUntil || 0, Date.now() + 600);
                    dnjBleed(e, 0.08);
                    dnjHit(e);
                });
            }, 1020);

        } else {
            // ===== REV-UP RUSH: giật dây → lao tới → 3 nhát chém (khớp animation 0.52s / 0.64s / 0.76s) =====
            dnjPlay('dnj-rev', 1300);
            dnjBanner("🪚 REV-UP RUSH!",
                "linear-gradient(90deg,#fff1c2,#ff9a1f,#ff2a2a)", "rgba(255,60,20,0.9)", 17, 1300);

            [520, 640, 760].forEach(delay => setTimeout(() => {
                if (S.p.currentHp <= 0 || target.currentHp <= 0) return;
                target.currentHp -= Math.floor(S.p.atk * S.dMult * 0.75 * leash); // 3 x 75% ATK
                dnjBleed(target, 0.07);
                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.03)); // hút máu
                dnjHit(target);
            }, delay));
        }
    }

    dnjSync();
}
});

BattleSkills.add(3, "ryu_exclusive", function (S) {
    const { now, target } = S;
    if (S.p.id === 'ryu_exclusive' && Math.random() < 0.22) {
                            const isSatsui = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% HP kích hoạt Sát Ý Chi Ba
                            const ryuEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ryu-v2-container`);

                            // 1. Kích hoạt Animation CSS
                            if (ryuEl) {
                                ryuEl.classList.remove('ryu-active-hadouken', 'ryu-active-satsui');
                                void ryuEl.offsetWidth; // Force reflow
                                ryuEl.classList.add(isSatsui ? 'ryu-active-satsui' : 'ryu-active-hadouken');
                                setTimeout(() => {
                                    if (ryuEl) ryuEl.classList.remove('ryu-active-hadouken', 'ryu-active-satsui');
                                }, isSatsui ? 1500 : 1200);
                            }

                            if (isSatsui) {
                                // === SÁT Ý CHI BA: METSU HADOUKEN ===
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Phá vỡ phòng ngự (Xóa khiên)
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK AoE
                                    enemy.stunnedUntil = now + 1200; // Áp lực tà ác làm choáng 1.2s
                                });

                                // Hút sinh lực: Hồi 25% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                // Text UI Bùng nổ tà ác
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🩸 SÁT Ý CHI BA: METSU HADOUKEN!! 🩸";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #ff0000, #8b0000, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 30px #ff0000, 0 0 50px #8b0000; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }

                            } else {
                                // === BÌNH THƯỜNG: SHINKU HADOUKEN ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK mục tiêu chính
                                    target.atk = Math.floor(target.atk * 0.85); // Áp chế giảm 15% ATK
                                }

                                // Gây sát thương lan 100% ATK lên 2 mục tiêu phụ
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);
                                otherEnemies.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                    enemy.atk = Math.floor(enemy.atk * 0.85); // Cũng bị giảm ATK
                                });

                                // Text UI Cổ điển
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌊 SHINKU HADOUKEN!! 🌊";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #002244, #00bfff, #002244);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00bfff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(3, "dante", function (S) {
    const { now, target } = S;
    if (S.p.id === 'dante' && Math.random() < 0.22) {
                            // 1. Kích hoạt chuỗi hoạt ảnh CSS (Rút súng, Lao Stinger, Chấm điểm SSS)
                            const danteEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dante-v2-container`);
                            if (danteEl) {
                                danteEl.classList.remove('dante-sss-active');
                                void danteEl.offsetWidth; // Force reflow
                                danteEl.classList.add('dante-sss-active');
                                setTimeout(() => {
                                    if (danteEl) danteEl.classList.remove('dante-sss-active');
                                }, 1200);
                            }

                            // 2. Kiểm tra Synergy với Vergil (Mythic hoặc Awakened)
                            const vergil = S.aliveP.find(ally => (ally.id === 'vergil_mythic' || ally.id === 'vergil_awakened') && ally.currentHp > 0);
                            const mainDmgMult = vergil ? 3.8 : 2.6; // Đòn chính mạnh hơn hẳn nếu có Vergil

                            // 3. Xả súng Ebony & Ivory vào 2 mục tiêu ngẫu nhiên (80% ATK)
                            const gunTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            gunTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                            });

                            // 4. Lao đâm Stinger / Million Stab vào mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * mainDmgMult);
                                target.stunnedUntil = now + 800; // Choáng 0.8s
                            }

                            // 5. Tự hồi máu (15% HP tối đa) do phong cách ngầu lòi
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                            // 6. Synergy Buff: Nếu có Vergil, buff Khiên (15% HP) cho ông anh
                            if (vergil) {
                                vergil.shield = (vergil.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                            }

                            // 7. Hiệu ứng Floating UI Text cực cháy
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = vergil ? "🔫 JACKPOT!! ⚔️" : "🌹 SMOKIN' SEXY STYLE!! 🌹";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #ff0000, #ffaa00, #ff0000, #111);
            color: #fff; padding: 10px 25px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #ff0000, 0 0 50px rgba(255,170,0,0.6); z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #ffaa00; white-space: nowrap; font-style: italic;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "gaara_war_commander", function (S) {
    const { now, target } = S;
    if (S.p.id === 'gaara_war_commander' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const gaaraEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gaara-war-container`);

                            // Kích hoạt CSS Animation
                            if (gaaraEl) {
                                gaaraEl.classList.remove('gaara-active-tsunami', 'gaara-active-defense');
                                void gaaraEl.offsetWidth; // Force reflow
                                gaaraEl.classList.add(isUltimate ? 'gaara-active-defense' : 'gaara-active-tsunami');
                                setTimeout(() => {
                                    if (gaaraEl) gaaraEl.classList.remove('gaara-active-tsunami', 'gaara-active-defense');
                                }, isUltimate ? 2500 : 1500);
                            }

                            if (isUltimate) {
                                // === TUYỆT ĐỐI PHÒNG NGỰ & TẦNG TẦNG ĐẠI TÁNG ===
                                // 1. Tự hồi máu và bọc khiên cho TOÀN ĐỘI
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));
                                const shieldAmount = Math.floor(S.p.maxHp * 0.30);
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + shieldAmount;
                                    }
                                });

                                // 2. Gây sát thương chuẩn lên mục tiêu chính sau 1.2s (khớp animation Nén Cát)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Xuyên khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                    }

                                    // Hiệu ứng Text UI Ultimate
                                    const battleTitle = document.getElementById('battle-title');
                                    if (battleTitle) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🛡️ TUYỆT ĐỐI PHÒNG NGỰ! SA MẠC TẦNG TẦNG ĐẠI TÁNG!! 💥";
                                        msg.style.cssText = `
                    position: absolute; bottom: -65px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #4a2511, #d2b48c, #ffffff, #d2b48c, #4a2511);
                    color: #4a0000; padding: 12px 30px; border-radius: 8px;
                    font-weight: 900; font-size: 15px; box-shadow: 0 0 40px #d2b48c, 0 0 60px #8b5a2b;
                    z-index: 99999; text-shadow: 0 0 5px #fff; border: 2px solid #5c3a21;
                    white-space: nowrap; animation: fadeOutUp 2s ease-out forwards;
                `;
                                        battleTitle.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1200);

                            } else {
                                // === SA MẠC BẠO TÁNG (AoE) ===
                                // Gây sát thương lên toàn bộ kẻ địch
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1500); // Choáng 1.5s
                                });

                                // Bọc khiên nhẹ cho bản thân
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                // Hiệu ứng Text UI Thường
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌊 SA MẠC BẠO TÁNG! CHÌM ĐI!! 🌊";
                                    msg.style.cssText = `
                position: absolute; bottom: -35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #2b1d0e, #8b5a2b, #2b1d0e);
                color: #fff; padding: 8px 25px; border-radius: 20px;
                font-weight: 900; font-size: 14px; box-shadow: 0 0 25px #8b5a2b;
                z-index: 99999; text-shadow: 0 0 5px #000; border: 1px solid #d2b48c;
                white-space: nowrap;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(3, "vergil_mythic", function (S) {
    const { now } = S;
    if (S.p.id === 'vergil_mythic' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const vBaseEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vergil-upgrade-container`);
                            if (vBaseEl) {
                                vBaseEl.classList.remove('vergil-jce-active');
                                void vBaseEl.offsetWidth; // Reflow
                                vBaseEl.classList.add('vergil-jce-active');
                                setTimeout(() => {
                                    if (vBaseEl) vBaseEl.classList.remove('vergil-jce-active');
                                }, 2000);
                            }

                            // 2. Delay sát thương để khớp với tiếng "Click" thu kiếm vào vỏ (khoảng 1.2s)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        enemy.shield = 0; // Xóa bỏ hoàn toàn khiên

                                        let dmg = Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK Chuẩn
                                        enemy.currentHp -= Math.max(1, dmg);

                                        enemy.stunnedUntil = now + 1200; // Ngưng đọng thời gian 1.2s
                                    }
                                });

                                // 3. Hiệu ứng Floating Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ TRẢM. JUDGMENT CUT... END. ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000a1f, #00d9ff, #ffffff, #00d9ff, #000a1f);
                color: #000; padding: 12px 35px; border-radius: 4px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #00d9ff, 0 0 80px #fff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #00d9ff; white-space: nowrap;
                letter-spacing: 2px;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }, 1200); // 1.2s khớp với keyframe v-jce-sheath (đoạn 60%)
                        }
});

BattleSkills.add(3, "taka_mythic", function (S) {
    const { now } = S;
    if (S.p.id === 'taka_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isAwakened = hpRatio <= 0.35;
                            const rinaAlly = S.aliveP.find(ally => ally.id === 'rina_mythic' && ally.currentHp > 0);

                            // 1. Kích hoạt hoạt ảnh CSS
                            const takaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .taka-v2-container`);
                            if (takaEl) {
                                takaEl.classList.remove('taka-active', 'taka-awaken');
                                void takaEl.offsetWidth; // Force Reflow
                                takaEl.classList.add(isAwakened ? 'taka-awaken' : 'taka-active');
                                setTimeout(() => {
                                    if (takaEl) takaEl.classList.remove('taka-active', 'taka-awaken');
                                }, isAwakened ? 1800 : 1200);
                            }

                            // 2. Tính toán sát thương AoE toàn đội hình địch
                            const dmgMult = isAwakened ? 3.8 : 2.4;
                            let totalDmgDealt = 0;

                            S.aliveE.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * dmgMult);
                                enemy.currentHp -= dmg;
                                totalDmgDealt += dmg;

                                // Thiêu đốt (15% ATK/s trong 3s)
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 3
                                });

                                // Nếu thức tỉnh thì kèm thêm choáng
                                if (isAwakened) {
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1000);
                                }
                            });

                            // 3. Cơ chế Thức tỉnh (Awakened Shield)
                            if (isAwakened) {
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                            }

                            // 4. Synergy với Rina (Hút máu truyền cho Rina)
                            if (rinaAlly) {
                                let healAmount = Math.floor(totalDmgDealt * 0.15);
                                rinaAlly.currentHp = Math.min(rinaAlly.maxHp, rinaAlly.currentHp + healAmount);
                            }

                            // 5. Text UI nổi bật
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                if (isAwakened) {
                                    msg.innerText = "🔥 QUỶ DIỆN TÁI SINH! LAM HỎA DIỆT MÔN!! 🔥";
                                } else if (rinaAlly) {
                                    msg.innerText = "💙 NGỌN LỬA NÀY SẼ BẢO VỆ RINA! 🌿";
                                } else {
                                    msg.innerText = "🔥 LAM HỎA DẠ XOA! THIÊU RỤI TẤT CẢ! 🔥";
                                }

                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #001133, #0055ff, #00ffff, #0055ff, #001133);
            color: #fff; padding: 12px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #00aaff, 0 0 55px #00ffff; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #00ffff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), isAwakened ? 2000 : 1500);
                            }
                        }
});

BattleSkills.add(3, "dante_devil", function (S) {
    const { now } = S;
    if (S.p.id === 'dante_devil' && Math.random() < 0.22) {

                            // 1. Kích hoạt siêu hoạt ảnh CSS
                            const sdtEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sdt-container`);
                            if (sdtEl) {
                                sdtEl.classList.remove('sdt-active');
                                void sdtEl.offsetWidth; // Force reflow
                                sdtEl.classList.add('sdt-active');
                                setTimeout(() => {
                                    if (sdtEl) sdtEl.classList.remove('sdt-active');
                                }, 1800);
                            }

                            // 2. Tìm Synergy (Kiểm tra xem Vergil có trong đội không)
                            const vergil = S.aliveP.find(ally => (ally.id === 'vergil_mythic' || ally.id === 'vergil_awakened') && ally.currentHp > 0);
                            const dmgMult = vergil ? 4.5 : 3.2; // Sát thương 450% nếu có Vergil, 320% nếu đánh lẻ

                            // 3. Sát thương AoE Hủy Diệt và Thiêu Đốt toàn bộ kẻ địch
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                enemy.stunnedUntil = now + 1200; // Áp lực Hỏa ngục làm choáng 1.2s

                                // Lửa Hỏa Ngục thiêu đốt (12% ATK/s)
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            });

                            // 4. Hồi phục huyết quỷ (Tự hồi 25% HP tối đa)
                            let sdtHeal = Math.floor(S.p.maxHp * 0.25);
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + sdtHeal);

                            // 5. Synergy Buff cho Vergil
                            if (vergil) {
                                vergil.atk = Math.floor(vergil.atk * 1.20); // Buff vĩnh viễn 20% ATK cho Vergil trong trận
                            }

                            // 6. Hiệu ứng Floating Text UI bùng nổ màn hình
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = vergil ? "🔥 JACKPOT!!! KẾT THÚC NÀO VERGIL! ⚔️" : "🌋 SIN DEVIL TRIGGER: JUDGEMENT!! 🌋";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #ff0000, #ffaa00, #ff0000, #111);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 80px #ff4500; z-index: 99999;
            text-shadow: 0 0 10px #000; border: 2px solid #ffaa00; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2000);
                            }
                        }
});

BattleSkills.add(3, "wonder_woman_dc", function (S) {
    const { now, target } = S;
    if (S.p.id === 'wonder_woman_dc') {
                            if (S.p._truthCharge === undefined) S.p._truthCharge = 0;
                            S.p._truthCharge = Math.min(3, S.p._truthCharge + 1);

                            const hasBatman = S.aliveP.some(ally => ally.id === 'batman_dc' && ally.currentHp > 0);
                            const hasSuperman = S.aliveP.some(ally => ally.id === 'superman_dc' && ally.currentHp > 0);
                            const hasTrinity = hasBatman && hasSuperman;

                            const procChance = hasTrinity ? 0.28 : ((hasBatman || hasSuperman) ? 0.24 : 0.20);
                            const forcedProc = S.p._truthCharge >= 3;

                            if (forcedProc || Math.random() < procChance) {
                                S.p._truthCharge = 0;

                                const mainMult = hasTrinity ? 2.6 : ((hasBatman || hasSuperman) ? 2.4 : 2.2);
                                const splashMult = hasTrinity ? 0.95 : 0.70;
                                const shieldMult = hasTrinity ? 0.12 : 0.08;

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    target.stunnedUntil = now + (hasTrinity ? 900 : 650);
                                }

                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
                                    }
                                });

                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * shieldMult);
                                    }
                                });

                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (hasTrinity ? 0.16 : 0.10));
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * (hasTrinity ? 0.12 : 0.08)));

                                const dmgHeal = hasTrinity ? 0.12 : 0.12;
                                const selfHeal = target ? Math.floor(S.p.atk * S.dMult * mainMult * dmgHeal) : 0;
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + selfHeal);

                                if (hasBatman) {
                                    const batman = S.aliveP.find(ally => ally.id === 'batman_dc' && ally.currentHp > 0);
                                    if (batman) {
                                        batman.shield = (batman.shield || 0) + Math.floor(batman.maxHp * 0.06);
                                        batman.currentHp = Math.min(batman.maxHp, batman.currentHp + Math.floor(batman.maxHp * 0.04));
                                    }
                                }

                                if (hasSuperman) {
                                    const superman = S.aliveP.find(ally => ally.id === 'superman_dc' && ally.currentHp > 0);
                                    if (superman) {
                                        superman.shield = (superman.shield || 0) + Math.floor(superman.maxHp * 0.06);
                                        superman.currentHp = Math.min(superman.maxHp, superman.currentHp + Math.floor(superman.maxHp * 0.04));
                                    }
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasTrinity ? "⚔️ TRINITY OATH: THE AGE OF LEGENDS! 🛡️" : "🪢 LASSO OF TRUTH! 🌟";
                                    msg.style.cssText = `
                position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #163a8a, #ffd95b, #8a1e2f);
                color: #fff; padding: 7px 20px; border-radius: 20px; font-weight: 900;
                z-index: 99999; box-shadow: 0 0 24px rgba(255, 214, 88, 0.55);
                border: 1px solid rgba(255,255,255,0.22); white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});

BattleSkills.add(3, "rudy_mythic", function (S) {
    const { now } = S;
    if (S.p.id === 'rudy_mythic' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // Kích hoạt CSS Animation
                            const rudyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rudy-container`);
                            if (rudyEl) {
                                rudyEl.classList.remove('rudy-active-skill');
                                void rudyEl.offsetWidth; // Reflow
                                rudyEl.classList.add('rudy-active-skill');
                                setTimeout(() => {
                                    if (rudyEl) rudyEl.classList.remove('rudy-active-skill');
                                }, 1200);
                            }

                            // Gây sát thương AoE + Choáng
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK
                                enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 500); // Choáng 0.5s
                            });

                            // Nội tại học hỏi: Tăng vĩnh viễn 8% ATK và HP
                            S.p.atk = Math.floor(S.p.atk * 1.08);
                            let hpBonus = Math.floor(S.p.maxHp * 0.08);
                            S.p.maxHp += hpBonus;
                            S.p.currentHp += hpBonus;

                            // UI Text
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ MA PHÁP VÔ NIỆM: ĐIỆN LONG! 🐉";
                                msg.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #00d9ff, #ffaa00, #00d9ff, #111);
            color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
            font-size: 14px; box-shadow: 0 0 25px #00d9ff, 0 0 40px #ffaa00; z-index: 99999;
            text-shadow: 0 0 5px #000; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(3, "iori_yagami_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'iori_yagami_mythic' && Math.random() < 0.20) {
                            const isRiot = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt Bạo Tẩu

                            if (isRiot) {
                                // === HÌNH THÁI BẠO TẨU (RIOT OF THE BLOOD) ===
                                let totalDmg = 0;

                                // Quét sạch toàn bộ kẻ địch (Bát Nữ - Yaotome)
                                S.aliveE.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 4.2); // 420% ATK
                                    enemy.currentHp -= dmg;
                                    totalDmg += dmg;

                                    // Xé toạc mục tiêu: Choáng 1.2s
                                    enemy.stunnedUntil = now + 1200;
                                });

                                // Hút máu điên cuồng (30% sát thương gây ra)
                                let lifesteal = Math.floor(totalDmg * 0.30);
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + lifesteal);

                                // Buff ATK vĩnh viễn trong trận (+15%)
                                S.p.atk = Math.floor(S.p.atk * 1.15);

                                // Hiệu ứng UI Text đỏ rực điên loạn
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🩸 BẠO TẨU: BÁT NỮ! CHẾT ĐI!! 🩸";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330000, #ff0000, #8a2be2, #330000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 60px #8a2be2; z-index: 99999;
                text-shadow: 0 0 10px #fff; border: 2px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }

                                // Đổi màu lửa sang đỏ thẫm tạm thời trên Avatar
                                const ioriEl = document.querySelector('.fighter[data-id="iori_yagami_mythic"] .iori-purple-aura');
                                if (ioriEl) {
                                    ioriEl.style.background = 'radial-gradient(circle, rgba(255, 0, 0, 0.7) 0%, rgba(138, 0, 0, 0.4) 50%, transparent 75%)';
                                    setTimeout(() => {
                                        ioriEl.style.background = '';
                                    }, 2000);
                                }

                            } else {
                                // === HÌNH THÁI BÌNH THƯỜNG ===
                                if (target) {
                                    // Đòn đánh mạnh đơn mục tiêu
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK

                                    // Thiêu đốt tím
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                }

                                // Nhận khiên nhỏ bảo vệ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);

                                // Hiệu ứng UI Text tím đặc trưng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 URA 108 SHIKI: BÁT TỬU BÔI! 🌙";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0033, #8a2be2, #1a0033);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #8a2be2; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ff00ff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});

window.KulaFX = (function () {
    'use strict';
    var layer = null;
    function lite() {
        return document.documentElement.classList.contains('perf-low');
    }
    function getLayer() {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'kula-fx-layer';
        document.body.appendChild(layer);
        return layer;
    }
    function pos(el) {
        if (!el || !el.getBoundingClientRect) return null;
        var r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: el };
    }
    function mk(cls, x, y, txt) {
        var d = document.createElement('div');
        d.className = cls;
        if (x != null) { d.style.left = x + 'px'; d.style.top = y + 'px'; }
        if (txt != null) d.textContent = txt;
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
        var team = (sel === '#enemy-side') ? S.eTeam : S.pTeam;
        var list = document.querySelectorAll(sel + ' .fighter');
        if (team && list.length) {
            var idx = team.indexOf(p);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return document.querySelector(sel + ' .fighter[data-id="' + p.id + '"]');
    }
    function foeFighterEl(S, t) {
        var sel = S.vsFoeSel || '#enemy-side';
        var team = S.vsFoeTeam || ((sel === '#player-side') ? S.pTeam : S.eTeam);
        var list = document.querySelectorAll(sel + ' .fighter');
        if (team && list.length) {
            var idx = team.indexOf(t);
            if (idx >= 0 && list[idx]) return list[idx];
        }
        return (t && t.id) ? document.querySelector(sel + ' .fighter[data-id="' + t.id + '"]') : (list.length ? list[0] : null);
    }
    function iceBurst(pt, big) {
        var ring = mk('kula-fx-ring', pt.x, pt.y);
        play(ring, [
            { transform: 'scale(.25)', opacity: 1 },
            { transform: 'scale(' + (big ? 2.15 : 1.35) + ')', opacity: 0 }
        ], big ? 460 : 320);

        var spikes = big ? 3 : 1;
        for (var i = 0; i < spikes; i++) {
            var deg = big ? (i - 1) * 24 : (Math.random() * 24 - 12);
            var sp = mk('kula-fx-spike', pt.x + (i - 1) * (big ? 10 : 0), pt.y + 12);
            play(sp, [
                { transform: 'translateY(14px) scaleY(.25) rotate(' + deg + 'deg)', opacity: 0 },
                { transform: 'translateY(-4px) scaleY(1.15) rotate(' + deg + 'deg)', opacity: 1, offset: 0.32 },
                { transform: 'translateY(-10px) scaleY(.7) rotate(' + deg + 'deg)', opacity: 0 }
            ], big ? 440 : 320, { delay: i * 40 });
        }

        var shards = big ? 6 : 3;
        for (var j = 0; j < shards; j++) {
            var a = (Math.PI * 2 * j) / shards + Math.random() * 0.4;
            var dist = (big ? 38 : 24) + Math.random() * 18;
            var sh = mk('kula-fx-shard', pt.x, pt.y);
            play(sh, [
                { transform: 'scale(1) rotate(0deg)', opacity: 1 },
                { transform: 'translate(' + (Math.cos(a) * dist).toFixed(1) + 'px,' + (Math.sin(a) * dist).toFixed(1) + 'px) scale(.2) rotate(180deg)', opacity: 0 }
            ], 380, { delay: 35 });
        }
    }
    function floatNum(pt, txt, cls) {
        var n = mk('kula-fx-num ' + (cls || ''), pt.x, pt.y - 12, txt);
        play(n, [
            { transform: 'translate(-50%,-50%) scale(.75)', opacity: 0 },
            { transform: 'translate(-50%,-95%) scale(1.12)', opacity: 1, offset: 0.24 },
            { transform: 'translate(-50%,-150%) scale(1)', opacity: 0 }
        ], 820);
    }
    function diamondEdge(S, p, main, mainDmg, splashList, shieldGain) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.kula-core')) || allyEl);
        if (!from) return;

        var prep = mk('kula-fx-ring', from.x, from.y);
        play(prep, [
            { transform: 'scale(1.1)', opacity: 0.3 },
            { transform: 'scale(0.35)', opacity: 1, offset: 0.5 },
            { transform: 'scale(1.4)', opacity: 0 }
        ], 260);

        if (shieldGain > 0) floatNum(from, '+' + shieldGain + ' 🛡️', 'kula-fx-num-shield');

        var mPt = main ? pos(foeFighterEl(S, main)) : null;
        if (mPt) {
            var dx = mPt.x - from.x, dy = mPt.y - from.y;
            var len = Math.hypot(dx, dy) || 1;
            var ang = Math.atan2(dy, dx) * (180 / Math.PI);
            var lance = mk('kula-fx-lance', from.x, from.y);
            lance.style.width = len + 'px';
            play(lance, [
                { transform: 'rotate(' + ang + 'deg) scaleX(0.1)', opacity: 0.9 },
                { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 1, offset: 0.45 },
                { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 0 }
            ], 340, { delay: 110 });
            setTimeout(function () {
                iceBurst(mPt, true);
                if (mainDmg > 0) floatNum(mPt, '-' + mainDmg + ' ❄️', '');
            }, 220);
        }

        splashList.forEach(function (item, i) {
            var sPt = pos(foeFighterEl(S, item.foe));
            if (!sPt) return;
            setTimeout(function () {
                iceBurst(sPt, false);
                if (item.dmg > 0) floatNum(sPt, '-' + item.dmg, '');
            }, 270 + i * 65);
        });
    }
    function freezeExecution(S, p, hits, healAmt) {
        if (lite()) return;
        var allyEl = allyFighterEl(S, p);
        var from = pos((allyEl && allyEl.querySelector('.kula-core')) || allyEl);
        if (!from) return;

        var v = mk('kula-fx-vig');
        v.style.setProperty('--x', from.x + 'px');
        v.style.setProperty('--y', from.y + 'px');
        play(v, [{ opacity: 0 }, { opacity: 1, offset: 0.28 }, { opacity: 0 }], 1000, { easing: 'linear' });

        var nova = mk('kula-fx-ring', from.x, from.y);
        play(nova, [
            { transform: 'scale(.3)', opacity: 1 },
            { transform: 'scale(4.6)', opacity: 0 }
        ], 560, { delay: 140 });

        if (healAmt > 0) floatNum(from, '+' + healAmt + ' 💚', 'kula-fx-num-heal');

        hits.forEach(function (item, i) {
            var tPt = pos(foeFighterEl(S, item.foe));
            if (!tPt) return;
            setTimeout(function () {
                iceBurst(tPt, true);
                if (item.dmg > 0) floatNum(tPt, '-' + item.dmg + ' ❄️', '');
            }, 220 + i * 70);
        });
    }
    return {
        diamondEdge: diamondEdge,
        freezeExecution: freezeExecution,
        allyFighterEl: allyFighterEl
    };
})();

BattleSkills.add(3, "kula_kof", function (S) {
    if (!S || !S.p || S.p.id !== 'kula_kof') return;
    const p = S.p;
    const now = S.now;

    if (p._kulaInit === undefined) {
        p._kulaInit = true;
        p._kulaFrost = 0;
        p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.15);
    }

    const allyCard = KulaFX.allyFighterEl(S, p);
    const kulaEl = allyCard ? allyCard.querySelector('.kula-container') : null;

    function syncFrostAttr() {
        if (kulaEl) kulaEl.setAttribute('data-kula-frost', String(Math.min(2, p._kulaFrost || 0)));
    }

    function playAnim(cls, ms) {
        if (!kulaEl) return;
        kulaEl.classList.remove('kula-skill-edge', 'kula-skill-freeze');
        void kulaEl.offsetWidth;
        kulaEl.classList.add(cls);
        setTimeout(() => {
            if (kulaEl) kulaEl.classList.remove(cls);
        }, ms);
    }

    function showBanner(text, extraCls) {
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') {
            host = document.getElementById('modal-battle') || document.body;
        }
        if (!host) host = document.body;
        const msg = document.createElement('div');
        msg.className = 'kula-skill-text' + (extraCls ? ' ' + extraCls : '');
        msg.innerText = text;
        host.appendChild(msg);
        setTimeout(() => msg.remove(), 1750);
    }

    p._kulaFrost = Math.min(3, (p._kulaFrost || 0) + 1);

    if (p._kulaFrost >= 3 && S.aliveE.length > 0) {
        p._kulaFrost = 0;
        syncFrostAttr();

        const hpBefore = p.currentHp;
        p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.10));
        const healAmt = Math.max(0, Math.floor(p.currentHp - hpBefore));

        const hits = [];
        S.aliveE.forEach(enemy => {
            if (!enemy || enemy.currentHp <= 0) return;
            if (enemy.shield > 0) enemy.shield = Math.floor(enemy.shield * 0.5);
            const isFrozen = enemy.stunnedUntil && enemy.stunnedUntil > now;
            const dmg = Math.max(1, Math.floor(p.atk * S.dMult * (isFrozen ? 3.1 : 2.4)));
            enemy.currentHp -= dmg;
            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1800);
            hits.push({ foe: enemy, dmg: dmg });
        });

        playAnim('kula-skill-freeze', 1250);
        try { KulaFX.freezeExecution(S, p, hits, healAmt); } catch (e) { }
        showBanner('❄️ FREEZE EXECUTION! VĨNH HẰNG BĂNG GIÁ! 💎', 'freeze');
        return;
    }

    syncFrostAttr();

    if (Math.random() < 0.24 && S.aliveE.length > 0) {
        const mainTarget = S.target || S.aliveE[0];
        let mainDmg = 0;
        if (mainTarget && mainTarget.currentHp > 0) {
            const isFrozen = mainTarget.stunnedUntil && mainTarget.stunnedUntil > now;
            mainDmg = Math.max(1, Math.floor(p.atk * S.dMult * (isFrozen ? 2.75 : 2.3)));
            mainTarget.currentHp -= mainDmg;
            mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0, now + 1500);
        }

        const splashList = [];
        S.aliveE.forEach(enemy => {
            if (!enemy || enemy === mainTarget || enemy.currentHp <= 0) return;
            const sDmg = Math.max(1, Math.floor(p.atk * S.dMult * 1.05));
            enemy.currentHp -= sDmg;
            splashList.push({ foe: enemy, dmg: sDmg });
        });

        const shieldGain = Math.floor(p.maxHp * 0.14);
        p.shield = (p.shield || 0) + shieldGain;

        playAnim('kula-skill-edge', 1100);
        try { KulaFX.diamondEdge(S, p, mainTarget, mainDmg, splashList, shieldGain); } catch (e) { }
        showBanner('💎 DIAMOND EDGE! CỘT BĂNG TUYỆT ĐỐI! ❄️', '');
    }
});

BattleSkills.add(3, "rudy_quaerens_magi", function (S) {
    const { now } = S;
    if (S.p.id === 'rudy_quaerens_magi' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            // Kích hoạt CSS Animation
                            const evoRudyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rudy-evolved-container`);
                            if (evoRudyEl) {
                                evoRudyEl.classList.remove('rudy-evo-active-skill');
                                void evoRudyEl.offsetWidth; // Reflow
                                evoRudyEl.classList.add('rudy-evo-active-skill');
                                setTimeout(() => {
                                    if (evoRudyEl) evoRudyEl.classList.remove('rudy-evo-active-skill');
                                }, 1800);
                            }

                            // Sát thương AoE khủng + Hiệu ứng khống chế/debuff
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK
                                enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1500); // Đóng băng 1.5s
                                enemy.atk = Math.floor(enemy.atk * 0.85); // Trũng lầy giảm 15% ATK
                            });

                            // Tạo khiên đá cho toàn đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                }
                            });

                            // Tự hồi mana/HP
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));

                            // UI Text
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "❄️ ĐẾ CẤP MA PHÁP: BĂNG LÔI QUYỂN! ⚡";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #3a86ff, #00bbf9, #9d4edd, #ff9e00);
            color: #fff; padding: 12px 30px; border-radius: 20px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 40px #00bbf9, 0 0 60px #9d4edd; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2000);
                            }
                        }
});

BattleSkills.add(3, "gojo_true_strongest", function (S) {
    const { now, vsFoeSel } = S;
    if (S.p.id === 'gojo_true_strongest') {

                            // ── KHỞI TẠO STATE ──
                            if (S.p._gtsInit === undefined) {
                                S.p._gtsInit = true;
                                S.p._gtsDomStacks = 0; // Tầng tích cho Domain Expansion
                                S.p._gtsDomainCooldown = 0; // Cooldown để tránh spam
                            }
                            S.p._gtsDomStacks = Math.min(5, S.p._gtsDomStacks + 1);
                            if (S.p._gtsDomainCooldown > 0) S.p._gtsDomainCooldown--;

                            // ── NỘI TẠI 1: VÔ HẠN (tự tạo khiên) ──
                            const shieldRate = (S.p.currentHp / S.p.maxHp) < 0.45 ? 0.45 : 0.30;
                            if (Math.random() < shieldRate) {
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "∞ Vô Hạn Kích Hoạt";
                                    msg.style.cssText = `
                position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
                background: rgba(5,15,50,0.92); color: #a0d0ff;
                padding: 5px 16px; border-radius: 20px; font-weight: 700; font-size: 12px;
                z-index: 99999; box-shadow: 0 0 14px rgba(80,150,255,0.5);
                border: 1px solid rgba(100,170,255,0.35); white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1100);
                                }
                            }

                            // ── NỘI TẠI 2: HƯ THỨC TỬ (Hollow Purple) ──
                            const hollowProcRate = (S.p.currentHp / S.p.maxHp) < 0.35 ? 0.35 : 0.22;
                            if (Math.random() < hollowProcRate && S.aliveE.length > 0) {
                                const isTrueMode = (S.p.currentHp / S.p.maxHp) < 0.35;
                                let dmgMult = isTrueMode ? 3.8 : 3.2;
                                let extraDmg = isTrueMode ? 1.5 : 1.5;

                                // Gây sát thương AoE
                                let lowestHpEnemy = null;
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp <= 0) return;
                                    let dmg = Math.floor(S.p.atk * S.dMult * dmgMult);
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                    if (!lowestHpEnemy || enemy.currentHp < lowestHpEnemy.currentHp) {
                                        lowestHpEnemy = enemy;
                                    }
                                });

                                // Bồi thêm sát thương vào kẻ yếu nhất
                                if (lowestHpEnemy && lowestHpEnemy.currentHp > 0) {
                                    let extra = Math.floor(S.p.atk * S.dMult * extraDmg);
                                    if (lowestHpEnemy.shield > 0) {
                                        let blocked = Math.min(lowestHpEnemy.shield, extra);
                                        lowestHpEnemy.shield -= blocked;
                                        extra -= blocked;
                                    }
                                    if (lowestHpEnemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        extra = Math.floor(extra * (1 - calcShieldReduction(lowestHpEnemy.shieldStat)));
                                    }
                                    lowestHpEnemy.currentHp -= Math.max(1, extra);
                                    lowestHpEnemy.stunnedUntil = now + 1200;
                                }

                                // Hồi máu nếu ở True Mode
                                if (isTrueMode) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                                }

                                // ══════ ANIMATION + ANNOUNCEMENT: HƯ THỨC 「茈」 ══════
                                {
                                    const hpTarget = (lowestHpEnemy && lowestHpEnemy.id) ? lowestHpEnemy : S.aliveE[0];
                                    const gtsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gts-container`);

                                    // 1) Animation trên nhân vật: Build-up → Release → After
                                    const domainBusy = gtsEl && (gtsEl.classList.contains('gts-domain-charge') || gtsEl.classList.contains('gts-domain-release'));
                                    if (gtsEl && !domainBusy) {
                                        let ang = 0, len = 320;
                                        const tEl = hpTarget ? document.querySelector(`${vsFoeSel} .fighter[data-id="${hpTarget.id}"]`) : null;
                                        const a = gtsEl.getBoundingClientRect();
                                        const sc = (a.width / (gtsEl.offsetWidth || 56)) || 1;
                                        if (tEl) {
                                            const b = tEl.getBoundingClientRect();
                                            const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
                                            const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
                                            ang = Math.atan2(dy, dx) * 180 / Math.PI;
                                            len = (Math.hypot(dx, dy) + b.width * 0.6) / sc;
                                        }
                                        gtsEl.style.setProperty('--gts-hp-angle', ang.toFixed(1) + 'deg');
                                        gtsEl.style.setProperty('--gts-hp-neg', (-ang).toFixed(1) + 'deg');
                                        gtsEl.style.setProperty('--gts-hp-len', len.toFixed(0) + 'px');

                                        clearTimeout(S.p._gtsHpTimer);
                                        gtsEl.classList.remove('gts-purple-cast', 'gts-hp-true');
                                        void gtsEl.offsetWidth; // restart animation
                                        gtsEl.classList.add('gts-purple-cast');
                                        if (isTrueMode) gtsEl.classList.add('gts-hp-true');
                                        S.p._gtsHpTimer = setTimeout(() => {
                                            gtsEl.classList.remove('gts-purple-cast', 'gts-hp-true');
                                        }, 2450);
                                    }

                                    // 2) Kẻ địch dính đòn khi tia chạm
                                    setTimeout(() => {
                                        S.aliveE.forEach(en => {
                                            document.querySelectorAll(`${vsFoeSel} .fighter[data-id="${en.id}"]`).forEach(el => {
                                                el.classList.remove('gts-hp-hit');
                                                void el.offsetWidth;
                                                el.classList.add('gts-hp-hit');
                                                setTimeout(() => el.classList.remove('gts-hp-hit'), 900);
                                            });
                                        });
                                    }, 900);

                                    // 3) Skill Announcement UI (append vào #battle-title)
                                    const bt = document.getElementById('battle-title');
                                    if (bt) {
                                        const dur = isTrueMode ? 2800 : 2400;

                                        const screenFx = document.createElement('div');
                                        screenFx.className = 'gts-hp-screen';
                                        bt.appendChild(screenFx);
                                        setTimeout(() => screenFx.remove(), 2500);

                                        const txt = document.createElement('div');
                                        txt.innerHTML =
                                            `<div style="font-size:11px; letter-spacing:.35em; opacity:.85; margin-bottom:3px;">` +
                                            (isTrueMode ? '— THIÊN THƯỢNG THIÊN HẠ, DUY NGÃ ĐỘC TÔN —' : '— CỰC CHI —') +
                                            `</div>` +
                                            `<div style="font-size:${isTrueMode ? 22 : 20}px;">` +
                                            (isTrueMode ? '💜 茈 HƯ THỨC TỬ — SỨC MẠNH CHÂN CHÍNH 💜' : '💜 茈 HƯ THỨC TỬ — HOLLOW PURPLE 💜') +
                                            `</div>`;
                                        txt.style.cssText = `
                                            position: fixed; bottom: 70px; left: 50%; transform: translateX(-50%);
                                            background: linear-gradient(100deg, #030720 0%, #1e3a8a 22%, #7c3aed 45%, #d946ef 58%, #1e3a8a 80%, #030720 100%);
                                            background-size: 250% 100%;
                                            color: #fff; padding: 12px 34px; border-radius: 14px; font-weight: 900;
                                            text-align: center; white-space: nowrap; z-index: 99999;
                                            text-shadow: 0 0 12px rgba(220,180,255,.95), 0 0 26px rgba(139,92,246,.9);
                                            border: 2px solid rgba(220,180,255,.7);
                                            box-shadow: 0 0 40px #8b5cf6, 0 0 90px rgba(59,130,246,.7), inset 0 0 18px rgba(255,255,255,.25);
                                            animation: gts-hp-title-in ${dur}ms ease-out forwards, gts-hp-title-shine 1.2s linear infinite;
                                            pointer-events: none;
                                        `;
                                        bt.appendChild(txt);
                                        setTimeout(() => txt.remove(), dur + 100);
                                    }
                                }

                                // Reset stack domain để không bị trùng
                                S.p._gtsDomStacks = 0;
                            }

                            // ── NỘI TẠI 3: VÔ LƯỢNG KHÔNG XỨ (Domain Expansion) ──
                            if (S.p._gtsDomStacks >= 5 && S.p._gtsDomainCooldown === 0 && S.aliveE.length > 0) {
                                S.p._gtsDomStacks = 0;
                                S.p._gtsDomainCooldown = 3; // cooldown 3 lượt để tránh spam

                                // Kích hoạt animation buildup + release
                                const gtsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gts-container`);
                                if (gtsEl) {
                                    gtsEl.classList.remove('gts-domain-charge', 'gts-domain-release');
                                    void gtsEl.offsetWidth; // force reflow
                                    gtsEl.classList.remove('gts-purple-cast', 'gts-hp-true');
                                    gtsEl.classList.add('gts-domain-charge');
                                    setTimeout(() => {
                                        if (gtsEl) gtsEl.classList.remove('gts-domain-charge');
                                        gtsEl.classList.add('gts-domain-release');
                                        setTimeout(() => {
                                            if (gtsEl) gtsEl.classList.remove('gts-domain-release');
                                        }, 1200);
                                    }, 800);
                                }

                                // Gây sát thương AoE + choáng + khiên toàn đội
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp <= 0) return;
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.8);
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                    enemy.stunnedUntil = now + 1500;
                                });

                                // Tạo khiên cho toàn đội
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.15);
                                    }
                                });

                                // UI Notification Domain
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌀 VÔ LƯỢNG KHÔNG XỨ – DOMAIN EXPANSION!";
                                    msg.style.cssText = `
                position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #010510, #1144cc, #77aaff, #1144cc, #010510);
                color: #cce8ff; padding: 12px 30px; border-radius: 28px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px rgba(70,140,255,0.85);
                z-index: 99999; border: 1px solid rgba(130,200,255,0.5);
                text-shadow: 0 0 12px rgba(255,255,255,0.6);
                white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2200);
                                }
                            }
                        }
});

BattleSkills.add(3, "ace_ayb", function (S) {
    const { now } = S;
    if (S.p.id === 'ace_ayb' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const aceEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ace-container`);
                            if (aceEl) {
                                aceEl.classList.remove('ace-fatal-active');
                                void aceEl.offsetWidth; // Force reflow
                                aceEl.classList.add('ace-fatal-active');
                                setTimeout(() => {
                                    if (aceEl) aceEl.classList.remove('ace-fatal-active');
                                }, 2500);
                            }

                            // 2. Hiệu ứng Text UI: Cảnh báo Lỗi
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚠️ FATAL_ERROR: THREAD_EXCEPTION_NOT_HANDLED ⚠️";
                                msg.style.cssText = `
            position: fixed;
            bottom: -65px;
            left: 50%;
            transform: translateX(-50%);
            background: #000;
            color: #fff;
            padding: 12px 30px;
            border-radius: 4px;
            font-family: 'Courier New', Courier, monospace;
            font-weight: 900;
            font-size: 16px;
            box-shadow: 0 0 20px #ff0000, inset 0 0 10px #0000ff;
            z-index: 99999;
            text-shadow: 2px 2px 0px #0000ff, -2px -2px 0px #ff0000;
            border: 2px dashed #ff0000;
            white-space: nowrap;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 2000);
                            }

                            // 3. Cơ chế Delayed Attack: Gây sát thương sau 1.2s (Khớp với Beam Fire trong CSS)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Nếu Ace chết trước khi chùm tia bắn ra thì hủy
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        enemy.shield = 0; // Xóa sổ hoàn toàn khiên bảo vệ
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.04); // 404% ATK Sát thương chuẩn
                                        enemy.stunnedUntil = now + 2000; // Choáng 2s

                                        // Để lại mã lỗi thiêu đốt
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        });
                                    }
                                });
                            }, 1200);
                        }
});

BattleSkills.add(3, "ace_ayb", function (S) {
    if (S.p.id === 'ace_ayb' && S.p.currentHp <= 0 && !S.p._fatalRevive) {
                            S.p._fatalRevive = true;
                            S.p.currentHp = S.p.maxHp; // Hồi sinh đầy 100% HP
                            S.p.atk = Math.floor(S.p.atk * 1.50); // Tăng 50% ATK vĩnh viễn

                            // Ghi đè thực tại: Giảm 50% HP hiện tại của toàn bộ địch
                            S.aliveE.forEach(enemy => {
                                if (enemy.currentHp > 0) {
                                    enemy.currentHp = Math.max(1, Math.floor(enemy.currentHp * 0.5));
                                }
                            });

                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "💀 [404] TỪ CHỐI BỊ XÓA BỎ. GHI ĐÈ THỰC TẠI! 💀";
                                msg.style.cssText = `
            position: fixed;
            bottom: -60px;
            left: 50%;
            transform: translateX(-50%);
            background: #fff;
            color: #000;
            padding: 10px 25px;
            border-radius: 0px;
            font-family: 'Courier New', Courier, monospace;
            font-weight: 900;
            font-size: 15px;
            box-shadow: 0 0 50px #ff0000;
            z-index: 99999;
            text-shadow: 2px 2px 0px #ff0000, -2px -2px 0px #0000ff;
            border: 4px solid #000;
            white-space: nowrap;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 2500);
                            }
                        }
});

BattleSkills.add(3, "zpow", function (S) {
    const { now, target } = S;
    if (S.p.id === 'zpow' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt hoạt ảnh CSS
                            const zpowEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zenitsu-mythic-container`);
                            if (zpowEl) {
                                zpowEl.classList.remove('zen-zpow-active');
                                void zpowEl.offsetWidth; // Force reflow
                                zpowEl.classList.add('zen-zpow-active');
                                setTimeout(() => {
                                    if (zpowEl) zpowEl.classList.remove('zen-zpow-active');
                                }, 1500);
                            }

                            // 2. Sát thương lên mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);
                                target.stunnedUntil = now + 800; // Choáng 0.8s
                            }

                            // 3. Lướt qua 2 kẻ địch khác
                            const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                            extraTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800);
                            });

                            // 4. Tạo khiên Điện Từ
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                            // 5. Hiệu ứng UI Text bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ PHÍCH LỊCH NHẤT THIỂM: LỤC LIÊN! ⚡";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #ffcc00, #ffffff, #ffcc00, #111);
            color: #000; padding: 12px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #ffcc00, 0 0 50px #ffffff; z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});
