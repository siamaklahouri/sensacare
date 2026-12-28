/* تقویم فقط روی خانهٔ تاریخ باز شود، نه روی همسایه‌هایش.

   کاربر گفت: «توی بخش اقساط با هر کلیک روی هر بخش برای وارد کردن،
   تاریخ باز میشه». حق داشت و ریشه‌اش یک خط بود:

     hostOf = el.closest("td") || el.parentNode

   نشانهٔ تقویم یک ::after است، نه دکمه — پس باید روی عنصری بنشیند
   که ::after می‌پذیرد، و input نمی‌پذیرد. راهش این بود که والد
   میزبان شود. ولی در فرمِ «افزودن چک» والدِ خانهٔ تاریخ یک div است
   که عنوان و مبلغ هم تویش هستند؛ پس کلیک روی آن دو هم تقویم باز
   می‌کرد.

   حالا والد فقط وقتی میزبان می‌شود که جز همان input چیزِ
   کلیک‌شدنیِ دیگری نداشته باشد، وگرنه یک span دورش پیچیده می‌شود.

   این آزمون هیچ تابعی را صدا نمی‌زند: صفحه را باز می‌کند، کلیک
   می‌کند، و نگاه می‌کند — چون دو بار پیش آمده که آزمونِ من خودش
   تابع را صدا زده و سیم‌کشیِ نداشته را سالم نشان داده. */
import { launch, calm } from './pw.mjs';
import { FIN, FIN_API, FIN_PASS, signIn } from './where.mjs';
import { DatabaseSync } from 'node:sqlite';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const VPW = 'vault1234';
let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

let ck = '';
const call = async (path, opt) => {
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
  const r = await fetch(BASE + path, o);
  for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
    const kv = c.split(';')[0], k = kv.split('=')[0];
    ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
  }
  try { return await r.json(); } catch (e) { return {}; }
};

console.log('===== بخشِ اقساط باز می‌شود =====');
await call('/api/admin.planer/signin',
  { method: 'POST', body: JSON.stringify({ user: 'admin', password: 'adminadminadmin' }) });
await call('/api/admin.planer/planners/sina/password',
  { method: 'POST', body: JSON.stringify({ password: FIN_PASS }) });
const list = await call('/api/admin.planer/planners');
const me = (list.items || []).find(x => x.slug === 'sina') || {};
const keep = (me.vault || []).filter(s => s.id !== 'ghest');
const saved = await call('/api/admin.planer/planners/sina', {
  method: 'PUT', body: JSON.stringify({ name: me.name, user: me.user,
    vault: keep.concat([{ id: 'ghest', type: 'inst', title: 'اقساط' }]) }) });
t(!saved.error, 'ادمین بخشِ اقساط را باز می‌کند', saved.error);

const b = await launch();
const p = await b.newPage({ viewport: { width: 1100, height: 980 } });
await signIn(p, FIN, FIN_API, FIN_PASS);
await p.waitForTimeout(2000);
await calm(p);
await p.evaluate(() => {
  const n = [...document.querySelectorAll('.navbtn')].find(x => x.dataset.view === 'personal');
  if (n) n.click();
});
await p.waitForTimeout(900);
const fresh = await p.evaluate(() => !!document.getElementById('personalPwInput2'));
await p.fill('#personalPwInput', VPW);
if (fresh) await p.fill('#personalPwInput2', VPW);
await p.evaluate(() => document.getElementById('personalUnlockBtn').click());
await p.waitForTimeout(1700);
await p.evaluate(() => {
  const x = [...document.querySelectorAll('#personalWrap [data-ptab]')].find(y => y.dataset.ptab === 'ghest');
  if (x) x.click();
});
await p.waitForTimeout(1200);
t(await p.evaluate(() => !!document.querySelector('.inst-add')), 'و بخش باز می‌شود');

const popOpen = () => p.evaluate(() => {
  const q = document.querySelector('.dp-pop'); return !!q && !q.hidden;
});
const shut = () => p.evaluate(() => { const q = document.querySelector('.dp-pop'); if (q) q.hidden = true; });

/* سه سربرگ، و در هرکدام هر خانه. فقط خانهٔ تاریخ حق دارد تقویم
   باز کند — و باید باز کند، وگرنه اصلاح، خودِ امکان را کشته. */
const WANT = { chqDate: true, mscDate: true };
for (const [tab, label] of [['loan', 'وام'], ['cheque', 'چک'], ['misc', 'متفرقه']]) {
  console.log('\n===== فرمِ ' + label + ' =====');
  await p.evaluate((tt) => {
    const x = [...document.querySelectorAll('[data-iadd]')].find(y => y.dataset.iadd === tt);
    if (x) x.click();
  }, tab);
  await p.waitForTimeout(800);
  const ids = await p.evaluate(() => [...document.querySelectorAll('.inst-add input')].map(e => e.id).filter(Boolean));
  t(ids.length >= 3, 'خانه‌هایش هستند', ids.join(','));
  for (const id of ids) {
    await shut();
    await p.click('#' + id).catch(() => {});
    await p.waitForTimeout(300);
    const open = await popOpen();
    const want = !!WANT[id];
    t(open === want, (want ? 'تقویم روی #' + id + ' باز می‌شود'
                           : 'تقویم روی #' + id + ' باز نمی‌شود'),
      open ? 'باز شد' : 'باز نشد');
  }
}

/* و میزبان هیچ‌وقت نباید عنصری باشد که چند ورودی تویش است */
console.log('\n===== میزبان =====');
await p.evaluate(() => {
  const x = [...document.querySelectorAll('[data-iadd]')].find(y => y.dataset.iadd === 'cheque');
  if (x) x.click();
});
await p.waitForTimeout(800);
const host = await p.evaluate(() => {
  const el = document.getElementById('chqDate');
  const h = el && el.closest('.dp-host');
  if (!h) return null;
  return { tag: h.tagName, cls: h.className,
           kids: h.querySelectorAll('input, select, textarea, button, [contenteditable]').length,
           isSelf: h === el };
});
t(!!host, 'خانهٔ تاریخ میزبان دارد', JSON.stringify(host));
t(host && host.kids === 1, 'و میزبان جز همان یک خانه، ورودیِ دیگری ندارد',
  host ? host.kids + ' ورودی در <' + host.tag.toLowerCase() + ' class="' + host.cls + '">' : '—');

/* چیدمانِ فرم نباید به‌هم خورده باشد: سه خانه، هم‌قد، در یک ردیف */
const rowOk = await p.evaluate(() => {
  const ins = [...document.querySelectorAll('.inst-form-3 input')];
  if (ins.length !== 3) return { n: ins.length };
  const r = ins.map(e => e.getBoundingClientRect());
  return { n: 3, sameRow: Math.max(...r.map(x => x.y)) - Math.min(...r.map(x => x.y)) < 4,
           sameH: Math.max(...r.map(x => x.height)) - Math.min(...r.map(x => x.height)) < 3,
           minW: Math.round(Math.min(...r.map(x => x.width))) };
});
t(rowOk.n === 3 && rowOk.sameRow && rowOk.sameH && rowOk.minW > 80,
  'و هر سه خانه هم‌قد و در یک ردیف‌اند — span چیدمان را به‌هم نزده',
  JSON.stringify(rowOk));

await b.close();
const db = new DatabaseSync(process.env.DB_FILE);
db.prepare("DELETE FROM settings WHERE k=?").run('dchat:sina');
db.close();

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
