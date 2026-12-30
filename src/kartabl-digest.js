/* ---------- خلاصهٔ صبحگاهیِ کارتابل ----------

   تا امروز کارتابل فقط «کشیدنی» بود: چکی که فردا سررسید دارد، تستِ
   ری‌استوری که سه ماه است انجام نشده و کارِ عقب‌افتادهٔ چک‌لیست همه
   در خودِ صفحه دیده می‌شدند و بیرون نمی‌آمدند. زنگولهٔ کنارِ ساعت هم
   همین‌طور: تا کسی کارتابل را باز نکند، هیچ خبری به او نمی‌رسد.

   این فایل همان خبرها را صبح‌ها می‌فرستد.

   سه قاعده، و هر سه عمدی‌اند:

   یک) قاعده‌ها همان قاعده‌های زنگوله‌اند (public/_t/p/bell.tpl): کارِ
   عقب‌افتاده یعنی «مهلتش گذشته و انجام نشده»، نه چیز دیگر. اگر این دو
   جا با هم فرق می‌کردند، کاربر یک عدد در پیام می‌دید و عددِ دیگری در
   صفحه — و آن‌وقت به هیچ‌کدام اعتماد نمی‌کرد.

   دو) «دیتای شخصی» اصلاً این‌جا نمی‌آید. سرور آن را رمزگشایی نمی‌کند و
   نمی‌تواند هم بکند؛ حتی تعدادِ موردهایش هم از این‌جا درنمی‌آید. همان
   قولی که سرِ ساختنش داده شد.

   سه) اگر چیزی برای گفتن نباشد، هیچ پیامی نمی‌رود. صبحِ ساکت یعنی
   چیزی سرِ جایش نیست‌ نمانده. برای اینکه «ساکت» با «خراب» اشتباه
   نشود، هر اجرا در تنظیمات ثبت می‌شود و پنل ادمین نشانش می‌دهد.

   خودِ ساختنِ متن یک تابعِ خالص است (buildDigest): نه دیتابیس می‌خواهد
   نه شبکه، پس می‌شود مستقیم آزمودش. */

import { getSetting, setSetting, allPanels, loadKartabl, saveKartabl,
         panelBySlug, siteBots, BOT_API } from './kartabl.js';
import { pairedChats, offButton, digestButtons } from './digest-link.js';

/* ---------- تاریخ ----------
   همان شکلی که getTodayJalaliStr در صفحه می‌سازد: رقمِ انگلیسی،
   «۱۴۰۵/۱۰/۰۵». با رقمِ انگلیسی و صفرِ ابتدایی، مقایسهٔ رشته‌ای همان
   مقایسهٔ تاریخی است و به تبدیلِ تقویم نیاز نیست.

   منطقهٔ زمانی صریح است و تهران: سرور با گرینویچ کار می‌کند و شب‌ها
   تاریخِ گرینویچ یک روز از تهران عقب است. بی این، خلاصهٔ ساعتِ چهارِ
   صبح دربارهٔ «دیروز» حرف می‌زد. */
export function jalali(ms) {
  try {
    const g = {};
    new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',
      { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(ms))
      .forEach(x => { g[x.type] = x.value; });
    if (!g.year) return '';
    return `${String(g.year).padStart(4, '0')}/${g.month}/${g.day}`;
  } catch { return ''; }
}

/* «n روزِ دیگر» بدون تبدیلِ تقویم: همان لحظه را n روز جلو می‌بریم و
   دوباره شمسی‌اش می‌کنیم. این‌طور مرزِ ماه و سال و سالِ کبیسه خودبه‌خود
   درست درمی‌آید. */
export const jalaliPlus = (ms, days) => jalali(ms + days * 86400000);

const DATE_RE = /^\d{4}\/\d{2}\/\d{2}$/;
const FA_DIGIT = '۰۱۲۳۴۵۶۷۸۹';

/* رقم‌های فارسی و عربی را لاتین می‌کند — عینِ latin() در زنگوله. دادهٔ
   قدیمیِ کارتابل هر دو شکل را دارد و بی این، نصفِ تاریخ‌ها از قلم
   می‌افتادند. */
export function latin(v) {
  return String(v == null ? '' : v)
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
}

/* تاریخِ قابلِ مقایسه، یا رشتهٔ خالی. هر چیزِ دیگری — «نامشخص»، «—»،
   تاریخِ نصفه — خالی حساب می‌شود و در هیچ شمارشی نمی‌آید. سکوت بهتر از
   عددِ غلط است. */
export const asDate = v => { const d = latin(v); return DATE_RE.test(d) ? d : ''; };

const faN = v => String(v).replace(/\d/g, d => FA_DIGIT[+d]);
const money = v => {
  const x = Number(v);
  return faN((Number.isFinite(x) ? Math.round(x) : 0).toLocaleString('en-US'))
    .replace(/,/g, '٬');
};
const txt = v => String(v ?? '').replace(/\s+/g, ' ').trim();
const n0 = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const isDone = v => txt(v) === 'انجام شد';

/* چند نمونه از هر فهرست در پیام می‌آید، نه همه‌اش: پیامِ صبح باید در یک
   نگاه خوانده شود. بقیه با «و n موردِ دیگر» شمرده می‌شوند. */
