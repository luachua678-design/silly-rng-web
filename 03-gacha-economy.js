let playerTeam = JSON.parse(localStorage.getItem('playerTeam')) || [];
playerTeam = playerTeam
    .map(savedChar => rarities.find(r => r.id === savedChar.id))
    .filter(Boolean)
    .filter(c => c.type !== 'item');
localStorage.setItem('playerTeam', JSON.stringify(playerTeam));
syncSjwProgress();
syncTesterUnlock(); // (fix) phải gọi SAU khi playerTeam đã khai báo, nếu không save() báo lỗi TDZ

// --- CÁC HÀM CƠ BẢN LƯU TRỮ VÀ GIAO DIỆN ---
function save() {
    localStorage.setItem('rollCount', rollCount);
    localStorage.setItem('gold', gold);
    localStorage.setItem('unlockedIds', JSON.stringify(unlockedIds));
    localStorage.setItem('dupeCounts', JSON.stringify(dupeCounts));
    localStorage.setItem('level', level);
    localStorage.setItem('exp', exp);
    localStorage.setItem('rankStars', rankStars);
    localStorage.setItem('winStreak', winStreak);
    localStorage.setItem('quirkInventory', JSON.stringify(quirkInventory));
    localStorage.setItem('equippedQuirks', JSON.stringify(equippedQuirks));
    localStorage.setItem('sjwEvolveProgress', JSON.stringify(sjwEvolveProgress));
    // NEW:
    localStorage.setItem('playerTeam', JSON.stringify(playerTeam));
    localStorage.setItem('testerMode', testerMode ? '1' : '0');
}

function addExp(amount) {
    exp += amount;
    let needed = level * 200;
    while (exp >= needed) {
        exp -= needed;
        level++;
        needed = level * 200;
        if (level === 5) alert("🔓 Chúc mừng! Đã mở khóa ô tướng thứ 4 ra trận!");
        if (level === 10) alert("🔓 Chúc mừng! Đã mở khóa ô tướng thứ 5 ra trận!");
    }
    maxTeamSize = level >= 10 ? 5 : (level >= 5 ? 4 : 3);
    save();
    updateUI();
}

function resetData() {
    if (confirm("Xóa toàn bộ dữ liệu?")) {
        localStorage.clear();
        location.reload();
    }
}

function updateUI() {
    document.getElementById('gold-count').innerText = gold;
    document.getElementById('count-text').innerText = rollCount;
    document.getElementById('level-display').innerText = level;
    document.getElementById('exp-display').innerText = exp;
    if (typeof vsUpdatePlayerPower === 'function') vsUpdatePlayerPower();
}

