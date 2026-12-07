/* ==================== پوستهٔ مشترکِ کارتابل‌ها ====================
   یک قالب نیست، دوتاست: فنی و مالی. تا دیروز هر کدام پوستهٔ خودش را
   داشت و با هر دست‌کاری کمی از آن یکی دور می‌شد — گوشهٔ کارت ۱۴ در
   برابر ۱۲، زمینهٔ طیف‌دار در برابر خاکستریِ تخت، عددِ رنگی در برابر
   عددِ مشکی. نتیجه این شد که دو کارتابلِ یک سازمان، دو جور به نظر
   می‌رسیدند.

   این فایل حرفِ آخر را می‌زند. در هر دو قالب، بعد از CSSِ خودشان بار
   می‌شود، پس هر چه این‌جا هست بر هر چه آن‌جا بود می‌چربد. اضافه کردنِ
   یک قالبِ سوم هم دیگر یعنی همین یک خط، نه کپیِ هشتصد خط.

   عمداً فقط ستون‌فقراتِ دیداری این‌جاست — زمینه، کارت، دکمه، سرِ
   جدول، ستونِ کنار. چیزهایی که مالِ یک بخشِ خاص‌اند (تقویمِ روز،
   جدولِ بازدیدِ شرکت‌ها، صندوقِ شخصی) در قالبِ خودشان می‌مانند. */

/* اندازه‌ها به حالتِ رنگ کاری ندارند. */
:root{
  --radius:14px;
  --radius-sm:10px;
}

/* ولی رنگ‌ها دارند — و این‌جا یک تله هست که یک بار افتادم تویش.
   پالتِ تاریک در navcss زیرِ «[data-theme="dark"]» نوشته شده، که
   هم‌وزنِ «:root» است. چون این فایل آخر بار می‌شود، یک «:root»ِ ساده
   در حالتِ تاریک هم می‌بُرد و رنگِ روشن را روی صفحهٔ تاریک می‌نشاند.

   «:not([data-theme="dark"])» دو کار می‌کند: در حالتِ روشن از «:root»ِ
   خودِ قالب‌ها سنگین‌تر است، و در حالتِ تاریک اصلاً نمی‌گیرد. */
:root:not([data-theme="dark"]){
  --card-border:#E1E7EC;
  --line:#DCE3E9;
  --paper:#EEF2F6;
  --paper-deep:#E2E8EE;
  --shadow:0 1px 2px rgba(11,37,69,.05), 0 6px 18px rgba(11,37,69,.06);
  --shadow-lg:0 4px 12px rgba(11,37,69,.08), 0 18px 40px rgba(11,37,69,.10);
}

/* زمینه: دو هالهٔ خیلی کم‌رنگ روی کاغذ. تختیِ خاکستری همان چیزی بود
   که کارتابل مالی را خشک‌تر نشان می‌داد. */
body{
  background:
    radial-gradient(1200px 500px at 100% -5%, rgba(14,139,139,.06), transparent 60%),
    radial-gradient(1000px 480px at -10% 0%, rgba(91,62,140,.05), transparent 55%),
    var(--paper);
  background-attachment:fixed;
  -webkit-font-smoothing:antialiased;
}

.panel{
  border-radius:var(--radius);
  box-shadow:var(--shadow);
  transition:box-shadow .2s, transform .2s;
}
.panel:hover{ box-shadow:var(--shadow-lg); transform:translateY(-1px); }

/* کارتِ عدد. نوارِ رنگی بالای کارت می‌نشیند نه کنارش، و خودِ عدد رنگ
   می‌گیرد — در یک ردیفِ شش‌تایی، همین است که می‌گذارد چشم بی‌خواندن
   بفهمد کدام کارت کدام است. */
.stat{
  border-radius:var(--radius);
  padding:15px 16px 16px;
  box-shadow:0 1px 2px rgba(11,37,69,.04), 0 6px 18px rgba(11,37,69,.06);
  transition:transform .18s, box-shadow .18s;
}
/* قالبِ مالی این نوار را با inset-inline-start و width:3px کنارِ کارت
   می‌گذاشت. هر چهار طرف صریح نوشته می‌شوند تا هیچ‌کدام از آن مقدارها
   جا نماند — یک بار «right:auto» ماند و نوار صفرعرض شد. */
