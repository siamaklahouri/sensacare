/* وصل‌کردنِ خبرهای کارتابل به تلگرام یا بله.

   کاربر نباید «شناسهٔ گفتگو» را از جایی پیدا کند؛ ربات خودش می‌گوید
   این گفتگو مالِ کیست. چیزی که این آزمون نگه می‌دارد، همان قولی است
   که این راه را امن می‌کند:

   • کد یک‌بارمصرف است. اگر دوبار کار می‌کرد، هرکس آن را در یک گروه
     می‌دید می‌توانست خبرهای کارتابلِ دیگری را به گفتگوی خودش وصل کند.
   • کد ده دقیقه بیشتر زنده نیست.
   • کدِ خبرها و کدِ ورودِ SLTech نباید همدیگر را قبول کنند؛ پیشوندشان
     برای همین فرق دارد. */
import { pairLinks, pairReady, takePairCode, pairedChats, unpair, prunePairCodes,
         PAIR_PREFIX , offButton, OFF_DATA, digestOff, digestOn } from '../src/digest-link.js';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

/* ---- envِ ساختگی: فقط جدولِ settings ---- */
function makeEnv(seed = {}) {
  const s = new Map(Object.entries(seed));
  const env = { DB: { prepare(sql) {
    const st = { _b: [], bind(...b) { st._b = b; return st; },
      async first() {
        if (!/FROM settings WHERE k=\?/.test(sql)) return null;
        const v = s.get(st._b[0]);
        return v === undefined ? null : { v: JSON.stringify(v) };
      },
      async all() {
        const m = /FROM settings WHERE k LIKE '([^']+)'/.exec(sql);
        if (!m) return { results: [] };
        const pre = m[1].replace(/%$/, '');
        return { results: [...s.entries()].filter(([k]) => k.startsWith(pre))
          .map(([k, v]) => ({ k, v: JSON.stringify(v) })) };
      },
      async run() {
        if (/^DELETE FROM settings WHERE k=\?/.test(sql)) s.delete(st._b[0]);
        else if (/INSERT INTO settings/.test(sql)) {
          try { s.set(st._b[0], JSON.parse(st._b[1])); } catch { /* بی‌خیال */ }
        }
        return { meta: { changes: 1 } };
      } };
    return st;
  } } };
  return { env, store: s };
}

const SITE = { tgToken: 'T', tgChat: '111', tgBotUser: 'mybot',
               baleToken: 'B', baleChat: '222', baleBotUser: 'mybale' };
const PANEL = { slug: 'nasrin', id: 'nasrin', name: 'نسرین' };

/* ---------- ساختنِ لینک ---------- */
{
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  t(r.ok, 'با رباتِ تنظیم‌شده، لینک ساخته می‌شود');
  t(r.code.startsWith(PAIR_PREFIX), 'کد پیشوندِ خبرها را دارد', r.code);
  t(r.code.length > 10, 'کد به‌قدرِ کافی بلند است', r.code.length);
  t(/^https:\/\/t\.me\/mybot\?start=kd/.test(r.links.telegram), 'لینکِ تلگرام درست است', r.links.telegram);
  t(/^https:\/\/ble\.ir\/mybale\?start=kd/.test(r.links.bale), 'لینکِ بله درست است', r.links.bale);

  const r2 = await pairLinks(env, PANEL);
  t(r2.code !== r.code, 'هر بار کدِ تازه‌ای ساخته می‌شود');
}

{
  const { env } = makeEnv({});
  const r = await pairLinks(env, PANEL);
  t(!r.ok && !Object.keys(r.links).length, 'بی‌ربات، لینکی ساخته نمی‌شود');
}

{
  /* صفحه این را هر بار که باز می‌شود می‌پرسد؛ پس نباید چیزی بنویسد. */
  const { env, store } = makeEnv({ sltechSite: SITE });
  const before = [...store.keys()].length;
  const r = await pairReady(env);
  t(r.ok && r.bots.telegram && r.bots.bale, 'آمادگیِ هر دو پیام‌رسان گزارش می‌شود');
  t([...store.keys()].filter(k => k.startsWith('dpair:')).length === 0,
    'پرسیدنِ آمادگی هیچ کدی نمی‌سازد');
  t([...store.keys()].length === before, 'و اصلاً چیزی در تنظیمات نمی‌نویسد');
}

