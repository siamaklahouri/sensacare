/* ==================== کم‌کردنِ حجمِ فایل، روی سرور ====================
   اولین نسخهٔ این بخش همه‌اش در مرورگر بود و برای عکس خوب کار می‌کرد.
   ولی اولین فایلِ واقعی یک وردِ نودودو مگابایتی بود و نودودو مگابایت
   ماند. علتش روشن است: حجمِ چنین فایلی از عکس‌هایی است که مرورگر
   نمی‌تواند بازشان کند — emf و wmf که از آفیس کپی شده‌اند، tiff،
   bmp — و از PDFی که فقط ابزارِ واقعی می‌تواند بازنویسی‌اش کند.

   همان سایت‌هایی هم که این کار را می‌کنند، در مرورگر نمی‌کنند: فایل
   را می‌برند روی سرور و با Ghostscript و ImageMagick و LibreOffice
   کار می‌کنند. این‌جا هم همان، با این فرق که سرور خودِ سرورِ همین
   کارتابل است و فایل جایی بیرون نمی‌رود.

   چهار مرز که این فایل را از یک دهانهٔ باز جدا می‌کند:

   یک) هیچ رشته‌ای از کاربر به پوسته نمی‌رسد. execFile با فهرستِ
   آرگومان صدا زده می‌شود، نه shell، و نامِ فایل هیچ‌وقت نمی‌شود مسیر:
   پسوند از یک فهرستِ بسته انتخاب می‌شود و نامِ روی دیسک را خودمان
   می‌سازیم.

   دو) یک کار در هر زمان. سه نفر که هم‌زمان ویدیو بفرستند، CPU سرور
   را می‌خوابانند و بقیهٔ کارتابل‌ها هم با آن می‌خوابند.

   سه) هر کار مهلت دارد و سرِ مهلت کشته می‌شود. فایلِ خراب می‌تواند
   gs را تا ابد بچرخاند.

   چهار) پوشهٔ موقت در finally پاک می‌شود، حتی وقتی کار شکست. فایلِ
   کسی روی سرور نمی‌ماند. */
import { execFile } from 'node:child_process';
import { mkdtemp, rm, readFile, writeFile, stat, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readZip, writeZip } from './zipio.js';

/* سقفِ یک فایل. بالاتر از این، خواندنش در حافظه خودش یک مشکل
   می‌شود و سرورِ کارتابل سرورِ تبدیلِ ویدیو نیست. */
export const SQ_MAX = 150 * 1024 * 1024;

const KINDS = {
  image:  /^(jpe?g|png|webp|bmp|tiff?)$/i,
  pdf:    /^pdf$/i,
  /* فقط docx و xlsx و pptx نبود: یک شرکت پر است از docm (با ماکرو)
     و dotx (قالب) و odt. همه‌شان zip‌اند با همان ساختار، و همه‌شان
     همان عکس‌های درشت را داخل دارند. */
  office: /^(docx|docm|dotx|dotm|xlsx|xlsm|xltx|pptx|pptm|potx|ppsx|odt|ods|odp)$/i,
  video:  /^(mp4|mkv|mov|avi|webm|wmv|m4v)$/i
};

export function kindOf(ext) {
  const e = String(ext || '').replace(/^\./, '').toLowerCase();
  for (const k of Object.keys(KINDS)) if (KINDS[k].test(e)) return k;
  return null;
}

export const PRESETS = {
  small: { side: 1280, q: 60, pdf: '/screen',  crf: 32, vh: 720,  dpi: 110 },
  mid:   { side: 1920, q: 80, pdf: '/ebook',   crf: 28, vh: 1080, dpi: 150 },
  fine:  { side: 3840, q: 92, pdf: '/printer', crf: 23, vh: 0,    dpi: 300 }
};
const preOf = p => PRESETS[String(p || 'mid')] || PRESETS.mid;

/* ---------- اجرای یک ابزار، با مهلت ---------- */
function run(cmd, args, ms) {
  return new Promise(resolve => {
    let done = false;
    const ch = execFile(cmd, args, { timeout: ms, maxBuffer: 1 << 20 },
      (err, out, errOut) => {
        if (done) return;
        done = true;
        resolve({ ok: !err, out: String(out || ''), err: String((err && err.message) || errOut || '') });
      });
    ch.on('error', () => {
      if (done) return;
      done = true;
      resolve({ ok: false, out: '', err: 'نشد اجرا شود' });
    });
  });
}

