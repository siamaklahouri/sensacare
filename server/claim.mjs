#!/usr/bin/env node
/* ==================== نگهبانِ «ادعا» ====================
   این فایل بعد از یک الگوی تکرارشونده نوشته شد: کدی نوشته می‌شد که
   به شمایی ارجاع می‌داد که وجود نداشت، و چون پرس‌وجو بی‌صدا خطا
   می‌داد، هیچ آزمونی نمی‌گرفتش. نمونهٔ واقعی‌اش:

       SELECT slug, disabled FROM planners

   ستونِ «disabled» اصلاً ستون نیست؛ داخلِ cfg نشسته. نتیجه: فهرست
   خالی می‌شد و پیش‌آزمایشِ استقرار بدونِ آزمودنِ حتی یک کارتابل سبز
   می‌گفت.

   پس این‌جا هر پرس‌وجوی ثابتی که در مخزن نوشته شده با شمای واقعیِ
   schema.sql و migrations.sql سنجیده می‌شود. فقط پرس‌وجوهای ثابت —
   هر چیزی که داخلش ${...} یا + دارد رد می‌شود، چون نامِ ستونش سرِ
   اجرا ساخته می‌شود و این‌جا دانستنی نیست. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const R = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ---------- شما ---------- */
/* توضیحِ SQL باید پیش از تجزیه برود: «status TEXT DEFAULT 'new', --
   new | paid» یعنی تکهٔ بعدی با «--» شروع می‌شود و نامِ ستونِ بعدی
   گم می‌شود. نسخهٔ قبلِ همین نگهبان سرِ همین، slug و updated را
   «نبود» اعلام کرد. */
const noComments = s => s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

