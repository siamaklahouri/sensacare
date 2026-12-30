import Anthropic from '@anthropic-ai/sdk';
import { JOBS } from './kartabl-jobs.js';
import { jobPage, jobTiles, jobCount, hasJobPage, jobList } from './jobpage.js';
import { listPage as slListPage, articlePage as slArticlePage } from './slnews.js';
import { handleAdminPlaner, ADMIN_PAGE, ADMIN_PAGE_OLD } from './admin-planer.js';
import { handleSlUpdate, fromWeb, slContact,
         slLoginOptions, SL_NONCE } from './sltech-bot.js';
import { placeOrder, checkCoupon, planTotal, viewPrice as slViewPrice, FREE_VIEWS as SL_FREE_VIEWS, VIEW_LABEL as SL_VIEW_LABEL } from './sltech-shop.js';

/* ---------- دو سایتِ جدا، یک ورکر ----------
   فروشگاهِ سِنسا و کارتابل‌ها دو چیزِ جدا با دو برندِ جدا هستند و هر کدام
   دامنهٔ خودش را دارد. با این حال هر دو از همین یک ورکر سرو می‌شوند،
   چون داده در همان یک D1 است و دو ورکرِ جدا فقط رازها و استقرار را دو
   تا می‌کرد بی‌آنکه چیزی را جدا کند.

   پس تقسیم روی نامِ میزبان انجام می‌شود:
   • دامنهٔ فروشگاه: مسیرهای کارتابل این‌جا نیستند و با ۳۰۱ به دامنهٔ
     پنل می‌روند — تا نشانی‌های ذخیره‌شده و لینک‌های قبلی از کار نیفتند.
   • دامنهٔ پنل: «/» صفحهٔ ورود است، نه فروشگاه؛ و صفحه‌های فروشگاه به
     دامنهٔ خودشان برمی‌گردند.
   • هر میزبانِ دیگری (localhost، *.workers.dev، پیش‌نمایش‌ها) هر دو را
     سرو می‌کند، تا توسعه و آزمون مثل قبل کار کند. */
const bareHost = h => String(h || '').toLowerCase()
  .replace(/^www\./, '').replace(/:\d+$/, '');

function siteOf(env, host) {
  /* تا وقتی دامنهٔ پنل تنظیم نشده، تقسیمی در کار نیست و همه‌چیز مثل
     قبل روی همان یک دامنه سرو می‌شود.

     این شرط عمدی است، نه احتیاطِ اضافه: اگر تقسیم پیش از وصل‌شدنِ
     دامنهٔ تازه روشن می‌شد، کارتابل‌ها روی دامنهٔ قبلی ۳۰۱ می‌خوردند
     به دامنه‌ای که هنوز جواب نمی‌دهد — یعنی پنل یک‌شبه تاریک می‌شد.
     پس اول دامنه وصل می‌شود، بعد این متغیر پر می‌شود. */
  if (!env.PANEL_HOST) return 'both';
  const h = bareHost(host);
  if (!h) return 'both';
  if (h === bareHost(env.PANEL_HOST)) return 'panel';
  if (env.SHOP_HOST && h === bareHost(env.SHOP_HOST)) return 'shop';
  return 'both';
}

/* دامنهٔ خودِ همین سایت. پیش از این هر جا آدرسِ مطلق لازم بود
   PUBLIC_HOST نوشته می‌شد — یعنی درخواستی که به sltech.ir آمده بود
   آدرسِ sensacare.ir می‌گرفت: robots و sitemap دامنهٔ آن یکی را
   تبلیغ می‌کردند و /p/… با ۳۰۱ از دامنه بیرون می‌رفت.

   حالا هر سایت آدرسِ خودش را می‌دهد. وقتی هیچ‌کدام تنظیم نشده (محلی
   یا پیش‌نمایش) همان میزبانِ درخواست. */
function siteBase(env, url, site) {
  const host = site === 'panel' ? env.PANEL_HOST
             : site === 'shop' ? env.PUBLIC_HOST
             : '';
  return host ? `https://${host}` : `${url.protocol}//${url.host}`;
}

/* ۴۰۴ِ خودِ دامنهٔ پنل. پیش از این هر آدرسِ ناموجود روی sltech.ir
   صفحهٔ فروشگاه را نشان می‌داد — یعنی بازدیدکنندهٔ پنل یک‌دفعه وسطِ
   سِنسا می‌افتاد. این دو سایت هیچ‌جا نباید به هم برسند، پس این‌جا
   صفحهٔ سادهٔ خودِ پنل می‌آید با یک راهِ برگشت به خانهٔ همین سایت. */
function panelNotFoundPage() {
  return `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow"><title>صفحه پیدا نشد</title>
<style>
 body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
   background:#EEF2F6;color:#0B2545;font-family:Vazirmatn,Tahoma,Arial,sans-serif;padding:20px}
 @media (prefers-color-scheme:dark){body{background:#0D1620;color:#E6EDF3}
   .c{background:#131F2B!important;border-color:#22303E!important}}
 .c{background:#fff;border:1px solid #DCE3E9;border-radius:14px;padding:30px 26px;
   max-width:400px;text-align:center;box-shadow:0 6px 18px rgba(11,37,69,.06)}
 h1{font-size:17px;margin:0 0 10px} p{font-size:13px;line-height:2.1;margin:0 0 18px;color:#3E5164}
 @media (prefers-color-scheme:dark){p{color:#A9B7C6}}
 .i{font-size:34px;margin-bottom:10px}
 a{display:inline-block;background:#0B2545;color:#fff;text-decoration:none;
   border-radius:10px;padding:9px 20px;font-size:13px}
 @media (prefers-color-scheme:dark){a{background:#2B7FFF}}
</style></head><body><div class="c">
<div class="i">🔍</div>
<h1>این صفحه پیدا نشد</h1>
<p>نشانی را اشتباه زده‌اید یا این صفحه دیگر نیست.</p>
<a href="/">خانهٔ اس‌ال‌تک</a>
</div></body></html>`;
}

/* صفحه‌ای که به‌جای کارتابلِ غیرفعال نشان داده می‌شود. عمداً ساده و
   بی‌داده است: کسی که به این آدرس می‌رسد نباید چیزی جز همین بفهمد. */
function disabledPanelPage(panel) {
  const name = String(panel.name || '').replace(/[<>&"]/g, '');
  return `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow"><title>غیرفعال</title>
<style>
 body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
   background:#EEF2F6;color:#0B2545;font-family:Vazirmatn,Tahoma,Arial,sans-serif;padding:20px}
 @media (prefers-color-scheme:dark){body{background:#0D1620;color:#E6EDF3}
   .c{background:#131F2B!important;border-color:#22303E!important}}
 .c{background:#fff;border:1px solid #DCE3E9;border-radius:14px;padding:30px 26px;
   max-width:400px;text-align:center;box-shadow:0 6px 18px rgba(11,37,69,.06)}
 h1{font-size:17px;margin:0 0 10px} p{font-size:13px;line-height:2.1;margin:0;color:#3E5164}
 @media (prefers-color-scheme:dark){p{color:#A9B7C6}}
 .i{font-size:34px;margin-bottom:10px}
</style></head><body><div class="c">
<div class="i">${panel.expired && !panel.manualOff ? "⏳" : "⏸"}</div>
<h1>کارتابل ${name} ${panel.expired && !panel.manualOff ? "مهلتش تمام شده" : "فعلاً غیرفعال است"}</h1>
<p>داده‌هایتان سرِ جایشان هستند و چیزی پاک نشده.<br>
برای باز شدنِ دوباره با مدیر سیستم تماس بگیرید.</p>
</div></body></html>`;
}

import { siteManifest, CSS_BLOBS, JS_BLOBS, liftAssets, scriptCsp,
  handleKartabl, nightlyKartablBackup, allPanels, panelBySlug, panelByApi,
         renderPanelPage, withParts, assetReq, useBundledTemplates,
         appManifest, isDemo, readSession, makeSession, cookieHeader, takeOnceLink } from './kartabl.js';
import { kartablDigest, digestDone, digestFull } from './kartabl-digest.js';
import { pairLinks, pairReady, pairedChats, unpair, takePairCode, prunePairCodes,
         digestOff, digestOn, ON_DATA } from './digest-link.js';
/* دستهٔ توابعِ وصل‌کردنِ خبرها، همان‌جا که rateLimit هم رد می‌شود. */
const DIGEST_HELPERS = { pairLinks, pairReady, pairedChats, unpair };

/* ---------- دکمهٔ «قطعِ خلاصهٔ روزانه»، زیرِ خودِ پیام ----------
   این‌جا نشسته و نه در sltech-bot.js، چون آن فایل نباید digest-link
   را وارد کند: digest-link خودش sltech-bot را می‌خوانَد و حلقه
   می‌شد. همان جایی که اتصالِ اولیه هم از آن تزریق شده است. */
async function digestButton(env, data, kind, chat) {
  if (data.startsWith('dgoff:')) {
    const slug = data.slice(6);
    const r = await digestOff(env, slug, kind, chat);
    if (!r.ok) return { toast: 'این گفتگو وصل نیست.' };
    return {
      toast: 'قطع شد',
      text: 'خلاصهٔ روزانه برای این گفتگو قطع شد؛ دیگر صبح‌ها پیامی نمی‌آید.\n\n' +
            'هر وقت خواستی، با همین دکمه برمی‌گردد.',
      markup: { inline_keyboard: [[{ text: '🔔 وصل کردنِ دوباره',
                                     callback_data: ON_DATA(r.token) }]] }
    };
  }
  if (data.startsWith('dgon:')) {
    const r = await digestOn(env, data.slice(5), kind, chat);
    if (!r.ok) return { toast: 'این دکمه دیگر کار نمی‌کند؛ از تنظیماتِ کارتابل وصل کن.' };
    return { toast: 'وصل شد', text: 'برگشت ✅ از فردا صبح دوباره خلاصه می‌آید.' };
  }
  /* «انجام شد» — کار را در خودِ کارتابل تیک می‌زند.

     جوابش فقط یک toast است، نه پیامِ تازه. کسی که چهار کار را
     پشتِ‌هم تیک می‌زند نباید چهار پیامِ تازه بگیرد؛ خودِ دکمه
     کافی است. */
  if (data.startsWith('dgdone:')) {
    const rest = data.slice(7);
    const cut = rest.lastIndexOf(':');
    if (cut <= 0) return { toast: 'این دکمه درست نیست.' };
    const r = await digestDone(env, rest.slice(0, cut), rest.slice(cut + 1), kind, chat);
    if (!r.ok) return { toast: r.error || 'نشد' };
    return { toast: r.already ? 'از قبل انجام شده بود' : '✅ ' + r.task };
  }
  /* «نمایشِ کامل» — همان خلاصه، بی‌بریدن. */
  if (data.startsWith('dgfull:')) {
    const r = await digestFull(env, data.slice(7), kind, chat);
    if (!r.ok) return { toast: r.error || 'نشد' };
    return { toast: '', text: r.text };
  }
  return null;
}
/* ==========================================================
   سِنسا — نسخهٔ Cloudflare Workers + D1
   ========================================================== */
import { seedIfEmpty } from './seed.js';

/* قالب‌ها داخلِ باندل‌اند تا خواندنشان زیرْدرخواست خرج نکند؛ همین‌جا
   به kartabl.js معرفی می‌شوند. */
import { PARTS as BUNDLED_PARTS, PAGES as BUNDLED_PAGES } from './templates.js';
useBundledTemplates(BUNDLED_PARTS, BUNDLED_PAGES);

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      /* robots.txt ما بعد از بلوک آمادهٔ کلادفلر می‌آید و خزندهٔ سخت‌گیر
         ممکن است فقط اولی را بخواند. این هدر به خودِ پاسخ می‌چسبد و
         وابسته به خوانده شدن robots.txt نیست. فقط روی پاسخ‌های API —
         صفحه‌های سایت باید حتماً در گوگل بمانند. */
      'X-Robots-Tag': 'noindex',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Cache-Control': 'no-store'
    }
  });
const bad = (msg, status = 400) => json({ error: msg }, status);

/* ---------- کمک‌کارهای دیتابیس ---------- */
const all = async (env, sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
const one = async (env, sql, ...b) => await env.DB.prepare(sql).bind(...b).first();
const run = async (env, sql, ...b) => await env.DB.prepare(sql).bind(...b).run();

const getSetting = async (env, k, d = null) => {
  const r = await one(env, 'SELECT v FROM settings WHERE k=?', k);
  try { return r ? JSON.parse(r.v) : d; } catch { return d; }
};
const setSetting = (env, k, v) =>
  run(env, 'INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',
      k, JSON.stringify(v));

/* ---------- توکن ---------- */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = new TextEncoder();

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
/* دو رشته را طوری مقایسه می‌کند که زمانِ کار به محتوایشان بستگی نداشته
   باشد؛ وگرنه مهاجم می‌توانست از تفاوتِ چند میکروثانیه‌ای، امضای توکن را
   حرف‌به‌حرف حدس بزند. */
function safeEqual(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function sign(env, payload, hours = 72) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, exp: Date.now() + hours * 36e5 })));
  return body + '.' + await hmac(env.JWT_SECRET || 'dev-secret-change-me', body);
}
async function verify(env, token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!safeEqual(sig, await hmac(env.JWT_SECRET || 'dev-secret-change-me', body))) return null;
  try {
    const pad = body.replace(/-/g, '+').replace(/_/g, '/');
    const p = JSON.parse(new TextDecoder().decode(
      Uint8Array.from(atob(pad + '==='.slice((pad.length + 3) % 4)), c => c.charCodeAt(0))));
    return p.exp > Date.now() ? p : null;
  } catch { return null; }
}
const bearer = req => (req.headers.get('authorization') || '').replace('Bearer ', '');
const asAdmin = async (env, req) => {
  const p = await verify(env, bearer(req));
  return p && p.role === 'admin' ? p : null;
};
const asUser = async (env, req) => {
  const p = await verify(env, bearer(req));
  return p && p.phone ? p : null;
};

/* ---------- پیامک ---------- */
/* تا وقتی سرویس پیامک وصل نشده، ورود کاربر باید بسته بماند.
   قبلاً کد تأیید در پاسخ برگردانده می‌شد و روی صفحه نشان داده می‌شد،
   یعنی هر کسی می‌توانست با شمارهٔ هر کس دیگری وارد شود و آدرس و
   سفارش‌هایش را ببیند. */
/* عکس محصولات در جدول جداگانه است و هیچ‌وقت داخل پاسخ فهرست محصولات
   نمی‌آید — وگرنه هر بازدیدکننده در هر بار باز شدن صفحه چند مگابایت
   دانلود می‌کرد. به‌جایش یک نشانی می‌فرستیم که لبهٔ کلادفلر کشش می‌کند. */
async function withImages(env, rows) {
  const stored = rows.filter(r => r.img === 'stored').map(r => r.id);
  if (!stored.length) return rows;
  const marks = stored.map(() => '?').join(',');
  const vers = Object.fromEntries(
    (await all(env, `SELECT product_id, updated FROM product_images WHERE product_id IN (${marks})`,
      ...stored)).map(r => [r.product_id, r.updated || 0]));
  return rows.map(r => r.img === 'stored'
    ? { ...r, img: `/api/img/${encodeURIComponent(r.id)}?v=${vers[r.id] || 0}` }
    : r);
}

const smsReady = env => !!(env.SMS_PROVIDER && env.SMS_API_KEY);

/* ورود با ربات: اگر توکن ربات و آی‌دی‌اش را داشته باشیم، مشتری می‌تواند
   به جای پیامک با تلگرام یا بله وارد شود. شماره‌ای که تلگرام می‌دهد
   خودش تأییدشده است، پس امنیتش از کد پیامکی کمتر نیست. */
async function botUser(env, pf) {
  const v = pf === 'telegram'
    ? (env.TELEGRAM_BOT_USER || await getSetting(env, 'tgUser', ''))
    : (env.BALE_BOT_USER || await getSetting(env, 'baleUser', ''));
  return String(v || '').replace(/^@/, '').trim();
}
async function botLoginOptions(env) {
  const out = {};
  for (const pf of ['telegram', 'bale']) {
    const [tok, user] = [await botToken(env, pf), await botUser(env, pf)];
    if (tok && user) out[pf] = user;
  }
  return out;
}

/* تلگرام شماره را به شکل 989121234567 می‌دهد؛ ما 09121234567 می‌خواهیم */
function normPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('0098')) d = d.slice(4);
  else if (d.startsWith('98')) d = d.slice(2);
  if (d.startsWith('9') && d.length === 10) d = '0' + d;
  return /^09\d{9}$/.test(d) ? d : null;
}
const rndNonce = () =>
  [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(36)).join('').slice(0, 16);

async function sendSMS(env, phone, code) {
  const prov = env.SMS_PROVIDER, key = env.SMS_API_KEY, tpl = env.SMS_TEMPLATE;
  if (!prov || !key) return false;
  try {
    if (prov === 'kavenegar') {
      const r = await fetch(`https://api.kavenegar.com/v1/${key}/verify/lookup.json` +
        `?receptor=${phone}&token=${code}&template=${tpl}`);
      return r.ok;
    }
    if (prov === 'smsir') {
      const r = await fetch('https://api.sms.ir/v1/send/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key },
        body: JSON.stringify({ mobile: phone, templateId: Number(tpl) || 100000,
          parameters: [{ name: 'CODE', value: String(code) }] })
      });
      return r.ok;
    }
  } catch (e) { console.log('SMS error', e.message); }
  return false;
}



/* ==========================================================
   ربات‌های تلگرام و بله
   ========================================================== */
const PLATFORMS = {
  telegram: { api: t => (globalThis.__TGBASE || 'https://api.telegram.org') + `/bot${t}`, name: 'تلگرام' },
  bale:     { api: t => (globalThis.__BALEBASE || 'https://tapi.bale.ai') + `/bot${t}`,   name: 'بله' }
};

async function botToken(env, pf) {
  return pf === 'telegram'
    ? (env.TELEGRAM_BOT_TOKEN || await getSetting(env, 'tgToken', ''))
    : (env.BALE_BOT_TOKEN || await getSetting(env, 'baleToken', ''));
}

/* بله تگ‌های HTML تلگرام را نمی‌فهمد و خودِ <b> و <code> را نشان می‌دهد.
   پس برای بله متن را ساده می‌کنیم. */
