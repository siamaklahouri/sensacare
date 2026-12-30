/* پنل ادمینِ کارتابل‌ها — <دامنهٔ پنل>/login
   =================================================================
   از این‌جا کارتابل تازه ساخته می‌شود، هر دو رمزِ هر کاربر عوض می‌شود
   و فهرستِ بخش‌های «دیتای شخصی»‌اش تعیین می‌گردد.

   دربارهٔ رمزِ دیتای شخصی یک قاعده هست که این فایل هم می‌شکندش و هم
   نمی‌شکند: کلیدِ رمزگشاییِ آن صندوق هیچ‌وقت به سرور نمی‌رسد. برای
   اینکه ادمین بتواند بازش کند، مرورگرِ کاربر رمزش را با «کلید عمومیِ
   ادمین» می‌پیچد و همان بستهٔ پیچیده روی سرور می‌ماند. کلیدِ خصوصیِ
   ادمین هم روی سرور است، ولی خودش با رمزِ ادمین رمز شده — رمزی که
   برای باز کردنِ این کلید فقط در مرورگرِ ادمین تایپ می‌شود و هیچ‌وقت
   فرستاده نمی‌شود (سرور نسخهٔ PBKDF2-شده‌اش را دارد، نه خودش). یعنی
   سرور هر دو تکه را دارد و باز هم نمی‌تواند بخواند. */

import {
  json, bad, hashPassword, checkPassword, makeSession, readSession, cookieHeader,
  getSetting, setSetting, all, one, run, newPassword, panelBySlug, allPanels,
  PANELS, kartablBot, tgMessage, botMessage, botsReady, siteBots, FEATURES, VIEWS, isFeature, enabledViews, panelByUser,
  handleKartabl, buildAllBackup, sendAllBackup, BK_LAST, BOT_API, noteBadPass, badPassOf,
  waitMsg,
  loadKartabl
} from './kartabl.js';
import { makeZip } from './kartabl-zip.js';
import { multipart } from './multipart.js';
import { JOBS } from './kartabl-jobs.js';
import { digestFor, digestPreview, DIGEST_LOG } from './kartabl-digest.js';
import { SL_SLUG } from './slnews.js';
import { setSlWebhook, recentMessages, toUser, SL_PF, slContact } from './sltech-bot.js';
import { listOrders, setOrder, listCoupons, saveCoupon, dropCoupon,
         VIEW_LABEL as SL_VIEW_LABEL, FREE_VIEWS as SL_FREE_VIEWS,
         DEFAULT_VIEW_PRICE as SL_DEFAULT_VIEW_PRICE,
         DEFAULT_PLANS as SL_DEFAULT_PLANS } from './sltech-shop.js';
import { SHARED_TYPES, EDIT_RULES, allBoxes, saveBox, dropBox, boxCounts, orgBoxCounts } from './shared.js';
import { allRooms, saveRoom, dropRoom } from './chat.js';
import { orgList, saveOrg, dropOrg, pathOf, isOrgId } from './orgs.js';
import { viewShareRows, saveViewShare, dropViewShare, shareableFor, specOf } from './viewshare.js';
import { SECTION_PRESETS } from './sections.js';
import { dropPlannerFiles } from './files.js';
import { dropPlannerPush, pushToAll } from './push.js';
import { listNews, saveNews, publishNews, unpublishNews, dropNews } from './news.js';

export const ADMIN_PAGE = '/login';
/* نشانیِ قبلی. با ۳۰۱ به «/login» می‌رود تا بوکمارک‌ها و لینک‌هایی که
   دست کاربرهاست از کار نیفتند. */
export const ADMIN_PAGE_OLD = '/admin.planer';

/* ادمین هم مثل کارتابل‌ها یک «پنل» است، فقط بی‌داده: همان ساز و کارِ
   کوکی و شمارهٔ نسل بدون نوشتنِ دوبارهٔ آن. */
const ADMIN = {
  id: 'admin.planer',
  cookie: 'kartabl_admin',
  keys: { pass: 'adminPlanerPassHash', gen: 'adminPlanerPassGen' },
  /* قفلِ «یک کارتابل، یک جا» مالِ کارتابل‌هاست نه این‌جا */
  solo: false
};

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,30}$/;
/* نام کاربری کمی بازتر از آدرس است — نقطه و زیرخط هم می‌گیرد — چون
   آدرس در URL می‌نشیند و این یکی فقط در فرمِ ورود. */
const USER_RE = /^[a-z0-9][a-z0-9._-]{1,30}$/;
const ADMIN_USER_KEY = 'adminPlanerUser';
const DEFAULT_ADMIN_USER = 'admin';
const adminUser = env => getSetting(env, ADMIN_USER_KEY, DEFAULT_ADMIN_USER);

/* نامِ کاربری نباید تکراری باشد؛ نه با کاربرِ دیگر، نه با خودِ ادمین.
   وگرنه یکی از آن دو دیگر نمی‌تواند وارد شود. */
async function userTaken(env, user, exceptSlug) {
  if (user === (await adminUser(env)).toLowerCase()) return true;
  const p = await panelByUser(env, user);
  return !!(p && p.slug !== exceptSlug);
}
/* آدرس‌هایی که قبلاً مالِ خودِ سایت‌اند و نباید کارتابل شوند */
const RESERVED = new Set(['admin', 'admin.planer', 'api', 'f', 'v', 'assets', 'cart',
  'checkout', 'shop', 'product', 'products', 'blog', 'about', 'contact', 'login',
  'logout', 'search', 'sitemap', 'robots', 'favicon', '_t', 'icon']);

const KINDS = new Set(['it', 'fin', 'gen']);
const VAULT_TYPES = new Set(['creds', 'inst', 'contacts', 'table', 'exp']);

/* ---------- ساختنِ تنظیماتِ یک کارتابلِ تازه ---------- */

function freshConfig(slug, name, kind, job, vault) {
  return {
    title: 'کارتابل ماهانه ' + name,
    api: slug,
    cookie: 'kartabl_' + slug,
    icon: '/icon-' + (kind === 'it' ? 'siamak' : kind === 'fin' ? 'sina' : 'reza') + '.2.png',
    store: slug + '-planner-v1',
    idb: slug + '-fs-db',
    dbcache: slug + '-db-cache-v1',
    filejson: 'کارتابل-' + name + '-داده.json',
    filexlsx: 'کارتابل-' + name + '-دیتابیس.xlsx',
    folder: 'کارتابل ' + name,
    zip: 'kartabl-' + slug + '-',
    job: job || '',
    user: slug,
    vault: vault,
    keys: {
      state: slug + ':state', db: slug + ':db',
      pass: slug + 'PassHash', gen: slug + 'PassGen',
      last: slug + 'LastBackup', reset: slug + 'PassReset'
    }
  };
}

function cleanVault(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .filter(s => s && typeof s.id === 'string' && SLUG_RE.test(s.id) && VAULT_TYPES.has(s.type))
    .filter(s => !seen.has(s.id) && seen.add(s.id))
    .slice(0, 12)
    .map(s => ({
      id: s.id, type: s.type, title: String(s.title || s.id).slice(0, 60),
      ...(Array.isArray(s.cols)
        ? { cols: s.cols.map(c => String(c).slice(0, 40)).filter(Boolean).slice(0, 10) }
        : {})
    }));
}

const DEFAULT_VAULT = [{ id: 'creds', type: 'creds', title: 'شرکت‌های من' },
                       { id: 'inst', type: 'inst', title: 'اقساط' }];

/* ---------- کارتابلِ نمایشی ----------
   صفحهٔ اصلی یک دکمهٔ «همین حالا ببینم» دارد. تا وقتی کسی دستی
   کارتابلی با آدرسِ demo نساخته بود، آن دکمه به ۴۰۴ می‌رفت — و یک بار
   هم بدتر: به صفحهٔ آن یکی سایت. ساختنش کارِ دستی نیست، پس سرویس
   موقعِ بالا آمدن خودش می‌سازدش.

   چرا gen/sales: کارتابلِ عمومی همان چیزی است که بازدیدکننده اگر
   بخرد می‌گیرد، و «فروش و بازاریابی» را هر کسی می‌فهمد، حتی اگر کارش
   این نباشد. چک‌لیستِ ماهش از همان قالبِ آمادهٔ شغل می‌آید، پس صفحه
   از همان اولین باز شدن پُر است، نه یک جدولِ خالی.

   نوشتن در این کارتابل روی سرور نمی‌نشیند (isDemo) و رمز هم نمی‌خواهد؛
   رمزی که این‌جا ساخته می‌شود فقط برای این است که ردیفش مثلِ بقیه
   کامل باشد. اگر خودتان ساختیدش یا پاکش کردید، این تابع دیگر دست
   به آن نمی‌زند — فقط وقتی اصلاً نباشد می‌سازد. */
export async function ensureDemoPanel(env) {
  const SLUG = 'demo';
  if (!env.DB) return false;
  if (await one(env, 'SELECT slug FROM planners WHERE slug=?', SLUG)) return false;

  const job = 'sales';
  const kind = JOBS[job] ? JOBS[job].kind : 'gen';
  const name = 'نمایشی';
  const cfg = freshConfig(SLUG, name, kind, job, DEFAULT_VAULT);
  cfg.user = SLUG;
  cfg.demo = true;
  if (JOBS[job] && Array.isArray(JOBS[job].views)) cfg.views = JOBS[job].views.slice();
  await run(env, 'INSERT INTO planners(slug,name,kind,cfg,created) VALUES(?,?,?,?,?)',
    SLUG, name, kind, JSON.stringify(cfg), Date.now());
  await setSetting(env, cfg.keys.pass, await hashPassword(newPassword()));
  await setSetting(env, cfg.keys.gen, 1);
  return true;
}

/* ---------- پیام‌های پشتیبانیِ خوانده‌نشده ----------
   تا امروز پیامِ تازه هیچ نشانی در پنل نداشت: فقط به ربات می‌رفت و
   اگر آدم سراغِ تبِ «پیام‌ها» نمی‌رفت، خبردار نمی‌شد. حالا زنگوله
   می‌شمارد و با زدنش همان تب باز می‌شود.

   «خوانده» یعنی تبِ پیام‌ها باز شده؛ یک زمان ذخیره می‌شود و هرچه از
   آن تازه‌تر باشد نخوانده است. */
/* ---------- مهلتِ کارتابل ----------
   پنل تاریخِ پایان می‌فرستد (until، به میلی‌ثانیه) نه تعدادِ روز:
   «تا پانزدهم آذر» چیزی است که آدم در ذهن دارد، و «۳۷ روز» همان را
   با یک حسابِ دستی می‌گفت. عددِ روز هم پذیرفته می‌شود چون سفارش‌های
   فروشگاه با همان می‌آیند.

   خروجی: عددِ لحظهٔ پایان، ۰ یعنی بی‌مهلت، و رشته یعنی ایراد. */
const MAX_UNTIL = 3650 * 86400000;
function untilFrom(body) {
  if (body.until !== undefined && body.until !== null && body.until !== '') {
    const u = Number(body.until);
    if (!Number.isFinite(u) || u < 0) return 'تاریخِ مهلت درست نیست.';
    if (u === 0) return 0;
    if (u < Date.now() - 86400000) return 'تاریخِ مهلت باید از امروز جلوتر باشد.';
    if (u > Date.now() + MAX_UNTIL) return 'تاریخِ مهلت بیش از حد دور است.';
    return Math.round(u);
  }
  if (body.days !== undefined && body.days !== null && body.days !== '') {
    const d = Number(body.days);
    if (!Number.isFinite(d) || d < 0 || d > 3650)
      return 'تعداد روز باید عددی بین ۱ تا ۳۶۵۰ باشد.';
    return d > 0 ? Date.now() + Math.round(d) * 86400000 : 0;
  }
  return null;        /* چیزی نگفته — یعنی دست نزن */
}

const MSG_SEEN = 'msgSeen:admin';
async function msgNews(env) {
  try {
    const since = Number(await getSetting(env, MSG_SEEN, 0)) || 0;
    const r = await one(env,
      `SELECT COUNT(*) AS n, MAX(created) AS last FROM support_msgs
       WHERE dir='in' AND created > ?`, since);
    return { n: Number(r && r.n) || 0, last: Number(r && r.last) || 0, since };
  } catch (e) { return { n: 0, last: 0, since: 0 }; }
}

/* ---------- تنظیماتِ سایت ---------- */
const SITE_KEY = 'sltechSite';
const MAX_PLANS = 6;

/* ---------- فرستادنِ مشخصاتِ ورود ----------
   نام کاربری و رمز را تا حالا دستی جایی می‌نوشتیم و برای کاربر
   می‌فرستادیم. این چند تابع همان کار را از داخلِ پنل انجام می‌دهند،
   با رباتِ بله — همان رباتی که تنظیماتش در سربرگِ «سایت» است. */

/* رقمِ فارسی و عربی در شناسهٔ گفتگو و شمارهٔ موبایل زیاد پیش می‌آید
   (کسی که کیبوردِ فارسی دارد عدد را هم فارسی می‌زند) و بله «chat not
   found» می‌دهد. پس همان‌جا لاتین می‌شوند. */
const latinDigits = s => String(s == null ? '' : s)
  .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/* همان قاعدهٔ index.js: تلگرام و بله شماره را 98912… می‌دهند، ما
   09912… می‌خواهیم. */
function phoneOf(raw) {
  let d = latinDigits(raw).replace(/\D/g, '');
  if (d.startsWith('0098')) d = d.slice(4);
  else if (d.startsWith('98')) d = d.slice(2);
  if (d.startsWith('9') && d.length === 10) d = '0' + d;
  return /^09\d{9}$/.test(d) ? d : '';
}

/* شناسهٔ گفتگوی بله از روی شمارهٔ موبایل — فقط برای کسی که یک‌بار
   شماره‌اش را به رباتِ بله داده باشد. اگر جدول نبود (نصبِ تازه) این
   تابع هم «پیدا نشد» می‌گوید، نه خطای ۵۰۰. */
async function baleChatOf(env, phone) {
  if (!phone) return '';
  try {
    const r = await one(env,
      'SELECT chat_id FROM bot_chats WHERE platform=? AND phone=? ORDER BY created DESC LIMIT 1',
      'bale', phone);
    return r ? String(r.chat_id) : '';
  } catch (e) { return ''; }
}

/* متنِ پیام. همین‌جا یک جا نوشته شده تا پیش‌نمایشی که ادمین روی صفحه
   می‌بیند و چیزی که واقعاً می‌رود یکی باشد. */
export function credsText(user, pass) {
  return [
    'سلام دوست عزیز 🌹',
    '',
    'برای استفاده از سایت پلنر از لینک زیر وارد شو:',
    '',
    '🔗 https://sltech.ir/',
    '',
    '👤 یوزر: ' + user,
    '🔑 پسورد: ' + pass,
    '',
    '📱💻 سایت هم با گوشی و هم با کامپیوتر قابل استفاده‌ست.',
    '',
    'موفق باشی 😊'
  ].join('\n');
}

