/* ==================== پشتیبان با پیوند، نه با آپلود ====================

   اندازه‌ای که همه‌چیز را روشن کرد، از خودِ سرورِ تولید آمد:

     متن ✓ ۰٫۷s · ۱ک ✓ ۰٫۲s · ۸ک ✓ ۰٫۲s · ۶۴ک ✗ ۱۵٫۱s ECONNRESET

   هشت کیلوبایت تقریباً همان است که در اولین پنجرهٔ TCP یک‌جا بیرون
   می‌رود، بی‌آنکه منتظرِ جوابِ آن‌طرف بماند. از آن بالاتر باید منتظر
   بماند و جواب نمی‌آید. پس مسیرِ آپلود بسته است — نه توکن، نه رله،
   نه حجمِ زیپ.

   راهِ باقی‌مانده: در sendDocument به‌جای فایل یک نشانی می‌دهیم و
   سرورهای تلگرام خودشان برمی‌دارند. سهمِ سرورِ ما یک POSTِ دویست
   بایتی می‌شود — زیرِ همان سقفِ هشت کیلوبایتی.

   هزینه‌اش این است که فایل مدتی از بیرون قابلِ برداشتن است. پس این
   آزمون بیش از هر چیز همان محدودیت‌ها را می‌سنجد، چون اگر یکی‌شان
   بشکند، پشتیبانِ کاملِ همهٔ کارتابل‌ها روی اینترنت باز می‌ماند:

     • توکن باید ۲۵۶ بیت باشد و حدس‌ناپذیر
     • فقط یک بار جواب بدهد
     • بعد از ده دقیقه نه
     • و توکنِ بدشکل اصلاً به دیتابیس نرسد */
import { putOnceLink, takeOnceLink, BK_ONCE } from '../src/kartabl.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* env ساختگی: فقط settings */
function makeEnv() {
  const store = new Map();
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
        async all() { return { results: [] }; },
        async run() {
          if (/DELETE FROM settings/.test(sql)) store.delete(st._b[0]);
          else if (/INSERT INTO settings/.test(sql)) store.set(st._b[0], JSON.parse(st._b[1]));
          return { success: true };
        }
      };
      return st;
    }
  };
  return { env: { DB: db }, store };
}

const zip = new Uint8Array(5000);
for (let i = 0; i < zip.length; i++) zip[i] = (i * 31) % 256;

/* ---------- ۱) ساخته می‌شود و همان بایت‌ها برمی‌گردند ---------- */
console.log('— ساخت و برداشت —');
{
  const { env, store } = makeEnv();
  const tok = await putOnceLink(env, 'backup.zip', zip);
  t(/^[0-9a-f]{64}$/.test(tok), 'توکن ۶۴ نویسهٔ شانزده‌شانزدهی است — ۲۵۶ بیت',
    tok.length + ' نویسه');
  t(store.has(BK_ONCE + tok), 'و در تنظیمات نشست');

  const got = await takeOnceLink(env, tok);
  t(!!got, 'برداشته می‌شود');
  t(got && got.name === 'backup.zip', 'و نامش می‌آید', got && got.name);
  t(got && got.zip.length === zip.length, 'و همهٔ بایت‌ها',
    got ? got.zip.length + ' از ' + zip.length : 'هیچ');
  t(got && got.zip.every((b, i) => b === zip[i]), 'و عیناً همان بایت‌ها، نه چیزِ دیگری');
}

/* ---------- ۲) فقط یک بار ----------
   مهم‌ترین سنجهٔ این فایل. اگر پیوند دو بار جواب بدهد، پنجره‌ای که
   گفتیم «ده دقیقه» است عملاً باز می‌ماند. */
console.log('— فقط یک بار —');
{
  const { env, store } = makeEnv();
  const tok = await putOnceLink(env, 'b.zip', zip);
  const a = await takeOnceLink(env, tok);
  const b = await takeOnceLink(env, tok);
  t(!!a, 'بارِ اول می‌آید');
  t(b === null, 'بارِ دوم نه');
  t(!store.get(BK_ONCE + tok), 'و چیزی در تنظیمات نمانده',
    JSON.stringify(store.get(BK_ONCE + tok) || null));
}

/* ---------- ۳) ده دقیقه ---------- */
console.log('— منقضی —');
{
  const { env, store } = makeEnv();
  const tok = await putOnceLink(env, 'b.zip', zip);
  const rec = store.get(BK_ONCE + tok);
  t(rec && rec.exp > Date.now(), 'تاریخِ انقضا دارد');
  t(rec && rec.exp - Date.now() <= 10 * 60 * 1000 + 2000,
    'و بیش از ده دقیقه نیست',
    rec ? Math.round((rec.exp - Date.now()) / 1000) + ' ثانیه' : 'هیچ');
  /* عقب بردنش */
  store.set(BK_ONCE + tok, Object.assign({}, rec, { exp: Date.now() - 1 }));
  t(await takeOnceLink(env, tok) === null, 'بعد از انقضا جواب نمی‌دهد');
}

/* ---------- ۴) توکنِ بدشکل ----------
   نباید حتی به دیتابیس برسد: مسیرِ عمومی است و هرکس هرچه بخواهد
   می‌فرستد. */
