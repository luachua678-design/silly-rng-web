/* =====================================================================
   Kỹ năng chiến đấu — phần 01/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: doraemon_chrono, superman_dc, jonathan_speedwagon, geto_suguru, gemini_core, goku_base, itachi_akatsuki, nami_pre_ts, athena_kof98, grok_xai_mythic, batman_dc, chatgpt_oracle, orochi_kof98, kakashi_zabuza_arc, itachi_edo, rina_mythic, xich_hoa_thien_ton, frisk_undertale, kj_saga, jk_saga, luffy_gear4_boundman
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(1, "doraemon_chrono", function (S) {
    const { now, target } = S;
    if (S.p.id === 'doraemon_chrono') {
                        const dmxTarget = (typeof target !== 'undefined' && target && target.currentHp > 0)
                            ? target : S.aliveE.find(e => e.currentHp > 0);

                        if (dmxTarget && Math.random() < 0.25) {
                            dmxTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2);
                            dmxTarget.stunnedUntil = Math.max(dmxTarget.stunnedUntil || 0, now + 500);

                            S.aliveP.forEach(ally => {
                                ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.06);
                            });

                            const dmxEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dmx-container`);
                            if (dmxEl) {
                                dmxEl.classList.remove('dmx-ult-active');
                                void dmxEl.offsetWidth;
                                dmxEl.classList.add('dmx-ult-active');
                                setTimeout(() => dmxEl.classList.remove('dmx-ult-active'), 1250);
                            }

                            if (document.getElementById('battle-title')) {
                                dmxShowAwakenText("🔔 ĐẠI BÁC KHÔNG KHÍ × CỔNG THẦN KỲ!", 1300, false);
                            }
                        }

                        if (!S.p._dmxRewound && S.p.currentHp > 0 && S.p.currentHp / S.p.maxHp < 0.35) {
                            S.p._dmxRewound = true;
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);
                            if (document.getElementById('battle-title')) {
                                dmxShowAwakenText("⏳ KHĂN TRẢI BÀN THỜI GIAN – QUAY NGƯỢC!", 1500, false);
                            }
                        }
                    }
});

BattleSkills.add(2, "superman_dc", function (S) {
    if (S.p.id !== 'superman_dc') return;
    const p = S.p;
    const now = S.now;
    const target = S.target;

    if (p._solarCharge === undefined) p._solarCharge = 0;
    if (p._supLastStandUsed === undefined) p._supLastStandUsed = false;

    const getEl = () => document.querySelector((S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .superman-container`)
        || document.querySelector(`.fighter[data-id="${p.id}"] .superman-container`);
    const setStacks = (n) => { const el = getEl(); if (el) el.setAttribute('data-sup-stacks', String(n)); };
    const playCls = (cls, dur) => {
        const el = getEl(); if (!el) return;
        clearTimeout(p._supAnimT);
        el.classList.remove('sup-cast', 'sup-stand');
        void el.offsetWidth;
        el.style.setProperty('--sup-dur', (dur / 1000) + 's');
        el.classList.add(cls);
        p._supAnimT = setTimeout(() => {
            el.classList.remove(cls);
            if (cls === 'sup-cast') setStacks(p._solarCharge || 0);
        }, dur);
    };
    const supText = (txt, bg, border, bottom) => {
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (!host) return;
        const msg = document.createElement('div');
        msg.className = 'sup-txt';
        msg.innerText = txt;
        msg.style.cssText = `
            position:fixed; bottom:${bottom}px; left:50%; transform:translateX(-50%);
            background:${bg}; color:#fff8dc; padding:9px 24px; border-radius:10px;
            font-weight:900; font-size:14px; letter-spacing:0.4px;
            border:2px solid ${border}; box-shadow:0 0 24px rgba(255,215,75,0.75);
            text-shadow:0 1px 4px #000; z-index:99999; white-space:nowrap; pointer-events:none;`;
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 1750);
    };

    let textSlot = 0;

    // === 1. Man of Steel · Last Stand (HP <= 38%, 1 lần/trận) ===
    if (!p._supLastStandUsed && p.currentHp > 0 && (p.currentHp / p.maxHp) <= 0.38) {
        p._supLastStandUsed = true;
        const hp0 = p.currentHp;
        const healAmt = Math.floor(p.maxHp * 0.26);
        p.currentHp = Math.min(p.maxHp, p.currentHp + healAmt);
        const realHeal = Math.floor(p.currentHp - hp0);
        const shieldAmt = Math.floor(p.maxHp * 0.18);
        p.shield = (p.shield || 0) + shieldAmt;
        p.atk = Math.floor(p.atk * 1.15);
        p.burns = [];
        p.stunnedUntil = 0;
        S.aliveE.forEach(e => {
            if (e.currentHp > 0) e.stunnedUntil = Math.max(e.stunnedUntil || 0, now + 650);
        });

        playCls('sup-stand', 1550);
        if (window.SupermanFX) SupermanFX.lastStand(S, p, { heal: realHeal, shield: shieldAmt, atkPct: 15 });
        supText('🛡️ MAN OF STEEL · LAST STAND!',
            'linear-gradient(90deg, #0b2260, #1f5fd6, #ffd84d, #ff3b30, #0b2260)',
            '#ffe57f', 36);
        textSlot = 1;
    }

    // === 2. Tích Năng Lượng Mặt Trời & Solar Heat Sweep ===
    p._solarCharge = Math.min(3, p._solarCharge + 1);
    setStacks(p._solarCharge);

    const batman = S.aliveP.find(ally => ally.id === 'batman_dc' && ally.currentHp > 0);
    const hasBatman = !!batman;
    const procChance = hasBatman ? 0.28 : 0.20;
    const forcedProc = p._solarCharge >= 3;

    if ((forcedProc || Math.random() < procChance) && S.aliveE.length > 0) {
        p._solarCharge = 0;

        const isOvercharged = (p.currentHp / p.maxHp) >= 0.70;
        const mainMult = isOvercharged ? (hasBatman ? 3.1 : 2.9) : (hasBatman ? 2.6 : 2.4);
        const splashMult = isOvercharged ? (hasBatman ? 1.10 : 1.05) : 0.95;
        const stunTime = hasBatman ? 700 : 550;

        const mainTarget = (target && target.currentHp > 0) ? target : S.aliveE.find(e => e.currentHp > 0);
        let mainDmg = 0;
        if (mainTarget) {
            mainDmg = Math.floor(p.atk * S.dMult * mainMult);
            mainTarget.currentHp -= mainDmg;
            mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0, now + stunTime);
        }

        const splashList = [];
        S.aliveE.forEach(enemy => {
            if (enemy !== mainTarget && enemy.currentHp > 0) {
                const sd = Math.floor(p.atk * S.dMult * splashMult);
                enemy.currentHp -= sd;
                splashList.push({ t: enemy, d: sd });
            }
        });

        let shieldInfo = null;
        const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
        if (aliveAllies.length > 0) {
            const lowestAlly = aliveAllies.reduce((low, cur) =>
                (cur.currentHp / cur.maxHp) < (low.currentHp / low.maxHp) ? cur : low
            );
            const sh = Math.floor(lowestAlly.maxHp * 0.12);
            lowestAlly.shield = (lowestAlly.shield || 0) + sh;
            shieldInfo = { t: lowestAlly, amt: sh };
        }

        let healSelf = 0, batmanHeal = 0;
        if (hasBatman && batman) {
            const bh = Math.floor(batman.maxHp * 0.05);
            batman.shield = (batman.shield || 0) + Math.floor(batman.maxHp * 0.06);
            batman.currentHp = Math.min(batman.maxHp, batman.currentHp + bh);
            batmanHeal = bh;

            const shSelf = Math.floor(p.maxHp * 0.05);
            p.currentHp = Math.min(p.maxHp, p.currentHp + shSelf);
            healSelf = shSelf;
        }

        setStacks(3);
        playCls('sup-cast', 1550);
        if (window.SupermanFX) {
            SupermanFX.sweep(S, p, {
                main: mainTarget ? { t: mainTarget, d: mainDmg } : null,
                splash: splashList,
                crit: isOvercharged,
                shieldAlly: shieldInfo,
                healSelf: healSelf,
                batman: batman,
                batmanHeal: batmanHeal
            });
        }
        supText(
            hasBatman ? '⚔️ JUSTICE TRINITY · SOLAR HEAT SWEEP!' : '☀️ SOLAR HEAT SWEEP!',
            'linear-gradient(90deg, #132d75, #ff3b30, #ffd84d, #ff3b30, #132d75)',
            '#ffd84d',
            36 + textSlot * 42
        );
    }
});

BattleSkills.add(1, "jonathan_speedwagon", function (S) {
    const { now, target } = S;
    if (S.p.id === 'jonathan_speedwagon') {
                        // Khởi tạo biến đếm nhịp
                        if (S.p._jjspwStacks === undefined) S.p._jjspwStacks = 0;
                        S.p._jjspwStacks++;

                        const isOverdrive = (S.p.currentHp / S.p.maxHp) <= 0.45 || S.p._jjspwStacks >= 3;
                        const procChance = isOverdrive ? 1 : 0.20;

                        if (Math.random() < procChance && S.aliveE.length > 0) {

                            // 1. Kích hoạt Animation CSS
                            const jjspwEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jjspw-container`);
                            if (jjspwEl) {
                                jjspwEl.classList.remove('jjspw-active-assist', 'jjspw-active-overdrive');
                                void jjspwEl.offsetWidth; // Force reflow
                                jjspwEl.classList.add(isOverdrive ? 'jjspw-active-overdrive' : 'jjspw-active-assist');
                                setTimeout(() => {
                                    if (jjspwEl) jjspwEl.classList.remove('jjspw-active-assist', 'jjspw-active-overdrive');
                                }, isOverdrive ? 2000 : 1200);
                            }

                            if (isOverdrive) {
                                // === TUYỆT KỸ: SUNLIGHT YELLOW OVERDRIVE ===
                                S.p._jjspwStacks = 0; // Reset stack

                                // Delay sát thương để khớp lúc cú đấm liên hoàn kết thúc và bùng nổ (khoảng 1.2s)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Sát thương siêu khủng lên mục tiêu chính (Xuyên Khiên)
                                    if (target) {
                                        target.shield = 0;
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                        target.stunnedUntil = now + 1500; // Choáng 1.5s

                                        // Thiêu đốt bằng Hamon
                                        if (!target.burns) target.burns = [];
                                        target.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        });
                                    }

                                    // Speedwagon Foundation: Bọc khiên khổng lồ (25% HP) & Giải hiệu ứng cho toàn đội
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                            ally.burns = []; // Thanh tẩy thiêu đốt/chảy máu/độc
                                        }
                                    });

                                    // UI Text Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "☀️ SUNLIGHT YELLOW OVERDRIVE! SỨC MẠNH CỦA TÌNH BẠN! 🛡️";
                                        msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #ffaa00, #ff4500, #ffaa00, #111);
                        color: #fff; padding: 12px 35px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #ffaa00, 0 0 60px #ff4500; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                        letter-spacing: 1px; animation: fadeOutUp 1.8s ease-out forwards;
                    `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1200);

                            } else {
                                // === KỸ NĂNG HỖ TRỢ: MŨ RĂNG CƯA & SƠ CỨU ===
                                // 1. Mũ Răng Cưa bay trúng 2 mục tiêu ngẫu nhiên
                                const hatTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                hatTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK

                                    // Trừ khiên
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Chảy máu do dao lam
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                        remaining: 3
                                    });
                                });

                                // 2. Viện trợ Y Tế: Hồi 15% HP cho đồng đội thấp máu nhất
                                const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.15));
                                }

                                // 3. UI Text Hỗ Trợ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🎩 TÔI SẼ YỂM TRỢ CẬU, JOJO!! ✚";
                                    msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #222, #555, #222);
                    color: #32cd32; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #32cd32; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
                `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
                    }
});

/* GETO SUGURU – Chú Linh Thao Túng (REWORK). Trạng thái riêng: p._gtoInit, p._gtoSouls (0..5), p._gtoSeen (kẻ địch còn sống nhịp trước), p._gtoLock.
   Nguyền Hồn: đầu trận 2, +1 mỗi nhịp, +2 mỗi kẻ địch gục. Đủ 5 → Uzumaki (tiêu hết). Còn lại 22%/nhịp: Nguyền Hồn Cắn Xé.
   Hình ảnh: GetoFX (js/02c-pack-geto-fx.js) + class gto-active-* trên .geto-container. Sát thương luôn tính ở đây. */