const SHOW = 4;
/* واحدِ پول فقط یک بار، روی سرخطِ هر دسته می‌آید — همان‌جا که جمعِ
   دسته نوشته می‌شود. گذاشتنش روی تکِ ردیف‌ها هم، خطی را که اسم و مبلغ
   و تاریخ دارد سه‌برابر شلوغ می‌کرد. خودِ کارتابل هم «تومان» می‌نویسد
   (public/_t/fin.tpl)، پس واحدی اختراع نشده. */
/* full یعنی «همه را بنویس، نه نمونه را».

   پیامِ صبح عمداً خلاصه است: چهار مورد از هر دسته و بقیه شمرده
   می‌شوند. ولی «و ۱۱ موردِ دیگر» راهی برای دیدنِ آن یازده‌تا نداشت —
   باید پنل را باز می‌کردی. حالا دکمهٔ «نمایشِ کامل» زیرِ پیام همین
   تابع را با full می‌خواند و هیچ‌چیز حذف نمی‌شود. */
const some = (list, full) => {
  if (full) return list.map(s => ' • ' + s).join('\n');
  const head = list.slice(0, SHOW).map(s => ' • ' + s);
  if (list.length > SHOW) head.push(' • و ' + faN(list.length - SHOW) + ' موردِ دیگر');
  return head.join('\n');
};

/* چند روزِ آینده «نزدیک» است. یک هفته: کمتر از آن برای جورکردنِ پولِ یک
   چک دیر است و بیشتر از آن هر روز همان فهرست را تکرار می‌کند. */
export const SOON_DAYS = 7;
/* ری‌استورِ تست‌نشده و بکاپِ کامل. عددها از روی همان چیزی است که در
   «تست ری‌استور» و «سرورها» معمول است، نه از روی سلیقه. */
export const RESTORE_DAYS = 90;
export const FULLBACKUP_DAYS = 7;

/* ---------- مهلتِ چک‌لیست: عددِ روز است، نه تاریخ ----------

   این یک ایرادِ خاموش بود و مدتی کار کرد بی‌آنکه کسی بفهمد.

   مهلتِ وظیفه‌های چک‌لیست عددِ روزِ ماه است — صفحه هم همین را نشان
   می‌دهد: «۵ ام»، «بی‌مهلت» — و با parseInt ذخیره می‌شود. ولی این‌جا
   با asDate خوانده می‌شد، که تاریخِ کاملِ «۱۴۰۵/۱۰/۰۵» می‌خواهد. عددِ
   ۵ از آن الگو رد نمی‌شد، پس رشتهٔ خالی برمی‌گشت و وظیفه در هیچ
   شمارشی نمی‌آمد.

   یعنی دو سرخطِ اصلیِ خلاصه — «کارِ عقب‌افتاده» و «کارِ امروز» —
   هیچ‌وقت نیامده بودند. پیام می‌رفت، ولی بی آن دو چیزی که بیشتر از
   همه برایش ساخته شده بود.

   منطقِ درست از قبل در خودِ صفحه هست (odDays و odTodayDay در
   public/_t/p/overdue.tpl) و این‌جا همان تکرار می‌شود، با همان
   احتیاطِ مهمش: اگر ماهِ بازِ کارتابل همان ماهِ واقعیِ امروز نباشد،
   هیچ وظیفه‌ای عقب‌افتاده حساب نمی‌شود. کسی که دارد مهرِ پارسال را
   نگاه می‌کند، نباید خبرِ «عقب‌افتاده» بگیرد؛ آن ماه تمام شده. */
const JMONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
                 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

/* روزِ امروز در ماهِ کارتابل، یا صفر اگر ماهِ بازش ماهِ دیگری است. */
export function todayDayIn(state, today) {
  const p = String(today || '').split('/');
  const jy = +p[0] || 0, jm = +p[1] || 0, jd = +p[2] || 0;
  if (!jy || !jm || !jd) return 0;
  const have = txt(state && state.currentMonthKey);
  /* کارتابلی که هنوز هیچ ماهی نساخته، ماهِ باز هم ندارد. آن‌وقت
     همان ماهِ واقعی حساب می‌شود، وگرنه خلاصه‌اش برای همیشه ساکت
     می‌ماند. */
  if (!have) return jd;
  return have === jy + '|' + JMONTHS[jm - 1] ? jd : 0;
}

/* عددِ روزِ مهلت، یا صفر. رقمِ فارسی هم قبول است چون دادهٔ قدیمی
   هر دو شکل را دارد. */
export const dayOf = v => {
  const n = parseInt(latin(v), 10);
  return Number.isFinite(n) && n > 0 && n <= 31 ? n : 0;
};

/* مهلت دو شکل دارد و هر دو را می‌پذیریم.

   شکلِ امروزیِ چک‌لیست عددِ روزِ ماه است. ولی در دادهٔ قدیمی تاریخِ
   کاملِ «۱۴۰۵/۱۰/۰۱» هم دیده می‌شود، و کدِ پیشین فقط همان را
   می‌فهمید. اگر حالا فقط عدد را بفهمیم، همان دادهٔ قدیمی از قلم
   می‌افتد — یعنی یک ایراد را با ایرادِ وارونه‌اش عوض کرده‌ایم.

   پس: اگر تاریخِ کامل بود، تاریخی مقایسه می‌شود؛ اگر عددِ ۱ تا ۳۱
   بود، با روزِ امروزِ همان ماه. هر چیزِ دیگری بی‌مهلت است. */
