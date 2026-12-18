function renderBattle(pTeam, eTeam) {
    const playerSide = document.getElementById('player-side');
    const enemySide = document.getElementById('enemy-side');

    // ===== PHE TA =====
    playerSide.innerHTML = pTeam.map(f => {
        const hpPercent = Math.max(0, (f.currentHp / f.maxHp) * 100);
        const opacity = f.currentHp <= 0 ? 0.3 : 1;

        let charHTML = f.content;

        // Xích Hỏa Thiên Tôn - lotus stack
        if (f.id === 'xich_hoa_thien_ton') {
            const stacks = f.fireStacks || 0;
            let lotusHTML = `<div class="lotus-container">`;
            for (let j = 0; j < 5; j++) {
                const active = j < stacks ? 'active' : '';
                lotusHTML += `<div class="petal ${active}" data-stack="${j}"></div>`;
            }
            lotusHTML += `</div>`;
            charHTML = charHTML.replace(/<div class="lotus-container">[\s\S]*?(?=<div class="fire-sparks">)/, lotusHTML);
        }

        return `
            <div class="fighter" data-id="${f.id}" ${typeof lbAttr === 'function' ? lbAttr(f.id) : ''} style="opacity: ${opacity}">
                <div style="transform:scale(0.7); width:35px; display:flex; align-items:center; justify-content:center; position:relative;">
                    ${charHTML}
                    ${f.buffed ? '<div class="buffed-aura"></div>' : ''}
                    ${f.hasSynergy ? '<div class="synergy-heart" title="Hợp lực: +20% Chỉ số!"></div>' : ''}
                </div>
                <div style="flex-grow:1">
                    <div style="font-size:9px">${f.name}</div>
                    <div class="f-hp-bg">
                        <div class="f-hp-fill" style="width:${hpPercent}%"></div>
                    </div>
                    ${f.shield > 0 ? `
                        <div class="shield-text" style="margin-top:2px; font-size:8px; color:#88ccff;">
                            🛡️ <span class="shield-val">${Math.floor(f.shield)}</span> <span style="color:#aaa;">/${f.maxHp}</span>
                        </div>` : ''}
                </div>
                ${typeof lbAura === 'function' ? lbAura(f.id) : ''}
            </div>
        `;
    }).join('');

    // ===== PHE QUÁI =====
    enemySide.innerHTML = eTeam.map(f => `
        <div class="fighter" ${f.id ? `data-id="${f.id}"` : ''} style="opacity: ${f.currentHp <= 0 ? 0.3 : 1}">
            <div class="e-icon">${f.content}</div>
            <div style="flex-grow:1">
                <div style="font-size:9px">${f.name}</div>
                <div class="f-hp-bg">
                    <div class="f-hp-fill enemy-hp" style="width:${Math.max(0, (f.currentHp / f.maxHp) * 100)}%"></div>
                </div>
            </div>
        </div>
    `).join('');
}
// HÀM QUẢN LÝ TẤT CẢ CÁC LOẠI SYNERGY
function syncSunBloodSynergy(pTeam) {
    // 1. Synergy Tanjiro x Nezuko
    const hasTanjiro = pTeam.some(c => c.id === 'tanjiro_mythic' && c.currentHp > 0);
    const hasNezuko = pTeam.some(c => c.id === 'gojfwww' && c.currentHp > 0);
    const activeSunBlood = hasTanjiro && hasNezuko;

    document.querySelectorAll('#player-side .fighter[data-id="tanjiro_mythic"], #player-side .fighter[data-id="gojfwww"]').forEach(card => {
        const host = card.querySelector('.tanjiro-mythic-container, .nezuko-demon-container');
        if (!host) return;
        const oldSynergy = host.querySelector('.sunblood-synergy');

        if (activeSunBlood && !oldSynergy) {
            const synergy = document.createElement('div');
            synergy.className = 'sunblood-synergy';
            synergy.innerHTML = `<div class="sunblood-core"></div><div class="sunblood-sparks"><span class="sb1"></span><span class="sb2"></span><span class="sb3"></span><span class="sb4"></span></div>`;
            host.appendChild(synergy);
        } else if (!activeSunBlood && oldSynergy) {
            oldSynergy.remove();
        }
    });

    // 2. Synergy Sasuke EMS x Itachi Akatsuki
    const hasSasukeEMS = pTeam.some(c => c.id === 'sasuke_ems' && c.currentHp > 0);
    const hasItachi = pTeam.some(c => c.id === 'itachi_akatsuki' && c.currentHp > 0);
    const activeUchiha = hasSasukeEMS && hasItachi;

    document.querySelectorAll('#player-side .fighter[data-id="sasuke_ems"], #player-side .fighter[data-id="itachi_akatsuki"]').forEach(card => {
        const host = card.querySelector('.sasuke-ems-container, .itachi-akatsuki-container');
        if (!host) return;
        const oldUchihaSyn = host.querySelector('.uchiha-synergy');

        if (activeUchiha && !oldUchihaSyn) {
            const uSynergy = document.createElement('div');
            uSynergy.className = 'uchiha-synergy';
            uSynergy.innerHTML = `<div class="uchiha-core"></div>`;
            uSynergy.title = "Huynh Đệ Uchiha: Sát thương Hắc Viêm bạo phát & Hồi phục!";
            host.appendChild(uSynergy);
        } else if (!activeUchiha && oldUchihaSyn) {
            oldUchihaSyn.remove();
        }
    });
    // 3. Synergy Eren x Mikasa (The Coordinate & The Scarf)
    const hasEren = pTeam.some(c => c.id === 'eren_s2' && c.currentHp > 0);
    const hasMikasa = pTeam.some(c => c.id === 'mikasa_mythic' && c.currentHp > 0);
    const activeAOT = hasEren && hasMikasa;

    document.querySelectorAll('#player-side .fighter[data-id="eren_s2"], #player-side .fighter[data-id="mikasa_mythic"]').forEach(card => {
        const host = card.querySelector('.eren-s2-container, .mikasa-mythic-container');
        if (!host) return;
        const oldAoTSyn = host.querySelector('.em-synergy-scarf');

        if (activeAOT && !oldAoTSyn) {
            const emSynergy = document.createElement('div');
            emSynergy.className = 'em-synergy-scarf';
            emSynergy.title = "Synergy Lời Thề: Sát thương Tọa Độ bạo phát & Khiên bảo vệ Mikasa!";
            host.appendChild(emSynergy);
        } else if (!activeAOT && oldAoTSyn) {
            oldAoTSyn.remove();
        }
    });
    // 4. Synergy Geto x Gojo Teen (The Strongest Duo)
    const hasGeto = pTeam.some(c => c.id === 'geto_suguru' && c.currentHp > 0);
    const hasGojoTeen = pTeam.some(c => c.id === 'gojfwfeww' && c.currentHp > 0);
    const activeStrongest = hasGeto && hasGojoTeen;

    document.querySelectorAll('#player-side .fighter[data-id="geto_suguru"], #player-side .fighter[data-id="gojfwfeww"]').forEach(card => {
        const host = card.querySelector('.geto-container, .gojo-blue-remake');
        if (!host) return;
        const oldDuoSyn = host.querySelector('.strongest-duo-synergy');

        if (activeStrongest && !oldDuoSyn) {
            const duoSynergy = document.createElement('div');
            duoSynergy.className = 'strongest-duo-synergy';
            duoSynergy.title = "Cặp Đôi Tối Cường: Kích hoạt Cực Chi Phiên Uzumaki!";
            host.appendChild(duoSynergy);
        } else if (!activeStrongest && oldDuoSyn) {
            oldDuoSyn.remove();
        }
    });
    // 5. Synergy Batman x Superman x Wonder Woman (Justice Trinity)
    const hasWonderWoman = pTeam.some(c => c.id === 'wonder_woman_dc' && c.currentHp > 0);
    const hasBatmanDC = pTeam.some(c => c.id === 'batman_dc' && c.currentHp > 0);
    const hasSupermanDC = pTeam.some(c => c.id === 'superman_dc' && c.currentHp > 0);
    const activeTrinity = hasWonderWoman && hasBatmanDC && hasSupermanDC;

    document.querySelectorAll(
        '#player-side .fighter[data-id="wonder_woman_dc"], #player-side .fighter[data-id="batman_dc"], #player-side .fighter[data-id="superman_dc"]'
    ).forEach(card => {
        const host = card.querySelector('.wonderwoman-container, .batman-container, .superman-container');
        if (!host) return;

        const oldTrinity = host.querySelector('.justice-trinity-synergy');

        if (activeTrinity && !oldTrinity) {
            const tri = document.createElement('div');
            tri.className = 'justice-trinity-synergy';
            tri.innerHTML = `
            <div class="jts-ring r1"></div>
            <div class="jts-ring r2"></div>
            <div class="jts-ring r3"></div>
            <div class="jts-core"></div>
        `;
            tri.title = "Justice Trinity: Batman giữ nhịp, Superman bẻ lái, Wonder Woman khóa trận!";
            host.appendChild(tri);
        } else if (!activeTrinity && oldTrinity) {
            oldTrinity.remove();
        }
    });
    // 6. Synergy Conan x Kaito Kid (Kỳ Phùng Địch Thủ)
    const hasConan = pTeam.some(c => c.id === 'conan_mythic' && c.currentHp > 0);
    const hasKid = pTeam.some(c => c.id === 'kaito_kid_mythic' && c.currentHp > 0);
    const activeRivals = hasConan && hasKid;

    document.querySelectorAll(
        '#player-side .fighter[data-id="conan_mythic"], #player-side .fighter[data-id="kaito_kid_mythic"]'
    ).forEach(card => {
        const host = card.querySelector('.conan-mythic-container, .kaito-kid-container');
        if (!host) return;

        const oldRival = host.querySelector('.rival-synergy');

        if (activeRivals && !oldRival) {
            const rivalBadge = document.createElement('div');
            rivalBadge.className = 'rival-synergy';
            rivalBadge.innerHTML = `<div class="rival-core"></div>`;
            rivalBadge.title = "Kỳ Phùng Địch Thủ: Kid hồi máu cho Conan và thả bom mù giảm 50% ATK địch!";
            host.appendChild(rivalBadge);
        } else if (!activeRivals && oldRival) {
            oldRival.remove();
        }
    });
    // 7. Synergy Obito x Kakashi (Kamui Resonance)
    const hasObito = pTeam.some(c => c.id === 'obito_war_unmasked' && c.currentHp > 0);
    const hasKakashi = pTeam.some(c => (c.id === 'kakashi_zabuza_arc' || c.id === 'kakashi_double_ms') && c.currentHp > 0);
    const activeKamuiResonance = hasObito && hasKakashi;

    document.querySelectorAll('#player-side .fighter[data-id="obito_war_unmasked"], #player-side .fighter[data-id^="kakashi_"]').forEach(card => {
        const host = card.querySelector('.obito-war-container, .kakashi-zabuza-container, .kakashi-double-ms-container');
        if (!host) return;
        const oldKamuiSyn = host.querySelector('.kamui-resonance-synergy');

        if (activeKamuiResonance && !oldKamuiSyn) {
            const kamuiSynergy = document.createElement('div');
            kamuiSynergy.className = 'kamui-resonance-synergy';
            kamuiSynergy.title = "Cộng Hưởng Kamui: Gia tăng cực hạn khả năng Né Tránh trong Dị Không Gian!";
            host.appendChild(kamuiSynergy);
        } else if (!activeKamuiResonance && oldKamuiSyn) {
            oldKamuiSyn.remove();
        }
    });
    // Synergy Bakugo x Deku (Kình Địch Tối Thượng)
    const hasBakugo = pTeam.some(c => c.id === 'bakugo_mythic' && c.currentHp > 0);
    const hasAnyDeku = pTeam.some(c => c.id.includes('deku') && c.currentHp > 0);
    const activeRivalryMHA = hasBakugo && hasAnyDeku;

    document.querySelectorAll('#player-side .fighter[data-id="bakugo_mythic"], #player-side .fighter[data-id^="deku"]').forEach(card => {
        const host = card.querySelector('.bakugo-mythic-container, .deku-mythic-container, .deku-50-container, .deku-100-container');
        if (!host) return;
        const oldRivalry = host.querySelector('.mha-rivalry-synergy');

        if (activeRivalryMHA && !oldRivalry) {
            const synergy = document.createElement('div');
            synergy.className = 'mha-rivalry-synergy';
            synergy.title = "Kình Địch: Sát thương Howitzer Impact của Bakugo bùng nổ cực đại!";
            synergy.style.cssText = "position:absolute; top:-15px; left:50%; transform:translateX(-50%); font-size:16px; filter:drop-shadow(0 0 5px #ff0000); animation: rival-bump 0.5s infinite alternate;";
            synergy.innerHTML = "💢"; // Icon giận dữ Anime
            host.appendChild(synergy);

            // Thêm keyframe cho icon nếu chưa có
            if (!document.getElementById('mha-style')) {
                const style = document.createElement('style');
                style.id = 'mha-style';
                style.innerHTML = `@keyframes rival-bump { 0% { transform: translateX(-50%) scale(1); } 100% { transform: translateX(-50%) scale(1.3); } }`;
                document.head.appendChild(style);
            }
        } else if (!activeRivalryMHA && oldRivalry) {
            oldRivalry.remove();
        }
    });
}
// HÀM MỚI: Chỉ cập nhật chỉ số, KHÔNG đập đi xây lại HTML để giữ mượt animation
function updateBattleUI(pTeam, eTeam) {
    // 1. Cập nhật Phe Ta
    const playerFighters = document.querySelectorAll('#player-side .fighter');
    pTeam.forEach((f, idx) => {
        const fighterEl = playerFighters[idx];
        if (!fighterEl) return;

        // Cập nhật máu mượt mà
        const hpPercent = Math.max(0, (f.currentHp / f.maxHp) * 100);
        const hpFill = fighterEl.querySelector('.f-hp-fill');
        if (hpFill) hpFill.style.width = hpPercent + "%";

        // Hiệu ứng mờ khi chết
        fighterEl.style.opacity = f.currentHp <= 0 ? "0.3" : "1";

        // Cập nhật khiên (Shield)
        let shieldEl = fighterEl.querySelector('.shield-text');
        if (f.shield > 0) {
            if (!shieldEl) {
                const infoDiv = fighterEl.children[1];
                infoDiv.insertAdjacentHTML('beforeend', `<div class="shield-text" style="margin-top:2px; font-size:8px; color:#88ccff;">🛡️ <span class="shield-val">${Math.floor(f.shield)}</span> <span style="color:#aaa;">/${f.maxHp}</span></div>`);
            } else {
                shieldEl.querySelector('.shield-val').innerText = Math.floor(f.shield);
            }
        } else if (shieldEl) {
            shieldEl.remove();
        }

        // Cập nhật Buff Aura (Từ Phainon Chibi)
        if (f.buffed && !fighterEl.querySelector('.buffed-aura')) {
            fighterEl.children[0].insertAdjacentHTML('beforeend', '<div class="buffed-aura"></div>');
        }
        // Xử lý Hào quang Zenkai cho Goku
        const container = fighterEl.querySelector('.goku-base-container');
        if (container) {
            if (f._zenkaiAwakened) {
                container.classList.add('zenkai-awakened');
            } else {
                container.classList.remove('zenkai-awakened');
            }
        }
        // Cập nhật Hỏa Liên của Xích Hỏa Thiên Tôn (không reset animation)
        if (f.id === 'xich_hoa_thien_ton') {
            const petals = fighterEl.querySelectorAll('.petal');
            const stacks = f.fireStacks || 0;
            petals.forEach((p, i) => {
                if (i < stacks) p.classList.add('active');
                else p.classList.remove('active');
            });
        }
    });

    // 2. Cập nhật Phe Địch
    const enemyFighters = document.querySelectorAll('#enemy-side .fighter');
    eTeam.forEach((f, idx) => {
        const fighterEl = enemyFighters[idx];
        if (!fighterEl) return;

        fighterEl.style.opacity = f.currentHp <= 0 ? "0.3" : "1";
        const hpPercent = Math.max(0, (f.currentHp / f.maxHp) * 100);
        const hpFill = fighterEl.querySelector('.f-hp-fill');
        if (hpFill) hpFill.style.width = hpPercent + "%";
    });
}

