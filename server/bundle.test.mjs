/* کدِ بخشِ بسته هم نباید فرستاده شود — ولی این پرریسک‌ترین نوعِ
   صرفه‌جویی است: پاره‌ای که اشتباهی برداشته شود، خطای زمانِ اجرا
   می‌دهد و فقط کاربری می‌بیندش که همان ترکیب را دارد.
   پس این‌جا چند ترکیب باز می‌شود و هر بخشِ باقی‌مانده کلیک می‌خورد.
   سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { launch, calm } from './pw.mjs';
import { IT, ADMIN, signIn, IT_API, IT_PASS, panelHtml, openNavGroups } from './where.mjs';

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
const set = v => a.evaluate(async x => (await fetch('/api/admin.planer/planners/siamak',
  { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ views: x }) })).status, v);

/* یک ترکیب: صفحه را باز کن، هر بخشی که مانده را بزن، و ببین هیچ
   خطایی در نمی‌آید. خطا یعنی پاره‌ای برداشته شده که لازم بوده. */
async function tryCombo(label, views) {
  await set(views);
  const size = (await panelHtml('/siamak/')).length;
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
  p.on('console', m => { if (m.type() === 'error' && !/401|403|Failed to load resource/.test(m.text()))
    errs.push('C:' + m.text().slice(0, 140)); });
  await signIn(p, IT, IT_API, IT_PASS); await calm(p); await openNavGroups(p);
  await p.waitForTimeout(500);

  const seen = await p.evaluate(() => [].slice.call(document.querySelectorAll('.navbtn[data-view]'))
    .map(x => x.getAttribute('data-view')));
  for (const v of seen) {
    await p.evaluate(x => {
      const btn = document.querySelector('.navbtn[data-view="' + x + '"]');
      if (btn) btn.click();
    }, v);
    await p.waitForTimeout(220);
  }
  await p.close();
  t(errs.length === 0, label + ': هر بخشِ باقی‌مانده باز شد، بی‌خطا',
    errs.length ? errs.slice(0, 2).join(' | ') : seen.length + ' بخش، ' + Math.round(size / 1024) + 'KB');
  return size;
}

console.log('===== ترکیب‌ها =====');
const full = await tryCombo('همه', all);

/* ترکیب‌هایی که هر کدام یک دسته از پاره‌ها را می‌برند. */
const combos = [
  ['فقط سرورها', ['servers']],
  ['فقط دفترها', all.filter(v => ['contracts', 'vendors', 'assets', 'meetings'].includes(v))],
  ['بی‌ابزارها', all.filter(v => !['zip', 'iban', 'rates', 'report', 'snip', 'runbook'].includes(v))],
  ['فقط ابزارها', all.filter(v => ['zip', 'iban', 'rates', 'report'].includes(v))],
  ['هیچ‌کدام', []]
];
let smallest = full;
for (const [label, views] of combos) {
  const n = await tryCombo(label, views);
  if (n < smallest) smallest = n;
}

t(smallest < full, 'بستنِ بخش‌ها صفحه را واقعاً کوچک می‌کند',
  Math.round(full / 1024) + 'KB → ' + Math.round(smallest / 1024) + 'KB');

/* و کدِ بخشِ بسته هم نباید در باندل باشد. */
await set(all.filter(v => v !== 'zip' && v !== 'rates'));
const htmlNo = await panelHtml('/siamak/');
t(!/ZIPPER\s*=|window\.ZIPPER/.test(htmlNo) || !/RATES\s*=|window\.RATES/.test(htmlNo),
  'کدِ بخشِ بسته در صفحه نیست');

const p2 = await b.newPage({ viewport: { width: 1440, height: 900 } });
await signIn(p2, IT, IT_API, IT_PASS); await calm(p2); await p2.waitForTimeout(500);
const gone = await p2.evaluate(() => ({ zip: typeof window.ZIPPER, rates: typeof window.RATES,
                                        sys: typeof window.SYSTEMS }));
t(gone.zip === 'undefined' && gone.rates === 'undefined', 'و در مرورگر هم تعریف نشده',
  JSON.stringify(gone));
t(gone.sys !== 'undefined', 'ولی بخشِ بازْ کدش سرِ جایش است', gone.sys);
await p2.close();

await set(all);
await a.close();
await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
