/* =====================================================================
   Kỹ năng chiến đấu — phần 12/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: killer_bee, zhao_yun_omg3q, gojf, kazuma, dheng, midnon1, hzdfen
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "killer_bee", function (S) {
    const { now, target } = S;
    if (S.p.id === 'killer_bee' && Math.random() < 0.24 && S.aliveE.length > 0) {
                            if (S.p._beeRapStacks === undefined) S.p._beeRapStacks = 0;
                            S.p._beeRapStacks++;

                            const isBijuuMode = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const isLariat = S.p._beeRapStacks >= 3 && !isBijuuMode;

                            if (isBijuuMode || isLariat) {
                                // 1. Kích hoạt Animation CSS
                                const beeEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kb-container`);
                                if (beeEl) {
                                    beeEl.classList.remove('kb-active-lariat', 'kb-active-hachibi');
                                    void beeEl.offsetWidth; // Force reflow
                                    beeEl.classList.add(isBijuuMode ? 'kb-active-hachibi' : 'kb-active-lariat');
                                    setTimeout(() => {
                                        if (beeEl) beeEl.classList.remove('kb-active-lariat', 'kb-active-hachibi');
                                    }, isBijuuMode ? 2500 : 1200);
                                }

                                if (isBijuuMode) {
                                    // === BÁT VĨ HÓA: BOM VĨ THÚ ===
                                    // Delay sát thương để khớp lúc Bom nổ trên UI (khoảng 1200ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Phá sạch Khiên
                                                let dmg = Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                            }
                                        });

                                        // Tự hồi 25% HP
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                        // Text UI Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🐙 BÁT VĨ HIỆN THÂN: BOM VĨ THÚ!! 💥";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #800000, #ff00ff, #800000, #111);
                        color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #8a2be2, 0 0 60px #ff0000; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #ff00ff; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1200);
                                } else {
                                    // === BÁT KIẾM PHÁI: LARIAT ===
                                    S.p._beeRapStacks = 0; // Reset nhịp rap

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.0); // 300% ATK
                                        mainTarget.stunnedUntil = now + 1000; // Choáng 1s do xung kích
                                    }

                                    // Hất văng 2 mục tiêu phụ
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                    });

                                    // Tự bọc Khiên Lôi Độn
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                    // Text UI Đánh Thường Mạnh
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⚡ LÔI ĐỘN: LARIAT!! YEAH FOOL! 🎶";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001133, #00d2ff, #001133);
                    color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #00d2ff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1500);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "zhao_yun_omg3q", function (S) {
    const { now } = S;
    if (S.p.id === 'zhao_yun_omg3q' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            if (S.p._zyAwakenUsed === undefined) S.p._zyAwakenUsed = false;

                            // Kích hoạt Thường Thắng Tướng Quân nếu HP < 35%
                            const isAwaken = (S.p.currentHp / S.p.maxHp) <= 0.35 && !S.p._zyAwakenUsed;
                            const zyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zhaoyun-container`);

                            // Kích hoạt CSS Animation
                            if (zyEl) {
                                zyEl.classList.remove('zy-active-strike', 'zy-active-awaken');
                                void zyEl.offsetWidth; // Force reflow
                                zyEl.classList.add(isAwaken ? 'zy-active-awaken' : 'zy-active-strike');
                                setTimeout(() => {
                                    if (zyEl) zyEl.classList.remove('zy-active-strike', 'zy-active-awaken');
                                }, isAwaken ? 2000 : 1400);
                            }

                            if (isAwaken) {
                                // === TUYỆT KỸ: THƯỜNG THẮNG TƯỚNG QUÂN ===
                                S.p._zyAwakenUsed = true;

                                // Giải trừ khống chế & Buff sức mạnh vĩnh viễn
                                S.p.stunnedUntil = 0;
                                S.p.burns = [];
                                S.p.atk = Math.floor(S.p.atk * 1.40); // Buff 40% ATK

                                // Gây sát thương sấm sét khủng khiếp sau khi tụ lực
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Phá khiên
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK Chuẩn
                                            enemy.stunnedUntil = now + 1500; // Áp đảo 1.5s
                                        }
                                    });
                                }, 1200); // Khớp với lúc Rồng lao qua

                                // Text UI Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐉 THƯỜNG THẮNG TƯỚNG QUÂN: CHÂN LONG GIÁNG LÂM!! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001133, #0055ff, #00ffff, #0055ff, #001133);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                box-shadow: 0 0 40px #00aaff, 0 0 80px #fff; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap; font-style: italic;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // === KỸ NĂNG THƯỜNG: LONG ĐẢM THẤT XUNG ===
                                let totalBurnDamageAbsorbed = 0;

                                // Chọn 3 mục tiêu ngẫu nhiên
                                const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);

                                targets.forEach(enemy => {
                                    // Kiểm tra và hấp thụ hiệu ứng Thiêu Đốt (Burns) trên mục tiêu
                                    if (enemy.burns && enemy.burns.length > 0) {
                                        enemy.burns.forEach(b => {
                                            totalBurnDamageAbsorbed += b.damage;
                                        });
                                        enemy.burns = []; // Xóa thiêu đốt trên người địch
                                    }
                                    // Sát thương chém liên hoàn
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                                });

                                // Chuyển hóa sát thương thiêu đốt thành Khiên
                                if (totalBurnDamageAbsorbed > 0) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                }

                                // Text UI Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = totalBurnDamageAbsorbed > 0 ? "🛡️ LONG ĐẢM: PHÁ QUÂN HẤP THU! 🌪️" : "⚔️ LONG ĐẢM THẤT XUNG! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #002244, #00aaff, #002244);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #00ffff; z-index: 99999; text-shadow: 0 0 5px #000;
                border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(3, "gojf", function (S) {
    const { now } = S;
    if (S.p.id === 'gojf' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            // 1. Kích hoạt class animation CSS
                            const zenEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zenitsu-pro-container`);
                            if (zenEl) {
                                zenEl.classList.remove('zenitsu-pro-active');
                                void zenEl.offsetWidth; // Force reflow
                                zenEl.classList.add('zenitsu-pro-active');
                                setTimeout(() => {
                                    if (zenEl) zenEl.classList.remove('zenitsu-pro-active');
                                }, 1200);
                            }

                            // 2. Xác định 3 mục tiêu ngẫu nhiên (có thể trùng nếu số lượng ít)
                            let targets = [];
                            for (let i = 0; i < 3; i++) {
                                if (S.aliveE.length === 0) break;
                                let target = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                                targets.push(target);
                            }

                            // 3. Gây sát thương: 2 nhát đầu 180% ATK, nhát cuối 220% ATK + choáng 0.5s
                            targets.forEach((enemy, idx) => {
                                let dmgMult = (idx === 2) ? 2.2 : 1.8;
                                let damage = Math.floor(S.p.atk * S.dMult * dmgMult);

                                // Áp dụng khiên giảm sát thương nếu có
                                if (enemy.shield > 0) {
                                    let blocked = Math.min(enemy.shield, damage);
                                    enemy.shield -= blocked;
                                    damage -= blocked;
                                }
                                if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                }
                                enemy.currentHp -= Math.max(1, damage);

                                // Nhát cuối gây choáng
                                if (idx === 2) {
                                    enemy.stunnedUntil = now + 500;
                                }
                            });

                            // 4. Hiệu ứng Text UI bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚡ LÔI ĐỘN LỤC LIÊN! CHẾT ĐI QUÁI VẬT!!! ⚡";
                                msg.style.cssText = `
            position: fixed;
            bottom: 32px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #FFD700, #FFA500, #FFD700);
            color: #000;
            padding: 10px 28px;
            border-radius: 50px;
            font-weight: 900;
            font-size: 15px;
            letter-spacing: 2px;
            box-shadow: 0 0 35px #FFD700, 0 0 20px rgba(255, 215, 0, 0.8);
            text-shadow: 0 0 5px #FFF9C4;
            border: 2px solid #FFF;
            z-index: 99999;
            white-space: nowrap;
            pointer-events: none;
            animation: fadeOutUp 1s ease-out forwards;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1400);
                            }
                        }
});

BattleSkills.add(3, "kazuma", function (S) {
    const { hasNamiInMatch, now, target } = S;
    if (S.p.id === 'kazuma' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const kazumaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kazuma-heist-container`);
                            if (kazumaEl) {
                                kazumaEl.classList.remove('kazuma-heist-active');
                                void kazumaEl.offsetWidth;
                                kazumaEl.classList.add('kazuma-heist-active');
                                setTimeout(() => kazumaEl.classList.remove('kazuma-heist-active'), 1350);
                            }

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const mainMult = hpRatio <= 0.5 ? 2.2 : 1.9;
                            const splashMult = hpRatio <= 0.5 ? 0.95 : 0.85;

                            const mainTarget = target || S.aliveE[0];
                            const otherTargets = S.aliveE
                                .filter(e => e !== mainTarget && e.currentHp > 0)
                                .sort(() => 0.5 - Math.random())
                                .slice(0, 2);

                            let stealGain = 0;
                            const lowHpAlly = S.aliveP
                                .filter(a => a.currentHp > 0 && a.id !== S.p.id)
                                .sort((a, b) => (a.currentHp / a.maxHp) - (b.currentHp / b.maxHp))[0];

                            if (mainTarget) {
                                const dealt = Math.floor(S.p.atk * S.dMult * mainMult);
                                mainTarget.currentHp -= dealt;
                                mainTarget.stunnedUntil = now + 600;

                                if (mainTarget.shield > 0) {
                                    mainTarget.shield = Math.max(0, mainTarget.shield - Math.floor(dealt * 0.35));
                                }
                            }

                            otherTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
                            });

                            const lootMin = hpRatio <= 0.5 ? 4 : 3;
                            const lootMax = hpRatio <= 0.5 ? 7 : 5;
                            const namiBoost = typeof hasNamiInMatch !== 'undefined' && hasNamiInMatch ? 1 : 0;

                            stealGain += Math.floor(Math.random() * (lootMax - lootMin + 1)) + lootMin;
                            stealGain += otherTargets.length;
                            stealGain += namiBoost;

                            S.kazumaStolenGold += stealGain;

                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * (hpRatio <= 0.5 ? 0.10 : 0.08));
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.05));

                            if (lowHpAlly) {
                                lowHpAlly.shield = (lowHpAlly.shield || 0) + Math.floor(S.p.maxHp * 0.06);
                            }

                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hpRatio <= 0.5 ? "🗡️ HEIST STEP: BREAK & GRAB! 💰" : "💸 KAZUMA SNATCHES THE TURN! 🏹";
                                msg.style.cssText = `
            position: relative;
            display: block;
            margin: 6px auto 0;
            padding: 8px 18px;
            border-radius: 999px;
            font-weight: 900;
            font-size: 14px;
            letter-spacing: 0.4px;
            color: #2b1a00;
            background: linear-gradient(90deg, #fff3b0, #ffd54f, #ffb300, #fff3b0);
            box-shadow: 0 0 18px rgba(255, 193, 7, 0.85), 0 0 36px rgba(76, 175, 80, 0.25);
            text-shadow: 0 0 8px rgba(255,255,255,0.85);
            border: 1px solid rgba(255,255,255,0.65);
            white-space: nowrap;
            animation: kh-msg-pop 1.35s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1350);
                            }
                        }
});

BattleSkills.add(3, "dheng", function (S) {
    const { now } = S;
    if (S.p.id === 'dheng' && Math.random() < 0.18 && (!S.p._dhptCd || now > S.p._dhptCd)) {
    S.p._dhptCd = now + 1500;

    // 1) Animation: build-up → release → after-effect
    const dhEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dhpt-container`);
    if (dhEl) {
        dhEl.classList.remove('dhpt-skill-active');
        void dhEl.offsetWidth; // reset animation
        dhEl.classList.add('dhpt-skill-active');
        setTimeout(() => dhEl.classList.remove('dhpt-skill-active'), 1400);
    }

    // 2) Skill Announcement UI
    const txt = document.createElement('div');
    txt.innerText = "🐉 ĐỊA LONG TRẤN THẾ — PERMANSOR TERRAE! 🪨";
    txt.style.cssText = `
        position: relative;
        display: block;
        margin: 6px auto 0;
        padding: 9px 22px;
        border-radius: 999px;
        font-weight: 900;
        font-size: 15px;
        letter-spacing: 1px;
        color: #2a1a00;
        background: linear-gradient(90deg, #4a3c1a, #b8860b, #ffd700, #fff3c9, #38e8c0, #ffd700, #8b5a2b, #4a3c1a);
        background-size: 300% 100%;
        border: 1px solid rgba(255,243,201,0.85);
        box-shadow: 0 0 22px rgba(255,170,0,0.9), 0 0 48px rgba(56,232,192,0.45), inset 0 0 12px rgba(255,255,255,0.45);
        text-shadow: 0 0 8px rgba(255,255,255,0.9), 0 0 16px rgba(255,200,60,0.8);
        white-space: nowrap;
        pointer-events: none;
        animation: dhpt-sk-msg-pop 1.4s ease-out forwards, dhpt-sk-msg-shine 1.4s linear infinite;
    `;
    const bt = document.getElementById('battle-title');
    if (bt) {
        bt.appendChild(txt);
        const flashFx = document.createElement('div');
        flashFx.className = 'dhpt-sk-screenflash';
        document.body.appendChild(flashFx);
        setTimeout(() => flashFx.remove(), 1700);
    }
    setTimeout(() => txt.remove(), 1400);

    // 3) Hiệu ứng thật — rơi vào khoảnh khắc dậm thương (650ms)
    setTimeout(() => {
        if (S.p.currentHp <= 0) return;
        const nowHit = Date.now();
        const foes = S.aliveE.filter(e => e.currentHp > 0);
        if (foes.length === 0) return;

        // a) Khiên 12% HP tối đa cho toàn đội
        const team = S.aliveP.filter(a => a.currentHp > 0);
        team.forEach(a => { a.shield = (a.shield || 0) + Math.floor(a.maxHp * 0.12); });

        // b) Mục tiêu chính: kẻ địch ATK cao nhất → 220% ATK + choáng 1.2s
        const mainT = foes.reduce((m, e) => ((e.atk || 0) > (m.atk || 0) ? e : m), foes[0]);
        const hit = (enemy, dmg) => {
            if (enemy.shield > 0) {
                const blocked = Math.min(enemy.shield, dmg);
                enemy.shield -= blocked;
                dmg -= blocked;
            }
            enemy.currentHp -= dmg;
        };
        hit(mainT, Math.floor(S.p.atk * S.dMult * 2.2));
        mainT.stunnedUntil = Math.max(mainT.stunnedUntil || 0, nowHit + 1200);

        // c) Sát thương lan 90% ATK cho các kẻ địch còn lại
        foes.forEach(e => {
            if (e !== mainT) hit(e, Math.floor(S.p.atk * S.dMult * 0.9));
        });

        // d) Long Hồn Phản Chấn: tổng khiên toàn đội → sát thương chuẩn (xuyên khiên)
        const totalShield = team.reduce((s, a) => s + (a.shield || 0), 0);
        const trueDmg = Math.min(Math.floor(totalShield * 0.15), Math.floor(S.p.atk * S.dMult * 3));
        foes.forEach(e => { e.currentHp -= trueDmg; });
    }, 650);
}
});

BattleSkills.add(3, "midnon1", function (S) {
    const { now } = S;
    if (S.p.id === 'midnon1' && Math.random() < 0.2 && (!S.p._phchCd || now > S.p._phchCd)) {
                    S.p._phchCd = now + 1400;

                    // 1) Animation: build-up → release → after-effect
                    const phEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .phainon-chibi-container`);
                    if (phEl) {
                        phEl.classList.remove('phch-skill-active');
                        void phEl.offsetWidth; // reset animation
                        phEl.classList.add('phch-skill-active');
                        setTimeout(() => phEl.classList.remove('phch-skill-active'), 1300);
                    }

                    // 2) Skill Announcement UI
                    const txt = document.createElement('div');
                    txt.innerText = "🌅 BÌNH MINH VỠ VỤN — KIẾM QUANG KHỞI NGUYÊN! ⚔️";
                    txt.style.cssText = `
                        position: relative;
                        display: block;
                        margin: 6px auto 0;
                        padding: 9px 22px;
                        border-radius: 999px;
                        font-weight: 900;
                        font-size: 15px;
                        letter-spacing: 1px;
                        color: #3a1800;
                        background: linear-gradient(90deg, #5a1a00, #ff6a00, #ffae00, #fff200, #ffffff, #fff200, #ffae00, #ff6a00, #5a1a00);
                        background-size: 300% 100%;
                        border: 1px solid rgba(255,255,255,0.9);
                        box-shadow: 0 0 22px rgba(255,174,0,0.95), 0 0 48px rgba(255,106,0,0.5), inset 0 0 12px rgba(255,255,255,0.5);
                        text-shadow: 0 0 8px rgba(255,255,255,0.95), 0 0 16px rgba(255,242,0,0.85);
                        white-space: nowrap;
                        pointer-events: none;
                        animation: phch-sk-msg-pop 1.3s ease-out forwards, phch-sk-msg-shine 1.3s linear infinite;
                    `;
                    const btPh = document.getElementById('battle-title');
                    if (btPh) {
                        btPh.appendChild(txt);
                        const flashPh = document.createElement('div');
                        flashPh.className = 'phch-sk-screenflash';
                        document.body.appendChild(flashPh);
                        setTimeout(() => flashPh.remove(), 1600);
                    }
                    setTimeout(() => txt.remove(), 1300);

                    // 3) Hiệu ứng thật — rơi vào khoảnh khắc chém (620ms)
                    setTimeout(() => {
                        if (S.p.currentHp <= 0) return;
                        const foes = S.aliveE.filter(e => e.currentHp > 0);
                        if (foes.length === 0) return;

                        const hit = (enemy, dmg) => {
                            if (enemy.shield > 0) {
                                const blocked = Math.min(enemy.shield, dmg);
                                enemy.shield -= blocked;
                                dmg -= blocked;
                            }
                            enemy.currentHp -= dmg;
                        };
                        const ratio = e => e.currentHp / (e.maxHp || e.currentHp);

                        // a) Chém chữ X: 2 nhát × 110% ATK lên kẻ địch có % máu thấp nhất
                        const mainT = foes.reduce((m, e) => (ratio(e) < ratio(m) ? e : m), foes[0]);
                        hit(mainT, Math.floor(S.p.atk * S.dMult * 1.1));
                        hit(mainT, Math.floor(S.p.atk * S.dMult * 1.1));

                        // b) Hoàng Hôn Kết Liễu: nếu mục tiêu còn sống và dưới 30% máu → +150% ATK sát thương chuẩn
                        if (mainT.currentHp > 0 && ratio(mainT) < 0.3) {
                            mainT.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                        }

                        // c) Thừa Kế Ánh Sáng: đồng đội % máu thấp nhất hồi 10% HP + 8% ATK (tối đa 3 tầng)
                        const mates = S.aliveP.filter(a => a.currentHp > 0 && a !== S.p);
                        const pool = mates.length > 0 ? mates : [S.p];
                        const weakest = pool.reduce((m, a) => ((a.currentHp / a.maxHp) < (m.currentHp / m.maxHp) ? a : m), pool[0]);
                        weakest.currentHp = Math.min(weakest.maxHp, weakest.currentHp + Math.floor(weakest.maxHp * 0.1));
                        if ((weakest._phchStk || 0) < 3) {
                            weakest._phchStk = (weakest._phchStk || 0) + 1;
                            weakest.atk = Math.floor(weakest.atk * 1.08);
                            weakest.buffed = true; // tái sử dụng vầng hào quang vàng sẵn có
                        }
                    }, 620);
                }
});

BattleSkills.add(3, "hzdfen", function (S) {
    if (S.p.id === 'hzdfen' && Math.random() < 0.2) {
                            let allies = S.aliveP.filter(ally => ally !== S.p);
                            if (allies.length > 0) {
                                let numShields = Math.min(2, allies.length);
                                let shuffled = [...allies].sort(() => 0.5 - Math.random());
                                let targets = shuffled.slice(0, numShields);
                                targets.forEach(target => {
                                    let shieldAmount = Math.floor(target.maxHp * 0.05);
                                    target.shield += shieldAmount;
                                });
                            }
                        }
});
