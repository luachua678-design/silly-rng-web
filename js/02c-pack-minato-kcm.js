/* =====================================================================
   PACK: MINATO KCM (KURAMA CHAKRA MODE) – c_mythic  +  ITEM "Chakra Cửu Vĩ"
   Nạp SAU 02-data-characters.js, TRƯỚC 90-studio-data.js & 02b-character-art.js.
   CSS: css/30-chars-minato-kcm.css (prefix mkc- / ck9-)
   Skill: js/battle/skills-pack-minato-kcm.js
   Nhánh tiến hóa nằm ở js/03-gacha-economy.js:
     minato_hokage → minato_kcm : 4444 vàng + Naruto (Kurama Link) +3 + Minato Limit Breaker +5 + Chakra Cửu Vĩ
   ===================================================================== */
(function () {
    'use strict';
    if (typeof rarities === 'undefined') return;

    var item = {
        id: 'chakra_cuu_vi',
        name: "Chakra Cửu Vĩ",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Âm Chakra Kurama",
            desc: "Nửa Âm Chakra của Cửu Vĩ Kurama từng được Đệ Tứ phong ấn bằng Thi Quỷ Phong Tận. Sở hữu cùng 4.444 vàng, Naruto (Kurama Link) +3 trở lên và Minato Namikaze đạt Limit Breaker +5 để giải phóng hình thái Minato KCM. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="ck9-relic">
            <div class="ck9-aura"></div>
            <div class="ck9-ring"></div>
            <div class="ck9-wisps"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="ck9-orb">九</div>
        </div>
    `
    };

    var chr = {
        id: 'minato_kcm',
        name: "Minato KCM",
        chance: 0,
        class: "c_mythic",
        atk: 640,
        hp: 540,
        evolvedOnly: true,
        evolveFrom: 'minato_hokage',
        passive: {
            name: "Kurama Link: Phi Lôi Thần Hào Quang",
            desc: "【Áo Choàng Chakra Vàng】 Đầu trận nhận Khiên bằng 14% HP tối đa.\n【Phi Lôi Thần: Tốc Đánh Hoàng Kim】 Mỗi đòn đánh tích 1 tầng [Ấn Ký Hoàng Kim] (tối đa 3). Đủ 3 tầng — hoặc 25% tỷ lệ sớm — Minato phóng Kunai Phi Lôi Thần xuyên qua tối đa 3 kẻ địch gây 220% ATK mỗi mục tiêu và tạo Khiên 8% HP tối đa.\n【Cửu Vĩ Đại Ngọc Rasengan】 Khi có từ 2 tầng và HP dưới 55% (hoặc 20% tỷ lệ khi đủ 3 tầng): bộc phát Âm Kurama, phá sạch Khiên mục tiêu chính, giáng Đại Ngọc Rasengan gây 420% ATK (Choáng 1.2s) + 150% ATK lên toàn bộ địch còn lại, đồng thời hồi 12% HP tối đa.\n【Cộng Hưởng Cha Con】 Nếu có Naruto (Kurama Link) còn sống trong đội, sát thương kỹ năng tăng +20% và truyền Khiên 10% HP cho Naruto.\nĐiểm yếu: bị choáng làm rơi 1 tầng [Ấn Ký Hoàng Kim]."
        },
        content: `
        <div class="mkc-container">
            <div class="mkc-aura"></div>
            <div class="mkc-seal-ring"></div>
            <div class="mkc-tails">
                <div class="mkc-tail t1"></div>
                <div class="mkc-tail t2"></div>
                <div class="mkc-tail t3"></div>
                <div class="mkc-tail t4"></div>
                <div class="mkc-tail t5"></div>
            </div>
            <div class="mkc-cloak"></div>
            <div class="mkc-core">
                <div class="mkc-hair"></div>
                <div class="mkc-eye mkc-eye-l"></div>
                <div class="mkc-eye mkc-eye-r"></div>
                <div class="mkc-seal"></div>
                <div class="mkc-mark">四</div>
            </div>
            <div class="mkc-kunais">
                <i class="mkc-k k1"></i>
                <i class="mkc-k k2"></i>
                <i class="mkc-k k3"></i>
            </div>
            <div class="mkc-rasengan"></div>
            <div class="mkc-burst"></div>
        </div>
    `
    };

    [[item, 'hollow_mask'], [chr, 'minato_hokage']].forEach(function (pair) {
        var e = pair[0];
        if (rarities.some(function (r) { return r.id === e.id; })) return;
        var idx = rarities.findIndex(function (r) { return r.id === pair[1]; });
        if (idx >= 0) rarities.splice(idx + 1, 0, e);
        else rarities.push(e);
        if (typeof seedBaseShield === 'function') seedBaseShield(e);
    });

    /* ---------- Hiệu ứng "lột xác" toàn màn hình khi tiến hóa ---------- */
    window.mkcAwaken = function (text) {
        try {
            var root = document.createElement('div');
            root.className = 'mkc-awk';
            root.innerHTML =
                '<div class="mkc-awk-dark"></div><div class="mkc-awk-rays"></div>' +
                '<div class="mkc-awk-ring"></div><div class="mkc-awk-ring r2"></div><div class="mkc-awk-ring r3"></div>' +
                '<div class="mkc-awk-flash"></div><div class="mkc-awk-title">CỬU VĨ THỨC TỈNH</div>';
            document.body.appendChild(root);
            setTimeout(function () { root.remove(); }, 3600);

            var msg = document.createElement('div');
            msg.className = 'mkc-awk-msg';
            msg.innerText = text || '⚡ KURAMA LINK MODE – MINATO KCM THỨC TỈNH!! 🦊';
            document.body.appendChild(msg);
            setTimeout(function () { msg.remove(); }, 3500);
        } catch (err) { /* không làm gián đoạn luồng tiến hóa */ }
    };
})();
