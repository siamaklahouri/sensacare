/* شبا و کارت.

   این بخش با پول سروکار دارد، پس «کار می‌کند» کافی نیست؛ باید با
   چیزی بیرونِ خودمان خوانده شود. رقمِ کنترلیِ شبا همان mod-97
   استانداردِ IBAN است و هر زبانی می‌تواند حسابش کند — پس هر شبایی
   که این‌جا ساخته می‌شود به پایتون داده می‌شود، و خودِ آن پیاده‌سازیِ
   پایتون هم با نمونهٔ منتشرشدهٔ استاندارد (GB82 WEST…) سنجیده
   می‌شود. اگر هر دو سرش را خودمان بگوییم، چیزی ثابت نشده.

   و یک مرز که آزمون هم نگهبانش است: این بخش ادعای «استعلامِ نامِ
   صاحبِ شبا» ندارد. آن از سامانهٔ بانک مرکزی می‌آید، کلیدِ پولی
   می‌خواهد، و نبودنش باید صریح باشد نه پنهان. */
import { launch, calm } from './pw.mjs';
import { execFileSync } from 'node:child_process';

const BASE = process.env.VS_BASE || 'http://127.0.0.1:8911';
const SLUG = 'sina';
const KPASS = process.env.VS_FIN_PASS || 'sinasinasina';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));

await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'domcontentloaded' });
await p.evaluate(async pw => {
  await fetch('/api/kartabl/login', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: pw })
  });
}, KPASS);
await p.goto(BASE + '/' + SLUG + '/', { waitUntil: 'networkidle' });
await calm(p);

console.log('===== خودِ بخش =====');
t(await p.evaluate(() => !!document.querySelector('.nav-list .navbtn[data-view="iban"]')),
  'دکمهٔ منو هست');
await p.evaluate(() => document.querySelector('.nav-list .navbtn[data-view="iban"]').click());
await p.waitForTimeout(400);
t(await p.evaluate(() => (document.querySelector('.view.active') || {}).id) === 'view-iban',
  'و بخش باز می‌شود');
t(await p.evaluate(() => Object.keys(IBAN.banks).length) > 30,
  'فهرستِ بانک‌ها پر است',
  await p.evaluate(() => Object.keys(IBAN.banks).length + ' بانک'));

console.log('\n===== ساختِ شبا، و خواندنش با پایتون =====');
const made = await p.evaluate(() => {
  const cases = [['017', '0100123456001'], ['012', '1234567890'], ['019', '0101234567001'],
                 ['057', '1234567890123'], ['054', '20100123456001'], ['021', '0123456789'],
                 ['015', '9876543210'], ['062', '0200123456789']];
  return cases.map(c => {
    const r = IBAN.build(c[0], c[1]);
    const v = IBAN.check(r.iban);
    return { code: c[0], acc: c[1], iban: r.iban, bank: r.bank,
             selfOk: !!(r.ok && v.ok), back: v.account, len: r.iban.length };
  });
});
t(made.every(x => x.selfOk), 'هر هشت شبا ساخته و با خواندنِ خودمان درست است',
  made.filter(x => !x.selfOk).map(x => x.iban).join(' ') || 'همه');
t(made.every(x => x.len === 26), 'و طولشان ۲۶ نویسه است — همان که استاندارد می‌گوید',
  [...new Set(made.map(x => x.len))].join(','));
t(made.every(x => x.back === String(Number(x.acc))),
  'و شمارهٔ حساب از داخلِ شبا همان‌طور برمی‌گردد',
  made.filter(x => x.back !== String(Number(x.acc))).map(x => x.acc + '≠' + x.back).join(' ') || 'همه');

const PY = `
import sys, json
def ok(iban):
    s = iban[4:] + iban[:4]
    n = ''.join(str(ord(c) - 55) if c.isalpha() else c for c in s)
    return int(n) % 97 == 1
out = {"self_check": [ok('GB82WEST12345698765432'), ok('GB82WEST12345698765433')],
       "them": [ok(x) for x in sys.argv[1:]]}
print(json.dumps(out))
`;
let py = {};
try {
  py = JSON.parse(execFileSync('python3', ['-I', '-c', PY, ...made.map(x => x.iban)],
    { encoding: 'utf8' }));
} catch (e) { py = { err: String(e.message || e) }; }

