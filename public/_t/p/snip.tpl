/* ==================== اسکریپت‌خانه ====================
   دستورهایی که هر بار لازم می‌شوند و هر بار باید از جایی پیدا شوند:
   یک فایلِ txt روی دسکتاپ، یک چتِ قدیمی، یا حافظه. این‌جا همان فایل
   است، ولی با جست‌وجو، با دکمهٔ کپی، و جایی که با پشتیبان برود و
   برگردد.

   سه تصمیم:

   یک) متنِ دستور دست‌نخورده می‌ماند: چپ‌چین، با فاصله‌های خودش، و
   بی‌آنکه رقم‌هایش فارسی شوند. دستوری که رقمش فارسی شده باشد، در
   ترمینال خطا می‌دهد — و این دقیقاً همان‌جایی است که آدم دنبالِ
   اشتباه نمی‌گردد.

   دو) کپی، کارِ اصلیِ این بخش است. پس دکمه‌اش روی خودِ کارت است، نه
   پشتِ باز کردن و انتخاب کردن.

   سه) ویرایش همان‌جا در خودِ کارت انجام می‌شود. پنجرهٔ جدا برای
   چیزی که سه خانه دارد، یک کلیکِ اضافه است. */
window.SNIP = (function () {
  "use strict";

  var q = '', editing = -1, adding = false;

  function $(id) { return document.getElementById(id); }
  function T(v) { return String(v == null ? '' : v).trim(); }

  function rows() {
    if (!Array.isArray(state.snippets)) {
      state.snippets = [];
      try { scheduleSave(); } catch (e) { }
    }
    return state.snippets;
  }

  function norm(v) {
    return T(v).toLowerCase()
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
  }

  function hit(r) {
    if (!q) return true;
    return norm(r.t).indexOf(q) >= 0 || norm(r.tag).indexOf(q) >= 0 || norm(r.body).indexOf(q) >= 0;
  }

  function tags() {
    var c = {};
    rows().forEach(function (r) { var t = T(r.tag); if (t) c[t] = (c[t] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
  }

  function form(r, i) {
    r = r || { t: '', tag: '', body: '' };
    return '<div class="sp-form">' +
      '<div class="sp-frow">' +
        '<input type="text" class="sp-t" id="spFt" value="' + escapeHtml(T(r.t)) + '" placeholder="عنوان — مثلاً: گرفتنِ لیستِ سرویس‌های متوقف‌شده">' +
        '<input type="text" class="sp-g" id="spFg" value="' + escapeHtml(T(r.tag)) + '" placeholder="دسته — PowerShell، میکروتیک، SQL…" list="spTags">' +
      '</div>' +
      '<textarea class="sp-b" id="spFb" rows="6" dir="ltr" spellcheck="false" data-ascii ' +
        'placeholder="خودِ دستور…">' + escapeHtml(String(r.body || '')) + '</textarea>' +
      '<div class="sp-facts">' +
        '<button type="button" class="btn btn-brass btn-sm" data-sp-save="' + i + '">ثبت</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-sp-cancel="1">انصراف</button>' +
      '</div>' +
    '</div>';
  }

  function card(r, i) {
    if (editing === i) return '<div class="sp-card is-edit">' + form(r, i) + '</div>';
    return '<div class="sp-card">' +
      '<div class="sp-head">' +
        '<div class="sp-ttl">' + escapeHtml(T(r.t) || 'بی‌عنوان') +
          (T(r.tag) ? ' <span class="sp-tag">' + escapeHtml(T(r.tag)) + '</span>' : '') + '</div>' +
        '<div class="sp-acts">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-sp-copy="' + i + '">⧉ کپی</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-sp-edit="' + i + '">ویرایش</button>' +
          '<button type="button" class="btn-del" data-sp-del="' + i + '" title="حذف">✕</button>' +
        '</div>' +
      '</div>' +
      '<pre class="sp-body" dir="ltr">' + escapeHtml(String(r.body || '')) + '</pre>' +
    '</div>';
  }

  function render() {
    var box = $('spList');
    if (!box) return;
    var all = rows();
    var list = all.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return hit(x.r); });

    var chips = $('spTagBar');
    if (chips) {
      var tg = tags();
      chips.innerHTML = tg.length
        ? '<button type="button" class="sp-chip' + (q ? '' : ' on') + '" data-sp-tag="">همه</button>' +
          tg.map(function (t) {
            return '<button type="button" class="sp-chip' + (q === norm(t) ? ' on' : '') +
              '" data-sp-tag="' + escapeHtml(t) + '">' + escapeHtml(t) + '</button>';
          }).join('')
        : '';
    }

    var dl = $('spTags');
    if (dl) dl.innerHTML = tags().map(function (t) {
      return '<option value="' + escapeHtml(t) + '">';
    }).join('');

    var cnt = $('spCount');
    if (cnt) cnt.textContent = all.length
      ? (q ? fa(list.length) + ' از ' + fa(all.length) : fa(all.length) + ' دستور')
      : '';

    box.innerHTML =
      (adding ? '<div class="sp-card is-edit">' + form(null, -1) + '</div>' : '') +
      (list.length
        ? list.map(function (x) { return card(x.r, x.i); }).join('')
        : (adding ? '' : '<div class="sp-empty"><span class="te-ic">📜</span>' +
            '<div class="te-h">' + (all.length ? 'با این جست‌وجو چیزی پیدا نشد' : 'هنوز دستوری ثبت نشده') + '</div>' +
            '<div class="te-p">' + (all.length ? 'عبارتِ دیگری را امتحان کنید.' : 'با «＋ دستورِ تازه» اولینش را بنویسید.') + '</div></div>'));

    if (adding || editing >= 0) {
      var t = $('spFt');
      if (t) t.focus();
    }
  }

  function say(el, txt) {
    var old = el.textContent;
    el.textContent = txt;
    setTimeout(function () { el.textContent = old; }, 1400);
  }

  /* کپی: اول راهِ امروزی، و اگر مرورگر اجازه نداد (یا صفحه http
     باشد)، همان ترفندِ قدیمیِ textarea. */
  function copy(txt, el) {
    var done = function () { if (el) say(el, '✓ کپی شد'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { fallback(txt, done); });
        return;
      }
    } catch (e) { }
    fallback(txt, done);
  }

  function fallback(txt, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (e) { console.error('[اسکریپت‌خانه]', e); }
  }

  function save(i) {
    var t = T(($('spFt') || {}).value), g = T(($('spFg') || {}).value),
        bd = String((($('spFb') || {}).value) || '');
    if (!t && !bd.trim()) { alert('عنوان یا متنِ دستور را بنویسید.'); return; }
    if (i >= 0) {
      var r = rows()[i];
      if (r) { r.t = t; r.tag = g; r.body = bd; }
    } else {
      rows().unshift({ t: t, tag: g, body: bd });
    }
    editing = -1; adding = false;
    scheduleSave();
    render();
  }

  var wired = false;
  function wire() {
    if (!wired) {
      var sec = $('view-snip');
      if (sec) sec.addEventListener('click', function (e) {
        var b = e.target.closest('[data-sp-copy],[data-sp-edit],[data-sp-del],[data-sp-save],[data-sp-cancel],[data-sp-tag]');
        if (!b) return;
        if (b.hasAttribute('data-sp-copy')) {
          var r = rows()[parseInt(b.getAttribute('data-sp-copy'), 10)];
          if (r) copy(String(r.body || ''), b);
          return;
        }
        if (b.hasAttribute('data-sp-edit')) {
          editing = parseInt(b.getAttribute('data-sp-edit'), 10);
          adding = false; render(); return;
        }
        if (b.hasAttribute('data-sp-del')) {
          var i = parseInt(b.getAttribute('data-sp-del'), 10);
          var nm = T((rows()[i] || {}).t);
          delRow(rows(), i, nm ? '«' + nm + '»' : 'این دستور',
            function () { editing = -1; render(); scheduleSave(); });
          return;
        }
        if (b.hasAttribute('data-sp-save')) { save(parseInt(b.getAttribute('data-sp-save'), 10)); return; }
        if (b.hasAttribute('data-sp-cancel')) { editing = -1; adding = false; render(); return; }
        if (b.hasAttribute('data-sp-tag')) {
          var tg = b.getAttribute('data-sp-tag');
          q = tg ? norm(tg) : '';
          var f = $('spFind');
          if (f) f.value = tg || '';
          render();
          return;
        }
      });

      var add = $('spAddBtn');
      if (add) add.addEventListener('click', function () {
        adding = true; editing = -1; render();
      });

      var f = $('spFind');
      if (f) f.addEventListener('input', function () { q = norm(f.value); render(); });
      wired = true;
    }
    render();
  }

  return { wire: wire, render: render };
})();

try {
  if (document.getElementById('view-snip')) SNIP.wire();
} catch (e) { console.error('[اسکریپت‌خانه]', e); }
