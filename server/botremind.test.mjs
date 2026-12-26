/* یادآورِ ستاره‌دار باید سرِ همان ساعت در پیام‌رسان باشد.

   نسخهٔ اول این امکان فقط سوارِ خلاصهٔ صبحگاهی بود: ردیفِ ستاره‌دار
   یک پرچم می‌گرفت و فردا صبح، لای خلاصه، نامش می‌آمد. یعنی یادآورِ
   ساعتِ یازده صبحِ *روزِ بعد* می‌رسید — که دیگر یادآور نیست، گزارش
   است. کاربر هم همین را گفت: «یادآور کار نکرد، به بله ارسال نشد».

   حالا از همان صفِ هر دقیقه‌ای می‌رود که وب‌پوش از آن می‌رود. این
   آزمون یک تلگرام و یک بلهٔ قلابی بالا می‌آورد، یک یادآورِ سررسیده
   در صف می‌گذارد، تیک را می‌زند و می‌بیند درخواست واقعاً به آن‌ها
   رسید یا نه.

   چیزی که این آزمون مراقبش است و آسان از دست می‌رود:
   • یادآورِ بی‌پرچم نباید برود. وگرنه هر ردیفِ ستاره‌دارِ هر کارتابل
     در تلگرام ظاهر می‌شود.
   • دوبار نرود. تیک هر دقیقه می‌زند؛ اگر شرطِ sent درست نباشد، یک
     یادآور شصت بار می‌آید.
   • گفتگوی وصل‌نشده یعنی هیچ‌چیز، نه خطا.
   • ستونِ تازهٔ bot روی جدولِ *موجود* هم باید بیاید — وگرنه در
     کارتابلِ کاربر، که جدولش از قبل هست، هر نوشتن می‌افتد. */
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- پیام‌رسان‌های قلابی ---------- */
const hits = [];
const mk = tag => createServer((req, res) => {
  let b = '';
  req.on('data', c => b += c);
  req.on('end', () => {
    try { hits.push({ who: tag, url: req.url, body: JSON.parse(b) }); }
    catch { hits.push({ who: tag, url: req.url, body: b }); }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, result: {} }));
  });
});
const tg = mk('tg'), bale = mk('bale');
await new Promise(r => tg.listen(0, '127.0.0.1', r));
await new Promise(r => bale.listen(0, '127.0.0.1', r));
globalThis.__TGBASE = 'http://127.0.0.1:' + tg.address().port;
globalThis.__BALEBASE = 'http://127.0.0.1:' + bale.address().port;

/* ---------- دیتابیسِ خودش ---------- */
const dir = mkdtempSync(join(tmpdir(), 'botrem-'));
const sq = new DatabaseSync(join(dir, 't.db'));
/* آماده‌سازی تنبل است، نه همان‌جا: batch() همهٔ جمله‌ها را یک‌جا
   می‌سازد، و «CREATE INDEX ... ON push_subs» پیش از اجرای
   «CREATE TABLE push_subs» آماده می‌شد — sqlite همان لحظه جدول را
   می‌خواهد و می‌افتاد. */
const DB = {
  prepare(sql) {
    return {
      bind(...b) { this._b = b; return this; },
      async run() { return sq.prepare(sql).run(...(this._b || [])); },
      async all() { return { results: sq.prepare(sql).all(...(this._b || [])) }; },
      async first() { return sq.prepare(sql).get(...(this._b || [])) || null; }
    };
  },
  async batch(list) { for (const s of list) await s.run(); }
};
const env = { DB };

sq.exec(`CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)`);

/* جدولِ یادآور را *بی* ستونِ bot می‌سازیم — یعنی دقیقاً همان چیزی
   که روی سرورِ کاربر هست. اگر مهاجرت کار نکند، همین‌جا می‌افتد. */
sq.exec(`CREATE TABLE reminders (
  id TEXT PRIMARY KEY, planner TEXT NOT NULL, at INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL DEFAULT '', sent INTEGER NOT NULL DEFAULT 0,
  shown INTEGER NOT NULL DEFAULT 0)`);

const set = (k, v) => sq.prepare('INSERT OR REPLACE INTO settings(k,v) VALUES(?,?)').run(k, v);
set('sltechSite', JSON.stringify({ tgToken: 'T-TOKEN', baleToken: 'B-TOKEN' }));

const push = await import('../src/push.js');

