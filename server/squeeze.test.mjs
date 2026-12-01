/* فشرده‌سازی روی سرور، از مرورگر تا فایلی که برمی‌گردد.

   نسخهٔ اولِ این بخش همه‌اش در مرورگر بود و برای فایلِ واقعیِ کاربر
   هیچ کرد: یک وردِ نودودو مگابایتی نودودو مگابایت برگشت. چون حجمِ
   چنین فایلی از چیزهایی است که مرورگر نمی‌تواند بازشان کند — عکسِ
   emf که از آفیس کپی شده، bmp، تصویرِ اسکن داخلِ PDF.

   این آزمون همان مسیری را می‌رود که کاربر می‌رود: فایل از صفحه
   می‌رود، روی سرور کوچک می‌شود، و برمی‌گردد. و بعد خروجی را به
   ابزارهای مستقل می‌دهد — unzip و zipfileِ پایتون و pdfinfo — چون
   «حجمش کم شد» بی «سالم ماند» هیچ است.

   اگر ابزارهای سرور نصب نباشند، آزمون همان را می‌گوید و رد می‌شود:
   روی ماشینی که gs ندارد، نبودِ gs خطای کدِ ما نیست. */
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

const have = c => { try { execFileSync('command', ['-v', c]); return true; } catch (e) { }
  try { execFileSync(c, ['--version'], { stdio: 'ignore' }); return true; } catch (e) { return false; } };

const dir = mkdtempSync(join(tmpdir(), 'sqz-'));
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
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="zip"]').click());
await p.waitForTimeout(600);

console.log('===== سرور چه می‌تواند =====');
const caps = await p.evaluate(async () => {
  const r = await fetch(KARTABL_API + '/squeeze/caps', { credentials: 'same-origin' });
  return r.ok ? await r.json() : { err: r.status };
});
t(caps && caps.ok === true, 'صفحه می‌تواند توانِ سرور را بپرسد', JSON.stringify(caps));
t(typeof caps.max === 'number' && caps.max > 1e6, 'و سقفِ حجم را می‌گوید',
  caps.max && Math.round(caps.max / 1048576) + ' مگابایت');

if (!caps.convert || !caps.gs) {
  console.log('\n   — ابزارهای سرور روی این ماشین نیستند (gs=' + caps.gs +
              ' convert=' + caps.convert + '). بقیهٔ آزمون رد شد.');
  t(true, 'نبودِ ابزار، خطای کدِ ما نیست — همان‌جا راهِ مرورگر می‌ماند');
  await b.close();
  rmSync(dir, { recursive: true, force: true });
  console.log('\n' + ok + ' ok, ' + bad + ' bad');
  process.exit(bad ? 1 : 0);
}

/* ---------- یک ورد با bmp و png و jpg داخلش ---------- */
const pics = await p.evaluate(async () => {
  const draw = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const cx = cv.getContext('2d');
    const g = cx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1a365d'); g.addColorStop(.5, '#dd6b20'); g.addColorStop(1, '#2f855a');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      cx.fillStyle = 'rgba(' + (i % 255) + ',' + ((i * 13) % 255) + ',' + ((i * 7) % 255) + ',.5)';
      cx.fillRect((i * 101) % (w - 70), (i * 57) % (h - 50), 65, 45);
    }
    return cv;
  };
  const b64 = async (cv, type, q) => {
    const blob = await new Promise(r => cv.toBlob(r, type, q));
    const u = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
    return btoa(s);
  };
  return { png: await b64(draw(2400, 1600), 'image/png'),
           jpg: await b64(draw(2200, 1500), 'image/jpeg', 0.96) };
});
writeFileSync(join(dir, 'a.png'), Buffer.from(pics.png, 'base64'));
writeFileSync(join(dir, 'a.jpg'), Buffer.from(pics.jpg, 'base64'));
execFileSync('convert', [join(dir, 'a.png'), join(dir, 'a.bmp')]);

