/* PDF، که تا دیروز فقط بسته می‌شد.

   PDFِ اسکن‌شده تقریباً همیشه چند عکسِ بزرگ است در یک پوشش؛ یک برگِ
   A4 دو مگابایت. zip رویش کاری نمی‌کند چون همان عکس‌ها از قبل فشرده‌اند.
   راهِ کم‌کردنش این است که هر صفحه دوباره کشیده شود و به‌عنوان یک
   تصویرِ سبک برگردد.

   ولی این کار متنِ قابلِ انتخاب را می‌بَرد، و همین‌جا باید مرز گذاشت.
   این آزمون هر دو طرفِ مرز را می‌گیرد:

   یک) سندِ اسکن‌شده (بی‌متن) باید خیلی سبک شود، و خروجی باید PDFِ
   سالمی باشد که دوباره باز و کشیده شود — نه فقط فایلی که حجمش کم است.

   دو) سندِ متنی باید دست‌نخورده بماند. سبک‌شدنِ یک قرارداد به قیمتِ
   متنش، خرابی است نه ویژگی.

   ورودیِ هر دو با پایتون ساخته می‌شود، نه با کدِ خودمان. */
import { launch, calm } from './pw.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const SLUG = 'siamak';
const KPASS = process.env.VS_IT_PASS || 'siamaksiamak';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const dir = mkdtempSync(join(tmpdir(), 'zippdf-'));
const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
/* فقط خطای واقعیِ جاوااسکریپت. «۴۰۱ Unauthorized» پیش از ورود،
   خطای صفحه نیست — خودِ صفحه است که قبلِ رمز هم یک‌بار از API
   می‌پرسد. */
p.on('console', m => {
  if (m.type() !== 'error') return;
  const txt = m.text();
  if (/Failed to load resource|401|403|404/.test(txt)) return;
  if (!/(TypeError|ReferenceError|SyntaxError|RangeError|is not a function|undefined)/.test(txt)) return;
  errs.push('console: ' + txt);
});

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

/* ---------- یک «اسکن»: دو صفحه، هر صفحه یک jpeg درشت ---------- */
const jpg = await p.evaluate(async () => {
  const cv = document.createElement('canvas');
  cv.width = 2480; cv.height = 3508;                 /* A4 در ۳۰۰dpi */
  const cx = cv.getContext('2d');
  cx.fillStyle = '#f7f3ea'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.fillStyle = '#1a202c';
  for (let i = 0; i < 1200; i++) {
    cx.fillRect(220 + (i % 9) * 230, 300 + Math.floor(i / 9) * 24, 190 + (i % 7) * 4, 11);
  }
  for (let i = 0; i < 500; i++) {
    cx.fillStyle = 'rgba(' + (i % 255) + ',' + ((i * 13) % 255) + ',' + ((i * 29) % 255) + ',.5)';
    cx.fillRect((i * 173) % 2300, (i * 311) % 3300, 90, 60);
  }
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.95));
  const u = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return { b64: btoa(s), size: u.length, w: cv.width, h: cv.height };
});
t(jpg.size > 300 * 1024, 'تصویرِ یک برگِ اسکن ساخته شد', Math.round(jpg.size / 1024) + ' کیلوبایت');
writeFileSync(join(dir, 'page.jpg'), Buffer.from(jpg.b64, 'base64'));

/* PDF را پایتون می‌نویسد — نویسندهٔ مستقل، تا خواندنِ ما با دنیا
   سنجیده شود نه با خودش. */
const MAKE_SCAN = `
import sys, os
d, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
img = open(os.path.join(d, 'page.jpg'), 'rb').read()
PW, PH = 595, 842
out = bytearray(b'%PDF-1.4\\n%\\xe2\\xe3\\xcf\\xd3\\n')
offs = {}
def obj(n, dict_, stream=None):
    offs[n] = len(out)
    out.extend(('%d 0 obj\\n%s\\n' % (n, dict_)).encode('latin-1'))
    if stream is not None:
        out.extend(b'stream\\n'); out.extend(stream); out.extend(b'\\nendstream\\n')
    out.extend(b'endobj\\n')
draw = ('q %d 0 0 %d 0 0 cm /Im0 Do Q' % (PW, PH)).encode('latin-1')
obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
obj(2, '<< /Type /Pages /Kids [ 3 0 R 6 0 R ] /Count 2 >>')
for k in (0, 1):
    base = 3 + k * 3
    obj(base, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %d] /Resources << /XObject << /Im0 %d 0 R >> >> /Contents %d 0 R >>' % (PW, PH, base + 1, base + 2))
    obj(base + 1, '<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length %d >>' % (w, h, len(img)), img)
    obj(base + 2, '<< /Length %d >>' % len(draw), draw)
x = len(out)
out.extend(b'xref\\n0 9\\n0000000000 65535 f \\n')
for n in range(1, 9):
    out.extend(('%010d 00000 n \\n' % offs[n]).encode('latin-1'))
out.extend(('trailer\\n<< /Size 9 /Root 1 0 R >>\\nstartxref\\n%d\\n%%%%EOF\\n' % x).encode('latin-1'))
path = os.path.join(d, 'scan.pdf')
open(path, 'wb').write(bytes(out))
print(os.path.getsize(path))
`;
const scanSize = parseInt(execFileSync('python3',
  ['-I', '-c', MAKE_SCAN, dir, String(jpg.w), String(jpg.h)], { encoding: 'utf8' }).trim(), 10);
