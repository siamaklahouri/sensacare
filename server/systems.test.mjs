/* سیستم‌ها: افزودن، ویرایشِ درجا، جست‌وجو، نشانهٔ تکراری و ماندگاری.
   سرورِ محلی را مثل server/vshare.setup.md بالا بیاورید. */
import { launch, calm } from './pw.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 950 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/siamak/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async () => {
  await fetch('/api/kartabl/login', { method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'siamaksiamak' }) });
});
await p.goto(BASE + '/siamak/', { waitUntil: 'networkidle' });
await calm(p);

/* بخش دیگر یک آرایهٔ تخت نیست: یک دفتر است با چند برگه، و هر برگه
   ستون‌های همان فایلی را دارد که از آن آمده. این دو کمک، آزمون را به
   همان شکل می‌برند بی‌آن‌که هر خط عوض شود. */
const reset = () => p.evaluate(() => {
  state.systems = { v: 2, at: 0, sheets: [{ id: 's-t', t: 'سیستم‌ها',
    cols: SYSTEMS.legacy.slice(), rows: [] }] };
  SYSTEMS.render();
});
const data = () => p.evaluate(() => SYSTEMS.rows());

console.log('===== راه‌اندازی =====');
t(await p.evaluate(() => !!document.querySelector('.nav-list .navbtn[data-view="systems"]')),
  'دکمهٔ «سیستم‌ها» در فهرستِ بخش‌ها هست');
await p.evaluate(() => { document.querySelector('.nav-list .navbtn[data-view="systems"]').click(); });
await p.waitForTimeout(400);
await reset();
t(await p.evaluate(() => document.querySelector('#syBody .tbl-empty') !== null),
  'برگهٔ خالی، پیامِ خودش را دارد');

const fill = async (v) => {
  const ids = ['person', 'user', 'name', 'email', 'ip', 'cpu', 'ram'];
  for (let i = 0; i < ids.length; i++) await p.fill('#syNew_' + ids[i], v[i]);
  await p.click('#syAddBtn');
  await p.waitForTimeout(250);
};

await reset();
console.log('===== افزودن =====');
await fill(['سیامک', 's.lahouri', 'PC-001', 's@company.ir', '192.168.1.10', 'Core i7-11700', '32']);
await fill(['مریم', 'm.rezaei', 'PC-002', 'm@company.ir', '192.168.1.24', 'Core i5-10400', '16']);
await fill(['حسن', 'h.karimi', 'PC-003', 'h@company.ir', '192.168.1.24', 'Core i3-9100', '8']);

const st = await p.evaluate(() => SYSTEMS.rows().map(r => r.person + '|' + r.name + '|' + r.cpu + '|' + r.ram).join(' , '));
t(await p.evaluate(() => SYSTEMS.rows().length) === 3, 'سه سیستم ثبت شد');
t(st.indexOf('Core i7-11700') >= 0, 'مدلِ پردازنده با رقمِ لاتین می‌ماند، نه فارسی', st.split(' , ')[0]);
t(await p.evaluate(() => document.querySelectorAll('#syBody tr').length) === 3, 'هر سه ردیف در جدول‌اند');
t(await p.evaluate(() => document.querySelectorAll('#syNew_person')[0].value) === '',
  'فرمِ افزودن بعد از ثبت خالی می‌شود');

console.log('===== آی‌پیِ تکراری =====');
const dup = await p.evaluate(() => ({
  cells: document.querySelectorAll('#syBody .sy-in.is-dup').length,
  card: [].slice.call(document.querySelectorAll('#syCards .stat'))
    .filter(s => s.querySelector('.stat-lbl').textContent.indexOf('تکراری') >= 0)
    .map(s => s.querySelector('.stat-val').textContent)[0]
}));
t(dup.cells === 2, 'دو خانهٔ آی‌پی قرمز شد', String(dup.cells));
t(dup.card === '۱', 'کارت هم یک آی‌پیِ تکراری می‌شمارد', dup.card);

