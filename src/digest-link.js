/* ---------- وصل‌کردنِ خبرهای کارتابل به پیام‌رسان ----------

   صاحبِ کارتابل نباید «شناسهٔ عددیِ گفتگو» را از جایی پیدا کند و در
   کادری بچسباند؛ کسی که بداند آن عدد کجاست، اصلاً به این دکمه نیاز
   ندارد. پس کار برعکس می‌شود: کارتابل یک کدِ یک‌بارمصرف می‌سازد، لینکِ
   «/start <کد>» را باز می‌کند، و خودِ ربات است که می‌گوید این گفتگو
   مالِ کیست.

   همان راهی است که ورودِ با ربات در فروشگاه و در SLTech از آن می‌آید؛
   این‌جا فقط پیشوندِ کد فرق می‌کند تا کدِ خبرها با کدِ ورود قاطی نشود.

   سه تصمیم:

   یک) کد ده دقیقه بیشتر زنده نیست و با اولین استفاده مصرف می‌شود. یک
   کدِ همیشگی یعنی هرکس آن را ببیند می‌تواند خبرهای کارتابلِ دیگری را
   به گفتگوی خودش وصل کند.

   دو) گفتگوی وصل‌شده در settings می‌نشیند، نه در cfgِ کارتابل. cfg را
   ادمین می‌نویسد و با هر ذخیره‌اش بازنویسی می‌شود؛ این یکی را خودِ
   کاربر وصل کرده و نباید با یک «ذخیره» در پنل بپرد. ضمناً سه کارتابلِ
   داخلِ کد هم ممکن است ردیفی در جدول نداشته باشند.

   سه) خودِ کاربر می‌تواند قطعش کند. هر چیزی که کاربر روشن می‌کند باید
   از همان‌جا خاموش هم بشود. */

import { getSetting, setSetting, all, run } from './kartabl.js';
import { slLoginOptions, SL_PF } from './sltech-bot.js';

/* پیشوندِ کدهای خبر. رباتِ SLTech کدهای ورود را با «sl» می‌شناسد، پس
   این یکی باید جدا باشد وگرنه هر کدام کدِ آن یکی را هم می‌پذیرفت. */
export const PAIR_PREFIX = 'kd';
const PAIR_TTL = 10 * 60 * 1000;
const PAIR_KEY = n => 'dpair:' + n;
const CHAT_KEY = slug => 'dchat:' + String(slug || '');

/* کد از crypto می‌آید نه از Math.random: این کدها اجازهٔ وصل‌شدن به
   خبرهای یک کارتابل‌اند و حدس‌زدنی نباید باشند. */
const rand = () => [...crypto.getRandomValues(new Uint8Array(10))]
  .map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
/* بیشتر از این گفتگو برای یک کارتابل یعنی چیزی غلط است، نه چیزی لازم:
   کسی سه چهار دستگاه دارد، نه بیست تا. */
const MAX_CHATS = 6;

const now = () => Date.now();

/* کدام پیام‌رسان‌ها آمادهٔ وصل‌شدن‌اند. هیچ کدی نمی‌سازد و همین مهم
   است: صفحه این را در هر بار باز شدن می‌پرسد، و نسخهٔ اولِ این فایل
   همان‌جا یک کد هم می‌ساخت — یعنی هر باز شدنِ کارتابل یک ردیفِ
   مصرف‌نشده در تنظیمات. */
export async function pairReady(env) {
  const opts = await slLoginOptions(env);
  const out = {};
  for (const k of Object.keys(opts)) out[k] = true;
  return { ok: !!Object.keys(out).length, bots: out,
           error: Object.keys(out).length ? '' : 'هنوز رباتی برای سایت تنظیم نشده.' };
}

/* ---------- ساختنِ کد و لینک‌ها ---------- */
export async function pairLinks(env, panel) {
  const opts = await slLoginOptions(env);
  const kinds = Object.keys(opts);
  if (!kinds.length) return { ok: false, error: 'هنوز رباتی برای سایت تنظیم نشده.', links: {} };
  const code = PAIR_PREFIX + rand();
  await setSetting(env, PAIR_KEY(code), { slug: panel.slug, at: now() });
  const links = {};
  if (opts.telegram) links.telegram = `https://t.me/${opts.telegram}?start=${code}`;
  if (opts.bale) links.bale = `https://ble.ir/${opts.bale}?start=${code}`;
  return { ok: true, code, links, ttl: PAIR_TTL };
}

/* ---------- ربات کد را آورد ----------
   خروجی یک متن است: همان چیزی که ربات باید همان‌جا جواب بدهد. null
   یعنی این کد مالِ خبرها نیست و رباتْ باید به کارِ بعدی‌اش برسد. */
