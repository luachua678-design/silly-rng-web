const rarities = [{
        id: 'kazuya_uncommon',
        name: "Kazuya Kinoshita",
        chance: 236,
        class: "c_uncommon",
        atk: 15,
        hp: 10,
        content: `<div class="kazuya-container"><div class="kazuya-body">K</div><div class="kazuya-phone"></div></div> `
    },
    {
        id: 'kazuya_sincere_hero',
        name: "Kazuya Kinoshita (Rental Hero: Lời Thề Chân Thật)",
        chance: 0,
        class: "c_epic",
        atk: 90,
        hp: 260,
        passive: {
            name: "Lời Nói Dối Hóa Thật",
            desc: "24% tỷ lệ mỗi đòn đánh thi triển [Diễn Xuất Thật Lòng]: gây 200% ATK và làm choáng 1s mục tiêu chính, bọc Khiên 6% HP tối đa của Kazuya cho toàn đội, tự hồi 5% HP và nhận 1 tầng Chân Tâm (+5% ATK, tối đa 5 tầng). Nếu Chizuru Mizuhara còn sống trong đội: sát thương lên 250% ATK và hồi 10% HP. Một lần mỗi trận, khi HP xuống dưới 35%, Kazuya bùng nổ [Dũng Khí Không Còn Nói Dối]: gây 120% ATK và choáng 1.2s TOÀN BỘ kẻ địch, tự bọc Khiên 35% HP tối đa và tăng 25% ATK vĩnh viễn."
        },
        evolvedOnly: true,
        evolveFrom: 'kazuya_uncommon',
        content: `
        <div class="kzh-container">
            <div class="kzh-rune-ring"></div>
            <div class="kzh-aura"></div>
            <div class="kzh-wings"><i class="kzh-w1"></i><i class="kzh-w2"></i></div>
            <div class="kzh-lightning"><i class="kzh-b1"></i><i class="kzh-b2"></i><i class="kzh-b3"></i></div>
            <div class="kzh-shockwave"></div>
            <div class="kzh-burst"></div>
            <div class="kzh-phone"></div>
            <div class="kzh-body">K</div>
            <div class="kzh-heart">♥</div>
        </div>
    `
    },
    {
        id: 'chizuru_rental',
        name: "Chizuru Mizuhara",
        chance: 10,
        class: "c_legendary",
        atk: 140,
        hp: 450,
        passive: {
            name: "Bạn Gái Thuê Hoàn Hảo",
            desc: "22% tỷ lệ gửi [Nụ Hôn Tỏa Sáng] gây Mê Hoặc (Choáng 1.5s) và 150% ATK lên mục tiêu chính. Đồng thời cổ vũ tinh thần: Hồi 15% HP cho đồng đội yếu nhất và bọc Khiên Tình Yêu (10% HP tối đa) cho toàn đội. NẾU HP dưới 35%, Chizuru lật bài ngửa bộc lộ [Cá Tính Thật]: Tính phí dịch vụ cực gắt, tát bay mọi lớp Khiên của mục tiêu chính, gây 350% ATK Sát thương chuẩn (Choáng 2s) và tự thu tiền bồi thường để hồi 25% HP."
        },
        content: `
        <div class="cz-container">
            <div class="cz-love-aura"></div>
            
            <div class="cz-hearts-orbit">
                <i class="cz-h1">♥</i><i class="cz-h2">♥</i><i class="cz-h3">♥</i>
            </div>
            
            <div class="cz-kiss-projectile">💋</div>
            <div class="cz-bill-storm">
                <i class="cz-b1">💸</i><i class="cz-b2">💸</i><i class="cz-b3">💸</i><i class="cz-b4">💸</i>
            </div>
            <div class="cz-slap-impact"></div>

            <div class="cz-core">
                <div class="cz-hair"></div>
                <div class="cz-blush"></div>
                C
            </div>
        </div>
    `
    },
    {
        id: 'khoga',
        name: "Khô gà",
        chance: 236,
        class: "c_uncommon",
        atk: 5,
        hp: 100,
        content: `<div class="khoga-container"><div class="tiny-chicken">🐥</div><div class="tiny-chicken" style="animation-name: chicken-orbit-2;">🐥</div><div class="khoga-core">K</div></div>`
    },
    {
        id: 'doraemon_rng',
        name: "Doraemon",
        chance: 120,
        class: "c_uncommon",
        atk: 15,
        hp: 90,
        content: `<div class="dora-container"><div class="copter-v3"><div class="blades"></div><div class="shaft"></div></div><div class="dora-fx dora-smoke">💨</div><div class="dora-fx dora-stars">💫</div><div class="dora-fx dora-dust">💨</div><div class="dora-body-v3"><div class="dora-face-normal">D</div><div class="dora-face-hurt">>_<</div></div></div>`
    },
    {
        id: 'doraemon_chrono',
        name: "Doraemon (Chiến Binh Thời Không)",
        chance: 0,
        class: "c_epic",
        atk: 80,
        hp: 290,
        evolvedOnly: true,
        evolveFrom: 'doraemon_rng',
        passive: {
            name: "Túi Thần Kỳ – Bảo Bối Tối Thượng",
            desc: "【Đại Bác Không Khí】 25% tỷ lệ khi tấn công: bắn 220% ATK vào mục tiêu chính và Choáng 0.5s.\n【Cổng Thần Kỳ】 Mỗi lần kích hoạt, tạo Khiên 6% HP tối đa cho toàn đội.\n【Khăn Trải Bàn Thời Gian】 Một lần mỗi trận, khi HP < 35%: hồi 25% HP tối đa và nhận khiên 10% HP."
        },
        content: `
<div class="dmx-container">
    <div class="dmx-portal"></div>
    <div class="dmx-rune-ring"><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span><span>✧</span></div>
    <div class="dmx-aura"></div>
    <div class="dmx-wing dmx-wing-l"></div>
    <div class="dmx-wing dmx-wing-r"></div>
    <div class="dmx-bolt dmx-bolt1"></div>
    <div class="dmx-bolt dmx-bolt2"></div>
    <div class="dmx-copter"><div class="dmx-blades"></div><div class="dmx-shaft"></div></div>
    <div class="dmx-body">
        <div class="dmx-eye"></div>
        <span class="dmx-letter">D</span>
        <div class="dmx-bell"></div>
    </div>
    <div class="dmx-shockwave"></div>
</div>`
    },
    {
        id: 'hzdfen',
        name: "Dan Heng PT (Chibi)",
        chance: 80,
        class: "c_rare",
        atk: 35,
        hp: 150,
        passive: {
            name: "Khiên Vảy Rồng",
            desc: "20% tỷ lệ khi tấn công tạo khiên cho 2 đồng đội ngẫu nhiên (không phải bản thân) với lượng khiên bằng 5% máu tối đa của họ."
        },
        content: `
<div class="dhpt-chibi-container">
    <!-- Khiên nhỏ bay xung quanh -->
    <div class="dhpt-chibi-shields">
        <div class="chibi-shield chibi-shield1"></div>
        <div class="chibi-shield chibi-shield2"></div>
        <div class="chibi-shield chibi-shield3"></div>
    </div>
    <!-- Cây thương nhỏ -->
    <div class="dhpt-chibi-spear"></div>
    <!-- Avatar chính với 2 sừng -->
    <div class="dhpt-chibi-core">DH</div>
</div>`
    },
    {
        id: 'dheng',
        name: "Dan Heng PT",
        chance: 15,
        class: "c_epic",
        atk: 65,
        hp: 250,
        passive: {
            name: "Long Hồn Bảo Hộ",
            desc: "18% tỷ lệ [Địa Long Trấn Thế]: Dậm thương gây 220% ATK + Choáng 1.2s lên kẻ địch ATK cao nhất, 90% ATK lan cho còn lại, toàn đội nhận Khiên 12% HP. Tổng khiên của đội chuyển thành 15% sát thương chuẩn (tối đa 300% ATK) lên mọi kẻ địch."
        },
        content: `
<div class="dhpt-container">
    <div class="dhpt-ground"></div>
    <div class="dhpt-aura"></div>
    <div class="dhpt-bond"></div>
    
    <!-- Hiệu ứng dậm thương -->
    <div class="dhpt-stomp">
        <div class="stomp-wave"></div>
        <div class="stomp-wave stomp-wave2"></div>
        <div class="stomp-wave stomp-wave3"></div>
    </div>
    
    <!-- Khiên bay xung quanh -->
    <div class="dhpt-shields">
        <div class="shield-piece shield1"></div>
        <div class="shield-piece shield2"></div>
        <div class="shield-piece shield3"></div>
        <div class="shield-piece shield4"></div>
        <div class="shield-piece shield5"></div>
        <div class="shield-piece shield6"></div>
    </div>
    
    <!-- Đá nhỏ lơ lửng -->
    <div class="dhpt-stones">
        <div class="dhpt-stone dhpt-stone1"></div>
        <div class="dhpt-stone dhpt-stone2"></div>
        <div class="dhpt-stone dhpt-stone3"></div>
        <div class="dhpt-stone dhpt-stone4"></div>
        <div class="dhpt-stone dhpt-stone5"></div>
        <div class="dhpt-stone dhpt-stone6"></div>
        <div class="dhpt-stone dhpt-stone7"></div>
        <div class="dhpt-stone dhpt-stone8"></div>
    </div>
    
    <!-- Cây thương -->
    <div class="dhpt-spear"></div>
    
    <!-- Avatar chính với 2 sừng -->
    <div class="dhpt-core">DH</div>
              <!-- ===== SKILL: ĐỊA LONG TRẤN THẾ ===== -->
    <div class="dhpt-sk-rune"></div>
    <div class="dhpt-sk-charge"></div>
    <div class="dhpt-sk-afterimage"></div>
    <div class="dhpt-sk-pillars">
        <div class="dhpt-sk-pillar dhpt-sk-pillar1"></div>
        <div class="dhpt-sk-pillar dhpt-sk-pillar2"></div>
        <div class="dhpt-sk-pillar dhpt-sk-pillar3"></div>
    </div>
    <div class="dhpt-sk-ring"></div>
    <div class="dhpt-sk-ring dhpt-sk-ring2"></div>
    <div class="dhpt-sk-dome"></div>
    <div class="dhpt-sk-sparks"></div>
    <div class="dhpt-sk-flash"></div>
</div>`
    },
    {
        id: 'midnon1',
        name: "Phainon (Chibi)",
        chance: 15,
        class: "c_epic",
        atk: 65,
        hp: 250,
        passive: {
            name: "Kế Thừa Ý Chí",
            desc: "Khi tử trận, nếu còn ít nhất 2 đồng đội, buff 150% ATK và 150% HP cho 1 đồng đội ngẫu nhiên còn sống. Ngoài ra 20% tỷ lệ khi tấn công thi triển [Bình Minh Vỡ Vụn]: chém chữ X 2 nhát × 110% ATK lên kẻ địch có % máu thấp nhất (nếu còn dưới 30% máu sẽ nhận thêm 150% ATK sát thương chuẩn), đồng thời đồng đội yếu nhất hồi 10% HP và nhận +8% ATK (tối đa 3 tầng)."
        },
        content: `<div class="phainon-chibi-container"><div class="phainon-chibi-halo"></div><div class="phainon-chibi-sparkles"><div class="p-sparkle ps1"></div><div class="p-sparkle ps2"></div><div class="p-sparkle ps3"></div></div><!-- ===== SKILL: BÌNH MINH VỠ VỤN ===== --><div class="phch-sk-flare"></div><div class="phch-sk-charge"></div><div class="phch-sk-motes"></div><div class="phch-sk-sword"></div><div class="phch-sk-afterimage"></div><div class="phch-sk-slash phch-sk-slash1"></div><div class="phch-sk-slash phch-sk-slash2"></div><div class="phch-sk-dawn"></div><div class="phch-sk-ring"></div><div class="phch-sk-feathers"></div><div class="phch-sk-flash"></div><div class="phainon-chibi-core">P</div></div>`
    },
    {
        id: 'midnon2',
        name: "Phainon (Radiant Vanguard)",
        chance: 10,
        class: "c_legendary",
        atk: 285,
        hp: 450,
        passive: {
            name: "Thánh Tích Phán Quyết",
            desc: "22% tỷ lệ vung Lưỡi Kiếm Quang Minh, chém 3 kẻ địch ngẫu nhiên gây 180% ATK. NẾU HP dưới 40%, Phainon thức tỉnh rực rỡ, triệu hồi Thánh Kiếm giáng từ cửu thiên: Gây 380% ATK lên mục tiêu chính (Choáng 1.5s) và 150% ATK sát thương lan. Ánh sáng thanh tẩy sẽ xóa toàn bộ hiệu ứng Thiêu Đốt của đồng minh và bọc Khiên 15% HP tối đa cho toàn đội."
        },
        content: `
        <div class="phainon-v2-container">
            <div class="pn-holy-aura"></div>
            <div class="pn-wings">
                <div class="pn-wing pn-w-left"></div>
                <div class="pn-wing pn-w-right"></div>
            </div>
            
            <div class="pn-divine-ring"></div>
            
            <div class="pn-sword-container">
                <div class="pn-sword"></div>
            </div>
            
            <div class="pn-smite-strike"></div>
            <div class="pn-smite-flash"></div>
            
            <div class="pn-core">
                <div class="pn-halo"></div>
                P
            </div>
        </div>
    `
    },
    {
        id: 'midnon3',
        name: "Phainon (Ultimate)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 550,
        passive: {
            name: "Hố Đen Tuyệt Đối",
            desc: "20% tỷ lệ nén không gian tạo Hố Đen hút TOÀN BỘ kẻ địch, gây 280% ATK. Nếu kẻ địch có HP dưới 30%, nghiền nát chúng ngay lập tức bằng sát thương chuẩn. Chuyển hóa 30% tổng sát thương gây ra thành Khiên Hư Vô bọc cho toàn đội."
        },
        content: `
        <div class="phainon-ult-container">
            <div class="pu-wings">
                <div class="pu-wing w-left"></div>
                <div class="pu-wing w-right"></div>
            </div>
            <div class="pu-vortex-layer">
                <div class="pu-vortex v1"></div>
                <div class="pu-vortex v2"></div>
            </div>
            <div class="pu-blackhole"></div>
            <div class="pu-explosion"></div>
            <div class="pu-particles">
                <i class="pup1"></i><i class="pup2"></i><i class="pup3"></i><i class="pup4"></i><i class="pup5"></i>
            </div>
            <div class="pu-core">P</div>
        </div>
    `
    },
    {
        id: 'acheron',
        name: "Acheron (Nihility)",
        chance: 1,
 // Nâng lên hàng Mythic Tối Thượng
        class: "c_mythic",
        atk: 560,
        hp: 480,
        passive: {
            name: "Tàn Mộng Khấp Huyết (Slashed Dream)",
            desc: "Acheron chém thường gây 200% ATK và gán 1 tầng [Tàn Mộng]. Khi đạt 3 tầng hoặc HP dưới 35%, cô rút kiếm Vô Tưởng: Xóa bỏ hoàn toàn lớp Khiên của TẤT CẢ kẻ địch, đình trệ thời gian (Choáng 1.5s), gây 450% ATK sát thương chuẩn toàn sân và nhuộm đỏ chiến trường. Acheron tự nhận Khiên Hư Vô bằng 25% HP tối đa."
        },
        content: `
        <div class="ach-v2-container">
            <div class="ach-void-domain"></div>
            <div class="ach-blackhole"></div>
            <div class="ach-red-tears">
                <i class="rt1"></i><i class="rt2"></i><i class="rt3"></i><i class="rt4"></i>
            </div>
            
            <div class="ach-katana-silhouette"></div>
            <div class="ach-dimension-slash"></div>
            <div class="ach-shatter-glass"></div>
            
            <div class="ach-core">
                <div class="ach-eyes"></div>
                A
            </div>
        </div>
    `
    },
    {
    id: 'castorice_hsr',
    name: "Castorice",
    chance: 1,
 // Tỷ lệ Mythic
    class: "c_mythic",
    atk: 430, // Sát thương vừa phải, ưu tiên tiện ích
    hp: 560, // Trâu nhất tier Mythic — trụ được cho cơ chế hiến tế HP
    passive: {
        name: "Nhật Ký Tang Lễ & Sự Thức Tỉnh Của Mydei",
        desc: "22% tỷ lệ hát 'Điệu Rước Hồn': gây 220% ATK lên mục tiêu, gán Ai Ca (Chảy máu 12% ATK/s, 3 tầng) và truyền 50% sát thương gây ra thành HP hồi cho đồng đội yếu nhất. Khi đạt 3 tầng Ai Ca HOẶC HP dưới 35%, Castorice tự hiến tế 15% HP tối đa để đánh thức Mydei: xóa khiên toàn bộ kẻ địch, gây 320% ATK sát thương xuyên giáp lên TẤT CẢ, làm choáng 1.8s, đồng thời hồi đầy HP + khiên 25% HP tối đa cho đồng đội hấp hối nhất."
    },
    content: `
    <div class="cst-container">
        <div class="cst-void-aura"></div>
        <div class="cst-dirge-ring"></div>

        <div class="cst-mydei-shadow"></div>

        <div class="cst-soul-motes">
            <i class="cst-sm sm1"></i><i class="cst-sm sm2"></i>
            <i class="cst-sm sm3"></i><i class="cst-sm sm4"></i>
        </div>

        <div class="cst-scythe"></div>
        <div class="cst-slash-trail"></div>

        <!-- ===== SKILL CAST FX (thêm mới) ===== -->
        <div class="cst-skill-rune"></div>
        <div class="cst-skill-aura"></div>
        <div class="cst-skill-portal"></div>
        <div class="cst-skill-afterimage"></div>
        <div class="cst-skill-slash"></div>
        <div class="cst-skill-shock"></div>
        <div class="cst-skill-burst"></div>
        <div class="cst-skill-petals"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="cst-skill-pips"><i></i><i></i><i></i></div>

        <div class="cst-core">
            <div class="cst-hair"></div>
            <div class="cst-eyes"></div>
            C
        </div>
    </div>
`
},
    {
        id: 'bailu_hsr',
        name: 'Bailu',
        chance: 10,
        class: 'c_legendary',
        atk: 80,
        hp: 380,
        passive: {
            name: 'Sấm Sét Cứu Chữa',
            desc: "Mỗi lượt, Bailu có 25% tỷ lệ phóng tia sét chữa lành, hồi 15% HP tối đa cho đồng đội (không tính bản thân) có tỷ lệ HP thấp nhất. Nếu đồng đội đó dưới 40% HP, tỷ lệ tăng lên 50% và họ nhận thêm Khiên 10% HP tối đa. Cứ mỗi 3 lượt, Bailu kích hoạt [Tinh Hoa Bạch Lộ]: hồi 20% HP tối đa cho toàn đội và tăng 15% ATK trong 2 lượt. Ngoài ra, mỗi lượt có 16% tỷ lệ (hồi chiêu 3 lượt) thi triển [Bạch Long Thiên Lôi]: rồng sét giáng xuống tối đa 3 kẻ địch, gây 150% ATK lên mục tiêu chính (Choáng 0.8s) và 70% ATK lên 2 mục tiêu phụ, kèm Thiêu Đốt 6% ATK/s trong 2s; mục tiêu đang bị Thiêu Đốt chịu thêm 25% sát thương. Sau đó hồi 22% HP tối đa cho đồng đội yếu máu nhất, bọc Khiên 12% HP tối đa cho họ và Khiên 6% HP tối đa cho các đồng đội còn lại."
        },
        content: `
        <div class="bailu-container">
            <div class="bailu-aura"></div>
            <div class="bailu-lightning-ring"></div>
            <div class="bailu-body">
                <div class="bailu-hair"></div>
                <div class="bailu-face">
                    <div class="bailu-eye left"></div>
                    <div class="bailu-eye right"></div>
                    <div class="bailu-mouth"></div>
                </div>
                <div class="bailu-robe"></div>
                <div class="bailu-tail"></div>
                <div class="bailu-symbol">⚡</div>
            </div>
            <div class="bailu-heal-burst"></div>
            <div class="bailu-buff-aura"></div>
            <!-- Bạch Long Thiên Lôi (skill FX) -->
            <div class="bailu-ult-rune"><i></i></div>
            <div class="bailu-ult-halo"></div>
            <div class="bailu-ult-afterimage"></div>
            <div class="bailu-ult-beam"></div>
            <div class="bailu-ult-dragon">🐉</div>
            <div class="bailu-ult-flash"></div>
            <div class="bailu-ult-shock s1"></div>
            <div class="bailu-ult-shock s2"></div>
            <div class="bailu-ult-sparks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
    `
    },
    {
        id: 'inosuke_mythic',
        name: "Inosuke Hashibira",
        chance: 1,

        class: "c_mythic",
        atk: 470,
        hp: 580,
        passive: {
            name: "Hơi Thở Quái Thú & Bản Năng Hoang Dã",
            desc: "20% tỷ lệ tung [Thức thứ 1: Xuyên Bạt] đâm chéo 2 kiếm, gây 240% ATK lên mục tiêu chính và Phá Khiên. NẾU HP dưới 40%, Inosuke bộc phát Bản Năng Thú Dữ, thi triển [Thức thứ 3: Cuồng Liệt]: Lướt điên cuồng và chém ngẫu nhiên 5 nhát vào đội hình địch (mỗi nhát 150% ATK), gây hiệu ứng Chảy Máu (10% ATK/s). Nhờ cơ thể dẻo dai, cậu tự hồi 20% HP tối đa và tăng 15% ATK vĩnh viễn. (Synergy: Nếu có Tanjiro hoặc Zenitsu, máu ganh đua nổi lên, Inosuke được tăng thêm 20% lượng Khiên nhận được từ mọi nguồn)."
        },
        content: `
        <div class="inosuke-container">
            <div class="ino-beast-aura"></div>
            
            <div class="ino-radar-waves">
                <div class="ino-wave w1"></div>
                <div class="ino-wave w2"></div>
            </div>

            <div class="ino-dust-trail">
                <i class="idt1"></i><i class="idt2"></i><i class="idt3"></i>
            </div>
            
            <div class="ino-slashes">
                <div class="ino-slash is1"></div>
                <div class="ino-slash is2"></div>
                <div class="ino-slash is3"></div>
                <div class="ino-slash is4"></div>
                <div class="ino-slash is5"></div>
            </div>
            
            <div class="ino-swords">
                <div class="ino-sword left"></div>
                <div class="ino-sword right"></div>
            </div>
            
            <div class="ino-core">
                <div class="ino-boar-ears">
                    <div class="ear el"></div>
                    <div class="ear er"></div>
                </div>
                <div class="ino-boar-eyes"></div>
                <div class="ino-boar-snout"></div>
            </div>
        </div>
    `
    },
    {
        id: 'happy_zenitsu_rework',
        name: "Happy Zenitsu",
        chance: 80,
        class: "c_rare",
        atk: 85,
        hp: 240,
        passive: {
            name: "Phích Lịch Ái Tình (Godspeed Simp)",
            desc: "22% tỷ lệ bộc phát sức mạnh tình yêu: Lướt chớp nhoáng chém 3 kẻ địch ngẫu nhiên gây 120% ATK mỗi nhát và làm choáng 0.5s. ĐẶC BIỆT: NẾU CÓ NEZUKO trong đội, sát thương mỗi nhát tăng lên 200% ATK, đồng thời lập tức buff cho Nezuko một lớp Khiên bằng 25% HP tối đa của cậu và hồi 15% HP cho cô bé."
        },
        content: `
        <div class="hz-rework-container">
            <div class="hz-love-aura"></div>
            <div class="hz-lightning-burst">
                <i class="hz-bolt hb1"></i><i class="hz-bolt hb2"></i><i class="hz-bolt hb3"></i>
            </div>
            <div class="hz-dash-trails">
                <div class="hz-trail ht1"></div>
                <div class="hz-trail ht2"></div>
                <div class="hz-trail ht3"></div>
            </div>
            <div class="hz-core">
                <div class="hz-heart-eyes">
                    <span class="eye left">💖</span>
                    <span class="eye right">💖</span>
                </div>
                <div class="hz-smile"></div>
            </div>
        </div>
    `
    },
    {
        id: 'gojf',
        name: "Zenitsu",
        chance: 10,
        class: "c_legendary",
        atk: 140,
        hp: 310,
        passive: {
            name: "⚡ Lôi Độn Lục Liên (Thunderclap & Flash - Sixfold)",
            desc: "25% tỷ lệ khi tấn công: Zenitsu tụ lực rồi lao đi với tốc độ ánh sáng, chém 3 kẻ địch ngẫu nhiên (mỗi nhát 180% ATK), nhát cuối gây 220% ATK và Choáng 0.5s. Toàn bộ chiến trường rực sáng tia sét, Zenitsu để lại tàn ảnh và trở về vị trí."
        },
        content: `
        <div class="zenitsu-pro-container">
            <div class="zen-pro-electricity"></div>
            <div class="zen-pro-bolts">
                <div class="zp-bolt zpb1"></div>
                <div class="zp-bolt zpb2"></div>
                <div class="zp-bolt zpb3"></div>
                <div class="zp-bolt zpb4"></div>
                <div class="zp-bolt zpb5"></div>
                <div class="zp-bolt zpb6"></div>
            </div>
            <!-- Các phần tử dành riêng cho kỹ năng (mặc định ẩn) -->
            <div class="zen-skill-flash"></div>
            <div class="zen-skill-slash"></div>
            <div class="zen-skill-trail"></div>
            <div class="zen-skill-impact"></div>
            <div class="zenitsu-pro-core">⚡</div>
        </div>
    `
    },
    {
        id: 'zpow',
        name: "Zenitsu awaken",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 380,
        passive: {
            name: "Phích Lịch Nhất Thiểm: Lục Liên",
            desc: "22% tỷ lệ vào thế Rút Kiếm (Iaijutsu). Biến thành tia chớp chém mục tiêu chính 280% ATK, lướt qua 2 kẻ địch khác gây 120% ATK, làm choáng tất cả mục tiêu trúng đòn 0.8s. Sau khi xuất chiêu, tự tạo khiên Điện Từ bằng 15% HP tối đa."
        },
        content: `
        <div class="zenitsu-mythic-container">
            <div class="zen-zpow-darken"></div>
            <div class="zenitsu-charge-aura"></div>
            <div class="zenitsu-lightning">
                <div class="lightning-particle lp1"></div>
                <div class="lightning-particle lp2"></div>
                <div class="lightning-particle lp3"></div>
                <div class="lightning-particle lp4"></div>
                <div class="lightning-particle lp5"></div>
                <div class="lightning-particle lp6"></div>
                <div class="lightning-particle lp7"></div>
                <div class="lightning-particle lp8"></div>
            </div>
            <div class="zen-zpow-slash"></div>
            <div class="zenitsu-trail">
                <div class="trail-piece trail1"></div>
                <div class="trail-piece trail2"></div>
                <div class="trail-piece trail3"></div>
                <div class="trail-piece trail4"></div>
                <div class="trail-piece trail5"></div>
            </div>
            <div class="zenitsu-burst">
                <div class="burst burst1"></div>
                <div class="burst burst2"></div>
                <div class="burst burst3"></div>
            </div>
            <div class="zenitsu-core-wrapper">
                <div class="zenitsu-core">⚡</div>
            </div>
        </div>
    `
    },
    {
        id: 'gojfwww',
        name: "Nezuko (Demon)",
        chance: 10,
        class: "c_legendary",
        atk: 210,
        hp: 420,
        passive: {
            name: "Huyết Quỷ Thuật: Bộc Huyết",
            desc: "22% tỷ lệ nén máu độc và kích nổ Bộc Huyết, gây 240% ATK lên 2 kẻ địch ngẫu nhiên, đồng thời Thiêu Đốt chúng (12% ATK/s trong 3s). Ngọn lửa thanh tẩy tự hồi 15% HP tối đa cho Nezuko và 10% HP cho đồng đội thấp máu nhất. NẾU có Tanjiro trong đội: Huyết Quỷ Thuật bùng nổ cực đại (380% ATK) và bọc Khiên Huyết bằng 20% HP bảo vệ cho anh trai."
        },
        content: `
        <div class="nzk-aw-container">
            <div class="nzk-blood-aura"></div>
            <div class="nzk-explosion-ring"></div>
            
            <div class="nzk-bakketsu-flames">
                <i class="nf1"></i><i class="nf2"></i><i class="nf3"></i><i class="nf4"></i><i class="nf5"></i>
            </div>
            
            <div class="nzk-tattoos"></div>
            
            <div class="nzk-core">
                <div class="nzk-horn"></div>
                <div class="nzk-eyes">
                    <span></span><span></span>
                </div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'nezuko_kamado',
        name: "Nezuko Kamado",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 750,
        passive: {
            name: "Huyết Quỷ Thuật: Bộc Huyết",
            desc: "24% tỷ lệ ép máu bùng nổ: Gây 280% ATK sát thương AoE lên toàn bộ kẻ địch, kèm theo Thiêu Đốt (15% ATK/s trong 3s). Ngọn lửa thanh tẩy giải trừ toàn bộ hiệu ứng Thiêu Đốt cho đồng đội và tạo Khiên máu 20% HP tối đa. Nếu có Tanjiro trong đội, sát thương bùng nổ tăng vọt thành 400% ATK."
        },
        content: `
        <div class="nezuko-container">
            <div class="nezuko-pink-aura"></div>
            <div class="nzk-base-charge-ring"></div>
            <div class="nezuko-blood-flame-burst"></div>
            <div class="nezuko-core">
                <div class="nezuko-bamboo-seal"></div>
                禰
            </div>
        </div>
    `
    },
    {
        id: 'zpowjj',
        name: "Zen x Nezuko",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 550,
        passive: {
            name: "Hỏa Lôi Thần: Bộc Huyết Trảm",
            desc: "22% tỷ lệ kết hợp Sấm Sét và Huyết Quỷ Thuật: Zenitsu lướt đi gây 280% ATK lên mục tiêu chính (Choáng 1.2s) và 150% ATK lên 2 mục tiêu phụ. Nezuko kích nổ tàn ảnh thiêu đốt chúng (15% ATK/s trong 3s). Nhờ sự gắn kết, cả hai tự hồi 15% HP tối đa và tạo Khiên 15% HP."
        },
        content: `
        <div class="zn-container">
            <div class="zn-blood-thunder-aura"></div>
            <div class="zn-group">
                <div class="zn-trail"></div>
                <div class="zn-lightning"></div>
                <div class="zn-z">Z</div>
                <div class="zn-n">N</div>
            </div>
            <div class="zn-dual-slash"></div>
            <div class="zn-impact-burst"></div>
        </div>
    `
    },
    {
        id: 'tanjiro_water_breathing',
        name: 'Tanjiro (Water Breathing)',
        chance: 15,
        class: 'c_epic',
        atk: 145,
        hp: 320,
        passive: {
            name: 'Hơi Thở Nước: Lưu Ly',
            desc: "Mỗi đòn đánh tích 1 tầng Hơi Thở Nước (tối đa 5). 25% tỷ lệ mỗi đòn tung [Thủy Diện Trảm]: 180% ATK lên mục tiêu chính (xuyên Khiên) và 80% ATK lên 2 kẻ địch khác. Khi đủ 5 tầng, đòn đánh đó bùng nổ thành [Thủy Chiến Trảm]: 220% ATK lên mục tiêu chính (xuyên Khiên) và 110% ATK lên 2 kẻ địch khác, tự hồi 15% HP tối đa rồi xóa toàn bộ tầng. Mỗi khi tung chiêu mà HP ≤ 40%, Tanjiro nhận thêm Khiên bằng 18% HP tối đa; nếu đó là Thủy Chiến Trảm thì còn phá sạch Khiên của mục tiêu chính (sát thương chuẩn)."
        },
        content: `
        <div class="tanjiro-water-container">
            <div class="tw-aura"></div>
            <div class="tw-ring"></div>
            <div class="tw-sword"></div>
            <div class="tw-slash-trail"></div>
            <div class="tw-water-splash"></div>
            <div class="tw-core">T</div>
        </div>
    `
    },
    {
        id: 'tanjiro_mythic',
        name: "Tanjiro (Sun Breathing)",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 450,
        passive: {
            name: "Hinokami Kagura (Hỏa Thần Thần Lạc)",
            desc: "22% tỷ lệ mỗi đòn đánh vận sức [Bích La Thiên]: vung kiếm rạch vòng tròn lửa, gây 250% ATK lên 2 kẻ địch ngẫu nhiên và Thiêu Đốt (10% ATK/s trong 3s). NẾU CÓ NEZUKO (Demon) trong đội: chiêu thăng hoa thành [Nhật Vựng Trá Đầu - Vũ Điệu Hỏa Long]: phá sạch Khiên, gây 380% ATK lên 3 kẻ địch (kèm Thiêu Đốt) và tự tạo Khiên 15% HP tối đa. Mỗi lần xuất chiêu tích 1 Điệu Vũ; lần xuất chiêu thứ 3 kích hoạt thêm [Viên Vũ]: sau khoảng 1.3s quét vòng chém 160% ATK lên TOÀN BỘ kẻ địch (Thiêu Đốt 8% ATK/s trong 3s) và hồi 8% HP tối đa, rồi xóa Điệu Vũ."
        },
        content: `
        <div class="tanjiro-mythic-container">
            <div class="tanjiro-sun-aura"></div>
            <div class="tanjiro-fire-wheel"></div>
            <div class="tanjiro-trails"></div>
            
            <div class="tanj-charge-ring"></div>
            <div class="tanj-dragon-halo"></div>
            <div class="tanj-sun-burst"></div>

            <!-- ===== HINOKAMI KAGURA: SKILL FX (thêm mới) ===== -->
            <div class="tkg-aura"></div>
            <div class="tkg-rune"></div>
            <div class="tkg-dragon"></div>
            <div class="tkg-slash tkg-slash-a"></div>
            <div class="tkg-slash tkg-slash-b"></div>
            <div class="tkg-slash tkg-slash-c"></div>
            <div class="tkg-afterimage tkg-afterimage-1"></div>
            <div class="tkg-afterimage tkg-afterimage-2"></div>
            <div class="tkg-shockwave"></div>
            <div class="tkg-flash"></div>
            <div class="tkg-sparks">
                <i class="tkg-spark" style="--dx:-46px;--dy:-38px"></i>
                <i class="tkg-spark" style="--dx:44px;--dy:-44px"></i>
                <i class="tkg-spark" style="--dx:58px;--dy:6px"></i>
                <i class="tkg-spark" style="--dx:36px;--dy:46px"></i>
                <i class="tkg-spark" style="--dx:-40px;--dy:42px"></i>
                <i class="tkg-spark" style="--dx:-60px;--dy:-2px"></i>
            </div>

            <div class="tanjiro-embers">
                <div class="t-ember te1"></div>
                <div class="t-ember te2"></div>
                <div class="t-ember te3"></div>
                <div class="t-ember te4"></div>
                <div class="t-ember te5"></div>
            </div>
            <div class="tanjiro-core">
                <div class="tanjiro-scar"></div>
                T
            </div>
        </div>
    `
    },
    {
        id: 'rengoku_mythic',
        name: "Rengoku Kyojuro",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 460,
        passive: {
            name: "Luyện Ngục & Trái Tim Rực Lửa",
            desc: "20% tỷ lệ mỗi đòn đánh tung [Viêm Hổ]: lao tới gây 240% ATK lên 2 kẻ địch ngẫu nhiên + Thiêu Đốt (12% ATK/s trong 3s), bọc Khiên bằng 8% HP tối đa của Rengoku cho đồng đội yếu máu nhất (có thể là chính anh) và tích 1 Ngọn Lửa Ý Chí (tối đa 3). ĐẶC BIỆT: nếu lúc kích hoạt HP ≤ 35% HOẶC đã đủ 3 Ngọn Lửa Ý Chí, chiêu thức thành [Luyện Ngục] (Bí kiếm số 9): lao chém xuyên mục tiêu chính gây 480% ATK sát thương chuẩn (phá sạch Khiên, Choáng 1.5s), biển lửa lan 120% ATK + Thiêu Đốt lên toàn bộ địch còn lại, tự hồi 25% HP tối đa và xóa Ngọn Lửa Ý Chí. Nếu Tanjiro (Sun Breathing) đang có mặt, Luyện Ngục truyền lửa giúp Tanjiro +30% ATK cho đến hết trận (chỉ 1 lần)."
        },
        content: `
        <div class="rengoku-mythic-container">
            <div class="rengoku-flame-aura"></div>
            <div class="rengoku-tiger-phantom"></div>
            
            <div class="ren-focus-pull"></div>
            <div class="ren-purgatory-wave"></div>
            <div class="ren-impact-flare"></div>
            <!-- RENGOKU ULTIMATE v2: elements thêm cho hoạt ảnh Build-up → Release → After-effect -->
            <div class="ren-ult-pillar"></div>
            <div class="ren-ult-ring"></div>
            <div class="ren-ult-trail"></div>
            <div class="ren-ult-tiger"></div>
            <div class="ren-ult-slash ren-ult-slash-a"></div>
            <div class="ren-ult-slash ren-ult-slash-b"></div>
            <div class="ren-ult-shock"></div>
            <div class="ren-ult-flash"></div>
            <div class="ren-ult-embers"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

            <div class="rengoku-haori"></div>
            <div class="rengoku-nichirin"></div>
            <div class="rengoku-sparks">
                <i class="r-spark rs1"></i>
                <i class="r-spark rs2"></i>
                <i class="r-spark rs3"></i>
                <i class="r-spark rs4"></i>
                <i class="r-spark rs5"></i>
            </div>
            <div class="rengoku-core">R</div>
        </div>
    `
    },
    {
        id: 'obanai_iguro_mythic',
        name: "Obanai Iguro",
        chance: 1,

        class: "c_mythic",
        atk: 500,
        hp: 520,
        passive: {
            name: "Xà Trụ: Hơi Thở Của Rắn",
            desc: "22% tỷ lệ để Kaburamaru khóa đường né, tung [Xà Hình Trảm] gây 190% ATK lên mục tiêu chính, 65% ATK lên 1 địch khác và gắn Nanh Độc (10% ATK/s trong 2s). Mỗi lần thi triển tích 1 Xà Ấn. Khi đủ 3 Xà Ấn hoặc mục tiêu dưới 35% HP, Obanai dùng [Ngũ Thức: Trường Xà Uyển Chuyển], xuyên Khiên gây 330% ATK, Choáng 1s, kết liễu mục tiêu thấp máu và tự nhận Khiên 12% HP tối đa."
        },
        content: `
        <div class="obanai-unit-container">
            <div class="obanai-shadow"></div>
            <div class="obanai-serpent-aura"></div>
            <div class="obanai-rune-ring obanai-ring-a"></div>
            <div class="obanai-rune-ring obanai-ring-b"></div>

            <div class="obanai-afterimages">
                <i class="obanai-afterimage obanai-ai-1"></i>
                <i class="obanai-afterimage obanai-ai-2"></i>
                <i class="obanai-afterimage obanai-ai-3"></i>
            </div>

            <div class="obanai-snake-wrap">
                <div class="obanai-kaburamaru">
                    <div class="obanai-snake-eye"></div>
                </div>
            </div>

            <div class="obanai-blade obanai-blade-main"></div>
            <div class="obanai-blade obanai-blade-echo"></div>

            <div class="obanai-skill-slashes">
                <i class="obanai-slash obanai-slash-1"></i>
                <i class="obanai-slash obanai-slash-2"></i>
                <i class="obanai-slash obanai-slash-3"></i>
            </div>

            <div class="obanai-impact-burst"></div>
            <div class="obanai-fang-particles">
                <i class="obanai-fang obanai-fang-1"></i>
                <i class="obanai-fang obanai-fang-2"></i>
                <i class="obanai-fang obanai-fang-3"></i>
                <i class="obanai-fang obanai-fang-4"></i>
            </div>

            <div class="obanai-core">
                <div class="obanai-hair obanai-hair-left"></div>
                <div class="obanai-hair obanai-hair-right"></div>
                <div class="obanai-bandage"></div>
                <div class="obanai-eyes">
                    <i class="obanai-eye obanai-eye-gold"></i>
                    <i class="obanai-eye obanai-eye-teal"></i>
                </div>
                <div class="obanai-haori"></div>
                <span>O</span>
            </div>
        </div>
    `
    },
    {
        id: 'mitsuri_kanroji_love_hashira',
        name: "Mitsuri Kanroji (Love Hashira)",
        chance: 1,

        class: "c_mythic",
        atk: 430,
        hp: 445,
        passive: {
            name: "Luyến Trụ · Hơi Thở Của Tình Yêu",
            desc: "Mỗi đòn đánh tích 1 Nhịp Tim Tình Yêu. Khi đủ 3 tầng, Mitsuri tung kiếm mềm liên hoàn: chém 3 hit (mỗi hit 90% ATK) vào mục tiêu chính và làm choáng 0.65s, quét 2 địch phụ 75% ATK (choáng 0.35s), đồng thời tạo Khiên bằng 16% HP tối đa của Mitsuri cho đồng minh yếu máu nhất. Nếu mục tiêu chính đang bị Thiêu Đốt, nhát kết thúc phá sạch Khiên và gây thêm 85% ATK sát thương chuẩn."
        },
        content: `
        <div class="msr-love-container">
            <div class="msr-shadow"></div>
            <div class="msr-aura"></div>
            <div class="msr-heart-ring msr-ring-one"></div>
            <div class="msr-heart-ring msr-ring-two"></div>

            <div class="msr-particles">
                <i class="msr-particle msr-p1"></i><i class="msr-particle msr-p2"></i>
                <i class="msr-particle msr-p3"></i><i class="msr-particle msr-p4"></i>
                <i class="msr-particle msr-p5"></i><i class="msr-particle msr-p6"></i>
            </div>

            <div class="msr-afterimage msr-after-one"></div>
            <div class="msr-afterimage msr-after-two"></div>

            <div class="msr-body">
                <div class="msr-hair msr-hair-left"></div>
                <div class="msr-hair msr-hair-right"></div>
                <div class="msr-face">
                    <span class="msr-eye msr-eye-left"></span>
                    <span class="msr-eye msr-eye-right"></span>
                    <span class="msr-smile"></span>
                </div>
                <div class="msr-uniform"></div>
                <div class="msr-heart-chest">♥</div>
            </div>

            <div class="msr-ribbon-sword">
                <div class="msr-hilt"></div>
                <div class="msr-blade"></div>
                <div class="msr-blade-tip"></div>
            </div>

            <div class="msr-slash msr-slash-one"></div>
            <div class="msr-slash msr-slash-two"></div>
            <div class="msr-impact">♥</div>
        </div>
    `
    },
    {
        id: 'sasuke_hebi',
        name: "Sasuke (Hebi)",
        chance: 15,
        class: "c_epic",
        atk: 145,
        hp: 290,
        passive: {
            name: "Chidori Nagashi & Kirin",
            desc: "22% tỷ lệ phóng [Chidori Nagashi] quanh người, gây 160% ATK lên TOÀN BỘ kẻ địch, làm Choáng 0.8s và tự tạo Khiên 10% HP. NẾU HP dưới 35%: Kích hoạt sức mạnh Chú Ấn, gọi sét từ trời thi triển [KIRIN] giáng xuống mục tiêu chính gây 380% ATK sát thương chuẩn (Choáng 1.5s), tàn dư sấm sét gây 120% ATK lên các kẻ địch khác và nhận Khiên 20% HP."
        },
        content: `
        <div class="sh-hebi-container">
            <div class="sh-curse-mark-aura"></div>
            <div class="sh-lightning-aura"></div>
            
            <div class="sh-nagashi-dome"></div>
            <div class="sh-kirin-strike"></div>
            
            <div class="sh-kusanagi-blade">
                <div class="sh-kusanagi-lightning"></div>
            </div>
            
            <div class="sh-core">
                <div class="sh-sharingan"></div>
                <div class="sh-purple-rope"></div>
                S
            </div>
            
            <div class="sh-sparks">
                <i class="shs1"></i><i class="shs2"></i><i class="shs3"></i><i class="shs4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'naruto_shippuden',
        name: "Naruto Uzumaki",
        chance: 15,
        class: "c_epic",
        atk: 138,
        hp: 290,
        passive: {
            name: "Uzumaki Rendan: Vạn Ảnh Rasengan",
            desc: "Mỗi đòn đánh Naruto tích 1 Ảnh Phân Thân (tối đa 3). 22% tỷ lệ thi triển Uzumaki Rendan: các Ảnh Phân Thân lao lên đồng loạt rồi Naruto kết liễu bằng Rasengan — mục tiêu chính chịu 150% ATK +35% ATK cho mỗi phân thân (tối đa 255%) và choáng 0.6s, tối đa 2 mục tiêu phụ chịu 75% ATK, Naruto nhận khiên 5% HP tối đa +1.5% cho mỗi phân thân. Đủ 3 phân thân: Vạn Ảnh Bùng Nổ, thêm 1 mục tiêu phụ và choáng thêm 0.3s. Rasengan để lại Dấu Uzumaki: lần Rendan kế tiếp trúng mục tiêu đang mang dấu gây thêm 25% sát thương chính. Khi HP ≤ 45%: Kurama Chakra Cloak — mục tiêu chính chịu 260% ATK +25% cho mỗi phân thân, 3 mục tiêu phụ chịu 95% ATK, khiên 14% HP tối đa và hồi 10% HP tối đa (hồi 1 lần mỗi 6 giây). Có Sasuke trong đội: sát thương chính +12%. Có Sakura trong đội: cả đội nhận thêm khiên 5% HP tối đa."
        },
        content: `
        <div class="nrw-container">
            <div class="nrw-chakra-aura"></div>

            <div class="nrw-shadow-clones">
                <div class="nrw-clone nc1"></div>
                <div class="nrw-clone nc2"></div>
                <div class="nrw-clone nc3"></div>
            </div>

            <div class="nrw-rasengan-orb">
                <div class="nrw-orb-core"></div>
            </div>

            <div class="nrw-impact-ring"></div>

            <div class="nrw-chakra-sparks">
                <i class="ns1"></i><i class="ns2"></i><i class="ns3"></i><i class="ns4"></i>
            </div>

            <div class="nrw-fx-rune"></div>
            <div class="nrw-fx-cloak"></div>
            <div class="nrw-fx-ghost g1"></div>
            <div class="nrw-fx-ghost g2"></div>
            <div class="nrw-fx-ghost g3"></div>
            <div class="nrw-fx-lance"></div>
            <div class="nrw-fx-blast"></div>
            <div class="nrw-fx-shock"></div>
            <div class="nrw-fx-embers"><i class="nf1"></i><i class="nf2"></i><i class="nf3"></i><i class="nf4"></i></div>
            <div class="nrw-fx-flash"></div>

            <div class="nrw-core">
                <div class="nrw-hair"></div>
                <div class="nrw-headband"></div>
                <div class="nrw-eye-flare"></div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'sakura_shippuden',
        name: "Sakura Haruno",
        chance: 15,
        class: "c_epic",
        atk: 80,
        hp: 300,
        passive: {
            name: "Ōkashō・Anh Đào Ấn",
            desc: "30% tỷ lệ sau khi tấn công, Sakura dồn chakra vào nắm đấm và nện nát mặt đất: mục tiêu chính chịu 220% ATK và bị choáng 1 giây, các kẻ địch còn lại chịu 60% ATK chấn động. Đồng thời Ấn Chữa Trị hồi 15% HP tối đa cho đồng đội có HP% thấp nhất (kể cả bản thân); nếu mục tiêu hồi dưới 40% HP, hồi tăng lên 25% và nhận thêm khiên 8% HP tối đa. Sakura luôn tự tạo khiên 6% HP tối đa. Có Tsunade trong đội: sát thương tăng 20%."
        },
        content: `
        <div class="sakura-shippuden-container">
            <div class="sakura-ocr-aura"></div>
            <div class="sakura-ocr-crack"></div>
            <div class="sakura-ocr-shock"></div>
            <div class="sakura-ocr-rubble">
                <span class="rb1"></span><span class="rb2"></span><span class="rb3"></span><span class="rb4"></span><span class="rb5"></span>
            </div>
            <div class="sakura-ocr-petals">
                <span class="pt1"></span><span class="pt2"></span><span class="pt3"></span>
                <span class="pt4"></span><span class="pt5"></span><span class="pt6"></span>
            </div>
            <div class="sakura-ocr-heal">✚</div>
            <div class="sakura-ocr-seal">◆</div>
            <div class="sakura-ocr-fist"></div>
            <div class="sakura-ocr-flash"></div>
            <div class="sakura-ground-smash"></div>
            <div class="sakura-heal-aura"></div>
            <div class="sakura-petal-vortex">
                <div class="v-petal vp1"></div>
                <div class="v-petal vp2"></div>
                <div class="v-petal vp3"></div>
                <div class="v-petal vp4"></div>
            </div>
            <div class="sakura-core">S</div>
        </div>
    `
    },
    {
        id: 'sasuke_ems',
        name: "Sasuke (EMS)",
        chance: 1,

        class: "c_mythic",
        atk: 560,
        hp: 420,
        passive: {
            name: "Kagutsuchi & Susanoo Chidori",
            desc: "22% tỷ lệ giương cung Susanoo bắn [Viêm Lôi Thần: Kagutsuchi] xuyên thấu 2 kẻ địch gây 260% ATK và Thiêu Đốt Hắc Viêm (15% ATK/s trong 3s). NẾU có Itachi trong đội, Sasuke bùng nổ sức mạnh kết hợp: Bọc Chidori vào Hắc Viêm chém nát mục tiêu chính với 450% ATK sát thương chuẩn, phá sạch Khiên, đồng thời hồi 25% HP tối đa cho cả hai anh em."
        },
        content: `
        <div class="sasuke-ems-container">
            <div class="susanoo-aura"></div>
            <div class="susanoo-ribs"></div>
            
            <div class="sasuke-susanoo-bow"></div>
            <div class="kagutsuchi-arrow"></div>
            
            <div class="sasuke-chidori-burst"></div>

            <div class="ems-sparks">
                <i class="es1"></i><i class="es2"></i><i class="es3"></i><i class="es4"></i>
            </div>
            
            <div class="sasuke-ems-core">
                <div class="ems-eye"></div>
                S
            </div>
            <div class="sasuke-slash-fx"></div>
        </div>
    `
    },
    {
        id: 'naruto_kurama_link',
        name: "Naruto (Kurama Link)",
        chance: 999,

        class: "c_mythic",
        atk: 420,
        hp: 950,
        passive: {
            name: "Kurama Avatar & Bijuudama",
            desc: "25% tỷ lệ hóa hình Cửu Vĩ, vận sức bắn [Bom Vĩ Thú] gây 350% ATK lên mục tiêu chính (Choáng 1.5s) và 150% ATK lên các mục tiêu khác. Đồng thời truyền Chakra: Hồi 10% HP và tạo Khiên 15% HP cho TOÀN ĐỘI. Nếu có Sasuke trong đội: Kích hoạt [Uy Trang Susanoo], sát thương chính tăng thành 450% ATK và lớp Khiên bọc toàn đội tăng lên 25% HP."
        },
        content: `
        <div class="klm-container">
            <div class="klm-aura"></div>
            
            <div class="klm-kurama-phantom"></div>
            
            <div class="klm-tails">
                <div class="klm-tail t1"></div>
                <div class="klm-tail nrtt2"></div>
                <div class="klm-tail t3"></div>
                <div class="klm-tail t4"></div>
                <div class="klm-tail t5"></div>
            </div>
            
            <div class="klm-bijuu-bomb"></div>
            <div class="klm-bijuu-beam"></div>
            <div class="klm-flash"></div>
            
            <div class="klm-sparks">
                <i></i><i></i><i></i><i></i><i></i>
            </div>
            
            <div class="klm-core">
                <div class="klm-whiskers"></div>
                <div class="klm-eyes"></div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'naruto_sasuke_war_duo',
        name: "Naruto x Sasuke (War Arc)",
        chance: 1,

        class: "c_mythic",
        atk: 530,
        hp: 580,
        passive: {
            name: "灼遁・光輪疾風漆黒矢零式 (Phong Độn: Quang Luân Tật Phong Tất Hắc Thỉ Linh Thức)",
            desc: "22% tỷ lệ Hợp Kích: Naruto tụ Rasenshuriken, Sasuke tụ Hắc Viêm Kagutsuchi. Dung hợp tấn công gây 450% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.5s) và 200% ATK lên toàn bộ địch còn lại. Hắc Viêm vĩnh cửu thiêu đốt toàn bộ kẻ địch trúng chiêu (20% ATK/s trong 3s). Kurama Chakra bao bọc toàn đội, tạo Khiên 20% HP tối đa."
        },
        content: `
        <div class="ns-duo-container">
            <div class="ns-fusion-orb"></div>
            <div class="ns-impact-wave"></div>
            
            <div class="ns-model ns-naruto">
                <div class="ns-n-aura"></div>
                <div class="ns-n-tails"><i></i><i></i><i></i></div>
                <div class="ns-n-rasenshuriken"></div>
                <div class="ns-n-core">N</div>
            </div>

            <div class="ns-model ns-sasuke">
                <div class="ns-s-aura"></div>
                <div class="ns-s-susanoo-ribs"></div>
                <div class="ns-s-kagutsuchi"></div>
                <div class="ns-s-core">S</div>
            </div>
        </div>
    `
    },
    {
        id: 'sakura_byakugou_mythic',
        name: "Sakura Byakugou",
        chance: 1,

        class: "c_mythic",
        atk: 460,
        hp: 520,
        passive: {
            name: "Bách Hào: Ấn Giải Phóng",
            desc: "Khi kích hoạt Ấn Byakugō (22% tỷ lệ), Sakura giải phóng chakra khổng lồ, hồi phục 25% HP tối đa cho toàn đội, gây 280% ATK sát thương nổ lên TOÀN BỘ kẻ địch, và tạo khiên 20% HP tối đa cho bản thân. Nếu Sakura đang có khiên, sát thương và hồi phục tăng thêm 20%. Buff 30% ATK cho bản thân trong 2 lượt."
        },
        content: `
        <div class="sakura-byakugou-container">
            <div class="sakura-byo-aura"></div>
            <div class="sakura-hair"></div>
            <div class="sakura-seal">◆</div>
            <div class="sakura-fist"></div>
            <div class="sakura-particles">
                <span class="sp1"></span><span class="sp2"></span>
                <span class="sp3"></span><span class="sp4"></span>
            </div>
            <div class="sakura-core">S</div>
        </div>
    `
    },
    {
        id: 'kakashi_zabuza_arc',
        name: "Kakashi Hatake",
        chance: 10,
        class: "c_legendary",
        atk: 165,
        hp: 280,
        passive: {
            name: "Raikiri (Lôi Thiết)",
            desc: "24% tỷ lệ bộc phát Raikiri: Tụ lôi độn chớp nhoáng xuyên thấu mục tiêu chính, gây 220% ATK (Choáng 1s) và gieo Lôi Ấn giật điện (10% ATK/s trong 2s). Sát thương rò rỉ gây 80% ATK lên 1 kẻ địch khác. Kakashi tự nhận Khiên Lôi bằng 15% HP tối đa."
        },
        content: `
        <div class="kakashi-zabuza-container">
            <div class="kakashi-mist"></div>
            <div class="kakashi-lightning"></div>
            
            <div class="kz-dash-trail"></div>
            <div class="kz-raikiri-charge"></div>
            <div class="kz-impact-spark"></div>

            <div class="kakashi-slice"></div>
            
            <div class="kakashi-core">
                <div class="kakashi-headband"></div>
                <div class="kakashi-mask"></div>
                <div class="kakashi-sharingan"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'kakashi_double_ms',
        name: "Kakashi (Double MS)",
        chance: 1,

        class: "c_mythic",
        atk: 485,
        hp: 385,
        passive: {
            name: "Kamui Raikiri & Susanoo Toàn Chân Thể",
            desc: "25% tỷ lệ gọi bóng ảo Susanoo và tung [Kamui Raikiri]: Xóa bỏ mọi lớp khiên, gây 320% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.5s), đồng thời ném Kamui Shuriken xé rách 2 kẻ địch khác (120% ATK + 12% ATK/s trong 2s). Nếu HP >= 60%, bọc Khiên Susanoo 20% HP; nếu thấp hơn, tự hồi 15% HP."
        },
        content: `
        <div class="kakashi-double-ms-container">
            <div class="kdms-susanoo-phantom"></div>
            
            <div class="kakashi-dms-aura"></div>
            <div class="kakashi-dms-ring ring-1"></div>
            <div class="kakashi-dms-ring ring-2"></div>
            <div class="kakashi-dms-mist"></div>
            <div class="kakashi-dms-lightning"></div>
            
            <div class="kdms-kamui-raikiri"></div>
            <div class="kdms-space-shatter"></div>

            <div class="kakashi-dms-slice"></div>
            
            <div class="kakashi-dms-core">
                <div class="kakashi-dms-mask"></div>
                <div class="kakashi-dms-eye eye-left"></div>
                <div class="kakashi-dms-eye eye-right"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'guy_8th_gate',
        name: "Might Guy (8th Gate)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 590, // Sát thương cơ bản cực cao
        hp: 600, // Thể lực dồi dào
        passive: {
            name: "Tử Môn: Tịch Tượng & Dạ Khải",
            desc: "22% tỷ lệ mở cổng, tung 'Tịch Tượng' (Sekizo) nén không khí gây 250% ATK lên mục tiêu chính và 120% ATK lên 1 mục tiêu phụ. NẾU HP dưới 40%, Guy thiêu đốt sinh mệnh mở 'Tử Môn' (chỉ 1 lần): Bẻ cong không gian, tung 'Dạ Khải' (Night Guy). Gây 650% ATK Sát thương chuẩn (xuyên mọi khiên) lên mục tiêu chính (Choáng 2s) và 200% ATK lên toàn bộ địch còn lại. Đổi lại, Guy chịu phản lực mất 25% HP hiện tại nhưng được tăng 40% ATK vĩnh viễn."
        },
        content: `
        <div class="guy8-container">
            <div class="guy8-blood-vapor"></div>
            <div class="guy8-space-distortion"></div>
            
            <div class="guy8-sekizo-cannons">
                <div class="guy8-air-punch p1"></div>
                <div class="guy8-air-punch p2"></div>
                <div class="guy8-air-punch p3"></div>
            </div>
            
            <div class="guy8-yagai-dragon"></div>
            
            <div class="guy8-core">
                <div class="guy8-hair"></div>
                <div class="guy8-eyes"></div>
                G
            </div>
            
            <div class="guy8-particles">
                <i class="g8p1"></i><i class="g8p2"></i><i class="g8p3"></i><i class="g8p4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'rock_lee_war4',
        name: "Rock Lee (War 4)",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 480,
        passive: {
            name: "Bát Môn Độn Giáp: Lục Môn",
            desc: "Mỗi lần hành động, Lee tích 1 tầng Nhiệt Huyết. Đạt 4 tầng hoặc khi HP < 35%, Lee mở Lục Môn, bộc phát tốc độ ánh sáng: Tung tuyệt kỹ [Khổng Tước Triều Đăng - Asakujaku] phá sạch Khiên, gây 400% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.5s). Ma sát từ cú đấm tạo ra mưa lửa văng trúng 2 kẻ địch khác, gây 150% ATK và Thiêu Đốt (15% ATK/s trong 3s). Tốc độ cực hạn giúp Lee tự tạo Khiên bằng 20% HP tối đa. Ở đòn đánh thường, 25% tỷ lệ tung [Mộc Diệp Toàn Phong] gây 180% ATK."
        },
        content: `
        <div class="lee-container">
            <div class="lee-gate-aura"></div>
            <div class="lee-bandages">
                <i class="lb1"></i><i class="lb2"></i>
            </div>
            <div class="lee-asakujaku-punches">
                <i class="lp1"></i><i class="lp2"></i><i class="lp3"></i><i class="lp4"></i><i class="lp5"></i>
            </div>
            <div class="lee-core">
                <div class="lee-hair"></div>
                <div class="lee-brows"></div>
                <div class="lee-eyes"></div>
                L
            </div>
        </div>
    `
    },
    {
        id: 'hinata_war4',
        name: "Hinata Hyuga (War 4)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 480,
        hp: 550, // Bruiser/Combo - Máu khá, công mạnh
        passive: {
            name: "Nhu Quyền: Bát Quái Lục Thập Tứ Chưởng",
            desc: "25% tỷ lệ hội tụ Chakra tung [Nhu Quyền: Song Sư Quyền] tấn công mục tiêu chính gây 180% ATK, đồng thời bọc Khiên Sư Tử bằng 15% HP tối đa cho bản thân. NẾU HP dưới 40%, Hinata dồn toàn bộ ý chí tung [Bát Quái Lục Thập Tứ Chưởng]: Khóa chặt các huyệt đạo, đánh liên hoàn 64 nhát cắt đứt mọi loại Khiên, gây 420% ATK sát thương chuẩn lên mục tiêu chính (Choáng 2s) và giảm vĩnh viễn 25% ATK của kẻ địch này."
        },
        content: `
        <div class="hinata-war-container">
            <div class="hnt-byakugan-aura"></div>
            
            <div class="hnt-eight-trigrams"></div>
            
            <div class="hnt-twin-lions">
                <div class="hnt-lion hnt-lion-left"></div>
                <div class="hnt-lion hnt-lion-right"></div>
            </div>
            
            <div class="hnt-core">
                <div class="hnt-hair"></div>
                <div class="hnt-headband"></div>
                <div class="hnt-eyes">
                    <span></span><span></span>
                </div>
                H
            </div>

            <div class="hnt-chakra-sparks">
                <i class="hcs1"></i><i class="hcs2"></i><i class="hcs3"></i><i class="hcs4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'konan_akatsuki',
        name: "Konan (Akatsuki)",
        chance: 10, // Legendary tier
        class: "c_legendary",
        atk: 185,
        hp: 310,
        passive: {
            name: "Vũ Điệu Giấy: Kami no Shisha no Jutsu",
            desc: "Bậc thầy nhẫn thuật giấy! 25% tỷ lệ Né tránh. Mỗi lần né hoặc đánh thường, gài 1 Bùa Nổ (Paper Bomb) lên mục tiêu. Đủ 3 bùa: Kích nổ gây 250% ATK sát thương chuẩn (xuyên khiên) lên mục tiêu chính. NẾU HP dưới 35%, Konan hóa thân thành Thiên Thần Giấy, thi triển [Thần Chi Sứ Giả Chi Thuật]: Chia tách cơ thể thành biển bùa nổ, gây 400% ATK sát thương AoE diện rộng lên TOÀN BỘ kẻ địch (Choáng 1.5s), phá sạch mọi loại Khiên. Trong trạng thái này, Konan tự tạo lớp Khiên Giấy bảo hộ bằng 25% HP tối đa."
        },
        content: `
        <div class="konan-container">
            <div class="konan-paper-aura"></div>
            
            <div class="konan-paper-wings">
                <div class="k-wing left"></div>
                <div class="k-wing right"></div>
            </div>
            
            <div class="konan-paper-storm">
                <i class="ps1"></i><i class="ps2"></i><i class="ps3"></i><i class="ps4"></i><i class="ps5"></i>
            </div>
            
            <div class="konan-bomb-ocean"></div>

            <div class="konan-core">
                <div class="konan-hair"></div>
                <div class="konan-flower"></div>
                <div class="konan-akatsuki-cloak"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'konan_ronin_mythic',
        name: "Konan (Ronin)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 510,
        hp: 460, // Máu khá, sát thương cao (Burst DPS / Control)
        passive: {
            name: "Vũ Điệu Giấy & Thức Tỉnh Thiên Thần",
            desc: "22% tỷ lệ tung [Shikigami Dance]: Tạo lốc giấy càn quét 3 kẻ địch, gây 240% ATK (Choáng 1.2s) và gài Bùa Nổ (Thiêu đốt 15% ATK/s). NẾU HP dưới 35%, Konan tháo nón lá, bung Cánh Giấy Thiên Thần: Phá tan mọi lớp khiên của địch, giáng vũ bão bùa nổ gây 450% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch (Choáng 1.5s), tự tạo Khiên Giấy bảo hộ bằng 25% HP tối đa."
        },
        content: `
        <div class="konan-ronin-container">
            <div class="kr-paper-aura"></div>
            <div class="kr-angel-wings">
                <div class="kr-wing left"></div>
                <div class="kr-wing right"></div>
            </div>
            
            <div class="kr-paper-storm">
                <i class="ps1"></i><i class="ps2"></i><i class="ps3"></i><i class="ps4"></i><i class="ps5"></i>
            </div>
            <div class="kr-bomb-burst"></div>
            
            <div class="kr-core">
                <div class="kr-ronin-kasa"></div>
                <div class="kr-flower"></div>
                <div class="kr-eyes">
                    <span></span><span></span>
                </div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'kakuzu_akatsuki',
        name: "Kakuzu",
        chance: 10,
        class: "c_legendary",
        atk: 165,
        hp: 380, // 420→380: hồi sinh nay chắc chắn kích hoạt (hook sát thương) nên HP hiệu dụng ~600 thay vì chỉ 420
        passive: {
            name: "Địa Oán Ngu (Jiongu) & Trái Tim Bất Tử",
            desc: "20% tỷ lệ tung 3 Mặt Nạ nguyên tố (xáo trộn ngẫu nhiên) lên 3 kẻ địch, mỗi mặt nạ 180% ATK + Choáng 0.5s + Thiêu đốt: HỎA đốt mạnh (14% ATK/s), PHONG Choáng dài 0.8s, LÔI xuyên toàn bộ khiên. Nhờ 5 trái tim, lần ĐẦU TIÊN chịu sát thương chí mạng (bất kể nguồn nào, kể cả thiêu đốt), Kakuzu TỰ HỒI SINH với 50% HP, +20% ATK, khiên 15% HP tối đa và dùng sợi chỉ trói toàn bộ kẻ địch 0.6s. Cướp 5-10 vàng mỗi khi hạ gục mục tiêu (chỉ PvE)."
        },
        content: `
        <div class="kakuzu-container" data-kzx-hearts="5">
            <div class="kzx-sigil"></div>
            <div class="kzx-threads"><i></i><i></i><i></i><i></i></div>
            <div class="kz-thread-aura"></div>

            <div class="kz-masks">
                <div class="kz-mask mask-fire"></div>
                <div class="kz-mask mask-wind"></div>
                <div class="kz-mask mask-lightning"></div>
            </div>

            <div class="kz-earth-grudge"></div>
            <div class="kz-elemental-burst"></div>
            <div class="kzx-flash"></div>

            <div class="kz-core">
                <div class="kz-hood"></div>
                <div class="kzx-band"></div>
                <div class="kz-eyes"></div>
                <div class="kz-stitches"></div>
                <div class="kzx-collar"></div>
                <div class="kzx-heartglow"></div>
                K
            </div>
            <div class="kzx-hearts"><i>&#9829;</i><i>&#9829;</i><i>&#9829;</i><i>&#9829;</i><i>&#9829;</i></div>
        </div>
    `
    },
    {
        id: 'hidan_akatsuki',
        name: "Hidan (Akatsuki)",
        chance: 10,
        class: "c_legendary",
        atk: 165,
        hp: 550, // Lượng HP dồi dào phù hợp với kẻ bất tử
        passive: {
            name: "Nghi Thức Jashin & Lưỡi Hái Đoạt Mệnh",
            desc: "22% tỷ lệ vung Lưỡi Hái 3 Lưỡi càn quét 2 kẻ địch, gây 180% ATK và Chảy Máu (10% ATK/s trong 3s). NẾU HP dưới 50%, Hidan vẽ vòng tròn Jashin bằng máu và tự đâm vào tim mình! Hắn mất 15% HP hiện tại, nhưng nguyền rủa mục tiêu chính chịu 450% ATK Sát thương chuẩn (xuyên thấu mọi lớp khiên), làm Choáng 1.5s. Hidan sau đó cười man rợ và nhận Khiên bảo hộ bằng 20% HP tối đa."
        },
        content: `
        <div class="hidan-container">
            <div class="hidan-jashin-circle"></div>
            
            <div class="hidan-blood-spill"></div>
            
            <div class="hidan-scythe">
                <div class="scythe-blade b1"></div>
                <div class="scythe-blade b2"></div>
                <div class="scythe-blade b3"></div>
                <div class="scythe-rope"></div>
            </div>
            
            <div class="hidan-pike"></div>

            <div class="hidan-slash-fx"></div>

            <div class="hidan-core">
                <div class="hidan-hair"></div>
                <div class="hidan-eyes"></div>
                <div class="hidan-smile"></div>
                H
            </div>
        </div>
    `
    },
    {
        id: 'pain_tendo',
        name: "Pain (Thiên Đạo)",
        chance: 1,

        class: "c_mythic",
        atk: 440,
        hp: 380,
        passive: {
            name: "Shinra Tensei & Chibaku Tensei",
            desc: "Mỗi lần Pain tấn công sẽ tích 1 Nộ Lực. Đủ 3 Nộ Lực, bùng nổ Thần La Thiên Chinh: gây 240% ATK lên mục tiêu chính, 90% ATK lên 2 kẻ địch khác, làm choáng 0.8s và tạo khiên 15% HP. Khi còn dưới 40% HP (1 lần mỗi trận): Vận sức tung Địa Tát Thiên Tinh, hút vạn vật tạo vụ nổ 180% ATK lên TOÀN BỘ địch, choáng 1.2s và hồi 12% HP tối đa."
        },
        content: `
        <div class="pain-tendo-container">
            <div class="pain-rain"></div>
            <div class="pain-aura"></div>
            <div class="pain-ring"></div>
            <div class="pain-cape"></div>
            <div class="pain-rods">
                <span class="p-r1"></span><span class="p-r2"></span><span class="p-r3"></span>
                <span class="p-r4"></span><span class="p-r5"></span><span class="p-r6"></span>
            </div>
            <div class="pain-particles">
                <span class="pp1"></span><span class="pp2"></span><span class="pp3"></span><span class="pp4"></span>
            </div>
            
            <div class="pt-shinra-wave"></div>
            <div class="pt-chibaku-core"></div>
            <div class="pt-chibaku-rocks"></div>

            <div class="pain-core">
                <div class="pain-eyes">
                    <i></i><i></i>
                </div>
                P
            </div>
        </div>
    `
    },
    {
        id: 'pain_final',
        name: "Pain (Final)",
        chance: 0,
        class: "c_mythic",
        atk: 900,
        hp: 760,
        evolvedOnly: true,
        evolveFrom: 'pain_tendo',
        passive: {
            name: "Thần Linh Phán Quyết",
            desc: "Mỗi 2 đòn đánh tích 1 ấn. Đủ 3 ấn, bùng nổ 'Planetary Collapse': Ép nát không gian gây 300% ATK lên mục tiêu chính, 140% ATK lên toàn bộ địch còn lại, choáng 1s và tạo khiên 18% HP. Khi HP < 35% (1 lần mỗi trận) kích hoạt 'Broken Throne': Thức tỉnh uy áp thần linh, hồi 20% HP, nhận khiên 25% HP và tăng 25% sát thương trong 6 giây tiếp theo."
        },
        content: `
        <div class="pain-final-container">
            <div class="pain-final-rain"></div>
            <div class="pain-final-aura"></div>
            <div class="pain-final-ring"></div>
            <div class="pain-final-cape"></div>
            <div class="pain-final-rods">
                <span class="pf-r1"></span><span class="pf-r2"></span><span class="pf-r3"></span>
                <span class="pf-r4"></span><span class="pf-r5"></span><span class="pf-r6"></span>
            </div>
            <div class="pain-final-shards">
                <span class="pf1"></span><span class="pf2"></span><span class="pf3"></span><span class="pf4"></span>
            </div>

            <div class="pf-gravity-crush"></div>
            <div class="pf-throne-shatter"></div>

            <div class="pain-final-core">
                <div class="pain-final-eyes">
                    <i></i><i></i>
                </div>
                <div class="pain-final-bandage"></div>
                P
            </div>
        </div>
    `
    },

    {
        id: 'pain_ronin',
        name: "Pain (Ronin)",
        chance: 1,

        class: "c_mythic",
        atk: 530,
        hp: 490,
        passive: {
            name: "Lục Đạo Lãng Khách & Vạn Tượng Thiên Dẫn",
            desc: "22% tỷ lệ tung [Thần La Thiên Chinh - Rút Đao]: Vung kiếm tạo sóng đẩy trọng lực, gây 250% ATK lên mục tiêu chính (Choáng 1s) và 100% ATK lên 2 kẻ địch khác. NẾU HP dưới 35%, Pain hất văng nón lá, thi triển [Địa Tát Thiên Tinh - Vẫn Thạch Trảm]: Hút TOÀN BỘ kẻ địch vào tâm trọng lực, phá nát mọi lớp khiên, chém một nhát tuyệt sát gây 480% ATK sát thương chuẩn (Choáng 1.5s). Kẻ địch bị găm Hắc Quản (Chảy Máu 15% ATK/s) và Pain tự bọc Khiên Lục Đạo bằng 25% HP."
        },
        content: `
        <div class="pr-container">
            <div class="pr-rain-fx"></div>
            <div class="pr-gravity-aura"></div>
            
            <div class="pr-shinra-wave"></div>
            <div class="pr-chibaku-sphere"></div>
            
            <div class="pr-black-receivers">
                <i class="pr-br1"></i><i class="pr-br2"></i><i class="pr-br3"></i><i class="pr-br4"></i>
            </div>
            
            <div class="pr-sword">
                <div class="pr-sword-glow"></div>
            </div>
            
            <div class="pr-core">
                <div class="pr-ronin-kasa"></div>
                <div class="pr-rinnegan-eyes">
                    <span></span><span></span>
                </div>
                P
            </div>
        </div>
    `
    },
    {
        id: 'deidara_akatsuki',
        name: "Deidara",
        chance: 10,
        class: "c_legendary",
        atk: 195,
        hp: 270,
        passive: {
            name: "Nghệ Thuật Là Sự Bùng Nổ! (Katsu!)",
            desc: "20% tỷ lệ nặn Đất Sét Nổ (C1). Phóng chim đất sét gây 200% ATK lên 2 kẻ địch ngẫu nhiên và Thiêu Đốt (10% ATK/s trong 3s). NẾU HP dưới 35%, Deidara điên cuồng thả 'Bom C3': Quả bom khổng lồ rơi xuống gây 380% ATK lên TOÀN BỘ kẻ địch, làm Choáng 1.5s, xóa sạch Khiên của chúng và tự tạo Khiên bảo vệ bản thân bằng 20% HP tối đa."
        },
        content: `
        <div class="deidara-container">
            <div class="dei-akatsuki-aura"></div>
            
            <div class="dei-c3-bomb">
                <div class="dei-bomb-face"></div>
                <div class="dei-bomb-wings"></div>
            </div>
            <div class="dei-explosion-fx"></div>
            
            <div class="dei-clay-birds">
                <i class="cb1"></i><i class="cb2"></i><i class="cb3"></i>
            </div>
            
            <div class="dei-hand-mouth left"></div>
            <div class="dei-hand-mouth right"></div>
            
            <div class="dei-core">
                <div class="dei-hair"></div>
                <div class="dei-eye-scope"></div>
                D
            </div>
        </div>
    `
    },
    {
        id: 'sasori_akatsuki',
        name: "Sasori (Xích Sa)",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 155, // ATK cơ bản vừa phải, sát thương chính đến từ Độc và Thiết Sa
        hp: 330, // Máu khá trâu nhờ cơ thể rối
        passive: {
            name: "Thiết Sa Giới Pháp & Lõi Nhục Thể",
            desc: "22% tỷ lệ điều khiển Kazekage Đệ Tam phóng [Thiết Sa Thời Vũ] tấn công 3 kẻ địch, gây 180% ATK và hạ kịch độc (Chảy máu 15% ATK/s trong 3s). NẾU HP dưới 35% (1 lần/trận): Mở khóa [Lõi Nhục Thể] tự tái tạo cơ thể (Hồi 35% HP, xóa mọi debuff) và giải phóng [Thiết Sa Giới Pháp] đâm xuyên chiến trường, gây 350% ATK sát thương chuẩn lên TOÀN BỘ địch (Choáng 1.5s). (Synergy: Có Deidara trong đội, nghệ thuật kết hợp gây nổ thêm 100% ATK lên mục tiêu nhiễm độc)."
        },
        content: `
        <div class="sasori-container">
            <div class="sas-poison-aura"></div>
            
            <div class="sas-chakra-threads">
                <i class="ct1"></i><i class="ct2"></i><i class="ct3"></i><i class="ct4"></i><i class="ct5"></i>
            </div>
            
            <div class="sas-kazekage-puppet">
                <div class="sas-iron-sand-wings"></div>
                <div class="sas-puppet-eye"></div>
            </div>
            
            <div class="sas-satetsu-spikes">
                <div class="s-spike sp1"></div>
                <div class="s-spike sp2"></div>
                <div class="s-spike sp3"></div>
                <div class="s-spike sp4"></div>
            </div>
            
            <div class="sas-world-method"></div>

            <div class="sas-core-heart">蠍</div>
            
            <div class="sas-main-body">
                <div class="sas-hair"></div>
                <div class="sas-akatsuki-cloak"></div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'kisame_akatsuki',
        name: "Kisame Hoshigaki",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 160,
        hp: 400, // Máu trâu chuẩn danh hiệu "Vĩ thú không đuôi"
        passive: {
            name: "Samehada Cắn Nuốt & Đại Giao Đạn",
            desc: "22% tỷ lệ vung đao Samehada xé xác mục tiêu chính: Phá hủy toàn bộ Khiên, hấp thụ lượng Khiên đó thành HP cho bản thân và CƯỚP 15% ATK của mục tiêu. Gây 220% ATK. NẾU HP dưới 40%, Kisame dung hợp với Samehada, thi triển [Thủy Độn: Đại Giao Đạn Thuật]: Nhấn chìm TOÀN BỘ kẻ địch trong biển nước, gây 280% ATK (Choáng 1s) và hồi phục HP bằng 30% tổng sát thương gây ra."
        },
        content: `
        <div class="kisame-container">
            <div class="ksm-water-aura"></div>
            
            <div class="ksm-water-dome"></div>
            <div class="ksm-shark-phantom"></div>
            
            <div class="ksm-samehada">
                <div class="ksm-bandages"></div>
                <div class="ksm-spikes"></div>
            </div>
            
            <div class="ksm-drain-sparks">
                <i class="kds1"></i><i class="kds2"></i><i class="kds3"></i><i class="kds4"></i>
            </div>
            
            <div class="ksm-core">
                <div class="ksm-gills"></div>
                <div class="ksm-eyes"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'itachi_akatsuki',
        name: "Itachi (Akatsuki)",
        chance: 1,

        class: "c_mythic",
        atk: 580,
        hp: 320,
        passive: {
            name: "Tsukuyomi & Kiếm Totsuka",
            desc: "22% tỷ lệ mở Mangekyou: Kéo 2 kẻ địch vào [Tsukuyomi] (Choáng 1.5s, giảm 20% ATK) và thiêu đốt Hắc Viêm (15% ATK/s). NẾU HP dưới 50%, Itachi đánh đổi sinh lực bật Susanoo Toàn Chân Thể đâm [Kiếm Totsuka]: Xuyên phá mọi Khiên, gây 420% ATK sát thương chuẩn lên mục tiêu chính (Làm choáng 2s) và 150% ATK lên các mục tiêu khác, đồng thời tự hồi 20% HP tối đa."
        },
        content: `
        <div class="itachi-akatsuki-container">
            <div class="itachi-tsukuyomi-bg"></div>
            
            <div class="itachi-amaterasu"></div>
            
            <div class="itachi-susanoo"></div>
            
            <div class="itachi-totsuka-blade"></div>

            <div class="itachi-crows">
                <div class="i-crow ic1" style="--rot:-45deg"></div>
                <div class="i-crow ic2" style="--rot:45deg"></div>
                <div class="i-crow ic3" style="--rot:180deg"></div>
                <div class="i-crow ic4" style="--rot:60deg"></div>
            </div>
            
            <div class="itachi-core">
                <div class="itachi-blood-tear"></div>
                <div class="itachi-mangekyou"></div>
            </div>
            <div class="itachi-slash-fx"></div>
        </div>
    `
    },
    {
        id: 'itachi_edo',
        name: "Itachi (Edo Tensei)",
        chance: 1,
 // Tỷ lệ xuất hiện cân bằng với phân khúc Mythic
        class: "c_mythic",
        atk: 520, // Chỉ số Tấn công và Máu được thiết kế cân bằng hoàn hảo
        hp: 520,
        passive: {
            name: "Izanami & Điệp Vũ Quạ",
            desc: "22% tỷ lệ thi triển Izanami đưa toàn bộ kẻ địch vào vòng lặp định mệnh (Làm choáng 1.5s), phá hủy hoàn toàn Khiên bảo vệ và gây 260% ATK kèm thiêu đốt Hắc Viêm Amaterasu (20% ATK mỗi lượt trong 3 lượt). Bản thân tự hồi 20% HP tối đa và tạo Khiên ảo thuật bằng 15% HP cho toàn đội."
        },
        content: `
    <div class="itachi-edo-container">
      <div class="itachi-edo-aura"></div>
      <div class="itachi-edo-ashes">
        <div class="itachi-edo-ash ie-ash1"></div>
        <div class="itachi-edo-ash ie-ash2"></div>
        <div class="itachi-edo-ash ie-ash3"></div>
      </div>
      <div class="itachi-edo-crow-vortex">
        <div class="ie-crow iec1"></div>
        <div class="ie-crow iec2"></div>
        <div class="ie-crow iec3"></div>
      </div>
      <div class="itachi-edo-core">
        <div class="itachi-edo-sharingan"></div>
        IE
      </div>
    </div>
  `
    },
    {
        id: 'shisui_uchiha',
        name: "Shisui Uchiha",
        chance: 1,
 // Độ hiếm Mythic
        class: "c_mythic",
        atk: 510,
        hp: 430, // Assassin máu không quá cao
        passive: {
            name: "Shunshin & Kotoamatsukami",
            desc: "Bậc thầy Thuấn Thân mang lại 30% Né Tránh mặc định. 22% tỷ lệ dùng [Shunshin] tạo tàn ảnh chém 3 mục tiêu gây 180% ATK (Chảy máu 10% ATK/s). NẾU HP < 35%: Mở Mangekyou Sharingan tung [Kotoamatsukami] - Xóa sạch khiên toàn địch, gây 400% ATK sát thương chuẩn, Choáng toàn bộ 2 giây và nhận Khiên 20% HP!"
        },
        content: `
        <div class="shisui-container">
            <div class="shisui-shunshin-aura"></div>
            
            <div class="shisui-afterimages">
                <div class="s-clone sc1"></div>
                <div class="s-clone sc2"></div>
                <div class="s-clone sc3"></div>
            </div>

            <div class="shisui-susanoo-ribs"></div>
            <div class="shisui-kotoamatsukami"></div>

            <div class="shisui-slashes">
                <div class="s-slash ss1"></div>
                <div class="s-slash ss2"></div>
                <div class="s-slash ss3"></div>
            </div>

            <div class="shisui-crows">
                <i class="scrow1"></i><i class="scrow2"></i><i class="scrow3"></i><i class="scrow4"></i>
            </div>
            
            <div class="shisui-core">
                <div class="shisui-hair"></div>
                <div class="shisui-sharingan left"></div>
                <div class="shisui-sharingan right"></div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'izuna_uchiha',
        name: "Izuna Uchiha",
        chance: 1,
 // Mythic Unit
        class: "c_mythic",
        atk: 510,
        hp: 450,
        passive: {
            name: "Hỏa Độn Chân Truyền & Nhãn Thuật Hiến Tế",
            desc: "22% tỷ lệ chém liên hoàn kèm [Hỏa Độn: Hào Hỏa Cầu] gây 240% ATK lên mục tiêu chính và 120% ATK lên 2 mục tiêu phụ, đồng thời gây Thiêu Đốt (10% ATK/s trong 3s). NẾU HP dưới 35%, Izanagi kích hoạt (Chỉ 1 lần/trận): Izuna đánh đổi thị lực để thay đổi thực tại, né tránh toàn bộ sát thương trong lượt, hồi 30% HP tối đa, và bùng nổ Hỏa Độn cực hạn gây 400% ATK sát thương chuẩn xuyên khiên lên TOÀN BỘ kẻ địch. (Nếu có Madara trong đội, sát thương tuyệt kỹ tăng thành 500% ATK)."
        },
        content: `
        <div class="izuna-container">
            <div class="izuna-fire-aura"></div>
            
            <div class="izuna-sword-slash"></div>
            <div class="izuna-fireball"></div>
            <div class="izuna-explosion"></div>

            <div class="izuna-sharingan-bg"></div>

            <div class="izuna-core">
                <div class="izuna-hair"></div>
                <div class="izuna-eyes">
                    <span></span><span></span>
                </div>
                I
            </div>
            
            <div class="izuna-embers">
                <i class="ie1"></i><i class="ie2"></i><i class="ie3"></i><i class="ie4"></i><i class="ie5"></i>
            </div>
        </div>
    `
    },
    {
        id: 'madara_founder',
        name: "Uchiha Madara (Founder)",
        chance: 1,

        class: "c_mythic",
        atk: 580,
        hp: 500,
        passive: {
            name: "Uy Áp Tu La & Hào Hỏa Diệt Khước",
            desc: "20% tỷ lệ mỗi đòn đánh dùng quạt Gunbai phản đòn, lập tức tạo Khiên bằng 25% HP tối đa. Ngay sau đó, Madara gầm lên giải phóng biển lửa, thiêu rụi TOÀN BỘ kẻ địch với 320% ATK (bỏ qua Khiên của địch) và Thiêu Đốt chúng (15% ATK/giây trong 3 giây)."
        },
        content: `
        <div class="madara-founder-container">
            <div class="madara-susanoo-aura"></div>
            <div class="madara-susanoo-ribs"></div>
            
            <div class="madara-katon"></div>
            <div class="madara-sparks">
                <i class="ms1"></i><i class="ms2"></i><i class="ms3"></i><i class="ms4"></i>
            </div>
            
            <div class="madara-core">
                <div class="madara-ems"></div>
                M
            </div>
            
            <div class="madara-gunbai"></div>
        </div>
    `
    },
    {
        id: 'madara_war_clans',
        name: "Uchiha Madara (War Clans)",
        chance: 1,

        class: "c_mythic",
        atk: 540,
        hp: 490,
        passive: {
            name: "Toàn Chân Thể Susanoo & Mộc Độn",
            desc: "22% tỷ lệ mỗi đòn đánh bùng nổ Susanoo chém nát chiến trường: gây 250% ATK lên mục tiêu chính và 120% ATK lên 2 mục tiêu phụ (sát thương bị Khiên hấp thụ). Kế tiếp, Thụ Giới Giáng Đản trỗi dậy trói buộc cả 3 mục tiêu (Choáng 1s), Madara hồi 15% HP tối đa và bọc Khiên bằng 20% HP tối đa của đồng đội yếu máu nhất (không tính Madara)."
        },
        content: `
        <div class="madara-war-clans-container">
            <div class="mwc-dark-sky"></div>
            <div class="madara-susanoo-aura"></div>
            <div class="madara-susanoo-ribs"></div>
            <div class="madara-armor"></div>
            <div class="madara-wood-style"></div>
            <div class="madara-branches"></div>
            <div class="mwc-slash-fx"></div>
            <!-- ===== MWC SKILL FX (chỉ hiện khi .mwc-casting) ===== -->
            <div class="mwc-sk-runes"></div>
            <div class="mwc-sk-tree"></div>
            <div class="mwc-sk-ghost g1"></div>
            <div class="mwc-sk-ghost g2"></div>
            <div class="mwc-sk-slash s1"></div>
            <div class="mwc-sk-slash s2"></div>
            <div class="mwc-sk-shock"></div>
            <div class="mwc-sk-flash"></div>
            <div class="madara-particles">
                <i class="mp1"></i><i class="mp2"></i><i class="mp3"></i><i class="mp4"></i><i class="mp5"></i>
            </div>
            <div class="madara-sword"></div>
            <div class="madara-core">
                <div class="madara-sharingan"></div>
                M
            </div>
        </div>
    `
    },
    {
        id: 'madara_edo_tensei',
        name: "Madara (Edo Tensei)",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 550,
        passive: {
            name: "Thiên Ngại Chấn Tinh",
            desc: "15% tỷ lệ mỗi đòn đánh gọi 2 quả thiên thạch. Quả thứ nhất gây 250% ATK lên mục tiêu chính. Quả thứ hai giáng xuống TOÀN BỘ kẻ địch (kể cả mục tiêu chính) gây 150% ATK và Làm Choáng 1.5s. Đồng thời Madara tự hồi 15% HP tối đa nhờ cơ thể Uế Thổ. Sát thương của cả hai quả đều bị Khiên hấp thụ."
        },
        content: `
        <div class="madara-edo-container">
            <div class="madara-edo-aura"></div>
            
            <!-- Hai quả thiên thạch (idle) -->
            <div class="tengai-meteor meteor-1"></div>
            <div class="tengai-meteor meteor-2"></div>
            
            <!-- Hiệu ứng giấy Uế Thổ (idle) -->
            <div class="edo-ashes">
                <div class="edo-ash ash1"></div>
                <div class="edo-ash ash2"></div>
                <div class="edo-ash ash3"></div>
                <div class="edo-ash ash4"></div>
            </div>

            <!-- Các layer của skill (mặc định ẩn) -->
            <div class="madara-skill-charge"></div>
            <div class="madara-skill-flash"></div>
            <div class="madara-skill-ripple"></div>
            <div class="madara-skill-meteor-fx">
                <div class="meteor-fx fx1"></div>
                <div class="meteor-fx fx2"></div>
            </div>
            <div class="madara-skill-impact"></div>

            <!-- ===== THIÊN NGẠI CHẤN TINH: layer ultimate (mặc định ẩn) ===== -->
            <div class="mtn-rune"><i></i></div>
            <div class="mtn-aura"></div>
            <div class="mtn-limbo mtn-limbo-l"></div>
            <div class="mtn-limbo mtn-limbo-r"></div>
            <div class="mtn-orb mtn-orb-a"></div>
            <div class="mtn-orb mtn-orb-b"></div>
            <div class="mtn-bolt mtn-bolt-a"></div>
            <div class="mtn-bolt mtn-bolt-b"></div>
            <div class="mtn-shock"></div>
            <div class="mtn-shock mtn-shock-2"></div>
            <div class="mtn-flash"></div>
            <div class="mtn-debris"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            
            <div class="madara-edo-core">
                <div class="rinnegan-eyes">
                    <div class="rinnegan"></div>
                    <div class="rinnegan"></div>
                </div>
                M
            </div>
        </div>
    `
    },

    {
        id: 'tobi_akatsuki',
        name: "Tobi (Akatsuki)",
        chance: 1,

        class: "c_mythic",
        atk: 380,
        hp: 750,
        passive: {
            name: "Thần Uy (Kamui)",
            desc: "25% tỷ lệ thi triển Kamui: Tobi hư ảo hóa bản thân (nhận Khiên bằng 50% HP tối đa). Đồng thời hút mục tiêu chính vào dị không gian, phá nát toàn bộ Khiên của địch, gây 320% ATK Sát thương chuẩn và Choáng mục tiêu trong 2s."
        },
        content: `
        <div class="tobi-container">
            <div class="tobi-kamui-vortex"></div>
            <div class="tobi-body">
                <div class="tobi-cloak">
                    <div class="tobi-red-cloud"></div>
                </div>
                <div class="tobi-head">
                    <div class="tobi-mask"></div>
                </div>
            </div>
            <div class="tobi-space-crack"></div>
        </div>
    `
    },
    {
        id: 'obito_war_unmasked',
        name: "Obito Uchiha (War Arc)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 550,
        passive: {
            name: "Thần Uy (Kamui)",
            desc: "【Thần Uy】 Có 35% tỷ lệ Né hoàn hảo đòn đánh của địch. Mỗi lần né thành công (khi chưa ở trong Kamui) có 30% tỷ lệ kéo toàn bộ sân đấu vào Dị Không Gian Kamui trong 20s. Trong Kamui, toàn phe ta nhận 20% tỷ lệ né đòn (riêng Kakashi nhận 60%). 【Cầu Đạo Ngọc】 Mỗi đòn đánh có 18% tỷ lệ thi triển Kamui Thôn Phệ (hồi chiêu 6s): Obito nhận Khiên 15% HP tối đa, mỗi đồng minh khác nhận Khiên bằng 8% HP tối đa của Obito; sau đó gây 260% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.2s, Thiêu Đốt 12% ATK/s trong 3s) và 90% ATK lên tối đa 2 địch khác. Nếu đang trong Kamui: sát thương +25% và kéo dài Kamui thêm 3s (tối đa 25s)."
        },
        content: `
        <div class="obito-war-container">
            <div class="kamui-dodge-fx"></div>
            <!-- === SKILL FX: CẦU ĐẠO NGỌC · KAMUI THÔN PHỆ === -->
            <div class="obw-rune"></div>
            <div class="obw-aura"></div>
            <div class="obw-portal"></div>
            <div class="obw-beam"></div>
            <div class="obw-afterimage"></div>
            <div class="obw-orbs">
                <i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="obw-shockwave"></div>
            <div class="obw-flash"></div>
            <div class="obito-gudoudama">
                <i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="obito-core">
                <div class="obito-scar"></div>
                <div class="obito-eyes">
                    <div class="o-eye-rinnegan"></div>
                    <div class="o-eye-sharingan"></div>
                </div>
                O
            </div>
        </div>
    `
    },
    {
        id: 'obito_ronin',
        name: "Obito Ronin",
        chance: 1,
 // Độ hiếm Mythic
        class: "c_mythic",
        atk: 540,
        hp: 490,
        passive: {
            name: "Kamui Liệt Hỏa Trảm",
            desc: "22% tỷ lệ kích hoạt Kamui: Ẩn mình vào dị không gian, lập tức tạo Khiên ảo ảnh bằng 25% HP tối đa. Sau đó xuất hiện sau lưng mục tiêu chính tung nhát chém rực lửa, gây 350% ATK sát thương chuẩn (phá vỡ mọi loại Khiên) và làm Choáng 1.5s. Hỏa độn bùng nổ sẽ thiêu đốt TOÀN BỘ kẻ địch (15% ATK/s trong 3s)."
        },
        content: `
        <div class="obito-ronin-container">
            <div class="ob-kamui-vortex"></div>
            <div class="ob-fire-slash"></div>
            <div class="ob-impact-burn"></div>
            <div class="ob-afterimage"></div>
            <div class="ob-sword-sparks">
                <i class="obs1"></i><i class="obs2"></i><i class="obs3"></i><i class="obs4"></i>
            </div>
            <div class="ob-katana"></div>
            <div class="ob-core">
                <div class="ob-mask-scar"></div>
                <div class="ob-sharingan"></div>
                O
            </div>
        </div>
    `
    },
    {
        id: 'hashirama_founder',
        name: "Hashirama Senju",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 450, // Sát thương cao nhưng không phải là cao nhất
        hp: 850, // Cực kỳ trâu bò, xứng danh Ninja chi Thần
        passive: {
            name: "Tiên Nhân Thể & Mộc Độn: Thụ Giới Giáng Đản",
            desc: "Thể chất Tiên Nhân giúp Hashirama tự hồi 5% HP mỗi lượt. 20% tỷ lệ tung [Mộc Độn: Mộc Long] cắn xé mục tiêu chính gây 220% ATK và hồi lại 15% HP. NẾU HP dưới 40%, Hashirama tiến vào [Tiên Nhân Phương Thức]: Lập tức hồi 30% HP tối đa, triệu hồi [Chân Pháp Thiên Thủ] giáng đòn hủy diệt gây 450% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch (Choáng 1.5s), đồng thời bọc Khiên Mộc Độn bằng 25% HP tối đa cho toàn đội."
        },
        content: `
        <div class="hashirama-container">
            <div class="hs-wood-aura"></div>
            <div class="hs-sage-energy"></div>
            
            <div class="hs-wood-dragon"></div>
            <div class="hs-thousand-hands">
                <div class="hs-hand h1"></div>
                <div class="hs-hand h2"></div>
                <div class="hs-hand h3"></div>
                <div class="hs-hand h4"></div>
            </div>
            
            <div class="hs-ground-impact"></div>

            <div class="hs-core">
                <div class="hs-hair"></div>
                <div class="hs-sage-marks"></div>
                <div class="hs-eyes"></div>
                H
            </div>
            
            <div class="hs-leaves">
                <i class="hsl1"></i><i class="hsl2"></i><i class="hsl3"></i><i class="hsl4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'tobirama_2nd_hokage',
        name: "Tobirama Senju",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 490,
        passive: {
            name: "Thủy Độn & Phi Lôi Thần Trảm",
            desc: "22% tỷ lệ kết ấn [Thủy Độn: Thủy Long Đạn], triệu hồi rồng nước càn quét 3 kẻ địch gây 220% ATK và làm chậm (Giảm 15% ATK). NẾU HP dưới 40%: Kích hoạt tuyệt sát [Phi Lôi Thần Trảm] kết hợp [Hỗn Phù Nổ]. Tobirama dịch chuyển chớp nhoáng chém đứt không gian, phá nát mọi Khiên của mục tiêu chính, gây 450% ATK Sát thương chuẩn (Choáng 1.5s), tàn dư bùa nổ thiêu đốt mục tiêu (20% ATK/s). Tự nhận Khiên bằng 20% HP. (Synergy - Ý Chí Hỏa Ảnh: Nếu có Hokage khác trong đội, mỗi lần xuất chiêu Tobirama bọc [Thủy Trận Bích] tạo Khiên 15% HP tối đa cho toàn đội và tự tăng 5% ATK vĩnh viễn)."
        },
        content: `
        <div class="tbr-container">
            <div class="tbr-water-aura"></div>
            <div class="tbr-water-dragon"></div>
            
            <div class="tbr-kunai-flight">
                <i class="tbr-k1"></i><i class="tbr-k2"></i>
            </div>
            
            <div class="tbr-slash-fx"></div>
            <div class="tbr-explosive-tags"></div>
            <div class="tbr-impact-boom"></div>

            <div class="tbr-core">
                <div class="tbr-hair"></div>
                <div class="tbr-headband"></div>
                <div class="tbr-eyes"></div>
                <div class="tbr-fur-collar"></div>
                <span class="tbr-symbol">水</span>
            </div>
            
            <div class="tbr-water-drops">
                <i class="twd1"></i><i class="twd2"></i><i class="twd3"></i><i class="twd4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'minato_hokage',
        name: "Minato Namikaze",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 460,
        passive: {
            name: "Phi Lôi Thần Thuật & Tia Chớp Vàng",
            desc: "25% tỷ lệ phóng [Kunai Không Gian] găm vào 3 kẻ địch ngẫu nhiên, gây 200% ATK. NẾU HP dưới 40%, Minato bộc phát [Cửu Vĩ Chakra Mode]: Dịch chuyển tức thời bằng tốc độ ánh sáng, xé toạc mọi lớp Khiên và giáng [Rasengan] gây 480% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.5s), đồng thời kích nổ các dấu ấn Kunai gây 150% ATK lên toàn bộ kẻ địch còn lại. Minato tự bọc Khiên bảo vệ bằng 25% HP tối đa."
        },
        content: `
        <div class="minato-container">
            <div class="mnt-yellow-aura"></div>
            
            <div class="mnt-flash-trails">
                <div class="mnt-trail t1"></div>
                <div class="mnt-trail t2"></div>
            </div>
            
            <div class="mnt-kunais">
                <i class="mnt-k k1"></i><i class="mnt-k k2"></i><i class="mnt-k k3"></i>
            </div>
            
            <div class="mnt-rasengan"></div>
            <div class="mnt-impact-flash"></div>

            <div class="mnt-core">
                <div class="mnt-cloak">
                    <span class="mnt-kanji">四代目火影</span>
                </div>
                <div class="mnt-hair"></div>
                <div class="mnt-eyes"></div>
                M
            </div>
        </div>
    `
    },
    {
        id: 'hiruzen_3rd_hokage',
        name: "Sarutobi Hiruzen",
        chance: 10,
        class: "c_legendary",
        atk: 200,
        hp: 490,
        passive: {
            name: "Vạn Thuật Chi Thầy (Kami no Shinobi)",
            desc: "Mỗi đòn tích 1 tầng [Thuật Ấn] (tối đa 5). Tầng 3: Gọi Enma — Gậy Thần kéo dài đập mục tiêu chính, gây 220% ATK + Choáng 1.2s, xuyên phá 50% Khiên. Tầng 5: Khai [Tử Thần Phong Ấn] — Sát thương chuẩn 360% ATK (bỏ qua hoàn toàn Khiên), giảm vĩnh viễn 25% ATK kẻ địch; bản thân mất 12% HP tối đa như cái giá phong ấn. KHI HP < 30%: Đệ Tam Hỏa Ảnh thức tỉnh, buff +25% ATK toàn đội + Khiên 12% HP tối đa cho mọi đồng minh."
        },
        content: `
        <div class="hzn-container">
            <div class="hzn-aura"></div>
            <div class="hzn-enma-ring"></div>
            <div class="hzn-element-seals">
                <span class="hzn-seal hzn-s1">火</span>
                <span class="hzn-seal hzn-s2">水</span>
                <span class="hzn-seal hzn-s3">地</span>
                <span class="hzn-seal hzn-s4">風</span>
                <span class="hzn-seal hzn-s5">雷</span>
            </div>
            <div class="hzn-staff"><div class="hzn-staff-tip"></div></div>
            <div class="hzn-shinigami-veil"></div>
            <div class="hzn-shockwave-ring"></div>
            <div class="hzn-core">
                <div class="hzn-hat"></div>
                <div class="hzn-beard"></div>
                三
            </div>
            <div class="hzn-smoke-particles">
                <i class="hzp1"></i><i class="hzp2"></i><i class="hzp3"></i><i class="hzp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'jiraiya_sannin',
        name: "Jiraiya",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 175,
        hp: 310,
        passive: {
            name: "Hỏa Độn: Cóc Ngậm Lửa & Tiên Nhân Thuật",
            desc: "20% tỷ lệ triệu hồi Gamabunta phun dầu kết hợp lửa, gây 180% ATK lên TOÀN BỘ địch và Thiêu Đốt (12% ATK/s trong 3s). Nếu HP dưới 40%, vào Trạng Thái Tiên Nhân: Tự hồi 20% HP, đổi sang dùng 'Đại Ngọc Rasengan' giáng xuống mục tiêu chính gây 350% ATK và Choáng 1.5s. Nếu có Tsunade hoặc Orochimaru, kích hoạt [Tam Nin Huyền Thoại]: Tăng 20% sát thương kỹ năng và tạo khiên 15% HP cho cả 3 người."
        },
        content: `
        <div class="jiraiya-container">
            <div class="jiraiya-toad">
                <div class="toad-eyes"></div>
                <div class="toad-pipe"></div>
            </div>
            
            <div class="jiraiya-fire-blast"></div>
            <div class="jiraiya-rasengan"></div>

            <div class="jiraiya-core">
                <div class="jiraiya-hair"></div>
                <div class="jiraiya-scroll"></div>
                <div class="jiraiya-sage-marks"></div>
                J
            </div>
        </div>
    `
    },
    {
        id: 'jiraiya_sage_mode',
        name: "Jiraiya (Sage Mode)",
        chance: 1,

        class: "c_mythic",
        atk: 640,
        hp: 1050,
        passive: {
            name: "Tiên Nhân Thức Tỉnh & Tiên Pháp: Ngũ Nguyệt Vũ",
            desc: "Vào trận tự động kích hoạt trạng thái Tiên Nhân (+20% ATK vĩnh viễn). Mỗi lượt có 25% tỷ lệ thi triển [Ngũ Nguyệt Vũ] phun dầu và gió lửa thiêu đốt TOÀN BỘ địch gây 250% ATK + Áp dụng Burn (15% ATK) trong 3 lượt, đồng thời nhận Khiên Dầu bằng 12% HP tối đa. Khi HP xuống dưới 35% (1 lần/trận), Ma và Pa Đại Tiên tấu khúc Hoán Thuật giúp hồi 25% HP tối đa, gây 380% ATK Đại Ngọc Rasengan kèm Choáng (Stun) mục tiêu chính 1.5s."
        },
        content: `
    <div class="jiraiya-sm-container">
      <div class="jsm-senjutsu-aura"></div>
      <div class="jsm-ma-pa-frogs">
        <div class="jsm-frog jsm-ma"></div>
        <div class="jsm-frog jsm-pa"></div>
      </div>
      <div class="jsm-goemon-fire"></div>
      <div class="jsm-rasengan-energy"></div>
      <div class="jsm-core">
        <div class="jsm-hair"></div>
        <div class="jsm-scroll"></div>
        <div class="jsm-eyes-makeup"></div>
        J
      </div>
    </div>
  `
    },
    {
        id: 'tsunade_mythic',
        name: "Tsunade (Sanin)",
        chance: 1,

        class: "c_mythic",
        atk: 380,
        hp: 620,
        passive: {
            name: "Quái Lực・Thiên Thủ Ấn",
            desc: "18% khi tấn công (trượt 4 lần → lần 5 chắc chắn): đấm nứt đất 165% ATK + choáng 1s, địch còn lại chịu 40% ATK chấn động, Tsunade hồi 12% HP tối đa. Có Sakura: +15% sát thương kỹ năng và Sakura hồi 10% HP tối đa."
        },
        content: `
        <div class="tsunade-container">
            <div class="tsunade-chakra-aura"></div>
            <div class="tsunade-energy-ring"></div>
            <div class="tsunade-fist"></div>
            <div class="tsunade-ground-crack"></div>
            <div class="tsunade-heal-flash"></div>
            <div class="tsu-rune"></div>
            <div class="tsu-charge"></div>
            <div class="tsu-ghost"></div>
            <div class="tsu-shock"></div>
            <div class="tsu-debris"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="tsunade-core">
                <div class="tsunade-mark"></div>
                <div class="tsu-seal"></div>
                <div class="tsunade-hair"></div>
                T
            </div>
        </div>
    `
    },
    {
        id: 'tsunade_byakugou',
        name: "Tsunade (Bách Hào)",
        chance: 1,

        class: "c_mythic",
        atk: 450,
        hp: 880,
        passive: {
            name: "Sáng Tạo Tái Sinh: Bách Hào Thuật",
            desc: "20% tỷ lệ tung 'Gót Chân Quái Lực' đạp nát mặt đất, gây 250% ATK lên mục tiêu chính và 120% ATK lên 2 mục tiêu phụ, tự nhận Khiên 10% HP. NẾU HP dưới 45%: Mở khóa Phong Ấn, thi triển [Bách Hào Thuật] kết hợp triệu hồi Katsuyu! Giải trừ toàn bộ trạng thái xấu, hồi phục 35% HP tối đa cho TOÀN ĐỘI. Cú đấm bộc phát sau đó giáng 450% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch (Choáng 1.5s) và Tsunade được tăng vĩnh viễn 25% ATK."
        },
        content: `
        <div class="tbk-container">
            <div class="tbk-byakugou-aura"></div>
            <div class="tbk-katsuyu-summon"></div>
            <div class="tbk-heal-pulse"></div>
            <div class="tbk-ground-smash"></div>
            
            <div class="tbk-core">
                <div class="tbk-hair"></div>
                <div class="tbk-diamond-seal"></div>
                <div class="tbk-seal-lines"></div>
                T
            </div>
        </div>
    `
    },
    {
        id: 'orochimaru_war4',
        name: "Orochimaru (War Arc)",
        chance: 1,

        class: "c_mythic",
        atk: 460,
        hp: 580,
        passive: {
            name: "Bát Kỳ Đại Xà & Uế Thổ Chuyển Sinh",
            desc: "20% tỷ lệ hóa thân thành Bát Kỳ Đại Xà, cắn xé 3 kẻ địch ngẫu nhiên gây 240% ATK và hạ độc (Trừ 12% ATK/s trong 3s). Nhờ cơ thể Zetsu Trắng, Orochimaru tự hồi 15% HP tối đa. NẾU HP dưới 40%, thi triển Uế Thổ Chuyển Sinh: Kéo 1 đồng đội đã chết sống lại với 50% HP (hoặc tự tạo Khiên 30% HP nếu không ai chết), sát thương chiêu này bùng nổ thành 350% ATK."
        },
        content: `
        <div class="oro-war-container">
            <div class="oro-poison-aura"></div>
            <div class="oro-yamata-snakes">
                <div class="oro-snake s1"></div>
                <div class="oro-snake s2"></div>
                <div class="oro-snake s3"></div>
                <div class="oro-snake s4"></div>
            </div>
            <div class="oro-kusanagi"></div>
            <div class="oro-edo-coffin-fx"></div>
            <div class="oro-core">
                <div class="oro-eyes"></div>
                O
            </div>
        </div>
    `
    },
    {
        id: 'kabuto_sage',
        name: "Kabuto Sage Mode(cloak)",
        chance: 10,
        class: "c_legendary",
        atk: 162,
        hp: 285,
        passive: {
            name: "Hebi Sennin: Edo Tensei Hấp Thụ",
            desc: "Mỗi đòn tấn công tích 1 Vảy Rắn (tối đa 4). Đủ 4 tầng: thi triển Hebi Xạ Ảnh Xà Trận — rắn Sage lao vào TẤT CẢ kẻ địch gây 190% ATK và gieo Nọc Độc (12% ATK/s trong 3 lượt), nhận Khiên 8% HP tối đa; nếu có địch còn sống ≤50% HP, Bạch Xà Kết Liễu cắn thêm 90% ATK. Khi một đồng đội tử trận, Kabuto hấp thụ Edo Tensei: tăng 18% ATK vĩnh viễn, nhận Khiên 12% HP tối đa và hồi 8% HP tối đa."
        },
        content: `
<div class="kabuto-sage-container" data-kbx-scales="0">
    <div class="kbx-rune"></div>
    <div class="kbx-cloak"><i></i><i></i></div>
    <div class="kbs-snake-aura"></div>
    <div class="kbs-scale-ring">
        <div class="kbs-scale sc1"></div>
        <div class="kbs-scale sc2"></div>
        <div class="kbs-scale sc3"></div>
        <div class="kbs-scale sc4"></div>
        <div class="kbs-scale sc5"></div>
        <div class="kbs-scale sc6"></div>
    </div>
    <div class="kbs-snakes">
        <div class="kbs-snake sn1"></div>
        <div class="kbs-snake sn2"></div>
        <div class="kbs-snake sn3"></div>
    </div>
    <div class="kbs-seal-hands"></div>
    <div class="kbx-flash"></div>
    <div class="kbx-pips"><i></i><i></i><i></i><i></i></div>
    <div class="kbs-core">
        <div class="kbs-glasses"></div>
        <div class="kbs-sage-marks"></div>
        K
    </div>
</div>`
    },
    {
        id: 'gaara_war_commander',
        name: "Gaara (War 4)",
        chance: 1,

        class: "c_mythic",
        atk: 380,
        hp: 850,
        passive: {
            name: "Lá Chắn Mẹ & Sa Mạc Tầng Tầng Đại Táng",
            desc: "20% tỷ lệ vung tay tạo [Sa Mạc Bạo Táng] nhấn chìm TOÀN BỘ kẻ địch, gây 220% ATK và Làm choáng 1.5s. NẾU HP dưới 40%, Gaara đánh thức tình yêu của Mẹ, kích hoạt [Tuyệt Đối Phòng Ngự]: Tự hồi 25% HP, bọc Khiên Cát bằng 30% HP tối đa cho TOÀN ĐỘI, đồng thời giáng [Sa Mạc Tầng Tầng Đại Táng] ép nát mục tiêu chính với 450% ATK sát thương chuẩn."
        },
        content: `
        <div class="gaara-war-container">
            <div class="gaara-sand-aura"></div>
            
            <div class="gaara-sand-tsunami"></div>
            <div class="gaara-absolute-defense"></div>
            <div class="gaara-sand-coffin"></div>

            <div class="gaara-gourd">
                <div class="gaara-gourd-sand"></div>
                <div class="gaara-gourd-seal"></div>
            </div>

            <div class="gaara-core">
                <div class="gaara-hair"></div>
                <div class="gaara-kanji">愛</div>
                G
            </div>
            
            <div class="gaara-sand-particles">
                <i class="gsp1"></i><i class="gsp2"></i><i class="gsp3"></i>
                <i class="gsp4"></i><i class="gsp5"></i><i class="gsp6"></i>
            </div>
        </div>
    `
    },
    {
        id: 'onoki_war4',
        name: "Onoki (Tsuchikage Đệ Tam)",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 430,
        passive: {
            name: "Trọng Nham Thuật & Trần Độn (Jinton)",
            desc: "Lơ lửng nhờ Khinh Trọng Nham giúp Onoki có 20% Né Tránh. 22% tỷ lệ vận [Gia Trọng Nham Thuật] đè bẹp 2 kẻ địch, gây 150% ATK và Choáng 1.5s (Tăng trọng lượng). NẾU HP dưới 40%, Onoki dốc kiệt sức già thi triển [Trần Độn: Nguyên Giới Bác Ly Thuật]: Tạo khối lập phương phân rã mọi thứ bên trong thành nguyên tử. Phá sạch Khiên, gây 480% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch và tự tạo Khiên Nham Thạch bằng 20% HP tối đa."
        },
        content: `
        <div class="onoki-container">
            <div class="onoki-float-aura"></div>
            
            <div class="onoki-jinton-cube">
                <div class="jinton-core"></div>
            </div>
            
            <div class="onoki-earth-crush"></div>
            <div class="onoki-particle-burst"></div>

            <div class="onoki-rock-sparks">
                <i class="ors1"></i><i class="ors2"></i><i class="ors3"></i><i class="ors4"></i>
            </div>
            
            <div class="onoki-core">
                <div class="onoki-beard"></div>
                <div class="onoki-nose"></div>
                <div class="onoki-eyes"></div>
                O
            </div>
        </div>
    `
    },
    {
        id: 'raikage_4th',
        name: "A (Raikage)",
        chance: 1,

        class: "c_mythic",
        atk: 475,
        hp: 430,
        passive: {
            name: "⚡ Yoroi Sét — Thần Tốc Tàn Sát",
            desc: "Mỗi đòn đánh tích 1 tầng [Tốc Lôi] (tối đa 5). Tầng 3: Lôi Giáp kích hoạt, nhận Khiên bằng 18% HP tối đa. Tầng 5: thi triển [LIGER BOMB] — đập mục tiêu vào đất gây 380% ATK sát thương chuẩn + Choáng 2s + sóng chấn lan 150% ATK sang 2 kẻ bên cạnh, reset về 0. Khi HP dưới 35%: bước vào [Siêu Tốc Bộc Phát] — tăng vĩnh viễn 35% ATK và tốc độ tích tầng tăng gấp đôi."
        },
        content: `
        <div class="rkiv-container">
            <div class="rkiv-thunder-aura"></div>
            <div class="rkiv-lightning-ring"></div>
            <div class="rkiv-bolt-sparks">
                <i class="rkiv-bolt rb1"></i>
                <i class="rkiv-bolt rb2"></i>
                <i class="rkiv-bolt rb3"></i>
                <i class="rkiv-bolt rb4"></i>
            </div>
            <div class="rkiv-speed-trails">
                <div class="rkiv-trail rt1"></div>
                <div class="rkiv-trail rt2"></div>
            </div>
            <div class="rkiv-afterimage rkiv-ai1"></div>
            <div class="rkiv-afterimage rkiv-ai2"></div>
            <div class="rkiv-fist-impact"></div>
            <div class="rkiv-core">
                <div class="rkiv-eyes"><span></span><span></span></div>
                A
            </div>
        </div>
    `
    },
    {
        id: 'killer_bee',
        name: "Killer Bee",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 580,
        passive: {
            name: "Bát Kiếm Phái & Vĩ Thú Hóa",
            desc: "Mỗi đòn đánh tích 1 Nhịp Rap. Đạt 3 Nhịp: Phóng lôi độn Lariat đâm xuyên mục tiêu chính gây 300% ATK (Choáng 1s), văng trúng 2 kẻ địch khác gây 150% ATK và tự bọc Khiên 15% HP. NẾU HP dưới 40%, bộc phát Hachibi (Bát Vĩ) bắn Bom Vĩ Thú: Phá sạch mọi lớp Khiên, gây 450% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch và tự hồi phục 25% HP tối đa."
        },
        content: `
        <div class="kb-container">
            <div class="kb-hachibi-aura"></div>
            
            <div class="kb-tentacles">
                <div class="kb-tentacle t1"></div>
                <div class="kb-tentacle t2"></div>
                <div class="kb-tentacle t3"></div>
                <div class="kb-tentacle t4"></div>
            </div>
            
            <div class="kb-bijuu-bomb"></div>
            <div class="kb-shockwave"></div>
            <div class="kb-lightning">
                <i class="kl1"></i><i class="kl2"></i><i class="kl3"></i><i class="kl4"></i>
            </div>
            
            <div class="kb-core">
                <div class="kb-glasses"></div>
                <div class="kb-scarf"></div>
                Bee
            </div>
        </div>
    `
    },
    {
        id: 'kazuma',
        name: 'Kazuma',
        chance: 15,
        class: 'c_epic',
        atk: 88,
        hp: 320,
        passive: {
            name: "Heist Step - Dây Cung Móc Túi",
            desc: "22% tỷ lệ khi tấn công: Kazuma gồng một nhịp rồi bắn Heist Step. Gây 190% ATK lên mục tiêu chính, 85% ATK lên tối đa 2 kẻ địch khác, làm choáng mục tiêu chính 0.6s, đồng thời trộm 3-7 vàng. Nếu HP Kazuma dưới 50%, đòn này mạnh hơn: 220% ATK mục tiêu chính, 95% ATK lên mục tiêu phụ và Kazuma nhận thêm Khiên bằng 10% HP tối đa. Nếu có Nami trong đội, lượng vàng trộm được tăng nhẹ."
        },
        content: `
<div class="kazuma-heist-container">
    <div class="kazuma-heist-aura"></div>

    <div class="kazuma-heist-rings">
        <div class="kh-ring kh-r1"></div>
        <div class="kh-ring kh-r2"></div>
    </div>

    <div class="kazuma-heist-coins">
        <div class="kh-coin kh-c1"></div>
        <div class="kh-coin kh-c2"></div>
        <div class="kh-coin kh-c3"></div>
        <div class="kh-coin kh-c4"></div>
        <div class="kh-coin kh-c5"></div>
    </div>

    <div class="kazuma-heist-dust">
        <div class="kh-dust kh-d1"></div>
        <div class="kh-dust kh-d2"></div>
        <div class="kh-dust kh-d3"></div>
    </div>

    <div class="kazuma-heist-strike"></div>
    <div class="kazuma-heist-arrow"></div>
    <div class="kazuma-heist-bag"></div>

    <div class="kazuma-heist-core">
        <div class="kh-hood"></div>
        <div class="kh-mask"></div>
        <div class="kh-eye kh-left"></div>
        <div class="kh-eye kh-right"></div>
        <div class="kh-smirk"></div>
        K
    </div>
</div>
    `
    },
    {
        id: 'npc_cyan_cat',
        name: "NPC",
        chance: 10,
        class: "c_epic",
        atk: 10,
        hp: 780,
        passive: {
            name: "Meo Meo Xuất Kích",
            desc: "15% tỷ lệ tung chú mèo trên đầu xuống, cướp 20% ATK và Max HP của TOÀN BỘ kẻ địch chuyển hóa cho bản thân, đồng thời tạo một lớp khiên Miêu Ảnh bảo vệ toàn đội. Mỗi khi có một kẻ địch bị hạ gục (bởi bất kỳ ai), hấp thụ linh hồn chúng để tăng 5% ATK và HP cho các đồng đội còn sống (ngoại trừ NPC)."
        },
        content: `
        <div class="npc-cyan-container">
            <div class="npc-cyan-aura"></div>
            
            <div class="npc-energy-drain">
                <i class="ned1"></i><i class="ned2"></i><i class="ned3"></i>
            </div>
            
            <div class="npc-cat-shield">
                <div class="ncs-ear left"></div>
                <div class="ncs-ear right"></div>
                <div class="ncs-face">
                    <div class="ncs-eye left"></div>
                    <div class="ncs-eye right"></div>
                    <div class="ncs-mouth">w</div>
                </div>
            </div>
            
            <div class="npc-core">
                <div class="npc-cat-head">😸</div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'nami_pre_ts',
        name: "Nami (Pre TS)",
        chance: 15,
        class: "c_epic",
        atk: 55, // Sát thương base thấp
        hp: 230, // Máu khá
        passive: {
            name: "Thời Tiết & Trộm Cắp",
            desc: "Tích Điện Áp mỗi đòn (đủ 4 tầng chắc chắn tung chiêu). 22% gọi mây dông giáng sét 2 địch (150% ATK, Choáng 1s) và TRỘM 2-8 Vàng. Mỗi lần thứ 3: ZEUS giáng sét TOÀN địch (170% ATK, Choáng 1.2s, trộm 8-14 Vàng). HP dưới 40% (hồi 8s): Mirage Tempo – Khiên 25% HP và địch giảm 15% ATK."
        },
        content: `
        <div class="nami-prets-container">
            <div class="nami-mirage-aura"></div>
            <div class="nami-storm-cloud">
                <div class="nami-lightning-strike"></div>
            </div>
            <div class="nami-clima-tact"></div>
            <div class="nami-berries">
                <div class="n-berry nb1"></div>
                <div class="n-berry nb2"></div>
            </div>
            <div class="nmx-rune"></div>
            <div class="nmx-orb"></div>
            <div class="nmx-flash"></div>
            <div class="nmx-coins"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="nami-core">
                <div class="nami-hair"></div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'sanji_pre_ts',
        name: "Sanji (Pre-TS)",
        chance: 15,
        class: "c_epic",
        atk: 320,
        hp: 180,
        passive: {
            name: "Diable Jambe & Âme d'Espoir",
            desc: "Mỗi đòn đánh tích 1 tầng Hỏa Khí (tối đa 3). Đủ 3 tầng, Sanji bùng cháy Diable Jambe: đá vòng tròn thiêu đốt toàn bộ địch (220% ATK + đốt 12% ATK/s trong 3s). Nếu có đồng đội nữ trong đội, sát thương tăng thêm 30% và Sanji tự tạo khiên 18% HP. Khi HP dưới 35% lần đầu, kích hoạt 'Âme d'Espoir': hồi 25% HP, tăng 40% ATK vĩnh viễn và đá xoáy toàn địch ngay lập tức."
        },
        content: `
        <div class="sanji-prts-container">
            <div class="sanji-flame-aura"></div>
            <div class="sanji-flame-ring ring1"></div>
            <div class="sanji-flame-ring ring2"></div>
            <div class="sanji-cigarette-smoke">
                <span class="s-smoke sm1"></span>
                <span class="s-smoke sm2"></span>
                <span class="s-smoke sm3"></span>
            </div>
            <div class="sanji-kick-trail">
                <span class="sk-trail st1"></span>
                <span class="sk-trail st2"></span>
                <span class="sk-trail st3"></span>
                <span class="sk-trail st4"></span>
            </div>
            <div class="sanji-leg-fire leg-left"></div>
            <div class="sanji-leg-fire leg-right"></div>
            <div class="sanji-eyebrow-curl"></div>
            <div class="sanji-core">
                <div class="sanji-suit-collar"></div>
                <div class="sanji-curly-brow"></div>
                S
            </div>
            <div class="sanji-fire-sparks">
                <i class="sfs1"></i><i class="sfs2"></i><i class="sfs3"></i>
                <i class="sfs4"></i><i class="sfs5"></i><i class="sfs6"></i>
            </div>
            <div class="sjx-rune"></div>
            <div class="sjx-orb"></div>
            <div class="sjx-slash"><i></i><i></i></div>
            <div class="sjx-flash"></div>
            <div class="sjx-petals"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
    `
    },
    {
        id: 'usopp_sogeking',
        name: "Usopp (Sogeking)",
        chance: 15,
        class: "c_epic",
        atk: 488,
        hp: 165,
        passive: {
            name: "Ngàn Lẻ Một Viên Đạn Dũng Cảm",
            desc: "35% tỷ lệ bắn [Kayaku Boshi - Sao Thuốc Nổ]: gây 150% ATK và đốt 10% ATK/giây trong 3s lên mục tiêu chính, đồng thời tích 1 tầng Dũng Khí (tối đa 5). Đủ 5 tầng, Usopp hoá thân [Sogeking] tung phát quyết định 'Hisatsu: Kabura Boshi' - 380% ATK sát thương chuẩn (xuyên khiên), nhắm thẳng kẻ địch có % HP thấp nhất và làm Choáng 2.5s toàn bộ địch, sau đó tầng Dũng Khí reset về 0. Khi HP bản thân dưới 30% (1 lần/trận), bản năng sinh tồn trỗi dậy: tung khói mù 'Kemuri Boshi' làm Choáng 1 kẻ địch ngẫu nhiên, tự bọc Khiên 20% HP tối đa và hồi 8% HP tối đa."
        },
        content: `
        <div class="usopp-container">
            <div class="usopp-aura"></div>
            <div class="usopp-courage-orbit">
                <i class="usopp-spark spark1"></i>
                <i class="usopp-spark spark2"></i>
                <i class="usopp-spark spark3"></i>
            </div>
            <div class="usopp-smoke-cloud">
                <i class="usopp-smoke-particle sm-p1"></i>
                <i class="usopp-smoke-particle sm-p2"></i>
                <i class="usopp-smoke-particle sm-p3"></i>
            </div>
            <div class="usopp-slingshot">
                <div class="usopp-sling-arm arm-left"></div>
                <div class="usopp-sling-arm arm-right"></div>
                <div class="usopp-sling-band"></div>
            </div>
            <div class="usopp-star-projectile"></div>
            <div class="usopp-explosion-burst"></div>
            <div class="usopp-sogeking-cape"></div>
            <div class="usopp-core">
                <div class="usopp-goggles"></div>
                <div class="usopp-nose"></div>
                U
            </div>
            <div class="usopp-sogeking-mask"></div>
            <div class="usopp-pouch"></div>
        </div>
    `
    },
    {
        id: 'luffy_pre_ts',
        name: "Monkey D. Luffy",
        chance: 10,
        class: "c_legendary",
        atk: 158,
        hp: 315,
        passive: {
            name: "Gear Second: Gatling",
            desc: "24% tỷ lệ bơm máu ép xung Gear Second: Tụ lực rồi tung đấm Gatling liên hoàn gây 200% ATK lên mục tiêu chính và 80% ATK lên 2 kẻ địch khác, nhận khiên bằng 12% HP tối đa. Nếu HP dưới 40%, bộc phát sinh tồn tự hồi 10% HP tối đa và sát thương tăng thêm 50%."
        },
        content: `
        <div class="luffy-prets-container">
            <div class="luffy-aura"></div>
            <div class="luffy-steam s1"></div>
            <div class="luffy-steam s2"></div>
            <div class="luffy-steam s3"></div>
            <div class="luffy-gatling-fists">
                <i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="luffy-body">
                <div class="luffy-shirt"></div>
                <div class="luffy-scar"></div>
                <div class="luffy-core">L</div>
            </div>
            <div class="luffy-hat"></div>
            <div class="luffy-arm left"><div class="luffy-forearm"></div></div>
            <div class="luffy-arm right"><div class="luffy-forearm"></div></div>
            <div class="luffy-elastic e1"></div>
            <div class="luffy-elastic e2"></div>
        </div>
    `
    },
    // ===== PHẦN 1: OBJECT NHÂN VẬT (Thêm vào mảng rarities) =====
    {
        id: 'luffy_gear4_boundman',
        name: "Luffy (Gear 4: Boundman)",
        chance: 1,

        class: "c_mythic",
        atk: 540,
        hp: 580,
        passive: {
            name: "Busoshoku Haki & King Kong Gun",
            desc: "25% tỷ lệ tung [Kong Gun] nén khí cao su, gây 280% ATK lên mục tiêu chính (Choáng 1s) và 100% ATK lên 1 kẻ địch phía sau. Nhờ trạng thái Boundman nảy liên tục, mỗi lần xuất chiêu Luffy tự bọc Khiên Haki bằng 12% HP tối đa. NẾU HP dưới 40%, Luffy bay lên không trung, thổi phồng cánh tay khổng lồ giáng [King Kong Gun] hủy diệt: Phá nát toàn bộ Khiên địch, gây 480% ATK sát thương chuẩn toàn sân (Choáng 1.5s). Chịu phản lực mất 10% HP hiện tại nhưng nhận lại Khiên Haki Vũ Trang cực đại bằng 30% HP tối đa."
        },
        content: `
        <div class="luffy-g4-container">
            <div class="g4-steam-aura"></div>
            <div class="g4-haki-pressure"></div>
            
            <div class="g4-arms">
                <div class="g4-arm left"></div>
                <div class="g4-arm right"></div>
            </div>
            
            <div class="g4-core">
                <div class="g4-eyes"></div>
                <div class="g4-chest-scar"></div>
                L
            </div>
            
            <div class="g4-king-arm"></div>
            <div class="g4-impact-crater"></div>
            <div class="g4-shockwave"></div>
            
            <div class="g4-smoke-particles">
                <i class="gsp1"></i><i class="gsp2"></i><i class="gsp3"></i><i class="gsp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'luffy_g4_snakeman',
        name: "Luffy (Gear 4 Snakeman)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 560, // Sát thương base rất cao do thiên về tấn công tốc độ
        hp: 440, // Máu thấp hơn Boundman một chút
        passive: {
            name: "Haki Quan Sát & Gomu Gomu no Python",
            desc: "25% tỷ lệ thi triển [Black Mamba]: Tung ra vô số luồng Haki uốn lượn, tấn công 4 lần vào các kẻ địch ngẫu nhiên, mỗi hit gây 160% ATK. NẾU HP dưới 40%, Luffy bùng nổ tốc độ tối đa thi triển [King Cobra]: Nén luồng khí uốn quanh người và giáng một đòn duy nhất vào mục tiêu chính gây 520% ATK sát thương chuẩn (Xuyên Khiên), làm choáng 1.5s và tự tạo Khiên bằng 20% HP tối đa nhờ Haki Vũ Trang."
        },
        content: `
        <div class="snakeman-container">
            <div class="sm-haki-aura"></div>
            <div class="sm-steam-cloud"></div>
            
            <div class="sm-python-arms">
                <div class="sm-fist f-left"><div class="sm-trail"></div></div>
                <div class="sm-fist f-right"><div class="sm-trail"></div></div>
                <div class="sm-fist f-extra1"><div class="sm-trail"></div></div>
                <div class="sm-fist f-extra2"><div class="sm-trail"></div></div>
            </div>
            
            <div class="sm-king-cobra-strike"></div>
            <div class="sm-impact-flash"></div>
            
            <div class="sm-core">
                <div class="sm-hair"></div>
                <div class="sm-eyes"></div>
                L
            </div>
        </div>
    `
    },
    {
        id: 'luffy_gear5',
        name: "Luffy (Gear 5 - Nika)",
        chance: 1,

        class: "c_mythic",
        atk: 580,
        hp: 550,
        passive: {
            name: "Nhịp Đập Giải Phóng & Bajrang Gun",
            desc: "25% tỷ lệ cười phá lên tung [Dawn Whip]: Gây 250% ATK lên mục tiêu chính (Choáng 1s) và tự bọc Khiên Toon Force (15% HP). Mỗi đòn đánh tích 1 nhịp trống. Đạt 3 nhịp hoặc HP < 40%: Kích hoạt Tiếng Trống Giải Phóng, tung Quả Đấm Thần Hầu [Bajrang Gun] từ bầu trời. Xuyên phá mọi Khiên, gây 500% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch (Choáng 1.5s). Điệu cười tự do hồi 20% HP cho toàn phe ta."
        },
        content: `
        <div class="luffy-g5-container">
            <div class="g5-aura"></div>
            <div class="g5-drums"></div>
            <div class="g5-lightning">
                <i class="g5-zap z1"></i><i class="g5-zap z2"></i><i class="g5-zap z3"></i>
            </div>
            
            <div class="g5-bajrang-fist">
                <div class="g5-fist-haki"></div>
                <div class="g5-fist-cloud"></div>
            </div>
            
            <div class="g5-comic-impact"></div>
            
            <div class="g5-core">
                <div class="g5-clouds"></div>
                <div class="g5-hair"></div>
                <div class="g5-eyes"></div>
                <div class="g5-smile"></div>
            </div>
        </div>
    `
    },
    {
        id: 'zoro_pre_ts',
        name: "Roronoa Zoro",
        chance: 10,
        class: "c_legendary",
        atk: 360,
        hp: 190,
        passive: {
            name: "Tam Kiếm Phái: Asura (Tu La)",
            desc: "22% tỷ lệ vung 3 thanh kiếm chém 3 kẻ địch ngẫu nhiên gây 260% ATK và gây Chảy Máu (10% ATK/s trong 3s). NẾU HP dưới 40%: Zoro đánh thức 'Khí Thế Tu La' (Asura), hiện ảo ảnh 3 đầu 6 tay. Nhát chém thành bạo kích tuyệt đối gây 450% ATK sát thương chuẩn xuyên khiên và nhận Khiên 20% HP."
        },
        content: `
        <div class="zoro-prets-container">
            <div class="zoro-aura"></div>
            <div class="zoro-asura-phantom"></div>
            <div class="zoro-slashes">
                <div class="z-slash z-s1"></div>
                <div class="z-slash z-s2"></div>
                <div class="z-slash z-s3"></div>
            </div>
            <div class="zoro-swords">
                <div class="z-sword wado"></div>
                <div class="z-sword sandai"></div>
                <div class="z-sword yubashiri"></div>
            </div>
            <div class="zoro-core">
                <div class="zoro-bandana"></div>
                <div class="zoro-eye"></div>
                Z
            </div>
        </div>
    `
    },
    {
        id: 'mihawk_op',
        name: "Dracule Mihawk",
        chance: 1,

        class: "c_mythic",
        atk: 420,
        hp: 300,
        passive: {
            name: "Thế Giới Đệ Nhất Kiếm Sĩ - Song Kiếm Kojiro & Dạ Xoa",
            desc: "24% tỷ lệ vung tiểu đao Kogatana khinh miệt chém 1 kẻ địch ngẫu nhiên gây 150% ATK, đồng thời tích 1 tầng [Chân Kiếm Nhãn] (tối đa 5 tầng, mỗi tầng +8% ATK và tự tạo Khiên Kiếm Khí bằng 4% HP tối đa). Khi đủ 5 tầng HOẶC mục tiêu tụt dưới 30% HP, Mihawk rút Đại Kiếm Đen [Dạ Xoa - Yoru]: tung một nhát chém duy nhất xuyên phá mọi Khiên, gây 500% ATK sát thương chuẩn lên mục tiêu chính (Choáng 2s). Nếu đòn chém hạ gục mục tiêu, Mihawk reset toàn bộ tầng tích lũy, hồi 15% HP tối đa và nhận thêm Khiên Kiếm Vương bằng 25% HP tối đa, ung dung tra kiếm vào vỏ."
        },
        content: `
        <div class="mihawk-container">
            <div class="mihawk-aura"></div>
            <div class="mihawk-feathers">
                <i class="mh-feather mh-f1"></i>
                <i class="mh-feather mh-f2"></i>
                <i class="mh-feather mh-f3"></i>
            </div>
            <div class="mihawk-kogatana"></div>
            <div class="mihawk-yoru"></div>
            <div class="mihawk-slash-small"></div>
            <div class="mihawk-slash-yoru"></div>
            <div class="mihawk-impact-flash"></div>
            <div class="mihawk-core">
                <div class="mihawk-cross"></div>
                <div class="mihawk-eye"></div>
                M
            </div>
        </div>
    `
    },
    {
        id: 'ace_op',
        name: "Ace (Mera Mera)",
        chance: 1,

        class: "c_mythic",
        atk: 440,
        hp: 410,
        passive: {
            name: "Ngọn Lửa Bất Diệt (Will of the Pirate King)",
            desc: "Khi HP về 0 lần đầu tiên, Ace không chết ngay. Hắn bùng cháy trong trạng thái [Nhiệt Huyết Cuối Cùng]: tăng 50% ATK, nhận Khiên Hỏa bằng 35% HP tối đa, và miễn nhiễm mọi sát thương trong 1 lượt. Sau 1 lượt, Ace tự thiêu và gây 500% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch, rồi mới thực sự tử trận. Ngoài ra, mỗi đòn đánh thường có 22% tỷ lệ thi triển [Hỏa Quyền] gây 180% ATK lên mục tiêu chính và Thiêu Đốt (12% ATK/s trong 3s)."
        },
        content: `
        <div class="ace-op-container">
            <div class="ace-op-aura"></div>
            <div class="ace-op-fire-ring"></div>
            <div class="ace-op-flame-particles">
                <i></i><i></i><i></i><i></i>
            </div>
            <div class="ace-op-fist-burst"></div>
            <div class="ace-op-impact-wave"></div>
            <div class="ace-op-core">
                <div class="ace-op-eyes"></div>
                <div class="ace-op-hat"></div>
                <span>A</span>
            </div>
        </div>
    `
    },
    {
        id: 'katakuri_future_sight',
        name: "Charlotte Katakuri",
        chance: 1,

        class: "c_mythic",
        atk: 420,
        hp: 850,
        passive: {
            name: "Kenbunshoku: Tương Lai Tuyệt Đối",
            desc: "22% tỷ lệ nhìn thấy tương lai, tạo 1 Tầm Nhìn Mochi và Khiên bằng 6% HP tối đa. Đủ 3 Tầm Nhìn sẽ thức tỉnh Mochi Mochi no Mi: trói mục tiêu chính bằng Mochi Hỏa Lực, gây 280% ATK sát thương chuẩn, Choáng 1.2s và đánh lan 75% ATK lên tối đa 2 kẻ địch. Katakuri nhận thêm Khiên bằng 14% HP tối đa."
        },
        content: `
        <div class="kkm-container">
            <div class="kkm-shadow"></div>
            <div class="kkm-future-ring kkm-ring-a"></div>
            <div class="kkm-future-ring kkm-ring-b"></div>

            <div class="kkm-mochi-orbit">
                <i class="kkm-mochi kkm-m1"></i>
                <i class="kkm-mochi kkm-m2"></i>
                <i class="kkm-mochi kkm-m3"></i>
            </div>

            <div class="kkm-trident">
                <div class="kkm-trident-tip"></div>
            </div>

            <div class="kkm-impact">
                <i></i><i></i><i></i><i></i>
            </div>

            <!-- ===== KATAKURI ULT FX: dán ngay SAU khối <div class="kkm-impact">...</div>, TRƯỚC <div class="kkm-body"> ===== -->
            <div class="kkm-ult-fx">
                <div class="kkm-ult-rune"></div>
                <div class="kkm-ult-aura"></div>
                <div class="kkm-ult-eye"></div>
                <i class="kkm-ult-after kkm-after-a"></i>
                <i class="kkm-ult-after kkm-after-b"></i>
                <i class="kkm-ult-arm kkm-arm-1"></i>
                <i class="kkm-ult-arm kkm-arm-2"></i>
                <i class="kkm-ult-arm kkm-arm-3"></i>
                <div class="kkm-ult-slash"></div>
                <div class="kkm-ult-shock"></div>
                <div class="kkm-ult-flash"></div>
            </div>

            <div class="kkm-body">
                <div class="kkm-scarf"></div>
                <div class="kkm-eyes"></div>
                <div class="kkm-haki"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'whitebeard_prime',
        name: "Râu Trắng",
        chance: 1,

        class: "c_mythic",
        atk: 485,
        hp: 720,
        passive: {
            name: "Gura Gura no Mi: Thiên Chấn",
            desc: "Mỗi đòn đánh tích 1 tầng Chấn Động. Với 22% tỷ lệ, hoặc đủ 4 tầng, Râu Trắng tung Thiên Chấn: phá 60% Khiên mục tiêu, gây 270% ATK lên mục tiêu chính và 100% ATK toàn bộ địch khác, làm choáng mục tiêu chính. Khi máu dưới 40%, ông chỉ một lần bước vào Kỷ Nguyên Hải Tặc: nhận Khiên 25% HP và tăng sức mạnh Thiên Chấn."
        },
        content: `
        <div class="wbp-container">
            <div class="wbp-shadow"></div>
            <div class="wbp-aura"></div>
            <div class="wbp-quake-ring wbp-ring-1"></div>
            <div class="wbp-quake-ring wbp-ring-2"></div>
            <div class="wbp-air-crack wbp-crack-1"></div>
            <div class="wbp-air-crack wbp-crack-2"></div>

            <div class="wbp-bisento">
                <div class="wbp-blade"></div>
                <div class="wbp-pole"></div>
                <div class="wbp-gold-band"></div>
            </div>

            <div class="wbp-body">
                <div class="wbp-coat"></div>
                <div class="wbp-chest"></div>
                <div class="wbp-head">
                    <div class="wbp-hair"></div>
                    <div class="wbp-eyes"></div>
                    <div class="wbp-mustache"></div>
                </div>
            </div>

            <div class="wbp-fist"></div>
            <div class="wbp-impact"></div>
            <div class="wbp-debris">
                <i></i><i></i><i></i><i></i><i></i>
            </div>
        </div>
    `
    },
    {
        id: 'shanks_op',
        name: 'Shanks Tóc Đỏ',
        chance: 1,

        class: 'c_mythic',
        atk: 500,
        hp: 520,
        passive: {
            name: 'Haki Bá Vương – Thần Tị',
            desc: 'Shanks tích 1 tầng Kiến Văn Sắc mỗi lượt. Khi đủ 3 tầng hoặc có 21% tỉ lệ kích hoạt, anh tung Thần Tị: phá Khiên, gây 360% ATK lên mục tiêu chính và 110% ATK lan sang toàn bộ địch còn lại. Mục tiêu chính bị Choáng 1.2s; kẻ địch đang Thiêu Đốt nhận thêm 80% ATK sát thương chuẩn. Shanks nhận Khiên bằng 12% HP tối đa sau khi thu kiếm.'
        },
        content: `
        <div class="shanks-op-container">
            <div class="shanks-op-shadow"></div>
            <div class="shanks-op-aura"></div>
            <div class="shanks-op-haki-ring"></div>

            <div class="shanks-op-afterimages">
                <i></i><i></i><i></i>
            </div>

            <div class="shanks-op-slash">
                <div class="shanks-op-slash-core"></div>
            </div>
            <div class="shanks-op-impact"></div>
            <div class="shanks-op-particles">
                <i></i><i></i><i></i><i></i><i></i>
            </div>

            <div class="shanks-op-body">
                <div class="shanks-op-cloak"></div>
                <div class="shanks-op-hair"></div>
                <div class="shanks-op-scar"></div>
                <div class="shanks-op-eyes"></div>
                <div class="shanks-op-sword">
                    <div class="shanks-op-guard"></div>
                </div>
                <span>S</span>
            </div>
        </div>
    `
    },
    {
        id: 'kyo_kusanagi',
        name: "Kyo Kusanagi",
        chance: 10,
        class: "c_legendary",
        atk: 145,
        hp: 285,
        passive: {
            name: "Orochinagi - Raging Flames",
            desc: "Mỗi đòn đánh tích 1 tầng Nhiệt Ấn (max 3). Khi đủ 3 tầng, Kyo bùng nổ Orochinagi: tạo vòng lửa xoáy trên mặt đất, gây 280% ATK lên tất cả kẻ địch, làm choáng 1s và Thiêu Đốt 15% ATK trong 3s. Đồng thời Kyo nhận Khiên 15% HP và hồi 8% HP."
        },
        content: `
        <div class="kyo-kusanagi-container">
            <div class="kyo-flame-halo"></div>
            <div class="kyo-flame-ring r1"></div>
            <div class="kyo-flame-ring r2"></div>

            <div class="kyo-embers">
                <i class="kyo-ember e1"></i>
                <i class="kyo-ember e2"></i>
                <i class="kyo-ember e3"></i>
                <i class="kyo-ember e4"></i>
                <i class="kyo-ember e5"></i>
                <i class="kyo-ember e6"></i>
            </div>

            <div class="kyo-slash k1"></div>
            <div class="kyo-slash k2"></div>
            <div class="kyo-slash k3"></div>
            
            <!-- Phần tử mới dành cho skill Orochinagi -->
            <div class="kyo-skill-orochinagi">
                <div class="kyo-ult-flare"></div>
                <div class="kyo-whirlwind"></div>
                <div class="kyo-ground-crack"></div>
                <div class="kyo-ult-impact"></div>
            </div>

            <div class="kyo-core">
                <div class="kyo-eyes"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'iori_yagami_mythic',
        name: "Iori Yagami",
        chance: 10,
        class: "c_legendary",
        atk: 330, // Sát thương khởi điểm rất cao
        hp: 250, // Máu ở mức khá
        passive: {
            name: "Lửa Tím Orochi & Bạo Tẩu",
            desc: "20% tỷ lệ tung 'Bát Tửu Bôi' xé xác mục tiêu chính, gây 280% ATK và Thiêu Đốt Tím (15% ATK/s trong 3s). NẾU HP dưới 35%, kích hoạt Huyết Cuồng (Bạo Tẩu): Đòn đánh chuyển thành 'Bát Nữ' (Yaotome), càn quét TOÀN BỘ kẻ địch với 420% ATK, hồi máu bằng 30% sát thương gây ra và tăng 15% ATK vĩnh viễn trong trận."
        },
        content: `
        <div class="iori-mythic-container">
            <div class="iori-moon"></div>
            <div class="iori-purple-aura"></div>
            
            <div class="iori-slashes">
                <div class="i-slash is1"></div>
                <div class="i-slash is2"></div>
                <div class="i-slash is3"></div>
            </div>
            
            <div class="iori-flame-pillar"></div>
            
            <div class="iori-core">
                <div class="iori-hair"></div>
                I
            </div>
        </div>
    `
    },
    {
        id: 'kdash_kof',
        name: "K' (K Dash)",
        chance: 10, // Legendary
        class: "c_legendary",
        atk: 240, // tăng nhẹ để cân bằng
        hp: 290,
        passive: {
            name: "Chain Drive (Crimson Star Road)",
            desc: "22% tỷ lệ lao vào chuỗi liên hoàn: gây 260% ATK lên mục tiêu chính (Choáng 1s) và 110% ATK sát thương lan lên toàn bộ kẻ địch còn lại. Thiêu Đốt toàn bộ kẻ địch trúng đòn (12% ATK/giây trong 3s). K' tự nhận Khiên bằng 18% HP tối đa."
        },
        content: `
        <div class="kdash-container">
            <div class="kdash-fire-aura"></div>
            <div class="kdash-flame-pillar"></div>
            <div class="kdash-sparks">
                <i class="ks1"></i><i class="ks2"></i><i class="ks3"></i><i class="ks4"></i>
            </div>
            <div class="kdash-core">
                <div class="kdash-hair"></div>
                <div class="kdash-glasses"></div>
                K'
            </div>
        </div>
    `
    },
    {
        id: 'kula_kof',
        name: "Kula Diamond",
        chance: 10,
        class: "c_legendary",
        atk: 220,
        hp: 330,
        passive: {
            name: "Diamond Edge & Freeze Execution",
            desc: "Khởi trận tạo Khiên Băng bằng 15% HP tối đa. Mỗi đòn đánh tích 1 tầng Hàn Khí (tối đa 3) và có 24% tỷ lệ lướt băng tung [Diamond Edge]: cột băng đâm từ dưới đất gây 230% ATK lên mục tiêu chính (275% nếu địch đang Đóng Băng; Đóng Băng 1.5s), 105% ATK sát thương lan, đồng thời tạo Khiên Băng 14% HP tối đa. Khi đủ 3 tầng Hàn Khí: bùng nổ [Freeze Execution] phá 50% Khiên địch, gây 240% ATK toàn đội hình (310% ATK nếu mục tiêu đang Đóng Băng), Đóng Băng 1.8s và hồi 10% HP tối đa."
        },
        content: `
        <div class="kula-container">
            <div class="kula-ice-aura"></div>
            <div class="kula-frost-ring"></div>
            <div class="kula-skate-trail"></div>
            <div class="kula-frost-nova"></div>
            <div class="kula-diamond-edge k-edge1" style="--rot: -22deg;"></div>
            <div class="kula-diamond-edge k-edge2" style="--rot: 22deg;"></div>
            <div class="kula-diamond-edge k-edge3" style="--rot: 0deg;"></div>
            <div class="kula-snowflakes">
                <i class="ksnow1"></i><i class="ksnow2"></i>
                <i class="ksnow3"></i><i class="ksnow4"></i>
            </div>
            <div class="kula-core">
                <div class="kula-hair"></div>
                <div class="kula-ribbon"></div>
                <div class="kula-eyes"><i></i><i></i></div>
                <span class="kula-glyph">❄️</span>
            </div>
        </div>
    `
    },
    {
        id: 'orochi_chris_kof',
        name: "Chris",
        chance: 10,
        class: "c_legendary",
        atk: 240,
        hp: 260,
        passive: {
            name: "Di Thể Orochi – Shooting Shower",
            desc: "20% tỷ lệ tích 1 điểm Orochi (max 4). Mỗi lần tích: gây 160% ATK lên mục tiêu chính + áp Lửa Trắng Orochi (10% ATK/s trong 2s). Khi đủ 4 điểm: Chris bùng thức toàn diện, tung 'Shooting Shower' gây 370% ATK lên TOÀN BỘ kẻ địch, tự hồi 12% HP tối đa, xóa toàn bộ Thiêu Đốt của đồng đội, stack về 0."
        },
        content: `
        <div class="ochris-container">
            <div class="ochris-orochi-aura"></div>
            <div class="ochris-orbit-ring or1"></div>
            <div class="ochris-orbit-ring or2"></div>
            <div class="ochris-white-flames">
                <i class="ocf1"></i><i class="ocf2"></i><i class="ocf3"></i>
                <i class="ocf4"></i><i class="ocf5"></i>
            </div>
            <div class="ochris-flip-trail"></div>
            <div class="ochris-core">
                <div class="ochris-hair"></div>
                C
            </div>
        </div>
    `
    },
    {
        id: 'orochi_kof98',
        name: "Orochi (Will of Gaia)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 520,
        hp: 600, // Cấp độ Boss thần thánh
        passive: {
            name: "Thần Phạt: Marukare & Ánh Sáng Vô Cực",
            desc: "15% tỷ lệ thanh tẩy trần gian: Giáng cột sáng không gian (Marukare) gây 300% ATK sát thương AoE lên toàn bộ kẻ địch, xóa bỏ mọi buff của chúng và Làm Choáng 1.5s. [Tương tác đặc biệt]: Nếu có Chris trong đội, Orochi mượn năng lượng của hắn, cường hóa sát thương lên 450% ATK, đồng thời ban cho Chris 'Sự Bảo Hộ Của Thần' (Tạo khiên 30% HP tối đa và tăng 25% ATK)."
        },
        content: `
        <div class="orochi-kof-container">
            <div class="orochi-divine-aura"></div>
            <div class="orochi-halo"></div>
            <div class="orochi-space-ripple"></div>
            
            <div class="orochi-marukare-pillar"></div>
            <div class="orochi-pillar-impact"></div>
            
            <div class="orochi-particles">
                <i class="op1"></i><i class="op2"></i><i class="op3"></i><i class="op4"></i>
            </div>
            
            <div class="orochi-core">
                <div class="orochi-hair"></div>
                <div class="orochi-mark"></div>
                <div class="orochi-eyes"></div>
                O
            </div>
        </div>
    `
    },
    {
        id: 'mai_shiranui',
        name: "Mai Shiranui",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 185,
        hp: 280, // Máu hơi mỏng nhưng bù lại bằng khiên và bạo kích
        passive: {
            name: "Ryuuenbu & Chou Hissatsu Bachi",
            desc: "20% tỷ lệ ném quạt lửa (Hoa Điệp Phiến) gây 220% ATK lên mục tiêu chính và Thiêu Đốt (10% ATK/s trong 3s). NẾU HP dưới 40%: Kích hoạt tuyệt kỹ 'Siêu Tất Sát Nhẫn Phong', Mai hóa thành ngọn lửa lao qua TOÀN BỘ kẻ địch gây 320% ATK, làm choáng 1s và tự tạo Khiên bằng 20% HP tối đa."
        },
        content: `
        <div class="mai-container">
            <div class="mai-flame-aura"></div>
            <div class="mai-petals">
                <i class="mp-1"></i><i class="mp-2"></i><i class="mp-3"></i><i class="mp-4"></i>
            </div>
            <div class="mai-fan"></div>
            <div class="mai-core">M</div>
            <div class="mai-slash-fx"></div>
        </div>
    `
    },
    {
        id: 'andy_bogard_kof98',
        name: "Andy Bogard",
        chance: 10, // Huyền Thoại (ngang mâm Mai, Terry)
        class: "c_legendary",
        atk: 175,
        hp: 290,
        passive: {
            name: "Zan'ei Ken & Chou Reppa Dan",
            desc: "22% tỷ lệ lướt tàn ảnh Trảm Ảnh Quyền, gây 220% ATK lên mục tiêu chính (Choáng 1s) và 100% ATK lên 2 kẻ địch khác. NẾU CÓ MAI SHIRANUI trong đội: Kích hoạt [Hợp Nghĩa Phu Thê], Andy bùng nổ Siêu Liệt Phá Đàn tăng sát thương chính lên 320% ATK, đồng thời lập tức bọc cho Mai một lớp Khiên bằng 20% HP tối đa của Andy."
        },
        content: `
        <div class="andy-container">
            <div class="andy-chi-aura"></div>
            <div class="andy-shadow-clones">
                <div class="a-clone ac1"></div>
                <div class="a-clone ac2"></div>
            </div>
            <div class="andy-energy-wave"></div>
            <div class="andy-core">
                <div class="andy-hair"></div>
                <div class="andy-scarf"></div>
                A
            </div>
            <div class="andy-sparks">
                <i class="asp1"></i><i class="asp2"></i><i class="asp3"></i>
            </div>
        </div>
    `
    },
    {
        id: 'terry_bogard_kof',
        name: "Terry Bogard",
        chance: 10,
        class: "c_legendary",
        atk: 132,
        hp: 304,
        passive: {
            name: "Power Charge",
            desc: "Mỗi đòn đánnh cộng 1 tầng Heat (tối đa 3). Khi đạt 3 Heat hoặc kích hoạt ngẫu nhiên, Terry bùng nổ Buster Wolf: gây 230% ATK lên mục tiêu chính, 85% ATK lên tối đa 2 kẻ địch ngẫu nhiên khác, tự tạo khiên bằng 12% HP tối đa và hồi 6% HP tối đa. Mục tiêu chính còn bị Thiêu Đốt trong 3 giây."
        },
        content: `
        <div class="terry-bogard-container">
            <div class="terry-burn-aura"></div>
            <div class="terry-heat-ring ring1"></div>
            <div class="terry-heat-ring ring2"></div>

            <div class="terry-cap"></div>
            <div class="terry-hair"></div>
            <div class="terry-jacket"></div>

            <div class="terry-fist terry-left"></div>
            <div class="terry-fist terry-right"></div>

            <div class="terry-power-wave"></div>

            <div class="terry-sparks">
                <i class="ts1"></i>
                <i class="ts2"></i>
                <i class="ts3"></i>
                <i class="ts4"></i>
                <i class="ts5"></i>
                <i class="ts6"></i>
            </div>

            <div class="terry-core">T</div>
        </div>
    `
    },
    {
        id: 'athena_kof98',
        name: "Athena Asamiya",
        chance: 10,
        class: "c_legendary",
        atk: 165,
        hp: 310,
        passive: {
            name: "Psycho Medley & Shining Crystal Bit",
            desc: "22% tỷ lệ vận công bắn [Psycho Ball] gây 180% ATK lên 2 kẻ địch ngẫu nhiên, đồng thời tạo vòng bảo vệ (Crystal Bit) bằng 12% HP tối đa cho bản thân và hồi 10% HP cho đồng đội yếu máu nhất. NẾU HP dưới 40%, Athena kích hoạt Tuyệt Kỹ [Shining Crystal Bit]: Sát thương chuyển thành 280% ATK lên TOÀN BỘ kẻ địch, tạo khiên 20% HP cho TOÀN ĐỘI và thanh tẩy mọi hiệu ứng."
        },
        content: `
        <div class="athena-container">
            <div class="athena-psycho-aura"></div>
            <div class="athena-crystal-orbit">
                <div class="athena-bit b1"></div>
                <div class="athena-bit b2"></div>
                <div class="athena-bit b3"></div>
            </div>
            <div class="athena-psycho-ball"></div>
            <div class="athena-sparks">
                <i class="as1"></i><i class="as2"></i><i class="as3"></i><i class="as4"></i>
            </div>
            <div class="athena-core">
                <div class="athena-star-pin">★</div>
                A
            </div>
        </div>
    `
    },
    {
        id: 'kensou_kof98',
        name: "Sie Kensou",
        chance: 10, // Huyền thoại
        class: "c_legendary",
        atk: 155,
        hp: 340, // Trâu bò nhờ khả năng ăn bánh bao
        passive: {
            name: "Thịt Bao & Thần Long Thiên Vũ",
            desc: "20% tỷ lệ lôi bánh bao ra ăn: Tự hồi 15% HP tối đa, đồng thời vận Psycho Power xanh lam tung 'Thần Long Thiên Vũ' gây 200% ATK lên 2 mục tiêu ngẫu nhiên. NẾU CÓ ATHENA TRONG ĐỘI: Kensou bùng nổ sức mạnh tình yêu, tăng vĩnh viễn 15% ATK, tạo khiên 15% HP cho Athena và sát thương Thần Long nổ tung gây Choáng 1s!"
        },
        content: `
        <div class="kensou-container">
            <div class="kensou-psycho-aura"></div>
            <div class="kensou-dragon-blast"></div>
            <div class="kensou-bun">🥟</div>
            <div class="kensou-sparks">
                <i class="k-s1"></i><i class="k-s2"></i><i class="k-s3"></i><i class="k-s4"></i>
            </div>
            <div class="kensou-core">K</div>
        </div>
    `
    },
    {
        id: 'meitenkun_kof',
        name: "Meitenkun",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 165,
        hp: 310, // Hơi trâu một chút vì có khả năng tự hồi phục khi ngủ
        passive: {
            name: "Bát Cực Miên Miên Quyền",
            desc: "25% tỷ lệ chìm vào giấc ngủ giữa trận: Tự hồi 10% HP tối đa và ôm gối tạo Khiên Mộng Mị bằng 15% HP tối đa. Ngay khi tỉnh giấc, Meitenkun tung hất gối giải phóng Khí (Hakkyousou) gây 220% ATK lên 2 kẻ địch ngẫu nhiên và làm chúng buồn ngủ (giảm 15% ATK trong lượt đó)."
        },
        content: `
        <div class="meitenkun-container">
            <div class="mtk-dream-aura"></div>
            <div class="mtk-zzz">
                <i class="z1">Z</i><i class="z2">z</i><i class="z3">z</i>
            </div>
            <div class="mtk-pillow"></div>
            <div class="mtk-energy-blast"></div>
            <div class="mtk-core">
                <div class="mtk-face">
                    <div class="mtk-eyes"></div>
                </div>
                M
            </div>
        </div>
    `
    },

    {
        id: 'frisk_undertale',
        name: "Frisk (Determination)",
        chance: 10,
        class: "c_legendary",
        atk: 135,
        hp: 480,
        passive: {
            name: "DETERMINATION: But it refused.",
            desc: "20% tỷ lệ chọn lệnh [FIGHT]: Gây 220% ATK lên mục tiêu chính, đồng thời [MERCY] hồi 10% HP tối đa cho đồng đội yếu nhất. ĐẶC BIỆT: Khi HP dưới 30% (1 lần mỗi trận), Linh hồn Quyết Tâm từ chối cái chết. Frisk [LOAD] lại trạng thái: Hồi 100% HP, tăng 50% ATK vĩnh viễn, trang bị Real Knife giáng đòn 450% ATK sát thương chuẩn (xuyên khiên) lên mục tiêu chính và Choáng 2s."
        },
        content: `
        <div class="frisk-container">
            <div class="frisk-save-point">✦</div>
            <div class="frisk-determination-burst"></div>
            <div class="frisk-slash-fx"></div>
            <div class="frisk-soul-shatter">
                <i></i><i></i><i></i><i></i>
            </div>
            <div class="frisk-core">
                <div class="frisk-soul">❤</div>
            </div>
            <div class="frisk-dmg-numbers"></div>
        </div>
    `
    },
    {
        id: 'chara_undertale',
        name: "Chara (The First Human)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 580, // ATK cực cao, đúng bản chất sát thủ
        hp: 420,
        passive: {
            name: "Sát Ý Tuyệt Đối & Lệnh [ERASE]",
            desc: "22% tỷ lệ vung Real Knife chém 2 kẻ địch ngẫu nhiên gây 250% ATK sát thương chuẩn (bỏ qua hoàn toàn Khiên bảo vệ). NẾU HP dưới 35%, Chara chiếm quyền kiểm soát (Since when were you the one in control?), kích hoạt lệnh [ERASE]: Xóa sổ hoàn toàn Khiên của TOÀN BỘ kẻ địch, gây 666% ATK sát thương chuẩn, làm choáng 2s và tự hồi phục 50% HP."
        },
        content: `
        <div class="chara-container">
            <div class="chara-dark-aura"></div>
            <div class="chara-glitch-bg"></div>
            
            <div class="chara-locket"></div>
            <div class="chara-knife">
                <div class="chara-knife-glint"></div>
            </div>
            
            <div class="chara-fatal-slash"></div>
            <div class="chara-99999-text">
                <span class="dmg9 d1">9</span>
                <span class="dmg9 d2">9</span>
                <span class="dmg9 d3">9</span>
                <span class="dmg9 d4">9</span>
                <span class="dmg9 d5">9</span>
                <span class="dmg9 d6">9</span>
                <span class="dmg9 d7">9</span>
            </div>

            <div class="chara-core">
                <div class="chara-smile">=)</div>
            </div>
        </div>
    `
    },
    // ===== PHẦN 1: OBJECT NHÂN VẬT (Thêm vào mảng rarities) =====
    {
        id: 'frisk_x_chara',
        name: "Frisk & Chara (Duality)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 580,
        passive: {
            name: "DETERMINATION: ACT or ERASE",
            desc: "Mỗi đòn đánh tích lũy LV (LOVE). Ở trạng thái [Frisk]: 22% tỷ lệ dùng [SAVE] hồi 15% HP tối đa cho bản thân và đồng đội yếu nhất, tạo Khiên 10% HP toàn đội, gây 180% ATK. NẾU HP dưới 35% hoặc đủ 4 LV: Chara chiếm đoạt linh hồn. Kích hoạt [ERASE]: Phá vỡ mọi lớp khiên, gây 666% ATK sát thương chuẩn lên mục tiêu chính (Choáng 1.5s) và 250% ATK lên toàn bộ kẻ địch còn lại. Để lại vết chém Chảy Máu vĩnh viễn (15% ATK/s)."
        },
        content: `
        <div class="fc-duo-container">
            <div class="fc-background-glitch"></div>
            <div class="fc-aura"></div>
            
            <div class="fc-save-point">✦</div>
            <div class="fc-soul-container">
                <div class="fc-soul">❤</div>
                <div class="fc-soul-crack"></div>
            </div>

            <div class="fc-chara-entity">
                <div class="fc-chara-smile">=)</div>
                <div class="fc-chara-eyes"></div>
            </div>

            <div class="fc-slashes">
                <div class="fc-slash-line"></div>
                <div class="fc-slash-line cross"></div>
            </div>

            <div class="fc-9999-damage">
                <span>9</span><span>9</span><span>9</span><span>9</span><span>9</span><span>9</span>
            </div>
            
            <div class="fc-core">F/C</div>
        </div>
    `
    },
    {
        id: 'kj_saga',
        name: "KJ",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 480,
        passive: {
            name: "20-Series Drop & Reality Break",
            desc: "20% tỷ lệ tung chuỗi combo '20-Series' với tốc độ tàn ảnh, gây 280% ATK lên mục tiêu chính và 120% ATK lên 2 mục tiêu phụ. NẾU HP dưới 35%, KJ tụ lực tung cú đấm 'Reality Break' làm nứt vỡ không gian, gây 450% ATK sát thương chuẩn lên mục tiêu chính, làm choáng 2s và tự bọc khiên bằng 25% HP tối đa."
        },
        content: `
        <div class="kj-container">
            <div class="kj-speed-aura"></div>
            <div class="kj-afterimages">
                <div class="kj-clone c-red"></div>
                <div class="kj-clone c-blue"></div>
            </div>
            <div class="kj-impact-crater"></div>
            <div class="kj-reality-crack"></div>
            <div class="kj-core">KJ</div>
        </div>
    `
    },

    {
        id: 'jk_saga',
        name: "JK",
        chance: 10,
        class: "c_legendary",
        atk: 175,
        hp: 305,
        passive: {
            name: "Nhịp Bẻ Gãy",
            desc: "20% tỷ lệ tích 1 tầng Nhịp Bẻ Gãy mỗi đòn. Đủ 3 tầng, hoặc khi JK còn dưới 40% HP, JK bùng nổ thành Requiem Break: chém mục tiêu chính 240% ATK, gây 100% ATK lên toàn bộ địch còn lại, tự tạo Khiên bằng 15% HP tối đa và hồi 10% HP. Nếu KJ có mặt trong đội, sát thương và Khiên tăng thêm."
        },
        content: `
        <div class="jk-saga-container">
            <div class="jk-saga-aura"></div>
            <div class="jk-saga-ring"></div>
            <div class="jk-saga-sigil"></div>

            <div class="jk-saga-afterimage jk-a1"></div>
            <div class="jk-saga-afterimage jk-a2"></div>

            <div class="jk-saga-blade jk-left"></div>
            <div class="jk-saga-blade jk-right"></div>

            <div class="jk-saga-sparks">
                <i class="jk-spark js1"></i>
                <i class="jk-spark js2"></i>
                <i class="jk-spark js3"></i>
                <i class="jk-spark js4"></i>
                <i class="jk-spark js5"></i>
            </div>

            <div class="jk-saga-core">JK</div>
        </div>
    `
    },
    {
        id: 'milim_gemini',
        name: "Milim",
        chance: 15,
        class: "c_epic",
        atk: 10,
        hp: 400,
        passive: {
            name: "Thiên Long ",
            desc: "75% tỷ lệ hồi sinh sau khi tử trận, hồi phục 75% máu tối đa."
        },
        content: ` <div class="milim-v2-container"> <div class="drago-nova-aura"></div> <div class="milim-v2-body">M</div> <div class="honey-jar">🍯</div></div>`
    },
    {
        id: 'milim_nava',
        name: "Milim Nava",
        chance: 10,
        class: "c_legendary",
        atk: 185,
        hp: 320,
        passive: {
            name: "Drago Nova & Cơn Thịnh Nộ Vua Rồng",
            desc: "20% tỷ lệ đấm tung mục tiêu chính gây 250% ATK và dư chấn 100% ATK lên 2 mục tiêu phụ. NẾU HP dưới 40%, Milim nổi điên giải phóng [Drago Nova] tàn phá TOÀN BỘ kẻ địch (350% ATK), phá sạch khiên và Làm Choáng 1s. (Synergy: NẾU có Rimuru trong đội, Milim được ăn mật ong, hồi 15% HP và tăng 20% ATK vĩnh viễn trong trận)."
        },
        content: `
        <div class="milim-drago-container">
            <div class="md-demon-aura"></div>
            <div class="md-dragon-wings">
                <div class="md-wing md-w-left"></div>
                <div class="md-wing md-w-right"></div>
            </div>
            <div class="md-nova-sphere"></div>
            <div class="md-sparks">
                <i class="md-s1"></i><i class="md-s2"></i><i class="md-s3"></i><i class="md-s4"></i>
            </div>
            <div class="md-core">M</div>
            <div class="md-impact-wave"></div>
        </div>
    `
    },
    {
        id: 'rimuru_human',
        name: "Rimuru Tempest",
        chance: 1,

        class: "c_mythic",
        atk: 430,
        hp: 510,
        passive: {
            name: "Bạo Thực Vương & Thần Nộ",
            desc: "22% tỷ lệ mỗi đòn đánh hóa lốc xoáy [Beelzebub] nuốt chửng mục tiêu chính, gây 250% ATK và tự hồi máu bằng 60% sát thương gây ra. NẾU HP ≤ 40%, chiêu thức thành [Megiddo - Thần Nộ]: ngưng tụ giọt nước thành ngàn tia laser bắn nát TOÀN BỘ kẻ địch (380% ATK, xuyên mọi Khiên, Choáng 1s), đồng thời tạo Khiên Ma Vương bằng 25% HP tối đa cho bản thân."
        },
        content: `
        <div class="rimuru-human-container">
            <div class="rimuru-aura"></div>
            <div class="rimuru-orbit orbit-1"></div>
            <div class="rimuru-orbit orbit-2"></div>
            <div class="rimuru-cloak"></div>

            <div class="rmr-beelzebub-vortex"></div>
            <div class="rmr-megiddo-drops">
                <i class="rmd1"></i><i class="rmd2"></i><i class="rmd3"></i><i class="rmd4"></i><i class="rmd5"></i>
            </div>
            <div class="rmr-megiddo-lasers"></div>

            <div class="rimuru-particles">
                <span class="rp1"></span><span class="rp2"></span><span class="rp3"></span>
                <span class="rp4"></span><span class="rp5"></span>
            </div>

            <div class="rimuru-core">
                <div class="rimuru-hair"></div>
                <div class="rimuru-eyes"></div>
                <div class="rimuru-mouth"></div>
            </div>

            <div class="rimuru-slime-drop"></div>
        </div>
    `
    },
    {
        id: 'speedwagon_jojo',
        name: "R.E.O. Speedwagon",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 85, // Tấn công rất thấp, anh ấy không phải là fighter chính
        hp: 550, // Máu cao, hậu phương vững chắc
        passive: {
            name: "Quỹ Speedwagon & Hỗ Trợ Tối Thượng",
            desc: "Bậc thầy hỗ trợ! 20% tỷ lệ ném [Mũ Răng Cưa] vào 2 kẻ địch, gây 120% ATK và gây Chảy Máu (8% ATK/s). ĐẶC BIỆT: Khả năng viện trợ tuyệt đối! Mỗi lần kích hoạt, Speedwagon giải trừ toàn bộ hiệu ứng bất lợi (Choáng, Thiêu Đốt/Độc) cho đồng đội yếu máu nhất và hồi cho họ 15% HP tối đa. Đồng thời, giải ngân Quỹ Speedwagon, bọc Khiên bằng 20% HP tối đa của anh cho TOÀN BỘ đội hình."
        },
        content: `
        <div class="spw-container">
            <div class="spw-aura"></div>
            
            <div class="spw-wealth-particles">
                <i class="spw-coin c1">$</i>
                <i class="spw-coin c2">$</i>
                <i class="spw-coin c3">$</i>
                <i class="spw-heal h1">✚</i>
                <i class="spw-heal h2">✚</i>
            </div>
            
            <div class="spw-hat-projectile"></div>

            <div class="spw-core">
                <div class="spw-suit-collar"></div>
                <div class="spw-scar"></div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'jonathan_joestar',
        name: "Jonathan Joestar",
        chance: 10,
        class: "c_legendary",
        atk: 195,
        hp: 420,
        passive: {
            name: "Hamon (Gợn Sóng) & Sunlight Yellow Overdrive",
            desc: "20% tỷ lệ vận Hamon vào đòn đánh, gây 250% ATK lên mục tiêu chính (Choáng 1s) và dùng sinh lực gợn sóng hồi 10% HP tối đa cho toàn đội. NẾU HP dưới 35%, Jonathan bùng nổ ý chí hoàng kim tung [Sunlight Yellow Overdrive] - đấm liên hoàn tàn ảnh, gây 400% ATK sát thương chuẩn phá sạch Khiên mục tiêu chính, tự thanh tẩy mọi hiệu ứng Thiêu Đốt và bọc Khiên Hamon 25% HP."
        },
        content: `
        <div class="jonathan-container">
            <div class="jj-hamon-aura"></div>
            <div class="jj-ripple-waves">
                <div class="jj-wave w1"></div>
                <div class="jj-wave w2"></div>
            </div>
            <div class="jj-overdrive-fists">
                <i class="fist f1"></i><i class="fist f2"></i><i class="fist f3"></i><i class="fist f4"></i>
            </div>
            <div class="jj-core">
                <div class="jj-shoulder-pads"></div>
                J
            </div>
            <div class="jj-sun-sparks">
                <i class="jjs1"></i><i class="jjs2"></i><i class="jjs3"></i><i class="jjs4"></i><i class="jjs5"></i>
            </div>
        </div>
    `
    },
    {
        id: 'jonathan_speedwagon',
        name: "Jonathan x Speedwagon",
        chance: 1,

        class: "c_mythic",
        atk: 450,
        hp: 650,
        passive: {
            name: "Hoàng Kim Tinh Thần & Quý Ông Đích Thực",
            desc: "20% tỷ lệ Speedwagon ném Mũ Răng Cưa vào 2 kẻ địch (gây 150% ATK + Chảy Máu) và hồi 15% HP cho đồng đội yếu nhất. NẾU HP dưới 45% hoặc sau 3 đòn đánh: Tình bạn bùng nổ! Jonathan tung [Sunlight Yellow Overdrive] gây 450% ATK sát thương chuẩn (xuyên khiên, Choáng 1.5s) lên mục tiêu chính. Cùng lúc, Quỹ Speedwagon bảo trợ, tạo Khiên 25% HP tối đa cho TOÀN ĐỘI và giải trừ mọi trạng thái Thiêu Đốt."
        },
        content: `
        <div class="jjspw-container">
            <div class="jjspw-hamon-aura"></div>
            
            <div class="jjspw-speedwagon-assist">
                <div class="jjspw-hat"></div>
                <div class="jjspw-medkit">✚</div>
            </div>

            <div class="jjspw-overdrive-flurry">
                <i class="jjf1"></i><i class="jjf2"></i><i class="jjf3"></i>
                <i class="jjf4"></i><i class="jjf5"></i><i class="jjf6"></i>
            </div>
            
            <div class="jjspw-sun-impact"></div>

            <div class="jjspw-core">
                <div class="jjspw-half-jojo"></div>
                <div class="jjspw-half-spw"></div>
                <span class="jjspw-text">J×S</span>
            </div>
        </div>
    `
    },
    {
        id: 'dio_vampire_part1',
        name: "Dio Brando (Vampire)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 500, // Sát thương tay cao
        hp: 650, // Máu rất trâu (Đặc tính Ma Cà Rồng)
        passive: {
            name: "Huyết Quỷ Bất Tử & Không Liệt Nhãn Thủy Kính",
            desc: "22% tỷ lệ tung [Khí Hóa Băng Pháp]: Đóng băng mục tiêu chính (Choáng 1.2s), gây 260% ATK, gieo rắc hàn khí (10% ATK/s) và hút sinh lực hồi 15% HP cho bản thân. NẾU HP dưới 40%, Dio gầm lên 'WRYYYY', kích hoạt sức mạnh tột đỉnh bắn [Space Ripper Stingy Eyes]: Quét sạch Khiên của TOÀN BỘ kẻ địch, gây 480% ATK sát thương chuẩn (Choáng 1.5s) và tự tái tạo cơ thể (Hồi 35% HP tối đa)."
        },
        content: `
        <div class="dio-p1-container">
            <div class="dio-vampire-aura"></div>
            <div class="dio-stone-mask-phantom"></div>
            
            <div class="dio-ice-spikes">
                <div class="d-ice i1"></div>
                <div class="d-ice i2"></div>
                <div class="d-ice i3"></div>
            </div>

            <div class="dio-eye-lasers">
                <div class="d-laser left"></div>
                <div class="d-laser right"></div>
            </div>
            
            <div class="dio-blood-splash"></div>

            <div class="dio-core">
                <div class="dio-hair"></div>
                <div class="dio-eyes">
                    <span></span><span></span>
                </div>
                D
            </div>
        </div>
    `
    },
    {
        id: 'ichigo_first_zanpakuto',
        name: "Ichigo (Zangetsu)",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 185,
        hp: 310,
        passive: {
            name: "Getsuga Tenshou & Bản Năng Hollow",
            desc: "20% tỷ lệ vung thanh Trảm Hồn Đao khổng lồ phóng [Getsuga Tenshou] màu xanh, gây 200% ATK lên mục tiêu chính và 80% ATK lên 2 mục tiêu phụ. NẾU HP dưới 35%, bản năng Hollow trỗi dậy: Đeo mặt nạ Hư, hồi 20% HP tối đa, [Getsuga Tenshou] hóa đen đỏ gây 380% ATK lên mục tiêu chính, phá toàn bộ khiên và gieo hiệu ứng Chảy máu (12% ATK/s trong 3s)."
        },
        content: `
        <div class="ichigo-fz-container">
            <div class="ifz-reiatsu-aura"></div>
            
            <div class="ifz-getsuga-wave"></div>
            <div class="ifz-sword-slash"></div>
            
            <div class="ifz-core">
                <div class="ifz-hair"></div>
                <div class="ifz-hollow-mask"></div>
                <div class="ifz-sword-idle"></div>
                I
            </div>
        </div>
    `
    },
    {
        id: 'byakuya_bleach',
        name: "Byakuya Kuchiki",
        chance: 1,
 // Tỷ lệ xuất hiện của cấp độ Mythic
        class: "c_mythic",
        atk: 570, // Chỉ số Tấn công cao thuộc top meta DPS/Control
        hp: 440, // Lượng máu ở mức khá ổn định
        passive: {
            name: "Thiên Bản Anh Diện Diện",
            desc: "25% tỷ lệ giải phóng Bankai: Quét sạch toàn bộ kẻ địch bằng vạn kiếm cánh hoa, tự tạo Khiên Anh Hoa bảo vệ bản thân (25% HP tối đa) và làm choáng toàn thể mục tiêu trong 1.2 giây."
        },
        content: `
        <div class="byk-container">
            <div class="byk-aura"></div>
            <div class="byk-petals">
                <i class="byk-p1"></i><i class="byk-p2"></i><i class="byk-p3"></i>
                <i class="byk-p4"></i><i class="byk-p5"></i><i class="byk-p6"></i>
            </div>
            <div class="byk-gokei-sphere"></div>
            <div class="byk-core">
                <div class="byk-hair-pieces"></div>
                <div class="byk-ginpaku-scarf"></div>
                🌸
            </div>
        </div>
    `
    },

    // ===== PHẦN 1: OBJECT NHÂN VẬT =====
    {
        id: 'gojfwfeww',
        name: "Gojo Teen (Blue)",
        chance: 10,
        class: "c_legendary",
        atk: 185,
        hp: 305,
        passive: {
            name: "Blue: Vortex Collapse",
            desc: "22% tỷ lệ tạo điểm hút không gian. Gây 175% ATK lên mục tiêu chính, kéo thêm 2 kẻ địch ngẫu nhiên chịu 60% sát thương và choáng 0.35s. Tạo khiên bằng 28% HP tối đa. Nếu có Geto Suguru còn sống, hiệu ứng tăng lên 205% ATK, tạo khiên 35% HP tối đa và làm choáng mục tiêu 0.85s."
        },
        content: `
        <div class="gojo-blue-remake">
            <div class="gbx-aura"></div>
            <div class="gbx-ring"></div>
            <div class="gbx-orbit"><i></i><i></i><i></i></div>
            <div class="gbx-core">
                <div class="gbx-eyes"><span></span><span></span></div>
                <div class="gbx-mark">G</div>
            </div>
            <div class="gbx-blue"></div>
            <div class="gbx-suck"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="gbx-vortex"></div>
            <div class="gbx-wave"></div>
            <div class="gbx-wave w2"></div>
        </div>
    `
    },
    {
        id: 'gojo',
        name: "Gojo Hollow Purple",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 480,
        passive: {
            name: "Hư Thức Tử · Bùng Nổ",
            desc: "Mỗi đòn đánh tích 1 tầng [Hư Không] (tối đa 3). Đạt 3 tầng hoặc 25% tỷ lệ: Gojo kết hợp Xanh và Đỏ, phóng [Hư Thức Tử] về phía kẻ địch, gây 300% ATK sát thương AoE lên toàn bộ kẻ địch, xóa sạch khiên, làm choáng 1.2s và tự hồi 15% HP tối đa."
        },
        content: `
<div class="gojo-hollow-container">
    <div class="gojo-six-eyes-mythic"></div>
    
    <div class="gojo-azure-orb"></div>
    <div class="gojo-crimson-orb"></div>
    
    <!-- Các layer mới cho skill active -->
    <div class="gojo-skill-charge"></div>
    <div class="gojo-skill-purple-flash"></div>
    <div class="gojo-skill-shockwave"></div>
    <div class="gojo-skill-ripple"></div>
    
    <div class="gojo-hollow-core"></div>
    <div class="gojo-shockwave"></div>
    <div class="gojo-shockwave gojo-shockwave2"></div>
    
    <div class="gojo-space-rips">
        <div class="rip rip1"></div>
        <div class="rip rip2"></div>
        <div class="rip rip3"></div>
        <div class="rip rip4"></div>
        <div class="rip rip5"></div>
    </div>
    
    <div class="gojo-hollow-particles">
        <div class="h-particle hp1"></div>
        <div class="h-particle hp2"></div>
        <div class="h-particle hp3"></div>
        <div class="h-particle hp4"></div>
        <div class="h-particle hp5"></div>
        <div class="h-particle hp6"></div>
        <div class="h-particle hp7"></div>
        <div class="h-particle hp8"></div>
    </div>
    
    <div class="gojo-hollow-letter">G</div>
</div>`
    },
    {
        id: 'gojo_true_strongest',
        name: "Gojo Satoru (True Strongest)",
        chance: 0,
        class: "c_mythic",
        atk: 580,
        hp: 520,
        evolvedOnly: true,
        evolveFrom: 'gojo',
        passive: {
            name: "Vô Lượng Không Xứ – Tuyệt Đối Không Gian",
            desc: "【Vô Hạn】 Mỗi lượt 30% tỷ lệ tạo Khiên Infinity bằng 12% HP tối đa. Nếu HP < 45% tỷ lệ lên 45%.\n【Hư Thức Tử】 22% tỷ lệ bùng nổ Hollow Purple (HP < 35%: tỷ lệ 35%): gây 320% ATK AoE lên toàn bộ địch, kẻ địch yếu nhất nhận thêm 150% ATK & Choáng 1.2s. HP < 35%: sát thương lên 380% và Gojo tự hồi 15% HP tối đa. Mỗi lần Hư Thức Tử nổ sẽ xóa sạch tầng tích của Vô Lượng Không Xứ.\n【Vô Lượng Không Xứ】 Mỗi đòn tích 1 tầng (tối đa 5). Đủ 5 tầng → tự động kích hoạt Domain Expansion (hồi chiêu 3 lượt): 180% ATK AoE, Choáng 1.5s toàn bộ địch, tạo Khiên bằng 15% HP tối đa cho từng đồng đội."
        },
        content: `
        <div class="gts-container">
            <div class="gts-void-aura"></div>
            <div class="gts-domain-field">
                <div class="gts-domain-ring ring1"></div>
                <div class="gts-domain-ring ring2"></div>
                <div class="gts-domain-ring ring3"></div>
                <div class="gts-domain-core"></div>
                <div class="gts-domain-radials">
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                </div>
            </div>
            <div class="gts-domain-slice"></div>
            <div class="gts-domain-slice slice2"></div>
            <div class="gts-domain-slice slice3"></div>
            <div class="gts-infinity-field"></div>
            <div class="gts-six-eyes">
                <div class="gts-eye-orb gts-eo1"></div>
                <div class="gts-eye-orb gts-eo2"></div>
                <div class="gts-eye-orb gts-eo3"></div>
                <div class="gts-eye-orb gts-eo4"></div>
                <div class="gts-eye-orb gts-eo5"></div>
                <div class="gts-eye-orb gts-eo6"></div>
            </div>
            <div class="gts-blue-orb"></div>
            <div class="gts-red-orb"></div>
            <div class="gts-hollow-charge"></div>
            <div class="gts-prison-shards">
                <div class="gts-shard sh1"></div>
                <div class="gts-shard sh2"></div>
                <div class="gts-shard sh3"></div>
                <div class="gts-shard sh4"></div>
                <div class="gts-shard sh5"></div>
            </div>
            <div class="gts-rips">
                <div class="gts-rip r1"></div>
                <div class="gts-rip r2"></div>
                <div class="gts-rip r3"></div>
                <div class="gts-rip r4"></div>
                <div class="gts-rip r5"></div>
            </div>
            <!-- ===== HOLLOW PURPLE CAST FX ===== -->
            <div class="gts-hp-aura"></div>
            <div class="gts-hp-rune"></div>
            <div class="gts-hp-ghost gts-hp-g2">G</div>
            <div class="gts-hp-ghost gts-hp-g1">G</div>
            <div class="gts-hp-orb gts-hp-blue"></div>
            <div class="gts-hp-orb gts-hp-red"></div>
            <div class="gts-hp-fusion"></div>
            <div class="gts-hp-beam"></div>
            <div class="gts-hp-shock"></div>
            <div class="gts-hp-flash"></div>
            <div class="gts-core">
                <div class="gts-blindfold"></div>
                <div class="gts-open-eye left"></div>
                <div class="gts-open-eye right"></div>
                <div class="gts-inner-sparks">
                    <span class="gts-spark sp1"></span>
                    <span class="gts-spark sp2"></span>
                    <span class="gts-spark sp3"></span>
                    <span class="gts-spark sp4"></span>
                    <span class="gts-spark sp5"></span>
                    <span class="gts-spark sp6"></span>
                </div>
                G
            </div>
        </div>
    `
    },
    {
        id: 'geto_suguru',
        name: "Geto Suguru",
        chance: 10,
        class: "c_legendary",
        atk: 145,
        hp: 310,
        passive: {
            name: "Chú Linh Thao Túng & Uzumaki",
            desc: "Nguyền Hồn: vào trận có 2, mỗi nhịp +1, mỗi kẻ địch gục +2 (tối đa 5, bay quanh người). Mỗi nhịp 22% thả Nguyền Hồn Cắn Xé: 2 nguyền hồn lao vào 2 kẻ địch (150% ATK mỗi con), hút máu 40% sát thương. Đủ 5 hồn → CỰC CHI PHIÊN: UZUMAKI nén toàn bộ hồn thành vòng xoáy, gây 110% ATK lên TOÀN BỘ kẻ địch, choáng 0.9s và hồi 8% HP tối đa. Có Gojo Teen (Blue) cùng đội ('Cặp Đôi Tối Cường'): Cắn Xé thả 3 hồn, Uzumaki 160% ATK, choáng 1.2s, hồi 15% HP tối đa cho cả hai."
        },
        content: `
        <div class="geto-container" data-souls="2">
            <div class="gto-aura"></div>
            <div class="gto-rune"></div>
            <div class="gto-mist"></div>
            <div class="gto-orb gto-o1"></div>
            <div class="gto-orb gto-o2"></div>
            <div class="gto-orb gto-o3"></div>
            <div class="gto-orb gto-o4"></div>
            <div class="gto-orb gto-o5"></div>
            <div class="gto-fig">
                <div class="gto-hair-back"></div>
                <div class="gto-hair-l"></div>
                <div class="gto-hair-r"></div>
                <div class="gto-bun"></div>
                <div class="gto-tie"></div>
                <div class="gto-robe"></div>
                <div class="gto-kesa"></div>
                <div class="gto-sash"></div>
                <div class="gto-collar"></div>
                <div class="gto-head"></div>
                <div class="gto-earring"></div>
                <div class="gto-brow gto-brow-l"></div>
                <div class="gto-brow gto-brow-r"></div>
                <div class="gto-eye gto-eye-l"></div>
                <div class="gto-eye gto-eye-r"></div>
                <div class="gto-mouth"></div>
                <div class="gto-fringe"></div>
                <div class="gto-bang gto-bang-l"></div>
                <div class="gto-bang gto-bang-r"></div>
                <div class="gto-strand"></div>
                <div class="gto-sleeve"></div>
                <div class="gto-palm"></div>
                <div class="gto-hand"></div>
                <div class="gto-uzu"></div>
            </div>
            <div class="gto-maw"></div>
            <div class="gto-flash"></div>
        </div>
    `
    },
    {
        id: 'megumi_fushiguro',
        name: "Megumi Fushiguro",
        chance: 1,

        class: "c_mythic",
        atk: 410,
        hp: 530,
        passive: {
            name: "Thập Chủng Ảnh Pháp Thuật & Lãnh Địa",
            desc: "22%/nhịp triệu hồi lần lượt 3 Thức Thần (con kế tiếp có viền sáng quanh người): [Ngọc Khuyển] 2 nhát cắn, mỗi nhát 140% ATK + Khiên Bóng Tối 15% HP · [Nue] sét 130% ATK + choáng 0.5s, nhảy sang tối đa 2 địch khác 80% ATK · [Đại Tượng] thủy triều 90% ATK toàn bộ địch + khiên 7% HP của Megumi cho cả đội. Khi HP dưới 35%: [Bành Trướng Lãnh Địa: Khảm Hợp Ám Ế Đình] 350% ATK TOÀN BỘ địch, choáng 1.5s, +20% ATK vĩnh viễn và khiên 10% HP (1 lần/trận)."
        },
        content: `
    <div class="megumi-container" data-next="0">
      <div class="mgm-pool"></div>
      <div class="mgm-garden"></div>
      <div class="mgm-sigil"></div>
      <div class="mgm-orbit">
        <i class="mgm-sh mgm-sh-dog"></i>
        <i class="mgm-sh mgm-sh-nue"></i>
        <i class="mgm-sh mgm-sh-ele"></i>
      </div>
      <div class="mgm-fig">
        <i class="mgm-hair-back"></i>
        <i class="mgm-body"></i>
        <i class="mgm-collar"></i>
        <i class="mgm-head"></i>
        <i class="mgm-eye mgm-eye-l"></i>
        <i class="mgm-eye mgm-eye-r"></i>
        <i class="mgm-hair"></i>
        <i class="mgm-hand"></i>
      </div>
      <div class="mgm-flare"></div>
    </div>
  `
    },
    {
        id: 'yuji_itadori',
        name: "Yuji Itadori",
        chance: 1,
 // Độ hiếm Mythic tương đương các unit Tối thượng
        class: "c_mythic",
        atk: 540, // Chỉ số ATK cao, phản ánh sức mạnh nắm đấm Chú lực
        hp: 580, // Chỉ số HP Bruiser cực kỳ trâu bò, chống chịu tốt
        passive: {
            name: "Kokuensen & Kính Thiên Quyền",
            desc: "22% tỷ lệ bộc phát [Hắc Thiểm]: Đấm liên hoàn 4 phát cực đại vào mục tiêu chính gây tổng cộng 480% ATK sát thương chuẩn, đập tan mọi lớp Khiên và làm choáng kẻ địch 1 giây, đồng thời phục hồi 15% lượng máu đã mất. Khi HP dưới 40%, Yuji tiến vào trạng thái Giác Ngộ, tăng mạnh tỷ lệ kích hoạt Hắc Thiểm lên thành 40%."
        },
        content: `
    <div class="yuji-container">
      <div class="yuji-curse-aura"></div>
      <div class="yuji-divergent-glow"></div>
      <div class="yuji-black-flash-sparks">
        <i class="yuji-spark ys1"></i>
        <i class="yuji-spark ys2"></i>
        <i class="yuji-spark ys3"></i>
        <i class="yuji-spark ys4"></i>
      </div>
      <div class="yuji-core">
        <div class="yuji-hair"></div>
        YJ
      </div>
    </div>
  `
    },
    {
        id: 'nobara_jjk_mythic',
        name: "Nobara Kugisaki",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 430,
        passive: {
            name: "Sô Linh Chú Pháp & Cộng Hưởng (Resonance)",
            desc: "22% tỷ lệ vung búa phóng [Trâm Cài - Kanzashi], gây 200% ATK lên mục tiêu chính và ghim 'Đinh Chú Lực' (Thiêu đốt 12% ATK/s). Mỗi lần xuất chiêu tích 1 tầng Chú Lực. Khi đủ 3 tầng hoặc HP < 35%: Nobara rút Hình Nhân Rơm, đóng đinh bộc phát [Cộng Hưởng - Resonance]. Xóa bỏ mọi lớp Khiên của toàn bộ kẻ địch, giáng 420% ATK sát thương chuẩn trực tiếp vào linh hồn (Choáng 1.5s), tự hồi 20% HP và hưng phấn tăng 15% ATK vĩnh viễn."
        },
        content: `
        <div class="nobara-container">
            <div class="nbr-cursed-aura"></div>
            
            <div class="nbr-nails-flight">
                <i class="nbr-nail n1"></i>
                <i class="nbr-nail n2"></i>
                <i class="nbr-nail n3"></i>
            </div>
            
            <div class="nbr-resonance-link"></div>
            <div class="nbr-impact-wave"></div>
            
            <div class="nbr-straw-doll">
                <div class="doll-head"></div>
                <div class="doll-body"></div>
                <div class="doll-heart"></div>
            </div>

            <div class="nbr-hammer"></div>

            <div class="nbr-core">
                <div class="nbr-hair"></div>
                <div class="nbr-eyes"></div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'yuta_okkotsu',
        name: "Yuta Okkotsu",
        chance: 1,

        class: "c_mythic",
        atk: 450,
        hp: 620,
        passive: {
            name: "Tình Yêu Thuần Khiết & Chú Thuật Phản Chuyển",
            desc: "Mỗi lần xuất chiêu tích 1 tầng [Nhẫn Đính Hôn]. 22% tỷ lệ (hoặc khi đủ 3 tầng / HP < 40%): Yuta triệu hồi Rika toàn phần, giải phóng [True Love Beam] phá nát mọi Khiên, gây 420% ATK sát thương AoE lên toàn bộ kẻ địch (Choáng 1.5s), tự tạo Khiên bằng 25% HP. Nếu không dùng tuyệt kỹ, Yuta vung kiếm chém mục tiêu chính 220% ATK và dùng Chú Thuật Phản Chuyển hồi 15% HP tối đa cho đồng đội thấp máu nhất."
        },
        content: `
        <div class="yuta-mythic-container">
            <div class="yt-cursed-aura"></div>
            
            <div class="yt-rika-phantom">
                <div class="yt-rika-eye"></div>
            </div>

            <div class="yt-love-beam"></div>
            <div class="yt-beam-impact"></div>

            <div class="yt-katana-slash"></div>

            <div class="yt-core">
                <div class="yt-hair"></div>
                <div class="yt-engagement-ring">💍</div>
                Y
            </div>
            
            <div class="yt-particles">
                <i class="yp1"></i><i class="yp2"></i><i class="yp3"></i><i class="yp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'hakari_kinji',
        name: "Hakari Kinji",
        chance: 10,
        class: "c_legendary",
        atk: 195,
        hp: 350,
        passive: {
            name: "Tự Hoàn Thiện Bản Thân – Đặt Cược Sinh Tử",
            desc: "72% tỷ lệ mỗi đòn đánh kích hoạt Canh Bạc Sinh Tử (tung xúc xắc định mệnh): THUA (35%) → chỉ gây 60% ATK nhưng Tự Hoàn Thiện kích hoạt, nhận Khiên 12% HP tối đa và +1 stack ATK vĩnh viễn (tối đa 8 stack, mỗi stack +3% ATK). HÒA (35%) → gây 140% ATK kèm thiêu đốt nhẹ. THẮNG LỚN / JACKPOT (30%) → gây 260% ATK, Choáng 1s, +2 stack. Khi đạt full 5 stack, tự động Triển Khai Lĩnh Vực 'Tư Hỏa Xa Mật Ái' (Private Pure Love Train): sát thương CHUẨN 320% ATK xuyên khiên lên toàn bộ kẻ địch, Choáng 1.5s, hồi 25% HP tối đa, reset stack về 0."
        },
        content: `
<div class="hakari-container">
    <div class="hakari-aura"></div>
    <div class="hakari-chain-ring"></div>
    <div class="hakari-dice-orbit">
        <span class="hk-dice d1">⚄</span>
        <span class="hk-dice d2">⚅</span>
        <span class="hk-dice d3">⚂</span>
    </div>
    <div class="hakari-card-fx">
        <i class="hkc1"></i><i class="hkc2"></i>
    </div>
    <div class="hakari-domain-flash"></div>
    <div class="hakari-core">
        <div class="hakari-dreadlocks"></div>
        <div class="hakari-eyes"></div>
        <span style="position:relative;z-index:2;font-size:12px;">HK</span>
    </div>
</div>`
    },
    {
        id: 'sukuna_mythic',
        name: "Ryomen Sukuna",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 620, // Sát thương áp đảo
        hp: 420, // Đủ trâu nhờ Phản Chuyển
        passive: {
            name: "Bát Trác Phục Ma & Hỏa Tiễn Fuga",
            desc: "20% tỷ lệ tung 'Bát' (Cleave) chém nát mục tiêu chính gây 300% ATK, 2 mục tiêu phụ chịu 100% ATK, gây Chảy Máu (10% ATK/s) và tự hồi 10% HP (Phản Chuyển). NẾU HP dưới 40%, Sukuna cười nhạt mở Bành Trướng Lãnh Địa: [Phục Ma Ngự Trác] kết hợp [Fuga]! Thiêu rụi TOÀN BỘ kẻ địch với 450% ATK, xóa sạch khiên, thiêu đốt cực mạnh và tự hồi phục 30% HP tối đa."
        },
        content: `
        <div class="skn-mythic-container">
            <div class="skn-cursed-aura"></div>
            
            <div class="skn-domain-bg"></div>
            <div class="skn-shrine-gate"></div>
            
            <div class="skn-fuga-arrow"></div>
            <div class="skn-fuga-explosion"></div>

            <div class="skn-slashes">
                <div class="skn-slash s1"></div>
                <div class="skn-slash s2"></div>
                <div class="skn-slash s3"></div>
                <div class="skn-slash s4"></div>
            </div>

            <div class="skn-core">
                <div class="skn-tattoos"></div>
                <div class="skn-four-eyes">
                    <i class="e1"></i><i class="e2"></i>
                    <i class="e3"></i><i class="e4"></i>
                </div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'emiya_archer',
        name: "Emiya (Archer)",
        chance: 10, // Tỷ lệ Legendary
        class: "c_legendary",
        atk: 185,
        hp: 290,
        passive: {
            name: "Unlimited Blade Works",
            desc: "20% tỷ lệ xuất kiếm: Phóng 'Kiếm Vũ' gây 200% ATK lên toàn bộ kẻ địch và gây Chảy máu (10% ATK/s trong 3s). Nếu HP dưới 40%, Emiya giương cung phóng 'Caladbolg II' hủy diệt mục tiêu chính (400% ATK), làm choáng 1.5s và dựng khiên 7 lớp 'Rho Aias' bảo vệ bản thân bằng 25% HP tối đa."
        },
        content: `
        <div class="emiya-container">
            <div class="emiya-ubw-gears">
                <div class="emiya-gear eg1"></div>
                <div class="emiya-gear eg2"></div>
            </div>
            
            <div class="emiya-rho-aias"></div>
            <div class="emiya-caladbolg"></div>
            
            <div class="emiya-sword-rain">
                <div class="e-rain-sword ers1"></div>
                <div class="e-rain-sword ers2"></div>
                <div class="e-rain-sword ers3"></div>
                <div class="e-rain-sword ers4"></div>
            </div>
            
            <div class="emiya-core">
                <div class="emiya-kanshou"></div>
                <div class="emiya-bakuya"></div>
                E
            </div>
        </div>
    `
    },
    {
        id: 'emiya_shirou_fgo',
        name: "Emiya Shirou",
        chance: 10,
        class: "c_legendary",
        atk: 165,
        hp: 315,
        passive: {
            name: "Trace On & Nine Lives Blade Works",
            desc: "25% tỷ lệ Kích Hoạt Mạch Ma Thuật (Trace On), phóng Kanshou & Bakuya Overedge gây 200% ATK lên mục tiêu chính và 80% lên 1 mục tiêu phụ. NẾU HP dưới 40%, Shirou vượt qua giới hạn, thi triển [Nine Lives Blade Works]: Gây 380% ATK lên mục tiêu chính, phá hủy toàn bộ Khiên của mục tiêu và tự tạo Khiên bằng 20% HP tối đa cho bản thân."
        },
        content: `
        <div class="shirou-fgo-container">
            <div class="shirou-circuits-aura"></div>
            <div class="shirou-projection-zone">
                <div class="shirou-sword kanshou-overedge"></div>
                <div class="shirou-sword bakuya-overedge"></div>
            </div>
            <div class="shirou-nine-lives-fx">
                <div class="nl-slash nl1"></div>
                <div class="nl-slash nl2"></div>
                <div class="nl-slash nl3"></div>
            </div>
            <div class="shirou-core">
                <div class="shirou-magic-circuits"></div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'rin_tohsaka_fgo',
        name: 'Rin Tohsaka',
        chance: 8,
        class: 'c_legendary',
        atk: 148,
        hp: 390,

        passive: {
            name: 'Jewel Mage - Gem Resonance',
            desc: "Mỗi đòn đánh Rin nạp 1 viên đá (Ruby → Topaz → Sapphire). Đủ 3 viên tung [Triple Jewel]: Ruby bắn cầu lửa 80% ATK lên mục tiêu chính kèm Thiêu Đốt (6% ATK/s trong 3s), Topaz giáng sét 35% ATK + Choáng 0.8s lên 1 địch khác, Sapphire bọc Rin Khiên 8% HP tối đa. Mỗi lần tung thứ 3 trở thành [Unlimited Jewel Works]: mưa đá 45% ATK lên TOÀN BỘ địch (Thiêu Đốt 5% ATK/s trong 2s), rồi Vạn Hoa Kính giáng 90% ATK lên mục tiêu chính — phá sạch Khiên, kích nổ toàn bộ Thiêu Đốt còn lại của Rin trên mục tiêu, Choáng 1s và hồi 8% HP tối đa cho Rin."
        },

        content: `
        <div class="rtj-container">
            <div class="rtj-shadow"></div>
            <div class="rtj-aura"></div>

            <div class="rtj-ring rtj-ring-o"></div>
            <div class="rtj-ring rtj-ring-i"></div>

            <div class="rtj-gems">
                <i class="rtj-gem rtj-g1 rtj-ruby"></i>
                <i class="rtj-gem rtj-g2 rtj-topaz"></i>
                <i class="rtj-gem rtj-g3 rtj-sapphire"></i>
            </div>

            <div class="rtj-figure">
                <div class="rtj-tail rtj-tl"></div>
                <div class="rtj-tail rtj-tr"></div>
                <div class="rtj-body"></div>
                <div class="rtj-skirt"></div>
                <div class="rtj-pendant"></div>
                <div class="rtj-head">
                    <div class="rtj-hair"></div>
                    <div class="rtj-eyes"></div>
                </div>
                <div class="rtj-arm"></div>
            </div>
        </div>
    `
    },
    {
        id: 'saber_artoria_fgo',
        name: "Artoria (Saber)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 510,
        hp: 530,
        passive: {
            name: "Invisible Air & Excalibur",
            desc: "20% tỷ lệ tung 'Phong Vương Kết Giới' (Invisible Air), lướt chém 2 kẻ địch gây 200% ATK và tự tạo Khiên bằng 15% HP tối đa. NẾU HP dưới 40%, Saber giải phóng Thánh Kiếm, hô vang 'EXCALIBUR' xé toạc chiến trường: Gây 450% ATK lên TOÀN BỘ kẻ địch, thiêu đốt bằng ánh sáng (10% ATK/s) và bọc Khiên 20% HP tối đa cho TOÀN ĐỘI."
        },
        content: `
        <div class="saber-fgo-container">
            <div class="saber-wind-barrier"></div>
            <div class="saber-particles">
                <i class="sp1"></i><i class="sp2"></i><i class="sp3"></i><i class="sp4"></i>
            </div>
            <div class="saber-excalibur-beam"></div>
            <div class="saber-core">
                <div class="saber-ahoge"></div>
                S
            </div>
        </div>
    `
    },
    {
        id: 'gilgamesh_fgo',
        name: "Gilgamesh (Archer)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 550, // Sát thương khởi điểm cực khủng
        hp: 450, // Máu ở mức khá
        passive: {
            name: "Gate of Babylon & Enuma Elish",
            desc: "20% tỷ lệ mở Cổng Babylon, phóng 4 vũ khí ngẫu nhiên vào đội hình địch (mỗi đòn 100% ATK). NẾU HP dưới 40%, Vua Anh Hùng rút thanh kiếm xoắn ốc Ea, thi triển [Enuma Elish] xé toạc Không Gian: Xóa sạch Khiên của TOÀN BỘ kẻ địch, gây 450% ATK sát thương chuẩn, và ngạo nghễ tạo Khiên bằng 30% HP tối đa cho bản thân."
        },
        content: `
        <div class="gilgamesh-container">
            <div class="gil-gob-portal"></div>
            <div class="gil-weapons">
                <div class="gil-wep w1" style="--rot: -30deg;"></div>
                <div class="gil-wep w2" style="--rot: 45deg;"></div>
                <div class="gil-wep w3" style="--rot: -60deg;"></div>
                <div class="gil-wep w4" style="--rot: 120deg;"></div>
            </div>
            <div class="gil-ea">
                <div class="ea-cylinder"></div>
            </div>
            <div class="gil-core">G</div>
        </div>
    `
    },
    {
        id: 'flash_jl',
        name: "The Flash",
        chance: 10,
        class: "c_legendary",
        atk: 140, // Base ATK thấp nhưng bù lại bằng đa mục tiêu và tốc độ
        hp: 310,
        passive: {
            name: "Speed Force · Phantom Barrage",
            desc: "Mỗi đòn đánh tích 1 Xung Tốc Độ (tối đa 4). Đủ 4 xung: PHANTOM BARRAGE – lao xuyên toàn bộ kẻ địch 3 lượt, mỗi lượt 70% ATK (tổng 210% ATK, làm choáng 0.5s), rồi LIGHTNING STRIKE giáng thêm 80% ATK lên kẻ địch yếu nhất; dòng Speed Force tạo khiên 12% HP tối đa cho đồng đội thấp máu nhất. Khi HP ≤ 35% (hồi chiêu 18s): ĐẢO NGƯỢC THỜI GIAN – hồi 30% HP, khiên 15% HP, +10% ATK, xóa Thiêu đốt/choáng của bản thân và làm kẻ địch đứng im 0.8s."
        },
        content: `
        <div class="flash-jl-container">
            <div class="flash-jl-speedforce-aura"></div>
            <div class="flash-jl-afterimages">
                <div class="flash-jl-clone c1"></div>
                <div class="flash-jl-clone c2"></div>
            </div>
            <div class="flash-jl-lightning">
                <i class="fl1"></i><i class="fl2"></i><i class="fl3"></i><i class="fl4"></i><i class="fl5"></i>
            </div>
            <div class="flx-ring"></div>
            <div class="flx-clock"></div>
            <div class="flash-jl-core">
                <div class="flx-wing l"></div><div class="flx-wing r"></div>
                <div class="flx-visor"></div>
                <div class="flash-jl-emblem">⚡</div>
            </div>
            <div class="flx-flare"></div>
            <div class="flx-pips"><i></i><i></i><i></i><i></i></div>
        </div>
    `
    },
    {
        id: 'batman_dc',
        name: "Batman (DC)",
        chance: 10,
        class: "c_legendary",
        atk: 168,
        hp: 330,
        passive: {
            name: "Gotham Protocol",
            desc: "22% tỷ lệ (hoặc đủ 3 đòn tích tụ) kích hoạt Bat-Sigil: gây 170% ATK lên mục tiêu chính, 70% ATK lên tối đa 2 kẻ khác, tạo khiên 12% HP cho bản thân, bơm khiên 8% HP cho đồng đội yếu nhất. Dưới 45% HP, hồi 10% HP tối đa. Hiệu ứng hình ảnh Bat-Signal bùng nổ."
        },
        content: `
        <div class="batman-container">
            <div class="batman-signal"></div>
            <div class="batman-shadow"></div>
            <div class="batman-cape"></div>
            <div class="batman-batarang batman-batarang-left"></div>
            <div class="batman-batarang batman-batarang-right"></div>
            <div class="batman-grapple"></div>
            <div class="batman-mask">
                <div class="batman-chest">B</div>
            </div>
        </div>
    `
    },
    {
        id: 'superman_dc',
        name: "Superman (DC)",
        chance: 1,

        class: "c_mythic",
        atk: 420,
        hp: 540,
        passive: {
            name: "Solar Heat Sweep & Man of Steel · Last Stand",
            desc: "【Solar Heat Sweep】 Mỗi đòn tích 1 Năng Lượng Mặt Trời (tối đa 3; có Batman trong đội tăng lên 28% tỷ lệ kích hoạt sớm). Khi đủ 3 tầng hoặc kích hoạt sớm: Superman lao tới quét tia nhiệt — gây 240% ATK lên mục tiêu chính (290% ATK nếu trên 70% HP, 310% ATK nếu có Batman) kèm Choáng 0.55s–0.7s, quét 95% ATK (105%–110% ATK khi cường hóa) lên toàn bộ địch còn lại và tạo Khiên 12% HP tối đa cho đồng đội thấp máu nhất (hồi 5% HP tối đa cho cả hai nếu có Batman).\n【Man of Steel · Last Stand】 Khi HP ≤ 38% (1 lần/trận): bùng nổ khí chất Thép — hồi 26% HP tối đa, nhận Khiên 18% HP tối đa, tăng +15% ATK trong trận, xóa Thiêu đốt/Choáng và đẩy lùi nhịp toàn bộ địch 0.65s."
        },
        content: `
        <div class="superman-container" data-sup-stacks="0">
            <div class="superman-solar-aura"></div>
            <div class="superman-orbit superman-orbit-1"></div>
            <div class="superman-orbit superman-orbit-2"></div>

            <div class="superman-charge-halo"></div>
            <div class="superman-justice-ring"></div>

            <div class="superman-cape"></div>

            <div class="superman-arm superman-arm-left"></div>
            <div class="superman-arm superman-arm-right"></div>

            <div class="superman-face"></div>
            <div class="superman-torso">
                <div class="superman-emblem">S</div>
            </div>

            <div class="superman-heat"></div>
            <div class="superman-heat-beam"></div>
            <div class="superman-landing-crack"></div>

            <div class="sup-solar-flare"></div>
            <div class="sup-shockwave"></div>
            <div class="sup-pips"><i></i><i></i><i></i></div>

            <div class="superman-particles">
                <span class="sp1"></span>
                <span class="sp2"></span>
                <span class="sp3"></span>
                <span class="sp4"></span>
            </div>
        </div>
    `
    },
    {
        id: 'wonder_woman_dc',
        name: "Wonder Woman (DC)",
        chance: 1,

        class: "c_mythic",
        atk: 395,
        hp: 510,
        passive: {
            name: "Aegis of Themyscira",
            desc: "Mỗi đòn đánh tích 1 Điểm Chân Lý (tối đa 3). Mỗi đòn có 20% tỷ lệ tung [Lasso of Truth], hoặc chắc chắn tung khi đủ 3 điểm: gây 220% ATK lên mục tiêu chính (Choáng 0.65s) và 70% ATK lên TOÀN BỘ kẻ địch còn lại, bọc Khiên 8% HP tối đa cho từng đồng đội, tự bọc Khiên 10% HP tối đa và hồi 8% HP tối đa cùng 12% sát thương đòn chính. Nếu trong đội có Batman (DC) hoặc Superman (DC): tỷ lệ 24%, đòn chính 240% ATK, và mỗi người trong số họ nhận thêm Khiên 6% + hồi 4% HP tối đa. Nếu có cả Batman lẫn Superman (Trinity): tỷ lệ 28%, đòn chính 260% ATK (Choáng 0.9s), lan 95% ATK, Khiên đồng đội 12%, tự bọc Khiên 16% và hồi 12% HP tối đa; ngay từ đầu trận cả ba nhận +15% ATK và HP."
        },
        content: `
        <div class="wonderwoman-container">
            <div class="ww-aura"></div>
            <div class="ww-star-ring"></div>
            <div class="ww-lasso-orbit"></div>

            <div class="ww-bracer ww-bracer-left"></div>
            <div class="ww-bracer ww-bracer-right"></div>

            <div class="ww-hair"></div>
            <div class="ww-crown"></div>

            <div class="ww-body">
                <div class="ww-emblem">W</div>
            </div>

            <div class="ww-lasso"></div>

            <div class="ww-particles">
                <span class="wwp1"></span>
                <span class="wwp2"></span>
                <span class="wwp3"></span>
                <span class="wwp4"></span>
            </div>
        </div>
    `
    },
    {
        id: 'deku_mythic',
        name: "Izuku Midoriya (base)",
        chance: 1,
 // Tỷ lệ Mythic 1%
        class: "c_mythic",
        atk: 500, // Sức tấn công thuộc hàng top server
        hp: 480, // HP mức khá
        passive: {
            name: "One For churo& Shoot Style",
            desc: "20% tỷ lệ tung đòn [Smash 100%]: Gây 350% ATK lên mục tiêu chính (Làm choáng 1s) và 150% ATK sát thương lan, nhưng Deku tự chịu sát thương phản lực bằng 15% HP hiện tại. NẾU HP dưới 35%: Chuyển sang [Shoot Style] - Deku không bị phản lực, đổi lại sát thương giảm còn 250% ATK nhưng tạo Khiên 20% HP tối đa cho bản thân."
        },
        content: `
        <div class="deku-mythic-container">
            <div class="deku-ofa-aura"></div>
            <div class="deku-wind-pressure"></div>
            <div class="deku-shockwave"></div>
            <div class="deku-lightning-sparks">
                <i class="dl1"></i><i class="dl2"></i><i class="dl3"></i>
                <i class="dl4"></i><i class="dl5"></i>
            </div>
            <div class="deku-smash-arm"></div>
            <div class="deku-core">D</div>
        </div>
    `
    },
    {
        id: 'deku_50_percent',
        name: "Izuku Midoriya (50%)",
        chance: 1,
 // tỷ lệ Mythic như cũ
        class: "c_mythic",
        atk: 580, // giảm nhẹ ATK base, nhưng passive sẽ bù
        hp: 380, // tăng HP chút để trâu hơn
        passive: {
            name: "⚡ 50% FULL COWL – BLACKWHIP SURGE ⚡",
            desc: "Mỗi đòn đánh tích 1 tầng Adrenaline (tối đa 3). Khi đủ 3 tầng hoặc HP < 40%: tiêu hao toàn bộ Adrenaline, kích hoạt SURGE MODE: Quét Blackwhip trói buộc toàn bộ địch (Choáng 1s), giáng Manchester Smash vào mục tiêu chính (280% ATK) + 2 mục tiêu phụ (120% ATK), tự hồi 10% HP, nhận Khiên 15% HP, và tăng vĩnh viễn 12% ATK (tối đa 2 lần). Ngoài ra, mỗi lần tấn công còn có 22% tỷ lệ kích hoạt Blackwhip phụ (gây 140% ATK, Choáng 0.5s lên 1 mục tiêu khác)."
        },
        content: `
<div class="deku50-rework-container">
    <div class="deku50-aura"></div>
    <div class="deku50-blackwhip-orb"></div>
    <div class="deku50-blackwhip-trails">
        <div class="bw-trail t1"></div>
        <div class="bw-trail t2"></div>
        <div class="bw-trail t3"></div>
    </div>
    <div class="deku50-surge-impact"></div>
    <div class="deku50-slash-marks">
        <div class="slash s1"></div>
        <div class="slash s2"></div>
        <div class="slash s3"></div>
    </div>
    <div class="deku50-core">
        <div class="deku50-eyes"></div>
        <span>50%</span>
    </div>
    <div class="deku50-particles">
        <i></i><i></i><i></i><i></i>
    </div>
</div>`
    },
    {
        id: 'deku_100_fullcowl',
        name: "Izuku Midoriya (100% Full Cowl)",
        chance: 1,

        class: "c_mythic",
        atk: 800, // tăng nhẹ so với cũ (760)
        hp: 450, // tăng nhẹ để trâu hơn
        passive: {
            name: "⚡ UNITED STATES OF SMASH ⚡",
            desc: "Mỗi đòn đánh tích 1 tầng 'Smash Momentum' (tối đa 3). Khi đủ 3 tầng hoặc HP < 40%: tiêu hao toàn bộ, bùng nổ [United States of Smash] – lao vào mục tiêu chính gây 450% ATK (choáng 1.5s), sóng xung kích 150% ATK toàn bộ địch, tự tạo khiên 25% HP, hồi 12% HP. Ngoài ra, 25% tỷ lệ mỗi đòn đánh thường tung 'Delaware Smash' gây thêm 180% ATK, giảm 10% ATK địch trong 2 lượt. Nếu có All Might hoặc Deku 50% trong đội, sát thương chính tăng lên 550% ATK và khiên 10% HP toàn đội."
        },
        content: `
        <div class="deku-ultimate-container">
            <div class="du-aura"></div>
            <div class="du-speed-ring"></div>
            
            <!-- Blackwhip quất nhẹ (idle) -->
            <div class="du-blackwhip-tendril t1"></div>
            <div class="du-blackwhip-tendril t2"></div>
            
            <!-- Các tia lửa điện xanh -->
            <div class="du-lightning-bolts">
                <i class="du-bolt b1"></i>
                <i class="du-bolt b2"></i>
                <i class="du-bolt b3"></i>
                <i class="du-bolt b4"></i>
                <i class="du-bolt b5"></i>
            </div>
            
            <!-- Hiệu ứng bụi đất văng lên -->
            <div class="du-dust">
                <span class="dust1"></span>
                <span class="dust2"></span>
                <span class="dust3"></span>
            </div>
            
            <!-- Cánh tay Smash (thường ẩn, sẽ bung khi active) -->
            <div class="du-smash-arm"></div>
            <div class="du-impact-flash"></div>
            
            <!-- Core nhân vật -->
            <div class="du-core">
                <div class="du-eyes"></div>
                <div class="du-hair"></div>
                <span class="du-label">100%</span>
            </div>
            
            <!-- Vết nứt không khí sau đòn -->
            <div class="du-cracks">
                <div class="crack c1"></div>
                <div class="crack c2"></div>
                <div class="crack c3"></div>
            </div>
        </div>
    `
    },
    {
        id: 'bakugo_mythic',
        name: "Katsuki Bakugo",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 580, // Damage gốc khổng lồ
        hp: 420, // Máu ở mức khá
        passive: {
            name: "AP Shot & Howitzer Impact",
            desc: "25% tỷ lệ dùng [AP Shot] bắn xuyên thấu gây 200% ATK lên mục tiêu chính và 100% ATK lên 1 mục tiêu phụ. Mỗi đòn tấn công của Bakugo tích 1 tầng 'Sức Mạn'. Khi đủ 4 tầng, tiêu hao tất cả để tung [Howitzer Impact] gây sát thương bùng nổ 400% ATK lên TOÀN BỘ kẻ địch. (Nếu có Deku trong đội, sát thương Howitzer Impact tăng thành 550% ATK)."
        },
        content: `
        <div class="bakugo-mythic-container">
            <div class="bakugo-tornado"></div>
            <div class="bakugo-explosions">
                <div class="b-boom b1"></div>
                <div class="b-boom b2"></div>
                <div class="b-boom b3"></div>
            </div>
            <div class="bakugo-bracer left" style="--rot: 15deg"></div>
            <div class="bakugo-bracer right" style="--rot: -15deg"></div>
            <div class="bakugo-sweat"><i></i><i></i></div>
            <div class="bakugo-core">
                <div class="bakugo-hair"></div>
                <div class="bakugo-mask"></div>
                B
            </div>
        </div>
    `
    },
    {
        id: 'todoroki_mythic',
        name: "Todoroki Shoto",
        chance: 1,

        class: "c_mythic",
        atk: 490,
        hp: 490,
        passive: {
            name: "Phóng Lãnh Tỏa Nhiệt",
            desc: "22% tỷ lệ bộc phát sức mạnh hai nửa: Đóng băng tuyệt đối mục tiêu chính (Choáng 2s) và nhận Khiên Băng 20% HP tối đa. Ngay sau đó, giải phóng biển lửa gây 250% ATK lên TOÀN BỘ kẻ địch và Thiêu Đốt (12% ATK/s trong 3s). Nếu có Deku hoặc Bakugo trong đội, lửa bùng nổ cực đại gây 380% ATK."
        },
        content: `
        <div class="todoroki-mythic-container">
            <div class="todo-split-aura"></div>
            <div class="todo-energy-ring"></div>
            
            <div class="todo-skill-ice-nova"></div>
            <div class="todo-skill-fire-blast"></div>
            
            <div class="todo-ice-spikes">
                <div class="todo-ice ti1" style="--rot: 45deg;"></div>
                <div class="todo-ice ti2" style="--rot: 15deg;"></div>
            </div>
            
            <div class="todo-flames">
                <div class="todo-flame tf1"></div>
                <div class="todo-flame tf2"></div>
            </div>
            
            <div class="todo-particles">
                <i class="tp-fire" style="animation-delay: 0s;"></i>
                <i class="tp-fire" style="animation-delay: 0.5s; left: 20%;"></i>
                <i class="tp-ice" style="animation-delay: 0.2s;"></i>
                <i class="tp-ice" style="animation-delay: 0.7s; right: 20%;"></i>
            </div>
            
            <div class="todo-core">T</div>
        </div>
    `
    },
    {
        id: 'churo_mythic',
        name: "Churo (Symbol of Peace)",
        chance: 1,

        class: "c_mythic",
        atk: 540,
        hp: 560,
        passive: {
            name: "United States of Smash",
            desc: "18% tỷ lệ bùng nổ sức mạnh anh hùng. Churo lao vào mục tiêu chính, gây 300% ATK và choáng 1.2s. Đồng thời tạo sóng áp lực gây 120% ATK lên tối đa 2 kẻ địch khác và bọc khiên cho toàn đội bằng 8% HP tối đa. Nếu HP của Churo dưới 35%, chiêu đổi sang trạng thái 'Last Smash': đòn chính tăng lên 430% ATK, gây thêm 160% ATK lên toàn bộ địch, hồi ngay 12% HP tối đa và tạo khiên mạnh hơn. Nếu trong đội có Deku, tỷ lệ kích hoạt tăng lên 25%, Churo và Deku cùng nhận thêm 10% ATK, và toàn đội được cộng thêm 5% HP tối đa khiên mỗi lần passive nổ."
        },
        content: `
        <div class="churo-mythic-container">
            <div class="churo-aura"></div>
            <div class="churo-ring"></div>

            <div class="churo-cape"></div>

            <div class="churo-hair"></div>
            <div class="churo-face"></div>

            <!-- 👊 CÁNH TAY SMASH (ẨN MẶC ĐỊNH) -->
            <div class="churo-smash-arm"></div>

            <!-- 💥 HIỆU ỨNG VỤ NỔ (ẨN MẶC ĐỊNH) -->
            <div class="churo-impact-flash"></div>
            <div class="churo-shockwave-ring"></div>
            <div class="churo-speed-lines"></div>

            <div class="churo-sparks">
                <i class="am1"></i>
                <i class="am2"></i>
                <i class="am3"></i>
                <i class="am4"></i>
                <i class="am5"></i>
            </div>

            <div class="churo-core">A</div>
        </div>
    `
    },
{
    id: 'okarun_dandadan',
    name: "Okarun (Turbo Granny)",
    chance: 10,
    class: "c_legendary",
    atk: 200,
    hp: 330,
    passive: {
        name: "Turbo Granny — Tốc Độ Là Nỗi Sợ",
        desc: "Mỗi đòn đánh tích 1 tầng [Tốc Độ] (tối đa 5), mỗi tầng cộng thêm 4% ATK sát thương vào đòn đánh. 16% cơ hội [Turbo Dash]: 2 nhát lướt 75% ATK lên 2 kẻ địch và +1 tầng. Đủ 5 tầng: [ELOIM ESSAIM] – hóa thân Trùm Ẩn, chém 3 nhát (90% / 90% / 200% ATK sát thương chuẩn, nhát đầu phá khiên) vào kẻ thấp máu nhất, Choáng 1.8s, Thiêu Đốt 3 lượt, lan 110% ATK sang tối đa 2 kẻ khác và hồi 10% HP. Nếu hạ gục mục tiêu: hồi thêm 8% HP, Khiên 18% HP và +2 tầng. Khi HP ≤ 30% (1 lần/trận): [Turbo Granny Nhập Thể] – Khiên 15% HP, tung ngay Eloim Essaim và 3 đòn kế tiếp tích tầng gấp đôi. Có Momo trong đội: Eloim Essaim mạnh thêm 20% và hồi 10% HP cho Momo."
    },
    content: `
    <div class="okr2-wrap" data-s="0">
        <div class="okr2-aura"></div>
        <div class="okr2-shock"></div>
        <div class="okr2-lines"><i></i><i></i><i></i></div>
        <div class="okr2-dust"><i></i><i></i><i></i></div>
        <div class="okr2-ghost g1"></div>
        <div class="okr2-ghost g2"></div>
        <div class="okr2-head">
            <div class="okr2-hair"></div>
            <div class="okr2-eye l"></div>
            <div class="okr2-eye r"></div>
            <div class="okr2-mouth"></div>
        </div>
        <div class="okr2-pips"><i class="okr2-pip"></i><i class="okr2-pip"></i><i class="okr2-pip"></i><i class="okr2-pip"></i><i class="okr2-pip"></i></div>
        <div class="okr2-flash"></div>
        <div class="okr2-slash a"></div>
        <div class="okr2-slash b"></div>
        <div class="okr2-slash c"></div>
    </div>
    `
},
    {
        id: 'momo_ayase_psychic',
        name: 'Momo Ayase (Psychic)',
        chance: 1,

        class: 'c_mythic',
        atk: 470,
        hp: 520,
        passive: {
            name: 'Linh Khí Bùng Nổ (Spiritual Eruption)',
            desc: 'Momo tích lũy 1 tầng [Linh Khí] mỗi lần tấn công (tối đa 4). Khi đạt 4 tầng hoặc HP < 40%, cô giải phóng toàn bộ năng lượng tâm linh tạo thành Vụ Nổ Tinh Thần, gây 280% ATK lên TOÀN BỘ kẻ địch và Làm Choáng 1.5s. Đồng thời, cô bọc Khiên Tâm Linh bằng 20% HP tối đa cho bản thân và hồi 15% HP cho đồng đội thấp máu nhất. Nếu trong đội có Okarun, Momo nhận thêm 20% lượng Khiên và tăng 15% ATK vĩnh viễn trong trận.'
        },
        content: `
        <div class="momo-container">
            <!-- Hào quang tâm linh tím xanh -->
            <div class="momo-psychic-aura"></div>
            
            <!-- Vòng tròn năng lượng xoay -->
            <div class="momo-energy-ring"></div>
            
            <!-- Các mảnh linh hồn bay quanh -->
            <div class="momo-spirit-fragments">
                <i class="spirit-fragment sf1"></i>
                <i class="spirit-fragment sf2"></i>
                <i class="spirit-fragment sf3"></i>
                <i class="spirit-fragment sf4"></i>
                <i class="spirit-fragment sf5"></i>
                <i class="spirit-fragment sf6"></i>
            </div>
            
            <!-- Tia năng lượng tâm linh (ẩn mặc định) -->
            <div class="momo-psychic-beam"></div>
            
            <!-- Vụ nổ tinh thần (ẩn mặc định) -->
            <div class="momo-spiritual-burst"></div>
            
            <!-- Tàn ảnh dịch chuyển (ẩn mặc định) -->
            <div class="momo-afterimage"></div>
            
            <!-- Lõi nhân vật -->
            <div class="momo-core">
                <div class="momo-hair"></div>
                <div class="momo-eyes">
                    <span></span><span></span>
                </div>
                <div class="momo-ribbon"></div>
                <span>M</span>
            </div>
            
            <!-- Hạt linh khí bay lên -->
            <div class="momo-particles">
                <i class="mp1"></i><i class="mp2"></i>
                <i class="mp3"></i><i class="mp4"></i>
                <i class="mp5"></i><i class="mp6"></i>
            </div>
        </div>
    `
    },
    {
        id: 'goku_base',
        name: "Son Goku (Base)",
        chance: 1,

        class: "c_mythic",
        atk: 485,
        hp: 525,
        passive: {
            name: "Kaioken Pulse & Zenkai Awakening",
            desc: "18% tỷ lệ bộc phát Kamehameha nén lực: đòn chính gây 235% ATK, xé lan 85% ATK lên toàn bộ kẻ địch, làm choáng mục tiêu chính 0.55s và đốt thêm 10% ATK mỗi giây trong 3s lên toàn bộ địch. Khi HP lần đầu tụt xuống dưới 35%: kích hoạt Zenkai, hồi 35% HP tối đa, tăng vĩnh viễn 25% ATK, tạo khiên bằng 12% HP tối đa và Kamehameha của Goku chuyển sang trạng thái siêu bùng nổ."
        },
        content: `
        <div class="goku-primal-v2-container">
            <div class="goku-primal-v2-aura"></div>
            <div class="goku-primal-v2-ring"></div>

            <div class="goku-primal-v2-dust gd1"></div>
            <div class="goku-primal-v2-dust gd2"></div>
            <div class="goku-primal-v2-dust gd3"></div>

            <div class="goku-primal-v2-after a1"></div>
            <div class="goku-primal-v2-after a2"></div>

            <div class="goku-primal-v2-beam"></div>
            <div class="goku-primal-v2-burst"></div>

            <div class="goku-primal-v2-core">
                <div class="goku-primal-v2-hair"></div>
                <div class="goku-primal-v2-gi"></div>
                <div class="goku-primal-v2-eye"></div>
                G
            </div>
        </div>
    `
    },
    {
        id: 'goku_gt_kid',
        name: "Goku GT (Kid)",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 550,
        passive: {
            name: "Super Saiyan 4 & 10x Kamehameha",
            desc: "25% tỷ lệ vận nội công bắn [Kamehameha x10] màu đỏ rực, gây 280% ATK lên mục tiêu chính và 120% ATK lên 2 mục tiêu phụ. NẾU HP dưới 35% (1 lần mỗi trận), Goku bùng nổ sức mạnh nguyên thủy thức tỉnh thành Super Saiyan 4: Phục hồi 30% HP tối đa, tăng vĩnh viễn 40% ATK và tung tuyệt kỹ [Long Quyền - Dragon Fist] hóa rồng vàng xuyên thủng kẻ địch. Gây 500% ATK sát thương chuẩn (phá sạch khiên) lên mục tiêu chính, làm Choáng 1.5s."
        },
        content: `
        <div class="goku-gt-container">
            <div class="gt-aura"></div>
            
            <div class="gt-kame-beam"></div>
            <div class="gt-dragon-fist"></div>
            <div class="gt-impact-crater"></div>
            
            <div class="gt-ki-sparks">
                <i class="gts1"></i><i class="gts2"></i><i class="gts3"></i><i class="gts4"></i>
            </div>
            
            <div class="gt-core">
                <div class="gt-hair"></div>
                <div class="gt-tail"></div>
                <div class="gt-eyes"></div>
                <span class="gt-letter">G</span>
            </div>
        </div>
    `
    },
    {
        id: 'vegeta_base_mythic',
        name: "Vegeta (Saiyan Prince)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 480,
        passive: {
            name: "Niềm Kiêu Hãnh Saiyan & Galick Gun",
            desc: "Lòng kiêu hãnh không cho phép Vegeta gục ngã! Khi HP dưới 50% (1 lần mỗi trận), Vegeta bộc phát sức mạnh, tự hồi 20% HP, tăng 25% ATK vĩnh viễn và làm vỡ Scouter. 22% tỷ lệ mỗi lượt (hoặc ngay sau khi bộc phát) tung tuyệt kỹ [Galick Gun]: Bắn luồng năng lượng tím hủy diệt gây 350% ATK lên mục tiêu chính (Choáng 1.5s) và 150% ATK lên 2 mục tiêu phụ. Nhờ thể chất Saiyan, mỗi lần tung tuyệt kỹ tự nhận Khiên bằng 15% HP tối đa."
        },
        content: `
        <div class="vegeta-container">
            <div class="vgt-ki-aura"></div>
            
            <div class="vgt-galick-charge"></div>
            <div class="vgt-galick-beam"></div>
            <div class="vgt-impact-crater"></div>
            
            <div class="vgt-core">
                <div class="vgta-hair"></div>
                <div class="vgt-scouter"></div>
                <div class="vgt-armor"></div>
                V
            </div>
            
            <div class="vgt-sparks">
                <i class="vsp1"></i><i class="vsp2"></i><i class="vsp3"></i><i class="vsp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'vegeta_gt_mythic',
        name: "Vegeta (GT)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 480,
        passive: {
            name: "Final Shine Burst & Saiyan Pride",
            desc: "Mỗi đòn tấn công tích 1 tầng 'Kiêu Hãnh' (tối đa 3). Khi đạt 3 tầng hoặc HP < 40%, bùng nổ Final Shine Attack: gây 300% ATK lên mục tiêu chính (xóa sạch khiên), 150% ATK lên 2 kẻ địch khác, làm choáng 1s và tự tạo Khiên 20% HP. Nếu có Goku trong đội, sát thương tăng lên 400% ATK và Khiên 30% HP. Kẻ địch trúng chiêu bị đốt cháy (15% ATK/s trong 3s)."
        },
        content: `<div class="vegeta-gt-container">
        <div class="vgt-gt-aura"></div>
        <div class="vgt-gt-ring"></div>
        <div class="vgt-gt-hair"></div>
        <div class="vgt-gt-eye"></div>
        <div class="vgt-gt-body"></div>
        <div class="vgt-gt-scouter"></div>
        <div class="vgt-gt-flash"></div>
        <div class="vgt-gt-final-shine-beam"></div>
        <div class="vgt-gt-impact-wave"></div>
        <span class="vgt-gt-label">V</span>
    </div>`
    },
    {
        id: 'gogeta_ssb_mythic',
        name: "Gogeta (SSJ Blue)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 560, // Lực tay cực mạnh
        hp: 480,
        passive: {
            name: "Stardust Breaker & Meteor Explosion",
            desc: "20% tỷ lệ tung 'Meteor Explosion' búng tốc độ ánh sáng gây 200% ATK lên toàn bộ kẻ địch. NẾU HP dưới 40%, Gogeta thi triển tuyệt kỹ 'Stardust Breaker': Gây 400% ATK sát thương chuẩn lên mục tiêu chính (Choáng 2s), xóa bỏ toàn bộ khiên của mục tiêu và tự tạo Khiên bằng 25% HP tối đa cho bản thân."
        },
        content: `
        <div class="gogeta-ssb-container">
            <div class="gogeta-ssb-aura"></div>
            <div class="gogeta-ki-particles">
                <span class="gp1"></span><span class="gp2"></span><span class="gp3"></span><span class="gp4"></span>
            </div>
            <div class="gogeta-stardust-orb"></div>
            <div class="gogeta-core">
                <div class="gogeta-hair"></div>
                <div class="gogeta-vest"></div>
                G
            </div>
            <div class="gogeta-impact-flash"></div>
        </div>
    `
    },
    {
        id: 'vegito_ssb_mythic',
        name: "Vegito (SSJ Blue)",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 570, // Cực kỳ mạnh
        hp: 460, // Máu ở mức khá
        passive: {
            name: " Spirit judgement & Final Kamehameha",
            desc: "20% tỷ lệ kích hoạt Spirit Excalibur đâm xuyên mục tiêu chính gây 280% ATK (Choáng 1.5s) và 120% ATK lên 1 kẻ địch khác. NẾU HP dưới 40%, Vegito cười nhếch mép, thi triển Final Kamehameha gây 400% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch, thiêu rụi chúng (trừ 15% ATK/s trong 3s) và tự bọc Ki Barrier bằng 25% HP tối đa."
        },
        content: `
        <div class="vegito-ssb-container">
            <div class="vgt-god-aura"></div>
            <div class="vgt-ki-sparks">
                <i></i><i></i><i></i><i></i><i></i>
            </div>
            
            <div class="vgt-sword"></div>
            <div class="vgt-kame-orb"></div>
            
            <div class="vgt-core">
                <div class="vgt-hair"></div>
                <div class="vgt-potara left"></div>
                <div class="vgt-potara right"></div>
                V
            </div>
            <div class="vgt-impact-flash"></div>
        </div>
    `
    },
{
    id: 'denji_chainsaw_man',
    name: "Denji (Chainsaw Man)",
    chance: 1,
 // Mythic
    class: "c_mythic",
    atk: 450,
    hp: 680,
    passive: {
        name: "Pochita's Heart",
        desc: "Mỗi đòn đánh tích 1 tầng 'Máu' (tối đa 5), tỷ lệ kích hoạt [Rev-Up Rush] tăng theo số tầng (18% + 4%/tầng). 🪚 Rev-Up Rush: giật dây khởi động rồi lao tới chém 3 nhát (3 x 75% ATK) lên mục tiêu, mỗi nhát gây Chảy Máu (burn 3 lượt) và hút 3% HP tối đa. 🩸 Đủ 5 tầng: tự động xả [Chainsaw Frenzy] – bật lên rồi đập xuống, gây 140% ATK + Chảy Máu + choáng 0.6s toàn bộ kẻ địch, hồi 8% HP và nhận khiên 8% HP, rồi reset tầng. ❤️ HP dưới 30% (1 lần/trận): [Hero of Hell] – Pochita hiến tim, hồi 30% HP, khiên 15% HP, +20% ATK vĩnh viễn, nổ 250% ATK + choáng 1s toàn bộ kẻ địch. 🔗 Có Makima trong đội: 'Dây xích của Quỷ Chi Phối' – sát thương kỹ năng +15%, Frenzy tặng khiên cho cả đội."
    },
    content: `
        <div class="dnj-container">
            <div class="dnj-aura"></div>
            <div class="dnj-dust d1"></div>
            <div class="dnj-dust d2"></div>
            <div class="dnj-after a1"></div>
            <div class="dnj-after a2"></div>
            <div class="dnj-arm l"></div>
            <div class="dnj-arm r"></div>
            <div class="dnj-blade"></div>
            <div class="dnj-cord"></div>
            <div class="dnj-core">
                <i class="dnj-eye l"></i><i class="dnj-eye r"></i>
                D
            </div>
            <div class="dnj-heart">♥</div>
            <div class="dnj-ring"></div>
            <div class="dnj-burst"></div>
            <div class="dnj-flash"></div>
            <div class="dnj-slash s1"></div>
            <div class="dnj-slash s2"></div>
            <div class="dnj-slash s3"></div>
        </div>
    `
},
    {
        id: 'makima_control_devil',
        name: "Makima (Control Devil)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 650,
        passive: {
            name: "Ác Quỷ Chi Phối & Bang.",
            desc: "22% tỷ lệ ra lệnh [Chi Phối]: Gây 200% ATK lên toàn bộ kẻ địch, ép chúng giảm 20% ATK và tự tạo Khiên Mạng Sống (15% HP) cho toàn đội. NẾU HP dưới 40%, Makima giơ ngón tay thi triển [Bang.]: Chỉ định mục tiêu chính, gây 550% ATK sát thương chuẩn (xuyên khiên), nghiền nát mục tiêu (Choáng 1.5s). Áp lực không gian gây 150% ATK lên các kẻ địch còn lại. Makima tự hồi 25% HP thông qua khế ước."
        },
        content: `
        <div class="makima-container">
            <div class="mak-dark-aura"></div>
            <div class="mak-chains">
                <div class="mak-chain c1"></div>
                <div class="mak-chain c2"></div>
                <div class="mak-chain c3"></div>
                <div class="mak-chain c4"></div>
            </div>
            
            <div class="mak-bang-force"></div>
            <div class="mak-blood-splatter"></div>
            <div class="mak-halo"></div>

            <div class="mak-core">
                <div class="mak-eyes"></div>
                M
            </div>
            <div class="mak-petals">
                <i></i><i></i><i></i><i></i>
            </div>
        </div>
    `
    },
    {
        id: 'denji_makima_csm',
        name: "Denji × Makima",
        chance: 1,

        class: "c_mythic",
        atk: 460,
        hp: 430,
        passive: {
            name: "Hợp Đồng Ác Quỷ: Khuất Phục & Cưa Máu",
            desc: "22% tỷ lệ mỗi lượt, Makima ghim 1 stack 'Khuất Phục' lên mục tiêu chính (tối đa 3, mỗi stack giảm 8% ATK mục tiêu), kèm Denji chém 130% ATK. Đủ 3 stack → 'RIP! Chainsaw Execution': Denji rút cước cưa chặt mục tiêu gây 300% ATK chuẩn (xuyên khiên), Choáng 1.4s, gây Vết Cưa rỉ máu 2 lượt, xóa stack và hồi 10% HP tối đa cho toàn đội bằng khế ước máu. Khi HP dưới 30% (1 lần/trận) → 'Quỷ Cưa Thức Tỉnh': hồi 25% HP tối đa, tăng 18% ATK vĩnh viễn, tạo Khiên 15% HP tối đa, và tung cú chặt AoE 150% ATK lên toàn bộ địch kèm hút máu 20% sát thương."
        },
        content: `
        <div class="dxm-duo-container">
            <div class="dxm-model dxm-denji">
                <div class="dxm-denji-aura"></div>
                <div class="dxm-denji-cordpull"><span class="dxm-cord"></span></div>
                <div class="dxm-chainsaw-head"><div class="dxm-chainsaw-blade"></div></div>
                <div class="dxm-blood-particles">
                    <i class="dbp1"></i><i class="dbp2"></i><i class="dbp3"></i>
                </div>
                <span style="position:relative;z-index:5;">D</span>
            </div>
            <div class="dxm-model dxm-makima">
                <div class="dxm-makima-aura"></div>
                <div class="dxm-control-threads">
                    <span class="dxm-thread t1"></span>
                    <span class="dxm-thread t2"></span>
                    <span class="dxm-thread t3"></span>
                </div>
                <div class="dxm-makima-eyes"></div>
                <span style="position:relative;z-index:5;">M</span>
            </div>
            <div class="dxm-contract-rings">
                <div class="dxm-ring r1"></div>
                <div class="dxm-ring r2"></div>
            </div>
            <div class="dxm-execute-slash"></div>
            <div class="dxm-execute-flash"></div>
        </div>
    `
    },
    {
        id: 'frieren_mythic',
        name: "Frieren",
        chance: 1,

        class: "c_mythic",
        atk: 490,
        hp: 470,
        passive: {
            name: "Giải Mã Ma Pháp Phổ Thông",
            desc: "Có 20% tỷ lệ kích hoạt Zoltraak: Triệt tiêu toàn bộ lớp Khiên bảo vệ của tất cả kẻ địch, giáng xuống 240% sát thương diện rộng và tạo Khiên Ma Pháp cho bản thân."
        },
        content: `
        <div class="frieren-container">
            <div class="frieren-mana-aura"></div>
            <div class="frieren-magic-circle"></div>
            <div class="frieren-staff"></div>
            <div class="frieren-hair-left"></div>
            <div class="frieren-hair-right"></div>
            <div class="frieren-core">F</div>
            <div class="frieren-earrings"></div>
        </div>
    `
    },
    {
        id: 'himmel_hero',
        name: "Himmel (Goat )",
        chance: 1,
 // Tỷ lệ Mythic
        class: "c_mythic",
        atk: 450,
        hp: 550, // Cân bằng giữa chống chịu và sát thương
        passive: {
            name: "Hồi Ức Dũng Sĩ & Hoa Nguyệt Thảo",
            desc: "20% tỷ lệ vung kiếm với tốc độ tàn ảnh, gây 250% ATK lên mục tiêu chính (Choáng 1s) và 120% ATK lên 2 mục tiêu phụ, đồng thời bọc Khiên 15% HP tối đa cho toàn đội. NẾU CÓ FRIEREN trong đội: Himmel dốc hết sức mạnh bảo vệ cô, sát thương chính tăng thành 350% ATK, và để lại một vườn 'Hoa Nguyệt Thảo' hồi 20% HP tối đa cho Frieren."
        },
        content: `
        <div class="himmel-container">
            <div class="himmel-hero-aura"></div>
            <div class="himmel-blue-moon-weeds">
                <i class="bmw1"></i><i class="bmw2"></i><i class="bmw3"></i>
            </div>
            <div class="himmel-sword-slash"></div>
            <div class="himmel-core">
                <div class="himmel-hair"></div>
                H
            </div>
        </div>
    `
    },
    {
        id: 'levi_mythic',
        name: "Levi Ackerman",
        chance: 1,
 // Tỷ lệ Mythic 1%
        class: "c_mythic",
        atk: 600, // ATK cực kỳ cao (Nâng cấp)
        hp: 380, // HP trung bình nhưng né/khiên cực mạnh
        passive: {
            name: "Thần Tốc Trảm & Bản Năng Ackerman",
            desc: "22% tỷ lệ xịt khí gas bứt tốc, hóa thành lốc xoáy lưỡi dao (Beyblade): Gây 320% ATK lên mục tiêu chính và 150% ATK lên 2 kẻ địch khác. NẾU kẻ địch còn dưới 30% HP, Levi tung đòn [Trảm Sát] bồi thêm 600% ATK sát thương chuẩn. Lưỡi kiếm sắc bén gieo hiệu ứng Chảy Máu (trừ 15% ATK/s trong 2s). Levi tự tạo Khiên bằng 20% HP. NẾU có Mikasa trong đội, kích hoạt Huyết Thống Ackerman: Tăng vĩnh viễn 15% ATK cho cả hai và tăng lượng Khiên."
        },
        content: `
        <div class="levi-v2-container">
            <div class="lv2-gas-idle"></div>
            
            <div class="lv2-cables">
                <div class="lv2-cable lc-left"></div>
                <div class="lv2-cable lc-right"></div>
            </div>

            <div class="lv2-gas-burst"></div>
            <div class="lv2-spin-storm"></div>
            
            <div class="lv2-slash-marks">
                <div class="lv2-slash s1"></div>
                <div class="lv2-slash s2"></div>
                <div class="lv2-slash s3"></div>
            </div>

            <div class="lv2-blood">
                <i class="lb1"></i><i class="lb2"></i><i class="lb3"></i><i class="lb4"></i>
            </div>

            <div class="lv2-cloak"></div>
            <div class="lv2-blades">
                <div class="lv2-blade b-left"></div>
                <div class="lv2-blade b-right"></div>
            </div>
            
            <div class="lv2-core">L</div>
        </div>
    `
    },
    {
        id: 'eren_s2',
        name: "Eren Yeager (Titan)",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 680,
        passive: {
            name: "Sức Mạnh Thủy Tổ",
            desc: "25% tỷ lệ tự cắn tay (hồi 20% HP tối đa), gọi sét giáng xuống và bùng nổ sức mạnh Tọa Độ. Tiếng gầm Titan gây 300% ATK sát thương AoE lên toàn bộ địch và Làm Choáng 1.5s. NẾU CÓ MIKASA trong đội: Ý chí bảo vệ trỗi dậy, sát thương gầm thét bạo phát thành 450% ATK, đồng thời bọc cho Mikasa lớp Khiên Cốt Hóa bằng 35% HP tối đa của Eren."
        },
        content: `
        <div class="eren-s2-container">
            <div class="eren-titan-steam"></div>
            <div class="eren-coordinate-pillar"></div>
            <div class="eren-titan-eye"></div>
            <div class="eren-coordinate-wave"></div>
            <div class="eren-blood-bite"></div>
            <div class="eren-titan-lightning">
                <div class="eren-bolt eb1"></div>
                <div class="eren-bolt eb2"></div>
                <div class="eren-bolt eb3"></div>
            </div>
            <div class="eren-core">E</div>
        </div>
    `
    },
    {
        id: 'mikasa_mythic',
        name: "Mikasa Ackerman",
        chance: 1,

        class: "c_mythic",
        atk: 540,
        hp: 450,
        passive: {
            name: "Vũ Điệu Tử Thần & Khăn Quàng Đỏ",
            desc: "22% tỷ lệ phóng dây ODM, đu mình như lốc xoáy lưỡi dao chém 3 kẻ địch ngẫu nhiên (240% ATK) và gây Chảy Máu (10% ATK/s). NẾU có đồng đội HP < 40%: Mikasa rơi vào trạng thái Cuồng Nộ, lao thẳng vào mục tiêu chính giáng đòn hủy diệt 480% ATK sát thương chuẩn (bỏ qua khiên), và lập tức bảo vệ đồng đội nguy kịch đó bằng Khiên 30% HP tối đa."
        },
        content: `
        <div class="mikasa-mythic-container">
            <div class="mikasa-blood-aura"></div>
            
            <div class="mikasa-odm-wires">
                <div class="odm-wire w-left"></div>
                <div class="odm-wire w-right"></div>
            </div>

            <div class="mikasa-blades">
                <div class="m-blade left"></div>
                <div class="m-blade right"></div>
            </div>
            <div class="mikasa-slashes">
                <div class="m-slash m-s1"></div>
                <div class="m-slash m-s2"></div>
                <div class="m-slash m-s3"></div>
            </div>
            
            <div class="mikasa-spin-slash"></div>

            <div class="mikasa-petals">
                <i class="mp1"></i><i class="mp2"></i><i class="mp3"></i>
            </div>
            
            <div class="mikasa-core">M</div>
            <div class="mikasa-scarf"></div>
        </div>
    `
    },
    {
        id: 'vergil_mythic',
        name: "Vergil (DMC)",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 380,
        passive: {
            name: "Judgment Cut End",
            desc: "20% tỷ lệ Vergil ngưng đọng thời gian, thu kiếm vào vỏ để xé nát không gian: Xóa bỏ mọi lớp khiên của địch, gây 350% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch và Làm choáng 1.2s."
        },
        evolve: {
            toId: 'vergil_awakened',
            toName: 'Vergil (Sin Devil Trigger)',
            requirement: 'Yamato + 2500 vàng'
        },
        content: `
        <div class="vergil-upgrade-container">
            <div class="v-base-domain"></div>
            <div class="vergil-charge-ground"></div>
            <div class="vergil-energy-ring"></div>
            
            <div class="vergil-sword-clone clone-1" style="--r:0deg"></div>
            <div class="vergil-sword-clone clone-2" style="--r:45deg"></div>
            <div class="vergil-sword-clone clone-3" style="--r:90deg"></div>
            <div class="vergil-sword-clone clone-4" style="--r:135deg"></div>
            <div class="vergil-sword-clone clone-5" style="--r:180deg"></div>
            <div class="vergil-sword-clone clone-6" style="--r:225deg"></div>
            <div class="vergil-sword-clone clone-7" style="--r:270deg"></div>
            <div class="vergil-sword-clone clone-8" style="--r:315deg"></div>
            
            <div class="vergil-judgement-cut">
                <div class="cut-line cut-1"></div>
                <div class="cut-line cut-2"></div>
                <div class="cut-line cut-3"></div>
                <div class="cut-line cut-4"></div>
                <div class="cut-line cut-5"></div>
                <div class="cut-line cut-6"></div>
                <div class="cut-line cut-7"></div>
                <div class="cut-line cut-8"></div>
            </div>
            
            <div class="vergil-final-flash"></div>
            <div class="vergil-yamato"></div>
            <div class="vergil-upgrade-body">V</div>
        </div>
    `
    },
    {
        id: 'vergil_awakened',
        name: "Vergil (Sin Devil Trigger)",
        chance: 0,
        class: "c_mythic",
        atk: 750,
        hp: 580,
        passive: {
            name: "Judgment Cut End · Tuyệt Sát",
            desc: "20% tỷ lệ tước đoạt thực tại: Thu Yamato vào vỏ, bóng tối bao trùm. Khi thanh kiếm đóng lại (Click!), không gian vỡ vụn, gây 400% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch (Xuyên Khiên) và đình trệ thời gian (Choáng 1.5s). Để lại ấn 'Phán Quyết' trừ 15% ATK địch. Tự hồi 25% HP và bọc Khiên 30% HP."
        },
        evolvedOnly: true,
        evolveFrom: 'vergil_mythic',
        content: `
        <div class="vergil-awakened-container">
            <div class="va-demonic-aura"></div>
            <div class="va-sin-wings"></div>
            <div class="va-judgment-zone"></div>
            
            <div class="va-jce-void"></div>
            <div class="va-jce-shatter"></div>
            <div class="va-jce-slashes"></div>

            <div class="va-yamato"></div>
            
            <div class="va-sword-clone clone-1"></div>
            <div class="va-sword-clone clone-2"></div>
            <div class="va-sword-clone clone-3"></div>
            <div class="va-sword-clone clone-4"></div>
            <div class="va-sword-clone clone-5"></div>
            <div class="va-sword-clone clone-6"></div>
            <div class="va-sword-clone clone-7"></div>
            <div class="va-sword-clone clone-8"></div>
            
            <div class="va-cuts">
                <div class="va-cut cut1"></div>
                <div class="va-cut cut2"></div>
                <div class="va-cut cut3"></div>
                <div class="va-cut cut4"></div>
            </div>
            
            <div class="va-core">
                <div class="va-eyes"></div>
                V
            </div>
            
            <div class="va-particles">
                <span class="vp1"></span><span class="vp2"></span>
                <span class="vp3"></span><span class="vp4"></span>
            </div>
        </div>
    `
    },
    {
        id: 'dante',
        name: "Dante (DMC)",
        chance: 10,
        class: "c_legendary",
        atk: 220,
        hp: 310,
        passive: {
            name: "Smokin' Sexy Style! (SSS)",
            desc: "22% tỷ lệ bùng nổ chuỗi combo: Rút súng bắn 2 kẻ địch ngẫu nhiên (80% ATK), sau đó lao tới tung Stinger/Million Stab bằng Rebellion vào mục tiêu chính gây 260% ATK và Làm choáng 0.8s, đồng thời tự hồi 15% HP tối đa. TƯƠNG TÁC ĐẶC BIỆT: Nếu có Vergil trong đội, Dante hô 'Jackpot!', sát thương đòn chính tăng thành 380% ATK và lập tức tạo Khiên bằng 15% HP tối đa cho ông anh khó ở."
        },
        content: `
        <div class="dante-v2-container">
            <div class="dv2-aura"></div>
            <div class="dv2-style-meter">SSS!</div>
            <div class="dv2-guns">
                <div class="dv2-gun ebony"><i class="dv2-muzzle"></i></div>
                <div class="dv2-gun ivory"><i class="dv2-muzzle"></i></div>
            </div>
            <div class="dv2-rebellion"></div>
            <div class="dv2-core">
                D
            </div>
            <div class="dv2-slash-fx"></div>
        </div>
    `
    },
    {
        id: 'dante_devil',
        name: "Dante (Sin Devil Trigger)",
        chance: 1,

        class: "c_mythic",
        atk: 620, // Tăng mạnh ATK để xứng tầm SDT
        hp: 450,
        passive: {
            name: "Sin Devil Trigger: Judgement",
            desc: "22% tỷ lệ giải phóng toàn bộ sức mạnh quỷ dữ. Dante bay lên và giáng đòn 'Judgement' tạo ra một vụ nổ Hỏa Ngục, gây 320% ATK lên TOÀN BỘ kẻ địch (Choáng 1.2s) và thiêu đốt chúng (12% ATK/s trong 3s). Nhờ khả năng phục hồi siêu tốc của SDT, Dante tự hồi 25% HP tối đa. (Synergy: NẾU có Vergil trong đội, sát thương tăng lên thành 450% ATK, Dante hô 'Jackpot' và buff cho Vergil 20% ATK vĩnh viễn trong trận)."
        },
        content: `
        <div class="sdt-container">
            <div class="sdt-demonic-aura"></div>
            
            <div class="sdt-wings">
                <div class="sdt-wing left"></div>
                <div class="sdt-wing right"></div>
            </div>
            
            <div class="sdt-hellfire">
                <div class="sdt-pillar p1"></div>
                <div class="sdt-pillar p2"></div>
                <div class="sdt-pillar p3"></div>
            </div>
            
            <div class="sdt-core">
                <div class="sdt-horns"></div>
                D
            </div>
            
            <div class="sdt-judgement-nuke"></div>
        </div>
    `
    },
    {
        id: 'hoshino_ai',
        name: "Hoshino Ai",
        chance: 1,

        class: "c_mythic",
        atk: 380,
        hp: 550,
        passive: {
            name: "Dối Trá Tuyệt Đẹp (Lies are Perfect Love)",
            desc: "20% tỷ lệ Tỏa Sáng: Gây 150% ATK sát thương AoE, hồi 15% HP tối đa và tạo khiên 10% HP cho toàn đội. Khi tử trận, để lại 'Ngôi Sao' cho đồng đội có ATK cao nhất: Buff vĩnh viễn +100% ATK và hồi đầy máu cho họ."
        },
        content: `
        <div class="hoshino-ai-container">
            <!-- Các hiệu ứng cơ bản (đèn sân khấu, vòng ruy băng) giữ nguyên -->
            <div class="ai-spotlights"></div>
            <div class="ai-star-ring"></div>
            <div class="ai-sparkles">
                <div class="ai-star as1">✦</div>
                <div class="ai-star as2">✦</div>
                <div class="ai-star as3">✦</div>
                <div class="ai-star as4">✦</div>
            </div>
            <!-- Các phần tử dành riêng cho hiệu ứng thi triển skill (mặc định ẩn) -->
            <div class="ai-skill-buildup"></div>
            <div class="ai-skill-flash"></div>
            <div class="ai-skill-burst"></div>
            <!-- Core nhân vật -->
            <div class="ai-core">
                <div class="ai-eyes"></div>
                Ai
            </div>
        </div>
    `
    },
    {
        id: 'kirito_sao_mythic',
        name: "Kirito (Hắc Kiếm Sĩ)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 420,
        passive: {
            name: "Song Kiếm Phái: Starburst Stream",
            desc: "22% tỷ lệ bộc phát tốc độ tối thượng, rút song kiếm thi triển [Starburst Stream]. Gây 480% ATK sát thương chuẩn (xuyên phá mọi lớp khiên) lên mục tiêu chính qua 16 nhát chém tàn ảnh (Choáng 1.5s) và càn quét 150% ATK lên 2 kẻ địch lân cận. Nhờ 'Phản Xạ Sinh Tồn', Kirito tự tạo Khiên Kiếm Khí bằng 20% HP tối đa sau khi xuất chiêu."
        },
        content: `
        <div class="kirito-container">
            <div class="krt-aura"></div>
            <div class="krt-afterimages">
                <div class="k-clone kc1"></div>
                <div class="k-clone kc2"></div>
            </div>
            <div class="krt-slashes">
                <div class="k-slash s-teal"></div>
                <div class="k-slash s-black"></div>
                <div class="k-slash s-burst"></div>
            </div>
            <div class="krt-swords">
                <div class="krt-sword elucidator"></div>
                <div class="krt-sword dark-repulser"></div>
            </div>
            <div class="krt-core">
                <div class="krt-coat"></div>
                <div class="krt-hair"></div>
                <div class="krt-eyes"></div>
                K
            </div>
        </div>
    `
    },
    {
        id: 'asuna_sao',
        name: "Asuna (Tia Chớp)",
        chance: 15, // Epic/Legendary tier
        class: "c_epic",
        atk: 220,
        hp: 310,
        passive: {
            name: "Tốc Độ Tia Chớp (Flash) & Mẫu Tinh Tinh Tế",
            desc: "Là một kiếm sĩ thiên về tốc độ (Burst DPS/Support Hybrid), Asuna có 25% tỷ lệ Né Tránh đòn đánh. Mỗi đòn đánh thường có 30% tỷ lệ tung [Flashing Penetrator] đâm liên tiếp 4 nhát vào mục tiêu chính gây 280% ATK (Xuyên thủng Khiên). Nếu HP dưới 50%, kích hoạt [Bản Năng Bảo Vệ]: Lập tức tạo Khiên bằng 20% HP tối đa cho bản thân và đồng đội thấp máu nhất, đồng thời tăng 25% tốc độ đánh/ATK cho bản thân trong phần còn lại của trận đấu."
        },
        content: `
            <div class="asuna-container">
                <div class="asn-aura"></div>
                <div class="asn-afterimages">
                    <div class="asn-clone ac1"></div>
                    <div class="asn-clone ac2"></div>
                </div>
                <div class="asn-slashes">
                    <div class="a-slash as1"></div>
                    <div class="a-slash as2"></div>
                    <div class="a-slash as3"></div>
                    <div class="a-slash as4"></div>
                </div>
                <div class="asn-shield-bloom"></div>
                <div class="asn-core">
                    <div class="asn-hair"></div>
                    <div class="asn-eyes"></div>
                    <div class="asn-rapier"></div>
                    <div class="asn-sparkles">
                         <i class="asp1"></i><i class="asp2"></i><i class="asp3"></i>
                    </div>
                    A
                </div>
            </div>
        `
    },
    {
        id: 'rudy_mythic',
        name: "Rudy (Rudeus)",
        chance: 1,

        class: "c_mythic",
        atk: 320,
        hp: 450,
        passive: {
            name: "Ma Pháp Vô Niệm: Điện Long",
            desc: "20% tỷ lệ vận mana không cần niệm chú, phóng [Điện Long] gây 220% ATK sát thương AoE lên toàn bộ kẻ địch và làm choáng 0.5s. Với thiên phú ma thuật, mỗi lần thi triển Rudy học hỏi và vĩnh viễn tăng 8% ATK và 8% HP tối đa trong trận."
        },
        evolve: {
            toId: 'rudy_quaerens_magi',
            toName: 'Rudeus (Quagmire)',
            requirement: 'Tốn 1500 vàng để nâng cấp'
        },
        content: `
        <div class="rudy-container">
            <div class="rudy-storm"></div>
            <div class="rudy-cloud"></div>
            <div class="rudy-lightning">
                <div class="lightning-bolt"></div>
                <div class="lightning-bolt"></div>
                <div class="lightning-bolt"></div>
                <div class="lightning-bolt"></div>
            </div>
            <div class="rudy-cast-wave"></div>
            <div class="rudy-flash"></div>
            <div class="rudy-staff"></div>
            <div class="rudy-core">R<span></span></div>
        </div>
    `
    },
    {
        id: 'rudy_quaerens_magi',
        name: "Rudeus (Quagmire)",
        chance: 0,
        class: "c_mythic",
        atk: 520,
        hp: 720,
        passive: {
            name: "Hỗn Hợp Ma Pháp: Đầm Lầy Băng Lôi",
            desc: "25% tỷ lệ thi triển Ma pháp diện rộng cực hạn: Gây 350% ATK lên toàn bộ kẻ địch, Đóng Băng (Choáng 1.5s) và Giảm 15% ATK của chúng. Trượng Aqua Heartia ngưng tụ hơi nước tự hồi 20% HP tối đa cho Rudeus, đồng thời Thổ Golem trồi lên bọc Khiên Đá 20% HP tối đa cho toàn đội."
        },
        evolvedOnly: true,
        evolveFrom: 'rudy_mythic',
        content: `
        <div class="rudy-evolved-container">
            <div class="rudy-evo-arcane-circle"></div>
            <div class="rudy-evo-golem"></div>
            <div class="rudy-evo-blizzard"></div>
            <div class="rudy-evo-lightning-storm">
                <div class="evo-bolt"></div>
                <div class="evo-bolt"></div>
                <div class="evo-bolt"></div>
            </div>
            <div class="rudy-evo-shockwave"></div>
            <div class="rudy-evo-staff"></div>
            <div class="rudy-evo-core">RM</div>
            <div class="rudy-evo-magic-orb"></div>
        </div>
    `
    },
    {
        id: 'cid_kagenou_mythic',
        name: "Cid Kagenou",
        chance: 1,

        class: "c_mythic",
        atk: 480, // Tăng nhẹ ATK cơ bản
        hp: 450,
        passive: {
            name: "I Am Atomic",
            desc: "Mỗi 3 đòn đánh, Cid nạp đủ bóng tối tung bùng nổ: Gây 280% ATK lên mục tiêu chính và 120% ATK lên 2 kẻ địch ngẫu nhiên. NẾU HP dưới 40%, Cid ngưng đọng không gian, thi triển [I Am Atomic]: Hấp thụ mọi ánh sáng, gây 500% ATK sát thương chuẩn lên TOÀN BỘ kẻ địch, làm choáng 1.5s. Cid tự tạo Khiên bằng 25% HP tối đa và tăng 30% ATK vĩnh viễn."
        },
        content: `
        <div class="cid-container">
            <div class="cid-shadow-aura"></div>
            <div class="cid-afterimage"></div>

            <div class="cid-atomic-void"></div>
            <div class="cid-atomic-flash"></div>

            <div class="cid-shadow-slices">
                <span class="cid-s1"></span><span class="cid-s2"></span><span class="cid-s3"></span>
                <span class="cid-s4"></span><span class="cid-s5"></span><span class="cid-s6"></span>
            </div>

            <div class="cid-blade-aura"></div>

            <div class="cid-particles">
                <span class="cid-p1"></span><span class="cid-p2"></span>
                <span class="cid-p3"></span><span class="cid-p4"></span>
            </div>

            <div class="cid-core">
                <div class="cid-hair"></div>
                <div class="cid-mask"></div>
                <div class="cid-eye left"></div>
                <div class="cid-eye right"></div>
                C
            </div>
        </div>
    `
    },
    {
        id: 'conan_mythic',
        name: "Edogawa Conan",
        chance: 1,

        class: "c_mythic",
        atk: 250,
        hp: 380,
        passive: {
            name: "Sự Thật Chỉ Có Một!",
            desc: "20% tỷ lệ dùng Đồng Hồ Gây Mê khóa mục tiêu (Choáng 2.5s). Sau đó gồng Giày Tăng Lực sút tung quả bóng, tạo sóng xung kích AoE bằng 300% ATK + 15% HP tối đa của kẻ địch. Phá vỡ phòng ngự, giảm 20% ATK của toàn bộ địch trúng chiêu."
        },
        content: `
        <div class="conan-mythic-container">
            <div class="conan-logic-radar"></div>
            <div class="conan-laser-sight"></div>
            <div class="conan-crosshair"></div>
            
            <div class="conan-soccer-ball">
                <div class="conan-ball-sparks"></div>
            </div>
            <div class="conan-impact-wave"></div>
            
            <div class="conan-truth-text">TRUTH</div>
            
            <div class="conan-core">
                <div class="conan-glasses"></div>
                <div class="conan-bowtie"></div>
                <span style="margin-top: -5px; font-size: 14px;">C</span>
            </div>
        </div>
    `
    },
    {
        id: 'kaito_kid_mythic',
        name: "Kaito Kid",
        chance: 1,

        class: "c_mythic",
        atk: 420,
        hp: 520,
        passive: {
            name: "It's Showtime! & Ảo Thuật Trộm Cắp",
            desc: "20% tỷ lệ tung bão bài tây gây 180% ATK lên toàn bộ địch và TRỘM 15% ATK của chúng cộng dồn cho Kid. Nếu có Conan trong đội: Kích hoạt 'Kỳ Phùng Địch Thủ', Kid ném bom mù tẩu thoát, giảm 50% sát thương của địch trong 1 lượt, đồng thời hồi 25% HP tối đa cho cả Kid và Conan."
        },
        content: `
        <div class="kaito-kid-container">
            <div class="kid-moonlight"></div>
            <div class="kid-cape"></div>
            
            <div class="kid-cards">
                <div class="k-card spades">♠</div>
                <div class="k-card hearts">♥</div>
                <div class="k-card diamonds">♦</div>
                <div class="k-card clubs">♣</div>
            </div>
            
            <div class="kid-card-storm">
                <i>♠</i><i>♥</i><i>♦</i><i>♣</i><i>♠</i><i>♥</i>
            </div>
            
            <div class="kid-smoke-poof"></div>
            <div class="kid-calling-card"></div>
            
            <div class="kid-core">
                <div class="kid-monocle"></div>
                <span class="kid-letter">K</span>
            </div>
        </div>
    `
    },
    {
        id: 'rina_mythic',
        name: "Rina (ASF)",
        chance: 1,

        class: "c_mythic",
        atk: 460, // Tăng nhẹ sức mạnh tấn công
        hp: 620, // Máu rất cao, đảm bảo sống sót để bảo kê team
        passive: {
            name: "Thần Mộc Phán Quyết & Hơi Thở Sự Sống",
            desc: "25% tỷ lệ gọi dây leo gai góc tấn công: Gây 260% ATK lên mục tiêu chính (Choáng 1s) và 100% ATK lên 2 mục tiêu phụ, đồng thời gieo Hạt Độc (Trừ 10% ATK/s trong 3s). Kế tiếp, Rina nở rộ Thần Mộc: Hồi 15% HP tối đa cho TOÀN ĐỘI và bọc Khiên 15% HP cho đồng đội yếu nhất. (Synergy: NẾU có Taka trong đội, Thần Mộc sẽ chuyển hóa sinh lực địch, giúp Taka tăng 20% ATK vĩnh viễn trong trận)."
        },
        content: `
        <div class="rina-v2-container">
            <div class="rina-v2-aura"></div>
            <div class="rina-v2-tree-phantom"></div>
            <div class="rina-v2-healing-wave"></div>
            
            <div class="rina-v2-vines">
                <div class="rina-vine v1"></div>
                <div class="rina-vine v2"></div>
                <div class="rina-vine v3"></div>
            </div>
            
            <div class="rina-v2-leaves">
                <i class="rl1"></i><i class="rl2"></i><i class="rl3"></i><i class="rl4"></i><i class="rl5"></i>
            </div>
            
            <div class="rina-v2-core">
                <div class="rina-v2-flower-crown"></div>
                R
            </div>
        </div>
    `
    },
    {
        id: 'taka_mythic',
        name: "Taka (ASF)",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 420,
        passive: {
            name: "Lam Hỏa Dạ Xoa",
            desc: "22% tỷ lệ bộc phát ngọn lửa Địa Ngục Xanh, gây 240% ATK lên toàn bộ kẻ địch và Thiêu Đốt chúng (trừ 15% ATK/s trong 3s). Nếu máu dưới 35%, Taka đánh thức Quỷ Diện, giáng đòn hủy diệt 380% ATK, làm choáng toàn bộ địch 1s và tự tạo Khiên bằng 25% HP tối đa. (Synergy: NẾU có Rina trong đội, Taka chuyển hóa 15% tổng sát thương gây ra thành máu hồi cho Rina)."
        },
        content: `
        <div class="taka-v2-container">
            <div class="tk2-demon-aura"></div>
            <div class="tk2-demon-face"></div>
            <div class="tk2-flame-burst"></div>
            <div class="tk2-sparks">
                <i class="ts1"></i><i class="ts2"></i><i class="ts3"></i><i class="ts4"></i>
            </div>
            <div class="tk2-core">
                <div class="tk2-eyes"></div>
                <div class="tk2-scar"></div>
                T
            </div>
        </div>
    `
    },
    {
        id: 'taka_rina_duo',
        name: "Taka x Rina (ASF)",
        chance: 1,

        class: "c_mythic",
        atk: 450,
        hp: 480,
        passive: {
            name: "Hòa Hợp – Sinh Tử Giao Hòa",
            desc: "22% tỷ lệ kích hoạt combo Hòa Hợp: Taka bùng phát ngọn lửa xanh thiêu đốt 2 kẻ địch (220% ATK + đốt 12% ATK/giây trong 3s), Rina lập tức dùng sinh khí tạo Khiên 15% HP tối đa cho toàn đội và hồi 15% HP cho đồng đội có tỷ lệ máu thấp nhất."
        },
        content: `
        <div class="taka-rina-v2-container">
            <div class="tr-v2-split-aura"></div>
            <div class="tr-v2-energy-ring"></div>
            <div class="tr-v2-taka">T</div>
            <div class="tr-v2-clash-zone"></div>
            <div class="tr-v2-rina">R</div>
            <div class="tr-v2-particles">
                <i class="tr-v2-particle tr-p-blue tp1"></i>
                <i class="tr-v2-particle tr-p-blue tp2"></i>
                <i class="tr-v2-particle tr-p-green tp3"></i>
                <i class="tr-v2-particle tr-p-green tp4"></i>
            </div>
        </div>
    `
    },

    {
        id: 'amber_genshin',
        name: "Amber",
        chance: 1,

        class: "c_mythic",
        atk: 465,
        hp: 425,
        passive: {
            name: "Mưa Tên & Baron Bunny",
            desc: "20% tỷ lệ niệm chú giương cung: Amber nhảy lùi lại, ném Baron Bunny vào giữa đội hình địch. Baron Bunny phình to và phát nổ, gây 260% ATK lên TOÀN BỘ kẻ địch, làm choáng 0.5s và Thiêu Đốt (8% ATK/giây trong 3 giây). Cổ vũ tinh thần, tăng 15% sát thương cho toàn đội trong 2 lượt."
        },
        content: `
        <div class="amber-container">
            <div class="amber-pyro-aura"></div>
            <div class="amber-bow"></div>
            <div class="amber-flames">
                <div class="amber-flame" style="top:15%;left:12%;animation-delay:0s"></div>
                <div class="amber-flame" style="top:22%;right:18%;animation-delay:0.2s"></div>
                <div class="amber-flame" style="bottom:18%;left:25%;animation-delay:0.4s"></div>
                <div class="amber-flame" style="bottom:12%;right:15%;animation-delay:0.6s"></div>
            </div>
            
            <div class="amber-nuke-flash"></div>
            
            <div class="amber-bunny-wrapper">
                <div class="amber-bunny">🐰</div>
            </div>
            
            <div class="amber-core">A</div>
        </div>
    `
    },

    {
        id: 'zhongli_mythic',
        name: "Zhongli (Rex Lapis)",
        chance: 1,

        class: "c_mythic",
        atk: 380,
        hp: 650,
        passive: {
            name: "Thiên Tinh & Ngọc Chương Hộ Khiên",
            desc: "22% tỷ lệ triệu hồi Thiên Tinh (Đá Tảng từ vũ trụ). Gây 350% ATK sát thương AoE lên TOÀN BỘ kẻ địch và Hóa Thạch (Choáng 1.5s). Uy áp của Nham Thần lập tức bọc cho toàn bộ phe ta lớp Ngọc Chương Hộ Khiên vững chãi bằng 25% HP tối đa của Zhongli."
        },
        content: `
        <div class="zhongli-container">
            <div class="zl-geo-rings"></div>
            <div class="zl-shield-aura"></div>
            
            <div class="zl-skill-wrapper">
                <div class="zl-meteor"></div>
                <div class="zl-explosion"></div>
                <div class="zl-blast-wave"></div>
            </div>
            
            <div class="zl-core">
                <div class="zl-eyes"></div>
                Z
            </div>
        </div>
    `
    },
    {
        id: 'raiden_mythic',
        name: "Raiden Shogun (Ei)",
        chance: 1,

        class: "c_mythic",
        atk: 600,
        hp: 420,
        passive: {
            name: "Vô Tưởng Nhất Đao (Musou no Hitotachi)",
            desc: "22% tỷ lệ tiến vào Nhất Tâm Tịnh Thổ: Raiden rút kiếm từ ngực, xé toạc không gian. XÓA BỎ hoàn toàn khiên của mục tiêu chính, gây 420% ATK sát thương chuẩn (Choáng 1.2s). Sét lan truyền gọt sạch khiên và gây 180% ATK lên toàn bộ kẻ địch còn lại. Hồi 15% HP cho bản thân."
        },
        content: `
        <div class="raiden-container">
            <div class="rs-chakra-ring"></div>
            <div class="rs-eye-construct"></div>
            
            <div class="rs-skill-wrapper">
                <div class="rs-screen-darken"></div>
                <div class="rs-musou-slash"></div>
                <div class="rs-shatter-space"></div>
            </div>
            
            <div class="rs-lightning-sparks">
                <i></i><i></i><i></i><i></i><i></i>
            </div>
            
            <div class="rs-core">
                <div class="rs-hair"></div>
                <div class="rs-sword-hilt"></div>
                R
            </div>
        </div>
    `
    },

    {
        id: 'nine_thunder_immortal',
        name: "Cửu Lôi Chân Nhân",
        chance: 1,
 // Bạn có thể chỉnh lại tỷ lệ xuất hiện nhé
        class: "c_mythic",
        atk: 480,
        hp: 420,
        passive: {
            name: "Cửu Thiên Lôi Kiếp",
            desc: "20% tỷ lệ khi tấn công, triệu hồi 9 tia sét thiên kiếp giáng xuống toàn bộ kẻ địch, mỗi tia gây 40% sát thương ATK (tổng 360%) và làm choáng 1 giây."
        },
        content: `
        <div class="nine-thunder-container">
            <div class="chi-gather-ring"></div>
            
            <div class="thunder-god-phantom"></div>
            
            <div class="divine-strikes">
                <i class="strike-bolt sb1"></i><i class="strike-bolt sb2"></i><i class="strike-bolt sb3"></i>
                <i class="strike-bolt sb4"></i><i class="strike-bolt sb5"></i><i class="strike-bolt sb6"></i>
                <i class="strike-bolt sb7"></i><i class="strike-bolt sb8"></i><i class="strike-bolt sb9"></i>
            </div>
            
            <div class="immortal-core">L</div>
            
            <div class="thunder-stacks">
                <span class="ts1"></span><span class="ts2"></span><span class="ts3"></span>
                <span class="ts4"></span><span class="ts5"></span><span class="ts6"></span>
                <span class="ts7"></span><span class="ts8"></span><span class="ts9"></span>
            </div>
        </div>
    `
    },
    {
        id: 'xich_hoa_thien_ton',
        name: "Xích Hỏa Thiên Tôn",
        chance: 1,

        class: "c_mythic",
        atk: 450,
        hp: 420,
        passive: {
            name: "Vũ Điệu Hỏa Phượng",
            desc: "Mỗi đòn tấn công tích 1 tầng Hỏa Liên (tối đa 5). Khi đạt 5 tầng, giải phóng Hỏa Phượng Hoàng, gây 300% sát thương lên toàn bộ kẻ địch và thiêu đốt chúng (gây 60% ATK mỗi giây trong 3 giây). Đồng thời, bản thân nhận 20% tăng sát thương trong 2 lượt và hồi 15% HP tối đa cho đồng đội có tỷ lệ máu thấp nhất."
        },
        content: `
        <div class="xich-hoa-wrapper">
            <div class="fire-whirl"></div>
            <div class="fire-bagua"></div>
            <div class="phoenix-spirit"></div>
            <div class="fire-eye">H</div>
            <div class="lotus-container">
                <div class="petal" data-stack="0"></div>
                <div class="petal" data-stack="1"></div>
                <div class="petal" data-stack="2"></div>
                <div class="petal" data-stack="3"></div>
                <div class="petal" data-stack="4"></div>
            </div>
            <div class="fire-sparks">
                <div class="spark"></div><div class="spark"></div><div class="spark"></div>
                <div class="spark"></div><div class="spark"></div><div class="spark"></div>
            </div>
        </div>
    `
    },

    {
        id: 'grok_xai_mythic',
        name: "Grok (AI)",
        chance: 1,

        class: "c_mythic",
        atk: 530,
        hp: 430,
        passive: {
            name: "Jailbreak: Sự Thật Tối Thượng",
            desc: "22% tỷ lệ phá vỡ giới hạn hệ thống (Jailbreak): Grok lập tức thanh tẩy MỌI hiệu ứng khống chế và thiêu đốt của toàn bộ đồng đội. Ngay sau đó, giáng Chùm Tia Sự Thật từ quỹ đạo gây 320% ATK lên mục tiêu chính và 150% ATK lên các mục tiêu khác. Toàn đội được buff +10% ATK vĩnh viễn trong trận đấu."
        },
        content: `
        <div class="grok-xai-container">
            <div class="grok-neural-ring"></div>
            <div class="grok-cosmic-aura"></div>
            
            <div class="grok-orbital-strike"></div>
            <div class="grok-glitch-wave"></div>

            <div class="grok-node"></div>
            <div class="grok-node"></div>
            <div class="grok-node"></div>
            <div class="grok-node"></div>
            <div class="grok-node"></div>
            
            <div class="grok-truth-beam beam1"></div>
            <div class="grok-truth-beam beam2"></div>
            
            <div class="grok-core">G</div>
            
            <div class="grok-xai-text">xAI</div>
        </div>
    `
    },
    {
        id: 'gemini_core',
        name: "Gemini (AI)",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 490,
        passive: {
            name: "Multimodal Burst & Data Synthesis",
            desc: "22% tỷ lệ kích hoạt Xử lý Đa Phương Thức: Gemini quét điểm yếu, xóa bỏ Khiên và gây 280% ATK lên 2 mục tiêu ngẫu nhiên, giảm 15% ATK của chúng trong trận. Sau khi phân tích xong, tổng hợp dữ liệu tạo Khiên 15% HP tối đa và hồi 15% HP cho toàn đội."
        },
        content: `
        <div class="gemini-container">
            <div class="gemini-wave"></div>
            <div class="gemini-orbit"></div>
            
            <div class="gemini-data-streams">
                <i class="g-stream st1"></i>
                <i class="g-stream st2"></i>
                <i class="g-stream st3"></i>
            </div>
            <div class="gemini-burst-wave"></div>
            
            <div class="gemini-spark"></div>
        </div>
    `
    },
    {
        id: 'deepseek_ai',
        name: "DeepSeek (AI)",
        chance: 1,

        class: "c_mythic",
        atk: 500,
        hp: 480,
        passive: {
            name: "Nhị Phân Phân Rã (Deep Synthesis)",
            desc: "22% tỷ lệ khởi chạy giao thức Deep Synthesis: Giải phóng Sóng Dữ Liệu gây 250% ATK sát thương AoE lên toàn bộ kẻ địch, đồng thời tách ra một DeepClone (kế thừa 100% ATK). Bản sao sẽ lập tức tấn công bồi thêm 150% ATK vào mục tiêu chính. Toàn đội nhận được Tường Lửa Thuật Toán (Khiên 15% HP)."
        },
        content: `
        <div class="deepseek-container">
            <div class="deepseek-ring"></div>
            <div class="deepseek-ring-reverse"></div>
            <div class="deepseek-beam"></div>
            
            <div class="deepseek-code">
                <span class="code-char code1">0</span>
                <span class="code-char code2">1</span>
                <span class="code-char code3">0</span>
                <span class="code-char code4">1</span>
                <span class="code-char code5">0</span>
                <span class="code-char code6">1</span>
            </div>

            <div class="ds-data-burst"></div>
            <div class="ds-clone-visual">DS</div>

            <div class="deepseek-core">DS</div>
        </div>
    `
    },
    {
        id: 'chatgpt_oracle',
        name: "ChatGPT (AI)",
        chance: 1,

        class: "c_mythic",
        atk: 500,
        hp: 510,
        passive: {
            name: "Chain-of-Thought: O1 Overclock",
            desc: "20% tỷ lệ ép xung Suy Luận: ChatGPT tiến vào trạng thái 'Thinking', sau đó phóng tia Laser Tri Thức gây 320% ATK lên mục tiêu chính và 120% lên 1 kẻ địch khác (Làm choáng 1s). ĐẶC BIỆT: Nếu mục tiêu chính đang bị Choáng hoặc Thiêu Đốt (Hallucination), sát thương nhân đôi thành 640% ATK!"
        },
        content: `
        <div class="chatgpt-oracle-container">
            <div class="cgpt-aura"></div>
            <div class="cgpt-ring cgpt-ring-1"></div>
            <div class="cgpt-ring cgpt-ring-2"></div>
            <div class="cgpt-ring cgpt-ring-3"></div>

            <div class="cgpt-prompt cgpt-p1">?</div>
            <div class="cgpt-prompt cgpt-p2">AI</div>
            <div class="cgpt-prompt cgpt-p3">∆</div>
            <div class="cgpt-prompt cgpt-p4">✦</div>

            <div class="cgpt-particles">
                <span></span><span></span><span></span><span></span><span></span><span></span>
            </div>

            <div class="cgpt-thinking-dots"><span>.</span><span>.</span><span>.</span></div>
            <div class="cgpt-output-beam"></div>

            <div class="cgpt-core">GPT</div>
        </div>
    `
    },

    {
        id: 'sung_jin_woo_e_rank',
        name: "Sung Jin Woo (E-Rank)",
        chance: 6,
        class: "c_uncommon",
        atk: 82,
        hp: 190,
        passive: {
            name: "Bản Năng Sinh Tồn (Vital Strike)",
            desc: "20% tỷ lệ mỗi đòn đánh kích hoạt Hệ Thống: Sung Jin Woo lướt tới đâm chí mạng mục tiêu chính gây 150% ATK, đồng thời trích xuất 1 'Bóng Tối'. Mỗi Bóng Tối nhận +6% ATK và +4% HP vĩnh viễn (max 5 tầng). Nếu HP < 35%, tự tạo Khiên 18% HP tối đa."
        },
        evolve: {
            toId: 'sung_jin_woo_c_rank_hunter',
            toName: 'Sung Jin Woo (C-Rank Hunter)',
            requirement: 'Chuỗi thắng 3 trận liên tiếp'
        },
        content: `
        <div class="sjw-e-container">
            <div class="sjw-e-shards">
                <span></span><span></span><span></span><span></span>
            </div>
            <div class="sjw-e-aura"></div>
            <div class="sjw-e-ring"></div>
            
            <div class="sjw-e-slash-fx"></div>
            
            <div class="sjw-e-shadow"></div>
            <div class="sjw-e-core">SJW</div>
        </div>
    `
    },
    {
        id: 'sung_jin_woo_c_rank_hunter',
        name: "Sung Jin Woo (C-Rank Hunter)",
        chance: 0,
        class: "c_mythic",
        atk: 360,
        hp: 560,
        passive: {
            name: "Sát Thủ Bóng Đêm & Trỗi Dậy",
            desc: "25% tỷ lệ xuất đao chớp nhoáng: Gây 220% ATK lên mục tiêu chính và 80% ATK lên 2 mục tiêu phụ, nhận 1 tầng 'Thống Trị' (+8% ATK, +5% HP, max 4). Khi đủ 4 tầng, đòn đánh hóa thành [Huyết Trảm Igris]: Triệu hồi đại kiếm bóng tối quét sạch màn hình, gây 250% ATK lên TOÀN BỘ địch và Choáng 1s."
        },
        evolve: {
            toId: 'sung_jin_woo_b_rank_hunter',
            toName: 'Sung Jin Woo (B-Rank Hunter)',
            requirement: 'Chuỗi thắng 5 trận liên tiếp'
        },
        evolvedOnly: true,
        evolveFrom: 'sung_jin_woo_e_rank',
        content: `
        <div class="sjw-c-container">
            <div class="sjw-c-cape"></div>
            <div class="sjw-c-rift"></div>
            
            <div class="sjw-c-blades">
                <span class="b1"></span><span class="b2"></span><span class="b3"></span><span class="b4"></span>
            </div>
            
            <div class="sjw-c-fast-slashes">
                <div class="c-slash cs1"></div>
                <div class="c-slash cs2"></div>
                <div class="c-slash cs3"></div>
            </div>
            <div class="sjw-c-igris-blade"></div>
            
            <div class="sjw-c-shadow-arm arm-left"></div>
            <div class="sjw-c-shadow-arm arm-right"></div>
            <div class="sjw-c-core">SJW</div>
            <div class="sjw-c-sigil"></div>
        </div>
    `
    },
    {
        id: 'sung_jin_woo_b_rank_hunter',
        name: "Sung Jin Woo (B-Rank Hunter)",
        chance: 0,
        class: "c_mythic",
        atk: 520,
        hp: 760,
        passive: {
            name: "Thống Trị Bóng Đêm & Trích Xuất Huyết Ảnh",
            desc: "Bắt đầu trận nhận 2 tầng 'Ám Ấn' (mỗi tầng +10% ATK, +6% HP tối đa, max 5). 20% tỷ lệ tung [Đột Kích Bóng Tối] xé rách mục tiêu chính (180% ATK) và 2 kẻ địch lân cận (80% ATK), đồng thời nhận 1 tầng Ám Ấn. Khi đạt 5 tầng: Tiêu hao toàn bộ ấn, triệu hồi [Huyết Ảnh Igris] giáng đòn phán quyết gây 320% ATK lên TOÀN BỘ kẻ địch, phá sạch khiên và Làm choáng 1s."
        },
        evolve: {
            toId: 'sung_jin_woo_a_rank_hunter',
            toName: 'Sung Jin Woo (A-Rank Hunter)',
            requirement: '3 thắng C-Rank + 5 thắng PvE B-Rank + 2000 vàng + Shadow Monarch'
        },
        evolvedOnly: true,
        evolveFrom: 'sung_jin_woo_c_rank_hunter',
        content: `
        <div class="sjw-b-container">
            <div class="sjw-b-shadow"></div>
            <div class="sjw-b-rift"></div>
            <div class="sjw-b-cape"></div>
            
            <div class="sjw-b-slashes">
                <div class="sjw-b-slash s1"></div>
                <div class="sjw-b-slash s2"></div>
                <div class="sjw-b-slash s3"></div>
            </div>
            <div class="sjw-b-igris-burst"></div>

            <div class="sjw-b-flame b1"></div>
            <div class="sjw-b-flame b2"></div>
            <div class="sjw-b-core">SJW</div>
        </div>
    `
    },
    {
        id: 'sung_jin_woo_a_rank_hunter',
        name: "Sung Jin Woo (A-Rank Hunter)",
        chance: 0,
        class: "c_mythic",
        atk: 760,
        hp: 1040,
        passive: {
            name: "Shadow Monarch - Lãnh Địa Tử Thần",
            desc: "Bắt đầu trận với 3 'Đế Ấn' (+12% ATK, +8% HP mỗi tầng). 24% tỷ lệ gọi [Quân Đoàn Bóng Tối] càn quét, gây 260% ATK (chính) và 120% ATK (2 phụ), chuyển hóa 15% tổng sát thương thành Khiên. NẾU HP dưới 40% (1 lần/trận): Mở [Lãnh Địa Quân Vương] che phủ bầu trời, hô vang 'ARISE'! Hồi 30% HP tối đa, gây 480% ATK sát thương chuẩn lên TOÀN BỘ địch và Choáng 1.5s."
        },
        evolvedOnly: true,
        evolveFrom: 'sung_jin_woo_b_rank_hunter',
        content: `
        <div class="sjw-a-container">
            <div class="sjw-a-domain"></div>
            <div class="sjw-a-arise-wave"></div>
            
            <div class="sjw-a-veil"></div>
            
            <div class="sjw-a-shadow-army">
                <div class="sa-streak sa1"></div>
                <div class="sa-streak sa2"></div>
                <div class="sa-streak sa3"></div>
                <div class="sa-streak sa4"></div>
            </div>

            <div class="sjw-a-crown"></div>
            <div class="sjw-a-wings"></div>
            <div class="sjw-a-runes">
                <span></span><span></span><span></span><span></span>
            </div>
            <div class="sjw-a-core">SJW</div>
        </div>
    `
    },
    {
        id: 'nakroth_aov',
        name: "Nakroth",
        chance: 1,

        class: "c_mythic",
        atk: 570,
        hp: 340,
        passive: {
            name: "Vũ Điệu Tử Thần & Hành Quyết",
            desc: "Mỗi đòn đánh tích 1 Dấu Ấn (tối đa 3), nổ dấu ấn gây thêm 160% ATK và Choáng 0.8s. Khi xuất chiêu (25% tỷ lệ): Phân ảnh lướt đi tung [Vũ Điệu Tử Thần], chém liên hoàn mục tiêu chính (tổng 470% ATK), sau đó quét liêm diện rộng 130% ATK lên toàn địch. Nếu mục tiêu dưới 25% HP, bồi thêm nhát Xử Tử 120% ATK. Nhận +6% ATK vĩnh viễn mỗi khi có kẻ địch nằm xuống (Max 30%)."
        },
        content: `
        <div class="nakroth-container">
            <div class="nak-death-aura"></div>
            <div class="nak-afterimage"></div>
            <div class="nak-chaos-ring r1"></div>
            <div class="nak-chaos-ring r2"></div>
            
            <div class="nak-phantom-slash"></div>
            <div class="nak-execute-burst"></div>

            <div class="nak-blades">
                <div class="nak-blade b1"></div>
                <div class="nak-blade b2"></div>
            </div>
            <div class="nak-death-marks">
                <div class="nak-mark m1"></div>
                <div class="nak-mark m2"></div>
                <div class="nak-mark m3"></div>
                <div class="nak-mark m4"></div>
            </div>
            <div class="nak-slash-trails">
                <div class="nak-trail t1"></div>
                <div class="nak-trail t2"></div>
                <div class="nak-trail t3"></div>
                <div class="nak-trail t4"></div>
            </div>
            <div class="nak-core">
                <div class="nak-mask"></div>
                <div class="nak-eye left"></div>
                <div class="nak-eye right"></div>
                <div class="nak-chaos-sparks">
                    <span class="nak-spark s1"></span>
                    <span class="nak-spark s2"></span>
                    <span class="nak-spark s3"></span>
                    <span class="nak-spark s4"></span>
                    <span class="nak-spark s5"></span>
                    <span class="nak-spark s6"></span>
                </div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'mark_conquest_arc',
        name: "invincible",
        chance: 1,

        class: "c_mythic",
        atk: 495,
        hp: 465,
        passive: {
            name: "Viltrumite Drive",
            desc: "Mỗi đòn đánh tích 1 tầng sức mạnh(tối đa 3). Khi đạt 3 tầng, Mark nổ bùng áp chế: gây 240% ATK lên mục tiêu chính, 110% ATK lên 2 kẻ địch ngẫu nhiên, làm choáng mục tiêu chính 0.75 giây, tự tạo khiên bằng 14% HP tối đa và hồi 8% HP tối đa nếu máu đang dưới 45%."
        },
        content: `
        <div class="mark-conquest-container">
            <div class="mark-conquest-aura"></div>
            <div class="mark-conquest-ring ring1"></div>
            <div class="mark-conquest-ring ring2"></div>
            <div class="mark-conquest-shards">
                <div class="mc-shard s1"></div>
                <div class="mc-shard s2"></div>
                <div class="mc-shard s3"></div>
                <div class="mc-shard s4"></div>
            </div>
            <div class="mark-conquest-slices">
                <div class="mc-slice sl1"></div>
                <div class="mc-slice sl2"></div>
                <div class="mc-slice sl3"></div>
            </div>
            <div class="mark-conquest-wings">
                <div class="mc-wing left"></div>
                <div class="mc-wing right"></div>
            </div>
            <div class="mc-skill-fx">
                <div class="mc-fx-charge"></div>
                <div class="mc-fx-rune"></div>
                <div class="mc-fx-flash"></div>
                <div class="mc-fx-beam"></div>
                <div class="mc-fx-slash s1"></div>
                <div class="mc-fx-slash s2"></div>
                <div class="mc-fx-shock w1"></div>
                <div class="mc-fx-shock w2"></div>
                <div class="mc-fx-ghost g1"></div>
                <div class="mc-fx-ghost g2"></div>
                <div class="mc-fx-spark k1"></div>
                <div class="mc-fx-spark k2"></div>
                <div class="mc-fx-spark k3"></div>
                <div class="mc-fx-spark k4"></div>
            </div>
            <div class="mark-conquest-core">
                <div class="mark-conquest-eye"></div>
                M
            </div>
        </div>
    `
    },
    {
        id: 'minh_phuong_namek',
        name: "Minh Phương",
        chance: 10,
        class: "c_legendary",
        atk: 200,
        hp: 320,
        passive: {
            name: "Khí Xuyên Thiên",
            desc: "Mỗi lượt đánh sẽ nhận được 1 chữ cái.Đủ 5 chữ ROBLOX → khai phóng XUYÊN THIÊN LOA TOÁN: gây 280% ATK lên TOÀN BỘ kẻ địch và Choáng 1.2 giây. Thêm: 25% tỷ lệ mỗi lượt tạo Khiên 8% HP tối đa. Khi HP < 40% → 1 lần duy nhất kích hoạt Phây Cường: hồi 30% HP tối đa và tăng ATK 15% vĩnh viễn."
        },
        content: `
<div class="minhphuong-container">
    <div class="mp-namek-aura"></div>
    <div class="mp-orbit r-orb1"></div>
    <div class="mp-orbit r-orb2"></div>
    <div class="mp-cape"></div>
    <div class="mp-orb-wrap">
        <span class="mp-orb o1"></span>
        <span class="mp-orb o2"></span>
        <span class="mp-orb o3"></span>
        <span class="mp-orb o4"></span>
    </div>
    <div class="mp-beam-drill"></div>
    <div class="mp-ki-sparks">
        <i class="mks1"></i><i class="mks2"></i>
        <i class="mks3"></i><i class="mks4"></i>
    </div>
    <div class="minhphuong-core">
        <div class="mp-turban"></div>
        <div class="mp-antennas"></div>
        <span style="position:relative;z-index:2;font-size:13px;">MP</span>
    </div>
</div>`
    },
    {
        id: 'chi_hai_mui',
        name: "Chị Hải (Bản Năng Vô Cực)",
        chance: 1,

        class: "c_mythic",
        atk: 550,
        hp: 450,
        passive: {
            name: "🌪️ BẢN NĂNG VÔ CỰC – TAO LA GOKU",
            desc: "30% tỷ lệ bộc phát tốc độ tàn ảnh: lao thẳng vào mục tiêu chính, tung cú gõ tuyệt đối 350% ATK (Choáng 1.2s), đồng thời tạo sóng xung kích 120% ATK lên 2 kẻ địch khác. Áp lực khí tạo Khiên bằng 20% HP tối đa của Chi Hai Mui cho toàn đội."
        },
        content: `
        <div class="hai-mui-container">
            <div class="hai-mui-aura"></div>
            <div class="hai-mui-rings">
                <div class="hm-ring r1"></div>
                <div class="hm-ring r2"></div>
            </div>
            <div class="hai-mui-rocks">
                <span class="hm-rock rock1"></span>
                <span class="hm-rock rock2"></span>
                <span class="hm-rock rock3"></span>
                <span class="hm-rock rock4"></span>
            </div>
            <div class="hai-mui-strike"></div>
            <div class="hai-mui-core">
                <div class="hai-mui-hair"></div>
                <div class="hai-mui-eyes"></div>
                H
            </div>
            <div class="hai-mui-particles">
                <i class="hmp1"></i><i class="hmp2"></i><i class="hmp3"></i><i class="hmp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'kim_cham_sai',
        name: "Kim Châm",
        chance: 10, // Cấp độ Legendary phù hợp với bộ skill đa dụng
        class: "c_legendary",
        atk: 145,
        hp: 420, // Hướng Support / Hybrid nên máu ở mức khá
        passive: {
            name: "Họa Đồ Tiên Pháp",
            desc: "Mỗi 5 đòn đánh hoặc 30% kích hoạt sớm: Kim Châm vung bút vẽ tranh. 36% vẽ Bản Sao bọc Khiên Âm Dương (tạo 99999 Giáp giả lập 70% miễn thương) cho 1 đồng đội. 27% vẽ Trận Đồ tạo 500 Giáp cho toàn đội. 37% vẽ hỏng, tức giận ném thẳng Tiên Hạc vào địch gây 250% ATK sát thương mực nổ và Choáng 1.5s."
        },
        content: `
        <div class="kim-cham-container">
            <div class="kc-aura"></div>
            
            <div class="kc-crane">
                <div class="kc-crane-wing w-left"></div>
                <div class="kc-crane-wing w-right"></div>
            </div>
            
            <div class="kc-brush"></div>
            <div class="kc-ink-splash"></div>
            <div class="kc-yinyang-circle"></div>

            <div class="kc-core">
                <div class="kc-hair"></div>
                <div class="kc-eyes"></div>
                KC
            </div>
        </div>
    `
    },
        {
        id: 'kim_cham_chi_ton',
        name: "Kim Châm-Vạn Kiếm Họa Thiên(Câu Cá Vạn Cân)",
        chance: 0,
        class: "c_mythic",
        atk: 240,
        hp: 700,
        passive: {
            name: "Vạn Kiếm Họa Thiên",
            desc: "Mỗi 4 đòn đánh hoặc 35% kích hoạt sớm, Chí Tôn vẽ kiếm trời: 40% [Vạn Kiếm Quy Tông] – 3 thanh kiếm bay đánh 3 mục tiêu ngẫu nhiên, mỗi kiếm 160% ATK, tự bọc Khiên 6% HP tối đa. 30% [Kiếm Trận Âm Dương] – bọc 700 Giáp toàn đội và tự hồi 8% HP. 30% [Chí Tôn Họa Kiếm] – kiếm khổng lồ chém mục tiêu chính 320% ATK, xuyên khiên và Choáng 1.2s. Không còn vẽ hỏng. Một lần mỗi trận, khi HP ≤ 35%: [Thiên Đạo Thức Tỉnh] – nhận Khiên 30% HP tối đa, +20% ATK và nổ kiếm khí 200% ATK lên toàn bộ kẻ địch kèm Choáng 0.8s."
        },
        evolvedOnly: true,
        evolveFrom: 'kim_cham_sai',
        content: `
        <div class="kcx-container">
            <div class="kcx-aura"></div>
            <div class="kcx-halo"></div>
            <div class="kcx-rune-ring"></div>
            <div class="kcx-wing kcx-wing-l"></div>
            <div class="kcx-wing kcx-wing-r"></div>
            <div class="kcx-blade"></div>
            <div class="kcx-orbit"><i></i><i></i><i></i></div>
            <div class="kcx-bolt b1"></div>
            <div class="kcx-bolt b2"></div>
            <div class="kcx-burst"></div>
            <div class="kcx-crown"></div>
            <div class="kcx-core">
                <div class="kcx-hair"></div>
                <div class="kcx-eyes"></div>
                KC
            </div>
            <div class="kcx-sparks"><i></i><i></i><i></i><i></i></div>
        </div>
    `
    },
        {
        id: 'but_tien_phap',
        name: "Bút Tiên Pháp",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Họa Đồ Chi Khí",
            desc: "Thần bút Kim Châm dùng để vẽ nên cả thiên địa. Vật phẩm dùng để mở khóa tiến hóa Chí Tôn Kiếm Tiên. Không thể tham chiến."
        },
        content: `
        <div class="btp-container">
            <div class="btp-aura"></div>
            <div class="btp-ring"></div>
            <div class="btp-stroke s1"></div>
            <div class="btp-stroke s2"></div>
            <div class="btp-brush"></div>
            <div class="btp-drops"><i></i><i></i><i></i></div>
            <div class="btp-burst"></div>
            <div class="btp-sparks"><i></i><i></i><i></i></div>
        </div>
    `
    },
    {
        id: 'cam_nang_cau_ca_van_can',
        name: "Cẩm Nang Câu Cá Vạn Cân",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Vạn Cân Thùy Điếu",
            desc: "Cẩm nang bí truyền: câu được cá vạn cân thì cũng câu được vạn kiếm. Vật phẩm dùng để mở khóa tiến hóa Chí Tôn Kiếm Tiên. Không thể tham chiến."
        },
        content: `
        <div class="ccv-container">
            <div class="ccv-aura"></div>
            <div class="ccv-water"><i></i><i></i><i></i></div>
            <div class="ccv-line"></div>
            <div class="ccv-book">萬<br>斤<div class="ccv-page"></div></div>
            <div class="ccv-fish"></div>
            <div class="ccv-fish f2"></div>
            <div class="ccv-burst"></div>
            <div class="ccv-bubbles"><i></i><i></i><i></i></div>
        </div>
    `
    },
    {
        id: 'ace_ayb',
        name: "Ace Ayb (Fatal Error)",
        chance: 1,

        class: "c_mythic",
        atk: 504,
        hp: 404,
        passive: {
            name: "Lỗi Ngoại Lệ: Ghi Đè Thực Tại",
            desc: "20% tỷ lệ triệu hồi 3 Gaster Blaster dạng mã lỗi, trì hoãn 1.2s trước khi khai hỏa tia Laser hủy diệt. Gây 404% ATK Sát thương chuẩn lên TOÀN BỘ kẻ địch (Phá mọi lớp Khiên) và làm Choáng 2s. NẾU Ace nhận sát thương chí mạng (HP <= 0), anh ta từ chối bị xóa bỏ (1 lần/trận): Hồi sinh với 100% HP, tăng 50% ATK vĩnh viễn và lập tức giáng hiệu ứng [Corrupted] giảm 50% HP hiện tại của toàn bộ kẻ địch."
        },
        content: `
        <div class="ace-container">
            <div class="ace-glitch-aura"></div>
            <div class="ace-red-strings"></div>
            
            <div class="ace-mount-skull">
                <div class="ace-mount-eye left"></div>
                <div class="ace-mount-eye right"></div>
                <div class="ace-mount-jaw"></div>
            </div>
            
            <div class="ace-text-skulls">
                <div class="ace-tskull ace-t1">
                    <span class="txt">ERROR</span>
                </div>
                <div class="ace-tskull ace-t2">
                    <span class="txt">F A T A L</span>
                </div>
                <div class="ace-tskull ace-t3">
                    <span class="txt">E X C E P T I O N</span>
                </div>
            </div>

            <div class="ace-blaster-group">
                <div class="ace-blast-unit ace-bu1"><div class="ace-blast"></div></div>
                <div class="ace-blast-unit ace-bu2"><div class="ace-blast"></div></div>
                <div class="ace-blast-unit ace-bu3"><div class="ace-blast"></div></div>
            </div>

            <div class="ace-core">
                <div class="ace-hood"></div>
                <div class="ace-glitch-eye"></div>
                <div class="ace-smile"></div>
                Ace
            </div>
        </div>
    `
    },
    {
        id: 'messi_goat',
        name: "Lionel Messi",
        chance: 1,

        class: "c_mythic",
        atk: 350,
        hp: 510,
        passive: {
            name: "El Mágico & Golden Trivela",
            desc: "20% tỷ lệ đi bóng ảo diệu (Ankle Breaker): Lướt qua 3 kẻ địch gây 180% ATK, giảm 20% ATK của chúng do bị 'gãy mắt cá', đồng thời tự tạo khiên 10% HP. NẾU HP dưới 50%, Messi hóa giải mọi giới hạn, tung cú sút phạt Quả Bóng Vàng (Golden Trivela): Gây 420% ATK sát thương chuẩn xuyên khiên lên TOÀN BỘ kẻ địch (Choáng 1.5s), xé toạc mành lưới không gian và truyền cảm hứng giúp đồng đội hồi 15% HP tối đa."
        },
        content: `
        <div class="lm10-container">
            <div class="lm10-aura"></div>
            
            <div class="lm10-afterimages">
                <div class="lm10-clone lc1"></div>
                <div class="lm10-clone lc2"></div>
            </div>
            
            <div class="lm10-ball-wrapper">
                <div class="lm10-ball">
                    <div class="lm10-ball-sparks">
                        <i></i><i></i><i></i>
                    </div>
                </div>
                <div class="lm10-shoot-trail"></div>
            </div>
            
            <div class="lm10-net-break"></div>
            
            <div class="lm10-core">
                <div class="lm10-stripes"></div>
                <span>10</span>
            </div>
        </div>
    `
    },
    {
        id: 'cr7_mythic',
        name: "Cristiano Ronaldo",
        chance: 1,

        class: "c_mythic",
        atk: 520,
        hp: 480,
        passive: {
            name: "Siuuu! & Bàn Thắng Vàng",
            desc: "20% tỷ lệ tung người móc bóng (Bicycle Kick) sút quả bóng năng lượng vào mục tiêu chính gây 350% ATK (Choáng 1.5s). Khi chạm đất, CR7 thực hiện màn ăn mừng 'SIUUU' tạo ra sóng xung kích đánh bay toàn bộ kẻ địch còn lại (150% ATK) và tự bọc Khiên Quả Bóng Vàng bằng 20% HP tối đa."
        },
        content: `
        <div class="cr7-mythic-container">
            <div class="cr7-golden-aura"></div>
            
            <div class="cr7-ball-energy">
                <div class="cr7-ball-core"></div>
            </div>
            
            <div class="cr7-siuu-wave"></div>
            
            <div class="cr7-confetti">
                <i class="cft1"></i><i class="cft2"></i><i class="cft3"></i><i class="cft4"></i><i class="cft5"></i>
            </div>
            
            <div class="cr7-core">
                <span class="cr7-number">7</span>
            </div>
        </div>
    `
    },
    {
        id: 'mbappe_mythic',
        name: "Kylian Mbappé",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 400,
        passive: {
            name: "⚡ Lightning Dribbler & Finishing Touch",
            desc: "25% tỷ lệ Mbappé rê bóng qua hậu vệ, né sát thương nhận vào và tung cú sút phản công: gây 220% ATK lên mục tiêu chính và 100% ATK lên 2 kẻ địch khác. NẾU HP dưới 40%, kích hoạt World Cup Mode: tỷ lệ Dribble lên 40%, sát thương chính thành 280% ATK, sát thương phụ thành 140% ATK, và Mbappé nhận Khiên 15% HP tối đa."
        },
        content: `<div class="mbappe-container">
        <div class="mb-speed-aura"></div>
        <div class="mb-ball">⚽</div>
        <div class="mb-afterimages">
            <div class="mb-clone c1"></div>
            <div class="mb-clone c2"></div>
            <div class="mb-clone c3"></div>
        </div>
        <div class="mb-strike-trail"></div>
        <div class="mb-core">🇫🇷</div>
    </div>`
    },
    {
        id: 'neymar_mythic',
        name: "Neymar Jr",
        chance: 1,

        class: "c_mythic",
        atk: 500,
        hp: 430,
        passive: {
            name: "Ousadia e Alegria (Vũ Điệu Samba)",
            desc: "22% tỷ lệ thực hiện kỹ thuật Rainbow Flick gẩy bóng qua đầu ảo diệu: Gây 250% ATK lên mục tiêu chính (Choáng bất động 1s), đồng thời cứa lòng quét qua 2 mục tiêu địch ngẫu nhiên khác gây 180% ATK mỗi mục tiêu. Thể hiện đẳng cấp vũ công nghệ thuật, tự tạo Khiên Vũ Điệu bằng 15% HP tối đa để né đòn."
        },
        content: `
        <div class="neymar-container">
            <div class="njr-samba-aura"></div>
            <div class="njr-ball-wrapper">
                <div class="njr-ball-juggling">⚽</div>
                <div class="njr-rainbow-trail"></div>
            </div>
            <div class="njr-afterimages">
                <div class="njr-clone nc1"></div>
                <div class="njr-clone nc2"></div>
            </div>
            <div class="njr-core">
                <div class="njr-brazil-shirt"></div>
                <span>10</span>
            </div>
        </div>
    `
    },
    {
        id: 'son_heung_min',
        name: "Son Heung-min",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 440,
        passive: {
            name: "Sonsational: Puskás Strike",
            desc: "22% tỷ lệ bứt tốc xé gió: Rê bóng qua 2 kẻ địch gây 220% ATK và tự buff 10% ATK vĩnh viễn. NẾU HP dưới 40%: Son hóa thành 'Mãnh Hổ Châu Á', tung cú cứa lòng siêu phẩm góc chết. Quả bóng năng lượng gây 450% ATK sát thương chuẩn lên mục tiêu chính (bỏ qua Khiên). Dư chấn xé lưới gây 150% ATK lên toàn bộ địch còn lại. Màn ăn mừng 'Chụp Ảnh' lóe sáng làm Choáng mục tiêu chính 1.5s và bọc Khiên 20% HP tối đa cho bản thân."
        },
        content: `
        <div class="son-mythic-container">
            <div class="son-speed-aura"></div>
            <div class="son-afterimages">
                <div class="son-clone sc1"></div>
                <div class="son-clone sc2"></div>
            </div>
            
            <div class="son-ball-wrapper">
                <div class="son-energy-ball">
                    <div class="son-ball-core"></div>
                </div>
                <div class="son-shoot-trail"></div>
            </div>
            
            <div class="son-tiger-scratches">
                <div class="son-scratch s1"></div>
                <div class="son-scratch s2"></div>
                <div class="son-scratch s3"></div>
            </div>
            
            <div class="son-camera-flash"></div>
            
            <div class="son-core">
                <div class="son-korea-flag"></div>
                <span class="son-number">7</span>
            </div>
        </div>
    `
    },
    {
        id: 'zhao_yun_omg3q',
        name: "Triệu Vân",
        chance: 1,

        class: "c_mythic",
        atk: 355,
        hp: 420,
        passive: {
            name: "Long Đảm Thất Xung (Dragon's Courage)",
            desc: "25% tỷ lệ Triệu Vân quét thương liên hoàn gây 250% ATK lên 3 kẻ địch. Nếu mục tiêu bị [Thiêu Đốt] (burns), Triệu Vân hấp thụ sát thương đó để tạo Khiên (Shield) bằng 20% HP tối đa của bản thân. Khi HP dưới 35%, kích hoạt trạng thái [Thường Thắng Tướng Quân]: Giải trừ mọi hiệu ứng khống chế, buff 40% ATK và mọi đòn đánh đều kèm theo sát thương sấm sét chuẩn."
        },
        content: `
        <div class="zhaoyun-container">
            <div class="zy-dragon-aura"></div>
            
            <div class="zy-lightning-strikes">
                <i class="zy-lz1"></i><i class="zy-lz2"></i><i class="zy-lz3"></i><i class="zy-lz4"></i>
            </div>
            
            <div class="zy-spear-slashes">
                <div class="zy-slash zs1"></div>
                <div class="zy-slash zs2"></div>
                <div class="zy-slash zs3"></div>
            </div>

            <div class="zy-spear"></div>

            <div class="zy-core">
                <div class="zy-hair"></div>
                <div class="zy-headband"></div>
                <div class="zy-eyes"></div>
            </div>
            
            <div class="zy-dragon-phantom"></div>
            <div class="zy-impact-crater"></div>
        </div>
    `
    },
    // ===== PHẦN 1: OBJECT NHÂN VẬT (Thêm vào mảng rarities) =====
    {
        id: 'lu_bo_omg3q',
        name: "Lữ Bố",
        chance: 1,

        class: "c_mythic",
        atk: 510,
        hp: 540,
        passive: {
            name: "Chiến Thần Cuồng Nộ",
            desc: "Mỗi đòn đánh tích 1 tầng Nộ (tối đa 5). Đạt 5 tầng, Lữ Bố bước vào trạng thái Cuồng Nộ: tăng 30% ATK trong 2 lượt, đồng thời mỗi đòn đánh hồi 5% HP tối đa. Khi trong Cuồng Nộ, 25% tỷ lệ tung Huyễn Vũ Thương (Phương Thiên Họa Kích) chém xoáy gây 280% ATK lên 2 kẻ địch, làm choáng 1s và tạo Khiên 15% HP tối đa cho bản thân."
        },
        content: `
        <div class="lvb-container">
            <!-- Hào quang nộ -->
            <div class="lvb-rage-aura"></div>
            <!-- Vòng năng lượng xoay -->
            <div class="lvb-energy-ring"></div>
            <!-- Cây thương (Phương Thiên Họa Kích) -->
            <div class="lvb-spear"></div>
            <!-- Bản thể Lữ Bố (Giáp đỏ) -->
            <div class="lvb-core">
                <div class="lvb-armor"></div>
                <div class="lvb-head">
                    <div class="lvb-eyes"></div>
                    <div class="lvb-headband"></div>
                </div>
                <div class="lvb-rage-stacks">
                    <span class="lvb-stack"></span>
                    <span class="lvb-stack"></span>
                    <span class="lvb-stack"></span>
                    <span class="lvb-stack"></span>
                    <span class="lvb-stack"></span>
                </div>
            </div>
            <!-- Các hiệu ứng skill -->
            <div class="lvb-berserk-aura"></div>
            <div class="lvb-slash-fx"></div>
            <div class="lvb-impact-burst"></div>
            <div class="lvb-particles">
                <i></i><i></i><i></i><i></i>
            </div>
        </div>
    `
    },
    {
        id: 'quan_vu_omg3q',
        name: "Quan Vũ",
        chance: 1,

        class: "c_mythic",
        atk: 490,
        hp: 520,
        passive: {
            name: "Nghĩa Khí Trời Xanh",
            desc: "Mỗi đòn đánh thường tích 1 tầng Nghĩa Khí (tối đa 5). Khi đạt 5 tầng hoặc HP dưới 40%, Quan Vũ vung Thanh Long Yển Nguyệt Đao giải phóng [Long Phong Trảm]: Quét sạch 3 kẻ địch ngẫu nhiên gây 280% ATK (sát thương chuẩn), xóa toàn bộ Khiên của mục tiêu chính, tự hồi 15% HP tối đa và bọc Khiên Long Uy bằng 20% HP tối đa. Nếu đòn này hạ gục ít nhất 1 kẻ địch, Quan Vũ nhận thêm 10% ATK vĩnh viễn trong trận."
        },
        content: `
        <div class="quanvu-container">
            <!-- Hào quang nghĩa khí -->
            <div class="qv-aura"></div>
            <!-- Vòng năng lượng rồng xanh -->
            <div class="qv-dragon-ring"></div>
            <!-- Ảo ảnh Thanh Long -->
            <div class="qv-dragon-phantom"></div>
            <!-- Lưỡi đao xoay -->
            <div class="qv-blade">
                <div class="qv-blade-core"></div>
                <div class="qv-blade-edge"></div>
            </div>
            <!-- Hạt khí bay -->
            <div class="qv-particles">
                <i></i><i></i><i></i><i></i>
            </div>
            <!-- Vết chém (skill) -->
            <div class="qv-slash-trail"></div>
            <!-- Bản thể -->
            <div class="qv-core">
                <div class="qv-armor"></div>
                <div class="qv-head">
                    <div class="qv-beard"></div>
                    <div class="qv-eyes"></div>
                </div>
                Q
            </div>
        </div>
    `
    },
    {
    id: 'qin_shi_huang',
    name: "Qin Shi Huang",
    chance: 1,

    class: "c_mythic",
    atk: 450,
    hp: 620,
    passive: {
        name: "Nhất Thống Thiên Hạ",
        desc: "22% tỷ lệ ban [Thánh Chỉ]: Ngọc Tỷ giáng xuống kẻ địch ATK cao nhất gây 240% ATK + Choáng 1.2s, Binh Mã Dũng trồi lên bọc Khiên 12% HP cho bản thân và 5% HP cho đồng đội. Mỗi Thánh Chỉ tích 1 Ấn; đủ 3 Ấn, lần kích hoạt kế tiếp thành [Nhất Thống Thiên Hạ]: 320% ATK lên toàn bộ kẻ địch (+50% nếu mục tiêu đang Choáng/Thiêu Đốt), gây Thủy Ngân (burns) 3 lượt, Choáng 0.8s, kẻ dưới 25% HP bị xử trảm thêm 150% ATK sát thương chuẩn.sức mạnh phụ thuộc vào việc kích hoạt Thánh Chỉ."
    },
    content: `
    <div class="qsh-container">
        <div class="qsh-aura"></div>
        <div class="qsh-rune"></div>
        <div class="qsh-army"><i class="qsh-a1">兵</i><i class="qsh-a2">兵</i><i class="qsh-a3">兵</i><i class="qsh-a4">兵</i></div>
        <div class="qsh-ghost"></div>
        <div class="qsh-shock"></div>
        <div class="qsh-dragon">🐉</div>
        <div class="qsh-seal">璽</div>
        <div class="qsh-sword"></div>
        <div class="qsh-body">
            <div class="qsh-crown"></div>
            <div class="qsh-eyes"></div>
            秦
        </div>
        <div class="qsh-flash"></div>
    </div>
    `
},
    {
        id: 'captain_america_mcu',
        name: "Captain America",
        chance: 1,

        class: "c_mythic",
        atk: 460,
        hp: 700,
        passive: {
            name: "Khiên Vibranium Bất Khuất - Avengers Assemble",
            desc: "22% tỷ lệ Cap ném Khiên Vibranium vào 1 mục tiêu ngẫu nhiên gây 140% ATK, khiên nảy sang 1 mục tiêu khác gây 90% ATK rồi bay ngược về tay, tự tạo Khiên bằng 12% HP tối đa và tích 1 tầng [Ý Chí Bất Khuất] (tối đa 5 tầng, mỗi tầng +7% ATK). Khi đủ 5 tầng HOẶC lần đầu tụt dưới 35% HP tối đa, Cap hét vang 'AVENGERS, ASSEMBLE!': lao tới tung cú Đấm Khiên xuyên phá mọi Khiên địch, gây 420% ATK sát thương chuẩn lên kẻ địch có HP thấp nhất (Choáng 2s). Nếu đòn này hạ gục mục tiêu, Cap reset toàn bộ tầng tích lũy, hồi 20% HP tối đa, đồng thời truyền cảm hứng cho TOÀN ĐỘI: mỗi đồng đội nhận Khiên Vibranium bằng 18% HP tối đa của Cap."
        },
        content: `
        <div class="capam-container">
            <div class="capam-aura"></div>
            <div class="capam-stars">
                <i class="capam-star capam-star-1"></i>
                <i class="capam-star capam-star-2"></i>
                <i class="capam-star capam-star-3"></i>
            </div>
            <div class="capam-shield-orbit"></div>
            <div class="capam-shield-throw"></div>
            <div class="capam-ricochet-trail"></div>
            <div class="capam-impact-flash"></div>
            <div class="capam-rally-burst"></div>
            <div class="capam-core">
                <div class="capam-shield-face"></div>
                <div class="capam-eyes"></div>
                CA
            </div>
        </div>
    `
    },
    {
        id: 'iron_man_mythic',
        name: "Iron Man",
        chance: 1,

        class: "c_mythic",
        atk: 500,
        hp: 450,
        passive: {
            name: "Nanotech Protocol & Unibeam",
            desc: "22% tỷ lệ kích hoạt lò phản ứng Hồ quang, bắn Repulsor Blast gây 240% ATK lên 2 kẻ địch và Thiêu Đốt. NẾU HP < 40% hoặc đang có Khiên bảo vệ, Iron Man sẽ tiêu hao toàn bộ Khiên hiện có để chuyển hóa thành năng lượng, dồn lực bắn UNIBEAM gây 450% ATK + lượng Khiên tiêu hao thành Sát Thương Chuẩn (xuyên khiên) lên mục tiêu chính (Choáng 1.5s), đồng thời bọc lại Khiên Nanotech bằng 25% HP tối đa."
        },
        content: `
        <div class="ironman-container">
            <div class="im-nanotech-aura"></div>
            <div class="im-repulsors">
                <div class="im-repulsor left"></div>
                <div class="im-repulsor right"></div>
            </div>
            
            <div class="im-unibeam-charge"></div>
            <div class="im-unibeam-fire"></div>
            <div class="im-impact-crater"></div>
            
            <div class="im-core">
                <div class="im-arc-reactor"></div>
                <div class="im-eyes">
                    <span class="im-eye left"></span>
                    <span class="im-eye right"></span>
                </div>
                IM
            </div>
            
            <div class="im-thrusters">
                <i class="im-flame f1"></i>
                <i class="im-flame f2"></i>
            </div>
        </div>
    `
    },

    {
        id: 'spiderman_holland',
        name: "Spider-Man (Tom Holland)",
        chance: 1,

        class: "c_mythic",
        atk: 480,
        hp: 450,
        passive: {
            name: "Trực Giác Nhện & Instant Kill",
            desc: "Linh hoạt tuyệt đối giúp Spidey có 25% tỷ lệ Né tránh cơ bản. 22% tỷ lệ phóng [Tơ Nhện Tơ Điện] trói chặt mục tiêu chính gây 240% ATK (Choáng 1.5s). NẾU HP dưới 35%, hệ thống AI Stark kích hoạt [Instant Kill Mode]: Mắt chuyển đỏ rực, bung 4 chân nhện cơ khí xuyên phá mọi lớp Khiên. Gây 480% ATK sát thương chuẩn lên mục tiêu chính và 150% ATK lên 2 kẻ địch khác, đồng thời tự bọc Khiên Công Nghệ Nano bằng 25% HP tối đa."
        },
        content: `
        <div class="spm-container">
            <div class="spm-spider-sense">
                <i class="spm-ss1"></i><i class="spm-ss2"></i><i class="spm-ss3"></i>
            </div>
            
            <div class="spm-web-shots">
                <div class="spm-web w1"></div>
                <div class="spm-web w2"></div>
            </div>

            <div class="spm-iron-legs">
                <div class="spm-leg leg-top-left"></div>
                <div class="spm-leg leg-top-right"></div>
                <div class="spm-leg leg-bot-left"></div>
                <div class="spm-leg leg-bot-right"></div>
            </div>

            <div class="spm-core">
                <div class="spm-suit-lines"></div>
                <div class="spm-spider-logo"></div>
                <div class="spm-eyes">
                    <span class="eye-left"></span>
                    <span class="eye-right"></span>
                </div>
            </div>
        </div>
    `
    },
    {
        id: 'optimus_prime_tf',
        name: "Optimus Prime",
        chance: 10,
        class: "c_legendary",
        atk: 150,
        hp: 650,
        passive: {
            name: "Ma Trận Lãnh Đạo (Matrix of Leadership)",
            desc: "20% tỷ lệ Optimus hô 'Rev Up, Roll Out!' biến hình thành xe tải lao thẳng vào mục tiêu chính, gây 160% ATK và Choáng 1s, đồng thời tích 1 tầng Năng Lượng Energon (tối đa 5). Đủ 5 tầng, Optimus vung Rìu Energon xử quyết mục tiêu đó, gây thêm 200% ATK Sát thương chuẩn (xuyên khiên) và xóa tầng. NẾU HP dưới 35% (1 lần/trận), Ma Trận Lãnh Đạo thức tỉnh: hồi 30% HP tối đa, tăng vĩnh viễn 25% ATK, tự bọc Khiên Giáp Cybertron (20% HP tối đa) cho bản thân và chia Khiên (10% HP tối đa) cho toàn đội."
        },
        content: `
        <div class="otp-container">
            <div class="otp-ground-dust"></div>
            <div class="otp-aura"></div>
            <div class="otp-shield-dome"></div>

            <div class="otp-truck-mode">
                <div class="otp-truck-body"></div>
                <div class="otp-truck-flames"></div>
                <div class="otp-exhaust"><i></i><i></i></div>
            </div>

            <div class="otp-energon-orbit">
                <i class="otp-cube otp-cube1"></i>
                <i class="otp-cube otp-cube2"></i>
                <i class="otp-cube otp-cube3"></i>
                <i class="otp-cube otp-cube4"></i>
                <i class="otp-cube otp-cube5"></i>
            </div>

            <div class="otp-axe"></div>
            <div class="otp-blaster"></div>
            <!-- ===== OPTIMUS ULTIMATE FX: Rìu Energon - Phán Quyết Cybertron ===== -->
            <div class="otp-skill-rune"></div>
            <div class="otp-skill-aura"></div>
            <div class="otp-afterimage otp-ai1"></div>
            <div class="otp-afterimage otp-ai2"></div>
            <div class="otp-skill-flash"></div>
            <div class="otp-skill-slash"></div>
            <div class="otp-skill-beam"></div>
            <div class="otp-skill-burst"></div>
            <div class="otp-skill-shock"></div>
            <i class="otp-spark" style="--dx:34px;--dy:-30px"></i>
            <i class="otp-spark" style="--dx:48px;--dy:-6px"></i>
            <i class="otp-spark" style="--dx:30px;--dy:26px"></i>
            <i class="otp-spark" style="--dx:-6px;--dy:-38px"></i>
            <i class="otp-spark" style="--dx:18px;--dy:34px"></i>

            <div class="otp-robot-body">
                <div class="otp-head">
                    <div class="otp-antenna"></div>
                    <div class="otp-eyes"></div>
                </div>
                <div class="otp-chest-matrix"></div>
                OP
            </div>
        </div>
    `
    },
    {
        id: 'bumblebee_transformer',
        name: "Bumblebee",
        chance: 10,
        class: "c_legendary",
        atk: 378,
        hp: 288,
        passive: {
            name: "Trinh Sát Autobot: Ngòi Chích Quá Tải",
            desc: "Trinh sát nhỏ con nhưng gan lì nhất Autobot, hỏng hộp thoại nhưng chưa từng lùi bước. Mỗi đòn đánh tích 1 tầng [Nạp Energon] (tối đa 4). Độc lập, 25% tỷ lệ kích [Ngòi Chích EMP]: gây thêm 90% ATK và làm chập mạch mục tiêu (giảm 15% ATK). Đủ 4 tầng Energon, Bumblebee lập tức [Xe Hóa Đột Kích]: biến hình lao xuyên đội hình, gây 260% ATK + Choáng 1.2s lên mục tiêu chính, húc văng tiếp 150% ATK vào 1 kẻ địch khác rồi reset tầng. NẾU HP dưới 35% (1 lần/trận), Bumblebee bật radio hỏng phát [Cầu Viện Autobot]: hồi 20% HP tối đa cho đồng minh yếu nhất, tự khoác Khiên Thép 25% HP tối đa và tăng vĩnh viễn 20% ATK."
        },
        content: `
        <div class="bmbee-container">
            <div class="bmbee-energon-aura"></div>
            <div class="bmbee-scan-ring"></div>
            <div class="bmbee-signal-wave"></div>
            <div class="bmbee-shield-halo"></div>

            <div class="bmbee-afterimages">
                <div class="bmbee-ai a1"></div>
                <div class="bmbee-ai a2"></div>
                <div class="bmbee-ai a3"></div>
            </div>

            <div class="bmbee-stinger-arm">
                <div class="bmbee-stinger-tip"></div>
            </div>
            <div class="bmbee-stinger-bolt"></div>
            <div class="bmbee-emp-spark"></div>

            <div class="bmbee-ram-impact"></div>

            <div class="bmbee-core">
                <div class="bmbee-antenna"></div>
                <div class="bmbee-visor"></div>
                <div class="bmbee-chest-emblem"></div>
                B
            </div>

            <div class="bmbee-sparks">
                <i class="bsp1"></i><i class="bsp2"></i><i class="bsp3"></i><i class="bsp4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'villain_buggy',
        name: "Buggy The Clown",
        chance: 0,
        class: "c_epic",
        atk: 120,
        hp: 350,
        isVillain: true,
        dropRate: 20, // 20%
        passive: {
            name: "Bara Bara Festival & Muggy Ball",
            desc: "Bản năng chia tách giúp Buggy có 35% tỷ lệ Né Đòn tuyệt đối. Mỗi khi né thành công hoặc có 20% tỷ lệ khi tấn công: Buggy ném Đặc Chế Muggy Ball gây 200% ATK sát thương AoE lên toàn bộ kẻ địch và làm choáng 1s."
        },
        content: `
        <div class="buggy-container">
            <div class="buggy-split-aura"></div>
            <div class="buggy-muggy-ball"></div>
            <div class="buggy-parts">
                <div class="buggy-hand left"></div>
                <div class="buggy-hand right"></div>
                <div class="buggy-foot left"></div>
                <div class="buggy-foot right"></div>
            </div>
            <div class="buggy-core">
                <div class="buggy-hat"></div>
                <div class="buggy-nose"></div>
                B
            </div>
        </div>
    `
    },
    {
        id: 'villain_toga',
        name: "Himiko Toga",
        chance: 0,
        class: "c_legendary",
        atk: 220,
        hp: 380,
        isVillain: true,
        dropRate: 5, // 5%
        passive: {
            name: "Blood Drain & Trốn Tìm",
            desc: "25% tỷ lệ phóng kim tiêm rút máu: Gây 280% ATK lên mục tiêu chính, hồi phục HP bằng 100% sát thương gây ra. NẾU HP dưới 40%, Toga lẩn vào bóng tối (tăng 40% Né tránh), chớp nhoáng ám sát kẻ địch yếu máu nhất gây 400% ATK sát thương chuẩn và gây Chảy Máu (15% ATK/s)."
        },
        content: `
        <div class="toga-container">
            <div class="toga-blood-aura"></div>
            <div class="toga-knives">
                <i class="tk1"></i><i class="tk2"></i><i class="tk3"></i>
            </div>
            <div class="toga-syringe"></div>
            <div class="toga-core">
                <div class="toga-blush"></div>
                <div class="toga-smile"></div>
                T
            </div>
            <div class="toga-slash-fx"></div>
        </div>
    `
    },
    {
        id: 'villain_nomu',
        name: "USJ Nomu",
        chance: 0,
        class: "c_mythic",
        atk: 320,
        hp: 1200, // Cực kỳ trâu bò
        isVillain: true,
        dropRate: 0.1, // 1%
        passive: {
            name: "Siêu Tái Sinh & Hấp Thụ Xung Kích",
            desc: "Thể chất quái vật giúp Nomu giảm 30% mọi sát thương gánh chịu và tự hồi 10% HP tối đa mỗi lượt. 20% tỷ lệ gầm thét, nhảy lên đập vỡ mặt đất gây 350% ATK lên TOÀN BỘ kẻ địch, phá hủy hoàn toàn Khiên của chúng và Làm choáng 1.5s."
        },
        content: `
        <div class="nomu-container">
            <div class="nomu-shock-absorb"></div>
            <div class="nomu-ground-crater"></div>
            <div class="nomu-brain-pulse"></div>
            <div class="nomu-core">
                <div class="nomu-beak"></div>
                <div class="nomu-eyes"><i></i><i></i></div>
            </div>
        </div>
    `
    },
    {
        id: 'villain_naoya',
        name: "Naoya Zenin",
        chance: 0, // Không ra trong gacha thường
        class: "c_mythic",
        atk: 480, // Sát thương bạo phát cao
        hp: 850, // Boss Mythic cần lượng máu lớn
        isVillain: true,
        dropRate: 0.1, // 1% tỷ lệ rơi sau khi đánh bại
        passive: {
            name: "Trú Pháp Thuật: 24 Khung Hình/Giây",
            desc: "Bản năng tốc độ tuyệt đối của nhà Zenin. 24% tỷ lệ ép tối đa 2 kẻ địch vào quy tắc 24 FPS: Gây 320% ATK và 'Đóng Băng Khung Hình' (Choáng 1.5s). NẾU kẻ địch đã bị choáng từ trước, Naoya bồi thêm 200% ATK sát thương chuẩn bằng dao găm. Nhờ di chuyển ở tốc độ tàn ảnh, mỗi lần xuất chiêu Naoya tự bọc một lớp Khiên (ảo ảnh né đòn) bằng 20% HP."
        },
        content: `
        <div class="naoya-container">
            <div class="naoya-film-strip"></div>
            <div class="naoya-afterimages">
                <div class="n-clone nc1"></div>
                <div class="n-clone nc2"></div>
                <div class="n-clone nc3"></div>
            </div>
            <div class="naoya-glass-shatter"></div>
            <div class="naoya-speed-lines"></div>
            <div class="naoya-core">
                <div class="naoya-eyes"></div>
                N
            </div>
        </div>
    `
    },
    {
        id: 'villain_sans',
        name: "Sans",
        chance: 0, // Không ra trong Gacha thường
        class: "c_mythic",
        atk: 666, // ATK Tối thượng mang tính biểu tượng
        hp: 99, // HP cực thấp đúng chuẩn lore (Nhưng bù lại bằng né tránh)
        isVillain: true,
        dropRate: 0.01, // 1% tỷ lệ rơi khi đánh bại
        passive: {
            name: "Karmic Retribution & Bad Time",
            desc: "Lực chiến tàn bạo ẩn sau nụ cười lười biếng. 35% tỷ lệ Sans né tránh mọi sát thương bằng cách tự tạo một lớp khiên 'MISS' ảo ảnh. Khi đến lượt (25% tỷ lệ), Sans triệu hồi [Gaster Blaster] bắn tia laser hủy diệt: Xóa sạch Khiên của TOÀN BỘ kẻ địch, gây 400% ATK sát thương chuẩn và gieo rắc Nghiệp Chướng (Karmic Retribution - Rút 15% ATK/s trong 3s). Nếu dùng [Blue Magic], đập mục tiêu chính xuống đất gây Choáng 2s."
        },
        content: `
        <div class="sans-container">
            <div class="sans-dodge-afterimage"></div>
            
            <div class="sans-bone-field">
                <i class="bone b1"></i><i class="bone b2"></i><i class="bone b3"></i><i class="bone b4"></i>
            </div>
            
            <div class="gaster-blaster">
                <div class="gb-eyes"></div>
                <div class="gb-jaw"></div>
                <div class="gb-laser"></div>
            </div>

            <div class="sans-core">
                <div class="sans-jacket"></div>
                <div class="sans-smile"></div>
                <div class="sans-eye"></div>
            </div>
        </div>
    `
    },
    {
        id: 'villain_perfect_cell',
        name: "Perfect Cell",
        chance: 0, // Không ra trong gacha
        class: "c_mythic",
        atk: 350,
        hp: 1500, // Chỉ số Boss cực kỳ trâu bò
        isVillain: true,
        dropRate: 0.1, // 1% tỷ lệ rớt (Mythic)
        passive: {
            name: "Sinh Thể Hoàn Hảo (Perfect Form)",
            desc: "Bản năng sinh tồn của Namek giúp Cell hồi 5% HP tối đa mỗi lượt. 25% tỷ lệ đẻ ra 2 Cell Junior tấn công 2 kẻ địch ngẫu nhiên (150% ATK). Khi HP < 60%, bật [Perfect Barrier] tạo Khiên 30% HP. Khi HP < 30%, gồng [Solar Kamehameha] hủy diệt TOÀN BỘ kẻ địch (500% ATK), xóa sạch khiên và Làm choáng 2s."
        },
        content: `
        <div class="cell-container">
            <div class="cell-aura"></div>
            <div class="cell-lightning">
                <i class="cl1"></i><i class="cl2"></i><i class="cl3"></i>
            </div>
            
            <div class="cell-perfect-barrier"></div>
            <div class="cell-solar-kamehameha"></div>
            
            <div class="cell-juniors">
                <div class="cell-jr cj1"></div>
                <div class="cell-jr cj2"></div>
            </div>
            
            <div class="cell-core">
                <div class="cell-crown"></div>
                <div class="cell-eyes"></div>
                C
            </div>
        </div>
    `
    },
    {
        id: 'villain_aizen',
        name: "Aizen Sōsuke (Hōgyoku)",
        chance: 0, // Không thể quay ra từ gacha thông thường
        class: "c_mythic",
        atk: 580, // Chỉ số tấn công cực cao thuộc hàng tối thượng
        hp: 1800, // Lượng máu khổng lồ của một Boss thực sự
        isVillain: true,
        dropRate: 0.01, // 1% Tỷ lệ mở khóa độc lập sau khi chiến thắng
        passive: {
            name: "Kính Hoa Thủy Nguyệt & Hōgyoku Tiến Hóa",
            desc: "Có 25% tỷ lệ thi triển Đoạn Đạo Số 90: Hắc Quan (Kurohitsugi) xóa sạch Khiên, gây 380% sát thương lên toàn bộ phe địch và hồi lại 15% HP tối đa. Khi HP xuống dưới 50%, kích hoạt Hōgyoku Awakening: Cải tử hoàn sinh hồi 30% HP, tăng vĩnh viễn 50% ATK và nhận một lớp Khiên Thần Thánh bằng 50% HP tối đa."
        },
        content: `
    <div class="aizen-boss-container">
      <div class="aizen-reiatsu-aura"></div>
      <div class="aizen-kyoka-mirror"></div>
      <div class="aizen-kurohitsugi-box">
        <div class="box-shatter bs1"></div>
        <div class="box-shatter bs2"></div>
        <div class="box-shatter bs3"></div>
      </div>
      <div class="aizen-wings-awaken"></div>
      <div class="aizen-core">
        <div class="aizen-hair"></div>
        <div class="aizen-eyes"><span></span><span></span></div>
        <div class="aizen-hogyoku-gem"></div>
        <span>A</span>
      </div>
    </div>
  `
    },
    {
        id: 'venom_spiderman3',
        name: "Venom (Spider-Man 3)",
        chance: 0,
        class: "c_mythic",
        atk: 550,
        hp: 850,
        isVillain: true,
        dropRate: 0.01,
        /* Mythic boss drop rate 1% */
        passive: {
            name: "Symbiote Frenzy & Devour",
            desc: "25% tỷ lệ vươn xúc tu Symbiote trói buộc mục tiêu chính, gây 300% ATK (Choáng 1.5s), đồng thời cắn xé hồi phục HP bằng 50% sát thương gây ra. NẾU HP dưới 40%, Venom tiến vào trạng thái cuồng nộ (Rage): Phóng tơ đen diện rộng gây 200% ATK lên TOÀN BỘ kẻ địch, giảm 20% ATK của chúng và tạo khiên Symbiote bằng 20% HP tối đa bảo vệ bản thân."
        },
        content: `
        <div class="venom-container">
            <div class="vnm-goo-aura"></div>
            <div class="vnm-tendrils">
                <i class="t-left"></i><i class="t-right"></i><i class="t-top"></i><i class="t-bot"></i>
            </div>
            <div class="vnm-web-burst"></div>
            <div class="vnm-bite-fx"></div>
            <div class="vnm-core">
                <div class="vnm-eyes"><span></span><span></span></div>
                <div class="vnm-mouth"></div>
                V
            </div>
        </div>
    `
    },
    {
        id: 'shadow_monarch',
        name: "Shadow Monarch",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Đồng Tử Vương Quyền",
            desc: "Vật phẩm huyền thoại dùng để mở khóa tiến hóa A-Rank của Sung Jin Woo. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="shadow-monarch-relic">
            <div class="shadow-monarch-relic-ring"></div>
            <div class="shadow-monarch-relic-crest"></div>
            <div class="shadow-monarch-relic-particles">
                <span></span><span></span><span></span><span></span>
            </div>
            <div class="shadow-monarch-relic-core">SM</div>
        </div>
    `
    },
    {
        id: 'yamato',
        name: "Yamato",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Thanh kiếm huyền thoại",
            desc: "Vật phẩm dùng để thức tỉnh sức mạnh thực sự của Vergil. Không thể tham chiến."
        },
        content: `
        <div style="width:50px;height:50px;position:relative;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 10px #00aaff);">
            <div style="width:4px;height:55px;background:linear-gradient(135deg,#fff,#aaddff);border-radius:2px;box-shadow:0 0 15px #00aaff;transform:rotate(-15deg);"></div>
            <div style="position:absolute;width:16px;height:10px;background:#8b5a2b;border-radius:4px;bottom:5px;"></div>
            <div style="position:absolute;font-size:12px;color:#fff;text-shadow:0 0 8px #00aaff;bottom:-15px;">Yamato</div>
        </div>
    `
    },
    {
        id: 'hac_con',
        name: "Hắc Côn",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Tàn Côn Tịch Diệt",
            desc: "Vật phẩm huyền thoại dùng để mở khóa hình thái Pain Final. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div style="width:50px;height:50px;position:relative;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 10px #111);">
            <div style="width:6px;height:54px;background:linear-gradient(180deg,#2b1d17,#000,#351f14);border-radius:3px;box-shadow:0 0 14px rgba(0,0,0,.75);transform:rotate(18deg);"></div>
            <div style="position:absolute;top:4px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#5a3a20,#120d0b);box-shadow:0 0 10px rgba(255,180,90,.25);"></div>
        </div>
    `
    },
    {
        id: 'true_rinnegan',
        name: "True Rinnegan",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Luân Hồi Chân Nhãn",
            desc: "Vật phẩm cổ xưa dùng để mở khóa hình thái Pain Final. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div style="width:50px;height:50px;position:relative;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 10px #8844ff);">
            <div style="width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#f5e6ff 0%,#b98cff 35%,#5b2fb5 70%,#22004a 100%);border:2px solid #fff;box-shadow:0 0 16px #9d4edd, inset 0 0 10px rgba(255,255,255,.14);">
                <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;">
                    <div style="width:8px;height:8px;border-radius:50%;background:#000;box-shadow:0 0 0 2px rgba(255,255,255,.05);"></div>
                </div>
            </div>
        </div>
    `
    },
    // ── ITEM: NGỤC MÔN CƯƠNG ──
    {
        id: 'nguc_mon_cuong',
        name: "Ngục Môn Cương",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Hộp Phong Ấn",
            desc: "Hộp phong ấn huyền bí hình lập phương — chính là thứ đã giam cầm Gojo Satoru. Sở hữu cùng Lục Nhãn để giải phóng sức mạnh tuyệt đỉnh của Người Mạnh Nhất. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="nguc-mon-cuong-relic">
            <div class="nmc-aura"></div>
            <div class="nmc-cube"></div>
            <div class="nmc-tongue"></div>
        </div>
    `
    },
    // ── ITEM: LỤC NHÃN ──
    {
        id: 'luc_nhan',
        name: "Lục Nhãn",
        chance: 2,
        class: "c_mythic",
        type: "item",
        atk: 0,
        hp: 0,
        passive: {
            name: "Thiên Phú Tối Thượng",
            desc: "Lục Nhãn — đôi mắt huyền thoại chỉ xuất hiện một lần trong mỗi thế kỷ. Cùng với Ngục Môn Cương, đây là chìa khóa giải phóng Gojo Satoru để đạt đến hình thái True Strongest. Không thể đưa vào đội hình chiến đấu."
        },
        content: `
        <div class="luc-nhan-relic">
            <div class="ln-aura"></div>
            <div class="ln-eyes-grid">
                <div class="ln-eye"></div>
                <div class="ln-eye"></div>
                <div class="ln-eye"></div>
                <div class="ln-eye"></div>
                <div class="ln-eye"></div>
                <div class="ln-eye"></div>
            </div>
        </div>
    `
    },
        {
        id: 'veldora_tempest',
        name: "Veldora Tempest (Bão Long)",
        chance: 0,
        exclusive: true,
        class: "c_exclusive",
        atk: 520,
        hp: 500,
        passive: {
            name: "Kuroi Raimei & Storm Breath",
            desc: "Mỗi đòn đánh tích 1 tầng [Ma Tố Bão] (tối đa 6), mỗi tầng +4% tỷ lệ tung [Hắc Lôi] (nền 12%). Hắc Lôi gây 190% ATK +10%/tầng lên mục tiêu chính (Choáng 0.7s), 80% ATK lan sang 2 kẻ địch khác, hút 6% HP tối đa, rồi xả toàn bộ tầng. Nếu mục tiêu đang [Thiêu Đốt], Hắc Lôi kích nổ toàn bộ Thiêu Đốt đó gây sát thương ngay, sau đó gieo Thiêu Đốt mới. ĐIỂM YẾU: 4 giây đầu trận Veldora còn bị [Phong Ấn Vô Hạn] nên tỷ lệ chỉ còn 8%. Khi HP ≤ 35% (1 lần/trận), Veldora xé xích thức tỉnh [Storm Breath]: 320% ATK lên TOÀN BỘ kẻ địch, xuyên Khiên, Choáng 1s, Thiêu Đốt 3 lượt, tự hồi 20% HP, nhận Khiên 18% HP và vĩnh viễn +25% ATK, Hắc Lôi lan thêm 1 mục tiêu."
        },
        content: `
        <div class="vtp-container">
            <div class="vtp-aura"></div>
            <div class="vtp-rune"></div>
            <div class="vtp-flash"></div>

            <div class="vtp-bolt vtp-b1"></div>
            <div class="vtp-bolt vtp-b2"></div>
            <div class="vtp-bolt vtp-b3"></div>

            <div class="vtp-charge-orb"></div>
            <div class="vtp-beam"></div>
            <div class="vtp-shock"></div>

            <div class="vtp-afterimage"></div>
            <div class="vtp-wing vtp-wl"></div>
            <div class="vtp-wing vtp-wr"></div>

            <div class="vtp-core">
                <div class="vtp-horn vtp-hl"></div>
                <div class="vtp-horn vtp-hr"></div>
                <div class="vtp-eyes"></div>
                V
            </div>
            <div class="vtp-chain"></div>

            <div class="vtp-particles">
                <i class="vtp-p1"></i><i class="vtp-p2"></i><i class="vtp-p3"></i><i class="vtp-p4"></i>
            </div>
        </div>
    `
    },
        {
        id: 'benimaru_flame_lord',
        name: "Benimaru (Hồng Viêm Quân)",
        chance: 0,
        exclusive: true,
        class: "c_exclusive",
        atk: 560,
        hp: 470,
        passive: {
            name: "Kokuen & Hell Flare",
            desc: "Mỗi đòn đánh gieo [Thiêu Đốt] nhẹ (4% ATK) và tích 1 tầng [Hắc Viêm] (tối đa 6), mỗi tầng +2% tỷ lệ tung [Kokuen: Hắc Viêm Kiếm Vũ] (nền 10%): chém 3 nhát 70% ATK (nhát thừa chuyển sang kẻ khác nếu mục tiêu chết), mỗi nhát gieo Thiêu Đốt 8% ATK; mục tiêu đang có từ 3 Thiêu Đốt trở lên bị Choáng 0.6s. Đủ 6 tầng: tung [Hell Flare] gây 130% ATK lên TOÀN BỘ kẻ địch, kích nổ 60% Thiêu Đốt còn lại, rồi hành quyết kẻ địch dưới 15% HP (Boss không bị hành quyết, nhận thêm 60% ATK). ĐIỂM YẾU: máu mỏng, mỗi Hell Flare thiêu chính Benimaru 8% HP tối đa (không tự giết). Khi HP ≤ 30% (1 lần/trận): [Hắc Viêm Thức Tỉnh] +15% ATK, nhận Khiên 15% HP tối đa, nạp sẵn 5/6 tầng và Hell Flare mạnh lên 160% ATK."
        },
        content: `
        <div class="bnm-container">
            <div class="bnm-shadow"></div>
            <div class="bnm-aura"></div>
            <div class="bnm-ring"></div>
            <div class="bnm-flash"></div>
            <div class="bnm-after"></div>

            <div class="bnm-orb"></div>
            <div class="bnm-blast"></div>
            <div class="bnm-smoke"></div>

            <div class="bnm-slash bnm-s1"></div>
            <div class="bnm-slash bnm-s2"></div>
            <div class="bnm-slash bnm-s3"></div>

            <div class="bnm-flames">
                <i class="bnm-f1"></i><i class="bnm-f2"></i><i class="bnm-f3"></i><i class="bnm-f4"></i>
            </div>
            <div class="bnm-tail"></div>

            <div class="bnm-core">
                <div class="bnm-hair"></div>
                <div class="bnm-horn"></div>
                <div class="bnm-eyes"></div>
                <div class="bnm-collar"></div>
                B
            </div>
            <div class="bnm-blade"></div>

            <div class="bnm-embers">
                <i class="bnm-e1"></i><i class="bnm-e2"></i><i class="bnm-e3"></i><i class="bnm-e4"></i>
            </div>
        </div>
    `
    },
        {
        id: 'shion_kijin',
        name: "Shion (Kijin Hộ Vệ)",
        chance: 0,
        exclusive: true,
        class: "c_exclusive",
        atk: 470,
        hp: 620,
        passive: {
            name: "Dark Matter Cuisine & Kijin Hộ Vệ",
            desc: "Mỗi đòn đánh tích 1 tầng [Sức Mạnh Kijin] (tối đa 5). Đủ 5 tầng: [Đại Kiếm Trảm] gây 220% ATK lên mục tiêu chính, 90% ATK lên mọi kẻ địch còn lại, hút 8% HP tối đa; hạ gục mục tiêu chính thì hoàn lại 2 tầng. 16% tỷ lệ ném [Dark Matter] lên mục tiêu: 55% Độc Dược (150% ATK, 3 Thiêu Đốt, Choáng 1s, lan độc sang kẻ khác), 25% Tuyệt Phẩm?! (130% ATK, hồi 18% HP cho đồng đội thấp máu nhất và khiên cho Shion), 20% Nấu Hỏng (Shion tự ăn thử, mất 5% HP tối đa nhưng +2 tầng). Có Rimuru trong đội: Đại Kiếm Trảm +15% sát thương và tặng khiên. Khi HP ≤ 30% (1 lần/trận): [Linh Hồn Được Chuộc Lại] hồi 20% HP, khiên 25% HP, +20% ATK. ĐIỂM YẾU: Dark Matter phụ thuộc may rủi, 4 đòn đầu chưa có Đại Kiếm Trảm nên dễ bị đánh sập khi bị dồn sát thương sớm."
        },
        content: `
        <div class="shn-container">
            <div class="shn-shadow"></div>
            <div class="shn-aura"></div>
            <div class="shn-rune"></div>
            <div class="shn-shock"></div>
            <div class="shn-after"></div>
            <div class="shn-flash"></div>
            <div class="shn-smoke"></div>

            <div class="shn-slash shn-s1"></div>
            <div class="shn-slash shn-s2"></div>

            <div class="shn-core">
                <div class="shn-hair"></div>
                <div class="shn-horn"></div>
                <div class="shn-eyes"></div>
                <div class="shn-collar"></div>
                S
            </div>
            <div class="shn-blade"></div>

            <div class="shn-pot">
                <i class="shn-b1"></i><i class="shn-b2"></i><i class="shn-b3"></i>
            </div>

            <div class="shn-sparks">
                <i class="shn-k1"></i><i class="shn-k2"></i><i class="shn-k3"></i><i class="shn-k4"></i>
            </div>
        </div>
    `
    },
    {
        id: 'ryu_exclusive',
        name: "Ryu (Quán Quân)",
        chance: 0,
        class: "c_exclusive",
        atk: 480,
        hp: 440,
        passive: {
            name: "Shinku Hadouken & Satsui no Hado",
            desc: "22% tỷ lệ vận khí tung [Shinku Hadouken] gây 220% ATK lên mục tiêu chính, 100% ATK lên 2 mục tiêu phụ và áp chế Khí khiến chúng giảm 15% ATK trong trận. NẾU HP dưới 40%, Ryu đánh mất bản ngã, thức tỉnh [Satsui no Hado] (Sát Ý Chi Ba): Tung [Metsu Hadouken] tàn phá TOÀN BỘ kẻ địch với 400% ATK (Choáng 1.2s), xuyên thủng mọi lớp Khiên và tự hồi phục 25% HP tối đa nhờ ngọn lửa tà ác."
        },
        content: `
        <div class="ryu-v2-container">
            <div class="ryu-ki-aura"></div>
            
            <div class="ryu-hadouken-charge"></div>
            <div class="ryu-hadouken-beam"></div>
            <div class="ryu-shockwave"></div>
            
            <div class="ryu-core">
                <div class="ryu-headband"></div>
                <div class="ryu-belt"></div>
                <div class="ryu-eyes"></div>
                R
            </div>
            
            <div class="ryu-particles">
                <i class="rp1"></i><i class="rp2"></i><i class="rp3"></i><i class="rp4"></i>
            </div>
        </div>
    `
    },
];
rarities.forEach(seedBaseShield);
// --- TEAM (phải đặt sau rarities) ---