/* ---------- مصرفِ کد ---------- */
{
  const { env, store } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  const say = await takePairCode(env, r.code, 'telegram', '555');
  t(typeof say === 'string' && say.includes('وصل شد'), 'کدِ درست، گفتگو را وصل می‌کند');
  const chats = await pairedChats(env, 'nasrin');
  t(chats.length === 1 && chats[0].chat === '555', 'گفتگو زیرِ نامِ همان کارتابل می‌نشیند');
  t(chats[0].kind === 'telegram', 'پیام‌رسانِ گفتگو هم ثبت می‌شود');
  t(store.get('dpair:' + r.code) === undefined, 'کد پس از مصرف پاک می‌شود');

  const again = await takePairCode(env, r.code, 'telegram', '666');
  t(typeof again === 'string' && again.includes('معتبر نیست'),
    'همان کد بارِ دوم کار نمی‌کند');
  const after = await pairedChats(env, 'nasrin');
  t(after.length === 1, 'پس از ردِ کدِ تکراری، گفتگوی تازه‌ای اضافه نمی‌شود');
}

{
  /* کدِ منقضی */
  const { env, store } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  store.set('dpair:' + r.code, { slug: 'nasrin', at: Date.now() - 11 * 60000 });
  const say = await takePairCode(env, r.code, 'telegram', '555');
  t(typeof say === 'string' && say.includes('منقضی'), 'کدِ کهنه رد می‌شود با پیامِ روشن');
  t((await pairedChats(env, 'nasrin')).length === 0, 'کدِ کهنه چیزی وصل نمی‌کند');
}

{
  /* کدی که مالِ خبرها نیست: رباتْ باید به کارِ بعدی‌اش برسد */
  const { env } = makeEnv({ sltechSite: SITE });
  t((await takePairCode(env, 'slabc12345678', 'telegram', '555')) === null,
    'کدِ ورودِ SLTech به دستِ خبرها نمی‌افتد');
  t((await takePairCode(env, '/start', 'telegram', '555')) === null,
    'پیامِ ساده کدِ خبر حساب نمی‌شود');
}

{
  /* همان گفتگو دوبار وصل نشود */
  const { env } = makeEnv({ sltechSite: SITE });
  for (let i = 0; i < 2; i++) {
    const r = await pairLinks(env, PANEL);
    await takePairCode(env, r.code, 'telegram', '555');
  }
  t((await pairedChats(env, 'nasrin')).length === 1, 'گفتگوی تکراری دوبار ثبت نمی‌شود');
}

{
  /* قطع‌کردن */
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  await takePairCode(env, r.code, 'telegram', '555');
  const left = await unpair(env, 'nasrin', '555');
  t(left === 0 && (await pairedChats(env, 'nasrin')).length === 0,
    'کاربر می‌تواند خودش قطعش کند');
}

{
  /* کدهای مصرف‌نشده جمع نمی‌مانند */
  const { env, store } = makeEnv({ sltechSite: SITE });
  const a = await pairLinks(env, PANEL);
  const b = await pairLinks(env, PANEL);
  store.set('dpair:' + a.code, { slug: 'nasrin', at: Date.now() - 20 * 60000 });
  const n = await prunePairCodes(env);
  t(n === 1, 'فقط کدهای گذشته‌ازعمر برداشته می‌شوند', n);
  t(store.get('dpair:' + b.code) !== undefined, 'کدِ تازه دست نمی‌خورد');
}

{
  /* کدِ یک کارتابل نباید خبرهای کارتابلِ دیگری را وصل کند */
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, { slug: 'nasrin', id: 'nasrin', name: 'نسرین' });
  await takePairCode(env, r.code, 'telegram', '555');
  t((await pairedChats(env, 'sina')).length === 0,
    'گفتگو فقط زیرِ همان کارتابلی می‌نشیند که کد را ساخته');
}

