/* ==================== مناسبت‌های تقویم ====================
   تقویم تا حالا یک «یادداشتِ این روز» داشت: کادری که فقط وقتی دیده
   می‌شد که خودت می‌رفتی سراغِ همان روز. برای «فلان‌کس تولدش است»
   به‌درد نمی‌خورد — چیزی که باید یادت بیندازد نباید منتظر بماند تا
   تو بروی سراغش.

   مناسبت نام دارد، می‌تواند هر سال تکرار شود، ساعت دارد، و می‌گوید
   چند روز قبل خبر بدهد — بیش از یکی هم می‌شود: دو روز قبل که کادو
   بخری، و خودِ روز که تبریک بگویی.

   و دو چیز که بارِ اول نداشت و بدونشان نصفه بود:

   یک) خبر از راهِ همان صفی می‌رود که مهلتِ چک‌لیست می‌رود (remind)،
   پس با برنامهٔ بسته هم می‌آید. یادآوری که فقط وقتی بیاید که خودت
   برنامه را باز کرده‌ای، یادآور نیست.

   دو) پاپ‌آپ یکی است. کارتابل از قبل یک مودالِ یادآور داشت؛ اگر
   این یکی مودالِ خودش را می‌ساخت، یک مهلتِ چک‌لیست و یک تولد در یک
   دقیقه دو کادر روی هم می‌شدند. حالا هر دو از یک صف می‌آیند.

   «دیده شد» در خودِ state می‌نشیند نه در مرورگر: یادآوری‌ای که روی
   لپ‌تاپ دیدی نباید فردا روی گوشی دوباره بیاید. */