console.log('===== کارت‌ها =====');
const cards = await p.evaluate(() => [].slice.call(document.querySelectorAll('#syCards .stat'))
  .map(s => s.querySelector('.stat-lbl').textContent + '=' + s.querySelector('.stat-val').textContent).join(' | '));
/* عنوانِ کارت دیگر «سیستم‌ها» نیست: برگه می‌تواند پرینتر یا سوییچ
   باشد. چیزی که می‌شمارد همان است — ردیف‌های همین برگه. */
t(cards.indexOf('ردیف‌ها=۳') >= 0, 'شمارشِ ردیف‌ها درست است', cards);
t(cards.indexOf('افراد=۳') >= 0, 'شمارشِ افراد درست است');
t(cards.indexOf('مجموعِ رم=۵۶') >= 0, 'مجموعِ رم جمع زده می‌شود');

console.log('===== جست‌وجو =====');
await p.fill('#syFind', 'PC-002');
await p.waitForTimeout(300);
t(await p.evaluate(() => document.querySelectorAll('#syBody tr').length) === 1, 'جست‌وجو فهرست را کم می‌کند');
t((await p.evaluate(() => document.getElementById('syCount').textContent)).indexOf('۱ از ۳') >= 0,
  'شمارنده می‌گوید چند تا از چند تا', await p.evaluate(() => document.getElementById('syCount').textContent));
await p.fill('#syFind', '۱۹۲.۱۶۸.۱.۲۴');
await p.waitForTimeout(300);
t(await p.evaluate(() => document.querySelectorAll('#syBody tr').length) === 2,
  'رقمِ فارسی هم همان نتیجه را می‌دهد');
await p.fill('#syFind', '');
await p.waitForTimeout(250);

console.log('===== ویرایش و ماندگاری =====');
await p.fill('#syBody tr:nth-child(1) input[data-sy="ram"]', '64');
await p.keyboard.press('Tab');
await p.waitForTimeout(400);
t(await p.evaluate(() => SYSTEMS.rows()[0].ram) === '64', 'ویرایشِ درجا در داده می‌نشیند');

await p.evaluate(() => { try { scheduleSave(); } catch (e) { } });
await p.waitForTimeout(1600);
await p.reload({ waitUntil: 'networkidle' });
await calm(p);
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="systems"]').click());
await p.waitForTimeout(500);
t(await p.evaluate(() => SYSTEMS.rows().length) === 3, 'بعد از تازه‌کردنِ صفحه هم سرِ جایش است');
t(await p.evaluate(() => SYSTEMS.rows()[0].ram) === '64', 'و ویرایش هم ذخیره شده بود');

console.log('===== خواندن از اکسل =====');
t(await p.evaluate(() => !!document.getElementById('syXlsxBtn') && !!document.getElementById('sySampleBtn')),
  'دکمه‌های اکسل سرِ جایشان‌اند');

await reset();
await p.evaluate(async () => { await ensureXlsxLib(); });