function stripHtml(t) {
  return String(t || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}
function plainFor(pf, payload) {
  if (pf !== 'bale') return payload;
  const out = { ...payload };
  if (out.text) out.text = stripHtml(out.text);
  if (out.caption) out.caption = stripHtml(out.caption);
  delete out.parse_mode;
  return out;
}

async function botCall(env, pf, method, payload) {
  const token = await botToken(env, pf);
  if (!token) return { ok: false, skipped: true };
  payload = plainFor(pf, payload);
  try {
    const r = await fetch(`${PLATFORMS[pf].api(token)}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await r.json().catch(() => ({ ok: false }));
  } catch (e) { return { ok: false, error: e.message }; }
}

/* هر پیامی که برای مدیر می‌رود، یک‌بار به ازای هر گفتگوی ثبت‌شده فرستاده
   می‌شود. اگر یک شناسه دوبار در فهرست بیاید — مثلاً هم در ربات ثبت شده
   باشد هم دستی در تنظیمات، با یک فاصلهٔ اضافه یا به شکل عدد — همان پیام
   دوبار می‌رفت. اینجا مرتب و یکتا می‌شود. */
async function adminChats(env, pf) {
  const rows = await all(env, 'SELECT chat_id FROM bot_chats WHERE platform=? AND role=?', pf, 'admin');
  const fixed = pf === 'telegram'
    ? (env.TELEGRAM_CHAT_ID || await getSetting(env, 'tgChat', ''))
    : (env.BALE_CHAT_ID || await getSetting(env, 'baleChat', ''));
  const clean = x => String(x == null ? '' : x).trim();
  const ids = rows.map(r => clean(r.chat_id)).filter(Boolean);
  if (clean(fixed)) ids.push(clean(fixed));
  return [...new Set(ids)];
}

/* برای پنل: هر گفتگوی مدیر با اینکه از کجا آمده — خودش در ربات ثبت
   کرده، یا دستی در تنظیمات نوشته شده، یا در متغیر سرور است. */
async function adminChatList(env) {
  const out = [];
  for (const pf of ['telegram', 'bale']) {
    const clean = x => String(x == null ? '' : x).trim();
    const rows = await all(env,
      'SELECT chat_id, created FROM bot_chats WHERE platform=? AND role=?', pf, 'admin');
    const envId = clean(pf === 'telegram' ? env.TELEGRAM_CHAT_ID : env.BALE_CHAT_ID);
    const setId = clean(await getSetting(env, pf === 'telegram' ? 'tgChat' : 'baleChat', ''));
    const seen = new Set();
    for (const r of rows) {
      const id = clean(r.chat_id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({ pf, id, from: 'bot', created: r.created || 0 });
    }
    for (const [id, from] of [[envId, 'env'], [setId, 'setting']]) {
      if (id && !seen.has(id)) { seen.add(id); out.push({ pf, id, from, created: 0 }); }
    }
  }
  return out;
}

/* ---------- کارهای شبانه فقط یک‌بار در روز ----------
   کلادفلر در موارد نادر یک رویداد زمان‌بندی را دوبار می‌رساند، و اگر
   روزی دو نسخه از ورکر روی یک دیتابیس باشند هم همین می‌شود. این قفل
   اتمی است: هرکس زودتر ردیف را ساخت، کار مال اوست و بقیه رد می‌شوند. */
async function claimOnce(env, key) {
  try {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO job_runs(k,at) VALUES(?,?)')
      .bind(key, Date.now()).run();
    return (r?.meta?.changes ?? r?.changes ?? 1) > 0;
  } catch (e) { return true; }   /* اگر جدول نبود، جلوی کار شبانه را نگیر */
}

/* نوبت پیش از کار گرفته می‌شود (وگرنه دو اجرای هم‌زمان هر دو کار
   می‌کردند)، ولی اگر کار نگرفت باید پس داده شود — نه اینکه شکست، نوبت
   را مصرف کند و تا فردا هیچ اتفاقی نیفتد. */
async function releaseOnce(env, key) {
  try { await env.DB.prepare('DELETE FROM job_runs WHERE k=?').bind(key).run(); }
  catch (e) { /* پاک نشد؛ بدتر از این نمی‌شود */ }
}

/* فیش پرداخت را به‌صورت عکس برای مدیرها می‌فرستد.
   عکس جایی ذخیره نمی‌شود؛ همان‌جا در پیام‌رسان می‌ماند — همان جایی که
   قرار است دیده شود. */
async function photoToAdmins(env, bytes, caption, keyboard) {
  const out = [];
  for (const pf of ['telegram', 'bale']) {
    const token = await botToken(env, pf);
    if (!token) continue;
    for (const chat of await adminChats(env, pf)) {
      const fd = new FormData();
      fd.append('chat_id', String(chat));
      fd.append('caption', pf === 'bale' ? stripHtml(caption) : caption);
      if (pf !== 'bale') fd.append('parse_mode', 'HTML');
      if (keyboard) fd.append('reply_markup', JSON.stringify({ inline_keyboard: keyboard }));
      fd.append('photo', new Blob([bytes], { type: 'image/jpeg' }), 'receipt.jpg');
      try {
        const r = await fetch(`${PLATFORMS[pf].api(token)}/sendPhoto`, { method: 'POST', body: fd });
        const d = await r.json().catch(() => ({}));
        out.push({ pf, chat, ok: !!d.ok });
      } catch (e) { out.push({ pf, chat, ok: false, error: e.message }); }
    }
  }
  return out;
}

/* فایل (مثل پشتیبان) را برای مدیرها می‌فرستد */
async function fileToAdmins(env, bytes, filename, caption) {
  const out = [];
  for (const pf of ['telegram', 'bale']) {
    const token = await botToken(env, pf);
    if (!token) continue;
    for (const chat of await adminChats(env, pf)) {
      const fd = new FormData();
      fd.append('chat_id', String(chat));
      fd.append('caption', pf === 'bale' ? stripHtml(caption) : caption);
      if (pf !== 'bale') fd.append('parse_mode', 'HTML');
      fd.append('document', new Blob([bytes], { type: 'application/json' }), filename);
      try {
        const r = await fetch(`${PLATFORMS[pf].api(token)}/sendDocument`, { method: 'POST', body: fd });
        const d = await r.json().catch(() => ({}));
        out.push({ pf, chat, ok: !!d.ok, error: d.description });
      } catch (e) { out.push({ pf, chat, ok: false, error: e.message }); }
    }
  }
  return out;
}

/* پشتیبان کامل: هم به شکلی که پنل مدیریت می‌فهمد، هم دامپ خام همهٔ
   جدول‌ها تا هیچ چیزی جا نماند. */
async function buildBackup(env) {
  const T = {};
  for (const t of ['products', 'product_images', 'categories', 'menu', 'users', 'orders',
                   'order_items', 'feedback', 'articles', 'pages', 'settings', 'counters',
                   'bot_chats', 'order_extras'])
    T[t] = await all(env, `SELECT * FROM ${t}`);

  const settings = {};
  for (const r of T.settings) { try { settings[r.k] = JSON.parse(r.v); } catch { settings[r.k] = r.v; } }

  const byOrder = {};
  for (const it of T.order_items) (byOrder[it.order_id] ||= []).push(it);

  return {
    _meta: { at: new Date().toISOString(), version: 1, shop: settings.shopName || 'سِنسا' },
    /* این کلیدها را پنل مدیریت مستقیم می‌خواند */
    products: T.products,
    cats: T.categories,
    menu: await buildMenu(env),
    orders: T.orders.map(o => ({ ...o, items: byOrder[o.id] || [] })),
    users: T.users,
    feedback: T.feedback,
    settings,
    /* دامپ خام، برای بازگردانی کامل */
    _tables: T
  };
}

/* ---------- بازگرداندن پشتیبان ----------
   تا امروز پشتیبان یک‌طرفه بود: هر شب می‌رفت، ولی هیچ دری برای برگرداندنش
   نبود. پشتیبانی که نشود برگرداندش فقط حس امنیت می‌دهد.

   سه محافظ دارد، چون این کار کلِ فروشگاه را بازمی‌نویسد:
   ۱ — پیش از دست زدن به چیزی، یک پشتیبان تازه گرفته و فرستاده می‌شود.
        اگر نتواند برساندش، کار اصلاً شروع نمی‌شود.
   ۲ — نام جدول‌ها و ستون‌ها از خودِ دیتابیس خوانده می‌شود، نه از فایل.
        وگرنه یک فایل دستکاری‌شده می‌توانست هر چیزی را اجرا کند.
   ۳ — همه‌چیز در یک batch می‌رود، پس یا کامل می‌نشیند یا هیچ. */
const RESTORE_TABLES = ['products', 'product_images', 'categories', 'menu', 'users',
  'orders', 'order_items', 'feedback', 'articles', 'pages', 'settings', 'counters',
  'bot_chats', 'order_extras'];

async function restoreBackup(env, data, opts = {}) {
  const tables = data && data._tables;
  if (!tables || typeof tables !== 'object')
    throw new Error('این فایل پشتیبان سِنسا نیست — بخش _tables ندارد.');

  /* محافظ ۱: تور ایمنی، پیش از هر تغییری */
  let safety = null;
  if (!opts.skipSafety) {
    safety = await runBackup(env).catch(e => ({ sent: [], error: e.message }));
    if (!safety.sent.filter(x => x.ok).length)
      throw new Error('پیش از بازگرداندن، یک پشتیبان از وضعیت فعلی گرفته می‌شود و ' +
        'این یکی فرستاده نشد. اول ربات را درست کنید، یا اگر عمداً می‌خواهید بدون ' +
        'تور ایمنی جلو بروید، گزینهٔ اجبار را بزنید.');
  }

  const stmts = [], report = [];
  for (const t of RESTORE_TABLES) {
    const rows = tables[t];
    if (!Array.isArray(rows)) continue;

    /* محافظ ۲: ستون‌ها از خودِ دیتابیس، نه از فایل */
    const cols = (await all(env, `PRAGMA table_info(${t})`)).map(c => c.name);
    if (!cols.length) continue;

    stmts.push(env.DB.prepare(`DELETE FROM ${t}`));
    for (const row of rows) {
      const use = cols.filter(c => row[c] !== undefined);
      if (!use.length) continue;
      stmts.push(env.DB.prepare(
        `INSERT OR REPLACE INTO ${t} (${use.join(',')}) VALUES (${use.map(() => '?').join(',')})`
      ).bind(...use.map(c => row[c] ?? null)));
    }
    report.push({ table: t, rows: rows.length });
  }
  if (!report.length) throw new Error('هیچ جدول شناخته‌شده‌ای در این فایل نبود.');

  /* محافظ ۳: یا همه با هم، یا هیچ. D1 کلِ batch را در یک تراکنش می‌برد،
     پس اگر یک ردیف با ساختار جدول نخواند، هیچ‌چیز نوشته نمی‌شود و
     فروشگاه همان‌طور که بود می‌ماند. */
  try {
    await env.DB.batch(stmts);
  } catch (e) {
    throw new Error('این فایل با ساختار فعلی دیتابیس نمی‌خواند، پس هیچ‌چیز تغییر نکرد ' +
      'و فروشگاه دست‌نخورده است. شاید فایل از نسخهٔ خیلی قدیمی‌تری باشد. ' +
      `(${e.message})`);
  }
  return { restored: report, safetySent: safety ? safety.sent.filter(x => x.ok).length : 0,
           at: data._meta?.at || null };
}

async function runBackup(env) {
  const data = await buildBackup(env);
  const bytes = new TextEncoder().encode(JSON.stringify(data, null, 1));
  const d = new Date();
  const stamp = d.toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const caption =
    `🗄 <b>پشتیبان روزانه</b>\n` +
    `${fa(data.orders.length)} سفارش · ${fa(data.users.length)} مشتری · ${fa(data.products.length)} محصول\n` +
    `حجم: ${fa(Math.round(bytes.length / 1024))} کیلوبایت\n\n` +
    `این فایل کل فروشگاه است. جای امنی نگهش دار.`;
  const sent = await fileToAdmins(env, bytes, `sensa-backup-${stamp}.json`, caption);
  const okCount = sent.filter(x => x.ok).length;

  /* نتیجه همیشه ثبت می‌شود، چه رفته باشد چه نه.

     پیش از این اگر هیچ گفتگوی مدیری ثبت نشده بود یا توکنی نبود،
     fileToAdmins یک آرایهٔ خالی برمی‌گرداند و شرطِ هشدار پایین
     (sent.length) هم برقرار نمی‌شد — یعنی پشتیبان هر شب ساخته می‌شد،
     هیچ‌جا نمی‌رفت، و هیچ ردی هم از خودش باقی نمی‌گذاشت. تنها راهِ
     فهمیدنش این بود که کسی خودش متوجه نرسیدن فایل شود.

     حالا نتیجه در تنظیمات می‌نشیند و پنل نشانش می‌دهد. */
  const why = !sent.length
    ? 'هیچ گفتگوی مدیری ثبت نشده — در ربات «/admin رمزعبور» را بفرستید'
    : (okCount ? '' : (sent.find(x => x.error)?.error || 'ارسال ناموفق'));
  await setSetting(env, 'backupLast', {
    at: Date.now(), ok: okCount > 0, size: bytes.length,
    tried: sent.length, sentOk: okCount, why
  }).catch(() => {});

  if (!okCount && sent.length)
    await notifyAdmins(env, '⚠️ پشتیبان روزانه ساخته شد ولی فرستاده نشد.');
  return { size: bytes.length, sent };
}

/* دستیار فروشگاه. هم صفحهٔ سایت از آن استفاده می‌کند، هم ربات تلگرام
   و بله — تا جواب‌ها یکی باشد و در یک جا نگهداری شود.
   اگر جوابی درنیامد null می‌دهد. */
/* کلیدِ کلاد برای دستیارِ فروشگاه.
   «shopAiKey» اولویت دارد و اگر نبود همان کلیدِ کارتابل: یک حساب است
   و یک صاحب، و مجبور کردنِ آدم به گذاشتنِ دو بارِ یک کلید فقط یک جای
   دیگر می‌سازد که یادش برود. */
const SHOP_AI_KEY = 'shopAiKey';
async function shopAiKey(env) {
  try {
    return (await getSetting(env, SHOP_AI_KEY, ''))
        || (await getSetting(env, 'kartablAiKey', ''));
  } catch (e) { return ''; }
}

/* همان کاری که kartabl-ai.js برای کارتابل می‌کند، برای فروشگاه.
   تا امروز این‌جا فقط env.AI بود — یعنی دستیارِ فروشگاه فقط روی
   کلادفلر کار می‌کرد و با آمدن به سرورِ خودمان خاموش می‌شد، بی‌آنکه
   کسی خبردار شود تا اولین مشتری بپرسد. */
async function askShopClaude(key, system, turns) {
  try {
    const client = new Anthropic({ apiKey: key });
    const msg = await client.messages.create({
      model: 'claude-sonnet-5-5', max_tokens: 700, system, messages: turns
    });
    const text = String((msg.content || [])
      .filter(b => b.type === 'text').map(b => b.text).join('\n')).trim();
    if (!text) return null;
    return { answer: text, model: msg.model || 'claude-sonnet-5-5' };
  } catch (e) {
    /* دستیار جزءِ اصلیِ فروشگاه نیست: اگر نشد null، و صفحه خودش
       پیامِ «در دسترس نیست» را می‌دهد. ولی در لاگ بماند. */
    console.log('shop-ai', (e && e.message) || e);
    return null;
  }
}

async function askAI(env, q, history = []) {
  const claudeKey = await shopAiKey(env);
  if (!claudeKey && !env.AI) return null;

  /* تاریخچهٔ کوتاه، تا گفتگو رشتهٔ حرف را گم نکند */
  const past = (Array.isArray(history) ? history : [])
    .slice(-6)
    .filter(x => x && (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string')
    .map(x => ({ role: x.role, content: String(x.content).slice(0, 700) }));

  /* محصولات واقعی فروشگاه را به دستیار می‌دهیم تا از روی همین‌ها
     پیشنهاد بدهد، نه از حافظهٔ خودش. */
  const rows = await all(env,
    `SELECT p.n, p.b, p.pr, p.d, p.size, p.thickness, p.material, p.lube, p.count,
            p.stock, c.name AS cat
       FROM products p LEFT JOIN categories c ON c.id = p.c
      WHERE p.active = 1 ORDER BY p.pos LIMIT 60`);
  const catalog = rows.map(r =>
    `- ${r.n}${r.b ? ` (${r.b})` : ''} | دستهٔ ${r.cat || '—'} | ${fa(r.pr)} تومان` +
    `${r.count ? ` | ${r.count}` : ''}${r.material ? ` | جنس ${r.material}` : ''}` +
    `${r.thickness ? ` | ضخامت ${r.thickness}` : ''}${r.stock > 0 ? '' : ' | ناموجود'}` +
    `${r.d ? `\n   ${String(r.d).slice(0, 110)}` : ''}`).join('\n');

  /* مقاله‌های مجله هم به دستیار داده می‌شوند. بدون این‌ها، دستیار برای
     سؤال‌هایی مثل «سایز ۵۲ برای من مناسبه؟» جواب کلی و گاهی بی‌ربط
     می‌داد، در حالی که جواب دقیقش همین‌جا در مجله نوشته شده. */
  let guides = '';
  try {
    const arts = await all(env,
      /* سقف باید از تعداد مقاله‌ها بیشتر بماند، وگرنه هر مقالهٔ تازه یک
         راهنمای قدیمی را از دید دستیار بیرون می‌اندازد. با ۱۲، افزودن
         چهار مقالهٔ تازه «اصالت» و «نازک» را می‌انداخت بیرون. */
      'SELECT title, excerpt, body, slug FROM articles WHERE published=1 ORDER BY created DESC LIMIT 16');
    guides = arts.map(a =>
      `### ${a.title}  (نشانی: /a/${a.slug})\n` +
      String(a.body || a.excerpt || '').replace(/\*\*/g, '').replace(/\n{2,}/g, '\n').slice(0, 1100)
    ).join('\n\n');
  } catch (e) { /* مقاله نبود؟ دستیار بدون آن هم کار می‌کند */ }

  const post = await getSetting(env, 'shipPost', 250000);
  const express = await getSetting(env, 'shipExpress', 400000);
  const freeOver = await getSetting(env, 'freeOver', 0);

  const system =
`تو دستیار فروشگاه اینترنتی «سِنسا» هستی؛ فروشگاه کاندوم، ژل و محصولات بهداشت جنسی در ایران.

چطور حرف بزن:
- فارسی، کوتاه و روان. حداکثر ۴ جمله، مگر اینکه سؤال واقعاً توضیح بیشتری بخواهد.
- محترمانه و بدون قضاوت. مشتری ممکن است خجالت بکشد؛ کاری کن راحت باشد.
- ساده حرف بزن، نه کتابی. از اصطلاح پزشکی فقط وقتی لازم است استفاده کن.

چه کار بکن:
- در انتخاب محصول کمک کن و فقط از فهرست زیر پیشنهاد بده. اسم دقیق کالا را بنویس.
- اگر چیزی در فهرست نیست، صادقانه بگو موجود نیست.
- نکات ایمنی و استفادهٔ درست را بگو (مثل اینکه ژل پایه‌روغنی به کاندوم لاتکس آسیب می‌زند).
- دربارهٔ ارسال و پرداخت جواب بده.
- برای سؤال‌های آموزشی (سایز، ضخامت، ژل، اصالت، نگهداری، طرز استفاده) جوابت را از
  «راهنماهای مجله» در پایین بردار، نه از حافظهٔ خودت. اگر راهنمای مربوطه‌ای هست،
  آخر جواب یک جمله اضافه کن و حتماً نشانی مقاله را هم بنویس تا بشود رویش زد:
  «توی مجله یه مطلب کامل‌تر هم داریم: [اسم مطلب] — [نشانی]». نشانیِ هر مقاله
  بالای خودش نوشته شده. بدون نشانی ننویس.

چه کار نکن:
- تشخیص پزشکی نده و دارو تجویز نکن. اگر نشانهٔ بیماری، درد، زخم یا عفونت مطرح شد،
  کوتاه بگو باید پزشک ببیند.
- عدد و قیمتی که در فهرست نیست از خودت نساز.
- محتوای صریح جنسی ننویس. لحن باید مثل داروخانه باشد، نه غیر آن.
- اگر پرسش ربطی به فروشگاه و سلامت جنسی ندارد، مؤدبانه برگردان به موضوع.
- فقط فارسی بنویس. حتی یک کلمه یا یک حرف چینی، ژاپنی، روسی یا خط بیگانه هم ننویس.

اطلاعات ارسال:
- پست پیشتاز ${fa(post)} تومان، همهٔ ایران، ۲ تا ۳ روز کاری.
- ارسال سریع ${fa(express)} تومان، فقط تهران و کرج، همان روز.
${freeOver > 0 ? `- خرید بالای ${fa(freeOver)} تومان ارسال رایگان دارد.` : ''}
- بسته‌بندی بی‌نشان است؛ روی جعبه هیچ اسمی از محتوا نوشته نمی‌شود.
- پرداخت کارت‌به‌کارت است و مشتری عکس فیش را در همان صفحهٔ سفارش می‌فرستد.

فهرست محصولات موجود:
${catalog || '(فعلاً محصولی ثبت نشده)'}

${guides ? `راهنماهای مجله (اینها نوشتهٔ خودِ سِنسا هستند؛ برای سؤال‌های آموزشی از همین‌ها جواب بده):
${guides}` : ''}`;

  /* کلاد «system» را جدا می‌گیرد، نه به‌عنوان اولین پیام. پس همان
     دو تکه را دو جور می‌بندیم و متنِ راهنما یکی می‌ماند. */
  const turns = [...past, { role: 'user', content: q }];
  if (claudeKey) return askShopClaude(claudeKey, system, turns);

  const messages = [{ role: 'system', content: system }, ...turns];
  /* گاهی مدل وسط جملهٔ فارسی یک واژهٔ چینی یا روسی می‌اندازد.
     اگر پیش آمد دوباره می‌پرسیم؛ اگر باز هم بود، همان چند حرف را برمی‌داریم. */
  const attempts = [
    { model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', temperature: 0.4 },
    { model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', temperature: 0.15 },
    { model: '@cf/meta/llama-3.1-8b-instruct-fast', temperature: 0.3 }
  ];
  let dirty = null, dirtyModel = '';
  for (const a of attempts) {
    try {
      const r = await env.AI.run(a.model, { messages, max_tokens: 420, temperature: a.temperature });
      const text = String(r?.response || '').trim();
      if (!text) continue;
      if (!FOREIGN.test(text)) return { answer: text, model: a.model };
      if (!dirty) { dirty = text; dirtyModel = a.model; }
    } catch (e) { console.log('ai', a.model, e.message); }
  }
  if (dirty) {
    const cleaned = dirty.replace(FOREIGN_G, '').replace(/[ \t]{2,}/g, ' ').trim();
    if (cleaned) return { answer: cleaned, model: dirtyModel, cleaned: true };
  }
  return null;
}

/* ---------- پشتیبانی: پل بین مشتری و مدیر ----------
   تا حالا ربات فقط وضعیت سفارش را می‌گفت و هر پیام دیگری را دور می‌ریخت،
   یعنی دکمهٔ «سؤالت را در تلگرام بپرس» عملاً به جایی وصل نبود.
   حالا پیام مشتری به گفتگوی مدیر می‌رود و جواب مدیر به همان مشتری برمی‌گردد. */

async function isAdminChat(env, pf, chat) {
  const r = await one(env,
    "SELECT 1 AS a FROM bot_chats WHERE platform=? AND chat_id=? AND role='admin'", pf, String(chat));
  if (r) return true;
  return (await adminChats(env, pf)).includes(String(chat));
}

/* پیام مشتری را برای همهٔ مدیرها می‌فرستد و شمارهٔ پیام‌ها را نگه می‌دارد،
   تا «ریپلای» مدیر بداند جواب برای کدام مشتری است. */
async function toSupport(env, pf, chat, who, text) {
  await run(env,
    'INSERT INTO support_msgs(created,platform,chat_id,name,phone,dir,text) VALUES(?,?,?,?,?,?,?)',
    Date.now(), pf, String(chat), who.name || '', who.phone || '', 'in', text);

  const head = `💬 <b>پیام پشتیبانی</b>\n` +
    `از: ${esc(who.name || 'ناشناس')}` +
    `${who.phone ? ` — <code>${esc(who.phone)}</code>` : ''} (${PLATFORMS[pf].name})\n` +
    `گفتگو: <code>${esc(String(chat))}</code>\n\n`;
  const foot = `\n\n↩️ روی همین پیام ریپلای کن تا جوابت برایش برود.\n` +
    `یا بنویس: <code>/reply ${esc(String(chat))} متن جواب</code>`;

  let sent = 0;
  for (const apf of ['telegram', 'bale']) {
    for (const achat of await adminChats(env, apf)) {
      const r = await botCall(env, apf, 'sendMessage',
        { chat_id: achat, parse_mode: 'HTML', text: head + esc(text) + foot });
      const mid = r?.result?.message_id;
      if (r?.ok) sent++;
      if (mid) await run(env,
        `INSERT INTO support_relay(platform,admin_chat,message_id,cust_platform,cust_chat,created)
         VALUES(?,?,?,?,?,?) ON CONFLICT(platform,admin_chat,message_id) DO NOTHING`,
        apf, String(achat), String(mid), pf, String(chat), Date.now());
    }
  }
  return sent;
}

/* جواب مدیر را به مشتری می‌رساند */
async function fromSupport(env, custPf, custChat, text) {
  await run(env,
    'INSERT INTO support_msgs(created,platform,chat_id,dir,text) VALUES(?,?,?,?,?)',
    Date.now(), custPf, String(custChat), 'out', text);
  const r = await botCall(env, custPf, 'sendMessage', { chat_id: custChat, parse_mode: 'HTML',
    text: `💬 <b>پشتیبانی سِنسا:</b>\n\n${esc(text)}` });
  return !!r?.ok;
}

async function notifyAdmins(env, text, keyboard) {
  const out = [];
  for (const pf of ['telegram', 'bale']) {
    for (const chat of await adminChats(env, pf)) {
      const body = { chat_id: chat, text, parse_mode: 'HTML' };
      if (keyboard) body.reply_markup = { inline_keyboard: keyboard };
      const r = await botCall(env, pf, 'sendMessage', body);
      out.push({ pf, chat, ok: !!r.ok });
    }
  }
  return out;
}

const fa = n => Number(n || 0).toLocaleString('fa-IR');
const CITY_FA = {
  tehran:'تهران', karaj:'البرز (کرج)', qom:'قم', qazvin:'قزوین', semnan:'سمنان',
  markazi:'مرکزی', zanjan:'زنجان', isfahan:'اصفهان', hamedan:'همدان', gilan:'گیلان',
  mazandaran:'مازندران', tabriz:'آذربایجان شرقی', urmia:'آذربایجان غربی', ardabil:'اردبیل',
  kordestan:'کردستان', kermanshah:'کرمانشاه', lorestan:'لرستان', khuzestan:'خوزستان',
  yazd:'یزد', fars:'فارس', kerman:'کرمان', golestan:'گلستان', mashhad:'خراسان رضوی',
  chaharmahal:'چهارمحال و بختیاری', ilam:'ایلام', bushehr:'بوشهر',
  kohgiluyeh:'کهگیلویه و بویراحمد', hormozgan:'هرمزگان', sistan:'سیستان و بلوچستان',
  khorasan_j:'خراسان جنوبی', khorasan_sh:'خراسان شمالی'
};

/* شمارهٔ فاکتور یکتا و ترتیبی */
async function nextInvoice(env) {
  await run(env, 'INSERT INTO counters(k,n) VALUES(?,0) ON CONFLICT(k) DO NOTHING', 'invoice');
  const row = await one(env,
    'UPDATE counters SET n = n + 1 WHERE k = ? RETURNING n', 'invoice');
  const n = row?.n || Math.floor(Math.random() * 9000 + 1000);
  return 'SNS-' + String(10000 + n);
}

function invoiceText(o, items, paid) {
  const lines = items.map(i => `• ${i.n} × ${fa(i.q)} — ${fa(i.pr * i.q)}`).join('\n');
  return `${paid ? '✅ <b>پرداخت تأیید شد</b>' : '🧾 <b>فاکتور جدید</b>'}

<b>شمارهٔ فاکتور:</b> <code>${faNum(o.invoice)}</code>
<b>کد سفارش:</b> ${faNum(o.id)}

<b>مشتری:</b> ${o.name}
<b>موبایل:</b> <code>${o.phone}</code>
<b>استان:</b> ${CITY_FA[o.city] || o.city}
<b>نشانی:</b> ${o.address}
<b>کد پستی:</b> <code>${o.postal || '—'}</code>
${o.note ? `<b>توضیح:</b> ${o.note}\n` : ''}
${lines}

کالاها: ${fa(o.goods)} تومان
ارسال (${o.method_name}): ${fa(o.ship)} تومان
<b>مبلغ قابل پرداخت: ${fa(o.total)} تومان</b>`;
}

async function sendInvoice(env, orderId) {
  const o = await one(env, 'SELECT * FROM orders WHERE id=?', orderId);
  if (!o) return;
  const items = await all(env, 'SELECT * FROM order_items WHERE order_id=?', orderId);
  const kb = [[
    { text: '✅ پرداخت شد', callback_data: `pay:${o.id}` },
    { text: '❌ لغو سفارش', callback_data: `cancel:${o.id}` }
  ]];
  await notifyAdmins(env, invoiceText(o, items, false), kb);
  await run(env, 'UPDATE orders SET notified=1 WHERE id=?', orderId);
}

async function markPaid(env, orderId, by) {
  const o = await one(env, 'SELECT * FROM orders WHERE id=?', orderId);
  if (!o) return { ok: false, error: 'سفارش پیدا نشد' };
  if (o.paid) return { ok: false, error: 'قبلاً تأیید شده بود' };
  await run(env, `UPDATE orders SET paid=1, paid_at=?, status='ثبت شده', ref_id=? WHERE id=?`,
    Date.now(), by || 'تأیید دستی', orderId);
  const fresh = await one(env, 'SELECT * FROM orders WHERE id=?', orderId);
  const items = await all(env, 'SELECT * FROM order_items WHERE order_id=?', orderId);
  await notifyAdmins(env, invoiceText(fresh, items, true));

  /* پول این سفارش رسید، پس اگر با کد کسی آمده بود، حالا وقتِ پاداشِ
     اوست. پیام نام کالا را نمی‌گوید — مثل بقیهٔ پیام‌ها. */
  try {
    const paid = await payReferral(env, orderId);
    if (paid) {
      const rc = await one(env, 'SELECT * FROM bot_chats WHERE phone=? AND role=?',
        paid.phone, 'customer');
      if (rc) await botCall(env, rc.platform, 'sendMessage', {
        chat_id: rc.chat_id, parse_mode: 'HTML',
        text: `🎁 کسی با کد معرفی تو خرید کرد.\n` +
              `<b>${fa(paid.reward)} تومان</b> اعتبار به حسابت اضافه شد؛ ` +
              `سر خرید بعدی‌ات خودش کم می‌شود.`
      });
    }
  } catch (e) { /* پاداش هیچ‌وقت نباید جلوی تأیید پرداخت را بگیرد */ }

  /* اطلاع به مشتری، اگر به ربات پیام داده باشد */
  const c = await one(env, 'SELECT * FROM bot_chats WHERE phone=? AND role=?', o.phone, 'customer');
  if (c) await botCall(env, c.platform, 'sendMessage', {
    chat_id: c.chat_id,
    text: `✅ پرداخت سفارش <code>${faNum(o.invoice)}</code> تأیید شد.\nسفارشت آمادهٔ ارساله. ممنون از خریدت!`,
    parse_mode: 'HTML'
  });
  return { ok: true };
}

/* پردازش پیام‌های ورودی ربات */
async function handleUpdate(env, pf, u) {
  /* دکمه‌های زیر فاکتور */
  if (u.callback_query) {
    const q = u.callback_query;
    const data = q.data || '';
    const chat = q.message?.chat?.id;
    const [act, oid] = data.split(':');
    let note = '';
    if (act === 'pay') {
      const r = await markPaid(env, oid, `تأیید از ${PLATFORMS[pf].name}`);
      note = r.ok ? '✅ تأیید شد' : r.error;
    } else if (act === 'again') {
      /* سفارش دوباره فقط برای همان گفتگویی که یادآور برایش رفته. */
      const o = await one(env, 'SELECT * FROM orders WHERE id=?', oid);
      const mine = o && await one(env,
        'SELECT 1 AS x FROM bot_chats WHERE platform=? AND chat_id=? AND phone=?', pf, String(chat), o.phone);
      note = mine ? '🛒 سبدت آماده شد' : 'این سفارش برای این گفتگو نیست.';
      if (mine) {
        const its = await all(env, 'SELECT n,q FROM order_items WHERE order_id=?', oid);
        const host = env.PUBLIC_HOST || 'sensacare.ir';
        await botCall(env, pf, 'sendMessage', { chat_id: chat, parse_mode: 'HTML',
          text: `سفارش قبلی‌ات:\n${its.map(i => `• ${stripHtml(i.n)} × ${fa(i.q)}`).join('\n')}\n\n` +
                `برای ثبت دوباره برو به https://${host} و همین‌ها را به سبد اضافه کن.` });
      }
    } else if (act === 'cancel') {
      await run(env, "UPDATE orders SET status='لغو شده' WHERE id=?", oid);
      await refundCredit(env, oid).catch(() => {});
      note = '❌ سفارش لغو شد';
      await notifyAdmins(env, `❌ سفارش <code>${oid}</code> لغو شد.`);
    }
    await botCall(env, pf, 'answerCallbackQuery', { callback_query_id: q.id, text: note });
    if (chat) await botCall(env, pf, 'sendMessage', { chat_id: chat, text: note });
    return;
  }

  const msg = u.message || u.edited_message;
  if (!msg) return;
  const chat = String(msg.chat?.id || '');
  const text = (msg.text || '').trim();

  /* جواب مدیر به مشتری — با ریپلای روی پیام پشتیبانی، یا با /reply */
  const amAdmin = await isAdminChat(env, pf, chat);

  if (amAdmin && msg.reply_to_message && text) {
    const link = await one(env,
      'SELECT * FROM support_relay WHERE platform=? AND admin_chat=? AND message_id=?',
      pf, chat, String(msg.reply_to_message.message_id));
    if (link) {
      const ok = await fromSupport(env, link.cust_platform, link.cust_chat, text);
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: ok ? '✅ جوابت برای مشتری رفت.' : '✗ نتوانستم بفرستم؛ شاید مشتری ربات را بسته باشد.' });
      return;
    }
  }

  if (amAdmin && text.startsWith('/reply')) {
    const mm = text.match(/^\/reply\s+(\S+)\s+([\s\S]+)$/);
    if (!mm) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'این‌طور بنویس:  /reply شمارهٔ‌گفتگو متن جواب' });
      return;
    }
    const target = await one(env,
      'SELECT * FROM support_relay WHERE cust_chat=? ORDER BY created DESC LIMIT 1', mm[1]);
    const ok = await fromSupport(env, target?.cust_platform || pf, mm[1], mm[2]);
    await botCall(env, pf, 'sendMessage', { chat_id: chat,
      text: ok ? '✅ جوابت برای مشتری رفت.' : '✗ نتوانستم بفرستم.' });
    return;
  }

  /* کاربر شماره‌اش را با دکمهٔ «ارسال شماره» فرستاد => ورود به سایت */
  if (msg.contact) {
    /* فقط شمارهٔ خودِ کاربر قبول است. اگر مخاطبِ کس دیگری را بفرستد،
       contact.user_id با فرستنده یکی نیست و باید رد شود. */
    if (String(msg.contact.user_id || '') !== String(msg.from?.id || '')) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'فقط شمارهٔ خودت را می‌شود فرستاد. دکمهٔ «ارسال شمارهٔ من» را بزن.' });
      return;
    }
    const phone = normPhone(msg.contact.phone_number);
    if (!phone) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'شمارهٔ تو ایرانی نیست و فعلاً پشتیبانی نمی‌شود.' });
      return;
    }
    const name = [msg.contact.first_name, msg.contact.last_name].filter(Boolean).join(' ');
    const pend = await one(env,
      `SELECT * FROM bot_logins WHERE platform=? AND chat_id=? AND status='pending'
       ORDER BY created DESC LIMIT 1`, pf, chat);
    if (!pend || Date.now() - pend.created > 10 * 60000) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat, reply_markup: { remove_keyboard: true },
        text: 'درخواست ورودی پیدا نکردم یا وقتش گذشته. دوباره از سایت روی «ورود با تلگرام» بزن.' });
      return;
    }
    await run(env, "UPDATE bot_logins SET phone=?, name=?, status='ready' WHERE nonce=?",
      phone, name, pend.nonce);
    await run(env, `INSERT INTO bot_chats(platform,chat_id,role,phone,created) VALUES(?,?,?,?,?)
      ON CONFLICT(platform,chat_id) DO UPDATE SET phone=excluded.phone`,
      pf, chat, 'customer', phone, Date.now());
    await botCall(env, pf, 'sendMessage', { chat_id: chat, reply_markup: { remove_keyboard: true },
      text: '✅ وارد شدی. برگرد به صفحهٔ سایت.' });
    return;
  }

  /* عکس فیش پرداخت */
  if (msg.photo || msg.document) {
    await notifyAdmins(env, `📎 فیش پرداخت از <code>${chat}</code> رسید. برای دیدنش به ربات سر بزنید.`);
    await botCall(env, pf, 'sendMessage', { chat_id: chat,
      text: 'فیش رسید. بعد از بررسی، تأیید سفارشت را می‌فرستیم.' });
    return;
  }

  /* «خبرم کن وقتی موجود شد» — مشتری از صفحهٔ محصول به ربات می‌آید و
     همین‌جا ثبت می‌شود. هیچ شماره یا ایمیلی در کار نیست. */
  const rw = /^\/start\s+r_(.+)$/.exec(text) || /^r_([A-Za-z0-9-]{8,})$/.exec(text);
  if (rw) {
    const pid = rw[1].trim();
    const pr = await one(env, 'SELECT id,n,stock FROM products WHERE id=? AND active=1', pid);
    if (!pr) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat, text: 'این کالا را پیدا نکردم.' });
      return;
    }
    if ((pr.stock || 0) > 0) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: `خبر خوب — «${stripHtml(pr.n)}» همین الان موجود است. از سایت سفارشش بده.` });
      return;
    }
    await run(env, `INSERT INTO restock_watch(product_id,platform,chat_id,created) VALUES(?,?,?,?)
      ON CONFLICT(product_id,platform,chat_id) DO NOTHING`, pid, pf, chat, Date.now());
    await botCall(env, pf, 'sendMessage', { chat_id: chat,
      text: `باشه. تا «${stripHtml(pr.n)}» موجود شد، همین‌جا خبرت می‌کنم.` });
    return;
  }

  /* کد ورود سایت — یا از لینک «/start کد» می‌آید، یا کاربر خودش
     کد را می‌فرستد. حالت دوم لازم است چون همهٔ پیام‌رسان‌ها لینکِ
     پارامتردار را پشتیبانی نمی‌کنند. */
  let loginCode = text.startsWith('/start ') ? text.slice(7).trim()
                  : (/^[a-z0-9]{10,20}$/i.test(text) ? text : '');
  /* کدهای «sl…» مالِ رباتِ SLTech‌اند و در همین جدول می‌نشینند. اگر
     این‌جا قبولشان کنیم، شمارهٔ کاربر زیرِ سکّوی فروشگاه ثبت می‌شود و
     سایتِ SLTech هیچ‌وقت نمی‌فهمد که کاربر وصل شده. */
  if (loginCode.toLowerCase().startsWith('sl')) loginCode = '';
  if (loginCode) {
    const row = await one(env, 'SELECT * FROM bot_logins WHERE nonce=?', loginCode);
    if (row && Date.now() - row.created <= 10 * 60000) {
      await run(env, 'UPDATE bot_logins SET platform=?, chat_id=? WHERE nonce=?', pf, chat, loginCode);
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'برای ورود به سایت، دکمهٔ پایین را بزن تا شماره‌ات تأیید شود.',
        reply_markup: {
          keyboard: [[{ text: '📱 ارسال شمارهٔ من', request_contact: true }]],
          resize_keyboard: true, one_time_keyboard: true
        } });
      return;
    }
    /* اگر با /start آمده بود ولی کد معتبر نبود، همین‌جا بگو.
       اگر کاربر یک متن تصادفی فرستاده، بگذار مسیرهای بعدی امتحان کنند. */
    if (text.startsWith('/start ')) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'این کد ورود منقضی شده. دوباره از سایت امتحان کن.' });
      return;
    }
  }

  if (text === '/start') {
    await botCall(env, pf, 'sendMessage', { chat_id: chat, parse_mode: 'HTML',
      text: `سلام 👋 من ربات <b>سِنسا</b> هستم.\n\n` +
            `• هر سؤالی داری همین‌جا بنویس — جوابت را می‌دهم و اگر لازم باشد پشتیبان هم جواب می‌دهد\n` +
            `• شمارهٔ فاکتورت را بفرست تا وضعیت سفارش را بگویم\n` +
            `• فیش پرداخت را همین‌جا بفرست\n\n` +
            `شناسهٔ این گفتگو: <code>${chat}</code>` });
    return;
  }

  /* ثبت مدیر:  /admin رمزعبور */
  if (text.startsWith('/admin')) {
    /* بدون این، می‌شد از داخل ربات بی‌نهایت رمز مدیر را امتحان کرد. */
    const rl = await rateLimit(env, `botadmin:${pf}:${chat}`, 5, 900);
    if (!rl.ok) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: 'تلاش زیاد شد. ۱۵ دقیقهٔ دیگر دوباره امتحان کن.' });
      return;
    }
    const pass = text.split(/\s+/)[1] || '';
    const real = await getSetting(env, 'adminPass', env.ADMIN_PASS || '');
    if (pass && pass === real) {
      await run(env, `INSERT INTO bot_chats(platform,chat_id,role,created) VALUES(?,?,?,?)
        ON CONFLICT(platform,chat_id) DO UPDATE SET role='admin'`, pf, chat, 'admin', Date.now());
      await botCall(env, pf, 'sendMessage', { chat_id: chat,
        text: '✅ این گفتگو به‌عنوان مدیر ثبت شد. از این به بعد فاکتورها اینجا می‌آید.' });
    } else {
      await botCall(env, pf, 'sendMessage', { chat_id: chat, text: 'رمز درست نیست.' });
    }
    return;
  }

  /* پیگیری با شمارهٔ فاکتور یا کد سفارش */
  const code = enNum(text).toUpperCase().replace(/\s/g, '');
  if (/^(SNS-)?\d{4,}$/.test(code) || /^S\d{6,}$/.test(code)) {
    const o = await one(env,
      'SELECT * FROM orders WHERE invoice=? OR invoice=? OR id=?',
      code, 'SNS-' + code.replace('SNS-', ''), code);
    if (!o) {
      await botCall(env, pf, 'sendMessage', { chat_id: chat, text: 'با این شماره چیزی پیدا نکردم.' });
      return;
    }
    /* شمارهٔ فاکتور قابل حدس است، پس صرفِ دانستنش نباید شمارهٔ موبایل
       صاحب سفارش را به این گفتگو بچسباند. */
    await botCall(env, pf, 'sendMessage', { chat_id: chat, parse_mode: 'HTML',
      text: `🧾 فاکتور <code>${faNum(o.invoice)}</code>\n` +
            `وضعیت: <b>${o.status}</b>\n` +
            `پرداخت: ${o.paid ? '✅ تأیید شده' : '⏳ در انتظار'}\n` +
            `مبلغ: ${fa(o.total)} تومان` +
            (o.tracking ? `\nکد رهگیری پستی: <code>${o.tracking}</code>` : '') });
    return;
  }

  /* هر پیام دیگری سؤال پشتیبانی است. قبلاً همین‌جا دور ریخته می‌شد. */
  if (!text) {
    await botCall(env, pf, 'sendMessage', { chat_id: chat,
      text: 'سؤالت را بنویس تا جواب بدهم.' });
    return;
  }
  if (amAdmin) {
    await botCall(env, pf, 'sendMessage', { chat_id: chat, parse_mode: 'HTML',
      text: 'این گفتگو مدیر است. پیام مشتری‌ها اینجا می‌آید؛ روی هرکدام ' +
            'ریپلای کنی، جوابت برای همان مشتری می‌رود.' });
    return;
  }

  const me = await one(env, 'SELECT phone FROM bot_chats WHERE platform=? AND chat_id=?', pf, chat);
  const who = { phone: me?.phone || '', name: [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') };
  const seen = await toSupport(env, pf, chat, who, text);

  /* دستیار همان لحظه جواب می‌دهد تا مشتری منتظر نماند؛ پشتیبان هم پیام را
     دارد و اگر لازم بود خودش جواب می‌دهد. */
  const ai = await askAI(env, text).catch(() => null);
  if (ai) {
    await botCall(env, pf, 'sendMessage', { chat_id: chat, parse_mode: 'HTML',
      text: `${esc(ai.answer)}\n\n<i>${seen ? 'این جواب خودکار بود. پیامت برای پشتیبان هم رفت؛ اگر لازم باشد خودشان جواب می‌دهند.'
                                              : 'این جواب خودکار بود.'}</i>` });
  } else {
    await botCall(env, pf, 'sendMessage', { chat_id: chat,
      text: seen ? 'پیامت رسید ✅ پشتیبان همین‌جا جوابت را می‌دهد.'
                 : 'پیامت ثبت شد. به‌زودی جوابت را می‌دهیم.' });
  }
}

/* ---------- هزینهٔ ارسال (سمت سرور، غیرقابل دستکاری) ---------- */
const ZONE = {
  tehran:'ex', karaj:'ex',
  qom:'z1', qazvin:'z1', semnan:'z1', markazi:'z1', zanjan:'z1', isfahan:'z1',
  hamedan:'z1', gilan:'z1', mazandaran:'z1',
  tabriz:'z2', urmia:'z2', ardabil:'z2', kordestan:'z2', kermanshah:'z2', lorestan:'z2',
  khuzestan:'z2', yazd:'z2', fars:'z2', kerman:'z2', golestan:'z2', mashhad:'z2', chaharmahal:'z2',
  ilam:'z3', bushehr:'z3', kohgiluyeh:'z3', hormozgan:'z3', sistan:'z3',
  khorasan_j:'z3', khorasan_sh:'z3'
};

/* دو روش ارسال:
     پست پیشتاز — همهٔ ایران
     ارسال سریع — فقط تهران و کرج
   قیمت اینجا حساب می‌شود نه در مرورگر، تا از بیرون دستکاری نشود. */
async function shipFor(env, city, goods, method) {
  const z = ZONE[city];
  if (!z) return null;
  const isEx = method === 'express' && z === 'ex';
  const cost = isEx ? await getSetting(env, 'shipExpress', 400000)
                    : await getSetting(env, 'shipPost', 250000);
  const free = await getSetting(env, 'freeOver', 0);
  return (free > 0 && goods >= free) ? 0 : cost;
}

/* ---------- منو ---------- */
async function buildMenu(env) {
  const rows = await all(env, 'SELECT * FROM menu ORDER BY pos');
  return rows.filter(r => !r.parent).map(t => ({
    id: t.id, label: t.label, href: t.href, hot: !!t.hot,
    kids: rows.filter(r => r.parent === t.id).map(k => ({ id: k.id, label: k.label, href: k.href }))
  }));
}

/* index.html را می‌گیرد و تگ‌های عنوان/توضیح/اشتراک‌گذاری را با
   اطلاعات همان محصول یا مقاله عوض می‌کند. محتوای صفحه دست نمی‌خورد —
   مرورگر کاربر خودش بقیه را می‌سازد. */
/* خط‌های بیگانه‌ای که نباید در جواب فارسی دستیار بیایند */
const FOREIGN_SRC = '[\\u0400-\\u052F\\u0530-\\u05FF\\u0900-\\u097F\\u0E00-\\u0E7F'
  + '\\u10A0-\\u10FF\\u1100-\\u11FF\\u2E80-\\u9FFF\\uA960-\\uA97F\\uAC00-\\uD7FF\\uF900-\\uFAFF]';
const FOREIGN = new RegExp(FOREIGN_SRC);
const FOREIGN_G = new RegExp(FOREIGN_SRC + '+', 'g');

const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* توضیح کوتاه محصول برای گوگل کافی نبود — بیشترشان یک جملهٔ ده‌کلمه‌ای
   بودند و گوگل توضیح‌های خیلی کوتاه را نادیده می‌گیرد و خودش چیزی
   می‌سازد. این تابع از همان اطلاعاتی که در دیتابیس هست جمله می‌سازد:
   جنس، تعداد، ضخامت، سایز، برند و قول همیشگی بسته‌بندی بی‌نشان. */
const faNum = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
/* کد فاکتور و رهگیری را با رقم فارسی نشان می‌دهیم، پس ممکن است همان
   شکل فارسی هم برگردد. هرجا کدی از کاربر می‌گیریم اول از این رد می‌شود. */
const enNum = s => String(s == null ? '' : s)
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

function productDesc(row) {
  const bits = [];
  if (row.d) bits.push(String(row.d).trim().replace(/\s+/g, ' '));
  const spec = [
    row.count && `${row.count}`,
    row.material && `جنس ${row.material}`,
    row.thickness && `ضخامت ${row.thickness}`,
    row.size && `سایز ${row.size}`
  ].filter(Boolean).join('، ');
  if (spec) bits.push(spec + '.');
  /* نام کالا هم می‌آید — هم کلیدواژهٔ اصلی همان صفحه است، هم اگر دو کالا
     مشخصات یکسان داشته باشند توضیحشان مثل هم نمی‌شود. */
  bits.push(`${row.n}${row.b ? ` از ${row.b}` : ''}، با ارسال به سراسر ایران در بسته‌بندی بی‌نشان.`);
  let out = bits.join(' ');
  if (out.length > 300) out = out.slice(0, 297).replace(/\s\S*$/, '') + '…';
  return out;
}

/* دادهٔ ساختاریافته داخل یک تگ <script> می‌نشیند. اگر اسم محصولی
   «</script>» داشته باشد، JSON.stringify آن را دست‌نخورده می‌گذارد و متن
   از تگ بیرون می‌زند — یعنی هر کدی که آنجا نوشته شده باشد در مرورگر
   بازدیدکننده اجرا می‌شود. این تابع همان چند نویسه را بی‌خطر می‌کند. */
function jsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/* ==================== دادهٔ ساختاریافتهٔ صفحهٔ اصلی ====================
   صفحهٔ اصلیِ sltech.ir تا امروز هیچ‌کدام را نداشت: نه Organization،
   نه WebSite، نه معرفیِ خودِ نرم‌افزار. یعنی گوگل از روی صفحهٔ اصلیِ یک
   محصول نمی‌فهمید این محصول چیست و صاحبش کیست — در حالی که صفحه‌های
   شغلی و خودِ مقاله‌ها داده داشتند. مهم‌ترین صفحه، خالی‌ترین بود.

   سه گره در یک گراف، چون یک چیز نیستند: «SLTech» سازنده است،
   «sltech.ir» سایت است، و «کارتابل ماهانه» نرم‌افزار. با @id به هم
   وصل‌اند تا گوگل سه موجودیتِ بی‌ربط نبیند.

   دو چیز عمداً نیست:

   قیمت. پلن‌ها از تنظیماتِ پنل می‌آیند، موقعِ خاموش بودنِ فروش اصلاً
   دیده نمی‌شوند، و هر کدام بخش‌های انتخابیِ خودش را دارد — یعنی هیچ
   عددِ واحدی نیست که بشود نوشت. قیمتی که با صفحه نخواند، از نبودنش
   بدتر است: گوگل آن را «ناسازگار» علامت می‌زند.

   امتیاز و نظر. نداریم. aggregateRatingِ ساختگی تخلف است. */
function homeLd(base, st) {
  const org = base + '/#org';
  const ct = slContact(st || {});
  const contact = [];
  if (st && st.phone) contact.push({ '@type': 'ContactPoint', contactType: 'customer support',
    telephone: String(st.phone), availableLanguage: 'fa' });
  if (st && st.email) contact.push({ '@type': 'ContactPoint', contactType: 'customer support',
    email: String(st.email), availableLanguage: 'fa' });
  const sameAs = [];
  if (ct.telegram) sameAs.push('https://t.me/' + String(ct.telegram).replace(/^@/, ''));
  if (ct.bale) sameAs.push('https://ble.ir/' + String(ct.bale).replace(/^@/, ''));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      Object.assign({
        '@type': 'Organization', '@id': org, name: 'SLTech', url: base + '/',
        logo: { '@type': 'ImageObject', url: base + '/icon-sl.4.png', width: 512, height: 512 }
      }, contact.length ? { contactPoint: contact } : {}, sameAs.length ? { sameAs } : {}),
      {
        '@type': 'WebSite', '@id': base + '/#site', url: base + '/',
        name: 'کارتابل ماهانه SLTech', inLanguage: 'fa-IR', publisher: { '@id': org }
      },
      {
        '@type': 'WebApplication', '@id': base + '/#app',
        name: 'کارتابل ماهانه SLTech', url: base + '/',
        applicationCategory: 'BusinessApplication',
        /* روی مرورگر کار می‌کند و روی اندروید هم نصب می‌شود */
        operatingSystem: 'Web, Android',
        inLanguage: 'fa-IR',
        description: 'چک‌لیست ماهانهٔ آمادهٔ هر شغل، برنامهٔ روزانه، داشبورد، ' +
          'تقویم شمسی و بخش رمزدارِ شخصی — همه در یک کارتابل.',
        featureList: ['چک‌لیست ماهانه', 'برنامهٔ روزانه', 'داشبورد و نمودار',
          'تقویم شمسی', 'بخش رمزدار شخصی', 'گزارش‌ساز', 'خروجی اکسل', 'کارکرد آفلاین'],
        screenshot: ['dashboard', 'checklist', 'daily'].map(n => base + '/shots/' + n + '.jpg'),
        publisher: { '@id': org }
      }
    ]
  };
}