const MK = `
import sys, os, zipfile
d = sys.argv[1]
z = zipfile.ZipFile(os.path.join(d, 'in.docx'), 'w')
z.writestr('[Content_Types].xml',
  '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  '<Default Extension="bmp" ContentType="image/bmp"/><Default Extension="png" ContentType="image/png"/>'
  '<Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="xml" ContentType="application/xml"/>'
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/></Types>',
  zipfile.ZIP_DEFLATED)
z.writestr('_rels/.rels', '<?xml version="1.0"?><Relationships/>', zipfile.ZIP_DEFLATED)
z.writestr('word/document.xml', '<?xml version="1.0"?><w:document xmlns:w="x"><w:body>matn</w:body></w:document>', zipfile.ZIP_DEFLATED)
z.writestr('word/_rels/document.xml.rels',
  '<?xml version="1.0"?><Relationships>'
  '<Relationship Id="r1" Target="media/image1.bmp"/>'
  '<Relationship Id="r2" Target="media/image2.png"/>'
  '<Relationship Id="r3" Target="media/image3.jpg"/></Relationships>', zipfile.ZIP_DEFLATED)
z.write(os.path.join(d,'a.bmp'), 'word/media/image1.bmp', zipfile.ZIP_DEFLATED)
z.write(os.path.join(d,'a.png'), 'word/media/image2.png', zipfile.ZIP_DEFLATED)
z.write(os.path.join(d,'a.jpg'), 'word/media/image3.jpg', zipfile.ZIP_DEFLATED)
z.close()
print(os.path.getsize(os.path.join(d, 'in.docx')))
`;
const docSize = parseInt(execFileSync('python3', ['-I', '-c', MK, dir], { encoding: 'utf8' }).trim(), 10);
t(docSize > 2e6, 'یک docx پُرعکس با پایتون ساخته شد',
  Math.round(docSize / 1048576) + ' مگابایت');

/* ---------- همان مسیری که کاربر می‌رود ---------- */
const send = async (file, name, ext) => {
  const b64 = readFileSync(join(dir, file)).toString('base64');
  return await p.evaluate(async a => {
    const bin = atob(a.b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const f = new File([u], a.name);
    const r = await fetch(KARTABL_API + '/squeeze?ext=' + a.ext + '&pre=mid', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/octet-stream' }, body: f
    });
    if (!r.ok) return { err: r.status };
    if ((r.headers.get('x-squeeze') || '') !== 'ok') {
      let j = {};
      try { j = await r.json(); } catch (e) { }
      return { skip: j.skip || '?', kind: j.kind || '' };
    }
    const blob = await r.blob();
    const u2 = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < u2.length; i++) s += String.fromCharCode(u2[i]);
    return { b64: btoa(s), size: u2.length, ext: r.headers.get('x-squeeze-ext'),
             kind: r.headers.get('x-squeeze-kind') };
  }, { b64, name, ext });
};

