/* ==================== موتورِ دفترها ====================
   هفت بخشِ تازه — قراردادها، تأمین‌کننده‌ها، دارایی‌ها، جلسات، آموزش،
   بازخوردها و وی‌پی‌ان‌های سازمان — همه یک شکل‌اند: یک جدولِ ردیفی که
   خانه‌هایش همان‌جا ویرایش می‌شوند، یک جست‌وجو، چند کارتِ خلاصه بالای
   سرش، و یک فرمِ افزودن پایینش.

   پس هفت بار نوشته نشده‌اند. این‌جا یک موتور است و هر بخش فقط یک
   «مشخصات» می‌دهد: ستون‌هایش چیست و کارت‌هایش چه می‌شمارند. دلیلش
   فقط کمترنویسی نیست: وقتی فردا ستونِ تاریخ باید تقویمِ شمسی بگیرد یا
   چاپ باید ستونِ دکمه‌ها را بیندازد، یک جا عوض می‌شود و هر هفت بخش
   با هم درست می‌مانند — نه این‌که شش‌تایش درست شود و یکی جا بماند.

   سه چیز که عمداً این‌طور است:

   یک) داده در خودِ کارتابل می‌نشیند (state.<کلید>)، مثلِ سیستم‌ها و
   رانبوک‌ها. پس خودش پشتیبان می‌گیرد، همگام می‌شود و در جست‌وجوی
   سراسری پیدا می‌شود؛ هیچ مسیرِ تازه‌ای روی سرور نمی‌خواهد.

   دو) سرستون و فرمِ افزودن از همان فهرستِ ستون‌ها ساخته می‌شوند، نه
   دستی در قالب. جدولی که سرستونش با خانه‌هایش یکی نباشد، بدترین
   جدول است: آدم عددِ ستونِ بغل را می‌خواند و نمی‌فهمد.

   سه) عنوانِ بخش در خودِ قالب می‌ماند و این موتور فقط تنه را می‌سازد.
   دکمهٔ چاپ و جست‌وجوی سراسری سراغِ «.section-title» می‌روند و همان
   اول کارِ صفحه می‌چرخند؛ اگر عنوان را هم این‌جا می‌ساختیم، بخش‌های
   تازه از چاپ جا می‌افتادند. */
