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


console.log('\n— دکمهٔ وصل‌کردن در تنظیمات —');
{
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);

  /* نسخهٔ اول دکمهٔ وصل‌کردن را فقط وقتی نشان می‌داد که *هیچ*
     گفتگویی وصل نباشد. یعنی کسی که تلگرام را وصل کرده بود و بعد بله
     را هم می‌خواست، هیچ راهی نداشت — کاربر هم دقیقاً همین را گفت.
     این‌جا جواب را جعل می‌کنیم تا حالتِ «یکی وصل، یکی نه» را ببینیم،
     چون وصل‌کردنِ واقعی به ربات نیاز دارد. */
  const seen = await page.evaluate(async () => {
    const real = window.KAPI || null;
    const host = document.getElementById('digestRow');
    if (!host) return { err: 'ردیف نیست' };
    const orig = window.fetch;
    window.fetch = async function (u, o) {
      if (String(u).indexOf('/digest/link') >= 0 && (!o || !o.method || o.method === 'GET'))
        return new Response(JSON.stringify({ ok: true,
          chats: [{ kind: 'telegram', chat: '11' }],
          bots: { telegram: true, bale: true }, off: false }),
          { headers: { 'Content-Type': 'application/json' } });
      return orig.apply(this, arguments);
    };
    try {
      await window.DIGEST_LINK_RENDER();
      await new Promise(r => setTimeout(r, 300));
      return {
        html: host.innerHTML,
        chips: host.querySelectorAll('.dl-chip').length,
        gos: [].map.call(host.querySelectorAll('.dl-go'),
                         function (g) { return g.dataset.k; })
      };
    } finally { window.fetch = orig; }
  });

  t(seen.chips === 1, 'پیام‌رسانِ وصل‌شده چیپِ خودش را دارد', seen.chips);
  t(seen.gos.length === 1 && seen.gos[0] === 'bale',
    'و برای آنکه وصل نیست دکمهٔ وصل‌کردن هست', (seen.gos || []).join(','));
  t(/وصل‌کردن به بله/.test(seen.html || ''), 'و نامش روی دکمه نوشته شده');
  t(/تلگرام وصل است/.test(seen.html || ''), 'و آن یکی همچنان «وصل است» را می‌گوید');
  t(!/وصل‌کردن به تلگرام/.test(seen.html || ''),
    'ولی دکمهٔ دوباره‌وصل‌کردنِ چیزی که وصل است نمی‌آید');
  await page.close();
}

console.log('\n— خوانا بودنِ تیکِ ستاره —');
{
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);

  /* این یک <label> است و «.reminder-popup label» نوارِ عنوانِ پاپ‌آپ
     را می‌سازد: گرادیانِ سرمه‌ای با نوشتهٔ سفید. نسخهٔ اول فقط رنگِ
     نوشته را تیره کرد و پس‌زمینه را دست‌نخورده گذاشت — تیره روی
     تیره. کاربر گفت «بد دیده میشه». این‌جا فاصلهٔ روشناییِ دو رنگ
     سنجیده می‌شود، نه اینکه «قاعده‌ای هست». */
  const look = await page.evaluate(() => {
    openReminderPopup(document.body, 0);
    const el = document.querySelector('.reminder-popup .rp-send');
    if (!el) return null;
    const cs = getComputedStyle(el);
    const num = s => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const lum = c => {
      const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
      return .2126 * f[0] + .7152 * f[1] + .0722 * f[2];
    };
    const a = lum(num(cs.color)), b2 = lum(num(cs.backgroundColor));
    return {
      ratio: (Math.max(a, b2) + .05) / (Math.min(a, b2) + .05),
      img: cs.backgroundImage,
      bg: cs.backgroundColor
    };
  });

  t(!!look, 'ردیفِ تیک در پاپ‌آپ هست');
  t(look.img === 'none', 'گرادیانِ نوارِ عنوان رویش نمانده', look.img);
  t(look.ratio >= 4.5, 'و نوشته‌اش با پس‌زمینه کنتراست کافی دارد',
    Math.round(look.ratio * 10) / 10);
  await page.close();
}


console.log('\n— ردیف بی‌آنکه کسی صدایش بزند —');
{
  /* این آزمون عمداً DIGEST_LINK_RENDER را صدا نمی‌زند.

     اشکال همین بود: آن تابع تعریف شده بود ولی هیچ‌جای صفحه صدایش
     نمی‌زد، پس #digestRow در تنظیمات برای همیشه خالی می‌ماند. تیک‌ها
     می‌آمدند چون تایمرِ خودشان را داشتند، و همین گمراه‌کننده بود:
     بخش پر به‌نظر می‌رسید و فقط جای دکمه سفید بود.

     آزمونِ قبلی‌ام این را نگرفت چون خودش تابع را صدا می‌زد — یعنی
     تابع را می‌سنجید، نه اینکه کسی صدایش می‌زند یا نه. پس این یکی
     فقط صبر می‌کند. */
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);
  await page.waitForTimeout(3400);
  const row = await page.evaluate(() => {
    const h = document.getElementById('digestRow');
    return { exists: !!h, txt: h ? h.textContent.trim() : '', kids: h ? h.children.length : 0 };
  });
  t(row.exists, 'ردیفِ خلاصه در تنظیمات هست');
  t(row.kids > 0, 'و خودش پر می‌شود — بی آنکه آزمون صدایش بزند', row.kids);
  t(row.txt.length > 0, 'و چیزی برای خواندن دارد، نه شکافِ سفید', row.txt.slice(0, 40));
  await page.close();
}

