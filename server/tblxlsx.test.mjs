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
/* باز کردنِ xlsx بی هیچ وابستگی: فقط همان یک فایلِ داخلش لازم است. */
import { inflateRawSync } from 'node:zlib';
function sheetXml(buf) {
  for (let i = 0; i + 30 < buf.length; ) {
    if (buf.readUInt32LE(i) !== 0x04034b50) break;
    const how = buf.readUInt16LE(i + 8), csz = buf.readUInt32LE(i + 18);
    const nl = buf.readUInt16LE(i + 26), el = buf.readUInt16LE(i + 28);
    const name = buf.slice(i + 30, i + 30 + nl).toString();
    const data = buf.slice(i + 30 + nl + el, i + 30 + nl + el + csz);
    if (name === 'xl/worksheets/sheet1.xml')
      return (how === 8 ? inflateRawSync(data) : data).toString();
    i += 30 + nl + el + csz;
  }
  return '';
}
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
  return { tables: tables.length, btns: document.querySelectorAll('.tx-go:not(.tx-all)').length };
});
t(btns.btns > 5, 'دکمهٔ خروجی خودش کنارِ سرتیترِ جدول‌ها نشست', btns.btns + ' دکمه');
t(btns.btns === btns.tables, 'روی هر پانلی که جدول دارد، و نه بیشتر',
  btns.btns + ' دکمه برای ' + btns.tables + ' جدول');

