/* گزارش‌ساز: آن‌چه می‌بینی همانی باشد که خواسته‌ای.

   شکایتِ کاربر این بود که «اشتباه کار می‌کند». عددهایش غلط نبود —
   عددها دقیقاً با چیزی که جدا حساب شده بود می‌خواندند. غلط این بود
   که چیزی را نشان می‌داد که کسی نخواسته: پیش‌فرضش «جمعِ اولین ستونِ
   عددی» بود، پس فایلی که ستونِ مبلغ داشت با جمعِ مبلغ باز می‌شد،
   درحالی‌که کاربر دنبالِ شمارشِ نفرات در یک شهر بود. و رسیدن به آن
   سه کشویی از هشت کشویی لازم داشت.

   گزارشی که کسی نخواسته، غلط است حتی وقتی عددش درست باشد.

   پس این آزمون دو چیز را با هم نگه می‌دارد: عددها درست بمانند (با
   حسابی که این‌جا جداگانه انجام می‌شود، نه با خودِ صفحه)، و رسیدن
   به جوابِ معمولی ساده بماند. */
import { launch, calm } from './pw.mjs';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const SLUG = 'siamak';
const KPASS = process.env.VS_IT_PASS || 'siamaksiamak';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- فایل، و جوابِ درست که همین‌جا حساب می‌شود ---------- */
const names = ['علی رضایی', 'مریم احمدی', 'حسن کریمی', 'زهرا موسوی',
               'رضا قاسمی', 'سارا نجفی', 'امیر حسینی', 'فاطمه صادقی'];
const cities = ['تهران', 'اصفهان', 'شیراز', 'مشهد', 'تبریز'];
const kinds = ['نصب', 'تعمیر', 'بازدید'];

/* تصادفیِ تکرارپذیر: آزمون باید هر بار همان فایل را بسازد.

   بارِ اول ضرب را با * نوشتم و نتیجه از محدودهٔ عددِ صحیحِ دقیقِ
   جاوااسکریپت بیرون زد: مولد روی یکی‌دو مقدار گیر کرد و فایلِ آزمون
   شد ۲۹۹ ردیفِ یک نفر و یک ردیفِ نفرِ دوم. آزمون سبز بود و هیچ ثابت
   نمی‌کرد. imul ضربِ سی‌ودو بیتیِ درست را می‌دهد. */
let seed = 20260101 >>> 0;
const rnd = n => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed >>> 8) % n;
};

const rows = [];
for (let i = 0; i < 300; i++)
  rows.push([names[rnd(names.length)], cities[rnd(cities.length)], kinds[rnd(kinds.length)],
             1 + rnd(8), (50 + rnd(850)) * 1000]);

const csv = '﻿' + [['نام', 'شهر', 'نوع کار', 'تعداد', 'مبلغ']].concat(rows)
  .map(r => r.join(',')).join('\n');
const dir = mkdtempSync(join(tmpdir(), 'rep-'));
const file = join(dir, 'people.csv');
writeFileSync(file, csv, 'utf8');

const countBy = (pick, keep) => {
  const m = new Map();
  for (const r of rows) {
    if (keep && !keep(r)) continue;
    const k = pick(r);
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(b[0], 'fa'));
};
const sumBy = (pick, val, keep) => {
  const m = new Map();
  for (const r of rows) {
    if (keep && !keep(r)) continue;
    m.set(pick(r), (m.get(pick(r)) || 0) + val(r));
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

const inTehran = countBy(r => r[0], r => r[1] === 'تهران');
const allByName = countBy(r => r[0]);
const moneyTehran = sumBy(r => r[0], r => r[4], r => r[1] === 'تهران');

/* نگهبانِ خودِ آزمون: اگر دادهٔ ساختگی پخش نباشد، هرچه زیرش سبز شود
   بی‌معنی است. */
t(allByName.length === names.length, 'دادهٔ آزمون هر هشت نام را دارد',
  allByName.length + ' نام');
t(allByName[0][1] < rows.length / 3, 'و روی یک نفر جمع نشده',
  'پرتکرارترین: ' + allByName[0][1] + ' از ' + rows.length);
t(inTehran.length >= 5, 'و تهران هم چند نفر دارد', inTehran.length + ' نفر');

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async pw => {
  await fetch('/api/kartabl/login', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: pw })
  });
}, KPASS);
await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'networkidle' });
await calm(p);
await p.evaluate(() => document.querySelector('.navbtn[data-view="report"]').click());
await p.waitForTimeout(500);
await p.setInputFiles('#rpFile', file);
await p.waitForTimeout(2600);

const table = () => p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#rpTab tbody tr')).map(tr =>
    [].slice.call(tr.children).map(td => td.textContent.replace(/\s+/g, ' ').trim())));
const en = s => String(s).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^\d-]/g, '');

