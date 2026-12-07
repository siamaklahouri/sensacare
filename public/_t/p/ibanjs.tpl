/* ==================== شبا، کارت، حساب ====================
   سه کاری که در هر واحدِ مالی روزی چند بار تکرار می‌شود: یک شبا
   درست است یا نه، مالِ کدام بانک است، و این شمارهٔ کارت مالِ کجاست.

   همه‌اش این‌جا و بی اینترنت انجام می‌شود، چون هر سه ریاضی‌اند نه
   استعلامی: شبا یک رقمِ کنترلی دارد (mod-97 استاندارد IBAN)، کارت
   رقمِ کنترلیِ لوهن، و کدِ بانک سه رقمِ اولِ خودِ شباست.

   و یک مرزِ روشن، چون پای پول در میان است:

   «این شبا درست است و مالِ بانکِ فلان است» را می‌شود ثابت کرد و
   این‌جا ثابت می‌شود.

   «نامِ صاحبِ این شبا چیست» را نمی‌شود — آن استعلام از سامانهٔ بانک
   مرکزی است، کلیدِ پولی می‌خواهد و از مرورگر در نمی‌آید. ادعایش را
   هم نمی‌کنیم.

   «شمارهٔ حساب را به شبا تبدیل کن» بینِ این دو است: قاعدهٔ استاندارد
   برای بیشترِ بانک‌ها جواب می‌دهد، ولی چند بانک شمارهٔ حسابشان را
   پیش از ساختنِ شبا جابه‌جا می‌کنند. پس نتیجه ساخته می‌شود، با رقمِ
   کنترلیِ درست، و کنارش نوشته می‌شود که پیش از انتقالِ پول باید از
   خودِ بانک تأیید شود. یک شبا که «شکلش درست است» با «مالِ حسابِ
   توست» یکی نیست. */
