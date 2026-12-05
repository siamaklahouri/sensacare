/* ==================== ساعت‌چین ====================
   هر کادری که «data-time» داشته باشد، دو چیز می‌گیرد:

   یک) زدنش یک پنجرهٔ کوچک باز می‌کند — یک ستون ساعت، یک ستون دقیقه.
   دقیقه‌ها پنج‌تاپنج‌تا، چون کسی برنامه‌اش را «۸:۳۷» نمی‌نویسد.

   دو) اگر خواست با دست بنویسد، همان‌طور که می‌نویسد مرتب می‌شود:
   «۸۳۰» می‌شود «۰۸:۳۰»، «۱۶» می‌شود «۱۶:۰۰». دلیلش ساده است —
   کسی که سریع تایپ می‌کند دونقطه را جا می‌اندازد، و بعد عددش
   خوانده نمی‌شود و ساعتِ برنامه صفر می‌مانَد بی‌آن‌که بفهمد چرا.

   خروجی همیشه رقمِ فارسی است، مثلِ بقیهٔ صفحه. */
(function () {
  "use strict";

  var FA = '۰۱۲۳۴۵۶۷۸۹';
  function faN(n, w) {
    var s = String(n);
    while (s.length < (w || 0)) s = '0' + s;
    return s.replace(/\d/g, function (d) { return FA.charAt(+d); });
  }
  function lat(v) {
    return String(v == null ? '' : v)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  /* متن → دقیقه. هر چیزی که آدم بنویسد: «۸»، «۸:۳۰»، «8.30»، «۰۸۳۰» */
  function parse(v) {
    var s = lat(v).replace(/[^\d:.]/g, '');
    if (!s) return null;
    var m = s.match(/^(\d{1,2})[:.](\d{1,2})$/);
    if (m) { var h = +m[1], n = +m[2]; return (h < 24 && n < 60) ? h * 60 + n : null; }
    var d = s.replace(/[^\d]/g, '');
    if (d.length === 3 || d.length === 4) {
      var h2 = +d.slice(0, d.length - 2), n2 = +d.slice(-2);
      return (h2 < 24 && n2 < 60) ? h2 * 60 + n2 : null;
    }
    if (d.length === 1 || d.length === 2) return +d < 24 ? +d * 60 : null;
    return null;
  }
  function fmt(min) {
    if (min == null) return '';
    min = ((min % 1440) + 1440) % 1440;
    return faN(Math.floor(min / 60), 2) + ':' + faN(min % 60, 2);
  }

  /* ---------- مرتب‌کردنِ همان‌لحظه ----------
     تا دو رقم دست نمی‌زنیم: کسی که «۱» زده هنوز دارد «۱۶» را
     می‌نویسد و اگر همان‌جا «۰۱:۰۰» شود، دستش می‌لرزد. از سه رقم به
     بالا دیگر روشن است چه می‌خواهد. */
  function live(el) {
    var raw = lat(el.value);
    var d = raw.replace(/[^\d]/g, '');
    if (d.length < 3) {
      /* همان رقم‌ها، فقط فارسی */
      var want = d.replace(/\d/g, function (x) { return FA.charAt(+x); });
      if (raw.indexOf(':') < 0 && el.value !== want) el.value = want;
      return;
    }
    if (d.length > 4) d = d.slice(0, 4);
    var m = parse(d);
    if (m == null) return;
    var out = fmt(m);
    if (el.value !== out) {
      el.value = out;
      try { el.setSelectionRange(out.length, out.length); } catch (e) { }
    }
  }

  function settle(el) {
    var m = parse(el.value);
    var out = m == null ? '' : fmt(m);
    if (el.value === out) return;
    el.value = out;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- پنجره ---------- */
  var pop = null, target = null, openedAt = 0;

  function build() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.className = 'tp-pop';
    pop.hidden = true;
    var hs = '', ms = '';
    for (var h = 0; h < 24; h++)
      hs += '<button type="button" data-th="' + h + '">' + faN(h, 2) + '</button>';
    for (var n = 0; n < 60; n += 5)
      ms += '<button type="button" data-tm="' + n + '">' + faN(n, 2) + '</button>';
    pop.innerHTML =
      '<div class="tp-col"><div class="tp-h">ساعت</div><div class="tp-list" id="tpH">' + hs + '</div></div>' +
      '<div class="tp-col"><div class="tp-h">دقیقه</div><div class="tp-list" id="tpM">' + ms + '</div></div>';
    document.body.appendChild(pop);

    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-th],[data-tm]');
      if (!b || !target) return;
      var cur = parse(target.value);
      var h = cur == null ? 8 : Math.floor(cur / 60);
      var n = cur == null ? 0 : cur % 60;
      if (b.hasAttribute('data-th')) { h = +b.getAttribute('data-th'); }
      else { n = +b.getAttribute('data-tm'); }
      target.value = fmt(h * 60 + n);
      mark();
      if (b.hasAttribute('data-tm')) {
        var el = target;
        close();
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    document.addEventListener('mousedown', function (e) {
      if (pop.hidden) return;
      if (pop.contains(e.target) || e.target === target) return;
      close();
    });
    document.addEventListener('keydown', function (e) {
      if (!pop.hidden && e.key === 'Escape') { e.preventDefault(); close(); }
    });
    addEventListener('resize', close);
    /* اسکرولِ صفحه پنجره را می‌بندد، ولی نه اسکرولِ خودِ فهرستِ
       ساعت‌ها — و نه آن اسکرولِ کوچکی که خودِ پنجره هنگامِ باز شدن
       می‌کند تا ساعتِ انتخاب‌شده را وسط بیاورد. بارِ اول همین باعث
       می‌شد پنجره در همان لحظهٔ باز شدن بسته شود. */
    addEventListener('scroll', function (e) {
      if (pop.hidden) return;
      if (e.target && pop.contains(e.target.nodeType ? e.target : pop)) return;
      if (Date.now() - openedAt < 300) return;
      close();
    }, true);
    return pop;
  }

  function mark() {
    if (!pop || !target) return;
    var cur = parse(target.value);
    var h = cur == null ? -1 : Math.floor(cur / 60);
    var n = cur == null ? -1 : cur % 60;
    [].forEach.call(pop.querySelectorAll('[data-th]'), function (b) {
      b.classList.toggle('on', +b.getAttribute('data-th') === h);
    });
    [].forEach.call(pop.querySelectorAll('[data-tm]'), function (b) {
      b.classList.toggle('on', +b.getAttribute('data-tm') === n);
    });
    var on = pop.querySelector('[data-th].on');
    if (on && on.parentNode) on.parentNode.scrollTop = Math.max(0, on.offsetTop - 60);
  }

  function open(el) {
    var p = build();
    target = el;
    openedAt = Date.now();
    p.hidden = false;
    mark();
    var r = el.getBoundingClientRect();
    var w = p.offsetWidth || 150, hgt = p.offsetHeight || 190;
    var top = r.bottom + 6;
    if (top + hgt > innerHeight - 8) top = Math.max(8, r.top - hgt - 6);
    var left = r.left;
    if (left + w > innerWidth - 8) left = Math.max(8, innerWidth - w - 8);
    p.style.top = top + 'px';
    p.style.left = left + 'px';
  }
  function close() {
    if (pop) pop.hidden = true;
    target = null;
  }

  document.addEventListener('mousedown', function (e) {
    var el = e.target.closest ? e.target.closest('input[data-time]') : null;
    if (!el) return;
    if (pop && !pop.hidden && target === el) { close(); return; }
    setTimeout(function () { open(el); }, 0);
  }, true);

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el && el.matches && el.matches('input[data-time]')) { live(el); mark(); }
  }, true);

  /* در فازِ capture، پیش از شنونده‌های خودِ برنامه: آن‌چه آن‌ها
     می‌خوانند همان چیزِ مرتب‌شده است.

     بارِ اول settle روی «blur» بود و دیر می‌رسید: مرورگر هنگامِ
     بیرون‌رفتنِ نشانگر اول «change» می‌دهد، برنامه همان‌جا جدول را
     از نو می‌سازد، و آن کادر دیگر روی صفحه نبود که مرتب شود — «۱۶»
     همان «۱۶» می‌ماند و ساعتش صفر حساب می‌شد. */
  function tidy(el) {
    var m = parse(el.value);
    var out = m == null ? '' : fmt(m);
    if (el.value !== out) el.value = out;
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.matches && el.matches('input[data-time]')) tidy(el);
  }, true);
  document.addEventListener('blur', function (e) {
    var el = e.target;
    if (el && el.matches && el.matches('input[data-time]')) settle(el);
  }, true);

  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches('input[data-time]')) return;
    if (e.key === 'Enter') { settle(el); close(); }
  });

  window.TimePick = { parse: parse, fmt: fmt, open: open, close: close };
})();
