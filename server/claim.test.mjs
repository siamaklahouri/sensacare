/* نگهبانِ «ادعا» خودش هم باید سنجیده شود.
   آزمونِ اصلیِ این فایل این است: همان باگِ واقعی را می‌گیرد یا نه. */
import { checkSql, schema } from './claim.mjs';

let ok = 0, bad = 0;
const t = (c, m, d) => { console.log((c ? '   ok  ' : '   BAD ') + ' ' + m + (d !== undefined ? '  — ' + d : '')); c ? ok++ : bad++; };

console.log('===== شما =====');
const S = schema();
t(S.size > 40, 'شمای کامل خوانده شد', S.size + ' جدول');
t(S.get('planners') && S.get('planners').has('cfg'),
  'ستونِ cfg در planners دیده می‌شود — تعریفِ قلابیِ یک آزمون آن را نپوشانده',
  [...(S.get('planners') || [])].join(','));
t(S.get('shared_boxes') && S.get('shared_boxes').has('org'),
  'ستونی که فقط در کد با ALTER ساخته می‌شود هم دیده می‌شود');
t(S.get('chat_msgs') && S.get('chat_msgs').has('body'),
  'جدولی که داخلِ رشتهٔ جاوااسکریپت ساخته می‌شود هم دیده می‌شود');

console.log('===== مخزنِ امروز =====');
const now = checkSql();
t(now.bad.length === 0, 'هیچ پرس‌وجویی به ستونِ ناموجود ارجاع نمی‌دهد',
  now.bad.length ? now.bad[0] : now.seen.checked + ' پرس‌وجوی ثابت');

console.log('===== همان باگِ واقعی =====');
/* این دقیقاً پرس‌وجویی است که نوشتم و بی‌صدا خطا می‌داد: «disabled»
   ستونِ planners نیست، داخلِ cfg است. نتیجه‌اش این بود که پیش‌آزمایشِ
   استقرار بدونِ آزمودنِ حتی یک کارتابل سبز می‌گفت. */
const hit = checkSql({ extra: [['(آزمون)', "SELECT slug, disabled FROM planners"]] });
t(hit.bad.some(b => /disabled/.test(b) && /planners/.test(b)),
  'SELECT slug, disabled FROM planners گرفته می‌شود', hit.bad.find(b => /disabled/.test(b)));

const upd = checkSql({ extra: [['(آزمون)', "UPDATE planners SET disabled = 1"]] });
t(upd.bad.some(b => /UPDATE planners SET disabled/.test(b)), 'UPDATEِ ستونِ ناموجود هم');

const ins = checkSql({ extra: [['(آزمون)', "INSERT INTO planners(slug,disabled) VALUES(?,?)"]] });
t(ins.bad.some(b => /disabled/.test(b)), 'INSERTِ ستونِ ناموجود هم');

console.log('===== چیزی که نباید بگیرد =====');
const good = checkSql({ extra: [['(آزمون)', "SELECT slug, cfg FROM planners"]] });
t(good.bad.length === 0, 'پرس‌وجوی سالم را خطا نمی‌شمارد');

const dyn = checkSql({ extra: [['(آزمون)', 'SELECT id, ' + '${col}' + ' FROM planners']] });
t(dyn.bad.length === 0,
  'پرس‌وجویی که نامِ ستونش سرِ اجرا ساخته می‌شود را حدس نمی‌زند');

const star = checkSql({ extra: [['(آزمون)', "SELECT * FROM planners"]] });
t(star.bad.length === 0, 'و ستاره را هم');

console.log('\n' + (bad ? 'BAD ' + bad : 'همه خوب') + '  —  ' + ok + ' ok, ' + bad + ' bad');
process.exit(bad ? 1 : 0);
