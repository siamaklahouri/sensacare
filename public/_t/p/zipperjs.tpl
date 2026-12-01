/* ==================== فشرده‌سازِ فایل ====================
   چند فایل را می‌گیرد و یک فایلِ zip می‌دهد. و اگر خواستی، تصویرها
   را هم پیش از بسته‌بندی کوچک می‌کند.

   چهار تصمیم:

   یک) هیچ‌چیز به سرور نمی‌رود. همه‌اش در خودِ مرورگر انجام می‌شود —
   هم فشرده‌سازی، هم ساختنِ zip. قراردادی که یک نفر می‌خواهد فشرده
   کند تا ایمیل کند، نباید سرِ راه از سرورِ کسی رد شود.

   دو) zip را خودمان می‌نویسیم، نه با کتابخانهٔ بیرونی. قالبش چهل
   سال است عوض نشده و خودِ مرورگر deflate دارد؛ یک کتابخانهٔ
   سیصدکیلوبایتی از CDN برای این کار، هم صفحه را سنگین می‌کند هم
   وقتی اینترنت قطع است کار نمی‌کند.

   سه) zip روی عکس و PDF و فایلِ فشردهٔ دیگر تقریباً هیچ کاری
   نمی‌کند — این‌ها از قبل فشرده‌اند. برای همین «کوچک‌کردنِ تصویر»
   جداست: عکسِ دوربین را با کیفیتِ دلخواه دوباره می‌سازد و همان است
   که از چند مگابایت چند صد کیلوبایت می‌شود.

   چهار) فایلِ از قبل فشرده را «ذخیره» می‌کنیم نه «فشرده»: deflate
   روی یک jpg چند صدم درصد کم می‌کند و وقتِ CPU را می‌خورَد. */
