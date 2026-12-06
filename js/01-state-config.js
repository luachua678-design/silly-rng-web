
// ===== QUẢN LÝ CUTSCENE =====
let cutsceneEnabled = localStorage.getItem('cutsceneEnabled') === 'true';

function toggleCutscene() {
    cutsceneEnabled = !cutsceneEnabled;
    localStorage.setItem('cutsceneEnabled', cutsceneEnabled);
    const btn = document.getElementById('toggle-cutscene-btn');
    btn.textContent = cutsceneEnabled ? '🎬 CUTSCENE: BẬT' : '🎬 CUTSCENE: TẮT';
}

// Khởi tạo trạng thái nút khi load trang
window.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('toggle-cutscene-btn');
    if (btn) {
        btn.textContent = cutsceneEnabled ? '🎬 CUTSCENE: BẬT' : '🎬 CUTSCENE: TẮT';
    }
});

// Hàm hiển thị cutscene
function showCutscene(type, callback) {
    if (!cutsceneEnabled) {
        if (callback) callback();
        return;
    }

    let overlayId = '';
    if (type === 'star') overlayId = 'gacha-cutscene-overlay';
    else if (type === 'axe') overlayId = 'axe-cutscene-overlay';
    else return;

    const overlay = document.getElementById(overlayId);
    if (!overlay) return;

    // Reset animation bằng cách remove rồi add lại class
    overlay.style.display = 'flex';
    overlay.style.animation = 'none';
    void overlay.offsetWidth; // force reflow
    overlay.style.animation = '';

    // Tự động ẩn sau 2.5s và gọi callback
    setTimeout(() => {
        overlay.style.display = 'none';
        if (callback) callback();
    }, 2500);
}
// Lấy các phần tử cần thiết
// --- FIX LỖI THU PHÓNG ---
const uiScaler = document.getElementById('ui-zoom-slider'); // Đã đổi tên cho đúng với HTML của bạn
const scaleValueDisplay = document.getElementById('ui-zoom-label');

if (uiScaler) {
    uiScaler.addEventListener('input', function() {
        const val = this.value;
        if (scaleValueDisplay) scaleValueDisplay.innerText = val + "%";

        // Cập nhật tỷ lệ vào biến CSS và Transform
        const scaleFactor = val / 100;
        document.documentElement.style.setProperty('--ui-scale', scaleFactor);

        const shell = document.getElementById('ui-shell');
        if (shell) shell.style.transform = `scale(${scaleFactor})`;

        // Lưu vào máy
        localStorage.setItem('ui-zoom-level', val);
    });
}

// Hàm khởi tạo khi load trang để giữ nguyên tỷ lệ cũ
window.addEventListener('DOMContentLoaded', () => {
    const savedZoom = localStorage.getItem('ui-zoom-level') || '92';
    if (uiScaler) {
        uiScaler.value = savedZoom;
        if (scaleValueDisplay) scaleValueDisplay.innerText = savedZoom + "%";

        const scaleFactor = savedZoom / 100;
        document.documentElement.style.setProperty('--ui-scale', scaleFactor);
        const shell = document.getElementById('ui-shell');
        if (shell) shell.style.transform = `scale(${scaleFactor})`;
    }
});

// Hàm cập nhật tỷ lệ
uiScaler.addEventListener('input', function() {
    const scaleValue = this.value;

    // 1. Cập nhật số hiển thị bên cạnh thanh kéo (nếu có)
    if (scaleValueDisplay) scaleValueDisplay.innerText = scaleValue;

    // 2. Quan trọng nhất: Cập nhật giá trị vào biến CSS --ui-scale ở thẻ :root
    document.documentElement.style.setProperty('--ui-scale', scaleValue);

    // Lưu lại vào localStorage để lần sau vào game vẫn giữ nguyên tỷ lệ này
    localStorage.setItem('game-ui-scale', scaleValue);
});

// Kiểm tra nếu đã có cấu hình lưu trước đó khi tải trang
window.addEventListener('DOMContentLoaded', () => {
    const savedScale = localStorage.getItem('game-ui-scale');
    if (savedScale) {
        uiScaler.value = savedScale;
        document.documentElement.style.setProperty('--ui-scale', savedScale);
        if (scaleValueDisplay) scaleValueDisplay.innerText = savedScale;
    }
});

