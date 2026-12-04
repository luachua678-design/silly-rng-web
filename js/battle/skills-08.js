/* =====================================================================
   Kỹ năng chiến đấu — phần 08/12 (tách tự động từ 04-battle-engine.js, giữ nguyên logic)
   Nhân vật: dio_vampire_part1, todoroki_mythic, eren_s2, kakuzu_akatsuki, kabuto_sage, luffy_gear5, sanji_pre_ts, nezuko_kamado, luffy_g4_snakeman, deku_mythic, rock_lee_war4, inosuke_mythic, chara_undertale, vegeta_base_mythic, hoshino_ai, madara_edo_tensei, villain_perfect_cell, mikasa_mythic
   Mỗi khối = 1 hàm nhận ngữ cảnh trận S (p, target, aliveE, aliveP, dMult, now, ...).
   Thứ tự đăng ký = thứ tự thực thi gốc. Xem js/battle/00-registry.js.
   ===================================================================== */

BattleSkills.add(3, "dio_vampire_part1", function (S) {
    const { now, target } = S;
    if (S.p.id === 'dio_vampire_part1' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isUltimate = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% HP kích hoạt tuyệt sát
                            const dioEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .dio-p1-container`);

                            // 1. Reset và Kích hoạt CSS Animation
                            if (dioEl) {
                                dioEl.classList.remove('dio-active-freeze', 'dio-active-laser');
                                void dioEl.offsetWidth; // Force reflow
                                dioEl.classList.add(isUltimate ? 'dio-active-laser' : 'dio-active-freeze');
                                setTimeout(() => {
                                    if (dioEl) dioEl.classList.remove('dio-active-freeze', 'dio-active-laser');
                                }, isUltimate ? 2500 : 1200);
                            }

                            if (isUltimate) {
                                // === TUYỆT KỸ: SPACE RIPPER STINGY EYES ===
                                // Delay sát thương để khớp lúc tia laser vọt ra từ mắt (khoảng 1.2s - 45% keyframe)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Kiểm tra xem Dio còn sống không

                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Xuyên thủng và xóa bỏ hoàn toàn Khiên
                                            let dmg = Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK Sát thương chuẩn AoE
                                            enemy.currentHp -= Math.max(1, dmg);
                                            enemy.stunnedUntil = now + 1500; // Xung kích làm choáng 1.5s
                                        }
                                    });

                                    // Đặc tính Ma Cà Rồng: Tự hồi phục 35% HP tối đa
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.35));

                                    // Hiệu ứng Text UI Bùng Nổ
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🩸 WRYYYYY!! SPACE RIPPER STINGY EYES!! 💥";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8b0000, #ff0055, #8b0000, #111);
                    color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 80px #8b0000; z-index: 99999;
                    text-shadow: 0 0 10px #000; border: 2px solid #ff0055; white-space: nowrap;
                    letter-spacing: 1px; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1200);

                            } else {
                                // === KỸ NĂNG THƯỜNG: KHÍ HÓA BĂNG PHÁP (Vaporizing Freeze) ===
                                if (target) {
                                    let freezeDmg = Math.floor(S.p.atk * S.dMult * 2.6); // 260% ATK

                                    // Trừ khiên
                                    if (target.shield > 0) {
                                        let blocked = Math.min(target.shield, freezeDmg);
                                        target.shield -= blocked;
                                        freezeDmg -= blocked;
                                    }
                                    if (target.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        freezeDmg = Math.floor(freezeDmg * (1 - calcShieldReduction(target.shieldStat)));
                                    }

                                    target.currentHp -= Math.max(1, freezeDmg);
                                    target.stunnedUntil = now + 1200; // Đóng băng (Choáng 1.2s)

                                    // Gieo hàn khí (Sử dụng hệ thống burn để rút máu)
                                    if (!target.burns) target.burns = [];
                                    target.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                }

                                // Hút sinh lực: Hồi 15% HP
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // Hiệu ứng Text UI
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "❄️ VÔ ÍCH VÔ ÍCH! KHÍ HÓA BĂNG PHÁP! ❄️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #001133, #00ffff, #001133);
                color: #000; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00ffff; z-index: 99999;
                text-shadow: 0 0 5px #fff; border: 1px solid #00ffff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "todoroki_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'todoroki_mythic' && Math.random() < 0.22 && S.aliveE.length > 0) {

                            // 1. Kích hoạt hoạt ảnh CSS
                            const todoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .todoroki-mythic-container`);
                            if (todoEl) {
                                todoEl.classList.remove('todo-active-skill');
                                void todoEl.offsetWidth; // Force reflow
                                todoEl.classList.add('todo-active-skill');
                                setTimeout(() => {
                                    if (todoEl) todoEl.classList.remove('todo-active-skill');
                                }, 2500); // Khớp với thời gian animation (1.8s + 0.5s delay)
                            }

                            // 2. Kiểm tra Synergy Lớp A
                            let hasClassA = S.aliveP.some(ally =>
                                (ally.id.includes('deku') || ally.id.includes('bakugo')) && ally.currentHp > 0
                            );
                            let fireDmgMult = hasClassA ? 3.8 : 2.5;

                            // 3. Xử lý phần BĂNG (Lên mục tiêu chính)
                            if (target) {
                                target.stunnedUntil = now + 2000; // Đóng băng 2s
                            }

                            // Tự tạo Khiên Băng bảo vệ bản thân (20% HP)
                            S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                            // 4. Xử lý phần LỬA (Sát thương diện rộng sau lớp băng)
                            // Dùng setTimeout để damage nổ khớp với animation (0.5s delay của lửa)
                            setTimeout(() => {
                                const currentAliveE = S.aliveE.filter(e => e.currentHp > 0);
                                currentAliveE.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * fireDmgMult);

                                    // Cơ chế trừ khiên
                                    if (enemy.shield > 0) {
                                        let blocked = Math.min(enemy.shield, dmg);
                                        enemy.shield -= blocked;
                                        dmg -= blocked;
                                    }
                                    if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                    }

                                    enemy.currentHp -= Math.max(1, dmg);

                                    // Thiêu đốt 3s
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.12),
                                        remaining: 3
                                    });
                                });
                            }, 500); // Delay khớp với CSS

                            // 5. Hiệu ứng Text UI bùng nổ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hasClassA ? "🔥 PHÓNG LÃNH TỎA NHIỆT!! (PLUS ULTRA) ❄️" : "❄️ ĐÓNG BĂNG... VÀ THIÊU RỤI!! 🔥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #00d4ff, #ffffff, #ff4500, #8b0000);
            color: #000; padding: 12px 32px; border-radius: 12px; font-weight: 900;
            font-size: 16px; box-shadow: -20px 0 40px rgba(0,212,255,0.7), 20px 0 40px rgba(255,69,0,0.7); 
            z-index: 99999; text-shadow: 0 0 8px #fff; border: 2px solid #fff; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2300);
                            }
                        }
});

