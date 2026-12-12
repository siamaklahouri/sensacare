/* بخشی که ادمین بسته، اصلاً نباید فرستاده شود.
   تا دیروز صفحه کاملِ کامل می‌رفت و مرورگر قابِ بسته‌ها را پاک
   می‌کرد — یعنی کارتابلی با دو بخش همان صفحه‌ای را می‌گرفت که
   کارتابلِ بیست‌وچهاربخشی.
   سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { launch, calm } from './pw.mjs';
import { IT, ADMIN, signIn, IT_API, IT_PASS, panelHtml } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const a = await b.newPage();
await a.goto(ADMIN, { waitUntil: 'domcontentloaded' });
const all = await a.evaluate(async () => {
  await fetch('/api/admin.planer/signin', { method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: 'admin', password: 'adminadminadmin' }) });
  const d = await (await fetch('/api/admin.planer/planners', { credentials: 'same-origin' })).json();
  return ((d.views && d.views.it) || []).map(v => v.id);
});
t(all.length > 10, 'فهرستِ بخش‌های قابلِ تنظیم آمد', all.length + ' بخش');

const set = v => a.evaluate(async x => (await fetch('/api/admin.planer/planners/siamak',
  { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ views: x }) })).status, v);

const look = async label => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await signIn(p, IT, IT_API, IT_PASS); await calm(p); await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({
    views: document.querySelectorAll('section.view').length,
    spine: ['dashboard', 'checklist', 'daily', 'settings']
      .every(v => !!document.getElementById('view-' + v)),
    rates: !!document.getElementById('view-rates')
  }));
  r.errs = errs; r.label = label;
  await p.close();
  return r;
};

await set(all);
const bigHtml = (await panelHtml('/siamak/')).length;
const big = await look('همه');
t(big.views > 20, 'با همهٔ بخش‌ها، همه در صفحه‌اند', big.views + ' قاب');
t(big.rates, 'از جمله «قیمت بازار»');
t(big.errs.length === 0, 'و بی‌خطا', big.errs.join(' | ') || 'بی‌خطا');

const few = ['servers', 'checklist'].filter(v => all.includes(v));
await set(few);
const smallHtml = (await panelHtml('/siamak/')).length;
const small = await look('دو بخش');

t(smallHtml < bigHtml, 'بستنِ بخش‌ها صفحه را سبک‌تر می‌کند — نه فقط پنهان',
  Math.round(bigHtml / 1024) + 'KB → ' + Math.round(smallHtml / 1024) + 'KB');
t(smallHtml < bigHtml * 0.8, 'و واقعاً سبک‌تر، نه چند بایت',
  Math.round((1 - smallHtml / bigHtml) * 100) + '٪ کمتر');
t(small.views < big.views, 'قابِ بخش‌های بسته اصلاً در صفحه نیست',
  big.views + ' → ' + small.views + ' قاب');
t(!small.rates, 'مثلاً «قیمت بازار» که بسته شد');
t(small.spine, 'ولی ستون‌فقرات سرِ جایش است (داشبورد، چک‌لیست، روزانه، تنظیمات)');
t(small.errs.length === 0, 'و صفحه بی‌خطا بالا می‌آید', small.errs.join(' | ') || 'بی‌خطا');

/* و برگرداندنش همه‌چیز را برمی‌گرداند. */
await set(all);
const again = await look('دوباره همه');
t(again.views === big.views && again.rates, 'باز کردنِ دوباره، همه را برمی‌گرداند',
  again.views + ' قاب');

await a.close();
await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
