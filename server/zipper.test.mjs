/* فشرده‌سازِ فایل.

   دو چیز این‌جا آزمون می‌شود و دومی مهم‌ترِ اولی است:

   یک) خودِ بخش: افزودن، برداشتن، پاک‌کردنِ فهرست، و این‌که ادمین
   بتواند بخش را ببندد و باز کند.

   دو) این‌که فایلی که می‌سازیم، فایلِ zipِ واقعی است. درسش از آزمونِ
   bkfix می‌آید: زیپی که با خوانندهٔ خودمان بخوانیم، فقط می‌گوید «با
   خودمان می‌خوانَد». پس این‌جا بسته را می‌دهیم به unzip و به
   zipfileِ پایتون — دو پیاده‌سازیِ مستقل — و آن‌ها می‌گویند نام‌های
   فارسی سرِ جایشان است، CRC درست است، و فایلی که از قبل فشرده بوده
   (jpg) بی‌خودی deflate نشده. */
import { launch, calm } from './pw.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const AUSER = process.env.VS_ADMIN || 'admin';
const APASS = process.env.VS_ADMIN_PASS || 'adminadminadmin';
const SLUG = 'siamak';
const KPASS = 'siamaksiamak';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- پنلِ ادمین ---------- */
let ck = '';
const api = async (path, opt) => {
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
  const r = await fetch(BASE + path, o);
  for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
    const kv = c.split(';')[0], k = kv.split('=')[0];
    ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
  }
  let d = {}; try { d = await r.json(); } catch (e) { }
  return { status: r.status, d };
};
const one = async () => (await api('/api/admin.planer/planners')).d.items.find(x => x.slug === SLUG);

await api('/api/admin.planer/signin',
  { method: 'POST', body: JSON.stringify({ user: AUSER, password: APASS }) });
const p0 = await one();
t(!!p0, 'کارتابلِ آزمون پیدا شد', p0 && p0.kind);
t(p0.views.includes('zip'),
  'بخشِ فشرده‌ساز در فهرستِ بخش‌های ادمین است — پس می‌شود داد و پس گرفت',
  p0.views.includes('zip') ? 'باز' : p0.views.join(','));
const keep = { name: p0.name, user: p0.user, views: p0.views.slice() };

/* ---------- صفحه ---------- */
const dir = mkdtempSync(join(tmpdir(), 'zipper-'));
const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async pw => {
  await fetch('/api/kartabl/login', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: pw })
  });
}, KPASS);
await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'networkidle' });
await calm(p);

console.log('\n===== باز کردنِ بخش =====');
t(await p.evaluate(() => !!document.querySelector('.nav-list .navbtn[data-view="zip"]')),
  'دکمهٔ منو هست');
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="zip"]').click());
await p.waitForTimeout(400);
t(await p.evaluate(() => (document.querySelector('.view.active') || {}).id) === 'view-zip',
  'و بخش باز می‌شود');
t(await p.evaluate(() => !!document.getElementById('zpDrop') && !!document.getElementById('zpGo')),
  'جای رها کردنِ فایل و دکمهٔ ساخت سرِ جایشان‌اند');
t(await p.evaluate(() => document.getElementById('zpGo').disabled),
  'دکمهٔ ساخت با فهرستِ خالی خاموش است');
t(await p.evaluate(() => /انتخاب نشده/.test(document.getElementById('zpList').textContent)),
  'و فهرست می‌گوید خالی است');