function syncSjwProgress() {
    const hasShadowMonarch = unlockedIds.includes('shadow_monarch');
    if (hasShadowMonarch && !sjwEvolveProgress.shadowMonarch) {
        sjwEvolveProgress.shadowMonarch = true;
        localStorage.setItem('sjwEvolveProgress', JSON.stringify(sjwEvolveProgress));
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

const TESTER_CODE = 'Silly';

function syncTesterUnlock() {
    if (!testerMode || typeof rarities === 'undefined') return;

    const allCharacterIds = rarities
        .filter(char => char.type !== 'item')
        .map(char => char.id);

    const merged = Array.from(new Set([...(unlockedIds || []), ...allCharacterIds]));
    const changed = merged.length !== unlockedIds.length;
    unlockedIds = merged;

    if (changed) save();
}

function activateTesterMode() {
    testerMode = true;
    localStorage.setItem('testerMode', '1');
    syncTesterUnlock();
    updateBestTeam();
    renderTeamManagement();
    updateUI();
    alert('✅ Code tester đã được mở! Toàn bộ nhân vật hiện có và các nhân vật thêm về sau sẽ được mở khóa tự động.');
}

function getEvolveData(charId) {
    const evolveMap = {
        'sung_jin_woo_e_rank': {
            toId: 'sung_jin_woo_c_rank_hunter',
            toName: 'Sung Jin Woo (C-Rank Hunter)',
            requirement: 'Chỉ cần mở khóa bằng chuỗi thắng 3 trận',
            type: 'win_streak',
            requiredWinStreak: 3,
            rewardText: 'Tiến hóa ngay tại Bộ Sưu Tập'
        },
        'sung_jin_woo_c_rank_hunter': {
            toId: 'sung_jin_woo_b_rank_hunter',
            toName: 'Sung Jin Woo (B-Rank Hunter)',
            requirement: 'Chuỗi thắng 5 trận liên tiếp',
            type: 'win_streak',
            requiredWinStreak: 5,
            rewardText: 'Thức tỉnh nhánh mạnh hơn'
        },
        'sung_jin_woo_b_rank_hunter': {
            toId: 'sung_jin_woo_a_rank_hunter',
            toName: 'Sung Jin Woo (A-Rank Hunter)',
            requirement: '3 thắng khi dùng C-Rank + 5 thắng PvE liên tiếp khi dùng B-Rank + 2000 vàng + Shadow Monarch',
            type: 'custom',
            rewardText: 'Thức tỉnh Quân Vương chân chính'
        },
        'kazuya_uncommon': {
            toId: 'kazuya_sincere_hero',
            toName: 'Kazuya Kinoshita (Rental Hero: Lời Thề Chân Thật)',
            requirement: 'Chuỗi thắng 3 trận + sở hữu Chizuru Mizuhara + 600 vàng',
            type: 'custom',
            rewardText: 'Thôi nói dối – thức tỉnh bằng lòng chân thật'
        },
        // ===== THÊM CASE MỚI CHO RUDY Ở ĐÂY =====
        'doraemon_rng': {
            toId: 'doraemon_chrono',
            toName: 'Doraemon (Chiến Binh Thời Không)',
            requirement: 'Chuỗi thắng 4 trận + 800 vàng',
            type: 'custom',
            rewardText: 'Mở Túi Thần Kỳ – bảo bối tối thượng thức tỉnh'
        },
                'kim_cham_sai': {
            toId: 'kim_cham_chi_ton',
            toName: 'Kim Châm (Chí Tôn Kiếm Tiên)',
            requirement: 'Thắng 5 trận khi có Kim Châm ra trận + chuỗi thắng 3 + Bút Tiên Pháp + Cẩm Nang Câu Cá Vạn Cân + 1800 vàng',
            type: 'custom',
            rewardText: 'Họa Đồ hóa Kiếm Đạo – Chí Tôn thức tỉnh'
        },
        'rudy_mythic': {
            toId: 'rudy_quaerens_magi',
            toName: 'Rudeus (Quaerens Magi)',
            requirement: 'Tốn 1500 vàng để nâng cấp',
            type: 'custom',
            rewardText: 'Mở khóa sức mạnh Ma Đạo Cực Hạn'
        },
        'vergil_mythic': {
            toId: 'vergil_awakened',
            toName: 'Vergil (Sin Devil Trigger)',
            requirement: 'Yamato + 2500 vàng',
            type: 'custom',
            rewardText: 'Thức tỉnh sức mạnh Sin Devil Trigger'
        },
        'pain_tendo': {
            toId: 'pain_final',
            toName: 'Pain (Final)',
            requirement: 'Hắc Côn + True Rinnegan + 1666 vàng',
            type: 'custom',
            rewardText: 'Thức tỉnh hình thái tàn phá cuối cùng'
        },
        'gojfwfeww': {
            toId: 'gojo_teen_awakened',
            toName: 'Gojo Teen (Awakened · Red)',
            requirement: 'Lục Nhãn + Thuật Thức Đảo Nghịch – Hách + 9999 vàng',
            type: 'custom',
            rewardText: 'Lột xác – Hách đỏ thức tỉnh, Đảo Nghịch Cực Chi Phiên'
        },
        'gojo': {
            toId: 'gojo_true_strongest',
            toName: 'Gojo Satoru (True Strongest)',
            requirement: 'Ngục Môn Cương + Lục Nhãn + 2000 vàng',
            type: 'custom',
            rewardText: 'Giải phóng Người Mạnh Nhất tái lâm chiến trường'
        },
        'ichigo_first_zanpakuto': {
            toId: 'ichigo_hollow',
            toName: 'Ichigo (Hollow)',
            requirement: 'Hollow Mask + 7999 vàng',
            type: 'custom',
            rewardText: 'Đeo mặt nạ Hư Hóa – Vasto Lorde thức tỉnh'
        },
        'minato_hokage': {
            toId: 'minato_kcm',
            toName: 'Minato KCM',
            requirement: '4.444 vàng + Naruto (Kurama Link) +3 trở lên + Minato Limit Breaker +5 + Chakra Cửu Vĩ',
            type: 'custom',
            rewardText: 'Hợp nhất Âm Chakra Kurama – Tia Chớp Vàng Hoàng Kim thức tỉnh'
        },
    };
    return evolveMap[charId] || null;
}

function meetsEvolveRequirements(charId) {
    const evo = getEvolveData(charId);
    if (!evo || !unlockedIds.includes(charId)) return false;
    if (unlockedIds.includes(evo.toId)) return false;

    if (evo.type === 'win_streak') {
        const need = evo.requiredWinStreak || 3;
        return winStreak >= need;
    }

    if (charId === 'sung_jin_woo_b_rank_hunter') {
        return (
            (sjwEvolveProgress.cWins || 0) >= 3 &&
            (sjwEvolveProgress.bPveWins || 0) >= 5 &&
            gold >= 2000 &&
            unlockedIds.includes('shadow_monarch')
        );
    }
    if (charId === 'kazuya_uncommon') {
        return winStreak >= 3 &&
            unlockedIds.includes('chizuru_rental') &&
            gold >= 600;
    }
    // ===== THÊM LOGIC CHO RUDY =====
    if (charId === 'doraemon_rng') {
        return winStreak >= 4 && gold >= 800;
    }
    if (charId === 'rudy_mythic') {
        return gold >= 1500;
    }
    if (charId === 'vergil_mythic') {
        return unlockedIds.includes('yamato') && gold >= 2500;
    }
    if (charId === 'pain_tendo') {
        return unlockedIds.includes('hac_con') &&
            unlockedIds.includes('true_rinnegan') &&
            gold >= 1666;
    }
        if (charId === 'kim_cham_sai') {
        return (sjwEvolveProgress.kcWins || 0) >= 5 &&
            winStreak >= 3 &&
            unlockedIds.includes('but_tien_phap') &&
            unlockedIds.includes('cam_nang_cau_ca_van_can') &&
            gold >= 1800;
    }
    if (charId === 'gojfwfeww') {
        return unlockedIds.includes('luc_nhan') &&
            unlockedIds.includes('dao_nghich_hach') &&
            gold >= 9999;
    }
    if (charId === 'gojo') {
        return unlockedIds.includes('nguc_mon_cuong') &&
            unlockedIds.includes('luc_nhan') &&
            gold >= 2000;
    }
    if (charId === 'ichigo_first_zanpakuto') {
        return unlockedIds.includes('hollow_mask') &&
            gold >= 7999;
    }
    if (charId === 'minato_hokage') {
        const minatoLb = typeof lbLevel === 'function' ? lbLevel('minato_hokage') : 1;
        return gold >= 4444 &&
            unlockedIds.includes('naruto_kurama_link') &&
            (dupeCounts['naruto_kurama_link'] || 0) >= 3 &&
            minatoLb >= 5 &&
            unlockedIds.includes('chakra_cuu_vi');
    }
    return false;
}

function canEvolve(charId) {
    return meetsEvolveRequirements(charId);
}

function dmxShowAwakenText(text, duration = 2200, big = true) {
    const flash = document.createElement('div');
    flash.className = 'dmx-awaken-fx';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1700);

    const msg = document.createElement('div');
    msg.innerText = text;
    msg.style.cssText = `
        position: fixed;
        bottom: ${big ? '38%' : '32px'};
        left: 50%;
        transform: translateX(-50%);
        z-index: 99999;
        padding: ${big ? '14px 34px' : '9px 24px'};
        border-radius: 999px;
        font-weight: 900;
        font-size: ${big ? '18px' : '14px'};
        letter-spacing: 0.8px;
        color: #fff;
        background: linear-gradient(90deg, #00132e, #00b7ff, #ffffff, #7a2bff, #ffe600, #00b7ff, #00132e);
        background-size: 300% 100%;
        border: 1px solid rgba(255,255,255,0.7);
        box-shadow: 0 0 ${big ? '48px' : '28px'} rgba(0,190,255,0.85),
                    0 0 ${big ? '90px' : '50px'} rgba(122,43,255,0.55),
                    inset 0 0 14px rgba(255,255,255,0.35);
        text-shadow: 0 0 8px #000, 0 0 18px #fff, 0 0 30px #00e5ff;
        white-space: nowrap;
        pointer-events: none;
        animation: dmx-msg-pop ${duration}ms ease-out forwards, dmx-msg-shine 1.6s linear infinite;
    `;
    const host = document.getElementById('battle-title');
    (host && host.offsetParent !== null ? host : document.body).appendChild(msg);
    setTimeout(() => msg.remove(), duration);
}

function kcxShowAwakenText(text, duration = 2800, big = true) {
    if (big) {
        const flash = document.createElement('div');
        flash.className = 'kcx-awaken-fx';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 1900);
    }
    const msg = document.createElement('div');
    msg.innerText = text;
    msg.style.cssText = `
        position: fixed; bottom: ${big ? '38%' : '90px'}; left: 50%; transform: translateX(-50%);
        z-index: 99999; padding: ${big ? '14px 34px' : '9px 24px'}; border-radius: 999px;
        font-weight: 900; font-size: ${big ? '18px' : '14px'}; letter-spacing: 0.8px; color: #fff;
        background: linear-gradient(90deg, #1a1200, #ffb300, #fff8c4, #ffffff, #7df9ff, #ffd54f, #1a1200);
        background-size: 300% 100%; border: 1px solid rgba(255,255,255,0.85);
        box-shadow: 0 0 ${big ? '48px' : '26px'} rgba(255,213,79,0.9), 0 0 ${big ? '90px' : '46px'} rgba(125,249,255,0.6), inset 0 0 14px rgba(255,255,255,0.45);
        text-shadow: 0 0 8px #000, 0 0 18px #fff, 0 0 30px #ffb300;
        white-space: nowrap; pointer-events: none;
        animation: kcx-msg-pop ${duration}ms ease-out forwards, kcx-msg-shine 1.6s linear infinite;
    `;
    const host = document.getElementById('battle-title');
    (host && host.offsetParent !== null ? host : document.body).appendChild(msg);
    setTimeout(() => msg.remove(), duration);
}
function kzShowAwakenText(text, duration = 2600, big = true) {
    if (big) {
        const flash = document.createElement('div');
        flash.className = 'kz-awaken-fx';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 1900);
    }
    const msg = document.createElement('div');
    msg.innerText = text;
    msg.style.cssText = `
        position: fixed; bottom: ${big ? '38%' : '90px'}; left: 50%; transform: translateX(-50%);
        z-index: 99999; padding: ${big ? '14px 34px' : '9px 24px'}; border-radius: 999px;
        font-weight: 900; font-size: ${big ? '18px' : '14px'}; letter-spacing: 0.8px; color: #fff;
        background: linear-gradient(90deg, #3a0010, #ff1744, #ffd54f, #ffffff, #00e5ff, #ff4081, #3a0010);
        background-size: 300% 100%; border: 1px solid rgba(255,255,255,0.8);
        box-shadow: 0 0 ${big ? '48px' : '26px'} rgba(255,64,129,0.85), 0 0 ${big ? '90px' : '46px'} rgba(255,213,79,0.6), inset 0 0 14px rgba(255,255,255,0.4);
        text-shadow: 0 0 8px #000, 0 0 18px #fff, 0 0 30px #ff4081;
        white-space: nowrap; pointer-events: none;
        animation: kz-msg-pop ${duration}ms ease-out forwards, kz-msg-shine 1.6s linear infinite;
    `;
    const host = document.getElementById('battle-title');
    (host && host.offsetParent !== null ? host : document.body).appendChild(msg);
    setTimeout(() => msg.remove(), duration);
}

