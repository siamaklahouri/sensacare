/* «کدام ردیف عوض شد؟» — تاریخچهٔ ردیفی.

   کارتابل از قبل «نسخه‌های پیشین» داشت، ولی هر نسخه یک عکسِ کامل
   بود و بس: برای فهمیدنِ اینکه مبلغِ کدام فاکتور عوض شده، باید
   نسخه را برمی‌گرداندی، نگاه می‌کردی و دوباره برمی‌گرداندی — یعنی
   برای *دیدن* باید دادهٔ زنده را دستکاری می‌کردی.

   سختیِ واقعیِ این کار یک چیز است و این آزمون بیشترش دربارهٔ همان
   است: ردیف‌های کارتابل شناسهٔ ثابت ندارند. اگر ردیفِ وسط پاک شود،
   همه یک پله بالا می‌آیند و مقایسهٔ «ردیفِ چهارم با چهارم» می‌گوید
   همه‌چیز عوض شده. پس ردیف‌ها با ستونِ شناسه‌شان جفت می‌شوند نه با
   جایشان — و آن‌جا که چنین ستونی نیست، خودش می‌گوید. */
import { diffBlobs, fieldLabel, tableLabel } from '../src/kartabl-diff.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };
const grp = (r, name) => r.groups.find(g => g.table === name);

console.log('\n— یک خانه عوض می‌شود —');
{
  const a = { invoices: [{ invoiceNo: '101', customer: 'پارس', amount: 500 }] };
  const b = { invoices: [{ invoiceNo: '101', customer: 'پارس', amount: 800 }] };
  const r = diffBlobs(a, b);
  t(r.n === 1, 'یک تغییر، نه بیشتر', r.n);
  const g = grp(r, 'invoices');
  t(g && g.label === 'فاکتورها', 'نامِ جدول فارسی است', g && g.label);
  t(g.changed.length === 1 && g.changed[0].name === '101',
    'و ردیف با شمارهٔ فاکتورش شناخته می‌شود', g.changed[0] && g.changed[0].name);
  const f = g.changed[0].fields[0];
  t(f.label === 'مبلغ' && f.from === '500' && f.to === '800',
    'و می‌گوید کدام خانه از چه به چه', JSON.stringify(f));
  t(g.added.length === 0 && g.removed.length === 0, 'نه چیزی اضافه شده نه کم');
}

console.log('\n— ردیفِ تازه و ردیفِ رفته —');
{
  const a = { vm: [{ server: 'web1', size: '100' }, { server: 'db1', size: '200' }] };
  const b = { vm: [{ server: 'web1', size: '100' }, { server: 'db2', size: '300' }] };
  const g = grp(diffBlobs(a, b), 'vm');
  t(g.added.length === 1 && g.added[0].name === 'db2', 'ردیفِ تازه پیدا می‌شود', g.added[0] && g.added[0].name);
  t(g.removed.length === 1 && g.removed[0].name === 'db1', 'و ردیفِ رفته هم', g.removed[0] && g.removed[0].name);
  t(g.changed.length === 0, 'و هیچ‌کدام «تغییر» حساب نمی‌شوند');
}

console.log('\n— همان مسئلهٔ اصلی: ردیفِ وسط که پاک می‌شود —');
{
  /* بی‌جفت‌کردن با ستونِ شناسه، این مقایسه می‌گفت «هر سه ردیف عوض
     شدند» — که هم غلط است و هم بی‌فایده. */
  const a = { vm: [{ server: 'a', size: '1' }, { server: 'b', size: '2' },
                   { server: 'c', size: '3' }, { server: 'd', size: '4' }] };
  const b = { vm: [{ server: 'a', size: '1' },
                   { server: 'c', size: '3' }, { server: 'd', size: '4' }] };
  const g = grp(diffBlobs(a, b), 'vm');
  t(g.n === 1, 'فقط یک تغییر دیده می‌شود، نه سه تا', g.n);
  t(g.removed.length === 1 && g.removed[0].name === 'b', 'و همان ردیفی که واقعاً رفته');
  t(g.exact === true, 'و می‌گوید که با ستونِ شناسه سنجیده، نه با جا');
  t(g.by === 'سرور', 'و اسمِ آن ستون را هم می‌گوید', g.by);
}

