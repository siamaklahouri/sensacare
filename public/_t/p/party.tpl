/* ==================== پروندهٔ طرف‌حساب ====================

   تا امروز یک شرکت در چند جدولِ جدا تکرار می‌شد — در «طرف‌حساب‌ها»
   یک بار، در «فاکتورها» بارِ دیگر، در «بدهی‌ها» و «چک‌ها» و
   «هزینه‌ها» هم همین‌طور — و هیچ‌جا به هم وصل نبودند. برای جوابِ
   ساده‌ترین سؤالِ ممکن («با پارس چقدر حساب داریم؟») آدم باید پنج
   جدول را جدا جدا می‌گشت و خودش جمع می‌زد.

   این پاره همان گشتن را یک‌جا می‌کند. دو تصمیم پشتش هست:

   یک) سمتِ مرورگر، نه سرور. همهٔ این جدول‌ها از قبل داخلِ صفحه‌اند،
   پس رفت‌وبرگشت با سرور هیچ چیزی اضافه نمی‌کرد — و این‌طوری در
   نسخهٔ پشتیبانِ آفلاین هم کار می‌کند، همان‌جایی که آدم بیشتر از
   همیشه به دیدنِ گذشته احتیاج دارد.

   دو) هیچ جدولِ تازه‌ای و هیچ کلیدِ تازه‌ای ساخته نمی‌شود. «یک
   طرف‌حسابِ مشترک» با شناسهٔ یکتا کارِ درستی است، ولی معنایش
   کوچ‌دادنِ دادهٔ زندهٔ چند ساله است. این‌جا نام‌ها با هم سنجیده
   می‌شوند — و برای اینکه «پارس' و 'پارس ' و 'پارس‌ ' یکی حساب شوند،
   اول هر دو طرف یک‌دست می‌شوند. */
