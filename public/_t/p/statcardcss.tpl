/* کارتابلِ مالی نوارِ پیشرفت ندارد، پس کارت فقط یک خوش‌آمد و یک
     تاریخ دارد. با بلندیِ قبلی یک کادرِ بزرگِ تقریباً خالی می‌شد. */
  .dash-hero:not(:has(.dh-pace)){ padding:12px 20px; }
  .dash-hero:not(:has(.dh-pace)) .dh-sub{ margin-top:2px; }
  .dash-hero:not(:has(.dh-pace)) .dh-date{ padding:6px 16px; }
  .dash-hero::after{
    content:""; position:absolute; inset-block:0; inset-inline-start:0;
    width:3px; background:var(--brass); pointer-events:none;
  }
  .dash-hero .dh-greet{ font-family:var(--font-display); font-size:16px; font-weight:700; color:var(--ink); position:relative; z-index:1; }
  .dash-hero .dh-sub{ font-size:11.5px; color:var(--ink-soft); margin-top:4px; position:relative; z-index:1; }