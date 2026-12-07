/* ==================== مناسبت‌های تقویم ====================
   تقویم تا حالا یک «یادداشتِ این روز» داشت: یک کادرِ متن که فقط
   وقتی دیده می‌شد که خودت می‌رفتی سراغِ همان روز. برای «فلان‌کس
   تولدش است» به‌درد نمی‌خورد — چیزی که باید یادت بیندازد، نباید
   منتظرِ بماند تا تو بروی سراغش.

   پس مناسبت جدا از یادداشت است و سه چیزِ بیشتر دارد:

   یک) نام دارد. «تولدِ سارا» یک چیز است، و متنِ آزادِ آن روز چیزِ
   دیگر. نام روی خانهٔ تقویم هم می‌نشیند.

   دو) می‌تواند هر سال تکرار شود. تولد و سالگرد ذاتاً سالانه‌اند و
   کسی نباید هر سال از نو بنویسدشان. تکرارِ سالانه یعنی روز و ماه
   می‌مانَد و سال از امروز گرفته می‌شود.

   سه) خودش جلو می‌آید. برای هر مناسبت می‌شود گفت چند روز قبل خبر
   بدهد — همان روز، یک روز قبل، دو روز، سه روز، یک هفته — و بیش از
   یکی هم می‌شود: دو روز قبل که کادو بخری، و خودِ روز که تبریک
   بگویی. پاپ‌آپ وسطِ صفحه می‌آید، مثلِ بقیهٔ یادآورها.

   «دیده شد» در خودِ state می‌نشیند نه در مرورگر: یادآوری که روی
   لپ‌تاپ دیدی، نباید فردا روی گوشی دوباره بیاید. */