function dueState(t, today, td) {
  const d = asDate(t && t.deadline);
  if (d) return { has: true, late: d < today, now: d === today,
                  label: 'مهلت ' + faN(d), gone: 0 };
  const n = dayOf(t && t.deadline);
  if (!n || !td) return { has: false, late: false, now: false, label: '', gone: 0 };
  return { has: true, late: n < td, now: n === td,
           label: 'مهلت روزِ ' + faN(n), gone: n < td ? td - n : 0 };
}

/* ---------- چک‌لیست و برنامهٔ روزانه: مشترکِ هر سه نوع کارتابل ---------- */
/* ---------- کاربر خودش می‌گوید چه چیزی بیاید ----------
   تا امروز خلاصه یک بستهٔ ثابت بود. ولی «چه چیزی برایم مهم است» را
   فقط خودِ صاحبِ کارتابل می‌داند: یکی چک‌لیست می‌خواهد و جلسه‌ها را
   نه، یکی برعکس. پیش‌فرض همه روشن است — کسی که هیچ‌وقت سراغِ این
   تنظیم نرود، همان خلاصهٔ کاملِ قبلی را می‌گیرد. */
export const DIGEST_KEYS = ['late', 'today', 'daily', 'cal', 'star', 'fin', 'it'];

export function pickOf(state) {
  const raw = state && typeof state.digestPick === 'object' && state.digestPick
    ? state.digestPick : {};
  const o = {};
  /* فقط «false»ِ صریح یعنی خاموش. کلیدِ نبوده یعنی کاربر هنوز سراغش
     نرفته، و آن‌وقت روشن است. */
  for (const k of DIGEST_KEYS) o[k] = raw[k] !== false;
  return o;
}

/* ---------- مناسبت‌های تقویم ----------
   همان قاعدهٔ public/_t/p/calevt.tpl، این‌بار روی سرور: مناسبتِ
   تکرارشونده وقتی روی این روز می‌افتد که فاصلهٔ ماه‌ها بر دوره‌اش
   بخش‌پذیر باشد و روزش همان باشد.

   یک لبه که آن‌جا هم جداگانه سنجیده شده: ۳۱ اسفند در سالِ غیرکبیسه
   وجود ندارد، پس مناسبتی که آن روز ثبت شده باید روی آخرین روزِ
   اسفند بیفتد، نه گم شود. */
const JLEAP = jy => {
  /* همان حسابِ کبیسهٔ ۳۳ساله که در خودِ کارتابل هم هست. */
  const r = [1, 5, 9, 13, 17, 22, 26, 30];
  return r.indexOf(((jy - 474) % 2820 + 2820) % 2820 % 33) !== -1;
};
const jDays = (jy, jm) => jm <= 6 ? 31 : jm <= 11 ? 30 : (JLEAP(jy) ? 30 : 29);
const clampDay = (jy, jm, jd) => Math.min(jd, jDays(jy, jm));

function calParts(state, today, L, full) {
  const evts = Array.isArray(state.calEvt) ? state.calEvt : [];
  if (!evts.length) return { cal: 0 };
  const p = String(today).split('/');
  const jy = +p[0] || 0, jm = +p[1] || 0, jd = +p[2] || 0;
  if (!jy) return { cal: 0 };

  const hits = evts.filter(e => {
    const q = String(e && e.d || '').split('/');
    const qy = +q[0] || 0, qm = +q[1] || 0, qd = +q[2] || 0;
    if (!qy) return false;
    const rep = Number(e.r);
    /* «y:1»ِ قدیمی یعنی سالانه؛ خودِ صفحه هم همین را می‌پذیرد. */
    const months = isFinite(rep) && rep > 0 ? rep
      : (e.r === 'y' || (e.r && e.r.y === 1)) ? 12 : 0;
    if (!months) return String(e.d) === String(today);
    if (clampDay(jy, jm, qd) !== jd) return false;
    const diff = (jy * 12 + (jm - 1)) - (qy * 12 + (qm - 1));
    return diff >= 0 && diff % months === 0;
  });

  if (hits.length) {
    L.push('🎉 ' + (hits.length === 1 ? 'مناسبتِ امروز' : faN(hits.length) + ' مناسبتِ امروز'));
    L.push(some(hits.map(e => (txt(e.n) || 'بی‌نام') +
      (txt(e.h) ? ' — ساعت ' + faN(txt(e.h)) : '')), full));
  }
  return { cal: hits.length };
}

/* ---------- ردیف‌های ستاره‌دار ----------
   ستاره در برنامهٔ روزانه از قبل یادآورِ روی صفحه و وب‌پوش را روشن
   می‌کرد. حالا کنارش یک گزینهٔ دوم هست: «در پیام‌رسان هم بفرست». این
   بخش همان‌هایی را می‌آورد که یادآوری‌شان برای *امروز* است — نه همهٔ
   ستاره‌دارها، وگرنه هر روز صبح یک فهرستِ تکراری می‌آمد. */