console.log('— توکنِ بدشکل —');
{
  const { env } = makeEnv();
  let asked = 0;
  const spy = { DB: { prepare(sql) { asked++; return env.DB.prepare(sql); } } };
  for (const t2 of ['', 'abc', '../../etc/passwd', 'Z'.repeat(64),
                    '0'.repeat(63), '0'.repeat(65), null, undefined]) {
    const r = await takeOnceLink(spy, t2);
    if (r !== null) { t(false, 'توکنِ بدشکل جواب گرفت!', String(t2).slice(0, 20)); break; }
  }
  t(asked === 0, 'هیچ توکنِ بدشکلی به دیتابیس نمی‌رسد', asked + ' پرس‌وجو');
}

/* ---------- ۵) دو توکن هیچ‌وقت یکی نیستند ---------- */
console.log('— تصادفی‌بودن —')
{
  const { env } = makeEnv();
  const seen = new Set();
  for (let i = 0; i < 40; i++) seen.add(await putOnceLink(env, 'b.zip', new Uint8Array(8)));
  t(seen.size === 40, 'چهل توکن، چهل تای متفاوت', seen.size + ' تا');
}

/* ---------- ۶) مسیرِ عمومی همین شکل را می‌پذیرد ---------- */
console.log('— مسیرِ /bk/ —');
{
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
  t(/\\\/bk\\\/\(\[0-9a-f\]\{64\}\)/.test(src) || /\[0-9a-f\]\{64\}/.test(src),
    'مسیر فقط توکنِ ۶۴ نویسه‌ای را می‌گیرد');
  t(/no-store/.test(src), 'و جواب کش نمی‌شود');
  t(/noindex/.test(src), 'و ایندکس هم نمی‌شود');
  const k = readFileSync(new URL('../src/kartabl.js', import.meta.url), 'utf8');
  t(/20 \* 1024 \* 1024/.test(k), 'و سقفِ ۲۰ مگابایتیِ تلگرام رعایت می‌شود');
  t(/document: link/.test(k), 'و نشانی به‌جای فایل فرستاده می‌شود');
}

/* ---------- ۷) و واقعاً از راهِ HTTP برداشته می‌شود ----------

   سنجه‌های بالا تابع را صدا می‌زنند؛ این یکی خودِ سرور را. لازم است،
   چون بارِ اول مسیر را یک خط پایین‌تر از جایش گذاشته بودم و سدِ «هر
   مسیرِ غیرِ api روی دامنهٔ پنل یعنی وجود ندارد» زودتر ۴۰۴ می‌داد.
   تابع سالم بود و پیوند کار نمی‌کرد. */
if (process.env.VS_BASE && process.env.DB_FILE) {
  console.log('— از راهِ HTTP —');
  const { DatabaseSync } = await import('node:sqlite');
  const BASE = process.env.VS_BASE;
  const H = { Host: 'sltech.ir' };

  const data = new Uint8Array(3000);
  for (let i = 0; i < data.length; i++) data[i] = (i * 13) % 256;
  let bin = '';
  for (let i = 0; i < data.length; i += 8192)
    bin += String.fromCharCode(...data.subarray(i, Math.min(i + 8192, data.length)));
  const raw = new Uint8Array(32); crypto.getRandomValues(raw);
  const tok = [...raw].map(b => b.toString(16).padStart(2, '0')).join('');

  const db = new DatabaseSync(process.env.DB_FILE);
  db.prepare('INSERT OR REPLACE INTO settings (k,v) VALUES (?,?)')
    .run(BK_ONCE + tok, JSON.stringify(
      { name: 'بک‌آپ.zip', exp: Date.now() + 600000, b64: btoa(bin) }));
  db.close();

  const u = BASE + '/bk/' + tok;
  const r1 = await fetch(u, { headers: H });
  const got = new Uint8Array(await r1.arrayBuffer());
  t(r1.status === 200, 'سرور پیوند را می‌شناسد', 'HTTP ' + r1.status);
  t(got.length === data.length && got.every((b, i) => b === data[i]),
    'و عیناً همان فایل را می‌دهد', got.length + ' بایت');
  t(/no-store/.test(r1.headers.get('cache-control') || ''), 'و کش نمی‌شود');
  t(/noindex/.test(r1.headers.get('x-robots-tag') || ''), 'و ایندکس نمی‌شود');

  const r2 = await fetch(u, { headers: H });
  t(r2.status === 404, 'و بارِ دوم ۴۰۴', 'HTTP ' + r2.status);

  for (const bogus of ['abc', '0'.repeat(63), 'Z'.repeat(64)]) {
    const r3 = await fetch(BASE + '/bk/' + bogus, { headers: H });
    if (r3.status !== 404) { t(false, 'توکنِ بدشکل ۴۰۴ نگرفت', bogus + ' → ' + r3.status); break; }
  }
  t(true, 'و توکنِ بدشکل هم ۴۰۴ می‌گیرد');
} else {
  console.log('   —  VS_BASE نیست، سنجهٔ HTTP رد شد');
}

console.log(bad ? '\n' + ok + ' ok، ' + bad + ' bad' : '\nهمه خوب  —  ' + ok + ' ok, 0 bad');
process.exit(bad ? 1 : 0);