/* ---------- کدام ابزارها روی این سرور هستند ---------- */
let caps = null;

/* هست یا نیست را از PATH می‌پرسیم، نه با اجرا کردنش.

   اولین نسخه هر چهار ابزار را با «--version» صدا می‌زد. سه‌تایشان
   فوری جواب می‌دهند و LibreOffice بارِ اول حدودِ بیست ثانیه: پروفایلِ
   کاربری می‌سازد و بعد جواب می‌دهد. نتیجه‌اش این شد که اولین
   بازکردنِ کارتابل بیست ثانیه معلق ماند — آزمون‌ها هم همان‌جا روی
   «networkidle» وقت تمام کردند. بودنِ فایلِ اجرایی همان چیزی است که
   می‌خواهیم بدانیم، و خواندنش یک میلی‌ثانیه است. */
async function onPath(name) {
  const dirs = String(process.env.PATH || '/usr/local/bin:/usr/bin:/bin').split(':');
  for (const d of dirs) {
    if (!d) continue;
    try {
      await access(join(d, name), constants.X_OK);
      return true;
    } catch (e) { }
  }
  return false;
}

export async function tools() {
  if (caps) return caps;
  const [gs, im, so, ff] = await Promise.all([
    onPath('gs'), onPath('convert'), onPath('soffice'), onPath('ffmpeg')
  ]);
  caps = { gs, convert: im, soffice: so, ffmpeg: ff };
  return caps;
}
export function capsNow() { return caps; }

/* ---------- عکس ---------- */
/* «کانالِ شفافیت دارد» با «شفافیت دارد» یکی نیست، و این فرق چند
   برابرِ حجم است: هر عکسی که از اسکرین‌شات یا از بومِ مرورگر آمده
   کانالِ آلفا دارد ولی تمامش مات است. اگر به کانال نگاه کنیم،
   این‌ها png می‌مانند و png روی عکسِ واقعی چند برابرِ jpeg حجم
   می‌گیرد — یک bmpِ شش‌مگابایتی به‌جای ۲۷۰ کیلوبایت، یک‌ونیم مگابایت
   می‌شد.

   پس خودِ تصویر را می‌پرسیم، نه قالبش را: اگر تمامش مات است، jpeg. */
async function needsAlpha(path) {
  const r = await run('identify', ['-format', '%[opaque]', path], 15000);
  if (r.ok && /^\s*(true|false)\s*$/i.test(r.out)) return /false/i.test(r.out);
  /* نشد بفهمیم: محافظه‌کار باش و قالبِ بی‌افت را نگه دار. */
  const a = await run('identify', ['-format', '%A', path], 15000);
  return a.ok && /true|blend/i.test(a.out);
}

async function doImage(inPath, dir, P) {
  const cap = await tools();
  if (cap.convert) {
    const alpha = await needsAlpha(inPath);
    const out = join(dir, alpha ? 'out.png' : 'out.jpg');
    const args = [inPath, '-auto-orient', '-strip',
                  '-resize', P.side + 'x' + P.side + '>'];
    if (!alpha) args.push('-quality', String(P.q), '-interlace', 'none',
                          '-sampling-factor', '4:2:0');
    else args.push('-define', 'png:compression-level=9');
    args.push(out);
    const r = await run('convert', args, 120000);
    if (r.ok) return out;
    return null;
  }
  /* ImageMagick نبود. ffmpeg هم عکس می‌خوانَد و می‌نویسد — نه به
     خوبیِ آن، ولی تفاوتِ «نود مگابایت ماند» و «نود مگابایت شد سه
     مگابایت» از تفاوتِ این دو ابزار خیلی بزرگ‌تر است.

     «decrease» یعنی عکسِ کوچک‌تر از سقف بزرگ نشود، و qscale دو تا
     سی‌ویک است که برعکسِ کیفیتِ ImageMagick می‌شمارد. */
  if (cap.ffmpeg) {
    const out = join(dir, 'out.jpg');
    const q = Math.max(2, Math.min(31, Math.round(31 - (P.q / 100) * 29)));
    const r = await run('ffmpeg', ['-y', '-v', 'error', '-i', inPath,
      '-vf', "scale='min(" + P.side + ",iw)':-2:force_original_aspect_ratio=decrease",
      '-q:v', String(q), out], 120000);
    if (r.ok) return out;
  }
  return null;
}

