/* هفت دفترِ تازه: قراردادها، تأمین‌کننده‌ها، دارایی‌ها، جلسات، آموزش،
   بازخوردها، و وی‌پی‌ان‌های سازمان.

   شش تای اول تا دیروز فقط در فهرستِ «extras»ِ شغل‌ها وعده داده شده
   بودند و صفحهٔ فروش هم اجازه می‌داد سفارش داده شوند، ولی هیچ بخشی
   نداشتند. پس این آزمون اول از همه همان را می‌سنجد: بخش واقعاً روی
   صفحه هست، سرستون‌هایش همان است که باید، و ادمین می‌تواند بدهد یا
   پس بگیرد.

   سرستون‌ها این‌جا دستی نوشته شده‌اند، نه از خودِ موتور خوانده: اگر
   از موتور بخوانیم، آزمون فقط می‌گوید «موتور همان چیزی را نشان
   می‌دهد که خودش گفته» — و این هیچ نیست. عددهای کارت‌ها هم همین‌جا
   جدا حساب می‌شوند. */
import { launch, calm } from './pw.mjs';
import { IT, FIN, IT_API, IT_PASS, FIN_API, FIN_PASS, signIn, openNavGroups } from './where.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const AUSER = process.env.VS_ADMIN || 'admin';
const APASS = process.env.VS_ADMIN_PASS || 'adminadminadmin';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };
const en = s => String(s).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
const KEYS = ['contracts', 'vendors', 'assets', 'meetings', 'training', 'feedback', 'vpns'];

/* سرستونِ هر بخش، همان‌طور که کاربر باید ببیند. آخرینِ هر فهرست
   ستونِ دکمه‌هاست و عنوان ندارد. */
const WANT = {
  contracts: ['طرفِ قرارداد', 'موضوع', 'شماره', 'مبلغ', 'وضعیت', 'مسئول'],
  vendors:   ['نام', 'زمینه', 'شخصِ رابط', 'تلفن', 'ایمیل', 'شهر', 'درجه', 'وضعیت'],
  assets:    ['دارایی', 'کد / سریال', 'دستِ کی', 'واحد', 'تحویل', 'موعدِ تسویه', 'وضعیت'],
  meetings:  ['موضوع', 'تاریخ', 'ساعت', 'حاضران', 'پیگیری با', 'موعدِ پیگیری', 'وضعیت'],
  training:  ['دوره', 'مدرس یا مرجع', 'شرکت‌کننده', 'تاریخ', 'ساعت', 'وضعیت', 'گواهی'],
  feedback:  ['از طرفِ', 'دسته', 'موضوع', 'تاریخ', 'اولویت', 'وضعیت', 'مسئول'],
  vpn:       ['نام یا کاربرد', 'نوع', 'سرور یا دامنه', 'کاربر', 'برای کی',
              'شرکت یا شعبه', 'انقضا', 'وضعیت']
};

const b = await launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await signIn(p, IT, IT_API, IT_PASS);
await calm(p);
await p.evaluate(ks => { ks.forEach(k => { state[k] = []; }); }, KEYS);

const open = async id => {
  await p.evaluate(v => document.querySelector('.nav-list .navbtn[data-view="' + v + '"]').click(), id);
  await p.waitForTimeout(350);
};
const heads = async id => p.evaluate(v =>
  [].slice.call(document.querySelectorAll('#lg_' + v + ' thead th'))
    .map(th => th.textContent.replace(/\s+/g, ' ').trim()), id);
const cells = async id => p.evaluate(v =>
  [].slice.call(document.querySelectorAll('#lg_' + v + ' tbody tr')).map(tr =>
    [].slice.call(tr.children).map(td => {
      const f = td.querySelector('input,select');
      return f ? f.value : td.textContent.replace(/\s+/g, ' ').trim();
    })), id);

console.log('===== هفت بخش روی صفحه هستند =====');
for (const id of Object.keys(WANT)) {
  const nav = await p.evaluate(v =>
    !!document.querySelector('.nav-list .navbtn[data-view="' + v + '"]'), id);
  t(nav, 'دکمهٔ «' + id + '» در نوارِ کنار هست');
  await open(id);
  const h = await heads(id);
  t(h.length === WANT[id].length + 2,
    'شمارِ سرستون‌های ' + id + ' درست است', h.length + ' ستون: ' + h.join(' | '));
  t(h[0] === '#' && h.slice(1, -1).join('|') === WANT[id].join('|'),
    'و همان چیزی است که باید', h.slice(1, -1).join(' | '));
  t(h[h.length - 1] === '', 'و ستونِ دکمه‌ها عنوان ندارد');
}