console.log('\n===== افزودن و برداشتن =====');
const drop = async () => p.evaluate(() => {
  const dt = new DataTransfer();
  dt.items.add(new File(['salam '.repeat(500)], 'یادداشت.txt', { type: 'text/plain' }));
  dt.items.add(new File([new Uint8Array(2048)], 'عکس.jpg', { type: 'image/jpeg' }));
  document.getElementById('zpDrop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
});
await drop();
await p.waitForTimeout(200);
t(await p.evaluate(() => document.querySelectorAll('#zpList .zp-row').length) === 2,
  'دو فایلِ رهاشده به فهرست آمدند');
t(await p.evaluate(() => /کیلوبایت|بایت/.test(document.getElementById('zpCount').textContent)),
  'و مجموعِ حجم نوشته شده', await p.evaluate(() => document.getElementById('zpCount').textContent));
t(!(await p.evaluate(() => document.getElementById('zpGo').disabled)),
  'دکمهٔ ساخت روشن شد');

await p.evaluate(() => document.querySelector('#zpList [data-zp-del]').click());
await p.waitForTimeout(150);
t(await p.evaluate(() => document.querySelectorAll('#zpList .zp-row').length) === 1,
  'برداشتنِ یک ردیف یکی را کم می‌کند');

/* همان فایل‌ها، این بار از راهِ دکمهٔ انتخاب */
await p.evaluate(() => {
  const dt = new DataTransfer();
  dt.items.add(new File(['x'], 'سه.txt', { type: 'text/plain' }));
  const inp = document.getElementById('zpFile');
  inp.files = dt.files;
  inp.dispatchEvent(new Event('change'));
});
await p.waitForTimeout(150);
t(await p.evaluate(() => document.querySelectorAll('#zpList .zp-row').length) === 2,
  'راهِ دکمهٔ انتخاب هم کار می‌کند');

await p.evaluate(() => document.getElementById('zpClear').click());
await p.waitForTimeout(150);
t(await p.evaluate(() => document.querySelectorAll('#zpList .zp-row').length) === 0,
  'پاک‌کردنِ فهرست همه را می‌برد');
t(await p.evaluate(() => document.getElementById('zpGo').disabled),
  'و دکمه دوباره خاموش می‌شود');

console.log('\n===== اندازهٔ عکس‌ها =====');
/* این گزینه پیش‌فرض روشن است و نباید دوباره خاموش شود: کسی که عکس و
   PDF می‌دهد و «فشرده‌ساز» می‌زند، انتظارِ حجمِ کمتر دارد. خاموش
   بودنش همان باگی بود که اولین کاربر دیدش. */
t(await p.evaluate(() => ZIPPER.preset()) === 'mid',
  'پیش‌فرض «متعادل» است، یعنی عکس‌ها از اول کوچک می‌شوند',
  await p.evaluate(() => ZIPPER.preset()));
t(await p.evaluate(() => (document.querySelector('#zpPres .zp-pre.on') || {})
    .getAttribute('data-zp-pre')) === 'mid', 'و همان گزینه روی صفحه هم روشن است');
t(/۱۹۲۰/.test(await p.evaluate(() => document.getElementById('zpPreNote').textContent)),
  'و زیرش نوشته دقیقاً چه می‌کند',
  await p.evaluate(() => document.getElementById('zpPreNote').textContent));

await p.evaluate(() => document.querySelector('[data-zp-pre="none"]').click());
await p.waitForTimeout(150);
t(await p.evaluate(() => ZIPPER.preset()) === 'none', 'گزینهٔ «دست نزن» هم هست');
t(/دست‌نخورده/.test(await p.evaluate(() => document.getElementById('zpPreNote').textContent)),
  'و می‌گوید که حجم همان می‌ماند',
  await p.evaluate(() => document.getElementById('zpPreNote').textContent));
await p.evaluate(() => document.querySelector('[data-zp-pre="mid"]').click());
await p.waitForTimeout(150);

console.log('\n===== جلوی هر فایل نوشته می‌شود چه سرش می‌آید =====');
/* غافلگیریِ بعد از ساخت، بدترین جای ممکن برای فهمیدنِ «zip روی عکس
   کاری نمی‌کند» است. */
await p.evaluate(async () => {
  const cv = document.createElement('canvas');
  cv.width = 1600; cv.height = 1000;
  const cx = cv.getContext('2d');
  const g = cx.createLinearGradient(0, 0, 1600, 1000);
  g.addColorStop(0, '#2b6cb0'); g.addColorStop(1, '#f6ad55');
  cx.fillStyle = g; cx.fillRect(0, 0, 1600, 1000);
  for (let i = 0; i < 300; i++) {
    cx.fillStyle = 'rgba(' + (i % 255) + ',' + ((i * 7) % 255) + ',90,.6)';
    cx.fillRect((i * 37) % 1500, (i * 53) % 900, 50, 35);
  }
  const png = await new Promise(r => cv.toBlob(r, 'image/png'));
  const dt = new DataTransfer();
  dt.items.add(new File([png], 'عکسِ بزرگ.png', { type: 'image/png' }));
  dt.items.add(new File(['x'.repeat(3000)], 'لاگ.txt', { type: 'text/plain' }));
  dt.items.add(new File([new Uint8Array(5000)], 'سند.pdf', { type: 'application/pdf' }));
  document.getElementById('zpDrop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
});
await p.waitForTimeout(300);
const tags = await p.evaluate(() => [].slice.call(document.querySelectorAll('#zpList .zp-tag'))
  .map(x => x.className.replace('zp-tag ', '') + ':' + x.textContent));
/* «zp-img» راهِ مرورگر است و «zp-simg» راهِ سرور؛ هر دو درست‌اند و
   کدام‌یک بیفتد به ابزارهای همان سرور بستگی دارد. آن‌چه باید ثابت
   بماند حرفی است که جلوی فایل نوشته می‌شود. */
t(/zp-s?img:کوچک می‌شود/.test(tags[0] || ''), 'عکس: «کوچک می‌شود»', tags[0]);
t(/zp-zip:فشرده می‌شود/.test(tags[1] || ''), 'متن: «فشرده می‌شود»', tags[1]);
t(/zp-s?pdf:(اگر اسکن باشد|تصویرهایش سبک)/.test(tags[2] || ''),
  'PDF: می‌گوید سبکش می‌کند — روی سرور با Ghostscript، و بی آن در مرورگر فقط اگر اسکن باشد',
  tags[2]);

console.log('\n===== و حجم واقعاً کم می‌شود =====');
await p.evaluate(() => {
  window.__dlName = null;
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.__dlName = this.download;
    return orig.apply(this, arguments);
  };
});
const [dl0] = await Promise.all([
  p.waitForEvent('download', { timeout: 25000 }).catch(() => null),
  p.evaluate(() => document.getElementById('zpGo').click())
]);
t(!!dl0, 'بسته ساخته شد');
const res = await p.evaluate(() => {
  const o = document.getElementById('zpOut');
  return {
    pct: (o.querySelector('.zp-res-pct') || {}).textContent || '',
    good: !!o.querySelector('.zp-res-pct.is-good'),
    big: (o.querySelector('.zp-res-big') || {}).textContent || '',
    why: (o.querySelector('.zp-why') || {}).textContent || '',
    dl: !!document.getElementById('zpDl'),
    after: [].slice.call(document.querySelectorAll('#zpList .zp-after')).length
  };
});
t(res.good, 'و درصدِ کاهش چشمگیر است، نه چند درصد', res.pct.trim());
t(/←/.test(res.big), 'حجمِ قبل و بعد کنارِ هم نوشته می‌شود', res.big.replace(/\s+/g, ' ').trim());
t(/عکس کوچک شد/.test(res.why), 'و می‌گوید کدام بخشش از کجا آمد',
  res.why.replace(/\s+/g, ' ').trim().slice(0, 90));
t(/از قبل فشرده|سبک‌تر نشد|دست‌نخورده/.test(res.why),
  'و راستش را هم می‌گوید که آن PDF سبک نشد', res.why.slice(0, 80));
t(res.dl, 'دکمهٔ دانلودِ ماندگار هم می‌ماند — دانلودِ خودکار را هر مرورگری نمی‌گیرد');
t(res.after >= 1, 'و جلوی خودِ عکس نوشته می‌شود به چه حجمی رسید', res.after + '');
t(/^بسته-.+\.zip$/.test(String(await p.evaluate(() => window.__dlName) || '')),
  'نامِ فایل فارسی است و پسوندش zip', await p.evaluate(() => window.__dlName));

await p.evaluate(() => document.getElementById('zpClear').click());
await p.waitForTimeout(150);

console.log('\n===== بسته‌ای که ابزارهای دیگر بخوانند =====');
const TXT = 'یک متنِ تکراری برای این‌که deflate کارش را نشان بدهد. ';
const made = await p.evaluate(async txt => {
  const big = txt.repeat(300);
  const jpg = new Uint8Array(4096);
  for (let i = 0; i < jpg.length; i++) jpg[i] = (i * 37) & 255;
  const items = [
    { name: 'یادداشتِ فارسی.txt', blob: new Blob([big]), date: new Date(2024, 4, 5, 10, 20, 30) },
    { name: 'عکسِ دوربین.jpg', blob: new Blob([jpg]), date: new Date(2024, 4, 5, 10, 20, 30) }
  ];
  const zip = await ZIPPER.zip(items);
  const buf = new Uint8Array(await zip.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]);
  return { b64: btoa(s), size: zip.size, raw: big.length + jpg.length, type: zip.type };
}, TXT);