function starParts(state, today, L, full) {
  const days = Array.isArray(state.days) ? state.days : [];
  const hits = days.filter(d => {
    if (!d || !d.digestSend || !d.reminderAt) return false;
    const t = Date.parse(d.reminderAt);
    if (!isFinite(t)) return false;
    return jalali(t) === today;
  });
  if (hits.length) {
    L.push('⭐ ' + faN(hits.length) + ' یادآوریِ ستاره‌دارِ امروز');
    L.push(some(hits.map(d => {
      const what = txt(d.main) || txt(d.meet) || ('روزِ ' + faN(txt(d.day)));
      const hm = new Date(Date.parse(d.reminderAt));
      const hh = String(hm.getHours()).padStart(2, '0');
      const mm = String(hm.getMinutes()).padStart(2, '0');
      return what + ' — ساعت ' + faN(hh + ':' + mm);
    }), full));
  }
  return { star: hits.length };
}

function commonParts(state, today, L, pick, full) {
  const tasks = Array.isArray(state.tasks) ? state.tasks : [];
  const list = n => some(n, full);
  const td = todayDayIn(state, today);

  /* بی‌روزِ امروز هیچ مقایسه‌ای معنی ندارد: یا تاریخ ساخته نشده، یا
     ماهِ بازِ کارتابل ماهِ دیگری است. */
  const late = tasks.filter(t =>
    dueState(t, today, td).late && !isDone(t && t.status));
  if (late.length && pick.late) {
    L.push('⚠️ ' + faN(late.length) + ' کارِ عقب‌افتاده');
    L.push(list(late.map(t => {
      const q = dueState(t, today, td);
      return (txt(t.task) || 'بی‌عنوان') + ' — ' + q.label +
        (q.gone ? ' (' + faN(q.gone) + ' روز گذشته)' : '');
    })));
  }

  const now = tasks.filter(t =>
    dueState(t, today, td).now && !isDone(t && t.status));
  if (now.length && pick.today) {
    L.push('📌 ' + faN(now.length) + ' کارِ امروز');
    L.push(list(now.map(t => txt(t.task) || 'بی‌عنوان')));
  }

  /* کارهایی که دکمهٔ «انجام شد» می‌گیرند: اولْ امروز، بعد عقب‌افتاده.

     ترتیب عمدی است. کارِ امروز هنوز شدنی است و کارِ عقب‌افتاده شاید
     اصلاً دیگر معنی نداشته باشد؛ اگر جا برای چهار دکمه هست، باید
     اولش مالِ چیزی باشد که همین امروز بسته می‌شود.

     فقط آن‌هایی که rid دارند: بی‌شناسه نمی‌شود گفت کدام ردیف. دادهٔ
     خیلی قدیمی ممکن است rid نداشته باشد و همان‌ها بی‌دکمه می‌مانند،
     که از تیک‌زدنِ ردیفِ اشتباه بهتر است. */
  const todo = (pick.today ? now : []).concat(pick.late ? late : [])
    .filter(t => txt(t && t.rid))
    .map(t => ({ rid: txt(t.rid), task: txt(t.task) || 'بی‌عنوان' }));

  /* ردیفِ امروزِ برنامهٔ روزانه، اگر نوشته شده باشد. این خبر نیست،
     یادآوری است: آدم صبح یادش می‌رود دیشب برای امروز چه نوشته. */
  const days = Array.isArray(state.days) ? state.days : [];
  const mine = days.find(d => d && asDate(d.createdDate) === today);
  if (pick.daily && mine && (txt(mine.main) || txt(mine.meet))) {
    const bits = [];
    if (txt(mine.main)) bits.push(txt(mine.main));
    if (txt(mine.meet)) bits.push('جلسه: ' + txt(mine.meet));
    L.push('🗓 برنامهٔ امروز: ' + bits.join(' — '));
  }
  return { late: pick.late ? late.length : 0,
           now: pick.today ? now.length : 0,
           _todo: todo };
}

/* ---------- کارتابل IT ---------- */
function itParts(db, today, now, L, full) {
  const vm = Array.isArray(db.vm) ? db.vm : [];
  const restoreCut = jalaliPlus(now, -RESTORE_DAYS);
  const backupCut = jalaliPlus(now, -FULLBACKUP_DAYS);

  /* سروری که تاریخِ ری‌استورش خالی است هم این‌جا می‌آید: «هیچ‌وقت» از
     «خیلی وقت پیش» بدتر است، نه بهتر. ولی ردیفی که اصلاً نامِ سرور
     ندارد ردیفِ خالیِ جدول است و شمرده نمی‌شود. */
  const named = vm.filter(m => txt(m && m.server));
  const noRestore = named.filter(m => {
    const d = asDate(m.lastRestore);
    return !d || d < restoreCut;
  });
  if (noRestore.length) {
    L.push('🧪 ' + faN(noRestore.length) + ' سرور که ' + faN(RESTORE_DAYS) +
           ' روز است ری‌استورش تست نشده');
    L.push(some(noRestore.map(m => txt(m.server) +
      (asDate(m.lastRestore) ? ' — آخرین تست ' + faN(asDate(m.lastRestore)) : ' — هیچ‌وقت')), full));
  }

  const oldBackup = named.filter(m => {
    const d = asDate(m.lastFullBackup);
    return d && d < backupCut;
  });
  if (oldBackup.length) {
    L.push('💾 ' + faN(oldBackup.length) + ' سرور که بکاپِ کاملش از ' +
           faN(FULLBACKUP_DAYS) + ' روز گذشته عقب‌تر است');
    L.push(some(oldBackup.map(m => txt(m.server) + ' — ' + faN(asDate(m.lastFullBackup))), full));
  }
  return { restore: noRestore.length, backup: oldBackup.length };
}