/* محدودیت تعداد درخواست. بدون این، حدس زدن رمز، پر کردن دیتابیس با
   سفارش قلابی و تمام کردن سهمیهٔ هوش مصنوعی هیچ مانعی ندارد. */
async function rateLimit(env, key, limit, windowSec) {
  if (!env.DB) return { ok: true };
  const now = Math.floor(Date.now() / 1000);
  const k = `${key}`;
  try {
    const row = await one(env, 'SELECT n, reset FROM rate_limits WHERE k=?', k);
    if (!row || row.reset <= now) {
      await run(env, `INSERT INTO rate_limits(k,n,reset) VALUES(?,1,?)
        ON CONFLICT(k) DO UPDATE SET n=1, reset=excluded.reset`, k, now + windowSec);
      return { ok: true, left: limit - 1 };
    }
    if (row.n >= limit) return { ok: false, retry: row.reset - now };
    await run(env, 'UPDATE rate_limits SET n=n+1 WHERE k=?', k);
    return { ok: true, left: limit - row.n - 1 };
  } catch (e) { return { ok: true }; }   /* اگر جدول نبود، جلوی سایت را نگیر */
}

const clientIp = req => req.headers.get('CF-Connecting-IP')
  || req.headers.get('X-Forwarded-For') || 'unknown';

const tooMany = r => new Response(
  JSON.stringify({ error: `درخواست‌ها زیاد شد. ${r.retry || 60} ثانیهٔ دیگر دوباره امتحان کن.` }),
  { status: 429, headers: { 'Content-Type': 'application/json; charset=utf-8',
                            'Retry-After': String(r.retry || 60) } });

/* هدرهای امنیتی. سایت هیچ‌کدام را نداشت:
   - بدون X-Frame-Options می‌شد صفحه را داخل سایت دیگری جا داد و کلیک
     کاربر را دزدید.
   - بدون Referrer-Policy، با کلیک روی هر لینک بیرونی، نشانی صفحهٔ محصول
     — یعنی اینکه کاربر چه چیزی نگاه می‌کرده — به آن سایت می‌رفت. برای
     این فروشگاه بدترینش همین بود.
   - بدون CSP، یک اسکریپت تزریق‌شده می‌توانست به هر جایی وصل شود. */
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'geolocation=(self), camera=(), microphone=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'"
  ].join('; ')
};

/* ---------------- نشانِ نسخهٔ صفحه (ETag) ----------------
   صفحهٔ کارتابل یک فایلِ هشتصدکیلوبایتی است: همهٔ اسکریپت و استایل
   داخلِ خودش. تا حالا با no-store می‌رفت، یعنی هر بار باز کردنِ
   برنامه روی گوشی همان هشتصد کیلوبایت را دوباره می‌گرفت — روی
   اینترنتِ موبایل چند ثانیه مکث، هر بار.

   حالا نشانِ نسخه دارد: مرورگر نسخه‌اش را نگه می‌دارد و دفعهٔ بعد
   فقط می‌پرسد «همان است؟» و اگر بود، سرور ۳۰۴ می‌دهد — چند صد بایت
   به‌جای هشتصد کیلوبایت.

   «private, no-cache» است نه «max-age»: هیچ‌وقت بی‌پرسیدن به‌کار
   نمی‌رود، پس استقرارِ تازه همان لحظه به همه می‌رسد؛ و «private»
   یعنی در هیچ کشِ مشترکی نمی‌نشیند. دادهٔ کارتابل هم اصلاً در این
   فایل نیست — آن از /api می‌آید و همچنان no-store است. */
async function etagOf(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return 'W/"' + [...new Uint8Array(d)].slice(0, 12)
    .map(b => b.toString(16).padStart(2, '0')).join('') + '"';
}

const PAGE_CACHE = 'private, no-cache';

function notModified(req, tag) {
  const inm = req.headers.get('if-none-match') || '';
  if (!inm) return null;
  if (!inm.split(',').some(x => x.trim() === tag)) return null;
  return new Response(null, { status: 304, headers: {
    'ETag': tag, 'Cache-Control': PAGE_CACHE, 'X-Robots-Tag': 'noindex, nofollow' } });
}

/* CSPِ همین صفحه: مثلِ پیش‌فرض، ولی script-src به‌جای unsafe-inline
   هشِ همان چند بلوکِ درون‌خطی را دارد. چرایش در scriptCsp. */
async function pageCsp(html) {
  const line = await scriptCsp(html);
  return { 'Content-Security-Policy': SEC_HEADERS['Content-Security-Policy']
    .split('; ').map(p => p.startsWith('script-src ') ? line : p).join('; ') };
}

function withSecurity(res, extra) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(SEC_HEADERS)) h.set(k, v);
  if (extra) for (const [k, v] of Object.entries(extra)) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

/* ---------- تخفیف پک ----------
   ارسال ۲۵۰ هزار است و میانگین کالا حدود ۱۵۰ هزار؛ یعنی خرید تک‌قلمی
   برای مشتری صرف نمی‌کند. این تخفیف او را به سبد بزرگ‌تر تشویق می‌کند.
   مثل کد تخفیف، همیشه سمت سرور حساب می‌شود. */
async function packOff(env, qty, goods) {
  const min = Number(await getSetting(env, 'packMin', 3)) || 0;
  const pct = Number(await getSetting(env, 'packPct', 10)) || 0;
  if (!min || !pct || qty < min) return 0;
  return Math.max(0, Math.min(goods, Math.round(goods * pct / 100)));
}

/* برچسب منبع از مرورگر می‌آید، پس هرچه باشد بی‌اعتماد است: فقط حروف
   کوچک انگلیسی و رقم و خط تیره، حداکثر ۲۴ نویسه. هر چیز دیگری دور
   ریخته می‌شود تا نه به پایگاه داده چیزی تزریق شود نه پنل با متن
   عجیب پر شود. */
function cleanSource(v) {
  const t = String(v == null ? '' : v).trim().toLowerCase().slice(0, 40)
    .replace(/[^a-z0-9._-]/g, '');
  return t.slice(0, 24) || 'direct';
}

/* ---------- معرفی به دوست ----------

   کد هرکس یک‌بار ساخته می‌شود و تا همیشه همان می‌ماند. حروفِ اشتباه‌انداز
   (O و 0 و I و 1) داخلش نیست، چون این کد را آدم‌ها دست‌به‌دست شفاهی هم
   می‌فرستند. */
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function newRefCode() {
  return [...crypto.getRandomValues(new Uint8Array(6))]
    .map(b => REF_ALPHABET[b % REF_ALPHABET.length]).join('');
}

async function refCodeFor(env, phone) {
  const have = await one(env, 'SELECT code FROM referrals WHERE phone=?', phone);
  if (have) return have.code;
  /* برخورد تقریباً محال است ولی ارزان هم هست که چکش کنیم */
  for (let i = 0; i < 6; i++) {
    const code = newRefCode();
    const taken = await one(env, 'SELECT 1 AS x FROM referrals WHERE code=?', code);
    if (taken) continue;
    try {
      await run(env, 'INSERT INTO referrals(code,phone,created) VALUES(?,?,?)', code, phone, Date.now());
      return code;
    } catch (e) { /* مسابقه با درخواست هم‌زمان؟ دوباره می‌خوانیم */
      const again = await one(env, 'SELECT code FROM referrals WHERE phone=?', phone);
      if (again) return again.code;
    }
  }
  return null;
}

/* کد از مرورگر می‌آید پس بی‌اعتماد است: فقط همان الفبای بالا و دقیقاً
   شش نویسه. */
function cleanRefCode(v) {
  const t = String(v == null ? '' : v).trim().toUpperCase().slice(0, 12)
    .replace(new RegExp(`[^${REF_ALPHABET}]`, 'g'), '');
  return t.length === 6 ? t : '';
}

async function refSettings(env) {
  return {
    on: !!(await getSetting(env, 'refOn', false)),
    friend: Math.max(0, Math.floor(Number(await getSetting(env, 'refFriend', 50000)) || 0)),
    reward: Math.max(0, Math.floor(Number(await getSetting(env, 'refReward', 50000)) || 0)),
  };
}

async function creditOf(env, phone) {
  const r = await one(env, 'SELECT amount FROM referral_credit WHERE phone=?', phone);
  return Math.max(0, Math.floor(Number(r?.amount) || 0));
}

/* معرفی وقتی معتبر است که: قابلیت روشن باشد، کد مال کسِ دیگری باشد، و
   خریدار تازه‌وارد باشد. شرط سوم مهم‌ترین است — بدون آن هرکس می‌توانست
   کد خودش را به خودش بدهد یا مشتری‌های قدیمی را دوباره تخفیف‌دار کند. */
async function refFor(env, rawCode, phone, goods) {
  const cfg = await refSettings(env);
  if (!cfg.on) return null;
  const code = cleanRefCode(rawCode);
  if (!code) return null;
  const row = await one(env, 'SELECT * FROM referrals WHERE code=?', code);
  if (!row || !row.phone || row.phone === phone) return null;
  const had = await one(env, 'SELECT 1 AS x FROM orders WHERE phone=? LIMIT 1', phone);
  if (had) return null;
  return {
    code, referrer: row.phone,
    friendOff: Math.min(cfg.friend, goods),
    reward: cfg.reward,
  };
}

/* پاداشِ معرف فقط وقتی داده می‌شود که پول سفارش دوستش واقعاً رسیده
   باشد، وگرنه می‌شد با سفارش‌های پرداخت‌نشده اعتبار ساخت. */
async function payReferral(env, orderId) {
  const u = await one(env, 'SELECT * FROM referral_uses WHERE order_id=? AND rewarded=0', orderId);
  if (!u || !u.referrer_phone || !(u.reward > 0)) return null;
  await run(env, `INSERT INTO referral_credit(phone,amount) VALUES(?,?)
    ON CONFLICT(phone) DO UPDATE SET amount = amount + excluded.amount`, u.referrer_phone, u.reward);
  await run(env, 'UPDATE referral_uses SET rewarded=1 WHERE order_id=?', orderId);
  return { phone: u.referrer_phone, reward: u.reward };
}