export async function takePairCode(env, code, kind, chat) {
  const c = String(code || '').trim();
  if (!c.toLowerCase().startsWith(PAIR_PREFIX)) return null;
  const row = await getSetting(env, PAIR_KEY(c), null);
  if (!row || !row.slug) return 'این کد معتبر نیست. از خودِ کارتابل دوباره روی «وصل‌کردن» بزنید.';
  /* مصرف‌شدن پیش از هر کارِ دیگری: اگر دو پیام با یک کد برسد، فقط
     اولی باید بنشیند. */
  await run(env, 'DELETE FROM settings WHERE k=?', PAIR_KEY(c)).catch(() => {});
  if (now() - Number(row.at || 0) > PAIR_TTL)
    return 'این کد منقضی شده. از کارتابل یک کدِ تازه بگیرید.';
  const pf = SL_PF[kind] || kind;
  const list = (await getSetting(env, CHAT_KEY(row.slug), null)) || [];
  const kept = Array.isArray(list) ? list.filter(x => x && !(x.pf === pf && String(x.chat) === String(chat))) : [];
  kept.push({ pf, kind, chat: String(chat), at: now() });
  await setSetting(env, CHAT_KEY(row.slug), kept.slice(-MAX_CHATS));
  return 'وصل شد ✅\n\nاز فردا صبح، کارهای همان روز، جلسه‌ها و کارهای ' +
         'عقب‌افتادهٔ کارتابل همین‌جا برایتان می‌آید.\n\n' +
         'هر وقت نخواستید، از خودِ کارتابل در بخشِ تنظیمات قطعش کنید.';
}

/* ---------- گفتگوهای وصل‌شدهٔ یک کارتابل ---------- */
export async function pairedChats(env, slug) {
  const list = await getSetting(env, CHAT_KEY(slug), null);
  return Array.isArray(list) ? list.filter(x => x && x.chat) : [];
}

export async function unpair(env, slug, chat = '') {
  const list = await pairedChats(env, slug);
  const kept = chat ? list.filter(x => String(x.chat) !== String(chat)) : [];
  if (kept.length) await setSetting(env, CHAT_KEY(slug), kept);
  else await run(env, 'DELETE FROM settings WHERE k=?', CHAT_KEY(slug)).catch(() => {});
  return kept.length;
}

/* کدهای مصرف‌نشده برای همیشه می‌مانند اگر کسی پاکشان نکند. ده دقیقه
   عمرشان است و این‌جا هر چه از آن گذشته برداشته می‌شود. */
/* ---------- دکمهٔ قطع و وصل، داخلِ خودِ پیام ----------
   «چطور قطعش کنم؟» سؤالی است که سرِ هر پیامِ خودکار پیش می‌آید، و
   جوابش نباید «برو به تنظیماتِ کارتابل» باشد: آدمی که صبح در تلگرام
   پیام را می‌بیند، همان‌جا می‌خواهد تمامش کند.

   قطع آسان است و خطری هم ندارد: شناسهٔ گفتگو را از خودِ تلگرام
   می‌گیریم، نه از دکمه. پس بدترین کاری که یک دکمهٔ دست‌کاری‌شده
   می‌کند این است که گفتگوی خودِ فرستنده را — که اصلاً وصل نیست —
   قطع کند.

   وصلِ دوباره فرق دارد: اگر دکمه خودِ نامِ کارتابل را با خود می‌برد،
   هر کسی که آن نام را بداند می‌توانست گفتگوی خودش را به خلاصهٔ آن
   کارتابل وصل کند. پس دکمه یک نشانهٔ تصادفی می‌برد که سرور ساخته و
   فقط همان گفتگو را برمی‌گرداند. */
const BACK_PREFIX = 'db';
const BACK_TTL = 30 * 864e5;
const backKey = tok => 'dback:' + tok;