t(made.type === 'application/zip', 'نوعِ فایل zip است', made.type);
t(made.size < made.raw, 'و از مجموعِ فایل‌ها کوچک‌تر است',
  made.size + ' < ' + made.raw);

const zpath = join(dir, 'bundle.zip');
writeFileSync(zpath, Buffer.from(made.b64, 'base64'));

let unzipOut = '';
try { unzipOut = execFileSync('unzip', ['-t', zpath], { encoding: 'utf8' }); }
catch (e) { unzipOut = 'ERR ' + (e.stdout || '') + (e.message || ''); }
t(/No errors detected/i.test(unzipOut), 'unzip بسته را بی‌خطا می‌خواند',
  unzipOut.trim().split('\n').pop());

const PY = `
import sys, zipfile, json
z = zipfile.ZipFile(sys.argv[1])
print(json.dumps({
  "bad": z.testzip(),
  "items": [[i.filename, i.compress_type, i.file_size, i.compress_size] for i in z.infolist()],
  "txt": z.read(z.infolist()[0].filename).decode("utf-8")[:40],
}, ensure_ascii=False))
`;
let py = {};
try { py = JSON.parse(execFileSync('python3', ['-I', '-c', PY, zpath], { encoding: 'utf8' })); }
catch (e) { py = { err: String(e.message || e) }; }

