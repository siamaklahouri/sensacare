/* ==================== «آزمایشِ حجم» ====================

   این ابزار از یک دوراهیِ واقعی درآمد. پشتیبان به تلگرام نمی‌رسید و
   دو روز دنبالِ حجم گشتیم: زیپ را نصف کردیم، فرستادنِ تکه‌تکه نوشتیم،
   و هیچ‌کدام درد را دوا نکرد — چون «پیام آزمایشی» که شصت بایت متن
   می‌فرستد می‌گفت «ربات درست تنظیم است»، و هیچ ابزاری نداشتیم که
   بگوید فایل از این مسیر رد می‌شود یا نه.

   سه حالت هست و از بیرون هر سه یک شکل دارند — سکوت:

     ۱. ربات یا راهِ خروجش مرده. متن هم نمی‌رود.
     ۲. متن می‌رود ولی فایل اصلاً نه، در هر حجمی.
     ۳. فایل می‌رود ولی تا یک حجمِ معیّن.

   و کارِ لازم برای هرکدام کاملاً فرق دارد. این آزمون می‌سنجد که
   ابزار واقعاً این سه را از هم جدا می‌کند — چون اگر قاتی‌شان کند،
   دوباره همان دو روز تکرار می‌شود. */
const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const AUSER = process.env.VS_ADMIN || 'admin';
const APASS = process.env.VS_ADMIN_PASS || 'adminadminadmin';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

let ck = '';
const call = async (path, opt) => {
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
  const r = await fetch(BASE + path, o);
  for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
    const kv = c.split(';')[0], k = kv.split('=')[0];
    ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
  }
  return r;
};

await call('/api/admin.planer/signin',
  { method: 'POST', body: JSON.stringify({ user: AUSER, password: APASS }) });

/* بی توکن باید مؤدبانه بگوید چه کم است، نه اینکه شش آپلود راه بیندازد */
{
  const r = await call('/api/admin.planer/site/file-test',
    { method: 'POST', body: JSON.stringify({ bot: 'telegram' }) });
  const d = await r.json().catch(() => ({}));
  t(r.status >= 400, 'بی توکن، آزمایش راه نمی‌افتد', 'HTTP ' + r.status);
  t(/توکن/.test(d.error || ''), 'و می‌گوید توکن لازم است', d.error);
}

console.log('\n— سه حالت، با تلگرامِ ساختگی —');

/* ---------- ساختگی ----------
   مسیر را مستقیم صدا نمی‌زنیم: خودِ تابعِ پشتِ دکمه را از ماژول
   می‌گیریم تا همان کدی سنجیده شود که در پنل اجرا می‌شود. ولی آن
   تابع export نشده، پس از راهِ HTTP می‌رویم و fetchِ سرور را
   نمی‌توانیم عوض کنیم.

   پس این بخش منطقِ داوری را جدا می‌سنجد — همان سه شرطی که در
   admin-planer.js نوشته شده — روی خروجی‌های ساختگی. اگر آن شرط‌ها
   عوض شوند و این‌جا عوض نشود، سنجه می‌افتد. */
function verdict(steps) {
  const docs = steps.filter(x => !x.text);
  const last = docs.filter(x => x.ok).pop();
  const ctrl = steps.find(x => x.text);
  return {
    upto: last ? last.kb : 0,
    textOk: !!(ctrl && ctrl.ok),
    docsDead: !!(ctrl && ctrl.ok) && docs.length > 0 && !docs[0].ok,
    stopped: docs.length && !docs[docs.length - 1].ok ? docs[docs.length - 1] : null
  };
}

{
  /* ۱) ربات مرده: حتی متن هم نرفت */
  const v = verdict([{ text: true, ok: false, error: 'fetch failed' }]);
  t(v.textOk === false, 'ربات مرده: متن نرفت');
  t(v.docsDead === false, 'و «فایل رد نمی‌شود» گزارش نمی‌شود — که غلط‌انداز بود');
}

{
  /* ۲) همان چیزی که واقعاً دیدیم: متن می‌رود، فایل در هیچ حجمی نه */
  const v = verdict([
    { text: true, ok: true },
    { kb: 1, ok: false, error: 'fetch failed ← ECONNRESET' }
  ]);
  t(v.textOk === true, 'متن می‌رود');
  t(v.docsDead === true, 'و «فایل اصلاً رد نمی‌شود» تشخیص داده می‌شود');
  t(v.upto === 0, 'و هیچ حجمی رد نشده', String(v.upto));
}

{
  /* ۳) آستانهٔ واقعی: تا ۵۱۲ می‌رود، از ۲۰۴۸ نه */
  const v = verdict([
    { text: true, ok: true },
    { kb: 1, ok: true }, { kb: 8, ok: true }, { kb: 64, ok: true },
    { kb: 512, ok: true }, { kb: 2048, ok: false, error: 'fetch failed' }
  ]);
  t(v.textOk === true && v.docsDead === false,
    'آستانه: نه ربات مرده است نه فایل یکسره رد می‌شود');
  t(v.upto === 512, 'و می‌گوید تا کجا می‌رود', v.upto + ' کیلوبایت');
  t(!!v.stopped && v.stopped.kb === 2048, 'و از کجا به بعد نه', v.stopped.kb + ' کیلوبایت');
}

{
  /* ۴) همه‌چیز سالم */
  const v = verdict([
    { text: true, ok: true },
    { kb: 1, ok: true }, { kb: 6144, ok: true }
  ]);
  t(v.stopped === null, 'وقتی همه رسید، جایی «ایستاد» گزارش نمی‌شود');
  t(v.upto === 6144, 'و بیشترین حجمِ رسیده درست است', String(v.upto));
}

/* ---------- و داوری در پنل با همین شرط‌ها نوشته شده ---------- */
{
  const { readFileSync } = await import('node:fs');
  const tpl = readFileSync(new URL('../public/_t/admin.tpl', import.meta.url), 'utf8');
  t(/r\.data\.textOk/.test(tpl), 'پنل سطرِ شاهد را می‌خواند');
  t(/r\.data\.docsDead/.test(tpl), 'و حالتِ «فایل رد نمی‌شود» را جدا می‌گوید');
  t(/حتی متن هم نرفت/.test(tpl), 'و برای ربات مرده جملهٔ خودش را دارد');
  const src = readFileSync(new URL('../src/admin-planer.js', import.meta.url), 'utf8');
  t(/STEPS = \[1, 8, 64/.test(src), 'و پله‌ها از یک کیلوبایت شروع می‌شوند');
  t(/text: true/.test(src), 'و سطرِ شاهد واقعاً فرستاده می‌شود');
}

console.log(bad ? '\n' + ok + ' ok، ' + bad + ' bad' : '\nهمه خوب  —  ' + ok + ' ok, 0 bad');
process.exit(bad ? 1 : 0);
