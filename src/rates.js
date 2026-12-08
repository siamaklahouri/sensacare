/* ==================== قیمتِ لحظه‌ایِ بازار ====================
   طلا، سکه، ارز و اونس — همان چیزی که آدم روز را با نگاه‌کردن به آن
   شروع می‌کند.

   سه تصمیم، و هر سه به‌خاطرِ درسی که یک بار گران تمام شد:

   یک) هیچ‌چیز در پس‌زمینه اجرا نمی‌شود. نه کرون، نه تایمرِ سرور.
       فقط وقتی کسی صفحه را باز کرده و خواسته، یک درخواست بیرون
       می‌رود. برنامه‌ای که خودش مدام بیرون را می‌زند، یک بار شبکهٔ
       همین مجموعه را خواباند و دیگر این کار را نمی‌کنیم.

   دوم) نتیجه روی خودِ سرور کش می‌شود. ده نفر هم که هم‌زمان باز
       کرده باشند، در هر بازهٔ TTL فقط یک درخواست بیرون می‌رود. پس
       تعدادِ کاربر هیچ ربطی به فشارِ بیرونی ندارد.

   سوم) اگر بیرون جواب نداد، آخرین قیمتِ سالم با سنِ خودش برمی‌گردد
       و صفحه می‌گوید «مالِ چند دقیقه پیش». خطای شبکه نباید بخشی را
       سفید کند.

   منبع: همان فیدی که خودِ tgju.org صفحه‌اش را با آن پر می‌کند.
   کلید نمی‌خواهد و عمومی است. */

const SRC = 'https://call.tgju.org/ajax.json';

/* کمتر از این فاصله، دوباره بیرون نمی‌رویم.

   صفحه هر ۵ ثانیه می‌پرسد، پس کش هم باید ۵ ثانیه باشد — وگرنه صفحه
   ده بار همان عددِ کش‌شده را می‌گیرد و «آنلاین» بودنش دروغ است.

   یعنی حداکثر دوازده درخواست در دقیقه به یک میزبان، و فقط تا وقتی
   کسی واقعاً آن بخش را باز گذاشته. این یک درخواستِ معمولیِ وب است،
   نه گشتِ شبکه؛ و مهم‌تر از عددش این است که «چه یک کارتابل باز باشد
   چه بیست‌تا» عوض نمی‌شود — کش روی سرور است، نه روی مرورگر. */
const TTL_MS = 5 * 1000;
/* بیرون که کُند شد، نباید درخواستِ کاربر معطل بماند. */
const TIMEOUT_MS = 8000;
/* قیمتِ کهنه‌تر از این دیگر نشان داده نمی‌شود — بهتر است بخش بگوید
   «نتوانستم بگیرم» تا این‌که عددِ دیروز را امروز نشان بدهد. */
const STALE_MAX_MS = 30 * 60 * 1000;

/* و خودِ فید هم ردیفِ مرده دارد: «zinc» در همین فید تاریخش ۲۰۲۱ است و
   همان عددِ چهار سال پیش را می‌دهد، بی‌آنکه چیزی بگوید. پس ردیفی که
   تاریخش از این کهنه‌تر باشد اصلاً نشان داده نمی‌شود — نبودنِ یک
   قیمت بهتر از قیمتِ دروغ است. */
const ROW_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/* چه چیزهایی و به چه ترتیبی. «rial: true» یعنی عددِ منبع ریال است و
   ما تومان نشان می‌دهیم؛ بقیه دلارِ جهانی‌اند و دست نمی‌خورند. */
