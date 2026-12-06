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

  /* ---------- فهرستِ آمادهٔ دستورها ----------
     صد و پنجاه دستورِ پرکاربردِ هر شبکه، در یک فایلِ جدا
     (/snips.json) و نه داخلِ خودِ صفحه: یک فهرستِ به این بلندی اگر
     در صفحه می‌نشست، هر بار بالا آمدنِ کارتابل یک‌ربعِ حجمِ اضافه
     داشت — برای چیزی که شاید اصلاً باز نشود.

     کارتابلی که تا حالا این بخش را نداشته، همان بارِ اول پُر
     می‌شود؛ کارتابلی که دستورهای خودش را دارد دست نمی‌خورَد و هر
     وقت خواست با دکمهٔ «دستورهای آماده» این‌ها را هم کنارشان
     می‌گذارد. */
  var seedCache = null, seedBusy = false;

  function fetchSeed() {
    if (seedCache) return Promise.resolve(seedCache);
    return fetch('/snips.json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        seedCache = (j && Array.isArray(j.items)) ? j.items : [];
        return seedCache;
      });
  }

  function rows() {
    /* پیش از رسیدنِ دادهٔ کارتابل، state هنوز خالی است و کارتِ بالای
       بخش همان‌وقت کشیده می‌شود. */
    var st = null;
    try { st = state; } catch (e) { st = null; }
    if (!st) return [];
    if (!Array.isArray(st.snippets)) {
      /* فهرست همین حالا ساخته می‌شود تا بقیهٔ کد منتظرِ شبکه نمانَد؛
         دستورهای آماده وقتی رسیدند داخلش می‌نشینند. */
      st.snippets = [];
      try { scheduleSave(); } catch (e) { }
      firstFill();
    }
    return st.snippets;
  }

  function firstFill() {
    fetchSeed().then(function (list) {
      if (!list.length) return;
      if (!Array.isArray(state.snippets) || state.snippets.length) return;
      state.snippets = list.map(function (r) { return { t: r.t, tag: r.tag, body: r.body }; });
      scheduleSave();
      render();
    }).catch(function () { /* آفلاین — بخش خالی می‌مانَد و دکمه هست */ });
  }

  /* تکراری از روی عنوان شناخته می‌شود: متنِ دستور ممکن است دستکاری
     شده باشد و نباید دوباره برگردد. */
  function merge(list) {
    var have = {};
    rows().forEach(function (r) { have[norm(r.t)] = 1; });
    var n = 0;
    list.forEach(function (r) {
      if (have[norm(r.t)]) return;
      have[norm(r.t)] = 1;
      rows().push({ t: r.t, tag: r.tag, body: r.body });
      n++;
    });
    scheduleSave();
    q = '';
    var f = $('spFind');
    if (f) f.value = '';
    render();
    return n;
  }

  function addSeed() {
    if (seedBusy) return;
    var btn = $('spSeedBtn'), old = btn ? btn.textContent : '';
    seedBusy = true;
    if (btn) { btn.disabled = true; btn.textContent = 'در حال آوردن…'; }
    fetchSeed().then(function (list) {
      var n = merge(list);
      alert(n ? fa(n) + ' دستورِ آماده اضافه شد.' : 'همهٔ دستورهای آماده از قبل هستند.');
    }).catch(function () {
      alert('فهرستِ دستورهای آماده بار نشد. اینترنت یا اتصال به سرور را بررسی کنید.');
    }).then(function () {
      seedBusy = false;
      if (btn) { btn.disabled = false; btn.textContent = old; }
    });
  }

  /* جست‌وجو را جزوِ fasearch انجام می‌دهد: نیم‌فاصله، اعراب، ی و ک
     عربی، رقمِ فارسی، چندکلمه‌ای بودن و چند هم‌معنیِ پرتکرار همه
     آن‌جا حساب شده‌اند. این‌جا فقط می‌گوییم کدام ستون‌ها را بگردد. */
  function FS() { return window.FASEARCH || null; }

  function norm(v) {
    var f = FS();
    return f ? f.norm(v) : T(v).toLowerCase();
  }

  function terms() {
    var f = FS();
    return f ? f.terms(q) : [];
  }

  function rank(r, ts) {
    var f = FS();
    if (!f) return (!q || norm(r.t).indexOf(norm(q)) >= 0) ? 0 : -1;
    return f.score([r.t, r.tag, r.body], ts);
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
    var ts = terms();
    /* نتیجه‌ها مرتب می‌شوند: آن‌که نامش می‌خوانَد بالاتر از آن‌که
       فقط لای متنش پیدا شده. */
    var list = all.map(function (r, i) { return { r: r, i: i, s: rank(r, ts) }; })
      .filter(function (x) { return x.s >= 0; });
    if (ts.length) list.sort(function (a, b) { return a.s - b.s || a.i - b.i; });

    var chips = $('spTagBar');
    if (chips) {
      var tg = tags();
      chips.innerHTML = tg.length
        ? '<button type="button" class="sp-chip' + (q ? '' : ' on') + '" data-sp-tag="">همه</button>' +
          tg.map(function (t) {
            return '<button type="button" class="sp-chip' + (norm(q) === norm(t) ? ' on' : '') +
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
        : (adding ? '' : '<div class="sp-empty"><span class="te-ic"><svg class="st-ic ic-term" aria-hidden="true"><use href="#i-term"></use></svg></span>' +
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
          q = tg || '';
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

      var sd = $('spSeedBtn');
      if (sd) sd.addEventListener('click', addSeed);

      var f = $('spFind');
      if (f) f.addEventListener('input', function () { q = f.value; render(); });
      wired = true;
    }
    render();
  }

  return { wire: wire, render: render, addSeed: addSeed, seed: fetchSeed };
})();

try {
  if (document.getElementById('view-snip')) SNIP.wire();
} catch (e) { console.error('[اسکریپت‌خانه]', e); }