console.log('\n— جایی که ستونِ شناسه نیست —');
{
  /* این‌جا راهی جز جفت‌کردن با جا نیست. مهم این است که *بگوید*، تا
     کسی به جوابِ شلوغ اعتمادِ بی‌جا نکند. */
  const a = { budget: [{ amount: 10 }, { amount: 20 }] };
  const b = { budget: [{ amount: 10 }, { amount: 30 }] };
  const g = grp(diffBlobs(a, b), 'budget');
  t(g.exact === false, 'خودش می‌گوید که با جا سنجیده شده');
  t(g.n === 1 && g.changed.length === 1, 'ولی باز هم تغییر را پیدا می‌کند', g.n);
}

console.log('\n— ستونِ شناسهٔ تکراری قبول نمی‌شود —');
{
  /* دو ردیف با یک شمارهٔ فاکتور: جفت‌کردن با آن ستون ردیفِ دوم را
     ناپدید می‌کرد. */
  const a = { invoices: [{ invoiceNo: '7', amount: 1 }, { invoiceNo: '7', amount: 2 }] };
  const b = { invoices: [{ invoiceNo: '7', amount: 1 }, { invoiceNo: '7', amount: 5 }] };
  const g = grp(diffBlobs(a, b), 'invoices');
  t(g.exact === false, 'ستونِ تکراری ملاک نمی‌شود');
  t(g.n === 1, 'و تغییرِ ردیفِ دوم گم نمی‌شود', g.n);
}

console.log('\n— درختِ تودرتو —');
{
  const a = { companies: { 'پارس': [{ dateStr: '۱۴۰۵/۰۱/۰۱', type: 'بازدید' }] } };
  const b = { companies: { 'پارس': [{ dateStr: '۱۴۰۵/۰۱/۰۵', type: 'بازدید' }] } };
  const r = diffBlobs(a, b);
  t(r.n === 1, 'تغییرِ داخلِ شرکت‌ها هم پیدا می‌شود', r.n);
  t(/شرکت‌ها/.test(r.groups[0].path), 'و مسیرش گفته می‌شود', r.groups[0].path);
}

console.log('\n— «دیتای شخصی» باز نمی‌شود —');
{
  /* سرور نمی‌تواند و نباید رمزگشایی‌اش کند. فقط گفته می‌شود که عوض
     شده، نه اینکه چه چیزی. */
  const a = { vault: { blob: 'AAAA' }, invoices: [] };
  const b = { vault: { blob: 'BBBB' }, invoices: [] };
  const r = diffBlobs(a, b);
  t(r.n === 1, 'تغییرش دیده می‌شود', r.n);
  const g = r.groups[0];
  t(g.secret === true && g.label === 'دیتای شخصی', 'و جدا علامت می‌خورد');
  const all = JSON.stringify(r);
  t(!/AAAA/.test(all) && !/BBBB/.test(all), 'ولی محتوایش هیچ‌جای جواب نیست');
}

console.log('\n— بی‌تغییر یعنی بی‌تغییر —');
{
  const a = { invoices: [{ invoiceNo: '1', amount: 5 }], vm: [{ server: 'x' }] };
  const r = diffBlobs(a, JSON.parse(JSON.stringify(a)));
  t(r.n === 0 && r.groups.length === 0, 'دو نسخهٔ یکسان هیچ فرقی ندارند', r.n);
}

console.log('\n— کلیدهای داخلیِ صفحه به چشم نمی‌آیند —');
{
  /* _x جای ردیف در فایلِ اکسل را نگه می‌دارد و عوض‌شدنش برای آدم
     هیچ معنایی ندارد. */
  const a = { invoices: [{ invoiceNo: '1', amount: 5, _x: 3 }] };
  const b = { invoices: [{ invoiceNo: '1', amount: 5, _x: 9 }] };
  t(diffBlobs(a, b).n === 0, 'تغییرِ کلیدهای زیرخط‌دار شمرده نمی‌شود');
}

console.log('\n— چیزهای خراب نباید بیندازندش —');
{
  t(diffBlobs(null, null).n === 0, 'دو تهی');
  t(diffBlobs(null, { vm: [{ server: 'a' }] }).n === 1, 'از هیچ به یک ردیف');
  t(diffBlobs({ vm: 'نه‌آرایه' }, { vm: [{ server: 'a' }] }).n === 1, 'جایی که آرایه نبوده');
  t(diffBlobs({ vm: [null, { server: 'a' }] }, { vm: [{ server: 'a' }] }).n === 0,
    'ردیفِ تهی داخلِ آرایه نادیده گرفته می‌شود');
}

