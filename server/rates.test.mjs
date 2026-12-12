/* بخشِ قیمتِ بازار.

   رندر با دادهٔ ساختگی سنجیده می‌شود، نه با قیمتِ واقعی: آزمونی که به
   بالا بودنِ یک سایتِ بیرونی بند باشد، روزی که آن سایت پایین است
   دروغ می‌گوید و حواس را پرت می‌کند. تنها یک سنجه به اینترنت کار
   دارد و خرابیِ شبکه را از خرابیِ کد جدا می‌کند.
   سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { launch, calm } from './pw.mjs';
import { IT, FIN, ADMIN, signIn, IT_API, IT_PASS, FIN_API, FIN_PASS, openNavGroups } from './where.mjs';
import { getRates } from './../src/rates.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- دادهٔ ساختگی: یکی بالا، یکی پایین، یکی بی‌تغییر ---------- */
const FAKE = {
  ok: true, cached: false, age: 0, at: Date.UTC(2026, 0, 1, 9, 30, 0),
  rows: [
    { k: 'price_dollar_rl', t: 'دلار آمریکا', g: 'ارز', unit: 'تومان',
      p: 292000, d: 1500, dp: 0.52, dir: 1, h: 293000, l: 291000 },
    { k: 'sekee', t: 'سکه امامی', g: 'سکه', unit: 'تومان',
      p: 262000000, d: -450000, dp: 0.17, dir: -1, h: 263000000, l: 261500000 },
    { k: 'ons', t: 'اونس جهانی', g: 'طلا', unit: 'دلار',
      p: 3776.3, d: 0, dp: 0, dir: 0, h: 3794.81, l: 3761.85 }
  ]
};

const b = await launch();

async function page(url, api, pass, tag) {
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  /* قیمت از بیرون نمی‌آید — همین‌جا جوابِ ثابت می‌دهیم. */
  await p.route('**/rates*', r => r.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify(FAKE) }));
  await signIn(p, url, api, pass); await calm(p); await openNavGroups(p);
  await p.waitForTimeout(400);
  const nav = await p.$('.navbtn[data-view="rates"]');
  t(!!nav, tag + ': دکمهٔ «قیمت بازار» در نوار هست');
  if (!nav) { await p.close(); return; }
  await nav.click();
  await p.waitForSelector('#ratesBody .rt-row', { timeout: 15000 });
  await p.waitForTimeout(300);

  const r = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.rt-row')];
    const by = n => rows.find(x => x.querySelector('.rt-nm').textContent.includes(n));
    const read = e => e && ({
      cls: e.className,
      pr: e.querySelector('.rt-pr').firstChild.textContent.trim(),
      unit: (e.querySelector('.rt-u') || {}).textContent,
      dl: e.querySelector('.rt-dl').textContent.trim(),
      bar: getComputedStyle(e, '::before').backgroundColor
    });
    return {
      n: rows.length,
      groups: [...document.querySelectorAll('.rt-gh')].map(x => x.textContent.trim()),
      dollar: read(by('دلار')), coin: read(by('سکه امامی')), ons: read(by('اونس')),
      when: document.getElementById('ratesWhen').textContent,
      msgHidden: document.getElementById('ratesMsg').hidden
    };
  });

  t(r.n === 3, tag + ': هر سه قیمت آمد', r.n + '');
  t(r.groups.join('|') === 'ارز|طلا|سکه', tag + ': گروه‌ها به ترتیبِ خودشان‌اند', r.groups.join('|'));
  t(/۲۹۲,۰۰۰/.test(r.dollar.pr), tag + ': عدد فارسی و سه‌رقم‌سه‌رقم', r.dollar.pr);
  t(r.dollar.unit === 'تومان', tag + ': واحدِ ایرانی تومان است، نه ریال', r.dollar.unit);
  t(r.ons.unit === 'دلار', tag + ': و اونس دلار می‌ماند', r.ons.unit);
  t(/۳,۷۷۶\.۳۰/.test(r.ons.pr), tag + ': اعشارِ اونس می‌ماند، سکه گرد می‌شود', r.ons.pr);
  t(/۲۶۲,۰۰۰,۰۰۰/.test(r.coin.pr), tag + ': سکه بی‌اعشار', r.coin.pr);

  t(/up/.test(r.dollar.cls) && /\+/.test(r.dollar.dl), tag + ': بالا رفته، با علامتِ مثبت', r.dollar.dl);
  t(/down/.test(r.coin.cls) && /−/.test(r.coin.dl), tag + ': پایین آمده، با علامتِ منفی', r.coin.dl);
  t(/flat/.test(r.ons.cls) && /بدون تغییر/.test(r.ons.dl), tag + ': بی‌تغییر، بی‌رنگ', r.ons.dl);
  t(r.dollar.bar !== r.coin.bar, tag + ': نوارِ بالا و پایین یک رنگ نیستند',
    r.dollar.bar + ' / ' + r.coin.bar);
  t(/۰۹:۳۰|۱۳:۰۰|:/.test(r.when), tag + ': ساعتِ آخرین به‌روزرسانی نوشته شده', r.when.trim());
  t(r.msgHidden, tag + ': پیامِ خطا نیامده');
  t(errs.length === 0, tag + ': بی‌خطا', errs.join(' | ') || 'بی‌خطا');
  await p.close();
}

