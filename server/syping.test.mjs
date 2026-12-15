/* ستونِ پینگ در جدولِ سیستم‌ها.

   این ستون از سرور نمی‌پرسد: آی‌پی‌های جدول داخلیِ خودِ شرکت‌اند و
   سرورِ ما بیرونِ آن شبکه است. بررسی در خودِ مرورگرِ کاربر انجام
   می‌شود، با یک درخواست به https://<آی‌پی>/ و نگاه به زمانِ جواب.

   این‌جا fetch را خودمان جا می‌زنیم. دو دلیل: یک) آزمون نباید به
   هیچ شبکهٔ واقعی دست بزند؛ دو) فقط با fetchِ ساختگی می‌شود ثابت
   کرد که سقفِ هم‌زمانی رعایت می‌شود و هیچ درخواستی بی‌کلیک فرستاده
   نمی‌شود — و همین دومی است که یک بار شبکهٔ شرکت را خواباند. */
import { launch, calm } from './pw.mjs';
import { IT, IT_API, IT_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1280, height: 950 } });
const errs = [];
p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
await signIn(p, IT, IT_API, IT_PASS);
await calm(p);

/* جدولی با ستونِ آی‌پی، و یکی بی آن. */
async function sheet(withIp) {
  await p.evaluate(ip => {
    state.systems = {
      v: 2, at: 0, sheets: [{
        id: 's-t', t: 'آزمون',
        cols: ip ? [{ k: 'c0', t: 'اسمِ سیستم' }, { k: 'c1', t: 'آی‌پی' }]
                 : [{ k: 'c0', t: 'اسمِ سیستم' }, { k: 'c1', t: 'اتاق' }],
        rows: [
          { c0: 'پذیرش',  c1: ip ? '10.1.1.10' : 'یک' },
          { c0: 'انبار',  c1: ip ? '۱۰.۱.۱.۲۰' : 'دو' },
          { c0: 'سرور',   c1: ip ? '10.1.1.10' : 'سه' },
          { c0: 'بی‌آیپی', c1: ip ? 'ندارد'     : 'چهار' }
        ]
      }]
    };
    SYSTEMS.render();
  }, withIp);
  await p.waitForTimeout(200);
}

/* fetchِ ساختگی: هر نشانی که در «up» باشد زود جواب می‌دهد، بقیه
   هرگز — یعنی مهلت می‌خورند، همان‌طور که میزبانِ نبوده. */
async function fakeFetch(up) {
  await p.evaluate(list => {
    window.__pg = { calls: [], live: 0, peak: 0 };
    window.fetch = function (u) {
      var m = String(u).match(/^https:\/\/([0-9.]+)\//);
      var ip = m ? m[1] : '';
      window.__pg.calls.push(ip);
      window.__pg.live++;
      if (window.__pg.live > window.__pg.peak) window.__pg.peak = window.__pg.live;
      return new Promise(function (res, rej) {
        if (list.indexOf(ip) >= 0) setTimeout(function () { window.__pg.live--; rej(new TypeError('x')); }, 30);
        /* بقیه هیچ‌وقت جواب نمی‌دهند */
      });
    };
  }, up);
}

console.log('===== ستون فقط وقتی هست که آی‌پی باشد =====');
{
  await sheet(true);
  const a = await p.evaluate(() => ({
    th: !!document.querySelector('#syHead .col-png'),
    btn: document.querySelectorAll('#syBody [data-sy-png]').length,
    dash: document.querySelectorAll('#syBody .png-non').length,
    bar: !document.getElementById('syPingBar').hidden
  }));
  t(a.th, 'سرستونِ «پینگ» آمد');
  t(a.btn === 3, 'سه ردیفِ آی‌پی‌دار دکمه گرفتند', a.btn + ' دکمه');
  t(a.dash === 1, 'و ردیفی که آی‌پی ندارد، دکمه هم ندارد', a.dash + ' خط تیره');
  t(a.bar, 'و «پینگِ همه» بالای جدول پیداست');

  await sheet(false);
  const c = await p.evaluate(() => ({
    th: !!document.querySelector('#syHead .col-png'),
    btn: document.querySelectorAll('#syBody [data-sy-png]').length,
    bar: document.getElementById('syPingBar').hidden
  }));
  t(!c.th && !c.btn, 'برگه‌ای که ستونِ آی‌پی ندارد، ستونِ پینگ هم ندارد');
  t(c.bar, 'و دکمهٔ گروهی‌اش هم پنهان است');
}

console.log('\n===== بی‌کلیک، هیچ درخواستی نمی‌رود =====');
{
  await sheet(true);
  await fakeFetch(['10.1.1.10']);
  await p.evaluate(() => SYSTEMS.render());
  await p.waitForTimeout(600);
  const n = await p.evaluate(() => window.__pg.calls.length);
  t(n === 0, 'کشیدنِ دوبارهٔ جدول هیچ نشانی‌ای را نمی‌زند', n + ' درخواست');
}

console.log('\n===== یک ردیف =====');
{
  await p.evaluate(() => { window.__pg.calls = []; });
  await p.evaluate(() => document.querySelector('#syBody [data-sy-png="10.1.1.10"]').click());
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => ({
    calls: window.__pg.calls.slice(),
    cls: document.querySelector('#syBody [data-sy-png="10.1.1.10"]').className,
    txt: document.querySelector('#syBody [data-sy-png="10.1.1.10"]').textContent.trim()
  }));
  t(r.calls.length === 1 && r.calls[0] === '10.1.1.10',
    'فقط همان نشانی زده شد، فقط یک بار', JSON.stringify(r.calls));
  t(/png-up/.test(r.cls) && r.txt.indexOf('جواب داد') === 0,
    'جوابِ زود یعنی «جواب داد»', r.txt);

  await p.evaluate(() => document.querySelector('#syBody [data-sy-png="10.1.1.20"]').click());
  await p.waitForTimeout(2900);
  const d = await p.evaluate(() => ({
    cls: document.querySelector('#syBody [data-sy-png="10.1.1.20"]').className,
    txt: document.querySelector('#syBody [data-sy-png="10.1.1.20"]').textContent.trim()
  }));
  t(/png-no/.test(d.cls) && d.txt === 'جوابی نداد',
    'و بی‌جواب ماندن تا پایانِ مهلت یعنی «جوابی نداد»', d.txt);
}

