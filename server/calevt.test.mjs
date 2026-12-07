/* مناسبت‌های تقویم: تولد و سالگرد، و پاپ‌آپی که خودش جلو می‌آید.

   آن‌چه این‌جا سنجیده می‌شود سه چیز است و هر سه «حساب»‌اند، نه
   نمایش:

   یک) مناسبتِ سالانه باید در هر سالی که نگاه کنی سرِ همان روز باشد
   — نه فقط سالی که در آن نوشته شده.
   دو) «چند روز قبل خبر بده» باید دقیقاً همان‌قدر جلو بیاید؛ دو روز
   قبل یعنی دو روز قبل، نه دیروز و نه خودِ روز.
   سه) چیزی که یک بار دیده شد، دوباره نباید بیاید — وگرنه هر دقیقه
   یک پاپ‌آپ وسطِ صفحه است.

   و یک لبه که عمداً جداگانه سنجیده می‌شود: ۳۱ اسفند در سالِ
   غیرکبیسه وجود ندارد. مناسبتی که آن روز ثبت شده نباید گم شود. */
import { launch, calm } from './pw.mjs';
import { IT, FIN, IT_API, IT_PASS, FIN_API, FIN_PASS, signIn, openNavGroups } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1100 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('dialog', d => d.accept());

await signIn(p, IT, IT_API, IT_PASS);
await calm(p);

t(await p.evaluate(() => !!window.CALEVT), 'بخشِ مناسبت‌ها بالا آمده');

/* ---------- امروزِ خودِ صفحه، تا آزمون به تاریخِ ماشین گره نخورد ---------- */
const today = await p.evaluate(() => {
  const t = DatePick.today();
  return { jy: t.jy, jm: t.jm, jd: t.jd };
});
const key = (jy, jm, jd) =>
  jy + '/' + String(jm).padStart(2, '0') + '/' + String(jd).padStart(2, '0');

/* یک روزِ آینده، بی‌آن‌که از ماه بزند بیرون */
const plus = await p.evaluate(n => {
  const g = DatePick.toG(DatePick.today().jy, DatePick.today().jm, DatePick.today().jd);
  const d = new Date(g.gy, g.gm - 1, g.gd + n);
  return { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() };
}, 2);

const jOf = await p.evaluate(g => {
  /* میلادی → شمسی، از همان DatePick که خودِ برنامه با آن کار می‌کند */
  for (let y = g.gy - 622; y <= g.gy - 620; y++)
    for (let m = 1; m <= 12; m++)
      for (let d = 1; d <= 31; d++) {
        const x = DatePick.toG(y, m, d);
        if (x && x.gy === g.gy && x.gm === g.gm && x.gd === g.gd) return { jy: y, jm: m, jd: d };
      }
  return { jy: 0, jm: 0, jd: 0 };
}, plus);

/* ---------- ۱) ساختن از راهِ خودِ صفحه ---------- */
await openNavGroups(p);
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="cal"]').click());
/* زیرِ بارِ کلِ مجموعه، کشیدنِ تقویم از نیم‌ثانیه بیشتر طول می‌کشد.
   انتظارِ ثابت یک بار این آزمون را در اجرای کامل انداخت و در اجرای
   تنها نه — پس انتظار روی خودِ چیزی که می‌خواهیم بسته می‌شود. */
await p.waitForSelector('[data-cal-key]', { timeout: 15000 });
/* تقویم لزوماً روی ماهِ امروز باز نمی‌شود — ماهِ کارِ کارتابل را
   می‌گیرد، و آزمون‌های پیش از این آن را عوض کرده‌اند. پس اول
   «امروز» را می‌زنیم. این یک بار در اجرای کامل گرفت و در اجرای
   تنها نه: آن‌جا ماهِ کار همان ماهِ امروز بود. */
await p.evaluate(() => { const b = document.querySelector('#calToday'); if (b) b.click(); });
await p.waitForTimeout(600);
const dayKey = key(today.jy, today.jm, today.jd);
await p.waitForSelector('[data-cal-key="' + dayKey + '"]', { timeout: 15000 });
await p.evaluate(k => document.querySelector('[data-cal-key="' + k + '"]').click(), dayKey);
await p.waitForSelector('#ceAdd', { timeout: 15000 });