t(py.bad === null, 'zipfileِ پایتون هم: CRC همهٔ ورودی‌ها درست است', JSON.stringify(py.bad));
t(Array.isArray(py.items) && py.items.length === 2, 'دو ورودی دارد',
  py.items && py.items.length);
t(!!py.items && py.items[0][0] === 'یادداشتِ فارسی.txt' && py.items[1][0] === 'عکسِ دوربین.jpg',
  'نامِ فارسی سالم مانده — پرچمِ UTF-8 سرِ جایش است',
  py.items && py.items.map(x => x[0]).join(' | '));
t(!!py.items && py.items[0][1] === 8, 'متن با deflate فشرده شده', py.items && py.items[0][1]);
t(!!py.items && py.items[0][3] < py.items[0][2] / 2, 'و واقعاً کوچک شده',
  py.items && (py.items[0][3] + ' از ' + py.items[0][2]));
t(!!py.items && py.items[1][1] === 0,
  'عکس فقط ذخیره شده، نه deflate — فایلِ از قبل فشرده را دوباره فشرده نمی‌کنیم',
  py.items && py.items[1][1]);
t(typeof py.txt === 'string' && py.txt.indexOf('یک متنِ تکراری') === 0,
  'و محتوای متن همان است که گذاشتیم', py.txt && py.txt.slice(0, 20));

console.log('\n===== کوچک‌کردنِ تصویر =====');
const sh = await p.evaluate(async () => {
  const cv = document.createElement('canvas');
  cv.width = 2400; cv.height = 1600;
  const cx = cv.getContext('2d');
  const g = cx.createLinearGradient(0, 0, 2400, 1600);
  g.addColorStop(0, '#2b6cb0'); g.addColorStop(1, '#f6ad55');
  cx.fillStyle = g; cx.fillRect(0, 0, 2400, 1600);
  for (let i = 0; i < 400; i++) {
    cx.fillStyle = 'rgba(' + (i % 255) + ',' + ((i * 7) % 255) + ',90,.6)';
    cx.fillRect((i * 37) % 2300, (i * 53) % 1500, 60, 40);
  }
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const file = new File([blob], 'بزرگ.png', { type: 'image/png' });
  const out = await ZIPPER.shrink(file, 1280, 0.8);
  if (!out) return { out: null, before: file.size };
  const bmp = await createImageBitmap(out);
  return { before: file.size, after: out.size, type: out.type, w: bmp.width, h: bmp.height };
});
t(!!sh.after, 'تصویرِ بزرگ کوچک شد', sh.before + ' → ' + sh.after);
t(sh.after < sh.before / 2, 'و قابلِ توجه کوچک‌تر است',
  sh.after && Math.round(100 - sh.after / sh.before * 100) + '٪ کمتر');
t(sh.type === 'image/jpeg', 'خروجی jpeg است', sh.type);
t(sh.w === 1280, 'و بزرگ‌ترین ضلعش همان شد که خواستیم', sh.w + '×' + sh.h);

