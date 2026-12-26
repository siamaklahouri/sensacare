/* «رمزی که فقط می‌بیند» — دسترسیِ فقط‌خواندنی.

   تا امروز یک کارتابل یک رمز داشت: یا همه‌چیز یا هیچ. برای نشان دادنِ
   جدولی به یک همکار باید رمزِ خودت را می‌دادی، یعنی اجازهٔ پاک کردنِ
   همه‌چیز.

   این آزمون سه چیز را می‌سنجد که هر سه جداگانه می‌توانند خراب شوند:

   ۱) خواندن باز است و نوشتن بسته — و بسته‌بودنش روی *سرور* است، نه
      در مرورگر. قاعده برعکسِ معمول است: هرچه GET نیست بسته است مگر
      چند مسیرِ نام‌برده. فهرستِ «چه چیزی ممنوع است» با هر مسیرِ
      تازه‌ای یک سوراخِ تازه پیدا می‌کرد.

   ۲) خواننده صاحبِ کارتابل را بیرون نمی‌اندازد. کارتابل عمداً یک
      نشستِ زنده بیشتر ندارد؛ اگر خواننده هم همان صف را می‌گرفت، این
      امکان خودش کارتابل را غیرقابل‌استفاده می‌کرد.

   ۳) برداشتنِ رمزِ خواندن فقط نشستِ خواننده‌ها را می‌بندد، نه نشستِ
      خودِ صاحبِ کارتابل را.

   سرورِ محلی را مثل server/vshare.setup.md بالا بیاورید. */
const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const AUSER = process.env.VS_ADMIN || 'admin';
const APASS = process.env.VS_ADMIN_PASS || 'adminadminadmin';
const P = { slug: 'sina', api: '/api/sina', pass: 'sinasinasina' };
const RO = 'faghat-bebin-1234';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };
const mk = () => { let ck = ''; return async (path, opt) => {
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers, ck ? { cookie: ck } : {});
  const r = await fetch(BASE + path, o);
  for (const c of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) {
    const kv = c.split(';')[0], k = kv.split('=')[0];
    ck = ck.split('; ').filter(x => x && x.split('=')[0] !== k).concat([kv]).join('; ');
  }
  let j = {}; try { j = await r.json(); } catch (e) { }
  j.__status = r.status;
  return j;
}; };

const A = '/api/admin.planer';
const adm = mk();
await adm(A + '/signin', { method: 'POST', body: JSON.stringify({ user: AUSER, password: APASS }) });
/* رمزِ اصلی را سرِ جایش می‌گذاریم: آزمون‌های دیگر هم با همین واردند. */
await adm(A + '/planners/' + P.slug + '/password',
  { method: 'POST', body: JSON.stringify({ password: P.pass }) });

console.log('\n— گذاشتنِ رمزِ خواندن —');
let r = await adm(A + '/planners/' + P.slug + '/ropassword',
  { method: 'POST', body: JSON.stringify({ password: RO }) });
t(r.ok === true, 'ادمین رمزِ خواندن می‌گذارد', r.error || '');

r = await adm(A + '/planners/' + P.slug + '/ropassword',
  { method: 'POST', body: JSON.stringify({ password: P.pass }) });
t(r.__status === 400 && /اصلی/.test(r.error || ''),
  'ولی نمی‌شود همان رمزِ اصلی باشد', r.error || r.__status);

r = await adm(A + '/planners/' + P.slug + '/ropassword',
  { method: 'POST', body: JSON.stringify({ password: 'kutah' }) });
t(r.__status === 400, 'و رمزِ کوتاه رد می‌شود', r.error || r.__status);

r = await adm(A + '/planners');
const me = (r.items || []).find(x => x.slug === P.slug);
t(me && me.hasReadOnly === true, 'و پنل نشان می‌دهد که گذاشته شده');

console.log('\n— ورودِ خواننده —');
const guest = mk();
r = await guest(P.api + '/login', { method: 'POST', body: JSON.stringify({ password: RO }) });
t(r.ok === true && r.ro === true, 'با رمزِ خواندن وارد می‌شود و خودش می‌گوید فقط‌خواندنی است',
  JSON.stringify({ ok: r.ok, ro: r.ro }));
