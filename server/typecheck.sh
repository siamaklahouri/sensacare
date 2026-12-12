#!/usr/bin/env bash
# ==================== بررسیِ نوعی ====================
# کدِ ماژول‌های src/ جاوااسکریپتِ بی‌نوع است و تنها تورِ ایمنی‌اش
# صد و سی فایلِ آزمونِ مرورگری است. آن‌ها رفتار را می‌گیرند، ولی
# «r.cpu» در برابر «r.c5» را نه — آن یکی فقط وقتی معلوم می‌شود که
# کسی آن مسیر را اجرا کند.
#
# tsc با checkJs همین را می‌گیرد، بی‌آن‌که یک خط کد عوض شود.
#
# ولی امروز صد و نود و شش خطا دارد و هیچ‌کدامشان باگ نیستند: حدسِ
# نوع روی اصطلاح‌های معمولِ جاوااسکریپت است (آرایه‌ای که tsc
# «string|number» می‌بیند و در زمانِ اجرا همیشه عدد است). پاک کردنِ
# همهٔ آن‌ها یعنی بازنویسیِ کدِ سالم برای راضی کردنِ ابزار.
#
# پس خطِ پایه: همین‌ها ثبت می‌شوند و فقط خطای *تازه* می‌افتد. یعنی
# از امروز هیچ خطای نوعیِ تازه‌ای بی‌صدا وارد نمی‌شود، بی‌آن‌که امروز
# چیزی بازنویسی شود.
#
#   bash server/typecheck.sh            سنجیدن
#   bash server/typecheck.sh --save     ثبتِ خطِ پایهٔ تازه
set -u
cd "$(dirname "$0")/.."
BASE="server/typecheck.baseline.txt"
TSC="node_modules/.bin/tsc"

[ -x "$TSC" ] || { echo "tsc نیست — «npm install» بزنید."; exit 0; }

# شماره خط و ستون در امضا نمی‌آید: افزودنِ یک خط به بالای فایل
# نباید کلِ خطِ پایه را عوض کند.
sig(){ sed -E 's/\(([0-9]+),([0-9]+)\)//' | grep -E 'error TS' | sort -u; }

now=$("$TSC" -p tsconfig.json 2>&1 | sig)

if [ "${1:-}" = "--save" ]; then
  printf '%s\n' "$now" > "$BASE"
  echo "خطِ پایه ثبت شد: $(printf '%s\n' "$now" | grep -c . ) امضا"
  exit 0
fi

[ -f "$BASE" ] || { echo "خطِ پایه نیست. یک بار «bash server/typecheck.sh --save» بزنید."; exit 1; }

new=$(comm -23 <(printf '%s\n' "$now") <(sort -u "$BASE"))
gone=$(comm -13 <(printf '%s\n' "$now") <(sort -u "$BASE"))

if [ -n "$gone" ]; then
  echo "— $(printf '%s\n' "$gone" | grep -c .) خطای قدیمی رفت. اگر عمدی بود، «--save» بزنید."
fi

if [ -n "$new" ]; then
  echo
  echo "⚠️  خطای نوعیِ تازه:"
  printf '%s\n' "$new" | sed 's/^/    /'
  echo
  echo "    اگر واقعاً باگ است، درستش کن. اگر حدسِ غلطِ tsc است و"
  echo "    کد سالم است، «bash server/typecheck.sh --save» بزن."
  exit 1
fi

echo "بی‌خطای نوعیِ تازه ($(printf '%s\n' "$now" | grep -c .) امضا در خطِ پایه)."
