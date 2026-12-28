/* ---------- دکمهٔ منو روی گوشی ----------
   فقط زیرِ ۶۲۰ پیکسل دیده می‌شود؛ بقیهٔ جاها نوار همان نوارِ افقی
   است و این کد کاری نمی‌کند جز نگه داشتنِ منو در حالتِ باز. */
(function () {
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("topnav");
  if (!btn || !nav) return;

  function set(on) {
    nav.classList.toggle("open", on);
    btn.setAttribute("aria-expanded", on ? "true" : "false");
  }
  function close() { set(false); }

  btn.addEventListener("click", function () {
    set(!nav.classList.contains("open"));
  });
  /* با زدنِ یک بخش، منو باید برود کنار تا همان بخش دیده شود. */
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target) && !btn.contains(e.target)) close();
  });
  /* اگر صفحه پهن شد، منو نباید باز بماند: قاعدهٔ باز بودن فقط زیرِ
     ۶۲۰ پیکسل تعریف شده و بالاتر از آن یک فهرستِ عمودیِ سرگردان
     می‌شد. */
  if (window.matchMedia) {
    var mq = window.matchMedia("(min-width:621px)");
    var on = mq.addEventListener ? mq.addEventListener.bind(mq, "change") : null;
    if (on) on(function (e) { if (e.matches) close(); });
  }
})();
