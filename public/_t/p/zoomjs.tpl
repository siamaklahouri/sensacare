/* ---------- بزرگ‌نمای تصویرهای محصول ----------

   هر عکسی که کلاسِ «zoomable» بگیرد این‌جا سیم‌کشی می‌شود: نشانهٔ
   ذره‌بین رویش می‌نشیند، و با کلیک در خودِ صفحه بزرگ باز می‌شود.

   پیش از این عکس‌ها لینکِ فایلِ jpg بودند و در تبِ تازه باز می‌شدند.
   آن لینک‌ها سرِ جایشان می‌مانند — اگر جاوااسکریپت نیامد یا کسی
   وسط‌کلیک کرد، همان رفتارِ قبلی کار می‌کند. این‌جا فقط جلوِ کلیکِ
   عادی گرفته می‌شود. */
(function () {
  var lay = null, img = null, cap = null, lastFocus = null;

  function build() {
    lay = document.createElement("div");
    lay.className = "zoom-lay";
    lay.hidden = true;
    lay.setAttribute("role", "dialog");
    lay.setAttribute("aria-modal", "true");
    lay.setAttribute("aria-label", "تصویرِ بزرگ");
    lay.innerHTML =
      '<button type="button" class="zoom-x" aria-label="بستن">✕</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>';
    img = lay.querySelector("img");
    cap = lay.querySelector("figcaption");
    lay.querySelector(".zoom-x").addEventListener("click", close);
    /* کلیک روی زمینه می‌بندد، ولی کلیک روی خودِ عکس نه — وگرنه
       آدم موقعِ نگاه کردن ناخواسته می‌بنددش. */
    lay.addEventListener("click", function (e) {
      if (e.target === lay) close();
    });
    document.body.appendChild(lay);
  }

  function open(src, text, from) {
    if (!lay) build();
    lastFocus = from || null;
    img.src = src;
    img.alt = text || "";
    cap.textContent = text || "";
    cap.hidden = !text;
    lay.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { lay.classList.add("on"); });
    lay.querySelector(".zoom-x").focus();
  }

  function close() {
    if (!lay || lay.hidden) return;
    lay.classList.remove("on");
    document.body.style.overflow = "";
    setTimeout(function () {
      lay.hidden = true;
      img.src = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, 200);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });

  var SIGN =
    '<span class="zoom-sign">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path>' +
    '<path d="M11 8.5v5M8.5 11h5"></path></svg>بزرگ‌تر ببین</span>';

  function wire() {
    var seen = document.querySelectorAll("[data-zoom]");
    for (var i = 0; i < seen.length; i++) {
      (function (host) {
        if (host.dataset.zoomOn) return;
        host.dataset.zoomOn = "1";
        host.classList.add("zoomable");
        var pic = host.querySelector("img") || host;
        /* متنِ زیرِ عکس اگر هست، همان توضیحِ بزرگ‌نما می‌شود. */
        var fig = host.closest("figure");
        var fc = fig && fig.querySelector("figcaption");
        var text = (fc && fc.textContent.trim()) || pic.getAttribute("alt") || "";
        host.insertAdjacentHTML("beforeend", SIGN);
        host.addEventListener("click", function (e) {
          /* وسط‌کلیک، Ctrl و Cmd دستِ خودِ مرورگر می‌ماند. */
          if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          open(host.dataset.zoom || pic.currentSrc || pic.src, text, host);
        });
        if (host.tagName !== "A") {
          host.tabIndex = 0;
          host.setAttribute("role", "button");
          host.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              open(host.dataset.zoom || pic.currentSrc || pic.src, text, host);
            }
          });
        }
      })(seen[i]);
    }
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
