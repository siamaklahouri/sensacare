/* برنامهٔ درسی: هفتگی می‌سازد، روزانه از رویش خوانده می‌شود، و
   ماهانه جمعِ همان دوتاست.

   آن‌چه این‌جا می‌سنجیم «نمایش» نیست، «حساب» است: چند ساعت برنامه
   داشتی و چقدرش را خواندی. پس همهٔ عددها همین‌جا جدا از صفحه حساب
   می‌شوند — اگر از خودِ صفحه بخوانیم، آزمون فقط می‌گوید «صفحه همان
   را نشان می‌دهد که خودش گفته».

   و یک لبه که یک بار اشتباه بود: «مانده تا امروز» باید صفر باشد، نه
   یک — مهلتِ امروز تا شبِ امروز است. */
import { launch, calm } from './pw.mjs';
import { IT, FIN, IT_API, IT_PASS, FIN_API, FIN_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };
const en = s => String(s).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
const num = s => { const m = en(s).match(/-?\d+/); return m ? +m[0] : null; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1100 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('dialog', d => d.accept());

await signIn(p, IT, IT_API, IT_PASS);
await calm(p);
await p.evaluate(() => { state.study = { slots: [], log: {}, extra: {} }; });
const go = async tab => {
  await p.evaluate(v => document.querySelector('.nav-list .navbtn[data-view="study"]').click(), null);
  await p.waitForTimeout(250);
  await p.evaluate(v => document.querySelector('[data-st-tab="' + v + '"]').click(), tab);
  await p.waitForTimeout(350);
};

console.log('===== زبانه‌ها: ترتیب، و آن‌که باز می‌شود =====');
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="study"]').click());
await p.waitForTimeout(500);
t((await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stTabs [data-st-tab]')).map(b => b.getAttribute('data-st-tab'))))
  .join('|') === 'day|week|month',
  'ترتیبِ زبانه‌ها: روزانه، هفتگی، ماهانه',
  await p.evaluate(() => [].slice.call(document.querySelectorAll('#stTabs [data-st-tab]'))
    .map(b => b.textContent.trim()).join(' | ')));
t(await p.evaluate(() =>
  (document.querySelector('#stTabs [data-st-tab].on') || {}).getAttribute('data-st-tab')) === 'day',
  'و آن‌که باز می‌شود همان اولی است — روزانه');
t(await p.evaluate(() => !!document.getElementById('stDate')),
  'پس خانهٔ تاریخِ روزانه همان اول روی صفحه است');

console.log('\n===== هفتگی: قالبِ هفته =====');
await go('week');
t(await p.evaluate(() => !!document.getElementById('stBody')), 'بخش روی صفحه هست');
const heads = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody thead .st-dn')).map(h => h.textContent.trim()));
t(heads.join('|') === 'شنبه|یک‌شنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنج‌شنبه|جمعه',
  'هفت روزِ هفته، از شنبه', heads.join(' | '));
/* سرستون فقط نامِ روز نیست؛ تاریخِ همان روزِ همین هفته را هم دارد —
   وگرنه «هفتگی» یک قالبِ معلق است و به هیچ روزی وصل نیست. */
const dnums = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody thead .st-dd')).map(h => h.textContent.trim()));
t(dnums.filter(Boolean).length === 7, 'و زیرِ هر روز، تاریخِ همان روزِ این هفته', dnums.join('، '));

await p.click('#stSeed');
await p.waitForTimeout(400);
const nSeed = await p.evaluate(() => state.study.slots.length);
t(nSeed === 5, 'برنامهٔ نمونه پنج بازهٔ ساعتی می‌گذارد', String(nSeed));
await p.click('#stSeed');
await p.waitForTimeout(300);
t(await p.evaluate(() => state.study.slots.length) === 5,
  'و زدنِ دوباره‌اش چیزی تکراری اضافه نمی‌کند',
  String(await p.evaluate(() => state.study.slots.length)));

/* زمان‌ها: ۰۸:۰۰ تا ۰۹:۳۰ یعنی نود دقیقه. خودِ صفحه هم باید همین را
   بگوید. */
const dur = await p.evaluate(() => STUDY.span({ from: '۰۸:۰۰', to: '۰۹:۳۰' }));
t(dur === 90, 'یک بازهٔ ۸ تا ۹:۳۰ نود دقیقه است', String(dur));
t(await p.evaluate(() => STUDY.span({ from: '8', to: '9:30' })) === 90,
  'و رقمِ لاتین و ساعتِ بی‌دقیقه هم همان‌طور خوانده می‌شود');
t(await p.evaluate(() => STUDY.span({ from: '۲۳:۰۰', to: '۰۰:۳۰' })) === 90,
  'و بازه‌ای که از نیمه‌شب رد می‌شود هم');
t(await p.evaluate(() => STUDY.span({ from: 'خالی', to: '' })) === 0,
  'و ساعتِ ناخوانا صفر است، نه عددی تصادفی');

/* برنامه را می‌چینیم: دو درس در دو روزِ پشتِ سرِ هم، با ساعتِ معلوم. */
const PLAN = await p.evaluate(() => {
  const s = state.study.slots;
  s[0].c['0'] = 'ریاضی';  s[0].c['1'] = 'فیزیک';
  s[1].c['0'] = 'فیزیک';
  s[2].c['1'] = 'ریاضی';
  STUDY.render();
  return s.map(r => ({ from: r.from, to: r.to, c: Object.assign({}, r.c) }));
});
const minOf = r => {
  const m = x => { const p2 = en(x).split(':'); return +p2[0] * 60 + (+p2[1] || 0); };
  return m(r.to) - m(r.from);
};
const wantSat = minOf(PLAN[0]) + minOf(PLAN[1]);          /* شنبه: ریاضی + فیزیک */
const wantSun = minOf(PLAN[0]) + minOf(PLAN[2]);          /* یک‌شنبه: فیزیک + ریاضی */
const wantWeek = wantSat + wantSun;

await p.waitForTimeout(300);
const weekCard = await p.evaluate(() =>
  (document.querySelector('#stBody .stat .stat-val') || {}).textContent || '');
t(num(weekCard) === Math.floor(wantWeek / 60),
  'کارتِ «ساعتِ هفته» با حسابِ مستقل می‌خواند',
  weekCard.trim() + ' (انتظار ' + Math.floor(wantWeek / 60) + ' ساعت)');
t(await p.evaluate(() => {
  const o = [].slice.call(document.querySelectorAll('#stSubjects option')).map(x => x.value);
  return o.indexOf('ریاضی') >= 0 && o.indexOf('فیزیک') >= 0;
}), 'درس‌های نوشته‌شده به فهرستِ پیشنهادی اضافه می‌شوند');

console.log('\n===== روزانه: همان قالب، برای یک تاریخ =====');
await go('day');
/* یک شنبه و یک‌شنبه پیدا می‌کنیم تا آزمون به روزِ اجرا وابسته نباشد. */
const pick = async wd => {
  const k = await p.evaluate(w => {
    const t0 = DatePick.today();
    let ms = DatePick.toStamp(t0.jy, t0.jm, t0.jd);
    for (let i = 0; i < 7; i++) {
      const v = DatePick.fromStamp(ms + i * 86400000);
      if (STUDY.wdOf(v) === w) return v;
    }
    return '';
  }, wd);
  await p.evaluate(v => {
    const el = document.getElementById('stDate');
    el.value = v;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, k);
  await p.waitForTimeout(400);
  return k;
};
const satKey = await pick(0);
t(!!satKey, 'یک شنبه پیدا شد', satKey);
t(await p.evaluate(() => document.querySelector('.st-wd').textContent.trim()) === 'شنبه',
  'و صفحه هم می‌گوید شنبه است');

const rowsOf = () => p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody tbody tr')).map(tr => ({
    time: (tr.querySelector('.st-when') || {}).textContent || '',
    subj: (tr.querySelector('.st-sj,.st-subj') || {}).textContent ||
          ((tr.querySelector('.st-subj') || {}).value || ''),
    done: !!(tr.querySelector('input[type=checkbox]') || {}).checked })));
