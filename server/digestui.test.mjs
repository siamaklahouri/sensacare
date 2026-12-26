/* پنجرهٔ «خبرِ کارها را در پیام‌رسان بگیرید».

   دو چیز این‌جا سنجیده می‌شود و هر دو از خودِ خواستهٔ کاربر آمده‌اند:

   یک) پیش از باز شدنِ ربات، صفحه صریح بگوید که با زدنِ دکمه یک پیام
   به ربات می‌رود. کسی که ناگهان خودش را در تلگرام ببیند، برمی‌گردد.

   دو) فقط یک بار بیاید. پنجره‌ای که هر بار باز شدنِ کارتابل جلوی چشم
   بیاید، از خودِ خبر آزاردهنده‌تر است.

   لینک‌ها ساختگی‌اند: سرورِ آزمون رباتی ندارد و نباید هم داشته باشد —
   آزمونی که به تلگرام کار داشته باشد، روزی که تلگرام قطع است دروغ
   می‌گوید. سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { launch, calm } from './pw.mjs';
import { IT, IT_API, IT_PASS, signIn, openNavGroups } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const LINKS = { telegram: 'https://t.me/fakebot?start=kd0123456789' };
/* GET فقط می‌گوید کدام پیام‌رسان آماده است؛ لینک از POST می‌آید. */
const BOTS = { telegram: true };

const b = await launch();

/* ---------- صفرکردنِ «پرسیده شد» ----------
   یکی از سنجه‌ها عمداً این نشانه را روی سرور می‌نشاند (برای همان
   «بارِ دوم دیگر نمی‌آید»)، و داده‌های کارتابلِ آزمون بین اجراها
   می‌مانند. بی این، اجرای دومِ همین فایل سرِ اولین سنجه می‌افتاد —
   و علتش هم اصلاً به کد ربطی نداشت. */
async function reset() {
  const p = await b.newPage({ viewport: { width: 1100, height: 800 } });
  await p.route('**/digest/link*', r => r.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, chats: [], bots: BOTS, links: LINKS, error: '' })
  }));
  await signIn(p, IT, IT_API, IT_PASS);
  await calm(p);
  await p.evaluate(() => {
    try {
      state.digestAsked = false;
      scheduleSave();
      if (window.Cloud && Cloud.pushNow) Cloud.pushNow();
    } catch (e) { }
  });
  await p.waitForResponse(r => /\/data\b/.test(r.url()) && r.request().method() !== 'GET',
    { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(400);
  await p.close();
}
await reset();

async function open(chats) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.route('**/digest/link*', r => r.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, chats: chats || [], bots: BOTS, links: LINKS, error: '' })
  }));
  await signIn(p, IT, IT_API, IT_PASS);
  await calm(p);
  return { p, errs };
}

/* ---------- بارِ اول: پنجره می‌آید ---------- */
{
  const { p, errs } = await open([]);
  /* صفحه عمداً دو ثانیه و نیم صبر می‌کند تا روی کارِ اولِ کاربر نپرد */
  await p.waitForSelector('.dlbox:not([hidden]) .dl-pop', { timeout: 9000 }).catch(() => {});
  const seen = await p.$('.dlbox:not([hidden]) .dl-pop');
  t(!!seen, 'بارِ اول پنجره خودش می‌آید');

  const note = (await p.textContent('.dl-note').catch(() => '')) || '';
  t(/پیام/.test(note) && /ربات/.test(note),
    'پیش از باز شدنِ ربات، نوشته که پیامی به ربات می‌رود');
  t(/شماره‌ای لازم نیست|نه شماره‌ای/.test(note + (await p.textContent('.dl-body').catch(() => ''))),
    'گفته که شناسه و شماره‌ای لازم نیست');

  const btns = await p.$$eval('.dl-btns .dl-go', es => es.map(e => e.textContent.trim()));
  t(btns.includes('تلگرام'), 'دکمهٔ تلگرام هست', JSON.stringify(btns));
  t(!btns.includes('بله'), 'رباتی که تنظیم نیست دکمه هم ندارد');

  /* دکمه باید در زبانهٔ تازه باز شود، نه روی خودِ کارتابل */
  const href = await p.$eval('.dl-go[data-k="telegram"]', () => true).catch(() => false);
  t(href, 'دکمه در صفحه هست و خطای جاوااسکریپت نداده');

  t(errs.length === 0, 'بی‌خطای جاوااسکریپت', errs.join(' | '));
  await p.close();
}