const ROWS = [
  { k: 'price_dollar_rl', t: 'دلار آمریکا',      g: 'ارز',  rial: true },
  { k: 'price_eur',       t: 'یورو',             g: 'ارز',  rial: true },
  { k: 'price_gbp',       t: 'پوند انگلیس',      g: 'ارز',  rial: true },
  { k: 'price_aed',       t: 'درهم امارات',      g: 'ارز',  rial: true },
  { k: 'price_try',       t: 'لیر ترکیه',        g: 'ارز',  rial: true },

  { k: 'geram18',         t: 'طلای ۱۸ عیار',     g: 'طلا',  rial: true },
  { k: 'geram24',         t: 'طلای ۲۴ عیار',     g: 'طلا',  rial: true },
  { k: 'mesghal',         t: 'مثقال طلا',        g: 'طلا',  rial: true },
  { k: 'ons',             t: 'اونس جهانی',       g: 'طلا',  usd: true },
  { k: 'silver',          t: 'نقره (اونس)',      g: 'طلا',  usd: true },

  { k: 'sekee',           t: 'سکه امامی',        g: 'سکه',  rial: true },
  { k: 'sekeb',           t: 'سکه بهار آزادی',   g: 'سکه',  rial: true },
  { k: 'nim',             t: 'نیم‌سکه',          g: 'سکه',  rial: true },
  { k: 'rob',             t: 'ربع‌سکه',          g: 'سکه',  rial: true },
  { k: 'gerami',          t: 'سکه گرمی',         g: 'سکه',  rial: true },

  { k: 'crypto-bitcoin',  t: 'بیت‌کوین',          g: 'رمزارز', usd: true }
];

/* «2,920,000» → 2920000. منبع رشته می‌دهد و گاهی خالی. */
function num(v) {
  if (v == null) return null;
  const n = Number(String(v).replace(/[,\s]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/* کشِ درون‌حافظه‌ای. روی هر ایزوله یکی است و با هر استقرار تازه
   می‌شود — همان چیزی که می‌خواهیم. */
let CACHE = { at: 0, rows: null, src: null };
let INFLIGHT = null;

async function pull() {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(SRC, {
      signal: ctl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const cur = j && j.current;
    if (!cur) throw new Error('شکلِ داده عوض شده');

    const rows = [];
    for (const d of ROWS) {
      const x = cur[d.k];
      if (!x) continue;
      const p = num(x.p), ch = num(x.d);
      if (p == null) continue;
      /* ریال → تومان. تقسیم بر ده، چون همهٔ کارتابل تومان است و دو
         واحد روی یک صفحه، بدترین نوعِ اشتباه را می‌سازد. */
      /* ردیفِ مرده را رد کن (بالا، کنارِ ROW_MAX_AGE_MS). */
      const ts = x.ts ? Date.parse(String(x.ts).replace(' ', 'T') + 'Z') : NaN;
      if (Number.isFinite(ts) && Date.now() - ts > ROW_MAX_AGE_MS) continue;

      const div = d.rial ? 10 : 1;
      rows.push({
        k: d.k, t: d.t, g: d.g,
        unit: d.rial ? 'تومان' : 'دلار',
        p: p / div,
        d: ch == null ? null : ch / div,
        dp: typeof x.dp === 'number' ? x.dp : num(x.dp),
        dir: x.dt === 'high' ? 1 : (x.dt === 'low' ? -1 : 0),
        h: num(x.h) == null ? null : num(x.h) / div,
        l: num(x.l) == null ? null : num(x.l) / div,
        at: x.ts || null
      });
    }
    if (!rows.length) throw new Error('هیچ قیمتی خوانده نشد');
    CACHE = { at: Date.now(), rows, src: 'tgju' };
    return CACHE;
  } finally {
    clearTimeout(timer);
  }
}

/* یک درخواستِ بیرونی در هر لحظه. اگر ده نفر هم‌زمان بزنند، همه
   منتظرِ همان یکی می‌مانند و ده‌تا نمی‌شود. */
export async function getRates(force) {
  const age = Date.now() - CACHE.at;
  if (CACHE.rows && !force && age < TTL_MS)
    return { ok: true, cached: true, age, rows: CACHE.rows, at: CACHE.at };

  if (!INFLIGHT) {
    INFLIGHT = pull().catch(e => { throw e; }).finally(() => { INFLIGHT = null; });
  }
  try {
    const c = await INFLIGHT;
    return { ok: true, cached: false, age: 0, rows: c.rows, at: c.at };
  } catch (e) {
    /* بیرون نشد. آخرین قیمتِ سالم، اگر خیلی کهنه نیست. */
    const old = Date.now() - CACHE.at;
    if (CACHE.rows && old < STALE_MAX_MS)
      return { ok: true, cached: true, stale: true, age: old, rows: CACHE.rows,
               at: CACHE.at, note: 'آخرین قیمتِ گرفته‌شده' };
    return { ok: false, error: 'قیمت‌ها از بازار گرفته نشد: ' + (e && e.message ? e.message : 'خطای شبکه') };
  }
}

export const RATE_GROUPS = ['ارز', 'طلا', 'سکه', 'رمزارز'];