console.log('\n— نام‌ها —');
t(fieldLabel('dueDate') === 'سررسید', 'نامِ ستون‌های شناخته‌شده فارسی است');
t(fieldLabel('chizeNashenas') === 'chizeNashenas', 'و ناشناخته با نامِ خودش می‌آید');
t(tableLabel('payables') === 'بدهی‌ها', 'نامِ جدول‌ها هم');

/* ---------- و حالا از راهِ خودِ سرور ----------
   تابعِ خالص درست کار می‌کند؛ این بخش می‌سنجد که مسیرِ API هم عکسِ
   درست را با عکسِ درست می‌سنجد. عکس‌ها *پیش از* هر نوشتن گرفته
   می‌شوند، و یک اشتباهِ یک‌پله‌ای این‌جا یعنی جوابی که همیشه
   وارونه است. */
const BASE = process.env.VS_BASE || '';
if (BASE) {
  const API = '/api/sina';
  const PASS = process.env.VS_FIN_PASS || 'sinasinasina';
  let ck = '';
  const call = async (path, opt) => {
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
  };

  console.log('\n— از راهِ سرور —');
  await call(API + '/login', { method: 'POST', body: JSON.stringify({ password: PASS }) });
  const cur = await call(API + '/state');
  const base = JSON.parse(JSON.stringify(cur.db || {}));
  const mark = 'azmoon-' + Date.now();

  /* دو نوشتنِ پیاپی: اولی ردیف را می‌گذارد، دومی مبلغش را عوض
     می‌کند. پس باید بتوان گفت «بینِ این دو، مبلغ عوض شد». */
  const one = Object.assign({}, base, { invoices:
    (base.invoices || []).concat([{ invoiceNo: mark, customer: 'آزمون', amount: 100 }]) });
  let w = await call(API + '/state', { method: 'PUT',
    body: JSON.stringify({ state: cur.state, db: one, rev: cur.rev, force: true }) });
  t(w.ok === true || w.rev !== undefined, 'نوشتنِ اول', w.error || w.__status);

  const two = Object.assign({}, base, { invoices:
    (base.invoices || []).concat([{ invoiceNo: mark, customer: 'آزمون', amount: 250 }]) });
  w = await call(API + '/state', { method: 'PUT',
    body: JSON.stringify({ state: cur.state, db: two, rev: w.rev, force: true }) });
  t(w.ok === true || w.rev !== undefined, 'نوشتنِ دوم', w.error || w.__status);

  const d = await call(API + '/state/diff?id=0');
  t(d.__status === 200 && d.ok === true, 'سرور فرقِ «تازه‌ترین نسخه تا حالا» را می‌دهد',
    d.error || d.__status);
  const inv = (d.groups || []).find(g => g.table === 'invoices');
  const hit = inv && (inv.changed || []).find(c => c.name === mark);
  t(!!hit, 'و همان فاکتوری که عوض شد را پیدا می‌کند',
    inv ? JSON.stringify((inv.changed || []).map(c => c.name)) : 'بی‌گروه');
  if (hit) {
    const f = hit.fields.find(x => x.f === 'amount');
    t(f && f.from === '100' && f.to === '250',
      'و مبلغ را از ۱۰۰ به ۲۵۰ می‌خواند', f ? f.from + '→' + f.to : 'بی‌خانه');
  } else t(false, 'و مبلغ را از ۱۰۰ به ۲۵۰ می‌خواند', 'ردیف پیدا نشد');

  /* نسخهٔ بی‌ربط رد می‌شود: شمارهٔ عکس از بیرون می‌آید. */
  const nope = await call(API + '/state/diff?id=999999');
  t(nope.__status === 404, 'نسخهٔ ناموجود ۴۰۴ می‌گیرد', nope.__status);

  /* و دادهٔ آزمون را برمی‌گردانیم سرِ جایش. */
  await call(API + '/state', { method: 'PUT',
    body: JSON.stringify({ state: cur.state, db: base, rev: w.rev, force: true }) });
} else {
  console.log('\n(VS_BASE نداریم — بخشِ سرور رد شد)');
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