function buyPotion(type) {
    let price = type === 'luck' ? 90 : 100;
    if (gold >= price) {
        gold -= price;
        potions[type].active = true;
        potions[type].end = Date.now() + (type === 'luck' ? 20 : 30) * 60 * 1000;
        document.getElementById(type === 'luck' ? 'luck-timer' : 'dmg-timer').style.display = 'block';
        updateUI();
        save();
    } else alert("Không đủ vàng!");
}

setInterval(() => {
    const now = Date.now();
    ['luck', 'damage'].forEach(t => {
        if (potions[t].active) {
            let rem = Math.max(0, potions[t].end - now);
            let m = Math.floor(rem / 60000),
                s = Math.floor((rem % 60000) / 1000);
            document.getElementById(t === 'luck' ? 'l-time' : 'd-time').innerText = `${m}:${s < 10 ? '0' : ''}${s}`;
            if (rem === 0) {
                potions[t].active = false;
                document.getElementById(t === 'luck' ? 'luck-timer' : 'dmg-timer').style.display = 'none';
            }
        }
    });
}, 1000);

// --- KHỞI CHẠY KHI VÀO GAME ---
updateUI();
updateRankUI();
updateBestTeam();

let isDeleteMode = false;

function toggleDeleteMode() {
    isDeleteMode = !isDeleteMode;
    let btn = document.getElementById('btn-delete-mode');
    if (isDeleteMode) {
        btn.style.background = "#e74c3c";
        btn.innerText = "🛑 ĐANG BẬT BÁN ĐÁ (CHỌN ĐỂ BÁN)";
    } else {
        btn.style.background = "#607d8b";
        btn.innerText = "🗑️ BÁN ĐÁ (TẮT)";
    }
}

