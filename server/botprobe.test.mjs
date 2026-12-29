/* ==================== سنجه‌های بدنه‌دارِ botcheck ====================

   این آزمون از یک شکستِ واقعی درآمد، و شکست مالِ خودِ ابزارِ تشخیص بود.

   پشتیبان به تلگرام نمی‌رسید. botcheck را گرفتیم و چاپ کرد «هیچ
   ایرادی پیدا نشد» — توکن سالم، راهِ خروج سالم، ربات جواب داد،
   وب‌هوک درست. و پشتیبان همچنان نمی‌رفت.

   چون همهٔ آن سنجه‌ها درخواستِ بی‌بدنه بودند (getMe، getWebhookInfo)
   و چیزی که می‌شکست فرستادنِ بدنه بود. ابزاری که فقط جایی را می‌گردد
   که روشن است، همیشه می‌گوید همه‌چیز خوب است.

   حالا botcheck دو درخواستِ بدنه‌دار هم می‌فرستد. این آزمون می‌سنجد
   که واقعاً می‌فرستد، و که اگر بدنه‌دارها شکست بخورند ابزار ساکت
   نمی‌ماند — چون همان سکوت بود که دو روز گرفت.

   تلگرامِ ساختگی روی یک پورتِ محلی بالا می‌آید، پس هیچ درخواستی به
   بیرون نمی‌رود و هیچ توکنی هم لازم نیست. */
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---------- تلگرامِ ساختگی ----------
   mode می‌گوید چطور رفتار کند، تا هر سه حالتِ واقعی ساخته شود. */
let mode = 'all-ok';
const seen = [];
const srv = createServer((req, res) => {
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    const len = Buffer.concat(chunks).length;
    const ctype = req.headers['content-type'] || '';
    seen.push({ method: req.method, url: req.url, len,
                multipart: /multipart/.test(ctype) });
    /* بی‌بدنه همیشه جواب می‌دهد — مثلِ آنچه روی سرورِ واقعی دیدیم */
    const hasBody = req.method === 'POST' && len > 0;
    if (hasBody && (mode === 'no-body' || (mode === 'no-big' && len > 10000))) {
      req.socket.destroy();            /* همان ECONNRESET */
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(/getWebhookInfo/.test(req.url)
      ? { ok: true, result: { url: 'http://127.0.0.1/api/sl/bot/telegram?s=zzz' } }
      : { ok: true, result: { username: 'fake_bot' } }));
  });
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const PORT = srv.address().port;

/* ---------- یک env و یک دیتابیسِ کوچک ---------- */
const dir = mkdtempSync(join(tmpdir(), 'botprobe-'));
const dbf = join(dir, 'x.db');
{
  const db = new DatabaseSync(dbf);
  db.exec('CREATE TABLE settings (k TEXT PRIMARY KEY, v TEXT)');
  db.exec('CREATE TABLE IF NOT EXISTS bot_chats (id INTEGER PRIMARY KEY)');
  const put = (k, v) => db.prepare('INSERT INTO settings (k,v) VALUES (?,?)').run(k, JSON.stringify(v));
  put('sltechSite', { tgToken: '111111:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
                      tgChat: '42', baleToken: '', baleChat: '' });
  db.close();
}
const envf = join(dir, 'env');
writeFileSync(envf,
  'DB_FILE=' + dbf + '\n' +
  'TG_BASE=http://127.0.0.1:' + PORT + '\n' +
  'BOT_SECRET=zzz\n');

const run = () => new Promise(res => {
  const ps = spawn(process.execPath, [new URL('./botcheck.js', import.meta.url).pathname],
    { env: Object.assign({}, process.env, { SLTECH_ENV: envf, DB_FILE: dbf }) });
  let out = '';
  ps.stdout.on('data', d => out += d);
  ps.stderr.on('data', d => out += d);
  ps.on('close', code => res({ out, code }));
});

/* ---------- ۱) همه‌چیز سالم ---------- */
console.log('— همه‌چیز سالم —');
{
  mode = 'all-ok'; seen.length = 0;
  const { out } = await run();
  t(/POST با بدنهٔ کوچک: رسید/.test(out), 'بدنهٔ کوچک سنجیده و رسید');
  t(/POST با بدنهٔ ۶۴ کیلوبایتی: رسید/.test(out), 'بدنهٔ بزرگ هم');
  const big = seen.find(x => x.multipart);
  t(!!big && big.len > 60000, 'و واقعاً ۶۴ کیلوبایت فرستاده شد',
    big ? Math.round(big.len / 1024) + ' کیلوبایت' : 'چیزی نرسید');
  t(seen.some(x => x.method === 'GET'), 'سنجه‌های بی‌بدنه هم سرِ جایشان‌اند');
}

/* ---------- ۲) همان چیزی که واقعاً دیدیم ----------
   بی‌بدنه می‌رود، بدنه‌دار نه. ابزارِ قبلی این را «سالم» می‌خواند. */
console.log('— بی‌بدنه می‌رود، بدنه‌دار نه —');
{
  mode = 'no-body'; seen.length = 0;
  const { out, code } = await run();
  t(/ربات جواب داد/.test(out), 'getMe مثلِ قبل جواب می‌دهد — ظاهر سالم است');
  t(/POST با بدنهٔ کوچک: .*(fetch failed|ECONNRESET|socket)/.test(out),
    'ولی بدنهٔ کوچک می‌افتد و گفته می‌شود',
    (out.match(/POST با بدنهٔ کوچک: .*/) || [''])[0].slice(0, 90));
  t(!/هیچ ایرادی پیدا نشد/.test(out), 'و دیگر «هیچ ایرادی پیدا نشد» چاپ نمی‌شود');
  t(code !== 0, 'و با کدِ خطا تمام می‌شود، پس go.sh هم می‌فهمد', String(code));
}

/* ---------- ۳) آستانهٔ حجم ---------- */
console.log('— کوچک می‌رود، بزرگ نه —');
{
  mode = 'no-big'; seen.length = 0;
  const { out, code } = await run();
  t(/POST با بدنهٔ کوچک: رسید/.test(out), 'بدنهٔ کوچک می‌رود');
  t(/POST با بدنهٔ ۶۴ کیلوبایتی: .*(fetch failed|ECONNRESET|socket)/.test(out),
    'ولی ۶۴ کیلوبایت نه — یعنی آستانهٔ حجم',
    (out.match(/POST با بدنهٔ ۶۴.*/) || [''])[0].slice(0, 90));
  t(code !== 0, 'و این هم ایراد حساب می‌شود', String(code));
}

/* ---------- و چیزی به کسی فرستاده نمی‌شود ---------- */
{
  t(seen.every(x => !/sendMessage|sendDocument/.test(x.url)),
    'هیچ‌کدام از سنجه‌ها پیامی به گفتگویی نمی‌فرستند',
    [...new Set(seen.map(x => (x.url.split('/').pop() || '').split('?')[0]))].join('، '));
}

srv.close();
rmSync(dir, { recursive: true, force: true });
console.log(bad ? '\n' + ok + ' ok، ' + bad + ' bad' : '\nهمه خوب  —  ' + ok + ' ok, 0 bad');
process.exit(bad ? 1 : 0);
