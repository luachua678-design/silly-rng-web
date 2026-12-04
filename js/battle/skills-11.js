/* =====================================================================
   Kỹ năng chiến đấu — phần 11/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: whitebeard_prime, gojo, mihawk_op, sukuna_mythic, sung_jin_woo_e_rank, sung_jin_woo_c_rank_hunter, sung_jin_woo_b_rank_hunter, terry_bogard_kof, cid_kagenou_mythic, gilgamesh_fgo, sung_jin_woo_a_rank_hunter, chi_hai_mui, levi_mythic, sakura_byakugou_mythic, midnon2, gojfwfeww, conan_mythic, kaito_kid_mythic, acheron, sasuke_ems
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "whitebeard_prime", function (S) {
    const { now, target } = S;
    if (S.p.id === 'whitebeard_prime' && S.aliveE.length > 0) {
                            if (S.p._wbQuakeStacks === undefined) S.p._wbQuakeStacks = 0;
                            if (S.p._wbLastEraUsed === undefined) S.p._wbLastEraUsed = false;

                            S.p._wbQuakeStacks = Math.min(S.p._wbQuakeStacks + 1, 4);

                            const isLastEra = (S.p.currentHp / S.p.maxHp) <= 0.40 && !S.p._wbLastEraUsed;
                            const forceQuake = S.p._wbQuakeStacks >= 4;
                            const quakeProc = Math.random() < 0.22;

                            if ((quakeProc || forceQuake) && target) {
                                S.p._wbQuakeStacks = 0;

                                const wbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .wbp-container`);
                                if (wbEl) {
                                    wbEl.classList.remove('wbp-ult-active');
                                    void wbEl.offsetWidth;
                                    wbEl.classList.add('wbp-ult-active');
                                    setTimeout(() => {
                                        if (wbEl) wbEl.classList.remove('wbp-ult-active');
                                    }, 1650);
                                }

                                let mainMult = 2.7;

                                // Chỉ kích hoạt một lần khi nguy cấp: "Kỷ Nguyên Hải Tặc"
                                if (isLastEra) {
                                    S.p._wbLastEraUsed = true;
                                    mainMult = 3.4;
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                }

                                // Nứt vỡ phần lớn lớp khiên, nhưng không xóa sạch hoàn toàn
                                if (target.shield > 0) {
                                    target.shield = Math.floor(target.shield * 0.40);
                                }

                                // Thiên Chấn: đòn chính
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                target.stunnedUntil = now + (isLastEra ? 1600 : 1100);

                                // Sóng địa chấn lan đến toàn bộ kẻ địch còn sống
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        let waveMult = isLastEra ? 1.35 : 1.0;

                                        if (enemy.shield > 0) {
                                            enemy.shield = Math.floor(enemy.shield * 0.70);
                                        }

                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * waveMult);
                                    }
                                });

                                // Ý chí của Râu Trắng bảo vệ băng hải tặc
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                                const lowestAlly = S.aliveP
                                    .filter(ally => ally !== S.p && ally.currentHp > 0)
                                    .reduce((lowest, ally) =>
                                        !lowest || (ally.currentHp / ally.maxHp) < (lowest.currentHp / lowest.maxHp) ?
                                        ally :
                                        lowest, null);

                                if (lowestAlly) {
                                    lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(S.p.maxHp * 0.08);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isLastEra ?
                                        "🌊ONE PIECE... LÀ CÓ THẬT!!! 🌊" :
                                        "💥 GURA GURA NO MI: THIÊN CHẤN!!! 💥";

                                    msg.style.cssText = `
                position: fixed;
                bottom: -65px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #06152d, #147eaf, #e9fbff, #147eaf, #06152d);
                color: #ffffff;
                padding: 12px 32px;
                border: 2px solid #c9f6ff;
                border-radius: 28px;
                font-weight: 900;
                font-size: 16px;
                letter-spacing: 0.5px;
                white-space: nowrap;
                z-index: 99999;
                text-shadow: 0 0 7px #003b68, 0 0 14px #54ddff;
                box-shadow: 0 0 20px #6deaff, 0 0 48px rgba(58, 186, 255, 0.85), inset 0 0 15px rgba(255,255,255,0.45);
                animation: fadeOutUp 1.7s ease-out forwards;
            `;

                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1700);
                                }
                            }
                        }
});

BattleSkills.add(3, "gojo", function (S) {
    const { now } = S;
    if (S.p.id === 'gojo') {
                            // Khởi tạo stack nếu chưa có
                            if (S.p._gojoStack === undefined) S.p._gojoStack = 0;
                            S.p._gojoStack = Math.min(3, S.p._gojoStack + 1);

                            const shouldProc = (S.p._gojoStack >= 3) || (Math.random() < 0.25);

                            if (shouldProc && S.aliveE.length > 0) {
                                S.p._gojoStack = 0;

                                // 1. Kích hoạt class animation skill
                                const gojoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gojo-hollow-container`);
                                if (gojoEl) {
                                    gojoEl.classList.remove('gojo-skill-active');
                                    void gojoEl.offsetWidth; // Force reflow
                                    gojoEl.classList.add('gojo-skill-active');
                                    setTimeout(() => {
                                        if (gojoEl) gojoEl.classList.remove('gojo-skill-active');
                                    }, 1400);
                                }

                                // 2. Sát thương AoE 300% ATK – xóa khiên địch
                                let totalDamage = 0;
                                S.aliveE.forEach(enemy => {
                                    // Xóa khiên trước khi gây sát thương
                                    enemy.shield = 0;
                                    let dmg = Math.floor(S.p.atk * S.dMult * 3.0);
                                    // Áp dụng shieldStat nếu có
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                    enemy.stunnedUntil = now + 1200; // Choáng 1.2s
                                    totalDamage += dmg;
                                });

                                // 3. Tự hồi 15% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // 4. UI Text – bùng nổ Hư Thức Tử
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💜 HƯ THỨC TỬ... TAN BIẾN ĐI NHÉ. 💜";
                                    msg.style.cssText = `
                position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(135deg, #0a0020, #6600aa, #ff00cc, #6600aa, #0a0020);
                color: #fff; padding: 14px 32px; border-radius: 12px; font-weight: 900;
                font-size: 17px; letter-spacing: 1px; text-shadow: 0 0 20px #ff66ff, 0 0 40px #aa44ff;
                box-shadow: 0 0 45px rgba(170, 68, 255, 0.9), 0 0 90px rgba(255, 0, 204, 0.5);
                border: 2px solid rgba(255, 255, 255, 0.4); z-index: 99999;
                white-space: nowrap; animation: fadeOutUp 1.3s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});

BattleSkills.add(3, "mihawk_op", function (S) {
    const { now } = S;
    if (S.p.id === 'mihawk_op') {

                            if (S.p._mihawkStacks === undefined) S.p._mihawkStacks = 0;
                            if (S.p._mihawkBaseAtk === undefined) S.p._mihawkBaseAtk = S.p.atk;

                            if (Math.random() < 0.24 && S.aliveE.length > 0) {
                                const target = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                                const isYoru = S.p._mihawkStacks >= 5 || (target.currentHp / target.maxHp) < 0.30;

                                const mhEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .mihawk-container`);
                                if (mhEl) {
                                    mhEl.classList.remove('mihawk-active-kogatana', 'mihawk-active-yoru');
                                    void mhEl.offsetWidth;
                                    mhEl.classList.add(isYoru ? 'mihawk-active-yoru' : 'mihawk-active-kogatana');
                                    setTimeout(() => {
                                        if (mhEl) mhEl.classList.remove('mihawk-active-kogatana', 'mihawk-active-yoru');
                                    }, isYoru ? 1600 : 1000);
                                }

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || target.currentHp <= 0) return;

                                    if (isYoru) {
                                        // === DẠ XOA - NHẤT KIẾM (True damage, xuyên khiên) ===
                                        target.shield = 0;
                                        let damage = Math.floor(S.p.atk * S.dMult * 5.0);
                                        target.currentHp -= Math.max(1, damage);
                                        target.stunnedUntil = now + 2000;

                                        if (target.currentHp <= 0) {
                                            S.p._mihawkStacks = 0;
                                            S.p.atk = S.p._mihawkBaseAtk;
                                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                        }

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🗡️ DẠ XOA — NHẤT KIẾM ĐOẠN SƠN HÀ! 🗡️";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #000, #3a0a0a, #ffd700, #3a0a0a, #000);
                        color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                        font-size: 15px; box-shadow: 0 0 35px #ffd700; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #ffd700; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    } else {
                                        // === KOGATANA - CHÉM KHINH MIỆT ===
                                        let damage = Math.floor(S.p.atk * S.dMult * 1.5);
                                        if (target.shield > 0) {
                                            let blocked = Math.min(target.shield, damage);
                                            target.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(target.shieldStat)));
                                        }
                                        target.currentHp -= Math.max(1, damage);

                                        S.p._mihawkStacks = Math.min(5, S.p._mihawkStacks + 1);
                                        S.p.atk = Math.floor(S.p._mihawkBaseAtk * (1 + S.p._mihawkStacks * 0.08));
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.04);

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = `🔪 Kogatana khinh miệt... [Chân Kiếm Nhãn ${S.p._mihawkStacks}/5]`;
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #333, #666, #333, #111);
                        color: #ddd; padding: 10px 24px; border-radius: 8px; font-weight: 700;
                        font-size: 13px; box-shadow: 0 0 20px #888; z-index: 99999;
                        text-shadow: 0 0 6px #000; border: 1px solid #999; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 1300);
                                        }
                                    }
                                }, isYoru ? 900 : 300);
                            }
                        }
});

BattleSkills.add(3, "sukuna_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sukuna_mythic' && Math.random() < 0.20) {
                            const isDomain = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% HP kích hoạt Lãnh Địa
                            const sknEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .skn-mythic-container`);

                            // 1. Reset và Kích hoạt CSS Animation
                            if (sknEl) {
                                sknEl.classList.remove('skn-active-cleave', 'skn-active-domain');
                                void sknEl.offsetWidth; // Force reflow
                                sknEl.classList.add(isDomain ? 'skn-active-domain' : 'skn-active-cleave');
                                setTimeout(() => {
                                    if (sknEl) sknEl.classList.remove('skn-active-cleave', 'skn-active-domain');
                                }, isDomain ? 2500 : 1200);
                            }

                            if (isDomain) {
                                // === TUYỆT KỸ: PHỤC MA NGỰ TRÁC + FUGA ===
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Phá vỡ mọi loại khiên
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK AoE hủy diệt
                                    enemy.stunnedUntil = now + 1500; // Áp lực Lãnh Địa làm choáng 1.5s

                                    // Fuga thiêu rụi (15% ATK/s trong 3s)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Phản Chuyển: Tự hồi 30% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));

                                // UI Text Lãnh Địa
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⛩️ PHỤC MA NGỰ TRÁC... KHAI (FUGA)!! 🔥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #ff4500, #8b0000, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 60px #ff4500; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #ff4500; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: BÁT (CLEAVE/DISMANTLE) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.0); // 300% ATK mục tiêu chính
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    }); // Chảy máu
                                }

                                // Chém lây sang 2 mục tiêu phụ (100% ATK)
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                otherEnemies.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // Phản Chuyển nhẹ: Tự hồi 10% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10));

                                // UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔪 BÁT! LÙI XUỐNG ĐI TẠP CHỦNG!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #220000, #8b0000, #220000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #8b0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "sung_jin_woo_e_rank", function (S) {
    const { target } = S;
    if (S.p.id === 'sung_jin_woo_e_rank') {
                            if (S.p._shadowStacks === undefined) S.p._shadowStacks = 0;

                            // Tích tầng và kích hoạt Skill (20%)
                            if (Math.random() < 0.20 && S.aliveE.length > 0) {
                                // Animation
                                const sjweEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sjw-e-container`);
                                if (sjweEl) {
                                    sjweEl.classList.remove('sjw-e-active');
                                    void sjweEl.offsetWidth;
                                    sjweEl.classList.add('sjw-e-active');
                                    setTimeout(() => {
                                        if (sjweEl) sjweEl.classList.remove('sjw-e-active');
                                    }, 800);
                                }

                                // Tích sức mạnh
                                if (S.p._shadowStacks < 5) {
                                    S.p._shadowStacks++;
                                    S.p.atk = Math.floor(S.p.atk * 1.06);
                                    let hpBonus = Math.floor(S.p.maxHp * 0.04);
                                    S.p.maxHp += hpBonus;
                                    S.p.currentHp += hpBonus;
                                }

                                // Sát thương 150% ATK
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `🗡️ Sát Ý Sinh Tồn! [+${S.p._shadowStacks}]`;
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: #111; color: #70a1ff; padding: 6px 20px; border-radius: 6px;
                font-weight: 900; font-size: 13px; box-shadow: 0 0 15px #5b55aa; z-index: 99999;
                border: 1px solid #70a1ff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1000);
                                }
                            }

                            // Khiên sinh tồn (HP < 35%)
                            if ((S.p.currentHp / S.p.maxHp) < 0.35 && !S.p._eRankShieldProc) {
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                                S.p._eRankShieldProc = true;
                            }
                        }
});

BattleSkills.add(3, "sung_jin_woo_c_rank_hunter", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sung_jin_woo_c_rank_hunter' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            if (S.p._cRankStacks === undefined) S.p._cRankStacks = 0;
                            S.p._cRankStacks++;

                            const isIgris = S.p._cRankStacks >= 4;
                            const sjwcEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sjw-c-container`);

                            // Animation
                            if (sjwcEl) {
                                sjwcEl.classList.remove('sjw-c-active-strike', 'sjw-c-active-igris');
                                void sjwcEl.offsetWidth;
                                sjwcEl.classList.add(isIgris ? 'sjw-c-active-igris' : 'sjw-c-active-strike');
                                setTimeout(() => {
                                    if (sjwcEl) sjwcEl.classList.remove('sjw-c-active-strike', 'sjw-c-active-igris');
                                }, isIgris ? 1800 : 900);
                            }

                            if (isIgris) {
                                // === GỌI IGRIS (Huyết Trảm) ===
                                S.p._cRankStacks = 0; // Reset

                                setTimeout(() => { // Delay xíu để khớp nhát chém Igris
                                    if (S.p.currentHp <= 0) return;
                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% AoE
                                            enemy.stunnedUntil = now + 1000;
                                        }
                                    });
                                }, 800);

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌑 TRỖI DẬY ĐI... IGRIS!! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #ff0000, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #8b0000; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === CHÉM THƯỜNG ===
                                S.p.atk = Math.floor(S.p.atk * 1.08);
                                let hpBonus = Math.floor(S.p.maxHp * 0.05);
                                S.p.maxHp += hpBonus;
                                S.p.currentHp += hpBonus;

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2);
                                }

                                const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `🗡️ Đột Kích Bóng Đêm! [${S.p._cRankStacks}/4]`;
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: #111; color: #70a1ff; padding: 8px 25px; border-radius: 8px;
                font-weight: 900; font-size: 14px; box-shadow: 0 0 20px #70a1ff; z-index: 99999;
                border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1000);
                                }
                            }
                        }
});

BattleSkills.add(3, "sung_jin_woo_b_rank_hunter", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sung_jin_woo_b_rank_hunter') {
                            // Khởi tạo 2 tầng Ám Ấn khi bắt đầu trận
                            if (S.p._bRankInit === undefined) {
                                S.p._darkMarks = 2;
                                S.p.atk = Math.floor(S.p.atk * 1.20); // 2 tầng * 10%
                                let hpBonus = Math.floor(S.p.maxHp * 0.12); // 2 tầng * 6%
                                S.p.maxHp += hpBonus;
                                S.p.currentHp += hpBonus;
                                S.p._bRankInit = true;
                            }

                            if (Math.random() < 0.20 && S.aliveE.length > 0) {
                                // Tích tầng Ám Ấn
                                if (S.p._darkMarks < 5) {
                                    S.p._darkMarks++;
                                    S.p.atk = Math.floor(S.p.atk * 1.10);
                                    let hpB = Math.floor(S.p.maxHp * 0.06);
                                    S.p.maxHp += hpB;
                                    S.p.currentHp += hpB;
                                }

                                const isIgris = S.p._darkMarks >= 5;
                                const sjwbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sjw-b-container`);

                                // Kích hoạt Animation CSS
                                if (sjwbEl) {
                                    sjwbEl.classList.remove('sjw-b-active-rush', 'sjw-b-active-igris');
                                    void sjwbEl.offsetWidth; // Reflow
                                    sjwbEl.classList.add(isIgris ? 'sjw-b-active-igris' : 'sjw-b-active-rush');
                                    setTimeout(() => {
                                        if (sjwbEl) sjwbEl.classList.remove('sjw-b-active-rush', 'sjw-b-active-igris');
                                    }, isIgris ? 1600 : 800);
                                }

                                if (isIgris) {
                                    // === ĐẠT 5 TẦNG: TRIỆU HỒI IGRIS ===
                                    S.p._darkMarks = 0; // Tiêu hao ấn

                                    // Delay sát thương khớp với vụ nổ trong CSS
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;
                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Phá khiên
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2); // 320% ATK AoE
                                                enemy.stunnedUntil = now + 1000; // Choáng 1s
                                            }
                                        });
                                    }, 500);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🩸 HUYẾT ẢNH TRỖI DẬY... IGRIS!! ⚔️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #110000, #8b0000, #ff0044, #8b0000, #110000);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 15px; box-shadow: 0 0 40px #ff0044; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #ff0044; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                } else {
                                    // === KỸ NĂNG THƯỜNG: ĐỘT KÍCH BÓNG TỐI ===
                                    if (target) {
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                    }
                                    const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8); // 80% ATK
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = `🗡️ Đột Kích Bóng Tối! [Ấn: ${S.p._darkMarks}/5]`;
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #0a0a1a, #281154, #0a0a1a);
                    color: #7b91ff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 20px #7b91ff; z-index: 99999;
                    border: 1px solid #fff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "terry_bogard_kof", function (S) {
    const { now, target } = S;
    if (S.p.id === 'terry_bogard_kof') {
                            if (S.p._terryHeat === undefined) S.p._terryHeat = 0;
                            S.p._terryHeat = Math.min(S.p._terryHeat + 1, 3);

                            const forcedBurst = S.p._terryHeat >= 3;
                            const procChance = forcedBurst ? 1 : 0.22;

                            if (S.aliveE.length > 0 && (forcedBurst || Math.random() < procChance)) {
                                const mainTarget = target || S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                                if (mainTarget) {
                                    const mainMult = forcedBurst ? 2.3 : 1.7;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    mainTarget.stunnedUntil = now + (forcedBurst ? 700 : 350);

                                    if (!mainTarget.burns) mainTarget.burns = [];
                                    mainTarget.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * (forcedBurst ? 0.16 : 0.10)),
                                        remaining: forcedBurst ? 3 : 2
                                    });
                                }

                                const splashTargets = S.aliveE
                                    .filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, forcedBurst ? 2 : 1);

                                splashTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * (forcedBurst ? 0.85 : 0.45));
                                    if (forcedBurst) {
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                            remaining: 2
                                        });
                                    }
                                });

                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (forcedBurst ? 0.12 : 0.08));
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * (forcedBurst ? 0.06 : 0.04)));

                                const terryEl = document.querySelector(`.fighter[data-id="terry_bogard_kof"] .terry-bogard-container`);
                                if (terryEl) {
                                    terryEl.classList.add('terry-burst');
                                    setTimeout(() => terryEl.classList.remove('terry-burst'), 850);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = forcedBurst ? "🔥 BUSTER WOLF! POWER GEYSER!! 🔥" : "⭐ TERRY: POWER CHARGE! ⭐";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 32px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg,
                    #2a0606, #7a1010, #ff6a00, #ffd54f, #ff6a00, #7a1010, #2a0606);
                color: #fff;
                padding: 10px 26px;
                border-radius: 12px;
                font-weight: 900;
                font-size: 15px;
                letter-spacing: 0.6px;
                text-shadow: 0 0 8px rgba(0,0,0,0.9), 0 0 18px rgba(255,180,90,0.75);
                box-shadow: 0 0 34px rgba(255, 120, 40, 0.72), 0 0 80px rgba(255, 70, 20, 0.28);
                border: 2px solid rgba(255, 235, 200, 0.55);
                z-index: 99999;
                white-space: nowrap;
                pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }

                                S.p._terryHeat = forcedBurst ? 0 : S.p._terryHeat;
                            }
                        }
});

BattleSkills.add(3, "cid_kagenou_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'cid_kagenou_mythic') {
                            if (S.p._cidCharge === undefined) S.p._cidCharge = 0;
                            S.p._cidCharge = Math.min(3, S.p._cidCharge + 1);

                            const isAtomic = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const procChance = isAtomic ? 1 : 0.25;

                            if ((isAtomic || S.p._cidCharge >= 3 || Math.random() < procChance) && S.aliveE.length > 0) {
                                S.p._cidCharge = 0;
                                const cidEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .cid-container`);

                                if (isAtomic) {
                                    // === I AM ATOMIC ===
                                    // 1. Kích hoạt Class Animation
                                    if (cidEl) {
                                        cidEl.classList.remove('cid-active-atomic');
                                        void cidEl.offsetWidth; // Reflow
                                        cidEl.classList.add('cid-active-atomic');
                                        setTimeout(() => {
                                            if (cidEl) cidEl.classList.remove('cid-active-atomic');
                                        }, 2500);
                                    }

                                    // 2. Tạo hiệu ứng Delay: Gây sát thương khi vụ nổ trắng xóa xuất hiện (khoảng 1.6s sau)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return; // Kiểm tra Cid còn sống không

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                let dmg = Math.floor(S.p.atk * S.dMult * 5.0); // 500% ATK Chuẩn
                                                enemy.shield = 0; // Xuyên thủng vạn vật
                                                enemy.currentHp -= dmg;
                                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                            }
                                        });

                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                        S.p.atk = Math.floor(S.p.atk * 1.30); // Tăng 30% ATK vĩnh viễn
                                    }, 1600); // Trùng với thời điểm 65% của keyframe cid-atomic-core-pause

                                    // 3. Hiệu ứng UI Text rùng rợn
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "I... AM... ATOMIC.";
                                        msg.style.cssText = `
                    position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
                    background: transparent;
                    color: #fff; padding: 10px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 22px; z-index: 99999; letter-spacing: 4px;
                    text-shadow: 0 0 10px #8a2be2, 0 0 30px #ff00ff, 0 0 50px #fff;
                    white-space: nowrap; opacity: 0; animation: fadeInOut 2.5s forwards;
                `;
                                        // Inline keyframe cho text
                                        msg.style.animation = "atomic-text-fade 2.5s cubic-bezier(0.1, 0.8, 0.2, 1) forwards";
                                        if (!document.getElementById('atomic-style')) {
                                            const style = document.createElement('style');
                                            style.id = 'atomic-style';
                                            style.innerHTML = `@keyframes atomic-text-fade { 0% { opacity:0; letter-spacing: 1px; } 50% { opacity:1; letter-spacing: 6px; color: #fff;} 65% { filter: brightness(3); transform: translateX(-50%) scale(1.5); } 100% { opacity:0; } }`;
                                            document.head.appendChild(style);
                                        }

                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }

                                } else {
                                    // === ĐÁNH THƯỜNG: BÓNG TỐI ===
                                    if (target) target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);

                                    const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌑 TRONG BÓNG TỐI, TA LÀ KẺ ĐI SĂN!";
                                        msg.style.cssText = `
                    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #4b0082, #111);
                    color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 20px #8a2be2; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #4b0082; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "gilgamesh_fgo", function (S) {
    const { now } = S;
    if (S.p.id === 'gilgamesh_fgo' && Math.random() < 0.20) {
                            const isEnumaElish = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const gilEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gilgamesh-container`);

                            // Kích hoạt class animation
                            if (gilEl) {
                                gilEl.classList.remove('gil-active-gob', 'gil-active-ea');
                                void gilEl.offsetWidth; // Reflow
                                gilEl.classList.add(isEnumaElish ? 'gil-active-ea' : 'gil-active-gob');

                                setTimeout(() => {
                                    if (gilEl) gilEl.classList.remove('gil-active-gob', 'gil-active-ea');
                                }, isEnumaElish ? 2500 : 1000);
                            }

                            if (isEnumaElish) {
                                // === TUYỆT KỸ: ENUMA ELISH ===
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Xóa sạch khiên của định
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK
                                    enemy.stunnedUntil = now + 1500; // Áp đảo 1.5s
                                });

                                // Ngạo nghễ tạo khiên cho bản thân
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);

                                // UI Text Enuma Elish
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌪️ ENUMA ELISH! NHÌN LÊN ĐI TẠP CHỦNG! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330000, #ff0000, #ffcc00, #ff0000, #330000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px #ff0000, 0 0 60px #ffcc00; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 2px solid #ffcc00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }
                            } else {
                                // === KỸ NĂNG THƯỜNG: GATE OF BABYLON ===
                                // Bắn 4 vũ khí ngẫu nhiên (100% ATK mỗi hit)
                                for (let i = 0; i < 4; i++) {
                                    const randomTarget = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                                    if (randomTarget) {
                                        randomTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                    }
                                }

                                // UI Text Gate of Babylon
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ GATE OF BABYLON! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a1a00, #b8860b, #1a1a00);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ffd700; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ffd700; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "sung_jin_woo_a_rank_hunter", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sung_jin_woo_a_rank_hunter') {
                            // Khởi tạo 3 tầng Đế Ấn khi bắt đầu trận
                            if (S.p._aRankInit === undefined) {
                                S.p.atk = Math.floor(S.p.atk * 1.36); // 3 tầng * 12%
                                let hpBonus = Math.floor(S.p.maxHp * 0.24); // 3 tầng * 8%
                                S.p.maxHp += hpBonus;
                                S.p.currentHp += hpBonus;
                                S.p._aRankInit = true;
                                S.p._ariseUsed = false;
                            }

                            const isArise = (S.p.currentHp / S.p.maxHp) <= 0.40 && !S.p._ariseUsed;
                            const procChance = isArise ? 1 : 0.24;

                            if (Math.random() < procChance && S.aliveE.length > 0) {
                                const sjwaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sjw-a-container`);

                                // Kích hoạt Animation CSS
                                if (sjwaEl) {
                                    sjwaEl.classList.remove('sjw-a-active-rush', 'sjw-a-active-arise');
                                    void sjwaEl.offsetWidth; // Reflow
                                    sjwaEl.classList.add(isArise ? 'sjw-a-active-arise' : 'sjw-a-active-rush');
                                    setTimeout(() => {
                                        if (sjwaEl) sjwaEl.classList.remove('sjw-a-active-rush', 'sjw-a-active-arise');
                                    }, isArise ? 2500 : 1000);
                                }

                                if (isArise) {
                                    // === TUYỆT KỸ: LÃNH ĐỊA TỬ THẦN (ARISE) ===
                                    S.p._ariseUsed = true;

                                    // Delay sát thương để khớp với tiếng thét Arise (sóng bùng nổ)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30)); // Hồi 30% HP

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK Chuẩn
                                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                            }
                                        });
                                    }, 600);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌌 ARISE. (HÃY TRỖI DẬY)";
                                        msg.style.cssText = `
                    position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #050212, #170a30, #5c3ce6, #170a30, #050212);
                    color: #fff; padding: 15px 40px; border-radius: 8px; font-weight: 900;
                    font-size: 20px; box-shadow: 0 0 50px #8860ff, 0 0 80px rgba(136, 96, 255, 0.5);
                    z-index: 99999; text-shadow: 0 0 15px #fff; border: 2px solid #a685ff;
                    letter-spacing: 4px; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                } else {
                                    // === KỸ NĂNG THƯỜNG: QUÂN ĐOÀN BÓNG TỐI ===
                                    let totalDmg = 0;

                                    if (target) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.6); // 260% ATK
                                        target.currentHp -= dmg;
                                        totalDmg += dmg;
                                    }

                                    const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                        enemy.currentHp -= dmg;
                                        totalDmg += dmg;
                                    });

                                    // Lifesteal chuyển hóa thành Khiên (15% sát thương gây ra)
                                    S.p.shield = (S.p.shield || 0) + Math.floor(totalDmg * 0.15);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🗡️ QUÂN ĐOÀN BÓNG TỐI! CÀN QUÉT!";
                                        msg.style.cssText = `
                    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #0a0515, #281154, #0a0515);
                    color: #e0d4ff; padding: 10px 30px; border-radius: 20px; font-weight: 900;
                    font-size: 15px; box-shadow: 0 0 25px #8860ff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #8860ff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "chi_hai_mui", function (S) {
    const { now, target } = S;
    if (S.p.id === 'chi_hai_mui' && Math.random() < 0.30) {
                            // 1. Kích hoạt chuỗi hoạt ảnh
                            const haiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hai-mui-container`);
                            if (haiEl) {
                                haiEl.classList.remove('hm-active');
                                void haiEl.offsetWidth; // Force reflow
                                haiEl.classList.add('hm-active');
                                setTimeout(() => {
                                    if (haiEl) haiEl.classList.remove('hm-active');
                                }, 1400);
                            }

                            // 2. Sát thương mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5);
                                target.stunnedUntil = now + 1200;
                            }

                            // 3. Sát thương lan cho 2 kẻ địch khác
                            const extraTargets = S.aliveE
                                .filter(e => e !== target && e.currentHp > 0)
                                .sort(() => 0.5 - Math.random())
                                .slice(0, 2);
                            extraTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                            });

                            // 4. Bảo hộ toàn đội – Khiên khí 20% HP tối đa
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                }
                            });

                            // 5. Hiệu ứng Text UI bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ TAO LA GOKU – BẢN NĂNG VÔ CỰC!! 🌪️";
                                msg.style.cssText = `
            position: fixed; bottom: 38px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(135deg, #0f172a, #1e3a8a, #38bdf8, #e2e8f0);
            color: #fff; padding: 12px 32px; border-radius: 40px;
            font-weight: 900; font-size: 16px; letter-spacing: 1px;
            box-shadow: 0 0 30px #38bdf8, 0 0 60px rgba(56,189,248,0.5);
            text-shadow: 0 0 8px #000;
            border: 2px solid rgba(255,255,255,0.6);
            white-space: nowrap; z-index: 99999;
            animation: fadeOutUp 1.5s ease-out forwards;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "levi_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'levi_mythic' && Math.random() < 0.22) {

                            // 1. Kích hoạt chuỗi hoạt ảnh Action CSS
                            const leviEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .levi-v2-container`);
                            if (leviEl) {
                                leviEl.classList.remove('levi-active');
                                void leviEl.offsetWidth; // Reflow
                                leviEl.classList.add('levi-active');
                                setTimeout(() => {
                                    if (leviEl) leviEl.classList.remove('levi-active');
                                }, 1500);
                            }

                            // 2. Synergy Huyết Thống Ackerman (Mikasa)
                            const mikasa = S.aliveP.find(ally => ally.id === 'mikasa_mythic' && ally.currentHp > 0);
                            const hasAckermanBuff = mikasa !== undefined;

                            if (hasAckermanBuff && !S.p._ackermanBuffed) {
                                S.p.atk = Math.floor(S.p.atk * 1.15);
                                mikasa.atk = Math.floor(mikasa.atk * 1.15);
                                S.p._ackermanBuffed = true; // Chỉ buff vĩnh viễn 1 lần
                            }

                            // 3. Xử lý sát thương & Kết liễu
                            const executeThreshold = 0.30; // Dưới 30% máu

                            if (target) {
                                let baseDmg = Math.floor(S.p.atk * S.dMult * 3.2); // Sát thương cơ bản 320%
                                target.currentHp -= baseDmg;
                                target.stunnedUntil = now + 800; // Cứng người do bị chém

                                // Kiểm tra Trảm Sát (Execute)
                                if (target.currentHp > 0 && (target.currentHp / target.maxHp) <= executeThreshold) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 6.0); // Bồi thêm 600% sát thương chuẩn
                                }

                                // Chảy máu
                                if (!target.burns) target.burns = [];
                                target.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 2
                                });
                            }

                            // Sát thương lan (150% ATK) lên 2 mục tiêu phụ
                            const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                            extraTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);

                                // Execute lan
                                if (enemy.currentHp > 0 && (enemy.currentHp / enemy.maxHp) <= executeThreshold) {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 6.0);
                                }

                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 2
                                });
                            });

                            // 4. Nhận Khiên Sinh Tồn
                            let shieldBase = hasAckermanBuff ? 0.25 : 0.20;
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * shieldBase);
                            if (mikasa) mikasa.shield = (mikasa.shield || 0) + Math.floor(mikasa.maxHp * 0.15);

                            // 5. Hiệu ứng Text UI đập vào mắt người chơi
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hasAckermanBuff ? "⚔️ BẢN NĂNG ACKERMAN: TRẢM SÁT! 🩸" : "🌪️ THẦN TỐC TRẢM: HỒI THIÊN XOÁY! ⚔️";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #0d2b22, #b8daff, #ffffff, #8b0000);
            color: #000; padding: 12px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px rgba(136, 204, 255, 0.8); z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #8b0000; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "sakura_byakugou_mythic", function (S) {
    if (S.p.id === 'sakura_byakugou_mythic' && Math.random() < 0.22) {
                            // 1. Kích hoạt class animation
                            const sakuraEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sakura-byakugou-container`);
                            if (sakuraEl) {
                                sakuraEl.classList.remove('sakura-byakugou-active');
                                void sakuraEl.offsetWidth; // Force reflow
                                sakuraEl.classList.add('sakura-byakugou-active');
                                setTimeout(() => {
                                    if (sakuraEl) sakuraEl.classList.remove('sakura-byakugou-active');
                                }, 1200);
                            }

                            // 2. Kiểm tra có khiên để tăng hiệu quả
                            const hasShield = S.p.shield > 0;
                            const dmgMult = hasShield ? 1.2 : 1.0; // +20% nếu có khiên
                            const healMult = hasShield ? 1.2 : 1.0;

                            // 3. Sát thương nổ AoE (280% * dmgMult)
                            S.aliveE.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * 2.8 * dmgMult);
                                // Xử lý khiên địch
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

                            // 4. Hồi phục 25% HP tối đa cho toàn đội (nhân hệ số)
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    let healAmount = Math.floor(ally.maxHp * 0.25 * healMult);
                                    ally.currentHp = Math.min(ally.maxHp, ally.currentHp + healAmount);
                                }
                            });

                            // 5. Sakura nhận khiên 20% HP tối đa
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                            // 6. Buff ATK 30% trong 2 lượt (sẽ tự giảm vào đầu lượt tiếp theo nếu cần)
                            if (S.p._byakugouBuff === undefined) S.p._byakugouBuff = 0;
                            S.p._byakugouBuff = 2;
                            S.p.atk = Math.floor(S.p.atk * 1.30);

                            // 7. Hiệu ứng UI Text
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "💖 ẤN BYAKUGŌ GIẢI PHÓNG! CHAKRA BÙNG NỔ! 🌸";
                                msg.style.cssText = `
            position: fixed;
            bottom: -55px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #ff69b4, #ffd0e8, #98fb98, #ff69b4);
            color: #4a0033;
            padding: 14px 32px;
            border-radius: 50px;
            font-weight: 900;
            font-size: 16px;
            letter-spacing: 1px;
            text-shadow: 0 0 10px #fff;
            box-shadow: 0 0 40px #ff69b4, 0 0 80px rgba(152, 251, 152, 0.6);
            border: 2px solid #fff;
            z-index: 99999;
            white-space: nowrap;
            animation: fadeOutUp 1.5s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(3, "midnon2", function (S) {
    const { now, target } = S;
    if (S.p.id === 'midnon2' && Math.random() < 0.22) {
                            const isSmite = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% bật Ultimate
                            const phainonEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .phainon-v2-container`);

                            // 1. Kích hoạt Animation CSS
                            if (phainonEl) {
                                phainonEl.classList.remove('pn-active-slash', 'pn-active-smite');
                                void phainonEl.offsetWidth; // Force reflow
                                phainonEl.classList.add(isSmite ? 'pn-active-smite' : 'pn-active-slash');
                                setTimeout(() => {
                                    if (phainonEl) phainonEl.classList.remove('pn-active-slash', 'pn-active-smite');
                                }, isSmite ? 2000 : 1200);
                            }

                            if (isSmite) {
                                // === TUYỆT KỸ: THÁNH TÍCH PHÁN QUYẾT ===
                                // Sát thương siêu mạnh mục tiêu chính
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s
                                }

                                // Sát thương lan (150% ATK)
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                otherEnemies.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                });

                                // Ánh sáng Thanh Tẩy: Xóa Thiêu Đốt và buff Khiên (15% HP) cho toàn đội
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        if (ally.burns) ally.burns = []; // Xóa debuff cháy
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                    }
                                });

                                // UI Text Tuyệt Kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚖️ THÁNH TÍCH PHÁN QUYẾT!! ÁNH SÁNG SẼ XÓA SẠCH MỌI THỨ! ✨";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #b8860b, #ffd700, #ffffff, #ffd700, #b8860b);
                color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px #ffd700, 0 0 80px #ffffff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: LƯỠI KIẾM QUANG MINH ===
                                // Chém 3 mục tiêu ngẫu nhiên (180% ATK)
                                const slashTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                                slashTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8);
                                });

                                // UI Text Chiêu Thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ LƯỠI KIẾM QUANG MINH! 💫";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a1a00, #ffd700, #1a1a00);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ffd700; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "gojfwfeww", function (S) {
    const { now, target } = S;
    if (S.p.id === 'gojfwfeww' && Math.random() < 0.22 && S.aliveE.length > 0) {
        const hasGeto = S.aliveP.some(ally => ally.id === 'geto_suguru' && ally.currentHp > 0);
        const mainMult = hasGeto ? 2.05 : 1.75;
        const splashMult = hasGeto ? 0.75 : 0.60;
        const shieldMult = hasGeto ? 0.35 : 0.28;
        const stunMs = hasGeto ? 850 : 650;

        // Chuẩn bị -> thi triển -> kết thúc: toàn bộ chuỗi nằm trong CSS (.gbx-active, 1.3s); sát thương tính ngay ở JS
        const gojoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .gojo-blue-remake`);
        if (gojoEl) {
            gojoEl.classList.remove('gbx-active');
            void gojoEl.offsetWidth;
            gojoEl.classList.add('gbx-active');
            setTimeout(() => gojoEl.classList.remove('gbx-active'), 1400);
        }

        if (target) {
            target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
            target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + stunMs);
        }

        const extraTargets = S.aliveE
            .filter(e => e.currentHp > 0 && e !== target)
            .sort(() => 0.5 - Math.random())
            .slice(0, 2);

        extraTargets.forEach(enemy => {
            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 350);
        });

        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * shieldMult);

        if (hasGeto && S.p.currentHp < S.p.maxHp * 0.65) {
            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.06));
        }

        // FX lên mục tiêu: xoáy Ao + tia kéo kẻ địch phụ về tâm (lớp fixed trong body)
        try {
            const center = (id) => {
                const el = id != null ? document.querySelector(`.fighter[data-id="${id}"]`) : null;
                if (!el) return null;
                const r = el.getBoundingClientRect();
                return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            };
            const c0 = target ? center(target.id) : null;
            if (c0) {
                const layer = document.createElement('div');
                layer.className = 'gbx-fx-layer';
                const mk = (cls, x, y) => { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; layer.appendChild(d); return d; };
                mk('gbx-fx-vortex', c0.x, c0.y).style.animationDelay = '.35s';
                mk('gbx-fx-core', c0.x, c0.y).style.animationDelay = '.35s';
                extraTargets.forEach((e, i) => {
                    const c = center(e.id);
                    if (!c) return;
                    const dx = c0.x - c.x, dy = c0.y - c.y;
                    const ln = mk('gbx-fx-pull', c.x, c.y);
                    ln.style.width = Math.hypot(dx, dy) + 'px';
                    ln.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
                    ln.style.animationDelay = (0.38 + i * 0.08) + 's';
                });
                document.body.appendChild(layer);
                setTimeout(() => layer.remove(), 1600);
            }
        } catch (err) { /* FX không được làm hỏng trận */ }

        // #battle-title bị 21-nikke-game.css ẩn → nếu ẩn thì gắn vào #modal-battle/body (fixed theo viewport)
        let gbxHost = document.getElementById('battle-title');
        if (gbxHost && getComputedStyle(gbxHost).display === 'none') gbxHost = document.getElementById('modal-battle') || document.body;
        if (gbxHost) {
            const msg = document.createElement('div');
            msg.className = 'gbx-skill-text' + (hasGeto ? ' duo' : '');
            msg.innerText = hasGeto ? "🌀 BLUE VORTEX: THE STRONGEST DUO!" : "🔵 CỰC CHI PHIÊN: BLUE!";
            gbxHost.appendChild(msg);
            setTimeout(() => msg.remove(), 1800);
        }
    }
});