function evolveCharacter(fromId) {
    const evo = getEvolveData(fromId);
    if (!evo) return alert("Nhân vật này không có nhánh tiến hóa.");
    if (!unlockedIds.includes(fromId)) return alert("Bạn chưa sở hữu bản gốc để tiến hóa.");
    if (unlockedIds.includes(evo.toId)) return alert("Nhánh tiến hóa này đã được mở rồi.");

    if (evo.type === 'win_streak') {
        const need = evo.requiredWinStreak || 3;
        if (winStreak < need) return alert(`Cần chuỗi ${need} thắng liên tiếp để tiến hóa.`);
    } else if (fromId === 'sung_jin_woo_b_rank_hunter') {
        if ((sjwEvolveProgress.cWins || 0) < 3) return alert("Cần dùng C-Rank thắng ít nhất 3 trận.");
        if ((sjwEvolveProgress.bPveWins || 0) < 5) return alert("Cần dùng B-Rank thắng 5 trận liên tiếp ở PvE.");
        if (gold < 2000) return alert("Cần 2000 vàng để tiến hóa.");
        if (!unlockedIds.includes('shadow_monarch')) return alert("Bạn cần quay ra Shadow Monarch trước.");
        gold -= 2000;

    } else if (fromId === 'rudy_mythic') {
        if (gold < 1500) return alert("Cần 1500 vàng để nâng cấp Rudy.");
        gold -= 1500;

    } else if (fromId === 'pain_tendo') {
        if (!unlockedIds.includes('hac_con')) return alert("Bạn cần roll ra Hắc Côn trước.");
        if (!unlockedIds.includes('true_rinnegan')) return alert("Bạn cần roll ra True Rinnegan trước.");
        if (gold < 1666) return alert("Cần 1666 vàng để thức tỉnh Pain Final.");
        gold -= 1666;
    } else if (fromId === 'kim_cham_sai') {
        if ((sjwEvolveProgress.kcWins || 0) < 5) return alert("Cần thắng 5 trận khi có Kim Châm ra trận để ngộ Kiếm Đạo.");
        if (winStreak < 3) return alert("Cần chuỗi 3 thắng liên tiếp để Kiếm Tâm vững vàng.");
        if (!unlockedIds.includes('but_tien_phap')) return alert("Bạn cần sở hữu Bút Tiên Pháp để vẽ nên Kiếm Đạo.");
        if (!unlockedIds.includes('cam_nang_cau_ca_van_can')) return alert("Bạn cần sở hữu Cẩm Nang Câu Cá Vạn Cân để câu vạn kiếm.");
        if (gold < 1800) return alert("Cần 1800 vàng để thức tỉnh Chí Tôn Kiếm Tiên.");
        gold -= 1800;
    } else if (fromId === 'vergil_mythic') {
        if (!unlockedIds.includes('yamato')) return alert("Bạn cần sở hữu Yamato để thức tỉnh.");
        if (gold < 2500) return alert("Cần 2500 vàng để thức tỉnh.");
        gold -= 2500;
    } else if (fromId === 'gojfwfeww') {
        if (!unlockedIds.includes('luc_nhan')) return alert("Bạn cần roll ra Lục Nhãn trước.");
        if (!unlockedIds.includes('dao_nghich_hach')) return alert("Bạn cần roll ra Thuật Thức Đảo Nghịch – Hách trước.");
        if (gold < 9999) return alert("Cần 9999 vàng để thức tỉnh Gojo Teen.");
        gold -= 9999;
    } else if (fromId === 'ichigo_first_zanpakuto') {
        if (!unlockedIds.includes('hollow_mask')) return alert("Bạn cần roll ra Hollow Mask trước.");
        if (gold < 7999) return alert("Cần 7999 vàng để thức tỉnh Ichigo (Hollow).");
        gold -= 7999;
    } else if (fromId === 'minato_hokage') {
        const minatoLb = typeof lbLevel === 'function' ? lbLevel('minato_hokage') : 1;
        if (!unlockedIds.includes('chakra_cuu_vi')) return alert("Bạn cần roll ra item Chakra Cửu Vĩ trước.");
        if (!unlockedIds.includes('naruto_kurama_link') || (dupeCounts['naruto_kurama_link'] || 0) < 3) {
            return alert("Bạn cần sở hữu Naruto (Kurama Link) +3 trở lên.");
        }
        if (minatoLb < 5) return alert("Minato Namikaze cần đạt Limit Breaker +5 trở lên.");
        if (gold < 4444) return alert("Cần 4.444 vàng để thức tỉnh Minato KCM.");
        gold -= 4444;
    } else if (fromId === 'gojo') {
        if (!unlockedIds.includes('nguc_mon_cuong')) return alert("Bạn cần roll ra Ngục Môn Cương trước.");
        if (!unlockedIds.includes('luc_nhan')) return alert("Bạn cần roll ra Lục Nhãn trước.");
        if (gold < 2000) return alert("Cần 2000 vàng để giải phóng");
        gold -= 2000;

        // Hiệu ứng giải phóng
        const fx = document.createElement('div');
        fx.style.cssText = `
        position:fixed; inset:0; z-index:99998; pointer-events:none;
        background: radial-gradient(circle, rgba(80,160,255,0.35) 0%, rgba(10,30,80,0.6) 50%, transparent 80%);
        animation: gts-liberation-flash 1.4s ease-out forwards;
    `;
        const styleTag = document.createElement('style');
        styleTag.textContent = `@keyframes gts-liberation-flash {
        0%   { opacity:0; transform:scale(0.5); }
        30%  { opacity:1; transform:scale(1.2); }
        70%  { opacity:0.8; }
        100% { opacity:0; transform:scale(1.5); }
    }`;
        document.head.appendChild(styleTag);
        document.body.appendChild(fx);
        setTimeout(() => {
            fx.remove();
            styleTag.remove();
        }, 1600);
    } else if (fromId === 'kazuya_uncommon') {
        if (winStreak < 3) return alert("Cần chuỗi 3 thắng liên tiếp để Kazuya dám nói thật.");
        if (!unlockedIds.includes('chizuru_rental')) return alert("Bạn cần sở hữu Chizuru Mizuhara – người khiến Kazuya thay đổi.");
        if (gold < 600) return alert("Cần 600 vàng để thức tỉnh Kazuya.");
        gold -= 600;
    } else if (fromId === 'doraemon_rng') {
        if (winStreak < 4) return alert("Cần chuỗi 4 thắng liên tiếp để mở Túi Thần Kỳ.");
        if (gold < 800) return alert("Cần 800 vàng để thức tỉnh Doraemon.");
        gold -= 800;
    } else {
        return alert("Nhân vật này chưa có điều kiện tiến hóa hợp lệ.");
    }

    unlockedIds.push(evo.toId);
    playerTeam = playerTeam
        .map(ch => ch.id === fromId ? rarities.find(r => r.id === evo.toId) : ch)
        .filter(Boolean);

    save();
    updateUI();
    renderTeamManagement();
    updateBestTeam();

    if (evo.toId === 'pain_final') {
        const fx = document.createElement('div');
        fx.className = 'pain-final-awaken-fx';
        document.body.appendChild(fx);
        setTimeout(() => fx.remove(), 1500);
    }

    if (evo.toId === 'kazuya_sincere_hero') {
        kzShowAwakenText("💖 KHÔNG CÒN NÓI DỐI – KAZUYA THỨC TỈNH!! 💖");
    }
    if (evo.toId === 'kim_cham_chi_ton') {
        kcxShowAwakenText("⚔️ HỌA ĐỒ HÓA KIẾM – CHÍ TÔN KIẾM TIÊN THỨC TỈNH!! ⚔️");
    }

    if (evo.toId === 'gojo_teen_awakened') {
        if (typeof gawAwaken === 'function') gawAwaken("🔴 HÁCH – ĐẢO NGHỊCH! GOJO TEEN THỨC TỈNH!! 🔴");
        // làm mới bảng Kỹ năng đang mở để nút tiến hóa tắt ngay; bỏ alert chặn để hiệu ứng lột xác chạy trọn vẹn
        const pm = document.getElementById('passive-modal');
        if (pm && pm.style.display === 'flex' && typeof showPassive === 'function') showPassive(fromId);
        return;
    }

    if (evo.toId === 'ichigo_hollow') {
        if (typeof ihwAwaken === 'function') ihwAwaken("🩸 HOLLOW MASK VỠ TAN – ICHIGO (HOLLOW) THỨC TỈNH!! 🩸");
        const pm = document.getElementById('passive-modal');
        if (pm && pm.style.display === 'flex' && typeof showPassive === 'function') showPassive(fromId);
        return;
    }

    if (evo.toId === 'minato_kcm') {
        if (typeof mkcAwaken === 'function') mkcAwaken("⚡ KURAMA LINK MODE – MINATO KCM THỨC TỈNH!! 🦊");
        const pm = document.getElementById('passive-modal');
        if (pm && pm.style.display === 'flex' && typeof showPassive === 'function') showPassive(fromId);
        return;
    }

    if (evo.toId === 'doraemon_chrono') {
        dmxShowAwakenText("⚡ TÚI THẦN KỲ MỞ KHÓA – DORAEMON THỨC TỈNH!! ⚡");
    }

    alert(`✨ ${evo.toName} đã thức tỉnh!`);
}

