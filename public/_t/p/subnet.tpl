/* ==================== محاسبهٔ زیرشبکه ====================
   کارِ هر روز است و هر بار آدم سراغِ یک سایتِ خارجی می‌رود: این
   آی‌پی در کدام شبکه است، اولین و آخرین هاستش چیست، برادکستش کدام
   است، و آیا این دو آی‌پی اصلاً هم‌شبکه‌اند؟

   دو تصمیم:

   یک) یک کادر، نه شش تا. «192.168.1.10/24» و «192.168.1.10
   255.255.255.0» و حتی «192.168.1.10» (که ۲۴ فرض می‌شود) هر سه
   خوانده می‌شوند. فرمی با شش خانه برای کاری که یک خط نوشتن دارد،
   خودش کُندتر از ماشین‌حسابِ آنلاین است.

   دو) همه‌چیز در خودِ مرورگر حساب می‌شود؛ هیچ درخواستی به جایی
   نمی‌رود. نشانیِ شبکهٔ داخلیِ شرکت چیزی نیست که به سایتِ کسِ دیگری
   فرستاده شود. */
window.SUBNET = (function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  function faNum(n) { try { return fa(n); } catch (e) { return String(n); } }

  /* رقمِ فارسی را هم می‌پذیریم: کیبوردِ فارسی روشن است و کسی حواسش
     نیست. */
  function en(s) {
    return String(s == null ? '' : s)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  function toLong(ip) {
    var p = String(ip).split('.');
    if (p.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) {
      var v = p[i].trim();
      if (!/^\d{1,3}$/.test(v)) return null;
      var x = parseInt(v, 10);
      if (!(x >= 0 && x <= 255)) return null;
      n = n * 256 + x;
    }
    return n;
  }

  function toIp(n) {
    n = n >>> 0;
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  }

  /* ماسک به شکلِ نقطه‌دار → طولِ پیشوند، و فقط اگر ماسکِ درستی باشد
     (یک‌ها پشتِ سرِ هم). 255.0.255.0 ماسک نیست. */
  function maskLen(m) {
    var n = toLong(m);
    if (n === null) return null;
    var s = (n >>> 0).toString(2).padStart(32, '0');
    if (!/^1*0*$/.test(s)) return null;
    return s.indexOf('0') < 0 ? 32 : s.indexOf('0');
  }

  function parse(txt) {
    var t = en(txt).trim().replace(/[,\s]+/g, ' ');
    if (!t) return null;
    var ip = null, len = null, parts;
    if (t.indexOf('/') > 0) {
      parts = t.split('/');
      ip = parts[0].trim();
      var tail = (parts[1] || '').trim();
      if (/^\d{1,2}$/.test(tail)) len = parseInt(tail, 10);
      else len = maskLen(tail);
    } else {
      parts = t.split(' ');
      ip = parts[0];
      if (parts.length > 1) {
        len = /^\d{1,2}$/.test(parts[1]) ? parseInt(parts[1], 10) : maskLen(parts[1]);
      } else {
        len = 24;      /* متداول‌ترین حالت در شبکهٔ یک شرکت */
      }
    }
    var n = toLong(ip);
    if (n === null || len === null || !(len >= 0 && len <= 32)) return null;
    return { ip: n, len: len };
  }

  function calc(a) {
    var mask = a.len === 0 ? 0 : (0xFFFFFFFF << (32 - a.len)) >>> 0;
    var net = (a.ip & mask) >>> 0;
    var bcast = (net | (~mask >>> 0)) >>> 0;
    var size = Math.pow(2, 32 - a.len);
    var hosts = a.len >= 31 ? (a.len === 32 ? 1 : 2) : size - 2;
    return {
      len: a.len, mask: mask, net: net, bcast: bcast,
      first: a.len >= 31 ? net : net + 1,
      last: a.len >= 31 ? bcast : bcast - 1,
      size: size, hosts: hosts,
      wild: (~mask) >>> 0,
      priv: isPrivate(net)
    };
  }

  function isPrivate(n) {
    return (n >>> 24) === 10 ||
           ((n >>> 20) === 0xAC1) ||                 /* 172.16/12 */
           ((n >>> 16) === 0xC0A8) ||                /* 192.168/16 */
           ((n >>> 24) === 127);
  }

  function row(k, v, ltr) {
    return '<tr><td class="sn-k">' + k + '</td><td class="sn-v' +
      (ltr ? ' is-ltr' : '') + '">' + v + '</td></tr>';
  }

  function show(txt) {
    var box = $('snOut');
    if (!box) return;
    var a = parse(txt);
    if (!a) {
      box.innerHTML = '<div class="sn-bad">نشانی خوانده نشد. مثال: ' +
        '<b dir="ltr">192.168.1.10/24</b> یا <b dir="ltr">192.168.1.10 255.255.255.0</b></div>';
      return;
    }
    var c = calc(a);
    box.innerHTML =
      '<table class="sn-t"><tbody>' +
      row('نشانیِ شبکه', '<b>' + toIp(c.net) + '/' + faNum(c.len) + '</b>', true) +
      row('ماسک', toIp(c.mask), true) +
      row('وایلدکارد', toIp(c.wild), true) +
      row('اولین هاست', toIp(c.first), true) +
      row('آخرین هاست', toIp(c.last), true) +
      row('برادکست', c.len >= 31 ? '—' : toIp(c.bcast), true) +
      row('تعدادِ هاستِ قابلِ استفاده', faNum(c.hosts)) +
      row('کلِ نشانی‌ها', faNum(c.size)) +
      row('نوع', c.priv ? 'داخلی (private)' : 'عمومی (public)') +
      '</tbody></table>';
  }

  /* دو نشانی، یک شبکه؟ سؤالِ همیشگیِ وقتی چیزی به چیزی وصل نمی‌شود. */
  function same() {
    var out = $('snSameOut');
    if (!out) return;
    var a = parse(($('snA') || {}).value || '');
    var bRaw = en((($('snB') || {}).value || '')).trim();
    if (!a || !bRaw) { out.textContent = ''; return; }
    var b = toLong(bRaw.split('/')[0].trim());
    if (b === null) { out.innerHTML = '<span class="sn-no">نشانیِ دوم خوانده نشد</span>'; return; }
    var c = calc(a);
    var ok = ((b & c.mask) >>> 0) === c.net;
    out.innerHTML = ok
      ? '<span class="sn-yes">✓ هم‌شبکه‌اند — بی‌واسطه به هم می‌رسند</span>'
      : '<span class="sn-no">✕ هم‌شبکه نیستند — بینشان روتر لازم است (شبکهٔ دوم: ' +
        toIp((b & c.mask) >>> 0) + '/' + faNum(c.len) + ')</span>';
  }

  function go() {
    var el = $('snA');
    show(el ? el.value : '');
    same();
  }

  var wired = false;
  function wire() {
    if (wired) return;
    var a = $('snA'), b = $('snB'), go1 = $('snGo');
    if (!a) return;
    [a, b].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', go);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); go(); }
      });
    });
    if (go1) go1.addEventListener('click', go);
    wired = true;
    go();
  }

  return { wire: wire, parse: parse, calc: calc, toIp: toIp };
})();

try {
  if (document.getElementById('snA')) SUBNET.wire();
} catch (e) { console.error('[زیرشبکه]', e); }
