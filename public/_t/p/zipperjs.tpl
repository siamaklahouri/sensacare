/* ==================== فشرده‌سازِ فایل ====================
   چند فایل را می‌گیرد و یک بستهٔ کم‌حجم می‌دهد.

   پنج تصمیم، و یکی‌شان از همان اولین استفادهٔ واقعی درآمد:

   یک) هیچ‌چیز به سرور نمی‌رود. همه‌اش در خودِ مرورگر انجام می‌شود —
   هم فشرده‌سازی، هم ساختنِ zip. قراردادی که کسی می‌خواهد کوچک کند تا
   ایمیل کند، نباید سرِ راه از سرورِ کسی رد شود.

   دو) zip را خودمان می‌نویسیم، نه با کتابخانهٔ بیرونی. قالبش چهل سال
   است عوض نشده و خودِ مرورگر deflate دارد؛ یک کتابخانهٔ
   سیصدکیلوبایتی از CDN هم صفحه را سنگین می‌کند هم وقتی اینترنت قطع
   است کار نمی‌کند.

   سه) فایلِ از قبل فشرده را «ذخیره» می‌کنیم نه «فشرده»: deflate روی
   یک jpg چند صدم درصد کم می‌کند و وقتِ CPU را می‌خورَد.

   چهار) و این مهم‌ترین است: zip روی عکس و PDF و ویدیو هیچ کاری
   نمی‌کند. اولین بار که این بخش را دادم دستِ کسی، همین شد — چند عکس
   و PDF و ویدیو داد و بسته‌ای گرفت به همان حجمِ قبل، و حق داشت بگوید
   «کار نمی‌کند». تنها چیزی که واقعاً حجم کم می‌کند دوباره‌ساختنِ
   عکس‌هاست، و آن گزینه خاموش بود. پس حالا روشن است، و از اول هم جلوی
   هر فایل نوشته می‌شود چه سرش می‌آید: کوچک می‌شود، یا فقط بسته
   می‌شود. غافلگیری بعد از ساخت، بدترین جای ممکن برای فهمیدنِ این است.

   پنج) بسته که ساخته شد، هم خودش دانلود می‌شود و هم یک دکمهٔ دانلودِ
   ماندگار می‌ماند. دانلودِ خودکار را هر مرورگری ممکن است نگیرد؛
   دکمه‌ای که آدم خودش می‌زند را نه. */