BattleSkills.add(3, "conan_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'conan_mythic' && Math.random() < 0.20) {
                            // 1. Kích hoạt Animation CSS
                            const conanEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .conan-mythic-container`);
                            if (conanEl) {
                                conanEl.classList.remove('conan-active-skill');
                                void conanEl.offsetWidth; // Force reflow
                                conanEl.classList.add('conan-active-skill');
                                setTimeout(() => {
                                    if (conanEl) conanEl.classList.remove('conan-active-skill');
                                }, 1800);
                            }

                            if (target) {
                                // 2. Đồng Hồ Gây Mê: Khóa mục tiêu chính
                                target.stunnedUntil = now + 2500;

                                // 3. Giày Tăng Lực: Sút bóng diện rộng
                                S.aliveE.forEach(enemy => {
                                    // Sát thương = 300% ATK + 15% HP tối đa của địch (Trọng kích)
                                    let logicDamage = Math.floor((S.p.atk * S.dMult * 3.0) + (enemy.maxHp * 0.15));

                                    // Xử lý khiên
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, logicDamage);
                                        enemy.shield -= blocked;
                                        logicDamage -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        logicDamage = Math.floor(logicDamage * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }

                                    enemy.currentHp -= Math.max(1, logicDamage);

                                    // 4. Suy luận tìm điểm yếu: Phá giáp (Giảm 20% ATK của quái trúng đòn)
                                    enemy.atk = Math.floor(enemy.atk * 0.8);
                                });

                                // 5. Hiệu ứng UI Text đặc trưng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚽ SỰ THẬT CHỈ CÓ MỘT! ĐỠ LẤY NÀY! 👓";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001144, #0088ff, #00ffff, #0088ff, #001144);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #00ffff, 0 0 50px #0088ff; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #00ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }
                        }
});

BattleSkills.add(3, "kaito_kid_mythic", function (S) {
    if (S.p.id === 'kaito_kid_mythic' && Math.random() < 0.20) {
                            // 1. Kích hoạt Animation CSS
                            const kidEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kaito-kid-container`);
                            if (kidEl) {
                                kidEl.classList.remove('kid-active-skill');
                                void kidEl.offsetWidth; // Force reflow
                                kidEl.classList.add('kid-active-skill');
                                setTimeout(() => {
                                    if (kidEl) kidEl.classList.remove('kid-active-skill');
                                }, 2000);
                            }

                            let hasConan = S.aliveP.find(ally => ally.id === 'conan_mythic' && ally.currentHp > 0);
                            let totalStolenAtk = 0;

                            // 2. Phóng bão bài tây AoE (180% ATK) và trộm ATK
                            S.aliveE.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * 1.8);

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

                                // Trộm 15% ATK hiện tại của quái
                                let stolen = Math.floor(enemy.atk * 0.15);
                                enemy.atk -= stolen;
                                totalStolenAtk += stolen;
                            });

                            // Cộng vĩnh viễn ATK cho Kid trong trận này
                            S.p.atk += totalStolenAtk;

                            // 3. Xử lý Synergy với Conan
                            if (hasConan) {
                                // Hồi 25% HP cho cả hai
                                let healKid = Math.floor(S.p.maxHp * 0.25);
                                let healConan = Math.floor(hasConan.maxHp * 0.25);

                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + healKid);
                                hasConan.currentHp = Math.min(hasConan.maxHp, hasConan.currentHp + healConan);

                                // Bom mù: Giảm cực mạnh sát thương địch (50%)
                                S.aliveE.forEach(enemy => {
                                    enemy.atk = Math.floor(enemy.atk * 0.5);
                                });

                                // UI Thông báo Synergy
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🎩 CHÀO MỪNG ĐẾN VỚI MÀN ẢO THUẬT! 🕊️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ffffff, #87ceeb, #0044aa, #87ceeb, #ffffff);
                color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px #87ceeb, 0 0 60px #ffffff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #0044aa; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // UI Thông báo Kid cướp thành công
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `🃏 IT'S SHOWTIME! (Đã trộm +${totalStolenAtk} ATK) 💎`;
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #444, #111);
                color: #fff; padding: 10px 25px; border-radius: 30px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #fff; z-index: 99999;
                border: 1px solid #87ceeb; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }
                        }
});

