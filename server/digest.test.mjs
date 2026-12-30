/* خلاصهٔ صبحگاهیِ کارتابل.

   این آزمون عمداً بی‌مرورگر و بی‌شبکه است: خودِ متنِ خلاصه یک تابعِ
   خالص است و باید همان‌جا سنجیده شود، نه از پشتِ یک صفحه.

   دو چیز این‌جا بیش از همه مهم است:

   یک) قاعدهٔ «عقب‌افتاده» باید دقیقاً همان قاعدهٔ زنگولهٔ صفحه باشد
   (public/_t/p/bell.tpl): مهلت گذشته و انجام نشده. اگر این دو از هم
   جدا بیفتند، کاربر یک عدد در پیام می‌بیند و عددِ دیگری در صفحه.

   دو) «چیزی نبود» باید با «نرفت» فرق کند. اولی سکوتِ درست است و دومی
   خرابی؛ اگر یکی شوند، خلاصه می‌تواند ماه‌ها نرود و کسی نفهمد. */
import { buildDigest, jalali, jalaliPlus, asDate, latin, digestFor, kartablDigest,
         SOON_DAYS, RESTORE_DAYS, FULLBACKUP_DAYS, DIGEST_LOG , pickOf, DIGEST_KEYS,
         digestDone, digestFull, digestPreview } from '../src/kartabl-digest.js';
/* پیش‌نمایش شیءِ پنل می‌خواهد (با keys)، نه ردیفِ خامِ جدول — همان
   چیزی که مسیرِ پنل هم از panelBySlug می‌گیرد. */
import { panelBySlug } from '../src/kartabl.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const NOW = Date.UTC(2026, 0, 15, 6, 0, 0);     /* ۲۵ دی ۱۴۰۴ به وقتِ تهران */
const TODAY = jalali(NOW);
const back = n => jalaliPlus(NOW, -n);
const fwd = n => jalaliPlus(NOW, n);

/* ---------- تاریخ ---------- */
t(/^\d{4}\/\d{2}\/\d{2}$/.test(TODAY), 'تاریخِ امروز شکلِ ۱۴۰۴/۱۰/۲۵ دارد', TODAY);
t(back(1) < TODAY && fwd(1) > TODAY, 'دیروز کوچک‌تر و فردا بزرگ‌تر از امروز است');
/* مرزِ ماه: ۳۰ روز جلوتر حتماً ماه یا سالش عوض شده */
t(fwd(30).slice(0, 7) !== TODAY.slice(0, 7), 'سی روز جلوتر در ماهِ دیگری است', fwd(30));
t(asDate('۱۴۰۴/۱۰/۲۵') === '1404/10/25', 'رقمِ فارسی لاتین می‌شود');
t(asDate('نامشخص') === '' && asDate('') === '' && asDate('1404/5/2') === '',
  'هر چیزی که تاریخِ کامل نیست، خالی حساب می‌شود');
t(latin('٠١٢') === '012', 'رقمِ عربی هم لاتین می‌شود');

/* ---------- چک‌لیست: همان قاعدهٔ زنگوله ---------- */
const IT = { kind: 'it', slug: 'siamak', name: 'سیامک' };
const task = (task, deadline, status) => ({ task, deadline, status });

{
  const st = { tasks: [
    task('تمدید گواهی', back(3), 'انجام نشده'),      /* عقب‌افتاده */
    task('بکاپ هفتگی', back(9), 'انجام شد'),          /* انجام شده — نباید بیاید */
    task('کارِ امروز', TODAY, 'در حال انجام'),         /* امروز */
    task('کارِ فردا', fwd(1), 'انجام نشده'),           /* نه این‌جا نه آن‌جا */
    task('بی‌تاریخ', '', 'انجام نشده')                 /* بی‌مهلت شمرده نمی‌شود */
  ] };
  const r = buildDigest(IT, st, {}, TODAY, NOW);
  t(r.n > 0, 'وقتی کارِ عقب‌افتاده هست، خلاصه ساخته می‌شود');
  t(/۱ کارِ عقب‌افتاده/.test(r.text), 'فقط یک کار عقب‌افتاده شمرده می‌شود');
  t(r.text.includes('تمدید گواهی'), 'نامِ کارِ عقب‌افتاده در پیام می‌آید');
  t(!r.text.includes('بکاپ هفتگی'), 'کارِ انجام‌شده نمی‌آید، حتی با مهلتِ گذشته');
  t(/۱ کارِ امروز/.test(r.text) && r.text.includes('کارِ امروز'), 'کارِ امروز جدا شمرده می‌شود');
  t(!r.text.includes('کارِ فردا') && !r.text.includes('بی‌تاریخ'),
    'کارِ فردا و کارِ بی‌مهلت در خلاصهٔ امروز نیستند');
}

{
  const r = buildDigest(IT, { tasks: [task("x", fwd(2), "انجام نشده")] }, {}, TODAY, NOW);
  t(r.n === 0 && r.text === '', 'وقتی چیزی برای گفتن نیست، متنی ساخته نمی‌شود');
}

