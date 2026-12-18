# Silly RNG — khung xương mới

Mở `index.html` trực tiếp (file://) là chạy. Không cần server, không cần cài gì.
Dùng thẻ `<script>` thường (không ES module) nên tương thích file://, itch.io và APK (Capacitor).

## Cấu trúc
```
index.html                khung HTML + thứ tự nạp file (THỨ TỰ QUAN TRỌNG, đừng đảo)
assets/manifest.js        ★ nơi khai báo art / nhạc / video
assets/img  gif  audio  video   thư mục chứa file
css/00-assets.css         khung hiển thị art
css/01..05                CSS nhân vật + giao diện + nền (cắt nguyên văn từ file gốc)
css/11..14                CSS của các hệ thống bổ sung
js/00-asset-manager.js    AssetManager (ảnh/GIF/video, preload, fallback)
js/00b-audio-manager.js   GameAudio (BGM, SFX, âm lượng, mở khóa chạm đầu tiên)
js/01-state-config.js     biến trạng thái, cutscene, UI scale
js/02-data-characters.js  mảng `rarities` (223 nhân vật)
js/02b-character-art.js   áp art từ manifest lên nhân vật
js/03-gacha-economy.js    save, level, evolve, roll, quirk, dex
js/04-battle-engine.js    CombatLog + start3v3Battle (hàm ~18.000 dòng, chưa chia nhỏ)
js/05-battle-render.js    renderBattle, synergy, thuốc, team
js/06-backgrounds-ui.js   bgData, đổi nền, zoom UI
js/07-asset-hooks.js      móc ảnh/video/nhạc vào nền, nút click, nút Âm thanh
js/08..15                 các hệ thống "vá" chồng lên (server ảo, UI v2/v3, quà, Limit Break, Danh Dự, VX)
```
Các file 08–15 GHI ĐÈ một số hàm của 01–06 (giữ nguyên như bản gốc). Đừng đổi thứ tự.

## Thêm art cho nhân vật
1. Bỏ file vào `assets/img/chars/` (PNG/WebP/GIF) hoặc `assets/video/` (WebM/MP4).
2. Thêm 1 dòng trong `assets/manifest.js`:
   `characters: { 'kazuya_uncommon': { art: 'assets/img/chars/kazuya.webp', size: 64, float: true } }`
3. Xong. Mọi màn hình (gacha, bộ sưu tập, đội hình, trận đấu...) tự dùng art mới.
   File lỗi/thiếu -> tự quay lại hình CSS cũ. Nhân vật không khai báo -> giữ nguyên.
   Lưu ý: hiệu ứng skill bằng CSS của nhân vật đó sẽ không chạy trên ảnh tĩnh (cần làm hiệu ứng riêng sau).

## Thêm nền / video / nhạc
```
backgrounds: { 'forest': { name:'🌲 Rừng Sâu', image:'assets/img/bg/forest.webp', bgm:'main' } },
audio: { defaultBgm:'main', bgm:{ main:'assets/audio/bgm/main.mp3' }, sfx:{ click:'assets/audio/sfx/click.mp3' } }
```
Nền có `video:` thì tự lặp, tắt tiếng. Nút "🔊 ÂM THANH" nằm trong ⚙️ Cài đặt.
Trình duyệt chỉ cho phát nhạc sau lần chạm đầu tiên — code đã tự xử lý.

## Định dạng khuyến nghị (cho mobile/APK)
- Ảnh: WebP (trong suốt, nhẹ hơn PNG 60–80%). Nhân vật ~256–512 px là đủ.
- Động: WebM/MP4 thay GIF (GIF rất nặng RAM). Nếu cần trong suốt: WebM VP9 alpha hoặc WebP động.
- Nhạc: MP3 96–128 kbps. SFX: ngắn, < 100 KB.

## Đưa lên itch.io
Nén **nội dung** thư mục (index.html phải nằm ở gốc file zip, không nằm trong thư mục con) -> upload, chọn "This file will be played in the browser".
Kiểm tra giới hạn số file/dung lượng hiện hành của itch.io trước khi upload.

## Việc tiếp theo (lộ trình)
- Save v2 (gom key localStorage thành 1 object có version + xuất/nhập file).
- Đóng gói APK bằng Capacitor.
- Chia nhỏ `04-battle-engine.js` và tối ưu animation cho máy yếu.

## Giao diện Lobby mới (kiểu NIKKE) + xoay màn hình
- `css/20-nikke-ui.css` + `js/20-nikke-ui.js` (nạp CUỐI index.html). Giao diện cũ vẫn nằm trong DOM (ẩn) nên mọi hệ thống cũ chạy như trước.
- Nút "Xoay" ở cột phải (hoặc ⚙️ Cài đặt) đổi vòng: **Tự động → Ngang → Dọc**.
  - Ngang trên điện thoại đang cầm dọc: thử khóa xoay thật (Fullscreen API), nếu trình duyệt không cho thì tự xoay giao diện 90° bằng CSS.
  - Dọc trên màn hình ngang (PC/BlueStacks): hiện khung điện thoại ở giữa.
- Muốn đổi bố cục: sửa `.nk-port` (dọc) / `.nk-land` (ngang) trong file CSS. Mọi kích thước dùng đơn vị em.

### Bản cập nhật 2
- Ô **Limit Break** riêng (dưới trái, hiển thị số sao). Chip ★ trên thanh trên vẫn mở được.
- Sửa lỗi nền đã chọn bị che (body có nền đặc) → nền động hiện lại ở cả dọc và ngang.
- Nút 👁 cạnh ⚙️ chỉnh độ mờ UI: 100% → 70% → 40% → 15%; còn thanh trượt 10–100% trong Cài đặt. Nút 👁 luôn hiện rõ để bật lại. Giá trị được lưu.


## Bản cập nhật 3 — Trận đấu · Bộ sưu tập · Top 3 · Cơ chế (concept NIKKE)
Thêm 3 file, nạp SAU CÙNG trong index.html. KHÔNG sửa engine `04-battle-engine.js`.
- `css/21-nikke-game.css`, `js/21-nikke-battle.js`, `js/22-nikke-collection.js`

**Trận PvE / Rank** (`21-nikke-battle.js`) — móc vào `start3v3Battle`, `renderBattle`, `updateBattleUI`, `alert`:
- Màn **Triển khai** trước trận: xem đội hình, chọn độ khó, so sức mạnh hiệu dụng √(ATK×HP) hai bên, xem hợp lực đang kích hoạt.
- **HUD** mới: đồng hồ, số địch còn lại, thanh HP tổng hai phe, tag BOSS/affix, cảnh báo máu thấp.
- **Màn Kết quả** thay cho `alert()`: thống kê, thưởng chi tiết, tình trạng đội.
- Cơ chế mới (chỉnh số ở đầu file, mảng `DIFFS`, `AFFIX`, `TIER_FLOORS`):
  - Độ khó PvE: Dễ / Thường / Khó (mở ở Lv5) / Ác Mộng (mở ở Lv10) — nhân HP/ATK quái và vàng thưởng; Khó/Ác Mộng thêm lượt rơi Ngôi Sao Bạc Mệnh.
  - Affix quái: Giáp Dày (HP+40%), Cuồng Nộ (ATK+30%), Tái Sinh (hồi 1,2% HP/giây). Rank càng cao càng nhiều affix.
  - Bảo hộ bậc: đứng đúng mốc bậc (9/18/27/37/52 sao) thì thua không rớt sao.
  - Thắng đầu ngày +50% vàng (theo giờ VN); chuỗi thắng PvE +5%/trận (tối đa +25%).
- Trận Guild War / PvP ảo đi thẳng qua engine cũ, không bị ảnh hưởng.

**Bộ sưu tập / Top 3** (`22-nikke-collection.js`):
- Dex: vòng tiến độ, lọc theo độ hiếm, sắp xếp (độ hiếm / lực chiến / tên), nhãn độ hiếm + ATK/HP trên thẻ. Logic cũ (`showPassive`, tiến hóa, bộ lọc 14-ui-v3) giữ nguyên.
- Top 3: bục vinh quang + hạng 4–8, nút "Xếp vào đội hình". Cùng công thức lực chiến cũ.
- Lưu ý: `openDex()` là màn chọn (Nhân vật / Quà tặng); dex thật mở qua `giftChooseDex('characters')` nên hook nằm ở đó.
- Lưu ý: HTML `content` của một số nhân vật thiếu thẻ đóng, luôn bọc qua `safe()` trước khi chèn vào khung mới.


## Bản cập nhật 4 — Combat v2 + Gacha v2 (v1.1.0)
Thêm `js/31-combat-v2.js`, `css/31-combat-v2.css`, `js/32-gacha-v2.js`, `css/32-gacha-v2.css` (nạp cuối index.html). Engine chỉ thêm 3 dòng móc `CombatV2.*`; `05` vá thiếu `.shield-val`.

**Chiến đấu (PvE & Rank; Guild PvP giữ nguyên)**
- Mỗi tướng tự có **Hệ** (🔥🌿⚡💧✨🌑, vòng khắc chế ×1,25/×0,8) và **Vai trò** (Xung Kích / Sát Thủ / Hộ Vệ / Hỗ Trợ) suy từ chỉ số + mô tả passive.
- **Năng lượng + Tuyệt kỹ bấm tay** (nút dưới sân đấu hoặc phím 1–5), chí mạng, số sát thương nổi.
- **Boss nạp chiêu** mỗi 10s, cảnh báo 3s trước (Hộ Vệ giảm 50% sát thương).
- PvE chọn chế độ trong màn Triển khai: **Chiến Dịch** (3 sóng, Boss cuối, chọn 1/3 **Di Vật** sau mỗi sóng) hoặc **Tháp Vô Tận** (leo tầng, Boss mỗi 5 tầng, kỷ lục lưu `cv2-best`).
- Chỉnh số: đầu `31-combat-v2.js` (RELICS, ROLE, công thức sóng/tầng trong `makeWave`, `waveGold`).

**Gacha**: hạng hiển thị theo xác suất từng tướng; KHÔNG có pity (tỉ lệ gốc thuần); màn orb → lật bài; Bỏ qua; quay tiếp ngay.


### Bản 1.2.0
- Gỡ hẳn pity; `doRoll` (03) trở về bản gốc.
- **AUTO ⚡ Tuyệt kỹ** (nút trong trận, hoặc phím A): chỉ tung khi đáng giá (Xung Kích khi ≥2 địch/Boss, Sát Thủ khi có mục tiêu đáng săn, Hộ Vệ trước đòn Boss hoặc khi đội yếu, Hỗ Trợ khi có người thấp máu); ôm quá 8 giây thì tung để khỏi phí năng lượng. Trạng thái được lưu.
- **AUTO 🎁 Chọn Di Vật**: chấm điểm từng Di Vật theo vai trò đội hình, % máu, Boss đang/sắp tới, độ chồng lặp; hiện lý do rồi tự chọn sau ~1 giây; có thể đổi lại bằng Xúc Xắc nếu bộ quá yếu. Bật/tắt được ngay trong màn chọn. Chỉnh trọng số ở `scoreRelic` trong `31-combat-v2.js`.
- Di Vật: 15 → 33 loại (thêm phản đòn, độc, đao phủ, dấu ấn, giáp đá, cộng hưởng hệ, xúc xắc đổi lại, hòm mở rộng, hiến tế, tuyệt kỹ kép...).