/* ---------- کارتابل مالی ---------- */
function finParts(db, today, now, L, full) {
  const soon = jalaliPlus(now, SOON_DAYS);
  const sum = rows => rows.reduce((a, x) => a + n0(x.amount), 0);

  /* فاکتورِ وصول‌نشده: همان قاعدهٔ دستیار — سررسید گذشته و هنوز کاملاً
     پرداخت نشده. */
  const inv = (Array.isArray(db.invoices) ? db.invoices : [])
    .filter(x => { const d = asDate(x && x.dueDate); return d && d < today && n0(x.paid) < n0(x.amount); });
  if (inv.length) {
    L.push('🧾 ' + faN(inv.length) + ' فاکتورِ سررسیدگذشته و وصول‌نشده — ' +
           money(inv.reduce((a, x) => a + (n0(x.amount) - n0(x.paid)), 0)) + ' تومان');
    L.push(some(inv.map(x => (txt(x.customer) || 'بی‌نام') + ' — ' +
      money(n0(x.amount) - n0(x.paid)) + ' — سررسید ' + faN(asDate(x.dueDate))), full));
  }

  const pay = (Array.isArray(db.payables) ? db.payables : [])
    .filter(x => { const d = asDate(x && x.dueDate); return d && d < today; });
  if (pay.length) {
    L.push('💸 ' + faN(pay.length) + ' بدهیِ سررسیدگذشته — ' + money(sum(pay)) + ' تومان');
    L.push(some(pay.map(x => (txt(x.beneficiary) || 'بی‌نام') + ' — ' + money(x.amount) +
      ' — سررسید ' + faN(asDate(x.dueDate))), full));
  }

  /* چک‌ها: پرداختنی و دریافتنی جدا می‌مانند. یکی پول می‌خواهد و آن یکی
     پول می‌آورد؛ در یک عدد جمع‌کردنشان پیام را بی‌معنی می‌کند. */
  const notes = (rows, label, icon, who) => {
    const list = Array.isArray(rows) ? rows : [];
    const late = list.filter(x => { const d = asDate(x && x.dueDate); return d && d < today; });
    const near = list.filter(x => { const d = asDate(x && x.dueDate); return d && d >= today && d <= soon; });
    if (late.length) {
      L.push(icon + ' ' + faN(late.length) + ' ' + label + 'ِ سررسیدگذشته — ' +
             money(sum(late)) + ' تومان');
      L.push(some(late.map(x => (txt(x[who]) || 'بی‌نام') + ' — ' + money(x.amount) +
        ' — سررسید ' + faN(asDate(x.dueDate))), full));
    }
    if (near.length) {
      L.push(icon + ' ' + faN(near.length) + ' ' + label + ' تا ' + faN(SOON_DAYS) +
             ' روزِ آینده — ' + money(sum(near)) + ' تومان');
      L.push(some(near.map(x => (txt(x[who]) || 'بی‌نام') + ' — ' + money(x.amount) +
        ' — ' + faN(asDate(x.dueDate))), full));
    }
    return late.length + near.length;
  };
  const pn = notes(db.payableNotes, 'چکِ پرداختنی', '📤', 'beneficiary');
  const rn = notes(db.receivableNotes, 'چکِ دریافتنی', '📥', 'buyer');
  return { inv: inv.length, pay: pay.length, notes: pn + rn };
}

/* ---------- متنِ خلاصه ----------
   خروجی {text, n}: اگر n صفر باشد هیچ پیامی نباید برود.

   «now» پارامتر است و از ساعتِ سیستم خوانده نمی‌شود. بارِ اول
   Date.now() را مستقیم صدا می‌زد و همین یک خط تابع را ناخالص کرده
   بود: «تا هفت روزِ آینده» نسبت به ساعتِ واقعی حساب می‌شد و نسبت به
   today که به تابع داده شده بود نه — یعنی آزمون با تاریخِ ساختگی
   جوابِ دیگری می‌گرفت تا اجرای واقعی. */
