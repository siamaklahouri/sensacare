<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" type="image/png" sizes="64x64" href="/favicon-sl.4.png">
<link rel="apple-touch-icon" href="/app-icon-apple.2.png">
<!-- مانیفستِ سایت از اول «start_url: /login» داشت — یعنی برای همین پنل
     ساخته شده بود — ولی هیچ صفحه‌ای لینکش نمی‌کرد، پس پنل روی گوشی نصب
     نمی‌شد. هر دو کارتابل این خط را داشتند؛ فقط پنل جا مانده بود. -->
<link rel="manifest" href="/app.webmanifest">
<!-- رنگِ نوارِ بالای مرورگر، جدا برای روز و شب. یک مقدارِ ثابت در تمِ
     شب یک نوارِ روشن بالای صفحهٔ تیره می‌گذاشت. -->
<meta name="theme-color" content="#EDF1F6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B141D" media="(prefers-color-scheme: dark)">
<script>
try{ if(localStorage.getItem("admin-planer:theme") === "dark")
  document.documentElement.setAttribute("data-theme","dark"); }catch(e){}
</script>
<title>پنل کارتابل‌ها</title>
<style>
@font-face{font-family:Vazirmatn;font-style:normal;font-weight:400;font-display:swap;
  src:url(/f/Vazirmatn-Regular.2.woff2) format("woff2")}
@font-face{font-family:Vazirmatn;font-style:normal;font-weight:500;font-display:swap;
  src:url(/f/Vazirmatn-Medium.2.woff2) format("woff2")}
@font-face{font-family:Vazirmatn;font-style:normal;font-weight:600;font-display:swap;
  src:url(/f/Vazirmatn-SemiBold.2.woff2) format("woff2")}
@font-face{font-family:Vazirmatn;font-style:normal;font-weight:700;font-display:swap;
  src:url(/f/Vazirmatn-Bold.2.woff2) format("woff2")}
</style>
<style>
/* ==========================================================================
   پنل کارتابل‌ها — شیوه‌نامه
   رنگ‌ها همان لهجهٔ کارتابل‌هاست تا وقتی بینشان جابه‌جا می‌شوید حس
   دو برنامهٔ جدا ندهد. تم شب رنگِ وارونه نیست؛ مقدارهای خودش را دارد.
   ========================================================================== */
:root{
  --paper:#EDF1F6; --paper-2:#F7F9FB;
  /* «ink-faint» پیش از این #8697A8 بود و روی سفید نسبتِ ۲٫۹۳ می‌داد —
     زیرِ ۴٫۵ که برای متنِ ریز لازم است. اندازه‌گیری ۶۲ متن را زیرِ حد
     نشان داد و بیشترشان از همین یک توکن می‌آمدند: زیرنویسِ نشانی،
     برچسبِ کاشی‌ها، و هر «—»ی که جای دادهٔ خالی نشسته.

     #64748B نسبتِ ۴٫۷۶ می‌دهد و هنوز از ink-soft (۷٫۴) روشن‌تر است،
     پس سلسله‌مراتب سرِ جایش می‌ماند. */
  --ink:#0B2545; --ink-soft:#43586D; --ink-faint:#64748B;
  /* رنگِ هویت از خودِ لوگو می‌آید: آبیِ SLTech. «btn» جدا از «brass»
     است چون متنِ دکمه سفید است و در تمِ شب یک آبیِ روشن، متنِ سفید را
     ناخوانا می‌کرد — این‌طور هم لینک خوانا می‌ماند هم دکمه. */
  --brass:#1A4FA3; --brass-deep:#123E80; --brass-bg:#E4EAF7; --brass-ink:#14458F;
  --btn:#1A4FA3; --btn-deep:#123E80;
  --green:#2F6B4F; --green-bg:#E4EFE8; --green-ink:#2F6B4F;
  --amber:#B5791B; --amber-bg:#FAF0DD; --amber-ink:#8E5E12;
  --red:#A6222B;   --red-bg:#F7E2E3;   --red-ink:#8E1D25;
  --purple:#5B3E8C;--purple-bg:#EBE5F3;--purple-ink:#5B3E8C;
  --line:#DCE3EA; --line-soft:#E9EEF3; --white:#FFFFFF;
  --font:'Vazirmatn', Tahoma, 'Segoe UI', Arial, sans-serif;
  /* تقویمِ شمسی همان پارهٔ کارتابل‌هاست و با این دو نام کار می‌کند */
  --card-border:var(--line); --font-body:var(--font);
  --r-lg:18px; --r:13px; --r-sm:9px;
  --sh-1:0 1px 2px rgba(11,37,69,.04), 0 2px 8px rgba(11,37,69,.05);
  --sh-2:0 2px 6px rgba(11,37,69,.06), 0 12px 32px rgba(11,37,69,.09);
  --sh-3:0 8px 24px rgba(11,37,69,.12), 0 32px 64px rgba(11,37,69,.16);
  --glow:0 0 0 3px rgba(26,79,163,.18);
  /* رنگِ هویتِ سه نوع کارتابل. این سه با سنجهٔ کوررنگی بررسی شده‌اند:
     نزدیک‌ترین جفتشان در دید عادی ΔE ۱۹٫۶ و در پروتان ۱۲٫۸ فاصله دارد.
     جای ثابتی دارند و هیچ‌وقت چرخانده نمی‌شوند.

     فام دست نخورده و فقط روشنی کم شده: چیپِ «مدیر IT» روی زمینهٔ
     خودش نسبتِ ۳٫۴۶ می‌داد و «مالی» ۳٫۲۵ — هر دو زیرِ ۴٫۵ که برای
     متنِ ده‌پیکسلی لازم است. حالا ۴٫۸۴ و ۵٫۲۳. چون فام عوض نشده،
     همان فاصلهٔ کوررنگی سرِ جایش است. */
  --s-it:#0A7570; --s-fin:#8A5A12; --s-gen:#6E45B0;
  --s-it-bg:#E2F3F2; --s-fin-bg:#FAF0DD; --s-gen-bg:#EDE7F6;
  --bar:#0A8F88; --bar-soft:#E2F3F2;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --paper:#0B141D; --paper-2:#101C27;
    --ink:#E7EEF4; --ink-soft:#AAB9C7; --ink-faint:#78899A;
    --brass:#6AA3FF; --brass-deep:#4C88EE; --brass-bg:#11213C; --brass-ink:#9BC4FF;
  --btn:#2A5FBF; --btn-deep:#1D4794;
    --green:#5FB07E; --green-bg:#15301F; --green-ink:#7CC698;
    --amber:#DFA94F; --amber-bg:#382B11; --amber-ink:#EBBE72;
    --red:#E8737C;   --red-bg:#391A1D;   --red-ink:#F09099;
    --purple:#A88FD8;--purple-bg:#221A33;--purple-ink:#BCA8E4;
    --line:#1F2C38; --line-soft:#182430; --white:#121E29;
    --sh-1:0 1px 2px rgba(0,0,0,.3), 0 2px 8px rgba(0,0,0,.26);
    --sh-2:0 2px 6px rgba(0,0,0,.32), 0 12px 32px rgba(0,0,0,.36);
    --sh-3:0 8px 24px rgba(0,0,0,.45), 0 32px 64px rgba(0,0,0,.5);
    --glow:0 0 0 3px rgba(106,163,255,.22);
    /* گامِ شب از همان رنگ‌ها، ولی دوباره سنجیده — نه وارونهٔ خودکارِ روز */
    --s-it:#1FA298; --s-fin:#B8862C; --s-gen:#8B73C8;
    --s-it-bg:#10302E; --s-fin-bg:#382B11; --s-gen-bg:#221A33;
    --bar:#3FB6AE; --bar-soft:#12312F;
  }
}
:root[data-theme="dark"]{
  --paper:#0B141D; --paper-2:#101C27;
  --ink:#E7EEF4; --ink-soft:#AAB9C7; --ink-faint:#78899A;
  --brass:#3FB6AE; --brass-deep:#2E958F; --brass-bg:#10302E; --brass-ink:#5CCCC4;
  --green:#5FB07E; --green-bg:#15301F; --green-ink:#7CC698;
  --amber:#DFA94F; --amber-bg:#382B11; --amber-ink:#EBBE72;
  --red:#E8737C;   --red-bg:#391A1D;   --red-ink:#F09099;
  --purple:#A88FD8;--purple-bg:#221A33;--purple-ink:#BCA8E4;
  --line:#1F2C38; --line-soft:#182430; --white:#121E29;
  --sh-1:0 1px 2px rgba(0,0,0,.3), 0 2px 8px rgba(0,0,0,.26);
  --sh-2:0 2px 6px rgba(0,0,0,.32), 0 12px 32px rgba(0,0,0,.36);
  --sh-3:0 8px 24px rgba(0,0,0,.45), 0 32px 64px rgba(0,0,0,.5);
  --glow:0 0 0 3px rgba(63,182,174,.2);
  /* گامِ شب از همان رنگ‌ها، ولی دوباره سنجیده — نه وارونهٔ خودکارِ روز */
  --s-it:#1FA298; --s-fin:#B8862C; --s-gen:#8B73C8;
  --s-it-bg:#10302E; --s-fin-bg:#382B11; --s-gen-bg:#221A33;
  --bar:#3FB6AE; --bar-soft:#12312F;
}

*{box-sizing:border-box;}
/* ==================== [hidden] واقعاً پنهان کند ====================
   این یک خطِ تزئینی نیست. [hidden] فقط یک قاعدهٔ پیش‌فرضِ کم‌وزنِ
   مرورگر است، و هر کلاسی که display بدهد از آن قوی‌تر است. یعنی
   <div class="dl-bar" hidden> با .dl-bar{display:flex} روی صفحه
   می‌ماند — خالی، ولی دیده‌شدنی. جاوااسکریپت فکر می‌کند پنهان است
   و کاربر یک نوارِ خالی می‌بیند.

   دقیقاً همین اتفاق برای نوارِ خلاصهٔ صبحگاهی افتاد: کاربری که از
   قبل وصل کرده بود، یک نوارِ کهربایی و خالی بالای کارتابلش داشت.
   در این صفحه‌ها چهار جای دیگر هم همین شکل را دارند (ask-row،
   conn-ok، conn-wait، و .btn هایی که با hidden می‌آیند).

   این قاعده همه را یک‌جا می‌بندد. !important لازم است چون باید بر
   کلاس‌ها غلبه کند؛ چیزی که عمداً نمایان است هم hidden نمی‌گیرد. */
[hidden]{ display:none !important; }
html,body{margin:0;padding:0;}
body{
  font-family:var(--font); font-size:13.5px; line-height:1.75;
  color:var(--ink);
  background:
    radial-gradient(900px 420px at 100% -8%, rgba(26,79,163,.07), transparent 62%),
    radial-gradient(760px 380px at -8% 4%, rgba(91,62,140,.06), transparent 58%),
    var(--paper);
  background-attachment:fixed;
  min-height:100vh; -webkit-font-smoothing:antialiased;
}
::selection{ background:var(--brass); color:#fff; }
h1,h2,h3,h4{ font-weight:700; letter-spacing:-.01em; }
a{ color:var(--brass-ink); }

/* ---------- قفل ورود ---------- */
#gate{ position:fixed; inset:0; z-index:90; display:flex; align-items:center;
  justify-content:center; padding:20px;
  background:
    radial-gradient(700px 360px at 50% -10%, rgba(26,79,163,.10), transparent 60%),
    var(--paper); }
#gate[hidden]{ display:none; }
.gate-card{ background:var(--white); border:1px solid var(--line);
  border-radius:var(--r-lg); box-shadow:var(--sh-2); padding:34px 28px 28px;
  width:100%; max-width:390px; text-align:center;
  animation:rise .4s cubic-bezier(.2,.8,.3,1); }
@keyframes rise{ from{ opacity:0; transform:translateY(10px); } to{ opacity:1; transform:none; } }
/* نشانِ SLTech — همان لوگوی برند، گِرد بریده تا در کنارِ متن جا بیفتد. */
.gate-mark{ display:block; width:68px; height:68px; margin:0 auto 10px;
  border-radius:50%; }
/* «SLTech» به‌جای تصویر، متن است: در هر اندازه‌ای تیز می‌ماند و
   روی کارتِ سفید هم مثل تصویرِ پس‌زمینه‌دار یک مستطیلِ تیره نمی‌سازد. */
.brandword{ font-family:system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  font-size:19px; font-weight:600; letter-spacing:.14em; margin:0 0 14px;
  background:linear-gradient(180deg, var(--ink) 0%, var(--ink-soft) 100%);
  -webkit-background-clip:text; background-clip:text; color:transparent;
  -webkit-text-fill-color:transparent; }
@supports not (background-clip: text){ .brandword{ color:var(--ink); -webkit-text-fill-color:currentColor; } }

.gate-card h1{ font-size:17.5px; margin:0 0 7px; }
.gate-card p{ font-size:12.5px; color:var(--ink-soft); line-height:2.05; margin:0 0 18px; }
.gate-card input{ width:100%; padding:12px 13px; margin-bottom:9px;
  border:1px solid var(--line); border-radius:var(--r);
  font-family:var(--font); font-size:13.5px;
  background:var(--paper-2); color:var(--ink); transition:border-color .15s, box-shadow .15s; }
.gate-card input::placeholder{ color:var(--ink-faint); }
.gate-card input:focus{ outline:none; border-color:var(--brass);
  background:var(--white); box-shadow:var(--glow); }
.gate-card button[type="submit"]{ width:100%; padding:12px; border:0; border-radius:var(--r);
  background:linear-gradient(145deg, var(--btn), var(--btn-deep)); color:#fff;
  font-family:var(--font); font-size:14px; font-weight:700; cursor:pointer;
  box-shadow:0 4px 12px rgba(18,62,128,.28); transition:transform .12s, box-shadow .15s; }
.gate-card button[type="submit"]:hover{ transform:translateY(-1px);
  box-shadow:0 6px 18px rgba(18,62,128,.34); }
.gate-card button[type="submit"]:disabled{ opacity:.6; cursor:default; transform:none; }
.gate-err{ color:var(--red-ink); font-size:12.5px; min-height:20px; margin-top:9px; }
.gate-note{ color:var(--ink-soft); font-size:12.5px; margin-top:8px; line-height:2; }
.gate-forgot{ display:block; margin:10px auto 0; background:none; border:0; padding:4px;
  color:var(--ink-faint); font:inherit; font-size:12px; cursor:pointer;
  text-decoration:underline; text-underline-offset:3px; }
.gate-forgot:hover{ color:var(--brass); }
.gate-forgot:disabled{ cursor:default; opacity:.6; text-decoration:none; }

/* ---------- چارچوب ---------- */
/* یک متغیّر برای حاشیهٔ کناری، چون نوارِ چسبان با حاشیهٔ منفی از آن
   بیرون می‌زند: اگر دو عدد از هم بیفتند، روی موبایل نوارِ افقی می‌آید. */
:root{ --gut:18px; }
@media (max-width:560px){ :root{ --gut:14px; } }
.wrap{ max-width:1160px; margin:0 auto; padding:0 var(--gut) 70px; }

/* سربالا می‌چسبد تا «خروج» و تمِ شب همیشه دمِ دست باشد، و پشتش مات
   می‌شود تا کارت‌ها از زیرش رد شوند بی‌آنکه متن را شلوغ کنند. */
/* سربرگ پیش از این یک نوارِ سفیدِ باریک بود و بالای صفحه هیچ وزنی
   نداشت. حالا رنگِ هویت را خودش دارد: یک لایهٔ خیلی کم‌رنگِ آبی که
   از لبهٔ شروع می‌آید و محو می‌شود، با یک خطِ نازکِ هم‌رنگ زیرش به
   جای خطِ خاکستری. متن و دکمه‌ها دست‌نخورده‌اند، پس کنتراست هم
   همان است. */
.topbar{ position:sticky; top:0; z-index:40;
  margin:0 calc(-1 * var(--gut)) 18px;
  padding:14px var(--gut); border-bottom:1px solid transparent;
  background:
    linear-gradient(to left,
      color-mix(in srgb, var(--brass) 11%, transparent),
      color-mix(in srgb, var(--purple) 7%, transparent) 46%,
      transparent 82%),
    color-mix(in srgb, var(--paper) 86%, transparent);
  backdrop-filter:blur(10px) saturate(1.4); }
.topbar::after{ content:""; position:absolute; inset:auto 0 0 0; height:1px;
  background:linear-gradient(to left,
    color-mix(in srgb, var(--brass) 42%, transparent),
    var(--line) 55%, transparent); }
@supports not (backdrop-filter: blur(1px)){
  .topbar{ background:var(--paper); }
}
.top{ display:flex; align-items:center; gap:13px;
  max-width:1270px; margin:0 auto; }
.mark{ width:42px; height:42px; flex:none; display:block; border-radius:50%;
  box-shadow:0 3px 10px rgba(18,46,110,.28); }
.top .titles{ flex:1; min-width:0; }
.top h1{ font-size:19px; margin:0; }
.top .sub2{ font-size:11.5px; color:var(--ink-faint); margin:1px 0 0; }
.icon-btn{ width:36px; height:36px; flex:none; display:flex; align-items:center;
  justify-content:center; border:1px solid var(--line); background:var(--white);
  color:var(--ink-soft); border-radius:11px; cursor:pointer; font-size:14px;
  transition:border-color .15s, color .15s, transform .12s; }
.icon-btn:hover{ border-color:var(--brass); color:var(--brass-ink); transform:translateY(-1px); }

/* ---------- زنگوله ---------- */
.bell-wrap{ position:relative; flex:none; }
.bell-btn{ position:relative; }
.bell-dot{
  position:absolute; top:-5px; inset-inline-end:-5px; min-width:17px; height:17px;
  padding:0 4px; border-radius:9px; background:var(--red,#A6222B); color:#fff;
  font-size:10.5px; font-weight:700; line-height:17px; text-align:center;
  box-shadow:0 0 0 2px var(--paper);
}
.bell-pop{
  position:absolute; top:calc(100% + 9px); inset-inline-end:0; z-index:60;
  width:min(360px, calc(100vw - 32px));
  background:var(--white); border:1px solid var(--line); border-radius:14px;
  box-shadow:0 18px 44px rgba(10,22,48,.22); overflow:hidden;
}
.bell-head{
  display:flex; align-items:center; justify-content:space-between;
  padding:11px 14px; border-bottom:1px solid var(--line); font-size:13px;
}
.bell-x{ border:0; background:none; cursor:pointer; color:var(--ink-faint); font-size:13px; }
.bell-x:hover{ color:var(--ink); }
.bell-list{ max-height:min(52vh, 340px); overflow-y:auto; }
/* کادرِ هر خبر کوچک است و متنش دو خط بیشتر نمی‌شود: فهرستی که هر
   خبرش چهار خط بود، با سه خبر تمامِ صفحه را می‌گرفت. */
.bell-item{
  display:flex; align-items:center; gap:8px; padding:7px 11px;
  border-bottom:1px solid var(--line-soft, var(--line));
  border-inline-start:3px solid transparent;
}
.bell-item:last-child{ border-bottom:0; }
.bell-item .bi{ font-size:14px; line-height:1.4; flex:none; }
.bell-item .bt{ min-width:0; flex:1; }
.bell-item b{ font-size:12px; display:block; line-height:1.5;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.bell-item p{ margin:1px 0 0; font-size:11px; line-height:1.6; color:var(--ink-soft);
  overflow-wrap:anywhere;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.bell-item .bar{ flex:none; font-size:15px; line-height:1; color:var(--brass); }
.bell-item.b-bad{ border-inline-start-color:var(--red,#A6222B); }
.bell-item.b-warn{ border-inline-start-color:var(--amber,#B4801F); }
.bell-item.b-ok{ border-inline-start-color:var(--green,#2C7A4B); }
.bell-item.b-info{ border-inline-start-color:var(--line); }
.bell-empty{ padding:22px 14px; text-align:center; font-size:12px; color:var(--ink-faint); }
/* خبرِ دیده‌شده پاک نمی‌شود، کم‌رنگ می‌شود: شاید فردا بخواهی دوباره بخوانی‌اش. */
.bell-item.b-seen{ opacity:.52; }
.bell-foot{ padding:9px 11px; border-top:1px solid var(--line); display:flex; }
.bell-foot button{
  border:1px solid var(--line); background:var(--paper-2); color:var(--ink);
  border-radius:9px; padding:6px 12px; font-family:inherit; font-size:11.5px; cursor:pointer;
}
.bell-foot button:hover{ border-color:var(--brass); }
.bell-foot button[disabled]{ opacity:.5; cursor:default; }
/* روی گوشی، کشویی باید به خودِ نوار بچسبد نه به دکمهٔ زنگوله.
   زنگوله وسطِ نوار است و پنجره از فاصله‌اش تا هر لبه پهن‌تر؛ پس به
   هر طرف که بچسبد از صفحه بیرون می‌زند. در ۴۱۲ پیکسل ۸۱ پیکسل بیرون
   بود و اولِ هر سطر بریده می‌شد — و در ۳۶۰ پیکسل خودِ صفحه هم افقی
   می‌لغزید.

   «position:static» روی پوشش یعنی مرجعِ جایگاه می‌شود .topbar، که
   خودش چسبان است و تمامِ عرضِ صفحه را می‌گیرد. پس inset-inline:12px
   از دو لبهٔ صفحه فاصله می‌گیرد و top:calc(100%+8px) زیرِ نوار
   می‌نشیند — هر ارتفاعی که نوار داشته باشد. زنگولهٔ خودِ کارتابل
   همین کار را با عددِ ثابتِ 64px می‌کند؛ این‌جا نوار ۸۰ پیکسل است،
   پس عددِ ثابت غلط می‌شد. */
@media (max-width:760px){
  .bell-wrap{ position:static; }
  .bell-pop{ top:calc(100% + 8px); inset-inline:12px; width:auto; }
}
/* هر خبر زدنی است — دستِ‌کم برای «خواندم» */
.bell-item{ cursor:pointer; }
.bell-item:hover{ background:var(--paper-2, rgba(0,0,0,.03)); }
.bell-item:focus-visible{ outline:2px solid var(--brass); outline-offset:-2px; }
/* و جایی که رفتیم، یک چشمک می‌زند تا پیدا باشد */
@keyframes bellFlash{
  0%, 100%{ box-shadow:0 0 0 0 transparent; }
  25%, 65%{ box-shadow:0 0 0 3px color-mix(in srgb, var(--brass) 55%, transparent); }
}
.bell-flash{ animation:bellFlash 2.2s ease; border-radius:10px; }
@media (prefers-reduced-motion:reduce){
  .bell-flash{ animation:none; outline:2px solid var(--brass); }
}
/* نشانِ نخوانده روی سربرگِ «پیام‌ها» */
.tabs button{ position:relative; }
.tabs button .tab-n{
  display:inline-block; min-width:17px; margin-inline-start:6px; padding:0 4px;
  border-radius:9px; background:var(--red,#A6222B); color:#fff;
  font-size:10.5px; line-height:17px; text-align:center; font-weight:700;
}

/* ---------- نوار آمار ---------- */
/* کاشی‌ها کش نمی‌آیند. با «1fr» چهار کاشی تمامِ عرضِ صفحه را پر
   می‌کردند — یعنی روی نمایشگرِ پهن هر کاشی پانصد پیکسل می‌شد برای
   محتوایی که صد پیکسل است، و دوسومش خالی می‌ماند. سقفِ ۲۴۰ پیکسل
   یعنی کاشی به اندازهٔ حرفش جا می‌گیرد و بقیهٔ عرض برای چیزی می‌ماند
   که واقعاً به آن احتیاج دارد. */
/* با آمدنِ نوارِ کناری، ستونِ محتوا دیگر هزار و دویست پیکسل نیست؛
   چهار کاشیِ کشیده در آن حدودِ دویست‌وچهل پیکسل درمی‌آیند — همان
   اندازه‌ای که سقفِ قبلی دستی تحمیل می‌کرد. پس سقف برداشته شد و
   کاشی‌ها ردیف را پر می‌کنند، بی‌آنکه جای خالیِ بدریخت بماند. */
.stats{ display:grid; gap:11px; margin-bottom:18px;
  grid-template-columns:repeat(auto-fit, minmax(150px,1fr));
  justify-content:start; }
/* روی صفحهٔ باریک همان کشِ قبلی درست است: آن‌جا عرضِ اضافه‌ای نیست
   که هدر برود، و کاشیِ ۲۴۰ پیکسلی کنارِ لبه بدریخت می‌افتد. */
@media (max-width:760px){
  .stats{ grid-template-columns:repeat(auto-fit, minmax(150px,1fr)); }
}
.stat{ position:relative; display:flex; align-items:center; gap:13px;
  background:var(--white); border:1px solid var(--line); border-radius:var(--r);
  padding:15px 17px; box-shadow:var(--sh-1); overflow:hidden;
  transition:box-shadow .2s, transform .15s, border-color .2s; }
.stat:hover{ box-shadow:var(--sh-2); transform:translateY(-2px);
  border-color:color-mix(in srgb, var(--sc, var(--brass)) 45%, var(--line)); }
/* همان نوارِ کارتابل، نه یک نوارِ دیگر: سه پیکسل، بالای کارت، تمامِ
   عرض، و گرادیان «to left» چون صفحه راست‌به‌چپ است و نوار باید از
   لبهٔ شروع بیاید. پیش از این پنل نوارِ عمودیِ چهارپیکسلیِ کنارِ کارت
   داشت — یعنی دو زبان برای یک چیز، و پنل از کارتابل عقب به نظر
   می‌آمد. */
.stat::before{ content:""; position:absolute;
  top:0; right:0; left:0; bottom:auto; width:auto; height:3px;
  background:linear-gradient(to left,
    var(--sc, var(--brass)),
    color-mix(in srgb, var(--sc, var(--brass)) 30%, transparent) 78%,
    transparent); }
/* هالهٔ خیلی کم‌رنگِ هم‌رنگِ کارت، پشتِ عدد — کارت را از یک کادرِ
   سفیدِ ساده درمی‌آورد بی‌آنکه متن را کم‌سو کند. */
.stat::after{ content:""; position:absolute; inset-block-start:-34px; inset-inline-start:-30px;
  width:120px; height:120px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle, color-mix(in srgb, var(--sc, var(--brass)) 13%, transparent), transparent 68%); }
.stat .si, .stat .sv{ position:relative; }
.stat .si{ width:40px; height:40px; flex:none; border-radius:13px; font-size:17px;
  display:flex; align-items:center; justify-content:center;
  /* نشانه SVG است و رنگش را از همین‌جا می‌گیرد */
  color:var(--sc, var(--brass));
  background:var(--sbg, var(--brass-bg));
  box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--sc, var(--brass)) 22%, transparent); }
.stat .sv{ min-width:0; }
.stat .n{ font-size:25px; font-weight:800; line-height:1.2; letter-spacing:-.02em;
  font-variant-numeric:tabular-nums; }
.stat .l{ font-size:11.5px; color:var(--ink-faint); line-height:1.7; }
.stat.s-all .n{ color:var(--brass-ink, var(--ink)); }
.stat.s-all{ --sc:var(--brass); --sbg:var(--brass-bg); }
.stat.s-on{ --sc:var(--green); --sbg:var(--green-bg); }
.stat.s-on .n{ color:var(--green-ink); }
.stat.s-off{ --sc:var(--amber); --sbg:var(--amber-bg); }
.stat.s-off .n{ color:var(--amber-ink); }
.stat.s-key{ --sc:var(--purple); --sbg:var(--purple-bg); }
.stat.s-key .n{ font-size:14px; line-height:1.9; }

/* ---------- سربرگ‌ها: نوارِ کناری ---------- */
/* دوازده سربرگ در یک ردیفِ افقی روی صفحهٔ معمولی سه خط می‌شد و
   یک‌سومِ بالای پنل را می‌خورد؛ روی موبایل هم همان سه خط. حالا روی
   صفحهٔ پهن یک نوارِ ایستادهٔ چسبان کنارِ راست است — جایِ همیشگیِ
   منو در راست‌به‌چپ — و همیشه دمِ دست می‌ماند بی‌آنکه با صفحه پایین
   برود. روی صفحهٔ باریک همان ردیفِ افقی است، ولی یک‌خطی و کشویی،
   نه سه‌خطی. ساختارِ HTML دست‌نخورده است: همان دکمه‌ها با همان
   data-tab، پس هر چه به آن‌ها وصل بود سرِ جایش است. */
.tabs{ display:flex; gap:3px; margin:0 auto 18px;
  background:var(--white); border:1px solid var(--line); border-radius:15px;
  padding:6px; box-shadow:var(--sh-1); max-width:100%; }
.tabs button{ display:flex; align-items:center; gap:9px; position:relative;
  padding:9px 12px; border:0; background:transparent; color:var(--ink-soft);
  border-radius:11px; font-family:var(--font); font-size:12.5px; font-weight:500;
  cursor:pointer; transition:background .15s, color .15s; white-space:nowrap; }
.tabs button .st-ic{ width:17px; height:17px; flex:none; opacity:.78; }
.tabs button .tl{ min-width:0; }
.tabs button:hover{ color:var(--ink); background:var(--paper-2); }
.tabs button:hover .st-ic{ opacity:1; }
.tabs button.active{ background:linear-gradient(145deg, var(--btn, var(--brass)), var(--btn-deep, var(--brass)));
  color:#fff; font-weight:700; box-shadow:0 3px 11px rgba(18,62,128,.34); }
.tabs button.active .st-ic{ opacity:1; }
/* نشانِ نخوانده همیشه به لبهٔ پایانیِ دکمه می‌چسبد، نه چسبیده به متن */
.tabs button .tab-n{ margin-inline-start:auto; }

/* صفحهٔ پهن: دو ستون، نوار کنارِ راست و چسبان. */
@media (min-width:1000px){
  .wrap{ max-width:1270px; display:grid; align-items:start;
    grid-template-columns:230px minmax(0,1fr); column-gap:20px; }
  /* هر چیزِ دیگری که داخلِ wrap است در ستونِ محتوا می‌نشیند. */
  .wrap > *{ grid-column:2; min-width:0; }
  .topbar{ grid-column:1 / -1; }
  /* ردیفِ ۲ تا آخر: ستونِ محتوا هر چند بخش داشته باشد، نوار کنارش
     کشیده می‌شود. «span 60» چون ردیف‌ها ضمنی‌اند و 1-/ به انتهای
     شبکهٔ صریح می‌رسد، نه به انتهای صفحه. */
  .tabs{ grid-column:1; grid-row:2 / span 60; flex-direction:column;
    position:sticky; top:84px; margin:0; width:100%;
    max-height:calc(100vh - 104px); overflow-y:auto; }
  .tabs button{ width:100%; text-align:start; }
}
/* صفحهٔ باریک: ردیفِ شکسته، نه نوارِ کشویی. نوارِ کشویی امتحان شد و
   پس زده شد: روی ۳۶۰ پیکسل هشت سربرگ از دوازده‌تا بیرونِ قاب می‌افتاد
   و هیچ نشانه‌ای هم نداشت که آن‌جا چیزی هست — یعنی منو روی موبایل
   نصفه می‌شد. شکسته‌شدن همهٔ دوازده‌تا را نشان می‌دهد. برای اینکه
   جای کمتری بگیرد، این‌جا نشانه‌ها کوچک‌تر و فاصله‌ها تنگ‌ترند. */
@media (max-width:999px){
  .tabs{ flex-direction:row; flex-wrap:wrap; justify-content:center;
    width:fit-content; margin:0 auto 18px; }
  .tabs button{ gap:6px; padding:7px 11px; font-size:12px; }
  .tabs button .st-ic{ width:15px; height:15px; }
}

/* ---------- پنل ---------- */
.panel{ background:var(--white); border:1px solid var(--line); border-radius:var(--r-lg);
  box-shadow:var(--sh-1); padding:20px; margin-bottom:14px; }
.panel h2{ font-size:15px; margin:0 0 5px; display:flex; align-items:center; gap:7px; }
.panel .sub{ font-size:12px; color:var(--ink-soft); line-height:2; margin:0 0 16px; }

/* ---------- دکمه‌ها ---------- */
.btn{ padding:8px 14px; border:1px solid var(--line); background:var(--white);
  color:var(--ink-soft); border-radius:var(--r-sm); font-family:var(--font);
  font-size:12.5px; font-weight:500; cursor:pointer;
  transition:border-color .15s, color .15s, background .15s, transform .12s; }
.btn:hover{ border-color:var(--brass); color:var(--brass-ink); transform:translateY(-1px); }
.btn:active{ transform:none; }
.btn-main{ background:linear-gradient(145deg, var(--btn), var(--btn-deep));
  border-color:transparent; color:#fff; font-weight:700;
  box-shadow:0 3px 10px rgba(18,62,128,.26); }
.btn-main:hover{ color:#fff; border-color:transparent;
  box-shadow:0 5px 14px rgba(18,62,128,.32); }
.btn-danger{ color:var(--red-ink); border-color:var(--red-bg); background:var(--red-bg); }
.btn-danger:hover{ background:var(--red); color:#fff; border-color:var(--red); }
.btn-off{ color:var(--amber-ink); border-color:var(--amber-bg); background:var(--amber-bg); }
.btn-off:hover{ background:var(--amber); color:#fff; border-color:var(--amber); }
.btn-on{ color:var(--green-ink); border-color:var(--green-bg); background:var(--green-bg); }
.btn-on:hover{ background:var(--green); color:#fff; border-color:var(--green); }
.btn:disabled{ opacity:.5; cursor:default; transform:none; }

/* ---------- کادرها ---------- */
.row{ display:flex; gap:12px; flex-wrap:wrap; align-items:flex-end; }
.fld{ display:flex; flex-direction:column; gap:6px; min-width:150px; flex:1; }
/* بدونِ این، صفتِ hidden روی .fld بی‌اثر است: display:flex بر
   display:none ِ مرورگر می‌چربد و کادر پنهان‌شده همچنان دیده می‌شود. */
/* فرم‌های پنل با قلمِ خودِ صفحه.

   مرورگر برای select و input و textarea قلمِ خودش را می‌گذارد، نه
   قلمِ صفحه را — و آن قلم برای فارسی Arial بود. نتیجه‌اش در فرمِ
   «اشتراکِ بخش» دیده می‌شد: برچسب‌ها وزیرمتن و کادرها ارییل، با
   کشیدگی و فاصله‌گذاریِ متفاوت در یک ردیف.

   این یک قاعده همهٔ فرم‌های پنل را درست می‌کند، نه فقط آن یکی. */
select, option, optgroup, input, textarea, button{ font-family:var(--font); }

.fld[hidden]{ display:none; }
.fld label{ font-size:11.5px; color:var(--ink-soft); font-weight:500; }
.fld input, .fld select{ padding:10px 11px; border:1px solid var(--line);
  border-radius:var(--r-sm); font-family:var(--font); font-size:13px;
  background:var(--paper-2); color:var(--ink);
  transition:border-color .15s, box-shadow .15s, background .15s; }
.fld input::placeholder{ color:var(--ink-faint); }
.fld input:focus, .fld select:focus{ outline:none; border-color:var(--brass);
  background:var(--white); box-shadow:var(--glow); }
.hint{ font-size:11.5px; color:var(--ink-faint); line-height:2; margin-top:8px; }
.hint2{ font-size:11px; color:var(--ink-faint); font-weight:400; }
/* ---------- جدولِ کدهای تخفیف ---------- */
.cptab{ width:100%; border-collapse:collapse; font-size:13px; }
.cptab th{ text-align:start; font-weight:600; color:var(--ink-soft); font-size:11.5px;
  padding:6px 8px; border-bottom:1px solid var(--line); }
.cptab td{ padding:8px; border-bottom:1px solid var(--line-soft); color:var(--ink); }
.cptab tr:last-child td{ border-bottom:0; }
.cptab tr.cpdead td{ color:var(--ink-faint); text-decoration:line-through; }
.cptab tr.cpdead td:last-child{ text-decoration:none; }
/* ---------- سفارش‌ها ---------- */
.ordrow{ border:1px solid var(--line); border-radius:var(--r); padding:14px 16px;
  margin-bottom:11px; background:var(--white); }
.ohead{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px; }
.ono{ font-weight:700; font-size:15px; letter-spacing:.05em; color:var(--brass-ink); }
.ordrow .acts{ display:flex; gap:8px; flex-wrap:wrap; margin-top:11px; }
.pill-fin{ background:var(--s-fin-bg); color:var(--s-fin); }
.pill-it{ background:var(--s-it-bg); color:var(--s-it); }
/* ---------- گفتگوهای پشتیبانی ---------- */
.thread{ border:1px solid var(--line); border-radius:var(--r); margin-bottom:12px;
  overflow:hidden; background:var(--paper-2); }
.thead{ display:flex; align-items:center; gap:9px; flex-wrap:wrap;
  padding:10px 13px; background:var(--white); border-bottom:1px solid var(--line-soft);
  font-size:13px; }
.mbody{ padding:11px 13px; display:flex; flex-direction:column; gap:7px;
  max-height:280px; overflow:auto; }
.mline{ display:flex; gap:9px; align-items:baseline; font-size:13px; line-height:1.9; }
.mline .mt{ font-size:10.5px; color:var(--ink-faint); white-space:nowrap; flex:none; }
.mline .mx{ padding:6px 11px; border-radius:var(--r-sm); }
.mline.in .mx{ background:var(--white); border:1px solid var(--line); }
.mline.out{ flex-direction:row-reverse; }
.mline.out .mx{ background:var(--brass-bg); color:var(--brass-ink); }
.mreply{ display:flex; gap:8px; padding:10px 13px; border-top:1px solid var(--line-soft);
  background:var(--white); }
.mreply .rtext{ flex:1; padding:9px 11px; border:1px solid var(--line);
  border-radius:var(--r-sm); background:var(--paper-2); color:var(--ink);
  font-family:var(--font); font-size:13px; }
.mreply .rtext:focus{ outline:none; border-color:var(--brass); box-shadow:var(--glow); }
/* یک ردیفِ پلن: نام، قیمت، مدت، توضیح، و دکمهٔ برداشتن */
/* هشت خانه: نام، نوع، قیمتِ پایه، تا چند نفر، هر نفرِ اضافه، روز،
   توضیح، و دکمهٔ حذف. پیش از این پنج ستون بود و سه فیلدِ تازه
   سطرِ دوم را به‌هم می‌ریخت. */
.planrow{ display:grid; gap:8px; align-items:center; margin-bottom:8px;
  grid-template-columns: 1.2fr 1.1fr .85fr .6fr .8fr .5fr 1.2fr auto; }
@media (max-width:1100px){ .planrow{ grid-template-columns:1fr 1fr 1fr auto; } }
@media (max-width:640px){ .planrow{ grid-template-columns:1fr 1fr; } }
.planrow select{ width:100%; padding:9px 8px; border:1px solid var(--line);
  border-radius:9px; font-family:inherit; font-size:12.5px;
  background:var(--white); color:var(--ink); }

/* ---------- قیمتِ آپشن‌ها ----------
   سه گروه کنارِ هم؛ داخلِ هر گروه، هر بخش یک سطر با نام در یک سو و
   کادرِ قیمت در سوی دیگر. بدونِ این، همه پشتِ هم در یک خط می‌نشستند. */
.vprice{ display:grid; gap:16px; grid-template-columns:repeat(auto-fit, minmax(240px,1fr)); }
.vprice-g{ border:1px solid var(--line); border-radius:12px; padding:12px 13px;
  background:var(--paper,#F6F8FB); }
.vprice-g > b{ display:block; font-size:12.5px; margin-bottom:9px; color:var(--ink); }
.vprice-row{ display:flex; align-items:center; justify-content:space-between;
  gap:10px; padding:5px 0; font-size:12.5px; }
.vprice-row + .vprice-row{ border-top:1px solid var(--line); }
.vprice-row > span{ flex:1 1 auto; min-width:0; color:var(--ink-soft); }
.vprice-row input{ flex:0 0 110px; width:110px; padding:7px 9px;
  border:1px solid var(--line); border-radius:8px; font-family:inherit;
  font-size:12px; background:var(--white); color:var(--ink); }
.vprice-row em{ flex:0 0 auto; font-style:normal; font-size:11.5px; color:var(--ink-faint); }
.vprice-row.free > span{ color:var(--ink-faint); }
.planrow input{ width:100%; padding:9px 11px; border:1px solid var(--line);
  border-radius:var(--r-sm); background:var(--paper-2); color:var(--ink);
  font-family:var(--font); font-size:13px; }
.planrow input:focus{ outline:none; border-color:var(--brass); box-shadow:var(--glow); }
.planrow .x{ width:32px; height:32px; border-radius:var(--r-sm); border:1px solid var(--line);
  background:var(--white); color:var(--red-ink); cursor:pointer; line-height:1; }
.planrow .x:hover{ background:var(--red-bg); border-color:var(--red-bg); }
.hint b{ color:var(--ink-soft); }

/* ---------- کارت کارتابل ---------- */
/* ۳۵۲ پیکسل یعنی روی نمایشگرِ ۱۵۰۰ فقط سه ستون جا می‌شد و کارتِ
   چهارم تنها در ردیفِ بعد می‌ماند با یک ردیفِ خالیِ بزرگ کنارش.
   حالا کارت کوتاه‌تر هم هست، پس ۳۱۰ کافی است و چهار ستون می‌نشیند. */
.plist{ display:grid; grid-template-columns:repeat(auto-fill, minmax(310px,1fr)); gap:14px;
  align-items:stretch; }
.pcard{ display:flex; flex-direction:column; }
.pcard .acts{ margin-top:auto; }
.pcard{ position:relative; background:var(--white); border:1px solid var(--line);
  border-radius:var(--r-lg); box-shadow:var(--sh-1); padding:18px 17px 16px;
  overflow:hidden; transition:box-shadow .22s, transform .18s, border-color .18s; }
/* پیش از این تنها رنگِ کارت همین سه پیکسل بود و بقیه‌اش خاکستری
   روی سفید. حالا سرِ کارت — نشانه و نام و نشان‌ها — روی یک تهِ‌رنگِ
   خیلی کم‌رنگ از رنگِ خودِ نوع می‌نشیند، پس در یک نگاه معلوم است
   کدام کارت از کدام جنس است. */
.pcard::before{ content:""; position:absolute; inset:0 0 auto 0; height:3px;
  background:var(--accent, var(--brass)); opacity:.9; z-index:1; }
.pcard{ padding-top:0; }
.pcard .facts{ border-top:0; padding-top:0; }
/* یک هالهٔ نرم از رنگِ خودِ نوع، که فقط موقعِ نزدیک‌شدن دیده می‌شود */
.pcard::after{ content:""; position:absolute; inset:-40% -30% auto auto;
  width:190px; height:190px; border-radius:50%; pointer-events:none;
  background:radial-gradient(circle, var(--accent, var(--brass)), transparent 68%);
  opacity:0; transition:opacity .3s; }
.pcard:hover{ box-shadow:var(--sh-2); transform:translateY(-3px);
  border-color:color-mix(in srgb, var(--accent, var(--brass)) 35%, var(--line)); }
.pcard:hover::after{ opacity:.07; }
.pcard > *{ position:relative; }
.pcard.k-it{ --accent:var(--s-it); }
.pcard.k-fin{ --accent:var(--s-fin); }
.pcard.k-gen{ --accent:var(--s-gen); }
.pcard.off{ opacity:.75; }
.pcard.off::before{ background:var(--amber); }
.pc-head{ display:flex; align-items:flex-start; gap:10px;
  margin:0 -17px 12px; padding:16px 17px 13px;
  background:linear-gradient(to left,
    color-mix(in srgb, var(--accent, var(--brass)) 9%, transparent),
    color-mix(in srgb, var(--accent, var(--brass)) 3%, transparent) 70%,
    transparent);
  border-bottom:1px solid color-mix(in srgb, var(--accent, var(--brass)) 15%, var(--line-soft)); }
.pc-head .urlrow{ margin-bottom:0; }
.pc-ic{ width:36px; height:36px; flex:none; border-radius:12px; font-size:17px;
  display:flex; align-items:center; justify-content:center;
  background:var(--accent-bg, var(--brass-bg)); }
.pcard.k-it .pc-ic{ background:var(--s-it-bg); }
.pcard.k-fin .pc-ic{ background:var(--s-fin-bg); }
.pcard.k-gen .pc-ic{ background:var(--s-gen-bg); }
.pcard h3{ margin:0; font-size:15px; display:flex; align-items:center;
  gap:6px; flex-wrap:wrap; line-height:1.6; }
.pill{ font-size:10px; padding:2px 8px; border-radius:999px; font-weight:700;
  line-height:1.8; }
.pill-it{ background:var(--s-it-bg); color:var(--s-it); }
.pill-fin{ background:var(--s-fin-bg); color:var(--s-fin); }
.pill-gen{ background:var(--s-gen-bg); color:var(--s-gen); }
.pill-builtin{ background:var(--amber-bg); color:var(--amber-ink); }
.pill-off{ background:var(--red-bg); color:var(--red-ink); }
.urlrow{ display:flex; align-items:center; gap:5px; margin:3px 0 12px; }
.pcard .url{ font-size:11.5px; color:var(--brass-ink); text-decoration:none;
  direction:ltr; display:inline-block; padding:3px 9px; border-radius:7px;
  background:var(--paper-2); border:1px solid var(--line-soft);
  transition:border-color .15s, background .15s;
  max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pcard .url:hover{ border-color:var(--brass); background:var(--white); }
.copy{ border:1px solid var(--line-soft); background:var(--paper-2);
  color:var(--ink-faint); border-radius:7px; padding:3px 7px; font-size:11px;
  cursor:pointer; line-height:1.7; transition:color .15s, border-color .15s; }
.copy:hover{ color:var(--brass-ink); border-color:var(--brass); }
.copy.done{ color:var(--green-ink); border-color:var(--green); }
/* واقعیت‌های کوتاه در دو ستون. نسخهٔ اولِ همین بازطراحی هر کدام را
   در یک جعبهٔ جدا گذاشت و نتیجه بدتر از فهرستِ قبلی شد: کارت
   بلندتر، و «—» حالا جعبه هم داشت. جعبه برای چیزی است که باید دیده
   شود، نه برای چیزی که نیست.

   دو ستون یعنی همان شش واقعیت در سه خط، با برچسبِ ریزِ بالا به‌جای
   ستونِ ۱۱۲پیکسلیِ کنار. */
.facts{ display:grid; grid-template-columns:1fr 1fr; gap:9px 14px;
  border-top:1px solid var(--line-soft); padding-top:12px; margin-bottom:11px; }
.facts .f{ min-width:0; }
.facts .f i{ display:block; font-style:normal; font-size:9.5px;
  color:var(--ink-faint); line-height:1.55; }
.facts .f b{ display:block; font-size:12.5px; font-weight:600; color:var(--ink);
  line-height:1.65; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.facts .f.f-user{ grid-column:1 / -1; }
.facts .f.f-user b{ display:flex; align-items:center; gap:4px; }
.facts .f.f-user .copy{ padding:1px 5px; border:0; background:transparent;
  color:var(--ink-faint); }
/* «نیست» نباید به‌اندازهٔ «هست» پررنگ باشد. */
.facts .f.f-dim b{ color:var(--ink-faint); font-weight:500; }
.facts .f.f-yes b{ color:var(--green-ink); }
.facts .f.f-warn b{ color:var(--amber-ink); }
/* کارتابلی که ماه‌هاست باز نشده. قرمز نه چون خراب است، چون باید
   دیده شود. */
.facts .f.f-bad b{ color:var(--red-ink); }

/* ---------- پیش‌نمایشِ خلاصهٔ صبحگاهی ----------
   عمداً شبیهِ پیام‌رسان است نه شبیهِ پنل: ادمین باید همان چیزی را
   ببیند که در تلگرام می‌آید، نه ترجمه‌اش به زبانِ این صفحه. */
.dg-prev{ margin-top:8px; border:1px solid var(--line);
  border-radius:10px; padding:10px 12px; background:var(--line-soft); }
.dg-head{ font-size:12px; color:var(--ink-faint); margin-bottom:6px; }
.dg-body{ margin:0; white-space:pre-wrap; word-break:break-word;
  font-family:var(--font-body); font-size:13px; line-height:1.9;
  color:var(--ink); background:var(--white); border:1px solid var(--line);
  border-radius:8px; padding:10px 12px; max-height:340px; overflow:auto; }
.dg-foot{ margin-top:7px; font-size:12px; color:var(--ink-soft);
  line-height:1.8; }
.dg-sw{ margin-top:8px; }
@media (max-width:420px){ .facts{ grid-template-columns:1fr; } }

/* چیزهای بلند — فهرستِ بخش‌ها، دسترسی‌ها — تمامِ عرض. برچسب بالا،
   متن زیرش و تا دو خط باز می‌شود؛ قبلاً در ستونِ باریک با «…»
   بریده می‌شد و معلوم نبود چه چیزی جا مانده. */
.longrow{ margin:0 0 7px; min-width:0; }
.longrow i{ display:block; font-style:normal; font-size:9.5px;
  color:var(--ink-faint); line-height:1.6; }
.longrow p{ margin:0; font-size:12px; color:var(--ink-soft); line-height:1.75;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;
  overflow:hidden; }
.pcard .acts{ display:flex; gap:6px; flex-wrap:wrap;
  border-top:1px solid var(--line-soft); padding-top:13px; }
.pcard .acts .btn{ padding:6px 11px; font-size:11.5px; }
.pcard .acts .btn-ic{ padding:6px 9px; font-size:13px; line-height:1.4; }

/* ---------- نوار جستجو ---------- */
/* روی صفحهٔ باریک، کادرِ جستجو و دو دکمهٔ پشتیبان کنارِ هم جا نمی‌شدند
   و صد پیکسل از لبه می‌زدند بیرون — کلِ پنل افقی می‌لغزید. حالا
   می‌شکنند: کادر یک خطِ کامل، دکمه‌ها خطِ بعد. */
.findbar{ display:flex; gap:9px; align-items:center; margin-bottom:14px; flex-wrap:wrap; }
.findbar .btn{ flex:none; }
.findbar input{ min-width:0; }
@media (max-width:560px){
  .findbar input{ flex:1 1 100%; }
  .findbar .btn{ flex:1 1 auto; }
}
.bk-note{ font-size:12.5px; line-height:1.9; color:var(--ink-soft); margin:8px 2px 0; min-height:20px; }
.bk-note.bad{ color:#A6222B; }
.bk-note.good{ color:#1E7A4A; }
.bk-note.warn{ color:#B5791B; }
.findbar input{ flex:1; padding:10px 13px; border:1px solid var(--line);
  border-radius:var(--r); font-family:var(--font); font-size:13px;
  background:var(--white); color:var(--ink); box-shadow:var(--sh-1);
  transition:border-color .15s, box-shadow .15s; }
.findbar input::placeholder{ color:var(--ink-faint); }
.findbar input:focus{ outline:none; border-color:var(--brass); box-shadow:var(--glow); }
.findbar .n{ font-size:11.5px; color:var(--ink-faint); white-space:nowrap; }
/* ...به‌جز گزارشِ پشتیبان، که برخلافِ شمارنده‌های کنارش یک جملهٔ کامل
   است («آخرین پشتیبانِ خودکار: … — … — ۱۹۳، 5.8M، نسخهٔ ساعتی، ۱
   پیوست»). با nowrap روی صفحهٔ ۳۶۰ پیکسلی ۳۷۹ پیکسل می‌شد و کلِ
   صفحه را افقی می‌لغزاند. */
.findbar #opsLine{ white-space:normal; min-width:0; }

/* ---------- انتخاب نوع کارتابل ---------- */
.kinds{ display:grid; grid-template-columns:repeat(auto-fit, minmax(210px,1fr));
  gap:10px; margin-bottom:16px; }
.kind{ text-align:right; border:1px solid var(--line); background:var(--paper-2);
  border-radius:var(--r); padding:13px 14px; cursor:pointer; font-family:var(--font);
  color:var(--ink); transition:border-color .15s, background .15s, box-shadow .15s; }
.kind:hover{ border-color:var(--brass); background:var(--white); }
.kind.on{ border-color:var(--brass); background:var(--white); box-shadow:var(--glow); }
.kind .kt{ font-size:13.5px; font-weight:700; display:flex; align-items:center; gap:7px; }
.kind .kn{ font-size:11.5px; color:var(--ink-faint); line-height:1.95; margin-top:5px; }

/* ---------- بخش‌هایی که باز یا بسته‌اند ---------- */
.feats{ display:grid; grid-template-columns:repeat(auto-fit, minmax(230px,1fr)); gap:8px; }
.feat{ display:flex; gap:9px; align-items:flex-start; padding:10px 11px;
  border:1px solid var(--line); border-radius:var(--r-sm); background:var(--paper-2);
  cursor:pointer; transition:border-color .15s, background .15s; }
.feat:hover{ border-color:var(--brass); background:var(--white); }
.feat input{ margin:3px 0 0; accent-color:var(--brass); width:15px; height:15px;
  flex:none; cursor:pointer; }
.feat .ft{ font-size:12.5px; font-weight:600; }
.feat .fn{ font-size:11.5px; color:var(--ink-faint); line-height:1.85; }
.feat.closed{ background:var(--red-bg); border-color:var(--red-bg); }
.feat.closed .ft{ color:var(--red-ink); }

/* ---------- بخش‌های شخصی ---------- */
.secrow{ display:flex; gap:8px; align-items:center; margin-bottom:8px; flex-wrap:wrap;
  background:var(--paper-2); border:1px solid var(--line-soft);
  border-radius:var(--r-sm); padding:8px; }
.secrow input, .secrow select{ padding:8px 10px; border:1px solid var(--line);
  border-radius:8px; font-family:var(--font); font-size:12.5px;
  background:var(--white); color:var(--ink); }
.secrow input:focus, .secrow select:focus{ outline:none; border-color:var(--brass);
  box-shadow:var(--glow); }
.secrow input.bad{ border-color:var(--red); background:var(--red-bg); }
.secrow .stitle{ flex:1; min-width:130px; }
.secrow .scols{ flex:1.4; min-width:160px; }
.x{ border:0; background:transparent; color:var(--red-ink); font-size:15px;
  cursor:pointer; padding:3px 7px; border-radius:7px; transition:background .15s; }
.x:hover{ background:var(--red-bg); }

/* ---------- پیام ---------- */
/* کادرِ پیام شناور است: نه چیزی را هل می‌دهد، نه صفحه را تکان
   می‌دهد. هر جای فهرست که باشی، پیام را می‌بینی. */
#msg{ position:fixed; top:72px; inset-inline:0; margin-inline:auto; z-index:95;
  width:min(620px, calc(100vw - 24px)); pointer-events:none; }
@media (max-width:760px){ #msg{ top:60px; } }
#msg:empty{ display:none; }
.msg{ position:relative; pointer-events:auto;
  padding:12px 36px 12px 14px; border-radius:var(--r); font-size:12.5px; line-height:2.1;
  margin:0 0 10px; white-space:pre-wrap; word-break:break-word;
  max-height:min(60vh, 460px); overflow:auto;
  animation:rise .3s cubic-bezier(.2,.8,.3,1); box-shadow:var(--sh-2, var(--sh-1)); }
/* نشانهٔ بستن با CSS نوشته می‌شود، نه با متن: متنش داخلِ
   textContentِ پیام می‌نشست و هر کسی که پیام را می‌خواند، یک «✕»
   هم سرِ جمله می‌دید. */
.msg-x{ position:absolute; top:6px; inset-inline-end:8px; border:0; background:none;
  cursor:pointer; font-size:13px; line-height:1; color:inherit; opacity:.6; padding:4px; }
.msg-x::before{ content:"✕"; }
.msg-x:hover{ opacity:1; }
/* فهرستی که دارد تازه می‌شود: کم‌رنگ، نه خالی */
.is-busy{ opacity:.55; transition:opacity .15s; }
.msg-ok{ background:var(--green-bg); color:var(--green-ink);
  border:1px solid transparent; border-right:3px solid var(--green); }
.msg-bad{ background:var(--red-bg); color:var(--red-ink);
  border:1px solid transparent; border-right:3px solid var(--red); }
.msg b{ font-weight:700; }
.msg code{ font-family:ui-monospace, Menlo, Consolas, monospace; direction:ltr;
  display:inline-block; background:var(--white); padding:5px 11px; border-radius:8px;
  font-size:13.5px; letter-spacing:.6px; margin:3px 0; box-shadow:var(--sh-1);
  color:var(--ink); }

/* ---------- گزارش ---------- */
.grid2{ display:grid; grid-template-columns:repeat(auto-fit, minmax(320px,1fr)); gap:14px; }
.mix{ display:flex; height:26px; border-radius:8px; overflow:hidden; gap:2px;
  background:var(--line-soft); margin-bottom:12px; }
.mix i{ display:block; }
.legend{ display:flex; gap:16px; flex-wrap:wrap; font-size:12px; color:var(--ink-soft); }
.legend b{ display:inline-flex; align-items:center; gap:6px; font-weight:500; }
.legend b::before{ content:""; width:10px; height:10px; border-radius:3px;
  background:var(--c); flex:none; }
.legend .v{ color:var(--ink); font-weight:700; }

/* میله‌های افقی — یک رنگ، چون اندازه را نشان می‌دهند نه هویت را */
.bars{ display:flex; flex-direction:column; gap:9px; }
.bar-row{ display:grid; grid-template-columns:86px 1fr auto; gap:10px; align-items:center;
  font-size:12px; }
.bar-row .nm{ color:var(--ink-soft); overflow:hidden; text-overflow:ellipsis;
  white-space:nowrap; }
/* فلکس، نه بلاک: در راست‌چین جای شروعِ میله باید بدون ابهام سمتِ راست
   باشد — میله از راست رشد می‌کند، هم‌جهت با خواندن. */
.bar-track{ display:flex; justify-content:flex-start; height:16px;
  background:var(--bar-soft); border-radius:5px; overflow:hidden; }
.bar-fill{ display:block; height:100%; flex:none; background:var(--bar); border-radius:5px;
  transition:width .5s cubic-bezier(.2,.8,.3,1); }
.bar-row .v{ color:var(--ink); font-weight:600; font-variant-numeric:tabular-nums;
  min-width:56px; text-align:left; direction:ltr; }

/* ستون‌های روزانه */
.cols{ display:flex; align-items:flex-end; gap:2px; height:104px;
  padding-bottom:2px; border-bottom:1px solid var(--line); }
.col{ flex:1; min-width:3px; background:var(--bar); border-radius:3px 3px 0 0;
  min-height:2px; transition:opacity .15s; }
.col.zero{ background:var(--line); }
.col:hover{ opacity:.65; }
.cols-x{ display:flex; justify-content:space-between; font-size:11px;
  color:var(--ink-faint); margin-top:7px; }

.chart-empty{ color:var(--ink-faint); font-size:12.5px; text-align:center;
  padding:26px 10px; }
.chip{ display:inline-flex; align-items:center; gap:5px; font-size:11px;
  padding:2px 9px; border-radius:999px; font-weight:600; white-space:nowrap; }
.chip-ok{ background:var(--green-bg); color:var(--green-ink); }
.chip-warn{ background:var(--amber-bg); color:var(--amber-ink); }
.chip-bad{ background:var(--red-bg); color:var(--red-ink); }
.chip-none{ background:var(--line-soft); color:var(--ink-faint); }

/* ---------- سیاهه ---------- */
.tbl{ overflow-x:auto; border:1px solid var(--line-soft); border-radius:var(--r); }
table{ width:100%; border-collapse:collapse; font-size:12px; }
th,td{ padding:9px 11px; border-bottom:1px solid var(--line-soft); text-align:right; }
tbody tr:last-child td{ border-bottom:0; }
tbody tr:hover{ background:var(--paper-2); }
th{ color:var(--ink-faint); font-weight:600; font-size:11px;
  background:var(--paper-2); position:sticky; top:0; }
td.ltr{ direction:ltr; text-align:left; color:var(--ink-soft); }

/* ---------- پنجره ---------- */
.ov{ position:fixed; inset:0; z-index:80; display:flex; align-items:center;
  justify-content:center; padding:18px;
  background:rgba(8,22,38,.55); backdrop-filter:blur(3px);
  animation:fade .2s ease; }
@keyframes fade{ from{ opacity:0; } to{ opacity:1; } }
.ov[hidden]{ display:none; }
.ov-box{ background:var(--white); border:1px solid var(--line);
  border-radius:var(--r-lg); box-shadow:var(--sh-3); padding:24px;
  width:100%; max-width:560px; max-height:88vh; overflow:auto;
  animation:rise .28s cubic-bezier(.2,.8,.3,1); }
.ov-box h2{ margin:0 0 5px; font-size:16px;
  position:sticky; top:-24px; background:var(--white); padding:2px 0 6px;
  z-index:2; }
/* کفِ پنجره می‌چسبد: در فهرست‌های بلند، «ذخیره» همیشه دیده می‌شود. */
.ov-acts{ display:flex; gap:9px; margin-top:20px;
  border-top:1px solid var(--line-soft); padding-top:16px;
  position:sticky; bottom:-24px; background:var(--white); padding-bottom:4px; }
/* ---------- فاکتور فروش ----------
   داخلِ همان پنجرهٔ معمولی می‌نشیند، ولی موقعِ چاپ تنها چیزی است که
   روی کاغذ می‌رود: بقیهٔ صفحه با media print خاموش می‌شود. چون خروجی
   را مرورگر می‌سازد، «ذخیرهٔ PDF» هم همان دکمهٔ چاپ است. */
.ov-box.inv{ max-width:760px; }
.invoice{ color:#111; }
.inv-top{ display:flex; align-items:flex-start; justify-content:space-between;
  gap:16px; flex-wrap:wrap; border-bottom:2px solid var(--line); padding-bottom:14px; }
.inv-top .who h3{ margin:0 0 4px; font-size:17px; letter-spacing:.02em; }
.inv-top .who div{ font-size:11.5px; color:var(--ink-soft); line-height:1.9; }
.inv-title{ text-align:left; }
/* فقط عنوانِ «فاکتور فروش»، نه هر b ای که داخلِ این بلوک می‌افتد —
   وگرنه شمارهٔ فاکتور هم هم‌قدِ عنوان می‌شد. */
.inv-title > b{ display:block; font-size:15px; margin-bottom:4px; }
.inv-title span{ font-size:11.5px; color:var(--ink-soft); line-height:1.9; }
.inv-title span b{ font-size:12px; color:var(--ink); letter-spacing:.04em; }
.inv-meta{ display:grid; grid-template-columns:1fr 1fr; gap:6px 18px;
  margin:14px 0 16px; font-size:12.5px; }
.inv-meta .r{ display:flex; gap:8px; }
.inv-meta .r span:first-child{ color:var(--ink-faint); min-width:82px; }
.inv-meta .r span:last-child{ font-weight:600; }
table.inv-tab{ width:100%; border-collapse:collapse; font-size:12.5px; }
table.inv-tab th{ background:var(--paper-2); color:var(--ink-soft); font-weight:700;
  padding:9px 8px; border:1px solid var(--line); text-align:center; }
table.inv-tab td{ padding:9px 8px; border:1px solid var(--line); text-align:center; }
table.inv-tab td.desc{ text-align:right; }
.inv-sum{ margin-top:14px; margin-inline-start:auto; width:min(320px,100%);
  font-size:12.5px; }
.inv-sum .r{ display:flex; justify-content:space-between; gap:12px; padding:6px 2px;
  border-bottom:1px dashed var(--line); }
.inv-sum .r.total{ border-bottom:0; border-top:2px solid var(--line); margin-top:4px;
  padding-top:10px; font-size:14px; font-weight:800; }
.inv-sum .r.off span:last-child{ color:var(--green-ink); }
.inv-pay{ margin-top:18px; padding:12px 14px; border:1px solid var(--line);
  border-radius:var(--r); background:var(--paper-2); font-size:12px; line-height:2; }
.inv-pay b{ font-variant-numeric:tabular-nums; letter-spacing:.06em; }
.inv-foot{ margin-top:16px; font-size:11px; color:var(--ink-faint); line-height:1.9;
  border-top:1px solid var(--line-soft); padding-top:10px; }

@media print{
  /* هر چیزی جز پنجره از کاغذ برداشته می‌شود؛ خودِ پنجره هم از حالتِ
     شناور درمی‌آید وگرنه فقط یک صفحهٔ آن چاپ می‌شد.

     «:not([hidden])» دو جا لازم است و نبودش گران بود: «display:block
     !important» از صفتِ hidden قوی‌تر است، پس با Ctrl+P و پنجرهٔ بسته،
     کلِ پنل خاموش می‌شد و یک پنجرهٔ خالی — یا ماندهٔ پنجرهٔ قبلی — روی
     کاغذ می‌رفت. حالا تا پنجره‌ای باز نباشد، این بخش ساکت است و پنل
     همان‌طور که دیده می‌شود چاپ می‌شود. */
  body:has(> .ov:not([hidden])) > *{ display:none !important; }
  body > .ov:not([hidden]){ display:block !important; position:static; padding:0;
    background:none; backdrop-filter:none; animation:none; }
  /* «.ov-box.inv» دو کلاسه است و از این قاعده قوی‌تر؛ اگر اسمش این‌جا
     نیاید، فاکتور روی کاغذ همان ۷۶۰ پیکسل می‌ماند و گوشهٔ صفحه می‌چسبد. */
  .ov-box, .ov-box.inv{ max-width:none; width:100%; max-height:none; overflow:visible;
    border:0; box-shadow:none; padding:0; margin:0; animation:none; }
  .ov-acts, .inv-noprint{ display:none !important; }
  .invoice{ color:#000; }
  table.inv-tab th{ background:#EFEFEF !important; -webkit-print-color-adjust:exact; }
  @page{ margin:14mm; }
}

/* ---------- سازمان ----------
   همان قابِ بخش‌های مشترک، فقط با تورفتگی که عمق را نشان بدهد. خطِ
   عمودیِ سمتِ شروع، زیرمجموعه بودن را از یک نگاه معلوم می‌کند. */
/* ---------- قابِ کارت‌ها: بخش‌های مشترک و گروه‌های سازمانی ----------
   یک شکل برای هر دو. جدا که بودند، فقط یکی‌دو پیکسل با هم فرق داشتند —
   که خودش نشانهٔ کپی بود، نه تصمیم — و هر تغییرِ ظاهری دو جا لازم داشت. */
.shbox, .orgrow{ border:1px solid var(--line); border-radius:var(--r); padding:14px 16px;
  margin-bottom:11px; background:var(--paper-2); }
.shbox .h, .orgrow .h{ display:flex; align-items:center; gap:9px; flex-wrap:wrap; margin-bottom:8px; }
.shbox .h b, .orgrow .h b{ font-size:14px; }
.shbox .h .ic, .orgrow .h .ic{ font-size:16px; }
.shbox .mem, .orgrow .mem{ display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; }
.shbox .mem .p, .orgrow .mem .p{ font-size:11.5px; background:var(--white);
  border:1px solid var(--line); border-radius:999px; padding:3px 10px; color:var(--ink-soft); }
.shbox .mem .none, .orgrow .mem .none{ color:var(--amber-ink); border-color:var(--amber);
  background:var(--amber-bg); }
.shbox .acts, .orgrow .acts{ display:flex; gap:8px; margin-top:12px; flex-wrap:wrap; }
/* تنها چیزی که مالِ خودِ درخت است */
.orgrow .h .branch{ color:var(--ink-faint); font-size:15px; }
.shcols{ font-size:11.5px; color:var(--ink-faint); line-height:1.9; }
.shpick{ display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:7px;
  margin-top:7px; }
.shpick .kk{ font-size:11px; color:var(--ink-faint); }
.shpick label, .shlock{ display:flex; align-items:center; gap:8px; font-size:12.5px;
  border:1px solid var(--line); border-radius:var(--r-sm); padding:8px 10px;
  background:var(--paper-2); cursor:pointer; }
.shpick label:hover, .shlock:hover{ border-color:var(--brass); }
.shpick input, .shlock input{ width:auto; margin:0; }
.shlock{ margin-top:7px; }
/* قاعدهٔ دسترسیِ ستون‌ها — یک ردیف برای هر ستون */
.permgrid{ display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:7px;
  margin-top:7px; }
.permrow{ display:flex; align-items:center; gap:8px; font-size:12.5px;
  border:1px solid var(--line); border-radius:var(--r-sm); padding:7px 10px;
  background:var(--paper-2); }
.permrow.cus{ flex-wrap:wrap; }
.permrow .cn{ flex:1 1 130px; min-width:110px; font-family:inherit; font-size:12.5px;
  padding:6px 9px; border:1px solid var(--line); border-radius:var(--r-sm);
  background:var(--white); color:var(--ink); }
.permrow .ck{ flex:0 0 118px; }
.permrow .co{ flex:1 1 130px; min-width:110px; font-family:inherit; font-size:12px;
  padding:6px 9px; border:1px solid var(--line); border-radius:var(--r-sm);
  background:var(--white); color:var(--ink); }
.permrow .poff[disabled]{ opacity:.3; cursor:default; }
.coladd{ display:flex; gap:8px; }
.coladd input{ flex:1; font-family:inherit; font-size:13px; padding:8px 11px;
  border:1px solid var(--line); border-radius:var(--r-sm);
  background:var(--white); color:var(--ink); }
  /* ستونی که برداشته شده: هست تا بشود برش گرداند، ولی معلوم است که
     دیگر در جدول نیست. */
  .permrow.gone{ opacity:.5; }
  .permrow.gone .pn{ text-decoration:line-through; }
  .permrow .poff{
    background:transparent; border:0; color:var(--ink-faint); cursor:pointer;
    font-size:12px; line-height:1; padding:5px 7px; border-radius:7px; flex:none;
  }
  .permrow .poff:hover{ background:var(--red-bg,#F6E1E2); color:var(--red-ink,#A6222B); }
  .permrow.gone .poff:hover{ background:var(--green-bg,#E3EFE7); color:var(--green-ink,#1E7A4A); }
.permrow .pn{ flex:0 0 auto; min-width:78px; color:var(--ink-soft); font-weight:600; }
.permrow .pf{ font-size:11.5px; color:var(--ink-faint); }
.permrow select{ flex:1; min-width:0; font-size:12px; padding:4px 6px; }
.shlock input:disabled{ cursor:default; }
.shlock:has(input:disabled){ opacity:.72; cursor:default; }

#loading{ position:fixed; inset:0; background:var(--paper); z-index:95;
  display:flex; align-items:center; justify-content:center;
  color:var(--ink-faint); font-size:13px; }

/* ---------- موبایل ---------- */
@media (max-width:560px){
  .wrap{ padding-bottom:50px; }
  .top h1{ font-size:17px; }
  .plist{ grid-template-columns:1fr; }
  .tabs{ width:100%; }
  .tabs button{ flex:1; padding:8px 10px; font-size:12px; }
  .ov-box{ padding:18px; }
  .meta .m span:first-child{ min-width:96px; }
}
{{PART:datepickcss}}
{{PART:updowncss}}
  /* آیکنِ برداری — پنل شیوه‌نامهٔ مشترکِ کارتابل را ندارد، پس
     اندازه‌اش همین‌جا نوشته می‌شود. */
  /* قلمِ همهٔ نشانه‌ها یک‌جا. این‌ها داخلِ <use> کپی می‌شوند و انتخابگرِ
   CSS به درونِ آن کپی نمی‌رسد — ولی ویژگی‌های ارث‌بر (fill و stroke)
   می‌رسند. پس به‌جای نوشتنِ پنج صفت روی دویست‌وپنجاه شکل در نقشِ
   آیکن‌ها، یک بار این‌جا نوشته می‌شود؛ نقش نصف شد.
   (شکلِ پُر صفتِ خودش را دارد و بر ارث می‌چربد.) */
svg:has(> use){
  fill:none; stroke:currentColor; stroke-width:1.6;
  stroke-linecap:round; stroke-linejoin:round;
}
svg.st-ic{ width:15px; height:15px; flex:0 0 auto; vertical-align:-2px; }
  .icon-btn svg.st-ic{ width:17px; height:17px; }
  .h .ic svg.st-ic, .ic svg.st-ic{ width:15px; height:15px; }
  .chip svg.st-ic{ width:12px; height:12px; vertical-align:-2px; }
</style>
</head>
<body>
{{PART:navicons}}

<div id="loading">در حال بارگذاری…</div>

<div id="gate" hidden>
  <form class="gate-card" id="gateForm">
    <img class="gate-mark" src="/icon-sl-144.1.png" alt="SLTech" width="68" height="68">
    <div class="brandword">SLTech</div>
    <h1 id="gateTitle">ورود به کارتابل</h1>
    <p id="gateSub">نام کاربری و رمزتان را بزنید تا وارد کارتابل خودتان شوید.</p>
    <input type="text" id="gateCode" placeholder="کدِ ربات" autocomplete="off" dir="ltr" hidden data-ascii>
    <input type="text" id="gateUser" placeholder="نام کاربری" autocomplete="username"
           dir="ltr" spellcheck="false" autocapitalize="off" data-ascii>
    <input type="password" id="gatePass" placeholder="رمز" autocomplete="current-password">
    <input type="password" id="gatePass2" placeholder="تکرار رمز" autocomplete="new-password" hidden>
    <button type="submit" id="gateBtn">ورود</button>
    <button type="button" class="btn" id="gateCodeBtn" style="width:100%; margin-top:8px;" hidden>
      فرستادن کد به ربات</button>
    <div class="gate-err" id="gateErr"></div>
    <div class="gate-note" id="gateNote"></div>
    <button type="button" class="gate-forgot" id="gateForgot">رمزم را فراموش کرده‌ام</button>
  </form>
</div>

<div class="wrap" id="app" hidden>
  <div class="topbar"><div class="top">
    <img class="mark" src="/icon-sl-144.1.png" alt="SLTech" width="42" height="42">
    <div class="titles">
      <h1>پنل کارتابل‌ها</h1>
      <p class="sub2" id="topSub"></p>
    </div>
    <div class="bell-wrap">
      <button class="icon-btn bell-btn" id="bellBtn" title="خبرها" aria-expanded="false">
        <svg class="st-ic ic-bell" aria-hidden="true"><use href="#i-bell"></use></svg><span class="bell-dot" id="bellDot" hidden></span>
      </button>
      <div class="bell-pop" id="bellPop" hidden>
        <div class="bell-head">
          <b>خبرها</b>
          <button type="button" class="bell-x" id="bellX" title="بستن">✕</button>
        </div>
        <div class="bell-list" id="bellList"></div>
        <div class="bell-foot">
          <button type="button" id="bellSeenAll">همه را دیدم</button>
        </div>
      </div>
    </div>
    <button class="icon-btn" id="themeBtn" title="تم روز و شب"><svg class="st-ic ic-moon" aria-hidden="true"><use href="#i-moon"></use></svg></button>
    <button class="btn" id="logoutBtn">خروج</button>
  </div></div>

  <div class="stats" id="stats"></div>

  <div class="tabs">
    <button data-tab="list" class="active"><svg class="st-ic ic-folder" aria-hidden="true"><use href="#i-folder"></use></svg><span class="tl">کارتابل‌ها</span></button>
    <button data-tab="report"><svg class="st-ic ic-report" aria-hidden="true"><use href="#i-report"></use></svg><span class="tl">گزارش</span></button>
    <button data-tab="new"><svg class="st-ic ic-star" aria-hidden="true"><use href="#i-star"></use></svg><span class="tl">کارتابل تازه</span></button>
    <button data-tab="orders"><svg class="st-ic ic-cart" aria-hidden="true"><use href="#i-cart"></use></svg><span class="tl">سفارش‌ها</span></button>
    <button data-tab="msgs"><svg class="st-ic ic-chat" aria-hidden="true"><use href="#i-chat"></use></svg><span class="tl">پیام‌ها</span></button>
    <button data-tab="news"><svg class="st-ic ic-mega" aria-hidden="true"><use href="#i-mega"></use></svg><span class="tl">خبرها</span></button>
    <button data-tab="articles"><svg class="st-ic ic-book" aria-hidden="true"><use href="#i-book"></use></svg><span class="tl">مقاله‌ها</span></button>
    <button data-tab="orgs"><svg class="st-ic ic-building" aria-hidden="true"><use href="#i-building"></use></svg><span class="tl">سازمان</span></button>
    <button data-tab="shared"><svg class="st-ic ic-users" aria-hidden="true"><use href="#i-users"></use></svg><span class="tl">بخش‌های مشترک</span></button>
    <button data-tab="site"><svg class="st-ic ic-gear" aria-hidden="true"><use href="#i-gear"></use></svg><span class="tl">تنظیمات سایت</span></button>
    <button data-tab="keys"><svg class="st-ic ic-key" aria-hidden="true"><use href="#i-key"></use></svg><span class="tl">کلیدها و رمز ادمین</span></button>
    <button data-tab="log"><svg class="st-ic ic-clock" aria-hidden="true"><use href="#i-clock"></use></svg><span class="tl">سیاههٔ کارها</span></button>
  </div>

  <div id="msg"></div>

  <section id="tab-list">
    <div class="findbar">
      <!-- کادرِ جستجو برداشته شد: کروم رمزِ ذخیره‌شدهٔ این دامنه را
           داخلش می‌ریخت و هیچ راهِ مطمئنی برای جلوگیری‌اش نماند. فهرستِ
           کارتابل‌ها کوتاه است و با Ctrl+F مرورگر هم پیدا می‌شود. -->
      <span class="n" id="plistCount"></span>
      <!-- پشتیبانِ همه با هم. فهرست همان لحظه از پایگاه‌داده خوانده
           می‌شود، پس کارتابلی که همین امروز ساخته شده هم داخلش هست. -->
      <button class="btn btn-sm" id="bkAll" title="یک زیپ با یک پوشه برای هر کارتابل">
        <svg class="st-ic ic-zip" aria-hidden="true"><use href="#i-zip"></use></svg> پشتیبان همه، همین حالا</button>
      <button class="btn btn-sm" id="bkAllDl" title="همان زیپ، روی همین دستگاه"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg></button>
      <span class="n" id="opsLine" title="از گزارشِ خودِ سرور">…</span>
    </div>
    <div class="bk-note" id="bkAllNote"></div>
    <div class="plist" id="plist"></div>
  </section>

  <section id="tab-report" hidden>
    <div class="panel">
      <h2>ترکیب کارتابل‌ها</h2>
      <p class="sub">هر کارتابل از کدام نوع است.</p>
      <div id="rMix"></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <h2>حجم داده</h2>
        <p class="sub">اندازهٔ چیزی که هر کارتابل روی سرور دارد — خودِ داده خوانده نمی‌شود، فقط اندازه‌اش.</p>
        <div id="rSize"></div>
      </div>
      <div class="panel">
        <h2>کارهای این پنل</h2>
        <p class="sub">سی روز گذشته.</p>
        <div id="rAct"></div>
      </div>
    </div>

    <div class="panel">
      <h2>وضعیت هر کارتابل</h2>
      <p class="sub">همان چیزی که نمودارها نشان می‌دهند، عدد به عدد.</p>
      <div id="rTable"></div>
    </div>
  </section>

  <section id="tab-new" hidden>
    <div class="panel">
      <h2>ساختن کارتابل تازه</h2>
      <p class="sub">نامِ شخص، آدرسی که کارتابلش روی آن باز می‌شود، و نام کاربری‌ای که
        با آن از صفحهٔ ورود وارد می‌شود. رمزِ ورود همین‌جا یک‌بار نشان داده می‌شود و
        بعد دیگر هیچ‌جا نیست — همان لحظه جایی یادداشتش کنید.</p>
      <div class="kinds" id="nKinds"></div>
      <div id="nViewsWrap" hidden>
        <p class="sub" style="margin:0 0 9px;">این شغل معمولاً به این بخش‌ها کار دارد —
          هر کدام را نخواستید، همین‌جا تیکش را بردارید.</p>
        <div class="feats" id="nViews"></div>
      </div>
      <div class="row">
        <div class="fld"><label>نام شخص</label><input type="text" id="nName" placeholder="مثلاً: نسرین" autocomplete="off"></div>
        <div class="fld"><label>آدرس کارتابل</label><input type="text" id="nSlug" placeholder="nasrin" dir="ltr" autocomplete="off" spellcheck="false" data-ascii></div>
        <div class="fld"><label>نام کاربری (خالی = مثل آدرس)</label>
          <input type="text" id="nUser" placeholder="nasrin" dir="ltr" autocomplete="off" spellcheck="false" data-ascii></div>
        <div class="fld"><label>چک‌لیست آماده (اختیاری)</label><select id="nJob"></select></div>
        <div class="fld"><label>رمز ورود (خالی = خودکار)</label>
          <input type="text" id="nPass" placeholder="خودش می‌سازد" dir="ltr" autocomplete="off" data-ascii></div>
        <div class="fld"><label>مهلت تا تاریخِ (خالی = بی‌مهلت)</label>
          <input type="text" id="nUntil" data-date autocomplete="off"
            placeholder="تاریخ را انتخاب کنید"></div>
      </div>
      <input type="hidden" id="nKind" value="gen">
      <div class="hint" id="nPreview"></div>
      <div style="margin-top:12px;"><button class="btn btn-main" id="nCreate">ساختن کارتابل</button></div>
    </div>
  </section>

  <section id="tab-orders" hidden>
    <div class="panel">
      <h2>سفارش‌های کارتابل</h2>
      <p class="sub">هر سفارشی که از صفحهٔ اصلی ثبت شود این‌جاست. فیشِ خریدار در
        سربرگ «پیام‌ها» می‌آید — با همان شمارهٔ فاکتور.</p>
      <div id="ordBody" class="hint">…</div>
    </div>
  </section>

  <section id="tab-msgs" hidden>
    <div class="panel">
      <h2>پیام‌های پشتیبانی</h2>
      <p class="sub">هر پیامی که به ربات‌ها یا فرمِ سایت برسد این‌جاست. جواب از همین‌جا
        هم می‌رود، هم می‌توانید در خودِ ربات روی پیام ریپلای کنید.</p>
      <div id="msgBody" class="hint">…</div>
    </div>
  </section>

  <style>
  .nwrow{ border:1px solid var(--line); border-radius:var(--r); padding:12px 14px;
    margin-bottom:9px; background:var(--paper-2); }
  .nwrow.sent{ border-color:var(--ok, #2E7D5B); }
  .nwrow .top{ display:flex; align-items:center; gap:9px; flex-wrap:wrap; margin-bottom:8px; }
  .nwrow .st{ font-size:11px; padding:2px 10px; border-radius:999px;
    border:1px solid var(--line); color:var(--ink-soft); background:var(--white); }
  .nwrow .st.sent{ border-color:var(--ok, #2E7D5B); color:var(--ok, #2E7D5B); font-weight:700; }
  .nwrow .when{ font-size:11px; color:var(--ink-faint); margin-right:auto; }
  .nwrow input.ic{ width:52px; text-align:center; }
  .nwrow input.ti{ flex:1 1 220px; min-width:0; }
  .nwrow textarea{ width:100%; box-sizing:border-box; min-height:58px; margin-bottom:8px; }
  .nwrow .acts{ display:flex; gap:7px; flex-wrap:wrap; align-items:center; }
  .nwrow .acts label{ font-size:11.5px; color:var(--ink-soft); display:flex;
    align-items:center; gap:5px; }
  </style>
  <!-- مقاله‌های دامنهٔ پنل. مقاله‌های فروشگاه جای دیگری‌اند و حالا که
       دو سایت جدا شده‌اند، این یکی خودش را لازم داشت. -->
  <section id="tab-articles" hidden>
    <div class="panel">
      <h2>مقاله‌های sltech.ir</h2>
      <p class="sub">هرچه این‌جا بنویسید و «منتشر» بزنید، در
        <code>sltech.ir/maghale/</code> دیده می‌شود و به نقشهٔ سایت می‌رود.
        متنش ساده است، نه HTML: خطِ خالی یعنی پاراگرافِ تازه،
        <code>## </code> اولِ خط یعنی تیتر، و <code>- </code> یعنی فهرست.</p>
      <div class="nwrow">
        <div class="top">
          <input class="ic" id="arSlug" placeholder="neshani-english" dir="ltr" style="flex:0 0 190px">
          <input class="ti" id="arTitle" placeholder="عنوانِ مقاله">
        </div>
        <input id="arExcerpt" placeholder="یک جملهٔ کوتاه — در فهرست و در گوگل همین دیده می‌شود">
        <textarea id="arBody" rows="10" placeholder="متنِ مقاله…"></textarea>
        <div class="acts">
          <label><input type="checkbox" id="arPub" checked> منتشر شود</label>
          <button class="btn" id="arSave">ذخیره</button>
          <button class="btn btn-ghost" id="arNew">نوشتهٔ تازه</button>
          <span class="set-state" id="arState"></span>
        </div>
      </div>
      <div id="arList" class="nwlist"></div>
    </div>
  </section>

  <section id="tab-news" hidden>
    <div class="panel">
      <h2>خبرهای کارتابل</h2>
      <p class="sub">هر بخش یا کارِ تازه‌ای که روی کارتابل‌ها می‌آید، اول این‌جا به‌شکلِ
        <b>پیش‌نویس</b> می‌نشیند. متنش را هرطور خواستید عوض کنید؛ تا «ارسال به همه» را
        نزنید هیچ کاربری نمی‌بیندش. بعد از ارسال، خبر در زنگولهٔ همهٔ کارتابل‌ها و یک
        پنجرهٔ «تازه چه خبر؟» دیده می‌شود.</p>
      <div class="nwrow">
        <div class="top">
          <input class="ic" id="nwIcon" maxlength="4" placeholder="📣">
          <input class="ti" id="nwTitle" placeholder="عنوانِ خبرِ تازه">
        </div>
        <textarea id="nwBody" placeholder="متنِ خبر — یکی دو جمله، به زبانِ خودِ کاربر."></textarea>
        <div class="acts"><button class="btn btn-sm" id="nwAdd">بنویس (پیش‌نویس)</button></div>
      </div>
      <div id="nwList" class="hint">…</div>
    </div>
  </section>

    <style>
  /* فرمِ اشتراکِ بخش: یک ردیف روی دسکتاپ، ستونی روی گوشی */
  /* فرمِ اشتراک، با همان زبانِ بصریِ بقیهٔ پنل: یک کارتِ کم‌رنگ، و
     چهار انتخاب که روی صفحهٔ باریک زیر هم می‌روند نه این‌که از کادر
     بزنند بیرون. */
  .vsf{ display:grid; gap:11px; grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
    align-items:end; margin:16px 0 10px; padding:14px 16px;
    border:1px solid var(--line); border-radius:var(--r); background:var(--paper-2); }
  .vsf label{ display:flex; flex-direction:column; gap:6px; font-size:12px;
    color:var(--ink-soft); font-weight:600; }
  .vsf select{ width:100%; padding:9px 11px; font-size:12.5px;
    border:1px solid var(--line); border-radius:var(--r-sm);
    background:var(--paper-2); color:var(--ink); }
  .vsf select:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  /* نامِ بخش‌ها بلند است («سررسید اسناد دریافتنی از مشتری»)؛ کادر
     نباید از کارت بزند بیرون. */
  .vsf select, .vsf option{ max-width:100%; text-overflow:ellipsis; }
  .vsf .go{ display:flex; align-items:flex-end; }
  .vsf .go .btn{ width:100%; }

  /* هر اشتراک یک ردیف: چپ، چه چیزی از کِه؛ راست، به کِه و با چه
     دسترسی‌ای. همان شکلِ .orgrow تا دو فهرستِ کنار هم، دو جور به نظر
     نرسند. */
  .vsrow{ border:1px solid var(--line); border-radius:var(--r); padding:12px 15px;
    margin-bottom:9px; background:var(--paper-2);
    display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .vsrow .ttl{ display:flex; align-items:center; gap:8px; min-width:180px; }
  .vsrow .ttl .ic{ font-size:16px; }
  .vsrow .ttl b{ font-size:14px; }
  .vsrow .flow{ display:flex; align-items:center; gap:7px; font-size:12px;
    color:var(--ink-soft); flex-wrap:wrap; }
  .vsrow .flow .p{ background:var(--white); border:1px solid var(--line);
    border-radius:999px; padding:3px 10px; }
  .vsrow .flow .ar{ color:var(--ink-faint); }
  .vsrow .w{ font-size:11.5px; padding:3px 11px; border-radius:999px;
    border:1px solid var(--line); color:var(--ink-soft); background:var(--white); }
  .vsrow .w.on{ border-color:var(--brass); color:var(--brass); font-weight:700; }
  .vsrow .gone{ color:var(--amber-ink); background:var(--amber-bg);
    border:1px solid var(--amber); border-radius:999px; padding:3px 10px; font-size:11.5px; }
  .vsrow .sp{ flex:1 1 20px; }
  .vsrow .acts{ display:flex; gap:8px; flex-wrap:wrap; }
  </style>
  <section id="tab-orgs" hidden>
    <div class="panel">
      <h2>سازمان</h2>
      <p class="sub">شرکت و بخش‌هایش را این‌جا تعریف کنید و آدم‌ها را داخلشان بگذارید.
        بعد بخش‌های مشترک به‌جای فهرستِ اسم، به یک گروه وصل می‌شوند: هر کس را به
        «مالی» اضافه کنید همان لحظه همهٔ جدول‌های مالی را می‌گیرد، و هر کس را
        بردارید دستش از همه‌شان کوتاه می‌شود.</p>
      <p class="sub">عضوِ «احیا» جدول‌های «مالی» را نمی‌بیند مگر عضوِ مالی هم باشد.
        عمدی است: با ارث‌بریِ خودکار، بعدِ سه لایه دیگر معلوم نیست چه کسی چه چیزی
        را می‌بیند.</p>
      <div id="orgTree" class="hint">…</div>
      <div class="ov-acts" style="position:static; border-top:0; padding-top:14px;">
        <button class="btn btn-main" id="orgNew">＋ گروه تازه</button>
      </div>
    </div>
  </section>

  <section id="tab-shared" hidden>
    <div class="panel">
      <h2>بخش‌های مشترک</h2>
      <p class="sub">یک جدول که چند کارتابل با هم دارند و هرکدام می‌توانند عوضش کنند —
        مثلاً فهرستِ شرکت‌ها که هم سیامک و هم علی رویش کار می‌کنند. هر تغییری که یکی
        بدهد، چند ثانیه بعد برای بقیه هم دیده می‌شود.</p>
      <p class="sub">«دیتای شخصی» این‌جا نیست و نمی‌تواند باشد: محتوایش با کلیدِ خودِ
        کاربر در مرورگر رمز می‌شود و سرور اصلاً نمی‌بیندش. مشترک کردنش یعنی پخش کردنِ
        آن کلید بین چند نفر.</p>
      <div id="shList" class="hint">…</div>
      <div class="ov-acts" style="position:static; border-top:0; padding-top:14px;">
        <button class="btn btn-main" id="shNew">＋ بخش مشترک تازه</button>
      </div>
    </div>

    <div class="panel">
      <h2>گفت‌وگوها</h2>
      <p class="sub">مثل بخشِ مشترک ساخته می‌شود — یا به یک گروهِ سازمانی وصل، یا با
        فهرستِ دستیِ کارتابل‌ها — ولی محتوایش جدول نیست، پیام است. اعضای همان گروه
        داخلِ کارتابلِ خودشان با هم حرف می‌زنند؛ هیچ‌چیز بیرون نمی‌رود و به تلگرام و
        بله هم نمی‌رسد.</p>
      <p class="sub">صدای خبرِ پیام عمداً با صدای خبرِ کارها فرق دارد، تا بی‌نگاه کردن
        معلوم باشد کدام آمده. پیام‌ها می‌مانند و فقط نویسندهٔ هر پیام می‌تواند مالِ
        خودش را بردارد — نه مدیر، نه ادمین: گفت‌وگویی که نوشته‌اش دستِ دیگری باشد،
        کسی در آن حرف نمی‌زند.</p>
      <div id="chList" class="hint">…</div>
      <div class="ov-acts" style="position:static; border-top:0; padding-top:14px;">
        <button class="btn btn-main" id="chNew">＋ گفت‌وگوی تازه</button>
      </div>
    </div>

    <div class="panel">
      <h2>اشتراکِ بخشِ یک کارتابل با یک گروه</h2>
      <p class="sub">بالا جدولی است که همین‌جا از صفر ساخته می‌شود و صاحبی ندارد.
        این‌جا بخشِ خودِ کارتابلِ یک نفر با یک گروه به اشتراک می‌رود — مثلاً
        «سرورها و بکاپ»ِ سیامک با «احیا › فنی». داده رونوشت نمی‌شود: هر تغییری که
        عضوِ گروه بدهد، در کارتابلِ صاحبِ بخش هم همان است.</p>
      <p class="sub">اجازهٔ تغییر فقط از همین‌جا داده می‌شود؛ کاربر نمی‌تواند بخشی را
        خودش بدهد یا پس بگیرد.</p>

      <div class="vsf">
        <label>کارتابلِ صاحبِ بخش
          <select id="vsOwner"></select></label>
        <label>بخش
          <select id="vsView"></select></label>
        <label>گروهِ گیرنده
          <select id="vsOrg"></select></label>
        <label class="vsf-w">دسترسی
          <select id="vsW">
            <option value="0">فقط دیدن</option>
            <option value="1">دیدن و تغییر</option>
          </select></label>
        <span class="go"><button class="btn btn-main" id="vsAdd">به اشتراک بگذار</button></span>
      </div>
      <div id="vsNote" class="hint2"></div>
      <div id="vsList" class="hint">…</div>
    </div>
  </section>

  <section id="tab-site" hidden>
    <div class="panel">
      <h2>راه‌های تماس</h2>
      <p class="sub">همین‌ها روی صفحهٔ اصلیِ سایت می‌نشینند. هرکدام را خالی بگذارید،
        از صفحه هم برداشته می‌شود.</p>
      <div class="row">
        <div class="fld"><label>تلگرام (نام کاربری یا لینک)</label>
          <input type="text" id="stTelegram" dir="ltr" placeholder="@sltech_ir" autocomplete="off" data-ascii></div>
        <div class="fld"><label>بله (نام کاربری یا لینک)</label>
          <input type="text" id="stBale" dir="ltr" placeholder="@sltech_ir" autocomplete="off" data-ascii></div>
      </div>
      <div class="row">
        <div class="fld"><label>تلفن</label>
          <input type="text" id="stPhone" dir="ltr" placeholder="۰۲۱…" autocomplete="off"></div>
        <div class="fld"><label>ایمیل</label>
          <input type="text" id="stEmail" dir="ltr" placeholder="info@sltech.ir" autocomplete="off" data-ascii></div>
      </div>
    </div>

    <div class="panel">
      <h2>پرداخت</h2>
      <p class="sub">شمارهٔ کارتی که برای خریدِ کارتابل اعلام می‌شود.</p>
      <div class="row">
        <div class="fld"><label>شمارهٔ کارت (۱۶ رقم)</label>
          <input type="text" id="stCard" dir="ltr" inputmode="numeric" placeholder="6037…" autocomplete="off" data-ascii></div>
        <div class="fld"><label>به نام</label>
          <input type="text" id="stCardName" placeholder="نام صاحب کارت" autocomplete="off"></div>
      </div>
    </div>

    <div class="panel">
      <h2>پلن‌ها و قیمت</h2>
      <p class="sub">تا شش پلن. «مدت» همان تعداد روزی است که کارتابل باز می‌ماند —
        صفر یعنی بی‌مهلت. پلنی که نامش خالی باشد ذخیره نمی‌شود.</p>
      <div id="stPlans"></div>
      <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn" id="stAddPlan">＋ پلن تازه</button>
        <button class="btn btn-brass" id="stStdPlans">پلن‌های پیشنهادی را بگذار</button>
      </div>
      <p class="sub" style="margin-top:8px;">دکمهٔ دوم دو پلنِ «شخصی» و «سازمانی» را با
        قیمت‌های توافق‌شده در فرم می‌گذارد — جای پلن‌های فعلی. تا «ذخیرهٔ تنظیمات» را
        نزنید چیزی روی سایت عوض نمی‌شود.</p>

    </div>

    <div class="panel">
      <h2>قیمتِ آپشن‌ها</h2>
      <p class="sub">هر بخشی که در قیمتِ پایه نیست، این‌قدر حساب می‌شود.
        خریدار همین عددها را در صفحهٔ خرید می‌بیند و فاکتورش هم با همین‌ها بسته می‌شود.</p>
      <div class="findbar">
        <label>قیمتِ پیش‌فرضِ هر بخش
          <input type="number" id="stExtraPrice" dir="ltr" min="0" placeholder="۲۵۰۰۰۰"></label>
        <label>سفارشی‌سازیِ یک بخش
          <input type="number" id="stCustomPrice" dir="ltr" min="0" placeholder="۴۰۰۰۰۰"></label>
        <label>قیمتِ کهنه تا چند ساعت؟
          <input type="number" id="stRatesStale" dir="ltr" min="0" max="48" step="0.5" placeholder="۱۲"></label>
      </div>
      <p class="sub" style="margin-top:10px;">وقتی فیدِ بازار می‌افتد، بخشِ «قیمت بازار»
        به‌جای خالی شدن آخرین قیمتِ سالم را با سنش نشان می‌دهد («قیمتِ ۳ ساعت پیش»).
        این‌جا می‌گویید تا کِی این کار را بکند. <b>۰</b> یعنی اصلاً قیمتِ کهنه نشان نده.</p>
      <p class="sub" style="margin-top:14px;">اگر بخشی قیمتِ جدا دارد، این‌جا بنویسید.
        خالی یعنی همان قیمتِ پیش‌فرضِ بالا. بخش‌هایی که «در قیمت» هستند رایگان‌اند و
        عددی نمی‌گیرند.</p>
      <div class="vprice" id="stViewPrices"></div>
    </div>

    <div class="panel">
      <h2>کدهای تخفیف</h2>
      <p class="sub">کد روی مبلغِ سفارش اعمال می‌شود. «درصد» از کلِ مبلغ کم می‌کند و
        «مبلغ» عددِ ثابت. سقفِ استفاده و مهلت اختیاری‌اند — خالی یعنی بی‌حد.</p>
      <div class="row">
        <div class="fld"><label>کد</label>
          <input type="text" id="cpCode" dir="ltr" placeholder="NOWRUZ" autocomplete="off" data-ascii></div>
        <div class="fld"><label>نوع</label>
          <select id="cpKind"><option value="percent">درصد</option><option value="amount">مبلغ (تومان)</option></select></div>
        <div class="fld"><label>مقدار</label>
          <input type="number" id="cpValue" dir="ltr" min="1" placeholder="۲۰"></div>
      </div>
      <div class="row" style="margin-top:8px;">
        <div class="fld"><label>حداقل خرید (اختیاری)</label>
          <input type="number" id="cpMin" dir="ltr" min="0" placeholder="۰"></div>
        <div class="fld"><label>سقف استفاده (اختیاری)</label>
          <input type="number" id="cpMax" dir="ltr" min="0" placeholder="بی‌حد"></div>
        <div class="fld"><label>مهلت به روز (اختیاری)</label>
          <input type="number" id="cpDays" dir="ltr" min="0" max="3650" placeholder="بی‌مهلت"></div>
        <div><button class="btn btn-main" id="cpSave">ثبت کد</button></div>
      </div>
      <div id="cpList" class="hint" style="margin-top:14px;">…</div>
    </div>

    <div class="panel">
      <h2>ربات‌ها</h2>
      <p class="sub">پشتیبان‌ها و پیام‌ها به هر دو ربات می‌روند. توکن یک‌طرفه ذخیره
        می‌شود: بعد از ذخیره دیگر نشان داده نمی‌شود و فقط چهار رقمِ آخرش را می‌بینید.
        برای برداشتنِ یک توکن، به‌جایش یک خط تیره <code>-</code> بنویسید.</p>
      <!-- چه چیزی از این کانال‌ها می‌رود. این خط برای یادآوری نیست،
           برای جلوگیری از فراموشی است: یک بار تلگرام برداشته شد و
           هیچ‌کس یادش نبود که کدِ بازیابیِ «دیتای شخصی» هم از همان
           می‌آمد. -->
      <p class="sub" id="botsLive" style="margin-top:6px;"></p>
      <div class="row">
        <div class="fld"><label>توکن تلگرام <span id="stTgHas" class="hint2"></span></label>
          <input type="password" id="stTgToken" dir="ltr" autocomplete="off" placeholder="خالی = دست نخورد" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div class="fld"><label>شناسهٔ گفتگوی تلگرام</label>
          <input type="text" id="stTgChat" dir="ltr" autocomplete="off" placeholder="مثلاً ۱۲۳۴۵۶۷۸" data-ascii></div>
        <div><button class="btn" id="stTgTest">پیام آزمایشی</button></div>
        <div><button class="btn" id="stTgFile" title="فایل‌هایی با حجمِ پلکانی می‌فرستد تا معلوم شود خط تا کجا را می‌برد">آزمایشِ حجم</button></div>
      </div>
      <div class="row" style="margin-top:8px;">
        <div class="fld"><label>توکن بله <span id="stBaleHas" class="hint2"></span></label>
          <input type="password" id="stBaleToken" dir="ltr" autocomplete="off" placeholder="خالی = دست نخورد" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div class="fld"><label>شناسهٔ گفتگوی بله</label>
          <input type="text" id="stBaleChat" dir="ltr" autocomplete="off" placeholder="مثلاً ۱۲۳۴۵۶۷۸" data-ascii></div>
        <div><button class="btn" id="stBaleTest">پیام آزمایشی</button></div>
        <div><button class="btn" id="stBaleFile" title="فایل‌هایی با حجمِ پلکانی می‌فرستد تا معلوم شود خط تا کجا را می‌برد">آزمایشِ حجم</button></div>
      </div>
      <div class="row" style="margin-top:8px;">
        <div class="fld"><label>رباتِ قدیمیِ کارتابل <span id="stOldHas" class="hint2"></span></label>
          <input type="text" id="stOldToken" dir="ltr" autocomplete="off"
                 placeholder="خالی = دست نخورد، «-» = برداشته شود" data-ascii></div>
        <div class="fld"><label>گفتگوی رباتِ قدیمی</label>
          <input type="text" id="stOldChat" dir="ltr" readonly tabindex="-1" data-ascii></div>
      </div>
      <div class="hint">شناسهٔ گفتگو را از خودِ ربات می‌گیرید: یک پیام به ربات بدهید و
        بعد «پیام آزمایشی» را بزنید تا مطمئن شوید به همان‌جا می‌رسد.
        <br><b>«آزمایشِ حجم»</b> کارِ دیگری می‌کند: پیامِ آزمایشی شصت بایت متن است و
        دربارهٔ فرستادنِ فایل چیزی نمی‌گوید. این یکی اول یک متنِ شاهد می‌فرستد و بعد
        فایل‌هایی از ۱ کیلوبایت تا ۶ مگابایت، و روی اولین شکست می‌ایستد. پس سه چیزِ
        جدا را از هم تفکیک می‌کند: ربات مرده است، یا فرستادنِ فایل اصلاً رد نمی‌شود،
        یا رد می‌شود ولی تا یک حجمِ معیّن. فایل‌ها بی‌مصرف‌اند و می‌شود پاکشان کرد.
        <br>رباتِ قدیمیِ کارتابل از صفحهٔ تنظیماتِ خودِ کارتابل‌ها گذاشته شده و پشتیبان
        <b>به آن هم</b> می‌رود؛ پس اگر توکنش مرده باشد، عوض‌کردنِ توکنِ بالا جلوی
        خطا را نمی‌گیرد. برای برداشتنش یک خط تیره بنویسید.</div>
      <div style="margin-top:14px; padding-top:14px; border-top:1px solid var(--line-soft);">
        <button class="btn" id="stHook">وصل کردن ربات‌ها به سایت</button>
        <span class="hint2" id="stHookNote" style="margin-inline-start:10px;"></span>
        <div class="hint">تا این را نزنید، پیامی که مردم به ربات می‌دهند به سایت نمی‌رسد.
          بعد از عوض کردنِ توکن هم یک‌بار دیگر بزنیدش.</div>
      </div>
    </div>

    <div style="margin:4px 0 30px;"><button class="btn btn-main" id="stSave">ذخیرهٔ تنظیمات</button></div>
  </section>

  <section id="tab-keys" hidden>
    <!-- ورودِ دومرحله‌ای. عمداً اختیاری و پیش‌فرض خاموش: اگر ربات روزی
         از کار بیفتد، صاحبِ سایت نباید پشتِ درِ خودش بماند. -->
    <div class="panel">
      <h2>ورود دومرحله‌ای</h2>
      <p class="sub">تا امروز ورود به این پنل فقط رمز بود — هرکس رمز را می‌دانست، همه‌چیز را
        داشت. با روشن کردنِ این، بعد از رمز یک کدِ شش‌رقمی به همان گفتگوی رباتی می‌رود که
        پشتیبان‌ها می‌روند؛ بی آن کد، ورود انجام نمی‌شود.</p>
      <p class="sub">اگر روزی ربات از کار افتاد و کد نرسید، از روی خودِ سرور خاموشش کنید:
        <b dir="ltr">node server/index.js --admin-2fa off</b></p>
      <div class="row">
        <div><button class="btn" id="a2faGo">…</button></div>
        <span class="n" id="a2faState"></span>
      </div>
    </div>

    <div class="panel">
      <h2>نام کاربری ادمین</h2>
      <p class="sub">با همین نام از صفحهٔ ورودِ مشترک (<b dir="ltr" class="host-here">/login</b>)
        وارد این پنل می‌شوید — همان صفحه‌ای که کاربرها هم از آن وارد کارتابلِ خودشان می‌شوند.</p>
      <div class="row">
        <div class="fld"><label>نام کاربری</label>
          <input type="text" id="auName" dir="ltr" autocomplete="off" spellcheck="false" data-ascii></div>
        <div><button class="btn btn-main" id="auGo">ذخیره</button></div>
      </div>
    </div>

    <div class="panel">
      <h2>رمز ادمین</h2>
      <p class="sub">با عوض شدنش همهٔ نشست‌های باز — روی هر دستگاهی — بسته می‌شوند.</p>
      <div class="row">
        <div class="fld"><label>رمز فعلی</label><input type="password" id="apCur" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div class="fld"><label>رمز تازه (دست‌کم ۱۰ حرف)</label><input type="password" id="apNew" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div class="fld"><label>تکرار</label><input type="password" id="apNew2" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div><button class="btn btn-main" id="apGo">عوض کن</button></div>
      </div>
    </div>

    <div class="panel">
      <h2>کلید اضطراری دیتای شخصی</h2>
      <p class="sub">دیتای شخصیِ هر کاربر با رمزِ خودش قفل است و سرور کلیدش را ندارد.
        این کلید همان تورِ اضطراری است: مرورگرِ کاربر رمزش را با «کلید عمومی» می‌پیچد،
        و باز کردنش <b>رمزِ ادمینِ خودتان</b> را می‌خواهد — همان رمزی که با آن وارد
        این پنل شدید. رمز فقط در همین مرورگر تایپ می‌شود و برای باز کردنِ کلید
        هیچ‌وقت به سرور نمی‌رسد.</p>
      <div id="escrowState" class="hint"></div>
      <div class="row" style="margin-top:10px;">
        <div class="fld"><label>رمز ادمین</label>
          <input type="password" id="ekPass" autocomplete="current-password" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div><button class="btn btn-main" id="ekGo">ساختن کلید</button></div>
      </div>
      <div class="hint"><svg class="st-ic ic-warn" aria-hidden="true"><use href="#i-warn"></use></svg> از این به بعد رمزِ ادمین دو کار می‌کند: هم درِ این پنل را باز
        می‌کند، هم این کلید را. وقتی رمزِ ادمین را عوض کنید، کلید همان‌جا خودش با
        رمزِ تازه دوباره پیچیده می‌شود. ساختنِ کلیدِ تازه اما بسته‌های قدیمی را باز
        نمی‌کند — ولی دسترسی‌تان خودش برمی‌گردد: دفعهٔ بعد که هر کاربر صندوقش را باز
        کند، مرورگرش پاکتِ تازه می‌سپارد. دیتای شخصیِ کاربرها در هیچ حالتی از دست
        نمی‌رود؛ رمزِ خودشان همیشه بازش می‌کند.</div>
    </div>

    <div class="panel">
      <h2>کلید با رمز ادمین باز نمی‌شود؟</h2>
      <p class="sub">کلیدهایی که پیش از یکی‌شدنِ رمزها ساخته شده‌اند با «عبارت عبور ادمین»ِ
        جداگانهٔ قدیمی قفل‌اند، نه با رمزِ ورود. همان عبارت را همین یک‌بار این‌جا بزنید تا
        کلید به رمزِ ادمین منتقل شود. <b>جفت‌کلید عوض نمی‌شود</b>، پس رمزهای شخصیِ
        کاربرهای فعلی از دست نمی‌رود — برعکسِ «ساختن کلید تازه».</p>
      <div class="row">
        <div class="fld"><label>رمز ادمین (همان رمزِ ورود)</label>
          <input type="password" id="mgAdmin" autocomplete="current-password" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div class="fld"><label>عبارت عبورِ قبلی</label>
          <input type="password" id="mgOld" autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
        <div><button class="btn btn-main" id="mgGo">انتقال بده</button></div>
      </div>
      <div class="hint" id="mgNote"></div>
    </div>
  </section>

  <section id="tab-log" hidden>
    <div class="panel">
      <h2>سیاههٔ کارها</h2>
      <p class="sub">صد کارِ آخر.</p>
      <div id="logBody"></div>
    </div>
  </section>
</div>

<div class="ov" id="ov" hidden><div class="ov-box" id="ovBox"></div></div>

<script>
/* دامنه را از خودِ صفحه می‌خوانیم، نه از متنِ ثابت. این‌طور اگر دامنه
   عوض شود — یا پنل روی دامنهٔ دیگری هم بالا بیاید — هر آدرسی که به
   کاربر نشان داده یا رونوشت می‌شود خودش درست است.

   جایش بالای همه‌چیز است چون «const» مثل «function» بالا نمی‌رود:
   پایین‌تر که بنویسی، کدِ بالاتر موقع اجرا به آن نمی‌رسد. */
const HOST = location.host;
const ORIGIN = location.origin;

/* ==========================================================================
   پنل ادمینِ کارتابل‌ها
   ========================================================================== */

const API = "/api/admin.planer";
let DATA = { items: [], kinds: [], jobs: [], vaultTypes: [], escrowReady: false };

async function api(path, opt = {}){
  const res = await fetch(API + path, Object.assign({
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" }
  }, opt));
  let data = null;
  try{ data = await res.json(); }catch(e){}
  return { ok: res.ok, status: res.status, data: data || {} };
}

const esc = t => String(t == null ? "" : t)
  .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
  .replace(/"/g,"&quot;").replace(/'/g,"&#39;");

function faDateTime(ms){
  if(!ms) return "—";
  try{
    const d = new Date(Number(ms));
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian",{year:"numeric",month:"long",day:"numeric"}).format(d)
      + " — " + new Intl.DateTimeFormat("fa-IR",{hour:"2-digit",minute:"2-digit",hour12:false}).format(d);
  }catch(e){ return "—"; }
}

/* «آخرین استفاده» را نزدیک‌تر از «تاریخ» می‌خوانند: «۲ ساعت پیش»
   یک نگاه می‌خواهد، «۲۲ مهر — ۰۷:۴۳» دو تا. پس هر دو را می‌دهیم:
   عدد نزدیک در متن، تاریخِ دقیق روی tooltip. */
/* «آخرین استفاده»، به زبانِ آدم.

   تا هفت روز «n روز پیش» می‌گفت و بعدش به تاریخِ مطلق برمی‌گشت. و
   همین‌جا راکدبودن ناپیدا می‌شد: کارتابلی که هجده روز دست‌نخورده
   مانده، یک تاریخ نشان می‌داد — «۱۴۰۵/۰۹/۱۲» — و آدم باید خودش
   حساب می‌کرد چند روز گذشته. کسی حساب نمی‌کند.

   حالا تا یک سال همان «n روز پیش» می‌ماند، چون همین عدد است که
   می‌گوید اوضاع از چه قرار است. تاریخِ دقیق هم از دست نمی‌رود:
   در title ردیف می‌نشیند. */
function seenText(ms){
  if(!ms) return "—";
  const s = Math.round((Date.now() - Number(ms)) / 1000);
  if(s < 0)      return faDateTime(ms);
  if(s < 120)    return "همین حالا";
  if(s < 3600)   return fa(Math.round(s/60)) + " دقیقه پیش";
  if(s < 86400)  return fa(Math.round(s/3600)) + " ساعت پیش";
  const d = Math.round(s/86400);
  if(d < 365)    return fa(d) + " روز پیش";
  return faDateTime(ms);
}

/* چند روز است دست نخورده. صفر یعنی هیچ‌وقت یا همین امروز. */
function idleDays(ms){
  if(!ms) return 0;
  const d = Math.floor((Date.now() - Number(ms)) / 86400000);
  return d > 0 ? d : 0;
}

/* از کِی به بعد «راکد» حساب می‌شود.

   دو هفته: کمتر از آن، تعطیلات و یک سفر هم راکد به‌نظر می‌رسند؛
   بیشتر از آن، تا بفهمی ماهی گذشته. */
const IDLE_WARN = 14;
const IDLE_BAD = 45;

/* نشانِ راکدبودن، برای کنارِ «آخرین استفاده». */
function idleMark(ms){
  if(!ms) return { cls: "f-dim", note: "هیچ‌وقت باز نشده" };
  const d = idleDays(ms);
  if(d >= IDLE_BAD)  return { cls: "f-bad",  note: fa(d) + " روز است باز نشده" };
  if(d >= IDLE_WARN) return { cls: "f-warn", note: fa(d) + " روز است باز نشده" };
  return { cls: "", note: "" };
}

/* هر پیام شمارهٔ خودش را دارد: وگرنه تایمرِ پیامِ قبلی پیامِ بعدی را
   پاک می‌کرد و کار انجام‌شده بی‌جواب به نظر می‌رسید. */
let msgSeq = 0;
/* پیامِ نتیجه. دو چیزِ این تابع، فهرست را بالا و پایین می‌کرد:

   یک) هر بار صفحه را می‌کشید سرِ بالا (scrollTo) تا پیام دیده شود.
       یعنی هر «غیرفعال شد» یا «ذخیره شد»، آدم را از همان‌جایی که کار
       می‌کرد می‌پراند بالای صفحه.
   دو) کادرِ پیام داخلِ خودِ صفحه بود، پس ظاهر شدنش همهٔ فهرست را به
       اندازهٔ بلندیِ خودش هل می‌داد پایین.

   حالا کادر شناور است (position:fixed) و هیچ‌جا را هل نمی‌دهد، و
   صفحه هم سرِ جای خودش می‌ماند. */
function say(text, bad){
  const el = document.getElementById("msg");
  const mine = ++msgSeq;
  el.innerHTML = `<div class="msg ${bad?'msg-bad':'msg-ok'}">` +
    `<button type="button" class="msg-x" title="بستن" aria-label="بستن"></button>` +
    `<div class="msg-t">${text}</div></div>`;
  el.querySelectorAll("[data-copy]").forEach(b=> b.onclick = ()=> copyText(b));
  const x = el.querySelector(".msg-x");
  if(x) x.onclick = ()=> { el.innerHTML = ""; };
  if(!bad) setTimeout(()=>{ if(msgSeq === mine) el.innerHTML = ""; }, 12000);
}

/* فهرست وسطِ تازه‌سازی خالی نمی‌شود. تا دیروز هر بار که فهرستی از
   نو خوانده می‌شد، اول محتوایش با یک «…» جایگزین می‌شد: صفحه یک‌باره
   کوتاه می‌شد، جای اسکرول می‌پرید، و وقتی محتوا برمی‌گشت آدم جای
   دیگری بود. حالا فقط کم‌رنگ می‌شود و جای همه‌چیز سرِ جایش می‌ماند.

   نشانه خودش برداشته می‌شود: اولین باری که چیزی داخلِ همان کادر
   نوشته شود، یعنی کار تمام است. */
function loading(box){
  if(!box) return;
  if(!String(box.textContent || "").trim()){ box.textContent = "…"; return; }
  box.classList.add("is-busy");
  const off = ()=> box.classList.remove("is-busy");
  const mo = new MutationObserver(()=>{ off(); mo.disconnect(); });
  mo.observe(box, { childList:true, characterData:true, subtree:true });
  setTimeout(()=>{ off(); mo.disconnect(); }, 8000);
}

/* جای صفحه را نگه می‌دارد. فهرست که از نو کشیده می‌شود، کارتی که
   زیرِ دست بود باید همان‌جا بماند — نه اینکه صفحه بپرد.

   چرا یک تابع و نه «قبلش بگیر، بعدش بگذار» در هر جا: بعضی از این
   بازسازی‌ها async هستند و اگر هر کدام خودش این کار را بکند، یکی
   یادش می‌رود. */
function keepPlace(fn){
  const y = window.scrollY;
  const r = fn();
  const back = ()=>{ if(Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); };
  back();
  requestAnimationFrame(back);
  return r;
}

/* ---------- ابزارِ رمزنگاری ---------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function keyFrom(pass, salt, uses){
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass),
    "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name:"PBKDF2", salt, iterations:150000, hash:"SHA-256" },
    base, { name:"AES-GCM", length:256 }, false, uses);
}

/* جاهایی که دامنه در خودِ HTML نوشته شده بود، همین‌جا پر می‌شوند. */
document.querySelectorAll(".host-here").forEach(el=>{ el.textContent = HOST + el.textContent; });
const _topSub = document.getElementById("topSub");
if(_topSub) _topSub.textContent = HOST;

/* ---------- قفل ورود ---------- */
let needsSetup = false;
let ADMIN_USER = "admin";

(async function gate(){
  const me = await api("/me");
  document.getElementById("loading").style.display = "none";
  if(me.ok && me.data.in){ ADMIN_USER = me.data.user || "admin"; openApp(me.data.lastLogin); return; }
  needsSetup = !!(me.data && me.data.needsSetup);
  if(needsSetup){
    document.getElementById("gateTitle").textContent = "اولین بار: نام کاربری و رمز ادمین را بگذارید";
    document.getElementById("gateSub").innerHTML =
      "تا وقتی رمزی نیست این پنل بی‌صاحب است، پس رمزِ اول با کدی گذاشته می‌شود " +
      "که فقط به همان گفتگوی رباتیِ پشتیبان‌ها می‌رود.<br>" +
      "اول کد را بگیرید، بعد کد و رمزِ تازه را این‌جا بزنید.";
    document.getElementById("gateUser").placeholder = "نام کاربریِ ادمین (پیش‌فرض admin)";
    document.getElementById("gateUser").setAttribute("autocomplete","off");
    document.getElementById("gatePass").placeholder = "رمز تازه (دست‌کم ۱۰ حرف)";
    document.getElementById("gatePass").setAttribute("autocomplete","new-password");
    document.getElementById("gatePass2").hidden = false;
    document.getElementById("gateCode").hidden = false;
    document.getElementById("gateCodeBtn").hidden = false;
    document.getElementById("gateBtn").textContent = "بگذار و وارد شو";
    document.getElementById("gateForgot").hidden = true;
    document.getElementById("gateCodeBtn").addEventListener("click", async ()=>{
      const b = document.getElementById("gateCodeBtn");
      const note = document.getElementById("gateNote");
      b.disabled = true; note.textContent = "در حال فرستادن…";
      const r = await api("/setup-code", { method:"POST", body:"{}" });
      note.textContent = r.ok
        ? "کد فرستاده شد. تا ۱۵ دقیقه معتبر است."
        : (r.data.error || "نشد.");
      b.disabled = false;
    });
  }
  document.getElementById("gate").hidden = false;
  setTimeout(()=>{ try{ document.getElementById("gateUser").focus(); }catch(e){} }, 60);

  /* رمزِ تازه فقط به رباتِ پشتیبان‌ها می‌رود، نه به این صفحه. */
  document.getElementById("gateForgot").addEventListener("click", async ()=>{
    const b = document.getElementById("gateForgot");
    const err = document.getElementById("gateErr");
    const note = document.getElementById("gateNote");
    const user = document.getElementById("gateUser").value.trim().toLowerCase();
    err.textContent = ""; note.textContent = "";
    if(!user){ err.textContent = "اول نام کاربری را بنویسید."; return; }
    if(!confirm("رمزِ تازه ساخته می‌شود و به رباتِ پشتیبان می‌رود. رمزِ فعلی از کار می‌افتد.\n\nادامه؟")) return;
    b.disabled = true; note.textContent = "در حال فرستادن…";
    const r = await api("/forgot", { method:"POST", body: JSON.stringify({ user }) });
    note.textContent = "";
    if(r.ok) note.textContent = "رمزِ تازه به " +
      ((r.data && r.data.to || []).join(" و ") || "رباتِ پشتیبان") +
      " رفت. از همان‌جا بردارید و این‌جا بزنید.";
    else err.textContent = r.data.error || "نشد.";
    b.disabled = false;
  });
})();

/* گامِ دومِ ورودِ ادمین: رمز که درست بود، سرور کدی به رباتِ پشتیبان می‌فرستد
   و همین فرم تبدیل می‌شود به کادرِ کد. */
let twoStep = false;

document.getElementById("gateForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const user = document.getElementById("gateUser").value.trim();
  const pass = document.getElementById("gatePass").value;
  const btn = document.getElementById("gateBtn");
  const err = document.getElementById("gateErr");
  err.textContent = "";

  if(twoStep){
    const code = document.getElementById("gateCode").value.trim();
    if(!code){ err.textContent = "کد را بزنید."; return; }
    btn.disabled = true; btn.textContent = "…";
    const rc = await api("/signin/code",
      { method:"POST", body: JSON.stringify({ code: code, remember: true }) });
    if(rc.ok){ btn.textContent = "در حال باز کردن…"; setTimeout(()=> location.reload(), 600); return; }
    err.textContent = rc.data.error || "نشد.";
    btn.disabled = false; btn.textContent = "تأیید کد";
    return;
  }

  if(!pass) return;
  if(needsSetup){
    if(pass.length < 10){ err.textContent = "رمز ادمین دست‌کم ۱۰ حرف باشد."; return; }
    if(pass !== document.getElementById("gatePass2").value){ err.textContent = "تکرار رمز نمی‌خواند."; return; }
    if(!document.getElementById("gateCode").value.trim()){
      err.textContent = "اول کد را از پیامِ ربات بگیرید و این‌جا بزنید."; return; }
  } else if(!user){
    err.textContent = "نام کاربری را بنویسید."; return;
  }
  btn.disabled = true; btn.textContent = "…";
  /* یک فرم، دو مقصد: «signin» هم ادمین را می‌شناسد هم کاربرها را و
     خودش می‌گوید کجا باید رفت. */
  const r = await api(needsSetup ? "/setup" : "/signin",
    { method:"POST", body: JSON.stringify({ user: user, password: pass, remember: true,
      code: document.getElementById("gateCode").value.trim() }) });
  /* رمز درست بود ولی هنوز وارد نشده‌ایم: کد لازم است. */
  if(r.data && r.data.needCode){
    twoStep = true;
    const codeEl = document.getElementById("gateCode");
    codeEl.hidden = false;
    codeEl.placeholder = "کدِ شش‌رقمی";
    codeEl.focus();
    document.getElementById("gatePass").hidden = true;
    document.getElementById("gateUser").hidden = true;
    document.getElementById("gateNote").innerHTML =
      "کدِ ورود به " + esc((r.data.to || []).join(" و ") || "رباتِ پشتیبان") +
      " فرستاده شد.<br>ده دقیقه اعتبار دارد.";
    btn.disabled = false; btn.textContent = "تأیید کد";
    return;
  }
  if(r.ok){
    const prev = Number(r.data.lastLogin || 0);
    const note = document.getElementById("gateNote");
    /* کاربرِ عادی به کارتابلِ خودش می‌رود؛ ادمین همین صفحه را
       می‌گیرد، چون پنلش همین‌جاست. */
    if(r.data.go){
      btn.textContent = "در حال باز کردن کارتابل…";
      note.innerHTML = "خوش آمدید <b>" + esc(r.data.name || "") + "</b>" +
        (prev > 0 ? "<br>آخرین ورودِ قبلی شما: <b>" + esc(faDateTime(prev)) + "</b>" : "");
      setTimeout(()=>{ location.href = r.data.go; }, prev > 0 ? 1800 : 350);
      return;
    }
    if(prev > 0){
      note.innerHTML = "آخرین ورودِ شما به این پنل:<br><b>" + esc(faDateTime(prev)) + "</b>";
      btn.textContent = "در حال باز کردن…";
      setTimeout(()=> location.reload(), 2000);
    } else location.reload();
    return;
  }
  err.textContent = r.data.error || "نشد.";
  btn.disabled = false; btn.textContent = needsSetup ? "بگذار و وارد شو" : "ورود";
});

/* ---------- برنامه ---------- */
/* ---------------- نشانه‌های کاشی‌ها ----------------
   این چهار کاشی پیش از این با نویسه‌های یونیکد کشیده می‌شدند:
   🗂 (U+1F5C2) و ⏸ (U+23F8) و ✓ (U+2713). روی مک درست می‌آمدند و
   روی ویندوز نه — چون آن دو تای اول بدونِ «گزینشگرِ نمایشِ ایموجی»
   به شکلِ متنی خوانده می‌شوند و قلم‌های ویندوز شکلِ متنی‌شان را
   ندارند، پس مربعِ خالی می‌افتاد.

   گذاشتنِ U+FE0F هم درمانِ مطمئنی نبود: پوششِ ویندوز برای همین دو
   نویسه بین نسخه‌ها فرق می‌کند. پس شکل را خودمان می‌کشیم — SVG به
   هیچ قلمی وابسته نیست و همه‌جا یکسان می‌آید. رنگ را هم از خودِ
   کاشی می‌گیرد (currentColor)، پس حالتِ شب هم درست است. */
const svg = d =>
  '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" ' +
  'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';

const ICON = {
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  check:  svg('<path d="M20 6 9 17l-5-5"/>'),
  pause:  svg('<rect x="7" y="5" width="3.4" height="14" rx="1"/>' +
              '<rect x="13.6" y="5" width="3.4" height="14" rx="1"/>'),
  key:    svg('<circle cx="8" cy="15" r="4"/><path d="m10.9 12.1 7.5-7.5"/>' +
              '<path d="m16.5 6.5 2 2"/><path d="m19.5 3.5 2 2"/>'),
  warn:   svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>' +
              '<path d="M12 9v4"/><path d="M12 17h.01"/>'),
  /* سه نشانهٔ دیگر که همین ایراد را داشتند. ⧉ (U+29C9) از همه بدتر بود:
     تنها محتوای دکمه‌های «رونوشت» است، پس روی ویندوز آن دکمه‌ها یک
     مربعِ خالی می‌شدند و معلوم نبود چه‌کاره‌اند. */
  copy:   svg('<rect x="9" y="9" width="12" height="12" rx="2"/>' +
              '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  trash:  svg('<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>' +
              '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>' +
              '<path d="M10 11v6"/><path d="M14 11v6"/>'),
  archive: svg('<rect x="2" y="4" width="20" height="5" rx="1"/>' +
               '<path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/>')
};


/* نشانه‌های تازه از نقشِ یکجای آیکن‌ها می‌آیند (navicons) — همان نقشی
   که کارتابل هم از آن می‌خواند. پس پنل و کارتابل یک دست آیکن دارند و
   هیچ شکلکی به قلمِ سیستم وابسته نیست. */
const SP = id => {
  var v = String(id == null ? "" : id);
  if (/^\s*</.test(v)) return v;                  /* از قبل خودش نشانه است */
  if (!/^[a-z0-9-]+$/.test(v)) v = "file";        /* نامِ ناجور، نه <use>ِ پوک */
  return '<svg class="st-ic ic-' + v + '" aria-hidden="true"><use href="#i-' + v + '"></use></svg>';
};

function openApp(lastLogin){
  /* پنهان‌کردن کافی نیست، باید از صفحه برود.
     دلیلش یک ایرادِ واقعی بود که کاربر دید: تا وقتی کادرِ رمزِ این فرم
     در صفحه بماند، کروم یک «فرمِ ورود» می‌بیند و دنبالِ کادرِ نام
     کاربری می‌گردد. فرم که پنهان است، نزدیک‌ترین کادرِ متنیِ دیده‌شده
     را برمی‌دارد — یعنی کادرِ جستجو — و نامِ کاربریِ ذخیره‌شده را
     داخلش می‌ریزد. بارِ اولِ ورود به پنل، «admin» توی جستجو می‌نشست.

     همان کاری که صفحهٔ ورودِ کارتابل‌ها می‌کند: گره می‌ماند (جاهایی به
     وجودش تکیه شده) ولی محتوایش می‌رود. خروج هم صفحه را reload می‌کند،
     پس این فرم دیگر لازم نیست. */
  const g = document.getElementById("gate");
  g.hidden = true;
  /* میان‌بُرهای نشانهٔ برنامه با «#report» و مانندش می‌آیند. یک پله
     تأخیر، تا سربرگ‌ها رسم شده باشند. */
  setTimeout(tabFromHash, 0);
  try{ g.innerHTML = ""; }catch(e){}
  document.getElementById("app").hidden = false;
  /* ورودِ قبلی به زنگوله می‌رود، نه به نوارِ گذرا: آن نوار ۱۲ ثانیه
     بعد می‌رفت و اگر آدم سرش جای دیگری بود، هیچ‌وقت نمی‌دیدش. */
  BELL_LOGIN = lastLogin || 0;
  setupTheme();
  setupBell();
  setupTabs();
  setupNew();
  setupKeys();
  setupSite();
  setupArticles();
  loadPlanners();
}

function setupTheme(){
  const btn = document.getElementById("themeBtn");
  const cur = ()=> document.documentElement.getAttribute("data-theme")
    || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  /* آیکنِ برداری، پس innerHTML نه textContent */
    const paint = ()=> btn.innerHTML = cur()==="dark"
      ? '<svg class="st-ic ic-sun" aria-hidden="true"><use href="#i-sun"></use></svg>'
      : '<svg class="st-ic ic-moon" aria-hidden="true"><use href="#i-moon"></use></svg>';
  paint();
  btn.addEventListener("click", ()=>{
    const next = cur()==="dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try{ localStorage.setItem("admin-planer:theme", next); }catch(e){}
    paint();
  });
}

function setupTabs(){
/* ---------- ورودِ دومرحله‌ای ---------- */
async function loadA2fa(){
  const btn = document.getElementById("a2faGo");
  const st  = document.getElementById("a2faState");
  if(!btn) return;
  const r = await api("/ops");       /* همان‌جا وضعیتش هم می‌آید */
  const on = !!(r.ok && r.data.twofa);
  btn.textContent = on ? "خاموش کن" : "روشن کن";
  btn.className = on ? "btn" : "btn btn-main";
  if(st) st.innerHTML = on
    ? "<b>روشن است</b> — بعد از رمز، کد هم لازم است."
    : "خاموش است — ورود فقط با رمز.";
  btn.onclick = async ()=>{
    btn.disabled = true;
    const rr = await api("/admin2fa", { method:"POST", body: JSON.stringify({ on: !on }) });
    btn.disabled = false;
    if(!rr.ok){ say(rr.data.error || "نشد.", true); return; }
    say(rr.data.on ? "روشن شد. از این به بعد کد هم لازم است." : "خاموش شد.");
    loadA2fa();
  };
}

/* ---------- حالِ نگهداری ----------
   «آخرین پشتیبان» جایی در پنل نبود و تنها راهِ فهمیدنش رفتن روی
   سرور بود. حالا همین‌جا نوشته می‌شود، و اگر کهنه باشد قرمز. */
async function loadOps(){
  const el = document.getElementById("opsLine");
  if(!el) return;
  const r = await api("/ops");
  if(!r.ok){ el.textContent = ""; return; }
  const b = r.data.backup;
  /* «هنوز خبری نیست» یک وضعیتِ خنثی است، نه خرابی. قرمزش می‌کردیم و
     ادمین فکر می‌کرد چیزی شکسته. رنگِ هشدار برای وقتی می‌ماند که
     پشتیبان واقعاً نرفته باشد. */
  if(!b || !b.at){ el.innerHTML = '<b style="color:var(--ink-soft)">پشتیبانِ خودکار: هنوز خبری نیست</b>'; return; }
  const mins = Math.round((r.data.now - b.at) / 60000);
  const late = mins > 200 || b.ok === false;
  el.innerHTML = (late ? '<b style="color:var(--bad,#A6222B)">' : '<b>') +
    "آخرین پشتیبانِ خودکار: " + faDateTime(b.at) + "</b>" +
    (b.size ? " — " + esc(b.size) : "") +
    (b.hourly != null ? "، " + fa(b.hourly) + " نسخهٔ ساعتی" : "") +
    (b.files ? "، " + fa(b.files) + " پیوست" : "") +
    (late ? ' <svg class="st-ic ic-warn" aria-hidden="true"><use href="#i-warn"></use></svg>' : '');
}

/* ---------- خبرهای کارتابل ----------
   تغییرهای تازهٔ خودِ کارتابل این‌جا به‌شکلِ پیش‌نویس می‌آیند و تا
   ادمین نفرستدشان، هیچ کاربری نمی‌بیندشان. */
async function loadNews(){
  const box = document.getElementById("nwList");
  if(!box) return;
  box.textContent = "…";
  const r = await api("/news");
  if(!r.ok){ box.textContent = "نشد خواند."; return; }
  const items = r.data.items || [];
  if(!items.length){ box.textContent = "خبری نیست."; return; }
  box.innerHTML = items.map(n=>`
    <div class="nwrow ${n.status === "sent" ? "sent" : ""}" data-id="${esc(n.id)}">
      <div class="top">
        <input class="ic" data-f="icon" maxlength="4" value="${esc(n.icon||"")}">
        <input class="ti" data-f="title" value="${esc(n.title||"")}">
        <span class="st ${n.status === "sent" ? "sent" : ""}">${n.status === "sent" ? "فرستاده شد" : "پیش‌نویس"}</span>
        <span class="when">${n.sent_at ? faDateTime(n.sent_at) : ""}</span>
      </div>
      <textarea data-f="body">${esc(n.body||"")}</textarea>
      <div class="acts">
        <button class="btn btn-sm" data-save="1">ذخیره</button>
        ${n.status === "sent"
          ? '<button class="btn btn-sm btn-ghost" data-unsend="1">پس بگیر</button>'
          : '<label><input type="checkbox" data-push="1"> اعلانِ گوشی هم بفرست</label>' +
            '<button class="btn btn-sm" data-send="1">ارسال به همه</button>'}
        <button class="btn btn-sm btn-ghost" data-del="1">پاک کن</button>
      </div>
    </div>`).join("");
}

function nwRowData(row){
  const g = f => (row.querySelector('[data-f="'+f+'"]')||{}).value || "";
  return { id: row.dataset.id, icon: g("icon"), title: g("title"), body: g("body") };
}

document.addEventListener("click", async e=>{
  const row = e.target.closest ? e.target.closest(".nwrow[data-id]") : null;
  if(!row) return;
  const id = row.dataset.id;
  if(e.target.closest("[data-save]")){
    const r = await api("/news", { method:"POST", body: JSON.stringify(nwRowData(row)) });
    say(r.ok ? "متنِ خبر ذخیره شد." : (r.data.error || "نشد."), !r.ok);
    return;
  }
  if(e.target.closest("[data-send]")){
    if(!confirm("این خبر برای همهٔ کارتابل‌ها فرستاده شود؟")) return;
    /* اول متنِ همین لحظه ذخیره می‌شود، بعد می‌رود: وگرنه ادمین متن را
       عوض می‌کرد و نسخهٔ قبلی می‌رفت. */
    await api("/news", { method:"POST", body: JSON.stringify(nwRowData(row)) });
    const push = !!(row.querySelector('[data-push]')||{}).checked;
    const r = await api("/news/" + encodeURIComponent(id) + "/send",
      { method:"POST", body: JSON.stringify({ push }) });
    say(r.ok ? ("فرستاده شد." + (r.data.pushed ? " اعلانِ گوشی برای " + fa(r.data.pushed) + " کارتابل." : ""))
             : (r.data.error || "نشد."), !r.ok);
    loadNews();
    return;
  }
  if(e.target.closest("[data-unsend]")){
    const r = await api("/news/" + encodeURIComponent(id) + "/unsend", { method:"POST", body:"{}" });
    say(r.ok ? "پس گرفته شد — از این به بعد کسی نمی‌بیندش." : "نشد.", !r.ok);
    loadNews();
    return;
  }
  if(e.target.closest("[data-del]")){
    if(!confirm("این خبر پاک شود؟")) return;
    const r = await api("/news/" + encodeURIComponent(id), { method:"DELETE" });
    say(r.ok ? "پاک شد." : "نشد.", !r.ok);
    loadNews();
  }
});

  document.querySelectorAll(".tabs button").forEach(b=>{
    b.addEventListener("click", ()=>{
      document.querySelectorAll(".tabs button").forEach(x=> x.classList.toggle("active", x===b));
      /* فهرست از خودِ دکمه‌ها می‌آید، نه از یک آرایهٔ دستی — وگرنه هر
         سربرگِ تازه یادش می‌رفت و بخشش باز نمی‌شد. */
      document.querySelectorAll(".tabs button").forEach(x=>{
        const sec = document.getElementById("tab-" + x.dataset.tab);
        if(sec) sec.hidden = (x !== b);
      });
      if(b.dataset.tab === "log") loadLog();
      if(b.dataset.tab === "msgs") loadMessages();
      if(b.dataset.tab === "news") loadNews();
      if(b.dataset.tab === "articles") loadArticles();
      if(b.dataset.tab === "orders") loadOrders();
      if(b.dataset.tab === "report") loadReport();
      if(b.dataset.tab === "shared"){ loadShared(); loadChat(); loadVShares(); }
      if(b.dataset.tab === "orgs") loadOrgs();
    });
  });
  loadOps();
  loadA2fa();
  const nwa = document.getElementById("nwAdd");
  if(nwa) nwa.addEventListener("click", async ()=>{
    const g = id => (document.getElementById(id)||{}).value || "";
    const r = await api("/news", { method:"POST", body: JSON.stringify(
      { icon: g("nwIcon"), title: g("nwTitle"), body: g("nwBody") }) });
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    ["nwIcon","nwTitle","nwBody"].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=""; });
    say("پیش‌نویس ساخته شد — تا نفرستیدش کسی نمی‌بیندش.");
    loadNews();
  });
  const shn = document.getElementById("shNew");
  if(shn) shn.addEventListener("click", ()=> shForm(null));
  const chn = document.getElementById("chNew");
  if(chn) chn.addEventListener("click", ()=> chForm(null));
  const ogn = document.getElementById("orgNew");
  if(ogn) ogn.addEventListener("click", ()=> orgForm(null));
  setupVsAdd();

  /* ---- پشتیبانِ همهٔ کارتابل‌ها ----
     فهرست را سرور همان لحظه از پایگاه‌داده می‌خواند، پس کارتابلی که
     همین امروز ساخته شده هم داخلش هست — جایی ثبت‌نام نمی‌خواهد. */
  const bkAll = document.getElementById("bkAll");
  if(bkAll) bkAll.addEventListener("click", async ()=>{
    const n = (DATA.items || []).filter(x=> !x.disabled).length;
    if(!confirm("پشتیبانِ " + fa(n) + " کارتابل در یک زیپ ساخته و همین حالا فرستاده شود؟")) return;
    bkAll.disabled = true;
    bkNote("در حال ساختن… چند لحظه طول می‌کشد.");
    const r = await api("/backup/all", { method:"POST" });
    bkAll.disabled = false;
    if(!r.ok){ bkNote(r.data.error || "نشد.", "bad"); return; }
    /* سه چیزِ جدا، و قاتی کردنشان همان چیزی است که وقت می‌برد:
       کجا رفت، کجا تلاش شد و نگرفت، و کجا اصلاً تنظیم نشده که
       تلاشی بشود. */
    bkNote("رفت — " + fa(r.data.count) + " کارتابل، " +
           fa(Math.round(r.data.size / 1024)) + " کیلوبایت، به " + (r.data.to || []).join(" و ") +
           ((r.data.failed || []).length ? " (نرسید: " + r.data.failed.join(" — ") + ")" : "") +
           ((r.data.missing || []).length
             ? " — " + r.data.missing.join(" و ") + " تنظیم نشده، پس اصلاً تلاشی نشد" : "") +
           ((r.data.split || []).length
             ? " — " + r.data.split.map(x => x.byLink
                 ? x.to + " با پیوند گرفت (آپلودِ مستقیم از این سرور نمی‌رود)"
                 : x.to + " فایلِ یک‌جا را نگرفت، " +
                   fa(x.sent) + " از " + fa(x.of) + " کارتابل تکه‌تکه رفت").join("، ") : ""),
           (r.data.failed || []).length || (r.data.missing || []).length ? "warn" : "good");
  });
  const bkDl = document.getElementById("bkAllDl");
  if(bkDl) bkDl.addEventListener("click", ()=>{
    bkNote("در حال ساختن… فایل خودش دانلود می‌شود.");
    location.href = API + "/backup/all";
    setTimeout(()=> bkNote(""), 6000);
  });
  document.getElementById("logoutBtn").addEventListener("click", async ()=>{
    await api("/logout", { method:"POST" });
    location.reload();
  });
}

/* ---------- زنگوله ----------
   هر چه ادمین باید بداند یک‌جا جمع می‌شود: پشتیبانِ دیشب، کارتابلی که
   مهلتش دارد تمام می‌شود، کلیدِ اضطراری که گذاشته نشده. پیش از این
   این‌ها پراکنده بودند — یکی خطِ قرمزِ بالای فهرست، یکی نوارِ سبزِ
   گذرا که ۱۲ ثانیه بعد می‌رفت، و بقیه اصلاً جایی گفته نمی‌شدند.

   «هشدار» شمرده می‌شود و نقطهٔ قرمز می‌گیرد؛ «خبر» فقط نوشته می‌شود. */
let BELL_LOGIN = 0;

function bellItems(){
  const out = [];
  /* هر خبر یک کلید دارد، و کلید از محتوایش ساخته می‌شود: خبری که عوض
     شود کلیدِ تازه دارد و دوباره شمرده می‌شود، و خبری که همان است
     بعد از «همه را دیدم» دیگر شمرده نمی‌شود. بی این، شمارنده روی
     چیزی مثل «کلیدِ اضطراری گذاشته نشده» برای همیشه گیر می‌کرد. */
  const add = (kind, icon, title, body, key, go) =>
    out.push({ kind, icon, title, body, key: key || (kind + "|" + title), go });

  /* پیام‌های پشتیبانیِ خوانده‌نشده — بالاترین خبر، چون کسی منتظرِ
     جواب است. زدنش تبِ «پیام‌ها» را باز می‌کند. */
  const mn = DATA.msgNews;
  if(mn && Number(mn.n))
    add("info", "chat", PLU.pick(mn.n, "پیامِ تازهٔ پشتیبانی", "پیام‌های تازهٔ پشتیبانی"),
      PLU.n(mn.n, "پیامِ خوانده‌نشده") + (mn.last ? " — " + faDateTime(mn.last) : ""),
      "msg|" + mn.n + "|" + (mn.last || 0), ()=> goBellTab("msgs"));

  /* خطاهای برنامه. تا دیروز هیچ‌جا دیده نمی‌شدند و فقط در journald
     می‌نشستند؛ حالا سرویس پیام می‌دهد و این‌جا هم شمرده می‌شوند.
     کلید از شمارشان ساخته می‌شود تا خطای تازه دوباره دیده شود. */
  const ae = DATA.appErrors;
  if(ae && Number(ae.kinds)){
    const t = (ae.top || [])[0] || {};
    add("warn", "warn", "خطای سرور در ۲۴ ساعت گذشته",
      PLU.n(ae.kinds, "جور خطا") + "، " + PLU.n(ae.total, "بار") +
      (t.path ? " — بیشترین: " + t.method + " " + t.path : "") +
      (t.msg ? " (" + t.msg + ")" : ""),
      "apperr|" + ae.kinds + "|" + ae.total);
  }

  /* پشتیبانِ همگانی */
  const b = DATA.backupAll;
  const goBk = ()=> goBellTab("list", "bkAll");
  if(b && b.at){
    const when = faDateTime(b.at);
    /* پشتیبان شبانه است. اگر چند شب خبری نشود یعنی چیزی خوابیده —
       کرون، سرویس، یا خودِ ساختِ زیپ. تا امروز همان «پشتیبان رفت» با
       تاریخِ کهنه می‌نشست و کسی تاریخ را نمی‌خواند؛ سکوت شبیهِ سلامت
       بود. حالا بعد از دو شب خودش می‌گوید. */
    const nights = Math.floor((Date.now() - b.at) / 864e5);
    if(b.ok && nights >= 2){
      add("warn", "clock", "پشتیبان " + fa(nights) + " روز است نرفته",
        "آخرین نوبتِ موفق: " + when + ". پشتیبان هر شب می‌رود، پس یعنی " +
        "چیزی خوابیده — از «پشتیبان همین حالا» امتحان کنید.",
        "bk-stale|" + nights, goBk);
    }
    if(b.ok){
      add("ok", "zip", "پشتیبان رفت",
        when + " — " + fa(b.count || 0) + " کارتابل، " +
        fa(Math.round((b.size || 0) / 1024)) + " کیلوبایت",
        "bk-ok|" + b.at, goBk);
      if((b.failed || []).length)
        add("warn", "warn", PLU.pick((b.failed || []).length,
              "یکی از ربات‌ها نگرفت", "چند ربات نگرفتند"),
          (b.failed || []).join(" و "), "bk-failed|" + b.at,
          ()=> goBellTab("site"));
      /* رباتی که «نگرفت» با رباتی که «اصلاً تنظیم نشده» فرق دارد، و
         تا امروز دومی هیچ‌جا گفته نمی‌شد: پشتیبان فقط به یکی می‌رفت،
         سبز ثبت می‌شد، و کسی که در آن یکی منتظر بود نمی‌فهمید چرا
         چیزی نمی‌آید. */
      /* تکه‌تکه رفتن یعنی رسید، ولی خطِ بیرونی فایلِ یک‌جا را نمی‌برد.
         خطا نیست، ولی دانستنش به کار می‌آید: اگر هر شب تکرار شود،
         یعنی زیپ از ظرفیتِ خط بزرگ‌تر شده. */
      /* پیوند حالتِ سالمِ کار است روی خطی که آپلود را نمی‌برد، پس
         «خبر» است نه «هشدار» — ولی گفته می‌شود، چون یعنی فایل برای
         ده دقیقه از بیرون قابلِ برداشتن بوده. */
      if((b.split || []).some(x => x.byLink))
        add("news", "zip", "پشتیبان با پیوند رفت",
          (b.split || []).filter(x => x.byLink).map(x => x.to).join(" و ") +
          " — آپلودِ مستقیم از این سرور نمی‌رود، پس نشانیِ یک‌بارمصرف داده شد " +
          "و خودِ پیام‌رسان فایل را برداشت.",
          "bk-link|" + b.at, ()=> goBellTab("list", "bkAll"));
      if((b.split || []).some(x => !x.byLink))
        add("news", "zip", "پشتیبان تکه‌تکه رفت",
          (b.split || []).filter(x => !x.byLink).map(x => x.to + ": " + fa(x.sent) + " از " +
            fa(x.of) + " کارتابل").join(" · ") +
          " — فایلِ یک‌جا از خط رد نشد، پس هر کارتابل جدا فرستاده شد.",
          "bk-split|" + b.at, ()=> goBellTab("list", "bkAll"));
      if((b.missing || []).length)
        add("warn", "warn",
          "پشتیبان به " + (b.missing || []).join(" و ") + " نمی‌رود",
          "توکن یا شناسهٔ گفتگویش تنظیم نشده، پس اصلاً تلاشی نمی‌شود. " +
          "از «تنظیمات سایت» پُرش کنید.",
          "bk-missing|" + (b.missing || []).join(","),
          ()=> goBellTab("site"));
      if((b.noHtml || []).length)
        add("warn", "warn", PLU.pick((b.noHtml || []).length,
              "این کارتابل صفحهٔ HTML نداشت", "این کارتابل‌ها صفحهٔ HTML نداشتند"),
          (b.noHtml || []).join("، "), "bk-nohtml|" + b.at, goBk);
    } else {
      add("bad", "ban", "پشتیبان نرفت",
        when + " — " + (b.error || "بی‌دلیلِ ثبت‌شده"), "bk-bad|" + b.at, goBk);
    }
  } else {
    add("warn", "zip", "هنوز پشتیبانی ثبت نشده",
      "اولین نوبت که برود، همین‌جا می‌آید.", "bk-none", goBk);
  }

  /* پشتیبانِ هر کارتابل، جدا از همگانی. دکمهٔ «پشتیبان» داخلِ خودِ
     کارتابل هم همین راه را می‌رود، و اگر نیمه‌کاره بماند تنها جایی که
     می‌شد فهمید، همان کانالی بود که نگرفته. */
  (DATA.items || []).forEach(p=>{
    const lb = p.lastBackup;
    if(!lb || !lb.at) return;
    const who = p.name || p.slug;
    if(lb.ok === false)
      add("bad", "ban", "پشتیبانِ " + who + " نرفت",
        faDateTime(lb.at) + " — " + (lb.error || "بی‌دلیلِ ثبت‌شده"),
        "pbk-bad|" + p.slug + "|" + lb.at, ()=> goBellTab("site"));
    else if((lb.failed || []).length)
      add("warn", "warn", "پشتیبانِ " + who + " به همهٔ ربات‌ها نرسید",
        "نرسید به: " + (lb.failed || []).join(" و ") + " — " + faDateTime(lb.at),
        "pbk-part|" + p.slug + "|" + lb.at, ()=> goBellTab("site"));
  });

  /* مهلتِ کارتابل‌ها */
  const now = Date.now(), DAY = 864e5;
  const over = [], soon = [];
  (DATA.items || []).forEach(p=>{
    if(!p.until) return;
    if(p.until < now) over.push(p.name || p.slug);
    else if(p.until - now < 7 * DAY) soon.push((p.name || p.slug) + " — " + fa(Math.ceil((p.until - now) / DAY)) + " روز");
  });
  /* کلید از نامِ کارتابل‌ها ساخته می‌شود نه از تعدادِ روزِ مانده،
     وگرنه هر روز همان خبر تازه حساب می‌شد. */
  if(over.length) add("bad", "clock", PLU.pick(over.length, "مهلتش تمام شده", "مهلتشان تمام شده"), over.join("، "),
    "exp-over|" + over.slice().sort().join("|"), ()=> goBellPlanner(over[0]));
  if(soon.length) add("warn", "clock", PLU.pick(soon.length, "مهلتش نزدیک است", "مهلتشان نزدیک است"), soon.join("، "),
    "exp-soon|" + soon.map(x=> x.split(" — ")[0]).sort().join("|"),
    ()=> goBellPlanner(String(soon[0] || "").split(" — ")[0]));

  /* تلاشِ ناموفقِ ورود — رمزِ اشتباه */
  const bp = [];
  (DATA.items || []).forEach(p=>{
    const x = p.badPass;
    if(x && Number(x.n)) bp.push((p.name || p.slug) + ": " + PLU.n(x.n, "بار"));
  });
  const abp = DATA.adminBadPass;
  if(abp && Number(abp.n)) bp.push("پنلِ ادمین: " + PLU.n(abp.n, "بار"));
  if(bp.length){
    /* آخرین تلاش، از هرکدام که تازه‌تر است */
    const last = [...(DATA.items || []).map(p=> p.badPass), abp]
      .filter(x=> x && Number(x.n)).reduce((m,x)=> Math.max(m, Number(x.at) || 0), 0);
    add("warn", "lock", "تلاشِ ناموفقِ ورود",
      bp.join("، ") + (last ? " — " + faDateTime(last) : ""),
      "badpass|" + bp.join("|"),
      ()=> goBellPlanner(String(bp[0] || "").split(":")[0]));
  }

  /* کلیدِ اضطراری */
  if(!DATA.escrowReady)
    add("warn", "key", "کلیدِ اضطراری گذاشته نشده",
        "بی آن، رمزِ فراموش‌شدهٔ کاربر باز نمی‌شود.",
        "escrow-missing", ()=> goBellTab("keys", "escrowState"));

  /* ورودِ قبلی — خبرِ محض است و جایی برای رفتن ندارد */
  if(BELL_LOGIN) add("info", "unlock", "ورودِ قبلی شما", faDateTime(BELL_LOGIN),
    "login|" + BELL_LOGIN);

  return out;
}

/* ---------- خبرهای دیده‌شده ----------
   در همین مرورگر نگه داشته می‌شوند. پنلِ ادمین جای دادهٔ کاربر نیست
   که بشود این را کنارِ بقیه ذخیره کرد، و «دیدمش» هم چیزی نیست که
   ارزشِ یک جدولِ تازه روی سرور را داشته باشد. */
/* زمانِ تازه‌ترین پیامِ رسیده را «خوانده» می‌کند. عددِ خودِ پیام را
   می‌فرستیم نه «همین حالا»: اگر وسطِ باز بودنِ تب پیامی برسد، نباید
   ناخوانده‌خورده شود. */
async function markMessagesSeen(items){
  const upto = (items || []).reduce((m, x)=>
    Math.max(m, Number(x && x.created) || 0), 0);
  if(!upto) return;
  if(DATA.msgNews && Number(DATA.msgNews.since) >= upto) return;
  try{
    await api("/messages/seen",
      { method:"POST", body: JSON.stringify({ upto }) });
  }catch(e){ return; }
  DATA.msgNews = { n: 0, last: upto, since: upto };
  bellPaint();
  paintMsgBadge();
}

/* نشانِ کوچکِ کنارِ سربرگِ «پیام‌ها» — تا بی‌باز کردنِ زنگوله هم
   پیدا باشد. */
function paintMsgBadge(){
  const btn = document.querySelector('.tabs button[data-tab="msgs"]');
  if(!btn) return;
  const n = Number((DATA.msgNews || {}).n) || 0;
  let dot = btn.querySelector(".tab-n");
  if(!n){ if(dot) dot.remove(); return; }
  if(!dot){
    dot = document.createElement("span");
    dot.className = "tab-n";
    btn.appendChild(dot);
  }
  dot.textContent = fa(n);
}

/* ---------- «برو همان‌جا» ----------
   خبری که جایی برای رفتن دارد باید با یک زدن آدم را ببرد همان‌جا.
   پیش از این، زدنِ خبر هیچ کاری نمی‌کرد و آدم باید خودش می‌گشت. */
/* ---------- باز کردنِ یک سربرگ از روی نشانی ----------
   میان‌بُرهای نشانهٔ برنامه (فشارِ طولانی روی آیکن) «/login#report» و
   مانندش را باز می‌کنند. بی این، هر سه میان‌بُر همان سربرگِ پیش‌فرض را
   می‌آوردند — یعنی ظاهراً کار می‌کردند و عملاً نه.
   سودِ دومش: حالا می‌شود به یک سربرگ لینک داد یا نشانکش کرد. */
function tabFromHash(){
  const v = String(location.hash || "").replace(/^#/, "");
  if(!v || !/^[a-z]+$/.test(v)) return;
  const btn = document.querySelector('.tabs button[data-tab="' + v + '"]');
  /* «اگر از قبل باز نیست»: زدنِ دوبارهٔ دکمه یعنی یک بار رسمِ بی‌دلیلِ
     همان جدول‌ها. */
  if(btn && !btn.classList.contains("active")) btn.click();
}
window.addEventListener("hashchange", tabFromHash);

function goBellTab(tab, focusId){
  const btn = document.querySelector('.tabs button[data-tab="' + tab + '"]');
  if(btn) btn.click();
  if(!focusId) return;
  setTimeout(()=>{
    const el = document.getElementById(focusId);
    if(!el) return;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
    el.classList.add("bell-flash");
    setTimeout(()=> el.classList.remove("bell-flash"), 2400);
  }, 180);
}
/* کارتِ یک کارتابل در فهرست — با نامی که در متنِ خبر آمده */
function goBellPlanner(name){
  goBellTab("list");
  const want = String(name || "").trim();
  setTimeout(()=>{
    const cards = [...document.querySelectorAll('#tab-list [data-slug]')];
    const row = cards.find(c=> c.getAttribute("data-slug") === want) ||
      cards.find(c=> (c.querySelector("h3,h4,.p-name") || {}).textContent &&
                     (c.querySelector("h3,h4,.p-name").textContent || "").indexOf(want) >= 0);
    const el = row || document.getElementById("tab-list");
    if(!el) return;
    el.scrollIntoView({ behavior:"smooth", block:"center" });
    if(row){
      row.classList.add("bell-flash");
      setTimeout(()=> row.classList.remove("bell-flash"), 2400);
    }
  }, 220);
}

const BELL_SEEN_KEY = "sl-admin-bell-seen";
function bellSeen(){
  try{ const v = JSON.parse(localStorage.getItem(BELL_SEEN_KEY) || "[]");
       return Array.isArray(v) ? v : []; }catch(e){ return []; }
}
function bellMarkAll(items){
  try{
    const keep = bellSeen();
    items.forEach(i=>{ if(keep.indexOf(i.key) < 0) keep.push(i.key); });
    localStorage.setItem(BELL_SEEN_KEY, JSON.stringify(keep.slice(-240)));
  }catch(e){ /* مرورگرِ بسته‌دست — همان یک‌بار نشان می‌دهد و بس */ }
}

function bellPaint(){
  const list = document.getElementById("bellList");
  const dot = document.getElementById("bellDot");
  if(!list) return;
  const items = bellItems();
  const seen = bellSeen();
  const unseen = items.filter(i=> seen.indexOf(i.key) < 0);
  /* شمارنده فقط نخوانده‌ها را می‌شمارد — همین است که دیگر روی یک
     عددِ همیشگی گیر نمی‌کند. */
  dot.hidden = !unseen.length;
  dot.textContent = unseen.length ? fa(unseen.length) : "";
  /* هر خبر زدنی است، چه جایی برای رفتن داشته باشد چه نه: زدنش
     دستِ‌کم یعنی «همین یکی را خواندم». پیکانِ کوچک فقط روی آن‌هایی
     می‌آید که جایی برای رفتن دارند — به‌جای یک خطِ نوشتهٔ اضافه. */
  list.innerHTML = items.length ? items.map((i, n)=>`
    <div class="bell-item b-${i.kind}${seen.indexOf(i.key) < 0 ? "" : " b-seen"}${i.go ? " b-go" : ""}"
         data-bi="${n}" role="button" tabindex="0">
      <span class="bi">${SP(i.icon)}</span>
      <div class="bt"><b>${esc(i.title)}</b><p>${esc(i.body)}</p></div>
      ${i.go ? `<span class="bar">›</span>` : ""}
    </div>`).join("")
    : `<div class="bell-empty">فعلاً خبری نیست.</div>`;
  const sb = document.getElementById("bellSeenAll");
  if(sb) sb.disabled = !unseen.length;

  /* زدنِ خبر: همان یکی «دیده‌شده» می‌شود — و اگر جایی برای رفتن
     داشت، پنجره بسته می‌شود و می‌رویم همان‌جا. وگرنه پنجره باز
     می‌ماند تا آدم ببیند که همان یکی کم‌رنگ شد. */
  const hit = (el)=>{
    const i = items[Number(el.getAttribute("data-bi"))];
    if(!i) return;
    bellMarkAll([i]);
    if(typeof i.go === "function"){
      const pop = document.getElementById("bellPop");
      if(pop) pop.hidden = true;
      const bb = document.getElementById("bellBtn");
      if(bb) bb.setAttribute("aria-expanded", "false");
      try{ i.go(); }catch(e){ }
    }
    bellPaint();
  };
  list.querySelectorAll("[data-bi]").forEach(el=>{
    /* کلیک به سندِ بالا نمی‌رسد: آن‌جا هر کلیکِ بیرونِ پنجره پنجره را
       می‌بندد، و چون همین پایین فهرست از نو کشیده می‌شود، این گره تا
       آن لحظه دیگر داخلِ پنجره نیست و «بیرون» حساب می‌شد. */
    el.addEventListener("click", (e)=>{ e.stopPropagation(); hit(el); });
    el.addEventListener("keydown", (e)=>{
      if(e.key === "Enter" || e.key === " "){ e.preventDefault(); hit(el); }
    });
  });
}

function setupBell(){
  const btn = document.getElementById("bellBtn");
  const pop = document.getElementById("bellPop");
  if(!btn || !pop) return;
  const close = ()=>{ pop.hidden = true; btn.setAttribute("aria-expanded","false"); };
  btn.addEventListener("click", (e)=>{
    e.stopPropagation();
    const open = pop.hidden;
    if(open) bellPaint();
    pop.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("bellX").addEventListener("click", close);
  const seenBtn = document.getElementById("bellSeenAll");
  if(seenBtn) seenBtn.addEventListener("click", ()=>{ bellMarkAll(bellItems()); bellPaint(); });
  /* کلیکِ بیرون و Esc می‌بندندش — وگرنه روی موبایل باز می‌ماند و
     جلوی بقیهٔ صفحه را می‌گیرد. */
  document.addEventListener("click", (e)=>{ if(!pop.hidden && !pop.contains(e.target)) close(); });
  document.addEventListener("keydown", (e)=>{ if(e.key === "Escape") close(); });
}

/* ---------- فهرست ---------- */
/* یادداشتِ زیرِ دکمه‌های پشتیبان. هم setupTabs از آن استفاده می‌کند هم
   loadPlanners، پس این‌جاست نه داخلِ یکی از آن دو. */
function bkNote(t, cls){
  const el = document.getElementById("bkAllNote");
  if(!el) return;
  el.textContent = t || "";
  el.className = "bk-note" + (cls ? " " + cls : "");
}

/* آخرین تلاشِ پشتیبانِ همگانی — چه رفته باشد چه نه. پیش از این،
   پشتیبانی که نمی‌رفت هیچ ردی نمی‌گذاشت و کسی نمی‌فهمید چرا چیزی
   نیامده. */
function bkLast(){
  /* متنش حالا داخلِ زنگوله است. این‌جا فقط یک خطِ کوتاه می‌ماند تا
     کسی که روی همین صفحه ایستاده بداند آخرین نوبت چه شد. */
  bellPaint();
  const b = DATA.backupAll;
  if(!b || !b.at) return;
  /* «رفت ولی نه به همه‌جا» نباید تیکِ سبز بگیرد: تا دیروز همین یک خط
     سبز بود و فقط زنگوله می‌دانست که یکی از ربات‌ها نگرفته. */
  const half = b.ok && ((b.partial) || (b.failed || []).length);
  if(half)
    bkNote("آخرین پشتیبان رفت، ولی نه به همه‌جا — " + faDateTime(b.at) +
           " · نرسید به: " + (b.failed || []).join(" | "), "warn");
  else
    bkNote(b.ok ? "آخرین پشتیبان: " + faDateTime(b.at) + " ✓"
                : "آخرین پشتیبان نرفت — " + faDateTime(b.at), b.ok ? "good" : "bad");
}

async function loadPlanners(){
  const r = await api("/planners");
  if(!r.ok){ say(r.data.error || "فهرست نیامد.", true); return; }
  DATA = r.data;
  fillSelect("nJob", [{id:"",label:"— بدون چک‌لیست آماده —"}].concat(DATA.jobs));
  renderKindPicker();
  renderNewViews();
  renderPlanners();
  renderEscrowState();
  paintMsgBadge();
  bkLast();
}

function fillSelect(id, items){
  const el = document.getElementById(id);
  if(!el || el.options.length) return;
  el.innerHTML = items.map(i=>`<option value="${esc(i.id)}">${esc(i.label)}</option>`).join("");
}

function kindLabel(k){ const f = DATA.kinds.find(x=>x.id===k); return f ? f.label : k; }
function kindIcon(k){ const f = DATA.kinds.find(x=>x.id===k); return SP((f && f.icon) || 'folder'); }
function featLabel(id){
  if(id.startsWith("view:")){
    const v = Object.values(DATA.views||{}).flat().find(x=>x.id===id.slice(5));
    return v ? v.label : id.slice(5);
  }
  const f = (DATA.features||[]).find(x=>x.id===id);
  return f ? f.label : id;
}

/* ---------- مهلت، به تاریخ ----------
   آدم «تا پانزدهم آذر» را در ذهن دارد، نه «۳۷ روز». خانه‌ها تاریخ
   می‌گیرند و همین‌جا به لحظه تبدیل می‌شوند — پایانِ همان روز، نه
   نیمه‌شبِ آغازش، وگرنه روزی که انتخاب شده خودش مهلت نداشت. */
function untilText2(ms){
  try{ return window.DatePick ? DatePick.fromStamp(ms) : ""; }catch(e){ return ""; }
}
/* خروجی: عدد (۰ یعنی بی‌مهلت) یا null اگر نوشته‌شده ولی تاریخ نبود */
function untilValue(id){
  const el = document.getElementById(id);
  if(!el) return 0;
  const txt = String(el.value || "").trim();
  if(!txt) return 0;
  let d = null;
  try{ d = DatePick.parse(txt); }catch(e){ d = null; }
  if(!d) return null;
  return DatePick.toStamp(d.jy, d.jm, d.jd);
}

/* مهلتِ کارتابل: چند روز مانده، یا کِی تمام شد. */
function daysLeft(until){
  if(!until) return null;
  /* همان گردکردنی که کارتابل‌ها هم می‌کنند، تا دو جا دو عدد نگویند. */
  if(until <= Date.now()) return 0;
  return Math.max(1, Math.round((until - Date.now()) / 86400000));
}
function untilText(p){
  const d = daysLeft(p.until);
  if(d === null) return "بی‌مهلت";
  if(d <= 0) return "تمام شد — " + esc(faDateTime(p.until));
  /* خودِ تاریخ هم می‌آید، نه فقط شمارِ روز: مهلت را با تاریخ
     می‌گذاریم، پس با تاریخ هم باید دیده شود. */
  const dt = untilText2(p.until);
  return "‏" + fa(d) + " روز مانده" + (dt ? " — تا " + esc(dt) : "");
}

function renderStats(){
  const n = DATA.items.length;
  const off = DATA.items.filter(p=>p.closed).length;
  const keys = DATA.items.filter(p=>p.hasEscrow).length;
  const tile = (cls, ic, v, l) =>
    `<div class="stat ${cls}"><div class="si">${ic}</div>
      <div class="sv"><div class="n">${v}</div><div class="l">${l}</div></div></div>`;
  document.getElementById("stats").innerHTML =
    tile("s-all", ICON.folder, fa(n), "کارتابل") +
    tile("s-on",  ICON.check,  fa(n-off), "فعال") +
    tile("s-off", ICON.pause,  fa(off), "غیرفعال") +
    /* این یکی هم عدد است مثل سه‌تای دیگر. قبلاً متن بود («ساخته شده»)
       و ریتمِ کاشی‌ها را می‌شکست. */
    tile("s-key", DATA.escrowReady ? ICON.key : ICON.warn,
      DATA.escrowReady ? fa(keys) : "—",
      DATA.escrowReady ? "رمز شخصی نزد شما" : "کلید اضطراری نیست");
}

/* عددهای فارسی — همان چیزی که در کارتابل‌ها هم دیده می‌شود */
function fa(n){ return String(n).replace(/[0-9]/g, d=>"۰۱۲۳۴۵۶۷۸۹"[d]); }
function jobLabel(j){ const f = DATA.jobs.find(x=>x.id===j); return f ? f.label : ""; }

function renderPlanners(){
  return keepPlace(()=> renderPlannersNow());
}
function renderPlannersNow(){
  const wrap = document.getElementById("plist");
  const items = DATA.items;
  const cnt = document.getElementById("plistCount");
  if(cnt) cnt.textContent = fa(items.length) + " کارتابل";
  wrap.innerHTML = items.map(p=>`
    <div class="pcard k-${esc(p.kind)}${p.closed?' off':''}" data-slug="${esc(p.slug)}">
      <div class="pc-head">
        <div class="pc-ic">${kindIcon(p.kind)}</div>
        <div style="min-width:0;flex:1;">
          <h3>${esc(p.name)}
            <span class="pill pill-${esc(p.kind)}">${esc(kindLabel(p.kind))}</span>
            ${p.core ? `<span class="pill pill-builtin">اصلی</span>` : ``}
            ${p.disabled ? `<span class="pill pill-off">غیرفعال</span>`
              : (p.until && daysLeft(p.until) <= 0)
                ? `<span class="pill pill-off">مهلت تمام</span>`
                : (p.until && daysLeft(p.until) <= 7)
                  ? `<span class="pill pill-builtin">${fa(daysLeft(p.until))} روز مانده</span>` : ``}</h3>
          <div class="urlrow">
            <a class="url" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(HOST)}${esc(p.url)}</a>
            <button class="copy" data-copy="${esc(ORIGIN)}${esc(p.url)}"
              title="رونوشتِ آدرس">${ICON.copy}</button>
          </div>
        </div>
      </div>
      <!-- پیش از این همهٔ این‌ها یک فهرستِ هفت‌ردیفیِ برچسب/مقدار
           بودند: برچسبِ ۱۱۲پیکسلی سمتِ راست، مقدار سمتِ چپ، هر ردیف
           یک خط. یعنی نصفِ عرضِ کارت برچسب بود، ارتفاعش هفت خط، و
           مقدارهای بلند با «…» بریده می‌شدند. چهار ردیف هم همیشه
           می‌آمدند، حتی وقتی مقدارشان «—» بود.

           حالا دو دسته‌اند. کوتاه‌ها (زمان، بله/نه) نشان می‌شوند و
           کنارِ هم می‌نشینند — همان حرف در یک‌سوم ارتفاع. بلندها
           (فهرستِ بخش‌ها و دسترسی‌ها) تمامِ عرض را می‌گیرند با برچسبِ
           ریز بالایشان، پس دیگر بریده نمی‌شوند. -->
      <div class="facts">
        ${[
          ['نام کاربری', `<span dir="ltr">${esc(p.user || p.slug)}</span>` +
            `<button class="copy" data-copy="${esc(p.user || p.slug)}" ` +
            `title="رونوشتِ نام کاربری">${ICON.copy}</button>`, 'f-user'],
          ['مقصد بله', `<span dir="ltr">${esc(p.bale || p.phone || "—")}</span>`,
            (p.bale || p.phone) ? '' : 'f-dim'],
          /* کلاس و توضیحش از idleMark می‌آید: تا امروز فقط «نیست» کم‌رنگ
             می‌شد و «۸ ماه پیش» همان‌قدر عادی به‌نظر می‌رسید که
             «۲ ساعت پیش». */
          ['آخرین استفاده', esc(seenText(p.lastSeen)),
            idleMark(p.lastSeen).cls,
            idleMark(p.lastSeen).note ||
              (p.lastSeen ? faDateTime(p.lastSeen) : '')],
          ['ورود با رمز', esc(faDateTime(p.lastLogin)), p.lastLogin ? '' : 'f-dim'],
          ['رمز شخصی نزد شما', p.hasEscrow ? 'بله' : '—', p.hasEscrow ? 'f-yes' : 'f-dim'],
          ['مهلت', untilText(p),
            p.until && daysLeft(p.until) <= 7 ? 'f-warn' : 'f-dim'],
          /* «هیچ پیامی نیامد» دو معنی دارد؛ این ردیف می‌گوید کدام. */
          ['خلاصهٔ صبحگاهی', digestText(p), digestTone(p),
            DATA.digestLog ? faDateTime(DATA.digestLog.at) : '']
        ].map(r => `<div class="f ${r[2] || ''}"` +
            (r[3] ? ` title="${esc(r[3])}"` : '') +
            `><i>${r[0]}</i><b>${r[1]}</b></div>`).join('')}
      </div>
      ${[
          ['چک‌لیست آماده', p.job ? esc(jobLabel(p.job)) : ''],
          ['بخش‌های شخصی', (p.vault||[]).length
            ? esc((p.vault||[]).map(v=>v.title).join("، ")) : ''],
          ['بخش‌های کارتابل', ((DATA.views||{})[p.kind]||[]).length
            ? ((p.views||[]).length
                ? esc(((DATA.views||{})[p.kind]||[])
                    .filter(v=> (p.views||[]).includes(v.id)).map(v=>v.label).join("، "))
                : 'هیچ‌کدام')
            : ''],
          ['دسترسی‌های بسته', (p.off||[]).length
            ? esc((p.off||[]).map(featLabel).join("، ")) : '']
        ].filter(r => r[1] !== '' && r[1] != null)
         .map(r => `<div class="longrow"><i>${r[0]}</i><p>${r[1]}</p></div>`)
         .join('')}
      <div class="acts">
        <!-- «ویرایش» کارِ هر روز است و بقیه گاه‌به‌گاه. وقتی پنج دکمهٔ
             هم‌وزن کنارِ هم بنشینند، چشم باید هر بار هر پنج‌تا را
             بخواند تا همان یکی را پیدا کند. -->
        <button class="btn btn-main" data-edit="${esc(p.slug)}">ویرایش</button>
        <button class="btn" data-pw="${esc(p.slug)}">رمز ورود</button>
        <button class="btn" data-creds="${esc(p.slug)}"
          title="فرستادنِ نام کاربری و رمز برای خودِ این شخص، با بله">ارسال مشخصات</button>
        <button class="btn" data-vpw="${esc(p.slug)}" title="رمز دیتای شخصی">رمز شخصی</button>
        <button class="btn${p.hasReadOnly ? ' btn-on' : ''}" data-ropw="${esc(p.slug)}"
          title="رمزی که فقط می‌بیند و چیزی را عوض نمی‌کند">${
            p.hasReadOnly ? "رمز خواندن ✓" : "رمز خواندن"}</button>
        ${p.tfa ? `<button class="btn btn-on" data-tfaoff="${esc(p.slug)}"
          title="تأیید دو مرحله‌ای روشن است — اگر پشتِ در مانده، از همین‌جا خاموشش کنید">دو مرحله‌ای ✓</button>` : ``}
        ${((DATA.views||{})[p.kind]||[]).some(v=> v.id === "veeam")
          ? `<button class="btn" data-vee="${esc(p.slug)}" title="کلیدِ اسکریپتِ گزارشِ Veeam">کلید Veeam</button>` : ``}
        ${p.builtin ? `` : `<button class="btn ${p.closed?'btn-on':'btn-off'}" data-off="${esc(p.slug)}">${
          p.closed ? "فعال کن" : "غیرفعال"}</button>`}
        ${p.builtin || p.core ? `` : `<button class="btn btn-danger btn-ic" data-del="${esc(p.slug)}" title="حذف کامل این کارتابل">${ICON.trash}</button>`}
      </div>
    </div>`).join("") || `<div class="panel" style="text-align:center;color:var(--ink-faint);">
      هنوز کارتابلی نیست. از سربرگ «کارتابل تازه» شروع کنید.</div>`;
  renderStats();
  wrap.querySelectorAll("[data-copy]").forEach(b=> b.onclick = ()=> copyText(b));

  wrap.querySelectorAll("[data-edit]").forEach(b=> b.onclick = ()=> openEdit(b.dataset.edit));
  wrap.querySelectorAll("[data-pw]").forEach(b=> b.onclick = ()=> resetLoginPassword(b.dataset.pw));
  wrap.querySelectorAll("[data-creds]").forEach(b=> b.onclick = ()=> openSendCreds(b.dataset.creds));
  wrap.querySelectorAll("[data-vpw]").forEach(b=> b.onclick = ()=> openVaultReset(b.dataset.vpw));
  wrap.querySelectorAll("[data-ropw]").forEach(b=> b.onclick = ()=> readOnlyPassword(b.dataset.ropw));
  wrap.querySelectorAll("[data-tfaoff]").forEach(b=> b.onclick = ()=> twoStepOff(b.dataset.tfaoff));
  wrap.querySelectorAll("[data-vee]").forEach(b=> b.onclick = ()=> openVeeamKey(b.dataset.vee));
  wrap.querySelectorAll("[data-off]").forEach(b=> b.onclick = ()=> toggleState(b.dataset.off));
  wrap.querySelectorAll("[data-del]").forEach(b=> b.onclick = ()=> openDelete(b.dataset.del));
}

/* ---------- خلاصهٔ صبحگاهی در کارت ----------
   سه حالت باید از هم جدا بماند: خاموش، «رفت»، و «چیزی نبود». حالتِ
   چهارم — «کار اصلاً اجرا نشده» — همان نبودنِ گزارش است و «—» نشان
   داده می‌شود، نه «مرتب». */
function digestRow(p){
  const lg = DATA.digestLog;
  if(!lg || !Array.isArray(lg.rows)) return null;
  return lg.rows.find(r=> r.slug === p.slug) || null;
}
function digestText(p){
  if((p.digest||{}).off) return "خاموش";
  const r = digestRow(p);
  if(!r) return "—";
  if(r.skipped) return esc(r.skipped);
  if(r.error) return "نرفت";
  if(r.quiet || !r.n) return "چیزی نبود";
  return fa(r.n) + " مورد";
}
function digestTone(p){
  if((p.digest||{}).off) return "f-dim";
  const r = digestRow(p);
  if(!r) return "f-dim";
  if(r.error) return "f-warn";
  if(r.quiet || !r.n) return "f-dim";
  return "f-yes";
}

const find = slug => DATA.items.find(p=>p.slug===slug);
/* نامِ خواندنیِ یک کارتابل. سه جا همین «پیدا کن، اگر بود نامش وگرنه
   خودِ slug» نوشته شده بود. */
const nameOf = slug => { const p = find(slug); return (p && p.name) || slug; };
/* یک ردیفِ تیک‌خور در .shpick — سه جا همین مارک‌آپ ساخته می‌شد و باید
   با CSSِ .shpick هم‌قدم می‌ماند. */
const pickRow = (slug, checked) =>
  '<label><input type="checkbox" value="' + esc(slug) + '"' + (checked ? " checked" : "") + '>' +
  '<span>' + esc(nameOf(slug)) + '</span>' +
  '<span class="kk" dir="ltr">' + esc(slug) + '</span></label>';
const pickList = (slugs, isOn) => slugs.length
  ? slugs.map(sg => pickRow(sg, isOn(sg))).join("")
  : '<div class="hint">هنوز کارتابلی نیست.</div>';

/* رونوشت — قبلاً باید آدرس یا رمز را دستی انتخاب می‌کردید. */
async function copyText(btn){
  const t = btn.dataset.copy;
  try{
    if(navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(t);
    else {
      const ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    const was = btn.textContent;
    btn.textContent = "✓"; btn.classList.add("done");
    setTimeout(()=>{ btn.textContent = was; btn.classList.remove("done"); }, 1400);
  }catch(e){ /* بعضی مرورگرها اجازه نمی‌دهند — همان متن روی صفحه هست */ }
}

/* ---------- پنجره ---------- */
function openOverlay(html){
  const box = document.getElementById("ovBox");
  box.classList.remove("inv");   /* وگرنه پنجرهٔ بعدی هم پهنِ فاکتور می‌ماند */
  box.innerHTML = html;
  document.getElementById("ov").hidden = false;
}
function closeOverlay(){ document.getElementById("ov").hidden = true; }
document.getElementById("ov").addEventListener("click", e=>{
  if(e.target.id === "ov") closeOverlay();
});

/* ---------- ویرایش ---------- */
function sectionRow(sec){
  const types = DATA.vaultTypes.map(t=>
    `<option value="${esc(t.id)}" ${sec.type===t.id?"selected":""}>${esc(t.label)}</option>`).join("");
  return `<div class="secrow" data-sec>
    <select class="stype">${types}</select>
    <input class="stitle" type="text" value="${esc(sec.title||"")}"
      placeholder="عنوان بخش (لازم)" autocomplete="off">
    <input class="scols" type="text" value="${esc((sec.cols||[]).join("، "))}"
      placeholder="ستون‌ها با ، جدا شوند (فقط جدول دل‌خواه)">
    <input class="sid" type="hidden" value="${esc(sec.id||"")}">
    <button type="button" class="x" title="بردار">✕</button>
  </div>`;
}

function openEdit(slug){
  const p = find(slug);
  if(!p) return;
  const jobs = [{id:"",label:"— بدون چک‌لیست آماده —"}].concat(DATA.jobs);
  openOverlay(`
    <h2>ویرایش «${esc(p.name)}»</h2>
    <p class="sub">${p.builtin ? "این کارتابل هنوز در جدول نیست، پس فقط دیده می‌شود." : esc(HOST)+esc(p.url)}</p>
    <div class="row">
      <div class="fld"><label>نام</label><input type="text" id="eName" value="${esc(p.name)}"></div>
      <div class="fld"><label>نام کاربری</label>
        <input type="text" id="eUser" dir="ltr" autocomplete="off" spellcheck="false"
          value="${esc(p.user || p.slug)}" ${p.builtin ? "disabled" : ""} data-ascii></div>
      <div class="fld"><label>مهلت تا تاریخِ</label>
        <input type="text" id="eUntil" data-date autocomplete="off"
          value="${p.until ? esc(untilText2(p.until)) : ""}"
          placeholder="بی‌مهلت — برای مهلت‌دار کردن، تاریخ را انتخاب کنید"></div>
      <div class="fld"><label>شغل (چک‌لیست آماده)</label><select id="eJob">${
        jobs.map(j=>`<option value="${esc(j.id)}" ${p.job===j.id?"selected":""}>${esc(j.label)}</option>`).join("")
      }</select></div>
      <div class="fld"><label>گفتگوی خلاصهٔ صبحگاهی (خالی = ربات‌های سایت)</label>
        <input type="text" id="eDigest" dir="ltr" autocomplete="off" spellcheck="false"
          value="${esc((p.digest||{}).chat || "")}" placeholder="شناسهٔ عددیِ گفتگو" data-ascii></div>
    </div>
    <label class="feat${(p.digest||{}).off ? ' closed' : ''}" style="margin-top:4px;">
      <input type="checkbox" id="eDigestOn" ${(p.digest||{}).off ? "" : "checked"}>
      <span><span class="ft">خلاصهٔ صبحگاهی برایش برود</span><br>
        <span class="fn">هر روز صبح، کارهای عقب‌افتاده و سررسیدهای نزدیکِ همین کارتابل.
          اگر چیزی نباشد پیامی نمی‌رود. «دیتای شخصی» هیچ‌وقت در این پیام نمی‌آید.</span></span>
    </label>
    <p class="hint" style="margin-top:6px;">چیزی که فقط ساعتِ هفتِ صبح اجرا می‌شود،
      عملاً امتحان نمی‌شود. با این دکمه همین حالا یک خلاصه می‌رود — با همان
      تنظیماتِ <b>ذخیره‌شده</b>، نه آنچه در کادرِ بالا تایپ شده.
      <button type="button" class="btn" id="eDigestNow"
        style="margin-inline-start:8px;">ارسالِ آزمایشی</button>
      <button type="button" class="btn" id="eDigestSee"
        style="margin-inline-start:6px;">دیدنِ متن</button></p>
    <p class="hint" style="margin-top:2px;">«دیدنِ متن» چیزی ارسال نمی‌کند —
      نه به کاربر، نه به شما. فقط همان متنی را که صبح می‌رفت نشان می‌دهد.</p>
    <div id="eDigestPrev" class="dg-prev" hidden></div>
    <p class="hint">${p.until
      ? "این کارتابل " + (daysLeft(p.until) > 0
          ? "تا " + esc(faDateTime(p.until)) + " باز است و بعدش خودش بسته می‌شود."
          : "مهلتش " + esc(faDateTime(p.until)) + " تمام شده و الان بسته است.") +
        " برای برداشتنِ مهلت، صفر بزنید."
      : "بی‌مهلت است. اگر عددی بزنید، از همین حالا شمرده می‌شود و سرِ روزِ آخر خودش بسته می‌شود."}</p>

    <p class="sub" style="margin-top:18px;">کاربر به کدام بخش‌ها دسترسی داشته باشد —
      تیکِ برداشته‌شده یعنی آن بخش برایش بسته است و نه می‌بیندش نه می‌تواند
      از راهِ دیگری بازش کند.</p>
    <div class="feats">${(DATA.features||[]).map(f=>`
      <label class="feat${(p.off||[]).includes(f.id) ? ' closed' : ''}">
        <input type="checkbox" data-feat="${esc(f.id)}" ${(p.off||[]).includes(f.id) ? "" : "checked"}>
        <span><span class="ft">${esc(f.label)}</span><br>
          <span class="fn">${esc(f.note||"")}</span></span>
      </label>`).join("")}</div>

    ${(((DATA.views||{})[p.kind])||[]).length ? `
    <p class="sub" style="margin-top:18px;">کدام بخش‌های خودِ کارتابل را ببیند —
      داشبورد، چک‌لیست، برنامهٔ روزانه، راهنما و تنظیمات همیشه هستند.</p>
    <div class="feats">${(((DATA.views||{})[p.kind])||[]).map(v=>`
      <label class="feat${(p.views||[]).includes(v.id) ? '' : ' closed'}">
        <input type="checkbox" data-view="${esc(v.id)}"
          ${(p.views||[]).includes(v.id) ? "checked" : ""}>
        <span><span class="ft">${esc(v.label)}</span></span>
      </label>`).join("")}</div>` : ``}

    <p class="sub" style="margin-top:18px;">بخش‌های «دیتای شخصی» — برداشتنِ یک بخش
      محتوایش را پاک نمی‌کند؛ فقط از چشمِ کاربر پنهان می‌شود و با برگرداندنش
      دوباره پیدا می‌شود.</p>
    <div id="eSecs">${(p.vault||[]).map(sectionRow).join("")}</div>
    <button type="button" class="btn" id="eAddSec">＋ بخش تازه</button>
    <div class="ov-acts">
      ${p.builtin ? "" : `<button class="btn btn-main" id="eSave">ذخیره</button>`}
      <button class="btn" id="eCancel">بستن</button>
    </div>
    <div class="gate-err" id="eErr"></div>`);

  /* عمداً از تنظیماتِ ذخیره‌شده می‌رود، نه از کادرِ همین پنجره: اگر
     شناسه‌ای که هنوز ذخیره نشده را امتحان کنیم، «رفت» چیزی را ثابت
     نمی‌کند — فردا صبح همان شناسهٔ قدیمی به کار می‌رود. */
  document.getElementById("eDigestNow").onclick = async (e)=>{
    const b = e.currentTarget;
    b.disabled = true; b.textContent = "می‌فرستد…";
    const r = await api("/planners/" + slug + "/digest", { method:"POST", body:"{}" });
    b.disabled = false; b.textContent = "ارسالِ آزمایشی";
    if(!r.ok){ document.getElementById("eErr").textContent = r.data.error || "نشد."; return; }
    document.getElementById("eErr").textContent = "";
    say(r.data.note || "فرستاده شد.");
  };

  /* ==================== دیدنِ متن، بی ارسال ====================
     تا امروز تنها راهِ دیدنِ خلاصه، فرستادنش بود — یعنی هر کنترلِ
     متن، یک پیامِ ناخواسته در تلگرامِ کاربر. این دکمه همان متن را
     می‌گیرد و همین‌جا نشان می‌دهد؛ سرور هیچ‌جا چیزی نمی‌فرستد. */
  {
    const btn = document.getElementById("eDigestSee");
    const box = document.getElementById("eDigestPrev");
    let full = false;
    const draw = async ()=>{
      btn.disabled = true; btn.textContent = "می‌گیرد…";
      const r = await api("/planners/" + slug + "/digest-see",
        { method:"POST", body: JSON.stringify({ full }) });
      btn.disabled = false; btn.textContent = "دیدنِ متن";
      if(!r.ok){ document.getElementById("eErr").textContent = r.data.error || "نشد."; return; }
      document.getElementById("eErr").textContent = "";
      const d = r.data || {};
      box.hidden = false;
      /* متن از دادهٔ خودِ کاربر می‌آید؛ با textContent می‌نشیند نه
         innerHTML — عنوانِ یک کار می‌تواند هر چیزی باشد. */
      box.textContent = "";
      const head = document.createElement("div");
      head.className = "dg-head";
      head.textContent = d.off ? "این کارتابل الان خاموش است — اگر روشنش کنید، این می‌رفت:"
                               : (d.n ? "همین متن صبح می‌رود:" : (d.note || "چیزی برای گفتن نیست."));
      box.appendChild(head);
      if (d.text) {
        const pre = document.createElement("pre");
        pre.className = "dg-body";
        pre.textContent = d.text;
        box.appendChild(pre);
      }
      if ((d.todo || []).length) {
        const f = document.createElement("div");
        f.className = "dg-foot";
        f.textContent = "دکمه‌های زیرِ پیام: " +
          d.todo.map(x => "«✅ " + x + "»").join("، ") +
          (d.more ? "، «📋 نمایشِ کامل»" : "") + "، «🔕 قطعِ خلاصهٔ روزانه»";
        box.appendChild(f);
      }
      if (d.more || full) {
        const sw = document.createElement("button");
        sw.type = "button"; sw.className = "btn dg-sw";
        sw.textContent = full ? "نمایشِ همان متنِ کوتاهِ صبح" : "نمایشِ کامل (آنچه کاربر با دکمه می‌بیند)";
        sw.onclick = ()=> { full = !full; draw(); };
        box.appendChild(sw);
      }
    };
    btn.onclick = draw;
  }

  const wire = ()=>{
    document.querySelectorAll("#eSecs .x").forEach(x=>
      x.onclick = ()=> { x.closest("[data-sec]").remove(); });
    document.querySelectorAll("#eSecs .stitle").forEach(i=>
      i.oninput = ()=>{ i.classList.remove("bad");
        document.getElementById("eErr").textContent = ""; });
  };
  wire();
  document.getElementById("eAddSec").onclick = ()=>{
    document.getElementById("eSecs").insertAdjacentHTML("beforeend",
      sectionRow({ id:"", type:"table", title:"", cols:[] }));
    wire();
    /* مکان‌نما می‌رود داخلِ عنوان، چون همان است که لازم است. */
    const rows = document.querySelectorAll("#eSecs [data-sec] .stitle");
    const last = rows[rows.length - 1];
    if(last){ last.focus(); last.scrollIntoView({ block:"nearest" }); }
  };
  document.querySelectorAll(".feat input").forEach(inp=>{
    inp.onchange = ()=> inp.closest(".feat").classList.toggle("closed", !inp.checked);
  });
  document.getElementById("eCancel").onclick = closeOverlay;
  const save = document.getElementById("eSave");
  if(save) save.onclick = async ()=>{
    const secs = [];
    const used = new Set();
    document.querySelectorAll("#eSecs .stitle").forEach(i=> i.classList.remove("bad"));
    for(const row of document.querySelectorAll("#eSecs [data-sec]")){
      const box = row.querySelector(".stitle");
      const title = box.value.trim();
      /* قبلاً ردیفِ بی‌عنوان بی‌صدا دور ریخته می‌شد و ادمین خیال می‌کرد
         بخش ساخته شده ولی «پریده». حالا می‌گوید کدام ردیف. */
      if(!title){
        box.classList.add("bad");
        box.focus();
        box.scrollIntoView({ block:"nearest" });
        document.getElementById("eErr").textContent =
          "برای هر بخش یک عنوان بنویسید — ردیفِ بی‌عنوان ذخیره نمی‌شود.";
        return;
      }
      const type = row.querySelector(".stype").value;
      let id = row.querySelector(".sid").value.trim();
      if(!id){
        /* شناسه فقط یک‌بار ساخته می‌شود و بعد دست نمی‌خورد: داده‌ی هر بخش
           زیر همین شناسه نشسته، پس عوض کردنش یعنی گم کردنِ محتوا. */
        id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
      }
      if(used.has(id)) continue;
      used.add(id);
      const cols = row.querySelector(".scols").value.split(/[،,]/).map(c=>c.trim()).filter(Boolean);
      secs.push(Object.assign({ id, type, title }, type==="table" && cols.length ? { cols } : {}));
    }
    if(!secs.length){ document.getElementById("eErr").textContent = "دست‌کم یک بخش باید بماند."; return; }
    save.disabled = true;
    /* فقط تیک‌های همین پنجره — نه هرچه در کلِ صفحه هست. و «فهرستِ
       خالی» فرستاده نمی‌شود: این بلوک شرطی است و اگر رندر نشده باشد،
       صفرتا تیک یعنی «نمی‌دانم»، نه «همه را ببند». همین یک جا بود که
       یک بارِ ذخیره، بخش‌های یک کارتابل را می‌برد. */
    const ov = document.getElementById("ovBox");
    const featBoxes = Array.from(ov.querySelectorAll(".feat input[data-feat]"));
    const viewBoxes = Array.from(ov.querySelectorAll(".feat input[data-view]"));
    const off = featBoxes.length
      ? featBoxes.filter(i=> !i.checked).map(i=> i.dataset.feat) : undefined;
    const views = viewBoxes.length
      ? viewBoxes.filter(i=> i.checked).map(i=> i.dataset.view) : undefined;
    if(viewBoxes.length && !views.length){
      document.getElementById("eErr").textContent =
        "دست‌کم یک بخشِ کارتابل باید باز بماند.";
      save.disabled = false; return;
    }
    /* خالی یعنی بی‌مهلت؛ تاریخ یعنی تا پایانِ همان روز */
    const until = untilValue("eUntil");
    if(until === null){
      document.getElementById("eErr").textContent = "تاریخِ مهلت را از تقویم انتخاب کنید.";
      save.disabled = false; return;
    }
    const r = await api("/planners/" + slug, { method:"PUT", body: JSON.stringify({
      name: document.getElementById("eName").value.trim(),
      user: document.getElementById("eUser").value.trim().toLowerCase(),
      job: document.getElementById("eJob").value,
      off, views, vault: secs, until,
      digest: { chat: document.getElementById("eDigest").value.trim(),
                off: !document.getElementById("eDigestOn").checked }
    })});
    save.disabled = false;
    if(!r.ok){ document.getElementById("eErr").textContent = r.data.error || "نشد."; return; }
    closeOverlay();
    say("ذخیره شد.");
    loadPlanners();
  };
}

/* ---------- رمز ورود ---------- */
async function resetLoginPassword(slug){
  const p = find(slug);
  if(!p) return;
  const typed = prompt(
    "رمز تازهٔ ورود برای «" + p.name + "».\n" +
    "خالی بگذارید تا خودش یک رمزِ قوی بسازد.\n\n" +
    "⚠️ با این کار هر دستگاهی که وارد مانده بیرون می‌افتد. " +
    "دیتای کارتابل و دیتای شخصی دست نمی‌خورند.");
  if(typed === null) return;
  const r = await api("/planners/" + slug + "/password",
    { method:"POST", body: JSON.stringify({ password: typed.trim() }) });
  if(!r.ok){ say(r.data.error || "نشد.", true); return; }
  say("رمزِ ورودِ «" + esc(p.name) + "» عوض شد:<br><code>" + esc(r.data.password) + "</code>" +
      ` <button class="copy" data-copy="${esc(r.data.password)}" title="رونوشت">${ICON.copy}</button><br>` +
      "همین حالا جایی یادداشتش کنید — بعد از بستنِ این پیام دیگر هیچ‌جا نیست.");
  loadPlanners();
}

/* ---------- رمزِ فقط‌خواندنی ----------
   برای وقتی که باید جدولی را دستِ کسی داد بی‌آنکه بتواند عوضش کند.
   دو حالت دارد: اگر رمزی هست، می‌شود برش داشت؛ وگرنه گذاشته می‌شود. */
/* تنها کاری که مدیر با تأیید دو مرحله‌ای می‌کند: خاموش‌کردن.
   روشن‌کردنش دستِ خودِ صاحبِ کارتابل است، چون آن‌جا یک پیامِ آزمایشی
   می‌رود و تا نرسد روشن نمی‌شود. این‌جا فقط راهِ برگشت است: کسی که
   بله‌اش از کار افتاده پشتِ در می‌ماند. */
async function twoStepOff(slug){
  const p = find(slug);
  if(!p) return;
  if(!confirm("تأیید دو مرحله‌ای «" + p.name + "» خاموش شود؟\n\n" +
    "بعدش فقط با رمز وارد می‌شود. خودش می‌تواند دوباره روشنش کند.")) return;
  const r = await api("/planners/" + encodeURIComponent(slug) + "/tfa", { method:"DELETE" });
  if(!r.ok){ toast(r.data.error || "نشد.", false); return; }
  toast("خاموش شد.");
  await load();
}

async function readOnlyPassword(slug){
  const p = find(slug);
  if(!p) return;
  if(p.hasReadOnly){
    if(!confirm("رمزِ خواندنِ «" + p.name + "» برداشته شود؟\n\n" +
      "هر کسی که با آن وارد مانده بیرون می‌افتد. رمزِ اصلی و خودِ " +
      "دیتا دست نمی‌خورند.")) return;
    const r = await api("/planners/" + slug + "/ropassword", { method:"DELETE" });
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    say("رمزِ خواندنِ «" + esc(p.name) + "» برداشته شد.");
    loadPlanners();
    return;
  }
  const typed = prompt(
    "رمزِ فقط‌خواندنی برای «" + p.name + "».\n" +
    "خالی بگذارید تا خودش یک رمزِ قوی بسازد.\n\n" +
    "با این رمز همه‌چیزِ کارتابل دیده می‌شود ولی هیچ‌چیز عوض نمی‌شود — " +
    "نه ردیفی اضافه می‌شود، نه حذف، نه ذخیره. «دیتای شخصی» هم مثل " +
    "همیشه رمزِ خودش را می‌خواهد.");
  if(typed === null) return;
  const r = await api("/planners/" + slug + "/ropassword",
    { method:"POST", body: JSON.stringify({ password: typed.trim() }) });
  if(!r.ok){ say(r.data.error || "نشد.", true); return; }
  say("رمزِ خواندنِ «" + esc(p.name) + "»:<br><code>" + esc(r.data.password) + "</code>" +
      ` <button class="copy" data-copy="${esc(r.data.password)}" title="رونوشت">${ICON.copy}</button><br>` +
      "با همان نامِ کاربریِ این کارتابل وارد می‌شود. " +
      "همین حالا یادداشتش کنید — بعد از بستنِ این پیام دیگر هیچ‌جا نیست.");
  loadPlanners();
}

/* ---------- ارسال مشخصات ----------
   نام کاربری و رمز را تا حالا دستی جایی می‌نوشتیم و برای کاربر
   می‌فرستادیم. این پنجره همان متن را با رباتِ بله می‌فرستد.

   رمز درهم‌شده ذخیره می‌شود، پس سرور نمی‌تواند رمزِ فعلی را بخواند و
   خودش داخلِ متن بگذارد. دو راهِ صادق می‌ماند:
     • رمزی که خودتان گذاشته‌اید را بنویسید — سرور با درهمِ ذخیره‌شده
       می‌سنجدش و اگر یکی نبود پیام را نمی‌فرستد. پس هیچ‌وقت رمزی که
       کار نمی‌کند دستِ کاربر نمی‌رسد.
     • «رمزِ تازه بگذار» را بزنید — همان لحظه رمز گذاشته می‌شود و
       بعد پیام می‌رود. بهایش این است که هر دستگاهی که وارد مانده
       بیرون می‌افتد. */
const credsText = (user, pass) => [
  "سلام دوست عزیز 🌹", "",
  "برای استفاده از سایت پلنر از لینک زیر وارد شو:", "",
  "🔗 https://sltech.ir/", "",
  "👤 یوزر: " + user,
  "🔑 پسورد: " + pass, "",
  "📱💻 سایت هم با گوشی و هم با کامپیوتر قابل استفاده‌ست.", "",
  "موفق باشی 😊"
].join("\n");

function openSendCreds(slug){
  const p = find(slug);
  if(!p) return;
  const user = p.user || p.slug;
  const dest = p.bale || p.phone || "";

  openOverlay(`
    <h2>ارسال مشخصات — ${esc(p.name)}</h2>
    <p class="sub">نام کاربری و رمزِ ورود با <b>بله</b> برای خودِ همین شخص فرستاده
      می‌شود — همان متنی که پایین می‌بینید.</p>
    ${DATA.baleReady ? `` : `<div class="hint" style="color:var(--red)">
      توکنِ رباتِ بله گذاشته نشده، پس پیامی نمی‌رود. اول سربرگِ «سایت» را پر کنید.</div>`}
    <div class="row">
      <div class="fld"><label>نام کاربری</label>
        <input type="text" id="scUser" dir="ltr" value="${esc(user)}" disabled></div>
      <div class="fld"><label>رمز ورود</label>
        <input type="text" id="scPass" dir="ltr" autocomplete="off" spellcheck="false"
          placeholder="همان رمزی که خودتان گذاشته‌اید" data-ascii></div>
      <div class="fld"><label>مقصد بله — شمارهٔ موبایل یا شناسهٔ گفتگو</label>
        <input type="text" id="scDest" dir="ltr" autocomplete="off" spellcheck="false"
          value="${esc(dest)}" placeholder="۰۹۱۲۱۲۳۴۵۶۷" data-ascii></div>
    </div>
    <label class="feat" id="scResetBox" style="margin-top:4px;display:flex;">
      <input type="checkbox" id="scReset">
      <span><span class="ft">رمزِ تازه بگذار</span><br>
        <span class="fn">رمزِ بالا همان لحظه روی کارتابل نشانده می‌شود — خالی بگذارید
        تا خودش یکی قوی بسازد. هر دستگاهی که وارد مانده بیرون می‌افتد.</span></span>
    </label>
    <p class="hint">با شمارهٔ موبایل فقط وقتی می‌رود که آن شخص یک‌بار رباتِ بله را باز
      کرده و شماره‌اش را داده باشد؛ وگرنه بله راهی برای رساندنِ پیام ندارد و باید
      شناسهٔ گفتگویش را نوشت. مقصدی که کار کند یادِ همین کارتابل می‌ماند.</p>
    <div class="hint2" style="margin-top:14px;">پیش‌نمایشِ پیام:</div>
    <pre id="scPrev" style="margin-top:6px;white-space:pre-wrap;line-height:2;
      background:var(--paper-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;
      font-family:inherit;"></pre>
    <div class="ov-acts">
      <button class="btn btn-main" id="scSend" ${DATA.baleReady ? "" : "disabled"}>بفرست</button>
      <button class="btn" id="scClose">بستن</button>
    </div>
    <div class="gate-err" id="scErr"></div>`);

  const pw = document.getElementById("scPass");
  const rs = document.getElementById("scReset");
  const prev = document.getElementById("scPrev");
  /* پیش‌نمایش از همان تابعی می‌آید که سرور هم دارد، پس چیزی که
     ادمین می‌بیند همان چیزی است که می‌رود. */
  const draw = ()=> {
    prev.textContent = credsText(user,
      pw.value.trim() || (rs.checked ? "(رمزی که همین حالا ساخته می‌شود)" : "…"));
  };
  pw.oninput = draw;
  rs.onchange = ()=>{
    document.getElementById("scResetBox").classList.toggle("closed", !rs.checked);
    draw();
  };
  document.getElementById("scResetBox").classList.add("closed");
  draw();
  document.getElementById("scClose").onclick = closeOverlay;

  const btn = document.getElementById("scSend");
  btn.onclick = async ()=>{
    const err = document.getElementById("scErr");
    err.textContent = "";
    const d = document.getElementById("scDest").value.trim();
    /* شمارهٔ موبایل و شناسهٔ گفتگو هر دو عددند؛ ۱۱ رقمیِ ۰۹… شماره
       است و بقیه شناسه. تشخیصش همین‌جا داده می‌شود تا سرور لازم
       نباشد حدس بزند. */
    const digits = d.replace(/[۰-۹]/g, c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c))).replace(/\D/g,"");
    const asPhone = /^(0?9\d{9}|98\d{10}|00989\d{9})$/.test(digits);
    btn.disabled = true;
    const r = await api("/planners/" + slug + "/send-creds", { method:"POST",
      body: JSON.stringify({
        password: pw.value.trim(),
        reset: rs.checked,
        phone: asPhone ? d : "",
        chat: asPhone ? "" : d
      })});
    btn.disabled = false;
    if(!r.ok){
      err.innerHTML = esc(r.data.error || "نشد.") + (r.data.password
        ? "<br>رمزِ تازه گذاشته شد ولی پیام نرفت — همین حالا جایی یادداشتش کنید:<br>" +
          `<code>${esc(r.data.password)}</code>` +
          ` <button class="copy" data-copy="${esc(r.data.password)}" title="رونوشت">${ICON.copy}</button>`
        : "");
      err.querySelectorAll("[data-copy]").forEach(b=> b.onclick = ()=> copyText(b));
      if(r.data.password) loadPlanners();
      return;
    }
    closeOverlay();
    say("مشخصاتِ «" + esc(p.name) + "» با بله فرستاده شد." + (r.data.password
      ? "<br>رمزِ تازه: <code>" + esc(r.data.password) + "</code>" +
        ` <button class="copy" data-copy="${esc(r.data.password)}" title="رونوشت">${ICON.copy}</button>`
      : ""));
    loadPlanners();
  };
}

/* ---------- رمز دیتای شخصی ---------- */
/* ---------- کلیدِ گزارشِ Veeam ----------
   سرورِ ما به شبکهٔ داخلیِ شرکت دسترسی ندارد، پس نمی‌تواند خودش سراغِ
   Veeam برود. یک اسکریپتِ کوچک آن طرف می‌نشیند، از REST APIِ خودِ
   Veeam می‌پرسد و نتیجه را با این کلید می‌فرستد.

   کلید فقط همین یک کار را می‌کند: با آن نمی‌شود کارتابل را خواند یا
   چیزی در آن نوشت. درهم‌شده ذخیره می‌شود، پس فقط همان یک بار که
   ساخته می‌شود دیده می‌شود — مثل رمزِ ورود. */
async function openVeeamKey(slug){
  const p = find(slug);
  if(!p) return;
  const r = await api("/planners/" + slug + "/veeam-key");
  if(!r.ok){ say(r.data.error || "نشد.", true); return; }
  const set = !!r.data.set, last = r.data.last;

  const when = t=>{
    if(!t) return "—";
    try{ return new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(Number(t))); }
    catch(e){ return new Date(Number(t)).toLocaleString(); }
  };
  const state = !set
    ? `<div class="hint">هنوز کلیدی ساخته نشده، پس هیچ گزارشی پذیرفته نمی‌شود.</div>`
    : last
      ? `<div class="hint">آخرین گزارش: <b>${esc(when(last.at))}</b>` +
        (last.host ? ` — از <span dir="ltr">${esc(last.host)}</span>` : ``) +
        ` — ${fa(last.jobs)} جاب` +
        (last.error ? `<br><span style="color:var(--red)">آخرین بار به Veeam نرسید: ${esc(last.error)}</span>` : ``) +
        `</div>`
      : `<div class="hint">کلید هست ولی هنوز هیچ گزارشی نرسیده. یعنی اسکریپت
           یا نصب نشده یا به سرورِ ما نمی‌رسد.</div>`;

  openOverlay(`
    <h2>کلید گزارش Veeam — ${esc(p.name)}</h2>
    <p class="sub">این کلید را به اسکریپتی می‌دهید که روی شبکهٔ شرکت نصب می‌شود.
      با آن فقط می‌شود گزارشِ Veeam را <b>فرستاد</b> — نه کارتابل را خواند، نه
      چیزی در آن نوشت.</p>
    <p class="sub">کلید درهم‌شده ذخیره می‌شود، پس فقط همین یک‌بار که ساخته شود
      دیده می‌شود. گم شد؟ یکی تازه بسازید — همان لحظه قبلی از کار می‌افتد و
      باید اسکریپت را هم به‌روز کنید.</p>
    ${state}
    <div class="ov-acts">
      <button class="btn btn-main" id="veeNew">${set ? "کلید تازه بساز" : "کلید بساز"}</button>
      ${set ? `<button class="btn btn-off" id="veeDel">کلید را بردار</button>` : ``}
      <button class="btn" id="veeClose">بستن</button>
    </div>
    <div class="gate-err" id="veeErr"></div>
    <div id="veeOut"></div>`);

  document.getElementById("veeClose").onclick = closeOverlay;
  document.getElementById("veeNew").onclick = async ()=>{
    if(set && !confirm("کلیدِ تازه یعنی کلیدِ فعلی همان لحظه از کار می‌افتد و تا " +
                       "به‌روز کردنِ اسکریپت، هیچ گزارشی نمی‌رسد. ادامه؟")) return;
    const g = await api("/planners/" + slug + "/veeam-key", { method:"POST", body:"{}" });
    if(!g.ok){ document.getElementById("veeErr").textContent = g.data.error || "نشد."; return; }
    const url = location.origin + "/api/" + (p.api || p.slug) + "/veeam/push";
    document.getElementById("veeOut").innerHTML =
      `<div class="hint2" style="margin-top:14px;">کلید — همین حالا جایی یادداشتش کنید:</div>` +
      `<div class="kk" dir="ltr" style="margin-top:6px;word-break:break-all;">${esc(g.data.key)}` +
      ` <button class="copy" data-copy="${esc(g.data.key)}" title="رونوشت">${ICON.copy}</button></div>` +
      `<div class="hint2" style="margin-top:12px;">آدرسِ فرستادن:</div>` +
      `<div class="kk" dir="ltr" style="margin-top:6px;word-break:break-all;">${esc(url)}` +
      ` <button class="copy" data-copy="${esc(url)}" title="رونوشت">${ICON.copy}</button></div>` +
      `<p class="sub" style="margin-top:12px;">اسکریپتِ ویندوزی
         (<span dir="ltr">server/veeam-push.ps1</span>) و راهنمای قدم‌به‌قدمش
         (<span dir="ltr">server/veeam-push.README.md</span>) در همین پروژه‌اند.</p>`;
    document.querySelectorAll("#veeOut [data-copy]").forEach(b=> b.onclick = ()=> copyText(b));
  };
  const del = document.getElementById("veeDel");
  if(del) del.onclick = async ()=>{
    if(!confirm("کلید برداشته شود؟ از همان لحظه هیچ گزارشی پذیرفته نمی‌شود. " +
                "گزارشی که تا حالا رسیده دست نمی‌خورد.")) return;
    const d = await api("/planners/" + slug + "/veeam-key", { method:"DELETE" });
    if(!d.ok){ document.getElementById("veeErr").textContent = d.data.error || "نشد."; return; }
    closeOverlay(); say("کلید برداشته شد.");
  };
}

function openVaultReset(slug){
  const p = find(slug);
  if(!p) return;
  if(!DATA.escrowReady){
    say("اول باید از بخش «کلیدها» کلیدِ اضطراری را بسازید. بدونش رمزِ دیتای شخصی " +
        "هیچ راهِ بازگشتی ندارد — و این عمدی است.", true);
    return;
  }
  if(!p.hasEscrow){
    say("«" + esc(p.name) + "» هنوز رمزِ دیتای شخصی‌اش را به کلیدِ ادمین نسپرده، پس " +
        "چیزی برای باز کردن نیست.<br>این کار خودکار است ولی فقط یک‌بار لازم دارد: " +
        "خودش از کارتابلش برود به «دیتای شخصی» و رمزش را یک‌بار عوض کند (یا اگر " +
        "هنوز نگذاشته، بگذارد) — از همان لحظه بستهٔ رمزش نزد شما می‌نشیند.", true);
    return;
  }
  openOverlay(`
    <h2>رمز دیتای شخصی — ${esc(p.name)}</h2>
    <p class="sub">رمزِ ادمینِ خودتان را بزنید تا بستهٔ رمزِ او باز شود. همه‌چیز
      داخل همین مرورگر انجام می‌شود؛ نه رمزِ شما به سرور می‌رود نه رمزِ او.
      <b>محتوای صندوق دست نمی‌خورد</b> — فقط با رمزِ تازه دوباره قفل می‌شود.</p>
    <div class="row">
      <div class="fld"><label>رمز ادمین</label>
        <input type="password" id="vAdmin" autocomplete="current-password" data-lpignore="true" data-1p-ignore data-form-type="other"></div>
    </div>
    <div class="row" style="margin-top:10px;">
      <div class="fld"><label>رمز تازهٔ کاربر (خالی = فقط رمز فعلی را نشانم بده)</label>
        <input type="text" id="vNew" dir="ltr" data-ascii></div>
    </div>
    <div class="ov-acts">
      <button class="btn btn-main" id="vGo">ادامه</button>
      <button class="btn" id="vCancel">بستن</button>
    </div>
    <div class="gate-err" id="vErr"></div>
    <div id="vOut"></div>`);

  document.getElementById("vCancel").onclick = closeOverlay;
  document.getElementById("vGo").onclick = ()=> runVaultReset(slug);
}

/* ---------- کلیدِ اضطراری: باز کردن، پیچیدن، انتقال ----------

   کلیدهایی که پیش از یکی‌شدنِ رمزها ساخته شده‌اند با «عبارتِ عبورِ
   ادمین»ِ جداگانهٔ قدیمی پیچیده‌اند، نه با رمزِ ورود. برای همین هر
   جا کلید باز می‌شود، اگر رمزِ ادمین نگرفت همان یک‌بار عبارتِ قبلی
   پرسیده و کلید از همان‌جا به رمزِ ادمین منتقل می‌شود — بعدش دیگر
   سؤالی نیست. جفت‌کلید عوض نمی‌شود، پس بسته‌های رمزِ کاربرها همه
   سرِ جایشان می‌مانند. */
async function wrapPkcs8(pkcs8, pass){
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(pass, salt, ["encrypt"]);
  const cipher = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, key, pkcs8);
  return { salt: b64(salt), iv: b64(iv), cipher: b64(cipher) };
}

async function escrowPkcs8(adminPass, legacyPass){
  const k = await api("/escrow-key");
  if(!k.ok || !k.data.priv) throw new Error("کلیدِ اضطراری روی سرور نیست.");
  const { salt, iv, cipher } = k.data.priv;
  const open = async (pw)=>{
    const key = await keyFrom(pw, unb64(salt), ["decrypt"]);
    return crypto.subtle.decrypt({ name:"AES-GCM", iv: unb64(iv) }, key, unb64(cipher));
  };
  try{ return { pkcs8: await open(adminPass), legacy: false }; }
  catch(e){ /* پایین‌تر با عبارتِ قبلی امتحان می‌شود */ }

  const old = legacyPass || prompt(
    "این کلید با رمزِ ادمین باز نشد — یعنی پیش از یکی‌شدنِ رمزها، با " +
    "«عبارت عبورِ ادمین»ِ جداگانه ساخته شده.\n\n" +
    "همان عبارت را همین یک‌بار بزنید تا کلید به رمزِ ادمین منتقل شود.");
  if(!old) throw new Error(
    "کلید با رمزِ ادمین باز نمی‌شود. اگر عبارتِ قبلی را دارید، یک‌بار بزنید تا منتقل شود؛ " +
    "وگرنه باید کلیدِ تازه بسازید — که بسته‌های رمزِ فعلی را باز نمی‌کند.");
  try{ return { pkcs8: await open(old), legacy: true }; }
  catch(e){ throw new Error("با آن عبارت هم باز نشد. مطمئنید همان عبارتی است که کلید با آن ساخته شد؟"); }
}

/* کلید را برای استفاده باز می‌کند؛ اگر لازم شد، در همان مسیر منتقلش هم می‌کند. */
async function unwrapEscrowKey(adminPass, legacyPass){
  const { pkcs8, legacy } = await escrowPkcs8(adminPass, legacyPass);
  if(legacy){
    const r = await api("/escrow-rewrap", { method:"POST", body: JSON.stringify({
      password: adminPass, priv: await wrapPkcs8(pkcs8, adminPass) })});
    if(!r.ok) throw new Error("انتقالِ کلید به رمزِ ادمین نشد: " + (r.data.error || ""));
    DATA.escrowLegacy = false;
    say("کلیدِ اضطراری به رمزِ ادمین منتقل شد — از این به بعد همان رمزِ ورود کافی است.");
  }
  return crypto.subtle.importKey("pkcs8", pkcs8,
    { name:"RSA-OAEP", hash:"SHA-256" }, false, ["decrypt"]);
}

/* کلید را با رمزِ فعلی باز می‌کنیم و با رمزِ تازه دوباره می‌پیچیم؛
   هر دو کار داخل همین مرورگر. اگر کلید با عبارتِ جداگانهٔ قدیمی ساخته
   شده باشد، همان‌جا می‌پرسیمش تا کاربر گیر نکند. */
async function rewrapEscrowKey(curPass, newPass){
  const { pkcs8 } = await escrowPkcs8(curPass);
  return wrapPkcs8(pkcs8, newPass);
}

async function runVaultReset(slug){
  const p = find(slug);
  const err = document.getElementById("vErr");
  const out = document.getElementById("vOut");
  const go = document.getElementById("vGo");
  err.textContent = ""; out.innerHTML = "";
  const adminPass = document.getElementById("vAdmin").value;
  const newPass = document.getElementById("vNew").value.trim();
  if(!adminPass){ err.textContent = "رمز ادمین را بزنید."; return; }
  if(newPass && newPass.length < 4){ err.textContent = "رمزِ تازه دست‌کم ۴ حرف."; return; }
  go.disabled = true; go.textContent = "…";
  try{
    const priv = await unwrapEscrowKey(adminPass);

    const e = await api("/planners/" + slug + "/escrow");
    if(!e.ok) throw new Error(e.data.error || "بستهٔ رمزِ این کاربر نیامد.");
    const oldPassBuf = await crypto.subtle.decrypt({ name:"RSA-OAEP" }, priv, unb64(e.data.escrow.cipher));
    const oldPass = new TextDecoder().decode(oldPassBuf);

    if(!newPass){
      out.innerHTML = `<div class="msg msg-ok">رمزِ فعلیِ دیتای شخصیِ «${esc(p.name)}»:
        <br><code>${esc(oldPass)}</code><br>
        چیزی عوض نشد. اگر می‌خواهید رمزِ تازه بگذارید، آن را در کادرِ بالا بنویسید.</div>`;
      go.disabled = false; go.textContent = "ادامه";
      return;
    }

    /* صندوق را با رمزِ فعلی باز و با رمزِ تازه دوباره می‌بندیم. محتوا
       همان است که بود — فقط قفلش عوض می‌شود. */
    const v = await api("/planners/" + slug + "/vault");
    if(!v.ok) throw new Error(v.data.error || "صندوقِ این کاربر نیامد.");
    const vault = v.data.vault;
    if(!vault || !vault.cipher) throw new Error("این کاربر هنوز دیتای شخصی نگذاشته.");
    const oldKey = await keyFrom(oldPass, unb64(vault.salt), ["decrypt"]);
    let plain;
    try{
      plain = await crypto.subtle.decrypt({ name:"AES-GCM", iv: unb64(vault.iv) }, oldKey, unb64(vault.cipher));
    }catch(ex){ throw new Error("بستهٔ رمز با صندوق نمی‌خواند. شاید کاربر بعداً رمزش را بی‌کلیدِ ادمین عوض کرده."); }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const newKey = await keyFrom(newPass, salt, ["encrypt"]);
    const cipher = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, newKey, plain);

    /* رمزِ تازه را هم دوباره با کلیدِ عمومی می‌پیچیم تا دفعهٔ بعد هم
       همین راه باز باشد. */
    const k = await api("/escrow-key");
    const pub = await crypto.subtle.importKey("jwk", k.data.pub,
      { name:"RSA-OAEP", hash:"SHA-256" }, false, ["encrypt"]);
    const wrapped = await crypto.subtle.encrypt({ name:"RSA-OAEP" }, pub,
      new TextEncoder().encode(newPass));

    const put = await api("/planners/" + slug + "/vault", { method:"PUT", body: JSON.stringify({
      vault: { salt: b64(salt), iv: b64(iv), cipher: b64(cipher) },
      recovery: null,
      escrow: { cipher: b64(wrapped), at: Date.now() }
    })});
    if(!put.ok) throw new Error(put.data.error || "ذخیره نشد.");

    out.innerHTML = `<div class="msg msg-ok">رمزِ دیتای شخصیِ «${esc(p.name)}» عوض شد و
      <b>محتوایش دست‌نخورده ماند</b>. رمزِ تازه:<br><code>${esc(newPass)}</code><br>
      کدِ بازیابیِ قبلی‌اش دیگر کار نمی‌کند؛ به او بگویید یک کدِ تازه بسازد.</div>`;
    go.textContent = "انجام شد";
    loadPlanners();
  }catch(ex){
    err.textContent = ex.message || String(ex);
    go.disabled = false; go.textContent = "ادامه";
  }
}

/* پرسیدنِ یک تاریخ، با همان تقویمی که همه‌جای پنل هست. prompt
   نمی‌توانست تقویم نشان بدهد و آدم باید تاریخ را با دست می‌نوشت. */
function askUntil({ title, note, value }){
  return new Promise(resolve=>{
    openOverlay(`
      <h3>${esc(title || "مهلت")}</h3>
      <p class="sub">${esc(note || "")}</p>
      <div class="fld"><label>تا تاریخِ</label>
        <input type="text" id="auDate" data-date autocomplete="off"
          value="${esc(value || "")}" placeholder="تاریخ را انتخاب کنید"></div>
      <div class="hint" id="auErr"></div>
      <div class="ov-acts">
        <button class="btn btn-main" id="auOk">تأیید</button>
        <button class="btn" id="auNo">بی‌مهلت</button>
        <button class="btn" id="auCancel">لغو</button>
      </div>`);
    if(window.datePickScan) window.datePickScan(document.getElementById("ovBox"));
    const done = v =>{ closeOverlay(); resolve(v); };
    document.getElementById("auOk").onclick = ()=>{
      const v = untilValue("auDate");
      if(v === null){ document.getElementById("auErr").textContent =
        "تاریخ را از تقویم انتخاب کنید."; return; }
      done(v);
    };
    document.getElementById("auNo").onclick = ()=> done(0);
    document.getElementById("auCancel").onclick = ()=> done(undefined);
  });
}

/* ---------- غیرفعال / فعال ---------- */
async function toggleState(slug){
  const p = find(slug);
  if(!p) return;
  const off = !p.closed;
  if(off && !confirm(
      "«" + p.name + "» غیرفعال شود؟\n\n" +
      "• آدرسش دیگر باز نمی‌شود و هر دستگاهی که وارد مانده بیرون می‌افتد.\n" +
      "• پشتیبان خودکار هم دیگر برایش نمی‌رود.\n" +
      "• هیچ داده‌ای پاک نمی‌شود؛ هر وقت خواستید با یک کلیک برمی‌گردد.")) return;
  /* اگر مهلتش گذشته، روشن‌کردنِ خالی بی‌فایده است — لحظهٔ بعد دوباره
     خودش بسته می‌شود. پس همان‌جا می‌پرسیم چند روز دیگر. */
  let until;
  if(!off && p.until && daysLeft(p.until) <= 0){
    until = await askUntil({
      title: "مهلتِ «" + p.name + "» تمام شده",
      note: "تا چه تاریخی باز بماند؟ خالی بگذارید تا بی‌مهلت شود.",
      value: untilText2(Date.now() + 30 * 86400000)
    });
    if(until === undefined) return;          /* لغو شد */
  }
  const r = await api("/planners/" + slug + "/state",
    { method:"POST", body: JSON.stringify({ disabled: off, until }) });
  if(!r.ok){ say(r.data.error || "نشد.", true); return; }
  say(off
    ? "«" + esc(p.name) + "» غیرفعال شد. داده‌هایش سرِ جایشان است و پشتیبان خودکار هم دیگر برایش نمی‌رود."
    : "«" + esc(p.name) + "» دوباره فعال شد. رمزِ ورودش همان است که بود.");
  loadPlanners();
}

/* ---------- حذف ---------- */
function openDelete(slug){
  const p = find(slug);
  if(!p) return;
  openOverlay(`
    <h2>حذف «${esc(p.name)}»</h2>
    <p class="sub">این کار برگشت ندارد: خودِ کارتابل، همهٔ داده‌هایش، تاریخچه‌اش و
      دیتای شخصی‌اش پاک می‌شوند. پشتیبان‌هایی که به ربات رفته‌اند سرِ جایشان می‌مانند.</p>
    <div class="row">
      <div class="fld"><label>برای تأیید، <code>${esc(slug)}</code> را تایپ کنید</label>
        <input type="text" id="dSlug" dir="ltr" autocomplete="off" autocorrect="off"
          autocapitalize="off" spellcheck="false" name="confirm-text"
          placeholder="${esc(slug)}" data-ascii></div>
    </div>
    <div class="ov-acts">
      <button class="btn btn-danger" id="dGo">حذف کن</button>
      <button class="btn" id="dCancel">بی‌خیال</button>
    </div>
    <div class="gate-err" id="dErr"></div>`);
  document.getElementById("dCancel").onclick = closeOverlay;
  document.getElementById("dGo").onclick = async ()=>{
    /* اگر مرورگر آدرسِ کامل را ریخته باشد، آخرین تکه‌اش همان چیزی است
       که خواسته‌ایم. یک‌بار همین باعث شد حذف اصلاً کار نکند. */
    const typed = document.getElementById("dSlug").value.trim().toLowerCase()
      .replace(/^https?:\/\//, "").replace(/[?#].*$/, "")
      .replace(/\/+$/, "").split("/").filter(Boolean).pop() || "";
    const r = await api("/planners/" + slug, { method:"DELETE",
      body: JSON.stringify({ confirm: typed }) });
    if(!r.ok){ document.getElementById("dErr").textContent = r.data.error || "نشد."; return; }
    closeOverlay();
    say("«" + esc(p.name) + "» حذف شد.");
    loadPlanners();
  };
}

/* ---------- کارتابل تازه ---------- */
function renderKindPicker(){
  const box = document.getElementById("nKinds");
  if(!box || !DATA.kinds.length) return;
  const cur = document.getElementById("nKind").value;
  box.innerHTML = DATA.kinds.map(k=>`
    <button type="button" class="kind${k.id===cur?' on':''}" data-kind="${esc(k.id)}">
      <div class="kt">${SP(k.icon||'folder')} ${esc(k.label)}</div>
      <div class="kn">${esc(k.note||"")}</div>
    </button>`).join("");
  box.querySelectorAll("[data-kind]").forEach(b=> b.onclick = ()=>{
    document.getElementById("nKind").value = b.dataset.kind;
    renderKindPicker();
    paintNew();
    renderNewViews();
  });
}

/* بخش‌هایی که این نوع کارتابل می‌تواند داشته باشد، با پیشنهادِ شغل
   از پیش تیک‌خورده. */
function renderNewViews(){
  const wrap = document.getElementById("nViewsWrap");
  const box  = document.getElementById("nViews");
  if(!wrap || !box) return;
  const kind = document.getElementById("nKind").value;
  const all  = ((DATA.views||{})[kind]) || [];
  if(!all.length){ wrap.hidden = true; box.innerHTML = ""; return; }
  const job  = (DATA.jobs||[]).find(j=> j.id === document.getElementById("nJob").value);
  /* برای «عمومی» پیشنهادِ شغل ملاک است؛ برای IT و مالی همه‌چیز باز. */
  const on = kind === "gen" ? new Set((job && job.views) || []) : new Set(all.map(v=>v.id));
  wrap.hidden = false;
  box.innerHTML = all.map(v=>`
    <label class="feat${on.has(v.id) ? '' : ' closed'}">
      <input type="checkbox" data-nview="${esc(v.id)}" ${on.has(v.id) ? "checked" : ""}>
      <span><span class="ft">${esc(v.label)}</span></span>
    </label>`).join("");
  box.querySelectorAll("input").forEach(i=>{
    i.onchange = ()=> i.closest(".feat").classList.toggle("closed", !i.checked);
  });
}

function paintNew(){
  const slug = document.getElementById("nSlug");
  const prev = document.getElementById("nPreview");
  if(!prev) return;
  const v = slug.value.trim().toLowerCase();
  prev.innerHTML = v
    ? "آدرسش می‌شود: <b>" + esc(HOST) + "/" + esc(v) + "</b>"
    : "آدرس فقط حروف انگلیسی کوچک، عدد و خط تیره.";
}

function setupNew(){
  const name = document.getElementById("nName");
  const slug = document.getElementById("nSlug");
  const kind = document.getElementById("nKind");
  slug.addEventListener("input", paintNew);
  document.getElementById("nJob").addEventListener("change", renderNewViews);
  const paint = paintNew;
  setTimeout(()=>{ paintNew(); renderNewViews(); }, 0);

  document.getElementById("nCreate").onclick = async ()=>{
    const btn = document.getElementById("nCreate");
    const nUntilVal = untilValue("nUntil");
    if(nUntilVal === null){ say("تاریخِ مهلت را از تقویم انتخاب کنید.", true); return; }
    btn.disabled = true;
    const r = await api("/planners", { method:"POST", body: JSON.stringify({
      name: name.value.trim(),
      slug: slug.value.trim().toLowerCase(),
      user: document.getElementById("nUser").value.trim().toLowerCase(),
      kind: kind.value,
      job: document.getElementById("nJob").value,
      views: Array.from(document.querySelectorAll("#nViews input"))
        .filter(i=> i.checked).map(i=> i.dataset.nview),
      password: document.getElementById("nPass").value.trim(),
      until: nUntilVal
    })});
    btn.disabled = false;
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    name.value = ""; slug.value = ""; document.getElementById("nPass").value = "";
    document.getElementById("nUser").value = "";
    document.getElementById("nUntil").value = "";
    paint();
    say("کارتابل ساخته شد: <b>" + esc(HOST) + esc(r.data.url) + "</b><br>" +
        "از صفحهٔ ورود (<b>" + esc(HOST) + "/login</b>) با این نام کاربری وارد می‌شود:<br>" +
        "<code>" + esc(r.data.user) + "</code>" +
        ` <button class="copy" data-copy="${esc(r.data.user)}" title="رونوشت">${ICON.copy}</button><br>` +
        "رمزِ ورودش:<br><code>" + esc(r.data.password) + "</code>" +
        ` <button class="copy" data-copy="${esc(r.data.password)}" title="رونوشت">${ICON.copy}</button><br>` +
        "همین حالا جایی یادداشتش کنید — بعد از بستنِ این پیام دیگر هیچ‌جا نیست.");
    /* اگر این کارتابل از روی یک سفارش ساخته شده، همان‌جا بسته می‌شود —
       وگرنه فهرستِ سفارش‌ها پر می‌ماند از کارهای انجام‌شده. */
    if(PENDING_ORDER){
      await api("/orders/" + PENDING_ORDER.id, { method:"PUT",
        body: JSON.stringify({ status:"done", slug: r.data.slug }) });
      PENDING_ORDER = null;
    }
    loadPlanners();
    document.querySelector('.tabs button[data-tab="list"]').click();
  };
}

/* ---------- سفارش‌ها ---------- */
const ORD_STATUS = {
  new:      { label:"تازه",        cls:"pill-builtin" },
  paid:     { label:"پرداخت شد",   cls:"pill-fin" },
  done:     { label:"کارتابل ساخته شد", cls:"pill-it" },
  canceled: { label:"لغو",         cls:"pill-off" }
};
const KIND_FA = { gen:"عمومی", it:"مدیر IT", fin:"مالی" };

async function loadOrders(){
  const box = document.getElementById("ordBody");
  loading(box);
  const r = await api("/orders");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  const items = r.data.items || [];
  if(!items.length){ box.textContent = "هنوز سفارشی ثبت نشده."; return; }

  box.innerHTML = items.map(o=>{
    const st = ORD_STATUS[o.status] || ORD_STATUS.new;
    const job = (DATA.jobs || []).find(j=> j.id === o.job);
    return `<div class="ordrow">
      <div class="ohead">
        <span class="ono" dir="ltr">${esc(o.id)}</span>
        <span class="pill ${st.cls}">${esc(st.label)}</span>
        <span class="hint2">${esc(faDateTime(o.created))}</span>
      </div>
      <div class="meta">
        <div class="m"><span>خریدار</span><span>${esc(o.name || "—")}</span></div>
        <div class="m"><span>تماس</span><span dir="ltr">${esc(o.contact || "—")}</span></div>
        <div class="m"><span>پلن</span><span>${esc(o.plan)}${o.seats > 1 ? " × " + fa(o.seats) : ""}</span></div>
        <div class="m"><span>مبلغ</span><span>${fa(Number(o.price).toLocaleString("en-US"))} تومان</span></div>
        <div class="m"><span>نوع و شغل</span><span>${esc(KIND_FA[o.kind] || o.kind)}${job ? " — " + esc(job.label) : ""}</span></div>
        <div class="m"><span>مدت</span><span>${o.days ? fa(o.days) + " روز" : "بی‌مهلت"}</span></div>
        ${o.slug ? `<div class="m"><span>کارتابل</span><span dir="ltr">${esc(o.slug)}</span></div>` : ``}
      </div>
      ${o.note ? `<div class="hint">توضیح خریدار: ${esc(o.note)}</div>` : ``}
      <div class="acts">
        <button class="btn" data-oinv="${esc(o.id)}"><svg class="st-ic ic-receipt" aria-hidden="true"><use href="#i-receipt"></use></svg> فاکتور</button>
        ${o.status === "new" ? `<button class="btn" data-ost="${esc(o.id)}|paid">پرداخت شد</button>` : ``}
        ${o.status !== "done" && o.status !== "canceled"
          ? `<button class="btn btn-main" data-omake="${esc(o.id)}">ساختن کارتابل</button>` : ``}
        ${o.status !== "canceled" && o.status !== "done"
          ? `<button class="btn btn-off" data-ost="${esc(o.id)}|canceled">لغو</button>` : ``}
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll("[data-oinv]").forEach(b=>{
    b.onclick = ()=>{
      const o = items.find(x=> x.id === b.dataset.oinv);
      if(o) openInvoice(o);
    };
  });

  box.querySelectorAll("[data-ost]").forEach(b=>{
    b.onclick = async ()=>{
      const [id, status] = b.dataset.ost.split("|");
      if(status === "canceled" && !confirm("این سفارش لغو شود؟")) return;
      b.disabled = true;
      const r = await api("/orders/" + id, { method:"PUT", body: JSON.stringify({ status }) });
      if(!r.ok){ b.disabled = false; say(r.data.error || "نشد.", true); return; }
      say("وضعیت عوض شد.");
      loadOrders();
    };
  });

  /* «ساختن کارتابل» فرمِ سربرگِ تازه را پر می‌کند و می‌بردتان همان‌جا —
     بعد از ساختن، خودش سفارش را «تمام‌شده» علامت می‌زند. */
  box.querySelectorAll("[data-omake]").forEach(b=>{
    b.onclick = ()=>{
      const o = items.find(x=> x.id === b.dataset.omake);
      if(!o) return;
      PENDING_ORDER = o;
      document.querySelector('.tabs button[data-tab="new"]').click();
      document.getElementById("nName").value = o.name || "";
      document.getElementById("nKind").value = o.kind || "gen";
      const k = document.querySelector('.kind[data-kind="' + (o.kind || "gen") + '"]');
      if(k) k.click();
      const jb = document.getElementById("nJob");
      if(jb && o.job) { jb.value = o.job; jb.dispatchEvent(new Event("change")); }
      /* فاکتور «مدت» را به روز می‌گوید؛ فرم تاریخ می‌خواهد، پس
         همین‌جا به تاریخِ پایان تبدیلش می‌کنیم. */
      const dd = document.getElementById("nUntil");
      if(dd) dd.value = Number(o.days)
        ? untilText2(Date.now() + Number(o.days) * 86400000) : "";
      say("فرم از روی فاکتور <b dir=\"ltr\">" + esc(o.id) + "</b> پر شد. آدرس و نام کاربری را بنویسید و بسازید.");
    };
  });
}

/* ---------- بخش‌های مشترک ----------
   ادمین می‌سازدشان و تعیین می‌کند کدام کارتابل‌ها عضو باشند. دادهٔ
   داخلشان این‌جا دیده نمی‌شود — فقط شمارِ ردیف‌ها، تا معلوم باشد کدام
   بخش خالی مانده. */
/* ---------- سازمان ----------
   درخت در حافظه ساخته می‌شود، نه با پرسشِ بازگشتی: فهرست چند ده تاست
   و یک بار خواندن از ده بار پرسیدن ارزان‌تر و ساده‌تر است. */
let ORGS = [];

async function loadOrgs(){
  const box = document.getElementById("orgTree");
  loading(box);
  const r = await api("/orgs");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  ORGS = r.data.items || [];
  if(!ORGS.length){
    box.innerHTML = '<div class="hint">هنوز گروهی ساخته نشده. ' +
      'با دکمهٔ پایین شرکت را بسازید، بعد بخش‌هایش را زیرش.</div>';
    return;
  }
  const kids = {};
  ORGS.forEach(o=> (kids[o.parent || ""] = kids[o.parent || ""] || []).push(o));
  const draw = (pid, depth)=> (kids[pid] || []).map(o=>{
    const mem = o.members.length
      ? o.members.map(m=> '<span class="p">' + esc(nameOf(m)) + '</span>').join("")
      : '<span class="p none">هنوز کسی داخلش نیست</span>';
    return '<div class="orgrow" style="margin-inline-start:' + (depth * 22) + 'px">' +
      '<div class="h">' + (depth ? '<span class="branch">└</span>' : '<span class="ic"><svg class="st-ic ic-building" aria-hidden="true"><use href="#i-building"></use></svg></span>') +
        '<b>' + esc(o.name) + '</b>' +
        '<span class="hint2">' + fa(o.members.length) + ' نفر</span>' +
        (o.boxes ? '<span class="hint2">' + fa(o.boxes) + ' بخش مشترک</span>' : '') +
      '</div>' +
      '<div class="mem">' + mem + '</div>' +
      '<div class="mem">' + ((o.mgrs && o.mgrs.length)
        ? '<span class="hint2">مدیر:</span>' + o.mgrs.map(m=> '<span class="p">' + esc(nameOf(m)) + '</span>').join("")
        : '<span class="p none">مدیری ندارد</span>') + '</div>' +
      '<div class="acts">' +
        '<button class="btn" data-ogedit="' + esc(o.id) + '">ویرایش</button>' +
        '<button class="btn" data-ogkid="' + esc(o.id) + '">＋ زیرمجموعه</button>' +
        '<button class="btn btn-off" data-ogdel="' + esc(o.id) + '">حذف</button>' +
      '</div></div>' + draw(o.id, depth + 1);
  }).join("");
  box.innerHTML = draw("", 0);

  box.querySelectorAll("[data-ogedit]").forEach(b=>{
    b.onclick = ()=> orgForm(ORGS.find(o=> o.id === b.dataset.ogedit));
  });
  box.querySelectorAll("[data-ogkid]").forEach(b=>{
    b.onclick = ()=> orgForm(null, b.dataset.ogkid);
  });
  box.querySelectorAll("[data-ogdel]").forEach(b=>{
    b.onclick = async ()=>{
      const o = ORGS.find(x=> x.id === b.dataset.ogdel);
      if(!confirm("«" + o.name + "» پاک شود؟ خودِ کارتابل‌ها دست نمی‌خورند؛ فقط این گروه.")) return;
      b.disabled = true;
      const r = await api("/orgs/" + o.id, { method:"DELETE" });
      if(!r.ok){ b.disabled = false; say(r.data.error || "نشد.", true); return; }
      say("برداشته شد."); loadOrgs();
    };
  });
}

/* فرمِ گروه. «بالادست» فهرستِ بقیهٔ گروه‌هاست منهای خودش و زیرمجموعه‌هایش
   — وگرنه می‌شد گروهی را زیرِ بچهٔ خودش برد و درخت به خودش برمی‌گشت. */
function orgForm(cur, parentId){
  const o = cur || { id:"", name:"", parent: parentId || "", members:[], mgrs:[] };
  const isNew = !cur;
  const under = (id)=>{
    const out = [id];
    for(let i=0;i<out.length;i++)
      ORGS.filter(x=> x.parent === out[i]).forEach(x=> out.push(x.id));
    return out;
  };
  const banned = isNew ? [] : under(o.id);
  const planners = (DATA.items || []);
  openOverlay(`
    <h2>${isNew ? "گروه تازه" : "ویرایش «" + esc(o.name) + "»"}</h2>
    <p class="sub">یک شرکت یا بخش. آدم‌هایی که این‌جا می‌گذارید، هر بخشِ مشترکی که
       به این گروه وصل باشد را می‌بینند.</p>
    <div class="fld"><label>نام</label>
      <input type="text" id="ogName" maxlength="60" value="${esc(o.name)}"
             placeholder="مثلاً: احیا  یا  مالی"></div>
    <div class="fld"><label>زیرمجموعهٔ کدام گروه؟</label>
      <select id="ogParent">
        <option value="">— هیچ‌کدام (خودش یک شرکت است) —</option>
        ${ORGS.filter(x=> banned.indexOf(x.id) < 0).map(x=>
          '<option value="' + esc(x.id) + '"' + (x.id === o.parent ? " selected" : "") +
          ">" + esc(x.path) + "</option>").join("")}
      </select></div>
    <div class="fld"><label>چه کسانی داخلش باشند</label>
      <div class="shpick" id="ogMem">
        ${pickList(planners.map(pp=> pp.slug), sg=> o.members.indexOf(sg) >= 0)}
      </div></div>
    <div class="fld"><label>مدیرِ گروه</label>
      <div class="shpick" id="ogMgr"></div>
      <div class="hint">فقط از میانِ همان‌هایی که بالا تیک خورده‌اند.
        مدیرِ گروه، مدیرِ همهٔ بخش‌های مشترکِ این گروه هم هست: مسئول و
        مهلت را او تعیین می‌کند و قفلِ ردیف‌های بقیه برایش باز است.</div></div>
    <div class="ov-acts">
      <button class="btn btn-main" id="ogSave">ذخیره</button>
      <button class="btn" onclick="closeOverlay()">انصراف</button>
    </div>`);

  /* فهرستِ مدیر از روی همان تیک‌های عضویت ساخته می‌شود و با هر
     تغییرشان از نو — همان کاری که فرمِ بخشِ مشترک می‌کند. */
  const ogMgrSet = new Set(o.mgrs || []);
  const drawOgMgr = ()=>{
    const box = document.getElementById("ogMgr");
    const picked = Array.from(document.querySelectorAll("#ogMem input:checked")).map(i=> i.value);
    box.innerHTML = picked.length
      ? pickList(picked, sg=> ogMgrSet.has(sg))
      : '<div class="hint">اول عضو انتخاب کنید.</div>';
    box.querySelectorAll("input").forEach(i=>{
      i.onchange = ()=> i.checked ? ogMgrSet.add(i.value) : ogMgrSet.delete(i.value);
    });
  };
  document.querySelectorAll("#ogMem input").forEach(i=> i.addEventListener("change", ()=>{
    if(!i.checked) ogMgrSet.delete(i.value);
    drawOgMgr();
  }));
  drawOgMgr();

  document.getElementById("ogSave").onclick = async ()=>{
    const body = {
      id: o.id,
      name: document.getElementById("ogName").value.trim(),
      parent: document.getElementById("ogParent").value,
      members: Array.from(document.querySelectorAll("#ogMem input:checked")).map(i=> i.value),
      mgrs: Array.from(document.querySelectorAll("#ogMgr input:checked")).map(i=> i.value)
    };
    const btn = document.getElementById("ogSave");
    btn.disabled = true;
    const r = await api("/orgs", { method:"POST", body: JSON.stringify(body) });
    if(!r.ok){ btn.disabled = false; say(r.data.error || "نشد.", true); return; }
    closeOverlay();
    say(r.data.created ? "ساخته شد." : "ذخیره شد.");
    loadOrgs();
  };
}

let SH_TYPES = [], SH_RULES = [], PRESETS = [];

/* ---------- اشتراکِ بخشِ یک کارتابل با یک گروه ----------
   سه بازشو و یک دکمه. بازشویِ «بخش» به بازشویِ «کارتابل» بند است،
   چون قالبِ مالی بخش‌های دیگری دارد تا قالبِ فنی — فهرستِ ثابت یعنی
   ادمین می‌توانست «حساب‌های بانکی» را برای کارتابلِ فنی انتخاب کند و
   سرور رد کند، بی‌آنکه معلوم شود چرا. */
let VS_OWNERS = [], VS_ORGS = [];

async function loadVShares(){
  const box = document.getElementById("vsList");
  if(!box) return;
  loading(box);
  const r = await api("/view-shares");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  VS_OWNERS = r.data.owners || [];
  VS_ORGS   = r.data.orgs || [];
  fillVsForm();

  const items = r.data.items || [];
  if(!items.length){
    box.innerHTML = '<div class="hint">هنوز بخشی به اشتراک گذاشته نشده.</div>';
    return;
  }
  box.innerHTML = items.map(it=>
    '<div class="vsrow">' +
      '<span class="ttl"><span class="ic">' + esc(it.icon) + '</span><b>' + esc(it.label) + '</b></span>' +
      '<span class="flow">' +
        '<span class="p">' + esc(it.ownerName) + '</span>' +
        '<span class="ar">◀</span>' +
        '<span class="p">' + esc(it.orgPath || "—") + '</span>' +
      '</span>' +
      '<span class="w' + (it.w ? ' on' : '') + '">' +
        (it.w ? 'دیدن و تغییر' : 'فقط دیدن') + '</span>' +
      (it.orphan ? '<span class="gone">کارتابل یا گروهش دیگر نیست</span>' : '') +
      '<span class="sp"></span>' +
      '<span class="acts">' +
        '<button class="btn" data-vsw="' + esc(it.id) + '" data-w="' + (it.w ? '0' : '1') +
          '" data-o="' + esc(it.owner) + '" data-v="' + esc(it.view) + '" data-g="' + esc(it.org) + '">' +
          (it.w ? 'فقط دیدن' : 'اجازهٔ تغییر') + '</button>' +
        '<button class="btn btn-off" data-vsdel="' + esc(it.id) + '">حذف</button>' +
      '</span>' +
    '</div>').join("");

  /* عوض کردنِ دسترسی همان «ذخیرهٔ دوباره» است: کلیدِ یگانهٔ جدول
     (صاحب+بخش+گروه) همان ردیف را پیدا می‌کند، پس ردیفِ دومی ساخته
     نمی‌شود. */
  box.querySelectorAll("[data-vsw]").forEach(b=>{
    b.onclick = async ()=>{
      b.disabled = true;
      const r2 = await api("/view-shares", { method:"POST", body: JSON.stringify({
        owner: b.dataset.o, view: b.dataset.v, org: b.dataset.g, w: b.dataset.w === "1"
      })});
      if(!r2.ok){ b.disabled = false; say(r2.data.error || "نشد.", true); return; }
      say("دسترسی عوض شد."); loadVShares();
    };
  });
  box.querySelectorAll("[data-vsdel]").forEach(b=>{
    b.onclick = async ()=>{
      if(!confirm("این اشتراک برداشته شود؟ دادهٔ کارتابل دست نمی‌خورد؛ فقط دسترسیِ گروه.")) return;
      b.disabled = true;
      const r2 = await api("/view-shares/" + b.dataset.vsdel, { method:"DELETE" });
      if(!r2.ok){ b.disabled = false; say(r2.data.error || "نشد.", true); return; }
      say("برداشته شد."); loadVShares();
    };
  });
}

function fillVsForm(){
  const ow = document.getElementById("vsOwner");
  const vw = document.getElementById("vsView");
  const og = document.getElementById("vsOrg");
  if(!ow || !vw || !og) return;

  const keepOwner = ow.value;
  ow.innerHTML = VS_OWNERS.map(o=>
    '<option value="' + esc(o.slug) + '">' + esc(o.name) + '</option>').join("");
  if(keepOwner && VS_OWNERS.some(o=> o.slug === keepOwner)) ow.value = keepOwner;

  og.innerHTML = VS_ORGS.length
    ? VS_ORGS.map(o=> '<option value="' + esc(o.id) + '">' + esc(o.path) +
        ' (' + fa(o.members) + ' نفر)</option>').join("")
    : '<option value="">— هنوز گروهی نساخته‌اید —</option>';

  const views = ()=>{
    const o = VS_OWNERS.find(x=> x.slug === ow.value);
    const list = (o && o.views) || [];
    /* بخشی که برای این کارتابل بسته است هم در فهرست می‌مانَد — ادمین
       می‌تواند به اشتراکش بگذارد — ولی نشان‌دار، تا بداند صاحبش خودش
       آن بخش را روی صفحه‌اش نمی‌بیند. */
    vw.innerHTML = list.length
      ? list.map(v=> '<option value="' + esc(v.id) + '">' + esc(v.icon) + ' ' + esc(v.label) +
          (v.shut ? ' — (در کارتابلِ خودش بسته است)' : '') + '</option>').join("")
      : '<option value="">— بخشِ اشتراکی‌شدنی ندارد —</option>';
  };
  views();
  ow.onchange = views;
}

function setupVsAdd(){
  const btn = document.getElementById("vsAdd");
  if(!btn) return;
  btn.addEventListener("click", async ()=>{
    const note = document.getElementById("vsNote");
    const owner = (document.getElementById("vsOwner") || {}).value || "";
    const view  = (document.getElementById("vsView") || {}).value || "";
    const org   = (document.getElementById("vsOrg") || {}).value || "";
    const w     = ((document.getElementById("vsW") || {}).value || "0") === "1";
    if(note) note.textContent = "";
    if(!owner || !view || !org){
      if(note) note.textContent = "کارتابل، بخش و گروه را انتخاب کنید.";
      return;
    }
    btn.disabled = true;
    const r = await api("/view-shares", { method:"POST",
      body: JSON.stringify({ owner, view, org, w }) });
    btn.disabled = false;
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    say("به اشتراک گذاشته شد.");
    loadVShares();
  });
}

/* ---------- گفت‌وگوها ----------
   همان ساختارِ بخش‌های مشترک، بی‌ستون و بی‌قاعدهٔ دسترسی: در یک
   گفت‌وگو همه می‌نویسند و همه می‌خوانند. تنها چیزی که این‌جا تعیین
   می‌شود، این است که چه کسانی داخلش‌اند. */
async function loadChat(){
  const box = document.getElementById("chList");
  if(!box) return;
  loading(box);
  const r = await api("/chat-rooms");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  const items = r.data.items || [];
  if(!items.length){
    box.innerHTML = '<div class="hint">هنوز گفت‌وگویی ساخته نشده. ' +
      'با دکمهٔ پایین اولی را بسازید.</div>';
    return;
  }
  box.innerHTML = items.map(c=>{
    const mem = c.members.length
      ? c.members.map(m=> '<span class="p">' + esc(m) + '</span>').join("")
      : '<span class="p none">هیچ کارتابلی عضو نیست — کسی این گفت‌وگو را نمی‌بیند</span>';
    return `<div class="shbox">
      <div class="h">
        <span class="ic"><svg class="st-ic ic-chat" aria-hidden="true"><use href="#i-chat"></use></svg></span>
        <b>${esc(c.title)}</b>
        <span class="hint2">${fa(c.msgs)} پیام</span>
        <span class="hint2" dir="ltr">${esc(c.id)}</span>
      </div>
      <div class="mem">${c.org
        ? '<span class="hint2">گروه:</span><span class="p">' + esc(c.orgPath || c.org) + '</span>'
        : mem}</div>
      <div class="acts">
        <button class="btn" data-chedit="${esc(c.id)}">ویرایش</button>
        <button class="btn btn-off" data-chdel="${esc(c.id)}">حذف</button>
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll("[data-chedit]").forEach(btn=>{
    btn.onclick = ()=> chForm(items.find(x=> x.id === btn.dataset.chedit));
  });
  box.querySelectorAll("[data-chdel]").forEach(btn=>{
    btn.onclick = async ()=>{
      const c = items.find(x=> x.id === btn.dataset.chdel);
      if(!confirm("«" + c.title + "» و همهٔ " + c.msgs + " پیامش برای همیشه پاک شود؟ " +
                  "این کار برگشت ندارد.")) return;
      btn.disabled = true;
      const rr = await api("/chat-rooms/" + c.id, { method:"DELETE" });
      if(!rr.ok){ btn.disabled = false; say(rr.data.error || "نشد.", true); return; }
      say("برداشته شد."); loadChat();
    };
  });
}

function chForm(c){
  const isNew = !c;
  c = c || { id:"", title:"", org:"", members:[] };
  const planners = (DATA.items || []);
  openOverlay(`
    <h2>${isNew ? "گفت‌وگوی تازه" : "ویرایش «" + esc(c.title) + "»"}</h2>
    <p class="sub">اعضا داخلِ کارتابلِ خودشان با هم حرف می‌زنند. پیام‌ها همان‌جا
      می‌مانند و جای دیگری نمی‌روند.</p>
    <div class="fld"><label>عنوان — همین در نوار کنارِ کارتابل‌ها دیده می‌شود</label>
      <input type="text" id="chTitle" maxlength="60" value="${esc(c.title)}"
             placeholder="مثلاً: گفت‌وگوی تیمِ فنی"></div>
    <div class="fld"><label>شناسه (انگلیسی، بعداً عوض نمی‌شود)</label>
      <input type="text" id="chId" dir="ltr" maxlength="31" value="${esc(c.id)}"
             placeholder="chat-fani" ${isNew ? "" : "disabled"} data-ascii></div>
    <div class="fld"><label>اعضا از کجا بیایند</label>
      <select id="chSrc">
        <option value="list">فهرستِ دستیِ کارتابل‌ها</option>
        <option value="org">یک گروهِ سازمانی</option>
      </select>
      <div class="hint">با گروه، هر کس را به گروه اضافه کنید خودش داخلِ گفت‌وگو
        می‌آید و هر کس را بردارید بیرون می‌رود — دیگر لازم نیست این‌جا بیایید.</div></div>
    <div class="fld" id="chOrgWrap" hidden><label>کدام گروه</label>
      <select id="chOrg"><option value="">— انتخاب کنید —</option></select>
      <div class="hint" id="chOrgWho"></div></div>
    <div class="fld" id="chMemWrap"><label>کدام کارتابل‌ها عضو باشند</label>
      <div class="shpick" id="chMem">
        ${pickList(planners.map(pp=> pp.slug), sg=> c.members.includes(sg))}
      </div></div>
    <div class="ov-acts">
      <button class="btn btn-main" id="chSave">ذخیره</button>
      <button class="btn" onclick="closeOverlay()">انصراف</button>
    </div>`);

  const srcEl = document.getElementById("chSrc");
  srcEl.value = c.org ? "org" : "list";

  const fillOrgs = async ()=>{
    if(!ORGS.length){
      const r = await api("/orgs");
      if(r.ok) ORGS = r.data.items || [];
    }
    const sel = document.getElementById("chOrg");
    sel.innerHTML = '<option value="">— انتخاب کنید —</option>' +
      ORGS.map(x=> '<option value="' + esc(x.id) + '"' + (x.id === c.org ? " selected" : "") +
        ">" + esc(x.path) + " (" + fa(x.members.length) + " نفر)</option>").join("");
    syncSrc();
  };
  const syncSrc = ()=>{
    const byOrg = srcEl.value === "org";
    document.getElementById("chOrgWrap").hidden = !byOrg;
    document.getElementById("chMemWrap").hidden = byOrg;
    const who = document.getElementById("chOrgWho");
    if(byOrg){
      const id = document.getElementById("chOrg").value;
      const o = ORGS.find(x=> x.id === id);
      who.textContent = o
        ? (o.members.length ? "اعضای این گروه: " + o.members.join("، ")
                            : "این گروه هنوز عضوی ندارد — کسی گفت‌وگو را نمی‌بیند.")
        : "یک گروه انتخاب کنید.";
    }
  };
  srcEl.onchange = syncSrc;
  fillOrgs();
  document.getElementById("chOrg").onchange = syncSrc;

  document.getElementById("chSave").onclick = async ()=>{
    const byOrg = srcEl.value === "org";
    const body = {
      id: (document.getElementById("chId").value || "").trim().toLowerCase(),
      title: document.getElementById("chTitle").value,
      org: byOrg ? document.getElementById("chOrg").value : "",
      members: byOrg ? [] : [...document.querySelectorAll("#chMem input:checked")]
        .map(x=> x.value)
    };
    const r = await api("/chat-rooms", { method:"POST", body: JSON.stringify(body) });
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    closeOverlay();
    say(r.data.created ? "ساخته شد." : "ذخیره شد.");
    loadChat();
  };
}

async function loadShared(){
  const box = document.getElementById("shList");
  loading(box);
  const r = await api("/shared-boxes");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  SH_TYPES = r.data.types || [];
  SH_RULES = r.data.rules || [];
  PRESETS  = r.data.presets || [];
  const items = r.data.items || [];
  if(!items.length){
    box.innerHTML = '<div class="hint">هنوز بخشِ مشترکی ساخته نشده. ' +
      'با دکمهٔ پایین اولی را بسازید.</div>';
    return;
  }
  box.innerHTML = items.map(b=>{
    const mem = b.members.length
      ? b.members.map(m=> '<span class="p">' + esc(m) + '</span>').join("")
      : '<span class="p none">هیچ کارتابلی عضو نیست — کسی این بخش را نمی‌بیند</span>';
    return `<div class="shbox">
      <div class="h">
        <span class="ic">${esc(b.icon)}</span>
        <b>${esc(b.title)}</b>
        <span class="pill pill-builtin">${esc(b.label)}</span>
        <span class="hint2">${fa(b.rows)} ردیف</span>
        <span class="hint2" dir="ltr">${esc(b.id)}</span>
      </div>
      <div class="shcols">${b.cols.map(c=> esc(c.t)).join(" · ")}</div>
      <div class="mem">${b.org
        ? '<span class="hint2">گروه:</span><span class="p">' + esc(b.orgPath || b.org) + '</span>' + mem
        : mem}</div>
      <div class="mem">${
        (b.mgrs && b.mgrs.length)
          ? '<span class="hint2">مدیر:</span>' + b.mgrs.map(m=> '<span class="p">' + esc(m) + '</span>').join("")
          : '<span class="p none">مدیری ندارد</span>'
      }<span class="hint2">${b.rowlock ? "هر کس فقط ردیفِ خودش" : "همه همه‌چیز را"}</span></div>
      <div class="acts">
        <button class="btn" data-shedit="${esc(b.id)}">ویرایش</button>
        <button class="btn btn-off" data-shdel="${esc(b.id)}">حذف</button>
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll("[data-shedit]").forEach(btn=>{
    btn.onclick = ()=> shForm(items.find(x=> x.id === btn.dataset.shedit));
  });
  box.querySelectorAll("[data-shdel]").forEach(btn=>{
    btn.onclick = async ()=>{
      const b = items.find(x=> x.id === btn.dataset.shdel);
      if(!confirm("«" + b.title + "» و همهٔ " + b.rows + " ردیفش برای همیشه پاک شود؟ این کار برگشت ندارد.")) return;
      btn.disabled = true;
      const r = await api("/shared-boxes/" + b.id, { method:"DELETE" });
      if(!r.ok){ btn.disabled = false; say(r.data.error || "نشد.", true); return; }
      say("برداشته شد."); loadShared();
    };
  });
}

/* فرمِ ساخت و ویرایش. شناسه بعد از ساخته شدن قفل می‌شود، چون ردیف‌ها
   با همان شناسه به بخش وصل‌اند و عوض کردنش یعنی گم شدنشان. */
/* ستون‌های ذخیره‌شدهٔ جدولِ دلخواه را دوباره به همان متنی برمی‌گرداند
   که ادمین نوشته بود، تا ویرایش از جایی که بود ادامه پیدا کند. */
function colSpecText(cols){
  const W = { long:"بلند", date:"تاریخ", money:"مبلغ", num:"عدد" };
  return (cols || []).map(c=>{
    if(c.kind === "pick" && (c.opts || []).length) return c.t + ":" + c.opts.join("/");
    return W[c.kind] ? c.t + ":" + W[c.kind] : c.t;
  }).join("، ");
}

function shForm(cur){
  const b = cur || { id:"", title:"", type:"notes", members:[], mgrs:[], rowlock:1, org:"",
                     perms:{}, off:[], colspec:null, rows:0 };
  const isNew = !cur;
  const planners = (DATA.items || []);
  openOverlay(`
    <h2>${isNew ? "بخش مشترک تازه" : "ویرایش «" + esc(b.title) + "»"}</h2>
    <p class="sub">یک جدول که چند کارتابل با هم دارند. هر عضوی می‌تواند ردیف اضافه،
       ویرایش یا حذف کند و بقیه چند ثانیه بعد می‌بینند.</p>
    <div class="fld"><label>عنوان — همین در نوار کنارِ کارتابل‌ها دیده می‌شود</label>
      <input type="text" id="shTitle" maxlength="60" value="${esc(b.title)}"
             placeholder="مثلاً: شرکت‌های مشترک"></div>
    <div class="fld"><label>شناسه (انگلیسی، بعداً عوض نمی‌شود)</label>
      <input type="text" id="shId" dir="ltr" maxlength="31" value="${esc(b.id)}"
             placeholder="shared-companies" ${isNew ? "" : "disabled"} data-ascii></div>
    <div class="fld"><label>نوع جدول${(!isNew && b.rows) ? " — چون داده دارد عوض نمی‌شود" : ""}</label>
      <select id="shType" ${(!isNew && b.rows) ? "disabled" : ""}>
        ${SH_TYPES.map(t=> '<option value="' + esc(t.id) + '"' +
            (t.id === b.type ? " selected" : "") + ">" + esc(t.icon) + " " + esc(t.label) +
            "</option>").join("")}
      </select>
      <div class="shcols" id="shCols"></div></div>
    <div class="fld" id="shColWrap" hidden>
      <label>از روی یک الگوی آماده شروع کنید — یا ستون‌ها را خودتان بنویسید</label>
      <div class="coladd">
        <select id="shPreset">
          <option value="">— الگوی آماده —</option>
          ${PRESETS.map(p=> '<option value="' + esc(p.id) + '">' + esc(p.label) +
              "</option>").join("")}
        </select>
        <button type="button" class="btn btn-sm" id="shPresetGo">بگذار</button>
      </div>
      <div class="hint" id="shPresetHint"></div>
      <label style="margin-top:12px;">ستون‌ها</label>
      <div class="coladd">
        <input type="text" id="shColNew" maxlength="30" autocomplete="off"
               placeholder="نامِ ستون، مثلاً: مشتری">
        <button type="button" class="btn btn-brass btn-sm" id="shColAdd">＋ افزودن</button>
      </div>
      <div class="hint">نام را بنویسید و Enter بزنید (یا «افزودن»). هر چه بنویسید
        همان یک ستون می‌شود — کاما و خط تیره داخلِ نام مشکلی ندارند.
        نوعِ داده و اینکه چه کسی بتواند عوضش کند، پایین‌تر برای هر ستون جداست.
        حداکثر ۱۲ ستون. «مسئول» و «تاریخ ثبت» خودشان اضافه می‌شوند — خبر دادن،
        فیلترِ «وظایفِ من» و نمای مدیر از همان‌ها می‌آیند.</div></div>
    <div class="fld"><label>هر ستون: نوعِ داده، و چه کسی عوضش کند</label>
      <div class="permgrid" id="shPerms"></div>
      <div class="hint">«مسئول» یعنی همان کسی که در ستونِ مسئول انتخاب شده.
        تا وقتی مسئولی انتخاب نشده، سازندهٔ ردیف همان نقش را دارد.
        این قاعده‌ها روی سرور اعمال می‌شوند، نه فقط در صفحه.</div></div>
    <div class="fld"><label>اعضا از کجا بیایند</label>
      <select id="shSrc">
        <option value="list">فهرستِ دستیِ کارتابل‌ها</option>
        <option value="org">یک گروهِ سازمانی</option>
      </select>
      <div class="hint">با گروه، هر کس را به گروه اضافه کنید خودش این بخش را
        می‌گیرد و هر کس را بردارید دستش کوتاه می‌شود — دیگر لازم نیست این‌جا
        بیایید.</div></div>
    <div class="fld" id="shOrgWrap" hidden><label>کدام گروه</label>
      <select id="shOrg"><option value="">— انتخاب کنید —</option></select>
      <div class="hint" id="shOrgWho"></div></div>
    <div class="fld" id="shMemWrap"><label>کدام کارتابل‌ها عضو باشند</label>
      <div class="shpick" id="shMem">
        ${pickList(planners.map(pp=> pp.slug), sg=> b.members.includes(sg))}
      </div></div>
    <div class="fld"><label>مدیرِ این بخش — مسئول و مهلت را او تعیین می‌کند</label>
      <div class="shpick" id="shMgr"></div>
      <div class="hint">فقط از میانِ اعضا. مدیر قفلِ ردیف‌های بقیه را هم باز می‌کند،
        وگرنه اگر کسی برود ردیف‌هایش برای همیشه دست‌نخوردنی می‌مانند.</div></div>
    <div class="fld"><label>قفلِ مالکیت</label>
      <label class="shlock"><input type="checkbox" id="shLock"${b.rowlock ? " checked" : ""}>
        <span>هر کس فقط ردیفی را که خودش ساخته تغییر بدهد</span></label>
      <div class="hint" id="shLockNote"></div></div>
    <div class="ov-acts">
      <button class="btn btn-main" id="shSave">ذخیره</button>
      <button class="btn" onclick="closeOverlay()">انصراف</button>
    </div>`);

  /* گروه‌ها ممکن است هنوز خوانده نشده باشند (اگر کاربر مستقیم آمده
     سراغِ این سربرگ). یک بار می‌خوانیم و کشویی را پر می‌کنیم. */
  const fillOrgs = async ()=>{
    if(!ORGS.length){
      const r = await api("/orgs");
      if(r.ok) ORGS = r.data.items || [];
    }
    const sel = document.getElementById("shOrg");
    sel.innerHTML = '<option value="">— انتخاب کنید —</option>' +
      ORGS.map(x=> '<option value="' + esc(x.id) + '"' + (x.id === b.org ? " selected" : "") +
        ">" + esc(x.path) + " (" + fa(x.members.length) + " نفر)</option>").join("");
    /* تنها نویسندهٔ #shOrgWho همان syncSrc است؛ دو نویسنده یعنی یکی‌شان
       یک روز عوض می‌شود و آن یکی نه. */
    syncSrc();
  };

  /* فهرستِ مدیرها از روی اعضای مؤثر ساخته می‌شود و با هر تغییرشان از
     نو. اگر جدا بود، می‌شد کسی را مدیر کرد که عضو نیست — یعنی مدیرِ
     بخشی که خودش نمی‌بیندش. */
  const mgrSet = new Set(b.mgrs || []);
  const effMembers = ()=>{
    if(document.getElementById("shSrc").value === "org"){
      const o = ORGS.find(x=> x.id === document.getElementById("shOrg").value);
      return o ? o.members.slice() : [];
    }
    return Array.from(document.querySelectorAll("#shMem input:checked")).map(i=> i.value);
  };
  const syncSrc = ()=>{
    const byOrg = document.getElementById("shSrc").value === "org";
    document.getElementById("shOrgWrap").hidden = !byOrg;
    document.getElementById("shMemWrap").hidden = byOrg;
    if(byOrg){
      const o = ORGS.find(x=> x.id === document.getElementById("shOrg").value);
      document.getElementById("shOrgWho").textContent = o
        ? (o.members.length
            ? "الان: " + o.members.map(nameOf).join("، ")
            : "این گروه هنوز عضوی ندارد — کسی این بخش را نمی‌بیند.")
        : (ORGS.length ? "" : "هنوز گروهی ساخته نشده — سربرگِ «سازمان».");
    }
    drawMgr();
  };
  const drawMgr = ()=>{
    const box = document.getElementById("shMgr");
    const picked = effMembers();
    if(!picked.length){ box.innerHTML = '<div class="hint">اول عضو انتخاب کنید.</div>'; return; }
    box.innerHTML = pickList(picked, sg=> mgrSet.has(sg));
    box.querySelectorAll("input").forEach(i=>{
      i.onchange = ()=> i.checked ? mgrSet.add(i.value) : mgrSet.delete(i.value);
    });
  };
  document.querySelectorAll("#shMem input").forEach(i=> i.addEventListener("change", ()=>{
    /* کسی که از عضویت درآمد، مدیر هم نمی‌ماند */
    if(!i.checked) mgrSet.delete(i.value);
    drawMgr();
  }));
  document.getElementById("shSrc").value = b.org ? "org" : "list";
  document.getElementById("shSrc").addEventListener("change", syncSrc);
  document.getElementById("shOrg").addEventListener("change", syncSrc);
  fillOrgs();

  /* «کارهای تیمی» بدونِ قفل بی‌معنی است — کلِ حرفش همین است. */
  const syncLock = ()=>{
    const isTeam = document.getElementById("shType").value === "team";
    const el = document.getElementById("shLock");
    if(isTeam){ el.checked = true; el.disabled = true;
      document.getElementById("shLockNote").textContent =
        "در «کارهای تیمی» همیشه روشن است؛ هر ستون صاحبِ خودش را دارد."; }
    else { el.disabled = false;
      document.getElementById("shLockNote").textContent =
        "خاموش یعنی هر عضوی هر ردیفی را عوض می‌کند — برای جدولِ سرورها و شرکت‌ها معمولاً همین درست است، برای یادداشت و کار نه."; }
  };
  document.getElementById("shType").addEventListener("change", syncLock);
  syncLock();

  /* قاعدهٔ هر ستون. آنچه از قبل ذخیره شده روی پیش‌فرضِ نوع می‌نشیند،
     پس ستونی که دست نخورده همان رفتارِ همیشگی‌اش را دارد. */
  const permOf = (b.perms && typeof b.perms === "object") ? Object.assign({}, b.perms) : {};
  /* قاعده‌های ستون‌های دلخواه با کلیدِ واقعی (c1، c2 …) ذخیره شده‌اند،
     ولی این فرم ستون‌ها را با «@نام» می‌شناسد چون هنوز کلیدی ندارند.
     بدونِ این نگاشت، باز کردنِ فرمِ ویرایش قاعده‌ها را «پیش‌فرض»
     نشان می‌داد و ذخیرهٔ بعدی بی‌صدا پاکشان می‌کرد. */
  (b.colspec || []).forEach(c=>{ if(c.k && permOf[c.k]) permOf["@" + c.t] = permOf[c.k]; });
  /* ستون‌هایی که از این بخش برداشته شده‌اند. برداشتن داده را پاک
     نمی‌کند — ستون از جدول می‌رود و اگر برش گردانید، مقدارها سرِ
     جایشان‌اند. */
  const offOf = new Set(Array.isArray(b.off) ? b.off : []);
  (b.colspec || []).forEach(c=>{ if(c.k && offOf.has(c.k)) offOf.add("@" + c.t); });

  /* همان تجزیه‌ای که سرور می‌کند، فقط برای نشان دادن: اسم و نوعِ هر
     ستون، تا قاعده‌هایش همان‌جا انتخاب شود. کلیدها این‌جا از روی نام
     ساخته می‌شوند و فقط برای همین فرم‌اند — کلیدِ واقعی را سرور
     می‌دهد و با نام نگهشان می‌دارد، پس قاعده‌ای که این‌جا انتخاب
     می‌شود سرِ جای خودش می‌نشیند. */
  /* ستون‌های دلخواه یک آرایهٔ زنده‌اند که با «افزودن» پُر می‌شود. کلیدِ
     «@نام» فقط مالِ همین فرم است؛ کلیدِ واقعی را سرور می‌دهد و با نام
     نگهشان می‌دارد، پس عوض کردنِ نام داده را نمی‌پراند. */
  const CUS = (b.colspec || []).map(c=> ({
    t: c.t, kind: c.kind || "text", opts: (c.opts || []).join("/") }));
  const specCols = ()=> CUS.map(c=> ({ k: "@" + c.t, t: c.t, edit: "", cus: c }));

  /* الگو ستون‌ها را یک‌جا می‌گذارد. جایگزین می‌کند، نه اضافه — وگرنه
     با دو بار زدن، ستون‌ها دوتا می‌شوند. */
  const applyPreset = ()=>{
    const sel = document.getElementById("shPreset");
    const p = PRESETS.find(x=> x.id === sel.value);
    if(!p) return;
    if(CUS.length && !confirm("ستون‌های فعلی با الگوی «" + p.label + "» جایگزین شوند؟")) return;
    CUS.length = 0;
    p.cols.forEach(c=> CUS.push({ t: c.t, kind: c.kind || "text",
                                  opts: (c.opts || []).join("/") }));
    const ttl = document.getElementById("shTitle");
    if(!ttl.value.trim()) ttl.value = p.label;
    showCols();
  };

  const addCol = ()=>{
    const el = document.getElementById("shColNew");
    const t = (el.value || "").trim().slice(0, 30);
    if(!t) return;
    if(CUS.length >= 12){ say("بیشتر از ۱۲ ستون نمی‌شود.", true); return; }
    if(CUS.some(c=> c.t === t)){ say("ستونی با همین نام هست.", true); return; }
    CUS.push({ t, kind:"text", opts:"" });
    el.value = ""; el.focus();
    showCols();
  };

  const showCols = ()=>{
    const t = SH_TYPES.find(x=> x.id === document.getElementById("shType").value);
    const isCustom = !!(t && t.custom);
    const wrap = document.getElementById("shColWrap");
    if(wrap) wrap.hidden = !isCustom;
    /* ستون‌های خودِ ادمین جلو، ستون‌فقرات (مسئول و تاریخ ثبت) آخر —
       همان ترتیبی که سرور می‌سازد. */
    const cols = !t ? [] : isCustom ? specCols().concat(t.cols) : t.cols;
    const names = cols.filter(c=> !offOf.has(c.k)).map(c=> c.t);
    document.getElementById("shCols").textContent = names.length ? "ستون‌ها: " + names.join(" · ")
      : isCustom ? "هنوز ستونی ننوشته‌اید." : "";

    const box = document.getElementById("shPerms");
    if(!t){ box.innerHTML = ""; return; }
    box.innerHTML = cols.map(c=>{
      /* ستونِ نمایشی (مثل «تاریخ ثبت») داده نیست و کسی نمی‌تواند
         عوضش کند، پس کشویی هم نمی‌خواهد. */
      if(!c.k || c.edit === "never")
        return '<div class="permrow"><span class="pn">' + esc(c.t) + '</span>' +
               '<span class="pf">خودکار — دستِ کسی نیست</span></div>';
      /* گزینهٔ خالی باید باشد، وگرنه ستونی که قاعدهٔ پیش‌فرض ندارد هیچ
         گزینه‌ای را «selected» نمی‌کند و مرورگر اولی را برمی‌دارد — یعنی
         جدولِ شرکت‌ها و سرورها بی‌آنکه کسی بخواهد قفلِ مدیر می‌شد. */
      const cur = permOf[c.k] || "";
      const dflt = c.edit
        ? ((SH_RULES.find(r=> r.id === c.edit) || {}).label || c.edit)
        : "طبقِ قفلِ مالکیت";
      const gone = offOf.has(c.k);
      /* ستونِ دلخواه: نام، نوعِ داده و دسترسی هر سه در همین یک ردیف */
      if(c.cus){
        const i = CUS.indexOf(c.cus);
        const KINDS = [["text","متن یک‌خطی"],["long","متن چندخطی"],["date","تاریخ"],
                       ["money","مبلغ"],["num","عدد"],["pick","کشویی"]];
        return '<div class="permrow cus' + (gone ? " gone" : "") + '">' +
          '<input class="cn" data-cn="' + i + '" value="' + esc(c.t) + '" maxlength="30">' +
          '<select class="ck" data-ck="' + i + '">' + KINDS.map(k=>
            '<option value="' + k[0] + '"' + (c.cus.kind === k[0] ? " selected" : "") +
            ">" + k[1] + "</option>").join("") + "</select>" +
          (c.cus.kind === "pick"
            ? '<input class="co" data-co="' + i + '" value="' + esc(c.cus.opts) +
              '" placeholder="باز/بسته/معوق">'
            : "") +
          '<select data-perm="' + esc(c.k) + '"' + (gone ? " disabled" : "") + ">" +
            '<option value=""' + (permOf[c.k] ? "" : " selected") + ">پیش‌فرض</option>" +
            SH_RULES.map(r=> '<option value="' + esc(r.id) + '"' +
              (r.id === (permOf[c.k] || "") ? " selected" : "") + ">" + esc(r.label) + "</option>").join("") +
          "</select>" +
          '<button type="button" class="poff" data-up="' + i + '" title="بالاتر"' +
            (i === 0 ? " disabled" : "") + ">▲</button>" +
          '<button type="button" class="poff" data-dn="' + i + '" title="پایین‌تر"' +
            (i === CUS.length - 1 ? " disabled" : "") + ">▼</button>" +
          '<button type="button" class="poff" data-del="' + i + '" title="حذفِ این ستون">✕</button>' +
        "</div>";
      }
      return '<div class="permrow' + (gone ? " gone" : "") + '"><span class="pn">' + esc(c.t) + '</span>' +
        '<select data-perm="' + esc(c.k) + '"' + (gone ? " disabled" : "") + ">" +
        '<option value=""' + (cur ? "" : " selected") + ">پیش‌فرض — " + esc(dflt) + "</option>" +
        SH_RULES.map(r=> '<option value="' + esc(r.id) + '"' +
          (r.id === cur ? " selected" : "") + ">" + esc(r.label) + "</option>").join("") +
        "</select>" +
        '<button type="button" class="poff" data-off="' + esc(c.k) + '" title="' +
          (gone ? "برگرداندنِ این ستون" : "برداشتنِ این ستون از جدول") + '">' +
          (gone ? "↩" : "✕") + "</button></div>";
    }).join("");
    box.querySelectorAll("[data-perm]").forEach(sel=>{
      sel.onchange = ()=> permOf[sel.getAttribute("data-perm")] = sel.value;
    });
    /* نام با change ثبت می‌شود نه با هر حرف، وگرنه هر کلید یک
       بازسازیِ کامل بود و مکان‌نما می‌پرید. */
    box.querySelectorAll("[data-cn]").forEach(el=>{
      el.onchange = ()=>{
        const i = Number(el.getAttribute("data-cn"));
        const t = (el.value || "").trim().slice(0,30);
        if(!t || CUS.some((c,j)=> j !== i && c.t === t)){ showCols(); return; }
        const was = "@" + CUS[i].t, now = "@" + t;
        if(permOf[was]){ permOf[now] = permOf[was]; delete permOf[was]; }
        if(offOf.has(was)){ offOf.delete(was); offOf.add(now); }
        CUS[i].t = t; showCols();
      };
    });
    box.querySelectorAll("[data-ck]").forEach(el=>{
      el.onchange = ()=>{ CUS[Number(el.getAttribute("data-ck"))].kind = el.value; showCols(); };
    });
    box.querySelectorAll("[data-co]").forEach(el=>{
      el.onchange = ()=>{ CUS[Number(el.getAttribute("data-co"))].opts = el.value; };
    });
    box.querySelectorAll("[data-del]").forEach(el=>{
      el.onclick = ()=>{ CUS.splice(Number(el.getAttribute("data-del")), 1); showCols(); };
    });
    const move = (i, d)=>{
      if(i + d < 0 || i + d >= CUS.length) return;
      const x = CUS[i]; CUS[i] = CUS[i + d]; CUS[i + d] = x; showCols();
    };
    box.querySelectorAll("[data-up]").forEach(el=>{
      el.onclick = ()=> move(Number(el.getAttribute("data-up")), -1); });
    box.querySelectorAll("[data-dn]").forEach(el=>{
      el.onclick = ()=> move(Number(el.getAttribute("data-dn")), 1); });
    box.querySelectorAll("[data-off]").forEach(btn=>{
      btn.onclick = ()=>{
        const k = btn.getAttribute("data-off");
        if(offOf.has(k)) offOf.delete(k); else offOf.add(k);
        showCols();
      };
    });
  };
  document.getElementById("shType").addEventListener("change", showCols);
  document.getElementById("shColAdd").addEventListener("click", addCol);
  document.getElementById("shColNew").addEventListener("keydown", e=>{
    if(e.key === "Enter"){ e.preventDefault(); addCol(); }
  });
  showCols();

  /* از روی نوعِ جدول یک شناسهٔ پیشنهادی می‌سازیم تا کسی مجبور نباشد
     خودش اسمِ انگلیسی دربیاورد. فقط تا وقتی دست نخورده باشد. */
  if(isNew){
    const idEl = document.getElementById("shId");
    let touched = false;
    idEl.addEventListener("input", ()=> touched = true);
    const suggest = ()=>{
      if(touched) return;
      idEl.value = document.getElementById("shType").value + "-" + String(Date.now()).slice(-4);
    };
    document.getElementById("shTitle").addEventListener("input", suggest);
    document.getElementById("shType").addEventListener("change", suggest);
  }
  const pgo = document.getElementById("shPresetGo");
  if(pgo){
    pgo.onclick = applyPreset;
    document.getElementById("shPreset").addEventListener("change", ()=>{
      const p = PRESETS.find(x=> x.id === document.getElementById("shPreset").value);
      document.getElementById("shPresetHint").textContent = p ? p.hint : "";
    });
  }

  document.getElementById("shSave").onclick = async ()=>{
    const body = {
      id: (document.getElementById("shId").value || b.id).trim().toLowerCase(),
      title: document.getElementById("shTitle").value.trim(),
      type: document.getElementById("shType").value,
      org: document.getElementById("shSrc").value === "org"
             ? document.getElementById("shOrg").value : "",
      members: Array.from(document.querySelectorAll("#shMem input:checked")).map(i=> i.value),
      mgrs: Array.from(document.querySelectorAll("#shMgr input:checked")).map(i=> i.value),
      rowlock: document.getElementById("shLock").checked ? 1 : 0,
      cols: CUS.map(c=> ({ t: c.t, kind: c.kind,
                           opts: c.kind === "pick" ? String(c.opts || "").split("/") : [] })),
      /* ستون‌های دلخواه با «@نام» می‌روند، مثلِ قاعده‌هایشان */
      off: Array.from(offOf),
      /* کلیدِ ستون‌های دلخواه در این فرم «@نام» است؛ سرور آن‌ها را با
         نام می‌شناسد، پس همان‌طور فرستاده می‌شوند. */
      perms: Array.from(document.querySelectorAll("#shPerms [data-perm]"))
        .reduce((a, sel)=>{ a[sel.getAttribute("data-perm")] = sel.value; return a; }, {})
    };
    const btn = document.getElementById("shSave");
    btn.disabled = true;
    const r = await api("/shared-boxes", { method:"POST", body: JSON.stringify(body) });
    if(!r.ok){ btn.disabled = false; say(r.data.error || "نشد.", true); return; }
    closeOverlay();
    say(r.data.created ? "ساخته شد." : "ذخیره شد.");
    loadShared();
  };
}

/* ---------- فاکتور فروش ----------
   شمارهٔ سفارش همان شمارهٔ فاکتور است؛ چیزِ تازه‌ای ساخته نمی‌شود تا
   یک خرید دو شماره نداشته باشد. مبلغ‌ها از خودِ ردیفِ سفارش می‌آیند،
   نه از پلن‌های امروز: اگر فردا قیمت‌ها عوض شود، فاکتورِ دیروز باید
   همان چیزی بماند که طرف پرداخت کرده. */
function money(n){ return fa(Number(n || 0).toLocaleString("en-US")); }

async function openInvoice(o){
  /* اگر هنوز سراغِ سربرگِ «تنظیمات سایت» نرفته‌ایم، مشخصاتِ فروشنده
     دستمان نیست؛ همین‌جا یک بار می‌گیریمش. */
  if(!SITE || !SITE.card){
    const r = await api("/site");
    if(r.ok && r.data.site) SITE = r.data.site;
  }
  const seats = Math.max(1, Number(o.seats || 1));
  const unit  = Number(o.price || 0) + Number(o.discount || 0);   /* پیش از تخفیف */
  const gross = unit;
  const off   = Number(o.discount || 0);
  const net   = Number(o.price || 0);
  const ways  = [
    SITE.phone    ? "تلفن: " + esc(SITE.phone) : "",
    SITE.email    ? "ایمیل: " + esc(SITE.email) : "",
    SITE.telegram ? "تلگرام: " + esc(SITE.telegram) : ""
  ].filter(Boolean).join(" · ");
  const job = (DATA.jobs || []).find(j=> j.id === o.job);
  const desc = "کارتابل ماهانهٔ SLTech — " + esc(o.plan)
             + (o.kind ? " (" + esc(KIND_FA[o.kind] || o.kind) + ")" : "")
             + (job ? " — " + esc(job.label) : "")
             + (o.days ? " — " + fa(o.days) + " روز" : "");

  openInvoiceBox(`
    <div class="invoice">
      <div class="inv-top">
        <div class="who">
          <h3>SLTech</h3>
          <div>${ways || "sltech.ir"}</div>
        </div>
        <div class="inv-title">
          <b>فاکتور فروش</b>
          <span>شمارهٔ فاکتور: <b dir="ltr">${esc(o.id)}</b><br>
                تاریخ: ${esc(faDateTime(o.created))}</span>
        </div>
      </div>

      <div class="inv-meta">
        <div class="r"><span>خریدار</span><span>${esc(o.name || "—")}</span></div>
        <div class="r"><span>راه تماس</span><span dir="ltr">${esc(o.contact || "—")}</span></div>
        <div class="r"><span>وضعیت</span><span>${esc((ORD_STATUS[o.status] || ORD_STATUS.new).label)}</span></div>
        ${o.slug ? `<div class="r"><span>آدرس کارتابل</span><span dir="ltr">${esc(o.slug)}</span></div>` : ``}
      </div>

      <table class="inv-tab">
        <thead><tr>
          <th style="width:34px">#</th><th>شرح</th>
          <th style="width:60px">تعداد</th>
          <th style="width:110px">مبلغ واحد</th>
          <th style="width:120px">جمع</th>
        </tr></thead>
        <tbody><tr>
          <td>۱</td>
          <td class="desc">${desc}</td>
          <td>${fa(seats)}</td>
          <td>${money(Math.round(gross / seats))}</td>
          <td>${money(gross)}</td>
        </tr></tbody>
      </table>

      <div class="inv-sum">
        <div class="r"><span>جمع کل</span><span>${money(gross)} تومان</span></div>
        ${off ? `<div class="r off"><span>تخفیف${o.coupon ? ' (' + esc(o.coupon) + ')' : ''}</span>
                   <span>− ${money(off)} تومان</span></div>` : ``}
        <div class="r total"><span>مبلغ قابل پرداخت</span><span>${money(net)} تومان</span></div>
      </div>

      ${SITE.card ? `<div class="inv-pay">
        پرداخت به شمارهٔ کارت <b dir="ltr">${esc(SITE.card)}</b>
        ${SITE.cardName ? "به نام " + esc(SITE.cardName) : ""}
        <br>پس از واریز، فیش را برای پشتیبانی بفرستید تا کارتابل ساخته شود.
      </div>` : ``}

      ${o.note ? `<div class="inv-foot">توضیح خریدار: ${esc(o.note)}</div>` : ``}
      <div class="inv-foot">این فاکتور از پنل SLTech صادر شده و نیازی به مهر و امضا ندارد.</div>
    </div>
    <div class="ov-acts">
      <button class="btn btn-main" id="invPrint">چاپ / ذخیرهٔ PDF</button>
      <button class="btn" onclick="closeOverlay()">بستن</button>
    </div>`);

  const pb = document.getElementById("invPrint");
  if(pb) pb.onclick = ()=> window.print();
}

/* همان پنجرهٔ معمولی، با یک کلاسِ اضافه که پهن‌ترش می‌کند */
function openInvoiceBox(html){
  const box = document.getElementById("ovBox");
  box.classList.add("inv");
  box.innerHTML = html;
  document.getElementById("ov").hidden = false;
}

/* سفارشی که منتظرِ ساخته شدنِ کارتابلش هستیم */
let PENDING_ORDER = null;

/* ---------- پیام‌ها ---------- */
const PF_NAME = { sltg:"تلگرام", slbale:"بله", slweb:"فرمِ سایت" };

async function loadMessages(){
  const box = document.getElementById("msgBody");
  loading(box);
  const r = await api("/messages");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  const items = r.data.items || [];
  /* باز کردنِ این تب یعنی دیدمشان: تا زمانِ تازه‌ترین پیام «خوانده»
     می‌شود و شمارندهٔ زنگوله خاموش می‌شود. تا دیروز پیامِ تازه هیچ
     نشانی نداشت و باید خودِ آدم سر می‌زد. */
  markMessagesSeen(items);
  if(!items.length){ box.textContent = "هنوز پیامی نیامده."; return; }

  /* پیام‌ها بر اساس گفتگو دسته می‌شوند، وگرنه فهرستِ درهمی می‌شد که
     معلوم نیست کدام جواب مالِ کدام سؤال است. */
  const threads = new Map();
  for(const it of items){
    const k = it.platform + "|" + it.chat_id;
    if(!threads.has(k)) threads.set(k, { pf:it.platform, chat:it.chat_id,
                                         name:it.name||"", phone:it.phone||"", msgs:[] });
    const t = threads.get(k);
    if(it.name && !t.name) t.name = it.name;
    if(it.phone && !t.phone) t.phone = it.phone;
    t.msgs.push(it);
  }
  box.innerHTML = Array.from(threads.values()).map(t=>{
    const lines = t.msgs.slice().reverse().map(mm=>`
      <div class="mline ${mm.dir === "in" ? "in" : "out"}">
        <span class="mt">${esc(faDateTime(mm.created))}</span>
        <span class="mx">${esc(mm.text || "")}</span>
      </div>`).join("");
    const canReply = t.pf !== "slweb";
    return `<div class="thread">
      <div class="thead">
        <b>${esc(t.name || "ناشناس")}</b>
        <span class="pill pill-builtin">${esc(PF_NAME[t.pf] || t.pf)}</span>
        ${t.phone ? `<span class="hint2" dir="ltr">${esc(t.phone)}</span>` : ``}
        <span class="hint2" dir="ltr">${esc(t.chat)}</span>
      </div>
      <div class="mbody">${lines}</div>
      ${canReply
        ? `<div class="mreply">
             <input type="text" class="rtext" placeholder="جواب…" autocomplete="off">
             <button class="btn" data-reply="${esc(t.pf)}|${esc(t.chat)}">بفرست</button>
           </div>`
        : `<div class="hint">این از فرمِ سایت آمده و گفتگویی ندارد — از همان راهِ تماسی که
             گذاشته جوابش را بدهید.</div>`}
    </div>`;
  }).join("");

  box.querySelectorAll("[data-reply]").forEach(btn=>{
    btn.onclick = async ()=>{
      const [pf, chat] = btn.dataset.reply.split("|");
      const input = btn.closest(".mreply").querySelector(".rtext");
      const text = input.value.trim();
      if(!text) return;
      btn.disabled = true;
      const r = await api("/messages/reply", { method:"POST",
        body: JSON.stringify({ pf, chat, text }) });
      btn.disabled = false;
      if(!r.ok){ say(r.data.error || "نشد.", true); return; }
      input.value = "";
      say("جواب رفت.");
      loadMessages();
    };
  });
}

/* ---------- تنظیماتِ سایت ---------- */
let SITE = { plans: [] };

function planRow(pl){
  pl = pl || { name:"", price:"", days:"", note:"" };
  const d = document.createElement("div");
  d.className = "planrow";
  d.innerHTML = `
    <input class="p-name"  type="text"   placeholder="نام پلن (لازم)" value="${esc(pl.name||"")}">
    <select class="p-tier" title="نوعِ پلن">
      <option value="personal"${pl.tier === "org" ? "" : " selected"}>شخصی — به ازای هر کارتابل</option>
      <option value="org"${pl.tier === "org" ? " selected" : ""}>سازمانی — قیمتِ پایه برای چند نفر</option>
    </select>
    <input class="p-price" type="number" dir="ltr" min="0" placeholder="قیمتِ پایه (تومان)" value="${pl.price ?? ""}">
    <input class="p-base"  type="number" dir="ltr" min="1" max="200" placeholder="تا چند نفر" value="${pl.baseSeats ?? ""}">
    <input class="p-per"   type="number" dir="ltr" min="0" placeholder="هر نفرِ اضافه" value="${pl.perSeat ?? ""}">
    <input class="p-days"  type="number" dir="ltr" min="0" max="3650" placeholder="روز" value="${pl.days ?? ""}">
    <input class="p-note"  type="text"   placeholder="یک خط توضیح (اختیاری)" value="${esc(pl.note||"")}">
    <button type="button" class="x" title="بردار">✕</button>`;
  d.querySelector(".x").onclick = ()=> d.remove();
  return d;
}

function renderPlans(list){
  const box = document.getElementById("stPlans");
  box.innerHTML = "";
  (list && list.length ? list : [null]).forEach(pl=> box.appendChild(planRow(pl)));
}

/* فهرستِ همهٔ بخش‌ها با قیمتِ هرکدام. نام‌ها و رایگان‌ها از سرور
   می‌آیند تا با صفحهٔ خرید یکی بماند. */
const VIEW_ORDER = [
  /* فقط بخش‌های واقعیِ هر قالب. نام‌های آماده گروهِ خودشان را دارند و
     اگر این‌جا هم بیایند، دو بار در فهرست می‌نشینند و دو کادرِ قیمت
     برای یک چیز ساخته می‌شود. */
  ["قالبِ عمومی", ["servers","companies","mvpn"]],
  ["قالبِ مالی",  ["invoices","payables","payablenotes","receivablenotes",
                   "expenses","bank","budget","parties"]],
  ["در همهٔ شغل‌ها", ["datetools","report"]],
  ["بخش‌های آماده", ["contracts","assets","vendors","meetings","feedback","training"]]
];

function renderViewPrices(){
  const box = document.getElementById("stViewPrices");
  const labels = SITE.viewLabels || {};
  const free = SITE.freeViews || ["datetools"];
  const have = SITE.viewPrices || {};
  const dflt = SITE.viewPriceDefaults || {};
  box.innerHTML = VIEW_ORDER.map(([group, ids])=>{
    const rows = ids.filter(v => labels[v]).map(v=>{
      const isFree = free.indexOf(v) >= 0;
      return `<label class="vprice-row${isFree ? " free" : ""}">
        <span>${esc(labels[v] || v)}</span>
        ${isFree
          ? `<em>در قیمت — رایگان</em>`
          : `<input type="number" dir="ltr" min="0" data-vp="${esc(v)}"
                    placeholder="پیش‌فرض" value="${have[v] ?? (dflt[v] ?? "")}">`}
      </label>`;
    }).join("");
    return rows ? `<div class="vprice-g"><b>${esc(group)}</b>${rows}</div>` : "";
  }).join("");
}

function readViewPrices(){
  const out = {};
  document.querySelectorAll("#stViewPrices [data-vp]").forEach(i=>{
    const v = i.value.trim();
    if(v !== "") out[i.dataset.vp] = Number(v);
  });
  return out;
}

function readPlans(){
  return Array.from(document.querySelectorAll("#stPlans .planrow")).map(r=>{
    const tier = r.querySelector(".p-tier").value === "org" ? "org" : "personal";
    const price = Number(r.querySelector(".p-price").value || 0);
    const base = Number(r.querySelector(".p-base").value || 0);
    const per = r.querySelector(".p-per").value;
    return {
      name: r.querySelector(".p-name").value.trim(),
      tier, price,
      /* خالی گذاشتن باید کارِ درست را بکند، نه اینکه پلن را بشکند:
         شخصی یعنی یک کارتابل و همان قیمت برای هرکدام؛ سازمانی یعنی
         دو نفرِ پایه. */
      baseSeats: base > 0 ? base : (tier === "org" ? 2 : 1),
      perSeat: per === "" ? (tier === "org" ? 0 : price) : Number(per || 0),
      days: Number(r.querySelector(".p-days").value || 0),
      note: r.querySelector(".p-note").value.trim()
    };
  }).filter(p=> p.name);
}

function paintBots(bots, live){
  const el = document.getElementById("botsLive");
  if(el){
    const n = (live || []).length;
    el.innerHTML = n
      ? SP('key') + " کدِ ورودِ دومرحله‌ای، رمزِ تازهٔ کارتابل‌ها، و کدِ بازیابیِ «دیتای شخصی» " +
        "فقط به <b>" + (live || []).map(esc).join("</b> و <b>") + "</b> می‌روند." +
        (n === 1 ? " تنها همین یک کانال — اگر بیفتد، هیچ‌کدامِ این کدها نمی‌رسند." : "")
      : SP('ban') + " هیچ کانالِ زنده‌ای نیست: پشتیبان ساخته می‌شود ولی جایی نمی‌رود، و کدِ " +
        "ورود و رمزِ تازه و کدِ بازیابی هم به دستِ کسی نمی‌رسد.";
    el.style.color = n ? "" : "var(--bad-ink, var(--red))";
  }
  const mark = (el2, b)=>{
    el2.textContent = b && b.set ? "— گذاشته شده (…" + b.tail + ")" : "— هنوز گذاشته نشده";
  };
  mark(document.getElementById("stTgHas"), bots && bots.telegram);
  mark(document.getElementById("stBaleHas"), bots && bots.bale);
  mark(document.getElementById("stOldHas"), bots && bots.old);
  const oc = document.getElementById("stOldChat");
  if(oc) oc.value = (bots && bots.old && bots.old.chat) || "";
}

function paintSite(d){
  SITE = d.site || { plans: [] };
  const v = (id, val)=>{ const el = document.getElementById(id); if(el) el.value = val || ""; };
  v("stTelegram", SITE.telegram); v("stBale", SITE.bale);
  v("stPhone", SITE.phone);       v("stEmail", SITE.email);
  v("stCard", SITE.card);         v("stCardName", SITE.cardName);
  v("stTgChat", SITE.tgChat);     v("stBaleChat", SITE.baleChat);
  renderPlans(SITE.plans);
  document.getElementById("stExtraPrice").value = SITE.extraPrice || "";
  document.getElementById("stRatesStale").value =
    SITE.ratesStaleHours === undefined ? "" : SITE.ratesStaleHours;
  document.getElementById("stCustomPrice").value = SITE.customPrice || "";
  renderViewPrices();
  paintBots(d.bots, d.botsLive);
}

/* ---------- کدهای تخفیف ---------- */
async function loadCoupons(){
  const box = document.getElementById("cpList");
  const r = await api("/coupons");
  if(!r.ok){ box.textContent = r.data.error || "نشد."; return; }
  const items = r.data.items || [];
  if(!items.length){ box.textContent = "هنوز کدی ساخته نشده."; return; }
  box.innerHTML = `<table class="cptab"><thead><tr>
      <th>کد</th><th>تخفیف</th><th>حداقل</th><th>استفاده</th><th>مهلت</th><th></th>
    </tr></thead><tbody>` + items.map(c=>{
    const left = c.expires ? (c.expires > Date.now()
        ? "تا " + faDateTime(c.expires) : "تمام شده") : "بی‌مهلت";
    const uses = c.max_uses ? fa(c.used) + " از " + fa(c.max_uses) : fa(c.used);
    return `<tr class="${(!c.active || (c.expires && c.expires < Date.now()) ||
                          (c.max_uses && c.used >= c.max_uses)) ? "cpdead" : ""}">
      <td dir="ltr"><b>${esc(c.code)}</b></td>
      <td>${c.kind === "amount" ? fa(Number(c.value).toLocaleString("en-US")) + " تومان"
                                : fa(c.value) + "٪"}</td>
      <td>${c.min_total ? fa(Number(c.min_total).toLocaleString("en-US")) : "—"}</td>
      <td>${uses}</td>
      <td>${esc(left)}</td>
      <td><button class="btn btn-danger btn-ic" data-cpdel="${esc(c.code)}" title="بردار">${ICON.trash}</button></td>
    </tr>`; }).join("") + "</tbody></table>";

  box.querySelectorAll("[data-cpdel]").forEach(b=>{
    b.onclick = async ()=>{
      if(!confirm("کد «" + b.dataset.cpdel + "» برداشته شود؟")) return;
      const r = await api("/coupons/" + encodeURIComponent(b.dataset.cpdel), { method:"DELETE" });
      if(!r.ok){ say(r.data.error || "نشد.", true); return; }
      say("کد برداشته شد."); loadCoupons();
    };
  });
}

/* ---------- مقاله‌های دامنهٔ پنل ----------
   مقاله‌های فروشگاه جای دیگری‌اند. این‌ها مالِ sltech.ir هستند و
   همان‌جا در /maghale/ دیده می‌شوند. */
async function loadArticles(){
  const box = document.getElementById("arList");
  if(!box) return;
  box.textContent = "…";
  const r = await api("/articles");
  if(!r.ok){ box.textContent = "نشد خواند."; return; }
  const items = r.data.articles || [];
  if(!items.length){ box.innerHTML = '<p class="sub">هنوز مقاله‌ای نوشته نشده.</p>'; return; }
  box.innerHTML = items.map(a=>`
    <div class="nwrow" data-slug="${esc(a.slug)}">
      <div class="top">
        <b style="flex:1">${esc(a.title)}</b>
        <span class="st ${a.published ? "sent" : ""}">${a.published ? "منتشر شده" : "پیش‌نویس"}</span>
        <span class="when">${faDateTime(a.created)}</span>
      </div>
      <div class="sub" style="margin:0 0 8px">${esc(a.excerpt || "")}</div>
      <div class="acts">
        <button class="btn btn-sm" data-edit="1">ویرایش</button>
        <a class="btn btn-sm btn-ghost" target="_blank" rel="noopener"
           href="/maghale/${esc(a.slug)}/">دیدنش</a>
        <button class="btn btn-sm btn-ghost" data-del="1">پاک کن</button>
      </div>
    </div>`).join("");
}

function arFill(a){
  document.getElementById("arSlug").value = a ? a.slug : "";
  document.getElementById("arTitle").value = a ? a.title : "";
  document.getElementById("arExcerpt").value = a ? (a.excerpt || "") : "";
  document.getElementById("arBody").value = a ? (a.body || "") : "";
  document.getElementById("arPub").checked = a ? !!a.published : true;
}

function setupArticles(){
  const st = t => { const e = document.getElementById("arState"); if(e) e.textContent = t || ""; };

  const save = document.getElementById("arSave");
  if(save) save.addEventListener("click", async ()=>{
    const payload = {
      slug: document.getElementById("arSlug").value.trim().toLowerCase(),
      title: document.getElementById("arTitle").value.trim(),
      excerpt: document.getElementById("arExcerpt").value.trim(),
      body: document.getElementById("arBody").value,
      published: document.getElementById("arPub").checked ? 1 : 0
    };
    st("در حال ذخیره…");
    const r = await api("/articles", { method:"POST", body: JSON.stringify(payload) });
    st(r.ok ? "✓ ذخیره شد — " + r.data.url : (r.data.error || "ذخیره نشد"));
    if(r.ok) loadArticles();
  });

  const fresh = document.getElementById("arNew");
  if(fresh) fresh.addEventListener("click", ()=>{ arFill(null); st("نوشتهٔ تازه"); });

  const list = document.getElementById("arList");
  if(list) list.addEventListener("click", async e=>{
    const row = e.target.closest(".nwrow");
    if(!row) return;
    const slug = row.dataset.slug;
    if(e.target.dataset.edit){
      const r = await api("/articles/" + encodeURIComponent(slug));
      if(r.ok){ arFill(r.data.article); st("برای ویرایش باز شد"); window.scrollTo(0,0); }
    }
    if(e.target.dataset.del){
      if(!confirm("مقالهٔ «" + slug + "» پاک شود؟")) return;
      const r = await api("/articles/" + encodeURIComponent(slug), { method:"DELETE" });
      if(r.ok) loadArticles();
    }
  });
}

async function setupSite(){
  document.getElementById("cpSave").onclick = async ()=>{
    const btn = document.getElementById("cpSave");
    const g = id => document.getElementById(id).value.trim();
    btn.disabled = true;
    const r = await api("/coupons", { method:"POST", body: JSON.stringify({
      code: g("cpCode"), kind: document.getElementById("cpKind").value,
      value: g("cpValue"), min_total: g("cpMin"), max_uses: g("cpMax"), days: g("cpDays")
    })});
    btn.disabled = false;
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    ["cpCode","cpValue","cpMin","cpMax","cpDays"].forEach(i=> document.getElementById(i).value = "");
    say("کد <b dir=\"ltr\">" + esc(r.data.code) + "</b> ثبت شد.");
    loadCoupons();
  };
  loadCoupons();

  document.getElementById("stStdPlans").onclick = ()=>{
    const std = SITE.planDefaults || [];
    if(!std.length){ say("پلنِ پیشنهادی‌ای تعریف نشده.", true); return; }
    const cur = readPlans();
    /* جایگزین می‌کند، نه اضافه — وگرنه پلن‌های قدیمی می‌مانند و سایت
       چهار کارت نشان می‌دهد. پس اول می‌پرسد. */
    if(cur.length && !confirm(
        "پلن‌های فعلی (" + cur.map(p=> p.name).join("، ") + ") برداشته و " +
        "دو پلنِ پیشنهادی جایشان گذاشته شود؟\n\nتا «ذخیرهٔ تنظیمات» را نزنید " +
        "روی سایت چیزی عوض نمی‌شود.")) return;
    renderPlans(std);
    say("گذاشته شد. نگاهی بیندازید و «ذخیرهٔ تنظیمات» را بزنید.");
  };

  document.getElementById("stAddPlan").onclick = ()=>{
    const box = document.getElementById("stPlans");
    const row = planRow(null);
    box.appendChild(row);
    row.querySelector(".p-name").focus();
  };

  const test = async (bot, btn)=>{
    btn.disabled = true; const t = btn.textContent; btn.textContent = "…";
    const chat = document.getElementById(bot === "bale" ? "stBaleChat" : "stTgChat").value.trim();
    const r = await api("/site/bot-test", { method:"POST", body: JSON.stringify({ bot, chat }) });
    say(r.ok ? "پیام آزمایشی رفت. اگر در گفتگو دیدیدش، این ربات درست تنظیم است."
             : (r.data.error || "نشد."), !r.ok);
    btn.disabled = false; btn.textContent = t;
  };
  document.getElementById("stHook").onclick = async (e)=>{
    const btn = e.currentTarget, note = document.getElementById("stHookNote");
    btn.disabled = true; note.textContent = "…";
    const r = await api("/messages/hook", { method:"POST", body:"{}" });
    btn.disabled = false;
    if(!r.ok){ note.textContent = ""; say(r.data.error || "نشد.", true); return; }
    const h = r.data.hooks || {};
    const okd = ["telegram","bale"].filter(k=> h[k] && h[k].ok);
    const bad_ = ["telegram","bale"].filter(k=> h[k] && !h[k].ok)
      .map(k=> (k==="bale"?"بله":"تلگرام") + ": " + (h[k].error||"نشد"));
    note.textContent = okd.length ? "✅ وصل شد: " + okd.map(k=> k==="bale"?"بله":"تلگرام").join("، ") : "";
    say(okd.length ? "ربات‌ها وصل شدند." + (bad_.length ? "<br>" + esc(bad_.join(" — ")) : "")
                   : esc(bad_.join(" — ") || "هیچ‌کدام وصل نشد."), !okd.length);
  };

  document.getElementById("stTgTest").onclick = e => test("telegram", e.currentTarget);
  document.getElementById("stBaleTest").onclick = e => test("bale", e.currentTarget);

  /* آزمایشِ حجم: چند دقیقه طول می‌کشد (چهار آپلودِ پشتِ هم، آخری شش
     مگابایت روی خطی که شاید همان را هم نبرد)، پس دکمه قفل می‌شود و
     نوشته‌اش می‌گوید سرِ کدام پله است. */
  const fileTest = async (bot, btn)=>{
    const name = bot === "bale" ? "بله" : "تلگرام";
    if(!confirm("چهار فایلِ آزمایشی (۶۴ کیلوبایت تا ۶ مگابایت) به " + name +
                " فرستاده می‌شود تا معلوم شود خط تا چه حجمی را می‌برد.\n\n" +
                "چند دقیقه طول می‌کشد و فایل‌ها بی‌مصرف‌اند.")) return;
    btn.disabled = true; const t0 = btn.textContent; btn.textContent = "در حال آزمایش…";
    const chat = document.getElementById(bot === "bale" ? "stBaleChat" : "stTgChat").value.trim();
    const r = await api("/site/file-test", { method:"POST", body: JSON.stringify({ bot, chat }) });
    btn.disabled = false; btn.textContent = t0;
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    const steps = r.data.steps || [];
    const line = steps.map(x =>
      (x.text ? "متن" : fa(x.kb) + "ک") + " " + (x.ok ? "✓" : "✗") +
      " (" + fa(x.secs) + "s" + (x.ok ? "" : " — " + x.error) + ")").join(" · ");
    const stop = r.data.stopped;
    /* سه حالتِ کاملاً متفاوت، با سه کارِ متفاوت. قاتی‌کردنشان همان
       چیزی بود که دو روز گرفت. */
    const verdict =
      !r.data.textOk
        ? "حتی متن هم نرفت — یعنی این ربات یا راهِ خروجش اصلاً کار نمی‌کند، نه اینکه فایل بزرگ باشد."
      : r.data.docsDead
        ? "متن می‌رود ولی حتی فایلِ یک کیلوبایتی نه — پس حجم در کار نیست: " +
          "فرستادنِ فایل از این مسیر رد نمی‌شود."
      : stop
        ? "خط تا " + fa(r.data.upto) + " کیلوبایت را می‌برد و از آن بالاتر نه."
        : "همهٔ پله‌ها رسید؛ حجم مشکل نیست.";
    say(name + ": " + line + "\n" + verdict, !!stop || !r.data.textOk);
  };
  document.getElementById("stTgFile").onclick = e => fileTest("telegram", e.currentTarget);
  document.getElementById("stBaleFile").onclick = e => fileTest("bale", e.currentTarget);

  document.getElementById("stSave").onclick = async ()=>{
    const btn = document.getElementById("stSave");
    const g = id => document.getElementById(id).value.trim();
    btn.disabled = true; btn.textContent = "…";
    const r = await api("/site", { method:"PUT", body: JSON.stringify({
      telegram: g("stTelegram"), bale: g("stBale"),
      phone: g("stPhone"), email: g("stEmail"),
      card: g("stCard"), cardName: g("stCardName"),
      tgChat: g("stTgChat"), baleChat: g("stBaleChat"),
      /* توکن فقط وقتی می‌رود که چیزی تایپ شده باشد */
      tgToken: g("stTgToken"), baleToken: g("stBaleToken"),
      oldToken: g("stOldToken"),
      plans: readPlans(),
      extraPrice: Number(g("stExtraPrice") || 0),
      ratesStaleHours: g("stRatesStale") === "" ? 12 : Number(g("stRatesStale")),
      customPrice: Number(g("stCustomPrice") || 0),
      viewPrices: readViewPrices()
    })});
    btn.disabled = false; btn.textContent = "ذخیرهٔ تنظیمات";
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    /* کادرِ توکن خالی می‌شود تا کسی از روی صفحه نخواندش */
    document.getElementById("stTgToken").value = "";
    document.getElementById("stBaleToken").value = "";
    document.getElementById("stOldToken").value = "";
    paintSite(r.data);
    say("تنظیمات ذخیره شد.");
  };

  const r = await api("/site");
  if(r.ok) paintSite(r.data);
}

/* ---------- کلیدها ---------- */
function renderEscrowState(){
  document.getElementById("escrowState").innerHTML = DATA.escrowReady
    ? SP('done') + " کلید ساخته شده. کارتابل‌هایی که رمزِ دیتای شخصی‌شان نزد شماست: <b>" +
      DATA.items.filter(p=>p.hasEscrow).length + "</b> از " + DATA.items.length + "."
    : SP('warn') + " هنوز کلیدی نیست. تا وقتی نباشد، رمزِ فراموش‌شدهٔ دیتای شخصی هیچ راهِ بازگشتی ندارد.";
  document.getElementById("ekGo").textContent = DATA.escrowReady ? "ساختن کلید تازه" : "ساختن کلید";
}

function setupKeys(){
  const au = document.getElementById("auName");
  au.value = ADMIN_USER || "admin";
  document.getElementById("auGo").onclick = async ()=>{
    const user = au.value.trim().toLowerCase();
    if(!user){ say("نام کاربری را بنویسید.", true); return; }
    const r = await api("/admin-user", { method:"POST", body: JSON.stringify({ user }) });
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    ADMIN_USER = r.data.user; au.value = ADMIN_USER;
    say("از این به بعد با <code dir=\"ltr\">" + esc(ADMIN_USER) + "</code> وارد شوید.");
  };

  document.getElementById("apGo").onclick = async ()=>{
    const btn = document.getElementById("apGo");
    const cur = document.getElementById("apCur").value;
    const np = document.getElementById("apNew").value;
    if(np !== document.getElementById("apNew2").value){ say("تکرار رمز نمی‌خواند.", true); return; }
    if(np.length < 10){ say("رمزِ ادمین دست‌کم ۱۰ حرف باشد.", true); return; }

    /* کلیدِ اضطراری پشتِ همین رمز است، پس قبل از عوض‌شدنش باید با
       رمزِ تازه دوباره پیچیده شود — وگرنه پشتِ رمزِ قدیمی جا می‌ماند و
       دیگر هیچ‌وقت باز نمی‌شود.

       بودنِ کلید را از خودِ سرور می‌پرسیم، نه از فهرستی که لحظهٔ باز
       شدنِ صفحه بار شده: اگر کلید را در یک زبانهٔ دیگر ساخته باشید،
       این صفحه از آن بی‌خبر است و کلید پشتِ رمزِ قدیمی جا می‌ماند. */
    let priv;
    const ek = await api("/escrow-key");
    if(ek.ok && ek.data && ek.data.priv){
      btn.disabled = true; btn.textContent = "…";
      try{
        priv = await rewrapEscrowKey(cur, np);
      }catch(ex){
        btn.disabled = false; btn.textContent = "عوض کن";
        say(ex.message || String(ex), true);
        return;
      }
    }

    btn.disabled = true; btn.textContent = "…";
    const r = await api("/password", { method:"POST",
      body: JSON.stringify({ current: cur, password: np, ...(priv ? { priv } : {}) }) });
    btn.disabled = false; btn.textContent = "عوض کن";
    if(!r.ok){ say(r.data.error || "نشد.", true); return; }
    ["apCur","apNew","apNew2"].forEach(i=> document.getElementById(i).value = "");
    say("رمز ادمین عوض شد. بقیهٔ نشست‌ها بسته شدند." +
        (priv ? "<br>کلیدِ اضطراری هم با رمزِ تازه دوباره پیچیده شد." : ""));
  };

  document.getElementById("mgGo").onclick = async ()=>{
    const btn = document.getElementById("mgGo");
    const note = document.getElementById("mgNote");
    const adminPass = document.getElementById("mgAdmin").value;
    const oldPass = document.getElementById("mgOld").value;
    note.textContent = "";
    if(!adminPass || !oldPass){ say("هر دو کادر را پر کنید.", true); return; }
    btn.disabled = true; btn.textContent = "…";
    try{
      /* اگر کلید از قبل با رمزِ ادمین باز شود، همین را می‌گوییم و
         دست به چیزی نمی‌زنیم. */
      const { pkcs8, legacy } = await escrowPkcs8(adminPass, oldPass);
      if(!legacy){
        note.textContent = "این کلید از قبل با رمزِ ادمین باز می‌شود — چیزی برای انتقال نبود.";
      }else{
        const r = await api("/escrow-rewrap", { method:"POST", body: JSON.stringify({
          password: adminPass, priv: await wrapPkcs8(pkcs8, adminPass) })});
        if(!r.ok) throw new Error(r.data.error || "ذخیره نشد.");
        note.textContent = "✅ منتقل شد. از این به بعد همان رمزِ ورودِ ادمین کافی است.";
        say("کلیدِ اضطراری به رمزِ ادمین منتقل شد.");
      }
      document.getElementById("mgAdmin").value = "";
      document.getElementById("mgOld").value = "";
    }catch(ex){ say(ex.message || String(ex), true); }
    btn.disabled = false; btn.textContent = "انتقال بده";
  };

  document.getElementById("ekGo").onclick = async ()=>{
    const pass = document.getElementById("ekPass").value;
    if(!pass){ say("رمزِ ادمین را بزنید.", true); return; }
    /* اول از سرور می‌پرسیم رمز درست است یا نه. اگر نپرسیم، یک اشتباهِ
       تایپی کلیدی می‌سازد که هیچ‌وقت باز نمی‌شود. */
    const v = await api("/verify-password", { method:"POST", body: JSON.stringify({ password: pass }) });
    if(!v.ok){ say(v.data.error || "رمز ادمین درست نیست.", true); return; }
    if(DATA.escrowReady && !confirm(
        "کلیدِ تازه جایگزینِ کلیدِ فعلی می‌شود.\n\n" +
        "• بسته‌هایی که با کلیدِ قبلی پیچیده شده‌اند دیگر باز نمی‌شوند و " +
        "همین‌جا برداشته می‌شوند.\n" +
        "• دیتای شخصیِ هیچ کاربری از دست نمی‌رود؛ رمزِ خودش مثل قبل بازش می‌کند.\n" +
        "• دسترسیِ اضطراریِ شما خودش برمی‌گردد: دفعهٔ بعد که هر کاربر " +
        "صندوقش را باز کند، مرورگرش پاکتِ تازه می‌سپارد.\n\nادامه بدهم؟")) return;

    const btn = document.getElementById("ekGo");
    btn.disabled = true; btn.textContent = "در حال ساختن…";
    try{
      const pair = await crypto.subtle.generateKey(
        { name:"RSA-OAEP", modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:"SHA-256" },
        true, ["encrypt","decrypt"]);
      const pub = await crypto.subtle.exportKey("jwk", pair.publicKey);
      const pkcs8 = await crypto.subtle.exportKey("pkcs8", pair.privateKey);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await keyFrom(pass, salt, ["encrypt"]);
      const cipher = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, key, pkcs8);
      const r = await api("/escrow-key", { method:"POST", body: JSON.stringify({
        pub, priv: { salt: b64(salt), iv: b64(iv), cipher: b64(cipher) },
        replace: !!DATA.escrowReady
      })});
      if(!r.ok) throw new Error(r.data.error || "ذخیره نشد.");
      document.getElementById("ekPass").value = "";
      const dropped = Number(r.data.dropped || 0);
      say("کلید ساخته و ذخیره شد. از این به بعد با همین رمزِ ادمین باز می‌شود." +
        (dropped
          ? "<br>" + fa(dropped) + " پاکتِ قدیمی که با کلیدِ قبلی پیچیده شده بود برداشته شد. " +
            "هر کاربر دفعهٔ بعد که صندوقش را باز کند، پاکتِ تازه‌اش خودش می‌نشیند."
          : ""));
      loadPlanners();
    }catch(ex){ say(ex.message || String(ex), true); }
    btn.disabled = false;
    renderEscrowState();
  };
}

/* ==========================================================================
   گزارش
   نمودارها با همین div و CSS ساخته می‌شوند، نه کتابخانهٔ بیرونی: این
   صفحه نباید برای نشان دادنِ چهار میله منتظرِ اینترنت بماند.
   ========================================================================== */
let REPORT = null;

/* رنگِ هویتِ هر نوع. جای ثابتی دارد و با فیلتر عوض نمی‌شود. */
const KIND_COLOR = { it:"var(--s-it)", fin:"var(--s-fin)", gen:"var(--s-gen)" };

function kb(n){
  if(!n) return "۰";
  if(n < 1024) return fa(n) + " بایت";
  if(n < 1024*1024) return fa((n/1024).toFixed(1)) + " کیلوبایت";
  return fa((n/1024/1024).toFixed(2)) + " مگابایت";
}
function daysAgo(ms, now){ return ms ? Math.floor((now - ms) / 86400000) : null; }
function agoText(ms, now){
  if(!ms) return "هرگز";
  const d = daysAgo(ms, now);
  if(d <= 0) return "امروز";
  if(d === 1) return "دیروز";
  if(d < 30) return fa(d) + " روز پیش";
  if(d < 365) return fa(Math.floor(d/30)) + " ماه پیش";
  return fa(Math.floor(d/365)) + " سال پیش";
}
function faDate(ms){
  try{ return new Intl.DateTimeFormat("fa-IR-u-ca-persian",
    {month:"long", day:"numeric"}).format(new Date(ms)); }
  catch(e){ return ""; }
}

async function loadReport(){
  const r = await api("/report");
  if(!r.ok){ say(r.data.error || "گزارش نیامد.", true); return; }
  REPORT = r.data;
  renderMix(); renderSize(); renderActivity(); renderReportTable();
}

/* ترکیب: یک میلهٔ افقی با برچسبِ مستقیم. برای چهار پنج کارتابل، نمودار
   دایره‌ای بیشتر تزئین است تا اطلاعات. */
function renderMix(){
  const el = document.getElementById("rMix");
  const items = REPORT.planners;
  const total = items.length || 1;
  const seen = DATA.kinds.map(k=>({ id:k.id, label:k.label,
    n: items.filter(p=>p.kind===k.id).length })).filter(k=>k.n > 0);
  if(!seen.length){ el.innerHTML = `<p class="chart-empty">کارتابلی نیست.</p>`; return; }
  el.innerHTML =
    `<div class="mix">${seen.map(k=>
      `<i style="width:${(k.n/total*100).toFixed(2)}%;background:${KIND_COLOR[k.id]||'var(--bar)'}"
          title="${esc(k.label)}: ${fa(k.n)}"></i>`).join("")}</div>
     <div class="legend">${seen.map(k=>
      `<b style="--c:${KIND_COLOR[k.id]||'var(--bar)'}">${esc(k.label)}
        <span class="v">${fa(k.n)}</span></b>`).join("")}</div>`;
}

/* حجم داده: اندازه است نه هویت، پس یک رنگ بس است. */
function renderSize(){
  const el = document.getElementById("rSize");
  const items = REPORT.planners.slice().sort((a,b)=> b.bytes - a.bytes);
  if(!items.length || !items[0].bytes){
    el.innerHTML = `<p class="chart-empty">هنوز داده‌ای ذخیره نشده.</p>`; return; }
  const max = items[0].bytes || 1;
  el.innerHTML = `<div class="bars">${items.map(p=>`
    <div class="bar-row">
      <span class="nm" title="${esc(p.name)}">${esc(p.name)}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${
        Math.max(2, p.bytes/max*100).toFixed(1)}%"></span></span>
      <span class="v">${kb(p.bytes)}</span>
    </div>`).join("")}</div>`;
}

function renderActivity(){
  const el = document.getElementById("rAct");
  const a = REPORT.activity || [];
  if(!a.length || !a.some(d=>d.n)){
    el.innerHTML = `<p class="chart-empty">در سی روز گذشته کاری در پنل انجام نشده.</p>`; return; }
  const max = Math.max(...a.map(d=>d.n), 1);
  el.innerHTML = `
    <div class="cols">${a.map(d=>`
      <span class="col${d.n?'':' zero'}" style="height:${d.n? Math.max(6, d.n/max*100) : 2}%"
        title="${esc(faDate(d.at))} — ${fa(d.n)} کار"></span>`).join("")}</div>
    <div class="cols-x"><span>${esc(faDate(a[0].at))}</span>
      <span>${esc(faDate(a[a.length-1].at))}</span></div>`;
}

/* وضعیت — رنگ به‌تنهایی حرف نمی‌زند؛ نشانه و نوشته هم کنارش هست. */
function backupChip(b, now){
  if(!b || !b.at) return `<span class="chip chip-none">— بی‌سابقه</span>`;
  if(b.ok === false) return `<span class="chip chip-bad" title="${esc(b.error||"")}">✕ نرفت</span>`;
  /* رفت، ولی نه به همهٔ ربات‌ها. تا امروز این حالت همان «✓ رفت»ِ سبز
     را می‌گرفت، پس از این جدول هیچ‌وقت معلوم نمی‌شد که یک کانال
     ماه‌ها است چیزی نمی‌گیرد. */
  if((b.failed || []).length)
    return `<span class="chip chip-warn" title="${esc("نرسید به: " + (b.failed||[]).join(" / "))}">! ناقص</span>`;
  const d = daysAgo(b.at, now);
  if(d > 2) return `<span class="chip chip-warn">! ${esc(agoText(b.at, now))}</span>`;
  return `<span class="chip chip-ok">✓ ${esc(agoText(b.at, now))}</span>`;
}

function renderReportTable(){
  const now = REPORT.now;
  document.getElementById("rTable").innerHTML = `
    <div class="tbl"><table>
      <thead><tr>
        <th>کارتابل</th><th>نوع</th><th>وضعیت</th><th>حجم</th>
        <th>نسخه</th><th>آخرین ذخیره</th><th>آخرین ورود</th><th>پشتیبان</th>
      </tr></thead>
      <tbody>${REPORT.planners.map(p=>`<tr>
        <td>${esc(p.name)}</td>
        <td><span class="pill pill-${esc(p.kind)}">${esc(kindLabel(p.kind))}</span></td>
        <td>${p.disabled
          ? `<span class="chip chip-warn">⏸ غیرفعال</span>`
          : p.expired
            ? `<span class="chip chip-warn"><svg class="st-ic ic-clock" aria-hidden="true"><use href="#i-clock"></use></svg> مهلت تمام</span>`
            : `<span class="chip chip-ok">✓ فعال</span>`}</td>
        <td>${kb(p.bytes)}</td>
        <td>${fa(p.rev)}${p.snapshots ? ` <span style="color:var(--ink-faint)">(${
          fa(p.snapshots)} عکس)</span>` : ``}</td>
        <td>${esc(agoText(p.updated, now))}</td>
        <td>${esc(agoText(p.lastLogin, now))}</td>
        <td>${backupChip(p.lastBackup, now)}</td>
      </tr>`).join("")}</tbody>
    </table></div>`;
}

/* ---------- سیاهه ---------- */
async function loadLog(){
  const r = await api("/log");
  const items = (r.data && r.data.items) || [];
  const WHAT = { login:"ورود ادمین", create:"ساختن کارتابل", update:"ویرایش",
    delete:"حذف", password:"رمز ورود", "vault-password":"رمز دیتای شخصی",
    "admin-password":"رمز ادمین", "escrow-key":"کلید اضطراری",
    "send-creds":"ارسال مشخصات" };
  document.getElementById("logBody").innerHTML = items.length
    ? `<div class="tbl"><table><thead><tr><th>زمان</th><th>کار</th><th>کارتابل</th><th>توضیح</th></tr></thead>
       <tbody>${items.map(i=>`<tr>
         <td>${esc(faDateTime(i.at))}</td>
         <td>${esc(WHAT[i.what] || i.what)}</td>
         <td class="ltr">${esc(i.slug || "—")}</td>
         <td class="ltr">${esc(i.note || "")}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="hint">هنوز چیزی ثبت نشده.</p>`;
}
</script>
<script>
{{PART:fadigits}}
{{PART:plural}}
{{PART:datepick}}
{{PART:updown}}
/* دسترس‌پذیریِ پنجره‌ها: تلهٔ فوکوس، برگشتِ فوکوس، و aria-modal.
   این لایه از اول در هر دو کارتابل بود و پنل جا مانده بود — همان
   الگویی که مانیفست و رنگِ نوار هم گرفتارش شدند.
   کامنتِ جاوااسکریپت، نه HTML: این‌جا داخلِ <script> است و بارِ اول
   با <!-- نوشتمش و کلِ اسکریپتِ پنل را خواباند. */
{{PART:a11y}}
</script>
</body>
</html>