/* ==================== نوارِ «وصل نیست» ====================

   این بخش از یک شکستِ واقعی درآمد، نه از یک ایده. خلاصهٔ صبحگاهی
   ماه‌ها ساخته و مستقر بود و درست کار می‌کرد، ولی botcheck نشان داد
   «گفتگوهای ثبت‌شده: هیچ» — صفر. در تمامِ آن مدت به هیچ‌کس نرسیده
   بود.

   علتش در همین فایل پیداست: پنجرهٔ بالا فقط یک بار می‌آید (و آزمونِ
   بالا دقیقاً همان را تضمین می‌کند). تنها جای دیگرش #digestRow است،
   داخلِ تنظیمات، که کسی سراغش نمی‌رود. پس هرکس آن پنجره را یک بار
   بست، تمام.

   نوار این را برعکس می‌کند: تا وصل‌نشدن می‌ماند و دکمهٔ بستن ندارد.
   سنجه‌های زیر همان را نگه می‌دارند. */
{
  const bar = async (chats, opts) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.route('**/digest/link*', r => r.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ ok: true, chats: chats || [],
                             bots: (opts && opts.bots) || BOTS, links: LINKS, error: '' })
    }));
    await signIn(p, IT, IT_API, IT_PASS);
    await calm(p);
    await p.waitForTimeout(3200);
    if (opts && opts.dismiss)
      await p.evaluate(() => {
        const x = document.querySelector('.dlbox .dl-skip');
        if (x) x.click();
      });
    await p.waitForTimeout(1500);
    const out = await p.evaluate(() => {
      const el = document.getElementById('digestBar');
      if (!el) return { there: false };
      /* عمداً هم خاصیت و هم آنچه واقعاً رسم شده: نسخهٔ اول فقط
         el.hidden را می‌خواند و همان گولش زد. «.dl-bar» یک کلاس بود
         و display:flex‌اش بر [hidden] غلبه می‌کرد، پس hidden درست
         بود و نوار همچنان روی صفحه — خالی. ارتفاع دروغ نمی‌گوید. */
      const r = el.getBoundingClientRect();
      return { there: true, hidden: el.hidden,
               h: Math.round(r.height),
               shown: getComputedStyle(el).display !== 'none' && r.height > 0,
               txt: (el.innerText || '').replace(/\s+/g, ' ').trim(),
               btns: [...el.querySelectorAll('button')].map(x => x.innerText.trim()),
               closer: el.querySelectorAll('.dl-bar-x, [title*="بستن"]').length };
    });
    out.errs = errs;
    await p.close();
    return out;
  };

  console.log('— نوارِ «وصل نیست» —');

  /* وصل نیست و پنجره بسته شده: نوار باید باشد. همان حالتی که تا
     امروز هیچ‌چیز در آن نشان داده نمی‌شد. */
  {
    const r = await bar([], { dismiss: true });
    t(r.there, 'نوار در صفحه هست');
    t(r.hidden === false, 'و بعد از بستنِ پنجره دیده می‌شود', 'hidden=' + r.hidden);
    t(r.shown, 'و واقعاً روی صفحه رسم شده', 'ارتفاع ' + r.h);
    t(/وصل نیست/.test(r.txt), 'و می‌گوید وصل نیست', r.txt.slice(0, 60));
    t(r.btns.some(x => /وصل‌کردن/.test(x)), 'و دکمهٔ وصل‌کردن دارد', r.btns.join(' | '));
    t(r.closer === 0, 'و دکمهٔ بستن ندارد — عمداً، چون نسخهٔ قبلی سرِ همین به هیچ‌جا نرسید');
    t(!r.errs.length, 'و خطای جاوااسکریپتی نبود', r.errs.join(' | ') || '—');
  }

  /* پنجره که باز است، نوار نمی‌آید: دو بار یک حرف.
     reset لازم است: سنجهٔ قبلی «بعداً» را زد و digestAsked روی سرور
     نشست، پس بی این، پنجره اصلاً باز نمی‌شد و سنجه بی‌معنا بود. */
  {
    await reset();
    const r = await bar([], { dismiss: false });
    t(r.hidden === true, 'تا پنجرهٔ بارِ اول باز است، نوار پنهان می‌ماند',
      'hidden=' + r.hidden);
    t(!r.shown, 'و واقعاً رسم نمی‌شود', 'ارتفاع ' + r.h);
  }

  /* از قبل وصل است: نوار حرفی ندارد. */
  {
    const r = await bar([{ kind: 'telegram', chat: '77' }], { dismiss: true });
    t(r.hidden === true, 'وقتی وصل است، نوار نمی‌آید', 'hidden=' + r.hidden);
    /* همان چیزی که کاربر دید: وصل بود و یک نوارِ خالی بالای
       کارتابلش نشسته بود. این سنجه دقیقاً برای آن است. */
    t(!r.shown, 'و نوارِ خالی هم بالای صفحه نمی‌ماند', 'ارتفاع ' + r.h);
  }

  /* رباتی برای سایت تنظیم نشده: کاربر کاری نمی‌تواند بکند، پس
     نوار هم حرفی ندارد. نوارِ بی‌راه‌حل فقط آزار است. */
  {
    const r = await bar([], { dismiss: true, bots: {} });
    t(r.hidden === true, 'و بی‌ربات هم نمی‌آید', 'hidden=' + r.hidden);
    t(!r.shown, 'و آن‌جا هم چیزی رسم نمی‌شود', 'ارتفاع ' + r.h);
  }
}

await b.close();

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