export function buildDigest(panel, state, db, today, now = Date.now(), full = false) {
  const st = state || {};
  const base = db || {};
  const L = [];
  const pick = pickOf(st);
  const c = commonParts(st, today, L, pick, full);
  /* ترتیب عمدی است و همان ترتیبی است که آدم صبح می‌خواهد بخواند:
     اول آن‌چه عقب مانده، بعد کارِ امروز و برنامه، بعد مناسبت و
     یادآوریِ ستاره‌دار، و آخر عددهای کارتابلِ تخصصی. */
  const cal = pick.cal ? calParts(st, today, L, full) : {};
  const star = pick.star ? starParts(st, today, L, full) : {};
  const extra = (panel && panel.kind === 'it' && pick.it) ? itParts(base, today, now, L, full)
              : (panel && panel.kind === 'fin' && pick.fin) ? finParts(base, today, now, L, full)
              : {};
  /* _todo فهرست است نه شمارش، پس از جمع بیرون می‌ماند. بی این،
     Number(آرایه) برای آرایهٔ تک‌عضوی عدد می‌داد و شمارش را به‌هم
     می‌ریخت. */
  const counts = o => Object.keys(o).filter(k => k[0] !== '_').map(k => o[k]);
  const n = counts(c).concat(counts(cal), counts(star), counts(extra))
    .reduce((a, x) => a + (Number(x) || 0), 0);
  if (!n) return { text: '', n: 0, todo: [], more: false };
  const name = txt(panel && (panel.name || panel.slug)) || 'کارتابل';
  const head = (full ? '📋 خلاصهٔ کاملِ کارتابل ' : '🌅 خلاصهٔ امروزِ کارتابل ') +
               name + ' — ' + faN(today);
  /* `more` یعنی چیزی از پیام حذف شده و دکمهٔ «نمایشِ کامل» حرفی برای
     گفتن دارد. از خودِ متن خوانده می‌شود، نه از حساب‌وکتابِ دوباره:
     هر دسته‌ای که بریده شده همین را نوشته. */
  const text = head + '\n\n' + L.join('\n');
  return { text, n, todo: c._todo || [], more: !full && /موردِ دیگر/.test(text) };
}

/* ---------- فرستادن ----------
   سه مقصد، به همین ترتیب:

   ۱) گفتگوهایی که خودِ صاحبِ کارتابل وصل کرده (دکمهٔ «وصل‌کردن» در
      تنظیمات). این بهترین حالت است: پیام به خودِ آدم می‌رسد، نه به
      ادمین، و هیچ‌کس هم لازم نبوده شناسهٔ عددی پیدا کند.
   ۲) شناسه‌ای که ادمین در پنل دستی گذاشته — راهِ کمکی، برای وقتی
      کاربر به ربات دسترسی ندارد.
   ۳) ربات‌های خودِ سایت، یعنی همان گفتگویی که پشتیبانِ شبانه هم به
      آن می‌رود. این‌طور روزِ اول بی‌هیچ تنظیمی کار می‌کند.

   اولین مقصدی که وجود داشته باشد انتخاب می‌شود، نه همه‌شان: وگرنه
   کسی که گفتگوی خودش را وصل کرده، پیام را در گفتگوی ادمین هم
   می‌دید. */
