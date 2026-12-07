/* ==================== پینگِ دستگاه‌ها ====================
   فهرستی از نشانی‌ها با یک دکمه: زنده است یا نه.

   سه تصمیم:

   یک) پورت اختیاری است و اگر باشد، بررسی از روی همان پورت انجام
   می‌شود نه ICMP. دستگاهِ حضور و غیاب روی ۴۳۷۰ گوش می‌دهد؛ «روشن
   بودن» یعنی همان پورت جواب بدهد. خیلی از فایروال‌ها ICMP را
   می‌اندازند و دستگاهِ سالم را مُرده نشان می‌دهند.

   دو) پینگِ گروهی در صفحه انجام می‌شود، نه در یک درخواستِ بزرگ:
   هر ردیف به محضِ رسیدنِ جوابِ خودش تازه می‌شود. با یک درخواستِ
   جمعی باید تا کُندترین دستگاه صبر می‌کردی و تا آن لحظه هیچ‌چیز
   نمی‌دیدی.

   سه) نتیجه‌ها ذخیره نمی‌شوند. «زنده بود» یک خبرِ لحظه‌ای است و
   نوشتنش در داده یعنی دفعهٔ بعد که صفحه باز شود، وضعیتی از دیروز
   را به‌جای امروز نشان می‌دهد. */
