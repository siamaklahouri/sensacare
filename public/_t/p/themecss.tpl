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

/* ==================== ستونِ کنار، سرمه‌ای ====================
   نسخهٔ پررنگ‌ترِ همان ستون: زمینهٔ سرمه‌ایِ رنگِ برند و آیکن‌ها و
   نوشته‌های روشن. چشم اول «کجا هستم» را از همین ستون می‌گیرد و
   یک ستونِ تیره این را بی‌کمکِ خط و سایه می‌گوید.

   فقط روی صفحهٔ بزرگ: روی گوشی این ستون یک کشویی است که از بالای
   محتوا باز می‌شود و تیره‌کردنش آن‌جا یک تختهٔ سیاهِ نصفِ صفحه
   می‌سازد. */
@media (min-width:761px){
  .sidebar{
    background:linear-gradient(180deg, #0D2847 0%, #143B66 55%, #103054 100%);
    border-left:1px solid rgba(255,255,255,.06);
    box-shadow:inset 1px 0 0 rgba(255,255,255,.07), 0 0 40px rgba(11,37,69,.18);
  }
  .sidebar .nav-label{ color:rgba(255,255,255,.48); }
  .sidebar .nav-label::after{
    background:linear-gradient(90deg, rgba(255,255,255,.22), transparent);
  }

  .sidebar .nav-list .navbtn{ color:rgba(255,255,255,.82); }
  .sidebar .nav-list .navbtn:hover{ background:rgba(255,255,255,.07); color:#fff; }
  .sidebar .nav-list .navbtn.active{
    background:linear-gradient(90deg, rgba(255,255,255,.16), rgba(255,255,255,.05) 72%, transparent);
    color:#fff;
  }

  /* چیپِ آیکن: رنگِ هر بخش سرِ جایش می‌مانَد، ولی روی زمینهٔ تیره
     ساخته می‌شود نه روی سفید — وگرنه بیست‌ویک لکهٔ سفیدِ روشن
     می‌شد. */
  .sidebar .nav-list .navbtn .ic{
    background:color-mix(in srgb, var(--nv) 34%, rgba(255,255,255,.10));
    box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--nv) 45%, rgba(255,255,255,.14));
  }
  .sidebar .nav-list .navbtn:hover .ic{
    background:color-mix(in srgb, var(--nv) 48%, rgba(255,255,255,.14));
    box-shadow:inset 0 0 0 1.5px color-mix(in srgb, var(--nv) 70%, rgba(255,255,255,.2));
  }
  .sidebar .nav-list .navbtn.active .ic{
    background:color-mix(in srgb, var(--nv) 58%, rgba(255,255,255,.16));
    box-shadow:inset 0 0 0 1.5px color-mix(in srgb, var(--nv) 85%, rgba(255,255,255,.25));
  }
  .sidebar .nav-list .navbtn.active::before{ box-shadow:0 0 12px rgba(255,255,255,.35); }

  /* بخشی که ادمین بسته است، روی تیره هم باید «خاموش» به نظر برسد. */
  .sidebar .nav-list .navbtn[disabled],
  .sidebar .nav-list .navbtn.is-off{ color:rgba(255,255,255,.35); }

  .sidebar .nav-list::-webkit-scrollbar-thumb{ background:rgba(255,255,255,.18); }
  .sidebar .nav-list{ scrollbar-color:rgba(255,255,255,.18) transparent; }

  /* خطِ جداکنندهٔ بخشِ قفل‌دار روی تیره سفیدِ تند می‌شد. */
  .sidebar .navbtn-lock{ border-top-color:rgba(255,255,255,.14); }

  /* پایینِ ستون: همان سه دکمه، روشن روی تیره. */
  .sidebar .sidebar-foot{ border-top:1px solid rgba(255,255,255,.10); }
  .sidebar .sidebar-foot .save-hint{ color:rgba(255,255,255,.55); }
  .sidebar .sidebar-foot .btn{
    background:rgba(255,255,255,.08); border-color:rgba(255,255,255,.16);
    color:rgba(255,255,255,.88);
  }
  .sidebar .sidebar-foot .btn:hover{
    background:rgba(255,255,255,.15); border-color:rgba(255,255,255,.3); color:#fff;
  }

  /* محوشدگیِ «پایین‌تر هم چیزی هست» روی تیره، سفید نباشد. */
  .sidebar .nav-list.more-bottom{
    -webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 34px), transparent);
    mask-image:linear-gradient(180deg,#000 calc(100% - 34px), transparent);
  }
}
