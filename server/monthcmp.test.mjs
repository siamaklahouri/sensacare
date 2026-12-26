/* «آذر بهتر بود یا دی؟» — مقایسهٔ ماهانه.

   ماه خودش جلو می‌آید و کارِ جامانده هم گفته می‌شود. ولی ماهِ
   تمام‌شده هیچ‌وقت جمع‌بندی نمی‌شد: بایگانی پر از ماه بود و هیچ‌جا
   نمی‌شد دید کدام بهتر بود.

   دو چیز این‌جا می‌تواند بی‌صدا غلط باشد:

   • ترتیبِ ماه‌ها. کلیدِ ماه «سال|ماه» است، پس مرتب‌کردنِ حرفی
     «۱۴۰۵|اسفند» را پیش از «۱۴۰۵|فروردین» می‌گذارد — و آن‌وقت همهٔ
     فلش‌های «بهتر/بدتر» وارونه می‌شوند.

   • «عقب‌افتاده» در ماهِ جاری. اگر مهلتِ نرسیده هم عقب‌افتاده حساب
     شود، اولِ هر ماه کلِ کارتابل قرمز است و عدد هیچ معنایی ندارد. */
import { launch, calm } from './pw.mjs';
import { IT, IT_API, IT_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const browser = await launch();
const page = await browser.newPage();
try {
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);

  const seen = await page.evaluate(() => {
    const T = (status, deadline) => ({ category: 'د', task: 'ک', owner: '', deadline, status, priority: 'بالا', note: '' });
    const D = (day, main, meet, status) => ({ day, createdDate: '', main, meet, company: '', status, important: false });
    state.monthsData = {
      '۱۴۰۵|آذر': {
        tasks: [T('انجام شد', 1), T('انجام شد', 2), T('انجام نشده', 3)],
        days: [D(1, 'کار', '', 'انجام شد'), D(2, '', 'جلسه', '')]
      },
      '۱۴۰۵|دی': {
        tasks: [T('انجام شد', 1), T('انجام نشده', 2), T('انجام نشده', 3), T('در حال انجام', 4)],
        days: [D(1, 'کار', '', '')]
      },
      /* عمداً آخرِ شیء: اگر حرفی مرتب شود، این اولِ فهرست می‌افتد. */
      '۱۴۰۵|اسفند': {
        tasks: [T('انجام شد', 1), T('انجام شد', 2)],
        days: []
      }
    };
    state.currentMonthKey = '۱۴۰۵|اسفند';
    MONTHCMP_RENDER();
    const rows = [...document.querySelectorAll('#mcBody .mc-t tr')].slice(1)
      .map(tr => [...tr.children].map(td => td.textContent.replace(/\s+/g, ' ').trim()));
    return { rows, note: (document.querySelector('#mcBody .mc-note') || {}).textContent || '',
             hint: (document.querySelector('#mcBody .mc-hint') || {}).textContent || '' };
  });

  console.log('\n— ترتیب —');
  t(seen.rows.length === 3, 'هر سه ماه می‌آیند', seen.rows.length);
  t(/آذر/.test(seen.rows[0][0]) && /دی/.test(seen.rows[1][0]) && /اسفند/.test(seen.rows[2][0]),
    'و به ترتیبِ زمانی، نه حرفی', seen.rows.map(r => r[0]).join(' → '));

  console.log('\n— شمارش —');
  t(seen.rows[0][1] === '۳', 'آذر سه کار داشت', seen.rows[0][1]);
  t(/۲/.test(seen.rows[0][2]), 'دوتاش انجام شد', seen.rows[0][2]);
  t(seen.rows[0][3] === '۶۷٪', 'یعنی ۶۷٪', seen.rows[0][3]);
  t(/۱ از ۲/.test(seen.rows[0][5]), 'و یک ردیف از دو ردیفِ برنامهٔ روزانه', seen.rows[0][5]);
  t(seen.rows[0][6] === '۱', 'و یک جلسه', seen.rows[0][6]);

  console.log('\n— عقب‌افتاده —');
  /* آذر و دی ماهِ گذشته‌اند: هرچه انجام‌نشده مانده عقب‌افتاده است.
     آذر یکی، دی سه تا (دو انجام‌نشده و یک در حال انجام). */
  t(/۱/.test(seen.rows[0][4]), 'آذر یک کارِ عقب‌افتاده', seen.rows[0][4]);
  t(/۳/.test(seen.rows[1][4]), 'و دی سه تا', seen.rows[1][4]);
  t(seen.rows[2][4].replace(/[▲▼=۰-۹]/g, '').trim() === '' || /^۰/.test(seen.rows[2][4]),
    'ولی اسفند که ماهِ جاری است و کارش انجام شده، صفر', seen.rows[2][4]);

  console.log('\n— جملهٔ بالای جدول —');
  t(/اسفند/.test(seen.note) && /دی/.test(seen.note),
    'دو ماهِ آخر را با هم می‌سنجد', seen.note.replace(/\s+/g, ' ').trim().slice(0, 90));
  t(/بهتر|پایین‌تر|همان/.test(seen.note), 'و می‌گوید بهتر شد یا بدتر');
  t(/عقب‌افتاده/.test(seen.hint), 'و قاعدهٔ «عقب‌افتاده» را هم می‌گوید');

  console.log('\n— ماهِ جاری با مهلتِ نرسیده —');
  const cur = await page.evaluate(() => {
    const today = parseInt(getTodayJalaliStr().split('/')[2], 10) || 15;
    state.monthsData = { '۱۴۰۵|اسفند': { tasks: [
      /* یکی مهلتش گذشته، یکی هنوز نرسیده */
      { task: 'الف', status: 'انجام نشده', deadline: Math.max(1, today - 1) },
      { task: 'ب', status: 'انجام نشده', deadline: today + 5 }
    ], days: [] } };
    state.currentMonthKey = '۱۴۰۵|اسفند';
    MONTHCMP_RENDER();
    const tr = [...document.querySelectorAll('#mcBody .mc-t tr')][1];
    return { late: tr.children[4].textContent.trim(), open: tr.children[1].textContent.trim(), today };
  });
  t(cur.open === '۲', 'هر دو کار شمرده می‌شوند', cur.open);
  t(/^۱/.test(cur.late),
    'ولی فقط آنی که مهلتش گذشته عقب‌افتاده است', cur.late + ' (امروز ' + cur.today + ')');

  console.log('\n— بی‌بایگانی —');
  const none = await page.evaluate(() => {
    state.monthsData = {}; MONTHCMP_RENDER();
    return document.getElementById('mcBody').textContent.replace(/\s+/g, ' ').trim();
  });
  t(/هنوز ماهی/.test(none), 'صریح می‌گوید بایگانی خالی است', none.slice(0, 50));
} finally {
  await browser.close();
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