// --- LOGIC RANK ---
function getRankInfo(stars) {
    if (stars < 9) return {
        name: "Dũng Sĩ " + (Math.floor(stars / 3) + 1),
        class: ""
    };
    if (stars < 18) return {
        name: "Kỵ Sĩ " + (Math.floor((stars - 9) / 3) + 1),
        class: ""
    };
    if (stars < 27) return {
        name: "Tinh Anh " + (Math.floor((stars - 18) / 3) + 1),
        class: ""
    };

    let highStars = stars - 26;
    if (highStars <= 10) return {
        name: `Quán Quân ${highStars}★`,
        class: "rank-glow-quan-quan"
    };
    if (highStars <= 25) return {
        name: `Tiểu Bá Vương ${highStars}★`,
        class: "rank-glow-quan-quan"
    };
    return {
        name: `Bá Vương ${highStars}★`,
        class: "rank-glow-ba-vuong"
    };
}

function updateRankUI() {
    const info = getRankInfo(rankStars);
    document.getElementById('rank-name').className = info.class;
    document.getElementById('rank-name').innerText = info.name;
    document.getElementById('rank-stars').innerText = `Chuỗi thắng: ${winStreak}`;

    // Nhận Ryu tự động
    if (rankStars >= 27 && !unlockedIds.includes('ryu_exclusive')) {
        unlockedIds.push('ryu_exclusive');
        save();
        alert("🎉 HUYỀN THOẠI XUẤT HIỆN! Bạn đã đạt hạng Quán Quân và nhận được võ sĩ độc quyền RYU!");
    }
}
// Hàm xử lý một lần roll (trả về object nhân vật)
function doRoll() {
    // Áp dụng buff Luck nếu có
    let lk = potions.luck.active ? 1.5 : 1;
    let total = rarities.reduce((sum, r) => sum + (r.exclusive ? 0 : Math.floor(r.chance * lk)), 0);
    let rand = Math.random() * total;

    for (let item of rarities) {
        if (item.exclusive) continue; // nhân vật exclusive chỉ đổi bằng Danh Dự Vàng, không gacha
        rand -= Math.floor(item.chance * lk);
        if (rand <= 0) {
            // Nếu đã sở hữu -> dupe
            if (unlockedIds.includes(item.id)) {
                dupeCounts[item.id] = (dupeCounts[item.id] || 0) + 1;
            } else {
                unlockedIds.push(item.id);
            }
            rollCount++;
            return item;
        }
    }
    // Fallback (trường hợp hiếm)
    return rarities[0];
}
// --- HỆ THỐNG GACHA ---
function roll(times) {
    let cost = times === 1 ? 36 : 350;
    if (gold < cost) return alert("Không đủ vàng!");
    gold -= cost;

    // Hàm xử lý kết quả roll và hiển thị
    const processRollResult = () => {
        if (times === 1) {
            let res = doRoll();
            document.getElementById('display-content').innerHTML =
                `<div class="item-display" style="transform:scale(1.5); margin-bottom:15px">${res.content}</div><div class="${res.class}">${res.name}</div>`;
        } else {
            const grid = document.getElementById('grid-results');
            grid.innerHTML = "";
            for (let i = 0; i < 10; i++) {
                let res = doRoll();
                grid.innerHTML += `<div class="card" style="display:flex; flex-direction:column; align-items:center">${res.content}<div class="${res.class}" style="font-size:9px; margin-top:5px">${res.name}</div></div>`;
            }
            document.getElementById('modal-x10').style.display = 'flex';
        }
        if (typeof honorOnGacha === 'function') honorOnGacha(); // 20% rương tặng kèm
        updateUI();
        save();
    };

    // Nếu cutscene bật, chạy cutscene rồi mới roll, ngược lại roll luôn
    if (cutsceneEnabled) {
        const cutsceneType = times === 1 ? 'star' : 'axe';
        showCutscene(cutsceneType, processRollResult);
    } else {
        processRollResult();
    }
}