BattleSkills.add(1, "geto_suguru", function (S) {
    const { now } = S;
    if (S.p.id === 'geto_suguru' && S.aliveE.length > 0) {
        const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
        if (p._gtoInit === undefined) { p._gtoInit = true; p._gtoSouls = 2; p._gtoSeen = []; p._gtoLock = 0; }
        const SOUL_MAX = 5;
        const foes = () => S.aliveE.filter(e => e.currentHp > 0);
        const mate = S.aliveP.find(ally => ally.id === 'gojfwfeww' && ally.currentHp > 0); // Cặp Đôi Tối Cường

        const sel = (S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .geto-container`;
        const gEl = document.querySelector(sel) || document.querySelector(`.fighter[data-id="${p.id}"] .geto-container`);
        const gPlay = (cls, ms) => {
            if (!gEl) return;
            gEl.classList.remove('gto-active-release', 'gto-active-uzumaki', 'gto-active-absorb');
            void gEl.offsetWidth;
            gEl.classList.add(cls);
            setTimeout(() => { if (gEl) gEl.classList.remove(cls); }, ms);
        };
        const gAttr = () => { if (gEl) gEl.setAttribute('data-souls', String(Math.max(0, Math.min(SOUL_MAX, p._gtoSouls)))); };
        const gText = (txt, grad, glow, bottom) => {
            // #battle-title bị 21-nikke-game.css ẩn (display:none) → nếu vậy gắn vào #modal-battle (không transform → fixed theo viewport)
            let host = document.getElementById('battle-title');
            if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
            if (!host) return;
            const msg = document.createElement('div');
            msg.innerText = txt; msg.className = 'gto-txt';
            msg.style.cssText = `
                position: fixed; bottom: ${bottom || 35}px; left: 50%; transform: translateX(-50%);
                background: ${grad}; color: #fff; padding: 11px 28px; border-radius: 14px;
                font-weight: 900; font-size: 15px; letter-spacing: 1px; white-space: nowrap; pointer-events: none;
                box-shadow: 0 0 30px ${glow}, 0 0 55px ${glow}, inset 0 0 10px rgba(255,255,255,.25);
                text-shadow: 0 0 8px #000, 0 0 14px ${glow};
                border: 2px solid rgba(220, 180, 255, .7); z-index: 99999;
            `;
            host.appendChild(msg);
            setTimeout(() => msg.remove(), 1780);
        };
        const heal = (u, n) => { u.currentHp = Math.min(u.maxHp, u.currentHp + n); };

        // 1) Thu phục: kẻ địch nhịp trước còn sống mà nay đã gục → nuốt hồn của chúng (+2 mỗi kẻ)
        const fell = p._gtoSeen.filter(e => e.currentHp <= 0).length;
        p._gtoSeen = foes();
        if (fell > 0 && p._gtoSouls < SOUL_MAX) {
            const gain = Math.min(SOUL_MAX - p._gtoSouls, 2 * fell);
            p._gtoSouls += gain;
            if (now >= p._gtoLock) gPlay('gto-active-absorb', 700);
            GetoFX.absorb(S, p, gain);
            gText("👁️ THU PHỤC NGUYỀN HỒN!", "linear-gradient(90deg, #2a0a4a, #7a2cd8, #ff5ce1)", "#b266ff", 85);
        }
        // 2) Mỗi nhịp +1 hồn
        p._gtoSouls = Math.min(SOUL_MAX, p._gtoSouls + 1);

        const pool = foes();
        if (p._gtoSouls >= SOUL_MAX && pool.length) {
            // 3a) CỰC CHI PHIÊN: UZUMAKI – nén toàn bộ hồn: sát thương lên TẤT CẢ + choáng + hồi
            const k = mate ? 1.6 : 1.1, stun = mate ? 1200 : 900, hk = mate ? 0.15 : 0.08;
            const results = pool.map(e => {
                const d = Math.floor(p.atk * S.dMult * k);
                e.currentHp -= d;
                e.stunnedUntil = Math.max(e.stunnedUntil || 0, now + stun);
                return { t: e, d: d };
            });
            const hv = Math.floor(p.maxHp * hk);
            heal(p, hv);
            if (mate) heal(mate, hv);
            // hồn giữ nguyên hiển thị (data-souls=5) trong pha tụ lực, tiêu hao khi quả cầu rời tay
            p._gtoSouls = 0;
            p._gtoLock = now + 2100;
            gPlay('gto-active-uzumaki', 2200);
            setTimeout(gAttr, 1500);
            GetoFX.uzumaki(S, p, results, hv, !!mate);
            gText(mate ? "🌀 UZUMAKI! CẶP ĐÔI TỐI CƯỜNG! 🤞" : "🌀 CỰC CHI PHIÊN: UZUMAKI!",
                mate ? "linear-gradient(90deg, #1a0033, #8a2be2, #00aaff, #ff5ce1)" : "linear-gradient(90deg, #1a0033, #8a2be2, #4b0082, #ff5ce1)",
                mate ? "#6ab8ff" : "#8a2be2", 35);
            return; // không gọi gAttr ngay: giữ orb tới khi tung chiêu
        } else if (pool.length && now >= p._gtoLock && Math.random() < 0.22) {
            // 3b) NGUYỀN HỒN CẮN XÉ: 2 (3 nếu có Gojo Teen) nguyền hồn cắn 150% ATK, hút máu 40%
            const n = mate ? 3 : 2;
            const sh = [...pool].sort(() => 0.5 - Math.random());
            const hits = [];
            let total = 0;
            for (let i = 0; i < n; i++) {
                const t = sh[i % sh.length];
                const d = Math.floor(p.atk * S.dMult * 1.5);
                t.currentHp -= d;
                total += d;
                hits.push({ t: t, d: d });
            }
            const ls = Math.floor(total * 0.4);
            heal(p, ls);
            p._gtoLock = now + 1000;
            gPlay('gto-active-release', 1200);
            GetoFX.release(S, p, hits, ls);
            gText("🐍 NGUYỀN HỒN CẮN XÉ!", "linear-gradient(90deg, #1a0033, #6a2cc8, #b266ff, #ff5ce1)", "#a26bff", 35);
        }
        gAttr();
    }
});

BattleSkills.add(1, "gemini_core", function (S) {
    if (S.p.id === 'gemini_core' && Math.random() < 0.22 && S.aliveE.length > 0) {
                        // 1. Kích hoạt hoạt ảnh CSS
                        const geminiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gemini-container`);
                        if (geminiEl) {
                            geminiEl.classList.remove('gemini-active-skill');
                            void geminiEl.offsetWidth; // Force reflow
                            geminiEl.classList.add('gemini-active-skill');
                            setTimeout(() => {
                                if (geminiEl) geminiEl.classList.remove('gemini-active-skill');
                            }, 1800);
                        }

                        // 2. Chọn 2 mục tiêu ngẫu nhiên
                        let targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);

                        // 3. Xử lý sát thương, phá khiên và debuff
                        targets.forEach(enemy => {
                            enemy.shield = 0; // Multimodal xuyên thủng dữ liệu (Phá khiên)
                            let damage = Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                            enemy.currentHp -= Math.max(1, damage);
                            enemy.atk = Math.floor(enemy.atk * 0.85); // Giảm 15% ATK
                        });

                        // 4. Hỗ trợ toàn đội (Tạo Khiên & Hồi HP)
                        S.aliveP.forEach(ally => {
                            if (ally.currentHp > 0) {
                                let heal = Math.floor(ally.maxHp * 0.15);
                                ally.currentHp = Math.min(ally.maxHp, ally.currentHp + heal);
                                ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.15);
                            }
                        });

                        // 5. Text UI Bùng nổ
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = "✨ MULTIMODAL BURST: RESOLVING QUERIES! ✨";
                            msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #4285F4, #9B72CB, #F4B400, #111);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #4285F4, 0 0 50px #9B72CB; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
        `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 1800);
                        }
                    }
});

BattleSkills.add(1, "goku_base", function (S) {
    const { now, target } = S;
    if (S.p.id === 'goku_base' && S.aliveE.length) {
                        if (S.p._gokuZenkai === undefined) S.p._gokuZenkai = false;

                        const hpRatio = S.p.currentHp / S.p.maxHp;
                        const hasFusionAlly = S.aliveP.some(a =>
                            (a.id === 'gogeta_ssb_mythic' || a.id === 'vegito_ssb_mythic') && a.currentHp > 0
                        );

                        const lowHpAwaken = hpRatio <= 0.35 && !S.p._gokuZenkai;
                        const procChance = (S.p._gokuZenkai ? 0.28 : 0.18) + (hasFusionAlly ? 0.05 : 0);

                        if (lowHpAwaken || Math.random() < procChance) {
                            if (lowHpAwaken) {
                                S.p._gokuZenkai = true;
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.35));
                                S.p.atk = Math.floor(S.p.atk * 1.25);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                            }

                            const gokuFx = document.querySelector(`.fighter[data-id="${S.p.id}"] .goku-primal-v2-container`);
                            if (gokuFx) {
                                gokuFx.classList.toggle('goku-primal-v2-zenkai', S.p._gokuZenkai);
                                gokuFx.classList.remove('goku-primal-v2-active-charge', 'goku-primal-v2-active-release');
                                void gokuFx.offsetWidth;
                                gokuFx.classList.add('goku-primal-v2-active-charge');
                                setTimeout(() => {
                                    if (!gokuFx.isConnected) return;
                                    gokuFx.classList.remove('goku-primal-v2-active-charge');
                                    gokuFx.classList.add('goku-primal-v2-active-release');
                                }, 220);
                                setTimeout(() => {
                                    if (!gokuFx.isConnected) return;
                                    gokuFx.classList.remove('goku-primal-v2-active-release');
                                }, 1100);
                            }

                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = S.p._gokuZenkai ? "🔥 SUPER KAMEHAMEHA!! 🔥" : "🌊 KA...ME...HA...ME...HA!!";
                                msg.style.cssText = `
                position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #0a1a4a, #00d9ff, #ffffff, #ffb347, #0a1a4a);
                color: #fff; padding: 10px 28px; border-radius: 999px; font-weight: 900;
                font-size: 14px; letter-spacing: 1px; white-space: nowrap;
                box-shadow: 0 0 24px rgba(0,217,255,.55), 0 0 38px rgba(255,179,71,.45);
                text-shadow: 0 0 8px #000; border: 1px solid rgba(255,255,255,.9);
                z-index: 99999; pointer-events: none;
            `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1400);
                            }

                            const mainMult = S.p._gokuZenkai ? 3.15 : 2.35;
                            const splashMult = S.p._gokuZenkai ? 1.10 : 0.85;
                            const burnMult = S.p._gokuZenkai ? 0.14 : 0.10;
                            const mainStun = S.p._gokuZenkai ? 850 : 550;

                            if (target) {
                                let dmg = Math.floor(S.p.atk * S.dMult * mainMult);

                                if (target.shield > 0) {
                                    const blocked = Math.min(target.shield, dmg);
                                    target.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(target.shieldStat)));
                                }

                                target.currentHp -= Math.max(1, dmg);
                                target.stunnedUntil = now + mainStun;
                            }

                            S.aliveE.forEach(enemy => {
                                if (enemy.currentHp <= 0) return;

                                if (enemy !== target) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * splashMult);

                                    if (enemy.shield > 0) {
                                        const blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }

                                    enemy.currentHp -= Math.max(1, dmg);
                                }

                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.max(1, Math.floor(S.p.atk * S.dMult * burnMult)),
                                    remaining: S.p._gokuZenkai ? 4 : 3
                                });
                            });
                        }
                    }
});

BattleSkills.add(1, "itachi_akatsuki", function (S) {
    const { now, target } = S;
    if (S.p.id === 'itachi_akatsuki' && Math.random() < 0.22 && S.aliveE.length > 0) {
                        const isTotsuka = (S.p.currentHp / S.p.maxHp) <= 0.50;
                        const itachiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .itachi-akatsuki-container`);

                        // 1. Kích hoạt Animation CSS
                        if (itachiEl) {
                            itachiEl.classList.remove('itachi-active-tsukuyomi', 'itachi-active-totsuka');
                            void itachiEl.offsetWidth; // Force reflow
                            itachiEl.classList.add(isTotsuka ? 'itachi-active-totsuka' : 'itachi-active-tsukuyomi');
                            setTimeout(() => {
                                if (itachiEl) itachiEl.classList.remove('itachi-active-tsukuyomi', 'itachi-active-totsuka');
                            }, isTotsuka ? 1800 : 1500);
                        }

                        if (isTotsuka) {
                            // === KIẾM TOTSUKA (Tuyệt sát) ===
                            if (target) {
                                target.shield = 0; // Xuyên phá khiên
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.2); // 420% ATK
                                target.stunnedUntil = now + 2000; // Phong ấn (Choáng 2s)
                            }

                            // Sát thương lan
                            S.aliveE.forEach(enemy => {
                                if (enemy !== target && enemy.currentHp > 0) {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                }
                            });

                            // Tự hồi sinh lực (20% HP)
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));

                            // UI Text
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🗡️ KIẾM TOTSUKA! KẾT THÚC RỒI! 🗡️";
                                msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0000, #ff4500, #ffaa00, #ff4500, #4a0000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ff4500, 0 0 60px #ffaa00; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #ff0000; white-space: nowrap;
            `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        } else {
                            // === TSUKUYOMI (Ảo thuật) ===
                            const tsukuTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            tsukuTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // Sát thương nền
                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                enemy.atk = Math.floor(enemy.atk * 0.80); // Giảm 20% ATK

                                // Hắc Viêm thiêu đốt
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 3
                                });
                            });

                            // UI Text
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌙 TSUKUYOMI... CHÌM VÀO ẢO ẢNH! 👁️";
                                msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #000);
                color: #ffcccc; padding: 10px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 30px #ff0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ff0000; white-space: nowrap;
                filter: invert(0.1);
            `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
                    }
});