(function () {
  "use strict";

  var AHEAD = [
    { v: 0, t: "همان روز" },
    { v: 1, t: "۱ روز قبل" },
    { v: 2, t: "۲ روز قبل" },
    { v: 3, t: "۳ روز قبل" },
    { v: 7, t: "۱ هفته قبل" }
  ];
  var DAY = 86400000;
  var shown = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function faN(n) { try { return fa(String(n)); } catch (e) { return String(n); } }
  function dp() { return window.DatePick || null; }
  function st() { try { return state || null; } catch (e) { return null; } }

  function list() {
    var s = st();
    if (!s) return [];
    if (!Array.isArray(s.calEvt)) s.calEvt = [];
    return s.calEvt;
  }
  function seen() {
    var s = st();
    if (!s) return {};
    if (!s.calEvtSeen || typeof s.calEvtSeen !== "object") s.calEvtSeen = {};
    return s.calEvtSeen;
  }
  function save() { try { scheduleSave(); } catch (e) { } }

  /* ---------- تاریخ ---------- */
  function parts(k) {
    var p = String(k || "").split("/");
    return { jy: +p[0] || 0, jm: +p[1] || 0, jd: +p[2] || 0 };
  }
  function keyOf(jy, jm, jd) {
    return jy + "/" + String(jm).padStart(2, "0") + "/" + String(jd).padStart(2, "0");
  }
  function todayJ() {
    var d = dp();
    var t = d && d.today ? d.today() : null;
    return t ? { jy: t.jy, jm: t.jm, jd: t.jd } : null;
  }
  function ms(jy, jm, jd) {
    var d = dp();
    if (!d || !d.toG) return 0;
    var g = d.toG(jy, jm, jd);
    if (!g || !g.gy) return 0;
    return new Date(g.gy, g.gm - 1, g.gd, 0, 0, 0, 0).getTime();
  }
  /* روزِ ۳۱ اسفند در سالِ غیرکبیسه نیست؛ همان ۳۰ گرفته می‌شود تا
     مناسبت گم نشود. */
  function clampDay(jy, jm, jd) {
    var d = dp();
    var n = (d && d.monthLen) ? d.monthLen(jy, jm) : 31;
    return Math.min(jd, n || 31);
  }

  /* نزدیک‌ترین رخدادِ پیشِ رو. برای مناسبتِ سالانه، امسال — و اگر
     امسالش گذشته باشد، سالِ بعد. */
  function nextOcc(ev) {
    var p = parts(ev.d);
    if (!p.jy) return null;
    if (!ev.y) return p;
    var t = todayJ();
    if (!t) return p;
    var jd = clampDay(t.jy, p.jm, p.jd);
    if (ms(t.jy, p.jm, jd) >= ms(t.jy, t.jm, t.jd)) return { jy: t.jy, jm: p.jm, jd: jd };
    var ny = t.jy + 1;
    return { jy: ny, jm: p.jm, jd: clampDay(ny, p.jm, p.jd) };
  }

  /* مناسبت‌های یک روزِ مشخص. سالانه‌ها با روز و ماه می‌خوانند. */
  function onDay(k) {
    var p = parts(k);
    return list().filter(function (e) {
      var q = parts(e.d);
      if (e.y) return q.jm === p.jm && clampDay(p.jy, q.jm, q.jd) === p.jd;
      return e.d === k;
    });
  }

  function aheadOf(ev) {
    var a = Array.isArray(ev.a) ? ev.a.filter(function (x) { return AHEAD.some(function (o) { return o.v === +x; }); }) : [];
    return a.length ? a.map(Number).sort(function (x, y) { return y - x; }) : [0];
  }

  /* ---------- یادآورهایی که امروز باید بیایند ---------- */
  function due() {
    var t = todayJ();
    if (!t) return [];
    var now = ms(t.jy, t.jm, t.jd);
    var out = [];
    list().forEach(function (ev) {
      var o = nextOcc(ev);
      if (!o) return;
      var left = Math.round((ms(o.jy, o.jm, o.jd) - now) / DAY);
      aheadOf(ev).forEach(function (a) {
        if (left !== a) return;
        out.push({ ev: ev, occ: o, left: left, key: ev.id + "|" + o.jy + "|" + a });
      });
    });
    return out;
  }

  function whenWord(left) {
    if (left <= 0) return "امروز";
    if (left === 1) return "فردا";
    return faN(left) + " روز دیگر";
  }

  /* ---------- پاپ‌آپِ وسطِ صفحه ---------- */
  var ov = null;
  function popup() {
    if (ov) return ov;
    ov = document.createElement("div");
    ov.className = "ce-ov";
    ov.innerHTML =
      '<div class="ce-pop" role="dialog" aria-modal="true" aria-labelledby="ceTtl">' +
        '<svg class="ce-ic" aria-hidden="true"><use href="#i-cal"></use></svg>' +
        '<div class="ce-ttl" id="ceTtl"></div>' +
        '<div class="ce-body"></div>' +
        '<button type="button" class="btn btn-brass ce-ok">متوجه شدم</button>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector(".ce-ok").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ov.classList.contains("open")) close();
    });
    return ov;
  }
  function close() {
    if (ov) ov.classList.remove("open");
    try { document.documentElement.classList.remove("ce-lock"); } catch (e) { }
  }
  function show(rows) {
    if (!rows.length) return;
    var p = popup();
    p.querySelector(".ce-ttl").textContent =
      rows.length === 1 ? "یادآوریِ تقویم" : "یادآوریِ تقویم (" + faN(rows.length) + " مورد)";
    p.querySelector(".ce-body").innerHTML = rows.map(function (r) {
      var o = r.occ;
      return '<div class="ce-row">' +
        '<div class="ce-r1"><b>' + esc(r.ev.t) + '</b>' +
          '<span class="ce-when">' + esc(whenWord(r.left)) + '</span></div>' +
        '<div class="ce-r2">' + faN(o.jd) + " " + MONTH(o.jm) + " " + faN(o.jy) +
          (r.ev.y ? " · هر سال" : "") + '</div>' +
        (r.ev.n ? '<div class="ce-r3">' + esc(r.ev.n) + "</div>" : "") +
        "</div>";
    }).join("");
    p.classList.add("open");
    try { p.querySelector(".ce-ok").focus(); } catch (e) { }
  }

  function MONTH(jm) {
    var M = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
             "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    return M[(jm || 1) - 1] || "";
  }

  /* ---------- پویش ----------
     آن‌چه یک بار دیده شد، دوباره نمی‌آید. کلیدها سالِ رخداد را در
     خود دارند، پس تولدِ امسال و پارسال با هم قاتی نمی‌شوند. */
  function scan(force) {
    var s = st();
    if (!s) return;
    var sn = seen();
    var rows = due().filter(function (r) { return force || !sn[r.key]; });
    if (!rows.length) return;
    rows.forEach(function (r) { sn[r.key] = 1; });
    prune();
    save();
    show(rows);
    try { if (window.BELL) BELL.refresh(); } catch (e) { }
  }

  /* کلیدهای سال‌های گذشته بی‌مصرف‌اند و فقط فایلِ ذخیره را بزرگ
     می‌کنند. */
  function prune() {
    var t = todayJ();
    if (!t) return;
    var sn = seen();
    Object.keys(sn).forEach(function (k) {
      var y = +String(k).split("|")[1];
      if (y && y < t.jy - 1) delete sn[k];
    });
  }

  /* ---------- نشانهٔ روی خانهٔ تقویم ---------- */
  function cellMark(jy, jm, jd, long) {
    var l = onDay(keyOf(jy, jm, jd));
    if (!l.length) return "";
    return '<div class="c2-evts">' + l.slice(0, long ? 4 : 2).map(function (e) {
      return '<span class="c2-evt' + (e.y ? " yr" : "") + '" title="' + esc(e.t) + '">' +
        esc(e.t) + "</span>";
    }).join("") +
    (l.length > (long ? 4 : 2) ? '<span class="c2-more">' + faN(l.length - (long ? 4 : 2)) + " مورد دیگر</span>" : "") +
    "</div>";
  }
  function hasOn(jy, jm, jd) { return onDay(keyOf(jy, jm, jd)).length > 0; }

  /* ---------- ویرایشگرِ روز ---------- */
  var draft = { a: [1, 0] };

  function chips(sel) {
    return AHEAD.map(function (o) {
      return '<button type="button" class="ce-chip' + (sel.indexOf(o.v) >= 0 ? " on" : "") +
        '" data-ce-ahead="' + o.v + '" aria-pressed="' + (sel.indexOf(o.v) >= 0) + '">' +
        o.t + "</button>";
    }).join("");
  }

  function mount(k) {
    var box = document.getElementById("calEvtBox");
    if (!box) return;
    var l = onDay(k);
    box.innerHTML =
      '<div class="ce-head">مناسبت‌های این روز</div>' +
      '<div class="ce-list">' + (l.length ? l.map(function (e) {
        return '<div class="ce-item" data-ce-id="' + esc(e.id) + '">' +
          '<div class="ce-i1"><b>' + esc(e.t) + "</b>" +
            (e.y ? '<span class="ce-badge">هر سال</span>' : "") +
            '<span class="ce-ah">' + aheadOf(e).map(function (a) {
              var o = AHEAD.filter(function (x) { return x.v === a; })[0];
              return o ? o.t : "";
            }).filter(Boolean).join("، ") + "</span>" +
            '<button type="button" class="ce-del" data-ce-del="' + esc(e.id) +
              '" title="حذفِ این مناسبت" aria-label="حذفِ این مناسبت">' +
              '<svg class="st-ic ic-trash" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
          "</div>" +
          (e.n ? '<div class="ce-i2">' + esc(e.n) + "</div>" : "") +
          "</div>";
      }).join("") : '<div class="c2-empty">مناسبتی برای این روز ثبت نشده.</div>') + "</div>" +
      '<div class="ce-add">' +
        '<input type="text" id="ceTitle" class="ce-in" placeholder="مثلاً: تولدِ سارا" maxlength="80"' +
          ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">' +
        '<input type="text" id="ceNote" class="ce-in" placeholder="یادداشت (اختیاری)" maxlength="160"' +
          ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">' +
        '<label class="ce-yr"><input type="checkbox" id="ceYear"' + (draft.y ? " checked" : "") +
          '> هر سال تکرار شود</label>' +
        '<div class="ce-ahl">کِی خبر بدهد؟</div>' +
        '<div class="ce-chips" id="ceChips">' + chips(draft.a) + "</div>" +
        '<button type="button" class="btn btn-brass ce-save" id="ceAdd">+ افزودنِ مناسبت</button>' +
      "</div>";

    /* چیپ‌ها بعد از هر کلیک از نو کشیده می‌شوند، پس گوش‌دادن هم
       باید از نو بسته شود. یک تابع، نه دو نسخهٔ هم‌شکل. */
    function bindChips() {
      box.querySelectorAll("[data-ce-ahead]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = +b.getAttribute("data-ce-ahead");
          var i = draft.a.indexOf(v);
          if (i >= 0) draft.a.splice(i, 1); else draft.a.push(v);
          /* دست‌کم یکی باید بماند، وگرنه مناسبتی ساخته می‌شود که
             هیچ‌وقت خبر نمی‌دهد. */
          if (!draft.a.length) draft.a.push(0);
          document.getElementById("ceChips").innerHTML = chips(draft.a);
          bindChips();
        });
      });
    }
    bindChips();

    var yr = document.getElementById("ceYear");
    if (yr) yr.addEventListener("change", function () { draft.y = yr.checked ? 1 : 0; });

    var addB = document.getElementById("ceAdd");
    if (addB) addB.addEventListener("click", function () {
      var ti = document.getElementById("ceTitle");
      var no = document.getElementById("ceNote");
      var t = (ti.value || "").trim();
      if (!t) { ti.focus(); return; }
      list().push({
        id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        d: k, t: t, n: (no.value || "").trim(),
        y: draft.y ? 1 : 0, a: draft.a.slice()
      });
      save();
      try { if (window.CAL && CAL.render) CAL.render(); } catch (e) { }
      mount(k);
      try { if (window.BELL) BELL.refresh(); } catch (e) { }
    });

    box.querySelectorAll("[data-ce-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-ce-del");
        var arr = list();
        var i = arr.findIndex(function (x) { return x.id === id; });
        if (i < 0) return;
        var row = arr[i];
        var done = function () {
          var j = list().findIndex(function (x) { return x.id === id; });
          if (j >= 0) list().splice(j, 1);
          save();
          try { if (window.CAL && CAL.render) CAL.render(); } catch (e) { }
          mount(k);
          try { if (window.BELL) BELL.refresh(); } catch (e) { }
        };
        /* همان پرسشِ حذفی که بقیهٔ جدول‌ها دارند، اگر بود */
        if (typeof delRow === "function") {
          try { delRow(arr, i, row.t || "مناسبت", done); return; } catch (e) { }
        }
        done();
      });
    });
  }

  /* ---------- زنگوله ---------- */
  function bellRows(add) {
    var t = todayJ();
    if (!t) return;
    var now = ms(t.jy, t.jm, t.jd);
    list().forEach(function (ev) {
      var o = nextOcc(ev);
      if (!o) return;
      var left = Math.round((ms(o.jy, o.jm, o.jd) - now) / DAY);
      if (left < 0 || left > 7) return;
      add(left <= 1 ? "warn" : "info", "📅", ev.t,
        whenWord(left) + " · " + faN(o.jd) + " " + MONTH(o.jm),
        "cale|" + ev.id + "|" + o.jy + "|" + left,
        function () { try { if (window.CAL && CAL.show) CAL.show(o.jy, o.jm, o.jd); } catch (e) { } });
    });
  }

  window.CALEVT = {
    onDay: onDay, cellMark: cellMark, hasOn: hasOn, mount: mount,
    due: due, scan: scan, list: list, nextOcc: nextOcc, aheadOf: aheadOf,
    AHEAD: AHEAD
  };

  function start() {
    try { if (window.BELL) BELL.add(bellRows); } catch (e) { }
    /* بارِ اول کمی دیرتر: داده هنوز از سرور نیامده. */
    setTimeout(function () { if (!shown) { shown = true; scan(); } }, 4000);
    setInterval(function () { scan(); }, 60000);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
