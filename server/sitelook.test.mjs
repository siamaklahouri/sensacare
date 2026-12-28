/* سایتِ معرفی: تصویرهای خوانا و منوی گوشی.

   دو چیز روی صفحهٔ اولِ سایت ضعیف بود و صاحبش گفت درستشان کن:

   یک) صفحه ۱۰۸۰ پیکسل عرض دارد و عکسِ کارتابل ۱۲۸۰ پیکسل است، پس
   در ۴۰٪ اندازهٔ خودش می‌نشست و هیچ‌چیزش خوانده نمی‌شد. عکس‌ها لینکِ
   فایل بودند و در تبِ تازه باز می‌شدند، ولی هیچ نشانه‌ای نداشتند —
   و متنِ بخش هم نوشته بود «روی هرکدام بزنید تا بزرگ شود»، قولی که
   هیچ‌چیز روی صفحه تأییدش نمی‌کرد.

   دو) زیرِ ۶۲۰ پیکسل، نُه پیوند در دو ردیف می‌نشستند و ۲۰۹ پیکسلِ
   اولِ صفحه پیش از تیتر می‌رفت.

   این آزمون هر دو را می‌سنجد، و هم‌زمان مراقبِ چیزی است که آسان
   خراب می‌شود: صفحه نباید افقی اسکرول شود و نباید خطا بدهد. */
import { launch } from './pw.mjs';
import { HOME } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };
const b = await launch();