export function schema() {
  let sql = '';
  for (const f of ['schema.sql', 'migrations.sql'])
    if (fs.existsSync(path.join(ROOT, f))) sql += '\n' + R(f);
  sql = noComments(sql);

  /* ستونِ این مخزن فقط در SQL نیست. migrations.sql هر بار استقرار
     دوباره اجرا می‌شود و «ADD COLUMN» بارِ دوم خطا می‌دهد، پس خیلی
     از ستون‌ها را خودِ کد سرِ کار می‌سازد:

         ALTER TABLE shared_boxes ADD COLUMN org TEXT ...   (src/shared.js)

     شمای واقعی یعنی مجموعِ هر سه. */
  for (const f of ['src', 'server']) {
    for (const file of fs.readdirSync(path.join(ROOT, f)))
      if (/\.(js|mjs)$/.test(file)) sql += '\n' + noComments(R(f + '/' + file));
  }


  const tables = new Map();
  /* پرانتزها را می‌شماریم و بدنه را با کاماهای سطحِ صفر می‌شکنیم —
     نه خط‌به‌خط. اولین نسخهٔ همین نگهبان خط‌به‌خط می‌خواند و چون شما
     چند ستون را در یک خط می‌نویسد («id TEXT PRIMARY KEY, name TEXT,
     sub TEXT»)، سی‌ودو ستونِ سالم را «نبود» اعلام کرد. */
  const head = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["'`[]?([A-Za-z_][\w]*)["'`\]]?\s*\(/gi;
  let h;
  while ((h = head.exec(sql))) {
    let i = head.lastIndex, depth = 1;
    while (i < sql.length && depth > 0) {
      if (sql[i] === '(') depth++;
      else if (sql[i] === ')') depth--;
      i++;
    }
    const body = sql.slice(head.lastIndex, i - 1);
    const parts = [];
    let cur = '', d = 0;
    for (const ch of body) {
      if (ch === '(') d++;
      else if (ch === ')') d--;
      if (ch === ',' && d === 0) { parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    parts.push(cur);
    const cols = new Set();
    for (const raw of parts) {
      const t = raw.trim();
      if (!t || /^(PRIMARY|UNIQUE|FOREIGN|CHECK|CONSTRAINT)\b/i.test(t)) continue;
      const c = t.match(/^["'`[]?([A-Za-z_][\w]*)["'`\]]?\b/);
      if (c) cols.add(c[1].toLowerCase());
    }
    /* یکی می‌شوند، جای هم را نمی‌گیرند: یک آزمون جدولِ «planners» را
       با دو ستونِ قلابی می‌سازد و اگر تعریفِ آخر برنده شود، شمای
       واقعی را می‌پوشاند. */
    const key = h[1].toLowerCase();
    if (!tables.has(key)) tables.set(key, new Set());
    for (const c of cols) tables.get(key).add(c);
  }

  /* ALTER TABLE نام ADD COLUMN ستون */
  let m;
  const alt = /ALTER\s+TABLE\s+["'`[]?([A-Za-z_][\w]*)["'`\]]?\s+ADD\s+(?:COLUMN\s+)?["'`[]?([A-Za-z_][\w]*)/gi;
  while ((m = alt.exec(sql))) {
    const t = m[1].toLowerCase();
    if (!tables.has(t)) tables.set(t, new Set());
    tables.get(t).add(m[2].toLowerCase());
  }
  return tables;
}

/* ---------- فایل‌هایی که پرس‌وجو دارند ---------- */
function files() {
  const out = [];
  const walk = d => {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const rel = d + '/' + e.name;
      if (e.isDirectory()) { if (!/node_modules|\.git/.test(e.name)) walk(rel); continue; }
      /* خودِ نگهبان و آزمونش پرس‌وجوی غلط را عمداً به‌عنوان نمونه
         در خود دارند؛ اگر بخوانیمشان، نگهبان به خودش گیر می‌دهد. */
      if (e.name === 'claim.mjs' || e.name === 'claim.test.mjs') continue;
      if (/\.(js|mjs|sh)$/.test(e.name)) out.push(rel.replace(/^\.\//, ''));
    }
  };
  walk('src'); walk('server');
  return out;
}

const SKIP_TABLE = new Set(['sqlite_master', 'pragma_table_info']);

/* ---------- سنجش ---------- */
export function checkSql(opts) {
  const tables = schema();
  const extra = (opts && opts.extra) || [];
  const bad = [];
  const seen = { q: 0, checked: 0 };

  const dyn = s => /[$`+]|\{\{/.test(s);

  /* توضیحِ خودِ فایل را نخوان. یک پرس‌وجوی غلط که به‌عنوان نمونه در
     توضیحی نوشته شده، باگ نیست — و اگر بخوانیمش، نگهبان به توضیحِ
     همان باگی گیر می‌دهد که خودش جلویش را می‌گیرد. (پرس‌وجویی هم که
     داخلِ کدِ کامنت‌شده باشد اجرا نمی‌شود، پس خواندنش فایده ندارد.) */
  const bare = (f, src) => src.split('\n').filter(l => {
    const t = l.trim();
    if (f.endsWith('.sh')) return !t.startsWith('#');
    return !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*');
  }).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');

  const sources = files().map(f => [f, bare(f, R(f))]).concat(extra);
  for (const [f, src] of sources) {

    /* SELECT ستون‌ها FROM جدول */
    const sel = /SELECT\s+(?:DISTINCT\s+|ALL\s+)?([A-Za-z_][\w\s,*()]*?)\s+FROM\s+([A-Za-z_][\w]*)/gi;
    let m;
    while ((m = sel.exec(src))) {
      seen.q++;
      const tbl = m[2].toLowerCase();
      if (SKIP_TABLE.has(tbl) || !tables.has(tbl)) continue;
      if (dyn(m[1])) continue;
      seen.checked++;
      for (const raw of m[1].split(',')) {
        const c = raw.trim().toLowerCase();
        if (!c || c === '*' || /[()]/.test(c)) continue;
        const name = c.split(/\s+as\s+|\s+/)[0].replace(/^.*\./, '');
        if (!tables.get(tbl).has(name))
          bad.push(f + ': SELECT … ' + name + ' … FROM ' + tbl + ' — چنین ستونی نیست');
      }
    }

    /* UPDATE جدول SET ستون= */
    const upd = /UPDATE\s+([A-Za-z_][\w]*)\s+SET\s+([A-Za-z_][\w]*)\s*=/gi;
    while ((m = upd.exec(src))) {
      const tbl = m[1].toLowerCase();
      if (SKIP_TABLE.has(tbl) || !tables.has(tbl)) continue;
      seen.q++; seen.checked++;
      if (!tables.get(tbl).has(m[2].toLowerCase()))
        bad.push(f + ': UPDATE ' + tbl + ' SET ' + m[2] + ' — چنین ستونی نیست');
    }

    /* INSERT INTO جدول(ستون‌ها) */
    const ins = /INSERT(?:\s+OR\s+\w+)?\s+INTO\s+([A-Za-z_][\w]*)\s*\(([^)]*)\)/gi;
    while ((m = ins.exec(src))) {
      const tbl = m[1].toLowerCase();
      if (SKIP_TABLE.has(tbl) || !tables.has(tbl)) continue;
      seen.q++;
      if (dyn(m[2])) continue;
      seen.checked++;
      for (const raw of m[2].split(',')) {
        const name = raw.trim().toLowerCase().replace(/["'`[\]]/g, '');
        if (!name) continue;
        if (!tables.get(tbl).has(name))
          bad.push(f + ': INSERT INTO ' + tbl + '(… ' + name + ' …) — چنین ستونی نیست');
      }
    }
  }
  return { bad, seen, tables: tables.size };
}

if (process.argv[1] && process.argv[1].endsWith('claim.mjs')) {
  const r = checkSql();
  const G = '\x1b[32m', B = '\x1b[31m', Z = '\x1b[0m';
  if (r.bad.length) {
    for (const b of r.bad) console.log(B + 'BAD ' + Z + ' ' + b);
    console.log('\n' + B + 'پرس‌وجویی به ستونی ارجاع می‌دهد که در شما نیست.' + Z);
    process.exit(1);
  }
  console.log(G + 'ok' + Z + '   هر ستونی که پرس‌وجوها نام می‌برند در شما هست  — ' +
    r.seen.checked + ' پرس‌وجوی ثابت، ' + r.tables + ' جدول');
}
