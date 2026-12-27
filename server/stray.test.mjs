/* متنی که باید استایل باشد و روی صفحه چاپ می‌شود.

   این یک بار واقعاً به سایت رسید و کاربر دیدش: دو قاعدهٔ CSS را به
   تهِ gatecss.tpl اضافه کردم، ولی آن فایل خودش با </style> تمام
   می‌شود — پس قاعده‌ها *بیرونِ* استایل نشستند و مرورگر آن‌ها را
   متنِ معمولی دید و بالای صفحه چاپشان کرد.

   هیچ‌کدام از نگهبان‌ها نگرفتندش: tplcheck فقط می‌پرسد صفحه سرِهم
   می‌شود یا نه، و هیچ آزمونی نمی‌پرسید «آیا چیزی که نباید دیده شود
   دیده می‌شود؟».

   این‌جا دو جور بررسی می‌شود، چون هرکدام چیزی را می‌بیند که آن یکی
   نمی‌بیند:

   ۱) روی خودِ قطعه‌ها: هیچ پارتی نباید بعد از </style> یا </script>
      خودش چیزی داشته باشد، مگر صفحه‌های کاملی که عمداً بدنه دارند.
   ۲) روی صفحهٔ سرِهم‌شده: در متنِ قابلِ دیدنِ صفحه نباید چیزی باشد
      که شکلِ CSS یا کامنتِ برنامه‌نویسی دارد. */
import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const ROOT = new URL('../public/_t/', import.meta.url).pathname;

/* صفحه‌های کامل خودشان <head> و <body> دارند، پس بعد از </style>
   ادامه دارند و این طبیعی است. قطعه‌ها نه. */
const PAGES = new Set(['home.tpl', 'it.tpl', 'fin.tpl', 'admin.tpl']);

async function parts(dir, pre = '') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) out.push(...await parts(join(dir, e.name), pre + e.name + '/'));
    else if (e.name.endsWith('.tpl')) out.push([pre + e.name, join(dir, e.name)]);
  }
  return out;
}

console.log('===== چیزی بعد از پایانِ استایل یا اسکریپت =====');
const list = await parts(ROOT);
t(list.length > 50, 'قطعه‌ها خوانده شدند', list.length);

let strays = [];
for (const [name, path] of list) {
  if (PAGES.has(name)) continue;
  const s = readFileSync(path, 'utf8');
  for (const tag of ['</style>', '</script>']) {
    const i = s.lastIndexOf(tag);
    if (i < 0) continue;
    const after = s.slice(i + tag.length).trim();
    /* dayexport یک صفحهٔ کاملِ چاپی را به‌صورت رشته می‌سازد؛ آن‌جا
       </style> داخلِ رشتهٔ جاوااسکریپت است، نه پایانِ قطعه. */
    if (!after || /^<\/head>|^<\/body>|^'/.test(after) || name === 'p/dayexport.tpl') continue;
    strays.push(name + ' → ' + after.slice(0, 60));
  }
}
t(strays.length === 0,
  'هیچ قطعه‌ای بعد از </style> یا </script> دنباله ندارد', strays.join(' | ') || '—');

/* ---------- و روی خودِ صفحه ---------- */
if (process.env.VS_BASE) {
  const { launch, calm } = await import('./pw.mjs');
  const { IT, FIN, IT_API, IT_PASS, FIN_API, FIN_PASS, signIn } = await import('./where.mjs');
  const b = await launch();

  for (const [name, url, api, pass] of [['فنی', IT, IT_API, IT_PASS],
                                        ['مالی', FIN, FIN_API, FIN_PASS]]) {
    console.log('\n===== متنِ دیده‌شدنیِ کارتابلِ ' + name + ' =====');
    const p = await b.newPage({ viewport: { width: 1200, height: 900 } });

    /* پیش از ورود هم: نوارِ بالای صفحه که کاربر دید، همان‌جا بود. */
    await p.goto(url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(900);
    const gate = await p.evaluate(() => document.body.innerText || '');
    t(!/\{[^}]*:[^}]*\}/.test(gate), 'در صفحهٔ ورود، چیزی به شکلِ CSS چاپ نشده',
      (gate.match(/\{[^}]*:[^}]*\}/) || ['—'])[0].slice(0, 50));
    t(gate.indexOf('/*') < 0, 'و کامنتِ برنامه‌نویسی هم نه',
      gate.indexOf('/*') < 0 ? '—' : gate.slice(gate.indexOf('/*'), gate.indexOf('/*') + 50));

    await signIn(p, url, api, pass);
    await calm(p);
    await p.waitForTimeout(600);
    const txt = await p.evaluate(() => document.body.innerText || '');
    t(!/\{[^}]*:\s*[^};]+;[^}]*\}/.test(txt), 'و داخلِ کارتابل هم نه',
      (txt.match(/\{[^}]*:\s*[^};]+;[^}]*\}/) || ['—'])[0].slice(0, 50));
    t(txt.indexOf('/*') < 0, 'و کامنتی هم دیده نمی‌شود',
      txt.indexOf('/*') < 0 ? '—' : txt.slice(txt.indexOf('/*'), txt.indexOf('/*') + 50));
    t(txt.indexOf('{{PART:') < 0, 'و جایگزینِ قالب هم جا نمانده');
    await p.close();
  }
  await b.close();
}

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