console.log('===== صفحه سالم بالا می‌آید =====');
for (const [tag, w, h] of [['دسکتاپ', 1440, 1000], ['گوشی', 400, 860]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errs = [], cons = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') cons.push(m.text().slice(0, 90)); });
  await p.goto(HOME, { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(1500);
  t(errs.length === 0, tag + ': خطای جاوااسکریپت ندارد', errs[0] || '—');
  t(cons.length === 0, tag + ': خطای کنسول ندارد', cons[0] || '—');
  t(!(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)),
    tag + ': افقی اسکرول نمی‌شود');
  await p.close();
}

console.log('\n===== تصویرها بزرگ می‌شوند =====');
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto(HOME, { waitUntil: 'networkidle' }).catch(() => {});
await p.waitForTimeout(1400);

const signs = await p.evaluate(() => document.querySelectorAll('.zoom-sign').length);
t(signs === 4, 'روی هر چهار عکس نشانهٔ «بزرگ‌تر ببین» هست', signs + ' تا');

/* اگر اصلاً سیم‌کشی نشده باشد، آزمون باید همین را گزارش کند و
   جلو برود — نه این‌که روی نبودنِ عنصر کرش کند و بقیه را نسنجد. */
const hasHero = await p.$('.hero-shot [data-zoom]');
t(!!hasHero, 'عکسِ سربرگ سیم‌کشی شده است');
if (hasHero) { await hasHero.click(); await p.waitForTimeout(700); }
const big = await p.evaluate(() => {
  const l = document.querySelector('.zoom-lay');
  if (!l || l.hidden) return null;
  const i = l.querySelector('img');
  return { w: i.offsetWidth, nat: i.naturalWidth, cap: !!l.querySelector('figcaption').textContent.trim() };
});
t(!!big, 'عکسِ سربرگ باز می‌شود');
/* همین عدد کلِ ماجراست: روی صفحه ۵۱۵ پیکسل بود. */
t(big && big.w > 1000, 'و بزرگ‌تر از ۱۰۰۰ پیکسل دیده می‌شود', big ? big.w + 'px از ' + big.nat : '—');
t(big && big.cap, 'و توضیحش را هم دارد');

if (big) {
  await p.click('.zoom-lay img'); await p.waitForTimeout(350);
  t(await p.evaluate(() => !document.querySelector('.zoom-lay').hidden),
    'کلیک روی خودِ عکس نمی‌بنددش');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  t(await p.evaluate(() => document.querySelector('.zoom-lay').hidden), 'و Escape می‌بنددش');
} else { t(false, 'کلیک روی خودِ عکس نمی‌بنددش'); t(false, 'و Escape می‌بنددش'); }

const three = await p.evaluate(async () => {
  const a = [...document.querySelectorAll('.shots [data-zoom]')]; let good = 0;
  for (const el of a) {
    el.click(); await new Promise(r => setTimeout(r, 260));
    const l = document.querySelector('.zoom-lay');
    if (l && !l.hidden && l.querySelector('img').src) good++;
    const x = document.querySelector('.zoom-x'); if (x) x.click();
    await new Promise(r => setTimeout(r, 260));
  }
  return { total: a.length, good };
});
t(three.total === 3 && three.good === 3, 'هر سه عکسِ بخشِ تصویرها هم باز می‌شوند', JSON.stringify(three));

/* لینکِ فایل سرِ جایش مانده: اگر جاوااسکریپت نیامد، همان رفتارِ
   قبلی کار می‌کند. */
t(await p.evaluate(() => [...document.querySelectorAll('.shots a[data-zoom]')]
    .every(a => (a.getAttribute('href') || '').indexOf('/shots/') === 0)),
  'و لینکِ فایلشان دست‌نخورده مانده');
await p.close();

console.log('\n===== منوی گوشی =====');
const q = await b.newPage({ viewport: { width: 400, height: 860 } });
await q.goto(HOME, { waitUntil: 'networkidle' }).catch(() => {});
await q.waitForTimeout(1400);
const read = () => q.evaluate(() => {
  const nav = document.querySelector('.topnav'), btn = document.getElementById('menuBtn');
  return { open: !!nav && nav.classList.contains('open'), h: nav ? Math.round(nav.offsetHeight) : 0,
    btn: !!btn && getComputedStyle(btn).display !== 'none',
    aria: btn ? btn.getAttribute('aria-expanded') : null,
    h1: Math.round(document.querySelector('h1').getBoundingClientRect().top + window.scrollY) };
});
let st = await read();
t(st.btn, 'دکمهٔ منو روی گوشی دیده می‌شود');
t(!st.open && st.aria === 'false', 'و اولش بسته است');
/* پیش از این ۲۰۹ بود. */
t(st.h1 < 150, 'تیتر در ۱۵۰ پیکسلِ اولِ صفحه است', st.h1 + 'px');

if (st.btn) { await q.focus('#menuBtn'); await q.keyboard.press('Enter'); await q.waitForTimeout(500); }
st = await read();
t(st.open && st.aria === 'true', 'با صفحه‌کلید باز می‌شود');
t(st.h > 200, 'و پیوندها بیرون می‌آیند', st.h + 'px');
t(await q.evaluate(() => [...document.querySelectorAll('.topnav a')].filter(a => a.offsetHeight).length >= 7),
  'و هیچ پیوندی گم نشده');

if (st.open) {
  await q.click('.topnav a[href="#jobs"]'); await q.waitForTimeout(600);
  t(!(await read()).open, 'با زدنِ یک بخش خودش می‌بندد');
  await q.click('#menuBtn'); await q.waitForTimeout(400);
  await q.keyboard.press('Escape'); await q.waitForTimeout(400);
  t(!(await read()).open, 'و Escape هم می‌بنددش');
} else { t(false, 'با زدنِ یک بخش خودش می‌بندد'); t(false, 'و Escape هم می‌بنددش'); }

/* روی دسکتاپ نباید دکمه‌ای در کار باشد. */
await q.setViewportSize({ width: 1440, height: 900 });
await q.waitForTimeout(500);
t(await q.evaluate(() => { const m = document.getElementById('menuBtn');
    return !m || getComputedStyle(m).display === 'none'; }),
  'روی دسکتاپ دکمهٔ منو پنهان است');
t(await q.evaluate(() => {
  const links = [...document.querySelectorAll('.topnav a')].filter(a => a.offsetHeight);
  return new Set(links.map(a => Math.round(a.getBoundingClientRect().top))).size === 1;
}), 'و نوار یک ردیف است');

await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