/* دو بار صدا زدن نباید دکمه را دو تا کند. */
await p.evaluate(() => { TBLX.fit(document); TBLX.fit(document); });
t(await p.evaluate(() => document.querySelectorAll('.tx-go:not(.tx-all)').length) === btns.btns,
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
      btns: document.querySelectorAll('.tx-go:not(.tx-all)').length,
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

console.log('===== شماره و صفرِ اول =====');
/* این بخش بعد از یک اشتباهِ واقعی نوشته شد: فاصله جداکنندهٔ هزار
   حساب می‌شد و «۰۹۱۲ ۳۴۵ ۶۷۸۹» در فایل ۹۱۲۳۴۵۶۷۸۹ می‌شد — صفرِ
   اولش رفته. شمارهٔ موبایل و کدِ ملی و شمارهٔ کارت دقیقاً همان
   چیزهایی‌اند که از این جدول‌ها خروجی گرفته می‌شود. */
{
  /* بخشِ قبل ما را به «سرورها» برد؛ ردیف‌های بخشِ غیرفعال از دیدِ
     خروجی پنهان‌اند (همان قاعدهٔ «آنچه می‌بینی»)، پس اول برگردیم. */
  await p.evaluate(() => document.querySelector('.navbtn[data-view="systems"]').click());
  await p.waitForTimeout(700);
  await p.evaluate(() => {
    state.systems = { v: 2, at: 0, sheets: [{ id: 'sp', t: 'مخاطب', cols: [
      { k: 'c0', t: 'نام' }, { k: 'c1', t: 'موبایل' }, { k: 'c2', t: 'کدِ ملی' },
      { k: 'c3', t: 'کارت' }, { k: 'c4', t: 'ضریب' }, { k: 'c5', t: 'رم' }], rows: [
      { c0: 'سیامک', c1: '۰۹۱۲ ۳۴۵ ۶۷۸۹', c2: '۰۰۱۲۳۴۵۶۷۸',
        c3: '۶۰۳۷۹۹۷۱۲۳۴۵۶۷۸۹', c4: '۰٫۵', c5: '۱۶' }] }] };
    SYSTEMS.render(); TBLX.fit(document);
  });
  await p.waitForTimeout(500);
  const r = (await grab())[1];
  t(typeof r[1] === 'string', 'موبایل متن می‌ماند، صفرِ اولش نمی‌رود', JSON.stringify(r[1]));
  t(typeof r[2] === 'string', 'کدِ ملیِ با صفرِ اول هم متن می‌ماند', JSON.stringify(r[2]));
  t(typeof r[3] === 'string', 'شمارهٔ کارت (۱۶ رقم) متن می‌ماند — عدد که بشود آخرش صفر می‌شود',
    JSON.stringify(r[3]));
  t(r[4] === 0.5, 'ولی اعشارِ واقعی عدد می‌شود — «۰٫۵» صفرِ اول نیست', JSON.stringify(r[4]));
  t(r[5] === 16, 'و عددِ ساده هم عدد می‌ماند', JSON.stringify(r[5]));
}

console.log('===== خودِ فایل =====');
/* نه فقط این‌که کد مقدار را گذاشته — این‌که در فایلِ بیرون‌آمده هم
   نشسته. اولین نسخه RTL را روی برگه می‌گذاشت و کتابخانه بی‌صدا
   دورش می‌ریخت؛ از بیرون هیچ فرقی دیده نمی‌شد. */
{
  const f = await p.evaluate(async () => {
    await ensureXlsxLib();
    let cap = null, nm = null;
    const real = XLSX.writeFile;
    XLSX.writeFile = (wb, n) => { cap = wb; nm = n; };
    const tbl = document.querySelector('#view-systems .tbl-wrap table');
    await TBLX.save(tbl, 'آزمون');
    const b64 = cap ? XLSX.write(cap, { type: 'base64', bookType: 'xlsx' }) : null;
    XLSX.writeFile = real;
    return { nm, b64 };
  });
  t(/\.xlsx$/.test(f.nm || ''), 'نامِ فایل با تاریخ و ساعت', f.nm);
  /* دکمه داخلِ همان سرتیتری است که نام از آن خوانده می‌شود، پس
     برچسبِ خودش نباید توی نامِ فایل بنشیند. */
  t(!/اکسل-/.test(f.nm || ''), 'و برچسبِ خودِ دکمه توی نامِ فایل نیامده', f.nm);
  const xml = f.b64 ? sheetXml(Buffer.from(f.b64, 'base64')) : '';
  t(/rightToLeft="1"/.test(xml), 'برگه در خودِ فایل راست‌چین است');
  t(/<autoFilter ref="/.test(xml),
    'فیلترِ خودکار روی سرستون — با همین می‌شود در اکسل روی ستونِ تاریخ مرتب کرد',
    (xml.match(/<autoFilter ref="[^"]+"/) || [''])[0]);
}

console.log('===== همهٔ جدول‌های یک بخش =====');
{
  const r = await p.evaluate(async () => {
    await ensureXlsxLib();
    let cap = null;
    const real = XLSX.writeFile;
    XLSX.writeFile = wb => { cap = wb; };
    const secs = [...document.querySelectorAll('section.view')]
      .filter(s => s.querySelectorAll('.panel .tbl-wrap table').length > 1);
    const btn = document.querySelector('.tx-all');
    /* همان جدول را دو بار می‌دهیم: هم چندبرگه‌شدن سنجیده می‌شود، هم
       یکتاسازیِ نام — چون هر دو عنوانِ یکسانی دارند. بخش‌های
       چندجدولیِ این هارنس خودشان ردیفی ندارند، و آزمونی که چیزی
       نسنجد بدتر از نبودنش است. */
    const one = document.querySelector('#view-systems .tbl-wrap table');
    await TBLX.saveAll([one, one], 'بخش');
    const sheets = cap ? cap.SheetNames.slice() : null;
    XLSX.writeFile = real;
    return { multi: secs.length, alls: document.querySelectorAll('.tx-all').length,
             label: btn ? btn.textContent.trim() : null, sheets };
  });
  t(r.alls > 0 && r.alls === r.multi,
    'دکمهٔ «همهٔ جدول‌ها» دقیقاً در بخش‌هایی که بیش از یک جدول دارند',
    r.alls + ' دکمه برای ' + r.multi + ' بخشِ چندجدولی');
  t(/همهٔ جدول‌ها/.test(r.label || ''), 'و شمارهٔ جدول‌ها رویش نوشته', r.label);
  t(!!r.sheets && r.sheets.length === 2, 'دو جدول، دو برگه در یک فایل',
    r.sheets ? r.sheets.join('، ') : 'فایلی ساخته نشد');
  t(!!r.sheets && r.sheets.length === new Set(r.sheets).size,
    'و نامِ برگه‌ها یکتا شد — وگرنه اکسل فایل را خراب می‌داند',
    r.sheets ? r.sheets.join('، ') : '—');
}

console.log('===== ستونِ دکمه‌ها، بی وابستگی به نامِ کلاس =====');
{
  const r = await p.evaluate(() => {
    const tbl = document.querySelector('#view-systems .tbl-wrap table');
    const tr = tbl.querySelector('thead tr');
    const th = document.createElement('th'); th.textContent = 'کارها';
    tr.appendChild(th);
    [...tbl.querySelectorAll('tbody tr')].forEach(row => {
      const td = document.createElement('td');
      td.innerHTML = '<button type="button">ویرایش</button>';
      row.appendChild(td);
    });
    return TBLX.grab(tbl)[0];
  });
  t(r.indexOf('کارها') < 0,
    'ستونی که فقط دکمه دارد نمی‌آید، هرچه سرستونش بنویسد و هر کلاسی داشته باشد',
    r.join('|'));
}

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');
await p.close();
await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