console.log('\n===== قراردادها: افزودن، و عددهایی که جدا حساب می‌شوند =====');
/* تاریخ‌ها را از روی امروز می‌سازیم تا آزمون سالِ بعد هم کار کند.
   تبدیلِ میلادی به شمسی کارِ DatePick است و آزمونِ خودش را دارد؛
   آن‌چه این‌جا سنجیده می‌شود شمارشِ «مانده» است. */
const jdate = async n => p.evaluate(d => DatePick.fromStamp(Date.now() + d * 86400000), n);
const d10 = await jdate(10), d200 = await jdate(200), dBack = await jdate(-5);

const ROWS = [
  { party: 'شرکت الف', subj: 'پشتیبانی شبکه', no: 'A-1', amount: '125000000', st: 'جاری', owner: 'سیامک' },
  { party: 'شرکت ب',   subj: 'خرید لایسنس',  no: 'B-2', amount: '48000000',  st: 'جاری', owner: 'سیامک' },
  { party: 'شرکت ج',   subj: 'اجارهٔ خط',     no: 'C-3', amount: '9000000',   st: 'در دستِ امضا', owner: 'سینا' }
];
await open('contracts');
for (const r of ROWS) {
  for (const k of Object.keys(r)) {
    const sel = '#lg_contracts_n_' + k;
    const isSel = await p.evaluate(s => (document.querySelector(s) || {}).tagName === 'SELECT', sel);
    if (isSel) await p.selectOption(sel, r[k]);
    else await p.fill(sel, r[k]);
  }
  await p.click('#lg_contracts_add');
  await p.waitForTimeout(220);
}
t(await p.evaluate(() => state.contracts.length) === 3, 'سه قرارداد ثبت شد',
  String(await p.evaluate(() => state.contracts.length)));

const tb = await cells('contracts');
t(tb.length === 3, 'و سه ردیف در جدول است', tb.length + ' ردیف');

/* مبلغ: عددِ خام ذخیره می‌شود، با جداکننده نشان داده می‌شود */
t(await p.evaluate(() => state.contracts.filter(r => r.amount === '125000000').length) === 1,
  'مبلغ خام ذخیره می‌شود، نه با جداکننده');
const shown = tb.map(r => r[4]);
t(shown.some(v => en(v).replace(/[^\d,]/g, '') === '125,000,000'),
  'و با جداکنندهٔ هزارگان نشان داده می‌شود', shown.join('  '));

/* کارت‌ها: همین‌جا جدا حساب می‌شود */
const cards = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#lg_contracts .stat')).map(s => ({
    lbl: (s.querySelector('.stat-lbl') || {}).textContent || '',
    val: (s.querySelector('.stat-val') || {}).textContent || '' })));
const live = ROWS.filter(r => r.st === 'جاری');
const wantSum = live.reduce((a, r) => a + Number(r.amount), 0);
t(en((cards[0] || {}).val).trim() === '3', 'کارتِ اول همهٔ قراردادها را می‌شمارد', (cards[0] || {}).val);
t(en((cards[1] || {}).val).trim() === String(live.length), 'کارتِ دوم فقط جاری‌ها را',
  (cards[1] || {}).val + ' (انتظار ' + live.length + ')');
t(en((cards[2] || {}).val).replace(/[^\d]/g, '') === String(wantSum),
  'و مبلغِ جاری‌ها با حسابِ مستقل می‌خواند',
  (cards[2] || {}).val + ' (انتظار ' + wantSum.toLocaleString('en-US') + ')');
t(en((cards[3] || {}).val).trim() === '1', 'و «در دستِ امضا» یکی است',
  (cards[3] || {}).val);