BattleSkills.add(1, "nami_pre_ts", function (S) {
    if (S.p.id !== 'nami_pre_ts') return;
    const p = S.p, now = S.now; // giữ tham chiếu cục bộ cho các callback setTimeout
    if (p._nmxInit === undefined) { p._nmxInit = true; p._nmxVolt = 0; p._nmxCasts = 0; p._nmxMirageAt = 0; }
    const foes = S.aliveE.filter(e => e.currentHp > 0);

    const sel = (S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .nami-prets-container`;
    const nEl = document.querySelector(sel) || document.querySelector(`.fighter[data-id="${p.id}"] .nami-prets-container`);
    const setVolt = () => { if (nEl) nEl.setAttribute('data-nmx-volt', String(p._nmxVolt)); };

    // Điện Áp: mỗi nhịp đánh trượt +1 (tối đa 4) → lần thứ 5 chắc chắn tung chiêu
    if (!(foes.length && (p._nmxVolt >= 4 || Math.random() < 0.22))) {
        if (foes.length) { p._nmxVolt = Math.min(4, p._nmxVolt + 1); setVolt(); }
        return;
    }
    p._nmxVolt = 0; setVolt();
    p._nmxCasts++;

    // 1) Thunderbolt Tempo: sét 2 địch (150% ATK, choáng 1s) · mỗi lần thứ 3 = ZEUS: toàn địch (170% ATK, choáng 1.2s)
    const finale = p._nmxCasts % 3 === 0;
    const picked = finale ? foes : [...foes].sort(() => 0.5 - Math.random()).slice(0, 2);
    const hits = picked.map(e => {
        const d = Math.floor(p.atk * S.dMult * (finale ? 1.7 : 1.5));
        e.currentHp -= d;
        e.stunnedUntil = Math.max(e.stunnedUntil || 0, now + (finale ? 1200 : 1000));
        return { t: e, d: d };
    });

    // 2) Miêu Tặc: trộm vàng (2-8, Zeus 8-14)
    const stolen = finale ? 8 + Math.floor(Math.random() * 7) : 2 + Math.floor(Math.random() * 7);
    S.namiStolenGold += stolen;

    // 3) Mirage Tempo (HP ≤ 40%, hồi 8s): khiên 25% HP + địch -15% ATK
    let mirage = null;
    if ((p.currentHp / p.maxHp) <= 0.40 && now >= p._nmxMirageAt) {
        p._nmxMirageAt = now + 8000;
        const sh = Math.floor(p.maxHp * 0.25);
        p.shield = (p.shield || 0) + sh;
        foes.forEach(e => { e.atk = Math.floor(e.atk * 0.85); });
        mirage = { shield: sh };
    }

    // 4) Hoạt ảnh 3 pha (tụ lực → phóng → dư âm) trên thẻ + FX bay tới mục tiêu
    if (window.NamiFX) NamiFX.cast(S, p, { hits: hits, finale: finale, mirage: mirage, stolen: stolen });
    if (nEl) {
        clearTimeout(p._nmxAnimT);
        nEl.classList.remove('nami-active-skill');
        void nEl.offsetWidth; // chạy lại animation
        nEl.classList.add('nami-active-skill');
        p._nmxAnimT = setTimeout(() => { if (nEl) nEl.classList.remove('nami-active-skill'); }, 1500);
    }

    // 5) Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
    let host = document.getElementById('battle-title');
    if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
    if (host) {
        const msg = document.createElement('div');
        msg.className = 'nmx-txt';
        msg.innerText = finale ? "ZEUS・THIÊN KHÍ LÔI TEMPO" : (mirage ? "THUNDERBOLT TEMPO・MIRAGE" : "THUNDERBOLT TEMPO");
        msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: ${finale ? 'linear-gradient(90deg, #00264d, #0099ff, #ffe14a, #ff8a1f)' : 'linear-gradient(90deg, #00334d, #00bfff, #ffaa00)'};
            color: #fff; padding: 11px 22px; border-radius: 14px; font-weight: 900; font-size: clamp(12px, 3.9vw, 15px);
            white-space: nowrap; pointer-events: none; max-width: 94vw; box-sizing: border-box; text-align: center;
            box-shadow: 0 0 30px #00cfff, 0 0 55px #0090ff, inset 0 0 10px rgba(255,255,255,.3);
            text-shadow: 0 0 8px #000, 0 0 14px #00e5ff; border: 2px solid #fff3a8; z-index: 99999;
        `;
        host.appendChild(msg);
        setTimeout(() => msg.remove(), 1800);
    }
});