console.log('===== پیش‌فرض: چیزی که نخواسته‌ای نشان نده =====');
const q = await p.evaluate(() => document.querySelector('.rp-q').textContent.replace(/\s+/g, ' ').trim());
t(/تعدادِ ردیف‌ها/.test(await p.evaluate(() =>
    (document.getElementById('rpAgg').selectedOptions[0] || {}).text || '')),
  'پیش‌فرض شمارشِ ردیف است، نه جمعِ ستونی که کسی نخواسته',
  await p.evaluate(() => (document.getElementById('rpAgg').selectedOptions[0] || {}).text));
t(/می‌خواهم/.test(q) && /برای هر/.test(q),
  'و تنظیم‌ها یک جملهٔ خواندنی‌اند، نه فرم', q.slice(0, 60));
t(await p.evaluate(() => document.getElementById('rpValWrap').hidden),
  'وقتی شمارش است، «روی کدام ستون» از جمله برداشته می‌شود');

const seen = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#view-report select')).filter(s => s.offsetParent).length);
t(seen <= 6, 'و بیشتر از شش کشویی جلوی چشم نیست — پیش از این یازده‌تا بود', seen + ' کشویی');
t(await p.evaluate(() => !document.querySelector('.rp-more').open),
  'بقیه زیرِ «تنظیماتِ بیشتر» بسته‌اند');
t(await p.evaluate(() => !document.getElementById('rpKind').offsetParent),
  'و واقعاً پنهان‌اند، نه فقط به‌ظاهر');

console.log('\n===== عددها، با حسابی جدا از خودِ صفحه =====');
let tb = await table();
t(tb.length === allByName.length, 'همهٔ نام‌ها یک ردیف شدند',
  tb.length + ' از ' + allByName.length);
/* نگاشت سنجیده می‌شود نه ترتیب: وقتی چند نفر شمارِ برابر دارند،
   ترتیبشان بینِ هر دو مرتب‌سازیِ درست می‌تواند فرق کند و این خطا
   نیست. آن‌چه باید درست باشد، عددِ هر نام است — و این‌که ترتیب
   نزولی بماند. */
const asMap = list => new Map(list.map(x => [x[0], String(x[1])]));
const want = asMap(allByName);
const gotAll = new Map(tb.map(r => [r[0], en(r[1])]));
const diff = [...want.entries()].filter(([k, v]) => gotAll.get(k) !== v);
t(diff.length === 0, 'و شمارشِ هر نام با حسابِ مستقل می‌خواند',
  diff.length ? diff.map(([k, v]) => k + ': ' + gotAll.get(k) + '≠' + v).join('  ')
              : [...want.entries()].slice(0, 3).map(([k, v]) => k + ':' + v).join('  '));
const nums = tb.map(r => Number(en(r[1])));
t(nums.every((n, i) => i === 0 || nums[i - 1] >= n), 'و از بیشترین به کمترین مرتب است',
  nums.join('،'));

console.log('\n===== همان کاری که کاربر می‌خواست: نفرات در یک شهر =====');
await p.selectOption('#rpFilCol', 'شهر');
await p.waitForTimeout(400);
await p.selectOption('#rpFilVal', 'تهران');
await p.waitForTimeout(700);
tb = await table();
t(tb.length === inTehran.length, 'فقط نفراتِ تهران ماندند',
  tb.length + ' از ' + inTehran.length);
const wantT = asMap(inTehran);
const gotT = new Map(tb.map(r => [r[0], en(r[1])]));
const diffT = [...wantT.entries()].filter(([k, v]) => gotT.get(k) !== v);
t(diffT.length === 0, 'و تعدادِ هرکدام درست است',
  diffT.length ? diffT.map(([k, v]) => k + ': ' + gotT.get(k) + '≠' + v).join('  ')
               : [...wantT.entries()].slice(0, 4).map(([k, v]) => k + ':' + v).join('  '));
const card = await p.evaluate(() =>
  (document.querySelector('#rpCards > *') || {}).textContent || '');
const tehranRows = rows.filter(r => r[1] === 'تهران').length;
t(en(card).indexOf(String(tehranRows)) >= 0,
  'و کارتِ بالا می‌گوید از چند ردیفِ کل، چندتا مانده',
  card.replace(/\s+/g, ' ').trim());

console.log('\n===== و وقتی واقعاً جمع می‌خواهی =====');
await p.selectOption('#rpAgg', 'sum');
await p.waitForTimeout(300);
await p.selectOption('#rpVal', 'مبلغ');
await p.waitForTimeout(700);
t(!(await p.evaluate(() => document.getElementById('rpValWrap').hidden)),
  'حالا «روی کدام ستون» به جمله برمی‌گردد');
tb = await table();
const wantM = asMap(moneyTehran);
const gotM = new Map(tb.map(r => [r[0], en(r[1])]));
const diffM = [...wantM.entries()].filter(([k, v]) => gotM.get(k) !== v);
t(diffM.length === 0, 'و جمعِ مبلغِ هر نفر در تهران درست است',
  diffM.length ? diffM.map(([k, v]) => k + ': ' + gotM.get(k) + '≠' + v).join('  ')
               : [...wantM.entries()].slice(0, 2).map(([k, v]) => k + ':' + v).join('  '));

t(errs.length === 0, 'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 140));

await b.close();
rmSync(dir, { recursive: true, force: true });
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
