/* خروجیِ اکسلِ جدول‌ها.
   قرار است «دقیقاً همان چیزی که نمایش داده می‌شود» بیرون بیاید —
   پس چیزی که این‌جا سنجیده می‌شود همین است: ستون‌های همان برگه،
   ردیف‌های باقی‌مانده بعد از جست‌وجو و فیلتر، و همان ترتیبی که
   مرتب شده.
   سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { launch, calm } from './pw.mjs';
import { IT, ADMIN, signIn, IT_API, IT_PASS, openNavGroups } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
const errs = [];
p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
await signIn(p, IT, IT_API, IT_PASS); await calm(p); await openNavGroups(p);
await p.waitForTimeout(400);

const SEL = '#view-systems .tbl-wrap table';
const grab = () => p.evaluate(s => TBLX.grab(document.querySelector(s)), SEL);

await p.evaluate(() => document.querySelector('.navbtn[data-view="systems"]').click());
await p.waitForTimeout(700);
await p.evaluate(() => {
  state.systems = { v: 2, at: 0, sheets: [{ id: 's1', t: 'AD', cols: [
    { k: 'c0', t: 'نام' }, { k: 'c1', t: 'اتاق' }, { k: 'c2', t: 'رم' }, { k: 'c3', t: 'آی‌پی' }], rows: [
    { c0: 'سیامک', c1: '۲۰۳', c2: '16', c3: '10.1.1.10' },
    { c0: 'مریم', c1: '۲۰۴', c2: '8', c3: '10.1.1.11' },
    { c0: 'رضا', c1: '۳۰۱', c2: '32', c3: '10.1.1.12' }] }] };
  SYSTEMS.render();
  TBLX.fit(document);
});
await p.waitForTimeout(600);

console.log('===== ستون‌ها و ردیف‌ها =====');
const all = await grab();
t(!!all && all.length === 4, 'سرستون و هر سه ردیف آمدند', all ? all.length - 1 + ' ردیف' : 'هیچ');
t(all[0].join('|') === 'نام|اتاق|رم|آی‌پی',
  'ستون‌ها همان‌اند که روی صفحه‌اند', all[0].join('|'));
t(all[0].indexOf('#') < 0 && all[0].length === 4,
  'ستونِ شماره و ستونِ دکمه‌ها نیامدند', all[0].length + ' ستون');
t(all[1][0] === 'سیامک' && all[1][3] === '10.1.1.10', 'مقدارها از کادرهای داخلِ خانه خوانده شدند');

console.log('===== عدد در اکسل =====');
t(all[1][1] === 203, 'رقمِ فارسی عدد شد، نه متن — وگرنه در اکسل جمع نمی‌شود', typeof all[1][1] + ' ' + all[1][1]);
t(all[1][3] === '10.1.1.10', 'ولی آی‌پی متن ماند', all[1][3]);

console.log('===== آنچه می‌بینی =====');
await p.evaluate(() => {
  const f = document.getElementById('syFind');
  f.value = 'مریم'; f.dispatchEvent(new Event('input', { bubbles: true }));
});
await p.waitForTimeout(500);
const one = await grab();
t(one.length === 2 && one[1][0] === 'مریم',
  'بعد از جست‌وجو فقط ردیفِ دیده‌شده بیرون می‌آید',
  (one.length - 1) + ' ردیف: ' + one.slice(1).map(r => r[0]).join('، '));

await p.evaluate(() => {
  const f = document.getElementById('syFind');
  f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true }));
});
await p.waitForTimeout(500);

/* فیلترِ ستونی ردیف را با display پنهان می‌کند، نه با حذف. */
const colFilter = await p.evaluate(() => {
  const i = document.querySelector('#view-systems thead input');
  if (!i) return false;
  i.value = 'رضا';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
});
if (colFilter) {
  await p.waitForTimeout(600);
  const f1 = await grab();
  t(f1.length === 2 && f1[1][0] === 'رضا', 'فیلترِ ستونی هم در خروجی رعایت می‌شود',
    (f1.length - 1) + ' ردیف');
  await p.evaluate(() => {
    const i = document.querySelector('#view-systems thead input');
    i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(500);
} else {
  console.log('   --   این جدول فیلترِ ستونی ندارد، رد شد');
}

/* مرتب‌سازی: ترتیبِ خروجی باید همان ترتیبِ صفحه باشد. */
const sorted = await p.evaluate(() => {
  const h = [].slice.call(document.querySelectorAll('#view-systems thead th'))
    .filter(x => /رم/.test(x.textContent))[0];
  if (!h) return null;
  const c = h.querySelector('.ts-h') || h;
  c.click();
  return true;
});
if (sorted) {
  await p.waitForTimeout(600);
  const s1 = await grab();
  const onPage = await p.evaluate(() => [].slice.call(
    document.querySelectorAll('#view-systems tbody tr[data-idx]'))
    .map(tr => tr.querySelector('input').value));
  t(s1.slice(1).map(r => r[0]).join(',') === onPage.join(','),
    'بعد از مرتب‌سازی هم ترتیبِ خروجی همان ترتیبِ صفحه است',
    s1.slice(1).map(r => r[0]).join('،'));
} else {
  console.log('   --   سرستونِ مرتب‌شدنی پیدا نشد، رد شد');
}

console.log('===== دکمه، روی همهٔ جدول‌ها =====');
const btns = await p.evaluate(() => {
  TBLX.fit(document);
  const tables = [].slice.call(document.querySelectorAll('.panel > h3'))
    .filter(h => h.parentElement.querySelector('.tbl-wrap table tbody'));
  return { tables: tables.length, btns: document.querySelectorAll('.tx-go').length };
});
t(btns.btns > 5, 'دکمهٔ خروجی خودش کنارِ سرتیترِ جدول‌ها نشست', btns.btns + ' دکمه');
t(btns.btns === btns.tables, 'روی هر پانلی که جدول دارد، و نه بیشتر',
  btns.btns + ' دکمه برای ' + btns.tables + ' جدول');

/* دو بار صدا زدن نباید دکمه را دو تا کند. */
await p.evaluate(() => { TBLX.fit(document); TBLX.fit(document); });
t(await p.evaluate(() => document.querySelectorAll('.tx-go').length) === btns.btns,
  'و با رندرِ دوباره تکرار نمی‌شود');

console.log('===== جدولِ بخشِ دیگر =====');
await p.evaluate(() => document.querySelector('.navbtn[data-view="servers"]').click());
await p.waitForTimeout(900);
await p.evaluate(() => { TBLX.fit(document); });
const sv = await p.evaluate(() => {
  const tbl = document.querySelector('#view-servers .tbl-wrap table');
  return tbl ? TBLX.grab(tbl) : null;
});
t(!!sv && sv[0].length > 2, 'بخشِ سرورها هم بی‌هیچ کدِ اضافه خروجی می‌دهد',
  sv ? sv[0].join('|').slice(0, 60) : 'نشد');

console.log('===== دسترسی =====');
/* ادمین باید بتواند این را برای هر کاربر ببندد. و بستن یعنی دکمه
   ساخته نشود — نه این‌که ساخته شود و پنهان، که با یک خطِ CSS
   برمی‌گردد. */
{
  const a = await b.newPage();
  await a.goto(ADMIN, { waitUntil: 'domcontentloaded' });
  const feat = await a.evaluate(async () => {
    await fetch('/api/admin.planer/signin', { method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: 'admin', password: 'adminadminadmin' }) });
    const d = await (await fetch('/api/admin.planer/planners', { credentials: 'same-origin' })).json();
    const f = (d.features || []).filter(x => x.id === 'export')[0];
    return f ? f.label : null;
  });
  t(!!feat, 'در فهرستِ دسترسی‌های پنل هست', feat || 'نیست');

  const setOff = v => a.evaluate(async x => (await fetch('/api/admin.planer/planners/siamak',
    { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ off: x }) })).status, v);

  const look = async () => {
    const q = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await signIn(q, IT, IT_API, IT_PASS); await calm(q); await openNavGroups(q);
    await q.evaluate(() => document.querySelector('.navbtn[data-view="systems"]').click());
    await q.waitForTimeout(800);
    const r = await q.evaluate(() => ({
      btns: document.querySelectorAll('.tx-go').length,
      tables: document.querySelectorAll('.panel > h3').length,
      /* بسته که باشد، پارهٔ خروجی اصلاً سرِ صفحه سِرو نمی‌شود:
         نه دکمه، نه کدش. */
      code: typeof TBLX !== 'undefined'
    }));
    await q.close();
    return r;
  };

  t(await setOff(['export']) === 200, 'ادمین می‌تواند ببنددش');
  const shut = await look();
  t(shut.btns === 0, 'بسته: هیچ دکمهٔ خروجی ساخته نمی‌شود',
    shut.btns + ' دکمه در ' + shut.tables + ' پانل');
  t(shut.code === false, 'و کدش هم برایش دانلود نمی‌شود');

  t(await setOff([]) === 200, 'و دوباره بازش کند');
  const open2 = await look();
  t(open2.btns > 5, 'باز: دکمه‌ها برمی‌گردند', open2.btns + ' دکمه');
  t(open2.code === true, 'و کدش سرِ جایش است');
  await a.close();
}

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');
await p.close();
await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
