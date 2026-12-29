/* ==================== رله: بدنه واقعاً رد می‌شود؟ ====================

   این آزمون از همان خرابی درآمد که دو روز گرفت.

   پشتیبانِ کارتابل‌ها به تلگرام نمی‌رسید. همه‌چیزِ بی‌بدنه سالم بود:
   getMe جواب می‌داد، وب‌هوک درست بود، botcheck می‌گفت «هیچ ایرادی
   پیدا نشد». ولی هر POSTی که بدنه داشت — حتی ۶۴ کیلوبایت — بعد از
   حدود ۱۵ ثانیه با ECONNRESET می‌افتاد.

   علت در خودِ رله بود: بدنه جریانی جلو فرستاده می‌شد ولی
   Content-Lengthِ ورودی هم دست‌نخورده با آن می‌رفت. دو شکلِ
   ناسازگارِ قاب‌بندی، و آن‌طرف منتظرِ بدنه‌ای می‌ماند که تمام نمی‌شد.

   هیچ آزمونی نداشت، چون رله تنها تکهٔ این سامانه بود که هیچ‌وقت
   اجرا نمی‌شد مگر روی خودِ کلادفلر. حالا همین‌جا اجرا می‌شود: ورکر
   یک ماژولِ معمولی است و handlerش را می‌شود مستقیم صدا زد.

   هیچ شبکه‌ای در کار نیست؛ fetch جهانی موقتاً جایگزین می‌شود. */
import relay from '../relay/src/index.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const SECRET = 'test-secret-123';
const ENV = { RELAY_SECRET: SECRET, ORIGIN: 'https://sltech.ir', SHOP_ORIGIN: 'https://sensacare.ir' };

/* fetchِ ساختگی: هرچه رله جلو فرستاد را نگه می‌دارد */
let last = null;
const real = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const b = init && init.body;
  last = {
    url: String(url),
    method: init && init.method,
    headers: init && init.headers,
    isStream: !!(b && typeof b.getReader === 'function'),
    bytes: b && b.byteLength !== undefined ? b.byteLength
         : (b && b.length !== undefined ? b.length : null),
    body: b
  };
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' } });
};

const hdr = h => (h && typeof h.get === 'function') ? h : new Headers(h || {});

/* ---------- ۱) بدنه جریانی نمی‌رود ----------
   هستهٔ ماجرا. اگر این بیفتد، همان خرابی برگشته. */
console.log('— بدنه یک‌جا می‌رود، نه جریانی —');
{
  const payload = new Uint8Array(64 * 1024).fill(7);
  const req = new Request('https://tg.sltech.ir/tg/' + SECRET + '/bot123:ABC/sendDocument', {
    method: 'POST', body: payload,
    headers: { 'Content-Type': 'multipart/form-data; boundary=xyz',
               'Content-Length': String(payload.length) }
  });
  last = null;
  const res = await relay.fetch(req, ENV);
  t(res.status === 200, 'رله جواب داد', 'HTTP ' + res.status);
  t(!!last, 'و چیزی به تلگرام فرستاد');
  t(last && last.isStream === false,
    'بدنه جریان نیست — یک‌جا خوانده شده',
    last ? (last.isStream ? 'جریان' : 'بافر') : 'هیچ');
  t(last && last.bytes === payload.length,
    'و همهٔ بایت‌ها رسیدند، نه کم نه زیاد',
    last ? last.bytes + ' از ' + payload.length : 'هیچ');
}

/* ---------- ۲) Content-Lengthِ ورودی جلو نمی‌رود ----------
   این همان هدری بود که با بدنهٔ جریانی نمی‌خواند. حالا خودِ fetch
   طول را می‌گذارد، پس نباید دستیِ قبلی هم همراهش برود. */
