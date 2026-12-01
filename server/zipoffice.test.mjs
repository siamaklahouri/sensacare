/* فایلِ ورد، از داخل.

   اولین فایلی که دستِ کاربر بود یک وردِ نودودو مگابایتی بود، و
   فشرده‌ساز همان نودودو مگابایت را برگرداند — چون docx خودش zip است
   و «از قبل فشرده» حساب می‌شد. ولی نودودو مگابایت وردِ متن نیست:
   عکسِ دوربین است که وسطِ یک نامه چسبانده شده.

   پس فایلِ آفیس باز می‌شود، عکس‌های داخلش کوچک می‌شوند و دوباره بسته
   می‌شود. و این‌جا دو چیز باید ثابت شود، که دومی مهم‌تر است:

   یک) حجم واقعاً کم می‌شود.

   دو) فایل سالم می‌ماند. ورد به ارجاع‌های داخلیِ خودش حساس است: اگر
   نامِ یک ورودی عوض شود یا بایتِ document.xml تکان بخورد، فایل خراب
   می‌شود و کسی تا وقتی بازش نکند نمی‌فهمد. پس ورودیِ آزمون را
   zipfileِ پایتون می‌سازد (نه کدِ خودمان) و خروجی را هم همان و unzip
   می‌خوانند: نامِ همهٔ ورودی‌ها، بایتِ متن، و قالبِ هر عکس. */
import { launch, calm } from './pw.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const SLUG = 'siamak';
const KPASS = process.env.VS_IT_PASS || 'siamaksiamak';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const dir = mkdtempSync(join(tmpdir(), 'zipoffice-'));
const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

/* این آزمون عمداً راهِ داخلِ مرورگر را می‌سنجد، نه راهِ سرور: روی
   سروری که Ghostscript و ImageMagick ندارد، همین راه تنها راه است و
   باید کار کند. پس وانمود می‌کنیم سرور هیچ ابزاری ندارد. */
await p.route('**/squeeze/caps', r => r.fulfill({
  status: 200, contentType: 'application/json',
  body: JSON.stringify({ ok: true, gs: false, convert: false, soffice: false, ffmpeg: false, max: 1 })
}));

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
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="zip"]').click());
await p.waitForTimeout(400);

/* ---------- عکس‌ها: از خودِ مرورگر، چون تنها جایی است که عکسِ
     واقعیِ jpeg و png می‌سازد ---------- */
const pics = await p.evaluate(async () => {
  const draw = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const cx = cv.getContext('2d');
    const g = cx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1a365d'); g.addColorStop(.5, '#dd6b20'); g.addColorStop(1, '#2f855a');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      cx.fillStyle = 'rgba(' + (i % 255) + ',' + ((i * 11) % 255) + ',' + ((i * 7) % 255) + ',.55)';
      cx.fillRect((i * 97) % (w - 60), (i * 61) % (h - 40), 55, 38);
    }
    return cv;
  };
  const b64 = async (cv, type, q) => {
    const blob = await new Promise(r => cv.toBlob(r, type, q));
    const u = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
    return { b64: btoa(s), size: u.length };
  };
  return {
    big: await b64(draw(2600, 1700), 'image/png'),
    jpg: await b64(draw(2400, 1500), 'image/jpeg', 0.95),
    logo: await b64(draw(64, 64), 'image/png')
  };
});
t(pics.big.size > 200 * 1024, 'عکسِ png بزرگ ساخته شد', pics.big.size + ' بایت');
t(pics.jpg.size > 100 * 1024, 'و یک jpeg هم', pics.jpg.size + ' بایت');

for (const [k, v] of Object.entries(pics))
  writeFileSync(join(dir, k + '.bin'), Buffer.from(v.b64, 'base64'));

/* ---------- خودِ docx را پایتون می‌بندد ---------- */
const DOC_TEXT = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  '<w:body><w:p><w:r><w:t>متنی که باید بیت‌به‌بیت همان بماند</w:t></w:r></w:p></w:body></w:document>';
writeFileSync(join(dir, 'document.xml'), DOC_TEXT, 'utf8');