// --- LOGIC ĐÁ QUIRK ---
function openQuirkModal() {
    document.getElementById('quirk-modal').style.display = 'flex';
    document.getElementById('quirk-gold').innerText = gold;
    renderQuirkInventory();
}

function rollQuirk(times) {
    const cost = (times === 10) ? 1350 : 150 * times;
    if (gold < cost) return alert("Bạn không đủ vàng!");

    gold -= cost;
    document.getElementById('quirk-gold').innerText = gold;
    updateUI();

    const resultsArea = document.getElementById('quirk-results');
    resultsArea.innerHTML = "";

    for (let i = 0; i < times; i++) {
        const typeRoll = Math.random();
        const type = typeRoll < 0.40 ? 'atk' : (typeRoll < 0.80 ? 'hp' : 'shield');
        let rand = Math.random();
        let tierObj = (rand < 0.05) ? quirkTiers[2] : ((rand < 0.40) ? quirkTiers[1] : quirkTiers[0]);

        const newStone = {
            id: Date.now() + Math.random(),
            type: type,
            tier: tierObj.tier,
            bonus: tierObj.bonus
        };
        quirkInventory.push(newStone);
        const statLabel = type === 'atk' ? 'Công' : (type === 'hp' ? 'HP' : 'Khiên');
        resultsArea.innerHTML += `<div class="stone stone-${type}-${tierObj.tier}" title="+${(tierObj.bonus * 100).toFixed(1)}% ${statLabel}">${tierObj.tier}</div>`;
    }
    save();
    renderQuirkInventory();
}