function promptUnequip() {
    let equippedIds = Object.keys(equippedQuirks);
    if (equippedIds.length === 0) return alert("Chưa có nhân vật nào được lắp đá!");

    let options = equippedIds.map((id, index) => {
        let char = rarities.find(r => r.id === id);
        let stone = equippedQuirks[id];
        return `${index + 1}. ${char.name} (Đá ${stone.type.toUpperCase()} Cấp ${stone.tier})`;
    }).join("\n");

    let choice = prompt(`Nhập SỐ THỨ TỰ nhân vật muốn THÁO đá:\n${options}`);
    if (!choice) return;

    let idx = parseInt(choice) - 1;
    if (equippedIds[idx]) {
        let charId = equippedIds[idx];
        let stone = equippedQuirks[charId];

        quirkInventory.push(stone);
        delete equippedQuirks[charId];

        alert(`Đã tháo đá khỏi ${rarities.find(r => r.id === charId).name} và cất vào túi!`);
        save();
        renderQuirkInventory();
        updateBestTeam();
    } else {
        alert("Số thứ tự không hợp lệ!");
    }
}

function useStone(stoneId) {
    const stoneIdx = quirkInventory.findIndex(s => s.id == stoneId);
    const stone = quirkInventory[stoneIdx];

    if (isDeleteMode) {
        if (confirm(`Bạn có chắc muốn bán đá ${stone.type.toUpperCase()} Cấp ${stone.tier} lấy 30 Vàng không?`)) {
            quirkInventory.splice(stoneIdx, 1);
            gold += 30;
            document.getElementById('quirk-gold').innerText = gold;
            save();
            renderQuirkInventory();
            updateUI();
        }
        return;
    }

    if (unlockedIds.length === 0) return alert("Bạn chưa sở hữu nhân vật nào để lắp đá!");

    let ownedChars = rarities.filter(r => unlockedIds.includes(r.id));
    let names = ownedChars.map((c, i) => `${i + 1}. ${c.name} ${equippedQuirks[c.id] ? '(Đang lắp đá)' : ''}`).join("\n");

    let choice = prompt(`Nhập SỐ THỨ TỰ nhân vật muốn LẮP đá:\n${names}`);
    if (!choice) return;

    let idx = parseInt(choice) - 1;
    if (ownedChars[idx]) {
        const charId = ownedChars[idx].id;

        if (equippedQuirks[charId]) {
            quirkInventory.push(equippedQuirks[charId]);
        }

        equippedQuirks[charId] = stone;
        quirkInventory.splice(stoneIdx, 1);

        alert(`Thành công! Lắp đá cấp ${stone.tier} cho ${ownedChars[idx].name}.`);
        save();
        renderQuirkInventory();
        updateBestTeam();
    } else {
        alert("Số thứ tự không hợp lệ!");
    }
}