/* ---------- مهلت به شکلِ عددِ روزِ ماه ----------

   این بخش از یک ایرادِ واقعی درآمد. مهلتِ چک‌لیست در خودِ صفحه عددِ
   روزِ ماه است — «۵ ام»، «بی‌مهلت»، و با parseInt ذخیره می‌شود
   (public/_t/fin.tpl و odDays در public/_t/p/overdue.tpl). ولی
   خلاصه آن را با asDate می‌خواند که تاریخِ کامل می‌خواهد، پس عدد رد
   می‌شد و خالی برمی‌گشت.

   یعنی دو سرخطِ اصلیِ خلاصه — «کارِ عقب‌افتاده» و «کارِ امروز» — برای
   دادهٔ واقعیِ کارتابل هیچ‌وقت نیامده بودند. سنجه‌های بالا این را
   نگرفتند، چون خودشان تاریخِ کامل می‌ساختند. */
{
  const st = {
    currentMonthKey: '1404|دی',
    tasks: [task('دیرکرد', 20, 'انجام نشده'),
            task('همین امروز', 25, 'انجام نشده'),
            task('بعداً', 29, 'انجام نشده'),
            task('تمام شده', 1, 'انجام شد'),
            task('بی‌مهلت', '', 'انجام نشده')]
  };
  const r = buildDigest(IT, st, {}, TODAY, NOW);
  t(r.n === 2, 'عددِ روز هم شمرده می‌شود — عقب‌افتاده و امروز', 'n=' + r.n);
  t(/۱ کارِ عقب‌افتاده/.test(r.text), 'یکی عقب‌افتاده است',
    (r.text.match(/.*عقب‌افتاده.*/) || [''])[0]);
  t(/دیرکرد — مهلت روزِ ۲۰ \(۵ روز گذشته\)/.test(r.text),
    'و می‌گوید چند روز گذشته', (r.text.match(/.*دیرکرد.*/) || [''])[0]);
  t(/۱ کارِ امروز/.test(r.text) && /همین امروز/.test(r.text), 'و یکی برای امروز');
  t(!/بعداً/.test(r.text), 'روزِ ۲۹ هنوز نرسیده، پس نمی‌آید');
  t(!/تمام شده/.test(r.text), 'و کارِ انجام‌شده هم نه');
}

/* همان داده وقتی کارتابل ماهِ دیگری را باز کرده: هیچ‌کدام عقب‌افتاده
   نیستند. کسی که مهرِ پارسال را نگاه می‌کند نباید خبرِ «عقب‌افتاده»
   بگیرد — همان احتیاطی که odTodayDay دارد. */
{
  const st = { currentMonthKey: '1404|مهر',
               tasks: [task('دیرکرد', 20, 'انجام نشده')] };
  const r = buildDigest(IT, st, {}, TODAY, NOW);
  t(r.n === 0 && r.text === '', 'ماهِ دیگری باز است، پس نه شمارشی نه پیامی', 'n=' + r.n);
}

/* کارتابلی که هنوز هیچ ماهی نساخته، ماهِ باز هم ندارد. اگر آن را
   «ماهِ دیگری» حساب کنیم، خلاصه‌اش برای همیشه ساکت می‌ماند. */
{
  const st = { tasks: [task('دیرکرد', 20, 'انجام نشده')] };
  t(buildDigest(IT, st, {}, TODAY, NOW).n === 1, 'کارتابلِ بی‌ماه ساکت نمی‌ماند');
}

/* و شکلِ قدیمی — تاریخِ کامل — هنوز کار می‌کند. اگر یک ایراد را با
   ایرادِ وارونه‌اش عوض کرده باشیم، همین‌جا پیدا می‌شود. */
{
  const st = { currentMonthKey: '1404|دی',
               tasks: [task('قدیمی', back(3), 'انجام نشده')] };
  const r = buildDigest(IT, st, {}, TODAY, NOW);
  t(r.n === 1 && /قدیمی — مهلت/.test(r.text),
    'تاریخِ کاملِ دادهٔ قدیمی هم هنوز شمرده می‌شود', 'n=' + r.n);
}

/* ---------- نمایشِ کامل ----------
   پیامِ صبح چهار مورد از هر دسته می‌دهد و بقیه را می‌شمارد. دکمهٔ
   «نمایشِ کامل» همین را بی‌خلاصه‌سازی می‌فرستد. */
{
  const many = [];
  for (let i = 1; i <= 9; i++) many.push(task('کارِ ' + i, 10, 'انجام نشده'));
  const st = { currentMonthKey: '1404|دی', tasks: many };
  const brief = buildDigest(IT, st, {}, TODAY, NOW);
  const full = buildDigest(IT, st, {}, TODAY, NOW, true);
  t(/و ۵ موردِ دیگر/.test(brief.text), 'خلاصه بقیه را می‌شمارد',
    (brief.text.match(/.*موردِ دیگر.*/) || [''])[0]);
  t(!/موردِ دیگر/.test(full.text), 'ولی نمایشِ کامل چیزی را نمی‌شمارد');
  const rows = n => (n.match(/ • /g) || []).length;
  t(rows(brief.text) === 5, 'خلاصه پنج سطر دارد — چهار مورد و یک شمارش',
    rows(brief.text) + ' سطر');
  t(rows(full.text) === 9, 'و نمایشِ کامل هر نه مورد را', rows(full.text) + ' سطر');
  t(/کارِ 9/.test(full.text), 'آخرینش هم هست');
  t(!/کارِ 9/.test(brief.text), 'و در خلاصه نیست');
  t(/📋 خلاصهٔ کامل/.test(full.text), 'و سرخطش فرق دارد تا با صبحانه اشتباه نشود',
    full.text.split('\n')[0]);
  t(/🌅 خلاصهٔ امروز/.test(brief.text), 'و خلاصه همان سرخطِ قبلی را دارد');
  t(full.n === brief.n, 'ولی شمارشِ هر دو یکی است', full.n + ' و ' + brief.n);
}

