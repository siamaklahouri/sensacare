/* ==================== دسترسیِ فقط‌خواندنی ====================

   کارتابل یک رمزِ دوم دارد که فقط می‌خوانَد. این پاره همان را در
   صفحه هم نشان می‌دهد.

   دو نکته که باید روشن بماند:

   یک) قفلِ واقعی این‌جا نیست، روی سرور است (RO_POST_OK در
   src/kartabl.js). هرچه این‌جا می‌شود ادب است: چیزی که کار نمی‌کند
   نباید جلوی چشم باشد. اگر کسی همین صفحه را دور بزند، سرور
   «۴۰۳» می‌دهد.

   دو) ذخیره هم بسته می‌شود. بی این، کاربر می‌توانست در یک خانه تایپ
   کند، صفحه مدام تلاش کند بالا بفرستد و مدام ۴۰۳ بگیرد — یعنی یک
   نوارِ خطای همیشگی برای کاری که از اول اجازه‌اش نبوده. */
(function () {
  "use strict";

  var on = false;

  function banner() {
    if (document.getElementById("roBar")) return;
    var d = document.createElement("div");
    d.id = "roBar";
    d.className = "ro-bar";
    d.innerHTML =
      '<svg class="st-ic ic-eye" aria-hidden="true"><use href="#i-eye"></use></svg>' +
      '<span>این کارتابل برای شما <b>فقط‌خواندنی</b> است: همه‌چیز را می‌بینید، ' +
      'ولی چیزی ذخیره نمی‌شود.</span>';
    var host = document.querySelector(".topbar") || document.body;
    if (host === document.body) document.body.insertBefore(d, document.body.firstChild);
    else host.insertAdjacentElement("afterend", d);
  }

  /* ذخیره‌ها بی‌صدا دور ریخته می‌شوند، نه با خطا: کاربرِ خواننده کارِ
     اشتباهی نکرده که پیامِ قرمز بگیرد. */
  function muteSaves() {
    try {
      if (typeof window.scheduleSave === "function") window.scheduleSave = function () { };
      if (window.Cloud) {
        if (typeof Cloud.pushNow === "function") Cloud.pushNow = function () { return Promise.resolve(); };
        if (typeof Cloud.push === "function") Cloud.push = function () { return Promise.resolve(); };
      }
    } catch (e) { }
  }

  function apply() {
    if (on) return;
    on = true;
    document.documentElement.setAttribute("data-ro", "1");
    banner();
    muteSaves();
  }

  window.KARTABL_RO_APPLY = apply;

  /* نشانه از /me یا از جوابِ ورود می‌آید؛ هر کدام زودتر رسید. */
  function check() { if (window.KARTABL_RO) apply(); }
  check();
  document.addEventListener("DOMContentLoaded", check);
  /* چند بارِ اول هم نگاه می‌کنیم: جوابِ /me ممکن است دیرتر از
     DOMContentLoaded برسد. */
  var n = 0;
  var tick = setInterval(function () {
    check();
    if (on || ++n > 20) clearInterval(tick);
  }, 300);
})();
