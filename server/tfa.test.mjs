/* ورود دو مرحله‌ای: کد در بله، و بی آن در باز نمی‌شود.

   سه چیزی که این آزمون مراقبشان است، چون هر سه بی‌صدا خراب می‌شوند:

   • قفل‌شدنِ کاربر. روشن‌کردنش فقط وقتی ممکن است که یک پیامِ آزمایشی
     *واقعاً* رسیده باشد. اگر این شرط برود، کسی که ربات را درست وصل
     نکرده در را روی خودش می‌بندد و هیچ راهی ندارد — و بله و تلگرام
     تضمینی نیستند.

   • نشست پیش از کد. اگر /login کوکی بدهد و بعد کد بخواهد، تمامِ این
     امکان تزئین است: مرورگر از همان کوکی استفاده می‌کند.

   • نسخهٔ مدیر. کاربر زنگ می‌زند «کد نیامد»؛ اگر مدیر هم نداشته
     باشدش، تنها کاری که می‌شود کرد خاموش‌کردنِ کلِ امکان است.

   بلهٔ قلابی همان ۸۹۱۳ است که ci-setup.sh از قبل به سرورِ آزمون
   می‌دهد (BALE_BASE)، پس کد را از روی درخواستی که واقعاً فرستاده شد
   می‌خوانیم، نه از روی حدس. */
import { createServer } from 'node:http';
import { IT, IT_API, IT_PASS } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8787';
const SLUG = (new URL(IT)).pathname.replace(/\//g, '') || 'siamak';
const API = BASE + '/api/' + IT_API;

/* ---------- بلهٔ قلابی ---------- */
const hits = [];
const fake = createServer((req, res) => {
  let b = '';
  req.on('data', c => b += c);
  req.on('end', () => {
    try { hits.push({ url: req.url, body: JSON.parse(b) }); }
    catch { hits.push({ url: req.url, body: b }); }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, result: {} }));
  });
});
await new Promise((r, j) => { fake.on('error', j); fake.listen(8913, '127.0.0.1', r); });

const jar = { c: '' };
/* سقفِ ورود شش بار در سی ثانیه است و این آزمون به‌حق چند بار وارد
   می‌شود — یعنی ۴۲۹ می‌گیرد و همه‌چیز بی‌ربط قرمز می‌شود. پس صبر
   می‌کند و یک بار دوباره می‌زند. سقف را پایین نمی‌آوریم: خودش یک
   محافظ است و آزمون نباید ضعیفش کند. */
async function once(path, opts, h) {
  const r = await fetch(API + path, Object.assign({}, opts, { headers: h, redirect: 'manual' }));
  const sc = r.headers.get('set-cookie');
  let d = {};
  try { d = await r.json(); } catch (e) {}
  return { status: r.status, ok: r.ok, d, cookie: sc || '' };
}

async function call(path, opts = {}) {
  const h = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
  if (jar.c) h.Cookie = jar.c;
  let r = await once(path, opts, h);
  if (r.status === 429) {
    const sec = Number((String(r.d.error || '').match(/([۰-۹\d]+) ثانیه/) || [])[1]
      ? String((r.d.error.match(/([۰-۹\d]+) ثانیه/))[1])
        .replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))) : 31);
    await new Promise(z => setTimeout(z, (sec + 2) * 1000));
    r = await once(path, opts, h);
  }
  if (r.cookie) jar.c = r.cookie.split(';')[0];
  return r;
}

/* ---------- ورودِ عادی، تا بتوانیم تنظیمش کنیم ---------- */
console.log('===== پیش از روشن‌کردن =====');
let r = await call('/login', { method: 'POST',
  body: JSON.stringify({ password: IT_PASS, remember: false }) });
t(r.ok && !r.d.need2fa, 'ورودِ معمولی کد نمی‌خواهد', r.status);
t(!!r.cookie, 'و همان‌جا کوکیِ نشست می‌دهد');

let g = await call('/tfa');
t(g.ok && g.d.on === false, 'پیش‌فرض خاموش است', JSON.stringify(g.d));
t(g.d.can === false, 'و تا بله وصل نباشد نمی‌شود روشنش کرد — همین جلوی قفل‌شدن را می‌گیرد');

console.log('\n===== روشن‌کردن بی بله =====');
let s = await call('/tfa', { method: 'POST', body: JSON.stringify({ on: true }) });
t(!s.ok, 'بی گفتگوی وصل‌شده روشن نمی‌شود', s.status);
t(/بله/.test(s.d.error || ''), 'و می‌گوید چرا', s.d.error);

