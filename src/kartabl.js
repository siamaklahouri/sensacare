/* ---------- کارتابل‌ها: داده روی سرور، پشتیبان شبانه در تلگرام ----------

   تا دیروز کارتابل هیچ داده‌ای روی سرور نداشت و همه‌چیز در حافظهٔ مرورگر
   می‌ماند. به همین دلیل قفلِ سمتِ مرورگر کافی بود: هر کسی آدرس را باز
   می‌کرد فقط یک کارتابل خالی می‌دید.

   حالا که داده روی سرور می‌نشیند، آن قفل دیگر کافی نیست — کسی که کد صفحه
   را دور بزند به خودِ داده می‌رسد، نه به صفحهٔ خالی. پس ورود از این‌جا
   بررسی می‌شود: رمز با PBKDF2 (۱۰۰٬۰۰۰ دور، SHA-256 — سقف کلادفلر) نگه داشته می‌شود،
   نشست با همان JWT_SECRET فروشگاه امضا می‌شود، و هیچ مسیری داده نمی‌دهد
   مگر کوکی معتبر داشته باشد.

   «دیتای شخصی» همچنان با رمز جداگانهٔ خودش سمت مرورگر رمزنگاری می‌شود و
   سرور فقط متن رمزشده را نگه می‌دارد. این عمدی است: اگر سرور هم روزی لو
   برود، آن بخش باز نمی‌شود. */

import { buildKartablWorkbook, buildSinaWorkbook, buildGeneralWorkbook } from './kartabl-xlsx.js';
import { diffBlobs } from './kartabl-diff.js';
import { hashPassword, checkPassword, newPassword, b64, unb64, constantEqual } from './pass.js';
import { jobSeed, JOBS } from './kartabl-jobs.js';
import { makeZip } from './kartabl-zip.js';
import { buildAiContext, askKartablAI, looksPlannerRelated, CLAUDE_MODEL } from './kartabl-ai.js';
import { boxesFor, getBox, rowsSince, newsFor, putRow, killRow, latinNum } from './shared.js';
import { roomsFor, getRoom, lastMsgs, msgsSince, postMsg, killMsg, chatNews, chatTop } from './chat.js';
import { withSessionResults } from './veeam.js';
import { getRates } from './rates.js';
import { orgsOf, orgList, pathOf } from './orgs.js';
import { sharesFor, viewShareById, specOf, readViewRows, writeViewRows,
         editViewCell, addViewRow, killViewRow, moveViewRow } from './viewshare.js';
import { listFiles, putFile, getFile, delFile, usedBytes, filesOfPlanner, fileNames,
         FILE_LIMITS } from './files.js';
import { publicKey as pushKey, addSub, dropSub, subCount, setQueue, dueFor } from './push.js';
import { squeeze, tools as squeezeTools, SQ_MAX } from './squeeze.js';
import { probe, telnet, telnetStream, okHost, okPort,
         manyPorts, parsePorts, MAX_PORTS } from './ping.js';
import { newsFor as releaseNews } from './news.js';
import { multipart } from './multipart.js';

/* ---------- کارتابل‌ها ----------
   سه کارتابل داریم و هر سه از همین کد استفاده می‌کنند: سیامک روی
   /siamak، سینا روی /sina و رضا روی /reza. هر کدام رمز، نشست و دادهٔ
   کاملاً جداگانه دارد — ورود به یکی به آن یکی دسترسی نمی‌دهد — ولی
   پشتیبان شبانهٔ هر سه به همان یک ربات تلگرام می‌رود.

   کلیدهای کارتابل IT عمداً همان‌های قبلی ماندند («state»، «db»،
   «kartablPassHash»)، وگرنه دادهٔ زنده‌اش باید جابه‌جا می‌شد. */
export const PANELS = {
  it: {
    id: 'siamak', slug: 'siamak', user: 'siamak', name: 'سیامک', kind: 'it', api: 'kartabl',
    tpl: { title: 'کارتابل ماهانه سیامک', name: 'سیامک', api: '/api/kartabl',
           icon: '/icon-siamak.2.png', store: 'it-manager-planner-v1', idb: 'planner-fs-db',
           dbcache: 'it-manager-db-cache-v19', filejson: 'کارتابل-IT-داده.json',
           filexlsx: 'کارتابل-IT-دیتابیس.xlsx' },
    title: 'کارتابل ماهانه سیامک', page: '/siamak/', cookie: 'kartabl_s',
    keys: { state: 'state', db: 'db', pass: 'kartablPassHash', gen: 'kartablPassGen', last: 'kartablLastBackup',
            reset: 'kartablPassReset' },
    folder: 'It',
    files: { json: 'کارتابل-IT-داده.json', xlsx: 'کارتابل-IT-دیتابیس.xlsx', html: 'کارتابل مدیر IT.html' },
    icon: 'icon-siamak.2.png',
    zip: stamp => `کارتابل-IT-پشتیبان-${stamp}.zip`,
    workbook: buildKartablWorkbook,
    counts: (st, db) => ({
      سرور: (db.vm || []).length, شرکت: Object.keys(db.companies || {}).length,
      'خط MVPN': (db.lines || []).length
    })
  },
  sina: {
    id: 'sina', slug: 'sina', user: 'sina', name: 'سینا', kind: 'fin', api: 'sina',
    tpl: { title: 'کارتابل ماهانه سینا', name: 'سینا', api: '/api/sina',
           icon: '/icon-sina.2.png', store: 'finance-planner-v1', idb: 'finance-fs-db',
           dbcache: 'finance-db-cache-v1', filejson: 'کارتابل-مالی-داده.json',
           filexlsx: 'کارتابل-مالی-دیتابیس.xlsx' },
    title: 'کارتابل ماهانه سینا', page: '/sina/', cookie: 'sina_s',
    keys: { state: 'sina:state', db: 'sina:db', pass: 'sinaPassHash', gen: 'sinaPassGen', last: 'sinaLastBackup',
            reset: 'sinaPassReset' },
    folder: 'Mali',
    files: { json: 'کارتابل-مالی-داده.json', xlsx: 'کارتابل-مالی-دیتابیس.xlsx', html: 'کارتابل مدیر مالی.html' },
    icon: 'icon-sina.2.png',
    zip: stamp => `کارتابل-مالی-پشتیبان-${stamp}.zip`,
    workbook: buildSinaWorkbook,
    counts: (st, db) => ({
      'طرف‌حساب': (db.parties || []).length, فاکتور: (db.invoices || []).length,
      'حساب بانکی': (db.bank || []).length
    })
  },
  reza: {
    id: 'reza', slug: 'reza', user: 'reza', name: 'رضا', kind: 'fin', api: 'reza',
    tpl: { title: 'کارتابل ماهانه رضا', name: 'رضا', api: '/api/reza',
           icon: '/icon-reza.2.png', store: 'reza-planner-v1', idb: 'reza-fs-db',
           dbcache: 'reza-db-cache-v1', filejson: 'کارتابل-رضا-داده.json',
           filexlsx: 'کارتابل-رضا-دیتابیس.xlsx' },
    title: 'کارتابل ماهانه رضا', page: '/reza/', cookie: 'reza_s',
    keys: { state: 'reza:state', db: 'reza:db', pass: 'rezaPassHash', gen: 'rezaPassGen', last: 'rezaLastBackup',
            reset: 'rezaPassReset' },
    folder: 'Reza',
    files: { json: 'کارتابل-رضا-داده.json', xlsx: 'کارتابل-رضا-دیتابیس.xlsx', html: 'کارتابل ماهانه رضا.html' },
    icon: 'icon-reza.2.png',
    zip: stamp => `کارتابل-رضا-پشتیبان-${stamp}.zip`,
    /* ساختارش همان کارتابل مالی است، پس همان سازندهٔ برگه‌ها */
    workbook: buildSinaWorkbook,
    counts: (st, db) => ({
      'طرف‌حساب': (db.parties || []).length, فاکتور: (db.invoices || []).length,
      'حساب بانکی': (db.bank || []).length
    })
  }
};

/* ---------- کارتابل‌ها از روی دیتابیس ----------
   سه کارتابلِ اول داخل همین فایل نوشته شده‌اند (بالا) و همان‌ها پیش‌فرض
   می‌مانند: اگر جدولِ planners نباشد یا خوانده نشود، سایت سرِ پا می‌ماند.
   هرچه در جدول باشد روی آن‌ها می‌نشیند و کارتابل‌های تازه هم از همان‌جا
   می‌آیند. */

const WORKBOOKS = { it: buildKartablWorkbook, fin: buildSinaWorkbook, gen: buildGeneralWorkbook };
/* «عمومی» فایل جدایی ندارد: همان قالبِ IT است که تکه‌های مخصوصِ IT
   از آن برداشته می‌شود. یک فایل کمتر یعنی یک فایل کمتر برای عقب‌ماندن. */
const TEMPLATES = { it: 'it', fin: 'fin', gen: 'it' };

/* بخش‌هایی که می‌شود برای هر کاربر باز یا بسته گذاشت.
   «همگام‌سازی» عمداً این‌جا نیست: بدونش کارتابل اصلاً کار نمی‌کند. */
/* «xlsx» خواندنِ یک‌بارهٔ فایل اکسل است و «folder» آینهٔ همیشگی روی
   سیستم. دوتا چیزِ جدا: اولی فایل را می‌خواند و رها می‌کند، دومی به
   یک پوشه بند است. ادمین هر کدام را جدا می‌دهد و پس می‌گیرد. */
export const FEATURES = ['pass', 'ai', 'aikey', 'backup', 'folder', 'xlsx', 'vault', 'files', 'export', 'charts'];

/* بخش‌های خودِ کارتابل که می‌شود برای هر کاربر برداشت. داشبورد،
   چک‌لیست، برنامهٔ روزانه، راهنما و تنظیمات این‌جا نیستند: ستون‌فقراتِ
   کارتابل‌اند. «دیتای شخصی» و «دستیار» هم قبلاً بالا آمده‌اند. */
export const VIEWS = {
  it: [
    { id: 'servers',   label: 'سرورها و بکاپ' },
    { id: 'companies', label: 'شرکت‌ها' },
    { id: 'mvpn',      label: 'سرویس MVPN' },
    { id: 'systems',   label: 'سیستم‌ها' },
    { id: 'datetools', label: 'تبدیل' },
    { id: 'report',    label: 'گزارش‌ساز' },
    /* گزارشِ Veeam از اسکریپتی روی شبکهٔ شرکت می‌آید، نه از خودِ
       کارتابل: سرورِ ما به شبکهٔ داخلی دسترسی ندارد. بخشش این‌جاست تا
       ادمین بتواند بدهد یا پس بگیرد، مثل بقیهٔ بخش‌ها. */
    { id: 'veeam',     label: 'VeeamBackup' },
    { id: 'restore',   label: 'تست ری‌استور' },
    { id: 'ping',      label: 'پینگ دستگاه‌ها' },
    { id: 'portcheck', label: 'پورت‌چکر' },
    { id: 'health',    label: 'گزارش سلامت ماهانه' },
    { id: 'runbook',   label: 'رانبوک‌ها' },
    { id: 'snip',      label: 'اسکریپت‌خانه' },
    { id: 'zip',       label: 'فشرده‌ساز فایل' },
    { id: 'iban',      label: 'شبا و بانک' },
    { id: 'rates',     label: 'قیمت بازار' },
    { id: 'study',     label: 'برنامهٔ درسی' },
    { id: 'vpn',       label: 'وی‌پی‌ان‌های سازمان' },
    /* شش بخشِ زیر تا دیروز فقط در فهرستِ «extras»ِ شغل‌ها وعده داده
       شده بودند و صفحهٔ فروش هم اجازه می‌داد سفارش داده شوند، ولی
       هیچ‌کدام بخشی نداشتند — یعنی خریدار می‌توانست یکی را بخرد و
       هیچ نگیرد. حالا ساخته شده‌اند و مثلِ بقیه با تیکِ ادمین داده
       یا پس گرفته می‌شوند. */
    { id: 'contracts', label: 'قراردادها' },
    { id: 'vendors',   label: 'تأمین‌کننده‌ها' },
    { id: 'assets',    label: 'دارایی‌ها و امانت' },
    { id: 'meetings',  label: 'جلسات و صورت‌جلسه' },
    { id: 'training',  label: 'آموزش' },
    { id: 'feedback',  label: 'بازخوردها' }
  ],
  fin: [
    { id: 'invoices',        label: 'سررسید اسناد دریافتنی' },
    { id: 'payables',        label: 'بدهی‌ها و پرداخت‌ها' },
    { id: 'payablenotes',    label: 'اسناد پرداختنی' },
    { id: 'receivablenotes', label: 'اسناد دریافتنی' },
    { id: 'expenses',        label: 'منابع و مصارف' },
    { id: 'bank',            label: 'حساب‌های بانکی' },
    { id: 'budget',          label: 'بودجه‌بندی ماهانه' },
    { id: 'parties',         label: 'طرف‌حساب‌ها' },
    { id: 'datetools',       label: 'تبدیل' },
    { id: 'report',          label: 'گزارش‌ساز' },
    { id: 'restore',         label: 'تست ری‌استور' },
    { id: 'ping',            label: 'پینگ دستگاه‌ها' },
    { id: 'portcheck',       label: 'پورت‌چکر' },
    { id: 'zip',             label: 'فشرده‌ساز فایل' },
    { id: 'iban',            label: 'شبا و بانک' },
    { id: 'rates',           label: 'قیمت بازار' },
    { id: 'study',           label: 'برنامهٔ درسی' },
    { id: 'contracts',       label: 'قراردادها' },
    { id: 'vendors',         label: 'تأمین‌کننده‌ها' },
    { id: 'assets',          label: 'دارایی‌ها و امانت' },
    { id: 'meetings',        label: 'جلسات و صورت‌جلسه' },
    { id: 'training',        label: 'آموزش' },
    { id: 'feedback',        label: 'بازخوردها' }
  ],
  /* «عمومی» از همان قالبِ IT ساخته می‌شود، پس همان بخش‌ها را هم
     می‌تواند داشته باشد — مثلاً هلپ‌دسکی که به سرورها و MVPN کار دارد.
     فرقش این است که این‌جا پیش‌فرض بسته است و شغل تعیین می‌کند کدام
     پیشنهاد شود. */
  gen: null
};
VIEWS.gen = VIEWS.it;

const ALL_VIEWS = new Set(Object.values(VIEWS).flat().map(v => v.id));

/* نامِ معتبر: یا یکی از بخش‌های بالا، یا «view:» به‌علاوهٔ نامِ نمایی
   که می‌شناسیم. هر چیزِ دیگری دور ریخته می‌شود. */
export const isFeature = f => typeof f === 'string' &&
  (FEATURES.includes(f) || (f.startsWith('view:') && ALL_VIEWS.has(f.slice(5))));

/* کدام بخش‌های خودِ کارتابل برای این کاربر باز است.
   ترتیبِ حرف: اول تیکِ صریحِ ادمین، بعد پیشنهادِ شغل، و اگر هیچ‌کدام
   نبود همهٔ بخش‌های آن نوع — مگر «عمومی» که پیش‌فرضش بسته است. */
export function enabledViews(cfg, kind) {
  const all = (VIEWS[kind] || []).map(v => v.id);
  if (Array.isArray(cfg.views)) return cfg.views.filter(v => all.includes(v));
  const job = JOBS[cfg.job];
  if (kind === 'gen') return job ? (job.views || []).filter(v => all.includes(v)) : [];
  return all;
}

/* فهرستِ نهاییِ «بسته‌ها» که به صفحه می‌رسد: هم بخش‌های عمومی، هم
   نماهایی که باز نیستند. صفحه فقط همین یک فهرست را می‌فهمد. */
export function effectiveOff(cfg, kind) {
  const off = (Array.isArray(cfg.off) ? cfg.off : []).filter(isFeature);
  const on = new Set(enabledViews(cfg, kind));
  for (const v of (VIEWS[kind] || []))
    if (!on.has(v.id) && !off.includes('view:' + v.id)) off.push('view:' + v.id);
  return off;
}

/* هر مسیرِ API زیرِ کدام بخش است. پنهان‌کردنِ دکمه کافی نیست؛ کسی که
   درخواست را دستی بفرستد باید همین‌جا جواب رد بگیرد. */
const FEATURE_ROUTES = [
  [/^\/password$/, 'pass'],
  /* تنظیمِ موتور جدا از خودِ دستیار است: می‌شود دستیار باز باشد ولی
     کاربر نتواند کلیدِ هوش مصنوعی را دست بزند. ترتیب مهم است — اگر
     «aikey» باز باشد، همین مسیر با قاعدهٔ بعدی سنجیده می‌شود. */
  [/^\/ai\/settings$/, 'aikey'],
  [/^\/ai(\/|$)/, 'ai'],
  [/^\/backup(\/|$)/, 'backup'],
  [/^\/(vault|escrow)(\/|$)/, 'vault'],
  [/^\/escrow-pub$/, 'vault'],
  /* فقط خودِ «/veeam». «/veeam/push» عمداً بیرون می‌ماند: آن یکی پیش
     از نشست است و با کلیدِ خودش می‌آید، نه از مرورگرِ این کاربر. */
  [/^\/veeam$/, 'view:veeam'],
  [/^\/squeeze(\/|$)/, 'view:zip']
];

/* نشانهٔ کلیدِ عمومیِ اضطراری: تکهٔ آخرِ modulus. نه رمز است نه
   امضا — فقط برای اینکه بفهمیم کلید همان کلیدِ قبلی است یا عوض شده. */
export const pubFingerprint = pub =>
  pub && typeof pub.n === 'string' ? pub.n.slice(-24) : '';

export function featureOff(panel, p) {
  if (!panel.off || !panel.off.length) return null;
  for (const [re, f] of FEATURE_ROUTES)
    if (re.test(p) && panel.off.includes(f)) return f;
  return null;
}
const COUNTS = {
  it: (st, db) => ({ سرور: (db.vm || []).length, شرکت: Object.keys(db.companies || {}).length,
                     'خط MVPN': (db.lines || []).length }),
  fin: (st, db) => ({ 'طرف‌حساب': (db.parties || []).length, فاکتور: (db.invoices || []).length,
                      'حساب بانکی': (db.bank || []).length }),
  gen: (st) => ({ وظیفه: (st.tasks || []).length, 'روز برنامه': (st.days || []).length })
};

export function panelFromRow(row) {
  let c;
  try { c = JSON.parse(row.cfg); } catch (e) { return null; }
  /* نوعِ ناشناخته به «عمومی» می‌افتد، نه اینکه صفحه بالا نیاید. */
  const kind = TEMPLATES[row.kind] ? row.kind : 'gen';
  /* مهلت: از این تاریخ به بعد کارتابل خودش بسته می‌شود. صفر یعنی بی‌مهلت. */
  const until = Number(c.until) || 0;
  const expired = until > 0 && Date.now() > until;
  return {
    id: row.slug, slug: row.slug, name: row.name, kind,
    /* نامِ کاربری برای صفحهٔ ورودِ مشترک. پیش‌فرضش همان آدرسِ کارتابل
       است، ولی ادمین می‌تواند چیزِ دیگری بگذارد. */
    user: String(c.user || row.slug).toLowerCase(),
    title: c.title, page: '/' + row.slug + '/', api: c.api || row.slug,
    cookie: c.cookie, icon: (c.icon || '').replace(/^\//, ''),
    tpl: { title: c.title, name: row.name, api: '/api/' + (c.api || row.slug),
           icon: c.icon, store: c.store, idb: c.idb, dbcache: c.dbcache,
           filejson: c.filejson, filexlsx: c.filexlsx },
    keys: c.keys,
    /* غیرفعال یعنی همه‌چیزش سرِ جایش هست ولی در باز نمی‌شود و
       پشتیبانی هم برایش نمی‌رود. برگرداندنش یک کلیک است. */
    /* دو جور بسته بودن: یکی را ادمین با دست زده، آن یکی خودش سر رسیده.
       هر دو یک نتیجه دارند، ولی پیامشان به کاربر فرق می‌کند. */
    disabled: !!c.disabled || expired,
    manualOff: !!c.disabled,
    until, expired,
    /* بخش‌هایی که ادمین برای این کاربر بسته است. فقط اسمِ بخش‌های
       شناخته‌شده رد می‌شود تا یک مقدارِ عجیب چیزی را باز نکند. */
    off: effectiveOff(c, kind),
    job: c.job || '',
    /* خلاصهٔ صبحگاهی: {chat, off}. نبودنش یعنی روشن و بی‌شناسهٔ
       جداگانه — یعنی به همان ربات‌های سایت می‌رود. */
    digest: (c.digest && typeof c.digest === 'object') ? c.digest : null,
    vault: Array.isArray(c.vault) ? c.vault : null,
    folder: c.folder,
    /* کارتابل‌هایی که از پنل ساخته می‌شوند «filehtml» ندارند و تا
       حالا صفحه‌شان با نامِ «undefined» و بدونِ پسوند داخلِ زیپ
       می‌رفت — یعنی فایلی که با دوبار کلیک باز نمی‌شد. نامِ خودِ
       کارتابل جایش را می‌گیرد. */
    files: { json: c.filejson, xlsx: c.filexlsx,
             html: c.filehtml || ((c.title || row.name || row.slug) + '.html') },
    zip: stamp => `${c.zip}${stamp}.zip`,
    workbook: WORKBOOKS[kind],
    counts: COUNTS[kind]
  };
}

/* فهرستِ کامل: پیش‌فرض‌های داخل کد + هرچه در جدول هست */
export async function allPanels(env) {
  const out = new Map();
  for (const p of Object.values(PANELS)) out.set(p.slug, p);
  try {
    const rows = await all(env, 'SELECT slug, name, kind, cfg FROM planners ORDER BY created, slug');
    for (const r of rows) {
      const p = panelFromRow(r);
      if (p) out.set(p.slug, p);
    }
  } catch (e) { /* جدول نبود — همان سه تای داخل کد */ }
  return [...out.values()];
}

/* ---------- تلاشِ ناموفقِ ورود ----------
   رمزِ اشتباه تا امروز بی‌صدا رد می‌شد: فقط سقفِ تعدادِ تلاش جلویش را
   می‌گرفت و هیچ‌کس خبردار نمی‌شد. حالا شمرده می‌شود و در زنگولهٔ خبرها
   می‌آید — هم برای صاحبِ کارتابل، هم برای ادمین.

   خودِ رمزِ تایپ‌شده جایی نوشته نمی‌شود؛ فقط شمار، زمان، و نشانیِ
   اینترنتی. نگه‌داشتنِ رمزِ غلط هم بی‌فایده است هم خطرناک: آدم‌ها
   رمزِ *درستِ* جای دیگرشان را اشتباهی این‌جا می‌زنند. */
/* «سی ثانیه صبر کنید» را با رقمِ فارسی و با عددِ واقعی می‌گوییم، نه
   «چند دقیقه»: کسی که نمی‌داند چند، دو دقیقه بعد دوباره می‌زند و
   دوباره می‌بندد. */
export const waitMsg = sec => 'تلاش زیاد بود. ' +
  String(Math.max(1, Number(sec) || 30)).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) +
  ' ثانیه صبر کنید.';

export async function noteBadPass(env, slug, ip) {
  const k = 'badpass:' + String(slug || '');
  const cur = (await getSetting(env, k, null)) || {};
  const next = { n: (Number(cur.n) || 0) + 1, at: Date.now(),
                 ip: String(ip || '').slice(0, 45) };
  await setSetting(env, k, next);
  return next;
}
export const badPassOf = (env, slug) => getSetting(env, 'badpass:' + String(slug || ''), null);

export async function panelBySlug(env, slug) {
  return (await allPanels(env)).find(p => p.slug === slug) || null;
}

/* ورودِ مشترک با نام کاربری: یک صفحهٔ ورود برای همه، و هر کس به
   کارتابلِ خودش می‌رسد. */
export async function panelByUser(env, user) {
  const u = String(user || '').trim().toLowerCase();
  if (!u) return null;
  return (await allPanels(env)).find(p => (p.user || p.slug) === u) || null;
}

export async function panelByApi(env, api) {
  return (await allPanels(env)).find(p => (p.api || p.id) === api) || null;
}

/* ---------- ساختنِ صفحهٔ کارتابل از قالب ----------
   قالب یک فایل ثابت است و جاهای خالی‌اش با مشخصاتِ همین کارتابل پر
   می‌شود. اسم و عنوان را آدمِ ادمین وارد می‌کند، پس پیش از نشستن در
   HTML فرار داده می‌شوند. */
const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* فهرستِ بخش‌های دیتای شخصی، به شکلی که داخلِ <script> بنشیند.
   فقط نوع‌های شناخته‌شده رد می‌شوند تا صفحه با یک مقدارِ عجیب نشکند. */
const VAULT_TYPES = ['creds', 'inst', 'contacts', 'table', 'exp'];
const VAULT_FALLBACK = [{ id: 'creds', type: 'creds', title: 'شرکت‌های من' },
                        { id: 'inst', type: 'inst', title: 'اقساط' }];

export function vaultSeed(list) {
  const clean = (Array.isArray(list) ? list : [])
    .filter(s => s && typeof s.id === 'string' && VAULT_TYPES.includes(s.type))
    .map(s => ({ id: s.id, type: s.type, title: String(s.title || s.id),
                 ...(Array.isArray(s.cols) ? { cols: s.cols.map(String) } : {}) }));
  return JSON.stringify(clean.length ? clean : VAULT_FALLBACK).replace(/</g, '\\u003c');
}

/* ---------- تکه‌های مشترکِ دو قالب ----------
   کارتابلِ فنی و مالی حدودِ یک‌سومِ متنشان مو‌به‌مو یکی است — از صندوقِ
   رمزدار تا دستیار و شیوه‌نامهٔ مشترک. دو نسخه یعنی هر اصلاح باید دو
   بار انجام شود، و همین چند بار پیش آمده که یکی‌شان جا مانده.

   حالا آن تکه‌ها یک فایل‌اند و همین‌جا، سمتِ سرور، سرِ جایشان می‌نشینند.
   خروجی دقیقاً همان HTMLِ قبلی است — صفحه چیزی از بیرون بار نمی‌کند و
   پشتیبانِ آفلاین هم مثلِ قبل کامل باز می‌شود.

   تکه‌ای که پیدا نشود صفحه را نصفه‌نیمه نمی‌کند: null برمی‌گردد و
   صدازننده می‌فهمد که قالب نیامده. */
const PART_RE = /\{\{PART:([a-z0-9_-]{1,32})\}\}/g;

/* قالبِ سرِهم‌شده تا استقرارِ بعدی عوض نمی‌شود، پس همان‌جا در ایزوله
   می‌ماند و هر استقرار ایزولهٔ تازه می‌آورد. بدونِ این، چون صفحهٔ کارتابل
   no-store است و واقعاً هر بار از نو ساخته می‌شود، هر بار باز کردنش
   نوزده فایل را دوباره می‌خواند — پیش از تکه‌ها یکی بود. با این، بعد از
   اولین درخواستِ هر ایزوله هیچ‌کدام. */
/* خواندنِ یک فایلِ ایستا از دلِ ورکر.
   این‌جا عمداً *درخواستِ اصلی را پاس نمی‌دهیم*. با
   `new Request(url, req)` بدنهٔ درخواست هم کپی می‌شود، و بدنه یک
   جریان است که فقط یک بار خوانده می‌شود. روی یک GET بی‌بدنه به چشم
   نمی‌آمد، ولی دکمهٔ «پشتیبان الان» POST می‌فرستد و بدنه‌اش پیش از
   مسیریابی خوانده شده: اولین کپی هم شکست می‌خورد و بقیه هم، با
   «This ReadableStream is disturbed». نتیجه‌اش پشتیبانی بود که همهٔ
   کارتابل‌هایش بی‌صفحهٔ HTML می‌رفت.
   فایلِ ایستا هیچ‌کدام از سربرگ‌های تماس‌گیرنده را لازم ندارد؛ فقط
   نشانی‌اش را. */
