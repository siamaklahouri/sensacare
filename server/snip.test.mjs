/* اسکریپت‌خانه: افزودن، ویرایش، جست‌وجو، دسته‌ها و کپی.
   سرورِ محلی را مثل server/vshare.setup.md بالا بیاورید. */
import { launch, calm } from './pw.mjs';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

function fa(n) { return String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]); }

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1000 },
  permissions: ['clipboard-read', 'clipboard-write'] });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/siamak/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async () => {
  await fetch('/api/kartabl/login', { method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'siamaksiamak' }) });
});
await p.goto(BASE + '/siamak/', { waitUntil: 'networkidle' });
await calm(p);

await p.evaluate(() => { state.snippets = []; });
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="snip"]').click());
await p.waitForTimeout(500);

console.log('===== افزودن =====');
t(await p.evaluate(() => !!document.querySelector('#spList .sp-empty')), 'فهرستِ خالی پیامِ خودش را دارد');

const add = async (ti, tag, body) => {
  await p.click('#spAddBtn');
  await p.waitForTimeout(250);
  await p.fill('#spFt', ti); await p.fill('#spFg', tag); await p.fill('#spFb', body);
  await p.click('[data-sp-save]');
  await p.waitForTimeout(350);
};
await add('سرویس‌های متوقف‌شده', 'PowerShell', 'Get-Service | Where-Object {$_.Status -eq "Stopped"}');
await add('غیرفعال‌کردنِ پورت', 'میکروتیک', '/interface ethernet disable ether5');

t(await p.evaluate(() => state.snippets.length) === 2, 'دو دستور ثبت شد');
t(await p.evaluate(() => document.querySelectorAll('#spList .sp-card').length) === 2, 'و هر دو در فهرست‌اند');
t((await p.evaluate(() => state.snippets[1].body)).indexOf('Stopped') >= 0,
  'متنِ دستور دست‌نخورده می‌ماند — رقم و حروفش فارسی نمی‌شود');

console.log('===== دسته و جست‌وجو =====');
const chips = await p.evaluate(() => [].slice.call(document.querySelectorAll('.sp-chip')).map(c => c.textContent).join(','));
t(chips.indexOf('PowerShell') >= 0 && chips.indexOf('میکروتیک') >= 0, 'چیپِ دسته‌ها ساخته شد', chips);
await p.fill('#spFind', 'میکرو');
await p.waitForTimeout(300);
t(await p.evaluate(() => document.querySelectorAll('#spList .sp-card').length) === 1, 'جست‌وجو فهرست را کم می‌کند');
await p.fill('#spFind', 'Stopped');
await p.waitForTimeout(300);
t(await p.evaluate(() => document.querySelectorAll('#spList .sp-card').length) === 1,
  'و داخلِ خودِ دستور هم می‌گردد');
await p.fill('#spFind', '');
await p.waitForTimeout(250);

console.log('===== جست‌وجوی فارسی =====');
/* فهرستِ آماده را می‌آوریم تا روی دادهٔ واقعی سنجیده شود */
await p.evaluate(() => { delete state.snippets; SNIP.render(); });
await p.waitForTimeout(1400);
const total = await p.evaluate(() => state.snippets.length);
t(total > 100, 'فهرستِ آماده آمد', fa(total) + ' دستور');

const look = async (text) => {
  await p.evaluate(x => {
    const f = document.getElementById('spFind');
    f.value = x;
    f.dispatchEvent(new Event('input'));
  }, text);
  await p.waitForTimeout(220);
  return p.evaluate(() => ({
    n: document.querySelectorAll('#spList .sp-card').length,
    first: ((document.querySelector('.sp-ttl') || {}).textContent || '').replace(/\s+/g, ' ').trim()
  }));
};

let r = await look('ip ثابت');
t(r.n > 0 && r.first.indexOf('ثابت') >= 0, 'دو کلمه که پشتِ سرِ هم نیستند هم پیدا می‌شوند', r.first);
r = await look('ایپی ثابت');
t(r.n > 0 && r.first.indexOf('ثابت') >= 0, 'بی‌نیم‌فاصله هم همان نتیجه', r.first);
r = await look('آی پی');
t(r.n > 0 && r.first.indexOf('آی‌پی') >= 0, 'با فاصله هم همان', r.first);
r = await look('آیپی جدید');
t(r.first.indexOf('تازه') >= 0, 'هم‌معنی: «جدید» سطرِ «تازه» را می‌آورد', r.first);
r = await look('دی ان اس');
t(r.first.toUpperCase().indexOf('DNS') >= 0, 'سه واژهٔ بی‌معنی، سرِ هم یعنی DNS', r.first);
r = await look('رمز');
const rp = await look('password');
t(r.n === rp.n && r.n > 0, '«رمز» و «password» یک نتیجه می‌دهند', fa(r.n) + ' تا');
r = await look('چاپگر');
t(r.n > 0 && r.first.indexOf('پرینتر') >= 0, '«چاپگر» سطرهای «پرینتر» را می‌آورد', r.first);
r = await look('۴۴۳');
const rl = await look('443');
t(r.n === rl.n && r.n > 0, 'رقمِ فارسی و لاتین یکی‌اند', fa(r.n) + ' تا');
r = await look('"آی‌پی ثابت"');
t(r.n > 0, 'عبارتِ داخلِ گیومه هم کار می‌کند', fa(r.n) + ' تا');
r = await look('یکچیزیکهنیست');
t(r.n === 0, 'و چیزی که نیست، نتیجه‌ای ندارد');