t(!!(await p.$('#calEvtBox')), 'جعبهٔ مناسبت‌ها زیرِ یادداشتِ روز نشسته');
t(!!(await p.$('#ceAdd')), 'و فرمِ افزودن دارد');

await p.evaluate(() => {
  document.getElementById('ceTitle').value = 'تولدِ سارا';
  document.getElementById('ceNote').value = 'کادو بخر';
  document.getElementById('ceYear').checked = false;
  document.getElementById('ceYear').dispatchEvent(new Event('change'));
  document.getElementById('ceAdd').click();
});
await p.waitForTimeout(500);
const one = await p.evaluate(() => (state.calEvt || []).map(e => ({ d: e.d, t: e.t, n: e.n, y: e.y, a: e.a })));
t(one.length === 1 && one[0].t === 'تولدِ سارا' && one[0].n === 'کادو بخر',
  'مناسبت با نام و یادداشت ثبت شد', JSON.stringify(one[0]));
t(one[0].d === key(today.jy, today.jm, today.jd), 'و روی همان روزی که انتخاب شده بود');

t(await p.evaluate(() => document.querySelectorAll('.c2-evt').length) >= 1,
  'و نامش روی خانهٔ تقویم هم آمد');

/* ---------- ۲) «کِی خبر بدهد» ---------- */
const chips = await p.evaluate(() => document.querySelectorAll('[data-ce-ahead]').length);
t(chips === 5, 'پنج گزینهٔ «چند روز قبل» هست: همان روز تا یک هفته', chips);

/* ---------- ۳) حساب، نه نمایش ---------- */
const calc = await p.evaluate(a => {
  /* یک مناسبتِ دست‌ساز روی دو روزِ دیگر، با خبرِ «۲ روز قبل» */
  state.calEvt = [{ id: 'x1', d: a.k, t: 'جلسهٔ سالانه', n: '', y: 0, a: [2] }];
  const due = CALEVT.due();
  return { n: due.length, left: due[0] ? due[0].left : null };
}, { k: key(jOf.jy, jOf.jm, jOf.jd) });
t(calc.n === 1 && calc.left === 2,
  '«۲ روز قبل» دقیقاً دو روز مانده خبر می‌دهد', JSON.stringify(calc));

const notYet = await p.evaluate(k => {
  state.calEvt = [{ id: 'x2', d: k, t: 'دور', n: '', y: 0, a: [1] }];
  return CALEVT.due().length;
}, key(jOf.jy, jOf.jm, jOf.jd));
t(notYet === 0, 'و دو روز مانده، خبرِ «۱ روز قبل» نمی‌آید', notYet);

const sameDay = await p.evaluate(k => {
  state.calEvt = [{ id: 'x3', d: k, t: 'امروز', n: '', y: 0, a: [0] }];
  const d = CALEVT.due();
  return { n: d.length, left: d[0] ? d[0].left : null };
}, key(today.jy, today.jm, today.jd));
t(sameDay.n === 1 && sameDay.left === 0, '«همان روز» خودِ روز می‌آید', JSON.stringify(sameDay));

/* ---------- ۴) سالانه ---------- */
const yearly = await p.evaluate(a => {
  /* همان روز و ماه، ولی ده سالِ پیش ثبت شده */
  state.calEvt = [{ id: 'y1', d: (a.jy - 10) + '/' + String(a.jm).padStart(2, '0') + '/' +
                        String(a.jd).padStart(2, '0'), t: 'تولد', n: '', y: 1, a: [0] }];
  const occ = CALEVT.nextOcc(state.calEvt[0]);
  const d = CALEVT.due();
  return { occY: occ.jy, occM: occ.jm, occD: occ.jd, due: d.length };
}, today);
t(yearly.occY === today.jy && yearly.occM === today.jm && yearly.occD === today.jd,
  'مناسبتِ سالانه امسال سرِ همان روز می‌افتد، نه سالی که ثبت شده',
  JSON.stringify(yearly));
t(yearly.due === 1, 'و امروز خبرش می‌آید');