console.log('\n===== با بله =====');
/* جفت‌کردن مستقیم در تنظیمات: مسیرِ واقعی‌اش دکمه در ربات است و
   آن جای خودش آزمون دارد (dlink)، این‌جا موضوع کدِ ورود است. */
await call('/kv/set', { method: 'POST', body: JSON.stringify({}) }).catch(() => {});
const { DatabaseSync } = await import('node:sqlite');
const db = new DatabaseSync(process.env.DB_FILE);
const put = (k, v) => db.prepare(
  'INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
  .run(k, JSON.stringify(v));
put('dchat:' + SLUG, [{ kind: 'bale', chat: '7777' }]);
put('sltechSite', { baleToken: 'B-TOK', baleChat: '999' });

g = await call('/tfa');
t(g.d.can === true, 'حالا می‌شود روشنش کرد', JSON.stringify(g.d));

hits.length = 0;
s = await call('/tfa', { method: 'POST', body: JSON.stringify({ on: true }) });
t(s.ok && s.d.on === true, 'روشن شد', JSON.stringify(s.d));
t(hits.length >= 1, 'و پیشش یک پیامِ آزمایشی واقعاً فرستاده شد', hits.length);
t(hits.some(h => String(h.body.chat_id) === '7777'), 'به همان گفتگوی کاربر');

console.log('\n===== حالا ورود =====');
jar.c = '';
hits.length = 0;
r = await call('/login', { method: 'POST',
  body: JSON.stringify({ password: IT_PASS, remember: false }) });
t(r.ok && r.d.need2fa === true, 'رمزِ درست دیگر به‌تنهایی وارد نمی‌کند', JSON.stringify(r.d));
t(!r.cookie, 'و هیچ کوکیِ نشستی داده نمی‌شود — وگرنه کلِ این کار تزئین بود');
t(!!r.d.tx, 'یک شناسهٔ تراکنش می‌دهد');

const toUser = hits.find(h => String(h.body.chat_id) === '7777');
const toAdmin = hits.find(h => String(h.body.chat_id) === '999');
t(!!toUser, 'کد به بلهٔ کاربر رفت');
t(!!toAdmin, 'و یک نسخه هم به مدیر — تا اگر کاربر زنگ زد «نیامد»، بشود خواندش');

const code = ((toUser && toUser.body.text) || '').match(/\d{6}/);
t(!!code, 'و شش رقم داخلش هست', code && code[0]);

console.log('\n===== کدِ غلط =====');
let w = await call('/login/2fa', { method: 'POST',
  body: JSON.stringify({ tx: r.d.tx, code: '000000' }) });
t(!w.ok, 'کدِ غلط رد می‌شود', w.status);
t(!w.cookie, 'و کوکی نمی‌دهد');
t(/تلاش/.test(w.d.error || ''), 'و می‌گوید چند تلاش مانده', w.d.error);

console.log('\n===== شناسهٔ ساختگی =====');
w = await call('/login/2fa', { method: 'POST',
  body: JSON.stringify({ tx: 'xxxx-not-real', code: (code || ['123456'])[0] }) });
t(!w.ok, 'شناسهٔ بی‌ربط پذیرفته نمی‌شود', w.status);

console.log('\n===== کدِ درست =====');
let v = await call('/login/2fa', { method: 'POST',
  body: JSON.stringify({ tx: r.d.tx, code: code[0] }) });
t(v.ok, 'با کدِ درست وارد می‌شود', v.status);
t(!!v.cookie, 'و حالا کوکی می‌دهد');

console.log('\n===== یک‌بارمصرف =====');
const keep = jar.c;
w = await call('/login/2fa', { method: 'POST',
  body: JSON.stringify({ tx: r.d.tx, code: code[0] }) });
t(!w.ok, 'همان کد بارِ دوم کار نمی‌کند', w.status);
jar.c = keep;

console.log('\n===== نشست سرِ جایش هست =====');
const me = await call('/me');
t(me.ok, 'بعد از گامِ دوم، نشست واقعاً کار می‌کند', me.status);

console.log('\n===== خاموش‌کردن =====');
s = await call('/tfa', { method: 'POST', body: JSON.stringify({ on: false }) });
t(s.ok && s.d.on === false, 'خاموش می‌شود');
jar.c = '';
r = await call('/login', { method: 'POST',
  body: JSON.stringify({ password: IT_PASS, remember: false }) });
t(r.ok && !r.d.need2fa && !!r.cookie, 'و ورود دوباره یک‌مرحله‌ای است');

console.log('\n===== اگر گفتگو پاک شود =====');
/* روشن بماند ولی گفتگو برود: نباید قفل شود. */
put('tfa:' + SLUG, 1);
put('dchat:' + SLUG, []);
jar.c = '';
r = await call('/login', { method: 'POST',
  body: JSON.stringify({ password: IT_PASS, remember: false }) });
t(r.ok && !r.d.need2fa && !!r.cookie,
  'بی گفتگو، خودش خاموش می‌شود و در باز می‌ماند — نه قفلِ همیشگی');

console.log('\n===== گزینه در تنظیمات، بی آنکه کسی صدایش بزند =====');
/* این بلوک عمداً هیچ تابعی را صدا نمی‌زند. دو بار پشتِ هم چیزی
   ساختم که تابعش درست بود و هیچ‌جا صدا زده نمی‌شد، و آزمونی که
   خودش صدا می‌زد سبز می‌ماند. */
{
  const { launch, calm } = await import('./pw.mjs');
  const { signIn, openNavGroups } = await import('./where.mjs');
  put('dchat:' + SLUG, [{ kind: 'bale', chat: '7777' }]);
  const br = await launch();
  const pg = await br.newPage({ viewport: { width: 1100, height: 900 } });
  await signIn(pg, IT, IT_API, IT_PASS);
  await calm(pg);
  await openNavGroups(pg);
  await pg.evaluate(() => {
    const a = [].find.call(document.querySelectorAll('.nav-item,[data-view],a,button'),
      e => /^\s*تنظیمات\s*$/.test(e.textContent || ''));
    if (a) a.click();
  });
  await pg.waitForTimeout(3600);
  const row = await pg.evaluate(() => {
    const h = document.getElementById('tfaRow');
    return { exists: !!h, kids: h ? h.children.length : 0,
             box: !!document.getElementById('tfaOn'),
             txt: h ? h.textContent.trim().slice(0, 50) : '' };
  });
  t(row.exists, 'ردیفِ دو مرحله‌ای در تنظیمات هست');
  t(row.kids > 0, 'و خودش پر می‌شود — بی آنکه آزمون صدایش بزند', row.kids);
  t(row.box, 'و تیکش آن‌جاست، چون بله وصل است', row.txt);

  /* و ظاهرِ گامِ دوم. خانهٔ کد اولش کاملاً بی‌استایل درآمد، چون
     انتخابگرهای کارتِ ورود به *نوعِ* عنصر بسته‌اند
     (input[type=password]) و یک input معمولی هیچ‌کدامشان را
     برنمی‌دارد. در عکس دیده شد، نه در آزمون — پس حالا سنجیده
     می‌شود: روی صفحهٔ واقعی، نه با عنصرِ ساختگی. */
  put('tfa:' + SLUG, 1);
  const pg2 = await br.newPage({ viewport: { width: 760, height: 900 } });
  await pg2.goto(IT, { waitUntil: 'domcontentloaded' });
  await pg2.waitForTimeout(900);
  const pwStyle = await pg2.evaluate(() => {
    const cs = getComputedStyle(document.getElementById('gatePass'));
    return { r: cs.borderRadius, w: cs.width, p: cs.padding };
  });
  await pg2.fill('#gatePass', IT_PASS);
  await pg2.click('#gateBtn');
  await pg2.waitForTimeout(1800);
  const look = await pg2.evaluate(() => {
    const ci = document.getElementById('gateCode');
    if (!ci) return null;
    const cs = getComputedStyle(ci);
    const p0 = [].find.call(document.querySelectorAll('#gateForm p'),
      e => /رمز عبور کارتابل/.test(e.textContent || ''));
    return { r: cs.borderRadius, w: cs.width, p: cs.padding,
             oldP: p0 ? getComputedStyle(p0).display : 'gone',
             passHidden: getComputedStyle(document.getElementById('gatePass')).display };
  });
  t(!!look, 'گامِ دوم واقعاً روی صفحه می‌آید');
  t(look.r === pwStyle.r && look.r !== '0px',
    'و خانهٔ کد همان ظاهرِ خانهٔ رمز را دارد، نه عنصرِ خامِ مرورگر', look.r);
  t(look.w === pwStyle.w, 'و همان پهنا', look.w);
  t(look.passHidden === 'none', 'خانهٔ رمز پنهان شده');
  t(look.oldP === 'none' || look.oldP === 'gone',
    'و جملهٔ «رمز را وارد کنید» هم رفته — آن مرحله گذشته', look.oldP);
  await br.close();
}

console.log('\n===== پنجرهٔ یادآوری =====');
/* کسی که تنظیمات را باز نکند هیچ‌وقت نمی‌فهمد چنین چیزی هست، پس یک
   بار پرسیده می‌شود. سه شرط دارد و هر سه این‌جا سنجیده می‌شوند —
   مخصوصاً «نباید بیاید»ها، چون پنجرهٔ بی‌جا بدتر از نبودنش است. */
{
  const { launch, calm } = await import('./pw.mjs');
  const { signIn } = await import('./where.mjs');

  /* این بلوک سه بار با مرورگر وارد می‌شود و آزمون تا این‌جا هم چند
     بار وارد شده — یعنی سقفِ شش‌بار-در-سی‌ثانیه. signIn بی‌صدا
     شکست می‌خورد و صفحه پشتِ درِ ورود می‌ماند، و بعد «پنجره نیامد»
     می‌بینیم که ربطی به پنجره ندارد. پس پنجره را رد می‌کنیم.
     سقف را پایین نمی‌آوریم: خودش یک محافظ است. */
  await new Promise(z => setTimeout(z, 32000));

  db.prepare("DELETE FROM settings WHERE k=?").run('tfa:' + SLUG);
  put('dchat:' + SLUG, [{ kind: 'bale', chat: '7777' }]);

  const br = await launch();

  const look = async (pg) => pg.evaluate(() => {
    const all = [].filter.call(document.querySelectorAll('.dlbox'), e => !e.hidden);
    const t = all.find(e => /دو مرحله‌ای/.test(e.textContent || ''));
    return { tfa: !!t, open: all.length };
  });

  /* ۱) بله وصل است و ۲FA خاموش: باید بیاید، خودش. */
  const p1 = await br.newPage({ viewport: { width: 900, height: 900 } });
  await signIn(p1, IT, IT_API, IT_PASS);
  await p1.waitForTimeout(6000);
  let v = await look(p1);
  t(v.tfa, 'با بلهٔ وصل و دو مرحله‌ایِ خاموش، خودش می‌آید — بی آنکه آزمون صدایش بزند');
  t(v.open === 1, 'و تنها پنجرهٔ باز است؛ دو تا روی هم نمی‌آید', v.open);

  /* «بعداً» باید در state بنشیند، نه در کوکی. */
  await p1.evaluate(() => {
    const t2 = [].find.call(document.querySelectorAll('.dlbox'),
      e => !e.hidden && /دو مرحله‌ای/.test(e.textContent || ''));
    t2.querySelector('.dl-skip').click();
  });
  await p1.waitForTimeout(500);
  const flag = await p1.evaluate(() => !!state.tfaAsked);
  t(flag, '«بعداً» در خودِ state می‌نشیند، نه در کوکی — از دستگاهِ دوم دوباره شروع نمی‌شود');
  await p1.close();

  /* ۲) از قبل روشن است: نباید بیاید. */
  await new Promise(z => setTimeout(z, 32000));
  put('tfa:' + SLUG, 1);
  const p2 = await br.newPage({ viewport: { width: 900, height: 900 } });
  await signIn(p2, IT, IT_API, IT_PASS);
  await p2.evaluate(() => { try { state.tfaAsked = false; } catch (e) {} });
  await p2.waitForTimeout(6000);
  v = await look(p2);
  t(!v.tfa, 'وقتی از قبل روشن است نمی‌آید');
  await p2.close();

  /* ۳) بله وصل نیست: نباید بیاید — پیشنهادِ کاری که همان لحظه
     نمی‌شود انجامش داد، فقط یک پنجرهٔ اضافه است. */
  await new Promise(z => setTimeout(z, 32000));
  db.prepare("DELETE FROM settings WHERE k=?").run('tfa:' + SLUG);
  put('dchat:' + SLUG, []);
  const p3 = await br.newPage({ viewport: { width: 900, height: 900 } });
  await signIn(p3, IT, IT_API, IT_PASS);
  await p3.evaluate(() => { try { state.tfaAsked = false; } catch (e) {} });
  await p3.waitForTimeout(6000);
  v = await look(p3);
  t(!v.tfa, 'و وقتی بله وصل نیست هم نمی‌آید');
  await p3.close();

  await br.close();
  put('dchat:' + SLUG, [{ kind: 'bale', chat: '7777' }]);
}

db.prepare("DELETE FROM settings WHERE k=?").run('tfa:' + SLUG);
db.prepare("DELETE FROM settings WHERE k=?").run('dchat:' + SLUG);
db.close();
fake.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
