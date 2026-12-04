/* =====================================================================
   PACK: ANIS (Goddess of Victory: NIKKE) – c_epic
   Nhân vật mới, đặt riêng. Nạp SAU 02-data-characters.js, TRƯỚC 02b.
   Prefix CSS: anis-  |  CSS: css/30-chars-anis.css  |  Skill: js/battle/skills-pack-anis.js
   ===================================================================== */
(function () {
    'use strict';
    if (typeof rarities === 'undefined' || rarities.some(function (r) { return r.id === 'anis_nikke'; })) return;

    var anchorIdx = rarities.findIndex(function (r) { return r.id === 'rapi_nikke'; });
    var entry = {
        id: 'anis_nikke',
        name: 'Anis',
        chance: 15,
        class: 'c_epic',
        atk: 86,
        hp: 255,
        passive: {
            name: "Sunny Rush - Xả Đạn Rực Nắng",
            desc: "Mỗi đòn đánh Anis xả thêm 1 loạt đạn phụ (30% ATK, xuyên khiên) vào kẻ địch ngẫu nhiên và nạp 1 Hype (tối đa 8; nếu Rapi còn sống cùng đội: +1.5). Đủ 8 Hype → SUNNY BARRAGE: 6 phát x 45% ATK lên kẻ địch ngẫu nhiên, phát cuối choáng mục tiêu 1.2s. Mọi phát bắn vào kẻ địch dưới 25% HP gây x1.5 (kết liễu). Sau Barrage Anis Quá Nhiệt 2 nhịp: không nạp Hype, không bắn loạt phụ. | Không Bỏ Ai Lại: mỗi khi đồng đội gục → +3 Hype, Barrage kế tiếp +25% sát thương (không cộng dồn). | Tớ Ổn Mà! (1 lần/trận): HP dưới 40% → hồi 15% HP tối đa và +2 Hype. | Điểm yếu: bị choáng mất nửa Hype, thân mỏng (HP thấp), Quá Nhiệt sau mỗi Barrage."
        },
        content: `
<div class="anis-container" data-stacks="0" data-heat="0">
    <div class="anis-aura"></div>
    <div class="anis-sun"></div>
    <div class="anis-ring anis-ring-o"></div>
    <div class="anis-ring anis-ring-i"></div>
    <div class="anis-shock"></div>
    <div class="anis-bubble"></div>
    <div class="anis-spark anis-s1"></div>
    <div class="anis-spark anis-s2"></div>
    <div class="anis-spark anis-s3"></div>
    <div class="anis-tail anis-tail-a"></div>
    <div class="anis-tail anis-tail-b"></div>
    <div class="anis-scarf"></div>
    <div class="anis-body"><div class="anis-letter">A</div></div>
    <div class="anis-pauldron"></div>
    <div class="anis-core">
        <div class="anis-hair"></div>
        <div class="anis-bang anis-bang-l"></div>
        <div class="anis-bang anis-bang-r"></div>
        <div class="anis-eye anis-eye-l"></div>
        <div class="anis-eye anis-eye-r"></div>
        <div class="anis-blush anis-blush-l"></div>
        <div class="anis-blush anis-blush-r"></div>
        <div class="anis-mouth"></div>
    </div>
    <div class="anis-ahoge"></div>
    <div class="anis-clip"></div>
    <div class="anis-gun">
        <div class="anis-smg"></div>
        <div class="anis-drum"></div>
        <div class="anis-grip"></div>
    </div>
    <div class="anis-flash"></div>
    <div class="anis-steam anis-st1"></div>
    <div class="anis-steam anis-st2"></div>
    <div class="anis-shell anis-sh1"></div>
    <div class="anis-shell anis-sh2"></div>
    <div class="anis-shell anis-sh3"></div>
    <div class="anis-pips">
        <i class="anis-pip anis-p1"></i><i class="anis-pip anis-p2"></i><i class="anis-pip anis-p3"></i><i class="anis-pip anis-p4"></i><i class="anis-pip anis-p5"></i><i class="anis-pip anis-p6"></i><i class="anis-pip anis-p7"></i><i class="anis-pip anis-p8"></i>
    </div>
</div>
        `
    };
    // Chèn ngay sau 'rapi_nikke' (thứ tự mặc định trong Bộ Sưu Tập); không thấy thì xuống cuối mảng
    if (anchorIdx >= 0) rarities.splice(anchorIdx + 1, 0, entry); else rarities.push(entry);

    if (typeof seedBaseShield === 'function') seedBaseShield(entry);
})();
