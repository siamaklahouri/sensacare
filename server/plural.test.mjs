/* جمله‌های خبرها، برای یکی و برای چندتا.

   فارسی بعدِ عدد اسم را جمع نمی‌بندد، ولی ضمیر و فعل را جمع می‌بندد.
   خبرها هر دو را اشتباه می‌گفتند و هر دو خطا هم در یک جمله جمع شده
   بود: «۱ کار از مهلتشان گذشته و هنوز انجام نشده‌اند» — عددش را آدم
   «یک» می‌گوید، ضمیرش باید «مهلتش» باشد و فعلش «نشده». بخشِ مالی
   برعکسش را می‌کرد: «۵ فاکتور سررسیدش گذشته».

   این آزمون هر دو حالت را از خودِ صفحه می‌خواند، نه از کد: یک کار
   می‌گذارد و جمله را می‌خوانَد، بعد دو کار. */
import { launch, calm } from './pw.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();

async function open(slug, pass) {
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto(BASE + '/' + slug + '/', { waitUntil: 'domcontentloaded' });
  await p.evaluate(async pw => {
    await fetch('/api/kartabl/login', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: pw })
    });
  }, pass);
  await p.goto(BASE + '/' + slug + '/', { waitUntil: 'networkidle' });
  await calm(p);
  return p;
}

const p = await open('siamak', process.env.VS_IT_PASS || 'siamaksiamak');

console.log('===== خودِ کمک‌تابع =====');
const plu = await p.evaluate(() => ({
  one: PLU.n(1, 'کار'), two: PLU.n(2, 'کار'), bare: PLU.n(1),
  p1: PLU.pick(1, 'مهلتش', 'مهلتشان'), p2: PLU.pick(5, 'مهلتش', 'مهلتشان')
}));
t(plu.one === 'یک کار', 'یکی: «یک کار»، نه «۱ کار»', plu.one);
t(plu.two === '۲ کار', 'دوتا: «۲ کار» با رقمِ فارسی', plu.two);
t(plu.bare === 'یک', 'بی‌اسم هم کار می‌کند', plu.bare);
t(plu.p1 === 'مهلتش' && plu.p2 === 'مهلتشان', 'و ضمیر را درست می‌چیند',
  plu.p1 + ' / ' + plu.p2);

/* روزِ ماه را خودِ صفحه می‌گوید؛ مهلتِ گذشته باید کمتر از امروز
   باشد، پس اگر امروز اولِ ماه است این بخش معنا ندارد. */
const day = await p.evaluate(() => {
  try { return DatePick.today().jd; } catch (e) { return 0; }
});

console.log('\n===== نوارِ داشبورد =====');
/* «کارِ عقب‌افتاده» فقط در ماهِ جاری معنا دارد — ماهِ کاری اگر ماهِ
   دیگری باشد، نوار هیچ‌چیز نمی‌گوید و این درست است. در مجموعهٔ کامل،
   آزمون‌های دیگر ماه را عوض می‌کنند، پس خودمان برش می‌گردانیم. */
const barWith = async n => p.evaluate(k => {
  try {
    const d = getTodayJalaliStr().split('/');
    state.currentMonthKey = parseInt(d[0], 10) + '|' + JALALI_MONTH_NAMES[parseInt(d[1], 10) - 1];
  } catch (e) { }
  state.tasks = [];
  for (var i = 0; i < k; i++)
    state.tasks.push({ category: 'آزمونِ جمله', task: 'کارِ ' + (i + 1), owner: '-',
                       deadline: '1', status: 'انجام نشده', priority: 'بالا' });
  renderOverdueBar();
  var el = document.getElementById('odBar');
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}, n);