var PING = (function () {
  "use strict";

  /* نتیجهٔ همین لحظه، به ازای هر نشانی. در داده نمی‌نشیند. */
  var seen = {};
  var busy = false;

  /* کارتابل‌هایی که از قبل ساخته شده‌اند این کلید را ندارند، و
     DEFAULT_STATE فقط به کارتابلِ نوساز می‌رسد. پس بارِ اول همین‌جا
     پُر می‌شود — ولی فقط وقتی کلید اصلاً نبوده باشد. فهرستِ خالی
     یعنی کاربر خودش پاکشان کرده و نباید دوباره برگردند. */
  /* فهرستِ اولیه — فقط اگر قالب یکی داده باشد. کارتابلِ فنی
     دستگاه‌های خودش را می‌دهد؛ بقیه از صفر شروع می‌کنند، چون
     نشانی‌های یک شرکت به کارتابلِ دیگری ربطی ندارد. */
  var FIRST = Array.isArray(window.PING_SEED) ? window.PING_SEED : [];

  /* پیش از رسیدنِ دادهٔ کارتابل، state هنوز خالی است و کارتِ بالای
     بخش همان‌وقت کشیده می‌شود. بی این نگهبان هر بار یک خطا در کنسول
     می‌نشست — کارِ کسی را خراب نمی‌کرد، ولی خطای واقعی را لای خودش گم
     می‌کرد. */
  function rows() {
    var st = null;
    try { st = state; } catch (e) { st = null; }
    if (!st) return [];
    if (!Array.isArray(st.pingHosts)) {
      st.pingHosts = JSON.parse(JSON.stringify(FIRST));
      try { scheduleSave(); } catch (e) { }
    }
    return st.pingHosts;
  }

  function key(r) { return String(r.host || '') + ':' + String(r.port || ''); }

  function fmtMs(n) {
    var v = Math.round(Number(n) || 0);
    return fa(v) + ' میلی‌ثانیه';
  }

  /* وضعیت به شکلِ قرص، نه یک نقطه و یک جملهٔ خاکستری: در یک جدولِ
     ده‌ردیفی چشم باید از دو متر آن‌طرف‌تر هم بفهمد کدام قرمز است.

     و زمانِ پاسخ یک نوارِ کوچک هم دارد. عدد تنها («۳۲ میلی‌ثانیه»)
     تا وقتی کنارِ عددهای دیگر نباشد معنایی ندارد؛ نوار همان مقایسه
     را بی‌خواندن انجام می‌دهد. مقیاس تا ۳۰۰ میلی‌ثانیه است، چون
     بالاتر از آن دیگر «کُند» است و فرقِ ۴۰۰ و ۸۰۰ کارِ کسی را عوض
     نمی‌کند. */
  function bar(ms) {
    var v = Math.max(0, Math.min(300, Math.round(Number(ms) || 0)));
    var pct = Math.max(4, Math.round(v / 300 * 100));
    var tone = v <= 60 ? 'fast' : (v <= 150 ? 'mid' : 'slow');
    return '<span class="pg-bar pg-' + tone + '"><i style="width:' + pct + '%"></i></span>';
  }

  function cell(r) {
    var s = seen[key(r)];
    if (!s) return '<span class="pg-chip pg-idle">بررسی نشده</span>';
    if (s.wait) return '<span class="pg-chip pg-wait">در حال بررسی…</span>';
    if (s.ok)
      return '<span class="pg-chip pg-up">زنده</span>' +
             '<span class="pg-ms">' + fmtMs(s.ms) + '</span>' + bar(s.ms);
    return '<span class="pg-chip pg-down">خاموش</span>' +
           '<span class="pg-why">' + escapeHtml(s.error || 'پاسخی نداد') + '</span>';
  }

  /* کارت‌های بالای بخش — همان زبانِ کارت‌های داشبورد، تا این بخش
     مهمانِ صفحه به نظر نرسد. چهار عدد که با یک نگاه خوانده می‌شوند:
     چندتا، چندتا زنده، چندتا خاموش، و میانگینِ پاسخ.

     میانگین فقط از زنده‌ها گرفته می‌شود؛ خاموش‌ها زمانِ پاسخ ندارند
     و واردکردنشان میانگین را بی‌معنی می‌کرد. */
  function tally() {
    var list = rows(), up = 0, down = 0, idle = 0, wait = 0, sum = 0;
    list.forEach(function (r) {
      var s = seen[key(r)];
      if (!s) { idle++; return; }
      if (s.wait) { wait++; return; }
      if (s.ok) { up++; sum += Number(s.ms) || 0; return; }
      down++;
    });
    return { n: list.length, up: up, down: down, idle: idle, wait: wait,
             avg: up ? Math.round(sum / up) : 0 };
  }

  function cards() {
    var el = document.getElementById('pingCards');
    if (!el) return;
    var t = tally();
    if (!t.n) { el.innerHTML = ''; return; }
    var card = function (tone, ic, lbl, val) {
      return '<div class="stat ' + tone + '" data-ic="' + ic + '">' +
             '<div class="lbl"><svg class="st-ic ic-' + ic + '" aria-hidden="true">' +
             '<use href="#i-' + ic + '"></use></svg> ' + lbl + '</div>' +
             '<div class="val">' + val + '</div></div>';
    };
    /* «زنده» و «خاموش» واقعاً وضعیت‌اند، پس رنگشان می‌ماند — ولی
       وقتی هیچ دستگاهی خاموش نیست، کارتِ صفر هم قرمز بود. */
    el.innerHTML =
      card('plain', 'wifi', 'همهٔ نشانی‌ها', fa(t.n)) +
      card(t.up ? 'green' : 'plain', 'done', 'زنده', fa(t.up)) +
      card(t.down ? 'red' : 'plain', 'plug', 'خاموش', fa(t.down)) +
      card('plain', 'pulse', 'میانگین پاسخ',
        t.up ? fa(t.avg) + '<span class="pg-unit">ms</span>' : '—');
  }

  /* ---------- تاریخچهٔ روزانه ----------
     نتیجهٔ هر بررسی، به ازای هر روز، در خودِ کارتابل می‌مانَد تا
     بشود گفت «این دستگاه این ماه چند روز بالا بوده».

     سه مرز، عمدی:

     یک) فقط وقتی خودت دکمه را می‌زنی. هیچ بررسیِ خودکار و دوره‌ای
     در کار نیست — یک بار همین کار شبکهٔ شرکت را خواباند و دیگر
     تکرار نمی‌شود.

     دو) یک خانه برای هر روز، نه برای هر بررسی: اگر روزی ده بار
     بزنی، همان روز یک خانه است. «بالا بود یا نه» سؤالِ روز است نه
     سؤالِ لحظه؛ و اگر یک بار در روز پایین دیده شده باشد، همان
     می‌مانَد — خبرِ بد مهم‌تر از خبرِ خوب است.

     سه) شصت روزِ آخر نگه داشته می‌شود. بیشتر از این، فقط دادهٔ
     پشتیبان را سنگین می‌کند. */
  var KEEP = 60;

  function hist() {
    if (!state.pingLog || typeof state.pingLog !== 'object') state.pingLog = {};
    return state.pingLog;
  }

  function today() {
    try {
      var t = DatePick.today();
      return t.jy + '/' + (t.jm < 10 ? '0' : '') + t.jm + '/' + (t.jd < 10 ? '0' : '') + t.jd;
    } catch (e) { return ''; }
  }

  function note(r, ok) {
    var d = today();
    if (!d) return;
    var h = hist(), k = key(r);
    var row = h[k] || (h[k] = {});
    /* یک «پایین» در روز، همان روز را پایین می‌کند. */
    row[d] = (row[d] === 0) ? 0 : (ok ? 1 : 0);
    var days = Object.keys(row).sort();
    while (days.length > KEEP) delete row[days.shift()];
  }

  /* نوارِ سی‌روزه: روزهای بی‌خبر خالی می‌مانند، نه سبز. */
  function strip(r) {
    var h = hist()[key(r)] || {};
    var days = Object.keys(h).sort().slice(-30);
    if (!days.length) return '<span class="pg-nolog">—</span>';
    var up = days.filter(function (d) { return h[d] === 1; }).length;
    var cells = days.map(function (d) {
      return '<i class="' + (h[d] ? 'is-up' : 'is-down') + '" title="' + d +
        ' — ' + (h[d] ? 'بالا' : 'پایین') + '"></i>';
    }).join('');
    return '<span class="pg-strip" title="' + fa(up) + ' روز از ' + fa(days.length) +
      ' روزِ ثبت‌شده بالا بوده">' + cells + '</span>';
  }

  /* ساعتِ آخرین بررسی. این یک بار موقعِ بازنویسی حذف شد و چون در
     صفحه گلوبالی به نامِ «when» هست، خطایی نداد — ستون
     «[object Observable]» نشان می‌داد. نامِ یکتا، خطا را بلند
     می‌کند به‌جای اینکه ساکتش کند. */
  function lastAt(r) {
    var s = seen[key(r)];
    return (s && s.at) ? s.at : '';
  }

  function render() {
    var body = document.getElementById('pingBody');
    if (!body) return;
    var list = rows();
    var html = list.map(function (r, i) {
      var st = seen[key(r)];
      var tone = !st ? '' : (st.wait ? ' is-wait' : (st.ok ? ' is-up' : ' is-down'));
      return '<tr class="pg-row' + tone + '">' +
        '<td>' + fa(i + 1) + '</td>' +
        '<td class="editable-text"><input type="text" data-pg="name" data-i="' + i +
          '" value="' + escapeHtml(r.name || '') + '" aria-label="نام"></td>' +
        '<td class="editable-text pg-ipcell"><input type="text" class="pg-ip" data-pg="host" data-i="' + i +
          '" value="' + escapeHtml(r.host || '') + '" aria-label="نشانی" data-ascii></td>' +
        '<td class="editable-text"><input type="text" data-pg="port" data-i="' + i +
          '" value="' + escapeHtml(r.port == null ? '' : String(r.port)) +
          '" aria-label="پورت" data-ascii placeholder="—"></td>' +
        '<td class="pg-state">' + cell(r) + '</td>' +
        '<td class="pg-when">' + escapeHtml(lastAt(r)) + '</td>' +
        '<td class="pg-log">' + strip(r) + '</td>' +
        '<td class="pg-acts">' +
          '<button type="button" class="btn btn-ghost btn-sm pg-one" data-i="' + i + '">پینگ</button>' +
          '<button type="button" class="btn btn-ghost btn-sm pg-tel" data-i="' + i +
            '" title="وصل شو و ببین چه می‌گوید">تلنت</button>' +
        '</td>' +
        '<td><button class="btn-del" data-pg-del="' + i + '" title="حذف این ردیف">✕</button></td>' +
      '</tr>';
    }).join('');

    body.innerHTML = (html || '<tr class="tbl-empty"><td colspan="9">' +
      '<span class="te-ic"><svg class="st-ic ic-wifi" aria-hidden="true"><use href="#i-wifi"></use></svg></span>' +
      '<div class="te-h">هنوز نشانی‌ای ثبت نشده</div>' +
      '<div class="te-p">با فرمِ پایین یک دستگاه اضافه کنید.</div>' +
      '</td></tr>');

    body.querySelectorAll('input[data-pg]').forEach(function (el) {
      el.addEventListener('change', function () {
        var i = parseInt(el.getAttribute('data-i'), 10);
        var f = el.getAttribute('data-pg');
        var row = rows()[i];
        if (!row) return;
        row[f] = f === 'port'
          ? (String(el.value).trim() === '' ? '' : (parseInt(el.value, 10) || ''))
          : el.value.trim();
        scheduleSave();
      });
    });
    body.querySelectorAll('.pg-one').forEach(function (b) {
      b.addEventListener('click', function () {
        one(parseInt(b.getAttribute('data-i'), 10));
      });
    });
    body.querySelectorAll('.pg-tel').forEach(function (b) {
      b.addEventListener('click', function () {
        openTel(parseInt(b.getAttribute('data-i'), 10));
      });
    });
    body.querySelectorAll('[data-pg-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-pg-del'), 10);
        var nm = ((rows()[i] || {}).name || (rows()[i] || {}).host || '').trim();
        delRow(rows(), i, nm ? 'نشانیِ «' + nm + '»' : 'این نشانی',
          function () { render(); scheduleSave(); });
      });
    });

    cards();

    var all = document.getElementById('pingAllBtn');
    if (all) {
      all.disabled = !list.length || busy;
      all.innerHTML = busy ? 'در حال بررسی…' : '<svg class="st-ic ic-plug" aria-hidden="true"><use href="#i-plug"></use></svg> پینگ همه';
    }
  }

  /* یک نشانی. وعده برمی‌گرداند تا پینگِ گروهی بتواند منتظرِ همه بماند. */
  function one(i) {
    var r = rows()[i];
    if (!r || !String(r.host || '').trim()) return Promise.resolve();
    var k = key(r);
    seen[k] = { wait: true };
    render();
    return fetch(KARTABL_API + '/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ host: r.host, port: r.port === '' ? null : r.port })
    }).then(function (res) { return res.json().catch(function () { return {}; }); })
      .then(function (j) {
        seen[k] = { ok: !!j.ok, ms: j.ms || 0, error: j.error || '', at: nowClock() };
        try { note(r, !!j.ok); } catch (e) { }
      })
      .catch(function () {
        seen[k] = { ok: false, ms: 0, error: 'به سرور نرسید', at: nowClock() };
        /* «به سرور نرسید» یعنی خودِ کارتابل آفلاین است، نه این‌که
           دستگاه پایین باشد. این را در تاریخچه نمی‌نویسیم. */
      })
      .then(function () { try { scheduleSave(); } catch (e) { } render(); });
  }

  /* ---------- تلنت ----------
     «telnet IP PORT» در عمل یعنی: وصل شو، شاید یک خط بفرست، و ببین
     آن‌طرف چه می‌گوید. پایانهٔ زنده نیست و عمداً هم نیست — یک
     رفت‌وبرگشت و قطع. برای «این پورت چه می‌گوید؟» همین کافی است و
     نشستِ بازِ روی سرور نمی‌خواهد. */
  var tel = null;

  function telBox() {
    if (tel) return tel;
    tel = document.createElement('div');
    tel.className = 'tl-ov';
    tel.hidden = true;
    tel.innerHTML =
      '<div class="tl" role="dialog" aria-modal="true" aria-labelledby="tl-h">' +
        '<div class="tl-h" id="tl-h">تلنت</div>' +
        '<div class="tl-sub"></div>' +
        '<label class="tl-lbl" for="tlSend">خطی که فرستاده می‌شود (اختیاری)</label>' +
        '<input type="text" id="tlSend" class="tl-in" data-ascii ' +
          'placeholder="خالی بگذارید تا فقط بنرِ دستگاه را ببینید" ' +
          'autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other">' +
        '<div class="tl-steps" aria-live="polite"></div>' +
        '<pre class="tl-out" aria-live="polite"></pre>' +
        '<div class="tl-f">' +
          '<button type="button" class="btn btn-ghost btn-sm tl-x">بستن</button>' +
          '<button type="button" class="btn btn-brass btn-sm tl-go">اتصال</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(tel);
    tel.addEventListener('click', function (e) {
      if (e.target.closest('.tl-x') || e.target === tel) {
        if (telStop) telStop();
        tel.hidden = true;
        return;
      }
      if (e.target.closest('.tl-go')) run();
    });
    tel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (telStop) telStop(); tel.hidden = true; }
      if (e.key === 'Enter' && e.target.id === 'tlSend') { e.preventDefault(); run(); }
    });
    return tel;
  }

  var telRow = null;

  function openTel(i) {
    var r = rows()[i];
    if (!r) return;
    telRow = r;
    var el = telBox();
    el.querySelector('.tl-sub').textContent =
      (r.name ? r.name + ' — ' : '') + r.host + (r.port ? ':' + r.port : '');
    el.querySelector('.tl-out').textContent = '';
    el.querySelector('.tl-out').className = 'tl-out';
    clearSteps(el);
    el.hidden = false;
    try { el.querySelector('#tlSend').focus(); } catch (e) { }
  }

  /* اتصالِ زنده: هرچه می‌رسد همان لحظه روی صفحه می‌آید.

     با یک جوابِ یک‌جا، دستگاهی که دو ثانیه بعد حرف می‌زند اصلاً
     دیده نمی‌شد — یا بدتر، نیمه‌کاره دیده می‌شد. حالا جریان خوانده
     می‌شود و هر تکه چسبانده می‌شود، و تا وقتی کاربر پایینِ قاب است
     خودش می‌لغزد؛ اگر بالا رفته باشد و داشته باشد می‌خوانَد، دیگر
     زیرِ دستش نمی‌پرد. */
  var telStop = null;

  /* ---------- مرحله‌ها ----------
     سرور کنارِ متنِ خامِ دستگاه، مرحله‌هایش را هم می‌فرستد: هر مرحله
     یک خط که با نویسهٔ ۰x1E شروع می‌شود و بدنه‌اش JSON است. این
     نویسه از دادهٔ دستگاه پاک می‌شود، پس هرچه با آن شروع شود حتماً
     مالِ ماست و قاطی نمی‌شود.

     هر مرحله یک سطر دارد و سطرش سرِ جای خودش به‌روز می‌شود — نه
     اینکه ده بار تکرار شود. سطری که روی «در جریان» بماند، همان
     جایی است که کار گیر کرده. */
  var ICON = { run: '◴', ok: '✓', bad: '✕', skip: '–' };

  function clearSteps(el) {
    var box = el.querySelector('.tl-steps');
    if (!box) return;
    box.innerHTML = '';
    box.classList.remove('on');
    box._rows = null;
  }

  function faMs(ms) {
    var n = Number(ms) || 0;
    if (n < 1000) return fa(n) + ' م‌ث';
    return fa((Math.round(n / 100) / 10).toFixed(1)).replace('.', '٫') + ' ثانیه';
  }

  function putStep(el, ev) {
    var box = el.querySelector('.tl-steps');
    if (!box) return;
    box.classList.add('on');
    if (!box._rows) box._rows = {};
    var row = box._rows[ev.id];
    if (!row) {
      row = document.createElement('div');
      row.innerHTML = '<span class="tl-st-ic"></span><span class="tl-st-t"></span>' +
                      '<span class="tl-st-n"></span><span class="tl-st-ms"></span>';
      box.appendChild(row);
      box._rows[ev.id] = row;
    }
    row.className = 'tl-st is-' + (ev.st || 'run');
    row.querySelector('.tl-st-ic').textContent = ICON[ev.st] || '◴';
    row.querySelector('.tl-st-t').textContent = ev.t || '';
    row.querySelector('.tl-st-n').textContent = ev.note || '';
    row.querySelector('.tl-st-n').title = ev.note || '';
    row.querySelector('.tl-st-ms').textContent = faMs(ev.ms);
  }

  /* مرحله‌ای که خودِ صفحه می‌سازد (قطعِ کاربر، نرسیدن به سرور) */
  function ownStep(el, id, st, t, note, t0) {
    putStep(el, { id: id, st: st, t: t, note: note || '', ms: Date.now() - t0 });
  }

  /* جدا کردنِ مرحله‌ها از متنِ خام. متنِ خام ممکن است خودش خطِ
     ناتمام داشته باشد، پس هرچه مانده نگه داشته می‌شود تا تکهٔ
     بعدی. */
  function split(el, buf, out) {
    for (;;) {
      var i = buf.indexOf('\u001e');
      if (i < 0) { if (buf) raw(out, buf); return ''; }
      if (i > 0) { raw(out, buf.slice(0, i)); buf = buf.slice(i); }
      var nl = buf.indexOf('\n');
      if (nl < 0) return buf;                     /* مرحلهٔ نیمه‌رسیده */
      var one = buf.slice(1, nl);
      buf = buf.slice(nl + 1);
      try { putStep(el, JSON.parse(one)); } catch (e) { }
    }
  }

  function raw(out, txt) {
    var stick = out.scrollTop + out.clientHeight >= out.scrollHeight - 24;
    out.textContent += txt;
    if (stick) out.scrollTop = out.scrollHeight;
  }

  function run() {
    if (!telRow) return;
    var el = telBox();
    var out = el.querySelector('.tl-out');
    var go = el.querySelector('.tl-go');
    var port = parseInt(telRow.port, 10);
    if (!port) {
      out.className = 'tl-out is-bad';
      out.textContent = 'این نشانی پورت ندارد. تلنت بی پورت معنا ندارد — پورتش را در جدول بنویسید.';
      return;
    }
    if (telStop) { telStop(); return; }

    clearSteps(el);
    out.className = 'tl-out is-ok';
    out.textContent = '';
    go.textContent = 'قطع';

    var t0 = Date.now();
    var ac = (typeof AbortController === 'function') ? new AbortController() : null;
    var over = function (cls) {
      telStop = null;
      go.textContent = 'اتصال';
      if (cls) out.className = 'tl-out ' + cls;
      /* کار که تمام شد، هیچ مرحله‌ای نباید تپنده بماند: مرحله‌ای که
         به سرانجام نرسیده، نیمه‌کاره مانده و همان را می‌گوید. */
      [].forEach.call(el.querySelectorAll('.tl-st.is-run'), function (row) {
        row.className = 'tl-st is-skip';
        row.querySelector('.tl-st-ic').textContent = ICON.skip;
      });
    };
    telStop = function () {
      try { if (ac) ac.abort(); } catch (e) { }
      ownStep(el, 'cut', 'bad', 'شما قطع کردید', '', t0);
      over('');
    };

    fetch(KARTABL_API + '/telnet/live', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ host: telRow.host, port: port,
                             send: el.querySelector('#tlSend').value || '' }),
      signal: ac ? ac.signal : undefined
    }).then(function (res) {
      if (!res.ok || !res.body || !res.body.getReader) {
        return res.text().then(function (txt) {
          try { txt = (JSON.parse(txt) || {}).error || txt; } catch (e) { }
          ownStep(el, 'net', 'bad', txt || 'وصل نشد', '', t0);
          out.className = 'tl-out is-bad';
          out.textContent = txt || 'وصل نشد';
          over('');
        });
      }
      var reader = res.body.getReader();
      var dec = new TextDecoder('utf-8');
      var buf = '';
      var pump = function () {
        return reader.read().then(function (r) {
          if (r.done) { buf = split(el, buf, out); over(''); return; }
          buf = split(el, buf + dec.decode(r.value, { stream: true }), out);
          return pump();
        });
      };
      return pump();
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      ownStep(el, 'net', 'bad', 'به سرور نرسید', '', t0);
      over('');
    });
  }

  function nowClock() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return fa(p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()));
  }

  /* همه با هم. هر ردیف جوابِ خودش را که گرفت تازه می‌شود. */
  function all() {
    if (busy) return Promise.resolve();
    busy = true;
    render();
    var list = rows();
    var jobs = [];
    for (var i = 0; i < list.length; i++) jobs.push(one(i));
    return Promise.all(jobs).then(function () { busy = false; render(); });
  }

  function add() {
    var n = document.getElementById('pgNewName');
    var h = document.getElementById('pgNewHost');
    var o = document.getElementById('pgNewPort');
    if (!h || !String(h.value).trim()) { if (h) h.focus(); return; }
    rows().push({
      name: n ? n.value.trim() : '',
      host: h.value.trim(),
      port: (o && String(o.value).trim() !== '') ? (parseInt(o.value, 10) || '') : ''
    });
    if (n) n.value = '';
    h.value = '';
    if (o) o.value = '';
    render();
    scheduleSave();
    if (n) n.focus();
  }

  function wire() {
    var a = document.getElementById('pingAllBtn');
    if (a && !a.__pg) { a.__pg = 1; a.addEventListener('click', all); }
    var b = document.getElementById('pgAddBtn');
    if (b && !b.__pg) { b.__pg = 1; b.addEventListener('click', add); }
    ['pgNewName', 'pgNewHost', 'pgNewPort'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.__pg) {
        el.__pg = 1;
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
      }
    });
    render();
  }

  /* اگر کاربر پیش از نخستین تازه‌سازی روی همین بخش برود، جدول
     خالی می‌مانْد. یک شنوندهٔ واحد روی document، نه یکی به ازای
     هر دکمه: دکمه‌ها با بازسازیِ صفحه عوض می‌شوند. */
  document.addEventListener('click', function (e) {
    var n = e.target.closest ? e.target.closest('.navbtn[data-view="ping"]') : null;
    if (n) setTimeout(wire, 0);
  });

  return { render: render, wire: wire, all: all, one: one, rows: rows };
})();
