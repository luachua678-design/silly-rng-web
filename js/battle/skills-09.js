/* =====================================================================
   Kỹ năng chiến đấu — phần 09/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: deepseek_ai, zpowjj, madara_founder, kakashi_double_ms, kim_cham_sai, rimuru_human, zhongli_mythic, raiden_mythic, naruto_kurama_link, rengoku_mythic, benimaru_flame_lord, kdash_kof, amber_genshin, kyo_kusanagi, quan_vu_omg3q, sasuke_hebi, naruto_shippuden, raikage_4th, tanjiro_mythic
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "deepseek_ai", function (S) {
    const { target } = S;
    if (S.p.id === 'deepseek_ai' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const dsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .deepseek-container`);
                            if (dsEl) {
                                dsEl.classList.remove('deepseek-active');
                                void dsEl.offsetWidth; // Reflow
                                dsEl.classList.add('deepseek-active');
                                setTimeout(() => {
                                    if (dsEl) dsEl.classList.remove('deepseek-active');
                                }, 1600);
                            }

                            // 2. Tách Clone (Dùng logic tạo clone có sẵn nhưng cải tiến)
                            if (!S.p.clones) S.p.clones = [];
                            if (S.p.clones.length < 2) {
                                const clone = {
                                    ...S.p,
                                    id: S.p.id + '_clone_' + Date.now(),
                                    name: "DeepClone",
                                    atk: Math.floor(S.p.atk * 1.0), // Kế thừa 100% ATK
                                    maxHp: 1,
                                    currentHp: 1,
                                    isClone: true,
                                    lifeLeft: 2
                                };
                                S.p.clones.push(clone);
                                S.aliveP.push(clone); // Đưa vào mảng đồng minh

                                // Clone lập tức đấm bồi mục tiêu chính
                                if (target) {
                                    target.currentHp -= Math.floor(clone.atk * S.dMult * 1.5); // Bồi thêm 150%
                                }
                            }

                            // 3. Sát thương Sóng Dữ Liệu (AoE)
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                            });

                            // 4. Bọc Khiên Thuật Toán cho toàn đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                }
                            });

                            // 5. Hiệu ứng UI Text Code
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌐 DEEP SYNTHESIS: INITIALIZING CLONE... 🌐";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #001122, #0088ff, #00ffff, #0088ff, #001122);
            color: #fff; padding: 12px 30px; border-radius: 6px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #00aaff, 0 0 50px #00ffff; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 1px solid #00ffff; white-space: nowrap; font-family: monospace;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "zpowjj", function (S) {
    const { now, target } = S;
    if (S.p.id === 'zpowjj' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt hoạt ảnh CSS
                            const znEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zn-container`);
                            if (znEl) {
                                znEl.classList.remove('zn-active');
                                void znEl.offsetWidth; // Force reflow
                                znEl.classList.add('zn-active');
                                setTimeout(() => {
                                    if (znEl) znEl.classList.remove('zn-active');
                                }, 1400);
                            }

                            // 2. Sát thương lên mục tiêu chính (280% ATK + Choáng)
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);
                                target.stunnedUntil = now + 1200; // Choáng 1.2s

                                if (!target.burns) target.burns = [];
                                target.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 3
                                });
                            }

                            // 3. Sát thương lan lên 2 mục tiêu phụ (150% ATK)
                            const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                            otherEnemies.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);

                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 3
                                });
                            });

                            // 4. Hồi phục và tạo Khiên do sự gắn kết
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                            // 5. Hiệu ứng UI Text bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ HỎA LÔI THẦN: BỘC HUYẾT TRẢM! 🩸";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #ffcc00, #fff, #ff0044, #111);
            color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 35px #ffae00, 0 0 50px #ff0044; z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "madara_founder", function (S) {
    if (S.p.id === 'madara_founder' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt hoạt ảnh CSS
                            const mfEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .madara-founder-container`);
                            if (mfEl) {
                                mfEl.classList.remove('madara-founder-active');
                                void mfEl.offsetWidth; // Force reflow
                                mfEl.classList.add('madara-founder-active');
                                setTimeout(() => {
                                    if (mfEl) mfEl.classList.remove('madara-founder-active');
                                }, 1800);
                            }

                            // 2. Tạo khiên Uchiha Phản Hoàn bằng 25% HP tối đa cho bản thân
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                            // 3. Phun biển lửa: Sát thương AoE khủng khiếp lên TOÀN BỘ kẻ địch
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.20); // 320% ATK

                                // Thiêu Đốt
                                if (!enemy.burns) enemy.burns = [];
                                let burnDmg = Math.floor(S.p.atk * S.dMult * 0.15); // 15% ATK mỗi giây
                                enemy.burns.push({
                                    damage: burnDmg,
                                    remaining: 3
                                }); // Cháy 3s
                            });

                            // 4. Hiệu ứng Text UI bùng nổ cực ngầu
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🔥 HÀO HỎA DIỆT KHƯỚC! NGƯƠI CŨNG MUỐN KHIÊU VŨ SAO? 🛡️";
                                msg.style.cssText = `
            position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); 
            background: linear-gradient(90deg, #4a0000, #ff4500, #ff0000, #4a0000);
            color: #fff; padding: 10px 28px; border-radius: 12px;
            font-weight: 900; font-size: 15px; z-index: 99999; 
            box-shadow: 0 0 35px #ff4500, 0 0 60px #8b0000;
            text-shadow: 0 0 8px #000; border: 2px solid #ffaa00; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(3, "kakashi_double_ms", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kakashi_double_ms' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const kdmsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kakashi-double-ms-container`);
                            if (kdmsEl) {
                                kdmsEl.classList.remove('kdms-skill-active');
                                void kdmsEl.offsetWidth; // Force reflow
                                kdmsEl.classList.add('kdms-skill-active');
                                setTimeout(() => {
                                    if (kdmsEl) kdmsEl.classList.remove('kdms-skill-active');
                                }, 1600);
                            }

                            // 2. Kamui Raikiri - Bỏ qua khiên
                            const mainTarget = target || S.aliveE[0];
                            if (mainTarget) {
                                mainTarget.shield = 0; // Xóa sạch khiên của mục tiêu chính
                                mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2); // Sát thương chuẩn 320%
                                mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                            }

                            // 3. Kamui Shuriken xé rách 2 mục tiêu phụ
                            const extraPool = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                            extraPool.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 2
                                }); // Kamui Rift 12%/s
                            });

                            // 4. Susanoo Defense / Hồi phục
                            if (S.p.currentHp / S.p.maxHp >= 0.6) {
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                            } else {
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                            }

                            // 5. Hiệu ứng UI Text bùng nổ thực tại
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌌 SUSANOO! KAMUI RAIKIRI!! 🌌";
                                msg.style.cssText = `
            position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #000, #4488ff, #7ad7ff, #000);
            color: #fff; padding: 12px 30px; border-radius: 12px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 40px #4488ff, 0 0 80px #000; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #7ad7ff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2000);
                            }
                        }
});

BattleSkills.add(3, "kim_cham_sai", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kim_cham_sai') {
                            if (S.p._kcAttackCount === undefined) S.p._kcAttackCount = 0;
                            S.p._kcAttackCount++;

                            if (S.p._kcAttackCount >= 5 || Math.random() < 0.30) {
                                S.p._kcAttackCount = 0; // Reset số đếm

                                let roll = Math.random();
                                const kcEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kim-cham-container`);

                                if (roll < 0.36) {
                                    // 36%: Vẽ Bản Sao Âm Dương (Tạo khiên khổng lồ thay cho miễn thương)
                                    if (kcEl) {
                                        kcEl.classList.remove('kc-active-clone', 'kc-active-team', 'kc-active-fail');
                                        void kcEl.offsetWidth;
                                        kcEl.classList.add('kc-active-clone');
                                        setTimeout(() => {
                                            if (kcEl) kcEl.classList.remove('kc-active-clone');
                                        }, 1200);
                                    }

                                    const aliveAllies = S.aliveP.filter(a => a.currentHp > 0);
                                    if (aliveAllies.length > 0) {
                                        const targetAlly = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
                                        targetAlly.shield = (targetAlly.shield || 0) + 999;

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "☯️Ta đẹp như vậy,không tự họa thân thì phí phạm quá";
                                            msg.style.cssText = `
                        position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%); 
                        background: linear-gradient(90deg, #222, #fff, #222); color: #000; 
                        padding: 10px 25px; border-radius: 8px; font-weight: 900; font-size: 15px; 
                        box-shadow: 0 0 20px #fff; z-index: 99999; text-shadow: 0 0 5px #fff; 
                        border: 2px solid #000; white-space: nowrap; animation: fadeOutUp 1.5s ease-out forwards;
                    `;
                                            document.getElementById('battle-title').appendChild(msg);
                                            setTimeout(() => msg.remove(), 1500);
                                        }
                                    }

                                } else if (roll < 0.63) {
                                    // 27%: Vẽ Vòng Âm Dương (+500 Giáp toàn team)
                                    if (kcEl) {
                                        kcEl.classList.remove('kc-active-clone', 'kc-active-team', 'kc-active-fail');
                                        void kcEl.offsetWidth;
                                        kcEl.classList.add('kc-active-team');
                                        setTimeout(() => {
                                            if (kcEl) kcEl.classList.remove('kc-active-team');
                                        }, 1500);
                                    }

                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) ally.shield = (ally.shield || 0) + 500;
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌀 TRẬN ĐỒ ÂM DƯƠNG!";
                                        msg.style.cssText = `
                    position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%); 
                    background: linear-gradient(90deg, #fff, #000, #fff); color: #000; 
                    padding: 10px 25px; border-radius: 20px; font-weight: 900; font-size: 14px; 
                    box-shadow: 0 0 20px #fff; z-index: 99999; border: 1px solid #000; 
                    white-space: nowrap; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.getElementById('battle-title').appendChild(msg);
                                        setTimeout(() => msg.remove(), 1500);
                                    }

                                } else {
                                    // 37%: Vẽ hỏng, ném Tiên Hạc nổ
                                    if (kcEl) {
                                        kcEl.classList.remove('kc-active-clone', 'kc-active-team', 'kc-active-fail');
                                        void kcEl.offsetWidth;
                                        kcEl.classList.add('kc-active-fail');
                                        setTimeout(() => {
                                            if (kcEl) kcEl.classList.remove('kc-active-fail');
                                        }, 1200);
                                    }

                                    // Đợi hạc rơi xuống mới nổ sát thương
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;
                                        const mainTarget = target || S.aliveE[0];
                                        if (mainTarget) {
                                            mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5);
                                            mainTarget.stunnedUntil = now + 1500;
                                        }

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💥 VẼ HỎNG MẤT RỒI !TẠI LŨ CÁC NGƯƠI ĐẤY!! 💥";
                                            msg.style.cssText = `
                        position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%); 
                        background: linear-gradient(90deg, #000, #333, #000); color: #fff; 
                        padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 15px; 
                        box-shadow: 0 0 30px #000, 0 0 40px #fff; z-index: 99999; 
                        border: 2px solid #fff; white-space: nowrap; animation: fadeOutUp 1.5s ease-out forwards;
                    `;
                                            document.getElementById('battle-title').appendChild(msg);
                                            setTimeout(() => msg.remove(), 1500);
                                        }
                                    }, 500);
                                }
                            } else {
                                // Đánh thường
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                }
                            }
                        }
});

BattleSkills.add(3, "rimuru_human", function (S) {
    const { now, target } = S;
    if (S.p.id === 'rimuru_human' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isMegiddo = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const rimuruEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rimuru-human-container`);

                            if (rimuruEl) {
                                rimuruEl.classList.remove('rimuru-active-beelzebub', 'rimuru-active-megiddo');
                                void rimuruEl.offsetWidth; // Reflow
                                rimuruEl.classList.add(isMegiddo ? 'rimuru-active-megiddo' : 'rimuru-active-beelzebub');
                                setTimeout(() => {
                                    if (rimuruEl) rimuruEl.classList.remove('rimuru-active-beelzebub', 'rimuru-active-megiddo');
                                }, isMegiddo ? 2000 : 1200);
                            }

                            if (isMegiddo) {
                                // === MEGIDDO (Thần Nộ) ===
                                // Sát thương delay 1.3s để khớp với lúc tia laser bắn xuống
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Xuyên khiên
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK AoE
                                            enemy.stunnedUntil = now + 1000; // Choáng 1s
                                        }
                                    });
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                }, 1300);

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💧 CƠN THỊNH NỘ CỦA MA VƯƠNG: MEGIDDO! ☄️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001133, #0055ff, #00ffff, #0055ff, #001133);
                color: #fff; padding: 12px 30px; border-radius: 20px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #00ffff, 0 0 50px #0055ff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }

                            } else {
                                // === BEELZEBUB (Bạo Thực Vương) ===
                                if (target) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.5);
                                    target.currentHp -= dmg;
                                    // Hồi máu 60% sát thương
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(dmg * 0.60));
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌀 BẠO THỰC VƯƠNG: BEELZEBUB! 🌀";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #001144, #000);
                color: #00ffff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #0055ff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #0055ff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "zhongli_mythic", function (S) {
    const { now } = S;
    if (S.p.id === 'zhongli_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const zlEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zhongli-container`);
                            if (zlEl) {
                                zlEl.classList.remove('zl-active');
                                void zlEl.offsetWidth; // Force reflow
                                zlEl.classList.add('zl-active');
                                setTimeout(() => {
                                    if (zlEl) zlEl.classList.remove('zl-active');
                                }, 2000);
                            }

                            // 2. Delay sát thương để khớp với lúc Thiên Tinh chạm đất (khoảng 800ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Nếu Zhongli chết trước khi đá rơi thì hủy

                                // Gây 350% ATK sát thương AoE toàn bộ địch và Hóa Thạch (Choáng 1.5s)
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 3.5);

                                        // Trừ khiên địch nếu có
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, dmg);
                                            enemy.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1500; // Hóa Thạch
                                    }
                                });

                                // Bọc Ngọc Chương Hộ Khiên cho TOÀN ĐỘI (25% HP tối đa của Zhongli)
                                const shieldAmount = Math.floor(S.p.maxHp * 0.25);
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + shieldAmount;
                                    }
                                });

                                // 3. UI Text Thiên Tinh
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "☄️ THIÊN TINH... RƠI XUỐNG! 🛡️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b4513, #f1c40f, #8b4513, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #f1c40f, 0 0 60px #e67e22; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }, 800); // 800ms delay khớp CSS keyframe
                        }
});

BattleSkills.add(3, "raiden_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'raiden_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const rsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .raiden-container`);
                            if (rsEl) {
                                rsEl.classList.remove('raiden-active');
                                void rsEl.offsetWidth; // Force reflow
                                rsEl.classList.add('raiden-active');
                                setTimeout(() => {
                                    if (rsEl) rsEl.classList.remove('raiden-active');
                                }, 2000);
                            }

                            // 2. Delay sát thương để khớp lúc rút kiếm chém (khoảng 800ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;

                                // Xác định mục tiêu chính
                                const mainTarget = target || S.aliveE[0];

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        // Xóa bỏ hoàn toàn khiên bảo vệ
                                        enemy.shield = 0;

                                        // Tính sát thương: 420% cho mục tiêu chính, 180% cho mục tiêu phụ
                                        let mult = (enemy === mainTarget) ? 4.2 : 1.8;
                                        let dmg = Math.floor(S.p.atk * S.dMult * mult);

                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, dmg);
                                        enemy.stunnedUntil = now + 1200; // Áp lực Lôi Thần làm choáng 1.2s
                                    }
                                });

                                // Tự hồi phục 15% HP
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // 3. UI Text Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ GIỜ KHẮC HỦY DIỆT... VÔ TƯỞNG NHẤT ĐAO! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0033, #aa00ff, #ff66ff, #aa00ff, #1a0033);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #aa00ff, 0 0 80px #fff; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }, 800); // 800ms delay khớp CSS keyframe
                        }
});

BattleSkills.add(3, "naruto_kurama_link", function (S) {
    const { now, target } = S;
    if (S.p.id === 'naruto_kurama_link' && Math.random() < 0.25) {

                            // 1. Kích hoạt chuỗi hoạt ảnh CSS hoành tráng
                            const klmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .klm-container`);
                            if (klmEl) {
                                klmEl.classList.remove('klm-active-skill');
                                void klmEl.offsetWidth; // Force reflow
                                klmEl.classList.add('klm-active-skill');
                                setTimeout(() => {
                                    if (klmEl) klmEl.classList.remove('klm-active-skill');
                                }, 2200);
                            }

                            // 2. Kiểm tra Synergy: Uy Trang Susanoo (Nếu có Sasuke bất kỳ dạng nào)
                            const hasSasuke = S.aliveP.some(ally => ally.id.includes('sasuke') && ally.currentHp > 0);
                            const mainDmgMult = hasSasuke ? 4.5 : 3.5; // Tăng dame nếu có Sasuke
                            const shieldMult = hasSasuke ? 0.25 : 0.15; // Tăng lớp khiên bảo hộ

                            // 3. Xử lý Sát thương lên mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * mainDmgMult);
                                target.stunnedUntil = now + 1500; // Choáng 1.5s do áp lực Bijuudama
                            }

                            // 4. Sát thương lan (150% ATK) lên các kẻ địch còn lại
                            const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                            otherEnemies.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                            });

                            // 5. Kurama Aura: Hồi máu & Tạo Khiên cho toàn đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    // Hồi 10% HP tối đa
                                    ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.10));
                                    // Bọc Khiên Cửu Vĩ
                                    ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * shieldMult);
                                }
                            });

                            // 6. Hiệu ứng Floating Text UI rực sáng
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hasSasuke ? "⚔️ UY TRANG SUSANO'O: BOM VĨ THÚ! 🦊" : "🦊 LÊN NÀO KURAMA: BOM VĨ THÚ!! 💥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #330000, #ff4500, ${hasSasuke ? '#8a2be2' : '#ffd700'}, #ff4500, #330000);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 16px; box-shadow: 0 0 35px #ff4500, 0 0 60px ${hasSasuke ? '#8a2be2' : '#ff8c00'}; z-index: 99999;
            text-shadow: 0 0 10px #000; border: 2px solid ${hasSasuke ? '#8a2be2' : '#ffd700'}; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2200);
                            }
                        }
});

BattleSkills.add(3, "rengoku_mythic", function (S) {
    const { target, vsFoeEl, vsFoeSel, vsFoeTeam } = S;
    if (S.p.id === 'rengoku_mythic' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            S.p._renFlame = S.p._renFlame || 0; // Ngọn Lửa Ý Chí (0-3)
                            const isPurgatory = (S.p.currentHp / S.p.maxHp) <= 0.35 || S.p._renFlame >= 3;
                            const castMs = isPurgatory ? 2600 : 1300;
                            const renEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rengoku-mythic-container`);

                            // 1. Animation: Build-up → Release → After-effect
                            if (renEl) {
                                renEl.classList.remove('rengoku-ult-cast', 'rengoku-tiger-cast');
                                void renEl.offsetWidth; // Reflow
                                renEl.classList.add(isPurgatory ? 'rengoku-ult-cast' : 'rengoku-tiger-cast');
                                setTimeout(() => renEl.classList.remove('rengoku-ult-cast', 'rengoku-tiger-cast'), castMs);
                            }

                            // Helper: dấu chém chữ X lên địch + rung chiến trường
                            const renScorch = (enemy) => {
                                const card = document.querySelectorAll(`${vsFoeSel} .fighter`)[vsFoeTeam.indexOf(enemy)];
                                if (!card) return;
                                card.classList.remove('ren-enemy-scorched');
                                void card.offsetWidth;
                                card.classList.add('ren-enemy-scorched');
                                setTimeout(() => card.classList.remove('ren-enemy-scorched'), 1300);
                            };
                            const renQuake = () => {
                                const side = vsFoeEl();
                                if (!side) return;
                                side.classList.remove('ren-quake'); void side.offsetWidth; side.classList.add('ren-quake');
                                setTimeout(() => side.classList.remove('ren-quake'), 550);
                            };
                            const renBurn = (enemy) => {
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({ damage: Math.floor(S.p.atk * S.dMult * 0.12), remaining: 3 });
                            };

                            // 2. Skill Announcement UI
                            const host = document.getElementById('battle-title');
                            if (host) {
                                const txt = document.createElement('div');
                                if (isPurgatory) {
                                    txt.className = 'ren-announce';
                                    txt.innerHTML = `🔥 THỨC THỨ 9: LUYỆN NGỤC ❤️‍🔥<small>HÃY ĐỂ TRÁI TIM RỰC CHÁY!</small>`;
                                } else {
                                    txt.className = 'ren-announce ren-announce-tiger';
                                    txt.innerHTML = `🐯 THỨC THỨ 5: VIÊM HỔ 🔥<small>NGỌN LỬA Ý CHÍ ${Math.min(3, S.p._renFlame + 1)}/3</small>`;
                                }
                                host.appendChild(txt);
                                setTimeout(() => txt.remove(), castMs);
                            }

                            if (isPurgatory) {
                                // === LUYỆN NGỤC (Thức 9) — damage trễ ~1s khớp khoảnh khắc Release ===
                                S.p._renFlame = 0;
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const liveFoes = S.eTeam.filter(e => e.currentHp > 0);
                                    if (!liveFoes.length) return;
                                    const mainTarget = (target && target.currentHp > 0) ? target : liveFoes[0];

                                    // Đâm thủng: xóa khiên, 480% ATK sát thương chuẩn, choáng 1.5s (dùng Date.now() thay vì `now` cũ)
                                    mainTarget.shield = 0;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8);
                                    mainTarget.stunnedUntil = Date.now() + 1500;
                                    renScorch(mainTarget);

                                    // Biển lửa lan: 120% ATK + Thiêu Đốt lên các địch còn lại
                                    liveFoes.forEach(foe => {
                                        if (foe === mainTarget) return;
                                        foe.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                        renBurn(foe);
                                        renScorch(foe);
                                    });
                                    renQuake();

                                    // Hồi 25% HP ý chí
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));
                                    const selfCard = document.querySelector(`.fighter[data-id="${S.p.id}"]`);
                                    if (selfCard) {
                                        const heal = document.createElement('div');
                                        heal.innerText = "❤️‍🔥 +25% HP";
                                        heal.style.cssText = "position:absolute; top:-10px; left:50%; transform:translateX(-50%); color:#ffe08a; font-weight:bold; font-size:12px; text-shadow:0 0 6px #ff2a00; z-index:99; animation: float-jar 1s forwards;";
                                        selfCard.appendChild(heal);
                                        setTimeout(() => heal.remove(), 1000);
                                    }

                                    // Truyền lửa cho Tanjiro (+30% ATK vĩnh viễn, 1 lần)
                                    const tanjiro = S.aliveP.find(ally => ally.id === 'tanjiro_mythic' && ally.currentHp > 0);
                                    if (tanjiro && !tanjiro._rengokuBuffed) {
                                        tanjiro.atk = Math.floor(tanjiro.atk * 1.3);
                                        tanjiro._rengokuBuffed = true;
                                    }
                                }, 1000);

                            } else {
                                // === VIÊM HỔ (Thức 5) — damage trễ ~0.5s khớp lúc hổ vồ ===
                                S.p._renFlame = Math.min(3, S.p._renFlame + 1);
                                const tigerTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    tigerTargets.forEach(enemy => {
                                        if (enemy.currentHp <= 0) return;
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK
                                        renBurn(enemy);
                                        renScorch(enemy);
                                    });
                                    // Hộ vệ: Khiên 8% HP tối đa của Rengoku cho đồng minh yếu máu nhất
                                    const weakest = S.aliveP.filter(a => a.currentHp > 0)
                                        .reduce((a, b) => (b.currentHp / b.maxHp) < (a.currentHp / a.maxHp) ? b : a, S.p);
                                    weakest.shield = (weakest.shield || 0) + Math.floor(S.p.maxHp * 0.08);
                                }, 500);
                            }
                        }
});

BattleSkills.add(3, "benimaru_flame_lord", function (S) {
    const { now, target } = S;
    if (S.p.id === 'benimaru_flame_lord' && target) {
                            if (S.p._bnmStacks === undefined) { S.p._bnmStacks = 0; S.p._bnmAwake = false; }

                            const bnmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bnm-container`);
                            const bnmPlay = (cls, ms) => {
                                if (!bnmEl) return;
                                bnmEl.classList.remove('bnm-act-senga', 'bnm-act-hell', 'bnm-act-awaken');
                                void bnmEl.offsetWidth;
                                bnmEl.classList.add(cls);
                                setTimeout(() => { if (bnmEl) bnmEl.classList.remove(cls); }, ms);
                            };
                            const bnmBurn = (e, pct) => {
                                if (!e.burns) e.burns = [];
                                if (e.burns.length < 9) e.burns.push({ damage: Math.floor(S.p.atk * S.dMult * pct), remaining: 3 });
                            };
                            const bnmText = (txt, ms) => {
                                const bTitle = document.getElementById('battle-title');
                                if (!bTitle) return;
                                const msg = document.createElement('div');
                                msg.innerText = txt;
                                msg.style.cssText = `
            font-size: 15px;
            font-weight: 900;
            letter-spacing: 1px;
            background: linear-gradient(90deg, #ffffff, #ffb070, #ff2a1a, #ff8a2a, #ffe0b0, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: drop-shadow(0 0 10px rgba(255, 58, 26, 0.95)) drop-shadow(0 0 22px rgba(255, 154, 58, 0.8));
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
            animation: bnm-text-rise ${ms}ms ease-out forwards;
        `;
                                bTitle.appendChild(msg);
                                setTimeout(() => msg.remove(), ms);
                            };

                            // Mỗi đòn: tích Hắc Viêm + gieo Thiêu Đốt nhẹ
                            S.p._bnmStacks = Math.min(6, S.p._bnmStacks + 1);
                            S.p._bnmRate = 0.10 + S.p._bnmStacks * 0.02;
                            bnmBurn(target, 0.04);

                            // === THỨC TỈNH: HẮC VIÊM (1 lần/trận khi HP <= 30%) ===
                            if (!S.p._bnmAwake && (S.p.currentHp / S.p.maxHp) <= 0.30) {
                                S.p._bnmAwake = true;
                                S.p.atk = Math.floor(S.p.atk * 1.15);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                S.p._bnmStacks = 5; // đòn kế tiếp sẽ nổ Hell Flare
                                if (bnmEl) bnmEl.classList.add('bnm-awakened');
                                bnmPlay('bnm-act-awaken', 1900);
                                bnmText("👹 HẮC VIÊM THỨC TỈNH: VIÊM QUÂN GIÁNG THẾ 👹", 1900);
                            }

                            // === HELL FLARE (đủ 6 tầng) ===
                            let bnmFired = false;
                            if (S.p._bnmStacks >= 6 && !S.p._bnmFiredNow) {
                                bnmFired = true;
                                S.p._bnmStacks = 0;
                                const hfMult = S.p._bnmAwake ? 1.6 : 1.3;
                                bnmPlay('bnm-act-hell', 1900);

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp <= 0) return;
                                    // Kích nổ 60% Thiêu Đốt còn lại
                                    let det = 0;
                                    if (enemy.burns && enemy.burns.length > 0) {
                                        det = enemy.burns.reduce((s, b) => s + b.damage * b.remaining, 0) * 0.6;
                                        enemy.burns = [];
                                    }
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * hfMult) + Math.floor(det);
                                    bnmBurn(enemy, 0.10); // Gieo lại lửa mới

                                    // Hành quyết dưới 15% HP (Boss: chịu thêm 60% ATK)
                                    if (enemy.currentHp > 0 && enemy.maxHp && (enemy.currentHp / enemy.maxHp) <= 0.15) {
                                        if (enemy.isBoss) enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.6);
                                        else enemy.currentHp = 0;
                                    }
                                });

                                // Cái giá của ngọn lửa: tự thiêu 8% HP tối đa (không tự giết)
                                S.p.currentHp = Math.max(1, S.p.currentHp - Math.floor(S.p.maxHp * 0.08));

                                bnmText("☄️ HELL FLARE: NGỤC HỎA THIÊU THẾ ☄️", 1900);
                            }

                            // === KOKUEN: HẮC VIÊM KIẾM VŨ ===
                            if (!bnmFired && Math.random() < S.p._bnmRate && target.currentHp > 0) {
                                bnmPlay('bnm-act-senga', 1300);
                                const senHit = Math.floor(S.p.atk * S.dMult * 0.7);

                                for (let i = 0; i < 3; i++) {
                                    // Nhát thừa chuyển sang kẻ địch khác nếu mục tiêu đã chết
                                    const hitTarget = target.currentHp > 0
                                        ? target
                                        : [...S.aliveE].filter(e => e.currentHp > 0).sort(() => 0.5 - Math.random())[0];
                                    if (!hitTarget) break;
                                    hitTarget.currentHp -= senHit;
                                    bnmBurn(hitTarget, 0.08);
                                }

                                // Thiêu Đốt chồng ≥ 3 -> Choáng
                                if (target.burns && target.burns.length >= 3) {
                                    target.stunnedUntil = now + 600;
                                }

                                S.p._bnmStacks = Math.min(6, S.p._bnmStacks + 1); // Kiếm Vũ nuôi Hell Flare
                                bnmText("🔥 KOKUEN: HẮC VIÊM KIẾM VŨ 🔥", 1400);
                            }
                        }
});

BattleSkills.add(3, "kdash_kof", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kdash_kof' && Math.random() < 0.22) {
                            // 1. Kích hoạt chuỗi hoạt ảnh CSS (ném kính, lao tới, cột lửa)
                            const kdashEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kdash-container`);
                            if (kdashEl) {
                                kdashEl.classList.remove('kdash-active');
                                void kdashEl.offsetWidth; // Force reflow
                                kdashEl.classList.add('kdash-active');
                                setTimeout(() => {
                                    if (kdashEl) kdashEl.classList.remove('kdash-active');
                                }, 1000);
                            }

                            // 2. Xử lý sát thương lên mục tiêu chính
                            let mainTarget = target || S.aliveE[0];
                            if (mainTarget) {
                                let mainDmg = Math.floor(S.p.atk * S.dMult * 2.6); // 260% ATK
                                mainTarget.currentHp -= mainDmg;
                                mainTarget.stunnedUntil = now + 1000; // Choáng 1s

                                // Thiêu đốt
                                if (!mainTarget.burns) mainTarget.burns = [];
                                mainTarget.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            }

                            // 3. Sát thương lan (110% ATK) lên tất cả kẻ địch còn lại
                            const otherEnemies = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);
                            otherEnemies.forEach(enemy => {
                                let splashDmg = Math.floor(S.p.atk * S.dMult * 1.1);
                                enemy.currentHp -= splashDmg;

                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            });

                            // 4. K' tự buff khiên và tăng tốc (tốc độ hành động: ở đây chỉ là khiên, nhưng có thể thêm hiệu ứng)
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                            // Buff tốc độ có thể được mô phỏng bằng cách tăng ATK tạm thời hoặc giảm cooldown, nhưng đơn giản ta thêm text UI
                            S.p._kdashSpeedBuff = 2; // 2 lượt (tùy chọn, không bắt buộc)

                            // 5. Hiệu ứng Text UI bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🔥 CHAIN DRIVE! CRIMSON STAR ROAD!! 🕶️";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #2c0000, #dc143c, #ff8c00, #dc143c, #2c0000);
            color: #fff; padding: 10px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #ff4500, 0 0 55px #ff8c00;
            text-shadow: 0 0 10px #000; border: 2px solid #ffaa00;
            z-index: 99999; white-space: nowrap; letter-spacing: 1px;
            animation: fadeOutUp 1.2s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "amber_genshin", function (S) {
    const { now } = S;
    if (S.p.id === 'amber_genshin' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const amberEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .amber-container`);
                            if (amberEl) {
                                amberEl.classList.remove('amber-active-skill');
                                void amberEl.offsetWidth; // Force reflow
                                amberEl.classList.add('amber-active-skill');
                                setTimeout(() => {
                                    if (amberEl) amberEl.classList.remove('amber-active-skill');
                                }, 1400);
                            }

                            // 2. Xử lý logic chiến đấu (Delay sát thương để khớp với lúc Bunny nổ - khoảng 800ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Nếu Amber chết trước khi nổ thì hủy

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.60); // 260% ATK AoE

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
                                        enemy.stunnedUntil = now + 500; // Choáng 0.5s

                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                            remaining: 3
                                        });
                                    }
                                });

                                // Buff 15% ATK cho toàn đội trong 2 lượt (Dùng cờ _amberBuff)
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        if (!ally._amberBuff) ally._amberBuff = 0;
                                        ally._amberBuff = 2;
                                        ally.atk = Math.floor(ally.atk * 1.15);
                                    }
                                });

                                // 3. UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐰 GO GO BARON BUNNY!! 💥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #8b0000, #ff5500, #ffcc33, #ff5500, #8b0000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #ff5500, 0 0 50px #ffcc33; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }, 800); // 800ms delay khớp CSS
                        }
});

BattleSkills.add(3, "kyo_kusanagi", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kyo_kusanagi') {
                            if (S.p._kyoHeat === undefined) S.p._kyoHeat = 0;
                            S.p._kyoHeat = Math.min(S.p._kyoHeat + 1, 3);

                            const isUltimate = S.p._kyoHeat >= 3; // Đủ 3 tầng kích hoạt Orochinagi
                            const procChance = isUltimate ? 1 : 0.25; // Nếu có tầng thì chắc chắn xài, nếu không có tầng thì 25% xài skill thường

                            if ((procChance || isUltimate) && S.aliveE.length > 0) {
                                // Kích hoạt animation skill
                                const kyoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kyo-kusanagi-container`);
                                if (kyoEl) {
                                    kyoEl.classList.add('kyo-orochinagi-active');
                                    setTimeout(() => {
                                        if (kyoEl) kyoEl.classList.remove('kyo-orochinagi-active');
                                    }, 1200);
                                }

                                if (isUltimate) {
                                    // === OROCHINAGI (Ultimate) ===
                                    // Gây 280% ATK lên tất cả kẻ địch
                                    S.aliveE.forEach(enemy => {
                                        let damage = Math.floor(S.p.atk * S.dMult * 2.8);
                                        // Xử lý khiên và giảm sát thương (nếu có)
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, damage);
                                            enemy.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }
                                        enemy.currentHp -= Math.max(1, damage);
                                        enemy.stunnedUntil = now + 1000; // Choáng 1 giây

                                        // Thiêu đốt (15% ATK/giây trong 3s)
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        });
                                    });

                                    // Tạo khiên 15% HP và hồi 8% HP cho Kyo
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));

                                    S.p._kyoHeat = 0; // Reset tầng sau khi dùng skill
                                } else {
                                    // === SKILL THƯỜNG (Fire Ball / Oniyaki) ===
                                    if (target) {
                                        let damage = Math.floor(S.p.atk * S.dMult * 1.8);
                                        if (target.shield > 0) {
                                            let blocked = Math.min(target.shield, damage);
                                            target.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(target.shieldStat)));
                                        }
                                        target.currentHp -= Math.max(1, damage);
                                        target.stunnedUntil = now + 600;

                                        if (!target.burns) target.burns = [];
                                        target.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                            remaining: 3
                                        });
                                    }

                                    // Nhận khiên nhỏ
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.08);
                                }

                                // Hiệu ứng Text UI bùng nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isUltimate ? "🔥 218 SHIKI: OROCHINAGI! 🔥" : "🔥 KUSANAGI: ONIYAKI! 🔥";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 32px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #5e0a0a, #e9451a, #ffaa33, #e9451a, #5e0a0a);
                color: #fff;
                padding: ${isUltimate ? '12px 30px' : '8px 24px'};
                border-radius: 14px;
                font-weight: 900;
                font-size: ${isUltimate ? '16px' : '14px'};
                letter-spacing: 1.2px;
                text-shadow: 0 0 8px rgba(0,0,0,0.8), 0 0 12px rgba(255,80,20,0.9);
                box-shadow: 0 0 32px rgba(255, 70, 0, 0.85);
                border: 1px solid rgba(255,220,140,0.8);
                z-index: 99999;
                white-space: nowrap;
                pointer-events: none;
                animation: fadeOutUp 1s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(3, "quan_vu_omg3q", function (S) {
    const { now, target } = S;
    if (S.p.id === 'quan_vu_omg3q') {
                            // Khởi tạo stack nếu chưa có
                            if (S.p._qvStacks === undefined) S.p._qvStacks = 0;
                            // Tích tầng Nghĩa Khí mỗi lượt đánh
                            S.p._qvStacks = Math.min(5, S.p._qvStacks + 1);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isBurst = (hpRatio <= 0.40) || (S.p._qvStacks >= 5);
                            const procChance = isBurst ? 1 : 0.22; // Nếu đủ điều kiện thì chắc chắn xài skill

                            if (Math.random() < procChance && S.aliveE.length > 0) {
                                // Reset stack sau khi kích hoạt
                                S.p._qvStacks = 0;

                                // 1. Kích hoạt animation CSS
                                const qvEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .quanvu-container`);
                                if (qvEl) {
                                    qvEl.classList.remove('qv-active');
                                    void qvEl.offsetWidth; // Force reflow
                                    qvEl.classList.add('qv-active');
                                    setTimeout(() => {
                                        if (qvEl) qvEl.classList.remove('qv-active');
                                    }, 1200);
                                }

                                // 2. Xác định mục tiêu chính và phụ
                                const mainTarget = target || S.aliveE[0];
                                const otherTargets = S.aliveE
                                    .filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2); // Tối đa 2 mục tiêu phụ

                                // 3. Gây sát thương chuẩn lên 3 mục tiêu
                                const allTargets = [mainTarget, ...otherTargets].filter(t => t && t.currentHp > 0);

                                let killCount = 0;
                                allTargets.forEach(enemy => {
                                    // Sát thương chuẩn 280% ATK
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.8);
                                    // Xóa sạch Khiên của mục tiêu chính
                                    if (enemy === mainTarget) {
                                        enemy.shield = 0;
                                    } else {
                                        // Với mục tiêu phụ, vẫn trừ khiên thông thường
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, dmg);
                                            enemy.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                    // Choáng nhẹ 0.8s do uy lực Long Phong
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800);

                                    // Đếm số kẻ địch bị hạ gục
                                    if (enemy.currentHp <= 0) killCount++;
                                });

                                // 4. Tự hồi 15% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // 5. Bọc Khiên Long Uy 20% HP tối đa
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // 6. Nếu có kẻ địch bị hạ gục, buff 10% ATK vĩnh viễn
                                if (killCount > 0) {
                                    S.p.atk = Math.floor(S.p.atk * 1.10);
                                }

                                // 7. UI Text skill
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = killCount > 0 ?
                                        "🐉 LONG PHONG TRẢM! NGHĨA KHÍ TRỜI XANH! ⚔️" :
                                        "🐉 LONG PHONG TRẢM! CHẤN ĐỘNG! ⚔️";
                                    msg.style.cssText = `
                position: fixed;
                bottom: -45px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #0d261a, #00ffaa, #0088ff, #00ffaa, #0d261a);
                color: #fff;
                padding: 12px 32px;
                border-radius: 12px;
                font-weight: 900;
                font-size: 16px;
                letter-spacing: 1px;
                text-shadow: 0 0 10px #00ffaa, 0 0 20px #0088ff;
                box-shadow: 0 0 40px rgba(0, 255, 170, 0.7), 0 0 80px rgba(0, 136, 255, 0.5);
                border: 2px solid rgba(0, 255, 170, 0.6);
                z-index: 99999;
                white-space: nowrap;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }
                        }
});

BattleSkills.add(3, "sasuke_hebi", function (S) {
    const { now, target } = S;
    if (S.p.id === 'sasuke_hebi' && Math.random() < 0.22) {
                            const isKirin = (S.p.currentHp / S.p.maxHp) <= 0.35; // Dưới 35% HP gọi Kirin
                            const sasEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .sh-hebi-container`);

                            // Reset và kích hoạt animation CSS
                            if (sasEl) {
                                sasEl.classList.remove('sasuke-hebi-nagashi', 'sasuke-hebi-kirin');
                                void sasEl.offsetWidth; // Reflow để khởi động lại animation
                                sasEl.classList.add(isKirin ? 'sasuke-hebi-kirin' : 'sasuke-hebi-nagashi');
                                setTimeout(() => {
                                    if (sasEl) sasEl.classList.remove('sasuke-hebi-nagashi', 'sasuke-hebi-kirin');
                                }, isKirin ? 1500 : 800);
                            }

                            if (isKirin) {
                                // === TUYỆT KỸ: KIRIN ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK chuẩn
                                    target.stunnedUntil = now + 1500; // Sốc lôi choáng 1.5s
                                }

                                // Dư chấn sét đánh mục tiêu xung quanh
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                    }
                                });

                                // Chú ấn kích hoạt, bọc khiên bảo vệ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // UI Text Kirin
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ THIÊN LÔI GIÁNG LÂM: KIRIN!! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #0055ff, #00bfff, #0055ff, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 30px #00bfff, 0 0 60px #fff; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: CHIDORI NAGASHI ===
                                // Gây sát thương và làm choáng toàn bộ đội hình địch
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.6); // 160% ATK AoE
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800); // Tê liệt 0.8s
                                });

                                // Tạo khiên tĩnh điện nhẹ
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);

                                // UI Text Nagashi
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ CHIDORI NAGASHI! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #002244, #00bfff, #002244);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #00bfff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "naruto_shippuden", function (S) {
    const { now, target, vsFoeEl, vsFoeSel, vsFoeTeam } = S;
    if (S.p.id === 'naruto_shippuden' && S.aliveE.length > 0) {
                            // Mỗi đòn đánh tích 1 Ảnh Phân Thân (tối đa 3)
                            S.p._nrwClones = Math.min(3, (S.p._nrwClones || 0) + 1);

                            if (Math.random() < 0.22) {
                                const n = S.p._nrwClones;
                                const lowHp = (S.p.currentHp / S.p.maxHp) <= 0.45;
                                const hasSasuke = S.aliveP.some(ally =>
                                    (ally.id === 'sasuke_hebi' || ally.id === 'sasuke_mythic' || ally.id === 'sasuke_ems') && ally.currentHp > 0);
                                const hasSakura = S.aliveP.some(ally =>
                                    (ally.id === 'sakura_shippuden' || ally.id === 'sakura_byakugou_mythic') && ally.currentHp > 0);

                                const mainTarget = (target && target.currentHp > 0) ? target : S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                                const marked = S.p._nrwMark === mainTarget;

                                // --- Sát thương ---
                                let mainMult = lowHp ? (2.6 + n * 0.25) : (1.5 + n * 0.35);
                                if (hasSasuke) mainMult *= 1.12;
                                if (marked) mainMult *= 1.25;
                                const splashMult = lowHp ? 0.95 : 0.75;
                                const extraCount = lowHp ? 3 : (n >= 3 ? 3 : 2);

                                mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0,
                                    now + (lowHp ? 900 : 600) + (n >= 3 ? 300 : 0));

                                const extraTargets = S.aliveE
                                    .filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, extraCount);
                                extraTargets.forEach(e => { e.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult); });

                                // Dấu Uzumaki cho lần Rendan kế tiếp
                                S.p._nrwMark = mainTarget;

                                // --- Khiên / Hồi máu ---
                                if (lowHp) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.14);
                                    if (!S.p._nrwSurgeAt || now - S.p._nrwSurgeAt > 6000) {
                                        S.p._nrwSurgeAt = now;
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10));
                                    }
                                } else {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (0.05 + n * 0.015));
                                }
                                if (hasSakura) {
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.05);
                                    });
                                }

                                // --- Hoạt ảnh: Build-up → Release → After-effect ---
                                const castMs = lowHp ? 2400 : 1900;
                                const impactMs = Math.floor(castMs * 0.52);
                                const narutoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .nrw-container`);
                                if (narutoEl) {
                                    narutoEl.classList.remove('nrw-ult-cast', 'nrw-kurama', 'nrw-n1', 'nrw-n2', 'nrw-n3');
                                    void narutoEl.offsetWidth; // Force reflow
                                    narutoEl.classList.add('nrw-ult-cast', 'nrw-n' + n);
                                    if (lowHp) narutoEl.classList.add('nrw-kurama');
                                    setTimeout(() => {
                                        if (narutoEl) narutoEl.classList.remove('nrw-ult-cast', 'nrw-kurama', 'nrw-n1', 'nrw-n2', 'nrw-n3');
                                    }, castMs);
                                }
                                // Địch chớp sáng + rung đúng lúc Rasengan chạm
                                setTimeout(() => {
                                    [mainTarget, ...extraTargets].forEach(e => {
                                        const card = document.querySelectorAll(`${vsFoeSel} .fighter`)[vsFoeTeam.indexOf(e)];
                                        if (!card) return;
                                        card.classList.remove('nrw-enemy-hit');
                                        void card.offsetWidth;
                                        card.classList.add('nrw-enemy-hit');
                                        setTimeout(() => card.classList.remove('nrw-enemy-hit'), 750);
                                    });
                                    const side = vsFoeEl();
                                    if (side) {
                                        side.classList.remove('nrw-quake'); void side.offsetWidth; side.classList.add('nrw-quake');
                                        setTimeout(() => side.classList.remove('nrw-quake'), 550);
                                    }
                                }, impactMs);

                                // --- Skill Announcement ---
                                const bt = document.getElementById('battle-title');
                                if (bt) {
                                    const txt = document.createElement('div');
                                    txt.innerText = lowHp
                                        ? (hasSasuke ? "🦊 KURAMA CHAKRA CLOAK: BIJUU RASENGAN SONG HÀNH!!" : "🦊 KURAMA CHAKRA CLOAK: BIJUU RASENGAN!!")
                                        : (n >= 3 ? "🌀 VẠN ẢNH BÙNG NỔ: UZUMAKI RENDAN!!" : (marked ? "🍥 DẤU UZUMAKI — RASENGAN TRUY SÁT!" : "🍥 UZUMAKI RENDAN!!"));
                                    txt.style.cssText = `
            display: block;
            margin-top: 6px;
            padding: 4px 0;
            font-size: ${lowHp || n >= 3 ? 17 : 15}px;
            font-weight: 900;
            text-align: center;
            letter-spacing: 1px;
            background: linear-gradient(90deg, #ffffff, #8de8ff, #ffd54f, #ff8a00, ${lowHp ? '#ff2d00' : '#2ca8ff'}, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-shadow: 0 0 12px rgba(255, 170, 0, 0.9);
            filter: drop-shadow(0 0 10px rgba(255, 190, 60, 0.9));
            white-space: nowrap;
            animation: nrw-u-title ${lowHp ? 2.4 : 1.9}s ease-out forwards;
        `;
                                    bt.appendChild(txt);
                                    setTimeout(() => txt.remove(), castMs + 100);
                                }

                                // Dùng hết phân thân sau khi tung chiêu
                                S.p._nrwClones = 0;
                            }
                        }
});

BattleSkills.add(3, "raikage_4th", function (S) {
    const { now, target } = S;
    if (S.p.id === 'raikage_4th') {
                            // Khởi tạo trạng thái
                            if (S.p._rkivStacks === undefined) S.p._rkivStacks = 0;
                            if (S.p._rkivShieldGiven === undefined) S.p._rkivShieldGiven = false;
                            if (S.p._rkivBerserk === undefined) S.p._rkivBerserk = false;

                            const rkivEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .rkiv-container`);

                            // === SIÊU TỐC BỘC PHÁT — kích hoạt 1 lần khi HP < 35% ===
                            if (!S.p._rkivBerserk && S.p.currentHp / S.p.maxHp < 0.35) {
                                S.p._rkivBerserk = true;
                                S.p.atk = Math.floor(S.p.atk * 1.35);
                                if (rkivEl) rkivEl.classList.add('rkiv-berserk');

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ SIÊU TỐC BỘC PHÁT — TA SẼ KHÔNG ĐỂ LẠI DẤU VẾT! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0800, #ff6600, #ffe000, #ff6600, #1a0800);
                color: #fff; padding: 13px 34px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 40px #ff6600, 0 0 70px #ffe000; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #ffe000; white-space: nowrap;
                font-style: italic; letter-spacing: 1px;
                animation: fadeOutUp 2.2s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2200);
                                }
                            }

                            // Tích tầng: berserk = +2/đòn, bình thường = +1/đòn
                            const rkivGain = S.p._rkivBerserk ? 2 : 1;
                            S.p._rkivStacks = Math.min(5, S.p._rkivStacks + rkivGain);

                            // === TẦNG 3: LÔI GIÁP KÍCH HOẠT — Nhận Khiên (một lần/chu kỳ) ===
                            if (S.p._rkivStacks >= 3 && !S.p._rkivShieldGiven) {
                                S.p._rkivShieldGiven = true;
                                const shieldAmt = Math.floor(S.p.maxHp * 0.18);
                                S.p.shield = (S.p.shield || 0) + shieldAmt;

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🛡️ YOROI LÔI GIÁP — KHÔNG AI XUYÊN QUA TA!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #0d0900, #ffe000, #fff8aa, #ffe000, #0d0900);
                color: #111; padding: 8px 26px; border-radius: 20px; font-weight: 900;
                font-size: 13px; box-shadow: 0 0 22px #ffe000, 0 0 40px #ff9900; z-index: 99999;
                border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1300);
                                }
                            }

                            // === TẦNG 5: LIGER BOMB ===
                            if (S.p._rkivStacks >= 5) {
                                S.p._rkivStacks = 0;
                                S.p._rkivShieldGiven = false; // reset cho chu kỳ tiếp theo

                                // Kích hoạt CSS animation
                                if (rkivEl) {
                                    rkivEl.classList.remove('rkiv-active');
                                    void rkivEl.offsetWidth;
                                    rkivEl.classList.add('rkiv-active');
                                    setTimeout(() => {
                                        if (rkivEl) rkivEl.classList.remove('rkiv-active');
                                    }, 1500);
                                }

                                // Delay sát thương khớp animation (~45% keyframe = ~680ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Sát thương chuẩn mục tiêu chính (bỏ qua Khiên)
                                    if (target && target.currentHp > 0) {
                                        target.shield = 0;
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8);
                                        target.stunnedUntil = now + 2000;
                                    }

                                    // Sóng chấn động lan sang tối đa 2 kẻ khác (không xuyên khiên)
                                    const shockTargets = S.aliveE
                                        .filter(e => e !== target && e.currentHp > 0)
                                        .sort(() => 0.5 - Math.random())
                                        .slice(0, 2);
                                    shockTargets.forEach(e => {
                                        e.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                    });

                                    // UI Text — LIGER BOMB
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "💥 LIGER BOMB — MẶT ĐẤT VỠ VỤN DƯỚI CHÂN TA! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #0a0500, #ffe000, #ff9900, #ffffff, #ff9900, #ffe000, #0a0500);
                    color: #000; padding: 14px 38px; border-radius: 10px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 50px #ffe000, 0 0 90px #ff9900; z-index: 99999;
                    text-shadow: 0 1px 0 #fff; border: 2px solid #fff; white-space: nowrap;
                    letter-spacing: 2px; font-style: italic;
                    animation: fadeOutUp 2.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 680);
                            }
                        }
});

BattleSkills.add(3, "tanjiro_mythic", function (S) {
    const { vsFoeSel } = S;
    if (S.p.id === 'tanjiro_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const hasNezuko = S.aliveP.some(ally => ally.id === 'gojfwww' && ally.currentHp > 0);
                            const dmgMult = hasNezuko ? 3.8 : 2.5;
                            const targetCount = hasNezuko ? 3 : 2;

                            S.p._kaguraStack = (S.p._kaguraStack || 0) + 1;
                            const isFinale = S.p._kaguraStack >= 3;
                            if (isFinale) S.p._kaguraStack = 0;
                            const stackNow = isFinale ? 3 : S.p._kaguraStack;

                            // 1. Animation nhân vật: Build-up -> Release -> After-effect (2.0s)
                            const tanjEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .tanjiro-mythic-container`);
                            if (tanjEl) {
                                tanjEl.classList.remove('tanj-active-sun', 'tkg-cast', 'tkg-finale');
                                void tanjEl.offsetWidth; // Reflow để restart animation
                                tanjEl.classList.add('tanj-active-sun', 'tkg-cast');
                                if (isFinale) tanjEl.classList.add('tkg-finale');
                                setTimeout(() => {
                                    if (tanjEl) tanjEl.classList.remove('tanj-active-sun', 'tkg-cast', 'tkg-finale');
                                }, 2100);
                            }

                            // Helper: hiệu ứng chém / ấn Mặt Trời lên thẻ kẻ địch
                            const tkgEnemyFx = (en, withBrand) => {
                                const card = document.querySelector(`${vsFoeSel} .fighter[data-id="${en.id}"]`)
                                    || document.querySelector(`.fighter[data-id="${en.id}"]`);
                                if (!card) return;
                                card.classList.add('tkg-hit-host');
                                const mk = (cls, life) => {
                                    const d = document.createElement('div');
                                    d.className = cls;
                                    card.appendChild(d);
                                    setTimeout(() => d.remove(), life);
                                };
                                mk('tkg-enemy-ember', 1200);
                                mk('tkg-enemy-slash', 800);
                                if (withBrand) mk('tkg-enemy-brand', 1500);
                                card.classList.remove('tkg-enemy-shake');
                                void card.offsetWidth;
                                card.classList.add('tkg-enemy-shake');
                                setTimeout(() => {
                                    card.classList.remove('tkg-enemy-shake');
                                    card.classList.remove('tkg-hit-host');
                                }, 1600);
                            };

                            // Helper: trừ khiên + sát thương (giống logic cũ)
                            const tkgDealDamage = (enemy, rawDmg, breakShield) => {
                                let dmg = rawDmg;
                                if (breakShield) {
                                    enemy.shield = 0; // Nhật Vựng Trá Đầu: Phá sạch khiên
                                } else {
                                    if (enemy.shield > 0) {
                                        const blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                }
                                enemy.currentHp -= Math.max(1, dmg);
                            };

                            // Helper: Skill Announcement UI (append vào #battle-title)
                            const tkgAnnounce = (title, sub, life, big) => {
                                const host = document.getElementById('battle-title');
                                if (!host) return;
                                const txt = document.createElement('div');
                                txt.innerHTML = `<div>${title}</div><div style="font-size:${big ? 11 : 10}px;font-weight:700;letter-spacing:2px;opacity:.9;margin-top:3px;color:#fff1b0;">${sub}</div>`;
                                txt.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #b71c1c, #ff6a00, #ffe08a, #ff6a00, #b71c1c, #1a0000);
                background-size: 200% 100%;
                color: #fff; padding: ${big ? '14px 36px' : '12px 30px'}; border-radius: 10px; font-weight: 900;
                font-size: ${big ? 17 : 15}px; text-align: center; white-space: nowrap; z-index: 99999;
                text-shadow: 0 0 8px #000, 0 0 16px #ff4500;
                border: 2px solid #ffdf7a;
                box-shadow: 0 0 35px #ff4500, 0 0 70px #ff0000, inset 0 0 18px rgba(255,235,150,.5);
                animation: tkg-banner ${life}ms ease-out forwards, tkg-banner-shine 1.2s linear infinite;
            `;
                                host.appendChild(txt);
                                setTimeout(() => txt.remove(), life);
                            };

                            // Helper: chớp sáng toàn màn hình lúc Release
                            const tkgScreenFlash = (strong) => {
                                const f = document.createElement('div');
                                f.style.cssText = `
                position: fixed; inset: 0; z-index: 99998; pointer-events: none; opacity: 0;
                background: radial-gradient(circle at 50% 60%, ${strong ? 'rgba(255,255,255,.9)' : 'rgba(255,220,140,.7)'}, rgba(255,90,0,.35) 55%, transparent 80%);
                mix-blend-mode: screen; animation: tkg-screen-flash ${strong ? 700 : 450}ms ease-out forwards;
            `;
                                document.body.appendChild(f);
                                setTimeout(() => f.remove(), strong ? 750 : 500);
                            };

                            // 2. Banner xuất hiện ngay ở pha Build-up (tạo cảm giác "ultimate moment")
                            if (isFinale) {
                                tkgAnnounce('🌅 HINOKAMI KAGURA — THỨC THỨ 13: VIÊN VŨ 🌅', 'ĐIỆU VŨ 3/3 · MẶT TRỜI KHÔNG BAO GIỜ LẶN', 2100, true);
                            } else if (hasNezuko) {
                                tkgAnnounce('🔥 NHẬT VỰNG TRÁ ĐẦU — VŨ ĐIỆU HỎA LONG 🐉', `ĐIỆU VŨ ${stackNow}/3 · HUYẾT QUỶ THUẬT CỘNG HƯỞNG`, 1900, false);
                            } else {
                                tkgAnnounce('☀️ HINOKAMI KAGURA: BÍCH LA THIÊN ☀️', `ĐIỆU VŨ ${stackNow}/3`, 1900, false);
                            }

                            // 3. Chọn mục tiêu ngẫu nhiên
                            const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, targetCount);

                            // 4. RELEASE (~750ms: khớp lúc nhân vật lao tới & xoay chém)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;
                                tkgScreenFlash(isFinale);

                                targets.forEach((enemy, i) => {
                                    if (enemy.currentHp <= 0) return;
                                    const rawDmg = Math.floor(S.p.atk * S.dMult * dmgMult);
                                    tkgDealDamage(enemy, rawDmg, hasNezuko);

                                    // Thiêu Đốt Hỏa Thần
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });

                                    // Chém lần lượt từng mục tiêu (so le 90ms) + ấn mặt trời
                                    setTimeout(() => tkgEnemyFx(enemy, true), i * 90);
                                });

                                if (hasNezuko) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                }
                            }, 750);

                            // 5. AFTER-EFFECT (~1300ms): Viên Vũ — vòng chém khép lại toàn chiến trường
                            if (isFinale) {
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const everyone = S.eTeam.filter(e => e.currentHp > 0);
                                    tkgScreenFlash(true);
                                    everyone.forEach((enemy, i) => {
                                        tkgDealDamage(enemy, Math.floor(S.p.atk * S.dMult * 1.6), false); // 160% ATK AoE
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.08),
                                            remaining: 3
                                        });
                                        setTimeout(() => tkgEnemyFx(enemy, false), i * 70);
                                    });
                                    // Hơi thở Mặt Trời hồi phục 8% HP tối đa
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
                                }, 1300);
                            }
                        }
});
