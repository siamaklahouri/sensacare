/* ==================== سیستم‌ها ====================
   فهرستِ کامپیوترهای شرکت — و هر فهرستِ دیگری که کاربر در اکسلش
   دارد.

   این بخش یک بار عوض شد و دلیلش مهم است: پیش از این هفت ستونِ ثابت
   داشت (شخص، یوزر، نامِ سیستم، ایمیل، آی‌پی، پردازنده، رم) و موقعِ
   خواندنِ اکسل فقط همان‌ها را برمی‌داشت. هر ستونِ دیگری که در فایل
   بود — شمارهٔ اموال، اتاق، تاریخِ تحویل، هر چیزی — بی‌صدا دور
   ریخته می‌شد، و کاربر باید سرستون‌هایش را با نام‌هایی که ما
   می‌شناختیم می‌نوشت. یعنی کاربر باید خودش را به برنامه نزدیک
   می‌کرد، نه برعکس.

   حالا برعکس است:

   یک) سرستون‌ها از سطرِ اولِ خودِ فایل خوانده می‌شوند. هر چه آن‌جا
       نوشته شده، همان ستونِ جدول می‌شود. هیچ نامی لازم نیست حدس زده
       یا بازنویسی شود.

   دو) اگر فایل چند برگه داشته باشد، هر برگه یک جدولِ جداست و
       نامشان بالای بخش می‌آید تا بشود بینشان جابه‌جا شد.

   و آن چیزی که از قبل می‌ارزید نگه داشته شد: آی‌پی و یوزرِ تکراری
   هنوز قرمز می‌شوند. فقط حالا ستونش از روی نامِ سرستون شناخته
   می‌شود (SCHEMA پایین)، نه از روی یک کلیدِ ثابت. برگه‌ای که ستونِ
   آی‌پی ندارد، این نشانه را هم ندارد — و این درست است.

   شکلِ داده:
     state.systems = { v:2, at:0, sheets:[ {id, t, cols:[{k,t}], rows:[{}]} ] }
   کارتابل‌های قدیمی آرایهٔ ساده دارند؛ همان‌جا به یک برگه تبدیل
   می‌شود، با همان کلیدها، پس هیچ ردیف و هیچ یادداشتی گم نمی‌شود. */