const book = (aoa, sheet) => p.evaluate((a) => {
  const ws = XLSX.utils.aoa_to_sheet(a.rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, a.sheet);
  return Array.from(new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' })));
}, { rows: aoa, sheet });

const feed = async (bytes, name) => {
  await p.setInputFiles('#syFile', { name, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(bytes) });
  await p.waitForTimeout(1200);
};
const status = () => p.evaluate(() => document.getElementById('syXStatus').textContent);

const en = await book([
  ['Person', 'Username', 'Computer Name', 'Email', 'IP', 'CPU', 'RAM'],
  ['سیامک', 's.lahouri', 'PC-001', 's@c.ir', '192.168.1.10', 'Core i7-11700', 32],
  ['مریم', 'm.rezaei', 'PC-002', 'm@c.ir', '192.168.1.24', 'Core i5-10400', 16]
], 'Systems');
await feed(en, 'systems.xlsx');
/* قرارداد عوض شده و این سنجه‌ها هم با آن: پیش از این فقط هفت ستونِ
   شناخته‌شده برداشته می‌شد و هر چیزِ دیگری دور ریخته می‌شد. حالا
   ستون‌ها از سطرِ اولِ خودِ فایل می‌آیند، پس به‌جای «ستونِ cpu»، از
   «ستونی که سرستونش CPU است» می‌پرسیم. */
const head = () => p.evaluate(() => SYSTEMS.cols().map(c => c.t));
const val = (i, label) => p.evaluate(a => {
  const c = SYSTEMS.cols().filter(x => x.t === a.label)[0];
  return c ? (SYSTEMS.rows()[a.i] || {})[c.k] : null;
}, { i, label });

t(await p.evaluate(() => SYSTEMS.rows().length) === 2, 'دو ردیف از فایل خوانده شد', await status());
t((await head()).join('|') === 'Person|Username|Computer Name|Email|IP|CPU|RAM',
  'سرستون‌ها همان چیزی‌اند که در سطرِ اولِ فایل بود', (await head()).join('|'));
t(await val(0, 'CPU') === 'Core i7-11700', 'مقدارها زیرِ ستونِ خودشان نشستند');
t(await val(0, 'RAM') === '32', 'عددِ رم به متن تبدیل شد، نه گم');

await feed(en, 'systems.xlsx');
t(await p.evaluate(() => SYSTEMS.rows().length) === 2, 'خواندنِ دوبارهٔ همان فایل چیزی اضافه نمی‌کند');
t((await status()).indexOf('تکراری') >= 0, 'و می‌گوید چند ردیف تکراری بود', await status());

/* فایلی با ستون‌های دیگر، برگهٔ خودش را می‌گیرد — نه این‌که زورکی در
   جدولِ قبلی بنشیند. */
const faBook = await book([
  ['شخص', 'نام کاربری', 'نام کامپیوتر', 'ایمیل', 'آی‌پی', 'مدل پردازنده', 'رم'],
  ['رضا', 'r.ahmadi', 'PC-009', 'r@c.ir', '192.168.1.99', 'Ryzen 5 5600', 16]
], 'Sheet1');
await feed(faBook, 'fa.xlsx');
t(await p.evaluate(() => SYSTEMS.sheets().length) === 2, 'برگهٔ دومی ساخته شد، نه قاطیِ اولی',
  (await p.evaluate(() => SYSTEMS.sheets().map(s => s.t + ':' + s.rows.length))).join(' , '));
t((await head()).join('|') === 'شخص|نام کاربری|نام کامپیوتر|ایمیل|آی‌پی|مدل پردازنده|رم',
  'و سرستونِ فارسی هم همان‌طور که بود خوانده شد');
t(await val(0, 'نام کامپیوتر') === 'PC-009', 'و ردیفش سرِ جایش است');

/* ستونی که هیچ‌کس تعریفش نکرده — پیش از این بی‌صدا دور ریخته می‌شد. */
const extra = await book([
  ['دستگاه', 'شمارهٔ اموال', 'اتاق'],
  ['اسکنر', 'AM-77', '۲۰۳']
], 'اموال');
await feed(extra, 'extra.xlsx');
t((await head()).join('|') === 'دستگاه|شمارهٔ اموال|اتاق',
  'ستونِ ناشناخته هم ستون است، نه آشغال', (await head()).join('|'));
t(await val(0, 'شمارهٔ اموال') === 'AM-77',
  'و مقدارش دست‌نخورده می‌ماند — رقمِ لاتین فارسی نمی‌شود',
  await val(0, 'شمارهٔ اموال'));

/* چند برگه در یک فایل: هر کدام جدولِ خودش. */
const many = await p.evaluate(() => {
  const mk = a => XLSX.utils.aoa_to_sheet(a);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, mk([['مدل', 'سریال'], ['HP', 'SN-1'], ['Epson', 'SN-2']]), 'پرینترها');
  XLSX.utils.book_append_sheet(wb, mk([['نام', 'پورت'], ['SW-1', '24']]), 'سوییچ‌ها');
  XLSX.utils.book_append_sheet(wb, mk([['فقط عنوان']]), 'خالی');
  return Array.from(new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' })));
});
const before = await p.evaluate(() => SYSTEMS.sheets().length);
await feed(many, 'many.xlsx');
t(await p.evaluate(() => SYSTEMS.sheets().length) === before + 2,
  'دو برگهٔ پرداده آمد و برگهٔ خالی نیامد',
  (await p.evaluate(() => SYSTEMS.sheets().map(s => s.t))).join(' , '));
t((await status()).indexOf('خالی') >= 0, 'و می‌گوید کدام برگه خالی بود', await status());
t((await head()).join('|') === 'مدل|سریال', 'و اولین برگهٔ تازه باز شد', (await head()).join('|'));

const tabs = () => p.evaluate(() => [].slice.call(document.querySelectorAll('.sy-tab'))
  .map(x => x.querySelector('.sy-tt').textContent));
t((await tabs()).length === await p.evaluate(() => SYSTEMS.sheets().length),
  'نامِ همهٔ برگه‌ها بالای بخش آمد', (await tabs()).join(' , '));
await p.evaluate(() => {
  const x = [].slice.call(document.querySelectorAll('.sy-tab')).filter(b => /سوییچ/.test(b.textContent))[0];
  if (x) x.click();
});
await p.waitForTimeout(500);
t((await head()).join('|') === 'نام|پورت', 'و با زدنِ نامش، جدول همان برگه می‌شود', (await head()).join('|'));
t(await p.evaluate(() => [].slice.call(document.querySelectorAll('#syAdd input')).map(i => i.placeholder).join('|'))
  === 'نام|پورت', 'فرمِ افزودن هم ستون‌های همان برگه را می‌گیرد');

/* ---------- پهنای ستون از روی محتوا ----------
   جدول با ستون‌های مساوی چیده می‌شد: «Floor» که یک رقم است همان‌قدر
   جا می‌گرفت که «EmailAddress» — و ایمیل بریده می‌شد. */
console.log('===== پهنای ستون =====');
{
  await reset();
  const wide = await p.evaluate(() => {
    const rows = [['Floor', 'EmailAddress', 'RAM', 'Processor', 'Enabled']];
    for (let i = 0; i < 6; i++)
      rows.push([String(i % 3), 'someone.longish' + i + '@ehyairon.com', '16',
                 'Intel Core i7-12700 @ 2.10GHz', 'true']);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'AD');
    return Array.from(new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' })));
  });
  await feed(wide, 'ad.xlsx');
  const w = await p.evaluate(() => {
    const out = {};
    [].slice.call(document.querySelectorAll('#syHead th')).forEach(function (th) {
      const k = th.textContent.trim();
      if (k && k !== '#') out[k] = Math.round(th.getBoundingClientRect().width);
    });
    return out;
  });
  const show = JSON.stringify(w);
  t(w['Floor'] < w['EmailAddress'] && w['RAM'] < w['EmailAddress'] && w['Enabled'] < w['EmailAddress'],
    'ستونِ کوتاه از ستونِ بلند باریک‌تر است', show);
  /* عددِ مطلق را نمی‌شود سنجید: وقتی ستون‌ها کم‌اند و جا زیاد است،
     جدول جای اضافه را بینشان پخش می‌کند و همه بزرگ‌تر می‌شوند — که
     درست است. چیزی که باید درست بماند نسبت است. */
  t(w['Floor'] * 2.5 < w['EmailAddress'] && w['RAM'] * 2.5 < w['EmailAddress'],
    'و واقعاً باریک است، نه فقط کمی کمتر', show);
  t(w['EmailAddress'] > 140 && w['Processor'] > 140, 'ستونِ پرحرف جا دارد', show);
  const clip = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('#syBody tr[data-idx]').forEach(function (tr) {
      tr.querySelectorAll('input').forEach(function (i) {
        if (i.value.length < 30 && i.scrollWidth > i.clientWidth + 1) out.push(i.value);
      });
    });
    return out;
  });
  t(clip.length === 0, 'و هیچ مقدارِ معمولی‌ای بریده نمی‌شود', clip.join(' , ') || 'هیچ');
}