function renderQuirkInventory() {
    const grid = document.getElementById('quirk-inv-grid');
    grid.innerHTML = quirkInventory.map(s => {
        const statLabel = s.type === 'atk' ? 'Công' : (s.type === 'hp' ? 'HP' : 'Khiên');
        return `<div class="stone stone-${s.type}-${s.tier}" title="+${(s.bonus * 100).toFixed(1)}% ${statLabel}" onclick="useStone('${s.id}')">${s.tier}</div>`;
    }).join('');
}

function useStone(stoneId) {
    if (unlockedIds.length === 0) return alert("Bạn chưa sở hữu nhân vật nào để lắp đá!");

    // Lấy danh sách tướng đã có
    let ownedChars = rarities.filter(r => unlockedIds.includes(r.id));
    let names = ownedChars.map((c, i) => `${i + 1}. ${c.name} ${equippedQuirks[c.id] ? '(Đang lắp đá)' : ''}`).join("\n");

    let choice = prompt(`Nhập SỐ THỨ TỰ nhân vật muốn lắp đá:\n${names}`);
    if (!choice) return;

    let idx = parseInt(choice) - 1;
    if (ownedChars[idx]) {
        const charId = ownedChars[idx].id;
        const stoneIdx = quirkInventory.findIndex(s => s.id == stoneId);
        const stone = quirkInventory[stoneIdx];

        // Nếu tướng đang có đá, cất đá cũ vào kho
        if (equippedQuirks[charId]) {
            quirkInventory.push(equippedQuirks[charId]);
        }

        // Lắp đá mới
        equippedQuirks[charId] = stone;
        quirkInventory.splice(stoneIdx, 1); // Xóa khỏi kho

        alert(`Thành công! Lắp đá cấp ${stone.tier} cho ${ownedChars[idx].name}.`);
        save();
        renderQuirkInventory();
        updateBestTeam();
    } else {
        alert("Số thứ tự không hợp lệ!");
    }
}

