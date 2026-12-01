#!/usr/bin/env bash
# نصبِ ابزارهای فشرده‌سازی روی سرورِ کارتابل.
#
# یک بار اجرا می‌شود و تمام. تا وقتی این‌ها نباشند، بخشِ «فشرده‌ساز
# فایل» همان کارِ کم‌جانِ داخلِ مرورگر را می‌کند و حجمِ فایلِ ورد و
# PDF را کم نمی‌کند.
#
#   bash /opt/sltech/app/server/squeeze-tools.sh
#
# چه نصب می‌شود و چرا:
#   ghostscript  — PDF را بازنویسی می‌کند و تصویرهایش را سبک، بی‌آنکه
#                  متن و فونت و قابلیتِ جست‌وجو را از بین ببرد.
#   imagemagick  — عکس، و عکس‌های داخلِ فایلِ ورد و اکسل و پاورپوینت.
#   libreoffice  — فقط برای emf و wmf، یعنی عکسی که از خودِ آفیس کپی
#                  شده. سنگین‌ترینشان است (حدود ۴۰۰ مگابایت)؛ اگر جا
#                  نداری با NO_OFFICE=1 ردش کن.
#   ffmpeg       — ویدیو. با NO_VIDEO=1 رد می‌شود.
set -u

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }

PKGS="ghostscript imagemagick"
[ "${NO_OFFICE:-0}" = "1" ] || PKGS="$PKGS libreoffice-core libreoffice-draw"
[ "${NO_VIDEO:-0}" = "1" ]  || PKGS="$PKGS ffmpeg"

say "نصب: $PKGS"
if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq || true
  # shellcheck disable=SC2086
  apt-get install -y --no-install-recommends $PKGS
elif command -v dnf >/dev/null 2>&1; then
  # shellcheck disable=SC2086
  dnf install -y $PKGS
elif command -v yum >/dev/null 2>&1; then
  # shellcheck disable=SC2086
  yum install -y $PKGS
else
  echo "مدیرِ بسته‌ای پیدا نشد. دستی نصب کن: $PKGS"
  exit 1
fi

say "بررسی"
ok=1
for c in gs convert soffice ffmpeg; do
  if command -v "$c" >/dev/null 2>&1; then
    printf '  ✓ %-10s %s\n' "$c" "$(command -v "$c")"
  else
    printf '  ✗ %-10s نیست\n' "$c"
    [ "$c" = "soffice" ] && [ "${NO_OFFICE:-0}" = "1" ] && continue
    [ "$c" = "ffmpeg" ] && [ "${NO_VIDEO:-0}" = "1" ] && continue
    ok=0
  fi
done

# ImageMagick روی اوبونتو PDF را به‌خاطرِ یک آسیب‌پذیریِ قدیمیِ
# Ghostscript بسته نگه می‌دارد. ما PDF را با خودِ gs می‌دهیم، نه با
# ImageMagick، پس این بسته‌بودن مشکلی نیست و بازش نمی‌کنیم.

say "راه‌اندازیِ دوبارهٔ سرویس"
if command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet sltech; then
  systemctl restart sltech && echo "  ✓ sltech دوباره راه افتاد"
else
  echo "  — سرویس خودش را دوباره راه بینداز"
fi

if [ "$ok" = "1" ]; then
  say "آماده است. بخشِ فشرده‌ساز از این به بعد کارِ اصلی را روی سرور می‌کند."
else
  say "بعضی ابزارها نصب نشدند؛ همان‌ها کار نمی‌کنند و بقیه کار می‌کنند."
  exit 1
fi
