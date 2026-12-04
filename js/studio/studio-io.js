/* Studio IO: IndexedDB (media + nhớ thư mục dự án), ZIP tự viết (không thư viện), lưu thẳng vào thư mục (File System Access API) */
window.StudioIO = (function () {
    'use strict';
    var DB = 'silly-studio', db = null;

    function open() {
        return new Promise(function (res) {
            if (db) return res(db);
            try {
                var rq = indexedDB.open(DB, 1);
                rq.onupgradeneeded = function () { var d = rq.result; d.createObjectStore('media', { keyPath: 'key' }); d.createObjectStore('kv'); };
                rq.onsuccess = function () { db = rq.result; res(db); };
                rq.onerror = function () { res(null); };
            } catch (e) { res(null); }
        });
    }
    function tx(store, mode, fn) {
        return open().then(function (d) {
            if (!d) return null;
            return new Promise(function (res) {
                var t = d.transaction(store, mode), s = t.objectStore(store), out; try { out = fn(s); } catch (e) { return res(null); }
                t.oncomplete = function () { res(out && 'result' in out ? out.result : out); };
                t.onerror = t.onabort = function () { res(null); };
            });
        });
    }
    var putMedia = function (key, blob) { return tx('media', 'readwrite', function (s) { s.put({ key: key, blob: blob, type: blob.type }); }); };
    var getMedia = function (key) { return tx('media', 'readonly', function (s) { return s.get(key); }).then(function (r) { return r && r.blob || null; }); };
    var kvGet = function (k) { return tx('kv', 'readonly', function (s) { return s.get(k); }); };
    var kvPut = function (k, v) { return tx('kv', 'readwrite', function (s) { s.put(v, k); }); };
    var kvDel = function (k) { return tx('kv', 'readwrite', function (s) { s.delete(k); }); };

    /* ---------- ZIP (method 0 = store) ---------- */
    var crcT = null;
    function crc32(u8) {
        if (!crcT) { crcT = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
        var crc = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) crc = crcT[(crc ^ u8[i]) & 255] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    /* files: [{name:'js/x.js', data:Uint8Array}] → Blob zip */
    function zip(files) {
        var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date();
        var dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
        var dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
        files.forEach(function (f) {
            var nb = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
            var lh = new DataView(new ArrayBuffer(30));
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
            lh.setUint16(10, dt, true); lh.setUint16(12, dd, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true);
            lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
            parts.push(new Uint8Array(lh.buffer), nb, f.data);
            var ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
            ch.setUint16(12, dt, true); ch.setUint16(14, dd, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true);
            ch.setUint16(28, nb.length, true); ch.setUint32(42, offset, true);
            central.push(new Uint8Array(ch.buffer), nb);
            offset += 30 + nb.length + sz;
        });
        var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
        var end = new DataView(new ArrayBuffer(22));
        end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
        end.setUint32(12, csize, true); end.setUint32(16, offset, true);
        return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
    }

    function download(name, blob) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }

    /* ---------- Lưu thẳng vào thư mục dự án ---------- */
    var canFolder = function () { return typeof window.showDirectoryPicker === 'function'; };
    async function getDir(forcePick) {
        var h = forcePick ? null : await kvGet('projectDir');
        if (h) {
            try {
                var p = await h.queryPermission({ mode: 'readwrite' });
                if (p !== 'granted') p = await h.requestPermission({ mode: 'readwrite' });
                if (p !== 'granted') h = null;
            } catch (e) { h = null; }
        }
        if (!h) { h = await window.showDirectoryPicker({ mode: 'readwrite' }); await kvPut('projectDir', h); }
        try { await h.getFileHandle('index.html'); }
        catch (e) { await kvDel('projectDir'); throw new Error('Thư mục này không có index.html — hãy chọn đúng THƯ MỤC GỐC của dự án.'); }
        return h;
    }
    /* files: [{name, data:Uint8Array}] */
    async function saveToFolder(files) {
        if (!canFolder()) throw new Error('NO_FS');
        var root = await getDir(false);
        for (var i = 0; i < files.length; i++) {
            var parts = files[i].name.split('/'), dir = root;
            for (var j = 0; j < parts.length - 1; j++) dir = await dir.getDirectoryHandle(parts[j], { create: true });
            var fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
            var w = await fh.createWritable(); await w.write(files[i].data); await w.close();
        }
        return root.name;
    }
    return { open: open, putMedia: putMedia, getMedia: getMedia, kvGet: kvGet, kvPut: kvPut, getDir: getDir, kvDel: kvDel, zip: zip, download: download, canFolder: canFolder, saveToFolder: saveToFolder, crc32: crc32 };
})();