t(py.self_check && py.self_check[0] === true && py.self_check[1] === false,
  'خودِ پیاده‌سازیِ پایتون با نمونهٔ استانداردِ جهانی می‌خواند',
  JSON.stringify(py.self_check));
t(Array.isArray(py.them) && py.them.length === made.length && py.them.every(Boolean),
  'و همان پایتون، هر هشت شبای ما را درست می‌داند',
  JSON.stringify(py.them));

console.log('\n===== غلط‌ها باید غلط باشند =====');
const wrong = await p.evaluate(() => {
  const good = IBAN.build('017', '0100123456001').iban;
  const flip = i => {
    const d = good[i] === '9' ? '8' : String(Number(good[i]) + 1);
    return good.slice(0, i) + d + good.slice(i + 1);
  };
  return {
    one: IBAN.check(flip(9)).ok,
    two: IBAN.check(flip(3)).ok,
    short: IBAN.check(good.slice(0, -1)).ok,
    longer: IBAN.check(good + '7').ok,
    junk: IBAN.check('سلام').ok,
    empty: IBAN.check('').ok,
    /* دو رقمِ کنارِ هم که با هم فرق دارند — وگرنه جابه‌جا کردنِ دو
       صفر چیزی را عوض نمی‌کند و آزمون خودش را گول می‌زند. */
    swapped: (function () {
      for (var i = 2; i < good.length - 1; i++)
        if (good[i] !== good[i + 1])
          return IBAN.check(good.slice(0, i) + good[i + 1] + good[i] + good.slice(i + 2)).ok;
      return false;
    })()
  };
});
t(wrong.one === false, 'یک رقمِ عوض‌شده وسطِ شماره رد می‌شود');
t(wrong.two === false, 'و یک رقمِ عوض‌شده در رقمِ کنترلی هم');
t(wrong.swapped === false, 'و جابه‌جاییِ دو رقمِ کنارِ هم — رایج‌ترین اشتباهِ تایپ');
t(wrong.short === false && wrong.longer === false, 'کوتاه و بلند هم رد می‌شوند');
t(wrong.junk === false && wrong.empty === false, 'و چیزی که اصلاً شبا نیست');

console.log('\n===== روی خودِ صفحه =====');
const good = made[0].iban;
await p.fill('#ibIban', good.replace(/(.{4})/g, '$1 ').trim());
await p.waitForTimeout(250);
const shown = await p.evaluate(() => document.getElementById('ibOut').textContent.replace(/\s+/g, ' ').trim());
t(/درست است/.test(shown), 'شبای درست را «درست است» می‌گوید', shown.slice(0, 60));
t(/ملی ایران/.test(shown), 'و نامِ بانک را از روی کدش', shown.slice(0, 70));
t(/100123456001/.test(shown), 'و شمارهٔ حساب را بیرون می‌کشد');

await p.fill('#ibIban', 'IR06 0170 0000 0000 1234 5678 99');
await p.waitForTimeout(250);
const badShown = await p.evaluate(() => document.getElementById('ibOut').textContent.replace(/\s+/g, ' ').trim());
t(/نمی‌خواند|اشتباه/.test(badShown), 'و شبای غلط را رد می‌کند با دلیل', badShown.slice(0, 70));

console.log('\n===== کارت =====');
const cardRes = await p.evaluate(() => {
  /* یک شمارهٔ کارتِ ملی که رقمِ کنترلیِ لوهن داشته باشد، با خودِ
     لوهن ساخته می‌شود — نه از کارتِ کسی. */
  const base = '603799123456789';
  for (let d = 0; d <= 9; d++)
    if (IBAN.luhn(base + d)) return { num: base + d, r: IBAN.card(base + d) };
  return null;
});
t(!!cardRes && cardRes.r.ok, 'کارتِ ساخته‌شده با لوهن درست خوانده می‌شود', cardRes && cardRes.num);
t(!!cardRes && cardRes.r.bank === 'ملی ایران', 'و بانکش از شش رقمِ اول', cardRes && cardRes.r.bank);
const cardBad = await p.evaluate(() => IBAN.card('6037991234567891').ok && IBAN.card('6037991234567892').ok);
t(cardBad === false, 'و دو رقمِ کنترلیِ مختلف نمی‌توانند هر دو درست باشند');

