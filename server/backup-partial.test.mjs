/* آیا وقتی فقط یکی از دو ربات پشتیبان را نمی‌گیرد، خبرش می‌رود؟ */
/* مسیرِ نسبی، نه مطلق. بارِ اول «/home/user/sensacare/…» نوشته بودم —
   مسیرِ کانتینرِ خودم — و این آزمون فقط همان‌جا اجرا می‌شد. روی CI
   هر بار کرش می‌کرد و من نگاه نمی‌کردم. همان اشتباهی که pw.mjs
   سرصفحه‌اش از آن حرف می‌زند. */
import { sendAllBackup, sendKartablBackup, PANELS, BK_LAST, SEND_TRY } from '../src/kartabl.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---- یک env ساختگی: فقط settings و یک DB که buildAllBackup را راضی کند ---- */
function makeEnv(settings) {
  const store = new Map(Object.entries(settings));
  const rows = { planners: [] };
  const db = {
    prepare(sql) {
      const st = {
        _b: [],
        bind(...b) { st._b = b; return st; },
        async first() {
          if (/FROM settings WHERE k=\?/.test(sql)) {
            const v = store.get(st._b[0]);
            return v === undefined ? null : { v: JSON.stringify(v) };
          }
          return null;
        },
        async all() { return { results: /FROM planners/.test(sql) ? rows.planners : [] }; },
        async run() {
          if (/INSERT INTO settings/.test(sql)) store.set(st._b[0], JSON.parse(st._b[1]));
          return { success: true };
        }
      };
      return st;
    }
  };
  return { env: { DB: db, PUBLIC_HOST: 'sltech.ir', PANEL_HOST: 'sltech.ir',
                  ASSETS: { fetch: async () => new Response('', { status: 404 }) } },
           store };
}