BattleSkills.add(3, "eren_s2", function (S) {
    const { now } = S;
    if (S.p.id === 'eren_s2' && Math.random() < 0.25) {
                            // 1. Kích hoạt Animation CSS hoành tráng
                            const erenEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .eren-s2-container`);
                            if (erenEl) {
                                erenEl.classList.remove('eren-active');
                                void erenEl.offsetWidth; // Reflow
                                erenEl.classList.add('eren-active');
                                setTimeout(() => {
                                    if (erenEl) erenEl.classList.remove('eren-active');
                                }, 1500);
                            }

                            // 2. Tìm Mikasa để lấy Synergy
                            let mikasaInTeam = S.aliveP.find(ally => ally.id === 'mikasa_mythic' && ally.currentHp > 0);
                            let dmgMult = mikasaInTeam ? 4.5 : 3.0; // Sát thương khủng khi có Mikasa

                            // 3. Tự cắn tay hồi phục (20% HP tối đa)
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));

                            // 4. Sát thương AoE Tiếng gầm Tọa Độ + Làm choáng
                            S.aliveE.forEach(enemy => {
                                let dmg = Math.floor(S.p.atk * S.dMult * dmgMult);

                                if (enemy.shield > 0) {
                                    let blocked = Math.min(enemy.shield, dmg);
                                    enemy.shield -= blocked;
                                    dmg -= blocked;
                                }
                                if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                                }

                                enemy.currentHp -= Math.max(1, dmg);
                                enemy.stunnedUntil = now + 1500; // Choáng 1.5s
                            });

                            // 5. Nếu có Mikasa, bọc khiên Cốt Hóa bảo vệ
                            if (mikasaInTeam) {
                                mikasaInTeam.shield = (mikasaInTeam.shield || 0) + Math.floor(S.p.maxHp * 0.35);
                            }

                            // 6. Hiệu ứng UI Text rực rỡ
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = mikasaInTeam ? "🧣 TÔI SẼ QUÀNG NÓ CHO CẬU, BAO NHIÊU LẦN CŨNG ĐƯỢC! ⚡" : "⚡ TẤT CẢ CÁC NGƯƠI... CHẾT ĐI!! ⚡";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #111, #ff0000, #ffff00, #ff0000, #111);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 40px #ff0000, 0 0 60px #ffff00; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #ffff00; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 2000);
                            }
                        }
});

BattleSkills.add(3, "kakuzu_akatsuki", function (S) {
    if (S.p.id !== 'kakuzu_akatsuki') return;
    const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout / setter
    const { now } = S;
    p._kzS = S; // ngữ cảnh mới nhất (getter đọc qua closure) — dùng cho callback hồi sinh

    // --- DOM + animation (chỉ hình ảnh; số liệu luôn tính trong JS) ---
    const getEl = () => document.querySelector((S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .kakuzu-container`)
        || document.querySelector(`.fighter[data-id="${p.id}"] .kakuzu-container`);
    const playCls = (cls, dur) => {
        const el = getEl(); if (!el) return;
        if (cls === 'kzx-cast' && el.classList.contains('kzx-revive')) return; // Hồi sinh ưu tiên hơn Ngũ Hành
        clearTimeout(p._kzxAnimT);
        el.classList.remove('kzx-cast', 'kzx-revive');
        void el.offsetWidth; // chạy lại animation
        el.style.setProperty('--kzx-dur', (dur / 1000) + 's');
        el.classList.add(cls);
        p._kzxAnimT = setTimeout(() => el.classList.remove(cls), dur);
    };
    // Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
    const kzxText = (txt, bg, glow, border, fs, bottom, life, color) => {
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (!host) return;
        const msg = document.createElement('div');
        msg.className = 'kzx-txt';
        msg.innerText = txt;
        msg.style.animationDuration = (life / 1000) + 's';
        msg.style.cssText += `
            position:fixed; bottom:${bottom}px; left:50%; transform:translateX(-50%);
            background:${bg}; color:${color || '#fff0ee'}; padding:${fs > 14 ? 11 : 8}px ${fs > 14 ? 30 : 20}px; border-radius:9px; font-weight:900;
            font-size:${fs}px; max-width:92vw; box-sizing:border-box; overflow:hidden; text-overflow:ellipsis; box-shadow:${glow}; text-shadow:0 0 10px #ff2040, 0 0 22px rgba(255,40,70,.8);
            border:2px solid ${border}; z-index:99999; white-space:nowrap; pointer-events:none;`;
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), life);
    };

    // --- Cướp vàng khi hạ gục (chỉ PvE, không chạy ở Guild War/PvP ảo) ---
    const kzLoot = (victim) => {
        if (!victim || victim._kzLooted || victim.currentHp > 0) return;
        victim._kzLooted = true;
        if (p.isEnemy || window.vsPvpMode) return;
        const n = 5 + Math.floor(Math.random() * 6); // 5–10 vàng
        if (typeof gold === 'number') gold += n;
        p._kzLootTotal = (p._kzLootTotal || 0) + n;
        if (window.KakuzuFX) KakuzuFX.loot(S, p, { t: victim, n: n });
    };

    // --- Trái Tim Bất Tử: móc vào currentHp để bắt MỌI nguồn sát thương chí mạng (đòn đánh, skill, thiêu đốt…) ---
    const reviveNow = () => {
        p._kzRevived = true;
        const hp = Math.max(1, Math.floor(p.maxHp * 0.50));
        const sh = Math.floor(p.maxHp * 0.15);
        p.atk = Math.floor(p.atk * 1.20);                 // +20% ATK
        p.shield = (p.shield || 0) + sh;                  // Khiên 15% HP tối đa
        const foes = ((p._kzS && p._kzS.aliveE) || []).filter(e => e && e.currentHp > 0);
        const t = Date.now();
        foes.forEach(e => { e.stunnedUntil = Math.max(e.stunnedUntil || 0, t + 600); }); // Sợi chỉ trói 0.6s
        try {
            playCls('kzx-revive', 2400);
            const el = getEl();
            if (el) setTimeout(() => el.setAttribute('data-kzx-hearts', '3'), 1100); // tim dự phòng đã dùng
            if (window.KakuzuFX) KakuzuFX.revive(p._kzS || S, p, { hp: hp, shield: sh, atkPct: 20, stunned: foes, stunSec: 0.6 });
            kzxText('ĐỊA OÁN NGU・TIM ĐẬP LẠI!',
                'linear-gradient(90deg, #000, #2a0509, #8b0a1e, #ff3a58, #fff0f2, #ff3a58, #8b0a1e, #2a0509, #000)',
                '0 0 36px rgba(255,30,60,.9), 0 0 62px rgba(160,0,20,.6), inset 0 0 12px rgba(255,255,255,.3)',
                '#ff5a78', 14, 35, 2400, '#fff0f2');
        } catch (e) { /* hiệu ứng lỗi không được phá trận */ }
        return hp;
    };
    if (!p._kzHooked) {
        p._kzHooked = true;
        let _hp = p.currentHp;
        try {
            Object.defineProperty(p, 'currentHp', {
                configurable: true, enumerable: true,
                get() { return _hp; },
                set(v) {
                    if (typeof v === 'number' && v <= 0 && !p._kzRevived && _hp > 0) { _hp = reviveNow(); return; }
                    _hp = v;
                }
            });
        } catch (e) { p._kzHooked = false; }
    }
    // Dự phòng: nếu đã ≤ 0 trước khi móc được thì vẫn hồi sinh ngay (như logic cũ)
    if (p.currentHp <= 0 && !p._kzRevived) {
        const hp = reviveNow();
        try { p.currentHp = hp; } catch (e) { }
    }

    // --- Cướp vàng từ đòn đánh thường vừa hạ gục ---
    if (S.target) kzLoot(S.target);

    // --- KỸ NĂNG: Ngũ Hành Mặt Nạ (20%) – xáo ngẫu nhiên Hỏa/Phong/Lôi lên tối đa 3 kẻ địch ---
    if (p.currentHp > 0 && Math.random() < 0.20 && S.aliveE.length > 0) {
        const kinds = ['fire', 'wind', 'bolt'].sort(() => 0.5 - Math.random());
        const maskTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
        const hits = [];

        maskTargets.forEach((enemy, i) => {
            const kind = kinds[i];
            let dmg = Math.floor(p.atk * S.dMult * 1.8); // 180% ATK mỗi mặt nạ

            if (kind !== 'bolt') {
                // Xử lý Khiên (Lôi xuyên toàn bộ khiên)
                if (enemy.shield > 0) {
                    const blocked = Math.min(enemy.shield, dmg);
                    enemy.shield -= blocked;
                    dmg -= blocked;
                }
                if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                    dmg = Math.floor(dmg * (1 - calcShieldReduction(enemy.shieldStat)));
                }
            }
            dmg = Math.max(1, dmg);
            enemy.currentHp -= dmg;

            // Choáng: Phong dài 0.8s, còn lại 0.5s
            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + (kind === 'wind' ? 800 : 500));

            // Thiêu đốt: Hỏa 14% ATK/tick, còn lại 10% (3 tick)
            if (!enemy.burns) enemy.burns = [];
            enemy.burns.push({ damage: Math.floor(p.atk * S.dMult * (kind === 'fire' ? 0.14 : 0.10)), remaining: 3 });

            hits.push({ t: enemy, d: dmg, el: kind });
        });

        // Hoạt ảnh: class trên thẻ + lớp FX gắn <body>
        playCls('kzx-cast', 2000);
        if (window.KakuzuFX) KakuzuFX.cast(S, p, { hits: hits });

        kzxText("HỎA・PHONG・LÔI ĐỘN!",
            'linear-gradient(90deg, #000, #3a0a08, #ff3300, #ffb040, #3ee8ff, #ffe840, #ff3300, #3a0a08, #000)',
            '0 0 34px rgba(255,80,30,.9), 0 0 58px rgba(62,232,255,.45), inset 0 0 12px rgba(255,255,255,.35)',
            '#ff8a50', 14, 35, 1900, '#fff6ea');

        // Cướp vàng ở mục tiêu bị skill hạ gục
        hits.forEach(h => kzLoot(h.t));
    }
});