await p.fill('#ibCard', cardRes.num);
await p.waitForTimeout(250);
t(/ملی ایران/.test(await p.evaluate(() => document.getElementById('ibCardOut').textContent)),
  'و روی صفحه هم بانک را می‌گوید');

console.log('\n===== فهرستی =====');
await p.evaluate(a => {
  document.getElementById('ibBulk').value = a.join('\n');
  document.getElementById('ibBulkGo').click();
}, [made[0].iban, made[1].iban, 'IR999999999999999999999999', cardRes.num, 'سلام']);
await p.waitForTimeout(400);
const bulk = await p.evaluate(() => ({
  rows: document.querySelectorAll('#ibBulkTab tbody tr').length,
  bad: document.querySelectorAll('#ibBulkTab tbody tr.ib-row-bad').length,
  count: document.getElementById('ibBulkCount').textContent.trim()
}));
t(bulk.rows === 5, 'هر پنج خط یک ردیف شد', bulk.rows + '');
t(bulk.bad === 2, 'و دوتایشان نادرست علامت خوردند', bulk.bad + '');
t(/۳ درست/.test(bulk.count), 'و شمارش درست است', bulk.count);

console.log('\n===== سنجشِ شبا با شمارهٔ حساب =====');
/* جای «ساختنِ شبا» را گرفت، و عمداً: ساختن برای چند بانک شبای غلط
   می‌داد و ابزاری که گاهی شمارهٔ حسابِ اشتباه می‌دهد از نبودنش بدتر
   است. این یکی حدس ندارد — شمارهٔ حساب واقعاً داخلِ خودِ شباست. */
await p.fill('#ibMIban', made[0].iban);
await p.fill('#ibAcc', '0100123456001');
await p.waitForTimeout(250);
let mt = await p.evaluate(() => document.getElementById('ibMakeOut').textContent.replace(/\s+/g, ' ').trim());
t(/می‌خواند/.test(mt) && !/نمی‌خواند/.test(mt),
  'شمارهٔ حسابِ درست را «می‌خواند» می‌گوید', mt.slice(0, 60));

await p.fill('#ibAcc', '999888777');
await p.waitForTimeout(250);
mt = await p.evaluate(() => document.getElementById('ibMakeOut').textContent.replace(/\s+/g, ' ').trim());
t(/نمی‌خواند/.test(mt), 'و حسابِ دیگری را «نمی‌خواند»', mt.slice(0, 50));
t(/100123456001/.test(mt), 'و نشان می‌دهد داخلِ شبا چه نوشته شده', mt.slice(0, 90));

const zeros = await p.evaluate(() => IBAN.match(IBAN.build('017', '0100123456001').iban, '000100123456001').same);
t(zeros === true, 'صفرهای ابتدای شمارهٔ حساب فرقی نمی‌کنند');

console.log('\n===== مرزِ کار =====');
const sub = await p.evaluate(() =>
  document.querySelector('#view-iban .section-sub').textContent +
  document.querySelector('#view-iban .ib-warn').textContent);
t(/عمداً نیست/.test(sub),
  'بخش خودش می‌گوید چرا شبا نمی‌سازد — چون برای چند بانک غلط می‌شد');
t(!/استعلام نام|نامِ صاحب/.test(sub), 'و ادعای استعلامِ نامِ صاحبِ حساب نمی‌کند');
t(await p.evaluate(() => !document.getElementById('ibBank')),
  'و دیگر هیچ دکمه‌ای شبا نمی‌سازد');

t(errs.length === 0, 'و هیچ خطای صفحه‌ای در کار نبود', errs.join(' | ').slice(0, 120));

await b.close();
console.log('\n' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
