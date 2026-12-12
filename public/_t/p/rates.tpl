/* ==================== قیمتِ بازار ====================
   طلا، سکه، ارز و اونس — همان نگاهی که آدم روز را با آن شروع می‌کند.

   دربارهٔ «آنلاین» بودنش، که مهم‌ترین تصمیمِ این بخش است:

   تا وقتی این بخش روی صفحه باز باشد و تبِ مرورگر هم دیده شود، هر یک
   دقیقه قیمت تازه می‌شود. بخش که بسته شد یا تب که رفت پشت، تایمر
   می‌ایستد — نه «کند می‌شود»، می‌ایستد. کارتابلی که همهٔ روز باز
   می‌ماند نباید همهٔ روز به بیرون درخواست بدهد.

   و سمتِ سرور هم کش دارد، پس اگر بیست کارتابل هم باز باشد، در هر
   دقیقه فقط یک درخواست از این سرور بیرون می‌رود.

   قیمت‌های ایرانی به تومان‌اند، نه ریال — منبع ریال می‌دهد و تبدیل
   سمتِ سرور انجام می‌شود. دو واحد روی یک صفحه، بدترین نوعِ اشتباه را
   می‌سازد. */
var RATES = (function () {
  "use strict";

  /* هر ۵ ثانیه — ولی فقط تا وقتی این بخش روی صفحه باز باشد و تبِ
     مرورگر هم دیده شود. بخش که بسته شد یا تب که رفت پشت، تایمر
     می‌ایستد؛ نه کند می‌شود، می‌ایستد. کارتابلی که همهٔ روز باز
     می‌ماند نباید همهٔ روز به بیرون درخواست بدهد. */
  var EVERY_MS = 5 * 1000;

  /* بعد از این مدت بی‌حرکتی، تایمر می‌خوابد.

     بی این، یک تبِ بازِ فراموش‌شده هر ساعت نزدیکِ هفتصد درخواست به یک
     میزبان می‌فرستاد — از آی‌پیِ سرورِ شما. «فقط وقتی بخش باز و تب
     دیده شود» جلوی تبِ پشتِ صفحه را می‌گیرد، ولی تبِ بازِ روی میزِ
     کسی که رفته ناهار، دقیقاً همان حالتِ رایج است.

     پس بعد از پنج دقیقه که نه ماوس تکان خورده، نه کلیدی خورده و نه
     اسکرولی شده، تایمر می‌ایستد و بخش می‌گوید «خوابید». اولین تکانِ
     کاربر بیدارش می‌کند و همان لحظه هم یک بار تازه می‌گیرد. */
  var IDLE_MS = 5 * 60 * 1000;

  var timer = null, busy = false, lastAt = 0, rows = [];
  var touched = Date.now(), napping = false;

  function $(id) { return document.getElementById(id); }

  /* خودبسنده: کارتابلِ فنی «escapeHtml» دارد و مالی «esc»، پس هیچ‌کدام
     را صدا نمی‌زنیم. یک بار همین باعث شد paint با ReferenceError
     بیفتد و — چون داخلِ try بود — پیامِ «اتصالِ اینترنتِ سرور را
     ببینید» بدهد، که هیچ ربطی به ماجرا نداشت. */
  function esc(t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function faN(n) {
    try { if (typeof fa === "function") return fa(n); } catch (e) { }
    return String(n).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }
  function on() {
    var v = $("view-rates");
    return !!v && !v.hidden && v.offsetParent !== null &&
           document.visibilityState === "visible";
  }

  /* عدد با جداکنندهٔ هزار و ارقامِ فارسی. اعشار فقط آن‌جا که معنی
     دارد (اونس و نقره و رمزارز)، نه روی قیمتِ سکه. */
  function money(v, dec) {
    if (v == null) return "—";
    var s = dec ? Number(v).toFixed(2) : String(Math.round(v));
    var parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return faN(parts.join("."));
  }

  function sign(n) { return n > 0 ? "+" : (n < 0 ? "−" : ""); }

  function icon(id) {
    return '<svg class="st-ic ic-' + id + '" aria-hidden="true"><use href="#i-' + id + '"></use></svg>';
  }

  var GICON = { "ارز": "money", "طلا": "star-on", "سکه": "pie", "رمزارز": "cloud" };

  function paint() {
    var box = $("ratesBody");
    if (!box) return;
    if (!rows.length) { box.innerHTML = ""; return; }

    /* ترتیبِ گروه‌ها ثابت است، نه به‌ترتیبِ رسیدنِ داده. وگرنه دو
       کارتابل می‌توانند یک داده را دو جور بچینند — و یک بار همین شد:
       یکی «ارز، طلا، سکه» داد و دیگری «ارز، سکه، طلا». */
    var ORDER = ["ارز", "طلا", "سکه", "رمزارز"];
    var seen = {};
    rows.forEach(function (r) { (seen[r.g] = seen[r.g] || []).push(r); });
    var groups = ORDER.filter(function (g) { return seen[g] && seen[g].length; });
    Object.keys(seen).forEach(function (g) {
      if (groups.indexOf(g) < 0) groups.push(g);   /* گروهِ تازه، تهِ فهرست */
    });

    box.innerHTML = groups.map(function (g) {
      return '<div class="rt-grp">' +
        '<div class="rt-gh">' + icon(GICON[g] || "file") + ' ' + esc(g) + '</div>' +
        '<div class="rt-list">' + seen[g].map(function (r) {
          var dec = r.unit === "دلار";
          var up = r.dir > 0, down = r.dir < 0;
          var cls = up ? "up" : (down ? "down" : "flat");
          var pct = (r.dp == null || !r.dp) ? "" :
            '<span class="rt-pct">' + sign(r.dir) + faN(Math.abs(r.dp).toFixed(2)) + '٪</span>';
          var chg = (r.d == null || !r.d) ? '<span class="rt-flat">بدون تغییر</span>' :
            '<span class="rt-chg">' + sign(r.dir) + money(Math.abs(r.d), dec) + '</span>';
          return '<div class="rt-row ' + cls + '">' +
            '<div class="rt-nm">' + esc(r.t) + '</div>' +
            '<div class="rt-pr">' + money(r.p, dec) +
              ' <span class="rt-u">' + esc(r.unit) + '</span></div>' +
            '<div class="rt-dl">' + chg + pct + '</div>' +
            '<div class="rt-hl" title="بیشترین و کمترینِ امروز">' +
              '<span>' + money(r.h, dec) + '</span><span>' + money(r.l, dec) + '</span></div>' +
            '</div>';
        }).join("") + '</div></div>';
    }).join("");
  }

  function stamp(note) {
    var el = $("ratesWhen");
    if (!el) return;
    if (!lastAt) { el.textContent = ""; return; }
    if (napping) {
      el.innerHTML = '<span class="rt-nap">خوابید — برای ادامه، صفحه را تکان بدهید</span>';
      return;
    }
    /* قیمتِ کهنه باید سنش را داد بزند، نه این‌که در گوشه پچ‌پچ کند.
       عددی که کهنه است و به‌نظر تازه می‌آید، از نبودنش بدتر است. */
    if (note) {
      el.innerHTML = '<span class="rt-old">' + esc(note) + '</span>';
      return;
    }
    var d = new Date(lastAt);
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    var ss = String(d.getSeconds()).padStart(2, "0");
    el.innerHTML = (note ? '<span class="rt-old">' + esc(note) + '</span> · ' : '') +
      'آخرین به‌روزرسانی ' + faN(hh + ":" + mm + ":" + ss);
  }

  function say(msg, bad) {
    var el = $("ratesMsg");
    if (!el) return;
    el.hidden = !msg;
    el.className = "rt-msg" + (bad ? " bad" : "");
    el.textContent = msg || "";
  }

  async function load(force) {
    if (busy) return;
    busy = true;
    var btn = $("ratesGo");
    if (btn) { btn.disabled = true; btn.classList.add("spin"); }
    try {
      /* apiCall خودش پاسخ را در {ok, status, data} می‌پیچد — یک بار
         سرِ یادآورها همین اشتباه شد و «data» فراموش شد. */
      var res = await apiCall("/rates" + (force ? "?force=1" : ""), { method: "GET" });
      var d = res && res.data;
      if (res && res.ok && d && d.rows && d.rows.length) {
        rows = d.rows; lastAt = d.at || Date.now();
        paint(); stamp(d.stale ? d.note : ""); say("");
      } else {
        say((d && d.error) || "قیمت‌ها گرفته نشد.", true);
      }
    } catch (e) {
      /* خطای کد و خطای شبکه را یکی نگوییم — یک بار همین گمراه کرد. */
      say("قیمت‌ها نیامد: " + ((e && e.message) || "خطای ناشناخته"), true);
      try { console.error("RATES", e); } catch (x) { }
    } finally {
      busy = false;
      if (btn) { btn.disabled = false; btn.classList.remove("spin"); }
    }
  }

  /* تایمر فقط وقتی هست که بخش دیده می‌شود. هر جای دیگری که باشی،
     هیچ درخواستی نمی‌رود. */
  function tick() {
    if (!on()) { stop(); return; }
    if (Date.now() - touched > IDLE_MS) { nap(); return; }
    load(false);
  }
  function start() {
    napping = false;
    if (timer) return;
    timer = setInterval(tick, EVERY_MS);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function nap() {
    stop();
    napping = true;
    stamp("");
  }
  /* هر نشانه‌ای از این‌که کسی پای صفحه است. اگر خواب بود، همین‌جا
     بیدار می‌شود و یک بار تازه می‌گیرد — پس کاربر هیچ‌وقت عددِ کهنه
     نمی‌بیند بی‌آن‌که بداند. */
  function poke() {
    touched = Date.now();
    if (napping && on()) { napping = false; load(false); start(); }
  }

  /* وقتی بخش باز می‌شود. صدا زدنش از جایی می‌آید که بخش‌ها عوض
     می‌شوند، پس اگر کاربر هرگز این بخش را باز نکند هیچ درخواستی هم
     بیرون نمی‌رود. */
  function open() {
    if (!$("ratesBody")) return;
    touched = Date.now();
    if (!rows.length || Date.now() - lastAt > EVERY_MS) load(false);
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && on()) { touched = Date.now(); load(false); start(); }
    else stop();
  });

  ["mousemove", "keydown", "wheel", "touchstart", "scroll"].forEach(function (ev) {
    document.addEventListener(ev, poke, { passive: true });
  });

  document.addEventListener("click", function (e) {
    poke();
    var b = e.target && e.target.closest && e.target.closest("#ratesGo");
    if (b) { e.preventDefault(); touched = Date.now(); load(true); }
  });

  /* «idle» فقط برای این است که خودِ آستانه سنجیده شود. بی آن، آزمون
     یا باید پنج دقیقه صبر کند یا nap() را مستقیم صدا بزند — که یعنی
     مکانیزم را می‌سنجد، نه شرطش را. بی‌آرگومان فقط می‌خواند. */
  function idle(ms) {
    if (typeof ms === 'number' && ms > 0) IDLE_MS = ms;
    return IDLE_MS;
  }

  return { open: open, stop: stop, load: load, nap: nap, poke: poke, idle: idle,
           asleep: function () { return napping; },
           rows: function () { return rows; } };
})();