let rows = await rowsOf();
t(rows.length === 2, 'شنبه دو جلسه دارد — همان‌ها که در قالب نوشته شد',
  rows.length + ': ' + rows.map(r => r.subj).join('، '));
t(rows.map(r => r.subj.trim()).sort().join('|') === ['ریاضی', 'فیزیک'].sort().join('|'),
  'و درس‌هایش همان‌هاست', rows.map(r => r.subj.trim()).join('، '));
/* ترتیب بر اساسِ ساعت، نه ترتیبِ نوشتن */
t(en(rows[0].time) < en(rows[1].time), 'و به ترتیبِ ساعت چیده شده‌اند',
  rows.map(r => r.time.trim()).join('  →  '));

const planCard = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody .stat')).map(s =>
    ((s.querySelector('.stat-lbl') || {}).textContent || '').trim() + '=' +
    ((s.querySelector('.stat-val') || {}).textContent || '').trim()));
t(num(planCard[1]) === Math.floor(wantSat / 60), 'کارتِ «ساعتِ برنامه» درست است',
  planCard[1] + ' (انتظار ' + Math.floor(wantSat / 60) + ')');

console.log('\n===== تیک و یادداشت به تاریخ می‌چسبند، نه به قالب =====');
await p.evaluate(() => {
  const cb = document.querySelector('#stBody tbody input[type=checkbox]');
  cb.checked = true;
  cb.dispatchEvent(new Event('change', { bubbles: true }));
});
await p.waitForTimeout(400);
t(await p.evaluate(k => Object.keys((state.study.log[k] || {})).length, satKey) === 1,
  'تیک زیرِ همان تاریخ ثبت می‌شود');
