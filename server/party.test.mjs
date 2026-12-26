/* «با پارس چقدر حساب داریم؟» — پروندهٔ طرف‌حساب.

   تا امروز یک شرکت در پنج جدولِ جدا تکرار می‌شد و هیچ‌جا به هم وصل
   نبود؛ برای جوابِ این سؤالِ ساده باید هر پنج جدول را جدا جدا
   می‌گشتی و خودت جمع می‌زدی.

   دو چیز این‌جا می‌تواند بی‌صدا خراب شود و آزمون روی همان دو تاست:

   • یک نام با دو املا. «پارس» و «پارس » و همان با ی عربی باید یک
     نام حساب شوند. وگرنه پرونده نصفِ ردیف‌ها را نمی‌بیند و آدم فکر
     می‌کند حسابش تسویه است — بدترین نوعِ خراب‌شدن.

   • «در جریان». جمعِ همهٔ چک‌ها عددِ بی‌معنایی است چون چکِ پاس‌شدهٔ
     پارسال هم تویش است. */
import { launch, calm } from './pw.mjs';
import { FIN, FIN_API, FIN_PASS, IT, IT_API, IT_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const browser = await launch();
const page = await browser.newPage();
try {
  await signIn(page, FIN, FIN_API, FIN_PASS);
  await calm(page);

  /* دادهٔ ساختگی را در خودِ صفحه می‌گذاریم: این پاره دادهٔ زندهٔ همان
     لحظه را می‌خواند، پس لازم نیست چیزی روی سرور بنویسیم. */
  await page.evaluate(() => {
    partiesData = [{ name: 'پارس', type: 'مشتری', phone: '021', contact: 'رضا', note: '' }];
    invoicesData = [
      { invoiceNo: '101', customer: 'پارس', date: '۱۴۰۵/۰۱/۰۱', dueDate: '۱۴۰۵/۰۲/۰۱',
        amount: 1000, paid: 400, status: 'باز' },
      /* همان نام، با ی عربی و یک فاصلهٔ اضافه */
      { invoiceNo: '102', customer: 'پارس ', date: '۱۴۰۵/۰۱/۰۲', dueDate: '۱۴۰۵/۰۲/۰۲',
        amount: 500, paid: 500, status: 'تسویه' },
      { invoiceNo: '103', customer: 'شرکتِ دیگر', amount: 9999, paid: 0, status: 'باز' }
    ];
    payablesData = [{ beneficiary: 'پارس', project: 'پ۱', subject: 'خرید', dueDate: '', amount: 300 }];
    payableNotesData = [
      { checkNo: '55', beneficiary: 'پارس', dueDate: '', amount: 700, subject: '', status: 'در جریان' },
      { checkNo: '56', beneficiary: 'پارس', dueDate: '', amount: 900, subject: '', status: 'پاس شد' }
    ];
    receivableNotesData = [];
    expensesData = [];
    window.PARTY_FILL();
  });
  await page.waitForTimeout(400);

  console.log('\n— فهرستِ نام‌ها —');
  const names = await page.$$eval('#partyPick option', os => os.map(o => o.value).filter(Boolean));
  t(names.includes('پارس'), 'نامِ طرف‌حساب در فهرست هست', names.join('، '));
  t(names.filter(n => n.trim() === 'پارس').length === 1,
    'و دو املای یک نام دو بار نمی‌آید', names.length);
  t(names.includes('شرکتِ دیگر'),
    'نامی که فقط در یک فاکتور آمده هم یک طرف‌حساب است');

  console.log('\n— پرونده —');
  /* از راهِ خودِ صفحه، نه کلیکِ پلی‌رایت: نمای «طرف‌حساب‌ها» تا وقتی
     کاربر رویش نرفته پنهان است و پلی‌رایت روی چیزِ پنهان کلیک
     نمی‌کند — همان‌طور که کاربر هم نمی‌تواند. */
  await page.evaluate(() => { PARTY_OPEN('پارس'); });
  await page.waitForTimeout(300);
  const d = await page.evaluate(() => {
    const b = document.getElementById('partyBody');
    const sums = {};
    b.querySelectorAll('.pty-sum').forEach(s => {
      sums[s.querySelector('i').textContent.trim()] = s.querySelector('b').textContent.trim();
    });
    return { text: b.textContent.replace(/\s+/g, ' '),
             groups: [...b.querySelectorAll('.pty-grp h4')].map(h => h.textContent.replace(/\s+/g, ' ').trim()),
             sums };
  });

  t(d.groups.some(g => /فاکتورها/.test(g)), 'فاکتورها می‌آیند', d.groups.join(' | '));
  t(d.groups.some(g => /بدهی/.test(g)), 'بدهی‌ها هم');
  t(d.groups.some(g => /چک‌های پرداختنی/.test(g)), 'چک‌ها هم');
  t(/۱۰۱/.test(d.text) && /۱۰۲/.test(d.text), 'هر دو فاکتورِ همین نام دیده می‌شوند');
  t(!/۹٬۹۹۹|۹۹۹۹/.test(d.text), 'و فاکتورِ شرکتِ دیگر تویش نیست');

  /* ۱۰۰۰ + ۵۰۰ = ۱۵۰۰ — یعنی هر دو املا شمرده شده‌اند. */
  t(/۱[,٬]۵۰۰/.test(d.sums['جمعِ فاکتورها'] || ''),
    'جمعِ فاکتورها هر دو املا را می‌شمارد', d.sums['جمعِ فاکتورها']);
  t(/۹۰۰/.test(d.sums['دریافت‌شده'] || ''), 'دریافت‌شده درست است', d.sums['دریافت‌شده']);
  t(/۶۰۰/.test(d.sums['مانده از این طرف'] || ''), 'و مانده هم', d.sums['مانده از این طرف']);
  t(/۳۰۰/.test(d.sums['بدهیِ ما'] || ''), 'بدهیِ ما', d.sums['بدهیِ ما']);
  /* فقط چکِ «در جریان»: ۷۰۰، نه ۱۶۰۰. */
  t(/۷۰۰/.test(d.sums['چکِ پرداختنیِ در جریان'] || ''),
    'و فقط چکِ در جریان شمرده می‌شود، نه چکِ پاس‌شده',
    d.sums['چکِ پرداختنیِ در جریان']);

  console.log('\n— نامی که نیست —');
  await page.evaluate(() => { PARTY_OPEN('هیچ‌کس'); });
  await page.waitForTimeout(250);
  const none = await page.textContent('#partyBody');
  t(/هیچ ردیفی/.test(none), 'صریح می‌گوید چیزی نیست، نه اینکه خالی بماند',
    none.replace(/\s+/g, ' ').trim().slice(0, 60));

  console.log('\n— در کارتابلِ فنی هم هست —');
  await signIn(page, IT, IT_API, IT_PASS);
  await calm(page);
  await page.evaluate(() => {
    companiesData = { companies: { 'پارس': [{ dateStr: '۱۴۰۵/۰۱/۰۱', time: '۱۰', type: 'بازدید' }] } };
    mvpnData = { lines: [{ phone: '0912', owner: 'پارس', stage: 'فعال', ext: '101', plan: 'A' }] };
    backupData = { vm: [] };
    window.PARTY_FILL();
    PARTY_OPEN('پارس');
  });
  await page.waitForTimeout(400);
  const it = await page.evaluate(() => ({
    groups: [...document.querySelectorAll('#partyBody .pty-grp h4')]
      .map(h => h.textContent.replace(/\s+/g, ' ').trim()),
    text: document.getElementById('partyBody').textContent.replace(/\s+/g, ' ')
  }));
  t(it.groups.some(g => /بازدید/.test(g)), 'بازدیدها می‌آیند', it.groups.join(' | '));
  t(it.groups.some(g => /MVPN/.test(g)), 'و خطِ همان شرکت هم');
  t(/۰۹۱۲/.test(it.text), 'با شماره‌اش', it.text.slice(0, 80));
} finally {
  await browser.close();
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
