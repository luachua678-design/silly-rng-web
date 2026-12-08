/* =====================================================================
   SILLY RNG — Bách Khoa Toàn Thư. Không đổi logic game. Nạp CUỐI CÙNG (sau 26-firebase-cloud.js).
   - Mở từ: ⚙️ Cài đặt → "📖 BÁCH KHOA TOÀN THƯ" và nút "Bách khoa" ở thanh bên phải sảnh.
   - Mở bằng code: openWiki()  hoặc  openWiki('fix')  (id mục: start, gacha, team, battle, quirk, lb, honor,
     gift, daily, social, settings, fix)
   - Bảng độ hiếm + shop Danh Dự Vàng tự đọc từ game. Các số còn lại gõ tay trong WIKI_DATA bên dưới:
     đổi rate/giá trong game thì sửa lại đúng dòng tương ứng ở đây.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); }
  function table(head, rows) {
    return '<table><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }

  /* ---------- Bảng động: đọc trực tiếp từ game ---------- */
  function rarityTable() {
    var R = (typeof rarities !== 'undefined' && rarities) ? rarities : [];
    var meta = { c_uncommon: ['Uncommon', '#43d17a'], c_rare: ['Rare', '#55a9ff'], c_epic: ['Epic', '#b36bff'], c_legendary: ['Legendary', '#ffd34d'], c_mythic: ['Mythic', '#ff465d'], c_exclusive: ['Exclusive', '#ff8af2'] };
    var g = {}, tot = 0;
    R.forEach(function (r) {
      var o = g[r.class] || (g[r.class] = { n: 0, it: 0, w: 0 });
      if (r.type === 'item') o.it++; else o.n++;
      if (!r.exclusive) { var w = +r.chance || 0; o.w += w; tot += w; }
    });
    var rows = Object.keys(meta).filter(function (k) { return g[k]; }).map(function (k) {
      var o = g[k], pct = k === 'c_exclusive' ? 'Chỉ đổi Danh Dự Vàng' : (tot ? (o.w / tot * 100).toFixed(2) + '%' : '—');
      return ['<b style="color:' + meta[k][1] + '">' + meta[k][0] + '</b>', o.n + (o.it ? ' + ' + o.it + ' vật phẩm' : ''), pct];
    });
    return rows.length ? table(['Độ hiếm', 'Số lượng', 'Tỉ lệ mỗi lượt roll'], rows) : '<p>Chưa đọc được dữ liệu nhân vật.</p>';
  }
  function honorTable() {
    var S = window.HONOR_SHOP || [], R = (typeof rarities !== 'undefined' && rarities) ? rarities : [];
    var rows = S.map(function (it) {
      var c = R.filter(function (x) { return x.id === it.char; })[0];
      return [c ? esc(c.name) : '<i>Sắp ra mắt</i>', Number(it.price).toLocaleString('vi-VN') + ' DDV', 'Tối đa ' + (it.limit || 1) + ' lần'];
    });
    return rows.length ? table(['Nhân vật độc quyền', 'Giá', 'Giới hạn đổi'], rows) : '';
  }

  /* =====================================================================
     NỘI DUNG — sửa/thêm mục ở đây. a: chuỗi HTML hoặc hàm trả về HTML.
     ===================================================================== */
  var WIKI_DATA = [
    { id: 'start', icon: '🚀', title: 'Bắt đầu', items: [
      { q: 'Silly RNG là game gì?', a: '<p>Game <b>gacha + auto-battle</b>: quay nhân vật bằng vàng, xếp đội hình tối đa 5 tướng rồi cho tự đánh quái (PVE) hoặc leo bảng xếp hạng (Rank).</p><p>Vòng chơi cơ bản: <b>Gacha → Đội hình → PVE/Rank → nhận vàng, EXP, Sao, Danh Dự → mạnh hơn → quay tiếp.</b></p>' },
      { q: 'Các nút chính ở sảnh', a: '<ul><li><b>PVE</b> – tiêu diệt quái, kiếm vàng/EXP.</li><li><b>Đấu Rank</b> – leo bậc, mở nhân vật độc quyền.</li><li><b>Đội hình / Sưu tập</b> – ở thanh dưới.</li><li><b>Cửa hàng</b> (thuốc buff), <b>Limit Break</b>, <b>Đá Quirk</b> ở khối bên trái dưới.</li><li>Thanh bên phải: Bạn bè, Hội quán, Nhiệm vụ, Quà ngày, Xoay màn hình, Bách khoa.</li><li>Trên cùng: vàng, ⭐ Sao Limit Break, 👑 Danh Dự Vàng, đồng hồ giờ Việt Nam, ⚙️ Cài đặt.</li></ul>' },
      { q: 'Dữ liệu được lưu ở đâu?', a: '<p>Mặc định lưu <b>ngay trong trình duyệt</b> của bạn. Xóa dữ liệu trình duyệt/đổi máy sẽ mất tiến trình.</p><div class="wk-note">Muốn giữ an toàn: vào <b>Hồ sơ</b> và dùng <b>Đăng nhập + Cloud Save</b>.</div>' },
      { q: 'Lên cấp & mở ô đội hình', a: '<ul><li>Cần <b>cấp × 200 EXP</b> để lên cấp kế tiếp.</li><li>Thắng trận nhận <b>50 + 10 × số quái</b> EXP.</li><li><b>Cấp 1:</b> 3 ô · <b>Cấp 5:</b> mở ô thứ 4 · <b>Cấp 10:</b> mở ô thứ 5.</li></ul>' }
    ] },
    { id: 'gacha', icon: '🎰', title: 'Gacha', items: [
      { q: 'Chi phí & tỉ lệ roll', a: function () { return '<ul><li><b>Roll x1:</b> 36G · <b>Roll x10:</b> 350G.</li><li>Nhân vật <b>Exclusive</b> không thể quay, chỉ đổi bằng Danh Dự Vàng.</li></ul>' + rarityTable() + '<div class="wk-note">Bảng này tự đọc từ dữ liệu game nên luôn khớp với rate hiện tại. Mythic gồm cả vật phẩm đặc biệt dùng cho tiến hóa/mở khóa.</div>'; } },
      { q: 'Trùng nhân vật thì sao?', a: '<p>Quay trúng nhân vật đã có sẽ tính là <b>trùng (dupe)</b>: mỗi lần trùng cộng <b>+1% chỉ số</b> cho nhân vật đó. Hào cảm Lv.20 cũng tặng 1 bản thiết kế tính như 1 lần trùng.</p>' },
      { q: 'Banner Nhân vật và Banner Quà', a: '<p>Khi mở Gacha, bạn chọn <b>Gacha nhân vật</b> hoặc <b>Banner Hào Cảm</b> (quay quà để tăng tình thân). Xem thêm mục <b>Hào cảm & Quà</b>.</p>' },
      { q: 'Cutscene quay thưởng', a: '<p>Bật/tắt bằng nút <b>🎬 CUTSCENE</b> trong Cài đặt. Roll x1 chiếu cảnh vòng sao, roll x10 chiếu cảnh rìu. Tắt cutscene để quay nhanh và đỡ lag.</p>' },
      { q: 'Thuốc May Mắn', a: '<p>Giá <b>90G</b>, kéo dài <b>20 phút</b>, tác động lên hệ số may mắn của bước roll gacha. Xem thêm mục Cửa hàng ở phần Chiến đấu.</p>' }
    ] },
    { id: 'team', icon: '📜', title: 'Sưu tập & Đội hình', items: [
      { q: 'Bộ Sưu Tập', a: '<p>Hiển thị toàn bộ nhân vật, tiến độ thu thập, ô tìm kiếm và bộ lọc <b>Tất cả / Đã có / Chưa có / Tiến hóa được</b>. Chạm vào nhân vật để xem <b>kỹ năng, nội tại</b> và nút tiến hóa (nếu đủ điều kiện).</p>' },
      { q: 'Tiến hóa nhân vật', a: '<p>Một số nhân vật có thể <b>tiến hóa/thức tỉnh</b> thành dạng mạnh hơn khi đạt điều kiện riêng, ví dụ chuỗi thắng Rank, số trận thắng PVE, số bản trùng hoặc vật phẩm đặc biệt. Khi đủ điều kiện, nút tiến hóa hiện trong bảng thông tin của nhân vật trong Bộ Sưu Tập.</p>' },
      { q: 'Quản lý đội hình', a: '<ul><li>Bấm tướng trong đội để <b>tháo</b>, bấm tướng bên dưới để <b>thêm</b>.</li><li><b>🤖 Tự động xếp đội</b> chọn đội mạnh nhất; <b>🔮 Tự trang bị đá</b> gắn đá Quirk tốt nhất.</li><li><b>Top 3 mạnh nhất</b> tính theo ATK + HP có cộng đá Quirk.</li></ul>' },
      { q: 'Hợp lực (Synergy)', a: '<p>Đưa đủ cặp/bộ nhân vật sau vào đội để nhận hiệu ứng riêng (hiển thị ở màn Triển khai trước trận):</p><ul><li>Taka × Rina: +20% ATK/HP</li><li>Justice Trinity (Wonder Woman, Batman, Superman): +15% ATK/HP</li><li>Tanjiro × Nezuko: Hợp lực Huyết Nhật</li><li>Huynh Đệ Uchiha: Hắc Viêm bạo phát & hồi phục</li><li>Eren × Mikasa: Tọa Độ bạo phát & khiên</li><li>Cặp Đôi Tối Cường (Geto + Gojo): Cực Chi Phiên Uzumaki</li><li>Conan × Kaito Kid, Obito × Kakashi (Kamui), Bakugo × Deku: hợp lực riêng</li></ul>' }
    ] },
    { id: 'battle', icon: '⚔️', title: 'PVE & Rank', items: [
      { q: 'PVE và độ khó', a: table(['Độ khó', 'Quái HP/ATK', 'Thưởng vàng', 'Quái có affix', 'Mở khóa'], [['Dễ', '×0,8 / ×0,8', '×0,7', '0%', 'Cấp 1'], ['Thường', '×1 / ×1', '×1', '0%', 'Cấp 1'], ['Khó', '×1,5 / ×1,25', '×1,6', '45%', 'Cấp 5'], ['Ác Mộng', '×2,2 / ×1,6', '×2,5', '85%', 'Cấp 10']]) + '<p>Khó và Ác Mộng còn có thêm lượt rơi <b>Ngôi Sao</b> (Khó: 50%, Ác Mộng: chắc chắn).</p>' },
      { q: 'Affix của quái', a: '<ul><li><b>Giáp Dày:</b> HP +40%.</li><li><b>Cuồng Nộ:</b> ATK +30%.</li><li><b>Tái Sinh:</b> hồi 1,2% HP mỗi giây.</li></ul>' },
      { q: 'Đấu Rank & các bậc', a: table(['Bậc', 'Số sao'], [['Dũng Sĩ', '0–8'], ['Kỵ Sĩ', '9–17'], ['Tinh Anh', '18–26'], ['Quán Quân', '27–36'], ['Tiểu Bá Vương', '37–51'], ['Bá Vương', '52+']]) + '<ul><li><b>Thắng:</b> +1 sao (chuỗi thắng từ 3 trở lên: +2 sao) và vàng ×1,5.</li><li><b>Thua:</b> −1 sao, mất chuỗi thắng.</li><li><b>Bảo hộ bậc:</b> đứng đúng mốc bậc thì thua không rớt sao.</li><li>Đạt <b>27 sao (Quán Quân)</b> nhận võ sĩ độc quyền <b>RYU</b>.</li><li>Tỉ lệ quái có affix theo bậc: Dũng Sĩ 0% · Kỵ Sĩ 15% · Tinh Anh 30% · Quán Quân 45% · Bá Vương 60%.</li></ul>' },
      { q: 'Cửa hàng thuốc', a: '<ul><li>🧪 <b>Thuốc May Mắn</b> – 90G, 20 phút.</li><li>⚔️ <b>Thuốc Sát Thương</b> – 100G, 30 phút, <b>×2 sát thương</b>.</li></ul>' },
      { q: 'Combat Log', a: '<p>Bật <b>📜 COMBAT LOG</b> trong Cài đặt để xem nhật ký chi tiết từng đòn trong trận.</p>' }
    ] },
    { id: 'quirk', icon: '💎', title: 'Đá Quirk', items: [
      { q: 'Đá Quirk là gì?', a: '<p>Đá gắn vào nhân vật để cộng thêm % chỉ số. Mỗi nhân vật gắn <b>1 viên</b>; gắn viên mới thì viên cũ trở lại kho.</p><ul><li><b>Roll x1:</b> 150G · <b>Roll x10:</b> 1350G.</li><li>Loại đá: <b>Công 40%</b> · <b>HP 40%</b> · <b>Khiên 20%</b>.</li></ul>' + table(['Cấp', 'Tỉ lệ ra', 'Cộng thêm'], [['1', '60%', '+2%'], ['2', '35%', '+3,6%'], ['3', '5%', '+5%']]) + '<p>Khiên giảm sát thương nhận vào, có <b>trần giảm 72%</b> nên không thể bất tử.</p>' },
      { q: 'Tháo & bán đá', a: '<p>Dùng <b>🔓 THÁO ĐÁ</b> để lấy đá về kho, <b>🗑️ BÁN ĐÁ</b> để bật chế độ bán (chạm vào đá để bán).</p>' }
    ] },
    { id: 'lb', icon: '🌟', title: 'Limit Breaker', items: [
      { q: 'Limit Breaker hoạt động thế nào?', a: '<ul><li>Dùng <b>Ngôi Sao Bạc Mệnh</b> + vàng để “đập” thẻ, nâng chỉ số nhân vật, tối đa <b>mức +13</b>.</li><li>Mỗi mức có <b>tỉ lệ thành công</b> riêng, càng lên cao càng thấp (xem % ngay trong màn đập).</li><li>Thất bại: nếu không có khiên bảo hộ, thẻ có thể <b>tụt về mức thấp hơn</b>.</li><li><b>Khiên bảo hộ</b> (tốn thêm vàng, từ các mức cao) giúp giữ mức khi thất bại.</li><li>Thẻ đã đập có <b>aura</b>, bật/tắt bằng nút <b>✨ AURA THẺ</b> trong Cài đặt.</li></ul>' },
      { q: 'Kiếm Ngôi Sao ở đâu?', a: '<p>Mỗi trận <b>thắng PVE/Rank</b> có <b>32%</b> rơi 1 sao. Độ khó Khó/Ác Mộng có thêm lượt rơi.</p>' }
    ] },
    { id: 'honor', icon: '👑', title: 'Danh Dự Vàng', items: [
      { q: 'Cách kiếm Danh Dự Vàng', a: '<ul><li>Thắng <b>PVE/Rank</b>: <b>5%</b> rơi Rương Danh Dự Vàng.</li><li>Mỗi lượt <b>Gacha</b>: <b>20%</b> nhận rương tặng kèm.</li><li>Mỗi rương chứa <b>1–333</b> Danh Dự Vàng.</li></ul>' },
      { q: 'Shop Hoàng Gia (nhân vật độc quyền)', a: function () { return '<p>Chạm vào 👑 Danh Dự Vàng ở thanh trên để mở shop. Nhân vật độc quyền <b>chỉ đổi được ở đây, không thể quay</b>. Đổi lại khi đã có sẽ tính thêm 1 lần trùng.</p>' + honorTable(); } }
    ] },
    { id: 'gift', icon: '🎁', title: 'Hào cảm & Quà', items: [
      { q: 'Banner Hào Cảm', a: '<ul><li>Quay quà: <b>x1 = 50G</b>, <b>x10 = 400G</b>.</li><li>Tặng quà cho nhân vật để tăng <b>hào cảm</b>: mỗi cấp cần <b>500 EXP</b>, tối đa <b>Lv.20</b>.</li><li>Đạt Lv.20 nhận 1 <b>bản thiết kế</b>, tính như 1 lần trùng (+1% chỉ số).</li></ul>' + table(['Độ hiếm quà', 'EXP', 'Trọng số quay'], [['Uncommon', '10', '80'], ['Rare', '20', '65'], ['Legendary', '50', '32'], ['Mythical', '250', '10'], ['Rainbow', '500', '1']]) },
      { q: 'Nơi tặng quà', a: '<p>Nút <b>Tặng quà & Hào cảm</b> nằm ở khu vực Tiệm Đá Quirk (hoặc trong Gacha → Banner Hào Cảm).</p>' }
    ] },
    { id: 'daily', icon: '📋', title: 'Nhiệm vụ & Quà ngày', items: [
      { q: 'Quà đăng nhập hằng ngày', a: '<p>Chuỗi 7 ngày, bỏ lỡ 1 ngày thì chuỗi về 1: <b>60 · 80 · 100 · 120 · 150 · 200 · 400</b> vàng.</p>' },
      { q: 'Nhiệm vụ ngày', a: table(['Nhiệm vụ', 'Thưởng'], [['Roll 10 lần', '80G'], ['Roll 30 lần', '1000G'], ['Quay ra 1 nhân vật Mythic', '2000G'], ['Kiếm thêm 300 vàng', '100G']]) + '<p>Làm mới lúc <b>0h giờ Việt Nam</b>. Nhớ bấm nhận trong bảng Nhiệm vụ.</p>' }
    ] },
    { id: 'social', icon: '👥', title: 'Bạn bè, Hội & Cloud', items: [
      { q: 'Bạn bè & Server ảo', a: '<p>Danh sách có tab <b>Bạn · Mời · Tìm · Tin · BXH</b>. Server có nhiều <b>bot</b> online giả lập (kèm người chơi thật khi đăng nhập Cloud) để bạn kết bạn, nhắn tin, xem đội hình và <b>giao hữu 5v5</b>.</p>' },
      { q: 'Hội Quán', a: '<ul><li>Các tab: <b>Hội · Hội viên · Chiến trường · Trò chuyện</b>.</li><li><b>Kỹ năng hội:</b> cộng % vàng PVE, % thưởng Guild War, % lương.</li><li><b>Guild War BO5:</b> đấu đội 5 người, cấm/chọn tướng luân phiên.</li></ul>' },
      { q: 'Hồ sơ & Cloud Save', a: '<ul><li>Đổi tên người chơi trong <b>Hồ sơ</b>.</li><li>Đăng nhập bằng <b>Tên + Mật khẩu</b> (3–24 ký tự a-z, 0-9, _ hoặc -) hoặc <b>Google</b>.</li><li>Cloud Save giúp giữ tiến trình khi đổi máy hoặc xóa dữ liệu trình duyệt.</li></ul><div class="wk-note">Nếu Google bị chặn popup, hãy cho phép popup hoặc dùng Tên + Mật khẩu.</div>' }
    ] },
    { id: 'settings', icon: '⚙️', title: 'Cài đặt & Giao diện', items: [
      { q: 'Các nút trong Cài đặt', a: '<ul><li><b>Đổi nền:</b> chọn không gian (đổi cả hình nền và nhạc).</li><li><b>Tỉ lệ UI:</b> 30%–115%.</li><li><b>Độ mờ giao diện:</b> làm mờ HUD để ngắm nền.</li><li><b>Combat Log, Cutscene, Aura thẻ:</b> bật/tắt.</li><li><b>Hiệu năng:</b> Tự động → Cao → Thấp (xem mục Khắc phục).</li><li><b>Xoay màn hình:</b> Tự động / Ngang / Dọc.</li></ul>' },
      { q: 'Xóa dữ liệu game', a: '<div class="wk-warn">Nút <b>🔄 XÓA DỮ LIỆU GAME</b> xóa toàn bộ tiến trình trên máy này. Hãy chắc chắn đã Cloud Save trước khi dùng.</div>' }
    ] },
    { id: 'fix', icon: '🛠️', title: 'Khắc phục', open: true, items: [
      { q: '📱 Cách giảm lag trên mobile', a: '<ol><li><b>Mở trang web bằng chế độ máy tính</b> (menu trình duyệt → bật “Trang web cho máy tính / Desktop site”).</li><li><b>Không chơi bản APK</b>, hãy chơi trực tiếp bằng trình duyệt.</li><li><b>Bật Low Performance:</b> ⚙️ Cài đặt → bấm nút <b>⚡ HIỆU NĂNG</b> cho tới khi hiện <b>THẤP (MÁY YẾU)</b>.</li></ol><div class="wk-note">Chế độ Thấp chỉ giảm hiệu ứng hiển thị, không đổi chỉ số hay kết quả trận. Chế độ <b>Tự động</b> sẽ tự chuyển sang Thấp nếu máy tụt dưới ~24 FPS. Tắt thêm Cutscene sẽ nhẹ hơn nữa.</div>' },
      { q: '🎨 Cách fix lỗi đồ họa', a: '<ol><li>Vào cài đặt trình duyệt đang chơi và <b>tắt tính năng xem trang web ở chế độ tối</b> (tên thường gặp: “Chế độ tối cho trang web”, “Force Dark”, “Auto Dark Mode for Web Contents”).</li><li>Tải lại trang (hoặc đóng hẳn và mở lại) rồi vào game.</li></ol><div class="wk-note">Khi trình duyệt tự ép trang sang chế độ tối, màu sắc và hiệu ứng của nhân vật/nền có thể bị đảo hoặc hiển thị sai.</div>' },
      { q: '💾 Mất dữ liệu / muốn chuyển máy', a: '<p>Tiến trình mặc định lưu trong trình duyệt. Hãy đăng nhập và dùng <b>Cloud Save</b> trong Hồ sơ trước khi xóa dữ liệu trình duyệt hay đổi thiết bị.</p>' }
    ] }
  ];

  /* ---------- Giao diện ---------- */
  var cur = 'start', built = false, query = '';
  function build() {
    if (built) return;
    var m = D.createElement('div');
    m.id = 'modal-wiki'; m.className = 'modal';
    m.innerHTML = '<div class="modal-content wk-box">' +
      '<div class="wk-head"><h3>📖 BÁCH KHOA TOÀN THƯ</h3><button class="wk-x" type="button" aria-label="Đóng">✕</button></div>' +
      '<input id="wk-q" type="search" placeholder="🔍 Tìm: gacha, quirk, rank, lag..." autocomplete="off">' +
      '<div class="wk-tabs" id="wk-tabs"></div><div class="wk-body" id="wk-body"></div></div>';
    D.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) closeWiki(); });
    m.querySelector('.wk-x').addEventListener('click', closeWiki);
    $('wk-q').addEventListener('input', function (e) { query = e.target.value; render(); });
    $('wk-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('.wk-tab'); if (!b) return;
      cur = b.getAttribute('data-id'); query = ''; $('wk-q').value = ''; render(); $('wk-body').scrollTop = 0;
    });
    $('wk-body').addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (g) { cur = g.getAttribute('data-go'); render(); $('wk-body').scrollTop = 0; }
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.style.display === 'flex') closeWiki(); });
    built = true;
  }
  function itemHtml(it, open, from) {
    var a = typeof it.a === 'function' ? it.a() : it.a;
    return { html: '<details class="wk-it"' + (open ? ' open' : '') + '><summary><span>' + (from ? '<span class="wk-from">' + esc(from) + '</span><br>' : '') + esc(it.q) + '</span></summary><div class="wk-a">' + a + '</div></details>', text: norm(it.q + ' ' + strip(a)) };
  }
  function render() {
    $('wk-tabs').innerHTML = WIKI_DATA.map(function (s) {
      return '<button type="button" class="wk-tab' + (s.id === cur && !query ? ' on' : '') + '" data-id="' + s.id + '">' + s.icon + ' ' + esc(s.title) + '</button>';
    }).join('');
    var body = $('wk-body'), q = norm(query.trim()), out = '';
    if (q) {
      var words = q.split(/\s+/), n = 0;
      WIKI_DATA.forEach(function (s) {
        s.items.forEach(function (it) {
          var r = itemHtml(it, false, s.icon + ' ' + s.title);
          if (words.every(function (w) { return r.text.indexOf(w) >= 0; })) { out += r.html; n++; }
        });
      });
      body.innerHTML = out || '<div class="wk-empty">Không tìm thấy nội dung phù hợp.</div>';
      return;
    }
    var sec = WIKI_DATA.filter(function (s) { return s.id === cur; })[0] || WIKI_DATA[0];
    if (sec.id === 'start') out += '<div class="wk-tip"><span>Game lag hoặc lỗi hình ảnh trên điện thoại?</span><button type="button" data-go="fix">Xem cách sửa</button></div>';
    out += '<div class="wk-sec">' + sec.icon + ' ' + esc(sec.title) + '</div>';
    sec.items.forEach(function (it, i) { out += itemHtml(it, sec.open ? i < 2 : i === 0).html; });
    body.innerHTML = out;
  }
  function openWiki(id) {
    build();
    if (id && WIKI_DATA.some(function (s) { return s.id === id; })) cur = id;
    query = ''; $('wk-q').value = '';
    render();
    $('modal-wiki').style.display = 'flex';
    $('wk-body').scrollTop = 0;
  }
  function closeWiki() { var m = $('modal-wiki'); if (m) m.style.display = 'none'; }
  window.openWiki = openWiki; window.closeWiki = closeWiki; window.WIKI_DATA = WIKI_DATA;

  /* ---------- Gắn nút vào game ---------- */
  function inject() {
    var ref = D.querySelector('#modal-settings button[onclick*="openBgModal"]'), box = ref && ref.parentElement;
    if (box && !$('wk-set')) {
      var b = D.createElement('button'); b.id = 'wk-set'; b.className = 'action-btn';
      b.style.cssText = 'background:linear-gradient(135deg,#7c5cff,#2fb8ff);color:#fff;';
      b.textContent = '📖 BÁCH KHOA TOÀN THƯ';
      b.addEventListener('click', function () { if (typeof closeModal === 'function') closeModal('modal-settings'); openWiki(); });
      box.insertBefore(b, box.firstChild);
    }
    var rail = D.querySelector('.nk-rail');
    if (rail && !$('nk-b-wiki')) {
      var r = D.createElement('button'); r.id = 'nk-b-wiki'; r.className = 'nk-rb'; r.setAttribute('aria-label', 'Bách khoa');
      r.innerHTML = '<i class="wk-ic">📖</i><span>Bách khoa</span>';
      r.addEventListener('click', function () { openWiki(); });
      rail.appendChild(r);
    }
  }
  function init() { inject(); setTimeout(inject, 600); setTimeout(inject, 2500); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
