/* ==================== خواندن و نوشتنِ zip، سمتِ سرور ====================
   فایلِ ورد و اکسل و پاورپوینت خودشان zip‌اند و برای کم‌کردنِ حجمشان
   باید بازشان کرد، عکسِ داخلشان را عوض کرد و دوباره بست.

   چرا با unzip و zip این کار را نمی‌کنیم: نامِ ورودی‌ها باید
   بیت‌به‌بیت همان بماند و ترتیب و روشِ فشرده‌سازی هم دستِ خودمان
   باشد. unzip نامِ غیرِانگلیسی را گاهی عوض می‌کند و zip هم پوشهٔ خالی
   و ترتیب را همان‌طور که گرفته برنمی‌گرداند. ورد به ارجاع‌های داخلیِ
   خودش حساس است و یک نامِ عوض‌شده یعنی فایلِ خراب، پس این‌جا خودمان
   می‌خوانیم و خودمان می‌نویسیم.

   ZIP64 را دست نمی‌زنیم: فایلِ آفیسِ معمولی هیچ‌وقت آن‌جا نمی‌رسد و
   نیمه‌کاره پشتیبانی‌کردنش از پشتیبانی‌نکردن بدتر است. */
import { inflateRawSync, deflateRawSync, crc32 } from 'node:zlib';

const u16 = (b, i) => b.readUInt16LE(i);
const u32 = (b, i) => b.readUInt32LE(i);

/* CRC32 خودِ zlib در نسخه‌های تازهٔ نود هست؛ اگر نبود، دستی. */
let crc = crc32;
if (typeof crc !== 'function') {
  const T = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    T[i] = c >>> 0;
  }
  crc = buf => {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) c = T[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  };
}

/* فهرستِ ورودی‌ها از «دفترِ مرکزی» خوانده می‌شود، نه از هدرِ خودِ هر
   ورودی: بعضی zip‌سازها اندازه را در هدر صفر می‌گذارند و بعدِ داده
   می‌نویسند. */
export function readZip(buf) {
  const lim = Math.max(0, buf.length - 66000);
  let end = -1;
  for (let i = buf.length - 22; i >= lim; i--) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x05 && buf[i + 3] === 0x06) {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  const n = u16(buf, end + 10), cdOff = u32(buf, end + 16);
  if (!n || n === 0xFFFF || cdOff === 0xFFFFFFFF) return null;

  const out = [];
  let p = cdOff;
  for (let k = 0; k < n; k++) {
    if (u32(buf, p) !== 0x02014b50) return null;
    const nl = u16(buf, p + 28), el = u16(buf, p + 30), cl = u16(buf, p + 32);
    const e = {
      name: buf.subarray(p + 46, p + 46 + nl).toString('utf8'),
      flags: u16(buf, p + 8),
      method: u16(buf, p + 10),
      time: u16(buf, p + 12),
      date: u16(buf, p + 14),
      csize: u32(buf, p + 20),
      usize: u32(buf, p + 24),
      lo: u32(buf, p + 42)
    };
    out.push(e);
    p += 46 + nl + el + cl;
  }

  for (const e of out) {
    if (u32(buf, e.lo) !== 0x04034b50) return null;
    const at = e.lo + 30 + u16(buf, e.lo + 26) + u16(buf, e.lo + 28);
    if (at + e.csize > buf.length) return null;
    const raw = buf.subarray(at, at + e.csize);
    if (e.method === 0) e.data = raw;
    else if (e.method === 8) {
      try { e.data = inflateRawSync(raw); } catch (err) { return null; }
    } else return null;          /* روشی که نمی‌شناسیم: کلِ فایل دست‌نخورده */
  }
  return out;
}

/* فایل‌هایی که از قبل فشرده‌اند دوباره فشرده نمی‌شوند: روی یک jpeg
   چند صدم درصد کم می‌کند و وقتِ CPU را می‌خورَد. */
const PACKED = /\.(jpe?g|png|gif|webp|avif|heic|mp3|m4a|aac|ogg|mp4|mkv|mov|avi|wmv|webm|zip|rar|7z|gz|xz|bz2|pdf|docx|xlsx|pptx)$/i;

export function writeZip(entries) {
  const locals = [], central = [];
  let off = 0;

  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const raw = e.data || Buffer.alloc(0);
    const c = crc(raw) >>> 0;
    let method = 0, body = raw;
    if (raw.length && !PACKED.test(e.name)) {
      const z = deflateRawSync(raw, { level: 9 });
      if (z.length < raw.length) { method = 8; body = z; }
    }

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(e.time || 0, 10);
    lh.writeUInt16LE(e.date || 0x21, 12);
    lh.writeUInt32LE(c, 14);
    lh.writeUInt32LE(body.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(name.length, 26);
    locals.push(lh, name, body);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(e.time || 0, 12);
    ch.writeUInt16LE(e.date || 0x21, 14);
    ch.writeUInt32LE(c, 16);
    ch.writeUInt32LE(body.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(name.length, 28);
    ch.writeUInt32LE(off, 42);
    central.push(ch, name);

    off += 30 + name.length + body.length;
  }

  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(off, 16);

  return Buffer.concat([Buffer.concat(locals), cd, end]);
}