export const assetReq = (req, path) => new Request(new URL(path, req.url));

/* قالب‌های داخلِ باندل را ورکر هنگامِ بالا آمدن این‌جا ثبت می‌کند
   (src/index.js). عمداً این‌جا import نمی‌شوند: import کردنِ .tpl فقط
   از راهِ باندلر ممکن است و آن‌وقت این فایل با نودِ خالی بالا نمی‌آمد —
   یعنی هر آزمونی که چیزی از همین‌جا می‌خواهد می‌شکست.
   ثبت‌نشده یعنی خالی، و خالی یعنی همان راهِ قبلی از ASSETS. */
let PARTS = new Map(), PAGES = new Map();
export function useBundledTemplates(parts, pages) {
  if (parts) PARTS = parts;
  if (pages) PAGES = pages;
}

const TPL_CACHE = new Map();

export async function withParts(env, req, html) {
  const names = [...new Set([...html.matchAll(PART_RE)].map(m => m[1]))];
  if (!names.length) return html;
  /* پاره‌ای که داخلِ باندل هست هیچ زیرْدرخواستی خرج نمی‌کند؛ بقیه
     مثلِ قبل از ASSETS خوانده می‌شوند. */
  const got = await Promise.all(names.map(async n => {
    const bundled = PARTS.get(n);
    if (bundled != null) return [n, bundled];
    const r = await env.ASSETS.fetch(assetReq(req, '/_t/p/' + n + '.tpl'));
    return [n, r.ok ? await r.text() : null];
  }));
  const map = new Map(got);
  if (got.some(([, v]) => v === null)) return null;
  return html.replace(PART_RE, (m, n) => map.get(n));
}

/* ---------- برنامهٔ اندروید ----------
   کارتابل روی گوشی همان صفحهٔ وب است، ولی با این فایل اندروید اجازه
   می‌دهد «نصب» شود: نشانه‌اش روی صفحهٔ خانه می‌نشیند، بی‌نوارِ آدرس و
   بی‌تبِ مرورگر باز می‌شود، و اسمِ زیرِ نشانه SLTech است.

   برای هر کارتابل جداگانه ساخته می‌شود چون «scope» و «start_url» باید
   همان مسیرِ خودش باشد (/siamak/)؛ یک فایلِ ثابت روی ریشه، کارتابلِ
   دیگری را باز می‌کرد.

   نشانه سه‌تاست و عمدی: ۱۹۲ و ۵۱۲ برای خودِ اندروید، و یکی maskable
   که زمینهٔ سرمه‌ای دارد — گوشی‌هایی که نشانه را گرد یا شش‌ضلعی
   می‌بُرند، لبهٔ لوگو را نمی‌خورند. */
/* مانیفستِ خودِ برنامه (نه یک کارتابلِ مشخص).
   پوستهٔ اندروید (TWA) از روی یک مانیفست ساخته می‌شود، و تا امروز آن
   مانیفست «/siamak/app.webmanifest» بود: scope‌اش «/siamak/» و
   start_url‌اش هم همان. ولی برنامه از «/login» باز می‌شود — یعنی
   بیرونِ scope. اندروید در آن حالت برنامه را «بیرونِ محدوده» می‌بیند و
   نوارِ آدرس را بالای صفحه می‌گذارد؛ یعنی برای هر کسی جز صاحبِ همان
   یک کارتابل، برنامه شبیهِ مرورگر می‌شد.

   این مانیفست به هیچ کارتابلی بند نیست: از ورود شروع می‌شود و
   محدوده‌اش کلِ دامنه است، پس هر کاربری بعد از ورود داخلِ برنامه
   می‌ماند. */
/* ---------- تصویرهای پنجرهٔ نصب ----------
   بی اینها کروم موقعِ نصب فقط یک نوارِ یک‌خطی نشان می‌دهد؛ با اینها
   کارتی با پیش‌نمایش و نام و توضیح. یعنی کسی که تا دمِ نصب آمده،
   می‌بیند چه چیزی را دارد نصب می‌کند.

   «narrow» برای گوشی لازم است و «wide» برای دسکتاپ: اگر فقط wide
   بدهی، روی گوشی همان نوارِ ساده می‌ماند — و گوشی همان جایی است که
   نصب اتفاق می‌افتد. */
const SHOTS = [
  { src: '/shots/phone.jpg', sizes: '780x1688', type: 'image/jpeg',
    form_factor: 'narrow', label: 'چک‌لیست ماهانه روی گوشی' },
  { src: '/shots/dashboard.jpg', sizes: '1680x880', type: 'image/jpeg',
    form_factor: 'wide', label: 'داشبورد ماهانه' },
  { src: '/shots/checklist.jpg', sizes: '1680x880', type: 'image/jpeg',
    form_factor: 'wide', label: 'چک‌لیست وظایف ماهانه' },
  { src: '/shots/daily.jpg', sizes: '1680x880', type: 'image/jpeg',
    form_factor: 'wide', label: 'برنامهٔ روزانهٔ ماه' }
];

/* کارتابل در یک پنجره باز می‌شود، نه چندتا: زدنِ نشانه وقتی برنامه از
   قبل باز است باید همان را جلو بیاورد. بی این، اندروید پنجرهٔ تازه
   می‌سازد و دو نسخه از یک کارتابل هم‌زمان باز می‌ماند — که با همگام‌سازیِ
   تک‌نشستی یعنی یکی‌شان بی‌کار می‌شود. */
const LAUNCH = { client_mode: 'navigate-existing' };

