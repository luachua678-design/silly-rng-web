/* =====================================================================
   Kỹ năng chiến đấu — phần 05/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: katakuri_future_sight, emiya_shirou_fgo, tanjiro_water_breathing, nobara_jjk_mythic, yuji_itadori, vegito_ssb_mythic, goku_gt_kid, naruto_sasuke_war_duo, mai_shiranui, makima_control_devil, castorice_hsr, meitenkun_kof, lu_bo_omg3q, pain_ronin, spiderman_holland, tsunade_byakugou, minh_phuong_namek
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(2, "katakuri_future_sight", function (S) {
    const { target, vsFoeSel, vsFoeTeam } = S;
    if (S.p.id === 'katakuri_future_sight' && !S.p._kkmCasting && Math.random() < 0.22 && S.aliveE.length > 0) {
                            if (S.p._katakuriFuture === undefined) S.p._katakuriFuture = 0;
                            S.p._katakuriFuture = Math.min(3, S.p._katakuriFuture + 1);

                            const katakuriEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kkm-container`);
                            const mainTarget = target || S.aliveE[0];
                            const awakened = S.p._katakuriFuture >= 3;

                            // Helper: Mochi dính lên thẻ kẻ địch
                            const kkmMochiStick = (enemy) => {
                                const card = document.querySelectorAll(`${vsFoeSel} .fighter`)[vsFoeTeam.indexOf(enemy)];
                                if (!card) return;
                                card.classList.remove('kkm-mochi-stuck');
                                void card.offsetWidth;
                                card.classList.add('kkm-mochi-stuck');
                                setTimeout(() => card.classList.remove('kkm-mochi-stuck'), 1350);
                            };

                            // Helper: Skill Announcement UI (append vào #battle-title)
                            const kkmAnnounce = (title, sub, isUlt) => {
                                const holder = document.getElementById('battle-title');
                                if (!holder) return;
                                const txt = document.createElement('div');
                                const ms = isUlt ? 2300 : 1400;
                                txt.style.cssText = isUlt ? `
                position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #210312, #9d124d, #fff0dd, #e42f80, #210312);
                color: #fff; padding: 13px 32px; border-radius: 11px; text-align: center;
                font-weight: 1000; font-size: 17px; letter-spacing: 1.4px;
                text-shadow: 0 0 8px #fff, 0 0 18px #ff2075, 0 0 28px #8e0d48;
                box-shadow: 0 0 38px #ff287d, 0 0 70px rgba(255,40,125,0.55), inset 0 0 16px rgba(255,255,255,0.45);
                border: 2px solid #ffe0c2; z-index: 99999; white-space: nowrap; pointer-events: none;
                animation: kkm-ult-title ${ms / 1000}s ease-out forwards;
            ` : `
                position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #31081f, #d92f78, #ffcab3, #d92f78, #31081f);
                color: #fff7f0; padding: 10px 24px; border-radius: 10px;
                font-weight: 1000; font-size: 15px; letter-spacing: 1px;
                text-shadow: 0 0 7px #fff, 0 0 14px #ff267d;
                box-shadow: 0 0 26px #ff3185, inset 0 0 12px rgba(255,255,255,0.35);
                border: 2px solid #ffd1bd; z-index: 99999; white-space: nowrap; pointer-events: none;
                animation: kkm-ult-title ${ms / 1000}s ease-out forwards;
            `;
                                if (sub) {
                                    const s = document.createElement('div');
                                    s.innerText = sub;
                                    s.style.cssText = 'font-size:10px; letter-spacing:3px; font-weight:700; opacity:.88; margin-bottom:3px;';
                                    txt.appendChild(s);
                                }
                                const m = document.createElement('div');
                                m.innerText = title;
                                txt.appendChild(m);
                                holder.appendChild(txt);
                                setTimeout(() => txt.remove(), ms + 50);
                            };

                            if (!awakened) {
                                // === TẦM NHÌN MOCHI (tích stack) — giữ nguyên số liệu cũ ===
                                if (katakuriEl) {
                                    katakuriEl.dataset.kkmStack = String(S.p._katakuriFuture);
                                    katakuriEl.classList.remove('kkm-active');
                                    void katakuriEl.offsetWidth;
                                    katakuriEl.classList.add('kkm-active');
                                    setTimeout(() => katakuriEl.classList.remove('kkm-active'), 1850);
                                }
                                if (mainTarget) mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.9);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.06);
                                kkmAnnounce(`👁️ FUTURE SIGHT — MOCHI VISION (${S.p._katakuriFuture}/3)`, null, false);
                            } else {
                                // === THỨC TỈNH: TSUKI MOCHI — TÀN ẢNH TƯƠNG LAI ===
                                S.p._katakuriFuture = 0;
                                S.p._kkmCasting = true; // khoá 2.4s để không bị ngắt animation
                                setTimeout(() => { S.p._kkmCasting = false; }, 2450);

                                // BUILD-UP (0 → 0.9s): aura, mắt tương lai, rune, flash màn hình
                                if (katakuriEl) {
                                    katakuriEl.dataset.kkmStack = '0';
                                    katakuriEl.classList.remove('kkm-active', 'kkm-ult-active');
                                    void katakuriEl.offsetWidth;
                                    katakuriEl.classList.add('kkm-ult-active');
                                    setTimeout(() => katakuriEl.classList.remove('kkm-ult-active'), 2450);
                                }
                                const flash = document.createElement('div');
                                flash.className = 'kkm-screen-flash';
                                document.body.appendChild(flash);
                                setTimeout(() => flash.remove(), 2500);
                                kkmAnnounce('🍩 MUGEN MOCHI ANNIHILATION — TSUKI MOCHI: TÀN ẢNH TƯƠNG LAI! 👁️', 'KENBUNSHOKU HAKI • TƯƠNG LAI ĐÃ ĐỊNH', true);

                                // RELEASE (0.9s): lướt đâm — sát thương, choáng, khiên khớp đúng khoảnh khắc ra đòn
                                setTimeout(() => {
                                    const liveE = S.eTeam.filter(e => e.currentHp > 0);
                                    if (!liveE.length) return;
                                    const hitMain = (mainTarget && mainTarget.currentHp > 0) ? mainTarget : liveE[0];

                                    hitMain.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);
                                    hitMain.stunnedUntil = Date.now() + 1200;
                                    kkmMochiStick(hitMain);

                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.14);

                                    // AFTER-EFFECT (+0.15s mỗi mục tiêu): xúc tu Mochi lan sang tối đa 2 địch
                                    liveE
                                        .filter(e => e !== hitMain)
                                        .sort(() => 0.5 - Math.random())
                                        .slice(0, 2)
                                        .forEach((enemy, i) => {
                                            setTimeout(() => {
                                                if (enemy.currentHp <= 0) return;
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.75);
                                                enemy.stunnedUntil = Date.now() + 500;
                                                kkmMochiStick(enemy);
                                            }, 150 * (i + 1));
                                        });
                                }, 900);
                            }
                        }
});

BattleSkills.add(2, "emiya_shirou_fgo", function (S) {
    const { now, target } = S;
    if (S.p.id === 'emiya_shirou_fgo' && Math.random() < 0.25) {
                            const isNineLives = (S.p.currentHp / S.p.maxHp) <= 0.40;
                            const shirouEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .shirou-fgo-container`);

                            // Reset và áp dụng class animation CSS
                            if (shirouEl) {
                                shirouEl.classList.remove('shirou-active-trace', 'shirou-active-nine-lives');
                                void shirouEl.offsetWidth; // Force reflow
                                shirouEl.classList.add(isNineLives ? 'shirou-active-nine-lives' : 'shirou-active-trace');
                                setTimeout(() => {
                                    if (shirouEl) shirouEl.classList.remove('shirou-active-trace', 'shirou-active-nine-lives');
                                }, 1500);
                            }

                            if (isNineLives) {
                                // === NINE LIVES BLADE WORKS (Nguy kịch) ===
                                if (target) {
                                    target.shield = 0; // Phá hủy toàn bộ khiên
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // Gây 380% ATK
                                    target.stunnedUntil = now + 1200; // Cứng người do uy lực chém
                                }

                                // Nhận khiên 20% HP tối đa
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // UI Text Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ NINE LIVES BLADE WORKS!! CỨ ĐẾN ĐÂY!";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #ff4500, #00ffaa, #111);
                color: #fff; padding: 12px 28px; border-radius: 10px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #00ffaa, 0 0 50px #ff4500; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // === TRACE ON (Bình thường) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK
                                }

                                // Sát thương mục tiêu phụ
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                if (otherEnemies.length > 0) {
                                    const secondaryTarget = otherEnemies[Math.floor(Math.random() * otherEnemies.length)];
                                    secondaryTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8); // 80% ATK
                                }

                                // UI Text Bình Thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚙️ TRACE ON! BẮT ĐẦU CHIẾU ẢNH!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #0a2918, #00ffaa, #0a2918);
                color: #000; padding: 8px 24px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00ffaa; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "tanjiro_water_breathing", function (S) {
    const { target } = S;
    if (S.p.id === 'tanjiro_water_breathing') {
                            // Khởi tạo stack nếu chưa có
                            if (S.p._waterStacks === undefined) S.p._waterStacks = 0;
                            S.p._waterStacks = Math.min(S.p._waterStacks + 1, 5);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const isBurst = S.p._waterStacks >= 5;
                            const lowHp = hpRatio <= 0.40;

                            // Nếu đủ stack hoặc ngẫu nhiên 25% (khi chưa đủ stack) thì kích hoạt Water Slash
                            if ((isBurst || Math.random() < 0.25) && S.aliveE.length > 0) {
                                const tanjiroEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .tanjiro-water-container`);
                                if (tanjiroEl) {
                                    tanjiroEl.classList.add('tw-active');
                                    setTimeout(() => tanjiroEl.classList.remove('tw-active'), 1000);
                                }

                                const isTrueDamage = lowHp && isBurst;

                                // Xác định mục tiêu chính
                                const mainTarget = target || S.aliveE[0];
                                const extraTargets = S.aliveE
                                    .filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);

                                // Sát thương chính
                                let mainDmg = Math.floor(S.p.atk * S.dMult * (isBurst ? 2.2 : 1.8));
                                if (isTrueDamage) {
                                    mainDmg = Math.floor(S.p.atk * S.dMult * 2.2); // True damage = bỏ qua khiên
                                    mainTarget.shield = 0; // Clear shield
                                }
                                mainTarget.currentHp -= mainDmg;

                                // Sát thương phụ (110% ATK nếu burst, 80% nếu không)
                                const splashMult = isBurst ? 1.1 : 0.8;
                                extraTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * splashMult);
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                });

                                // Hồi máu nếu burst
                                if (isBurst) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                                }

                                // Nhận khiên nếu HP thấp (dưới 40%)
                                if (lowHp) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);
                                }

                                // Reset stacks nếu đã burst
                                if (isBurst) S.p._waterStacks = 0;

                                // UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isTrueDamage ?
                                        "💧 THỦY CHIẾN TRẢM CHUẨN! (LƯU LY PHÁ THẾ)" :
                                        isBurst ?
                                        "🌊 THỦY CHIẾN TRẢM! HIỆP KHÍ LƯU LY!" :
                                        "💧 HƠI THỞ NƯỚC: THỦY DIỆN TRẢM!";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 32px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #003366, #00bfff, #e0f7fa, #00bfff, #003366);
                color: #fff;
                padding: 10px 24px;
                border-radius: 12px;
                font-weight: 900;
                font-size: 15px;
                letter-spacing: 1px;
                text-shadow: 0 0 10px rgba(0,150,255,0.8);
                box-shadow: 0 0 28px rgba(0,191,255,0.7);
                border: 1px solid rgba(255,255,255,0.3);
                z-index: 99999;
                white-space: nowrap;
                animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "nobara_jjk_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'nobara_jjk_mythic') {
                            // Khởi tạo stack cho thuật thức
                            if (S.p._nailStacks === undefined) S.p._nailStacks = 0;
                            S.p._nailStacks++;

                            const isResonance = (S.p.currentHp / S.p.maxHp) <= 0.35 || S.p._nailStacks >= 3;
                            const procChance = isResonance ? 1 : 0.22;

                            if (Math.random() < procChance && S.aliveE.length > 0) {

                                // 1. Kích hoạt Animation CSS
                                const nbrEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .nobara-container`);
                                if (nbrEl) {
                                    nbrEl.classList.remove('nbr-active-nails', 'nbr-active-resonance');
                                    void nbrEl.offsetWidth; // Force reflow
                                    nbrEl.classList.add(isResonance ? 'nbr-active-resonance' : 'nbr-active-nails');
                                    setTimeout(() => {
                                        if (nbrEl) nbrEl.classList.remove('nbr-active-nails', 'nbr-active-resonance');
                                    }, isResonance ? 2000 : 800);
                                }

                                if (isResonance) {
                                    // === TUYỆT KỸ: CỘNG HƯỞNG (RESONANCE) ===
                                    S.p._nailStacks = 0; // Reset đinh

                                    // Delay sát thương để khớp lúc búa đập nát hình nhân (khoảng 1200ms = 60% của 2s keyframe)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Phá hủy toàn bộ Khiên. Đánh thẳng vào linh hồn.
                                                let dmg = Math.floor(S.p.atk * S.dMult * 4.2); // 420% ATK True Damage
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 1500; // Đau đớn tột cùng, choáng 1.5s
                                            }
                                        });

                                        // Tự hồi phục 20% HP (Cảm giác Hưng phấn/Black Flash)
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
                                        // Tăng 15% ATK vĩnh viễn trong trận
                                        S.p.atk = Math.floor(S.p.atk * 1.15);

                                        // UI Text Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💔 SÔ LINH CHÚ PHÁP: CỘNG HƯỞNG!! 🔨";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #ff0055, #00aaff, #111);
                        color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 40px #ff0055, 0 0 60px #00aaff; z-index: 99999;
                        text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                        animation: fadeOutUp 1.5s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1200);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: TRÂM CÀI (KANZASHI) ===
                                    const mainTarget = target || S.aliveE[0];

                                    if (mainTarget) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK
                                        // Trừ khiên chuẩn
                                        if (mainTarget.shield > 0) {
                                            let blocked = Math.min(mainTarget.shield, dmg);
                                            mainTarget.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                        }
                                        mainTarget.currentHp -= Math.max(1, dmg);

                                        // Ghim đinh chú lực (Thiêu đốt linh hồn 12% ATK/s)
                                        if (!mainTarget.burns) mainTarget.burns = [];
                                        mainTarget.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                            remaining: 3
                                        });
                                    }

                                    // Sát thương 1 kẻ địch phụ (80% ATK)
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 1);
                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                    });

                                    // UI Text Đánh Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = `🔨 Trâm Cài! Bay đi! [Đinh: ${S.p._nailStacks}/3]`;
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #00aaff, #111);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #00aaff; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #ff0055; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "yuji_itadori", function (S) {
    const { now, target } = S;
    if (S.p.id === 'yuji_itadori') {
                            // Nếu máu dưới 40%, tỷ lệ bộc phát Hắc Thiểm tăng mạnh từ 22% lên 40% (Trạng thái Giác Ngộ)
                            let triggerChance = (S.p.currentHp / S.p.maxHp) <= 0.40 ? 0.40 : 0.22;

                            if (Math.random() < triggerChance && target && target.currentHp > 0) {
                                // 1. Kích hoạt hiệu ứng đồ họa hoạt ảnh
                                const yujiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .yuji-container`);
                                if (yujiEl) {
                                    yujiEl.classList.remove('yuji-active-kokuensen');
                                    void yujiEl.offsetWidth; // Force reflow kích hoạt lại chuỗi animation
                                    yujiEl.classList.add('yuji-active-kokuensen');
                                    setTimeout(() => {
                                        if (yujiEl) yujiEl.classList.remove('yuji-active-kokuensen');
                                    }, 1400);
                                }

                                // 2. Thực thi Logic tính toán chiến đấu
                                // Đập tan hoàn toàn Khiên bảo vệ của kẻ địch bằng sức mạnh cơ bắp thuần túy
                                target.shield = 0;

                                // Tính toán chuỗi sát thương liên hoàn 4 đòn (Multi-hit combo)
                                let totalDamage = 0;
                                for (let i = 0; i < 4; i++) {
                                    totalDamage += Math.floor(S.p.atk * S.dMult * 1.20); // 120% ATK mỗi cú đấm chú lực
                                }

                                // Trừ trực tiếp vào HP mục tiêu (Sát thương chuẩn bỏ qua giáp/phòng ngự)
                                target.currentHp -= Math.max(1, totalDamage);

                                // Hiệu ứng khống chế: Gây choáng mục tiêu trong 1 giây (1000ms) do chấn động lực cực lớn
                                target.stunnedUntil = now + 1000;

                                // Phục hồi lại 15% lượng máu đã tổn thất của bản thân (Bền bỉ Bruiser)
                                let lostHp = S.p.maxHp - S.p.currentHp;
                                if (lostHp > 0) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(lostHp * 0.15));
                                }

                                // 3. Khởi tạo Text UI thông báo kỹ năng bùng nổ trên màn hình
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    const isAwakened = (S.p.currentHp / S.p.maxHp) <= 0.40;
                                    msg.innerText = isAwakened ? "🖤 KOKUENSEN: GIÁC NGỘ BẢN NGÃ! 💥" : "⚡ HẮC THIỂM: KOKUENSEN! ⚡";
                                    msg.style.cssText = `
                position: fixed;
                bottom: 40px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #000000, #ff0055, #7a00ff, #000000);
                color: #ffffff;
                padding: 10px 28px;
                border-radius: 10px;
                font-weight: 900;
                font-size: 16px;
                letter-spacing: 1px;
                box-shadow: 0 0 25px #ff0055, 0 0 45px #7a00ff;
                z-index: 99999;
                text-shadow: 0 0 10px #ffffff, 0 0 20px #ff0055;
                border: 2px solid #ff0055;
                white-space: nowrap;
                animation: yuji-text-popup 1.4s ease-out forwards;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(2, "vegito_ssb_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'vegito_ssb_mythic' && Math.random() < 0.20) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% tung Ultimate
                            const vgtEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vegito-ssb-container`);

                            if (isUltimate) {
                                // === TUYỆT KỸ: FINAL KAMEHAMEHA ===
                                if (vgtEl) {
                                    vgtEl.classList.remove('vegito-active-sword', 'vegito-active-ult');
                                    void vgtEl.offsetWidth; // Force reflow
                                    vgtEl.classList.add('vegito-active-ult');
                                    setTimeout(() => {
                                        if (vgtEl) vgtEl.classList.remove('vegito-active-ult');
                                    }, 2000);
                                }

                                // Sát thương siêu khủng diện rộng (400% ATK)
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0);

                                    // Thiêu rụi (Debuff)
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Ki Barrier bảo vệ bản thân (25% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                // Hiệu ứng UI Text Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌌 FINAL KAMEHAMEHA!! TẠM BIỆT NHÉ! 💥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001155, #00ffff, #ffff00, #00ffff, #001155);
                color: #000; padding: 12px 30px; border-radius: 10px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #00ffff, 0 0 60px #ffff00; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2100);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: SPIRIT EXCALIBUR ===
                                if (vgtEl) {
                                    vgtEl.classList.remove('vegito-active-sword', 'vegito-active-ult');
                                    void vgtEl.offsetWidth;
                                    vgtEl.classList.add('vegito-active-sword');
                                    setTimeout(() => {
                                        if (vgtEl) vgtEl.classList.remove('vegito-active-sword');
                                    }, 1200);
                                }

                                // Sát thương đâm xuyên mục tiêu chính
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s
                                }

                                // Sát thương 1 kẻ địch phụ
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                if (otherEnemies.length > 0) {
                                    const secondaryTarget = otherEnemies[Math.floor(Math.random() * otherEnemies.length)];
                                    secondaryTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                }

                                // Hiệu ứng UI Text Nhanh
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚔️ NGƠ NGÁC GÌ ĐÓ? SPIRIT EXCALIBUR! ✨";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ff8c00, #00bfff, #0044cc);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #00bfff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ffff00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(2, "goku_gt_kid", function (S) {
    const { now, target } = S;
    if (S.p.id === 'goku_gt_kid' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            // Khởi tạo biến theo dõi trạng thái SSJ4
                            if (S.p._ssj4Awakened === undefined) S.p._ssj4Awakened = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            // Kích hoạt SSJ4 nếu máu dưới 35% và chưa từng biến hình
                            const isAwakening = hpRatio <= 0.35 && !S.p._ssj4Awakened;

                            // 1. Kích hoạt Animation CSS
                            const gokuEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .goku-gt-container`);
                            if (gokuEl) {
                                gokuEl.classList.remove('goku-active-kame', 'goku-active-ssj4');
                                void gokuEl.offsetWidth; // Force reflow
                                gokuEl.classList.add(isAwakening ? 'goku-active-ssj4' : 'goku-active-kame');

                                setTimeout(() => {
                                    if (gokuEl) gokuEl.classList.remove('goku-active-kame', 'goku-active-ssj4');
                                }, isAwakening ? 2200 : 1200);
                            }

                            if (isAwakening) {
                                // === TUYỆT KỸ: LONG QUYỀN (DRAGON FIST) & SSJ4 AWAKENING ===
                                S.p._ssj4Awakened = true; // Đánh dấu đã biến hình

                                // Thêm class duy trì ngoại hình SSJ4 vĩnh viễn trong trận
                                if (gokuEl) {
                                    setTimeout(() => gokuEl.classList.add('goku-ssj4-mode'), 1000);
                                }

                                // Hồi 30% HP tối đa & Tăng vĩnh viễn 40% ATK
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));
                                S.p.atk = Math.floor(S.p.atk * 1.40);

                                // Delay sát thương để khớp lúc rồng vàng bay ra
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const mainTarget = target || S.aliveE[0];

                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Sát thương chuẩn phá sạch khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 5.0); // 500% ATK
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                    }

                                    // Hiệu ứng Text UI Bùng nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🐉 LONG QUYỀN!! BÙNG NỔ SUPER SAIYAN 4! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #ff0000, #ffaa00, #ff0000);
                    color: #000; padding: 12px 32px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 80px #ffaa00; z-index: 99999;
                    text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1000); // 1000ms delay khớp keyframe

                            } else {
                                // === KỸ NĂNG THƯỜNG: 10x KAMEHAMEHA ===
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const mainTarget = target || S.aliveE[0];

                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK
                                    }

                                    // Bắn lan 2 mục tiêu phụ
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0)
                                        .sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                    });

                                    // Hiệu ứng Text UI 
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🔴 KAMEHAMEHA X10!!! 🔴";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #8b0000, #ff3333, #8b0000);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #ff3333; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #ffcccc; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }, 550); // Khớp timing tung chưởng
                            }
                        }
});

BattleSkills.add(2, "naruto_sasuke_war_duo", function (S) {
    const { now, target } = S;
    if (S.p.id === 'naruto_sasuke_war_duo' && Math.random() < 0.22 && S.aliveE.length > 0) {

                            // 1. Kích hoạt chuỗi hoạt ảnh CSS đồng bộ
                            const nsEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ns-duo-container`);
                            if (nsEl) {
                                nsEl.classList.remove('ns-active');
                                void nsEl.offsetWidth; // Force reflow
                                nsEl.classList.add('ns-active');
                                setTimeout(() => {
                                    if (nsEl) nsEl.classList.remove('ns-active');
                                }, 2000);
                            }

                            // 2. Delay sát thương để khớp lúc Cầu Hợp Kích (Fusion Orb) nổ tung (khoảng 1200ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return; // Hủy nếu unit chết trước khi nổ

                                // Xác định mục tiêu chính
                                const mainTarget = target || S.aliveE[0];

                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        // Sát thương chính: 450% ATK Chuẩn xuyên khiên
                                        if (enemy === mainTarget) {
                                            enemy.shield = 0;
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5);
                                            enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                        } else {
                                            // Sát thương lan: 200% ATK
                                            let splashDmg = Math.floor(S.p.atk * S.dMult * 2.0);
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

                                        // Gieo Hắc Viêm (Amaterasu) thiêu đốt cực mạnh: 20% ATK/s trong 3s
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.20),
                                            remaining: 3
                                        });
                                    }
                                });

                                // Bảo hộ Kurama: Bọc Khiên (20% HP tối đa của Duo) cho TOÀN ĐỘI
                                const shieldAmount = Math.floor(S.p.maxHp * 0.20);
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + shieldAmount;
                                    }
                                });

                                // 3. Hiệu ứng Floating UI Text bùng nổ màn hình
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 QUANG LUÂN TẬT PHONG TẤT HẮC THỈ LINH THỨC! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: -75px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #ff6600, #00d2ff, #8a2be2, #111);
                color: #fff; padding: 14px 35px; border-radius: 12px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ff6600, 0 0 60px #8a2be2; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                letter-spacing: 1px; animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }, 1200); // 1.2s khớp với animation ns-shockwave-nuke
                        }
});

BattleSkills.add(2, "mai_shiranui", function (S) {
    const { now, target } = S;
    if (S.p.id === 'mai_shiranui' && Math.random() < 0.20) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% HP kích hoạt Tuyệt kỹ

                            // 1. Kích hoạt chuỗi hoạt ảnh múa quạt CSS
                            const maiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .mai-container`);
                            if (maiEl) {
                                maiEl.classList.remove('mai-active');
                                void maiEl.offsetWidth; // Reflow để restart animation
                                maiEl.classList.add('mai-active');
                                setTimeout(() => {
                                    if (maiEl) maiEl.classList.remove('mai-active');
                                }, 800);
                            }

                            if (isUltimate) {
                                // === TUYỆT KỸ: CHOU HISSATSU BACHI ===
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2); // 320% ATK AoE
                                    enemy.stunnedUntil = now + 1000; // Choáng 1s

                                    // Bồi thêm lửa Sakura
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 3
                                    });
                                });

                                // Nhận khiên bảo hộ 20% HP
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // Text UI Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌸 SIÊU TẤT SÁT NHẪN PHONG! 🐝";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #8b0000, #ff1a1a, #ffcc00, #ff1a1a, #8b0000);
                color: #fff; padding: 10px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 35px #ff1a1a; z-index: 99999;
                text-shadow: 0 0 8px #fff; border: 2px solid #ffcc00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === CHIÊU THƯỜNG: HOA ĐIỆP PHIẾN ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK

                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                }

                                // Text UI Nhẹ Nhàng
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 HOA ĐIỆP PHIẾN! 🪭";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0000, #ff3366, #4a0000);
                color: #fff; padding: 6px 20px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #ff3366; z-index: 99999;
                border: 1px solid #ffcccc; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "makima_control_devil", function (S) {
    const { now, target } = S;
    if (S.p.id === 'makima_control_devil' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isBang = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% HP kích hoạt Ultimate
                            const makEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .makima-container`);

                            // 1. Reset và Kích hoạt CSS Animation
                            if (makEl) {
                                makEl.classList.remove('mak-active-command', 'mak-active-bang');
                                void makEl.offsetWidth; // Force reflow
                                makEl.classList.add(isBang ? 'mak-active-bang' : 'mak-active-command');
                                setTimeout(() => {
                                    if (makEl) makEl.classList.remove('mak-active-command', 'mak-active-bang');
                                }, isBang ? 1800 : 1200);
                            }

                            if (isBang) {
                                // === TUYỆT KỸ: BANG. ===
                                // Delay sát thương để khớp với lúc tia lực (Force) chạm mục tiêu và nổ máu (khoảng 800ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Xác định mục tiêu chính
                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Xóa sạch khiên của mục tiêu (Xuyên giáp tuyệt đối)
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 5.5); // 550% ATK Sát thương chuẩn
                                        mainTarget.stunnedUntil = now + 1500; // Áp lực không gian làm choáng 1.5s
                                    }

                                    // Sát thương áp lực không gian lên các mục tiêu khác
                                    S.aliveE.forEach(enemy => {
                                        if (enemy !== mainTarget && enemy.currentHp > 0) {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800); // Choáng nhẹ
                                        }
                                    });

                                    // Tự hồi máu (Thông qua khế ước, hiến tế sinh lực để phục hồi)
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                    // UI Text Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "💥 BANG.";
                                        msg.style.cssText = `
                    position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
                    background: transparent; color: #fff; padding: 12px 30px; 
                    font-weight: 900; font-size: 26px; z-index: 99999;
                    text-shadow: 0 0 10px #ff0000, 0 0 30px #8b0000, 2px 2px 0px #000; 
                    white-space: nowrap; letter-spacing: 5px;
                    animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 800); // 800ms delay khớp CSS keyframe

                            } else {
                                // === KỸ NĂNG THƯỜNG: CHI PHỐI (COMMAND) ===
                                // Sát thương AoE toàn đội hình địch
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK AoE

                                    // Ép tùng phục: Giảm 20% ATK của kẻ địch trong trận
                                    enemy.atk = Math.floor(enemy.atk * 0.80);
                                });

                                // Tạo Khiên Mạng Sống (15% HP) cho toàn bộ phe ta
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                    }
                                });

                                // UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⛓️ HÃY LẮNG NGHE LỜI TA... QUỲ XUỐNG! ⛓️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #111);
                color: #fff; padding: 10px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #8b0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ff4500; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "castorice_hsr", function (S) {
    const { now, target, vsAllySel, vsFoeEl, vsFoeSel, vsFoeTeam } = S;
    if (S.p.id === 'castorice_hsr' && Math.random() < 0.22) {
    const cstEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .cst-container`);
    // Tuyệt kỹ có hồi chiêu 6s để không bị spam khi HP thấp
    const isAwakening = (now - (S.p._cstAwakenAt || 0) >= 6000) &&
        ((S.p.currentHp / S.p.maxHp) <= 0.35 || (S.p._dirgeStacks || 0) >= 3);

    // ---------- Helper FX ----------
    const cstCenter = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top }; };
    const cstSpawn = (cls, html, css, life) => {
        const d = document.createElement('div');
        d.className = cls; if (html) d.innerHTML = html; if (css) d.style.cssText = css;
        document.body.appendChild(d); setTimeout(() => d.remove(), life); return d;
    };
    const cstFoeEl = e => document.querySelectorAll(`${vsFoeSel} .fighter`)[vsFoeTeam.indexOf(e)];
    const cstAllyEl = a => document.querySelector(`${vsAllySel} .fighter[data-id="${a.id}"]`);
    const cstBeam = (from, to, delay) => setTimeout(() => {
        if (!from || !to) return;
        const a = cstCenter(from), b = cstCenter(to), dx = b.x - a.x, dy = b.y - a.y;
        cstSpawn('cst-fx-beam', '', `left:${a.x}px; top:${a.y}px; width:${Math.hypot(dx, dy)}px; --ang:${Math.atan2(dy, dx)}rad;`, 650);
    }, delay);
    const cstImpact = (el, delay, big) => setTimeout(() => {
        if (!el) return;
        const c = cstCenter(el);
        cstSpawn('cst-fx-impact' + (big ? ' cst-fx-impact-big' : ''), '<i></i><i></i><i></i>', `left:${c.x}px; top:${c.y}px;`, 900);
        el.classList.add('cst-fx-hit'); setTimeout(() => el.classList.remove('cst-fx-hit'), 450);
    }, delay);
    const cstBanner = (tag, name, ult) => {
        const txt = document.createElement('div');
        txt.className = 'cst-skill-banner' + (ult ? ' cst-skill-banner-ult' : '');
        txt.innerHTML = `<small>${tag}</small><b>${name}</b>`;
        txt.style.cssText = ult
            ? `background: linear-gradient(90deg,#0b0414,#6b0f3a,#c9a2ff,#ffe9a8,#c9a2ff,#6b0f3a,#0b0414); background-size:200% 100%;
               box-shadow: 0 0 40px #b98bff, 0 0 70px #ff4d6d, inset 0 0 18px rgba(255,255,255,.35); border:2px solid #f3e6ff;
               text-shadow: 0 0 10px #000, 0 0 22px #ff4d6d;`
            : `background: linear-gradient(90deg,#150c22,#4a2c6b,#c9a2ff,#4a2c6b,#150c22); background-size:200% 100%;
               box-shadow: 0 0 25px #a97fff, inset 0 0 10px rgba(255,255,255,.25); border:1px solid #d8c4ff;
               text-shadow: 0 0 8px #000, 0 0 14px #b98bff;`;
        const host = document.getElementById('battle-title');
        (host && host.offsetParent !== null ? host : document.body).appendChild(txt);
        setTimeout(() => txt.remove(), ult ? 2800 : 1900);
    };

    // ---------- Kích hoạt animation nhân vật ----------
    if (cstEl) {
        cstEl.classList.remove('cst-cast-requiem', 'cst-cast-awakening');
        void cstEl.offsetWidth; // Force reflow
        cstEl.classList.add(isAwakening ? 'cst-cast-awakening' : 'cst-cast-requiem');
        setTimeout(() => {
            if (cstEl) cstEl.classList.remove('cst-cast-requiem', 'cst-cast-awakening');
        }, isAwakening ? 2800 : 1400);
    }

    if (isAwakening) {
        // === TUYỆT KỸ: MYDEI THỨC TỈNH (giữ nguyên số liệu) ===
        S.p._dirgeStacks = 0;
        S.p._cstAwakenAt = now;
        const sacrifice = Math.floor(S.p.maxHp * 0.15);
        S.p.currentHp = Math.max(1, S.p.currentHp - sacrifice); // Hiến tế HP

        S.aliveE.forEach(enemy => {
            enemy.shield = 0; // Xuyên giáp
            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.2);
            enemy.stunnedUntil = now + 1800;
        });

        let dyingAlly = null;
        if (S.aliveP.length > 0) {
            dyingAlly = S.aliveP.reduce((low, c) => c.currentHp < low.currentHp ? c : low, S.aliveP[0]);
            dyingAlly.currentHp = dyingAlly.maxHp;
            dyingAlly.shield = (dyingAlly.shield || 0) + Math.floor(dyingAlly.maxHp * 0.25);
        }

        // ---------- FX: Build-up (0–0.9s) ----------
        cstBanner('★ TUYỆT KỸ · DIRGE OF FATE ★', '🖤 MYDEI ƠI... TỈNH DẬY ĐI 🖤', true);
        cstSpawn('cst-fx-veil', '', '', 2800);
        if (cstEl) {
            const c = cstCenter(cstEl);
            cstSpawn('cst-fx-float', `🩸 -${sacrifice} HP hiến tế`, `left:${c.x}px; top:${c.y - 22}px;`, 1200);
            setTimeout(() => { cstEl.dataset.cstStacks = '0'; }, 950); // Ai Ca bị tiêu hao
        }

        // ---------- FX: Release (0.9s) — Mydei hiện hình, chém chéo X ----------
        setTimeout(() => {
            cstSpawn('cst-fx-flash', '', '', 600);
            const side = vsFoeEl();
            if (side) {
                const s = cstCenter(side);
                cstSpawn('cst-fx-mydei', '<i class="cst-fx-mydei-halo"></i><i class="cst-fx-mydei-body"></i>', `left:${s.x}px; top:${s.y}px;`, 1800);
                cstSpawn('cst-fx-megaslash', '', `left:${s.x}px; top:${s.y}px; width:${s.w * 1.9}px; --ang:-24deg;`, 850);
                cstSpawn('cst-fx-megaslash cst-fx-megaslash-b', '', `left:${s.x}px; top:${s.y}px; width:${s.w * 1.9}px; --ang:24deg;`, 850);
                side.classList.add('cst-fx-quake');
                setTimeout(() => side.classList.remove('cst-fx-quake'), 650);
            }
            // ---------- FX: After effect — nổ + xích choáng từng kẻ địch ----------
            S.aliveE.forEach((e, i) => {
                const el = cstFoeEl(e);
                cstImpact(el, i * 90, true);
                if (el) setTimeout(() => {
                    const c = cstCenter(el);
                    cstSpawn('cst-fx-stun', '', `left:${c.x}px; top:${c.top - 4}px;`, 1800);
                }, i * 90 + 150);
            });
        }, 900);

        // Tái sinh đồng đội hấp hối
        setTimeout(() => {
            const el = dyingAlly && cstAllyEl(dyingAlly);
            if (!el) return;
            const c = cstCenter(el);
            cstSpawn('cst-fx-rebirth', '', `left:${c.x}px; top:${c.top + c.h}px;`, 1400);
            cstSpawn('cst-fx-heal', '', `left:${c.x}px; top:${c.y}px;`, 800);
        }, 1500);

    } else {
        // === KỸ NĂNG THƯỜNG: ĐIỆU RƯỚC HỒN (giữ nguyên số liệu) ===
        let lowestAlly = null, dmg = 0;
        if (target) {
            dmg = Math.floor(S.p.atk * S.dMult * 2.2);
            target.currentHp -= dmg;
            if (!target.burns) target.burns = [];
            target.burns.push({
                damage: Math.floor(S.p.atk * S.dMult * 0.12),
                remaining: 3
            });
            S.p._dirgeStacks = (S.p._dirgeStacks || 0) + 1;

            // Truyền sinh lực cho đồng đội yếu nhất
            if (S.aliveP.length > 0) {
                lowestAlly = S.aliveP.reduce((low, c) => c.currentHp < low.currentHp ? c : low, S.aliveP[0]);
                lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(dmg * 0.5));
            }

            // ---------- FX: Release (0.5s) → After (0.72s) ----------
            const foeEl = cstFoeEl(target);
            cstBeam(cstEl, foeEl, 480);       // tia hồn bắn ra từ cổng
            cstImpact(foeEl, 700, false);     // nổ hồn linh tại mục tiêu
            if (foeEl && lowestAlly) setTimeout(() => { // hút sinh lực truyền cho đồng đội
                const allyEl = cstAllyEl(lowestAlly);
                if (!allyEl) return;
                const a = cstCenter(foeEl), b = cstCenter(allyEl);
                cstSpawn('cst-fx-orb', '', `left:${a.x}px; top:${a.y}px; --dx:${b.x - a.x}px; --dy:${b.y - a.y}px;`, 750);
                setTimeout(() => { cstSpawn('cst-fx-heal', '', `left:${b.x}px; top:${b.y}px;`, 850); }, 650);
            }, 760);
        }
        if (cstEl) cstEl.dataset.cstStacks = String(Math.min(3, S.p._dirgeStacks || 0)); // chấm Ai Ca

        cstBanner('♪ ĐIỆU RƯỚC HỒN · REQUIEM ♪', '🥀 AN NGHỈ ĐI... LỜI CA CUỐI VANG LÊN 🥀', false);
    }
}
});

BattleSkills.add(2, "meitenkun_kof", function (S) {
    if (S.p.id === 'meitenkun_kof' && Math.random() < 0.25) {
                            // 1. Kích hoạt Animation CSS (Thức giấc -> Vung gối -> Bắn đạn khí)
                            const mtkEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .meitenkun-container`);
                            if (mtkEl) {
                                mtkEl.classList.remove('mtk-active');
                                void mtkEl.offsetWidth; // Reflow
                                mtkEl.classList.add('mtk-active');
                                setTimeout(() => {
                                    if (mtkEl) mtkEl.classList.remove('mtk-active');
                                }, 1200);
                            }

                            // 2. Chìm vào giấc ngủ: Tự hồi máu (10% HP) & Tạo Khiên (15% HP)
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10));
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                            // 3. Tỉnh giấc phản công: Chọn 2 mục tiêu ngẫu nhiên
                            const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            targets.forEach(enemy => {
                                // Gây 220% ATK
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.2);

                                // Làm địch buồn ngủ (Giảm 15% ATK trong lượt này)
                                enemy.atk = Math.floor(enemy.atk * 0.85);
                            });

                            // 4. Bật Text UI bay lên màn hình chuẩn style game của bạn
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "💤 TÚY QUYỀN: NGỦ GẬT... VÀ ĐÁNH! 💤";
                                msg.style.cssText = `
            position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #001f3f, #00bfff, #001f3f);
            color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900;
            font-size: 14px; box-shadow: 0 0 25px #00bfff; z-index: 99999;
            text-shadow: 0 0 5px #000; border: 2px solid #e0f0ff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(2, "lu_bo_omg3q", function (S) {
    const { now, target } = S;
    if (S.p.id === 'lu_bo_omg3q') {
                            // Khởi tạo state nếu chưa có
                            if (S.p._lvbRage === undefined) S.p._lvbRage = 0;
                            if (S.p._lvbBerserk === undefined) S.p._lvbBerserk = 0;
                            if (S.p._lvbBaseAtk === undefined) S.p._lvbBaseAtk = S.p.atk;

                            // Tích nộ mỗi lần hành động (đánh hoặc bị đánh)
                            // Ở đây ta coi mỗi lần đến lượt p là một hành động, nên tăng nộ
                            if (S.p._lvbRage < 5) {
                                S.p._lvbRage++;
                            }

                            // Cập nhật stack UI (dùng DOM để hiển thị thanh nộ)
                            const lvbStacks = document.querySelectorAll(`.fighter[data-id="${S.p.id}"] .lvb-stack`);
                            if (lvbStacks.length) {
                                lvbStacks.forEach((el, idx) => {
                                    el.classList.toggle('active', idx < S.p._lvbRage);
                                });
                            }

                            // Kiểm tra kích hoạt Cuồng Nộ (Berserk)
                            if (S.p._lvbRage >= 5) {
                                S.p._lvbRage = 0; // reset về 0
                                S.p._lvbBerserk = 2; // duy trì 2 lượt

                                // Tăng ATK 30%
                                S.p.atk = Math.floor(S.p._lvbBaseAtk * 1.3);

                                // Kích hoạt hiệu ứng Berserk trên DOM
                                const lvbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .lvb-berserk-aura`);
                                if (lvbEl) {
                                    lvbEl.classList.add('active');
                                    // Tự động bỏ active sau khi hết berserk (sẽ kiểm tra ở cuối)
                                }

                                // UI Text báo hiệu Cuồng Nộ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 LỮ BỐ BÙNG NỔ CUỒNG NỘ! 🔥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0000, #ff4500, #ffaa00, #ff4500, #4a0000);
                color: #fff; padding: 10px 28px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #ff4500, 0 0 60px #ffaa00;
                z-index: 99999; text-shadow: 0 0 8px #000; border: 2px solid #ffaa00;
                white-space: nowrap; animation: fadeOutUp 1.8s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }

                            // Nếu đang trong Cuồng Nộ
                            if (S.p._lvbBerserk > 0) {
                                // 1. Hồi máu mỗi đòn đánh (5% HP tối đa)
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.05));

                                // 2. 25% tỷ lệ tung Huyễn Vũ Thương (Phương Thiên Họa Kích)
                                if (Math.random() < 0.25 && S.aliveE.length > 0) {
                                    // Kích hoạt class active để chạy animation skill
                                    const lvbContainer = document.querySelector(`.fighter[data-id="${S.p.id}"] .lvb-container`);
                                    if (lvbContainer) {
                                        lvbContainer.classList.remove('lvb-active');
                                        void lvbContainer.offsetWidth; // force reflow
                                        lvbContainer.classList.add('lvb-active');
                                        setTimeout(() => {
                                            if (lvbContainer) lvbContainer.classList.remove('lvb-active');
                                        }, 1200);
                                    }

                                    // Chọn 2 mục tiêu ngẫu nhiên
                                    const targets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                                    targets.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            // Gây 280% ATK
                                            let dmg = Math.floor(S.p.atk * S.dMult * 2.8);
                                            // Phá khiên
                                            if (enemy.shield > 0) {
                                                let blocked = Math.min(enemy.shield, dmg);
                                                enemy.shield -= blocked;
                                                dmg -= blocked;
                                            }
                                            if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                                dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                            }
                                            enemy.currentHp -= Math.max(1, dmg);
                                            // Choáng 1s
                                            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1000);
                                        }
                                    });

                                    // Tạo khiên 15% HP tối đa cho bản thân
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                    // UI Text Skill
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "⚔️ HUYỄN VŨ THƯƠNG! PHƯƠNG THIÊN HỌA KÍCH! ⚔️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8b0000, #ff4500, #ffaa00, #ff4500, #8b0000, #111);
                    color: #fff; padding: 12px 32px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff4500, 0 0 80px #ffaa00;
                    z-index: 99999; text-shadow: 0 0 10px #000; border: 2px solid #ffaa00;
                    white-space: nowrap; letter-spacing: 1px; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.getElementById('battle-title').appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                }

                                // Giảm số lượt Berserk sau mỗi lần hành động
                                S.p._lvbBerserk--;
                                if (S.p._lvbBerserk === 0) {
                                    // Kết thúc Berserk: reset ATK về base
                                    S.p.atk = S.p._lvbBaseAtk;
                                    // Tắt hiệu ứng Berserk trên DOM
                                    const lvbEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .lvb-berserk-aura`);
                                    if (lvbEl) lvbEl.classList.remove('active');
                                }
                            }

                            // Nếu không trong Berserk, đánh thường (có thể thêm xác suất chém thường)
                            else {
                                // Đánh thường: nếu có target, gây sát thương base
                                if (target && target.currentHp > 0) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.0);
                                    if (target.shield > 0) {
                                        let blocked = Math.min(target.shield, dmg);
                                        target.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(target.shieldStat)));
                                    }
                                    target.currentHp -= Math.max(1, dmg);
                                }
                            }
                        }
});

BattleSkills.add(2, "pain_ronin", function (S) {
    const { now, target } = S;
    if (S.p.id === 'pain_ronin' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isChibaku = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt tuyệt chiêu
                            const prEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .pr-container`);

                            // 1. Kích hoạt Animation CSS
                            if (prEl) {
                                prEl.classList.remove('pr-active-shinra', 'pr-active-chibaku');
                                void prEl.offsetWidth; // Force reflow
                                prEl.classList.add(isChibaku ? 'pr-active-chibaku' : 'pr-active-shinra');
                                setTimeout(() => {
                                    if (prEl) prEl.classList.remove('pr-active-shinra', 'pr-active-chibaku');
                                }, isChibaku ? 2500 : 1200);
                            }

                            if (isChibaku) {
                                // === ĐỊA TÁT THIÊN TINH - VẪN THẠCH TRẢM ===
                                // Delay sát thương để khớp nhịp nón lá rớt và nhát chém chẻ đôi hố đen (khoảng 1100ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Hủy diệt mọi loại khiên
                                            let dmg = Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK Chuẩn
                                            enemy.currentHp -= Math.max(1, dmg);
                                            enemy.stunnedUntil = now + 1500; // Áp lực không gian làm choáng 1.5s

                                            // Găm Hắc Quản gây hiệu ứng chảy máu
                                            if (!enemy.burns) enemy.burns = [];
                                            enemy.burns.push({
                                                damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                                remaining: 3
                                            });
                                        }
                                    });

                                    // Tự bọc Khiên Lục Đạo (25% HP)
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                    // Hiệu ứng Text UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌑 ĐỊA TÁT THIÊN TINH: VẪN THẠCH TRẢM!! ⚔️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #4b0082, #000, #4b0082, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 40px #4b0082, 0 0 60px #000; z-index: 99999;
                    text-shadow: 0 0 8px #fff; border: 2px solid #8a2be2; white-space: nowrap;
                    animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1100);
                            } else {
                                // === THẦN LA THIÊN CHINH - RÚT ĐAO ===
                                const mainTarget = target || S.aliveE[0];
                                if (mainTarget) {
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                                    mainTarget.stunnedUntil = now + 1000;
                                }

                                // Sát thương sóng đẩy lan sang 2 mục tiêu phụ
                                const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                });

                                // Hiệu ứng Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌀 THẦN LA THIÊN CHINH: RÚT ĐAO!! 🗡️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000, #8ab4f8, #000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #8ab4f8; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
                animation: fadeOutUp 1s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "spiderman_holland", function (S) {
    const { now, target } = S;
    if (S.p.id === 'spiderman_holland' && S.aliveE.length > 0) {
                            // 25% Né tránh cơ bản từ Trực giác Nhện
                            S.p.dodgeChance = (S.p.dodgeChance || 0) + 0.25;

                            // Tỷ lệ xuất chiêu 22%
                            if (Math.random() < 0.22) {
                                const isInstantKill = (S.p.currentHp / S.p.maxHp) <= 0.35; // Kích hoạt Instant Kill khi HP < 35%
                                const spmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .spm-container`);

                                // 1. Kích hoạt Animation CSS
                                if (spmEl) {
                                    spmEl.classList.remove('spm-active-web', 'spm-active-instantkill');
                                    void spmEl.offsetWidth; // Force reflow
                                    spmEl.classList.add(isInstantKill ? 'spm-active-instantkill' : 'spm-active-web');
                                    setTimeout(() => {
                                        if (spmEl) spmEl.classList.remove('spm-active-web', 'spm-active-instantkill');
                                    }, isInstantKill ? 2500 : 1000);
                                }

                                if (isInstantKill) {
                                    // === TUYỆT KỸ: INSTANT KILL MODE ===
                                    // Delay sát thương để khớp lúc bung chân nhện đâm (khoảng 1100ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        const mainTarget = target || S.aliveE[0];
                                        if (mainTarget) {
                                            mainTarget.shield = 0; // Chân nhện xuyên phá mọi lớp khiên
                                            mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK sát thương chuẩn
                                        }

                                        // Đâm thêm 2 mục tiêu phụ
                                        const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                        extraTargets.forEach(enemy => {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                        });

                                        // Tự bọc khiên Nano bảo vệ (25% HP)
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                        // UI Text Instant Kill Mode
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🔴 ACTIVATING INSTANT KILL MODE. 🕷️";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #ff0000, #ffaa00, #ff0000, #111);
                        color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                        box-shadow: 0 0 40px #ff0000, 0 0 60px #ffaa00; z-index: 99999;
                        text-shadow: 0 0 8px #fff; border: 2px solid #ff0000; white-space: nowrap;
                        animation: fadeOutUp 2s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1100);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: BẮN TƠ KHỐNG CHẾ ===
                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK

                                        if (mainTarget.shield > 0) {
                                            let blocked = Math.min(mainTarget.shield, dmg);
                                            mainTarget.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            dmg = Math.floor(dmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                        }
                                        mainTarget.currentHp -= Math.max(1, dmg);
                                        mainTarget.stunnedUntil = now + 1500; // Tơ dính chặt làm choáng 1.5s
                                    }

                                    // UI Text Bắn tơ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🕸️ TƠ NHỆN! NGỒI YÊN ĐÓ NHÉ! 🕸️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001144, #00aaff, #001144);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                    box-shadow: 0 0 25px #00aaff; z-index: 99999; text-shadow: 0 0 5px #000;
                    border: 1px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "tsunade_byakugou", function (S) {
    const { now, target } = S;
    if (S.p.id === 'tsunade_byakugou' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            const isRebirth = (S.p.currentHp / S.p.maxHp) <= 0.45;
                            const tbkEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .tbk-container`);

                            // Kích hoạt Animation CSS
                            if (tbkEl) {
                                tbkEl.classList.remove('tbk-active-smash', 'tbk-active-rebirth');
                                void tbkEl.offsetWidth; // Force reflow
                                tbkEl.classList.add(isRebirth ? 'tbk-active-rebirth' : 'tbk-active-smash');
                                setTimeout(() => {
                                    if (tbkEl) tbkEl.classList.remove('tbk-active-smash', 'tbk-active-rebirth');
                                }, isRebirth ? 2500 : 1200);
                            }

                            if (isRebirth) {
                                // === TUYỆT KỸ: BÁCH HÀO THUẬT & KATSUYU ===
                                // Giải trừ toàn bộ trạng thái xấu (Choáng, Thiêu Đốt, v.v.)
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.stunnedUntil = 0;
                                        ally.burns = [];
                                        // Hồi 35% HP tối đa cho toàn đội
                                        ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.35));
                                    }
                                });

                                // Buff vĩnh viễn 25% ATK cho Tsunade
                                S.p.atk = Math.floor(S.p.atk * 1.25);

                                // Delay sát thương để khớp lúc cú đấm chạm đất (Khoảng 1100ms tương ứng 45% của 2.5s)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Sát thương siêu khủng AoE
                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Đập nát mọi khiên (True Damage)
                                            let dmg = Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                            enemy.currentHp -= Math.max(1, dmg);
                                            enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                                        }
                                    });

                                    // UI Text Tuyệt Kỹ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌸 SÁNG TẠO TÁI SINH: BÁCH HÀO THUẬT!! 🐌";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #004d00, #2ecc71, #00ff7f, #2ecc71, #004d00);
                    color: #fff; padding: 12px 35px; border-radius: 12px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #2ecc71, 0 0 60px #00ff7f; z-index: 99999;
                    text-shadow: 0 0 10px #000; border: 2px solid #fff; white-space: nowrap;
                    letter-spacing: 1px; animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1100);

                            } else {
                                // === KỸ NĂNG THƯỜNG: GÓT CHÂN QUÁI LỰC ===
                                const mainTarget = target || S.aliveE[0];

                                // Sát thương chạm đất lúc 40% (khoảng 480ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    if (mainTarget) {
                                        let dmg = Math.floor(S.p.atk * S.dMult * 2.5);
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

                                    // Sát thương 2 mục tiêu phụ
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        let splashDmg = Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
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

                                    // Nhận khiên 10% HP
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.10);

                                    // UI Text Chiêu Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "💥 QUÁI LỰC! NÁT BÉT HẾT ĐI! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ff4500, #111);
                    color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #ff4500; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #ffcc00; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }, 480);
                            }
                        }
});

BattleSkills.add(2, "minh_phuong_namek", function (S) {
    const { now } = S;
    if (S.p.id === 'minh_phuong_namek') {

                            if (S.p._mpKiStacks === undefined) S.p._mpKiStacks = 0;
                            if (S.p._mpRegenUsed === undefined) S.p._mpRegenUsed = false;
                            if (S.p._mpBaseAtk === undefined) S.p._mpBaseAtk = S.p.atk;

                            // ── [Passive 1] Tích tầng Khí ──
                            S.p._mpKiStacks = Math.min(5, S.p._mpKiStacks + 1);

                            // ── [Passive 2] 25% tỷ lệ tạo Khiên ──
                            if (Math.random() < 0.25) {
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.08);
                            }

                            // ── [Passive 3] Tái Sinh Namek (1 lần, HP < 40%) ──
                            if (!S.p._mpRegenUsed && (S.p.currentHp / S.p.maxHp) < 0.40) {
                                S.p._mpRegenUsed = true;
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));
                                S.p.atk = Math.floor(S.p._mpBaseAtk * 1.15);

                                const regenFx = document.createElement('div');
                                regenFx.innerText = "💚 nà ná na na! ATK ↑15%";
                                regenFx.style.cssText = `
            position: fixed; bottom: 58px; left: 50%;
            transform: translateX(-50%);
            padding: 8px 20px; border-radius: 22px;
            font-weight: 900; font-size: 13px;
            z-index: 99999; color: #c8ffd8;
            white-space: nowrap;
            background: linear-gradient(90deg, #041a0a, #0f5c28, #1daa50, #0f5c28, #041a0a);
            box-shadow: 0 0 28px rgba(40,200,80,.65), 0 0 55px rgba(30,180,70,.2);
            border: 1px solid rgba(100,255,150,.4);
            text-shadow: 0 0 10px #60ff88;
            letter-spacing: 1px;
        `;
                                document.body.appendChild(regenFx);
                                setTimeout(() => regenFx.remove(), 2000);
                            }

                            if (S.p._mpKiStacks >= 5) {
                                S.p._mpKiStacks = 0;
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);
                                    enemy.stunnedUntil = now + 1200;
                                });

                                // Hiệu ứng UI xịn
                                const beamFx = document.createElement('div');
                                beamFx.innerHTML = "💚chưa tày đâu💚";
                                beamFx.style.cssText = `
            position: fixed; bottom: 30px; left: 50%;
            transform: translateX(-50%);
            padding: 11px 28px; border-radius: 28px;
            font-weight: 900; font-size: 15px;
            z-index: 99999; color: #fff;
            white-space: nowrap;
            background: linear-gradient(90deg,
                #021408, #0d5c22, #2bdc60, #1daa48, #0d5c22, #021408);
            box-shadow:
                0 0 35px rgba(45,220,90,.8),
                0 0 70px rgba(30,200,70,.3),
                inset 0 0 20px rgba(80,255,120,.15);
            border: 1.5px solid rgba(120,255,160,.55);
            text-shadow:
                0 0 10px #70ff90,
                0 0 22px rgba(50,220,90,.9);
            letter-spacing: 2.5px;
        `;
                                document.body.appendChild(beamFx);
                                setTimeout(() => beamFx.remove(), 1900);
                            }
                        }
});
