/* ==================== تاریخچهٔ ردیفی ====================

   کارتابل از قبل «نسخه‌های پیشین» داشت، ولی هر نسخه یک عکسِ کاملِ
   کارتابل بود و بس. یعنی برای فهمیدنِ «چه کسی مبلغِ این فاکتور را
   عوض کرد؟» تنها راه این بود که نسخهٔ قدیمی را برگردانی، نگاه کنی،
   و بعد دوباره نسخهٔ تازه را برگردانی — یعنی برای *دیدن* باید
   دادهٔ زنده را دستکاری می‌کردی. عملاً هیچ‌کس این کار را نمی‌کرد.

   این فایل همان عکس‌ها را کنار هم می‌گذارد و می‌گوید دقیقاً کدام
   ردیف و کدام خانه عوض شده. هیچ جدولِ تازه‌ای لازم ندارد و هیچ
   چیزی هم به حجمِ کارتابل اضافه نمی‌کند.

   یک سختیِ واقعی این وسط هست که باید صادقانه گفته شود: ردیف‌های
   کارتابل شناسهٔ ثابت ندارند. یک آرایه‌اند و بس. پس اگر کسی ردیفِ
   سوم را پاک کند، همهٔ ردیف‌های بعدی یک پله بالا می‌آیند و مقایسهٔ
   «ردیفِ چهارم با ردیفِ چهارم» می‌گوید همهٔ ردیف‌ها عوض شده‌اند.

   راهش این است: هر جدول یک «ستونِ شناسه» دارد — شمارهٔ فاکتور، نامِ
   سرور، شمارهٔ خط — و ردیف‌ها با همان جفت می‌شوند، نه با جایشان.
   آن‌جا که چنین ستونی نیست یا تکراری است، به ناچار با جا جفت
   می‌شوند و این را هم می‌گوییم تا کسی به جوابِ مبهم اعتمادِ بی‌جا
   نکند. */

/* ستونی که هر جدول را با آن می‌شناسیم. ترتیب مهم است: اولین ستونی
   که در ردیف پر باشد انتخاب می‌شود. */
const KEY_FIELDS = {
  vm: ['server'],
  lines: ['phone', 'extFull', 'ext'],
  parties: ['name'],
  invoices: ['invoiceNo', 'customer'],
  payables: ['beneficiary', 'project'],
  payableNotes: ['checkNo'],
  receivableNotes: ['checkNo'],
  expenses: ['description'],
  bank: ['accountNumber', 'accountName'],
  budget: ['category'],
  roster: ['name', 'server'],
};

/* ستون‌هایی که اگر نامشان را ندانیم، باز هم حدسِ خوبی‌اند. */
const GENERIC_KEYS = ['server', 'invoiceNo', 'checkNo', 'name', 'title', 'phone',
                      'host', 'beneficiary', 'accountNumber', 'no', 'number', 'code'];

/* نامِ فارسیِ ستون‌ها — همان‌هایی که در خروجیِ اکسل هم همین‌اند.
   هرچه این‌جا نباشد با نامِ خامِ خودش نشان داده می‌شود؛ نامِ خام از
   هیچ بهتر است و دروغ هم نمی‌گوید. */
const FIELD_LABEL = {
  server: 'سرور', location: 'محل', size: 'حجم', sizeUsed: 'حجمِ مصرفی',
  sizeVib: 'حجمِ بکاپ', schedule: 'زمان‌بندی', lastRestore: 'آخرین تستِ ری‌استور',
  lastFullBackup: 'آخرین بکاپِ کامل', time: 'ساعت', storage: 'مخزن',
  phone: 'شماره', owner: 'صاحب', stage: 'مرحله', ext: 'داخلی',
  extFull: 'داخلیِ کامل', plan: 'طرح',
  name: 'نام', type: 'نوع', contact: 'مسئول تماس', note: 'یادداشت',
  enteredBy: 'واردکننده',
  invoiceNo: 'شمارهٔ فاکتور', customer: 'مشتری', date: 'تاریخ',
  dueDate: 'سررسید', amount: 'مبلغ', paid: 'پرداخت‌شده', status: 'وضعیت',
  supplier: 'تأمین‌کننده', vendor: 'فروشنده', payee: 'در وجه', payer: 'پرداخت‌کننده',
  no: 'شماره', number: 'شماره', serial: 'سریال', account: 'حساب',
  accountNo: 'شمارهٔ حساب', title: 'عنوان', desc: 'شرح',
  beneficiary: 'ذی‌نفع', project: 'پروژه', subject: 'شرح', checkNo: 'شمارهٔ چک',
  buyer: 'خریدار', category: 'دسته', description: 'شرح', paymentMethod: 'روشِ پرداخت',
  accountName: 'نامِ حساب', accountNumber: 'شمارهٔ حساب', bank: 'بانک',
  balance: 'موجودی', period: 'دوره', budgetAmount: 'بودجه', actualAmount: 'عملکرد',
  deadline: 'مهلت', done: 'انجام شد', task: 'وظیفه', day: 'روز',
};

