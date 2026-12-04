/* =====================================================================
   Kỹ năng chiến đấu — phần 06/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: hiruzen_3rd_hokage, deidara_akatsuki, pain_tendo, venom_spiderman3, okarun_dandadan, vergil_awakened, nakroth_aov, churo_mythic, ace_op, taka_rina_duo, obanai_iguro_mythic, deku_100_fullcowl, jonathan_joestar, minato_hokage, orochimaru_war4
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(2, "hiruzen_3rd_hokage", function (S) {
    const { now, target } = S;
    if (S.p.id === 'hiruzen_3rd_hokage') {
                            if (S.p._hznStacks === undefined) S.p._hznStacks = 0;
                            if (S.p._hznAwakened === undefined) S.p._hznAwakened = false;

                            const hznEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hzn-container`);

                            // === THỨC TỈNH: Đệ Tam Hỏa Ảnh (1 lần khi HP < 30%) ===
                            if (!S.p._hznAwakened && S.p.currentHp / S.p.maxHp < 0.30) {
                                S.p._hznAwakened = true;
                                if (hznEl) hznEl.classList.add('hzn-awakened');

                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.atk = Math.floor(ally.atk * 1.25);
                                        ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.12);
                                    }
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "👴🔥  HỎA ẢNH — TA SẼ BẢO VỆ NGÔI LÀNG NÀY! 🔥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #140000, #880000, #ff5500, #ffffff, #ff5500, #880000, #140000);
                color: #fff; padding: 14px 36px; border-radius: 9px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 55px #cc2200, 0 0 85px #ff5500; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #ffaa44; white-space: nowrap;
                font-style: italic; letter-spacing: 1px;
                animation: fadeOutUp 2.6s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2600);
                                }
                            }

                            // === TÍCH TẦNG THUẬT ẤN (55% mỗi tick) ===
                            if (Math.random() < 0.55 && S.aliveE.length > 0) {
                                S.p._hznStacks = Math.min(5, S.p._hznStacks + 1);

                                // --- TẦNG 3: ENMA KONGŌNYOI — GẬY THẦN KÉO DÀI ---
                                if (S.p._hznStacks === 3) {
                                    if (hznEl) {
                                        hznEl.classList.remove('hzn-active-staff');
                                        void hznEl.offsetWidth;
                                        hznEl.classList.add('hzn-active-staff');
                                        setTimeout(() => {
                                            if (hznEl) hznEl.classList.remove('hzn-active-staff');
                                        }, 950);
                                    }

                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0 || !target || target.currentHp <= 0) return;

                                        // 220% ATK — phá 50% Khiên, phần còn lại xuyên thẳng
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.2);
                                        if (target.shield > 0) {
                                            const halfShield = Math.floor(target.shield * 0.5);
                                            target.shield -= halfShield;
                                            dmg -= Math.floor(halfShield * 0.5);
                                        }
                                        target.currentHp -= Math.max(1, dmg);
                                        target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 1200);

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🐒 ENMA KONGŌNYOI — GẬY THẦN PHÁ THIÊN ĐỊA! 🪄";
                                            msg.style.cssText = `
                        position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #2e1400, #d4941f, #fff6cc, #d4941f, #2e1400);
                        color: #1a0000; padding: 10px 28px; border-radius: 22px; font-weight: 900;
                        font-size: 13px; box-shadow: 0 0 30px #d4941f, 0 0 55px rgba(185,130,40,0.6); z-index: 99999;
                        border: 1.5px solid #fff6cc; white-space: nowrap; letter-spacing: 0.5px;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 1500);
                                        }
                                    }, 480);
                                }

                                // --- TẦNG 5: SHIKI FŪJIN — TỬ THẦN PHONG ẤN ---
                                if (S.p._hznStacks >= 5) {
                                    S.p._hznStacks = 0;

                                    if (hznEl) {
                                        hznEl.classList.remove('hzn-active-shikifujin');
                                        void hznEl.offsetWidth;
                                        hznEl.classList.add('hzn-active-shikifujin');
                                        setTimeout(() => {
                                            if (hznEl) hznEl.classList.remove('hzn-active-shikifujin');
                                        }, 2000);
                                    }

                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0 || !target || target.currentHp <= 0) return;

                                        // Sát thương CHUẨN 360% ATK — bỏ qua hoàn toàn Khiên
                                        target.shield = 0;
                                        const trueDmg = Math.floor(S.p.atk * S.dMult * 3.6);
                                        target.currentHp -= trueDmg;

                                        // Phong ấn: giảm vĩnh viễn 25% ATK (1 lần/kẻ địch)
                                        if (!target._hznSealed) {
                                            target._hznSealed = true;
                                            target.atk = Math.floor(target.atk * 0.75);
                                        }

                                        // Chi phí tế mạng: Hiruzen mất 12% HP tối đa
                                        S.p.currentHp = Math.max(1, S.p.currentHp - Math.floor(S.p.maxHp * 0.12));

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💀 SHIKI FŪJIN — TỬ THẦN PHONG ẤN! TÂM NGUYỆN CỦA HIRUZEN! 💜";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #000000, #250045, #7700bb, #ffffff, #7700bb, #250045, #000000);
                        color: #fff; padding: 14px 40px; border-radius: 10px; font-weight: 900;
                        font-size: 15px; box-shadow: 0 0 55px #6600cc, 0 0 95px #aa00ff; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #cc88ff; white-space: nowrap;
                        letter-spacing: 1.5px; font-style: italic;
                        animation: fadeOutUp 3s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 3000);
                                        }
                                    }, 850);
                                }
                            }
                        }
});

BattleSkills.add(2, "deidara_akatsuki", function (S) {
    const { now } = S;
    if (S.p.id === 'deidara_akatsuki' && Math.random() < 0.20) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% thì ném C3
                            const deiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .deidara-container`);

                            // Kích hoạt class CSS Animation
                            if (deiEl) {
                                deiEl.classList.remove('deidara-active-c1', 'deidara-active-c3');
                                void deiEl.offsetWidth; // Force reflow
                                deiEl.classList.add(isUltimate ? 'deidara-active-c3' : 'deidara-active-c1');

                                setTimeout(() => {
                                    if (deiEl) deiEl.classList.remove('deidara-active-c1', 'deidara-active-c3');
                                }, isUltimate ? 3200 : 1500);
                            }

                            if (isUltimate) {
                                // === TUYỆT KỸ C3: SÁT THƯƠNG DIỆN RỘNG HỦY DIỆT ===
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Xóa sạch khiên của địch
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK AoE
                                    enemy.stunnedUntil = now + 1500; // Choáng 1.5s do dư chấn

                                    // Lửa vụ nổ thiêu đốt
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Tự bọc đất sét bảo vệ bản thân (20% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // Hiệu ứng UI Text rực rỡ nổi lên
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💥 NGHỆ THUẬT LÀ SỰ BÙNG NỔ! KATSU!! 💥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330000, #ff4500, #ffff00, #ff4500, #330000);
                color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 40px #ff4500, 0 0 60px #ffff00; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG C1: CHIM ĐẤT SÉT NỔ ===
                                // Gây sát thương lên 2 kẻ địch ngẫu nhiên
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                targets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK

                                    // Thiêu đốt nhẹ
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // Hiệu ứng UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🕊️ C1: CHIM ĐẤT SÉT! KATSU! 💣";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #ff8c00, #1a0000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff8c00; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ffdd00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "pain_tendo", function (S) {
    const { now, target } = S;
    if (S.p.id === 'pain_tendo') {
                            if (S.p._painCharge === undefined) S.p._painCharge = 0;
                            if (S.p._painChibakuUsed === undefined) S.p._painChibakuUsed = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const haveEnemies = S.aliveE.length > 0;

                            S.p._painCharge = Math.min(3, S.p._painCharge + 1);
                            const lowHpChibaku = hpRatio <= 0.40 && !S.p._painChibakuUsed;

                            if (haveEnemies && (S.p._painCharge >= 3 || lowHpChibaku || Math.random() < 0.22)) {
                                const useChibaku = S.p._painCharge >= 3 || lowHpChibaku;
                                S.p._painCharge = 0;

                                // Kích hoạt CSS Animation
                                const ptEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .pain-tendo-container`);
                                if (ptEl) {
                                    ptEl.classList.remove('pt-active-shinra', 'pt-active-chibaku');
                                    void ptEl.offsetWidth; // Reflow
                                    ptEl.classList.add(useChibaku ? 'pt-active-chibaku' : 'pt-active-shinra');
                                    setTimeout(() => {
                                        if (ptEl) ptEl.classList.remove('pt-active-shinra', 'pt-active-chibaku');
                                    }, useChibaku ? 2500 : 800);
                                }

                                if (useChibaku) {
                                    // === CHIBAKU TENSEI ===
                                    S.p._painChibakuUsed = true;

                                    // Delay sát thương để khớp với lúc cục đá nổ trong CSS (khoảng 2000ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;
                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8);
                                                enemy.stunnedUntil = now + 1200;
                                                if (!enemy.burns) enemy.burns = [];
                                                enemy.burns.push({
                                                    damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                                    remaining: 3
                                                });
                                            }
                                        });
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.12));
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                                    }, 2000);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌑 ĐỊA TÁT THIÊN TINH... CHIBAKU TENSEI!";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #4b0082, #000);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 15px; box-shadow: 0 0 35px #4b0082, 0 0 50px #000; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #8a2be2; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                } else {
                                    // === SHINRA TENSEI ===
                                    const mainTarget = target || S.aliveE[0];
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget).sort(() => 0.5 - Math.random()).slice(0, 2);

                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4);
                                        mainTarget.stunnedUntil = now + 800;
                                        if (!mainTarget.burns) mainTarget.burns = [];
                                        mainTarget.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                            remaining: 3
                                        });
                                    }

                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.9);
                                    });

                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌀 THẦN LA THIÊN CHINH! (SHINRA TENSEI)";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001133, #00aaff, #001133);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #00aaff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "venom_spiderman3", function (S) {
    const { now, target } = S;
    if (S.p.id === 'venom_spiderman3' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const isRage = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const venomEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .venom-container`);

                            // 1. Kích hoạt Animation CSS
                            if (venomEl) {
                                venomEl.classList.remove('vnm-active-bite', 'vnm-active-rage');
                                void venomEl.offsetWidth; // Reflow
                                venomEl.classList.add(isRage ? 'vnm-active-rage' : 'vnm-active-bite');
                                setTimeout(() => {
                                    if (venomEl) venomEl.classList.remove('vnm-active-bite', 'vnm-active-rage');
                                }, isRage ? 2000 : 1200);
                            }

                            if (isRage) {
                                // === TUYỆT KỸ: RAGE WEB BURST ===
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK AoE
                                        enemy.atk = Math.floor(enemy.atk * 0.80); // Giảm 20% ATK của địch
                                    }
                                });

                                // Tự tạo khiên 20% HP
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // Bảng Text UI Tuyệt Kỹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🕸️ WE ARE VENOM!!! 🕸️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #330066, #8b0000, #330066, #000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                box-shadow: 0 0 40px #4b0082, 0 0 60px #8b0000; z-index: 99999;
                text-shadow: 0 0 10px #fff; border: 2px solid #4b0082; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // === KỸ NĂNG THƯỜNG: BITE & LIFESTEAL ===
                                const mainTarget = target || S.aliveE[0];
                                if (mainTarget) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 3.0); // 300% ATK

                                    // Tính toán sát thương phá khiên
                                    if (mainTarget.shield > 0) {
                                        let blocked = Math.min(mainTarget.shield, dmg);
                                        mainTarget.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                    }

                                    mainTarget.currentHp -= Math.max(1, dmg);
                                    mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s

                                    // Hút máu 50% sát thương
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(dmg * 0.5));

                                    // Bảng Text UI Chiêu Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🩸 SYMBIOTE DEVOUR! 🦷";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #4b0082, #111);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                    box-shadow: 0 0 25px #4b0082; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #8b0000; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "okarun_dandadan", function (S) {
    const { now, target } = S;
    if (S.p.id === 'okarun_dandadan' && S.aliveE.length > 0) {
    if (S.p._okrnStack === undefined) {
        S.p._okrnStack = 0;
        S.p._okrnAwakened = false;
        S.p._okrnOverdrive = 0;
    }

    const okEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .okr2-wrap`);
    const okSync = (s) => {
        if (!okEl) return;
        okEl.setAttribute('data-s', s);
        if (S.p._okrnAwakened) okEl.classList.add('okr2-turbo');
    };
    const okFx = (cls, ms) => {
        if (!okEl) return;
        clearTimeout(S.p._okrnFxT);
        okEl.classList.remove('okr2-ult', 'okr2-dash');
        void okEl.offsetWidth; // reflow để chạy lại animation
        okEl.classList.add(cls);
        S.p._okrnFxT = setTimeout(() => okEl.classList.remove(cls), ms);
    };
    const okToast = (text, ms, big) => {
        const bt = document.getElementById('battle-title');
        if (!bt) return;
        const msg = document.createElement('div');
        msg.innerText = text;
        msg.style.cssText = `
            position: fixed; bottom: ${big ? 35 : 78}px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #12041c, #7a00ff, #ff0044, #ffcc00, #ff0044, #7a00ff, #12041c);
            color: #fff; padding: ${big ? '13px 30px' : '8px 20px'}; border-radius: 999px;
            font-weight: 900; font-size: ${big ? 16 : 13}px; letter-spacing: 0.8px;
            box-shadow: 0 0 36px rgba(255, 0, 68, 0.75), 0 0 72px rgba(180, 0, 255, 0.55);
            text-shadow: 0 0 8px #000, 0 0 16px rgba(255, 204, 0, 0.9);
            border: 1px solid rgba(255, 230, 120, 0.8); white-space: nowrap;
            pointer-events: none; z-index: 99999;
            animation: okr2-text-pop ${ms}ms ease-out forwards;
        `;
        bt.appendChild(msg);
        setTimeout(() => msg.remove(), ms);
    };

    const momo = S.aliveP.find(a => a.id === 'momo_ayase_psychic' && a.currentHp > 0);

    // 1. Nhập Thể: HP <= 30% (1 lần/trận)
    let awoke = false;
    if (!S.p._okrnAwakened && S.p.currentHp > 0 && (S.p.currentHp / S.p.maxHp) <= 0.30) {
        awoke = true;
        S.p._okrnAwakened = true;
        S.p._okrnStack = 5;       // tung Eloim Essaim ngay
        S.p._okrnOverdrive = 3;   // 3 lần tích tầng kế tiếp nhân đôi
        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);
    }

    // 2. Sát thương cộng thêm theo tầng Tốc Độ (4%/tầng)
    if (S.p._okrnStack > 0) {
        target.currentHp -= Math.floor(S.p.atk * S.dMult * 0.04 * S.p._okrnStack);
    }

    // 3. Tích tầng
    if (S.p._okrnStack < 5) {
        S.p._okrnStack = Math.min(5, S.p._okrnStack + (S.p._okrnOverdrive > 0 ? 2 : 1));
        if (S.p._okrnOverdrive > 0) S.p._okrnOverdrive--;
    }

    if (S.p._okrnStack >= 5) {
        // ===== ELOIM ESSAIM: Trùm Ẩn giáng lâm =====
        S.p._okrnStack = 0;
        const focus = S.aliveE.reduce((a, b) => (a.currentHp < b.currentHp ? a : b));
        const ultMult = momo ? 1.2 : 1;
        focus.stunnedUntil = now + 1800;

        okSync(5);
        okFx('okr2-ult', 1500);
        setTimeout(() => okSync(S.p._okrnStack), 1500);

        okToast(
            awoke ? "👹 TURBO GRANNY NHẬP THỂ!! ELOIM ESSAIM!! 👹"
                  : (momo ? "👻 OKARUN × MOMO: ELOIM ESSAIM — SIÊU TỐC ĐÔI! ⚡"
                          : "👻 ELOIM ESSAIM — TRÙM ẨN GIÁNG LÂM! ⚡"),
            1700, true
        );

        // 3 nhát chém khớp nhịp animation (0.48s / 0.66s / 0.86s)
        [{ m: 0.9, d: 480 }, { m: 0.9, d: 660 }, { m: 2.0, d: 860 }].forEach((s, i) => {
            setTimeout(() => {
                if (S.p.currentHp <= 0) return;
                const t = focus.currentHp > 0 ? focus : S.aliveE.find(e => e.currentHp > 0);
                if (!t) return;

                if (i === 0) t.shield = 0; // nhát đầu phá khiên
                t.currentHp -= Math.floor(S.p.atk * S.dMult * s.m * ultMult); // sát thương chuẩn
                if (i < 2) return;

                // --- Nhát cuối: lan sát thương, đốt, hồi máu ---
                S.aliveE.filter(e => e !== t && e.currentHp > 0)
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 2)
                    .forEach(e => {
                        let splashDmg = Math.floor(S.p.atk * S.dMult * 1.1);
                        if (e.shield > 0) {
                            const blocked = Math.min(e.shield, splashDmg);
                            e.shield -= blocked;
                            splashDmg -= blocked;
                        }
                        e.currentHp -= Math.max(1, splashDmg);
                    });

                if (t.currentHp > 0) {
                    if (!t.burns) t.burns = [];
                    t.burns.push({ damage: Math.floor(S.p.atk * S.dMult * 0.3), remaining: 3 });
                }

                let healPct = 0.10;
                if (t.currentHp <= 0) { // hạ gục
                    healPct += 0.08;
                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                    S.p._okrnStack = Math.min(4, S.p._okrnStack + 2);
                    okSync(S.p._okrnStack);
                }
                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * healPct));

                if (momo && momo.currentHp > 0) {
                    momo.currentHp = Math.min(momo.maxHp, momo.currentHp + Math.floor(momo.maxHp * 0.10));
                }
            }, s.d);
        });

    } else if (Math.random() < 0.16) {
        // ===== TURBO DASH: 2 nhát lướt nhanh =====
        const foes = [...S.aliveE].sort(() => 0.5 - Math.random());
        S.p._okrnStack = Math.min(4, S.p._okrnStack + 1);
        okSync(S.p._okrnStack);
        okFx('okr2-dash', 650);
        okToast("⚡ TURBO DASH!", 900, false);

        [200, 360].forEach((d, i) => {
            setTimeout(() => {
                if (S.p.currentHp <= 0) return;
                const t = foes[i % foes.length];
                if (t && t.currentHp > 0) t.currentHp -= Math.floor(S.p.atk * S.dMult * 0.75);
            }, d);
        });

    } else {
        okSync(S.p._okrnStack);
    }
}
});

BattleSkills.add(2, "vergil_awakened", function (S) {
    const { now } = S;
    if (S.p.id === 'vergil_awakened' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            // 1. Kích hoạt Animation CSS
                            const vaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vergil-awakened-container`);
                            if (vaEl) {
                                vaEl.classList.remove('va-active-jce');
                                void vaEl.offsetWidth; // Force reflow
                                vaEl.classList.add('va-active-jce');
                                setTimeout(() => {
                                    if (vaEl) vaEl.classList.remove('va-active-jce');
                                }, 2200);
                            }

                            // 2. Delay sát thương để khớp tiếng "Click" thu kiếm (khoảng 1000ms - 46% keyframe)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;

                                let killCount = 0;

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        enemy.shield = 0; // Phá nát mọi lớp khiên

                                        let dmg = Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK Chuẩn
                                        enemy.currentHp -= Math.max(1, dmg);

                                        enemy.stunnedUntil = now + 1500; // Ngưng đọng thời gian 1.5s
                                        enemy.atk = Math.floor(enemy.atk * 0.85); // Dấu ấn phán quyết trừ ATK

                                        if (enemy.currentHp <= 0) killCount++;
                                    }
                                });

                                // 3. Cơ chế hồi phục nếu có mạng hạ gục
                                if (killCount > 0) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);
                                }

                                // 4. Hiệu ứng Floating Text UI cực đoan
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ JUDGMENT CUT END... KẾT THÚC!! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #0044cc, #00d9ff, #0044cc, #000);
                color: #fff; padding: 12px 35px; border-radius: 4px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #00d9ff, 0 0 80px #fff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 2px solid #00d9ff; white-space: nowrap;
                letter-spacing: 3px;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }, 1000); // Khớp timing CSS
                        }
});

BattleSkills.add(2, "nakroth_aov", function (S) {
    const { now, target } = S;
    if (S.p.id === 'nakroth_aov') {

                            // === KHỞI TẠO STATE ===
                            if (S.p._nakCombo === undefined) S.p._nakCombo = 0; // Tầng Dấu Tử Thần (0-3)
                            if (S.p._nakKills === undefined) S.p._nakKills = 0; // Số lần hạ gục (0-5)
                            if (S.p._nakBaseAtk === undefined) S.p._nakBaseAtk = S.p.atk; // Lưu ATK gốc

                            // Tăng tầng mỗi lượt đánh
                            S.p._nakCombo++;

                            // ══════════════════════════════════════════════
                            // [PASSIVE 1] — KÍCH NỔ DẤU TỬ THẦN (đủ 3 tầng)
                            // ══════════════════════════════════════════════
                            if (S.p._nakCombo >= 3 && target && target.currentHp > 0) {
                                S.p._nakCombo = 0; // Reset tầng

                                // Nổ tung dấu: +160% ATK + Choáng 0.8s
                                const markDmg = Math.floor(S.p.atk * S.dMult * 1.6);
                                target.currentHp -= markDmg;
                                target.stunnedUntil = now + 800;

                                // Kiểm tra kill từ dấu
                                if (target.currentHp <= 0 && S.p._nakKills < 5) {
                                    S.p._nakKills++;
                                    S.p.atk = Math.floor(S.p._nakBaseAtk * (1 + S.p._nakKills * 0.06));
                                }

                                // Hiệu ứng: "Dấu Tử Thần Kích Nổ"
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = `💀 DẤU TỬ THẦN! ×${S.p._nakKills > 0 ? S.p._nakKills + ' DIỆT' : ''}`;
                                    msg.style.cssText = `
                position: fixed; bottom: 22px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0008, #cc0033, #1a0008);
                color: #ffc0cb; padding: 7px 20px; border-radius: 30px;
                font-weight: 900; font-size: 13px; z-index: 99999;
                box-shadow: 0 0 22px rgba(200,0,60,0.7);
                border: 1px solid rgba(255,120,150,0.4);
                white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }

                            // ══════════════════════════════════════════════
                            // [PASSIVE 2] — VŨ ĐIỆU TỬ THẦN: KHAI TỬ (25%)
                            // ══════════════════════════════════════════════
                            if (Math.random() < 0.25 && target && target.currentHp > 0) {

                                // Chuỗi 3 nhát liên hoàn lên mục tiêu chính
                                const slash1 = Math.floor(S.p.atk * S.dMult * 1.2);
                                const slash2 = Math.floor(S.p.atk * S.dMult * 1.5);
                                const slash3 = Math.floor(S.p.atk * S.dMult * 2.0);
                                target.currentHp -= (slash1 + slash2 + slash3);

                                // Kiểm tra Đòn Xử Tử (mục tiêu dưới 25% HP trước khi nhận đòn)
                                const executeBonus = (target.currentHp / target.maxHp) < 0.25 ?
                                    Math.floor(S.p.atk * S.dMult * 1.2) :
                                    0;
                                if (executeBonus > 0) target.currentHp -= executeBonus;

                                // Quay liêm: AoE 130% ATK lên TẤT CẢ địch còn sống
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.3);
                                    }
                                });

                                // Kiểm tra kill sau combo → stack Săn Mồi
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp <= 0 && S.p._nakKills < 5) {
                                        S.p._nakKills++;
                                        S.p.atk = Math.floor(S.p._nakBaseAtk * (1 + S.p._nakKills * 0.06));
                                    }
                                });

                                // Class berserk cho avatar
                                const nakEl = document.querySelector('.nakroth-container');
                                if (nakEl) {
                                    nakEl.classList.add('nak-berserk');
                                    setTimeout(() => nakEl.classList.remove('nak-berserk'), 1800);
                                }

                                // Hiệu ứng UI xịn
                                if (document.getElementById('battle-title')) {
                                    const hasExecute = executeBonus > 0;
                                    const killCount = S.p._nakKills;

                                    const msg = document.createElement('div');
                                    msg.innerHTML = hasExecute ?
                                        `⚔️ VŨ ĐIỆU TỬ THẦN! 🔴 XỬ TỬ!!${killCount > 0 ? ` (+${killCount * 6}% ATK)` : ''}` :
                                        `⚔️ VŨ ĐIỆU TỬ THẦN! 💀 Gươm Hành Quyết!${killCount > 0 ? ` (+${killCount * 6}% ATK)` : ''}`;

                                    msg.style.cssText = `
                position: fixed; bottom: 30px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg,
                    #0d0005, ${hasExecute ? '#ff0033, #ff6600' : '#cc0044, #660033'}, #0d0005);
                color: #fff; padding: 10px 28px; border-radius: 10px;
                font-weight: 900; font-size: ${hasExecute ? '16px' : '14px'};
                box-shadow: 0 0 ${hasExecute ? '45px #ff0033' : '30px #cc0044'};
                z-index: 99999;
                text-shadow: 0 0 10px rgba(255,80,80,0.9);
                border: 2px solid rgba(255,${hasExecute ? '100' : '60'},80,0.5);
                white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), hasExecute ? 2200 : 1800);
                                }

                                // Reset combo sau khi combo lớn kích hoạt
                                S.p._nakCombo = 0;
                            }
                        }
});

BattleSkills.add(3, "churo_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'churo_mythic') {
                            // Khởi tạo stack để biết đã kích hoạt hay chưa
                            if (!S.p._churoStacks) S.p._churoStacks = 0;
                            S.p._churoStacks = Math.min(3, S.p._churoStacks + 1);

                            const hasDeku = S.aliveP.some(ally => ally.id && ally.id.includes('deku') && ally.currentHp > 0);
                            const procRate = hasDeku ? 0.25 : 0.18;
                            const lastSmash = (S.p.currentHp / S.p.maxHp) <= 0.35;
                            const heroicBurst = (S.p.currentHp / S.p.maxHp) >= 0.70;

                            // Kích hoạt khi đủ stack hoặc ngẫu nhiên, hoặc HP thấp bắt buộc
                            const forcedProc = S.p._churoStacks >= 3 || lastSmash;

                            if ((forcedProc || Math.random() < procRate) && S.aliveE.length > 0) {
                                S.p._churoStacks = 0;

                                // Kích hoạt animation CSS
                                const churoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .churo-mythic-container`);
                                if (churoEl) {
                                    churoEl.classList.remove('churo-active', 'churo-active-last');
                                    void churoEl.offsetWidth; // force reflow
                                    churoEl.classList.add(lastSmash ? 'churo-active-last' : 'churo-active');
                                    setTimeout(() => {
                                        if (churoEl) churoEl.classList.remove('churo-active', 'churo-active-last');
                                    }, lastSmash ? 1500 : 1200);
                                }

                                // Xác định mục tiêu chính
                                const mainTarget = target || S.aliveE[0];
                                const otherEnemies = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);

                                // Sát thương chính
                                const mainMult = lastSmash ? 4.3 : 3.0;
                                let mainDmg = Math.floor(S.p.atk * S.dMult * mainMult);

                                // Nếu có Deku, tăng sát thương chính thêm 0.5 lần (tương đương +50% ATK)
                                if (hasDeku) {
                                    mainDmg = Math.floor(mainDmg * 1.5);
                                }

                                if (mainTarget) {
                                    mainTarget.currentHp -= mainDmg;
                                    mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0, now + (lastSmash ? 1600 : 1200));
                                }

                                // Sát thương sóng áp lực
                                const splashCount = lastSmash ? 3 : 2;
                                const splashMult = lastSmash ? 1.6 : 1.2;
                                const splashTargets = otherEnemies
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, splashCount);

                                splashTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
                                });

                                // Nếu là Last Smash, bồi thêm sát thương AoE toàn bộ địch
                                if (lastSmash) {
                                    otherEnemies.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.6);
                                    });
                                    // Hồi máu
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.12));
                                }

                                // Tạo khiên
                                const shieldMult = lastSmash ? 0.18 : 0.08;
                                const shieldAmount = Math.floor(S.p.maxHp * shieldMult);
                                S.p.shield = (S.p.shield || 0) + shieldAmount;

                                // Khiên toàn đội
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.08);
                                    }
                                });

                                // Buff đặc biệt nếu có Deku
                                if (hasDeku) {
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.05);
                                        }
                                    });
                                    // Buff ATK cho Churo và Deku
                                    S.p.atk = Math.floor(S.p.atk * 1.10);
                                    const dekuAlly = S.aliveP.find(ally => ally.id && ally.id.includes('deku') && ally.currentHp > 0);
                                    if (dekuAlly) {
                                        dekuAlly.atk = Math.floor(dekuAlly.atk * 1.10);
                                    }
                                }

                                // Hiệu ứng Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    let msgText = "";
                                    if (lastSmash) {
                                        msgText = hasDeku ?
                                            "💥 UNITED STATES OF SMASH! PLUS ULTRA!! 💥" :
                                            "💥 LAST SMASH! SYMBOL OF PEACE!! 💥";
                                    } else if (hasDeku) {
                                        msgText = "🟡 SYMBOL OF PEACE: DEKU RESONANCE!";
                                    } else {
                                        msgText = "⭐ CHURO: UNITED STATES OF SMASH!";
                                    }
                                    msg.innerText = msgText;
                                    msg.style.cssText = `
                position: fixed;
                bottom: 35px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #1b2a4a, #ffd54f, #ffffff, #ffd54f, #1b2a4a);
                color: #000;
                padding: 10px 26px;
                border-radius: 30px;
                font-weight: 900;
                font-size: 15px;
                box-shadow: 0 0 30px rgba(255, 215, 0, 0.75);
                z-index: 99999;
                text-shadow: 0 0 5px #fff;
                border: 2px solid #fff;
                white-space: nowrap;
                pointer-events: none;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }
                        }
});

BattleSkills.add(3, "ace_op", function (S) {
    const { now, target } = S;
    if (S.p.id === 'ace_op') {
                            // Kiểm tra revive (chỉ 1 lần)
                            if (S.p._aceReviveUsed === undefined) S.p._aceReviveUsed = false;

                            // Nếu HP về 0 và chưa revive
                            if (S.p.currentHp <= 0 && !S.p._aceReviveUsed) {
                                S.p._aceReviveUsed = true;
                                S.p.currentHp = 1; // Không chết ngay

                                // Kích hoạt trạng thái "Nhiệt Huyết Cuối Cùng"
                                const aceEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ace-op-container`);
                                if (aceEl) {
                                    aceEl.classList.add('ace-op-revive');
                                }

                                // Buff ATK +50%, Khiên Hỏa 35% HP, miễn nhiễm sát thương 1 lượt
                                S.p.atk = Math.floor(S.p.atk * 1.50);
                                S.p.shield = Math.floor(S.p.maxHp * 0.35);
                                S.p._aceInvincible = true;

                                // Sau 1 lượt (sẽ được xử lý ở cuối vòng lặp hoặc qua setTimeout)
                                // Dùng setTimeout để delay 1 lượt ~ 1.2s (tương đương 1 tick battle)
                                setTimeout(() => {
                                    if (S.p._aceInvincible && S.p.currentHp > 0) {
                                        // Gây 500% ATK sát thương chuẩn lên TOÀN BỘ địch
                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0;
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 5.0);
                                                enemy.stunnedUntil = now + 1500;
                                                if (!enemy.burns) enemy.burns = [];
                                                enemy.burns.push({
                                                    damage: Math.floor(S.p.atk * S.dMult * 0.20),
                                                    remaining: 3
                                                });
                                            }
                                        });

                                        // Text UI – "Ngọn Lửa Bất Diệt"
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🔥 NGỌN LỬA CỦA TA SẼ KHÔNG BAO GIỜ TẮT! 🔥";
                                            msg.style.cssText = `
                        position: fixed;
                        bottom: 35px;
                        left: 50%;
                        transform: translateX(-50%);
                        background: linear-gradient(90deg, #1a0000, #ff4400, #ffcc00, #ff4400, #1a0000);
                        color: #fff;
                        padding: 14px 32px;
                        border-radius: 12px;
                        font-weight: 900;
                        font-size: 17px;
                        letter-spacing: 1px;
                        box-shadow: 0 0 50px #ff4400, 0 0 80px #ffcc00;
                        z-index: 99999;
                        text-shadow: 0 0 10px #000;
                        border: 2px solid #ffcc00;
                        white-space: nowrap;
                        animation: fadeOutUp 2.5s ease-out forwards;
                    `;
                                            document.getElementById('battle-title').appendChild(msg);
                                            setTimeout(() => msg.remove(), 2800);
                                        }

                                        // Ace tự thiêu, kết thúc
                                        S.p.currentHp = 0;
                                        S.p._aceInvincible = false;
                                        if (aceEl) aceEl.classList.remove('ace-op-revive');
                                    }
                                }, 1200); // 1 tick battle ~ 1.2s

                                // Thông báo revive ngay lập tức
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💥 ACE KHÔNG CHẤP NHẬN CÁI CHẾT! NGỌN LỬA CUỒNG NỘ!";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 25px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #ff2200, #ff8800, #ff2200, #000);
                color: #fff;
                padding: 10px 28px;
                border-radius: 8px;
                font-weight: 900;
                font-size: 14px;
                box-shadow: 0 0 30px #ff2200;
                z-index: 99999;
                text-shadow: 0 0 8px #000;
                border: 2px solid #ffcc00;
                white-space: nowrap;
                animation: fadeOutUp 1.8s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }

                            // Nếu đang trong trạng thái bất tử, bỏ qua damage (đã xử lý bằng shield và invincible)
                            // Hành động bình thường: 22% tỷ lệ Hỏa Quyền
                            if (S.p.currentHp > 0 && Math.random() < 0.22 && target) {
                                // Kích hoạt animation skill
                                const aceEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ace-op-container`);
                                if (aceEl) {
                                    aceEl.classList.remove('ace-op-active');
                                    void aceEl.offsetWidth;
                                    aceEl.classList.add('ace-op-active');
                                    setTimeout(() => aceEl.classList.remove('ace-op-active'), 900);
                                }

                                // Sát thương Hỏa Quyền (180% ATK)
                                let dmg = Math.floor(S.p.atk * S.dMult * 1.8);
                                if (target.shield > 0) {
                                    let blocked = Math.min(target.shield, dmg);
                                    target.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(target.shieldStat)));
                                }
                                target.currentHp -= Math.max(1, dmg);

                                // Thiêu đốt (12% ATK/s trong 3s)
                                if (!target.burns) target.burns = [];
                                target.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });

                                // Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 HỎA QUYỀN!";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 25px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0a00, #ff5500, #ff9900, #ff5500, #4a0a00);
                color: #fff;
                padding: 8px 24px;
                border-radius: 20px;
                font-weight: 900;
                font-size: 14px;
                box-shadow: 0 0 20px #ff4400;
                z-index: 99999;
                text-shadow: 0 0 6px #000;
                border: 1px solid #ffcc00;
                white-space: nowrap;
                animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1300);
                                }
                            }
                        }
});

BattleSkills.add(3, "taka_rina_duo", function (S) {
    if (S.p.id === 'taka_rina_duo' && Math.random() < 0.22) {

                            // --- KÍCH HOẠT HOẠT ẢNH CSS ---
                            const duoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .taka-rina-v2-container`);
                            if (duoEl) {
                                duoEl.classList.remove('tr-v2-active');
                                void duoEl.offsetWidth; // Force reflow để reset animation
                                duoEl.classList.add('tr-v2-active');
                                setTimeout(() => {
                                    if (duoEl) duoEl.classList.remove('tr-v2-active');
                                }, 1500);
                            }

                            // --- SÁT THƯƠNG + THIÊU ĐỐT (Taka) ---
                            let targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            targets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            });

                            // --- KHIÊN TOÀN ĐỘI (Rina) ---
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.15);
                                }
                            });

                            // --- HỒI MÁU CHO ĐỒNG ĐỘI THẤP NHẤT (Rina) ---
                            const aliveAllies = S.aliveP.filter(a => a.currentHp > 0 && a.id !== S.p.id);
                            if (aliveAllies.length > 0) {
                                const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                    (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                );
                                lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(lowestAlly.maxHp * 0.15));
                            }

                            // --- HIỆU ỨNG TEXT UI BÙNG NỔ ---
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌸 SINH TỬ GIAO HÒA! – HỎA THIÊU CỎ CÂY! 🌿";
                                msg.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 28px;
            border-radius: 14px;
            background: linear-gradient(135deg, #ff4d00, #ffaa00, #4caf50, #00bcd4);
            color: #fff;
            font-weight: 900;
            font-size: 16px;
            letter-spacing: 0.5px;
            text-shadow: 0 0 10px rgba(0,0,0,0.7);
            box-shadow: 0 0 30px rgba(255, 80, 0, 0.7), 0 0 60px rgba(0, 200, 100, 0.4);
            border: 2px solid rgba(255,255,255,0.4);
            z-index: 99999;
            white-space: nowrap;
            pointer-events: none;
            animation: fadeOutUp 1.2s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(3, "obanai_iguro_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'obanai_iguro_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            if (S.p._obanaiSnakeMarks === undefined) S.p._obanaiSnakeMarks = 0;

                            const mainTarget = target || S.aliveE[0];
                            if (!mainTarget) return BattleSkills.STOP;

                            const isFinisher =
                                S.p._obanaiSnakeMarks >= 2 ||
                                (mainTarget.currentHp / mainTarget.maxHp) <= 0.35;

                            const obanaiEl = document.querySelector(
                                `.fighter[data-id="${S.p.id}"] .obanai-unit-container`
                            );

                            if (obanaiEl) {
                                obanaiEl.classList.remove('obanai-active-coil', 'obanai-active-finisher');
                                void obanaiEl.offsetWidth;
                                obanaiEl.classList.add(
                                    isFinisher ? 'obanai-active-finisher' : 'obanai-active-coil'
                                );

                                setTimeout(() => {
                                    obanaiEl.classList.remove('obanai-active-coil', 'obanai-active-finisher');
                                }, isFinisher ? 1750 : 1250);
                            }

                            if (isFinisher) {
                                S.p._obanaiSnakeMarks = 0;

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || mainTarget.currentHp <= 0) return;

                                    mainTarget.shield = 0;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.3);
                                    mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0, now + 1000);

                                    if (!mainTarget.burns) mainTarget.burns = [];
                                    mainTarget.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                        remaining: 2
                                    });

                                    const woundedEnemy = S.aliveE
                                        .filter(enemy => enemy !== mainTarget && enemy.currentHp > 0)
                                        .sort((a, b) => (a.currentHp / a.maxHp) - (b.currentHp / b.maxHp))[0];

                                    if (woundedEnemy) {
                                        woundedEnemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.05);
                                    }

                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                                }, 900);
                            } else {
                                S.p._obanaiSnakeMarks++;

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0 || mainTarget.currentHp <= 0) return;

                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.9);
                                    mainTarget.stunnedUntil = Math.max(mainTarget.stunnedUntil || 0, now + 500);

                                    if (!mainTarget.burns) mainTarget.burns = [];
                                    mainTarget.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 2
                                    });

                                    const sideTarget = S.aliveE
                                        .filter(enemy => enemy !== mainTarget && enemy.currentHp > 0)
                                        .sort(() => 0.5 - Math.random())[0];

                                    if (sideTarget) {
                                        sideTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.65);
                                    }
                                }, 620);
                            }

                            const battleTitle = document.getElementById('battle-title');
                            if (battleTitle) {
                                const msg = document.createElement('div');
                                msg.innerText = isFinisher ?
                                    "🐍 NGŨ THỨC: TRƯỜNG XÀ UYỂN CHUYỂN!!" :
                                    `🐍 XÀ HÌNH TRẢM — XÀ ẤN ${S.p._obanaiSnakeMarks}/3`;

                                msg.style.cssText = `
            position: fixed;
            bottom: 32px;
            left: 50%;
            transform: translateX(-50%);
            padding: ${isFinisher ? '12px 30px' : '9px 24px'};
            border-radius: 999px;
            background: linear-gradient(90deg, #07130d, #176344, #8affc7, #176344, #07130d);
            color: #f4fff9;
            font-size: ${isFinisher ? '16px' : '14px'};
            font-weight: 900;
            letter-spacing: .7px;
            white-space: nowrap;
            pointer-events: none;
            z-index: 99999;
            border: 1px solid rgba(214,255,237,.9);
            box-shadow: 0 0 25px #58ffb2, 0 0 ${isFinisher ? '55px' : '38px'} rgba(87,255,181,.72);
            text-shadow: 0 0 7px #000, 0 0 15px #38d98a;
            animation: fadeOutUp ${isFinisher ? '1.7s' : '1.25s'} ease-out forwards;
        `;

                                battleTitle.appendChild(msg);
                                setTimeout(() => msg.remove(), isFinisher ? 1800 : 1350);
                            }
                        }
});

BattleSkills.add(3, "deku_100_fullcowl", function (S) {
    const { now, target } = S;
    if (S.p.id === 'deku_100_fullcowl') {
                            // Khởi tạo state nếu chưa có
                            if (S.p._duMomentum === undefined) S.p._duMomentum = 0;
                            if (S.p._duBaseAtk === undefined) S.p._duBaseAtk = S.p.atk;

                            // Tích tầng Smash Momentum (max 3)
                            S.p._duMomentum = Math.min(3, S.p._duMomentum + 1);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isOverdrive = hpRatio <= 0.40;
                            const forcedSmash = S.p._duMomentum >= 3 || isOverdrive;
                            const procNormal = Math.random() < 0.25; // 25% Delaware Smash

                            // Kiểm tra synergy (All Might hoặc Deku 50%)
                            const hasAllMight = S.aliveP.some(ally => ally.id === 'churo_mythic' || (ally.name && ally.name.includes('All Might')));
                            const hasDeku50 = S.aliveP.some(ally => ally.id === 'deku_50_percent' && ally.currentHp > 0);
                            const synergyActive = hasAllMight || hasDeku50;

                            // ----- Đòn thường: Delaware Smash (bình thường) -----
                            if (procNormal && !forcedSmash && target) {
                                // Gây thêm 180% ATK
                                let extraDmg = Math.floor(S.p.atk * S.dMult * 1.8);
                                target.currentHp -= extraDmg;
                                // Giảm 10% ATK của địch trong 2 lượt
                                if (!target._duDebuff) target._duDebuff = 0;
                                target._duDebuff = 2;
                                target.atk = Math.floor(target.atk * 0.9);

                                // UI thông báo
                                const msg = document.createElement('div');
                                msg.innerText = "💨 DELAWARE SMASH!";
                                msg.style.cssText = `
            position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #0b2f1a, #2ecc71, #0b2f1a);
            color: #fff; padding: 6px 20px; border-radius: 20px;
            font-weight: 900; font-size: 13px; box-shadow: 0 0 20px #2ecc71;
            z-index: 99999; border: 1px solid #aaffaa; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1100);
                            }

                            // ----- UNITED STATES OF SMASH (khi đủ tầng hoặc HP thấp) -----
                            if (forcedSmash && S.aliveE.length > 0) {
                                S.p._duMomentum = 0;

                                // Kích hoạt hoạt ảnh CSS
                                const duEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .deku-ultimate-container`);
                                if (duEl) {
                                    duEl.classList.remove('du-smash-active');
                                    void duEl.offsetWidth;
                                    duEl.classList.add('du-smash-active');
                                    setTimeout(() => duEl.classList.remove('du-smash-active'), 800);
                                }

                                const mainTarget = target || S.aliveE[0];
                                const mainMult = synergyActive ? 5.5 : 4.5; // 550% hoặc 450% ATK
                                const splashMult = 1.5; // 150% ATK lan toàn bộ

                                // Sát thương chính
                                if (mainTarget) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * mainMult);
                                    if (mainTarget.shield > 0) {
                                        let blocked = Math.min(mainTarget.shield, dmg);
                                        mainTarget.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                    }
                                    mainTarget.currentHp -= Math.max(1, dmg);
                                    mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                }

                                // Sóng xung kích toàn bộ kẻ địch
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== mainTarget && enemy.currentHp > 0) {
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
                                    }
                                });

                                // Tự tạo khiên 25% HP và hồi máu 12%
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.12));

                                // Synergy: thêm khiên 10% HP cho toàn đội
                                if (synergyActive) {
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.10);
                                        }
                                    });
                                }

                                // Hiệu ứng Text UI bùng nổ
                                const msg = document.createElement('div');
                                msg.innerText = synergyActive ?
                                    "💥 UNITED STATES OF SMASH!! PLUS ULTRA!!! 💥" :
                                    "💥 UNITED STATES OF SMASH!! 💥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(135deg, #0b2f1a, #00ffaa, #ffaa33, #ff3300);
            color: #fff; padding: 12px 30px; border-radius: 40px;
            font-weight: 900; font-size: 16px; letter-spacing: 1px;
            box-shadow: 0 0 35px #00ffaa, 0 0 60px rgba(255,80,0,0.8);
            text-shadow: 0 0 10px #000; border: 2px solid #fff;
            white-space: nowrap; z-index: 99999;
            animation: fadeOutUp 1.2s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }

                            // Xử lý debuff giảm ATK cho địch (tự động hết sau số lượt)
                            if (target && target._duDebuff) {
                                target._duDebuff--;
                                if (target._duDebuff <= 0) {
                                    target.atk = Math.floor(target.atk / 0.9); // khôi phục ATK cũ
                                    delete target._duDebuff;
                                }
                            }
                        }
});

BattleSkills.add(3, "jonathan_joestar", function (S) {
    const { now, target } = S;
    if (S.p.id === 'jonathan_joestar' && Math.random() < 0.20) {
                            const isOverdrive = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt tuyệt kỹ
                            const jjEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jonathan-container`);

                            // 1. Kích hoạt Animation CSS
                            if (jjEl) {
                                jjEl.classList.remove('jj-active-hamon', 'jj-active-overdrive');
                                void jjEl.offsetWidth; // Force reflow
                                jjEl.classList.add(isOverdrive ? 'jj-active-overdrive' : 'jj-active-hamon');
                                setTimeout(() => {
                                    if (jjEl) jjEl.classList.remove('jj-active-hamon', 'jj-active-overdrive');
                                }, isOverdrive ? 2000 : 1200);
                            }

                            if (isOverdrive) {
                                // === SUNLIGHT YELLOW OVERDRIVE ===
                                if (target) {
                                    target.shield = 0; // Phá sạch khiên của mục tiêu
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK Sát thương chuẩn
                                    target.stunnedUntil = now + 1500; // Đấm choáng váng 1.5s
                                }

                                // Tự thanh tẩy hiệu ứng Thiêu Đốt (burns)
                                if (S.p.burns) S.p.burns = [];

                                // Tạo khiên Hamon bằng 25% HP tối đa
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                // Hiệu ứng Text UI Bùng Nổ rực rỡ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "☀️ SUNLIGHT YELLOW OVERDRIVE!! ☀️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #b8860b, #ffd700, #ffffff, #ffd700, #b8860b);
                color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ffd700, 0 0 60px #ff8c00; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2100);
                                }

                            } else {
                                // === GỢN SÓNG HAMON BÌNH THƯỜNG ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                                    target.stunnedUntil = now + 1000; // Choáng 1s do tác động của Hamon
                                }

                                // Dùng sinh lực gợn sóng hồi 10% HP cho toàn đội
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.10));
                                    }
                                });

                                // Hiệu ứng Text UI Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌊 SÓNG RUNG ĐỘNG! HAMON!! ☀️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001144, #ff8c00, #001144);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ffd700; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ffd700; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1300);
                                }
                            }
                        }
});

BattleSkills.add(3, "minato_hokage", function (S) {
    const { now, target } = S;
    if (S.p.id === 'minato_hokage' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% HP kích hoạt Ultimate
                            const mntEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .minato-container`);

                            // 1. Kích hoạt Animation CSS
                            if (mntEl) {
                                mntEl.classList.remove('mnt-active-kunai', 'mnt-active-flash');
                                void mntEl.offsetWidth; // Force reflow
                                mntEl.classList.add(isUltimate ? 'mnt-active-flash' : 'mnt-active-kunai');
                                setTimeout(() => {
                                    if (mntEl) mntEl.classList.remove('mnt-active-kunai', 'mnt-active-flash');
                                }, isUltimate ? 1600 : 800);
                            }

                            if (isUltimate) {
                                // === TUYỆT KỸ: PHI LÔI THẦN - RASENGAN ===
                                // Delay sát thương để khớp lúc Minato dịch chuyển xuất hiện (khoảng 1100ms - 70% keyframe)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Xác định mục tiêu chính
                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Tốc độ ánh sáng xuyên phá mọi lớp Khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK Sát thương chuẩn
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                    }

                                    // Sát thương kích nổ Kunai lên toàn bộ kẻ địch còn lại
                                    S.aliveE.forEach(enemy => {
                                        if (enemy !== mainTarget && enemy.currentHp > 0) {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                        }
                                    });

                                    // Minato tự bọc Khiên sinh tồn bằng 25% HP tối đa
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                    // Hiệu ứng Text UI Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⚡ TIA CHỚP VÀNG CỦA LÀNG LÁ! RASENGAN!! ⚡";
                                        msg.style.cssText = `
                    position: fixed;
                    bottom: 35px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ffcc00, #ffffff, #ffcc00, #111);
                    color: #000;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-weight: 900;
                    font-size: 16px;
                    box-shadow: 0 0 40px #ffcc00, 0 0 60px #ffffff;
                    z-index: 99999;
                    text-shadow: 0 0 5px #fff;
                    border: 2px solid #fff;
                    white-space: nowrap;
                    animation: fadeOutUp 1.6s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1100);

                            } else {
                                // === KỸ NĂNG THƯỜNG: PHI LÔI THẦN KUNAI ===
                                // Chọn tối đa 3 kẻ địch ngẫu nhiên
                                const kunaiTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                                kunaiTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK
                                });

                                // Hiệu ứng Text UI Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🗡️ PHI LÔI THẦN THUẬT! 🗡️";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 25px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #001133, #ffcc00, #001133);
                color: #fff;
                padding: 8px 25px;
                border-radius: 20px;
                font-weight: 900;
                font-size: 14px;
                box-shadow: 0 0 25px #ffcc00;
                z-index: 99999;
                text-shadow: 0 0 5px #000;
                border: 1px solid #fff;
                white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "orochimaru_war4", function (S) {
    const { pTeam } = S;
    if (S.p.id === 'orochimaru_war4' && Math.random() < 0.20) {
                            const isLowHp = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const dmgMult = isLowHp ? 3.5 : 2.4;

                            // 1. Rắn cắn 3 mục tiêu ngẫu nhiên
                            let snakeTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                            snakeTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);

                                // Hạ độc (Tương tự hiệu ứng burns)
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            });

                            // 2. Cơ thể White Zetsu: Tự hồi HP
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                            // 3. Cơ chế Uế Thổ Chuyển Sinh khi máu thấp
                            let revivedName = "";
                            let usedEdo = false;

                            if (isLowHp) {
                                // Tìm đồng đội đã chết trong đội (dựa vào toàn bộ pTeam, không phải aliveP)
                                let deadAllies = pTeam.filter(ally => ally.currentHp <= 0);

                                if (deadAllies.length > 0) {
                                    // Hồi sinh 1 người ngẫu nhiên
                                    let toRevive = deadAllies[Math.floor(Math.random() * deadAllies.length)];
                                    toRevive.currentHp = Math.floor(toRevive.maxHp * 0.50);
                                    toRevive._deadProcessed = false; // Reset lại cờ để có thể xử lý death effect khác sau này
                                    revivedName = toRevive.name;
                                    usedEdo = true;

                                    // Đẩy lại vào mảng aliveP ngay lập tức để đồng đội có thể đánh tiếp trong turn sau
                                    if (!S.aliveP.includes(toRevive)) {
                                        S.aliveP.push(toRevive);
                                    }
                                } else {
                                    // Không có ai chết thì tạo Khiên khổng lồ cho bản thân
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);
                                }

                                // Kích hoạt class animation chiếc quan tài trồi lên
                                const oroEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .oro-war-container`);
                                if (oroEl) {
                                    oroEl.classList.remove('edo-active');
                                    void oroEl.offsetWidth; // Reflow
                                    oroEl.classList.add('edo-active');
                                    setTimeout(() => {
                                        if (oroEl) oroEl.classList.remove('edo-active');
                                    }, 1600);
                                }
                            }

                            // 4. Hiệu ứng UI Text rực rỡ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                if (usedEdo) {
                                    msg.innerText = `⚰️ UẾ THỔ CHUYỂN SINH: ${revivedName.toUpperCase()}! 🐍`;
                                } else if (isLowHp) {
                                    msg.innerText = `🐍 BẤT TỬ THÂN! VỎ BỌC ZETSU! 🛡️`;
                                } else {
                                    msg.innerText = `🐍 BÁT KỲ ĐẠI XÀ! TỤ NỌC ĐỘC! ☠️`;
                                }

                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #1a0033, #8a2be2, #32cd32, #8a2be2, #1a0033);
            color: #fff; padding: 10px 25px; border-radius: 8px; font-weight: 900;
            font-size: 14px; box-shadow: 0 0 30px #8a2be2; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #32cd32; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});