/* ---------- مهاجرتِ شکلِ قدیمی ----------
   کارتابل‌های موجود آرایهٔ تخت دارند و اولین باز شدنِ بخش آن را
   تبدیل می‌کند — یک‌طرفه و روی دادهٔ زنده. پس دو چیز باید درست
   باشد: هیچ ردیفی گم نشود، و نسخهٔ پیش از تبدیل بماند و در دسترس
   باشد. */
console.log('===== مهاجرت از شکلِ قدیمی =====');
{
  await p.evaluate(() => {
    delete state.systemsV1;
    state.systems = [
      { person: 'سیامک', user: 's.l', name: 'PC-001', email: 'a@c.ir',
        ip: '192.168.1.10', cpu: 'Core i7', ram: '32', note: 'این یکی دست نخورد' },
      { person: 'مریم', user: 'm.r', name: 'PC-002', email: 'b@c.ir',
        ip: '192.168.1.11', cpu: 'Core i5', ram: '8' }
    ];
    SYSTEMS.render();
  });
  await p.waitForTimeout(600);
  const got = await p.evaluate(() => ({
    sheets: SYSTEMS.sheets().length,
    title: SYSTEMS.sheets()[0].t,
    rows: SYSTEMS.rows().length,
    first: SYSTEMS.rows()[0].name,
    note: SYSTEMS.rows()[0].note,
    cols: SYSTEMS.cols().map(c => c.t).join('|')
  }));
  t(got.sheets === 1 && got.rows === 2, 'آرایهٔ قدیمی یک برگه شد و ردیف‌ها سرِ جایشان‌اند',
    got.sheets + ' برگه، ' + got.rows + ' ردیف');
  t(got.title === 'سیستم‌ها', 'با نامِ خودش', got.title);
  t(got.first === 'PC-001', 'و مقدارها همان‌اند');
  t(got.note === 'این یکی دست نخورد', 'یادداشتِ ردیف هم گم نشد', got.note);
  t(got.cols === 'شخص|یوزر|اسمِ سیستم|ایمیل|آی‌پی|مدلِ پردازنده|رم (GB)',
    'و ستون‌های قدیمی همان‌طور ماندند', got.cols);

  const bak = await p.evaluate(() => {
    const v = SYSTEMS.v1();
    return v ? { n: v.n, rows: v.rows.length, first: v.rows[0].name, isArray: Array.isArray(v.rows) } : null;
  });
  t(!!bak && bak.isArray && bak.rows === 2, 'نسخهٔ پیش از تبدیل کنار گذاشته شد',
    bak ? bak.rows + ' ردیف' : 'نگذاشت');
  t(bak && bak.first === 'PC-001', 'و همان دادهٔ خام است، نه شکلِ تازه');
  t(await p.evaluate(() => {
    const el = document.getElementById('syOld');
    return !!el && !el.hidden && /پیش از تبدیل/.test(el.textContent);
  }), 'و بخش خودش می‌گوید که هست — نه یک نسخهٔ پنهان');
  t(await p.evaluate(() => !!document.getElementById('syOldGet')),
    'و می‌شود گرفتش');

  /* بارِ دوم نباید نسخهٔ تازه بسازد و قبلی را خراب کند. */
  await p.evaluate(() => SYSTEMS.render());
  await p.waitForTimeout(300);
  t(await p.evaluate(() => SYSTEMS.v1().rows.length) === 2,
    'و رندرِ دوباره نسخه را دست نمی‌زند');
}