BattleSkills.add(1, "athena_kof98", function (S) {
    if (S.p.id === 'athena_kof98') {
                        if (S.p._athenaCharge === undefined) S.p._athenaCharge = 0;
                        S.p._athenaCharge++;

                        const hpRatio = S.p.currentHp / S.p.maxHp;
                        const isUltimate = hpRatio <= 0.40; // Dưới 40% máu kích hoạt Tuyệt Kỹ
                        const procChance = isUltimate ? 0.30 : 0.22; // Tăng tỷ lệ xả skill khi nguy kịch

                        if ((Math.random() < procChance || S.p._athenaCharge >= 4) && S.aliveE.length > 0) {
                            S.p._athenaCharge = 0;

                            if (isUltimate) {
                                // === TUYỆT KỸ: SHINING CRYSTAL BIT ===

                                // 1. Sát thương AoE toàn bộ địch
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                                });

                                // 2. Buff Khiên cho TOÀN ĐỘI và Thanh tẩy Thiêu Đốt
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                        if (ally.burns) ally.burns = []; // Xóa debuff cháy
                                    }
                                });

                                // 3. Hiệu ứng Class CSS bùng nổ
                                const athenaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .athena-container`);
                                if (athenaEl) {
                                    athenaEl.classList.add('shining-mode');
                                    setTimeout(() => athenaEl.classList.remove('shining-mode'), 1200);
                                }

                                // 4. UI Text Tuyệt Kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💖 SHINING CRYSTAL BIT!! ✨";
                                    msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #9900cc, #ff66cc, #ffffff, #ff66cc, #9900cc);
                    color: #fff; padding: 12px 30px; border-radius: 30px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff66cc; z-index: 99999;
                    text-shadow: 0 0 10px #cc00ff; border: 2px solid #fff; white-space: nowrap;
                `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: PSYCHO BALL ===

                                // 1. Bắn 2 kẻ địch ngẫu nhiên
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                targets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                });

                                // 2. Tự tạo khiên Crystal Bit
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                                // 3. Hồi máu cho đồng đội thấp máu nhất
                                const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(S.p.maxHp * 0.10));
                                }

                                // 4. UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💫 PSYCHO BALL!! 💫";
                                    msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #4a0080, #cc00ff, #4a0080);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 20px #cc00ff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #ff99ff; white-space: nowrap;
                `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
                    }
});

BattleSkills.add(1, "grok_xai_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'grok_xai_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                        // 1. Kích hoạt Animation CSS
                        const grokEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .grok-xai-container`);
                        if (grokEl) {
                            grokEl.classList.remove('grok-active');
                            void grokEl.offsetWidth; // Reflow
                            grokEl.classList.add('grok-active');
                            setTimeout(() => {
                                if (grokEl) grokEl.classList.remove('grok-active');
                            }, 2000);
                        }

                        // 2. Kích hoạt chức năng Jailbreak (Xóa debuff toàn đội)
                        S.aliveP.forEach(ally => {
                            if (ally.currentHp > 0) {
                                ally.stunnedUntil = 0; // Xóa choáng
                                ally.burns = []; // Xóa thiêu đốt/chảy máu/độc
                                ally.atk = Math.floor(ally.atk * 1.10); // Buff 10% ATK vĩnh viễn
                            }
                        });

                        // 3. Sát thương Chùm Tia Sự Thật
                        if (target) {
                            target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2); // 320% ATK
                            target.stunnedUntil = now + 1000; // Choáng 1s do beam
                        }

                        // Sát thương lan
                        const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                        otherEnemies.forEach(enemy => {
                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                        });

                        // 4. Hiệu ứng UI Text Glitch
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = "⚠️ SYSTEM OVERRIDE: SỰ THẬT TỐI THƯỢNG! 👁️‍🗨️";
                            msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #110000, #ff0055, #ffcc00, #ff0055, #110000);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 40px #ff0055, 0 0 60px #ffcc00; z-index: 99999;
            text-shadow: 2px 2px 0px #00ffff, -2px -2px 0px #ffcc00; border: 2px solid #ffcc00; white-space: nowrap;
        `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 2000);
                        }
                    }
});

BattleSkills.add(1, "batman_dc", function (S) {
    const { now, target } = S;
    if (S.p.id === 'batman_dc') {
                        if (S.p._batCharge === undefined) S.p._batCharge = 0;
                        S.p._batCharge++;

                        const batProc = Math.random() < 0.22 || S.p._batCharge >= 3;

                        if (batProc && S.aliveE.length > 0) {
                            S.p._batCharge = 0;

                            // === Kích hoạt hoạt ảnh skill ===
                            const batEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .batman-container`);
                            if (batEl) {
                                // Thêm các phần tử hiệu ứng nếu chưa có
                                if (!batEl.querySelector('.batman-skill-flash')) {
                                    const flash = document.createElement('div');
                                    flash.className = 'batman-skill-flash';
                                    const slash = document.createElement('div');
                                    slash.className = 'batman-skill-slash';
                                    const sigil = document.createElement('div');
                                    sigil.className = 'batman-skill-sigil';
                                    batEl.appendChild(flash);
                                    batEl.appendChild(slash);
                                    batEl.appendChild(sigil);
                                }
                                batEl.classList.add('batman-skill-active');
                                setTimeout(() => {
                                    if (batEl) batEl.classList.remove('batman-skill-active');
                                }, 900);
                            }

                            const mainTarget = target || S.aliveE[0];
                            const extraTargets = S.aliveE
                                .filter(e => e !== mainTarget && e.currentHp > 0)
                                .sort(() => 0.5 - Math.random())
                                .slice(0, 2);

                            // Sát thương mục tiêu chính
                            if (mainTarget) {
                                let dmg = Math.floor(S.p.atk * S.dMult * 1.7);
                                if (mainTarget.shield > 0) {
                                    let blocked = Math.min(mainTarget.shield, dmg);
                                    mainTarget.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                }
                                mainTarget.currentHp -= Math.max(1, dmg);
                                mainTarget.stunnedUntil = now + 650;
                            }

                            // Sát thương lan
                            extraTargets.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * 0.7);
                                if (enemy.shield > 0) {
                                    let blocked = Math.min(enemy.shield, dmg);
                                    enemy.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                }
                                enemy.currentHp -= Math.max(1, dmg);
                            });

                            // Khiên cho bản thân
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                            // Khiên cho đồng đội yếu nhất
                            const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
                            if (aliveAllies.length > 1) {
                                const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                    (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                );
                                if (lowestAlly && lowestAlly !== S.p) {
                                    lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(lowestAlly.maxHp * 0.08);
                                }
                            }

                            // Hồi máu nếu dưới 45% HP
                            if (S.p.currentHp < S.p.maxHp * 0.45) {
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10));
                            }

                            // Text UI bùng nổ (đã được nâng cấp style)
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🦇 GOTHAM PROTOCOL! – Bat-Signal 🔦";
                                msg.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #0f0c0c, #2c2a2e, #0f0c0c);
                color: #ffe96a;
                padding: 10px 26px;
                border-radius: 40px;
                font-weight: 900;
                font-size: 15px;
                letter-spacing: 1px;
                text-shadow: 0 0 8px rgba(255,233,106,0.8);
                box-shadow: 0 0 22px rgba(255,233,106,0.5), 0 0 45px rgba(0,0,0,0.7);
                border: 1px solid rgba(255,233,106,0.4);
                z-index: 99999;
                white-space: nowrap;
                backdrop-filter: blur(2px);
                animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
                    }
});