BattleSkills.add(3, "kabuto_sage", function (S) {
    if (S.p.id !== 'kabuto_sage') return;
    const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
    const { pTeam } = S;

    // --- Trạng thái riêng ---
    if (p._snakeScales === undefined) p._snakeScales = 0;

    // --- DOM + animation (chỉ hình ảnh; số liệu luôn tính trong JS) ---
    const getEl = () => document.querySelector((S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .kabuto-sage-container`)
        || document.querySelector(`.fighter[data-id="${p.id}"] .kabuto-sage-container`);
    const setScales = (n) => { const el = getEl(); if (el) el.setAttribute('data-kbx-scales', String(n)); };
    const playCls = (cls, dur) => {
        const el = getEl(); if (!el) return;
        if (cls !== 'kbx-cast' && el.classList.contains('kbx-cast')) return; // Xà Trận ưu tiên hơn Hấp Thụ
        clearTimeout(p._kbxAnimT);
        el.classList.remove('kbx-cast', 'kbx-cast-absorb');
        void el.offsetWidth; // chạy lại animation
        el.style.setProperty('--kbx-dur', (dur / 1000) + 's');
        el.classList.add(cls);
        p._kbxAnimT = setTimeout(() => {
            el.classList.remove(cls);
            if (cls === 'kbx-cast') el.setAttribute('data-kbx-scales', '0');
        }, dur);
    };
    // Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
    const kbxText = (txt, bg, glow, border, fs, bottom, life, color) => {
        let host = document.getElementById('battle-title');
        if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
        if (!host) return;
        const msg = document.createElement('div');
        msg.className = 'kbx-txt';
        msg.innerText = txt;
        msg.style.animationDuration = (life / 1000) + 's';
        msg.style.cssText += `
            position:fixed; bottom:${bottom}px; left:50%; transform:translateX(-50%);
            background:${bg}; color:${color || '#f4ffb0'}; padding:${fs > 14 ? 11 : 8}px ${fs > 14 ? 30 : 20}px; border-radius:9px; font-weight:900;
            font-size:${fs}px; max-width:92vw; box-sizing:border-box; overflow:hidden; text-overflow:ellipsis; box-shadow:${glow}; text-shadow:0 0 10px #b8e020, 0 0 22px rgba(200,250,20,.8);
            border:2px solid ${border}; z-index:99999; white-space:nowrap; pointer-events:none;`;
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), life);
    };

    // --- Edo Tensei: hấp thụ đồng đội đã ngã (check mỗi tick) ---
    let absorbIdx = 0;
    pTeam.forEach(ally => {
        if (ally !== p && ally.currentHp <= 0 && !ally._edoAbsorbedByKabuto) {
            ally._edoAbsorbedByKabuto = true;
            p.atk = Math.floor(p.atk * 1.18); // +18% ATK vĩnh viễn
            const sh = Math.floor(p.maxHp * 0.12);
            p.shield = (p.shield || 0) + sh; // Khiên 12% HP tối đa
            const hp0 = p.currentHp;
            p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.08)); // +8% HP (linh hồn tiếp sức)
            const healed = Math.floor(p.currentHp - hp0);

            playCls('kbx-cast-absorb', 1300);
            if (window.KabutoFX) KabutoFX.absorb(S, p, { ally: ally, atkPct: 18, shield: sh, heal: healed });
            kbxText(`EDO TENSEI・HẤP THỤ ATK +18%`,
                'linear-gradient(90deg, #02201c, #0e5a4c, #5ae8c8, #e8fff8, #5ae8c8, #0e5a4c, #02201c)',
                '0 0 26px rgba(90,232,200,.85), 0 0 48px rgba(90,232,200,.4), inset 0 0 10px rgba(255,255,255,.3)',
                '#9af0dc', 13, 68 + absorbIdx * 34, 2200, '#eafffa');
            absorbIdx++;
        }
    });

    // --- Vảy Rắn: tích 1 tầng mỗi đòn; hiển thị lên 4 viên vảy ---
    p._snakeScales = Math.min(p._snakeScales + 1, 4);
    setScales(p._snakeScales);

    // --- Đủ 4 tầng: Hebi Xạ Ảnh Xà Trận ---
    if (p._snakeScales >= 4) {
        p._snakeScales = 0; // Reset tầng

        // 190% ATK diện rộng + gieo Nọc Độc (12% ATK × 3 tick) lên tất cả kẻ địch
        const hits = S.aliveE.map(enemy => {
            const d = Math.floor(p.atk * S.dMult * 1.9);
            enemy.currentHp -= d;
            if (!enemy.burns) enemy.burns = [];
            enemy.burns.push({ damage: Math.floor(p.atk * S.dMult * 0.12), remaining: 3 });
            return { t: enemy, d: d };
        });

        // Bạch Xà Kết Liễu (mới): mục tiêu còn sống có HP thấp nhất, nếu ≤ 50% HP → thêm 1 cú cắn 90% ATK
        let biteInfo = null;
        const survivors = S.aliveE.filter(e => e.currentHp > 0);
        if (survivors.length > 0) {
            const weakest = survivors.reduce((a, b) => (b.currentHp < a.currentHp ? b : a));
            if (weakest.currentHp / weakest.maxHp <= 0.5) {
                const d = Math.floor(p.atk * S.dMult * 0.9);
                weakest.currentHp -= d;
                biteInfo = { t: weakest, d: d };
            }
        }

        // Kabuto tự nhận Khiên nhỏ khi tung skill
        const sh = Math.floor(p.maxHp * 0.08);
        p.shield = (p.shield || 0) + sh;

        // Hoạt ảnh: class trên thẻ + lớp FX gắn <body>
        setScales(4);
        playCls('kbx-cast', 1900);
        if (window.KabutoFX) KabutoFX.cast(S, p, { hits: hits, bite: biteInfo, shield: sh });

        kbxText(biteInfo ? "XẠ ẢNH XÀ TRẬN・KẾT LIỄU!" : "HEBI SENNIN・XÀ TRẬN!",
            'linear-gradient(90deg, #0d1a00, #2c420e, #6e8c1a, #e8f860, #fffbd0, #e8f860, #6e8c1a, #2c420e, #0d1a00)',
            '0 0 38px rgba(160,210,20,.9), 0 0 65px rgba(190,240,10,.35), inset 0 0 12px rgba(255,255,255,.35)',
            '#c8e850', 15, 35, 1900, '#fbffc0');
    }
});

BattleSkills.add(3, "luffy_gear5", function (S) {
    const { now, target } = S;
    if (S.p.id === 'luffy_gear5') {
                            // Khởi tạo Nhịp trống Nika
                            if (S.p._g5Drums === undefined) S.p._g5Drums = 0;
                            S.p._g5Drums = Math.min(3, S.p._g5Drums + 1);

                            const isBajrang = (S.p.currentHp / S.p.maxHp) <= 0.40 || S.p._g5Drums >= 3;
                            const procChance = isBajrang ? 1 : 0.25;

                            if (Math.random() < procChance && S.aliveE.length > 0) {
                                // 1. Kích hoạt Animation CSS
                                const g5El = document.querySelector(`.fighter[data-id="${S.p.id}"] .luffy-g5-container`);
                                if (g5El) {
                                    g5El.classList.remove('g5-active-whip', 'g5-active-bajrang');
                                    void g5El.offsetWidth; // Force reflow
                                    g5El.classList.add(isBajrang ? 'g5-active-bajrang' : 'g5-active-whip');
                                    setTimeout(() => {
                                        if (g5El) g5El.classList.remove('g5-active-whip', 'g5-active-bajrang');
                                    }, isBajrang ? 2200 : 1000);
                                }

                                if (isBajrang) {
                                    // === TUYỆT KỸ: BAJRANG GUN ===
                                    S.p._g5Drums = 0; // Reset nhịp trống

                                    // Căn delay 1.2s để khớp với khoảnh khắc Nắm Đấm rớt xuống màn hình
                                    setTimeout(() => {
                                        if (S.p.currentHp <= 0) return; // Nếu Luffy chết trước khi đấm xuống

                                        // Đập nát toàn bộ kẻ địch
                                        S.aliveE.forEach(enemy => {
                                            enemy.shield = 0; // Xuyên mọi loại khiên
                                            let damage = Math.floor(S.p.atk * S.dMult * 5.0); // 500% ATK Chuẩn
                                            enemy.currentHp -= Math.max(1, damage);
                                            enemy.stunnedUntil = now + 1500; // Choáng 1.5s vì dư chấn
                                        });

                                        // Cười ha hả hồi máu cho toàn team phe ta
                                        S.aliveP.forEach(ally => {
                                            if (ally.currentHp > 0) {
                                                ally.currentHp = Math.min(ally.maxHp, ally.currentHp + Math.floor(ally.maxHp * 0.20));
                                            }
                                        });

                                        // Floating Text UI phong cách Toon/Manga
                                        if (document.getElementById('battle-title')) {
                                            const msg = document.createElement('div');
                                            msg.innerText = "🥁 NHỊP ĐẬP GIẢI PHÓNG! BAJRANG GUN!! 🐒☁️";
                                            msg.style.cssText = `
                        position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                        background: linear-gradient(90deg, #fff, #ffcc00, #ff0055, #ffcc00, #fff);
                        color: #000; padding: 15px 35px; border-radius: 30px; font-weight: 900;
                        font-size: 16px; box-shadow: 0 0 50px #fff, 0 0 80px #ff0055; z-index: 99999;
                        text-shadow: 0 0 10px #fff; border: 3px dashed #000; white-space: nowrap;
                        animation: bounceIn 0.5s cubic-bezier(0.1, 0.8, 0.2, 1) forwards;
                    `;
                                            document.body.appendChild(msg);
                                            setTimeout(() => msg.remove(), 2200);
                                        }
                                    }, 1200);

                                } else {
                                    // === KỸ NĂNG THƯỜNG: DAWN WHIP ===
                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        // Sát thương Dawn Whip
                                        let whipDmg = Math.floor(S.p.atk * S.dMult * 2.5); // 250% ATK

                                        // Trừ khiên chuẩn cơ chế
                                        if (mainTarget.shield > 0) {
                                            let blocked = Math.min(mainTarget.shield, whipDmg);
                                            mainTarget.shield -= blocked;
                                            whipDmg -= blocked;
                                        }
                                        if (mainTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                            whipDmg = Math.floor(whipDmg * (1 - calcShieldReduction(mainTarget.shieldStat)));
                                        }

                                        mainTarget.currentHp -= Math.max(1, whipDmg);
                                        mainTarget.stunnedUntil = now + 1000; // Choáng 1s
                                    }

                                    // Tự tạo khiên "Toon Force" bật nảy mọi sát thương
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                    // Floating Text UI vui nhộn
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "☁️ GOMU GOMU NO... DAWN WHIP! 🤣";
                                        msg.style.cssText = `
                    position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                    background: #fff; color: #ff0055; padding: 8px 25px; border-radius: 50% 20% 50% 20%;
                    font-weight: 900; font-size: 14px; box-shadow: 0 0 25px #fff; z-index: 99999;
                    text-shadow: 0 0 3px #000; border: 2px solid #000; white-space: nowrap;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1200);
                                    }
                                }
                            }
                        }
});

