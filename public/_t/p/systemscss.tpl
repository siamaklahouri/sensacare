  /* ---------- سیستم‌ها ---------- */
  .sy-bar{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px; }
  .sy-bar input{
    flex:1 1 220px; max-width:320px; font-family:inherit; font-size:12.5px;
    padding:7px 12px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .sy-bar input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .sy-count{ font-size:11.5px; color:var(--ink-faint); }

  .sy-no{ color:var(--ink-faint); font-size:11.5px; width:26px; }
  /* وسط‌چین: ستون‌ها کوتاه و هم‌اندازه‌اند (یوزر، آی‌پی، رم) و
     راست‌چینِ فارسی کنارِ چپ‌چینِ لاتین، جدول را پلکانی می‌کرد. */
  .sy-in{
    width:100%; font-family:inherit; font-size:12px; color:var(--ink);
    padding:5px 7px; border:1px solid transparent; border-radius:8px;
    background:transparent; text-align:center;
  }
  .sy-in:hover{ border-color:var(--card-border); }
  .sy-in:focus{ outline:none; border-color:var(--brass); background:var(--white); }
  .sy-in::placeholder{ color:var(--ink-faint); opacity:.65; }
  /* مقدارِ تکراری: خودِ خانه می‌گوید، نه یک گزارشِ جدا. */
  .sy-in.is-dup{
    border-color:var(--red-ink,#A6222B); background:var(--red-bg);
    color:var(--red-ink,#A6222B); font-weight:700;
  }
  .sy-in[data-ascii]{ direction:ltr; text-align:center; }
  /* جدول عرضِ طبیعیِ خودش را می‌گیرد، نه این‌که در قاب فشرده شود.
     بی این، پهنایی که از روی محتوا حساب می‌شود بی‌اثر بود: مرورگر
     همه را به نسبت کوچک می‌کرد و آی‌پی و ایمیل باز هم بریده
     می‌شدند. حالا ستونِ کوتاه کوتاه می‌ماند و بلند جا می‌گیرد؛ اگر
     جمعشان از قاب بیشتر شد، قاب افقی اسکرول می‌شود — همان کاری که
     جدول‌های پهنِ دیگرِ همین برنامه می‌کنند، با همان سایهٔ لبه. */
  #view-systems .tbl-wrap table{ table-layout:fixed; width:max-content; min-width:100%; }
  #view-systems thead th{ text-align:center; }
  #syBody td{ text-align:center; vertical-align:middle; }

  .sy-add{
    display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:7px;
    margin-top:10px; padding-top:11px; border-top:1px dashed var(--card-border);
  }
  .sy-add input{
    width:100%; font-family:inherit; font-size:12px; padding:7px 9px;
    border-radius:9px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .sy-add input[data-ascii]{ direction:ltr; text-align:left; }
  .sy-add input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .sy-add .sy-go{ grid-column:span 1; }
  @media (max-width:900px){
    .sy-add{ grid-template-columns:repeat(2, minmax(0,1fr)); }
  }
  @media print{
    .sy-add, .sy-bar, .btn-del{ display:none !important; }
    .sy-in{ border-color:transparent !important; background:transparent !important; }
  }
  .sy-acts{ white-space:nowrap; }
  .sy-acts .rn-btn{ margin-inline-end:4px; }

  /* ---------- نوارِ برگه‌ها ----------
     یک فایلِ اکسل می‌تواند چند برگه داشته باشد و هر کدام جدولِ خودش
     است. نامشان این‌جا می‌آید تا بشود بینشان رفت و آمد. */
  .sy-tabs{
    display:flex; flex-wrap:wrap; gap:6px; align-items:center;
    margin-bottom:12px; padding-bottom:10px;
    border-bottom:1px solid var(--line);
  }
  .sy-tab{
    display:inline-flex; align-items:center; gap:7px;
    font:inherit; font-size:12px; cursor:pointer;
    padding:6px 12px; border-radius:999px;
    background:var(--paper); border:1px solid var(--card-border); color:var(--ink-soft);
    transition:border-color .15s, background .15s, color .15s;
    max-width:260px;
  }
  .sy-tab:hover{ border-color:color-mix(in srgb, var(--brass) 45%, var(--card-border)); }
  .sy-tab.on{
    background:var(--brass-bg); border-color:transparent;
    color:var(--brass-ink); font-weight:700;
  }
  .sy-tt{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .sy-tn{
    font-size:10.5px; font-weight:600; padding:0 6px; border-radius:999px;
    background:color-mix(in srgb, var(--ink-faint) 16%, transparent); color:var(--ink-soft);
  }
  .sy-tab.on .sy-tn{ background:color-mix(in srgb, var(--brass) 26%, transparent); color:var(--brass-ink); }
  .sy-tsp{ flex:1; }
  .sy-tact{
    display:inline-grid; place-items:center; width:28px; height:28px;
    border-radius:9px; cursor:pointer; flex:none;
    background:transparent; border:1px solid var(--card-border); color:var(--ink-faint);
    transition:color .15s, border-color .15s;
  }
  .sy-tact:hover{ color:var(--brass-ink); border-color:var(--brass); }
  .sy-tact svg.st-ic{ width:14px; height:14px; }

  @media (max-width:760px){
    .sy-tab{ max-width:150px; }
    .sy-tsp{ flex:0 0 100%; height:0; }
  }
  @media print{ .sy-tabs .sy-tact{ display:none !important; } }

  /* نسخهٔ پیش از تبدیل — یک خطِ آرام، نه هشدار. چیزی خراب نشده. */
  .sy-old{
    display:flex; flex-wrap:wrap; align-items:center; gap:8px;
    font-size:11.5px; color:var(--ink-soft);
    background:var(--paper); border:1px solid var(--card-border);
    border-radius:10px; padding:8px 12px; margin-bottom:12px;
  }
  @media print{ .sy-old{ display:none !important; } }

  /* ---------- ستونِ پینگ ----------
     نتیجه سه حالت دارد و هر سه باید بی‌رنگ هم خوانده شوند، چون
     رنگ‌کوری هست و چاپِ سیاه‌وسفید هم: متنِ خودِ دکمه حالت را
     می‌گوید، رنگ فقط کمکِ چشم است. */
  .sy-png{ display:inline-flex; align-items:center; gap:6px; }
  .sy-png .btn-sm svg.st-ic{ width:14px; height:14px; }
  .sy-png-c{ text-align:center; white-space:nowrap; }
  .png-non{ color:var(--ink-faint); }

  /* نتیجه نقطه است، نه جمله: سبز جواب داد، قرمز نداد. حرفش در
     title و aria-label هست، پس ماوس و صفحه‌خوان هر دو می‌گویندش. */
  .btn-png{
    width:22px; height:22px; padding:0; border-radius:50%;
    display:inline-flex; align-items:center; justify-content:center;
    font-family:var(--font); font-size:11px; line-height:1; cursor:pointer;
    border:1px dashed var(--card-border); background:transparent;
    color:var(--ink-faint);
    transition:border-color .15s, background .15s, color .15s, transform .12s;
  }
  .btn-png:hover{ border-color:var(--brass); color:var(--brass-ink); transform:scale(1.12); }
  .btn-png.png-wait{ border-style:solid; color:var(--ink-faint); }
  /* سبزِ روشن‌تر و قرمزِ تیره‌تر از سبز و قرمزِ عمومیِ کارتابل —
     خواستهٔ خودِ کاربر. این دو نقطه متن ندارند، پس برخلافِ جاهای
     دیگر لازم نیست رنگشان با نوشتهٔ سفیدِ رویشان کنتراست بدهد؛ فقط
     باید از زمینهٔ ردیف جدا باشند و از هم. */
  .btn-png.png-up{
    border:1px solid #1BA85C; background:#1BA85C; color:#fff;
  }
  .btn-png.png-no{
    border:1px solid #7A121A; background:#7A121A; color:#fff;
  }
  /* روی تمِ شب، قرمزِ تیره توی زمینهٔ تیره گم می‌شود. همان‌قدر تیره
     می‌ماند که از سبز و از زمینه جدا باشد، نه تیره‌تر. */
  :root[data-theme="dark"] .btn-png.png-no{
    border-color:#A3202A; background:#A3202A;
  }
  /* نه سبز نه قرمز: این‌جا هیچ‌چیز معلوم نشد. */
  .btn-png.png-dun{
    border:1px solid var(--amber, #B8860B); background:var(--amber-bg);
    color:var(--amber-ink); font-weight:700;
  }
  @media print{ .sy-png{ display:none !important; } }