console.log('===== ستونِ تازه روی جدولِ موجود =====');
await push.ensurePush(env);
const cols = sq.prepare('PRAGMA table_info(reminders)').all().map(c => c.name);
t(cols.includes('bot'), 'ستونِ bot به جدولِ از پیش موجود اضافه شد', cols.join(','));
await push.ensurePush(env);
t(true, 'و بارِ دوم خطا نمی‌دهد — یعنی روی هر بالا آمدنِ سرور امن است');

console.log('\n===== بی گفتگوی وصل‌شده =====');
const put = (id, at, bot, title) => sq.prepare(
  'INSERT OR REPLACE INTO reminders(id,planner,at,title,body,tag,bot,sent,shown) VALUES(?,?,?,?,?,?,?,0,0)'
).run(id, 'siamak', at, title, '', '', bot);

const PAST = Date.now() - 60000;
put('siamak:a', PAST, 1, 'تماس با بانک');
let r = await push.tick(env);
t(hits.length === 0, 'کارتابلی که چیزی وصل نکرده هیچ پیامی نمی‌فرستد', hits.length);
t(r.bots === 0, 'و شمارشش صفر است', r.bots);

console.log('\n===== با بله وصل =====');
set('dchat:siamak', JSON.stringify([{ kind: 'bale', chat: '555' }]));
sq.prepare('UPDATE reminders SET sent=0').run();
hits.length = 0;
r = await push.tick(env);
t(hits.length === 1 && hits[0].who === 'bale', 'به بله رفت', hits.map(h => h.who).join(','));
t(hits[0].url.indexOf('/botB-TOKEN/sendMessage') === 0, 'با توکنِ بله و مسیرِ درست', hits[0].url);
t(String(hits[0].body.chat_id) === '555', 'به همان گفتگو', hits[0].body.chat_id);
t(/تماس با بانک/.test(hits[0].body.text), 'و متنِ خودِ یادآوری را دارد');
t(/⏰/.test(hits[0].body.text), 'با نشانهٔ یادآوری — تا با خلاصهٔ صبح اشتباه نشود');
/* رقمِ فارسی و ساعتِ تهران، نه ساعتِ سرور: این سرور UTC است و
   getHours() سه ساعت و نیم عقب می‌داد. */
t(/ساعت [۰-۹]{2}:[۰-۹]{2}/.test(hits[0].body.text), 'و ساعتش با رقمِ فارسی نوشته شده',
  hits[0].body.text.split('\n')[0]);
{
  const want = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran',
    hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(PAST));
  t(hits[0].body.text.indexOf(want) > 0, 'و ساعتِ تهران است نه ساعتِ سرور', want);
}

console.log('\n===== دوباره نمی‌رود =====');
hits.length = 0;
r = await push.tick(env);
t(hits.length === 0, 'تیکِ دقیقهٔ بعد همان یادآور را دوباره نمی‌فرستد', hits.length);

console.log('\n===== بی‌پرچم نمی‌رود =====');
hits.length = 0;
put('siamak:b', PAST, 0, 'ردیفِ معمولی');
await push.tick(env);
t(hits.length === 0, 'یادآوری که تیکِ پیام‌رسان ندارد نمی‌رود', hits.length);

console.log('\n===== هنوز نرسیده =====');
hits.length = 0;
put('siamak:c', Date.now() + 3600000, 1, 'فردا');
await push.tick(env);
t(hits.length === 0, 'یادآورِ آینده سرِ وقتش می‌ماند', hits.length);

console.log('\n===== هر دو پیام‌رسان =====');
set('dchat:siamak', JSON.stringify([{ kind: 'bale', chat: '555' }, { kind: 'telegram', chat: '777' }]));
hits.length = 0;
put('siamak:d', PAST, 1, 'جلسهٔ ساعت ده');
await push.tick(env);
t(hits.length === 2, 'به هر دو گفتگوی وصل‌شده می‌رود', hits.map(h => h.who).join(','));
t(hits.some(h => h.who === 'tg' && String(h.body.chat_id) === '777'), 'تلگرام هم گرفت');

console.log('\n===== توکنِ نداشته =====');
set('sltechSite', JSON.stringify({ baleToken: 'B-TOKEN' }));
hits.length = 0;
put('siamak:e', PAST, 1, 'بی تلگرام');
await push.tick(env);
t(hits.length === 1 && hits[0].who === 'bale',
  'ربات تلگرام که تنظیم نشده باشد، فقط بله می‌رود و چیزی نمی‌شکند', hits.map(h => h.who).join(','));

tg.close(); bale.close(); sq.close(); rmSync(dir, { recursive: true, force: true });
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