window.LEDGER = (function () {
  "use strict";

  var REG = {};

  function $(id) { return document.getElementById(id); }
  function T(v) { return String(v == null ? '' : v).trim(); }

  /* رقمِ فارسی و عربی به لاتین: کسی که «۱۴۰۴» می‌نویسد همان ۱۴۰۴ را
     می‌خواهد، و کسی که «۱۹۲» را جست‌وجو می‌کند همان «192» را. */
  function lat(v) {
    return T(v)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  function norm(v) { return lat(v).toLowerCase(); }

  function toNum(v) {
    var n = parseFloat(lat(v).replace(/[^\d.\-]/g, ''));
    return isFinite(n) ? n : 0;
  }

  /* مبلغ با جداکنندهٔ هزارگان. عددِ خامِ «125000000» در یک ستون اصلاً
     خوانده نمی‌شود: یک صفرِ کم یا زیاد دیده نمی‌شود و دقیقاً همان‌جا
     مهم است که دیده شود. */
  function money(v) {
    if (!T(v)) return '';
    var n = Math.round(toNum(v));
    return (n < 0 ? '−' : '') + fa(Math.abs(n).toLocaleString('en-US'));
  }

  /* چند روز تا این تاریخ. منفی یعنی گذشته، صفر یعنی همین امروز.

     floor است و نه round یا ceil، چون toStamp لحظهٔ *پایانِ* آن روز را
     می‌دهد (۲۳:۵۹:۵۹) نه آغازش: مهلتِ امروز تا شبِ امروز است. با ceil
     مهلتِ امروز «۱ روز» می‌شد و دهم «۱۱ روز» — یک روز جلوتر از
     واقعیت، در ستونی که آدم رویش حساب می‌کند. */
  function daysLeft(v) {
    var dp = window.DatePick;
    if (!dp || !T(v)) return null;
    var p = dp.parse(v);
    if (!p) return null;
    var ms = dp.toStamp(p.jy, p.jm, p.jd);
    if (!ms) return null;
    return Math.floor((ms - Date.now()) / 86400000);
  }

  /* ---------- دو قاعدهٔ کوچکِ فارسی ----------
     موتور نامِ بخش را در جمله می‌گذارد، پس باید «هنوز قراردادی ثبت
     نشده» بسازد و «هنوز تأمین‌کننده‌ای»، نه «تأمین‌کنندهی». همین دو
     تابع جلوی هفت جملهٔ غلط را می‌گیرد. */
  function ya(w) {
    w = T(w);
    if (/[هی]$/.test(w)) return w + '‌ای';
    if (/[اوآ]$/.test(w)) return w + 'یی';
    return w + 'ی';
  }
  function ez(w) {
    w = T(w);
    if (/ه$/.test(w)) return w + 'ٔ';
    if (/[اوآ]$/.test(w)) return w + 'ی';
    return w + 'ِ';
  }

  function FS() { return window.FASEARCH || null; }

  /* ROWNOTE با const تعریف شده، پس روی window نمی‌نشیند. */
  function rn() {
    try { return (typeof ROWNOTE !== 'undefined' && ROWNOTE) ? ROWNOTE : null; }
    catch (e) { return null; }
  }

  function st() {
    try { return state || null; } catch (e) { return null; }
  }

  /* ---------- کارت‌های خلاصه ----------
     «alert» و «clear» همان دو حالتِ هشدار و آسوده‌اند که بقیهٔ بخش‌ها
     هم دارند؛ عددِ tone دیگر رنگی نمی‌آورد. */
  /* رنگ فقط جایی که معنا دارد — همان قاعده‌ای که داشبورد گرفت.
     پیش از این هر کارت به نوبت یکی از چهار رنگِ کارتابل را می‌گرفت،
     پس «نوع‌های در کار: ۰» بنفش بود و «درس‌ها: ۰» فیروزه‌ای، بی‌آن‌که
     عدد چیزی بگوید. حالا کارتِ خنثا خنثاست و فقط هشدار و آسودگی رنگ
     دارند. */

  /* آیکنِ برداری از همان اسپرایتِ نوارِ کنار. این کارت‌ها تا پیش از
     این شکلکِ سیستمی داشتند و کنارِ نوارِ برداری وصله به نظر می‌آمدند
     — یک صفحه و دو زبانِ تصویری. */
  function I(id) {
    return '<svg class="st-ic ic-' + id.slice(2) + '" aria-hidden="true">' +
           '<use href="#' + id + '"></use></svg>';
  }

  function statHtml(s) {
    var t = s.tone;
    var cls = 'stat ' + (t === 'alert' ? 'is-alert' : t === 'clear' ? 'is-clear' : 'plain');
    return '<div class="' + cls + '"><div class="stat-head">' +
      '<span class="stat-ic">' + (s.ic || '') + '</span>' +
      '<span class="stat-lbl">' + escapeHtml(T(s.lbl)) + '</span></div>' +
      '<div class="stat-val">' + (s.val == null ? '' : s.val) + '</div>' +
      (T(s.sub) ? '<div class="stat-sub">' + escapeHtml(T(s.sub)) + '</div>' : '') +
      '</div>';
  }

  /* ---------- یک بخش ---------- */
  function make(spec) {
    var id = spec.id;
    var P = 'lg_' + id;
    var cols = spec.cols || [];
    var q = '';
    var wired = false, built = false;

    function rows() {
      var s = st();
      if (!s) return [];
      if (!Array.isArray(s[spec.key])) {
        s[spec.key] = [];
        try { scheduleSave(); } catch (e) { }
      }
      return s[spec.key];
    }

    function host() { return $(P); }

    function hit(r) {
      if (!q) return true;
      var f = FS();
      var vals = cols.map(function (c) { return r[c.k]; }).concat([r.note]);
      if (!f) return vals.some(function (v) { return norm(v).indexOf(norm(q)) >= 0; });
      return f.match(vals, f.terms(q));
    }

    /* شمارِ هر مقدار در یک ستون — برای کارت‌ها و برای نشانِ تکراری */
    function counts(k) {
      var c = {};
      rows().forEach(function (r) {
        var v = norm(r[k]);
        if (v) c[v] = (c[v] || 0) + 1;
      });
      return c;
    }

    var H = {
      T: T, lat: lat, norm: norm, num: toNum, money: money,
      daysLeft: daysLeft, counts: counts, fa: fa,
      /* چندتا ردیف این شرط را دارند */
      count: function (fn) { return rows().filter(fn).length; },
      sum: function (k, fn) {
        return rows().reduce(function (a, r) {
          return (fn && !fn(r)) ? a : a + toNum(r[k]);
        }, 0);
      },
      uniq: function (k) { return Object.keys(counts(k)).length; },
      /* نزدیک‌ترین تاریخِ نگذشته در ستونِ k */
      soonest: function (k) {
        var best = null;
        rows().forEach(function (r) {
          var d = daysLeft(r[k]);
          if (d == null || d < 0) return;
          if (best == null || d < best) best = d;
        });
        return best;
      },
      /* چندتا تاریخِ گذشته یا نزدیک */
      within: function (k, days, fn) {
        return rows().filter(function (r) {
          if (fn && !fn(r)) return false;
          var d = daysLeft(r[k]);
          return d != null && d <= days;
        }).length;
      }
    };

    function opts(c, cur) {
      var list = (c.opts || []).slice();
      var v = T(cur);
      if (v && list.indexOf(v) < 0) list.unshift(v);
      if (!c.must) list.unshift('');
      var seen = {};
      return list.filter(function (x) {
        if (seen[x]) return false;
        seen[x] = 1;
        return true;
      }).map(function (o) {
        return '<option value="' + escapeHtml(o) + '"' + (o === v ? ' selected' : '') + '>' +
          (o === '' ? '—' : escapeHtml(o)) + '</option>';
      }).join('');
    }

    /* size="1" نه برای این‌که کادر کوچک شود — پهنایش را CSS می‌دهد —
       بلکه چون جدول با width:max-content پهن می‌شود و «پهنای ذاتیِ»
       یک input بیست نویسه است، هرچه CSS بگوید. بی این، جدولِ
       وی‌پی‌ان هزار و هفتصد پیکسل می‌شد و چهار ستونِ آخرش بیرونِ
       قاب می‌افتاد، در حالی که کفِ ستون‌ها جمعاً هزار و سیصد است. */
    var SAFE = ' size="1" autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"';

    function input(c, i, v) {
      var cls = 'lg-in' + (c.type === 'date' ? ' lg-date' : '') +
        (c.type === 'money' || c.type === 'num' ? ' lg-n' : '');
      var show = c.type === 'money' ? money(v) : T(v);
      return '<input type="text" class="' + cls + '" data-f="' + c.k + '" data-i="' + i + '"' +
        ' aria-label="' + escapeHtml(T(c.t)) + '"' +
        (c.type === 'date' ? ' data-date' : '') +
        (c.ascii || c.type === 'money' || c.type === 'num' ? ' data-ascii' : '') +
        (c.type === 'money' || c.type === 'num' ? ' inputmode="numeric"' : '') +
        ' value="' + escapeHtml(show) + '" placeholder="' + escapeHtml(T(c.ph)) + '"' + SAFE + '>';
    }

    /* «چند روز مانده» زیرِ خودِ تاریخ می‌نشیند، نه در ستونی جدا.

       اول ستونِ جدا بود و در جدولِ وی‌پی‌ان که دوازده ستون داشت،
       همان یک ستونِ اضافه جدول را از قابِ صفحه بیرون می‌برد و دو
       ستونِ آخر دیده نمی‌شد. کنارِ هم هم خواناتر است: تاریخ و
       معنی‌اش با یک نگاه، نه با نگاه به دو جای صفحه. */
    function left(r) {
      var d = daysLeft(r[spec.exp]);
      if (d == null) return '';
      var cls = d < 0 ? ' is-over' : d <= 30 ? ' is-soon' : '';
      var txt = d < 0 ? fa(-d) + ' روز گذشته'
        : d === 0 ? 'همین امروز'
        : fa(d) + ' روز مانده';
      return '<i class="lg-left' + cls + '">' + txt + '</i>';
    }

    function cell(r, i, c) {
      /* نامِ ستون روی خودِ خانه می‌نشیند. کادرهای متنی را «placeholder»
         نام می‌دهد، ولی کشویی placeholder ندارد و بی این، صفحه‌خوان
         فقط می‌گفت «کشویی» — بیست‌وچند کشویی بی‌نام در یک جدول. */
      if (c.type === 'sel')
        return '<td><select class="lg-sel" data-f="' + c.k + '" data-i="' + i + '" ' +
          'aria-label="' + escapeHtml(T(c.t)) + '" ' +
          'data-st="' + escapeHtml(T(r[c.k])) + '">' + opts(c, r[c.k]) + '</select></td>';
      if (spec.exp === c.k)
        return '<td><div class="lg-dcell">' + input(c, i, r[c.k]) + left(r) + '</div></td>';
      return '<td>' + input(c, i, r[c.k]) + '</td>';
    }

    /* پهنا «کف» است، نه «قد»: جدول خودش به اندازهٔ محتوایش باز
       می‌شود و اگر از قابِ صفحه بزند بیرون، tbl-wrap اسکرولِ افقی
       می‌دهد — همان کاری که جدولِ پینگ هم می‌کند.

       اولین بار پهناها درصدی بودند و جدولِ وی‌پی‌ان که دوازده ستون
       دارد همه را له کرد: ستونِ «نوع» شد یک حرف و تاریخِ انقضا
       «۰۲». ستونی که بریده شود از نبودنش بدتر است، چون آدم عددِ
       نصفه را می‌خوانَد و باور می‌کند. */
    function thead() {
      return '<tr><th style="min-width:26px;">#</th>' +
        cols.map(function (c) {
          return '<th' + (c.w ? ' style="min-width:' + c.w + '"' : '') + '>' +
            escapeHtml(T(c.t)) + '</th>';
        }).join('') +
        '<th style="min-width:' + (rn() ? '92px' : '54px') + '" class="col-del"></th></tr>';
    }

    function addForm() {
      return cols.map(function (c) {
        var fid = P + '_n_' + c.k;
        if (c.type === 'sel')
          return '<select id="' + fid + '" class="lg-sel" aria-label="' + escapeHtml(T(c.t)) + '">' +
            opts(c, '') + '</select>';
        var inp = '<input type="text" id="' + fid + '" placeholder="' + escapeHtml(T(c.ph) || T(c.t)) + '"' +
          (c.type === 'date' ? ' data-date' : '') +
          (c.ascii || c.type === 'money' || c.type === 'num' ? ' data-ascii' : '') +
          (c.type === 'money' || c.type === 'num' ? ' inputmode="numeric"' : '') +
          ' aria-label="' + escapeHtml(T(c.t)) + '"' + SAFE + '>';
        /* نشانهٔ تقویم روی «والدِ» خانه می‌نشیند. والدِ این یکی شبکهٔ
           فرمِ افزودن بود، پس نشانه می‌رفت ته ردیف، کنارِ خانه‌ای
           که ربطی به تاریخ نداشت. */
        return c.type === 'date' ? '<span class="lg-dw">' + inp + '</span>' : inp;
      }).join('') +
      '<button type="button" class="btn btn-brass lg-go" id="' + P + '_add">＋ افزودن</button>';
    }

    /* تنه یک بار ساخته می‌شود؛ بعدش فقط tbody و کارت‌ها عوض می‌شوند.
       اگر هر بار همهٔ تنه را از نو می‌نوشتیم، خانه‌ای که دستِ کاربر
       در آن است زیرِ انگشتش پاک می‌شد. */
    function build() {
      var h = host();
      if (!h || built) return !!h;
      h.innerHTML =
        (spec.xlsx === false ? '' :
        '<div class="toolbar lg-xbar" data-feat="xlsx">' +
          '<button type="button" class="btn btn-brass" id="' + P + '_xin"><svg class="st-ic ic-up" aria-hidden="true"><use href="#i-up"></use></svg> خواندن از فایل اکسل</button>' +
          '<button type="button" class="btn btn-ghost" id="' + P + '_xout" ' +
            'title="همین جدول، با همین ستون‌ها، در یک فایلِ اکسل"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> خروجیِ اکسل</button>' +
          '<button type="button" class="btn btn-ghost" id="' + P + '_xsamp" ' +
            'title="یک فایلِ خالی با همین ستون‌ها"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> نمونهٔ اکسل</button>' +
          '<input type="file" id="' + P + '_xfile" accept=".xlsx,.xlsm,.xls,.csv" ' +
            'aria-label="فایلِ اکسل" style="display:none;">' +
          '<span class="save-hint" id="' + P + '_xst" style="font-size:11.5px;"></span>' +
        '</div>') +
        '<div class="lg-bar">' +
          '<input type="text" class="lg-find" id="' + P + '_q" placeholder="' +
            escapeHtml(T(spec.findPh) || 'جست‌وجو در همهٔ ستون‌ها…') + '"' + SAFE + '>' +
          '<span class="lg-count" id="' + P + '_c"></span>' +
        '</div>' +
        '<div class="cards" id="' + P + '_cards"></div>' +
        (T(spec.warn) ? '<div class="lg-warn">' + spec.warn + '</div>' : '') +
        '<div class="panel">' +
          '<h3>' + (spec.ic || '') + ' ' + escapeHtml(T(spec.listTtl) || T(spec.title)) + '</h3>' +
          '<div class="tbl-wrap"><table class="lg-tab"><thead id="' + P + '_h"></thead>' +
            '<tbody id="' + P + '_b"></tbody></table></div>' +
          '<div class="lg-add addrow" id="' + P + '_form">' + addForm() + '</div>' +
          '<div class="save-hint" style="margin-top:9px;">' +
            (T(spec.hint) || 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود.') +
          '</div>' +
        '</div>';
      built = true;
      return true;
    }

    function render() {
      if (!build()) return;
      var all = rows();
      var list = all.map(function (r, i) { return { r: r, i: i }; })
        .filter(function (x) { return hit(x.r); });

      var hd = $(P + '_h');
      if (hd) hd.innerHTML = thead();

      var cardBox = $(P + '_cards');
      if (cardBox) {
        var sts = [];
        try { sts = (spec.cards ? spec.cards(all, H) : []) || []; }
        catch (e) { console.error('[' + id + ']', e); sts = []; }
        cardBox.innerHTML = sts.filter(Boolean).map(statHtml).join('');
      }

      var span = cols.length + 2;
      var body = $(P + '_b');
      body.innerHTML = list.map(function (x, n) {
        return '<tr data-idx="' + x.i + '">' +
          '<td class="lg-no">' + fa(n + 1) + '</td>' +
          cols.map(function (c) { return cell(x.r, x.i, c); }).join('') +
          '<td class="lg-acts">' +
            (rn() ? rn().btn(!!T(x.r.note), { 'data-lg-note': x.i },
              T(spec.noteTtl) || 'یادداشتِ این ردیف') : '') +
            '<button class="btn-del" data-lg-del="' + x.i + '" title="حذف این ردیف">✕</button>' +
          '</td></tr>';
      }).join('') || ('<tr class="tbl-empty"><td colspan="' + span + '">' +
        '<span class="te-ic">' + (spec.ic || I('i-check')) + '</span>' +
        '<div class="te-h">' + (all.length ? 'با این جست‌وجو چیزی پیدا نشد'
          : 'هنوز ' + ya(spec.one) + ' ثبت نشده') + '</div>' +
        '<div class="te-p">' + (all.length ? 'عبارتِ دیگری را امتحان کنید.'
          : escapeHtml(T(spec.empty) || ('با فرمِ پایین اولین ' + spec.one + ' را اضافه کنید.'))) +
        '</div></td></tr>');

      var cnt = $(P + '_c');
      if (cnt) cnt.textContent = all.length
        ? (q ? fa(list.length) + ' از ' + fa(all.length) + ' ' + spec.one
             : fa(all.length) + ' ' + spec.one)
        : '';

      /* تقویمِ شمسی روی خانه‌های تاریخِ تازه‌ساخته */
      if (window.datePickScan) { try { datePickScan(body); } catch (e) { } }
      if (window.tableSizeSweep) { try { tableSizeSweep(); } catch (e) { } }
    }

    function put(i, k, v) {
      var r = rows()[i];
      if (!r) return;
      var c = cols.filter(function (x) { return x.k === k; })[0] || {};
      r[k] = (c.type === 'money' || c.type === 'num') ? lat(v).replace(/[^\d.\-]/g, '') : T(v);
      scheduleSave();
      render();
    }

    function add() {
      var got = {}, any = false;
      cols.forEach(function (c) {
        var el = $(P + '_n_' + c.k);
        var v = el ? T(el.value) : '';
        if (c.type === 'money' || c.type === 'num') v = lat(v).replace(/[^\d.\-]/g, '');
        got[c.k] = v;
        if (v) any = true;
      });
      if (!any) { alert('دستِ کم یکی از خانه‌ها را پُر کنید.'); return; }
      rows().unshift(got);
      cols.forEach(function (c) {
        var el = $(P + '_n_' + c.k);
        if (el) el.value = '';
      });
      q = '';
      var f = $(P + '_q');
      if (f) f.value = '';
      scheduleSave();
      render();
      var first = $(P + '_n_' + (cols[0] || {}).k);
      if (first) first.focus();
    }

    /* ---------- اکسل ----------
       سرستونِ فایل همان عنوانِ ستون‌های خودِ جدول است، پس رفت‌وبرگشت
       بی‌دردسر است: خروجی می‌گیری، در اکسل ویرایش می‌کنی، و همان را
       برمی‌گردانی. «as» چند نامِ دیگر هم می‌پذیرد، چون فایلی که از
       جای دیگر آمده سرستونش به سلیقهٔ کسِ دیگری نوشته شده.

       خواندن چیزی را پاک نمی‌کند: ردیف‌های تازه اضافه می‌شوند و
       آن‌هایی که مو‌به‌مو از قبل هستند رد. یک فایل را دو بار بخوانی،
       فهرست دو برابر نمی‌شود. */
    function xschema() {
      return cols.map(function (c) {
        var as = [T(c.t)];
        var ex = (spec.alias || {})[c.k];
        if (ex) as = as.concat(ex);
        return { k: c.k, as: as };
      });
    }
    function sheet() { return spec.sheet || id; }
    function xsay(t) {
      var el = $(P + '_xst');
      if (el) el.textContent = t || '';
    }
    function sig(r) {
      return cols.map(function (c) { return norm(r[c.k]); }).join('|');
    }
    async function xlib() {
      try { return await ensureXlsxLib(); } catch (e) { return false; }
    }

    async function fromFile(file) {
      if (!file) return;
      xsay('در حال بارگذاریِ کتابخانهٔ اکسل…');
      if (!(await xlib())) { xsay('⚠️ کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return; }
      try {
        xsay('در حال خواندنِ «' + file.name + '»…');
        var buf = await file.arrayBuffer();
        var wb = XLSX.read(buf, { type: 'array', raw: true, cellDates: false });
        var sc = xschema();
        var r = XMap.read(wb, sheet(), sc);
        if (!r.found || !r.rows.length) {
          xsay('⚠️ در این فایل ردیفی پیدا نشد. سطرِ اول باید نامِ ستون‌ها باشد.');
          return;
        }
        /* یک ستونِ شناخته‌شده کافی نیست: نامِ یک‌حرفی یا بی‌ربط هم
           گاهی تصادفی می‌خورد. دو ستون یعنی این واقعاً همین جدول است. */
        if (r.matched < 2) {
          xsay('⚠️ سرستون‌های «' + r.sheet + '» شناخته نشد. با «نمونهٔ اکسل» ' +
               'یک فایلِ آماده بگیرید و دادهٔ خودتان را در همان بنویسید.');
          return;
        }
        var have = {};
        rows().forEach(function (x) { have[sig(x)] = 1; });
        var add = 0, skip = 0, empty = 0;
        r.rows.forEach(function (raw) {
          var o = {}, any = false;
          cols.forEach(function (c) {
            var v = T(raw[c.k]);
            if (c.type === 'money' || c.type === 'num') v = lat(v).replace(/[^\d.\-]/g, '');
            o[c.k] = v;
            if (v) any = true;
          });
          if (!any) { empty++; return; }
          var k = sig(o);
          if (have[k]) { skip++; return; }
          have[k] = 1;
          rows().push(o);
          add++;
        });
        scheduleSave();
        render();
        xsay('✓ از برگهٔ «' + r.sheet + '»: ' + fa(add) + ' ' + spec.one + ' اضافه شد' +
             (skip ? '، ' + fa(skip) + ' ردیفِ تکراری رد شد' : '') +
             (r.extras && r.extras.length ? ' — ستون‌های ناشناخته نادیده گرفته شد: ' +
               r.extras.join('، ') : '') + '.');
      } catch (e) {
        console.error('[' + id + ']', e);
        xsay('⚠️ خواندنِ فایل نشد. فایلِ اکسل (xlsx) یا csv بدهید.');
      }
    }

    async function toFile(withRows) {
      xsay('در حال ساختنِ فایل…');
      if (!(await xlib())) { xsay('⚠️ کتابخانهٔ اکسل بار نشد (اینترنت را بررسی کنید).'); return; }
      try {
        var name = (spec.file || spec.title || id);
        var data = withRows
          ? rows().map(function (r) {
              var o = {};
              cols.forEach(function (c) { o[c.k] = T(r[c.k]); });
              return o;
            })
          : (spec.xsample || []);
        XMap.sample(sheet(), xschema(), data,
          (withRows ? '' : 'نمونه-') + name + '.xlsx');
        xsay(withRows
          ? '✓ فایل با ' + fa(data.length) + ' ردیف دانلود شد.'
          : '✓ فایلِ نمونه دانلود شد. ردیف‌هایتان را در همان بنویسید و با «خواندن از فایل اکسل» برگردانید.');
      } catch (e) {
        console.error('[' + id + ']', e);
        xsay('⚠️ ساختنِ فایل نشد.');
      }
    }

    function wire() {
      if (!wired) {
        if (!build()) return;
        var h = host();

        /* یک شنونده روی کلِ بخش، نه یکی به‌ازای هر خانه: جدول از نو
           ساخته می‌شود و شنونده‌های ردیفی هر بار باید دوباره بسته
           می‌شدند. */
        h.addEventListener('change', function (e) {
          var el = e.target.closest('[data-f][data-i]');
          if (!el) return;
          put(parseInt(el.getAttribute('data-i'), 10), el.getAttribute('data-f'), el.value);
        });

        h.addEventListener('click', function (e) {
          var b = e.target.closest('[data-lg-del],[data-lg-note],#' + P + '_add');
          if (!b) return;
          if (b.id === P + '_add') { add(); return; }
          if (b.hasAttribute('data-lg-note')) {
            if (!rn()) return;
            var j = parseInt(b.getAttribute('data-lg-note'), 10);
            var r2 = rows()[j];
            if (!r2) return;
            rn().open({
              title: (T(spec.noteTtl) || 'یادداشت') + ' — ' +
                (T(r2[(cols[0] || {}).k]) || spec.one),
              text: r2.note || '',
              onSave: function (v) { r2.note = v; scheduleSave(); render(); }
            });
            return;
          }
          var i = parseInt(b.getAttribute('data-lg-del'), 10);
          var nm = T((rows()[i] || {})[(cols[0] || {}).k]);
          delRow(rows(), i, nm ? ez(spec.one) + ' «' + nm + '»' : 'این ' + spec.one,
            function () { render(); scheduleSave(); });
        });

        var form = $(P + '_form');
        if (form) form.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); add(); }
        });

        var f = $(P + '_q');
        if (f) f.addEventListener('input', function () { q = f.value; render(); });

        var pick = $(P + '_xfile');
        var xb = $(P + '_xin');
        if (xb && pick) xb.addEventListener('click', function () { pick.click(); });
        if (pick) pick.addEventListener('change', function () {
          var file = pick.files && pick.files[0];
          pick.value = '';
          fromFile(file);
        });
        var xo = $(P + '_xout');
        if (xo) xo.addEventListener('click', function () { toFile(true); });
        var xs = $(P + '_xsamp');
        if (xs) xs.addEventListener('click', function () { toFile(false); });

        wired = true;
      }
      render();
    }

    var api = { id: id, key: spec.key, wire: wire, render: render, cols: cols, spec: spec };
    REG[id] = api;
    try {
      if ($('view-' + id)) wire();
    } catch (e) { console.error('[' + id + ']', e); }
    return api;
  }

  function has(id) { return !!REG[id]; }

  function wire(id) {
    var a = REG[id];
    if (a) { try { a.wire(); } catch (e) { console.error('[' + id + ']', e); } }
  }

  /* بعد از خواندنِ دادهٔ تازه، هر بخشی که ساخته شده از نو کشیده
     می‌شود — چه نمایش باز باشد چه نباشد. */
  function renderAll() {
    Object.keys(REG).forEach(function (k) {
      try { REG[k].render(); } catch (e) { console.error('[' + k + ']', e); }
    });
  }

  return { make: make, has: has, wire: wire, renderAll: renderAll, all: REG,
           money: money, daysLeft: daysLeft, ya: ya, ez: ez, icon: I };
})();