t(Number(r.lastLogin || 0) === 0,
  'و «آخرین ورود» را نمی‌بیند — آن عدد برای صاحبِ کارتابل است');

r = await guest(P.api + '/me');
t(r.in === true && r.ro === true, '/me هم همان را می‌گوید');
t(!r.badPass, 'و تلاش‌های ناموفقِ رمزِ صاحبِ کارتابل را نشانش نمی‌دهد');

console.log('\n— می‌بیند —');
r = await guest(P.api + '/state');
t(r.__status === 200 && r.state !== undefined, 'دادهٔ کارتابل را می‌خواند');
r = await guest(P.api + '/state/history');
t(r.__status === 200, 'نسخه‌های پیشین را هم می‌بیند');
r = await guest(P.api + '/files?ref=x');
t(r.__status === 200, 'فهرستِ پیوست‌ها را هم');

console.log('\n— ولی نمی‌نویسد —');
const blocked = [
  ['PUT', '/state', { state: { x: 1 }, db: {}, rev: 0 }],
  ['POST', '/state/restore', { id: 1 }],
  ['POST', '/password', { old: RO, pass: 'chizi-digar-123' }],
  ['POST', '/digest/link', { kind: 'telegram' }],
  ['DELETE', '/digest/link?chat=1', null],
  ['POST', '/files', {}],
  ['POST', '/reminders', {}],
  ['POST', '/backup/now', {}],
  ['POST', '/escrow', {}],
];
for (const [m, path, body] of blocked) {
  const q = await guest(P.api + path,
    Object.assign({ method: m }, body ? { body: JSON.stringify(body) } : {}));
  t(q.__status === 403 && /فقط‌خواندنی/.test(q.error || ''), m + ' ' + path + ' بسته است',
    q.__status + ' ' + (q.error || ''));
}

/* دادهٔ کارتابل واقعاً دست‌نخورده مانده: جوابِ ۴۰۳ به‌تنهایی کافی
   نیست، چون ممکن بود پیش از نگهبان نوشته شده باشد. */
r = await guest(P.api + '/state');
t(!(r.state && r.state.x === 1), 'و دادهٔ کارتابل واقعاً عوض نشده');

console.log('\n— چند مسیر که برای خواننده هم بازند —');
r = await guest(P.api + '/ping', { method: 'POST', body: JSON.stringify({ host: '127.0.0.1' }) });
t(r.__status !== 403, 'ابزارِ شبکه بسته نیست — به دادهٔ کارتابل کاری ندارد', r.__status);
r = await guest(P.api + '/ai', { method: 'POST', body: JSON.stringify({ messages: [] }) });
t(r.__status !== 403, 'دستیار هم بسته نیست — فقط می‌خوانَد', r.__status);

console.log('\n— صاحبِ کارتابل بیرون نمی‌افتد —');
const owner = mk();
r = await owner(P.api + '/login', { method: 'POST', body: JSON.stringify({ password: P.pass }) });
t(r.ok === true && !r.ro, 'صاحبِ کارتابل با رمزِ خودش وارد می‌شود و خواننده نیست');
const g2 = mk();
await g2(P.api + '/login', { method: 'POST', body: JSON.stringify({ password: RO }) });
r = await owner(P.api + '/me');
t(r.in === true && !r.ro,
  'و بعد از ورودِ خواننده هنوز داخل است — خواننده صفِ تک‌نشست را نمی‌گیرد');
r = await owner(P.api + '/state');
t(r.__status === 200, 'و هنوز می‌تواند بخواند');

console.log('\n— برداشتنِ رمزِ خواندن —');
r = await adm(A + '/planners/' + P.slug + '/ropassword', { method: 'DELETE' });
t(r.ok === true, 'ادمین برش می‌دارد');
r = await g2(P.api + '/me');
t(r.in !== true, 'و نشستِ خواننده همان لحظه بسته می‌شود');
r = await owner(P.api + '/me');
t(r.in === true, 'ولی نشستِ صاحبِ کارتابل دست‌نخورده می‌ماند');
r = await guest(P.api + '/login', { method: 'POST', body: JSON.stringify({ password: RO }) });
t(r.__status === 401, 'و دیگر با آن رمز نمی‌شود وارد شد', r.__status);

console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
