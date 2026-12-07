/* ==================== برنامهٔ درسی ====================
   سه نما روی یک داده: هفتگی، روزانه، ماهانه.

   چرا این‌طور و نه سه جدولِ جدا: برنامهٔ درسی ذاتاً هفتگی است —
   «شنبه‌ها ساعت هشت ریاضی». اگر روزانه هم جدولِ خودش را داشت، آدم
   باید هر روز دوباره می‌نوشت چه درسی دارد، و ماهانه هم از روی هیچ
   حساب می‌شد. پس:

   هفتگی: قالبِ هفته. بازه‌های ساعتی را خودت می‌سازی و زیرِ هر روز
   درسش را می‌نویسی. همین یک جدول، کلِ برنامه است.

   روزانه: همان قالب، برای یک تاریخِ مشخص — با تیکِ «خواندم» و
   یادداشتِ همان روز. تیک و یادداشت به تاریخ می‌چسبند، نه به قالب،
   پس هفتهٔ بعد دوباره تمیز است ولی تاریخچه می‌مانَد. جلسهٔ یک‌بارهٔ
   امروز («کلاسِ فوق‌العاده») هم همین‌جا اضافه می‌شود و در قالبِ هفته
   نمی‌نشیند.

   ماهانه: جمعِ همان دو تا. چند ساعت برنامه داشتی، چندش را خواندی،
   کدام درس عقب مانده، و کدام روزها اصلاً باز نشد.

   ساعت‌ها متن‌اند («۰۸:۰۰»)، نه عدد: نوشتنشان آسان است و برای جمع
   زدن همان‌جا به دقیقه تبدیل می‌شوند. */