async function sendOne(env, kind, chat, text, markup = null) {
  const st = await siteBots(env);
  const bot = st.find(b => b.kind === kind) || st[0];
  if (!bot) return { ok: false, error: 'هیچ رباتی تنظیم نشده' };
  try {
    const r = await fetch(`${BOT_API[bot.kind](bot.token)}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign(
        { chat_id: chat, text, disable_web_page_preview: true },
        markup ? { reply_markup: markup } : {}))
    });
    const d = await r.json().catch(() => ({}));
    if (d && d.ok) return { ok: true, error: '' };
    return { ok: false, error: (d && d.description) || ('HTTP ' + r.status) };
  } catch (e) { return { ok: false, error: e && e.message ? e.message : 'خطای ناشناخته' }; }
}

async function sendTo(env, slug, chatOverride, text, keys = null) {
  const bots = await siteBots(env);
  if (!bots.length) return { ok: false, sent: 0, error: 'هیچ رباتی تنظیم نشده' };

  const linked = await pairedChats(env, slug).catch(() => []);
  /* مقصد فقط دو چیز است: گفتگویی که خودِ کاربر وصل کرده، یا گفتگویی
     که ادمین برای همین کارتابل گذاشته.

     تا امروز یک راهِ سوم بود: اگر هیچ‌کدام نبود، خلاصه به گفتگوی
     خودِ ربات‌های سایت می‌رفت — که همان گفتگوی ادمین است. یعنی
     کارِ روزِ هر کاربری که گفتگو وصل نکرده بود، هر صبح در تلگرامِ
     ادمین می‌نشست. نه ادمین خواسته بودش، نه کاربر خبر داشت.

     حالا اگر مقصدی نباشد، چیزی فرستاده نمی‌شود و دلیلش ثبت می‌شود
     تا در پنل دیده شود. */
  const targets = linked.length
    ? linked.map(c => ({ kind: c.kind || 'telegram', chat: String(c.chat) }))
    : chatOverride
      ? [{ kind: 'telegram', chat: chatOverride }]
      : [];
  if (!targets.length)
    return { ok: false, sent: 0, noTarget: true,
             error: 'گفتگویی وصل نشده — کاربر از تنظیماتِ کارتابل وصل کند، یا ادمین در «خلاصهٔ صبحگاهی» شناسه بگذارد' };

  /* دکمهٔ «قطع» فقط زیرِ پیامی می‌آید که به گفتگوی وصل‌شدهٔ خودِ
     کاربر می‌رود. زیرِ گفتگویی که ادمین دستی گذاشته یا زیرِ گفتگوی
     خودِ رباتِ سایت، این دکمه هیچ کاری نمی‌کرد — و دکمه‌ای که کار
     نمی‌کند بدتر از نبودنش است. */
  const withButton = linked.length > 0;
  /* دکمه‌های «انجام شد» و «نمایشِ کامل» فقط وقتی می‌آیند که فهرستشان
     داده شده باشد. پیامِ بی‌فهرست — مثلِ خودِ «نمایشِ کامل» — همان
     دکمهٔ قطع را تنها می‌گیرد، وگرنه زیرِ پیامِ کامل باز هم دکمهٔ
     «نمایشِ کامل» می‌آمد و دوباره همان را می‌فرستاد. */
  const markup = !withButton ? null
    : keys ? digestButtons(slug, keys)
    : offButton(slug);

  let sent = 0, last = '';
  for (const t of targets) {
    const r = await sendOne(env, t.kind, t.chat, text, markup);
    if (r.ok) sent++; else last = r.error;
  }
  return { ok: sent > 0, sent, error: sent ? '' : (last || 'نرفت') };
}

/* ---------- کاری که دکمه‌های زیرِ پیام می‌کنند ----------

   هر دو این‌جا نشسته‌اند و نه در digest-link.js، چون هر دو به خودِ
   کارتابل دست می‌زنند و digest-link فقط دربارهٔ «کدام گفتگو به کدام
   کارتابل وصل است» می‌داند. */

/* «انجام شد» — وظیفه را در خودِ کارتابل تیک می‌زند.

   نکتهٔ امنیتی، و مهم‌ترین خطِ این تابع: پیش از هر چیز سنجیده می‌شود
   که همین گفتگو واقعاً به همین کارتابل وصل است. بی این، هرکس که
   «dgdone:<نامِ کارتابل>:<rid>» را بسازد می‌توانست کارِ کارتابلِ
   دیگری را تیک بزند. همان احتیاطی که digestOff هم دارد.

   rid از خودِ پیام می‌آید، ولی چیزی که با آن می‌شود کرد فقط یک
   کار است: وضعیتِ یک ردیف را «انجام شد» کند. نه حذف، نه ویرایشِ
   متن، نه چیزِ دیگری. */
export async function digestDone(env, slug, rid, kind, chat) {
  const linked = await pairedChats(env, slug).catch(() => []);
  const mine = linked.some(c => String(c.chat) === String(chat) &&
                                (c.kind || 'telegram') === kind);
  if (!mine) return { ok: false, error: 'این گفتگو به این کارتابل وصل نیست.' };

  const panel = await panelBySlug(env, slug).catch(() => null);
  if (!panel) return { ok: false, error: 'کارتابل پیدا نشد.' };

  const d = await loadKartabl(env, panel);
  const st = d.state;
  if (!st || !Array.isArray(st.tasks)) return { ok: false, error: 'چک‌لیستی نیست.' };

  const row = st.tasks.find(t => t && txt(t.rid) === txt(rid));
  if (!row) return { ok: false, error: 'این کار دیگر در چک‌لیست نیست.' };
  if (isDone(row.status))
    return { ok: true, already: true, task: txt(row.task) || 'بی‌عنوان' };

  row.status = 'انجام شد';
  /* baseRev همان چیزی است که همین حالا خوانده شد، پس اگر کاربر
     هم‌زمان در صفحه چیزی ذخیره کرده باشد، این نوشتن رد می‌شود و
     رویش نمی‌نویسد. کارِ نیم‌کارهٔ کاربر از تیکِ یک دکمه مهم‌تر است. */
  const r = await saveKartabl(env, panel, { state: st, baseRev: d.rev });
  if (r && r.loss) return { ok: false, error: 'کارتابل همین حالا جای دیگری ذخیره شد؛ دوباره بزنید.' };
  return { ok: true, task: txt(row.task) || 'بی‌عنوان' };
}

/* «نمایشِ کامل» — همان خلاصه، بی‌خلاصه‌سازی.

   دوباره ساخته می‌شود و از پیامِ قبلی کپی نمی‌شود: بینِ صبح و حالا
   ممکن است کاری تیک خورده باشد، و فهرستی که دیگر درست نیست بدتر از
   نبودنش است. */
export async function digestFull(env, slug, kind, chat, now = Date.now()) {
  const linked = await pairedChats(env, slug).catch(() => []);
  const mine = linked.some(c => String(c.chat) === String(chat) &&
                                (c.kind || 'telegram') === kind);
  if (!mine) return { ok: false, error: 'این گفتگو به این کارتابل وصل نیست.' };

  const panel = await panelBySlug(env, slug).catch(() => null);
  if (!panel) return { ok: false, error: 'کارتابل پیدا نشد.' };

  const today = jalali(now);
  const d = await loadKartabl(env, panel);
  const built = buildDigest(panel, d.state, d.db, today, now, true);
  if (!built.n) return { ok: true, text: 'الان چیزی برای گفتن نیست — همه‌چیز سرِ جایش است.' };
  return { ok: true, text: built.text };
}

export const DIGEST_LOG = 'kartablDigestLog';

/* یک کارتابل، همین حالا. دکمهٔ «ارسالِ آزمایشی» در پنل هم از همین
   می‌آید: چیزی که فقط ساعتِ هفتِ صبح امتحان شود، امتحان نمی‌شود. */
export async function digestFor(env, panel, now = Date.now()) {
  /* همیشه یک شکل برمی‌گردد. اولین نسخه برای هر حالت یک شیءِ متفاوت
     می‌داد و هر کسی که خواندش باید حدس می‌زد کدام کلید هست و کدام
     نیست. */
  const out = { slug: panel.slug, ok: false, n: 0, sent: 0,
                quiet: false, skipped: '', error: '' };
  const today = jalali(now);
  if (!today) { out.error = 'تاریخِ امروز ساخته نشد'; return out; }
  const cfg = (panel.digest && typeof panel.digest === 'object') ? panel.digest : {};
  if (cfg.off) { out.ok = true; out.skipped = 'خاموش'; return out; }
  const d = await loadKartabl(env, panel);
  const built = buildDigest(panel, d.state, d.db, today, now);
  if (!built.n) { out.ok = true; out.quiet = true; return out; }
  const r = await sendTo(env, panel.slug, txt(cfg.chat), built.text,
                         { todo: built.todo, more: built.more });
  out.n = built.n; out.sent = r.sent;
  /* «مقصدی ندارد» شکست نیست — چیزی خراب نشده، فقط کسی وصل نکرده.
     اگر خطا حسابش کنیم، هر روز در پنل قرمز می‌شود و قرمزی که هر روز
     هست، دیگر خوانده نمی‌شود. */
  if (r.noTarget) { out.ok = true; out.skipped = 'گفتگویی وصل نشده'; out.error = ''; }
  else { out.ok = r.ok; out.error = r.error; }
  return out;
}

/* ==================== پیش‌نمایش، بی ارسال ====================

   digestFor می‌سازد و می‌فرستد. برای ادمین این کافی نیست: تا امروز
   تنها راهِ دیدنِ متن این بود که واقعاً به تلگرامِ کاربر برود. یعنی
   هر بار کنترلِ متن، یک پیامِ ناخواسته برای کاربر.

   این‌جا همان متن ساخته می‌شود و همان‌جا می‌ماند. هیچ چیزی به هیچ
   پیام‌رسانی نمی‌رود — نه به کاربر، نه به ادمین.

   full را هم می‌گیرد تا ادمین هر دو حالت را ببیند: آن‌چه صبح می‌رود،
   و آن‌چه کاربر با زدنِ «نمایشِ کامل» می‌بیند. */
export async function digestPreview(env, panel, now = Date.now(), full = false) {
  const out = { slug: panel.slug, ok: false, n: 0, text: '', todo: [],
                more: false, off: false, error: '' };
  const today = jalali(now);
  if (!today) { out.error = 'تاریخِ امروز ساخته نشد'; return out; }
  const cfg = (panel.digest && typeof panel.digest === 'object') ? panel.digest : {};
  /* خاموش‌بودن جلوی پیش‌نمایش را نمی‌گیرد — ادمین باید بتواند ببیند
     اگر روشنش کند چه می‌رود. فقط گفته می‌شود که الان خاموش است. */
  out.off = !!cfg.off;
  const d = await loadKartabl(env, panel);
  const built = buildDigest(panel, d.state, d.db, today, now, !!full);
  out.ok = true;
  out.n = built.n;
  out.text = built.text;
  out.todo = built.todo || [];
  out.more = !!built.more;
  return out;
}

/* کارِ روزانه. خطای یک کارتابل جلوی بقیه را نمی‌گیرد. */
export async function kartablDigest(env, now = Date.now()) {
  const panels = await allPanels(env).catch(() => []);
  const out = [];
  for (const panel of panels) {
    /* کارتابلِ بسته خلاصه نمی‌گیرد — مثلِ پشتیبانش. کسی که مهلتش تمام
       شده یا ادمین بسته‌اش، نباید هر صبح خبرِ کارهایش را بگیرد. */
    if (panel.disabled) {
      out.push({ slug: panel.slug, ok: true, n: 0, sent: 0,
                 quiet: false, skipped: 'بسته', error: '' });
      continue;
    }
    try { out.push(await digestFor(env, panel, now)); }
    catch (e) {
      out.push({ slug: panel.slug, ok: false, n: 0, sent: 0, quiet: false,
                 skipped: '', error: e && e.message ? e.message : 'خطا' });
    }
  }
  /* ثبتِ اجرا، تا «صبحِ ساکت» با «کارِ خراب» اشتباه نشود. فقط آخرین
     اجرا نگه داشته می‌شود؛ تاریخچه‌اش به درد نمی‌خورد. */
  await setSetting(env, DIGEST_LOG, {
    at: now, day: jalali(now),
    rows: out.map(r => ({ slug: r.slug, ok: !!r.ok, n: r.n || 0,
                          quiet: !!r.quiet, skipped: r.skipped || '', error: r.error || '' }))
  }).catch(() => {});
  /* اگر هیچ‌کدام نرفت و دست‌کم یکی چیزی برای گفتن داشت، شکست است:
     نوبتِ امروز پس داده می‌شود تا اجرای بعدی دوباره تلاش کند. */
  const wanted = out.filter(r => r.n);
  if (wanted.length && !wanted.some(r => r.ok))
    return { ok: false, error: wanted[0].error || 'هیچ خلاصه‌ای نرفت' };
  return { ok: true, sent: out.filter(r => r.ok && r.n).length };
}