t(scanSize > 600 * 1024, 'و یک PDFِ دوصفحه‌ایِ اسکن با پایتون ساخته شد',
  Math.round(scanSize / 1024) + ' کیلوبایت');

/* ---------- و یک PDFِ متنی ---------- */
const MAKE_TEXT = `
import sys, os
d = sys.argv[1]
body = b'BT /F1 14 Tf 60 780 Td 16 TL (Gharardad - bande 1: tarafeyn tavafogh kardand) Tj T* '
for i in range(40):
    body += ('(satr %d: in yek matne vagheist ke bayad dast nakhorde bemanad) Tj T* ' % i).encode()
body += b'ET'
out = bytearray(b'%PDF-1.4\\n')
offs = {}
def obj(n, dict_, stream=None):
    offs[n] = len(out)
    out.extend(('%d 0 obj\\n%s\\n' % (n, dict_)).encode('latin-1'))
    if stream is not None:
        out.extend(b'stream\\n'); out.extend(stream); out.extend(b'\\nendstream\\n')
    out.extend(b'endobj\\n')
obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
obj(2, '<< /Type /Pages /Kids [ 3 0 R ] /Count 1 >>')
obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>')
obj(4, '<< /Length %d >>' % len(body), body)
obj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
x = len(out)
out.extend(b'xref\\n0 6\\n0000000000 65535 f \\n')
for n in range(1, 6):
    out.extend(('%010d 00000 n \\n' % offs[n]).encode('latin-1'))
out.extend(('trailer\\n<< /Size 6 /Root 1 0 R >>\\nstartxref\\n%d\\n%%%%EOF\\n' % x).encode('latin-1'))
path = os.path.join(d, 'matn.pdf')
open(path, 'wb').write(bytes(out))
print(os.path.getsize(path))
`;
const textSize = parseInt(execFileSync('python3', ['-I', '-c', MAKE_TEXT, dir], { encoding: 'utf8' }).trim(), 10);
t(textSize > 1000, 'و یک PDFِ متنی هم', textSize + ' بایت');

/* ---------- می‌دهیمش به بخش ---------- */
const give = async (file, name) => {
  const b64 = readFileSync(join(dir, file)).toString('base64');
  await p.evaluate(a => {
    const bin = atob(a.b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const dt = new DataTransfer();
    dt.items.add(new File([u], a.name, { type: 'application/pdf' }));
    document.getElementById('zpDrop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
  }, { b64, name });
  await p.waitForTimeout(250);
};

const build = async () => {
  await p.evaluate(() => {
    window.__dl = [];
    if (!HTMLAnchorElement.prototype.__spy) {
      const orig = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download) window.__dl.push(this.download);
        return orig.apply(this, arguments);
      };
      HTMLAnchorElement.prototype.__spy = true;
    }
  });
  const [dl] = await Promise.all([
    p.waitForEvent('download', { timeout: 120000 }).catch(() => null),
    p.evaluate(() => document.getElementById('zpGo').click())
  ]);
  const res = await p.evaluate(() => {
    const o = document.getElementById('zpOut');
    const first = o.querySelector('.zp-dls .btn');
    return {
      pct: (o.querySelector('.zp-res-pct') || {}).textContent || '',
      good: !!o.querySelector('.zp-res-pct.is-good'),
      why: (o.querySelector('.zp-why') || {}).textContent.replace(/\s+/g, ' ').trim(),
      firstName: first ? first.getAttribute('download') : ''
    };
  });
  return { dl, res };
};

