/* بودجهٔ حجمِ صفحه، و نشانهٔ «پایین‌تر هم چیزی هست».

   یک فایلِ ۱۶۰ کیلوبایتی سال‌ها در هر صفحه دانلود می‌شد و هیچ آزمونی
   نمی‌دیدش: نشانهٔ ۵۱۲ پیکسلیِ برنامه، هم به‌عنوان favicon اعلام شده
   بود و هم به‌عنوان نشانِ دیدنیِ صفحه‌ها کشیده می‌شد — جایی که ۳۸ تا
   ۶۸ پیکسل دیده می‌شود. در صفحهٔ اصلی ۴۲٪ کلِ حجم بود.

   پس حجم هم سنجه می‌خواهد. عددها سخت‌گیر نیستند، فقط جلوی برگشتنِ
   همان اشتباه را می‌گیرند: اگر فردا کسی دوباره فایلی از این دست را
   به صفحه ببندد، این‌جا قرمز می‌شود. */
import { launch } from './pw.mjs';
import { readFileSync } from 'node:fs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const HOST = 'sltech.ir', PORT = new URL(BASE).port || '80';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();

async function cookiesFor(api, body) {
  const r = await fetch(BASE + '/api/' + api + (api === 'admin.planer' ? '/signin' : '/login'),
    { method: 'POST', headers: { 'Content-Type': 'application/json', Host: HOST },
      body: JSON.stringify(body) });
  return (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(c => {
    const kv = c.split(';')[0];
    return { name: kv.split('=')[0], value: kv.slice(kv.indexOf('=') + 1), domain: HOST, path: '/' };
  });
}

/* یک بار باز کردن، نه دو بار: signIn دو ناوبری می‌کند و هر فایل را
   دوبار می‌شمارد. بارِ اول با همان اندازه گرفتم و «سه مگابایت» درآمد
   که غلط بود. */
async function weigh(label, path, cookies, budgetKB, maxFileKB) {
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
  if (cookies && cookies.length) await ctx.addCookies(cookies);
  const p = await ctx.newPage();
  const seen = new Map();
  p.on('response', async r => {
    const u = r.url().replace(/^https?:\/\/[^/]+/, '');
    if (seen.has(u)) return;
    let n = 0;
    try { n = Number(r.headers()['content-length'] || 0) ||
              (await r.body().catch(() => Buffer.alloc(0))).length; } catch (e) { }
    seen.set(u, n);
  });
  await p.goto('http://' + HOST + ':' + PORT + path, { waitUntil: 'load' });
  await p.waitForTimeout(3600);
  const rows = [...seen.entries()].sort((a, b2) => b2[1] - a[1]);
  const total = Math.round(rows.reduce((s, [, n]) => s + n, 0) / 1024);
  console.log('── ' + label + ': ' + total + 'KB در ' + rows.length + ' فایل');
  t(total <= budgetKB, label + ': زیرِ بودجهٔ ' + budgetKB + 'KB است', total + 'KB');
  const heavy = rows.filter(([u, n]) => n / 1024 > maxFileKB && !/\/_a\//.test(u));
  t(heavy.length === 0,
    label + ': هیچ فایلی جز بسته‌های ساخته‌شده از ' + maxFileKB + 'KB بزرگ‌تر نیست',
    heavy.length ? heavy.map(([u, n]) => u + ' ' + Math.round(n / 1024) + 'KB').join(' · ') : '—');
  await ctx.close();
  return rows;
}

console.log('===== حجمِ صفحه‌ها =====');
const home = await weigh('صفحهٔ اصلی', '/', null, 330, 60);
await weigh('پنلِ مدیر', '/login',
  await cookiesFor('admin.planer', { user: process.env.VS_ADMIN || 'admin',
                                     password: process.env.VS_ADMIN_PASS || 'adminadminadmin' }),
  520, 70);
/* بودجهٔ کارتابل با هر بخشِ تازه بالا رفته و این‌بار هم بالا رفت:
   شش بخشِ تازه (گزارشِ سلامت، سیستم‌ها، رانبوک، اسکریپت‌خانه،
   تستِ ری‌استور، زیرشبکه) حدودِ ۱۸۰ کیلوبایت به بسته اضافه کردند.
   فهرستِ صد و پنجاه‌تاییِ دستورهای آماده عمداً در این عدد نیست —
   از یک فایلِ جدا و فقط وقتی لازم شود بار می‌شود.

   این‌بار هشت بخشِ دیگر آمد — هفت دفتر (قرارداد، تأمین‌کننده، دارایی،
   جلسه، آموزش، بازخورد، وی‌پی‌ان) که همه یک موتورِ مشترک دارند، و
   برنامهٔ درسی — روی هم حدودِ ۱۳۰ کیلوبایت.

   و حالا «قیمت بازار» و «روزِ اول»: ۱۲ کیلوبایت روی هم. بودجه ۲۱۰۰ →
   ۲۱۱۵ می‌شود، نه بیشتر. این عدد عمداً تنگ نگه داشته می‌شود: هر بار
   که بالا می‌رود باید یک بخشِ تازه پشتش باشد و همین‌جا نوشته شود،
   وگرنه چاق‌شدنِ بی‌دلیل هیچ‌وقت دیده نمی‌شود.

   بارِ بعد «سیستم‌ها» بود: ستون‌ها دیگر ثابت نیستند و از سطرِ اولِ
   خودِ فایل خوانده می‌شوند، هر برگهٔ اکسل جدولِ خودش را می‌گیرد، و
   سربرگ و فرمِ افزودن هم از روی همان ستون‌ها ساخته می‌شوند. ۱۰
   کیلوبایت، و بودجه ۲۱۲۵ می‌شود.

   و این بار شش کیلوبایتِ دیگر: خوابِ تایمرِ قیمت‌ها پس از بی‌حرکتی،
   زنگِ خطر وقتی شکلِ فید عوض شود، و نسخهٔ پیش از مهاجرتِ سیستم‌ها با
   راهِ گرفتنش. بودجه ۲۱۳۵.

   و رانبوک‌های آماده. خودِ فهرست — هجده کیلوبایت — در صفحه نیست:
   در /runbooks.json است و فقط وقتی بار می‌شود که کاربر همان بخش را
   باز کند. سنجیده شد که در بارِ معمولیِ صفحه اصلاً دانلود نمی‌شود.
   چیزی که به صفحه اضافه شد فقط کدِ آوردن و ادغام است: چهار و نیم
   کیلوبایت.

   ولی بودجه ۲۱۵۰ می‌شود، نه ۲۱۴۰ — و دلیلش را باید نوشت: همین عدد
   بسته به این‌که کارتابل چقدر داده دارد ده‌دوازده کیلوبایت بالا و
   پایین می‌رود (در مجموعه ۲۱۴۵ داد، تنها ۲۱۳۳). بودجه‌ای که از این
   نوسان تنگ‌تر باشد، روزی قرمز می‌شود بی‌آن‌که چیزی چاق شده باشد —
   و آزمونی که گاهی بی‌دلیل بیفتد، دیگر خوانده نمی‌شود.

   و این بار خروجیِ اکسل از جدول‌ها: پنج کیلوبایت کدی که هر جدولِ
   رندرشده را می‌خواند و همان چیزی را که روی صفحه است بیرون می‌دهد.
   خودِ کتابخانهٔ اکسل در این عدد نیست — فقط وقتی کاربر دکمه را بزند
   بار می‌شود. و کاربری که دسترسیِ «خروجیِ اکسل از جدول‌ها» را نداشته
   باشد، همین پنج کیلوبایت را هم دانلود نمی‌کند (FEAT_PARTS در
   kartabl.js). این عدد برای کارتابلی است که همه‌چیزش باز است، پس
   بودجه ۲۱۶۵ می‌شود.

   و دو کیلوبایتِ دیگر: دکمه حالا روی پانلی که سرتیتر ندارد هم
   می‌نشیند (بخش‌های مشترک سرتیتر ندارند و جدولشان هیچ راهی برای
   خروجی نداشت)، و «همهٔ جدول‌های این بخش در یک فایل». بودجه ۲۱۸۰.

   و این بار چهار چیز با هم: دسترسیِ فقط‌خواندنی (نوار و پنهان‌کردنِ
   ابزارهای ویرایش)، پروندهٔ طرف‌حساب (یک نام، هرچه از او در کارتابل
   هست)، مقایسهٔ ماه‌ها، و وصل‌کردنِ خلاصهٔ صبحگاهی به ربات. روی هم
   سی کیلوبایت، و بعد ورود دو مرحله‌ای پنجاه‌وچهار تا: روی کارتابلِ
   تازه ۲۲۱۶ (دو بار سنجیده شد، هر دو بار همین عدد).

   ولی بودجه ۲۲۴۵ می‌شود، نه ۲۲۲۵ — و دلیلش را باید نوشت، چون عددِ
   بالا به‌تنهایی گمراه‌کننده است: همین صفحه در *میانهٔ سوئیت* ۲۲۲۸
   داد. علتش هم همان نوسانی است که چند خط بالاتر نوشته شده — دادهٔ
   خودِ کارتابل داخلِ صفحه می‌نشیند، و تا نوبتِ این آزمون برسد،
   آزمون‌های قبلی چند ردیف در کارتابل گذاشته‌اند. یعنی شرطی که این
   آزمون واقعاً در آن اجرا می‌شود ۲۲۲۸ است، نه ۲۲۱۶، و بودجه باید
   همان را ببیند، با کمی جا — وگرنه روزی بی‌آنکه چیزی چاق شده باشد
   قرمز می‌شود.
   «چه عوض شد؟» تقریباً چیزی اضافه نکرد: کارِ سنگینش روی سرور است و
   در صفحه فقط نمایشِ جواب است. */
await weigh('کارتابلِ فنی', '/siamak/',
  await cookiesFor('kartabl', { password: process.env.VS_IT_PASS || 'siamaksiamak' }),
  2245, 240);

console.log('===== فشرده‌سازی =====');
{
  /* روی کلادفلر خودکار بود؛ روی سرورِ خودمان کسی انجامش نمی‌داد و
     نهصد کیلوبایت جاوااسکریپت دست‌نخورده از سیم رد می‌شد. */
  const ck = (await cookiesFor('kartabl', { password: process.env.VS_IT_PASS || 'siamaksiamak' }))
    .map(c => c.name + '=' + c.value).join('; ');
  const page = await (await fetch(BASE + '/siamak/', { headers: { cookie: ck, Host: HOST } })).text();
  const js = (page.match(/\/_a\/k-[a-z]+-[a-z0-9]+\.js/) || [])[0];
  const css = (page.match(/\/_a\/k-[a-z]+-[a-z0-9]+\.css/) || [])[0];
  t(!!js && !!css, 'فایل‌های بسته پیدا شدند', js + ' · ' + css);

  for (const [name, path] of [['جاوااسکریپت', js], ['شیوه‌نامه', css]]) {
    if (!path) continue;
    const plain = await (await fetch(BASE + path, { headers: { 'accept-encoding': 'identity' } })).arrayBuffer();
    const r = await fetch(BASE + path, { headers: { 'accept-encoding': 'gzip' } });
    const enc = r.headers.get('content-encoding') || '';
    const zipped = Buffer.byteLength(await r.arrayBuffer());
    /* fetch خودش باز می‌کند، پس اندازهٔ بسته را از هدرِ طول می‌گیریم
       — و اگر نبود، دستِ‌کم می‌سنجیم که فشرده‌سازی روشن است. */
    t(/gzip|br/.test(enc), name + ': فشرده سرو می‌شود', enc || 'هیچ');
    t(plain.byteLength > 0 && zipped > 0, name + ': هر دو شکلش سرو می‌شود',
      Math.round(plain.byteLength / 1024) + 'KB');
  }

  const noEnc = await fetch(BASE + (js || '/'), { headers: { 'accept-encoding': 'identity' } });
  t(!(noEnc.headers.get('content-encoding') || ''),
    'مرورگری که فشرده نمی‌فهمد، دست‌نخورده می‌گیرد');
}

console.log('===== شیوه‌نامهٔ سرو‌شده =====');
{
  /* توضیح‌های فارسیِ داخلِ شیوه‌نامه یک چهارمِ حجمش بودند و هر بازدید
     کننده دانلودشان می‌کرد. از پرونده‌ها برداشته نشده‌اند، فقط از آن
     چیزی که به مرورگر می‌رود. */
  const { dropCssComments } = await import('../src/kartabl.js');
  t(dropCssComments('a{/*x*/color:red}') === 'a{color:red}', 'توضیح برداشته می‌شود');
  t(dropCssComments('a{content:"/*"}') === 'a{content:"/*"}',
    'ولی «/*»ی که داخلِ رشته است، توضیح نیست');
  t(dropCssComments("a{content:'*/';}/*z*/") === "a{content:'*/';}",
    'و رشتهٔ تک‌کوتیشن هم همین‌طور');
  t(dropCssComments('a{/* ناتمام ') === 'a{', 'و توضیحِ بسته‌نشده تا ته برداشته می‌شود');

  const ctx = await b.newContext();
  await ctx.addCookies(await cookiesFor('kartabl', { password: process.env.VS_IT_PASS || 'siamaksiamak' }));
  const p2 = await ctx.newPage();
  await p2.goto('http://' + HOST + ':' + PORT + '/siamak/', { waitUntil: 'load' });
  await p2.waitForTimeout(2500);
  const href = await p2.evaluate(() => {
    const l = document.querySelector('link[rel=stylesheet][href^="/_a/"]');
    return l ? l.getAttribute('href') : '';
  });
  t(!!href, 'شیوه‌نامه از یک پروندهٔ جداگانه می‌آید', href);
  const css = await (await fetch(BASE + href, { headers: { Host: HOST } })).text();
  t(!/\/\*/.test(css.replace(/(["'])(?:\\.|(?!\1)[\s\S])*\1/g, '')),
    'و هیچ توضیحی در آن نمانده', Math.round(css.length / 1024) + 'KB');
  /* و هنوز همان شیوه‌نامه است، نه یک متنِ شکسته */
  const look = await p2.evaluate(() => {
    const el = document.querySelector('.navbtn');
    const s2 = el ? getComputedStyle(el) : null;
    return s2 ? { pad: s2.padding, disp: s2.display } : null;
  });
  t(look && look.disp !== 'inline' && look.pad !== '0px',
    'و صفحه هنوز شکل دارد', JSON.stringify(look));
  await ctx.close();
}

console.log('===== نشانهٔ برنامه =====');
{
  const names = home.map(([u]) => u);
  t(!names.includes('/icon-sl.4.png'),
    'نشانهٔ ۵۱۲ پیکسلی دیگر در صفحهٔ اصلی دانلود نمی‌شود',
    names.filter(x => /icon-sl/.test(x)).join(' · '));
  t(names.includes('/icon-sl-144.1.png'), 'و به‌جایش نسخهٔ کوچک می‌آید');
  /* ولی باید همچنان برای نصبِ برنامه سرو شود */
  const r = await fetch(BASE + '/icon-sl.4.png', { headers: { Host: HOST } });
  t(r.status === 200, 'و خودِ ۵۱۲ هنوز سرو می‌شود — مانیفست به آن نیاز دارد', 'کد ' + r.status);
  const mf = await (await fetch(BASE + '/app.webmanifest', { headers: { Host: HOST } })).json();
  t((mf.icons || []).some(i => i.src === '/icon-sl.4.png'), 'و در مانیفست هست');
  /* و هیچ صفحه‌ای دیگر آن را به‌عنوان favicon اعلام نکند */
  for (const f of ['home.tpl', 'admin.tpl']) {
    const src = readFileSync(new URL('../public/_t/' + f, import.meta.url), 'utf8');
    /* با اسلشِ اول: «favicon-sl.4.png» خودش رشتهٔ «icon-sl.4.png» را
       در خود دارد و الگوی بی‌اسلش، نسخهٔ ۶۴ را هم می‌گرفت. */
    t(!/rel="icon"[^>]*href="\/icon-sl\.4\.png"/.test(src),
      f + ': نشانهٔ ۵۱۲ را به‌عنوان favicon اعلام نمی‌کند');
    t(/rel="icon"[^>]*href="\/favicon-sl\.4\.png"/.test(src),
      f + ': ولی نشانهٔ ۶۴ سرِ جایش است');
  }
}

console.log('===== نشانهٔ «پایین‌تر هم چیزی هست» =====');
{
  const cookies = await cookiesFor('kartabl', { password: process.env.VS_IT_PASS || 'siamaksiamak' });
  /* این سنجه سه بار با عددِ ثابت کهنه شد — هر بار که بخشی اضافه
     می‌شد، ارتفاعِ «همه‌چیز جا می‌شود» عوض می‌شد و آزمون می‌افتاد
     بی‌آنکه چیزی خراب شده باشد. حالا فهرست گروه هم دارد و طولش به
     این بستگی دارد که کدام گروه باز است، یعنی عددِ ثابت از این هم
     بی‌معناتر است.

     پس به‌جای عدد، خودِ قاعده سنجیده می‌شود: محوشدگی باید دقیقاً
     وقتی باشد که چیزی زیرِ خط مانده. در ارتفاعِ کوتاه گروه‌ها باز
     می‌شوند تا سرریز قطعی باشد — وگرنه آزمونی که هر دو حالتش یکی
     است هیچ ثابت نمی‌کند. */
  const seenOver = [];
  for (const [h, openAll] of [[1850, false], [420, true]]) {
    const ctx = await b.newContext({ viewport: { width: 1400, height: h } });
    await ctx.addCookies(cookies);
    const p = await ctx.newPage();
    await p.goto('http://' + HOST + ':' + PORT + '/siamak/', { waitUntil: 'load' });
    await p.waitForTimeout(3200);
    if (openAll) {
      await p.evaluate(() => {
        document.querySelectorAll('.nav-grp:not(.is-open) .nav-ghead').forEach(x => x.click());
      });
      await p.waitForTimeout(600);
    }
    const st = await p.evaluate(() => {
      const l = document.querySelector('.nav-list');
      return { fade: l.classList.contains('more-bottom'),
               over: l.scrollHeight - l.clientHeight,
               masked: getComputedStyle(l).maskImage !== 'none' };
    });
    const want = st.over > 2;
    t(st.fade === want && st.masked === want,
      'ارتفاع ' + h + ': محوشدگی ' + (want ? 'هست' : 'نیست') + ' — همان‌طور که سرریز می‌گوید',
      'سرریز ' + st.over + 'px، کلاس ' + st.fade + '، ماسک ' + st.masked);
    /* و خودِ دو حالت واقعاً فرق دارند: یکی سرریز دارد، یکی نه. */
    seenOver.push(st.over > 2);
    await ctx.close();
  }
  t(seenOver.includes(true) && seenOver.includes(false),
    'و دو حالتِ سنجیده‌شده واقعاً فرق داشتند — یکی سرریز داشت، یکی نه',
    JSON.stringify(seenOver));
}

await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