function openTeamModal() {
    renderTeamManagement();
    document.getElementById('team-modal').style.display = 'flex';
}

function renderTeamManagement() {
    const teamSlotUI = document.getElementById('current-team-slots');
    const availableUI = document.getElementById('available-chars-grid');

    teamSlotUI.innerHTML = "";
    for (let i = 0; i < maxTeamSize; i++) {
        const char = playerTeam[i];
        if (char) {
            teamSlotUI.innerHTML += `
                <div class="card" ${typeof lbAttr === 'function' ? lbAttr(char.id) : ''} onclick="removeFromTeam(${i})" style="width:70px; cursor:pointer; border:1px solid #2196f3">
                    <div style="transform: scale(0.7)">${char.content}</div>
                    <div style="font-size:9px; text-align:center">${char.name}</div>${typeof lbAura === 'function' ? lbAura(char.id) : ''}
                </div>`;
        } else {
            teamSlotUI.innerHTML += `
                <div style="width:70px; height:85px; border:2px dashed #444; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#444; font-weight:bold">Trống</div>`;
        }
    }

    availableUI.innerHTML = "";
    const inTeamIds = playerTeam.map(c => c.id);

    rarities.forEach(char => {
        if (unlockedIds.includes(char.id)) {
            const isSelected = inTeamIds.includes(char.id);
            availableUI.innerHTML += `
                <div class="card ${isSelected ? 'selected-slot' : ''}" ${typeof lbAttr === 'function' ? lbAttr(char.id) : ''} 
                     onclick="${isSelected ? '' : `addToTeam('${char.id}')`}" 
                     style="padding: 5px; opacity: ${isSelected ? 0.4 : 1}; cursor: ${isSelected ? 'default' : 'pointer'}">
                    <div style="transform: scale(0.6); height: 40px; display: flex; align-items: center; justify-content: center;">${char.content}</div>
                    <div style="font-size:9px; text-align:center; margin-top:15px">${char.name}</div>${typeof lbAura === 'function' ? lbAura(char.id) : ''}
                </div>`;
        }
    });
}