console.log('===== رندر (دادهٔ ساختگی) =====');
await page(IT, IT_API, IT_PASS, 'فنی');
await page(FIN, FIN_API, FIN_PASS, 'مالی');

/* ---------- خطا را خطا نشان بده، نه صفحهٔ سفید ---------- */
console.log('===== وقتی بازار جواب نمی‌دهد =====');
{
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  await p.route('**/rates*', r => r.fulfill({
    status: 503, contentType: 'application/json',
    body: JSON.stringify({ error: 'قیمت‌ها از بازار گرفته نشد: خطای شبکه' }) }));
  await signIn(p, IT, IT_API, IT_PASS); await calm(p); await openNavGroups(p);
  await p.waitForTimeout(300);
  await p.click('.navbtn[data-view="rates"]');
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({
    msg: document.getElementById('ratesMsg').textContent,
    hidden: document.getElementById('ratesMsg').hidden,
    bad: document.getElementById('ratesMsg').className.includes('bad'),
    body: document.getElementById('ratesBody').innerHTML.trim().length
  }));
  t(!r.hidden && r.bad, 'پیامِ قرمز می‌آید');
  t(/گرفته نشد/.test(r.msg), 'و می‌گوید چه شده', r.msg.trim());
  t(r.body === 0, 'و جدولِ نصفه‌نیمه‌ای نشان نمی‌دهد');
  await p.close();
}

/* ---------- کش: ده نفر هم‌زمان، یک درخواستِ بیرونی ---------- */
console.log('===== کشِ سرور =====');
{
  const a = await getRates(false);
  if (!a.ok) {
    /* اینترنت نبود. این را «خرابی» حساب نمی‌کنیم، ولی ساکت هم
       نمی‌مانیم — چون بقیهٔ این بخش را نسنجیده‌ایم. */
    console.log('   --   بازار در دسترس نبود، سنجه‌های کش رد شد  — ' + a.error);
  } else {
    t(Array.isArray(a.rows) && a.rows.length > 0, 'یک بار که گرفتیم، قیمت آمد', a.rows.length + ' ردیف');
    const many = await Promise.all([1, 2, 3, 4, 5].map(() => getRates(false)));
    t(many.every(x => x.ok && x.cached), 'پنج درخواستِ پشتِ هم، همه از کش', 
      many.filter(x => x.cached).length + ' از ۵');
    t(many.every(x => x.rows === a.rows), 'و همگی دقیقاً همان دادهٔ یک‌بار گرفته‌شده‌اند');
    const bads = a.rows.filter(x => !(x.p > 0) || !x.t || !x.unit);
    t(bads.length === 0, 'هر ردیف نام و واحد و قیمتِ مثبت دارد', bads.length + ' ردیفِ ناقص');
    const rial = a.rows.find(x => x.k === 'price_dollar_rl');
    t(!rial || (rial.p > 10000 && rial.p < 10000000),
      'دلار در محدودهٔ باورپذیرِ تومان است، نه ریال', rial ? Math.round(rial.p) + '' : '—');
  }
}