if (day > 2) {
  const one = await barWith(1);
  t(/یک کار/.test(one), 'یک کارِ عقب‌افتاده: «یک کار»', one.slice(0, 80));
  t(/مهلتش گذشته/.test(one) && !/مهلتشان/.test(one), 'و ضمیرش جمع نیست', one.slice(0, 80));
  t(/انجام نشده\./.test(one) && !/نشده‌اند/.test(one), 'و فعلش هم نه', one.slice(0, 80));
  t(/دیدنش(?!ان)/.test(one), 'دکمه‌اش هم «دیدنش» است، نه «دیدنشان»',
    (one.match(/دیدنش\S*/) || [''])[0]);

  const two = await barWith(3);
  t(/۳ کار/.test(two), 'سه کار: «۳ کار»', two.slice(0, 80));
  t(/مهلتشان گذشته/.test(two), 'و این‌جا ضمیر جمع است', two.slice(0, 80));
  t(/نشده‌اند/.test(two), 'و فعل هم جمع', two.slice(0, 80));
  t(/دیدنشان/.test(two), 'و دکمه «دیدنشان»');
} else {
  t(true, 'امروز اولِ ماه است و «مهلتِ گذشته» معنا ندارد — این بخش رد شد', 'روز ' + day);
}

console.log('\n===== زنگوله =====');
/* زنگوله مهلت را تاریخِ کامل می‌خواند، نه روزِ ماه. */
const bellWith = async n => p.evaluate(k => {
  state.tasks = [];
  for (var i = 0; i < k; i++)
    state.tasks.push({ category: 'آزمونِ جمله', task: 'کارِ کهنهٔ ' + (i + 1), owner: '-',
                       deadline: '1390/01/01', status: 'انجام نشده', priority: 'بالا' });
  if (window.BELL) BELL.refresh();
  var el = document.getElementById('bellListK');
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}, n);

const b1 = await bellWith(1);
t(/کارِ عقب‌افتاده/.test(b1) && !/کارهای عقب‌افتاده/.test(b1),
  'یک کار: عنوانِ خبر «کارِ عقب‌افتاده»', (b1.match(/کار\S* عقب‌افتاده/) || [''])[0]);
t(/کارِ کهنهٔ [1۱]/.test(b1) && !/یک کار —/.test(b1),
  'و متنش خودِ نامِ کار است، نه «۱ کار — نام»', b1.slice(0, 70));

const b3 = await bellWith(3);
t(/کارهای عقب‌افتاده/.test(b3), 'سه کار: «کارهای عقب‌افتاده»',
  (b3.match(/کار\S* عقب‌افتاده/) || [''])[0]);
t(/۳ کار —/.test(b3), 'و متنش «۳ کار — نامِ اولی»', b3.slice(0, 70));

console.log('\n===== بخشِ مالی =====');
const f = await open('sina', process.env.VS_FIN_PASS || 'sinasinasina');
const finBar = async n => f.evaluate(k => {
  invoicesData = [];
  for (var i = 0; i < k; i++)
    invoicesData.push({ number: 'آزمون-' + (i + 1), customer: 'مشتری', date: '1390/01/01',
                        dueDate: '1390/01/01', amount: 1000, paid: 0, status: 'در جریان' });
  renderOverdueBar();
  var el = document.getElementById('odBar');
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}, n);

const f1 = await finBar(1);
t(/یک فاکتور/.test(f1), 'یک فاکتورِ سررسیدگذشته: «یک فاکتور»', f1.slice(0, 80));
t(/سررسیدش گذشته/.test(f1) && !/سررسیدشان/.test(f1), 'و ضمیرش جمع نیست', f1.slice(0, 80));
t(/وصول نشده\./.test(f1), 'و فعلش هم نه', f1.slice(0, 80));

const f2 = await finBar(2);
t(/۲ فاکتور/.test(f2), 'دو فاکتور: «۲ فاکتور»', f2.slice(0, 80));
t(/سررسیدشان گذشته/.test(f2), 'و ضمیر جمع شد — پیش از این «سررسیدش» می‌گفت', f2.slice(0, 80));
t(/وصول نشده‌اند/.test(f2), 'و فعل هم جمع شد', f2.slice(0, 80));

await b.close();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