/* ---------- دکمهٔ قطع و وصل، زیرِ خودِ پیام ----------
   «چطور قطعش کنم؟» سؤالِ همیشگیِ هر پیامِ خودکار است و جوابش نباید
   «برو به تنظیماتِ کارتابل» باشد. قطع بی‌خطر است چون شناسهٔ گفتگو را
   از خودِ تلگرام می‌گیریم؛ وصلِ دوباره نشانهٔ تصادفی می‌خواهد، وگرنه
   هر کسی که نامِ کارتابل را بداند خودش را وصل می‌کرد. */
{
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  await takePairCode(env, r.code, 'telegram', '4242');

  const m = offButton(PANEL.slug);
  const btn = m.inline_keyboard[0][0];
  t(/قطع/.test(btn.text), 'زیرِ پیام یک دکمهٔ قطع هست', btn.text);
  t(btn.callback_data === OFF_DATA(PANEL.slug), 'و نامِ کارتابل را با خود می‌برد');

  const off = await digestOff(env, PANEL.slug, 'telegram', '4242');
  t(off.ok === true && !!off.token, 'زدنش گفتگو را قطع می‌کند و نشانهٔ بازگشت می‌دهد');
  t((await pairedChats(env, PANEL.slug)).length === 0, 'و دیگر وصل نیست');

  const back = await digestOn(env, off.token, 'telegram', '4242');
  t(back.ok === true && back.slug === PANEL.slug, 'دکمهٔ «وصل کردنِ دوباره» برش می‌گرداند');
  t((await pairedChats(env, PANEL.slug)).length === 1, 'و یک بار وصل می‌شود، نه دو بار');
}

{
  /* گفتگویی که وصل نیست، قطع‌کردنی هم نیست: دکمهٔ دست‌کاری‌شده نباید
     چیزی را از جایی بردارد. */
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  await takePairCode(env, r.code, 'telegram', '111');
  const off = await digestOff(env, PANEL.slug, 'telegram', '999');
  t(off.ok === false, 'گفتگوی بیگانه نمی‌تواند قطع کند');
  t((await pairedChats(env, PANEL.slug)).length === 1, 'و گفتگوی وصل‌شده سرِ جایش می‌ماند');
}

{
  /* مهم‌ترینش: نشانهٔ بازگشت فقط همان گفتگو را برمی‌گرداند. اگر این
     نبود، هر کسی که نشانه‌ای را می‌دید خودش را وصل می‌کرد. */
  const { env } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  await takePairCode(env, r.code, 'telegram', '777');
  const off = await digestOff(env, PANEL.slug, 'telegram', '777');
  const stolen = await digestOn(env, off.token, 'telegram', '888');
  t(stolen.ok === false, 'نشانهٔ بازگشت در گفتگوی دیگری کار نمی‌کند');
  const wrongKind = await digestOn(env, off.token, 'bale', '777');
  t(wrongKind.ok === false, 'و در پیام‌رسانِ دیگری هم کار نمی‌کند');
  t((await pairedChats(env, PANEL.slug)).length === 0, 'و هیچ‌کدام چیزی وصل نکرده‌اند');
  t((await digestOn(env, 'db-nabashad', 'telegram', '777')).ok === false,
    'نشانهٔ ساختگی هم کار نمی‌کند');
}

{
  /* نشانهٔ بازگشت عمر دارد؛ دکمهٔ یک پیامِ خیلی قدیمی نباید تا ابد
     زنده بماند. */
  const { env, store } = makeEnv({ sltechSite: SITE });
  const r = await pairLinks(env, PANEL);
  await takePairCode(env, r.code, 'telegram', '333');
  const off = await digestOff(env, PANEL.slug, 'telegram', '333');
  const k = 'dback:' + off.token;
  store.set(k, Object.assign({}, store.get(k), { exp: Date.now() - 1000 }));
  t((await digestOn(env, off.token, 'telegram', '333')).ok === false,
    'نشانهٔ گذشته‌ازعمر کار نمی‌کند');
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