window.SYSTEMS = (function () {
  "use strict";

  /* ستون‌های کارتابل‌های قدیمی. فقط برای مهاجرت و فایلِ نمونه. */
  var LEGACY = [
    { k: 'person', t: 'شخص' },
    { k: 'user',   t: 'یوزر' },
    { k: 'name',   t: 'اسمِ سیستم' },
    { k: 'email',  t: 'ایمیل' },
    { k: 'ip',     t: 'آی‌پی' },
    { k: 'cpu',    t: 'مدلِ پردازنده' },
    { k: 'ram',    t: 'رم (GB)' }
  ];

  /* دیگر برای «نگاشتِ» ستون‌ها نیست — ستون‌ها از خودِ فایل می‌آیند.
     این‌جا فقط برای شناختنِ نقشِ یک ستون است: کدام ستون آی‌پی است تا
     تکراری‌اش قرمز شود، کدام رم است تا جمع بسته شود. اگر نشناسد،
     ستون مثلِ یک ستونِ معمولیِ متنی رفتار می‌کند و چیزی خراب
     نمی‌شود. */
  var SCHEMA = [
    { k: 'person', as: ['شخص', 'نام و نام خانوادگی', 'نامِ شخص', 'نام شخص', 'کارمند', 'نام',
                        'Person', 'Owner', 'Employee', 'Full Name'] },
    { k: 'user',   as: ['یوزر', 'نام کاربری', 'یوزرنیم', 'Username', 'User', 'Login', 'Account'] },
    { k: 'name',   as: ['اسمِ سیستم', 'اسم سیستم', 'نام سیستم', 'نام کامپیوتر',
                        'Computer Name', 'System Name', 'Hostname', 'PC'] },
    { k: 'email',  as: ['ایمیل', 'پست الکترونیک', 'Email', 'E-Mail', 'Mail'] },
    { k: 'ip',     as: ['آی‌پی', 'ای پی', 'آدرس آی پی', 'IP', 'IP Address'] },
    { k: 'cpu',    as: ['مدلِ پردازنده', 'مدل پردازنده', 'پردازنده', 'سی پی یو',
                        'CPU', 'Processor', 'CPU Model'] },
    { k: 'ram',    as: ['رم', 'رم (GB)', 'حافظه', 'RAM', 'Memory'] }
  ];

  var q = '';

  function txt(v) { return String(v == null ? '' : v).trim(); }
  function norm(v) {
    try { if (window.XMap && XMap.norm) return XMap.norm(v); } catch (e) { }
    return txt(v).toLowerCase();
  }
  function esc(v) {
    try { return escapeHtml(v); } catch (e) { }
    return txt(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                 .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function rn() { try { return window.ROWNOTE || null; } catch (e) { return null; } }
  function uid() { return 's-' + Math.random().toString(36).slice(2, 9); }

  /* نقشِ یک سرستون: 'ip'، 'ram'، … یا null. */
  function roleOf(label) {
    var n = norm(label);
    if (!n) return null;
    for (var i = 0; i < SCHEMA.length; i++) {
      var a = SCHEMA[i].as;
      for (var j = 0; j < a.length; j++) if (norm(a[j]) === n) return SCHEMA[i].k;
    }
    return null;
  }

  /* ---------- دفتر و برگه‌ها ---------- */

  /* یک بار برای همیشه: هر شکلی که از قبل مانده باشد به شکلِ تازه
     برمی‌گردد، بی‌آن‌که چیزی دور ریخته شود. */
  function book() {
    var st = null;
    try { st = state; } catch (e) { st = null; }
    if (!st) return { v: 2, at: 0, sheets: [] };
    var b = st.systems;
    if (Array.isArray(b)) {
      /* مهاجرت یک‌طرفه است و روی دادهٔ زنده اتفاق می‌افتد. آزموده شده،
         ولی «آزموده شده» برای دادهٔ کسی که پشتش کار است کافی نیست.
         پس پیش از تبدیل، همان آرایه دست‌نخورده کنار گذاشته می‌شود —
         و بخش خودش می‌گوید که هست و می‌شود گرفتش. نسخهٔ پشتیبانی که
         کسی از وجودش خبر ندارد، پشتیبان نیست. */
      try {
        if (b.length && !st.systemsV1)
          st.systemsV1 = { at: Date.now(), n: b.length, rows: JSON.parse(JSON.stringify(b)) };
      } catch (e) { }
      b = { v: 2, at: 0, sheets: [{ id: uid(), t: 'سیستم‌ها', cols: LEGACY.slice(), rows: b }] };
      st.systems = b;
      try { scheduleSave(); } catch (e) { }
    }
    if (!b || typeof b !== 'object') {
      b = { v: 2, at: 0, sheets: [] };
      st.systems = b;
    }
    if (!Array.isArray(b.sheets)) b.sheets = [];
    b.sheets.forEach(function (s) {
      if (!s.id) s.id = uid();
      if (!Array.isArray(s.cols)) s.cols = [];
      if (!Array.isArray(s.rows)) s.rows = [];
    });
    if (!b.sheets.length)
      b.sheets.push({ id: uid(), t: 'سیستم‌ها', cols: LEGACY.slice(), rows: [] });
    if (!(b.at >= 0 && b.at < b.sheets.length)) b.at = 0;
    return b;
  }

  function sheets() { return book().sheets; }
  function sheet() { var b = book(); return b.sheets[b.at]; }
  function cols() { var s = sheet(); return s ? s.cols : []; }
  /* بیرون از این بخش هم صدا زده می‌شود (گزارشِ سلامت، جابه‌جاییِ
     ردیف‌ها) — همیشه ردیف‌های برگهٔ باز. */
  function rows() { var s = sheet(); return s ? s.rows : []; }

  function go(i) {
    var b = book();
    if (!(i >= 0 && i < b.sheets.length)) return;
    b.at = i; q = '';
    var f = document.getElementById('syFind');
    if (f) f.value = '';
    try { scheduleSave(); } catch (e) { }
    render();
  }

  /* ---------- جست‌وجو ---------- */
  function hit(r) {
    if (!q) return true;
    /* جست‌وجوی فارسی: «ی» و «ک» عربی، رقمِ فارسی، و چند کلمه که لازم
       نیست پشتِ سرِ هم باشند. نامش FASEARCH است — یک بار این‌جا FIND
       نوشتم و جست‌وجو با «f.terms is not a function» افتاد. */
    var f = null;
    try { f = window.FASEARCH || null; } catch (e) { f = null; }
    if (!f) return cols().some(function (c) { return norm(r[c.k]).indexOf(norm(q)) >= 0; });
    return f.match(cols().map(function (c) { return r[c.k]; }), f.terms(q));
  }

  /* شمارشِ مقدارهای یک ستون — برای نشانِ تکراری. */
  function counts(key) {
    var m = {};
    rows().forEach(function (r) {
      var v = txt(r[key]).toLowerCase();
      if (v) m[v] = (m[v] || 0) + 1;
    });
    return m;
  }

  /* کلیدِ ستونی که نقشِ خواسته‌شده را دارد، یا null. */
  function colFor(role) {
    var c = cols().filter(function (x) { return roleOf(x.t) === role; })[0];
    return c ? c.k : null;
  }

  /* ---------- نوارِ برگه‌ها ---------- */
  function tabs() {
    var box = document.getElementById('syTabs');
    if (!box) return;
    var b = book();
    /* یک برگه که بیشتر نیست، نوار چیزی نمی‌گوید جز شلوغی. */
    if (b.sheets.length < 2 && !b.sheets[0].rows.length) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = b.sheets.map(function (s, i) {
      return '<button type="button" class="sy-tab' + (i === b.at ? ' on' : '') + '" data-sy-go="' + i + '">' +
        '<span class="sy-tt">' + esc(s.t) + '</span>' +
        '<span class="sy-tn">' + fa(s.rows.length) + '</span></button>';
    }).join('') +
      '<span class="sy-tsp"></span>' +
      '<button type="button" class="sy-tact" id="syRen" title="نامِ این برگه را عوض کن">' +
        '<svg class="st-ic ic-file" aria-hidden="true"><use href="#i-file"></use></svg></button>' +
      (b.sheets.length > 1
        ? '<button type="button" class="sy-tact" id="syDrop" title="این برگه را حذف کن">' +
          '<svg class="st-ic ic-trash" aria-hidden="true"><use href="#i-trash"></use></svg></button>'
        : '');

    box.querySelectorAll('[data-sy-go]').forEach(function (btn) {
      btn.addEventListener('click', function () { go(parseInt(btn.getAttribute('data-sy-go'), 10)); });
    });
    var ren = document.getElementById('syRen');
    if (ren) ren.addEventListener('click', function () {
      var s = sheet(); if (!s) return;
      var v = prompt('نامِ تازهٔ این برگه:', s.t);
      if (v == null) return;
      v = txt(v).slice(0, 40);
      if (!v) return;
      s.t = v; scheduleSave(); render();
    });
    var drop = document.getElementById('syDrop');
    if (drop) drop.addEventListener('click', function () {
      var bk = book(), s = sheet();
      if (!s || bk.sheets.length < 2) return;
      delRow(bk.sheets, bk.at, 'برگهٔ «' + s.t + '» و ' + fa(s.rows.length) + ' ردیفش',
        function () { if (bk.at >= bk.sheets.length) bk.at = bk.sheets.length - 1; render(); scheduleSave(); });
    });
  }

  /* ---------- کارت‌های بالا ----------
     ستون‌ها دیگر ثابت نیستند، پس کارت‌ها هم از روی همان چیزی ساخته
     می‌شوند که این برگه واقعاً دارد. برگه‌ای که ستونِ رم ندارد،
     کارتِ رم هم ندارد — به‌جایش شمارهٔ ستون‌ها را می‌گوید. */
  function card(icon, label, val, sub, tone) {
    return '<div class="stat ' + (tone || 'plain') + '"><div class="stat-head">' +
      '<span class="stat-ic"><svg class="st-ic ic-' + icon + '" aria-hidden="true">' +
      '<use href="#i-' + icon + '"></use></svg></span>' +
      '<span class="stat-lbl">' + esc(label) + '</span></div>' +
      '<div class="stat-val">' + val + '</div>' +
      (sub ? '<div class="stat-sub">' + sub + '</div>' : '') + '</div>';
  }

  function cards() {
    var box = document.getElementById('syCards');
    if (!box) return;
    var all = rows(), out = '';
    out += card('monitor', 'ردیف‌ها', fa(all.length),
      fa(cols().length) + ' ستون در این برگه');

    var pk = colFor('person');
    if (pk) {
      var who = {};
      all.forEach(function (r) { var v = txt(r[pk]); if (v) who[v] = 1; });
      out += card('users', 'افراد', fa(Object.keys(who).length));
    }

    var rk = colFor('ram');
    if (rk) {
      var sum = 0;
      all.forEach(function (r) {
        var n = parseFloat(String(r[rk]).replace(/[^\d.]/g, ''));
        if (Number.isFinite(n)) sum += n;
      });
      out += card('box', 'مجموعِ رم', fa(Math.round(sum)), 'گیگابایت');
    }

    var ik = colFor('ip');
    if (ik) {
      var d = counts(ik);
      var bad = Object.keys(d).filter(function (k) { return d[k] > 1; }).length;
      out += card(bad ? 'flag' : 'done', 'آی‌پیِ تکراری', fa(bad),
        bad ? 'در جدول قرمز شده‌اند' : 'همه یکتا', bad ? 'is-alert' : 'is-clear');
    } else if (sheets().length > 1) {
      out += card('folder', 'برگه‌ها', fa(sheets().length), 'از بالا جابه‌جا شوید');
    }
    box.innerHTML = out;
  }

  /* ---------- جدول ---------- */
  /* ---------- پهنای ستون ----------
     ستون‌ها از فایلِ کاربر می‌آیند، پس نمی‌شود در کد نوشت «Floor
     باریک است». جدول هم با پهنای مساوی چیده می‌شد و نتیجه‌اش این
     بود: «Floor» و «RAM» و «Enabled» که دو سه نویسه‌اند همان‌قدر جا
     می‌گرفتند که «EmailAddress» و «Processor» — و آن دوتا بریده
     می‌شدند.

     پس پهنا از خودِ محتوا می‌آید. نه از بلندترین مقدار (یک ردیفِ
     استثنایی کلِ ستون را پهن می‌کرد)، بلکه از صدکِ نودم: ستون به
     اندازهٔ نودوپنج درصدِ داده‌اش جا می‌گیرد و آن یکیِ بلند داخلِ
     خانه اسکرول می‌شود. سرستون هم خودش کف است، وگرنه عنوان می‌شکند. */
  function width(c, all) {
    var lens = [];
    for (var i = 0; i < all.length; i++) {
      var v = txt(all[i][c.k]);
      if (v) lens.push(v.length);
    }
    var n = txt(c.t).length;
    if (lens.length) {
      lens.sort(function (a, b) { return a - b; });
      n = Math.max(n, lens[Math.min(lens.length - 1, Math.floor(lens.length * 0.9))]);
    }
    /* چهار نویسه بیشتر، چون «ch» فقط پهنای خودِ نویسه‌هاست و حاشیه و
       کادرِ داخلِ خانه را حساب نمی‌کند — بی این، آی‌پی و ایمیل یک
       مو کم می‌آوردند و همان‌جا بریده می‌شدند.
       کف ۶ تا ستونِ یک‌رقمی هم سرستون و دکمهٔ مرتب‌سازی‌اش جا شود؛
       سقف ۳۴ تا یک ستونِ پرحرف کلِ جدول را نبلعد. */
    return Math.max(6, Math.min(34, n + 4));
  }

  /* ---------- پینگ، از همین مرورگر ----------
     این ستون عمداً از سرور نمی‌پرسد. آی‌پی‌های این جدول داخلیِ خودِ
     شرکت‌اند و سرورِ ما بیرونِ آن شبکه است: هر چه از آن‌جا بپرسیم
     جوابش «نرسیدم» است، چه دستگاه روشن باشد چه خاموش. تنها جایی که
     واقعاً داخلِ آن شبکه است، همین مرورگرِ کسی است که جدول را باز
     کرده. پس بررسی همین‌جا انجام می‌شود، با شبکهٔ خودِ او.

     مرورگر ICMP ندارد، پس این «پینگ» به معنیِ دقیقِ کلمه نیست. کاری
     که می‌کند این است: یک درخواست به https://<آی‌پی>/ می‌فرستد و
     فقط به زمانِ جواب نگاه می‌کند، نه به محتوای آن:

       • هر جوابی که زود برسد — حتی «پورت بسته است» یا «گواهی خراب
         است» — یعنی چیزی آن‌جا هست و جواب داده.
       • هیچ جوابی تا پایانِ مهلت نرسد یعنی کسی جواب نداد.

     این را روی همین کانتینر سنجیدم: نشانیِ زنده با پورتِ بسته در
     دو تا هشت هزارم ثانیه رد شد، و نشانیِ بی‌میزبان سه ثانیه طول
     کشید تا رد شود. یعنی فاصله واقعی است و قابلِ اتکا.

     https عمدی است، نه سلیقه: کارتابل روی https باز می‌شود و
     درخواستِ http از صفحهٔ https را خودِ مرورگر پیش از رفتن به شبکه
     می‌اندازد («محتوای مخلوط»). آن‌وقت همهٔ ردیف‌ها بی‌آنکه حتی به
     شبکه برسند «جواب داد» می‌شدند — یعنی دروغ. با https درخواست
     واقعاً فرستاده می‌شود.

     و یک نگهبان: اگر مرورگر روزی دسترسی به شبکهٔ داخلی را ببندد،
     همهٔ درخواست‌ها فوراً رد می‌شوند و همه‌چیز «جواب داد» می‌شود.
     برای همین پیش از پینگِ گروهی یک نشانیِ آزمایشی در همان شبکه که
     در جدول نیست هم زده می‌شود؛ اگر آن هم جواب داد، بالای جدول
     می‌نویسد که به این نتیجه‌ها نباید اعتماد کرد.

     هیچ‌چیز خودکار نیست و هیچ‌چیز ذخیره نمی‌شود. فقط با زدنِ دکمه،
     با سقفِ هم‌زمانی، و نتیجه‌ها با بستنِ صفحه می‌روند — چون «زنده
     بود» خبرِ همین لحظه است. */

  var WAIT = 2500;   /* مهلتِ هر نشانی، به میلی‌ثانیه */
  var LANE = 4;      /* بیشترین درخواستِ هم‌زمان — شبکهٔ شرکت نباید زیر بار برود */
  var CAP  = 150;    /* بیشترین ردیف در یک بار زدنِ دکمه */

  var PG = { seen: {}, busy: false, stop: false, note: '', want: {} };

  function ascii(v) {
    return txt(v)
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }

  /* فقط آی‌پیِ نسخهٔ ۴. نامِ میزبان عمداً بیرون است: اگر نامی حل
     نشود مرورگر فوراً رد می‌کند و «زود رد شد» این‌جا یعنی «جواب
     داد» — یعنی یک نامِ غلط سبز می‌شد. */
  function host(v) {
    var s = ascii(v).replace(/^https?:\/\//i, '').replace(/[\/\s].*$/, '');
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(s)) return '';
    var p = s.split('.');
    for (var i = 0; i < 4; i++) if (parseInt(p[i], 10) > 255) return '';
    return s;
  }

  function now() {
    try { return Math.round(performance.now()); } catch (e) { return Date.now(); }
  }

  /* آیا این درخواست واقعاً به شبکه رفت؟

     این نگهبانِ اصلیِ این ستون است و از یک اشتباهِ واقعی آمده:
     نسخهٔ اولِ همین کد هر خطایی را «جواب داد» می‌خواند، و روی
     کروم همهٔ ردیف‌ها — حتی دستگاه‌های خاموش — سبز شدند. چون کروم
     دسترسی صفحهٔ اینترنتی به شبکهٔ محلی را پشتِ یک اجازه گذاشته
     (Local Network Access) و تا آن اجازه داده نشود، درخواست را
     خودش می‌اندازد. خطایش هم دقیقاً همان شکلِ «پورت بسته» است.

     راهِ جداکردنشان اندازه‌گیری شد: درخواستی که مرورگر پیش از
     شبکه انداخته، در performance مدتش صفر است؛ درخواستی که واقعاً
     رفته، مدت دارد — حتی وقتی شکست خورده (۲٫۴ و ۹٫۶ و ۳۰۶۲
     میلی‌ثانیه در سه حالتِ سنجیده‌شده). پس مدتِ صفر یعنی «نفرستاد»،
     نه «جواب داد». */
  /* ردها را خودمان برمی‌داریم، نه از بافرِ performance.

     این هم از یک اشتباهِ واقعی آمد: نسخهٔ اول getEntriesByName را
     می‌خواند و روی کارتابلِ واقعی همهٔ ردیف‌ها «نامعلوم» شدند. علتش
     این است که بافرِ ردهای شبکه در کروم سقف دارد — دویست و پنجاه رد
     — و کارتابل با درخواست‌های ذخیره و تازه‌سازی پُرش می‌کند. از آن
     به بعد getEntriesByName هیچ برنمی‌گرداند، و کدِ ما نبودنِ رد را
     «مرورگر نفرستاد» می‌فهمید. این را سنجیدم: پس از ۲۵۰ درخواست،
     getEntriesByName صفر داد و PerformanceObserver همان رد را دید.
     Observer سقف ندارد، پس منبعِ اصلی همین است و بافر فقط پشتیبان. */
  var MARK = {};
  try {
    new PerformanceObserver(function (list) {
      var e = list.getEntries();
      for (var i = 0; i < e.length; i++) {
        /* فقط ردِ همان چیزهایی که خودمان خواسته‌ایم، وگرنه این
           شیء با هر درخواستِ صفحه بزرگ و بزرگ‌تر می‌شود. */
        if (PG.want[e[i].name]) MARK[e[i].name] = e[i].duration;
      }
    }).observe({ type: 'resource', buffered: false });
  } catch (x) { }

  function touched(url, t0) {
    if (Object.prototype.hasOwnProperty.call(MARK, url)) return MARK[url] > 0;
    try {
      var e = performance.getEntriesByName(url);
      for (var i = e.length - 1; i >= 0; i--) {
        if (e[i].startTime + 2 >= t0) return e[i].duration > 0;
      }
    } catch (x) { }
    return false;
  }

  /* یک نشانی، با سه جواب:
       up      — چیزی آن‌جا جواب داد
       down    — تا پایانِ مهلت هیچ جوابی نیامد
       blocked — مرورگر اصلاً نفرستاد؛ از این‌جا چیزی نمی‌شود فهمید */
  var SEQ = 0;

  function probe(h) {
    /* هر بار نشانیِ تازه: اگر نشانی یکی باشد، ردِ بررسیِ قبلی
       جوابِ این بررسی می‌شود — و نتیجه‌ای از پنج دقیقه پیش به اسمِ
       همین حالا نوشته می‌شود. */
    var url = 'https://' + h + '/?p=' + (++SEQ);
    PG.want[url] = 1;
    var t0 = now();
    return new Promise(function (done) {
      var over = false;
      var tmr = setTimeout(function () { over = true; done({ state: 'down', ms: WAIT }); }, WAIT);
      function fin() {
        if (over) return;
        clearTimeout(tmr);
        var ms = Math.max(0, now() - t0);
        /* ردِ performance کمی بعد از خودِ جواب نوشته می‌شود. */
        setTimeout(function () {
          done(touched(url, t0) ? { state: 'up', ms: ms } : { state: 'blocked', ms: ms });
        }, 60);
      }
      /* targetAddressSpace یعنی «می‌دانم این نشانی در شبکهٔ محلی
         است». بی این، کروم درخواست را بی‌صدا می‌اندازد و هیچ‌وقت هم
         از کاربر اجازه نمی‌پرسد — وضعیتِ اجازه روی prompt می‌ماند و
         همهٔ ردیف‌ها «نامعلوم» می‌شوند. با این، همان درخواست راهِ
         پرسیدنِ اجازه را باز می‌کند.

         مرورگری که این گزینه را نمی‌شناسد نادیده‌اش می‌گیرد (کلیدِ
         ناشناس در RequestInit خطا نمی‌دهد)، پس جای دیگری چیزی خراب
         نمی‌شود. مقدارش در کروم ۱۵۸ «local» است؛ «private» هم
         پذیرفته می‌شود و به همان نگاشته می‌شود. */
      var init = { mode: 'no-cors', cache: 'no-store' };
      try { init.targetAddressSpace = 'local'; } catch (e) { }
      try {
        fetch(url, init).then(fin, fin);
      } catch (e) {
        /* اگر همین گزینه را نپذیرفت، بی آن یک بار دیگر. */
        try { fetch(url, { mode: 'no-cors', cache: 'no-store' }).then(fin, fin); }
        catch (e2) { fin(); }
      }
    });
  }

  /* اگر مرورگر اجازهٔ شبکهٔ محلی را نداده باشد، همین را می‌گوید —
     به‌جای اینکه آدم بنشیند و حدس بزند چرا همه‌چیز نامعلوم است. */
  function why(cb) {
    try {
      navigator.permissions.query({ name: 'local-network-access' }).then(function (st) {
        cb(st.state === 'denied'
          ? 'مرورگر دسترسی به شبکهٔ محلی را رد کرده — از قفلِ کنارِ نشانیِ سایت، «شبکهٔ محلی» را روی «اجازه» بگذارید.'
          : (st.state === 'prompt'
             ? 'مرورگر هنوز اجازهٔ شبکهٔ محلی را نگرفته — وقتی پرسید «اجازه» را بزنید.'
             : ''));
      }, function () { cb(''); });
    } catch (e) { cb(''); }
  }

  /* نشانیِ آزمایشی: در همان شبکه، ولی در جدول نیست. */
  function guard(ips) {
    var base = ips[0].split('.').slice(0, 3).join('.');
    var have = {};
    for (var i = 0; i < ips.length; i++) have[ips[i]] = 1;
    var pick = '';
    var try4 = [253, 251, 249, 247];
    for (var j = 0; j < try4.length && !pick; j++) {
      if (!have[base + '.' + try4[j]]) pick = base + '.' + try4[j];
    }
    if (!pick) return Promise.resolve('');
    return probe(pick).then(function (r) {
      return r.state === 'up'
        ? ('نتیجه‌ها مشکوک‌اند: نشانیِ ' + pick + ' هم که در جدول نیست جواب داد — ' +
           'یعنی چیزی در این شبکه به‌جای همهٔ نشانی‌ها جواب می‌دهد.')
        : '';
    });
  }

  function pngCell(h) {
    if (!h) return '<td class="sy-png-c"><span class="png-non">—</span></td>';
    return '<td class="sy-png-c">' + pngBtn(h) + '</td>';
  }

  /* نتیجه فقط رنگ است، بی متن — خواستهٔ خودِ کاربر: سبز یعنی جواب
     داد، قرمز یعنی نداد. ولی حرفش در title و aria-label می‌ماند، پس
     نگه‌داشتنِ ماوس و صفحه‌خوان هر دو همان را می‌گویند. حالتِ سوم
     عمداً نه سبز است نه قرمز: «نامعلوم» یعنی مرورگر نفرستاده و از
     این‌جا چیزی معلوم نیست — و آن را نباید به رنگِ «نداد» نشان داد،
     چون دستگاه ممکن است روشن باشد. */
  function pngBtn(h) {
    var s = PG.seen[h];
    var cls = 'btn-png', lbl = 'پینگ', tip = 'بررسی از همین مرورگر و همین شبکه';
    if (s && s.wait) { cls += ' png-wait'; lbl = '•'; tip = 'در حال بررسی…'; }
    else if (s && s.state === 'up') {
      cls += ' png-up'; lbl = ''; tip = 'جواب داد — ' + fa(s.ms) + ' میلی‌ثانیه';
    } else if (s && s.state === 'down') {
      cls += ' png-no'; lbl = ''; tip = 'جوابی نداد';
    } else if (s) {
      cls += ' png-dun'; lbl = '؟';
      tip = 'نامعلوم: مرورگر این درخواست را نفرستاد، پس از این‌جا نمی‌شود فهمید دستگاه روشن است یا نه';
    }
    return '<button type="button" class="' + cls + '" data-sy-png="' + esc(h) + '"' +
           ' title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + lbl + '</button>';
  }

  /* فقط خانه‌های همین نشانی را تازه می‌کند. render‌ِ کامل همهٔ
     کادرهای متنی را دوباره می‌سازد و فوکوسِ کسی که وسطِ تایپ است
     می‌پرد. */
  function pngPaint(h) {
    var body = document.getElementById('syBody');
    if (!body) return;
    var list = body.querySelectorAll('[data-sy-png="' + h + '"]');
    for (var i = 0; i < list.length; i++) {
      var td = list[i].parentNode;
      if (td) td.innerHTML = pngBtn(h);
    }
    pngWire();
  }

  function pngWire() {
    var body = document.getElementById('syBody');
    if (!body) return;
    body.querySelectorAll('[data-sy-png]').forEach(function (b) {
      if (b.__png) return;
      b.__png = 1;
      b.addEventListener('click', function () {
        var h = b.getAttribute('data-sy-png');
        if (!h || (PG.seen[h] && PG.seen[h].wait)) return;
        PG.seen[h] = { wait: true };
        pngPaint(h);
        probe(h).then(function (r) { PG.seen[h] = r; pngPaint(h); });
      });
    });
  }

  function pngBar() {
    var bar = document.getElementById('syPingBar');
    if (!bar) return;
    var k = colFor('ip');
    bar.hidden = !k;
    if (!k) return;
    var btn = document.getElementById('syPingAll');
    var stp = document.getElementById('syPingStop');
    var nt  = document.getElementById('syPingNote');
    /* همین‌جا وصل می‌شود، نه در wire: اگر بخش پیش از نخستین wire
       کشیده شود، دکمه مرده می‌ماند و آدم می‌زند و هیچ اتفاقی
       نمی‌افتد. نگهبانِ __png یعنی یک بار، هرچند بار که کشیده شود. */
    if (btn && !btn.__png) { btn.__png = 1; btn.addEventListener('click', pngAll); }
    if (stp && !stp.__png) { stp.__png = 1; stp.addEventListener('click', function () { PG.stop = true; }); }
    if (btn) btn.disabled = PG.busy;
    if (stp) stp.hidden = !PG.busy;
    if (nt) nt.textContent = PG.note;
  }

  function pngAll() {
    if (PG.busy) return Promise.resolve();
    var k = colFor('ip');
    if (!k) return Promise.resolve();
    var jobs = [], seenIp = {};
    rows().forEach(function (r) {
      if (!hit(r)) return;
      var h = host(r[k]);
      if (!h || seenIp[h]) return;
      seenIp[h] = 1;
      jobs.push(h);
    });
    if (!jobs.length) { PG.note = 'در این برگه آی‌پیِ درستی نیست'; pngBar(); return Promise.resolve(); }
    var cut = jobs.length > CAP;
    if (cut) jobs = jobs.slice(0, CAP);

    PG.busy = true; PG.stop = false;
    PG.note = 'در حال بررسی…'; pngBar();

    var at = 0, done = 0;
    function step() {
      if (PG.stop || at >= jobs.length) return Promise.resolve();
      var h = jobs[at++];
      PG.seen[h] = { wait: true };
      pngPaint(h);
      return probe(h).then(function (r) {
        PG.seen[h] = r;
        done++;
        PG.note = 'در حال بررسی… ' + fa(done) + ' از ' + fa(jobs.length);
        pngPaint(h); pngBar();
        return step();
      });
    }

    /* نشانیِ آزمایشی هم‌زمان با بقیه می‌رود، نه پیش از آن‌ها: اگر
       جواب ندهد — که حالتِ درست همین است — تا پایانِ مهلت طول
       می‌کشد، و پشتِ آن ماندن یعنی دکمه زده شود و دو ثانیه و نیم
       هیچ اتفاقی نیفتد. */
    function finish(warn) {
      var up = 0, dun = 0;
      for (var j = 0; j < jobs.length; j++) {
        var r = PG.seen[jobs[j]];
        if (!r) continue;
        if (r.state === 'up') up++;
        else if (r.state === 'blocked') dun++;
      }
      PG.busy = false;
      PG.note = (PG.stop ? 'ایستاد — ' : '') + fa(up) + ' از ' + fa(done) + ' جواب داد' +
                (cut ? '؛ فقط ' + fa(CAP) + ' ردیفِ اول' : '') +
                (warn ? ' • ' + warn : '');
      pngBar();
      /* اگر مرورگر نفرستاده، همان را بنویس — و اگر دلیلش را از خودِ
         مرورگر می‌شود پرسید، دلیل را هم. */
      if (dun) {
        PG.note += ' • ' + fa(dun) + ' تا نامعلوم ماند: مرورگر نفرستاد';
        pngBar();
        why(function (msg) { if (msg) { PG.note += ' — ' + msg; pngBar(); } });
      }
    }

    var ward = guard(jobs);
    var lanes = [];
    for (var i = 0; i < Math.min(LANE, jobs.length); i++) lanes.push(step());
    return Promise.all(lanes).then(function () {
      /* نتیجه همان لحظه نوشته می‌شود. نگهبان دیرتر می‌رسد — چون
         نرسیدنِ جوابش همان مهلتِ کامل است — و فقط اگر حرفی داشته
         باشد خودش را به همین خط می‌چسباند. */
      finish('');
      return ward.then(function (w) { if (w) finish(w); });
    });
  }

  function head() {
    var el = document.getElementById('syHead');
    if (!el) return;
    var all = rows();
    el.innerHTML = '<tr><th style="width:26px;">#</th>' +
      cols().map(function (c) {
        return '<th style="width:' + width(c, all) + 'ch;">' + esc(c.t) + '</th>';
      }).join('') +
      (colFor('ip') ? '<th style="width:62px;" class="col-png ts-skip">پینگ</th>' : '') +
      '<th style="width:96px;" class="col-del"></th></tr>';
  }

  function cell(r, i, c, dup) {
    var v = txt(r[c.k]);
    var role = roleOf(c.t);
    var warn = (dup[c.k] && v && dup[c.k][v.toLowerCase()] > 1) ? ' is-dup' : '';
    /* ستونِ شناخته‌شده (آی‌پی، یوزر، …) چپ‌چین می‌شود. ستونی که از
       فایلِ خودِ کاربر آمده و نقشش را نمی‌شناسیم، فقط از تبدیلِ
       رقم‌ها معاف می‌شود — راست‌چین می‌ماند ولی «AM-77» دست‌نخورده. */
    var ascii = role ? (role === 'person' ? '' : ' data-ascii') : ' data-raw';
    return '<td><input type="text" class="sy-in' + warn + '" data-sy="' + esc(c.k) + '" data-i="' + i + '"' +
      ascii + (warn ? ' title="این مقدار در ردیفِ دیگری هم هست"' : '') +
      ' value="' + esc(v) + '" placeholder="' + esc(c.t) + '"' +
      ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"></td>';
  }

  /* ---------- نسخهٔ پیش از تبدیل ---------- */
  function v1() {
    try { return (state && state.systemsV1) || null; } catch (e) { return null; }
  }

  function oldNote() {
    var box = document.getElementById('syOld');
    if (!box) return;
    var v = v1();
    if (!v || !v.rows || !v.rows.length) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    var d = new Date(v.at || Date.now());
    box.innerHTML =
      '<span>نسخهٔ این فهرست پیش از تبدیل به برگه‌ها نگه داشته شده — ' +
      fa(v.n || v.rows.length) + ' ردیف، ' +
      fa(d.getFullYear()) + '/' + fa(('0' + (d.getMonth() + 1)).slice(-2)) + '/' +
      fa(('0' + d.getDate()).slice(-2)) + '</span>' +
      '<button type="button" class="fr-go" id="syOldGet">دانلودِ اکسلش</button>' +
      '<button type="button" class="fr-go" id="syOldDrop">دیگر لازم نیست</button>';
    var g = document.getElementById('syOldGet');
    if (g) g.addEventListener('click', oldXlsx);
    var k = document.getElementById('syOldDrop');
    if (k) k.addEventListener('click', function () {
      delRow([v1()], 0, 'نسخهٔ پیش از تبدیل (' + fa(v1().n) + ' ردیف)', function () {
        try { delete state.systemsV1; } catch (e) { }
        scheduleSave(); render();
      });
    });
  }

  async function oldXlsx() {
    var v = v1();
    if (!v || !v.rows) return;
    say('در حال ساختنِ فایل…');
    var ready = false;
    try { ready = await ensureXlsxLib(); } catch (e) { ready = false; }
    if (!ready) { say('⚠️ کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return; }
    try {
      var aoa = [LEGACY.map(function (c) { return c.t; })];
      v.rows.forEach(function (r) { aoa.push(LEGACY.map(function (c) { return txt(r[c.k]); })); });
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Systems');
      XLSX.writeFile(wb, 'systems-before-migration.xlsx');
      say('✓ نسخهٔ پیش از تبدیل دانلود شد.');
    } catch (e) {
      console.error('[سیستم‌ها]', e);
      say('⚠️ ساختنِ فایل نشد.');
    }
  }

  function render() {
    var body = document.getElementById('syBody');
    if (!body) return;
    tabs(); cards(); head(); form(); oldNote();

    var all = rows(), cs = cols(), ipk = colFor('ip');
    /* فقط ستون‌هایی که تکراری بودنشان معنی دارد. */
    var dup = {};
    ['ip', 'user'].forEach(function (role) {
      var k = colFor(role);
      if (k) dup[k] = counts(k);
    });

    var list = all.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return hit(x.r); });

    body.innerHTML = list.map(function (x, n) {
      /* data-idx شمارهٔ واقعیِ ردیف در آرایه است، نه شمارهٔ دیده‌شده.
         ROWDRAG همین را می‌خواند. */
      return '<tr data-idx="' + x.i + '">' +
        '<td class="sy-no">' + fa(n + 1) + '</td>' +
        cs.map(function (c) { return cell(x.r, x.i, c, dup); }).join('') +
        (ipk ? pngCell(host(x.r[ipk])) : '') +
        '<td class="sy-acts">' +
          (rn() ? rn().btn(!!txt(x.r.note), { 'data-sy-note': x.i }, 'یادداشتِ فنیِ این ردیف') : '') +
          '<button class="btn-del" data-sy-del="' + x.i + '" title="حذف این ردیف">✕</button></td>' +
      '</tr>';
    }).join('') || ('<tr class="tbl-empty"><td colspan="' + (cs.length + 2 + (ipk ? 1 : 0)) + '">' +
      '<span class="te-ic"><svg class="st-ic ic-monitor" aria-hidden="true"><use href="#i-monitor"></use></svg></span>' +
      '<div class="te-h">' + (all.length ? 'با این جست‌وجو چیزی پیدا نشد' : 'این برگه هنوز خالی است') + '</div>' +
      '<div class="te-p">' + (all.length ? 'عبارتِ دیگری را امتحان کنید.'
        : 'یک فایلِ اکسل بدهید — ستون‌هایش از سطرِ اولِ خودش خوانده می‌شود — یا با فرمِ پایین دستی بنویسید.') +
      '</div></td></tr>');

    var cnt = document.getElementById('syCount');
    if (cnt) cnt.textContent = all.length
      ? (q ? fa(list.length) + ' از ' + fa(all.length) + ' ردیف' : fa(all.length) + ' ردیف')
      : '';

    body.querySelectorAll('input[data-sy]').forEach(function (el) {
      el.addEventListener('change', function () {
        var i = parseInt(el.getAttribute('data-i'), 10);
        var row = rows()[i];
        if (!row) return;
        row[el.getAttribute('data-sy')] = el.value.trim();
        scheduleSave();
        render();
      });
    });
    body.querySelectorAll('[data-sy-note]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!rn()) return;
        var i = parseInt(b.getAttribute('data-sy-note'), 10);
        var r = rows()[i];
        if (!r) return;
        var nk = colFor('name') || colFor('person') || (cols()[0] || {}).k;
        rn().open({
          title: 'یادداشتِ فنی — ' + (txt(r[nk]) || 'ردیف'),
          text: r.note || '',
          onSave: function (v) { r.note = v; scheduleSave(); render(); }
        });
      });
    });
    body.querySelectorAll('[data-sy-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-sy-del'), 10);
        var r = rows()[i] || {};
        var nk = colFor('name') || colFor('person') || (cols()[0] || {}).k;
        var nm = txt(r[nk]);
        delRow(rows(), i, nm ? '«' + nm + '»' : 'این ردیف',
          function () { render(); scheduleSave(); });
      });
    });

    pngWire();
    pngBar();
  }

  /* ---------- فرمِ افزودن، از روی ستون‌های همین برگه ---------- */
  function form() {
    var box = document.getElementById('syAdd');
    if (!box) return;
    box.innerHTML = cols().map(function (c) {
      var role = roleOf(c.t);
      return '<input type="text" id="syNew_' + esc(c.k) + '" placeholder="' + esc(c.t) + '"' +
        (role ? (role === 'person' ? '' : ' data-ascii') : ' data-raw') +
        (role === 'ram' ? ' inputmode="numeric"' : '') +
        ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">';
    }).join('') +
      '<button class="btn btn-brass sy-go" id="syAddBtn">＋ افزودن</button>';
    var go2 = document.getElementById('syAddBtn');
    if (go2) go2.addEventListener('click', add);
  }

  function add() {
    var got = {}, any = false;
    cols().forEach(function (c) {
      var el = document.getElementById('syNew_' + c.k);
      var v = el ? el.value.trim() : '';
      got[c.k] = v;
      if (v) any = true;
    });
    if (!any) { alert('دستِ کم یکی از خانه‌ها را پُر کنید.'); return; }
    rows().push(got);
    cols().forEach(function (c) {
      var el = document.getElementById('syNew_' + c.k);
      if (el) el.value = '';
    });
    q = '';
    var f = document.getElementById('syFind');
    if (f) f.value = '';
    scheduleSave();
    render();
    var first = document.getElementById('syNew_' + ((cols()[0] || {}).k || ''));
    if (first) first.focus();
  }

  /* ---------- خواندن از اکسل ---------- */
  function say(t) {
    var el = document.getElementById('syXStatus');
    if (el) el.textContent = t || '';
  }

  /* امضای یک ردیف برای نخواندنِ دوبارهٔ همان فایل. */
  function sig(r, cs) {
    return cs.map(function (c) { return norm(r[c.k]); }).join('|');
  }

  /* سرستون‌ها از سطرِ اول. ستونِ بی‌نام هم ستون است — نامِ جانشین
     می‌گیرد تا داده‌اش دور ریخته نشود. */
  function colsOf(headRow) {
    var out = [], seen = {};
    for (var i = 0; i < headRow.length; i++) {
      var t = txt(headRow[i]) || ('ستون ' + fa(i + 1));
      var base = 'c' + i, k = base, n = 2;
      while (seen[k]) { k = base + '_' + (n++); }
      seen[k] = 1;
      out.push({ k: k, t: t.slice(0, 40) });
    }
    return out;
  }

  /* اولین سطری که چیزی در آن نوشته شده. */
  function firstFilled(m) {
    for (var i = 0; i < m.length && i < 30; i++) {
      var any = (m[i] || []).some(function (v) { return txt(v) !== ''; });
      if (any) return i;
    }
    return -1;
  }

  /* برگه‌ای با همین نام و همین ستون‌ها؟ پس همان را پر کن. */
  function findSheet(title, cs) {
    var want = cs.map(function (c) { return norm(c.t); }).join('|');
    return sheets().filter(function (s) {
      return norm(s.t) === norm(title) &&
        s.cols.map(function (c) { return norm(c.t); }).join('|') === want;
    })[0] || null;
  }

  function intoSheet(s, list) {
    var have = {}, add = 0, skip = 0;
    s.rows.forEach(function (r) { have[sig(r, s.cols)] = 1; });
    list.forEach(function (r) {
      var k = sig(r, s.cols);
      if (!k.replace(/\|/g, '')) return;          /* ردیفِ کاملاً خالی */
      if (have[k]) { skip++; return; }
      have[k] = 1; s.rows.push(r); add++;
    });
    return { add: add, skip: skip };
  }

  async function fromFile(file) {
    if (!file) return;
    say('در حال بارگذاریِ کتابخانهٔ اکسل…');
    var ready = false;
    try { ready = await ensureXlsxLib(); } catch (e) { ready = false; }
    if (!ready) { say('⚠️ کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return; }
    try {
      say('در حال خواندنِ «' + file.name + '»…');
      var buf = await file.arrayBuffer();
      var wb = XLSX.read(buf, { type: 'array', raw: true, cellDates: false });
      var names = (wb && wb.SheetNames) || [];
      if (!names.length) { say('⚠️ این فایل هیچ برگه‌ای ندارد.'); return; }

      var done = [], empty = [], b = book(), firstNew = -1;
      names.forEach(function (nm) {
        var m = XMap.matrix(wb, nm) || [];
        var h = firstFilled(m);
        if (h < 0) { empty.push(nm); return; }
        var cs = colsOf(m[h] || []);
        if (!cs.length) { empty.push(nm); return; }

        var list = [];
        for (var i = h + 1; i < m.length; i++) {
          var raw = m[i] || [], r = {}, any = false;
          cs.forEach(function (c, j) {
            var v = txt(raw[j]);
            r[c.k] = v;
            if (v) any = true;
          });
          if (any) list.push(r);
        }
        if (!list.length) { empty.push(nm); return; }

        var s = findSheet(nm, cs);
        if (!s) {
          s = { id: uid(), t: txt(nm).slice(0, 40) || 'برگه', cols: cs, rows: [] };
          b.sheets.push(s);
          if (firstNew < 0) firstNew = b.sheets.length - 1;
        }
        var n = intoSheet(s, list);
        done.push({ t: s.t, add: n.add, skip: n.skip, cols: cs.length });
      });

      if (!done.length) {
        say('⚠️ در این فایل ردیفی پیدا نشد. سطرِ اولِ هر برگه باید نامِ ستون‌ها باشد.');
        return;
      }
      /* برگهٔ خالیِ پیش‌فرض، بعد از آمدنِ برگه‌های واقعی فقط شلوغی
         است. فقط همان یکی برداشته می‌شود: بی‌ردیف و با ستون‌های
         دست‌نخوردهٔ پیش‌فرض. هر برگهٔ دیگری دستِ کاربر است. */
      var legacy = LEGACY.map(function (c) { return c.t; }).join('|');
      for (var z = b.sheets.length - 1; z >= 0 && b.sheets.length > 1; z--) {
        var sh = b.sheets[z];
        if (!sh.rows.length && sh.cols.map(function (c) { return c.t; }).join('|') === legacy) {
          b.sheets.splice(z, 1);
          if (firstNew > z) firstNew--;
        }
      }
      /* برگهٔ تازه را نشان بده — کاربر همان را آورده. */
      if (firstNew >= 0 && firstNew < b.sheets.length) b.at = firstNew;
      if (!(b.at >= 0 && b.at < b.sheets.length)) b.at = 0;
      scheduleSave();
      render();

      var all = done.reduce(function (a, x) { return a + x.add; }, 0);
      var sk = done.reduce(function (a, x) { return a + x.skip; }, 0);
      say('✓ ' + fa(done.length) + ' برگه خوانده شد و ' + fa(all) + ' ردیف اضافه شد' +
          (sk ? '، ' + fa(sk) + ' ردیفِ تکراری رد شد' : '') + '. ' +
          done.map(function (x) { return '«' + x.t + '» ' + fa(x.add) + ' ردیف در ' + fa(x.cols) + ' ستون'; }).join('، ') +
          (empty.length ? ' — برگهٔ خالی: ' + empty.join('، ') : '') + '.');
    } catch (e) {
      console.error('[سیستم‌ها]', e);
      say('⚠️ خواندنِ فایل نشد. فایلِ اکسل (xlsx) یا csv بدهید.');
    }
  }

  /* ---------- فایلِ نمونه ---------- */
  async function sample() {
    say('در حال ساختنِ فایلِ نمونه…');
    var ready = false;
    try { ready = await ensureXlsxLib(); } catch (e) { ready = false; }
    if (!ready) { say('⚠️ کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return; }
    try {
      var cs = cols().length ? cols() : LEGACY;
      var head2 = cs.map(function (c) { return c.t; });
      var aoa = [head2];
      var src = rows().slice(0, 50);
      if (src.length) src.forEach(function (r) { aoa.push(cs.map(function (c) { return txt(r[c.k]); })); });
      else aoa.push(cs.map(function () { return ''; }));
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = head2.map(function (h, i) {
        var w = String(h).length;
        for (var k = 1; k < aoa.length; k++) w = Math.max(w, String(aoa[k][i] || '').length);
        return { wch: Math.min(34, Math.max(10, w + 3)) };
      });
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, (sheet() && sheet().t) || 'Systems');
      XLSX.writeFile(wb, 'systems.xlsx');
      say('✓ فایلِ نمونه با ستون‌های همین برگه ساخته شد.');
    } catch (e) {
      console.error('[سیستم‌ها]', e);
      say('⚠️ ساختنِ فایلِ نمونه نشد.');
    }
  }

  /* ---------- اتصال‌ها ---------- */
  var wired = false;
  function wire() {
    render();
    if (wired) return;
    wired = true;
    var f = document.getElementById('syFind');
    if (f) f.addEventListener('input', function () { q = f.value; render(); });
    var x = document.getElementById('syXlsxBtn'), inp = document.getElementById('syFile');
    if (x && inp) {
      x.addEventListener('click', function () { inp.value = ''; inp.click(); });
      inp.addEventListener('change', function () { fromFile(inp.files && inp.files[0]); });
    }
    var sm = document.getElementById('sySampleBtn');
    if (sm) sm.addEventListener('click', sample);
  }

  return { wire: wire, render: render, rows: rows, cols: cols, v1: v1,
           sheets: sheets, go: go, book: book, schema: SCHEMA, legacy: LEGACY,
           /* برای آزمون: خودِ بررسی، و نتیجه‌های همین لحظه. */
           pingAll: pngAll, pingHost: host, pingSeen: PG, pingMarks: MARK };
})();