/* آنچه بیرون می‌رود: همه‌چیز جز توکن‌ها. */
const publicSite = st => ({
  /* اگر ادمین چیزی ننوشته، همان پیش‌فرضی که سایت نشان می‌دهد این‌جا
     هم دیده شود — وگرنه پنل خالی نشان می‌داد و سایت پُر. */
  ...slContact(st),
  phone: st.phone || '', email: st.email || '',
  card: st.card || '', cardName: st.cardName || '',
  /* هر ربات گفتگوی خودش را دارد: پشتیبان و پیام‌ها به هر دو می‌روند. */
  tgChat: st.tgChat || '', baleChat: st.baleChat || '',
  plans: Array.isArray(st.plans) ? st.plans : [],
  /* قیمتِ بخش‌هایی که جزو دیفالت نیستند. صفر یعنی «هنوز نگذاشته‌ام»،
     و سایت همان را نشان می‌دهد تا کسی سرِ قیمت غافلگیر نشود. */
  extraPrice: Number(st.extraPrice || 0),
  customPrice: Number(st.customPrice || 0),
  /* پیش‌فرض دوازده ساعت — ولی عددش دستِ ادمین است، نه دستِ ما. */
  ratesStaleHours: st.ratesStaleHours === undefined ? 12 : Number(st.ratesStaleHours),
  viewPrices: (st.viewPrices && typeof st.viewPrices === 'object') ? st.viewPrices : {},
  /* نامِ بخش‌ها و رایگان‌ها از همان جایی می‌آیند که صفحهٔ خرید
     می‌خواند — تا پنل و سایت یک فهرست داشته باشند. */
  viewLabels: SL_VIEW_LABEL,
  freeViews: SL_FREE_VIEWS,
  /* عددهای پیشنهادی. پنل آن‌ها را در کادرها می‌گذارد تا ادمین
     ببیندشان و با یک ذخیره قطعی‌شان کند — نه اینکه جایی پنهان
     بمانند و بعد سرِ فاکتور معلوم شوند. */
  viewPriceDefaults: SL_DEFAULT_VIEW_PRICE,
  planDefaults: SL_DEFAULT_PLANS
});

/* «هست یا نیست» و چهار رقمِ آخر — نه خودِ توکن. */
const tail = t => (typeof t === 'string' && t.length > 4) ? t.slice(-4) : '';
/* رباتِ قدیمیِ کارتابل کلیدِ خودش را دارد (kartablBotToken) و پشتیبان
   به آن هم می‌رود. تا وقتی این‌جا دیده نمی‌شد، یک توکنِ مرده بی‌صدا
   خطا می‌داد و هیچ جای پنل نمی‌شد برش داشت. */
const botState = (st, old) => ({
  telegram: { set: !!st.tgToken, tail: tail(st.tgToken) },
  bale: { set: !!st.baleToken, tail: tail(st.baleToken) },
  old: { set: !!(old && old.token), tail: tail(old && old.token),
         chat: (old && old.chat) || '' }
});

/* توکنِ رباتِ قدیمی و گفتگویش، همان‌جا که kartablBot می‌خواندشان */
const OLD_BOT = ['kartablBotToken', 'kartablChatId'];
const oldBot = async env => ({
  token: await getSetting(env, OLD_BOT[0], ''),
  chat: await getSetting(env, OLD_BOT[1], '')
});

function cleanSite(body, cur) {
  const site = Object.assign({}, cur);
  const txt = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

  for (const [k, n] of [['telegram', 80], ['bale', 80], ['phone', 30],
                        ['email', 80], ['cardName', 60],
                        ['tgChat', 40], ['baleChat', 40]])
    if (body[k] !== undefined) site[k] = txt(body[k], n);

  if (body.card !== undefined) {
    /* فقط رقم نگه می‌داریم؛ فاصله و خط تیره‌ای که آدم وسطش می‌گذارد
       نباید در داده بماند. */
    const card = txt(body.card, 30).replace(/[^0-9]/g, '');
    if (card && card.length !== 16) return { error: 'شمارهٔ کارت باید ۱۶ رقم باشد.' };
    site.card = card;
  }

  /* ---------- پنجرهٔ قیمتِ کهنه ----------
     وقتی فیدِ بازار می‌افتد، بخش به‌جای خالی شدن آخرین قیمتِ سالم را
     نشان می‌دهد، با سنش. ولی «تا کِی هنوز به درد می‌خورد» قضاوتِ
     کسی است که با آن عدد کار می‌کند، نه قضاوتِ برنامه: برای یکی سه
     ساعت زیاد است، برای دیگری دوازده ساعت هم بهتر از هیچ.
     صفر یعنی «اصلاً قیمتِ کهنه نشان نده». */
  if (body.ratesStaleHours !== undefined) {
    const h = Number(body.ratesStaleHours);
    if (!Number.isFinite(h) || h < 0 || h > 48)
      return { error: 'پنجرهٔ قیمتِ کهنه باید عددی بین ۰ تا ۴۸ ساعت باشد.' };
    site.ratesStaleHours = Math.round(h * 10) / 10;
  }

  /* قیمتِ بخشِ اضافه و بخشِ سفارشی‌شده. یک بار این‌جا نوشته می‌شود و
     هم صفحهٔ خرید و هم حسابِ سرور از همین می‌خوانند — تا قیمتی که
     مشتری می‌بیند همان باشد که فاکتور می‌شود. */
  for (const key of ['extraPrice', 'customPrice']) {
    if (body[key] === undefined) continue;
    const v = Number(body[key]);
    if (!Number.isFinite(v) || v < 0 || v > 1e12)
      return { error: 'قیمتِ بخش‌ها درست نیست.' };
    site[key] = Math.round(v);
  }

  /* قیمتِ جدا برای هر بخش. خالی گذاشتن یعنی «همان قیمتِ عمومی» — پس
     لازم نیست برای همه عدد نوشت، فقط برای آن‌هایی که فرق دارند. */
  if (body.viewPrices !== undefined) {
    if (!body.viewPrices || typeof body.viewPrices !== 'object')
      return { error: 'قیمتِ بخش‌ها درست نیست.' };
    const out = {};
    for (const [k, raw] of Object.entries(body.viewPrices).slice(0, 60)) {
      const id = String(k).trim().slice(0, 30);
      if (!/^[a-z0-9_-]+$/i.test(id)) continue;
      if (raw === '' || raw === null || raw === undefined) continue;
      const v = Number(raw);
      if (!Number.isFinite(v) || v < 0 || v > 1e12)
        return { error: 'قیمتِ بخشِ «' + id + '» درست نیست.' };
      out[id] = Math.round(v);
    }
    site.viewPrices = out;
  }

  if (body.plans !== undefined) {
    if (!Array.isArray(body.plans)) return { error: 'فهرست پلن‌ها درست نیست.' };
    const plans = [];
    for (const raw of body.plans.slice(0, MAX_PLANS)) {
      const name = txt(raw && raw.name, 40);
      if (!name) continue;
      const price = Number(raw.price);
      const days = Number(raw.days);
      if (!Number.isFinite(price) || price < 0 || price > 1e12)
        return { error: 'قیمتِ «' + name + '» درست نیست.' };
      if (!Number.isFinite(days) || days < 0 || days > 3650)
        return { error: 'مدتِ «' + name + '» باید بین ۰ تا ۳۶۵۰ روز باشد.' };
      /* دو نوع پلن: «شخصی» که به ازای هر کارتابل حساب می‌شود، و
         «سازمانی» که تا تعدادِ پایه یک قیمتِ ثابت دارد و بعد از آن
         نفر به نفر. یک فرمول هر دو را می‌پوشاند:
             قیمت = price + max(۰، نفرات − baseSeats) × perSeat
         شخصی یعنی baseSeats=۱ و perSeat برابرِ price. */
      const tier = raw.tier === 'org' ? 'org' : 'personal';
      let baseSeats = Math.round(Number(raw.baseSeats));
      if (!Number.isFinite(baseSeats) || baseSeats < 1) baseSeats = tier === 'org' ? 2 : 1;
      if (baseSeats > 200) baseSeats = 200;
      let perSeat = Math.round(Number(raw.perSeat));
      if (!Number.isFinite(perSeat) || perSeat < 0) perSeat = tier === 'org' ? 0 : Math.round(price);
      if (perSeat > 1e12) return { error: 'قیمتِ هر نفرِ اضافهٔ «' + name + '» درست نیست.' };
      plans.push({ name, price: Math.round(price), days: Math.round(days),
                   tier, baseSeats, perSeat, note: txt(raw.note, 120) });
    }
    site.plans = plans;
  }

  /* توکن: خالی یعنی دست نزن، «-» یعنی پاکش کن. */
  for (const [field, key] of [['tgToken', 'tgToken'], ['baleToken', 'baleToken']]) {
    if (body[field] === undefined) continue;
    const v = String(body[field]).trim();
    if (!v) continue;
    if (v === '-') { delete site[key]; continue; }
    if (v.length < 20) return { error: 'توکنِ ربات کوتاه‌تر از آن است که درست باشد.' };
    site[key] = v.slice(0, 200);
  }
  return { site };
}

/* ---------- سیاههٔ کارها ----------
   هر کاری که ادمین می‌کند این‌جا می‌ماند. نه برای اینکه به کسی
   گزارش برود، برای اینکه اگر فردا چیزی سرِ جایش نبود بشود فهمید
   کِی و چه اتفاقی افتاده. */
const plannerSlugs = async env =>
  (await all(env, 'SELECT slug FROM planners')).map(r => r.slug);

async function log(env, what, slug, note) {
  try {
    await run(env, 'INSERT INTO admin_log(at, what, slug, note) VALUES(?,?,?,?)',
      Date.now(), what, slug || '', note || '');
  } catch (e) { /* جدول نبود؟ کارِ ادمین نباید بخاطرش بخوابد */ }
}

/* ---------- مسیرها ---------- */