/* ---------- PDF ----------
   Ghostscript متن و فونت را نگه می‌دارد و فقط تصویرها را بازنویسی
   می‌کند — یعنی برعکسِ تصویری‌کردنِ صفحه، سندِ قابلِ جست‌وجو همان
   می‌ماند. */
async function doPdf(inPath, dir, P) {
  const out = join(dir, 'out.pdf');
  const r = await run('gs', [
    '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.5',
    '-dPDFSETTINGS=' + P.pdf, '-dNOPAUSE', '-dQUIET', '-dBATCH', '-dSAFER',
    '-dDetectDuplicateImages=true', '-dCompressFonts=true',
    '-dColorImageDownsampleType=/Bicubic', '-dColorImageResolution=' + P.dpi,
    '-dGrayImageDownsampleType=/Bicubic', '-dGrayImageResolution=' + P.dpi,
    '-dMonoImageDownsampleType=/Subsample', '-dMonoImageResolution=' + (P.dpi * 2),
    '-sOutputFile=' + out, inPath
  ], 240000);
  return r.ok ? out : null;
}

/* ---------- ویدیو ---------- */
async function doVideo(inPath, dir, P) {
  const out = join(dir, 'out.mp4');
  const args = ['-y', '-i', inPath, '-c:v', 'libx264', '-preset', 'veryfast',
                '-crf', String(P.crf), '-pix_fmt', 'yuv420p'];
  if (P.vh) args.push('-vf', 'scale=-2:min(' + P.vh + '\\,ih)');
  args.push('-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out);
  const r = await run('ffmpeg', args, 900000);
  return r.ok ? out : null;
}

/* ---------- فایلِ آفیس ----------
   داخلش گشته می‌شود و هر عکسِ درشت دوباره ساخته می‌شود. نامِ ورودی
   اگر عوض شود (bmp که jpeg می‌شود) ارجاع‌هایش هم همان‌جا درست
   می‌شوند، وگرنه ورد فایل را خراب می‌خواند. */
const MEDIA = /(^|\/)(media|embeddings|pictures)\/[^/]+$/i;
const RASTER = /\.(jpe?g|png|bmp|tiff?|gif|webp)$/i;
const VECTOR = /\.(emf|wmf)$/i;
const SMALL = 60 * 1024;

async function doOffice(inPath, dir, P, cap) {
  const buf = await readFile(inPath);
  const ents = readZip(buf);
  if (!ents) return null;

  const renames = [];
  let changed = 0, k = 0;

  for (const e of ents) {
    if (!MEDIA.test(e.name) || !e.data || e.data.length < SMALL) continue;
    const raster = RASTER.test(e.name), vector = VECTOR.test(e.name);
    if (!raster && !vector) continue;
    if (vector && !cap.soffice) continue;
    if (++k > 400) break;                       /* سندِ عجیب: بس است */

    const ext = (e.name.match(/\.([a-z0-9]+)$/i) || [, 'bin'])[1].toLowerCase();
    const src = join(dir, 'm' + k + '.' + ext);
    await writeFile(src, e.data);

    let pic = src;
    if (vector) {
      /* emf و wmf را ImageMagick نمی‌خواند؛ LibreOffice می‌خواند. */
      const r = await run('soffice', ['--headless', '--norestore',
        '--convert-to', 'png', '--outdir', dir, src], 120000);
      const png = join(dir, 'm' + k + '.png');
      if (!r.ok) continue;
      try { await stat(png); } catch (err) { continue; }
      pic = png;
    }

    const out = await doImage(pic, dir, P);
    if (!out) continue;
    let nb;
    try { nb = await readFile(out); } catch (err) { continue; }
    await rm(out, { force: true });
    if (nb.length >= e.data.length) continue;

    const newExt = out.endsWith('.png') ? 'png' : 'jpeg';
    const base = e.name.replace(/\.[a-z0-9]+$/i, '');
    const newName = base + '.' + newExt;
    if (newName !== e.name) renames.push([e.name.split('/').pop(), newName.split('/').pop()]);
    e.name = newName;
    e.data = nb;
    changed++;
  }

  if (!changed) return null;

  /* ارجاع‌ها و فهرستِ نوع‌ها */
  if (renames.length) {
    for (const e of ents) {
      if (!/\.(rels|xml)$/i.test(e.name) || !e.data) continue;
      let txt = e.data.toString('utf8');
      let hit = false;
      for (const [from, to] of renames) {
        if (txt.includes(from)) { txt = txt.split(from).join(to); hit = true; }
      }
      if (hit) e.data = Buffer.from(txt, 'utf8');
    }
  }
  const ct = ents.find(e => e.name === '[Content_Types].xml');
  if (ct && ct.data) {
    let txt = ct.data.toString('utf8');
    for (const [ext, type] of [['jpeg', 'image/jpeg'], ['png', 'image/png']]) {
      if (!new RegExp('Extension="' + ext + '"', 'i').test(txt))
        txt = txt.replace(/(<Types[^>]*>)/i,
          '$1<Default Extension="' + ext + '" ContentType="' + type + '"/>');
    }
    ct.data = Buffer.from(txt, 'utf8');
  }

  const out = join(dir, 'out.' + (inPath.match(/\.([a-z0-9]+)$/i) || [, 'docx'])[1]);
  await writeFile(out, writeZip(ents));
  return out;
}

/* ---------- خودِ کار ----------
   یک کار در هر زمان: صفی که نوبت می‌دهد، نه قفلی که رد می‌کند. */
let queue = Promise.resolve();
function lane(fn) {
  const next = queue.then(fn, fn);
  queue = next.catch(() => { });
  return next;
}

/* فایل باید واقعاً همانی باشد که پسوندش می‌گوید.

   بی این، یک فایلِ خراب با پسوندِ pdf را Ghostscript «سبک» می‌کرد:
   چیزی از آن در نمی‌آورد ولی یک PDFِ کوچکِ تقریباً خالی می‌ساخت، و
   چون کوچک‌تر بود جایش را می‌گرفت. کاربر فایلِ خودش را می‌داد و یک
   پوستهٔ خالی می‌گرفت. دو بایتِ اولِ فایل جلوی همهٔ این را می‌گیرد. */
function looksLike(bytes, kind) {
  const b = bytes;
  if (!b || b.length < 8) return false;
  if (kind === 'pdf')
    return b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;   /* %PDF */
  if (kind === 'office')
    return b[0] === 0x50 && b[1] === 0x4b;                                      /* PK */
  return true;   /* عکس و ویدیو را خودِ ابزار می‌فهمد و بی‌صدا چیزی نمی‌سازد */
}

export async function squeeze(bytes, ext, preset) {
  const cap = await tools();
  const kind = kindOf(ext);
  if (!kind) return { skip: 'kind' };
  const pic = cap.convert || cap.ffmpeg;
  if (kind === 'image' && !pic) return { skip: 'tool' };
  if (kind === 'pdf' && !cap.gs) return { skip: 'tool' };
  if (kind === 'office' && !pic) return { skip: 'tool' };
  if (kind === 'video' && !cap.ffmpeg) return { skip: 'tool' };

  if (!looksLike(bytes, kind)) return { skip: 'broken', kind };

  const P = preOf(preset);
  const safe = String(ext).replace(/^\./, '').toLowerCase().replace(/[^a-z0-9]/g, '');

  return lane(async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sq-'));
    try {
      const inPath = join(dir, 'in.' + safe);
      await writeFile(inPath, bytes);

      let out = null;
      if (kind === 'image') out = await doImage(inPath, dir, P);
      else if (kind === 'pdf') out = await doPdf(inPath, dir, P);
      else if (kind === 'office') out = await doOffice(inPath, dir, P, cap);
      else if (kind === 'video') out = await doVideo(inPath, dir, P);
      if (!out) return { skip: 'failed', kind };

      const data = await readFile(out);
      /* اگر سبک‌تر نشد، همان اصلی بهتر است: کیفیتی رفته و چیزی
         به‌دست نیامده. */
      if (data.length >= bytes.length) return { skip: 'nogain', kind };
      return { data, kind, name: out.split('/').pop() };
    } catch (e) {
      return { skip: 'failed', kind, why: String((e && e.message) || e) };
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => { });
    }
  });
}