window.STUDY = (function () {
  "use strict";

  var DAYS = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
  var DAYS_S = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  var JM = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
            'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  /* زبانهٔ باز، همان اولی: روزانه. کارِ هر روزِ آدم همین است —
     هفتگی جایی است که برنامه را می‌چیند، نه جایی که هر روز سر
     می‌زند. */
  var tab = 'day', dayKey = '', wkRef = '', mv = null, wired = false;

  function $(id) { return document.getElementById(id); }
  function T(v) { return String(v == null ? '' : v).trim(); }
  function lat(v) {
    return T(v).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
               .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }
  function dp() { return window.DatePick || null; }

  function st() { try { return state || null; } catch (e) { return null; } }

  /* دادهٔ بخش. نبودنش یعنی هنوز چیزی ننوشته‌اند، نه خطا. */
  function S() {
    var s = st();
    if (!s) return null;
    if (!s.study || typeof s.study !== 'object') {
      s.study = { slots: [], log: {}, extra: {} };
      try { scheduleSave(); } catch (e) { }
    }
    var o = s.study;
    if (!Array.isArray(o.slots)) o.slots = [];
    if (!o.log || typeof o.log !== 'object') o.log = {};
    if (!o.extra || typeof o.extra !== 'object') o.extra = {};
    return o;
  }

  function slots() { var o = S(); return o ? o.slots : []; }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- ساعت ---------- */
  /* «۸:۳۰»، «08:30»، «۸.۳۰» و «۸۳۰» همه یک چیزند. هر چه خوانده شد
     به دقیقه برمی‌گردد؛ هر چه نشد، هیچ. */
  function t2m(v) {
    var s = lat(v).replace(/[^\d:.]/g, '');
    if (!s) return null;
    var m = s.match(/^(\d{1,2})[:.](\d{1,2})$/);
    if (m) { var h = +m[1], n = +m[2]; return (h < 24 && n < 60) ? h * 60 + n : null; }
    if (/^\d{3,4}$/.test(s)) {
      var h2 = +s.slice(0, s.length - 2), n2 = +s.slice(-2);
      return (h2 < 24 && n2 < 60) ? h2 * 60 + n2 : null;
    }
    if (/^\d{1,2}$/.test(s)) return +s < 24 ? +s * 60 : null;
    return null;
  }
  function m2t(m) {
    var h = Math.floor(m / 60), n = m % 60;
    return fa((h < 10 ? '0' : '') + h) + ':' + fa((n < 10 ? '0' : '') + n);
  }
  function span(r) {
    var a = t2m(r.from), b = t2m(r.to);
    if (a == null || b == null) return 0;
    var d = b - a;
    if (d < 0) d += 24 * 60;      /* برنامهٔ شبانه که از نیمه‌شب رد می‌شود */
    return d > 12 * 60 ? 0 : d;
  }
  function hrs(min) {
    if (!min) return fa(0);
    var h = Math.floor(min / 60), n = min % 60;
    return h ? (fa(h) + ' ساعت' + (n ? ' و ' + fa(n) + ' دقیقه' : '')) : (fa(n) + ' دقیقه');
  }
  /* همین عدد روی کارت. «۱۳۱ ساعت و ۳۰ دقیقه» در یک کارتِ خلاصه دو
     خط می‌شد و خوانده نمی‌شد؛ از ده ساعت به بالا دقیقه‌اش به زیرنویس
     می‌رود. زیرِ ده ساعت همان دقیق می‌مانَد، چون آن‌جا نیم‌ساعت فرق
     می‌کند. */
  function hrsC(min) {
    var h = Math.floor(min / 60);
    return h >= 10 ? fa(h) + ' ساعت' : hrs(min);
  }
  function restOf(min) {
    var h = Math.floor(min / 60), n = min % 60;
    return (h >= 10 && n) ? 'و ' + fa(n) + ' دقیقه' : '';
  }

  /* ---------- تاریخ ---------- */
  function todayKey() {
    var d = dp();
    if (!d) return '';
    var t = d.today();
    return t ? d.fmt(t.jy, t.jm, t.jd) : '';
  }
  function parse(k) { var d = dp(); return d ? d.parse(k) : null; }
  function wdOf(k) {
    var d = dp(), p = parse(k);
    if (!d || !p) return -1;
    var g = d.toG(p.jy, p.jm, p.jd);
    return (new Date(g.gy, g.gm - 1, g.gd).getDay() + 1) % 7;
  }
  function key(jy, jm, jd) { var d = dp(); return d ? d.fmt(jy, jm, jd) : ''; }

  /* ---------- هفته ----------
     هفته از شنبه شروع می‌شود. «هفته» یک تاریخِ مرجع است و بقیه از
     روی آن حساب می‌شوند، پس «هفتهٔ قبل» یعنی هفت روز عقب‌تر، نه
     شمارهٔ هفته‌ای که باید جداگانه نگه داشته شود. */
  function shift(k, n) {
    var d = dp(), p = parse(k);
    if (!d || !p) return k;
    return d.fromStamp(d.toStamp(p.jy, p.jm, p.jd) + n * 86400000) || k;
  }
  function weekDays(k) {
    var w = wdOf(k);
    if (w < 0) return [];
    var start = shift(k, -w), out = [];
    for (var i = 0; i < 7; i++) out.push(i ? shift(start, i) : start);
    return out;
  }

  /* ---------- جلسه‌های یک روز ----------
     اول آن‌هایی که از قالبِ هفته می‌آیند، بعد جلسه‌های یک‌بارهٔ همان
     روز؛ همه به ترتیبِ ساعت. */
  function logOf(k) {
    var o = S();
    if (!o) return {};
    if (!o.log[k]) o.log[k] = {};
    return o.log[k];
  }
  function extraOf(k) {
    var o = S();
    if (!o) return [];
    if (!Array.isArray(o.extra[k])) o.extra[k] = [];
    return o.extra[k];
  }
  function sessions(k) {
    var wd = wdOf(k), out = [], lg = logOf(k);
    if (wd >= 0) slots().forEach(function (r) {
      var subj = T((r.c || {})[wd]);
      if (!subj) return;
      var l = lg[r.id] || {};
      out.push({ id: r.id, from: r.from, to: r.to, subj: subj, min: span(r),
                 done: !!l.d, note: T(l.n), fixed: true });
    });
    extraOf(k).forEach(function (e, i) {
      out.push({ id: e.id || ('x' + i), xi: i, from: e.from, to: e.to, subj: T(e.subj),
                 min: span(e), done: !!e.d, note: T(e.n), fixed: false });
    });
    out.sort(function (a, b) {
      var x = t2m(a.from), y = t2m(b.from);
      if (x == null) return 1;
      if (y == null) return -1;
      return x - y;
    });
    return out;
  }

  function subjects() {
    var c = {};
    slots().forEach(function (r) {
      DAYS.forEach(function (_, i) { var v = T((r.c || {})[i]); if (v) c[v] = (c[v] || 0) + 1; });
    });
    var o = S();
    if (o) Object.keys(o.extra).forEach(function (k) {
      (o.extra[k] || []).forEach(function (e) { var v = T(e.subj); if (v) c[v] = (c[v] || 0) + 1; });
    });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
  }

  var SAFE = ' size="1" autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"';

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
      (T(s.sub) ? '<div class="stat-sub">' + escapeHtml(T(s.sub)) + '</div>' : '') + '</div>';
  }
  function cards(list) {
    return '<div class="cards">' + list.filter(Boolean).map(statHtml).join('') + '</div>';
  }

  /* ==================== هفتگی ====================
     این نما دو چیز را با هم نشان می‌دهد و همین نکته‌اش است:

     درس‌های داخلِ خانه‌ها «قالبِ هفته»‌اند — در همهٔ هفته‌ها یکی‌اند و
     عوض‌کردنشان همه را عوض می‌کند.

     تیکِ گوشهٔ هر خانه مالِ همان هفتهٔ روی صفحه است و از جایی خوانده
     می‌شود که نمای روزانه می‌نویسد. پس هر تیکی که این‌جا بزنی، در
     روزانه و ماهانه هم همان لحظه دیده می‌شود، و برعکس.

     سرستونِ هر روز هم دکمه است: زدنش همان روز را در نمای روزانه باز
     می‌کند. */
  function weekHtml() {
    var rows = slots();
    var subs = subjects();
    if (!wkRef) wkRef = dayKey || todayKey();
    var days = weekDays(wkRef);
    var today = todayKey();

    var a = parse(days[0]), b = parse(days[6]);
    var title = (!a || !b) ? '' : (a.jm === b.jm
      ? fa(a.jd) + ' تا ' + fa(b.jd) + ' ' + JM[a.jm - 1] + ' ' + fa(a.jy)
      : fa(a.jd) + ' ' + JM[a.jm - 1] + ' تا ' + fa(b.jd) + ' ' + JM[b.jm - 1] + ' ' + fa(b.jy));

    var head = '<tr><th style="min-width:122px;">ساعت</th>' +
      days.map(function (k, d) {
        var pd = parse(k);
        return '<th style="min-width:124px;">' +
          '<button type="button" class="st-dayh' + (k === today ? ' is-today' : '') +
            '" data-sgo="' + escapeHtml(k) + '" title="بازکردنِ این روز در نمای روزانه">' +
            '<span class="st-dn">' + DAYS[d] + '</span>' +
            '<span class="st-dd">' + (pd ? fa(pd.jd) : '') + '</span>' +
          '</button></th>';
      }).join('') +
      '<th style="min-width:44px;" class="col-del"></th></tr>';

    var body = rows.map(function (r, i) {
      var mn = span(r);
      return '<tr data-idx="' + i + '">' +
        '<td class="st-time">' +
          '<div class="st-trow">' +
            '<input type="text" class="st-in st-hm" data-sw="from" data-i="' + i + '" data-time data-ascii' +
              ' value="' + escapeHtml(T(r.from)) + '" placeholder="۰۸:۰۰" aria-label="از ساعت"' + SAFE + '>' +
            '<span class="st-dash">تا</span>' +
            '<input type="text" class="st-in st-hm" data-sw="to" data-i="' + i + '" data-time data-ascii' +
              ' value="' + escapeHtml(T(r.to)) + '" placeholder="۰۹:۳۰" aria-label="تا ساعت"' + SAFE + '>' +
          '</div>' +
          '<div class="st-len">' + (mn ? hrs(mn) : '—') + '</div>' +
        '</td>' +
        days.map(function (k, d) {
          var v = T((r.c || {})[d]);
          var done = !!((logOf(k) || {})[r.id] || {}).d;
          return '<td class="' + (v ? 'st-has' : '') + (v && done ? ' is-done' : '') + '">' +
            '<div class="st-cell">' +
              '<input type="text" class="st-in st-subj" data-sc="' + d + '" data-i="' + i + '"' +
              ' list="stSubjects" value="' + escapeHtml(v) + '" placeholder="—"' +
              ' aria-label="' + DAYS[d] + '"' + SAFE + '>' +
              (v ? '<button type="button" class="st-tick' + (done ? ' is-on' : '') + '"' +
                   ' data-stk="' + escapeHtml(k + '|' + r.id) + '"' +
                   ' aria-pressed="' + (done ? 'true' : 'false') + '"' +
                   ' title="' + (done ? 'خوانده شد — برای برداشتن بزنید' : 'تیکِ «خواندم» برای همین روز') + '"' +
                   ' aria-label="خواندمِ ' + escapeHtml(v) + ' در ' + DAYS[d] + '">✓</button>' : '') +
            '</div></td>';
        }).join('') +
        '<td class="st-acts"><button class="btn-del" data-sw-del="' + i + '" title="حذفِ این بازهٔ ساعتی">✕</button></td>' +
      '</tr>';
    }).join('');

    if (!rows.length)
      body = '<tr class="tbl-empty"><td colspan="' + (DAYS.length + 2) + '">' +
        '<span class="te-ic"><svg class="st-ic ic-study" aria-hidden="true"><use href="#i-study"></use></svg></span>' +
        '<div class="te-h">هنوز بازهٔ ساعتی‌ای ساخته نشده</div>' +
        '<div class="te-p">با «＋ بازهٔ ساعتی» یکی بسازید، یا «برنامهٔ نمونه» را بزنید ' +
        'تا پنج بازهٔ معمول بیاید و فقط درس‌هایش را بنویسید.</div></td></tr>';

    /* حسابِ همین هفته: برنامه، خوانده‌شده، و پرکارترین روز */
    var tot = 0, did = 0, byDay = [0, 0, 0, 0, 0, 0, 0];
    days.forEach(function (k, d) {
      sessions(k).forEach(function (sx) {
        tot += sx.min;
        byDay[d] += sx.min;
        if (sx.done) did += sx.min;
      });
    });
    var busy = 0;
    byDay.forEach(function (v, i) { if (v > byDay[busy]) busy = i; });
    var pct = tot ? Math.round(did / tot * 100) : 0;

    return '<div class="st-daybar">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stWPrev">هفتهٔ قبل ›</button>' +
        '<span class="st-month">' + title + '</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stWNext">‹ هفتهٔ بعد</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stWNow">این هفته</button>' +
      '</div>' +
      cards([
        { ic: I('i-cal'), lbl: 'ساعتِ این هفته', val: hrsC(tot), sub: restOf(tot), tone: 1 },
        { ic: I('i-done'), lbl: 'خوانده‌شده', val: hrsC(did), tone: 2, sub: fa(pct) + '٪ از برنامه' },
        { ic: I('i-study'), lbl: 'درس‌ها', val: fa(subs.length), tone: 3,
          sub: subs.slice(0, 3).join('، ') },
        { ic: byDay[busy] ? I('i-pulse') : I('i-pulse'), lbl: 'پرکارترین روز',
          val: byDay[busy] ? DAYS[busy] : '—', tone: 4,
          sub: byDay[busy] ? hrs(byDay[busy]) : 'هنوز چیزی چیده نشده' }
      ]) +
      '<div class="panel">' +
        '<h3><svg class="h-ic ic-study" aria-hidden="true"><use href="#i-study"></use></svg> هفتهٔ ' + escapeHtml(title) + '</h3>' +
        '<div class="tbl-wrap"><table class="st-tab"><thead>' + head + '</thead>' +
          '<tbody>' + body + '</tbody></table></div>' +
        '<div class="st-bar addrow">' +
          '<button type="button" class="btn btn-brass btn-sm" id="stAddSlot">＋ بازهٔ ساعتی</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="stSeed" ' +
            'title="پنج بازهٔ ساعتیِ معمول را می‌گذارد؛ درس‌ها را خودتان بنویسید"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> برنامهٔ نمونه</button>' +
        '</div>' +
        '<div class="save-hint" style="margin-top:9px;">درس‌ها قالبِ هفته‌اند و در همهٔ هفته‌ها یکی‌اند؛ ' +
          'تیکِ ✓ مالِ همین هفته است و همان چیزی است که در نمای روزانه و ماهانه هم دیده می‌شود. ' +
          'روی نامِ هر روز بزنید تا همان روز باز شود.</div>' +
      '</div>';
  }

  /* ==================== روزانه ==================== */
  function dayHtml() {
    var k = dayKey || todayKey();
    dayKey = k;
    var wd = wdOf(k), list = sessions(k);
    var plan = 0, did = 0;
    list.forEach(function (s) { plan += s.min; if (s.done) did += s.min; });
    var doneN = list.filter(function (s) { return s.done; }).length;

    var rows = list.map(function (s) {
      return '<tr>' +
        '<td class="st-time"><div class="st-when">' +
          (t2m(s.from) == null ? '—' : m2t(t2m(s.from))) + ' تا ' +
          (t2m(s.to) == null ? '—' : m2t(t2m(s.to))) + '</div>' +
          '<div class="st-len">' + (s.min ? hrs(s.min) : '—') + '</div></td>' +
        '<td>' + (s.fixed
          ? '<span class="st-sj">' + escapeHtml(s.subj) + '</span>'
          : '<input type="text" class="st-in st-subj" data-sx="subj" data-i="' + s.xi + '"' +
            ' list="stSubjects" value="' + escapeHtml(s.subj) + '" placeholder="درس"' + SAFE + '>') +
          (s.fixed ? '' : '<span class="st-once">یک‌باره</span>') + '</td>' +
        '<td><input type="text" class="st-in" data-sn="' + escapeHtml(s.id) + '"' +
          (s.fixed ? '' : ' data-sx="n" data-i="' + s.xi + '"') +
          ' value="' + escapeHtml(s.note) + '" placeholder="تا کجا خواندی، چه ماند"' + SAFE + '></td>' +
        '<td class="st-ok"><label class="st-chk"><input type="checkbox" data-sd="' + escapeHtml(s.id) + '"' +
          (s.fixed ? '' : ' data-sx="d" data-i="' + s.xi + '"') +
          (s.done ? ' checked' : '') + '><span>خواندم</span></label></td>' +
        '<td class="st-acts">' + (s.fixed ? ''
          : '<button class="btn-del" data-sx-del="' + s.xi + '" title="حذفِ این جلسه">✕</button>') + '</td>' +
      '</tr>';
    }).join('');

    if (!list.length)
      rows = '<tr class="tbl-empty"><td colspan="5"><span class="te-ic"><svg class="st-ic ic-cal" aria-hidden="true"><use href="#i-cal"></use></svg></span>' +
        '<div class="te-h">' + (slots().length
          ? 'برای این روز درسی چیده نشده'
          : 'هنوز برنامهٔ هفتگی ساخته نشده') + '</div>' +
        '<div class="te-p">' + (slots().length
          ? 'در زبانهٔ «هفتگی» زیرِ ستونِ ' + (wd >= 0 ? DAYS[wd] : 'همین روز') + ' درس بنویسید، یا همین پایین یک جلسهٔ یک‌باره اضافه کنید.'
          : 'اول در زبانهٔ «هفتگی» بازه‌های ساعتی و درس‌ها را بچینید.') + '</div></td></tr>';

    return '<div class="st-daybar">' +
        '<span class="st-lbl">روزِ</span>' +
        '<span class="st-dw"><input type="text" id="stDate" class="st-date" data-date data-ascii' +
          ' value="' + escapeHtml(k) + '" aria-label="تاریخِ روز"' + SAFE + '></span>' +
        '<span class="st-wd">' + (wd >= 0 ? DAYS[wd] : '') + '</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stPrev">روزِ قبل ›</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stToday">امروز</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stNext">‹ روزِ بعد</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stGoWeek"><svg class="st-ic ic-cal" aria-hidden="true"><use href="#i-cal"></use></svg> هفتهٔ این روز</button>' +
      '</div>' +
      cards([
        { ic: I('i-book'), lbl: 'جلسه‌های این روز', val: fa(list.length), tone: 1,
          sub: list.length ? fa(doneN) + ' تا انجام شد' : '' },
        { ic: I('i-clock'), lbl: 'ساعتِ برنامه', val: hrsC(plan), sub: restOf(plan), tone: 2 },
        { ic: I('i-done'), lbl: 'ساعتِ خوانده‌شده', val: hrsC(did), sub: restOf(did), tone: 3 },
        { ic: plan && did >= plan ? I('i-done') : I('i-report'), lbl: 'پیشرفتِ روز',
          val: fa(plan ? Math.round(did / plan * 100) : 0) + '٪',
          tone: plan && did >= plan ? 'clear' : 4,
          sub: !plan ? 'برنامه‌ای برای این روز نیست'
            : (did >= plan ? 'تمامِ برنامهٔ امروز خوانده شد' : 'مانده: ' + hrs(plan - did)) }
      ]) +
      '<div class="panel">' +
        '<h3><svg class="h-ic ic-cal" aria-hidden="true"><use href="#i-cal"></use></svg> جلسه‌های ' + escapeHtml(wd >= 0 ? DAYS[wd] : '') + ' ' + escapeHtml(k) + '</h3>' +
        '<div class="tbl-wrap"><table class="st-tab"><thead><tr>' +
          '<th style="min-width:118px;">ساعت</th><th style="min-width:150px;">درس</th>' +
          '<th>یادداشتِ همین روز</th><th style="min-width:110px;">انجام</th>' +
          '<th style="min-width:44px;" class="col-del"></th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="st-add addrow">' +
          '<input type="text" id="stXFrom" data-time data-ascii placeholder="از ۱۶:۰۰" aria-label="از ساعت"' + SAFE + '>' +
          '<input type="text" id="stXTo" data-time data-ascii placeholder="تا ۱۷:۳۰" aria-label="تا ساعت"' + SAFE + '>' +
          '<input type="text" id="stXSubj" list="stSubjects" placeholder="درس یا کار — مثلاً: حلِ تستِ فیزیک" aria-label="درس"' + SAFE + '>' +
          '<button type="button" class="btn btn-brass" id="stXAdd">＋ جلسهٔ یک‌بارهٔ این روز</button>' +
        '</div>' +
        '<div class="save-hint" style="margin-top:9px;">تیک و یادداشت به همین تاریخ می‌چسبند، نه به قالبِ هفته — ' +
          'پس هفتهٔ بعد دوباره تمیز است و تاریخچه هم می‌مانَد.</div>' +
      '</div>';
  }

  /* ==================== ماهانه ==================== */
  function monthHtml() {
    var d = dp();
    if (!d) return '<div class="panel">تقویم در دسترس نیست.</div>';
    if (!mv) { var t = d.today(); mv = { jy: t.jy, jm: t.jm }; }
    var len = d.monthLen(mv.jy, mv.jm);
    var first = wdOf(key(mv.jy, mv.jm, 1));

    var per = {}, plan = 0, did = 0, openDays = 0, doneDays = 0, bestD = 0, best = 0;
    var cells = [];
    for (var i = 0; i < len; i++) {
      var k = key(mv.jy, mv.jm, i + 1);
      var list = sessions(k);
      var p = 0, q = 0;
      list.forEach(function (s) {
        p += s.min;
        if (s.done) q += s.min;
        var o = per[s.subj] || (per[s.subj] = { p: 0, d: 0 });
        o.p += s.min;
        if (s.done) o.d += s.min;
      });
      plan += p; did += q;
      if (p) openDays++;
      if (p && q >= p) doneDays++;
      if (q > best) { best = q; bestD = i + 1; }
      cells.push({ n: i + 1, k: k, p: p, q: q, c: list.length });
    }

    var pad = first > 0 ? first : 0;
    var grid = DAYS_S.map(function (x) { return '<span class="st-gh">' + x + '</span>'; }).join('') +
      new Array(pad + 1).join('<span class="st-gc is-pad"></span>') +
      cells.map(function (c) {
        var pct = c.p ? Math.min(100, Math.round(c.q / c.p * 100)) : 0;
        var cls = !c.p ? ' is-off' : c.q >= c.p ? ' is-full' : c.q ? ' is-part' : ' is-miss';
        return '<button type="button" class="st-gc' + cls + '" data-sg="' + escapeHtml(c.k) + '" ' +
          'title="' + escapeHtml(c.k + (c.p ? ' — ' + hrs(c.q) + ' از ' + hrs(c.p) : ' — بی‌برنامه')) + '">' +
          '<span class="st-gn">' + fa(c.n) + '</span>' +
          (c.p ? '<span class="st-gb"><i style="width:' + pct + '%"></i></span>' : '') +
          '</button>';
      }).join('');

    var names = Object.keys(per).sort(function (a, b) { return per[b].p - per[a].p; });
    var body = names.map(function (n, i) {
      var o = per[n];
      var pct = o.p ? Math.round(o.d / o.p * 100) : 0;
      return '<tr><td class="st-no">' + fa(i + 1) + '</td>' +
        '<td class="st-sj">' + escapeHtml(n) + '</td>' +
        '<td>' + hrs(o.p) + '</td><td>' + hrs(o.d) + '</td>' +
        '<td class="st-pct"><span class="st-pbar"><i style="width:' + pct + '%"></i></span>' +
          '<b>' + fa(pct) + '٪</b></td></tr>';
    }).join('') || '<tr class="tbl-empty"><td colspan="5"><span class="te-ic"><svg class="st-ic ic-report" aria-hidden="true"><use href="#i-report"></use></svg></span>' +
      '<div class="te-h">این ماه هنوز چیزی ثبت نشده</div>' +
      '<div class="te-p">برنامهٔ هفتگی که چیده شود، این‌جا خودش پر می‌شود.</div></td></tr>';

    return '<div class="st-daybar">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stMPrev">ماهِ قبل ›</button>' +
        '<span class="st-month">' + JM[mv.jm - 1] + ' ' + fa(mv.jy) + '</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stMNext">‹ ماهِ بعد</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="stMNow">ماهِ جاری</button>' +
      '</div>' +
      cards([
        { ic: I('i-clock'), lbl: 'ساعتِ برنامهٔ ماه', val: hrsC(plan), sub: restOf(plan), tone: 1 },
        { ic: I('i-done'), lbl: 'ساعتِ خوانده‌شده', val: hrsC(did), tone: 2,
          sub: fa(plan ? Math.round(did / plan * 100) : 0) + '٪ از برنامه' },
        { ic: I('i-cal'), lbl: 'روزهای کامل', val: fa(doneDays) + ' از ' + fa(openDays), tone: 3,
          sub: openDays ? 'روزهایی که همهٔ برنامه‌شان خوانده شد' : 'روزِ برنامه‌داری نبود' },
        { ic: best ? I('i-done') : I('i-report'), lbl: 'بهترین روز',
          val: best ? fa(bestD) + ' ' + JM[mv.jm - 1] : '—',
          tone: best ? 4 : 'clear', sub: best ? hrs(best) : 'هنوز چیزی خوانده نشده' }
      ]) +
      '<div class="panel">' +
        '<h3><svg class="h-ic ic-cal" aria-hidden="true"><use href="#i-cal"></use></svg> روزهای ' + JM[mv.jm - 1] + '</h3>' +
        '<div class="st-grid">' + grid + '</div>' +
        '<div class="st-legend">' +
          '<span><i class="is-full"></i> کامل</span>' +
          '<span><i class="is-part"></i> نیمه</span>' +
          '<span><i class="is-miss"></i> نخوانده</span>' +
          '<span><i class="is-off"></i> بی‌برنامه</span>' +
          '<span class="st-legend-h">روی هر روز بزنید تا همان روز باز شود</span>' +
        '</div>' +
      '</div>' +
      '<div class="panel">' +
        '<h3><svg class="h-ic ic-study" aria-hidden="true"><use href="#i-study"></use></svg> درس‌های این ماه</h3>' +
        '<div class="tbl-wrap"><table class="st-tab"><thead><tr>' +
          '<th style="min-width:26px;">#</th><th style="min-width:150px;">درس</th>' +
          '<th style="min-width:130px;">ساعتِ برنامه</th><th style="min-width:130px;">خوانده‌شده</th>' +
          '<th style="min-width:160px;">پیشرفت</th>' +
        '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '</div>';
  }

  /* ==================== کشیدن ==================== */
  function render() {
    var box = $('stBody');
    if (!box) return;
    var tabs = $('stTabs');
    if (tabs) [].forEach.call(tabs.querySelectorAll('[data-st-tab]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-st-tab') === tab);
      b.setAttribute('aria-selected', b.getAttribute('data-st-tab') === tab ? 'true' : 'false');
    });

    var dl = $('stSubjects');
    if (dl) dl.innerHTML = subjects().map(function (s) {
      return '<option value="' + escapeHtml(s) + '">';
    }).join('');

    box.innerHTML = tab === 'week' ? weekHtml() : tab === 'day' ? dayHtml() : monthHtml();
    if (window.datePickScan) { try { datePickScan(box); } catch (e) { } }
    if (window.tableSizeSweep) { try { tableSizeSweep(); } catch (e) { } }
  }

  /* ---------- نوشتن ---------- */
  function addSlot() {
    var last = slots()[slots().length - 1];
    var from = '۰۸:۰۰', to = '۰۹:۳۰';
    /* بازهٔ تازه از جایی شروع می‌شود که قبلی تمام شده — نه از هشتِ صبح
       که هر بار دستی عوض شود. */
    if (last && t2m(last.to) != null) {
      var a = t2m(last.to), b = a + (span(last) || 90);
      from = m2t(a % (24 * 60));
      to = m2t(b % (24 * 60));
    }
    slots().push({ id: uid(), from: from, to: to, c: {} });
    scheduleSave();
    render();
  }

  var SEED = [['۰۸:۰۰', '۰۹:۳۰'], ['۰۹:۴۵', '۱۱:۱۵'], ['۱۱:۳۰', '۱۳:۰۰'],
              ['۱۶:۰۰', '۱۷:۳۰'], ['۱۸:۰۰', '۱۹:۳۰']];
  function seed() {
    var have = {};
    slots().forEach(function (r) { have[lat(r.from) + '-' + lat(r.to)] = 1; });
    var n = 0;
    SEED.forEach(function (p) {
      if (have[lat(p[0]) + '-' + lat(p[1])]) return;
      slots().push({ id: uid(), from: p[0], to: p[1], c: {} });
      n++;
    });
    if (!n) { alert('همهٔ بازه‌های نمونه از قبل هستند.'); return; }
    scheduleSave();
    render();
  }

  function stepDay(n) {
    var d = dp(), p = parse(dayKey);
    if (!d || !p) return;
    var ms = d.toStamp(p.jy, p.jm, p.jd) + n * 86400000;
    var v = d.fromStamp(ms);
    if (v) { dayKey = v; wkRef = v; render(); }
  }

  function addExtra() {
    var f = T(($('stXFrom') || {}).value), t2 = T(($('stXTo') || {}).value),
        s = T(($('stXSubj') || {}).value);
    if (!s) { alert('درس یا کار را بنویسید.'); return; }
    extraOf(dayKey).push({ id: uid(), from: f || '', to: t2 || '', subj: s, n: '', d: false });
    scheduleSave();
    render();
    var el = $('stXSubj');
    if (el) el.focus();
  }

  function wire() {
    if (!wired) {
      var sec = $('view-study');
      if (!sec) return;
      if (!dayKey) dayKey = todayKey();
      if (!wkRef) wkRef = dayKey;

      sec.addEventListener('click', function (e) {
        var tb = e.target.closest('[data-st-tab]');
        if (tb) { tab = tb.getAttribute('data-st-tab'); render(); return; }
        var g = e.target.closest('[data-sg],[data-sgo]');
        if (g) {
          dayKey = g.getAttribute('data-sg') || g.getAttribute('data-sgo');
          wkRef = dayKey;
          tab = 'day';
          render();
          return;
        }
        /* تیکِ خانهٔ هفتگی: همان چیزی را می‌نویسد که نمای روزانه
           می‌نویسد — یک داده، دو جا. */
        var tk = e.target.closest('[data-stk]');
        if (tk) {
          var pz = tk.getAttribute('data-stk').split('|');
          var lg = logOf(pz[0]);
          var o = lg[pz[1]] || (lg[pz[1]] = {});
          o.d = !o.d;
          if (!o.d && !T(o.n)) delete lg[pz[1]];
          scheduleSave();
          render();
          return;
        }
        var b = e.target.closest('button');
        if (!b) return;
        if (b.id === 'stAddSlot') { addSlot(); return; }
        if (b.id === 'stSeed') { seed(); return; }
        if (b.id === 'stToday') { dayKey = todayKey(); render(); return; }
        if (b.id === 'stPrev') { stepDay(-1); return; }
        if (b.id === 'stNext') { stepDay(1); return; }
        if (b.id === 'stXAdd') { addExtra(); return; }
        if (b.id === 'stMPrev' || b.id === 'stMNext') {
          var n = b.id === 'stMNext' ? 1 : -1;
          mv.jm += n;
          if (mv.jm > 12) { mv.jm = 1; mv.jy++; }
          if (mv.jm < 1) { mv.jm = 12; mv.jy--; }
          render(); return;
        }
        if (b.id === 'stMNow') { mv = null; render(); return; }
        if (b.id === 'stWPrev') { wkRef = shift(wkRef, -7); render(); return; }
        if (b.id === 'stWNext') { wkRef = shift(wkRef, 7); render(); return; }
        if (b.id === 'stWNow') { wkRef = todayKey(); render(); return; }
        if (b.id === 'stGoWeek') { wkRef = dayKey; tab = 'week'; render(); return; }
        if (b.hasAttribute('data-sw-del')) {
          var i = parseInt(b.getAttribute('data-sw-del'), 10);
          var r = slots()[i] || {};
          delRow(slots(), i, 'بازهٔ ' + T(r.from) + ' تا ' + T(r.to),
            function () { scheduleSave(); render(); });
          return;
        }
        if (b.hasAttribute('data-sx-del')) {
          var j = parseInt(b.getAttribute('data-sx-del'), 10);
          var list = extraOf(dayKey);
          delRow(list, j, 'جلسهٔ «' + T((list[j] || {}).subj) + '»',
            function () { scheduleSave(); render(); });
        }
      });

      sec.addEventListener('change', function (e) {
        var el = e.target;
        /* جلسهٔ یک‌بارهٔ همین روز */
        if (el.hasAttribute && el.hasAttribute('data-sx')) {
          var x = extraOf(dayKey)[parseInt(el.getAttribute('data-i'), 10)];
          if (!x) return;
          var f = el.getAttribute('data-sx');
          x[f] = (f === 'd') ? el.checked : T(el.value);
          scheduleSave(); render(); return;
        }
        /* تیک و یادداشتِ جلسه‌ای که از قالبِ هفته آمده */
        if (el.hasAttribute && (el.hasAttribute('data-sd') || el.hasAttribute('data-sn'))) {
          var id = el.getAttribute('data-sd') || el.getAttribute('data-sn');
          var lg = logOf(dayKey);
          var o = lg[id] || (lg[id] = {});
          if (el.hasAttribute('data-sd')) o.d = el.checked; else o.n = T(el.value);
          if (!o.d && !T(o.n)) delete lg[id];
          scheduleSave(); render(); return;
        }
        /* قالبِ هفته */
        if (el.hasAttribute && el.hasAttribute('data-sw')) {
          var r2 = slots()[parseInt(el.getAttribute('data-i'), 10)];
          if (!r2) return;
          r2[el.getAttribute('data-sw')] = T(el.value);
          scheduleSave(); render(); return;
        }
        if (el.hasAttribute && el.hasAttribute('data-sc')) {
          var r3 = slots()[parseInt(el.getAttribute('data-i'), 10)];
          if (!r3) return;
          if (!r3.c || typeof r3.c !== 'object') r3.c = {};
          r3.c[el.getAttribute('data-sc')] = T(el.value);
          scheduleSave(); render(); return;
        }
        if (el.id === 'stDate') {
          var v = T(el.value);
          if (parse(v)) { dayKey = v; wkRef = v; render(); }
          return;
        }
      });

      sec.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        if (e.target.closest && e.target.closest('.st-add')) { e.preventDefault(); addExtra(); }
      });

      wired = true;
    }
    render();
  }

  return { wire: wire, render: render, t2m: t2m, span: span, hrs: hrs,
           sessions: sessions, wdOf: wdOf, tab: function (t) { tab = t; render(); } };
})();

try {
  if (document.getElementById('view-study')) STUDY.wire();
} catch (e) { console.error('[برنامهٔ درسی]', e); }