function openZoomModal() {
    const slider = document.getElementById('ui-zoom-slider');
    const saved = localStorage.getItem('uiScale') || '92';
    slider.value = saved;
    applyUiZoom(saved);
    document.getElementById('modal-zoom').style.display = 'flex';
}

function openSettingsModal() {
    document.getElementById('modal-settings').style.display = 'flex';
    if (typeof CombatLog !== "undefined") CombatLog.refreshBtn();
}

function openTesterCodeModal() {
    const code = prompt('Nhập code for tester:');
    if (code === null) return;

    if (code.trim() === 'KimChamdethuong25102006emyeuchi') {
        const claimKey = 'KimChamdethuong25102006emyeuchi_claimed';
        const alreadyClaimed = localStorage.getItem(claimKey) === '1';
        const reward = alreadyClaimed ? 2006 : 25106;
        gold += reward;
        localStorage.setItem(claimKey, '1');
        save();
        if (typeof updateUI === 'function') updateUI();
        alert(alreadyClaimed
            ? '💰 Code đã nhận thưởng lần đầu.chị bé nhận thêm 100 vàng,bé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwObé thích chị OwO!'
            : '💰 Nhận thưởng lần đầu thành công: 25.106 vàng!bé thích chị OwO');
    } else if (code.trim().toLowerCase() === 'freestars') {
        // Code dùng lại không giới hạn: mỗi lần nhập hợp lệ nhận thêm 500 sao.
        if (typeof window.lbAddStars === 'function') {
            const totalStars = window.lbAddStars(500);
            alert('🌟 Code freestars thành công! Bạn nhận 500 Ngôi Sao Bạc Mệnh. Tổng hiện có: ' + Number(totalStars).toLocaleString('vi-VN') + ' sao. Bạn có thể nhập lại code này bất cứ lúc nào.');
        } else {
            alert('Hệ thống Ngôi Sao Bạc Mệnh chưa sẵn sàng. Hãy tải lại game rồi thử lại.');
        }
    } else if (code.trim().toLowerCase() === 'freecoin') {
        // Code dùng lại không giới hạn: mỗi lần nhập hợp lệ nhận thêm 50.000 vàng.
        gold += 50000;
        save();
        if (typeof updateUI === 'function') updateUI();
        const coinDisplay = document.getElementById('lb-m-gold');
        if (coinDisplay) coinDisplay.textContent = Number(gold).toLocaleString('vi-VN');
        alert('💰 Code freecoin thành công! Bạn nhận thêm 50.000 vàng. Tổng hiện có: ' + Number(gold).toLocaleString('vi-VN') + ' vàng. Bạn có thể nhập lại code này bất cứ lúc nào.');
    } else if (code.trim() === TESTER_CODE) {
        activateTesterMode();
    } else {
        alert('Sai code rồi nhé.');
    }
}

function applyUiZoom(val) {
    const scaleFactor = val / 100;

    // 1. Cập nhật số hiển thị trên nhãn
    const label = document.getElementById('ui-zoom-label');
    if (label) label.innerText = val + "%";

    // 2. Cập nhật biến root CSS (để các thành phần dùng var(--ui-scale) thay đổi)
    document.documentElement.style.setProperty('--ui-scale', scaleFactor);

    // 3. ÉP TRỰC TIẾP vào khung ui-shell (Đây là bước quan trọng nhất)
    const shell = document.getElementById('ui-shell');
    if (shell) {
        shell.style.transform = `scale(${scaleFactor})`;
        shell.style.transformOrigin = "top center";
    }

    // 4. Lưu lại để lần sau mở game vẫn giữ tỷ lệ này
    localStorage.setItem('ui-zoom-level', val);
}

// Lắng nghe sự kiện kéo thanh trượt
document.addEventListener('DOMContentLoaded', () => {
    const slider = document.getElementById('ui-zoom-slider');
    if (slider) {
        // Lấy giá trị cũ đã lưu hoặc mặc định 92
        const saved = localStorage.getItem('ui-zoom-level') || 92;
        slider.value = saved;

        // Chạy hàm cập nhật ngay khi load
        applyUiZoom(saved);

        // Gán sự kiện khi kéo
        slider.oninput = function() {
            applyUiZoom(this.value);
        };
    }
});