await look('');
await p.evaluate(() => { state.snippets = [
  { t: 'سرویس‌های متوقف‌شده', tag: 'ویندوز', body: 'Get-Service | Where-Object {$_.Status -eq "Stopped"}' },
  { t: 'غیرفعال‌کردنِ پورتِ سوییچ', tag: 'میکروتیک', body: '/interface ethernet disable ether5' }]; SNIP.render(); });
await p.waitForTimeout(300);

console.log('===== کپی و ویرایش =====');
await p.click('[data-sp-copy="0"]');
await p.waitForTimeout(500);
t((await p.evaluate(() => document.querySelector('[data-sp-copy="0"]').textContent)).indexOf('کپی شد') >= 0,
  'دکمهٔ کپی جواب می‌دهد');
const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
const want = await p.evaluate(() => state.snippets[0].body);
t(clip.trim() === want.trim(), 'و متنِ همان ردیف واقعاً در کلیپ‌بورد نشست', clip.slice(0, 32));

await p.click('[data-sp-edit="0"]');
await p.waitForTimeout(300);
await p.fill('#spFt', 'غیرفعال‌کردنِ پورتِ سوییچ');
await p.click('[data-sp-save="0"]');
await p.waitForTimeout(400);
t(await p.evaluate(() => state.snippets[0].t) === 'غیرفعال‌کردنِ پورتِ سوییچ', 'ویرایش در همان کارت انجام می‌شود');

console.log('===== دستورهای آماده =====');
const seedCount = await p.evaluate(async () => {
  const r = await fetch('/snips.json', { credentials: 'same-origin' });
  const j = await r.json();
  return (j.items || []).length;
});
t(seedCount > 100, 'فهرستِ آماده از فایلِ جدا سرو می‌شود', fa(seedCount) + ' دستور');

await p.evaluate(() => { delete state.snippets; SNIP.render(); });
await p.waitForTimeout(1200);
t(await p.evaluate(() => state.snippets.length) === seedCount,
  'کارتابلی که این بخش را نداشته، بارِ اول خودش پُر می‌شود',
  fa(await p.evaluate(() => state.snippets.length)) + ' دستور');
t(await p.evaluate(() => document.querySelectorAll('.sp-chip').length) > 8,
  'و دسته‌هایش هم ساخته می‌شود');

await p.evaluate(() => { state.snippets = [{ t: 'مالِ خودم', tag: 'شخصی', body: 'echo hi' }]; SNIP.render(); });
await p.waitForTimeout(300);
p.once('dialog', d => d.accept());
await p.click('#spSeedBtn');
await p.waitForTimeout(1500);
t(await p.evaluate(() => state.snippets.length) === seedCount + 1,
  'دکمهٔ «دستورهای آماده» کنارِ دستورهای خودت می‌نشیند');
t(await p.evaluate(() => state.snippets[0].t) === 'مالِ خودم', 'و دستورِ خودت دست نمی‌خورَد');
p.once('dialog', d => d.accept());
await p.click('#spSeedBtn');
await p.waitForTimeout(1500);
t(await p.evaluate(() => state.snippets.length) === seedCount + 1, 'بارِ دوم چیزی تکراری اضافه نمی‌کند');

await p.evaluate(() => { state.snippets = [
  { t: 'سرویس‌های متوقف‌شده', tag: 'ویندوز', body: 'Get-Service | Where-Object {$_.Status -eq "Stopped"}' },
  { t: 'غیرفعال‌کردنِ پورتِ سوییچ', tag: 'میکروتیک', body: '/interface ethernet disable ether5' }]; SNIP.render(); });
await p.waitForTimeout(300);

console.log('===== ماندگاری =====');
await p.evaluate(() => { try { scheduleSave(); } catch (e) { } });
await p.waitForTimeout(1600);
await p.reload({ waitUntil: 'networkidle' });
await calm(p);
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="snip"]').click());
await p.waitForTimeout(500);
t(await p.evaluate(() => state.snippets.length) === 2, 'بعد از تازه‌کردنِ صفحه هم سرِ جایش است');

t(errs.length === 0, 'هیچ خطای جاوااسکریپتی نداد', errs.join(' | ') || '—');
await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