/* ---------- برنامهٔ روزانه ---------- */
{
  const st = { tasks: [task('عقب', back(1), 'انجام نشده')],
               days: [{ createdDate: TODAY, main: 'بازدید شرکت الف', meet: 'جلسهٔ ساعت ۱۰' },
                      { createdDate: back(1), main: 'دیروز' }] };
  const r = buildDigest(IT, st, {}, TODAY, NOW);
  t(r.text.includes('بازدید شرکت الف'), 'کارِ اصلیِ امروز در پیام می‌آید');
  t(r.text.includes('جلسهٔ ساعت ۱۰'), 'جلسهٔ امروز هم می‌آید');
  t(!r.text.includes('دیروز'), 'ردیفِ دیروز نمی‌آید');
}

/* ---------- IT: ری‌استور و بکاپ ---------- */
{
  const db = { vm: [
    { server: 'DC01', lastRestore: back(RESTORE_DAYS + 5), lastFullBackup: back(1) },
    { server: 'FILE01', lastRestore: back(3), lastFullBackup: back(FULLBACKUP_DAYS + 2) },
    { server: 'APP01', lastRestore: '', lastFullBackup: back(1) },
    { server: '', lastRestore: '', lastFullBackup: '' }          /* ردیفِ خالیِ جدول */
  ] };
  const r = buildDigest(IT, {}, db, TODAY, NOW);
  t(/۲ سرور که ۹۰ روز است ری‌استورش تست نشده/.test(r.text),
    'سرورِ قدیمی و سرورِ هیچ‌وقت‌تست‌نشده با هم شمرده می‌شوند');
  t(r.text.includes('DC01') && r.text.includes('هیچ‌وقت'),
    'سرورِ بی‌تاریخ با «هیچ‌وقت» می‌آید');
  t(!/۳ سرور که/.test(r.text), 'ردیفِ بی‌نامِ جدول شمرده نمی‌شود');
  t(/۱ سرور که بکاپِ کاملش/.test(r.text) && r.text.includes('FILE01'),
    'بکاپِ کاملِ عقب‌افتاده جدا شمرده می‌شود');
}

/* ---------- مالی ---------- */
const FIN = { kind: 'fin', slug: 'sina', name: 'سینا' };
{
  const db = {
    invoices: [
      { customer: 'الف', dueDate: back(5), amount: 1000, paid: 0 },      /* وصول‌نشده */
      { customer: 'ب', dueDate: back(5), amount: 1000, paid: 1000 },     /* تسویه شده */
      { customer: 'ج', dueDate: back(2), amount: 1000, paid: 400 }       /* نیمه */
    ],
    payables: [{ beneficiary: 'د', dueDate: back(1), amount: 7000 }],
    payableNotes: [{ beneficiary: 'ه', dueDate: back(1), amount: 5000 },
                   { beneficiary: 'و', dueDate: fwd(2), amount: 3000 },
                   { beneficiary: 'ز', dueDate: fwd(SOON_DAYS + 3), amount: 9000 }],
    receivableNotes: [{ buyer: 'ح', dueDate: fwd(1), amount: 2000 }]
  };
  const r = buildDigest(FIN, {}, db, TODAY, NOW);
  t(/۲ فاکتورِ سررسیدگذشته/.test(r.text), 'فاکتورِ تسویه‌شده شمرده نمی‌شود');
  t(r.text.includes('۱٬۶۰۰'), 'ماندهٔ فاکتورها جمع می‌شود، نه کلِ مبلغ');
  t(/۱ بدهیِ سررسیدگذشته/.test(r.text) && r.text.includes('۷٬۰۰۰'), 'بدهیِ سررسیدگذشته می‌آید');
  t(/۱ چکِ پرداختنیِ سررسیدگذشته/.test(r.text), 'چکِ پرداختنیِ گذشته جدا می‌آید');
  t(/۱ چکِ پرداختنی تا ۷ روزِ آینده/.test(r.text), 'چکِ نزدیک جدا از چکِ گذشته شمرده می‌شود');
  t(!r.text.includes('۹٬۰۰۰'), 'چکی که دورتر از هفت روز است نمی‌آید');
  t(/۱ چکِ دریافتنی تا ۷ روزِ آینده/.test(r.text),
    'چکِ دریافتنی جدا از پرداختنی می‌ماند');
}

/* ---------- کارتابلِ عمومی ---------- */
{
  const r = buildDigest({ kind: 'gen', slug: 'x', name: 'نسرین' },
    { tasks: [task('کار', back(1), 'انجام نشده')] },
    { invoices: [{ customer: 'الف', dueDate: back(5), amount: 1000, paid: 0 }] }, TODAY, NOW);
  t(r.text.includes('کار') && !r.text.includes('فاکتور'),
    'کارتابلِ عمومی جدولِ مالی ندارد، پس فاکتورش هم خوانده نمی‌شود');
}

