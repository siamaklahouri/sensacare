/* ==================== ربات‌ها کجا گیر کرده‌اند ====================

   وقتی پیامی نمی‌رسد، چند چیز می‌تواند علتش باشد و از بیرون همه شبیه
   هم‌اند: سکوت.

     ۱. توکن نیست. botCall در این حالت {skipped:true} برمی‌گرداند و
        هیچ خطایی جایی ثبت نمی‌شود.
     ۲. توکن هست ولی راهِ خروج بسته است. api.telegram.org از ایران
        بسته است، پس بی TG_BASE هر فراخوانی در سکوت شکست می‌خورد.
     ۳. توکن و راه هر دو هست، ولی وب‌هوک جای دیگری اشاره می‌کند —
        مثلاً به ورکرِ قدیمی. پیامِ کاربر اصلاً به این سرور نمی‌رسد.

   دو سایت توکن‌هایشان را دو جور نگه می‌دارند و این تفاوت بارها گمراه
   کرده: فروشگاه از متغیرِ محیطی یا کلیدهای سادهٔ tgToken/baleToken
   می‌خواند، ولی اس‌ال‌تک هر دو را داخلِ یک تنظیمِ JSON به نامِ
   sltechSite دارد. پس این‌جا هر دو شکل خوانده می‌شود، وگرنه یکی‌شان
   بی‌دلیل «توکن ندارد» گزارش می‌شد.

     SLTECH_ENV=/etc/sensa/env  node server/botcheck.js
     SLTECH_ENV=/etc/sltech/env node server/botcheck.js

   با «--offline» به شبکه دست نمی‌زند و فقط می‌گوید توکن از کجا
   می‌آید و از کدام راه قرار است برود — وقتی راهِ خروج بسته است و
   نمی‌خواهی پایِ هر فراخوانی منتظر بمانی.

   هیچ توکنی چاپ نمی‌شود؛ فقط شناسهٔ پیش از «:» و طولش، تا بشود دو
   سرویس را مقایسه کرد بی‌آنکه رمزی در جایی بیفتد.                   */

import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';

function loadEnvFile(file) {
  const out = {};
  if (!file || !existsSync(file)) return out;
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
      v = v.slice(1, -1);
    out[line.slice(0, i).trim()] = v;
  }
  return out;
}

const OFFLINE = process.argv.includes('--offline');
const ENVF = process.env.SLTECH_ENV || '/etc/sltech/env';
const cfg  = { ...loadEnvFile(ENVF), ...process.env };
const DBF  = cfg.DB_FILE || '/var/lib/sltech/sltech.db';

const ok   = m => console.log('   ok   ' + m);
const bad  = m => console.log('   BAD  ' + m);
const note = m => console.log('        ' + m);
const say  = m => console.log('\n== ' + m);

/* توکن را نشان نمی‌دهیم، فقط شناسه‌اش: توکنِ تلگرام با «<id>:» شروع
   می‌شود و همان بخش رازی نیست — برای تشخیصِ اینکه دو سرویس یک ربات
   را صدا می‌زنند یا نه کافی است. */
const fingerprint = t => {
  const s = String(t || '');
  if (!s) return '-';
  const id = s.includes(':') ? s.split(':')[0] : '?';
  return `${id}:…  (${s.length} نویسه)`;
};

/* این‌جا یک بار لغزیدم و باید جلویش گرفته شود: توکن را با احتیاط
   نشان می‌دادم ولی دو راز دیگر را کامل چاپ می‌کردم.
     • آدرسِ وب‌هوک، که رمزش را در «s=» دارد — همان رمزی که نبودنش
       یعنی هر کسی می‌تواند پیامِ جعلی به سایت بفرستد.
     • TG_BASE، که مسیرِ مخفیِ رله در خودش دارد.
   خروجیِ این ابزار همان‌جایی می‌رود که آدم کپی‌اش می‌کند و برای
   دیگری می‌فرستد، پس باید خودش تمیز باشد. */
const hideS = u => String(u || '').replace(/([?&]s=)[^&]*/gi, '$1…');
const hidePath = u => {
  try { const x = new URL(u); return x.origin + (x.pathname === '/' ? '' : '/…'); }
  catch { return String(u || ''); }
};

let db = null;
try { db = new DatabaseSync(DBF, { readOnly: true }); }
catch (e) { bad(`دیتابیس باز نشد: ${DBF} — ${e.message}`); process.exit(1); }

const raw = k => {
  try { return db.prepare('SELECT v FROM settings WHERE k = ?').get(k)?.v ?? ''; }
  catch { return ''; }
};
/* مقدارها گاهی JSON‌اند و گاهی رشتهٔ ساده؛ هر دو را می‌پذیریم. */
const str = k => { const v = raw(k); try { const p = JSON.parse(v); return typeof p === 'string' ? p : v; } catch { return v; } };
const obj = k => { try { const p = JSON.parse(raw(k)); return p && typeof p === 'object' ? p : {}; } catch { return {}; } };

