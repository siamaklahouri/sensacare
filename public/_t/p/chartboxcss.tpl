/* قابِ نمودارها — مشترکِ هر دو کارتابل */
    display:flex; align-items:center; gap:8px; padding-bottom:10px; border-bottom:1px solid var(--paper-deep);
  }
  /* دکمهٔ «کد بازیابی دارم» روی صفحهٔ قفل — نباید به چشمِ دکمهٔ خطرناک
     (پاک‌سازی) بیاید، پس رنگِ خنثی دارد. */
  .lock-screen .ls-recover{
    margin-top:10px; background:transparent; border:1px solid var(--line);
    border-radius:9px; padding:8px 14px; cursor:pointer;
    font-family:var(--font-body); font-size:12px; color:var(--ink-soft);
  }
  .lock-screen .ls-recover:hover{ border-color:var(--brass); color:var(--ink); }

  /* ---------- قابِ نمودارها ----------
     قبلاً بوم مستقیم توی کارت بود و فقط یک max-height داشت. Chart.js بوم را
     به اندازهٔ عرضِ کارت مربع می‌کرد، بعد CSS ارتفاعش را می‌بُرید و کتابخانه
     دوباره از روی ارتفاعِ بریده حساب می‌کرد؛ نتیجه این می‌شد که نمودار کوچک
     می‌ماند، می‌چسبید بالای کارت و زیرش جای خالی می‌افتاد — و چون این
     رفت‌وبرگشت در هر کارت به عددِ دیگری می‌رسید، سه نمودارِ کنار هم سه
     اندازهٔ مختلف داشتند.

     حالا بوم داخل قابی با ارتفاعِ مشخص می‌نشیند و کاملاً پُرش می‌کند، و
     Chart.js با maintainAspectRatio:false همان قاب را مبنا می‌گیرد. پس
     نمودار همیشه وسطِ قاب است و هر سه یک اندازه. */
  /* قابِ نمودارهای داشبورد. ۲۵۰ پیکسل برای یک دونات با راهنمای زیرش
     کم بود: خودِ دایره کمتر از نصفِ قاب می‌شد. حالا قاب بلندتر است و
     روی گوشی کوتاه‌تر می‌شود تا کارت از صفحه نزند بیرون. */
  .chart-box{ position:relative; width:100%; height:312px; margin-top:4px; }
  @media (max-width:760px){ .chart-box{ height:268px; } }
  /* کارتی که داده ندارد، نباید به اندازهٔ کارتی که دارد جا بگیرد.
     نمودارِ خالی خودش را روی بوم علامت می‌زند (data-empty)، پس قاب
     هم نصف می‌شود — حلقهٔ خط‌چین و جمله‌اش با همان نسبت کوچک‌تر
     می‌شوند. در داشبوردِ خالی همین یک خط، یک صفحه را برمی‌گرداند. */
  .chart-box:has(> canvas[data-empty="1"]){ height:156px; }
  @media (max-width:760px){ .chart-box:has(> canvas[data-empty="1"]){ height:140px; } }
  /* قاب که نصف شد، خودِ کارت هم باید نصف شود. در یک شبکه کارت‌ها
     پیش‌فرض تا قدِ بلندترین همسایه کش می‌آیند، پس زیرِ جملهٔ «داده‌ای
     ثبت نشده» صد و پنجاه پیکسل سفیدِ خالی می‌ماند و نصف‌شدنِ قاب به
     چشم نمی‌آمد. فقط همین کارت از کش‌آمدن معاف می‌شود.

     این قانون یک بار فقط «grid-auto» را می‌شناخت، و داشبوردِ مالی که
     نمودارهایش در «grid2» است از آن بی‌بهره ماند: همان کارتِ خالی
     آن‌جا ۳۹۸ پیکسل می‌ماند و این‌جا ۲۴۲. پس به‌جای نامِ شبکه، خودِ
     کارت نشانه می‌شود — هر شبکه‌ای که باشد. (align-self بیرون از
     شبکه کاری نمی‌کند، پس جای دیگری را خراب نمی‌کند.) */
  .panel:has(.chart-box > canvas[data-empty="1"]){ align-self:start; }
  .chart-box > canvas{ position:absolute; inset:0; width:100% !important; height:100% !important; }
  /* وقتی داده‌ای نیست یا کتابخانه نیامده، جای بوم یک پیام می‌نشیند؛
     آن هم باید وسطِ همین قاب بایستد. */
  .chart-box > div{
    position:absolute; inset:0; display:flex; align-items:center;
    justify-content:center; box-sizing:border-box;
  }