BattleSkills.add(1, "chatgpt_oracle", function (S) {
    const { now, target } = S;
    if (S.p.id === 'chatgpt_oracle' && Math.random() < 0.20 && S.aliveE.length > 0) {
                        // 1. Kích hoạt hoạt ảnh CSS
                        const gptEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .chatgpt-oracle-container`);
                        if (gptEl) {
                            gptEl.classList.remove('cgpt-active-skill');
                            void gptEl.offsetWidth; // Force reflow
                            gptEl.classList.add('cgpt-active-skill');
                            setTimeout(() => {
                                if (gptEl) gptEl.classList.remove('cgpt-active-skill');
                            }, 2000);
                        }

                        // 2. Kỹ năng được tung ra sau giai đoạn "Thinking" (Delay 0.8s khớp với CSS)
                        setTimeout(() => {
                            if (S.p.currentHp <= 0) return; // Nếu đã chết trong lúc "Thinking" thì hủy

                            const mainTarget = target || S.aliveE[0];
                            let hallucinationBonus = false;

                            // Xử lý mục tiêu chính
                            if (mainTarget) {
                                // Kiểm tra xem mục tiêu có đang bị hiệu ứng xấu không
                                const isStunned = mainTarget.stunnedUntil && mainTarget.stunnedUntil > now;
                                const isBurned = mainTarget.burns && mainTarget.burns.length > 0;

                                let mainMult = 3.2; // 320% cơ bản
                                if (isStunned || isBurned) {
                                    mainMult = 6.4; // 640% ATK (Nhân đôi)
                                    hallucinationBonus = true;
                                }

                                let dmg = Math.floor(S.p.atk * S.dMult * mainMult);

                                // Tính toán khiên
                                if (mainTarget.shield > 0) {
                                    let blocked = Math.min(mainTarget.shield, dmg);
                                    mainTarget.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                }

                                mainTarget.currentHp -= Math.max(1, dmg);
                                mainTarget.stunnedUntil = now + 1000; // Choáng 1s
                            }

                            // Xử lý 1 mục tiêu phụ (120% ATK)
                            const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 1);
                            extraTargets.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * 1.2);
                                enemy.currentHp -= Math.max(1, dmg);
                                enemy.stunnedUntil = now + 1000;
                            });

                            // 3. Text UI
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hallucinationBonus ? "⚠️ HALLUCINATION OVERRIDE: DATA PURGED! ⚠️" : "🧠 CHAIN-OF-THOUGHT: OVERCLOCK!! 💡";
                                msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #10a37f, #000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px #10a37f; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid ${hallucinationBonus ? '#ff3333' : '#fff'}; white-space: nowrap;
            `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }, 800); // 800ms khớp với thời điểm bắn beam trong CSS
                    }
});

