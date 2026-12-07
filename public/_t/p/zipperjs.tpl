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
   دکمه‌ای که آدم خودش می‌زند را نه.

   شش) و همین‌ها کافی نبود. اولین فایلی که دستِ کاربر بود یک وردِ
   نودودو مگابایتی بود و همان نودودو مگابایت برگشت — چون docx خودش
   zip است و «از قبل فشرده» حساب می‌شد. ولی نودودو مگابایت وردِ متن
   نیست؛ عکسِ چهارهزارپیکسلیِ دوربین است که کسی وسطِ نامه چسبانده.
   پس فایلِ آفیس را باز می‌کنیم، فقط عکس‌های داخلش را کوچک می‌کنیم و
   دوباره می‌بندیمش — متن و جدول و استایلش بیت‌به‌بیت همان می‌ماند.
   و اگر یک فایلِ تنها داده باشد، دکمهٔ اول خودِ همان فایلِ سبک‌شده
   است نه یک zip که باید بازش کند. */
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

  /* دوباره‌ساختنِ یک تصویر در قالبِ دلخواه. قالبِ خروجی جداگانه
     گرفته می‌شود چون عکسِ داخلِ فایلِ ورد باید در همان قالبِ خودش
     برگردد: نامِ فایل و [Content_Types].xml می‌گویند png، و اگر
     بایت‌های jpeg را زیرِ نامِ png بگذاریم، ورد عکس را خراب نشان
     می‌دهد. */
  async function reshape(src, outType, maxSide, quality) {
    var bmp = await bitmap(src);
    var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    if (!w || !h) return null;
    var k = Math.min(1, maxSide / Math.max(w, h));
    /* png که کوچک‌تر نمی‌شود، دوباره‌ساختنش بی‌فایده است و فقط وقت
       می‌برد؛ jpeg را ولی با کیفیتِ کمتر هم می‌شود سبک کرد. */
    if (k === 1 && outType === 'image/png') return null;
    var nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(h * k));
    var cv;
    if (typeof OffscreenCanvas === 'function') cv = new OffscreenCanvas(nw, nh);
    else { cv = document.createElement('canvas'); cv.width = nw; cv.height = nh; }
    var cx = cv.getContext('2d');
    cx.drawImage(bmp, 0, 0, nw, nh);
    try { if (bmp.close) bmp.close(); } catch (e) { }
    if (cv.convertToBlob) return await cv.convertToBlob({ type: outType, quality: quality });
    return await new Promise(function (res) { cv.toBlob(res, outType, quality); });
  }

  async function shrink(file, maxSide, quality) {
    if (!IMG.test(file.type || '')) return null;
    if (!maxSide) return null;
    try {
      var blob = await reshape(file, 'image/jpeg', maxSide, quality);
      if (!blob) return null;
      /* اگر نسخهٔ تازه بزرگ‌تر شد (عکسِ ریزِ از قبل فشرده)، همان اصلی
         می‌ماند. */
      if (blob.size >= file.size) return null;
      return blob;
    } catch (e) { return null; }
  }

  function jpgName(name) { return String(name).replace(/\.(png|webp|bmp|jpeg)$/i, '.jpg'); }

  /* ---------- داخلِ فایلِ آفیس ----------
     یک فایلِ وردِ ۹۲ مگابایتی، ۹۲ مگابایت متن نیست. docx و xlsx و
     pptx خودشان zip‌اند و حجمشان تقریباً همیشه از عکس‌هایی است که
     داخلشان نشسته — عکسِ چهارهزارپیکسلیِ دوربین که کسی وسطِ یک نامه
     چسبانده و ورد همان‌طور خام نگهش داشته.

     پس بازش می‌کنیم، فقط عکس‌های داخلش را کوچک می‌کنیم، و دوباره
     می‌بندیمش. بقیهٔ چیزهایش بیت‌به‌بیت همان می‌ماند: متن، استایل،
     جدول، امضا. اسمِ هیچ ورودی‌ای هم عوض نمی‌شود، وگرنه ارجاع‌های
     داخلِ XML می‌شکنند و ورد فایل را خراب می‌خواند. */
  function u16(a, i) { return a[i] | (a[i + 1] << 8); }
  function u32(a, i) { return (a[i] | (a[i + 1] << 8) | (a[i + 2] << 16)) + a[i + 3] * 16777216; }

  function fromDos(time, date) {
    try {
      return new Date(1980 + ((date >> 9) & 127), ((date >> 5) & 15) - 1, (date & 31) || 1,
                      (time >> 11) & 31, (time >> 5) & 63, (time & 31) * 2);
    } catch (e) { return new Date(); }
  }

  /* فهرستِ ورودی‌ها از «دفترِ مرکزی» خوانده می‌شود، نه از هدرِ خودِ
     هر ورودی: بعضی zip‌سازها اندازه را در هدر صفر می‌گذارند و بعدِ
     داده می‌نویسند، و آن‌وقت هدر چیزی نمی‌گوید. */
  function readZip(a) {
    var lim = Math.max(0, a.length - 66000), end = -1, i;
    for (i = a.length - 22; i >= lim; i--)
      if (a[i] === 0x50 && a[i + 1] === 0x4b && a[i + 2] === 0x05 && a[i + 3] === 0x06) { end = i; break; }
    if (end < 0) return null;
    var n = u16(a, end + 10), cdOff = u32(a, end + 16);
    if (n === 0xFFFF || cdOff === 0xFFFFFFFF || !n) return null;   /* ZIP64: دست نمی‌زنیم */
    var out = [], p = cdOff, dec = new TextDecoder('utf-8');
    for (var k = 0; k < n; k++) {
      if (u32(a, p) !== 0x02014b50) return null;
      var nl = u16(a, p + 28), el = u16(a, p + 30), cl = u16(a, p + 32);
      out.push({
        name: dec.decode(a.subarray(p + 46, p + 46 + nl)),
        method: u16(a, p + 10), time: u16(a, p + 12), date: u16(a, p + 14),
        csize: u32(a, p + 20), usize: u32(a, p + 24), lo: u32(a, p + 42)
      });
      p += 46 + nl + el + cl;
    }
    for (i = 0; i < out.length; i++) {
      var e = out[i];
      if (u32(a, e.lo) !== 0x04034b50) return null;
      e.data = e.lo + 30 + u16(a, e.lo + 26) + u16(a, e.lo + 28);
      if (e.data + e.csize > a.length) return null;
    }
    return out;
  }

  async function entryBytes(a, e) {
    var raw = a.subarray(e.data, e.data + e.csize);
    if (e.method === 0) return raw;
    if (e.method !== 8) return null;
    try {
      var ds = new DecompressionStream('deflate-raw');
      var ab = await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer();
      return new Uint8Array(ab);
    } catch (err) { return null; }
  }

  /* ---------- PDF ----------
     PDFِ اسکن‌شده تقریباً همیشه از چند عکسِ بزرگ ساخته شده و حجمش از
     همان‌هاست؛ یک برگِ اسکنِ A4 به‌راحتی دو مگابایت می‌شود. راهِ
     کم‌کردنش این است که هر صفحه را دوباره بکشیم و به‌عنوان یک تصویرِ
     سبک بگذاریم سرِ جایش.

     ولی این کار متنِ قابلِ انتخاب را می‌بَرد. برای همین فقط روی سندی
     انجام می‌شود که متنی ندارد — یعنی خودش از اول اسکن بوده و چیزی
     برای ازدست‌دادن نیست. PDFِ متنی دست‌نخورده می‌ماند و خودمان هم
     می‌گوییم چرا: تصویری‌کردنش هم حجمش را کم نمی‌کند، هم متنش را
     می‌گیرد.

     و یک مرزِ دیگر: اگر نتیجه دستِ‌کم چهل درصد سبک‌تر نشد، همان
     اصلی می‌ماند. */
  var pdfReady = null;
  function pdfLib() {
    if (pdfReady) return pdfReady;
    pdfReady = (async function () {
      if (!window.pdfjsLib) {
        if (typeof loadScriptOnce === 'function') await loadScriptOnce('/v/pdf.min.js', 25000);
        else await new Promise(function (res, rej) {
          var s = document.createElement('script');
          s.src = '/v/pdf.min.js';
          s.onload = res;
          s.onerror = function () { rej(new Error('pdf.js نیامد')); };
          document.head.appendChild(s);
        });
      }
      if (!window.pdfjsLib) throw new Error('pdf.js نیامد');
      try { pdfjsLib.GlobalWorkerOptions.workerSrc = '/v/pdf.worker.min.js'; } catch (e) { }
      return window.pdfjsLib;
    })();
    return pdfReady;
  }

  /* یک PDF ساده و درست: برای هر صفحه یک تصویرِ jpeg تمام‌صفحه.
     بایت‌های jpeg همان‌طور خام می‌روند (DCTDecode)، پس دوباره فشرده
     نمی‌شوند و چیزی از کیفیت کم نمی‌شود. */
  function pdfFromJpegs(pages) {
    var enc = new TextEncoder();
    var parts = [], len = 0, off = {};
    function put(x) {
      var b = (typeof x === 'string') ? enc.encode(x) : x;
      parts.push(b); len += b.length;
    }
    function obj(n, dict, stream) {
      off[n] = len;
      put(n + ' 0 obj\n' + dict + '\n');
      if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); }
      put('endobj\n');
    }

    put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
                        0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0a]));   /* %PDF-1.4 و نشانهٔ دودویی */

    var kids = [], i;
    for (i = 0; i < pages.length; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [ ' + kids.join(' ') + ' ] /Count ' + pages.length + ' >>');

    for (i = 0; i < pages.length; i++) {
      var pg = pages[i], base = 3 + i * 3;
      var W = Math.max(1, Math.round(pg.pw)), H = Math.max(1, Math.round(pg.ph));
      var draw = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
      obj(base, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + ']' +
                ' /Resources << /XObject << /Im0 ' + (base + 1) + ' 0 R >> >>' +
                ' /Contents ' + (base + 2) + ' 0 R >>');
      obj(base + 1, '<< /Type /XObject /Subtype /Image /Width ' + pg.w + ' /Height ' + pg.h +
                    ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
                    pg.bytes.length + ' >>', pg.bytes);
      obj(base + 2, '<< /Length ' + draw.length + ' >>', draw);
    }

    var count = 2 + pages.length * 3;
    var xref = len;
    var tbl = 'xref\n0 ' + (count + 1) + '\n0000000000 65535 f \n';
    for (i = 1; i <= count; i++)
      tbl += String(off[i]).padStart(10, '0') + ' 00000 n \n';
    put(tbl);
    put('trailer\n<< /Size ' + (count + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');

    return new Blob(parts, { type: 'application/pdf' });
  }

  async function squeezePdf(file, maxSide, quality, onStep) {
    if (!PDF.test(file.name) || !maxSide) return null;
    try {
      var lib = await pdfLib();
      var data = new Uint8Array(await file.arrayBuffer());
      var doc = await lib.getDocument({ data: data, disableFontFace: true }).promise;
      var n = doc.numPages || 0;
      if (!n || n > 300) return { skip: 'big' };

      /* اول متن: اگر سند متن دارد، تصویری‌کردنش خیانت است. */
      var chars = 0, i, pg;
      for (i = 1; i <= n; i++) {
        pg = await doc.getPage(i);
        var tc = await pg.getTextContent();
        for (var j = 0; j < tc.items.length; j++)
          chars += String(tc.items[j].str || '').replace(/\s/g, '').length;
        try { pg.cleanup(); } catch (e) { }
        if (chars > 60 * n) break;
      }
      if (chars > 60 * n) { try { await doc.destroy(); } catch (e) { } return { skip: 'text' }; }

      var pages = [];
      for (i = 1; i <= n; i++) {
        if (onStep) onStep(i, n);
        pg = await doc.getPage(i);
        var v1 = pg.getViewport({ scale: 1 });
        var sc = maxSide / Math.max(v1.width, v1.height);
        if (!(sc > 0)) sc = 1;
        sc = Math.max(0.2, Math.min(3, sc));
        var vp = pg.getViewport({ scale: sc });
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.ceil(vp.width));
        cv.height = Math.max(1, Math.ceil(vp.height));
        var cx = cv.getContext('2d');
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, cv.width, cv.height);
        await pg.render({ canvasContext: cx, viewport: vp }).promise;
        var blob = await new Promise(function (res) { cv.toBlob(res, 'image/jpeg', quality); });
        if (!blob) { try { await doc.destroy(); } catch (e) { } return null; }
        pages.push({ bytes: new Uint8Array(await blob.arrayBuffer()),
                     w: cv.width, h: cv.height, pw: v1.width, ph: v1.height });
        try { pg.cleanup(); } catch (e) { }
      }
      try { await doc.destroy(); } catch (e) { }

      var out = pdfFromJpegs(pages);
      if (out.size > file.size * 0.6) return { skip: 'nogain' };
      return { blob: out, pages: pages.length };
    } catch (e) {
      console.error('[PDF]', e);
      return null;
    }
  }

  var OFFICE = /\.(docx|xlsx|pptx)$/i;
  var MEDIA = /(^|\/)media\/[^/]+\.(jpe?g|png)$/i;

  async function squeezeOffice(file, maxSide, quality, onStep) {
    if (!OFFICE.test(file.name) || !maxSide) return null;
    try {
      var a = new Uint8Array(await file.arrayBuffer());
      var ents = readZip(a);
      if (!ents) return null;
      var items = [], changed = 0;
      for (var i = 0; i < ents.length; i++) {
        var e = ents[i];
        var bytes = await entryBytes(a, e);
        if (bytes == null) return null;      /* روشی که نمی‌شناسیم: کلِ فایل دست‌نخورده */
        var blob = new Blob([bytes]);
        /* عکسِ ریز را رد می‌کنیم: نشانه و لوگو و آیکن، هم سودی
           ندارند هم کیفیتشان حساس است. */
        if (MEDIA.test(e.name) && bytes.length > 60 * 1024) {
          var png = /\.png$/i.test(e.name);
          var type = png ? 'image/png' : 'image/jpeg';
          if (onStep) onStep(e.name, i, ents.length);
          try {
            var s = await reshape(new Blob([bytes], { type: type }), type, maxSide, quality);
            if (s && s.size < bytes.length) { blob = s; changed++; }
          } catch (err) { }
        }
        items.push({ name: e.name, blob: blob, date: fromDos(e.time, e.date) });
      }
      if (!changed) return null;
      var out = await buildZip(items);
      if (out.size >= file.size) return null;
      return { blob: out, changed: changed };
    } catch (err) {
      console.error('[آفیس]', err);
      return null;
    }
  }

  /* ---------- سرور ----------
     آن‌چه حجمِ یک فایلِ واقعی را گرفته، چیزی است که مرورگر نمی‌تواند
     بازش کند: عکسِ emf که از آفیس کپی شده، تصویرِ اسکن داخلِ PDF،
     ویدیو. پس خودِ کار روی سرورِ همین کارتابل انجام می‌شود، با
     Ghostscript و ImageMagick و LibreOffice.

     اگر سرور این ابزارها را نداشت یا کار نکرد، همان راهِ داخلِ
     مرورگر می‌ماند — که برای عکس خوب است. هیچ‌وقت دستِ کاربر خالی
     نمی‌ماند. */
  var CAPS = null, lastWhy = '';
  var SRV_MAX = 150 * 1024 * 1024;

  async function loadCaps() {
    if (CAPS) return CAPS;
    try {
      var r = await fetch(KARTABL_API + '/squeeze/caps', { credentials: 'same-origin' });
      CAPS = r.ok ? await r.json() : {};
    } catch (e) { CAPS = {}; }
    if (CAPS && CAPS.max) SRV_MAX = CAPS.max;
    return CAPS;
  }

  function extOf(name) {
    return (String(name).match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
  }
  function swapExt(name, ext) {
    return String(name).replace(/\.[a-z0-9]+$/i, '') + '.' + ext;
  }

  var SRV_IMG = /^(jpe?g|png|webp|bmp|tiff?)$/;
  var SRV_OFF = /^(docx|docm|dotx|dotm|xlsx|xlsm|xltx|pptx|pptm|potx|ppsx|odt|ods|odp)$/;
  var SRV_VID = /^(mp4|mkv|mov|avi|webm|wmv|m4v)$/;

  function srvKind(f) {
    if (!CAPS) return '';
    var e = extOf(f.name);
    if (f.size > SRV_MAX) return '';
    var pic = CAPS.convert || CAPS.ffmpeg;
    if (SRV_IMG.test(e)) return pic ? 'img' : '';
    if (SRV_OFF.test(e)) return pic ? 'office' : '';
    if (e === 'pdf') return CAPS.gs ? 'pdf' : '';
    if (SRV_VID.test(e)) return CAPS.ffmpeg ? 'video' : '';
    return '';
  }

  /* چرا سرور این فایل را برنداشت. تا دیروز هیچ‌چیز گفته نمی‌شد و
     فایل فوری و دست‌نخورده برمی‌گشت؛ کاربر درست می‌گفت «کار
     نمی‌کند»، ولی هیچ‌جا ننوشته بود که ابزارِ لازم روی سرور نصب
     نیست. */
  function srvWhyNot(f) {
    if (!CAPS) return '';
    var e = extOf(f.name);
    var pic = CAPS.convert || CAPS.ffmpeg;
    if (f.size > SRV_MAX)
      return 'از سقفِ ' + size(SRV_MAX) + ' بزرگ‌تر است';
    if ((SRV_IMG.test(e) || SRV_OFF.test(e)) && !pic)
      return 'ImageMagick روی سرور نصب نیست';
    if (e === 'pdf' && !CAPS.gs)
      return 'Ghostscript روی سرور نصب نیست';
    if (SRV_VID.test(e) && !CAPS.ffmpeg)
      return 'ffmpeg روی سرور نصب نیست';
    return '';
  }

  /* با XMLHttpRequest و نه fetch، فقط به‌خاطرِ یک چیز: fetch نمی‌گوید
     آپلود کجاست. یک فایلِ نودمگابایتی روی اینترنتِ معمولی دو دقیقه
     بالا می‌رود و در این دو دقیقه هیچ‌چیز روی صفحه تکان نمی‌خورد —
     و کاربر درست حدس می‌زند که چیزی گیر کرده. */
  function srvSqueeze(f, onPct) {
    return new Promise(function (resolve) {
      try {
        var q = '?ext=' + encodeURIComponent(extOf(f.name)) + '&pre=' + encodeURIComponent(pre);
        var x = new XMLHttpRequest();
        x.open('POST', KARTABL_API + '/squeeze' + q, true);
        x.withCredentials = true;
        x.responseType = 'blob';
        x.setRequestHeader('Content-Type', 'application/octet-stream');
        if (x.upload && onPct) x.upload.onprogress = function (e) {
          if (e.lengthComputable) onPct(e.loaded / e.total);
        };
        x.onload = function () {
          /* ۴۱۳ از خودِ nginx می‌آید، نه از برنامه: یعنی وب‌سرورِ
             جلویی فایل را پیش از رسیدن رد کرده. این را باید گفت،
             وگرنه فقط دیده می‌شود که فایل فوری و دست‌نخورده
             برگشت. */
          if (x.status === 413) {
            lastWhy = 'وب‌سرور فایل‌های بزرگ را رد می‌کند (سقفِ آپلودِ nginx)';
            return resolve(null);
          }
          if (x.status !== 200 || x.getResponseHeader('X-Squeeze') !== 'ok')
            return resolve(null);
          var blob = x.response;
          if (!blob || !blob.size || blob.size >= f.size) return resolve(null);
          resolve({ blob: blob,
                    name: swapExt(f.name, x.getResponseHeader('X-Squeeze-Ext') || extOf(f.name)) });
        };
        x.onerror = function () { resolve(null); };
        x.onabort = function () { resolve(null); };
        x.send(f);
      } catch (e) {
        console.error('[فشرده‌ساز]', e);
        resolve(null);
      }
    });
  }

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
    if (PRESETS[pre].side) {
      var sk = srvKind(f);
      if (sk === 'img') return { k: 'simg', t: 'کوچک می‌شود' };
      if (sk === 'office') return { k: 'soffice', t: 'عکس‌های داخلش کوچک می‌شوند' };
      if (sk === 'pdf') return { k: 'spdf', t: 'تصویرهایش سبک می‌شوند' };
      if (sk === 'video') return { k: 'svideo', t: 'دوباره کدگذاری می‌شود — طول می‌کشد' };
      /* برچسبِ جلوی فایل همیشه می‌گوید چه اتفاقی می‌افتد، نه این‌که
         چه چیزی روی سرور نصب نیست: وقتی سرور نمی‌تواند، مرورگر باز
         هم عکس‌های داخلِ فایلِ ورد را کوچک می‌کند و کار انجام
         می‌شود. دلیلِ نرفتن به سرور جایش در کادرِ نتیجه است، آن هم
         فقط اگر حجم واقعاً کم نشده باشد. */
      if (IMG.test(f.type || '')) return { k: 'img', t: 'کوچک می‌شود' };
      if (OFFICE.test(f.name)) return { k: 'office', t: 'عکس‌های داخلش کوچک می‌شوند' };
      if (PDF.test(f.name)) return { k: 'pdf', t: 'اگر اسکن باشد، سبک می‌شود' };
      if (SRV_VID.test(extOf(f.name)))
        return { k: 'asis', t: 'ویدیو را این‌جا نمی‌شود کوچک کرد' };
    }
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
    /* توانِ سرور را همین‌جا می‌پرسیم، نه هنگامِ ساختِ صفحه: یک
       درخواستِ اضافه در لحظهٔ باز شدنِ کارتابل، بارگذاری را عقب
       می‌اندازد و به‌دردِ کسی هم نمی‌خورد که فایلی نداده. برچسبِ جلوی
       هر فایل تا رسیدنِ جواب یک لحظه راهِ مرورگر را می‌گوید و بعد
       خودش را درست می‌کند. */
    loadCaps().then(function () { render(); });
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
    if (r.offN)
      why.push('📝 ' + PLU.n(r.offN, 'فایلِ آفیس') + ' از داخل کوچک شد: ' +
               size(r.offBefore) + ' ← ' + size(r.offAfter) + ' — متن و جدولش دست‌نخورده است');
    if (r.vidN2)
      why.push('🎬 ' + PLU.n(r.vidN2, 'ویدیو') + ' دوباره کدگذاری شد: ' +
               size(r.vidBefore) + ' ← ' + size(r.vidAfter));
    if (r.pdfN)
      why.push('📕 ' + PLU.n(r.pdfN, 'PDFِ اسکن‌شده') + ' سبک شد: ' +
               size(r.pdfBefore) + ' ← ' + size(r.pdfAfter) +
               ' — صفحه‌هایش تصویر شدند، پس متنش قابلِ انتخاب نیست');
    if (r.pdfText)
      why.push('📕 ' + PLU.n(r.pdfText, 'PDF') + ' متنی بود و دست‌نخورده ماند — ' +
               'تصویری‌کردنش هم حجمش را کم نمی‌کند، هم متنش را می‌گیرد');
    if (r.asisN)
      why.push('📦 ' + PLU.n(r.asisN, 'فایل') + ' از قبل فشرده بود و فقط بسته شد: ' + size(r.asisSize));
    if (r.zipN)
      why.push('🗜️ ' + PLU.n(r.zipN, 'فایل') + ' با deflate فشرده شد');

    if (pct < 5) {
      if (!PRESETS[pre].side && (r.imgAvail || r.offSeen))
        why.push('<b>عکس‌ها را دست‌نزده گذاشتید.</b> یکی از گزینه‌های بالا را بزنید — ' +
                 'همان عکس‌ها بیشترِ حجم را کم می‌کنند.');
      else if (r.srvWhy)
        why.push('<b>' + escapeHtml(r.srvWhy) + '.</b> تا نصب نشود، این بخش فقط می‌تواند ' +
                 'عکس‌های ساده را در خودِ مرورگر کوچک کند. ' +
                 'نصبش: <code>bash server/squeeze-tools.sh</code> روی سرور.');
      else if (r.offSeen && !r.offN)
        why.push('<b>داخلِ فایلِ آفیس عکسی برای کوچک‌کردن نبود.</b> حجمش از جای دیگری است — ' +
                 'مثلاً نمودار یا فایلِ جاسازی‌شده — و آن را این‌جا نمی‌شود کم کرد.');
      else if (r.vidN)
        why.push('<b>ویدیو را این‌جا نمی‌شود کوچک کرد</b> — فشرده‌سازی‌اش داخلِ خودش انجام شده ' +
                 'و zip رویش کاری نمی‌کند. برای ویدیو ابزارِ خودش لازم است.');
      else if (r.pdfNo)
        why.push('<b>این PDF سبک‌تر نشد</b> — یا از اول کم‌حجم بوده، یا صفحه‌هایش آن‌قدر ' +
                 'پُرجزئیات‌اند که تصویرشان هم همان‌قدر می‌شود.');
    }

    var fileBtn = r.single
      ? '<a class="btn ' + (r.first === 'file' ? 'btn-brass' : 'btn-ghost btn-sm') + ' zp-dl2" ' +
        'id="zpDl2" href="' + r.singleUrl + '" download="' + escapeHtml(r.singleName) + '">' +
        (r.first === 'file' ? '<svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> دانلودِ فایلِ کوچک‌شده' : '<svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> فقط خودِ فایلِ کوچک‌شده') + '</a>'
      : '';
    var zipBtn = '<a class="btn ' + (r.first === 'file' ? 'btn-ghost btn-sm' : 'btn-brass') + ' zp-dl" ' +
      'id="zpDl" href="' + r.url + '" download="' + escapeHtml(r.name) + '"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> دانلودِ بسته</a>';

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
          (r.first === 'file' ? fileBtn + zipBtn : zipBtn + fileBtn) +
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
                pdfSeen: 0,
                offN: 0, offBefore: 0, offAfter: 0, offSeen: 0,
                pdfN: 0, pdfBefore: 0, pdfAfter: 0, pdfText: 0, pdfNo: 0,
                vidN2: 0, vidBefore: 0, vidAfter: 0,
                srvWhy: '',
                asisN: 0, asisSize: 0, zipN: 0, vidN: 0, imgAvail: 0 };
      var items = [], i, f, pl, s;

      for (i = 0; i < files.length; i++) {
        f = files[i].f;
        files[i].out = null;
        r.before += f.size;
        if (IMG.test(f.type || '')) r.imgAvail++;
        if (OFFICE.test(f.name)) r.offSeen++;
        if (!r.srvWhy) r.srvWhy = srvWhyNot(f);
        if (PDF.test(f.name)) r.pdfSeen++;
        if (BIG.test(f.name)) r.vidN++;

        step('در حالِ آماده‌کردنِ ' + escapeHtml(f.name) + ' … (' + fa(i + 1) + ' از ' + fa(files.length) + ')');
        bar((i / files.length) * 70);

        var blob = f, name = f.name;
        pl = plan(f);
        if (pl.k.charAt(0) === 's' && pl.k !== 'simgx') {
          var who = escapeHtml(f.name) + ' … (' + fa(i + 1) + ' از ' + fa(files.length) + ')';
          var base = (i / files.length) * 70;
          var span = (1 / files.length) * 70;
          step('در حالِ فرستادنِ ' + who);
          var sv = await srvSqueeze(f, function (pct) {
            /* تا وقتی فایل بالا می‌رود، نوار دوسومِ سهمِ همین فایل را
               می‌رود؛ یک‌سومِ باقی مالِ خودِ کارِ سرور است. */
            bar(base + span * pct * 0.66);
            step(pct < 0.999
              ? 'در حالِ فرستادنِ ' + who + ' — ' + fa(Math.round(pct * 100)) + '٪'
              : 'روی سرور، در حالِ کم‌کردنِ حجمِ ' + who);
          });
          if (sv) {
            blob = sv.blob; name = sv.name;
            files[i].out = sv.blob.size;
            if (pl.k === 'simg') { r.imgN++; r.imgBefore += f.size; r.imgAfter += sv.blob.size; }
            else if (pl.k === 'soffice') { r.offN++; r.offBefore += f.size; r.offAfter += sv.blob.size; }
            else if (pl.k === 'spdf') { r.pdfN++; r.pdfBefore += f.size; r.pdfAfter += sv.blob.size; }
            else { r.vidN2++; r.vidBefore += f.size; r.vidAfter += sv.blob.size; }
            items.push({ name: name, blob: blob, date: new Date(f.lastModified || Date.now()) });
            continue;
          }
          /* سرور نتوانست: همان راهِ مرورگر، تا دستِ کاربر خالی نماند. */
          pl = { k: pl.k === 'simg' ? 'img' : pl.k === 'soffice' ? 'office'
                   : pl.k === 'spdf' ? 'pdf' : 'asis' };
        }
        if (pl.k === 'img') {
          s = await shrink(f, P.side, P.q);
          if (s) {
            blob = s; name = jpgName(f.name);
            r.imgN++; r.imgBefore += f.size; r.imgAfter += s.size;
            files[i].out = s.size;
          } else { r.asisN++; r.asisSize += f.size; }
        } else if (pl.k === 'office') {
          var o = await squeezeOffice(f, P.side, P.q, function (nm, k, tot) {
            step('در حالِ کوچک‌کردنِ عکس‌های داخلِ ' + escapeHtml(f.name) +
                 ' … (' + fa(k + 1) + ' از ' + fa(tot) + ')');
          });
          if (o) {
            blob = o.blob;
            r.offN++; r.offBefore += f.size; r.offAfter += o.blob.size;
            files[i].out = o.blob.size;
          } else { r.asisN++; r.asisSize += f.size; }
        } else if (pl.k === 'pdf') {
          var d = await squeezePdf(f, P.side, P.q, function (k, tot) {
            step('در حالِ سبک‌کردنِ ' + escapeHtml(f.name) +
                 ' … صفحهٔ ' + fa(k) + ' از ' + fa(tot));
          });
          if (d && d.blob) {
            blob = d.blob;
            r.pdfN++; r.pdfBefore += f.size; r.pdfAfter += d.blob.size;
            files[i].out = d.blob.size;
          } else {
            if (d && d.skip === 'text') r.pdfText++;
            else r.pdfNo++;
            r.asisN++; r.asisSize += f.size;
          }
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

      /* یک فایلِ تنها که کوچک شده: چیزی که آدم می‌خواهد خودِ همان
         فایلِ سبک‌شده است، نه یک zip که باید بازش کند. پس دکمهٔ اول
         همان می‌شود. */
      r.first = r.single ? 'file' : 'zip';

      if (lastWhy && !r.srvWhy) r.srvWhy = lastWhy;
      lastWhy = '';
      bar(null);
      result(r);
      if (r.first === 'file') save(r.singleUrl, r.singleName);
      else save(r.url, r.name);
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
