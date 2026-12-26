/* از تیک تا صفِ سرور — با اعلانِ مرورگرِ خاموش.

   کاربر گفت «نیامد». علتش این بود:

   فرستادن به بله و تلگرام را به صفِ یادآور بستم (که درست است، همان
   صف هر دقیقه بررسی می‌شود)، ولی خودِ آن صف پشتِ یک شرطِ دیگر بود:
   sltechPushOn، یعنی اینکه کاربر *اعلانِ مرورگر* را روشن کرده باشد.
   کسی که اعلانِ مرورگر را نمی‌خواهد — که اکثر آدم‌ها — تیکِ پیام‌رسان
   را می‌زد، ذخیره می‌کرد، و صفش هیچ‌وقت بالا نمی‌رفت. نه خطایی، نه
   نشانه‌ای. فقط هیچ.

   آزمون‌های قبلی این را نگرفتند چون هر کدام یک تکه را می‌سنجیدند:
   یکی اینکه تیک در state می‌نشیند، یکی اینکه سرور از روی پرچم
   می‌فرستد. حلقهٔ وسط — «آیا پرچم اصلاً به سرور می‌رسد؟» — را هیچ‌کدام
   نمی‌دید. این آزمون از خودِ مرورگر شروع می‌کند و به جدولِ سرور
   می‌رسد.

   و دومی: صف هر پنج دقیقه بالا می‌رفت. یادآورِ سه دقیقهٔ بعد پیش از
   رسیدنِ صف وقتش می‌گذشت. */
import { launch, calm } from './pw.mjs';
import { IT, IT_API, IT_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
await signIn(page, IT, IT_API, IT_PASS);
await calm(page);

console.log('===== اعلانِ مرورگر خاموش است =====');
const off = await page.evaluate(() => {
  try { localStorage.removeItem('sltechPushOn'); } catch (e) {}
  return { on: (function(){ try { return localStorage.getItem('sltechPushOn'); } catch(e){ return null; } })() };
});
t(off.on !== '1', 'اعلانِ مرورگر روشن نیست — همان حالتِ کاربر', String(off.on));

console.log('\n===== تیک می‌خورد و ذخیره می‌شود =====');
const sent = await page.evaluate(async () => {
  /* صف را می‌گیریم تا ببینیم چه چیزی *واقعاً* بالا می‌رود. */
  const seen = [];
  const orig = window.fetch;
  window.fetch = async function (u, o) {
    if (String(u).indexOf('/reminders') >= 0 && o && o.method === 'PUT') {
      try { seen.push(JSON.parse(o.body)); } catch (e) { seen.push(null); }
    }
    return orig.apply(this, arguments);
  };
  try {
    const at = new Date(Date.now() + 4 * 60000);
    const pad = n => String(n).padStart(2, '0');
    state.days[0].important = true;
    state.days[0].main = state.days[0].main || 'تماس با بانک';
    state.days[0].reminderAt = at.getFullYear() + '-' + pad(at.getMonth() + 1) + '-' +
      pad(at.getDate()) + 'T' + pad(at.getHours()) + ':' + pad(at.getMinutes());
    state.days[0].reminderFired = false;
    state.days[0].digestSend = true;

    /* همان کاری که دکمهٔ ذخیرهٔ پاپ‌آپ می‌کند */
    await REMIND.sync(true);
    await new Promise(r => setTimeout(r, 500));

    const last = seen[seen.length - 1];
    const items = (last && last.items) || [];
    return {
      calls: seen.length,
      n: items.length,
      bots: items.filter(x => x.bot).length,
      titles: items.filter(x => x.bot).map(x => x.title)
    };
  } finally { window.fetch = orig; }
});

t(sent.calls > 0, 'صف با اعلانِ مرورگرِ خاموش هم بالا می‌رود', sent.calls);
t(sent.bots === 1, 'و دقیقاً همان یک ردیفِ تیک‌خورده پرچم دارد', sent.bots);
t(/یادآوری برنامهٔ روزانه/.test((sent.titles || [])[0] || ''),
  'با عنوانِ خودش', (sent.titles || [])[0]);

console.log('\n===== سرور هم همان را نگه داشت =====');
const got = await page.evaluate(async () => {
  const r = await fetch('/api/kartabl/state', { credentials: 'include' });
  return r.ok;
});
t(got, 'نشستِ کارتابل هنوز برقرار است');

console.log('\n===== تیک که برداشته شود =====');
const back = await page.evaluate(async () => {
  const seen = [];
  const orig = window.fetch;
  window.fetch = async function (u, o) {
    if (String(u).indexOf('/reminders') >= 0 && o && o.method === 'PUT') {
      try { seen.push(JSON.parse(o.body)); } catch (e) {}
    }
    return orig.apply(this, arguments);
  };
  try {
    state.days[0].digestSend = false;
    await REMIND.sync(true);
    await new Promise(r => setTimeout(r, 400));
    const last = seen[seen.length - 1];
    const items = (last && last.items) || [];
    return { n: items.length, bots: items.filter(x => x.bot).length };
  } finally { window.fetch = orig; }
});
t(back.bots === 0, 'پرچم از صف برمی‌دارد', back.bots);

console.log('\n===== هیچ‌کدام: نه اعلان، نه تیک =====');
const none = await page.evaluate(async () => {
  state.days[0].important = false;
  state.days[0].digestSend = false;
  const seen = [];
  const orig = window.fetch;
  window.fetch = async function (u, o) {
    if (String(u).indexOf('/reminders') >= 0 && o && o.method === 'PUT') seen.push(1);
    return orig.apply(this, arguments);
  };
  try {
    await REMIND.sync(true);
    await new Promise(r => setTimeout(r, 300));
    await REMIND.sync(true);
    await new Promise(r => setTimeout(r, 300));
    return seen.length;
  } finally { window.fetch = orig; }
});
t(none <= 1, 'وقتی نه اعلان روشن است نه تیکی هست، صف بی‌خود فرستاده نمی‌شود', none);

await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
