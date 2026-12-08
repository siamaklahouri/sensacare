/* ==================== نگهبانِ قالب‌ها ====================
   یک خطِ خرابِ جاوااسکریپت در یک پارهٔ کوچک، تمامِ صفحهٔ کارتابل را
   می‌کُشد — چون همهٔ پاره‌ها داخلِ یک <script> کنار هم می‌نشینند و
   مرورگر از اولین خطای نحوی به بعد هیچ‌چیز را اجرا نمی‌کند. یک بار
   همین شد: صفحه بالا می‌آمد، ظاهرش سالم بود، و هیچ دکمه‌ای کار
   نمی‌کرد. تنها چیزی که گرفتش، مجموعهٔ کاملِ آزمون بود — نیم ساعت
   بعد.

   این نگهبان همان را در دو ثانیه می‌گیرد، بی‌آنکه مرورگری باز شود:
   صفحه را همان‌طور که سرور سرِهم می‌کند سرِهم می‌کند، بعد هر
   <script> را با خودِ موتورِ نود تجزیه می‌کند و هر <style> را
   می‌شمارد.

   جدا از آزمون‌ها هم اجرا می‌شود:   node server/tplcheck.mjs
   خروجیِ غیرصفر یعنی چیزی خراب است. */
import { readFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = p => join(ROOT, 'public', '_t', p);

export const PAGES = ['it.tpl', 'fin.tpl', 'admin.tpl', 'home.tpl'];

/* جاهای خالیِ صفحه را سرور پر می‌کند. برای تجزیه فقط باید چیزی
   بگذاریم که از نظرِ نحوی درست باشد — نه چیزی که درست کار کند. */
const FILL = {
  FEATOFF: '{}', VAULTSECS: '0', UNTIL: '0', JOBSEED: 'null',
  /* در کارتابل {{DEMO}} یک عدد است («= {{DEMO}} === 1»)؛ در صفحهٔ خانه
     همان نام نشانهٔ آغاز و پایانِ یک تکه است و سرور خودش برش می‌دارد.
     پس آن‌جا پیش از این جدول برداشته می‌شود و این‌جا فقط عدد می‌ماند. */
  DEMO: '0', LD: '', JOBTILES: '', JOBCOUNT: '0'
};

/* ---------- سرِهم کردنِ صفحه، همان‌طور که withParts می‌کند ---------- */
export function assemble(page) {
  const seen = new Set();
  const missing = [];
  const expand = (src, depth) => {
    if (depth > 12) throw new Error('حلقهٔ بی‌پایان در {{PART:…}}');
    return src.replace(/\{\{PART:([a-z0-9_-]{1,32})\}\}/g, (m, n) => {
      const f = T(join('p', n + '.tpl'));
      if (!existsSync(f)) { missing.push(n); return ''; }
      seen.add(n);
      return expand(readFileSync(f, 'utf8'), depth + 1);
    });
  };
  let html = expand(readFileSync(T(page), 'utf8'), 0);
  /* همان کاری که index.js با تکهٔ «دمو» صفحهٔ خانه می‌کند. */
  html = html.replace(/\{\{DEMO\}\}([\s\S]*?)\{\{\/DEMO\}\}/g, '$1');
  html = html.replace(/\{\{([A-Z/][A-Z_/]*)\}\}/g, (m, k) => (k in FILL ? FILL[k] : 'x'));
  return { html, parts: [...seen], missing };
}

/* ---------- شمارشِ آکولادِ CSS، با چشم‌پوشی از رشته و توضیح ----------
   شمارشِ خام کافی نیست: داخلِ url("…<svg …>") و داخلِ /* … *​/ هم
   آکولاد پیدا می‌شود. */
function cssDepth(css) {
  let d = 0, min = 0, i = 0, q = null, com = false;
  while (i < css.length) {
    const c = css[i], n = css[i + 1];
    if (com) { if (c === '*' && n === '/') { com = false; i += 2; continue; } i++; continue; }
    if (q) { if (c === '\\') { i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '/' && n === '*') { com = true; i += 2; continue; }
    if (c === '"' || c === "'") { q = c; i++; continue; }
    if (c === '{') d++;
    else if (c === '}') { d--; if (d < min) min = d; }
    i++;
  }
  return { end: d, min, open: q, comment: com };
}

/* ---------- تکه‌های <script> و <style> ---------- */
function blocks(html, tag) {
  const re = new RegExp('<' + tag + '([^>]*)>([\\s\\S]*?)</' + tag + '>', 'gi');
  const out = []; let m;
  while ((m = re.exec(html))) out.push({ attrs: m[1] || '', body: m[2] || '', at: m.index });
  return out;
}

const lineOf = (html, at) => html.slice(0, at).split('\n').length;

export function checkPage(page) {
  const bad = [];
  const { html, parts, missing } = assemble(page);
  missing.forEach(n => bad.push(`پارهٔ «${n}» وجود ندارد`));

  blocks(html, 'script').forEach(b => {
    if (/\ssrc\s*=/i.test(b.attrs)) return;
    if (/type\s*=\s*["']?application\/(ld\+)?json/i.test(b.attrs)) {
      try { JSON.parse(b.body); } catch (e) { bad.push(`JSON خطِ ${lineOf(html, b.at)}: ${e.message}`); }
      return;
    }
    try { new Script(b.body); }
    catch (e) { bad.push(`جاوااسکریپتِ خطِ ${lineOf(html, b.at)}: ${e.message}`); }
  });

  blocks(html, 'style').forEach(b => {
    const r = cssDepth(b.body);
    if (r.end !== 0) bad.push(`CSS خطِ ${lineOf(html, b.at)}: ${r.end > 0 ? r.end + ' آکولاد بسته نشده' : (-r.end) + ' آکولادِ اضافه'}`);
    if (r.min < 0) bad.push(`CSS خطِ ${lineOf(html, b.at)}: آکولادِ بسته پیش از باز`);
    if (r.open) bad.push(`CSS خطِ ${lineOf(html, b.at)}: رشتهٔ ${r.open} بسته نشده`);
    if (r.comment) bad.push(`CSS خطِ ${lineOf(html, b.at)}: توضیحِ /* بسته نشده`);
  });

  /* هیچ {{…}}ای نباید از سرِهم‌کردن جان سالم به در ببرد. */
  const left = [...new Set((html.match(/\{\{[^}]{1,40}\}\}/g) || []))];
  left.forEach(x => bad.push(`جای خالیِ پرنشده: ${x}`));

  return { page, parts: parts.length, bad };
}

/* ---------- نامِ نشانه‌ها ----------
   زنگوله‌ها نشانه‌شان را به‌صورتِ نامِ ساده می‌گیرند («warn»، «zip») و
   سرِ رندر به SVG تبدیلش می‌کنند. یک بار چهار جا نامِ شکلکی مانده بود
   («⏳»، «🔐») و نتیجه‌اش <use href="#i-⏳"> بود: نه خطایی، نه
   نشانه‌ای — فقط یک جای خالی. مرورگر چیزی نمی‌گوید و آزمونِ زندهٔ
   زنگوله فقط آن چند خبری را می‌بیند که دادهٔ آن لحظه ساخته باشد.
   پس این‌جا از روی خودِ متن سنجیده می‌شود، نه از روی بخت. */
export function checkIconNames() {
  const bad = [];
  const sprite = readFileSync(T(join('p', 'navicons.tpl')), 'utf8');
  const have = new Set([...sprite.matchAll(/id="i-([a-z0-9-]+)"/g)].map(m => m[1]));
  for (const f of ['admin.tpl', join('p', 'bell.tpl'), join('p', 'calevt.tpl')]) {
    const p2 = T(f);
    if (!existsSync(p2)) continue;
    const src = readFileSync(p2, 'utf8');
    for (const m of src.matchAll(/\badd\(\s*["'][a-z]+["']\s*,\s*["']([^"']*)["']/g)) {
      const v = m[1];
      if (/^\s*</.test(v)) continue;             /* خودش نشانه است */
      if (have.has(v)) continue;
      bad.push(`${f}: نشانهٔ «${v}» در نقشِ آیکن‌ها نیست`);
    }
  }
  return bad;
}

/* ---------- ثبتِ پاره‌ها در باندل ----------
   src/templates.js دستی نگه داشته می‌شود. پاره‌ای که آن‌جا نباشد هنوز
   کار می‌کند — سرور از ASSETS می‌خواندش — ولی هر خواندن یک
   زیرْدرخواست است و روی ورکر سقف دارد؛ همان‌جا که یک بار «Too many
   subrequests» داد و این فایل برای همان ساخته شد. دو پارهٔ تازه یک
   بار همین‌طور جا افتادند و هیچ‌چیز نگفت. */
export function checkRegistered() {
  const bad = [];
  const reg = readFileSync(join(ROOT, 'src', 'templates.js'), 'utf8');
  const have = new Set([...reg.matchAll(/\[\s*'([a-z0-9_-]+)'\s*,\s*p_/g)].map(m => m[1]));
  const used = new Set();
  const walk = src => {
    for (const m of src.matchAll(/\{\{PART:([a-z0-9_-]{1,32})\}\}/g)) {
      if (used.has(m[1])) continue;
      used.add(m[1]);
      const f = T(join('p', m[1] + '.tpl'));
      if (existsSync(f)) walk(readFileSync(f, 'utf8'));
    }
  };
  PAGES.forEach(pg => walk(readFileSync(T(pg), 'utf8')));
  for (const n of used) if (!have.has(n)) bad.push(`پارهٔ «${n}» در src/templates.js ثبت نشده`);
  return bad;
}

/* ---------- هر بخش باید قابلِ باز و بستن باشد ----------
   قاعده: هر بخشی که به کارتابل اضافه می‌شود، ادمین باید بتواند برای
   هر کاربر بازش بگذارد یا ببندد. این با دو چیز کار می‌کند — صفت
   data-feat="view:x" روی خودِ بخش و دکمه‌اش، و نامِ x در فهرستِ VIEWS
   در src/kartabl.js. اگر دومی جا بیفتد، بخش برای همه باز می‌ماند و
   هیچ‌جا تیکی برایش پیدا نمی‌شود. «قیمت بازار» یک بار همین‌طور آمد.

   این‌جا هر سه حالت سنجیده می‌شود: بخشی که در VIEWS نیست، بخشی که
   دکمه و قابش دو صفتِ ناهمخوان دارند، و بخشی که اصلاً data-feat
   ندارد (مگر ستون‌فقرات‌ها، که پایین نام برده شده‌اند). */
const SPINE = new Set(['dashboard', 'checklist', 'daily', 'cal', 'settings',
                       'guide', 'assistant', 'personal', 'news', 'chat', 'shared']);

export function checkToggles() {
  const bad = [];
  const src = readFileSync(join(ROOT, 'src', 'kartabl.js'), 'utf8');
  const blk = src.slice(src.indexOf('export const VIEWS'), src.indexOf('const ALL_VIEWS'));
  const known = new Set([...blk.matchAll(/id:\s*'([a-z0-9_-]+)'/g)].map(m => m[1]));

  for (const pg of ['it.tpl', 'fin.tpl']) {
    const { html } = assemble(pg);
    const navs = [...html.matchAll(/<button[^>]*class="navbtn"[^>]*>/g)].map(m => m[0]);
    for (const b of navs) {
      const v = (b.match(/data-view="([a-z0-9_-]+)"/) || [])[1];
      if (!v || SPINE.has(v)) continue;
      const f = (b.match(/data-feat="view:([a-z0-9_-]+)"/) || [])[1];
      if (!f) { bad.push(`${pg}: بخشِ «${v}» data-feat ندارد — برای همه باز می‌ماند`); continue; }
      if (f !== v) bad.push(`${pg}: دکمهٔ «${v}» صفتِ «view:${f}» دارد — ناهمخوان`);
      if (!known.has(f)) bad.push(`${pg}: «${f}» در فهرستِ VIEWS نیست — ادمین نمی‌تواند ببندَدش`);
      const sec = new RegExp('id="view-' + v + '"[^>]*data-feat="view:' + v + '"').test(html);
      if (!sec) bad.push(`${pg}: خودِ قابِ «${v}» صفتِ data-feat="view:${v}" ندارد`);
    }
  }
  return bad;
}

export function checkAll() {
  const out = PAGES.map(checkPage);
  out.push({ page: 'نامِ نشانه‌ها', parts: 0, bad: checkIconNames() });
  out.push({ page: 'ثبتِ پاره‌ها', parts: 0, bad: checkRegistered() });
  out.push({ page: 'باز و بستنِ بخش‌ها', parts: 0, bad: checkToggles() });
  return out;
}

/* ---------- اجرای مستقیم ---------- */
if (process.argv[1] && process.argv[1].endsWith('tplcheck.mjs')) {
  let n = 0;
  for (const r of checkAll()) {
    if (r.bad.length) { n += r.bad.length; console.log('BAD  ' + r.page); r.bad.forEach(b => console.log('       ' + b)); }
    else console.log('ok   ' + r.page + (r.parts ? '  (' + r.parts + ' پاره)' : ''));
  }
  if (n) { console.log('\n' + n + ' ایراد. این کد را مستقر نکن.'); process.exit(1); }
  console.log('\nهر چهار صفحه سالم سرِهم می‌شوند.');
}