.stat::before{
  content:""; position:absolute;
  top:0; right:0; left:0; bottom:auto;
  width:auto; height:3px;
  background:var(--tone, var(--accent, var(--brass)));
}
.stat:hover{
  transform:translateY(-2px);
  box-shadow:0 2px 6px rgba(11,37,69,.06), 0 14px 30px rgba(11,37,69,.10);
}
/* دو قالب، دو جور نام‌گذاری: فنی «lbl/val/sub» و مالی «stat-lbl/…».
   هر دو این‌جا یک شکل می‌شوند، بی‌آنکه لازم باشد مارک‌آپِ ده‌ها جای
   کارتابلِ مالی عوض شود. */
/* سرِ کارت: یک ردیف، آیکن و برچسب کنارِ هم. تعریفش تا امروز فقط در
   کارتابلِ مالی بود؛ در کارتابلِ فنی آیکن و برچسب زیرِ هم می‌افتادند و
   همان کارت ۴۵ پیکسل بلندتر از بقیه می‌شد — همان «بعضی بخش‌ها
   بزرگ‌ترند». */
.stat-head{ display:flex; align-items:center; gap:8px; }
.stat-ic{
  width:24px; height:24px; flex:none; border-radius:8px;
  display:grid; place-items:center; font-size:14px; line-height:1;
  background:var(--tint, var(--brass-bg));
}

.stat .lbl, .stat-lbl{
  font-size:12px; font-weight:600; color:var(--ink-soft);
  display:flex; align-items:center; gap:6px;
}
/* کارتِ خنثی.

   رنگ روی این کارت‌ها معنایی ندارد: «کل وظایف ماه» و «کل مطالبات باز»
   شمارش‌اند، نه وضعیت. وقتی شش کارت شش رنگِ مختلف داشته باشند، چشم
   نمی‌داند اول کجا را ببیند و رنگ از حرف زدن می‌افتد. پس رنگ فقط
   جایی می‌ماند که چیزی می‌گوید: سبزِ «انجام شد» و قرمزِ «معطل است».

   این‌جا در شیوه‌نامهٔ مشترک است، نه در یکی از دو قالب: اگر فقط یکی
   عوض می‌شد، دو کارتابل دو جور می‌شدند — همان چیزی که آزمونِ پوسته
   برای گرفتنش نوشته شده. */
.stat.plain{ --tone:var(--card-border); --accent:var(--card-border); }
.stat.plain .val, .stat.plain .stat-val{ color:var(--ink); }
/* ---------- رنگِ کارتِ خلاصه ----------
   نوارِ سه‌پیکسلیِ بالای کارت یک چسبِ تخت بود: روی کارتِ خنثا یک خطِ
   خاکستریِ بی‌معنا، و روی کارتِ سبز و قرمز یک تکه رنگِ سیر که از
   بقیهٔ صفحه جدا می‌افتاد. سه تغییر، بی‌آن‌که هندسه عوض شود (دو
   کارتابل باید مو‌به‌مو یکی بمانند):
     یک) نوار گرادیان می‌شود و در انتها محو — از لبه شروع می‌کند و
         می‌رود، نه این‌که مثل برچسب بچسبد.
     دو) کارتِ خنثا نوارش تا حدِ یک خطِ کاغذی کم‌رنگ می‌شود.
     سه) رنگ می‌رود روی لوحِ آیکن، همان‌جا که چشم شروع می‌کند —
         همان زبانِ چیپِ نوارِ کنار. */
