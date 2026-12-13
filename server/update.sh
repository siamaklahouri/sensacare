#!/bin/bash
# ==================== به‌روز کردنِ سرور ====================
# کدِ تازه را می‌گیرد، سرویس را دوباره بالا می‌آورد و می‌سنجد که
# واقعاً جواب می‌دهد. روی سرور، با کاربرِ root:
#
#   bash /opt/sltech/app/server/update.sh
#
# چرا جدا از go.sh؟ چون go.sh برای دورانِ جابه‌جاییِ دامنه نوشته شده
# بود و مرحلهٔ یکش کرونِ پشتیبان را خاموش می‌کند. آن کار همان موقع
# درست بود و حالا نیست — کسی که فقط می‌خواهد کدِ تازه را بیاورد،
# نباید مجبور باشد یادش بماند که آن خط را رد کند.
#
# «set -e» عمداً نیست: یک بار جلسهٔ SSH را بست. هر قدم خودش بررسی
# می‌شود و با پیامِ روشن می‌ایستد.

# این دو را می‌شود از بیرون داد تا بشود اسکریپت را جای دیگری هم آزمود
APP=${APP:-/opt/sltech/app}
PORT=${PORT:-8787}

# سه حالت:
#   bash server/update.sh            به‌روزرسانیِ معمولی
#   bash server/update.sh --try      نسخهٔ تازه را جدا بالا می‌آورد و
#                                    می‌سنجد، بی‌آن‌که تولید را دست بزند
#   bash server/update.sh --back     برگشت به آخرین نسخه‌ای که سالم بالا آمد
MODE=""
case "${1:-}" in
  --try|--back) MODE="$1" ;;
  "")           MODE="" ;;
  *) echo "حالتِ ناشناخته: $1  (--try یا --back یا هیچ)"; exit 2 ;;
esac

# دفترِ نسخه‌های سالم. هر استقرار که تا آخر برود این‌جا ثبت می‌شود،
# پس «--back» می‌داند به کجا برگردد — نه به کامیتِ قبلی، که ممکن است
# خودش خراب بوده باشد، بلکه به آخرین نسخه‌ای که واقعاً جواب داد.
GOOD="$APP/.deploy-good"
PORT_TRY=${PORT_TRY:-8799}