console.log('— Content-Length دستی جلو نمی‌رود —');
{
  const payload = new Uint8Array(1024).fill(3);
  const req = new Request('https://tg.sltech.ir/tg/' + SECRET + '/bot123:ABC/sendDocument', {
    method: 'POST', body: payload,
    headers: { 'Content-Type': 'application/octet-stream',
               'Content-Length': String(payload.length) }
  });
  last = null;
  await relay.fetch(req, ENV);
  const h = last ? hdr(last.headers) : null;
  t(!!h && !h.has('content-length'),
    'هدرِ content-length رد نمی‌شود', h ? (h.get('content-length') || 'ندارد') : 'هیچ');
  t(!!h && /octet-stream/.test(h.get('content-type') || ''),
    'ولی content-type سرِ جایش می‌ماند', h ? h.get('content-type') : 'هیچ');
}

/* ---------- ۳) درخواستِ بی‌بدنه مثلِ قبل ----------
   getMe همیشه کار می‌کرد و نباید چیزی از آن عوض شده باشد. */
console.log('— بی‌بدنه دست‌نخورده —');
{
  const req = new Request('https://tg.sltech.ir/tg/' + SECRET + '/bot123:ABC/getMe');
  last = null;
  const res = await relay.fetch(req, ENV);
  t(res.status === 200, 'جواب می‌دهد');
  t(last && last.body === undefined, 'و بدنه‌ای جلو نمی‌رود',
    last ? String(last.body) : 'هیچ');
  t(last && /api\.telegram\.org\/bot123:ABC\/getMe/.test(last.url),
    'و آدرسِ مقصد درست ساخته می‌شود', last ? last.url : 'هیچ');
}

/* ---------- ۴) رمزِ غلط ----------
   بافرکردنِ بدنه نباید جلوتر از بررسیِ رمز بیفتد، وگرنه رله
   پروکسیِ بازی می‌شود که فایل‌های غریبه را هم می‌خواند. */
console.log('— رمزِ غلط —');
{
  const req = new Request('https://tg.sltech.ir/tg/WRONG/bot123:ABC/sendDocument',
    { method: 'POST', body: new Uint8Array(32) });
  last = null;
  const res = await relay.fetch(req, ENV);
  t(res.status === 403, 'رد می‌شود', 'HTTP ' + res.status);
  t(last === null, 'و هیچ‌چیز جلو نمی‌رود');
}

/* ---------- ۵) جهتِ برگشت هم بدنه دارد ----------
   وب‌هوکِ تلگرام یک POST با بدنهٔ JSON است و از همین تابع رد می‌شود.
   اگر این بشکند، پیام‌های کاربران هم به سایت نمی‌رسند. */
console.log('— تلگرام به سایت —');
{
  const payload = JSON.stringify({ update_id: 1, message: { text: 'سلام' } });
  const req = new Request('https://tg.sltech.ir/api/sl/bot/telegram?s=zzz',
    { method: 'POST', body: payload, headers: { 'Content-Type': 'application/json' } });
  last = null;
  const res = await relay.fetch(req, ENV);
  t(res.status === 200, 'رد می‌شود');
  t(last && /sltech\.ir\/api\/sl\/bot\/telegram\?s=zzz/.test(last.url),
    'به سایتِ درست', last ? last.url : 'هیچ');
  /* بایت، نه نویسه: «سلام» چهار نویسه است و هشت بایتِ UTF-8. اولین
     نسخهٔ این سنجه payload.length را می‌خواند و بی‌دلیل می‌افتاد. */
  const want = new TextEncoder().encode(payload).length;
  t(last && last.isStream === false && last.bytes === want,
    'و بدنه‌اش کامل و یک‌جا', last ? last.bytes + ' از ' + want + ' بایت' : 'هیچ');
}

/* ---------- ۶) سقف ---------- */
console.log('— بدنهٔ بیش از حد بزرگ —');
{
  const req = new Request('https://tg.sltech.ir/tg/' + SECRET + '/bot123:ABC/sendDocument',
    { method: 'POST', body: new Uint8Array(57 * 1024 * 1024) });
  last = null;
  const res = await relay.fetch(req, ENV);
  t(res.status === 413, 'رد می‌شود، نه اینکه ورکر بترکد', 'HTTP ' + res.status);
  t(last === null, 'و جلو فرستاده نمی‌شود');
}

globalThis.fetch = real;
console.log(bad ? '\n' + ok + ' ok، ' + bad + ' bad' : '\nهمه خوب  —  ' + ok + ' ok, 0 bad');
process.exit(bad ? 1 : 0);