function openDex() {
    const grid = document.getElementById('dex-grid');
    const _dexHtml = [];
    rarities.forEach(item => {
        const isUnlocked = unlockedIds.includes(item.id);
        const evo = getEvolveData(item.id);
        const hasQuirk = equippedQuirks[item.id];

        let content = isUnlocked ? item.content : '<div class="char-avatar">?</div>';
        if (isUnlocked && hasQuirk) {
            content += `<div class="quirk-badge stone-${hasQuirk.type}-${hasQuirk.tier}">${hasQuirk.tier}</div>`;
        }

        let badge = "";
        if (isUnlocked && evo) {
            badge = `<div class="dex-badge evolve">${canEvolve(item.id) ? 'Evolve Ready' : ' ' + (evo.toName || '')}</div>`;
        }

        const nameText = isUnlocked ? item.name : '???';
        const noteText = isUnlocked && item.type === 'item' ?
            'Vật phẩm tiến hóa hiếm' :
            (isUnlocked && evo ?
                `Tiến hóa: ${evo.requirement}${canEvolve(item.id) ? ' • Có thể tiến hóa ngay' : ''}` :
                '');

        _dexHtml.push(`<div class="card dex-item ${isUnlocked ? 'unlocked' : ''}" ${isUnlocked && typeof lbAttr === 'function' ? lbAttr(item.id) : ''} 
            onclick="${isUnlocked ? `showPassive('${item.id}')` : ''}"
            style="display:flex; flex-direction:column; align-items:center; padding-top:10px; cursor: ${isUnlocked ? 'pointer' : 'default'}">
            ${getDupeBadgeHTML(item.id)} ${badge}
            ${content}
            <div class="dex-name">${nameText}</div>
            ${noteText ? `<div class="dex-evolve-note">${noteText}</div>` : ''}
        ${isUnlocked ? `${typeof lbAura === 'function' ? lbAura(item.id) : ''}` : ''}
        </div>`);
    });
    grid.innerHTML = _dexHtml.join('');
    document.getElementById('dex-stats').innerText = `Tiến độ: ${unlockedIds.length}/${rarities.length}`;
    document.getElementById('modal-dex').style.display = 'flex';
}

function getDupeBadgeHTML(charId) {
    const count = dupeCounts[charId] || 0;
    if (count === 0) return "";

    if (count >= 1 && count <= 4) {
        return `<div class="dupe-badge dupe-bronze">+${count}</div>`;
    } else if (count >= 5 && count <= 7) {
        return `<div class="dupe-badge dupe-silver">+${count}</div>`;
    } else if (count >= 8 && count <= 12) {
        return `<div class="dupe-badge dupe-gold">+${count}</div>`;
    } else if (count === 13) {
        return `<div class="dupe-badge dupe-rainbow" title="MAX BẬC (+13%)">✨</div>`;
    }
    return "";
}
// Hiển thị top 3 nhân vật mạnh nhất (dựa trên tổng ATK + HP, có tính đá quirk)
function updateBestTeam() {
    let owned = rarities
        .filter(i => unlockedIds.includes(i.id) && i.type !== 'item')
        .map(c => {
            const q = equippedQuirks[c.id];
            const atkBonus = (q?.type === 'atk') ? (1 + q.bonus) : 1;
            const hpBonus = (q?.type === 'hp') ? (1 + q.bonus) : 1;
            const shieldBonus = (q?.type === 'shield') ? (1 + q.bonus) : 1;

            // Tính hệ số Dupe
            const dupeBonus = 1 + ((dupeCounts[c.id] || 0) * 0.01) + (typeof lbBonus === 'function' ? lbBonus(c.id) : 0);

            const finalAtk = Math.floor(c.atk * dupeBonus * atkBonus) + (typeof affGiftStats === 'function' ? affGiftStats(c.id).atk : 0);
            const finalHp = Math.floor(c.hp * dupeBonus * hpBonus) + (typeof affGiftStats === 'function' ? affGiftStats(c.id).hp : 0);
            const finalShield = Math.floor((c.shield || 0) * dupeBonus * shieldBonus) + (typeof affGiftStats === 'function' ? affGiftStats(c.id).shield : 0);

            const totalPower = finalAtk + finalHp + Math.floor(finalShield * 0.9);
            return {
                ...c,
                finalAtk,
                finalHp,
                totalPower
            };
        })
        .sort((a, b) => b.totalPower - a.totalPower) // Sắp xếp theo tổng sức mạnh
        .slice(0, 3); // Lấy top 3

    const teamList = document.getElementById('team-list');
    if (!teamList) return;

    if (owned.length === 0) {
        teamList.innerHTML = '<div style="color:#666; padding:10px;">Chưa có nhân vật</div>';
        return;
    }

    teamList.innerHTML = owned.map(i => {
        const qBadge = equippedQuirks[i.id] ?
            `<div class="quirk-badge stone-${equippedQuirks[i.id].type}-${equippedQuirks[i.id].tier}">${equippedQuirks[i.id].tier}</div>` :
            '';
        return `
            <div ${typeof lbAttr === 'function' ? lbAttr(i.id) : ''} style="background:#222; padding:5px; border-radius:8px; border:1px solid #444; display:flex; flex-direction:column; align-items:center; position:relative;">
                ${qBadge}
                ${i.content}
                <small class="${i.class}" style="margin-top:4px">${i.totalPower}⚡</small>
                ${typeof lbAura === 'function' ? lbAura(i.id) : ''}
            </div>`;
    }).join('');
}