BattleSkills.add(3, "sanji_pre_ts", function (S) {
    if (S.p.id !== 'sanji_pre_ts') return;
    const { now, target } = S;
    const p = S.p; // giữ tham chiếu cục bộ cho các callback setTimeout
    if (p._sanjiFire === undefined) p._sanjiFire = 0;
    if (p._sanjiAmeUsed === undefined) p._sanjiAmeUsed = false;

    // Đồng đội nữ (Synergy) — đã sửa id sai 'nami_prets' → 'nami_pre_ts', thêm các nữ mới
    const femaleIds = ['nami_pre_ts', 'mikasa_mythic', 'nezuko_demon', 'sakura_byakugou_mythic',
        'tsunade_mythic', 'tsunade_byakugou', 'rina_mythic', 'amber_genshin', 'raiden_mythic', 'sakura_shippuden', 'kula_kof', 'mai_shiranui', 'athena_kof98', 'milim_nava', 'saber_artoria_fgo', 'rin_tohsaka_fgo', 'frieren_mythic', 'acheron', 'nezuko_kamado', 'villain_toga', 'rapi_nikke', 'anis_nikke'
    ];
    const hasFemaleAlly = S.aliveP.some(ally => ally !== p && ally.currentHp > 0 && femaleIds.includes(ally.id));

    const sel = (S.vsAllySel || '#player-side') + ` .fighter[data-id="${p.id}"] .sanji-prts-container`;
    const sEl = document.querySelector(sel) || document.querySelector(`.fighter[data-id="${p.id}"] .sanji-prts-container`);
    const setFire = () => { if (sEl) sEl.setAttribute('data-sjx-fire', String(Math.min(2, p._sanjiFire))); };

    const hpRatio = p.currentHp / p.maxHp;
    // Tích Hỏa Khí mỗi đòn đánh
    p._sanjiFire = Math.min(3, p._sanjiFire + 1);

    // ---- Âme d'Espoir: Kích hoạt khi HP < 35% lần đầu ----
    let ameHits = null, heal = 0;
    if (hpRatio <= 0.35 && !p._sanjiAmeUsed) {
        p._sanjiAmeUsed = true;
        p._sanjiFire = 3; // Ép đầy lửa
        const hp0 = p.currentHp;
        p.currentHp = Math.min(p.maxHp, p.currentHp + Math.floor(p.maxHp * 0.25));
        heal = Math.floor(p.currentHp - hp0);
        p.atk = Math.floor(p.atk * 1.40); // Buff ATK vĩnh viễn
        ameHits = S.aliveE.map(enemy => {
            const d = Math.floor(p.atk * S.dMult * 3.2);
            enemy.currentHp -= d;
            if (!enemy.burns) enemy.burns = [];
            enemy.burns.push({ damage: Math.floor(p.atk * S.dMult * 0.15), remaining: 3 });
            enemy.stunnedUntil = Math.max(enemy.stunnedUntil || 0, now + 1200);
            return { t: enemy, d: d };
        });
    }

    // ---- DIABLE JAMBE: Khi đủ 3 tầng Hỏa Khí ----
    let diableHits = null, rose = null, kickHit = null;
    if (p._sanjiFire >= 3) {
        p._sanjiFire = 0; // Reset
        const dmgMult = hasFemaleAlly ? 2.2 * 1.3 : 2.2;
        diableHits = S.aliveE.map(enemy => {
            const d = Math.floor(p.atk * S.dMult * dmgMult);
            enemy.currentHp -= d;
            if (!enemy.burns) enemy.burns = [];
            enemy.burns.push({ damage: Math.floor(p.atk * S.dMult * 0.12), remaining: 3 });
            return { t: enemy, d: d };
        });
        if (hasFemaleAlly) { // Khiên khi có đồng đội nữ
            const sh = Math.floor(p.maxHp * 0.18);
            p.shield = (p.shield || 0) + sh;
            rose = { shield: sh };
        }
    }
    // ---- Đòn cơ bản: 20% ra Sky Walk Shoot (đá nhẹ) ----
    else if (Math.random() < 0.20 && target) {
        const d = Math.floor(p.atk * S.dMult * 1.6);
        target.currentHp -= d;
        kickHit = { t: target, d: d };
    }
    setFire();

    const mode = ameHits ? 'ame' : (diableHits ? 'diable' : (kickHit ? 'kick' : null));
    if (!mode) return;

    // Hoạt ảnh 3 pha (tụ lực → phóng → dư âm) trên thẻ + FX bay tới mục tiêu
    const hits = ameHits || diableHits || [kickHit];
    if (window.SanjiFX) SanjiFX.cast(S, p, { mode: mode, hits: hits, hits2: ameHits ? diableHits : null, rose: rose, heal: heal, atkUp: !!ameHits });
    if (sEl) {
        const cls = mode === 'kick' ? 'sanji-kick-cast' : 'sanji-active-skill';
        const dur = mode === 'ame' ? 1800 : (mode === 'kick' ? 700 : 1500);
        clearTimeout(p._sjxAnimT);
        sEl.classList.remove('sanji-active-skill', 'sanji-kick-cast');
        void sEl.offsetWidth; // chạy lại animation
        sEl.setAttribute('data-sjx-mode', mode);
        sEl.setAttribute('data-sjx-rose', rose ? '1' : '0');
        sEl.style.setProperty('--sjx-dur', (dur / 1000) + 's');
        sEl.classList.add(cls);
        p._sjxAnimT = setTimeout(() => { if (sEl) sEl.classList.remove(cls); }, dur);
    }

    // Text tên skill (#battle-title bị 21-nikke-game.css ẩn → rơi về #modal-battle để vẫn hiện)
    let host = document.getElementById('battle-title');
    if (host && getComputedStyle(host).display === 'none') host = document.getElementById('modal-battle') || document.body;
    if (host) {
        const msg = document.createElement('div');
        msg.className = 'sjx-txt';
        let txt, bg, glow, border, fs, life;
        if (mode === 'ame') {
            txt = "ÂME D'ESPOIR・BẾP TRƯỞNG BÙNG LỬA!";
            bg = 'linear-gradient(90deg, #4a0800, #ff3c00, #ffe27a, #ffffff, #ffe27a, #ff3c00, #4a0800)';
            glow = '0 0 34px #ff5a00, 0 0 64px #ffb000, inset 0 0 12px rgba(255,255,255,.4)'; border = '#fff0a0'; fs = 15; life = 2100;
            msg.style.animationDuration = '2.1s';
        } else if (mode === 'diable') {
            txt = rose ? "DIABLE JAMBE・FLAMBAGE SHOT 🌹" : "DIABLE JAMBE・FLAMBAGE SHOT";
            bg = rose ? 'linear-gradient(90deg, #3d0a00, #cc2200, #ff6600, #ff7aa8, #cc2200, #3d0a00)'
                      : 'linear-gradient(90deg, #3d0a00, #cc2200, #ff9a1a, #cc2200, #3d0a00)';
            glow = '0 0 28px #ff4400, 0 0 52px #ff7a00, inset 0 0 10px rgba(255,255,255,.3)'; border = '#ffb347'; fs = 15; life = 1800;
        } else {
            txt = ["PARTY TABLE KICK COURSE", "ANTI-MANNER KICK COURSE", "COLLIER SHOOT"][Math.floor(Math.random() * 3)];
            bg = 'linear-gradient(90deg, #2a0000, #ff6a00, #2a0000)';
            glow = '0 0 16px #ff4400'; border = '#ff9a40'; fs = 13; life = 1200;
            msg.style.animationDuration = '1.2s';
        }
        msg.innerText = txt;
        msg.style.cssText += `
            position: fixed; bottom: ${mode === 'kick' ? 25 : 35}px; left: 50%; transform: translateX(-50%);
            background: ${bg}; color: #fff; padding: ${mode === 'kick' ? '7px 14px' : '10px 14px'}; border-radius: ${mode === 'kick' ? 20 : 14}px;
            font-weight: 900; font-size: clamp(10px, 3.4vw, ${fs}px); white-space: nowrap; pointer-events: none; max-width: 94vw; box-sizing: border-box; text-align: center;
            box-shadow: ${glow}; text-shadow: 0 0 8px #000, 0 0 14px #ff8a1f; border: 2px solid ${border}; z-index: 99999;
        `;
        host.appendChild(msg);
        setTimeout(() => msg.remove(), life);
    }
});