function addToTeam(charId) {
    if (playerTeam.length >= maxTeamSize) {
        alert("Đội hình đã đầy! Hãy tháo bớt tướng ra trước.");
        return;
    }
    const charData = rarities.find(r => r.id === charId);
    if (charData) {
        playerTeam.push(charData);
        save();
        renderTeamManagement();
        updateUI();
    }
}

function removeFromTeam(index) {
    playerTeam.splice(index, 1);
    save();
    renderTeamManagement();
    updateUI();
}

function autoDeployTeam() {
    let owned = rarities.filter(c => unlockedIds.includes(c.id) && c.type !== 'item');
    if (owned.length === 0) return alert("Bạn chưa có tướng nào!");

    let withStats = owned.map(c => {
        const q = equippedQuirks[c.id];
        const atkBonus = (q?.type === 'atk') ? (1 + q.bonus) : 1;
        const hpBonus = (q?.type === 'hp') ? (1 + q.bonus) : 1;
        const shieldBonus = (q?.type === 'shield') ? (1 + q.bonus) : 1;

        // Tính hệ số Dupe
        const dupeBonus = 1 + ((dupeCounts[c.id] || 0) * 0.01) + (typeof lbBonus === 'function' ? lbBonus(c.id) : 0);

        const total =
            Math.floor(c.atk * dupeBonus * atkBonus) +
            Math.floor(c.hp * dupeBonus * hpBonus) +
            Math.floor((c.shield || 0) * dupeBonus * shieldBonus * 0.9);
        return {
            ...c,
            total
        };
    });

    withStats.sort((a, b) => b.total - a.total);
    const top = withStats.slice(0, maxTeamSize).map(c => rarities.find(r => r.id === c.id));

    playerTeam = top;
    save();
    renderTeamManagement();
    alert(`✅ Đã tự động xếp ${top.length} tướng mạnh nhất vào đội!`);
}

