/* ==================== وصل‌کردنِ خبرها به پیام‌رسان ====================

   کارتابل تا امروز هرچه می‌دانست در خودش نگه می‌داشت: زنگولهٔ کنارِ
   ساعت کارِ عقب‌افتاده و جلسهٔ امروز را می‌دید، ولی تا کسی صفحه را باز
   نکند هیچ‌کدام به او نمی‌رسید.

   این پنجره آن را وصل می‌کند. سه تصمیم:

   یک) شناسهٔ گفتگو از کاربر پرسیده نمی‌شود. کسی که بداند آن عدد کجاست
   اصلاً به این پنجره نیاز ندارد. دکمه ربات را با یک کدِ یک‌بارمصرف باز
   می‌کند و خودِ ربات می‌گوید این گفتگو مالِ کیست.

   دو) پیش از باز شدنِ ربات، صریح نوشته می‌شود که با زدنِ دکمه یک پیام
   به ربات می‌رود. کاربری که ناگهان خودش را در تلگرام ببیند، برمی‌گردد.

   سه) فقط یک بار می‌آید و از همان اول «بعداً» دارد. «دیده شد» در خودِ
   state می‌نشیند، پس از دستگاهِ دوم دوباره شروع نمی‌شود. دکمه‌اش در
   تنظیمات هم هست — کسی که ردش کرده و بعد پشیمان شده نباید دنبالِ پاک
   کردنِ کوکی بگردد. */