.stat{ --pl:var(--ink-faint); }
.stat.green, .stat.is-clear{ --pl:#1E7A4A; }
.stat.red,   .stat.is-alert{ --pl:#A6222B; }
.stat.amber{ --pl:#B5791B; }
.stat.teal{  --pl:#0A8F88; }
:root[data-theme="dark"] .stat.green, :root[data-theme="dark"] .stat.is-clear{ --pl:#5FB07E; }
:root[data-theme="dark"] .stat.red,   :root[data-theme="dark"] .stat.is-alert{ --pl:#E8737C; }
:root[data-theme="dark"] .stat.amber{ --pl:#DFA94F; }
:root[data-theme="dark"] .stat.teal{  --pl:#1FA298; }
/* کارتِ «آسوده»/«هشدار» تا حالا --tone نداشت، پس نوارِ بالایش
   رنگِ برند می‌گرفت: لوحِ آیکن سبز بود و نوار آبی — دو حرفِ مختلف
   روی یک کارت. حالا هر دو از یک متغیر می‌آیند. */
.stat.is-clear, .stat.is-alert{ --tone:var(--pl); }

.stat::before{
  /* «to left» و نه 90deg: صفحه راست‌به‌چپ است و نوار باید از لبهٔ
     شروعِ کارت — سمتِ راست — بیاید و برود، نه برعکس. */
  background:linear-gradient(to left,
    var(--tone, var(--brass)),
    color-mix(in srgb, var(--tone, var(--brass)) 30%, transparent) 78%,
    transparent);
}
/* کارتِ بی‌رنگ هم باید نوارش دیده شود. پیش از این ۳۰٪ِ «ink-faint»
   روی سفید بود — یعنی سه پیکسل که در CSS وجود داشت و روی صفحه نه.
   نواری که دیده نمی‌شود یا باید خوانا شود یا باید برداشته شود. */
.stat.plain::before{
  background:linear-gradient(to left,
    color-mix(in srgb, var(--ink-faint) 88%, transparent),
    color-mix(in srgb, var(--ink-faint) 34%, transparent) 72%,
    transparent);
}

  /* قلمِ همهٔ نشانه‌ها یک‌جا. این‌ها داخلِ <use> کپی می‌شوند و انتخابگرِ
     CSS به درونِ آن کپی نمی‌رسد — ولی ویژگی‌های ارث‌بر (fill و stroke)
     می‌رسند. پس به‌جای نوشتنِ پنج صفت روی دویست‌وپنجاه شکل در نقشِ
     آیکن‌ها، یک بار این‌جا نوشته می‌شود؛ نقش نصف شد.
     (شکلِ پُر صفتِ خودش را دارد و بر ارث می‌چربد.) */
  svg:has(> use){
    fill:none; stroke:currentColor; stroke-width:1.6;
    stroke-linecap:round; stroke-linejoin:round;
  }

/* آیکنِ برداریِ روی کارت‌ها، هم‌اندازه در هر دو قالب */
.stat .lbl svg.st-ic, .stat-head svg.st-ic, .stat-ic svg.st-ic{
  /* دقیقاً ۲۴، نه ۲۵: بخش‌های دیگر آیکن را داخلِ «.stat-ic»ِ
     ۲۴پیکسلی دارند و این‌جا داخلِ خودِ برچسب است. یک پیکسل اختلاف،
     کارتِ داشبورد را ۱۲۳ می‌کرد و بقیه ۱۲۲ — و ردیفِ کارت‌ها با
     رفتن از بخشی به بخشِ دیگر یک پله بالا و پایین می‌پرید. */
  width:24px; height:24px; flex:0 0 24px;
  box-sizing:border-box; padding:4.5px; border-radius:8px;
  opacity:1; color:var(--pl);
  background:color-mix(in srgb, var(--pl) 12%, var(--white));
  box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--pl) 26%, transparent);
}
/* اندازهٔ پیش‌فرضِ هر آیکنِ اسپرایت، هرجا که باشد: svg بی‌قاعده
   سیصد در صد و پنجاه رندر می‌شود. */
svg.st-ic{ width:15px; height:15px; flex:0 0 auto; vertical-align:-2px; }

/* آیکنِ عنوانِ نمودار و برچسبِ گروهِ داشبورد — همان اسپرایتِ نوار،
   تا در یک صفحه دو زبانِ تصویری کنار هم ننشیند. */
svg.h-ic{
  width:16px; height:16px; flex:0 0 16px; vertical-align:-3px;
  opacity:.68; color:currentColor;
}
h3 svg.h-ic{ margin-inline-end:5px; }
.dgl-ic svg.h-ic{ opacity:1; vertical-align:-2px; }

.stat .val, .stat-val{
  font-family:var(--font-display); font-size:30px; font-weight:700;
  margin-top:7px; line-height:1.25;
  color:var(--tone, var(--accent, var(--brass)));
}
.stat .sub, .stat-sub{
  font-size:11.5px; font-weight:600; color:var(--ink-faint); margin-top:2px;
}
/* یک قد برای همهٔ کارت‌ها. بعضی کارت‌ها زیرنویس دارند و بعضی نه، و
   همین باعث می‌شد با جابه‌جا شدن بینِ بخش‌ها، ردیفِ کارت‌ها هر بار
   یک اندازهٔ دیگر به نظر برسد. */
.cards .stat{
  min-height:122px; display:flex; flex-direction:column; justify-content:center;
}
/* کارتِ هشدار همچنان قرمز می‌ماند: آن‌جا رنگ، تزیین نیست. */
.stat.is-alert .stat-val{ color:var(--bad-ink); }

.section-title{ font-size:21px; font-weight:700; padding-right:15px; }
.section-title::before{
  content:""; position:absolute; right:0; top:2px; bottom:2px;
  width:5px; border-radius:3px;
  background:linear-gradient(180deg,var(--brass),var(--brass-deep));
  box-shadow:0 2px 8px rgba(14,139,139,.35);
}
.section-sub{ color:var(--ink-faint); font-size:12.5px; margin-bottom:18px; }

.btn{
  font-weight:700; font-size:12.8px; border-radius:10px;
  transition:transform .12s, box-shadow .15s, background .15s, border-color .15s, color .15s;
}
.btn:active{ transform:translateY(1px); }
.btn-brass{
  background:linear-gradient(135deg,var(--brass),var(--brass-deep));
  color:#fff; box-shadow:0 3px 10px rgba(14,139,139,.30);
}
.btn-brass:hover{ box-shadow:0 6px 16px rgba(14,139,139,.42); transform:translateY(-1px); }

.topbar{ height:70px; }
.sidebar{
  width:216px; flex:0 0 216px; padding:22px 14px; top:70px;
  height:calc(100vh - 70px);
  border-left:1px solid rgba(11,37,69,.07);
  background:linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.15));
  backdrop-filter:blur(4px);
}
.content{ padding:26px 30px 60px; }

/* دکمه‌های ستونِ کنار. قالبِ مالی گوشهٔ ۹ و قلمِ ۱۳ داشت در برابرِ ۱۱
   و ۱۳٫۶ — کوچک به نظر می‌رسد، ولی این‌ها تمامِ چیزی‌اند که کاربر در
   هر صفحه می‌بیند. */
/* قلم یک پله کوچک‌تر از پیش.

   گزارش شد که نوار «قشنگ نیست». علتش نامِ بلندِ بخش‌ها بود:
   «سررسید اسناد دریافتنی از مشتری» در ستونی به پهنای ۲۲۰ پیکسل سه
   خط می‌شد و ستون شلوغ به نظر می‌رسید. با یک پله کوچک‌تر، همان نام
   در دو خط می‌نشیند و خوانایی‌اش هم کم نمی‌شود. */
/* آیکن‌ها کوچک بودند و ستون تخت به نظر می‌رسید: چیپِ بیست‌پیکسلی
   با شکلکِ پانزده‌پیکسلی، از دو متر آن‌طرف‌تر فقط یک لکهٔ رنگ بود.
   حالا چیپ بیست‌وشش و شکلک شانزده‌ونیم است — یک‌سوم بزرگ‌تر — و
   ردیف‌ها هم کمی بازتر. بیشتر از این نمی‌شود: فهرست بیست‌ویک بخش
   دارد و روی لپ‌تاپ باید جا شود. */
.navbtn{
  gap:10px; font-size:12.8px; font-weight:600; line-height:1.45;
  padding:8px 10px; border-radius:12px; margin-bottom:2px;
}
.navbtn .ic{
  font-size:16.5px; width:26px; height:26px; flex:0 0 26px;
  display:flex; align-items:center; justify-content:center;
}
.navbtn.active{ font-weight:700; }

/* سرِ ستون: پیش از این یک کلمهٔ خاکستریِ تنها بود. */
.nav-label{
  display:flex; align-items:center; gap:8px;
  font-size:10px; font-weight:700; letter-spacing:1px;
  color:var(--ink-faint); padding:0 10px; margin-bottom:10px;
}
.nav-label::after{
  content:""; flex:1 1 auto; height:1px;
  background:linear-gradient(90deg, var(--card-border), transparent);
}

/* شش کارت باید در یک ردیف جا شوند، نه چهار تا و دو تا زیرش. */
.cards{ grid-template-columns:repeat(auto-fit, minmax(148px,1fr)); }

/* قابِ جدول: قالبِ مالی نه قاب داشت نه سایه نه زمینه، پس جدول‌هایش
   روی کاغذ شناور بودند به‌جای اینکه داخلِ یک کارت بنشینند. */
.tbl-wrap{
  border-radius:var(--radius);
  border:1px solid var(--card-border);
  box-shadow:var(--shadow);
  background:var(--white);
}
thead th{ padding:10px 6px; letter-spacing:.2px; }

/* ==================== جلوهٔ کلیِ صفحه ====================
   بازخورد: «نمای کل خیلی ساده است». چهار چیزِ کوچک، نه یک پوستهٔ
   تازه — پوستهٔ تازه یعنی هر بخش را دوباره باید سنجید. */

/* یک) نوارِ بالا خطِ پایینش یک خاکستریِ تخت بود. حالا همان خط از
   رنگِ برند محو می‌شود و صفحه از همان‌جا شروع می‌شود. */
.topbar{ position:sticky; }
.topbar::after{
  content:""; position:absolute; inset:auto 0 -1px 0; height:2px;
  background:linear-gradient(90deg,
    transparent, color-mix(in srgb, var(--brass) 45%, transparent) 30%,
    color-mix(in srgb, var(--brass-deep, var(--brass)) 35%, transparent) 70%, transparent);
  opacity:.75; pointer-events:none;
}

/* دو) ستونِ کنار از کاغذ جدا می‌شود: یک گرادیانِ ملایم و لبه‌ای که
   دیده می‌شود، نه یک سفیدِ نیمه‌شفاف روی سفید. */
.sidebar{
  background:
    linear-gradient(180deg, rgba(255,255,255,.72), rgba(255,255,255,.28) 55%, rgba(255,255,255,.10));
  box-shadow:inset 1px 0 0 rgba(255,255,255,.6);
}

/* سه) کارت‌ها و قاب‌ها: نوارِ رنگیِ بالای کارت از قبل بود، ولی
   سایه‌شان یک‌دست و بی‌عمق. با بردنِ موس، کارت کمی بالا می‌آید —
   همان کاری که دکمه‌ها می‌کنند. */
.panel{ transition:box-shadow .18s, transform .18s, border-color .18s; }
.panel:hover{
  box-shadow:0 2px 6px rgba(11,37,69,.05), 0 16px 34px rgba(11,37,69,.09);
  border-color:color-mix(in srgb, var(--brass) 22%, var(--card-border));
}
.panel h3{
  display:flex; align-items:center; gap:8px;
}

/* چهار) عنوانِ هر بخش کمی بزرگ‌تر و خطِ کنارش بلندتر — سرِ صفحه
   باید از خودِ صفحه جدا دیده شود. */
.section-title{ font-size:21.5px; letter-spacing:-.2px; }

/* پنج) سرخطِ گروه‌های داشبورد: خطِ زیرش یک خاکستریِ تخت بود که
   تا تهِ صفحه می‌رفت. حالا از رنگِ همان گروه شروع می‌شود و محو
   می‌شود — همان نشانه‌ای که ستونِ کنار هم دارد. */
.dash-group-label{
  border-bottom:none; position:relative; padding-bottom:9px;
}
.dash-group-label::after{
  content:""; position:absolute; inset:auto 0 0 0; height:1.5px; border-radius:2px;
  background:linear-gradient(90deg,
    color-mix(in srgb, var(--dgl-bg, var(--brass-bg)) 90%, var(--brass) 30%),
    var(--card-border) 38%, transparent);
}

/* شش) سرِ هر قاب: خطِ زیرِ عنوان هم همین‌طور محو می‌شود، تا قاب
   مثل یک جعبهٔ خط‌کشی‌شده به نظر نرسد. */
.panel h3{ position:relative; padding-bottom:10px; }
.panel h3::after{
  content:""; position:absolute; inset:auto 0 0 0; height:1px;
  background:linear-gradient(90deg, var(--card-border), transparent 85%);
}