console.log('\n===== ویرایشِ همان‌جا، و ماندگاری روی سرور =====');
await p.evaluate(() => {
  const el = document.querySelector('#lg_contracts tbody tr input[data-f="subj"]');
  el.value = 'پشتیبانی شبکه و سرور';
  el.dispatchEvent(new Event('change', { bubbles: true }));
});
await p.waitForTimeout(400);
t(await p.evaluate(() => state.contracts.some(r => r.subj === 'پشتیبانی شبکه و سرور')),
  'ویرایشِ خانه در داده می‌نشیند');
await p.waitForTimeout(1200);
await p.goto(IT, { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await calm(p);
t(await p.evaluate(() => (state.contracts || []).length) === 3,
  'بعد از بارِ تازهٔ صفحه هر سه ردیف برگشتند',
  String(await p.evaluate(() => (state.contracts || []).length)));
t(await p.evaluate(() => (state.contracts || []).some(r => r.subj === 'پشتیبانی شبکه و سرور')),
  'و ویرایش هم پابرجاست');

console.log('\n===== جست‌وجو =====');
await open('contracts');
await p.fill('#lg_contracts_q', 'الف');
await p.waitForTimeout(300);
t((await cells('contracts')).length === 1, 'جست‌وجو جدول را باریک می‌کند',
  (await cells('contracts')).length + ' ردیف');
t(/از/.test(await p.evaluate(() => document.getElementById('lg_contracts_c').textContent)),
  'و شمارنده می‌گوید چندتا از چندتا',
  await p.evaluate(() => document.getElementById('lg_contracts_c').textContent.trim()));
await p.fill('#lg_contracts_q', '');
await p.waitForTimeout(300);
t((await cells('contracts')).length === 3, 'و با پاک شدنش همه برمی‌گردند');

console.log('\n===== حذف، با همان کادرِ پرسشِ همیشگی =====');
await p.click('#lg_contracts [data-lg-del="0"]');
await p.waitForTimeout(300);
t(await p.evaluate(() => !!document.querySelector('.dq-yes')), 'کادرِ پرسش می‌آید، نه حذفِ بی‌پرسش');
await p.click('.dq-yes');
await p.waitForTimeout(400);
t(await p.evaluate(() => state.contracts.length) === 2, 'و بعد از تأیید، ردیف می‌رود',
  String(await p.evaluate(() => state.contracts.length)));

console.log('\n===== وی‌پی‌ان: ستونِ رمز ندارد، و می‌گوید رمز کجا برود =====');
await open('vpn');
const vh = (await heads('vpn')).join(' ');
t(!/رمز|پسورد|password/i.test(vh), 'در سرستون‌ها هیچ ستونِ رمزی نیست', vh);
t(await p.evaluate(() => !document.querySelector('#lg_vpn [data-f="pass"],#lg_vpn [data-f="password"]')),
  'و هیچ خانه‌ای هم برای رمز ساخته نمی‌شود');
const warn = await p.evaluate(() =>
  ((document.querySelector('#lg_vpn .lg-warn') || {}).textContent || '').replace(/\s+/g, ' '));
t(/دیتای شخصی/.test(warn), 'و توضیح می‌دهد رمز را کجا بگذارند', warn.slice(0, 90));

await p.fill('#lg_vpn_n_name', 'دسترسی به سرورِ مالی');
await p.selectOption('#lg_vpn_n_kind', 'WireGuard');
await p.fill('#lg_vpn_n_host', 'vpn.company.ir');
await p.fill('#lg_vpn_n_to', d10);
await p.selectOption('#lg_vpn_n_st', 'فعال');
await p.click('#lg_vpn_add');
await p.waitForTimeout(300);
t(await p.evaluate(() => state.vpns.length) === 1, 'وی‌پی‌ان ثبت می‌شود',
  String(await p.evaluate(() => state.vpns.length)));
t(await p.evaluate(() => state.vpns[0].kind) === 'WireGuard', 'و نوعش همان است که انتخاب شد');

/* «چند روز مانده» زیرِ خودِ تاریخِ انقضا می‌نشیند، نه در ستونی جدا.
   حسابش را این‌جا جدا می‌کنیم: روزِ ساخته‌شده منهای امروز. */
const lefts = async () => p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#lg_vpn tbody .lg-left'))
    .map(e => e.textContent.replace(/\s+/g, ' ').trim()));
t((await lefts()).some(v => en(v).indexOf('10 روز مانده') >= 0),
  'ده روز مانده را درست می‌گوید', (await lefts()).join(' / '));

const setTo = async d => {
  await p.evaluate(v => {
    const el = document.querySelector('#lg_vpn tbody tr input[data-f="to"]');
    el.value = v;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, d);
  await p.waitForTimeout(350);
};
await setTo(dBack);
t((await lefts()).some(v => /گذشته/.test(v) && en(v).indexOf('5 ') >= 0),
  'و تاریخِ گذشته را «۵ روز گذشته»', (await lefts()).join(' / '));
t(await p.evaluate(() => !!document.querySelector('#lg_vpn .lg-left.is-over')),
  'و قرمزش می‌کند');
/* لبهٔ حساب: مهلتِ امروز تا شبِ امروز است، پس «همین امروز» — نه
   «۱ روز» و نه «۰ روز گذشته». یک بار همین یک روز جلوتر بود. */
await setTo(await jdate(0));
t((await lefts()).some(v => /همین امروز/.test(v)), 'و تاریخِ امروز را «همین امروز»',
  (await lefts()).join(' / '));
await setTo(d200);
t((await lefts()).some(v => en(v).indexOf('200 روز مانده') >= 0),
  'و دویست روز را هم', (await lefts()).join(' / '));
t(await p.evaluate(() => !document.querySelector('#lg_vpn .lg-left.is-soon,#lg_vpn .lg-left.is-over')),
  'و وقتی هنوز خیلی مانده، نه زرد می‌شود نه قرمز');

console.log('\n===== اکسل: خروجی بگیر، ویرایش کن، برگردان =====');
{
  const bar = await p.evaluate(() => {
    const b = document.querySelector('#lg_vpn .lg-xbar');
    return b ? { feat: b.getAttribute('data-feat'),
                 btns: [].slice.call(b.querySelectorAll('button')).map(x => x.textContent.trim()) }
             : null;
  });
  t(!!bar, 'نوارِ اکسل در بخشِ وی‌پی‌ان هست');
  t(bar && bar.feat === 'xlsx',
    'و زیرِ همان کلیدِ «خواندن از اکسل»ِ پنلِ ادمین است — ادمین می‌تواند ببندد', bar && bar.feat);
  t(bar && bar.btns.length === 3, 'سه دکمه: خواندن، خروجی، نمونه', bar && bar.btns.join(' | '));

  /* خروجی: به‌جای دانلودِ واقعی، خودِ چیزی را می‌سنجیم که به کتابخانه
     داده می‌شود — سرستون‌ها و ردیف‌ها. */
  /* کتابخانه را خودمان زودتر بار می‌کنیم تا جای مسابقه نماند، بعد
     writeFile را می‌گیریم: دانلودِ واقعی در آزمون چیزی ثابت نمی‌کند،
     آن‌چه مهم است همان است که به کتابخانه می‌رسد. */
  t(await p.evaluate(async () => !!(await ensureXlsxLib())),
    'کتابخانهٔ اکسل بار می‌شود');
  await p.evaluate(() => {
    window.__xl = null;
    const real = XLSX.writeFile;
    XLSX.writeFile = function (wb, name) {
      const sh = wb.Sheets[wb.SheetNames[0]];
      window.__xl = { name: name, sheet: wb.SheetNames[0],
                      aoa: XLSX.utils.sheet_to_json(sh, { header: 1 }) };
      void real;
    };
  });
  await p.click('#lg_vpn_xout');
  await p.waitForTimeout(1500);
  const xl = await p.evaluate(() => window.__xl);
  t(!!xl, 'دکمهٔ «خروجیِ اکسل» فایل می‌سازد', xl ? xl.name : 'نساخت');
  t(xl && /\.xlsx$/.test(xl.name) && /وی‌پی‌ان/.test(xl.name),
    'و نامش فارسی و با پسوندِ درست است', xl && xl.name);
  const want = WANT.vpn.join('|');
  t(xl && xl.aoa[0].join('|') === want, 'سرستونِ فایل همان ستون‌های جدول است',
    xl ? xl.aoa[0].join(' | ') : '-');
  const nRows = await p.evaluate(() => state.vpns.length);
  t(xl && xl.aoa.length === nRows + 1, 'و همهٔ ردیف‌ها در آن هستند',
    (xl ? xl.aoa.length - 1 : 0) + ' از ' + nRows);

  /* خواندن: یک فایلِ csv با همان سرستون‌ها — همان چیزی که از
     «خروجی» بیرون می‌آید. */
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = mkdtempSync(join(tmpdir(), 'vpn-'));
  const file = join(dir, 'vpns.csv');
  writeFileSync(file, '\ufeff' + [
    WANT.vpn.join(','),
    ['شعبهٔ اصفهان', 'IPsec', '81.0.0.0', 'isf-gw', 'شعبهٔ اصفهان', 'اصفهان', '', 'فعال'].join(','),
    ['خطِ انبار', 'PPTP', 'wh.company.ir', 'wh', 'انبار', 'کرج', '', 'غیرفعال'].join(',')
  ].join('\n'), 'utf8');

  const before = await p.evaluate(() => state.vpns.length);
  await p.setInputFiles('#lg_vpn_xfile', file);
  await p.waitForTimeout(2600);
  const after = await p.evaluate(() => state.vpns.length);
  t(after === before + 2, 'خواندن از اکسل دو ردیف اضافه کرد',
    before + ' → ' + after);
  t(await p.evaluate(() => state.vpns.some(v => v.name === 'شعبهٔ اصفهان' && v.kind === 'IPsec')),
    'و ستون‌ها سرِ جای خودشان نشستند');
  t(/اضافه شد/.test(await p.evaluate(() => document.getElementById('lg_vpn_xst').textContent)),
    'و می‌گوید چند تا آمد',
    (await p.evaluate(() => document.getElementById('lg_vpn_xst').textContent)).trim().slice(0, 70));

  /* همان فایل، بارِ دوم: نباید چیزی دو برابر شود. */
  await p.setInputFiles('#lg_vpn_xfile', file);
  await p.waitForTimeout(2600);
  t(await p.evaluate(() => state.vpns.length) === after,
    'و خواندنِ دوبارهٔ همان فایل، فهرست را دو برابر نمی‌کند',
    String(await p.evaluate(() => state.vpns.length)));
  t(/تکراری/.test(await p.evaluate(() => document.getElementById('lg_vpn_xst').textContent)),
    'و خودش می‌گوید تکراری‌ها رد شدند');
  rmSync(dir, { recursive: true, force: true });
}

console.log('\n===== جست‌وجوی سراسری این‌ها را می‌بیند =====');
/* جست‌وجوی سراسری از SEARCH_STATE می‌خواند. اگر کلیدِ یک دفتر آن‌جا
   نباشد، ردیف‌هایش در جست‌وجو پیدا نمی‌شوند — و این دقیقاً همان
   چیزی است که آدم بعد از شش ماه داده وارد کردن لازم دارد. */
{
  const reg = await p.evaluate(() => (window.SEARCH_STATE || []).map(x => x.key));
  for (const k of KEYS)
    t(reg.includes(k), 'کلیدِ «' + k + '» در فهرستِ جست‌وجوی سراسری هست', reg.join('، '));
}

console.log('\n===== ادمین می‌تواند بدهد یا پس بگیرد =====');
{
  const mk = () => { let ck = ''; return async (path, opt) => {
    const o = Object.assign({ headers: {} }, opt || {});
    o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
    const r = await fetch(BASE + path, o);
    for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
      const kv = c.split(';')[0], k = kv.split('=')[0];
      ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
    }
    let d = null; try { d = await r.json(); } catch (e) {}
    return { status: r.status, data: d || {} };
  }; };
  const adm = mk();
  await adm('/api/admin.planer/signin', { method: 'POST', body: JSON.stringify({ user: AUSER, password: APASS }) });
  const meta = await adm('/api/admin.planer/planners');
  const itIds = (((meta.data.views || {}).it) || []).map(v => v.id);
  const finIds = (((meta.data.views || {}).fin) || []).map(v => v.id);
  for (const v of ['vpn', 'contracts', 'vendors', 'assets', 'meetings', 'training', 'feedback'])
    t(itIds.includes(v), 'پنلِ ادمین «' + v + '» را برای کارتابلِ فنی پیشنهاد می‌دهد');
  for (const v of ['contracts', 'vendors', 'assets', 'meetings', 'training', 'feedback'])
    t(finIds.includes(v), 'و «' + v + '» را برای مالی');
  t(!finIds.includes('vpn'), 'و وی‌پی‌ان را برای مالی نه — بخشِ فنی است');

  const row = (meta.data.items || []).filter(x => x.slug === 'siamak')[0] || {};
  const was = (row.views || []).slice();
  t(was.length > 0, 'فهرستِ بخش‌های همین کارتابل از پنل خوانده شد', was.length + ' بخش');

  /* پس گرفتن: قراردادها را از فهرست برمی‌داریم و صفحه را از نو
     می‌خوانیم. اگر بخش بسته نشود، تیکِ ادمین بی‌اثر است. */
  const cut = was.filter(v => v !== 'contracts');
  const r1 = await adm('/api/admin.planer/planners/siamak',
    { method: 'PUT', body: JSON.stringify({ views: cut }) });
  t(r1.status === 200, 'ادمین قراردادها را پس گرفت', 'HTTP ' + r1.status);

  await p.goto(IT, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await openNavGroups(p);
  const gone = await p.evaluate(() => {
    const nav = document.querySelector('.nav-list .navbtn[data-view="contracts"]');
    const sec = document.getElementById('view-contracts');
    const vis = el => !!(el && el.offsetParent !== null);
    return { nav: vis(nav), sec: !!sec, other: vis(document.querySelector('.nav-list .navbtn[data-view="vendors"]')) };
  });
  t(!gone.nav, 'دکمه‌اش از نوارِ کنار رفت');
  t(gone.other, 'ولی بقیهٔ بخش‌ها سرِ جایشان ماندند');

  const r2 = await adm('/api/admin.planer/planners/siamak',
    { method: 'PUT', body: JSON.stringify({ views: was }) });
  t(r2.status === 200, 'و دوباره دادنش هم کار می‌کند', 'HTTP ' + r2.status);
  await p.goto(IT, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await openNavGroups(p);
  t(await p.evaluate(() => {
    const el = document.querySelector('.nav-list .navbtn[data-view="contracts"]');
    return !!(el && el.offsetParent !== null);
  }), 'و برگشت');
}

console.log('\n===== کارتابلِ مالی: شش دفتر دارد، وی‌پی‌ان نه =====');
{
  const p2 = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await signIn(p2, FIN, FIN_API, FIN_PASS);
  await calm(p2);
  for (const id of ['contracts', 'vendors', 'assets', 'meetings', 'training', 'feedback'])
    t(await p2.evaluate(v => !!document.getElementById('view-' + v) &&
      !!document.getElementById('lg_' + v), id), 'مالی بخشِ «' + id + '» را دارد');
  t(await p2.evaluate(() => !document.getElementById('view-vpn')),
    'و بخشِ وی‌پی‌ان را ندارد');

  await p2.evaluate(() => { state.meetings = []; });
  await p2.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="meetings"]').click());
  await p2.waitForTimeout(350);
  await p2.fill('#lg_meetings_n_subj', 'جلسهٔ بستنِ ماه');
  await p2.selectOption('#lg_meetings_n_st', 'برگزار شد');
  await p2.click('#lg_meetings_add');
  await p2.waitForTimeout(300);
  t(await p2.evaluate(() => state.meetings.length) === 1, 'و ثبت در مالی هم کار می‌کند');
  const mc = await p2.evaluate(() =>
    [].slice.call(document.querySelectorAll('#lg_meetings .stat')).map(s =>
      ((s.querySelector('.stat-lbl') || {}).textContent || '') + '=' +
      ((s.querySelector('.stat-val') || {}).textContent || '')).join(' | '));
  t(/بی‌صورت‌جلسه=۱/.test(mc.replace(/\s/g, '')),
    'و کارتِ «بی‌صورت‌جلسه» جلسهٔ برگزارشدهٔ بی‌یادداشت را می‌گیرد', mc);
  t(e2.length === 0, 'و در مالی هیچ خطای صفحه‌ای نبود', e2.join(' | ').slice(0, 140));
  await p2.close();
}

t(errs.length === 0, 'هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 160));

await b.close();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