/* ---------- تایمرِ ۵ ثانیه‌ای: شروع، و مهم‌تر، ایستادن ---------- */
console.log('===== تایمر =====');
{
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  let hits = 0;
  await p.route('**/rates*', r => { hits++; r.fulfill({ status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, at: Date.now(), rows: [Object.assign({}, FAKE.rows[0], { p: 292000 + hits })] }) }); });
  await signIn(p, IT, IT_API, IT_PASS); await calm(p); await openNavGroups(p);
  await p.waitForTimeout(400);
  hits = 0;
  await p.click('.navbtn[data-view="rates"]');
  await p.waitForSelector('#ratesBody .rt-row', { timeout: 15000 });
  const first = hits;
  t(first >= 1, 'با باز شدنِ بخش یک بار می‌پرسد', first + '');
  await p.waitForTimeout(11000);
  const open2 = hits;
  t(open2 - first >= 1 && open2 - first <= 4,
    'و تا باز است هر ۵ ثانیه دوباره — نه بیشتر، نه کمتر',
    (open2 - first) + ' بار در ۱۱ ثانیه');
  /* مهم‌ترین سنجهٔ این بخش. */
  await p.click('.navbtn[data-view="dashboard"]');
  await p.waitForTimeout(12000);
  t(hits === open2, 'با رفتن از بخش، تایمر کاملاً می‌ایستد',
    hits === open2 ? 'هیچ درخواستی نرفت' : (hits - open2) + ' درخواستِ اضافه');
  await p.click('.navbtn[data-view="rates"]');
  await p.waitForTimeout(1200);
  t(hits > open2, 'و با برگشتن دوباره شروع می‌شود');

  /* ---------- خوابِ بی‌حرکتی ----------
     قفلِ «فقط وقتی بخش باز و تب دیده شود» جلوی تبِ پشتِ صفحه را
     می‌گیرد، ولی تبِ بازِ فراموش‌شده روی میز را نه — و همان ساعتی
     نزدیکِ هفتصد درخواست می‌دهد. پس خودِ آستانه سنجیده می‌شود، نه
     صدا زدنِ دستیِ nap(). */
  await p.evaluate(() => RATES.idle(1500));
  await p.evaluate(() => RATES.poke());
  await p.waitForTimeout(1200);
  const before = hits;
  await p.waitForTimeout(9000);          /* بی‌هیچ تکانی */
  t(hits - before <= 2, 'بعد از بی‌حرکتی، تایمر خودش می‌خوابد',
    (hits - before) + ' درخواست در ۹ ثانیه');
  t(await p.evaluate(() => RATES.asleep()), 'و خودش را خواب می‌داند');
  t(/خوابید/.test(await p.evaluate(() => document.getElementById('ratesWhen').textContent)),
    'و همان‌جا می‌گوید که خوابیده',
    (await p.evaluate(() => document.getElementById('ratesWhen').textContent)).trim());
  const slept = hits;
  await p.mouse.move(500, 400);
  await p.waitForTimeout(1200);
  t(hits > slept, 'اولین تکانِ کاربر بیدارش می‌کند و همان لحظه تازه می‌گیرد',
    (hits - slept) + ' درخواست');
  t(!await p.evaluate(() => RATES.asleep()), 'و دیگر خواب نیست');
  await p.evaluate(() => RATES.idle(5 * 60 * 1000));
  await p.close();
}

/* ---------- زنگِ خطر وقتی شکلِ فید عوض شود ---------- */
console.log('===== شکلِ فید =====');
{
  const { getRates } = await import('./../src/rates.js');
  /* فید را عوض می‌کنیم تا ببینیم ماژول می‌فهمد یا نه. */
  const real = globalThis.fetch;
  const fake = body => { globalThis.fetch = async () => ({ ok: true, json: async () => body }); };

  fake({ nothing: true });
  const a = await getRates(true);
  /* پاسخِ بی‌«current» قبول نمی‌شود — ولی بخش خالی هم نمی‌شود: اگر
     قیمتِ سالمِ تازه‌ای در کش باشد همان برمی‌گردد، با برچسبِ خودش.
     قیمتِ چند دقیقه پیش از هیچ بهتر است، به شرطی که گفته شود. */
  t(a.stale === true || a.ok === false,
    'پاسخِ بی‌«current» به‌عنوان قیمتِ تازه قبول نمی‌شود',
    a.ok ? 'به آخرین قیمتِ سالم برگشت' : a.error);
  t(!!a.alarm && /فید/.test(a.alarm), 'و زنگِ خطر می‌زند', (a.alarm || '').split('\n')[0]);

  /* بارِ دوم، همان ساعت: زنگ دوباره نمی‌خورد — وگرنه یک فیدِ خراب
     ربات را خفه می‌کند. */
  fake({ nothing: true });
  const b2 = await getRates(true);
  t(!b2.alarm, 'ولی ساعتی یک بار، نه هر درخواست');

  globalThis.fetch = real;
}

