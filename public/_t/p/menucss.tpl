  /* منوی گوشی.

     زیرِ ۶۲۰ پیکسل، نُه پیوندِ منو در دو ردیف می‌نشستند و با لوگو و
     دکمهٔ ورود، ۲۰۹ پیکسلِ اولِ صفحه پیش از تیتر می‌رفت — یعنی روی
     صفحهٔ ۸۶۰ پیکسلی، یک‌چهارمِ نگاهِ اول صرفِ منو می‌شد.

     تصمیمِ قبلی («هیچ پیوندی پنهان نماند») درست بود و این‌جا هم
     نقض نمی‌شود: هیچ پیوندی حذف نشده، فقط پشتِ یک دکمه رفته‌اند.
     دکمه خودش می‌گوید چیزی آن پشت هست؛ ردیفِ محوشده نمی‌گفت. */

  .menu-btn{ display:none; }

  @media (max-width:620px){
    .menu-btn{ display:grid; }
    .top .wrap{ flex-wrap:nowrap; padding-bottom:12px; }
    .topnav{
      position:absolute; inset-inline:0; inset-block-start:100%;
      flex-direction:column; align-items:stretch; gap:0; row-gap:0;
      background:var(--white); border-block-end:1px solid var(--line);
      box-shadow:0 18px 40px rgba(11,37,69,.14);
      padding:6px 0 10px; margin:0;
      max-height:0; overflow:hidden; visibility:hidden;
      transition:max-height .22s ease, visibility .22s;
    }
    .topnav.open{ max-height:70vh; overflow:auto; visibility:visible; }
    .topnav a{
      padding:12px var(--gut); border-radius:0; font-size:15px;
      border-block-end:1px solid color-mix(in srgb, var(--line) 55%, transparent);
    }
    .topnav a:last-child{ border-block-end:0; }
    /* قرصِ لغزان روی فهرستِ عمودی معنا ندارد و فقط یک لکه می‌شود. */
    .topnav .navdot{ display:none; }
    .top{ position:sticky; }
  }
  @media (prefers-reduced-motion: reduce){
    .topnav{ transition:none; }
  }