(function () {
  "use strict";

  /* ی و ک عربی، نیم‌فاصله، فاصله‌های تکراری و نیم‌فاصلهٔ چسبیده: یک
     نام با دو املا باید یک نام حساب شود، وگرنه این پرونده نصفِ
     ردیف‌ها را نمی‌بیند و آدم فکر می‌کند حسابش تسویه است. */
  function norm(s) {
    return String(s == null ? "" : s)
      .replace(/\u064A/g, "\u06CC").replace(/\u0643/g, "\u06A9")
      .replace(/\u200c|\u200f|\u200e/g, " ")
      .replace(/\s+/g, " ")
      .trim().toLowerCase();
  }

  function sources() {
    try {
      return (typeof window.PARTY_SOURCES === "function") ? (window.PARTY_SOURCES() || []) : [];
    } catch (e) { return []; }
  }

  /* همهٔ نام‌هایی که در این کارتابل دیده می‌شوند — نه فقط آن‌هایی که
     در جدولِ «طرف‌حساب‌ها» ثبت شده‌اند. نامی که فقط در یک فاکتور
     آمده هم یک طرف‌حساب است، حتی اگر کسی ثبتش نکرده باشد. */
  function allNames() {
    var seen = new Map();
    sources().forEach(function (s) {
      (s.rows || []).forEach(function (r) {
        (s.name || []).forEach(function (f) {
          var v = String(r && r[f] != null ? r[f] : "").trim();
          if (!v) return;
          var k = norm(v);
          if (!seen.has(k)) seen.set(k, v);
        });
      });
    });
    return [...seen.values()].sort(function (a, b) { return a.localeCompare(b, "fa"); });
  }

  function num(v) {
    var n = parseFloat(String(v == null ? "" : v).replace(/[^\d.\-]/g, ""));
    return isFinite(n) ? n : 0;
  }
  var money = function (n) {
    try { if (typeof formatMoney === "function") return formatMoney(n); } catch (e) { }
    try { return toPersianDigits(Math.round(n).toLocaleString("en-US")); } catch (e) { return String(n); }
  };
  var esc = function (s) {
    try { if (typeof escapeHtml === "function") return escapeHtml(s); } catch (e) { }
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var faN = function (s) {
    try { if (typeof toPersianDigits === "function") return toPersianDigits(s); } catch (e) { }
    return String(s == null ? "" : s);
  };

  /* هرچه از یک نام در این کارتابل هست. */
  function dossier(name) {
    var want = norm(name);
    if (!want) return { name: "", hits: [], sums: {} };
    var hits = [], sums = { count: 0 };
    sources().forEach(function (s) {
      var rows = (s.rows || []).filter(function (r) {
        return (s.name || []).some(function (f) { return norm(r && r[f]) === want; });
      });
      if (!rows.length) return;
      var totals = {};
      (s.money || []).forEach(function (f) {
        totals[f] = rows.reduce(function (a, r) { return a + num(r[f]); }, 0);
      });
      hits.push({ key: s.key, label: s.label, cols: s.cols || [], rows: rows,
                  money: s.money || [], totals: totals, note: s.note || "" });
      sums.count += rows.length;
      /* جمع‌های سرخطی: همان چند عددی که آدم واقعاً دنبالشان است. */
      if (s.sum) Object.keys(s.sum).forEach(function (k) {
        sums[k] = (sums[k] || 0) + rows.reduce(function (a, r) { return a + s.sum[k](r, num); }, 0);
      });
    });
    return { name: name, hits: hits, sums: sums };
  }

  var SUM_LABEL = {
    invoiced: "جمعِ فاکتورها", received: "دریافت‌شده", openAR: "مانده از این طرف",
    payable: "بدهیِ ما", chequeOut: "چکِ پرداختنیِ در جریان",
    chequeIn: "چکِ دریافتنیِ در جریان", spent: "هزینه‌ها"
  };

  function render(name) {
    var host = document.getElementById("partyBody");
    if (!host) return;
    var d = dossier(name);
    if (!d.name) { host.innerHTML = '<p class="pty-empty">یک نام انتخاب کنید.</p>'; return; }
    if (!d.hits.length) {
      host.innerHTML = '<p class="pty-empty">از «' + esc(d.name) +
        '» هیچ ردیفی در این کارتابل نیست.</p>';
      return;
    }
    var head = '<div class="pty-sums">' +
      Object.keys(SUM_LABEL).filter(function (k) { return d.sums[k]; }).map(function (k) {
        return '<span class="pty-sum"><i>' + SUM_LABEL[k] + '</i><b>' +
          money(d.sums[k]) + '</b></span>';
      }).join("") +
      '<span class="pty-sum"><i>ردیف</i><b>' + faN(String(d.sums.count)) + '</b></span>' +
      '</div>';

    var body = d.hits.map(function (h) {
      var cols = h.cols;
      var thead = '<tr>' + cols.map(function (c) {
        return '<th>' + esc(c[1]) + '</th>'; }).join("") + '</tr>';
      var rows = h.rows.map(function (r) {
        return '<tr>' + cols.map(function (c) {
          var v = r[c[0]];
          var isM = h.money.indexOf(c[0]) >= 0;
          return '<td' + (isM ? ' class="pty-m"' : '') + '>' +
            esc(isM ? money(num(v)) : faN(String(v == null ? "" : v))) + '</td>';
        }).join("") + '</tr>';
      }).join("");
      var foot = h.money.length
        ? '<tr class="pty-tot">' + cols.map(function (c) {
            return '<td' + (h.money.indexOf(c[0]) >= 0 ? ' class="pty-m"' : '') + '>' +
              (h.money.indexOf(c[0]) >= 0 ? money(h.totals[c[0]]) : "") + '</td>';
          }).join("") + '</tr>'
        : "";
      return '<div class="pty-grp"><h4>' + esc(h.label) +
        ' <i>' + faN(String(h.rows.length)) + ' ردیف</i></h4>' +
        (h.note ? '<p class="pty-note">' + esc(h.note) + '</p>' : "") +
        '<div class="pty-tw"><table class="pty-t">' + thead + rows + foot + '</table></div></div>';
    }).join("");

    host.innerHTML = head + body;
  }

  function fillPicker() {
    var sel = document.getElementById("partyPick");
    if (!sel) return;
    var names = allNames();
    var cur = sel.value;
    /* برچسب روی خودِ select است و innerHTML آن را دست نمی‌زند؛ ولی
       اگر روزی این‌جا خودِ select بازساخته شد، باید با خودش بیاید. */
    if (!sel.getAttribute("aria-label")) sel.setAttribute("aria-label", "نامِ طرف‌حساب");
    sel.innerHTML = '<option value="">— انتخاب کنید —</option>' +
      names.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join("");
    if (cur && names.some(function (n) { return n === cur; })) sel.value = cur;
    var st = document.getElementById("partyCount");
    if (st) st.textContent = names.length
      ? faN(String(names.length)) + " نام در این کارتابل دیده می‌شود"
      : "هنوز نامی ثبت نشده.";
  }

  function open(name) {
    var box = document.getElementById("partyBox");
    if (!box) return;
    fillPicker();
    var sel = document.getElementById("partyPick");
    if (name && sel) sel.value = name;
    /* نامی که در فهرست نیست، نامِ select را خالی می‌کند — و نسخهٔ اول
       همان خالی را نشان می‌داد، یعنی «یک نام انتخاب کنید» به جای
       «از این نام چیزی نیست». پس خودِ نامِ خواسته‌شده ملاک است، نه
       آن‌چه select توانست قبول کند. */
    render(name || (sel ? sel.value : ""));
    try { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) { }
  }

  function wire() {
    var sel = document.getElementById("partyPick");
    if (sel && !sel.__wired) {
      sel.__wired = true;
      sel.addEventListener("change", function () { render(sel.value); });
    }
    var btn = document.getElementById("partyRefresh");
    if (btn && !btn.__wired) {
      btn.__wired = true;
      btn.addEventListener("click", function () { fillPicker(); render((sel || {}).value || ""); });
    }
  }

  window.PARTY_OPEN = open;
  window.PARTY_FILL = function () { wire(); fillPicker(); };

  document.addEventListener("DOMContentLoaded", function () {
    wire();
    /* فهرست وقتی پر می‌شود که داده رسیده باشد؛ زودتر از آن خالی است. */
    setTimeout(function () { wire(); fillPicker(); }, 2000);
  });
})();