BattleSkills.add(3, "acheron", function (S) {
    const { now, target } = S;
    if (S.p.id === 'acheron' && Math.random() < 0.22) { // 22% Tỷ lệ kích hoạt hành động
                            // 1. Khởi tạo tầng Tàn Mộng
                            if (S.p._slashedDreams === undefined) S.p._slashedDreams = 0;

                            // Tích 1 tầng mỗi lần xuất chiêu
                            S.p._slashedDreams++;

                            const isUltimate = S.p._slashedDreams >= 3 || (S.p.currentHp / S.p.maxHp) <= 0.35;
                            const achEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ach-v2-container`);

                            // 2. Kích hoạt Animation CSS
                            if (achEl) {
                                achEl.classList.remove('ach-active-skill', 'ach-active-ult');
                                void achEl.offsetWidth; // Force reflow
                                achEl.classList.add(isUltimate ? 'ach-active-ult' : 'ach-active-skill');
                                setTimeout(() => {
                                    if (achEl) achEl.classList.remove('ach-active-skill', 'ach-active-ult');
                                }, isUltimate ? 2500 : 800);
                            }

                            if (isUltimate) {
                                // === TUYỆT KỸ: ĐỘA NHẬP HƯ VÔ ===
                                S.p._slashedDreams = 0; // Reset tầng

                                // Hủy diệt toàn sân
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Bỏ qua / Xóa sạch Khiên
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Sát thương chuẩn
                                    enemy.stunnedUntil = now + 1500; // Ngưng đọng thời gian 1.5s

                                    // Debuff: Giảm 20% ATK của quái
                                    enemy.atk = Math.floor(enemy.atk * 0.80);
                                });

                                // Tự tạo khiên Hư Vô siêu dày
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                // Hiệu ứng UI Text Tuyệt Kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🥀 TÀN MỘNG KHẤP HUYẾT...ĐỌA NHẬP HƯ VÔ! 🥀";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #dc143c, #8a2be2, #dc143c, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #dc143c, 0 0 60px #8a2be2; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }
                            } else {
                                // === CHIÊU THƯỜNG: VUNG KIẾM ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK
                                }

                                // Hiệu ứng UI Text Tích Tầng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `⚔️ Trảm! (Tàn Mộng: ${S.p._slashedDreams}/3) 🩸`;
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #4b0082, #1a0000);
                color: #ffcccc; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #8a2be2; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #dc143c; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "sasuke_ems", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sasuke_ems' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const itachi = S.aliveP.find(ally => ally.id === 'itachi_akatsuki' && ally.currentHp > 0);
                            const isCombo = itachi !== undefined;
                            const sasEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sasuke-ems-container`);

                            // 1. Kích hoạt Animation CSS
                            if (sasEl) {
                                sasEl.classList.remove('sasuke-active-arrow', 'sasuke-active-combo');
                                void sasEl.offsetWidth; // Force reflow
                                sasEl.classList.add(isCombo ? 'sasuke-active-combo' : 'sasuke-active-arrow');
                                setTimeout(() => {
                                    if (sasEl) sasEl.classList.remove('sasuke-active-arrow', 'sasuke-active-combo');
                                }, 1800);
                            }

                            if (isCombo) {
                                // === COMBO VỚI ITACHI (Susanoo Chidori + Hắc Viêm) ===
                                if (target) {
                                    target.shield = 0; // Phá sạch khiên
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK
                                    target.stunnedUntil = now + 1200; // Choáng điện 1.2s
                                }

                                // Sát thương lan
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                    }
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Hồi 25% HP cho cả hai anh em
                                let healAmount = Math.floor(S.p.maxHp * 0.25);
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + healAmount);
                                itachi.currentHp = Math.min(itachi.maxHp, itachi.currentHp + Math.floor(itachi.maxHp * 0.25));

                                // UI Text bùng nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ CHIDORI HẮC VIÊM! KẾT THÚC ĐI NII-SAN! 🔥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #00bfff, #8a2be2, #000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #00bfff, 0 0 60px #8a2be2; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }

                            } else {
                                // === CHIÊU THƯỜNG (Kagutsuchi Arrow) ===
                                const arrowTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                arrowTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.6); // 260% ATK

                                    // Thiêu đốt Hắc Viêm
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🏹 VIÊM LÔI THẦN: KAGUTSUCHI! 🔥";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8a2be2, #111);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 30px #8a2be2; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});
