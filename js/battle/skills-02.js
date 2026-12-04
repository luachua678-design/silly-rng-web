/* =====================================================================
   Kỹ năng chiến đấu — phần 02/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: frisk_x_chara, yuta_okkotsu, tobi_akatsuki, mbappe_mythic, son_heung_min, saber_artoria_fgo, speedwagon_jojo, obito_ronin, obito_war_unmasked, kim_cham_chi_ton, vegeta_gt_mythic, veldora_tempest, iron_man_mythic, shanks_op, cr7_mythic, frieren_mythic, konan_ronin_mythic, emiya_archer, gogeta_ssb_mythic
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(2, "frisk_x_chara", function (S) {
    const { now, target } = S;
    if (S.p.id === 'frisk_x_chara') {
                            // Khởi tạo các biến nội tại
                            if (S.p._loveStacks === undefined) S.p._loveStacks = 0;
                            if (S.p._charaAwakened === undefined) S.p._charaAwakened = false;

                            // Tích lũy LOVE mỗi lần hành động
                            S.p._loveStacks++;

                            const hpRatio = S.p.currentHp / S.p.maxHp;

                            // Điều kiện đánh thức Chara: HP dưới 35% hoặc đủ 4 điểm LOVE. 
                            // Một khi Chara đã thức tỉnh, trạng thái này là vĩnh viễn trong phần còn lại của trận đấu.
                            if (!S.p._charaAwakened && (hpRatio <= 0.35 || S.p._loveStacks >= 4)) {
                                S.p._charaAwakened = true;
                            }

                            // Tỷ lệ xuất chiêu: Frisk (22%), Chara (25% để hung hãn hơn)
                            const procChance = S.p._charaAwakened ? 0.25 : 0.22;

                            if (Math.random() < procChance && S.aliveE.length > 0) {
                                // 1. Kích hoạt Animation CSS
                                const fcEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .fc-duo-container`);
                                if (fcEl) {
                                    fcEl.classList.remove('fc-active-frisk', 'fc-active-chara');
                                    void fcEl.offsetWidth; // Force reflow
                                    fcEl.classList.add(S.p._charaAwakened ? 'fc-active-chara' : 'fc-active-frisk');
                                    setTimeout(() => {
                                        if (fcEl) fcEl.classList.remove('fc-active-frisk', 'fc-active-chara');
                                    }, S.p._charaAwakened ? 2000 : 1200);
                                }

                                if (S.p._charaAwakened) {
                                    // ==========================================
                                    // CHẾ ĐỘ CHARA: Lệnh [ERASE] (Sát Thương Chuẩn & Kết Liễu)
                                    // ==========================================

                                    // Delay sát thương để khớp với nhát chém đỏ trong CSS (khoảng 600ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        const mainTarget = target || S.aliveE[0];

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Xuyên thủng mọi loại khiên (True Damage)

                                                let dmgMult = (enemy === mainTarget) ? 6.66 : 2.50;
                                                let damage = Math.floor(S.p.atk * S.dMult * dmgMult);

                                                enemy.currentHp -= Math.max(1, damage);

                                                // Chara làm choáng mục tiêu chính
                                                if (enemy === mainTarget) {
                                                    enemy.stunnedUntil = now + 1500;
                                                }

                                                // Gieo rắc Chảy Máu vĩnh viễn (15% ATK/s)
                                                if (!enemy.burns) enemy.burns = [];
                                                enemy.burns.push({
                                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                                    remaining: 99
                                                }); // Coi như vĩnh viễn
                                            }
                                        });

                                        // Chara cuồng sát: Tự hồi 10% HP cho mỗi mạng hạ gục
                                        const deadEnemies = S.aliveE.filter(e => e.currentHp <= 0).length;
                                        if (deadEnemies > 0) {
                                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * (0.10 * deadEnemies)));
                                        }

                                        // Hiệu ứng Text UI 8-bit Creepy
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🔪 [ ERASE ] =)";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: #000; color: #ff0000; padding: 12px 30px; border-radius: 4px; 
                        font-weight: 900; font-size: 18px; box-shadow: 0 0 40px #ff0000, 0 0 60px #000; 
                        z-index: 99999; text-shadow: 2px 2px 0px #fff; border: 3px solid #ff0000; 
                        white-space: nowrap; font-family: 'Courier New', Courier, monospace; letter-spacing: 2px;
                        animation: fadeOutUp 1.8s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 600);

                                } else {
                                    // ==========================================
                                    // CHẾ ĐỘ FRISK: Lệnh [SAVE] (Hồi Phục & Bảo Vệ)
                                    // ==========================================

                                    if (target) {
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                    }

                                    // Hồi máu 15% HP cho bản thân
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                    // Hồi máu 15% HP cho đồng đội yếu nhất
                                    const aliveAllies = S.aliveP.filter(a => a.id !== S.p.id && a.currentHp > 0);
                                    if (aliveAllies.length > 0) {
                                        const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                            (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                        );
                                        lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.15));
                                    }

                                    // Bọc Khiên Quyết Tâm (10% HP) cho toàn đội
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.10);
                                        }
                                    });

                                    // Hiệu ứng Text UI thân thiện
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⭐ [ SAVE ]";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: #000; color: #ffff00; padding: 8px 25px; border-radius: 4px; 
                    font-weight: 900; font-size: 15px; box-shadow: 0 0 25px #ffff00; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #ffff00; white-space: nowrap;
                    font-family: 'Courier New', Courier, monospace; letter-spacing: 1px;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "yuta_okkotsu", function (S) {
    const { now, target } = S;
    if (S.p.id === 'yuta_okkotsu') {
                            // Khởi tạo stack nhẫn đính hôn
                            if (S.p._yutaLoveStacks === undefined) S.p._yutaLoveStacks = 0;
                            S.p._yutaLoveStacks++;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isAwakened = hpRatio <= 0.40 || S.p._yutaLoveStacks >= 3;
                            const procChance = isAwakened ? 1 : 0.22;

                            if (Math.random() < procChance && S.aliveE.length > 0) {

                                // Kích hoạt CSS Animation
                                const yutaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .yuta-mythic-container`);
                                if (yutaEl) {
                                    yutaEl.classList.remove('yuta-active-slash', 'yuta-active-rika');
                                    void yutaEl.offsetWidth; // Force reflow
                                    yutaEl.classList.add(isAwakened ? 'yuta-active-rika' : 'yuta-active-slash');
                                    setTimeout(() => {
                                        if (yutaEl) yutaEl.classList.remove('yuta-active-slash', 'yuta-active-rika');
                                    }, isAwakened ? 2500 : 800);
                                }

                                if (isAwakened) {
                                    // === TUYỆT KỸ: TRUE LOVE BEAM (Gọi Rika) ===
                                    S.p._yutaLoveStacks = 0; // Reset stack

                                    // Delay sát thương để khớp lúc Rika nhô lên và khạc Beam (Khoảng 1000ms - 40% keyframe)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        // Sát thương AoE hủy diệt toàn sân
                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Tình yêu phá vỡ mọi rào cản (Xuyên khiên)
                                                let dmg = Math.floor(S.p.atk * S.dMult * 4.2); // 420% ATK
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 1500; // Áp lực nguyền hồn làm choáng 1.5s
                                            }
                                        });

                                        // Tự bọc khiên khổng lồ bảo vệ bản thân (25% HP)
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                        // UI Text Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💞 TÌNH YÊU THUẦN KHIẾT! LÊN ĐI RIKA!! 💥";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #ff1493, #000, #ff1493, #111);
                        color: #fff; padding: 12px 35px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #ff1493, 0 0 60px #111; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #ffb6c1; white-space: nowrap;
                        animation: fadeOutUp 1.5s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1000);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: KATANA SLASH & HỒI PHỤC (RCT) ===
                                    // Sát thương mục tiêu chính
                                    if (target) {
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK
                                    }

                                    // Chú thuật phản chuyển: Tìm đồng đội thấp máu nhất (kể cả bản thân) để hồi phục
                                    const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
                                    if (aliveAllies.length > 0) {
                                        const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                            (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                        );
                                        // Hồi 15% HP tối đa
                                        let healAmount = Math.floor(lowestAlly.maxHp * 0.15);
                                        lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + healAmount);
                                    }

                                    // UI Text Đánh Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = `🗡️ CHÚ THUẬT PHẢN CHUYỂN! TRẢM! [Nhẫn: ${S.p._yutaLoveStacks}/3]`;
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #0a1930, #88ccff, #0a1930);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 20px #88ccff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "tobi_akatsuki", function (S) {
    const { now, target } = S;
    if (S.p.id === 'tobi_akatsuki' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const tobiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .tobi-container`);

                            // 1. Kích hoạt Animation CSS
                            if (tobiEl) {
                                tobiEl.classList.remove('tobi-active-skill');
                                void tobiEl.offsetWidth; // Force reflow để reset animation
                                tobiEl.classList.add('tobi-active-skill');
                                setTimeout(() => {
                                    if (tobiEl) tobiEl.classList.remove('tobi-active-skill');
                                }, 1500);
                            }

                            // 2. Tobi tự hư ảo hóa (Nhận shield khổng lồ)
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.5);

                            // 3. Hiệu ứng UI Text nổi lên
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌀 KAMUI (THẦN UY) !! 👁️";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: radial-gradient(circle, #000 20%, #8b0000 90%);
            color: #ff4d4d; padding: 12px 35px; border-radius: 20px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 30px #000, 0 0 60px #8b0000; z-index: 99999;
            text-shadow: 0 0 10px #ff0000; border: 2px solid #330000; white-space: nowrap;
            letter-spacing: 2px; animation: fadeOutUp 1.5s ease-out forwards;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }

                            // 4. Delayed Attack (Khớp với lúc animation Vết nứt không gian nổ ở 60% ~ 900ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;
                                const mainTarget = target || S.aliveE[0];

                                if (mainTarget && mainTarget.currentHp > 0) {
                                    // Xóa sạch khiên của mục tiêu (Bị hút vào không gian khác nên khiên vô dụng)
                                    mainTarget.shield = 0;

                                    // Tính toán sát thương chuẩn (True Damage)
                                    let dmg = Math.floor(S.p.atk * S.dMult * 3.2);
                                    mainTarget.currentHp -= Math.max(1, dmg);

                                    // Làm choáng mục tiêu
                                    mainTarget.stunnedUntil = now + 2000;
                                }
                            }, 900);
                        }
});

BattleSkills.add(2, "mbappe_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'mbappe_mythic' && S.aliveE.length > 0) {
                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const dribbleRate = hpRatio <= 0.40 ? 0.40 : 0.25;

                            if (Math.random() < dribbleRate) {
                                // --- Kích hoạt animation CSS ---
                                const mbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .mbappe-container`);
                                if (mbEl) {
                                    mbEl.classList.remove('mb-active');
                                    void mbEl.offsetWidth; // Force reflow
                                    mbEl.classList.add('mb-active');
                                    setTimeout(() => mbEl.classList.remove('mb-active'), 800);
                                }

                                const isWorldCup = hpRatio <= 0.40;
                                const mainMult = isWorldCup ? 2.8 : 2.2;
                                const splashMult = isWorldCup ? 1.4 : 1.0;

                                // --- Sát thương lên mục tiêu chính ---
                                if (target) {
                                    let mainDmg = Math.floor(S.p.atk * S.dMult * mainMult);
                                    if (target.shield > 0) {
                                        let blocked = Math.min(target.shield, mainDmg);
                                        target.shield -= blocked;
                                        mainDmg -= blocked;
                                    }
                                    if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        mainDmg = Math.floor(mainDmg * (1 - calcShieldReduction(target.shieldStat)));
                                    }
                                    target.currentHp -= Math.max(1, mainDmg);
                                    target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 500);
                                }

                                // --- Sát thương lên 2 mục tiêu phụ ---
                                const extraTargets = S.aliveE
                                    .filter(e => e !== target && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    let splashDmg = Math.floor(S.p.atk * S.dMult * splashMult);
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

                                // --- Nhận Khiên nếu ở World Cup Mode ---
                                if (isWorldCup) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                }

                                // --- Hiệu ứng UI Text bùng nổ ---
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isWorldCup ?
                                        "🌍 WORLD CUP MODE! MBAPPÉ BÙNG NỔ!" :
                                        "⚡ LIGHTNING DRIBBLE! COUNTER ATTACK!";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #0a1a3a, #00d4ff, #ffd700, #00d4ff, #0a1a3a);
                color: #fff; padding: 10px 26px; border-radius: 40px; font-weight: 900;
                font-size: 15px; letter-spacing: 1px; text-shadow: 0 0 8px rgba(0,0,0,0.8);
                box-shadow: 0 0 30px #00d4ff, 0 0 60px rgba(255, 215, 0, 0.4);
                border: 2px solid rgba(255, 255, 255, 0.4);
                z-index: 99999; white-space: nowrap; animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "son_heung_min", function (S) {
    const { now, target } = S;
    if (S.p.id === 'son_heung_min' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isPuskas = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% HP kích hoạt Tuyệt kỹ
                            const sonEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .son-mythic-container`);

                            // 1. Kích hoạt Animation CSS mượt mà
                            if (sonEl) {
                                sonEl.classList.remove('son-active-sprint', 'son-active-puskas');
                                void sonEl.offsetWidth; // Force reflow
                                sonEl.classList.add(isPuskas ? 'son-active-puskas' : 'son-active-sprint');
                                setTimeout(() => {
                                    if (sonEl) sonEl.classList.remove('son-active-sprint', 'son-active-puskas');
                                }, isPuskas ? 2200 : 1200);
                            }

                            if (isPuskas) {
                                // === TUYỆT KỸ: PUSKÁS STRIKE & CAMERA CELEBRATION ===
                                // Delay sát thương để khớp lúc bóng găm vào góc lưới và camera nháy sáng (khoảng 1000ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const mainTarget = target || S.aliveE[0];

                                    // Xé lưới mục tiêu chính (Sát thương chuẩn)
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Phá khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK
                                        mainTarget.stunnedUntil = now + 1500; // Choáng ngợp vì bị "chụp ảnh" 1.5s
                                    }

                                    // Dư chấn vòng cung lên toàn bộ kẻ địch còn lại
                                    S.aliveE.forEach(enemy => {
                                        if (enemy !== mainTarget && enemy.currentHp > 0) {
                                            let splashDmg = Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                            if (enemy.shield > 0) {
                                                let blocked = Math.min(enemy.shield, splashDmg);
                                                enemy.shield -= blocked;
                                                splashDmg -= blocked;
                                            }
                                            if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                                splashDmg = Math.floor(splashDmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                            }
                                            enemy.currentHp -= Math.max(1, splashDmg);
                                        }
                                    });

                                    // Ăn mừng: Tự bọc Khiên 20% HP
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                    // Hiệu ứng Floating UI Text bùng nổ cực nghệ thuật
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "📸 WONDER GOAL!! KHOẢNH KHẮC VÀNG! 🏆";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #132257, #00ffff, #ffffff, #00ffff, #132257);
                    color: #000; padding: 12px 35px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #00ffff, 0 0 80px #ffffff; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                    letter-spacing: 1px; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1000); // Khớp CSS

                            } else {
                                // === KỸ NĂNG THƯỜNG: SONIC SPRINT ===
                                // Rê bóng qua 2 kẻ địch ngẫu nhiên
                                const sprintTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                sprintTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK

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

                                // Buff vĩnh viễn 10% ATK nhờ sự tự tin sau khi đi bóng
                                S.p.atk = Math.floor(S.p.atk * 1.10);

                                // Hiệu ứng UI Text tốc độ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚽ SONNY SPRINT! TỐC ĐỘ XÉ GIÓ! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001f3f, #132257, #001f3f);
                color: #00ffff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00ffff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #00ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "saber_artoria_fgo", function (S) {
    if (S.p.id === 'saber_artoria_fgo' && Math.random() < 0.20) {
                            const isExcalibur = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const saberEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .saber-fgo-container`);

                            // Reset & kích hoạt class animation CSS
                            if (saberEl) {
                                saberEl.classList.remove('saber-active-air', 'saber-active-excalibur');
                                void saberEl.offsetWidth; // Force reflow
                                saberEl.classList.add(isExcalibur ? 'saber-active-excalibur' : 'saber-active-air');
                                setTimeout(() => {
                                    if (saberEl) saberEl.classList.remove('saber-active-air', 'saber-active-excalibur');
                                }, 2500);
                            }

                            if (isExcalibur) {
                                // === TUYỆT KỸ: EXCALIBUR ===
                                S.aliveE.forEach(enemy => {
                                    // Gây 450% ATK sát thương diện rộng
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5);
                                    // Thiêu đốt bằng ánh sáng Thánh Kiếm (10% ATK/s)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // Bọc Khiên Bảo Hộ (20% HP tối đa) cho TOÀN ĐỘI
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                    }
                                });

                                // UI Text Excalibur
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "✨ EX -- CALIBUR!!! ✨";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #b8860b, #ffd700, #ffffff, #ffd700, #b8860b);
                color: #000; padding: 12px 35px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ffd700, 0 0 80px #ffffff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                letter-spacing: 2px;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2600);
                                }
                            } else {

                                // === KỸ NĂNG THƯỜNG: INVISIBLE AIR ===
                                // Lướt chém 2 mục tiêu ngẫu nhiên (200% ATK)
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                targets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0);
                                });

                                // Tự tạo khiên gió 15% HP
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                // UI Text Phong Vương Kết Giới
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌪️ PHONG VƯƠNG KẾT GIỚI! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001f3f, #00bfff, #001f3f);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00bfff; z-index: 99999;
                border: 1px solid #e0ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "speedwagon_jojo", function (S) {
    if (S.p.id === 'speedwagon_jojo' && Math.random() < 0.20 && S.aliveP.length > 0) {

                            // 1. Kích hoạt Animation CSS
                            const spwEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .spw-container`);
                            if (spwEl) {
                                spwEl.classList.remove('spw-active');
                                void spwEl.offsetWidth; // Force reflow
                                spwEl.classList.add('spw-active');
                                setTimeout(() => {
                                    if (spwEl) spwEl.classList.remove('spw-active');
                                }, 1500);
                            }

                            // 2. Sát thương từ Mũ Răng Cưa (Tối đa 2 kẻ địch ngẫu nhiên)
                            if (S.aliveE.length > 0) {
                                const hatTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                hatTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK

                                    // Cơ chế trừ khiên
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }

                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Gây Chảy Máu (Dùng chung hệ thống burns)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                        remaining: 3
                                    });
                                });
                            }

                            // 3. Viện Trợ Cứu Thương: Tìm đồng đội thấp HP% nhất (Ưu tiên người khác trước Speedwagon nếu có thể)
                            let targetAlly = S.p; // Mặc định là bản thân
                            let lowestRatio = S.p.currentHp / S.p.maxHp;

                            S.aliveP.forEach(ally => {
                                let ratio = ally.currentHp / ally.maxHp;
                                if (ratio < lowestRatio) {
                                    lowestRatio = ratio;
                                    targetAlly = ally;
                                }
                            });

                            // Giải trừ hiệu ứng bất lợi (Cleanse)
                            targetAlly.stunnedUntil = 0;
                            targetAlly.burns = [];

                            // Hồi 15% HP tối đa cho đồng đội đó
                            let healAmount = Math.floor(targetAlly.maxHp * 0.15);
                            targetAlly.currentHp = Math.min(targetAlly.maxHp, targetAlly.currentHp + healAmount);

                            // 4. Giải ngân Quỹ Speedwagon: Bọc Khiên cho TOÀN BỘ ĐỘI HÌNH
                            const shieldAmount = Math.floor(S.p.maxHp * 0.20);
                            S.aliveP.forEach(ally => {
                                ally.shield = (ally.shield || 0) + shieldAmount;
                            });

                            // 5. Hiệu ứng UI Text rực rỡ mang đậm chất SPW
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🎩 SPEEDWAGON VIỆN TRỢ! MỌI NGƯỜI CỨ YÊN TÂM! 💸";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #b8860b, #ffd700, #b8860b, #111);
            color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #ffd700, 0 0 50px rgba(255, 215, 0, 0.6); z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(2, "obito_ronin", function (S) {
    const { now, target } = S;
    if (S.p.id === 'obito_ronin' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const obitoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .obito-ronin-container`);
                            if (obitoEl) {
                                obitoEl.classList.remove('obito-ronin-active');
                                void obitoEl.offsetWidth; // Ép trình duyệt reflow
                                obitoEl.classList.add('obito-ronin-active');
                                setTimeout(() => {
                                    if (obitoEl) obitoEl.classList.remove('obito-ronin-active');
                                }, 2000);
                            }

                            // 2. Bảo mệnh: Lập tức lẩn vào Kamui nhận Khiên 25% HP tối đa bảo vệ
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                            // 3. Delay sát thương để khớp đúng khoảnh khắc chém vỡ màn hình trong CSS (Khoảng 800ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Hủy nếu lỡ bị sốc chết

                                // Nhát chém chuẩn xác vào mục tiêu chính
                                if (target) {
                                    target.shield = 0; // Phá vỡ hoàn toàn khiên bảo vệ
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // Sát thương chuẩn 350% ATK
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s do sát khí
                                }

                                // Hỏa độn nổ lan thiêu đốt toàn bộ kẻ địch còn lại
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        }); // Cháy 15% ATK/s
                                    }
                                });

                                // 4. Floating UI Text bùng nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 KAMUI: LIỆT HỎA TRẢM! 👁️";
                                    msg.style.cssText = `
                position: absolute;
                bottom: -45px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #ff4500, #8b0000, #111);
                color: #fff;
                padding: 12px 30px;
                border-radius: 8px;
                font-weight: 900;
                font-size: 16px;
                box-shadow: 0 0 40px #ff4500, 0 0 60px #8b0000;
                z-index: 99999;
                text-shadow: 0 0 10px #000;
                border: 2px solid #ff4500;
                white-space: nowrap;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }, 800);
                        }
});

BattleSkills.add(2, "obito_war_unmasked", function (S) {
    const { now, target, vsFoeSel } = S;
    if (S.p.id === 'obito_war_unmasked' && S.aliveE.length > 0 && now >= (S.p._obwCd || 0) && Math.random() < 0.18) {
                            S.p._obwCd = now + 6000;

                            // 1. Kích hoạt Animation CSS (Build-up → Release → After-effect = 2.4s)
                            const obwEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .obito-war-container`);
                            if (obwEl) {
                                obwEl.classList.remove('obito-war-casting');
                                void obwEl.offsetWidth; // reflow
                                obwEl.classList.add('obito-war-casting');
                                setTimeout(() => obwEl.classList.remove('obito-war-casting'), 2400);
                            }

                            // 2. Skill Announcement UI
                            if (document.getElementById('battle-title')) {
                                const txt = document.createElement('div');
                                txt.className = 'obw-announce';
                                txt.innerHTML = `👁️ LỤC ĐẠO: CẦU ĐẠO NGỌC 🌀<small>KAMUI THÔN PHỆ</small>`;
                                document.getElementById('battle-title').appendChild(txt);
                                setTimeout(() => txt.remove(), 2400);
                            }

                            // 3. Đạo Ngọc phòng ngự: Obito +15% HP khiên, đồng minh +8% HP tối đa của Obito
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp <= 0) return;
                                const pct = (ally === S.p) ? 0.15 : 0.08;
                                ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * pct);
                            });

                            // 4. Sát thương trễ ~1s để khớp khoảnh khắc Release
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;
                                const liveEnemies = S.eTeam.filter(c => c.currentHp > 0);
                                if (!liveEnemies.length) return;

                                // Cộng hưởng Kamui: đang trong Dị Không Gian → +25% sát thương & kéo dài 3s
                                const inKamui = Date.now() < S.kamuiEndTime;
                                const kMult = inKamui ? 1.25 : 1;
                                if (inKamui) S.kamuiEndTime = Math.min(S.kamuiEndTime + 3000, Date.now() + 25000);

                                const strikeFx = (en, small) => {
                                    const card = document.querySelector(`${vsFoeSel} .fighter[data-id="${en.id}"]`)
                                        || document.querySelector(`.fighter[data-id="${en.id}"]`);
                                    if (!card) return;
                                    const fx = document.createElement('div');
                                    fx.className = 'obw-strike' + (small ? ' small' : '');
                                    card.appendChild(fx);
                                    setTimeout(() => fx.remove(), 1200);
                                    if (!small) {
                                        card.classList.remove('obw-hit-shake');
                                        void card.offsetWidth;
                                        card.classList.add('obw-hit-shake');
                                        setTimeout(() => card.classList.remove('obw-hit-shake'), 600);
                                    }
                                };

                                // Mục tiêu chính: 260% ATK sát thương chuẩn (xuyên khiên) + Choáng 1.2s
                                const mainT = (target && target.currentHp > 0) ? target : liveEnemies[0];
                                mainT.currentHp -= Math.max(1, Math.floor(S.p.atk * S.dMult * 2.6 * kMult));
                                mainT.stunnedUntil = Math.max(mainT.stunnedUntil || 0, Date.now() + 1200);
                                strikeFx(mainT, false);

                                // Dấu Kamui: bào mòn 12% ATK/s trong 3s
                                if (!mainT.burns) mainT.burns = [];
                                mainT.burns.push({ damage: Math.floor(S.p.atk * S.dMult * 0.12 * kMult), remaining: 3 });

                                // Cầu đạo ngọc lan: tối đa 2 địch khác nhận 90% ATK sát thương chuẩn
                                liveEnemies
                                    .filter(en => en !== mainT)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2)
                                    .forEach(en => {
                                        en.currentHp -= Math.max(1, Math.floor(S.p.atk * S.dMult * 0.9 * kMult));
                                        strikeFx(en, true);
                                    });
                            }, 1000);
                        }
});

BattleSkills.add(2, "kim_cham_chi_ton", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kim_cham_chi_ton') {
                            if (S.p._kcxCount === undefined) { S.p._kcxCount = 0; S.p._kcxUlt = false; }
                            S.p._kcxCount++;

                            const kcxEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kcx-container`);
                            const kcxPlay = (cls, ms) => {
                                if (!kcxEl) return;
                                kcxEl.classList.remove('kcx-active-sword', 'kcx-active-array', 'kcx-active-ult');
                                void kcxEl.offsetWidth;
                                kcxEl.classList.add(cls);
                                setTimeout(() => { if (kcxEl) kcxEl.classList.remove(cls); }, ms);
                            };
                            const kcxText = (txt, grad, glow, fg = '#fff') => {
                                const host = document.getElementById('battle-title');
                                if (!host) return;
                                const m = document.createElement('div');
                                m.innerText = txt;
                                m.style.cssText = `
                                    position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                                    background: ${grad}; color: ${fg}; padding: 11px 28px; border-radius: 14px;
                                    font-weight: 900; font-size: 15px; white-space: nowrap; z-index: 99999;
                                    border: 2px solid #fff; box-shadow: 0 0 26px ${glow}, 0 0 48px ${glow};
                                    text-shadow: 0 0 8px #000, 0 0 16px ${glow};
                                    animation: kcx-text-rise 1.6s ease-out forwards;
                                `;
                                host.appendChild(m);
                                setTimeout(() => m.remove(), 1600);
                            };
                            const kcxFoes = () => S.aliveE.filter(e => e.currentHp > 0);
                            const kcxMain = (target && target.currentHp > 0) ? target : kcxFoes()[0];

                            // Thiên Đạo Thức Tỉnh (1 lần/trận)
                            if (!S.p._kcxUlt && S.p.currentHp > 0 && (S.p.currentHp / S.p.maxHp) <= 0.35) {
                                S.p._kcxUlt = true;
                                kcxPlay('kcx-active-ult', 1700);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);
                                S.p.atk = Math.floor(S.p.atk * 1.2);
                                kcxText("🌌 THIÊN ĐẠO THỨC TỈNH – CHÍ TÔN KIẾM KHÍ!! 🌌",
                                    "linear-gradient(90deg,#1a1200,#ffb300,#fff8c4,#7df9ff,#1a1200)", "#ffd54f");
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    kcxFoes().forEach(e => {
                                        e.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0);
                                        e.stunnedUntil = now + 800;
                                    });
                                }, 700);
                            }

                            if (S.p._kcxCount >= 4 || Math.random() < 0.35) {
                                S.p._kcxCount = 0;
                                const kroll = Math.random();

                                if (kroll < 0.40) {
                                    // 40%: Vạn Kiếm Quy Tông – 3 kiếm bay
                                    kcxPlay('kcx-active-sword', 1000);
                                    for (let i = 0; i < 3; i++) {
                                        setTimeout(() => {
                                            if (S.p.currentHp <= 0) return;
                                            const foes = kcxFoes();
                                            if (!foes.length) return;
                                            const t = foes[Math.floor(Math.random() * foes.length)];
                                            t.currentHp -= Math.floor(S.p.atk * S.dMult * 1.6);
                                        }, 150 + i * 200);
                                    }
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.06);
                                    kcxText("⚔️ VẠN KIẾM QUY TÔNG!",
                                        "linear-gradient(90deg,#fff,#ffd54f,#fff)", "#ffd54f", "#3b2a00");

                                } else if (kroll < 0.70) {
                                    // 30%: Kiếm Trận Âm Dương – giáp toàn đội + tự hồi
                                    kcxPlay('kcx-active-array', 1400);
                                    S.aliveP.forEach(a => { if (a.currentHp > 0) a.shield = (a.shield || 0) + 700; });
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
                                    kcxText("☯️ KIẾM TRẬN ÂM DƯƠNG!",
                                        "linear-gradient(90deg,#000,#fff,#7df9ff,#fff,#000)", "#7df9ff");

                                } else {
                                    // 30%: Chí Tôn Họa Kiếm – chém xuyên khiên + choáng
                                    kcxPlay('kcx-active-sword', 1000);
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;
                                        const mt = (kcxMain && kcxMain.currentHp > 0) ? kcxMain : kcxFoes()[0];
                                        if (!mt) return;
                                        mt.shield = 0; // xuyên khiên
                                        mt.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2);
                                        mt.stunnedUntil = now + 1200;
                                    }, 600);
                                    kcxText("🗡️ CHÍ TÔN HỌA KIẾM – TRẢM!!",
                                        "linear-gradient(90deg,#3b2a00,#ffb300,#fff8c4,#ffb300,#3b2a00)", "#ffb300");
                                }
                            } else {
                                // Đánh thường (mạnh hơn bản gốc: 120% ATK)
                                if (kcxMain) kcxMain.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                            }
                        }
});

BattleSkills.add(2, "vegeta_gt_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'vegeta_gt_mythic') {
                            if (S.p._vgtStacks === undefined) S.p._vgtStacks = 0;
                            S.p._vgtStacks = Math.min(3, S.p._vgtStacks + 1);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const hasGoku = S.aliveP.some(ally =>
                                (ally.id && (ally.id.includes('goku') || ally.id.includes('gogeta') || ally.id.includes('vegito'))) &&
                                ally.currentHp > 0
                            );
                            const isBurst = (S.p._vgtStacks >= 3) || (hpRatio <= 0.40);

                            if (isBurst && S.aliveE.length > 0) {
                                S.p._vgtStacks = 0; // reset

                                // Kích hoạt animation
                                const vgtEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vegeta-gt-container`);
                                if (vgtEl) {
                                    vgtEl.classList.remove('vgt-gt-active');
                                    void vgtEl.offsetWidth; // reflow
                                    vgtEl.classList.add('vgt-gt-active');
                                    setTimeout(() => {
                                        if (vgtEl) vgtEl.classList.remove('vgt-gt-active');
                                    }, 1200);
                                }

                                // Tính sát thương
                                let mainMult = hasGoku ? 4.0 : 3.0; // 300% hoặc 400%
                                let splashMult = 1.5;
                                let shieldMult = hasGoku ? 0.30 : 0.20;

                                // Delay sát thương để khớp với beam (khoảng 0.8s)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        // Xóa sạch khiên và gây sát thương
                                        mainTarget.shield = 0;
                                        let dmg = Math.floor(S.p.atk * S.dMult * mainMult);
                                        if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                        }
                                        mainTarget.currentHp -= Math.max(1, dmg);
                                        mainTarget.stunnedUntil = now + 1000; // Choáng 1s

                                        // Burn (Final Shine)
                                        if (!mainTarget.burns) mainTarget.burns = [];
                                        mainTarget.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        });
                                    }

                                    // Sát thương lan
                                    const otherTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).slice(0, 2);
                                    otherTargets.forEach(enemy => {
                                        let dmg = Math.floor(S.p.atk * S.dMult * splashMult);
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, dmg);
                                            enemy.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }
                                        enemy.currentHp -= Math.max(1, dmg);
                                        // Thêm burn nhẹ
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                            remaining: 2
                                        });
                                    });

                                    // Tạo khiên cho bản thân
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * shieldMult);

                                    // Text UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = hasGoku ? "🔥 FINAL SHINE! CẢM ƠN GOKU! 💥" : "💥 FINAL SHINE ATTACK! BÙNG NỔ! 💥";
                                        msg.style.cssText = `
                    position: fixed;
                    bottom: 35px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(90deg, #ff3300, #ffcc00, #ffffff, #ffcc00, #ff3300);
                    color: #000;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-weight: 900;
                    font-size: 16px;
                    letter-spacing: 1px;
                    box-shadow: 0 0 40px #ff6600, 0 0 80px #ffcc00;
                    text-shadow: 0 0 8px #fff;
                    border: 2px solid #fff;
                    white-space: nowrap;
                    z-index: 99999;
                    animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 800); // khớp với thời gian beam bắn
                            }
                        }
});

BattleSkills.add(2, "veldora_tempest", function (S) {
    const { now } = S;
    if (S.p.id === 'veldora_tempest') {
                            if (S.p._vStacks === undefined) { S.p._vStacks = 0; S.p._vAwake = false; S.p._vStart = now; }
                            S.p._vStacks = Math.min(6, S.p._vStacks + 1); // Ma Tố Bão
                            const vSealed = !S.p._vAwake && (now - S.p._vStart) < 4000; // Phong Ấn Vô Hạn
                            S.p._vRate = vSealed ? 0.08 : (0.12 + S.p._vStacks * 0.04);
                        }
});

BattleSkills.add(2, "veldora_tempest", function (S) {
    const { now } = S;
    if (S.p.id === 'veldora_tempest' && !S.p._vAwake && (S.p.currentHp / S.p.maxHp) <= 0.35 && S.aliveE.length > 0) {
                            S.p._vAwake = true;
                            const vEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vtp-container`);
                            if (vEl) {
                                vEl.classList.remove('vtp-act-storm', 'vtp-act-awaken');
                                void vEl.offsetWidth;
                                vEl.classList.add('vtp-act-awaken', 'vtp-awakened');
                                setTimeout(() => { if (vEl) vEl.classList.remove('vtp-act-awaken'); }, 1900);
                            }

                            S.aliveE.forEach(enemy => {
                                enemy.shield = 0; // xuyên khiên
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2);
                                enemy.stunnedUntil = now + 1000;
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({ damage: Math.floor(S.p.atk * 0.12), remaining: 3 });
                            });

                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                            S.p.atk = Math.floor(S.p.atk * 1.25); // Long Vương giải phóng
                            S.p._vStacks = 6;

                            const vTitle = document.getElementById('battle-title');
                            if (vTitle) {
                                const msg = document.createElement('div');
                                msg.innerText = "🐉 STORM BREATH: BÃO LONG HỦY DIỆT 🐉";
                                msg.style.cssText = `
            font-size: 15px;
            font-weight: 900;
            letter-spacing: 1px;
            background: linear-gradient(90deg, #ffffff, #ffe27a, #b57bff, #6a1fff, #ffe27a, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: drop-shadow(0 0 10px rgba(165, 107, 255, 0.95)) drop-shadow(0 0 22px rgba(255, 210, 74, 0.8));
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: vtp-text-rise 1.9s ease-out forwards;
        `;
                                vTitle.appendChild(msg);
                                setTimeout(() => msg.remove(), 1900);
                            }
                        }
});

BattleSkills.add(2, "veldora_tempest", function (S) {
    const { now, target } = S;
    if (S.p.id === 'veldora_tempest' && Math.random() < S.p._vRate && target) {
                            const vStacks = S.p._vStacks;
                            const vEl2 = document.querySelector(`.fighter[data-id="${S.p.id}"] .vtp-container`);
                            if (vEl2) {
                                vEl2.classList.remove('vtp-act-storm');
                                void vEl2.offsetWidth;
                                vEl2.classList.add('vtp-act-storm');
                                setTimeout(() => { if (vEl2) vEl2.classList.remove('vtp-act-storm'); }, 1300);
                            }

                            // 1. Kích nổ Thiêu Đốt đang có trên mục tiêu chính (Lôi Hỏa Cộng Hưởng)
                            let vDetonate = 0;
                            if (target.burns && target.burns.length > 0) {
                                vDetonate = target.burns.reduce((s, b) => s + b.damage * b.remaining, 0);
                                target.burns = [];
                            }

                            // 2. Sát thương chính: 190% + 10%/tầng, Choáng 0.7s
                            target.currentHp -= Math.floor(S.p.atk * S.dMult * (1.9 + vStacks * 0.10)) + Math.floor(vDetonate);
                            target.stunnedUntil = now + 700;

                            // 3. Gieo Thiêu Đốt mới (Lôi Hỏa)
                            if (!target.burns) target.burns = [];
                            target.burns.push({ damage: Math.floor(S.p.atk * 0.12), remaining: 3 });

                            // 4. Sét lan: 80% ATK (2 mục tiêu, 3 nếu đã thức tỉnh)
                            [...S.aliveE].filter(e => e !== target && e.currentHp > 0)
                                .sort(() => 0.5 - Math.random())
                                .slice(0, S.p._vAwake ? 3 : 2)
                                .forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                });

                            // 5. Hút sinh lực + xả tầng
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.06));
                            S.p._vStacks = 0;

                            // 6. Text UI
                            const vTitle2 = document.getElementById('battle-title');
                            if (vTitle2) {
                                const msg = document.createElement('div');
                                msg.innerText = vDetonate > 0 ? "⚡ KUROI RAIMEI × LÔI HỎA CỘNG HƯỞNG!! ⚡" : "⚡ KUROI RAIMEI: HẮC LÔI GIÁNG THẾ ⚡";
                                msg.style.cssText = `
            font-size: 14px;
            font-weight: 900;
            letter-spacing: 0.8px;
            background: linear-gradient(90deg, #ffffff, #d9b8ff, #8a3dff, #ffd54a, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: drop-shadow(0 0 8px rgba(138, 61, 255, 0.95)) drop-shadow(0 0 16px rgba(255, 213, 74, 0.7));
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: vtp-text-rise 1.4s ease-out forwards;
        `;
                                vTitle2.appendChild(msg);
                                setTimeout(() => msg.remove(), 1400);
                            }
                        }
});

BattleSkills.add(2, "iron_man_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'iron_man_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isUnibeam = (S.p.currentHp / S.p.maxHp) <= 0.40 || S.p.shield > 0;
                            const imEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ironman-container`);

                            // 1. Kích hoạt hoạt ảnh CSS
                            if (imEl) {
                                imEl.classList.remove('im-active-repulsor', 'im-active-unibeam');
                                void imEl.offsetWidth; // Force reflow
                                imEl.classList.add(isUnibeam ? 'im-active-unibeam' : 'im-active-repulsor');
                                setTimeout(() => {
                                    if (imEl) imEl.classList.remove('im-active-repulsor', 'im-active-unibeam');
                                }, isUnibeam ? 2200 : 1200);
                            }

                            if (isUnibeam) {
                                // === TUYỆT KỸ: UNIBEAM ===
                                let consumedShield = 0;
                                if (S.p.shield > 0) {
                                    consumedShield = S.p.shield; // Hút toàn bộ khiên để tăng sát thương
                                    S.p.shield = 0;
                                }

                                // Delay để khớp với nhịp nổ Unibeam trong CSS (khoảng 800ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    if (target) {
                                        target.shield = 0; // Đâm xuyên và phá nát Khiên mục tiêu (True Damage)
                                        let dmg = Math.floor((S.p.atk * S.dMult * 4.5) + consumedShield);
                                        target.currentHp -= Math.max(1, dmg);
                                        target.stunnedUntil = now + 1500; // Choáng ngợp 1.5s
                                    }

                                    // Sát thương tàn dư lan ra xung quanh
                                    S.aliveE.forEach(enemy => {
                                        if (enemy !== target && enemy.currentHp > 0) {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                        }
                                    });

                                    // Tự tạo lại lớp Khiên Nanotech cực dày (25% HP tối đa)
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                    // Floating Text UI rực sáng
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🤖 MAXIMUM OUTPUT: UNIBEAM!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #00ffff, #0055ff, #00ffff, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 40px #00ffff, 0 0 60px #0055ff; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 800);
                            } else {
                                // === KỸ NĂNG THƯỜNG: REPULSOR BLAST ===
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                targets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.4);
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Lửa tia Plasma thiêu đốt
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // Floating Text UI cơ bản
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🎯 TARGET LOCKED: REPULSOR BLAST!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330000, #ff0000, #330000);
                color: #00ffff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #ff0000; z-index: 99999; text-shadow: 0 0 5px #000;
                border: 1px solid #ffd700; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "shanks_op", function (S) {
    const { now, target } = S;
    if (S.p.id === 'shanks_op' && S.aliveE.length > 0) {
                            if (S.p._shanksHakiStacks === undefined) S.p._shanksHakiStacks = 0;

                            S.p._shanksHakiStacks = Math.min(3, S.p._shanksHakiStacks + 1);

                            const shouldUseKamusari =
                                S.p._shanksHakiStacks >= 3 ||
                                Math.random() < 0.21;

                            if (shouldUseKamusari) {
                                S.p._shanksHakiStacks = 0;

                                const shanksEl = document.querySelector(
                                    `.fighter[data-id="${S.p.id}"] .shanks-op-container`
                                );

                                if (shanksEl) {
                                    shanksEl.classList.remove('shanks-op-skill');
                                    void shanksEl.offsetWidth;
                                    shanksEl.classList.add('shanks-op-skill');

                                    setTimeout(() => {
                                        if (shanksEl) shanksEl.classList.remove('shanks-op-skill');
                                    }, 1550);
                                }

                                const mainTarget = target || S.aliveE[0];

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = '⚔️ THẦN TỊ — KAMUSARI! ⚔️';
                                    msg.style.cssText = `
                position: fixed;
                bottom: -68px;
                left: 50%;
                transform: translateX(-50%);
                z-index: 99999;
                padding: 13px 30px;
                border: 2px solid #ffd78a;
                border-radius: 10px;
                color: #fff5db;
                font-size: 17px;
                font-weight: 900;
                letter-spacing: 1.5px;
                white-space: nowrap;
                background: linear-gradient(90deg, #180309, #a2081b, #ffcf6b, #a2081b, #180309);
                text-shadow: 0 0 10px #ff263d, 0 0 22px #ffd36d;
                box-shadow: 0 0 26px rgba(255, 35, 61, .95), 0 0 55px rgba(255, 205, 99, .55);
                animation: fadeOutUp 1.55s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || !mainTarget || mainTarget.currentHp <= 0) return;

                                    // Thần Tị xuyên qua lớp chắn của mục tiêu chính.
                                    mainTarget.shield = 0;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.6);
                                    mainTarget.stunnedUntil = now + 1200;

                                    // Haki Bá Vương khuếch đại kết liễu mục tiêu đã bị thiêu đốt.
                                    if (mainTarget.burns && mainTarget.burns.length > 0) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                    }

                                    // Sóng chém dư chấn: sát thương thấp để Shanks không thành AoE DPS quá mạnh.
                                    S.aliveE
                                        .filter(enemy => enemy !== mainTarget && enemy.currentHp > 0)
                                        .forEach(enemy => {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.1);
                                        });

                                    // Recovery: Haki bọc lại cơ thể sau cú rút kiếm.
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                                }, 650);
                            }
                        }
});

BattleSkills.add(2, "cr7_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'cr7_mythic' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt chuỗi hoạt ảnh CSS (Ngả bàn đèn + Sút bóng + Rơi xuống Siuuu)
                            const cr7El = document.querySelector(`.fighter[data-id="${S.p.id}"] .cr7-mythic-container`);
                            if (cr7El) {
                                cr7El.classList.remove('cr7-active-skill');
                                void cr7El.offsetWidth; // Force reflow
                                cr7El.classList.add('cr7-active-skill');
                                setTimeout(() => {
                                    if (cr7El) cr7El.classList.remove('cr7-active-skill');
                                }, 1600);
                            }

                            // 2. Tính toán sát thương
                            // Sát thương "Bicycle Kick" (Mục tiêu chính)
                            if (target) {
                                // Đợi 800ms để khớp với animation lúc chân chạm bóng
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    let mainDmg = Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK

                                    // Xử lý khiên và sát thương
                                    if (target.shield > 0) {
                                        let blocked = Math.min(target.shield, mainDmg);
                                        target.shield -= blocked;
                                        mainDmg -= blocked;
                                    }
                                    if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        mainDmg = Math.floor(mainDmg * (1 - calcShieldReduction(target.shieldStat)));
                                    }

                                    target.currentHp -= Math.max(1, mainDmg);
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s do lực sút
                                }, 800);
                            }

                            // Sát thương "Siuuu Shockwave" (Mục tiêu phụ) - Khớp với lúc đáp đất (khoảng 1200ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;

                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                otherEnemies.forEach(enemy => {
                                    let splashDmg = Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK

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

                                // Tự tạo khiên Quả Bóng Vàng (20% HP) khi ăn mừng
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // 3. Hiệu ứng Floating UI Text cực cháy
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚽ SUIIIIIIIII!!! BÀN THẮNG VÀNG! 🏆";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #ffbf00, #ffea00, #ffbf00, #111);
                color: #000; padding: 12px 32px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ffbf00, 0 0 60px rgba(255, 234, 0, 0.6);
                z-index: 99999; text-shadow: 0 0 5px #fff; border: 2px solid #fff;
                white-space: nowrap; animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }, 1200);
                        }
});

BattleSkills.add(2, "frieren_mythic", function (S) {
    if (S.p.id === 'frieren_mythic' && Math.random() < 0.20) {
                            // 1. Kích hoạt chuỗi hoạt ảnh thi triển CSS đỉnh cao
                            const frierenEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .frieren-container`);
                            if (frierenEl) {
                                frierenEl.classList.add('frieren-active');
                                setTimeout(() => frierenEl.classList.remove('frieren-active'), 1500);
                            }

                            // 2. Tạo hiệu ứng Text UI thông báo Kỹ năng append vào #battle-title
                            const battleTitle = document.getElementById('battle-title');
                            if (battleTitle) {
                                const msg = document.createElement('div');
                                msg.innerText = "✧ ZOLTRAAK: MA PHÁP DIỆT QUỶ TỐI THƯỢNG! 🪄✧";
                                msg.style.cssText = `
            font-size: 14px;
            font-weight: 900;
            letter-spacing: 0.5px;
            background: linear-gradient(90deg, #ffffff, #00e5ff, #ffd700, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-shadow: 0 0 15px rgba(0, 229, 255, 0.85);
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: frieren-text-pop 1.4s ease-out forwards;
        `;
                                battleTitle.appendChild(msg);
                                setTimeout(() => msg.remove(), 1400);
                            }

                            // 3. Logic: Giải mã phòng ngự (Xóa khiên địch) và tấn công diện rộng
                            S.aliveE.forEach(enemy => {
                                if (enemy.currentHp > 0) {
                                    // Phá vỡ và triệt tiêu hoàn toàn lớp Khiên của mục tiêu
                                    enemy.shield = 0;

                                    // Gây 240% sát thương diện rộng diện chuẩn cấu trúc game của bạn
                                    let damage = Math.floor(S.p.atk * S.dMult * 2.4);
                                    enemy.currentHp -= damage;
                                }
                            });

                            // 4. Kiến tạo Khiên Bảo Vệ Ma Pháp cho bản thân dựa theo HP tối đa của Frieren
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                        }
});

BattleSkills.add(2, "konan_ronin_mythic", function (S) {
    const { now } = S;
    if (S.p.id === 'konan_ronin_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isAngel = (S.p.currentHp / S.p.maxHp) <= 0.35;
                            const konanEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .konan-ronin-container`);

                            // 1. Kích hoạt hoạt ảnh CSS
                            if (konanEl) {
                                konanEl.classList.remove('kr-active-storm', 'kr-active-angel');
                                void konanEl.offsetWidth; // Force reflow
                                konanEl.classList.add(isAngel ? 'kr-active-angel' : 'kr-active-storm');
                                setTimeout(() => {
                                    if (konanEl) konanEl.classList.remove('kr-active-storm', 'kr-active-angel');
                                }, isAngel ? 2500 : 1200);
                            }

                            if (isAngel) {
                                // === TUYỆT KỸ: THỨC TỈNH THIÊN THẦN (AoE Hủy Diệt) ===
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    S.aliveE.forEach(enemy => {
                                        enemy.shield = 0; // Phá nát mọi lớp khiên
                                        let dmg = Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                    });
                                    // Tự bọc Khiên Giấy bảo hộ 25% HP
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                    // Text UI Ulti
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "👼 THỨC TỈNH THIÊN THẦN! CHÌM VÀO BIỂN BÙA NỔ!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8a2be2, #ff0000, #8a2be2, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 40px #8a2be2, 0 0 60px #ff0000; z-index: 99999;
                    text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1000); // Đợi bay lên và bung cánh rồi mới nổ sát thương
                            } else {
                                // === KỸ NĂNG THƯỜNG: VŨ ĐIỆU GIẤY (Đánh 3 mục tiêu) ===
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                                targets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1200); // Choáng 1.2s
                                    // Gài bùa nổ (Thiêu đốt)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Text UI Skill Thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌪️ VŨ ĐIỆU GIẤY! SHIKIGAMI DANCE! 📜";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0033, #9370db, #1a0033);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #9370db; z-index: 99999; text-shadow: 0 0 5px #000;
                border: 1px solid #e6e6fa; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "emiya_archer", function (S) {
    const { now, target } = S;
    if (S.p.id === 'emiya_archer' && Math.random() < 0.20) {
                            const isLowHp = (S.p.currentHp / S.p.maxHp) <= 0.40;

                            // Kích hoạt class animation CSS
                            const emiyaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .emiya-container`);
                            if (emiyaEl) {
                                emiyaEl.classList.remove('emiya-active-ubw', 'emiya-active-caladbolg');
                                void emiyaEl.offsetWidth; // Force reflow
                                emiyaEl.classList.add(isLowHp ? 'emiya-active-caladbolg' : 'emiya-active-ubw');
                                setTimeout(() => {
                                    if (emiyaEl) emiyaEl.classList.remove('emiya-active-ubw', 'emiya-active-caladbolg');
                                }, 1500);
                            }

                            if (isLowHp) {
                                // === CALADBOLG II & RHO AIAS (Tuyệt sát đơn mục tiêu & Cứu giá) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // Sát thương cực mạnh 400%
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s do va chạm
                                }

                                // Tạo khiên Rho Aias cho bản thân (25% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🏹 I am the bone of my sword... CALADBOLG II! 🛡️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330033, #ff00ff, #fff, #ff00ff, #330033);
                color: #000; padding: 10px 25px; border-radius: 12px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 30px #ff00ff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === UNLIMITED BLADE WORKS (Sát thương diện rộng & Chảy máu) ===
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK AoE

                                    // Hiệu ứng chảy máu (Gắn vào hệ thống burn của game)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚙️ UNLIMITED BLADE WORKS! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #8b0000, #ff4500, #8b0000);
                color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff4500; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ffaa00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});

BattleSkills.add(2, "gogeta_ssb_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'gogeta_ssb_mythic' && Math.random() < 0.20) {
                            const isStardust = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% bật Ultimate
                            const gogetaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gogeta-ssb-container`);

                            if (isStardust) {
                                // === TUYỆT KỸ: STARDUST BREAKER ===
                                // 1. Kích hoạt hoạt ảnh ném ngọc
                                if (gogetaEl) {
                                    gogetaEl.classList.remove('gogeta-active', 'gogeta-active-stardust');
                                    void gogetaEl.offsetWidth; // Force reflow
                                    gogetaEl.classList.add('gogeta-active-stardust');
                                    setTimeout(() => {
                                        if (gogetaEl) gogetaEl.classList.remove('gogeta-active-stardust');
                                    }, 2200);
                                }

                                // 2. Sát thương lên mục tiêu chính
                                if (target) {
                                    target.shield = 0; // Xuyên phá/Xóa bỏ khiên địch
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK Sát thương chuẩn
                                    target.stunnedUntil = now + 2000; // Choáng 2s
                                }

                                // 3. Gogeta tự bọc khiên phòng thủ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                // 4. UI Text Tuyệt kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌈 STARDUST BREAKER!! KẾT THÚC RỒI! ✨";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ff00ff, #00ffff, #ffff00, #ff0000, #00ffff);
                color: #fff; padding: 12px 30px; border-radius: 12px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #00ffff, 0 0 60px #ff00ff; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2300);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: METEOR EXPLOSION ===
                                // 1. Kích hoạt hoạt ảnh lướt tàn ảnh
                                if (gogetaEl) {
                                    gogetaEl.classList.remove('gogeta-active', 'gogeta-active-stardust');
                                    void gogetaEl.offsetWidth;
                                    gogetaEl.classList.add('gogeta-active');
                                    setTimeout(() => {
                                        if (gogetaEl) gogetaEl.classList.remove('gogeta-active');
                                    }, 1600);
                                }

                                // 2. Oanh tạc toàn bộ đội hình địch (AoE 200% ATK)
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0);
                                });

                                // 3. UI Text Kỹ năng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💥 METEOR EXPLOSION!! ☄️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001144, #00bfff, #001144);
                color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00bfff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 2px solid #e0ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});