BattleSkills.add(3, "nezuko_kamado", function (S) {
    if (S.p.id === 'nezuko_kamado' && Math.random() < 0.24 && S.aliveE.length > 0) {
                            const hasTanjiro = S.aliveP.some(ally => ally.id.includes('tanjiro') && ally.currentHp > 0);
                            const dmgMult = hasTanjiro ? 4.0 : 2.8;

                            // 1. Kích hoạt Animation CSS
                            const nzkEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .nezuko-container`);
                            if (nzkEl) {
                                nzkEl.classList.remove('nezuko-active');
                                void nzkEl.offsetWidth; // Reflow
                                nzkEl.classList.add('nezuko-active');
                                setTimeout(() => {
                                    if (nzkEl) nzkEl.classList.remove('nezuko-active');
                                }, 1600);
                            }

                            // 2. Sát thương AoE và Thiêu Đốt
                            S.aliveE.forEach(enemy => {
                                enemy.currentHp -= Math.floor(S.p.atk * S.dMult * dmgMult);
                                if (!enemy.burns) enemy.burns = [];
                                enemy.burns.push({
                                    damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                    remaining: 3
                                });
                            });

                            // 3. Thanh tẩy Thiêu Đốt và Tạo Khiên cho đồng đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    if (ally.burns) ally.burns = []; // Xóa debuff cháy
                                    ally.shield = (ally.shield || 0) + Math.floor(S.p.maxHp * 0.20);
                                }
                            });

                            // 4. Hiệu ứng Floating Text UI
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = hasTanjiro ? "🔥 BỘC HUYẾT! EM SẼ BẢO VỆ ANH! 🩸" : "🩸 HUYẾT QUỶ THUẬT: BỘC HUYẾT! 🔥";
                                msg.style.cssText = `
            position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, #4a0010, #ff1493, #ffb6c1, #ff1493, #4a0010);
            color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
            font-size: 15px; box-shadow: 0 0 35px #ff1493, 0 0 50px #8b0000; z-index: 99999;
            text-shadow: 0 0 8px #000; border: 2px solid #ffb6c1; white-space: nowrap;
        `;
                                document.body.appendChild(msg);
                                setTimeout(() => msg.remove(), 1600);
                            }
                        }
});

BattleSkills.add(3, "luffy_g4_snakeman", function (S) {
    const { now, target } = S;
    if (S.p.id === 'luffy_g4_snakeman' && Math.random() < 0.25 && S.aliveE.length > 0) {
                            const isKingCobra = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% máu
                            const snakeEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .snakeman-container`);

                            // 1. Kích hoạt Animation CSS
                            if (snakeEl) {
                                snakeEl.classList.remove('sm-active-mamba', 'sm-active-cobra');
                                void snakeEl.offsetWidth; // Force reflow
                                snakeEl.classList.add(isKingCobra ? 'sm-active-cobra' : 'sm-active-mamba');
                                setTimeout(() => {
                                    if (snakeEl) snakeEl.classList.remove('sm-active-mamba', 'sm-active-cobra');
                                }, isKingCobra ? 1600 : 1200);
                            }

                            if (isKingCobra) {
                                // === TUYỆT KỸ: KING COBRA ===
                                // Dùng setTimeout để damage nổ khớp với animation (khoảng 900ms)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const mainTarget = target || S.aliveE[0];

                                    // Xé toạc mục tiêu chính
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Xuyên thủng Khiên (True Damage)
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 5.2); // 520% ATK
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                    }

                                    // Sóng xung kích làm văng các mục tiêu phụ
                                    const otherEnemies = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0);
                                    otherEnemies.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK lan
                                    });

                                    // Tự bọc Khiên Haki Vũ Trang bảo vệ bản thân (20% HP)
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                    // Floating Text UI cho King Cobra
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "👑 GOMU GOMU NO... KING COBRA!!! 🐍";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #8b0000, #ff0000, #8b0000, #111);
                    color: #fff; padding: 12px 30px; border-radius: 12px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 40px #ff0000, 0 0 80px rgba(139, 0, 0, 0.8); z-index: 99999;
                    text-shadow: 0 0 10px #000; border: 2px solid #ffaa00; white-space: nowrap;
                    letter-spacing: 2px; animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 900); // Khớp css keyframe sm-flash-boom

                            } else {
                                // === KỸ NĂNG THƯỜNG: BLACK MAMBA ===
                                // Đấm 4 lần liên tiếp vào các mục tiêu ngẫu nhiên
                                let totalHits = 4;
                                for (let i = 0; i < totalHits; i++) {
                                    if (S.aliveE.length === 0) break;
                                    let randomTarget = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                                    // Xử lý sát thương trừ khiên chuẩn mực
                                    let hitDmg = Math.floor(S.p.atk * S.dMult * 1.6); // 160% ATK mỗi hit
                                    if (randomTarget.shield > 0) {
                                        let blocked = Math.min(randomTarget.shield, hitDmg);
                                        randomTarget.shield -= blocked;
                                        hitDmg -= blocked;
                                    }
                                    if (randomTarget.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                        hitDmg = Math.floor(hitDmg * (1 - calcShieldReduction(randomTarget.shieldStat)));
                                    }

                                    randomTarget.currentHp -= Math.max(1, hitDmg);
                                }

                                // Tự tạo khiên nhẹ do tốc độ cao
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.08);

                                // Floating Text UI cho Black Mamba
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐍 PYTHON: BLACK MAMBA! 💨";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #ff3333, #1a0000);
                color: #fff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "deku_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'deku_mythic' && Math.random() < 0.20) {
                            const isShootStyle = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% thì đổi style

                            if (isShootStyle) {
                                // === SHOOT STYLE (Form Phòng Thủ / Né Tránh) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.5); // Damage giảm còn 250%
                                }

                                // Tự cấp khiên 20% HP tối đa
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                // UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🟢 SHOOT STYLE: QUÁ TẢI! 🛡️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #0b3d20, #2ecc71);
                color: #fff; padding: 10px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #00ffaa; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #00ffaa; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1600);
                                }

                            } else {
                                // === SMASH 100% (Form Khô Máu) ===
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // Damage siêu khủng 350%
                                    target.stunnedUntil = now + 1000; // Choáng 1s
                                }

                                // Sát thương lan 150% ATK
                                S.aliveE.forEach(enemy => {
                                    if (enemy !== target && enemy.currentHp > 0) {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5);
                                    }
                                });

                                // TỰ SÁT THƯƠNG (Phản lực 15% HP hiện tại)
                                let recoilDamage = Math.floor(S.p.currentHp * 0.15);
                                S.p.currentHp -= recoilDamage;

                                // UI Text
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "👊 DELAWARE DETROIT SMASH!! 🌪️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #8b0000, #ff4500);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 35px #ff0000; z-index: 99999;
                text-shadow: 0 0 10px #fff; border: 2px solid #ffea00; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            }
                        }
});

