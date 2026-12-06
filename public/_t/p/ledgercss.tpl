  /* ---------- دفترها: قرارداد، تأمین‌کننده، دارایی، جلسه، آموزش، بازخورد، وی‌پی‌ان ---------- */
  .lg-bar{
    display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:14px;
  }
  .lg-find{
    flex:1 1 260px; min-width:0; font-family:inherit; font-size:13px;
    padding:9px 12px; border-radius:11px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .lg-find:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .lg-count{ font-size:11.5px; color:var(--ink-faint); white-space:nowrap; }

  /* کادرِ «حواست باشد». پیش از این رنگِ برندِ کارتابل را می‌گرفت، و
     در حالتِ شب آن رنگ سبزِ تیره می‌شود — یعنی جمله‌ای که می‌گوید
     «رمزها را این‌جا نگذار» در قابِ «همه‌چیز خوب است» می‌نشست.
     کهربایی همان چیزی را می‌گوید که متن می‌گوید، در هر دو حالت. */
  .lg-warn{
    margin:0 0 14px; font-size:11.5px; line-height:1.95; color:var(--ink-soft);
    border-inline-start:3px solid var(--amber); padding:8px 12px;
    background:var(--amber-bg); border-radius:0 10px 10px 0;
  }

  /* جدول به اندازهٔ محتوایش باز می‌شود و از قابِ صفحه که بزند بیرون،
     tbl-wrap اسکرولِ افقی می‌دهد — نه این‌که ستون‌ها له شوند. */
  .lg-tab{ width:max-content; min-width:100%; }
  .lg-tab td{ vertical-align:middle; }
  .lg-no{ font-size:11.5px; color:var(--ink-faint); text-align:center; }

  .lg-in{
    width:100%; box-sizing:border-box; font-family:inherit; font-size:12.5px;
    padding:6px 8px; border:1px solid transparent; border-radius:8px;
    background:transparent; color:var(--ink);
  }
  .lg-in:hover{ border-color:var(--card-border); }
  .lg-in:focus{ outline:none; border-color:var(--brass); background:var(--white); }
  .lg-n{ text-align:start; letter-spacing:.3px; }

  .lg-sel{
    width:100%; box-sizing:border-box; font-family:inherit; font-size:12px;
    padding:6px 8px; border:1px solid var(--card-border); border-radius:8px;
    background:var(--white); color:var(--ink); cursor:pointer;
  }
  .lg-sel:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }

  /* مانده تا پایان، زیرِ خودِ تاریخ: خوانده شود، نه حساب شود */
  .lg-dcell{ display:flex; flex-direction:column; gap:1px; }
  .lg-left{
    font-size:10.5px; font-style:normal; color:var(--ink-faint);
    white-space:nowrap; padding-inline-start:9px;
  }
  .lg-left.is-soon{ color:var(--amber-ink, #9a6a12); font-weight:700; }
  .lg-left.is-over{ color:var(--danger, #b4381f); font-weight:800; }

  .lg-acts{ white-space:nowrap; text-align:center; }

  /* شبکه، نه flex: با flex آخرین خانه‌ای که به خطِ دوم می‌افتاد تنها
     می‌ماند و تمامِ پهنا را می‌گرفت — یک کادرِ غول‌پیکرِ بی‌دلیل زیرِ
     جدول. این‌جا همهٔ خانه‌ها یک اندازه‌اند، هر چند خط که بشوند. */
  .lg-add{
    display:grid; grid-template-columns:repeat(auto-fit, minmax(136px, 1fr));
    gap:8px; align-items:center; margin-top:12px;
    padding-top:12px; border-top:1px dashed var(--card-border);
  }
  .lg-add input, .lg-add select{
    width:100%; box-sizing:border-box; min-width:0; font-family:inherit; font-size:12.5px;
    padding:8px 10px; border:1.5px solid var(--card-border); border-radius:10px;
    background:var(--white); color:var(--ink);
  }
  .lg-add input:focus-visible, .lg-add select:focus-visible{
    outline:2px solid var(--brass); outline-offset:1px;
  }
  .lg-go{ white-space:nowrap; }
  .lg-dw{ display:block; min-width:0; position:relative; }

  /* روی کاغذ کادرِ جست‌وجو معنی ندارد. شمارنده می‌ماند — «۶ قرارداد»
     بالای برگه به کار می‌آید. فرمِ افزودن کلاسِ «addrow» دارد و
     printany خودش برش می‌دارد، مثلِ بقیهٔ جدول‌ها. */
  html.kb-printing .kb-print .lg-find{ display:none !important; }

  @media (max-width:700px){
    .lg-add{ grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); }
  }
