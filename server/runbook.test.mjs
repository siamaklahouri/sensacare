/* رانبوک‌ها: ساختن، گام‌ها، تیک، «از نو»، و نگه‌داشتنِ تیک بعد از ویرایش.
   سرورِ محلی را مثل server/vshare.setup.md بالا بیاورید. */
import { launch, calm } from './pw.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/siamak/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async () => {
  await fetch('/api/kartabl/login', { method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'siamaksiamak' }) });
});
await p.goto(BASE + '/siamak/', { waitUntil: 'networkidle' });
await calm(p);

await p.evaluate(() => { state.runbooks = []; });
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="runbook"]').click());
await p.waitForTimeout(500);

console.log('===== ساختن =====');
await p.click('#rbAddBtn');
await p.waitForTimeout(250);
await p.fill('#rbFt', 'بازگرداندنِ بکاپِ یک سرور');
await p.fill('#rbFg', 'بکاپ');
await p.fill('#rbFs', 'سرویسِ صف را متوقف کن\nآخرین نقطهٔ بازیابی را انتخاب کن\n\nروی ماشینِ آزمایشی برگردان\nسلامتِ دیتابیس را چک کن');
await p.click('[data-rb-save]');
await p.waitForTimeout(400);

t(await p.evaluate(() => state.runbooks.length) === 1, 'یک دستورالعمل ثبت شد');
t(await p.evaluate(() => state.runbooks[0].steps.length) === 4,
  'هر خط یک گام شد و خطِ خالی نادیده رفت', fa(await p.evaluate(() => state.runbooks[0].steps.length)) + ' گام');
t(await p.evaluate(() => !!document.querySelector('#rbList .rb-card.is-open')), 'و باز نشان داده می‌شود');

console.log('===== تیکِ گام‌ها =====');
await p.check('[data-rb-step="0|0"]');
await p.waitForTimeout(400);
t((await p.evaluate(() => document.querySelector('.rb-prog').textContent)).indexOf('۱ از ۴') >= 0,
  'شمارشِ گام‌ها جلو می‌رود', await p.evaluate(() => document.querySelector('.rb-prog').textContent.trim()));
t(await p.evaluate(() => state.runbooks[0].steps[0].d) === true, 'و در داده هم می‌نشیند');

await p.click('[data-rb-reset="0"]');
await p.waitForTimeout(400);
t(await p.evaluate(() => state.runbooks[0].steps.filter(s => s.d).length) === 0, '«از نو» همهٔ تیک‌ها را برمی‌دارد');

console.log('===== ویرایش =====');
await p.check('[data-rb-step="0|1"]');
await p.waitForTimeout(300);
await p.click('[data-rb-edit="0"]');
await p.waitForTimeout(300);
await p.fill('#rbFs', 'سرویسِ صف را متوقف کن\nآخرین نقطهٔ بازیابی را انتخاب کن\nروی ماشینِ آزمایشی برگردان\nسلامتِ دیتابیس را چک کن\nگزارش بده');
await p.click('[data-rb-save="0"]');
await p.waitForTimeout(400);
t(await p.evaluate(() => state.runbooks[0].steps.length) === 5, 'گامِ تازه اضافه شد');
t(await p.evaluate(() => state.runbooks[0].steps[1].d) === true,
  'و تیکِ گامِ دست‌نخورده پاک نشد', await p.evaluate(() => state.runbooks[0].steps.map(s => s.d ? 1 : 0).join('')));

console.log('===== جست‌وجو و بستن =====');
await p.fill('#rbFind', 'دیتابیس');
await p.waitForTimeout(300);
t(await p.evaluate(() => document.querySelectorAll('#rbList .rb-card').length) === 1, 'جست‌وجو داخلِ گام‌ها هم می‌گردد');
await p.fill('#rbFind', 'چیزی که نیست');
await p.waitForTimeout(300);
t(await p.evaluate(() => !!document.querySelector('#rbList .rb-empty-box')), 'و اگر چیزی نبود، می‌گوید');
await p.fill('#rbFind', '');
await p.waitForTimeout(300);

await p.evaluate(() => { try { scheduleSave(); } catch (e) { } });
await p.waitForTimeout(1600);
await p.reload({ waitUntil: 'networkidle' });
await calm(p);
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="runbook"]').click());
await p.waitForTimeout(500);
t(await p.evaluate(() => state.runbooks.length) === 1, 'بعد از تازه‌کردنِ صفحه هم هست');

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');

function fa(n) { return String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]); }

await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