console.log('===== مرتب‌سازی و جابه‌جایی =====');
await p.evaluate(() => {
  state.systems = { v: 2, at: 0, sheets: [{ id: 's-t', t: 'سیستم‌ها', cols: SYSTEMS.legacy.slice(), rows: [
    { person: 'سیامک', user: 's.l', name: 'PC-003', email: 'a@c.ir', ip: '192.168.1.30', cpu: 'Core i7', ram: '32' },
    { person: 'مریم', user: 'm.r', name: 'PC-001', email: 'b@c.ir', ip: '192.168.1.10', cpu: 'Core i5', ram: '8' },
    { person: 'حسن', user: 'h.k', name: 'PC-002', email: 'c@c.ir', ip: '192.168.1.20', cpu: 'Core i3', ram: '16' }
  ] }] };
  SYSTEMS.render();
});
await p.waitForTimeout(800);

const order = () => p.evaluate(() => [].slice.call(document.querySelectorAll('#syBody tr'))
  .filter(r => r.children.length > 1 && r.style.display !== 'none')
  .map(r => r.querySelector('input[data-sy="name"]').value).join(','));

t(await p.evaluate(() => document.querySelectorAll('#view-systems thead .ts-h').length) === 7,
  'هر هفت ستون سرستونِ مرتب‌شدنی دارند');