/* ---------- قیمتِ کهنه، با سنش ----------
   یک منبع داریم. مسئله این نیست که یکی است، این است که وقتی
   می‌افتد بخش تاریک شود. قیمتِ سه ساعت پیشِ طلا — وقتی گفته شود سه
   ساعت پیش است — هنوز به کار می‌آید؛ صفحهٔ خالی نه. */
console.log('===== وقتی بازار نیست =====');
{
  const { getRates } = await import('./../src/rates.js');
  const real = globalThis.fetch;
  /* اول یک قیمتِ سالم در کش بگذار. */
  globalThis.fetch = real;
  const good = await getRates(true);
  if (!good.ok) {
    console.log('   --   بازار در دسترس نبود، این بخش رد شد');
  } else {
    globalThis.fetch = async () => { throw new Error('شبکه نیست'); };
    const down = await getRates(true);
    t(down.ok === true && down.stale === true,
      'با افتادنِ بازار، آخرین قیمتِ سالم می‌آید، نه صفحهٔ خالی',
      down.ok ? 'آمد' : down.error);
    t(Array.isArray(down.rows) && down.rows.length === good.rows.length,
      'و همهٔ ردیف‌ها، نه نصفه', (down.rows || []).length + ' ردیف');
    t(/همین حالا|دقیقه پیش|ساعت پیش/.test(down.note || ''),
      'و سنش را صریح می‌گوید', down.note);
    globalThis.fetch = real;
  }
}

/* ---------- ادمین باید بتواند این بخش را ببندد ---------- */
console.log('===== باز و بستنِ بخش =====');
{
  const a = await b.newPage();
  await a.goto(ADMIN, { waitUntil: 'domcontentloaded' });
  const info = await a.evaluate(async () => {
    await fetch('/api/admin.planer/signin', { method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: 'admin', password: 'adminadminadmin' }) });
    const d = await (await fetch('/api/admin.planer/planners', { credentials: 'same-origin' })).json();
    const it = (d.views && d.views.it) || [];
    return { all: it.map(v => v.id), row: it.find(v => v.id === 'rates') || null };
  });
  t(!!info.row, 'در فهرستِ بخش‌های پنل هست', info.row ? info.row.label : 'نیست');

  const set = async views => a.evaluate(async v =>
    (await fetch('/api/admin.planer/planners/siamak', { method: 'PUT', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ views: v }) })).status, views);
  const look = async () => {
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
    await signIn(p, IT, IT_API, IT_PASS); await calm(p); await openNavGroups(p);
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({
      nav: !!document.querySelector('.navbtn[data-view="rates"]'),
      sec: !!document.getElementById('view-rates'),
      other: !!document.querySelector('.navbtn[data-view="iban"]') }));
    await p.close(); return r;
  };

  t(await set(info.all.filter(v => v !== 'rates')) === 200, 'ادمین می‌تواند ببنددش');
  const offv = await look();
  t(!offv.nav, 'بسته: دکمه‌اش از نوار می‌رود');
  t(!offv.sec, 'و خودِ قاب هم از صفحه برداشته می‌شود');
  t(offv.other, 'و بقیهٔ بخش‌ها دست‌نخورده می‌مانند');

  t(await set(info.all) === 200, 'و دوباره بازش کند');
  const onv = await look();
  t(onv.nav && onv.sec, 'باز: دکمه و قاب هر دو برمی‌گردند');
  await a.close();
}

await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
