const bgData = {
    'default': {
        name: "⬛ Phòng Trống (Mặc định)",
        html: ""
    },
    'taka-rina-meadow': {
        name: "🌿đồng cỏ",
        html: `
            <div class="bg-taka-rina-meadow">
                <div class="tmr-sun"></div>
                <div class="tmr-sunrays"></div>

                <div class="tmr-cloud c1"></div>
                <div class="tmr-cloud c2"></div>
                <div class="tmr-cloud c3"></div>

                <div class="tmr-hills hill-back"></div>
                <div class="tmr-hills hill-front"></div>

                <div class="tmr-breeze"></div>

                <div class="tmr-butterfly b1"></div>
                <div class="tmr-butterfly b2"></div>
                <div class="tmr-butterfly b3"></div>

                <div class="tmr-flowers">
                    <div class="tmr-flower f1"></div>
                    <div class="tmr-flower f2"></div>
                    <div class="tmr-flower f3"></div>
                    <div class="tmr-flower f4"></div>
                    <div class="tmr-flower f5"></div>
                    <div class="tmr-flower f6"></div>
                    <div class="tmr-flower f7"></div>
                </div>

                <div class="tmr-ribbon"></div>
                <div class="tmr-trail"></div>

                <div class="tmr-couple">
                    <div class="tmr-figure tmr-taka"><span>T</span></div>
                    <div class="synergy-heart"></div>
                    <div class="tmr-figure tmr-rina"><span>R</span></div>
                </div>

                <div class="tmr-grass"></div>
            </div>`
    },
    'cyberpunk-rooftop-nightview': {
        name: "🌃 Cyberpunk Rooftop Nightview",
        html: `
        <div class="bg-cyberpunk-rooftop">
            <div class="cp-stars"></div>
            <div class="cp-scanlines"></div>

            <div class="cp-moon"></div>

            <div class="cp-cloud cc1"></div>
            <div class="cp-cloud cc2"></div>
            <div class="cp-cloud cc3"></div>

            <div class="cp-city cp-city-back"></div>
            <div class="cp-city cp-city-mid"></div>
            <div class="cp-city cp-city-front"></div>

            <div class="cp-drone d1"></div>
            <div class="cp-drone d2"></div>

            <div class="cp-rain"></div>

            <div class="cp-rooftop">
                <div class="cp-rail"></div>
                <div class="cp-ac ac1"></div>
                <div class="cp-ac ac2"></div>
                <div class="cp-sign">Khang Le</div>
                <div class="cp-antenna"></div>
            </div>
        </div>
    `
    },
    'ocean-yacht-melancholy': {
        name: "🌊du thuyền",
        html: `
            <div class="bg-ocean-yacht-melancholy">
                <div class="ocean-moon"></div>
                <div class="ocean-waves"></div>
                
                <!-- Đom đóm siêu lung linh -->
                <div class="fireflies"></div>
                
                <div class="yacht-deck">
                    <div class="deck-table"></div>
                    <div class="candle">🕯️</div>
                    
                    <div class="friends-group">
                        <div class="friend-figure f1"></div>
                        <div class="friend-figure f2"></div>
                        <div class="friend-figure f3"></div>
                        <div class="guitar-singer"></div>
                        <div class="friend-figure f4"></div>
                        <div class="friend-figure f5"></div>
                    </div>
                    
                    <div class="yacht-lantern lantern1"></div>
                    <div class="yacht-lantern lantern2"></div>
                </div>
            </div>`
    },
    'kamui-dimension': {
        name: "🌀 silly universe",
        html: `
            <div class="bg-kamui-dimension">
                <div class="kamui-dust"></div>

                <div class="kamui-tunnel"></div>
                <div class="kamui-rift"></div>
                <div class="kamui-core"></div>
                <div class="kamui-fracture"></div>

                <div class="kamui-ripple"></div>
                <div class="kamui-ripple r2"></div>
                <div class="kamui-ripple r3"></div>

                <div class="kamui-shard ks1"></div>
                <div class="kamui-shard ks2"></div>
                <div class="kamui-shard ks3"></div>
                <div class="kamui-shard ks4"></div>
                <div class="kamui-shard ks5"></div>
                <div class="kamui-shard ks6"></div>

                <div class="kamui-kakashi">
                    <div class="kk-hair"></div>
                    <div class="kk-headband"></div>
                    <div class="kk-mask"></div>
                    <div class="kk-body"></div>
                    <div class="kk-raikiri"></div>
                </div>

                <div class="kamui-obito">
                    <div class="ko-mask"></div>
                    <div class="ko-body"></div>
                    <div class="ko-spiral"></div>
                    <div class="ko-orb orb1"></div>
                    <div class="ko-orb orb2"></div>
                    <div class="ko-orb orb3"></div>
                </div>

                <div class="kamui-floor"></div>
            </div>`
    },
    'neon-street-escape': {
        name: "🚗 Neon Street Escape",
        html: `
        <div class="bg-neon-rush">
            <div class="nr-phase nr-intro">
                <div class="nr-zoom">
                    <div class="nr-intro-scene">
                        <div class="nr-intro-city"></div>
                        <div class="nr-buildings"></div>
                        <div class="nr-road"></div>

                        <div class="nr-ice-stand">
                            <div class="nr-ice-table"></div>
                            <div class="nr-ice-cone"></div>
                            <div class="nr-ice-scoop"></div>
                            <div class="nr-ice-splash"></div>
                        </div>

                        <div class="nr-flyby-car">
                            <div class="nr-flyby-lights"></div>
                            <div class="nr-flyby-body"></div>
                            <div class="nr-flyby-window"></div>
                            <div class="nr-flyby-wheel w1"></div>
                            <div class="nr-flyby-wheel w2"></div>
                        </div>

                        <div style="position:absolute; left:8%; bottom:29%; transform:scale(.82);">
                            <div class="heist-sasuke-wrap" style="animation:none;">
                                <div class="sasuke-ems-container">
                                    <div class="susanoo-aura"></div>
                                    <div class="susanoo-ribs"></div>
                                    <div class="kagutsuchi-arrow"></div>
                                    <div class="ems-sparks">
                                        <i class="es1"></i><i class="es2"></i><i class="es3"></i><i class="es4"></i>
                                    </div>
                                    <div class="sasuke-ems-core">
                                        <div class="ems-eye"></div>
                                        S
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style="position:absolute; left:17%; bottom:30%; transform:scale(.82);">
                            <div class="heist-sakura-wrap" style="animation:none;">
                                <div class="sakura-byakugou-container">
                                    <div class="sakura-byo-aura"></div>
                                    <div class="sakura-seal">✦</div>
                                    <div class="sakura-hair"></div>
                                    <div class="sakura-core">
                                        <div class="sakura-fist"></div>
                                        <div class="sakura-particles">
                                            <span class="sp1"></span>
                                            <span class="sp2"></span>
                                            <span class="sp3"></span>
                                            <span class="sp4"></span>
                                        </div>
                                        <span style="position:relative; z-index:7;">S</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="nr-phase nr-carview">
                <div class="nr-window-slice">
                    <div class="nr-window-glass"></div>
                    <div class="nr-city-scroll"></div>
                    <div class="nr-window-streaks"></div>

                    <div class="nr-car-shell">
                        <div class="nr-car-glow"></div>
                        <div class="nr-car-body"></div>
                        <div class="nr-car-roof"></div>
                        <div class="nr-car-window"></div>
                        <div class="nr-headlight l"></div>
                        <div class="nr-headlight r"></div>
                        <div class="nr-wheel w1"></div>
                        <div class="nr-wheel w2"></div>

                        <div class="nr-interior">
                            <div class="nr-seat left">
                                <div class="kaito-kid-container">
                                    <div class="kid-moonlight"></div>
                                    <div class="kid-cape"></div>
                                    <div class="kid-cards">
                                        <div class="k-card spades">♠</div>
                                        <div class="k-card hearts">♥</div>
                                        <div class="k-card diamonds">♦</div>
                                        <div class="k-card clubs">♣</div>
                                    </div>
                                    <div class="kid-core">
                                        <div class="kid-monocle"></div>
                                        <span class="kid-letter">K</span>
                                    </div>
                                </div>
                            </div>

                            <div class="nr-seat right">
                                <div class="conan-mythic-container">
                                    <div class="conan-logic-radar"></div>
                                    <div class="conan-laser-sight"></div>
                                    <div class="conan-soccer-ball">
                                        <div class="conan-ball-sparks"></div>
                                    </div>
                                    <div class="conan-truth-text">TRUTH</div>
                                    <div class="conan-core">
                                        <div class="conan-glasses"></div>
                                        <div class="conan-bowtie"></div>
                                        <span style="margin-top:-5px; font-size:14px;">C</span>
                                    </div>
                                </div>
                            </div>

                            <div class="nr-dash"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="nr-phase nr-sky-chase">
                <div class="nr-sky-lane"></div>
                <div class="nr-eagle-pack">
                    <div class="nr-eagle">
                        <div class="nr-wing left"></div>
                        <div class="nr-wing right"></div>
                        <div class="nr-eagle-body"></div>
                        <div class="nr-eagle-head"></div>
                        <div class="nr-beak"></div>
                        <div class="nr-eagle-tail"></div>

                        <div class="nr-riders">
                            <div class="nr-rider">
                                <div class="sasuke-ems-container" style="transform:scale(.9);">
                                    <div class="susanoo-aura"></div>
                                    <div class="susanoo-ribs"></div>
                                    <div class="kagutsuchi-arrow"></div>
                                    <div class="ems-sparks">
                                        <i class="es1"></i><i class="es2"></i><i class="es3"></i><i class="es4"></i>
                                    </div>
                                    <div class="sasuke-ems-core">
                                        <div class="ems-eye"></div>
                                        S
                                    </div>
                                </div>
                            </div>

                            <div class="nr-rider">
                                <div class="sakura-byakugou-container" style="transform:scale(.9);">
                                    <div class="sakura-byo-aura"></div>
                                    <div class="sakura-seal">✦</div>
                                    <div class="sakura-hair"></div>
                                    <div class="sakura-core">
                                        <div class="sakura-fist"></div>
                                        <div class="sakura-particles">
                                            <span class="sp1"></span>
                                            <span class="sp2"></span>
                                            <span class="sp3"></span>
                                            <span class="sp4"></span>
                                        </div>
                                        <span style="position:relative; z-index:7;">S</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
    },
};

// ... (Các hàm openBgModal, changeBg, initBackground giữ nguyên như file cũ của bạn) ...

// Render danh sách trong Modal
function openBgModal() {
    const list = document.getElementById('bg-list');
    list.innerHTML = "";

    for (let id in bgData) {
        const isActive = (currentBg === id) ? "active" : "";
        const statusText = (currentBg === id) ? "Đang trang bị" : "Nhấn để đổi";
        const statusColor = (currentBg === id) ? "#ffca28" : "#aaa";

        list.innerHTML += `
            <div class="bg-card ${isActive}" onclick="changeBg('${id}')">
                <div style="font-size: 16px; margin-bottom: 8px;">${bgData[id].name}</div>
                <div style="font-size: 10px; color: ${statusColor}; font-weight: normal;">${statusText}</div>
            </div>`;
    }
    document.getElementById('modal-bg').style.display = 'flex';
}

// Logic đổi nền
function changeBg(bgId) {
    if (!bgData[bgId]) return;

    currentBg = bgId;
    localStorage.setItem('selectedBg', bgId);

    const container = document.getElementById('dynamic-bg-container');

    if (bgId === 'default') {
        container.innerHTML = '';
        document.body.style.backgroundColor = '#121212';
    } else {
        document.body.style.backgroundColor = 'transparent';
        container.innerHTML = bgData[bgId].html;
    }

    openBgModal(); // Load lại modal để hiện viền vàng "Đang trang bị"
}

// Chạy nền đã lưu khi vừa vào game
function initBackground() {
    if (currentBg !== 'default' && bgData[currentBg]) {
        document.body.style.backgroundColor = 'transparent';
        document.getElementById('dynamic-bg-container').innerHTML = bgData[currentBg].html;
    }
}
initBackground();
// Hàm mở Modal Zoom
function openZoomModal() {
    document.getElementById('modal-zoom').style.display = 'flex';
}

// Hàm thực hiện thu phóng UI
function applyUiZoom(val) {
    const scale = val / 100; // Chuyển từ % sang hệ số (ví dụ 92% -> 0.92)

    // Cập nhật số hiển thị trong modal
    document.getElementById('ui-zoom-label').innerText = val + "%";

    // Gán giá trị vào biến CSS --ui-scale
    document.documentElement.style.setProperty('--ui-scale', scale);

    // Lưu vào máy để lần sau load game không bị mất
    localStorage.setItem('ui-zoom-level', val);
}

// Tự động load lại tỷ lệ đã lưu khi vừa vào game
window.addEventListener('DOMContentLoaded', () => {
    const savedZoom = localStorage.getItem('ui-zoom-level');
    if (savedZoom) {
        applyUiZoom(savedZoom);
        const slider = document.getElementById('ui-zoom-slider');
        if (slider) slider.value = savedZoom;
    }
});
// ========================================================
// HỆ THỐNG MÁY BAY CHỞ BĂNG RÔN
// ========================================================

// Danh sách các câu thông báo bạn muốn bay ngang qua
const bannerMessages = [
    "🔥không nên bật chế độ tối trên web của trình duyệt,tránh hỏng hình ảnh nhé!!",
    "💎 X10 GACHA ĐỂ TÌM ĐỒNG ĐỘI NGAY!",
    "🏆các nhân vật có liên kết với nhau đôi khi sẽ kích hoạt thứ gì đó đặc biệt",
    "✨dev: KHANG LE",
    "🔮 GHÉ TIỆM ĐÁ QUIRK ĐỂ TĂNG SỨC MẠNH ",
    "⚡ DON'T GIVE UP! TRY AGAIN!",
    "🎁 1 huyền thoại nhỏ đang chờ bạn ở rank quán quân đó nha",
    "✨bạn có thể đổi các ảnh nền khác nhau trong cài đặt của game đó!",
];

function spawnAirplane() {
    const flightZone = document.getElementById('ambient-flight-zone');
    if (!flightZone) return;

    // 1. Tạo wrapper cho cụm máy bay + băng rôn
    const flightWrapper = document.createElement('div');
    flightWrapper.className = 'flight-wrapper';

    // 2. Random style (1 đến 5)
    const styleId = Math.floor(Math.random() * 6) + 1;
    flightWrapper.classList.add(`plane-style-${styleId}`);

    // 3. Random vị trí xuất hiện theo trục Y (từ 5% đến 35% chiều cao màn hình từ trên xuống)
    const randomY = Math.floor(Math.random() * 30) + 5;
    flightWrapper.style.top = `${randomY}vh`;

    // 4. Random tốc độ bay (từ 12s đến 18s cho cảm giác medium/chậm rãi)
    const duration = Math.floor(Math.random() * 7) + 20;
    flightWrapper.style.animationDuration = `${duration}s, 3s`; // Áp dụng cho cả fly-across và plane-bob

    // 5. Random câu text
    const randomText = bannerMessages[Math.floor(Math.random() * bannerMessages.length)];

    // 6. Lắp ráp DOM (Đảo ngược cấu trúc để bay từ Phải sang Trái: Đầu máy bay bên trái, cờ bên phải)
    flightWrapper.innerHTML = `
        <div class="plane-body">
            <div class="plane-glass"></div>
            <div class="plane-tail"></div>
        </div>
        <div class="tow-line"></div>
        <div class="plane-banner" style="background-color: inherit;">
            ${randomText}
        </div>
    `;

    // 7. Thêm vào màn hình
    flightZone.appendChild(flightWrapper);

    // 8. Tự động dọn rác (Remove DOM) khi bay xong
    setTimeout(() => {
        if (flightWrapper.parentNode) {
            flightWrapper.parentNode.removeChild(flightWrapper);
        }
    }, duration * 1000);

    // 9. Đặt lịch cho chuyến bay tiếp theo (Ngẫu nhiên 8s - 15s)
    const nextSpawnTime = Math.floor(Math.random() * 8000) + 20000;
    setTimeout(spawnAirplane, nextSpawnTime);
}

// Khởi động hệ thống khi game tải xong
window.addEventListener('DOMContentLoaded', () => {
    // Chuyến bay đầu tiên xuất hiện sau 3 giây vào game
    setTimeout(spawnAirplane, 3000);
});