BattleSkills.add(3, "rock_lee_war4", function (S) {
    const { now, target } = S;
    if (S.p.id === 'rock_lee_war4' && S.aliveE.length > 0) {
                            if (S.p._leeGateStacks === undefined) S.p._leeGateStacks = 0;
                            S.p._leeGateStacks++;

                            const isAwakened = (S.p.currentHp / S.p.maxHp) <= 0.35 || S.p._leeGateStacks >= 4;
                            const leeEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .lee-container`);

                            if (isAwakened) {
                                S.p._leeGateStacks = 0; // Reset tầng

                                // 1. Kích hoạt Animation Tuyệt Kỹ
                                if (leeEl) {
                                    leeEl.classList.remove('lee-active-skill', 'lee-active-kick');
                                    void leeEl.offsetWidth; // Force reflow
                                    leeEl.classList.add('lee-active-skill');
                                    setTimeout(() => {
                                        if (leeEl) leeEl.classList.remove('lee-active-skill');
                                    }, 1500);
                                }

                                // 2. Logic sát thương (Delay 600ms khớp nhịp vung nắm đấm lửa bay ra)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return; // Kiểm tra Lee còn sống không

                                    // Xóa mọi debuff (Ví dụ cơ chế game có mảng burns)
                                    S.p.burns = [];
                                    // Phá vỡ giới hạn, tự tạo Khiên bảo vệ bằng 20% HP Tối đa
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.20);

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget) {
                                        mainTarget.shield = 0; // Tốc độ phá vỡ hoàn toàn khiên
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 4.0); // 400% ATK Chuẩn
                                        mainTarget.stunnedUntil = now + 1500; // Đấm ngất 1.5s
                                    }

                                    // Sát thương tàn lửa vào 2 mục tiêu ngẫu nhiên
                                    const otherEnemies = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    otherEnemies.forEach(enemy => {
                                        enemy.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                        if (!enemy.burns) enemy.burns = [];
                                        enemy.burns.push({
                                            damage: Math.floor(S.p.atk * S.dMult * 0.15),
                                            remaining: 3
                                        }); // Cháy 15% ATK/s
                                    });

                                    // 3. Hiệu ứng Floating Text UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🔥 BÁT MÔN ĐỘN GIÁP: CẢNH MÔN! KHỔNG TƯỚC TRIỀU ĐĂNG!! 🦚";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: linear-gradient(90deg, #004d00, #ff4500, #ff0000, #ff4500, #004d00); color: #fff;
                    padding: 12px 30px; border-radius: 8px; font-weight: 900; font-size: 16px;
                    box-shadow: 0 0 35px #ff4500, 0 0 50px #00ff00; z-index: 99999;
                    text-shadow: 0 0 8px #000; border: 2px solid #fff; white-space: nowrap;
                    animation: fadeOutUp 1.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 1800);
                                    }
                                }, 600);

                            } else if (Math.random() < 0.25) {
                                // === KỸ NĂNG THƯỜNG: MỘC DIỆP TOÀN PHONG ===
                                if (leeEl) {
                                    leeEl.classList.remove('lee-active-skill', 'lee-active-kick');
                                    void leeEl.offsetWidth;
                                    leeEl.classList.add('lee-active-kick');
                                    setTimeout(() => {
                                        if (leeEl) leeEl.classList.remove('lee-active-kick');
                                    }, 800);
                                }

                                const mainTarget = target || S.aliveE[0];
                                if (mainTarget) {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.8); // 180% ATK
                                    // Trừ khiên cơ bản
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

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🍃 MỘC DIỆP TOÀN PHONG!";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #008000, #111); color: #fff;
                padding: 8px 25px; border-radius: 20px; font-weight: 900; font-size: 14px;
                box-shadow: 0 0 25px #00ff00; z-index: 99999; text-shadow: 0 0 5px #000; border: 1px solid #fff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "inosuke_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'inosuke_mythic' && Math.random() < 0.20 && S.aliveE.length > 0) {
                            const isBeastMode = (S.p.currentHp / S.p.maxHp) <= 0.40; // Ngưỡng 40% kích hoạt dạng Cuồng Liệt
                            const inoEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .inosuke-container`);

                            // 1. Kích hoạt Animation CSS
                            if (inoEl) {
                                inoEl.classList.remove('ino-active-pierce', 'ino-active-beast');
                                void inoEl.offsetWidth; // Force reflow
                                inoEl.classList.add(isBeastMode ? 'ino-active-beast' : 'ino-active-pierce');
                                setTimeout(() => {
                                    if (inoEl) inoEl.classList.remove('ino-active-pierce', 'ino-active-beast');
                                }, isBeastMode ? 2500 : 800);
                            }

                            // 2. Synergy: Check Tanjiro hoặc Zenitsu
                            const hasKamabokoSquad = S.aliveP.some(ally =>
                                (ally.id.includes('tanjiro') || ally.id.includes('zenitsu')) && ally.currentHp > 0
                            );

                            // Buff lượng khiên nhận được nếu có Synergy ganh đua
                            const shieldBonus = hasKamabokoSquad ? 1.2 : 1.0;

                            if (isBeastMode) {
                                // === THỨC THỨ 3 & 7: CUỒNG LIỆT (Beast Mode) ===
                                // Inosuke chém ngẫu nhiên 5 nhát (150% ATK mỗi nhát) vào đội hình địch
                                let totalSlashes = 5;
                                for (let i = 0; i < totalSlashes; i++) {
                                    if (S.aliveE.length === 0) break;
                                    let randomFoe = S.aliveE[Math.floor(Math.random() * S.aliveE.length)];

                                    let dmg = Math.floor(S.p.atk * S.dMult * 1.5);
                                    randomFoe.currentHp -= Math.max(1, dmg);

                                    // Gây Chảy Máu (10% ATK/s trong 3s)
                                    if (!randomFoe.burns) randomFoe.burns = [];
                                    randomFoe.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                }

                                // Tự hồi phục 20% HP tối đa (Sức sống hoang dã)
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));

                                // Tăng 15% ATK vĩnh viễn trong trận (càng đánh càng hăng)
                                S.p.atk = Math.floor(S.p.atk * 1.15);

                                // UI Text Cuồng nộ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = hasKamabokoSquad ? "🐗 ĐỪNG CÓ MÀ VƯỢT MẶT TA! THỨC THỨ 3: CUỒNG LIỆT!!" : "🐗 KHÔNG GIAN GIÁC QUAN! THỨC THỨ 3: CUỒNG LIỆT!!";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #4682b4, #87cefa, #4682b4, #111);
                color: #fff; padding: 12px 30px; border-radius: 12px; font-weight: 900;
                font-size: 15px; box-shadow: 0 0 30px #4682b4, 0 0 50px #87cefa; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px dashed #aaddff; white-space: nowrap;
                animation: fadeOutUp 1.5s ease-out forwards;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }

                            } else {
                                // === KỸ NĂNG THƯỜNG: THỨC THỨ 1 - XUYÊN BẠT ===
                                if (target) {
                                    // Đâm chéo 2 kiếm: Phá sạch khiên của mục tiêu
                                    target.shield = 0;
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK
                                    target.stunnedUntil = Math.max(target.stunnedUntil || 0, now + 500); // Khựng lại 0.5s
                                }

                                // Nhận khiên sinh tồn nhờ cảm quan nhạy bén
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.12 * shieldBonus);

                                // UI Text Nhẹ
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🐗 HƠI THỞ QUÁI THÚ: XUYÊN BẠT! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a1a1a, #4682b4, #1a1a1a);
                color: #e0ffff; padding: 8px 25px; border-radius: 8px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 20px #87cefa; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #aaddff; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "chara_undertale", function (S) {
    const { now } = S;
    if (S.p.id === 'chara_undertale' && Math.random() < 0.22 && S.aliveE.length > 0) {
                            const isErase = (S.p.currentHp / S.p.maxHp) <= 0.35; // HP dưới 35% kích hoạt Ultimate
                            const charaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .chara-container`);

                            // 1. Kích hoạt Animation CSS
                            if (charaEl) {
                                charaEl.classList.remove('chara-active-attack', 'chara-active-erase');
                                void charaEl.offsetWidth; // Force reflow
                                charaEl.classList.add(isErase ? 'chara-active-erase' : 'chara-active-attack');
                                setTimeout(() => {
                                    if (charaEl) charaEl.classList.remove('chara-active-attack', 'chara-active-erase');
                                }, isErase ? 2500 : 800);
                            }

                            if (isErase) {
                                // === TUYỆT KỸ: LỆNH [ERASE] ===
                                // Delay sát thương để khớp với nhát chém đỏ xé màn hình (khoảng 1.1s - 45% keyframe)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    // Quét sạch toàn bộ kẻ địch với Sát Thương Chuẩn
                                    S.aliveE.forEach(enemy => {
                                        if (enemy.currentHp > 0) {
                                            enemy.shield = 0; // Xóa sổ hoàn toàn Khiên
                                            let dmg = Math.floor(S.p.atk * S.dMult * 6.66); // 666% ATK True Damage
                                            enemy.currentHp -= Math.max(1, dmg);
                                            enemy.stunnedUntil = now + 2000; // Choáng ngợp 2s
                                        }
                                    });

                                    // Tự hồi phục 50% HP (Lấy lại quyền kiểm soát)
                                    S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.50));

                                    // Hiệu ứng Text UI kinh dị
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = "🔪 SINCE WHEN WERE YOU THE ONE IN CONTROL? =) 🔪";
                                        msg.style.cssText = `
                    position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                    background: #000;
                    color: #ff0000; padding: 15px 35px; border-radius: 4px; font-weight: 900;
                    font-size: 16px; box-shadow: 0 0 50px #ff0000, 0 0 100px #000; z-index: 99999;
                    text-shadow: 2px 2px 0px #fff; border: 3px solid #ff0000; white-space: nowrap;
                    font-family: 'Courier New', Courier, monospace; letter-spacing: 2px;
                    animation: fadeOutUp 2.5s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2500);
                                    }
                                }, 1100); // 1.1s delay

                            } else {
                                // === ĐÁNH THƯỜNG: REAL KNIFE ===
                                // Chọn 2 mục tiêu ngẫu nhiên
                                const knifeTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 2);

                                knifeTargets.forEach(enemy => {
                                    // Sát thương chuẩn (Bỏ qua khiên, trừ thẳng vào HP)
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.50); // 250% ATK
                                    enemy.currentHp -= Math.max(1, dmg);
                                    // Không trừ enemy.shield để thể hiện tính chất "Xuyên thấu"
                                });

                                // Hiệu ứng Text UI 
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🗡️ 9999! THE REAL KNIFE! ♥";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #1a0000, #ff0000, #1a0000);
                color: #fff; padding: 8px 25px; border-radius: 0px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #ff0000; z-index: 99999;
                text-shadow: 2px 2px 0px #000; border: 1px solid #fff; white-space: nowrap;
                font-family: 'Courier New', Courier, monospace;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            }
                        }
});

BattleSkills.add(3, "vegeta_base_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'vegeta_base_mythic' && S.aliveE.length > 0) {
                            if (S.p._vegetaAwoken === undefined) S.p._vegetaAwoken = false;

                            // Kích hoạt bộc phát Kiêu hãnh hoàng tộc nếu HP < 50%
                            const isAwakening = (S.p.currentHp / S.p.maxHp) <= 0.50 && !S.p._vegetaAwoken;
                            if (isAwakening) {
                                S.p._vegetaAwoken = true;
                                // Hồi 20% máu tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.20));
                                // Tăng 25% ATK vĩnh viễn
                                S.p.atk = Math.floor(S.p.atk * 1.25);

                                // Hiệu ứng vỡ Scouter (tăng độ ngầu)
                                const scouterEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vgt-scouter`);
                                if (scouterEl) scouterEl.style.opacity = '0';
                            }

                            const shouldProc = isAwakening || Math.random() < 0.22;

                            if (shouldProc) {
                                // 1. Kích hoạt Animation CSS
                                const vgtEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .vegeta-container`);
                                if (vgtEl) {
                                    vgtEl.classList.remove('vegeta-active-galick');
                                    void vgtEl.offsetWidth; // Buộc trình duyệt vẽ lại
                                    vgtEl.classList.add('vegeta-active-galick');
                                    setTimeout(() => {
                                        if (vgtEl) vgtEl.classList.remove('vegeta-active-galick');
                                    }, 2000);
                                }

                                // 2. Trì hoãn sát thương để khớp lúc tia Galick Gun được bắn ra (khoảng 1 giây)
                                setTimeout(() => {
                                    if (S.p.currentHp <= 0) return;

                                    const mainTarget = target || S.aliveE[0];
                                    if (mainTarget && mainTarget.currentHp > 0) {
                                        // Phá sạch khiên của mục tiêu chính, gây sát thương khổng lồ
                                        mainTarget.shield = 0;
                                        mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 3.5); // 350% ATK
                                        mainTarget.stunnedUntil = now + 1500; // Choáng 1.5s
                                    }

                                    // Sát thương tàn phá 2 mục tiêu phụ
                                    const extraTargets = S.aliveE.filter(e => e !== mainTarget && e.currentHp > 0).sort(() => 0.5 - Math.random()).slice(0, 2);
                                    extraTargets.forEach(enemy => {
                                        let splashDmg = Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK

                                        // Trừ khiên của mục tiêu phụ (dựa trên hệ thống của game)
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

                                    // Vegeta tự buff khiên bằng 15% HP
                                    S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.15);

                                    // 3. Hiệu ứng Floating Text UI
                                    if (document.getElementById('battle-title')) {
                                        const msg = document.createElement('div');
                                        msg.innerText = isAwakening ? "🔥 KẺ MẠNH NHẤT LÀ TA! GALICK GUN!! 💥" : "🟣 GALICK GUN!! ĐỠ LẤY NÀY! 🟣";
                                        msg.style.cssText = `
                    position: fixed;
                    bottom: 35px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(90deg, #111, #cc00ff, #4b0082, #111);
                    color: #fff;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-weight: 900;
                    font-size: 16px;
                    box-shadow: 0 0 40px #cc00ff, 0 0 60px #8a2be2;
                    z-index: 99999;
                    text-shadow: 0 0 8px #000;
                    border: 2px solid #fff;
                    white-space: nowrap;
                    animation: fadeOutUp 2s ease-out forwards;
                `;
                                        document.body.appendChild(msg);
                                        setTimeout(() => msg.remove(), 2000);
                                    }
                                }, 1000);
                            } else {
                                // Đánh thường
                                if (target) {
                                    target.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                }
                            }
                        }
});

