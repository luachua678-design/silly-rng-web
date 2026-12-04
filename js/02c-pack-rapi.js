/* =====================================================================
   PACK: RAPI (Goddess of Victory: NIKKE) – c_epic
   Nhân vật mới, đặt riêng. Nạp SAU 02-data-characters.js, TRƯỚC 02b.
   Prefix CSS: rpi-   |  CSS: css/30-chars-rapi.css  |  Skill: js/battle/skills-pack-rapi.js
   ===================================================================== */
(function () {
    'use strict';
    if (typeof rarities === 'undefined' || rarities.some(function (r) { return r.id === 'rapi_nikke'; })) return;

    var anchorIdx = rarities.findIndex(function (r) { return r.id === 'meitenkun_kof'; });
    var entry = {
        id: 'rapi_nikke',
        name: 'Rapi',
        chance: 15,
        class: 'c_epic',
        atk: 92,
        hp: 280,
        passive: {
            name: "Red Hood - Tập Hỏa Tuyệt Đối",
            desc: "Mỗi đòn đánh nạp 1 Đạn Đỏ (tối đa 5). Đủ 5 Đạn → bắn 3 phát liên thanh: phát 1 (85% ATK, 100% mục tiêu chính) xuyên giáp, xóa khiên mục tiêu và đổi 50% khiên đó thành sát thương (tối đa +100% ATK); phát 2 (85% ATK) lên kẻ địch ngẫu nhiên; phát 3 truy sát kẻ địch có %HP thấp nhất (85% ATK, x1.6 nếu dưới 35% HP). | Lệnh Của Chỉ Huy: đồng đội HP dưới 35% → Rapi chuyển toàn bộ khiên của mình + 15% HP tối đa của đồng đội đó thành Khiên cho họ, Rapi chịu 5% HP tối đa (không chết), hồi chiêu 10s. | Ý Chí Chỉ Huy (1 lần/trận): HP Rapi dưới 30% → +20% ATK vĩnh viễn, nạp đầy 5 Đạn ngay. | Điểm yếu: bị choáng làm mất 3 Đạn Đỏ, thân mỏng (HP thấp), khởi động chậm."
        },
        content: `
<div class="rpi-container" data-stacks="0">
    <div class="rpi-aura"></div>
    <div class="rpi-ring rpi-ring-o"></div>
    <div class="rpi-ring rpi-ring-i"></div>
    <div class="rpi-shock"></div>
    <div class="rpi-bubble"></div>
    <div class="rpi-ember rpi-e1"></div>
    <div class="rpi-ember rpi-e2"></div>
    <div class="rpi-ember rpi-e3"></div>
    <div class="rpi-tail rpi-tail-a"></div>
    <div class="rpi-tail rpi-tail-b"></div>
    <div class="rpi-cape"></div>
    <div class="rpi-body"><div class="rpi-letter">R</div></div>
    <div class="rpi-pauldron"></div>
    <div class="rpi-core">
        <div class="rpi-hood"></div>
        <div class="rpi-bang rpi-bang-l"></div>
        <div class="rpi-bang rpi-bang-r"></div>
        <div class="rpi-eye rpi-eye-l"></div>
        <div class="rpi-eye rpi-eye-r"></div>
        <div class="rpi-mouth"></div>
    </div>
    <div class="rpi-gun">
        <div class="rpi-rifle"></div>
        <div class="rpi-scope"></div>
        <div class="rpi-mag"></div>
    </div>
    <div class="rpi-flash"></div>
    <div class="rpi-shell rpi-sh1"></div>
    <div class="rpi-shell rpi-sh2"></div>
    <div class="rpi-pips">
        <i class="rpi-pip rpi-p1"></i><i class="rpi-pip rpi-p2"></i><i class="rpi-pip rpi-p3"></i><i class="rpi-pip rpi-p4"></i><i class="rpi-pip rpi-p5"></i>
    </div>
</div>
        `
    };
    // Chèn ngay sau 'meitenkun_kof' (thứ tự mặc định trong Bộ Sưu Tập); không thấy thì xuống cuối mảng
    if (anchorIdx >= 0) rarities.splice(anchorIdx + 1, 0, entry); else rarities.push(entry);

    if (typeof seedBaseShield === 'function') seedBaseShield(entry);
})();
