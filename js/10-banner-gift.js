
/* ===== HỆ THỐNG BANNER QUÀ TẶNG + HÀO CẢM ===== */
(() => {
  'use strict';

  const giftOriginalOpenGacha = window.openGachaModal;
  const giftOriginalOpenDex = window.openDex;
  const giftOriginalSave = window.save;

  const giftRarityMeta = {
    uncommon: { label: 'Uncommon', color: '#43d17a', exp: 10, weight: 80, cls: 'gift-uncommon' },
    rare:     { label: 'Rare', color: '#55a9ff', exp: 20, weight: 65, cls: 'gift-rare' },
    legendary:{ label: 'Legendary', color: '#ffd34d', exp: 50, weight: 32, cls: 'gift-legendary' },
    mythical: { label: 'Mythical', color: '#ff465d', exp: 250, weight: 10, cls: 'gift-mythical' },
    rainbow:  { label: 'Rainbow', color: '#ff8af2', exp: 500, weight: 1, cls: 'gift-rainbow' }
  };

  const giftCatalog = [
    // UNCOMMON: đồ ăn vặt và món nhỏ xinh
    ...[
      ['🍪','Bánh quy bơ'],['🍞','Bánh mì ngọt'],['🥨','Bánh pretzel'],['🍘','Bánh gạo'],['🍿','Bắp rang bơ'],
      ['🍬','Kẹo trái cây'],['🍭','Kẹo mút'],['🧁','Cupcake mini'],['🍩','Donut đường'],['🍫','Thanh chocolate'],
      ['🍎','Táo đỏ'],['🍌','Chuối chín'],['🍇','Chùm nho'],['🍓','Dâu tây'],['🥜','Đậu phộng rang'],
      ['🥛','Sữa tươi'],['🧃','Hộp nước trái cây'],['🍵','Trà ấm'],['🍙','Cơm nắm'],['🥟','Bánh gối']
    ].map((x,i)=>({id:`gift_u_${i}`,emoji:x[0],name:x[1],rarity:'uncommon'})),
    // RARE: món ngon / đồ uống được chuẩn bị tử tế hơn
    ...[
      ['🍰','Bánh kem dâu'],['🍮','Pudding caramel'],['🧋','Trà sữa trân châu'],['🍨','Kem vani'],['🥐','Croissant bơ'],
      ['🍜','Mì ramen'],['🍣','Sushi hộp'],['🍕','Pizza mini'],['🧇','Bánh waffle'],['🥞','Pancake mật ong'],
      ['🍯','Hũ mật ong'],['🍱','Bento đáng yêu'],['🥤','Soda trái cây'],['🍡','Dango ba màu'],['🫐','Việt quất ngọt']
    ].map((x,i)=>({id:`gift_r_${i}`,emoji:x[0],name:x[1],rarity:'rare'})),
    // LEGENDARY: quà tặng nổi bật
    ...[
      ['🎂','Bánh sinh nhật mini'],['💐','Bó hoa tươi'],['🧸','Gấu bông mềm'],['🎁','Hộp quà bí mật'],['🍓','Hộp dâu cao cấp'],
      ['🍫','Chocolate thủ công'],['💝','Hộp chocolate trái tim'],['🌹','Hoa hồng vàng'],['🎀','Hộp quà nơ vàng'],['🍰','Bánh mousse đặc biệt'],
      ['🪄','Móc khóa phép thuật'],['🕯️','Nến thơm'],['📚','Sách sưu tầm'],['🎧','Tai nghe mini'],['🪴','Chậu cây nhỏ']
    ].map((x,i)=>({id:`gift_l_${i}`,emoji:x[0],name:x[1],rarity:'legendary'})),
    // MYTHICAL: quà lãng mạn, hiệu ứng tim bay
    ...[
      ['❤️','Trái tim chocolate'],['💌','Thư tay bí mật'],['💘','Hộp quà Cupid'],['🌹','Bó hồng đỏ'],['💖','Charm trái tim phát sáng'],
      ['🧁','Cupcake tình yêu'],['💍','Nhẫn kỷ niệm'],['🧸','Gấu bông ôm tim'],['🎆','Hộp pháo hoa mini'],['🪽','Móc khóa đôi thiên thần']
    ].map((x,i)=>({id:`gift_m_${i}`,emoji:x[0],name:x[1],rarity:'mythical'})),
    // RAINBOW: quà cực hiếm, hiệu ứng lấp lánh 7 màu
    ...[
      ['🌈','Hộp quà Cầu Vồng'],['💎','Pha lê thất sắc'],['✨','Ngôi sao ước nguyện'],['🦄','Kỳ lân bảy sắc'],['🌟','Ngôi sao vĩnh cửu'],
      ['🎁','Hộp quà Thiên Hà'],['💖','Trái tim cầu vồng'],['👑','Vương miện pha lê']
    ].map((x,i)=>({id:`gift_rb_${i}`,emoji:x[0],name:x[1],rarity:'rainbow'}))
  ].map(g => ({...g, exp: giftRarityMeta[g.rarity].exp}));

  let giftInventory = readStorageObject('giftInventory', {});
  let giftAffection = readStorageObject('giftAffection', {});
  let characterBlueprints = readStorageObject('characterBlueprints', {});
  let giftRollBusy = false;
  let currentGiftDetailId = null;

  function readStorageObject(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value && typeof value === 'object' ? value : fallback;
    } catch (_) { return fallback; }
  }
  function saveGiftData() {
    localStorage.setItem('giftInventory', JSON.stringify(giftInventory));
    localStorage.setItem('giftAffection', JSON.stringify(giftAffection));
    localStorage.setItem('characterBlueprints', JSON.stringify(characterBlueprints));
    try { if (typeof giftOriginalSave === 'function') giftOriginalSave(); } catch (e) { console.warn('Không thể gọi save game:', e); }
  }
  function giftOwnedCharacters() {
    return (typeof rarities !== 'undefined' ? rarities : []).filter(c => unlockedIds.includes(c.id) && c.type !== 'item');
  }
  function getAffectionEntry(charId) {
    if (!giftAffection[charId]) giftAffection[charId] = { level: 1, exp: 0, blueprintClaimed: false };
    const entry = giftAffection[charId];
    entry.level = Math.max(1, Math.min(20, parseInt(entry.level, 10) || 1));
    entry.exp = Math.max(0, parseInt(entry.exp, 10) || 0);
    if (entry.level >= 20) entry.exp = 0;
    if (entry.level >= 20 && !entry.blueprintClaimed) claimBlueprint(charId, entry);
    return entry;
  }
  // Phôi nhân vật được tính như một bản sao nhận từ gacha, đồng thời vẫn lưu trong kho phôi.
  let blueprintDupeSynced = readStorageObject('blueprintDupeSynced', {});
  function syncBlueprintDupes() {
    for (const [charId, rawCount] of Object.entries(characterBlueprints)) {
      const total = Math.max(0, parseInt(rawCount, 10) || 0);
      const synced = Math.max(0, parseInt(blueprintDupeSynced[charId], 10) || 0);
      const pending = total - synced;
      if (pending > 0 && typeof dupeCounts !== 'undefined') {
        dupeCounts[charId] = (parseInt(dupeCounts[charId], 10) || 0) + pending;
        blueprintDupeSynced[charId] = total;
      }
    }
    localStorage.setItem('blueprintDupeSynced', JSON.stringify(blueprintDupeSynced));
    try { if (typeof giftOriginalSave === 'function') giftOriginalSave(); } catch (_) {}
  }
  function claimBlueprint(charId, entry) {
    if (entry.blueprintClaimed) return;
    characterBlueprints[charId] = (parseInt(characterBlueprints[charId], 10) || 0) + 1;
    entry.blueprintClaimed = true;
    syncBlueprintDupes();
  }
  function affGiftStats(charId) {
    const entry = getAffectionEntry(charId);
    return {
      atk: Math.max(0, entry.level - 1) * 10,
      hp: Math.max(0, entry.level - 1) * 25,
      shield: entry.level >= 10 ? entry.level - 9 : 0
    };
  }
  window.affGiftStats = affGiftStats;

  const style = document.createElement('style');
  style.textContent = `
    .gift-choice-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
    .gift-choice-btn{border:1px solid #444;border-radius:14px;background:linear-gradient(145deg,#242438,#11111b);color:#fff;padding:15px 10px;font-weight:800;cursor:pointer;min-height:95px;box-shadow:inset 0 0 20px #ffffff05;transition:transform .18s,border-color .18s}
    .gift-choice-btn:hover{transform:translateY(-2px);border-color:#ff7bba}
    .gift-choice-btn span{display:block;font-size:30px;margin-bottom:5px}
    .gift-toolbar{display:flex;gap:8px;margin:10px 0}
    .gift-toolbar .action-btn{flex:1;font-size:12px}
    .gift-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-height:50vh;overflow-y:auto;padding:3px}
    .gift-card{position:relative;isolation:isolate;min-width:0;border:1px solid #3b3b48;border-radius:12px;padding:9px 5px;background:#181821;color:#fff;cursor:pointer;overflow:hidden;transition:transform .15s,border-color .15s}
    .gift-card:active{transform:scale(.97)}
    .gift-card.locked{opacity:.45;filter:grayscale(.7);cursor:default}
    .gift-card .gift-icon{font-size:27px;line-height:1.3;position:relative;display:block;margin-bottom:4px}
    .gift-card .gift-card-name{font-size:10px;line-height:1.25;min-height:25px;overflow-wrap:anywhere}
    .gift-card .gift-card-meta{font-size:9px;color:#bbb;margin-top:4px}
    .gift-uncommon{border-color:#43d17a!important;color:#69e695!important}
    .gift-rare{border-color:#55a9ff!important;color:#83c2ff!important}
    .gift-legendary{border-color:#ffd34d!important;color:#ffe28a!important;box-shadow:0 0 9px #ffd34d12}
    .gift-mythical{border-color:#ff465d!important;color:#ff7183!important;box-shadow:0 0 11px #ff234022}
    .gift-rainbow{border:1px solid transparent!important;background:linear-gradient(#15151d,#15151d) padding-box,conic-gradient(#ff4d4d,#ffbd4d,#fff34d,#55ed8a,#4dcaff,#9876ff,#ff67c8,#ff4d4d) border-box!important;color:#fff!important;box-shadow:0 0 14px #f58aff33}
    .gift-card.gift-mythical .gift-icon:before{content:'♥';position:absolute;left:4%;top:-6px;font-size:12px;color:#ff496d;animation:gift-heart-float 1.7s ease-in-out infinite;z-index:-1;text-shadow:0 0 8px #ff1744}
    .gift-card.gift-mythical .gift-icon:after{content:'♥';position:absolute;right:5%;top:2px;font-size:10px;color:#ff8da4;animation:gift-heart-float 2s ease-in-out infinite .4s;z-index:-1}
    .gift-card.gift-rainbow .gift-icon{animation:gift-rainbow-glint 1.6s linear infinite;text-shadow:0 0 7px #fff,0 0 14px #ef9bff}
    .gift-count-pill{display:inline-block;background:#0009;color:#fff;border-radius:20px;padding:2px 6px;font-size:9px;margin-top:4px}
    .gift-exp-track{height:10px;border-radius:30px;background:#30303c;overflow:hidden;border:1px solid #414153;margin:9px 0}
    .gift-exp-fill{height:100%;border-radius:30px;background:linear-gradient(90deg,#ff729f,#ffcf70);transition:width .35s}
    .gift-stat-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0}
    .gift-stat{background:#171721;border:1px solid #363643;border-radius:10px;padding:8px 3px;font-size:11px}
    .gift-char-card{position:relative;border:1px solid #393946;background:#181821;border-radius:12px;padding:9px 4px;color:#fff;cursor:pointer;min-width:0}
    .gift-char-card .gift-char-emoji{height:58px;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .gift-char-card .gift-char-name{font-size:10px;line-height:1.25;margin-top:4px;overflow-wrap:anywhere}
    .gift-char-card .gift-char-level{font-size:10px;color:#ffb6d2;margin-top:4px}
    #gift-cutscene-overlay{display:none;position:fixed;inset:0;z-index:10050;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,#29152d 0%,#100e18 55%,#07070d 100%);overflow:hidden}
    .gift-scene{position:relative;width:min(94vw,520px);height:290px;border:1px solid #ffffff20;border-radius:22px;background:linear-gradient(180deg,#21172d,#10101a);overflow:hidden;box-shadow:0 0 35px #0009,inset 0 0 30px #ffffff08;--gift-tier-color:#43d17a}
    .gift-scene:before{content:'';position:absolute;inset:-40%;opacity:0;transform:scale(.3);background:radial-gradient(circle,var(--gift-tier-color),transparent 62%);filter:blur(18px);pointer-events:none}
    .gift-scene.tier-rainbow:before{background:conic-gradient(#ff4d4d,#ffbd4d,#fff34d,#55ed8a,#4dcaff,#9876ff,#ff67c8,#ff4d4d);filter:blur(22px)}
    .gift-store{position:absolute;top:25px;left:50%;transform:translateX(-50%);font-size:54px;filter:drop-shadow(0 0 10px #ffb4d8);z-index:2}
    .gift-store-label{position:absolute;top:90px;left:0;right:0;color:#ffd7e7;font-weight:900;letter-spacing:2px;text-shadow:0 0 12px #ff6baf;font-size:13px}
    .gift-runner{position:absolute;top:135px;font-size:42px;z-index:3;filter:drop-shadow(0 4px 3px #0009)}
    .gift-runner.left{left:7%}.gift-runner.right{right:7%}
    .gift-ground{position:absolute;bottom:24px;left:8%;right:8%;height:3px;background:linear-gradient(90deg,transparent,#ffffff88,transparent)}
    .gift-clash{position:absolute;left:50%;top:155px;transform:translate(-50%,-50%) scale(.1);font-size:46px;opacity:0;z-index:5}
    .gift-reveal{position:absolute;left:50%;bottom:42px;transform:translateX(-50%) scale(.5);font-size:33px;opacity:0;z-index:4;white-space:nowrap;text-shadow:0 0 15px var(--gift-tier-color)}
    .gift-scene.phase-run .gift-runner.left{animation:gift-run-left 1s cubic-bezier(.18,.65,.2,1) forwards}
    .gift-scene.phase-run .gift-runner.right{animation:gift-run-right 1s cubic-bezier(.18,.65,.2,1) forwards}
    .gift-scene.phase-clash .gift-runner{animation:gift-bump .35s ease-in-out infinite alternate}
    .gift-scene.phase-clash .gift-clash{animation:gift-clash-pop .6s ease-out forwards}
    .gift-scene.phase-reveal:before{animation:gift-rarity-burst 1.1s ease-out forwards}
    .gift-scene.phase-reveal .gift-reveal{animation:gift-present-pop .7s cubic-bezier(.1,.8,.2,1) forwards}
    .gift-scene.phase-reveal .gift-store{animation:gift-store-shake .25s ease-in-out 3}
    .gift-scene.phase-reveal.tier-mythical .gift-reveal:after{content:'♥  ♥  ♥';display:block;position:absolute;left:-5px;right:-5px;top:-25px;font-size:16px;color:#ff496d;animation:gift-heart-float 1s ease-in-out infinite}
    .gift-scene.phase-reveal.tier-rainbow .gift-reveal{animation:gift-present-pop .7s cubic-bezier(.1,.8,.2,1) forwards,gift-rainbow-glint 1s linear infinite .7s}
    @keyframes gift-run-left{0%{transform:translateX(0) rotate(0)}75%{transform:translateX(135px) rotate(-7deg)}100%{transform:translateX(150px) rotate(6deg)}}
    @keyframes gift-run-right{0%{transform:translateX(0) rotate(0)}75%{transform:translateX(-135px) rotate(7deg)}100%{transform:translateX(-150px) rotate(-6deg)}}
    @keyframes gift-bump{from{transform:translateX(-7px) rotate(-8deg)}to{transform:translateX(7px) rotate(8deg)}}
    @keyframes gift-clash-pop{0%{opacity:0;transform:translate(-50%,-50%) scale(.1) rotate(-20deg)}40%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(12deg)}70%{transform:translate(-50%,-50%) scale(.9) rotate(-5deg)}100%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(0)}}
    @keyframes gift-rarity-burst{0%{opacity:0;transform:scale(.3)}35%{opacity:.85;transform:scale(.8)}100%{opacity:.32;transform:scale(1.1)}}
    @keyframes gift-present-pop{0%{opacity:0;transform:translateX(-50%) scale(.35) rotate(-10deg)}65%{opacity:1;transform:translateX(-50%) scale(1.2) rotate(4deg)}100%{opacity:1;transform:translateX(-50%) scale(1) rotate(0)}}
    @keyframes gift-store-shake{0%,100%{transform:translateX(-50%) rotate(0)}25%{transform:translateX(-50%) rotate(-5deg)}75%{transform:translateX(-50%) rotate(5deg)}}
    @keyframes gift-heart-float{0%,100%{transform:translateY(5px) scale(.75);opacity:.25}50%{transform:translateY(-13px) scale(1.1);opacity:1}}
    @keyframes gift-rainbow-glint{0%{filter:hue-rotate(0deg) brightness(1)}50%{filter:hue-rotate(180deg) brightness(1.8)}100%{filter:hue-rotate(360deg) brightness(1)}}
    @media(max-width:420px){.gift-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.gift-card{padding:7px 3px}.gift-card .gift-icon{font-size:24px}.gift-scene{height:260px}.gift-runner{font-size:34px;top:130px}.gift-store{font-size:48px}}
  `;
  document.head.appendChild(style);

  document.body.insertAdjacentHTML('beforeend', `
    <div id="gift-banner-select" class="modal"><div class="modal-content" style="max-width:430px;border:1px solid #ff9f43;box-shadow:0 0 28px #ff9f4320">
      <h3 style="margin-top:0;color:#ffbd77">🎰 CHỌN BANNER</h3><p style="font-size:12px;color:#aaa">Bạn muốn tìm nhân vật mới hay gom quà để tăng hào cảm?</p>
      <div class="gift-choice-grid"><button class="gift-choice-btn" onclick="giftChooseBanner('characters')"><span>⚔️</span>Gacha nhân vật<small style="display:block;color:#aaa;font-weight:400;margin-top:6px">Banner hiện tại</small></button><button class="gift-choice-btn" onclick="giftChooseBanner('gifts')"><span>🎁</span>Banner quà tặng<small style="display:block;color:#aaa;font-weight:400;margin-top:6px">Quà ăn uống và vật phẩm</small></button></div>
      <button class="action-btn" style="width:100%;background:#444" onclick="closeModal('gift-banner-select')">ĐÓNG</button>
    </div></div>

    <div id="gift-dex-select" class="modal"><div class="modal-content" style="max-width:430px;border:1px solid #8e44ad">
      <h3 style="margin-top:0;color:#c8a4ff">📚 BỘ SƯU TẬP</h3><p style="font-size:12px;color:#aaa">Chọn bộ sưu tập muốn xem.</p>
      <div class="gift-choice-grid"><button class="gift-choice-btn" onclick="giftChooseDex('characters')"><span>🧑‍🎤</span>Bộ sưu tập nhân vật</button><button class="gift-choice-btn" onclick="giftChooseDex('gifts')"><span>🍰</span>Đồ ăn & quà tặng</button></div>
      <button class="action-btn" style="width:100%;background:#444" onclick="closeModal('gift-dex-select')">ĐÓNG</button>
    </div></div>

    <div id="modal-gift-gacha" class="modal"><div class="modal-content" style="max-width:440px;border:1px solid #ff7ab6;box-shadow:0 0 28px #ff4c9e20">
      <h3 style="margin-top:0;color:#ff8abd">🎁 BANNER HÀO CẢM</h3><p style="font-size:12px;color:#c4b5c7">Quay quà để tăng tình thân. Mỗi cấp cần 500 EXP, giới hạn Lv.20.</p>
      <div style="display:flex;justify-content:space-between;background:#11111a;border-radius:10px;padding:10px;margin:10px 0;font-size:12px"><span>💰 Vàng: <b id="gift-gacha-gold" style="color:#ffd166">0</b></span><span>🎒 Quà đã sở hữu: <b id="gift-gacha-count">0</b></span></div>
      <div class="gift-scene-preview" style="background:linear-gradient(135deg,#231528,#11111b);border:1px solid #6d3455;border-radius:14px;padding:16px;margin-bottom:12px"><div style="font-size:35px">🏃‍♂️　🏪　🏃‍♀️</div><div style="font-size:12px;color:#ffb6d5;font-weight:bold;margin-top:5px">CHẠY ĐUA GIÀNH QUÀ!</div></div>
      <div class="gift-toolbar"><button class="action-btn" style="background:#ec4899" onclick="giftRoll(1)">🎁 QUAY x1 · 50G</button><button class="action-btn" style="background:linear-gradient(90deg,#ec4899,#8b5cf6)" onclick="giftRoll(10)">🎁 QUAY x10 · 400G</button></div>
      <p style="font-size:10px;color:#999;line-height:1.5">Tỷ trọng sau khi chuẩn hóa: Lục 42,6% · Lam 34,6% · Vàng 17,0% · Đỏ 5,3% · Cầu vồng 0,5%.</p>
      <button class="action-btn" style="width:100%;background:#333" onclick="closeModal('modal-gift-gacha')">ĐÓNG</button>
    </div></div>

    <div id="modal-gift-collection" class="modal"><div class="modal-content" style="max-width:470px;border:1px solid #56c9ff">
      <h3 style="margin-top:0;color:#91d8ff">🍰 BỘ SƯU TẬP QUÀ TẶNG</h3><p id="gift-collection-stats" style="font-size:11px;color:#aaa"></p>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:11px;color:#aaa">Chạm vào quà đang có để tặng nhân vật</span><button class="action-btn" style="background:#e84393;font-size:10px;padding:7px" onclick="openGiftHub()">🎁 Tặng quà</button></div>
      <div id="gift-collection-grid" class="gift-grid"></div><button class="action-btn" style="width:100%;background:#444;margin-top:12px" onclick="closeModal('modal-gift-collection')">ĐÓNG</button>
    </div></div>

    <div id="modal-gift-hub" class="modal"><div class="modal-content" style="max-width:470px;border:1px solid #ff7ab6">
      <h3 style="margin-top:0;color:#ff9ac6">🎁 TẶNG QUÀ & HÀO CẢM</h3><p style="font-size:11px;color:#aaa">Chọn nhân vật để xem mức hào cảm, hoặc chọn một món quà để chọn người nhận.</p>
      <div style="text-align:left;color:#ffd166;font-size:12px;font-weight:bold;margin:12px 0 7px">💗 NHÂN VẬT CỦA BẠN</div><div id="gift-hub-char-grid" class="gift-grid"></div>
      <div style="text-align:left;color:#ffbf87;font-size:12px;font-weight:bold;margin:15px 0 7px">🎒 KHO QUÀ TẶNG</div><div id="gift-hub-inv-grid" class="gift-grid"></div>
      <div id="gift-blueprint-summary" style="margin-top:12px;padding:10px;background:#161620;border:1px solid #343444;border-radius:10px;color:#cfc8e8;font-size:11px"></div>
      <button class="action-btn" style="width:100%;background:#444;margin-top:12px" onclick="closeModal('modal-gift-hub')">ĐÓNG</button>
    </div></div>

    <div id="modal-gift-character" class="modal"><div class="modal-content" style="max-width:440px;border:1px solid #ff76ae">
      <div id="gift-character-detail"></div><button class="action-btn" style="width:100%;background:#444;margin-top:12px" onclick="closeModal('modal-gift-character')">ĐÓNG</button>
    </div></div>

    <div id="modal-gift-target" class="modal"><div class="modal-content" style="max-width:440px;border:1px solid #ffb86c">
      <h3 style="margin-top:0;color:#ffd08a">🎁 CHỌN NGƯỜI NHẬN</h3><div id="gift-target-item" style="margin-bottom:12px"></div><p style="font-size:11px;color:#aaa">Chọn một nhân vật bạn đang sở hữu để gửi món quà này.</p><div id="gift-target-char-grid" class="gift-grid"></div>
      <button class="action-btn" style="width:100%;background:#444;margin-top:12px" onclick="closeModal('modal-gift-target')">HỦY</button>
    </div></div>

    <div id="modal-gift-results" class="modal"><div class="modal-content" style="max-width:470px;border:1px solid #ff7ab6">
      <h3 style="margin-top:0;color:#ff9ac6">🎉 KẾT QUẢ QUAY QUÀ</h3><p id="gift-results-summary" style="font-size:11px;color:#aaa"></p><div id="gift-results-grid" class="gift-grid"></div><button class="action-btn" style="width:100%;background:#444;margin-top:12px" onclick="closeModal('modal-gift-results');openGiftHub()">XEM KHO QUÀ</button>
    </div></div>

    <div id="gift-cutscene-overlay"><div id="gift-scene" class="gift-scene phase-run">
      <div class="gift-store">🏪</div><div class="gift-store-label">TIỆM QUÀ TẶNG</div>
      <div class="gift-runner left">🏃‍♂️</div><div class="gift-runner right">🏃‍♀️</div><div class="gift-clash">💥😤💢</div><div class="gift-reveal">🎁✨</div><div class="gift-ground"></div>
    </div></div>
  `);

  // Thêm nút ngay bên dưới Tiệm Đá Quirk, không thay thế hệ thống Quirk cũ.
  const quirkTitle = Array.from(document.querySelectorAll('.shop-title')).find(el => el.textContent.includes('Tiệm Đá Quirk'));
  const quirkBox = quirkTitle && quirkTitle.closest('.box-ui');
  if (quirkBox && !document.getElementById('open-gift-hub-btn')) {
    quirkBox.insertAdjacentHTML('beforeend', '<button id="open-gift-hub-btn" class="potion-btn" onclick="openGiftHub()" style="background:linear-gradient(135deg,#f0367f,#7f3fd1);margin-top:8px;justify-content:center;font-weight:800;border:1px solid #ff9ecb">🎁 Tặng Quà / Hào Cảm</button>');
  }

  window.giftChooseBanner = function(type) {
    closeModal('gift-banner-select');
    if (type === 'characters') {
      if (typeof giftOriginalOpenGacha === 'function') giftOriginalOpenGacha();
      else document.getElementById('modal-gacha').style.display = 'flex';
      return;
    }
    renderGiftGachaHeader();
    document.getElementById('modal-gift-gacha').style.display = 'flex';
  };
  window.giftChooseDex = function(type) {
    closeModal('gift-dex-select');
    if (type === 'characters') {
      if (typeof giftOriginalOpenDex === 'function') giftOriginalOpenDex();
      bindAffectionToCharacterDex();
    } else {
      renderGiftCollection();
      document.getElementById('modal-gift-collection').style.display = 'flex';
    }
  };
  window.openGachaModal = function() { document.getElementById('gift-banner-select').style.display = 'flex'; };
  window.openDex = function() { document.getElementById('gift-dex-select').style.display = 'flex'; };

  function bindAffectionToCharacterDex() {
    const cards = Array.from(document.querySelectorAll('#dex-grid .dex-item'));
    cards.forEach((card, index) => {
      const char = rarities[index];
      if (!char || !unlockedIds.includes(char.id) || char.type === 'item') {
        card.style.cursor = 'default';
        card.onclick = null;
        return;
      }
      const e = getAffectionEntry(char.id);
      const nameNode = card.querySelector('.dex-name');
      if (nameNode && !card.querySelector('.gift-dex-lv')) {
        const tag = document.createElement('div');
        tag.className = 'gift-dex-lv';
        tag.style.cssText = 'font-size:9px;color:#ff9fc8;margin-top:4px';
        tag.textContent = `💗 Lv.${e.level} · ${e.level >= 20 ? 'MAX' : `${e.exp}/500 EXP`}`;
        nameNode.insertAdjacentElement('afterend', tag);
      }
      card.onclick = () => affOpenCharacter(char.id, true);
      card.style.cursor = 'pointer';
    });
    const stats = document.getElementById('dex-stats');
    if (stats) stats.textContent += ' · Chạm nhân vật để xem hào cảm';
  }

  function pickGift() {
    const weightTotal = Object.values(giftRarityMeta).reduce((sum, r) => sum + r.weight, 0);
    let ticket = Math.random() * weightTotal;
    let chosenRarity = 'uncommon';
    for (const rarity of ['uncommon','rare','legendary','mythical','rainbow']) {
      ticket -= giftRarityMeta[rarity].weight;
      if (ticket <= 0) { chosenRarity = rarity; break; }
    }
    const choices = giftCatalog.filter(g => g.rarity === chosenRarity);
    return choices[Math.floor(Math.random() * choices.length)];
  }
  function giftCountTotal() { return Object.values(giftInventory).reduce((sum, n) => sum + Math.max(0, Number(n) || 0), 0); }
  function renderGiftGachaHeader() {
    const goldNode = document.getElementById('gift-gacha-gold');
    const countNode = document.getElementById('gift-gacha-count');
    if (goldNode) goldNode.textContent = typeof gold !== 'undefined' ? gold.toLocaleString('vi-VN') : '0';
    if (countNode) countNode.textContent = giftCountTotal();
  }
  function highestGiftRarity(results) {
    const order = ['uncommon','rare','legendary','mythical','rainbow'];
    return results.reduce((highest, item) => order.indexOf(item.rarity) > order.indexOf(highest) ? item.rarity : highest, 'uncommon');
  }
  function showGiftCutscene(rarity) {
    return new Promise(resolve => {
      const overlay = document.getElementById('gift-cutscene-overlay');
      const scene = document.getElementById('gift-scene');
      const reveal = scene.querySelector('.gift-reveal');
      const meta = giftRarityMeta[rarity] || giftRarityMeta.uncommon;
      scene.className = `gift-scene phase-run tier-${rarity}`;
      scene.style.setProperty('--gift-tier-color', meta.color);
      scene.querySelector('.gift-clash').textContent = '💥😤💢';
      reveal.textContent = rarity === 'rainbow' ? '🌈🎁✨' : rarity === 'mythical' ? '💝🎁♥' : rarity === 'legendary' ? '🎁🌟' : rarity === 'rare' ? '🎁💠' : '🎁';
      overlay.style.display = 'flex';
      setTimeout(() => {
        scene.classList.remove('phase-run'); scene.classList.add('phase-clash');
      }, 950);
      setTimeout(() => {
        scene.classList.remove('phase-clash'); scene.classList.add('phase-reveal');
        scene.querySelector('.gift-store-label').style.color = meta.color;
      }, 1650);
      setTimeout(() => {
        overlay.style.display = 'none';
        scene.className = `gift-scene phase-run tier-${rarity}`;
        resolve();
      }, 2850);
    });
  }
  window.giftRoll = async function(times) {
    if (giftRollBusy) return;
    const count = times === 10 ? 10 : 1;
    const cost = count === 10 ? 400 : 50;
    if (gold < cost) return alert('Bạn không đủ vàng để quay banner quà tặng!');
    giftRollBusy = true;
    gold -= cost;
    const results = [];
    for (let i=0; i<count; i++) {
      const item = pickGift();
      results.push(item);
      giftInventory[item.id] = (parseInt(giftInventory[item.id],10) || 0) + 1;
    }
    updateUI();
    saveGiftData();
    renderGiftGachaHeader();
    try { await showGiftCutscene(highestGiftRarity(results)); }
    catch (e) { console.error('Gift cutscene error:', e); document.getElementById('gift-cutscene-overlay').style.display = 'none'; }
    const grid = document.getElementById('gift-results-grid');
    grid.innerHTML = results.map(g => giftCardHTML(g, false, 1)).join('');
    const summary = document.getElementById('gift-results-summary');
    const highest = highestGiftRarity(results);
    summary.textContent = `${count} món quà đã nhận · Bậc cao nhất: ${giftRarityMeta[highest].label} · Tổng EXP tiềm năng: ${results.reduce((s,g)=>s+g.exp,0)}`;
    document.getElementById('modal-gift-results').style.display = 'flex';
    giftRollBusy = false;
  };

  function giftCardHTML(gift, showCount = true, countOverride = null) {
    const count = countOverride == null ? (parseInt(giftInventory[gift.id], 10) || 0) : countOverride;
    const meta = giftRarityMeta[gift.rarity];
    const has = count > 0;
    return `<div class="gift-card ${meta.cls} ${has ? '' : 'locked'}" data-gift-id="${gift.id}" title="${gift.name} · +${gift.exp} EXP">
      <span class="gift-icon">${gift.emoji}</span><div class="gift-card-name">${gift.name}</div><div class="gift-card-meta">${meta.label} · +${gift.exp} EXP</div>${showCount ? `<span class="gift-count-pill">×${count}</span>` : ''}
    </div>`;
  }
  function renderGiftCollection() {
    const grid = document.getElementById('gift-collection-grid');
    grid.innerHTML = giftCatalog.map(g => giftCardHTML(g, true)).join('');
    grid.querySelectorAll('.gift-card').forEach(card => {
      const id = card.dataset.giftId;
      if ((parseInt(giftInventory[id],10)||0) > 0) card.onclick = () => affOpenGiftTarget(id);
      else card.onclick = null;
    });
    const discovered = giftCatalog.filter(g => (parseInt(giftInventory[g.id],10)||0)>0).length;
    document.getElementById('gift-collection-stats').textContent = `Đã khám phá ${discovered}/${giftCatalog.length} loại quà · Đang giữ ${giftCountTotal()} món`;
  }
  window.openGiftHub = function() {
    renderGiftHub();
    document.getElementById('modal-gift-hub').style.display = 'flex';
  };
  function renderGiftHub() {
    const charGrid = document.getElementById('gift-hub-char-grid');
    const chars = giftOwnedCharacters();
    charGrid.innerHTML = chars.length ? chars.map(c => {
      const e = getAffectionEntry(c.id);
      const visual = `<div style="transform:scale(.58);transform-origin:center center;position:relative">${c.content || '✨'}</div>`;
      return `<button class="gift-char-card" onclick="affOpenCharacter('${c.id}')"><div class="gift-char-emoji">${visual}</div><div class="gift-char-name">${c.name}</div><div class="gift-char-level">💗 Lv.${e.level}${e.level>=20?' · MAX':''}</div></button>`;
    }).join('') : '<div style="grid-column:1/-1;color:#888;font-size:12px;padding:14px">Bạn chưa sở hữu nhân vật nào.</div>';
    const inventoryItems = giftCatalog.filter(g => (parseInt(giftInventory[g.id],10)||0)>0);
    const invGrid = document.getElementById('gift-hub-inv-grid');
    invGrid.innerHTML = inventoryItems.length ? inventoryItems.map(g => giftCardHTML(g,true)).join('') : '<div style="grid-column:1/-1;color:#888;font-size:12px;padding:14px">Kho quà đang trống. Hãy quay Banner Hào Cảm nhé!</div>';
    invGrid.querySelectorAll('.gift-card').forEach(card => card.onclick = () => affOpenGiftTarget(card.dataset.giftId));
    const totalBlueprints = Object.values(characterBlueprints).reduce((s,n)=>s+(parseInt(n,10)||0),0);
    const blueprintList = Object.entries(characterBlueprints).filter(([,n]) => Number(n)>0).map(([id,n])=>{
      const c = rarities.find(x=>x.id===id); return `${c ? c.name : id} ×${n}`;
    });
    document.getElementById('gift-blueprint-summary').innerHTML = `<b style="color:#ffd166">🧩 Phôi nhân vật: ${totalBlueprints}</b><div style="margin-top:5px">${blueprintList.length ? blueprintList.join(' · ') : 'Chưa nhận phôi nào. Đưa một nhân vật lên Lv.20 để nhận 1 phôi riêng.'}</div>`;
  }

  function affOpenCharacter(charId, viewOnly = false) {
    const char = rarities.find(c => c.id === charId);
    if (!char || !unlockedIds.includes(charId)) return;
    currentGiftDetailId = charId;
    const e = getAffectionEntry(charId);
    const stats = affGiftStats(charId);
    const progress = e.level >= 20 ? 100 : Math.min(100, e.exp / 5);
    const remaining = e.level >= 20 ? 'ĐÃ ĐẠT CẤP TỐI ĐA' : `${e.exp}/500 EXP · Còn ${500-e.exp} EXP`;
    const bonusText = `+${stats.atk} ATK · +${stats.hp} HP · +${stats.shield} Khiên`;
    const blueprint = (parseInt(characterBlueprints[charId],10)||0) > 0 ? `<div style="background:#29233a;border:1px solid #725bb0;border-radius:9px;padding:8px;margin-top:8px;font-size:11px;color:#d4c6ff">🧩 Phôi ${char.name}: ×${characterBlueprints[charId]}</div>` : '';
    const inventoryItems = giftCatalog.filter(g => (parseInt(giftInventory[g.id],10)||0)>0);
    const giftGrid = inventoryItems.length ? inventoryItems.map(g => `<div class="gift-card ${giftRarityMeta[g.rarity].cls}" onclick="affGiftToCharacter('${charId}','${g.id}')"><span class="gift-icon">${g.emoji}</span><div class="gift-card-name">${g.name}</div><div class="gift-card-meta">+${g.exp} EXP</div><span class="gift-count-pill">×${giftInventory[g.id]}</span><div style="font-size:9px;margin-top:5px;color:#fff">TẶNG</div></div>`).join('') : '<div style="grid-column:1/-1;color:#888;font-size:12px;padding:14px">Chưa có quà trong kho.</div>';
    const giftSectionHTML = viewOnly ? '' : `<h4 style="text-align:left;color:#ffd6e8;font-size:12px;margin:14px 0 7px">🎁 Chọn quà để tặng</h4><div class="gift-grid">${giftGrid}</div>`;
    const baseStatsHTML = viewOnly ? `<div class="gift-stat-row"><div class="gift-stat">⚔️ <b>${char.atk ?? 0}</b><br>ATK cơ bản</div><div class="gift-stat">❤️ <b>${char.hp ?? 0}</b><br>HP cơ bản</div><div class="gift-stat">🛡️ <b>${char.shield ?? 0}</b><br>Khiên cơ bản</div></div>` : '';
    document.getElementById('gift-character-detail').innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;text-align:left"><div style="width:84px;height:76px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#171721;border:1px solid #3b3345;border-radius:14px;flex-shrink:0"><div style="transform:scale(.78)">${char.content || '✨'}</div></div><div style="min-width:0"><h3 style="margin:0 0 5px;color:#ff9ac6;font-size:17px">${char.name}</h3><div style="font-size:12px;color:#ddd">💗 Hào cảm · <b style="color:#ff9cc8">Cấp ${e.level}/20</b></div><div style="font-size:10px;color:#aaa;margin-top:4px">${remaining}</div></div></div>
      <div class="gift-exp-track"><div class="gift-exp-fill" style="width:${progress}%"></div></div>
      ${baseStatsHTML}
      ${viewOnly ? (char.passive || getEvolveData(charId) ? `<button class="action-btn" style="width:100%;background:#514078;margin-top:10px" onclick="showPassive('${charId}')">✨ XEM KỸ NĂNG / NỘI TẠI</button>` : '') : `<div class="gift-stat-row"><div class="gift-stat">⚔️ <b style="color:#ffb2ca">+${stats.atk}</b><br>ATK</div><div class="gift-stat">❤️ <b style="color:#ffb2ca">+${stats.hp}</b><br>HP</div><div class="gift-stat">🛡️ <b style="color:#ffb2ca">+${stats.shield}</b><br>Khiên</div></div>
      <div style="font-size:11px;color:#d6cbd6;background:#171721;border-radius:9px;padding:8px">Mỗi lần lên cấp: +10 ATK, +25 HP. Từ Lv.10: mỗi cấp +1 Khiên.<br><b style="color:#ffd166">Thưởng cấp 20:</b> 1 phôi nhân vật, nhận một lần.</div>${blueprint}${giftSectionHTML}
      ${char.passive || getEvolveData(charId) ? `<button class="action-btn" style="width:100%;background:#514078;margin-top:10px" onclick="showPassive('${charId}')">✨ XEM KỸ NĂNG</button>` : ''}`}`;
    document.getElementById('modal-gift-character').style.display = 'flex';
  }
  window.affOpenCharacter = affOpenCharacter;
  window.affGiftToCharacter = function(charId, giftId) {
    const gift = giftCatalog.find(g => g.id === giftId);
    if (!gift || !unlockedIds.includes(charId)) return;
    const amount = parseInt(giftInventory[giftId],10)||0;
    if (amount <= 0) return alert('Món quà này đã hết trong kho.');
    const e = getAffectionEntry(charId);
    if (e.level >= 20) return alert('Nhân vật này đã đạt Lv.20 hào cảm. Phôi đã nhận tối đa, hãy tặng quà cho nhân vật khác nhé!');
    giftInventory[giftId] = amount - 1;
    if (giftInventory[giftId] <= 0) delete giftInventory[giftId];
    const oldLevel = e.level;
    e.exp += gift.exp;
    while (e.exp >= 500 && e.level < 20) {
      e.exp -= 500;
      e.level++;
      if (e.level >= 20) {
        e.level = 20;
        e.exp = 0;
        claimBlueprint(charId, e);
      }
    }
    saveGiftData();
    renderGiftGachaHeader();
    if (e.level >= 20 && oldLevel < 20) {
      alert(`🌟 ${rarities.find(c=>c.id===charId).name} đã đạt Lv.20 hào cảm! Bạn nhận được 1 phôi nhân vật. 🧩`);
    } else if (e.level > oldLevel) {
      alert(`💗 ${rarities.find(c=>c.id===charId).name} tăng lên Lv.${e.level}!`);
    }
    affOpenCharacter(charId);
    if (document.getElementById('modal-gift-hub').style.display === 'flex') renderGiftHub();
    if (document.getElementById('modal-gift-collection').style.display === 'flex') renderGiftCollection();
  };

  function affOpenGiftTarget(giftId) {
    const gift = giftCatalog.find(g => g.id === giftId);
    const amount = parseInt(giftInventory[giftId],10)||0;
    if (!gift || amount <= 0) return;
    document.getElementById('gift-target-item').innerHTML = `<div class="gift-card ${giftRarityMeta[gift.rarity].cls}" style="display:inline-block;min-width:115px"><span class="gift-icon">${gift.emoji}</span><div class="gift-card-name">${gift.name}</div><div class="gift-card-meta">+${gift.exp} EXP · Còn ${amount}</div></div>`;
    const grid = document.getElementById('gift-target-char-grid');
    const chars = giftOwnedCharacters().filter(c => getAffectionEntry(c.id).level < 20);
    grid.innerHTML = chars.length ? chars.map(c => {
      const e = getAffectionEntry(c.id);
      return `<button class="gift-char-card" onclick="affGiftToCharacter('${c.id}','${giftId}');closeModal('modal-gift-target')"><div class="gift-char-emoji"><div style="transform:scale(.55)">${c.content || '✨'}</div></div><div class="gift-char-name">${c.name}</div><div class="gift-char-level">💗 Lv.${e.level} · ${e.exp}/500</div></button>`;
    }).join('') : '<div style="grid-column:1/-1;color:#888;font-size:12px;padding:14px">Bạn cần sở hữu nhân vật chưa đạt Lv.20 để tặng món quà này.</div>';
    document.getElementById('modal-gift-target').style.display = 'flex';
  }
  window.affOpenGiftTarget = affOpenGiftTarget;

  // Render quà theo cùng phong cách ở mọi nơi, đồng thời hỗ trợ mở modal bằng click banner/album.
  window.renderGiftCollection = renderGiftCollection;
  window.renderGiftHub = renderGiftHub;

  // Khởi tạo các dữ liệu hào cảm ngay khi game mở, nhưng không ghi đè dữ liệu nhân vật cũ.
  try {
    syncBlueprintDupes();
    giftOwnedCharacters().forEach(c => getAffectionEntry(c.id));
    syncBlueprintDupes();
    saveGiftData();
  } catch (e) { console.warn('Gift data init:', e); }
})();