BattleSkills.add(3, "hoshino_ai", function (S) {
    if (S.p.id === 'hoshino_ai' && Math.random() < 0.20) {
                            // 1. Kích hoạt chuỗi animation CSS
                            const aiEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .hoshino-ai-container`);
                            if (aiEl) {
                                aiEl.classList.remove('ai-active-skill');
                                void aiEl.offsetWidth; // Force reflow
                                aiEl.classList.add('ai-active-skill');
                                setTimeout(() => {
                                    if (aiEl) aiEl.classList.remove('ai-active-skill');
                                }, 1400);
                            }

                            // 2. Gây sát thương AoE 150% ATK lên toàn bộ kẻ địch
                            S.aliveE.forEach(enemy => {
                                let damage = Math.floor(S.p.atk * S.dMult * 1.5);
                                if (enemy.shield > 0) {
                                    let blocked = Math.min(enemy.shield, damage);
                                    enemy.shield -= blocked;
                                    damage -= blocked;
                                }
                                if (enemy.shieldStat > 0 && typeof calcShieldReduction === 'function') {
                                    damage = Math.floor(damage * (1 - calcShieldReduction(enemy.shieldStat)));
                                }
                                enemy.currentHp -= Math.max(1, damage);
                            });

                            // 3. Hồi 15% HP tối đa cho toàn đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    let heal = Math.floor(ally.maxHp * 0.15);
                                    ally.currentHp = Math.min(ally.maxHp, ally.currentHp + heal);
                                }
                            });

                            // 4. Tạo khiên 10% HP tối đa cho toàn đội
                            S.aliveP.forEach(ally => {
                                if (ally.currentHp > 0) {
                                    ally.shield = (ally.shield || 0) + Math.floor(ally.maxHp * 0.10);
                                }
                            });

                            // 5. Hiệu ứng Text UI – nổi bật, đúng chất idol
                            if (document.getElementById('battle-title')) {
                                const msg = document.createElement('div');
                                msg.innerText = "🌟 SHOWTIME! MỌI NGƯỜI HÃY NHÌN LÊN ĐÂY! 🌟";
                                msg.style.cssText = `
            position: fixed;
            bottom: -65px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #ff1493, #ff69b4, #ffd700, #ff69b4, #ff1493);
            color: #fff;
            padding: 14px 32px;
            border-radius: 50px;
            font-weight: 900;
            font-size: 18px;
            letter-spacing: 2px;
            text-shadow: 0 0 10px #000, 0 0 20px #ff1493;
            box-shadow: 0 0 40px #ff69b4, 0 0 80px rgba(255, 105, 180, 0.6);
            border: 2px solid #fff;
            z-index: 99999;
            white-space: nowrap;
            animation: fadeOutUp 1.2s ease-out forwards;
        `;
                                document.getElementById('battle-title').appendChild(msg);
                                setTimeout(() => msg.remove(), 1500);
                            }

                            // 6. (Tùy chọn) Thêm một hiệu ứng nhẹ: tăng 10% sát thương cho đồng đội trong 1 lượt
                            S.aliveP.forEach(ally => {
                                if (ally !== S.p && ally.currentHp > 0) {
                                    // Buff nhẹ, có thể dùng biến _aiBuff để đếm lượt nếu muốn kéo dài
                                    ally.atk = Math.floor(ally.atk * 1.10);
                                    // Tự động hồi phục sau 1 lượt (đơn giản, không cần phức tạp)
                                }
                            });
                        }
});

BattleSkills.add(3, "madara_edo_tensei", function (S) {
    const { now, target, vsFoeEl, vsFoeSel } = S;
    if (S.p.id === 'madara_edo_tensei' && Math.random() < 0.15 && S.aliveE.length > 0) {
                            const mtnLive = S.aliveE.filter(e => e.currentHp > 0);
                            if (mtnLive.length > 0) {
                                const mtnMain = (target && target.currentHp > 0) ? target : mtnLive[0];

                                // 1. Hoạt ảnh thi triển trên người Madara (build-up → release → after-effect, 1.9s)
                                const mtnEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .madara-edo-container`);
                                if (mtnEl) {
                                    mtnEl.classList.remove('mtn-casting');
                                    void mtnEl.offsetWidth; // reflow để chạy lại animation
                                    mtnEl.classList.add('mtn-casting');
                                    setTimeout(() => mtnEl.classList.remove('mtn-casting'), 2400);
                                }

                                // 2. Hiệu ứng toàn màn hình: tối sầm → chớp sáng → rung
                                const mtnDim = document.createElement('div');
                                mtnDim.className = 'mtn-screen-dim';
                                document.body.appendChild(mtnDim);
                                setTimeout(() => mtnDim.remove(), 2400);
                                const mtnSide = vsFoeEl();
                                if (mtnSide) {
                                    mtnSide.classList.remove('mtn-quake');
                                    void mtnSide.offsetWidth;
                                    mtnSide.classList.add('mtn-quake');
                                    setTimeout(() => mtnSide.classList.remove('mtn-quake'), 2200);
                                }

                                // 3. Hiệu ứng thiên thạch rơi xuống từng kẻ địch
                                const mtnCard = en => document.querySelector(`${vsFoeSel} .fighter[data-id="${en.id}"]`)
                                    || document.querySelector(`.fighter[data-id="${en.id}"]`);
                                const mtnAdd = (card, cls, delay, vars) => {
                                    const fx = document.createElement('div');
                                    fx.className = cls;
                                    fx.style.setProperty('--d', delay + 'ms');
                                    if (vars) Object.keys(vars).forEach(k => fx.style.setProperty(k, vars[k]));
                                    card.appendChild(fx);
                                    setTimeout(() => fx.remove(), delay + 1800);
                                };
                                const mtnShake = (card, atMs) => setTimeout(() => {
                                    card.classList.remove('mtn-hit-card');
                                    void card.offsetWidth;
                                    card.classList.add('mtn-hit-card');
                                    setTimeout(() => card.classList.remove('mtn-hit-card'), 600);
                                }, atMs);
                                mtnLive.forEach((en, i) => {
                                    const card = mtnCard(en);
                                    if (!card) return;
                                    card.classList.add('mtn-fx-host');
                                    setTimeout(() => card.classList.remove('mtn-fx-host'), 2800);
                                    if (en === mtnMain) { // Thiên thạch thứ nhất: rơi vào mục tiêu chính
                                        mtnAdd(card, 'mtn-e-meteor', 800, { '--sx': '-70px', '--rot': '-20deg' });
                                        mtnAdd(card, 'mtn-e-boom big', 1250);
                                        mtnShake(card, 1250);
                                    }
                                    const d2 = 1050 + i * 50; // Thiên thạch thứ hai: rơi toàn bộ chiến trường
                                    mtnAdd(card, 'mtn-e-meteor m2', d2, { '--sx': '70px', '--rot': '20deg' });
                                    mtnAdd(card, 'mtn-e-boom', d2 + 450);
                                    mtnAdd(card, 'mtn-e-stun', d2 + 450);
                                    mtnShake(card, d2 + 450);
                                });

                                // 4. Sát thương (khớp mô tả): thiên thạch 1 → mục tiêu chính 250% ATK, thiên thạch 2 → toàn bộ 150% ATK + Choáng 1.5s
                                const mtnDeal = (en, raw) => {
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
                                mtnDeal(mtnMain, S.p.atk * S.dMult * 2.5);
                                mtnLive.forEach(en => {
                                    if (en.currentHp <= 0) return;
                                    mtnDeal(en, S.p.atk * S.dMult * 1.5);
                                    en.stunnedUntil = Math.max(en.stunnedUntil || 0, now + 1500);
                                });

                                // 5. Uế Thổ tái sinh: hồi 15% HP tối đa
                                S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.15));

                                // 6. Skill Announcement
                                const mtnTitle = document.getElementById('battle-title');
                                if (mtnTitle) {
                                    document.querySelectorAll('.mtn-announce').forEach(n => n.remove());
                                    const txt = document.createElement('div');
                                    txt.className = 'mtn-announce';
                                    txt.innerHTML = '<span class="mtn-announce-sub">天碍震星 ・ TENGAI SHINSEI</span>'
                                        + '<span class="mtn-announce-main">☄️ THIÊN NGẠI CHẤN TINH ☄️</span>'
                                        + '<span class="mtn-announce-quote">“Hãy quỳ xuống trước thần uy của ta!”</span>';
                                    mtnTitle.appendChild(txt);
                                    setTimeout(() => txt.remove(), 2400);
                                }
                            }
                        }
});

