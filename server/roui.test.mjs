/* «در صفحه هم دیده شود» — نمای دسترسیِ فقط‌خواندنی.

   قفل روی سرور است (server/ro.test.mjs همان را می‌سنجد). این آزمون
   چیزِ دیگری را نگه می‌دارد: کسی که با رمزِ خواندن وارد شده، نباید
   دکمه‌ای ببیند که زدنش خطا می‌دهد. دکمه‌ای که کار نمی‌کند بدتر از
   نبودنش است.

   و باید *بداند* که فقط می‌بیند — وگرنه یک ساعت در خانه‌ها تایپ
   می‌کند و بعد می‌فهمد هیچ‌کدام نرفته. */
import { launch, calm } from './pw.mjs';
import { FIN, FIN_API, FIN_PASS, signIn } from './where.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const AUSER = process.env.VS_ADMIN || 'admin';
const APASS = process.env.VS_ADMIN_PASS || 'adminadminadmin';
const SLUG = 'sina';
const RO = 'faghat-bebin-5678';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const mk = () => { let ck = ''; return async (path, opt) => {
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
  const r = await fetch(BASE + path, o);
  for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
    const kv = c.split(';')[0], k = kv.split('=')[0];
    ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
  }
  let j = {}; try { j = await r.json(); } catch (e) { }
  j.__status = r.status;
  return j;
}; };

const A = '/api/admin.planer';
const adm = mk();
await adm(A + '/signin', { method: 'POST', body: JSON.stringify({ user: AUSER, password: APASS }) });
await adm(A + '/planners/' + SLUG + '/password',
  { method: 'POST', body: JSON.stringify({ password: FIN_PASS }) });
await adm(A + '/planners/' + SLUG + '/ropassword',
  { method: 'POST', body: JSON.stringify({ password: RO }) });

const browser = await launch();
const page = await browser.newPage();
try {
  console.log('\n— با رمزِ خواندن —');
  await signIn(page, FIN, FIN_API, RO);
  await calm(page);

  const seen = await page.evaluate(() => {
    const vis = s => [...document.querySelectorAll(s)]
      .filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').length;
    const bar = document.getElementById('roBar');
    return {
      ro: !!window.KARTABL_RO,
      attr: document.documentElement.getAttribute('data-ro'),
      bar: bar ? bar.textContent.replace(/\s+/g, ' ').trim() : '',
      brass: vis('.btn-brass'),
      del: vis('.btn-del') + vis('.col-del'),
      toggles: vis('.edit-toggle-wrap'),
      rows: document.querySelectorAll('tbody tr').length
    };
  });

  t(seen.ro === true, 'صفحه می‌داند که فقط‌خواندنی است');
  t(seen.attr === '1', 'و نشانه‌اش روی ریشهٔ صفحه نشسته', seen.attr);
  t(/فقط‌خواندنی/.test(seen.bar), 'یک نوار بالای صفحه همین را می‌گوید', seen.bar.slice(0, 70));
  t(/ذخیره نمی‌شود/.test(seen.bar), 'و روشن می‌کند که چیزی ذخیره نمی‌شود');
  t(seen.brass === 0, 'هیچ دکمهٔ افزودنی دیده نمی‌شود', seen.brass);
  t(seen.del === 0, 'هیچ دکمهٔ حذفی هم', seen.del);
  t(seen.toggles === 0, 'و کلیدِ «ویرایش» هم نه', seen.toggles);
  t(seen.rows > 0, 'ولی خودِ جدول‌ها سرِ جایشان‌اند', seen.rows);

  /* مهم‌ترین قسمت: ذخیره واقعاً نمی‌رود. بی این، کاربر تایپ می‌کرد و
     صفحه مدام ۴۰۳ می‌گرفت. */
  const saves = [];
  await page.route('**/api/' + FIN_API + '/state', r => {
    if (r.request().method() !== 'GET') saves.push(r.request().method());
    r.continue();
  });
  await page.evaluate(() => {
    try { if (window.scheduleSave) scheduleSave(); } catch (e) { }
    try { if (window.Cloud && Cloud.pushNow) Cloud.pushNow(); } catch (e) { }
  });
  await page.waitForTimeout(2500);
  t(saves.length === 0, 'و تلاشی برای ذخیره نمی‌شود', saves.join(',') || 'هیچ');

  console.log('\n— با رمزِ خودِ صاحبِ کارتابل —');
  await signIn(page, FIN, FIN_API, FIN_PASS);
  await calm(page);
  const owner = await page.evaluate(() => ({
    ro: !!window.KARTABL_RO,
    bar: !!document.getElementById('roBar'),
    brass: document.querySelectorAll('.btn-brass').length
  }));
  t(owner.ro === false, 'او فقط‌خواندنی نیست');
  t(owner.bar === false, 'نوارِ هشدار را نمی‌بیند');
  t(owner.brass > 0, 'و دکمه‌هایش سرِ جایشان‌اند', owner.brass);
} finally {
  await browser.close();
  /* پاک می‌کنیم تا آزمون‌های دیگر و اجرای بعدی دست‌نخورده بمانند. */
  await adm(A + '/planners/' + SLUG + '/ropassword', { method: 'DELETE' });
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