console.log('\n===== اسکنِ دوصفحه‌ای =====');
await give('scan.pdf', 'اسکنِ قرارداد.pdf');
const tag = await p.evaluate(() => (document.querySelector('#zpList .zp-tag') || {}).textContent || '');
t(/اسکن باشد، سبک می‌شود/.test(tag), 'پیش از ساخت می‌گوید با PDF چه می‌کند', tag);

const r1 = await build();
t(!!r1.dl, 'ساخت تمام شد');
t(/PDFِ اسکن‌شده.*سبک شد/.test(r1.res.why), 'و می‌گوید PDF را سبک کرد',
  r1.res.why.slice(0, 120));
t(/\.pdf$/.test(r1.res.firstName || ''),
  'دکمهٔ اول خودِ PDFِ سبک‌شده است، نه zip', r1.res.firstName);
t(r1.res.good, 'درصدِ کاهش چشمگیر است', r1.res.pct.trim());

const outPdf = join(dir, 'out.pdf');
await r1.dl.saveAs(outPdf);
const outSize = statSync(outPdf).size;
t(outSize < scanSize / 2, 'PDF دستِ‌کم نصف شد',
  Math.round(scanSize / 1024) + ' ← ' + Math.round(outSize / 1024) + ' کیلوبایت');

const head = readFileSync(outPdf).subarray(0, 8).toString('latin1');
t(head === '%PDF-1.4', 'سرِ فایل همان PDF است', head);
const tail = readFileSync(outPdf).subarray(-20).toString('latin1');
t(/%%EOF/.test(tail), 'و پایانش هم', JSON.stringify(tail.trim()));

/* سالم‌بودنش را خودِ pdf.js می‌گوید، با باز کردن و کشیدنِ دوبارهٔ
   فایلی که ساختیم — نه با نگاه به حجمش. */
const reopen = await p.evaluate(async b64 => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const doc = await pdfjsLib.getDocument({ data: u }).promise;
  const pg = await doc.getPage(1);
  const vp = pg.getViewport({ scale: 1 });
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
  const cx = cv.getContext('2d');
  await pg.render({ canvasContext: cx, viewport: vp }).promise;
  const d = cx.getImageData(0, 0, cv.width, cv.height).data;
  let ink = 0;
  for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 200) ink++;
  return { pages: doc.numPages, w: Math.round(vp.width), h: Math.round(vp.height), ink: ink };
}, readFileSync(outPdf).toString('base64'));
t(reopen.pages === 2, 'هر دو صفحه سرِ جایشان‌اند', reopen.pages + ' صفحه');
t(reopen.w === 595 && reopen.h === 842, 'و اندازهٔ صفحه همان A4 مانده',
  reopen.w + '×' + reopen.h + ' نقطه');
t(reopen.ink > 20, 'و صفحه واقعاً کشیده می‌شود — سفیدِ خالی نیست',
  reopen.ink + ' نمونهٔ تیره');

await p.evaluate(() => document.getElementById('zpClear').click());
await p.waitForTimeout(150);

console.log('\n===== PDFِ متنی: دست نمی‌زنیم =====');
await give('matn.pdf', 'قرارداد متنی.pdf');
const r2 = await build();
t(!!r2.dl, 'ساخت تمام شد');
t(/متنی بود و دست‌نخورده ماند/.test(r2.res.why),
  'می‌گوید متنی بود و دست نزد — سبک‌کردنش به قیمتِ متن، خرابی است',
  r2.res.why.slice(0, 120));
t(!/PDFِ اسکن‌شده/.test(r2.res.why), 'و ادعا نمی‌کند سبکش کرده');
t(/\.zip$/.test(r2.res.firstName || ''),
  'و چون چیزی عوض نشده، همان بسته را می‌دهد', r2.res.firstName);

await p.evaluate(() => document.getElementById('zpClear').click());
await p.waitForTimeout(150);

console.log('\n===== و وقتی گفته‌اند به عکس‌ها دست نزن =====');
await give('scan.pdf', 'اسکنِ قرارداد.pdf');
await p.evaluate(() => document.querySelector('[data-zp-pre="none"]').click());
await p.waitForTimeout(200);
const tag3 = await p.evaluate(() => (document.querySelector('#zpList .zp-tag') || {}).textContent || '');
t(/از قبل فشرده/.test(tag3), 'PDF هم دست‌نخورده می‌ماند و همین را می‌گوید', tag3);
await p.evaluate(() => document.querySelector('[data-zp-pre="mid"]').click());

t(errs.filter(x => !/pdf\.js|Warning|TT:|fetchStandardFontData/i.test(x)).length === 0,
  'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 160));

await b.close();
rmSync(dir, { recursive: true, force: true });
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
