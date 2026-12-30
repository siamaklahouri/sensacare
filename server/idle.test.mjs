/* ==================== کارتابلی که دست نخورده مانده ====================

   پنلِ ادمین «آخرین استفاده» را نشان می‌داد، ولی فقط تا هفت روز به
   زبانِ آدم: بعد از آن به تاریخِ مطلق برمی‌گشت. یعنی کارتابلی که هجده
   روز باز نشده بود، «۱۴۰۵/۰۹/۱۲» نشان می‌داد و آدم باید خودش حساب
   می‌کرد چند روز گذشته. کسی حساب نمی‌کند، و راکدبودن ناپیدا می‌ماند —
   نه خودِ کاربر می‌فهمید نه ادمین.

   این آزمون دو تابعِ کوچکِ همان صفحه را مستقیم اجرا می‌کند:
   seenText که متن را می‌سازد و idleMark که نشان و توضیحش را. */
import { readFileSync } from 'node:fs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const src = readFileSync(new URL('../public/_t/admin.tpl', import.meta.url), 'utf8');

const grab = name => {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return '';
  /* تا آکولادِ بسته‌ای که در ستونِ اول است — همان قراردادِ این قالب. */
  const j = src.indexOf('\n}', i);
  return j < 0 ? '' : src.slice(i, j + 2);
};

const sSeen = grab('seenText'), sMark = grab('idleMark'), sIdle = grab('idleDays');
t(!!sSeen, 'تابعِ seenText در قالب هست');
t(!!sMark, 'تابعِ idleMark هم');
t(!!sIdle, 'و idleDays');

/* ثابت‌های آستانه از خودِ قالب خوانده می‌شوند، نه از این‌جا کپی:
   اگر روزی عوض شوند، آزمون باید با آن‌ها برود نه در مقابلشان. */
const num = n => {
  const m = src.match(new RegExp('const ' + n + '\\s*=\\s*(\\d+)'));
  return m ? +m[1] : 0;
};
const WARN = num('IDLE_WARN'), BAD = num('IDLE_BAD');
t(WARN > 0 && BAD > WARN, 'آستانه‌ها از قالب خوانده شدند',
  'هشدار ' + WARN + '، بد ' + BAD);

const faDigits = v => String(v).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);
const mk = () => new Function('fa', 'faDateTime', 'IDLE_WARN', 'IDLE_BAD',
  sIdle + ';' + sSeen + ';' + sMark + '; return { seenText, idleMark, idleDays };'
)(faDigits, ms => 'تاریخِ ' + ms, WARN, BAD);

const F = mk();
const ago = d => Date.now() - d * 86400000;

/* ---------- متن ---------- */
console.log('— متنِ آخرین استفاده —');
t(F.seenText(0) === '—', 'بی‌سابقه خط تیره است', F.seenText(0));
t(F.seenText(Date.now() - 30000) === 'همین حالا', 'همین حالا', F.seenText(Date.now() - 30000));
t(/دقیقه پیش/.test(F.seenText(Date.now() - 900000)), 'دقیقه',
  F.seenText(Date.now() - 900000));
t(/ساعت پیش/.test(F.seenText(Date.now() - 5 * 3600000)), 'ساعت',
  F.seenText(Date.now() - 5 * 3600000));
t(F.seenText(ago(3)) === '۳ روز پیش', 'سه روز', F.seenText(ago(3)));

/* همان سنجه‌ای که این فایل برایش نوشته شد: پیش از این، هجده روز
   تاریخِ مطلق می‌داد. */
t(F.seenText(ago(18)) === '۱۸ روز پیش',
  'هجده روز هم «روز پیش» می‌ماند، نه تاریخِ مطلق', F.seenText(ago(18)));
t(F.seenText(ago(200)) === '۲۰۰ روز پیش', 'و دویست روز هم', F.seenText(ago(200)));
t(/تاریخِ/.test(F.seenText(ago(400))),
  'ولی بیش از یک سال تاریخِ مطلق می‌شود — آن‌جا دیگر عدد چیزی نمی‌گوید',
  F.seenText(ago(400)));

/* ---------- نشان ---------- */
console.log('— نشانِ راکدبودن —');
t(F.idleMark(0).cls === 'f-dim', 'هیچ‌وقت باز نشده: کم‌رنگ', F.idleMark(0).cls);
t(/هیچ‌وقت/.test(F.idleMark(0).note), 'و توضیحش روشن است', F.idleMark(0).note);
t(F.idleMark(ago(2)).cls === '', 'دو روز: نشانی ندارد', '«' + F.idleMark(ago(2)).cls + '»');
t(F.idleMark(ago(2)).note === '', 'و توضیحی هم نه');
t(F.idleMark(ago(WARN - 1)).cls === '',
  'یک روز پیش از آستانه هنوز عادی است', F.idleMark(ago(WARN - 1)).cls);
t(F.idleMark(ago(WARN + 1)).cls === 'f-warn',
  'یک روز بعدش هشدار می‌گیرد', F.idleMark(ago(WARN + 1)).cls);
t(/روز است باز نشده/.test(F.idleMark(ago(WARN + 1)).note),
  'و می‌گوید چند روز', F.idleMark(ago(WARN + 1)).note);
t(F.idleMark(ago(BAD + 1)).cls === 'f-bad',
  'و خیلی دیرتر، نشانِ پررنگ‌تر', F.idleMark(ago(BAD + 1)).cls);
t(F.idleMark(ago(BAD - 1)).cls === 'f-warn',
  'یک روز پیش از آن هنوز همان هشدار است', F.idleMark(ago(BAD - 1)).cls);

/* ---------- کلاس‌ها واقعاً در CSS هستند ----------
   نشانی که رنگ ندارد، نشان نیست. */
console.log('— کلاس‌ها در CSS —');
for (const c of ['f-dim', 'f-warn', 'f-bad'])
  t(new RegExp('\\.f\\.' + c + '\\b').test(src), 'کلاسِ ' + c + ' در CSS تعریف شده');

/* و خودِ ردیف از idleMark استفاده می‌کند، نه از شرطِ قدیمی. */
t(/idleMark\(p\.lastSeen\)/.test(src), 'ردیفِ «آخرین استفاده» از idleMark می‌گیرد');
t(!/p\.lastSeen \? '' : 'f-dim'/.test(src), 'و شرطِ قدیمی برنگشته');

console.log(bad ? '\n' + ok + ' ok، ' + bad + ' bad' : '\nهمه خوب  —  ' + ok + ' ok, 0 bad');
process.exit(bad ? 1 : 0);