say()  { printf '\n\033[1m== %s\033[0m\n' "$*"; }
ok()   { printf '   \033[32mok\033[0m   %s\n' "$*"; }
bad()  { printf '   \033[31mBAD\033[0m  %s\n' "$*"; }
die()  { printf '\n\033[31m%s\033[0m\n\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "با کاربرِ root اجرا کن."
[ -d "$APP/.git" ] || die "برنامه در $APP نیست."

# ==================== پیش‌آزمایش ====================
# استقرار مستقیم روی تولید است و تنها چیزی که پیش از آن اجرا می‌شود
# نگهبانِ قالب‌هاست. او «صفحه بالا نمی‌آید» را می‌گیرد، ولی رفتار را
# نه — و روی دادهٔ واقعی چیزهایی پیدا می‌شود که روی دادهٔ آزمون نه.
#
# «--try» کدِ تازه را در یک پوشهٔ جدا، روی پورتی جدا، با یک «کپیِ»
# دیتابیسِ واقعی بالا می‌آورد و می‌سنجد. تولید حتی لمس نمی‌شود:
# نه سرویسش ری‌استارت می‌شود، نه دیتابیسش باز می‌شود برای نوشتن.
if [ "$MODE" = "--try" ]; then
  say "پیش‌آزمایش — تولید دست نمی‌خورد"
  TRYDIR=${TRYDIR:-/tmp/sltech-try}
  SRCDB=${DB_FILE:-/var/lib/sltech/sltech.db}
  [ -f "$SRCDB" ] || die "دیتابیس پیدا نشد: $SRCDB  (با DB_FILE=... بدهید)"

  rm -rf "$TRYDIR"; mkdir -p "$TRYDIR"
  git -C "$APP" fetch --quiet origin || die "fetch نشد."
  BR=$(git -C "$APP" rev-parse --abbrev-ref HEAD)
  git clone --quiet --shared --branch "$BR" "$APP" "$TRYDIR/app" || die "کلونِ محلی نشد."
  git -C "$TRYDIR/app" reset --quiet --hard "origin/$BR" || die "رفتن روی نسخهٔ تازه نشد."
  echo "   نسخهٔ آزمایشی: $(git -C "$TRYDIR/app" log --oneline -1)"

  # کپیِ امنِ دیتابیسِ زنده. «.backup» قفل را رعایت می‌کند؛ cp ساده
  # وسطِ یک نوشتن، فایلِ نیمه‌کاره می‌دهد.
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$SRCDB" ".backup '$TRYDIR/t.db'" || die "کپیِ دیتابیس نشد."
  else
    cp "$SRCDB" "$TRYDIR/t.db" || die "کپیِ دیتابیس نشد."
  fi
  ok "کپیِ دیتابیس ($(du -h "$TRYDIR/t.db" | cut -f1))"

  (cd "$TRYDIR/app" && npm install --omit=dev --no-audit --no-fund) >/dev/null 2>&1 \
    || die "npm install در نسخهٔ آزمایشی نشد."

  if (cd "$TRYDIR/app" && node server/tplcheck.mjs); then ok "قالب‌ها سالم‌اند"
  else die "قالب‌ها خراب‌اند — همین‌جا بایست، تولید دست‌نخورده است."; fi

  if (cd "$TRYDIR/app" && node server/claim.mjs >/dev/null); then ok "پرس‌وجوها با شما می‌خوانند"
  else die "پرس‌وجویی به ستونی ارجاع می‌دهد که نیست — همین‌جا بایست."; fi

  (cd "$TRYDIR/app" && node server/migrate.js) >/dev/null 2>&1 \
    && ok "مهاجرت‌ها روی کپی اجرا شدند" \
    || bad "مهاجرت‌ها روی کپی نگرفتند — پیش از استقرار نگاهش کن"

  cat > "$TRYDIR/env" <<EOT
PORT=$PORT_TRY
BIND=127.0.0.1
DB_FILE=$TRYDIR/t.db
PANEL_HOST=sltech.ir
SHOP_HOST=sensacare.ir
PUSH_OFF=1
EOT
  # هر سه ورودی/خروجی بسته می‌شود، نه فقط دوتا. وگرنه سرورِ آزمایشی
  # لولهٔ خروجیِ همین اسکریپت را باز نگه می‌دارد و اگر کسی خروجی را
  # «| tail» کند، انگار اسکریپت هنگ کرده — در حالی که تمام شده.
  (set -a; . "$TRYDIR/env"; set +a; cd "$TRYDIR/app" \
     && nohup node server/index.js > "$TRYDIR/log" 2>&1 < /dev/null &) >/dev/null 2>&1
  UP=""
  for i in $(seq 1 30); do
    c=$(curl -s -o /dev/null -m 2 -w '%{http_code}' -H 'Host: sltech.ir' "http://127.0.0.1:$PORT_TRY/" 2>/dev/null)
    [ "$c" = 200 ] && { UP=1; break; }; sleep 1
  done
  if [ -z "$UP" ]; then tail -30 "$TRYDIR/log"; die "نسخهٔ آزمایشی بالا نیامد. تولید دست‌نخورده است."; fi
  ok "نسخهٔ آزمایشی روی پورتِ $PORT_TRY بالاست، با کپیِ دادهٔ واقعی"

  # چند صفحهٔ اصلی، با دادهٔ واقعی. خطای ۵۰۰ این‌جا یعنی همان خطا
  # روی تولید هم می‌افتاد.
  fail=0
  for path in / /login; do
    c=$(curl -s -o /dev/null -m 10 -w '%{http_code}' -H 'Host: sltech.ir' "http://127.0.0.1:$PORT_TRY$path")
    if [ "$c" = 200 ]; then ok "$path → $c"; else bad "$path → $c"; fail=1; fi
  done
  # نامِ کارتابل‌ها از خودِ دیتابیس. sqlite3 ممکن است روی سرور نباشد،
  # ولی نود هست — وگرنه این برنامه اصلاً اجرا نمی‌شد.
  # کارتابلِ غیرفعال عمداً ۴۰۳ می‌دهد (با یک صفحهٔ روشن، نه ۴۰۴). پس
  # انتظارِ درست را از خودِ دیتابیس می‌گیریم: فعال یعنی ۲۰۰، غیرفعال
  # یعنی ۴۰۳. پیش از این هر کارتابلی که مدیر بسته بود، این‌جا قرمز
  # می‌شد و استقرارِ سالم را «نکن» اعلام می‌کرد — و گیتی که بی‌دلیل
  # قرمز شود، دیگر خوانده نمی‌شود.
  # «غیرفعال» ستونِ جدول نیست؛ داخلِ cfg نشسته. با SELECT ستونی، این
  # پرس‌وجو بی‌صدا خطا می‌داد و SLUGS خالی می‌شد — یعنی هیچ کارتابلی
  # آزمایش نمی‌شد و --try با خیالِ راحت سبز می‌گفت. پس هم از cfg
  # می‌خوانیم، هم خالی‌بودنِ فهرست خودش یک قرمزِ صریح است.
  SLUGS=$(node -e "
const {DatabaseSync}=require('node:sqlite');
try{ const d=new DatabaseSync(process.argv[1]);
  process.stdout.write(d.prepare('SELECT slug, cfg FROM planners LIMIT 8').all().map(r=>{
    let off=false; try{ off=!!JSON.parse(r.cfg||'{}').disabled; }catch(e){}
    return r.slug+':'+(off?403:200); }).join(' ')); }
catch(e){}
" "$TRYDIR/t.db" 2>/dev/null)
  if [ -z "$SLUGS" ]; then
    bad "فهرستِ کارتابل‌ها از دیتابیس خوانده نشد — هیچ کارتابلی آزمایش نشد"
    fail=1
  fi
  for item in $SLUGS; do
    slug=${item%:*}; want=${item##*:}
    c=$(curl -s -o /dev/null -m 10 -w '%{http_code}' -H 'Host: sltech.ir' "http://127.0.0.1:$PORT_TRY/$slug/")
    if [ "$c" = "$want" ]; then
      if [ "$want" = 403 ]; then ok "/$slug/ → $c (بستهٔ مدیر، درست)"
      else ok "/$slug/ → $c"; fi
    else bad "/$slug/ → $c (انتظار $want)"; fail=1; fi
  done

  pkill -f "$TRYDIR/app/server/index.js" 2>/dev/null
  echo
  if [ "$fail" = 0 ]; then
    printf '\033[32mنسخهٔ تازه با دادهٔ واقعیِ شما سالم بالا می‌آید.\033[0m\n'
    printf 'برای استقرار: bash %s/server/update.sh\n\n' "$APP"
  else
    printf '\033[31mنسخهٔ تازه روی دادهٔ واقعی مشکل دارد — مستقرش نکن.\033[0m\n'
    printf 'لاگ: %s/log\n\n' "$TRYDIR"
  fi
  exit $fail
fi

# ==================== برگشت ====================
# نگهبانِ قالب‌ها جلوی «صفحه اصلاً بالا نمی‌آید» را می‌گیرد. چیزی که
# نمی‌گیرد رگرسیونِ رفتاری است: کدی که از همهٔ آزمون‌ها رد می‌شود و
# بعد روی دادهٔ واقعی خودش را نشان می‌دهد — معمولاً هم شبانه.
#
# تا امروز راهِ برگشت فقط یک جملهٔ راهنما بود در پیامِ خطا. حالا یک
# دستور است. و به کامیتِ قبلی برنمی‌گردد — به آخرین نسخه‌ای که
# واقعاً تا آخر بالا آمد؛ ممکن است کامیتِ قبلی خودش خراب بوده باشد.
if [ "$MODE" = "--back" ]; then
  say "برگشت"
  [ -s "$GOOD" ] || die "دفترِ نسخه‌های سالم خالی است. دستی: git -C $APP log --oneline"
  NOW=$(git -C "$APP" rev-parse --short HEAD)
  # آخرین خطی که با نسخهٔ فعلی یکی نیست
  TARGET=$(grep -vE "^$NOW( |$)" "$GOOD" | tail -1 | awk '{print $1}')
  [ -n "$TARGET" ] || die "نسخهٔ سالمِ دیگری ثبت نشده. دستی: git -C $APP log --oneline"
  echo "   از $NOW به $TARGET"
  git -C "$APP" log --oneline -1 "$TARGET" | sed 's/^/        /'
  git -C "$APP" checkout -q "$TARGET" || die "checkout نشد."
  (cd "$APP" && npm install --omit=dev --no-audit --no-fund) >/dev/null 2>&1
  if [ -z "${SKIP_SVC:-}" ]; then
    systemctl restart sltech || die "سرویس راه نیفتاد."
    for i in $(seq 1 30); do
      c=$(curl -s -o /dev/null -m 2 -w '%{http_code}' -H 'Host: sltech.ir' "http://127.0.0.1:$PORT/" 2>/dev/null)
      [ "$c" = 200 ] && break; sleep 1
    done
    [ "$c" = 200 ] || { journalctl -u sltech -n 25 --no-pager; die "برگشت هم بالا نیامد."; }
  fi
  ok "برگشت به $TARGET و سرویس بالاست"
  printf '\nشاخه حالا جداست (detached). برای ادامهٔ کار:\n'
  printf '  git -C %s checkout %s\n\n' "$APP" "$(git -C "$APP" rev-parse --abbrev-ref '@{-1}' 2>/dev/null || echo main)"
  exit 0
fi

say "۱ · کدِ تازه"
# اگر خودِ این اسکریپت را pull عوض کرده باشد، دورِ دوم با نسخهٔ تازه
# اجرا می‌شود و نقطهٔ شروع را از این‌جا تحویل می‌گیرد (پایین‌تر).
BEFORE=${UPD_BEFORE:-$(git -C "$APP" rev-parse --short HEAD 2>/dev/null)}
BRANCH=$(git -C "$APP" rev-parse --abbrev-ref HEAD 2>/dev/null)
echo "   شاخه: $BRANCH"

# قدمِ ۲ همین اسکریپت «npm install» می‌زند و npm خودش package-lock.json
# را بازنویسی می‌کند. نتیجه این بود که هر به‌روزرسانی، به‌روزرسانیِ
# بعدی را می‌بست — با پیامی که مثلِ یک دست‌کاریِ مشکوک به نظر می‌رسید.
# این فایل ساختهٔ npm است، نه کارِ کسی؛ پس اگر تنها همین دست‌خورده
# باشد، برمی‌گردانیمش و رد می‌شویم. هر فایلِ دیگری همان‌طور که بود
# جلوی به‌روزرسانی را می‌گیرد.
if [ "$(git -C "$APP" status --porcelain)" = " M package-lock.json" ]; then
  git -C "$APP" checkout -- package-lock.json \
    && ok "package-lock.json که npm عوضش کرده بود، برگشت"
fi

# هر تغییرِ دست‌نخورده‌ای روی سرور، pull را می‌شکند. بهتر است همین‌جا
# با پیامِ روشن بایستد تا نصفه‌کاره جلو برود.
# .deploy-good را خودِ همین اسکریپت می‌نویسد؛ در .gitignore هم هست،
# ولی مخزنی که هنوز آن نسخه را نگرفته آن را «دست‌خورده» می‌بیند و
# استقرار را می‌بندد — یعنی همان فایلی که برای امنیت ساخته شد، جلوی
# به‌روزرسانی را بگیرد. پس این‌جا صریح نادیده گرفته می‌شود.
DIRTY=$(git -C "$APP" status --porcelain | grep -vE '^\?\? \.deploy-good$')
if [ -n "$DIRTY" ]; then
  bad "روی سرور فایلِ دست‌خورده هست. اول ببین چه چیزی عوض شده:"
  printf '%s\n' "$DIRTY"
  die "تا تکلیفِ این‌ها روشن نشود، به‌روزرسانی انجام نمی‌شود."
fi

git -C "$APP" pull --ff-only || die "git pull نشد. خروجی‌اش را بفرست."
AFTER=$(git -C "$APP" rev-parse --short HEAD)

# bash اسکریپت را تکه‌تکه از روی دیسک می‌خواند، نه یک‌جا توی حافظه. و
# همین pull که همین الان انجام شد، می‌تواند خودِ همین فایل را عوض کرده
# باشد — یعنی ادامهٔ اجرا از جای غلطِ فایلِ تازه خوانده شود. تا امروز
# شانس آوردیم چون فایل کوچک بود؛ ولی هر قدمِ تازه‌ای که این بالا اضافه
# شود، شانس را کمتر می‌کند.
#
# پس اگر خودِ update.sh عوض شده، همین‌جا با نسخهٔ تازه از نو شروع
# می‌کنیم. pullِ دورِ دوم چیزی برای آوردن ندارد و فقط می‌گوید «از قبل
# به‌روز بود»، پس تکرارش بی‌خطر است.
if [ -z "${UPD_REEXEC:-}" ] && [ "$BEFORE" != "$AFTER" ] &&
   git -C "$APP" diff --name-only "$BEFORE" "$AFTER" 2>/dev/null | grep -q '^server/update\.sh$'; then
  ok "خودِ این اسکریپت هم تازه شد — با نسخهٔ تازه از نو"
  UPD_REEXEC=1 UPD_BEFORE="$BEFORE" exec bash "$APP/server/update.sh"
fi

if [ "$BEFORE" = "$AFTER" ]; then
  ok "از قبل به‌روز بود ($AFTER)"
else
  ok "$BEFORE → $AFTER"
  git -C "$APP" log --oneline "$BEFORE..$AFTER" | sed 's/^/        /'
fi

say "۲ · وابستگی‌ها"
if git -C "$APP" diff --name-only "$BEFORE" "$AFTER" 2>/dev/null | grep -q '^package.*\.json$'; then
  (cd "$APP" && npm install --omit=dev --no-audit --no-fund) || die "npm install نشد."
  ok "وابستگی‌ها تازه شدند"
else
  ok "دست‌نخورده‌اند، نصبِ دوباره لازم نیست"
fi

say "۳ · دیتابیس"
# migrations.sql تکرارپذیر است (همه‌جا IF NOT EXISTS)، پس هر بار
# اجرایش بی‌خطر است. تا امروز اصلاً اجرا نمی‌شد: جدولِ تازه‌ای که با
# کد می‌آمد روی سرور ساخته نمی‌شد و قابلیتش بی‌صدا کار نمی‌کرد —
# دقیقاً همین سرِ جدولِ خطاها پیش آمد. سرویس هنوز بالاست و این
# دستور چیزی را نمی‌اندازد، فقط نبوده‌ها را می‌سازد.
if (cd "$APP" && node server/migrate.js); then
  ok "مهاجرت‌ها اجرا شدند"
else
  die "مهاجرت‌ها اجرا نشدند. خروجی‌اش را بفرست."
fi

say "۴ · قالب‌ها سالم‌اند؟"
# یک خطِ خرابِ جاوااسکریپت در یکی از پاره‌های قالب، تمامِ صفحهٔ کارتابل
# را می‌کُشد: همهٔ پاره‌ها داخلِ یک <script> می‌نشینند و مرورگر از
# اولین خطای نحوی به بعد هیچ‌چیز را اجرا نمی‌کند. صفحه بالا می‌آید،
# ظاهرش سالم است، و هیچ دکمه‌ای کار نمی‌کند — یک بار دقیقاً همین شد.
# سرویسِ قبلی هنوز بالاست، پس اگر این‌جا بایستیم هیچ‌چیز قطع نشده.
if (cd "$APP" && node server/tplcheck.mjs); then
  ok "هر چهار صفحه سالم سرِهم می‌شوند"
else
  bad "قالب‌ها خراب‌اند — سرویس دست‌نخورده روی نسخهٔ قبلی ماند."
  die "برای برگشت: bash $APP/server/update.sh --back"
fi

# و پرس‌وجوها: ستونی که در شما نیست، خطای بی‌صدا می‌دهد — نه صفحهٔ سفید،
# نه لاگ. یک بار «SELECT slug, disabled FROM planners» نوشته شد و چون
# بی‌صدا خطا می‌داد، فهرستِ کارتابل‌ها خالی می‌شد و پیش‌آزمایش بدونِ
# آزمودنِ هیچ کارتابلی سبز می‌گفت.
if (cd "$APP" && node server/claim.mjs); then
  :
else
  bad "پرس‌وجویی به ستونی ارجاع می‌دهد که در شما نیست."
  die "برای برگشت: bash $APP/server/update.sh --back"
fi

say "۵ · سرویس"
if [ -n "$SKIP_SVC" ]; then ok "راه‌اندازیِ سرویس رد شد (آزمون)"; else
systemctl restart sltech || die "سرویس راه نیفتاد."
# «active» یعنی پراسس شروع شده، نه این‌که پورت را گرفته. یک بار
# همین‌جا گیر کرد: سرویس ساعت ۱۱:۲۸:۰۶ راه افتاد و ۱۱:۲۸:۱۰ پورت را
# گرفت، ولی curlِ قدمِ بعد ثانیهٔ نهم زده شد و «000» گرفت — یعنی
# «وصل نشدم»، نه «خطا داد». پس به‌جای خوابِ ثابت، منتظرِ خودِ پورت
# می‌مانیم.
UP=""
for i in $(seq 1 30); do
  if [ "$(systemctl is-active sltech)" != active ]; then
    bad "سرویس بالا نیامد:"
    journalctl -u sltech -n 25 --no-pager
    die "کدِ تازه بالا نیامد."
  fi
  if curl -s -o /dev/null --max-time 2 -H 'Host: sltech.ir' "http://127.0.0.1:$PORT/"; then
    UP="$i"; break
  fi
  sleep 1
done
if [ -n "$UP" ]; then ok "سرویس بالاست (بعد از ${UP} ثانیه)"
else
  bad "سرویس تا ۳۰ ثانیه پورت را نگرفت:"
  journalctl -u sltech -n 25 --no-pager
  die "کدِ تازه بالا نیامد."
fi
fi

say "۶ · واقعاً جواب می‌دهد؟"
if [ -n "$SKIP_SVC" ]; then CODE=200; else
CODE=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: sltech.ir' "http://127.0.0.1:$PORT/"); fi
if [ "$CODE" = 200 ]; then ok "صفحهٔ اصلی $CODE"
else bad "صفحهٔ اصلی $CODE داد"; journalctl -u sltech -n 25 --no-pager; die "بالا نیامد."; fi

# سرویسِ فروشگاه جداست و فقط اگر روی همین سرور باشد
if [ -z "$SKIP_SVC" ] && systemctl list-unit-files 2>/dev/null | grep -q '^sensa\.service'; then
  systemctl restart sensa && sleep 2
  if [ "$(systemctl is-active sensa)" = active ]; then ok "فروشگاه هم بالاست"
  else bad "فروشگاه بالا نیامد"; journalctl -u sensa -n 20 --no-pager; fi
fi

# تا این‌جا که رسیده، یعنی قالب‌ها سالم بودند، سرویس بالا آمد و
# صفحه ۲۰۰ داد. همین می‌شود نسخه‌ای که «--back» به آن برمی‌گردد.
printf '%s  %s\n' "$(git -C "$APP" rev-parse --short HEAD)" "$(date '+%Y-%m-%d %H:%M')" >> "$GOOD"
# بیست خطِ آخر بس است؛ دفتری که بی‌انتها رشد کند خودش دردسر است.
tail -20 "$GOOD" > "$GOOD.tmp" && mv "$GOOD.tmp" "$GOOD"

say "تمام. نسخهٔ روی سرور: $(git -C "$APP" log --oneline -1)"
printf '\nدر مرورگر یک بار Ctrl+Shift+R بزن تا نسخهٔ کَش‌شده کنار برود.\n\n'