const LABEL = {
  vm: 'سرورها', lines: 'خطوط MVPN', roster: 'چک‌لیست ریموت',
  parties: 'طرف‌حساب‌ها', invoices: 'فاکتورها', payables: 'بدهی‌ها',
  payableNotes: 'اسناد پرداختنی', receivableNotes: 'اسناد دریافتنی',
  expenses: 'هزینه‌ها', bank: 'حساب‌های بانکی', budget: 'بودجه',
  companies: 'شرکت‌ها', dailyLog: 'بکاپ روزانه',
};

export const fieldLabel = f => FIELD_LABEL[f] || f;
export const tableLabel = k => LABEL[k] || k;

const isRow = x => x && typeof x === 'object' && !Array.isArray(x);
const txt = v => v === null || v === undefined ? '' : String(v);

/* ستونی که ردیف‌های این آرایه را با آن جفت می‌کنیم — یا هیچ، که
   یعنی ناچاریم با جا جفت کنیم. */
function keyFieldOf(table, A, B) {
  const want = (KEY_FIELDS[table] || []).concat(GENERIC_KEYS);
  /* یکتایی باید *در هر نسخه جداگانه* سنجیده شود، نه روی دو نسخهٔ
     به‌هم‌چسبیده. نسخهٔ اول این کار را می‌کرد و نتیجه‌اش این بود که
     هر ردیفی که در هر دو نسخه بود «تکراری» حساب می‌شد — یعنی دقیقاً
     ردیف‌های دست‌نخورده، که بیشترِ ردیف‌ها همان‌اند. پس ستونِ شناسه
     تقریباً هیچ‌وقت انتخاب نمی‌شد و همه‌چیز با جا جفت می‌شد: همان
     چیزی که این فایل برای درست‌کردنش نوشته شده بود. */
  const okIn = (rows, f) => {
    if (!rows.length) return true;
    const vals = rows.map(r => txt(isRow(r) ? r[f] : '').trim()).filter(Boolean);
    return vals.length >= Math.max(1, Math.floor(rows.length * 0.8)) &&
           new Set(vals).size === vals.length;
  };
  for (const f of want) {
    /* دست‌کم یک طرف باید ردیف داشته باشد، وگرنه «هر دو خالی» هر
       ستونی را قبول می‌کرد. */
    if (!A.length && !B.length) return '';
    if (okIn(A, f) && okIn(B, f)) return f;
  }
  return '';
}

/* دو ردیف، خانه به خانه. کلیدهایی که با _ شروع می‌شوند مالِ خودِ
   صفحه‌اند (مثلِ _x که جای ردیف در فایلِ اکسل را نگه می‌دارد) و
   تغییرشان برای آدم معنایی ندارد. */
function rowFields(a, b) {
  const out = [];
  const keys = [...new Set(Object.keys(a || {}).concat(Object.keys(b || {})))]
    .filter(k => !k.startsWith('_'));
  for (const k of keys) {
    const x = txt(a ? a[k] : ''), y = txt(b ? b[k] : '');
    if (x !== y) out.push({ f: k, label: fieldLabel(k), from: x, to: y });
  }
  return out;
}

const rowName = (r, kf) => kf ? txt(r[kf]).trim()
  : (txt(r.name) || txt(r.server) || txt(r.title) || txt(r.invoiceNo) || '').trim();

