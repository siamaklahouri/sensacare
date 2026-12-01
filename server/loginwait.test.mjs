/* رمزِ اشتباه، و این‌که کاربر چه‌قدر بیرون می‌ماند.

   سقف ده تلاش در ربعِ ساعت بود. یعنی کسی که رمزش را چندبار غلط
   می‌زد — و آن آدم تقریباً همیشه خودِ صاحبِ کارتابل است، نه مهاجم —
   تا پانزده دقیقه بیرون می‌ماند و پیام هم فقط می‌گفت «چند دقیقه صبر
   کنید»، پس دو دقیقه بعد دوباره می‌زد و باز می‌بست.

   حالا پنجره سی ثانیه است و پیام عددِ واقعی را می‌گوید. جلوی حدسِ
   پیاپیِ رمز دو چیزِ دیگر است که سرِ جایشان‌اند: مکثِ خودِ PBKDF2، و
   سقفِ ساعتی که دستِ یک آدمِ معمولی هیچ‌وقت به آن نمی‌رسد.

   آزمون جدولِ سقف را اول و آخر پاک می‌کند، وگرنه آزمون‌های بعدی که
   همین کارتابل را باز می‌کنند سی ثانیه بیرون می‌مانند. */
const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const HOST = 'sltech.ir';
const DB = process.env.DB_FILE || '';
const WRONG = 'ghalat-ghalat-9876';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

let db = null;
const wipe = () => {
  if (!db) return;
  try { db.prepare('DELETE FROM rate_limits').run(); } catch (e) { }
};
if (DB) {
  const { DatabaseSync } = await import('node:sqlite');
  db = new DatabaseSync(DB);
}
wipe();

const en = s => String(s || '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

async function hit(path, body) {
  const r = await fetch(BASE + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Host: HOST },
    body: JSON.stringify(body)
  });
  let j = {};
  try { j = await r.json(); } catch (e) { }
  return { status: r.status, error: String(j.error || ''), retry: r.headers.get('retry-after') };
}

console.log('===== ورودِ خودِ کارتابل =====');
let locked = null, tries = 0;
for (let i = 0; i < 14 && !locked; i++) {
  const r = await hit('/api/kartabl/login', { password: WRONG });
  tries++;
  if (r.status === 429) locked = r;
  else t(r.status === 401, 'تلاشِ ' + (i + 1) + ': رمزِ اشتباه رد می‌شود', String(r.status));
  if (ok + bad > 40) break;
}
t(!!locked, 'بعد از چند تلاشِ غلط، در بسته می‌شود', 'بعد از ' + tries + ' تلاش');
t(!locked || /ثانیه صبر کنید/.test(locked.error),
  'و پیام به ثانیه می‌گوید، نه «چند دقیقه»', locked && locked.error);
const sec = locked ? parseInt(en(locked.error).replace(/\D+/g, ' ').trim(), 10) : 0;
t(sec > 0 && sec <= 30, 'و آن عدد از سی ثانیه بیشتر نیست', sec + ' ثانیه');
t(!locked || /[۰-۹]/.test(locked.error), 'عددش هم با رقمِ فارسی است', locked && locked.error);

console.log('\n===== ورودِ مشترک =====');
wipe();
let l2 = null, tr2 = 0;
for (let i = 0; i < 20 && !l2; i++) {
  const r = await hit('/api/admin.planer/signin', { user: 'siamak', password: WRONG });
  tr2++;
  if (r.status === 429) l2 = r;
}
t(!!l2, 'صفحهٔ ورودِ مشترک هم سقف دارد', 'بعد از ' + tr2 + ' تلاش');
t(!l2 || /ثانیه صبر کنید/.test(l2.error), 'و همان جمله را می‌گوید', l2 && l2.error);
const s2 = l2 ? parseInt(en(l2.error).replace(/\D+/g, ' ').trim(), 10) : 0;
t(s2 > 0 && s2 <= 30, 'و آن هم سی ثانیه است، نه ربعِ ساعت', s2 + ' ثانیه');

console.log('\n===== و رمزِ درست، بعد از پاک شدنِ سقف =====');
wipe();
const good = await hit('/api/kartabl/login',
  { password: process.env.VS_IT_PASS || 'siamaksiamak' });
t(good.status === 200, 'رمزِ درست می‌پذیرد', String(good.status));

wipe();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
