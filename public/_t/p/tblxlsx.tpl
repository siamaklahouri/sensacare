/* ==================== خروجیِ اکسل از خودِ جدول ====================
   هر بخش جدولِ خودش را دارد و تا امروز فقط چندتایشان خروجی داشتند —
   و همان‌ها هم از دادهٔ خام می‌ساختند، نه از آنچه روی صفحه است.
   یعنی اگر جست‌وجو کرده بودی یا ستونی را فیلتر یا مرتب کرده بودی،
   فایلِ بیرون‌آمده چیزِ دیگری بود.

   این‌جا برعکس: خروجی از خودِ جدولِ رندرشده خوانده می‌شود. پس آنچه
   می‌گیری دقیقاً همان است که می‌بینی — همان ستون‌ها، همان ردیف‌های
   باقی‌مانده بعد از فیلتر، و به همان ترتیبی که مرتب یا دستی
   جابه‌جا کرده‌ای.

   و همین یعنی برای سیزده جدولِ امروز و هر جدولِ فردا یک بار نوشته
   می‌شود، نه سیزده بار.

   چهار تصمیم:

   یک) ستونِ شماره و ستونِ دکمه‌ها نمی‌آیند: سرستونِ خالی یا «#»
       یعنی آن ستون داده نیست.

   دو) مقدارِ خانه از کادرِ داخلش خوانده می‌شود، نه از متنِ خانه —
       جدول‌های این برنامه ویرایش‌پذیرند و متنِ خانه خالی است.

   سه) ردیفِ پنهان (فیلترِ ستونی یا جست‌وجو) نمی‌آید. «آنچه می‌بینی»
       یعنی همین.

   چهار) عددِ فارسی در اکسل متن است و جمع نمی‌شود. پس خانه‌ای که
       فقط رقم و جداکننده دارد، عدد نوشته می‌شود — «۱۲۳,۴۵۶» می‌شود
       ۱۲۳۴۵۶. تاریخ و شبا و آی‌پی چون جداکنندهٔ دیگری دارند متن
       می‌مانند، که درست است. */
