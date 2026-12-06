/* ==================== نشانهٔ «این جدول افقی می‌لغزد» ====================
   جدولِ وی‌پی‌ان دوازده ستون دارد و در هیچ نمایشگری یک‌جا جا نمی‌شود،
   پس ستونِ آخر از لبه بیرون می‌ماند. تا اینجا درست بود و اسکرول هم
   کار می‌کرد — ولی هیچ نشانه‌ای نبود که چیزی آن‌طرف هست، و کاربر
   خیال می‌کرد ستون حذف شده.

   حالا هر «.tbl-wrap» که پهن‌تر از قابش باشد، روی لبه‌ای که محتوا
   ادامه دارد یک سایهٔ نرم می‌گیرد؛ به انتها که رسید، سایه می‌رود.
   یک شنوندهٔ گرفتن (capture) برای همهٔ جدول‌ها بس است. */
(function () {
  var EPS = 2;

  /* سایه باید روی لبهٔ قاب بایستد و با محتوا نلغزد. عنصرِ شبه‌ایِ
     خودِ قاب این کار را نمی‌کند: داخلِ ناحیهٔ لغزان جا می‌گیرد و با
     آن می‌رود، و سربرگِ جدول هم رویش می‌افتد. پس یک پوستهٔ نازک
     بیرونِ قاب می‌گذاریم و سایه را به آن می‌دهیم. یک‌بار ساخته
     می‌شود و همان‌جا می‌ماند. */
  function host(w) {
    var p = w.parentElement;
    if (!p) return null;
    if (p.classList.contains('sx-host')) return p;
    var h = document.createElement('div');
    h.className = 'sx-host';
    p.insertBefore(h, w);
    h.appendChild(w);
    return h;
  }

  function mark(w) {
    try {
      var h = host(w);
      if (!h) return;
      var over = w.scrollWidth - w.clientWidth;
      if (over <= EPS) { h.classList.remove('sx-s', 'sx-e'); return; }
      /* در صفحهٔ راست‌به‌چپ scrollLeft منفی می‌شود؛ قدرِ مطلقش
         همان «چقدر لغزیده‌ایم». */
      var x = Math.abs(w.scrollLeft);
      h.classList.toggle('sx-s', x > EPS);
      h.classList.toggle('sx-e', x < over - EPS);
    } catch (e) {}
  }

  function all() {
    var l = document.querySelectorAll('.tbl-wrap');
    for (var i = 0; i < l.length; i++) mark(l[i]);
  }

  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('tbl-wrap')) mark(t);
  }, true);

  window.addEventListener('resize', all);
  /* بعد از هر رندرِ جدول، اندازه عوض می‌شود بی‌آنکه رویدادی بیاید. */
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function (es) {
      for (var i = 0; i < es.length; i++) mark(es[i].target);
    });
    var seen = new WeakSet();
    setInterval(function () {
      var l = document.querySelectorAll('.tbl-wrap');
      for (var i = 0; i < l.length; i++) {
        if (seen.has(l[i])) continue;
        seen.add(l[i]); ro.observe(l[i]); ro.observe(l[i].firstElementChild || l[i]);
      }
    }, 1500);
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', all);
  else all();
  setTimeout(all, 600);
  window.scrollHintScan = all;
})();