function autoEquipBestStones() {
    if (playerTeam.length === 0) return alert("Chưa có đội hình, hãy xếp đội trước!");
    if (quirkInventory.length === 0) return alert("Kho đá trống, không có đá để trang bị!");

    if (!confirm("Tự động trang bị đá tốt nhất cho từng tướng trong đội? (Đá cũ sẽ được tháo về kho)")) return;

    playerTeam.forEach(char => {
        const baseShield = char.shield || 0;
        const prefer = (baseShield >= char.atk && baseShield >= char.hp) ?
            'shield' :
            (char.atk >= char.hp ? 'atk' : 'hp');

        let bestStone = null;
        let bestIdx = -1;

        quirkInventory.forEach((stone, idx) => {
            if (prefer === 'atk' && stone.type === 'atk') {
                if (!bestStone || stone.tier > bestStone.tier) {
                    bestStone = stone;
                    bestIdx = idx;
                }
            } else if (prefer === 'hp' && stone.type === 'hp') {
                if (!bestStone || stone.tier > bestStone.tier) {
                    bestStone = stone;
                    bestIdx = idx;
                }
            } else if (prefer === 'shield' && stone.type === 'shield') {
                if (!bestStone || stone.tier > bestStone.tier) {
                    bestStone = stone;
                    bestIdx = idx;
                }
            }
        });

        if (!bestStone) {
            quirkInventory.forEach((stone, idx) => {
                if (!bestStone || stone.tier > bestStone.tier) {
                    bestStone = stone;
                    bestIdx = idx;
                }
            });
        }

        if (bestStone && bestIdx !== -1) {
            if (equippedQuirks[char.id]) {
                quirkInventory.push(equippedQuirks[char.id]);
            }
            equippedQuirks[char.id] = bestStone;
            quirkInventory.splice(bestIdx, 1);
        }
    });

    save();
    renderQuirkInventory();
    renderTeamManagement();
    updateBestTeam();
    alert("🔮 Đã trang bị đá xong!");
}