BattleSkills.add(3, "villain_perfect_cell", function (S) {
    const { now, vsFoeSel } = S;
    if (S.p.id === 'villain_perfect_cell' && S.aliveP.length > 0) {
                            // Khởi tạo state nếu chưa có
                            if (S.p._cellBarrierUsed === undefined) S.p._cellBarrierUsed = false;
                            if (S.p._cellSolarUsed === undefined) S.p._cellSolarUsed = false;

                            const hpRatio = S.p.currentHp / S.p.maxHp;

                            // Nội tại 1: Namekian Regeneration (Hồi 5% HP mỗi lượt)
                            S.p.currentHp = Math.min(S.p.maxHp, S.p.currentHp + Math.floor(S.p.maxHp * 0.05));

                            // Trích xuất phần tử DOM để ép Animation
                            const cellEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .cell-container`) ||
                                document.querySelectorAll(`${vsFoeSel} .cell-container`)[0];

                            // Lấy mục tiêu chính (người chơi)
                            const mainTarget = S.aliveP[Math.floor(Math.random() * S.aliveP.length)];

                            if (hpRatio <= 0.30 && !S.p._cellSolarUsed) {
                                // TẦNG 3: SOLAR KAMEHAMEHA (Diệt vong)
                                S.p._cellSolarUsed = true;

                                if (cellEl) {
                                    cellEl.classList.remove('cell-active-juniors', 'cell-active-barrier', 'cell-active-solar');
                                    void cellEl.offsetWidth;
                                    cellEl.classList.add('cell-active-solar');
                                    setTimeout(() => cellEl.classList.remove('cell-active-solar'), 2500);
                                }

                                // Sát thương khủng khiếp lên toàn bộ phe người chơi, xóa sạch khiên
                                S.aliveP.forEach(foe => {
                                    foe.shield = 0;
                                    foe.currentHp -= Math.floor(S.p.atk * S.dMult * 5.0); // 500% ATK
                                    foe.stunnedUntil = now + 2000; // Choáng 2s
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "💥 CÙNG VỚI TRÁI ĐẤT NÀY... BIẾN MẤT ĐI! SOLAR KAMEHAMEHA!! 💥";
                                    msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg, #00d2ff, #ffff00, #00d2ff); color:#000; padding:12px 30px; border-radius:8px; font-weight:900; font-size:16px; box-shadow:0 0 40px #00d2ff, 0 0 60px #ffff00; z-index:99999; border:2px solid #fff; white-space:nowrap;`;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 2500);
                                }

                            } else if (hpRatio <= 0.60 && !S.p._cellBarrierUsed) {
                                // TẦNG 2: PERFECT BARRIER (Phòng ngự tuyệt đối)
                                S.p._cellBarrierUsed = true;

                                if (cellEl) {
                                    cellEl.classList.remove('cell-active-juniors', 'cell-active-barrier', 'cell-active-solar');
                                    void cellEl.offsetWidth;
                                    cellEl.classList.add('cell-active-barrier');
                                    setTimeout(() => cellEl.classList.remove('cell-active-barrier'), 1500);
                                }

                                // Nhận khiên cực dày (30% HP)
                                S.p.shield = (S.p.shield || 0) + Math.floor(S.p.maxHp * 0.30);

                                // Văng địch ra (Sát thương nhẹ đẩy lùi)
                                S.aliveP.forEach(foe => {
                                    foe.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🛡️ PERFECT BARRIER! NGƯƠI KHÔNG THỂ CHẠM VÀO TA! 🛡️";
                                    msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg, #006400, #00ff66, #006400); color:#fff; padding:10px 25px; border-radius:20px; font-weight:900; box-shadow:0 0 30px #00ff66; z-index:99999; border:1px solid #adff2f; white-space:nowrap;`;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }

                            } else if (Math.random() < 0.25) {
                                // TẦNG 1: CELL JUNIORS (Đẻ đệ tấn công)
                                if (cellEl) {
                                    cellEl.classList.remove('cell-active-juniors', 'cell-active-barrier', 'cell-active-solar');
                                    void cellEl.offsetWidth;
                                    cellEl.classList.add('cell-active-juniors');
                                    setTimeout(() => cellEl.classList.remove('cell-active-juniors'), 1200);
                                }

                                const jrTargets = [...S.aliveP].sort(() => 0.5 - Math.random()).slice(0, 2);
                                jrTargets.forEach(foe => {
                                    foe.currentHp -= Math.floor(S.p.atk * S.dMult * 1.5); // 150% ATK
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "😈 LÊN ĐI! CÁC CON CỦA TA! 😈";
                                    msg.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:#000; color:#00bfff; padding:8px 20px; border-radius:8px; font-weight:900; box-shadow:0 0 20px #00bfff; z-index:99999; border:1px solid #32cd32; white-space:nowrap;`;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1200);
                                }
                            } else {
                                // Đòn đánh cơ bản (Death Beam)
                                if (mainTarget) {
                                    mainTarget.currentHp -= Math.floor(S.p.atk * S.dMult * 1.0);
                                }
                            }
                        }
});

BattleSkills.add(3, "mikasa_mythic", function (S) {
    const { now, target } = S;
    if (S.p.id === 'mikasa_mythic' && Math.random() < 0.22) {
                            // 1. Kích hoạt Animation dây ODM và lốc xoáy
                            const mikasaEl = document.querySelector(`.fighter[data-id="${S.p.id}"] .mikasa-mythic-container`);
                            if (mikasaEl) {
                                mikasaEl.classList.remove('mikasa-active');
                                void mikasaEl.offsetWidth; // Reflow
                                mikasaEl.classList.add('mikasa-active');
                                setTimeout(() => {
                                    if (mikasaEl) mikasaEl.classList.remove('mikasa-active');
                                }, 1500);
                            }

                            // 2. Kiểm tra đồng đội nguy kịch (HP < 40%)
                            const aliveAllies = S.aliveP.filter(ally => ally.currentHp > 0 && ally.id !== S.p.id);
                            let criticalAlly = null;

                            if (aliveAllies.length > 0) {
                                const lowestAlly = aliveAllies.reduce((lowest, current) =>
                                    (current.currentHp / current.maxHp) < (lowest.currentHp / lowest.maxHp) ? current : lowest
                                );
                                if ((lowestAlly.currentHp / lowestAlly.maxHp) <= 0.40) {
                                    criticalAlly = lowestAlly;
                                }
                            }

                            if (criticalAlly !== null && target) {
                                // === TRẠNG THÁI CUỒNG NỘ YANDERE ===
                                // Sát thương chuẩn (bỏ qua khiên) lên mục tiêu chính
                                let trueDmg = Math.floor(S.p.atk * S.dMult * 4.8); // 480% ATK
                                target.shield = 0; // Chém nát khiên
                                target.currentHp -= Math.max(1, trueDmg);
                                target.stunnedUntil = now + 1000;

                                // Bọc khiên khổng lồ cho đồng đội đang nguy kịch
                                criticalAlly.shield = (criticalAlly.shield || 0) + Math.floor(S.p.maxHp * 0.30);

                                // Hiệu ứng UI Text đỏ rực đẫm máu
                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🩸 KẺ NÀO DÁM ĐỘNG VÀO GIA ĐÌNH CỦA TA?! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 35px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #4a0000, #dc143c, #4a0000);
                color: #fff; padding: 12px 30px; border-radius: 8px; font-weight: 900;
                font-size: 16px; box-shadow: 0 0 40px #dc143c, 0 0 60px #ff0000; z-index: 99999;
                text-shadow: 0 0 8px #000; border: 2px solid #ff3333; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1800);
                                }
                            } else {
                                // === VŨ ĐIỆU CƠ ĐỘNG BÌNH THƯỜNG ===
                                let randomTargets = [...S.aliveE].sort(() => 0.5 - Math.random()).slice(0, 3);
                                randomTargets.forEach(enemy => {
                                    let dmg = Math.floor(S.p.atk * S.dMult * 2.4); // 240% ATK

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

                                    // Chảy máu
                                    if (!enemy.burns) enemy.burns = [];
                                    enemy.burns.push({
                                        damage: Math.floor(S.p.atk * S.dMult * 0.10),
                                        remaining: 3
                                    });
                                });

                                if (document.getElementById('battle-title')) {
                                    const msg = document.createElement('div');
                                    msg.innerText = "🌪️ VŨ ĐIỆU TỬ THẦN! CẮT NÁT TẤT CẢ! ⚔️";
                                    msg.style.cssText = `
                position: fixed; bottom: 25px; left: 50%; transform: translateX(-50%);
                background: linear-gradient(90deg, #111, #8b0000, #111);
                color: #fff; padding: 8px 25px; border-radius: 20px; font-weight: 900;
                font-size: 14px; box-shadow: 0 0 25px #8b0000; z-index: 99999;
                text-shadow: 0 0 5px #000; border: 1px solid #dc143c; white-space: nowrap;
            `;
                                    document.body.appendChild(msg);
                                    setTimeout(() => msg.remove(), 1500);
                                }
                            }
                        }
});