export const OFF_DATA = slug => 'dgoff:' + slug;
export const ON_DATA = tok => 'dgon:' + tok;
/* «نمایشِ کامل» و «انجام شد».

   تا امروز تنها دکمهٔ زیرِ خلاصه «قطع» بود — یعنی تنها کاری که کاربر
   از داخلِ پیام می‌توانست بکند، خاموش‌کردنش بود. پیام می‌گفت «۳ کارِ
   امروز» و برای تیک‌زدنِ همان سه‌تا باید پنل باز می‌شد.

   دو دکمهٔ تازه این را برعکس می‌کنند:

   • «نمایشِ کامل» همان خلاصه را بی‌خلاصه‌سازی می‌فرستد، برای وقتی
     «و ۱۱ موردِ دیگر» نوشته شده و آدم می‌خواهد آن یازده‌تا را ببیند.
   • «انجام شد» وظیفه را در خودِ کارتابل تیک می‌زند.

   شناسهٔ وظیفه rid است — همان چیزی که خودِ صفحه موقعِ ساختنِ ردیف
   می‌گذارد (t-xxxxxxxx). شمارهٔ ردیف به‌درد نمی‌خورد: با هر افزودن و
   حذف جابه‌جا می‌شود و دکمه کارِ دیگری را تیک می‌زد.

   callback_data در تلگرام ۶۴ بایت بیشتر نمی‌گیرد؛ «dgdone:<slug>:<rid>»
   با نامِ کارتابل و rid خیلی زیرِ آن می‌ماند. */
export const FULL_DATA = slug => 'dgfull:' + slug;
export const DONE_DATA = (slug, rid) => 'dgdone:' + slug + ':' + rid;

/* دکمه‌های زیرِ پیامِ خلاصه.

   `todo` فهرستِ کارهای تیک‌نخوردهٔ امروز و عقب‌افتاده است، هر کدام
   {rid, task}. هر کدام یک ردیفِ خودش می‌گیرد: نامِ وظیفه بلند است و
   دو دکمه در یک ردیف هر دو را بریده نشان می‌دهد.

   بیشتر از این تعداد دکمه، پیام را به فهرستی از دکمه تبدیل می‌کند.
   چهارتا همان عددی است که خودِ خلاصه هم نشان می‌دهد (SHOW). */
const MAX_DONE = 4;

export function digestButtons(slug, opts) {
  const o = opts || {};
  const rows = [];
  for (const it of (o.todo || []).slice(0, MAX_DONE)) {
    if (!it || !it.rid) continue;
    const name = String(it.task || '').trim() || 'بی‌عنوان';
    rows.push([{ text: '✅ ' + (name.length > 28 ? name.slice(0, 27) + '…' : name),
                 callback_data: DONE_DATA(slug, it.rid) }]);
  }
  if (o.more) rows.push([{ text: '📋 نمایشِ کامل', callback_data: FULL_DATA(slug) }]);
  rows.push([{ text: '🔕 قطعِ خلاصهٔ روزانه', callback_data: OFF_DATA(slug) }]);
  return { inline_keyboard: rows };
}

/* دکمهٔ قطع، تنها. برای پیامی که فهرستِ کار ندارد. */
export const offButton = slug => ({
  inline_keyboard: [[{ text: '🔕 قطعِ خلاصهٔ روزانه', callback_data: OFF_DATA(slug) }]]
});

export async function digestOff(env, slug, kind, chat) {
  const had = (await pairedChats(env, slug)).some(
    c => String(c.chat) === String(chat) && (c.kind || 'telegram') === kind);
  if (!had) return { ok: false, token: '' };
  await unpair(env, slug, chat);
  const tok = BACK_PREFIX + rand();
  await setSetting(env, backKey(tok),
    { slug, kind, chat: String(chat), exp: Date.now() + BACK_TTL });
  return { ok: true, token: tok };
}

export async function digestOn(env, token, kind, chat) {
  const row = await getSetting(env, backKey(token), null);
  if (!row || typeof row !== 'object') return { ok: false, slug: '' };
  /* نشانه فقط همان گفتگویی را برمی‌گرداند که برایش ساخته شده. */
  if (String(row.chat) !== String(chat) || row.kind !== kind) return { ok: false, slug: '' };
  if (!(Number(row.exp) > Date.now())) {
    await run(env, 'DELETE FROM settings WHERE k=?', backKey(token));
    return { ok: false, slug: '' };
  }
  const chats = await pairedChats(env, row.slug);
  if (!chats.some(c => String(c.chat) === String(chat)))
    await setSetting(env, CHAT_KEY(row.slug),
      chats.concat([{ kind, chat: String(chat), at: Date.now() }]).slice(-MAX_CHATS));
  return { ok: true, slug: row.slug };
}

export async function prunePairCodes(env) {
  const rows = await all(env, "SELECT k, v FROM settings WHERE k LIKE 'dpair:%'").catch(() => []);
  let n = 0;
  for (const r of (rows || [])) {
    let at = 0;
    try { at = Number(JSON.parse(r.v).at) || 0; } catch { at = 0; }
    if (!at || now() - at > PAIR_TTL) {
      await run(env, 'DELETE FROM settings WHERE k=?', r.k).catch(() => {});
      n++;
    }
  }
  return n;
}

