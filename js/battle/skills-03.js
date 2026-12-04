/* =====================================================================
   Kỹ năng chiến đấu — phần 03/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: kirito_sao_mythic, sasori_akatsuki, bumblebee_transformer, megumi_fushiguro, momo_ayase_psychic, qin_shi_huang, captain_america_mcu, onoki_war4, kazuya_sincere_hero, chizuru_rental, hinata_war4, flash_jl, asuna_sao, hakari_kinji, nine_thunder_immortal, messi_goat, usopp_sogeking
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(2, "kirito_sao_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kirito_sao_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS hoành tráng
                            const kiritoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kirito-container`);
                            if (kiritoEl) {
                                kiritoEl.classList.remove('kirito-active-starburst');
                                void kiritoEl.offsetWidth; // Force reflow
                                kiritoEl.classList.add('kirito-active-starburst');
                                setTimeout(() => {
                                    if (kiritoEl) kiritoEl.classList.remove('kirito-active-starburst');
                                }, 1600);
                            }

                            // 2. Logic Sát Thương & Hiệu ứng (Delay 1300ms khớp với nhịp nổ Final Cross-burst)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Hủy nếu tạch trước khi vung xong 16 hit

                                // Sát thương 16 Hit gộp chung: 480% ATK Chuẩn xuyên khiên
                                if (target) {
                                    target.shield = 0;
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8);
                                    target.stunnedUntil = now + 1500; // Khóa chết mục tiêu 1.5s
                                }

                                // Càn quét 2 mục tiêu phụ (150% ATK)
                                const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    let splashDmg = Math.floor(S.p.atk * S.dMult * 1.5);
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, splashDmg);
                                        enemy.shield -= blocked;
                                        splashDmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        splashDmg = Math.floor(splashDmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, splashDmg);
                                });

                                // Phản xạ sinh tồn: Tự bọc Khiên Kiếm Khí (20% HP Tối đa)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // 3. Floating Text UI ngầu lòi xuất hiện trên màn hình
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ STARBURST STREAM!! 16 HIT COMBO! ⚔️";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 35px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #00ffff, #fff, #00ffff, #000);
                color: #000;
                padding: 12px 30px;
                border-radius: 8px;
                font-weight: 900;
                font-size: 16px;
                box-shadow: 0 0 40px #00ffff, 0 0 60px #0088ff;
                z-index: 99999;
                text-shadow: 0 0 8px #fff;
                border: 2px solid #00ffff;
                white-space: nowrap;
                font-style: italic;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }, 1300);
                        }
});

BattleSkills.add(2, "sasori_akatsuki", function (S) {
    const { now } = S;
    if (S.p.id === 'sasori_akatsuki') {
                            // Khởi tạo state nội bộ
                            if (S.p._sasoriCoreUsed === undefined) S.p._sasoriCoreUsed = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isCoreTransfer = hpRatio <= 0.35 && !S.p._sasoriCoreUsed;
                            const procChance = isCoreTransfer ? 1 : 0.22;

                            if (Math.random() < procChance && S.aliveE.length > 0) {

                                // Kiểm tra Synergy với Deidara
                                const hasDeidara = S.aliveP.some(ally => ally.id === 'deidara_akatsuki' && ally.currentHp > 0);

                                // Kích hoạt class animation CSS
                                const sasoriEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sasori-container`);
                                if (sasoriEl) {
                                    sasoriEl.classList.remove('sas-active-satetsu', 'sas-active-core');
                                    void sasoriEl.offsetWidth; // Force reflow
                                    sasoriEl.classList.add(isCoreTransfer ? 'sas-active-core' : 'sas-active-satetsu');
                                    setTimeout(() => {
                                        if (sasoriEl) sasoriEl.classList.remove('sas-active-satetsu', 'sas-active-core');
                                    }, isCoreTransfer ? 2500 : 1200);
                                }

                                if (isCoreTransfer) {
                                    // === TUYỆT KỸ: LÕI NHỤC THỂ & THIẾT SA GIỚI PHÁP ===
                                    S.p._sasoriCoreUsed = true;

                                    // Xóa debuff và hồi 35% HP (Tái tạo cơ thể)
                                    S.p.burns = [];
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.35));
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20); // Khiên mạt sắt

                                    // Delay sát thương để khớp với lúc lưới sắt bung ra (0.8s sau khi core sáng lên)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Đâm xuyên khiên
                                                let dmg = Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK Chuẩn
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 1500; // Khóa chặt (Choáng 1.5s)

                                                // Độc kịch phát
                                                if (!enemy.burns) enemy.burns = [];
                                                enemy.burns.push({
                                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                                    remaining: 4
                                                });
                                            }
                                        });

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🎭 TÁI TẠO LÕI NHỤC THỂ! THIẾT SA GIỚI PHÁP! ⬛";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #8a2be2, #000, #ff0000, #111);
                        color: #fff; padding: 12px 30px; border-radius: 6px; font-weight: 900;
                        font-size: 15px; box-shadow: 0 0 40px #000, 0 0 60px #8a2be2; z-index: 99999;
                        text-shadow: 0 0 8px #ff0000; border: 2px solid #8a2be2; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2500);
                                        }
                                    }, 800); // 0.8s khớp keyframe

                                } else {
                                    // === KỸ NĂNG THƯỜNG: THIẾT SA THỜI VŨ (Mưa Mạt Sắt) ===
                                    const spikeTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);

                                    spikeTargets.forEach(enemy => {
                                        let damage = Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK

                                        // Synergy: Nếu có Deidara và địch đang bị độc (burns), C4 nổ thêm sát thương
                                        if (hasDeidara && enemy.burns && enemy.burns.length > 0) {
                                            damage += Math.floor(S.p.atk * S.dMult * 1.0); // +100% ATK Explosion
                                        }

                                        // Tính toán khiên
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, damage);
                                            enemy.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, damage);

                                        // Áp dụng Độc (15% ATK trong 3s)
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        });
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = hasDeidara ? "💥 NGHỆ THUẬT KÉP: ĐỘC & NỔ! 💥" : "🧵 KẾT GIỚI TỪ TÍNH: THIẾT SA THỜI VŨ! 🟣";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #4b0082, #111);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #8a2be2; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #4b0082; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1500);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "bumblebee_transformer", function (S) {
    const { now, target } = S;
    if (S.p.id === 'bumblebee_transformer') {
                            if (S.p._bbEnergon === undefined) S.p._bbEnergon = 0;
                            if (S.p._bbRallyUsed === undefined) S.p._bbRallyUsed = false;

                            const bbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bmbee-container`);

                            // === CẦU VIỆN AUTOBOT — kích hoạt 1 lần khi HP < 35% ===
                            if (!S.p._bbRallyUsed && S.p.currentHp / S.p.maxHp < 0.35) {
                                S.p._bbRallyUsed = true;
                                S.p.atk = Math.floor(S.p.atk * 1.20);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                const aliveAllies = S.aliveP.filter(ally => ally !== S.p && ally.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.20));
                                }

                                if (bbEl) {
                                    bbEl.classList.remove('bmbee-active-rally');
                                    void bbEl.offsetWidth;
                                    bbEl.classList.add('bmbee-active-rally');
                                    setTimeout(() => {
                                        if (bbEl) bbEl.classList.remove('bmbee-active-rally');
                                    }, 2000);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "📻 AUTOBOTS, TÔI CẦN CHI VIỆN!!";
                                    msg.style.cssText = `
                display: block; margin-top: 6px; padding: 4px 0;
                font-size: 14px; font-weight: 900; letter-spacing: 0.6px;
                background: linear-gradient(90deg, #fff4c2, #ffd500, #ff9900, #fff4c2);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                text-shadow: 0 0 10px rgba(255, 200, 0, 0.9);
                filter: drop-shadow(0 0 8px rgba(255, 200, 70, 0.75));
                white-space: nowrap; animation: bmbee-text-pop 1.8s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }

                            // === NẠP ENERGON — mỗi đòn tích 1 tầng (tối đa 4) ===
                            S.p._bbEnergon = Math.min(4, S.p._bbEnergon + 1);

                            if (S.p._bbEnergon >= 4 && S.aliveE.length > 0) {
                                // === ĐỦ 4 TẦNG: XE HÓA ĐỘT KÍCH ===
                                S.p._bbEnergon = 0;

                                if (bbEl) {
                                    bbEl.classList.remove('bmbee-active-ram');
                                    void bbEl.offsetWidth;
                                    bbEl.classList.add('bmbee-active-ram');
                                    setTimeout(() => {
                                        if (bbEl) bbEl.classList.remove('bmbee-active-ram');
                                    }, 1500);
                                }

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    if (target && target.currentHp > 0) {
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.6);
                                        target.stunnedUntil = now + 1200;
                                    }
                                    const ramPool = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                    if (ramPool.length > 0) {
                                        const ramSecondary = ramPool[Math.floor(Math.random() * ramPool.length)];
                                        ramSecondary.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                    }
                                }, 650);

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🚗💥 XE HÓA ĐỘT KÍCH!";
                                    msg.style.cssText = `
                display: block; margin-top: 6px; padding: 4px 0;
                font-size: 15px; font-weight: 900; letter-spacing: 0.6px;
                background: linear-gradient(90deg, #1a1a1a, #ffd500, #fff5cc, #ffd500, #1a1a1a);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                text-shadow: 0 0 10px rgba(255, 204, 0, 0.9);
                filter: drop-shadow(0 0 8px rgba(255, 204, 0, 0.8));
                white-space: nowrap; animation: bmbee-text-pop 1.4s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            } else if (Math.random() < 0.25 && target && target.currentHp > 0) {
                                // === NGÒI CHÍCH EMP — 25% độc lập mỗi đòn ===
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 0.9);
                                target.atk = Math.floor(target.atk * 0.85);

                                if (bbEl) {
                                    bbEl.classList.remove('bmbee-active-sting');
                                    void bbEl.offsetWidth;
                                    bbEl.classList.add('bmbee-active-sting');
                                    setTimeout(() => {
                                        if (bbEl) bbEl.classList.remove('bmbee-active-sting');
                                    }, 900);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ NGÒI CHÍCH EMP!";
                                    msg.style.cssText = `
                display: block; margin-top: 6px; padding: 4px 0;
                font-size: 13px; font-weight: 900; letter-spacing: 0.5px;
                background: linear-gradient(90deg, #00eaff, #fff, #00eaff);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                text-shadow: 0 0 8px rgba(0, 220, 255, 0.9);
                filter: drop-shadow(0 0 6px rgba(0, 220, 255, 0.7));
                white-space: nowrap; animation: bmbee-text-pop 1s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1000);
                                }
                            }
                        }
});

BattleSkills.add(2, "megumi_fushiguro", function (S) {
    const { now, target } = S;
    if (S.p.id === 'megumi_fushiguro') {
        if (S.p._mgmCycle === undefined) { S.p._mgmCycle = 0; S.p._mgmDomain = false; }
        if (S.aliveE.length === 0) return;
        const hpRatio = S.p.currentHp / S.p.maxHp;
        const isDomainTrigger = hpRatio <= 0.35 && !S.p._mgmDomain;
        const isSummonTrigger = !isDomainTrigger && Math.random() < 0.22;
        if (!isDomainTrigger && !isSummonTrigger) return;

        const fx = (typeof MegumiFX !== 'undefined') ? MegumiFX : null;
        const alive = (x) => x && x.currentHp > 0;
        const dmgOf = (mult) => Math.max(1, Math.floor(S.p.atk * S.dMult * mult));
        const stun = (x, ms) => { x.stunnedUntil = Math.max(x.stunnedUntil || 0, now + ms); };
        const mgmText = (txt, grad, glow, border) => {
            const host = document.getElementById('battle-title');
            if (!host) return;
            const msg = document.createElement('div');
            msg.className = 'mgm-txt';
            msg.innerText = txt;
            msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: ${grad}; color: #fff; padding: 10px 26px; border-radius: 18px;
                font-weight: 900; font-size: 15px; letter-spacing: .5px; white-space: nowrap;
                box-shadow: 0 0 22px ${glow}, 0 0 48px ${glow};
                text-shadow: 0 0 6px #000, 0 0 14px ${glow};
                border: 2px solid ${border}; z-index: 99999;
            `;
            host.appendChild(msg);
            setTimeout(() => msg.remove(), 1800);
        };

        if (isDomainTrigger) {
            // ===== Bành Trướng Lãnh Địa: Khảm Hợp Ám Ế Đình (1 lần/trận) =====
            S.p._mgmDomain = true;
            S.p.atk = Math.floor(S.p.atk * 1.20);
            const hits = [];
            S.aliveE.slice().forEach(enemy => {
                const d = dmgOf(3.5);
                enemy.currentHp -= d;
                stun(enemy, 1500);
                hits.push({ t: enemy, d: d });
            });
            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);
            if (fx) { fx.cast(S, S.p, 'mgm-active-domain', 2600, S.p._mgmCycle); fx.domain(S, S.p, hits); }
            mgmText("🌌 LÃNH ĐỊA BÀNH TRƯỚNG: KHẢM HỢP ÁM Ế ĐÌNH!! 🌌",
                "linear-gradient(135deg, #020617, #1e1b4b 40%, #4c1d95 75%, #0b0620)", "#7c4dff", "#c4b5fd");
            return;
        }

        // ===== Thập Chủng Ảnh Pháp Thuật: gọi lần lượt Ngọc Khuyển → Nue → Đại Tượng =====
        const kind = S.p._mgmCycle;
        const main = alive(target) ? target : (S.aliveE.find(alive) || null);
        S.p._mgmCycle = (kind + 1) % 3;
        if (kind === 0) {
            // Ngọc Khuyển: hai nhát cắn 140% ATK vào mục tiêu + Khiên Bóng Tối 15% HP
            const sh = Math.floor(S.p.maxHp * 0.15);
            const d1 = dmgOf(1.4), d2 = dmgOf(1.4);
            if (main) main.currentHp -= (d1 + d2);
            S.p.shield = (S.p.shield || 0) + sh;
            if (fx) { fx.cast(S, S.p, 'mgm-active-dogs', 1200, S.p._mgmCycle); if (main) fx.dogs(S, S.p, main, [d1, d2], sh); }
            mgmText("🐕 THỨC THẦN: NGỌC KHUYỂN – SONG NANH!",
                "linear-gradient(90deg, #0a0a14, #26304f 55%, #6b7bb8)", "#8aa0ff", "#e6ecff");
        } else if (kind === 1) {
            // Nue: sét 130% ATK vào mục tiêu + choáng 0.5s, nhảy sang tối đa 2 kẻ địch khác 80% ATK
            const hits = [];
            if (main) {
                const d = dmgOf(1.3); main.currentHp -= d; stun(main, 500); hits.push({ t: main, d: d });
                S.aliveE.filter(x => x !== main && alive(x)).slice(0, 2).forEach(x => {
                    const d2 = dmgOf(0.8); x.currentHp -= d2; hits.push({ t: x, d: d2 });
                });
            }
            if (fx) { fx.cast(S, S.p, 'mgm-active-nue', 1200, S.p._mgmCycle); fx.nue(S, S.p, hits); }
            mgmText("⚡ THỨC THẦN: NUE – LÔI ẢNH GIÁNG THẾ!",
                "linear-gradient(90deg, #1a1300, #5c4300 50%, #ffd23a)", "#ffc800", "#fff3b0");
        } else {
            // Đại Tượng: thủy triều 90% ATK toàn bộ địch + khiên 7% HP của Megumi cho cả đội
            const hits = [];
            S.aliveE.slice().forEach(x => { const d = dmgOf(0.9); x.currentHp -= d; hits.push({ t: x, d: d }); });
            const sh = Math.floor(S.p.maxHp * 0.07);
            S.aliveP.forEach(a => { if (a.currentHp > 0) a.shield = (a.shield || 0) + sh; });
            if (fx) { fx.cast(S, S.p, 'mgm-active-ele', 1200, S.p._mgmCycle); fx.tide(S, S.p, hits, sh); }
            mgmText("🌊 THỨC THẦN: ĐẠI TƯỢNG – THỦY TRIỀU!",
                "linear-gradient(90deg, #031a33, #0b4a85 50%, #47c4ff)", "#2aa8ff", "#d4f1ff");
        }
    }
});

BattleSkills.add(2, "momo_ayase_psychic", function (S) {
    const { now } = S;
    if (S.p.id === 'momo_ayase_psychic') {
                            // Khởi tạo state nội bộ
                            if (S.p._momoSpiritStacks === undefined) S.p._momoSpiritStacks = 0;
                            if (S.p._momoBaseAtk === undefined) S.p._momoBaseAtk = S.p.atk;

                            // Tích lũy Linh Khí mỗi đòn
                            S.p._momoSpiritStacks = Math.min(4, S.p._momoSpiritStacks + 1);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isBurstReady = S.p._momoSpiritStacks >= 4 || hpRatio <= 0.40;
                            const hasOkarun = S.aliveP.some(ally => ally.id === 'okarun_dandadan' && ally.currentHp > 0);

                            // Kích hoạt skill khi đủ điều kiện
                            if (isBurstReady && S.aliveE.length > 0) {
                                S.p._momoSpiritStacks = 0; // Reset stack

                                // 1. Kích hoạt Animation CSS
                                const momoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .momo-container`);
                                if (momoEl) {
                                    momoEl.classList.remove('momo-active');
                                    void momoEl.offsetWidth; // Force reflow
                                    momoEl.classList.add('momo-active');
                                    setTimeout(() => {
                                        if (momoEl) momoEl.classList.remove('momo-active');
                                    }, 1600);
                                }

                                // 2. Sát thương chính (AoE)
                                const mainDmgMult = 2.8; // 280% ATK
                                let totalDamageDealt = 0;

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * mainDmgMult);

                                        // Xử lý Khiên
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, dmg);
                                            enemy.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                        totalDamageDealt += dmg;

                                        // Tác động tâm linh: Rút ATK địch
                                        enemy.atk = Math.floor(enemy.atk * 0.90);
                                    }
                                });

                                // 3. Tự bọc Khiên Tâm Linh
                                let shieldMult = 0.20; // 20% HP tối đa
                                if (hasOkarun) {
                                    shieldMult = 0.40; // 40% HP tối đa nếu có Okarun
                                }
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * shieldMult);

                                // 4. Hồi máu cho đồng đội thấp nhất
                                const aliveAllies = S.aliveP.filter(ally => ally !== S.p && ally.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.15));
                                }

                                // 5. Synergy với Okarun: Buff ATK vĩnh viễn
                                if (hasOkarun) {
                                    S.p.atk = Math.floor(S.p._momoBaseAtk * 1.15); // +15% ATK
                                    // Thông báo Synergy
                                    if (document.getElementById('battle-title')) {
                                        const synergyMsg = document.createElement('div');
                                        synergyMsg.innerText = "💫 OKARUN × MOMO: TÌNH YÊU SIÊU LINH! 💫";
                                        synergyMsg.style.cssText = `
                    position: fixed; bottom: 45px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcbff, #ff6b6b);
                    color: #fff; padding: 6px 20px; border-radius: 20px; font-weight: 900;
                    font-size: 12px; box-shadow: 0 0 20px #ffd93d; z-index: 99999;
                    border: 1px solid #fff; white-space: nowrap; animation: momo-text-pop 1.2s ease-out forwards;
                `;
                                        document.getElementById('battle-title').appendChild(synergyMsg);
                                        setTimeout(() => synergyMsg.remove(), 1400);
                                    }
                                }

                                // 6. Hiệu ứng Text UI chính
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasOkarun ?
                                        "💥 TÌNH YÊU & LINH KHÍ: VỤ NỔ BÙNG CHÁY! 💥" :
                                        "🌀 LINH KHÍ BÙNG NỔ! TÂM LINH CHẤN ĐỘNG! 🌀";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0033, #6a2be2, #b388ff, #6a2be2, #1a0033);
                color: #fff; padding: 12px 32px; border-radius: 12px; font-weight: 900;
                font-size: 16px; letter-spacing: 1px; text-shadow: 0 0 10px #b388ff, 0 0 20px rgba(138,43,226,0.6);
                box-shadow: 0 0 40px #6a2be2, 0 0 80px rgba(138,43,226,0.4);
                border: 2px solid rgba(255,255,255,0.3); z-index: 99999; white-space: nowrap;
                animation: momo-text-pop 1.6s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }
                        }
});

BattleSkills.add(2, "qin_shi_huang", function (S) {
    if (S.p.id === 'qin_shi_huang' && Math.random() < 0.22 && S.aliveE.length > 0) {
    if (S.p._qshSeals === undefined) S.p._qshSeals = 0;
    const isFinal = S.p._qshSeals >= 3;
    S.p._qshSeals = isFinal ? 0 : S.p._qshSeals + 1;

    // 1. Kích hoạt CSS Animation
    const qshEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .qsh-container`);
    if (qshEl) {
        qshEl.classList.remove('qsh-active', 'qsh-final');
        void qshEl.offsetWidth; // Force reflow
        qshEl.classList.add(isFinal ? 'qsh-final' : 'qsh-active');
        setTimeout(() => qshEl.classList.remove('qsh-active', 'qsh-final'), isFinal ? 2400 : 1400);
    }

    // 2. Text UI nổi lên
    const battleTitle = document.getElementById('battle-title');
    if (battleTitle) {
        const msg = document.createElement('div');
        msg.innerText = isFinal
            ? "🐉 NHẤT THỐNG THIÊN HẠ — VẠN THẾ BẤT DIỆT! 🐉"
            : "📜 THÁNH CHỈ: PHÀM KẺ NGHỊCH TRẪM, TRẢM! 📜";
        msg.style.cssText = `
            font-size: ${isFinal ? 16 : 14}px;
            font-weight: 900;
            letter-spacing: 1px;
            background: linear-gradient(90deg, #ffd700, #ff2a2a, #ffffff, #ff2a2a, #ffd700);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: drop-shadow(0 0 8px rgba(255, 40, 40, 0.9)) drop-shadow(0 0 14px rgba(255, 215, 0, 0.7));
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: qsh-text-pop ${isFinal ? 2.4 : 1.6}s ease-out forwards;
        `;
        battleTitle.appendChild(msg);
        setTimeout(() => msg.remove(), isFinal ? 2400 : 1600);
    }

    // 3. Sát thương khớp thời điểm bùng nổ của animation
    setTimeout(() => {
        if (S.p.currentHp <= 0) return;
        const t = Date.now();
        const liveE = S.aliveE.filter(e => e.currentHp > 0);
        if (!liveE.length) return;

        if (!isFinal) {
            // === THÁNH CHỈ: Ngọc Tỷ trấn kẻ địch mạnh nhất ===
            const mainT = liveE.reduce((a, b) => ((b.atk || 0) > (a.atk || 0) ? b : a));
            mainT.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK
            mainT.stunnedUntil = Math.max(mainT.stunnedUntil || 0, t + 1200); // Choáng 1.2s

            // Binh Mã Dũng: khiên cho bản thân + đồng đội
            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
            S.aliveP.forEach(ally => {
                if (ally !== S.p && ally.currentHp > 0) {
                    ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.05);
                }
            });
        } else {
            // === NHẤT THỐNG THIÊN HẠ: Rồng Tần giáng thế ===
            liveE.forEach(enemy => {
                const wasControlled = (enemy.stunnedUntil || 0) > t || (enemy.burns && enemy.burns.length > 0);
                const mult = wasControlled ? 3.2 * 1.5 : 3.2; // 320% (+50% nếu choáng/thiêu đốt)
                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * mult);

                // Thủy Ngân (dùng chung hệ thống burns)
                if (!enemy.burns) enemy.burns = [];
                enemy.burns.push({
                    damage: Math.floor(S.p.atk * S.dMult * 0.35),
                    remaining: 3
                });

                enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, t + 800); // Choáng 0.8s

                // Xử trảm: dưới 25% HP -> thêm 150% ATK sát thương chuẩn
                if (enemy.currentHp > 0 && (enemy.currentHp / enemy.maxHp) < 0.25) {
                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                }
            });

            // Hoàng giáp: khiên 20% HP tối đa
            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
        }
    }, isFinal ? 1300 : 730);
}
});

BattleSkills.add(2, "captain_america_mcu", function (S) {
    const { now } = S;
    if (S.p.id === 'captain_america_mcu') {

                            if (S.p._capStacks === undefined) S.p._capStacks = 0;
                            if (S.p._capBaseAtk === undefined) S.p._capBaseAtk = S.p.atk;
                            if (S.p._capRallyUsed === undefined) S.p._capRallyUsed = false;

                            const isUltimate = (S.p._capStacks >= 5) || (!S.p._capRallyUsed && S.p.currentHp / S.p.maxHp < 0.35);

                            if ((isUltimate || Math.random() < 0.22) && S.aliveE.length > 0) {

                                const target = isUltimate ?
                                    S.aliveE.reduce((lowest, e) => (e.currentHp < lowest.currentHp ? e : lowest), S.aliveE[0]) :
                                    S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                                const capEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .capam-container`);
                                if (capEl) {
                                    capEl.classList.remove('capam-active-throw', 'capam-active-ultimate');
                                    void capEl.offsetWidth;
                                    capEl.classList.add(isUltimate ? 'capam-active-ultimate' : 'capam-active-throw');
                                    setTimeout(() => {
                                        if (capEl) capEl.classList.remove('capam-active-throw', 'capam-active-ultimate');
                                    }, isUltimate ? 1800 : 1100);
                                }

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || target.currentHp <= 0) return;

                                    if (isUltimate) {
                                        // === AVENGERS, ASSEMBLE! — Đấm Khiên Quyết Định (True damage, xuyên khiên) ===
                                        S.p._capRallyUsed = true;
                                        target.shield = 0;
                                        let damage = Math.floor(S.p.atk * S.dMult * 4.2);
                                        target.currentHp -= Math.max(1, damage);
                                        target.stunnedUntil = now + 2000;

                                        if (target.currentHp <= 0) {
                                            S.p._capStacks = 0;
                                            S.p.atk = S.p._capBaseAtk;
                                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
                                            S.aliveP.forEach(ally => {
                                                if (ally.currentHp > 0) {
                                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                                                }
                                            });
                                        }

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🛡️ AVENGERS, ASSEMBLE!!! 🛡️";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #14213d, #b71c2b, #ffffff, #2a4fa0, #14213d);
                        color: #fff; padding: 12px 32px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #6fa0ff, 0 0 70px #b71c2b; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                        letter-spacing: 1px;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    } else {
                                        // === SHIELD THROW - KHIÊN VIBRANIUM NẢY 2 MỤC TIÊU ===
                                        let damage = Math.floor(S.p.atk * S.dMult * 1.4);
                                        if (target.shield > 0) {
                                            let blocked = Math.min(target.shield, damage);
                                            target.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(target.shieldStat)));
                                        }
                                        target.currentHp -= Math.max(1, damage);

                                        const others = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                        if (others.length > 0) {
                                            const bounce = others[Math.floor(Math.random() * others.length)];
                                            let bounceDmg = Math.floor(S.p.atk * S.dMult * 0.9);
                                            if (bounce.shield > 0) {
                                                let blocked2 = Math.min(bounce.shield, bounceDmg);
                                                bounce.shield -= blocked2;
                                                bounceDmg -= blocked2;
                                            }
                                            if (bounce.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                                bounceDmg = Math.floor(bounceDmg * (1 - calcShieldReduction(bounce.shieldStat)));
                                            }
                                            bounce.currentHp -= Math.max(1, bounceDmg);
                                        }

                                        S.p._capStacks = Math.min(5, S.p._capStacks + 1);
                                        S.p.atk = Math.floor(S.p._capBaseAtk * (1 + S.p._capStacks * 0.07));
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = `🛡️ Khiên Vibranium nảy... [Ý Chí Bất Khuất ${S.p._capStacks}/5]`;
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #14213d, #2a4fa0, #6fa0ff, #2a4fa0, #14213d);
                        color: #dfe9ff; padding: 10px 24px; border-radius: 8px; font-weight: 700;
                        font-size: 13px; box-shadow: 0 0 20px #4f7fe0; z-index: 99999;
                        text-shadow: 0 0 5px #000; border: 1px solid #6fa0ff; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 1500);
                                        }
                                    }
                                }, isUltimate ? 1000 : 500);
                            }
                        }
});

BattleSkills.add(2, "onoki_war4", function (S) {
    const { now } = S;
    if (S.p.id === 'onoki_war4') {
                            // Nội tại né tránh
                            S.p._dodgeChance = 0.20;

                            if (Math.random() < 0.22 && S.aliveE.length > 0) {
                                const isJinton = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% bật Ultimate
                                const onokiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .onoki-container`);

                                // 1. Kích hoạt Animation CSS
                                if (onokiEl) {
                                    onokiEl.classList.remove('onoki-active-heavy', 'onoki-active-jinton');
                                    void onokiEl.offsetWidth; // Force reflow
                                    onokiEl.classList.add(isJinton ? 'onoki-active-jinton' : 'onoki-active-heavy');
                                    setTimeout(() => {
                                        if (onokiEl) onokiEl.classList.remove('onoki-active-heavy', 'onoki-active-jinton');
                                    }, isJinton ? 2500 : 1200);
                                }

                                if (isJinton) {
                                    // === TUYỆT KỸ: TRẦN ĐỘN - NGUYÊN GIỚI BÁC LY THUẬT ===
                                    // Delay sát thương để khớp lúc Lập phương tỏa sáng phát nổ (Khoảng 1200ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return; // Tránh sát thương nếu bị giết trước khi nổ

                                        // Phân rã TOÀN BỘ kẻ địch (True Damage, Xuyên Khiên)
                                        S.aliveE.forEach(enemy => {
                                            enemy.shield = 0; // Xóa sạch khiên
                                            let dmg = Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK
                                            enemy.currentHp -= Math.max(1, dmg);
                                        });

                                        // Tự bọc khiên nham thạch 20% HP
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                        // UI Text Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💠 TRẦN ĐỘN: NGUYÊN GIỚI BÁC LY THUẬT!! 💥";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #00ffff, #ffffff, #00ffff, #111);
                        color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #00ffff, 0 0 60px #ffffff; z-index: 99999;
                        text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                        animation: fadeOutUp 1.5s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1200);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: GIA TRỌNG NHAM THUẬT ===
                                    // Ép trọng lực lên tối đa 2 mục tiêu
                                    const crushTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);

                                    crushTargets.forEach(enemy => {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK

                                        // Xử lý khiên
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, dmg);
                                            enemy.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1500; // Đè bẹp làm choáng 1.5s
                                    });

                                    // UI Text Đánh Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🪨 THỔ ĐỘN: GIA TRỌNG NHAM THUẬT! 🪨";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #2b1d0e, #8b5a2b, #2b1d0e);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #8b5a2b; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #d2b48c; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "kazuya_sincere_hero", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kazuya_sincere_hero' && S.aliveE.length > 0) {
                            if (S.p._kzInit === undefined) { S.p._kzInit = true; S.p._kzStacks = 0; S.p._kzResolveUsed = false; }
                            const kzEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kzh-container`);
                            const kzPlay = (cls, ms) => {
                                if (!kzEl) return;
                                kzEl.classList.remove('kzh-active-skill', 'kzh-active-ultimate');
                                void kzEl.offsetWidth;
                                kzEl.classList.add(cls);
                                setTimeout(() => { if (kzEl) kzEl.classList.remove(cls); }, ms);
                            };
                            const kzText = (txt, grad, glow) => {
                                const host = document.getElementById('battle-title');
                                if (!host) return;
                                const msg = document.createElement('div');
                                msg.innerText = txt;
                                msg.style.cssText = `
                                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                                    background: ${grad}; color: #fff; padding: 10px 28px; border-radius: 20px;
                                    font-weight: 900; font-size: 15px; box-shadow: 0 0 30px ${glow}, 0 0 55px ${glow};
                                    text-shadow: 0 0 8px #000, 0 0 14px #fff; border: 2px solid #fff;
                                    z-index: 99999; white-space: nowrap; animation: fadeOutUp 1.8s ease-out forwards;
                                `;
                                host.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            };
                            const kzMain = target || S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                            const kzHasChizuru = S.aliveP.some(a => a.id === 'chizuru_rental' && a.currentHp > 0);

                            // Nội tại 1: Diễn Xuất Thật Lòng
                            if (Math.random() < 0.24) {
                                kzPlay('kzh-active-skill', 1500);
                                if (kzMain) {
                                    kzMain.currentHp -= Math.floor(S.p.atk * S.dMult * (kzHasChizuru ? 2.5 : 2.0));
                                    kzMain.stunnedUntil = Math.max(kzMain.stunnedUntil || 0, now + 1000);
                                }
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.06);
                                });
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * (kzHasChizuru ? 0.10 : 0.05)));
                                if (S.p._kzStacks < 5) { S.p._kzStacks++; S.p.atk = Math.floor(S.p.atk * 1.05); }
                                kzText(kzHasChizuru ? "💞 DIỄN XUẤT THẬT LÒNG – CÓ CẢ CHIZURU! 💞" : "🎬 DIỄN XUẤT THẬT LÒNG!",
                                    "linear-gradient(90deg, #ff1744, #ffd54f, #ff4081)", "#ff4081");
                            }

                            // Nội tại 2: Dũng Khí Không Còn Nói Dối (1 lần/trận)
                            if (!S.p._kzResolveUsed && S.p.currentHp > 0 && (S.p.currentHp / S.p.maxHp) <= 0.35) {
                                S.p._kzResolveUsed = true;
                                kzPlay('kzh-active-ultimate', 2000);
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1200);
                                });
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.35);
                                S.p.atk = Math.floor(S.p.atk * 1.25);
                                kzText("⚡ TỪ GIỜ TÔI KHÔNG NÓI DỐI NỮA!! ⚡",
                                    "linear-gradient(90deg, #3a0010, #ff1744, #ffffff, #00e5ff)", "#ffd54f");
                            }
                        }
});

BattleSkills.add(2, "chizuru_rental", function (S) {
    const { now, target } = S;
    if (S.p.id === 'chizuru_rental' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isTrueSelf = (S.p.currentHp / S.p.maxHp) <= 0.35; // Dưới 35% máu sẽ "tính phí dịch vụ"
                            const czEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .cz-container`);

                            // 1. Kích hoạt Animation CSS
                            if (czEl) {
                                czEl.classList.remove('cz-active-kiss', 'cz-active-slap');
                                void czEl.offsetWidth; // Reflow
                                czEl.classList.add(isTrueSelf ? 'cz-active-slap' : 'cz-active-kiss');
                                setTimeout(() => {
                                    if (czEl) czEl.classList.remove('cz-active-kiss', 'custom-active-slap');
                                }, isTrueSelf ? 1800 : 1500);
                            }

                            const mainTarget = target || S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                            if (isTrueSelf) {
                                // === TUYỆT KỸ: ĐÒI TIỀN (True Damage & Break Shield) ===
                                // Delay 600ms để khớp với nhịp Tát trong Animation CSS
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || !mainTarget || mainTarget.currentHp <= 0) return;

                                    mainTarget.shield = 0; // Xuyên phá/Hủy diệt mọi loại Khiên
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // 350% Sát thương chuẩn
                                    mainTarget.stunnedUntil = now + 2000; // Tát choáng váng 2s

                                    // Tự lấy tiền bồi thường hồi máu
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                    // Floating Text UI: Đòi nợ
                                    const battleTitle = document.getElementById('battle-title');
                                    if (battleTitle) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "💢 HẾT GIỜ LÀM VIỆC! THANH TOÁN ĐI! 💸";
                                        msg.style.cssText = `
                    position: absolute; bottom: -45px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #8b0000, #ff1493, #ff0000, #8b0000);
                    color: #fff; padding: 12px 30px; border-radius: 8px;
                    font-weight: 900; font-size: 15px; box-shadow: 0 0 35px #ff1493, 0 0 50px #ff0000;
                    z-index: 99999; text-shadow: 0 0 8px #000; border: 2px solid #fff;
                    white-space: nowrap; animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        battleTitle.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                }, 600);

                            } else {
                                // === KỸ NĂNG THƯỜNG: NỤ HÔN TỎA SÁNG (Heal & Shield & Charm) ===
                                if (mainTarget) {
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                    mainTarget.stunnedUntil = now + 1500; // Charm (Choáng) 1.5s
                                }

                                // Hồi máu 15% HP tối đa cho đồng đội yếu nhất
                                const aliveAllies = S.aliveP.filter(ally => ally.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.15));
                                }

                                // Bọc Khiên Tình Yêu (10% HP) cho toàn bộ đội hình
                                const shieldAmount = Math.floor(S.p.maxHp * 0.10);
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) ally.shield = (ally.shield || 0) + shieldAmount;
                                });

                                // Floating Text UI: Dễ thương
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💖 NỤ HÔN TỎA SÁNG! CỐ LÊN MỌI NGƯỜI! 💖";
                                    msg.style.cssText = `
                position: absolute; bottom: -30px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ffb6c1, #ff1493, #ffb6c1);
                color: #fff; padding: 8px 25px; border-radius: 20px;
                font-weight: 900; font-size: 14px; box-shadow: 0 0 25px #ff69b4;
                z-index: 99999; text-shadow: 0 0 5px #000; border: 1px solid #fff;
                white-space: nowrap; animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "hinata_war4", function (S) {
    const { now, target } = S;
    if (S.p.id === 'hinata_war4' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const is64Palms = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% máu bật Tuyệt Kỹ
                            const hntEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hinata-war-container`);

                            // 1. Kích hoạt hoạt ảnh CSS Animation
                            if (hntEl) {
                                hntEl.classList.remove('hnt-active-lion', 'hnt-active-trigrams');
                                void hntEl.offsetWidth; // Ép trình duyệt Reflow để restart animation
                                hntEl.classList.add(is64Palms ? 'hnt-active-trigrams' : 'hnt-active-lion');
                                setTimeout(() => {
                                    if (hntEl) hntEl.classList.remove('hnt-active-lion', 'hnt-active-trigrams');
                                }, is64Palms ? 2500 : 1200);
                            }

                            if (is64Palms) {
                                // === TUYỆT KỸ: BÁT QUÁI LỤC THẬP TỨ CHƯỞNG ===
                                // Delay sát thương để khớp với lúc vòng Bát Quái mở ra (khoảng 800ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Nếu Hinata chết trước khi đánh xong
                                    const mainTarget = target || S.aliveE[0];

                                    if (mainTarget) {
                                        // Khóa huyệt: Phá hủy hoàn toàn lớp Khiên
                                        mainTarget.shield = 0;
                                        // Gây 420% ATK Sát thương chuẩn
                                        let trueDmg = Math.floor(S.p.atk * S.dMult * 4.2);
                                        mainTarget.currentHp -= Math.max(1, trueDmg);
                                        // Điểm huyệt Choáng 2s
                                        mainTarget.stunnedUntil = now + 2000;
                                        // Khóa mạch chakra: Giảm vĩnh viễn 25% ATK của kẻ địch
                                        mainTarget.atk = Math.floor(mainTarget.atk * 0.75);
                                    }

                                    // Hiệu ứng Floating Text UI rực rỡ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "☯️ BÁT QUÁI LỤC THẬP TỨ CHƯỞNG! KẾT THÚC!! ☯️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001133, #aaddff, #ffffff, #aaddff, #001133);
                    color: #001133; padding: 12px 30px; border-radius: 8px;
                    font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 35px #aaddff, 0 0 60px #fff; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #fff;
                    white-space: nowrap; animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 800);

                            } else {
                                // === KỸ NĂNG THƯỜNG: SONG SƯ QUYỀN ===
                                const mainTarget = target || S.aliveE[0];
                                if (mainTarget) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                    // Trừ khiên vật lý bình thường
                                    if (mainTarget.shield > 0) {
                                        let blocked = Math.min(mainTarget.shield, dmg);
                                        mainTarget.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                    }
                                    mainTarget.currentHp -= Math.max(1, dmg);
                                }

                                // Bọc khiên Sư Tử cho bản thân (15% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                // Hiệu ứng UI Text kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🦁 NHU QUYỀN: SONG SƯ QUYỀN! 🦁";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #112244, #55aaff, #112244);
                color: #fff; padding: 8px 25px; border-radius: 20px;
                font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #55aaff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #aaddff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "flash_jl", function (S) {
    if (S.p.id !== 'flash_jl') return;
    const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
    const now = S.now;

    // --- Trạng thái riêng ---
    if (p._flStacks === undefined) p._flStacks = 0;   // Xung Tốc Độ (0..4)
    if (p._flRewindAt === undefined) p._flRewindAt = -1e12; // mốc hồi chiêu Đảo Ngược Thời Gian

    // --- DOM + animation (chỉ hình ảnh; số liệu luôn tính trong JS) ---
    const getEl = () => document.querySelector((S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .flash-jl-container`)
        || document.querySelector(`.fighter[data-id="${p.id}"] .flash-jl-container`);
    const setStacks = (n) => { const el = getEl(); if (el) el.setAttribute('data-flx-stacks', String(n)); };
    const playCls = (cls, dur) => {
        const el = getEl(); if (!el) return;
        clearTimeout(p._flxAnimT);
        el.classList.remove('flx-cast', 'flx-rewind');
        void el.offsetWidth; // chạy lại animation
        el.style.setProperty('--flx-dur', (dur / 1000) + 's');
        el.classList.add(cls);
        p._flxAnimT = setTimeout(() => {
            el.classList.remove(cls);
            if (cls === 'flx-cast') el.setAttribute('data-flx-stacks', '0');
        }, dur);
    };
    // Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
    const flxText = (txt, bg, glow, border, fs, bottom, life, color) => {
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (!host) return;
        const msg = document.createElement('div');
        msg.className = 'flx-txt';
        msg.innerText = txt;
        msg.style.animationDuration = (life / 1000) + 's';
        msg.style.cssText += `
            position:fixed; bottom:${bottom}px; left:50%; transform:translateX(-50%);
            background:${bg}; color:${color || '#eaffff'}; padding:${fs > 14 ? 11 : 8}px ${fs > 14 ? 28 : 20}px; border-radius:9px; font-weight:900;
            font-size:${fs}px; max-width:92vw; box-sizing:border-box; overflow:hidden; text-overflow:ellipsis; box-shadow:${glow}; text-shadow:0 0 10px #3ee0ff, 0 0 22px rgba(60,220,255,.85);
            border:2px solid ${border}; z-index:99999; white-space:nowrap; pointer-events:none;`;
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), life);
    };
    let textSlot = 0; // nếu 2 skill cùng nhịp thì xếp chữ chồng lên nhau

    // === Đảo Ngược Thời Gian: HP ≤ 35%, hồi chiêu 18s ===
    if (p.currentHp > 0 && p.currentHp / p.maxHp <= 0.35 && now - p._flRewindAt >= 18000) {
        p._flRewindAt = now;
        const hp0 = p.currentHp;
        p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.30)); // hồi 30% HP
        const healed = Math.floor(p.currentHp - hp0);
        const sh = Math.floor(p.maxHp * 0.15);
        p.shield = (p.shield || 0) + sh;                 // khiên 15% HP tối đa
        p.atk = Math.floor(p.atk * 1.10);                // +10% ATK trong trận
        p.burns = [];                                     // tua ngược: xóa Thiêu đốt
        p.stunnedUntil = 0;                               // và choáng
        S.aliveE.forEach(e => { e.stunnedUntil = Math.max(e.stunnedUntil || 0, now + 800); }); // thời gian đứng im 0.8s

        playCls('flx-rewind', 1500);
        if (window.FlashFX) FlashFX.rewind(S, p, { heal: healed, shield: sh, atkPct: 10 });
        flxText('⏳ ĐẢO NGƯỢC THỜI GIAN!',
            'linear-gradient(90deg, #1a1200, #6e4a00, #ffcc44, #ffffff, #7ff6ff, #ffffff, #ffcc44, #6e4a00, #1a1200)',
            '0 0 34px rgba(255,200,60,.9), 0 0 60px rgba(60,220,255,.55), inset 0 0 12px rgba(255,255,255,.4)',
            '#ffe49a', 15, 35, 1800, '#2a1a00');
        textSlot = 1;
    }

    // === Xung Tốc Độ: tích 1 xung mỗi đòn (tối đa 4) ===
    p._flStacks = Math.min(p._flStacks + 1, 4);
    setStacks(p._flStacks);

    // === Đủ 4 xung: Phantom Barrage ===
    if (p._flStacks >= 4 && S.aliveE.length > 0) {
        p._flStacks = 0;

        // 3 lượt lao xuyên, mỗi lượt 70% ATK lên TOÀN BỘ kẻ địch (tổng 210% ATK) + choáng 0.5s
        const per = Math.floor(p.atk * S.dMult * 0.7);
        const hits = S.aliveE.map(enemy => {
            enemy.currentHp -= per * 3;
            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 500);
            return { t: enemy, per: per, total: per * 3 };
        });

        // Lightning Strike: 80% ATK lên kẻ địch còn sống yếu nhất
        let finale = null;
        const survivors = S.aliveE.filter(e => e.currentHp > 0);
        if (survivors.length > 0) {
            const weakest = survivors.reduce((a, b) => (b.currentHp < a.currentHp ? b : a));
            const d = Math.floor(p.atk * S.dMult * 0.8);
            weakest.currentHp -= d;
            finale = { t: weakest, d: d };
        }

        // Dòng Speed Force: khiên 12% HP tối đa Flash cho đồng đội thấp máu nhất
        let allyInfo = null;
        const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
        if (aliveAllies.length > 0) {
            const lowest = aliveAllies.reduce((a, b) => ((b.currentHp / b.maxHp) < (a.currentHp / a.maxHp) ? b : a));
            const amt = Math.floor(p.maxHp * 0.12);
            lowest.shield = (lowest.shield || 0) + amt;
            allyInfo = { t: lowest, amt: amt };
        }

        setStacks(4);
        playCls('flx-cast', 1500);
        if (window.FlashFX) FlashFX.cast(S, p, { hits: hits, finale: finale, ally: allyInfo });
        flxText('⚡ PHANTOM BARRAGE!',
            'linear-gradient(90deg, #001133, #0a4a8a, #35d8ff, #ffffff, #ff4a3a, #ffffff, #35d8ff, #0a4a8a, #001133)',
            '0 0 36px rgba(53,216,255,.9), 0 0 62px rgba(0,102,255,.6), inset 0 0 12px rgba(255,255,255,.35)',
            '#7ff6ff', 15, 35 + textSlot * 38, 1800, '#ffffff');
    }
});

BattleSkills.add(2, "asuna_sao", function (S) {
    const { target } = S;
    if (S.p.id === 'asuna_sao' && Math.random() < 0.30 && S.aliveE.length > 0) {
                            const isProtecting = (S.p.currentHp / S.p.maxHp) <= 0.50;
                            const asunaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .asuna-container`);

                            // 1. Kích hoạt hoạt ảnh CSS
                            if (asunaEl) {
                                asunaEl.classList.remove('asuna-active-strike', 'asuna-active-shield');
                                void asunaEl.offsetWidth; // Force reflow
                                asunaEl.classList.add(isProtecting ? 'asuna-active-shield' : 'asuna-active-strike');
                                setTimeout(() => {
                                    if (asunaEl) asunaEl.classList.remove('asuna-active-strike', 'asuna-active-shield');
                                }, 1500);
                            }

                            if (isProtecting && !S.p._asunaBuffed) {
                                // === BẢN NĂNG BẢO VỆ (Kích hoạt 1 lần khi máu dưới 50%) ===
                                S.p._asunaBuffed = true; // Đánh dấu đã buff

                                // Tạo khiên cho bản thân (20% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // Tìm và buff khiên cho đồng đội thấp máu nhất
                                const aliveAllies = S.aliveP.filter(ally => ally.currentHp > 0);
                                if (aliveAllies.length > 0) {
                                    const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                        (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                    );
                                    lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(lowestAlly.maxHp * 0.20);
                                }

                                // Tăng vĩnh viễn 25% ATK
                                S.p.atk = Math.floor(S.p.atk * 1.25);

                                // Hiệu ứng Text UI: Bọc Khiên
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🛡️ TÔI SẼ BẢO VỆ MỌI NGƯỜI! 🛡️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #fff, #ffb6c1, #fff);
                color: #ff0000; padding: 12px 30px; border-radius: 20px;
                font-weight: 900; font-size: 15px; box-shadow: 0 0 35px #ffb6c1;
                z-index: 99999; border: 2px solid #ff0000; white-space: nowrap;
                animation: fadeOutUp 1.8s ease-out forwards;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === TỐC ĐỘ TIA CHỚP (Flashing Penetrator) ===
                                // Sát thương delay để khớp với nhát đâm cuối cùng trong CSS (khoảng 600ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const mainTarget = target || S.aliveE[0];

                                    if (mainTarget) {
                                        // Xuyên thủng khiên
                                        mainTarget.shield = 0;

                                        // Gây 280% ATK
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.8);
                                        mainTarget.currentHp -= Math.max(1, dmg);

                                        // Móc sát thương lan nhỏ cho 1 mục tiêu khác (do tàn ảnh chém nhầm)
                                        const extraTarget = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0)[0];
                                        if (extraTarget) {
                                            extraTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                        }
                                    }

                                    // Hiệu ứng Text UI: Đâm liên hoàn
                                    const battleTitle = document.getElementById('battle-title');
                                    if (battleTitle) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⚡ FLASHING PENETRATOR! ⚔️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #000, #00ffff, #fff, #00ffff, #000);
                    color: #000; padding: 8px 25px; border-radius: 8px;
                    font-weight: 900; font-size: 14px; box-shadow: 0 0 25px #00ffff;
                    z-index: 99999; text-shadow: 0 0 5px #fff; border: 1px solid #fff; white-space: nowrap;
                `;
                                        battleTitle.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }, 600); // Khớp với 0.6s của as4 (cú đâm chốt)
                            }
                        }
});

BattleSkills.add(2, "hakari_kinji", function (S) {
    const { now, target } = S;
    if (S.p.id === 'hakari_kinji' && Math.random() < 0.72) {
                            if (S.p._hkStacks === undefined) S.p._hkStacks = 0;
                            if (S.p._hkBaseAtk === undefined) S.p._hkBaseAtk = S.p.atk;

                            const hkEl = document.querySelector(`.fighter[data-id="hakari_kinji"] .hakari-container`);
                            const roll = Math.random(); // canh bạc sinh tử

                            if (roll < 0.35) {
                                // ===== THUA: Tự Hoàn Thiện Bản Thân — đòn yếu nhưng nhận Khiên + stack ATK =====
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 0.6);
                                }
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                                S.p._hkStacks = Math.min(8, S.p._hkStacks + 1);
                                S.p.atk = Math.floor(S.p._hkBaseAtk * (1 + S.p._hkStacks * 0.03));

                                if (hkEl) {
                                    hkEl.classList.remove('hakari-active-shield', 'hakari-active-jackpot', 'hakari-active-domain');
                                    void hkEl.offsetWidth;
                                    hkEl.classList.add('hakari-active-shield');
                                    setTimeout(() => {
                                        if (hkEl) hkEl.classList.remove('hakari-active-shield');
                                    }, 800);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `🎲 Hakari THUA ván cược... Tự Hoàn Thiện! [${S.p._hkStacks}/5]`;
                                    msg.style.cssText = `
                position: fixed; bottom: 28px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #0a1622, #163a52, #6fd0ff, #163a52, #0a1622);
                color: #d8f3ff;
                padding: 8px 22px;
                border-radius: 8px;
                font-weight: 700;
                font-size: 12px;
                box-shadow: 0 0 22px rgba(110,200,255,.6);
                border: 1px solid rgba(150,220,255,.4);
                text-shadow: 0 0 8px #6fd0ff;
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1700);
                                }

                            } else if (roll < 0.70) {
                                // ===== HÒA: đòn thường + thiêu đốt nhẹ =====
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.4);
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                        remaining: 2
                                    });
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🃏 Hakari: Đặt Cược – HÒA!";
                                    msg.style.cssText = `
                position: fixed; bottom: 28px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0606, #4a1408, #ff8a3c, #4a1408, #1a0606);
                color: #ffe3c0;
                padding: 8px 22px;
                border-radius: 8px;
                font-weight: 700;
                font-size: 12px;
                box-shadow: 0 0 22px rgba(255,140,60,.55);
                border: 1px solid rgba(255,180,100,.4);
                text-shadow: 0 0 8px #ff8a3c;
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }

                            } else {
                                // ===== JACKPOT: THẮNG LỚN — sát thương nặng + Choáng + stack đôi =====
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.6);
                                    target.stunnedUntil = now + 1000;
                                }
                                S.p._hkStacks = Math.min(8, S.p._hkStacks + 2);
                                S.p.atk = Math.floor(S.p._hkBaseAtk * (1 + S.p._hkStacks * 0.03));

                                if (hkEl) {
                                    hkEl.classList.remove('hakari-active-shield', 'hakari-active-jackpot', 'hakari-active-domain');
                                    void hkEl.offsetWidth;
                                    hkEl.classList.add('hakari-active-jackpot');
                                    setTimeout(() => {
                                        if (hkEl) hkEl.classList.remove('hakari-active-jackpot');
                                    }, 900);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🎰 JACKPOT!! Hakari Kinji THẮNG LỚN!! 🎰";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg,
                    #1a0000, #ff3c32, #ffcf3c, #ff3c32, #1a0000);
                color: #fff;
                padding: 12px 30px;
                border-radius: 10px;
                font-weight: 900;
                font-size: 15px;
                letter-spacing: 0.6px;
                box-shadow: 0 0 45px rgba(255,80,50,.9), 0 0 90px rgba(255,205,60,.4);
                border: 2px solid rgba(255,230,150,.6);
                text-shadow: 0 0 8px #000, 0 0 18px rgba(255,200,120,.9);
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1900);
                                }
                            }

                            // ===== FULL STACK (8/8): Triển Khai Lĩnh Vực "Tư Hỏa Xa Mật Ái" =====
                            if (S.p._hkStacks >= 5) {
                                S.p._hkStacks = 0;
                                S.p.atk = S.p._hkBaseAtk; // reset về ATK gốc sau khi xả lĩnh vực

                                S.aliveE.forEach(enemy => {
                                    if (enemy && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2); // true damage xuyên khiên
                                        enemy.stunnedUntil = now + 1500;
                                    }
                                });
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                if (hkEl) {
                                    hkEl.classList.remove('hakari-active-shield', 'hakari-active-jackpot');
                                    void hkEl.offsetWidth;
                                    hkEl.classList.add('hakari-active-domain');
                                    setTimeout(() => {
                                        if (hkEl) hkEl.classList.remove('hakari-active-domain');
                                    }, 1600);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🚂💕 TRIỂN KHAI LĨNH VỰC: TƯ HỎA XA MẬT ÁI! 💕🚂";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg,
                    #1a0010, #ff3c32, #ffffff, #ff7ab0, #ffffff, #ff3c32, #1a0010);
                color: #1a0010;
                padding: 14px 34px;
                border-radius: 10px;
                font-weight: 900;
                font-size: 16px;
                letter-spacing: 0.8px;
                box-shadow: 0 0 55px rgba(255,120,180,.95), 0 0 100px rgba(255,60,50,.5);
                border: 2px solid rgba(255,255,255,0.8);
                text-shadow: 0 0 6px #fff, 0 0 16px rgba(255,255,255,.8);
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 2300);
                                }
                            }
                        }
});

BattleSkills.add(2, "nine_thunder_immortal", function (S) {
    const { now } = S;
    if (S.p.id === 'nine_thunder_immortal' && Math.random() < 0.20) {
                            S.aliveE.forEach(enemy => {
                                // 9 tia sét, mỗi tia 40% ATK → tổng 360% ATK lên mỗi kẻ địch
                                let thunderDamage = Math.floor(S.p.atk * S.dMult * 3.6);
                                enemy.currentHp -= thunderDamage;
                                // Làm choáng 1 giây
                                enemy.stunnedUntil = now + 1000;
                            });
                            // Hiệu ứng chữ thông báo (tuỳ chọn)
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ CỬU THIÊN LÔI KIẾP! ⚡";
                                msg.style.position = "fixed";
                                msg.style.bottom = "20px";
                                msg.style.left = "50%";
                                msg.style.transform = "translateX(-50%)";
                                msg.style.background = "#ffaa33";
                                msg.style.color = "#fff";
                                msg.style.padding = "5px 15px";
                                msg.style.borderRadius = "20px";
                                msg.style.fontWeight = "bold";
                                msg.style.zIndex = "9999";
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(2, "messi_goat", function (S) {
    const { now } = S;
    if (S.p.id === 'messi_goat' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            const isFreeKick = (S.p.currentHp / S.p.maxHp) <= 0.50; // HP dưới 50% bật Ultimate
                            const messiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .lm10-container`);

                            // 1. Kích hoạt Animation CSS
                            if (messiEl) {
                                messiEl.classList.remove('lm10-active-dribble', 'lm10-active-shoot');
                                void messiEl.offsetWidth; // Force reflow
                                messiEl.classList.add(isFreeKick ? 'lm10-active-shoot' : 'lm10-active-dribble');
                                setTimeout(() => {
                                    if (messiEl) messiEl.classList.remove('lm10-active-dribble', 'lm10-active-shoot');
                                }, isFreeKick ? 2000 : 1200);
                            }

                            if (isFreeKick) {
                                // === TUYỆT KỸ: GOLDEN TRIVELA ===
                                // Delay sát thương để khớp lúc bóng bay chạm đích
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Xé lưới toàn bộ đối thủ (Xuyên khiên, Sát thương chuẩn)
                                    S.aliveE.forEach(enemy => {
                                        enemy.shield = 0; // Gãy khiên
                                        let dmg = Math.floor(S.p.atk * S.dMult * 4.2); // 420% ATK
                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1500; // Choáng ngợp 1.5s
                                    });

                                    // Truyền cảm hứng: Hồi 15% HP tối đa cho toàn đội
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.15));
                                        }
                                    });

                                    // UI Text Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⚽ SIÊU PHẨM TRIVELA! QUẢ BÓNG VÀNG LÀ ĐÂY! 🏆";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ffd700, #43a1d5, #ffd700, #111);
                    color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ffd700, 0 0 60px #43a1d5; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 800); // 800ms khớp CSS

                            } else {
                                // === KỸ NĂNG THƯỜNG: ANKLE BREAKER ===
                                // Chọn tối đa 3 kẻ địch ngẫu nhiên
                                const dribbleTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);

                                dribbleTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                    // Gãy mắt cá: Giảm 20% ATK
                                    enemy.atk = Math.floor(enemy.atk * 0.80);
                                });

                                // Tạo khiên cá nhân nhẹ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);

                                // UI Text Rê Bóng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ ANKLE BREAKER! BƯỚC CHẠY MA THUẬT! 🏃";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001f3f, #43a1d5, #001f3f);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #43a1d5; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "usopp_sogeking", function (S) {
    const { now, target } = S;
    if (S.p.id === 'usopp_sogeking' && Math.random() < 0.35 && target) {
                            if (S.p.usoppCourage === undefined) S.p.usoppCourage = 0;
                            const usoppEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .usopp-container`);

                            if (S.p.usoppCourage >= 5) {
                                // === HOÁ THÂN SOGEKING: HISATSU KABURA BOSHI (Execute + True Damage + Stun) ===
                                S.p.usoppCourage = 0;

                                const executeTarget = S.aliveE.reduce((lowest, current) =>
                                    (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                );

                                executeTarget.shield = 0; // Xuyên khiên
                                executeTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8);
                                S.aliveE.forEach(enemy => {
                                    enemy.stunnedUntil = now + 2500;
                                });

                                if (usoppEl) {
                                    usoppEl.classList.remove('usopp-active-shot', 'usopp-active-sogeking');
                                    void usoppEl.offsetWidth;
                                    usoppEl.classList.add('usopp-active-sogeking');
                                    setTimeout(() => {
                                        if (usoppEl) usoppEl.classList.remove('usopp-active-sogeking');
                                    }, 2200);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🎯 TA LÀ SOGEKING! HISATSU: KABURA BOSHI! 🎯";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a2a0a, #ffd700, #fffde0, #ffd700, #1a2a0a);
                color: #1a1200; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 30px #ffd700, 0 0 50px rgba(255,215,0,0.6); z-index: 99999;
                text-shadow: 0 0 6px #fff; border: 2px solid #fffde0; white-space: nowrap; font-style: italic;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // === KAYAKU BOSHI: Sát thương + Đốt + Tích tầng Dũng Khí ===
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                if (!target.burns) target.burns = [];
                                target.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.1),
                                    remaining: 3
                                });
                                S.p.usoppCourage = Math.min(5, S.p.usoppCourage + 1);

                                if (usoppEl) {
                                    usoppEl.classList.remove('usopp-active-shot', 'usopp-active-sogeking');
                                    void usoppEl.offsetWidth;
                                    usoppEl.classList.add('usopp-active-shot');
                                    setTimeout(() => {
                                        if (usoppEl) usoppEl.classList.remove('usopp-active-shot');
                                    }, 900);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `💥 Kayaku Boshi! (Dũng Khí: ${S.p.usoppCourage}/5) 💥`;
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #2a1a00, #ff9900, #fff5cc, #ff9900, #2a1a00);
                color: #2a1a00; padding: 10px 24px; border-radius: 8px; font-weight: 800;
                font-size: 14px; box-shadow: 0 0 18px #ff9900, 0 0 28px rgba(255,153,0,0.5); z-index: 99999;
                text-shadow: 0 0 4px #fff; border: 2px solid #fff5cc; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1100);
                                }
                            }
                        }
});