rows = await rowsOf();
t(rows.filter(r => r.done).length === 1, 'و روی صفحه هم تیک‌خورده می‌ماند');

const sunKey = await pick(1);
t(sunKey !== satKey, 'به یک‌شنبه می‌رویم', sunKey);
rows = await rowsOf();
t(rows.length === 2 && rows.every(r => !r.done),
  'یک‌شنبه جلسه‌های خودش را دارد و هیچ‌کدام تیک‌خورده نیستند',
  rows.length + ' جلسه، ' + rows.filter(r => r.done).length + ' تیک');

console.log('\n===== جلسهٔ یک‌بارهٔ یک روز =====');
await p.fill('#stXFrom', '۲۰:۰۰');
await p.fill('#stXTo', '۲۱:۳۰');
await p.fill('#stXSubj', 'حلِ تستِ زبان');
await p.click('#stXAdd');
await p.waitForTimeout(400);
t(await p.evaluate(k => (state.study.extra[k] || []).length, sunKey) === 1,
  'جلسهٔ یک‌باره زیرِ همان تاریخ می‌نشیند');
t(await p.evaluate(() => state.study.slots.every(s =>
  Object.keys(s.c || {}).every(k => s.c[k] !== 'حلِ تستِ زبان'))),
  'و در قالبِ هفته نمی‌نشیند — یک‌باره یعنی یک‌باره');
rows = await rowsOf();
t(rows.length === 3, 'و در جدولِ همان روز دیده می‌شود', String(rows.length));

console.log('\n===== ماهانه: جمعِ همان دوتا =====');
await go('month');
const mcards = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody .stat')).map(s =>
    ((s.querySelector('.stat-lbl') || {}).textContent || '').trim() + '=' +
    ((s.querySelector('.stat-val') || {}).textContent || '').trim()));
t(mcards.length === 4, 'چهار کارتِ خلاصه دارد', mcards.join(' | '));

/* حسابِ مستقلِ ماه: برای هر روزِ ماه، اگر شنبه بود دو جلسه، اگر
   یک‌شنبه بود دو جلسه — به‌علاوهٔ جلسهٔ یک‌بارهٔ آن یک روز. */
const want = await p.evaluate(a => {
  const t0 = DatePick.today();
  const len = DatePick.monthLen(t0.jy, t0.jm);
  let plan = 0;
  for (let i = 1; i <= len; i++) {
    const k = DatePick.fmt(t0.jy, t0.jm, i);
    const w = STUDY.wdOf(k);
    if (w === 0) plan += a.sat;
    if (w === 1) plan += a.sun;
    if (k === a.sunKey) plan += 90;
  }
  return plan;
}, { sat: wantSat, sun: wantSun, sunKey });
t(num(mcards[0]) === Math.floor(want / 60),
  'ساعتِ برنامهٔ ماه با حسابِ مستقل می‌خواند',
  mcards[0] + ' (انتظار ' + Math.floor(want / 60) + ' ساعت)');

const srows = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody tbody tr')).map(tr =>
    [].slice.call(tr.children).map(td => td.textContent.replace(/\s+/g, ' ').trim())));
t(srows.some(r => r[1] === 'ریاضی') && srows.some(r => r[1] === 'فیزیک'),
  'جدولِ درس‌ها هر دو درس را دارد', srows.map(r => r[1]).join('، '));
t(srows.some(r => r[1] === 'حلِ تستِ زبان'),
  'و جلسهٔ یک‌باره هم در حسابِ ماه هست');