(function () {
  "use strict";

  var box = null, poll = 0, pollEnd = 0;

  function esc(s) {
    try { return escapeHtml(String(s == null ? "" : s)); }
    catch (e) { return String(s == null ? "" : s).replace(/[&<>"]/g, ""); }
  }
  function st() { try { return state; } catch (e) { return null; } }
  /* نسخهٔ پشتیبانِ آفلاین یک فایلِ HTML روی دیسک است و سروری ندارد؛
     همین درخواست آن‌جا به «file:///api/…» می‌رفت و یک خطای بی‌دلیل
     در کنسول می‌گذاشت. همان کاری که پورت‌چکر هم می‌کند. */
  function api(path, opts) {
    if (location.protocol === "file:") return Promise.resolve({ ok: false, d: {} });
    return fetch(KARTABL_API + path,
      Object.assign({ credentials: "same-origin" }, opts || {}))
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d || {} }; }); })
      .catch(function () { return { ok: false, d: {} }; });
  }
  function markSeen() {
    var s = st();
    if (!s) return;
    try {
      s.digestAsked = true;
      scheduleSave();
      if (window.Cloud && Cloud.pushNow) Cloud.pushNow();
    } catch (e) { }
  }

  /* ---------- پنجره ---------- */
  function close() {
    if (poll) { clearInterval(poll); poll = 0; }
    if (box) { box.hidden = true; }
    /* پنجره که رفت، نوار جایش را می‌گیرد — و اگر همان‌جا وصل شده
       باشد، نوار خودش ناپدید می‌شود. */
    renderBar();
  }

  function build() {
    box = document.createElement("div");
    box.className = "dlbox";
    box.hidden = true;
    box.innerHTML =
      '<div class="dl-scrim"></div>' +
      '<div class="dl-pop" role="dialog" aria-modal="true" aria-labelledby="dlTitle">' +
        '<svg class="st-ic ic-bell dl-top" aria-hidden="true"><use href="#i-bell"></use></svg>' +
        '<h4 id="dlTitle">خبرِ کارها را در پیام‌رسان بگیرید</h4>' +
        '<p class="dl-body">هر روز صبح، کارهای همان روز، جلسه‌ها و کارهای عقب‌افتاده ' +
          'برایتان فرستاده می‌شود — بی‌آنکه لازم باشد کارتابل را باز کنید.</p>' +
        '<p class="dl-note">با زدنِ دکمه، <b>پیام‌رسان باز می‌شود و یک پیام به ربات ' +
          'می‌فرستید</b>؛ از روی همان پیام است که ربات می‌فهمد این گفتگو مالِ شماست. ' +
          'همین و بس — نه شماره‌ای لازم است نه کدی.</p>' +
        '<div class="dl-btns"></div>' +
        '<p class="dl-state" hidden></p>' +
        '<div class="dl-f">' +
          '<button type="button" class="dl-skip">بعداً</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    box.querySelector(".dl-scrim").onclick = function () { markSeen(); close(); };
    box.querySelector(".dl-skip").onclick = function () { markSeen(); close(); };
  }

  function say(text, kind) {
    if (!box) return;
    var el = box.querySelector(".dl-state");
    el.hidden = !text;
    el.textContent = text || "";
    el.className = "dl-state" + (kind ? " dl-" + kind : "");
  }

  /* ---------- باز کردنِ ربات ----------
     لینک در زبانهٔ تازه باز می‌شود، نه با location: اگر کاربر در ربات
     منصرف شود باید کارتابلش همان‌جا سرِ جایش باشد. */
  async function connect(kind, label) {
    say("یک لحظه…", "wait");
    var r = await api("/digest/link", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    if (!r.ok || !r.d.links || !r.d.links[kind]) {
      say(r.d.error || "فعلاً نشد. کمی بعد دوباره بزنید.", "bad");
      return;
    }
    window.open(r.d.links[kind], "_blank", "noopener");
    say("در " + label + " دکمهٔ «شروع» را بزنید. همین‌جا منتظر می‌مانم…", "wait");
    markSeen();
    watch();
  }

  /* صفحه نمی‌داند کِی کاربر در ربات دکمه را زد، پس می‌پرسد — ولی نه
     برای همیشه: دو دقیقه، هر سه ثانیه. کسی که منصرف شده نباید تا شب
     هر سه ثانیه یک درخواست بفرستد. */
  function watch() {
    if (poll) clearInterval(poll);
    pollEnd = Date.now() + 120000;
    poll = setInterval(async function () {
      if (Date.now() > pollEnd) {
        clearInterval(poll); poll = 0;
        say("هنوز خبری نشد. هر وقت در ربات «شروع» را زدید وصل می‌شود.", "");
        return;
      }
      var r = await api("/digest/link");
      if (r.ok && r.d.chats && r.d.chats.length) {
        clearInterval(poll); poll = 0;
        say("وصل شد ✅ از فردا صبح خلاصه برایتان می‌آید.", "good");
        render();
        renderBar();        /* نوار دیگر حرفی ندارد، پس می‌رود */
        setTimeout(close, 2200);
      }
    }, 3000);
  }

  /* یک جا برای نامِ پیام‌رسان‌ها: هم پنجرهٔ بارِ اول و هم ردیفِ
     تنظیمات از همین می‌خوانند. */
  var KINDS = [["telegram", "تلگرام"], ["bale", "بله"]];
  var NAMES = { telegram: "تلگرام", bale: "بله" };

  /* ---------- دکمه‌های پیام‌رسان ---------- */
  async function fillButtons() {
    var wrap = box.querySelector(".dl-btns");
    wrap.innerHTML = '<span class="dl-wait">…</span>';
    var r = await api("/digest/link");
    var bots = (r.d && r.d.bots) || {};
    var names = NAMES;
    var html = "";
    KINDS.forEach(function (kk) {
      var k = kk[0];
      if (!bots[k]) return;
      html += '<button type="button" class="dl-go" data-k="' + k + '">' +
        esc(names[k]) + '</button>';
    });
    wrap.innerHTML = html || '<span class="dl-wait">' +
      esc((r.d && r.d.error) || "هنوز رباتی تنظیم نشده.") + '</span>';
    wrap.querySelectorAll(".dl-go").forEach(function (b) {
      b.onclick = function () { connect(b.dataset.k, names[b.dataset.k]); };
    });
  }

  /* ---------- وضعیت در تنظیمات ---------- */
  function render() {
    var host = document.getElementById("digestRow");
    if (!host) return;
    /* نسخهٔ HTMLِ آفلاین سروری ندارد، پس api() همیشه ناموفق برمی‌گردد
       و ردیف می‌گفت «هنوز رباتی تنظیم نشده» — که حرفِ غلطی است و
       آدم را به اشتباه می‌اندازد. همان قاعدهٔ همیشگیِ این مخزن. */
    if (location.protocol === "file:") {
      host.innerHTML = '<span class="dl-off">این یک نسخهٔ آفلاین است؛ ' +
        'وصل‌کردن از خودِ کارتابل انجام می‌شود.</span>';
      return;
    }
    host.innerHTML = '<span class="dl-wait">…</span>';
    api("/digest/link").then(function (r) {
      var chats = (r.d && r.d.chats) || [];
      var bots = (r.d && r.d.bots) || {};
      var has = function (k) {
        return chats.some(function (c) { return (c.kind || "telegram") === k; });
      };

      /* نسخهٔ اول فقط وقتی دکمهٔ وصل‌کردن را نشان می‌داد که *هیچ*
         گفتگویی وصل نباشد. یعنی کسی که تلگرام را وصل کرده بود و
         بعد بله را هم می‌خواست، هیچ راهی نداشت: چیپِ «تلگرام وصل
         است» می‌آمد و دکمه‌ای در کار نبود.

         حالا هر پیام‌رسان ردیفِ خودش را دارد — وصل‌شده با دکمهٔ قطع،
         وصل‌نشده با دکمهٔ وصل‌کردن. */
      var rows = KINDS.filter(function (k) { return bots[k[0]]; }).map(function (k) {
        var kind = k[0], label = k[1];
        if (has(kind)) {
          var c = chats.filter(function (x) { return (x.kind || "telegram") === kind; })[0];
          return '<span class="dl-chip">' + esc(label) +
            ' وصل است<button type="button" class="dl-x" data-c="' + esc(c.chat) +
            '" title="قطعِ ' + esc(label) + '">✕</button></span>';
        }
        return '<button type="button" class="btn btn-brass dl-go" data-k="' + kind +
          '" data-l="' + esc(label) + '">وصل‌کردن به ' + esc(label) + '</button>';
      });

      if (!rows.length) {
        host.innerHTML = '<span class="dl-off">هنوز رباتی برای سایت تنظیم نشده.</span>';
        return;
      }

      host.innerHTML = rows.join("") + ((r.d && r.d.off)
        ? '<span class="dl-off">ولی مدیر خلاصهٔ این کارتابل را خاموش کرده، ' +
          'پس فعلاً پیامی نمی‌آید.</span>' : "");

      host.querySelectorAll(".dl-x").forEach(function (x) {
        x.onclick = async function () {
          x.disabled = true;
          await api("/digest/link?chat=" + encodeURIComponent(x.dataset.c), { method: "DELETE" });
          render();
          renderBar();      /* آخرین گفتگو که رفت، نوار باید برگردد */
        };
      });
      /* همان راهِ پنجرهٔ بارِ اول، بی‌آنکه پنجره باز شود: کسی که
         عمداً آمده سراغِ تنظیمات، توضیحِ دوباره نمی‌خواهد. */
      host.querySelectorAll(".dl-go").forEach(function (g) {
        g.onclick = function () { connect(g.dataset.k, g.dataset.l); };
      });
    });
  }

/* ---------- نوارِ ماندگارِ «وصل نیست» ----------

   این از یک شکستِ واقعی درآمد. خلاصهٔ صبحگاهی ماه‌ها پیش ساخته شد و
   درست کار می‌کرد، ولی botcheck نشان داد «گفتگوهای ثبت‌شده: هیچ» —
   یعنی در تمامِ آن مدت به هیچ‌کس نرسیده بود.

   علت در کد پیدا بود: کاربر فقط دو جا می‌توانست این را ببیند. یکی
   پنجرهٔ maybeAsk که با digestAsked بسته می‌شود و دیگر هیچ‌وقت
   برنمی‌گردد، و یکی #digestRow که داخلِ تنظیمات است و کسی سراغش
   نمی‌رود. پس هرکس آن پنجره را یک بار بست، تمام.

   این نوار آن را برعکس می‌کند: تا وصل‌نشدن سرِ جایش می‌ماند و دکمهٔ
   بستن ندارد. همین که وصل شد، خودش ناپدید می‌شود — نه با تیکِ
   «دیدم»، بلکه چون دیگر چیزی برای گفتن نیست.

   سه چیزی که نوار را پنهان نگه می‌دارد، و هر سه لازم‌اند:
     • نسخهٔ آفلاین (file:) — آن‌جا سروری نیست که وصل شود
     • رباتی برای سایت تنظیم نشده — کاربر کاری نمی‌تواند بکند
     • از قبل وصل است */
  function renderBar() {
    var bar = document.getElementById("digestBar");
    if (!bar) return;
    if (location.protocol === "file:") { bar.hidden = true; return; }
    /* تا پنجرهٔ بارِ اول باز است، نوار نمی‌آید: دو بار یک حرف، و
       پشتِ سرِ هم، فقط شلوغی است. close() دوباره صدایش می‌زند. */
    if (box && !box.hidden) { bar.hidden = true; return; }
    api("/digest/link").then(function (r) {
      var d = (r && r.d) || {};
      var chats = d.chats || [], bots = d.bots || {};
      if (!r || !r.ok || !Object.keys(bots).length || chats.length) {
        bar.hidden = true;
        return;
      }
      /* بینِ درخواست و جوابش ممکن است پنجره باز شده باشد. */
      if (box && !box.hidden) { bar.hidden = true; return; }
      var names = KINDS.filter(function (k) { return bots[k[0]]; });
      bar.innerHTML =
        '<span class="dl-bar-t"><b>خلاصهٔ صبحگاهی وصل نیست.</b> ' +
        'کارهای امروز، جلسه‌ها و کارهای عقب‌افتاده می‌توانند هر صبح ' +
        'در ' + names.map(function (k) { return esc(k[1]); }).join(' یا ') +
        ' برایتان بیاید.</span>' +
        names.map(function (k) {
          return '<button type="button" class="btn btn-brass btn-sm dl-bar-go" data-k="' +
            k[0] + '" data-l="' + esc(k[1]) + '">وصل‌کردن به ' + esc(k[1]) + '</button>';
        }).join("");
      bar.hidden = false;
      bar.querySelectorAll(".dl-bar-go").forEach(function (g) {
        g.onclick = function () { connect(g.dataset.k, g.dataset.l); };
      });
    });
  }

  function open_() {
    if (!box) build();
    box.hidden = false;
    /* نوار ۱۲۰۰ میلی‌ثانیه‌ای زودتر از این پنجره می‌آید، پس شرطِ
       داخلِ renderBar به‌تنهایی کافی نیست: آن موقع هنوز box ساخته
       نشده بود. این‌جا صریح پنهانش می‌کنیم. */
    var bar = document.getElementById("digestBar");
    if (bar) bar.hidden = true;
    say("", "");
    fillButtons();
  }

  /* ---------- اولین ورود ----------
     شرطش «تازه‌بودنِ کارتابل» نیست، «نپرسیده‌بودن» است: کسی که ماه‌هاست
     کار می‌کند هم یک بار باید این را ببیند. */
  function maybeAsk() {
    var s = st();
    if (!s || s.digestAsked) return;
    if (location.protocol === "file:") return;
    api("/digest/link").then(function (r) {
      var d = (r.d) || {};
      if (!r.ok) return;
      if ((d.chats || []).length) { markSeen(); return; }   /* از قبل وصل است */
      if (!d.bots || !Object.keys(d.bots).length) return;   /* رباتی نیست که وصل شود */
      open_();
    });
  }

  /* ---------- چه چیزهایی در پیام باشد ----------
     در خودِ state می‌نشیند، نه در مرورگر: کسی که روی لپ‌تاپ انتخاب
     کرده نباید روی گوشی دوباره انتخاب کند. و سرور هم همین را
     می‌خواند (pickOf در src/kartabl-digest.js)، پس دو طرف یک چیز
     را می‌بینند و «چرا این در پیام نیامد؟» جوابِ روشن دارد. */
  var PICKS = [
    ["late",  "کارهای عقب‌افتاده"],
    ["today", "کارهای امروزِ چک‌لیست"],
    ["daily", "برنامهٔ روزانه و جلسهٔ امروز"],
    ["cal",   "مناسبتِ تقویم"],
    ["star",  "یادآوری‌های ستاره‌دار"],
    ["fin",   "فاکتور، بدهی و چکِ سررسیدگذشته"],
    ["it",    "سرورها: ری‌استور و بکاپِ عقب‌افتاده"]
  ];

  function picks() {
    var s = st();
    if (!s) return {};
    if (!s.digestPick || typeof s.digestPick !== "object") s.digestPick = {};
    return s.digestPick;
  }

  /* نشان دادنِ «سرورها» در کارتابلِ مالی فقط گیج‌کننده است.
     نوعِ کارتابل در صفحه متغیرِ خودش را ندارد، پس هر صفحه خودش
     می‌گویدش (DIGEST_KIND) — همان الگوی PARTY_SOURCES. */
  function mine(key) {
    if (key !== "fin" && key !== "it") return true;
    var k = String(window.DIGEST_KIND || "");
    /* صفحه‌ای که نگفته چه نوعی است، هر دو را نشان می‌دهد: کمتر
       نشان‌دادن یعنی کاربر گزینه‌ای را که دارد پیدا نکند. */
    return !k || k === key;
  }

  function renderPicks() {
    var host = document.getElementById("digestPicks");
    if (!host) return;
    var p = picks();
    host.innerHTML = PICKS.filter(function (x) { return mine(x[0]); }).map(function (x) {
      return '<label class="dl-pk"><input type="checkbox" data-dpick="' + x[0] + '"' +
        (p[x[0]] !== false ? " checked" : "") + '><span>' + esc(x[1]) + '</span></label>';
    }).join("");
    host.querySelectorAll("[data-dpick]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        picks()[cb.getAttribute("data-dpick")] = cb.checked;
        try { scheduleSave(); } catch (e) { }
        try { if (window.Cloud && Cloud.pushNow) Cloud.pushNow(); } catch (e) { }
      });
    });
  }

  /* ---------- تأیید دو مرحله‌ای ----------
     این‌جا و نه جای دیگر، چون همان گفتگویی که خلاصه را می‌گیرد کدِ
     ورود را هم می‌گیرد؛ گذاشتنشان دور از هم یعنی آدم یکی را روشن
     می‌کند و نمی‌فهمد چرا آن یکی کار نمی‌کند. */
  function renderTfa() {
    var host = document.getElementById("tfaRow");
    if (!host) return;
    if (location.protocol === "file:") {
      host.innerHTML = '<span class="dl-off">در نسخهٔ آفلاین تنظیم نمی‌شود.</span>';
      return;
    }
    host.innerHTML = '<span class="dl-wait">…</span>';
    return api("/tfa").then(function (r) {
      var d = (r.d) || {};
      if (!r.ok) { host.innerHTML = '<span class="dl-off">فعلاً در دسترس نیست.</span>'; return; }
      if (!d.on && !d.can) {
        host.innerHTML = '<span class="dl-off">اول بله را وصل کنید؛ کدِ ورود از ' +
          'همان‌جا می‌آید. (تلگرام برای این یکی به‌کار نمی‌رود: قطع و وصل ' +
          'می‌شود و کدِ ورودی که نرسد یعنی پشتِ در ماندن.)</span>';
        return;
      }
      host.innerHTML =
        '<label class="dl-pk"><input type="checkbox" id="tfaOn"' + (d.on ? ' checked' : '') +
        '><span>بعد از رمز، یک کدِ شش‌رقمی در بله بفرست</span></label>' +
        '<span class="dl-off" id="tfaSay"></span>';
      var box = document.getElementById("tfaOn");
      var say = document.getElementById("tfaSay");
      box.onchange = async function () {
        var want = box.checked;
        box.disabled = true;
        say.textContent = want ? "یک پیامِ آزمایشی می‌فرستم…" : "…";
        var r2 = await api("/tfa", { method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ on: want }) });
        box.disabled = false;
        if (!r2.ok) {
          box.checked = !want;
          say.textContent = (r2.d && r2.d.error) || "نشد.";
          return;
        }
        box.checked = !!r2.d.on;
        say.textContent = r2.d.on
          ? "روشن شد — پیامِ آزمایشی رسید."
          : "خاموش شد؛ از این به بعد فقط رمز.";
      };
    });
  }

  /* ---------- یک بار یادآوری ----------
     همان قاعدهٔ پنجرهٔ بالا، برای ورود دو مرحله‌ای: کسی که تنظیمات را
     باز نکند هیچ‌وقت نمی‌فهمد چنین چیزی هست.

     سه شرط دارد و هر سه لازم‌اند:

     • بله باید از قبل وصل باشد. پیشنهادِ چیزی که همان لحظه نمی‌شود
       انجامش داد، فقط یک پنجرهٔ اضافه است.
     • پنجرهٔ وصل‌کردن نباید باز باشد. دو پنجره روی هم، آدم را از هر
       دو فراری می‌دهد — و آن یکی مقدمهٔ این یکی است.
     • یک بار. «دیده شد» در خودِ state می‌نشیند، نه در کوکی، پس از
       دستگاهِ دوم دوباره شروع نمی‌شود.

     و دکمه‌اش مستقیم روشن می‌کند، نه «برو به تنظیمات»: فرستادنِ آدم
     به جای دیگر یعنی نصفشان نمی‌روند. اگر پیامِ آزمایشی نرسد، همان‌جا
     می‌گوید و روشن هم نمی‌شود. */
  var tbox = null;

  function tfaSeen() {
    var s = st();
    if (!s) return;
    try {
      s.tfaAsked = true;
      scheduleSave();
      if (window.Cloud && Cloud.pushNow) Cloud.pushNow();
    } catch (e) { }
  }

  function tfaBuild() {
    tbox = document.createElement("div");
    tbox.className = "dlbox";
    tbox.hidden = true;
    tbox.innerHTML =
      '<div class="dl-scrim"></div>' +
      '<div class="dl-pop" role="dialog" aria-modal="true" aria-labelledby="tfTitle">' +
        '<svg class="st-ic ic-lock dl-top" aria-hidden="true"><use href="#i-lock"></use></svg>' +
        '<h4 id="tfTitle">می‌خواهید ورود را دو مرحله‌ای کنید؟</h4>' +
        '<p class="dl-body">حالا که بله وصل است، می‌توانید کاری کنید که ' +
          'رمزِ درست به‌تنهایی برای ورود کافی نباشد: بعد از رمز، یک کدِ ' +
          'شش‌رقمی در بله می‌آید که پنج دقیقه اعتبار دارد.</p>' +
        '<p class="dl-note">یعنی کسی که رمزتان را بداند ولی بلهٔ شما را ' +
          'نداشته باشد، وارد نمی‌شود. <b>اول یک پیامِ آزمایشی می‌فرستم</b>؛ ' +
          'اگر نرسد روشن نمی‌شود، پس پشتِ در نمی‌مانید. هر وقت خواستید از ' +
          'تنظیمات خاموشش کنید.</p>' +
        '<div class="dl-btns">' +
          '<button type="button" class="dl-go" id="tfGo">روشن کن</button>' +
        '</div>' +
        '<p class="dl-state" hidden id="tfSay"></p>' +
        '<div class="dl-f">' +
          '<button type="button" class="dl-skip">بعداً</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(tbox);
    var shut = function () { tfaSeen(); tbox.hidden = true; };
    tbox.querySelector(".dl-scrim").onclick = shut;
    tbox.querySelector(".dl-skip").onclick = shut;
    document.getElementById("tfGo").onclick = async function () {
      var b = document.getElementById("tfGo");
      var sy = document.getElementById("tfSay");
      b.disabled = true;
      sy.hidden = false;
      sy.textContent = "یک پیامِ آزمایشی می‌فرستم…";
      var r = await api("/tfa", { method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ on: true }) });
      if (!r.ok || !r.d.on) {
        b.disabled = false;
        sy.textContent = (r.d && r.d.error) || "نشد. بعداً از تنظیمات امتحان کنید.";
        return;
      }
      sy.textContent = "روشن شد — پیامِ آزمایشی رسید.";
      tfaSeen();
      try { renderTfa(); } catch (e) { }
      setTimeout(function () { tbox.hidden = true; }, 1800);
    };
  }

  function maybeAskTfa() {
    var s = st();
    if (!s || s.tfaAsked) return;
    if (location.protocol === "file:") return;
    if (box && !box.hidden) return;        /* پنجرهٔ وصل‌کردن باز است */
    api("/tfa").then(function (r) {
      var d = (r.d) || {};
      if (!r.ok || d.on || !d.can) return; /* روشن است، یا بله وصل نیست */
      if (box && !box.hidden) return;      /* در همین فاصله باز شد */
      if (!tbox) tfaBuild();
      tbox.hidden = false;
    });
  }

  window.DIGEST_TFA_ASK = maybeAskTfa;
  window.DIGEST_TFA_RENDER = renderTfa;
  window.DIGEST_PICKS_RENDER = renderPicks;
  window.DIGEST_LINK_OPEN = open_;
  window.DIGEST_LINK_RENDER = function () { render(); renderPicks(); renderTfa(); };
  window.DIGEST_BAR_RENDER = renderBar;

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(maybeAsk, 2500); setTimeout(maybeAskTfa, 4200);
    });
  else setTimeout(maybeAsk, 2500);
  /* بعد از آن یکی، نه هم‌زمان: اگر بله همین حالا وصل شده باشد،
     این پنجره در همان نشست می‌آید و لازم نیست تا دفعهٔ بعد صبر کند. */
  setTimeout(maybeAskTfa, 4200);
  /* تیک‌ها از state می‌آیند و state کمی بعد از بارگذاری می‌رسد.

     ردیفِ دکمه‌ها هم همین‌جا ساخته می‌شود، و این یک اشکالِ واقعی بود:
     DIGEST_LINK_RENDER تعریف شده بود ولی هیچ‌جا صدا زده نمی‌شد، پس
     #digestRow در تنظیمات برای همیشه خالی می‌ماند — نه دکمه‌ای، نه
     پیامی، فقط یک شکافِ سفید. تیک‌ها می‌آمدند (تایمرِ خودشان را
     داشتند) و همین گمراه‌کننده بود. */
  setTimeout(function () { render(); renderPicks(); renderTfa(); }, 2600);
  /* نوار زودتر از بقیه می‌آید: تنها چیزی است که خارج از تنظیمات دیده
     می‌شود، و اگر دیر بیاید صفحه یک بار بی‌آن کشیده می‌شود و بعد
     می‌پرد. ۱۲۰۰ میلی‌ثانیه کافی است تا نشستِ کاربر برقرار شده
     باشد. */
  setTimeout(renderBar, 1200);
})();