console.log(`تنظیمات: ${ENVF}`);
console.log(`دیتابیس: ${DBF}`);

const site = obj('sltechSite');

/* هر ربات: از کجا توکن بگیر، با کدام پایه بیرون برو. */
/* رمزی که خودِ سرور هنگامِ تحویل چک می‌کند. دو مسیر دو رمزِ جدا
   دارند: فروشگاه botSecret (یا BOT_SECRET) و اس‌ال‌تک slBotSecret. */
const shopSecret = str('botSecret') || cfg.BOT_SECRET || '';
const slSecret   = str('slBotSecret') || '';

const BOTS = [
  { fa: 'فروشگاه · تلگرام', kind: 'telegram', secret: shopSecret, sfrom: 'botSecret',
    token: cfg.TELEGRAM_BOT_TOKEN || str('tgToken'),
    from:  cfg.TELEGRAM_BOT_TOKEN ? 'TELEGRAM_BOT_TOKEN' : 'settings.tgToken' },
  { fa: 'فروشگاه · بله', kind: 'bale', secret: shopSecret, sfrom: 'botSecret',
    token: cfg.BALE_BOT_TOKEN || str('baleToken'),
    from:  cfg.BALE_BOT_TOKEN ? 'BALE_BOT_TOKEN' : 'settings.baleToken' },
  { fa: 'اس‌ال‌تک · تلگرام', kind: 'telegram', secret: slSecret, sfrom: 'slBotSecret',
    token: site.tgToken || '',   from: 'settings.sltechSite.tgToken' },
  { fa: 'اس‌ال‌تک · بله', kind: 'bale', secret: slSecret, sfrom: 'slBotSecret',
    token: site.baleToken || '', from: 'settings.sltechSite.baleToken' },
];

const BASE = {
  telegram: { key: 'TG_BASE',   direct: 'https://api.telegram.org', blocked: true },
  bale:     { key: 'BALE_BASE', direct: 'https://tapi.bale.ai',     blocked: false },
};

let problems = 0, found = 0;