BattleSkills.add(1, "orochi_kof98", function (S) {
    const { now } = S;
    if (S.p.id === 'orochi_kof98' && Math.random() < 0.15) {

                        // 1. Kích hoạt chuỗi Animation CSS đỉnh cao
                        const orochiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .orochi-kof-container`);
                        if (orochiEl) {
                            orochiEl.classList.remove('orochi-active');
                            void orochiEl.offsetWidth; // Reflow
                            orochiEl.classList.add('orochi-active');
                            setTimeout(() => {
                                if (orochiEl) orochiEl.classList.remove('orochi-active');
                            }, 1600);
                        }

                        // 2. Kiểm tra Synergy với Mai hoặc Andy
                        const hasChrisOrAndy = S.aliveP.some(ally => (ally.id === 'orochi_chris_kof' || ally.id === 'andy_bogard_kof98') && ally.currentHp > 0);

                        // Hệ số sát thương (Bình thường: 300% - Synergy: 450%)
                        const dmgMult = hasChrisOrAndy ? 4.5 : 3.0;

                        // 3. Sát thương AoE toàn bộ địch, xóa buff (bằng cách giảm ATK địch) và Choáng
                        S.aliveE.forEach(enemy => {
                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                            enemy.stunnedUntil = now + 1500; // Choáng 1.5s

                            // Hư vô hóa: Làm suy yếu kẻ địch
                            enemy.atk = Math.floor(enemy.atk * 0.9);
                            if (enemy.shield) enemy.shield = 0; // Phá khiên nếu có
                        });

                        // 4. Ban phước cho Mai và Andy nếu có trong đội
                        if (hasChrisOrAndy) {
                            S.aliveP.forEach(ally => {
                                if ((ally.id === 'orochi_chris_kof' || ally.id === 'andy_bogard_kof98') && ally.currentHp > 0) {
                                    // Tăng 25% ATK vĩnh viễn trong trận
                                    ally.atk = Math.floor(ally.atk * 1.25);
                                    // Tạo khiên 30% HP tối đa của đồng minh đó
                                    ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.30);
                                }
                            });
                        }

                        // 5. Hiệu ứng Floating UI Text cực ngầu
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = hasChrisOrAndy ? "✨ SỰ BẢO HỘ CỦA THẦN! MARUKARE!! ✨" : "🌌 HÃY TRỞ VỀ VỚI HƯ VÔ... MARUKARE! 🌌";
                            msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #000000, #4488ff, #ffffff, #4488ff, #000000);
            color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 40px #88ccff, 0 0 80px #ffffff; z-index: 99999;
            text-shadow: 0 0 10px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 2000);
                        }
                    }
});

BattleSkills.add(1, "kakashi_zabuza_arc", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kakashi_zabuza_arc' && Math.random() < 0.24 && S.aliveE.length > 0) {
                        // 1. Kích hoạt Animation CSS
                        const kzEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kakashi-zabuza-container`);
                        if (kzEl) {
                            kzEl.classList.remove('kz-skill-active');
                            void kzEl.offsetWidth; // Force reflow
                            kzEl.classList.add('kz-skill-active');
                            setTimeout(() => {
                                if (kzEl) kzEl.classList.remove('kz-skill-active');
                            }, 1000);
                        }

                        // 2. Xử lý sát thương chính
                        const mainTarget = target || S.aliveE[0];
                        if (mainTarget) {
                            mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // Sát thương 220%
                            mainTarget.stunnedUntil = now + 1000; // Choáng 1s

                            // Lôi Ấn (Chảy máu/Thiêu đốt)
                            if (!mainTarget.burns) mainTarget.burns = [];
                            mainTarget.burns.push({
                                damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                remaining: 2
                            });
                        }

                        // 3. Sát thương rò rỉ lên 1 mục tiêu phụ
                        const extraPool = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);
                        if (extraPool.length > 0) {
                            const extraTarget = extraPool[Math.floor(Math.random() * extraPool.length)];
                            extraTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                        }

                        // 4. Khiên Lôi bảo vệ bản thân
                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                        // 5. Hiệu ứng UI Text sắc bén
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = "⚡ RAIKIRI! CẮT ĐỨT! ⚡";
                            msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #102a43, #00bfff, #ffffff, #00bfff, #102a43);
            color: #000; padding: 10px 25px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #00bfff, 0 0 50px #ffffff; z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 1500);
                        }
                    }
});