/* ---------- سرِهم: خودِ کار، با دیتابیس و رباتِ ساختگی ---------- */
function makeEnv(opts = {}) {
  const settings = new Map(Object.entries(opts.settings || {}));
  const kartabl = new Map(Object.entries(opts.kartabl || {}));
  const planners = opts.planners || [];
  const sent = [];
  const env = { DB: { prepare(sql) {
    const st = { _sql: sql, _b: [], bind(...b) { st._b = b; return st; },
      async first() {
        if (/FROM settings WHERE k=\?/.test(sql)) {
          const v = settings.get(st._b[0]);
          return v === undefined ? null : { v: JSON.stringify(v) };
        }
        return null;
      },
      async all() {
        if (/FROM planners/.test(sql)) return { results: planners };
        if (/FROM kartabl WHERE k IN/.test(sql))
          return { results: st._b.filter(k => kartabl.has(k))
            .map(k => ({ k, v: JSON.stringify(kartabl.get(k)), rev: 1, updated: NOW })) };
        return { results: [] };
      },
      async run() {
        if (/INSERT INTO settings/.test(sql)) {
          try { settings.set(st._b[0], JSON.parse(st._b[1])); } catch { /* بی‌خیال */ }
        }
        return { meta: { changes: 1 } };
      } };
    return st;
  } } };
  /* saveKartabl با batch می‌نویسد، نه با run. بی این، آزمونِ دکمهٔ
     «انجام شد» روی نبودنِ batch می‌افتاد نه روی خودِ منطق. */
  env.DB.batch = async stmts => {
    for (const st of (stmts || [])) {
      if (/INSERT INTO kartabl\(/.test(st._sql || '')) {
        try { kartabl.set(st._b[0], JSON.parse(st._b[1])); } catch { /* بی‌خیال */ }
      }
    }
    return [];
  };
  return { env, sent, settings, kartabl };
}

const KEYS = { state: 'state', db: 'db', pass: 'kartablPassHash', gen: 'kartablPassGen',
               last: 'kartablLastBackup', reset: 'kartablPassReset' };
const plannerRow = (slug, kind, extra = {}) => ({
  slug, name: slug, kind,
  cfg: JSON.stringify(Object.assign({ title: 'کارتابل ' + slug, api: slug,
    cookie: slug + '_s', keys: { state: slug + ':state', db: slug + ':db',
      pass: slug + 'Pass', gen: slug + 'Gen', last: slug + 'Last', reset: slug + 'Reset' } }, extra)),
  created: 0
});

async function withFetch(fn, reply = { ok: true }) {
  const seen = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    seen.push({ url: String(url), body: JSON.parse((init && init.body) || '{}') });
    return { status: 200, json: async () => reply };
  };
  try { return { out: await fn(), seen }; }
  finally { globalThis.fetch = real; }
}

{
  const { env, settings } = makeEnv({
    settings: { sltechSite: { tgToken: 'T', tgChat: '111' } },
    planners: [plannerRow('nasrin', 'gen')],
    kartabl: { 'nasrin:state': { tasks: [task('کارِ عقب', back(2), 'انجام نشده')] } }
  });
  const { out, seen } = await withFetch(() => kartablDigest(env, NOW));
  t(out.ok, 'کارِ روزانه بی‌خطا تمام می‌شود');
  /* این سنجه وارونه شد، و عمدی است.

     تا امروز این‌جا نوشته بود «بی‌شناسهٔ جداگانه، به گفتگوی رباتِ
     سایت می‌رود» — یعنی خلاصهٔ کارتابلی که گفتگو وصل نکرده بود،
     به گفتگوی ادمین می‌رفت. صاحبِ کارتابل دیدش و گفت نباید برود:
     کارِ روزِ یک کاربر، نه ادمین خواسته بودش نه کاربر خبر داشت.

     حالا بی‌مقصد یعنی بی‌ارسال. */
  t(seen.length === 0, 'کارتابلی که گفتگو وصل نکرده، چیزی نمی‌فرستد', seen.length);
  const row0 = (((settings.get(DIGEST_LOG) || {}).rows) || []).find(r => r.slug === 'nasrin');
  t(!!row0 && row0.skipped === 'گفتگویی وصل نشده',
    'و دلیلش ثبت می‌شود، نه به‌عنوان خطا', JSON.stringify(row0));
  /* سه کارتابلِ داخلِ کد همیشه در فهرست هستند، پس ردیف با نام پیدا
     می‌شود نه با شماره. اولین نسخهٔ این سنجه rows[0] را می‌خواند و
     siamakِ خالی را می‌دید. */
  const log = settings.get(DIGEST_LOG);
  const row = ((log || {}).rows || []).find(r => r.slug === 'nasrin');
  t(!!row && row.n === 1 && row.ok, 'اجرا در تنظیمات ثبت می‌شود', JSON.stringify(row));
  t(((log || {}).rows || []).length > 1, 'هر کارتابل ردیفِ خودش را در گزارش دارد');
}

{
  /* همان کارتابل، این‌بار با شناسه‌ای که ادمین گذاشته: باید برود —
     و به همان، نه به گفتگوی ربات. */
  const { env } = makeEnv({
    settings: { sltechSite: { tgToken: 'T', tgChat: '111' } },
    planners: [plannerRow('nasrin', 'gen', { digest: { chat: '777' } })],
    kartabl: { 'nasrin:state': { tasks: [task('کارِ عقب', back(2), 'انجام نشده')] } }
  });
  const { seen } = await withFetch(() => kartablDigest(env, NOW));
  t(seen.length === 1 && String(seen[0].body.chat_id) === '777',
    'با شناسهٔ ادمین می‌رود، و فقط به همان', JSON.stringify(seen.map(x => x.body.chat_id)));
  t(seen.every(x => String(x.body.chat_id) !== '111'),
    'و هیچ‌وقت به گفتگوی ادمینِ سایت نمی‌رود');
}

{
  /* شناسهٔ جداگانه: فقط همان‌جا، و فقط یک بار حتی با دو ربات */
  const { env } = makeEnv({
    settings: { sltechSite: { tgToken: 'T', tgChat: '111', baleToken: 'B', baleChat: '222' } },
    planners: [plannerRow('nasrin', 'gen', { digest: { chat: '999' } })],
    kartabl: { 'nasrin:state': { tasks: [task('کارِ عقب', back(2), 'انجام نشده')] } }
  });
  const { seen } = await withFetch(() => kartablDigest(env, NOW));
  t(seen.length === 1 && String(seen[0].body.chat_id) === '999',
    'با شناسهٔ جداگانه فقط یک پیام و فقط به همان گفتگو می‌رود', seen.length);
}

