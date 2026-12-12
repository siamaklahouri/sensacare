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

  /* ستونی که سرستونش خالی یا «#» است، داده نیست. */
  function headCells(tbl) {
    var tr = tbl.querySelector('thead tr');
    if (!tr) return null;
    var out = [];
    [].slice.call(tr.children).forEach(function (th, i) {
      var t = T(th.textContent).replace(/[↑↓⇅]/g, '').trim();
      var skip = !t || t === '#' || th.classList.contains('col-del') ||
                 th.classList.contains('sy-no');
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

  /* فقط رقم و جداکنندهٔ هزار و یک ممیز. */
  var NUMLIKE = /^[-+]?[۰-۹0-9][۰-۹0-9,،٬ ]*([.٫][۰-۹0-9]+)?$/;

  function toLatin(s) {
    return String(s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
  }

  function value(s) {
    if (!s) return '';
    if (!NUMLIKE.test(s)) return s;
    var n = Number(toLatin(s).replace(/[,،٬\s]/g, '').replace('٫', '.'));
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

  async function save(tbl, title) {
    var ready = false;
    try { ready = await ensureXlsxLib(); } catch (e) { ready = false; }
    if (!ready) { alert('کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return false; }
    var aoa = grab(tbl);
    if (!aoa || aoa.length < 2) { alert('این جدول الان ردیفی برای خروجی ندارد.'); return false; }
    try {
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = aoa[0].map(function (h, i) {
        var w = String(h).length;
        for (var r = 1; r < aoa.length; r++)
          w = Math.max(w, String(aoa[r][i] == null ? '' : aoa[r][i]).length);
        return { wch: Math.min(40, Math.max(9, w + 3)) };
      });
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName(title));
      XLSX.writeFile(wb, (sheetName(title) || 'table') + '-' + stamp() + '.xlsx');
      return true;
    } catch (e) {
      console.error('[خروجیِ جدول]', e);
      alert('ساختنِ فایل نشد.');
      return false;
    }
  }

  /* عنوانِ جدول از سرتیترِ پانلش. */
  function titleOf(tbl) {
    var pan = tbl.closest('.panel');
    var h = pan ? pan.querySelector('h3') : null;
    return h ? T(h.textContent) : 'جدول';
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

  function fit(root) {
    if (!allowed()) return;
    var scope = root && root.querySelectorAll ? root : document;
    [].slice.call(scope.querySelectorAll('.panel > h3')).forEach(function (h) {
      if (h.querySelector('.tx-go')) return;
      var pan = h.parentElement;
      var tbl = pan.querySelector('.tbl-wrap table');
      if (!tbl || !tbl.querySelector('tbody')) return;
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

  return { grab: grab, save: save, fit: fit };
})();