BattleSkills.add(1, "itachi_edo", function (S) {
    const { now, vsAllySel } = S;
    if (S.p.id === 'itachi_edo' && Math.random() < 0.22 && S.aliveE.length > 0) {
                        // 1. Kích hoạt hoạt ảnh CSS chuyển động cực ngầu
                        const itachiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .itachi-edo-container`) || document.querySelectorAll(`${vsAllySel} .itachi-edo-container`)[0];
                        if (itachiEl) {
                            itachiEl.classList.remove('itachi-edo-active');
                            void itachiEl.offsetWidth; // Thủ thuật Force reflow nhận lại animation nhanh chóng
                            itachiEl.classList.add('itachi-edo-active');
                            setTimeout(() => {
                                if (itachiEl) itachiEl.classList.remove('itachi-edo-active');
                            }, 1800);
                        }

                        // 2. Logic chiến đấu: Quét toàn bộ kẻ địch (AoE), phá sạch khiên và gây Choáng vòng lặp
                        S.aliveE.forEach(enemy => {
                            enemy.shield = 0; // Phá hủy hoàn toàn mọi lớp Khiên bảo vệ của đối thủ
                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.6); // Gây 260% sát thương diện rộng
                            enemy.stunnedUntil = now + 1500; // Đưa mục tiêu vào vòng lặp Izanami (Choáng 1.5 giây)

                            // Gắn thêm trạng thái Thiêu đốt từ ngọn lửa đen Amaterasu
                            if (!enemy.burns) enemy.burns = [];
                            enemy.burns.push({
                                damage: Math.floor(S.p.atk * S.dMult * 0.20),
                                remaining: 3
                            });
                        });

                        // 3. Hiệu ứng hồi phục cơ thể Uế Thổ và triển khai Khiên Quạ cho toàn đội bạn
                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20)); // Hồi 20% HP tối đa
                        S.aliveP.forEach(ally => {
                            if (ally.currentHp > 0) {
                                ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15); // Tạo khiên bằng 15% HP cho đồng đội
                            }
                        });

                        // 4. Hiệu ứng Text UI thông báo kỹ năng bùng nổ, append trực tiếp vào #battle-title
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = "👁️ IZANAMI: VÒNG LẶP VÔ HẠN & HẮC VIÊM AMATERASU! 👁️";
                            msg.style.cssText = `
            position: fixed;
            bottom: -65px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #000000, #4a0303, #bc0000, #4a0303, #000000);
            color: #fff;
            padding: 12px 32px;
            border-radius: 30px;
            font-weight: 900;
            font-size: 15px;
            box-shadow: 0 0 35px #ff0000, 0 0 15px rgba(0, 0, 0, 0.9);
            z-index: 99999;
            text-shadow: 0 0 8px #000, 0 0 4px #ff3333;
            border: 2px solid #ff4d4d;
            white-space: nowrap;
            animation: fadeOutUp 1.5s ease-out forwards;
        `;
                            document.getElementById('battle-title').appendChild(msg);
                            setTimeout(() => msg.remove(), 1500);
                        }
                    }
});

BattleSkills.add(1, "rina_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'rina_mythic' && Math.random() < 0.25) {

                        // 1. Kích hoạt hoạt ảnh CSS bùng nổ
                        const rinaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rina-v2-container`);
                        if (rinaEl) {
                            rinaEl.classList.remove('rina-v2-active');
                            void rinaEl.offsetWidth; // Force reflow
                            rinaEl.classList.add('rina-v2-active');
                            setTimeout(() => {
                                if (rinaEl) rinaEl.classList.remove('rina-v2-active');
                            }, 1800);
                        }

                        // 2. Tìm Taka để kích hoạt Synergy
                        const takaAlly = S.aliveP.find(ally => ally.id === 'taka_mythic' && ally.currentHp > 0);

                        // 3. Tấn công kẻ địch (Vines)
                        if (target) {
                            target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.6); // 260% ATK
                            target.stunnedUntil = now + 1000; // Choáng 1s

                            // Hạt độc (Poison/Leech, dùng chung hệ thống burns)
                            if (!target.burns) target.burns = [];
                            target.burns.push({
                                damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                remaining: 3
                            });
                        }

                        const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                        extraTargets.forEach(enemy => {
                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0); // 100% ATK
                            if (!enemy.burns) enemy.burns = [];
                            enemy.burns.push({
                                damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                remaining: 3
                            });
                        });

                        // 4. Nở rộ Thần Mộc: Hồi máu toàn đội (15% Max HP)
                        S.aliveP.forEach(ally => {
                            let healAmount = Math.floor(ally.maxHp * 0.15);
                            ally.currentHp = Math.min(ally.maxHp, ally.currentHp + healAmount);
                        });

                        // 5. Bọc khiên cho đồng đội yếu nhất
                        const lowestAlly = S.aliveP.reduce((lowest, current) =>
                            (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                        );
                        if (lowestAlly) {
                            lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                        }

                        // 6. Xử lý Synergy với Taka
                        if (takaAlly) {
                            takaAlly.atk = Math.floor(takaAlly.atk * 1.20); // Buff vĩnh viễn 20% ATK cho Taka trong trận
                        }

                        // 7. Hiệu ứng Floating Text UI rực rỡ
                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = takaAlly ? "🌿 SINH TỬ GIAO HÒA! LÊN ĐI TAKA! 🔥" : "🌳 THẦN MỘC PHÁN QUYẾT! 🍃";
                            msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #004d00, #2ecc71, ${takaAlly ? '#00aaff' : '#adff2f'}, #2ecc71, #004d00);
            color: #fff; padding: 12px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #2ecc71, 0 0 50px rgba(173, 255, 47, 0.6); z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #adff2f; white-space: nowrap;
        `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 1800);
                        }
                    }
});

BattleSkills.add(2, "xich_hoa_thien_ton", function (S) {
    const { target } = S;
    if (S.p.id === 'xich_hoa_thien_ton') {
                            if (S.p.fireStacks === undefined) S.p.fireStacks = 0;
                            if (S.p.extraDamageBuff === undefined) S.p.extraDamageBuff = 0;
                            S.p.fireStacks = Math.min(S.p.fireStacks + 1, 5);

                            if (S.p.fireStacks === 5) {
                                S.p.fireStacks = 0;

                                S.aliveE.forEach(enemy => {
                                    let phoenixDmg = Math.floor(S.p.atk * S.dMult * 3.0);
                                    enemy.currentHp -= phoenixDmg;
                                    if (!enemy.burns) enemy.burns = [];
                                    let burnDmg = Math.floor(S.p.atk * S.dMult * 0.6);
                                    enemy.burns.push({
                                        damage: burnDmg,
                                        remaining: 3
                                    });
                                });
                                S.p.extraDamageBuff = 2;

                                const aliveAllies = S.aliveP.filter(ally => ally !== S.p && ally.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    let heal = Math.floor(S.p.maxHp * 0.15);
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + heal);
                                }
                            }

                            if (S.p.extraDamageBuff > 0) {
                                S.p.extraDamageBuff--;
                                target.currentHp -= (S.p.atk * S.dMult * 0.2); // +20% extra
                            }
                        }
});

BattleSkills.add(2, "frisk_undertale", function (S) {
    const { now, target } = S;
    if (S.p.id === 'frisk_undertale') {
                            if (S.p._friskRefused === undefined) S.p._friskRefused = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isAwakening = hpRatio <= 0.30 && !S.p._friskRefused;

                            if ((isAwakening || Math.random() < 0.20) && S.aliveE.length > 0) {

                                // Kích hoạt CSS Animation
                                const friskEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .frisk-container`);
                                if (friskEl) {
                                    friskEl.classList.remove('frisk-active-fight', 'frisk-active-refuse');
                                    void friskEl.offsetWidth; // Reflow
                                    friskEl.classList.add(isAwakening ? 'frisk-active-refuse' : 'frisk-active-fight');
                                    setTimeout(() => {
                                        if (friskEl) friskEl.classList.remove('frisk-active-fight', 'frisk-active-refuse');
                                    }, isAwakening ? 2500 : 800);
                                }

                                if (isAwakening) {
                                    // === BUT IT REFUSED (Revive & Real Knife) ===
                                    S.p._friskRefused = true;

                                    // Hồi sinh 100% HP & Tăng 50% ATK vĩnh viễn
                                    S.p.currentHp = S.p.maxHp;
                                    S.p.atk = Math.floor(S.p.atk * 1.50);

                                    // Delay sát thương để khớp với lúc linh hồn ghép lại và vung dao (khoảng 1.2s - 45% keyframe)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        if (target) {
                                            target.shield = 0; // True damage: Bỏ qua khiên
                                            target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK
                                            target.stunnedUntil = now + 2000; // Choáng 2s
                                        }

                                        // Hậu quả của Real Knife (Sát thương lan nhẹ lên toàn team địch)
                                        S.aliveE.forEach(enemy => {
                                            if (enemy !== target && enemy.currentHp > 0) {
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                            }
                                        });

                                        // Hiệu ứng UI Text 8-bit Undertale
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "❤ But it refused.";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: #000; color: #fff; padding: 15px 35px; border-radius: 4px;
                        font-family: monospace, sans-serif; font-weight: 900; font-size: 18px;
                        box-shadow: 0 0 30px #ff0000, inset 0 0 10px #ff0000; z-index: 99999;
                        border: 3px solid #fff; white-space: nowrap; letter-spacing: 2px;
                        animation: fadeOutUp 2.5s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2500);
                                        }
                                    }, 1200);

                                } else {
                                    // === [FIGHT] & [MERCY] BÌNH THƯỜNG ===
                                    if (target) {
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK
                                    }

                                    // Mercy: Hồi máu cho đồng đội yếu nhất
                                    const aliveAllies = S.aliveP.filter(a => a.currentHp > 0 && a.id !== S.p.id);
                                    if (aliveAllies.length > 0) {
                                        const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                            (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                        );
                                        lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.10));
                                    }

                                    // Hiệu ứng UI Text
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "* You selected [FIGHT].";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: #000; color: #fff; padding: 8px 25px; border-radius: 4px;
                    font-family: monospace, sans-serif; font-weight: bold; font-size: 14px;
                    box-shadow: 0 0 15px #fff; z-index: 99999;
                    border: 2px solid #ffaa00; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "kj_saga", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kj_saga' && Math.random() < 0.20) {
                            const isRealityBreak = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt tuyệt chiêu
                            const kjEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kj-container`);

                            // Kích hoạt class animation CSS
                            if (kjEl) {
                                kjEl.classList.remove('kj-active-combo', 'kj-active-reality');
                                void kjEl.offsetWidth; // Force reflow để reset animation
                                kjEl.classList.add(isRealityBreak ? 'kj-active-reality' : 'kj-active-combo');
                                setTimeout(() => {
                                    if (kjEl) kjEl.classList.remove('kj-active-combo', 'kj-active-reality');
                                }, isRealityBreak ? 1500 : 800);
                            }

                            if (isRealityBreak) {
                                // === REALITY BREAK ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK
                                    target.stunnedUntil = now + 2000; // Choáng 2s
                                }

                                // Tự bọc khiên bảo vệ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                // Hiệu ứng Text UI Tuyệt Kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ REALITY BREAK!! NHÌN CHO RÕ ĐÂY! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #0066ff, #fff, #ff0033, #000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 30px #0066ff, 0 0 50px #ff0033; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
                font-style: italic;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // === 20-SERIES DROP (Combo Thường) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                                }

                                // Văng trúng 2 mục tiêu phụ
                                const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                });

                                // Hiệu ứng Text UI Combo
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "👊 20-SERIES DROP! QUÁ CHẬM! 👊";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #ff0033, #1a0000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #ff0033; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #0066ff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "jk_saga", function (S) {
    const { now, target } = S;
    if (S.p.id === 'jk_saga' && Math.random() < 0.20) {
                            if (S.p._jkTempo === undefined) S.p._jkTempo = 0;
                            if (S.p._jkRequiemUsed === undefined) S.p._jkRequiemUsed = false;

                            const hasKJ = S.aliveP.some(ally => ally.id === 'kj_saga' && ally.currentHp > 0);
                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isRequiem = ((hpRatio <= 0.40) && !S.p._jkRequiemUsed) || S.p._jkTempo >= 3;

                            S.p._jkTempo = isRequiem ? 0 : Math.min(3, S.p._jkTempo + 1);

                            const jkEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jk-saga-container`);
                            if (jkEl) {
                                jkEl.classList.remove('jk-saga-active', 'jk-saga-requiem');
                                void jkEl.offsetWidth;
                                jkEl.classList.add(isRequiem ? 'jk-saga-requiem' : 'jk-saga-active');
                                setTimeout(() => {
                                    if (jkEl) jkEl.classList.remove('jk-saga-active', 'jk-saga-requiem');
                                }, isRequiem ? 1450 : 900);
                            }

                            if (isRequiem) {
                                S.p._jkRequiemUsed = true;

                                const mainMult = hasKJ ? 2.8 : 2.4;
                                const splashMult = hasKJ ? 1.2 : 1.0;

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    target.stunnedUntil = now + (hasKJ ? 1100 : 850);
                                }

                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
                                    }
                                });

                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * (hasKJ ? 0.14 : 0.10)));
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (hasKJ ? 0.20 : 0.15));

                            } else {
                                const mainMult = hasKJ ? 1.95 : 1.65;
                                const sideMult = hasKJ ? 0.95 : 0.75;

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    target.stunnedUntil = now + 420;
                                }

                                const sideTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 1);

                                sideTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * sideMult);
                                });

                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (hasKJ ? 0.11 : 0.08));
                            }

                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = isRequiem ?
                                    (hasKJ ? "✦ JK × KJ: REQUIEM BREAK!!" : "✦ JK: REQUIEM BREAK!!") :
                                    (hasKJ ? "⚡ JK × KJ: DUAL TEMPO!" : "⚡ JK: MIRROR TEMPO!");
                                msg.style.cssText = `
    position: fixed;
    bottom: 32px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(90deg, #06142f, #1f5eff, #dfeeff, #1f5eff, #06142f);
    color: #fff;
    padding: ${isRequiem ? '11px 28px' : '9px 24px'};
    border-radius: 999px;
    font-weight: 900;
    font-size: ${isRequiem ? '15px' : '14px'};
    letter-spacing: 0.6px;
    box-shadow: 0 0 ${isRequiem ? '42px' : '28px'} rgba(79, 141, 255, 0.72),
                0 0 ${isRequiem ? '68px' : '40px'} rgba(255, 255, 255, 0.38);
    text-shadow: 0 0 8px #000, 0 0 18px rgba(255,255,255,0.9);
    border: 1px solid rgba(255,255,255,0.5);
    white-space: nowrap;
    pointer-events: none;
`;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), isRequiem ? 1700 : 1250);
                            }
                        }
});

