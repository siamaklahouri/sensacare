/* ==================== رانبوک‌ها ====================
   دستورالعملِ کارهای تکراری، گام به گام: بازگرداندنِ بکاپ، راه‌اندازیِ
   سیستمِ تازه، تعویضِ سوییچ. سرِ شب که چیزی خراب می‌شود، حافظه کار
   نمی‌کند و همان‌وقت است که یک گام جا می‌افتد.

   سه تصمیم:

   یک) گام‌ها با یک کادرِ متنی نوشته می‌شوند، هر خط یک گام. فرمی که
   برای هر گام یک ردیف و یک دکمهٔ «افزودن» داشته باشد، نوشتنِ یک
   دستورالعملِ دوازده‌گامی را به یک کارِ ده‌دقیقه‌ای تبدیل می‌کند.

   دو) تیکِ گام‌ها حالتِ «همین حالا» است، نه بخشی از خودِ دستورالعمل:
   کار که تمام شد «از نو» می‌زنی و رانبوک دوباره تمیز است. ولی تا
   وقتی پاکش نکرده‌ای می‌ماند — اگر وسطِ کار صفحه بسته شود، از همان
   گام ادامه می‌دهی.

   سه) هر رانبوک بسته باز می‌شود: فهرست باید در یک نگاه خوانده شود،
   نه این‌که ده دستورالعملِ باز روی هم سه صفحه بشوند. */
