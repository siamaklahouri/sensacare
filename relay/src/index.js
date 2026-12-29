/* ==================== رلهٔ تلگرام ====================
   سرورِ ایرانی به api.telegram.org راه ندارد (سنجیده شد: صفر). این
   ورکرِ کوچک روی کلادفلر می‌ماند و فقط همین یک کار را می‌کند: پیام‌ها
   را رد می‌کند. نه دیتابیسی دارد، نه چیزی نگه می‌دارد.

   دو جهت دارد، چون ارتباطِ ربات دوطرفه است:

   ۱) از سایت به تلگرام — «پشتیبان را بفرست»، «به این کاربر جواب بده»
      سایت:   TG_BASE/bot<توکن>/<متد>
      رله:    api.telegram.org/bot<توکن>/<متد>
      مسیرِ /tg/<رمز> جلویش می‌آید تا این ورکر پروکسیِ باز نشود.

   ۲) از تلگرام به سایت — کسی به ربات پیام می‌دهد
      تلگرام: <آدرسِ رله>/api/sl/bot/telegram?s=…
      رله:    <آدرسِ سایت>/api/sl/bot/telegram?s=…
      این جهت رمزِ جداگانه نمی‌خواهد: فقط همان یک مسیر را رد می‌کند و
      خودِ سایت درستیِ ?s= را می‌سنجد؛ یعنی چیزی که این‌جا رد شود، آن‌جا
      دوباره بررسی می‌شود.

   اگر تلگرام مستقیم به سرورِ ایران برسد، جهتِ دوم لازم نیست و وب‌هوک
   را می‌شود مستقیم روی خودِ سایت گذاشت. این‌جا هست تا اگر نرسید،
   راهِ دیگری لازم نشود. */

/* مقایسهٔ رمز بدونِ نشت دادنِ طولِ تطابق. */
function sameSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || !a.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/* هدرهایی که نباید رد شوند: یا مالِ اتصالِ قبلی‌اند یا مالِ کلادفلر.

   content-length هم این‌جاست، و دلیلش را پایین نوشته‌ام. */
const DROP = /^(host|connection|keep-alive|content-length|transfer-encoding|upgrade|expect|cf-|x-forwarded-|x-real-ip)/i;

function fwdHeaders(h) {
  const out = new Headers();
  for (const [k, v] of h) if (!DROP.test(k)) out.set(k, v);
  return out;
}

/* بزرگ‌ترین چیزی که رد می‌کنیم. سقفِ خودِ تلگرام برای فایل ۵۰
   مگابایت است؛ این کمی بالاتر، تا جوابِ «زیادی بزرگ» از خودِ تلگرام
   بیاید نه از این‌جا. */
const MAX_BODY = 56 * 1024 * 1024;

/* بدنه را یک‌جا می‌خوانیم، نه جریانی.

   این از یک خرابیِ واقعی درآمد و دو روز طول کشید تا پیدا شود:
   پشتیبانِ کارتابل‌ها به تلگرام نمی‌رسید. هر چیزِ بی‌بدنه سالم رد
   می‌شد — getMe جواب می‌داد، وب‌هوک درست بود، botcheck می‌گفت «هیچ
   ایرادی پیدا نشد» — ولی هر POSTی که بدنه داشت، حتی ۶۴ کیلوبایت،
   بعد از حدود ۱۵ ثانیه با ECONNRESET می‌افتاد.

   آن ۱۵ ثانیه سرنخ بود: فیلترینگ سرِ یک حجم می‌برد، نه سرِ یک زمان.
   چیزی منتظر مانده بود.

   و منتظرماندن از این می‌آمد: بدنه به‌صورت جریان (req.body) جلو
   فرستاده می‌شد، ولی Content-Lengthِ درخواستِ ورودی هم دست‌نخورده
   با آن می‌رفت. این دو با هم نمی‌خوانند — جریان یعنی «طولش را از
   پیش نمی‌دانم» و Content-Length یعنی «دقیقاً این‌قدر است». آن‌طرف
   منتظرِ بدنه‌ای می‌ماند که هیچ‌وقت به شکلِ درست تمام نمی‌شود.

   حالا بدنه کامل خوانده می‌شود و خودِ fetch طولِ درست را می‌گذارد —
   همان کاری که curl می‌کرد و برای همین curl همیشه کار می‌کرد.

   هزینه‌اش نگه‌داشتنِ فایل در حافظه است. برای چند مگابایت در یک
   ورکر هیچ است، و سقفش پایین‌تر از حافظهٔ ورکر بسته شده. */
async function pass(req, target) {
  const bodyless = req.method === 'GET' || req.method === 'HEAD';
  const headers = fwdHeaders(req.headers);
  let body;
  if (!bodyless) {
    /* سقف پیش از خواندن سنجیده می‌شود، نه بعدش: اگر بعد از
       arrayBuffer() بسنجیم، فایلِ بیش از حد بزرگ را اول در حافظه
       ریخته‌ایم و همان‌جا ورکر می‌ترکد. */
    const said = Number(req.headers.get('content-length') || 0);
    if (said > MAX_BODY) return no('body too large', 413);
    body = await req.arrayBuffer();
    if (body.byteLength > MAX_BODY) return no('body too large', 413);
  }
  return fetch(target, { method: req.method, headers, body });
}

const no = (msg, code = 404) =>
  new Response(msg, { status: code, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;

    /* ---------- زنده‌ای؟ ---------- */
    if (p === '/' || p === '/health')
      return new Response('relay ok', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

    /* ---------- ۱) سایت → تلگرام ---------- */
    const out = p.match(/^\/tg\/([^/]+)\/(bot.+)$/);
    if (out) {
      if (!sameSecret(decodeURIComponent(out[1]), env.RELAY_SECRET || ''))
        return no('forbidden', 403);
      return pass(req, 'https://api.telegram.org/' + out[2] + url.search);
    }

    /* ---------- ۲) تلگرام → سایت ----------
       دو سایت پشتِ این رله‌اند و هر کدام مسیرِ وب‌هوکِ خودش را دارد:
       «/api/sl/bot/…» مالِ sltech.ir است و «/api/bot/…» مالِ
       sensacare.ir. ترتیبِ این دو شرط مهم است — «/api/bot/» پیشوندِ
       آن یکی نیست، ولی اگر روزی کسی جایشان را عوض کند، مسیرِ
       اس‌ال‌تک هم به فروشگاه می‌رفت. پس دقیق‌ترش اول.

       SHOP_ORIGIN اگر تنظیم نشده باشد به ORIGIN برمی‌گردد: تا وقتی
       فروشگاه هنوز روی کلادفلر است، این مسیر اصلاً صدا زده نمی‌شود. */
    const to = p.startsWith('/api/sl/bot/') ? env.ORIGIN
             : p.startsWith('/api/bot/')    ? (env.SHOP_ORIGIN || env.ORIGIN)
             : null;
    if (to !== null) {
      if (!to) return no('origin not set', 503);
      return pass(req, to.replace(/\/+$/, '') + p + url.search);
    }

    return no('not found');
  },
};