{
  /* خاموش، و کارتابلی که چیزی برای گفتن ندارد */
  const { env, settings } = makeEnv({
    settings: { sltechSite: { tgToken: 'T', tgChat: '111' } },
    planners: [plannerRow('a', 'gen', { digest: { off: true } }),
               plannerRow('b', 'gen')],
    kartabl: { 'a:state': { tasks: [task('عقب', back(2), 'انجام نشده')] },
               'b:state': { tasks: [task('فردا', fwd(2), 'انجام نشده')] } }
  });
  const { seen } = await withFetch(() => kartablDigest(env, NOW));
  t(seen.length === 0, 'کارتابلِ خاموش و کارتابلِ بی‌خبر هیچ‌کدام پیامی نمی‌فرستند');
  const rows = (settings.get(DIGEST_LOG) || {}).rows || [];
  t(rows.some(r => r.skipped === 'خاموش'), 'خاموش‌بودن در گزارش ثبت می‌شود');
  t(rows.some(r => r.quiet), '«چیزی نبود» جدا از «خاموش» ثبت می‌شود');
}

{
  /* ربات نگرفت: نوبت باید پس داده شود، یعنی ok=false */
  const { env } = makeEnv({
    settings: { sltechSite: { tgToken: 'T', tgChat: '111' } },
    /* مقصد لازم است، وگرنه اصلاً ارسالی در کار نیست که شکست بخورد. */
    planners: [plannerRow('a', 'gen', { digest: { chat: '555' } })],
    kartabl: { 'a:state': { tasks: [task('عقب', back(2), 'انجام نشده')] } }
  });
  const { out } = await withFetch(() => kartablDigest(env, NOW),
    { ok: false, description: 'chat not found' });
  t(out.ok === false, 'اگر پیام نرفت، کارِ روزانه شکست گزارش می‌شود تا دوباره امتحان شود');
  t(String(out.error).includes('chat not found'), 'دلیلِ خودِ تلگرام برمی‌گردد', out.error);
}

{
  /* هیچ رباتی تنظیم نشده */
  const { env } = makeEnv({
    settings: {}, planners: [plannerRow('a', 'gen')],
    kartabl: { 'a:state': { tasks: [task('عقب', back(2), 'انجام نشده')] } }
  });
  const { out, seen } = await withFetch(() => kartablDigest(env, NOW));
  t(seen.length === 0 && out.ok === false, 'بی‌ربات، پیامی نمی‌رود و شکست گزارش می‌شود');
}

{
  /* «دیتای شخصی» هیچ‌وقت در پیام نمی‌آید */
  const r = buildDigest(IT, { tasks: [task('عقب', back(1), 'انجام نشده')],
                              vault: 'U2FsdGVkX1+secret', personal: { secret: 'x' } },
    { creds: [{ title: 'رمزِ بانک' }] }, TODAY, NOW);
  t(!r.text.includes('secret') && !r.text.includes('رمزِ بانک'),
    'هیچ تکه‌ای از دیتای شخصی در خلاصه نیست');
}

const GEN = { kind: 'gen', slug: 'x', name: 'نسرین' };