console.log('\n===== پینگِ همه =====');
{
  await sheet(true);
  await fakeFetch(['10.1.1.10', '10.1.1.20']);
  await p.evaluate(() => document.getElementById('syPingAll').click());
  /* نشانیِ آزمایشی جواب نمی‌دهد، پس تا پایانِ مهلت طول می‌کشد. */
  await p.waitForTimeout(3200);
  const r = await p.evaluate(() => ({
    calls: window.__pg.calls.slice(),
    peak: window.__pg.peak,
    note: document.getElementById('syPingNote').textContent
  }));
  const uniq = [...new Set(r.calls)];
  t(r.calls.filter(x => x === '10.1.1.10').length === 1,
    'نشانیِ تکراریِ دو ردیف یک بار زده می‌شود',
    r.calls.filter(x => x === '10.1.1.10').length + ' بار');
  t(r.calls.length >= 3, 'و هر سه نشانی به‌علاوهٔ آزمایشی زده شدند', JSON.stringify(uniq));
  /* چهار خطِ کار، به‌علاوهٔ نشانیِ آزمایشی که هم‌زمان می‌رود. */
  t(r.peak <= 5, 'سقفِ هم‌زمانی رعایت شد', 'بیشینه ' + r.peak + ' درخواستِ هم‌زمان');
  t(r.calls.indexOf('10.1.1.253') >= 0 || r.calls.indexOf('10.1.1.251') >= 0,
    'یک نشانیِ آزمایشی هم زده می‌شود تا بشود فهمید مرورگر همه را رد نمی‌کند');
  t(/جواب داد/.test(r.note), 'و شمارش بالای جدول نوشته شد', r.note);
}

console.log('\n===== نشانیِ بی‌ربط زده نمی‌شود =====');
{
  const h = await p.evaluate(() => [
    SYSTEMS.pingHost('10.1.1.10'),
    SYSTEMS.pingHost('۱۰.۱.۱.۲۰'),
    SYSTEMS.pingHost('10.1.1.999'),
    SYSTEMS.pingHost('example.com'),
    SYSTEMS.pingHost('8.8.8.8; rm -rf /'),
    SYSTEMS.pingHost('https://10.1.1.30/x')
  ]);
  t(h[0] === '10.1.1.10', 'آی‌پیِ ساده');
  t(h[1] === '10.1.1.20', 'و رقمِ فارسی به لاتین برمی‌گردد', h[1]);
  t(h[2] === '', 'عددِ بیرون از بازه رد می‌شود');
  t(h[3] === '', 'نامِ میزبان عمداً رد می‌شود — نامِ حل‌نشده زود رد می‌شود و سبز می‌شد');
  t(h[4] === '', 'و چیزی که آی‌پی نیست، هیچ');
  t(h[5] === '10.1.1.30', 'و نشانیِ کامل تا خودِ آی‌پی کوتاه می‌شود', h[5]);
}

t(!errs.length, 'هیچ خطای صفحه‌ای نبود', errs[0] || 'پاک');

await b.close();
console.log('\n' + ok + ' ok، ' + bad + ' bad');
process.exit(bad ? 1 : 0);
