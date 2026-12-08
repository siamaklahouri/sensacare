/* قالب‌ها: هم سرِهم‌شدنشان، هم آن‌چه واقعاً از سرور بیرون می‌آید.
   سرورِ محلی را با server/ci-setup.sh بالا بیاورید. */
import { checkAll } from './tplcheck.mjs';
import { launch, calm } from './pw.mjs';
import { IT, FIN, ADMIN, HOME, signIn, IT_API, IT_PASS, FIN_API, FIN_PASS, panelHtml } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- ۱) بی‌مرورگر: هر صفحه سالم سرِهم می‌شود ---------- */
console.log('===== سرِهم‌کردن =====');
for (const r of checkAll()) {
  t(r.bad.length === 0, r.page + ' سالم سرِهم می‌شود', r.bad.join(' | ') || undefined);
  /* «نامِ نشانه‌ها» یک صفحه نیست، یک بررسیِ جداست و پاره‌ای ندارد. */
  if (/\.tpl$/.test(r.page)) t(r.parts >= 1, r.page + ' پاره‌هایش را دارد', r.parts + ' پاره');
}

/* نگهبان باید واقعاً نگهبانی کند. اگر چیزی از کار بیفتد و این آزمون
   سبز بماند، بدتر از نداشتنش است. */
console.log('===== خودِ نگهبان =====');
{
  const { assemble } = await import('./tplcheck.mjs');
  const { html } = assemble('it.tpl');
  t(/<script/i.test(html) && /<style/i.test(html), 'صفحهٔ سرِهم‌شده هم <script> دارد هم <style>');
  t(html.length > 200000, 'و واقعاً پاره‌ها داخلش ریخته‌اند', html.length + ' نویسه');
  t(!/\{\{/.test(html), 'و هیچ {{…}}ای در آن نمانده');
}

/* ---------- ۲) با سرور: چیزی که کاربر می‌گیرد ---------- */
console.log('===== خروجیِ سرور =====');
for (const [name, path] of [['صفحهٔ خانه', '/'], ['کارتابلِ فنی', '/siamak/'],
                            ['کارتابلِ مالی', '/sina/'], ['ورودِ ادمین', '/login']]) {
  const html = await panelHtml(path);
  const left = [...new Set((html.match(/\{\{[^}]{1,40}\}\}/g) || []))];
  t(left.length === 0, name + ': هیچ جای خالیِ پرنشده‌ای ندارد', left.join(' ') || undefined);
}

/* ---------- ۳) با مرورگر: نشانه‌ها به جایی اشاره می‌کنند ----------
   یک بار صفحهٔ خانه اصلاً از withParts رد نمی‌شد و هر سی‌وهفت
   <use href="#i-…"> به هیچ اشاره می‌کرد. صفحه خطا نمی‌داد؛ فقط
   نشانه‌ها نبودند. */
const b = await launch();
const look = async (p, name) => {
  const r = await p.evaluate(() => {
    const uses = [...document.querySelectorAll('svg use')];
    const miss = [...new Set(uses.map(u => u.getAttribute('href'))
      .filter(h => h && h[0] === '#' && !document.querySelector(h)))];
    const big = [...document.querySelectorAll('svg.st-ic')].filter(s => {
      const q = s.getBoundingClientRect(); return q.width > 40 || q.height > 40; }).length;
    return { n: uses.length, miss, big };
  });
  t(r.n > 0, name + ': نشانه دارد', r.n + ' تا');
  t(r.miss.length === 0, name + ': همهٔ نشانه‌ها در نقش هستند', r.miss.join(' ') || undefined);
  t(r.big === 0, name + ': هیچ نشانه‌ای بی‌اندازه بزرگ نشده', r.big ? r.big + ' تا' : undefined);
};
{
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(p, IT, IT_API, IT_PASS); await calm(p); await look(p, 'کارتابلِ فنی'); await p.close();
  p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await signIn(p, FIN, FIN_API, FIN_PASS); await calm(p); await look(p, 'کارتابلِ مالی'); await p.close();
  p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(HOME, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  await look(p, 'صفحهٔ خانه'); await p.close();
  p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(ADMIN, { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await fetch('/api/admin.planer/signin', { method: 'POST',
    credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: 'admin', password: 'adminadminadmin' }) }); });
  await p.goto(ADMIN, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
  await look(p, 'پنلِ ادمین'); await p.close();
}
await b.close();

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