const small = await p.evaluate(async () => {
  const cv = document.createElement('canvas');
  cv.width = 8; cv.height = 8;
  const cx = cv.getContext('2d');
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, 8, 8);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const f = new File([blob], 'ریز.png', { type: 'image/png' });
  return await ZIPPER.shrink(f, 1920, 0.8);
});
t(small === null,
  'عکسِ ریز دست‌نخورده می‌ماند — اگر نسخهٔ تازه بزرگ‌تر شود، کارِ درست همان اصلی است');

const pdf = await p.evaluate(() => ZIPPER.shrink(new File(['x'], 'سند.pdf', { type: 'application/pdf' }), 1920, 0.8));
t(pdf === null, 'و چیزی که تصویر نیست، کوچک‌کننده را گیر نمی‌اندازد');

console.log('\n===== دکمهٔ ساخت، تا فایلی که دانلود می‌شود =====');
await p.evaluate(() => {
  const dt = new DataTransfer();
  dt.items.add(new File(['tekrar '.repeat(400)], 'متن.txt', { type: 'text/plain' }));
  document.getElementById('zpDrop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
});
await p.waitForTimeout(200);
/* نامِ فایل را از خودِ کدِ صفحه می‌پرسیم، نه از آن‌چه کرومِ بی‌سر
   گزارش می‌دهد: برای نامِ غیرِانگلیسی گاهی «download» می‌گوید و آن
   دیگر چیزی دربارهٔ کدِ ما نمی‌گوید. */
await p.evaluate(() => {
  window.__dlName = null;
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.__dlName = this.download;
    return orig.apply(this, arguments);
  };
});
const [dl] = await Promise.all([
  p.waitForEvent('download', { timeout: 20000 }).catch(() => null),
  p.evaluate(() => document.getElementById('zpGo').click())
]);
t(!!dl, 'کلیکِ «ساختنِ فایلِ فشرده» یک فایل تحویل می‌دهد');
if (dl) {
  const nm = await p.evaluate(() => window.__dlName);
  t(/^بسته-.+\.zip$/.test(String(nm || '')),
    'نامش فارسی است و پسوندش zip', nm + '  (کروم: ' + dl.suggestedFilename() + ')');
  const f = join(dir, 'dl.zip');
  await dl.saveAs(f);
  let o = '';
  try { o = execFileSync('unzip', ['-l', f], { encoding: 'utf8' }); } catch (e) { o = 'ERR'; }
  t(/متن\.txt/.test(o), 'و فایلِ ما داخلش است',
    o.split('\n').filter(x => /txt/.test(x))[0]);
}
await p.waitForTimeout(300);
t(await p.evaluate(() => /فایل بسته شد/.test(document.getElementById('zpOut').textContent)),
  'و نتیجه با حجمِ قبل و بعد نوشته می‌شود',
  (await p.evaluate(() => document.getElementById('zpOut').textContent)).slice(0, 70));
t(!(await p.evaluate(() => document.getElementById('zpGo').disabled)),
  'و دکمه بعدش دوباره قابلِ استفاده است');

console.log('\n===== بستنِ بخش از پنل =====');
await api('/api/admin.planer/planners/' + SLUG, {
  method: 'PUT',
  body: JSON.stringify({ name: keep.name, user: keep.user, views: keep.views.filter(v => v !== 'zip') })
});
t(!(await one()).views.includes('zip'), 'ادمین بخش را بست');
await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'networkidle' });
await calm(p);
t(!(await p.evaluate(() => !!document.querySelector('.nav-list .navbtn[data-view="zip"]'))),
  'دکمهٔ منو از صفحه رفت');
t(!(await p.evaluate(() => !!document.getElementById('view-zip'))),
  'و خودِ بخش هم رفت — نه پنهان، پاک شده');

await api('/api/admin.planer/planners/' + SLUG, {
  method: 'PUT', body: JSON.stringify({ name: keep.name, user: keep.user, views: keep.views })
});
t((await one()).views.includes('zip'), 'و باز کردنش برمی‌گرداند');
await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'networkidle' });
await calm(p);
t(await p.evaluate(() => !!document.querySelector('.nav-list .navbtn[data-view="zip"]')),
  'دکمه برگشت');

t(errs.length === 0, 'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | '));

await b.close();
rmSync(dir, { recursive: true, force: true });
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
