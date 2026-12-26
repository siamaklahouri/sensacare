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
         SOON_DAYS, RESTORE_DAYS, FULLBACKUP_DAYS, DIGEST_LOG } from '../src/kartabl-digest.js';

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
    const st = { _b: [], bind(...b) { st._b = b; return st; },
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
  return { env, sent, settings };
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
  t(seen.length === 1, 'یک پیام رفت', seen.length);
  t(seen.length === 1 && String(seen[0].body.chat_id) === '111',
    'بی‌شناسهٔ جداگانه، به گفتگوی رباتِ سایت می‌رود');
  t(seen.length === 1 && seen[0].body.text.includes('کارِ عقب'), 'متنِ پیام همان خلاصه است');
  /* سه کارتابلِ داخلِ کد همیشه در فهرست هستند، پس ردیف با نام پیدا
     می‌شود نه با شماره. اولین نسخهٔ این سنجه rows[0] را می‌خواند و
     siamakِ خالی را می‌دید. */
  const log = settings.get(DIGEST_LOG);
  const row = ((log || {}).rows || []).find(r => r.slug === 'nasrin');
  t(!!row && row.n === 1 && row.ok, 'اجرا در تنظیمات ثبت می‌شود', JSON.stringify(row));
  t(((log || {}).rows || []).length > 1, 'هر کارتابل ردیفِ خودش را در گزارش دارد');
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
    planners: [plannerRow('a', 'gen')],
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

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