const BUILD = `
import sys, zipfile, os
d = sys.argv[1]
doc = os.path.join(d, 'nameh.docx')
z = zipfile.ZipFile(doc, 'w')
z.writestr('[Content_Types].xml',
  '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  '<Default Extension="png" ContentType="image/png"/>'
  '<Default Extension="jpeg" ContentType="image/jpeg"/>'
  '<Default Extension="xml" ContentType="application/xml"/></Types>',
  zipfile.ZIP_DEFLATED)
z.writestr('_rels/.rels', '<?xml version="1.0"?><Relationships/>', zipfile.ZIP_DEFLATED)
z.writestr('word/', b'')
z.write(os.path.join(d, 'document.xml'), 'word/document.xml', zipfile.ZIP_DEFLATED)
z.write(os.path.join(d, 'big.bin'),  'word/media/image1.png',  zipfile.ZIP_STORED)
z.write(os.path.join(d, 'jpg.bin'),  'word/media/image2.jpeg', zipfile.ZIP_DEFLATED)
z.write(os.path.join(d, 'logo.bin'), 'word/media/logo.png',    zipfile.ZIP_STORED)
z.close()
print(os.path.getsize(doc))
`;
const docSize = parseInt(execFileSync('python3', ['-I', '-c', BUILD, dir], { encoding: 'utf8' }).trim(), 10);
t(docSize > 300 * 1024, 'یک docx واقعی با zipfileِ پایتون بسته شد', docSize + ' بایت');

const docB64 = readFileSync(join(dir, 'nameh.docx')).toString('base64');