/* ---------- دکمه‌های زیرِ پیام ----------

   تا امروز تنها دکمه «قطعِ خلاصه» بود: یعنی از داخلِ پیام فقط
   می‌شد خاموشش کرد. حالا کارِ امروز همان‌جا تیک می‌خورد و فهرستِ
   بریده همان‌جا کامل می‌شود. */
{
  const pack = () => {
    const h = makeEnv({
      planners: [plannerRow('sina', 'it')],
      settings: { sltechSite: { tgToken: 'TG', tgChat: '1' },
                  'dchat:sina': [{ kind: 'telegram', chat: '77', at: NOW }] },
      kartabl: { 'sina:state': { currentMonthKey: '1404|دی', tasks: [
        { task: 'کارِ یک', deadline: 25, status: 'انجام نشده', rid: 't-aaa' },
        { task: 'کارِ دو', deadline: 20, status: 'انجام نشده', rid: 't-bbb' },
        { task: 'بی‌شناسه', deadline: 25, status: 'انجام نشده' }] } }
    });
    return h;
  };

  /* --- دکمه‌ها در خودِ پیام --- */
  {
    const h = pack();
    const { seen } = await withFetch(() => kartablDigest(h.env, NOW));
    const msg = seen.filter(x => /sendMessage/.test(x.url))[0];
    t(!!msg, 'پیام رفت');
    const kb = msg && msg.body.reply_markup && msg.body.reply_markup.inline_keyboard;
    t(!!kb, 'و دکمه دارد');
    const labels = (kb || []).map(r => r[0].text);
    t(labels.some(x => /کارِ یک/.test(x)), 'دکمهٔ کارِ امروز هست', labels.join(' | '));
    t(labels.some(x => /کارِ دو/.test(x)), 'و دکمهٔ کارِ عقب‌افتاده');
    t(!labels.some(x => /بی‌شناسه/.test(x)),
      'ولی کارِ بی‌rid دکمه نمی‌گیرد — نمی‌شود گفت کدام ردیف است');
    t(/قطعِ خلاصه/.test(labels[labels.length - 1]), 'و قطع آخرین دکمه می‌ماند');
    const dat = (kb || []).map(r => r[0].callback_data);
    t(dat.some(x => x === 'dgdone:sina:t-aaa'), 'داده‌اش نامِ کارتابل و rid است',
      dat.join(' | '));
    /* ۶۴ بایت سقفِ تلگرام است */
    t(dat.every(x => new TextEncoder().encode(x).length <= 64),
      'و هیچ‌کدام از ۶۴ بایت رد نمی‌شود',
      Math.max(...dat.map(x => new TextEncoder().encode(x).length)) + ' بایت');
  }

  /* --- «انجام شد» واقعاً تیک می‌زند --- */
  {
    const h = pack();
    const r = await digestDone(h.env, 'sina', 't-aaa', 'telegram', '77');
    t(r.ok, 'تیک خورد', r.error || '');
    t(r.task === 'کارِ یک', 'و نامش برمی‌گردد', r.task);
    const after = h.kartabl.get('sina:state').tasks.find(x => x.rid === 't-aaa');
    t(after && after.status === 'انجام شد', 'و در خودِ کارتابل نشست',
      after && after.status);
    const other = h.kartabl.get('sina:state').tasks.find(x => x.rid === 't-bbb');
    t(other && other.status === 'انجام نشده', 'و بقیه دست‌نخورده ماندند');
    const again = await digestDone(h.env, 'sina', 't-aaa', 'telegram', '77');
    t(again.ok && again.already, 'بارِ دوم می‌گوید از قبل انجام شده');
  }

  /* --- و مهم‌ترین سنجهٔ این بخش ---
     گفتگویی که وصل نیست نباید بتواند کارِ کسی را تیک بزند. بی این،
     هرکس «dgdone:<نامِ کارتابل>:<rid>» را می‌ساخت. */
  {
    const h = pack();
    const r = await digestDone(h.env, 'sina', 't-aaa', 'telegram', '999');
    t(!r.ok, 'گفتگوی غریبه نمی‌تواند تیک بزند', r.error);
    const after = h.kartabl.get('sina:state').tasks.find(x => x.rid === 't-aaa');
    t(after.status === 'انجام نشده', 'و کارتابل دست‌نخورده ماند', after.status);
    const r2 = await digestDone(h.env, 'sina', 't-zzz', 'telegram', '77');
    t(!r2.ok, 'و rid ناموجود هم نه', r2.error);
  }

  /* --- «نمایشِ کامل» --- */
  {
    const h = makeEnv({
      planners: [plannerRow('sina', 'it')],
      settings: { sltechSite: { tgToken: 'TG', tgChat: '1' },
                  'dchat:sina': [{ kind: 'telegram', chat: '77', at: NOW }] },
      kartabl: { 'sina:state': { currentMonthKey: '1404|دی',
        tasks: Array.from({ length: 9 }, (_, i) =>
          ({ task: 'کارِ ' + (i + 1), deadline: 25, status: 'انجام نشده',
             rid: 't-' + i })) } }
    });
    const r = await digestFull(h.env, 'sina', 'telegram', '77', NOW);
    t(r.ok, 'جواب می‌دهد', r.error || '');
    t((r.text.match(/ • /g) || []).length === 9, 'و هر نه مورد را می‌آورد',
      (r.text.match(/ • /g) || []).length + ' سطر');
    t(!/موردِ دیگر/.test(r.text), 'و چیزی نمی‌شمارد');
    const bad = await digestFull(h.env, 'sina', 'telegram', '999', NOW);
    t(!bad.ok, 'و گفتگوی غریبه آن را هم نمی‌گیرد', bad.error);
  }

  /* --- دکمهٔ «نمایشِ کامل» فقط وقتی می‌آید که چیزی بریده شده --- */
  {
    const h = pack();
    const { seen } = await withFetch(() => kartablDigest(h.env, NOW));
    const kb = seen.filter(x => /sendMessage/.test(x.url))[0]
      .body.reply_markup.inline_keyboard;
    t(!kb.some(r => /نمایشِ کامل/.test(r[0].text)),
      'با سه کار چیزی بریده نشده، پس دکمهٔ نمایشِ کامل نمی‌آید');
  }
}

/* ---------- مناسبتِ تقویم ----------
   تقویم مناسبت دارد — تولد، سالگرد، سررسید — و تا امروز هیچ‌کدام در
   خلاصه نمی‌آمد. قاعده‌اش همان قاعدهٔ خودِ صفحه است و باید هم باشد،
   وگرنه آدم در تقویم یک چیز می‌بیند و در پیام چیزِ دیگر. */
console.log('\n— مناسبتِ تقویم —');
{
  const ev = (d, n, r, h) => ({ id: String(Math.random()), d, n, r, h: h || '' });
  /* کلیدِ تاریخ در خودِ صفحه با رقمِ لاتین نوشته می‌شود. */
  const one2 = buildDigest(GEN, { calEvt: [ev('1405/10/05', 'سررسیدِ قرارداد', 0)] },
    {}, '1405/10/05', NOW);
  t(one2.n === 1 && /سررسیدِ قرارداد/.test(one2.text),
    'مناسبتِ همین روز می‌آید', one2.n);
  t(/🎉/.test(one2.text), 'و نشانهٔ خودش را دارد');

  const far = buildDigest(GEN, { calEvt: [ev('1405/10/09', 'بعداً', 0)] }, {}, '1405/10/05', NOW);
  t(far.n === 0, 'ولی مناسبتِ روزِ دیگر نه', far.n);

  /* سالانه: تولدی که سال‌ها پیش ثبت شده باید امسال هم سرِ همان روز
     باشد. بی این، مناسبتِ تکرارشونده فقط یک بار در عمرش می‌آمد. */
  const year = buildDigest(GEN, { calEvt: [ev('1399/10/05', 'تولدِ سارا', 12, '09:00')] },
    {}, '1405/10/05', NOW);
  t(year.n === 1 && /تولدِ سارا/.test(year.text), 'مناسبتِ سالانه هر سال می‌آید', year.n);
  t(/۰۹:۰۰/.test(year.text), 'و ساعتش هم گفته می‌شود');

  const yearOld = buildDigest(GEN, { calEvt: [ev('1399/10/05', 'تولدِ سارا', 'y')] },
    {}, '1405/10/05', NOW);
  t(yearOld.n === 1, 'و شکلِ قدیمیِ «y» هم هنوز فهمیده می‌شود', yearOld.n);

  const month = buildDigest(GEN, { calEvt: [ev('1405/07/05', 'قسط', 1)] }, {}, '1405/10/05', NOW);
  t(month.n === 1, 'ماهانه هم', month.n);
  const month3 = buildDigest(GEN, { calEvt: [ev('1405/08/05', 'سه‌ماهه', 3)] }, {}, '1405/10/05', NOW);
  t(month3.n === 0, 'و دورهٔ سه‌ماهه در ماهِ میانی نمی‌آید', month3.n);

  /* ۳۱ اسفند در سالِ غیرکبیسه نیست؛ مناسبتی که آن روز ثبت شده نباید
     گم شود. همان لبه‌ای که calevt هم جداگانه می‌سنجد. */
  const esfand = buildDigest(GEN, { calEvt: [ev('1403/12/30', 'سالگرد', 12)] },
    {}, '1404/12/29', NOW);
  t(esfand.n === 1, 'و ۳۰ اسفند در سالِ غیرکبیسه روی ۲۹ می‌افتد، نه هیچ', esfand.n);
}