function showPassive(charId) {
    const char = rarities.find(c => c.id === charId);
    if (!char) return;

    const contentDiv = document.getElementById('passive-content');
    const evo = getEvolveData(charId);
    const canUpgrade = canEvolve(charId);
    const isEvolvedForm = !!char.evolvedOnly;

    const dCount = dupeCounts[charId] || 0;
    const dMult = 1 + (dCount * 0.01);
    const finalAtk = Math.floor(char.atk * dMult);
    const finalHp = Math.floor(char.hp * dMult);
    const finalShield = Math.floor((char.shield || 0) * dMult);
    const dupeStr = dCount > 0 ? `<small>+${dCount}%</small>` : "";

    let html = `
        <div class="pv-hero">
            <div class="pv-avatar"><div style="transform: scale(1.2); position:relative;">${getDupeBadgeHTML(char.id)}${char.content}</div></div>
            <div class="pv-title">
                <div class="pv-name">${char.name}</div>
                <div class="pv-rarity ${char.class}">${char.class.replace('c_', '').toUpperCase()}</div>
            </div>
        </div>
        <div class="pv-stats">
            <div><span>⚔️ ATK</span><b>${finalAtk}</b>${dupeStr}</div>
            <div><span>❤️ HP</span><b>${finalHp}</b>${dupeStr}</div>
            <div><span>🛡️ Khiên</span><b>${finalShield}</b>${dupeStr}</div>
        </div>
    `;

    if (char.passive) {
        html += `
            <div class="pv-sec pv-passive">
                <div class="pv-sec-title">✨ Kỹ năng bị động: ${char.passive.name}</div>
                <div class="pv-sec-text">${char.passive.desc}</div>
            </div>
        `;
    }
    if (char.type === 'item') {
        html += `
            <div class="pv-sec pv-item">
                <div class="pv-sec-title">🗝️ Vật phẩm đặc biệt</div>
                <div class="pv-sec-text">${char.passive ? char.passive.desc : 'Mảnh khóa dùng cho tiến hóa hiếm.'}</div>
            </div>
        `;
    }

    if (evo) {
        const need = evo.requiredWinStreak || 3;
        const lockedText = evo.type === 'custom' ?
            `CẦN ${evo.requirement}` :
            `CẦN CHUỖI ${need} THẮNG LIÊN TIẾP`;

        html += `
            <div class="evolve-chip">
                🔥 Tiến hóa sang ${evo.toName}
                <small>${evo.requirement}</small>
            </div>
            <button class="evolve-btn" ${canUpgrade ? '' : 'disabled'} onclick="evolveCharacter('${charId}')">
                ${canUpgrade ? 'TIẾN HÓA NGAY' : lockedText}
            </button>
        `;
    } else if (isEvolvedForm) {
        html += `
            <div class="evolve-chip">
                🌑 Nhánh tiến hóa đã mở
                <small>Chỉ có thể nhận từ nhánh gốc qua evolve</small>
            </div>
        `;
    } else if (!char.passive) {
        html += `<div class="pv-empty">Nhân vật này chưa hoặc không có kỹ năng bị động.</div>`;
    }

    contentDiv.innerHTML = html;
    document.getElementById('passive-modal').style.display = 'flex';
    contentDiv.scrollTop = 0;
}
// ========== HỆ THỐNG BACKGROUND (ONLY VISUAL) ==========
let currentBg = localStorage.getItem('selectedBg') || 'default';

// Cấu hình dữ liệu Background (ĐÃ NÂNG CẤP HỌA TIẾT VÔ HẠN THÀNH)