(function () {
  "use strict";

  /* همان واژگانِ تکرارِ چک‌لیست، عددش هم به ماه است — تا دو بخشِ یک
     برنامه دو زبان نداشته باشند. «y:1»ِ قدیمی یعنی سالانه. */
  var REPS = [
    { v: 0,  t: "فقط همین یک بار" },
    { v: 1,  t: "هر ماه" },
    { v: 3,  t: "هر ۳ ماه" },
    { v: 6,  t: "هر ۶ ماه" },
    { v: 12, t: "سالانه" }
  ];
  var AHEAD = [
    { v: 0, t: "همان روز" },
    { v: 1, t: "۱ روز قبل" },
    { v: 2, t: "۲ روز قبل" },
    { v: 3, t: "۳ روز قبل" },
    { v: 7, t: "۱ هفته قبل" }
  ];
  var DAY = 86400000;
  var DEF_H = "09:00";
  var started = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function faN(n) { try { return fa(String(n)); } catch (e) { return String(n); } }
  function dp() { return window.DatePick || null; }
  function st() { try { return state || null; } catch (e) { return null; } }
  function MONTH(jm) {
    var M = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
             "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    return M[(jm || 1) - 1] || "";
  }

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
  function ms(jy, jm, jd, hh, mi) {
    var d = dp();
    if (!d || !d.toG) return 0;
    var g = d.toG(jy, jm, jd);
    if (!g || !g.gy) return 0;
    return new Date(g.gy, g.gm - 1, g.gd, hh || 0, mi || 0, 0, 0).getTime();
  }
  /* ۳۱ اسفند در سالِ غیرکبیسه نیست؛ همان آخرین روز گرفته می‌شود تا
     مناسبت گم نشود. */
  function clampDay(jy, jm, jd) {
    var d = dp();
    var n = (d && d.monthLen) ? d.monthLen(jy, jm) : 31;
    return Math.min(jd, n || 31);
  }
  function hourOf(ev) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(toEn(ev && ev.h) || "");
    if (!m) return { h: 9, m: 0 };
    return { h: Math.min(23, +m[1]), m: Math.min(59, +m[2]) };
  }
  function toEn(s) {
    return String(s == null ? "" : s).replace(/[۰-۹]/g, function (c) {
      return String("۰۱۲۳۴۵۶۷۸۹".indexOf(c));
    });
  }

  /* دورهٔ تکرار به ماه. «y» مالِ نسخهٔ اولِ همین بخش است و سالانه
     معنی می‌داد؛ داده‌ای که از آن مانده نباید بشکند. */
  function repOf(ev) {
    if (ev && ev.r != null) {
      var r = Number(ev.r) || 0;
      return REPS.some(function (x) { return x.v === r; }) ? r : 0;
    }
    return ev && ev.y ? 12 : 0;
  }
  function repWord(ev) {
    var r = repOf(ev);
    var row = REPS.filter(function (x) { return x.v === r; })[0];
    return r ? (row ? row.t : "هر " + faN(r) + " ماه") : "";
  }
  /* n ماه جلوتر از یک تاریخِ شمسی */
  function addMonths(p, n) {
    var tot = p.jy * 12 + (p.jm - 1) + n;
    var jy = Math.floor(tot / 12), jm = (tot % 12) + 1;
    return { jy: jy, jm: jm, jd: clampDay(jy, jm, p.jd) };
  }

  /* نزدیک‌ترین رخدادِ پیشِ رو: از تاریخِ ثبت، گام‌به‌گام به اندازهٔ
     دوره جلو می‌رویم تا به امروز یا بعدش برسیم. */
  function nextOcc(ev) {
    var p = parts(ev.d);
    if (!p.jy) return null;
    var r = repOf(ev);
    if (!r) return p;
    var t = todayJ();
    if (!t) return p;
    var now = ms(t.jy, t.jm, t.jd);
    var base = { jy: p.jy, jm: p.jm, jd: p.jd };
    if (ms(base.jy, base.jm, clampDay(base.jy, base.jm, base.jd)) >= now)
      return { jy: base.jy, jm: base.jm, jd: clampDay(base.jy, base.jm, base.jd) };
    /* چند دوره عقبیم را یک‌جا حساب می‌کنیم، بعد نهایتاً یکی‌دو گام
       اصلاح — وگرنه برای تولدی که سی سال پیش ثبت شده، سیصد دور
       می‌چرخد. */
    var diff = (t.jy * 12 + (t.jm - 1)) - (p.jy * 12 + (p.jm - 1));
    var k = Math.max(0, Math.floor(diff / r) * r);
    var o = addMonths(p, k);
    for (var i = 0; i < 24 && ms(o.jy, o.jm, o.jd) < now; i++) o = addMonths(p, k += r);
    return o;
  }

  /* آیا این مناسبت روی این روز می‌افتد؟ برای تکرارشونده‌ها یعنی
     «فاصلهٔ ماه‌ها بر دوره بخش‌پذیر است و روزش همان». */
  function onDay(k) {
    var p = parts(k);
    if (!p.jy) return [];
    return list().filter(function (e) {
      var q = parts(e.d);
      var r = repOf(e);
      if (!r) return e.d === k;
      if (clampDay(p.jy, p.jm, q.jd) !== p.jd) return false;
      var diff = (p.jy * 12 + (p.jm - 1)) - (q.jy * 12 + (q.jm - 1));
      return diff >= 0 && diff % r === 0;
    });
  }

  function aheadOf(ev) {
    var a = Array.isArray(ev.a)
      ? ev.a.map(Number).filter(function (x) { return AHEAD.some(function (o) { return o.v === x; }); })
      : [];
    return a.length ? a.sort(function (x, y) { return y - x; }) : [0];
  }
  function aheadWords(ev) {
    return aheadOf(ev).map(function (a) {
      var o = AHEAD.filter(function (x) { return x.v === a; })[0];
      return o ? o.t : "";
    }).filter(Boolean).join("، ");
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

  /* مناسبت‌های پیشِ‌رو — «چه چیزی در راه است» بی‌آن‌که ماه‌به‌ماه
     بگردی. */
  function upcoming(days) {
    var t = todayJ();
    if (!t) return [];
    var now = ms(t.jy, t.jm, t.jd);
    var cap = days == null ? 60 : days;
    return list().map(function (ev) {
      var o = nextOcc(ev);
      if (!o) return null;
      return { ev: ev, occ: o, left: Math.round((ms(o.jy, o.jm, o.jd) - now) / DAY) };
    }).filter(function (x) { return x && x.left >= 0 && x.left <= cap; })
      .sort(function (a, b) { return a.left - b.left; });
  }

  function whenWord(left) {
    if (left <= 0) return "امروز";
    if (left === 1) return "فردا";
    return faN(left) + " روز دیگر";
  }
  function dateWord(o, ev) {
    return faN(o.jd) + " " + MONTH(o.jm) + " " + faN(o.jy) +
      (ev && repOf(ev) ? " · " + repWord(ev) : "") +
      (ev && ev.h ? " · ساعتِ " + faN(ev.h) : "");
  }

  /* ==================== مودالِ مشترک ====================
     یک عنصر، دو نام: «reminder-modal-overlay» را کارتابلِ فنی از
     قبل می‌شناخت و «ce-ov» مالِ این‌جاست. اگر دو عنصر می‌ساختیم،
     دو کادر روی هم می‌نشست. */
  var ov = null, q = [];
  function build() {
    if (ov) return ov;
    ov = document.createElement("div");
    ov.className = "reminder-modal-overlay ce-ov";
    ov.innerHTML =
      '<div class="reminder-modal ce-pop" role="dialog" aria-modal="true" aria-labelledby="ceTtl">' +
        '<svg class="ce-ic" aria-hidden="true"><use href="#i-bell"></use></svg>' +
        '<div class="ce-ttl" id="ceTtl"></div>' +
        '<div class="ce-body"></div>' +
        '<button type="button" class="btn btn-brass rm-ok ce-ok">متوجه شدم</button>' +
      "</div>";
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
    setTimeout(next, 320);
  }
  function next() {
    if (ov && ov.classList.contains("open")) return;
    if (!q.length) return;
    var it = q.shift();
    var p = build();
    p.querySelector(".ce-ic use").setAttribute("href", "#" + (it.icon || "i-bell"));
    p.querySelector(".ce-ttl").textContent = it.title || "";
    p.querySelector(".ce-body").innerHTML = it.html ||
      ('<div class="ce-plain">' + esc(it.msg || "") + "</div>");
    p.classList.add("open");
    try { p.querySelector(".ce-ok").focus(); } catch (e) { }
    try { if (typeof playReminderSound === "function") playReminderSound(); } catch (e) { }
  }
  function push(it) { q.push(it); next(); }
  window.KBMODAL = { push: push, close: close };

  function showEvents(rows) {
    if (!rows.length) return;
    push({
      icon: "i-cal",
      title: rows.length === 1 ? "یادآوریِ تقویم"
                               : "یادآوریِ تقویم (" + faN(rows.length) + " مورد)",
      html: rows.map(function (r) {
        return '<div class="ce-row">' +
          '<div class="ce-r1"><b>' + esc(r.ev.t) + "</b>" +
            '<span class="ce-when">' + esc(whenWord(r.left)) + "</span></div>" +
          '<div class="ce-r2">' + esc(dateWord(r.occ, r.ev)) + "</div>" +
          (r.ev.n ? '<div class="ce-r3">' + esc(r.ev.n) + "</div>" : "") +
          "</div>";
      }).join("")
    });
  }

  /* ---------- پویش ---------- */
  function scan(force) {
    if (!st()) return;
    var sn = seen();
    var rows = due().filter(function (r) { return force || !sn[r.key]; });
    if (!rows.length) return;
    rows.forEach(function (r) { sn[r.key] = 1; });
    prune();
    save();
    showEvents(rows);
    try { if (window.BELL) BELL.refresh(); } catch (e) { }
  }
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
    var cap = long ? 4 : 2;
    return '<div class="c2-evts">' + l.slice(0, cap).map(function (e) {
      return '<span class="c2-evt' + (repOf(e) ? " yr" : "") + '" title="' + esc(e.t) + '">' +
        esc(e.t) + "</span>";
    }).join("") +
    (l.length > cap ? '<span class="c2-more">' + faN(l.length - cap) + " مورد دیگر</span>" : "") +
    "</div>";
  }

  /* ---------- ویرایشگر ---------- */
  var draft = null;
  function blank(k) { return { id: "", d: k, t: "", n: "", r: 0, a: [1, 0], h: DEF_H }; }

  function chips(sel) {
    return AHEAD.map(function (o) {
      var on = sel.indexOf(o.v) >= 0;
      return '<button type="button" class="ce-chip' + (on ? " on" : "") +
        '" data-ce-ahead="' + o.v + '" aria-pressed="' + on + '">' + o.t + "</button>";
    }).join("");
  }

  function mount(k) {
    var box = document.getElementById("calEvtBox");
    if (!box) return;
    if (!draft || draft.d !== k) draft = blank(k);
    var editing = !!draft.id;
    var l = onDay(k);
    var up = upcoming(180).filter(function (x) { return x.left > 0; }).slice(0, 10);

    box.innerHTML =
      '<div class="ce-head">مناسبت‌های این روز</div>' +
      '<div class="ce-list">' + (l.length ? l.map(function (e) {
        return '<div class="ce-item' + (e.id === draft.id ? " on" : "") + '">' +
          '<div class="ce-i1"><b>' + esc(e.t) + "</b>" +
            (repOf(e) ? '<span class="ce-badge">' + esc(repWord(e)) + "</span>" : "") +
            '<span class="ce-ah">' + esc(aheadWords(e)) +
              (e.h ? " · " + faN(e.h) : "") + "</span>" +
            '<span class="ce-btns">' +
              '<button type="button" class="ce-ed" data-ce-edit="' + esc(e.id) +
                '" title="ویرایشِ این مناسبت" aria-label="ویرایشِ این مناسبت">' +
                '<svg class="st-ic ic-file" aria-hidden="true"><use href="#i-file"></use></svg></button>' +
              '<button type="button" class="ce-del" data-ce-del="' + esc(e.id) +
                '" title="حذفِ این مناسبت" aria-label="حذفِ این مناسبت">' +
                '<svg class="st-ic ic-trash" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
            "</span>" +
          "</div>" +
          (e.n ? '<div class="ce-i2">' + esc(e.n) + "</div>" : "") +
          "</div>";
      }).join("") : '<div class="c2-empty">مناسبتی برای این روز ثبت نشده.</div>') + "</div>" +

      '<div class="ce-add' + (editing ? " edit" : "") + '">' +
        (editing ? '<div class="ce-editing">در حالِ ویرایش</div>' : "") +
        '<input type="text" id="ceTitle" class="ce-in" placeholder="مثلاً: تولدِ سارا" maxlength="80"' +
          ' value="' + esc(draft.t) + '"' +
          ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">' +
        '<input type="text" id="ceNote" class="ce-in" placeholder="یادداشت (اختیاری)" maxlength="160"' +
          ' value="' + esc(draft.n) + '"' +
          ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">' +
        '<div class="ce-two">' +
          '<label class="ce-fl">تاریخ' +
            '<input type="text" id="ceDate" class="ce-in" data-date value="' + esc(draft.d) + '"' +
              ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"></label>' +
          '<label class="ce-fl">ساعتِ خبر' +
            '<input type="text" id="ceHour" class="ce-in" data-time value="' + esc(draft.h || DEF_H) + '"' +
              ' autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"></label>' +
        "</div>" +
        '<label class="ce-fl ce-rep">تکرار' +
          '<select id="ceRep" class="ce-in">' + REPS.map(function (o2) {
            return '<option value="' + o2.v + '"' + (o2.v === draft.r ? " selected" : "") + ">" +
              o2.t + "</option>";
          }).join("") + "</select></label>" +
        '<div class="ce-ahl">کِی خبر بدهد؟</div>' +
        '<div class="ce-chips" id="ceChips">' + chips(draft.a) + "</div>" +
        /* ---------- وضعیتِ اعلان ----------
           «با برنامهٔ بسته هم می‌آید» فقط وقتی راست است که یادآورِ
           مرورگر روشن باشد. تا دیروز این‌جا هیچ نمی‌گفت و کسی که
           تیک را نزده بود، خیال می‌کرد کار تمام است. */
        '<div class="ce-note' + (pushOn() ? " on" : "") + '">' +
          (pushOn()
            ? '<svg class="st-ic ic-done" aria-hidden="true"><use href="#i-done"></use></svg>' +
              " اعلان روشن است — این خبر با برنامهٔ بسته هم می‌رسد."
            : '<svg class="st-ic ic-bell" aria-hidden="true"><use href="#i-bell"></use></svg>' +
              " یادآورِ مرورگر خاموش است؛ تا روشن نشود، این خبر فقط وقتی می‌آید که" +
              " کارتابل باز باشد." +
              (canPush() ? ' <button type="button" class="ce-pon" id="cePushOn">روشن کن</button>' : "")) +
        "</div>" +
        '<div class="ce-acts">' +
          '<button type="button" class="btn btn-brass ce-save" id="ceAdd">' +
            (editing ? "ذخیرهٔ تغییر" : "+ افزودنِ مناسبت") + "</button>" +
          (editing ? '<button type="button" class="btn ce-cancel" id="ceCancel">انصراف</button>' : "") +
        "</div>" +
      "</div>" +

      (up.length ? '<div class="ce-up"><div class="ce-head">در راه</div>' +
        up.map(function (x) {
          return '<button type="button" class="ce-uprow" data-ce-go="' +
            esc(keyOf(x.occ.jy, x.occ.jm, x.occ.jd)) + '">' +
            '<span class="ce-upn">' + esc(x.ev.t) + "</span>" +
            '<span class="ce-upd">' + esc(faN(x.occ.jd) + " " + MONTH(x.occ.jm)) + "</span>" +
            '<span class="ce-when">' + esc(whenWord(x.left)) + "</span></button>";
        }).join("") + "</div>" : "");

    try { if (window.datePickScan) datePickScan(box); } catch (e) { }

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

    var rep = document.getElementById("ceRep");
    if (rep) rep.addEventListener("change", function () { draft.r = Number(rep.value) || 0; });

    var add = document.getElementById("ceAdd");
    if (add) add.addEventListener("click", function () {
      var ti = document.getElementById("ceTitle");
      var t = (ti.value || "").trim();
      if (!t) { ti.focus(); return; }
      var dv = (document.getElementById("ceDate").value || "").trim();
      var hv = (document.getElementById("ceHour").value || "").trim();
      var p = parts(toEn(dv));
      var when = (p.jy && p.jm && p.jd) ? keyOf(p.jy, p.jm, clampDay(p.jy, p.jm, p.jd)) : k;
      var row = {
        t: t, n: (document.getElementById("ceNote").value || "").trim(),
        d: when, r: draft.r || 0, y: undefined, a: draft.a.slice(),
        h: /^\d{1,2}:\d{2}$/.test(toEn(hv)) ? toEn(hv) : DEF_H
      };
      if (draft.id) {
        var i = list().findIndex(function (x) { return x.id === draft.id; });
        if (i >= 0) Object.assign(list()[i], row);
      } else {
        row.id = "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        list().push(row);
      }
      draft = blank(when);
      save();
      try { if (window.CAL && CAL.show) { var q2 = parts(when); CAL.show(q2.jy, q2.jm, q2.jd); } } catch (e) { }
      mount(when);
      try { if (window.BELL) BELL.refresh(); } catch (e) { }
    });

    var cancel = document.getElementById("ceCancel");
    if (cancel) cancel.addEventListener("click", function () { draft = blank(k); mount(k); });

    box.querySelectorAll("[data-ce-edit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var e = list().filter(function (x) { return x.id === b.getAttribute("data-ce-edit"); })[0];
        if (!e) return;
        draft = { id: e.id, d: e.d, t: e.t, n: e.n || "", r: repOf(e),
                  a: aheadOf(e).slice(), h: e.h || DEF_H };
        mount(k);
        try { document.getElementById("ceTitle").focus(); } catch (x) { }
      });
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
          if (draft && draft.id === id) draft = blank(k);
          save();
          try { if (window.CAL && CAL.render) CAL.render(); } catch (e) { }
          mount(k);
          try { if (window.BELL) BELL.refresh(); } catch (e) { }
        };
        if (typeof delRow === "function") {
          try { delRow(arr, i, row.t || "مناسبت", done); return; } catch (e) { }
        }
        done();
      });
    });

    var pon = document.getElementById("cePushOn");
    if (pon) pon.addEventListener("click", async function () {
      pon.disabled = true;
      pon.textContent = "…";
      try { await REMIND.enable(); } catch (e) { }
      mount(k);
    });

    box.querySelectorAll("[data-ce-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = parts(b.getAttribute("data-ce-go"));
        try { if (window.CAL && CAL.show) CAL.show(p.jy, p.jm, p.jd); } catch (e) { }
      });
    });
  }

  /* یادآورِ مرورگر روشن است یا نه — از همان جایی که remind
     می‌خواندش، تا دو جا دو جواب ندهند. */
  function pushOn() {
    try { return !!(window.REMIND && REMIND.on && REMIND.on()); } catch (e) { return false; }
  }
  function canPush() {
    try {
      return typeof Notification !== "undefined" &&
             "serviceWorker" in navigator && "PushManager" in window &&
             !!(window.REMIND && REMIND.enable);
    } catch (e) { return false; }
  }

  /* ---------- زنگوله ---------- */
  function bellRows(add) {
    upcoming(7).forEach(function (x) {
      add(x.left <= 1 ? "warn" : "info", '<svg class="st-ic ic-cal" aria-hidden="true"><use href="#i-cal"></use></svg>', x.ev.t,
        whenWord(x.left) + " · " + faN(x.occ.jd) + " " + MONTH(x.occ.jm),
        "cale|" + x.ev.id + "|" + x.occ.jy + "|" + x.left,
        function () { try { if (window.CAL && CAL.show) CAL.show(x.occ.jy, x.occ.jm, x.occ.jd); } catch (e) { } });
    });
  }

  /* ---------- صفِ اعلانِ سرور ----------
     remind این را صدا می‌زند تا مناسبت‌ها هم مثلِ مهلتِ چک‌لیست با
     برنامهٔ بسته برسند. فقط شناسه و لحظه و متن؛ حسابِ شمسی همین‌جا
     می‌ماند، چون DatePick این‌جاست. */
  function pushQueue(now, cap) {
    var out = [];
    list().forEach(function (ev) {
      var o = nextOcc(ev);
      if (!o || !ev.t) return;
      var hm = hourOf(ev);
      var at0 = ms(o.jy, o.jm, o.jd, hm.h, hm.m);
      if (!at0) return;
      aheadOf(ev).forEach(function (a) {
        var at = at0 - a * DAY;
        if (at <= now || at > cap) return;
        out.push({
          id: "ce|" + ev.id + "|" + o.jy + "|" + a,
          at: at, tag: "cal-" + ev.id + "-d" + a,
          title: "📅 " + String(ev.t).slice(0, 60),
          body: whenWord(a) + " · " + faN(o.jd) + " " + MONTH(o.jm) +
                (ev.n ? " — " + String(ev.n).slice(0, 70) : "")
        });
      });
    });
    return out;
  }

  window.CALEVT = {
    onDay: onDay, cellMark: cellMark, mount: mount,
    due: due, scan: scan, list: list, nextOcc: nextOcc, aheadOf: aheadOf,
    upcoming: upcoming, pushQueue: pushQueue, hourOf: hourOf,
    repOf: repOf, repWord: repWord, AHEAD: AHEAD, REPS: REPS
  };

  function start() {
    try { if (window.BELL) BELL.add(bellRows); } catch (e) { }
    /* بارِ اول کمی دیرتر: داده هنوز از سرور نیامده. */
    setTimeout(function () { if (!started) { started = true; scan(); } }, 4000);
    setInterval(function () { scan(); }, 60000);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