/* ---------- ستاره‌ای که در پیام‌رسان هم می‌رود ---------- */
console.log('\n— یادآوریِ ستاره‌دار —');
{
  const row = (extra) => Object.assign({ day: 7, main: 'تماس با بانک', meet: '', status: '' }, extra);
  const at = '2026-12-26T11:30';
  const on = buildDigest(GEN, { days: [row({ important: true, digestSend: true, reminderAt: at })] },
    {}, jalali(Date.parse(at)), NOW);
  t(on.n === 1 && /تماس با بانک/.test(on.text), 'ردیفِ ستاره‌دارِ امروز می‌آید', on.n);
  t(/⭐/.test(on.text) && /۱۱:۳۰/.test(on.text), 'با ساعتش');

  const off = buildDigest(GEN, { days: [row({ important: true, reminderAt: at })] },
    {}, jalali(Date.parse(at)), NOW);
  t(off.n === 0, 'ولی ستاره‌ای که گزینهٔ پیام‌رسانش روشن نیست، نه', off.n);

  const other = buildDigest(GEN, { days: [row({ important: true, digestSend: true,
    reminderAt: '2026-12-31T11:30' })] }, {}, jalali(Date.parse(at)), NOW);
  t(other.n === 0, 'و یادآوریِ روزِ دیگر هم نه — وگرنه هر صبح همان فهرست تکرار می‌شد', other.n);
}

/* ---------- تیک‌های خودِ کاربر ----------
   «چه چیزی برایم مهم است» را فقط صاحبِ کارتابل می‌داند. نکتهٔ ظریف:
   چیزی که خاموش شده نباید در شمارش هم بیاید، وگرنه خلاصه‌ای فرستاده
   می‌شود که تنها محتوایش همان چیزِ خاموش است — یعنی یک پیامِ خالی. */
console.log('\n— تیک‌های کاربر —');
{
  /* تاریخِ «امروز» همیشه از jalali() می‌آید و رقمش لاتین است؛ رقمِ
     فارسی فقط در *دادهٔ* کارتابل پیدا می‌شود و asDate یک‌دستش می‌کند.
     نسخهٔ اولِ همین آزمون امروز را فارسی داد و جواب تصادفاً درست
     درآمد: رقمِ فارسی از هر رقمِ لاتینی بزرگ‌تر است، پس همهٔ کارها
     «عقب‌افتاده» شدند و عددِ کل اتفاقاً همان شد. */
  const base = {
    tasks: [{ task: 'عقب', deadline: '۱۴۰۵/۱۰/۰۱', status: 'انجام نشده' },
            { task: 'امروز', deadline: '۱۴۰۵/۱۰/۰۵', status: 'انجام نشده' }],
    days: [{ day: 5, createdDate: '۱۴۰۵/۱۰/۰۵', main: 'بازدید', meet: 'جلسه' }]
  };
  const D5 = '1405/10/05';
  const all = buildDigest(GEN, base, {}, D5, NOW);
  t(all.n === 2 && /عقب‌افتاده/.test(all.text) && /کارِ امروز/.test(all.text) &&
    /بازدید/.test(all.text), 'بی‌تنظیم، همه‌چیز می‌آید', all.n);

  const noLate = buildDigest(GEN, Object.assign({ digestPick: { late: false } }, base),
    {}, D5, NOW);
  t(!/عقب‌افتاده/.test(noLate.text), 'خاموش‌کردنِ «عقب‌افتاده» آن را برمی‌دارد');
  t(/کارِ امروز/.test(noLate.text) && /بازدید/.test(noLate.text),
    'و بقیه سرِ جایشان می‌مانند', noLate.text.split('\n')[2] || '');

  const noDaily = buildDigest(GEN, Object.assign({ digestPick: { daily: false } }, base),
    {}, D5, NOW);
  t(!/برنامهٔ امروز/.test(noDaily.text), 'و خاموش‌کردنِ «برنامهٔ روزانه» هم');

  /* تنها چیزِ موجود خاموش است: باید سکوت شود، نه پیامِ بی‌محتوا. */
  const silent = buildDigest(GEN,
    { digestPick: { daily: false }, days: base.days }, {}, D5, NOW);
  t(silent.n === 0 && silent.text === '',
    'و وقتی تنها محتوای خلاصه خاموش شده باشد، اصلاً پیامی نمی‌رود', silent.n);

  /* کارتابلِ مالی: خاموش‌کردنِ بخشِ مالی باید عددهای مالی را هم ببرد. */
  const finOff = buildDigest(FIN, { digestPick: { fin: false } },
    { invoices: [{ invoiceNo: '1', customer: 'پ', dueDate: '۱۴۰۵/۰۹/۰۱', amount: 100, paid: 0 }] },
    D5, NOW);
  t(finOff.n === 0, 'و در کارتابلِ مالی هم همین‌طور', finOff.n);

  t(pickOf({}).late === true && pickOf({ digestPick: { late: false } }).late === false,
    'pickOf: کلیدِ نبوده یعنی روشن، فقط «false»ِ صریح یعنی خاموش');
  t(DIGEST_KEYS.length === 7, 'هفت گزینه', DIGEST_KEYS.length);
}