/* سفارشی که لغو شد، اعتباری که پایش خرج شده بود باید برگردد. */
async function refundCredit(env, orderId) {
  const r = await one(env, 'SELECT * FROM credit_use WHERE order_id=? AND refunded=0', orderId);
  if (!r || !(r.amount > 0) || !r.phone) return;
  await run(env, `INSERT INTO referral_credit(phone,amount) VALUES(?,?)
    ON CONFLICT(phone) DO UPDATE SET amount = amount + excluded.amount`, r.phone, r.amount);
  await run(env, 'UPDATE credit_use SET refunded=1 WHERE order_id=?', orderId);
}

/* ---------- کد تخفیف ----------
   مقدار تخفیف همیشه اینجا حساب می‌شود، نه در مرورگر. اگر از سمت مشتری
   می‌آمد، هرکس می‌توانست هر عددی بفرستد. */
async function couponFor(env, code, goods) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return { ok: true, amount: 0, code: '' };
  const row = await one(env, 'SELECT * FROM coupons WHERE code=?', c);
  if (!row || !row.active) return { ok: false, error: 'این کد معتبر نیست.' };
  if (row.expires && Date.now() > row.expires) return { ok: false, error: 'اعتبار این کد تمام شده.' };
  if (row.max_uses && row.used >= row.max_uses) return { ok: false, error: 'ظرفیت این کد پر شده.' };
  if (row.min_total && goods < row.min_total)
    return { ok: false, error: `این کد برای خرید بالای ${fa(row.min_total)} تومان است.` };
  let amount = row.kind === 'amount'
    ? Number(row.value) || 0
    : Math.round(goods * (Number(row.value) || 0) / 100);
  amount = Math.max(0, Math.min(amount, goods));   /* تخفیف از خودِ خرید بیشتر نشود */
  return { ok: true, amount, code: c, kind: row.kind, value: row.value };
}

/* ---------- شمارش بازدید ----------
   فقط یک عدد در روز برای هر صفحه. نه آی‌پی، نه کوکی، نه شناسه — چیزی که
   بشود با آن کسی را دنبال کرد ذخیره نمی‌شود. */
function today() { return new Date().toISOString().slice(0, 10); }
async function countVisit(env, kind, key) {
  if (!env.DB) return;
  try {
    await run(env, `INSERT INTO visits(day,kind,key,n) VALUES(?,?,?,1)
      ON CONFLICT(day,kind,key) DO UPDATE SET n = n + 1`, today(), kind, String(key || '').slice(0, 120));
  } catch (e) { /* آمار هیچ‌وقت نباید جلوی باز شدن صفحه را بگیرد */ }
}

/* اگر بازدیدکننده حالت خلوت را روشن کرده، همین‌جا — پیش از اینکه صفحه از
   سرور بیرون برود — نام کالا از عنوان برداشته می‌شود. تنها راهِ رسیدن به
   صفرِ واقعی همین است: کد داخل صفحه هرچقدر هم زود اجرا شود، باز یک لحظه
   نام واقعی در تب نشسته. موتورهای جست‌وجو این کوکی را ندارند، پس عنوانِ
   درست را می‌گیرند و رتبهٔ سایت دست نمی‌خورد. */
const QUIET_TITLE = 'یادداشت‌ها';

/* پیش‌نمایشی که تلگرام و واتساپ از لینک کالا و دسته می‌سازند. عمداً هیچ
   نامی از کالا ندارد تا فرستادن لینک به کسی چیزی را لو ندهد. */
const SHARE_NEUTRAL = {
  title: 'سِنسا — ارسال محرمانه',
  desc: 'کاندوم، ژل و محصولات بهداشت جنسی اصل. بسته‌بندی بی‌نشان، ارسال به سراسر ایران.',
};
function wantsQuiet(req) {
  return /(?:^|;\s*)sq=1(?:;|$)/.test(req.headers.get('Cookie') || '');
}

/* میانگین امتیاز همهٔ محصولات در یک پرس‌وجو — وگرنه کارت‌ها باید برای هر
   کالا یک درخواست جدا بزنند. فقط نظرهای تأییدشده حساب می‌شوند. */
async function ratingMap(env) {
  try {
    const rows = await all(env,
      `SELECT product_id, COUNT(*) n, ROUND(AVG(rating),1) avg
         FROM reviews WHERE published=1 GROUP BY product_id`);
    return Object.fromEntries(rows.map(r => [r.product_id, { n: r.n, avg: r.avg }]));
  } catch (e) { return {}; }
}

async function injectMeta(env, req, meta) {
  const res = await env.ASSETS.fetch(assetReq(req, '/'));
  let html = await res.text();
  const quiet = wantsQuiet(req);

  const swap = (re, val) => { html = html.replace(re, val); };

  /* دو دسته برچسب داریم و مخاطبشان یکی نیست:

     title و description و canonical و ld+json را موتور جست‌وجو می‌خواند —
     اینها باید دقیق و کامل بمانند، وگرنه رتبهٔ صفحه می‌رود.

     برچسب‌های og: و twitter: را فقط تلگرام و واتساپ و بله می‌خوانند تا
     پیش‌نمایش لینک را بسازند. تا امروز اینها هم نام و عکس کالا را
     می‌گذاشتند، یعنی هرکس لینک یک کالا را در گروهی می‌فرستاد، «تأخیری
     کلاسیک ۱۲ عددی» با عکسش وسط گروه باز می‌شد. برای فروشگاهی که تمام
     حرفش بی‌نشان بودن است این هم خلاف قول است، هم جلوی تنها کانالی را
     می‌گیرد که برای این کالا واقعاً کار می‌کند: فرستادن لینک به یک نفر
     دیگر. گوگل رتبه را از title می‌گیرد نه از og:title، پس خنثی کردن
     اینها هیچ هزینهٔ سئویی ندارد. */
  const share = {
    title: meta.shareTitle || meta.title,
    desc:  meta.shareDesc  != null ? meta.shareDesc : meta.desc,
    image: meta.shareImage || meta.image,
  };

  swap(/<title>[\s\S]*?<\/title>/, `<title>${esc(quiet ? QUIET_TITLE : meta.title)}</title>`);
  swap(/<meta name="description" content="[^"]*">/,
       `<meta name="description" content="${esc(quiet ? '' : meta.desc)}">`);
  swap(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${esc(meta.url)}">`);
  swap(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(share.title)}">`);
  swap(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(share.desc)}">`);
  swap(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(meta.url)}">`);
  swap(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(share.image)}">`);
  swap(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(share.title)}">`);
  swap(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(share.desc)}">`);
  swap(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${esc(share.image)}">`);
  swap(/<meta property="og:type" content="[^"]*">/,
       `<meta property="og:type" content="${meta.ld && meta.ld['@type'] === 'Product' ? 'product' : 'article'}">`);

  /* دادهٔ پرسش‌های پرتکرار مالِ صفحهٔ اول است. این صفحه‌ها همان فایل را
     می‌گیرند، پس اگر برش نداریم گوگل همان پرسش‌ها را زیر هر کالا و هر
     مقاله هم می‌بیند و تکراری حسابش می‌کند. */
  html = html.replace(/(<script type="application\/ld\+json" id="baseLd">)([\s\S]*?)(<\/script>)/,
    (whole, open_, body, close) => {
      try {
        const d = JSON.parse(body);
        d['@graph'] = (d['@graph'] || []).filter(n => n['@type'] !== 'FAQPage');
        return open_ + JSON.stringify(d) + close;
      } catch (e) { return whole; }
    });

  if (meta.ld)
    html = html.replace('</head>',
      `<script type="application/ld+json">${jsonForScript(meta.ld)}</script>\n</head>`);

  /* نسخهٔ خلوت هیچ‌جا ذخیره نمی‌شود، وگرنه ممکن است دست کس دیگری برسد. */
  return withSecurity(new Response(html, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': quiet ? 'private, no-store' : 'public, max-age=300',
    'Vary': 'Cookie'
  } }));
}

const rnd6 = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

/* وقتی کالایی از ناموجود به موجود برگردد، به هرکس که خواسته خبر می‌دهد
   و بعد فهرست را پاک می‌کند تا دوبار پیام نرود. */
async function tellRestock(env, pid) {
  const pr = await one(env, 'SELECT n, stock FROM products WHERE id=?', pid);
  if (!pr || (pr.stock || 0) <= 0) return 0;
  const rows = await all(env, 'SELECT platform, chat_id FROM restock_watch WHERE product_id=?', pid);
  let sent = 0;
  for (const r of rows) {
    const ok = await botCall(env, r.platform, 'sendMessage', { chat_id: r.chat_id,
      text: `«${stripHtml(pr.n)}» دوباره موجود شد. اگر هنوز می‌خواهی، از سایت سفارشش بده.` });
    if (ok?.ok) sent++;
  }
  if (rows.length) await run(env, 'DELETE FROM restock_watch WHERE product_id=?', pid);
  return sent;
}

/* یادآور خرید دوباره. کاندوم و ژل مصرفی‌اند؛ کسی که یک‌بار خریده دوباره
   لازمش می‌شود ولی معمولاً یادش می‌رود. هر شب سفارش‌های تحویل‌شدهٔ حدود
   یک ماه پیش را نگاه می‌کند و یک پیام می‌فرستد — فقط یک‌بار برای هر سفارش،
   و فقط به کسی که خودش قبلاً در ربات وارد شده. */
/* ---------- سلامت ربات ----------
   ورود مشتری و پرداخت هر دو از ربات می‌گذرند، پس اگر وب‌هوک بخورد،
   سفارش‌ها بی‌سروصدا می‌خوابند و ممکن است چند روز طول بکشد تا کسی
   بفهمد. هر شب وضعیت را می‌پرسیم؛ اگر یکی خراب بود، از طریق آن یکی
   خبر می‌دهیم و نتیجه را هم ذخیره می‌کنیم تا در پنل دیده شود. */
async function botHealth(env) {
  const out = {};
  for (const pf of ['telegram', 'bale']) {
    const token = await botToken(env, pf);
    if (!token) continue;
    let st = { ok: false, why: 'جواب نداد' };
    try {
      const r = await botCall(env, pf, 'getWebhookInfo', {});
      const info = r?.result || {};
      if (!r?.ok) st = { ok: false, why: 'ربات جواب نداد (شاید توکن عوض شده)' };
      else if (!info.url) st = { ok: false, why: 'وب‌هوک ثبت نشده — پیام‌ها به سایت نمی‌رسند' };
      else if (info.last_error_message)
        st = { ok: false, why: 'آخرین تحویل خطا داد: ' + String(info.last_error_message).slice(0, 120) };
      else st = { ok: true, why: '', pending: info.pending_update_count || 0 };
    } catch (e) { st = { ok: false, why: 'خطا: ' + e.message }; }
    out[pf] = st;
  }
  await setSetting(env, 'botHealth', { at: Date.now(), pf: out });

  const broken = Object.entries(out).filter(([, v]) => !v.ok);
  if (!broken.length) return 0;
  /* از رباتی خبر می‌دهیم که خودش سالم است — با ربات خراب نمی‌شود. */
  const alive = Object.entries(out).filter(([, v]) => v.ok).map(([k]) => k);
  if (!alive.length) return 0;
  const text = '🔴 <b>ربات مشکل دارد</b>\n\n' +
    broken.map(([k, v]) => `• ${PLATFORMS[k].name}: ${esc(v.why)}`).join('\n') +
    '\n\nتا وقتی درست نشده، ورود و پرداختِ مشتری از آن سمت کار نمی‌کند.';
  let sent = 0;
  for (const pf of alive)
    for (const chat of await adminChats(env, pf)) {
      const r = await botCall(env, pf, 'sendMessage', { chat_id: chat, text, parse_mode: 'HTML' });
      if (r?.ok) sent++;
    }
  return sent;
}

/* هر شب یک نگاه به انبار. چهل کالا را هیچ‌کس دستی نمی‌پاید و تا حالا
   تمام شدن یک کالا را از شکایت مشتری می‌فهمیدید. اگر همه‌چیز روبه‌راه
   بود، پیامی هم نمی‌آید. */
async function stockAlert(env) {
  const low = await getSetting(env, 'lowStock', 5);
  const rows = await all(env,
    'SELECT n, stock FROM products WHERE active=1 AND stock<=? ORDER BY stock, n LIMIT 30', low);
  if (!rows.length) return 0;
  const out = rows.filter(r => (r.stock || 0) <= 0);
  const few = rows.filter(r => (r.stock || 0) > 0);
  const lines = [];
  if (out.length) lines.push(`❌ <b>تمام شده (${faNum(out.length)})</b>\n` +
    out.map(r => `• ${esc(r.n)}`).join('\n'));
  if (few.length) lines.push(`⚠️ <b>کم مانده (${faNum(few.length)})</b>\n` +
    few.map(r => `• ${esc(r.n)} — ${faNum(r.stock)} تا`).join('\n'));
  const res = await notifyAdmins(env, '📦 <b>وضعیت انبار</b>\n\n' + lines.join('\n\n'));
  return res.filter(x => x.ok).length;
}

/* خلاصهٔ روز، تا برای فهمیدن اینکه چه خبر است مجبور نباشید پنل را باز
   کنید. روزی که هیچ اتفاقی نیفتاده، پیامی هم نمی‌رود. */
async function dailyDigest(env) {
  const from = Date.now() - 86400000;
  const g = async (sql, ...a) => { try { return await one(env, sql, ...a) } catch (e) { return null } };
  const ord = await g('SELECT COUNT(*) n, COALESCE(SUM(total),0) rev FROM orders WHERE created>=?', from);
  const unpaid = await g("SELECT COUNT(*) n, COALESCE(SUM(total),0) rev FROM orders WHERE status='در انتظار پرداخت'");
  const rev = await g('SELECT COUNT(*) n FROM reviews WHERE published=0');
  const qs = await g('SELECT COUNT(*) n FROM questions WHERE answered=0');
  const vis = await g("SELECT COALESCE(SUM(n),0) n FROM visits WHERE day=?", today());
  const nothing = !(ord?.n) && !(unpaid?.n) && !(rev?.n) && !(qs?.n);
  if (nothing) return 0;
  const L = [];
  L.push(`🧾 سفارش امروز: <b>${faNum(ord?.n || 0)}</b>` +
         (ord?.rev ? ` — ${fa(ord.rev)} تومان` : ''));
  if (vis?.n) L.push(`👀 بازدید امروز: ${faNum(vis.n)}`);
  if (unpaid?.n) L.push(`⏳ منتظر پرداخت: <b>${faNum(unpaid.n)}</b> فاکتور — ${fa(unpaid.rev)} تومان`);
  if (rev?.n) L.push(`⭐ نظر منتظر تأیید: <b>${faNum(rev.n)}</b>`);
  if (qs?.n) L.push(`❓ پرسش بی‌جواب: <b>${faNum(qs.n)}</b>`);
  const res = await notifyAdmins(env, '🌙 <b>خلاصهٔ امروز</b>\n\n' + L.join('\n'));
  return res.filter(x => x.ok).length;
}

/* سفارشی که ثبت شده ولی فیشی نیامده، پولِ از دست‌رفته است و هیچ‌کس
   یادش نمی‌انداخت. مثل سبد رهاشده، این هم نام کالا را نمی‌گوید. */
async function payNudges(env) {
  const hours = await getSetting(env, 'payNudgeHours', 8);
  if (!hours) return 0;
  const cut = Date.now() - hours * 3600000;
  const rows = await all(env,
    `SELECT o.id, o.phone, o.invoice, o.total FROM orders o
       LEFT JOIN pay_nudged p ON p.order_id = o.id
      WHERE o.status='در انتظار پرداخت' AND o.created < ? AND p.order_id IS NULL
      LIMIT 30`, cut);
  let sent = 0;
  for (const o of rows) {
    const chats = await all(env,
      "SELECT platform, chat_id FROM bot_chats WHERE phone=? AND role='customer'", o.phone);
    for (const c of chats) {
      const r = await botCall(env, c.platform, 'sendMessage', { chat_id: c.chat_id,
        text: `سفارش ${faNum(o.invoice || o.id)} هنوز پرداخت نشده.\n` +
              `مبلغ ${fa(o.total)} تومان. اگر واریز کردی، عکس فیش را همین‌جا بفرست.` });
      if (r?.ok) sent++;
    }
    await run(env, 'INSERT OR REPLACE INTO pay_nudged(order_id,sent) VALUES(?,?)', o.id, Date.now());
  }
  return sent;
}

/* سبد رهاشده. پیام عمداً نام کالا را نمی‌گوید: ممکن است کسی گوشی را دست
   بگیرد و همان قولی که روی جعبه داده‌ایم اینجا هم باید سرِ جایش باشد. */
async function cartNudges(env) {
  const hours = await getSetting(env, 'cartNudgeHours', 6);
  if (!hours) return 0;
  const cut = Date.now() - hours * 3600000;
  const old = Date.now() - 7 * 86400000;
  await run(env, 'DELETE FROM carts WHERE updated < ?', old);
  const rows = await all(env,
    'SELECT phone, items FROM carts WHERE nudged=0 AND updated < ? LIMIT 40', cut);
  const base = env.PUBLIC_HOST ? `https://${env.PUBLIC_HOST}` : '';
  let sent = 0;
  for (const row of rows) {
    let n = 0;
    try { n = (JSON.parse(row.items) || []).reduce((s, i) => s + (Number(i.q) || 0), 0); } catch (e) {}
    if (n > 0) {
      const chats = await all(env,
        "SELECT platform, chat_id FROM bot_chats WHERE phone=? AND role='customer'", row.phone);
      for (const c of chats) {
        const r = await botCall(env, c.platform, 'sendMessage', { chat_id: c.chat_id,
          text: `${faNum(n)} چیز توی سبدت مونده و ثبت نشده.` +
                (base ? `\nاگر هنوز می‌خوایش: ${base}` : '') });
        if (r?.ok) sent++;
      }
    }
    await run(env, 'UPDATE carts SET nudged=1 WHERE phone=?', row.phone);
  }
  return sent;
}

async function reorderReminders(env) {
  const days = await getSetting(env, 'reorderDays', 30);
  if (!days) return 0;
  const from = Date.now() - (days + 7) * 86400000;
  const to = Date.now() - days * 86400000;
  const rows = await all(env,
    `SELECT o.id, o.phone FROM orders o
      LEFT JOIN reorder_sent r ON r.order_id = o.id
      WHERE o.status='تحویل شده' AND o.created BETWEEN ? AND ? AND r.order_id IS NULL
      LIMIT 40`, from, to);
  let sent = 0;
  for (const o of rows) {
    const chats = await all(env,
      "SELECT platform, chat_id FROM bot_chats WHERE phone=? AND role='customer'", o.phone);
    for (const c of chats) {
      const r = await botCall(env, c.platform, 'sendMessage', { chat_id: c.chat_id, parse_mode: 'HTML',
        text: 'حدود یک ماه از سفارشت گذشته. اگر تمام شده، همان‌ها را دوباره برایت بفرستم؟',
        reply_markup: { inline_keyboard: [[{ text: '🛒 همان سفارش قبلی', callback_data: `again:${o.id}` }]] } });
      if (r?.ok) sent++;
    }
    await run(env, 'INSERT OR REPLACE INTO reorder_sent(order_id,sent) VALUES(?,?)', o.id, Date.now());
  }
  return sent;
}

/* ==========================================================
   مسیرها
   ========================================================== */
