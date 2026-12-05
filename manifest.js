/* =====================================================================
   assets/manifest.js — NƠI DUY NHẤT KHAI BÁO ART / NHẠC / VIDEO
   Thêm file vào thư mục assets/ rồi khai báo 1 dòng ở đây là xong.
   Không cần sửa code game. Đường dẫn luôn là TƯƠNG ĐỐI (để chạy được
   khi mở trực tiếp file://, trên itch.io và trong APK).
   ===================================================================== */
window.GAME_ASSETS = {

  /* ---- NHÂN VẬT: thay hình CSS bằng PNG/WebP/GIF/WebM/MP4 ----------
     key = id nhân vật trong js/02-data-characters.js
     art   : đường dẫn file (đuôi .webm/.mp4 -> video; còn lại -> ảnh)
     size  : (tuỳ chọn) cạnh khung theo px, mặc định 48
     float : (tuỳ chọn) true = nhấp nhô nhẹ khi đứng yên
     Nhân vật KHÔNG khai báo ở đây vẫn dùng hình CSS cũ như bình thường.
     Nếu file lỗi/không tìm thấy, game tự quay về hình CSS cũ.        */
  characters: {
    // 'kazuya_uncommon': { art: 'assets/img/chars/kazuya.webp' },
    // 'okarun_dandadan': { art: 'assets/video/okarun.webm', size: 64 },
  },

  /* ---- KHÔNG GIAN / NỀN -------------------------------------------
     key = id nền có sẵn (vd 'infinity-castle') HOẶC id mới (cần 'name')
     image : ảnh nền tĩnh (webp/jpg/png/gif)
     video : video nền lặp (mp4/webm) — tự tắt tiếng, loop
     bgm   : id nhạc trong audio.bgm bên dưới (nhạc theo nền)          */
  backgrounds: {
    'vo-han-thanh-art': {
      name:  '⛩️ Vô Hạn Thành (Art)',
      image: 'assets/img/bg/infinity_castle.jpg',
      bgm:   'infinity'
    },
    'vo-han-thanh-at': {
      name:  '⛩️ Vô Hạn Thành (Animation)',
      video: 'assets/video/icfc.mp4',
      bgm:   'infinity'
    },
       'jojo': {
      name:  'Jojo season 1 ',
  image: 'assets/img/bg/images.jpg',
      bgm:   'JJS1'
    },
        'jonathan-theme': {
      name:  'jonathan',
      video: 'assets/video/jonathan-joestar.mp4',
      bgm:   'hnt'
    },
            'bluearchive1': {
      name:  'blue archive 1',
      video: 'assets/video/DINHHUY.mp4',
      bgm:   'usagi'
    },
                'nikke 1': {
      name:  'nikke1',
      video: 'assets/video/goddess-of-victory.1920x1080.mp4',
      bgm:   'nikke1'
    },
                    'nikke2(rapi)': {
      name:  'nikke2-rapi',
      video: 'assets/video/nikke-goddess-of-victory.1920x1080.mp4',
      bgm:   'rapi'
    },
    // thêm nền mới: copy cả khối trên, đổi id + đường dẫn, nhớ có dấu phẩy giữa các khối
  },

  /* ---- ÂM THANH ---------------------------------------------------- */
  audio: {
    defaultBgm: null,            // vd 'main' — phát khi nền không có bgm riêng
    bgm: {
      // main:   'assets/audio/bgm/main.mp3',
      infinity: 'assets/audio/bgm/infinity_castle.mp3',
      JJS1:'assets/audio/bgm/JOJO SONO CHINO SADAME.mp3',
      hnt:'assets/audio/bgm/Jonathan.mp3',
          usagi:'assets/audio/bgm/Usagi Flap.mp3',
      nikke1:'assets/audio/bgm/Good Day Commander [GODDESS OF VICTORY NIKKE OST].mp3',
      rapi:'assets/audio/bgm/Threads of Memory GODDESS OF VICTORY NIKKE OST.mp3',
      // castle: 'assets/audio/bgm/castle.mp3',
    },
    sfx: {
      // click: 'assets/audio/sfx/click.mp3',   // phát khi bấm mọi nút
      // roll:  'assets/audio/sfx/roll.mp3',
    }
  },

  /* ---- Tải trước (tuỳ chọn): file cần có ngay khi vào game ---------- */
  preload: []
};