/* یک آرایه از ردیف‌ها، قبل و بعد. */
function diffRows(table, before, after) {
  const A = Array.isArray(before) ? before.filter(isRow) : [];
  const B = Array.isArray(after) ? after.filter(isRow) : [];
  const kf = keyFieldOf(table, A, B);
  const g = { table, label: tableLabel(table), by: kf ? fieldLabel(kf) : '',
              exact: !!kf, added: [], removed: [], changed: [] };

  if (kf) {
    const mapOf = rows => { const m = new Map();
      for (const r of rows) { const k = txt(r[kf]).trim(); if (k && !m.has(k)) m.set(k, r); }
      return m; };
    const ma = mapOf(A), mb = mapOf(B);
    for (const [k, r] of mb) if (!ma.has(k)) g.added.push({ name: k, row: r });
    for (const [k, r] of ma) if (!mb.has(k)) g.removed.push({ name: k, row: r });
    for (const [k, r] of ma) {
      if (!mb.has(k)) continue;
      const fields = rowFields(r, mb.get(k));
      if (fields.length) g.changed.push({ name: k, fields });
    }
  } else {
    /* بی‌ستونِ شناسه: جفت‌کردن با جا. اگر ردیفی از وسط پاک شده باشد
       این جواب شلوغ می‌شود، و exact:false همین را می‌گوید. */
    const n = Math.max(A.length, B.length);
    for (let i = 0; i < n; i++) {
      const a = A[i], b = B[i];
      if (a && !b) { g.removed.push({ name: rowName(a, '') || ('ردیفِ ' + (i + 1)), row: a }); continue; }
      if (!a && b) { g.added.push({ name: rowName(b, '') || ('ردیفِ ' + (i + 1)), row: b }); continue; }
      if (!a || !b) continue;
      const fields = rowFields(a, b);
      if (fields.length)
        g.changed.push({ name: rowName(a, '') || ('ردیفِ ' + (i + 1)), fields });
    }
  }
  g.n = g.added.length + g.removed.length + g.changed.length;
  return g;
}

/* ---------- کلِ یک بلوب ----------
   درخت را می‌گردد و هر آرایه‌ای از ردیف‌ها را که پیدا کرد مقایسه
   می‌کند. هم «db» (جدول‌ها) و هم «state» (ماه‌ها و چک‌لیست‌ها) از
   همین راه می‌گذرند، چون هر دو همین شکل‌اند: شیءهایی که آرایه‌هایی
   از ردیف دارند. */
function walk(before, after, path, groups, depth) {
  if (depth > 4) return;
  const keys = [...new Set(Object.keys(before || {}).concat(Object.keys(after || {})))];
  for (const k of keys) {
    if (k.startsWith('_')) continue;
    const a = before ? before[k] : undefined, b = after ? after[k] : undefined;
    const here = path ? path + ' › ' + (LABEL[k] || k) : (LABEL[k] || k);
    if (Array.isArray(a) || Array.isArray(b)) {
      const g = diffRows(k, a, b);
      if (g.n) { g.path = here; groups.push(g); }
    } else if (isRow(a) || isRow(b)) {
      walk(isRow(a) ? a : {}, isRow(b) ? b : {}, here, groups, depth + 1);
    } else {
      const x = txt(a), y = txt(b);
      if (x !== y) {
        /* یک خانهٔ تکی، نه ردیف. مثلِ نامِ ماهِ جاری. */
        groups.push({ table: k, label: LABEL[k] || k, path: here, exact: true,
                      by: '', added: [], removed: [], n: 1,
                      changed: [{ name: '', fields: [{ f: k, label: fieldLabel(k), from: x, to: y }] }] });
      }
    }
  }
}

/* «دیتای شخصی» رمزگشایی نمی‌شود و نباید هم بشود؛ تغییرش فقط به
   صورتِ «عوض شد» دیده می‌شود، نه محتوایش. */
const SECRET = new Set(['vault', 'vaultData', 'personal']);

export function diffBlobs(before, after) {
  const groups = [];
  const a = isRow(before) ? before : {}, b = isRow(after) ? after : {};
  const strip = o => { const c = {}; for (const [k, v] of Object.entries(o))
    if (!SECRET.has(k)) c[k] = v; return c; };
  walk(strip(a), strip(b), '', groups, 0);

  for (const k of SECRET) {
    if (!(k in a) && !(k in b)) continue;
    if (JSON.stringify(a[k] || null) !== JSON.stringify(b[k] || null))
      groups.push({ table: k, label: 'دیتای شخصی', path: 'دیتای شخصی', exact: true,
                    by: '', added: [], removed: [], n: 1, secret: true,
                    changed: [{ name: '', fields: [{ f: k, label: 'دیتای شخصی',
                      from: '—', to: 'عوض شد (محتوایش رمزگذاری‌شده است)' }] }] });
  }

  groups.sort((x, y) => y.n - x.n);
  return { groups, n: groups.reduce((s, g) => s + g.n, 0) };
}