export function siteManifest() {
  const icons = [
    { src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-sl.4.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/app-icon-mask.2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ];
  return {
    id: '/',
    name: 'SLTech',
    short_name: 'SLTech',
    description: 'کارتابل ماهانه',
    lang: 'fa', dir: 'rtl',
    start_url: '/login', scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'any',
    background_color: '#EEF2F6',
    theme_color: '#EEF2F6',
    categories: ['productivity', 'business'],
    /* میان‌بُرها: فشارِ طولانی روی نشانهٔ برنامه. کارتابل‌ها از اول
       داشتند، پنل نه — و پنل همان جایی است که آدم مدام سه‌چهار جای
       مشخص را باز می‌کند. */
    shortcuts: [
      { name: 'کارتابل‌ها', short_name: 'کارتابل‌ها', url: '/login#list',
        icons: [{ src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png' }] },
      { name: 'گزارش', short_name: 'گزارش', url: '/login#report',
        icons: [{ src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png' }] },
      { name: 'تنظیمات سایت', short_name: 'تنظیمات', url: '/login#site',
        icons: [{ src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png' }] }
    ],
    launch_handler: LAUNCH,
    screenshots: SHOTS,
    icons
  };
}

export function appManifest(panel) {
  const base = panel.page || ('/' + panel.id + '/');
  const icons = [
    { src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-sl.4.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/app-icon-mask.2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ];
  const cut = (name, short, view) => ({
    name, short_name: short, url: base + '#' + view,
    icons: [{ src: '/app-icon-192.2.png', sizes: '192x192', type: 'image/png' }]
  });
  return {
    id: base,
    name: 'SLTech',
    short_name: 'SLTech',
    description: panel.title || 'کارتابل ماهانه',
    lang: 'fa', dir: 'rtl',
    start_url: base, scope: base,
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'any',
    background_color: '#EEF2F6',
    theme_color: '#EEF2F6',
    categories: ['productivity', 'business'],
    launch_handler: LAUNCH,
    screenshots: SHOTS,
    icons,
    /* نگه داشتنِ نشانه روی صفحهٔ خانه، فهرستِ کوتاه می‌آورد */
    shortcuts: [cut('برنامهٔ روزانه', 'روزانه', 'daily'),
                cut('چک‌لیست ماهانه', 'چک‌لیست', 'checklist'),
                cut('داشبورد', 'داشبورد', 'dashboard')]
  };
}

/* ---------- کارتابلِ نمایشی ----------
   کسی که می‌خواهد ببیند این کارتابل چیست، تا امروز باید می‌پرسید یا
   می‌خرید. حالا یک کارتابل می‌تواند «نمایشی» باشد: بی‌رمز باز می‌شود،
   هرچه داخلش نوشته شود روی سرور نمی‌نشیند (فقط در همان مرورگر
   می‌ماند) و دفعهٔ بعد همان دادهٔ نمونه سرِ جایش است.

   نمایشی بودن یا از cfg می‌آید یا از خودِ نامِ کارتابل: هر کارتابلی
   که آدرسش «demo» باشد، نمایشی است. این‌طور ساختنش در پنلِ ادمین یک
   کارِ معمولی است، نه یک تنظیمِ پنهان. */
export const isDemo = panel =>
  !!(panel && (panel.demo === true || panel.slug === 'demo' || panel.id === 'demo'));

/* ==================== بیرون بردنِ CSS از خودِ صفحه ====================
   صفحهٔ کارتابل ۷۷۴ کیلوبایت است و ۱۷۹ کیلوبایتش CSS است که داخلِ خودِ
   HTML نشسته. با ETag، بازدیدِ دومِ همان نسخه ۳۰۴ می‌گیرد و تقریباً
   مجانی است — ولی هر استقرار همه‌اش را باطل می‌کند، و روی موبایل
   یعنی هر بار از نو.

   این CSS هیچ جایگاهِ سروری ندارد (نه {{SLUG}} نه چیزِ دیگر) و برای
   همهٔ کارتابل‌های یک نوع عینِ هم است. پس یک بار ساخته می‌شود، نامش
   از روی محتوایش می‌آید و یک سال در مرورگر می‌ماند؛ استقرارِ بعدی
   اگر CSS را دست نزده باشد، همان فایل را دوباره نمی‌فرستد.

   «<style» داخلِ رشته‌های جاوااسکریپت هم هست (سندِ چاپ خودش یکی
   می‌سازد). آن‌ها نباید برداشته شوند، پس اول ناحیه‌های <script> در
   می‌آیند و هر بلوکی که داخلشان باشد دست‌نخورده می‌ماند. */
export const CSS_BLOBS = new Map();
export const JS_BLOBS = new Map();

async function sha8(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].slice(0, 5)
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

/* قاعده‌ای که خودش جلوی خطا را می‌گیرد: هر بلوکی که هنوز جایگاهِ
   سروری دارد ({{...}}) سرِ جای خودش می‌ماند، چون متنش برای هر کارتابل
   فرق می‌کند. بقیه بیرون می‌روند. یعنی اگر فردا کسی جایگاهِ تازه‌ای
   داخلِ بدنهٔ اصلی بگذارد، آن بدنه خودبه‌خود دوباره درون‌خطی می‌شود و
   چیزی خراب نمی‌شود — فقط صفحه بزرگ‌تر. */
const hasPlaceholder = t => /\{\{[A-Z][A-Z0-9_]*\}\}/.test(t);

/* توضیح‌های CSS برای کسی است که کد را می‌خواند؛ مرورگر فقط
   دانلودشان می‌کند. شیوه‌نامهٔ کارتابل ۲۹۳ کیلوبایت بود و یک چهارمش
   همین توضیح‌ها. از خودِ پرونده‌ها برداشته نمی‌شوند — فقط از آن چیزی
   که به مرورگر می‌رود.

   رشته‌ها دست‌نخورده می‌مانند: «content:"/*"» توضیح نیست. */
export function dropCssComments(css) {
  let out = '', i = 0;
  const n = css.length;
  while (i < n) {
    const c = css[i];
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && css[j] !== c) { if (css[j] === '\\') j++; j++; }
      out += css.slice(i, Math.min(j + 1, n));
      i = j + 1;
      continue;
    }
    if (c === '/' && css[i + 1] === '*') {
      const e = css.indexOf('*/', i + 2);
      i = e < 0 ? n : e + 2;
      continue;
    }
    out += c;
    i++;
  }
  /* و سطرهای خالی‌ای که جای توضیح‌ها مانده */
  return out.replace(/[ \t]*\n(?:[ \t]*\n)+/g, '\n');
}

async function lift(html, kind, tag, ext, store, makeRef) {
  /* «<style» و «<script» داخلِ رشته‌های جاوااسکریپت هم هست (سندِ چاپ
     خودش یکی می‌سازد). آن‌ها نباید برداشته شوند، پس ناحیه‌های اسکریپت
     در می‌آیند و بلوک‌های داخلشان کنار گذاشته می‌شوند. */
  const skip = [];
  if (tag === 'style')
    for (const m of html.matchAll(/<script[\s\S]*?<\/script>/g))
      skip.push([m.index, m.index + m[0].length]);

  const re = new RegExp('<' + tag + '(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'g');
  const picked = [];
  for (const m of html.matchAll(re)) {
    if (skip.some(([a, b]) => m.index >= a && m.index < b)) continue;
    if (hasPlaceholder(m[0])) continue;
    /* «<script type="application/ld+json">» اسکریپت نیست، داده است:
       مرورگر اجرایش نمی‌کند و گوگل از داخلِ همان صفحه می‌خواندش. اگر
       مثلِ بقیه بیرون کشیده شود، سر از یک فایلِ .js درمی‌آورد و از
       صفحه غیب می‌شود — یعنی دادهٔ ساختاریافته بی‌صدا ناپدید.
       هر type‌ای که جاوااسکریپت نباشد همین حکم را دارد. */
    if (tag === 'script') {
      /* فقط خودِ تگِ باز، نه بدنه. اولین نسخه روی کلِ متن می‌گشت و
         چون در هفتصد کیلوبایت جاوااسکریپتِ کارتابل جایی «type="text"»
         نوشته شده بود، هر اسکریپتی «نوعِ ناشناخته» به حساب می‌آمد و
         هیچ‌کدام بیرون کشیده نمی‌شدند: صفحه از ۶۰ کیلوبایت به ۷۴۱
         پرید. سرِ هر چیزی که روی HTML الگو می‌گذارد باید پرسید کجای
         متن را می‌خواند. */
      const open = m[0].slice(0, m[0].indexOf('>') + 1);
      const t = (open.match(/\btype="([^"]*)"/i) || ['', ''])[1].toLowerCase();
      if (t && t !== 'text/javascript' && t !== 'application/javascript') continue;
    }
    picked.push(m);
  }
  if (!picked.length) return html;

  /* بینِ دو تکه جاوااسکریپت یک «;» لازم است تا اگر تکهٔ اول بی‌نقطه‌ویرگول
     تمام شده باشد، به تکهٔ بعدی نچسبد. CSS چنین چیزی نمی‌خواهد. */
  let body = picked.map(m => m[1]).join(tag === 'style' ? '\n' : '\n;\n');
  if (tag === 'style') body = dropCssComments(body);
  const name = `k-${kind}-${await sha8(body)}.${ext}`;
  store.set(name, body);

  /* اولی جایش ارجاع می‌گیرد و بقیه برداشته می‌شوند. ترتیبِ خودِ متن
     نگه داشته شده، پس هم آبشارِ CSS و هم ترتیبِ اجرای اسکریپت همان
     است که بود. */
  let out = '', last = 0;
  picked.forEach((m, i) => {
    out += html.slice(last, m.index);
    if (i === 0) out += makeRef(name);
    last = m.index + m[0].length;
  });
  return out + html.slice(last);
}

/* ==================== CSPِ بی‌«unsafe-inline» برای اسکریپت ====================
   تا دیروز ناگزیر بود: کلِ جاوااسکریپتِ صفحه درون‌خطی بود و بی
   unsafe-inline هیچ‌چیز اجرا نمی‌شد. یعنی اگر جایی متنی از کاربر بی
   پالایش داخلِ صفحه می‌نشست، مرورگر هیچ محافظی نداشت — و این صفحه
   رمز و دیتای شخصی دارد.

   حالا که بدنه‌های بزرگ فایلِ جداگانه‌اند، فقط چند بلوکِ کوچک درون‌خطی
   مانده (تمِ پیش از رسم، و مقدارهای همین کارتابل). برای همان‌ها هشِ
   خودشان در هدر می‌آید: هر اسکریپتِ دیگری که کسی تزریق کند، چون هشش
   در فهرست نیست، اجرا نمی‌شود.

   هش — نه nonce — عمدی است: nonce هر بار عوض می‌شود و با ۳۰۴ جور
   درنمی‌آید (مرورگر بدنهٔ کهنه را با هدرِ تازه می‌گیرد و صفحه می‌شکند).
   هش از خودِ متن می‌آید، پس تا وقتی متن همان است، همان می‌ماند.

   style هنوز unsafe-inline دارد: صفت‌های style="..." در سرتاسرِ قالب
   هستند و برداشتنشان کارِ این دور نیست. خطرِ اصلی هم اسکریپت است. */
export async function scriptCsp(html) {
  const hashes = [];
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m[1]));
    hashes.push("'sha256-" + btoa(String.fromCharCode(...new Uint8Array(buf))) + "'");
  }
  return ["script-src 'self'", ...hashes, 'https://cdnjs.cloudflare.com'].join(' ');
}

/* ==================== بیرون بردنِ CSS و JS از خودِ صفحه ====================
   صفحهٔ کارتابل حدودِ ۷۷۰ کیلوبایت بود و فقط ۴۵ کیلوبایتش خودِ HTML؛
   بقیه CSS و جاوااسکریپتی بود که داخلِ همان صفحه نشسته بود. با ETag،
   بازدیدِ دومِ همان نسخه ۳۰۴ می‌گرفت و تقریباً مجانی بود — ولی هر
   استقرار همه‌اش را باطل می‌کرد، و روی موبایل یعنی هر بار از نو.

   حالا نامِ هر فایل از روی محتوایش ساخته می‌شود و یک سال در مرورگر
   می‌ماند. استقراری که CSS را دست نزده باشد، همان فایل را دوباره
   نمی‌فرستد؛ و استقراری که دست زده باشد، نامِ تازه می‌دهد و مرورگر
   خودش می‌فهمد. */
export async function liftAssets(html, kind) {
  html = await lift(html, kind, 'style', 'css', CSS_BLOBS,
    n => `<link rel="stylesheet" href="/_a/${n}">`);
  /* defer تا ترتیب حفظ شود و اجرا بعد از ساخته شدنِ صفحه باشد —
     همان‌جایی که اسکریپتِ درون‌خطیِ تهِ صفحه اجرا می‌شد. */
  html = await lift(html, kind, 'script', 'js', JS_BLOBS,
    n => `<script src="/_a/${n}" defer></script>`);
  return html;
}

/* ---------- پاره‌های هر بخش ----------
   کدِ یک بخش تا امروز برای همه فرستاده می‌شد، حتی برای کسی که آن
   بخش را نداشت. باندل یک سال کش می‌شود، پس هزینه‌اش یک‌باره است —
   ولی کاربری با دو بخش، کدِ بیست‌وچهار بخش را می‌گرفت.

   این نقشه عمداً دستی و محافظه‌کارانه است. فقط پاره‌هایی این‌جا
   آمده‌اند که:
     — نامشان با نامِ بخش یکی است (هیچ حدسی در کار نیست)، و
     — همهٔ صدا زدن‌هایشان از بیرون داخلِ try یا safe است.
   هر پارهٔ مشترک — مثلِ ledger که هفت دفتر از آن می‌خوانند —
   این‌جا نیست و برای همه می‌رود. نبودنِ یک پاره خطای زمانِ اجراست؛
   ماندنش فقط چند کیلوبایت. انتخاب روشن است.

   آزمونِ server/bundle.test.mjs چند ترکیب را باز می‌کند و می‌سنجد
   که هیچ خطای جاوااسکریپتی در نیاید. */
const VIEW_PARTS = {
  zip:       ['zipper', 'zippercss', 'zipperjs'],
  report:    ['report', 'reportjs'],
  health:    ['health', 'healthcss'],
  study:     ['study', 'studycss', 'studyview'],
  systems:   ['systems', 'systemscss'],
  veeam:     ['veeam', 'veeamcss', 'veeamjs'],
  ping:      ['ping', 'pingcss'],
  restore:   ['restore', 'restorecss'],
  portcheck: ['portcheck', 'portcheckcss'],
  snip:      ['snip', 'snipcss'],
  runbook:   ['runbook', 'runbookcss'],
  iban:      ['iban', 'ibancss', 'ibanjs'],
  rates:     ['rates', 'ratescss', 'ratesview']
};

/* همین برای دسترسی‌ها (نه بخش‌ها): کاربری که دسترسیِ خروجیِ اکسل
   را ندارد، کدِ خروجی‌گرفتن را هم دانلود نمی‌کند. فقط پاره‌هایی
   اینجا می‌آیند که تنها کارشان همان دسترسی است. */
const FEAT_PARTS = {
  export: ['tblxlsx', 'tblxlsxcss']
};

/* پاره‌هایی که برای این کارتابل لازم نیستند. */
export function deadParts(off) {
  const out = new Set();
  for (const f of off || []) {
    const name = String(f);
    const parts = name.startsWith('view:')
      ? VIEW_PARTS[name.slice(5)]
      : FEAT_PARTS[name];
    if (parts) parts.forEach(x => out.add(x));
  }
  return out;
}

export async function renderPanelPage(env, req, panel) {
  /* پسوندِ .tpl عمدی است: با .html تنظیمِ auto-trailing-slash آدرس را
     ریدایرکت می‌کرد و خواندنش از داخلِ ورکر ۳۰۷ می‌گرفت. */
  const file = '/_t/' + (TEMPLATES[panel.kind] || 'fin') + '.tpl';
  /* کش به ترکیبِ بخش‌های بسته هم کلید می‌خورد: دو کارتابل با دو
     ترکیبِ متفاوت، دو صفحهٔ متفاوت دارند. بی این، نسخهٔ یکی به
     دیگری می‌رسید — و آن یکی بخشی را می‌دید که ندارد، یا بدتر،
     نمی‌دید که دارد. */
  const dead = deadParts(panel.off || []);
  const key = file + (dead.size ? '|' + [...dead].sort().join(',') : '');
  let html = TPL_CACHE.get(key);
  if (html === undefined) {
    let raw = PAGES.get(file);
    if (raw == null) {
      const res = await env.ASSETS.fetch(assetReq(req, file));
      if (!res.ok) return null;
      raw = await res.text();
    }
    /* پارهٔ بخشِ بسته اصلاً خوانده نمی‌شود. */
    if (dead.size)
      raw = raw.replace(/\{\{PART:([a-z0-9_-]{1,32})\}\}/g,
                        (m, n) => (dead.has(n) ? '' : m));
    html = await withParts(env, req, raw);
    if (html === null) return null;
    html = await liftAssets(html, panel.kind || 'gen');
    TPL_CACHE.set(key, html);
  }
  /* <!--IT-->…<!--/IT--> فقط برای کارتابلِ IT می‌ماند و <!--GEN-->…<!--/GEN-->
     فقط برای بقیه. تکه‌های جاوااسکریپتِ IT سرِ جایشان می‌مانند؛ همه‌شان
     پیش از دست‌زدن به صفحه وجودِ عنصر را بررسی می‌کنند. */
  const drop = panel.kind === 'it' ? 'GEN' : 'IT';
  html = html.replace(new RegExp('<!--' + drop + '-->[\\s\\S]*?<!--/' + drop + '-->', 'g'), '');
  html = html.replace(/<!--\/?(?:IT|GEN)-->/g, '');
  const t = panel.tpl;
  /* دانهٔ چک‌لیست جداگانه جاسازی می‌شود چون JSON است، نه متنِ ساده:
     از esc() رد نمی‌شود وگرنه گیومه‌هایش خراب می‌شود. */
  html = html.replaceAll('{{JOBSEED}}', jobSeed(panel.job));
  html = html.replaceAll('{{VAULTSECS}}', vaultSeed(panel.vault));
  html = html.replaceAll('{{FEATOFF}}', JSON.stringify(panel.off || []).replace(/</g, '\\u003c'));
  /* و قابِ بسته‌ها اصلاً فرستاده نشود (بالا، کنارِ stripClosed). */
  html = stripClosed(html, panel.off || []);
  html = html.replaceAll('{{UNTIL}}', String(Number(panel.until) || 0));
  html = html.replaceAll('{{DEMO}}', isDemo(panel) ? '1' : '0');
  /* نامِ خودِ کارتابل، برای ستونِ «آخرین تغییر» در بخش‌های مشترک:
     صفحه باید بفهمد کدام ردیف را خودش عوض کرده و کدام را آن یکی. */
  html = html.replaceAll('{{SLUG}}', esc(panel.id));
  for (const [k, v] of [['TITLE', t.title], ['NAME', t.name], ['API', t.api],
                        ['ICON', t.icon], ['STORE', t.store], ['IDB', t.idb],
                        ['DBCACHE', t.dbcache], ['FILEJSON', t.filejson],
                        ['FILEXLSX', t.filexlsx]])
    html = html.replaceAll('{{' + k + '}}', esc(v));
  return html;
}

/* ---------- برداشتنِ بخش‌های بسته، پیش از فرستادن ----------
   تیکِ ادمین تا امروز فقط در مرورگر کار می‌کرد: صفحه کاملِ کامل
   می‌رفت و آن‌جا hideClosedFeatures() قابِ بسته‌ها را پاک می‌کرد.
   یعنی کارتابلی با پنج بخشِ فعال همان دو مگابایتی را می‌گرفت که
   کارتابلِ بیست‌وپنج‌بخشی — و بودجهٔ وزن فقط بالا می‌رفت، چون هر
   بخشِ تازه برای همه فرستاده می‌شد، حتی برای کسی که نداشتش.

   این‌جا همان کار سمتِ سرور انجام می‌شود. محتاطانه:

   — فقط عنصری برداشته می‌شود که تگِ بازش خودش data-feat دارد و آن
     نام در فهرستِ بسته‌هاست. هیچ حدسی در کار نیست.
   — تگِ هم‌نام شمرده می‌شود، پس <div> تودرتو درست بسته می‌شود و
     برداشتن از وسطِ یک عنصرِ دیگر در نمی‌آید.
   — تگِ خودبسته و عنصرِ بی‌جفت رد می‌شود.
   — اگر جفتِ بسته پیدا نشد، هیچ‌چیز برداشته نمی‌شود: صفحهٔ سنگین
     بهتر از صفحهٔ نصفه است.

   hideClosedFeatures() هم سرِ جایش می‌ماند. آن یکی بسته‌هایی را هم
   می‌گیرد که قابِ جدا ندارند (دکمه‌ای وسطِ یک نوار)، و اگر روزی این
   تابع چیزی را جا بگذارد، صفحه باز هم درست است. */
const VOID_TAGS = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source', 'use', 'path']);

function stripClosed(html, off) {
  const want = new Set((off || []).filter(Boolean));
  if (!want.size) return html;

  let out = html, guard = 0;
  /* هر دور یک عنصر؛ تا وقتی چیزی برای برداشتن هست. */
  while (guard++ < 400) {
    const m = /<([a-zA-Z][\w-]*)\b[^>]*\sdata-feat="([^"]+)"[^>]*>/.exec(out);
    if (!m) break;
    const [open, tag, feat] = m;
    const at = m.index;
    if (!want.has(feat)) {
      /* این یکی باز است — از رویش رد شو و بقیه را بگرد. */
      const rest = stripClosed(out.slice(at + open.length), off);
      return out.slice(0, at + open.length) + rest;
    }
    const low = tag.toLowerCase();
    if (VOID_TAGS.has(low) || open.endsWith('/>')) {
      out = out.slice(0, at) + out.slice(at + open.length);
      continue;
    }
    /* جفتِ بسته، با شمردنِ تگِ هم‌نام. */
    const re = new RegExp('<' + low + '\\b[^>]*>|</' + low + '\\s*>', 'gi');
    re.lastIndex = at + open.length;
    let depth = 1, end = -1, x;
    while ((x = re.exec(out))) {
      if (x[0][1] === '/') { depth--; if (!depth) { end = x.index + x[0].length; break; } }
      else if (!x[0].endsWith('/>')) depth++;
    }
    if (end < 0) {
      /* جفتش پیدا نشد: دست نزن و برو سراغِ بعدی. */
      const rest = stripClosed(out.slice(at + open.length), off);
      return out.slice(0, at + open.length) + rest;
    }
    out = out.slice(0, at) + out.slice(end);
  }
  return out;
}

const enc = new TextEncoder();

export const all = async (env, sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
export const one = async (env, sql, ...b) => await env.DB.prepare(sql).bind(...b).first();
export const run = async (env, sql, ...b) => await env.DB.prepare(sql).bind(...b).run();

export const getSetting = async (env, k, d = null) => {
  const r = await one(env, 'SELECT v FROM settings WHERE k=?', k);
  try { return r ? JSON.parse(r.v) : d; } catch { return d; }
};
export const setSetting = (env, k, v) =>
  run(env, 'INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',
      k, JSON.stringify(v));

export const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8',
                     'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra } });
export const bad = (msg, status = 400) => json({ error: msg }, status);

/* ---------- رمز عبور ----------
   مقایسه با زمان ثابت انجام می‌شود تا از روی مدتِ پاسخ نشود حدس زد چند
   کاراکتر اول درست بوده. */

/* ---------- نشست ----------
   کوکی HttpOnly است، پس کد صفحه (و هر اسکریپت تزریق‌شده‌ای) نمی‌تواند
   بخواندش. امضا با همان کلیدی است که فروشگاه استفاده می‌کند. */

async function hmac(env, body) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.JWT_SECRET || 'dev-secret-change-me'),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(body)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/* ---------- یک کارتابل، یک جا ----------
   هر ورود یک شناسهٔ تازه می‌سازد و همان را به‌عنوان «نشستِ زنده» ثبت
   می‌کند. هر درخواستی که شناسه‌اش با این یکی نخواند، از دستگاهی است که
   جایش را به یکی دیگر داده. کلید از روی slug ساخته می‌شود نه از
   panel.keys، چون آن از پیکربندیِ ذخیره‌شدهٔ هر کارتابل می‌آید و
   کارتابل‌های موجود چنین کلیدی ندارند.

   دو تب روی یک مرورگر یک کوکی دارند، پس یک شناسه — و هر دو کار
   می‌کنند. چیزی که کنار گذاشته می‌شود «دستگاهِ دیگر» است، نه «تبِ
   دیگر». */
const sidKey = panel => 'sid:' + panel.id;

/* ---------- رمزِ دومِ فقط‌خواندنی ----------
   تا امروز یک کارتابل یک رمز داشت و بس. یعنی برای نشان دادنِ جدولِ
   دارایی‌ها به یک همکار، یا باید رمزِ خودت را می‌دادی — که یعنی
   اجازهٔ پاک کردنِ همه‌چیز — یا هیچ.

   این رمزِ دوم فقط می‌خوانَد. سه قید دارد و هر سه عمدی‌اند:

   یک) در جدولِ settings زیرِ نامِ خودِ کارتابل می‌نشیند، نه در
   cfg.keys. سه کارتابلِ داخلِ کد کلیدهای ثابتی دارند که عوض‌کردنشان
   یعنی جابه‌جا کردنِ دادهٔ زنده؛ این یکی به آن‌ها دست نمی‌زند.

   دو) نشستش «تک‌نشست» نیست. کارتابل عمداً یک نشستِ زنده بیشتر ندارد
   (solo) تا اگر رمزت جایی رفت، بفهمی. ولی اگر خواننده هم همان صف را
   می‌گرفت، هر بار که او باز می‌کرد صاحبِ کارتابل بیرون می‌افتاد —
   یعنی همین امکان، کارتابل را غیرقابل‌استفاده می‌کرد.

   سه) نسلِ جداگانه دارد. برداشتنِ رمزِ خواندن باید همهٔ نشست‌های
   خواننده‌ها را ببندد، بی‌آنکه خودِ صاحبِ کارتابل بیرون بیفتد. */
/* ---------- تأیید دو مرحله‌ای ----------
   رمز که درست بود، یک کدِ شش‌رقمی به همان گفتگویی می‌رود که کاربر
   خودش با ربات جفت کرده (dchat:<slug>، همان که خلاصهٔ صبحگاهی از آن
   می‌رود). تا کد وارد نشود، نشستی ساخته نمی‌شود.

   سه تصمیم که عمدی‌اند:

   • روشن‌کردنش فقط وقتی ممکن است که یک پیامِ آزمایشی *واقعاً* رسیده
     باشد. همان قاعدهٔ «فراموشی رمز» چند خط پایین‌تر: اول پیام، بعد
     تغییر. وگرنه کسی که ربات را درست وصل نکرده، در را روی خودش قفل
     می‌کرد — و بله و تلگرام تضمینی نیستند.

   • اگر روزی ۲FA روشن باشد ولی هیچ گفتگویی جفت نمانده باشد، خودش
     خاموش می‌شود و ورود عادی انجام می‌شود. این سوراخ نیست: جدا کردنِ
     گفتگو فقط از داخلِ کارتابل ممکن است، یعنی کسی که فقط رمز را دارد
     نمی‌تواند آن را بردارد. ولی اگر این نبود، یک پاک‌شدنِ تصادفی یعنی
     قفلِ همیشگی.

   • کد فقط از **بله** می‌رود، نه تلگرام. تلگرام در ایران قطع و وصل
     می‌شود و خلاصهٔ صبحگاهی که دیر برسد چیزی را خراب نمی‌کند، ولی کدِ
     ورودی که نرسد یعنی پشتِ در ماندن. پس تلگرام برای خلاصه می‌ماند و
     درِ ورود به کانالِ پایدارتر بسته می‌شود.

   • رمزِ فقط‌خواندنی کد نمی‌خواهد. آن رمز برای همکاری است که قرار است
     فقط ببیند، و تلگرامِ صاحبِ کارتابل دستش نیست؛ اگر کد می‌خواست،
     هر بار باید صاحبِ کارتابل گوشی‌اش را درمی‌آورد و عملاً آن امکان
     بی‌استفاده می‌شد. همان استدلالِ صفِ تک‌نشست. */
const tfaKey = panel => 'tfa:' + panel.slug;
const txKey = id => 'tfatx:' + id;
const TFA_CHAN = 'bale';         /* کدِ ورود فقط از بله */
const TFA_TTL = 5 * 60 * 1000;   /* کد پنج دقیقه زنده است */
const TFA_TRIES = 5;             /* شش رقم با پنج تلاش، یعنی حدس بی‌معنی است */

const sixDigits = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return String(a[0] % 1000000).padStart(6, '0');
};

/* کد خودش در جدول نمی‌نشیند. شش رقم را با PBKDF2 درهم کردن بی‌معنی
   است (فضای حدس کوچک است و مکث هم چیزی را نجات نمی‌دهد)، ولی نشستنِ
   کدِ برهنه در settings هم لازم نیست: اگر کسی روزی به آن جدول برسد،
   کدِ آمادهٔ ورود پیدا نکند. نمکش شناسهٔ همان تراکنش است. */
async function tfaHash(id, code) {
  const buf = new TextEncoder().encode(id + ':' + code);
  const d = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/* گفتگوهایی که خودِ کاربر جفت کرده. digest-link.js همین کلید را
   می‌نویسد؛ این فایل آن را وارد نمی‌کند تا حلقهٔ ایمپورت نسازد. */
async function pairedChats(env, slug) {
  const list = await getSetting(env, 'dchat:' + slug, []);
  return Array.isArray(list) ? list.filter(x => x && x.chat) : [];
}

/* پیام به همان گفتگوها. خروجی نامِ جاهایی است که رسید، تا صفحه
   بتواند بگوید «به بله رفت» و حدس نزند. */
async function pairedMessage(env, slug, text, only = '') {
  let chats = await pairedChats(env, slug);
  if (only) chats = chats.filter(c => (c.kind === 'bale' ? 'bale' : 'telegram') === only);
  if (!chats.length)
    return { ok: false, to: [], error: only === 'bale'
      ? 'بله به این کارتابل وصل نیست.' : 'هیچ گفتگویی به ربات وصل نیست.' };
  const bots = await siteBots(env);
  const to = [];
  let last = '';
  for (const c of chats) {
    const kind = c.kind === 'bale' ? 'bale' : 'telegram';
    const bot = bots.find(b => b.kind === kind);
    if (!bot) { last = 'رباتِ ' + (kind === 'bale' ? 'بله' : 'تلگرام') + ' تنظیم نشده.'; continue; }
    try {
      const r = await fetch(`${BOT_API[kind](bot.token)}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: String(c.chat), text,
                               disable_web_page_preview: true })
      });
      const d = await r.json().catch(() => ({}));
      if (d && d.ok) to.push(bot.label || kind);
      else last = (d && d.description) || ('HTTP ' + r.status);
    } catch (e) { last = (e && e.message) || 'خطای ناشناخته'; }
  }
  return to.length ? { ok: true, to, error: '' }
                   : { ok: false, to: [], error: last || 'به ربات نرسید.' };
}

const roPassKey = panel => 'ropass:' + panel.slug;
const roGenKey = panel => 'rogen:' + panel.slug;

/* پنلِ ادمین صریحاً بیرونِ این قفل است (solo:false). خواسته «هر
   کارتابل یک جا» بود، نه پنلِ مدیریت — و کسی که کارتابل‌ها را می‌سازد
   باید بتواند هم‌زمان از گوشی نگاهی بیندازد. */
const solo = panel => panel.solo !== false;

/* برچسبِ کوتاهِ دستگاه، فقط برای اینکه آن طرف بفهمد از کجا باز شده.
   نه ذخیرهٔ User-Agent خام، نه چیزی که بشود با آن کسی را ردیابی کرد. */
export function deviceLabel(req) {
  const ua = String(req.headers.get('User-Agent') || '');
  const os = /iPhone|iPad/i.test(ua) ? 'آیفون'
           : /Android/i.test(ua) ? 'اندروید'
           : /Macintosh|Mac OS/i.test(ua) ? 'مک'
           : /Windows/i.test(ua) ? 'ویندوز'
           : /Linux/i.test(ua) ? 'لینوکس' : '';
  const br = /Edg\//i.test(ua) ? 'Edge'
           : /OPR\/|Opera/i.test(ua) ? 'Opera'
           : /Firefox/i.test(ua) ? 'Firefox'
           : /Chrome/i.test(ua) ? 'Chrome'
           : /Safari/i.test(ua) ? 'Safari' : '';
  return [br, os].filter(Boolean).join(' روی ') || 'یک دستگاه';
}

export async function makeSession(env, panel, days = 30, req = null, ro = false) {
  /* شمارهٔ نسل رمز داخل توکن است: با هر بار عوض شدن رمز بالا می‌رود و
     همهٔ نشست‌های قبلی — روی هر دستگاهی — از کار می‌افتند. */
  const gen = ro ? await getSetting(env, roGenKey(panel), 1)
                 : await getSetting(env, panel.keys.gen, 1);
  let sid = '';
  /* خواننده صفِ تک‌نشست را نمی‌گیرد: وگرنه هر بار که او کارتابل را
     باز می‌کرد، صاحبش بیرون می‌افتاد. */
  if (solo(panel) && !ro) {
    sid = b64(crypto.getRandomValues(new Uint8Array(12)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    await setSetting(env, sidKey(panel), {
      sid, at: Date.now(), dev: req ? deviceLabel(req) : ''
    });
  }
  const body = b64(enc.encode(JSON.stringify({ k: panel.id, gen, sid,
    ...(ro ? { ro: 1 } : {}), exp: Date.now() + days * 864e5 })))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return body + '.' + await hmac(env, body);
}

/* نشستی که جایش را به دستگاهِ دیگری داده. از null جداست تا پیامِ
   کاربر فرق کند: «وارد نشده‌اید» چیزِ دیگری است. */
export const TAKEN = Object.freeze({ taken: true });

export async function readSession(env, panel, req) {
  const raw = (req.headers.get('Cookie') || '').split(';')
    .map(c => c.trim()).find(c => c.startsWith(panel.cookie + '='));
  if (!raw) return null;
  const token = raw.slice(panel.cookie.length + 1);
  if (!token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!constantEqual(sig, await hmac(env, body))) return null;
  try {
    const pad = body.replace(/-/g, '+').replace(/_/g, '/');
    const p = JSON.parse(new TextDecoder().decode(
      Uint8Array.from(atob(pad + '==='.slice((pad.length + 3) % 4)), c => c.charCodeAt(0))));
    if (!(p.exp > Date.now())) return null;
    /* نشستِ خواننده نسلِ خودش را دارد: برداشتنِ رمزِ خواندن نباید
       صاحبِ کارتابل را بیرون بیندازد، و عوض‌کردنِ رمزِ اصلی هم نباید
       بی‌سر‌و‌صدا دستِ خواننده را باز بگذارد — پس هر کدام جدا. */
    if (p.ro) {
      if (p.gen !== await getSetting(env, roGenKey(panel), 1)) return null;
      /* رمزِ خواندن که برداشته شد، دیگر نشستی هم نیست */
      if (!(await getSetting(env, roPassKey(panel), ''))) return null;
    } else if (p.gen !== await getSetting(env, panel.keys.gen, 1)) return null;
    /* کوکیِ یک کارتابل نباید درِ آن یکی را باز کند */
    if (p.k !== panel.id) return null;
    /* نشستِ زنده یکی است. تا پیش از اولین ورودِ بعد از این تغییر چیزی
       ثبت نشده، و آن وقت هیچ‌کس بی‌دلیل بیرون انداخته نمی‌شود. */
    if (solo(panel) && !p.ro) {
      const live = await getSetting(env, sidKey(panel), null);
      if (live && live.sid && p.sid !== live.sid) return TAKEN;
    }
    return p;
  } catch (e) { return null; }
}

export const cookieHeader = (panel, value, days) =>
  `${panel.cookie}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${days * 86400}`;

/* ---------- داده ----------
   دو تکه نگه داشته می‌شود، دقیقاً همان دو تکه‌ای که خودِ کارتابل دارد:
   «state» (وظایف، برنامهٔ روزانه، ماه‌ها، بخش شخصیِ رمزشده) و «db»
   (سرورها، شرکت‌ها، MVPN، لاگ بکاپ روزانه، فهرست ریموت).

   هر تکه به شکل یک JSON در یک ردیف می‌نشیند، نه جدولِ ستون‌بندی‌شده. دلیلش
   این است که ساختار کارتابل مدام تغییر می‌کند و هر تغییر یک migration
   می‌خواست؛ این‌طوری داده همان چیزی می‌ماند که صفحه می‌فهمد. */

const REV_CONFLICT = 409;

/* مسیرهای غیرِ GET که برای خواننده هم باز می‌مانند. هیچ‌کدام چیزی از
   کارتابل را عوض نمی‌کنند:
     • logout — بستنِ درِ خودش
     • ai — فقط می‌خوانَد و جواب می‌دهد
     • ping/portcheck/telnet — ابزارِ شبکه‌اند و به دادهٔ کارتابل
       دست نمی‌زنند
     • squeeze — فشرده‌سازِ متن، بی‌ردِ پا */
const RO_POST_OK = new Set(['/logout', '/ai', '/ping', '/portcheck',
                            '/telnet', '/telnet/live', '/squeeze']);

export async function loadKartabl(env, panel) {
  const rows = await all(env, 'SELECT k, v, rev, updated FROM kartabl WHERE k IN (?,?)',
    panel.keys.state, panel.keys.db);
  const out = { state: null, db: null, rev: 0, updated: 0, broken: null, rows: rows.length };
  for (const r of rows) {
    const which = r.k === panel.keys.state ? 'state' : 'db';
    /* اگر ردیف هست ولی خوانده نمی‌شود، «خالی» گزارش نمی‌کنیم. این دقیقاً
       همان تله است: صفحه خیال می‌کند سرور چیزی ندارد، نسخهٔ قدیمیِ خودش
       را نگه می‌دارد و با اولین ویرایش رویش می‌نویسد. */
    try { out[which] = JSON.parse(r.v); }
    catch (e) { out[which] = null; out.broken = (out.broken || []).concat(which); }
    out.rev = Math.max(out.rev, r.rev || 0);
    out.updated = Math.max(out.updated, r.updated || 0);
  }
  return out;
}

/* ---------- محافظِ نوشتنِ ویرانگر ----------
   سرور نباید به کلاینت اعتماد کند. یک بار یک مرورگر نسخهٔ کهنهٔ خودش را
   روی کارِ یک روز نوشت و چون سرور فقط «هرچه فرستادی می‌نویسم» بود، هیچ‌جا
   جلویش را نگرفت.

   حالا پیش از نوشتن، اندازهٔ محتوا سنجیده می‌شود: شمارِ ماه‌ها و شمارِ
   خانه‌های پُرِ جدول‌ها. اگر نوشتنِ تازه بخش بزرگی از محتوا را ببرد، رد
   می‌شود و صفحه باید صریح بپرسد. حذف‌های واقعی هم ممکن‌اند، پس رد کردن
   نهایی نیست — فقط بی‌صدا نیست. */
const LOSS_LIMIT = 0.4;     /* بیش از چهل درصدِ محتوا؟ بپرس */

/* چند سطر ناپدید شود تا بپرسیم.

   این عدد عمداً درصد نیست. چهار بار داده رفت و هر چهار بار من یک
   درصدِ تازه گذاشتم و بارِ بعد از کنارِ همان رد شد. آخرین‌بار ماهی که
   ۵۰۷ خانه داشت به ۲۰۷ رسید — ۴۱٪ ماند و آستانهٔ ۲۵٪ ساکت ماند. درصد
   همیشه یک شکاف دارد، چون معنایش به اندازهٔ ماه بستگی دارد.

   شمارِ سطر این وابستگی را ندارد. کاربر سطرها را یکی‌یکی پاک می‌کند،
   پس رفتنِ شش سطرِ دارای محتوا در یک ذخیره نه در ماهی با ده سطر کارِ
   عادی است نه در ماهی با پانصد سطر. و ویرایشِ سلول این عدد را تکان
   نمی‌دهد، پس هشدارِ الکی هم نمی‌دهد. */
const ROW_LOSS = 5;

function countFilled(rows) {
  let n = 0;
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || typeof row !== 'object') continue;
    for (const v of Object.values(row))
      if (v !== '' && v !== null && v !== undefined && v !== false && v !== 0) n++;
  }
  return n;
}

/* کلیدهایی که خودِ صفحه می‌گذارد، نه کاربر. سطرِ تازه‌ای که کاربر با
   دکمهٔ «+» می‌سازد شمارهٔ روز و تاریخِ امروز را از همان اول دارد، پس
   اگر این‌ها را محتوا حساب کنیم، ساختن و بعد پاک کردنِ شش سطرِ خالی
   هشدار می‌داد — و هشدارِ بی‌جا آدم را عادت می‌دهد که بی‌خواندن
   «بله» بزند. همان چیزی که این محافظ را بی‌فایده می‌کند. */
const ROW_META = new Set(['day', 'createdDate', 'id', 'rid', 'idx', 'order',
                          'important', 'reminderAt', 'reminderFired']);

/* سطرهایی که کاربر چیزی در آن‌ها نوشته. */
function countRows(rows) {
  let n = 0;
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || typeof row !== 'object') continue;
    for (const [k, v] of Object.entries(row)) {
      if (ROW_META.has(k)) continue;
      if (v !== '' && v !== null && v !== undefined && v !== false && v !== 0) { n++; break; }
    }
  }
  return n;
}

function monthMap(st) {
  const s = st && typeof st === 'object' ? st : {};
  const months = Object.assign({}, s.monthsData || {});
  if (s.currentMonthKey) months[s.currentMonthKey] = { tasks: s.tasks, days: s.days };
  return months;
}

function stateStats(st) {
  const s = st && typeof st === 'object' ? st : {};
  const months = monthMap(s);
  const per = {}, rows = {};
  let filled = 0;
  for (const [k, m] of Object.entries(months)) {
    per[k] = countFilled(m && m.tasks) + countFilled(m && m.days);
    rows[k] = countRows(m && m.tasks) + countRows(m && m.days);
    filled += per[k];
  }
  filled += countFilled(s.remoteCheckDates ? [Object.assign({}, s.remoteCheckDates)] : []);
  return { months: Object.keys(months).length, filled, per, rows,
           vault: !!(s.personalVault && s.personalVault.cipher) };
}

const monthLabel = key => String(key || '').split('|').reverse().join(' ');

/* نامِ خواندنیِ هر بخشِ دیتابیس، برای پیامِ هشدار */
const DB_SECTIONS = [
  ['vm', 'سرورها'], ['lines', 'خطوط MVPN'], ['roster', 'چک‌لیست ریموت'],
  ['parties', 'طرف‌حساب‌ها'], ['invoices', 'فاکتورها'], ['payables', 'بدهی‌ها'],
  ['payableNotes', 'اسناد پرداختنی'], ['receivableNotes', 'اسناد دریافتنی'],
  ['expenses', 'هزینه‌ها'], ['bank', 'حساب‌های بانکی'], ['budget', 'بودجه']
];

function dbStats(d) {
  const c = d && typeof d === 'object' ? d : {};
  const per = {}, rows = {};
  let filled = 0;
  for (const [k] of DB_SECTIONS) {
    per[k] = countFilled(c[k]); rows[k] = countRows(c[k]); filled += per[k];
  }
  per.companies = 0; rows.companies = 0;
  for (const v of Object.values(c.companies || {})) {
    per.companies += countFilled(v); rows.companies += countRows(v);
  }
  per.dailyLog = 0; rows.dailyLog = 0;
  for (const v of Object.values(c.dailyLog || {})) {
    per.dailyLog += countFilled(v); rows.dailyLog += countRows(v);
  }
  filled += per.companies + per.dailyLog;
  return { filled, per, rows, groups: Object.keys(c.companies || {}).length };
}

const DB_LABEL = Object.assign(
  { companies: 'شرکت‌ها', dailyLog: 'بکاپ روزانه' },
  Object.fromEntries(DB_SECTIONS));

/* برمی‌گرداند: پیام، اگر این نوشتن ویرانگر باشد */
function lossReason(before, after, kind) {
  const b = kind === 'state' ? stateStats(before) : dbStats(before);
  const a = kind === 'state' ? stateStats(after)  : dbStats(after);
  if (kind === 'state') {
    if (b.months && a.months < b.months)
      return `${b.months - a.months} ماه از کارتابل کم می‌شود`;
    if (b.vault && !a.vault)
      return 'بخش «دیتای شخصی» پاک می‌شود';
    /* تغییرِ نامِ ماه از این‌جا شبیهِ پاک شدن دیده می‌شود: کلیدِ قدیمی
       می‌رود و کلیدی تازه با همان محتوا می‌آید — چون کلید خودش از نام و
       سالِ ماه ساخته شده. پس اول کلیدهای رفته را با کلیدهای تازه‌آمده
       جفت می‌کنیم؛ هر جفتی که محتوایش تقریباً یکی باشد، تغییرِ نام است
       نه از دست رفتن.
       جفت‌کردن با نزدیک‌ترین پرشدگی انجام می‌شود، نه با اولین کلید:
       اگر دو ماه هم‌زمان جابه‌جا شده باشند، نباید اشتباهی جفت شوند. */
    const gone = Object.keys(b.per || {}).filter(k => !((a.per || {})[k] > 0));
    const born = Object.keys(a.per || {}).filter(k => !((b.per || {})[k] > 0));
    const taken = new Set();
    const renamed = new Set();
    for (const g of gone) {
      const bf = b.per[g];
      let best = null, bestGap = Infinity;
      for (const n of born) {
        if (taken.has(n)) continue;
        const gap = Math.abs(a.per[n] - bf);
        if (gap < bestGap) { bestGap = gap; best = n; }
      }
      /* «تقریباً یکی» یعنی محتوا سرِ جایش است. اگر کسی هم‌زمان با عوض
         کردنِ نام، نصفِ ماه را هم پاک کند، همان هشدار باید بیاید. */
      if (best && a.per[best] >= bf * 0.75) { taken.add(best); renamed.add(g); }
    }

    /* مهم‌ترین حالت و همانی که یک بار اتفاق افتاد: ماه‌ها سرِ جایشان
       می‌مانند ولی محتوای یکی‌شان خالی می‌شود. جمعِ کل آن‌قدر نمی‌افتد که
       آستانهٔ کلی را رد کند، پس هر ماه را جدا می‌سنجیم. */
    for (const [key, bf] of Object.entries(b.per || {})) {
      if (renamed.has(key)) continue;
      const af = (a.per || {})[key] || 0;
      /* شمارِ سطر اول سنجیده می‌شود، چون این همانی است که درصد از
         کنارش رد شد: ماهِ شهریورِ کارتابلِ سیامک ۵۰ سطر از دست داد و
         هنوز ۴۱٪ خانه‌هایش مانده بود. */
      const br = (b.rows || {})[key] || 0, ar = (a.rows || {})[key] || 0;
      if (br - ar > ROW_LOSS)
        return `${br - ar} سطر از ماه «${monthLabel(key)}» ناپدید می‌شود (${br} سطر به ${ar} می‌رسد)`;
      if (bf >= 10 && af < bf * 0.25)
        return `محتوای ماه «${monthLabel(key)}» تقریباً خالی می‌شود (${bf} خانه به ${af} می‌رسد)`;
    }
  }
  /* همان درسی که برای ماه‌ها گرفته شد، این‌جا گرفته نشده بود: یک بخشِ
     دیتابیس می‌توانست کامل خالی شود بی‌آنکه جمعِ کل آستانه را رد کند.
     خطوط MVPN دو بار همین‌طور بی‌صدا رفتند — بقیهٔ بخش‌ها سرِ جایشان
     بودند و افتِ کل زیرِ چهل درصد می‌ماند. پس هر بخش جدا سنجیده
     می‌شود، دقیقاً مثل ماه‌ها. */
  if (kind === 'db') {
    for (const [key, bf] of Object.entries(b.per || {})) {
      const af = (a.per || {})[key] || 0;
      const br = (b.rows || {})[key] || 0, ar = (a.rows || {})[key] || 0;
      if (br - ar > ROW_LOSS)
        return `${br - ar} سطر از بخش «${DB_LABEL[key] || key}» ناپدید می‌شود (${br} سطر به ${ar} می‌رسد)`;
      if (bf >= 10 && af < bf * 0.25)
        return `بخش «${DB_LABEL[key] || key}» تقریباً خالی می‌شود (${bf} خانه به ${af} می‌رسد)`;
    }
  }

  if (b.filled >= 20 && a.filled < b.filled * (1 - LOSS_LIMIT))
    return `${b.filled - a.filled} خانهٔ پرشده از ${b.filled} تا حذف می‌شود`;
  return null;
}

export async function saveKartabl(env, panel, { state, db, baseRev, force }) {
  const current = await loadKartabl(env, panel);

  /* ردیفی که خوانده نمی‌شود یعنی یک جای کار خراب است. تا وقتی آدم خبردار
     نشده، اجازهٔ نوشتن رویش را نمی‌دهیم. */
  if (current.broken && !force)
    return { broken: current.broken, rev: current.rev, updated: current.updated };
  /* اگر از دستگاه دیگری چیزی ذخیره شده که این مرورگر ندیده، بی‌صدا
     رویش نمی‌نویسیم — صفحه خبردار می‌شود و تازه‌اش را می‌گیرد. */
  if (baseRev != null && current.rev && Number(baseRev) !== current.rev)
    return { conflict: true, rev: current.rev, updated: current.updated };

  if (!force) {
    for (const [kind, before, after] of [['state', current.state, state], ['db', current.db, db]]) {
      if (after === undefined || before == null) continue;
      const why = lossReason(before, after, kind);
      if (why) return { loss: why, kind, rev: current.rev, updated: current.updated };
    }
  }

  const rev = current.rev + 1;
  const now = Date.now();
  const stmts = [];
  /* حجمِ داده: کلِ کارتابل یک بلابِ JSON است و هر ذخیره همه‌اش را بالا
     می‌فرستد. الان کوچک است، ولی با چند سال بایگانی و یادداشت بزرگ
     می‌شود و روزی می‌رسد که هر تایپ یک مِگ رفت‌وآمد است. جلویش گرفته
     نمی‌شود — جلوی ذخیرهٔ کاربر ایستادن یعنی از دست رفتنِ کار — ولی
     عدد برمی‌گردد تا هم صفحه بتواند بگوید و هم پنلِ ادمین ببیند. */
  let bytes = 0;
  for (const [k, v] of [[panel.keys.state, state], [panel.keys.db, db]]) {
    if (v === undefined) continue;
    stmts.push(env.DB.prepare(
      `INSERT INTO kartabl(k,v,rev,updated) VALUES(?,?,?,?)
       ON CONFLICT(k) DO UPDATE SET v=excluded.v, rev=excluded.rev, updated=excluded.updated`
    ).bind(k, JSON.stringify(v ?? null), rev, now));
    if (k === panel.keys.state) bytes = JSON.stringify(v ?? null).length;
  }
  if (stmts.length) {
    /* عکسِ نسخهٔ قبلی را پیش از بازنویسی نگه می‌داریم — ولی جدا، نه در
       همان batch. اگر جدولِ تاریخچه نباشد یا نوشتنش بگیرد، نباید ذخیرهٔ
       خودِ کاربر را بشکند: مکانیزمِ پشتیبان هیچ‌وقت نباید مسیرِ اصلی را
       زمین بزند. نبودنِ یک عکس بد است، از کار افتادنِ ذخیره فاجعه. */
    try {
      /* وقتی کاربر هشدارِ از دست رفتن را دیده و باز گفته «بنویس»،
         فاصلهٔ ده‌دقیقه‌ای کنار می‌رود. دقیقاً همان ذخیره‌ای که ممکن
         است بعداً پشیمانی بیاورد، نباید همانی باشد که عکسش گرفته
         نشد. */
      const h = await histStatements(env, panel, current, now, force);
      if (h.length) await env.DB.batch(h);
    } catch (e) { console.log('kartabl-hist', e.message); }
    await env.DB.batch(stmts);
  }
  if (bytes) {
    /* برای پنلِ ادمین. نوشتنش نباید ذخیره را زمین بزند. */
    try { await setSetting(env, 'size:' + panel.slug, { at: now, bytes: bytes }); } catch (e) { }
  }
  return { rev, updated: now, bytes: bytes || undefined };
}

/* ---------- تاریخچه ----------
   یک بار دادهٔ یک کارتابل روی سرور بازنویسی شد و تنها راهِ برگرداندنش
   پشتیبانِ شبانه بود که تا ۲۴ ساعت عقب است. حالا پیش از هر بازنویسی،
   نسخهٔ قبلی این‌جا می‌ماند.

   هر ذخیره عکس نمی‌گیرد: تایپ کردن در جدول هر چند ثانیه یک ذخیره
   می‌سازد و جدول را پر می‌کرد. پس فاصلهٔ حداقلی می‌گذاریم و در عوض
   عمقِ تاریخچه را بیشتر نگه می‌داریم. */
/* از این حجم به بعد، صفحه به کاربر می‌گوید. چهار مگابایت جایی است که
   هر ذخیره روی اینترنتِ موبایل محسوس می‌شود. */
export const STATE_WARN = 4 * 1024 * 1024;

const HIST_GAP  = 10 * 60 * 1000;   /* دست‌کم ده دقیقه بین دو عکس */
const HIST_KEEP = 120;              /* آخرین صد و بیست عکسِ هر کلید */

async function histStatements(env, panel, current, now, always) {
  const out = [];
  for (const [k, v] of [[panel.keys.state, current.state], [panel.keys.db, current.db]]) {
    if (v == null) continue;            /* چیزی نبوده که عکسش را بگیریم */
    if (!always) {
      const last = await one(env, 'SELECT at FROM kartabl_hist WHERE k=? ORDER BY at DESC LIMIT 1', k);
      if (last && now - last.at < HIST_GAP) continue;
    }
    out.push(env.DB.prepare('INSERT INTO kartabl_hist(k,v,rev,at) VALUES(?,?,?,?)')
      .bind(k, JSON.stringify(v), current.rev, now));
    out.push(env.DB.prepare(
      `DELETE FROM kartabl_hist WHERE k=? AND id NOT IN
         (SELECT id FROM kartabl_hist WHERE k=? ORDER BY at DESC LIMIT ?)`
    ).bind(k, k, HIST_KEEP));
  }
  return out;
}

/* فهرستِ عکس‌ها و برگرداندنِ یکی از آن‌ها */
export async function listKartablHistory(env, panel) {
  try {
    return await historyRows(env, panel);
  } catch (e) { return []; }      /* جدول نبود؟ فهرست خالی، نه خطا */
}

async function historyRows(env, panel) {
  /* خودِ محتوا هم خوانده می‌شود تا بشود گفت داخلِ هر عکس چه بوده.
     بدونِ این، آدم فقط یک فهرستِ تاریخ می‌بیند و باید حدس بزند کدام
     نسخه همانی است که دنبالش می‌گردد — و برای برگرداندنِ داده، حدس
     زدن بدترین کار است. چهل تا بس است؛ ده دقیقه فاصلهٔ هر عکس یعنی
     این چند روز را پوشش می‌دهد. */
  const rows = await all(env,
    `SELECT id, k, rev, at, length(v) AS size, v FROM kartabl_hist
     WHERE k IN (?,?) ORDER BY at DESC LIMIT 40`, panel.keys.state, panel.keys.db);
  return rows.map(r => {
    const which = r.k === panel.keys.state ? 'state' : 'db';
    let sum = null;
    try {
      const v = JSON.parse(r.v);
      sum = which === 'state'
        ? (() => { const st = stateStats(v);
                   return { ماه: st.months, خانه: st.filled,
                            ...(st.vault ? { 'دیتای شخصی': 1 } : {}) }; })()
        : (() => { const d = dbStats(v), o = {};
                   for (const [k, label] of Object.entries(DB_LABEL))
                     if (d.per[k]) o[label] = d.per[k];
                   return o; })();
    } catch (e) { /* عکسِ ناخوانا: بی‌خلاصه، ولی در فهرست می‌ماند */ }
    /* نامِ ماه‌های داخلِ عکس: برای برگرداندنِ یک ماه، صفحه باید بداند
       در هر نسخه چه ماه‌هایی هست. */
    let months = null;
    if (which === 'state') {
      try {
        const v = JSON.parse(r.v);
        const md = (v && v.monthsData) || {};
        months = Object.keys(md).sort().reverse().slice(0, 24);
      } catch (e) { months = null; }
    }
    return { id: r.id, which, rev: r.rev, at: r.at, size: r.size, sum, months };
  });
}

/* ---------- مقایسهٔ دو عکسِ پیاپی ----------
   عکس‌ها *پیش از* هر نوشتن گرفته می‌شوند، پس عکسِ شمارهٔ n حالِ
   کارتابل را پیش از نوشتنِ n نگه داشته. برای اینکه بگوییم «این
   نوشتن چه کرد»، عکس را با چیزی که *بعدش* آمده می‌سنجیم: عکسِ
   تازه‌تر، و اگر تازه‌ترین عکس باشد، با دادهٔ زندهٔ همین حالا. */
export async function kartablDiff(env, panel, id) {
  const keys = [panel.keys.state, panel.keys.db];

  if (!id) {
    /* از تازه‌ترین عکس تا حالا — پرکاربردترین حالت: «از دیروز تا
       الان چه عوض شد؟» */
    const live = await loadKartabl(env, panel);
    const out = { ok: true, from: 0, at: 0, to: 'حالا', groups: [], n: 0 };
    for (const [k, cur] of [[panel.keys.state, live.state], [panel.keys.db, live.db]]) {
      const row = await one(env,
        'SELECT id, at, v FROM kartabl_hist WHERE k=? ORDER BY at DESC LIMIT 1', k);
      if (!row) continue;
      let old = null;
      try { old = JSON.parse(row.v); } catch (e) { continue; }
      const d = diffBlobs(old, cur);
      if (d.n) { out.groups = out.groups.concat(d.groups); out.n += d.n; }
      if (!out.at || row.at > out.at) { out.at = row.at; out.from = row.id; }
    }
    out.groups.sort((x, y) => y.n - x.n);
    return out;
  }

  const row = await one(env, 'SELECT id, k, at, v FROM kartabl_hist WHERE id=?', id);
  if (!row) return { ok: false, error: 'این نسخه پیدا نشد.' };
  if (!keys.includes(row.k)) return { ok: false, error: 'این نسخه مالِ این کارتابل نیست.' };

  const next = await one(env,
    'SELECT id, at, v FROM kartabl_hist WHERE k=? AND at>? ORDER BY at ASC LIMIT 1',
    row.k, row.at);
  let before = null, after = null;
  try { before = JSON.parse(row.v); } catch (e) { return { ok: false, error: 'این نسخه خوانا نیست.' }; }
  if (next) {
    try { after = JSON.parse(next.v); } catch (e) { return { ok: false, error: 'نسخهٔ بعدی خوانا نیست.' }; }
  } else {
    /* تازه‌ترین عکسِ همین کلید: طرفِ دیگرِ مقایسه دادهٔ زنده است. */
    const live = await loadKartabl(env, panel);
    after = row.k === panel.keys.state ? live.state : live.db;
  }
  const d = diffBlobs(before, after);
  return { ok: true, from: row.id, at: row.at, which: row.k === panel.keys.state ? 'state' : 'db',
           to: next ? next.id : 0, toAt: next ? next.at : 0,
           groups: d.groups, n: d.n };
}

export async function restoreKartablSnapshot(env, panel, id, month) {
  const row = await one(env, 'SELECT k, v FROM kartabl_hist WHERE id=?', id);
  if (!row) return { ok: false, error: 'این نسخه پیدا نشد.' };
  if (row.k !== panel.keys.state && row.k !== panel.keys.db)
    return { ok: false, error: 'این نسخه مالِ این کارتابل نیست.' };
  let value;
  try { value = JSON.parse(row.v); } catch (e) { return { ok: false, error: 'این نسخه خوانا نیست.' }; }
  /* بدون baseRev می‌نویسیم — خودِ همین نوشتن هم از نسخهٔ فعلی عکس می‌گیرد،
     پس اگر اشتباهی برگرداندید، برگشتنش هم ممکن است.

     و با force: برگرداندنِ نسخهٔ قدیمی تقریباً همیشه یعنی کم شدنِ
     محتوا، و محافظِ نوشتن درست همان را می‌گیرد. تا امروز این‌جا force
     نبود، و نتیجه‌اش از رد شدن بدتر بود: saveKartabl چیزی نمی‌نوشت و
     {loss} برمی‌گرداند، ولی این تابع بی‌آنکه نگاهش کند {ok:true}
     می‌داد. صفحه می‌گفت «✓ برگشت»، خودش را دوباره باز می‌کرد، و همان
     دادهٔ قبلی سرِ جایش بود. یعنی دکمهٔ بازیابی بی‌صدا کار نمی‌کرد —
     دقیقاً همان‌جا که آدم بیش از هر وقت به آن نیاز دارد.

     force این‌جا بی‌احتیاطی نیست: کاربر خودش نسخه را از فهرست انتخاب
     کرده، و عکسِ وضعِ فعلی هم پیش از نوشتن گرفته می‌شود. */
  const which = row.k === panel.keys.state ? 'state' : 'db';

  /* ---------- برگرداندنِ یک ماه ----------
     تا امروز بازیابی یعنی «همه‌چیز». ولی آدم معمولاً یک ماه را خراب
     می‌کند، نه یک سال را — و برای برگرداندنِ آن یک ماه مجبور بود کلِ
     کارِ بعدش را هم قربانی کند. حالا اگر نامِ ماه بیاید، فقط همان ماه
     از نسخهٔ قدیمی برمی‌گردد و بقیهٔ کارتابل دست نمی‌خورد.

     ماهی که در نسخهٔ قدیمی نبوده، پاک نمی‌شود: برگرداندنِ یک ماه
     نباید ماهِ دیگری را ببرد. */
  if (month && which === 'state') {
    const cur = await loadKartabl(env, panel);
    const live = cur.state && typeof cur.state === 'object' ? cur.state : null;
    if (!live) return { ok: false, error: 'دادهٔ فعلی خوانا نیست.' };
    const oldMonths = (value && value.monthsData) || {};
    if (!oldMonths[month])
      return { ok: false, error: 'این ماه در آن نسخه نیست.' };
    const next = JSON.parse(JSON.stringify(live));
    if (!next.monthsData || typeof next.monthsData !== 'object') next.monthsData = {};
    next.monthsData[month] = JSON.parse(JSON.stringify(oldMonths[month]));
    /* اگر همان ماهِ باز است، نسخهٔ در دستِ کار هم باید همان شود —
       وگرنه صفحه با نسخهٔ قدیمیِ حافظه‌اش رویش می‌نویسد. */
    if (String(next.currentMonthKey || '') === month) {
      next.tasks = next.monthsData[month].tasks || [];
      next.days  = next.monthsData[month].days || [];
    }
    const rm = await saveKartabl(env, panel, { state: next, force: true });
    if (rm.loss)  return { ok: false, error: rm.loss };
    if (!rm.rev)  return { ok: false, error: 'نوشتن انجام نشد.' };
    return { ok: true, which, month, rev: rm.rev };
  }

  const r = await saveKartabl(env, panel, { [which]: value, force: true });
  if (r.broken)   return { ok: false, error: 'دادهٔ روی سرور خوانا نیست؛ تا روشن نشدنش نوشتنی انجام نمی‌شود.' };
  if (r.conflict) return { ok: false, error: 'همین حالا از جای دیگری ذخیره شد. دوباره امتحان کنید.' };
  if (r.loss)     return { ok: false, error: r.loss };
  if (!r.rev)     return { ok: false, error: 'نوشتن انجام نشد.' };
  return { ok: true, which, rev: r.rev };
}

/* ---------- پشتیبان کامل ----------
   همان سه فایلی که کارتابل روی سیستم می‌سازد: دادهٔ JSON، فایل اکسل، و
   خودِ صفحهٔ کارتابل. با همین سه تا، پشتیبان بدون هیچ سرور و اینترنتی
   باز می‌شود — فایل HTML را باز می‌کنی و JSON را «بازیابی» می‌زنی. */

function faDigits(n) {
  return String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

/* opts.sharedDir: در پشتیبانِ «همه با هم»، فایل‌های مشترک (فونت،
   کتابخانهٔ نمودار، آیکن) یک بار در ریشهٔ زیپ می‌نشینند و هر پوشه از
   کنارِ خودش با «../» به آن‌ها اشاره می‌کند. بدونش هر کارتابل نسخهٔ
   خودش را می‌برد و زیپ چند برابر می‌شد.
   opts.entriesOnly: فهرستِ فایل‌ها را بده، زیپ نساز — صدازننده خودش
   همه را با هم در یک زیپ می‌گذارد. */
export async function buildKartablBackup(env, req, panel, opts = {}) {
  const { state, db, updated } = await loadKartabl(env, panel);
  const st = state || {};
  const database = db || {};

  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  /* فایلِ پشتیبان تا امروز فقط «state» بود. ولی نیمِ کارتابل در «db»
     است: فهرستِ سرورها، تقویمِ بکاپ، شرکت‌ها، خطوطِ MVPN و فهرستِ
     بررسیِ ریموت. یعنی هرکس از این فایل بازیابی می‌کرد، آن نیم را
     خالی تحویل می‌گرفت — بی هیچ خطایی، چون فایل سالم بود و بازیابی
     هم «با موفقیت انجام شد» می‌گفت.
     (دادهٔ کامل در خودِ صفحهٔ HTMLِ داخلِ زیپ و در فایلِ اکسل هست، پس
     چیزی از دست نرفته؛ ولی فایلی که اسمش «پشتیبان» است باید کامل
     باشد، نه اینکه آدم بداند کدام یکی از سه تا را بردارد.)

     شکلِ تازه یک پوششِ ساده است. فایل‌های قدیمی — که خودشان همان
     stateِ لُخت‌اند — همچنان باز می‌شوند؛ بازیابی از روی وجودِ کلیدِ
     «state» تشخیص می‌دهد با کدام طرف است. */
  const stateJson = JSON.stringify({
    kartabl: 2, panel: panel.slug, stamp: Date.now(),
    state: st, db: database
  }, null, 1);
  const xlsx = await panel.workbook(st, database);

  /* خودِ صفحهٔ کارتابل هم داخل زیپ می‌رود تا پشتیبان کامل باشد.

     آدرس با اسلش گرفته می‌شود، نه /siamak/index.html: کلادفلر آدرس‌های
     ختم‌به‑.html را با ۳۰۷ به نسخهٔ بدون پسوند می‌فرستد و آن ۳۰۷ اینجا
     «ناموفق» حساب می‌شد — یک بار فایل HTML از پشتیبان جا ماند.

     آدرس‌های نسبیِ کتابخانه‌ها هم مطلق می‌شوند، وگرنه فایلِ بازشده روی
     سیستم نمودارها را بالا نمی‌آورد. */
  /* پشتیبان باید بدون هیچ اینترنتی کامل باز شود، پس کتابخانه‌ها و فونت
     هم داخلش می‌روند و صفحه به‌جای آدرس‌های مطلق، کنار خودش را نگاه
     می‌کند. بار اول که این را نگذاشتم، فایلِ آفلاین باز می‌شد ولی
     نمودارها روی «در حال بارگذاری» می‌ماندند. */
  /* فونت و کتابخانهٔ نمودار برای همهٔ کارتابل‌ها یکی است. پیش از این
     هر کارتابل همان دوازده فایل را دوباره از ASSETS می‌گرفت — با ده
     کارتابل یعنی صد و بیست درخواست به‌جای دوازده، و هر درخواست یک
     سهم از بودجهٔ ورکر. حالا buildAllBackup یک حافظه می‌دهد و هر فایل
     یک بار خوانده می‌شود. */
  const cache = opts.cache || null;
  const grab = async path => {
    if (cache && cache.has(path)) return cache.get(path);
    let out = null;
    /* «/_a/…» فایلی روی دیسک نیست: همان CSS و جاوااسکریپتی است که این
       ورکر از خودِ صفحه بیرون کشیده و در حافظه نگه داشته. ASSETS
       پیدایش نمی‌کند و null برمی‌گرداند — بی‌صدا. نتیجه‌اش این بود که
       فایلِ HTMLِ پشتیبان بی هیچ استایل و اسکریپتی باز می‌شد. */
    const lifted = path.match(/^\/_a\/([A-Za-z0-9._-]+\.(css|js))$/);
    if (lifted) {
      const body = (lifted[2] === 'css' ? CSS_BLOBS : JS_BLOBS).get(lifted[1]);
      out = body === undefined ? null : new TextEncoder().encode(body);
    } else {
      try {
        const r = await env.ASSETS.fetch(assetReq(req, path));
        out = r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
      } catch (e) { out = null; }
    }
    if (cache) cache.set(path, out);
    return out;
  };

  const F = panel.folder;
  const SH = opts.sharedDir || '';

  /* صفحه را از همان کدی می‌گیریم که به مرورگر می‌دهد، نه با یک درخواستِ
     HTTP به آدرسِ خودمان. آن راه به مسیریابی و ریدایرکت وابسته بود و
     اگر یک روز عوض می‌شد، پشتیبان بی‌صدا بدونِ HTML می‌رفت. */
  /* پشتیبانِ بدونِ صفحه نصفه است. اگر صفحه ساخته نشد، دلیلش باید
     بیرون برود — پیش از این این‌جا بی‌صدا خالی می‌ماند و کاربر فقط
     می‌دید که «بعضی پوشه‌ها HTML ندارند». */
  let html = '', htmlErr = '';
  try {
    html = (await renderPanelPage(env, req, panel)) || '';
    if (!html) htmlErr = 'قالب یا یکی از پاره‌هایش خوانده نشد';
  } catch (e) { htmlErr = (e && e.message) || 'خطای ناشناخته'; }

  const extras = [];
  if (html) {
    /* دادهٔ کارتابل داخلِ خودِ صفحه می‌نشیند. تا حالا فایلِ پشتیبان خالی
       باز می‌شد و آدم باید می‌فهمید که باید «⬆ بازیابی» بزند و کدام
       فایل را بدهد — یعنی پشتیبانی که بدونِ راهنما باز نمی‌شد.
       «<» فرار داده می‌شود وگرنه یک </script> وسطِ داده صفحه را می‌بندد. */
    const seed = JSON.stringify({ stamp, state: st, db: database })
      .replace(/</g, '\\u003c');
    /* نسخهٔ داخل پشتیبان نباید سراغ سرور برود: نه ورود می‌خواهد و نه
       همگام‌سازی. بدون این پرچم، فایلِ بازشده روی سیستم منتظر جوابی
       می‌ماند که هیچ‌وقت نمی‌آید. */
    html = html.replace('<head>', () => '<head>\n<script>window.KARTABL_OFFLINE = true;\n' +
                        'window.KARTABL_SEED = ' + seed + ';<\/script>');

    /* ---------- صفحه را خودکفا کن ----------
       CSS و جاوااسکریپت برمی‌گردند داخلِ خودِ صفحه، همان‌جایی که پیش
       از «سبک‌سازی» بودند.

       چرا، با اینکه فایلِ کنارش هم کار می‌کرد: کسی که زیپ را باز
       می‌کند لازم نیست اول اکسترکتش کند. ویندوز اجازه می‌دهد فایلِ
       داخلِ زیپ را دوبار کلیک کنی و آن را تنها در یک پوشهٔ موقت باز
       می‌کند — بی هیچ‌کدام از فایل‌های کناری. آن‌وقت همان صفحهٔ
       بی‌استایل دوباره ظاهر می‌شود، این بار بی آنکه چیزی خراب باشد.
       پشتیبان نباید به این بستگی داشته باشد که آدم چطور بازش می‌کند.

       قلم و کتابخانهٔ نمودار همچنان فایلِ کنارند: درون‌خطی‌کردنشان
       (data:) حجم را چند برابر می‌کند و نبودنشان صفحه را ناخوانا
       نمی‌کند — قلم به Tahoma برمی‌گردد و نمودار نمی‌آید، ولی
       همه‌چیز خوانده می‌شود. اکسترکت که بشود، آن‌ها هم سرِ جایشان‌اند.

       اگر بلوکی پیدا نشد، ارجاعِ «/_a/…» سرِ جایش می‌ماند و پایین‌تر
       مثل هر فایلِ دیگری برداشته می‌شود — نرده، نه مسیرِ اصلی. */
    html = html.replace(/<link rel="stylesheet" href="\/_a\/([A-Za-z0-9._-]+\.css)">/g,
      (m, n) => { const b = CSS_BLOBS.get(n); return b === undefined ? m : '<style>\n' + b + '\n</style>'; });
    html = html.replace(/<script src="\/_a\/([A-Za-z0-9._-]+\.js)"[^>]*><\/script>/g,
      (m, n) => { const b = JS_BLOBS.get(n); return b === undefined ? m : '<script>\n' + b + '\n<\/script>'; });

    /* ---------- و بقیه‌اش هم داخلِ خودِ صفحه ----------
       مرحلهٔ قبل CSS و جاوااسکریپت را برگرداند داخل، ولی قلم و
       کتابخانهٔ نمودار را فایلِ کنار گذاشت. استدلالم این بود که
       «نبودنشان صفحه را ناخوانا نمی‌کند» — و در همان دقیقهٔ اول
       کسی پرسید «این چه قلمی است؟». درست هم بود: صفحه‌ای که با
       قلمِ پیش‌فرضِ ویندوز و سه نمودارِ «در حال بارگذاری» باز شود،
       همان حسِ خراب بودن را می‌دهد، چه فنی خراب باشد چه نباشد.

       پس هرچه صفحه لازم دارد می‌رود داخلش: قلم‌ها و تصویرها به شکلِ
       data:، و دو کتابخانه به شکلِ اسکریپتِ درون‌خطی. بعدش فایل به
       هیچ‌چیزِ کنارش بند نیست — از داخلِ زیپ، از دسکتاپ، از فلش،
       هر جا.

       «</script» در متنِ کتابخانه‌ها فرار داده می‌شود: داخلِ رشته‌های
       جاوااسکریپت چنین چیزی هست و بی فرار دادن، همان‌جا تگ بسته
       می‌شود و بقیهٔ فایل متنِ صفحه می‌شود. */
    const b64 = bytes => {
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000)
        s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(s);
    };
    const MIME = { woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml',
                   ico: 'image/x-icon', webp: 'image/webp', jpg: 'image/jpeg' };
    const inlined = new Map();
    const asData = async url => {
      if (inlined.has(url)) return inlined.get(url);
      const ext = (url.match(/\.([a-z0-9]+)$/i) || ['', ''])[1].toLowerCase();
      const bytes = MIME[ext] ? await grab(url) : null;
      const out = bytes ? 'data:' + MIME[ext] + ';base64,' + b64(bytes) : null;
      inlined.set(url, out);
      return out;
    };

    /* قلم و تصویر، هرجای صفحه که باشند */
    {
      const seen = new Set();
      for (const m of html.matchAll(/["'(](\/[A-Za-z0-9_./-]+\.(?:woff2|png|svg|ico|webp|jpg))["')]/g))
        seen.add(m[1]);
      for (const url of seen) {
        const d = await asData(url);
        if (d) html = html.split(url).join(d);
      }
    }

    /* نمودار و اکسل: هر دو «typeof X === undefined» را می‌سنجند و
       اگر از قبل تعریف شده باشد سراغِ شبکه نمی‌روند. */
    {
      let pre = '';
      for (const u of ['/v/chart.umd.min.js', '/v/xlsx.full.min.js']) {
        const bytes = await grab(u);
        if (!bytes) continue;
        pre += '<script>' + new TextDecoder().decode(bytes).split('</script').join('<\\/script') + '<\/script>\n';
      }
      /* تابع، نه رشته: در جایگزینِ رشته‌ای، «$&» و «$'» معنای ویژه
         دارند و جاوااسکریپتِ فشرده پر از «$» است. یک بار همین
         کتابخانهٔ اکسل را وسطِ کار قیچی کرد. */
      if (pre) html = html.replace('</head>', () => pre + '</head>');
    }

    /* فایل‌های همراه از خودِ صفحه درمی‌آیند، نه از یک فهرستِ دستی.
       فهرستِ دستی سایهٔ قالب بود و مثل هر سایه‌ای عقب می‌افتاد: یک بار
       با اسمِ ثابتِ «siamak» پشتیبانِ بقیه کتابخانه‌هایش را گم کرد، و
       لوگوی SLTech هم اصلاً در فهرست نبود و روی سیستم شکسته می‌ماند.
       حالا هر آدرسِ مطلقی که صفحه به آن تکیه دارد پیدا، برداشته و
       نسبی می‌شود — پس فایلِ تازه‌ای که فردا اضافه شود هم خودش می‌آید. */
    const wanted = new Map();          /* آدرسِ روی سرور → نامِ داخلِ زیپ */
    /* نقطه داخلِ نامِ فایل مجاز است: «icon-siamak.2.png» شمارهٔ نسخه را
       وسطِ نامش دارد و بدونِ این، همان لوگو از قلم می‌افتاد. */
    /* «/_a/k-it-….css» دو بخش دارد و در هیچ‌کدام از دو شاخهٔ قبلی
       نمی‌افتاد: نه زیرِ /v/ و /f/ است و نه یک نامِ تک‌بخشیِ ریشه. پس
       از ۳ آبان که CSS و JS از صفحه بیرون کشیده شدند، بی‌صدا از
       پشتیبان جا می‌ماند. */
    const ASSET = /(["'(])(\/_a\/[A-Za-z0-9_.-]+\.(?:css|js)|(?:\/[a-z0-9_-]{1,32})?\/(?:v|f)\/[A-Za-z0-9_.-]+|\/[A-Za-z0-9_.-]+\.(?:png|svg|ico|webp|js|css))(["')])/g;
    html = html.replace(ASSET, (m, open, url, close) => {
      /* نامِ کارتابل اگر جلوی /v/ یا /f/ چسبیده بود برداشته می‌شود:
         روی سرور هر دو به یک فایل می‌رسند، ولی کنارِ فایل فقط یکی. */
      const rel = url.replace(/^\/[a-z0-9_-]{1,32}(?=\/(?:v|f)\/)/, '').replace(/^\//, '');
      wanted.set('/' + rel, SH ? SH + '/' + rel : F + '/' + rel);
      /* «../_files/…» بعد از اکسترکت هم درست است، چون پوشهٔ مشترک
         کنارِ پوشهٔ همین کارتابل می‌نشیند. */
      return open + (SH ? '../' + SH + '/' + rel : rel) + close;
    });

    /* ---------- یک لایه عمیق‌تر ----------
       فایل‌های بیرون‌کشیده خودشان ارجاع دارند: CSS به پنج وزنِ فونت و
       لوگو، و JS به کتابخانهٔ نمودار و اکسل و چند اسکریپتِ کناری. آن
       ارجاع‌ها داخلِ همان فایل‌اند نه داخلِ HTML، پس بازنویسیِ بالا
       نمی‌بیندشان و فایلِ پشتیبان با CSSِ درست ولی بی‌فونت باز می‌شد.

       تا پیش از بیرون‌کشیدن، همهٔ این‌ها داخلِ خودِ صفحه بودند و همین
       الگو می‌گرفتشان. حالا یک بار هم روی خودِ فایل‌ها اجرا می‌شود.

       و پیشوندِ این دو یکی نیست، که یک بار گولم زد: نشانیِ داخلِ CSS
       نسبت به خودِ فایلِ CSS حل می‌شود (پس «../» یعنی پوشهٔ مشترک)،
       ولی نشانی‌ای که جاوااسکریپت در زمانِ اجرا می‌سازد نسبت به
       «سند» حل می‌شود — یعنی همان پیشوندی را می‌خواهد که خودِ HTML
       گرفت. با «../» کتابخانهٔ نمودار سر از کنارِ پوشهٔ کارتابل
       درمی‌آورد و پیدا نمی‌شد. */
    const rewritten = new Map();
    for (const [from, to] of [...wanted]) {
      if (!/^\/_a\//.test(from)) continue;
      const raw = await grab(from);
      if (!raw) continue;
      const css = from.endsWith('.css');
      rewritten.set(to, new TextDecoder().decode(raw).replace(ASSET, (m, open, url, close) => {
        const rel = url.replace(/^\/[a-z0-9_-]{1,32}(?=\/(?:v|f)\/)/, '').replace(/^\//, '');
        wanted.set('/' + rel, SH ? SH + '/' + rel : F + '/' + rel);
        const to2 = css ? '../' + rel : (SH ? '../' + SH + '/' + rel : rel);
        return open + to2 + close;
      }));
    }

    /* فروشگاه و کارتابل‌ها روی یک ورکرند ولی دو چیزِ جدا. هیچ فایلی از
       فروشگاه نباید داخلِ پشتیبانِ کارتابل برود. چون فهرست از خودِ
       صفحهٔ کارتابل درمی‌آید این عملاً ممکن نیست، ولی نرده‌اش گذاشته
       می‌شود تا اگر فردا قالب به چیزی از فروشگاه ارجاع داد، بی‌صدا
       همراهش نرود. */
    const SHOP_ONLY = /^\/(index\.html|admin\.js|og\.png|logo(-mark)?(-mono|-white)?\.svg)$/;
    for (const [from, to] of wanted) {
      if (SHOP_ONLY.test(from)) continue;
      /* هیچ اسکریپتِ بیرونی‌ای بار نمی‌شود: کتابخانه‌ها از قبل داخلِ
         صفحه‌اند و chat.js و sw.js و امثالشان در حالتِ آفلاین اصلاً
         صدا زده نمی‌شوند. نامشان فقط به‌عنوان رشته در کد مانده. */
      if (/\.js$/.test(from)) continue;
      /* نسخهٔ بازنویسی‌شده، نه خامِ روی سرور */
      if (rewritten.has(to)) { extras.push({ name: to, data: rewritten.get(to) }); continue; }
      const data = await grab(from);
      /* woff2 و png خودشان فشرده‌اند؛ دوباره فشردنشان فقط وقت می‌برد */
      if (data) extras.push({ name: to, data, store: /\.(woff2|png|webp|ico)$/.test(to) });
    }
  }

  const entries = [
    { name: F + '/' + panel.files.json, data: stateJson },
    { name: F + '/' + panel.files.xlsx, data: xlsx, store: true }  /* خودش زیپ است */
  ];
  if (html) { entries.push({ name: F + '/' + panel.files.html, data: html }); entries.push(...extras); }

  const counts = {
    months: Object.keys(st.monthsData || {}).length + (st.currentMonthKey ? 1 : 0),
    vault: !!(st.personalVault && st.personalVault.cipher),
    own: panel.counts(st, database)
  };
  if (opts.entriesOnly) return { entries, counts, html: !!html, htmlErr, updated };
  const zip = await makeZip(entries);
  return { zip, name: panel.zip(stamp), counts, html: !!html, htmlErr, updated };
}

/* ---------- فرستادن به ربات ----------
   ربات کارتابل از ربات فروشگاه جداست، پس توکن و شناسهٔ گفتگویش هم جداست.
   توکن در تنظیمات دیتابیس می‌نشیند، نه در مخزن گیت‌هاب — مخزن عمومی است. */

/* یکی برای هر سه کارتابل، مثل توکنِ ربات — یک کلید بس است */
const AI_KEY_SETTING = 'kartablAiKey';

/* آدرسِ پایهٔ ربات‌ها، در یک جا.
   روی کلادفلر همان آدرسِ خودشان است. روی سرورِ ایرانی، تلگرام بسته
   است و باید از یک رله رد شود؛ TG_BASE در تنظیمات همین را عوض می‌کند.
   پیش از این، آدرس چهار جای جدا نوشته شده بود و فقط یکی‌شان این
   تنظیم را می‌خواند — یعنی پشتیبان و «آزمایشِ ربات» مستقیم می‌رفتند و
   روی سرورِ ایران می‌شکستند. حالا همه از همین دو تابع می‌گذرند. */
export const tgBase   = () => globalThis.__TGBASE   || 'https://api.telegram.org';
export const baleBase = () => globalThis.__BALEBASE || 'https://tapi.bale.ai';

const TG = t => `${tgBase()}/bot${t}`;

export async function kartablBot(env) {
  return { token: await getSetting(env, 'kartablBotToken', ''),
           chat: await getSetting(env, 'kartablChatId', '') };
}

/* ---------- ربات‌های SLTech ----------
   پشتیبان و پیام‌ها به هر دو می‌روند: تلگرام و بله. تنظیماتشان از
   همان جایی می‌آید که پنل مدیر می‌نویسد.

   ربات قدیمیِ کارتابل هم اگر تنظیم باشد سرِ جایش می‌ماند، وگرنه با
   این تغییر پشتیبانِ کسی که هنوز تنظیمات تازه را پر نکرده قطع می‌شد. */
export const BOT_API = {
  telegram: t => `${tgBase()}/bot` + t,
  bale: t => `${baleBase()}/bot` + t
};

/* شناسهٔ گفتگو عددی است که تلگرام می‌فهمد، پس باید لاتین باشد. کادرش
   در پنل با data-ascii نشان شده، ولی اگر روزی مقداری با رقمِ فارسی
   ذخیره شده باشد، این‌جا هم برمی‌گردد — وگرنه ربات «chat not found»
   می‌دهد و پشتیبان بی‌صدا نمی‌رود. */
const chatId = v => latinNum(String(v == null ? '' : v)).replace(/\s+/g, '');

export async function siteBots(env) {
  const st = await getSetting(env, 'sltechSite', {}) || {};
  const out = [];
  /* نامِ فارسی همراهِ خودِ ربات می‌آید، نه جایی که پیام ساخته می‌شود:
     وقتی می‌خواهیم بگوییم «به کدام نرسید»، «telegram» جوابِ کسی را
     نمی‌دهد. دو رباتِ تلگرامی هم ممکن است باشد — رباتِ سایت و رباتِ
     قدیمیِ کارتابل — و باید از هم جدا شوند. */
  if (st.tgToken && st.tgChat)
    out.push({ kind: 'telegram', label: 'تلگرام',
               token: String(st.tgToken).trim(), chat: chatId(st.tgChat) });
  if (st.baleToken && st.baleChat)
    out.push({ kind: 'bale', label: 'بله',
               token: String(st.baleToken).trim(), chat: chatId(st.baleChat) });
  const old = await kartablBot(env);
  /* همان گفتگوی قبلی دوباره حساب نشود */
  if (old.token && old.chat &&
      !out.some(b => b.kind === 'telegram' && b.token === old.token && b.chat === chatId(old.chat)))
    out.push({ kind: 'telegram',
               label: out.some(b => b.kind === 'telegram') ? 'تلگرامِ قدیمی' : 'تلگرام',
               token: String(old.token).trim(), chat: chatId(old.chat) });
  return out;
}

/* یک پیام، به هر رباتی که تنظیم است. «ok» یعنی دست‌کم به یکی رسید —
   چون رسیدن به یکی از هیچ بهتر است و کاربر نباید بخاطر قطعیِ یکی از
   دو ربات پشتِ در بماند. */
export const botsReady = async env => (await siteBots(env)).length > 0;

/* ---------- چرا نرفت ----------
   «fetch failed» تمامِ چیزی است که Node می‌گوید و تقریباً هیچ است:
   قطعِ ارتباط، تمام‌شدنِ مهلت، DNS، و گواهیِ بد همه همین یک جمله را
   می‌دهند. علتِ واقعی زیرِ «cause» نشسته و ما ثبتش نمی‌کردیم — پس
   گزارشِ «تلگرام — fetch failed» ما را یک روز عقب انداخت.

   حالا کدِ زیرین هم می‌آید: ECONNRESET، UND_ERR_BODY_TIMEOUT،
   ETIMEDOUT — هرکدام یک تشخیصِ متفاوت است. */
function why(e) {
  var bits = [];
  var m = (e && e.message) || String(e);
  if (m) bits.push(m);
  var c = e && e.cause;
  for (var i = 0; i < 3 && c; i++) {
    var t = c.code || c.message || '';
    if (t && bits.indexOf(t) < 0) bits.push(t);
    c = c.cause;
  }
  return bits.join(' ← ');
}

export async function botMessage(env, text) {
  const bots = await siteBots(env);
  /* «تنظیم نشده» با «نپذیرفت» فرق دارد: اولی ۵۰۳ است و دومی ۵۰۲،
     و پیامشان هم به کاربر باید فرق کند. */
  if (!bots.length) return { ok: false, configured: false,
    error: 'هیچ رباتی تنظیم نشده. از پنل مدیر، «تنظیمات سایت» را پر کنید.' };
  const sent = [], failed = [];
  for (const bot of bots) {
    const body = { chat_id: bot.chat, text: bot.kind === 'bale' ? plainText(text) : text };
    if (bot.kind !== 'bale') body.parse_mode = 'HTML';
    try {
      const r = await fetch(`${BOT_API[bot.kind](bot.token)}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const d = await r.json().catch(() => ({}));
      /* نامِ خوانا، نه 'tg' و 'bale': این فهرست به صفحه می‌رسد و
         صفحه باید بتواند بگوید «به بله رفت»، نه «به bale رفت». */
      if (d.ok) sent.push(bot.label || bot.kind);
      else failed.push((bot.label || bot.kind) + ': ' + (d.description || 'نپذیرفت'));
    } catch (e) { failed.push((bot.label || bot.kind) + ': ' + why(e)); }
  }
  return sent.length ? { ok: true, to: sent, failed }
                     : { ok: false, error: failed.join(' — ') || 'هیچ رباتی نگرفت.' };
}

export async function tgMessage(token, chat, text) {
  try {
    const r = await fetch(`${TG(token)}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: String(chat), text, parse_mode: 'HTML' })
    });
    const d = await r.json().catch(() => ({}));
    return d.ok ? { ok: true } : { ok: false, error: d.description || 'تلگرام پیام را نپذیرفت.' };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

/* ---------- فرستادنِ یک فایل به ربات‌ها ----------
   این تابع یکی است و باید یکی بماند. پیش از این دو نسخه بود —
   یکی برای پشتیبانِ یک کارتابل و یکی برای پشتیبانِ همه — و وقتی
   مهلت و تلاشِ دوباره اضافه شد، فقط به یکی‌شان رسید. یعنی همان
   مسیری که هر شب کار می‌کند بی‌مهلت ماند.

   مهلت و تکرار از اندازه‌گیریِ روی سرورِ واقعی آمده‌اند: همان فایل
   یک بار در پنج ثانیه می‌رود و بار دیگر یک دقیقه هیچ جوابی نمی‌آید.
   نود ثانیه دو برابرِ بدترین زمانِ سالمی است که دیدیم.

   ردِ صریح تکرار نمی‌شود: «chat not found» یا توکنِ ردشده با تلاشِ
   دوم درست نمی‌شود و فقط وقت تلف می‌کند. */
export const SEND_TRY = 3, SEND_WAIT = 90000;

/* tries: چند بار تلاش. پیش‌فرض سه، ولی وقتی راهِ بهتری هست (تکه‌کردن)
   تکرارِ همان فایلِ بزرگ فقط وقت می‌برد و همان‌جا می‌افتد. */
async function sendDocToBots(bots, { zip, name, caption }, tries = SEND_TRY) {
  const sent = [], failed = [], okBots = [];
  for (const bot of bots) {
    const m = multipart({
      chat_id: bot.chat,
      caption: bot.kind === 'bale' ? plainText(caption) : caption,
      parse_mode: bot.kind === 'bale' ? null : 'HTML'
    }, { field: 'document', name, type: 'application/zip', data: zip });

    let lastErr = '';
    for (let n = 1; n <= tries; n++) {
      try {
        const r = await fetch(`${BOT_API[bot.kind](bot.token)}/sendDocument`,
          { method: 'POST', body: m.body, headers: m.headers,
            signal: AbortSignal.timeout(SEND_WAIT) });
        const d = await r.json().catch(() => ({}));
        if (d.ok) { sent.push(bot.label || bot.kind); okBots.push(bot); lastErr = ''; break; }
        lastErr = d.description || 'نپذیرفت';
        break;
      } catch (e) {
        const timedOut = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
        lastErr = (timedOut ? 'جوابی نیامد (' + (SEND_WAIT / 1000) + ' ثانیه)' : why(e)) +
                  (n > 1 ? ' — تلاشِ ' + n : '');
        if (n < tries) await new Promise(r2 => setTimeout(r2, 2000 * n));
      }
    }
    if (lastErr) failed.push((bot.label || bot.kind) + ' — ' + lastErr);
  }
  return { sent, failed, okBots };
}

/* ==================== وقتی آپلود اصلاً ممکن نیست ====================

   اندازه گرفتیم: از این سرور، بدنهٔ تا ۸ کیلوبایت در ۰٫۲ ثانیه بیرون
   می‌رود و ۶۴ کیلوبایت بعد از ۱۵ ثانیه با ECONNRESET می‌افتد. هشت
   کیلوبایت تقریباً همان چیزی است که در اولین پنجرهٔ TCP یک‌جا بیرون
   می‌رود بی‌آنکه منتظرِ جوابِ آن‌طرف بماند. از آن بالاتر باید منتظر
   بماند، و جواب نمی‌آید.

   یعنی مسیرِ آپلود به بیرون بسته است. نه توکن، نه رله، نه حجمِ زیپ:
   هیچ‌کدام از این‌ها را نمی‌شود طوری تغییر داد که ۶٫۷ مگابایت —
   یا حتی ۶۴ کیلوبایت — از این خط رد شود.

   ولی تلگرام راهِ دیگری دارد: در sendDocument به‌جای خودِ فایل
   می‌شود یک نشانی داد، و آن‌وقت سرورهای تلگرام خودشان فایل را
   برمی‌دارند. سهمِ سرورِ ما می‌شود یک POSTِ دویست بایتی — خیلی
   پایین‌تر از همان هشت کیلوبایت.

   هزینه‌اش این است که فایل باید برای مدتی از بیرون قابلِ برداشتن
   باشد. پس:

     • نشانی با ۳۲ بایتِ تصادفی ساخته می‌شود (۲۵۶ بیت)
     • ده دقیقه بیشتر زنده نیست
     • با اولین برداشت پاک می‌شود
     • هیچ فهرستی از پیوندها جایی نشان داده نمی‌شود

   این یک معامله است و پنهانش نمی‌کنم: در آن پنجرهٔ کوتاه، هرکس
   نشانیِ کامل را داشته باشد می‌تواند یک بار فایل را بردارد. حدسش
   عملاً ممکن نیست، ولی «عملاً ممکن نیست» با «ممکن نیست» فرق دارد.
   در مقابلش این است که پشتیبان اصلاً به تلگرام نرسد. */
export const BK_ONCE = 'bkOnce:';
const ONCE_LIFE = 10 * 60 * 1000;

export async function putOnceLink(env, name, zip) {
  const raw = new Uint8Array(32);
  crypto.getRandomValues(raw);
  const token = [...raw].map(b => b.toString(16).padStart(2, '0')).join('');
  /* base64 چون تنظیمات متن نگه می‌دارد، نه بایت. */
  let bin = '';
  const u8 = new Uint8Array(zip);
  for (let i = 0; i < u8.length; i += 8192)
    bin += String.fromCharCode(...u8.subarray(i, Math.min(i + 8192, u8.length)));
  await setSetting(env, BK_ONCE + token,
    { name, exp: Date.now() + ONCE_LIFE, b64: btoa(bin) });
  return token;
}

/* برداشتن: یک بار، و همان یک بار هم اگر منقضی نشده باشد. */
export async function takeOnceLink(env, token) {
  if (!/^[0-9a-f]{64}$/.test(String(token || ''))) return null;
  const v = await getSetting(env, BK_ONCE + token, null);
  if (!v) return null;
  /* پیش از هر چیز پاکش می‌کنیم: اگر دو درخواست هم‌زمان بیایند، فقط
     یکی‌شان فایل را می‌گیرد. */
  await setSetting(env, BK_ONCE + token, null).catch(() => {});
  if (!v.exp || v.exp < Date.now()) return null;
  const bin = atob(v.b64 || '');
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return { name: v.name, zip: out };
}

/* ---------- وقتی فایلِ یک‌جا از خطِ بیرون رد نمی‌شود ----------

   گزارشِ واقعی: «بک آپ به تلگرام ارسال نمیشه». بله همان فایل را
   می‌گرفت و تلگرام نه — با «fetch failed ← ECONNRESET» بعد از سه
   تلاش، روی ۶٫۷ مگابایت.

   دلیلش توکن نبود و رله هم نبود: بله داخلِ ایران است و تلگرام از
   پشتِ یک خطِ بیرونی می‌رود. آپلودِ چندمگابایتیِ بلند روی آن خط
   وسطِ کار بریده می‌شود، و هر سه تلاش هم همان‌جا می‌افتند چون هر
   سه همان حجم را دوباره می‌فرستند.

   یک راه این بود که زیپ را کوچک کنیم — کتابخانه‌ها و قلم‌ها در هر
   کارتابل تکرار شده‌اند و پوشهٔ مشترک حجم را نصف می‌کرد. امتحانش
   کردم و آزمونِ bkhtml جلویش را گرفت، به‌حق: صفحه‌ها عمداً خودبسنده‌اند
   تا بشود فایلِ داخلِ زیپ را مستقیم باز کرد، بی اکسترکت. کپشنِ
   خودِ پشتیبان هم همین را وعده می‌دهد.

   پس فایل کوچک نمی‌شود؛ تکه می‌شود. هر کارتابل پشتیبانِ خودش را
   دارد — یک‌ششمِ حجم — و همان خطی که ۶٫۷ مگابایت را نمی‌برد، یک
   مگابایت را می‌برد. اگر یکی‌شان هم نرسید، بقیه رسیده‌اند؛ که از
   هیچ‌رسیدن خیلی بهتر است. */
const BIG_FAIL = /fetch failed|ECONNRESET|ETIMEDOUT|EPIPE|ECONNABORTED|socket|جوابی نیامد|Entity Too Large|\b413\b/i;

/* بودجهٔ زمانی. این تابع از دلِ یک درخواستِ HTTP صدا زده می‌شود و
   آن‌طرفش یک مرورگر منتظر است. بارِ اول بی‌بودجه نوشتمش و همین شد:
   شش آپلود که هرکدام سه بار تلاش می‌کرد، مرورگر وسطش قطع کرد و
   سرور خطای «Cannot pipe to a closed or destroyed stream» داد —
   یعنی کار شاید هم پیش می‌رفت، ولی کسی جوابش را نمی‌دید.

   حالا هر کارتابل یک تلاش دارد و کلِ کار سقفِ زمانی. هرچه در این
   مهلت رسید، رسیده؛ بقیه در نوبتِ بعدیِ شبانه می‌روند. */
const SPLIT_BUDGET = 150000;

/* فرستادن با نشانی: سهمِ ما یک POSTِ کوچک است و فایل را خودِ
   تلگرام برمی‌دارد. بله این را ندارد، پس فقط برای تلگرام. */
async function sendByLink(env, bot, zip, name, caption) {
  const base = env.PANEL_HOST ? 'https://' + String(env.PANEL_HOST).replace(/^https?:\/\//, '') : '';
  if (!base) return { ok: false, error: 'نشانیِ سایت تنظیم نشده (PANEL_HOST)' };
  /* سقفِ خودِ تلگرام برای فایلی که با نشانی می‌گیرد ۲۰ مگابایت است. */
  if (zip.length > 20 * 1024 * 1024)
    return { ok: false, error: 'برای پیوند هم بزرگ است (' +
                               faDigits(Math.round(zip.length / 1024 / 1024)) + ' مگابایت)' };
  let token;
  try { token = await putOnceLink(env, name, zip); }
  catch (e) { return { ok: false, error: 'پیوند ساخته نشد: ' + ((e && e.message) || 'نشد') }; }
  const link = base + '/bk/' + token;
  try {
    const r = await fetch(`${BOT_API[bot.kind](bot.token)}/sendDocument`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: String(bot.chat), document: link,
                             caption: caption.slice(0, 1024), parse_mode: 'HTML' }),
      signal: AbortSignal.timeout(SEND_WAIT)
    });
    const d = await r.json().catch(() => ({}));
    if (d && d.ok) return { ok: true };
    return { ok: false, error: (d && d.description) || ('HTTP ' + r.status) };
  } catch (e) {
    return { ok: false, error: ((e && e.message) || 'نشد') +
                               (e && e.cause && e.cause.code ? ' ← ' + e.cause.code : '') };
  }
}

async function sendSplitToBot(env, req, bot, parts, note) {
  const good = [], bad = [], until = Date.now() + SPLIT_BUDGET;
  for (const x of parts) {
    if (Date.now() > until) { bad.push(x.panel.title); continue; }
    try {
      const { zip, name } = await buildKartablBackup(env, req, x.panel);
      const caption =
        `🗂 <b>پشتیبان ${x.panel.title}</b>${note ? ' — ' + note : ''}\n` +
        `${faDigits(Math.round(zip.length / 1024))} کیلوبایت\n\n` +
        `فایلِ یک‌جا از خط رد نشد، پس هر کارتابل جدا می‌آید. ` +
        `صفحهٔ HTMLِ داخلش را باز کن — پُر و آفلاین بالا می‌آید.`;
      const r = await sendDocToBots([bot], { zip, name, caption }, 1);
      (r.sent.length ? good : bad).push(x.panel.title);
    } catch (e) {
      bad.push(x.panel.title);
    }
  }
  return { good, bad };
}

export async function sendKartablBackup(env, req, panel, note = '') {
  const bots = await siteBots(env);
  if (!bots.length) return { ok: false,
    error: 'هیچ رباتی تنظیم نشده. از پنل مدیر، سربرگ «تنظیمات سایت»، توکن و شناسهٔ گفتگو را بگذارید.' };

  const { zip, name, counts, html } = await buildKartablBackup(env, req, panel);
  const own = Object.entries(counts.own).map(([k, v]) => `${faDigits(v)} ${k}`).join(' · ');
  const caption =
    `🗂 <b>پشتیبان ${panel.title}</b>${note ? ' — ' + note : ''}\n` +
    `${own} · ${faDigits(counts.months)} ماه\n` +
    `حجم: ${faDigits(Math.round(zip.length / 1024))} کیلوبایت\n\n` +
    `داخل زیپ: فایل داده، فایل اکسل${html ? '، و خودِ صفحهٔ کارتابل' : ''}.\n` +
    (counts.vault ? 'بخش شخصی رمزنگاری‌شده داخلش هست — با رمز خودش باز می‌شود.\n' : '') +
    (html
      /* دیگر «بازیابی بزن» نمی‌گوید: داده داخلِ خودِ صفحه است و همان
         بار اول پُر باز می‌شود. گفتنِ کارِ اضافه‌ای که لازم نیست، آدم
         را دنبالِ نخود سیاه می‌فرستد. */
      ? 'فایلِ HTML داخلِ زیپ را باز کن — پُر و آفلاین بالا می‌آید، بدون اینترنت و بدون رمز. اکسترکت هم لازم نیست.'
      : '⚠️ این بار صفحهٔ کارتابل داخلِ زیپ نیست. برای برگرداندن: صفحه را باز کن و «⬆ بازیابی» را با فایل JSON بزن.');

  /* به هر ربات جداگانه. اگر یکی نگرفت، آن یکی نباید قربانی شود —
     پشتیبانی که به یک جا رسیده باشد از هیچ بهتر است. */
  const { sent, failed, okBots } = await sendDocToBots(bots, { zip, name, caption });
  if (!sent.length) {
    /* با « — » به هم می‌چسبیدند و از «تلگرام — chat not found — بله —
       chat not found» کسی سر در نمی‌آورد کدام جمله مالِ کدام ربات است. */
    const error = failed.join(' / ') || 'هیچ رباتی نگرفت.';
    /* بی این سطر، شکستِ کامل هیچ‌جا ثبت نمی‌شد و نشانِ سبزِ نوبتِ قبل
       سرِ جایش می‌ماند — یعنی جدولِ پنل می‌گفت پشتیبان رفته، در حالی
       که نرفته بود. خبرِ سوخته از بی‌خبری بدتر است. */
    await setSetting(env, panel.keys.last,
      { at: Date.now(), ok: false, error, failed }).catch(() => {});
    await tellBackupFailed(env, error, panel.title);
    return { ok: false, error };
  }
  await setSetting(env, panel.keys.last,
    { at: Date.now(), size: zip.length, ok: true, partial: failed.length > 0,
      to: sent, failed });
  /* پشتیبانِ همگانی وقتی فقط به بخشی از ربات‌ها می‌رسید خبر می‌داد،
     این یکی نه — و این‌جا همان‌قدر مهم است: کسی که دکمهٔ پشتیبان را
     زده، پیامِ موفقیت را در یک کانال می‌بیند و خیالش راحت می‌شود،
     بی‌آنکه بداند کانالِ دیگر نگرفته. */
  if (failed.length) await tellBackupPartial(env, okBots, failed, panel.title);
  return { ok: true, partial: failed.length > 0, size: zip.length, name, counts, to: sent, failed };
}

/* بله تگ‌های HTML را نمی‌فهمد و خودشان را نشان می‌دهد. */
function plainText(t) {
  return String(t || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/* هر شب همراه پشتیبان فروشگاه صدا زده می‌شود — برای هر دو کارتابل */
/* ---------- پشتیبانِ همهٔ کارتابل‌ها در یک زیپ ----------
   یک فایل، و داخلش یک پوشه به نامِ هر کارتابل. فایل‌های مشترک — فونت،
   کتابخانهٔ نمودار، آیکن — یک بار در «_files» می‌نشینند و هر پوشه از
   کنارِ خودش به آن‌ها اشاره می‌کند؛ وگرنه با چند کارتابل، زیپ چند
   برابر می‌شد بدونِ اینکه چیزِ تازه‌ای داخلش باشد.

   کارتابلِ غیرفعال داخلش نمی‌رود. اگر ساختنِ یکی‌شان نشد، بقیه
   می‌روند و همان یکی در «راهنما.txt» گزارش می‌شود — پشتیبانی که
   نُه‌دهمش رسیده باشد از هیچ بهتر است. */
export async function buildAllBackup(env, req) {
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const byName = new Map();      /* نامِ داخلِ زیپ → فایل، برای یکی‌کردنِ مشترک‌ها */
  const parts = [], failed = [];

  /* فونت و کتابخانهٔ نمودار برای همهٔ کارتابل‌ها یکی است: یک بار خوانده
     می‌شود، نه یک بار برای هر کدام. با ده کارتابل این صد و هشت درخواستِ
     تکراری کم می‌کند، و هر درخواست یک سهم از بودجهٔ ورکر است. */
  const cache = new Map();
  for (const panel of await allPanels(env)) {
    if (panel.disabled) continue;
    try {
      const r = await buildKartablBackup(env, req, panel,
        { sharedDir: '_files', entriesOnly: true, cache });
      for (const e of r.entries) if (!byName.has(e.name)) byName.set(e.name, e);
      parts.push({ panel, counts: r.counts, html: r.html, htmlErr: r.htmlErr });
    } catch (e) {
      failed.push(panel.title + ' (' + (e.message || 'نشد') + ')');
    }
  }
  if (!parts.length) return { error: failed.length ? failed.join(' — ') : 'هیچ کارتابلِ فعالی نیست.' };

  const lines = [
    'پشتیبانِ کارتابل‌های SLTech — ' + stamp.replace(/-/g, ':').replace(/^(.{10}):/, '$1 '),
    '',
    'هر پوشه مالِ یک کارتابل است. داخلِ هر پوشه فایل داده (JSON)، فایل',
    'اکسل، و خودِ صفحهٔ کارتابل (HTML) هست. زیپ را اکسترکت کنید و فایلِ',
    'HTML را باز کنید — پُر و آفلاین بالا می‌آید، بدون اینترنت و بدون رمز.',
    '',
    'پوشهٔ «_files» فایل‌های مشترک است (فونت و کتابخانهٔ نمودار). پاکش',
    'نکنید، وگرنه صفحه‌ها بدون فونت و نمودار باز می‌شوند.',
    ''
  ];
  for (const x of parts) {
    const own = Object.entries(x.counts.own).map(([k, v]) => v + ' ' + k).join(' · ');
    lines.push('• ' + x.panel.folder + '/  — ' + x.panel.title);
    lines.push('    ' + own + ' · ' + x.counts.months + ' ماه' +
               (x.counts.vault ? ' · بخش شخصیِ رمزدار' : '') +
               (x.html ? '' : ' · ⚠ بدونِ صفحهٔ HTML' +
                              (x.htmlErr ? ' (' + x.htmlErr + ')' : '')));
  }
  if (failed.length) {
    lines.push('', '⚠ این کارتابل‌ها ساخته نشدند:');
    for (const f of failed) lines.push('  • ' + f);
  }
  byName.set('راهنما.txt', { name: 'راهنما.txt', data: lines.join('\n') });

  const zip = await makeZip([...byName.values()]);
  return { zip, name: 'sltech-backup-' + stamp + '.zip', parts, failed, stamp };
}

/* آخرین تلاشِ پشتیبانِ همگانی — موفق یا ناموفق — یک‌جا ثبت می‌شود.
   پیش از این، سه راهِ خروج بی‌صدا بود: ربات تنظیم نبود، زیپ ساخته
   نمی‌شد، یا استثنایی می‌افتاد. هر سه چیزی ننوشته برمی‌گشتند و کسی
   خبردار نمی‌شد که پشتیبان نرفته. */
export const BK_LAST = 'kartablBackupAll';

async function markBackup(env, v) {
  try { await setSetting(env, BK_LAST, v); } catch (e) { /* ثبت نشد، ولی کار متوقف نشود */ }
  return v;
}

/* وقتی پشتیبان نمی‌رود، دست‌کم خبرش برود. متنِ کوتاه سبک است و
   همان‌جایی می‌رسد که خودِ پشتیبان قرار بود برسد. */
async function tellBackupFailed(env, why, note) {
  try {
    const bots = await siteBots(env);
    for (const bot of bots) {
      const text = '⚠️ پشتیبانِ کارتابل‌ها فرستاده نشد' + (note ? ' (' + note + ')' : '') +
                   '\n\n' + why;
      await fetch(`${BOT_API[bot.kind](bot.token)}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: bot.chat, text })
      }).catch(() => {});
    }
  } catch (e) { /* اگر خبر هم نرفت، ثبتِ بالا سرِ جایش هست */ }
}

/* پشتیبان رفت، ولی نه به همه‌جا.
   تا امروز این حالت بی‌صدا بود: کد فقط وقتی شکست اعلام می‌کرد که
   هیچ رباتی نگیرد، پس اگر بله می‌گرفت و تلگرام نه، همه‌چیز سبز بود و
   کسی که در تلگرام نگاه می‌کرد چیزی نمی‌دید. حالا همان‌هایی که گرفتند
   خبر می‌دهند کدام نگرفت — فرستادن به رباتِ خراب فایده‌ای ندارد. */
async function tellBackupPartial(env, okBots, bad, note) {
  if (!okBots.length || !bad.length) return;
  const text = '⚠️ پشتیبان به همهٔ ربات‌ها نرسید' + (note ? ' (' + note + ')' : '') +
    '\n\nرسید به: ' + okBots.map(b => b.label || b.kind).join('، ') +
    '\nنرسید به: ' + bad.join('\n            ') +
    '\n\nفایل سالم است و همین‌جا فرستاده شد؛ فقط آن یکی نگرفت. ' +
    'اگر تکرار شد، توکن و شناسهٔ گفتگویش را در «تنظیمات سایت» ببینید.';
  for (const bot of okBots) {
    await fetch(`${BOT_API[bot.kind](bot.token)}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: bot.chat, text })
    }).catch(() => {});
  }
}

export async function sendAllBackup(env, req, note = '') {
  const at = Date.now();
  const bots = await siteBots(env);
  /* کدام پیام‌رسان اصلاً تنظیم نشده.

     تا امروز پنل فقط می‌گفت کدام ربات «نگرفت» — یعنی ربات‌هایی که
     در فهرست بودند و ارسال به آن‌ها شکست خورد. رباتی که اصلاً در
     فهرست نبود، سکوت بود: اگر توکن یا شناسهٔ تلگرام پاک می‌شد،
     پشتیبان هر شب فقط به بله می‌رفت، «موفق» ثبت می‌شد، و کسی که
     در تلگرام منتظرِ فایل بود هیچ‌وقت نمی‌فهمید چرا نمی‌آید.

     حالا نبودن هم ثبت می‌شود. */
  const LABEL = { telegram: 'تلگرام', bale: 'بله' };
  const missing = Object.keys(LABEL)
    .filter(k => !bots.some(b => b.kind === k))
    .map(k => LABEL[k]);
  if (!bots.length) {
    const error = 'هیچ رباتی تنظیم نشده. از پنل مدیر، سربرگ «تنظیمات سایت»، توکن و شناسهٔ گفتگو را بگذارید.';
    await markBackup(env, { at, ok: false, error, note });
    return { ok: false, error };
  }

  const built = await buildAllBackup(env, req);
  if (built.error) {
    await markBackup(env, { at, ok: false, error: built.error, note });
    await tellBackupFailed(env, built.error, note);
    return { ok: false, error: built.error };
  }
  const { zip, name, parts, failed } = built;

  const caption =
    `🗂 <b>پشتیبانِ کارتابل‌های SLTech</b>${note ? ' — ' + note : ''}\n` +
    `${faDigits(parts.length)} کارتابل · ${faDigits(Math.round(zip.length / 1024))} کیلوبایت\n\n` +
    parts.map(x => `• ${x.panel.title}${x.html ? '' : ' ⚠ بدونِ HTML'}`).join('\n') +
    (parts.some(x => !x.html)
      ? `\n\n⚠️ صفحهٔ HTML ` +
        (parts.filter(x => !x.html).length === 1 ? 'این یکی' : 'این‌ها') + ` ساخته نشد: ` +
        parts.filter(x => !x.html)
          .map(x => x.panel.title + (x.htmlErr ? ' — ' + x.htmlErr : '')).join(' / ')
      : '') +
    (failed.length ? `\n\n⚠️ ساخته نشد: ${failed.join(' — ')}` : '') +
    `\n\nداخلِ زیپ یک پوشه برای هر کارتابل است. فایلِ HTML هر پوشه را ` +
    `باز کن — پُر و آفلاین بالا می‌آید، بدون اینترنت و بدون رمز. اکسترکت هم لازم نیست.`;

  /* همان تابعی که پشتیبانِ تکی استفاده می‌کند — با مهلت و تلاشِ
     دوباره. این‌جا مهم‌تر است، چون همین مسیر است که هر شب می‌رود. */
  /* اگر بیش از یک کارتابل هست، تکه‌کردن در دسترس است — پس فایلِ
     بزرگ یک بار امتحان می‌شود، نه سه بار. سه تلاشِ یک فایلِ هفت
     مگابایتی روی خطی که همان را نمی‌برد، سه برابرِ همان شکست است. */
  const canSplit = parts.length > 1;
  const r0 = await sendDocToBots(bots, { zip, name, caption },
                                 canSplit ? 1 : SEND_TRY);
  const sent = r0.sent, okBots = r0.okBots;
  let bad = r0.failed;

  /* رباتی که فایل را نگرفت و دلیلش «خط برید» بود، نه «گفتگو پیدا
     نشد»: همان را تکه‌تکه می‌فرستیم. برای «گفتگو پیدا نشد» تکه‌تکه
     هم جواب نمی‌دهد و فقط شش برابر وقت می‌گیرد. */
  const split = [], byLinkErr = [];
  for (const bot of bots) {
    if (okBots.includes(bot)) continue;
    const lbl = bot.label || bot.kind;
    const line = bad.find(f => f.startsWith(lbl + ' —'));
    if (!line || !BIG_FAIL.test(line) || parts.length < 2) continue;

    /* اول راهِ ارزان: نشانی بده، خودش بردارد. اگر این بگیرد، نه
       تکه‌کردن لازم است نه آپلودی در کار است.

       فقط تلگرام این را دارد؛ بله در sendDocument نشانی نمی‌پذیرد. */
    if (bot.kind === 'telegram') {
      const r1 = await sendByLink(env, bot, zip, name, caption);
      if (r1.ok) {
        bad = bad.filter(f => f !== line);
        sent.push(lbl + ' (با پیوند)');
        okBots.push(bot);
        split.push({ to: lbl, byLink: true, sent: parts.length, of: parts.length });
        continue;
      }
      /* نگرفت — دلیلش ثبت می‌شود و می‌رویم سراغِ تکه‌تکه. */
      byLinkErr.push(lbl + ' — ' + r1.error);
    }

    const r2 = await sendSplitToBot(env, req, bot, parts, note);
    split.push({ to: lbl, sent: r2.good.length, of: parts.length });
    if (r2.good.length === parts.length) {
      /* همه رسید — دیگر «نرسید» نیست. */
      bad = bad.filter(f => f !== line);
      sent.push(lbl + ' (تکه‌تکه)');
      okBots.push(bot);
    } else if (r2.good.length) {
      bad = bad.map(f => f === line
        ? lbl + ' — یک‌جا نرفت؛ تکه‌تکه ' + faDigits(r2.good.length) +
          ' از ' + faDigits(parts.length) + ' کارتابل رسید (نرسید: ' + r2.bad.join('، ') + ')'
        : f);
    }
  }
  /* هر کارتابل وضعیتِ خودش را نگه می‌دارد، تا پنل مثل قبل بتواند
     بگوید آخرین پشتیبانِ هرکدام کِی رفت. همان «at»ِ ابتدای تلاش، تا
     ثبتِ هر کارتابل و ثبتِ کلی یک زمان داشته باشند. */
  for (const x of parts)
    await setSetting(env, x.panel.keys.last,
      sent.length ? { at, size: zip.length, ok: true, partial: bad.length > 0,
                      to: sent, failed: bad, all: true }
                  : { at, ok: false, error: bad.join(' — ') || 'هیچ رباتی نگرفت.' });
  /* کدام کارتابل صفحه نگرفت — در خودِ پاسخ، نه فقط در کپشنِ ربات.
     تا وقتی این فقط داخلِ کپشن بود، تنها راهِ فهمیدنش این بود که کسی
     پیامِ ربات را بخواند؛ آزمون هم نمی‌توانست ببیندش. */
  const noHtml = parts.filter(x => !x.html).map(x => x.panel.title);
  if (!sent.length) {
    const error = bad.join(' — ') || 'هیچ رباتی نگرفت.';
    await markBackup(env, { at, ok: false, error, note, size: zip.length,
                            count: parts.length, missing });
    await tellBackupFailed(env, error, note);
    return { ok: false, error, noHtml };
  }
  /* «نیمه» یعنی رفت ولی نه به همه‌جا — نه موفقِ تمام است نه ناموفق،
     و پنل و آزمون باید بتوانند همین را ببینند، نه اینکه از خالی نبودنِ
     failed حدسش بزنند. */
  const partial = bad.length > 0;
  await markBackup(env, { at, ok: true, partial, note, size: zip.length, name,
                          count: parts.length, to: sent, failed: bad, missing, split,
                          byLinkErr, noHtml });
  if (partial) await tellBackupPartial(env, okBots, bad, note);
  return { ok: true, partial, size: zip.length, name, count: parts.length,
           to: sent, failed: bad, missing, split, byLinkErr, noHtml };
}

/* چهار نوبت در شبانه‌روز، هر شش ساعت. نامِ نوبت از ساعتِ تهران
   می‌آید نه گرینویچ، چون همان است که در پیام دیده می‌شود. */
/* نامِ نوبت. چهار اسم برای چهار نوبت بس بود؛ حالا بیست‌وچهارتاست و
   اسم‌های «صبح» و «ظهر» دیگر چیزی را روشن نمی‌کنند. ساعتِ تهران را
   می‌نویسیم که بشود دو نسخهٔ پشتِ هم را از هم جدا کرد.

   نوبت‌ها سرِ دقیقهٔ سیِ گرینویچ‌اند و تهران ۳:۳۰ جلوتر است، پس
   ساعتِ H گرینویچ می‌شود سرِ ساعتِ H+4 تهران. */
const slotName = slot => {
  const h = Number(slot);
  if (!Number.isInteger(h) || h < 0 || h > 23) return String(slot || '');
  const t = String((h + 4) % 24).padStart(2, '0') + ':00';
  return t.replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
};

export async function nightlyKartablBackup(env, slot) {
  /* ورکر در cron درخواستی ندارد، ولی برای گرفتن فایل HTML از ASSETS یک
     Request لازم است. یکی می‌سازیم. */
  const req = new Request('https://' + (env.PANEL_HOST || env.PUBLIC_HOST || 'sltech.ir') + '/');
  const when = slot ? slotName(slot) : '';
  const note = 'خودکار' + (when ? ' — ' + when : '');
  /* استثنا هم باید همان‌قدر دیده شود که «نپذیرفت»: پیش از این این‌جا
     بی‌صدا به یک شیء تبدیل می‌شد و دور ریخته می‌شد. */
  const r = await sendAllBackup(env, req, note).catch(async e => {
    const error = e && e.message ? e.message : 'خطای ناشناخته';
    await markBackup(env, { at: Date.now(), ok: false, error, note });
    await tellBackupFailed(env, error, note);
    return { ok: false, error };
  });
  /* خروجی به بالا می‌رود تا نوبت را در صورتِ شکست آزاد کند */
  return r;
}

/* ---------- مسیرها ---------- */

/* مقایسهٔ دو رشته در زمانِ ثابت. مقایسهٔ معمولی سرِ اولین حرفِ ناجور
   برمی‌گردد، و همان تفاوتِ زمان کافی است تا کسی کلید را حرف‌به‌حرف
   حدس بزند. */
/* اشتراک‌هایی که این کارتابل باید ببیند، با هر چیزی که برای نشان
   دادنشان لازم است: نامِ مسیرِ گروه و نامِ صاحبِ بخش.

   یک تابع، چون هم فهرستِ نوار از این‌جا می‌آید و هم نگهبانِ هر
   درخواستِ داده — دو جا نوشتنش یعنی یک روز یکی‌شان سخت‌گیرتر از آن
   یکی می‌شود. */
async function myShares(env, panel) {
  const orgs = await orgsOf(env, panel.id);
  if (!orgs.length) return [];
  const rows = await sharesFor(env, panel.id, orgs);
  if (!rows.length) return [];
  const [list, panels] = await Promise.all([orgList(env), allPanels(env)]);
  const nameOf = {};
  for (const x of panels) nameOf[x.slug] = x.name;
  return rows
    /* کارتابلی که پاک شده، بخشش هم نیست. ردیفِ اشتراکش بی‌صاحب
       می‌ماند ولی در نوارِ کسی ظاهر نمی‌شود. */
    .filter(r => nameOf[r.owner] !== undefined)
    .map(r => ({ id: r.id, owner: r.owner, ownerName: nameOf[r.owner] || r.owner,
                 view: r.view, org: r.org, orgPath: pathOf(list, r.org), w: !!r.w,
                 spec: specOf(r.view) }))
    .filter(r => r.spec);
}

export async function handleKartabl(env, req, panel, p, m, body, helpers) {
  const { rateLimit, clientIp } = helpers;

  /* ورود */
  if (p === '/login' && m === 'POST') {
    /* پنجره کوتاه است و نه بلند: پیشترش ده تلاش در ربعِ ساعت بود،
       یعنی کسی که رمزش را چندبار غلط می‌زد تا پانزده دقیقه بیرون
       می‌ماند — و آن آدم تقریباً همیشه خودِ صاحبِ کارتابل است، نه
       مهاجم. حالا سی ثانیه، و پیام هم می‌گوید چند ثانیه.
       جلوی حدسِ پیاپی را دو چیزِ دیگر می‌گیرد که سرِ جایشان‌اند:
       مکثِ خودِ PBKDF2، و سقفِ ساعتی که پایین است و دستِ یک آدمِ
       معمولی هیچ‌وقت به آن نمی‌رسد. */
    const rl = await rateLimit(env, `${panel.id}-login:` + clientIp(req), 6, 30);
    if (!rl.ok) return bad(waitMsg(rl.retry), 429);
    const rlh = await rateLimit(env, `${panel.id}-loginh:` + clientIp(req), 150, 3600);
    if (!rlh.ok) return bad('تلاش بیش از حد. یک ساعت دیگر.', 429);
    /* نمایشی: رمز ندارد. سقفِ تلاش بالاست و می‌ماند — یک آدرسِ بی‌رمز
       نباید راهی برای خسته کردنِ سرور باشد. */
    if (isDemo(panel)) {
      return json({ ok: true, demo: true, lastLogin: 0 }, 200,
        { 'Set-Cookie': cookieHeader(panel, await makeSession(env, panel, 1, req), 1) });
    }
    const typed = String(body.password || '');
    const stored = await getSetting(env, panel.keys.pass, '');
    const check = await checkPassword(typed, stored);
    /* رمزِ فقط‌خواندنی فقط وقتی امتحان می‌شود که رمزِ اصلی نخورده
       باشد. ترتیبش مهم است: اگر برعکس بود و کسی هر دو را یکی
       می‌گذاشت، خودِ صاحبِ کارتابل هم خواننده می‌شد. */
    let ro = false;
    if (!check.ok && check.status === 401) {
      const roStored = await getSetting(env, roPassKey(panel), '');
      if (roStored) {
        const roCheck = await checkPassword(typed, roStored);
        if (roCheck.ok) ro = true;
      }
    }
    if (!check.ok && !ro) {
      /* ۵۰۳ و ۵۰۰ یعنی ایرادِ خودِ سرور، نه رمزِ غلط — آن‌ها را به پای
         کسی نمی‌نویسیم. */
      if (check.status === 401) await noteBadPass(env, panel.slug, clientIp(req));
      return bad(check.error, check.status);
    }
    if (ro) {
      /* ورودِ خواننده در «آخرین ورود» ثبت نمی‌شود: آن عدد برای این
         است که صاحبِ کارتابل بفهمد کسِ دیگری با رمزِ *او* وارد شده،
         و خراب‌کردنش با ورودهای خواننده همان فایده را از بین می‌برد. */
      const days0 = body.remember ? 30 : 1;
      return json({ ok: true, ro: true, lastLogin: 0 }, 200,
        { 'Set-Cookie': cookieHeader(panel,
            await makeSession(env, panel, days0, req, true), days0) });
    }
    const days = body.remember ? 30 : 1;

    /* ---------- گامِ دوم ----------
       رمز درست بود؛ اگر تأیید دو مرحله‌ای روشن است، هنوز نشستی ساخته
       نمی‌شود. */
    if (await getSetting(env, tfaKey(panel), 0)) {
      const chats = (await pairedChats(env, panel.slug))
        .filter(c => (c.kind === 'bale' ? 'bale' : 'telegram') === TFA_CHAN);
      if (!chats.length) {
        /* روشن بوده ولی دیگر جایی برای فرستادن نیست. در را قفل
           نمی‌کنیم: خودش خاموش می‌شود و ورود عادی انجام می‌شود. */
        await setSetting(env, tfaKey(panel), 0);
      } else {
        /* سقف روی *فرستادن*، نه روی ورود: کسی که رمز را دارد نباید
           بتواند با زدنِ پیاپیِ دکمه گوشیِ صاحبِ کارتابل را پر کند. */
        const rl2 = await rateLimit(env, `${panel.id}-tfasend:` + clientIp(req), 6, 900);
        if (!rl2.ok) return bad(waitMsg(rl2.retry), 429);

        const code = sixDigits();
        const id = crypto.randomUUID();
        const sent = await pairedMessage(env, panel.slug,
          'کدِ ورود به ' + panel.title + '\n\n' + code +
          '\n\nپنج دقیقه اعتبار دارد. اگر خودتان وارد نمی‌شوید، یعنی کسی ' +
          'رمزتان را دارد: همین حالا از «تنظیمات ← رمز ورود» عوضش کنید.',
          TFA_CHAN);

        /* یک نسخه هم برای مدیر. دلیلش کارِ روزمره است: پیام‌رسان‌ها
           قطع می‌شوند و کاربر زنگ می‌زند «کد نیامد» — مدیر باید
           بتواند همان لحظه بخواندش، نه اینکه کاربر پشتِ در بماند.

           اختیارِ تازه‌ای به مدیر نمی‌دهد: مدیر از پنلِ خودش رمزِ هر
           کارتابلی را می‌تواند عوض کند، پس از قبل هم می‌توانست وارد
           شود. ولی در خودِ پیام نوشته می‌شود که برای چه کارتابلی است
           و چه ساعتی، تا در تاریخچهٔ گفتگو ردش بماند. */
        const toAdmin = await botMessage(env,
          `🔐 <b>کدِ ورودِ ${panel.title}</b>\n\n<code>${code}</code>\n\n` +
          `کسی با رمزِ درست وارد این کارتابل می‌شود و کد به بله‌اش ` +
          `${sent.ok ? 'رفت' : '<b>نرفت</b>'}. اگر تماس گرفت و گفت کد نیامده، ` +
          `همین را بخوانید. پنج دقیقه اعتبار دارد.`);

        /* اول پیام، بعد تراکنش: اگر هیچ‌کدام نرفت، چیزی در جدول
           نمی‌ماند و کاربر پیامِ روشن می‌گیرد، نه صفحه‌ای که منتظرِ
           کدی است که هیچ‌وقت نمی‌آید. ولی اگر دستِ‌کم به مدیر رسید،
           ورود ادامه پیدا می‌کند — راهش هست، فقط یک تماس می‌خواهد. */
        if (!sent.ok && !toAdmin.ok)
          return bad('کدِ ورود فرستاده نشد: ' + sent.error, 502);
        await setSetting(env, txKey(id), {
          slug: panel.slug, h: await tfaHash(id, code),
          exp: Date.now() + TFA_TTL, tries: 0, days
        });
        return json({ ok: true, need2fa: true, tx: id,
                      to: sent.to, viaAdmin: !sent.ok });
      }
    }

    /* ورودِ قبلی را برمی‌گردانیم، نه همین یکی: فایدهٔ این عدد این است که
       صاحبِ کارتابل ببیند آخرین بار کِی وارد شده و اگر یادش نمی‌آید،
       بفهمد کسِ دیگری وارد شده. */
    const loginKey = 'login:' + panel.slug;
    const prev = await getSetting(env, loginKey, 0);
    await setSetting(env, loginKey, Date.now());
    return json({ ok: true, lastLogin: prev || 0 }, 200,
      { 'Set-Cookie': cookieHeader(panel, await makeSession(env, panel, days, req), days) });
  }

  /* ---------- گامِ دوم: خودِ کد ----------
     شناسهٔ تراکنش به‌تنهایی هیچ‌کاری نمی‌کند — بی کد نشستی ساخته
     نمی‌شود — ولی باز هم بررسی می‌شود که مالِ همین کارتابل باشد،
     وگرنه شناسهٔ کارتابلِ دیگری این‌جا پذیرفته می‌شد. */
  if (p === '/login/2fa' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-tfa:` + clientIp(req), 12, 300);
    if (!rl.ok) return bad(waitMsg(rl.retry), 429);

    const id = String(body.tx || '');
    const code = String(body.code || '').replace(/[^0-9]/g, '');
    if (!id || code.length !== 6) return bad('کد شش رقم است.', 400);

    const tx = await getSetting(env, txKey(id), null);
    if (!tx || tx.slug !== panel.slug || !tx.exp || tx.exp < Date.now()) {
      if (tx) await setSetting(env, txKey(id), null);
      return bad('این کد منقضی شده. دوباره رمز را وارد کنید تا کدِ تازه بیاید.', 410);
    }

    if ((await tfaHash(id, code)) !== tx.h) {
      const tries = (tx.tries || 0) + 1;
      if (tries >= TFA_TRIES) {
        await setSetting(env, txKey(id), null);
        return bad('کد چند بار غلط وارد شد. دوباره رمز را وارد کنید.', 429);
      }
      await setSetting(env, txKey(id), Object.assign({}, tx, { tries }));
      return bad('کد درست نیست. ' + faDigits(TFA_TRIES - tries) + ' تلاش مانده.', 401);
    }

    /* یک‌بارمصرف: پیش از ساختنِ نشست پاک می‌شود، نه بعدش. */
    await setSetting(env, txKey(id), null);
    const days2 = tx.days || 1;
    const loginKey2 = 'login:' + panel.slug;
    const prev2 = await getSetting(env, loginKey2, 0);
    await setSetting(env, loginKey2, Date.now());
    return json({ ok: true, lastLogin: prev2 || 0 }, 200,
      { 'Set-Cookie': cookieHeader(panel, await makeSession(env, panel, days2, req), days2) });
  }

  if (p === '/logout' && m === 'POST')
    return json({ ok: true }, 200,
      { 'Set-Cookie': `${panel.cookie}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });

  /* ---------- فراموشی رمز ----------
     تنها مسیری است که بدون ورود رمز را عوض می‌کند، پس چند چیز نگهش می‌دارد:

     • رمزِ تازه در پاسخِ HTTP نمی‌آید. فقط به همان گفتگوی تلگرامی می‌رود که
       پشتیبان‌ها می‌روند. یعنی زدنِ این دکمه به‌تنهایی به کسی رمز نمی‌دهد؛
       باید به آن گفتگو هم دسترسی داشته باشد.
     • اول به تلگرام فرستاده می‌شود، بعد رمز عوض می‌شود. اگر تلگرام جواب
       ندهد هیچ‌چیز دست نمی‌خورد — وگرنه یک قطعیِ تلگرام می‌توانست شما را
       بیرونِ کارتابلِ خودتان جا بگذارد.
     • بین دو ریست پانزده دقیقه فاصله است و هر IP در ساعت پنج بار. بدون
       این، هر کسی که آدرس را می‌داند می‌توانست با زدنِ پیاپیِ دکمه رمز را
       مدام عوض کند و عملاً قفلتان کند. */
  if (p === '/forgot' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-forgot:` + clientIp(req), 5, 3600);
    if (!rl.ok) return bad('درخواست‌ها زیاد شد. یک ساعت دیگر.', 429);

    const gap = 15 * 60 * 1000;
    const wait = (await getSetting(env, panel.keys.reset, 0)) + gap - Date.now();
    if (wait > 0)
      return bad(`همین چند دقیقه پیش رمز تازه فرستاده شد. پیام ربات را ببینید، یا ${faDigits(Math.ceil(wait / 60000))} دقیقهٔ دیگر دوباره بزنید.`, 429);

    if (!(await botsReady(env)))
      return bad('ربات به کارتابل وصل نیست، پس جایی برای فرستادن رمز تازه نیست.', 503);

    const next = newPassword();
    const sent = await botMessage(env,
      `🔑 <b>رمز تازهٔ ${panel.title}</b>\n\n` +
      `<code>${next}</code>\n\n` +
      `از همین حالا رمز قبلی کار نمی‌کند و هر دستگاهی که وارد مانده بود بیرون افتاد.\n` +
      `بعد از ورود، از «تنظیمات ← رمز ورود» به چیزی که خودتان می‌پسندید عوضش کنید.\n\n` +
      `اگر این را شما نخواسته‌اید: کسی رمز را ندارد، فقط دکمهٔ «رمز را فراموش کرده‌ام» را زده. ` +
      `همین رمز تازه را وارد کنید و عوضش کنید.`);
    if (!sent.ok) return bad('به ربات نرسید، پس رمز هم عوض نشد: ' + sent.error, 502);

    await setSetting(env, panel.keys.pass, await hashPassword(next));
    await setSetting(env, panel.keys.gen, (await getSetting(env, panel.keys.gen, 1)) + 1);
    await setSetting(env, panel.keys.reset, Date.now());
    return json({ ok: true, to: sent.to || [] });
  }

  /* ---------- گزارشِ Veeam ----------
     این یکی عمداً پیش از نشست است: فرستنده‌اش یک اسکریپت روی شبکهٔ
     شرکت است، نه مرورگرِ کسی. سرورِ sltech به شبکهٔ داخلیِ شرکت
     دسترسی ندارد، پس نمی‌تواند خودش سراغِ Veeam برود؛ اسکریپت از آن
     طرف می‌فرستد.

     کلیدش جداست و فقط همین یک کار را می‌کند: با آن نمی‌شود کارتابل را
     خواند یا چیزی در آن نوشت. اگر لو رفت، ادمین در پنل یکی تازه
     می‌سازد و هیچ‌چیزِ دیگری دست نمی‌خورد.

     کلید مثل رمزِ ورود درهم‌شده نگه داشته می‌شود، نه خودش: اگر روزی
     کسی به جدولِ تنظیمات برسد، کلیدِ آماده‌ای برای فرستادنِ گزارشِ
     جعلی پیدا نمی‌کند. */
  if (p === '/veeam/push' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-veeam:` + clientIp(req), 120, 3600);
    if (!rl.ok) return bad('تلاش زیاد بود.', 429);
    const want = String(await getSetting(env, 'veeamKey:' + panel.slug, '') || '');
    const got = String(req.headers.get('x-veeam-key') || body.key || '');
    if (!want || !got) return bad('کلید درست نیست.', 403);
    const k = await checkPassword(got, want);
    if (!k.ok) return bad('کلید درست نیست.', 403);

    /* فهرستِ ماشین‌های یک جاب. PowerShell آرایهٔ تک‌عضوی را گاهی باز
       می‌کند و همان یک رشته را می‌فرستد، پس هر دو شکل پذیرفته می‌شود —
       وگرنه جابی که فقط یک ماشین دارد، بی‌ماشین دیده می‌شد. */
    const vmList = v => (Array.isArray(v) ? v : (v ? [v] : []))
      .slice(0, 80).map(x => String(x || '').slice(0, 120)).filter(Boolean);
    const jobs = Array.isArray(body.jobs) ? body.jobs.slice(0, 200).map(j => ({
      name:   String(j && j.name || '').slice(0, 120),
      type:   String(j && j.type || '').slice(0, 60),
      result: String(j && j.result || '').slice(0, 40),
      state:  String(j && j.state || '').slice(0, 40),
      last:   String(j && j.last || '').slice(0, 40),
      next:   String(j && j.next || '').slice(0, 40),
      objects: String(j && j.objects || '').slice(0, 40),
      note:   String(j && j.note || '').slice(0, 200),
      id:     String(j && j.id || '').slice(0, 60),
      /* پیامِ خودِ Veeam دربارهٔ آخرین اجرا. بریده می‌شود چون این
         گزارش تمامش در یک خانهٔ تنظیمات می‌نشیند و یک جابِ پرخطا
         می‌تواند چند صفحه متن بفرستد — ۶۰۰ نویسه برای فهمیدنِ علت
         بس است و برای خفه‌کردنِ جدول کم. */
      message: String(j && j.message || '').slice(0, 600),
      /* نامِ اجرایی که نتیجه از آن درآمده. وقتی کنسولِ Veeam چیزی
         می‌گوید و این ستون چیزِ دیگری، اولین پرسش همیشه «کدام اجرا را
         خوانده‌ای؟» است — پس جواب همراهِ جواب می‌آید. */
      via:    String(j && j.via || '').slice(0, 120),
      vms:    vmList(j && j.vms),
      /* چیزی که جاب به آن اشاره می‌کند وقتی ماشین نیست: یک هاستِ ESXi،
         یک کلاستر، یک پوشه. جدا از ماشین‌ها نگه داشته می‌شود چون «این
         جاب کلِ هاست X را می‌گیرد» و «این دوازده ماشین داخلش هستند»
         دو جوابِ متفاوت‌اند. */
      scope:  vmList(j && j.scope)
    })) : [];
    /* مخزن‌ها و اجراهای اخیر. هر دو اختیاری‌اند: بیلدی که این مسیرها
       را ندارد، همان جاب‌هایش را می‌فرستد و بخش با همان کار می‌کند. */
    const repos = Array.isArray(body.repos) ? body.repos.slice(0, 100).map(r => ({
      name:     String(r && r.name || '').slice(0, 120),
      type:     String(r && r.type || '').slice(0, 60),
      capacity: String(r && r.capacity || '').slice(0, 20),
      free:     String(r && r.free || '').slice(0, 20),
      used:     String(r && r.used || '').slice(0, 20),
      pct:      String(r && r.pct || '').slice(0, 5)
    })) : [];
    const sessions = Array.isArray(body.sessions) ? body.sessions.slice(0, 100).map(x => ({
      name:   String(x && x.name || '').slice(0, 120),
      type:   String(x && x.type || '').slice(0, 60),
      result: String(x && x.result || '').slice(0, 40),
      state:  String(x && x.state || '').slice(0, 40),
      start:  String(x && x.start || '').slice(0, 40),
      end:    String(x && x.end || '').slice(0, 40),
      mins:   String(x && x.mins || '').slice(0, 10),
      message: String(x && x.message || '').slice(0, 600),
      /* فقط برای تطبیقِ جاب با اجرایش به کار می‌آید و به صفحه هم
         می‌رسد؛ کوتاه است و چیزی لو نمی‌دهد. */
      jobId:  String(x && x.jobId || '').slice(0, 60)
    })) : [];

    /* زمانِ گزارشِ قبلی نگه داشته می‌شود تا صفحه بفهمد اسکریپت هر چند
       وقت یک بار می‌فرستد. بدونِ این، «کهنه» یک عددِ ثابت بود و هر بار
       که فاصلهٔ ارسال عوض می‌شد باید دستی تنظیم می‌شد. */
    const before = await getSetting(env, 'veeam:' + panel.slug, null);
    await setSetting(env, 'veeam:' + panel.slug, {
      at: Date.now(),
      prev: Number(before && before.at) || 0,
      host: String(body.host || '').slice(0, 120),
      agent: String(body.agent || '').slice(0, 60),
      error: String(body.error || '').slice(0, 300),
      jobs, repos, sessions
    });
    return json({ ok: true, jobs: jobs.length, repos: repos.length, sessions: sessions.length });
  }

  /* از این‌جا به بعد بدون نشست معتبر هیچ‌چیز */
  const session = await readSession(env, panel, req);
  /* این کارتابل جای دیگری باز شده. کوکی همان‌جا پاک می‌شود تا این
     مرورگر دوباره و دوباره نپرسد، و «taken» به صفحه می‌گوید پیامِ
     درست را نشان بدهد — نه «وارد نشده‌اید» که گیج‌کننده است. */
  if (session === TAKEN) {
    const live = await getSetting(env, sidKey(panel), null);
    return json({ error: 'این کارتابل روی دستگاه دیگری باز شد.', taken: true,
                  dev: (live && live.dev) || '', at: (live && live.at) || 0 }, 401,
      { 'Set-Cookie': `${panel.cookie}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
  }
  if (p === '/me')
    /* زمانِ آخرین ورود فقط برای کسی که وارد شده. بیرونِ در، این عدد
       به هر کسی که آدرس را دارد می‌گفت این کارتابل کِی استفاده شده. */
    return json(session
      ? { in: true, ro: !!session.ro,
          /* خواننده نباید ببیند کِی و چند بار رمزِ صاحبِ کارتابل
             اشتباه زده شده؛ آن خبر مالِ خودِ اوست. */
          lastLogin: session.ro ? 0 : await getSetting(env, 'login:' + panel.slug, 0),
          badPass: session.ro ? null : await badPassOf(env, panel.slug) }
      : { in: false });
  if (!session) return bad('وارد نشده‌اید.', 401);

  /* ---------- نگهبانِ خواننده ----------
     خانهٔ خاکستری در مرورگر ادب است، قفل نیست: هر کسی می‌تواند
     مستقیم به API بزند. پس حرفِ آخر این‌جاست.

     قاعده برعکسِ معمول است و باید هم باشد: هرچه GET نیست بسته است،
     مگر چند مسیری که این‌جا نام برده شده‌اند. فهرستِ «چه چیزی ممنوع
     است» با هر مسیرِ تازه‌ای یک سوراخِ تازه پیدا می‌کرد. */
  if (session.ro && m !== 'GET' && !RO_POST_OK.has(p))
    return bad('این دسترسی فقط‌خواندنی است.', 403);

  /* ---------- آخرین استفاده ----------
     «آخرین ورود» فقط لحظهٔ زدنِ رمز است؛ کسی که با «مرا به خاطر
     بسپار» وارد مانده ممکن است هر روز کار کند و آن عدد ماه‌ها عقب
     بماند. این یکی هر بار که کارتابل واقعاً کاری می‌کند تازه می‌شود.

     دو قید دارد، هر دو عمدی:
       • خبرگیرهای پس‌زمینه (‎*-news) حساب نمی‌شوند. آن‌ها هر چند
         ثانیه یک‌بار می‌آیند حتی اگر آدم رفته باشد سرِ کارِ دیگر؛
         با آن‌ها این عدد یعنی «تب باز بود»، نه «استفاده شد».
       • بیش از هر پنج دقیقه یک‌بار نوشته نمی‌شود: نوشتنِ هر درخواست
         هم دیتابیس را می‌ساید و هم چیزی به کسی نمی‌گوید. */
  /* ---------- وصل‌کردنِ خلاصهٔ صبحگاهی به پیام‌رسان ----------
     پشتِ ورود است و باید هم باشد: این مسیر اجازه می‌دهد خبرهای این
     کارتابل به یک گفتگو وصل شود، پس فقط صاحبِ خودش. */
  /* توابعِ وصل‌کردن از بیرون می‌آیند، نه با import: وگرنه
     kartabl → digest-link → sltech-bot → kartabl یک حلقه می‌شد و
     باندلر می‌تواند ترتیبش را جوری بچیند که یکی از این سه موقعِ
     ارزیابی هنوز خالی باشد. همان درگاهی که rateLimit از آن می‌آید. */
  if (p === '/digest/link') {
    const dl = helpers.digest;
    if (!dl) return bad('این نسخه وصل‌کردنِ خبرها را ندارد.', 501);
    const { pairLinks, pairReady, pairedChats, unpair } = dl;
    /* GET فقط می‌خواند: کد وقتی ساخته می‌شود که کاربر واقعاً دکمه را
       بزند، نه هر بار که صفحه باز می‌شود. */
    if (m === 'GET') {
      const [chats, ready] = await Promise.all([
        pairedChats(env, panel.slug),
        pairReady(env)
      ]);
      /* اگر ادمین خلاصه را برای این کارتابل خاموش کرده باشد، صفحه
         باید بگوید — وگرنه کاربر «وصل است» می‌بیند و هر روز صبح
         منتظرِ پیامی می‌ماند که هیچ‌وقت نمی‌آید. */
      return json({ ok: true, chats: chats.map(c => ({ kind: c.kind || '', chat: c.chat })),
                    bots: ready.bots || {}, off: !!((panel.digest || {}).off),
                    error: ready.error || '' });
    }
    if (m === 'POST') {
      /* کدِ تازه هر بار ساخته می‌شود، ولی نه بی‌حساب: هر کد ده دقیقه
         زنده است و ساختنِ پیاپی‌شان یعنی ردیف‌های بی‌مصرف در تنظیمات. */
      const rl = await rateLimit(env, `${panel.id}-dlink:` + clientIp(req), 12, 600);
      if (!rl.ok) return bad(waitMsg(rl.retry), 429);
      const r = await pairLinks(env, panel);
      if (!r.ok) return bad(r.error || 'فعلاً نشد.', 503);
      return json({ ok: true, links: r.links, ttl: r.ttl });
    }
    if (m === 'DELETE') {
      const url = new URL(req.url);
      const left = await unpair(env, panel.slug, url.searchParams.get('chat') || '');
      return json({ ok: true, left });
    }
  }

  if (!/^\/(shared|chat)-news$/.test(p)) {
    const seenKey = 'seen:' + panel.slug;
    const now = Date.now();
    const was = Number(await getSetting(env, seenKey, 0)) || 0;
    if (now - was > 5 * 60000) await setSetting(env, seenKey, now);
  }

  /* بخشی که ادمین بسته، حتی با نشستِ معتبر هم باز نمی‌شود. */
  {
    const f = featureOff(panel, p);
    if (f) return bad('این بخش برای شما بسته است. با مدیر سیستم تماس بگیرید.', 403);
  }

  /* ---------- کم‌کردنِ حجمِ فایل ----------
     کارِ اصلی این‌جا انجام می‌شود، نه در مرورگر. چرایش در
     src/squeeze.js نوشته شده: آن‌چه حجمِ یک فایلِ واقعی را گرفته —
     عکسِ emf داخلِ ورد، تصویرِ اسکنِ داخلِ PDF — چیزی است که مرورگر
     اصلاً نمی‌تواند بازش کند.

     فایل روی دیسکِ موقت می‌نشیند، کارش که تمام شد پاک می‌شود، و
     هیچ‌جا ثبت نمی‌شود: نه نامش، نه محتوایش. */
  if (p === '/squeeze/caps' && m === 'GET') {
    const cap = await squeezeTools();
    return json({ ok: true, ...cap, max: SQ_MAX });
  }

  if (p === '/squeeze' && m === 'POST') {
    /* سقفِ ساعتی هست تا یک تبِ گیرکرده، CPU سرور را تا شب نچرخاند. */
    const rl = await rateLimit(env, `${panel.id}-sq:` + clientIp(req), 120, 3600);
    if (!rl.ok) return bad('فشرده‌سازی‌های این ساعت زیاد شد. کمی بعد.', 429);

    const u = new URL(req.url);
    const ext = String(u.searchParams.get('ext') || '')
      .toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5);
    const pre = String(u.searchParams.get('pre') || 'mid');
    const len = Number(req.headers.get('content-length') || 0);
    if (len > SQ_MAX)
      return bad('این فایل برای فشرده‌سازی روی سرور بزرگ است. سقف ' +
                 Math.round(SQ_MAX / 1048576) + ' مگابایت است.', 413);

    let bytes;
    try { bytes = new Uint8Array(await req.arrayBuffer()); }
    catch (e) { return bad('فایل کامل نرسید.', 400); }
    if (!bytes.length) return bad('فایلی نرسید.', 400);
    if (bytes.length > SQ_MAX)
      return bad('این فایل برای فشرده‌سازی روی سرور بزرگ است.', 413);

    const r = await squeeze(bytes, ext, pre);
    if (r && r.data)
      return new Response(r.data, { status: 200, headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(r.data.length),
        'X-Squeeze': 'ok',
        'X-Squeeze-Kind': r.kind || '',
        'X-Squeeze-Ext': String(r.name || '').split('.').pop() || ext,
        'Cache-Control': 'no-store' } });
    return json({ ok: false, skip: (r && r.skip) || 'failed', kind: (r && r.kind) || '' });
  }

  /* ---------- بخش‌های مشترک ----------
     این‌ها دادهٔ این کارتابل نیستند؛ جدول‌هایی‌اند که ادمین بین چند
     کارتابل مشترک کرده. عضویت هر بار از سرور خوانده می‌شود، نه از
     چیزی که مرورگر ادعا می‌کند: اگر فردا ادمین کسی را بردارد، همان
     لحظه دستش کوتاه می‌شود.

     این مسیرها زیرِ featureOff نمی‌افتند، چون بخشِ مشترک اصلاً در
     فهرستِ بخش‌های همین کارتابل نیست که بشود خاموشش کرد؛ اگر عضو
     نباشی، عضو نیستی و همین. */
  if (p === '/shared' && m === 'GET')
    return json({ boxes: await boxesFor(env, panel.id) });

  /* یک درخواست برای همهٔ بخش‌ها. عمداً «/shared-news» است نه
     «/shared/news»: دومی را الگوی زیر به‌عنوان بخشی به نامِ news
     می‌گرفت و اگر روزی کسی بخشی با همین نام می‌ساخت، بی‌صدا
     سایه می‌افتاد رویش. */
  if (p === '/shared-news' && m === 'GET') {
    const since = Math.max(0, parseInt(new URL(req.url).searchParams.get('since'), 10) || 0);
    return json({ rows: await newsFor(env, panel.id, since), now: Date.now() });
  }

  const mShared = p.match(/^\/shared\/([a-z0-9][a-z0-9-]{1,30})(\/row|\/del)?$/);
  if (mShared) {
    const box = await getBox(env, mShared[1]);
    if (!box || !box.members.includes(panel.id))
      return bad('این بخش مالِ شما نیست.', 404);

    if (!mShared[2] && m === 'GET') {
      const since = Math.max(0, parseInt(new URL(req.url).searchParams.get('since'), 10) || 0);
      return json({ rows: await rowsSince(env, box.id, since), now: Date.now(),
                    title: box.title, type: box.type, cols: box.cols });
    }
    if (mShared[2] === '/row' && m === 'POST') {
      const r = await putRow(env, box, body.rid, body.v, panel.id);
      return r.error ? bad(r.error) : json(r);
    }
    if (mShared[2] === '/del' && m === 'POST') {
      const r = await killRow(env, box, body.rid, panel.id);
      return r.error ? bad(r.error) : json(r);
    }
  }

  /* ---------- گفت‌وگو ----------
     اتاق‌ها را ادمین می‌سازد، مثل بخش‌های مشترک. عضویت هر بار از سرور
     خوانده می‌شود، نه از چیزی که مرورگر ادعا می‌کند: اگر ادمین همین
     حالا کسی را از گروه بردارد، درخواستِ بعدی‌اش رد می‌شود. */
  if (p === '/chat' && m === 'GET')
    return json({ rooms: await roomsFor(env, panel.id), top: await chatTop(env) });

  if (p === '/chat-news' && m === 'GET') {
    const since = Math.max(0, parseInt(new URL(req.url).searchParams.get('since'), 10) || 0);
    const r = await chatNews(env, panel.id, since);
    /* فهرستِ اعضا در این مسیر به کار نمی‌آید و هر چند ثانیه تکرار
       می‌شود؛ فقط آن‌چه صفحه لازم دارد. */
    return json({ msgs: r.msgs, top: r.top,
                  rooms: r.rooms.map(x => ({ id: x.id, title: x.title })) });
  }

  const mChat = p.match(/^\/chat\/([a-z0-9][a-z0-9-]{1,30})(\/send|\/del)?$/);
  if (mChat) {
    const room = await getRoom(env, mChat[1]);
    if (!room || !room.members.includes(panel.id))
      return bad('این گفت‌وگو مالِ شما نیست.', 404);

    if (!mChat[2] && m === 'GET') {
      const u = new URL(req.url).searchParams;
      const since = parseInt(u.get('since'), 10);
      /* «since» که داده شده یعنی «بعد از این چه آمده؟»؛ نبودش یعنی
         اولین باز کردن، پس آخرین صفحهٔ گفت‌وگو. */
      const msgs = Number.isFinite(since) && since >= 0
        ? await msgsSince(env, room.id, since, 200)
        : await lastMsgs(env, room.id, 80);
      return json({ msgs, title: room.title });
    }
    if (mChat[2] === '/send' && m === 'POST') {
      const rl = await rateLimit(env, `${panel.id}-chat:` + panel.id, 60, 60);
      if (!rl.ok) return bad('کمی آرام‌تر — یک دقیقه صبر کنید.', 429);
      const r = await postMsg(env, room.id, panel.id, body.body);
      return r.error ? bad(r.error) : json(r);
    }
    if (mChat[2] === '/del' && m === 'POST') {
      const r = await killMsg(env, room.id, body.id, panel.id);
      return r.error ? bad(r.error) : json(r);
    }
  }

  /* ---------- بخش‌های به‌اشتراک‌گذاشته‌شدهٔ کارتابل‌های دیگر ----------
     این‌ها بخشِ مشترکِ ادمین‌ساخته نیستند؛ بخشِ خودِ کارتابلِ یک نفرِ
     دیگرند که ادمین با گروهِ ما به اشتراک گذاشته. داده همان‌جا می‌ماند
     و این مسیرها فقط یک پنجره به آن‌اند.

     عضویت هر بار از سرور خوانده می‌شود، نه از چیزی که مرورگر ادعا
     می‌کند: اگر ادمین همین حالا ما را از گروه بردارد، درخواستِ بعدی
     رد می‌شود. زیرِ featureOff هم نمی‌افتد، چون این بخش در فهرستِ
     بخش‌های کارتابلِ ما نیست که بشود خاموشش کرد.

     «/vshare» عمداً نامِ جداست و زیرِ «/shared» نرفته، تا الگویِ
     بخش‌های مشترک آن را به‌عنوان بخشی به نامِ vshare نگیرد. */
  if (p === '/vshare' && m === 'GET') {
    const mine = await myShares(env, panel);
    return json({ shares: mine.map(s => ({
      /* بخشی که فقط دیدنی است، حتی اگر ادمین «اجازهٔ تغییر» داده
         باشد: دادهٔ «مصرف اینترنت» در خودِ کارتابل نیست که بشود
         نوشتش. زیرنویسِ صفحه هم از همین می‌آید. */
      id: s.id, view: s.view, w: s.spec.readOnly ? false : !!s.w,
      org: s.org, orgPath: s.orgPath,
      owner: s.owner, ownerName: s.ownerName,
      label: s.spec.label, icon: s.spec.icon, cols: s.spec.cols
    })) });
  }

  const mV = p.match(/^\/vshare\/([a-z0-9]{6,16})(\/row|\/cell|\/del|\/move)?$/);
  if (mV) {
    const sh = (await myShares(env, panel)).find(x => x.id === mV[1]);
    if (!sh) return bad('این بخش مالِ شما نیست.', 404);
    const owner = await panelBySlug(env, sh.owner);
    if (!owner) return bad('کارتابلِ صاحبِ این بخش دیگر نیست.', 404);

    const d = await loadKartabl(env, owner);
    if (d.broken) return bad('دادهٔ این کارتابل روی سرور خوانده نشد.', 409);
    const rows = readViewRows(d, sh.spec);

    if (!mV[2] && m === 'GET')
      return json({ rows, rev: d.rev, updated: d.updated,
                    w: sh.spec.readOnly ? false : !!sh.w,
                    label: sh.spec.label, cols: sh.spec.cols,
                    owner: sh.owner, ownerName: sh.ownerName, orgPath: sh.orgPath });

    if (m !== 'POST') return bad('این درخواست را نمی‌شناسم.', 405);
    /* بخشی که فقط دیدنی است، از همین‌جا جواب رد می‌گیرد — حتی اگر
       ادمین اشتباهی «اجازهٔ تغییر» داده باشد. */
    if (sh.spec.readOnly) return bad('این بخش فقط دیدنی است.', 403);
    /* اجازهٔ نوشتن را فقط ادمین می‌دهد و این‌جا از دیتابیس خوانده
       می‌شود — نه از بدنهٔ درخواست. */
    if (!sh.w) return bad('این بخش را فقط می‌توانید ببینید.', 403);
    /* شمارهٔ ردیف شناسهٔ ثابتی نیست: اگر مالک بین خواندن و نوشتنِ ما
       ردیفی کم یا زیاد کرده، نوشتن روی ردیفِ اشتباهی می‌نشست. */
    const baseRev = Number(body.baseRev);
    if (!Number.isFinite(baseRev) || baseRev !== d.rev)
      return json({ conflict: true, rev: d.rev, updated: d.updated, rows }, REV_CONFLICT);

    let r;
    if (mV[2] === '/row')  r = addViewRow(rows, sh.spec, body.v);
    if (mV[2] === '/cell') r = editViewCell(rows, sh.spec, body.ix, body.k, body.v);
    if (mV[2] === '/del')  r = killViewRow(rows, body.ix);
    if (mV[2] === '/move') r = moveViewRow(rows, body.from, body.to);
    if (!r) return bad('این درخواست را نمی‌شناسم.', 405);
    if (r.error) return bad(r.error);

    const next = writeViewRows(d, sh.spec, r.rows);
    const w = await saveKartabl(env, owner, { state: next.state, db: next.db, baseRev: d.rev });
    if (w.conflict) return json({ conflict: true, rev: w.rev, updated: w.updated }, REV_CONFLICT);
    if (w.broken)  return bad('دادهٔ این کارتابل روی سرور خوانده نشد.', 409);
    return json({ ok: true, rows: r.rows, rev: w.rev, updated: w.updated });
  }

  /* گزارشِ Veeam برای خودِ صفحه. فقط خواندن — نوشتنش فقط از راهِ
     اسکریپت و با کلیدِ جداست. */
  /* گزارش خام ذخیره می‌شود و نتیجهٔ هر جاب همین‌جا، لحظهٔ خواندن،
     از روی اجراهایش درمی‌آید. چرا نه موقعِ ذخیره: آن وقت یک اصلاح در
     قاعدهٔ تطبیق، گزارشِ ذخیره‌شده را درست نمی‌کرد و باید منتظر
     ارسالِ بعدی می‌ماندیم. این‌طوری با همان update.sh، همان لحظه
     درست می‌شود. */
  if (p === '/veeam' && m === 'GET') {
    const rep = await getSetting(env, 'veeam:' + panel.slug, null);
    if (rep && Array.isArray(rep.jobs))
      rep.jobs = withSessionResults(rep.jobs, Array.isArray(rep.sessions) ? rep.sessions : []);
    return json({ report: rep });
  }

  /* ---------- پینگ ----------
     صفحه نمی‌تواند پینگ بگیرد، پس این‌جا می‌گیریم. یکی‌یکی، چون
     «پینگِ گروهی» در صفحه یعنی چند درخواستِ هم‌زمان و هر ردیف به
     محضِ رسیدن جوابش تازه می‌شود — بهتر از یک درخواستِ بزرگ که تا
     آخرین دستگاه هیچ خبری نمی‌دهد. */
  if (p === '/ping' && m === 'POST') {
    const host = String(body.host || '').trim();
    if (!okHost(host)) return bad('نشانی درست نیست', 400);
    const raw = body.port;
    const port = (raw === '' || raw === null || raw === undefined) ? 0 : parseInt(raw, 10);
    if (port && !okPort(port)) return bad('پورت درست نیست', 400);
    return json(await probe(host, port, 2500));
  }

  /* ---------- پورت‌چکر ----------
     «این پورت از بیرون باز است یا نه؟» — همان کاری که سایت‌های
     port checker می‌کنند، از روی سرورِ خودمان. چون سرورِ ما بیرونِ
     شبکهٔ شماست، جوابش دقیقاً همان چیزی است که دنیا می‌بیند.

     فقط با کلیکِ آدم کار می‌کند و سقف دارد: حداکثر سی‌ودو پورت در
     هر بار، و شمارش هم محدود است. جاروکردنِ یک شبکه کارِ این نیست. */
  if (p === '/portcheck' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-pc:` + clientIp(req), 120, 3600);
    if (!rl.ok) return bad('بررسی‌های زیادی پشتِ هم. کمی بعد.', 429);
    const host = String(body.host || '').trim();
    if (!okHost(host)) return bad('نشانی درست نیست', 400);
    const ports = Array.isArray(body.ports) ? body.ports : parsePorts(body.ports);
    if (!ports.length) return bad('پورتی برای بررسی ننوشته‌اید', 400);
    const r = await manyPorts(host, ports, { ms: 1800, wide: 12 });
    if (!r.ok) return bad(r.error, 400);
    return json({ ...r, max: MAX_PORTS });
  }

  /* نشانیِ خودِ کاربر، همان‌طور که سرور می‌بیندش: نقطهٔ شروعِ
     پورت‌چکر، چون آدم معمولاً می‌خواهد پورت‌های خودش را ببیند. */
  if (p === '/myip' && m === 'GET') return json({ ip: clientIp(req) });

  /* تلنتِ زنده: هرچه دستگاه می‌گوید، همان لحظه می‌رسد.
     «X-Accel-Buffering: no» برای پروکسی‌هایی است که وگرنه تا پایانِ
     پاسخ همه‌چیز را نگه می‌دارند — و آن‌وقت «زنده» بودنش از بین
     می‌رفت. */
  if (p === '/telnet/live' && m === 'POST') {
    const host = String(body.host || '').trim();
    if (!okHost(host)) return bad('نشانی درست نیست', 400);
    const port = parseInt(body.port, 10);
    if (!okPort(port)) return bad('پورت درست نیست', 400);
    return new Response(telnetStream(host, port, body.send, { idle: 12000 }), {
      headers: { 'Content-Type': 'text/plain; charset=utf-8',
                 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex',
                 'X-Accel-Buffering': 'no' }
    });
  }

  /* تلنت: یک رفت‌وبرگشت، نه یک پایانهٔ زنده. */
  if (p === '/telnet' && m === 'POST') {
    const host = String(body.host || '').trim();
    if (!okHost(host)) return bad('نشانی درست نیست', 400);
    const port = parseInt(body.port, 10);
    if (!okPort(port)) return bad('پورت درست نیست', 400);
    return json(await telnet(host, port, body.send, 2500));
  }

  if (p === '/state' && m === 'GET') {
    const d = await loadKartabl(env, panel);
    return json({ state: d.state, db: d.db, rev: d.rev, updated: d.updated });
  }

  /* ---------- پیوستِ فایل ----------
     «ref» شناسهٔ همان ردیفِ چک‌لیست یا برنامهٔ روزانه است که خودِ
     صفحه می‌سازد — شمارهٔ ردیف به‌کار نمی‌آید، چون با افزودن و حذف
     جابه‌جا می‌شود و پیوست می‌افتاد روی ردیفِ دیگری. */
  if (p === '/files' && m === 'GET') {
    const qs = new URL(req.url).searchParams;
    const ref = qs.get('ref') || '';
    if (ref) return json({ files: await listFiles(env, panel.slug, ref) });
    /* فقط نام‌ها: جست‌وجوی سراسری با همین یک درخواست پیوست‌ها را هم
       می‌گردد، بی‌آنکه خودِ فایل‌ها جابه‌جا شوند. */
    if (qs.get('names')) return json({ items: await fileNames(env, panel.slug) });
    /* بی‌ref: فقط شمارشِ هر ردیف، برای نشانِ 📎 روی جدول */
    const rows = await filesOfPlanner(env, panel.slug);
    const counts = {};
    rows.forEach(r => { counts[r.ref] = Number(r.n) || 0; });
    return json({ counts, used: await usedBytes(env, panel.slug), limits: FILE_LIMITS });
  }

  if (p === '/files' && m === 'POST') {
    const r = await putFile(env, panel.slug, {
      ref: body.ref, name: body.name, type: body.type, data: body.data });
    if (r.error) return bad(r.error, 400);
    return json(r);
  }

  if (p.startsWith('/files/') && m === 'GET') {
    const f = await getFile(env, panel.slug, p.slice(7));
    if (!f) return bad('پیدا نشد.', 404);
    /* همیشه «پیوست»: هیچ فایلی روی این دامنه باز نمی‌شود، حتی اگر
       نوعش بازشدنی باشد. */
    return new Response(f.bytes, { headers: {
      'Content-Type': f.type || 'application/octet-stream',
      'Content-Length': String(f.size),
      'Content-Disposition': 'attachment; filename*=UTF-8\'\'' + encodeURIComponent(f.name),
      'Cache-Control': 'private, max-age=600',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex' } });
  }

  if (p.startsWith('/files/') && m === 'DELETE') {
    const r = await delFile(env, panel.slug, p.slice(7));
    if (r.error) return bad(r.error, r.status || 400);
    return json(r);
  }

  /* ---------- یادآورِ وقتی برنامه بسته است ----------
     صفحه صف را می‌سازد (فقط خودش می‌تواند تاریخ‌های شمسی و صندوقِ
     رمزشده را بخواند) و سرور هر دقیقه سررسیده‌ها را می‌فرستد. */
  if (p === '/push/key' && m === 'GET')
    return json({ key: await pushKey(env), subs: await subCount(env, panel.slug) });

  if (p === '/push/subscribe' && m === 'POST') {
    const r = await addSub(env, panel.slug, body.sub || body);
    if (r.error) return bad(r.error, 400);
    return json(r);
  }

  if (p === '/push/unsubscribe' && m === 'POST')
    return json(await dropSub(env, panel.slug, body.endpoint));

  if (p === '/reminders' && (m === 'PUT' || m === 'POST'))
    return json(await setQueue(env, panel.slug, body.items));

  if (p === '/reminders/due' && m === 'GET')
    return json({ due: await dueFor(env, panel.slug) });

  /* ---------- قیمتِ بازار ----------
     هیچ‌چیز در پس‌زمینه نمی‌دود: فقط وقتی صفحه‌ای باز است و پرسیده،
     یک درخواست بیرون می‌رود — و آن هم کش می‌شود، پس تعدادِ کاربر
     فشارِ بیرونی را زیاد نمی‌کند. (توضیحِ کامل در src/rates.js) */
  if (p === '/rates' && m === 'GET') {
    /* «تا کِی قیمتِ کهنه هنوز به درد می‌خورد» قضاوتِ کسی است که با آن
       عدد کار می‌کند. پس از تنظیماتِ پنل می‌آید، نه از کد. */
    let staleMs;
    try {
      const st = (await getSetting(env, 'sltechSite', {})) || {};
      if (st.ratesStaleHours !== undefined) staleMs = Number(st.ratesStaleHours) * 3600000;
    } catch (e) { }
    const r = await getRates(new URL(req.url).searchParams.get('force') === '1', staleMs);
    /* فید مالِ ما نیست و روزی شکلش عوض می‌شود. تا امروز فقط بخش خطا
       می‌داد و کسی خبردار نمی‌شد جز وقتی کاربر بگوید. حالا همان زنگی
       که خطاهای سرور از آن می‌روند این را هم می‌برد — ساعتی یک بار،
       نه بیشتر (سقفش داخلِ خودِ rates.js است). */
    if (r.alarm) { try { await botMessage(env, r.alarm); } catch (e) { } }
    if (!r.ok) return bad(r.error, 503);
    delete r.alarm;
    return json(r);
  }

  /* خبرِ تغییرها — فقط آن‌هایی که ادمین فرستاده. متنش یکی است برای
     همه و هیچ‌چیزِ این کارتابل در آن نیست. */
  if (p === '/news' && m === 'GET')
    return json({ news: await releaseNews(env) });

  if (p === '/state' && (m === 'PUT' || m === 'POST')) {
    if (body.state === undefined && body.db === undefined) return bad('داده‌ای نیامد.');
    /* نمایشی: وانمود می‌کنیم ذخیره شد. رد کردنش یعنی صفحه مدام
       «ذخیره نشد» بدهد و دمو شکسته به‌نظر برسد؛ این‌طور هرکس داخلش
       کار می‌کند و چیزی هم جایی نمی‌ماند. */
    if (isDemo(panel))
      return json({ ok: true, demo: true, rev: (Number(body.baseRev) || 0) + 1, updated: Date.now() });
    const r = await saveKartabl(env, panel, { state: body.state, db: body.db,
                                              baseRev: body.baseRev, force: !!body.force });
    if (r.conflict) return json({ conflict: true, rev: r.rev, updated: r.updated }, REV_CONFLICT);
    /* ردیفِ ناخوانا روی سرور: نوشتن رویش قفل است تا آدم خبردار شود */
    if (r.broken) return json({ broken: r.broken, rev: r.rev, updated: r.updated }, REV_CONFLICT);
    /* نوشتنِ ویرانگر: رد نمی‌شود، ولی بی‌صدا هم انجام نمی‌شود */
    if (r.loss) return json({ loss: r.loss, kind: r.kind, rev: r.rev, updated: r.updated }, REV_CONFLICT);
    /* حجم فقط وقتی برمی‌گردد که از آستانه گذشته باشد: جوابِ هر ذخیره
       نباید یک عددِ بی‌مصرف با خودش ببرد. */
    return json({ ok: true, rev: r.rev, updated: r.updated,
                  big: (r.bytes && r.bytes > STATE_WARN) ? r.bytes : undefined });
  }

  /* ---------- دستیار هوشمند ----------
     پشتِ همان قفلِ ورود است، و متنِ داده‌هایی که به مدل می‌رود را خودِ سرور
     از روی دادهٔ همین کارتابل می‌سازد — نه از چیزی که مرورگر فرستاده. پس
     دستیارِ یک کارتابل به دادهٔ آن دو تای دیگر نمی‌رسد، حتی اگر کسی بدنهٔ
     درخواست را دست‌کاری کند. تنها چیزی که از مرورگر می‌گیریم تاریخِ امروز
     است (برای تشخیص سررسیدگذشته) و آن هم اول شکلش بررسی می‌شود. */
  if (p === '/ai' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-ai:` + clientIp(req), 80, 3600);
    if (!rl.ok) return bad('سؤال‌ها زیاد شد. کمی بعد دوباره بپرسید.', 429);
    const today = /^\d{4}\/\d{2}\/\d{2}$/.test(String(body.today || '')) ? String(body.today) : '';
    const claudeKey = await getSetting(env, AI_KEY_SETTING, '');
    const d = await loadKartabl(env, panel);
    /* کلاد متنِ کامل را می‌گیرد. مدل‌های رایگان فقط وقتی سؤال به کارتابل
       می‌خورد، وگرنه جدول‌ها حواسشان را از سؤال پرت می‌کند. */
    const detail = !!claudeKey || looksPlannerRelated(body.messages, panel.kind);
    const ctx = buildAiContext(panel, d.state, d.db, today, detail);
    const r = await askKartablAI(env, panel, body.messages, ctx, { claudeKey });
    return r.ok ? json({ reply: r.reply, model: r.model, via: r.via }) : bad(r.error, r.status || 502);
  }

  /* ---------- نسخه‌های قبلی ----------
     پیش از هر بازنویسی یک عکس از نسخهٔ قبلی نگه داشته می‌شود؛ این دو
     مسیر همان‌ها را نشان می‌دهند و برمی‌گردانند. */
  if (p === '/state/history' && m === 'GET')
    return json({ items: await listKartablHistory(env, panel) });

  /* ---------- چه چیزی عوض شد؟ ----------
     همان عکس‌ها، ردیف‌به‌ردیف. id عکسی است که می‌خواهیم بدانیم تا
     نسخهٔ بعدی چه بر سرش آمده؛ id=0 یعنی «از تازه‌ترین عکس تا همین
     حالا». */
  /* ---------- روشن و خاموش کردنِ تأیید دو مرحله‌ای ----------
     روشن‌کردن یک پیامِ آزمایشی می‌فرستد و فقط اگر *رسید* روشن می‌شود.
     همان قاعدهٔ «فراموشی رمز»: اول پیام، بعد تغییر. بی این، کسی که
     ربات را درست وصل نکرده در را روی خودش قفل می‌کرد. */
  if (p === '/tfa' && m === 'GET') {
    const chats = (await pairedChats(env, panel.slug))
      .filter(c => (c.kind === 'bale' ? 'bale' : 'telegram') === TFA_CHAN);
    return json({ ok: true,
      on: !!(await getSetting(env, tfaKey(panel), 0)),
      can: chats.length > 0,
      chan: TFA_CHAN });
  }

  if (p === '/tfa' && m === 'POST') {
    const want = !!body.on;
    if (!want) {
      await setSetting(env, tfaKey(panel), 0);
      return json({ ok: true, on: false });
    }
    if (await getSetting(env, tfaKey(panel), 0)) return json({ ok: true, on: true });

    const rl = await rateLimit(env, `${panel.id}-tfaset:` + clientIp(req), 8, 900);
    if (!rl.ok) return bad(waitMsg(rl.retry), 429);

    const sent = await pairedMessage(env, panel.slug,
      'تأیید دو مرحله‌ای برای ' + panel.title + ' روشن شد.\n\n' +
      'از این به بعد بعد از رمز، یک کدِ شش‌رقمی همین‌جا می‌آید.\n' +
      'این پیامِ آزمایشی است تا مطمئن شویم پیام‌ها می‌رسند؛ اگر نمی‌رسید، ' +
      'روشن نمی‌شد.', TFA_CHAN);
    if (!sent.ok)
      return bad('پیامِ آزمایشی نرسید، پس روشن هم نشد: ' + sent.error, 502);

    await setSetting(env, tfaKey(panel), 1);
    return json({ ok: true, on: true, to: sent.to });
  }

  if (p === '/state/diff' && m === 'GET') {
    const dq = new URL(req.url).searchParams;
    const id = parseInt(dq.get('id') || '0', 10) || 0;
    const r = await kartablDiff(env, panel, id);
    return r.ok ? json(r) : bad(r.error, 404);
  }

  if (p === '/state/restore' && m === 'POST') {
    const id = parseInt(body.id, 10);
    if (!id) return bad('کدام نسخه؟');
    const r = await restoreKartablSnapshot(env, panel, id,
      String(body.month || '').slice(0, 40));
    return r.ok ? json(r) : bad(r.error, 400);
  }

  /* عوض کردن رمز — رمز فعلی لازم است، و همهٔ نشست‌های دیگر بسته می‌شوند */
  if (p === '/password' && m === 'POST') {
    const stored = await getSetting(env, panel.keys.pass, '');
    const check = await checkPassword(String(body.current || ''), stored);
    if (!check.ok) return bad(check.status === 401 ? 'رمز فعلی درست نیست.' : check.error, check.status);
    const next = String(body.next || '');
    if (next.length < 8) return bad('رمز تازه باید دست‌کم ۸ کاراکتر باشد.');
    await setSetting(env, panel.keys.pass, await hashPassword(next));
    await setSetting(env, panel.keys.gen, (await getSetting(env, panel.keys.gen, 1)) + 1);
    /* نشست خودِ این مرورگر با نسل تازه دوباره ساخته می‌شود تا کاربر
       وسط کار بیرون نیفتد؛ بقیه باید دوباره وارد شوند. */
    return json({ ok: true }, 200,
      { 'Set-Cookie': cookieHeader(panel, await makeSession(env, panel, 30, req), 30) });
  }

  /* ---------- کلیدِ اضطراریِ ادمین ----------
     ادمین یک جفت کلید دارد: عمومی روی سرور و خصوصی هم روی سرور ولی
     قفل‌شده با عبارتی که فقط در مرورگرِ خودش تایپ می‌شود. این‌جا
     مرورگرِ کاربر کلیدِ عمومی را می‌گیرد، رمزِ دیتای شخصی‌اش را با آن
     می‌پیچد و بستهٔ پیچیده را پس می‌فرستد.

     نتیجه‌اش این است: سرور هر دو تکه را دارد و باز هم نمی‌تواند بخواند؛
     ادمین با رمزِ خودش می‌تواند. */
  /* «fp» نشانهٔ کلیدِ عمومیِ فعلی است — تکه‌ای از خودِ کلید، نه چیزی
     محرمانه. کارش فقط این است که مرورگرِ کاربر بفهمد پاکتی که قبلاً
     سپرده با همین کلید پیچیده شده یا با کلیدِ قبلیِ ادمین. اگر ادمین
     کلید را عوض کرده باشد، پاکتِ قدیمی به کارِ کسی نمی‌آید و باید
     تازه شود. */
  if (p === '/escrow-pub' && m === 'GET') {
    const pub = await getSetting(env, 'vaultEscrowPub', null);
    const mine = await getSetting(env, 'escrow:' + panel.slug, null);
    return json({ ok: true, pub, fp: pubFingerprint(pub),
                  mine: mine ? { at: Number(mine.at) || 0, fp: String(mine.fp || '') } : null });
  }

  if (p === '/escrow' && m === 'POST') {
    if (!body.bundle || !body.bundle.cipher) return bad('بستهٔ کلید ناقص است.');
    await setSetting(env, 'escrow:' + panel.slug, {
      cipher: String(body.bundle.cipher),
      at: Number(body.bundle.at) || Date.now(),
      fp: String(body.bundle.fp || '').slice(0, 64)
    });
    return json({ ok: true });
  }

  /* ---------- کد بازیابیِ «دیتای شخصی» ----------
     این بخش سمتِ مرورگر رمز می‌شود و کلیدش هیچ‌وقت به سرور نمی‌رسد، پس
     برخلافِ رمزِ ورود، سرور نمی‌تواند رمزِ تازه بسازد — هر رمزِ تازه‌ای
     فقط یک صندوقِ خالی باز می‌کند.

     راهِ بازیابی این است: مرورگر یک کد می‌سازد، رمزِ فعلی را با همان کد
     قفل می‌کند، و پاکتِ قفل‌شده کنار بقیهٔ داده می‌ماند. کارِ سرور فقط
     همین است که کد را یک بار به تلگرام برساند — نه می‌سازدش نه نگهش
     می‌دارد. یعنی کسی که به دادهٔ سرور برسد پاکت را دارد ولی کلیدش را نه. */
  if (p === '/vault/recovery' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-vaultrec:` + clientIp(req), 10, 3600);
    if (!rl.ok) return bad('درخواست‌ها زیاد شد. یک ساعت دیگر.', 429);
    const code = String(body.code || '').trim();
    /* کد داخل پیامِ HTMLی تلگرام می‌نشیند، پس فقط همین حروف اجازه دارند */
    if (!/^[A-Za-z0-9-]{8,64}$/.test(code)) return bad('کد بازیابی خوانا نیست.');
    if (!(await botsReady(env)))
      return bad('ربات به کارتابل وصل نیست، پس جایی برای فرستادن کد نیست.', 503);
    const sent = await botMessage(env,
      `🔐 <b>کد بازیابیِ دیتای شخصی — ${panel.title}</b>\n\n` +
      `<code>${code}</code>\n\n` +
      `این کد جایگزینِ رمز نیست. فقط اگر رمزِ «دیتای شخصی» را فراموش کردید، ` +
      `با همین کد باز می‌شود و داده‌ها سرِ جایشان می‌مانند.\n` +
      `این پیام را پاک نکنید. اگر قبلاً کدی داشتید، آن یکی دیگر کار نمی‌کند.`);
    if (!sent.ok) return bad('به ربات نرسید: ' + sent.error, 502);
    /* مقصد هم برمی‌گردد: صفحه باید بگوید کد کجا رفته. تا امروز
       می‌گفت «در تلگرام ببین» — و روزی که تلگرام از تنظیمات برداشته
       شد، همان جمله آدم را دنبالِ نخودِ سیاه می‌فرستاد. */
    return json({ ok: true, to: sent.to || [] });
  }

  /* ---------- انتخابِ سرویسِ دستیار ----------
     کلید مثل توکنِ ربات در تنظیماتِ دیتابیس می‌نشیند، نه در مخزن گیت‌هاب.
     خودِ کلید هیچ‌وقت به مرورگر برنگردانده نمی‌شود؛ فقط چند حرف اولش تا
     معلوم باشد کدام کلید نشسته. */
  if (p === '/ai/settings' && m === 'GET') {
    const key = await getSetting(env, AI_KEY_SETTING, '');
    return json({
      provider: key ? 'claude' : 'workers-ai',
      model: key ? CLAUDE_MODEL : 'Workers AI (رایگان)',
      hint: key ? key.slice(0, 11) + '…' + key.slice(-4) : ''
    });
  }

  if (p === '/ai/settings' && m === 'POST') {
    const key = String(body.key || '').trim();
    if (!key) {
      await setSetting(env, AI_KEY_SETTING, '');
      return json({ ok: true, provider: 'workers-ai', model: 'Workers AI (رایگان)', hint: '' });
    }
    if (!/^sk-ant-\S{20,}$/.test(key)) return bad('این شکلِ کلید آنتروپیک نیست.');
    /* همان‌جا امتحانش می‌کنیم، وگرنه کلیدِ غلط تا اولین سؤال معلوم نمی‌شود */
    const t = await askKartablAI(env, panel, [{ role: 'user', content: 'فقط بنویس: باشد' }],
      'آزمایشِ کلید است؛ داده‌ای لازم نیست.', { claudeKey: key });
    if (!t.ok) return bad(t.error, 502);
    await setSetting(env, AI_KEY_SETTING, key);
    return json({ ok: true, provider: 'claude', model: CLAUDE_MODEL,
                  hint: key.slice(0, 11) + '…' + key.slice(-4) });
  }

  /* تنظیمات ربات و پشتیبان */
  if (p === '/backup/settings' && m === 'GET') {
    const { token, chat } = await kartablBot(env);
    let botName = '';
    if (token) {
      try {
        const d = await (await fetch(`${TG(token)}/getMe`)).json();
        botName = d.ok ? d.result.username : '';
      } catch (e) { /* اینترنت نبود — فقط اسم ربات را نشان نمی‌دهیم */ }
    }
    return json({ hasToken: !!token, botName, chat: chat || '',
                  last: await getSetting(env, panel.keys.last, null) });
  }

  if (p === '/backup/settings' && m === 'POST') {
    const token = String(body.token || '').trim();
    if (!token) return bad('توکن خالی است.');
    if (!/^\d+:[\w-]{20,}$/.test(token)) return bad('این شکلِ توکن ربات تلگرام نیست.');
    let d;
    try { d = await (await fetch(`${TG(token)}/getMe`)).json(); }
    catch (e) { return bad('به تلگرام نرسیدم: ' + e.message, 502); }
    if (!d.ok) return bad('تلگرام این توکن را نپذیرفت.', 400);
    await setSetting(env, 'kartablBotToken', token);
    return json({ ok: true, botName: d.result.username });
  }

  /* پیدا کردن شناسهٔ گفتگو: بعد از اینکه در ربات /start زد */
  if (p === '/backup/connect' && m === 'POST') {
    const { token } = await kartablBot(env);
    if (!token) return bad('اول توکن ربات را بگذارید.');
    let d;
    try { d = await (await fetch(`${TG(token)}/getUpdates?limit=20`)).json(); }
    catch (e) { return bad('به تلگرام نرسیدم: ' + e.message, 502); }
    if (!d.ok) return bad(d.description || 'تلگرام جواب نداد.', 502);
    const chats = [];
    for (const u of d.result || []) {
      const c = u.message?.chat || u.channel_post?.chat;
      if (c && !chats.find(x => x.id === c.id))
        chats.push({ id: c.id, name: [c.first_name, c.last_name].filter(Boolean).join(' ')
                     || c.title || c.username || String(c.id) });
    }
    if (!chats.length) return bad('هنوز پیامی به ربات نرسیده. در تلگرام ربات را باز کنید و /start بزنید، بعد دوباره همین دکمه را بزنید.', 404);
    const pick = chats[chats.length - 1];
    await setSetting(env, 'kartablChatId', String(pick.id));
    try {
      await fetch(`${TG(token)}/sendMessage`, { method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: pick.id,
          text: `✅ ${panel.title} به این گفتگو وصل شد. از امشب هر شب پشتیبان کامل همین‌جا می‌آید.` }) });
    } catch (e) { /* پیام خوش‌آمد اختیاری است */ }
    return json({ ok: true, chat: String(pick.id), name: pick.name, found: chats.length });
  }

  if (p === '/backup/now' && m === 'POST') {
    const rl = await rateLimit(env, `${panel.id}-backup:` + clientIp(req), 6, 3600);
    if (!rl.ok) return bad('فعلاً بس است. یک ساعت دیگر.', 429);
    const r = await sendKartablBackup(env, req, panel, 'دستی');
    return r.ok ? json(r) : bad(r.error, 502);
  }

  /* گرفتن همان زیپ مستقیم از مرورگر */
  if (p === '/backup/download' && m === 'GET') {
    const { zip, name } = await buildKartablBackup(env, req, panel);
    return new Response(zip, { headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }

  return bad('این مسیر کارتابل وجود ندارد.', 404);
}

/* همان‌جایی که بود صادر می‌شود، تا جای دیگری عوض نشود. */
export { hashPassword, checkPassword, newPassword };