window.ZIPPER = (function () {
  "use strict";

  var files = [];          /* { f: File, out: number|null } */
  var busy = false, url = null, url1 = null;

  function $(id) { return document.getElementById(id); }

  function size(n) {
    n = Number(n) || 0;
    if (n < 1024) return fa(n) + ' بایت';
    if (n < 1024 * 1024) return fa((n / 1024).toFixed(1)) + ' کیلوبایت';
    return fa((n / 1024 / 1024).toFixed(1)) + ' مگابایت';
  }

  /* ---------- اندازه‌ای که کاربر می‌خواهد ---------- */
  var PRESETS = {
    small: { side: 1280, q: 0.6,
             t: 'عکس‌ها تا ۱۲۸۰ پیکسل، کیفیت ۶۰٪ — برای ایمیل و پیام‌رسان' },
    mid:   { side: 1920, q: 0.8,
             t: 'عکس‌ها تا ۱۹۲۰ پیکسل، کیفیت ۸۰٪ — چشم فرقش را نمی‌بیند، حجم چند برابر کم می‌شود' },
    fine:  { side: 3840, q: 0.92,
             t: 'عکس‌ها تا ۳۸۴۰ پیکسل، کیفیت ۹۲٪ — وقتی قرار است چاپ شود' },
    none:  { side: 0, q: 0,
             t: 'عکس‌ها دست‌نخورده می‌مانند؛ فقط همه در یک zip بسته می‌شوند — یعنی حجم تقریباً همان می‌ماند' }
  };
  var pre = 'mid';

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

  var PACKED = /\.(jpe?g|png|gif|webp|avif|heic|heif|mp3|m4a|aac|ogg|mp4|mkv|mov|avi|wmv|webm|zip|rar|7z|gz|xz|bz2|pdf|docx|xlsx|pptx|odt|ods|odp)$/i;
  var IMG = /^image\/(jpeg|png|webp|bmp)$/i;
  var BIG = /\.(mp4|mkv|mov|avi|wmv|webm)$/i;
  var PDF = /\.pdf$/i;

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

  /* نامِ فایل همیشه UTF-8 می‌رود و پرچمِ یازدهم روشن است، وگرنه نامِ
     فارسی در وینرار «ÙØ§ÛŒÙ„» می‌شود. */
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
  async function bitmap(file) {
    try { return await createImageBitmap(file); } catch (e) { }
    /* مرورگرِ قدیمی‌تر: از راهِ img. */
    return await new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); res(im); };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('تصویر خوانده نشد')); };
      im.src = u;
    });
  }

  async function shrink(file, maxSide, quality) {
    if (!IMG.test(file.type || '')) return null;
    if (!maxSide) return null;
    try {
      var bmp = await bitmap(file);
      var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
      if (!w || !h) return null;
      var k = Math.min(1, maxSide / Math.max(w, h));
      var nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(h * k));
      var cv;
      if (typeof OffscreenCanvas === 'function') cv = new OffscreenCanvas(nw, nh);
      else { cv = document.createElement('canvas'); cv.width = nw; cv.height = nh; }
      var cx = cv.getContext('2d');
      cx.drawImage(bmp, 0, 0, nw, nh);
      try { if (bmp.close) bmp.close(); } catch (e) { }
      var blob;
      if (cv.convertToBlob) blob = await cv.convertToBlob({ type: 'image/jpeg', quality: quality });
      else blob = await new Promise(function (res) { cv.toBlob(res, 'image/jpeg', quality); });
      if (!blob) return null;
      /* اگر نسخهٔ تازه بزرگ‌تر شد (عکسِ ریزِ از قبل فشرده)، همان اصلی
         می‌ماند. */
      if (blob.size >= file.size) return null;
      return blob;
    } catch (e) { return null; }
  }

  function jpgName(name) { return String(name).replace(/\.(png|webp|bmp|jpeg)$/i, '.jpg'); }

  /* ---------- نشانهٔ هر فایل و سرنوشتش ---------- */
  function icon(name, type) {
    var n = String(name).toLowerCase();
    if (/^image\//.test(type || '') || /\.(jpe?g|png|gif|webp|avif|heic|heif|bmp|svg)$/.test(n)) return '🖼️';
    if (/\.pdf$/.test(n)) return '📕';
    if (/\.(docx?|rtf|odt)$/.test(n)) return '📝';
    if (/\.(xlsx?|csv|ods)$/.test(n)) return '📊';
    if (/\.(pptx?|odp)$/.test(n)) return '📑';
    if (BIG.test(n)) return '🎬';
    if (/\.(mp3|wav|m4a|aac|ogg)$/.test(n)) return '🎵';
    if (/\.(zip|rar|7z|gz|xz|bz2|tar)$/.test(n)) return '🗄️';
    if (/\.(txt|log|json|xml|md|sql)$/.test(n)) return '📄';
    return '📎';
  }

  function plan(f) {
    if (PRESETS[pre].side && IMG.test(f.type || ''))
      return { k: 'img', t: 'کوچک می‌شود' };
    if (PACKED.test(f.name))
      return { k: 'asis', t: 'از قبل فشرده — فقط بسته می‌شود' };
    return { k: 'zip', t: 'فشرده می‌شود' };
  }

  /* ---------- نما ---------- */
  function render() {
    var box = $('zpList');
    if (!box) return;
    var total = files.reduce(function (a, x) { return a + x.f.size; }, 0);

    box.innerHTML = files.length
      ? files.map(function (x, i) {
          var pl = plan(x.f);
          var after = (x.out != null && x.out !== x.f.size)
            ? '<span class="zp-after">← ' + size(x.out) + '</span>' : '';
          return '<div class="zp-row">' +
            '<span class="zp-ic">' + icon(x.f.name, x.f.type) + '</span>' +
            '<span class="zp-n">' + escapeHtml(x.f.name) + '</span>' +
            '<span class="zp-s">' + size(x.f.size) + after + '</span>' +
            '<span class="zp-tag zp-' + pl.k + '">' + pl.t + '</span>' +
            '<button type="button" class="btn-del" data-zp-del="' + i + '" title="برداشتن">✕</button>' +
          '</div>';
        }).join('')
      : '<div class="zp-empty">فایلی انتخاب نشده — بکشید و این‌جا رها کنید، یا دکمهٔ بالا را بزنید.</div>';

    var c = $('zpCount');
    if (c) c.textContent = files.length ? PLU.n(files.length, 'فایل') + ' · ' + size(total) : '';
    var go = $('zpGo');
    if (go) go.disabled = !files.length || busy;

    var note = $('zpPreNote');
    if (note) note.textContent = PRESETS[pre].t;
    var ps = $('zpPres');
    if (ps) [].slice.call(ps.querySelectorAll('[data-zp-pre]')).forEach(function (b) {
      var on = b.getAttribute('data-zp-pre') === pre;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function clearOut() {
    var el = $('zpOut');
    if (el) { el.className = 'zp-out'; el.innerHTML = ''; }
  }
  function step(t) {
    var el = $('zpOut');
    if (el) { el.className = 'zp-out'; el.innerHTML = '<div class="zp-step">' + t + '</div>'; }
  }
  function warn(t) {
    var el = $('zpOut');
    if (el) { el.className = 'zp-out is-warn'; el.innerHTML = t; }
  }
  function bar(p) {
    var b = $('zpProg'), f = $('zpProgFill');
    if (!b || !f) return;
    b.hidden = p == null;
    f.style.width = Math.max(0, Math.min(100, p || 0)) + '%';
  }

  function add(list) {
    var MAX = 400 * 1024 * 1024;
    var have = files.reduce(function (a, x) { return a + x.f.size; }, 0);
    var skipped = 0;
    [].slice.call(list || []).forEach(function (f) {
      if (!f || !f.size) return;
      if (have + f.size > MAX) { skipped++; return; }
      have += f.size;
      files.push({ f: f, out: null });
    });
    render();
    if (skipped)
      warn('⚠️ ' + PLU.n(skipped, 'فایل') + ' جا نشد: مجموع نباید از ۴۰۰ مگابایت بیشتر شود — ' +
           'همه‌چیز در حافظهٔ مرورگر انجام می‌شود. چندتا چندتا بفرستید.');
    else clearOut();
  }

  /* ---------- نتیجه ---------- */
  function result(r) {
    var pct = r.before ? Math.round((1 - r.after / r.before) * 100) : 0;
    var why = [];

    if (r.imgN)
      why.push('🖼️ ' + PLU.n(r.imgN, 'عکس') + ' کوچک شد: ' + size(r.imgBefore) + ' ← ' + size(r.imgAfter));
    if (r.asisN)
      why.push('📦 ' + PLU.n(r.asisN, 'فایل') + ' از قبل فشرده بود و فقط بسته شد: ' + size(r.asisSize));
    if (r.zipN)
      why.push('🗜️ ' + PLU.n(r.zipN, 'فایل') + ' با deflate فشرده شد');

    if (pct < 5) {
      if (!PRESETS[pre].side && r.imgAvail)
        why.push('<b>عکس‌ها را دست‌نزده گذاشتید.</b> یکی از گزینه‌های بالا را بزنید — ' +
                 'همان عکس‌ها بیشترِ حجم را کم می‌کنند.');
      else if (r.pdfN || r.vidN)
        why.push('<b>PDF و ویدیو را این‌جا نمی‌شود کوچک کرد</b> — فشرده‌سازی‌شان داخلِ خودشان ' +
                 'انجام شده و zip رویشان کاری نمی‌کند.');
    }

    var one = r.single
      ? '<a class="btn btn-ghost btn-sm zp-dl2" id="zpDl2" href="' + r.singleUrl +
        '" download="' + escapeHtml(r.singleName) + '">⬇ فقط خودِ فایلِ کوچک‌شده</a>'
      : '';

    var el = $('zpOut');
    if (!el) return;
    el.className = 'zp-out';
    el.innerHTML =
      '<div class="zp-res">' +
        '<div class="zp-res-big">' +
          '<span class="zp-res-a">' + size(r.before) + '</span>' +
          '<span class="zp-res-ar">←</span>' +
          '<span class="zp-res-b">' + size(r.after) + '</span>' +
        '</div>' +
        '<div class="zp-res-pct' + (pct >= 25 ? ' is-good' : '') + '">' +
          (pct > 0 ? fa(pct) + '٪ کمتر' : 'حجم تغییر نکرد') + '</div>' +
        '<div class="zp-res-n">' + PLU.n(r.n, 'فایل') + ' بسته شد</div>' +
        '<div class="zp-dls">' +
          '<a class="btn btn-brass zp-dl" id="zpDl" href="' + r.url +
            '" download="' + escapeHtml(r.name) + '">⬇ دانلودِ بسته</a>' + one +
        '</div>' +
        (why.length ? '<ul class="zp-why"><li>' + why.join('</li><li>') + '</li></ul>' : '') +
      '</div>';
  }

  async function run() {
    if (busy || !files.length) return;
    busy = true;
    render();
    var go = $('zpGo'), was = go ? go.textContent : '';
    if (go) go.textContent = 'در حال کار…';
    bar(0);

    try {
      var P = PRESETS[pre];
      var r = { n: files.length, before: 0, after: 0, imgN: 0, imgBefore: 0, imgAfter: 0,
                asisN: 0, asisSize: 0, zipN: 0, pdfN: 0, vidN: 0, imgAvail: 0 };
      var items = [], i, f, pl, s;

      for (i = 0; i < files.length; i++) {
        f = files[i].f;
        files[i].out = null;
        r.before += f.size;
        if (IMG.test(f.type || '')) r.imgAvail++;
        if (PDF.test(f.name)) r.pdfN++;
        if (BIG.test(f.name)) r.vidN++;

        step('در حالِ آماده‌کردنِ ' + escapeHtml(f.name) + ' … (' + fa(i + 1) + ' از ' + fa(files.length) + ')');
        bar((i / files.length) * 70);

        var blob = f, name = f.name;
        pl = plan(f);
        if (pl.k === 'img') {
          s = await shrink(f, P.side, P.q);
          if (s) {
            blob = s; name = jpgName(f.name);
            r.imgN++; r.imgBefore += f.size; r.imgAfter += s.size;
            files[i].out = s.size;
          } else { r.asisN++; r.asisSize += f.size; }
        } else if (pl.k === 'asis') { r.asisN++; r.asisSize += f.size; }
        else r.zipN++;

        items.push({ name: name, blob: blob, date: new Date(f.lastModified || Date.now()) });
      }

      var zip = await buildZip(items, function (k, n, nm) {
        step('در حالِ بسته‌بندیِ ' + escapeHtml(nm) + ' … (' + fa(k + 1) + ' از ' + fa(n) + ')');
        bar(70 + ((k + 1) / n) * 30);
      });
      r.after = zip.size;

      var stamp = 'بسته';
      try {
        if (window.DatePick && DatePick.today) {
          var tdy = DatePick.today();
          stamp = 'بسته-' + tdy.jy + '-' + tdy.jm + '-' + tdy.jd;
        }
      } catch (e) { }
      r.name = stamp + '.zip';

      if (url) { try { URL.revokeObjectURL(url); } catch (e) { } }
      url = URL.createObjectURL(zip);
      r.url = url;

      /* یک فایل و یک عکس: شاید اصلاً zip نمی‌خواسته، خودِ عکسِ
         کوچک‌شده را می‌خواسته. */
      if (url1) { try { URL.revokeObjectURL(url1); } catch (e) { } url1 = null; }
      if (items.length === 1 && files[0].out != null) {
        url1 = URL.createObjectURL(items[0].blob);
        r.single = true;
        r.singleUrl = url1;
        r.singleName = items[0].name;
      }

      bar(null);
      result(r);
      save(r.url, r.name);
    } catch (e) {
      console.error('[فشرده‌ساز]', e);
      bar(null);
      warn('⚠️ ساختنِ بسته نشد: ' + escapeHtml(String((e && e.message) || e)) +
           '<br>اگر فایل‌ها بزرگ‌اند، چندتا چندتا امتحان کنید.');
    } finally {
      busy = false;
      if (go) go.textContent = was;
      render();
    }
  }

  function save(u, name) {
    var a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); }, 1000);
  }

  var wired = false;
  function wire() {
    if (!wired) {
      var pick = $('zpFile'), btn = $('zpPick'), drop = $('zpDrop');
      if (btn && pick) btn.addEventListener('click', function (e) {
        e.stopPropagation(); pick.click();
      });
      if (pick) pick.addEventListener('change', function () {
        add(pick.files);
        pick.value = '';
      });
      /* کلِ کادر هم کلیک‌شدنی است: نیمی از آدم‌ها روی خودِ کادر
         می‌زنند، نه روی دکمه. */
      if (drop && pick) drop.addEventListener('click', function (e) {
        if (e.target.closest('#zpPick')) return;
        pick.click();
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
        if (b) {
          files.splice(parseInt(b.getAttribute('data-zp-del'), 10), 1);
          render();
          return;
        }
        var pr = e.target.closest('[data-zp-pre]');
        if (pr) {
          pre = PRESETS[pr.getAttribute('data-zp-pre')] ? pr.getAttribute('data-zp-pre') : 'mid';
          render();
        }
      });

      var clear = $('zpClear');
      if (clear) clear.addEventListener('click', function () {
        files = [];
        clearOut();
        bar(null);
        render();
      });

      var go = $('zpGo');
      if (go) go.addEventListener('click', run);
      wired = true;
    }
    render();
  }

  return { wire: wire, render: render, zip: buildZip, shrink: shrink,
           preset: function (k) { if (PRESETS[k]) { pre = k; render(); } return pre; } };
})();

try {
  if (document.getElementById('view-zip')) ZIPPER.wire();
} catch (e) { console.error('[فشرده‌ساز]', e); }
