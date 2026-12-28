/* رنگی که در شب عوض نمی‌شود.

   قاعده‌هایی بودند که رنگِ سبز و قرمز را خام نوشته بودند — نه
   var(--green-ink) و var(--red-ink) که تمِ تیره بازتعریفشان می‌کند
   (navcss، بلوکِ data-theme="dark"). نتیجه این بود که در شب، نرخِ
   بالا و پایین، تأییدِ شبا و نسبتِ فشرده‌سازی همان سبز و قرمزِ
   روزِ روشن می‌ماندند، روی زمینهٔ تیره.

   این آزمون همان قاعده‌ها را در هر دو تم می‌سنجد: رنگ باید فرق
   کند. اگر روزی کسی دوباره رنگ را خام بنویسد، این‌جا می‌افتد.

   و یک مورد از جنسِ دیگر: خانهٔ پُرِ برنامهٔ درسی قاعدهٔ شب داشت
   ولی نشانِ راهنمایش نه — یعنی راهنما چیزی را نشان می‌داد که با
   جدول یکی نبود. آن هم این‌جا سنجیده می‌شود. */
import { launch, calm } from './pw.mjs';
import { IT, IT_API, IT_PASS, signIn } from './where.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

const b = await launch();
const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
await signIn(p, IT, IT_API, IT_PASS);
await p.waitForTimeout(2000);
await calm(p);

/* قاعده‌ها روی صفحهٔ واقعی‌اند؛ فقط چیزی لازم است که بگیردشان. */
const probe = async (html, sel, prop) => p.evaluate(({ html, sel, prop }) => {
  let host = document.getElementById('__inkProbe');
  if (!host) {
    host = document.createElement('div');
    host.id = '__inkProbe';
    host.style.cssText = 'position:fixed;left:-9999px;top:0;';
    document.body.appendChild(host);
  }
  host.innerHTML = html;
  const el = host.querySelector(sel);
  if (!el) return null;
  const read = () => getComputedStyle(el)[prop];
  const root = document.documentElement;
  const was = root.getAttribute('data-theme');
  root.setAttribute('data-theme', 'light');
  const light = read();
  root.setAttribute('data-theme', 'dark');
  const dark = read();
  if (was === null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', was);
  return { light, dark };
}, { html, sel, prop });

const CASES = [
  ['نرخِ بالا، رنگِ عدد', '<div class="rt-row up"><span class="rt-chg">x</span></div>', '.rt-chg', 'color'],
  ['نرخِ پایین، رنگِ عدد', '<div class="rt-row down"><span class="rt-chg">x</span></div>', '.rt-chg', 'color'],
  ['تأییدِ شبا', '<span class="ib-ok">x</span>', '.ib-ok', 'color'],
  ['شبای درست', '<span class="ib-yes">x</span>', '.ib-yes', 'color'],
  ['نسبتِ فشرده‌سازی', '<span class="zp-res-pct is-good">x</span>', '.zp-res-pct', 'color'],
  ['نشانِ تصویر در فشرده‌ساز', '<span class="zp-img">x</span>', '.zp-img', 'color'],
  ['نشانِ راهنمای خانهٔ پُر', '<div class="st-legend"><i class="is-full"></i></div>', 'i.is-full', 'backgroundColor'],
  ['خودِ خانهٔ پُر', '<span class="st-gc is-full">x</span>', '.st-gc', 'backgroundColor'],
  ['تیکِ خواندهٔ برنامهٔ درسی', '<span class="st-tick is-on">x</span>', '.st-tick', 'backgroundColor'],
];

console.log('===== رنگ باید بین روز و شب فرق کند =====');
for (const [name, html, sel, prop] of CASES) {
  const r = await probe(html, sel, prop);
  if (!r) { t(false, name + ' — عنصر ساخته نشد'); continue; }
  t(r.light !== r.dark, name, r.light + '  →  ' + r.dark);
}

/* و راهنما باید با خودِ خانه بخواند — نه لزوماً یکسان، ولی هر دو
   باید از روز به شب رفته باشند. */
console.log('\n===== راهنما و جدول هم‌زبان‌اند =====');
const leg = await probe('<div class="st-legend"><i class="is-full"></i></div>', 'i.is-full', 'backgroundColor');
const cell = await probe('<span class="st-gc is-full">x</span>', '.st-gc', 'backgroundColor');
t(leg && cell && leg.dark === cell.dark,
  'در شب، نشانِ راهنما همان رنگِ خانهٔ پُر است',
  leg && cell ? leg.dark + ' | ' + cell.dark : '—');

await p.evaluate(() => { const h = document.getElementById('__inkProbe'); if (h) h.remove(); });
await b.close();
console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
