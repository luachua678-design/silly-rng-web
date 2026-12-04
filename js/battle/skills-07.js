/* =====================================================================
   Kỹ năng chiến đấu — phần 07/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: mitsuri_kanroji_love_hashira, himmel_hero, gojfwww, happy_zenitsu_rework, neymar_mythic, frieren_mythic, deku_50_percent, tobirama_2nd_hokage, hidan_akatsuki, midnon3, madara_war_clans, jiraiya_sage_mode, kisame_akatsuki, andy_bogard_kof98, mark_conquest_arc, jiraiya_sannin, milim_nava, ichigo_first_zanpakuto, bakugo_mythic
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "mitsuri_kanroji_love_hashira", function (S) {
    const { now, target } = S;
    if (S.p.id === 'mitsuri_kanroji_love_hashira' && S.aliveE.length > 0) {
                            if (S.p._mitsuriHeartBeats === undefined) S.p._mitsuriHeartBeats = 0;

                            // Tích chắc chắn theo mỗi đòn đánh thường; đủ 3 nhịp sẽ thi triển.
                            S.p._mitsuriHeartBeats++;

                            if (S.p._mitsuriHeartBeats >= 3) {
                                S.p._mitsuriHeartBeats = 0;

                                const mitsuriEl = document.querySelector(
                                    `.fighter[data-id="${S.p.id}"] .msr-love-container`
                                );

                                if (mitsuriEl) {
                                    mitsuriEl.classList.remove('msr-love-active');
                                    void mitsuriEl.offsetWidth;
                                    mitsuriEl.classList.add('msr-love-active');
                                    setTimeout(() => mitsuriEl.classList.remove('msr-love-active'), 1200);
                                }

                                const mainTarget = target || S.aliveE[Math.floor(Math.random() * S.aliveE.length)];
                                const isBurned = mainTarget && mainTarget.burns && mainTarget.burns.length > 0;

                                if (mainTarget) {
                                    // 3 hit, tổng 270% ATK
                                    for (let hit = 0; hit < 3; hit++) {
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.90);
                                    }

                                    mainTarget.stunnedUntil = now + 650;

                                    // Finisher mạnh hơn lên mục tiêu đang bị burn
                                    if (isBurned) {
                                        mainTarget.shield = 0;
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 0.85);
                                    }
                                }

                                const sideTargets = S.aliveE
                                    .filter(enemy => enemy !== mainTarget && enemy.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);

                                sideTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.75);
                                    enemy.stunnedUntil = now + 350;
                                });

                                const lowestAlly = S.aliveP.reduce((lowest, ally) =>
                                    (ally.currentHp / ally.maxHp) < (lowest.currentHp / lowest.maxHp) ?
                                    ally :
                                    lowest
                                );

                                if (lowestAlly) {
                                    lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(S.p.maxHp * 0.16);
                                }

                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isBurned ?
                                        "♥ LOVE BREATHING: LUYẾN LUYẾN XÀ LUYẾN!! ♥" :
                                        "♥ Luyến Trụ · Kiếm Mềm Loạn Vũ!! ♥";

                                    msg.style.cssText = `
                position: fixed; bottom: -65px; left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #8d1d62, #ff5aa9, #ffe6f3, #b9ff89, #ff5aa9, #8d1d62);
                color: #fff; padding: 12px 28px; border-radius: 14px;
                font-weight: 900; font-size: 15px; letter-spacing: .4px;
                border: 2px solid #ffd0e6; white-space: nowrap;
                text-shadow: 0 0 7px #7a174f, 0 0 15px #ff4ca1;
                box-shadow: 0 0 18px #ff4ca1, 0 0 42px rgba(186,255,137,.75);
                z-index: 99999; pointer-events: none;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;

                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(3, "himmel_hero", function (S) {
    const { now, target } = S;
    if (S.p.id === 'himmel_hero' && Math.random() < 0.20) {

                            // 1. Kiểm tra xem có Frieren trong đội sống sót không
                            let frieren = S.aliveP.find(ally => ally.id === 'frieren_mythic' && ally.currentHp > 0);
                            let dmgMult = frieren ? 3.5 : 2.5;

                            // 2. Kích hoạt chuỗi Animation CSS (Lướt chém & Nở hoa)
                            const himmelEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .himmel-container`);
                            if (himmelEl) {
                                himmelEl.classList.remove('himmel-active');
                                void himmelEl.offsetWidth; // Reflow để restart animation
                                himmelEl.classList.add('himmel-active');
                                setTimeout(() => {
                                    if (himmelEl) himmelEl.classList.remove('himmel-active');
                                }, 1800);
                            }

                            // 3. Sát thương mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                target.stunnedUntil = now + 1000; // Cú chém thần tốc gây choáng 1s
                            }

                            // 4. Sát thương mục tiêu phụ (120% ATK)
                            const extraTargets = S.aliveE.filter(e => e !== target && e.currentHp > 0)
                                .sort(() => 0.5 - Math.random())
                                .slice(0, 2);
                            extraTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                            });

                            // 5. Bọc Khiên cho toàn đội (15% HP)
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                }
                            });

                            // 6. Synergy đặc biệt với Frieren: Hồi máu cho Frieren
                            if (frieren) {
                                let healFrieren = Math.floor(frieren.maxHp * 0.20);
                                frieren.currentHp = Math.min(frieren.maxHp, frieren.currentHp + healFrieren);
                            }

                            // 7. Hiệu ứng UI Text rực rỡ nổi lên màn hình
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = frieren ? "💠 VÌ FRIEREN! KIẾM PHÁP DŨNG SĨ! 💠" : "⚔️ DŨNG SĨ SẼ LÀM THẾ! ⚔️";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #102a43, #87cefa, #ffffff, #87cefa, #102a43);
            color: #000; padding: 10px 28px; border-radius: 20px; font-weight: 900;
            font-size: 14px; box-shadow: 0 0 30px #87cefa, 0 0 60px rgba(135,206,250,0.5); z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(3, "gojfwww", function (S) {
    const { now } = S;
    if (S.p.id === 'gojfwww' && Math.random() < 0.22) {
                            // 1. Kích hoạt hoạt ảnh nổ CSS
                            const nzkEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .nzk-aw-container`);
                            if (nzkEl) {
                                nzkEl.classList.remove('nzk-active');
                                void nzkEl.offsetWidth; // Force reflow
                                nzkEl.classList.add('nzk-active');
                                setTimeout(() => {
                                    if (nzkEl) nzkEl.classList.remove('nzk-active');
                                }, 1200);
                            }

                            // 2. Kiểm tra Synergy với Tanjiro
                            const tanjiro = S.aliveP.find(ally => ally.id === 'tanjiro_mythic' && ally.currentHp > 0);
                            const dmgMult = tanjiro ? 3.8 : 2.4; // Có Tanjiro sát thương bùng nổ lên 380%

                            // 3. Tấn công 2 kẻ địch ngẫu nhiên
                            const bloodTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);
                            bloodTargets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800); // Choáng nhẹ do nổ

                                // Hiệu ứng Thiêu Đốt (Lửa Huyết Quỷ)
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                    remaining: 3
                                });
                            });

                            // 4. Hồi phục cho bản thân
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                            // 5. Hồi phục cho đồng đội thấp máu nhất (hoặc bảo vệ Tanjiro)
                            const aliveAllies = S.aliveP.filter(a => a.currentHp > 0 && a.id !== S.p.id);
                            if (aliveAllies.length > 0) {
                                const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                    (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                );
                                lowestAlly.currentHp = Math.min(lowestAlly.maxHp, lowestAlly.currentHp + Math.floor(S.p.maxHp * 0.10));
                            }

                            if (tanjiro) {
                                tanjiro.shield = (tanjiro.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                            }

                            // 6. Hiệu ứng Text UI nổi bật
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = tanjiro ? "🔥 EM SẼ BẢO VỆ ANH! BỘC HUYẾT! 💥" : "🩸 HUYẾT QUỶ THUẬT: BỘC HUYẾT! 🔥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #4a0010, #ff1493, #ff4500, #ff1493, #4a0010);
            color: #fff; padding: 12px 28px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #ff1493, 0 0 50px #ff4500; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #ffb6c1; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(3, "happy_zenitsu_rework", function (S) {
    const { now } = S;
    if (S.p.id === 'happy_zenitsu_rework' && Math.random() < 0.22) {
                            // 1. Tìm Nezuko (ID: gojfwww) trong đội hình phe ta
                            const nezuko = S.aliveP.find(ally => ally.id === 'gojfwww' && ally.currentHp > 0);

                            // Tăng sát thương nếu có Nezuko (120% -> 200%)
                            const dmgMult = nezuko ? 2.0 : 1.2;

                            // 2. Kích hoạt hoạt ảnh lướt (Godspeed) bằng CSS class
                            const hzEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hz-rework-container`);
                            if (hzEl) {
                                hzEl.classList.remove('hz-active');
                                void hzEl.offsetWidth; // Reflow để khởi động lại animation
                                hzEl.classList.add('hz-active');
                                setTimeout(() => {
                                    if (hzEl) hzEl.classList.remove('hz-active');
                                }, 1200);
                            }

                            // 3. Tấn công 3 kẻ địch ngẫu nhiên (hoặc đánh dồn nếu ít địch)
                            const targets = [];
                            for (let i = 0; i < 3; i++) {
                                if (S.aliveE.length > 0) {
                                    targets.push(S.aliveE[Math.floor(Math.random() * S.aliveE.length)]);
                                }
                            }

                            targets.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                enemy.stunnedUntil = now + 500; // Choáng siêu ngắn (tốc độ sét)
                            });

                            // 4. Nếu có Nezuko, bọc Khiên và Hồi Máu cho crush
                            if (nezuko) {
                                nezuko.shield = (nezuko.shield || 0) + Math.floor(S.p.maxHp * 0.25);
                                nezuko.currentHp = Math.min(nezuko.maxHp, nezuko.currentHp + Math.floor(nezuko.maxHp * 0.15));
                            }

                            // 5. Hiệu ứng Text UI
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = nezuko ? "⚡ NEZUKO-CHWAAAN~~!! 💖" : "⚡ HƠI THỞ SẤM SÉT: PHÍCH LỊCH NHẤT THIỂM! ⚡";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #ffcc00, ${nezuko ? '#ff1493' : '#ffffff'}, #ffcc00);
            color: #000; padding: 10px 25px; border-radius: 20px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #ffcc00, 0 0 50px ${nezuko ? '#ff1493' : '#ffffaa'}; z-index: 99999;
            text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }
                        }
});

BattleSkills.add(3, "neymar_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'neymar_mythic' && Math.random() < 0.22) {
                            // 1. Kích hoạt Animation CSS đồng bộ mượt mà
                            const njrEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .neymar-container`);
                            if (njrEl) {
                                njrEl.classList.remove('njr-active');
                                void njrEl.offsetWidth; // Kích hoạt Reflow để re-trigger CSS keyframes 
                                njrEl.classList.add('njr-active');
                                setTimeout(() => {
                                    if (njrEl) njrEl.classList.remove('njr-active');
                                }, 1400);
                            }

                            // 2. Xử lý Trạng thái & Sát thương Combat Logic
                            // Đôi chân samba lả lướt tự tạo lớp Khiên bảo vệ bằng 15% HP tối đa của bản thân
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                            // Tấn công dồn sát thương lên mục tiêu chính (250% ATK) và gây trạng thái chóng mặt (Choáng 1s)
                            if (target && target.currentHp > 0) {
                                let mainDmg = Math.floor(S.p.atk * S.dMult * 2.5);
                                target.currentHp -= Math.max(1, mainDmg);
                                target.stunnedUntil = now + 1000; // Choáng bất động 1 giây
                            }

                            // Samba Trick: Cứa lòng ngẫu nhiên thêm tối đa 2 mục tiêu địch khác còn sống (180% ATK mỗi mục tiêu)
                            const extraTargets = S.aliveE.filter(e => e !== target).sort(() => 0.5 - Math.random()).slice(0, 2);
                            extraTargets.forEach(enemy => {
                                let extraDmg = Math.floor(S.p.atk * S.dMult * 1.8);
                                enemy.currentHp -= Math.max(1, extraDmg);
                            });

                            // 3. Hiệu ứng Text UI thông báo Kỹ năng siêu ngầu chuẩn vibe bóng đá Samba nghệ thuật
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "⚽ RAINBOW FLICK: SAMBA OUSADIA! 🇧🇷";
                                msg.style.cssText = `
            position: fixed;
            bottom: 35px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(90deg, #009c3b, #ffdf00, #002776, #009c3b);
            background-size: 300% 100%;
            color: #fff;
            padding: 12px 32px;
            border-radius: 50px;
            font-weight: 900;
            font-size: 15px;
            letter-spacing: 1px;
            text-shadow: 0 2px 5px rgba(0,0,0,0.9);
            box-shadow: 0 0 25px #ffdf00, inset 0 0 10px #fff;
            border: 2px solid #fff;
            z-index: 99999;
            white-space: nowrap;
            animation: njrPopUI 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        `;

                                // Nhúng keyframe tạo chuyển động pop-up cục bộ mượt mà
                                if (!document.getElementById('njr-txt-fx')) {
                                    const style = document.createElement('style');
                                    style.id = 'njr-txt-fx';
                                    style.innerHTML = `@keyframes njrPopUI { 0% { opacity:0; transform: translateX(-50%) scale(0.6) translateY(25px); } 100% { opacity:1; transform: translateX(-50%) scale(1) translateY(0); } }`;
                                    document.head.appendChild(style);
                                }

                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1400);
                            }
                        }
});

BattleSkills.add(3, "frieren_mythic", function (S) {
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

BattleSkills.add(3, "deku_50_percent", function (S) {
    const { now, target } = S;
    if (S.p.id === 'deku_50_percent') {
                            // Khởi tạo state nếu chưa có
                            if (S.p._deku50Adrenaline === undefined) S.p._deku50Adrenaline = 0;
                            if (S.p._deku50PermaBuff === undefined) S.p._deku50PermaBuff = 0;
                            if (S.p._deku50BaseAtk === undefined) S.p._deku50BaseAtk = S.p.atk;

                            // Tích tầng Adrenaline (tối đa 3)
                            S.p._deku50Adrenaline = Math.min(3, S.p._deku50Adrenaline + 1);

                            const hpRatio = S.p.currentHp / S.p.maxHp;
                            const forcedSurge = hpRatio <= 0.40 || S.p._deku50Adrenaline >= 3;
                            const hasSynergy = S.aliveP.some(ally =>
                                ally.id === 'deku_100_fullcowl' ||
                                ally.id === 'churo_mythic' ||
                                (ally.name && ally.name.includes('All Might'))
                            );

                            // 1. Kỹ năng phụ: Blackwhip kéo (22% tỷ lệ, không cần surge)
                            if (!forcedSurge && Math.random() < 0.22 && S.aliveE.length > 0) {
                                const extraTarget = S.aliveE.filter(e => e !== target)[0] || S.aliveE[0];
                                if (extraTarget) {
                                    extraTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.4);
                                    extraTarget.stunnedUntil = now + 500;
                                }

                                // UI Text nhẹ
                                const msg = document.createElement('div');
                                msg.innerText = "🕸️ BLACKWHIP!";
                                msg.style.cssText = `
            position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%);
            background: #0a2f1a; color: #aaffdd; padding: 4px 14px; border-radius: 20px;
            font-weight: bold; font-size: 12px; box-shadow: 0 0 12px #00ffaa;
            z-index: 99999; border: 1px solid #00ffaa; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1000);
                            }

                            // 2. SURGE MODE – kích hoạt khi đủ 3 tầng hoặc máu thấp
                            if (forcedSurge && S.aliveE.length > 0) {
                                S.p._deku50Adrenaline = 0;

                                // Kích hoạt animation CSS
                                const dekuEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .deku50-rework-container`);
                                if (dekuEl) {
                                    dekuEl.classList.remove('deku50-surge');
                                    void dekuEl.offsetWidth;
                                    dekuEl.classList.add('deku50-surge');
                                    setTimeout(() => dekuEl.classList.remove('deku50-surge'), 1000);
                                }

                                // Buff vĩnh viễn ATK (tối đa 2 lần, mỗi lần +12%)
                                if (S.p._deku50PermaBuff < 2) {
                                    S.p._deku50PermaBuff++;
                                    S.p.atk = Math.floor(S.p._deku50BaseAtk * (1 + S.p._deku50PermaBuff * 0.12));
                                }

                                // Xác định mục tiêu chính
                                const mainTarget = target || S.aliveE[0];
                                // Sát thương chính (280% ATK)
                                if (mainTarget) {
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 2.8);
                                    mainTarget.stunnedUntil = now + 1000;
                                }

                                // Sát thương phụ lên 2 kẻ địch khác (120% ATK mỗi mục)
                                const extraTargets = S.aliveE
                                    .filter(e => e !== mainTarget && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);
                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 800);
                                });

                                // Hiệu ứng trói buộc toàn bộ địch (choáng 1s)
                                S.aliveE.forEach(enemy => {
                                    enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1000);
                                });

                                // Hồi 10% HP & Tạo Khiên 15% HP
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.10));
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                // Synergy: tăng thêm 8% HP khiên và hồi 5% HP nếu có đồng minh đặc biệt
                                if (hasSynergy) {
                                    S.p.shield += Math.floor(S.p.maxHp * 0.08);
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.05));
                                }

                                // Hiệu ứng Text UI bùng nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasSynergy ?
                                        "💥 MANCHESTER SMASH – BLACKWHIP OVERDRIVE! (PLUS ULTRA) 💥" :
                                        "🌪️ MANCHESTER SMASH! SURGE MODE!! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(135deg, #0b3320, #00ffaa, #004d26);
                color: #fff; padding: 10px 28px; border-radius: 40px; font-weight: 900;
                font-size: 15px; letter-spacing: 1px; text-shadow: 0 0 10px #00ffaa;
                box-shadow: 0 0 28px #00ffaa, 0 0 45px rgba(0,255,170,0.5);
                border: 1px solid #aaffdd; z-index: 99999; white-space: nowrap;
                animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(3, "tobirama_2nd_hokage", function (S) {
    const { now, target } = S;
    if (S.p.id === 'tobirama_2nd_hokage' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isUlt = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% kích hoạt tuyệt sát
                            const hokageLineage = ['hashirama_founder', 'hiruzen_3rd_hokage', 'minato_hokage', 'tsunade_mythic', 'tsunade_byakugou'];
                            const hasHokageSynergy = S.aliveP.some(ally => hokageLineage.includes(ally.id) && ally.currentHp > 0);

                            // 1. Kích hoạt Animation CSS
                            const tbrEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .tbr-container`);
                            if (tbrEl) {
                                tbrEl.classList.remove('tbr-active-water', 'tbr-active-ult');
                                void tbrEl.offsetWidth; // Force reflow
                                tbrEl.classList.add(isUlt ? 'tbr-active-ult' : 'tbr-active-water');
                                setTimeout(() => {
                                    if (tbrEl) tbrEl.classList.remove('tbr-active-water', 'tbr-active-ult');
                                }, isUlt ? 2200 : 1500);
                            }

                            // 2. Kích hoạt Synergy: Ý Chí Hỏa Ảnh (Bọc Thủy Trận Bích cho toàn đội)
                            if (hasHokageSynergy) {
                                S.aliveP.forEach(ally => {
                                    if (ally.currentHp > 0) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15); // Bọc khiên nước 15% HP
                                    }
                                });
                                S.p.atk = Math.floor(S.p.atk * 1.05); // Tăng 5% ATK vĩnh viễn mỗi lần xuất chiêu
                            }

                            if (isUlt) {
                                // === TUYỆT SÁT: PHI LÔI THẦN TRẢM x HỖN PHÙ NỔ ===
                                // Delay sát thương để khớp lúc Tobirama hiện ra chém và bùa phát nổ (Khoảng 1400ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Bị hạ trước khi chém

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Phá nát hoàn toàn Khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // Sát thương chuẩn 450%
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s

                                        // Gắn bùa nổ thiêu đốt
                                        if (!mainTarget.burns) mainTarget.burns = [];
                                        mainTarget.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.20),
                                            remaining: 3
                                        });
                                    }

                                    // Sát thương dư chấn từ vụ nổ lên các mục tiêu khác (150% ATK)
                                    const splashTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);
                                    splashTargets.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                    });

                                    // Tobirama tự tạo Khiên phòng ngự
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                    // Floating Text UI Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = hasHokageSynergy ? "⚡ PHI LÔI THẦN TRẢM! Ý CHÍ HỎA ẢNH BẤT DIỆT! 💥" : "⚡ PHI LÔI THẦN TRẢM! KẾT THÚC!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001133, #0055ff, #ff4500, #ff0000, #001133);
                    color: #fff; padding: 12px 35px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 40px #00aaff, 0 0 60px #ff4500; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #00ffff; white-space: nowrap;
                    animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1400); // Khớp timing keyframe tbr-mega-nuke
                            } else {
                                // === KỸ NĂNG THƯỜNG: THỦY ĐỘN - THỦY LONG ĐẠN ===
                                // Quét 3 mục tiêu ngẫu nhiên
                                const waterTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                                waterTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.2); // 220% ATK

                                    // Xử lý Khiên vật lý/chỉ số giảm thương
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }
                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Debuff: Giảm 15% ATK do bị ướt/chậm
                                    enemy.atk = Math.floor(enemy.atk * 0.85);
                                });

                                // Floating Text UI Đánh Thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasHokageSynergy ? "🌊 THỦY TRẬN BÍCH & THỦY LONG ĐẠN!! 🐉" : "🐉 THỦY ĐỘN: THỦY LONG ĐẠN THUẬT! 🌊";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001133, #00aaff, #001133);
                color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #00aaff; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #00ffff; white-space: nowrap;
                animation: fadeOutUp 1.2s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});

BattleSkills.add(3, "hidan_akatsuki", function (S) {
    const { now, target } = S;
    if (S.p.id === 'hidan_akatsuki' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            // Điều kiện thực hiện Nghi Thức: HP dưới 50%
                            const isRitual = (S.p.currentHp / S.p.maxHp) <= 0.50;
                            const hidanEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hidan-container`);

                            // 1. Kích hoạt hoạt ảnh qua CSS Class
                            if (hidanEl) {
                                hidanEl.classList.remove('hidan-active-scythe', 'hidan-active-ritual');
                                void hidanEl.offsetWidth; // Force reflow
                                hidanEl.classList.add(isRitual ? 'hidan-active-ritual' : 'hidan-active-scythe');
                                setTimeout(() => {
                                    if (hidanEl) hidanEl.classList.remove('hidan-active-scythe', 'hidan-active-ritual');
                                }, isRitual ? 2500 : 800);
                            }

                            if (isRitual) {
                                // === NGHI THỨC JASHIN (TỰ ĐÂM) ===
                                // Hidan mất 15% máu hiện tại làm vật tế
                                const selfDmg = Math.floor(S.p.currentHp * 0.15);
                                S.p.currentHp = Math.max(1, S.p.currentHp - selfDmg);

                                // Delay 1.1s (1100ms) để khớp đúng với hoạt ảnh cọc cắm vào tim (45% keyframe)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Hủy nếu lỡ bị sốc dame chết

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget && mainTarget.currentHp > 0) {
                                        mainTarget.shield = 0; // Sát thương chuẩn nguyền rủa, vô视 mọi loại khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.5); // Gây 450% ATK
                                        mainTarget.stunnedUntil = now + 1500; // Sự đau đớn khiến kẻ địch choáng 1.5s
                                    }

                                    // Máu rơi đầy mình, Hidan hưng phấn nhận Khiên máu bảo vệ (20% HP tối đa)
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                    // Giao diện (UI) Text thông báo trên màn hình
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🩸 NGHI THỨC BẮT ĐẦU!! ĐAU ĐỚN CÙNG TA NÀO!! 😈";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #ff0000, #8b0000, #ff0000, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 15px; box-shadow: 0 0 40px #ff0000, 0 0 60px #8b0000; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1100);

                            } else {
                                // === VUNG LƯỠI HÁI 3 LƯỠI (Đánh thường 2 mục tiêu) ===
                                // Random 2 mục tiêu trúng đòn càn quét
                                const scytheTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);

                                scytheTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK

                                    // Trừ lượng kháng của Khiên vật lý
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }

                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Gây Chảy Máu liên tục
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                // UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔪 LƯỠI HÁI ĐOẠT MỆNH!! CHẾT ĐI!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #111);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "midnon3", function (S) {
    const { now } = S;
    if (S.p.id === 'midnon3' && Math.random() < 0.20) {

                            // 1. Kích hoạt Class Animation CSS
                            const puEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .phainon-ult-container`);
                            if (puEl) {
                                puEl.classList.remove('pu-active');
                                void puEl.offsetWidth; // Force reflow
                                puEl.classList.add('pu-active');
                                setTimeout(() => {
                                    if (puEl) puEl.classList.remove('pu-active');
                                }, 1600);
                            }

                            let totalDamageDealt = 0;

                            // 2. Sát thương AoE và Cơ chế Kết Liễu
                            S.aliveE.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK

                                // Cơ chế kết liễu: Dưới 30% HP thì bị nghiền nát (Gây sát thương chuẩn bằng lượng máu hiện tại x2 để chắc chắn chết)
                                if ((enemy.currentHp / enemy.maxHp) <= 0.30) {
                                    dmg = enemy.currentHp * 2;
                                }

                                enemy.currentHp -= dmg;
                                enemy.stunnedUntil = now + 1000; // Trọng lực đè ép làm choáng 1s
                                totalDamageDealt += dmg;
                            });

                            // 3. Chia đều 30% tổng sát thương thành Khiên cho toàn đội
                            const aliveAllies = S.aliveP.filter(ally => ally.currentHp > 0);
                            if (aliveAllies.length > 0 && totalDamageDealt > 0) {
                                let shieldPerAlly = Math.floor((totalDamageDealt * 0.30) / aliveAllies.length);
                                aliveAllies.forEach(ally => {
                                    ally.shield = (ally.shield || 0) + shieldPerAlly;
                                });
                            }

                            // 4. Hiệu ứng Text UI đập vào mắt người chơi
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌌 HỐ ĐEN TUYỆT ĐỐI! CẮN NUỐT TẤT CẢ! 🌌";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #8b0000, #ffae00, #8b0000, #111);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px #8b0000, 0 0 60px #ff4500; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #ffae00; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1800);
                            }
                        }
});

BattleSkills.add(3, "madara_war_clans", function (S) {
    const { now, target, vsAllySel, vsFoeEl, vsFoeSel } = S;
    if (S.p.id === 'madara_war_clans' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const mwcLive = S.aliveE.filter(e => e.currentHp > 0);
                            if (mwcLive.length > 0) {
                                const mwcMain = (target && target.currentHp > 0) ? target : mwcLive[0];

                                // 1. Hoạt ảnh thi triển trên Madara (build-up → release → after-effect, 2.4s)
                                const mwcEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .madara-war-clans-container`);
                                if (mwcEl) {
                                    mwcEl.classList.remove('mwc-casting');
                                    void mwcEl.offsetWidth; // reflow để chạy lại animation
                                    mwcEl.classList.add('mwc-casting');
                                    setTimeout(() => mwcEl.classList.remove('mwc-casting'), 2400);
                                }

                                // 2. Toàn màn hình: tối sầm → chớp sáng → rung phe địch
                                const mwcDim = document.createElement('div');
                                mwcDim.className = 'mwc-screen-dim';
                                document.body.appendChild(mwcDim);
                                setTimeout(() => mwcDim.remove(), 2500);
                                const mwcSide = vsFoeEl();
                                if (mwcSide) {
                                    mwcSide.classList.remove('mwc-quake');
                                    void mwcSide.offsetWidth;
                                    mwcSide.classList.add('mwc-quake');
                                    setTimeout(() => mwcSide.classList.remove('mwc-quake'), 2000);
                                }

                                // 3. FX lên kẻ địch: chém chữ X (mục tiêu chính), chém đơn (phụ), Mộc Độn trói
                                const mwcCard = u => document.querySelector(`${vsFoeSel} .fighter[data-id="${u.id}"]`)
                                    || document.querySelector(`.fighter[data-id="${u.id}"]`);
                                const mwcAdd = (card, cls, delay, vars) => {
                                    const fx = document.createElement('div');
                                    fx.className = cls;
                                    fx.style.setProperty('--d', delay + 'ms');
                                    if (vars) Object.keys(vars).forEach(k => fx.style.setProperty(k, vars[k]));
                                    card.appendChild(fx);
                                    setTimeout(() => fx.remove(), delay + 1600);
                                };
                                const mwcShake = (card, atMs) => setTimeout(() => {
                                    card.classList.remove('mwc-hit-card');
                                    void card.offsetWidth;
                                    card.classList.add('mwc-hit-card');
                                    setTimeout(() => card.classList.remove('mwc-hit-card'), 600);
                                }, atMs);

                                const mwcSides = mwcLive.filter(e => e !== mwcMain).sort(() => 0.5 - Math.random()).slice(0, 2);
                                [mwcMain, ...mwcSides].forEach((en, i) => {
                                    const card = mwcCard(en);
                                    if (!card) return;
                                    card.classList.add('mwc-fx-host');
                                    setTimeout(() => card.classList.remove('mwc-fx-host'), 2800);
                                    if (i === 0) { // Mục tiêu chính: chém chữ X + nổ lớn
                                        mwcAdd(card, 'mwc-e-slash', 1000, { '--rot': '35deg' });
                                        mwcAdd(card, 'mwc-e-slash', 1110, { '--rot': '-35deg' });
                                        mwcAdd(card, 'mwc-e-boom big', 1150);
                                        mwcShake(card, 1150);
                                    } else {       // Mục tiêu phụ: một nhát chém lướt qua
                                        const d = 1150 + i * 90;
                                        mwcAdd(card, 'mwc-e-slash', d, { '--rot': i % 2 ? '-25deg' : '25deg' });
                                        mwcAdd(card, 'mwc-e-boom', d + 120);
                                        mwcShake(card, d + 120);
                                    }
                                    mwcAdd(card, 'mwc-e-root', 1350 + i * 80); // Thụ Giới Giáng Đản trói địch
                                });

                                // 4. Sát thương (tôn trọng Khiên địch như các skill khác): 250% chính, 120% 2 mục tiêu phụ
                                const mwcDeal = (en, raw) => {
                                    let d = Math.floor(raw);
                                    if (en.shield > 0) {
                                        const blocked = Math.min(en.shield, d);
                                        en.shield -= blocked;
                                        d -= blocked;
                                    }
                                    if (en.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        d = Math.floor(d * (1 - calcShieldReduction(en.shieldStat)));
                                    }
                                    if (d > 0) en.currentHp -= d;
                                };
                                mwcDeal(mwcMain, S.p.atk * S.dMult * 2.5);
                                mwcMain.stunnedUntil = Math.max(mwcMain.stunnedUntil || 0, now + 1000);
                                mwcSides.forEach(en => {
                                    mwcDeal(en, S.p.atk * S.dMult * 1.2);
                                    en.stunnedUntil = Math.max(en.stunnedUntil || 0, now + 1000);
                                });

                                // 5. Mộc Độn: hồi 15% HP tối đa cho Madara
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // 6. Khiên 20% HP cho đồng đội yếu máu nhất (kèm FX vòng bảo hộ)
                                const mwcAllies = S.aliveP.filter(ally => ally !== S.p && ally.currentHp > 0);
                                if (mwcAllies.length > 0) {
                                    const lowestAlly = mwcAllies.reduce((lo, cur) =>
                                        (cur.currentHp / cur.maxHp) < (lo.currentHp / lo.maxHp) ? cur : lo
                                    );
                                    lowestAlly.shield = (lowestAlly.shield || 0) + Math.floor(lowestAlly.maxHp * 0.20);
                                    const aCard = document.querySelector(`${vsAllySel} .fighter[data-id="${lowestAlly.id}"]`);
                                    if (aCard) {
                                        aCard.classList.add('mwc-fx-host');
                                        setTimeout(() => aCard.classList.remove('mwc-fx-host'), 2600);
                                        mwcAdd(aCard, 'mwc-e-ward', 1500);
                                    }
                                }

                                // 7. Skill Announcement
                                const mwcTitle = document.getElementById('battle-title');
                                if (mwcTitle) {
                                    document.querySelectorAll('.mwc-announce').forEach(n => n.remove());
                                    const txt = document.createElement('div');
                                    txt.className = 'mwc-announce';
                                    txt.innerHTML = '<span class="mwc-announce-sub">完成体須佐能乎 ・ MỘC ĐỘN</span>'
                                        + '<span class="mwc-announce-main">⚔️ SUSANOO · THỤ GIỚI GIÁNG LÂM 🌳</span>'
                                        + '<span class="mwc-announce-quote">“Hãy nhìn đi — đây là sức mạnh của kẻ từng được gọi là Thần Shinobi.”</span>';
                                    mwcTitle.appendChild(txt);
                                    setTimeout(() => txt.remove(), 2500);
                                }
                            }
                        }
});

BattleSkills.add(3, "jiraiya_sage_mode", function (S) {
    const { now, target } = S;
    if (S.p.id === 'jiraiya_sage_mode' && S.aliveE.length > 0) {
                            // Kích hoạt trạng thái Tiên Nhân khi bắt đầu (Thức tỉnh nội tại ẩn)
                            if (S.p._jsmSenjutsuActivated === undefined) {
                                S.p._jsmSenjutsuActivated = true;
                                S.p.atk = Math.floor(S.p.atk * 1.20); // +20% ATK gốc Tiên Nhân Thức Tỉnh
                            }

                            const jsmHpRatio = S.p.currentHp / S.p.maxHp;
                            const isJsmCrisis = jsmHpRatio <= 0.35 && !S.p._jsmGenjutsuUsed;

                            if (isJsmCrisis) {
                                // === TUYỆT KỸ KHỦNG HOẢNG: TIÊN PHÁP: DIỆU MỘC SƠN BIÊN HOẠN THUẬT & ĐẠI NGỌC LOA TOÀN HOÀN ===
                                S.p._jsmGenjutsuUsed = true;

                                // Kích hoạt chuỗi Animation CSS Tuyệt Kỹ
                                const jsmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jiraiya-sm-container`);
                                if (jsmEl) {
                                    jsmEl.classList.remove('jsm-active-goemon', 'jsm-active-genjutsu');
                                    void jsmEl.offsetWidth; // Force reflow
                                    jsmEl.classList.add('jsm-active-genjutsu');
                                    setTimeout(() => {
                                        if (jsmEl) jsmEl.classList.remove('jsm-active-genjutsu');
                                    }, 2200);
                                }

                                // Logic Sinh Tồn: Hồi phục ngay lập tức 25% HP tối đa nhờ Ma & Pa trị thương
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.25));

                                // Tấn công đơn mục tiêu cực mạnh (380% ATK) và Gây Choáng mục tiêu chính 1.5 giây
                                const mainTarget = target || S.aliveE[0];
                                if (mainTarget) {
                                    let ultraDmg = Math.floor(S.p.atk * S.dMult * 3.8);
                                    mainTarget.currentHp -= Math.max(1, ultraDmg);
                                    mainTarget.stunnedUntil = now + 1500; // Khống chế cứng Stun 1.5s
                                }

                                // Sóng xung kích âm thanh lan tỏa gây 120% ATK lên toàn bộ mục tiêu phụ còn lại
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== mainTarget && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.2);
                                    }
                                });

                                // Xử lý Text UI hiển thị tên kỹ năng tuyệt diệu nổi lên màn hình
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐸 TIÊN PHÁP: LƯỠNG SINH CHI THUẬT — ĐẠI NGỌC RASENGAN! 🌀";
                                    msg.style.cssText = `
                position: fixed;
                bottom: -60px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #4a0000, #ff3d00, #00d2ff, #0044ff, #4a0000);
                color: #ffffff;
                padding: 10px 28px;
                border-radius: 8px;
                font-weight: 900;
                font-size: 14px;
                box-shadow: 0 0 30px #ff3d00, 0 0 50px #00d2ff;
                z-index: 99999;
                text-shadow: 0 0 6px #000, 0 0 12px #fff;
                border: 2px solid #ffffff;
                white-space: nowrap;
                animation: jsm-text-pop 2.0s ease-out forwards;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }

                            } else if (Math.random() < 0.25) {
                                // === KỸ NĂNG THƯỜNG: TIÊN PHÁP: NGŨ NGUYỆT VŨ (GOEMON) ===
                                // Kích hoạt chuỗi Animation CSS Kỹ Năng Thường
                                const jsmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jiraiya-sm-container`);
                                if (jsmEl) {
                                    jsmEl.classList.remove('jsm-active-goemon', 'jsm-active-genjutsu');
                                    void jsmEl.offsetWidth; // Force reflow
                                    jsmEl.classList.add('jsm-active-goemon');
                                    setTimeout(() => {
                                        if (jsmEl) jsmEl.classList.remove('jsm-active-goemon');
                                    }, 1400);
                                }

                                // Tấn công toàn bộ đội hình địch (AoE 250% ATK) và áp dụng thiêu đốt Burn liên tục 3 lượt
                                S.aliveE.forEach(enemy => {
                                    if (enemy.currentHp > 0) {
                                        let blastDmg = Math.floor(S.p.atk * S.dMult * 2.5);
                                        enemy.currentHp -= Math.max(1, blastDmg);

                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15), // 15% ATK mỗi lượt thiêu đốt
                                            remaining: 3
                                        });
                                    }
                                });

                                // Cơ chế Bruiser: Tự tạo cho mình một lớp Khiên bảo hộ từ dầu tiên nhân bằng 12% HP tối đa
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12);

                                // Xử lý Text UI kỹ năng thường nổi bật trên không
                                const battleTitle = document.getElementById('battle-title');
                                if (battleTitle) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🔥 TIÊN PHÁP: NGŨ NGUYỆT VŨ (GOEMON)! 💨";
                                    msg.style.cssText = `
                position: fixed;
                bottom: -50px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #2b1100, #ff4500, #ffaa00, #2b1100);
                color: #ffffff;
                padding: 8px 24px;
                border-radius: 20px;
                font-weight: 900;
                font-size: 13px;
                box-shadow: 0 0 25px #ff4500;
                z-index: 99999;
                text-shadow: 0 0 5px #000;
                border: 1px solid #ffcc00;
                white-space: nowrap;
                animation: jsm-text-pop 1.4s ease-out forwards;
            `;
                                    battleTitle.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1400);
                                }
                            }
                        }
});

BattleSkills.add(3, "kisame_akatsuki", function (S) {
    const { now, target } = S;
    if (S.p.id === 'kisame_akatsuki' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isSharkForm = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% HP bật Ulti
                            const ksmEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .kisame-container`);

                            // 1. Kích hoạt Animation CSS
                            if (ksmEl) {
                                ksmEl.classList.remove('ksm-active-slash', 'ksm-active-shark');
                                void ksmEl.offsetWidth; // Force reflow
                                ksmEl.classList.add(isSharkForm ? 'ksm-active-shark' : 'ksm-active-slash');
                                setTimeout(() => {
                                    if (ksmEl) ksmEl.classList.remove('ksm-active-slash', 'ksm-active-shark');
                                }, isSharkForm ? 2000 : 1200);
                            }

                            if (isSharkForm) {
                                // === TUYỆT KỸ: THỦY ĐỘN - ĐẠI GIAO ĐẠN THUẬT ===
                                // Delay sát thương để khớp lúc cá mập càn quét màn hình (Khoảng 1000ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    let totalDamageDealt = 0;

                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            let dmg = Math.floor(S.p.atk * S.dMult * 2.8); // 280% ATK AoE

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
                                            enemy.stunnedUntil = now + 1000; // Áp lực nước làm choáng 1s

                                            totalDamageDealt += dmg;
                                        }
                                    });

                                    // Hồi máu bằng 30% tổng sát thương gây ra
                                    let lifesteal = Math.floor(totalDamageDealt * 0.30);
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + lifesteal);

                                    // Hiệu ứng Text UI bùng nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🦈 THỦY ĐỘN: ĐẠI GIAO ĐẠN THUẬT!! 🌊";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #001133, #0066cc, #00ffff, #0066cc, #001133);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #0088ff, 0 0 60px #00ffff; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #00ffff; white-space: nowrap;
                    letter-spacing: 1px; animation: fadeOutUp 1.8s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1000); // Khớp timing animation ksm-shark-strike

                            } else {
                                // === KỸ NĂNG THƯỜNG: SAMEHADA CẮN NUỐT ===
                                if (target) {
                                    let stolenShield = 0;
                                    let stolenAtk = 0;

                                    // Cơ chế 1: Tước đoạt Khiên
                                    if (target.shield > 0) {
                                        stolenShield = target.shield;
                                        target.shield = 0; // Phá hủy hoàn toàn khiên
                                    }

                                    // Cơ chế 2: Cướp ATK (Cướp 15% ATK của địch)
                                    stolenAtk = Math.floor(target.atk * 0.15);
                                    target.atk = Math.max(1, target.atk - stolenAtk); // Kẻ địch yếu đi
                                    S.p.atk += stolenAtk; // Kisame khỏe lên

                                    // Cơ chế 3: Gây Sát thương 220% ATK
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.2);
                                    // Bỏ qua bước tính shield block vì shield đã bị cướp sạch ở trên
                                    if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(target.shieldStat)));
                                    }
                                    target.currentHp -= Math.max(1, dmg);

                                    // Chuyển hóa Khiên vừa cướp thành Máu
                                    if (stolenShield > 0) {
                                        S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + stolenShield);
                                    }

                                    // Hiệu ứng Text UI đánh cắp
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = `🗡️ SAMEHADA! (Hút ${stolenAtk} ATK ${stolenShield > 0 ? `& ${stolenShield} Khiên` : ''})`;
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #003399, #111);
                    color: #00ffff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                    font-size: 14px; box-shadow: 0 0 25px #0066cc; z-index: 99999;
                    text-shadow: 0 0 5px #000; border: 1px solid #00ffff; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "andy_bogard_kof98", function (S) {
    const { now, target } = S;
    if (S.p.id === 'andy_bogard_kof98' && Math.random() < 0.22) {

                            // 1. Kích hoạt chuỗi hoạt ảnh Action CSS
                            const andyEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .andy-container`);
                            if (andyEl) {
                                andyEl.classList.remove('andy-active');
                                void andyEl.offsetWidth; // Reflow
                                andyEl.classList.add('andy-active');
                                setTimeout(() => {
                                    if (andyEl) andyEl.classList.remove('andy-active');
                                }, 1000);
                            }

                            // 2. Tìm kiếm Synergy (Mai Shiranui)
                            const mai = S.aliveP.find(ally => ally.id === 'mai_shiranui' && ally.currentHp > 0);
                            const mainDmgMult = mai ? 3.2 : 2.2;

                            // 3. Sát thương mục tiêu chính
                            if (target) {
                                target.currentHp -= Math.floor(S.p.atk * S.dMult * mainDmgMult);
                                target.stunnedUntil = now + 1000; // Choáng 1s
                            }

                            // 4. Sát thương lan 2 mục tiêu phụ
                            const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                            otherEnemies.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                            });

                            // 5. Xử lý Synergy Buff
                            if (mai) {
                                mai.shield = (mai.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                            }

                            // 6. Floating Text UI
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = mai ? "💖 VÌ MAI! SIÊU LIỆT PHÁ ĐÀN! 🌪️" : "🌪️ TRẢM ẢNH QUYỀN! 💥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #003399, #0099ff, ${mai ? '#ff1a1a' : '#ffffff'}, #0099ff, #003399);
            color: #fff; padding: 10px 25px; border-radius: 12px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 30px ${mai ? '#ff1a1a' : '#0099ff'}; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "mark_conquest_arc", function (S) {
    const { now, target, vsFoeEl } = S;
    if (S.p.id === 'mark_conquest_arc') {
                            if (S.p._markStacks === undefined) S.p._markStacks = 0;
                            S.p._markStacks = Math.min(S.p._markStacks + 1, 3);

                            const forcedBurst = S.p._markStacks >= 3;
                            const procChance = forcedBurst ? 1 : 0.22;

                            if (S.aliveE.length > 0 && Math.random() < procChance) {
                                if (forcedBurst) S.p._markStacks = 0;

                                // === ANIMATION: Build-up → Release → After-effect ===
                                const markEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .mark-conquest-container`);
                                if (markEl) {
                                    markEl.classList.remove('mc-skill-active', 'mc-skill-ult', 'mc-conquest-burst');
                                    void markEl.offsetWidth; // reflow để chạy lại animation
                                    markEl.classList.add('mc-skill-active', 'mc-conquest-burst');
                                    if (forcedBurst) markEl.classList.add('mc-skill-ult');
                                    setTimeout(() => {
                                        markEl.classList.remove('mc-skill-active', 'mc-skill-ult', 'mc-conquest-burst');
                                    }, 1450);
                                }
                                // Địch rung lên khi đòn chạm (trễ theo pha Release)
                                const enemySideEl = vsFoeEl();
                                if (enemySideEl) {
                                    enemySideEl.classList.remove('mc-enemy-shock');
                                    void enemySideEl.offsetWidth;
                                    enemySideEl.classList.add('mc-enemy-shock');
                                    setTimeout(() => enemySideEl.classList.remove('mc-enemy-shock'), 800);
                                }

                                const lowHpMode = (S.p.currentHp / S.p.maxHp) < 0.45;
                                const mainMult = lowHpMode ? 2.8 : 2.4;
                                const splashMult = lowHpMode ? 1.2 : 1.1;

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * mainMult);
                                    target.stunnedUntil = now + 750;
                                }

                                const extraTargets = [...S.aliveE]
                                    .filter(enemy => enemy !== target && enemy.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);

                                extraTargets.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * splashMult);
                                });

                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.14);

                                if (lowHpMode) {
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.08));
                                }

                                if (document.getElementById('battle-title')) {
                                    const txt = document.createElement('div');
                                    txt.innerText = forcedBurst ?
                                        "👑 VILTRUM UNLEASHED: KẺ CHINH PHỤC 👑" :
                                        "🩸 VILTRUMITE CONQUEST 🩸";
                                    txt.style.cssText = `
                position: fixed;
                bottom: 26px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(90deg, #16070a, #7a1018, #ffb347, #fff2d0, #ffb347, #7a1018, #16070a);
                color: #fff;
                padding: ${forcedBurst ? '12px 32px' : '10px 26px'};
                border-radius: 14px;
                font-weight: 900;
                font-size: ${forcedBurst ? '16px' : '14px'};
                letter-spacing: 1px;
                text-shadow: 0 0 8px rgba(0,0,0,0.9), 0 0 16px rgba(255,90,90,0.85);
                box-shadow: 0 0 ${forcedBurst ? '44px' : '28px'} rgba(255, 70, 70, 0.75), 0 0 80px rgba(255, 170, 70, 0.35);
                border: 2px solid rgba(255, 225, 180, 0.8);
                z-index: 99999;
                white-space: nowrap;
                pointer-events: none;
                animation: mc-announce 1.7s ease-out forwards;
            `;
                                    document.getElementById('battle-title').appendChild(txt);
                                    setTimeout(() => txt.remove(), 1700);
                                }
                            }
                        }
});

BattleSkills.add(3, "jiraiya_sannin", function (S) {
    const { now, target } = S;
    if (S.p.id === 'jiraiya_sannin' && Math.random() < 0.20) {
                            // 1. Kiểm tra Hợp Kích Tam Nin (Tsunade, Orochimaru)
                            const hasTsunade = S.aliveP.some(ally => ally.id === 'tsunade_mythic' && ally.currentHp > 0);
                            const hasOrochimaru = S.aliveP.some(ally => ally.id === 'orochimaru_war4' && ally.currentHp > 0);
                            const isSanninSynergy = hasTsunade || hasOrochimaru;

                            // Tăng sát thương nếu có Synergy
                            let synBonus = isSanninSynergy ? 1.2 : 1.0;

                            // Xử lý tạo Khiên và Hiệu ứng Synergy UI
                            if (isSanninSynergy) {
                                S.aliveP.forEach(ally => {
                                    if (['jiraiya_sannin', 'tsunade_mythic', 'orochimaru_war4'].includes(ally.id)) {
                                        ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.15);
                                        // Thêm icon Synergy nếu chưa có
                                        const allyEl = document.querySelector(`.fighter[data-id="${ally.id}"] > div`);
                                        if (allyEl && !allyEl.querySelector('.sannin-synergy-mark')) {
                                            allyEl.insertAdjacentHTML('beforeend', '<div class="sannin-synergy-mark"></div>');
                                            setTimeout(() => {
                                                const mark = allyEl.querySelector('.sannin-synergy-mark');
                                                if (mark) mark.remove();
                                            }, 2000);
                                        }
                                    }
                                });
                            }

                            // 2. Xác định dạng đánh (Tiên Nhân hay Cóc Phun Lửa)
                            const isSageMode = (S.p.currentHp / S.p.maxHp) <= 0.40;

                            // Kích hoạt Class Animation
                            const jiraiyaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .jiraiya-container`);
                            if (jiraiyaEl) {
                                jiraiyaEl.classList.remove('jiraiya-active-fire', 'jiraiya-active-sage');
                                void jiraiyaEl.offsetWidth; // Reflow
                                jiraiyaEl.classList.add(isSageMode ? 'jiraiya-active-sage' : 'jiraiya-active-fire');
                                setTimeout(() => {
                                    if (jiraiyaEl) jiraiyaEl.classList.remove('jiraiya-active-fire', 'jiraiya-active-sage');
                                }, 1500);
                            }

                            if (isSageMode) {
                                // === SAGE MODE: ĐẠI NGỌC RASENGAN ===
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20)); // Hồi 20% HP

                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5 * synBonus); // 350% ATK
                                    target.stunnedUntil = now + 1500; // Choáng 1.5s
                                }

                                // Text UI Tiên Nhân
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isSanninSynergy ? "🐸 TAM NIN: TIÊN PHÁP RASENGAN!" : "🌀 ĐẠI NGỌC RASENGAN!!";
                                    msg.style.cssText = `
                position: fixed; bottom: -85px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1b5e20, #00ffff, #0055ff);
                color: #fff; padding: 10px 25px; border-radius: 20px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 30px #00ffff; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === NORMAL MODE: GAMAYU ENDAN ===
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.8 * synBonus); // 180% ATK AoE

                                    // Thiêu Đốt
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                        remaining: 3
                                    });
                                });

                                // Text UI Lửa Cóc
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isSanninSynergy ? "🔥 TAM NIN: CÓC NGẬM LỬA!" : "🔥 HỎA ĐỘN: GAMAYU ENDAN!";
                                    msg.style.cssText = `
                position: fixed; bottom: -65px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0000, #ff4500, #ffaa00);
                color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff4500; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 2px solid #ffff00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }
                            }
                        }
});

BattleSkills.add(3, "milim_nava", function (S) {
    const { now, target } = S;
    if (S.p.id === 'milim_nava' && Math.random() < 0.20) {
                            const isEnraged = (S.p.currentHp / S.p.maxHp) <= 0.40; // Dưới 40% máu kích hoạt Ultimate
                            const hasRimuru = S.aliveP.some(ally => ally.id === 'rimuru_human' && ally.currentHp > 0); // Synergy với Rimuru

                            // 1. Kích hoạt hoạt ảnh CSS
                            const milimEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .milim-drago-container`);
                            if (milimEl) {
                                milimEl.classList.remove('milim-drago-active', 'milim-drago-enraged');
                                void milimEl.offsetWidth; // Reflow
                                milimEl.classList.add(isEnraged ? 'milim-drago-enraged' : 'milim-drago-active');
                                setTimeout(() => {
                                    if (milimEl) milimEl.classList.remove('milim-drago-active', 'milim-drago-enraged');
                                }, isEnraged ? 2500 : 800);
                            }

                            if (isEnraged) {
                                // === TUYỆT KỸ: DRAGO NOVA ===
                                S.aliveE.forEach(enemy => {
                                    enemy.shield = 0; // Phá hủy mọi lớp khiên
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK AoE
                                    enemy.stunnedUntil = now + 1000; // Choáng 1s
                                });

                                // UI Text Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💥 DRAGO NOVA!!! BIẾN MẤT HẾT ĐI! 💥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0024, #ff1493, #00d2ff, #ff1493, #4a0024);
                color: #fff; padding: 12px 30px; border-radius: 12px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 35px #ff1493, 0 0 60px #00d2ff; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2200);
                                }
                            } else {
                                // === KỸ NĂNG THƯỜNG: ĐẤM VUA RỒNG ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK mục tiêu chính
                                }

                                // Sát thương lan 2 mục tiêu phụ
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);
                                otherEnemies.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0); // 100% ATK
                                });

                                // UI Text Bình Thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasRimuru ? "🍯 MẬT ONG NGON QUÁ! ĐỠ CÚ ĐẤM NÀY!" : "🐉 RAAAH! CÚ ĐẤM VUA RỒNG!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ff1493, #ffb6c1, #ff1493);
                color: #000; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff1493; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #ff1493; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }

                            // === XỬ LÝ SYNERGY VỚI RIMURU ===
                            if (hasRimuru) {
                                // Rimuru đút mật ong: Hồi máu và buff sức mạnh điên cuồng
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));
                                S.p.atk = Math.floor(S.p.atk * 1.20); // Tăng 20% ATK vĩnh viễn trong trận
                            }
                        }
});

BattleSkills.add(3, "ichigo_first_zanpakuto", function (S) {
    const { now, target } = S;
    if (S.p.id === 'ichigo_first_zanpakuto' && Math.random() < 0.20) {
                            const isHollow = (S.p.currentHp / S.p.maxHp) <= 0.35; // Dưới 35% máu sẽ hóa Hollow
                            const ichigoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .ichigo-fz-container`);

                            // 1. Kích hoạt Animation CSS
                            if (ichigoEl) {
                                ichigoEl.classList.remove('ifz-active-getsuga', 'ifz-active-hollow');
                                void ichigoEl.offsetWidth; // Force reflow
                                ichigoEl.classList.add(isHollow ? 'ifz-active-hollow' : 'ifz-active-getsuga');
                                setTimeout(() => {
                                    if (ichigoEl) ichigoEl.classList.remove('ifz-active-getsuga', 'ifz-active-hollow');
                                }, isHollow ? 1500 : 1200);
                            }

                            if (isHollow) {
                                // === HOLLOW MODE: GETSUGA TENSHOU ĐEN ĐỎ ===
                                if (target) {
                                    target.shield = 0; // Phá toàn bộ khiên
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.8); // 380% ATK
                                    target.stunnedUntil = now + 1000; // Áp lực làm choáng 1s

                                    // Gieo hiệu ứng chảy máu/thiêu đốt (12% ATK/s)
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                        remaining: 3
                                    });
                                }

                                // Tự hồi phục 20% HP tối đa nhờ sức mạnh Hollow
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));

                                // Text UI Bùng Nổ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🩸 BẢN NĂNG HOLLOW: GETSUGA TENSHOU!! 🩸";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #ff0000, #8b0000, #111);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 35px #ff0000, 0 0 60px #8b0000; z-index: 99999;
                text-shadow: 0 0 10px #000; border: 2px solid #ff0000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }

                            } else {
                                // === DẠNG THƯỜNG: GETSUGA TENSHOU XANH LỤC ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0); // 200% ATK lên mục tiêu chính
                                }

                                // Sát thương lan (80% ATK) lên 2 kẻ địch ngẫu nhiên
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0)
                                    .sort(() => 0.5 - Math.random())
                                    .slice(0, 2);
                                otherEnemies.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 0.8);
                                });

                                // Text UI Bình thường
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌊 TRẢM NGUYỆT: GETSUGA TENSHOU! 🌙";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001144, #00bfff, #001144);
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

BattleSkills.add(3, "bakugo_mythic", function (S) {
    const { target } = S;
    if (S.p.id === 'bakugo_mythic') {
                            if (S.p._sweatStacks === undefined) S.p._sweatStacks = 0;
                            S.p._sweatStacks++;

                            const hasDeku = S.aliveP.some(ally => ally.id.includes('deku') && ally.currentHp > 0);
                            const bakugoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .bakugo-mythic-container`);

                            // --- HOWITZER IMPACT (tích đủ 4 tầng) ---
                            if (S.p._sweatStacks >= 4) {
                                S.p._sweatStacks = 0;
                                const ultMult = hasDeku ? 5.5 : 4.0;

                                // Bật animation
                                if (bakugoEl) {
                                    bakugoEl.classList.remove('bakugo-active-ap', 'bakugo-active-howitzer');
                                    void bakugoEl.offsetWidth;
                                    bakugoEl.classList.add('bakugo-active-howitzer');
                                    setTimeout(() => {
                                        if (bakugoEl) bakugoEl.classList.remove('bakugo-active-howitzer');
                                    }, 1600);
                                }

                                // Gây sát thương + thiêu đốt
                                S.aliveE.forEach(enemy => {
                                    enemy.currentHp -= Math.floor(S.p.atk * S.dMult * ultMult);
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                        remaining: 2
                                    });
                                });

                                // Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasDeku ? "💥 CHẾT ĐI!! HOWITZER IMPACT! 💥" : "💥 SHINEEEE!! HOWITZER IMPACT! 💥";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #ff4500, #ffff00, #ff4500);
                color: #000; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #ff4500; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 3px solid #000; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2000);
                                }
                            }

                            // --- AP SHOT (25% ngẫu nhiên) ---
                            else if (Math.random() < 0.25) {
                                // Bật animation
                                if (bakugoEl) {
                                    bakugoEl.classList.remove('bakugo-active-ap', 'bakugo-active-howitzer');
                                    void bakugoEl.offsetWidth;
                                    bakugoEl.classList.add('bakugo-active-ap');
                                    setTimeout(() => {
                                        if (bakugoEl) bakugoEl.classList.remove('bakugo-active-ap');
                                    }, 800);
                                }

                                // Sát thương chính
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.0);
                                }

                                // Sát thương phụ
                                const otherEnemies = S.aliveE.filter(e => e !== target && e.currentHp > 0);
                                if (otherEnemies.length > 0) {
                                    const secondary = otherEnemies[Math.floor(Math.random() * otherEnemies.length)];
                                    secondary.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                }

                                // Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🧨 AP SHOT!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: #111; color: #ff8c00; padding: 6px 20px; border-radius: 20px;
                font-weight: 900; font-size: 13px; box-shadow: 0 0 15px #ff8c00; z-index: 99999;
                border: 1px solid #ff4500; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});
