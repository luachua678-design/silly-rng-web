/* =====================================================================
   BattleSkills — sổ đăng ký kỹ năng nhân vật cho 04-battle-engine.js
   - add(run, id, fn): đăng ký khối kỹ năng của nhân vật `id` ở vị trí chạy `run`.
   - run(run, id, S) : engine gọi mỗi nhịp; chạy lần lượt các khối của đúng nhân vật.
   - Khối nào trả về BattleSkills.STOP thì dừng xử lý tiếp tướng đó trong nhịp (tương đương `return` cũ).
   Nạp TRƯỚC js/battle/skills-*.js và 04-battle-engine.js.
   ===================================================================== */
window.BattleSkills = (function () {
  'use strict';
  var STOP = { stop: true }, table = Object.create(null);
  function add(run, id, fn) { var k = run + '|' + id; (table[k] || (table[k] = [])).push(fn); }
  function run(runId, id, S) {
    var list = table[runId + '|' + id];
    if (!list) return;
    for (var i = 0; i < list.length; i++) { if (list[i](S) === STOP) return STOP; }
  }
  function has(id) { for (var k in table) { if (k.slice(k.indexOf('|') + 1) === id) return true; } return false; }
  return { STOP: STOP, add: add, run: run, has: has, _table: table };
})();
