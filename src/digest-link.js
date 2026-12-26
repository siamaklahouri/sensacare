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
  /* کد از crypto می‌آید نه از Math.random: این کد اجازهٔ وصل‌شدن به
     خبرهای یک کارتابل است و حدس‌زدنی نباید باشد. */
  const rnd = [...crypto.getRandomValues(new Uint8Array(10))]
    .map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
  const code = PAIR_PREFIX + rnd;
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

