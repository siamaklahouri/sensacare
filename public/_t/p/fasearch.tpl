/* ==================== جست‌وجوی فارسی ====================
   جست‌وجوی «عینِ همان حروف» در فارسی کار نمی‌کند. پنج چیز سرِ راه
   است و هر پنج‌تا این‌جا برداشته می‌شود:

   یک) نیم‌فاصله. «آی‌پی» و «آی پی» و «آیپی» یک کلمه‌اند و کاربر هر
   سه را می‌نویسد.

   دو) اعراب و کسرهٔ اضافه. عنوانِ «تنظیمِ آی‌پیِ ثابت» کسره دارد،
   ولی کسی «تنظیم» را با کسره نمی‌نویسد.

   سه) ی و ک عربی، ة، أ و إ و آ. یک کیبورد عربی کافی است تا هیچ
   چیزی پیدا نشود.

   چهار) رقمِ فارسی و لاتین. «۴۴۳» و «443» یک عددند.

   پنج) چندکلمه‌ای بودن. «ip ثابت» باید ردیفی را پیدا کند که هر دو
   کلمه را دارد، حتی اگر پشتِ سرِ هم نباشند — این مهم‌ترینشان است و
   جست‌وجوی زیررشته‌ای هیچ‌وقت انجامش نمی‌دهد.

   و یک چیزِ ششم که از جست‌وجو «هوشمند» می‌سازد: چند جفتِ هم‌معنیِ
   پرتکرار. کسی که «رمز» می‌نویسد دنبالِ سطری است که «password»
   دارد، و برعکس. فهرست کوتاه و دستی است، نه فرهنگِ لغت. */
