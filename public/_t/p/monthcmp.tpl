/* ==================== مقایسهٔ ماهانه ====================

   ماه خودش جلو می‌آید و کارِ جامانده هم گفته می‌شود (server/carry.test.mjs).
   ولی ماهِ تمام‌شده هیچ‌وقت *جمع‌بندی* نمی‌شد: بایگانی پر از ماه بود
   و هیچ‌جا نمی‌شد دید که آذر بهتر بود یا دی.

   این پاره همان را می‌گوید، و فقط از روی چیزی که از قبل در
   monthsData هست — نه کلیدِ تازه‌ای، نه جدولِ تازه‌ای، نه چیزی که
   باید نگه داشته شود.

   یک قید که عمدی است: کارِ ماهِ جاری «عقب‌افتاده» حساب نمی‌شود مگر
   مهلتش گذشته باشد. بی این، اولِ هر ماه کلِ کارتابل قرمز می‌شد و
   عدد هیچ معنایی نداشت. */
(function () {
  "use strict";

  var DONE = "انجام شد";
  var GOING = "در حال انجام";

  var esc = function (s) {
    try { if (typeof escapeHtml === "function") return escapeHtml(s); } catch (e) { }
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var faN = function (s) {
    try { if (typeof toPersianDigits === "function") return toPersianDigits(String(s)); } catch (e) { }
    return String(s == null ? "" : s);
  };
  var label = function (k) {
    try { if (typeof monthLabelOf === "function") return monthLabelOf(k); } catch (e) { }
    var p = String(k).split("|"); return (p[1] || "") + " " + (p[0] || "");
  };

  /* روزِ امروز در ماهِ جاری — برای اینکه کارِ مهلت‌نرسیده «عقب‌افتاده»
     شمرده نشود. در ماه‌های گذشته همه‌چیز گذشته است. */
  function todayDay() {
    try {
      var s = getTodayJalaliStr();
      return parseInt(String(s).split("/")[2], 10) || 31;
    } catch (e) { return 31; }
  }

  function tally(key, md, isCurrent, day) {
    var m = md[key] || {};
    var tasks = Array.isArray(m.tasks) ? m.tasks : [];
    var days = Array.isArray(m.days) ? m.days : [];
    var o = { key: key, label: label(key), total: tasks.length,
              done: 0, going: 0, late: 0, open: 0,
              plan: 0, planDone: 0, meets: 0 };
    tasks.forEach(function (t) {
      var st = String(t && t.status || "");
      if (st === DONE) { o.done++; return; }
      if (st === GOING) o.going++;
      o.open++;
      /* مهلت عددِ روزِ ماه است. در ماهِ جاری فقط چیزی که روزش گذشته
         عقب‌افتاده است. */
      var dl = parseInt(t && t.deadline, 10);
      if (!isFinite(dl)) return;
      if (!isCurrent || dl < day) o.late++;
    });
    days.forEach(function (d) {
      var has = String(d && d.main || "").trim() || String(d && d.meet || "").trim();
      if (!has) return;
      o.plan++;
      if (String(d && d.status || "") === DONE) o.planDone++;
      if (String(d && d.meet || "").trim()) o.meets++;
    });
    o.pct = o.total ? Math.round(o.done * 100 / o.total) : 0;
    return o;
  }

  function rows() {
    var st = (typeof state === "object" && state) ? state : {};
    var md = st.monthsData || {};
    var cur = st.currentMonthKey || "";
    var day = todayDay();
    /* کلیدِ ماه از «سال|ماه» ساخته شده، پس مرتب‌کردنِ حرفی ترتیبِ
       زمانی نمی‌دهد: «۱۴۰۵|اسفند» پیش از «۱۴۰۵|فروردین» می‌افتد.
       پس با شمارهٔ ماه مرتب می‌کنیم. */
    var MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
                  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    var ord = function (k) {
      var p = String(k).split("|");
      var y = parseInt(faToEn(p[0]), 10) || 0;
      var i = MONTHS.indexOf(p[1]);
      return y * 100 + (i < 0 ? 99 : i);
    };
    return Object.keys(md).sort(function (a, b) { return ord(a) - ord(b); })
      .map(function (k) { return tally(k, md, k === cur, day); });
  }

  function faToEn(s) {
    return String(s == null ? "" : s).replace(/[۰-۹]/g,
      function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
  }

  function arrow(now, prev, moreIsBetter) {
    if (prev === null || prev === undefined) return "";
    var d = now - prev;
    if (!d) return '<span class="mc-same">=</span>';
    var good = moreIsBetter ? d > 0 : d < 0;
    return '<span class="' + (good ? "mc-up" : "mc-down") + '">' +
      (d > 0 ? "▲" : "▼") + faN(String(Math.abs(d))) + '</span>';
  }

  function render() {
    var host = document.getElementById("mcBody");
    if (!host) return;
    var rs = rows();
    if (!rs.length) { host.innerHTML = '<p class="mc-empty">هنوز ماهی بایگانی نشده.</p>'; return; }

    var head = '<tr><th>ماه</th><th>کارها</th><th>انجام‌شده</th><th>درصد</th>' +
      '<th>عقب‌افتاده</th><th>برنامهٔ روزانه</th><th>جلسه</th></tr>';
    var body = rs.map(function (r, i) {
      var p = i > 0 ? rs[i - 1] : null;
      return '<tr>' +
        '<td class="mc-m">' + esc(r.label) + '</td>' +
        '<td>' + faN(String(r.total)) + '</td>' +
        '<td>' + faN(String(r.done)) + ' ' + arrow(r.done, p && p.done, true) + '</td>' +
        '<td>' + faN(String(r.pct)) + '٪</td>' +
        '<td>' + faN(String(r.late)) + ' ' + arrow(r.late, p && p.late, false) + '</td>' +
        '<td>' + faN(String(r.planDone)) + ' از ' + faN(String(r.plan)) + '</td>' +
        '<td>' + faN(String(r.meets)) + '</td>' +
        '</tr>';
    }).join("");

    /* یک جملهٔ ساده بالای جدول: عددها را آدم باید بخواند، ولی
       «بهتر شد یا بدتر» را باید یک نگاه بفهمد. */
    var note = "";
    if (rs.length >= 2) {
      var a = rs[rs.length - 2], b = rs[rs.length - 1];
      var dp = b.pct - a.pct;
      note = '<p class="mc-note">' + esc(b.label) + ' نسبت به ' + esc(a.label) + ': ' +
        (dp === 0 ? 'همان درصدِ قبل'
          : dp > 0 ? '<b class="mc-up">' + faN(String(dp)) + '٪ بهتر</b>'
                   : '<b class="mc-down">' + faN(String(-dp)) + '٪ پایین‌تر</b>') +
        (b.late > a.late
          ? '، و ' + faN(String(b.late - a.late)) + ' کارِ عقب‌افتادهٔ بیشتر'
          : b.late < a.late
            ? '، و ' + faN(String(a.late - b.late)) + ' کارِ عقب‌افتادهٔ کمتر' : '') +
        '.</p>';
    }

    host.innerHTML = note + '<div class="mc-tw"><table class="mc-t">' +
      head + body + '</table></div>' +
      '<p class="mc-hint">کارِ ماهِ جاری تا مهلتش نرسیده باشد «عقب‌افتاده» شمرده نمی‌شود.</p>';
  }

  window.MONTHCMP_RENDER = render;

  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(render, 2200);
    var b = document.getElementById("mcRefresh");
    if (b && !b.__wired) { b.__wired = true; b.addEventListener("click", render); }
  });
})();