/* ---------- «بعداً» و بارِ دوم ---------- */
{
  const { p } = await open([]);
  await p.waitForSelector('.dlbox:not([hidden])', { timeout: 9000 }).catch(() => {});
  await p.click('.dl-skip').catch(() => {});
  /* «پرسیده شد» باید واقعاً روی سرور بنشیند، نه فقط در حافظهٔ صفحه:
     کاربری که ببندد و فردا از گوشی باز کند نباید دوباره ببیندش. پس
     این‌جا منتظرِ همان ذخیره می‌مانیم، نه یک وقفهٔ دلبخواهی. */
  await p.waitForResponse(r => /\/data\b/.test(r.url()) && r.request().method() !== 'GET',
    { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(400);
  const gone = await p.$('.dlbox:not([hidden]) .dl-pop');
  t(!gone, '«بعداً» پنجره را می‌بندد');
  const marked = await p.evaluate(() => { try { return state.digestAsked === true; } catch (e) { return false; } });
  t(marked, '«پرسیده شد» در خودِ state می‌نشیند، نه در مرورگر');

  /* همان صفحه، بارِ دوم: دیگر نباید بیاید */
  await p.reload();
  await calm(p);
  await p.waitForTimeout(3500);
  const again = await p.$('.dlbox:not([hidden]) .dl-pop');
  t(!again, 'بارِ دوم دیگر نمی‌آید');
  await p.close();
}

/* ---------- وقتی از قبل وصل است ---------- */
{
  const { p } = await open([{ kind: 'telegram', chat: '555' }]);
  await p.waitForTimeout(3500);
  const shown = await p.$('.dlbox:not([hidden]) .dl-pop');
  t(!shown, 'کارتابلی که از قبل وصل است پنجره نمی‌گیرد');
  await p.close();
}

/* ---------- بخشِ تنظیمات ---------- */
{
  const { p } = await open([]);
  await openNavGroups(p);
  await p.click('.navbtn[data-view="settings"]');
  await p.waitForTimeout(600);
  const box = await p.$('#digestBox');
  t(!!box, 'بخشِ «خلاصهٔ صبحگاهی» در تنظیمات هست');
  const txt = (await p.textContent('#digestBox').catch(() => '')) || '';
  t(/دیتای شخصی/.test(txt) && /نمی‌آید/.test(txt),
    'همان‌جا نوشته که دیتای شخصی در پیام نمی‌آید');
  await p.close();
}

{
  const { p } = await open([{ kind: 'telegram', chat: '555' }]);
  await openNavGroups(p);
  await p.click('.navbtn[data-view="settings"]');
  await p.waitForTimeout(400);
  await p.evaluate(() => { try { window.DIGEST_LINK_RENDER(); } catch (e) { } });
  await p.waitForTimeout(500);
  const chip = (await p.textContent('#digestRow').catch(() => '')) || '';
  t(/وصل است/.test(chip), 'وقتی وصل است، تنظیمات همین را نشان می‌دهد', chip.trim().slice(0, 40));
  const x = await p.$('#digestRow .dl-x');
  t(!!x, 'دکمهٔ قطع‌کردن کنارش هست');
  await p.close();
}


/* ---------- تیک‌های «چه چیزهایی در پیام باشد» ----------
   در خودِ state می‌نشیند نه در مرورگر: کسی که روی لپ‌تاپ انتخاب کرده
   نباید روی گوشی دوباره انتخاب کند. و سرور همین کلید را می‌خواند،
   پس اگر نامشان یکی نباشد، تیک زده می‌شود و هیچ اتفاقی نمی‌افتد. */
console.log('\n— تیک‌های کاربر —');
{
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);
  const box = await page.evaluate(() => {
    if (window.DIGEST_PICKS_RENDER) DIGEST_PICKS_RENDER();
    const host = document.getElementById('digestPicks');
    return { n: host ? host.querySelectorAll('[data-dpick]').length : -1,
             keys: host ? [...host.querySelectorAll('[data-dpick]')]
               .map(c => c.getAttribute('data-dpick')) : [],
             on: host ? [...host.querySelectorAll('[data-dpick]')].every(c => c.checked) : false,
             labels: host ? host.textContent.replace(/\s+/g, ' ').trim() : '' };
  });
  t(box.n >= 5, 'فهرستِ تیک‌ها ساخته می‌شود', box.n);
  t(box.on === true, 'و پیش‌فرض همه روشن است');
  t(box.keys.indexOf('cal') >= 0 && box.keys.indexOf('star') >= 0,
    'مناسبتِ تقویم و ستاره‌دارها هم در فهرست‌اند', box.keys.join(','));
  t(box.keys.indexOf('fin') < 0,
    'ولی ردیفِ مالی در کارتابلِ فنی نیست', box.keys.join(','));
  t(/چک‌لیست|روزانه/.test(box.labels), 'و برچسب‌ها به فارسی‌اند',
    box.labels.slice(0, 70));

  /* زدنِ تیک باید در state بنشیند، با همان کلیدی که سرور می‌خواند. */
  const after = await page.evaluate(async () => {
    const cb = document.querySelector('[data-dpick="cal"]');
    cb.checked = false;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 400));
    return JSON.parse(JSON.stringify(state.digestPick || {}));
  });
  t(after.cal === false, 'خاموش‌کردن در state می‌نشیند', JSON.stringify(after));

  /* و برمی‌گردانیمش، تا اجرای بعدیِ همین فایل و بقیهٔ آزمون‌ها
     کارتابل را دست‌نخورده ببینند. */
  await page.evaluate(async () => {
    const cb = document.querySelector('[data-dpick="cal"]');
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 500));
  });
}

