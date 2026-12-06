  /* ---------- گروه‌های نوارِ کنار ---------- */
  .nav-grp{ margin-bottom:4px; }
  .nav-grp[hidden]{ display:none; }
  .nav-ghead{
    display:flex; align-items:center; gap:7px; width:100%;
    font-family:var(--font-body); font-size:10.5px; font-weight:800;
    letter-spacing:.4px; color:var(--ink-faint);
    padding:7px 11px 6px; border:0; background:transparent; cursor:pointer;
    border-radius:9px; text-align:right;
  }
  .nav-ghead:hover{ background:var(--brass-bg); color:var(--ink-soft); }
  .nav-ghead:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .ngh-t{ flex:1 1 auto; }
  .ngh-n{
    font-size:9.5px; font-weight:700; color:var(--ink-faint);
    background:var(--paper-deep, var(--card-border)); border-radius:20px;
    min-width:17px; padding:1px 5px; text-align:center;
  }
  .ngh-c{
    width:14px; height:14px; flex:0 0 14px; color:var(--ink-faint);
    transform:rotate(-90deg); transition:transform .16s;
  }
  .nav-grp.is-open .ngh-c{ transform:none; }

  .nav-gbody{ display:none; padding-bottom:2px; }
  .nav-grp.is-open .nav-gbody{ display:block; }

  /* این‌جا یک قاعده بود که می‌گفت «گروهی که بخشِ باز در آن است همیشه
     دیده می‌شود». نیتش درست بود — آدم نباید گم شود — ولی کاری که
     می‌کرد این بود: «هر روز» را که می‌بستی، پیکان می‌چرخید و گروه
     باز می‌ماند. چون داشبورد پیش‌فرض همان‌جاست، آن گروه عملاً هیچ‌وقت
     بسته نمی‌شد و دکمه‌اش خراب به نظر می‌رسید.
     حالا بسته می‌شود، و برای این‌که «کجا هستم» گم نشود، سرستونِ
     بسته‌ای که بخشِ باز را در خود دارد یک نقطهٔ رنگِ برند می‌گیرد. */
  .nav-grp:not(.is-open):has(.navbtn.active) .nav-ghead{ color:var(--brass-ink); }
  .nav-grp:not(.is-open):has(.navbtn.active) .ngh-t::after{
    content:"•"; margin-inline-start:6px; color:var(--brass); font-weight:900;
  }

  /* آیکن‌ها حالا برداری‌اند، نه شکلک: روی ویندوز و اندروید و آیفون
     یک شکل‌اند، با متن هم‌خط می‌مانند، و رنگشان را از خودِ دکمه
     می‌گیرند. */
  /* اندازه روی خودِ svg.ic، نه زیرِ «.navbtn»: دکمهٔ منوی موبایل همین
     آیکن را کپی می‌کند و آن‌جا «.navbtn» نیست. بی این، SVGِ بی‌اندازه
     به اندازهٔ پیش‌فرضِ خودش باز می‌شد و نوارِ بستهٔ گوشی ۲۴۰ پیکسل
     بلند می‌شد. */
  svg.ic{
    width:17px; height:17px; flex:0 0 17px;
    transition:opacity .15s;
  }

  /* ---------- جا برای نفس‌کشیدنِ آیکن ----------
     چیپِ رنگیِ زیرِ آیکن را colorcss می‌سازد (--nv) و همان‌جا هم باید
     بماند. ولی خودِ نقاشی هفده پیکسل بود و چیپ دقیقاً به اندازهٔ
     همان: خط‌ها به لبه می‌چسبیدند و ستون شلوغ به نظر می‌رسید. حالا
     جعبه بیست‌وهفت است و نقاشی با padding تو می‌رود — چیپ همان
     رنگ و همان قاعده را دارد، فقط حاشیه گرفته. */
  .navbtn svg.ic{
    width:27px; height:27px; flex:0 0 27px;
    box-sizing:border-box; padding:5px;
  }

  .nav-toggle .ic{ display:inline-flex; align-items:center; justify-content:center; }
  .ic-sprite{ width:0; height:0; position:absolute; overflow:hidden; }

  /* ---------- روی گوشی ----------
     آن‌جا نوار یک شبکهٔ دوستونی است که پشتِ یک دکمه باز می‌شود. اگر
     گروه‌ها همان‌طور بمانند، هر گروه یک جعبهٔ تمام‌عرض می‌شود و شبکه
     به هم می‌ریزد؛ و آدم باید دو بار بزند تا به یک بخش برسد — یک بار
     برای باز کردنِ منو، یک بار برای گروه.

     «display:contents» گروه را از چیدمان برمی‌دارد ولی خودش و
     دکمه‌هایش سرِ جایشان می‌مانند: سرفصل تمام‌عرض، دکمه‌ها دوستونی،
     و همه باز. */
  @media (max-width:760px){
    .sidebar.nav-js.nav-open .nav-grp,
    .sidebar.nav-js.nav-open .nav-gbody{ display:contents; }
    .sidebar.nav-js.nav-open .nav-ghead{
      grid-column:1/-1; padding:9px 2px 2px; cursor:default;
    }
    .sidebar.nav-js.nav-open .nav-ghead:hover{ background:transparent; }
    .sidebar.nav-js.nav-open .ngh-c{ display:none; }
  }