export async function handleAdminPlaner(env, req, p, m, body, helpers) {
  const { rateLimit, clientIp } = helpers;

  /* ---------- اولین راه‌اندازی ----------
     تا وقتی رمزی نیست این پنل بی‌صاحب است، و هر کسی که آدرس را حدس بزند
     می‌تواند صاحبش شود. پس رمزِ اول با کدی گذاشته می‌شود که فقط به همان
     گفتگوی تلگرامی می‌رود که پشتیبان‌ها می‌روند — یعنی فقط کسی که به آن
     ربات دسترسی دارد. */
  if (p === '/setup-code' && m === 'POST') {
    if (await getSetting(env, ADMIN.keys.pass, ''))
      return bad('رمز ادمین از قبل تنظیم شده.', 409);
    const rl = await rateLimit(env, 'adminplaner-code:' + clientIp(req), 5, 3600);
    if (!rl.ok) return bad('درخواست‌ها زیاد شد. یک ساعت دیگر.', 429);
    if (!(await botsReady(env)))
      return bad('ربات وصل نیست، پس جایی برای فرستادن کد نیست.', 503);
    const code = newPassword(2, 4);
    await setSetting(env, 'adminPlanerSetupCode',
      { hash: await hashPassword(code), until: Date.now() + 15 * 60 * 1000 });
    const sent = await botMessage(env,
      '🛠 <b>راه‌اندازی پنل کارتابل‌ها</b>\n\n' +
      `<code>${code}</code>\n\n` +
      'این کد تا ۱۵ دقیقه معتبر است و فقط برای گذاشتنِ رمزِ اولِ پنل به کار می‌آید. ' +
      'اگر شما این درخواست را نداده‌اید، یعنی کسی آدرس پنل را پیدا کرده — ' +
      'همین حالا خودتان رمز را بگذارید.');
    if (!sent.ok) return bad('به ربات نرسید: ' + sent.error, 502);
    return json({ ok: true });
  }

  if (p === '/setup' && m === 'POST') {
    if (await getSetting(env, ADMIN.keys.pass, ''))
      return bad('رمز ادمین از قبل تنظیم شده. از همان استفاده کنید.', 409);
    const rl = await rateLimit(env, 'adminplaner-setup:' + clientIp(req), 10, 3600);
    if (!rl.ok) return bad('تلاش زیاد بود.', 429);
    const saved = await getSetting(env, 'adminPlanerSetupCode', null);
    if (!saved || !saved.hash) return bad('اول کدِ راه‌اندازی را بگیرید.', 403);
    if (!(saved.until > Date.now())) return bad('کد منقضی شده. یکی تازه بگیرید.', 403);
    const codeCheck = await checkPassword(String(body.code || '').trim(), saved.hash);
    if (!codeCheck.ok) return bad('کدِ راه‌اندازی درست نیست.', 403);
    const pass = String(body.password || '').trim();
    if (pass.length < 10) return bad('رمزِ ادمین دست‌کم ۱۰ حرف باشد.');
    /* نامِ کاربریِ ادمین هم همین‌جا انتخاب می‌شود؛ نگفته باشد «admin». */
    const user = (String(body.user || '').trim() || DEFAULT_ADMIN_USER).toLowerCase();
    if (!USER_RE.test(user))
      return bad('نام کاربری فقط حروف انگلیسی کوچک، عدد، نقطه، خط تیره و زیرخط — بین ۲ تا ۳۱ حرف.');
    if (await panelByUser(env, user)) return bad('این نام کاربری مالِ یکی از کارتابل‌هاست.');
    await setSetting(env, ADMIN_USER_KEY, user);
    await setSetting(env, ADMIN.keys.pass, await hashPassword(pass));
    await setSetting(env, ADMIN.keys.gen, 1);
    await setSetting(env, 'login:admin.planer', Date.now());
    await run(env, 'DELETE FROM settings WHERE k=?', 'adminPlanerSetupCode');
    await log(env, 'setup', '', '');
    return json({ ok: true, lastLogin: 0 }, 200,
      { 'Set-Cookie': cookieHeader(ADMIN, await makeSession(env, ADMIN, 1), 1) });
  }

  /* ---------- ورودِ مشترک ----------
     یک صفحهٔ ورود برای همه: کاربر نام کاربری و رمزش را می‌زند و به
     کارتابلِ خودش می‌رود؛ ادمین همان‌جا وارد پنل می‌شود. چون هر دو از
     یک فرم می‌آیند، پیامِ خطا هم یکی است — وگرنه همین صفحه می‌شد
     فهرستی از اینکه کدام نام کاربری روی سایت هست.

     نشستی هم که این‌جا ساخته می‌شود دقیقاً همان نشستِ خودِ کارتابل
     است (همان کوکی، همان نسلِ رمز)، پس عوض‌شدنِ رمز از هر جایی که
     باشد این ورود را هم باطل می‌کند. */
  /* کدِ گامِ دوم: شش رقم، ده دقیقه، پنج تلاش. خودِ کد ذخیره نمی‌شود —
     درهم‌سازی‌اش می‌نشیند، مثل هر رمزِ دیگری. */
  async function startAdminCode(env2, req2) {
    const bots = await siteBots(env2);
    if (!bots.length)
      return { error: 'ورودِ دومرحله‌ای روشن است ولی هیچ رباتی تنظیم نشده. ' +
                      'از روی سرور خاموشش کنید: node server/index.js --admin-2fa off', status: 503 };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await setSetting(env2, 'admin2fa:pending', {
      hash: await hashPassword(code), exp: Date.now() + 10 * 60 * 1000, tries: 0 });
    const r = await botMessage(env2,
      'کدِ ورود به پنلِ SLTech: <b>' + code + '</b>\nده دقیقه اعتبار دارد.' +
      '\nاگر خودتان وارد نشده‌اید، همین حالا رمزِ ادمین را عوض کنید.');
    if (!r.ok) return { error: 'کد فرستاده نشد: ' + (r.error || 'نامعلوم'), status: 502 };
    return { ok: true, to: r.to || [] };
  }

  /* گامِ دومِ ورودِ ادمین */
  if (p === '/signin/code' && m === 'POST') {
    const rl = await rateLimit(env, 'adminplaner-code:' + clientIp(req), 20, 900);
    if (!rl.ok) return bad('تلاش زیاد بود. چند دقیقه صبر کنید.', 429);
    const pend = await getSetting(env, 'admin2fa:pending', null);
    if (!pend || !pend.hash) return bad('کدی در جریان نیست. از اول وارد شوید.', 409);
    if (Date.now() > Number(pend.exp || 0)) {
      await setSetting(env, 'admin2fa:pending', null);
      return bad('کد منقضی شده. از اول وارد شوید.', 409);
    }
    if (Number(pend.tries || 0) >= 5) {
      await setSetting(env, 'admin2fa:pending', null);
      return bad('پنج بار اشتباه شد. از اول وارد شوید.', 429);
    }
    const code = String(body.code || '').replace(/[^0-9]/g, '');
    const okCode = code && (await checkPassword(code, pend.hash)).ok;
    if (!okCode) {
      await setSetting(env, 'admin2fa:pending',
        Object.assign({}, pend, { tries: Number(pend.tries || 0) + 1 }));
      return bad('کد درست نیست.', 401);
    }
    await setSetting(env, 'admin2fa:pending', null);
    const days = body.remember ? 7 : 1;
    const prev = await getSetting(env, 'login:admin.planer', 0);
    await setSetting(env, 'login:admin.planer', Date.now());
    await log(env, 'login', '', 'ورودِ مشترک (با کد)');
    return json({ ok: true, admin: true, name: 'ادمین', lastLogin: prev || 0 }, 200,
      { 'Set-Cookie': cookieHeader(ADMIN, await makeSession(env, ADMIN, days), days) });
  }

  /* روشن و خاموش کردنِ گامِ دوم — فقط از داخلِ پنل، یعنی کسی که همین
     حالا وارد است. */
  if (p === '/admin2fa' && m === 'POST') {
    const want = !!body.on;
    if (want && !(await siteBots(env)).length)
      return bad('اول در «تنظیمات سایت» رباتی تنظیم کنید؛ کد باید جایی برود.');
    await setSetting(env, 'admin2fa', want);
    await log(env, 'admin2fa', '', want ? 'روشن' : 'خاموش');
    return json({ ok: true, on: want });
  }

  if (p === '/signin' && m === 'POST') {
    /* سقف را دست‌ودل‌بازتر از یک کارتابلِ تنها گرفته‌ایم: این‌جا همهٔ
       کاربرها از یک فرم وارد می‌شوند و چند نفرشان می‌توانند پشتِ یک
       IP باشند. جلوی حدسِ پیاپیِ رمز را هم PBKDF2 و هم مکثِ خودِ
       بررسیِ رمز می‌گیرد. */
    const rl = await rateLimit(env, 'adminplaner-signin:' + clientIp(req), 12, 30);
    if (!rl.ok) return bad(waitMsg(rl.retry), 429);
    const rlh = await rateLimit(env, 'adminplaner-signinh:' + clientIp(req), 300, 3600);
    if (!rlh.ok) return bad('تلاش بیش از حد. یک ساعت دیگر.', 429);
    const user = String(body.user || '').trim().toLowerCase();
    const pass = String(body.password || '');
    const nope = () => bad('نام کاربری یا رمز درست نیست.', 401);
    if (!user || !pass) return nope();
    const days = body.remember ? 7 : 1;

    if (user === (await adminUser(env)).toLowerCase()) {
      const stored = await getSetting(env, ADMIN.keys.pass, '');
      if (!stored) return bad('هنوز رمزِ ادمین گذاشته نشده.', 409);
      const check = await checkPassword(pass, stored);
      if (!check.ok) {
        if (check.status === 401) await noteBadPass(env, 'admin.planer', clientIp(req));
        return check.status === 429 ? bad(check.error, 429) : nope();
      }
      /* ---------- گامِ دوم ----------
         پنلِ ادمین تا امروز فقط رمز داشت: هرکس رمز را می‌دانست —
         از روی یک مرورگرِ باز، یک کی‌لاگر، یا یک رمزِ تکراری — همه‌چیز
         را داشت. حالا اگر صاحبش خواسته باشد، یک کدِ شش‌رقمی هم به
         همان گفتگوی تلگرامی می‌رود که پشتیبان‌ها می‌روند.

         عمداً اختیاری است و پیش‌فرض خاموش: اگر ربات روزی از کار
         بیفتد، نباید صاحبِ سایت پشتِ درِ خودش بماند. راهِ خاموش کردنش
         هم از خودِ سرور هست (node server/index.js --admin-2fa off)،
         که دستِ کسی است که به سرور دسترسی دارد — یعنی همان کسی که
         اصلاً این قفل برای او نیست. */
      if (await getSetting(env, 'admin2fa', false)) {
        const r2 = await startAdminCode(env, req);
        if (r2.error) return bad(r2.error, r2.status || 503);
        return json({ needCode: true, to: r2.to });
      }
      const prev = await getSetting(env, 'login:admin.planer', 0);
      await setSetting(env, 'login:admin.planer', Date.now());
      await log(env, 'login', '', 'ورودِ مشترک');
      return json({ ok: true, admin: true, name: 'ادمین', lastLogin: prev || 0 }, 200,
        { 'Set-Cookie': cookieHeader(ADMIN, await makeSession(env, ADMIN, days), days) });
    }

    const panel = await panelByUser(env, user);
    if (!panel) return nope();
    const stored = await getSetting(env, panel.keys.pass, '');
    if (!stored) return nope();
    const check = await checkPassword(pass, stored);
    if (!check.ok) {
      if (check.status === 401) await noteBadPass(env, panel.slug, clientIp(req));
      return check.status === 429 ? bad(check.error, 429) : nope();
    }
    /* رمزِ درست را اول بررسی می‌کنیم و بعد می‌گوییم کارتابل بسته است:
       این‌طور کسی که رمز را ندارد از پیام هم چیزی نمی‌فهمد. */
    if (panel.disabled)
      return bad(panel.expired && !panel.manualOff
        ? 'مهلتِ استفاده از این کارتابل تمام شده. با مدیر تماس بگیرید.'
        : 'این کارتابل فعلاً بسته است. با مدیر تماس بگیرید.', 403);
    const loginKey = 'login:' + panel.slug;
    const prev = await getSetting(env, loginKey, 0);
    await setSetting(env, loginKey, Date.now());
    return json({ ok: true, admin: false, go: panel.page, name: panel.name,
                  lastLogin: prev || 0 }, 200,
      { 'Set-Cookie': cookieHeader(panel, await makeSession(env, panel, days), days) });
  }

  /* فراموشیِ رمز از همین صفحه: نام کاربری را می‌گیریم تا بفهمیم کدام
     کارتابل، و بقیه‌اش دقیقاً همان مسیرِ فراموشیِ خودِ کارتابل است —
     رمزِ تازه فقط به رباتِ پشتیبان می‌رود، نه به این صفحه. */
  if (p === '/forgot' && m === 'POST') {
    const rl = await rateLimit(env, 'adminplaner-forgot:' + clientIp(req), 6, 3600);
    if (!rl.ok) return bad('درخواست‌ها زیاد شد. یک ساعت دیگر.', 429);
    const user = String(body.user || '').trim().toLowerCase();
    if (!user) return bad('اول نام کاربری را بنویسید.');
    const panel = await panelByUser(env, user);
    if (!panel) return bad('چنین نام کاربری‌ای نیست.', 404);
    if (panel.disabled) return bad('این کارتابل فعلاً بسته است. با مدیر تماس بگیرید.', 403);
    return handleKartabl(env, req, panel, '/forgot', 'POST', body, helpers);
  }

  if (p === '/login' && m === 'POST') {
    const rl = await rateLimit(env, 'adminplaner-login:' + clientIp(req), 6, 30);
    if (!rl.ok) return bad(waitMsg(rl.retry), 429);
    const rlh = await rateLimit(env, 'adminplaner-loginh:' + clientIp(req), 100, 3600);
    if (!rlh.ok) return bad('تلاش بیش از حد. یک ساعت دیگر.', 429);
    const stored = await getSetting(env, ADMIN.keys.pass, '');
    const check = await checkPassword(String(body.password || ''), stored);
    if (!check.ok) return bad(check.error, check.status);
    const days = body.remember ? 7 : 1;
    const prev = await getSetting(env, 'login:admin.planer', 0);
    await setSetting(env, 'login:admin.planer', Date.now());
    await log(env, 'login', '', '');
    return json({ ok: true, lastLogin: prev || 0 }, 200,
      { 'Set-Cookie': cookieHeader(ADMIN, await makeSession(env, ADMIN, days), days) });
  }

  if (p === '/logout' && m === 'POST')
    return json({ ok: true }, 200, { 'Set-Cookie': cookieHeader(ADMIN, '', 0) });

  /* readSession برای نشستی که جایش را داده یک شیء برمی‌گرداند، نه
     null. این‌جا با solo:false هیچ‌وقت پیش نمی‌آید، ولی یک شرطِ حقیقی
     که فردا بی‌صدا به یک درِ باز تبدیل شود ارزشِ این دو خط را ندارد. */
  const raw = await readSession(env, ADMIN, req);
  const session = (raw && raw.taken) ? null : raw;
  if (p === '/me')
    return json(session
      ? { in: true, lastLogin: await getSetting(env, 'login:admin.planer', 0),
          user: await adminUser(env) }
      : { in: false, needsSetup: !(await getSetting(env, ADMIN.keys.pass, '')) });
  if (!session) return bad('وارد نشده‌اید.', 401);

  /* ---- فهرستِ کارتابل‌ها ---- */
  if (p === '/planners' && m === 'GET') {
    const rows = await all(env, 'SELECT slug, name, kind, cfg, created FROM planners ORDER BY created, slug');
    const known = new Set(rows.map(r => r.slug));
    const items = [];
    for (const r of rows) {
      let c = {};
      try { c = JSON.parse(r.cfg); } catch (e) { /* خرابش را هم نشان بده */ }
      items.push({
        slug: r.slug, name: r.name, kind: r.kind, job: c.job || '',
        user: String(c.user || r.slug).toLowerCase(),
        /* «disabled» یعنی ادمین با دست بسته؛ «closed» یعنی عملاً بسته
           است — چه با دست، چه چون مهلتش سر رسیده. */
        disabled: !!c.disabled,
        until: Number(c.until) || 0,
        closed: !!c.disabled || (Number(c.until) > 0 && Date.now() > Number(c.until)),
        off: (Array.isArray(c.off) ? c.off : []).filter(f => FEATURES.includes(f)),
        views: enabledViews(c, r.kind === 'it' ? 'it' : r.kind === 'fin' ? 'fin' : 'gen'),
        core: Object.values(PANELS).some(b => b.slug === r.slug),
        vault: Array.isArray(c.vault) ? c.vault : DEFAULT_VAULT,
        url: '/' + r.slug + '/', created: r.created,
        /* نامِ مسیرِ API — برای نشان دادنِ آدرسِ فرستندهٔ گزارشِ Veeam.
           همیشه برابرِ slug نیست: کارتابلِ سیامک «kartabl» است. */
        api: c.api || r.slug,
        /* مقصدِ بله که بارِ قبل کار کرد — تا دکمهٔ «ارسال مشخصات»
           دوباره نپرسد. رمز این‌جا نیست؛ آن هیچ‌جا ذخیره نمی‌شود. */
        phone: String(c.phone || ''), bale: String(c.bale || ''),
        /* خلاصهٔ صبحگاهی: شناسهٔ گفتگوی جداگانه (خالی یعنی به ربات‌های
           خودِ سایت) و خاموش‌بودنش. */
        digest: { chat: String((c.digest || {}).chat || ''), off: !!(c.digest || {}).off },
        hasPassword: !!(await getSetting(env, (c.keys || {}).pass || '', '')),
        hasReadOnly: !!(await getSetting(env, 'ropass:' + r.slug, '')),
        tfa: !!(await getSetting(env, 'tfa:' + r.slug, 0)),
        lastLogin: await getSetting(env, 'login:' + r.slug, 0),
        /* آخرین باری که این کارتابل واقعاً کار کرده — نه لحظهٔ زدنِ
           رمز. کسی که وارد مانده، «ورود»ش قدیمی است ولی این تازه. */
        lastSeen: await getSetting(env, 'seen:' + r.slug, 0),
        /* تلاشِ ناموفقِ ورود — تا ادمین ببیند کسی دمِ درِ کدام کارتابل
           ایستاده. خودِ رمزِ غلط ذخیره نمی‌شود. */
        badPass: await badPassOf(env, r.slug),
        /* آخرین نوبتِ پشتیبانِ خودِ این کارتابل — زنگوله از همین
           می‌فهمد که یک کانال نگرفته. تا امروز فقط در سربرگِ
           «گزارش» بود، که کسی سری‌به‌سری بازش نمی‌کند. */
        lastBackup: await getSetting(env, (c.keys || {}).last || '', null),
        hasEscrow: !!(await getSetting(env, 'escrow:' + r.slug, null)),
        builtin: false
      });
    }
    /* کارتابل‌هایی که هنوز فقط داخل کد هستند هم دیده شوند */
    for (const b of Object.values(PANELS))
      if (!known.has(b.slug))
        items.push({ slug: b.slug, name: b.name, kind: b.kind, job: '', vault: DEFAULT_VAULT,
                     user: b.user || b.slug,
                     disabled: false, closed: false, core: true, off: [], until: 0,
                     views: (VIEWS[b.kind] || []).map(v => v.id),
                     url: b.page, created: 0, builtin: true, api: b.api || b.slug,
                     phone: '', bale: '',
                     digest: { chat: '', off: false },
                     hasPassword: !!(await getSetting(env, b.keys.pass, '')),
                     hasReadOnly: !!(await getSetting(env, 'ropass:' + b.slug, '')),
                     tfa: !!(await getSetting(env, 'tfa:' + b.slug, 0)),
                     lastLogin: await getSetting(env, 'login:' + b.slug, 0),
                     lastSeen: await getSetting(env, 'seen:' + b.slug, 0),
                     badPass: await badPassOf(env, b.slug),
                     lastBackup: await getSetting(env, b.keys.last, null),
                     hasEscrow: !!(await getSetting(env, 'escrow:' + b.slug, null)) });
    return json({
      items,
      /* آخرین اجرای خلاصهٔ صبحگاهی. بی این، «هیچ پیامی نیامد» دو معنی
         دارد — «چیزی نبود» و «کار خراب است» — و از بیرون یکی به نظر
         می‌رسند. */
      digestLog: await getSetting(env, DIGEST_LOG, null),
      kinds: [
        { id: 'gen', label: 'عمومی', icon: 'folder',
          note: 'داشبورد، چک‌لیست ماهانه، برنامهٔ روزانه، دیتای شخصی، دستیار — برای هر شغلی' },
        { id: 'it', label: 'مدیر IT', icon: 'monitor',
          note: 'همهٔ بخش‌های عمومی، به‌علاوهٔ سرورها و بکاپ، شرکت‌ها، MVPN و تبدیل تاریخ' },
        { id: 'fin', label: 'مالی', icon: 'money',
          note: 'اسناد دریافتنی و پرداختنی، بدهی‌ها، منابع و مصارف، بانک، بودجه و طرف‌حساب‌ها' }
      ],
      /* پیشنهادِ هر شغل هم می‌رود، تا پنل با انتخابِ شغل تیک‌ها را
         همان‌جا جابه‌جا کند. */
      jobs: Object.entries(JOBS).map(([id, j]) => ({ id, label: j.label, views: j.views || [] })),
      vaultTypes: [{ id: 'creds', label: 'شرکت‌ها و رمزها' }, { id: 'inst', label: 'اقساط و وام' },
                   { id: 'contacts', label: 'دفتر تلفن' }, { id: 'exp', label: 'هزینه‌ها' },
                   { id: 'table', label: 'جدول دل‌خواه' }],
      features: [
        { id: 'pass', label: 'عوض کردن رمز ورود', note: 'کاربر بتواند رمز ورودِ خودش را عوض کند' },
        { id: 'backup', label: 'تنظیم رباتِ پشتیبان', note: 'ربات و گفتگوی پشتیبان و ارسال دستی' },
        { id: 'ai', label: 'دستیار هوشمند', note: 'خودِ دستیار — بخشش از نوار کنار برداشته می‌شود' },
        { id: 'aikey', label: 'تنظیم موتور دستیار', note: 'کاربر نتواند کلید هوش مصنوعی را عوض کند' },
        { id: 'vault', label: 'دیتای شخصی', note: 'بخش رمزدارِ شخصی کاربر' },
        { id: 'files', label: 'پشتیبان و بازیابی دستی', note: 'دکمه‌های گرفتن و برگرداندن فایل' },
        { id: 'xlsx', label: 'خواندن از اکسل', note: 'یک‌بار فایل را می‌خواند و داخل کارتابل می‌نشاند — بعدش دیگر به فایل کاری ندارد' },
        { id: 'folder', label: 'آینهٔ اکسل روی سیستم', note: 'اتصال همیشگی به پوشهٔ مشترک — با «خواندن از اکسل» فرق دارد' },
        { id: 'export', label: 'خروجیِ اکسل از جدول‌ها', note: 'دکمهٔ اکسل کنارِ سرتیترِ هر جدول، به‌علاوهٔ اکسل و PDFِ برنامهٔ ماه — دقیقاً همان چیزی که روی صفحه دیده می‌شود بیرون می‌آید، با جست‌وجو و فیلتر و ترتیبش' },
        { id: 'charts', label: 'چیدنِ نمودارهای داشبورد', note: 'کاربر نمودارهای آماده را خاموش و روشن کند و از جدول‌های خودش نمودار بسازد' }
      ],
      /* بخش‌های خودِ کارتابل، جدا برای هر نوع */
      views: VIEWS,
      escrowReady: !!(await getSetting(env, 'vaultEscrowPub', null)),
      adminBadPass: await badPassOf(env, 'admin.planer'),
      /* بدونِ توکنِ بله دکمهٔ «ارسال مشخصات» کاری از پیش نمی‌برد، پس
         همان‌جا می‌گوید اول کجا را پر کنند. */
      baleReady: !!String(((await getSetting(env, SITE_KEY, {})) || {}).baleToken || '').trim(),
      /* آخرین تلاشِ پشتیبانِ همگانی — تا اگر نرفته، همین‌جا دیده شود
         و لازم نباشد کسی حدس بزند چرا چیزی نیامده. */
      backupAll: await getSetting(env, BK_LAST, null),
      /* پیام‌های پشتیبانیِ خوانده‌نشده — زنگوله از همین خبر می‌دهد */
      msgNews: await msgNews(env),
      /* خطاهای برنامه در شبانه‌روزِ گذشته. سرویس خودش سرِ هر خطای تازه
         پیام می‌دهد، ولی پیام در انبوهِ گفتگو گم می‌شود؛ این‌جا همیشه
         جلوی چشم است تا کسی که وارد پنل می‌شود ببیند چیزی هست یا نه. */
      appErrors: await appErrorSummary(env)
    });
  }

  /* خلاصهٔ خطاهای برنامه. جزئیات در «ops.sh errors» است؛ این‌جا فقط
   باید بگوید «چیزی هست یا نه» و چه چیزی. */
async function appErrorSummary(env) {
  try {
    const since = Date.now() - 86400000;
    const rows = await all(env,
      `SELECT method, path, msg, n, last FROM app_errors
        WHERE last >= ? ORDER BY n DESC LIMIT 5`, since);
    if (!rows.length) return { kinds: 0, total: 0, top: [] };
    const sum = await one(env,
      'SELECT COUNT(*) k, COALESCE(SUM(n),0) n FROM app_errors WHERE last >= ?', since);
    return { kinds: Number(sum.k) || 0, total: Number(sum.n) || 0,
             top: rows.map(r => ({ method: r.method, path: r.path,
                                   msg: String(r.msg || '').slice(0, 120),
                                   n: Number(r.n) || 0, last: Number(r.last) || 0 })) };
  } catch (e) { return { kinds: 0, total: 0, top: [] }; }
}

/* ---- مقاله‌های دامنهٔ پنل ----
   متنش ساده است، نه HTML: هر خطِ خالی پاراگراف، «## » تیتر، «- »
   فهرست. چرایش در src/slnews.js. */
async function handleArticles(env, p, m, body) {
  if (p === '/articles' && m === 'GET') {
    const rows = await all(env,
      `SELECT slug, title, excerpt, created, updated, published,
              length(body) AS size FROM sl_articles ORDER BY created DESC`).catch(() => []);
    return json({ ok: true, articles: rows });
  }

  const one0 = /^\/articles\/([a-z0-9-]+)$/.exec(p);
  if (one0 && m === 'GET') {
    const row = await one(env, 'SELECT * FROM sl_articles WHERE slug=?', one0[1]);
    if (!row) return bad('مقاله پیدا نشد.', 404);
    return json({ ok: true, article: row });
  }

  if (p === '/articles' && m === 'POST') {
    const slug = String(body.slug || '').trim().toLowerCase();
    const title = String(body.title || '').trim().slice(0, 120);
    if (!SL_SLUG.test(slug))
      return bad('نشانی فقط حروف انگلیسی کوچک، عدد و خط تیره — بین ۲ تا ۴۸ حرف.');
    if (!title) return bad('عنوان لازم است.');
    if (slug === 'maghale') return bad('این نشانی مالِ خودِ فهرست است.');
    const now = Date.now();
    const cur = await one(env, 'SELECT created FROM sl_articles WHERE slug=?', slug);
    await run(env, `INSERT INTO sl_articles(slug,title,excerpt,body,created,updated,published)
      VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(slug) DO UPDATE SET title=excluded.title, excerpt=excluded.excerpt,
        body=excluded.body, updated=excluded.updated, published=excluded.published`,
      slug, title, String(body.excerpt || '').trim().slice(0, 300),
      String(body.body || ''), (cur && cur.created) || now, now,
      body.published ? 1 : 0);
    await log(env, cur ? 'article-edit' : 'article-new', slug, title.slice(0, 40));
    return json({ ok: true, slug, url: '/maghale/' + slug + '/' });
  }

  if (one0 && m === 'DELETE') {
    await run(env, 'DELETE FROM sl_articles WHERE slug=?', one0[1]);
    await log(env, 'article-del', one0[1], '');
    return json({ ok: true });
  }
  return null;
}

/* ---- ساختنِ کارتابل ---- */
  {
    const r = await handleArticles(env, p, m, body);
    if (r) return r;
  }

  if (p === '/planners' && m === 'POST') {
    const name = String(body.name || '').trim().slice(0, 40);
    const slug = String(body.slug || '').trim().toLowerCase();
    const kind = String(body.kind || 'gen');
    const job = String(body.job || '');
    if (!name) return bad('نام شخص را بنویسید.');
    if (!SLUG_RE.test(slug))
      return bad('آدرس فقط حروف انگلیسی کوچک، عدد و خط تیره — بین ۲ تا ۳۱ حرف.');
    if (RESERVED.has(slug)) return bad('این آدرس مالِ خودِ سایت است. یکی دیگر انتخاب کنید.');
    if (!KINDS.has(kind)) return bad('نوع کارتابل درست نیست.');
    if (job && !JOBS[job]) return bad('شغل انتخاب‌شده را نمی‌شناسم.');
    if (await one(env, 'SELECT slug FROM planners WHERE slug=?', slug))
      return bad('کارتابلی با این آدرس هست.');
    if (Object.values(PANELS).some(b => b.slug === slug))
      return bad('کارتابلی با این آدرس هست.');

    /* نام کاربری: اگر چیزی نگفته باشد، همان آدرس. */
    const user = (String(body.user || '').trim() || slug).toLowerCase();
    if (!USER_RE.test(user))
      return bad('نام کاربری فقط حروف انگلیسی کوچک، عدد، نقطه، خط تیره و زیرخط — بین ۲ تا ۳۱ حرف.');
    if (await userTaken(env, user))
      return bad('این نام کاربری گرفته شده.');

    /* تیکِ ادمین در همان فرمِ ساخت هم خوانده می‌شود؛ اگر چیزی نگفته
       باشد، پیشنهادِ شغل می‌نشیند. */
    const allViews = (VIEWS[kind] || []).map(v => v.id);
    const views = Array.isArray(body.views)
      ? body.views.filter(v => allViews.includes(v)) : null;
    const vault = cleanVault(body.vault);
    const cfg = freshConfig(slug, name, kind, job, vault.length ? vault : DEFAULT_VAULT);
    cfg.user = user;
    /* مهلت را هم می‌شود همین‌جا گذاشت، نه اینکه اول بسازی و بعد ویرایش
       کنی — مخصوصاً وقتی کارتابل از روی یک سفارشِ چندروزه ساخته می‌شود. */
    const until0 = untilFrom(body);
    if (typeof until0 === 'string') return bad(until0);
    if (until0) cfg.until = until0;
    if (views) cfg.views = views;
    const pass = String(body.password || '').trim() || newPassword();
    await run(env, 'INSERT INTO planners(slug,name,kind,cfg,created) VALUES(?,?,?,?,?)',
      slug, name, kind, JSON.stringify(cfg), Date.now());
    await setSetting(env, cfg.keys.pass, await hashPassword(pass));
    await setSetting(env, cfg.keys.gen, 1);
    await log(env, 'create', slug, kind + (job ? '/' + job : ''));
    /* رمز فقط همین یک‌بار برمی‌گردد — جایی ذخیره نمی‌شود. */
    return json({ ok: true, slug, url: '/' + slug + '/', user, password: pass });
  }

  /* از این‌جا به بعد همه دربارهٔ یک کارتابلِ مشخص‌اند */
  const mSlug = p.match(/^\/planners\/([a-z0-9-]+)(\/[a-z-]+)?$/);
  if (mSlug) {
    const slug = mSlug[1];
    const sub = mSlug[2] || '';
    const panel = await panelBySlug(env, slug);
    if (!panel) return bad('چنین کارتابلی نیست.', 404);
    const row = await one(env, 'SELECT cfg, kind FROM planners WHERE slug=?', slug);
    const row0 = row || {};
    const builtin = !row;
    /* سه کارتابلِ اصلی داخلِ خودِ کد هم هستند: با پاک شدنِ ردیفشان
       دوباره سبز می‌شوند، ولی داده‌شان رفته. پس حذفشان اصلاً نباید
       شروع شود. غیرفعال‌کردنشان اشکالی ندارد، چون برگشت‌پذیر است. */
    const core = Object.values(PANELS).some(b => b.slug === slug);

    /* --- ویرایش: نام، شغل، بخش‌های شخصی --- */
    if (sub === '' && m === 'PUT') {
      if (builtin) return bad('این کارتابل هنوز در جدول نیست؛ یک‌بار مهاجرتش کنید.', 409);
      let cfg;
      try { cfg = JSON.parse(row.cfg); } catch (e) { return bad('تنظیماتِ این کارتابل خوانا نیست.', 500); }
      const name = String(body.name || '').trim().slice(0, 40);
      if (name) { cfg.title = 'کارتابل ماهانه ' + name; }
      if (typeof body.job === 'string') {
        if (body.job && !JOBS[body.job]) return bad('شغل انتخاب‌شده را نمی‌شناسم.');
        cfg.job = body.job;
      }
      if (typeof body.user === 'string' && body.user.trim()) {
        const user = body.user.trim().toLowerCase();
        if (!USER_RE.test(user))
          return bad('نام کاربری فقط حروف انگلیسی کوچک، عدد، نقطه، خط تیره و زیرخط — بین ۲ تا ۳۱ حرف.');
        if (await userTaken(env, user, slug)) return bad('این نام کاربری گرفته شده.');
        cfg.user = user;
      }
      if (body.until !== undefined || body.days !== undefined) {
        /* خالی یا صفر یعنی بی‌مهلت. سقفِ ده سال تا یک رقمِ اضافه
           تاریخ را پرت نکند. */
        const u = untilFrom(body);
        if (typeof u === 'string') return bad(u);
        if (u !== null) cfg.until = u;
        else cfg.until = 0;
      }
      if (body.off !== undefined) {
        if (!Array.isArray(body.off)) return bad('فهرست بخش‌های بسته درست نیست.');
        const bad_ = body.off.filter(f => !FEATURES.includes(f));
        if (bad_.length) return bad('بخشِ ناشناخته: ' + bad_.join('، '));
        cfg.off = [...new Set(body.off)];
      }
      if (body.views !== undefined) {
        if (!Array.isArray(body.views)) return bad('فهرست بخش‌های کارتابل درست نیست.');
        const kind = row0.kind === 'it' ? 'it' : row0.kind === 'fin' ? 'fin' : 'gen';
        const all = (VIEWS[kind] || []).map(v => v.id);
        const bad2 = body.views.filter(v => !all.includes(v));
        if (bad2.length) return bad('بخشِ ناشناخته: ' + bad2.join('، '));
        /* کفِ این فهرست یک است، نه صفر. فرمِ پنل این بلوک را شرطی
           می‌سازد و اگر رندر نشده باشد، صفرتا تیک می‌فرستاد — و یک
           ذخیرهٔ ساده (مثلاً عوض کردنِ نام) همهٔ بخش‌های کارتابل را
           می‌بست. داده‌ها سرِ جایشان می‌مانند، ولی کاربر صبح می‌بیند
           نصفِ کارتابلش نیست.
           کارتابلِ «عمومی» استثناست: پیش‌فرضش بسته است. */
        if (!body.views.length && kind !== 'gen')
          return bad('دست‌کم یک بخشِ کارتابل باید باز بماند.');
        cfg.views = [...new Set(body.views)];
      }
      if (body.digest !== undefined) {
        const d = body.digest && typeof body.digest === 'object' ? body.digest : {};
        /* شناسهٔ گفتگوی تلگرام عدد است و می‌تواند منفی باشد (گروه‌ها)؛
           «@name» هم قبول است برای کانالِ عمومی. هر چیزِ دیگری رد
           می‌شود، وگرنه خلاصه هر روز بی‌صدا به جایی نمی‌رسد. */
        const chat = String(d.chat == null ? '' : d.chat).trim();
        if (chat && !/^(-?\d{5,20}|@[A-Za-z][A-Za-z0-9_]{4,31})$/.test(chat))
          return bad('شناسهٔ گفتگو باید عدد باشد یا «@نام‌کانال».');
        cfg.digest = { chat, off: !!d.off };
      }
      if (body.vault !== undefined) {
        const v = cleanVault(body.vault);
        if (!v.length) return bad('دست‌کم یک بخش باید باز بماند.');
        cfg.vault = v;
      }
      await run(env, 'UPDATE planners SET name=COALESCE(NULLIF(?,\'\'), name), cfg=? WHERE slug=?',
        name, JSON.stringify(cfg), slug);
      await log(env, 'update', slug, Object.keys(body).join(','));
      return json({ ok: true });
    }

    /* --- حذف --- */
    if (sub === '' && m === 'DELETE') {
      if (builtin || core) return bad('کارتابل‌های اصلی حذف نمی‌شوند — می‌توانید غیرفعالشان کنید.', 403);
      /* سافاری خودش آدرسِ کامل را داخل کادر می‌ریزد و تأیید هیچ‌وقت
         نمی‌خواند. آخرین تکهٔ آدرس همان چیزی است که خواسته‌ایم. */
      const typed = String(body.confirm || '').trim().toLowerCase()
        .replace(/^https?:\/\//, '').replace(/[?#].*$/, '')
        .replace(/\/+$/, '').split('/').filter(Boolean).pop() || '';
      if (typed !== slug)
        return bad('برای حذف، آدرس کارتابل را دقیقاً تایپ کنید.');
      const keys = panel.keys || {};

      /* ---------- سنگِ قبر ----------
         حذف تا امروز هیچ راهِ برگشتی نداشت: ردیفِ کارتابل، داده،
         تنظیمات، و حتی تاریخچهٔ نسخه‌ها — که خودش شبکهٔ ایمنیِ
         «برگرد به دیروز» است — همه با هم می‌رفتند. تأیید داشت، ولی
         تأیید جلوی اشتباهِ مطمئن را نمی‌گیرد.
         حالا پیش از پاک کردن یک نسخهٔ کامل کنار می‌ماند. سی روز.
         چون در settings می‌نشیند، در پشتیبانِ شبانهٔ دیتابیس هم
         می‌آید — یعنی حتی اگر همین سی روز هم بگذرد، از آن‌جا
         درمی‌آید. */
      try {
        const row = await one(env, 'SELECT slug, name, kind, cfg, created FROM planners WHERE slug=?', slug);
        const d = await loadKartabl(env, panel).catch(() => ({ state: null, db: null }));
        await setSetting(env, 'tomb:' + slug, {
          at: Date.now(), row: row || null,
          state: d.state || null, db: d.db || null,
          /* رمز هم می‌ماند، همان‌طور که هست — درهم‌شده، نه خودش.
             بی این، کارتابلِ برگشته قفل است و باید رمزِ تازه بگذاری. */
          pass: await getSetting(env, keys.pass, ''),
          gen: await getSetting(env, keys.gen, 1)
        });
      } catch (e) { /* اگر سنگِ قبر نشد، حذف نباید بخوابد */ }

      await run(env, 'DELETE FROM planners WHERE slug=?', slug);
      await run(env, 'DELETE FROM kartabl WHERE k IN (?,?)', keys.state, keys.db);
      try { await run(env, 'DELETE FROM kartabl_hist WHERE k IN (?,?)', keys.state, keys.db); } catch (e) {}
      for (const k of [keys.pass, keys.gen, keys.last, keys.reset,
                       'login:' + slug, 'seen:' + slug, 'badpass:' + slug,
                       'escrow:' + slug])
        await run(env, 'DELETE FROM settings WHERE k=?', k);
      /* پیوست‌ها هم می‌روند: بایتشان روی دیسک می‌ماند و هیچ‌کس دیگر
         نمی‌داند مالِ چه بوده. */
      try { await dropPlannerFiles(env, slug); } catch (e) { }
      try { await dropPlannerPush(env, slug); } catch (e) { }
      await log(env, 'delete', slug, '');
      /* صفحه همین را به آدم می‌گوید: حذف شد، ولی تا سی روز برگشتنی
         است. بی این جمله، کسی که اشتباه کرده فکر می‌کند کار تمام است. */
      return json({ ok: true, undoDays: 30 });
    }

    /* --- غیرفعال یا فعال کردن ---
       برخلافِ حذف، این کار برگشت‌پذیر است: داده و رمز و تاریخچه سرِ
       جایشان می‌مانند، فقط در بسته می‌شود و پشتیبانِ خودکار هم برایش
       نمی‌رود. */
    if (sub === '/state' && m === 'POST') {
      if (builtin) return bad('این کارتابل هنوز در جدول نیست؛ یک‌بار مهاجرتش کنید.', 409);
      let cfg;
      try { cfg = JSON.parse(row.cfg); } catch (e) { return bad('تنظیماتِ این کارتابل خوانا نیست.', 500); }
      const off = !!body.disabled;
      cfg.disabled = off;
      /* روشن‌کردنِ کارتابلی که مهلتش گذشته، بدون برداشتنِ مهلت بی‌فایده
         است: لحظهٔ بعد دوباره خودش بسته می‌شود. */
      if (!off && Number(cfg.until) && Date.now() > Number(cfg.until)) {
        const u = untilFrom(body);
        if (typeof u === 'string') return bad(u);
        cfg.until = u || 0;
      }
      await run(env, 'UPDATE planners SET cfg=? WHERE slug=?', JSON.stringify(cfg), slug);
      /* هر دستگاهی که وارد مانده باید بیرون بیفتد، وگرنه تا وقتی کوکی
         دارد کارتابلِ بسته هم برایش باز می‌ماند. */
      if (off) await setSetting(env, panel.keys.gen, (await getSetting(env, panel.keys.gen, 1)) + 1);
      await log(env, off ? 'disable' : 'enable', slug, '');
      return json({ ok: true, disabled: off });
    }

    /* --- خلاصهٔ صبحگاهی، همین حالا ---
       بی این دکمه، چیزی که فقط ساعتِ هفتِ صبح اجرا می‌شود عملاً
       امتحان نمی‌شود: ادمین باید بتواند همین‌جا ببیند پیام می‌رود یا
       نه، و اگر نرفت چرا. */
    /* --- همان خلاصه، ولی فقط برای دیدن ---
       «ارسالِ همین حالا» بالاتر هست و کار می‌کند، ولی هر بار که ادمین
       بخواهد متن را ببیند، یک پیامِ واقعی به کاربر می‌رود. این‌جا هیچ
       چیزی ارسال نمی‌شود: متن ساخته می‌شود و همین‌جا برمی‌گردد.
       full در بدنه همان چیزی را می‌دهد که کاربر با «نمایشِ کامل»
       می‌بیند.

       نامش یک‌سطحی است («digest-see» نه «digest/preview») چون رگِکسِ
       مشترکِ بالا فقط یک بخش بعد از slug می‌گیرد. دست‌بردن در آن
       رگِکس برای یک مسیر، بقیه را هم به خطر می‌انداخت. */
    if (sub === '/digest-see' && m === 'POST') {
      /* از بدنه می‌آید، نه از نشانی: مسیرِ GET هم هست ولی دکمهٔ پنل
         POST می‌زند و بدنه همین‌جا آماده است. */
      const full = !!(body && body.full);
      const r = await digestPreview(env, panel, Date.now(), full).catch(e => ({
        ok: false, error: e && e.message ? e.message : 'خطای ناشناخته' }));
      if (!r || !r.ok) return bad('پیش‌نمایش ساخته نشد: ' + ((r && r.error) || 'نامعلوم'), 500);
      return json({ ok: true, text: r.text, n: r.n, off: r.off,
                    more: r.more, todo: (r.todo || []).map(x => x.task || ''),
                    note: r.n ? '' : 'امروز چیزی برای گفتن نیست، پس پیامی هم نمی‌رفت.' });
    }

    if (sub === '/digest' && m === 'POST') {
      const r = await digestFor(env, panel).catch(e => ({
        slug, ok: false, n: 0, sent: 0, quiet: false, skipped: '',
        error: e && e.message ? e.message : 'خطای ناشناخته' }));
      await log(env, 'digest', slug, r && r.ok ? 'ok' : (r && r.error) || '');
      if (r && r.quiet)
        return json({ ok: true, quiet: true,
          note: 'چیزی برای گفتن نبود، پس پیامی نرفت — نه کاری عقب است نه سررسیدی نزدیک.' });
      if (r && r.skipped) return json({ ok: true, note: 'این کارتابل خلاصه نمی‌گیرد (' + r.skipped + ').' });
      if (!r || !r.ok) return bad('خلاصه نرفت: ' + ((r && r.error) || 'دلیلش معلوم نشد'), 502);
      return json({ ok: true, n: r.n, note: 'خلاصه فرستاده شد.' });
    }

    /* --- رمزِ ورود به کارتابل --- */
    if (sub === '/password' && m === 'POST') {
      const pass = String(body.password || '').trim() || newPassword();
      if (pass.length < 8) return bad('رمز کوتاه است — دست‌کم ۸ حرف.');
      await setSetting(env, panel.keys.pass, await hashPassword(pass));
      /* شمارهٔ نسل بالا می‌رود: هر دستگاهی که وارد مانده بیرون می‌افتد. */
      await setSetting(env, panel.keys.gen, (await getSetting(env, panel.keys.gen, 1)) + 1);
      await log(env, 'password', slug, '');
      return json({ ok: true, password: pass });
    }

    /* --- رمزِ دومِ فقط‌خواندنی ---
       برای وقتی که باید جدولی را دستِ کسی داد بی‌آنکه بتواند چیزی
       را عوض کند. POST می‌گذارد یا عوض می‌کند، DELETE برش می‌دارد؛
       هر دو فقط نشست‌های خواننده‌ها را می‌بندند و به نشستِ خودِ
       صاحبِ کارتابل دست نمی‌زنند. */
    if (sub === '/ropassword') {
      const roKey = 'ropass:' + slug, roGen = 'rogen:' + slug;
      if (m === 'POST') {
        const pass = String(body.password || '').trim() || newPassword();
        if (pass.length < 8) return bad('رمز کوتاه است — دست‌کم ۸ حرف.');
        /* یکی بودنِ این دو یعنی صاحبِ کارتابل هم خواننده می‌شود. */
        const main = await getSetting(env, panel.keys.pass, '');
        if (main && (await checkPassword(pass, main)).ok)
          return bad('این همان رمزِ اصلی است؛ رمزِ خواندن باید جدا باشد.');
        await setSetting(env, roKey, await hashPassword(pass));
        await setSetting(env, roGen, (await getSetting(env, roGen, 1)) + 1);
        await log(env, 'ropassword', slug, '');
        return json({ ok: true, password: pass });
      }
      if (m === 'DELETE') {
        await run(env, 'DELETE FROM settings WHERE k=?', roKey);
        await setSetting(env, roGen, (await getSetting(env, roGen, 1)) + 1);
        await log(env, 'ropassword-off', slug, '');
        return json({ ok: true });
      }
    }

    /* --- تأیید دو مرحله‌ای: فقط خاموش‌کردن ---
       مدیر روشنش نمی‌کند، چون روشن‌کردن یعنی قفل‌کردنِ درِ کسِ دیگر
       بی‌آنکه معلوم باشد پیام به او می‌رسد یا نه. خودِ صاحبِ کارتابل
       روشنش می‌کند و همان‌جا یک پیامِ آزمایشی می‌رود.

       ولی خاموش‌کردن از این‌جا لازم است: اگر بله برای کسی از کار
       بیفتد یا گفتگویش را پاک کند، پشتِ در می‌ماند و این تنها راهِ
       برگشت است. */
    if (sub === '/tfa' && m === 'DELETE') {
      await run(env, 'DELETE FROM settings WHERE k=?', 'tfa:' + slug);
      await log(env, 'tfa-off', slug, '');
      return json({ ok: true });
    }

    /* --- فرستادنِ مشخصاتِ ورود با بله ---    /* --- فرستادنِ مشخصاتِ ورود با بله ---
       دو حالت دارد و هر دو صادق‌اند:
         • «همین رمز را بفرست» — رمزی که ادمین تایپ کرده با درهمِ
           ذخیره‌شده سنجیده می‌شود. اگر یکی نبود، پیام نمی‌رود. یعنی
           هیچ‌وقت رمزی که کار نمی‌کند فرستاده نمی‌شود، و کسی هم از
           کارتابلش بیرون نمی‌افتد.
         • «رمزِ تازه بگذار» — همان لحظه رمز گذاشته می‌شود و بعد پیام
           می‌رود، پس متنِ پیام حتماً درست است. بهایش این است که هر
           دستگاهی که وارد مانده بیرون می‌افتد — مثلِ دکمهٔ «رمز ورود».

       رمز هیچ‌جا ذخیره نمی‌شود: نه در تنظیمات، نه در لاگ. */
    if (sub === '/send-creds' && m === 'POST') {
      const st = (await getSetting(env, SITE_KEY, {})) || {};
      const token = String(st.baleToken || '').trim();
      if (!token) return bad('اول توکنِ رباتِ بله را در سربرگِ «سایت» بگذارید.');

      let cfg = null;
      if (!builtin) {
        try { cfg = JSON.parse(row.cfg); }
        catch (e) { return bad('تنظیماتِ این کارتابل خوانا نیست.', 500); }
      }
      const user = String((cfg && cfg.user) || panel.user || slug).toLowerCase();

      /* مقصد: یا شناسهٔ گفتگو، یا شمارهٔ موبایلی که همان آدم یک‌بار به
         رباتِ بله داده. شماره راحت‌تر است ولی فقط وقتی کار می‌کند که
         آن سلامِ اول را کرده باشد — وگرنه بله راهی برای رساندنِ پیام
         ندارد و باید شناسهٔ گفتگو را دستی داد. */
      const chatOf = v => latinDigits(v).replace(/[^\d-]/g, '');
      const askPhone = String(body.phone || '').trim();
      let chat = chatOf(body.chat);
      let phone = phoneOf(askPhone);
      if (askPhone && !phone)
        return bad('شمارهٔ موبایل درست نیست — مثلِ ۰۹۱۲۱۲۳۴۵۶۷.');
      /* چیزی ننوشته؟ همان چیزی که بارِ قبل کار کرد. */
      if (!chat && !phone) {
        chat = chatOf(cfg && cfg.bale);
        phone = phoneOf(cfg && cfg.phone);
      }
      if (!chat && phone) {
        chat = await baleChatOf(env, phone);
        if (!chat) return bad('این شماره هنوز به رباتِ بله سلام نکرده، پس بله راهی برای ' +
          'رساندنِ پیام ندارد. از خودش بخواهید یک‌بار رباتِ بله را باز کند و شماره‌اش ' +
          'را بدهد — یا شناسهٔ گفتگویش را همین‌جا بنویسید.');
      }
      if (!chat) return bad('شمارهٔ موبایل یا شناسهٔ گفتگوی بله را بنویسید.');

      const typed = String(body.password || '').trim();
      const fresh = !!body.reset;
      const pass = fresh ? (typed || newPassword()) : typed;
      if (!pass) return bad('رمز را بنویسید، یا گزینهٔ «رمزِ تازه بگذار» را بزنید.');
      if (fresh && pass.length < 8) return bad('رمز کوتاه است — دست‌کم ۸ حرف.');
      if (!fresh) {
        const stored = await getSetting(env, panel.keys.pass, '');
        if (!stored) return bad('این کارتابل هنوز رمزی ندارد؛ «رمزِ تازه بگذار» را بزنید.');
        /* checkPassword یک شیء برمی‌گرداند، نه بله/نه — و شیء همیشه
           راست است. پس باید .ok را خواند، وگرنه هر رمزی قبول می‌شود. */
        if (!(await checkPassword(pass, stored)).ok)
          return bad('این رمز با رمزِ فعلیِ کارتابل یکی نیست، پس پیامی نرفت. یا درستش را ' +
                     'بنویسید، یا «رمزِ تازه بگذار» را بزنید.');
      }

      /* ترتیب: اول رمز گذاشته شود، بعد پیام برود. برعکسش یعنی ممکن است
         پیامی برود که رمزش هنوز ننشسته. اگر پیام نرفت، رمزِ تازه در
         همین جواب برمی‌گردد تا ادمین دستی برساندش — وگرنه کاربر با
         رمزی می‌ماند که هیچ‌کس نمی‌داند. */
      if (fresh) {
        await setSetting(env, panel.keys.pass, await hashPassword(pass));
        await setSetting(env, panel.keys.gen, (await getSetting(env, panel.keys.gen, 1)) + 1);
        await log(env, 'password', slug, 'send-creds');
      }

      let sent = false, err = '';
      try {
        const r = await fetch(BOT_API.bale(token) + '/sendMessage', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chat, text: credsText(user, pass) })
        });
        const d = await r.json().catch(() => ({}));
        if (d && d.ok) sent = true;
        else err = 'ربات نپذیرفت: ' + ((d && d.description) || 'پاسخِ نامفهوم');
      } catch (e) { err = 'به رباتِ بله نرسیدیم: ' + e.message; }

      /* مقصدی که کار کرد یادِ کارتابل می‌ماند تا بارِ بعد تایپ نشود.
         رمز نه — آن هیچ‌جا نمی‌نشیند. */
      if (sent && cfg) {
        if (chat) cfg.bale = chat;
        if (phone) cfg.phone = phone;
        await run(env, 'UPDATE planners SET cfg=? WHERE slug=?', JSON.stringify(cfg), slug);
      }
      if (!sent)
        return json({ error: err, password: fresh ? pass : undefined, reset: fresh }, 502);
      await log(env, 'send-creds', slug, 'bale');
      return json({ ok: true, chat, reset: fresh, password: fresh ? pass : undefined });
    }

    /* --- کلیدِ فرستندهٔ گزارشِ Veeam ---
       سرورِ sltech به شبکهٔ داخلیِ شرکت دسترسی ندارد، پس نمی‌تواند
       خودش سراغِ Veeam برود؛ یک اسکریپتِ کوچک آن طرف می‌نشیند و
       گزارش را می‌فرستد. این کلید فقط همان یک کار را می‌کند: با آن
       نمی‌شود کارتابل را خواند یا چیزی در آن نوشت.

       کلید درهم‌شده ذخیره می‌شود، نه خودش — همان قاعدهٔ رمزِ ورود.
       پس فقط همان یک بار که ساخته می‌شود دیده می‌شود؛ اگر گم شد یکی
       تازه بسازید و همان لحظه قبلی از کار می‌افتد. */
    if (sub === '/veeam-key' && m === 'GET') {
      const [has, rep] = await Promise.all([
        getSetting(env, 'veeamKey:' + slug, ''),
        getSetting(env, 'veeam:' + slug, null)
      ]);
      return json({ ok: true, set: !!has,
                    last: rep ? { at: rep.at || 0, host: rep.host || '',
                                  jobs: (rep.jobs || []).length,
                                  error: rep.error || '' } : null });
    }

    if (sub === '/veeam-key' && m === 'POST') {
      /* کلید را سرور می‌سازد، نه ادمین: کلیدی که آدم انتخاب کند،
         کلیدی است که آدم حدس می‌زند. */
      const ab = 'abcdefghijkmnpqrstuvwxyz23456789';
      let key = '';
      for (const x of crypto.getRandomValues(new Uint8Array(32))) key += ab[x % ab.length];
      await setSetting(env, 'veeamKey:' + slug, await hashPassword(key));
      await log(env, 'veeam-key', slug, '');
      return json({ ok: true, key });
    }

    if (sub === '/veeam-key' && m === 'DELETE') {
      await run(env, 'DELETE FROM settings WHERE k=?', 'veeamKey:' + slug);
      await log(env, 'veeam-key-del', slug, '');
      return json({ ok: true });
    }

    /* --- بستهٔ پیچیدهٔ رمزِ دیتای شخصی --- */
    if (sub === '/escrow' && m === 'GET') {
      const e = await getSetting(env, 'escrow:' + slug, null);
      if (!e) return bad('این کاربر هنوز رمزِ دیتای شخصی‌اش را به کلیدِ ادمین نسپرده.', 404);
      return json({ ok: true, escrow: e });
    }

    /* --- خواندن و نوشتنِ خودِ صندوق، برای عوض‌کردنِ رمزش --- */
    if (sub === '/vault' && m === 'GET') {
      const r = await one(env, 'SELECT v FROM kartabl WHERE k=?', panel.keys.state);
      if (!r) return bad('این کارتابل هنوز داده‌ای ندارد.', 404);
      let st;
      try { st = JSON.parse(r.v); } catch (e) { return bad('دادهٔ این کارتابل خوانا نیست.', 500); }
      return json({ ok: true, vault: st.personalVault || null,
                    recovery: st.personalRecovery || null });
    }

    if (sub === '/vault' && m === 'PUT') {
      if (!body.vault || !body.vault.cipher) return bad('صندوقِ تازه ناقص است.');
      const r = await one(env, 'SELECT v, rev FROM kartabl WHERE k=?', panel.keys.state);
      if (!r) return bad('این کارتابل هنوز داده‌ای ندارد.', 404);
      let st;
      try { st = JSON.parse(r.v); } catch (e) { return bad('دادهٔ این کارتابل خوانا نیست.', 500); }
      /* فقط همین سه کلید دست می‌خورد. بقیهٔ کارتابل حتی خوانده هم
         نمی‌شود که اشتباهی جایی برود. */
      st.personalVault = body.vault;
      st.personalRecovery = body.recovery || null;
      const rev = (r.rev || 0) + 1;
      await run(env, 'UPDATE kartabl SET v=?, rev=?, updated=? WHERE k=?',
        JSON.stringify(st), rev, Date.now(), panel.keys.state);
      if (body.escrow) await setSetting(env, 'escrow:' + slug, body.escrow);
      await log(env, 'vault-password', slug, '');
      return json({ ok: true, rev });
    }
  }

  /* ---- رمزِ خودِ ادمین ---- */
  /* ---- تنظیماتِ سایت ----
     چیزهایی که به کد ربطی ندارند و باید بدون انتشارِ تازه عوض شوند:
     راه‌های تماس، شمارهٔ کارت، پلن‌ها، و توکنِ ربات‌ها.

     توکن‌ها یک‌طرفه‌اند: نوشته می‌شوند ولی هیچ‌وقت برنمی‌گردند. پنل فقط
     می‌گوید «گذاشته شده یا نه» و چهار رقمِ آخر را نشان می‌دهد تا بشود
     تشخیص داد کدام است — وگرنه هر کسی که یک‌بار به پنل برسد می‌توانست
     توکن را بردارد و ببرد. */
  if (p === '/site' && m === 'GET') {
    const st = await getSetting(env, SITE_KEY, {});
    /* «توکن گذاشته شده» با «کانالِ زنده» فرق دارد: توکنِ بی‌شناسهٔ
       گفتگو کانال نیست. و همین چند خط پایین‌تر در صفحه نوشته می‌شود،
       چون کسی نباید لازم باشد یادش بماند که کدِ بازیابی از کجا
       می‌آید — یک بار همین فراموش شد. */
    return json({ ok: true, site: publicSite(st), bots: botState(st, await oldBot(env)),
                  botsLive: (await siteBots(env)).map(b => b.label || b.kind) });
  }

  if (p === '/site' && m === 'PUT') {
    const cur = await getSetting(env, SITE_KEY, {});
    const next = cleanSite(body, cur);
    if (next.error) return bad(next.error);
    await setSetting(env, SITE_KEY, next.site);
    /* «-» رباتِ قدیمی را برمی‌دارد — توکن و گفتگو با هم، چون نیمه‌اش
       فقط یک خطای دیگر است. */
    if (String(body.oldToken || '').trim() === '-')
      for (const k of OLD_BOT) await setSetting(env, k, '');
    await log(env, 'site', '', Object.keys(body || {}).join(','));
    return json({ ok: true, site: publicSite(next.site),
                  bots: botState(next.site, await oldBot(env)),
                  botsLive: (await siteBots(env)).map(b => b.label || b.kind) });
  }

  /* پیامِ آزمایشی، تا معلوم شود توکن درست است و ربات جواب می‌دهد */
  if (p === '/site/bot-test' && m === 'POST') {
    const st = await getSetting(env, SITE_KEY, {});
    const which = body.bot === 'bale' ? 'bale' : 'telegram';
    const token = which === 'bale' ? st.baleToken : st.tgToken;
    const chat = String(body.chat || '').trim() ||
                 (which === 'bale' ? st.baleChat : st.tgChat) || '';
    if (!token) return bad('اول توکنِ این ربات را بگذارید.');
    if (!chat) return bad('شناسهٔ گفتگو را بنویسید.');
    /* از همان جایی که بقیهٔ کد می‌رود، نه آدرسِ دستی — وگرنه این دکمه
       رله را دور می‌زند و روی سرورِ ایران «نرسیدیم» می‌دهد در حالی که
       خودِ ربات سالم است. */
    const base = BOT_API[which](token);
    try {
      const r = await fetch(base + '/sendMessage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chat, text: 'پیام آزمایشی از پنل SLTech — همه‌چیز درست است.' })
      });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) return bad('ربات نپذیرفت: ' + (d.description || 'پاسخِ نامفهوم'), 502);
      return json({ ok: true });
    } catch (e) { return bad('به ربات نرسیدیم: ' + e.message, 502); }
  }

  /* ---------- آزمایشِ فایل: خط تا چه حجمی را می‌برد؟ ----------

     «پیام آزمایشی» شصت بایت متن می‌فرستد و اگر رسید می‌گوید «ربات
     درست تنظیم است». این دربارهٔ آپلودِ چندمگابایتی هیچ نمی‌گوید —
     و دقیقاً همان‌جا بود که پشتیبان می‌شکست: متن می‌رسید، فایل نه.

     بله داخلِ ایران است و تلگرام از پشتِ خطِ بیرونی می‌رود. آپلودِ
     بلند روی آن خط وسطِ کار بریده می‌شود، ولی نمی‌دانیم از چند
     مگابایت به بعد. این دکمه همان را می‌سنجد: چند فایل با حجمِ
     پلکانی، و روی اولین شکست می‌ایستد.

     سقفِ سخت دارد و فقط با کلیکِ ادمین راه می‌افتد — نه زمان‌بندی،
     نه تکرارِ خودکار. چهار آپلود، بیشترینش شش مگابایت. */
  if (p === '/site/file-test' && m === 'POST') {
    const st = await getSetting(env, SITE_KEY, {});
    const which = body.bot === 'bale' ? 'bale' : 'telegram';
    const token = which === 'bale' ? st.baleToken : st.tgToken;
    const chat = String(body.chat || '').trim() ||
                 (which === 'bale' ? st.baleChat : st.tgChat) || '';
    if (!token) return bad('اول توکنِ این ربات را بگذارید.');
    if (!chat) return bad('شناسهٔ گفتگو را بنویسید.');

    /* پله‌های ریز از عمد. بارِ اول از ۶۴ کیلوبایت شروع کردم و همان
       هم نرفت — که یعنی «مشکل حجم نیست»، ولی ثابت نمی‌کرد. پیامِ
       متنی دویست بایت است و ۶۴ کیلوبایت سیصد برابرِ آن؛ بینِ این دو
       جا برای یک آستانه هست.

       حالا از یک کیلوبایت شروع می‌شود. اگر فایلِ یک کیلوبایتی هم
       نرود در حالی که متن می‌رود، دیگر حجم در کار نیست: خودِ
       sendDocument از این مسیر رد نمی‌شود. */
    const STEPS = [1, 8, 64, 512, 2048, 6144];   /* کیلوبایت — سقفِ سخت */
    const base = BOT_API[which](token);
    const out = [];

    /* شاهد: همان پیامِ متنی. بی این، نمی‌شود فهمید که اصلاً این ربات
       و این مسیر زنده‌اند یا نه — و وقتی همه‌چیز ✗ باشد، همین یک
       سطر تفاوتِ «ربات مرده» و «فایل رد نمی‌شود» را می‌گوید. */
    {
      const t0 = Date.now();
      try {
        const r = await fetch(base + '/sendMessage', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chat, text: 'آزمایشِ حجم — سطرِ شاهد (متن).' }),
          signal: AbortSignal.timeout(60000)
        });
        const d = await r.json().catch(() => ({}));
        out.push({ kb: 0, text: true, ok: !!d.ok,
                   secs: Math.round((Date.now() - t0) / 100) / 10,
                   error: d.ok ? '' : (d.description || 'HTTP ' + r.status) });
      } catch (e) {
        out.push({ kb: 0, text: true, ok: false,
                   secs: Math.round((Date.now() - t0) / 100) / 10,
                   error: ((e && e.message) || 'نشد') +
                          (e && e.cause && e.cause.code ? ' ← ' + e.cause.code : '') });
      }
    }

    for (const kb of STEPS) {
      /* دادهٔ تصادفی، تا زیپ واقعاً همین‌قدر دربیاید. دادهٔ تکراری
         فشرده می‌شود و آن‌وقت چیزی را که می‌خواستیم نمی‌سنجیم. */
      const raw = new Uint8Array(kb * 1024);
      for (let i = 0; i < raw.length; i += 65536)
        crypto.getRandomValues(raw.subarray(i, Math.min(i + 65536, raw.length)));
      const zip = await makeZip([{ name: 'filler.bin', data: raw, store: true }]);
      const mp = multipart({ chat_id: chat,
        caption: 'آزمایشِ حجم — ' + kb + ' کیلوبایت. این فایل را می‌شود پاک کرد.' },
        { field: 'document', name: 'sltech-size-test-' + kb + 'k.zip',
          type: 'application/zip', data: zip });
      const t0 = Date.now();
      try {
        const r = await fetch(base + '/sendDocument',
          { method: 'POST', body: mp.body, headers: mp.headers,
            signal: AbortSignal.timeout(90000) });
        const d = await r.json().catch(() => ({}));
        out.push({ kb: kb, zipKb: Math.round(zip.length / 1024), ok: !!d.ok,
                   secs: Math.round((Date.now() - t0) / 100) / 10,
                   error: d.ok ? '' : (d.description || 'HTTP ' + r.status) });
      } catch (e) {
        const timedOut = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
        out.push({ kb: kb, zipKb: Math.round(zip.length / 1024), ok: false,
                   secs: Math.round((Date.now() - t0) / 100) / 10,
                   error: timedOut ? 'جوابی نیامد (۹۰ ثانیه)'
                                   : ((e && e.message) || 'نشد') +
                                     (e && e.cause && e.cause.code ? ' ← ' + e.cause.code : '') });
      }
      if (!out[out.length - 1].ok) break;       /* روی اولین شکست بس */
    }
    const docs = out.filter(x => !x.text);
    const last = docs.filter(x => x.ok).pop();
    const ctrl = out.find(x => x.text);
    return json({ ok: true, steps: out,
                  upto: last ? last.kb : 0,
                  textOk: !!(ctrl && ctrl.ok),
                  /* متن می‌رود ولی حتی کوچک‌ترین فایل نه: دیگر حجم
                     نیست، خودِ فرستادنِ فایل از این مسیر رد نمی‌شود. */
                  docsDead: !!(ctrl && ctrl.ok) && docs.length > 0 && !docs[0].ok,
                  stopped: docs.length && !docs[docs.length - 1].ok
                             ? docs[docs.length - 1] : null });
  }

  /* ---- کدهای تخفیف ---- */
  if (p === '/coupons' && m === 'GET')
    return json({ ok: true, items: await listCoupons(env) });

  if (p === '/coupons' && m === 'POST') {
    const r = await saveCoupon(env, body);
    if (r.error) return bad(r.error);
    await log(env, 'coupon', '', r.code);
    return json({ ok: true, code: r.code });
  }

  const mCoupon = p.match(/^\/coupons\/([A-Za-z0-9-]{2,40})$/);
  if (mCoupon && m === 'DELETE') {
    await dropCoupon(env, mCoupon[1]);
    await log(env, 'coupon-del', '', mCoupon[1].toUpperCase());
    return json({ ok: true });
  }

  /* ---- سفارش‌ها ---- */
  if (p === '/orders' && m === 'GET')
    return json({ ok: true, items: await listOrders(env, 120) });

  const mOrder = p.match(/^\/orders\/([A-Z0-9-]{3,40})$/);
  if (mOrder && m === 'PUT') {
    const r = await setOrder(env, mOrder[1], body);
    if (r.error) return bad(r.error, r.status || 400);
    await log(env, 'order', mOrder[1], body.status || '');
    return json({ ok: true });
  }

  /* ---- بخش‌های مشترک ----
     ادمین می‌سازدشان و تعیین می‌کند کدام کارتابل‌ها عضو باشند. خودِ
     دادهٔ داخلشان از این‌جا دیده نمی‌شود؛ فقط شمارِ ردیف‌ها، تا معلوم
     باشد کدام بخش خالی است و کدام پر. */
  /* ---------- پشتیبانِ همهٔ کارتابل‌ها ----------
     یک زیپ، و داخلش یک پوشه به نامِ هر کارتابل. این‌جاست نه در
     مسیرهای خودِ کارتابل: هر کاربر فقط پشتیبانِ خودش را می‌گیرد و
     نباید به دادهٔ بقیه برسد. */
  if (p === '/backup/all' && m === 'GET') {
    const r = await buildAllBackup(env, req);
    if (r.error) return bad(r.error, 502);
    return new Response(r.zip, { headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(r.name)}`,
      'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }
  if (p === '/backup/all' && m === 'POST') {
    const r = await sendAllBackup(env, req, 'دستی');
    /* حتی وقتی هیچ رباتی نگرفت، باید معلوم باشد صفحه‌ها ساخته شدند
       یا نه — دو ایرادِ جدا هستند و با هم قاتی می‌شدند. */
    if (!r.ok) return json({ ok: false, error: r.error, noHtml: r.noHtml || [] }, 502);
    await log(env, 'backup-all', String(r.count), String(r.size));
    return json(r);
  }

  if (p === '/shared-boxes' && m === 'GET') {
    const [boxes, counts] = await Promise.all([allBoxes(env), boxCounts(env)]);
    return json({ ok: true,
      items: boxes.map(b => Object.assign({}, b, { rows: counts[b.id] || 0 })),
      /* ستون‌ها با کلید و قاعدهٔ پیش‌فرضشان می‌روند، نه فقط با نام:
         پنل باید بتواند برای هر کدام قاعده انتخاب کند. */
      rules: EDIT_RULES,
      types: SHARED_TYPES.map(t => ({ id: t.id, label: t.label, icon: t.icon,
        /* نوعِ دلخواه ستون‌های ثابت ندارد؛ پنل خودش از آنچه ادمین
           می‌نویسد می‌سازدشان، و این‌ها فقط ستون‌فقرات‌اند. */
        custom: !!t.custom,
        cols: t.cols.map(c => ({ k: c.k || '', t: c.t, edit: c.edit || '' })) })),
      /* الگوهای آماده: پنل با یک کلیک ستون‌هایشان را می‌گذارد، تا
         لازم نباشد هشت ستون را دستی و هر بار از نو نوشت. */
      presets: Object.entries(SECTION_PRESETS).map(([id, p]) => ({
        id, label: p.label, hint: p.hint || '',
        cols: p.cols.map(c => ({ t: c.t, kind: c.kind, opts: c.opts || [] })) })) });
  }

  /* ---------- حالِ نگهداری ----------
     پشتیبان و نگهبانِ سرور نتیجه‌شان را در تنظیمات می‌گذارند؛ این‌جا
     فقط خوانده می‌شود. «آخرین پشتیبان: دو ساعت پیش» یک خط است و جای
     یک نگرانیِ همیشگی را می‌گیرد. */
  if (p === '/ops' && m === 'GET') {
    const [bk, hc, tf] = await Promise.all([
      getSetting(env, 'ops:backup', null),
      getSetting(env, 'ops:health', null),
      getSetting(env, 'admin2fa', false)
    ]);
    return json({ ok: true, backup: bk, health: hc, twofa: !!tf, now: Date.now() });
  }

  /* ---------- خبرِ تغییرها ----------
     تغییرهای تازهٔ خودِ کارتابل این‌جا به‌شکلِ پیش‌نویس می‌آیند. تا
     ادمین «ارسال» نزند، هیچ کاربری نمی‌بیندشان. */
  if (p === '/news' && m === 'GET')
    return json({ ok: true, items: await listNews(env) });

  if (p === '/news' && m === 'POST') {
    const r = await saveNews(env, String(body.id || ''), body);
    if (r.error) return bad(r.error);
    await log(env, r.created ? 'news-new' : 'news-edit', r.id, String(body.title || ''));
    return json(r);
  }

  const mNews = p.match(/^\/news\/([^/]+)\/(send|unsend)$/);
  if (mNews && m === 'POST') {
    const id = decodeURIComponent(mNews[1]);
    if (mNews[2] === 'unsend') {
      await unpublishNews(env, id);
      await log(env, 'news-unsend', id, '');
      return json({ ok: true });
    }
    const r = await publishNews(env, id);
    if (r.error) return bad(r.error);
    let pushed = 0;
    /* اعلانِ گوشی تیکِ جداگانه دارد: هر تغییرِ کوچکی ارزشِ لرزاندنِ
       گوشیِ کسی را ندارد. */
    if (body.push) {
      const row = (await listNews(env)).find(x => x.id === id);
      if (row) {
        const pr = await pushToAll(env, { id: id, title: (row.icon ? row.icon + ' ' : '') + row.title,
                                          body: row.body });
        pushed = pr.n || 0;
      }
    }
    await log(env, 'news-send', id, body.push ? 'با اعلان' : '');
    return json({ ok: true, already: !!r.already, pushed });
  }

  const mNewsDel = p.match(/^\/news\/([^/]+)$/);
  if (mNewsDel && m === 'DELETE') {
    await dropNews(env, decodeURIComponent(mNewsDel[1]));
    await log(env, 'news-del', decodeURIComponent(mNewsDel[1]), '');
    return json({ ok: true });
  }

  /* ---------- گروه‌های سازمانی ----------
     درخت کوچک است، پس یک‌جا می‌رود و پنل خودش می‌چیندش. */
  if (p === '/orgs' && m === 'GET') {
    const [list, used] = await Promise.all([orgList(env), orgBoxCounts(env)]);
    return json({ ok: true,
      items: list.map(o => Object.assign({}, o, { path: pathOf(list, o.id), boxes: used[o.id] || 0 })) });
  }

  if (p === '/orgs' && m === 'POST') {
    const r = await saveOrg(env, body, await plannerSlugs(env));
    if (r.error) return bad(r.error);
    await log(env, 'org', r.id, String(body.name || ''));
    return json({ ok: true, id: r.id, created: r.created });
  }

  const mOrg = p.match(/^\/orgs\/([^/]+)$/);
  if (mOrg && m === 'DELETE') {
    if (!isOrgId(mOrg[1])) return bad('شناسهٔ گروه درست نیست.');
    const r = await dropOrg(env, mOrg[1]);
    if (r.error) return bad(r.error);
    await log(env, 'org-del', mOrg[1], '');
    return json({ ok: true });
  }

  /* ---------- اتاق‌های گفت‌وگو ----------
     همان ساختارِ بخش‌های مشترک، بی‌ستون و بی‌قاعدهٔ دسترسی: در یک
     گفت‌وگو همه می‌نویسند و همه می‌خوانند، و تنها چیزی که ادمین تعیین
     می‌کند این است که چه کسانی داخلش‌اند. */
  if (p === '/chat-rooms' && m === 'GET')
    return json({ items: await allRooms(env) });

  if (p === '/chat-rooms' && m === 'POST') {
    const r = await saveRoom(env, body, await plannerSlugs(env));
    if (r.error) return bad(r.error);
    await log(env, 'chat-room', r.id, body.org || (body.members || []).join(','));
    return json({ ok: true, id: r.id, created: r.created });
  }

  const mRoom = p.match(/^\/chat-rooms\/([a-z0-9][a-z0-9-]{1,30})$/);
  if (mRoom && m === 'DELETE') {
    await dropRoom(env, mRoom[1]);
    await log(env, 'chat-room-del', mRoom[1], '');
    return json({ ok: true });
  }

  if (p === '/shared-boxes' && m === 'POST') {
    const r = await saveBox(env, body, await plannerSlugs(env));
    if (r.error) return bad(r.error);
    await log(env, 'shared-box', r.id, (body.members || []).join(','));
    return json({ ok: true, id: r.id, created: r.created });
  }

  const mBox = p.match(/^\/shared-boxes\/([a-z0-9][a-z0-9-]{1,30})$/);
  if (mBox && m === 'DELETE') {
    await dropBox(env, mBox[1]);
    await log(env, 'shared-box-del', mBox[1], '');
    return json({ ok: true });
  }

  /* ---------- اشتراکِ بخشِ یک کارتابل با یک گروه ----------
     فرقش با بخشِ مشترکِ بالا این است: آن یکی جدولی است که همین‌جا از
     صفر ساخته می‌شود و صاحبی ندارد؛ این یکی بخشِ خودِ کارتابلِ یک
     نفر است که با گروهی به اشتراک می‌رود. داده جابه‌جا نمی‌شود و
     مالک همان‌جا می‌بیندش.

     هر دو فهرست با هم می‌روند: پنل باید بداند هر کارتابل چه بخش‌هایی
     دارد تا بازشویِ دوم را درست پر کند. */
  if (p === '/view-shares' && m === 'GET') {
    const [rows, list, panels] = await Promise.all([
      viewShareRows(env), orgList(env), allPanels(env)
    ]);
    const nameOf = {}, kindOf = {};
    for (const x of panels) { nameOf[x.slug] = x.name; kindOf[x.slug] = x.kind; }
    return json({ ok: true,
      items: rows.map(r => {
        const sp = specOf(r.view);
        return { id: r.id, owner: r.owner, ownerName: nameOf[r.owner] || r.owner,
                 view: r.view, label: sp ? sp.label : r.view, icon: sp ? sp.icon : '',
                 org: r.org, orgPath: pathOf(list, r.org), w: !!r.w, created: r.created,
                 /* ردیفی که کارتابل یا گروهش پاک شده: در نوارِ کسی
                    ظاهر نمی‌شود، ولی در پنل دیده می‌شود تا ادمین
                    بتواند پاکش کند. */
                 orphan: nameOf[r.owner] === undefined || !list.some(o => o.id === r.org) || !sp };
      }),
      owners: panels.map(x => ({ slug: x.slug, name: x.name, kind: x.kind,
                                 views: shareableFor(x.kind, x.off) })),
      orgs: list.map(o => ({ id: o.id, path: pathOf(list, o.id), members: o.members.length })) });
  }

  if (p === '/view-shares' && m === 'POST') {
    const [list, panels] = await Promise.all([orgList(env), allPanels(env)]);
    const kinds = {};
    for (const x of panels) kinds[x.slug] = x.kind;
    const r = await saveViewShare(env, body, kinds, list.map(o => o.id));
    if (r.error) return bad(r.error);
    await log(env, 'view-share', r.id,
              String(body.owner || '') + '/' + String(body.view || '') + '→' + String(body.org || ''));
    return json({ ok: true, id: r.id });
  }

  const mVs = p.match(/^\/view-shares\/([a-z0-9]{6,16})$/);
  if (mVs && m === 'DELETE') {
    const r = await dropViewShare(env, mVs[1]);
    if (r.error) return bad(r.error);
    await log(env, 'view-share-del', mVs[1], '');
    return json({ ok: true });
  }

  /* ---- پیام‌های پشتیبانی ---- */
  if (p === '/messages' && m === 'GET')
    return json({ ok: true, items: await recentMessages(env, 80) });

  /* «پیام‌ها را دیدم» — تبِ پیام‌ها که باز شود، همین صدا زده می‌شود.
     زمانِ خودِ تازه‌ترین پیام ذخیره می‌شود، نه «همین حالا»: اگر وسطِ
     باز بودنِ تب پیامی برسد، خوانده حساب نمی‌شود. */
  if (p === '/messages/seen' && m === 'POST') {
    const upto = Number(body.upto) || Date.now();
    await setSetting(env, MSG_SEEN, upto);
    return json({ ok: true, upto });
  }

  /* جواب از داخلِ پنل — همان کاری که ریپلای در ربات می‌کند */
  if (p === '/messages/reply' && m === 'POST') {
    const pf = String(body.pf || '');
    const chat = String(body.chat || '').trim();
    const text = String(body.text || '').trim().slice(0, 2000);
    if (!chat || !text) return bad('گفتگو یا متن خالی است.');
    if (!Object.values(SL_PF).includes(pf))
      return bad('این پیام از فرمِ سایت آمده و گفتگویی ندارد؛ از همان راهِ تماسِ خودش جواب بدهید.');
    const sent = await toUser(env, pf, chat, text);
    if (!sent) return bad('نرسید — شاید آن گفتگو بسته شده.', 502);
    await log(env, 'reply', '', chat);
    return json({ ok: true });
  }

  /* وب‌هوک: تا این زده نشود، ربات پیامی به سایت نمی‌فرستد */
  if (p === '/messages/hook' && m === 'POST') {
    let secret = await getSetting(env, 'slBotSecret', '');
    if (!secret) { secret = newPassword(4, 6); await setSetting(env, 'slBotSecret', secret); }
    const host = env.PANEL_HOST || env.PUBLIC_HOST || new URL(req.url).host;

    /* بله از ایران به سرور می‌رسد؛ تلگرام نه. تا وقتی سایت روی
       کلادفلر بود هر دو یک آدرس داشتند و کار می‌کرد. حالا که سایت
       روی سرورِ خودمان است، وب‌هوکِ تلگرام باید از همان رله‌ای بیاید
       که پیام‌های بیرون‌رو از آن می‌روند — رله روی کلادفلر است و
       تلگرام به آن می‌رسد، و خودش /api/sl/bot/* را به سرور می‌دهد.

       آدرسِ رله را از TG_BASE درمی‌آوریم، نه از یک متغیرِ تازه: آن
       متغیر از قبل هست و اگر روزی عوض شود، این هم با آن عوض می‌شود.
       روی کلادفلر TG_BASE خالی است و هیچ چیز فرق نمی‌کند. */
    const hookBase = kind => {
      if (kind === 'telegram' && env.TG_BASE) {
        try { return 'https://' + new URL(env.TG_BASE).host; } catch (e) { /* بی‌خیال */ }
      }
      return 'https://' + host;
    };

    const out = {};
    for (const kind of ['telegram', 'bale'])
      out[kind] = await setSlWebhook(env, kind, hookBase(kind), secret);
    await log(env, 'bot-hook', '', Object.keys(out).filter(k => out[k].ok).join(','));
    return json({ ok: true, hooks: out });
  }

  /* ---- نام کاربریِ خودِ ادمین ---- */
  if (p === '/admin-user' && m === 'POST') {
    const user = String(body.user || '').trim().toLowerCase();
    if (!USER_RE.test(user))
      return bad('نام کاربری فقط حروف انگلیسی کوچک، عدد، نقطه، خط تیره و زیرخط — بین ۲ تا ۳۱ حرف.');
    if (user !== (await adminUser(env)).toLowerCase() && await panelByUser(env, user))
      return bad('این نام کاربری مالِ یکی از کارتابل‌هاست.');
    await setSetting(env, ADMIN_USER_KEY, user);
    await log(env, 'admin-user', '', user);
    return json({ ok: true, user });
  }

  /* رمزِ ادمین همان چیزی است که کلیدِ اضطراری را هم باز می‌کند، پس
     مرورگر باید بتواند پیش از پیچیدنِ کلید مطمئن شود درست تایپش کرده —
     وگرنه کلیدی ساخته می‌شود که هیچ‌وقت باز نمی‌شود. این مسیر فقط
     «درست است یا نه» می‌گوید و چیزی برنمی‌گرداند. */
  if (p === '/verify-password' && m === 'POST') {
    const rl = await rateLimit(env, 'adminplaner-verify:' + clientIp(req), 20, 900);
    if (!rl.ok) return bad('تلاش زیاد بود. چند دقیقه صبر کنید.', 429);
    const stored = await getSetting(env, ADMIN.keys.pass, '');
    const check = await checkPassword(String(body.password || ''), stored);
    if (!check.ok) return bad('رمز ادمین درست نیست.', check.status === 429 ? 429 : 401);
    return json({ ok: true });
  }

  if (p === '/password' && m === 'POST') {
    const stored = await getSetting(env, ADMIN.keys.pass, '');
    const check = await checkPassword(String(body.current || ''), stored);
    if (!check.ok) return bad('رمز فعلی درست نیست.', 401);
    const next = String(body.password || '').trim();
    if (next.length < 10) return bad('رمزِ ادمین دست‌کم ۱۰ حرف باشد.');
    /* اگر کلیدِ اضطراری هست، مرورگر آن را با رمزِ تازه دوباره پیچیده و
       همین‌جا می‌فرستد. هر دو با هم می‌نشینند تا رمز عوض نشود و کلید
       پشتِ رمزِ قدیمی جا نماند. */
    if (body.priv !== undefined) {
      if (!body.priv || !body.priv.cipher || !body.priv.salt || !body.priv.iv)
        return bad('بستهٔ کلیدِ اضطراری ناقص است.');
      if (!(await getSetting(env, 'vaultEscrowPriv', null)))
        return bad('کلیدِ اضطراری‌ای روی سرور نیست.', 409);
      await setSetting(env, 'vaultEscrowPriv', body.priv);
    }
    await setSetting(env, ADMIN.keys.pass, await hashPassword(next));
    const gen = (await getSetting(env, ADMIN.keys.gen, 1)) + 1;
    await setSetting(env, ADMIN.keys.gen, gen);
    await log(env, 'admin-password', '',
      body.priv ? 'کلید اضطراری هم دوباره پیچیده شد'
        : (await getSetting(env, 'vaultEscrowPriv', null))
          ? '⚠️ کلید اضطراری دوباره پیچیده نشد — پشتِ رمزِ قبلی ماند'
          : '');
    /* نشستِ خودِ ادمین هم باطل شد، پس یکی تازه می‌دهیم. */
    return json({ ok: true }, 200,
      { 'Set-Cookie': cookieHeader(ADMIN, await makeSession(env, ADMIN, 1), 1) });
  }

  /* ---- کلیدِ اضطراریِ ادمین ---- */
  if (p === '/escrow-key' && m === 'GET')
    return json({
      ok: true,
      pub: await getSetting(env, 'vaultEscrowPub', null),
      priv: await getSetting(env, 'vaultEscrowPriv', null)
    });

  /* ---- انتقالِ کلیدِ اضطراری به رمزِ ادمین ----
     همان جفت‌کلید می‌ماند و فقط پیچشِ کلیدِ خصوصی عوض می‌شود. «pub»
     دست نمی‌خورد، پس بسته‌های رمزِ کاربرها همه سرِ جایشان می‌مانند —
     برعکسِ ساختنِ کلیدِ تازه که آن‌ها را از دسترس خارج می‌کند.

     کلیدهایی که پیش از یکی‌شدنِ رمزها ساخته شده‌اند با عبارتِ جداگانهٔ
     قدیمی پیچیده‌اند؛ مرورگرِ ادمین آن را باز می‌کند، با رمزِ ادمین
     دوباره می‌پیچد و از همین مسیر می‌فرستد. */
  if (p === '/escrow-rewrap' && m === 'POST') {
    const rl = await rateLimit(env, 'adminplaner-rewrap:' + clientIp(req), 20, 900);
    if (!rl.ok) return bad('تلاش زیاد بود. چند دقیقه صبر کنید.', 429);
    const stored = await getSetting(env, ADMIN.keys.pass, '');
    const check = await checkPassword(String(body.password || ''), stored);
    if (!check.ok) return bad('رمز ادمین درست نیست.', check.status === 429 ? 429 : 401);
    if (!body.priv || !body.priv.cipher || !body.priv.salt || !body.priv.iv)
      return bad('بستهٔ کلیدِ اضطراری ناقص است.');
    if (!(await getSetting(env, 'vaultEscrowPriv', null)))
      return bad('کلیدِ اضطراری‌ای روی سرور نیست.', 409);
    await setSetting(env, 'vaultEscrowPriv', body.priv);
    await log(env, 'escrow-key', '', 'انتقال به رمز ادمین');
    return json({ ok: true });
  }

  if (p === '/escrow-key' && m === 'POST') {
    if (!body.pub || !body.priv || !body.priv.cipher)
      return bad('کلید ناقص است.');
    const had = await getSetting(env, 'vaultEscrowPub', null);
    if (had && !body.replace)
      return bad('کلید از قبل هست. برای جایگزینی باید صریح بگویید.', 409);
    await setSetting(env, 'vaultEscrowPub', body.pub);
    await setSetting(env, 'vaultEscrowPriv', body.priv);
    /* پاکت‌هایی که با کلیدِ قبلی پیچیده شده‌اند با کلیدِ تازه باز
       نمی‌شوند. نگه داشتنشان فقط پنل را دروغ‌گو می‌کرد («رمز شخصی نزد
       شما: بله») پس همین‌جا برداشته می‌شوند. کاربر هم لازم نیست کاری
       بکند: دفعهٔ بعد که صندوقش را باز کند، مرورگرش خودش پاکتِ تازه
       می‌سپارد. */
    let dropped = 0;
    if (had) {
      const rows = await all(env, "SELECT k FROM settings WHERE k LIKE 'escrow:%'");
      for (const r of rows) await run(env, 'DELETE FROM settings WHERE k=?', r.k);
      dropped = rows.length;
    }
    await log(env, 'escrow-key', '',
      (body.replace ? 'replace' : 'new') + (dropped ? ` — ${dropped} پاکتِ قدیمی برداشته شد` : ''));
    return json({ ok: true, dropped });
  }

  /* ---- گزارش ----
     همه‌چیز از همان جاهایی خوانده می‌شود که خودِ کارتابل‌ها می‌نویسند؛
     چیز تازه‌ای ذخیره نمی‌شود. محتوای کارتابل‌ها هم خوانده نمی‌شود،
     فقط اندازه و زمانِ آخرین تغییرشان. */
  if (p === '/report' && m === 'GET') {
    const list = await allPanels(env);
    const rows = await all(env, 'SELECT k, length(v) AS n, rev, updated FROM kartabl');
    const size = new Map(rows.map(r => [r.k, r]));
    let hist = new Map();
    try {
      const h = await all(env, 'SELECT k, COUNT(*) AS n FROM kartabl_hist GROUP BY k');
      hist = new Map(h.map(r => [r.k, r.n]));
    } catch (e) { /* تاریخچه هنوز نیست */ }

    const planners = [];
    for (const panel of list) {
      const st = size.get(panel.keys.state) || {};
      const db = size.get(panel.keys.db) || {};
      planners.push({
        slug: panel.slug, name: panel.name, kind: panel.kind,
        disabled: !!panel.manualOff,
        bytes: (st.n || 0) + (db.n || 0),
        rev: st.rev || 0,
        updated: Math.max(st.updated || 0, db.updated || 0),
        expired: !!panel.expired,
        snapshots: (hist.get(panel.keys.state) || 0) + (hist.get(panel.keys.db) || 0),
        lastLogin: await getSetting(env, 'login:' + panel.slug, 0),
        lastBackup: await getSetting(env, panel.keys.last, null)
      });
    }

    /* کارهای ادمین، روز به روز — برای اینکه معلوم باشد این پنل چقدر
       و کِی استفاده شده. */
    let activity = [];
    try {
      const day = 86400000;
      const from = Date.now() - 29 * day;
      const items = await all(env, 'SELECT at FROM admin_log WHERE at >= ?', from);
      const bucket = new Map();
      for (let i = 0; i < 30; i++) bucket.set(i, 0);
      for (const r of items) {
        const i = Math.floor((r.at - from) / day);
        if (i >= 0 && i < 30) bucket.set(i, bucket.get(i) + 1);
      }
      activity = [...bucket.entries()].map(([i, n]) => ({ at: from + i * day, n }));
    } catch (e) { /* سیاهه هنوز نیست */ }

    return json({ ok: true, planners, activity, now: Date.now() });
  }

  if (p === '/log' && m === 'GET') {
    try {
      const rows = await all(env, 'SELECT at, what, slug, note FROM admin_log ORDER BY at DESC LIMIT 100');
      return json({ ok: true, items: rows });
    } catch (e) { return json({ ok: true, items: [] }); }
  }

  return bad('مسیر پیدا نشد.', 404);
}
