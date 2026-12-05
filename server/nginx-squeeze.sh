#!/usr/bin/env bash
# سقفِ آپلود را درست می‌کند: فقط برای مسیرِ فشرده‌سازی، نه کلِ سایت.
#
#   bash /opt/sltech/app/server/nginx-squeeze.sh
#
# چرا این اسکریپت، و نه کپی‌کردنِ server/nginx-sltech.conf روی فایلِ
# زنده: فایلِ زندهٔ سرور ممکن است با مخزن فرق کرده باشد — مسیرِ
# گواهیِ TLS، یک دامنهٔ تازه، چیزی که certbot دست‌کاری کرده. کپیِ
# کامل آن‌ها را می‌برد و سایت بالا نمی‌آید. پس فقط همان دو چیز عوض
# می‌شود و بقیهٔ فایل دست‌نخورده می‌ماند.
#
# چه می‌کند:
#   ۱) اگر سقف و مهلتِ کلِ سایت را دستی بالا برده‌ای (۱۶۰ مگابایت /
#      ۹۰۰ ثانیه)، برشان می‌گرداند به ۲۵ مگابایت و ۱۲۰ ثانیه. سقفِ
#      باز برای کلِ سایت یعنی هر کسی از هر مسیری می‌تواند دیسک را
#      پر کند.
#   ۲) یک بلوک برای «‎/api/<کارتابل>/squeeze» اضافه می‌کند با سقفِ
#      ۱۶۰ مگابایت، مهلتِ پانزده دقیقه، و ردکردنِ مستقیمِ بدنه
#      به‌جای جمع‌کردنش روی دیسکِ nginx.
#   ۳) «nginx -t» می‌گیرد. اگر نخواند، فایلِ قبلی را برمی‌گرداند و
#      هیچ‌چیز عوض نمی‌شود.
#
# دوباره اجرا کردنش بی‌خطر است: اگر بلوک از قبل باشد، دست نمی‌زند.
set -u

CONF="${1:-/etc/nginx/sites-available/sltech}"

say() { printf '%s\n' "$*"; }
die() { printf '\n✗ %s\n' "$*" >&2; exit 1; }

[ -f "$CONF" ] || die "فایلِ nginx پیدا نشد: $CONF
اگر جای دیگری است، مسیرش را بده:  bash $0 /path/to/conf"
command -v nginx >/dev/null 2>&1 || die "nginx روی این ماشین نیست."
command -v python3 >/dev/null 2>&1 || die "python3 لازم است و نیست."

BAK="$CONF.bak-$(date +%Y%m%d-%H%M%S)"
cp -p "$CONF" "$BAK" || die "نسخهٔ پشتیبان ساخته نشد."
say "پشتیبان: $BAK"

python3 - "$CONF" <<'PY'
import re, sys

path = sys.argv[1]
src = open(path, encoding='utf-8').read()
lines = src.split('\n')

SQ = re.compile(r'^\s*location\s+~\s+\^/api/\[\^/\]\+/squeeze\$')

# ---------- کجا داخلِ بلوکِ فشرده‌سازی هستیم ----------
inside, depth, has_block = [], 0, False
for ln in lines:
    if SQ.search(ln):
        has_block = True
        inside.append(True)
        depth = 1 + ln.count('{') - ln.count('}') - 1
        depth = ln.count('{') - ln.count('}')
        continue
    if depth > 0:
        inside.append(True)
        depth += ln.count('{') - ln.count('}')
    else:
        inside.append(False)
inside.insert(0, False) if len(inside) < len(lines) else None
while len(inside) < len(lines):
    inside.append(False)

# ---------- یک: سقفِ کلِ سایت برگردد سرِ جایش ----------
back = 0
for i, ln in enumerate(lines):
    if inside[i]:
        continue
    new = ln
    new = re.sub(r'(client_max_body_size\s+)160m\s*;', r'\g<1>25m;', new)
    new = re.sub(r'(proxy_read_timeout\s+)900s\s*;', r'\g<1>120s;', new)
    new = re.sub(r'(proxy_send_timeout\s+)900s\s*;', r'\g<1>120s;', new)
    if new != ln:
        lines[i] = new
        back += 1

# ---------- دو: بلوک، اگر نیست ----------
BLOCK = '''    # فشرده‌سازیِ فایل، و فقط همین یک مسیر.
    #
    # سقفِ بیست‌وپنج مگابایتیِ بالا برای کلِ سایت درست است: جایی جز
    # این‌جا فایلِ بزرگ بالا نمی‌رود. ولی این‌جا کاربر یک وردِ
    # نودمگابایتی می‌دهد تا کوچکش کنیم، و nginx پیش از آن‌که بایتی
    # برسد ۴۱۳ می‌داد.
    #
    # «~» یعنی این بلوک بر «location /» می‌چربد، پس هدرهای پراکسی
    # باید دوباره نوشته شوند؛ ارث نمی‌رسند.
    location ~ ^/api/[^/]+/squeeze$ {
        client_max_body_size 160m;
        proxy_read_timeout 900s;
        proxy_send_timeout 900s;
        proxy_request_buffering off;

        proxy_pass PROXYTARGET;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection        "";
    }
'''

added = False
if not has_block:
    # «location /»ی که واقعاً پراکسی می‌کند، نه آن یکی که ۳۰۱ می‌دهد.
    spot, target = -1, ''
    for i, ln in enumerate(lines):
        if not re.match(r'^\s*location\s+/\s*\{', ln):
            continue
        look = '\n'.join(lines[i:i + 14])
        m = re.search(r'proxy_pass\s+([^;]+);', look)
        if m:
            spot, target = i, m.group(1).strip()
            break
    if spot < 0:
        print('NOSPOT')
        sys.exit(3)
    lines.insert(spot, BLOCK.replace('PROXYTARGET', target))
    added = True

open(path, 'w', encoding='utf-8').write('\n'.join(lines))
print('BACK=%d ADDED=%d HAD=%d' % (back, 1 if added else 0, 1 if has_block else 0))
PY
rc=$?

if [ "$rc" = "3" ]; then
  cp -p "$BAK" "$CONF"
  die "جای مناسبی برای بلوک پیدا نشد (هیچ «location /»ی با proxy_pass نبود).
فایل دست‌نخورده ماند."
fi
[ "$rc" = "0" ] || { cp -p "$BAK" "$CONF"; die "ویرایش انجام نشد. فایل برگردانده شد."; }

say ""
say "آزمونِ nginx…"
if nginx -t; then
  say ""
  if systemctl reload nginx 2>/dev/null; then
    say "✓ انجام شد و nginx دوباره خوانده شد."
  else
    say "✓ فایل درست است. خودت nginx را reload کن:  systemctl reload nginx"
  fi
  say ""
  say "سقفِ کلِ سایت:"
  grep -n "client_max_body_size" "$CONF" | sed 's/^/   /'
else
  cp -p "$BAK" "$CONF"
  die "nginx فایلِ تازه را نپذیرفت. فایلِ قبلی برگردانده شد و چیزی عوض نشد."
fi
