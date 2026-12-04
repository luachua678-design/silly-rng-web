/* =====================================================================
   Kỹ năng chiến đấu — phần 04/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: usopp_sogeking, guy_8th_gate, optimus_prime_tf, konan_akatsuki, byakuya_bleach, rin_tohsaka_fgo, bailu_hsr, shisui_uchiha, pain_final, izuna_uchiha, npc_cyan_cat, hashirama_founder, luffy_pre_ts, zoro_pre_ts, kensou_kof98, denji_makima_csm
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(2, "usopp_sogeking", function (S) {
    const { now } = S;
    if (S.p.id === 'usopp_sogeking' && !S.p._usoppSurvivalUsed && (S.p.currentHp / S.p.maxHp) <= 0.30) {
                            S.p._usoppSurvivalUsed = true;

                            const smokeTarget = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                            if (smokeTarget) smokeTarget.stunnedUntil = now + 1800;

                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));

                            const usoppEl2 = document.querySelector(`.fighter[data-id="${S.p.id}"] .usopp-container`);
                            if (usoppEl2) {
                                usoppEl2.classList.remove('usopp-active-smoke');
                                void usoppEl2.offsetWidth;
                                usoppEl2.classList.add('usopp-active-smoke');
                                setTimeout(() => {
                                    if (usoppEl2) usoppEl2.classList.remove('usopp-active-smoke');
                                }, 1800);
                            }

                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "💨 Kemuri Boshi! Ta... ta chỉ đang chiến thuật rút lui thôi! 💨";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #1a1a1a, #888, #ccc, #888, #1a1a1a);
            color: #111; padding: 10px 24px; border-radius: 8px; font-weight: 800;
            font-size: 13px; box-shadow: 0 0 18px #aaa, 0 0 28px rgba(150,150,150,0.5); z-index: 99999;
            text-shadow: 0 0 4px #fff; border: 2px solid #ccc; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(2, "guy_8th_gate", function (S) {
    const { now, target } = S;
    if (S.p.id === 'guy_8th_gate' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // 1. Kiểm tra trạng thái Tử Môn (Dạ Khải)
                            if (S.p._guyYagaiUsed === undefined) S.p._guyYagaiUsed = false;

                            const isYagai = (S.p.currentHp / S.p.maxHp) <= 0.40 && !S.p._guyYagaiUsed;
                            const guyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .guy8-container`);

                            // 2. Kích hoạt Animation CSS
                            if (guyEl) {
                                guyEl.classList.remove('guy8-active-sekizo', 'guy8-active-yagai');
                                void guyEl.offsetWidth; // Force reflow
                                guyEl.classList.add(isYagai ? 'guy8-active-yagai' : 'guy8-active-sekizo');
                                setTimeout(() => {
                                    if (guyEl) guyEl.classList.remove('guy8-active-sekizo', 'guy8-active-yagai');
                                }, isYagai ? 2500 : 1200);
                            }

                            if (isYagai) {
                                // === TỬ MÔN: DẠ KHẢI (NIGHT GUY) ===
                                S.p._guyYagaiUsed = true;

                                // Trả giá bằng sinh mệnh (Mất 25% máu hiện tại)
                                let recoil = Math.floor(S.p.currentHp * 0.25);
                                S.p.currentHp = Math.max(1, S.p.currentHp - recoil);

                                // Tăng 40% ATK vĩnh viễn
                                S.p.atk = Math.floor(S.p.atk * 1.40);

                                // Delay sát thương để khớp cú đá bẻ cong không gian (khoảng 1100ms - 45% keyframe)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Xé toạc mục tiêu chính (Sát thương chuẩn cực khủng)
                                    if (target) {
                                        target.shield = 0; // Xuyên khiên tuyệt đối
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 6.5); // 650% ATK
                                        target.stunnedUntil = now + 2000; // Cú đá làm choáng 2s
                                    }

                                    // Sát thương dư chấn tàn phá lên các mục tiêu khác
                                    S.aliveE.forEach(enemy => {
                                        if (enemy !== target && enemy.currentHp > 0) {
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK
                                        }
                                    });

                                    // Hiệu ứng Text UI Bùng Nổ Cháy Máy
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🐉 TỬ MÔN... MỞ! DẠ KHẢI (NIGHT GUY)!! ☄️";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8b0000, #ff1e00, #ffffff, #ff1e00, #8b0000, #111);
                    color: #000; padding: 12px 35px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 50px #ff1e00, 0 0 100px #8b0000; z-index: 99999;
                    text-shadow: 0 0 8px #fff; border: 2px solid #fff; white-space: nowrap;
                    letter-spacing: 2px; animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1100);

                            } else {
                                // === KỸ NĂNG THƯỜNG: TỊCH TƯỢNG (SEKIZO) ===
                                // Đấm Pháo không khí vào mục tiêu chính
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                                    target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 500); // Choáng nhẹ
                                }

                                // Đánh bật 1 mục tiêu phụ
                                const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 1);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                });

                                // Hiệu ứng UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐘 TỊCH TƯỢNG! NHẤT TÚC... NHỊ TÚC!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #220000, #ff4500, #220000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff4500; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "optimus_prime_tf", function (S) {
    const { now } = S;
    if (S.p.id === 'optimus_prime_tf') {
                            if (S.p._energonStacks === undefined) S.p._energonStacks = 0;
                            if (S.p._matrixAwakened === undefined) S.p._matrixAwakened = false;

                            const otpEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .otp-container`);
                            if (otpEl && !otpEl.classList.contains('otp-active-ult')) otpEl.dataset.stacks = S.p._energonStacks;

                            // 1. MA TRẬN LÃNH ĐẠO THỨC TỈNH (1 lần/trận, khi HP < 35%)
                            if (S.p.currentHp > 0 && !S.p._matrixAwakened && S.p.currentHp <= S.p.maxHp * 0.35) {
                                S.p._matrixAwakened = true;

                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));
                                S.p.atk = Math.floor(S.p.atk * 1.25);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                S.aliveP.forEach(ally => {
                                    if (ally !== S.p) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.10);
                                    }
                                });

                                if (otpEl) {
                                    otpEl.classList.remove('otp-active-charge', 'otp-active-execute', 'otp-active-awaken');
                                    void otpEl.offsetWidth;
                                    otpEl.classList.add('otp-active-awaken');
                                    setTimeout(() => {
                                        if (otpEl) otpEl.classList.remove('otp-active-awaken');
                                    }, 2200);
                                }

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔵 TỰ DO LÀ QUYỀN CỦA MỌI SINH LOÀI CÓ TRI GIÁC! 🔵";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001a33, #0088ff, #66ccff, #0088ff, #001a33);
                color: #fff; padding: 12px 28px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 40px #0088ff, 0 0 60px #66ccff; z-index: 99999;
                text-shadow: 0 0 8px #001a33; border: 2px solid #66ccff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }
                            }

                            // 2. ROLL OUT (20%) -> tích Energon -> đủ 5 tầng: ULTIMATE "RÌU ENERGON: PHÁN QUYẾT CYBERTRON"
                            if (S.p.currentHp > 0 && Math.random() < 0.20 && S.aliveE.length > 0) {
                                const target = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                                S.p._energonStacks = Math.min(5, S.p._energonStacks + 1);
                                const isUlt = S.p._energonStacks >= 5;

                                // --- Animation: tầng thường = Rev Up lao xe | đủ 5 tầng = Ultimate 3 giai đoạn ---
                                if (otpEl) {
                                    otpEl.classList.remove('otp-active-charge', 'otp-active-execute', 'otp-active-ult');
                                    void otpEl.offsetWidth; // Force reflow để chạy lại animation
                                    otpEl.dataset.stacks = S.p._energonStacks;
                                    if (isUlt) {
                                        otpEl.classList.add('otp-active-ult');
                                        setTimeout(() => {
                                            if (!otpEl) return;
                                            otpEl.classList.remove('otp-active-ult');
                                            otpEl.dataset.stacks = S.p._energonStacks; // đã reset về 0 -> cube tắt dần
                                        }, 2400);
                                    } else {
                                        otpEl.classList.add('otp-active-charge');
                                        setTimeout(() => {
                                            if (otpEl) otpEl.classList.remove('otp-active-charge');
                                        }, 1300);
                                    }
                                }

                                // --- Sát thương Rev Up, Roll Out: 160% ATK + Choáng 1s ---
                                let dmg = Math.floor(S.p.atk * S.dMult * 1.6);

                                if (target.shield > 0) {
                                    let blocked = Math.min(target.shield, dmg);
                                    target.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(target.shieldStat)));
                                }

                                target.currentHp -= Math.max(1, dmg);
                                target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 1000);

                                if (!isUlt) {
                                    const titleEl = document.getElementById('battle-title');
                                    if (titleEl) {
                                        const txt = document.createElement('div');
                                        txt.innerText = "🚛 REV UP, ROLL OUT!! 🚛";
                                        txt.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001a33, #0055aa, #cc2200, #0055aa, #001a33);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px rgba(0, 136, 255, 0.7); z-index: 99999;
                border: 1px solid #66ccff; white-space: nowrap; pointer-events: none;
            `;
                                        titleEl.appendChild(txt);
                                        setTimeout(() => txt.remove(), 1500);
                                    }
                                }

                                // === ULTIMATE: RÌU ENERGON - PHÁN QUYẾT CYBERTRON (đủ 5 tầng) ===
                                if (isUlt) {
                                    S.p._energonStacks = 0;

                                    // Sát thương chuẩn 200% ATK (xuyên khiên) trúng đúng nhịp RELEASE (~1000ms của animation 2.4s)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0 || target.currentHp <= 0) return;
                                        const execDmg = Math.floor(S.p.atk * S.dMult * 2.0);
                                        target.currentHp -= Math.max(1, execDmg);
                                        target.stunnedUntil = Math.max(target.stunnedUntil || 0, Date.now() + 1200);
                                    }, 1000);

                                    const titleEl = document.getElementById('battle-title');
                                    if (titleEl) {
                                        const txt = document.createElement('div');
                                        txt.className = 'otp-ult-banner';
                                        txt.innerHTML = `<small>⚙️ ENERGON AXE ⚙️</small><b>⚡ RÌU ENERGON: PHÁN QUYẾT CYBERTRON ⚡</b><small>"TIL ALL ARE ONE!"</small>`;
                                        titleEl.appendChild(txt);
                                        setTimeout(() => txt.remove(), 2400);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "konan_akatsuki", function (S) {
    const { now, target } = S;
    if (S.p.id === 'konan_akatsuki') {
                            // Khởi tạo stack bùa nổ và biến trạng thái
                            if (S.p._paperBombs === undefined) S.p._paperBombs = 0;

                            // Tỷ lệ né tránh (25%) (Konan biến thành giấy để né)
                            S.p._dodgeChance = 0.25;

                            // Cơ chế gài bùa: Mỗi lượt tự động gài 1 bùa
                            S.p._paperBombs++;

                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích nổ biển bùa
                            const isBombTrigger = S.p._paperBombs >= 3 || isUltimate; // Đủ 3 bùa hoặc kích Ultimate

                            // Kích hoạt khi đủ điều kiện
                            if (isBombTrigger && S.aliveE.length > 0) {
                                S.p._paperBombs = 0; // Reset bùa

                                // Kích hoạt CSS Animation
                                const konanEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .konan-container`);
                                if (konanEl) {
                                    konanEl.classList.remove('konan-active-bomb', 'konan-active-ocean');
                                    void konanEl.offsetWidth; // Force reflow
                                    konanEl.classList.add(isUltimate ? 'konan-active-ocean' : 'konan-active-bomb');
                                    setTimeout(() => {
                                        if (konanEl) konanEl.classList.remove('konan-active-bomb', 'konan-active-ocean');
                                    }, isUltimate ? 2500 : 800);
                                }

                                if (isUltimate) {
                                    // === TUYỆT KỸ: THẦN CHI SỨ GIẢ CHI THUẬT (Biển Bùa Nổ) ===
                                    // Delay để khớp với lúc bùng nổ trong CSS (khoảng 1000ms - 40% keyframe)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Phá nát mọi lớp khiên bằng lượng giấy khổng lồ
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK AoE
                                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s

                                                // Áp lực thiêu đốt từ vụ nổ liên hoàn
                                                if (!enemy.burns) enemy.burns = [];
                                                enemy.burns.push({
                                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                                    remaining: 3
                                                });
                                            }
                                        });

                                        // Tự bọc Khiên Giấy bảo hộ (25% HP tối đa)
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                                        // Hiệu ứng Text UI Tuyệt Kỹ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "💥 600 TỶ BÙA NỔ!! THẦN CHI SỨ GIẢ CHI THUẬT! 💥";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #ff0000, #ffffff, #ff0000, #111);
                        color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                        font-size: 15px; box-shadow: 0 0 40px #ff0000, 0 0 60px #ffffff; z-index: 99999;
                        text-shadow: 0 0 5px #fff; border: 2px solid #ff3333; white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2500);
                                        }
                                    }, 1000);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: KÍCH NỔ 3 BÙA ===
                                    if (target) {
                                        target.shield = 0; // Xuyên khiên sát thương chuẩn
                                        target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK
                                    }

                                    // Text UI đánh thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "📄 VŨ ĐIỆU GIẤY! KÍCH NỔ!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #483d8b, #111);
                    color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #ff3333; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #e6e6fa; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "byakuya_bleach", function (S) {
    const { now } = S;
    if (S.p.id === 'byakuya_bleach' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            // 1. Kích hoạt chuỗi hiệu ứng hình ảnh Animation CSS qua DOM
                            const bykEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .byk-container`);
                            if (bykEl) {
                                bykEl.classList.remove('byk-skill-active');
                                void bykEl.offsetWidth; // Buộc trình duyệt Reflow để đồng bộ làm mới animation
                                bykEl.classList.add('byk-skill-active');
                                setTimeout(() => {
                                    if (bykEl) bykEl.classList.remove('byk-skill-active');
                                }, 1500);
                            }

                            // 2. Tự động bọc lớp Khiên Anh Hoa bảo vệ bản thân (Bằng 25% máu tối đa)
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);

                            // 3. Thi triển sát thương AOE toàn bộ đội hình địch và khống chế cứng
                            S.aliveE.forEach(enemy => {
                                if (enemy.currentHp > 0) {
                                    // Gây sát thương diện rộng tương đương 200% lượng ATK gốc nhân với dMult
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0);

                                    // Áp dụng hiệu ứng Khống chế: Choáng (Stun) toàn bộ mục tiêu trong 1.2 giây
                                    enemy.stunnedUntil = now + 1200;
                                }
                            });

                            // 4. Khởi tạo hiệu ứng Text UI thông báo tuyệt kỹ, lồng vào bên trong #battle-title
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌸 BANKAI: SENBONZAKURA KAGEYOSHI 🌸";
                                msg.style.cssText = `
            background: linear-gradient(90deg, #111, #ff69b4, #fff, #ff69b4, #111);
            color: #fff;
            padding: 10px 25px;
            border-radius: 10px;
            font-weight: 900;
            font-size: 15px;
            text-align: center;
            box-shadow: 0 0 25px #ff1493, inset 0 0 10px #fff;
            text-shadow: 0 0 8px #000;
            border: 2px solid #ffb6c1;
            margin-top: 8px;
            white-space: nowrap;
            animation: byk-text-glow 1.5s ease-out forwards;
            display: inline-block;
        `;
                                document.getElementById('battle-title').appendChild(msg);

                                // Dọn dẹp Text UI sau khi hoàn tất chuỗi thi triển
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(2, "rin_tohsaka_fgo", function (S) {
    const { target } = S;
    if (S.p.id === 'rin_tohsaka_fgo' && S.aliveE.length > 0) {
                            if (S.p._rinGems === undefined) S.p._rinGems = 0;
                            if (S.p._rinCasts === undefined) S.p._rinCasts = 0;
                            const rinFx = window.RinTohsakaFx;
                            const rinEl = document.querySelector(`.fighter[data-id="${S.p.id}"]`);
                            const rinEnemyEl = (e) => document.querySelectorAll('#enemy-side .fighter')[S.eTeam.indexOf(e)] || null;
                            const rinLiveE = () => S.eTeam.filter(e => e.currentHp > 0);

                            S.p._rinGems++;
                            if (S.p._rinGems < 3) {
                                // Chỉ nạp đá: sáng thêm 1 viên
                                if (rinFx) rinFx.setGems(rinEl, S.p._rinGems, true);
                            } else {
                                S.p._rinGems = 0;
                                S.p._rinCasts++;
                                const isUltra = S.p._rinCasts % 3 === 0;
                                if (rinFx) rinFx.setGems(rinEl, 3, false);

                                // --- Text UI skill (gradient + glow) ---
                                const rinText = (txt, grad, glow, border) => {
                                    // #battle-title bị ẩn (display:none) bởi giao diện Nikke → dự phòng #modal-battle
                                    let host = document.getElementById('battle-title');
                                    if (!host || host.getClientRects().length === 0) host = document.getElementById('modal-battle') || document.body;
                                    if (!host) return;
                                    const msg = document.createElement('div');
                                    msg.innerText = txt;
                                    msg.style.cssText = `
                                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                                        background: ${grad}; color: #fff; padding: 10px 22px; border-radius: 14px;
                                        font-weight: 900; font-size: clamp(12px, 3.5vw, 15px); letter-spacing: .5px; max-width: 94vw; box-sizing: border-box;
                                        box-shadow: 0 0 28px ${glow}, 0 0 55px ${glow};
                                        text-shadow: 0 0 8px #1a0010, 0 0 14px #000; border: 2px solid ${border};
                                        z-index: 99999; white-space: nowrap;
                                        animation: rtj-text-rise ${isUltra ? 2.4 : 1.8}s ease-out forwards;
                                    `;
                                    host.appendChild(msg);
                                    setTimeout(() => msg.remove(), isUltra ? 2500 : 1900);
                                };

                                // --- Tiện ích sát thương (khiên hấp thụ trước) ---
                                const rinHit = (enemy, mult) => {
                                    if (!enemy || enemy.currentHp <= 0 || S.p.currentHp <= 0) return;
                                    let dmg = Math.floor(S.p.atk * S.dMult * mult);
                                    if (enemy.shield > 0) {
                                        const blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);
                                };
                                // Thiêu Đốt: engine chung KHÔNG tự trừ máu theo burns, nên Rin tự tick DoT riêng.
                                // Vẫn đẩy 1 mục vào enemy.burns (gỡ khi hết DoT) để synergy đọc burns nhận ra "đang cháy".
                                const rinBurn = (enemy, perTick, ticks) => {
                                    if (!enemy || enemy.currentHp <= 0 || perTick <= 0) return;
                                    if (!enemy.burns) enemy.burns = [];
                                    if (!enemy._rinDots) enemy._rinDots = [];
                                    const marker = { damage: perTick, remaining: ticks };
                                    const dot = { dmg: perTick, left: ticks };
                                    enemy.burns.push(marker);
                                    enemy._rinDots.push(dot);
                                    const fEl = rinEnemyEl(enemy);
                                    if (fEl) fEl.classList.add('rtj-burning');
                                    const finish = () => {
                                        enemy.burns = (enemy.burns || []).filter(b => b !== marker);
                                        enemy._rinDots = enemy._rinDots.filter(d => d.left > 0);
                                        if (!enemy._rinDots.length) {
                                            const e2 = rinEnemyEl(enemy);
                                            if (e2) e2.classList.remove('rtj-burning');
                                        }
                                    };
                                    const tick = () => {
                                        if (dot.left <= 0 || enemy.currentHp <= 0) { dot.left = 0; finish(); return; }
                                        enemy.currentHp -= dot.dmg;
                                        dot.left--;
                                        marker.remaining = dot.left;
                                        if (dot.left > 0) setTimeout(tick, 1000); else finish();
                                    };
                                    setTimeout(tick, 1000);
                                };
                                const rinDetonate = (enemy) => {
                                    let sum = 0;
                                    (enemy._rinDots || []).forEach(d => { sum += d.dmg * d.left; d.left = 0; });
                                    if (sum > 0 && enemy.currentHp > 0) enemy.currentHp -= Math.floor(sum);
                                };
                                const rinStun = (enemy, ms) => {
                                    if (enemy && enemy.currentHp > 0) enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, Date.now() + ms);
                                };

                                const liveNow = rinLiveE();
                                const mainTarget = (target && target.currentHp > 0) ? target : liveNow[0];

                                if (!mainTarget) {
                                    // Không còn địch: bỏ qua
                                } else if (!isUltra) {
                                    // ===== TRIPLE JEWEL =====
                                    rinText('💎 TRIPLE JEWEL: RUBY • TOPAZ • SAPPHIRE!! 💎',
                                        'linear-gradient(90deg, #3a0614, #ff3b55, #ffd12e, #3fa0ff, #1a1466)',
                                        '#ff4f8a', '#ffe3ef');
                                    const others = liveNow.filter(e => e !== mainTarget);
                                    const second = others.length ? others[Math.floor(Math.random() * others.length)] : mainTarget;
                                    const castFns = {
                                        onRuby: () => {
                                            rinHit(mainTarget, 0.80);
                                            rinBurn(mainTarget, Math.floor(S.p.atk * S.dMult * 0.06), 3);
                                        },
                                        onTopaz: () => { rinHit(second, 0.35); rinStun(second, 800); },
                                        onWard: () => { if (S.p.currentHp > 0) S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.08); }
                                    };
                                    if (rinFx) {
                                        rinFx.triple(Object.assign({ rinEl, mainEl: rinEnemyEl(mainTarget), secondEl: rinEnemyEl(second) }, castFns));
                                    } else {
                                        castFns.onRuby(); castFns.onTopaz(); castFns.onWard();
                                    }
                                } else {
                                    // ===== UNLIMITED JEWEL WORKS =====
                                    rinText('✨ UNLIMITED JEWEL WORKS: KALEIDOSCOPE!! ✨',
                                        'linear-gradient(90deg, #18002e, #ff168f, #ffd12e, #3fe08a, #3fa0ff, #8d2dff, #18002e)',
                                        '#ff2fa6', '#ffffff');
                                    const rainList = liveNow.slice(0, 5);
                                    const rainFns = rainList.map(e => ({
                                        el: rinEnemyEl(e),
                                        hit: () => {
                                            rinHit(e, 0.45);
                                            rinBurn(e, Math.floor(S.p.atk * S.dMult * 0.05), 2);
                                        }
                                    }));
                                    const finale = () => {
                                        const m = (mainTarget.currentHp > 0) ? mainTarget : rinLiveE()[0];
                                        if (!m || S.p.currentHp <= 0) return;
                                        m.shield = 0;                       // phá sạch Khiên
                                        rinHit(m, 0.90);
                                        rinDetonate(m);                     // kích nổ Thiêu Đốt của Rin
                                        rinStun(m, 1000);
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
                                    };
                                    if (rinFx) {
                                        rinFx.ultra({ rinEl, mainEl: rinEnemyEl(mainTarget), targets: rainFns, onFinale: finale });
                                    } else {
                                        rainFns.forEach(r => r.hit()); finale();
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "bailu_hsr", function (S) {
    if (S.p.id === 'bailu_hsr') {
                            // Khởi tạo biến đếm lượt
                            if (S.p._bailuTurnCount === undefined) S.p._bailuTurnCount = 0;
                            S.p._bailuTurnCount++;

                            // === KIỂM TRA KÍCH HOẠT TINH HOA BẠCH LỘ (mỗi 3 lượt) ===
                            if (S.p._bailuTurnCount >= 3) {
                                S.p._bailuTurnCount = 0;

                                // Hồi 20% HP cho toàn bộ đồng đội còn sống
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        let healAmount = Math.floor(ally.maxHp * 0.20);
                                        ally.currentHp = Math.min(ally.maxHp, ally.currentHp + healAmount);
                                    }
                                });

                                // Buff ATK +15% trong 2 lượt (dùng thuộc tính _bailuBuffTurns)
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        if (!ally._bailuBuffTurns) ally._bailuBuffTurns = 0;
                                        // Lưu ATK gốc để khi hết buff trả về
                                        if (!ally._bailuBaseAtk) ally._bailuBaseAtk = ally.atk;
                                        // Buff chỉ áp dụng nếu chưa có buff hoặc buff sắp hết
                                        if (ally._bailuBuffTurns <= 0) {
                                            ally.atk = Math.floor(ally._bailuBaseAtk * 1.15);
                                        }
                                        ally._bailuBuffTurns = 2;
                                    }
                                });

                                // Kích hoạt animation buff
                                const bailuEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bailu-container`);
                                if (bailuEl) {
                                    bailuEl.classList.remove('bailu-active-heal', 'bailu-active-buff');
                                    void bailuEl.offsetWidth;
                                    bailuEl.classList.add('bailu-active-buff');
                                    setTimeout(() => bailuEl.classList.remove('bailu-active-buff'), 1200);
                                }

                                // Text UI thông báo
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⚡ TINH HOA BẠCH LỘ – HỒI PHỤC & TĂNG SỨC! ⚡";
                                    msg.style.cssText = `
                position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #003366, #80d4ff, #ffffff, #80d4ff, #003366);
                color: #000; padding: 10px 28px; border-radius: 40px; font-weight: 900;
                font-size: 14px; letter-spacing: 0.5px; box-shadow: 0 0 30px #80d4ff;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
                z-index: 99999; animation: bailu-text-pop 1.4s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }

                            // === HỒI MÁU CHO ĐỒNG ĐỘI THẤP NHẤT (25% tỷ lệ, tăng lên 50% nếu HP < 40%) ===
                            const lowestAlly = S.aliveP
                                .filter(ally => ally !== S.p && ally.currentHp > 0)
                                .reduce((lowest, current) => {
                                    const ratio = current.currentHp / current.maxHp;
                                    if (!lowest) return current;
                                    return ratio < (lowest.currentHp / lowest.maxHp) ? current : lowest;
                                }, null);

                            if (lowestAlly) {
                                const hpThreshold = (lowestAlly.currentHp / lowestAlly.maxHp) < 0.40;
                                const procChance = hpThreshold ? 0.50 : 0.25;

                                if (Math.random() < procChance) {
                                    // Hồi 15% HP tối đa cho đồng đội thấp nhất
                                    const healAmount = Math.floor(lowestAlly.maxHp * 0.15);
                                    lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + healAmount);

                                    // Nếu HP dưới 40%, tặng thêm Khiên 10% HP
                                    if (hpThreshold) {
                                        lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(lowestAlly.maxHp * 0.10);
                                    }

                                    // Kích hoạt animation heal
                                    const bailuEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bailu-container`);
                                    if (bailuEl) {
                                        bailuEl.classList.remove('bailu-active-heal', 'bailu-active-buff');
                                        void bailuEl.offsetWidth;
                                        bailuEl.classList.add('bailu-active-heal');
                                        setTimeout(() => bailuEl.classList.remove('bailu-active-heal'), 800);
                                    }

                                    // Text UI nhẹ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = hpThreshold ? "⚡ SẤM SÉT CỨU CHỮA – KHIÊN BẢO HỘ!" : "⚡ SẤM SÉT CỨU CHỮA!";
                                        msg.style.cssText = `
                    position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #1a3a5a, #80d4ff, #1a3a5a);
                    color: #fff; padding: 6px 20px; border-radius: 30px; font-weight: 900;
                    font-size: 12px; box-shadow: 0 0 20px #80d4ff; z-index: 99999;
                    border: 1px solid #cce5ff; white-space: nowrap; animation: bailu-text-pop 1s ease-out forwards;
                `;
                                        document.getElementById('battle-title').appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }

                            // === GIẢM SỐ LƯỢT BUFF (nếu có) ===
                            S.aliveP.forEach(ally => {
                                if (ally._bailuBuffTurns !== undefined && ally._bailuBuffTurns > 0) {
                                    ally._bailuBuffTurns--;
                                    if (ally._bailuBuffTurns === 0 && ally._bailuBaseAtk) {
                                        ally.atk = ally._bailuBaseAtk; // trả về ATK gốc
                                    }
                                }
                            });
                        }
});

BattleSkills.add(2, "bailu_hsr", function (S) {
    const { now, pTeam, target, vsAllySel, vsFoeSel } = S;
    if (S.p.id === 'bailu_hsr' && S.aliveE.length > 0) {
                            if (S.p._bailuUltCd === undefined) S.p._bailuUltCd = 0;

                            if (S.p._bailuUltCd > 0) {
                                S.p._bailuUltCd--;
                            } else if (Math.random() < 0.16) {
                                S.p._bailuUltCd = 3;

                                // --- Animation nhân vật ---
                                const ultEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bailu-container`);
                                if (ultEl) {
                                    ultEl.classList.remove('bailu-active-heal', 'bailu-active-buff', 'bailu-active-ult');
                                    void ultEl.offsetWidth;
                                    ultEl.classList.add('bailu-active-ult');
                                    setTimeout(() => ultEl.classList.remove('bailu-active-ult'), 2000);
                                }

                                // --- Skill Announcement UI ---
                                const host = document.getElementById('battle-title');
                                if (host) {
                                    const txt = document.createElement('div');
                                    txt.innerText = "🐉 BẠCH LONG THIÊN LÔI – LÔI ĐỘNG HỒI SINH! 🐉";
                                    txt.style.cssText = `
                                        display: inline-block; margin-top: 8px; white-space: nowrap;
                                        background: linear-gradient(90deg, #0b2a4a, #4fc3ff, #ffffff, #ffd966, #ffffff, #4fc3ff, #0b2a4a);
                                        background-size: 200% auto;
                                        color: #06233f; padding: 9px 26px; border-radius: 40px; font-weight: 900;
                                        font-size: 14px; border: 2px solid #fff;
                                        box-shadow: 0 0 30px #80d4ff, 0 0 60px rgba(255,217,102,.6);
                                        text-shadow: 0 0 6px #fff;
                                        animation: bailu-ult-title 1.9s ease-out forwards, bailu-ult-title-shine 1.2s linear infinite;
                                    `;
                                    host.appendChild(txt);
                                    setTimeout(() => txt.remove(), 2000);
                                }

                                // --- RELEASE (khớp lúc rồng bổ xuống ~ 0.62s) ---
                                const bTargets = [target, ...S.aliveE.filter(e => e !== target)].slice(0, 3);

                                bTargets.forEach((en, i) => {
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0 || en.currentHp <= 0) return;

                                        // Lôi Dẫn: mục tiêu đang chịu hiệu ứng cháy/điện nhận thêm 25% sát thương
                                        const conduct = (en.burns && en.burns.length > 0) ? 1.25 : 1;
                                        let dmg = Math.floor(S.p.atk * S.dMult * (i === 0 ? 1.5 : 0.7) * conduct);

                                        if (en.shield > 0) {
                                            const blocked = Math.min(en.shield, dmg);
                                            en.shield -= blocked;
                                            dmg -= blocked;
                                        }
                                        en.currentHp -= Math.max(1, dmg);

                                        // Cảm Điện: 6% ATK x 2 lượt
                                        if (!en.burns) en.burns = [];
                                        en.burns.push({ damage: Math.floor(S.p.atk * S.dMult * 0.06), remaining: 2 });

                                        // Choáng mục tiêu chính 0.8s
                                        if (i === 0) en.stunnedUntil = Math.max(en.stunnedUntil || 0, now + 800);

                                        // FX sét đánh lên địch
                                        const card = document.querySelector(`${vsFoeSel} .fighter[data-id="${en.id}"]`)
                                            || document.querySelector(`.fighter[data-id="${en.id}"]`);
                                        if (card) {
                                            const bolt = document.createElement('div');
                                            bolt.className = 'bailu-strike-bolt';
                                            const ring = document.createElement('div');
                                            ring.className = 'bailu-strike-ring';
                                            card.appendChild(bolt);
                                            card.appendChild(ring);
                                            setTimeout(() => { bolt.remove(); ring.remove(); }, 900);
                                        }
                                    }, 620 + i * 140);
                                });

                                // --- AFTER EFFECT: chữa lành + khiên (~0.9s) ---
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    const team = pTeam.filter(c => c.currentHp > 0);
                                    if (!team.length) return;

                                    const weakest = team.reduce((a, b) =>
                                        (b.currentHp / b.maxHp) < (a.currentHp / a.maxHp) ? b : a);

                                    team.forEach(ally => {
                                        const isWeak = ally === weakest;
                                        if (isWeak) {
                                            ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.22));
                                        }
                                        ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * (isWeak ? 0.12 : 0.06));

                                        const aCard = document.querySelector(`${vsAllySel} .fighter[data-id="${ally.id}"]`);
                                        if (aCard) {
                                            const glint = document.createElement('div');
                                            glint.className = 'bailu-ally-glint';
                                            aCard.appendChild(glint);
                                            setTimeout(() => glint.remove(), 1000);

                                            if (isWeak) {
                                                const heal = document.createElement('div');
                                                heal.innerText = "✚ HỒI SINH";
                                                heal.style.cssText = "position:absolute; top:-10px; left:50%; transform:translateX(-50%); color:#aee6ff; font-weight:bold; font-size:12px; text-shadow:0 0 6px #ffd966; z-index:99; animation: float-jar 1s forwards;";
                                                aCard.appendChild(heal);
                                                setTimeout(() => heal.remove(), 1000);
                                            }
                                        }
                                    });
                                }, 900);
                            }
                        }
});

BattleSkills.add(2, "shisui_uchiha", function (S) {
    const { now } = S;
    if (S.p.id === 'shisui_uchiha' && S.aliveE.length > 0) {
                            // 30% Né tránh bẩm sinh: Shisui rất khó bị đánh trúng (tăng cường chỉ số nội tại)
                            S.p.dodgeChance = (S.p.dodgeChance || 0) + 0.30;

                            // Tỷ lệ xuất chiêu 22%
                            if (Math.random() < 0.22) {
                                const isKoto = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt Kotoamatsukami

                                // 1. Kích hoạt Animation CSS
                                const shisuiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .shisui-container`);
                                if (shisuiEl) {
                                    shisuiEl.classList.remove('shisui-active-shunshin', 'shisui-active-koto');
                                    void shisuiEl.offsetWidth; // Force reflow
                                    shisuiEl.classList.add(isKoto ? 'shisui-active-koto' : 'shisui-active-shunshin');
                                    setTimeout(() => {
                                        if (shisuiEl) shisuiEl.classList.remove('shisui-active-shunshin', 'shisui-active-koto');
                                    }, isKoto ? 2500 : 1200);
                                }

                                if (isKoto) {
                                    // === TUYỆT KỸ: KOTOAMATSUKAMI ===
                                    // Delay sát thương để khớp lúc Mắt Sharingan bừng sáng (Khoảng 1100ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Kotoamatsukami kiểm soát tâm trí, xuyên qua mọi lớp khiên vật lý/ma pháp
                                                let dmg = Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK Chuẩn
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 2000; // Choáng toàn sân 2s do bị thao túng
                                            }
                                        });

                                        // Tự bọc Khiên Susanoo 20% HP tối đa
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                        // UI Text Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "👁️ BIỆT THIÊN THẦN: KOTOAMATSUKAMI!! 👁️";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #8b0000, #ff0000, #8b0000, #111);
                        color: #fff; padding: 12px 30px; border-radius: 8px;
                        font-weight: 900; font-size: 16px;
                        box-shadow: 0 0 40px #ff0000, 0 0 60px #8b0000;
                        z-index: 99999; text-shadow: 0 0 10px #000;
                        border: 2px solid #ff0000; white-space: nowrap;
                        animation: fadeOutUp 2s ease-out forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 1100);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: SHUNSHIN NO SHISUI ===
                                    // Lướt tàn ảnh chém 3 kẻ địch
                                    const slashTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);

                                    slashTargets.forEach(enemy => {
                                        let damage = Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK

                                        // Trừ khiên nếu có
                                        if (enemy.shield > 0) {
                                            let blocked = Math.min(enemy.shield, damage);
                                            enemy.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }
                                        enemy.currentHp -= Math.max(1, damage);

                                        // Thêm hiệu ứng chảy máu từ kiếm (10% ATK/s trong 3s)
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                            remaining: 3
                                        });
                                    });

                                    // UI Text Đánh Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🍃 THUẤN THÂN CHI THUẬT! 🍃";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #004d00, #00ff80, #004d00, #111);
                    color: #fff; padding: 10px 25px; border-radius: 20px;
                    font-weight: 900; font-size: 14px;
                    box-shadow: 0 0 25px #00ff80;
                    z-index: 99999; text-shadow: 0 0 5px #000;
                    border: 1px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1.2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "pain_final", function (S) {
    const { now, target } = S;
    if (S.p.id === 'pain_final') {
                            if (S.p._painFinalCharge === undefined) S.p._painFinalCharge = 0;
                            if (S.p._painFinalUsedAwaken === undefined) S.p._painFinalUsedAwaken = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const forcedAwaken = hpRatio <= 0.35 && !S.p._painFinalUsedAwaken;
                            S.p._painFinalCharge = Math.min(3, S.p._painFinalCharge + 1);

                            const shouldProc = forcedAwaken || S.p._painFinalCharge >= 3 || Math.random() < 0.24;

                            if (shouldProc && S.aliveE.length > 0) {
                                S.p._painFinalCharge = 0;

                                // Kích hoạt CSS Animation
                                const pfEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .pain-final-container`);
                                if (pfEl) {
                                    pfEl.classList.remove('pf-active-collapse', 'pf-active-throne');
                                    void pfEl.offsetWidth; // Reflow
                                    pfEl.classList.add(forcedAwaken ? 'pf-active-throne' : 'pf-active-collapse');
                                    setTimeout(() => {
                                        if (pfEl) pfEl.classList.remove('pf-active-collapse', 'pf-active-throne');
                                    }, forcedAwaken ? 3000 : 1500);
                                }

                                if (forcedAwaken) {
                                    // === BROKEN THRONE (Awakening) ===
                                    S.p._painFinalUsedAwaken = true;

                                    // Delay sát thương và buff để khớp với hoạt ảnh giáng xuống (khoảng 2s)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
                                        S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                        S.p._painFinalBurstUntil = now + 6000; // Buff 6s

                                        // Gây sát thương cực mạnh khi giáng xuống
                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Xuyên khiên
                                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5);
                                                enemy.stunnedUntil = now + 2000;
                                            }
                                        });
                                    }, 2000);

                                    if (document.getElementById('battle-title')) {
                                        const fx = document.createElement('div');
                                        fx.innerText = "👑 BROKEN THRONE... SỰ TRỪNG PHẠT CỦA THẦN!";
                                        fx.style.cssText = `
                    position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
                    padding: 15px 35px; border-radius: 8px; font-weight: 900; font-size: 17px;
                    z-index: 99999; color: #fff; background: linear-gradient(90deg, #110022, #8a2be2, #ffffff, #8a2be2, #110022);
                    box-shadow: 0 0 50px rgba(138, 43, 226, 0.9), 0 0 80px #fff;
                    border: 2px solid #fff; white-space: nowrap; text-shadow: 0 0 10px #000;
                    animation: fadeOutUp 2.5s ease-out forwards;
                `;
                                        document.body.appendChild(fx);
                                        setTimeout(() => fx.remove(), 3000);
                                    }

                                } else {
                                    // === PLANETARY COLLAPSE ===
                                    const mainTarget = target || S.aliveE[0];
                                    const splashTargets = S.aliveE.filter(e => e !== mainTarget).slice(0, 3);

                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.0);
                                        mainTarget.stunnedUntil = now + 1000;
                                    }

                                    splashTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.4);
                                        enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 650);
                                    });

                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.18);

                                    if (document.getElementById('battle-title')) {
                                        const fx = document.createElement('div');
                                        fx.innerText = "🌌 PLANETARY COLLAPSE! ÉP NÁT TẤT CẢ!";
                                        fx.style.cssText = `
                    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
                    padding: 10px 25px; border-radius: 20px; font-weight: 900; font-size: 15px;
                    z-index: 99999; color: #fff; background: linear-gradient(90deg, #1a102f, #4b2a75, #1a102f);
                    box-shadow: 0 0 30px rgba(123, 92, 255, 0.6);
                    border: 1px solid rgba(255,255,255,0.3); white-space: nowrap;
                `;
                                        document.body.appendChild(fx);
                                        setTimeout(() => fx.remove(), 1500);
                                    }
                                }

                                // Áp dụng buff sức mạnh nếu đang trong thời gian Burst
                                if (S.p._painFinalBurstUntil && now < S.p._painFinalBurstUntil) {
                                    S.p.atk = Math.floor(S.p.atk * 1.25);
                                }
                            }
                        }
});

BattleSkills.add(2, "izuna_uchiha", function (S) {
    const { now, target } = S;
    if (S.p.id === 'izuna_uchiha' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            if (S.p._izunaIzanagiUsed === undefined) S.p._izunaIzanagiUsed = false;
                            const isIzanagi = (S.p.currentHp / S.p.maxHp) <= 0.35 && !S.p._izunaIzanagiUsed;

                            const izunaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .izuna-container`);

                            // 1. Kích hoạt CSS Animation
                            if (izunaEl) {
                                izunaEl.classList.remove('izuna-active-slash', 'izuna-active-izanagi');
                                void izunaEl.offsetWidth; // Force reflow
                                izunaEl.classList.add(isIzanagi ? 'izuna-active-izanagi' : 'izuna-active-slash');
                                setTimeout(() => {
                                    if (izunaEl) izunaEl.classList.remove('izuna-active-slash', 'izuna-active-izanagi');
                                }, isIzanagi ? 2500 : 1200);
                            }

                            if (isIzanagi) {
                                // === TUYỆT KỸ: IZANAGI ===
                                S.p._izunaIzanagiUsed = true;

                                // Hồi phục ngay lập tức (Thay đổi thực tại)
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));

                                // Delay sát thương nổ để khớp với animation (Khoảng 1200ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const hasMadara = S.aliveP.some(ally => ally.id.includes('madara') && ally.currentHp > 0);
                                    const dmgMult = hasMadara ? 5.0 : 4.0;

                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Xuyên thủng mọi rào cản
                                            enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                            enemy.stunnedUntil = now + 1500; // Áp lực làm choáng 1.5s

                                            if (!enemy.burns) enemy.burns = [];
                                            enemy.burns.push({
                                                damage: Math.floor(S.p.atk * S.dMult * 0.20),
                                                remaining: 3
                                            }); // Cháy rát hơn
                                        }
                                    });

                                    // UI Text Izanagi
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = hasMadara ? "🔥 ANH TRAI!! ẢO THUẬT TỐI THƯỢNG: IZANAGI!" : "👁️ CẤM THUẬT: IZANAGI! THỰC TẠI SẼ BỊ XÓA BỎ!";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ff0000, #8b0000, #ff0000, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 40px #ff0000, 0 0 60px #8b0000; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1200);

                            } else {
                                // === KỸ NĂNG THƯỜNG: HỎA ĐỘN + KIẾM ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                }

                                const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2); // 120% ATK
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // UI Text Kỹ năng thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 HỎA ĐỘN: HÀO HỎA CẦU CHI THUẬT!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #330000, #ff4500, #330000);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #ff4500; z-index: 99999; text-shadow: 0 0 5px #000; border: 1px solid #ffcc00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(2, "npc_cyan_cat", function (S) {
    const { target } = S;
    if (S.p.id === 'npc_cyan_cat') {
                            // 1. Kỹ năng buff khi kẻ địch tử trận (Độc lập với lượt đánh, check liên tục)
                            if (S.p._npcDeadCount === undefined) S.p._npcDeadCount = 0;

                            // Đếm số lượng kẻ địch đã nằm xuống
                            let currentDeadEnemies = S.eTeam.filter(e => e.currentHp <= 0).length;
                            let newlyDead = currentDeadEnemies - S.p._npcDeadCount;

                            if (newlyDead > 0) {
                                S.p._npcDeadCount = currentDeadEnemies; // Cập nhật mốc

                                // Buff 5% ATK và HP cho đồng đội (trừ bản thân) tương ứng với số quái vừa chết
                                S.aliveP.forEach(ally => {
                                    if (ally.id !== S.p.id && ally.currentHp > 0) {
                                        let atkBuff = Math.floor(ally.atk * 0.05 * newlyDead);
                                        let hpBuff = Math.floor(ally.maxHp * 0.05 * newlyDead);

                                        ally.atk += atkBuff;
                                        ally.maxHp += hpBuff;
                                        ally.currentHp += hpBuff; // Bơm trực tiếp lượng HP Max tăng thêm vào HP hiện tại
                                    }
                                });

                                // Hồi đáp UI mượt mà
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "✨ LINH HỒN ĐÃ ĐƯỢC CHUYỂN HÓA! TĂNG CHỈ SỐ ĐỒNG ĐỘI! ✨";
                                    msg.style.cssText = `
                position: fixed; bottom: 50px; left: 50%; transform: translateX(-50%);
                background: rgba(0, 139, 139, 0.8); color: #e0ffff; padding: 6px 15px; 
                border-radius: 12px; font-weight: bold; font-size: 11px; z-index: 99999;
                box-shadow: 0 0 10px #00ffff; border: 1px solid #00ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }

                            // 2. Kỹ năng xuất chiêu chính (15% tỷ lệ)
                            if (Math.random() < 0.15 && S.aliveE.length > 0) {
                                // Kích hoạt class animation CSS
                                const npcEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .npc-cyan-container`);
                                if (npcEl) {
                                    npcEl.classList.remove('npc-active');
                                    void npcEl.offsetWidth; // Force reflow
                                    npcEl.classList.add('npc-active');
                                    setTimeout(() => {
                                        if (npcEl) npcEl.classList.remove('npc-active');
                                    }, 1800);
                                }

                                let totalStolenAtk = 0;
                                let totalStolenHp = 0;

                                // Quét qua toàn bộ kẻ địch để cướp 20%
                                S.aliveE.forEach(enemy => {
                                    let stealAtk = Math.floor(enemy.atk * 0.20);
                                    let stealHp = Math.floor(enemy.maxHp * 0.20);

                                    // Gọt chỉ số kẻ địch (Đảm bảo ATK tối thiểu là 1)
                                    enemy.atk = Math.max(1, enemy.atk - stealAtk);
                                    enemy.maxHp = Math.max(1, enemy.maxHp - stealHp);
                                    // Ép HP hiện tại không vượt quá Max HP mới
                                    enemy.currentHp = Math.min(enemy.currentHp, enemy.maxHp);

                                    // Bồi thêm một lượng sát thương tiêu chuẩn (150% ATK) để cấu máu 
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);

                                    totalStolenAtk += stealAtk;
                                    totalStolenHp += stealHp;
                                });

                                // Bơm chỉ số vừa cướp được vào bản thân
                                S.p.atk += totalStolenAtk;
                                S.p.maxHp += totalStolenHp;
                                S.p.currentHp += totalStolenHp;

                                // Bung khiên bảo vệ toàn đội bằng 15% Max HP của bản thân
                                let shieldBuff = Math.floor(S.p.maxHp * 0.15);
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + shieldBuff;
                                    }
                                });

                                // Hiệu ứng Text UI bùng nổ theo đúng style Cyan
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐾 apple meo meo🐾";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #002233, #00ffff, #008b8b, #00ffff, #002233);
                color: #fff; padding: 12px 30px; border-radius: 20px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #00ffff, 0 0 50px rgba(0, 255, 255, 0.6); 
                z-index: 99999; text-shadow: 0 0 8px #000; border: 2px solid #e0ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            } else {
                                // Đánh thường nếu không tung skill
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                }
                            }
                        }
});

BattleSkills.add(2, "hashirama_founder", function (S) {
    const { now, target } = S;
    if (S.p.id === 'hashirama_founder') {
                            // 1. Phục hồi thụ động 5% HP mỗi lượt
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.05));

                            // Kích hoạt skill 20%
                            if (Math.random() < 0.20 && S.aliveE.length > 0) {
                                const isSageMode = (S.p.currentHp / S.p.maxHp) <= 0.40;
                                const hashiramaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hashirama-container`);

                                // 2. CSS Animation 
                                if (hashiramaEl) {
                                    hashiramaEl.classList.remove('hashirama-active-dragon', 'hashirama-active-sage');
                                    void hashiramaEl.offsetWidth; // Force reflow
                                    hashiramaEl.classList.add(isSageMode ? 'hashirama-active-sage' : 'hashirama-active-dragon');
                                    setTimeout(() => {
                                        if (hashiramaEl) hashiramaEl.classList.remove('hashirama-active-dragon', 'hashirama-active-sage');
                                    }, isSageMode ? 2500 : 1200);
                                }

                                if (isSageMode) {
                                    // === TUYỆT KỸ: CHÂN PHÁP THIÊN THỦ ===
                                    // Hồi 30% HP tối đa
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.30));

                                    // Bọc Khiên Mộc Độn cho toàn đội (25% HP tối đa của Hashirama)
                                    const shieldAmount = Math.floor(S.p.maxHp * 0.25);
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) {
                                            ally.shield = (ally.shield || 0) + shieldAmount;
                                        }
                                    });

                                    // Delay sát thương để khớp lúc Bàn tay khổng lồ giáng xuống (Khoảng 1000ms)
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return;

                                        S.aliveE.forEach(enemy => {
                                            if (enemy.currentHp > 0) {
                                                enemy.shield = 0; // Xóa sạch khiên của địch
                                                let dmg = Math.floor(S.p.atk * S.dMult * 4.5); // 450% ATK Chuẩn
                                                enemy.currentHp -= Math.max(1, dmg);
                                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s do bị đè nát
                                            }
                                        });

                                        // UI Text Bùng Nổ
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🌳 TIÊN PHÁP: CHÂN PHÁP THIÊN THỦ!! 💥";
                                            msg.style.cssText = `
                        position: fixed;
                        bottom: 35px;
                        left: 50%;
                        transform: translateX(-50%);
                        background: linear-gradient(90deg, #111, #228b22, #8b4513, #228b22, #111);
                        color: #fff;
                        padding: 12px 30px;
                        border-radius: 8px;
                        font-weight: 900;
                        font-size: 16px;
                        box-shadow: 0 0 40px #32cd32, 0 0 60px #8b4513;
                        z-index: 99999;
                        text-shadow: 0 0 5px #000;
                        border: 2px solid #fff;
                        white-space: nowrap;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2500);
                                        }
                                    }, 1000); // 1000ms delay khớp CSS keyframe
                                } else {
                                    // === KỸ NĂNG THƯỜNG: MỘC LONG ===
                                    if (target) {
                                        let damage = Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK

                                        if (target.shield > 0) {
                                            let blocked = Math.min(target.shield, damage);
                                            target.shield -= blocked;
                                            damage -= blocked;
                                        }

                                        if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(target.shieldStat)));
                                        }

                                        target.currentHp -= Math.max(1, damage);

                                        // Hút máu (Hồi 15% lượng sát thương gây ra)
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(damage * 0.15));
                                    }

                                    // UI Text Đánh Thường
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🐉 MỘC ĐỘN: MỘC LONG THUẬT! 🐉";
                                        msg.style.cssText = `
                    position: fixed;
                    bottom: 25px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(90deg, #2b1d0e, #228b22, #2b1d0e);
                    color: #fff;
                    padding: 8px 25px;
                    border-radius: 20px;
                    font-weight: 900;
                    font-size: 14px;
                    box-shadow: 0 0 25px #32cd32;
                    z-index: 99999;
                    text-shadow: 0 0 5px #000;
                    border: 1px solid #8b4513;
                    white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(2, "luffy_pre_ts", function (S) {
    const { now, target } = S;
    if (S.p.id === 'luffy_pre_ts') {
                            if (S.p._luffyCombo === undefined) S.p._luffyCombo = 0;
                            S.p._luffyCombo++;

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const lowHp = hpRatio <= 0.40;
                            const proc = Math.random() < 0.24 || S.p._luffyCombo >= 3 || lowHp;

                            if (proc && S.aliveE.length > 0) {
                                S.p._luffyCombo = 0;

                                // 1. Kích hoạt hoạt ảnh CSS
                                const luffyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .luffy-prets-container`);
                                if (luffyEl) {
                                    luffyEl.classList.remove('luffy-active-gear2');
                                    void luffyEl.offsetWidth; // Force reflow
                                    luffyEl.classList.add('luffy-active-gear2');
                                    setTimeout(() => {
                                        if (luffyEl) luffyEl.classList.remove('luffy-active-gear2');
                                    }, 1500);
                                }

                                const mainTarget = target || S.aliveE[0];

                                // 2. Tính sát thương (Có buff nếu HP thấp)
                                if (mainTarget) {
                                    const mainMult = lowHp ? 2.5 : 2.0; // Nếu máu thấp đấm 250% ATK
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    mainTarget.stunnedUntil = now + (lowHp ? 1000 : 700); // Choáng nhẹ
                                }

                                // Đấm thêm mục tiêu phụ
                                const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);

                                extraTargets.forEach(enemy => {
                                    const extraMult = lowHp ? 1.0 : 0.8;
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * extraMult);
                                });

                                // 3. Khả năng sinh tồn
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);
                                if (lowHp) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10)); // Hồi 10%
                                }

                                // 4. UI Text Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = lowHp ? "♨️ GEAR SECOND: GOMU GOMU NO GATLING! 👊" : "👊 GOMU GOMU NO... GATLING!";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #7a1f1f, #ff3a3a, #ff8a00, #ff3a3a, #7a1f1f);
                color: #fff; padding: 12px 28px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #ff3a3a, 0 0 50px rgba(255, 138, 0, 0.6); 
                z-index: 99999; text-shadow: 0 0 8px #000; border: 2px solid #ffd54f; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(2, "zoro_pre_ts", function (S) {
    const { now } = S;
    if (S.p.id === 'zoro_pre_ts' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            let hasLuffy = S.aliveP.some(ally => ally.id === 'luffy_pre_ts' && ally.currentHp > 0);
                            let isAsura = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% HP kích hoạt Asura

                            // 1. Kích hoạt hoạt ảnh CSS
                            const zoroEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .zoro-prets-container`);
                            if (zoroEl) {
                                zoroEl.classList.remove('zoro-active-onigiri', 'zoro-active-asura');
                                void zoroEl.offsetWidth; // Force reflow
                                zoroEl.classList.add(isAsura ? 'zoro-active-asura' : 'zoro-active-onigiri');
                                setTimeout(() => {
                                    if (zoroEl) zoroEl.classList.remove('zoro-active-onigiri', 'zoro-active-asura');
                                }, isAsura ? 2000 : 1200);
                            }

                            // 2. Delay sát thương nếu là Asura để khớp với lúc vung kiếm (khoảng 800ms)
                            setTimeout(() => {
                                if (S.p.currentHp <= 0) return;

                                let dmgMult = isAsura ? 4.5 : 2.6;
                                if (hasLuffy) dmgMult += 0.5; // Synergy buff

                                let zoroTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);

                                zoroTargets.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        if (isAsura) enemy.shield = 0; // Asura chém xuyên khiên (True Damage)

                                        let damage = Math.floor(S.p.atk * S.dMult * dmgMult);
                                        if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                        }

                                        enemy.currentHp -= Math.max(1, damage);

                                        // Hiệu ứng chảy máu
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                            remaining: 3
                                        });

                                        if (isAsura) enemy.stunnedUntil = now + 1200; // Choáng ngợp bởi Asura
                                    }
                                });

                                if (isAsura) {
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                }

                                // 3. UI Text Phân Loại
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isAsura ? "⚔️ CỬU SƠN BÁT HẢI... TU LA NHẤT KÍCH! ⚔️" : (hasLuffy ? "⚔️ LÊN ĐI LUFFY! TAM KIẾM PHÁI! ⚔️" : "🌪️ TAM KIẾM PHÁI: QUỶ TRẢM! 🌪️");
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, ${isAsura ? '#8a2be2' : '#009933'}, ${isAsura ? '#4b0082' : '#00ff66'}, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px ${isAsura ? '#8a2be2' : '#00ff66'}; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), isAsura ? 2000 : 1500);
                                }
                            }, isAsura ? 800 : 0); // Khớp timing với keyframe vung kiếm
                        }
});

BattleSkills.add(2, "kensou_kof98", function (S) {
    const { now } = S;
    if (S.p.id === 'kensou_kof98' && Math.random() < 0.20) {
                            // 1. Kích hoạt chuỗi hoạt ảnh CSS (Ăn bánh bao -> Đấm rồng)
                            const kensouEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kensou-container`);
                            if (kensouEl) {
                                kensouEl.classList.remove('kensou-active');
                                void kensouEl.offsetWidth; // Reflow
                                kensouEl.classList.add('kensou-active');
                                setTimeout(() => {
                                    if (kensouEl) kensouEl.classList.remove('kensou-active');
                                }, 1200);
                            }

                            // 2. Tìm Athena trong đội (Synergy)
                            const athena = S.aliveP.find(ally => ally.id === 'athena_kof98' && ally.currentHp > 0);

                            // 3. Xử lý Hồi máu cho bản thân từ Bánh Bao
                            let healSelf = Math.floor(S.p.maxHp * 0.15);
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + healSelf);

                            // 4. Kích hoạt sát thương Thần Long lên 2 kẻ địch ngẫu nhiên
                            let dragonTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            let dmgMult = athena ? 2.5 : 2.0; // Dame cơ bản 200%, có Athena tăng thành 250%

                            dragonTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                if (athena) {
                                    enemy.stunnedUntil = now + 1000; // Choáng 1s nếu có sức mạnh tình yêu
                                }
                            });

                            // 5. Nếu có Athena: Tăng vĩnh viễn ATK và tạo khiên cho crush
                            if (athena) {
                                S.p.atk = Math.floor(S.p.atk * 1.15); // +15% ATK
                                athena.shield = (athena.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                            }

                            // 6. Hiệu ứng Text UI bùng nổ trên màn hình
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = athena ? "💖 VÌ ATHENA!! THẦN LONG BẠO PHÁT! 🐉" : "🥟 BÁNH BAO NGON QUÁ! CHOUKYUUDAN! 🐉";
                                msg.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #003366, #00ffff, ${athena ? '#ff66cc' : '#00aaff'}, #003366);
            color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #00ffff; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid ${athena ? '#ff66cc' : '#fff'}; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(2, "denji_makima_csm", function (S) {
    const { now, target } = S;
    if (S.p.id === 'denji_makima_csm' && Math.random() < 0.22 && S.aliveE.length > 0) {

                            if (S.p._dxmAwakened === undefined) S.p._dxmAwakened = false;
                            if (!S.p._dxmStack) S.p._dxmStack = 0;

                            const dxmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dxm-duo-container`);
                            if (dxmEl) {
                                dxmEl.classList.remove('dxm-active');
                                void dxmEl.offsetWidth; // Force reflow
                                dxmEl.classList.add('dxm-active');
                                setTimeout(() => {
                                    if (dxmEl) dxmEl.classList.remove('dxm-active');
                                }, 1600);
                            }

                            const mainTarget = target || S.aliveE[0];
                            const isAwakening = !S.p._dxmAwakened && (S.p.currentHp / S.p.maxHp) <= 0.30;

                            if (isAwakening) {
                                // === QUỶ CƯA THỨC TỈNH (1 LẦN/TRẬN) ===
                                S.p._dxmAwakened = true;

                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));
                                S.p.atk = Math.floor(S.p.atk * 1.18);
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;
                                    let totalDmg = 0;
                                    S.aliveE.forEach(enemy => {
                                        if (enemy && enemy.currentHp > 0) {
                                            let dmg = Math.floor(S.p.atk * S.dMult * 1.5);
                                            if (enemy.shield > 0) {
                                                let blocked = Math.min(enemy.shield, dmg);
                                                enemy.shield -= blocked;
                                                dmg -= blocked;
                                            }
                                            dmg = Math.max(1, dmg);
                                            enemy.currentHp -= dmg;
                                            totalDmg += dmg;
                                        }
                                    });
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(totalDmg * 0.20));
                                }, 1300);

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "⛓️ QUỶ CƯA THỨC TỈNH - CHAINSAW MAN HYBRID! ⛓️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #b30000, #ff4444, #b30000, #1a0000);
                color: #fff; padding: 14px 34px; border-radius: 10px; font-weight: 900;
                font-size: 16px; letter-spacing: 0.8px;
                box-shadow: 0 0 40px rgba(255,40,40,0.9), 0 0 80px rgba(180,0,0,0.5);
                border: 2px solid rgba(255,255,255,0.6);
                text-shadow: 0 0 8px #000, 0 0 16px rgba(255,150,150,0.9);
                z-index: 99999; white-space: nowrap; pointer-events: none;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 2200);
                                }
                                return BattleSkills.STOP;
                            }

                            setTimeout(() => {
                                if (S.p.currentHp <= 0 || !mainTarget || mainTarget.currentHp <= 0) return;

                                if (S.p._dxmStack >= 2) {
                                    // === RIP! CHAINSAW EXECUTION ===
                                    mainTarget.shield = 0;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.0);
                                    mainTarget.stunnedUntil = now + 1400;

                                    if (!mainTarget.burns) mainTarget.burns = [];
                                    mainTarget.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                        remaining: 2
                                    });

                                    S.p._dxmStack = 0;

                                    const healTeam = Math.floor(S.p.maxHp * 0.10);
                                    S.aliveP.forEach(ally => {
                                        if (ally.currentHp > 0) ally.currentHp = Math.min(ally.maxHp, ally.currentHp + healTeam);
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🩸 RIP! CHAINSAW EXECUTION! 🩸";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #0a0a0a, #d40000, #ff2222, #d40000, #0a0a0a);
                    color: #fff; padding: 12px 30px; border-radius: 10px; font-weight: 900;
                    font-size: 15px; letter-spacing: 0.6px;
                    box-shadow: 0 0 45px rgba(255,30,30,0.95), 0 0 90px rgba(150,0,0,0.45);
                    border: 2px solid rgba(255,255,255,0.55);
                    text-shadow: 0 0 8px #000, 0 0 18px rgba(255,140,140,0.9);
                    z-index: 99999; white-space: nowrap; pointer-events: none;
                `;
                                        document.getElementById('battle-title').appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                } else {
                                    // === LỆNH KHUẤT PHỤC: tích stack ===
                                    S.p._dxmStack++;
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.3);
                                    mainTarget.atk = Math.floor(mainTarget.atk * 0.92);

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = `⛓️ Makima: Lệnh Khuất Phục [${S.p._dxmStack}/3]`;
                                        msg.style.cssText = `
                    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #1a0010, #8a0020, #ff8fa8, #8a0020, #1a0010);
                    color: #ffe6ec; padding: 8px 22px; border-radius: 8px; font-weight: 700;
                    font-size: 13px; box-shadow: 0 0 22px rgba(220,40,90,0.55);
                    border: 1px solid rgba(255,180,200,0.4); text-shadow: 0 0 5px #000;
                    z-index: 99999; white-space: nowrap; pointer-events: none;
                `;
                                        document.getElementById('battle-title').appendChild(msg);
                                        setTimeout(() => msg.remove(), 1400);
                                    }
                                }
                            }, 900);
                        }
});