/* ---------- ۵) ۳۱ اسفندِ سالِ غیرکبیسه ---------- */
const leap = await p.evaluate(() => {
  const len = DatePick.monthLen;
  /* سالی پیدا کن که اسفندش ۲۹ روز است */
  let y = DatePick.today().jy;
  for (let i = 0; i < 8; i++) if (len(y + i, 12) === 29) { y = y + i; break; }
  state.calEvt = [{ id: 'z1', d: (y - 4) + '/12/30', t: 'آخرِ سال', n: '', y: 1, a: [0] }];
  const occ = CALEVT.nextOcc(state.calEvt[0]);
  return { len: len(occ.jy, 12), occD: occ.jd };
});
t(leap.occD <= leap.len, 'مناسبتِ ۳۰ اسفند در سالِ غیرکبیسه گم نمی‌شود',
  JSON.stringify(leap));

/* ---------- ۶) پاپ‌آپ ---------- */
const pop = await p.evaluate(async k => {
  state.calEvt = [{ id: 'p1', d: k, t: 'تولدِ سارا', n: 'کادو بخر', y: 0, a: [0] }];
  state.calEvtSeen = {};
  CALEVT.scan();
  await new Promise(r => setTimeout(r, 250));
  const ov = document.querySelector('.ce-ov');
  const r = ov ? ov.getBoundingClientRect() : null;
  const box = ov ? ov.querySelector('.ce-pop').getBoundingClientRect() : null;
  return {
    open: !!(ov && ov.classList.contains('open')),
    pos: ov ? getComputedStyle(ov).position : '',
    txt: ov ? ov.textContent.replace(/\s+/g, ' ').trim() : '',
    midX: box ? Math.abs((box.left + box.right) / 2 - innerWidth / 2) : 999,
    midY: box ? Math.abs((box.top + box.bottom) / 2 - innerHeight / 2) : 999
  };
}, key(today.jy, today.jm, today.jd));
t(pop.open, 'پاپ‌آپ خودش آمد');
t(pop.pos === 'fixed' && pop.midX < 3 && pop.midY < 3,
  'و وسطِ صفحه ایستاده، مثلِ بقیهٔ یادآورها',
  pop.pos + ' / ' + Math.round(pop.midX) + ',' + Math.round(pop.midY));
t(/تولدِ سارا/.test(pop.txt) && /کادو بخر/.test(pop.txt) && /امروز/.test(pop.txt),
  'و نام و یادداشت و «امروز» را می‌گوید', pop.txt.slice(0, 70));

/* دوباره نمی‌آید */
const again = await p.evaluate(async () => {
  document.querySelector('.ce-ok').click();
  await new Promise(r => setTimeout(r, 200));
  CALEVT.scan();
  await new Promise(r => setTimeout(r, 200));
  return document.querySelector('.ce-ov').classList.contains('open');
});
t(!again, 'و آن‌چه یک بار دیده شد، دوباره نمی‌آید');

/* ---------- ۷) حذف ---------- */
await p.evaluate(k => {
  state.calEvt = [{ id: 'd1', d: k, t: 'رفتنی', n: '', y: 0, a: [0] }];
  CALEVT.mount(k);
}, key(today.jy, today.jm, today.jd));
await p.waitForTimeout(250);
await p.evaluate(() => document.querySelector('[data-ce-del]').click());
await p.waitForTimeout(400);
await p.evaluate(() => {
  const y = document.querySelector('.dq-yes');
  if (y) y.click();
});
await p.waitForTimeout(400);
t(await p.evaluate(() => (state.calEvt || []).length) === 0, 'حذف کار می‌کند');

/* ---------- ۸) در کارتابلِ مالی هم هست ---------- */
{
  const p2 = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await signIn(p2, FIN, FIN_API, FIN_PASS);
  await calm(p2);
  t(await p2.evaluate(() => !!window.CALEVT), 'و در کارتابلِ مالی هم بالا می‌آید');
  t(e2.length === 0, 'بی‌خطا', e2.join(' | ').slice(0, 140));
  await p2.close();
}

t(errs.length === 0, 'هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 160));
await b.close();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