/* ---- fetch ساختگی: می‌گوییم کدام ربات بگیرد و کدام نگیرد ---- */
function installFetch(rule) {
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    const token = (u.match(/\/bot([^/]+)\//) || [])[1] || '';
    const what = /sendDocument/.test(u) ? 'doc' : /sendMessage/.test(u) ? 'msg' : 'other';
    let text = '';
    if (what === 'msg' && opts && typeof opts.body === 'string') {
      try { text = JSON.parse(opts.body).text || ''; } catch (e) {}
    }
    calls.push({ token, what, text });
    const accept = rule(token, what);
    return new Response(JSON.stringify(accept ? { ok: true, result: {} }
                                              : { ok: false, description: 'chat not found' }),
                        { headers: { 'Content-Type': 'application/json' } });
  };
  return calls;
}

const SITE = { tgToken: 'TG', tgChat: '111', baleToken: 'BL', baleChat: '222' };
const req = new Request('https://sltech.ir/');

/* ---------- ۱) تلگرام نمی‌گیرد، بله می‌گیرد ---------- */
console.log('— تلگرام نگرفت، بله گرفت —');
{
  const { env, store } = makeEnv({ sltechSite: SITE });
  const calls = installFetch((token, what) => !(token === 'TG' && what === 'doc'));
  const r = await sendAllBackup(env, req, 'آزمون');
  t(r.ok === true, 'نتیجه موفق است، چون یکی گرفت', String(r.ok));
  t(r.partial === true, 'ولی «نیمه» علامت خورده', String(r.partial));
  t((r.failed || []).length === 1, 'یک ربات در فهرستِ نرسیده‌هاست', (r.failed || []).join(' | '));
  t(/تلگرام/.test((r.failed || [])[0] || ''), 'و با نامِ فارسی', (r.failed || [])[0]);
  t((r.to || []).join() === 'بله', 'و رسیده‌ها درست‌اند', (r.to || []).join('، '));

  const warn = calls.filter(c => c.what === 'msg' && /نرسید به/.test(c.text));
  t(warn.length === 1, 'یک هشدار فرستاده شد', warn.length + ' هشدار');
  t(warn.every(c => c.token === 'BL'), 'و فقط به رباتی که کار می‌کند', warn.map(c => c.token).join());
  t(warn.length > 0 && /تلگرام/.test(warn[0].text), 'و می‌گوید کدام نگرفت');
  t(warn.length > 0 && /آزمون/.test(warn[0].text), 'و کدام نوبت بود');

  const rec = store.get(BK_LAST);
  t(rec && rec.ok === true && rec.partial === true, 'در رکورد هم «نیمه» ثبت شد',
    rec ? 'ok=' + rec.ok + ' partial=' + rec.partial : 'رکوردی نیست');
  t(rec && (rec.failed || []).length === 1, 'و فهرستِ نرسیده‌ها ثبت شد');
}

/* ---------- ۲) بله نمی‌گیرد، تلگرام می‌گیرد ---------- */
console.log('— بله نگرفت، تلگرام گرفت —');
{
  const { env } = makeEnv({ sltechSite: SITE });
  const calls = installFetch((token, what) => !(token === 'BL' && what === 'doc'));
  const r = await sendAllBackup(env, req, 'آزمون');
  t(r.ok === true && r.partial === true, 'باز هم موفقِ نیمه');
  const warn = calls.filter(c => c.what === 'msg' && /نرسید به/.test(c.text));
  t(warn.length === 1 && warn[0].token === 'TG', 'هشدار به تلگرام رفت',
    warn.map(c => c.token).join() || 'هیچ');
  t(warn.length > 0 && /بله/.test(warn[0].text), 'و نامِ بله را آورد');
}

/* ---------- ۳) هر دو می‌گیرند — نباید هشداری برود ---------- */
console.log('— هر دو گرفتند —');
{
  const { env, store } = makeEnv({ sltechSite: SITE });
  const calls = installFetch(() => true);
  const r = await sendAllBackup(env, req, 'آزمون');
  t(r.ok === true, 'موفق است');
  t(r.partial === false, 'و «نیمه» نیست', String(r.partial));
  const warn = calls.filter(c => c.what === 'msg');
  t(warn.length === 0, 'و هیچ هشداری فرستاده نشد', warn.length + ' پیام');
  const rec = store.get(BK_LAST);
  t(rec && rec.partial === false, 'رکورد هم تمیز است');
}

/* ---------- ۳.۵) یکی از پیام‌رسان‌ها اصلاً تنظیم نشده ----------

   این حالت تا امروز سنجیده نمی‌شد و همان هم بود که صاحبِ کارتابل
   گزارشش کرد: «بکاپ به تلگرام ارسال نمیشه».

   فرقِ ظریفی هست بینِ «ربات نگرفت» و «ربات اصلاً تنظیم نشده». اولی
   در فهرستِ failed می‌نشیند و پنل نشانش می‌دهد. دومی سکوت بود:
   siteBots رباتی را که توکن یا شناسه ندارد اصلاً برنمی‌گرداند، پس
   تلاشی نمی‌شد، شکستی ثبت نمی‌شد، و پشتیبان با خیالِ راحت «موفق»
   علامت می‌خورد — در حالی که کسی که در تلگرام منتظرِ فایل بود،
   هیچ‌وقت چیزی نمی‌گرفت و هیچ‌جا هم نمی‌توانست بفهمد چرا. */
console.log('— تلگرام تنظیم نشده —');
{
  const { env, store } = makeEnv({ sltechSite: { baleToken: 'BL', baleChat: '222' } });
  const calls = installFetch(() => true);
  const r = await sendAllBackup(env, req, 'آزمون');
  t(r.ok === true, 'پشتیبان رفت، چون بله تنظیم است', String(r.ok));
  t(r.partial === false, 'و «نیمه» نیست — چیزی شکست نخورده', String(r.partial));
  t((r.missing || []).join() === 'تلگرام',
    'ولی می‌گوید تلگرام تنظیم نشده', (r.missing || []).join('، ') || 'چیزی نگفت');
  t(calls.every(c => c.token !== 'TG'), 'و واقعاً سراغِ تلگرام نرفته');
  const rec = store.get(BK_LAST);
  t(rec && (rec.missing || []).join() === 'تلگرام',
    'و در رکورد هم ثبت شد تا پنل نشانش بدهد',
    rec ? JSON.stringify(rec.missing) : 'رکوردی نیست');
}

console.log('— هر دو تنظیم‌اند —');
{
  const { env } = makeEnv({ sltechSite: SITE });
  installFetch(() => true);
  const r = await sendAllBackup(env, req, 'آزمون');
  t((r.missing || []).length === 0, 'وقتی هر دو تنظیم‌اند، چیزی «تنظیم‌نشده» نیست',
    (r.missing || []).join('، ') || 'خالی');
}

/* ---------- ۳.۵۵) آپلود اصلاً ممکن نیست، پس با پیوند ----------

   اندازهٔ واقعی از سرورِ تولید: تا ۸ کیلوبایت در ۰٫۲ ثانیه می‌رود،
   ۶۴ کیلوبایت بعد از ۱۵ ثانیه ECONNRESET. یعنی هیچ فایلی — نه
   یک‌جا نه تکه‌تکه — از این خط بالا نمی‌رود.

   این‌جا همان را می‌سازیم: هر sendDocumentِ چندبخشی می‌افتد، ولی
   اگر به‌جای فایل یک نشانی بیاید (JSON، دویست بایت) می‌گیرد. */
console.log('— آپلود ممکن نیست، پیوند می‌رود —');
{
  const { env, store } = makeEnv({ sltechSite: SITE, PANEL_HOST: 'sltech.ir' });
  env.PANEL_HOST = 'sltech.ir';
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    const token = (u.match(/\/bot([^/]+)\//) || [])[1] || '';
    const what = /sendDocument/.test(u) ? 'doc' : /sendMessage/.test(u) ? 'msg' : 'other';
    const body = String(opts && opts.body || '');
    const byLink = what === 'doc' && /"document":"https?:/.test(body);
    calls.push({ token, what, byLink, body: byLink ? body : '' });
    /* هر آپلودِ واقعی می‌افتد — مثلِ خطِ واقعی */
    if (token === 'TG' && what === 'doc' && !byLink) throw new TypeError('fetch failed');
    return new Response(JSON.stringify({ ok: true, result: {} }),
                        { headers: { 'Content-Type': 'application/json' } });
  };
  const r = await sendAllBackup(env, req, 'آزمون');

  t(r.ok === true, 'پشتیبان موفق است', String(r.ok));
  t((r.to || []).some(x => /پیوند/.test(x)),
    'و تلگرام با پیوند گرفت', (r.to || []).join('، '));
  t((r.failed || []).length === 0, 'و «نرسید» نماند', (r.failed || []).join(' | ') || 'خالی');

  const link = calls.find(c => c.byLink);
  t(!!link, 'یک ارسالِ نشانی‌دار رفت');
  t(!!link && /"document":"https:\/\/sltech\.ir\/bk\/[0-9a-f]{64}"/.test(link.body),
    'و نشانی شکلِ درست دارد',
    link ? (link.body.match(/"document":"[^"]*"/) || [''])[0].slice(0, 70) : 'هیچ');
  t(!!link && link.body.length < 2000, 'و خودِ درخواست کوچک است — زیرِ سقفِ خط',
    link ? link.body.length + ' بایت' : 'هیچ');

  /* و تکه‌تکه لازم نشد: فقط یک آپلودِ افتاده و بعد پیوند */
  const uploads = calls.filter(c => c.token === 'TG' && c.what === 'doc' && !c.byLink).length;
  t(uploads === 1, 'و بعد از پیوند، آپلودِ دیگری امتحان نشد', uploads + ' آپلود');

  /* فایل واقعاً برای برداشتن گذاشته شده */
  const keys = [...store.keys()].filter(k => /^bkOnce:/.test(k));
  t(keys.length === 1, 'و فایل برای برداشتن گذاشته شد', keys.length + ' پیوند');
}

/* ---------- ۳.۶) فایلِ یک‌جا از خط رد نشد ----------

   این همان گزارشِ واقعی است: «بک آپ به تلگرام ارسال نمیشه». پیامِ
   خطا «fetch failed ← ECONNRESET — تلاشِ 3» بود روی ۶٫۷ مگابایت، و
   بله همان فایل را بی‌ایراد گرفته بود.

   این‌جا همان را می‌سازیم: سه تلاشِ اولِ تلگرام برای فایلِ یک‌جا
   می‌افتد، و بعدش هر چه بیاید می‌گیرد. انتظار این است که پشتیبان
   تسلیم نشود و کارتابل‌ها را جدا جدا بفرستد. */
console.log('— فایلِ یک‌جا نرفت، تکه‌تکه رفت —');
{
  const { env, store } = makeEnv({ sltechSite: SITE });
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    const token = (u.match(/\/bot([^/]+)\//) || [])[1] || '';
    const what = /sendDocument/.test(u) ? 'doc' : /sendMessage/.test(u) ? 'msg' : 'other';
    /* فایلِ یک‌جا از نامش شناخته می‌شود، نه از شمارهٔ تلاش. اولین
       نسخهٔ این ساختگی «سه تلاشِ اول» را می‌انداخت و وقتی تعدادِ
       تلاش‌ها کم شد، تکه‌ها را هم می‌انداخت — یعنی چیزی را می‌سنجید
       که نمی‌خواستیم. */
    const body = String(opts && opts.body || '');
    const byLink = what === 'doc' && /"document":"https?:/.test(body);
    /* فایلِ یک‌جا از نامش شناخته می‌شود، نه از «هر چیزی که پیوند
       نیست» — وگرنه تکه‌ها را هم می‌انداخت و چیزِ دیگری می‌سنجید. */
    const big = what === 'doc' && !byLink && /sltech-backup-/.test(body);
    calls.push({ token, what, big, byLink, split: what === 'doc' && !byLink && !big });
    if (token === 'TG' && big) throw new TypeError('fetch failed');
    /* پیوند هم نمی‌گیرد — مثلاً تلگرام به نشانی نمی‌رسد. آن‌وقت
       باید سراغِ تکه‌تکه برود، نه اینکه تسلیم شود. */
    if (token === 'TG' && byLink)
      return new Response(JSON.stringify({ ok: false,
        description: 'failed to get HTTP URL content' }),
        { headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify({ ok: true, result: {} }),
                        { headers: { 'Content-Type': 'application/json' } });
  };
  const r = await sendAllBackup(env, req, 'آزمون');
  const n = r.count;

  t(r.ok === true, 'پشتیبان در مجموع موفق است', String(r.ok));
  t(n >= 2, 'بیش از یک کارتابل هست، پس تکه‌کردن معنا دارد', n + ' کارتابل');
  t((r.split || []).length === 1, 'یک ربات تکه‌تکه گرفت',
    JSON.stringify(r.split || []));
  t((r.split || [])[0] && r.split[0].to === 'تلگرام' && r.split[0].sent === n,
    'و هر ' + n + ' کارتابل به تلگرام رسید',
    r.split && r.split[0] ? r.split[0].sent + ' از ' + r.split[0].of : 'هیچ');
  t((r.to || []).some(x => /تکه‌تکه/.test(x)),
    'و در فهرستِ رسیده‌ها با همین نشان می‌آید', (r.to || []).join('، '));
  t((r.byLinkErr || []).length === 1,
    'و دلیلِ نگرفتنِ پیوند هم ثبت شد', (r.byLinkErr || []).join(' | ') || 'هیچ');
  t((r.failed || []).length === 0, 'و دیگر «نرسید» نیست',
    (r.failed || []).join(' | ') || 'خالی');

  const tgBig = calls.filter(c => c.token === 'TG' && c.big).length;
  const tgSmall = calls.filter(c => c.token === 'TG' && c.split).length;
  /* وقتی تکه‌کردن در دسترس است، تکرارِ فایلِ بزرگ فقط وقت می‌برد —
     و همان وقت بود که مرورگر را قطع کرد. */
  t(tgBig === 1, 'فایلِ یک‌جا فقط یک بار امتحان می‌شود، نه ' +
    SEND_TRY + ' بار', tgBig + ' تلاش');
  t(tgSmall === n, 'و بعد یکی برای هر کارتابل', tgSmall + ' ارسال');
  t(calls.filter(c => c.token === 'TG' && c.byLink).length === 1,
    'و پیوند هم یک بار امتحان شد، پیش از تکه‌کردن');
  t(calls.filter(c => c.token === 'BL' && c.what === 'doc').length === 1,
    'و بله که همان اول گرفته بود، دوباره چیزی نگرفت');

  const rec = store.get(BK_LAST);
  t(rec && (rec.split || []).length === 1, 'و در رکورد ثبت شد تا پنل نشانش بدهد',
    rec ? JSON.stringify(rec.split) : 'رکوردی نیست');
}

/* ---------- ۳.۷) «گفتگو پیدا نشد» تکه‌تکه نمی‌شود ----------
   تکه‌کردن فقط برای وقتی است که خط می‌برد. اگر شناسهٔ گفتگو غلط
   باشد، شش تلاشِ کوچک هم همان جواب را می‌گیرند و فقط وقت می‌برند. */
console.log('— خطایی که تکه‌کردن دردش نمی‌خورد —');
{
  const { env } = makeEnv({ sltechSite: SITE });
  const calls = installFetch((token, what) => !(token === 'TG' && what === 'doc'));
  const r = await sendAllBackup(env, req, 'آزمون');
  t((r.split || []).length === 0, 'تکه‌تکه نشد', JSON.stringify(r.split || []));
  t(calls.filter(c => c.token === 'TG' && c.what === 'doc').length === 1,
    'و فقط همان یک تلاش شد، نه شش‌تای بی‌فایده',
    calls.filter(c => c.token === 'TG' && c.what === 'doc').length + ' ارسال');
  t(/تلگرام/.test((r.failed || [])[0] || ''), 'و مثل قبل «نرسید» ثبت شد',
    (r.failed || [])[0]);
}

/* ---------- ۴) هیچ‌کدام نگرفتند — رفتارِ قبلی سرِ جایش ---------- */
console.log('— هیچ‌کدام نگرفتند —');
{
  const { env, store } = makeEnv({ sltechSite: SITE });
  const calls = installFetch((token, what) => what !== 'doc');
  const r = await sendAllBackup(env, req, 'آزمون');
  t(r.ok === false, 'ناموفق است', String(r.ok));
  t(!!r.error, 'و خطا دارد', (r.error || '').slice(0, 50));
  const warn = calls.filter(c => c.what === 'msg');
  t(warn.length >= 1, 'و خبرِ شکست رفت (مسیرِ قبلی)', warn.length + ' پیام');
  t(warn.every(c => !/نرسید به/.test(c.text)), 'ولی نه پیامِ «نیمه»');
  const rec = store.get(BK_LAST);
  t(rec && rec.ok === false, 'و رکورد ناموفق است');
}

/* ---------- ۵) پشتیبانِ تکی هم باید خبر بدهد ----------
   همگانی از اول این را داشت، تکی نه. یعنی کسی که خودش دکمهٔ پشتیبانِ
   یک کارتابل را می‌زد، پیامِ موفقیت را در یک کانال می‌دید و خیالش
   راحت می‌شد، بی‌آنکه بداند کانالِ دیگر نگرفته. */
console.log('— پشتیبانِ تکی، وقتی یکی نمی‌گیرد —');
{
  const panel = Object.values(PANELS || {}).find(x => x.folder === "It") || Object.values(PANELS || {})[0];
  if (!panel) { t(false, 'کارتابلی برای آزمون پیدا نشد'); }
  else {
    const { env } = makeEnv({ sltechSite: SITE });
    const calls = installFetch((token, what) => !(token === 'TG' && what === 'doc'));
    const r = await sendKartablBackup(env, req, panel, 'آزمون');
    t(r.ok === true, 'موفق است، چون یکی گرفت', String(r.ok));
    t(r.partial === true, 'ولی «نیمه» علامت خورده', String(r.partial));
    const warn = calls.filter(c => c.what === 'msg' && /نرسید به/.test(c.text));
    t(warn.length === 1, 'و یک هشدار فرستاده شد', warn.length + ' هشدار');
    t(warn.length === 1 && warn[0].token === 'BL',
      'به همان کانالی که سالم بود، نه آن‌که افتاده',
      warn.length ? warn[0].token : '-');
    t(warn.length === 1 && /تلگرام/.test(warn[0].text),
      'و نامِ کانالِ افتاده را می‌گوید');
  }
}

/* ---------- ۶) تکی، وقتی هر دو می‌گیرند — هشداری نباید برود ---------- */
console.log('— پشتیبانِ تکی، وقتی همه می‌گیرند —');
{
  const panel = Object.values(PANELS || {}).find(x => x.folder === "It") || Object.values(PANELS || {})[0];
  if (panel) {
    const { env } = makeEnv({ sltechSite: SITE });
    const calls = installFetch(() => true);
    const r = await sendKartablBackup(env, req, panel, 'آزمون');
    t(r.ok === true && r.partial === false, 'موفقِ تمام است', 'partial=' + r.partial);
    const warn = calls.filter(c => c.what === 'msg' && /نرسید به/.test(c.text));
    t(warn.length === 0, 'و هیچ هشداری نرفت', warn.length + ' پیام');
  }
}

/* ---------- ۷) تکی، وقتی هیچ‌کدام نگرفتند ----------
   این حالت تا امروز هیچ‌جا ثبت نمی‌شد: تابع زود برمی‌گشت و نشانِ سبزِ
   نوبتِ قبل در جدولِ پنل سرِ جایش می‌ماند. یعنی پنل می‌گفت پشتیبان
   رفته، در حالی که نرفته بود — و این از بی‌خبری بدتر است. */
console.log('— پشتیبانِ تکی، وقتی هیچ‌کدام نمی‌گیرند —');
{
  const panel = Object.values(PANELS || {}).find(x => x.folder === "It") || Object.values(PANELS || {})[0];
  if (panel) {
    /* نشانِ سبزِ نوبتِ قبل را از قبل می‌گذاریم تا معلوم شود پاک می‌شود */
    const { env, store } = makeEnv({ sltechSite: SITE,
      [panel.keys.last]: { at: 1, ok: true, size: 9, to: ['بله'], failed: [] } });
    const calls = installFetch((token, what) => what !== 'doc');
    const r = await sendKartablBackup(env, req, panel, 'آزمون');
    t(r.ok === false, 'ناموفق است', String(r.ok));
    const rec = store.get(panel.keys.last);
    t(rec && rec.ok === false, 'و رکورد ناموفق ثبت شد — نشانِ سبزِ قبلی نمانْد',
      rec ? 'ok=' + rec.ok : 'رکوردی نیست');
    t(rec && rec.at > 1, 'و زمانش تازه است', rec ? String(rec.at > 1) : '-');
    t(rec && (rec.failed || []).length === 2, 'و هر دو کانالِ افتاده را نام برده',
      rec ? (rec.failed || []).join(' / ') : '-');
    const warn = calls.filter(c => c.what === 'msg');
    t(warn.length >= 1, 'و دست‌کم تلاشِ خبر دادن شد', warn.length + ' پیام');
  }
}

/* ---------- ۸) حالتِ «نیمه» در رکورد هم بنشیند ----------
   خبرِ ربات یک بار می‌رود و رد می‌شود؛ جدولِ پنل و زنگوله از همین
   رکورد می‌خوانند، پس اگر این‌جا نباشد، فردا هیچ‌جا نیست. */
console.log('— رکوردِ پشتیبانِ نیمه —');
{
  const panel = Object.values(PANELS || {}).find(x => x.folder === "It") || Object.values(PANELS || {})[0];
  if (panel) {
    const { env, store } = makeEnv({ sltechSite: SITE });
    installFetch((token, what) => !(token === 'TG' && what === 'doc'));
    await sendKartablBackup(env, req, panel, 'آزمون');
    const rec = store.get(panel.keys.last);
    t(rec && rec.ok === true, 'رکورد موفق است', rec ? String(rec.ok) : '-');
    t(rec && rec.partial === true, 'ولی «نیمه» علامت خورده', rec ? String(rec.partial) : '-');
    t(rec && (rec.failed || []).some(x => /تلگرام/.test(x)),
      'و نامِ کانالِ افتاده داخلش هست', rec ? (rec.failed || []).join(' / ') : '-');
    t(rec && (rec.to || []).length === 1, 'و کانالی که گرفت هم ثبت شده',
      rec ? (rec.to || []).join(' / ') : '-');
  }
}

console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