console.log('\n===== فایلِ ورد =====');
const rDoc = await send('in.docx', 'nameh.docx', 'docx');
t(!rDoc.err && !rDoc.skip, 'سرور فایل را گرفت و پس داد', JSON.stringify(rDoc.err || rDoc.skip || 'ok'));
if (rDoc.b64) {
  writeFileSync(join(dir, 'out.docx'), Buffer.from(rDoc.b64, 'base64'));
  const outSize = statSync(join(dir, 'out.docx')).size;
  t(outSize < docSize / 3, "و دستِ‌کم سه برابر کوچک‌تر شد",
    Math.round(docSize / 1048576 * 100) / 100 + ' ← ' +
    Math.round(outSize / 1048576 * 100) / 100 + ' مگابایت');
  t(rDoc.kind === 'office', 'و خودش می‌گوید با چه چیزی طرف بوده', rDoc.kind);

  let u = '';
  try { u = execFileSync('unzip', ['-t', join(dir, 'out.docx')], { encoding: 'utf8' }); }
  catch (e) { u = 'ERR'; }
  t(/No errors detected/i.test(u), 'unzip فایل را بی‌خطا می‌خواند');

  const CHK = `
import sys, json, zipfile
a = zipfile.ZipFile(sys.argv[1]); b = zipfile.ZipFile(sys.argv[2])
print(json.dumps({
  "bad": b.testzip(),
  "same_count": len(a.namelist()) == len(b.namelist()),
  "doc_same": a.read('word/document.xml') == b.read('word/document.xml'),
  "rels": b.read('word/_rels/document.xml.rels').decode(),
  "names": b.namelist()
}, ensure_ascii=False))
`;
  let c = {};
  try {
    c = JSON.parse(execFileSync('python3',
      ['-I', '-c', CHK, join(dir, 'in.docx'), join(dir, 'out.docx')], { encoding: 'utf8' }));
  } catch (e) { c = { err: String(e.message || e) }; }
  t(c.bad === null, 'CRC همهٔ ورودی‌ها درست است');
  t(c.same_count === true, 'و شمارِ ورودی‌ها همان مانده', (c.names || []).length + '');
  t(c.doc_same === true, 'و متنِ سند بیت‌به‌بیت همان');
  t(!!c.rels && !/image1\.bmp/.test(c.rels) && /image1\.(jpeg|png)/.test(c.rels),
    'و ارجاعِ عکسِ bmp با نامِ تازه‌اش به‌روز شده — وگرنه ورد فایل را خراب می‌خواند',
    (String(c.rels || '').match(/media\/[^"]+/g) || []).join(' '));
}

console.log('\n===== PDFِ اسکن =====');
execFileSync('convert', [join(dir, 'a.jpg'), '-resize', '2480x3508!',
  '-density', '300', '-units', 'PixelsPerInch', join(dir, 'page.jpg')]);
const MKP = `
import sys, os
d = sys.argv[1]
img = open(os.path.join(d, 'page.jpg'), 'rb').read()
PW, PH = 595, 842
out = bytearray(b'%PDF-1.4\\n%\\xe2\\xe3\\xcf\\xd3\\n'); offs = {}
def obj(n, dd, st=None):
    offs[n] = len(out); out.extend(('%d 0 obj\\n%s\\n' % (n, dd)).encode('latin-1'))
    if st is not None: out.extend(b'stream\\n'); out.extend(st); out.extend(b'\\nendstream\\n')
    out.extend(b'endobj\\n')
draw = ('q %d 0 0 %d 0 0 cm /Im0 Do Q' % (PW, PH)).encode()
obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
obj(2, '<< /Type /Pages /Kids [ 3 0 R ] /Count 1 >>')
obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %d] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>' % (PW, PH))
obj(4, '<< /Type /XObject /Subtype /Image /Width 2480 /Height 3508 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length %d >>' % len(img), img)
obj(5, '<< /Length %d >>' % len(draw), draw)
x = len(out); out.extend(b'xref\\n0 6\\n0000000000 65535 f \\n')
for n in range(1, 6): out.extend(('%010d 00000 n \\n' % offs[n]).encode())
out.extend(('trailer\\n<< /Size 6 /Root 1 0 R >>\\nstartxref\\n%d\\n%%%%EOF\\n' % x).encode())
open(os.path.join(d, 'scan.pdf'), 'wb').write(bytes(out))
print(os.path.getsize(os.path.join(d, 'scan.pdf')))
`;
const pdfSize = parseInt(execFileSync('python3', ['-I', '-c', MKP, dir], { encoding: 'utf8' }).trim(), 10);
const rPdf = await send('scan.pdf', 'scan.pdf', 'pdf');
t(!rPdf.err && !rPdf.skip, 'PDF هم رفت و برگشت', JSON.stringify(rPdf.err || rPdf.skip || 'ok'));
if (rPdf.b64) {
  writeFileSync(join(dir, 'out.pdf'), Buffer.from(rPdf.b64, 'base64'));
  const o = statSync(join(dir, 'out.pdf')).size;
  t(o < pdfSize / 2, 'و دستِ‌کم نصف شد',
    Math.round(pdfSize / 1024) + ' ← ' + Math.round(o / 1024) + ' کیلوبایت');
  let info = '';
  try { info = execFileSync('pdfinfo', [join(dir, 'out.pdf')], { encoding: 'utf8' }); }
  catch (e) { info = 'ERR'; }
  t(/Pages:\s+1/.test(info), 'و هنوز یک PDFِ سالمِ یک‌صفحه‌ای است',
    (info.match(/Pages:.*/) || [''])[0].trim());
}

console.log('\n===== مرزها =====');
const big = await p.evaluate(async () => {
  const u = new Uint8Array(1024);
  const r = await fetch(KARTABL_API + '/squeeze?ext=exe&pre=mid', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/octet-stream' }, body: u
  });
  let j = {};
  try { j = await r.json(); } catch (e) { }
  return { status: r.status, skip: j.skip };
});
t(big.status === 200 && big.skip === 'kind',
  'نوعی که کاری رویش نمی‌شود کرد، صریح رد می‌شود نه با خطا', JSON.stringify(big));

t(errs.length === 0, 'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 140));

await b.close();
rmSync(dir, { recursive: true, force: true });
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