const worker = {
  /* هر شب یک بار: پشتیبان کامل را در تلگرام و بله می‌فرستد */
  async scheduled(event, env, ctx) {
    /* همان تنظیمِ آدرسِ ربات‌ها که در fetch هم هست. بدونِ این، کرون
       مستقیم سراغِ تلگرام می‌رفت — یعنی دقیقاً پشتیبان‌ها، که کارِ
       اصلیِ کرون‌اند، تنها چیزی می‌شدند که از رله رد نمی‌شوند. */
    if (env.TG_BASE) globalThis.__TGBASE = env.TG_BASE;
    if (env.BALE_BASE) globalThis.__BALEBASE = env.BALE_BASE;

    /* هرکدام جدا قفل می‌شود تا اگر یکی نشد، بقیه سرِ وقت انجام شوند. */
    const day = today();
    const once = (name, fn) => ctx.waitUntil((async () => {
      if (!(await claimOnce(env, `${name}:${day}`))) return;
      await fn(env);
    })().catch(e => console.log(name, e.message)));

    /* پشتیبانِ کارتابل‌ها چهار بار در روز می‌رود، پس قفلش نمی‌تواند فقط
       «امروز» باشد وگرنه نوبت‌های بعدی رد می‌شوند. نوبت خودِ ساعتِ
       گرینویچِ همین اجراست — چهار عددِ متفاوت، چهار قفلِ متفاوت. */
    const slot = String(new Date(event.scheduledTime || Date.now()).getUTCHours()).padStart(2, '0');
    /* کارِ روزانه‌ای که اگر نشد باید دوباره امتحان شود. «once» نوبت را
       پس نمی‌دهد — برای کارهایی که شکستشان هم یک‌بار در روز بس است —
       ولی کاری که پیام برای آدم می‌فرستد نباید به‌خاطرِ یک قطعیِ
       لحظه‌ای تا فردا بیفتد. */
    const retryable = (name, fn) => ctx.waitUntil((async () => {
      const key = `${name}:${day}`;
      if (!(await claimOnce(env, key))) return;
      let r;
      try { r = await fn(env); }
      catch (e) { await releaseOnce(env, key); throw e; }
      if (r && r.ok === false) {
        await releaseOnce(env, key);
        console.log(name, 'failed:', r.error || '');
      }
    })().catch(e => console.log(name, e.message)));

    const twice = (name, fn) => ctx.waitUntil((async () => {
      const key = `${name}:${day}:${slot}`;
      if (!(await claimOnce(env, key))) return;
      /* کاری که خودش خطا را می‌گیرد و {ok:false} برمی‌گرداند هم شکست
         است: نوبتش پس داده می‌شود تا اجرای بعدی دوباره تلاش کند. */
      let r;
      try { r = await fn(env, slot); }
      catch (e) { await releaseOnce(env, key); throw e; }
      if (r && r.ok === false) {
        await releaseOnce(env, key);
        console.log(name, 'failed:', r.error || '');
      }
    })().catch(e => console.log(name, e.message)));

    /* ---- کدام کارها مالِ این نسخه است؟ ----
       تا دیروز یک ورکر بود و همه‌چیز مالِ خودش. حالا دو جا همین کد را
       اجرا می‌کنند: ورکر برای sensacare.ir با دیتابیسِ D1، و سرورِ
       خودمان برای sltech.ir با SQLite.

       اگر هر دو همهٔ کارها را بکنند، ورکر از روی D1ِ یخ‌زده پشتیبانِ
       کارتابل می‌فرستد، و سرور از روی نسخه‌ای از دادهٔ فروشگاه که
       دیگر به‌روز نمی‌شود برای مشتری‌ها یادآوری می‌فرستد. دومی بدتر
       است: پیامِ تکراری و غلط به آدمِ بیرون.

       پس هر کدام کارِ خودش: روی ورکر KARTABL_JOBS=off و روی سرور
       SHOP_JOBS=off. نبودنِ متغیر یعنی روشن، تا جایی که چیزی تنظیم
       نشده رفتار عوض نشود. */
    if (env.KARTABL_JOBS !== 'off')
      twice('kartablBackup', nightlyKartablBackup);

    /* ---- خلاصهٔ صبحگاهیِ کارتابل‌ها ----
       روزی یک بار و صبح: نوبتِ ۰۳ گرینویچ یعنی ۰۶:۳۰ تهران و نوبتِ
       ۰۴ یعنی ۰۷:۳۰. از ۰۳ به بعد امتحان می‌شود تا اگر آن یکی نرسید،
       نوبتِ بعدی جایش را بگیرد — ولی قفلش روزانه است، پس در روز فقط
       یک بار می‌رود.

       مثلِ پشتیبان، شکستش نوبت را پس می‌دهد: اگر ساعتِ هفت تلگرام
       نگرفت، ساعتِ هشت دوباره امتحان می‌شود. بی این، یک قطعیِ پنج
       دقیقه‌ای یعنی خلاصهٔ آن روز اصلاً نرفتن. */
    if (env.KARTABL_JOBS !== 'off' && slot >= '03')
      retryable('kartablDigest', kartablDigest);

    /* و کارهای روزانه، که یکی‌شان برای آدم پیام می‌فرستد.
       کرون حالا ساعتی است، پس اولین نوبتِ روز ۰۰:۳۰ گرینویچ است —
       چهارِ صبحِ تهران. قفلشان روزانه است و همان اولین نوبت مصرفشان
       می‌کرد، یعنی خلاصهٔ روز سرِ صبحِ خواب می‌رسید. از نوبتِ ۰۲ به
       بعد امتحان می‌شوند تا مثل قبل ۰۲:۳۰ گرینویچ (ششِ صبحِ تهران)
       بروند، و نوبت‌های بعد هم اگر آن یکی نرسید جایش را بگیرند. */
    if (env.SHOP_JOBS !== 'off' && slot >= '02') {
      once('backup', runBackup);
      once('reorder', reorderReminders);
      once('cart', cartNudges);
      once('pay', payNudges);
      once('stock', stockAlert);
      once('digest', dailyDigest);
      once('bothealth', botHealth);
    }
    /* ---- ردیف‌های کهنه ----
       هر سه جدول فقط نوشته می‌شدند و هیچ‌وقت هرس نمی‌شدند. سیاههٔ کارها
       از همه بدتر: فقط با «LIMIT 100» خوانده می‌شود، پس هرچه بیش‌تر
       می‌شد کسی نمی‌دید — ولی در دیتابیس می‌ماند و در هر پشتیبان هم
       با خودش می‌رفت. (tarikhchهٔ نسخه‌های کارتابل از اول هرس می‌شد.)

       عددها از روی کاری که هر جدول می‌کند آمده‌اند: خطاها برای
       «الان چه خراب است» هستند و بعدِ یک ماه بی‌معنی‌اند؛ سیاههٔ
       کارها رد پای ادمین است و یک سال نگه داشتنش معقول است.

       نامِ ستونِ زمان در هر جدول یکی نیست: app_errors «last» دارد نه
       «at». بارِ اول برای هر سه «at» نوشتم و آن یکی بی‌صدا رد می‌شد —
       چون خطایش گرفته می‌شود و کسی خبردار نمی‌شد که هرس نشده. */
    const DAY = 86400000;
    for (const [table, col, days] of [['job_runs', 'at', 30],
                                      ['app_errors', 'last', 30],
                                      ['admin_log', 'at', 365]])
      ctx.waitUntil(run(env, 'DELETE FROM ' + table + ' WHERE ' + col + ' < ?',
                        Date.now() - days * DAY).catch(() => {}));
    /* کدهای وصل‌کردنِ خبرها ده دقیقه عمر دارند؛ آن‌هایی که کسی
       مصرفشان نکرده در تنظیمات می‌مانند و جمع می‌شوند. */
    ctx.waitUntil(prunePairCodes(env).catch(() => {}));

    /* سنگ‌قبرهای کهنه. عمداً با تأخیر: سی روز فرصتِ پشیمانی، و بعدش
       هم دادهٔ کارتابلِ حذف‌شده در پشتیبان‌های دیتابیس هست. */
    ctx.waitUntil((async () => {
      const olds = await all(env, "SELECT k, v FROM settings WHERE k LIKE 'tomb:%'").catch(() => []);
      for (const r of (olds || [])) {
        let at = 0; try { at = JSON.parse(r.v).at || 0; } catch (e) { at = 0; }
        if (at && Date.now() - at > 30 * DAY)
          await run(env, 'DELETE FROM settings WHERE k=?', r.k).catch(() => {});
      }
    })().catch(() => {}));
  },

  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    const m = req.method;

    if (m === 'OPTIONS') return json({});

    /* ---------------- HEAD ----------------
       مسیرهای صفحه فقط GET را می‌گرفتند و HEAD از همه‌شان رد می‌شد تا
       به ۴۰۴ برسد. یعنی `HEAD /` چهارصدوچهار می‌داد در حالی که
       `GET /` دویست بود — و هر سرویسِ پایشِ آپ‌تایمی که با HEAD چک
       می‌کند، سایت را «پایین» گزارش می‌داد. بعضی خزنده‌ها و ربات‌های
       پیش‌نمایشِ لینک هم اول HEAD می‌زنند.

       این‌جا، نه در تک‌تکِ مسیرها: اگر شرطِ هر مسیر جداگانه عوض شود،
       مسیرِ بعدی که اضافه شود دوباره جا می‌ماند. HEAD همان GET است،
       فقط بی‌بدنه — پس همین‌جا به GET سپرده می‌شود و بدنهٔ جوابش
       برداشته. درخواستِ تازه GET است، پس این شاخه دوباره صدا نمی‌زند.

       سربرگ‌ها دست‌نخورده می‌مانند: ETag و Content-Type و CSP همان
       چیزی است که GET می‌داد، که اصلاً نکتهٔ HEAD همین است. */
    if (m === 'HEAD') {
      const r = await worker.fetch(
        new Request(req.url, { method: 'GET', headers: req.headers }), env, ctx);
      return new Response(null, { status: r.status, statusText: r.statusText, headers: r.headers });
    }

    if (env.TG_BASE) globalThis.__TGBASE = env.TG_BASE;
    if (env.BALE_BASE) globalThis.__BALEBASE = env.BALE_BASE;

    /* کدام سایت؟ (بالا، کنارِ siteOf، توضیح داده شده) */
    const site = siteOf(env, url.host);

    /* ریشهٔ دامنهٔ پنل صفحهٔ معرفیِ خودش را دارد، نه فروشگاه را. فایل‌های
       ثابت پیش از ورکر سرو می‌شوند، پس «run_worker_first» در wrangler.toml
       این مسیر را به این‌جا می‌رساند. */
    if (site === 'panel' && m === 'GET' && (p === '/' || p === '/index.html')) {
      const res = await env.ASSETS.fetch(assetReq(req, '/_t/home.tpl'));
      if (res.ok) {
        /* دکمهٔ «کارتابل را همین حالا ببینم» تا وقتی کارتابلِ نمایشی
           ساخته نشده باشد نباید دیده شود: آدرسش ۴۰۴ می‌داد و بازدیدکننده
           به‌جای دمو، صفحهٔ خطا می‌دید. */
        const hasDemo = env.DB ? !!(await panelBySlug(env, 'demo').catch(() => null)) : false;
        const raw = await res.text();
        /* نبودنِ دمو با «hidden» حل نمی‌شود: display:inline-flexِ .btn از
           قاعدهٔ پیش‌فرضِ مرورگر قوی‌تر است و دکمه دیده می‌ماند. پس
           وقتی دمو نیست، خودِ نشانه‌ها از صفحه برداشته می‌شوند — هیچ
           قاعدهٔ CSS نمی‌تواند چیزی را که در صفحه نیست برگرداند. */
        let html = hasDemo
          ? raw.split('{{DEMO}}').join('').split('{{/DEMO}}').join('')
          : raw.replace(/\{\{DEMO\}\}[\s\S]*?\{\{\/DEMO\}\}/g, '');
        /* کاشی‌های شغل دستی در قالب نوشته شده بودند: شانزده‌تا، در
           حالی که بیست‌ودو شغل هست — و عنوان هم «شانزده شغل» مانده
           بود. حالا از خودِ داده می‌آیند، پس نمی‌توانند عقب بمانند،
           و هرکدام لینکِ صفحهٔ خودش است. */
        html = html.split('{{JOBTILES}}').join(jobTiles())
                   .split('{{JOBCOUNT}}').join(faNum(jobCount()));
        /* راه‌های تماس از همان تنظیماتی می‌آیند که خودِ صفحه نشانشان
           می‌دهد، پس داده و صفحه همیشه یکی‌اند. */
        const slSt = env.DB ? ((await getSetting(env, 'sltechSite', {}).catch(() => null)) || {}) : {};
        html = html.split('{{LD}}').join(
          '<script type="application/ld+json">' +
          jsonForScript(homeLd(siteBase(env, url, site), slSt)) + '</script>');
        /* نقشِ یکجای آیکن‌ها هم یک پارهٔ معمولی است و باید مثلِ صفحهٔ
           کارتابل و پنل از withParts رد شود — وگرنه <use href="#i-…">ها
           به هیچ‌چیز اشاره می‌کنند و همهٔ نشانه‌های صفحهٔ خانه خالی
           می‌مانند. یک بار همین شد و سی‌وهفت آیکن نیامد. */
        html = await withParts(env, req, html);
        if (html == null) return Response.redirect(new URL(ADMIN_PAGE, req.url).toString(), 302);
        html = await liftAssets(html, 'home');
        return withSecurity(new Response(html, { headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300' } }), await pageCsp(html));
      }
      /* اگر قالب نیامد، دستِ‌کم کاربر را به صفحهٔ ورود برسان */
      return Response.redirect(new URL(ADMIN_PAGE, req.url).toString(), 302);
    }

    /* مسیرهای فروشگاه روی دامنهٔ پنل معنایی ندارند. پیش از این به
       دامنهٔ فروشگاه فرستاده می‌شدند؛ حالا به خانهٔ *همین* سایت
       می‌روند — هیچ آدرسی از sltech.ir نباید کاربر را به دامنهٔ دیگری
       ببرد. ۳۰۲ است نه ۳۰۱: این مسیرها این‌جا «جابه‌جا نشده‌اند»،
       اصلاً وجود ندارند، و ۳۰۱ در مرورگر می‌ماند.
       فقط صفحه‌ها؛ فایل‌های ثابت (نشان، فونت، اسکریپت) مشترک‌اند و
       همین‌جا سرو می‌شوند. */
    if (site === 'panel' && m === 'GET' && /^\/(admin\/?$|p\/|a\/|s\/|c\/)/.test(p))
      return Response.redirect(new URL('/', req.url).toString(), 302);
    /* ---------- صفحه‌های واقعی برای گوگل ----------
       سایت تک‌صفحه‌ای است، پس بدون این، گوگل فقط یک صفحه می‌بیند و
       محصولات و مقالات جای مستقلی در نتایج ندارند. اینجا همان index.html
       را می‌گیریم و عنوان، توضیحات و دادهٔ ساختاریافتهٔ همان مورد را
       داخلش می‌گذاریم. مرورگر کاربر بعداً خودش صفحه را کامل می‌کند. */
    const seoRoute = /^\/(p|a|s|c)\/([^/]+)\/?$/.exec(p);
    if (seoRoute && m === 'GET' && env.DB) {
      const [, kind, rawKey] = seoRoute;
      const key = decodeURIComponent(rawKey);
      /* همیشه دامنهٔ اصلی، حتی وقتی بازدیدکننده با www آمده باشد. وگرنه
         گوگل هر صفحه را دو بار می‌بیند: یکی روی sensacare.ir و یکی روی
         www — و اعتبار صفحه بین دوتا نصف می‌شود. */
      const base = env.PUBLIC_HOST ? `https://${env.PUBLIC_HOST}` : `${url.protocol}//${url.host}`;
      let meta = null;

      try {
        if (kind === 'p') {
          const row = await one(env, 'SELECT * FROM products WHERE id=? AND active=1', key);
          if (row) {
            const [withImg] = await withImages(env, [row]);
            const img = withImg.img
              ? (/^https?:/.test(withImg.img) ? withImg.img : base + withImg.img)
              : base + '/og.png';
            meta = {
              title: `${row.n} | سِنسا`,
              desc: productDesc(row),
              url: `${base}/p/${encodeURIComponent(row.id)}`,
              image: img,
              /* عنوان و عکس واقعی بالا می‌مانند چون گوگل همان‌ها را
                 می‌خواند؛ پیش‌نمایشِ پیام‌رسان‌ها خنثی می‌شود. */
              shareTitle: SHARE_NEUTRAL.title,
              shareDesc: SHARE_NEUTRAL.desc,
              shareImage: base + '/og.png',
              ld: {
                '@context': 'https://schema.org', '@type': 'Product',
                name: row.n, description: row.d || undefined, sku: row.id,
                image: img, brand: { '@type': 'Brand', name: row.b || 'سِنسا' },
                offers: {
                  '@type': 'Offer', price: String(row.pr), priceCurrency: 'IRR',
                  availability: row.stock > 0
                    ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                  url: `${base}/p/${encodeURIComponent(row.id)}`,
                  seller: { '@type': 'Organization', name: 'سِنسا' }
                }
              }
            };
            /* امتیاز فقط وقتی به گوگل گفته می‌شود که واقعاً نظر تأییدشده
               وجود داشته باشد. ستارهٔ ساختگی هم خلاف قانون گوگل است هم
               اعتماد را خراب می‌کند. */
            const rv = (await ratingMap(env))[row.id];
            if (rv && rv.n > 0) meta.ld.aggregateRating = {
              '@type': 'AggregateRating',
              ratingValue: String(rv.avg), reviewCount: String(rv.n),
              bestRating: '5', worstRating: '1'
            };
          }
        } else if (kind === 'a') {
          const row = await one(env, 'SELECT * FROM articles WHERE slug=? AND published=1', key);
          if (row) meta = {
            title: `${row.title} | مجلهٔ سِنسا`,
            desc: (row.excerpt || row.title).slice(0, 300),
            url: `${base}/a/${encodeURIComponent(row.slug)}`,
            image: row.cover || base + '/og.png',
            ld: {
              '@context': 'https://schema.org', '@type': 'Article',
              headline: row.title, description: row.excerpt || undefined,
              datePublished: row.created ? new Date(row.created).toISOString() : undefined,
              mainEntityOfPage: `${base}/a/${encodeURIComponent(row.slug)}`,
              publisher: { '@type': 'Organization', name: 'سِنسا' }
            }
          };
        } else if (kind === 'c') {
          /* بیشترِ جست‌وجوهای خرید در گوگل دسته‌ای است («خرید کاندوم
             تأخیری»)، ولی دسته‌ها تا حالا آدرس خودشان را نداشتند و همه
             زیر یک صفحه با لنگر بودند — یعنی گوگل چیزی برای رتبه دادن
             نداشت. */
          const row = await one(env, 'SELECT * FROM categories WHERE id=?', key);
          if (row) {
            const list = await all(env,
              `SELECT id, n FROM products WHERE c=? AND active=1 ORDER BY pos LIMIT 30`, key);
            const names = list.slice(0, 6).map(x => x.n).join('، ');
            meta = {
              title: `خرید ${row.name}${row.sub ? ` — ${row.sub}` : ''} | سِنسا`,
              desc: `${row.name} اصل با ارسال محرمانه و بسته‌بندی بی‌نشان. ` +
                    (names ? `از جمله ${names}. ` : '') +
                    `${list.length ? `${faNum(list.length)} کالا` : ''} با تاریخ انقضای معتبر و کد رهگیری.`,
              url: `${base}/c/${encodeURIComponent(row.id)}`,
              image: base + '/og.png',
              shareTitle: SHARE_NEUTRAL.title,
              shareDesc: SHARE_NEUTRAL.desc,
              ld: {
                '@context': 'https://schema.org', '@type': 'CollectionPage',
                name: row.name, description: row.sub || undefined,
                url: `${base}/c/${encodeURIComponent(row.id)}`,
                mainEntity: {
                  '@type': 'ItemList',
                  numberOfItems: list.length,
                  itemListElement: list.map((x, i) => ({
                    '@type': 'ListItem', position: i + 1, name: x.n,
                    url: `${base}/p/${encodeURIComponent(x.id)}`
                  }))
                }
              }
            };
          }
        } else {
          const row = await one(env, 'SELECT * FROM pages WHERE slug=?', key);
          if (row) meta = {
            title: `${row.title} | سِنسا`,
            desc: String(row.body || row.title).replace(/[#*>\n]/g, ' ').trim().slice(0, 200),
            url: `${base}/s/${encodeURIComponent(row.slug)}`,
            image: base + '/og.png'
          };
        }
      } catch (e) { /* اگر دیتابیس جواب نداد، صفحهٔ عادی را بده */ }

      if (!meta) return Response.redirect(base + '/', 302);
      ctx.waitUntil(countVisit(env,
        kind === 'p' ? 'product' : kind === 'a' ? 'article' : kind === 'c' ? 'category' : 'page', key));
      return injectMeta(env, req, meta);
    }

    /* تا حالا سایت robots.txt خودش را نداشت و آنچه سرو می‌شد نسخهٔ آمادهٔ
       کلادفلر بود. آن نسخه نقشهٔ سایت را به گوگل معرفی نمی‌کند، یعنی
       گوگل باید همهٔ صفحه‌ها را خودش پیدا می‌کرد. */
    /* ---------------- نبضِ سرویس ----------------
       اگر سرویس بیفتد، از بیرون کسی خبردار نمی‌شود تا وقتی یک کاربر
       زنگ بزند. این آدرس همان چیزی است که نگهبانِ سرور (ops.sh) هر
       چند دقیقه می‌پرسد: اگر جواب ۲۰۰ بود یعنی هم سرویس بالاست و هم
       دیتابیس باز می‌شود.

       عمداً هیچ چیزِ به‌دردِ کسی در آن نیست — نه نسخه، نه نامِ
       کارتابل‌ها، نه شمارِ کاربر. فقط «آره». */
    if (p === '/healthz') {
      let db = false;
      try { db = !!(await env.DB.prepare('SELECT 1 AS a').first()); } catch (e) { db = false; }
      return json({ ok: db, db: db }, db ? 200 : 503);
    }

    /* پنل مدیریت دیگر دکمه‌ای در صفحه ندارد؛ فقط با زدن همین آدرس
       باز می‌شود. همان index.html داده می‌شود و خودِ صفحه پنل را
       بالا می‌آورد. */
    if (/^\/admin\/?$/.test(p)) {
      const res = await env.ASSETS.fetch(assetReq(req, '/'));
      return withSecurity(new Response(await res.text(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8',
                   'X-Robots-Tag': 'noindex, nofollow',
                   'Cache-Control': 'no-store' } }));
    }

    /* کارتابل ماهانهٔ مدیر IT روی /siamak — صفحه‌ای جدا از فروشگاه، با قفل
       ورود خودش. اینجا کدی لازم ندارد: فایل‌های public پیش از رسیدن به این
       کد از لبهٔ کلادفلر سرو می‌شوند، پس /siamak خودش به /siamak/ می‌رود و
       public/siamak/index.html را می‌دهد. (مسیری مثل /admin کد می‌خواهد چون
       فایلی به آن اسم وجود ندارد و باید index.html فروشگاه را برگرداند.)
       هدر noindex آن در public/_headers است و خط Disallow پایین‌تر در
       robots.txt. دادهٔ کارتابل هیچ‌وقت به سرور نمی‌رسد. */

    /* تأیید مالکیت در سرچ کنسول گوگل.
       صفحهٔ اول مستقیم از لبهٔ کلادفلر سرو می‌شود و به این کد نمی‌رسد، پس
       روش «تگ متا» از اینجا شدنی نیست. روش «فایل HTML» شدنی است: کد را در
       پنل می‌گذارید و همین‌جا فایلش ساخته می‌شود — بدون استقرار تازه. */
    if (/^\/google[A-Za-z0-9_-]+\.html$/.test(p)) {
      /* هرچه در پنل گذاشته شده باشد را می‌فهمیم: نام فایل، بدون پسوند،
         با یا بدون google، حتی کل نشانی که از مرورگر کپی شده باشد. */
      const raw = String(await getSetting(env, 'gscToken', '')).trim();
      const tok = ((raw.match(/google([A-Za-z0-9_-]+)/) || [, ''])[1] ||
                   (/^[A-Za-z0-9_-]+$/.test(raw) ? raw : ''));
      if (tok && p === `/google${tok}.html`)
        return new Response(`google-site-verification: google${tok}.html`,
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return new Response('not found', { status: 404 });
    }

    if (p === '/robots.txt') {
      /* دامنهٔ خودِ همین سایت — هر کدام sitemap خودش را می‌دهد. یک
         robots مشترک یعنی sltech.ir نقشهٔ فروشگاه را تبلیغ می‌کرد.

         کارتابل‌ها این‌جا نام برده نمی‌شوند: صفحه‌شان خودش سرصفحهٔ
         «noindex, nofollow» دارد، و فهرست کردنشان در یک فایلِ عمومی
         هم ناقص می‌شد (هر کارتابلِ تازه‌ای از قلم می‌افتاد) و هم
         نامشان را به هر کسی می‌گفت. */
      const base = siteBase(env, url, site);
      const rules = site === 'panel'
        ? 'Disallow: /api/\nDisallow: /login\nDisallow: /admin.planer\n'
        : 'Disallow: /api/\nDisallow: /admin\n';
      return new Response(
        `User-agent: *\nAllow: /\n${rules}\n` +
        `Sitemap: ${base}/sitemap.xml\n`,
        { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'max-age=3600' } });
    }

    /* ---------------- فیدِ مقاله‌ها ----------------
       بخشِ مقاله‌ها راهِ دنبال کردن نداشت: کسی که یک نوشته را می‌پسندید
       هیچ راهی نداشت جز اینکه هر چند وقت خودش سر بزند. فید همان راه
       است، و برای موتورها هم یک مسیرِ کشفِ دیگر کنارِ نقشهٔ سایت.

       پیش از سرو شدنِ فایل‌های ثابت می‌آید، وگرنه «.xml» از این شاخه
       رد می‌شود و ۴۰۴ می‌گیرد. */
    if (p === '/maghale/feed.xml' && site !== 'shop' && env.DB) {
      const base = siteBase(env, url, site);
      const x = t => String(t == null ? '' : t)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const rows = await all(env,
        `SELECT slug, title, excerpt, created, updated FROM sl_articles
          WHERE published=1 ORDER BY created DESC LIMIT 30`).catch(() => []);
      const rfc = t => new Date(Number(t) || Date.now()).toUTCString();
      const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>' +
        `<title>مقاله‌های کارتابل ماهانه SLTech</title>` +
        `<link>${x(base)}/maghale/</link>` +
        `<description>نوشته‌هایی دربارهٔ برنامهٔ ماهانه، چک‌لیستِ کار و نظم دادن به کارهای تکرارشونده.</description>` +
        `<language>fa-ir</language>` +
        `<atom:link href="${x(base)}/maghale/feed.xml" rel="self" type="application/rss+xml"/>` +
        (rows.length ? `<lastBuildDate>${rfc(Math.max(...rows.map(r => r.updated || r.created)))}</lastBuildDate>` : '') +
        rows.map(r => '<item>' +
          `<title>${x(r.title)}</title>` +
          `<link>${x(base)}/maghale/${x(r.slug)}/</link>` +
          `<guid isPermaLink="true">${x(base)}/maghale/${x(r.slug)}/</guid>` +
          `<pubDate>${rfc(r.created)}</pubDate>` +
          (r.excerpt ? `<description>${x(r.excerpt)}</description>` : '') +
          '</item>').join('') +
        '</channel></rss>';
      const tag = await etagOf(body);
      const same = notModified(req, tag);
      if (same) return withSecurity(same);
      return withSecurity(new Response(body, { headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=900', 'ETag': tag } }));
    }

    if (p === '/sitemap.xml') {
      /* دامنهٔ خودِ همین سایت، نه همیشه فروشگاه: نقشهٔ sltech.ir پیش
         از این آدرس‌های sensacare.ir را فهرست می‌کرد — یعنی یک دامنه
         صفحه‌های دامنهٔ دیگر را به گوگل معرفی می‌کرد. */
      const base = siteBase(env, url, site);
      const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const day = t => new Date(t || Date.now()).toISOString().slice(0, 10);
      const enc0 = t => encodeURIComponent(String(t));
      const urls = [`<url><loc>${base}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`];
      /* دامنهٔ پنل: خودِ صفحهٔ معرفی و صفحهٔ هر شغل. کارتابل‌ها و
         صفحهٔ ورود noindex‌اند و جایی در نقشه ندارند. */
      if (site === 'panel' || site === 'both') {
        urls.push(`<url><loc>${base}/maghale/</loc><changefreq>weekly</changefreq>` +
                  `<priority>0.6</priority></url>`);
        for (const a of await all(env,
          'SELECT slug, updated FROM sl_articles WHERE published=1').catch(() => []))
          urls.push(`<url><loc>${base}/maghale/${enc0(a.slug)}/</loc>` +
                    `<lastmod>${day(a.updated)}</lastmod><priority>0.7</priority></url>`);
      }
      if (site === 'panel' || site === 'both')
        for (const j of jobList())
          urls.push(`<url><loc>${base}/kar/${j.id}/</loc><changefreq>monthly</changefreq>` +
                    `<priority>0.8</priority></url>`);
      if (site !== 'panel') try {
        const enc = t => encodeURIComponent(String(t));
        for (const pr of await all(env, 'SELECT id FROM products WHERE active=1'))
          urls.push(`<url><loc>${base}/p/${enc(pr.id)}</loc><changefreq>weekly</changefreq>` +
                    `<priority>0.8</priority></url>`);
        for (const c of await all(env, 'SELECT id FROM categories ORDER BY pos'))
          urls.push(`<url><loc>${base}/c/${enc(c.id)}</loc><changefreq>weekly</changefreq>` +
                    `<priority>0.9</priority></url>`);
        for (const a of await all(env, 'SELECT slug,created FROM articles WHERE published=1'))
          urls.push(`<url><loc>${base}/a/${enc(a.slug)}</loc><lastmod>${day(a.created)}</lastmod>` +
                    `<changefreq>monthly</changefreq><priority>0.7</priority></url>`);
        for (const g of await all(env, 'SELECT slug,updated FROM pages'))
          urls.push(`<url><loc>${base}/s/${enc(g.slug)}</loc><lastmod>${day(g.updated)}</lastmod>` +
                    `<changefreq>yearly</changefreq><priority>0.3</priority></url>`);
      } catch (e) { /* دیتابیس نبود؟ دست‌کم صفحهٔ اصلی را بده */ }
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`,
        { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'max-age=3600' } });
    }

    /* ---------------- صفحهٔ پنل ادمین ----------------
       با و بی اسلشِ آخر، هر دو. آدرسش نقطه دارد تا با هیچ کارتابلی
       اشتباه نشود و هیچ‌وقت هم در فهرستِ گوگل نمی‌رود. */
    /* نشانیِ قبلیِ همین صفحه — روی دامنهٔ پنل به «/login» می‌رود.
       روی دامنهٔ فروشگاه هیچ‌کاری نمی‌کند: ورودِ پنل آن‌جا وجود ندارد و
       نباید کسی را به دامنهٔ دیگر ببرد. */
    if ((p === ADMIN_PAGE_OLD || p === ADMIN_PAGE_OLD + '/') && req.method === 'GET'
        && site !== 'shop') {
      const next = new URL(req.url);
      next.pathname = ADMIN_PAGE;
      return Response.redirect(next.toString(), 301);
    }

    /* ورودِ پنل فقط روی دامنهٔ پنل. پیش از این روی دامنهٔ فروشگاه ۳۰۱
       می‌خورد به sltech.ir — یک پرشِ بین دو سایت که نباید باشد. */
    if ((p === ADMIN_PAGE || p === ADMIN_PAGE + '/') && req.method === 'GET'
        && site !== 'shop') {
      const res = await env.ASSETS.fetch(assetReq(req, '/_t/admin.tpl'));
      /* پنلِ مدیریت هم از همان پاره‌قالب‌ها استفاده می‌کند — فعلاً فقط
         ارقامِ فارسی — پس مثلِ صفحهٔ کارتابل از withParts رد می‌شود. */
      /* همان سبک‌سازیِ صفحهٔ کارتابل: پنل ادمین ۲۸۸ کیلوبایت بود و
         همه‌اش هر بار از نو می‌آمد. */
      const adminHtml = res.ok
        ? await liftAssets(await withParts(env, req, await res.text()), 'admin')
        : null;
      if (adminHtml) {
        const tag = await etagOf(adminHtml);
        const same = notModified(req, tag);
        if (same) return withSecurity(same, await pageCsp(adminHtml));
        return withSecurity(new Response(adminHtml, { headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': PAGE_CACHE,
          'ETag': tag,
          'X-Robots-Tag': 'noindex, nofollow' } }), await pageCsp(adminHtml));
      }
    }

    /* ---------------- مانیفستِ برنامهٔ اندروید ----------------
       /siamak/app.webmanifest — چون پسوند دارد، از شاخهٔ صفحهٔ کارتابل
       (که فقط آدرسِ بی‌پسوند را می‌گیرد) رد می‌شود و باید پیش از
       فایل‌های ثابت بیاید، وگرنه ۴۰۴ می‌گیرد. */
    /* ---------------- CSSِ بیرون‌کشیده ----------------
       نامِ فایل از روی محتوایش ساخته شده، پس اگر محتوا عوض شود نام هم
       عوض می‌شود و مرورگر خودش نسخهٔ تازه را می‌گیرد. به همین دلیل
       «immutable» و یک‌ساله است: هیچ‌وقت لازم نیست دوباره بپرسد.

       اگر سرور تازه بالا آمده و هنوز هیچ کارتابلی باز نشده، نقشه خالی
       است؛ یک بار صفحه را می‌سازیم تا پر شود. بی این، رفرشِ کسی که
       صفحه‌اش از قبل باز بوده، CSS نمی‌گرفت. */
    if ((m === 'GET' || m === 'HEAD') && /^\/_a\/[A-Za-z0-9._-]+\.(css|js)$/.test(p)) {
      const name = p.slice(4);
      const store = name.endsWith('.css') ? CSS_BLOBS : JS_BLOBS;
      let body = store.get(name);
      if (body === undefined && env.DB) {
        for (const pn of await allPanels(env).catch(() => [])) {
          await renderPanelPage(env, req, pn).catch(() => null);
          body = store.get(name);
          if (body !== undefined) break;
        }
      }
      if (body === undefined) return new Response('نیست', { status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      const tag = await etagOf(body);
      const same = notModified(req, tag);
      if (same) return withSecurity(same);
      return withSecurity(new Response(body, { headers: {
        'Content-Type': (name.endsWith('.css') ? 'text/css' : 'text/javascript') + '; charset=utf-8',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'ETag': tag } }));
    }

    /* ---------- /favicon.ico ----------
       صفحه‌ها نشانهٔ خودشان را با <link rel="icon"> می‌دهند، ولی
       مرورگرها، خزنده‌ها و بعضی خواننده‌های RSS این مسیر را جدا و
       بی‌توجه به HTML صدا می‌زنند — و تا امروز ۴۰۴ می‌گرفتند. یک
       تغییرِ مسیر به نشانهٔ واقعی، به‌جای یک فایلِ تکراریِ دیگر در
       مخزن.

       فقط برای دامنهٔ sltech: فروشگاه نشانهٔ فایلی ندارد و نشانی به
       فایلی که نیست، از ۴۰۴ هم بدتر است. */
    if (req.method === 'GET' && p === '/favicon.ico' && site !== 'shop')
      return withSecurity(new Response(null, { status: 301, headers: {
        Location: '/favicon-sl.4.png',
        'Cache-Control': 'public, max-age=86400' } }));

    /* مانیفستِ خودِ برنامه، بی‌بند به هیچ کارتابلی — پوستهٔ اندروید از
       همین ساخته می‌شود. چرایش در siteManifest توضیح داده شده. */
    if (req.method === 'GET' && p === '/app.webmanifest' && site !== 'shop')
      return withSecurity(new Response(JSON.stringify(siteManifest()), {
        headers: { 'Content-Type': 'application/manifest+json; charset=utf-8',
                   'Cache-Control': 'public, max-age=3600' } }));

    if (req.method === 'GET' && /^\/[A-Za-z0-9_-]+\/app\.webmanifest$/.test(p) && env.DB) {
      const panel = await panelBySlug(env, p.split('/')[1]).catch(() => null);
      if (panel && !panel.disabled)
        return withSecurity(new Response(JSON.stringify(appManifest(panel)), {
          headers: { 'Content-Type': 'application/manifest+json; charset=utf-8',
                     'Cache-Control': 'no-cache',
                     'X-Robots-Tag': 'noindex, nofollow' } }));
    }

    /* ---------------- مقاله‌های دامنهٔ پنل ----------------
       فهرست و خودِ مقاله. «/a/» مالِ فروشگاه است و روی این دامنه به
       خانه می‌رود، پس نشانیِ جدا لازم بود. */
    if (m === 'GET' && site !== 'shop' && /^\/maghale(\/[a-z0-9-]*)?\/?$/.test(p) && env.DB) {
      const base = siteBase(env, url, site);
      const mA = /^\/maghale\/([a-z0-9-]+)\/?$/.exec(p);
      if (mA) {
        if (!p.endsWith('/')) return Response.redirect(new URL(p + '/', req.url).toString(), 301);
        const row = await one(env,
          `SELECT *, length(body) AS size FROM sl_articles
            WHERE slug=? AND published=1`, mA[1]).catch(() => null);
        if (!row) return withSecurity(new Response(panelNotFoundPage(), { status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8',
                     'X-Robots-Tag': 'noindex, nofollow' } }));
        /* چند نوشتهٔ دیگر، تا صفحه به دیوار ختم نشود */
        const others = await all(env,
          `SELECT slug, title, excerpt, created, length(body) AS size FROM sl_articles
            WHERE published=1 AND slug<>? ORDER BY created DESC LIMIT 2`,
          mA[1]).catch(() => []);
        const html = slArticlePage(row, base, others);
        const tag = await etagOf(html);
        const same = notModified(req, tag);
        if (same) return withSecurity(same, await pageCsp(html));
        return withSecurity(new Response(html, { headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=600', 'ETag': tag } }), await pageCsp(html));
      }
      if (p !== '/maghale/') return Response.redirect(new URL('/maghale/', req.url).toString(), 301);
      const rows = await all(env,
        `SELECT slug, title, excerpt, created, length(body) AS size FROM sl_articles
          WHERE published=1 ORDER BY created DESC LIMIT 60`).catch(() => []);
      const html = slListPage(rows, base);
      const tag = await etagOf(html);
      const same = notModified(req, tag);
      if (same) return withSecurity(same, await pageCsp(html));
      return withSecurity(new Response(html, { headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300', 'ETag': tag } }), await pageCsp(html));
    }

    /* ---------------- صفحهٔ شغل ----------------
       چک‌لیستِ هر شغل از قبل در kartabl-jobs.js بود ولی هیچ صفحه‌ای
       نداشت، پس گوگل از کلِ این دامنه فقط یک صفحه می‌دید. حالا هر
       شغل صفحهٔ خودش را دارد، ساخته‌شده از همان داده. */
    const jobRoute = /^\/kar\/([a-z]+)\/?$/.exec(p);
    if (jobRoute && m === 'GET' && site !== 'shop') {
      const id = jobRoute[1];
      if (!hasJobPage(id)) return withSecurity(new Response(panelNotFoundPage(), {
        status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8',
                                'X-Robots-Tag': 'noindex, nofollow' } }));
      /* بی اسلشِ آخر، همان صفحه با دو نشانی در فهرستِ گوگل می‌نشیند */
      if (!p.endsWith('/')) return Response.redirect(new URL(p + '/', req.url).toString(), 301);
      /* سه مقالهٔ تازه، تا صفحهٔ شغلی بن‌بست نباشد */
      const reads = env.DB ? await all(env,
        `SELECT slug, title, excerpt FROM sl_articles
          WHERE published=1 ORDER BY created DESC LIMIT 3`).catch(() => []) : [];
      const html = jobPage(id, siteBase(env, url, site), reads);
      const tag = await etagOf(html);
      const same = notModified(req, tag);
      if (same) return withSecurity(same);
      return withSecurity(new Response(html, { headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=900',
        'ETag': tag } }));
    }

    /* ---------------- صفحهٔ کارتابل ----------------
       آدرسِ هر کارتابل از فهرستِ دیتابیس می‌آید و صفحه‌اش همان‌جا از قالب
       ساخته می‌شود. این باید پیش از سرو کردنِ فایل‌های ثابت بیاید، وگرنه
       آدرسِ ناموجود به صفحهٔ فروشگاه می‌افتد. */
    if (!p.startsWith('/api/') && req.method === 'GET' && !/\.[a-z0-9]{2,5}$/i.test(p)) {
      const slug = p.replace(/^\/+|\/+$/g, '');
      if (slug && !slug.includes('/') && env.DB) {
        const panel = await panelBySlug(env, slug).catch(() => null);
        /* فقط روی دامنهٔ پنل. تا پیش از این، همین نشانی روی دامنهٔ
           فروشگاه با ۳۰۱ به sltech.ir می‌رفت؛ حالا نمی‌رود — این دو
           سایت از هیچ مسیری به هم وصل نمی‌شوند. روی فروشگاه این آدرس
           مثل هر نشانیِ ناموجودِ دیگرِ فروشگاه رفتار می‌کند. */
        if (panel && site !== 'shop') {
          /* بدون اسلشِ آخر، آدرس‌های نسبی داخل صفحه یک پله بالاتر می‌افتند */
          if (!p.endsWith('/')) return Response.redirect(new URL(p + '/', req.url).toString(), 301);
          /* غیرفعال: داده سرِ جایش است، ولی در باز نمی‌شود. یک صفحهٔ
             روشن بهتر از ۴۰۴ است، وگرنه صاحبش خیال می‌کند کارتابلش
             پاک شده. */
          if (panel.disabled) return withSecurity(new Response(disabledPanelPage(panel), {
            status: 403,
            headers: { 'Content-Type': 'text/html; charset=utf-8',
                       'Cache-Control': 'no-store',
                       'X-Robots-Tag': 'noindex, nofollow' } }));
          const html = await renderPanelPage(env, req, panel);
          if (html) {
            /* کارتابلِ نمایشی: نشست را همین‌جا می‌دهیم، نه با یک ورودِ
               جداگانه از داخلِ صفحه. آن راه یعنی صفحه یک بار بی‌نشست
               بالا می‌آمد، وارد می‌شد و خودش را دوباره باز می‌کرد —
               دو بار بارگذاری و یک پرشِ دیدنی، برای کسی که فقط آمده
               ببیند. این‌طور در همان درخواستِ اول باز است. */
            let demoCookie = null;
            if (isDemo(panel) && !(await readSession(env, panel, req)))
              demoCookie = cookieHeader(panel, await makeSession(env, panel, 1, req), 1);

            const tag = await etagOf(html);
            const same = demoCookie ? null : notModified(req, tag);
            if (same) return withSecurity(same, await pageCsp(html));
            const h = {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': PAGE_CACHE,
              'ETag': tag,
              'X-Robots-Tag': 'noindex, nofollow' };
            if (demoCookie) h['Set-Cookie'] = demoCookie;
            return withSecurity(new Response(html, { headers: h }), await pageCsp(html));
          }
        }
      }
    }

    /* ---------- برداشتنِ پشتیبان با پیوندِ یک‌بارمصرف ----------

       این مسیر برای تلگرام است، نه برای آدم. از این سرور، آپلود به
       بیرون سقفِ هشت کیلوبایتی دارد — اندازه گرفته شد: ۸ک در ۰٫۲
       ثانیه می‌رود و ۶۴ک بعد از ۱۵ ثانیه با ECONNRESET می‌افتد. پس
       فایل را خودمان نمی‌فرستیم: نشانی را می‌دهیم و تلگرام خودش
       برمی‌دارد، و سهمِ ما یک POSTِ دویست بایتی می‌شود.

       این‌جا بالاتر از سدِ «هر مسیرِ غیرِ api روی دامنهٔ پنل یعنی
       وجود ندارد» می‌نشیند. بارِ اول پایین‌تر گذاشته بودمش و همان
       سد زودتر ۴۰۴ می‌داد.

       نشانی ۲۵۶ بیت تصادفی دارد، ده دقیقه زنده است و با اولین
       برداشت پاک می‌شود. اگر توکن نباشد یا منقضی شده باشد، همان
       ۴۰۴ — نه پیامی که بگوید کدام‌یک، چون همان هم خبر می‌دهد. */
    {
      const mt = p.match(/^\/bk\/([0-9a-f]{64})$/);
      if (mt && m === 'GET') {
        const got = await takeOnceLink(env, mt[1]);
        if (!got) return new Response('not found', { status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        return new Response(got.zip, { headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(got.name)}`,
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Robots-Tag': 'noindex, nofollow' } });
      }
    }

    if (!p.startsWith('/api/')) {
      /* اگر تنظیم فایل‌های سایت به ورکر نرسیده باشد، به‌جای خطای گنگ ۱۱۰۱
         یک پیام روشن بده تا معلوم شود ایراد از کجاست. */
      if (!env.ASSETS) return new Response(
        'فایل‌های سایت به ورکر وصل نشده‌اند (ASSETS). خط assets در wrangler.toml ' +
        'باید بالاتر از همهٔ [بخش]ها باشد، وگرنه داخل بخش قبلی حساب می‌شود.',
        { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      /* روی دامنهٔ پنل حتی یک قلم از فروشگاه هم نباید سرو شود. تنها
         فایل‌های ثابتِ مشترک (نشان، فونت، اسکریپت، آیکن) اجازه دارند؛
         هر مسیرِ صفحه‌مانندی که به این‌جا رسیده یعنی وجود ندارد. */
      if (site === 'panel' && !/\.[a-z0-9]{2,5}$/i.test(p))
        return withSecurity(new Response(panelNotFoundPage(), { status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8',
                     'X-Robots-Tag': 'noindex, nofollow' } }));
      try {
        const res = withSecurity(await env.ASSETS.fetch(req));
        /* آدرس اشتباه یا لینک خراب، صفحهٔ سفید کلادفلر را نشان می‌داد.
           به‌جایش خودِ فروشگاه باز می‌شود تا بازدیدکننده گم نشود — ولی
           با کد ۴۰۴، تا گوگل آن را صفحهٔ واقعی حساب نکند. روی دامنهٔ
           پنل این اتفاق نمی‌افتد (شرطِ بالا)، چون صفحهٔ آن یکی سایت
           است. */
        if (res.status === 404 && req.method === 'GET' && !/\.[a-z0-9]{2,5}$/i.test(p)) {
          if (site === 'panel') return withSecurity(new Response(panelNotFoundPage(),
            { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8',
                                      'X-Robots-Tag': 'noindex, nofollow' } }));
          const home = await env.ASSETS.fetch(assetReq(req, '/'));
          if (home.ok) return withSecurity(new Response(await home.text(), { status: 404,
            headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
        }
        return res;
      }
      catch (e) { return new Response('خطا در خواندن فایل‌های سایت: ' + e.message,
        { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    }
    if (!env.DB) return bad('دیتابیس D1 وصل نشده است. wrangler.toml را بررسی کنید.', 500);

    /* DELETE هم بدنه دارد: تأییدِ حذف داخلش می‌آید. بدون این، تأیید
       هیچ‌وقت به سرور نمی‌رسید و حذف بی‌صدا رد می‌شد. */
    /* فشرده‌سازی بدنه‌اش خودِ فایل است، نه JSON. اگر این‌جا خوانده
       شود، جریان مصرف می‌شود و دستِ خودِ مسیر خالی می‌ماند. */
    const binBody = /\/squeeze$/.test(p);
    const body = (!binBody && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(m))
      ? await req.json().catch(() => ({})) : {};

    try {
      /* ---------------- عمومی ---------------- */
      /* کارتابل‌ها — مدیر IT و مدیر مالی. بررسی ورودشان جداست و از کوکی
         خودشان می‌آید، نه از توکن پنل فروشگاه، پس پیش از بقیهٔ مسیرها
         جواب می‌گیرند. هر کدام کوکی و رمز خودش را دارد. */
      /* API را برنمی‌گردانیم، ۴۰۴ می‌دهیم: کوکیِ نشست به میزبان بسته
         است، پس یک درخواستِ ریدایرکت‌شده هم بی‌فایده بود — و ۳۰۱ روی
         POST بدنه را هم جاهایی می‌اندازد. صفحه‌ها که ریدایرکت می‌شوند،
         خودِ درخواست‌ها هم از همان‌جا به دامنهٔ درست می‌روند. */
      if (site === 'shop' && (p.startsWith('/api/admin.planer/') || p === '/api/admin.planer'))
        return bad('این بخش به دامنهٔ دیگری منتقل شده.', 404);

      if (p.startsWith('/api/admin.planer/'))
        return handleAdminPlaner(env, req, p.slice('/api/admin.planer'.length), m, body,
          { rateLimit, clientIp });

      if (p.startsWith('/api/')) {
        const seg = p.slice(5);
        const cut = seg.indexOf('/');
        if (cut > 0) {
          const panel = await panelByApi(env, seg.slice(0, cut)).catch(() => null);
          if (panel) {
            if (site === 'shop')
              return bad('این کارتابل به دامنهٔ دیگری منتقل شده.', 404);
            if (panel.disabled)
              return bad('این کارتابل موقتاً غیرفعال است. با مدیر سیستم تماس بگیرید.', 403);
            return handleKartabl(env, req, panel, seg.slice(cut), m, body,
              { rateLimit, clientIp, digest: DIGEST_HELPERS });
          }
        }
      }

      /* هرچه تا این‌جا رسیده و «/api/» است، مالِ فروشگاه است — روی
         دامنهٔ پنل جایی ندارد. جز «/api/sl/» که خودِ همین سایت است:
         فرمِ تماس و راه‌های تماسِ صفحهٔ اصلی از آن‌جا می‌آیند. */
      if (site === 'panel' && p.startsWith('/api/') && !p.startsWith('/api/sl/'))
        return bad('این مسیر مالِ فروشگاه است، نه پنل.', 404);

      if (p === '/api/bootstrap') {
        /* صفحهٔ اصلی مستقیم از لبهٔ کلادفلر سرو می‌شود و به این کد نمی‌رسد،
           پس بازدید را از همین درخواست می‌شماریم که هر بار باز شدن سایت
           یک‌بار صدا زده می‌شود. */
        ctx.waitUntil(countVisit(env, 'home', '/'));
        await seedIfEmpty(env);
        return json({
          ok: true,
          categories: await all(env, 'SELECT * FROM categories ORDER BY pos'),
          products: await withImages(env, await all(env, 'SELECT * FROM products WHERE active=1 ORDER BY pos')),
          menu: await buildMenu(env),
          articles: await all(env, 'SELECT id,slug,title,excerpt,cover,created FROM articles WHERE published=1 ORDER BY created DESC'),
          pages: await all(env, 'SELECT slug,title FROM pages'),
          settings: {
            freeOver: await getSetting(env, 'freeOver', 500000),
            shopName: await getSetting(env, 'shopName', 'سِنسا'),
            telegram: await getSetting(env, 'telegram', 'siamak_la'),
            shipExpress: await getSetting(env, 'shipExpress', 400000),
            shipPost: await getSetting(env, 'shipPost', 250000),
            shipZones: await getSetting(env, 'shipZones', { z1: 250000, z2: 320000, z3: 400000 }),
            trust: await getSetting(env, 'trust', {}),
            card: await getSetting(env, 'card', { number: '', holder: '', bank: '' }),
            contact: await getSetting(env, 'contact', { phone: '', email: '', hours: '' }),
            hero: await getSetting(env, 'hero', {}),
            texts: await getSetting(env, 'texts', {}),
            packMin: await getSetting(env, 'packMin', 3),
            packPct: await getSetting(env, 'packPct', 10),
            refOn: !!(await getSetting(env, 'refOn', false)),
            refFriend: await getSetting(env, 'refFriend', 50000),
            refReward: await getSetting(env, 'refReward', 50000),
            ratings: await ratingMap(env),
            articleProducts: Object.fromEntries(
              (await all(env, 'SELECT slug, ids FROM article_products')).map(r => [r.slug, r.ids || ''])),
            loginEnabled: smsReady(env) || Object.keys(await botLoginOptions(env)).length > 0,
            loginSms: smsReady(env),
            botLogin: await botLoginOptions(env)
          }
        });
      }

      if (p.startsWith('/api/products/') && m === 'GET') {
        const r = await one(env, 'SELECT * FROM products WHERE id=?', p.split('/')[3]);
        if (!r) return bad('پیدا نشد', 404);
        return json((await withImages(env, [r]))[0]);
      }

      /* عکس یک محصول — با کش طولانی، چون نشانی‌اش با هر تغییر عوض می‌شود */
      if (p.startsWith('/api/img/') && m === 'GET') {
        const id = decodeURIComponent(p.split('/')[3]);
        const row = await one(env, 'SELECT data FROM product_images WHERE product_id=?', id);
        const mm = row && /^data:(image\/[a-z+]+);base64,(.+)$/s.exec(row.data || '');
        if (!mm) return new Response('not found', { status: 404 });
        const bin = Uint8Array.from(atob(mm[2]), c => c.charCodeAt(0));
        return new Response(bin, { headers: {
          'Content-Type': mm[1],
          'Cache-Control': 'public, max-age=31536000, immutable',
          'Access-Control-Allow-Origin': '*'
        } });
      }
      if (p.startsWith('/api/articles/') && m === 'GET') {
        const slug = p.split('/')[3];
        const a = await one(env, 'SELECT * FROM articles WHERE slug=? AND published=1', slug);
        if (!a) return bad('پیدا نشد', 404);
        ctx.waitUntil(run(env, 'UPDATE articles SET views=views+1 WHERE id=?', a.id));
        return json(a);
      }
      if (p.startsWith('/api/pages/') && m === 'GET') {
        const r = await one(env, 'SELECT * FROM pages WHERE slug=?', p.split('/')[3]);
        return r ? json(r) : bad('پیدا نشد', 404);
      }

      /* ---------------- احراز هویت ---------------- */
      if (p === '/api/auth/request' && m === 'POST') {
        if (!smsReady(env))
          return bad('ورود با شمارهٔ موبایل فعلاً در دسترس نیست. برای ثبت سفارش نیازی به ورود نیست.', 503);
        const phone = String(body.phone || '').trim();
        if (!/^09\d{9}$/.test(phone)) return bad('شمارهٔ موبایل معتبر نیست');
        const prev = await one(env, 'SELECT sent FROM otps WHERE phone=?', phone);
        if (prev && Date.now() - prev.sent < 60000)
          return bad('یک دقیقه صبر کنید و دوباره تلاش کنید', 429);

        const code = rnd6();
        await run(env, `INSERT INTO otps(phone,code,expires,tries,sent) VALUES(?,?,?,0,?)
          ON CONFLICT(phone) DO UPDATE SET code=excluded.code,expires=excluded.expires,tries=0,sent=excluded.sent`,
          phone, code, Date.now() + 5 * 60000, Date.now());

        const sent = await sendSMS(env, phone, code);
        if (!sent) {
          await run(env, 'DELETE FROM otps WHERE phone=?', phone);
          return bad('پیامک ارسال نشد. کمی بعد دوباره تلاش کنید.', 502);
        }
        const known = !!(await one(env, 'SELECT 1 AS x FROM users WHERE phone=?', phone));
        return json({ ok: true, sent: true, known });
      }

      /* --- ورود با ربات: مرحلهٔ ۱، ساختن یک کد یک‌بارمصرف --- */
      if (p === '/api/auth/bot/start' && m === 'POST') {
        const opts = await botLoginOptions(env);
        if (!Object.keys(opts).length) return bad('ورود با ربات فعال نیست', 503);
        const nonce = rndNonce();
        await run(env, 'INSERT INTO bot_logins(nonce,created,status) VALUES(?,?,?)',
          nonce, Date.now(), 'pending');
        ctx.waitUntil(run(env, 'DELETE FROM bot_logins WHERE created < ?', Date.now() - 30 * 60000));
        const links = {};
        if (opts.telegram) links.telegram = `https://t.me/${opts.telegram}?start=${nonce}`;
        if (opts.bale) links.bale = `https://ble.ir/${opts.bale}?start=${nonce}`;
        return json({ ok: true, nonce, links });
      }

      /* --- ورود با ربات: مرحلهٔ ۲، سایت می‌پرسد تمام شد یا نه --- */
      if (p === '/api/auth/bot/check' && m === 'GET') {
        const nonce = url.searchParams.get('nonce') || '';
        const row = await one(env, 'SELECT * FROM bot_logins WHERE nonce=?', nonce);
        if (!row) return bad('این درخواست منقضی شده است', 410);
        if (Date.now() - row.created > 10 * 60000) {
          await run(env, 'DELETE FROM bot_logins WHERE nonce=?', nonce);
          return bad('این درخواست منقضی شده است', 410);
        }
        if (row.status !== 'ready' || !row.phone) return json({ ok: true, status: 'pending' });

        await run(env, 'DELETE FROM bot_logins WHERE nonce=?', nonce);
        let u = await one(env, 'SELECT * FROM users WHERE phone=?', row.phone);
        if (!u) {
          await run(env, 'INSERT INTO users(phone,name,created,last_login) VALUES(?,?,?,?)',
            row.phone, row.name || '', Date.now(), Date.now());
          u = await one(env, 'SELECT * FROM users WHERE phone=?', row.phone);
        } else {
          await run(env, 'UPDATE users SET last_login=? WHERE phone=?', Date.now(), row.phone);
        }
        return json({ ok: true, status: 'ready', user: u,
          token: await sign(env, { phone: row.phone }, 24 * 30) });
      }

      if (p === '/api/auth/verify' && m === 'POST') {
        const phone = String(body.phone || '').trim();
        const code = String(body.code || '').trim();
        const row = await one(env, 'SELECT * FROM otps WHERE phone=?', phone);
        if (!row || row.expires < Date.now()) return bad('کد منقضی شده است');
        if (row.tries >= 5) return bad('تلاش بیش از حد', 429);
        if (row.code !== code) {
          await run(env, 'UPDATE otps SET tries=tries+1 WHERE phone=?', phone);
          return bad('کد درست نیست');
        }
        await run(env, 'DELETE FROM otps WHERE phone=?', phone);
        let u = await one(env, 'SELECT * FROM users WHERE phone=?', phone);
        if (!u) {
          await run(env, 'INSERT INTO users(phone,name,created,last_login) VALUES(?,?,?,?)',
            phone, body.name || '', Date.now(), Date.now());
          u = await one(env, 'SELECT * FROM users WHERE phone=?', phone);
        } else {
          await run(env, 'UPDATE users SET last_login=? WHERE phone=?', Date.now(), phone);
          if (body.name) await run(env, 'UPDATE users SET name=? WHERE phone=?', body.name, phone);
        }
        return json({ ok: true, token: await sign(env, { phone }), user: u });
      }

      if (p === '/api/me') {
        const s = await asUser(env, req);
        if (!s) return bad('unauthorized', 401);
        if (m === 'GET') {
          const u = await one(env, 'SELECT * FROM users WHERE phone=?', s.phone);
          const orders = await all(env, 'SELECT * FROM orders WHERE phone=? ORDER BY created DESC', s.phone);
          for (const o of orders)
            o.items = await all(env, 'SELECT * FROM order_items WHERE order_id=?', o.id);
          return json({ user: u, orders });
        }
        if (m === 'PATCH') {
          await run(env, `UPDATE users SET name=COALESCE(?,name),city=COALESCE(?,city),
            address=COALESCE(?,address),postal=COALESCE(?,postal) WHERE phone=?`,
            body.name ?? null, body.city ?? null, body.address ?? null, body.postal ?? null, s.phone);
          return json({ ok: true });
        }
      }

      /* کد معرفیِ خودِ کاربر و اعتبارش. ورود لازم است، پس کسی نمی‌تواند
         کد دیگری را بخواند. شمارهٔ کسانی که دعوت شده‌اند هیچ‌جا برگردانده
         نمی‌شود — فقط تعدادشان. */
      /* فقط می‌گوید این کد وجود دارد یا نه و تخفیفش چقدر است — نه اینکه
         مال کیست. بدون این، کسی که با لینک دوستش آمده تا لحظهٔ ثبت
         سفارش نمی‌فهمد تخفیفی در کار هست، و همان‌جا می‌رود. */
      if (p === '/api/referral/check' && m === 'GET') {
        const rl = await rateLimit(env, 'refchk:' + clientIp(req), 30, 600);
        if (!rl.ok) return tooMany(rl);
        const cfg = await refSettings(env);
        const code = cleanRefCode(url.searchParams.get('code'));
        if (!cfg.on || !code) return json({ ok: false });
        const row = await one(env, 'SELECT 1 AS x FROM referrals WHERE code=?', code);
        return json({ ok: !!row, friend: row ? cfg.friend : 0 });
      }

      if (p === '/api/me/referral' && m === 'GET') {
        const s2 = await asUser(env, req);
        if (!s2) return bad('unauthorized', 401);
        const cfg = await refSettings(env);
        if (!cfg.on) return json({ on: false });
        const code = await refCodeFor(env, s2.phone);
        const host = env.PUBLIC_HOST || url.host;
        const stat = await one(env,
          `SELECT COUNT(*) used, COALESCE(SUM(rewarded),0) done
             FROM referral_uses WHERE referrer_phone=?`, s2.phone);
        return json({
          on: true, code,
          link: code ? `https://${host}/?ref=${code}` : '',
          credit: await creditOf(env, s2.phone),
          friend: cfg.friend, reward: cfg.reward,
          used: stat?.used || 0, done: stat?.done || 0
        });
      }

      /* ---------------- سفارش ---------------- */
      /* ---------- پرسش بی‌نام روی محصول ----------
         هیچ نام، شماره یا شناسه‌ای ذخیره نمی‌شود — فقط متن پرسش. تا وقتی
         مدیر تأیید نکند هم جایی نشان داده نمی‌شود، وگرنه صفحهٔ محصول
         می‌شد جای هر متنی. */
      if (p === '/api/questions' && m === 'POST') {
        const rl = await rateLimit(env, 'ask-q:' + clientIp(req), 5, 3600);
        if (!rl.ok) return tooMany(rl);
        const pid = String(body.product || '');
        const q = String(body.q || '').trim().slice(0, 500);
        if (q.length < 5) return bad('سؤالت را کامل‌تر بنویس');
        const pr = await one(env, 'SELECT n FROM products WHERE id=? AND active=1', pid);
        if (!pr) return bad('محصول پیدا نشد', 404);
        await run(env, 'INSERT INTO questions(product_id,q,created) VALUES(?,?,?)', pid, q, Date.now());
        ctx.waitUntil(notifyAdmins(env,
          `❓ <b>پرسش تازه</b>\nدربارهٔ: ${esc(pr.n)}\n\n${esc(q)}\n\nبرای جواب دادن به پنل سر بزنید.`)
          .catch(() => {}));
        return json({ ok: true });
      }

      /* سبد فقط برای کسی که خودش وارد شده نگه داشته می‌شود، و با ثبت
         سفارش پاک می‌شود. */
      if (p === '/api/cart/keep' && m === 'POST') {
        const sess = await asUser(env, req);
        if (!sess) return json({ ok: true });          /* مهمان؟ چیزی ذخیره نمی‌شود */
        const items = Array.isArray(body.items) ? body.items.slice(0, 30)
          .map(i => ({ id: String(i.id || '').slice(0, 60), q: Math.max(0, Math.min(20, Number(i.q) || 0)) }))
          .filter(i => i.id && i.q) : [];
        if (!items.length) { await run(env, 'DELETE FROM carts WHERE phone=?', sess.phone); return json({ ok: true }); }
        await run(env, `INSERT INTO carts(phone,items,updated,nudged) VALUES(?,?,?,0)
          ON CONFLICT(phone) DO UPDATE SET items=excluded.items, updated=excluded.updated, nudged=0`,
          sess.phone, JSON.stringify(items), Date.now());
        return json({ ok: true });
      }

      /* ---------- نظر و امتیاز ---------- */
      /* ---------- قیف فروش ----------
         تا حالا فقط بازدید صفحه‌ها شمرده می‌شد، پس معلوم نبود کسی که خرید
         نکرده کجا بی‌خیال شده. اینجا فقط «مرحله» ثبت می‌شود — نه نام کالا،
         نه شناسهٔ کاربر، نه شمارهٔ موبایل. همان قولی که به مشتری داده‌ایم. */
      if (p === '/api/ev' && m === 'POST') {
        const step = String(body.k || '');
        if (!['cart', 'checkout'].includes(step)) return json({ ok: true });
        const rl = await rateLimit(env, 'ev:' + clientIp(req), 60, 3600);
        if (!rl.ok) return json({ ok: true });   /* شمارش است، نه سفارش — خطا ندهیم */
        ctx.waitUntil(countVisit(env, 'step_' + step, '-'));
        return json({ ok: true });
      }

      /* ---------- دعوت به نوشتن نظر ----------
         با همان لینکی که بعد از تحویل در ربات رفته. توکن امضاشده است، پس
         بدون ورود هم معلوم است که این شخص واقعاً همین سفارش را گرفته. */
      if (p === '/api/review-invite' && m === 'GET') {
        const tk = await verify(env, url.searchParams.get('t') || '');
        if (!tk || !tk.rev) return bad('این لینک معتبر نیست یا تاریخش گذشته', 401);
        const o = await one(env, 'SELECT id, invoice, status FROM orders WHERE id=?', tk.rev);
        if (!o) return bad('سفارش پیدا نشد', 404);
        const items = await all(env,
          `SELECT i.product_id id, i.n, (d.order_id IS NOT NULL) done
             FROM order_items i
             LEFT JOIN review_done d ON d.order_id = i.order_id AND d.product_id = i.product_id
            WHERE i.order_id = ?`, o.id);
        return json({ ok: true, invoice: o.invoice || o.id, items });
      }

      if (p === '/api/reviews' && m === 'POST') {
        /* سفارش چندقلمی یعنی چند نظر پشت سر هم؛ با سقف ۳ تایی، نفر سوم
           به در بسته می‌خورد. همه‌شان هم تا تأیید مدیر جایی دیده نمی‌شوند. */
        const rl = await rateLimit(env, 'rev:' + clientIp(req), 8, 3600);
        if (!rl.ok) return tooMany(rl);
        const pid = String(body.product || '');
        const rating = Math.round(Number(body.rating) || 0);
        if (rating < 1 || rating > 5) return bad('امتیاز باید بین ۱ تا ۵ باشد');
        const text = String(body.body || '').trim().slice(0, 600);
        const pr = await one(env, 'SELECT n FROM products WHERE id=? AND active=1', pid);
        if (!pr) return bad('محصول پیدا نشد', 404);
        /* اگر با حساب خودش وارد شده و همین کالا را خریده، نشان «خریدار»
           می‌گیرد. شماره‌اش هیچ‌جا در نظر ذخیره نمی‌شود. */
        let buyer = 0, fromOrder = '';
        /* آمده از لینکِ پس از تحویل: خودِ لینک ثابت می‌کند که خریده. */
        if (body.t) {
          const tk = await verify(env, String(body.t));
          if (!tk || !tk.rev) return bad('این لینک معتبر نیست یا تاریخش گذشته', 401);
          const hit = await one(env,
            'SELECT 1 x FROM order_items WHERE order_id=? AND product_id=? LIMIT 1', tk.rev, pid);
          if (!hit) return bad('این کالا در آن سفارش نبوده', 403);
          const already = await one(env,
            'SELECT 1 x FROM review_done WHERE order_id=? AND product_id=?', tk.rev, pid);
          if (already) return bad('برای این کالا قبلاً نظر فرستاده‌ای. ممنون!', 409);
          buyer = 1; fromOrder = tk.rev;
        } else {
          try {
            const sess = await asUser(env, req);
            if (sess) {
              const hit = await one(env,
                `SELECT 1 x FROM order_items i JOIN orders o ON o.id=i.order_id
                  WHERE o.phone=? AND i.product_id=? LIMIT 1`, sess.phone, pid);
              if (hit) buyer = 1;
            }
          } catch (e) { /* نداشتنِ نشان، دلیل رد کردن نظر نیست */ }
        }
        await run(env, 'INSERT INTO reviews(product_id,rating,body,buyer,created) VALUES(?,?,?,?,?)',
          pid, rating, text, buyer, Date.now());
        if (fromOrder) await run(env,
          'INSERT OR IGNORE INTO review_done(order_id,product_id,created) VALUES(?,?,?)',
          fromOrder, pid, Date.now());
        ctx.waitUntil(notifyAdmins(env,
          `⭐ <b>نظر تازه</b> (${rating} از ۵)${buyer ? ' — خریدار' : ''}\nدربارهٔ: ${esc(pr.n)}` +
          (text ? `\n\n${esc(text)}` : '') + `\n\nبرای تأیید به پنل سر بزنید.`)
          .catch(() => {}));
        return json({ ok: true });
      }

      if (p.startsWith('/api/reviews/') && m === 'GET') {
        const pid = decodeURIComponent(p.split('/')[3]);
        const list = await all(env,
          `SELECT rating, body, buyer, created FROM reviews
            WHERE product_id=? AND published=1 ORDER BY created DESC LIMIT 30`, pid);
        const n = list.length;
        const avg = n ? Math.round(list.reduce((s, r) => s + r.rating, 0) / n * 10) / 10 : 0;
        return json({ ok: true, list, n, avg });
      }

      if (p.startsWith('/api/questions/') && m === 'GET') {
        const pid = decodeURIComponent(p.split('/')[3]);
        return json({ ok: true, list: await all(env,
          `SELECT q, a, created FROM questions
            WHERE product_id=? AND published=1 AND a IS NOT NULL AND a<>''
            ORDER BY created DESC LIMIT 20`, pid) });
      }

      /* ---------- خبرم کن وقتی موجود شد ----------
         هیچ راه تماسی از سایت گرفته نمی‌شود؛ مشتری در ربات دکمه می‌زند و
         خبر هم همان‌جا می‌آید. یعنی نه شماره‌ای ذخیره می‌شود نه ایمیلی. */
      if (p === '/api/restock/link' && m === 'POST') {
        const pid = String(body.product || '');
        const pr = await one(env, 'SELECT id FROM products WHERE id=? AND active=1', pid);
        if (!pr) return bad('محصول پیدا نشد', 404);
        const bots = await botLoginOptions(env);
        const links = {};
        if (bots.telegram) links.telegram = `https://t.me/${bots.telegram}?start=r_${pid}`;
        if (bots.bale) links.bale = `https://ble.ir/${bots.bale}?start=r_${pid}`;
        if (!Object.keys(links).length) return bad('فعلاً این امکان در دسترس نیست', 503);
        return json({ ok: true, links, code: 'r_' + pid });
      }

      /* مشتری کد را می‌زند و همان‌جا می‌بیند چقدر کم می‌شود. */
      if (p === '/api/coupon/check' && m === 'POST') {
        const rl = await rateLimit(env, 'coupon:' + clientIp(req), 25, 600);
        if (!rl.ok) return tooMany(rl);
        const goods = Math.max(0, Math.floor(Number(body.goods) || 0));
        const c = await couponFor(env, body.code, goods);
        if (!c.ok) return bad(c.error, 404);
        if (!c.amount) return bad('این کد معتبر نیست.', 404);
        return json({ ok: true, amount: c.amount, code: c.code });
      }

      if (p === '/api/orders' && m === 'POST') {
        const rl = await rateLimit(env, 'order:' + clientIp(req), 6, 900);
        if (!rl.ok) return tooMany(rl);
        if (!Array.isArray(body.items) || !body.items.length) return bad('سبد خالی است');
        if (!/^09\d{9}$/.test(String(body.phone || ''))) return bad('شمارهٔ موبایل معتبر نیست');
        /* نام و آدرس را مرورگر بررسی می‌کرد ولی سرور نه. یعنی سفارشی بدون
           گیرنده یا بدون آدرس هم ثبت می‌شد و کسی نمی‌توانست تحویلش بدهد. */
        if (String(body.name || '').trim().length < 3) return bad('نام گیرنده را بنویس');
        if (String(body.address || '').trim().length < 10) return bad('آدرس را کامل‌تر بنویس');

        let goods = 0; const items = [];
        for (const it of body.items) {
          const pr = await one(env, 'SELECT * FROM products WHERE id=? AND active=1', it.id);
          if (!pr) continue;
          /* اگر بیشتر از حد خواسته شد، بی‌صدا کمش نمی‌کنیم — وگرنه مشتری
             فکر می‌کند ۳۰ تا خریده و ۲۰ تا می‌گیرد. */
          const q = Math.floor(Number(it.q) || 1);
          if (!(q >= 1)) return bad('تعداد کالا درست نیست');
          if (q > 20) return bad(`از هر کالا حداکثر ۲۰ عدد در یک سفارش. برای «${pr.n}» بیشتر خواسته شده.`, 409);
          /* موجودی اینجا هم بررسی می‌شود، نه فقط در مرورگر — وگرنه
             می‌شد بیشتر از موجودی سفارش داد. */
          const have = Number(pr.stock ?? 0);
          if (have <= 0) return bad(`«${pr.n}» تمام شده است. لطفاً از سبد حذفش کن.`, 409);
          if (q > have) return bad(`از «${pr.n}» فقط ${fa(have)} عدد موجود است.`, 409);
          goods += pr.pr * q;
          items.push({ id: pr.id, n: pr.n, c: pr.c, pr: pr.pr, q });
        }
        if (!items.length) return bad('کالای معتبری در سبد نیست');

        /* روش و هزینهٔ ارسال از روی استان تعیین می‌شود، نه از مرورگر */
        const okMethods = ZONE[body.city] === 'ex'
          ? { post: 'پست پیشتاز', express: 'ارسال سریع' }
          : { post: 'پست پیشتاز' };
        const methodId = okMethods[body.method] ? body.method : 'post';
        const methodName = okMethods[methodId];
        const ship = await shipFor(env, body.city, goods, methodId);
        if (ship === null) return bad('استان انتخاب‌شده معتبر نیست');

        /* تخفیف سمت سرور حساب می‌شود؛ هر عددی که مرورگر بفرستد نادیده است. */
        const cp = await couponFor(env, body.coupon, goods);
        if (!cp.ok) return bad(cp.error, 409);
        const qty = items.reduce((n, i) => n + i.q, 0);
        const pack = await packOff(env, qty, goods);
        /* معرفی به دوست: تخفیفِ اولین خریدِ کسی که با کد دوستش آمده.
           این هم مثل کد تخفیف و تخفیف پک، در همان یک جایگاه می‌نشیند —
           هرکدام بیشتر بود، نه جمعشان. */
        const ref = await refFor(env, body.ref, body.phone, goods);
        /* کد تخفیف و تخفیف پک و تخفیف معرفی روی هم جمع نمی‌شوند. */
        const discount = Math.max(cp.amount || 0, pack, ref?.friendOff || 0);
        const usedCoupon = (cp.amount || 0) >= Math.max(pack, ref?.friendOff || 0) && cp.code ? cp.code : '';

        /* اعتبارِ خودِ خریدار (از معرفی‌های قبلی‌اش) جداست و روی تخفیف
           سوار می‌شود، چون پولی است که قبلاً برایش کار کرده. بیشتر از
           باقی‌ماندهٔ کالا خرج نمی‌شود تا جمع منفی نشود. */
        const roomForCredit = Math.max(0, goods - discount);
        const credit = Math.min(await creditOf(env, body.phone), roomForCredit);

        const total = Math.max(0, goods - discount - credit) + ship;
        /* شناسه قبلاً «S» + هشت رقمِ آخرِ ساعت بود، یعنی قابل حدس.
           هرکس می‌توانست شناسه‌ها را امتحان کند و ببیند دیگران چه خریده‌اند —
           برای فروشگاهی که تمام حرفش محرمانه بودن است، بدترین نشتی. */
        const id = 'S' + [...crypto.getRandomValues(new Uint8Array(9))]
          .map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
        const invoice = await nextInvoice(env);
        await run(env, `INSERT INTO orders(id,created,phone,name,city,address,postal,note,lat,lng,
          method,method_name,ship,goods,total,status,guest,pay_method,invoice)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          id, Date.now(), body.phone, body.name || '', body.city || '', body.address || '',
          body.postal || '', body.note || '', body.lat ?? null, body.lng ?? null,
          methodId, methodName, ship, goods, total,
          'در انتظار پرداخت',
          body.guest ? 1 : 0, 'card', invoice);

        const stmts = items.map(i => env.DB
          .prepare('INSERT INTO order_items(order_id,product_id,n,c,pr,q) VALUES(?,?,?,?,?,?)')
          .bind(id, i.id, i.n, i.c, i.pr, i.q));
        items.forEach(i => stmts.push(env.DB
          .prepare('UPDATE products SET stock=MAX(0,stock-?) WHERE id=?').bind(i.q, i.id)));
        await env.DB.batch(stmts);
        /* سفارش ثبت شد، پس دیگر سبدِ رهاشده‌ای در کار نیست */
        await run(env, 'DELETE FROM carts WHERE phone=?', body.phone).catch(() => {});

        const known = await one(env, 'SELECT 1 AS x FROM users WHERE phone=?', body.phone);
        if (!known)
          await run(env, `INSERT INTO users(phone,name,city,address,postal,created,last_login)
            VALUES(?,?,?,?,?,?,?)`, body.phone, body.name || '', body.city || '',
            body.address || '', body.postal || '', Date.now(), Date.now());
        else
          await run(env, 'UPDATE users SET name=?,city=?,address=?,postal=? WHERE phone=?',
            body.name || '', body.city || '', body.address || '', body.postal || '', body.phone);

        if (discount > 0) {
          await run(env, 'INSERT OR REPLACE INTO order_discounts(order_id,code,amount) VALUES(?,?,?)',
            id, usedCoupon || 'پک', discount);
          if (usedCoupon) await run(env, 'UPDATE coupons SET used = used + 1 WHERE code=?', usedCoupon);
        }

        /* معرفی و اعتبار، بعد از اینکه سفارش قطعی شد. */
        if (ref) await run(env, `INSERT OR REPLACE INTO referral_uses
          (order_id,code,referrer_phone,friend_phone,friend_off,reward,rewarded,created)
          VALUES(?,?,?,?,?,?,0,?)`,
          id, ref.code, ref.referrer, body.phone,
          discount === ref.friendOff ? ref.friendOff : 0, ref.reward, Date.now()).catch(() => {});

        if (credit > 0) {
          await run(env, 'UPDATE referral_credit SET amount = MAX(0, amount - ?) WHERE phone=?',
            credit, body.phone);
          await run(env, 'INSERT OR REPLACE INTO credit_use(order_id,phone,amount,refunded) VALUES(?,?,?,0)',
            id, body.phone, credit);
        }

        /* منبع سفارش. هیچ‌وقت نباید جلوی ثبت سفارش را بگیرد، پس خطایش
           بلعیده می‌شود. */
        await run(env, 'INSERT OR REPLACE INTO order_source(order_id,source,created) VALUES(?,?,?)',
          id, cleanSource(body.src), Date.now()).catch(() => {});

        if (body.wantsInvoice)
          await run(env, 'INSERT OR REPLACE INTO order_extras(order_id,wants_invoice) VALUES(?,1)', id);

        ctx.waitUntil(sendInvoice(env, id).catch(e => console.log('invoice', e.message)));
        return json({ ok: true, id, invoice, goods, ship, discount, credit,
          referral: ref ? ref.friendOff : 0,
          coupon: usedCoupon, pack: discount > 0 && !usedCoupon && !ref, total });
      }

      if (p.startsWith('/api/orders/') && m === 'GET') {
        /* شناسهٔ سفارش حالا تصادفی است، ولی محدودیت هم می‌گذاریم تا کسی
           نتواند شناسه‌ها را پشت‌سرهم اسکن کند. */
        const rlv = await rateLimit(env, 'ordview:' + clientIp(req), 40, 600);
        if (!rlv.ok) return tooMany(rlv);
        const o = await one(env, 'SELECT * FROM orders WHERE id=? OR invoice=?',
          enNum(decodeURIComponent(p.split('/')[3])).toUpperCase(),
          enNum(decodeURIComponent(p.split('/')[3])).toUpperCase());
        if (!o) return bad('سفارشی با این کد پیدا نشد', 404);
        o.items = await all(env, 'SELECT * FROM order_items WHERE order_id=?', o.id);
        return json({ id: o.id, invoice: o.invoice, created: o.created, status: o.status,
          tracking: o.tracking, method_name: o.method_name, total: o.total, items: o.items,
          paid: o.paid, pay_method: o.pay_method, ref_id: o.ref_id });
      }

      /* --- مشتری فیش پرداخت را از خود سایت می‌فرستد --- */
      if (/^\/api\/orders\/[^/]+\/receipt$/.test(p) && m === 'POST') {
        const rl = await rateLimit(env, 'receipt:' + clientIp(req), 10, 600);
        if (!rl.ok) return tooMany(rl);
        const key = enNum(decodeURIComponent(p.split('/')[3])).toUpperCase();
        const o = await one(env, 'SELECT * FROM orders WHERE id=? OR invoice=?', key, key);
        if (!o) return bad('سفارش پیدا نشد', 404);
        /* پیش از این هرکس شمارهٔ فاکتوری را می‌دانست می‌توانست عکس بفرستد و
           عکسش مستقیم در تلگرام فروشگاه بالا می‌آمد. حالا باید شمارهٔ همان
           سفارش را هم بداند. */
        const claim = String(body.phone || '').replace(/[\s-]/g, '');
        if (!claim || claim !== String(o.phone || '')) return bad('این سفارش با شمارهٔ تو ثبت نشده', 403);
        if (o.paid) return bad('این سفارش قبلاً تأیید شده است', 409);

        const img = String(body.image || '');
        const mm = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(img);
        if (!mm) return bad('فایل باید عکس باشد');
        let bin;
        try { bin = Uint8Array.from(atob(mm[2]), c => c.charCodeAt(0)); }
        catch { return bad('عکس خوانده نشد'); }
        if (bin.length > 4 * 1024 * 1024) return bad('عکس بیش از حد بزرگ است');

        const kb = [[
          { text: '✅ پرداخت شد', callback_data: `pay:${o.id}` },
          { text: '❌ لغو سفارش', callback_data: `cancel:${o.id}` }
        ]];
        const caption = `📎 <b>فیش پرداخت رسید</b>\n` +
          `فاکتور <code>${faNum(o.invoice || o.id)}</code>\n` +
          `${o.name || ''} · ${o.phone || ''}\n` +
          `مبلغ: ${fa(o.total)} تومان`;
        const sent = await photoToAdmins(env, bin, caption, kb);
        const delivered = sent.filter(x => x.ok).length;

        await run(env, 'UPDATE orders SET receipt=? WHERE id=?', String(Date.now()), o.id);
        if (!delivered) {
          ctx.waitUntil(notifyAdmins(env,
            `📎 برای فاکتور <code>${faNum(o.invoice || o.id)}</code> فیش آمد ولی عکسش فرستاده نشد.`, kb));
        }
        return json({ ok: true, delivered });
      }

      /* --- دستیار فروشگاه --- */
      if (p === '/api/ask' && m === 'POST') {
        const rl = await rateLimit(env, 'ask:' + clientIp(req), 20, 600);
        if (!rl.ok) return tooMany(rl);
        /* حالا دو راه هست: کلیدِ کلاد یا AIِ کلادفلر. اگر هیچ‌کدام
           نبود، همان ۵۰۳. */
        if (!env.AI && !(await shopAiKey(env)))
          return bad('دستیار فعلاً در دسترس نیست', 503);
        const q = String(body.q || '').trim().slice(0, 500);
        if (!q) return bad('سؤالت را بنویس');
        const history = (Array.isArray(body.history) ? body.history : []).slice(-6);
        const r = await askAI(env, q, history);
        if (!r) return bad('دستیار الان جواب نمی‌دهد. کمی بعد دوباره بپرس.', 503);
        return json({ ok: true, ...r });
      }

      if (p === '/api/feedback' && m === 'POST') {
        const r = Number(body.rating);
        if (!(r >= 1 && r <= 5)) return bad('امتیاز معتبر نیست');
        await run(env, 'INSERT INTO feedback(created,rating,text,order_id,city,phone) VALUES(?,?,?,?,?,?)',
          Date.now(), r, String(body.text || '').slice(0, 800),
          body.order || '', body.city || '', body.phone || '');
        return json({ ok: true });
      }



      /* ---------------- ربات‌ها ---------------- */
      /* ---- ربات‌های SLTech ----
         جدا از ربات‌های فروشگاه‌اند و توکنشان از «تنظیمات سایت» می‌آید. */
      if (p === '/api/sl/bot/telegram' || p === '/api/sl/bot/bale') {
        const kind = p.endsWith('telegram') ? 'telegram' : 'bale';
        const secret = await getSetting(env, 'slBotSecret', '');
        if (secret && url.searchParams.get('s') !== secret) return bad('forbidden', 403);
        if (m !== 'POST') return json({ ok: true });
        ctx.waitUntil(handleSlUpdate(env, kind, body, takePairCode, digestButton)
          .catch(e => console.log('slbot', e.message)));
        return json({ ok: true });
      }

      /* راه‌های تماس برای صفحهٔ اصلی — فقط همین‌ها، نه چیزِ دیگری
         از تنظیمات (شمارهٔ کارت و توکن این‌جا کاری ندارند). */
      if (p === '/api/sl/site' && m === 'GET') {
        const st = (await getSetting(env, 'sltechSite', {})) || {};
        /* شغل‌ها و بخش‌هایشان از همان جایی می‌آیند که کارتابل از آن
           ساخته می‌شود، نه از فهرستی جدا در صفحه — وگرنه دو فهرست
           می‌شد و روزی یکی‌شان عقب می‌ماند. */
        const jobs = Object.entries(JOBS).map(([id, j]) => ({
          id, label: j.label || id, kind: j.kind || 'gen',
          views: [...(j.views || []), ...(j.extras || [])]
        }));
        /* قیمتِ هر بخش این‌جا حل می‌شود، نه در مرورگر.
           پیش از این خامِ st.viewPrices فرستاده می‌شد و صفحه فرمولِ
           خودش را داشت — ولی آن فرمول با فرمولِ سرور یکی نبود: سرور
           وقتی نه قیمتِ جدا هست نه extraPrice، به قیمتِ پیش‌فرضِ همان
           بخش برمی‌گشت و صفحه به صفر. یعنی کاربر «۰ تومان» می‌دید و
           فاکتور عددِ دیگری می‌زد. حالا یک فرمول هست و همان می‌رود. */
        const prices = {};
        for (const v of new Set(jobs.flatMap(j => j.views))) prices[v] = slViewPrice(st, v);
        return json({ ok: true, site: Object.assign({
          phone: st.phone || '', email: st.email || '',
          plans: Array.isArray(st.plans) ? st.plans : [],
          extraPrice: Number(st.extraPrice || 0),
          customPrice: Number(st.customPrice || 0),
          viewPrices: prices
        }, slContact(st)), jobs, freeViews: SL_FREE_VIEWS, viewLabels: SL_VIEW_LABEL });
      }

      /* سنجیدنِ کد تخفیف پیش از ثبت — فقط برای نشان دادنِ مبلغ.
         حسابِ نهایی باز هم موقعِ ثبتِ سفارش روی سرور انجام می‌شود. */
      /* --- اتصال به رباتِ SLTech: مرحلهٔ ۱، ساختنِ کد --- */
      if (p === '/api/sl/bot/start' && m === 'POST') {
        const opts = await slLoginOptions(env);
        if (!Object.keys(opts).length)
          return bad('اتصال به ربات هنوز آماده نیست. کمی بعد دوباره.', 503);
        const rl = await rateLimit(env, 'slbotstart:' + clientIp(req), 20, 900);
        if (!rl.ok) return bad('تلاش زیاد شد. چند دقیقه صبر کنید.', 429);
        const nonce = SL_NONCE + rndNonce();
        await run(env, 'INSERT INTO bot_logins(nonce,created,status) VALUES(?,?,?)',
          nonce, Date.now(), 'pending');
        ctx.waitUntil(run(env, 'DELETE FROM bot_logins WHERE created < ?', Date.now() - 30 * 60000));
        const links = {};
        if (opts.telegram) links.telegram = `https://t.me/${opts.telegram}?start=${nonce}`;
        if (opts.bale) links.bale = `https://ble.ir/${opts.bale}?start=${nonce}`;
        return json({ ok: true, nonce, links });
      }

      /* --- مرحلهٔ ۲: سایت می‌پرسد وصل شد یا نه ---
         ردیف پاک نمی‌شود: خودِ سفارش دوباره با همین کد سراغش می‌آید و
         شماره و گفتگو را از دیتابیس برمی‌دارد، نه از حرفِ مرورگر. */
      if (p === '/api/sl/bot/check' && m === 'GET') {
        const nonce = url.searchParams.get('nonce') || '';
        const row = await one(env, 'SELECT * FROM bot_logins WHERE nonce=?', nonce);
        if (!row) return bad('این درخواست منقضی شده است.', 410);
        if (Date.now() - row.created > 30 * 60000) {
          await run(env, 'DELETE FROM bot_logins WHERE nonce=?', nonce);
          return bad('این درخواست منقضی شده است.', 410);
        }
        if (row.status !== 'ready' || !row.phone) return json({ ok: true, status: 'pending' });
        return json({ ok: true, status: 'ready', name: row.name || '',
                      phone: row.phone, via: row.platform === 'slbale' ? 'bale' : 'telegram' });
      }

      if (p === '/api/sl/coupon' && m === 'POST') {
        const rl = await rateLimit(env, 'slcoupon:' + clientIp(req), 30, 3600);
        if (!rl.ok) return bad('تلاش زیاد شد. کمی بعد.', 429);
        const st = (await getSetting(env, 'sltechSite', {})) || {};
        const plans = Array.isArray(st.plans) ? st.plans : [];
        const plan = plans.find(x => x.name === String(body.plan || '').trim());
        if (!plan) return bad('این پلن را نمی‌شناسم.');
        const seats = Math.min(Math.max(parseInt(body.seats, 10) || 1, 1), 200);
        /* همان حسابِ ثبتِ سفارش، نه یک فرمولِ دوم — وگرنه تخفیف روی
           مبلغی سنجیده می‌شد که با فاکتور یکی نیست و کاربر عددِ
           دیگری می‌دید. */
        const { total } = planTotal(plan, st,
          { seats, views: body.views, customs: body.customs });
        const r = await checkCoupon(env, body.code, total);
        return r.error ? bad(r.error) : json({ ok: true, ...r, total });
      }

      /* ثبتِ سفارشِ کارتابل */
      if (p === '/api/sl/order' && m === 'POST') {
        /* سقف دست‌ودل‌بازتر از تعدادِ سفارشِ واقعی است، چون فرمِ ناقص
           هم شمرده می‌شود و کسی که دوبار اشتباه تایپ کند نباید یک
           ساعت پشتِ در بماند. */
        const rl = await rateLimit(env, 'slorder:' + clientIp(req), 20, 3600);
        if (!rl.ok) return bad('سفارش‌ها زیاد شد. یک ساعت دیگر.', 429);
        const r = await placeOrder(env, body);
        return r.error ? bad(r.error, r.status || 400) : json(r);
      }

      /* فرمِ تماسِ صفحهٔ اصلی */
      if (p === '/api/sl/contact' && m === 'POST') {
        const rl = await rateLimit(env, 'slcontact:' + clientIp(req), 6, 3600);
        if (!rl.ok) return bad('پیام‌ها زیاد شد. یک ساعت دیگر.', 429);
        const name = String(body.name || '').trim().slice(0, 60);
        const contact = String(body.contact || '').trim().slice(0, 80);
        const text = String(body.text || '').trim().slice(0, 1500);
        if (!text) return bad('متنِ پیام خالی است.');
        /* «-» یا «—» هم عملاً خالی است: مدیر بعداً پیام را می‌بیند و راهی
           برای جواب دادن ندارد. پس همین‌جا جلویش گرفته می‌شود. */
        if (!/[\p{L}\p{N}]/u.test(contact))
          return bad('یک راهِ تماس بنویسید، وگرنه جوابی نمی‌شود داد.');
        /* پیام همین‌جا ذخیره می‌شود و در پنل دیده می‌شود، چه ربات‌ها
           بگیرندش چه نگیرند. پس «رسید» درست است حتی اگر خبرِ تلگرامی‌اش
           نرفته باشد — وگرنه کسی که فرم را پر کرده بی‌دلیل دوباره
           می‌فرستاد. */
        const sent = await fromWeb(env, { name, contact, text });
        return json({ ok: true, delivered: sent > 0 });
      }

      if (p === '/api/bot/telegram' || p === '/api/bot/bale') {
        const pf = p.endsWith('telegram') ? 'telegram' : 'bale';
        const secret = await getSetting(env, 'botSecret', env.BOT_SECRET || '');
        if (secret && url.searchParams.get('s') !== secret) return bad('forbidden', 403);
        if (m !== 'POST') return json({ ok: true });
        ctx.waitUntil(handleUpdate(env, pf, body).catch(e => console.log('bot', e.message)));
        return json({ ok: true });
      }

      if (p === '/api/bot/test') {
        const adm = await asAdmin(env, req);
        if (!adm) return bad('unauthorized', 401);
        const res = await notifyAdmins(env, '🔔 پیام آزمایشی از فروشگاه سِنسا — همه‌چیز درست کار می‌کند.');
        return json({ ok: true, sent: res });
      }

      /* ---------------- مدیریت ---------------- */
      if (p === '/api/admin/login' && m === 'POST') {
        const rl = await rateLimit(env, 'login:' + clientIp(req), 8, 600);
        if (!rl.ok) return tooMany(rl);
        const u = await getSetting(env, 'adminUser', env.ADMIN_USER || 'admin');
        const pw = await getSetting(env, 'adminPass', env.ADMIN_PASS || '');
        /* رمزِ پیش‌فرضِ ثابت در کد نیست. اگر روی سرور رمزی تنظیم نشده،
           ورود اصلاً باز نمی‌شود تا کسی با رمز حدس‌زدنی وارد نشود. */
        if (!pw) return bad('رمز مدیر روی سرور تنظیم نشده است. با دستور wrangler secret put ADMIN_PASS آن را بگذارید.', 503);
        if (body.user !== u || !safeEqual(body.pass || '', pw)) return bad('نام کاربری یا رمز درست نیست', 401);
        return json({ ok: true, token: await sign(env, { role: 'admin' }, 12) });
      }

      if (p.startsWith('/api/admin/')) {
        const adm = await asAdmin(env, req);
        if (!adm) return bad('unauthorized', 401);

        if (p === '/api/admin/password' && m === 'POST') {
          if (!body.user || !body.pass || body.pass.length < 6) return bad('رمز حداقل ۶ کاراکتر');
          await setSetting(env, 'adminUser', body.user);
          await setSetting(env, 'adminPass', body.pass);
          return json({ ok: true });
        }

        if (p === '/api/admin/data') {
          const orders = await all(env, 'SELECT * FROM orders ORDER BY created DESC LIMIT 500');
          const wants = new Set((await all(env, 'SELECT order_id FROM order_extras WHERE wants_invoice=1'))
            .map(r => r.order_id));
          for (const o of orders) {
            o.items = await all(env, 'SELECT * FROM order_items WHERE order_id=?', o.id);
            o.wantsInvoice = wants.has(o.id) ? 1 : 0;
          }
          return json({
            products: await withImages(env, await all(env, 'SELECT * FROM products ORDER BY pos')),
            categories: await all(env, 'SELECT * FROM categories ORDER BY pos'),
            menu: await buildMenu(env),
            orders,
            users: await all(env, 'SELECT * FROM users ORDER BY created DESC'),
            feedback: await all(env, 'SELECT * FROM feedback ORDER BY created DESC'),
            articles: await all(env, 'SELECT * FROM articles ORDER BY created DESC'),
            pages: await all(env, 'SELECT * FROM pages'),
            coupons: await all(env, 'SELECT * FROM coupons ORDER BY created DESC'),
            reviews: await all(env, `SELECT r.*, p.n AS product FROM reviews r
              LEFT JOIN products p ON p.id=r.product_id ORDER BY r.created DESC LIMIT 200`),
            questions: await all(env, `SELECT q.*, p.n AS product FROM questions q
              LEFT JOIN products p ON p.id = q.product_id ORDER BY q.created DESC LIMIT 200`),
            articleProducts: await all(env, 'SELECT * FROM article_products'),
            settings: {
              freeOver: await getSetting(env, 'freeOver', 500000),
              shopName: await getSetting(env, 'shopName', 'سِنسا'),
              telegram: await getSetting(env, 'telegram', 'siamak_la'),
              shipExpress: await getSetting(env, 'shipExpress', 400000),
              shipPost: await getSetting(env, 'shipPost', 250000),
              card: await getSetting(env, 'card', { number: '', holder: '', bank: '' }),
              contact: await getSetting(env, 'contact', { phone: '', email: '', hours: '' }),
              hero: await getSetting(env, 'hero', {}),
            texts: await getSetting(env, 'texts', {}),
              botLogin: await botLoginOptions(env),
            shipZones: await getSetting(env, 'shipZones', { z1: 250000, z2: 320000, z3: 400000 }),
              trust: await getSetting(env, 'trust', {}),
              botHealth: await getSetting(env, 'botHealth', null),
              backupLast: await getSetting(env, 'backupLast', null),
              gscToken: await getSetting(env, 'gscToken', ''),
              /* هر پیام مدیر به همهٔ این گفتگوها می‌رود. اگر دو تا باشد،
                 هر چیزی دو بار می‌رسد — پس باید دیده شود. */
              adminChats: await adminChatList(env)
            }
          });
        }

        if (p === '/api/admin/products' && m === 'POST') {
          const x = { ...body };
          /* عکس اگر فایل آپلودی باشد، جدا ذخیره می‌شود تا فهرست محصولات
             سبک بماند. اگر نشانی اینترنتی باشد، همان‌طور می‌ماند. */
          const pid = x.id || crypto.randomUUID();
          x.id = pid;
          if (typeof x.img === 'string' && x.img.startsWith('data:')) {
            /* اندازه‌گیری شد: بالای ۵۲۴۲۸۸ نویسه، رشته در دیتابیس بریده
               می‌شد و عکس نصفه‌سیاه ذخیره می‌گشت — بدون هیچ خطایی. سقف قبلی
               ۶ مگابایت بود، یعنی خیلی بالاتر از جایی که واقعاً می‌شکست.
               حالا جلوتر از آن نقطه جلویش گرفته می‌شود تا هیچ‌وقت عکس
               نصفه ذخیره نشود. */
            if (x.img.length > 450000) return bad('عکس بیش از حد بزرگ است — از پنل دوباره انتخابش کنید تا خودش کوچک شود.');
            await run(env, `INSERT INTO product_images(product_id,data,updated) VALUES(?,?,?)
              ON CONFLICT(product_id) DO UPDATE SET data=excluded.data, updated=excluded.updated`,
              pid, x.img, Date.now());
            x.img = 'stored';
          } else if (x.img === 'stored' || /^\/api\/img\//.test(x.img || '')) {
            x.img = 'stored';   /* دست‌نخورده بماند */
          } else if (!x.img) {
            await run(env, 'DELETE FROM product_images WHERE product_id=?', pid);
            x.img = '';
          }
          await run(env, `INSERT INTO products(id,n,b,pr,old,d,c,tag,img,stock,size,thickness,count,
            material,lube,expiry,active,pos) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET n=excluded.n,b=excluded.b,pr=excluded.pr,old=excluded.old,
            d=excluded.d,c=excluded.c,tag=excluded.tag,img=excluded.img,stock=excluded.stock,
            size=excluded.size,thickness=excluded.thickness,count=excluded.count,
            material=excluded.material,lube=excluded.lube,expiry=excluded.expiry,active=excluded.active`,
            x.id, x.n, x.b || '', Number(x.pr) || 0, Number(x.old) || 0,
            x.d || '', x.c || '', x.tag || '', x.img || '', Number(x.stock) || 0,
            x.size || '', x.thickness || '', x.count || '', x.material || '',
            x.lube || '', x.expiry || '', x.active === 0 ? 0 : 1, Number(x.pos) || 0);
          /* اگر کالا از ناموجود به موجود برگشت، به منتظرها خبر بده. */
          if ((Number(x.stock) || 0) > 0)
            ctx.waitUntil(tellRestock(env, pid).catch(() => {}));
          return json({ ok: true });
        }
        if (p.startsWith('/api/admin/products/') && m === 'DELETE') {
          const pid = decodeURIComponent(p.split('/')[4]);
          await run(env, 'DELETE FROM products WHERE id=?', pid);
          await run(env, 'DELETE FROM product_images WHERE product_id=?', pid);
          return json({ ok: true });
        }

        if (p === '/api/admin/categories' && m === 'POST') {
          const list = body.categories || [];
          const stmts = [env.DB.prepare('DELETE FROM categories')];
          list.forEach((c, i) => stmts.push(env.DB
            .prepare('INSERT INTO categories(id,name,sub,acc,tint,pos) VALUES(?,?,?,?,?,?)')
            .bind(c.id, c.name, c.sub || '', c.acc || '#E0164B', c.tint || '#FFE6EC', i)));
          await env.DB.batch(stmts);
          return json({ ok: true });
        }

        if (p === '/api/admin/menu' && m === 'POST') {
          const list = body.menu || [];
          const stmts = [env.DB.prepare('DELETE FROM menu')];
          list.forEach((mi, i) => {
            const id = mi.id || crypto.randomUUID();
            stmts.push(env.DB.prepare('INSERT INTO menu(id,label,href,hot,parent,pos) VALUES(?,?,?,?,?,?)')
              .bind(id, mi.label, mi.href, mi.hot ? 1 : 0, null, i));
            (mi.kids || []).forEach((k, j) => stmts.push(env.DB
              .prepare('INSERT INTO menu(id,label,href,hot,parent,pos) VALUES(?,?,?,?,?,?)')
              .bind(k.id || crypto.randomUUID(), k.label, k.href, 0, id, j)));
          });
          await env.DB.batch(stmts);
          return json({ ok: true });
        }

        if (p.startsWith('/api/admin/orders/') && m === 'PATCH') {
          const oid = p.split('/')[4];
          const before = await one(env, 'SELECT status, tracking, phone, invoice FROM orders WHERE id=?', oid);
          await run(env, 'UPDATE orders SET status=COALESCE(?,status), tracking=COALESCE(?,tracking) WHERE id=?',
            body.status ?? null, body.tracking ?? null, oid);

          /* لحظه‌ای که مشتری بیشترین کنجکاوی را دارد همین است، پس اگر
             به ربات پیام داده باشد خبرش می‌کنیم. */
          const newStatus = body.status ?? before?.status;
          /* اعتباری که پای این سفارش خرج شده بود، با لغو شدنش برمی‌گردد */
          if (newStatus === 'لغو شده' && before?.status !== 'لغو شده')
            await refundCredit(env, oid).catch(() => {});
          const newTrack = body.tracking ?? before?.tracking;
          const changed = before && (newStatus !== before.status || newTrack !== before.tracking);
          if (changed && before.phone) {
            const NOTE = {
              'در حال آماده‌سازی': '📦 سفارشت در حال آماده‌سازیه.',
              'ارسال شده': '🚚 سفارشت ارسال شد.',
              'تحویل شده': '✅ سفارشت تحویل داده شد. ممنون از خریدت!',
              'لغو شده': '❌ سفارشت لغو شد.'
            };
            const head = NOTE[newStatus];
            if (head) ctx.waitUntil((async () => {
              const c = await one(env, 'SELECT * FROM bot_chats WHERE phone=? AND role=?',
                before.phone, 'customer');
              if (!c) return;
              /* بعد از تحویل، بهترین وقت برای پرسیدن نظر است. لینک امضا
                 می‌شود تا بدون ورود هم بشود نظر داد و نشانِ «خریدار»
                 بگیرد. متنِ پیام نام کالا را نمی‌گوید — مثل بقیهٔ
                 یادآورها، چون ممکن است کسی گوشی را دست بگیرد. */
              let ask = '';
              if (newStatus === 'تحویل شده') {
                try {
                  const base = env.PUBLIC_HOST ? `https://${env.PUBLIC_HOST}` : `${url.protocol}//${url.host}`;
                  const t = await sign(env, { rev: oid }, 24 * 30);
                  ask = `\n\nاگر چند لحظه وقت داری، نظرت دربارهٔ خریدت را بنویس — ` +
                        `به بقیه خیلی کمک می‌کند:\n${base}/?r=${encodeURIComponent(t)}`;
                } catch (e) { /* نشد؟ همان تشکر برود */ }
              }
              await botCall(env, c.platform, 'sendMessage', {
                chat_id: c.chat_id, parse_mode: 'HTML',
                text: `${head}\nفاکتور <code>${faNum(before.invoice || oid)}</code>` +
                      (newStatus === 'ارسال شده' && newTrack
                        ? `\nکد رهگیری پستی: <code>${newTrack}</code>` : '') + ask
              });
            })().catch(e => console.log('notify', e.message)));
          }
          if (body.paid) { ctx.waitUntil(markPaid(env, oid, 'تأیید از پنل').catch(() => {})); }
          else if (body.paid === 0)
            await run(env, 'UPDATE orders SET paid=0, paid_at=NULL WHERE id=?', oid);
          return json({ ok: true });
        }

        if (p === '/api/admin/articles' && m === 'POST') {
          const a = body, id = a.id || crypto.randomUUID();
          await run(env, `INSERT INTO articles(id,slug,title,excerpt,body,cover,created,published)
            VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,
            title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,
            cover=excluded.cover,published=excluded.published`,
            id, a.slug || id, a.title, a.excerpt || '', a.body || '', a.cover || '',
            a.created || Date.now(), a.published === 0 ? 0 : 1);
          return json({ ok: true, id });
        }
        if (p.startsWith('/api/admin/articles/') && m === 'DELETE') {
          await run(env, 'DELETE FROM articles WHERE id=?', p.split('/')[4]);
          return json({ ok: true });
        }

        if (p === '/api/admin/pages' && m === 'POST') {
          await run(env, `INSERT INTO pages(slug,title,body,updated) VALUES(?,?,?,?)
            ON CONFLICT(slug) DO UPDATE SET title=excluded.title,body=excluded.body,updated=excluded.updated`,
            body.slug, body.title, body.body || '', Date.now());
          return json({ ok: true });
        }

        if (p === '/api/admin/reviews' && m === 'POST') {
          const id = Number(body.id) || 0;
          if (body.delete) { await run(env, 'DELETE FROM reviews WHERE id=?', id); return json({ ok: true }); }
          await run(env, 'UPDATE reviews SET published=? WHERE id=?', body.published ? 1 : 0, id);
          return json({ ok: true });
        }

        if (p === '/api/admin/questions' && m === 'POST') {
          const id = Number(body.id) || 0;
          if (!id) return bad('شناسه لازم است');
          if (body.delete) { await run(env, 'DELETE FROM questions WHERE id=?', id); return json({ ok: true }); }
          const a = String(body.a || '').trim().slice(0, 1200);
          await run(env, `UPDATE questions SET a=?, answered=?, published=? WHERE id=?`,
            a, a ? 1 : 0, body.publish ? 1 : 0, id);
          return json({ ok: true });
        }

        if (p === '/api/admin/article-products' && m === 'POST') {
          const slug = String(body.slug || '').trim();
          if (!slug) return bad('نشانی مقاله لازم است');
          const ids = (Array.isArray(body.ids) ? body.ids : []).slice(0, 6)
            .map(x => String(x)).filter(Boolean).join(',');
          await run(env, `INSERT INTO article_products(slug,ids) VALUES(?,?)
            ON CONFLICT(slug) DO UPDATE SET ids=excluded.ids`, slug, ids);
          return json({ ok: true });
        }

        if (p === '/api/admin/coupons' && m === 'POST') {
          const code = String(body.code || '').trim().toUpperCase().replace(/\s+/g, '');
          if (!/^[A-Z0-9_-]{3,24}$/.test(code))
            return bad('کد باید ۳ تا ۲۴ نویسه و فقط حروف انگلیسی، عدد یا خط تیره باشد');
          const kind = body.kind === 'amount' ? 'amount' : 'percent';
          const value = Math.max(0, Math.floor(Number(body.value) || 0));
          if (!value) return bad('مقدار تخفیف را بنویس');
          if (kind === 'percent' && value > 90) return bad('درصد تخفیف بیشتر از ۹۰ نمی‌شود');
          await run(env, `INSERT INTO coupons(code,kind,value,min_total,max_uses,used,expires,active,created)
            VALUES(?,?,?,?,?,COALESCE((SELECT used FROM coupons WHERE code=?),0),?,?,?)
            ON CONFLICT(code) DO UPDATE SET kind=excluded.kind, value=excluded.value,
              min_total=excluded.min_total, max_uses=excluded.max_uses,
              expires=excluded.expires, active=excluded.active`,
            code, kind, value,
            Math.max(0, Math.floor(Number(body.minTotal) || 0)),
            Math.max(0, Math.floor(Number(body.maxUses) || 0)),
            code,
            Math.max(0, Math.floor(Number(body.expires) || 0)),
            body.active === false ? 0 : 1,
            Date.now());
          return json({ ok: true, code });
        }

        if (p.startsWith('/api/admin/coupons/') && m === 'DELETE') {
          await run(env, 'DELETE FROM coupons WHERE code=?',
            decodeURIComponent(p.split('/')[4]).toUpperCase());
          return json({ ok: true });
        }

        /* آمار بازدید — همه از دیتابیس خودمان، بدون سرویس بیرونی. */
        if (p === '/api/admin/stats') {
          const days = Math.min(90, Math.max(7, Number(url.searchParams.get('days')) || 30));
          const from = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
          return json({
            /* رویدادهای قیف با step_ شروع می‌شوند و جزو بازدید نیستند؛
               اگر اینجا کنارشان نگذاریم، آمار بازدید الکی بالا می‌رود. */
            byDay: await all(env, `SELECT day, SUM(n) v FROM visits
              WHERE day>=? AND kind NOT LIKE 'step\\_%' ESCAPE '\\'
              GROUP BY day ORDER BY day`, from),
            byKind: await all(env, `SELECT kind, SUM(n) v FROM visits
              WHERE day>=? AND kind NOT LIKE 'step\\_%' ESCAPE '\\'
              GROUP BY kind ORDER BY v DESC`, from),
            funnel: {
              seen: (await one(env, `SELECT COALESCE(SUM(n),0) v FROM visits
                WHERE day>=? AND kind='home'`, from))?.v || 0,
              cart: (await one(env, `SELECT COALESCE(SUM(n),0) v FROM visits
                WHERE day>=? AND kind='step_cart'`, from))?.v || 0,
              checkout: (await one(env, `SELECT COALESCE(SUM(n),0) v FROM visits
                WHERE day>=? AND kind='step_checkout'`, from))?.v || 0,
              ordered: (await one(env, `SELECT COUNT(*) v FROM orders
                WHERE date(created/1000,'unixepoch')>=?`, from))?.v || 0
            },
            /* سفارش‌ها به تفکیک منبع: هر خرید از کدام لینک یا کدام
               ارجاع‌دهنده آمده، با درآمدش. سفارش‌های قدیمی‌تر از این
               قابلیت منبع ندارند و زیر «نامشخص» جمع می‌شوند. */
            bySource: await all(env, `SELECT COALESCE(NULLIF(s.source,''),'نامشخص') src,
              COUNT(*) n, COALESCE(SUM(o.total),0) rev
              FROM orders o LEFT JOIN order_source s ON s.order_id = o.id
              WHERE date(o.created/1000,'unixepoch')>=?
              GROUP BY src ORDER BY n DESC LIMIT 20`, from),
            topProducts: await all(env, `SELECT v.key AS k, SUM(v.n) v, p.n AS name
              FROM visits v LEFT JOIN products p ON p.id = v.key
              WHERE v.day>=? AND v.kind='product' GROUP BY v.key ORDER BY v DESC LIMIT 12`, from),
            orders: await all(env, `SELECT date(created/1000,'unixepoch') day, COUNT(*) n,
              COALESCE(SUM(total),0) rev FROM orders
              WHERE date(created/1000,'unixepoch')>=? GROUP BY day ORDER BY day`, from),
            couponUse: await all(env, `SELECT code, COUNT(*) n, COALESCE(SUM(amount),0) sum
              FROM order_discounts GROUP BY code ORDER BY n DESC LIMIT 12`)
          });
        }

        /* اگر یک گفتگو اضافی ثبت شده باشد، هر پیام مدیر دوبار می‌رسد.
           این همان را برمی‌دارد — چه در ربات ثبت شده باشد چه در تنظیمات. */
        if (p === '/api/admin/botchat/remove' && m === 'POST') {
          const pf = body.platform === 'bale' ? 'bale' : 'telegram';
          const id = String(body.chat || '').trim();
          if (!id) return bad('شناسهٔ گفتگو نیامده');
          await run(env, 'DELETE FROM bot_chats WHERE platform=? AND chat_id=? AND role=?',
            pf, id, 'admin');
          const key = pf === 'telegram' ? 'tgChat' : 'baleChat';
          if (String(await getSetting(env, key, '')).trim() === id) await setSetting(env, key, '');
          const envId = String((pf === 'telegram' ? env.TELEGRAM_CHAT_ID : env.BALE_CHAT_ID) || '').trim();
          /* متغیر سرور از اینجا پاک نمی‌شود؛ باید در کلادفلر برداشته شود. */
          return json({ ok: true, stillInEnv: envId === id, list: await adminChatList(env) });
        }

        if (p === '/api/admin/settings' && m === 'POST') {
          for (const [k, v] of Object.entries(body)) await setSetting(env, k, v);
          return json({ ok: true });
        }

        if (p.startsWith('/api/admin/users/') && m === 'DELETE') {
          await run(env, 'DELETE FROM users WHERE phone=?', decodeURIComponent(p.split('/')[4]));
          return json({ ok: true });
        }

        if (p === '/api/admin/restore' && m === 'POST') {
          /* عبارت تأیید را خودِ مدیر باید تایپ کند، تا کلیک اشتباهی
             کلِ فروشگاه را بازننویسد. */
          if (String(body.confirm || '').trim() !== 'بازگردانی')
            return bad('برای بازگرداندن باید عبارت تأیید را دقیق بنویسید.', 400);
          const rl = await rateLimit(env, 'restore:' + clientIp(req), 3, 3600);
          if (!rl.ok) return tooMany(rl);
          try {
            const r = await restoreBackup(env, body.backup, { skipSafety: !!body.force });
            ctx.waitUntil(notifyAdmins(env,
              '♻️ <b>پشتیبان بازگردانده شد</b>\n' +
              r.restored.map(x => `• ${esc(x.table)}: ${faNum(x.rows)} ردیف`).join('\n') +
              (r.at ? `\n\nاز نسخهٔ ${esc(r.at)}` : '')).catch(() => {}));
            return json({ ok: true, ...r });
          } catch (e) { return bad(e.message, 400); }
        }

        if (p === '/api/admin/backup' && m === 'POST') {
          const r = await runBackup(env);
          const okCount = r.sent.filter(x => x.ok).length;
          if (!okCount) return bad('پشتیبان ساخته شد ولی فرستاده نشد. اول /admin را در ربات بفرستید.', 502);
          return json({ ok: true, size: r.size, sent: okCount });
        }

        if (p === '/api/admin/report') {
          return json({
            totals: await one(env, 'SELECT COUNT(*) n, COALESCE(SUM(total),0) rev FROM orders'),
            byCity: await all(env, 'SELECT city k, SUM(total) v, COUNT(*) n FROM orders GROUP BY city ORDER BY v DESC'),
            byMethod: await all(env, 'SELECT method_name k, SUM(total) v, COUNT(*) n FROM orders GROUP BY method_name ORDER BY v DESC'),
            byCat: await all(env, 'SELECT c k, SUM(pr*q) v, SUM(q) n FROM order_items GROUP BY c ORDER BY v DESC'),
            topProducts: await all(env, 'SELECT n k, SUM(q) qty, SUM(pr*q) v FROM order_items GROUP BY n ORDER BY qty DESC LIMIT 12'),
            byDay: await all(env, `SELECT date(created/1000,'unixepoch') k, SUM(total) v, COUNT(*) n
              FROM orders GROUP BY k ORDER BY k DESC LIMIT 30`),
            users: await one(env, 'SELECT COUNT(*) n FROM users'),
            ratings: await all(env, 'SELECT rating k, COUNT(*) n FROM feedback GROUP BY rating')
          });
        }
      }

      return bad('مسیر پیدا نشد', 404);
    } catch (e) {
      return bad('خطای سرور: ' + e.message, 500);
    }
  }
};

export default worker;