function openFormation() {
    document.getElementById('modal-formation').style.display = 'flex';
    updateBestTeam();
}

function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
}

function drop(ev) {
    ev.preventDefault();
    var data = ev.dataTransfer.getData("text");
    if (ev.target.classList.contains('grid-slot')) {
        if (ev.target.children.length > 0) return;
        if (document.getElementById(data).parentElement.id === 'char-inventory') {
            let currentInTeam = document.querySelectorAll('.grid-slot .drag-char').length;
            if (currentInTeam >= maxTeamSize) return alert(`Cấp ${level} chỉ cho phép tối đa ${maxTeamSize} tướng ra trận!`);
        }
        ev.target.appendChild(document.getElementById(data));
    } else if (ev.target.id === 'char-inventory') {
        ev.target.appendChild(document.getElementById(data));
    }
}

function unequipStone(idx) {
    const char = playerTeam[idx];
    if (char && char.quirk) {
        // 1. Đưa viên đá quay trở lại kho đồ
        quirkInventory.push(char.quirk);

        // 2. Xóa thuộc tính quirk của nhân vật (đặt về null)
        const stoneName = char.quirk.tier; // Lấy thông tin cấp độ để thông báo
        char.quirk = null;

        alert(`Đã tháo đá cấp ${stoneName} từ ${char.name} và trả về kho!`);

        // 3. Cập nhật lại giao diện kho đồ và thông số nhân vật
        renderQuirkInventory();
        updateUI();
    } else {
        alert("Nhân vật này hiện không đeo đá.");
    }
}

function autoDeploy() {
    let inv = document.getElementById('char-inventory');
    document.querySelectorAll('.grid-slot .drag-char').forEach(el => inv.appendChild(el));
    let owned = rarities.filter(i => unlockedIds.includes(i.id) && i.type !== 'item').map(c => {
        let q = equippedQuirks[c.id];
        let fAtk = Math.floor(c.atk * (q?.type === 'atk' ? (1 + q.bonus) : 1));
        let fHp = Math.floor(c.hp * (q?.type === 'hp' ? (1 + q.bonus) : 1));
        return {
            ...c,
            totalStat: fAtk + fHp
        };
    }).sort((a, b) => b.totalStat - a.totalStat).slice(0, maxTeamSize);

    let slots = document.querySelectorAll('.grid-slot');
    owned.forEach((char, idx) => {
        let domEl = document.getElementById('drag_' + char.id);
        if (domEl) slots[idx].appendChild(domEl);
    });
}

// --- LOGIC CHIẾN ĐẤU (CÓ TÍNH CHỈ SỐ QUIRK) ---
// Tách riêng hệ số HP và ATK (Đã Nerf để đội hình Epic/Legendary có cửa thắng)
function getRankMultiplier(stars) {
    if (stars < 9) return {
        hp: 1.1,
        atk: 1.05
    }; // Dũng Sĩ
    if (stars < 18) return {
        hp: 1.5,
        atk: 1.15
    }; // Kỵ Sĩ
    if (stars < 27) return {
        hp: 2.0,
        atk: 1.3
    }; // Tinh Anh
    if (stars < 37) return {
        hp: 3.0,
        atk: 1.5
    }; // Quán Quân - (Cũ là 4.5 HP / 1.8 ATK)
    if (stars < 52) return {
        hp: 5.0,
        atk: 1.8
    }; // Tiểu Bá Vương - (Cũ là 8.0 HP / 2.2 ATK)
    return {
        hp: 8.0,
        atk: 2.2
    }; // Bá Vương - (Cũ là 15.0 HP / 2.8 ATK)
}
// Thêm biến global để quản lý vòng lặp trận đấu, tránh bị đè (chống lag)
// ===== COMBAT LOG + MVP =====