BattleSkills.add(2, "luffy_gear4_boundman", function (S) {
    const { now, target } = S;
    if (S.p.id === 'luffy_gear4_boundman' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const isKingKong = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const luffyG4El = document.querySelector(`.fighter[data-id="${S.p.id}"] .luffy-g4-container`);

                            // 1. Reset và Kích hoạt CSS Animation
                            if (luffyG4El) {
                                luffyG4El.classList.remove('g4-active-kong', 'g4-active-kingkong');
                                void luffyG4El.offsetWidth; // Force reflow
                                luffyG4El.classList.add(isKingKong ? 'g4-active-kingkong' : 'g4-active-kong');

                                setTimeout(() => {
                                    if (luffyG4El) luffyG4El.classList.remove('g4-active-kong', 'g4-active-kingkong');
                                }, isKingKong ? 2200 : 1200);
                            }

                            if (isKingKong) {
                                // === TUYỆT KỸ: KING KONG GUN ===
                                // Delay sát thương để khớp lúc cú đấm khổng lồ chạm đất (khoảng 1200ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Nếu Luffy chết trước khi đấm xuống

                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Phá nát mọi lớp khiên bằng Haki
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK Sát thương chuẩn
                                            enemy.stunnedUntil = now + 1500; // Áp lực làm choáng 1.5s
                                        }
                                    });

                                    // Chịu phản lực (mất 10% HP hiện tại)
                                    S.p.currentHp = Math.max(1, Math.floor(S.p.currentHp * 0.9));

                                    // Bọc Khiên Haki Vũ Trang cực đại
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);

                                    // UI Text Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🦍 GOMU GOMU NO... KING KONG GUN!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8b0000, #ff0000, #8b0000, #111);
                    color: #fff; padding: 12px 32px; border-radius: 12px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 80px rgba(139, 0, 0, 0.8); z-index: 99999;
                    text-shadow: 0 0 10px #000; border: 2px solid #ffaa00; white-space: nowrap;
                    letter-spacing: 1px; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1200); // Khớp với keyframe g4-king-kong-smash

                            } else {
                                // === KỸ NĂNG THƯỜNG: KONG GUN ===
                                // Delay sát thương 500ms khớp animation đấm ra
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                                        mainTarget.stunnedUntil = now + 1000; // Choáng 1s do lực nén
                                    }

                                    // Bay xuyên ra kẻ địch phía sau
                                    const otherEnemies = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);
                                    if (otherEnemies.length > 0) {
                                        const secondaryTarget = otherEnemies[Math.floor(Math.random() * otherEnemies.length)];
                                        secondaryTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0); // 100% ATK
                                    }

                                    // Tự bọc khiên Haki
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                                    // UI Text
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "👊 GOMU GOMU NO... KONG GUN! 💨";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ff3333, #111);
                    color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #8b0000; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #ff4500; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }, 500);
                            }
                        }
});