window.ZIPPER = (function () {
  "use strict";

  var files = [];          /* { f: File, blob: Blob|null, out: number } */
  var busy = false;

  function $(id) { return document.getElementById(id); }

  function size(n) {
    n = Number(n) || 0;
    if (n < 1024) return fa(n) + ' بایت';
    if (n < 1024 * 1024) return fa((n / 1024).toFixed(1)) + ' کیلوبایت';
    return fa((n / 1024 / 1024).toFixed(1)) + ' مگابایت';
  }

  /* ---------- CRC32 ---------- */
  var TABLE = null;
  function table() {
    if (TABLE) return TABLE;
    TABLE = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      TABLE[i] = c >>> 0;
    }
    return TABLE;
  }
  function crc32(buf) {
    var t = table(), c = 0xFFFFFFFF;
    for (var i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* ---------- deflate با خودِ مرورگر ---------- */
  function canDeflate() {
    try { return typeof CompressionStream === 'function'; } catch (e) { return false; }
  }

  async function deflate(bytes) {
    if (!canDeflate()) return null;
    try {
      var cs = new CompressionStream('deflate-raw');
      var blob = new Blob([bytes]);
      var out = await new Response(blob.stream().pipeThrough(cs)).arrayBuffer();
      return new Uint8Array(out);
    } catch (e) { return null; }
  }

  /* فایلی که از قبل فشرده است، deflate نمی‌خواهد. */
  var PACKED = /\.(jpe?g|png|gif|webp|avif|heic|mp3|mp4|mkv|mov|avi|zip|rar|7z|gz|xz|bz2|pdf|docx|xlsx|pptx|odt|ods)$/i;

  /* ---------- نوشتنِ zip ---------- */
  function dosTime(d) {
    var t = d || new Date();
    return {
      time: ((t.getHours() & 31) << 11) | ((t.getMinutes() & 63) << 5) | ((t.getSeconds() / 2) & 31),
      date: (((t.getFullYear() - 1980) & 127) << 9) | (((t.getMonth() + 1) & 15) << 5) | (t.getDate() & 31)
    };
  }

  function put32(a, i, v) { a[i] = v & 255; a[i+1] = (v >>> 8) & 255; a[i+2] = (v >>> 16) & 255; a[i+3] = (v >>> 24) & 255; }
  function put16(a, i, v) { a[i] = v & 255; a[i+1] = (v >>> 8) & 255; }

  /* نامِ فایل همیشه UTF-8 می‌رود و پرچمِ یازدهم روشن است، وگرنه
     نامِ فارسی در وینرار «ÙØ§ÛŒÙ„» می‌شود. */
  function nameBytes(s) { return new TextEncoder().encode(String(s)); }

  async function buildZip(items, onStep) {
    var parts = [], central = [], offset = 0, n = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (onStep) onStep(i, items.length, it.name);
      var raw = new Uint8Array(await it.blob.arrayBuffer());
      var crc = crc32(raw);
      var method = 0, body = raw;
      if (!PACKED.test(it.name)) {
        var z = await deflate(raw);
        if (z && z.length < raw.length) { method = 8; body = z; }
      }
      var nb = nameBytes(it.name);
      var dt = dosTime(it.date);

      var head = new Uint8Array(30 + nb.length);
      put32(head, 0, 0x04034b50);
      put16(head, 4, 20); put16(head, 6, 0x0800); put16(head, 8, method);
      put16(head, 10, dt.time); put16(head, 12, dt.date);
      put32(head, 14, crc); put32(head, 18, body.length); put32(head, 22, raw.length);
      put16(head, 26, nb.length); put16(head, 28, 0);
      head.set(nb, 30);

      var cen = new Uint8Array(46 + nb.length);
      put32(cen, 0, 0x02014b50);
      put16(cen, 4, 20); put16(cen, 6, 20); put16(cen, 8, 0x0800); put16(cen, 10, method);
      put16(cen, 12, dt.time); put16(cen, 14, dt.date);
      put32(cen, 16, crc); put32(cen, 20, body.length); put32(cen, 24, raw.length);
      put16(cen, 28, nb.length); put16(cen, 30, 0); put16(cen, 32, 0);
      put16(cen, 34, 0); put16(cen, 36, 0); put32(cen, 38, 0);
      put32(cen, 42, offset);
      cen.set(nb, 46);

      parts.push(head, body);
      central.push(cen);
      offset += head.length + body.length;
      n++;
    }

    var cdSize = central.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new Uint8Array(22);
    put32(end, 0, 0x06054b50);
    put16(end, 4, 0); put16(end, 6, 0);
    put16(end, 8, n); put16(end, 10, n);
    put32(end, 12, cdSize); put32(end, 16, offset); put16(end, 20, 0);

    return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
  }

  /* ---------- کوچک‌کردنِ تصویر ---------- */
  var IMG = /^image\/(jpeg|png|webp|bmp)$/i;

  async function shrink(file, maxSide, quality) {
    if (!IMG.test(file.type || '')) return null;
    try {
      var bmp = await createImageBitmap(file);
      var w = bmp.width, h = bmp.height;
      var k = Math.min(1, maxSide / Math.max(w, h));
      var nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(h * k));
      var cv = (typeof OffscreenCanvas === 'function')
        ? new OffscreenCanvas(nw, nh)
        : Object.assign(document.createElement('canvas'), { width: nw, height: nh });
      var cx = cv.getContext('2d');
      cx.drawImage(bmp, 0, 0, nw, nh);
      try { bmp.close(); } catch (e) { }
      var blob;
      if (cv.convertToBlob) blob = await cv.convertToBlob({ type: 'image/jpeg', quality: quality });
      else blob = await new Promise(function (res) { cv.toBlob(res, 'image/jpeg', quality); });
      if (!blob) return null;
      /* اگر نسخهٔ تازه بزرگ‌تر شد (عکسِ کوچکِ از قبل فشرده)، همان
         اصلی می‌ماند. */
      if (blob.size >= file.size) return null;
      return blob;
    } catch (e) { return null; }
  }

  function jpgName(name) {
    return String(name).replace(/\.(png|webp|bmp|jpeg)$/i, '.jpg');
  }

  /* ---------- نما ---------- */
  function render() {
    var box = $('zpList');
    if (!box) return;
    var total = files.reduce(function (a, x) { return a + x.f.size; }, 0);

    box.innerHTML = files.length
      ? files.map(function (x, i) {
          return '<div class="zp-row">' +
            '<span class="zp-n">' + escapeHtml(x.f.name) + '</span>' +
            '<span class="zp-s">' + size(x.f.size) + '</span>' +
            '<button type="button" class="btn-del" data-zp-del="' + i + '" title="برداشتن">✕</button>' +
          '</div>';
        }).join('')
      : '<div class="zp-empty">فایلی انتخاب نشده — بکشید و این‌جا رها کنید، یا دکمهٔ بالا را بزنید.</div>';

    var c = $('zpCount');
    if (c) c.textContent = files.length ? fa(files.length) + ' فایل · ' + size(total) : '';
    var go = $('zpGo');
    if (go) go.disabled = !files.length || busy;
  }

  function say(t, cls) {
    var el = $('zpOut');
    if (!el) return;
    el.className = 'zp-out' + (cls ? ' ' + cls : '');
    el.innerHTML = t || '';
  }

  function add(list) {
    var MAX = 400 * 1024 * 1024;
    var have = files.reduce(function (a, x) { return a + x.f.size; }, 0);
    var skipped = 0;
    [].slice.call(list || []).forEach(function (f) {
      if (!f || !f.size) return;
      if (have + f.size > MAX) { skipped++; return; }
      have += f.size;
      files.push({ f: f });
    });
    render();
    if (skipped)
      say('⚠️ ' + fa(skipped) + ' فایل جا نشد: مجموع نباید از ۴۰۰ مگابایت بیشتر شود — ' +
          'همه‌چیز در حافظهٔ مرورگر انجام می‌شود.', 'is-warn');
    else say('');
  }

  async function run() {
    if (busy || !files.length) return;
    busy = true;
    render();
    var go = $('zpGo'), was = go ? go.textContent : '';
    if (go) go.textContent = 'در حال کار…';

    try {
      var doImg = !!($('zpImg') || {}).checked;
      var q = parseFloat(($('zpQ') || {}).value || '0.8');
      var side = parseInt(($('zpSide') || {}).value || '1920', 10);

      var items = [], before = 0, shrunk = 0;
      for (var i = 0; i < files.length; i++) {
        var f = files[i].f;
        before += f.size;
        say('در حالِ آماده‌کردنِ ' + escapeHtml(f.name) + ' … (' + fa(i + 1) + ' از ' + fa(files.length) + ')');
        var blob = f, name = f.name, date = new Date(f.lastModified || Date.now());
        if (doImg) {
          var s = await shrink(f, side, q);
          if (s) { blob = s; name = jpgName(f.name); shrunk++; }
        }
        items.push({ name: name, blob: blob, date: date });
      }

      var zip = await buildZip(items, function (i, n, nm) {
        say('در حالِ بسته‌بندی ' + escapeHtml(nm) + ' … (' + fa(i + 1) + ' از ' + fa(n) + ')');
      });

      var pct = before ? Math.max(0, Math.round((1 - zip.size / before) * 100)) : 0;
      var today = (window.DatePick && DatePick.today)
        ? (function () { var t = DatePick.today(); return t.jy + '-' + t.jm + '-' + t.jd; })()
        : 'bundle';
      save(zip, 'بسته-' + today + '.zip');

      say('✓ ' + fa(files.length) + ' فایل بسته شد: ' + size(before) + ' ← <b>' + size(zip.size) + '</b>' +
          (pct ? ' (' + fa(pct) + '٪ کمتر)' : '') +
          (shrunk ? ' · ' + fa(shrunk) + ' تصویر کوچک شد' : '') +
          (canDeflate() ? '' : ' · مرورگرِ شما فشرده‌سازی ندارد، فایل‌ها فقط بسته شدند'), 'is-ok');
    } catch (e) {
      console.error('[فشرده‌ساز]', e);
      say('⚠️ ساختنِ بسته نشد. شاید فایل‌ها برای حافظهٔ مرورگر بزرگ‌اند؛ چندتا چندتا امتحان کنید.', 'is-warn');
    } finally {
      busy = false;
      if (go) go.textContent = was;
      render();
    }
  }

  function save(blob, name) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }

  var wired = false;
  function wire() {
    if (!wired) {
      var pick = $('zpFile'), btn = $('zpPick'), drop = $('zpDrop');
      if (btn && pick) btn.addEventListener('click', function () { pick.click(); });
      if (pick) pick.addEventListener('change', function () {
        add(pick.files);
        pick.value = '';
      });

      if (drop) {
        ['dragenter', 'dragover'].forEach(function (e) {
          drop.addEventListener(e, function (ev) {
            ev.preventDefault(); drop.classList.add('is-over');
          });
        });
        ['dragleave', 'drop'].forEach(function (e) {
          drop.addEventListener(e, function (ev) {
            ev.preventDefault(); drop.classList.remove('is-over');
          });
        });
        drop.addEventListener('drop', function (ev) {
          if (ev.dataTransfer && ev.dataTransfer.files) add(ev.dataTransfer.files);
        });
      }

      var sec = $('view-zip');
      if (sec) sec.addEventListener('click', function (e) {
        var b = e.target.closest('[data-zp-del]');
        if (!b) return;
        files.splice(parseInt(b.getAttribute('data-zp-del'), 10), 1);
        render();
      });

      var clear = $('zpClear');
      if (clear) clear.addEventListener('click', function () { files = []; say(''); render(); });

      var go = $('zpGo');
      if (go) go.addEventListener('click', run);

      var img = $('zpImg');
      if (img) img.addEventListener('change', function () {
        var opt = $('zpImgOpts');
        if (opt) opt.hidden = !img.checked;
      });
      wired = true;
    }
    render();
  }

  return { wire: wire, render: render, zip: buildZip, shrink: shrink };
})();

try {
  if (document.getElementById('view-zip')) ZIPPER.wire();
} catch (e) { console.error('[فشرده‌ساز]', e); }