await p.click('#view-systems thead th[data-col="3"]');
await p.waitForTimeout(400);
t(await order() === 'PC-001,PC-002,PC-003', 'کلیک روی «اسمِ سیستم» صعودی مرتب می‌کند', await order());
await p.click('#view-systems thead th[data-col="3"]');
await p.waitForTimeout(400);
t(await order() === 'PC-003,PC-002,PC-001', 'کلیکِ دوم نزولی', await order());

await p.click('#view-systems thead th[data-col="7"]');
await p.waitForTimeout(400);
t(await p.evaluate(() => [].slice.call(document.querySelectorAll('#syBody tr'))
  .filter(r => r.children.length > 1).map(r => r.querySelector('input[data-sy="ram"]').value).join(',')) === '8,16,32',
  'ستونِ رم عددی مرتب می‌شود، نه حرفی');

await p.click('#view-systems thead th[data-col="7"]');
await p.waitForTimeout(300);
await p.click('#view-systems thead th[data-col="7"]');
await p.waitForTimeout(400);
t(await order() === 'PC-003,PC-001,PC-002', 'کلیکِ سوم مرتب‌سازی را برمی‌دارد', await order());

const fbox = await p.evaluate(() => document.querySelectorAll('#view-systems thead .ts-f').length);
t(fbox === 7, 'هر ستون کادرِ فیلترِ خودش را دارد', String(fbox));
await p.fill('#view-systems thead .ts-f[data-col="3"]', 'PC-002');
await p.waitForTimeout(400);
t(await order() === 'PC-002', 'فیلترِ ستونی کار می‌کند');
await p.fill('#view-systems thead .ts-f[data-col="3"]', '');
await p.waitForTimeout(400);

t(await p.evaluate(() => document.querySelectorAll('#syBody .rd-grip').length) === 3,
  'هر ردیف دستهٔ جابه‌جایی دارد');

const moved = await p.evaluate(() => {
  const rows = [].slice.call(document.querySelectorAll('#syBody tr')).filter(r => r.children.length > 1);
  const grip = rows[0].querySelector('.rd-grip');
  if (!grip) return 'NO GRIP';
  const dt = new DataTransfer();
  grip.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
  const r = rows[2].getBoundingClientRect();
  const at = { bubbles: true, dataTransfer: dt, clientY: r.top + r.height - 2 };
  rows[2].dispatchEvent(new DragEvent('dragover', at));
  rows[2].dispatchEvent(new DragEvent('drop', at));
  document.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
  return 'ok';
});
await p.waitForTimeout(700);
t(moved === 'ok' && await p.evaluate(() => SYSTEMS.rows().map(r => r.name).join(',')) === 'PC-001,PC-002,PC-003',
  'کشیدنِ ردیف، ترتیبِ خودِ داده را عوض می‌کند',
  await p.evaluate(() => SYSTEMS.rows().map(r => r.name).join(',')));

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');

await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