/* ==================== پیش‌نمایشِ ادمین ====================

   سنجهٔ اصلیِ این بخش یک «نبود» است: هیچ چیزی نباید ارسال شود.
   پیش از این، تنها راهِ دیدنِ متن، زدنِ «ارسالِ آزمایشی» بود — یعنی
   هر بار که ادمین می‌خواست متن را کنترل کند، یک پیامِ واقعی در
   تلگرامِ کاربر می‌نشست. کاربر هم نمی‌دانست چرا.

   هارنس هر fetch را می‌شمارد، پس اگر روزی کسی ارسال را به این مسیر
   برگرداند، همین‌جا می‌افتد. */
console.log('===== پیش‌نمایشِ ادمین =====');
{
  const panel = plannerRow('sina', 'it');
  const mk = () => makeEnv({
    planners: [panel],
    settings: { sltechSite: { tgToken: 'TG', tgChat: '1' },
                'dchat:sina': [{ kind: 'telegram', chat: '77', at: NOW }] },
    kartabl: { 'sina:state': { currentMonthKey: '1404|دی',
      tasks: Array.from({ length: 9 }, (_, i) =>
        ({ task: 'کارِ ' + (i + 1), deadline: 25, status: 'انجام نشده',
           rid: 't-' + i })) } }
  });

  {
    const h = mk();
    const pn = await panelBySlug(h.env, 'sina');
    const before = h.sent ? h.sent.length : 0;
    const r = await digestPreview(h.env, pn, NOW, false);
    t(r.ok, 'پیش‌نمایش جواب می‌دهد', r.error || '');
    t(r.n > 0, 'و چیزی برای گفتن دارد', r.n);
    t(/خلاصهٔ امروزِ/.test(r.text), 'و متنش همان خلاصه است',
      r.text.slice(0, 40));
    /* هستهٔ ماجرا. */
    t((h.sent ? h.sent.length : 0) === before,
      'و هیچ پیامی نمی‌رود — نه به کاربر، نه به ادمین',
      'ارسال‌ها: ' + (h.sent ? h.sent.length : 0));
  }

  /* کوتاه و کامل باید فرق کنند، وگرنه دکمهٔ تعویض بی‌معناست. */
  {
    const h = mk();
    const pn = await panelBySlug(h.env, 'sina');
    const short = await digestPreview(h.env, pn, NOW, false);
    const full = await digestPreview(h.env, pn, NOW, true);
    t(short.more, 'نسخهٔ کوتاه می‌گوید چیزی جا مانده', short.more);
    t((full.text.match(/ • /g) || []).length === 9,
      'و نسخهٔ کامل هر نه مورد را دارد',
      (full.text.match(/ • /g) || []).length + ' سطر');
    t(full.text.length > short.text.length, 'و بلندتر است');
    t(!/موردِ دیگر/.test(full.text), 'و دیگر چیزی نمی‌شمارد');
    t((h.sent ? h.sent.length : 0) === 0, 'و باز هم هیچ ارسالی نبود');
  }

  /* خاموش‌بودن جلوی دیدن را نمی‌گیرد: ادمین باید بتواند پیش از
     روشن‌کردن ببیند چه می‌رود. ولی باید بداند که خاموش است. */
  {
    const off = Object.assign({}, panel, { digest: { chat: '', off: true } });
    const h = makeEnv({
      planners: [off],
      settings: { sltechSite: { tgToken: 'TG', tgChat: '1' } },
      kartabl: { 'sina:state': { currentMonthKey: '1404|دی',
        tasks: [{ task: 'یک کار', deadline: 25, status: 'انجام نشده', rid: 't-1' }] } }
    });
    const pn = await panelBySlug(h.env, 'sina');
    const r = await digestPreview(h.env,
      Object.assign({}, pn, { digest: { chat: '', off: true } }), NOW, false);
    t(r.ok, 'کارتابلِ خاموش هم پیش‌نمایش می‌دهد', r.error || '');
    t(r.off === true, 'و صریح می‌گوید که خاموش است', r.off);
    t((h.sent ? h.sent.length : 0) === 0, 'و چیزی هم نفرستاد');
  }

  /* روزِ خلوت: متن خالی و n صفر، نه خطا. */
  {
    const h = makeEnv({
      planners: [panel],
      settings: { sltechSite: { tgToken: 'TG', tgChat: '1' } },
      kartabl: { 'sina:state': { currentMonthKey: '1404|دی', tasks: [] } }
    });
    const pn = await panelBySlug(h.env, 'sina');
    const r = await digestPreview(h.env, pn, NOW, false);
    t(r.ok, 'روزِ خلوت خطا نیست', r.error || '');
    t(r.n === 0, 'و می‌گوید چیزی برای گفتن نیست', r.n);
  }
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