console.log('\n===== زدن روی یک روزِ تقویم، همان روز را باز می‌کند =====');
const target = await p.evaluate(() => {
  const c = document.querySelector('#stBody .st-gc:not(.is-pad):not(.is-off)');
  if (!c) return '';
  const k = c.getAttribute('data-sg');
  c.click();
  return k;
});
await p.waitForTimeout(500);
t(!!target, 'روزی با برنامه در تقویم هست', target);
t(await p.evaluate(() => (document.getElementById('stDate') || {}).value) === target,
  'و زدنش زبانهٔ روزانه را روی همان تاریخ باز می‌کند',
  await p.evaluate(() => (document.getElementById('stDate') || {}).value));

console.log('\n===== سه نما به هم وصل‌اند =====');
/* همان تیکی که در روزانه خورد، باید در هفتگی هم دیده شود — و
   برعکس. اگر هر نما دادهٔ خودش را داشته باشد، «برنامه» سه تکه است
   نه یکی. */
await go('week');
await p.evaluate(k => {
  /* هفته را می‌بریم روی همان شنبه‌ای که تیک خورده بود */
  const el = document.getElementById('stDate');
  void el;
}, satKey);
{
  /* از روزانه برویم به هفتهٔ همان روز */
  await go('day');
  await p.evaluate(v => {
    const el = document.getElementById('stDate');
    el.value = v;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, satKey);
  await p.waitForTimeout(400);
  await p.click('#stGoWeek');
  await p.waitForTimeout(450);
  t(await p.evaluate(() => !!document.querySelector('#stBody .st-dayh')),
    'دکمهٔ «هفتهٔ این روز» نمای هفتگی را باز می‌کند');
  const on = await p.evaluate(() => document.querySelectorAll('#stBody .st-tick.is-on').length);
  t(on === 1, 'و تیکی که در روزانه خورده بود، این‌جا هم روشن است', String(on));

  /* حالا از هفتگی تیک می‌زنیم و در روزانه می‌بینیمش */
  const picked = await p.evaluate(() => {
    const b = [].slice.call(document.querySelectorAll('#stBody .st-tick:not(.is-on)'))[0];
    if (!b) return null;
    const k = b.getAttribute('data-stk').split('|');
    b.click();
    return { day: k[0], slot: k[1] };
  });
  await p.waitForTimeout(400);
  t(!!picked, 'یک خانهٔ تیک‌نخورده در هفتگی هست');
  t(await p.evaluate(a => !!((state.study.log[a.day] || {})[a.slot] || {}).d, picked),
    'تیکِ هفتگی در همان دادهٔ روزانه می‌نشیند');
  await p.evaluate(v => {
    const el = document.querySelector('[data-st-tab="day"]');
    el.click();
  });
  await p.waitForTimeout(300);
  await p.evaluate(v => {
    const el = document.getElementById('stDate');
    el.value = v;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, picked.day);
  await p.waitForTimeout(450);
  t(await p.evaluate(() => document.querySelectorAll('#stBody tbody input[type=checkbox]:checked').length) >= 1,
    'و در نمای روزانهٔ همان روز، تیک‌خورده دیده می‌شود');
}

console.log('\n===== رفتن بینِ هفته‌ها، و سرستونی که روز را باز می‌کند =====');
await go('week');
await p.click('#stWNow');
await p.waitForTimeout(400);
const thisWeek = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody thead .st-dd')).map(x => x.textContent.trim()).join(','));
await p.click('#stWNext');
await p.waitForTimeout(400);
const nextWeek = await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody thead .st-dd')).map(x => x.textContent.trim()).join(','));
t(thisWeek !== nextWeek, '«هفتهٔ بعد» هفتهٔ دیگری را نشان می‌دهد',
  thisWeek + '  →  ' + nextWeek);
await p.click('#stWPrev');
await p.waitForTimeout(400);
t(await p.evaluate(() =>
  [].slice.call(document.querySelectorAll('#stBody thead .st-dd')).map(x => x.textContent.trim()).join(',')) === thisWeek,
  'و «هفتهٔ قبل» برمی‌گردد سرِ جایش');

const goneTo = await p.evaluate(() => {
  const b = document.querySelector('#stBody thead .st-dayh[data-sgo]');
  const k = b.getAttribute('data-sgo');
  b.click();
  return k;
});
await p.waitForTimeout(450);
t(await p.evaluate(() => (document.getElementById('stDate') || {}).value) === goneTo,
  'زدنِ نامِ یک روز، همان روز را در نمای روزانه باز می‌کند', goneTo);

console.log('\n===== ساعت: هم با انتخاب، هم با تایپ =====');
await go('week');
{
  const box = '#stBody tbody tr:first-child input[data-sw="from"]';
  await p.fill(box, '');
  await p.type(box, '830');
  await p.waitForTimeout(250);
  t(await p.evaluate(s2 => document.querySelector(s2).value, box) === '۰۸:۳۰',
    'نوشتنِ «۸۳۰» خودش می‌شود «۰۸:۳۰»',
    await p.evaluate(s2 => document.querySelector(s2).value, box));

  await p.fill(box, '');
  await p.type(box, '16');
  await p.evaluate(s2 => document.querySelector(s2).blur(), box);
  await p.waitForTimeout(350);
  t(await p.evaluate(s2 => document.querySelector(s2).value, box) === '۱۶:۰۰',
    'و «۱۶» می‌شود «۱۶:۰۰»',
    await p.evaluate(s2 => document.querySelector(s2).value, box));

  /* پنجرهٔ انتخاب */
  await p.click(box);
  await p.waitForTimeout(350);
  t(await p.evaluate(() => {
    const el = document.querySelector('.tp-pop');
    return !!el && !el.hidden;
  }), 'زدنِ خانهٔ ساعت، ساعت‌چین را باز می‌کند');
  t(await p.evaluate(() => document.querySelectorAll('.tp-pop [data-th]').length) === 24 &&
    await p.evaluate(() => document.querySelectorAll('.tp-pop [data-tm]').length) === 12,
    'بیست‌وچهار ساعت و دوازده دقیقهٔ پنج‌تاپنج‌تا');
  await p.evaluate(() => {
    document.querySelector('.tp-pop [data-th="9"]').click();
    document.querySelector('.tp-pop [data-tm="45"]').click();
  });
  await p.waitForTimeout(400);
  t(await p.evaluate(s2 => document.querySelector(s2).value, box) === '۰۹:۴۵',
    'و انتخابِ ساعت و دقیقه در خانه می‌نشیند',
    await p.evaluate(s2 => document.querySelector(s2).value, box));
  t(await p.evaluate(() => (document.querySelector('.tp-pop') || {}).hidden) === true,
    'و با انتخابِ دقیقه بسته می‌شود');
  t(await p.evaluate(() => state.study.slots[0].from) === '۰۹:۴۵',
    'و در داده هم ذخیره می‌شود');
}

console.log('\n===== ماندگاری روی سرور =====');
await p.waitForTimeout(1300);
await p.goto(IT, { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await calm(p);
t(await p.evaluate(() => (state.study.slots || []).length) === 5,
  'بعد از بارِ تازهٔ صفحه، قالبِ هفته سرِ جایش است');
t(await p.evaluate(k => Object.keys(state.study.log[k] || {}).length, satKey) === 1,
  'و تیکِ آن روز هم');
t(await p.evaluate(k => (state.study.extra[k] || []).length, sunKey) === 1,
  'و جلسهٔ یک‌باره هم');

console.log('\n===== مالی هم همین بخش را دارد =====');
{
  const p2 = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await signIn(p2, FIN, FIN_API, FIN_PASS);
  await calm(p2);
  t(await p2.evaluate(() => !!document.getElementById('view-study') &&
    !!document.getElementById('stBody')), 'بخشِ برنامهٔ درسی در کارتابلِ مالی هم هست');
  await p2.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="study"]').click());
  await p2.waitForTimeout(500);
  await p2.evaluate(() => { state.study = { slots: [], log: {}, extra: {} }; STUDY.render(); });
  await p2.waitForTimeout(300);
  /* «بازهٔ ساعتی» در زبانهٔ هفتگی است، و زبانهٔ بازْ روزانه است */
  await p2.evaluate(() => document.querySelector('[data-st-tab="week"]').click());
  await p2.waitForTimeout(400);
  await p2.click('#stAddSlot');
  await p2.waitForTimeout(350);
  t(await p2.evaluate(() => state.study.slots.length) === 1, 'و ساختنِ بازهٔ ساعتی در مالی هم کار می‌کند');
  t(e2.length === 0, 'و در مالی هیچ خطای صفحه‌ای نبود', e2.join(' | ').slice(0, 140));
  await p2.close();
}

t(errs.length === 0, 'هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 160));
await b.close();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