window.FASEARCH = (function () {
  "use strict";

  var ZW = /[​‌‍‎‏‪-‮⁦-⁩]/g;
  var DIAC = /[ً-ْٰـ]/g;
  var GLUE = /[\s\-_.:/\\()\[\]{}،,;؛'"«»|+*?!]+/g;

  function norm(v) {
    var s = String(v == null ? '' : v).toLowerCase();
    s = s.replace(ZW, ' ').replace(DIAC, '');
    s = s.replace(/[يئى]/g, 'ی').replace(/[كک]/g, 'ک')
         .replace(/[ةۀ]/g, 'ه').replace(/[أإآا]/g, 'ا').replace(/ؤ/g, 'و');
    s = s.replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
    s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    return s.replace(GLUE, ' ').replace(/\s+/g, ' ').trim();
  }

  /* شکلِ بی‌فاصله: «آی پی» و «آیپی» را یکی می‌کند. */
  function tight(v) { return norm(v).replace(/ /g, ''); }

  /* هم‌معنی‌ها، دوطرفه. هر چه این‌جا باشد، هر دو سرش هم‌دیگر را
     پیدا می‌کنند. */
  var PAIRS = [
    ['ip', 'ایپی'], ['ip', 'ادرس'], ['dns', 'دیانس'], ['ping', 'پینگ'],
    ['password', 'رمز'], ['password', 'پسورد'], ['user', 'کاربر'], ['user', 'یوزر'],
    ['backup', 'بکاپ'], ['backup', 'پشتیبان'], ['restore', 'بازیابی'], ['restore', 'ریاستور'],
    ['network', 'شبکه'], ['disk', 'دیسک'], ['drive', 'درایو'], ['service', 'سرویس'],
    ['firewall', 'فایروال'], ['port', 'پورت'], ['printer', 'پرینتر'], ['printer', 'چاپگر'],
    ['mac', 'مک'], ['domain', 'دامنه'], ['server', 'سرور'], ['switch', 'سوییچ'],
    ['router', 'روتر'], ['log', 'لاگ'], ['update', 'بهروزرسانی'], ['share', 'اشتراک'],
    ['group', 'گروه'], ['certificate', 'گواهی'], ['ssl', 'گواهی'], ['vlan', 'ولن'],
    ['memory', 'رم'], ['ram', 'رم'], ['cpu', 'پردازنده'], ['restart', 'ریاستارت'],
    ['reboot', 'ریاستارت'], ['dhcp', 'دیاچسیپی'], ['remote', 'ریموت'], ['file', 'فایل'],
    ['folder', 'پوشه'], ['windows', 'ویندوز'], ['linux', 'لینوکس'], ['mikrotik', 'میکروتیک'],
    ['cisco', 'سیسکو'], ['sql', 'دیتابیس'], ['database', 'دیتابیس'],
    ['dns', 'دیاناس'], ['dns', 'دیانس'], ['new', 'جدید'], ['جدید', 'تازه'],
    ['change', 'تغییر'], ['تغییر', 'عوض'], ['set', 'تنظیم'], ['delete', 'حذف'],
    ['list', 'فهرست'], ['check', 'بررسی'], ['test', 'ازمون'], ['vpn', 'ویپیان'],
    ['wifi', 'وایفای'], ['mail', 'ایمیل'], ['email', 'ایمیل'], ['rdp', 'ریموت']
  ];

  var SYN = {};
  PAIRS.forEach(function (p) {
    var a = tight(p[0]), b = tight(p[1]);
    (SYN[a] = SYN[a] || []).push(b);
    (SYN[b] = SYN[b] || []).push(a);
  });

  /* عبارتِ داخلِ گیومه عینِ خودش جست‌وجو می‌شود. */
  function terms(q) {
    var s = String(q == null ? '' : q);
    var out = [], m;
    var re = /"([^"]+)"|«([^»]+)»/g;
    while ((m = re.exec(s))) {
      var exact = norm(m[1] || m[2]);
      if (exact) out.push({ v: exact, exact: true });
    }
    s = s.replace(re, ' ');
    norm(s).split(' ').forEach(function (w) {
      if (w) out.push({ v: w, exact: false });
    });
    return out;
  }

  /* یک واژه در یک متن هست؟ هم با فاصله، هم بی‌فاصله، هم با
     هم‌معنی‌هایش.
     خروجی: ۰ یعنی سرِ یک کلمه پیدا شد، ۱ یعنی وسطِ کلمه، و ۱- یعنی
     نبود. فرقشان برای ترتیبِ نتیجه‌هاست: «پی» در «آی‌پی» سرِ کلمه
     است و در «پینگ» وسطِ کلمه؛ اولی را آدم خواسته، دومی تصادفی
     است. */
  function at(flat, w) {
    var i = flat.indexOf(w);
    while (i >= 0) {
      if (i === 0 || flat.charAt(i - 1) === ' ') return 0;
      i = flat.indexOf(w, i + 1);
    }
    return flat.indexOf(w) >= 0 ? 1 : -1;
  }

  function has(flat, squeezed, t) {
    var r = at(flat, t.v);
    if (r >= 0) return r;
    var tv = t.v.replace(/ /g, '');
    if (squeezed.indexOf(tv) >= 0) return 1;
    if (t.exact) return -1;
    var alt = SYN[tv];
    if (!alt) return -1;
    for (var i = 0; i < alt.length; i++) {
      var k = at(flat, alt[i]);
      if (k >= 0) return k;
      if (squeezed.indexOf(alt[i]) >= 0) return 1;
    }
    return -1;
  }

  /* چند متن (عنوان، دسته، متنِ اصلی) و چند واژه.
     خروجی: امتیاز — هرچه کمتر، بالاتر. منفی یعنی اصلاً نخواند.
     عنوان از متنِ اصلی مهم‌تر است: کسی که «پینگ» می‌نویسد اول
     دنبالِ دستوری است که نامش پینگ است، نه دستوری که کلمهٔ پینگ
     لای متنش آمده. */
  function place(flat, sq, t) {
    for (var j = 0; j < flat.length; j++) {
      var k = has(flat[j], sq[j], t);
      if (k >= 0) return j * 2 + k;
    }
    return -1;
  }

  function score(fields, ts) {
    if (!ts.length) return 0;
    var flat = [], sq = [], i;
    for (i = 0; i < fields.length; i++) {
      var f = norm(fields[i]);
      flat.push(f);
      sq.push(f.replace(/ /g, ''));
    }

    /* اول کلِ عبارت را یک‌جا امتحان می‌کنیم: «دی ان اس» سه واژهٔ
       بی‌معنی است، ولی سرِ هم «دیاناس» همان dns است. */
    if (ts.length > 1) {
      var whole = { v: ts.map(function (t) { return t.v; }).join(' '), exact: false };
      var w = place(flat, sq, whole);
      if (w >= 0) return w;
    }

    /* واژه‌واژه. یک پله بدتر از وقتی که کلِ عبارت یک‌جا پیدا شده
       باشد: «آی پی» که سرِ هم در عنوان آمده، از «پی»ی که اتفاقی
       اولِ «پینگ» است جلوتر می‌نشیند. */
    var best = 0;
    for (i = 0; i < ts.length; i++) {
      var p = place(flat, sq, ts[i]);
      if (p < 0) return -1;
      if (p > best) best = p;
    }
    return ts.length > 1 ? best + 1 : best;
  }

  function match(fields, ts) { return score(fields, ts) >= 0; }

  return { norm: norm, tight: tight, terms: terms, score: score, match: match };
})();