window.TBLX = (function () {
  "use strict";

  function T(v) { return String(v == null ? '' : v).trim(); }

  /* خودش، چون esc/faN سراسری نیستند و این پاره باید تنها هم کار کند. */
  function faN(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; });
  }

  /* ستونی که در هر ردیف فقط دکمه و لینک دارد و هیچ متنی ندارد، داده
     نیست — هرچه سرستونش بنویسد.

     پیش از این فقط دو نامِ کلاس (col-del و sy-no) را می‌شناخت، یعنی
     جدولِ بعدی اگر ستونِ دکمه‌اش نامِ دیگری داشت، یک ستون پر از
     نوشتهٔ دکمه‌ها در فایل می‌آمد. حالا از خودِ محتوا فهمیده می‌شود.

     شرطِ «دستِ‌کم یک دکمه» عمدی است: ستونی که فعلاً خالی است ولی
     سرستونِ واقعی دارد باید بیاید، وگرنه کاربر خیال می‌کند ستون را
     جا انداخته‌ایم. */
  function dataless(tbl, i) {
    var body = tbl.querySelector('tbody');
    if (!body) return false;
    var rows = [].slice.call(body.rows).slice(0, 40);
    var ctl = false, seen = 0;
    for (var r = 0; r < rows.length; r++) {
      var td = rows[r].children[i];
      if (!td) continue;
      seen++;
      if (td.querySelector('input, select, textarea')) return false;
      if (td.querySelector('button')) ctl = true;
      var c = td.cloneNode(true);
      /* فقط دکمه و نشانه حذف می‌شوند. متنِ لینک داده است — نامِ
         فایل، شمارهٔ سند، آدرسِ سامانه — و اگر این‌جا حذفش کنیم،
         اولین ستونِ لینک‌دار بی‌صدا از خروجی می‌افتد. */
      [].slice.call(c.querySelectorAll('button, svg')).forEach(function (x) {
        x.parentNode.removeChild(x);
      });
      if (T(c.textContent)) return false;
    }
    return seen > 0 && ctl;
  }

  /* ستونی که سرستونش خالی یا «#» است، داده نیست. */
  function headCells(tbl) {
    var tr = tbl.querySelector('thead tr');
    if (!tr) return null;
    var out = [];
    [].slice.call(tr.children).forEach(function (th, i) {
      var t = T(th.textContent).replace(/[↑↓⇅]/g, '').trim();
      var skip = !t || t === '#' || dataless(tbl, i);
      out.push({ i: i, t: t, skip: skip });
    });
    return out;
  }

  function cellText(td) {
    var f = td.querySelector('input, select, textarea');
    if (f) {
      if (f.tagName === 'SELECT')
        return T(f.options[f.selectedIndex] ? f.options[f.selectedIndex].text : f.value);
      if (f.type === 'checkbox') return f.checked ? 'بله' : 'خیر';
      return T(f.value);
    }
    return T(td.textContent);
  }

  /* فقط رقم و جداکنندهٔ هزار و یک ممیز — و فاصله جزوشان نیست.

     اولین نسخه فاصله را هم جداکنندهٔ هزار می‌شمرد و شمارهٔ موبایل را
     خراب می‌کرد: «۰۹۱۲ ۳۴۵ ۶۷۸۹» در فایل می‌شد 9123456789 — صفرِ
     اولش رفته. در جدولِ تأمین‌کننده و مخاطب شماره دقیقاً همین شکل
     نوشته می‌شود. */
  var NUMLIKE = /^[-+]?[۰-۹0-9][۰-۹0-9,،٬]*([.٫][۰-۹0-9]+)?$/;

  function toLatin(s) {
    return String(s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
  }

  function value(s) {
    if (!s) return '';
    if (!NUMLIKE.test(s)) return s;
    var plain = toLatin(s).replace(/[,،٬]/g, '').replace('٫', '.');
    var bare = plain.replace(/^[-+]/, '');
    /* صفرِ اول یعنی این شناسه است نه عدد: شماره، کدِ ملی، شمارهٔ
       حساب. عدد که بشود، صفرش برای همیشه می‌رود. («۰٫۵» صفرِ اول
       ندارد — بعدش ممیز است، نه رقم.) */
    if (/^0[0-9]/.test(bare)) return s;
    /* خودِ اکسل بیش از پانزده رقمِ معنادار را نگه نمی‌دارد و بقیه را
       صفر می‌کند؛ شمارهٔ کارت و شبا همین‌طور خراب می‌شوند. */
    if (bare.replace(/[^0-9]/g, '').length > 15) return s;
    var n = Number(plain);
    return Number.isFinite(n) ? n : s;
  }

  function visible(tr) {
    if (tr.classList.contains('tbl-empty')) return false;
    if (tr.hasAttribute('hidden')) return false;
    /* فیلترِ ستونی ردیف را با display پنهان می‌کند. */
    return tr.offsetParent !== null;
  }

  /* جدول → آرایهٔ دوبعدی، آمادهٔ اکسل. */
  function grab(tbl) {
    var cols = headCells(tbl);
    if (!cols) return null;
    var keep = cols.filter(function (c) { return !c.skip; });
    if (!keep.length) return null;

    var aoa = [keep.map(function (c) { return c.t; })];
    var body = tbl.querySelector('tbody');
    if (body) [].slice.call(body.rows).forEach(function (tr) {
      if (!visible(tr)) return;
      var row = keep.map(function (c) {
        var td = tr.children[c.i];
        return td ? value(cellText(td)) : '';
      });
      /* ردیفِ یکسره خالی به کار کسی نمی‌آید. */
      if (row.some(function (v) { return v !== '' && v !== null; })) aoa.push(row);
    });
    return aoa;
  }

  /* نامِ برگه: اکسل سقفِ سی‌ویک نویسه دارد و چند نویسه را هم قبول
     نمی‌کند. */
  function sheetName(s) {
    return (T(s).replace(/[\\\/\?\*\[\]:]/g, ' ').trim() || 'Sheet').slice(0, 31);
  }

  function stamp() {
    var d = new Date();
    var p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
           '-' + p(d.getHours()) + p(d.getMinutes());
  }

  /* یک برگه از یک آرایهٔ دوبعدی، با سه چیزی که برای یک جدولِ فارسی
     لازم است:

     فیلترِ خودکار روی سطرِ سرستون — و این همان چیزی است که مشکلِ
     «تاریخِ شمسی در اکسل تاریخ نیست» را عملاً حل می‌کند: تاریخ متن
     می‌ماند (که درست است، چون اکسل تقویمِ شمسی ندارد)، ولی چون
     «۱۴۰۳/۰۹/۲۲» با ترتیبِ الفبایی هم همان ترتیبِ زمانی را می‌دهد،
     مرتب‌سازیِ متنیِ اکسل روی ستونِ تاریخ درست کار می‌کند.

     پهنای ستون از بلندترین محتوای همان ستون. */
  /* راست‌چینی سرِ کتاب نوشته می‌شود، نه سرِ برگه. کلِ برنامه
     راست‌چین است؛ بی این، فایل که باز شود ستونِ اول سمتِ چپ می‌نشیند
     و کاربر خیال می‌کند ستون‌ها برعکس شده‌اند.

     این یکی آزموده شد، نه حدس: ws['!views'] = [{RTL:true}] در نسخهٔ
     ۰٫۱۸٫۵ هیچ اثری ندارد — کتابخانه آن را نمی‌نویسد و بی‌صدا رد
     می‌شود. فایلِ بیرون‌آمده را باز کردیم و در
     xl/worksheets/sheet1.xml فقط <sheetView workbookViewId="0"/> بود.
     با wb.Workbook.Views[0].RTL همان‌جا rightToLeft="1" می‌آید. */
  function book() {
    var wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true }] };
    return wb;
  }

  function sheetOf(aoa) {
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = aoa[0].map(function (h, i) {
      var w = String(h).length;
      for (var r = 1; r < aoa.length; r++)
        w = Math.max(w, String(aoa[r][i] == null ? '' : aoa[r][i]).length);
      return { wch: Math.min(40, Math.max(9, w + 3)) };
    });
    if (aoa.length > 1 && aoa[0].length)
      ws['!autofilter'] = { ref: XLSX.utils.encode_range({
        s: { r: 0, c: 0 }, e: { r: aoa.length - 1, c: aoa[0].length - 1 } }) };
    return ws;
  }

  /* نامِ برگه‌ها در یک فایل باید یکتا باشد، وگرنه اکسل فایل را
     خراب می‌داند. */
  function uniq(name, taken) {
    var n = sheetName(name), base = n, k = 2;
    while (taken.indexOf(n) >= 0) {
      var tail = ' (' + k + ')';
      n = base.slice(0, 31 - tail.length) + tail;
      k++;
    }
    taken.push(n);
    return n;
  }

  async function lib() {
    var ready = false;
    try { ready = await ensureXlsxLib(); } catch (e) { ready = false; }
    if (!ready) alert('کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).');
    return ready;
  }

  function write(wb, name) {
    XLSX.writeFile(wb, (sheetName(name) || 'table') + '-' + stamp() + '.xlsx');
  }

  async function save(tbl, title) {
    if (!(await lib())) return false;
    var aoa = grab(tbl);
    if (!aoa || aoa.length < 2) { alert('این جدول الان ردیفی برای خروجی ندارد.'); return false; }
    try {
      var wb = book();
      XLSX.utils.book_append_sheet(wb, sheetOf(aoa), sheetName(title));
      write(wb, title);
      return true;
    } catch (e) {
      console.error('[خروجیِ جدول]', e);
      alert('ساختنِ فایل نشد.');
      return false;
    }
  }

  /* همهٔ جدول‌های یک بخش در یک فایل، هر کدام یک برگه.

     چرا لازم بود: دو روز پیش خواندنِ اکسلِ چندبرگه‌ای به «سیستم‌ها»
     اضافه شد — ورودی چندبرگه‌ای، ولی خروجی هر جدول یک فایلِ جدا.
     بخشی با پنج جدول یعنی پنج بار کلیک و پنج فایل. */
  async function saveAll(tables, title) {
    if (!(await lib())) return false;
    try {
      var wb = book(), taken = [], n = 0, skipped = [];
      tables.forEach(function (tbl) {
        var aoa = grab(tbl);
        if (!aoa || aoa.length < 2) { skipped.push(titleOf(tbl)); return; }
        XLSX.utils.book_append_sheet(wb, sheetOf(aoa), uniq(titleOf(tbl), taken));
        n++;
      });
      if (!n) { alert('هیچ‌کدام از جدول‌های این بخش الان ردیفی ندارند.'); return false; }
      write(wb, title);
      /* جدولِ خالی بی‌صدا رد نشود: کاربری که سه جدول می‌بیند و فایلی
         تک‌برگه می‌گیرد، حق دارد بداند چرا. */
      if (skipped.length)
        alert('این جدول‌ها ردیفی نداشتند و در فایل نیامدند:\n— ' + skipped.join('\n— '));
      return true;
    } catch (e) {
      console.error('[خروجیِ بخش]', e);
      alert('ساختنِ فایل نشد.');
      return false;
    }
  }

  /* عنوانِ جدول از سرتیترِ پانلش — ولی بی خودِ دکمه.

     دکمه داخلِ همان h3 می‌نشیند، پس textContent برچسبِ خودش را هم
     برمی‌داشت: نامِ فایل می‌شد «فهرستِ سیستم‌هااکسل». */
  function headText(h) {
    if (!h) return '';
    var c = h.cloneNode(true);
    [].slice.call(c.querySelectorAll('.tx-go')).forEach(function (x) {
      x.parentNode.removeChild(x);
    });
    return T(c.textContent);
  }

  function titleOf(tbl) {
    var pan = tbl.closest('.panel');
    return headText(pan ? pan.querySelector('h3') : null) || 'جدول';
  }

  /* دکمه خودش کنارِ سرتیترِ هر پانلی که جدول دارد می‌نشیند — تا
     برای سیزده بخش سیزده‌بار دکمه در مارک‌آپ نوشته نشود، و بخشِ
     بعدی هم رایگان داشته باشدش. */
  /* دسترسی: همان تیکِ «خروجیِ اکسل» در پنلِ ادمین. اگر برای این
     کاربر بسته باشد، دکمه اصلاً ساخته نمی‌شود — نه این‌که ساخته
     شود و بعد پنهان، چون آن‌وقت با یک خطِ CSS برمی‌گردد.

     قابلیتِ تازه‌ای ساخته نشد: «export» از قبل همین را می‌گفت، فقط
     دامنه‌اش دو دکمهٔ برنامهٔ ماه بود. دو تیکِ جدا برای «خروجیِ
     برنامهٔ ماه» و «خروجیِ بقیهٔ جدول‌ها» یعنی ادمین باید فرقی را
     یادش بماند که وجود ندارد. */
  function allowed() {
    try { if (typeof featClosed === 'function') return !featClosed('export'); } catch (e) { }
    try {
      var off = window.KARTABL_OFF;
      return !(Array.isArray(off) && off.indexOf('export') >= 0);
    } catch (e) { }
    return true;
  }

  function tablesIn(el) {
    return [].slice.call(el.querySelectorAll('.panel .tbl-wrap table'))
      .filter(function (t) { return t.querySelector('tbody'); });
  }

  /* دکمهٔ بخش: فقط جایی که بیش از یک جدول هست. برای بخشِ تک‌جدولی
     دو دکمه‌ای که یک کار می‌کنند، فقط گیج‌کننده است. */
  function fitSection(scope) {
    [].slice.call(scope.querySelectorAll('section.view')).forEach(function (sec) {
      var head = sec.querySelector('.section-title');
      if (!head || head.querySelector('.tx-all')) return;
      var tbls = tablesIn(sec);
      if (tbls.length < 2) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tx-go tx-all';
      b.setAttribute('data-feat', 'export');
      b.title = 'همهٔ جدول‌های این بخش در یک فایل، هر جدول یک برگه';
      b.innerHTML = '<svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg>' +
                    '<span>اکسلِ همهٔ جدول‌ها (' + faN(tbls.length) + ')</span>';
      b.addEventListener('click', function () {
        b.disabled = true;
        saveAll(tablesIn(sec), headText(head) || 'بخش')
          .then(function () { b.disabled = false; });
      });
      head.appendChild(b);
      /* عدد سرِ رندر حساب شده؛ اگر جدولی بعداً آمد یا رفت، برچسب
         دروغ می‌گوید. پس هر بار که موس روی دکمه می‌رود تازه‌اش
         می‌کنیم — فایل از اول درست بود، حالا برچسب هم هست. */
      b.addEventListener('pointerenter', function () {
        var now = tablesIn(sec).length;
        var sp = b.querySelector('span');
        if (sp) sp.textContent = 'اکسلِ همهٔ جدول‌ها (' + faN(now) + ')';
      });
    });
  }

  /* سرتیترِ پانل، هر جای پانل که باشد.

     پیش از این فقط «.panel > h3» بود — یعنی سرتیتری که بچهٔ مستقیمِ
     پانل باشد. سه جدولِ بخشِ «وی‌ام» سرتیترشان داخلِ .vm-head است،
     پس هیچ دکمه‌ای نمی‌گرفتند و فقط چون آن بخش اتفاقاً سه جدول دارد
     با دکمهٔ «همهٔ جدول‌ها» قابلِ خروجی بودند. یک جدول کمتر، و اصلاً
     راهی نبود. */
  function headOf(pan) {
    var h = pan.querySelector('h3, h4');
    if (h && h.closest('.panel') === pan) return h;

    /* پانلی که اصلاً سرتیتر ندارد — بخش‌های مشترک همین‌طورند: ردیفِ
       اولشان یک نوارِ ابزار است. دکمه را روی همان نوار می‌نشانیم، و
       اگر نواری هم نبود خودمان یک نوارِ خالی پیش از جدول می‌سازیم.
       وگرنه آن جدول هیچ راهی برای خروجی ندارد و هیچ‌کس هم خبردار
       نمی‌شود. */
    var bar = pan.querySelector(':scope > .sh-bar, :scope > .toolbar, :scope > .vm-head');
    if (bar) return bar;

    var wrap = pan.querySelector(':scope > .tbl-wrap');
    if (!wrap) return null;
    var made = pan.querySelector(':scope > .tx-bar');
    if (!made) {
      made = document.createElement('div');
      made.className = 'tx-bar';
      pan.insertBefore(made, wrap);
    }
    return made;
  }

  function fit(root) {
    if (!allowed()) return;
    var scope = root && root.querySelectorAll ? root : document;
    fitSection(scope);
    [].slice.call(scope.querySelectorAll('.panel')).forEach(function (pan) {
      var h = headOf(pan);
      if (!h || h.querySelector('.tx-go')) return;
      var tbl = pan.querySelector('.tbl-wrap table');
      if (!tbl || tbl.closest('.panel') !== pan) return;
      if (!tbl.querySelector('tbody')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tx-go';
      b.setAttribute('data-feat', 'export');
      b.title = 'خروجیِ اکسل — دقیقاً همین چیزی که می‌بینید';
      b.innerHTML = '<svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg>' +
                    '<span>اکسل</span>';
      b.addEventListener('click', function () {
        b.disabled = true;
        save(tbl, titleOf(tbl)).then(function () { b.disabled = false; });
      });
      h.appendChild(b);
    });
  }

  /* بخش‌ها دیر رندر می‌شوند، پس یک بار سرِ شروع کافی نیست. */
  document.addEventListener('click', function (e) {
    var n = e.target && e.target.closest && e.target.closest('.navbtn[data-view]');
    if (n) setTimeout(function () { fit(document); }, 260);
  });

  return { grab: grab, save: save, saveAll: saveAll, fit: fit };
})();
