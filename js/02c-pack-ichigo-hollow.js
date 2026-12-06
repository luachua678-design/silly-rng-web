/* =====================================================================
   PACK: ICHIGO (HOLLOW) – c_mythic  +  ITEM "Hollow Mask"
   Nạp SAU 02-data-characters.js, TRƯỚC 90-studio-data.js & 02b-character-art.js.
   CSS: css/30-chars-ichigo-hollow.css (prefix ihw- / hmk-)
   Skill: js/battle/skills-pack-ichigo-hollow.js
   Nhánh tiến hóa nằm ở js/03-gacha-economy.js:
     ichigo_first_zanpakuto (Ichigo (Zangetsu)) → ichigo_hollow : Hollow Mask + 7999 vàng
   ===================================================================== */
(function () {
    'use strict';
    if (typeof rarities === 'undefined') return;

    var item = {
        id: 'hollow_mask',
        name: "Hollow Mask",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Mặt Nạ Hư Hóa",
            desc: "Chiếc mặt nạ xương trắng mang linh áp Hư bên trong Kurosaki Ichigo. Sở hữu cùng 7999 vàng để giải phóng Ichigo (Zangetsu) thành hình thái Ichigo (Hollow). Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="hmk-relic">
            <div class="hmk-aura"></div>
            <div class="hmk-ring"></div>
            <div class="hmk-shell">
                <div class="hmk-stripe hmk-stripe-l"></div>
                <div class="hmk-stripe hmk-stripe-r"></div>
                <div class="hmk-eye hmk-eye-l"></div>
                <div class="hmk-eye hmk-eye-r"></div>
                <div class="hmk-teeth"></div>
            </div>
        </div>
    `
    };

    var chr = {
        id: 'ichigo_hollow',
        name: "Ichigo (Hollow)",
        chance: 0,
        class: "c_mythic",
        atk: 610,
        hp: 485,
        evolvedOnly: true,
        evolveFrom: 'ichigo_first_zanpakuto',
        passive: {
            name: "Vasto Lorde: Hắc Nguyệt & Gran Rey Cero",
            desc: "【Linh Áp Hư】 Đầu trận nhận Khiên bằng 10% HP tối đa.\n【Hắc Nguyệt Nha Thiên Xung】 Mỗi đòn tích 1 tầng [Áp Lực Hư] (tối đa 3). Đủ 3 tầng — hoặc 24% tỷ lệ sớm — phá 50% khiên mục tiêu, chém 240% ATK (gieo Thiêu Đốt 18% ATK trong 3 nhịp) và lan 95% ATK lên 2 địch khác.\n【Hư Hóa Cuồng Nộ】 Khi HP dưới 45% (1 lần/trận): hồi 18% HP tối đa, xóa Thiêu Đốt và tăng +25% ATK.\n【Gran Rey Cero】 Khi đang Cuồng Nộ (hoặc 18% lúc ≥2 tầng): bắn Cero gây 310% ATK mục tiêu chính (choáng 0.7s) + 120% ATK toàn địch và hút 12% HP tối đa.\nĐiểm yếu: bị choáng làm rơi 1 tầng [Áp Lực Hư]."
        },
        content: `
        <div class="ihw-container">
            <div class="ihw-aura"></div>
            <div class="ihw-reiatsu-ring"></div>
            <div class="ihw-blade"></div>
            <div class="ihw-horn ihw-horn-l"></div>
            <div class="ihw-horn ihw-horn-r"></div>
            <div class="ihw-cero-orb"></div>
            <div class="ihw-core">
                <div class="ihw-hair"></div>
                <div class="ihw-mask"></div>
                <div class="ihw-eye ihw-eye-l"></div>
                <div class="ihw-eye ihw-eye-r"></div>
                <div class="ihw-hole"></div>
                <div class="ihw-mark">H</div>
            </div>
            <div class="ihw-spark ihw-spark-1"></div>
            <div class="ihw-spark ihw-spark-2"></div>
            <div class="ihw-spark ihw-spark-3"></div>
            <div class="ihw-getsuga"></div>
            <div class="ihw-burst"></div>
        </div>
    `
    };

    [[item, 'luc_nhan'], [chr, 'ichigo_first_zanpakuto']].forEach(function (pair) {
        var e = pair[0];
        if (rarities.some(function (r) { return r.id === e.id; })) return;
        var idx = rarities.findIndex(function (r) { return r.id === pair[1]; });
        if (idx >= 0) rarities.splice(idx + 1, 0, e);
        else rarities.push(e);
        if (typeof seedBaseShield === 'function') seedBaseShield(e);
    });

    /* ---------- Hiệu ứng "lột xác" toàn màn hình khi tiến hóa ---------- */
    window.ihwAwaken = function (text) {
        try {
            var root = document.createElement('div');
            root.className = 'ihw-awk';
            root.innerHTML =
                '<div class="ihw-awk-dark"></div><div class="ihw-awk-rays"></div>' +
                '<div class="ihw-awk-ring"></div><div class="ihw-awk-ring r2"></div><div class="ihw-awk-ring r3"></div>' +
                '<div class="ihw-awk-eye l"></div><div class="ihw-awk-eye r"></div>' +
                '<div class="ihw-awk-flash"></div><div class="ihw-awk-title">HƯ HÓA THỨC TỈNH</div>';
            document.body.appendChild(root);
            setTimeout(function () { root.remove(); }, 3600);

            var msg = document.createElement('div');
            msg.className = 'ihw-awk-msg';
            msg.innerText = text || '🩸 HOLLOW MASK VỠ TAN – ICHIGO (HOLLOW) THỨC TỈNH!! 🩸';
            document.body.appendChild(msg);
            setTimeout(function () { msg.remove(); }, 3500);
        } catch (err) { /* không làm gián đoạn luồng tiến hóa */ }
    };
})();
