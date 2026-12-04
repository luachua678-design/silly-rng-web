/* =====================================================================
   PACK: GOJO TEEN (AWAKENED · RED) – c_mythic  +  ITEM "Thuật Thức Đảo Nghịch – Hách"
   Nạp SAU 02-data-characters.js, TRƯỚC 02b. CSS: css/30-chars-gojo-awakened.css (prefix gaw- / dnr-)
   Skill: js/battle/skills-pack-gojo-awakened.js
   Nhánh tiến hóa nằm ở js/03-gacha-economy.js (getEvolveData / meetsEvolveRequirements / evolveCharacter):
     gojfwfeww (Gojo Teen Blue) → gojo_teen_awakened : Lục Nhãn + Hách + 9999 vàng
   ===================================================================== */
(function () {
    'use strict';
    if (typeof rarities === 'undefined') return;

    var item = {
        id: 'dao_nghich_hach',
        name: "Thuật Thức Đảo Nghịch – Hách",
        chance: 1,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Hách – Chú Lực Đảo Nghịch",
            desc: "Chú lực âm nhân với âm thành chú lực dương: quả cầu đỏ Hách vừa đẩy bật mọi thứ, vừa chữa lành. Sở hữu cùng Lục Nhãn để Gojo Teen (Blue) lột xác thành hình thái Thức Tỉnh (Red). Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="dnr-relic">
            <div class="dnr-aura"></div>
            <div class="dnr-ring1"></div>
            <div class="dnr-ring2"></div>
            <div class="dnr-cross"></div>
            <div class="dnr-wave"></div>
            <div class="dnr-wave w2"></div>
            <div class="dnr-wave w3"></div>
            <div class="dnr-flow"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="dnr-orb"></div>
            <div class="dnr-bolt b1"></div>
            <div class="dnr-bolt b2"></div>
        </div>
    `
    };

    var chr = {
        id: 'gojo_teen_awakened',
        name: "Gojo Teen (Awakened · Red)",
        chance: 0,
        class: "c_mythic",
        atk: 540,
        hp: 510,
        evolvedOnly: true,
        evolveFrom: 'gojfwfeww',
        passive: {
            name: "Hách: Đảo Nghịch Cực Chi Phiên",
            desc: "【Lục Nhãn Thức Tỉnh】 Đầu trận nhận Khiên bằng 12% HP tối đa.\n【Hách】 Mỗi đòn đánh tích 1 tầng [Chú Lực Đảo Nghịch] (tối đa 4). Đủ 4 tầng — hoặc 22% tỷ lệ khi có từ 2 tầng — Gojo bắn quả cầu đỏ [Hách]: 230% ATK lên mục tiêu chính (choáng 0.6s), 90% ATK đẩy văng 2 kẻ địch khác (choáng 0.3s), rồi tiêu hết tầng. Mỗi lần Hách trúng, Gojo hút lại 10% HP tối đa.\n【Thuật Thức Đảo Nghịch】 Khi HP dưới 40% (hồi chiêu 8 giây): hồi 22% HP tối đa, xóa Thiêu Đốt và tạo Khiên 10% HP tối đa.\nĐiểm yếu: phải tích tầng nên mở đầu chậm; bị choáng sẽ mất 2 tầng."
        },
        content: `
        <div class="gaw-container">
            <div class="gaw-aura"></div>
            <div class="gaw-wing gaw-wing-l"><i></i><i></i><i></i><i></i></div>
            <div class="gaw-wing gaw-wing-r"><i></i><i></i><i></i><i></i></div>
            <div class="gaw-halo"></div>
            <div class="gaw-halo2"></div>
            <div class="gaw-six"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="gaw-pauldron gaw-pauldron-l"></div>
            <div class="gaw-pauldron gaw-pauldron-r"></div>
            <div class="gaw-core">
                <div class="gaw-hair"></div>
                <div class="gaw-eye gaw-eye-l"></div>
                <div class="gaw-eye gaw-eye-r"></div>
                <div class="gaw-seal gaw-seal-l"></div>
                <div class="gaw-seal gaw-seal-r"></div>
                <div class="gaw-chest"></div>
                <div class="gaw-mark">G</div>
            </div>
            <div class="gaw-orb-ring"></div>
            <div class="gaw-orb"></div>
            <div class="gaw-spark gaw-spark-1"></div>
            <div class="gaw-spark gaw-spark-2"></div>
            <div class="gaw-spark gaw-spark-3"></div>
            <div class="gaw-spark gaw-spark-4"></div>
            <div class="gaw-charge"></div>
            <div class="gaw-burst"></div>
            <div class="gaw-flash"></div>
            <div class="gaw-heal"></div>
            <div class="gaw-plus gaw-plus-1"></div>
            <div class="gaw-plus gaw-plus-2"></div>
            <div class="gaw-plus gaw-plus-3"></div>
        </div>
    `
    };

    // Chèn ngay sau nhân vật/vật phẩm liên quan (nằm cạnh phải trong Bộ Sưu Tập): form sau Gojo Teen (Blue), item sau Lục Nhãn.
    // Không thấy anchor thì xuống cuối mảng.
    [[item, 'luc_nhan'], [chr, 'gojfwfeww']].forEach(function (pair) {
        var e = pair[0];
        if (rarities.some(function (r) { return r.id === e.id; })) return;
        var idx = rarities.findIndex(function (r) { return r.id === pair[1]; });
        if (idx >= 0) rarities.splice(idx + 1, 0, e); else rarities.push(e);
        if (typeof seedBaseShield === 'function') seedBaseShield(e);
    });

    /* ---------- Hiệu ứng "lột xác" toàn màn hình khi tiến hóa (gọi từ evolveCharacter) ---------- */
    window.gawAwaken = function (text) {
        try {
            var root = document.createElement('div');
            root.className = 'gaw-awk';
            root.innerHTML =
                '<div class="gaw-awk-dark"></div><div class="gaw-awk-rays"></div>' +
                '<div class="gaw-awk-ring"></div><div class="gaw-awk-ring r2"></div><div class="gaw-awk-ring r3"></div>' +
                '<div class="gaw-awk-wing gaw-awk-wing-l"><i></i><i></i><i></i><i></i></div>' +
                '<div class="gaw-awk-wing gaw-awk-wing-r"><i></i><i></i><i></i><i></i></div>' +
                '<div class="gaw-awk-halo"></div>' +
                '<div class="gaw-awk-eye l"></div><div class="gaw-awk-eye r"></div>' +
                '<div class="gaw-awk-flash"></div><div class="gaw-awk-title">THỨC TỈNH</div>';
            document.body.appendChild(root);
            setTimeout(function () { root.remove(); }, 3600);

            var msg = document.createElement('div');
            msg.className = 'gaw-awk-msg';
            msg.innerText = text || '🔴 HÁCH – ĐẢO NGHỊCH! GOJO TEEN THỨC TỈNH!! 🔴';
            document.body.appendChild(msg);
            setTimeout(function () { msg.remove(); }, 3500);
        } catch (err) { /* hiệu ứng không được làm hỏng tiến hóa */ }
    };
})();
