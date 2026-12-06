/* ==================== گروه‌های نوارِ کنار ====================
   فهرستِ بخش‌ها سی‌ویک دکمه شده بود — یک ستونِ تختِ اسکرول‌شونده که
   بیشتر شبیهِ فهرستِ تنظیمات بود تا فضای کار. حالا گروه دارد.

   سه تصمیم:

   یک) پیش‌فرض فقط دو گروه باز است: «هر روز»، و گروهی که نمای باز در
   آن است. بقیه بسته‌اند. یعنی ستون معمولاً ده‌دوازده ردیف است، نه
   سی‌ویک — و هیچ‌چیز هم پنهان نشده، یک کلیک فاصله دارد.

   دو) هر چه کاربر باز و بسته کند، همان‌جا در مرورگرِ خودش می‌مانَد.
   این سلیقهٔ هر نفر است، نه دادهٔ کارتابل؛ پس روی سرور نمی‌رود.

   سه) گروهی که همهٔ بخش‌هایش را ادمین بسته باشد، خودش هم نیست —
   وگرنه یک سرستونِ خالی می‌مانَد که بازش می‌کنی و هیچ نیست. */
(function () {
  "use strict";

  var KEY = 'kb:navgrp:' + (window.KARTABL_STORE || 'k');
  var open = null;

  function load() {
    if (open) return open;
    open = {};
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) open = JSON.parse(raw) || {};
    } catch (e) { open = {}; }
    return open;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(open)); } catch (e) { }
  }

  function grps() {
    return [].slice.call(document.querySelectorAll('.nav-grp'));
  }

  /* شمارِ بخش‌های دیده‌شونده‌ی هر گروه. دکمه‌ای که ادمین بسته باشد
     hidden است، پس این‌جا هم شمرده نمی‌شود. */
  function shown(g) {
    return [].slice.call(g.querySelectorAll('.navbtn'))
      .filter(function (b) { return !b.hidden && b.style.display !== 'none'; });
  }

  function paint() {
    grps().forEach(function (g) {
      var id = g.getAttribute('data-grp');
      var list = shown(g);
      g.hidden = list.length === 0;
      var on = !!load()[id];
      g.classList.toggle('is-open', on);
      var h = g.querySelector('.nav-ghead');
      if (h) {
        h.setAttribute('aria-expanded', on ? 'true' : 'false');
        var n = h.querySelector('.ngh-n');
        if (n) n.textContent = list.length ? fa(list.length) : '';
      }
    });
  }

  /* گروهی که نمای باز در آن است باز می‌شود — وقتی کاربر خودش روی
     بخشی می‌زند، یا از جست‌وجو و اشتراک به آن پریده. ولی اگر خودش
     آن گروه را بسته باشد، سرِ بارگذاری بازش نمی‌کنیم: آن یک تصمیم
     است، نه فراموشی. */
  function reveal(view) {
    var b = document.querySelector('.nav-grp .navbtn[data-view="' + view + '"]');
    if (!b) return;
    var g = b.closest('.nav-grp');
    if (!g) return;
    load()[g.getAttribute('data-grp')] = true;
    paint();
  }

  function start() {
    var first = load();
    if (!Object.keys(first).length) {
      /* بارِ اول: «هر روز» باز، بقیه بسته */
      first.day = true;
      save();
    }
    paint();
    var act = document.querySelector('.navbtn.active');
    if (act) {
      var ag = act.closest('.nav-grp');
      var aid = ag && ag.getAttribute('data-grp');
      /* فقط وقتی کاربر دربارهٔ این گروه نظری نداده. «false»ِ ذخیره‌شده
         یعنی خودش بسته‌اش کرده و نباید هر بار باز شود. */
      if (!aid || first[aid] === undefined) reveal(act.getAttribute('data-view'));
    }

    document.addEventListener('click', function (e) {
      var h = e.target.closest ? e.target.closest('[data-ghead]') : null;
      if (h) {
        var id = h.getAttribute('data-ghead');
        load()[id] = !open[id];
        save();
        paint();
        return;
      }
      var b = e.target.closest ? e.target.closest('.navbtn[data-view]') : null;
      if (b) reveal(b.getAttribute('data-view'));
    });

    /* بسته‌شدنِ بخش‌ها از سوی ادمین بعد از رسیدنِ داده اعمال می‌شود،
       پس یک بار دیگر هم شمرده می‌شود. */
    setTimeout(paint, 1200);
    setTimeout(paint, 3000);
  }

  window.NAVGRP = { paint: paint, reveal: reveal };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', start);
  else start();
})();