// gọi khi vào game
(function initUiZoom() {
    const saved = localStorage.getItem('uiScale') || '92';
    document.documentElement.style.setProperty('--ui-scale', (Number(saved) / 100).toFixed(2));
    const shell = document.getElementById('ui-shell');
    if (shell) shell.style.transform = `scale(${Number(saved) / 100})`;
})();

function openGachaModal() {
    document.getElementById('modal-gacha').style.display = 'flex';
}

function openTop3Modal() {
    updateBestTeam();
    document.getElementById('modal-top3').style.display = 'flex';
}
// --- KHAI BÁO BIẾN CƠ BẢN VÀ RANK ---
let rollCount = parseInt(localStorage.getItem('rollCount')) || 0;
let gold = localStorage.getItem('gold') !== null ? parseInt(localStorage.getItem('gold')) : 1000;
let unlockedIds = JSON.parse(localStorage.getItem('unlockedIds')) || [];
let testerMode = localStorage.getItem('testerMode') === '1';
let level = parseInt(localStorage.getItem('level')) || 1;
let exp = parseInt(localStorage.getItem('exp')) || 0;
let dupeCounts = JSON.parse(localStorage.getItem('dupeCounts')) || {};
let rankStars = parseInt(localStorage.getItem('rankStars')) || 0;
let winStreak = parseInt(localStorage.getItem('winStreak')) || 0;
let isRankedMode = false;
let sjwEvolveProgress = (() => {
    try {
        return JSON.parse(localStorage.getItem('sjwEvolveProgress')) || {
            cWins: 0,
            bPveWins: 0
        };
    } catch (e) {
        return {
            cWins: 0,
            bPveWins: 0
        };
    }
})();

// --- QUIRK ---
let quirkInventory = JSON.parse(localStorage.getItem('quirkInventory')) || [];
let equippedQuirks = JSON.parse(localStorage.getItem('equippedQuirks')) || {};

// Slot theo cấp: 3 (mặc định), 4 (>=5), 5 (>=10)
let maxTeamSize = level >= 10 ? 5 : (level >= 5 ? 4 : 3);
let potions = {
    luck: {
        active: false,
        end: 0
    },
    damage: {
        active: false,
        end: 0
    }
};

// Cấu hình Quirk
const quirkTiers = [{
        tier: 1,
        bonus: 0.02,
        chance: 0.60
    }, // 60% ra cấp 1 (+2%)
    {
        tier: 2,
        bonus: 0.036,
        chance: 0.35
    }, // 35% ra cấp 2 (+3.6%)
    {
        tier: 3,
        bonus: 0.05,
        chance: 0.05
    } // 5% ra cấp 3 (+5%)
];
const SHIELD_REDUCTION_CAP = 0.72;

// Khiên stat mới: càng cao càng giảm sát thương, nhưng có trần để không bất tử
function calcShieldReduction(shieldStat) {
    const s = Math.max(0, Math.floor(Number(shieldStat) || 0));
    return Math.min(SHIELD_REDUCTION_CAP, s / (s + 100));
}

// Tự tạo Khiên nền theo độ hiếm nếu nhân vật chưa khai báo shield
function seedBaseShield(char) {
    if (char.shield != null) return;

    const scaleByRarity = {
        c_uncommon: 0.01,
        c_rare: 0.015,
        c_epic: 0.02,
        c_legendary: 0.025,
        c_mythic: 0.03,
        c_exclusive: 0.035
    };

    char.shield = Math.floor((char.hp || 0) * (scaleByRarity[char.class] || 0.015));
}
// Hàm hiển thị sát thương (dùng cho AI passive)
function spawnDamageText(target, amount, icon = "") {
    if (!target || !target.content) return;
    // Chỉ để tránh lỗi, không cần hiển thị thực tế nếu không muốn
    console.log(`${icon} Gây ${amount} sát thương lên ${target.name || target}`);
}

// Hàm cập nhật UI (tạm thời)
function updateBattleUI() {
    // Không cần làm gì, chỉ để tránh lỗi
}

// --- DANH SÁCH NHÂN VẬT ---