/* ---------- می‌دهیمش به بخش ---------- */
await p.evaluate(b64 => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const dt = new DataTransfer();
  dt.items.add(new File([u], 'نامهٔ اداری.docx',
    { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  document.getElementById('zpDrop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
}, docB64);
await p.waitForTimeout(300);

const tag = await p.evaluate(() => (document.querySelector('#zpList .zp-tag') || {}).textContent || '');
t(/عکس‌های داخلش کوچک می‌شوند/.test(tag),
  'پیش از ساخت می‌گوید با فایلِ ورد چه می‌کند', tag);

await p.evaluate(() => {
  window.__dl = [];
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.__dl.push(this.download);
    return orig.apply(this, arguments);
  };
});
const [dl] = await Promise.all([
  p.waitForEvent('download', { timeout: 60000 }).catch(() => null),
  p.evaluate(() => document.getElementById('zpGo').click())
]);
t(!!dl, 'ساخت تمام شد و فایلی تحویل داد');

const res = await p.evaluate(() => {
  const o = document.getElementById('zpOut');
  const first = o.querySelector('.zp-dls .btn');
  return {
    pct: (o.querySelector('.zp-res-pct') || {}).textContent || '',
    good: !!o.querySelector('.zp-res-pct.is-good'),
    why: (o.querySelector('.zp-why') || {}).textContent || '',
    firstName: first ? first.getAttribute('download') : '',
    firstTxt: first ? first.textContent : '',
    dl: window.__dl.slice()
  };
});
t(/از داخل کوچک شد/.test(res.why), 'و می‌گوید فایلِ آفیس را از داخل کوچک کرد',
  res.why.replace(/\s+/g, ' ').trim().slice(0, 110));
t(res.good, 'درصدِ کاهش چشمگیر است', res.pct.trim());
t(/\.docx$/.test(res.firstName || ''),
  'دکمهٔ اول خودِ فایلِ ورد است، نه zip — چیزی که آدم می‌خواهد همان است',
  res.firstName + ' / ' + res.firstTxt.trim());
t((res.dl[0] || '').endsWith('.docx'), 'و دانلودِ خودکار هم همان را داد', res.dl.join(' | '));

/* ---------- خروجی را دو ابزارِ دیگر می‌خوانند ---------- */
/* خودِ فایلی که دانلود شد را می‌گیریم، نه کپیِ دیگری از آن: صفحه
   اجازهٔ fetch روی نشانیِ blob خودش را ندارد (connect-src 'self')، و
   مهم‌تر این‌که آن‌چه باید سالم باشد همان است که به دستِ کاربر
   می‌رسد. */
const outPath = join(dir, 'out.docx');
await dl.saveAs(outPath);
const outSize = readFileSync(outPath).length;
t(outSize < docSize / 2, 'فایلِ ورد دستِ‌کم نصف شد',
  Math.round(docSize / 1024) + ' ← ' + Math.round(outSize / 1024) + ' کیلوبایت');

let u = '';
try { u = execFileSync('unzip', ['-t', outPath], { encoding: 'utf8' }); }
catch (e) { u = 'ERR ' + (e.stdout || e.message || ''); }
t(/No errors detected/i.test(u), 'unzip فایل را بی‌خطا می‌خواند',
  u.trim().split('\n').pop());

const CHECK = `
import sys, zipfile, json
a = zipfile.ZipFile(sys.argv[1]); bb = zipfile.ZipFile(sys.argv[2])
na = a.namelist(); nb = bb.namelist()
def sz(z, n): return z.getinfo(n).file_size
print(json.dumps({
  "bad": bb.testzip(),
  "names_same": na == nb,
  "names_a": na, "names_b": nb,
  "doc_same": a.read('word/document.xml') == bb.read('word/document.xml'),
  "logo_same": a.read('word/media/logo.png') == bb.read('word/media/logo.png'),
  "png": [sz(a,'word/media/image1.png'), sz(bb,'word/media/image1.png'),
          bb.read('word/media/image1.png')[:4].hex()],
  "jpg": [sz(a,'word/media/image2.jpeg'), sz(bb,'word/media/image2.jpeg'),
          bb.read('word/media/image2.jpeg')[:2].hex()],
  "ctypes_same": a.read('[Content_Types].xml') == bb.read('[Content_Types].xml')
}, ensure_ascii=False))
`;
let c = {};
try {
  c = JSON.parse(execFileSync('python3', ['-I', '-c', CHECK, join(dir, 'nameh.docx'), outPath],
    { encoding: 'utf8' }));
} catch (e) { c = { err: String(e.message || e) }; }

t(c.bad === null, 'zipfileِ پایتون: CRC همهٔ ورودی‌ها درست است', JSON.stringify(c.bad));
t(c.names_same === true,
  'نامِ همهٔ ورودی‌ها عینِ قبل است — ارجاع‌های داخلیِ ورد به همین بسته‌اند',
  c.names_same ? (c.names_b || []).length + ' ورودی' :
    JSON.stringify(c.names_a) + ' ≠ ' + JSON.stringify(c.names_b));
t(c.doc_same === true, 'و متنِ سند بیت‌به‌بیت همان مانده');
t(c.ctypes_same === true, 'و [Content_Types].xml هم');
t(c.logo_same === true,
  'نشانهٔ کوچک دست‌نخورده ماند — عکسِ ریز هم سودی ندارد هم کیفیتش حساس است');
t(!!c.png && c.png[1] < c.png[0] / 2, 'عکسِ png داخلش نصف هم نشد، کمتر شد',
  c.png && (Math.round(c.png[0] / 1024) + ' ← ' + Math.round(c.png[1] / 1024) + ' کیلوبایت'));
t(!!c.png && c.png[2] === '89504e47',
  'و همان png ماند — بایتِ jpeg زیرِ نامِ png، عکسِ خرابِ ورد می‌شود', c.png && c.png[2]);
t(!!c.jpg && c.jpg[1] < c.jpg[0], 'jpeg داخلش هم سبک‌تر شد',
  c.jpg && (Math.round(c.jpg[0] / 1024) + ' ← ' + Math.round(c.jpg[1] / 1024) + ' کیلوبایت'));
t(!!c.jpg && c.jpg[2] === 'ffd8', 'و همان jpeg ماند', c.jpg && c.jpg[2]);

console.log('\n===== و وقتی گفته‌اند به عکس‌ها دست نزن =====');
await p.evaluate(() => document.querySelector('[data-zp-pre="none"]').click());
await p.waitForTimeout(200);
const tag2 = await p.evaluate(() => (document.querySelector('#zpList .zp-tag') || {}).textContent || '');
t(/از قبل فشرده/.test(tag2), 'فایلِ ورد دست‌نخورده می‌ماند و همین را هم می‌گوید', tag2);
await p.evaluate(() => document.querySelector('[data-zp-pre="mid"]').click());

t(errs.length === 0, 'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | '));

await b.close();
rmSync(dir, { recursive: true, force: true });
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
