/* ==================== هفت دفتر ====================
   مشخصاتِ هر بخش: ستون‌هایش، و کارت‌هایی که بالای سرش چه می‌شمارند.
   خودِ کار در جزوِ «ledger» است.

   شش تای اول از قبل در فهرستِ شغل‌ها («extras») وعده داده شده بودند و
   صفحهٔ فروش هم اجازه می‌داد سفارش داده شوند — ولی هیچ‌کدام بخشی
   نداشتند. یعنی خریدار می‌توانست «قراردادها» را بخرد و هیچ نگیرد.
   این‌جا واقعاً ساخته شده‌اند. هفتمی — وی‌پی‌ان‌های سازمان — تازه است.

   در هر هفت‌تا ستونِ رمز نیست و عمداً نیست: دادهٔ کارتابل روی سرور
   می‌نشیند و پشتیبانش هم همان‌جاست. رمز جایش «دیتای شخصی» است که
   کلیدش فقط در مرورگرِ خودِ کاربر می‌ماند. */
(function () {
  "use strict";
  if (!window.LEDGER) return;
  var L = window.LEDGER;
  var I = L.icon;

  /* ---------- قراردادها ---------- */
  L.make({
    id: 'contracts', key: 'contracts', ic: I('i-file'),
    sheet: 'Contracts', file: 'قراردادها',
    alias: {
      party:  ['طرف قرارداد', 'طرف', 'شرکت', 'پیمانکار', 'Party', 'Vendor', 'Counterparty'],
      subj:   ['موضوع', 'شرح', 'Subject', 'Title'],
      no:     ['شماره', 'شماره قرارداد', 'No', 'Number', 'Ref'],
      amount: ['مبلغ', 'مبلغ قرارداد', 'Amount', 'Value', 'Price'],
      st:     ['وضعیت', 'Status'],
      owner:  ['مسئول', 'پیگیری', 'Owner', 'Responsible']
    },
    one: 'قرارداد', title: 'قراردادها', listTtl: 'فهرستِ قراردادها',
    noteTtl: 'یادداشتِ قرارداد',
    findPh: 'جست‌وجو در طرفِ قرارداد، موضوع، شماره…',
    empty: 'با فرمِ پایین اولین قرارداد را اضافه کنید — طرفش، موضوعش و تاریخِ پایانش.',
    hint: 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود. تاریخ‌ها و هر چیزِ دیگری که لازم است را با دکمهٔ یادداشتِ همان ردیف بنویسید.',
    cols: [
      { k: 'party',  t: 'طرفِ قرارداد', ph: 'نامِ شرکت یا شخص', w: '180px' },
      { k: 'subj',   t: 'موضوع',        ph: 'موضوعِ قرارداد', w: '230px' },
      { k: 'no',     t: 'شماره',        ph: '۱۴۰۴/۱۲', ascii: true, w: '120px' },
      { k: 'amount', t: 'مبلغ',         ph: '۰', type: 'money', w: '150px' },
      { k: 'st',     t: 'وضعیت',        type: 'sel', w: '136px',
        opts: ['جاری', 'در دستِ امضا', 'تمدید شده', 'پایان‌یافته', 'لغو شده'] },
      { k: 'owner',  t: 'مسئول',        ph: 'پیگیری با', w: '140px' }
    ],
    cards: function (rows, H) {
      var live = function (r) { return H.T(r.st) === 'جاری' || H.T(r.st) === 'تمدید شده'; };
      var n = H.count(live);
      var pend = H.count(function (r) { return H.T(r.st) === 'در دستِ امضا'; });
      return [
        { ic: I('i-file'), lbl: 'همهٔ قراردادها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-done'), lbl: 'جاری', val: H.fa(n), tone: 2 },
        { ic: I('i-bank'), lbl: 'مبلغِ قراردادهای جاری', val: H.money(H.sum('amount', live)),
          sub: 'تومان', tone: 3 },
        { ic: pend ? I('i-file') : I('i-done'), lbl: 'در دستِ امضا', val: H.fa(pend),
          tone: pend ? 'alert' : 'clear',
          sub: pend ? 'هنوز امضا نشده‌اند' : 'چیزی منتظرِ امضا نیست' }
      ];
    }
  });

  /* ---------- تأمین‌کننده‌ها ---------- */
  L.make({
    id: 'vendors', key: 'vendors', ic: I('i-users'),
    sheet: 'Vendors', file: 'تأمین‌کننده‌ها',
    alias: {
      name:    ['نام', 'نام تأمین‌کننده', 'شرکت', 'Name', 'Supplier', 'Vendor'],
      field:   ['زمینه', 'موضوع', 'کالا', 'Field', 'Category'],
      contact: ['شخص رابط', 'رابط', 'Contact', 'Person'],
      tel:     ['تلفن', 'شماره تماس', 'موبایل', 'Phone', 'Tel', 'Mobile'],
      email:   ['ایمیل', 'Email', 'E-Mail', 'Mail'],
      city:    ['شهر', 'City'],
      grade:   ['درجه', 'رتبه', 'Grade', 'Rank'],
      st:      ['وضعیت', 'Status']
    },
    one: 'تأمین‌کننده', title: 'تأمین‌کننده‌ها', listTtl: 'فهرستِ تأمین‌کننده‌ها',
    noteTtl: 'یادداشتِ تأمین‌کننده',
    findPh: 'جست‌وجو در نام، زمینه، رابط، تلفن…',
    empty: 'با فرمِ پایین اولین تأمین‌کننده را اضافه کنید.',
    hint: 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود. درجه را خودتان معنی کنید — الف یعنی همان که اول سراغش می‌روید.',
    cols: [
      { k: 'name',    t: 'نام',          ph: 'نامِ تأمین‌کننده', w: '150px' },
      { k: 'field',   t: 'زمینه',        ph: 'چه می‌دهد', w: '130px' },
      { k: 'contact', t: 'شخصِ رابط',    ph: 'نامِ رابط', w: '130px' },
      { k: 'tel',     t: 'تلفن',         ph: '۰۲۱۰۰۰۰۰۰۰۰', ascii: true, w: '120px' },
      { k: 'email',   t: 'ایمیل',        ph: 'name@company.ir', ascii: true, w: '170px' },
      { k: 'city',    t: 'شهر',          ph: 'تهران', w: '90px' },
      { k: 'grade',   t: 'درجه',         type: 'sel', opts: ['الف', 'ب', 'ج'], w: '86px' },
      { k: 'st',      t: 'وضعیت',        type: 'sel', w: '120px',
        opts: ['فعال', 'آزمایشی', 'کنار گذاشته'] }
    ],
    cards: function (rows, H) {
      var act = H.count(function (r) { return H.T(r.st) === 'فعال'; });
      var a = H.count(function (r) { return H.T(r.grade) === 'الف'; });
      return [
        { ic: I('i-users'), lbl: 'تأمین‌کننده‌ها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-done'), lbl: 'فعال', val: H.fa(act), tone: 2 },
        { ic: I('i-box'), lbl: 'زمینه‌های کاری', val: H.fa(H.uniq('field')), tone: 3 },
        { ic: I('i-flag'), lbl: 'درجهٔ الف', val: H.fa(a), tone: 4,
          sub: a ? 'اول سراغِ این‌ها بروید' : 'هنوز کسی درجهٔ الف نگرفته' }
      ];
    }
  });

  /* ---------- دارایی‌ها و امانت ---------- */
  L.make({
    id: 'assets', key: 'assets', ic: I('i-box'),
    sheet: 'Assets', file: 'دارایی‌ها',
    alias: {
      item:   ['دارایی', 'کالا', 'تجهیزات', 'Item', 'Asset', 'Device'],
      sn:     ['سریال', 'کد', 'شماره سریال', 'SN', 'Serial', 'Code', 'Tag'],
      holder: ['دست کی', 'تحویل‌گیرنده', 'شخص', 'Holder', 'User', 'Assigned'],
      dept:   ['واحد', 'بخش', 'شعبه', 'Department', 'Unit'],
      given:  ['تحویل', 'تاریخ تحویل', 'Given', 'Issued'],
      back:   ['تسویه', 'موعد تسویه', 'بازگشت', 'Return', 'Due'],
      st:     ['وضعیت', 'Status']
    },
    one: 'دارایی', title: 'دارایی‌ها و امانت', listTtl: 'فهرستِ دارایی‌ها',
    exp: 'back', noteTtl: 'یادداشتِ دارایی',
    findPh: 'جست‌وجو در دارایی، سریال، نامِ شخص…',
    empty: 'با فرمِ پایین اولین دارایی را اضافه کنید — لپ‌تاپ، گوشی، سیم‌کارت، ابزار.',
    hint: 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود. «موعدِ تسویه» اختیاری است و اگر پُر باشد، زیرش نوشته می‌شود چند روز مانده.',
    cols: [
      { k: 'item',   t: 'دارایی',       ph: 'لپ‌تاپ، گوشی، سیم‌کارت…', w: '160px' },
      { k: 'sn',     t: 'کد / سریال',   ph: 'SN-0001', ascii: true, w: '130px' },
      { k: 'holder', t: 'دستِ کی',      ph: 'نام و نام خانوادگی', w: '140px' },
      { k: 'dept',   t: 'واحد',         ph: 'واحد یا شعبه', w: '110px' },
      { k: 'given',  t: 'تحویل',        ph: '۱۴۰۴/۰۱/۰۱', type: 'date', w: '112px' },
      { k: 'back',   t: 'موعدِ تسویه',  ph: 'اختیاری', type: 'date', w: '126px' },
      { k: 'st',     t: 'وضعیت',        type: 'sel', w: '128px',
        opts: ['دستِ کاربر', 'در انبار', 'در تعمیر', 'مرجوع شد', 'از رده خارج'] }
    ],
    cards: function (rows, H) {
      var out = H.count(function (r) { return H.T(r.st) === 'دستِ کاربر'; });
      var fix = H.count(function (r) { return H.T(r.st) === 'در تعمیر'; });
      var nosn = H.count(function (r) { return !H.T(r.sn); });
      return [
        { ic: I('i-box'), lbl: 'همهٔ دارایی‌ها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-users'), lbl: 'دستِ کاربران', val: H.fa(out), tone: 2 },
        { ic: I('i-gear'), lbl: 'در تعمیر', val: H.fa(fix), tone: 3 },
        { ic: nosn ? I('i-flag') : I('i-done'), lbl: 'بدونِ سریال', val: H.fa(nosn),
          tone: nosn ? 'alert' : 'clear',
          sub: nosn ? 'بی‌سریال، اثباتِ تحویل سخت است' : 'همه سریال دارند' }
      ];
    }
  });

  /* ---------- جلسات و صورت‌جلسه ---------- */
  L.make({
    id: 'meetings', key: 'meetings', ic: I('i-talk'),
    sheet: 'Meetings', file: 'جلسات',
    alias: {
      subj:  ['موضوع', 'عنوان', 'Subject', 'Topic', 'Title'],
      date:  ['تاریخ', 'Date'],
      time:  ['ساعت', 'Time'],
      who:   ['حاضران', 'شرکت‌کنندگان', 'Attendees', 'Participants'],
      owner: ['پیگیری', 'مسئول', 'Owner', 'Follow Up'],
      due:   ['موعد پیگیری', 'مهلت', 'Due'],
      st:    ['وضعیت', 'Status']
    },
    one: 'جلسه', title: 'جلسات و صورت‌جلسه', listTtl: 'فهرستِ جلسات',
    exp: 'due', noteTtl: 'صورت‌جلسه و مصوبه‌ها',
    findPh: 'جست‌وجو در موضوع، حاضران، پیگیری…',
    empty: 'با فرمِ پایین اولین جلسه را ثبت کنید. مصوبه‌ها زیرِ دکمهٔ یادداشتِ هر ردیف می‌نشینند.',
    hint: 'مصوبه‌ها را با دکمهٔ یادداشتِ هر ردیف بنویسید — ستون نمی‌خواهند. «موعدِ پیگیری» یعنی کِی باید سراغِ مصوبه‌ها رفت.',
    cols: [
      { k: 'subj',  t: 'موضوع',        ph: 'موضوعِ جلسه', w: '180px' },
      { k: 'date',  t: 'تاریخ',        ph: '۱۴۰۴/۰۱/۰۱', type: 'date', w: '112px' },
      { k: 'time',  t: 'ساعت',         ph: '۱۰:۳۰', ascii: true, w: '80px' },
      { k: 'who',   t: 'حاضران',       ph: 'نامِ حاضران', w: '180px' },
      { k: 'owner', t: 'پیگیری با',    ph: 'نامِ مسئول', w: '120px' },
      { k: 'due',   t: 'موعدِ پیگیری', ph: 'اختیاری', type: 'date', w: '126px' },
      { k: 'st',    t: 'وضعیت',        type: 'sel', w: '112px',
        opts: ['در پیش', 'برگزار شد', 'لغو شد'] }
    ],
    cards: function (rows, H) {
      var held = function (r) { return H.T(r.st) === 'برگزار شد'; };
      var done = H.count(held);
      var next = H.count(function (r) { return H.T(r.st) === 'در پیش'; });
      var blank = H.count(function (r) { return held(r) && !H.T(r.note); });
      return [
        { ic: I('i-talk'), lbl: 'همهٔ جلسات', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-done'), lbl: 'برگزارشده', val: H.fa(done), tone: 2 },
        { ic: I('i-cal'), lbl: 'در پیش', val: H.fa(next), tone: 3 },
        { ic: blank ? I('i-flag') : I('i-file'), lbl: 'بی‌صورت‌جلسه', val: H.fa(blank),
          tone: blank ? 'alert' : 'clear',
          sub: blank ? 'جلسه‌ای که مصوبه‌اش نوشته نشده، برگزار نشده' : 'همه صورت‌جلسه دارند' }
      ];
    }
  });

  /* ---------- آموزش ---------- */
  L.make({
    id: 'training', key: 'training', ic: I('i-cap'),
    sheet: 'Training', file: 'آموزش',
    alias: {
      title: ['دوره', 'عنوان دوره', 'Course', 'Title'],
      by:    ['مدرس', 'مرجع', 'مؤسسه', 'Trainer', 'Provider'],
      who:   ['شرکت‌کننده', 'نفرات', 'واحد', 'Participants', 'Attendees'],
      date:  ['تاریخ', 'Date'],
      hrs:   ['ساعت', 'مدت', 'Hours', 'Duration'],
      st:    ['وضعیت', 'Status'],
      cert:  ['گواهی', 'مدرک', 'Certificate']
    },
    one: 'دوره', title: 'آموزش', listTtl: 'فهرستِ دوره‌ها',
    noteTtl: 'یادداشتِ دوره',
    findPh: 'جست‌وجو در دوره، مدرس، شرکت‌کننده…',
    empty: 'با فرمِ پایین اولین دوره را اضافه کنید.',
    hint: 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود. «ساعت» برای جمع‌زدنِ ساعتِ آموزشِ سال به کار می‌آید.',
    cols: [
      { k: 'title', t: 'دوره',        ph: 'نامِ دوره', w: '180px' },
      { k: 'by',    t: 'مدرس یا مرجع', ph: 'نامِ مدرس یا مؤسسه', w: '150px' },
      { k: 'who',   t: 'شرکت‌کننده',  ph: 'نامِ افراد یا واحد', w: '170px' },
      { k: 'date',  t: 'تاریخ',       ph: '۱۴۰۴/۰۱/۰۱', type: 'date', w: '112px' },
      { k: 'hrs',   t: 'ساعت',        ph: '۸', type: 'num', w: '80px' },
      { k: 'st',    t: 'وضعیت',       type: 'sel', w: '136px',
        opts: ['برنامه‌ریزی‌شده', 'برگزار شد', 'لغو شد'] },
      { k: 'cert',  t: 'گواهی',       type: 'sel', opts: ['دارد', 'ندارد'], w: '96px' }
    ],
    cards: function (rows, H) {
      var held = function (r) { return H.T(r.st) === 'برگزار شد'; };
      var done = H.count(held);
      var plan = H.count(function (r) { return H.T(r.st) === 'برنامه‌ریزی‌شده'; });
      return [
        { ic: I('i-cap'), lbl: 'همهٔ دوره‌ها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-done'), lbl: 'برگزارشده', val: H.fa(done), tone: 2 },
        { ic: I('i-clock'), lbl: 'مجموعِ ساعتِ برگزارشده', val: H.fa(Math.round(H.sum('hrs', held))),
          sub: 'ساعت', tone: 3 },
        { ic: I('i-cal'), lbl: 'در برنامه', val: H.fa(plan), tone: 4 }
      ];
    }
  });

  /* ---------- بازخوردها ---------- */
  L.make({
    id: 'feedback', key: 'feedback', ic: I('i-chat'),
    sheet: 'Feedback', file: 'بازخوردها',
    alias: {
      from:  ['از طرف', 'نام', 'مشتری', 'From', 'Customer', 'Name'],
      cat:   ['دسته', 'نوع', 'Category', 'Type'],
      subj:  ['موضوع', 'شرح', 'Subject', 'Title'],
      date:  ['تاریخ', 'Date'],
      pr:    ['اولویت', 'Priority'],
      st:    ['وضعیت', 'Status'],
      owner: ['مسئول', 'پیگیری', 'Owner']
    },
    one: 'بازخورد', title: 'بازخوردها', listTtl: 'فهرستِ بازخوردها',
    noteTtl: 'شرحِ بازخورد و پاسخ',
    findPh: 'جست‌وجو در نام، موضوع، دسته…',
    empty: 'با فرمِ پایین اولین بازخورد را ثبت کنید — شکایت، پیشنهاد، تشکر یا گزارشِ خطا.',
    hint: 'شرحِ کامل و پاسخی که داده شد را با دکمهٔ یادداشتِ هر ردیف بنویسید. شکایتِ باز در کارتِ آخر شمرده می‌شود.',
    cols: [
      { k: 'from',  t: 'از طرفِ',  ph: 'نامِ شخص یا شرکت', w: '150px' },
      { k: 'cat',   t: 'دسته',     type: 'sel', w: '124px',
        opts: ['شکایت', 'پیشنهاد', 'تشکر', 'گزارشِ خطا'] },
      { k: 'subj',  t: 'موضوع',    ph: 'در یک خط', w: '200px' },
      { k: 'date',  t: 'تاریخ',    ph: '۱۴۰۴/۰۱/۰۱', type: 'date', w: '112px' },
      { k: 'pr',    t: 'اولویت',   type: 'sel', opts: ['بالا', 'متوسط', 'پایین'], w: '104px' },
      { k: 'st',    t: 'وضعیت',    type: 'sel', opts: ['باز', 'در بررسی', 'بسته'], w: '112px' },
      { k: 'owner', t: 'مسئول',    ph: 'پیگیری با', w: '120px' }
    ],
    cards: function (rows, H) {
      var open = function (r) { var s = H.T(r.st); return s === 'باز' || s === 'در بررسی'; };
      var o = H.count(open);
      var shut = H.count(function (r) { return H.T(r.st) === 'بسته'; });
      var bad = H.count(function (r) { return open(r) && H.T(r.cat) === 'شکایت'; });
      return [
        { ic: I('i-chat'), lbl: 'همهٔ بازخوردها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-clock'), lbl: 'باز یا در بررسی', val: H.fa(o), tone: 2 },
        { ic: I('i-done'), lbl: 'بسته‌شده', val: H.fa(shut), tone: 3 },
        { ic: bad ? I('i-flag') : I('i-done'), lbl: 'شکایتِ باز', val: H.fa(bad),
          tone: bad ? 'alert' : 'clear',
          sub: bad ? 'این‌ها اول' : 'شکایتِ بازی نمانده' }
      ];
    }
  });

  /* ---------- وی‌پی‌ان‌های سازمان ---------- */
  L.make({
    id: 'vpn', key: 'vpns', ic: I('i-vpn'),
    sheet: 'VPN', file: 'وی‌پی‌ان‌ها',
    alias: {
      name: ['نام', 'کاربرد', 'عنوان', 'Name', 'Title', 'Purpose'],
      kind: ['نوع', 'پروتکل', 'Type', 'Protocol'],
      host: ['سرور', 'دامنه', 'آدرس', 'Host', 'Server', 'Address', 'Gateway'],
      port: ['پورت', 'Port'],
      user: ['کاربر', 'نام کاربری', 'یوزر', 'User', 'Username', 'Account'],
      who:  ['برای کی', 'کاربرِ نهایی', 'شخص', 'واحد', 'For', 'Owner', 'Assigned'],
      co:   ['شرکت', 'شعبه', 'Company', 'Branch', 'Site'],
      to:   ['انقضا', 'تاریخ انقضا', 'Expiry', 'Expires', 'Valid Until'],
      st:   ['وضعیت', 'Status', 'State']
    },
    xsample: [
      { name: 'دسترسی به سرورِ مالی', kind: 'WireGuard', host: 'vpn.company.ir:۵۱۸۲۰',
        user: 'finance', who: 'واحدِ مالی', co: 'دفترِ مرکزی', to: '', st: 'فعال' },
      { name: 'پشتیبانیِ از راه دور', kind: 'OpenVPN', host: 'rd.company.ir:۱۱۹۴',
        user: 'support', who: 'تیمِ آی‌تی', co: 'دفترِ مرکزی', to: '', st: 'فعال' }
    ],
    one: 'وی‌پی‌ان', title: 'وی‌پی‌ان‌های سازمان', listTtl: 'فهرستِ وی‌پی‌ان‌ها',
    exp: 'to', noteTtl: 'یادداشتِ فنیِ این وی‌پی‌ان',
    findPh: 'جست‌وجو در نام، سرور، کاربر، شرکت…',
    empty: 'با فرمِ پایین اولین وی‌پی‌ان را اضافه کنید — نامش، نوعش، سرورش و کاربرش.',
    warn: 'رمزها را این‌جا نگذارید. این جدول مثلِ بقیهٔ بخش‌ها روی سرور ذخیره و پشتیبان‌گیری می‌شود، پس جای رمز نیست. رمزِ هر حساب را در بخشِ «🔒 دیتای شخصی» بگذارید: آن‌جا پیش از رفتن رمزگذاری می‌شود و کلیدش فقط در مرورگرِ خودتان می‌ماند. این‌جا فقط بنویسید <b>کدام وی‌پی‌ان، برای کی، روی چه سروری، با چه کاربری</b> — همان چیزی که وقتی چیزی کار نمی‌کند لازم دارید.',
    hint: 'هر خانه را همان‌جا تغییر دهید؛ خودش ذخیره می‌شود. زیرِ هر تاریخِ انقضا نوشته می‌شود چند روز مانده: زیرِ یک ماه زرد، گذشته قرمز.',
    cols: [
      { k: 'name', t: 'نام یا کاربرد', ph: 'مثلاً: دسترسی به سرورِ مالی', w: '165px' },
      { k: 'kind', t: 'نوع', type: 'sel', w: '132px',
        opts: ['IPsec', 'L2TP/IPsec', 'OpenVPN', 'WireGuard', 'SSL-VPN',
               'AnyConnect', 'SSTP', 'PPTP', 'دیگر'] },
      { k: 'host', t: 'سرور یا دامنه', ph: 'vpn.company.ir:۱۱۹۴', ascii: true, w: '168px' },
      { k: 'user', t: 'کاربر',         ph: 'username', ascii: true, w: '115px' },
      { k: 'who',  t: 'برای کی',       ph: 'نامِ شخص یا واحد', w: '125px' },
      { k: 'co',   t: 'شرکت یا شعبه',  ph: 'نامِ شرکت', w: '115px' },
      { k: 'to',   t: 'انقضا',         ph: 'اختیاری', type: 'date', w: '126px' },
      { k: 'st',   t: 'وضعیت',         type: 'sel', opts: ['فعال', 'غیرفعال', 'آزمایشی'], w: '112px' }
    ],
    cards: function (rows, H) {
      var on = H.count(function (r) { return H.T(r.st) === 'فعال'; });
      var soon = H.within('to', 30, function (r) { return H.T(r.st) !== 'غیرفعال'; });
      var s = H.soonest('to');
      return [
        { ic: I('i-vpn'), lbl: 'همهٔ وی‌پی‌ان‌ها', val: H.fa(rows.length), tone: 1 },
        { ic: I('i-done'), lbl: 'فعال', val: H.fa(on), tone: 2 },
        { ic: I('i-box'), lbl: 'نوع‌های در کار', val: H.fa(H.uniq('kind')), tone: 3 },
        { ic: soon ? I('i-flag') : I('i-cal'), lbl: 'انقضای نزدیک', val: H.fa(soon),
          tone: soon ? 'alert' : 'clear',
          sub: soon ? 'تا یک ماهِ آینده' : (s == null ? 'تاریخِ انقضایی ثبت نشده'
            : 'نزدیک‌ترین انقضا: ' + H.fa(s) + ' روز دیگر') }
      ];
    }
  });
})();