for (const b of BOTS) {
  if (!b.token) { console.log(`\n== ${b.fa}\n        توکنی ندارد (${b.from}) — رد می‌شود`); continue; }
  found++;
  say(b.fa);
  ok(`توکن از ${b.from} — ${fingerprint(b.token)}`);

  const bs = BASE[b.kind];
  const base = cfg[bs.key] || bs.direct;
  if (base === bs.direct && bs.blocked) {
    problems++;
    bad(`${bs.key} تنظیم نشده، پس مستقیم به ${bs.direct} می‌رود.`);
    note('و آن از ایران بسته است — خروجی در سکوت شکست می‌خورد.');
  } else {
    ok(`راهِ خروج: ${hidePath(base)}`);
  }

  if (OFFLINE) continue;

  const api = `${base.replace(/\/+$/, '')}/bot${b.token}`;
  try {
    const r = await fetch(`${api}/getMe`, { signal: AbortSignal.timeout(15000) });
    const j = await r.json().catch(() => null);
    if (j && j.ok) ok(`ربات جواب داد: @${j.result.username}`);
    else { problems++; bad(`getMe: ${JSON.stringify(j || {}).slice(0, 200)}`); }
  } catch (e) { problems++; bad(`getMe نرسید: ${e.message}`); }

  /* ---------- و حالا با بدنه ----------

     این بخش از یک شکستِ واقعی درآمد: پشتیبان به تلگرام نمی‌رسید،
     و همین ابزار «هیچ ایرادی پیدا نشد» چاپ می‌کرد. چون getMe یک
     درخواستِ بی‌بدنه است و هیچ‌چیز دربارهٔ فرستادنِ بدنه نمی‌گوید.

     دو سنجهٔ تازه، هر دو روی خودِ getMe تا به کسی پیامی نرود:

       • یک POST با بدنهٔ کوچکِ JSON — مثلِ sendMessage
       • یک POST با بدنهٔ multipartِ شصت‌وچهار کیلوبایتی — مثلِ
         sendDocument، بی‌آنکه فایلی جایی فرستاده شود

     اگر اولی برود و دومی نه، مسئله حجمِ آپلود است. اگر هیچ‌کدام
     نرود در حالی که getMe رفته، مسئله خودِ بدنه است. و اگر هر دو
     بروند، ایراد جای دیگری است. */
  for (const probe of [
    { label: 'POST با بدنهٔ کوچک',
      body: JSON.stringify({}), headers: { 'Content-Type': 'application/json' } },
    { label: 'POST با بدنهٔ ۶۴ کیلوبایتی', big: true }
  ]) {
    let body = probe.body, headers = probe.headers;
    if (probe.big) {
      const bnd = '----sltechprobe' + Date.now().toString(36);
      const filler = new Uint8Array(64 * 1024);
      for (let i = 0; i < filler.length; i += 65536)
        crypto.getRandomValues(filler.subarray(i, Math.min(i + 65536, filler.length)));
      const pre = Buffer.from('--' + bnd + '\r\n' +
        'Content-Disposition: form-data; name="probe"; filename="probe.bin"\r\n' +
        'Content-Type: application/octet-stream\r\n\r\n', 'utf8');
      const post = Buffer.from('\r\n--' + bnd + '--\r\n', 'utf8');
      body = Buffer.concat([pre, Buffer.from(filler), post]);
      headers = { 'Content-Type': 'multipart/form-data; boundary=' + bnd,
                  'Content-Length': String(body.length) };
    }
    const t0 = Date.now();
    try {
      /* getMe هر چیزِ اضافه‌ای را نادیده می‌گیرد؛ ما فقط می‌خواهیم
         بدانیم بدنه به آن‌طرف می‌رسد یا نه. */
      const r = await fetch(`${api}/getMe`,
        { method: 'POST', body, headers, signal: AbortSignal.timeout(60000) });
      const j = await r.json().catch(() => null);
      const secs = Math.round((Date.now() - t0) / 100) / 10;
      if (j && j.ok) ok(`${probe.label}: رسید (${secs}s)`);
      else { problems++; bad(`${probe.label}: ${JSON.stringify(j || {}).slice(0, 120)} (${secs}s)`); }
    } catch (e) {
      problems++;
      const secs = Math.round((Date.now() - t0) / 100) / 10;
      bad(`${probe.label}: ${e.message}` +
          (e.cause && e.cause.code ? ` ← ${e.cause.code}` : '') + ` (${secs}s)`);
    }
  }

  try {
    const r = await fetch(`${api}/getWebhookInfo`, { signal: AbortSignal.timeout(15000) });
    const j = await r.json().catch(() => null);
    const w = j && j.ok ? j.result : null;
    if (!w) { problems++; bad('getWebhookInfo جواب نداد'); }
    else if (!w.url) {
      problems++;
      bad('وب‌هوک تنظیم نشده — پیامِ کاربرها به این سرور نمی‌رسد.');
      note('در پنل، «وصل کردن ربات‌ها به سایت» را بزن.');
    } else {
      ok(`وب‌هوک: ${hideS(w.url)}`);

      /* «وب‌هوک ثبت است» کافی نیست. کدِ تحویل این شکل است:
             if (secret && s !== secret) return 403
         یعنی اگر رمزِ سمتِ سرور خالی باشد، شرط اصلاً اجرا نمی‌شود و
         مسیر برای همه باز است — و از بیرون هیچ فرقی با حالتِ سالم
         ندارد. یک بار همین‌جا «هیچ ایرادی نیست» گفتم در حالی که مسیر
         باز بود. پس رمزِ دو سر با هم سنجیده می‌شود. */
      let sent = '';
      try { sent = new URL(w.url).searchParams.get('s') || ''; } catch (e) {}
      if (!b.secret) {
        problems++;
        bad(`${b.sfrom} خالی است — این مسیر هیچ محافظی ندارد.`);
        note('هر کسی آدرس را بداند می‌تواند پیامِ جعلی به سایت بفرستد.');
      } else if (sent !== b.secret) {
        problems++;
        bad('رمزِ داخلِ وب‌هوک با رمزِ سرور یکی نیست — تحویل‌ها ۴۰۳ می‌گیرند.');
        note('وب‌هوک را دوباره ثبت کن تا با رمزِ تازه بنشیند.');
      } else {
        ok('و رمزش با رمزِ سرور می‌خواند');
      }
      if (w.pending_update_count) note(`${w.pending_update_count} پیامِ معطل`);
      if (w.last_error_message) {
        problems++;
        bad(`آخرین خطا: ${w.last_error_message}`);
        if (w.last_error_date)
          note(`در ${new Date(w.last_error_date * 1000).toISOString()}`);
      }
    }
  } catch (e) { problems++; bad(`getWebhookInfo نرسید: ${e.message}`); }
}

say('گفتگوهای ثبت‌شده');
try {
  const rows = db.prepare('SELECT platform, COUNT(*) n FROM bot_chats GROUP BY platform').all();
  if (!rows.length) note('هیچ — کسی هنوز با ربات‌ها حرف نزده');
  for (const r of rows) console.log(`        ${r.platform}: ${r.n}`);
} catch (e) { note('جدولِ bot_chats خوانده نشد: ' + e.message); }

db.close();
console.log();
if (!found) {
  console.log('هیچ رباتی توکن ندارد. این سرویس نمی‌تواند پیامی بفرستد.');
  process.exit(1);
}
console.log(problems ? `${problems} ایراد پیدا شد.` : 'هیچ ایرادی پیدا نشد.');
process.exit(problems ? 1 : 0);
