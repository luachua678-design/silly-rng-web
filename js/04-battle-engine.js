/* Engine trận đấu — start3v3Battle. Kỹ năng từng nhân vật nằm ở js/battle/skills-*.js, nhật ký ở 04a-combat-log.js */
CombatLog.refreshBtn();

let battleInterval = null;

function start3v3Battle(isRanked, vsCustomEnemyTeam) {
    if (!playerTeam || playerTeam.length === 0) {
        return alert("Hãy chọn đội hình trong mục ⚔️ ĐỘI HÌNH trước khi vào trận!");
    }

    isRankedMode = isRanked;
    document.getElementById('battle-title').innerHTML =
        isRankedMode ? "🏆 ĐẤU RANK (Khó x1.25–1.75) 🏆" : "💥 TIÊU DIỆT QUÁI (PvE) 💥";

    document.getElementById('player-side').innerHTML = "";
    document.getElementById('enemy-side').innerHTML = "";
    closeModal('team-modal');
    document.getElementById('modal-battle').style.display = 'flex';

    // --- Khởi tạo biến cho kỹ năng của Kazuma ---
    const hasKazumaInMatch = playerTeam.some(c => c.id === 'kazuma');
    let kazumaStolenGold = 0;
    // THÊM DÒNG NÀY:
    const hasNamiInMatch = playerTeam.some(c => c.id === 'nami_pre_ts');
    let namiStolenGold = 0;
    // --- Tính chỉ số tướng từ playerTeam + Quirk + Cơ chế ẩn ---
    const hasTaka = playerTeam.some(c => c.id === 'taka_mythic');
    const hasRina = playerTeam.some(c => c.id === 'rina_mythic');
    const isSynergyActive = hasTaka && hasRina;

    const hasWW = playerTeam.some(c => c.id === 'wonder_woman_dc');
    const hasBatman = playerTeam.some(c => c.id === 'batman_dc');
    const hasSuperman = playerTeam.some(c => c.id === 'superman_dc');
    const activeDCTrinity = hasWW && hasBatman && hasSuperman;

    const pTeam = playerTeam.map(char => {
        const quirk = equippedQuirks[char.id];
        const bonus = quirk ? (1 + quirk.bonus) : 1;

        // Tính hệ số Dupe
        const dupeBonus = 1 + ((dupeCounts[char.id] || 0) * 0.01) + (typeof lbBonus === 'function' ? lbBonus(char.id) : 0);

        // Nhân cả Quirk và Dupe vào chỉ số gốc
        let fAtk = Math.floor(char.atk * dupeBonus * (quirk?.type === 'atk' ? bonus : 1)) + (typeof affGiftStats === 'function' ? affGiftStats(char.id).atk : 0);
        let fHp = Math.floor(char.hp * dupeBonus * (quirk?.type === 'hp' ? bonus : 1)) + (typeof affGiftStats === 'function' ? affGiftStats(char.id).hp : 0);
        let fShieldStat = Math.floor((char.shield || 0) * dupeBonus * (quirk?.type === 'shield' ? bonus : 1)) + (typeof affGiftStats === 'function' ? affGiftStats(char.id).shield : 0);

        let applySynergy = false;

        if (isSynergyActive && (char.id === 'taka_mythic' || char.id === 'rina_mythic')) {
            fAtk = Math.floor(fAtk * 1.20);
            fHp = Math.floor(fHp * 1.20);
            applySynergy = true;
        }

        if (activeDCTrinity && (char.id === 'wonder_woman_dc' || char.id === 'batman_dc' || char.id === 'superman_dc')) {
            fAtk = Math.floor(fAtk * 1.15);
            fHp = Math.floor(fHp * 1.15);
            applySynergy = false;
        }

        // Chế độ Sảnh Hội Quán (Guild War PVP): nhân hệ số máu/công riêng cho trận đấu cân bằng & kịch tính hơn
        if (window.vsPvpMode) {
            fAtk = Math.floor(fAtk * 2);
            fHp = Math.floor(fHp * 70);
        }

        return {
            ...char,
            atk: fAtk,
            maxHp: fHp,
            currentHp: fHp,
            stunnedUntil: 0,
            shield: 0,
            shieldStat: fShieldStat,
            buffed: false,
            _deadProcessed: false,
            hasSynergy: applySynergy
        };
    });

    // --- Sinh quái (hoặc dùng đội hình PVP tùy chỉnh từ Sảnh Hội Quán) ---
    let numEnemies = 0;
    let eTeam;
    if (Array.isArray(vsCustomEnemyTeam) && vsCustomEnemyTeam.length > 0) {
        numEnemies = vsCustomEnemyTeam.length;
        eTeam = vsCustomEnemyTeam.map(char => ({
            ...char,
            atk: Math.floor(char.atk * 2),
            maxHp: Math.floor(char.hp * 70),
            currentHp: Math.floor(char.hp * 70),
            stunnedUntil: 0,
            shield: 0,
            shieldStat: Math.floor(char.shield || 0),
            buffed: false,
            _deadProcessed: false,
            isBoss: false,
            isEnemy: true
        }));
    } else {
        const villainPool = rarities.filter(r => r.isVillain); // Lấy list Boss
        numEnemies = Math.floor(Math.random() * 4) + 2; // 2–5 con
        eTeam = Array.from({
            length: numEnemies
        }, (_, i) => {
            // Tỷ lệ 15% xuất hiện Villain/Boss đặc biệt
            if (Math.random() < 0.15 && villainPool.length > 0) {
                let v = villainPool[Math.floor(Math.random() * villainPool.length)];
                let rankMult = isRankedMode ? getRankMultiplier(rankStars) : {
                    hp: 1,
                    atk: 1
                };
                return {
                    ...v, // Kế thừa thông số của Boss
                    maxHp: Math.floor(v.hp * rankMult.hp),
                    currentHp: Math.floor(v.hp * rankMult.hp),
                    atk: Math.floor(v.atk * rankMult.atk),
                    isBoss: true,
                    isEnemy: true,
                    stunChance: 0.4
                };
            }

            // Nếu không ra Boss thì sinh quái thường
            const isBoss = Math.random() < 0.15;
            let hpBase, atkBase;
            let hpLevelScale = level + (level * level * 0.08);

            if (isRankedMode) {
                hpBase = isBoss ? 1000 + (hpLevelScale * 150) : 300 + (hpLevelScale * 50);
                atkBase = isBoss ? 45 + (level * 5) : 20 + (level * 2);
            } else {
                hpBase = isBoss ? 800 + (hpLevelScale * 100) : 250 + (hpLevelScale * 40);
                atkBase = isBoss ? 40 + (level * 4) : 15 + (level * 1.5);
            }

            const rankMult = isRankedMode ? getRankMultiplier(rankStars) : {
                hp: 1,
                atk: 1
            };
            return {
                name: isBoss ? (isRankedMode ? "BOSS RANK" : "ELITE BOSS") : "Quái " + (i + 1),
                content: isBoss ? "👹" : ["🐉", "💀", "👾"][Math.floor(Math.random() * 3)],
                maxHp: Math.floor(hpBase * rankMult.hp),
                currentHp: Math.floor(hpBase * rankMult.hp),
                atk: Math.floor(atkBase * rankMult.atk),
                isBoss: isBoss,
                stunChance: isBoss ? 0.35 : 0,
                isEnemy: true
            };
        });
    }
    // Xóa bỏ vòng lặp cũ nếu có trước khi bắt đầu trận mới
    if (battleInterval) clearInterval(battleInterval);

    // ÉP RENDER NGAY LẦN ĐẦU ĐỂ KHÔNG BỊ BLANK 1 GIÂY
    renderBattle(pTeam, eTeam);
    CombatLog.begin(pTeam, eTeam);

    // --- Khai báo biến Kamui Dimension ---
    let kamuiEndTime = 0;

    // Tạo DOM Dị không gian Kamui ẩn dưới nền trận đấu
    if (!document.getElementById('kamui-dimension-bg')) {
        const kamuiBg = document.createElement('div');
        kamuiBg.id = 'kamui-dimension-bg';
        kamuiBg.className = 'battle-kamui-dimension';
        document.getElementById('modal-battle').querySelector('.modal-content').appendChild(kamuiBg);
    } else {
        document.getElementById('kamui-dimension-bg').classList.remove('active');
    }

    // --- Vòng lặp chiến đấu ---
    battleInterval = setInterval(() => {
        if (window.CombatV2 && CombatV2.pre(pTeam, eTeam)) return; // [Combat v2] chuyển sóng / tạm dừng khi chọn Di Vật
        const now = Date.now();
        CombatLog.as(null);

        const aliveP = pTeam.filter(c => c.currentHp > 0);
        const aliveE = eTeam.filter(c => c.currentHp > 0);

        // Kiểm tra kết thúc trận
        if (!aliveE.length || !aliveP.length) {
            clearInterval(battleInterval);
            CombatLog.finish(aliveP.length > 0);
            setTimeout(CombatLog.show, 50);

            if (window.vsPvpMode) {
                vsHandlePvpBattleEnd(aliveP.length > 0, pTeam, eTeam);
                return;
            }

            // --- XỬ LÝ VÀNG TRỘM ĐƯỢC ---
            let stealMsg = "";
            let totalStolen = 0;

            if (hasKazumaInMatch) totalStolen += kazumaStolenGold;
            if (hasNamiInMatch) totalStolen += namiStolenGold;

            if (hasKazumaInMatch || hasNamiInMatch) {
                if (totalStolen > 0) {
                    stealMsg = `\n(Trộm được thêm: ${totalStolen} vàng 💰)`;
                    gold += totalStolen; // Cộng vàng trực tiếp vào túi (kể cả thắng hay thua)
                } else {
                    stealMsg = `\n(Chưa trộm được đồng nào...)`;
                }
            }

            const kazumaMsg = stealMsg;

            if (!aliveE.length) {
                // === XỬ LÝ RƠI BOSS (VILLAIN DROP) ===
                let droppedVillain = null;
                eTeam.forEach(enemy => {
                    // Kiểm tra xem enemy đó có phải Villain và có dropRate không
                    if (enemy.isVillain && enemy.dropRate) {
                        // Xúc xắc xác suất rơi
                        if (Math.random() < enemy.dropRate) {
                            // Nếu chưa có thì thêm vào bộ sưu tập
                            if (!unlockedIds.includes(enemy.id)) {
                                unlockedIds.push(enemy.id);
                                droppedVillain = enemy.name;
                            }
                        }
                    }
                });

                if (droppedVillain) {
                    setTimeout(() => {
                        alert(`🎉 KINH NGẠC! Bạn đã thu phục được Boss [${droppedVillain}] sau trận chiến! Hãy vào Bộ Sưu Tập để xem.`);
                    }, 500); // Báo sau khi hiển thị vàng
                }
                // ======================================
                let rewardGold = 20 + (numEnemies * 20);
                const hasCInBattle = playerTeam.some(c => c.id === 'sung_jin_woo_c_rank_hunter');
                const hasBInBattle = playerTeam.some(c => c.id === 'sung_jin_woo_b_rank_hunter');

                if (hasCInBattle) {
                    sjwEvolveProgress.cWins = Math.min(3, (sjwEvolveProgress.cWins || 0) + 1);
                }

                if (!isRankedMode) {
                    if (hasBInBattle) {
                        sjwEvolveProgress.bPveWins = (sjwEvolveProgress.bPveWins || 0) + 1;
                    } else {
                        sjwEvolveProgress.bPveWins = 0;
                    }
                }
                if (playerTeam.some(c => c.id === 'kim_cham_sai')) {
                    sjwEvolveProgress.kcWins = Math.min(5, (sjwEvolveProgress.kcWins || 0) + 1);
                }
                if (isRankedMode) {
                    winStreak++;
                    const starsGained = (winStreak >= 3) ? 2 : 1;
                    rankStars += starsGained;
                    rewardGold = Math.floor(rewardGold * 1.5);
                    let evolveTip = '';
                    if (winStreak >= 3) evolveTip += "\n✨ Sung Jin Woo E-Rank đã đủ điều kiện tiến hóa trong Bộ Sưu Tập!";
                    if ((sjwEvolveProgress.cWins || 0) >= 3 && (sjwEvolveProgress.bPveWins || 0) >= 5 && gold + rewardGold >= 2000 && unlockedIds.includes('shadow_monarch') && unlockedIds.includes('sung_jin_woo_b_rank_hunter')) {
                        evolveTip += "\n🌑 Sung Jin Woo B-Rank đã chạm ngưỡng A-Rank nếu đủ 2000 vàng!";
                    }
                    alert(`🏆 THẮNG RANK! Nhận ${rewardGold}G, EXP và +${starsGained} Sao (Chuỗi: ${winStreak})${kazumaMsg}${evolveTip}`);
                } else {
                    alert(`THẮNG PVE! Nhận ${rewardGold}G và EXP${kazumaMsg}`);
                }
                gold += rewardGold;
                if (typeof lbOnWin === 'function') lbOnWin(); // 32% rơi Ngôi Sao Bạc Mệnh
                if (typeof honorOnWin === 'function') honorOnWin(); // 5% rơi Rương Danh Dự Vàng
                addExp(50 + (numEnemies * 10));
            } else {
                const hasBInBattle = playerTeam.some(c => c.id === 'sung_jin_woo_b_rank_hunter');
                if (!isRankedMode && hasBInBattle) {
                    sjwEvolveProgress.bPveWins = 0;
                }
                if (isRankedMode) {
                    winStreak = 0;
                    rankStars = Math.max(0, rankStars - 1);
                    alert(`💔 THUA RANK! Bạn bị trừ 1 sao.${kazumaMsg}`);
                } else {
                    alert(`THUA PVE! Hãy nâng cấp đội hình!${kazumaMsg}`);
                }
            }
            syncSjwProgress();
            document.getElementById('modal-battle').style.display = 'none';
            save();
            updateUI();
            updateRankUI();
            return;
        }

        // Kiểm tra trạng thái Kamui Dimension
        const isKamuiActive = now < kamuiEndTime;
        const kamuiBgEl = document.getElementById('kamui-dimension-bg');
        if (isKamuiActive) {
            if (!kamuiBgEl.classList.contains('active')) kamuiBgEl.classList.add('active');
        } else {
            if (kamuiBgEl.classList.contains('active')) kamuiBgEl.classList.remove('active');
        }

        // Quái đánh (ĐÃ CẬP NHẬT CƠ CHẾ NÉ ĐÒN) - Bỏ qua ở chế độ Guild War PVP vì đối thủ sẽ tự đánh bằng skill riêng (xem vsRunSideAttackTick bên dưới)
        if (!window.vsPvpMode) {
            aliveE.forEach(e => { CombatLog.as(e);
                let targetsToHit = (e.isBoss && isRankedMode && rankStars >= 27) ? 2 : 1;
                let targets = [...aliveP].sort(() => 0.5 - Math.random()).slice(0, targetsToHit);

                targets.forEach(target => {
                    // Xác định tỷ lệ Né (Dodge)
                    let dodgeChance = 0;

                    // Base dodge của Obito
                    if (target.id === 'obito_war_unmasked') dodgeChance = 0.35;

                    // Buff Dodge từ Kamui Dimension
                    if (isKamuiActive) {
                        if (target.id === 'kakashi_zabuza_arc' || target.id === 'kakashi_double_ms') {
                            dodgeChance = Math.max(dodgeChance, 0.60); // Kakashi né 60%
                        } else {
                            dodgeChance = Math.max(dodgeChance, 0.20); // Phe ta né 20%
                        }
                    }

                    // Xúc xắc Né đòn
                    if (Math.random() < dodgeChance) {
                        // Hiệu ứng chớp UI khi né
                        const targetCard = document.querySelector(`#player-side .fighter[data-id="${target.id}"]`);
                        if (targetCard) {
                            const dodgeText = document.createElement('div');
                            dodgeText.innerText = "Toàn đội nhận 20% tỷ lệ né đòn";
                            dodgeText.style.cssText = "position:absolute; top:-10px; left:50%; transform:translateX(-50%); color:#fff; font-weight:bold; text-shadow:0 0 5px #f00; font-size:12px; z-index:99; animation: float-jar 1s forwards;";
                            targetCard.appendChild(dodgeText);
                            setTimeout(() => dodgeText.remove(), 1000);

                            // Nếu là Obito né, bật flash Sharingan
                            if (target.id === 'obito_war_unmasked') {
                                const flashFx = targetCard.querySelector('.kamui-dodge-fx');
                                if (flashFx) {
                                    flashFx.classList.remove('active');
                                    void flashFx.offsetWidth; // Reflow
                                    flashFx.classList.add('active');
                                }

                                // Kéo vào Kamui Dimension (30% tỷ lệ khi né thành công, và đang chưa ở trong Kamui)
                                if (!isKamuiActive && Math.random() < 0.30) {
                                    kamuiEndTime = now + 20000; // Mở 20 giây

                                    // UI Feedback
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🌀 KAMUI! CHÀO MỪNG ĐẾN THẾ GIỚI CỦA TA! 🌀";
                                        msg.style.cssText = `
                                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                                    background: linear-gradient(90deg, #111, #4b0082, #111);
                                    color: #fff; padding: 10px 25px; border-radius: 8px; font-weight: 900;
                                    font-size: 15px; box-shadow: 0 0 30px #8a2be2; z-index: 99999;
                                    text-shadow: 0 0 10px #ff0000; border: 2px solid #8a2be2; white-space: nowrap;
                                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }
                            }
                        }
                        return; // Né thành công -> Bỏ qua sát thương bên dưới
                    }

                    // Nếu không né được, tính sát thương bình thường
                    let damage = e.atk;

                    // Khiên tiêu hao cũ vẫn chặn trước
                    if (target.shield > 0) {
                        let blocked = Math.min(target.shield, damage);
                        target.shield -= blocked;
                        damage -= blocked;
                    }

                    // Khiên stat mới giảm phần sát thương còn lại
                    if (target.shieldStat > 0) {
                        damage = Math.floor(damage * (1 - calcShieldReduction(target.shieldStat)));
                    }

                    if (window.CombatV2) damage = CombatV2.inDmg(e, target, damage, now); // [Combat v2] hệ/khắc chế/giảm sát thương
                    target.currentHp -= Math.max(1, damage);
                    if (e.isBoss && Math.random() < e.stunChance) target.stunnedUntil = now + 2500;
                });
            });
        }
        // Tướng đánh
        const dMult = potions.damage.active ? 2 : 1;

        function vsRunSideAttackTick(aliveP, aliveE, dMult, vsCasterIsEnemy) {
            // Phe thi triển có thể là ĐỊCH (Guild War PVP): 'mục tiêu' = #player-side, 'đồng đội' = #enemy-side
            const vsFoeSel = vsCasterIsEnemy ? '#player-side' : '#enemy-side';
            const vsAllySel = vsCasterIsEnemy ? '#enemy-side' : '#player-side';
            const vsFoeTeam = vsCasterIsEnemy ? pTeam : eTeam;
            const vsFoeEl = () => document.querySelector(vsFoeSel);
            aliveP.forEach(p => { CombatLog.as(p);
                if (now > p.stunnedUntil) {
                    const target = aliveE[Math.floor(Math.random() * aliveE.length)];
                    if (target) {
                        if (window.CombatV2 && !window.vsPvpMode) CombatV2.hit(p, target, dMult, now); // [Combat v2] chí mạng/hệ/năng lượng
                        else target.currentHp -= (p.atk * dMult);
                        // --- PASSIVE: XÍCH HỎA THIÊN TÔN (Tích tầng & Hỏa Phượng Hoàng) ---
                        if (BattleSkills.run(2, p.id, { get aliveE() { return aliveE; }, set aliveE(v) { aliveE = v; }, get aliveP() { return aliveP; }, set aliveP(v) { aliveP = v; }, get dMult() { return dMult; }, set dMult(v) { dMult = v; }, get eTeam() { return eTeam; }, set eTeam(v) { eTeam = v; }, get kamuiEndTime() { return kamuiEndTime; }, set kamuiEndTime(v) { kamuiEndTime = v; }, now, get p() { return p; }, set p(v) { p = v; }, pTeam, target, vsAllySel, vsFoeEl, vsFoeSel, vsFoeTeam }) === BattleSkills.STOP) return;
                        // Tự động nhận diện phe để xuất chiêu chuẩn xác
                        let isVillainUnit = p.id && p.id.startsWith('villain_');
                        if (isVillainUnit && now > (p.stunnedUntil || 0)) {
                            let allies = p.isEnemy ? aliveE : aliveP;
                            let foes = p.isEnemy ? aliveP : aliveE;
                            let mainTarget = foes[Math.floor(Math.random() * foes.length)];

                            // --- BUGGY (EPIC) ---
                            if (p.id === 'villain_buggy') {
                                // Dodge ảo diệu (Đã xử lý ở khúc nhận sát thương, đây là khúc đánh)
                                if (Math.random() < 0.20 && foes.length > 0) {
                                    // Animation
                                    const buggyEl = document.querySelector(`.fighter[data-id="${p.id}"] .buggy-container`) ||
                                        document.querySelectorAll(`${vsFoeSel} .buggy-container`)[0]; // Fallback
                                    if (buggyEl) {
                                        buggyEl.classList.add('buggy-active');
                                        setTimeout(() => buggyEl.classList.remove('buggy-active'), 1200);
                                    }

                                    // Sát thương Muggy Ball
                                    foes.forEach(foe => {
                                        foe.currentHp -= Math.floor(p.atk * dMult * 2.0);
                                        foe.stunnedUntil = now + 1000;
                                    });

                                    // UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🤡 ĐẶC CHẾ MUGGY BALL!! 💣";
                                        msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:#ff0000; color:#fff; padding:8px 20px; border-radius:8px; font-weight:900; box-shadow:0 0 20px #ff0000; z-index:99999; border:2px solid #ffcc00; white-space:nowrap;`;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }

                            // --- TOGA (LEGENDARY) ---
                            if (p.id === 'villain_toga' && Math.random() < 0.25 && mainTarget) {
                                const isLowHp = (p.currentHp / p.maxHp) <= 0.40;
                                const togaEl = document.querySelector(`.fighter[data-id="${p.id}"] .toga-container`) || document.querySelectorAll(`${vsFoeSel} .toga-container`)[0];

                                if (togaEl) {
                                    togaEl.classList.add('toga-active');
                                    setTimeout(() => togaEl.classList.remove('toga-active'), 1000);
                                }

                                if (isLowHp) {
                                    // Ám sát kẻ yếu nhất
                                    const weakest = foes.reduce((min, curr) => (currentHp < min.currentHp) ? curr : min);
                                    weakest.currentHp -= Math.floor(p.atk * dMult * 4.0);
                                    if (!weakest.burns) weakest.burns = [];
                                    weakest.burns.push({
                                        damage: Math.floor(p.atk * dMult * 0.15),
                                        remaining: 3
                                    }); // Chảy máu

                                    // Mờ ảo né đòn
                                    p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.25);
                                } else {
                                    // Rút máu
                                    let dmg = Math.floor(p.atk * dMult * 2.8);
                                    mainTarget.currentHp -= dmg;
                                    p.currentHp = Math.min(p.maxHp, p.currentHp + dmg); // Hồi 100% sát thương
                                }

                                // UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = isLowHp ? "🩸 CHO TỚ XEM MÁU CỦA CẬU ĐI!! 🔪" : "💉 HÚT MÁU NÀY!! 💉";
                                    msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:#8b0000; color:#fff; padding:8px 20px; border-radius:8px; font-weight:900; box-shadow:0 0 20px #ff0000; z-index:99999; border:2px solid #ffb6c1; white-space:nowrap;`;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                            // --- NAOYA ZENIN (MYTHIC) ---
                            if (p.id === 'villain_naoya') {
                                if (Math.random() < 0.24) { // 24% tỷ lệ kích hoạt 24FPS
                                    // Kích hoạt animation CSS
                                    const naoyaEl = document.querySelector(`.fighter[data-id="${p.id}"] .naoya-container`) ||
                                        document.querySelectorAll(`${vsFoeSel} .naoya-container`)[0];
                                    if (naoyaEl) {
                                        naoyaEl.classList.remove('naoya-active');
                                        void naoyaEl.offsetWidth;
                                        naoyaEl.classList.add('naoya-active');
                                        setTimeout(() => {
                                            if (naoyaEl) naoyaEl.classList.remove('naoya-active');
                                        }, 800);
                                    }

                                    // Chọn 2 mục tiêu ngẫu nhiên
                                    const targets = [...foes].sort(() => 0.5 - Math.random()).slice(0, 2);
                                    targets.forEach(foe => {
                                        // Nếu đã bị choáng -> thêm 200% ATK sát thương chuẩn
                                        if (foe.stunnedUntil && foe.stunnedUntil > now) {
                                            foe.currentHp -= Math.floor(p.atk * dMult * 2.0);
                                        }

                                        // Sát thương chính 320% ATK
                                        let damage = Math.floor(p.atk * dMult * 3.2);
                                        if (foe.shield > 0) {
                                            const blocked = Math.min(foe.shield, damage);
                                            foe.shield -= blocked;
                                            damage -= blocked;
                                        }
                                        if (foe.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            damage = Math.floor(damage * (1 - calcShieldReduction(foe.shieldStat)));
                                        }
                                        foe.currentHp -= Math.max(1, damage);

                                        // Choáng 1.5s
                                        foe.stunnedUntil = Math.max(foe.stunnedUntil || 0, now + 1500);
                                    });

                                    // Tự tạo khiên 20% HP
                                    p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.20);

                                    // Hiệu ứng UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🎞️ TRÚ PHÁP THUẬT: 24 KHUNG HÌNH TRÊN GIÂY! ⚡";
                                        msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #000000, #2e8b57, #ffffff, #2e8b57, #000000);
                color: #000; padding: 10px 25px; border-radius: 8px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 30px #2e8b57; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 2px solid #fff; white-space: nowrap;
            `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1600);
                                    }
                                } else {
                                    // Đánh thường
                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(p.atk * dMult * 1.0);
                                    }
                                }
                            }
                            // --- SANS (MYTHIC) ---
                            if (p.id === 'villain_sans') {

                                // 1. CƠ CHẾ NÉ ĐÒN LIÊN TỤC (Tạo khiên "MISS" siêu to khổng lồ vào đầu lượt để ảo giác né tránh)
                                // Bởi vì HP của Sans chỉ có 99, lớp khiên này hoạt động như thanh Stamina né đòn.
                                p.shield = 9999;

                                // Xác định animation DOM
                                const sansEl = document.querySelector(`.fighter[data-id="${p.id}"] .sans-container`) ||
                                    document.querySelectorAll(`${vsFoeSel} .sans-container`)[0];

                                if (Math.random() < 0.25 && foes.length > 0) {
                                    // === TUYỆT KỸ: GASTER BLASTER & BLUE MAGIC ===
                                    if (sansEl) {
                                        sansEl.classList.remove('sans-active-badtime');
                                        void sansEl.offsetWidth; // Reflow
                                        sansEl.classList.add('sans-active-badtime');
                                        setTimeout(() => sansEl.classList.remove('sans-active-badtime'), 2000);
                                    }

                                    // Delay để khớp lúc Gaster Blaster mở mồm khạc tia laser (Khoảng 800ms)
                                    setTimeout(() => {
                                        if (p.currentHp <= 0) return;

                                        // Quét laser toàn đội hình người chơi
                                        foes.forEach(foe => {
                                            foe.shield = 0; // Xóa sổ hoàn toàn khiên bảo vệ
                                            let dmg = Math.floor(p.atk * dMult * 4.0); // 400% ATK
                                            foe.currentHp -= Math.max(1, dmg);

                                            // Blue Magic: Ép trọng lực xuống làm choáng
                                            foe.stunnedUntil = now + 2000; // Choáng 2s

                                            // Karmic Retribution (Rút máu độc)
                                            if (!foe.burns) foe.burns = [];
                                            foe.burns.push({
                                                damage: Math.floor(p.atk * dMult * 0.15),
                                                remaining: 3
                                            });
                                        });

                                        // UI Text Rùng rợn chuẩn Undertale
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "* do you wanna have a bad time?";
                                            msg.style.cssText = `
                            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                            background: #000; color: #fff; padding: 12px 30px; border-radius: 4px;
                            font-family: 'Comic Sans MS', 'Courier New', monospace; font-weight: 900;
                            font-size: 16px; box-shadow: 0 0 30px #00ffff, 0 0 50px #000; z-index: 99999;
                            text-shadow: 2px 2px 0px #00ffff, -2px -2px 0px #ffff00; border: 3px solid #fff; white-space: nowrap;
                            animation: fadeOutUp 2s ease-out forwards;
                        `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2000);
                                        }
                                    }, 800);

                                } else {
                                    // === CHIÊU THƯỜNG: BONE TOSS & DODGE ===
                                    if (mainTarget) {
                                        mainTarget.currentHp -= Math.floor(p.atk * dMult * 1.5);
                                        // Rút máu Karmic nhẹ
                                        if (!mainTarget.burns) mainTarget.burns = [];
                                        mainTarget.burns.push({
                                            damage: Math.floor(p.atk * dMult * 0.08),
                                            remaining: 2
                                        });
                                    }

                                    // Thi thoảng nhảy Né (Dodge) Animation cho ngầu dù có Shield
                                    if (Math.random() < 0.5 && sansEl) {
                                        sansEl.classList.remove('sans-active-dodge');
                                        void sansEl.offsetWidth;
                                        sansEl.classList.add('sans-active-dodge');
                                        setTimeout(() => sansEl.classList.remove('sans-active-dodge'), 600);

                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "MISS";
                                            msg.style.cssText = `
                            position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                            background: transparent; color: #a9a9a9; font-family: 'Comic Sans MS', monospace;
                            font-weight: 900; font-size: 24px; z-index: 99999;
                            text-shadow: 2px 2px 0px #000; white-space: nowrap;
                        `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 1000);
                                        }
                                    }
                                }
                            }
                            // --- BOSS AIZEN SŌSUKE (MYTHIC) ---
                            if (p.id === 'villain_aizen') {

                                // Tìm mục tiêu linh hoạt (Bất kể Aizen đang ở phe địch hay được người chơi gọi ra)
                                const opponents = aliveP.includes(p) ? aliveE : aliveP;
                                const allies = aliveP.includes(p) ? aliveP : aliveE;

                                // 1. CƠ CHẾ SHIELD PHASE & GIAI ĐOẠN 2: HŌGYOKU AWAKENING (Kích hoạt tức thì khi thấp máu)
                                if (p.currentHp < p.maxHp * 0.5 && !p.hasHogyokuAwakened) {
                                    p.hasHogyokuAwakened = true;
                                    p.atk = Math.floor(p.atk * 1.5); // Tăng vĩnh viễn 50% Công lực
                                    p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.30)); // Hồi 30% Máu tối đa
                                    p.shield = (p.shield || 0) + Math.floor(p.maxHp * 0.50); // Nhận Khiên Hōgyoku Thần Thánh bằng 50% HP

                                    // Kích hoạt Class biến hình CSS
                                    const container = document.querySelector(`.fighter[data-id="${p.id}"] .aizen-boss-container`);
                                    if (container) container.classList.add('aizen-awaken-mode');

                                    // Hiển thị UI Thông báo Thức tỉnh
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🦋 HŌGYOKU AWAKENING: TIẾN HÓA THẦN THÁNH VƯỢT GIỚI HẠN! 🦋";
                                        msg.style.cssText = `position:fixed; top:-55%; left:50%; transform:translateX(-50%); background:linear-gradient(90deg, #fff, #e0b0ff, #4b0082); color:#fff; padding:12px 35px; border-radius:50px; font-weight:900; font-size:16px; box-shadow:0 0 35px #ba55d3; z-index:99999; border:2px solid #fff; white-space:nowrap; text-shadow:0 0 8px #000; text-transform:uppercase;`;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                }

                                // 2. KÍCH HOẠT TUYỆT KỸ CHỦ ĐỘNG KHI ĐẾN LƯỢT (25% Tỷ lệ)
                                if (Math.random() < 0.25 && opponents.length > 0) {

                                    // Thêm class hiệu ứng thi triển chiêu thức
                                    const container = document.querySelector(`.fighter[data-id="${p.id}"] .aizen-boss-container`);
                                    if (container) {
                                        container.classList.add('aizen-active-cast');
                                        setTimeout(() => container.classList.remove('aizen-active-cast'), 1800);
                                    }

                                    // Tạo UI Text kỹ năng đặc biệt bay lên màn hình
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🔮 ĐOẠN ĐẠO SỐ 90: HẮC QUAN (KUROHITSUGI) 🔮";
                                        msg.style.cssText = `position:fixed; bottom:45px; left:50%; transform:translateX(-50%); background:linear-gradient(135deg, #050010, #4b0082, #000); color:#fff; padding:10px 30px; border-radius:6px; font-weight:900; font-size:15px; box-spacing: 1px; box-shadow:0 0 30px #8a2be2; z-index:99999; border:2px solid #ba55d3; white-space:nowrap; text-shadow:0 0 10px #ff00ff;`;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1500);
                                    }

                                    // Tác động lên toàn bộ đội hình đối phương (Multi-hit / True damage / Stun)
                                    opponents.forEach(enemy => {
                                        enemy.shield = 0; // Xóa sạch hoàn toàn lớp Khiên bảo vệ của mục tiêu

                                        let dmg = Math.floor(p.atk * dMult * 3.8); // Gây 380% ATK sát thương cực nặng
                                        enemy.currentHp -= Math.max(1, dmg);

                                        enemy.stunnedUntil = now + 1500; // Khóa chết mục tiêu bằng hiệu ứng Choáng 1.5s (Hoàn Toàn Thôi Miên)
                                    });

                                    // Hồi máu (Lifesteal) phục hồi trạng thái cho Aizen
                                    p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.15));
                                }
                            }
                            // --- NOMU (MYTHIC) ---
                            if (p.id === 'villain_nomu') {
                                // Nội tại Tái Sinh + Giảm ST (Xử lý hồi máu mỗi lượt)
                                p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.10));
                                // (Giảm ST thì bạn cho Nomu 1 lớp Shield vĩnh viễn hoặc set thẳng atk của địch giảm xuống)

                                if (Math.random() < 0.20 && foes.length > 0) {
                                    const nomuEl = document.querySelector(`.fighter[data-id="${p.id}"] .nomu-container`) || document.querySelectorAll(`${vsFoeSel} .nomu-container`)[0];
                                    if (nomuEl) {
                                        nomuEl.classList.add('nomu-active');
                                        setTimeout(() => nomuEl.classList.remove('nomu-active'), 1500);
                                    }

                                    foes.forEach(foe => {
                                        foe.shield = 0; // Phá khiên
                                        foe.currentHp -= Math.floor(p.atk * dMult * 3.5);
                                        foe.stunnedUntil = now + 1500;
                                    });

                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🧟 GRAAAAAHHHHH!!! 💥";
                                        msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:#2a004d; color:#fff; padding:12px 30px; border-radius:8px; font-weight:900; font-size:16px; box-shadow:0 0 30px #8a2be2; z-index:99999; border:2px solid #ff33cc; white-space:nowrap;`;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1500);
                                    }
                                }
                            }
                        }
                        // --- PASSIVE: Churo (Symbol of Peace: United States of Smash) ---
                        if (BattleSkills.run(3, p.id, { get aliveE() { return aliveE; }, set aliveE(v) { aliveE = v; }, get aliveP() { return aliveP; }, set aliveP(v) { aliveP = v; }, get dMult() { return dMult; }, set dMult(v) { dMult = v; }, get eTeam() { return eTeam; }, set eTeam(v) { eTeam = v; }, hasNamiInMatch, get kazumaStolenGold() { return kazumaStolenGold; }, set kazumaStolenGold(v) { kazumaStolenGold = v; }, now, get p() { return p; }, set p(v) { p = v; }, pTeam, target, vsAllySel, vsFoeEl, vsFoeSel, vsFoeTeam }) === BattleSkills.STOP) return;
                    }
                    // Passive Doraemon (Chiến Binh Thời Không)
                    if (BattleSkills.run(1, p.id, { get aliveE() { return aliveE; }, set aliveE(v) { aliveE = v; }, get aliveP() { return aliveP; }, set aliveP(v) { aliveP = v; }, get dMult() { return dMult; }, set dMult(v) { dMult = v; }, get namiStolenGold() { return namiStolenGold; }, set namiStolenGold(v) { namiStolenGold = v; }, now, get p() { return p; }, set p(v) { p = v; }, target, vsAllySel }) === BattleSkills.STOP) return;
                }
            }); // Kết thúc vòng lặp hành động của Tướng
        }
        vsRunSideAttackTick(aliveP, aliveE, dMult);
        if (window.vsPvpMode) vsRunSideAttackTick(aliveE, aliveP, 1, true);

        // Xử lý hồi sinh Milim
        function vsRunSideDeathTick(pTeam) {
            pTeam.forEach(char => {
                if (char.id === 'milim_gemini' && char.currentHp <= 0 && !char._deadProcessed) {
                    if (Math.random() < 0.75) {
                        char.currentHp = Math.floor(char.maxHp * 0.75);
                        console.log(`✨ Milim hồi sinh với ${char.currentHp} máu!`);
                    }
                    char._deadProcessed = true;
                }
            });

            // Xử lý passive Phainon Chibi
            pTeam.forEach(char => {
                if (char.id === 'midnon1' && char.currentHp <= 0 && !char._deadProcessed) {
                    const aliveAllies = pTeam.filter(c => c.currentHp > 0 && c !== char);
                    if (aliveAllies.length >= 1) {
                        const target = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
                        target.atk = Math.floor(target.atk * 1.5);
                        target.maxHp = Math.floor(target.maxHp * 1.5);
                        target.currentHp = Math.floor(target.currentHp * 1.5);
                        target.buffed = true;
                        console.log(`✨ Phainon Chibi hy sinh, buff cho ${target.name}!`);
                    }
                    char._deadProcessed = true;
                }
            });
            // --- XỬ LÝ TỬ TRẬN: HOSHINO AI (Di Nguyện Ngôi Sao) ---
            pTeam.forEach(char => {
                if (char.id === 'hoshino_ai' && char.currentHp <= 0 && !char._deadProcessed) {
                    const aliveAllies = pTeam.filter(c => c.currentHp > 0 && c !== char);
                    if (aliveAllies.length >= 1) {
                        // Tìm đồng đội có sức tấn công cao nhất để trao lại hi vọng
                        let target = aliveAllies.reduce((max, c) => c.atk > max.atk ? c : max, aliveAllies[0]);

                        target.atk = Math.floor(target.atk * 2.0); // Tăng vĩnh viễn 100% ATK trong trận
                        target.currentHp = target.maxHp; // Hồi đầy lại thanh máu
                        target.buffed = true; // Kích hoạt vầng hào quang Vàng (tái sử dụng CSS có sẵn)

                        console.log(`🌟 Ai Hoshino truyền lại Ngôi Sao cho ${target.name}!`);

                        if (document.getElementById('battle-title')) {
                            const msg = document.createElement('div');
                            msg.innerText = "⭐ MẸ YÊU CÁC CON... CẢM ƠN VÌ ĐÃ ĐƯỢC SINH RA! 😭";
                            msg.style.cssText = `
                    position: fixed; bottom: 50px; left: 50%; transform: translateX(-50%);
                    background: rgba(0,0,0,0.8);
                    color: #ffb6c1; padding: 10px 30px; border-radius: 10px; font-weight: 900;
                    font-size: 13px; box-shadow: 0 0 20px #ff1493; z-index: 99999;
                    border: 1px solid #ff1493; white-space: nowrap;
                `;
                            document.body.appendChild(msg);
                            setTimeout(() => msg.remove(), 2500);
                        }
                    }
                    char._deadProcessed = true;
                }
            });
        }
        vsRunSideDeathTick(pTeam);
        if (window.vsPvpMode) vsRunSideDeathTick(eTeam);
        updateBattleUI(pTeam, eTeam);
        syncSunBloodSynergy(pTeam);
    }, 1000);
}