window.RUNBOOK = (function () {
  "use strict";

  var q = '', open = -1, editing = -1, adding = false;

  function $(id) { return document.getElementById(id); }
  function T(v) { return String(v == null ? '' : v).trim(); }

  /* پیش از رسیدنِ دادهٔ کارتابل، state هنوز خالی است و کارتِ بالای
     بخش همان‌وقت کشیده می‌شود. بی این نگهبان هر بار یک خطا در کنسول
     می‌نشست — کارِ کسی را خراب نمی‌کرد، ولی خطای واقعی را لای خودش گم
     می‌کرد. */
  function rows() {
    var st = null;
    try { st = state; } catch (e) { st = null; }
    if (!st) return [];
    if (!Array.isArray(st.runbooks)) {
      st.runbooks = [];
      try { scheduleSave(); } catch (e) { }
    }
    return st.runbooks;
  }


  /* ---------- رانبوک‌های آماده ----------
     همان قاعدهٔ اسکریپت‌خانه: فهرست در یک فایلِ جدا (/runbooks.json)
     می‌ماند و فقط وقتی لازم شد بار می‌شود — دوازده دستورالعملِ
     چندگامی اگر داخلِ خودِ صفحه بود، صفحه را بی‌دلیل سنگین می‌کرد
     برای کسی که اصلاً این بخش را باز نمی‌کند.

     و کارتابلِ خالی بارِ اول خودش پر می‌شود: بخشی که روزِ اول خالی
     است، معمولاً روزِ صدم هم خالی است. */
  var seedCache = null, seedBusy = false;

  function fetchSeed() {
    if (seedCache) return Promise.resolve(seedCache);
    return fetch('/runbooks.json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        seedCache = (j && Array.isArray(j.items)) ? j.items : [];
        return seedCache;
      });
  }

  /* یک بار، و فقط یک بار. «خالی بودن» شرطِ درستی نیست: کسی که
     همه را پاک کرده، نباید دفعهٔ بعد ببیند برگشته‌اند — آن دیگر
     کمک نیست، لجبازی است. پس نشانه می‌گذاریم. دکمه‌اش همیشه هست
     برای وقتی که پشیمان شد. */
  function firstFill() {
    try { if (state.runbooksSeeded) return; } catch (e) { return; }
    fetchSeed().then(function (list) {
      if (!list.length) return;
      if (state.runbooksSeeded) return;
      state.runbooksSeeded = 1;
      if (!Array.isArray(state.runbooks) || state.runbooks.length) { scheduleSave(); return; }
      state.runbooks = list.map(cloneRb);
      scheduleSave();
      render();
    }).catch(function () { /* آفلاین — بخش خالی می‌مانَد و دکمه هست */ });
  }

  /* نسخهٔ خودمان، نه خودِ شیءِ فهرست: تیکِ گام‌ها حالتِ کاربر است و
     نباید روی دادهٔ مشترک بنشیند. */
  function cloneRb(r) {
    return {
      t: T(r.t), tag: T(r.tag),
      steps: (Array.isArray(r.steps) ? r.steps : []).map(function (x) {
        return { s: T(x && x.s !== undefined ? x.s : x), d: false };
      })
    };
  }

  /* تکراری از روی عنوان شناخته می‌شود: گام‌ها ممکن است دست‌کاری
     شده باشند و نباید دوباره برگردند. */
  function merge(list) {
    var have = {};
    rows().forEach(function (r) { have[norm(r.t)] = 1; });
    var n = 0;
    list.forEach(function (r) {
      if (have[norm(r.t)]) return;
      have[norm(r.t)] = 1;
      rows().push(cloneRb(r));
      n++;
    });
    scheduleSave();
    q = '';
    var f = $('rbFind');
    if (f) f.value = '';
    render();
    return n;
  }

  function addSeed() {
    if (seedBusy) return;
    var btn = $('rbSeedBtn'), old = btn ? btn.innerHTML : '';
    seedBusy = true;
    if (btn) { btn.disabled = true; btn.textContent = 'در حال آوردن…'; }
    fetchSeed().then(function (list) {
      var n = merge(list);
      alert(n ? fa(n) + ' رانبوکِ آماده اضافه شد.' : 'همهٔ رانبوک‌های آماده از قبل هستند.');
    }).catch(function () {
      alert('فهرستِ رانبوک‌های آماده بار نشد. اینترنت یا اتصال به سرور را ببینید.');
    }).then(function () {
      seedBusy = false;
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    });
  }

  function steps(r) {
    return Array.isArray(r.steps) ? r.steps : (r.steps = []);
  }

  /* جست‌وجو را جزوِ fasearch انجام می‌دهد — همان که اسکریپت‌خانه
     هم از آن استفاده می‌کند. */
  function FS() { return window.FASEARCH || null; }

  function norm(v) {
    var f = FS();
    return f ? f.norm(v) : T(v).toLowerCase();
  }

  function rank(r, ts) {
    var f = FS();
    var body = steps(r).map(function (s) { return s.s; }).join(' ');
    if (!f) return (!q || norm(r.t).indexOf(norm(q)) >= 0) ? 0 : -1;
    return f.score([r.t, r.tag, body], ts);
  }

  function doneOf(r) {
    var st = steps(r);
    return { n: st.length, d: st.filter(function (s) { return s.d; }).length };
  }

  function form(r, i) {
    r = r || { t: '', tag: '', steps: [] };
    var txt = steps(r).map(function (s) { return s.s; }).join('\n');
    return '<div class="rb-form">' +
      '<div class="rb-frow">' +
        '<input type="text" id="rbFt" value="' + escapeHtml(T(r.t)) + '" placeholder="عنوان — مثلاً: بازگرداندنِ بکاپِ یک سرور">' +
        '<input type="text" id="rbFg" value="' + escapeHtml(T(r.tag)) + '" placeholder="دسته — بکاپ، شبکه، کاربر…" list="rbTags">' +
      '</div>' +
      '<textarea id="rbFs" rows="8" placeholder="هر خط یک گام:&#10;سرویسِ صف را متوقف کن&#10;آخرین نقطهٔ بازیابی را انتخاب کن&#10;…">' +
        escapeHtml(txt) + '</textarea>' +
      '<div class="rb-facts">' +
        '<button type="button" class="btn btn-brass btn-sm" data-rb-save="' + i + '">ثبت</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-rb-cancel="1">انصراف</button>' +
        '<span class="rb-hint">هر خط یک گام. خطِ خالی نادیده گرفته می‌شود.</span>' +
      '</div>' +
    '</div>';
  }

  function card(r, i) {
    if (editing === i) return '<div class="rb-card is-edit">' + form(r, i) + '</div>';
    var c = doneOf(r);
    var pct = c.n ? Math.round(c.d / c.n * 100) : 0;
    var shown = open === i;
    return '<div class="rb-card' + (shown ? ' is-open' : '') + '">' +
      '<div class="rb-head" data-rb-open="' + i + '">' +
        '<span class="rb-caret">' + (shown ? '▾' : '▸') + '</span>' +
        '<span class="rb-ttl">' + escapeHtml(T(r.t) || 'بی‌عنوان') +
          (T(r.tag) ? ' <span class="rb-tag">' + escapeHtml(T(r.tag)) + '</span>' : '') + '</span>' +
        '<span class="rb-prog' + (c.n && c.d === c.n ? ' is-done' : '') + '">' +
          (c.n ? fa(c.d) + ' از ' + fa(c.n) + ' گام' : 'بی‌گام') + '</span>' +
        '<span class="rb-bar"><i style="width:' + pct + '%"></i></span>' +
      '</div>' +
      (shown
        ? '<div class="rb-body">' +
            (c.n
              ? '<ol class="rb-steps">' + steps(r).map(function (s, n) {
                  return '<li class="' + (s.d ? 'is-done' : '') + '">' +
                    '<label><input type="checkbox" data-rb-step="' + i + '|' + n + '"' +
                      (s.d ? ' checked' : '') + '>' +
                    '<span>' + escapeHtml(String(s.s || '')) + '</span></label></li>';
                }).join('') + '</ol>'
              : '<div class="rb-empty">هنوز گامی نوشته نشده — «ویرایش» را بزنید.</div>') +
            '<div class="rb-acts">' +
              (c.d ? '<button type="button" class="btn btn-ghost btn-sm" data-rb-reset="' + i + '">↺ از نو</button>' : '') +
              '<button type="button" class="btn btn-ghost btn-sm" data-rb-edit="' + i + '">ویرایش</button>' +
              '<button type="button" class="btn-del" data-rb-del="' + i + '" title="حذف">✕</button>' +
            '</div>' +
          '</div>'
        : '') +
    '</div>';
  }

  function tags() {
    var c = {};
    rows().forEach(function (r) { var t = T(r.tag); if (t) c[t] = (c[t] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
  }

  function render() {
    var box = $('rbList');
    if (!box) return;
    var all = rows();
    var ts = (FS() ? FS().terms(q) : []);
    var list = all.map(function (r, i) { return { r: r, i: i, s: rank(r, ts) }; })
      .filter(function (x) { return x.s >= 0; });
    if (ts.length) list.sort(function (a, b) { return a.s - b.s || a.i - b.i; });

    var dl = $('rbTags');
    if (dl) dl.innerHTML = tags().map(function (t) {
      return '<option value="' + escapeHtml(t) + '">';
    }).join('');

    var cnt = $('rbCount');
    if (cnt) cnt.textContent = all.length
      ? (q ? fa(list.length) + ' از ' + fa(all.length) : fa(all.length) + ' دستورالعمل')
      : '';

    box.innerHTML =
      (adding ? '<div class="rb-card is-edit">' + form(null, -1) + '</div>' : '') +
      (list.length
        ? list.map(function (x) { return card(x.r, x.i); }).join('')
        : (adding ? '' : '<div class="rb-empty-box"><span class="te-ic"><svg class="st-ic ic-book" aria-hidden="true"><use href="#i-book"></use></svg></span>' +
            '<div class="te-h">' + (all.length ? 'با این جست‌وجو چیزی پیدا نشد' : 'هنوز دستورالعملی ثبت نشده') + '</div>' +
            '<div class="te-p">' + (all.length ? 'عبارتِ دیگری را امتحان کنید.'
              : 'با «＋ دستورالعملِ تازه» اولینش را بنویسید — مثلاً بازگرداندنِ بکاپ.') + '</div></div>'));

    if (adding || editing >= 0) {
      var t = $('rbFt');
      if (t) t.focus();
    }
  }

  function save(i) {
    var t = T(($('rbFt') || {}).value), g = T(($('rbFg') || {}).value);
    var raw = String((($('rbFs') || {}).value) || '');
    var list = raw.split('\n').map(function (x) { return x.trim(); })
      .filter(function (x) { return x; });
    if (!t && !list.length) { alert('عنوان یا گام‌ها را بنویسید.'); return; }
    if (i >= 0) {
      var r = rows()[i];
      if (r) {
        var was = {};
        steps(r).forEach(function (s) { if (s.d) was[s.s] = 1; });
        r.t = t; r.tag = g;
        /* گامی که دست‌نخورده مانده، تیکش را نگه می‌دارد: ویرایشِ
           نگارشیِ یک گام نباید کارِ نیمه‌تمام را از اول شروع کند. */
        r.steps = list.map(function (x) { return { s: x, d: !!was[x] }; });
      }
    } else {
      rows().unshift({ t: t, tag: g, steps: list.map(function (x) { return { s: x, d: false }; }) });
      open = 0;
    }
    editing = -1; adding = false;
    scheduleSave();
    render();
  }

  var wired = false;
  function wire() {
    /* پرِ خودکار فقط وقتی بخش باز می‌شود، نه روی هر رندر: فهرستِ
       آماده یک فایلِ جداست و کسی که هرگز این بخش را باز نمی‌کند
       نباید هجده کیلوبایت بابتش بگیرد. (همین اول در rows() بود و
       آزمونِ وزن گرفتش.) */
    if (!rows().length) { try { firstFill(); } catch (e) { } }
    if (!wired) {
      var sd = $('rbSeedBtn');
      if (sd) sd.addEventListener('click', addSeed);
      var sec = $('view-runbook');
      if (sec) {
        sec.addEventListener('change', function (e) {
          var cb = e.target.closest('[data-rb-step]');
          if (!cb) return;
          var p = cb.getAttribute('data-rb-step').split('|');
          var r = rows()[parseInt(p[0], 10)];
          if (!r) return;
          var s = steps(r)[parseInt(p[1], 10)];
          if (!s) return;
          s.d = cb.checked;
          scheduleSave();
          render();
        });
        sec.addEventListener('click', function (e) {
          var b = e.target.closest('[data-rb-open],[data-rb-edit],[data-rb-del],[data-rb-save],[data-rb-cancel],[data-rb-reset]');
          if (!b) return;
          if (b.hasAttribute('data-rb-save')) { save(parseInt(b.getAttribute('data-rb-save'), 10)); return; }
          if (b.hasAttribute('data-rb-cancel')) { editing = -1; adding = false; render(); return; }
          if (b.hasAttribute('data-rb-edit')) {
            editing = parseInt(b.getAttribute('data-rb-edit'), 10); adding = false; render(); return;
          }
          if (b.hasAttribute('data-rb-del')) {
            var i = parseInt(b.getAttribute('data-rb-del'), 10);
            var nm = T((rows()[i] || {}).t);
            delRow(rows(), i, nm ? '«' + nm + '»' : 'این دستورالعمل',
              function () { open = -1; editing = -1; render(); scheduleSave(); });
            return;
          }
          if (b.hasAttribute('data-rb-reset')) {
            var j = parseInt(b.getAttribute('data-rb-reset'), 10);
            var r2 = rows()[j];
            if (r2) steps(r2).forEach(function (s) { s.d = false; });
            scheduleSave(); render(); return;
          }
          if (b.hasAttribute('data-rb-open')) {
            var k = parseInt(b.getAttribute('data-rb-open'), 10);
            open = (open === k) ? -1 : k;
            render();
          }
        });
      }

      var add = $('rbAddBtn');
      if (add) add.addEventListener('click', function () { adding = true; editing = -1; render(); });

      var f = $('rbFind');
      if (f) f.addEventListener('input', function () { q = f.value; render(); });
      wired = true;
    }
    render();
  }

  return { wire: wire, render: render };
})();

try {
  if (document.getElementById('view-runbook')) RUNBOOK.wire();
} catch (e) { console.error('[رانبوک]', e); }