window.IBAN = (function () {
  "use strict";

  /* ---------- بانک‌ها ----------
     سه رقمِ اولِ شبا. بانک‌هایی که ادغام شده‌اند هم می‌مانند: شبای
     قدیمی سال‌ها در فاکتورها و قراردادها هست و باید خوانده شود. */
  var BANKS = {
    '010': 'بانک مرکزی',           '011': 'صنعت و معدن',
    '012': 'ملت',                  '013': 'رفاه کارگران',
    '014': 'مسکن',                 '015': 'سپه',
    '016': 'کشاورزی',              '017': 'ملی ایران',
    '018': 'تجارت',                '019': 'صادرات ایران',
    '020': 'توسعه صادرات',         '021': 'پست بانک',
    '022': 'توسعه تعاون',          '051': 'مؤسسهٔ اعتباری توسعه',
    '052': 'قوامین (در سپه ادغام شد)',
    '053': 'کارآفرین',             '054': 'پارسیان',
    '055': 'اقتصاد نوین',          '056': 'سامان',
    '057': 'پاسارگاد',             '058': 'سرمایه',
    '059': 'سینا',                 '060': 'قرض‌الحسنهٔ مهر ایران',
    '061': 'شهر',                  '062': 'آینده',
    '063': 'انصار (در سپه ادغام شد)',
    '064': 'گردشگری',              '065': 'حکمت ایرانیان (در سپه ادغام شد)',
    '066': 'دی',                   '069': 'ایران زمین',
    '070': 'قرض‌الحسنهٔ رسالت',    '073': 'کوثر',
    '075': 'خاورمیانه',            '078': 'ملل',
    '080': 'نور',                  '090': 'مهر اقتصاد (در سپه ادغام شد)',
    '095': 'ایران و ونزوئلا'
  };

  /* شش رقمِ اولِ کارت. فهرست دستی است و هر چه این‌جا نباشد، صریح
     «شناخته نشد» گفته می‌شود — نه یک حدسِ نزدیک. */
  var BINS = {
    '603799': 'ملی ایران',      '589210': 'سپه',
    '627648': 'توسعه صادرات',   '207177': 'توسعه صادرات',
    '627961': 'صنعت و معدن',    '603770': 'کشاورزی',
    '639217': 'کشاورزی',        '628023': 'مسکن',
    '627760': 'پست بانک',       '502908': 'توسعه تعاون',
    '627412': 'اقتصاد نوین',    '622106': 'پارسیان',
    '639194': 'پارسیان',        '627884': 'پارسیان',
    '502229': 'پاسارگاد',       '639347': 'پاسارگاد',
    '627488': 'کارآفرین',       '502910': 'کارآفرین',
    '621986': 'سامان',          '639346': 'سینا',
    '639607': 'سرمایه',         '502806': 'شهر',
    '504706': 'شهر',            '502938': 'دی',
    '603769': 'صادرات ایران',   '610433': 'ملت',
    '991975': 'ملت',            '627353': 'تجارت',
    '585983': 'تجارت',          '589463': 'رفاه کارگران',
    '627381': 'انصار (سپه)',    '639599': 'قوامین (سپه)',
    '505785': 'ایران زمین',     '636214': 'آینده',
    '636949': 'حکمت ایرانیان',  '505416': 'گردشگری',
    '606373': 'قرض‌الحسنهٔ مهر ایران',
    '505801': 'کوثر',           '606256': 'ملل',
    '504172': 'قرض‌الحسنهٔ رسالت', '507677': 'نور',
    '628157': 'اعتباری توسعه'
  };

  /* ---------- پاک‌سازی ---------- */
  function digits(v) {
    return String(v == null ? '' : v)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[^0-9]/g, '');
  }
  function clean(v) {
    var s = String(v == null ? '' : v).toUpperCase()
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[^0-9A-Z]/g, '');
    return s;
  }

  /* ---------- mod-97 ----------
     عددِ بیست‌وشش‌رقمی در جاوااسکریپت جا نمی‌شود، پس تکه‌تکه. */
  function mod97(s) {
    var r = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      var v = (c >= 48 && c <= 57) ? (c - 48) : (c - 55);   /* 0-9 یا A-Z */
      r = (v > 9) ? (r * 100 + v) % 97 : (r * 10 + v) % 97;
    }
    return r;
  }

  /* ---------- خواندنِ شبا ---------- */
  function check(v) {
    var s = clean(v);
    if (s.indexOf('IR') === 0) s = s.slice(2);
    s = s.replace(/^IR/, '');
    if (!/^[0-9]+$/.test(s)) return { ok: false, why: 'شبا جز «IR» و رقم چیزی ندارد' };
    if (s.length !== 24)
      return { ok: false, why: 'شبا باید ۲۴ رقم بعد از IR داشته باشد — این ' +
               fa(s.length) + ' رقم است', len: s.length };
    /* چهار نویسهٔ اولِ خودِ شبا می‌رود ته: «IR» و دو رقمِ کنترلی. چون
       «s» از همان اول بی IR است، یعنی دو رقمِ اولش. و IR در این
       حساب ۱۸ و ۲۷ است (I هجدهمین حرف، R بیست‌وهفتمین). */
    var rearranged = s.slice(2) + '1827' + s.slice(0, 2);
    var ok = mod97(rearranged) === 1;
    var code = s.slice(2, 5);
    var acc = s.slice(5).replace(/^0+/, '') || '0';
    return {
      ok: ok,
      why: ok ? '' : 'رقمِ کنترلی نمی‌خواند — یک رقمش اشتباه تایپ شده',
      iban: 'IR' + s,
      pretty: pretty('IR' + s),
      code: code,
      bank: BANKS[code] || '',
      account: acc
    };
  }

  function pretty(v) {
    var s = clean(v);
    return s.replace(/(.{4})/g, '$1 ').trim();
  }

  /* ---------- ساختنِ شبا از شمارهٔ حساب ----------
     این تابع هست ولی هیچ دکمه‌ای در صفحه صدایش نمی‌زند، و این عمدی
     است.

     قاعده‌اش «کدِ بانک + صفرِ پرکننده + شمارهٔ حساب» است و برای
     بیشترِ بانک‌ها جواب می‌دهد — ولی نه برای همه. چند بانک شمارهٔ
     حساب را پیش از ساختنِ شبا جابه‌جا می‌کنند (شعبه و نوعِ حساب و
     سریال را به ترتیبِ دیگری می‌چینند)، و آن‌جا این قاعده شبایی
     می‌سازد که رقمِ کنترلی‌اش درست است و مالِ حسابِ دیگری است.

     اولین کاربری که امتحانش کرد همین را دید. و ابزاری که گاهی
     شمارهٔ حسابِ اشتباه می‌دهد، از نبودنش بدتر است: هشدار کنارش هم
     کافی نیست، چون چیزی که روی صفحه ساخته شده و رقمِ کنترلیِ درست
     دارد، درست به نظر می‌رسد.

     پس جایش در صفحه چیزی نشست که دقیق است: شبا را از بانک بگیر، و
     این‌جا فقط بسنج که شمارهٔ حسابِ داخلش همانی است که می‌شناسی.
     این مقایسه حدس ندارد، چون شمارهٔ حساب واقعاً داخلِ خودِ شبا
     نوشته شده.

     خودِ تابع می‌ماند چون آزمون با آن شبای درست می‌سازد تا
     بررسی‌کننده را بسنجد — ساختنِ شبا برای آزمون، نه برای کاربر. */
  function build(code, account) {
    var c = digits(code);
    var a = digits(account);
    if (c.length !== 3 || !BANKS[c]) return { ok: false, why: 'بانک انتخاب نشده' };
    if (!a) return { ok: false, why: 'شمارهٔ حساب را بنویس' };
    if (a.length > 19) return { ok: false, why: 'شمارهٔ حساب از ۱۹ رقم بیشتر است' };
    var bban = c + new Array(19 - a.length + 1).join('0') + a;
    /* رقمِ کنترلی: ۹۸ منهای باقی‌ماندهٔ همان رشته با «۰۰» ته‌اش. */
    var k = 98 - mod97(bban + '1827' + '00');
    var kk = (k < 10 ? '0' : '') + k;
    var iban = 'IR' + kk + bban;
    return { ok: true, iban: iban, pretty: pretty(iban), bank: BANKS[c] };
  }

  /* ---------- شبا با شمارهٔ حساب می‌خواند؟ ----------
     صفرهای ابتدای هر دو طرف برداشته می‌شوند: بانک‌ها شمارهٔ حساب را
     گاهی با صفر می‌نویسند و گاهی بی آن، و «۰۰۱۲۳» با «۱۲۳» یک حساب
     است. */
  function match(ibanText, accountText) {
    var r = check(ibanText);
    if (!r.ok) return { ok: false, why: r.why || 'شبا درست نیست' };
    var a = digits(accountText).replace(/^0+/, '');
    if (!a) return { ok: false, why: 'شمارهٔ حساب را بنویس' };
    var inside = String(r.account || '').replace(/^0+/, '');
    return {
      ok: true, same: inside === a, account: inside, given: a,
      bank: r.bank, code: r.code, pretty: r.pretty, iban: r.iban
    };
  }

  /* ---------- کارت ---------- */
  function luhn(s) {
    var sum = 0;
    for (var i = 0; i < s.length; i++) {
      var d = +s.charAt(s.length - 1 - i);
      if (i % 2) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
    }
    return sum % 10 === 0;
  }

  function card(v) {
    var s = digits(v);
    if (s.length !== 16)
      return { ok: false, why: 'شمارهٔ کارت ۱۶ رقم است — این ' + fa(s.length) + ' رقم است' };
    var ok = luhn(s);
    var bin = s.slice(0, 6);
    return {
      ok: ok,
      why: ok ? '' : 'رقمِ کنترلی نمی‌خواند — یک رقمش اشتباه تایپ شده',
      card: s,
      pretty: s.replace(/(.{4})/g, '$1 ').trim(),
      bin: bin,
      bank: BINS[bin] || ''
    };
  }

  /* ---------- نما ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    try { return escapeHtml(String(s == null ? '' : s)); }
    catch (e) { return String(s == null ? '' : s).replace(/[&<>"]/g, ''); }
  }
  /* نشانیِ حساب و کارت با رقمِ لاتین می‌ماند: «۶۰۳۷» را کسی در
     اپلیکیشنِ بانک تایپ نمی‌کند و کپی‌کردنش هم دردسر می‌شود. */
  function copyBtn(v) {
    return '<button type="button" class="btn btn-ghost btn-sm ib-copy" data-ib-copy="' +
           esc(v) + '">کپی</button>';
  }

  function line(r, kind) {
    if (!r.ok)
      return '<div class="ib-bad">✕ ' + esc(r.why || 'درست نیست') + '</div>';
    var who = r.bank
      ? '<div class="ib-bank"><svg class="st-ic ic-bank" aria-hidden="true"><use href="#i-bank"></use></svg> بانکِ <b>' + esc(r.bank) + '</b></div>'
      : '<div class="ib-bank ib-unknown">بانکش در فهرستِ ما نیست — ' +
        (kind === 'card' ? 'شش رقمِ اول: ' + esc(r.bin) : 'کدِ بانک: ' + esc(r.code)) + '</div>';
    var extra = kind === 'card' ? ''
      : '<div class="ib-acc">شمارهٔ حساب: <b dir="ltr">' + esc(r.account) + '</b></div>';
    return '<div class="ib-ok">✓ درست است</div>' +
           '<div class="ib-num" dir="ltr">' + esc(r.pretty) + '</div>' + who + extra +
           '<div class="ib-acts">' + copyBtn(kind === 'card' ? r.card : r.iban) + '</div>';
  }

  function show(id, html) {
    var el = $(id);
    if (el) el.innerHTML = html;
  }

  function doCheck() {
    var v = ($('ibIban') || {}).value || '';
    if (!digits(v).length) return show('ibOut', '');
    show('ibOut', line(check(v), 'iban'));
  }
  function doCard() {
    var v = ($('ibCard') || {}).value || '';
    if (!digits(v).length) return show('ibCardOut', '');
    show('ibCardOut', line(card(v), 'card'));
  }
  function doMatch() {
    var iv = ($('ibMIban') || {}).value || '';
    var av = ($('ibAcc') || {}).value || '';
    if (!digits(iv).length && !digits(av).length) return show('ibMakeOut', '');
    if (!digits(iv).length || !digits(av).length)
      return show('ibMakeOut', '<div class="ib-wait">هر دو را بنویس تا بسنجم.</div>');
    var r = match(iv, av);
    if (!r.ok) return show('ibMakeOut', '<div class="ib-bad">✕ ' + esc(r.why) + '</div>');
    if (r.same)
      return show('ibMakeOut',
        '<div class="ib-ok">✓ می‌خواند — شمارهٔ حسابِ داخلِ این شبا همین است</div>' +
        '<div class="ib-bank"><svg class="st-ic ic-bank" aria-hidden="true"><use href="#i-bank"></use></svg> بانکِ <b>' + esc(r.bank || '—') + '</b></div>' +
        '<div class="ib-acts">' + copyBtn(r.iban) + '</div>');
    show('ibMakeOut',
      '<div class="ib-bad">✕ نمی‌خواند</div>' +
      '<div class="ib-acc">شمارهٔ حسابِ داخلِ شبا: <b dir="ltr">' + esc(r.account) + '</b></div>' +
      '<div class="ib-acc">آن‌چه تو نوشتی: <b dir="ltr">' + esc(r.given) + '</b></div>' +
      '<div class="ib-bank">این شبا مالِ بانکِ <b>' + esc(r.bank || '—') + '</b> است.</div>');
  }

  /* ---------- فهرستی ---------- */
  function bulk() {
    var box = $('ibBulk');
    var tab = $('ibBulkTab');
    if (!box || !tab) return;
    var lines = String(box.value || '').split(/[\r\n,؛;]+/)
      .map(function (x) { return x.trim(); }).filter(Boolean);
    if (!lines.length) {
      tab.innerHTML = '';
      show('ibBulkCount', '');
      var c0 = $('ibBulkCount');
      if (c0) c0.textContent = '';
      return;
    }
    var good = 0;
    var rows = lines.slice(0, 500).map(function (raw, i) {
      var d = digits(raw);
      var isCard = d.length === 16 && !/ir/i.test(raw);
      var r = isCard ? card(raw) : check(raw);
      if (r.ok) good++;
      return '<tr class="' + (r.ok ? '' : 'ib-row-bad') + '">' +
        '<td>' + fa(i + 1) + '</td>' +
        '<td dir="ltr" class="ib-cell-num">' + esc(r.ok ? r.pretty : raw) + '</td>' +
        '<td>' + (isCard ? 'کارت' : 'شبا') + '</td>' +
        '<td>' + (r.ok ? '<span class="ib-yes">درست</span>'
                       : '<span class="ib-no">' + esc(r.why || 'نادرست') + '</span>') + '</td>' +
        '<td>' + esc(r.bank || '—') + '</td>' +
        '<td dir="ltr">' + esc(isCard ? '' : (r.account || '')) + '</td>' +
      '</tr>';
    }).join('');

    tab.innerHTML =
      '<thead><tr><th>#</th><th>شماره</th><th>نوع</th><th>وضعیت</th>' +
      '<th>بانک</th><th>شمارهٔ حساب</th></tr></thead><tbody>' + rows + '</tbody>';
    var c = $('ibBulkCount');
    if (c) c.textContent = fa(lines.length) + ' خط · ' + fa(good) + ' درست · ' +
      fa(lines.length - good) + ' نادرست';
  }

  var wired = false;
  function wire() {
    if (wired) return;
    [['ibIban', doCheck], ['ibCard', doCard],
     ['ibAcc', doMatch], ['ibMIban', doMatch]].forEach(function (p) {
      var el = $(p[0]);
      if (el) el.addEventListener('input', p[1]);
    });
    var go = $('ibBulkGo');
    if (go) go.addEventListener('click', bulk);
    var cl = $('ibBulkClear');
    if (cl) cl.addEventListener('click', function () {
      var b = $('ibBulk');
      if (b) b.value = '';
      bulk();
    });
    var sec = $('view-iban');
    if (sec) sec.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ib-copy]');
      if (!b) return;
      var v = b.getAttribute('data-ib-copy');
      try {
        navigator.clipboard.writeText(v);
        var was = b.textContent;
        b.textContent = 'کپی شد';
        setTimeout(function () { b.textContent = was; }, 1200);
      } catch (err) { }
    });
    wired = true;
  }

  return { check: check, build: build, match: match, card: card, pretty: pretty,
           wire: wire, bulk: bulk,
           banks: BANKS, bins: BINS, luhn: luhn, mod97: mod97, digits: digits };
})();

try {
  if (document.getElementById('view-iban')) IBAN.wire();
} catch (e) { console.error('[شبا]', e); }
