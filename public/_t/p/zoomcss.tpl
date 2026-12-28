  /* بزرگ‌نمای تصویرهای محصول.

     صفحه ۱۰۸۰ پیکسل عرض دارد و عکسِ کارتابل ۱۲۸۰ پیکسل است، پس در
     بهترین حالت ۴۰٪ اندازهٔ خودش دیده می‌شد — یعنی هیچ‌چیزش خوانده
     نمی‌شد. عکس‌ها لینک بودند و در تبِ تازه باز می‌شدند، ولی هیچ
     نشانه‌ای نداشتند؛ کسی که نمی‌داند، کلیک نمی‌کند.

     حالا دو چیز اضافه شده: نشانه‌ای که می‌گوید کلیک کن، و جایی که
     عکس در خودِ صفحه بزرگ باز می‌شود. */

  .zoomable{ position:relative; display:block; cursor:zoom-in; }
  .zoomable::after{
    content:""; position:absolute; inset:0; border-radius:inherit;
    background:color-mix(in srgb, var(--ink) 16%, transparent);
    opacity:0; transition:opacity .18s; pointer-events:none;
  }
  .zoomable:hover::after, .zoomable:focus-visible::after{ opacity:1; }
  /* نشانهٔ ذره‌بین: همیشه هست، ولی کم‌رنگ — تا شلوغ نکند و در عینِ
     حال از دور پیدا باشد که این عکس کاری می‌کند. */
  .zoom-sign{
    position:absolute; inset-block-start:10px; inset-inline-end:10px;
    display:inline-flex; align-items:center; gap:6px;
    padding:6px 11px; border-radius:99px; pointer-events:none;
    background:color-mix(in srgb, var(--white) 88%, transparent);
    border:1px solid var(--line); box-shadow:var(--sh-1);
    font-size:11.5px; font-weight:700; color:var(--ink-soft);
    opacity:.82; transition:opacity .18s, transform .18s;
  }
  .zoomable:hover .zoom-sign, .zoomable:focus-visible .zoom-sign{
    opacity:1; transform:translateY(-1px); color:var(--brand);
    border-color:color-mix(in srgb, var(--brand) 40%, var(--line));
  }
  .zoom-sign svg{ width:13px; height:13px; }

  .zoom-lay{
    position:fixed; inset:0; z-index:90; display:grid; place-items:center;
    padding:clamp(12px, 3vw, 34px);
    background:color-mix(in srgb, #0B2545 93%, transparent);
    opacity:0; transition:opacity .2s;
  }
  .zoom-lay.on{ opacity:1; }
  .zoom-lay figure{ margin:0; max-width:100%; max-height:100%;
    display:flex; flex-direction:column; gap:10px; align-items:center; }
  .zoom-lay img{
    display:block; max-width:100%; max-height:82vh; width:auto; height:auto;
    border-radius:12px; box-shadow:0 30px 80px rgba(0,0,0,.5);
    background:var(--white);
  }
  .zoom-lay figcaption{
    color:#E8EEF6; font-size:13px; text-align:center; max-width:70ch;
  }
  .zoom-x{
    position:absolute; inset-block-start:14px; inset-inline-end:14px;
    width:40px; height:40px; border-radius:50%; cursor:pointer;
    border:1px solid rgba(255,255,255,.3); background:rgba(255,255,255,.12);
    color:#fff; font-size:19px; line-height:1; display:grid; place-items:center;
  }
  .zoom-x:hover{ background:rgba(255,255,255,.24); }
  /* روی گوشی عکسِ ۱۲۸۰ پیکسلی در ۴۰۰ پیکسل باز هم خوانا نیست، پس
     آن‌جا به‌جای جا دادنِ کلِ عکس، اجازهٔ حرکتِ افقی داده می‌شود. */
  @media (max-width:700px){
    .zoom-lay figure{ width:100%; overflow:auto; align-items:flex-start; }
    .zoom-lay img{ max-width:none; width:auto; height:auto; max-height:70vh; }
  }
  @media (prefers-reduced-motion: reduce){
    .zoom-lay, .zoomable::after, .zoom-sign{ transition:none; }
  }