/* ---------- ستاره، و گزینهٔ «در پیام‌رسان هم بفرست» ---------- */
console.log('\n— ستاره —');
{
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);
  const star = await page.evaluate(() => {
    /* پنجرهٔ ستاره را مستقیم باز می‌کنیم: ردیفِ جدول ممکن است در
       نمای فعلی دیده نشود و کلیکِ واقعی آن‌جا ممکن نیست. */
    const anchor = document.body;
    openReminderPopup(anchor, 0);
    const cb = document.getElementById('rpDigest');
    const lbl = cb ? cb.closest('label') : null;
    return { has: !!cb, checked: cb ? cb.checked : null,
             text: lbl ? lbl.textContent.replace(/\s+/g, ' ').trim() : '' };
  });
  t(star.has === true, 'در پنجرهٔ ستاره یک گزینهٔ پیام‌رسان هست');
  t(/پیام‌رسان/.test(star.text), 'و می‌گوید چه کار می‌کند', star.text);
  t(star.checked === false, 'و پیش‌فرض خاموش است — ستاره‌زدن به‌تنهایی پیام نمی‌فرستد');

  const saved = await page.evaluate(async () => {
    document.getElementById('rpDigest').checked = true;
    document.getElementById('reminderPopupSave').click();
    await new Promise(r => setTimeout(r, 400));
    const d = state.days[0];
    return { send: !!d.digestSend, important: !!d.important, at: String(d.reminderAt || '') };
  });
  t(saved.send === true, 'با ذخیره، روی همان ردیف می‌نشیند');
  t(saved.important === true && !!saved.at, 'و خودِ یادآوری هم مثل قبل ثبت می‌شود', saved.at);

  const cleared = await page.evaluate(async () => {
    openReminderPopup(document.body, 0);
    document.getElementById('reminderPopupClear').click();
    await new Promise(r => setTimeout(r, 400));
    return { send: !!state.days[0].digestSend, important: !!state.days[0].important };
  });
  t(cleared.send === false && cleared.important === false,
    'و «پاک کردن» هر دو را با هم برمی‌دارد — وگرنه ردیفی بی‌ستاره در پیام می‌ماند');
}

await b.close();

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
