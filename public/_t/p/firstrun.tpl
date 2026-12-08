/* ==================== روزِ اول ====================
   کارتابلِ تازه، داشبوردی نشان می‌داد پر از «۰» و یک دوناتِ یکدستِ
   خاکستری. برنامه‌ای با این عمق، روزِ اولش خودش را فقیر نشان می‌داد —
   و بدتر: کاربر نمی‌دانست از کجا شروع کند. صفر وقتی هیچ ردیفی نیست،
   «صفر» نیست؛ «هنوز چیزی ننوشته‌ای» است. این دو چیزِ متفاوت‌اند و
   باید متفاوت نوشته شوند.

   دو ابزارِ کوچک این‌جاست و هر دو کارتابل از همین‌ها می‌خوانند:

   یک) کارتِ خالی — به‌جای «۰ تومان» یک خطِ تیره و یک جمله که می‌گوید
       چه چیزی هنوز نیست و از کجا می‌شود نوشتش.

   دو) نوارِ شروع — وقتی کلِ کارتابل خالی است، بالای کارت‌ها می‌نشیند
       و دو سه قدمِ مشخص می‌دهد. پر که شد، خودش می‌رود. */
var FIRSTRUN = (function () {
  "use strict";

  /* رفتن به یک بخش: همان دکمهٔ نوارِ کنار زده می‌شود، پس هر کاری که
     آن دکمه می‌کند (باز کردنِ گروه، نشان‌دار شدن، تاریخچه) همان‌طور
     می‌ماند و این‌جا تکرار نمی‌شود. */
  function go(view) {
    var b = document.querySelector('.navbtn[data-view="' + view + '"]');
    if (b) { b.click(); return true; }
    return false;
  }

  function icon(id) {
    return '<svg class="st-ic ic-' + String(id).replace(/^i-/, '') +
           '" aria-hidden="true"><use href="#' + id + '"></use></svg>';
  }

  var esc = function (t) {
    return String(t == null ? "" : t)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  /* کارتِ آماری که منبعش خالی است. شکلِ کارت همان شکلِ بقیه می‌ماند —
     فقط عدد جایش را به یک خطِ تیره می‌دهد و زیرنویس می‌شود راهِ ورود.
     اگر آن بخش در این کارتابل روشن نباشد، دکمه نمی‌آید و فقط جمله
     می‌ماند. */
  function card(opt) {
    var o = opt || {};
    var has = o.view && document.querySelector('.navbtn[data-view="' + o.view + '"]');
    var sub = has
      ? '<button type="button" class="fr-go" data-goview="' + esc(o.view) + '">' +
        esc(o.cta || "افزودن") + '</button>'
      : '<span class="fr-non">' + esc(o.empty || "هنوز چیزی ثبت نشده") + '</span>';
    return '<div class="stat plain is-empty">' +
      '<div class="stat-head"><span class="stat-ic">' + icon(o.icon || "i-file") + '</span>' +
      '<span class="stat-lbl">' + esc(o.label || "") + '</span></div>' +
      /* خطِ تیره داخلِ یک span می‌نشیند، نه روی خودِ خانهٔ عدد. وگرنه
         قلم و رنگِ «عدد» عوض می‌شد و کارتِ خالی از صفِ بقیه بیرون
         می‌زد — کارتابلِ مالی و فنی دیگر یک شکل نبودند. کارت باید
         همان کارت بماند؛ فقط حرفش فرق می‌کند. */
      '<div class="stat-val"><span class="fr-dash">—</span></div>' +
      '<div class="stat-sub fr-sub">' +
        (has ? esc(o.empty || "هنوز چیزی ثبت نشده") + ' <span class="fr-dot">·</span> ' : '') +
        sub + '</div>' +
      '</div>';
  }

  /* نوارِ شروع. steps = [{icon,title,note,view,cta}] — هر قدمی که
     بخشش در این کارتابل نباشد بی‌صدا کنار می‌رود، پس همین یک تابع
     برای هر شغلی کار می‌کند. */
  function strip(host, title, note, steps) {
    var el = typeof host === "string" ? document.getElementById(host) : host;
    if (!el) return false;
    var live = (steps || []).filter(function (s) {
      return !s.view || document.querySelector('.navbtn[data-view="' + s.view + '"]');
    });
    if (!live.length) { el.innerHTML = ""; el.hidden = true; return false; }
    el.hidden = false;
    el.innerHTML =
      '<div class="fr-box">' +
        '<div class="fr-top">' + icon("i-star") +
          '<div><div class="fr-ttl">' + esc(title) + '</div>' +
          '<div class="fr-note">' + esc(note) + '</div></div>' +
        '</div>' +
        '<div class="fr-steps">' +
          live.map(function (s, i) {
            return '<button type="button" class="fr-step" data-goview="' + esc(s.view) + '">' +
              '<span class="fr-n">' + faNum(i + 1) + '</span>' +
              '<span class="fr-sb"><span class="fr-st">' + esc(s.title) + '</span>' +
              '<span class="fr-sn">' + esc(s.note || "") + '</span></span>' +
              icon(s.icon || "i-file") + '</button>';
          }).join("") +
        '</div>' +
      '</div>';
    return true;
  }

  function hide(host) {
    var el = typeof host === "string" ? document.getElementById(host) : host;
    if (el) { el.innerHTML = ""; el.hidden = true; }
  }

  /* ارقامِ فارسی: اگر کارتابل تابعِ خودش را دارد همان، وگرنه ساده. */
  function faNum(n) {
    try { if (typeof fa === "function") return fa(n); } catch (e) { }
    return String(n).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }

  /* یک شنوندهٔ واگذارشده برای همهٔ دکمه‌ها، هر جای صفحه که باشند. */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-goview]");
    if (!b) return;
    e.preventDefault();
    go(b.getAttribute("data-goview"));
  });

  return { card: card, strip: strip, hide: hide, go: go };
})();
