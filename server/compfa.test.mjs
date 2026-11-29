/* بخشِ شرکت‌ها با رقمِ فارسی: چه ردیفی که دستی نوشته شده، چه ردیفی
   که از فایلِ اکسل آمده، چه نامی که خودش عدد دارد.
   سرورِ محلی را مثل server/vshare.setup.md بالا بیاورید. */
import { launch, calm } from './pw.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/siamak/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async () => {
  await fetch('/api/kartabl/login', { method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'siamaksiamak' }) });
});
await p.goto(BASE + '/siamak/', { waitUntil: 'networkidle' });
await calm(p);

await p.evaluate(() => {
  companiesData = { companies: { 'شرکت نمونه 2000': [
    { dateStr: '1405/05/20', time: '30m', type: 'Person', note: '' },
    { dateStr: '۱۴۰۵/۰۶/۱۳', time: '۲ ساعت', type: 'Remote', note: '' } ] } };
  document.querySelector('.nav-list .navbtn[data-view="companies"]').click();
  renderCompanies();
});
await p.waitForTimeout(700);

console.log('===== نما =====');
const cells = await p.evaluate(() => [].slice.call(document.querySelectorAll('.company-visits-table tbody tr'))
  .map(r => r.children[0].textContent + '|' + r.children[1].textContent).join(' , '));
t(cells.indexOf('1405') < 0 && cells.indexOf('30m') < 0, 'ردیفِ لاتین هم با رقمِ فارسی دیده می‌شود', cells);
t(cells.indexOf('۱۴۰۵/۰۵/۲۰') >= 0 && cells.indexOf('۳۰m') >= 0, 'و درست تبدیل شده');
t((await p.evaluate(() => document.querySelector('#companiesWrap .panel h3').textContent)).indexOf('۲۰۰۰') >= 0,
  'عددِ داخلِ نامِ شرکت هم فارسی است');

const latin = await p.evaluate(() => {
  const txt = document.getElementById('view-companies').innerText;
  const m = txt.match(/[0-9]/g);
  return m ? m.join('') : '';
});
t(latin === '', 'هیچ رقمِ لاتینی در کلِ بخش نمانده', latin || '—');

console.log('===== داده =====');
t(await p.evaluate(() => companiesData.companies['شرکت نمونه 2000'][0].dateStr) === '۱۴۰۵/۰۵/۲۰',
  'ردیفِ قدیمی در خودِ داده هم یک‌دست شد');

await p.evaluate(() => {
  addCompanyVisit('شرکت نمونه 2000', '1405/07/02', '45m', 'Person');
});
await p.waitForTimeout(500);
t(await p.evaluate(() => companiesData.companies['شرکت نمونه 2000']
  .some(e => e.dateStr === '۱۴۰۵/۰۷/۰۲' && e.time === '۴۵m')),
  'ردیفِ تازه هم با رقمِ فارسی ذخیره می‌شود');

await p.evaluate(() => {
  commitCompanyVisitCell('شرکت نمونه 2000', 0, 'time', '15m');
});
await p.waitForTimeout(300);
t(await p.evaluate(() => companiesData.companies['شرکت نمونه 2000'][0].time) === '۱۵m',
  'ویرایشِ درجا هم همین‌طور');

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');

await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
