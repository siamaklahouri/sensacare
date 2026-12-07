<!-- ==================== گزارش‌ساز ====================
     یک فایل اکسل، چند کلیک، یک نمودار.

     فایل روی همین دستگاه خوانده می‌شود و هیچ‌جا فرستاده نمی‌شود: نه
     سروری لازم است، نه محدودیتِ حجم، نه جایی که فردا باید پاکش کرد.
     کارتابل هم به محتوایش کاری ندارد — هر اکسلی با هر ستونی. -->
<section class="view" id="view-report" data-feat="view:report">
  <div class="section-title">گزارش‌ساز</div>
  <div class="section-sub">فایل اکسل را بدهید، ستون‌ها را انتخاب کنید، نمودار و خلاصه بگیرید.
    فایل روی همین دستگاه خوانده می‌شود و جایی فرستاده نمی‌شود.</div>

  <div class="panel rp-drop" id="rpDrop">
    <input type="file" id="rpFile" accept=".xlsx,.xls,.xlsm,.csv" aria-label="فایلِ اکسل برای گزارش" hidden>
    <div class="rp-ic"><svg class="st-ic ic-file" aria-hidden="true"><use href="#i-file"></use></svg></div>
    <button type="button" class="btn btn-brass" id="rpPick"><svg class="st-ic ic-up" aria-hidden="true"><use href="#i-up"></use></svg> انتخاب فایل اکسل</button>
    <div class="rp-hint">یا فایل را همین‌جا رها کنید — xlsx، xls یا csv</div>
    <div class="rp-note" id="rpNote"></div>
  </div>

  <div id="rpBody" hidden>
    <div class="panel rp-ask">
      <!-- نامِ فایل و برگه، سرِ همین کارت: دو کارتِ جدا برای «کدام
           فایل» و «چه گزارشی از آن» یک چیز را دو تکه می‌کرد. -->
      <div class="rp-bar">
        <span class="rp-file" id="rpName"></span>
        <label for="rpSheet">برگه</label>
        <select id="rpSheet"></select>
        <span class="rp-meta" id="rpMeta"></span>
        <button type="button" class="btn btn-sm" id="rpReset">فایل دیگر</button>
      </div>

      <!-- هشت کشویی کنارِ هم، هر کدام با عنوانِ خودش، یعنی هشت تصمیم
           پیش از دیدنِ اولین عدد. و بدترینش این بود که پیش‌فرض چیزی
           را نشان می‌داد که کاربر نخواسته (جمعِ اولین ستونِ عددی)،
           پس اولین چیزی که می‌دید غلط به نظر می‌رسید.

           حالا یک جمله است. همان کشویی‌ها، با همان شناسه‌ها، ولی در
           جایی که خوانده می‌شود نه پر شود. بقیه زیرِ «تنظیماتِ
           بیشتر» می‌ماند برای وقتی که لازم شد. -->
      <div class="rp-q">
        <span class="rp-q-t">می‌خواهم</span>
        <select id="rpAgg" aria-label="محاسبه">
          <option value="count">تعدادِ ردیف‌ها</option>
          <option value="sum">جمعِ</option>
          <option value="avg">میانگینِ</option>
          <option value="max">بیشترینِ</option>
          <option value="min">کمترینِ</option>
          <option value="uniq">تعدادِ مقدارهای یکتا در</option>
          <option value="">خودِ مقدارهای</option>
        </select>
        <span id="rpValWrap"><select id="rpVal" aria-label="روی کدام ستون"></select></span>
        <span class="rp-q-t">را برای هر</span>
        <select id="rpCat" aria-label="دسته‌بندی بر اساس"></select>
        <span class="rp-q-t">ببینم.</span>
      </div>

      <div class="rp-q rp-q2">
        <span class="rp-q-t">فقط ردیف‌هایی که</span>
        <select id="rpFilCol" aria-label="ستونِ فیلتر"></select>
        <span class="rp-q-t">برابرِ</span>
        <select id="rpFilVal" aria-label="مقدارِ فیلتر"><option value="">— همه —</option></select>
        <span class="rp-q-t">باشند.</span>
      </div>

      <details class="rp-more">
        <summary>تنظیماتِ بیشتر — شکلِ نمودار، ترتیب، سری‌ها</summary>
        <div class="rp-grid">
          <div class="rp-f"><label for="rpKind">شکلِ نمایش</label>
            <select id="rpKind">
              <option value="bar">📊 نمودار ستونی</option>
              <option value="hbar">📶 ستونیِ افقی</option>
              <option value="stack">🧱 ستونیِ انباشته</option>
              <option value="line">📈 نمودار خطی</option>
              <option value="area">🏔 نمودار سطحی</option>
              <option value="doughnut">🍩 دایره‌ای</option>
              <option value="pie">🥧 دایره‌ایِ پُر</option>
              <option value="polarArea">🎯 گلبرگی</option>
              <option value="radar">🕸 راداری</option>
              <option value="scatter">✳️ پراکندگی</option>
              <option value="table">📋 فقط جدول</option>
            </select></div>
          <div class="rp-f" id="rpSerWrap"><label for="rpSer">شکستن به سری‌ها</label>
            <select id="rpSer"></select></div>
          <div class="rp-f"><label for="rpTop">چند تای اول</label>
            <select id="rpTop">
              <option value="">— همه —</option>
              <option value="5">۵ تای اول</option>
              <option value="10">۱۰ تای اول</option>
              <option value="20">۲۰ تای اول</option>
              <option value="50">۵۰ تای اول</option>
            </select></div>
          <div class="rp-f"><label for="rpSort">ترتیب</label>
            <select id="rpSort">
              <option value="">— به ترتیبِ خودِ فایل —</option>
              <option value="desc" selected>از بیشترین</option>
              <option value="asc">از کمترین</option>
              <option value="cat">بر اساس نامِ دسته</option>
            </select></div>
        </div>
      </details>

    </div>

    <div class="panel" id="rpOut">
      <div class="rp-head">
        <div class="rp-head-ttl">
          <b id="rpTitle">گزارش</b>
          <!-- «۸ دسته · فقط شهر = تهران» کنارِ عنوانِ خودِ گزارش
               می‌نشیند، نه ته کارتِ تنظیمات: این جمله توضیحِ همان
               عددهاست، نه توضیحِ کشویی‌ها. -->
          <span class="rp-note" id="rpWhy"></span>
        </div>
        <span class="rp-acts">
          <select id="rpSize" class="rp-size" title="اندازهٔ نمودار">
            <option value="s">کوچک</option>
            <option value="m" selected>متوسط</option>
            <option value="l">بزرگ</option>
            <option value="xl">خیلی بزرگ</option>
          </select>
          <button type="button" class="btn btn-sm" id="rpPng"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> تصویر</button>
          <button type="button" class="btn btn-sm" id="rpXlsx"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> اکسلِ خلاصه</button>
          <button type="button" class="btn btn-sm" id="rpPrint" data-print-ic>چاپ</button>
        </span>
      </div>
      <!-- فقط همین تکه چاپ می‌شود. سرصفحه‌اش در حالتِ عادی پنهان است
           و سرِ چاپ می‌آید، چون کاغذ نه نوارِ بالا دارد نه نوارِ کنار. -->
      <div id="rpPaper">
        <div class="rp-print-head">
          <b id="rpPrintTitle"></b>
          <span id="rpPrintMeta"></span>
        </div>
        <div class="rp-cards" id="rpCards"></div>
        <!-- نمودار قابِ خودش را دارد، نه قابِ ۲۵۰ پیکسلیِ داشبورد.
             ارتفاعش با نوعِ نمودار و تعدادِ دسته‌ها عوض می‌شود، و
             نمودارهای برشی راهنمای کناری می‌گیرند با مقدار و درصد. -->
        <div class="rp-plot" id="rpPlot">
          <div class="rp-canvas" id="rpChartBox"><canvas id="rpChart"></canvas></div>
          <div class="rp-legend" id="rpLegend" hidden></div>
        </div>
        <div class="tbl-wrap"><table class="tbl rp-tab" id="rpTab"></table></div>
      </div>
    </div>
  </div>
</section>

<style>
  /* ---------- جملهٔ گزارش ----------
     کشویی‌ها داخلِ یک جمله می‌نشینند، نه داخلِ یک فرم. زیرشان خط
     می‌خورد تا پیدا باشد که عوض‌شدنی‌اند، و اندازه‌شان به اندازهٔ
     متنشان است — فرم نیست، جمله است. */
  .rp-ask{ padding-block:14px; }
  .rp-ask .rp-bar{
    margin:-4px 0 12px; padding-bottom:10px;
    border-bottom:1px solid var(--card-border);
  }
  .rp-q{
    display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px;
    font-size:14.5px; line-height:2.1; color:var(--ink);
  }
  .rp-q2{ margin-top:2px; font-size:13.5px; color:var(--ink-soft); }
  .rp-q-t{ font-weight:600; }
  .rp-q select{
    font-family:inherit; font-size:14px; font-weight:800;
    color:var(--brass-ink); background:transparent;
    border:0; border-bottom:1.5px dashed var(--brass); border-radius:0;
    padding:2px 4px 1px; max-width:min(100%, 260px); cursor:pointer;
    transition:background .14s, border-color .14s;
  }
  .rp-q select:hover{ background:var(--brass-bg); border-bottom-style:solid; }
  .rp-q2 select{ font-size:13px; }
  .rp-q select:focus-visible{ outline:2px solid var(--brass); outline-offset:2px; }
  .rp-q #rpValWrap[hidden]{ display:none; }

  .rp-more{ margin-top:14px; border-top:1px solid var(--card-border); padding-top:10px; }
  .rp-more > summary{
    cursor:pointer; font-size:12px; font-weight:700; color:var(--ink-faint);
    list-style:none; padding:2px 0;
  }
  .rp-more > summary::-webkit-details-marker{ display:none; }
  .rp-more > summary::before{ content:"▸ "; }
  .rp-more[open] > summary::before{ content:"▾ "; }
  .rp-more > summary:hover{ color:var(--brass-ink); }
  .rp-more .rp-grid{ margin-top:10px; }
  /* بسته‌بودنِ details را مرورگر با display:none روی بچه‌هایش انجام
     می‌دهد، و .rp-grid که display:grid دارد بر آن می‌چربد — یعنی
     «تنظیماتِ بیشتر» بسته بود و محتوایش پیدا. */
  .rp-more:not([open]) .rp-grid{ display:none !important; }

  .rp-drop{
    text-align:center; padding:34px 20px; border:2px dashed var(--card-border);
    background:var(--paper-2, transparent); transition:border-color .15s, background .15s;
  }
  .rp-drop.on{ border-color:var(--brass); background:var(--brass-bg); }
  /* با آمدنِ فایل، کادرِ بارگذاری کلاً می‌رود.

     اولش فقط جمع می‌شد و دکمه‌اش می‌ماند؛ نتیجه‌اش یک کارتِ خالی با
     یک دکمهٔ شناور وسطش بود، بالای سرِ گزارش. سه کارتِ پشتِ سرِ هم
     پیش از اولین عدد. «فایل دیگر» در نوارِ زیرش هست و همان کار را
     می‌کند. */
  .rp-drop.fed{ display:none; }
  .rp-drop.fed .btn{ font-size:12px; padding:6px 12px; }
  .rp-drop .rp-ic{ font-size:34px; line-height:1; margin-bottom:10px; }
  .rp-hint{ font-size:12px; color:var(--ink-faint); margin-top:10px; line-height:1.9; }
  .rp-note{ font-size:12.5px; line-height:1.9; margin-top:8px; min-height:20px; color:var(--ink-soft); }
  .rp-note.bad{ color:var(--red-ink,#A6222B); }
  .rp-bar{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  .rp-bar label{ font-size:12px; color:var(--ink-faint); }
  .rp-file{ font-weight:700; font-size:13px; color:var(--ink); margin-inline-end:auto; }
  .rp-meta{ font-size:11.5px; color:var(--ink-faint); font-variant-numeric:tabular-nums; }
  .rp-grid{ display:grid; gap:12px; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); }
  .rp-f{ display:flex; flex-direction:column; gap:5px; min-width:0; }
  .rp-f label{ font-size:11.5px; color:var(--ink-faint); }
  .rp-f select{
    font-family:var(--font-body); font-size:12.5px; padding:7px 9px; border-radius:8px;
    border:1px solid var(--card-border); background:var(--white); color:var(--ink); width:100%;
    box-sizing:border-box;
  }
  .rp-f[hidden]{ display:none; }
  .rp-head{
    display:flex; align-items:flex-start; gap:10px; flex-wrap:wrap;
    justify-content:space-between; margin-bottom:12px;
  }
  .rp-head-ttl{ display:flex; flex-direction:column; gap:2px; min-width:0; }
  .rp-head b{ font-size:15.5px; font-weight:800; color:var(--ink); letter-spacing:-.2px; }
  .rp-head .rp-note{ font-size:11.5px; color:var(--ink-faint); margin:0; }
  .rp-acts{ display:flex; gap:7px; margin-inline-start:auto; flex-wrap:wrap; }
  .rp-cards{ display:grid; gap:10px; grid-template-columns:repeat(auto-fit, minmax(146px,1fr)); margin-bottom:16px; }
  .rp-card{
    border:1px solid var(--card-border); border-radius:14px; padding:12px 14px;
    background:var(--white); position:relative; overflow:hidden; min-width:0;
  }
  .rp-card::before{ content:""; position:absolute; inset-block:0; inset-inline-start:0;
    width:3px; background:var(--rc, var(--brass)); }
  .rp-card .t{
    font-size:11px; color:var(--ink-faint); line-height:1.7;
    display:flex; align-items:center; gap:6px; margin-bottom:3px;
  }
  .rp-card .t i{
    font-style:normal; font-size:11px; width:17px; height:17px; flex:none;
    display:inline-flex; align-items:center; justify-content:center;
    border-radius:6px; background:var(--rc, var(--brass)); color:#fff; opacity:.92;
  }
  .rp-card .n{
    font-size:18px; font-weight:700; color:var(--ink); line-height:1.4;
    font-variant-numeric:tabular-nums; display:block;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  }
  .rp-card .s{ font-size:11.5px; color:var(--rc, var(--brass)); font-weight:600;
    font-variant-numeric:tabular-nums; }
  /* ---------- قابِ نمودار ---------- */
  .rp-plot{ display:flex; gap:18px; align-items:stretch; margin-bottom:16px; }
  .rp-canvas{
    position:relative; flex:1 1 auto; min-width:0;
    height:var(--rph, 420px); transition:height .18s;
  }
  .rp-canvas > canvas{ position:absolute; inset:0; width:100% !important; height:100% !important; }
  .rp-canvas[hidden]{ display:none; }
  .rp-plot[hidden]{ display:none; }
  /* راهنمای کناریِ نمودارهای برشی: رنگ، نام، مقدار، درصد — چیزی که
     راهنمای فشردهٔ زیرِ نمودار هیچ‌وقت جا نمی‌داد. */
  .rp-legend{
    /* به اندازهٔ ردیف‌هایش بلند می‌شود، نه به اندازهٔ نمودار: با چهار
       دسته، یک کادرِ نیمه‌خالیِ بلند کنارِ نمودار می‌نشست. */
    flex:0 0 232px; align-self:flex-start;
    max-height:var(--rph, 420px); overflow:auto;
    border:1px solid var(--card-border); border-radius:12px; padding:10px 12px;
    background:var(--paper-2, transparent);
  }
  .rp-legend[hidden]{ display:none; }
  .rl-row{
    display:grid; grid-template-columns:auto 1fr auto; gap:8px; align-items:center;
    padding:6px 2px; font-size:12px; border-bottom:1px solid var(--card-border);
  }
  .rl-row:last-child{ border-bottom:0; }
  .rl-row.tot{ font-weight:700; color:var(--ink); border-bottom:0; margin-top:4px;
    border-top:1px solid var(--card-border); padding-top:8px; }
  .rl-sw{ width:11px; height:11px; border-radius:3px; flex:none; }
  .rl-nm{ min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    color:var(--ink-soft); }
  .rl-vl{ font-variant-numeric:tabular-nums; color:var(--ink); white-space:nowrap; }
  /* درصد به‌تنهایی یک عدد است؛ کنارش یک نوارِ باریک، سهمِ هر دسته را
     بدونِ خواندنِ عدد نشان می‌دهد. */
  .rl-pc{ grid-column:2 / -1; display:flex; align-items:center; gap:7px;
    font-size:10.5px; color:var(--ink-faint);
    font-variant-numeric:tabular-nums; margin-top:-1px; }
  .rl-tr{ flex:1; height:4px; border-radius:99px; background:var(--card-border); overflow:hidden; }
  .rl-tr > i{ display:block; height:100%; border-radius:99px; }
  .rl-row.tot .rl-pc{ display:none; }
  .rp-size{
    font-family:var(--font-body); font-size:11.5px; padding:5px 8px; border-radius:8px;
    border:1px solid var(--card-border); background:var(--white); color:var(--ink-soft);
  }
  @media (max-width:900px){
    .rp-plot{ flex-direction:column; }
    /* روی گوشی راهنما زیرِ نمودار می‌نشیند و خودِ صفحه اسکرول می‌شود؛
       کادرِ اسکرول‌دارِ تودرتو یعنی سطرِ «جمع» گم می‌شد. */
    .rp-legend{ flex:1 1 auto; align-self:stretch; max-height:none; overflow:visible; }
  }
  .rp-tab th, .rp-tab td{ white-space:nowrap; }
  .rp-tab td.num{ font-variant-numeric:tabular-nums; }
  .rp-tab tr.rest td{ color:var(--ink-faint); font-style:italic; }
  /* نوارِ سهم: عدد می‌گوید چقدر، نوار می‌گوید نسبت به بقیه چقدر */
  .rp-share{
    display:inline-block; width:46px; height:6px; border-radius:3px;
    background:var(--paper-2, rgba(128,128,128,.16)); margin-inline-end:7px;
    vertical-align:middle; overflow:hidden;
  }
  .rp-share i{ display:block; height:100%; background:var(--brass); border-radius:3px; }
  .rp-head b{ font-size:14px; }
  .rp-print-head{ display:none; }
  /* چاپ: هر چیزی جز خودِ گزارش از کاغذ برداشته می‌شود. به‌جای
     پنهان‌کردنِ تک‌تکِ بخش‌ها (که با هر بخشِ تازه‌ای عقب می‌افتاد)،
     همه‌چیز پنهان می‌شود و فقط زنجیرهٔ والدهای گزارش برمی‌گردد. */
  @media print{
    /* هر چیزی که نه خودِ گزارش است، نه توی آن، نه والدش — از صفحه
       برداشته می‌شود. «visibility» به‌تنهایی کافی نبود: عنصرِ نامرئی
       جایش را نگه می‌داشت و کاغذ با نیم‌صفحه سفید شروع می‌شد.

       قیدِ «body:has(#view-report.active)» بعداً اضافه شد و لازم است:
       بی آن، این قاعده برای همهٔ چاپ‌های کارتابل اجرا می‌شد — ویژگیِ
       گزینشگر سه شناسه است و از «.view#view-cal» قوی‌تر، پس دکمهٔ
       چاپِ تقویم هم کاغذِ خالی می‌داد. حالا فقط وقتی برگهٔ گزارش
       باز است حرف می‌زند. */
    /* printanycss بیرونِ بخش را برداشته؛ این‌جا فقط داخلِ خودِ بخش
       می‌ماند: از کلِ گزارش‌ساز، تنها برگه روی کاغذ می‌رود — نه کادرِ
       فایل، نه کشویی‌ها، نه دکمه‌ها. */
    /* این قاعده یک بار نوشته شد وقتی برگه فرزندِ مستقیمِ بخش بود، و
       بعد ساختار یک لایه عمیق‌تر شد: حالا برگه داخلِ #rpOut است و آن
       داخلِ #rpBody. قاعدهٔ «فرزندِ مستقیم» از همان‌جا بی‌اثر شد و
       روی کاغذ کلِ فرمِ تنظیمات — نوعِ گزارش، دسته‌بندی، کشویی‌ها —
       و یک عنوانِ تکراری چاپ می‌شد. اولین چیزی که روی برگهٔ کاربر
       می‌نشست، هشت کشویی بود.

       پس شرط را از «فرزند» به «هر عمقی» می‌بریم: هر عنصری می‌رود مگر
       این‌که خودِ برگه باشد، داخلِ برگه باشد، برگه را دربر گرفته
       باشد، یا سربرگِ کاغذ باشد. */
    #view-report.kb-print *:not(#rpPaper):not(#rpPaper *):not(:has(#rpPaper)):not(.kb-phead):not(.kb-phead *){
      display:none !important; }
    #view-report.kb-print .rp-size{ display:none !important; }
    #rpPaper{ width:100%; padding:0; margin:0; }
    /* مرورگرِ بدونِ ‎:has()‎ هیچ‌کدام از قاعده‌های بالا را نمی‌بیند —
       نه قیدِ تازه، نه خودِ پنهان‌کردن — پس کلِ صفحه چاپ می‌شود؛
       شلوغ، ولی نه خالی. این بد نیست و همان رفتارِ «چاپِ صفحه» است.
       قاعدهٔ زیر برای همان مرورگر است تا اگر روزی قاعده‌ای بی ‎:has()‎
       اضافه شد، برگه از بالای کاغذ شروع شود. ‎:has()‎ از ۲۰۲۳ در هر
       سه مرورگرِ اصلی هست. */
    @supports not (selector(:has(*))){
      #rpPaper{ position:absolute; inset-block-start:0; inset-inline-start:0; }
    }
    .rp-print-head{
      display:block; margin-bottom:14px; padding-bottom:10px;
      border-bottom:1px solid #999;
    }
    .rp-print-head b{ display:block; font-size:15px; }
    .rp-print-head span{ font-size:11px; color:#555; }
    .rp-plot{ page-break-inside:avoid; }
    /* روی کاغذ، «خیلی بزرگ» از ارتفاعِ صفحه می‌زد بیرون و نصفِ نمودار
       به صفحهٔ بعد می‌افتاد. و ۱۴۸ میلی‌متر هم زیاد بود: نمودار نصفِ
       برگه را می‌گرفت و جدول می‌افتاد صفحهٔ بعد، با یک نوارِ سفیدِ
       بلند وسطشان. ۹۰ میلی‌متر هم نمودار را خوانا نگه می‌دارد هم
       جدول را کنارش می‌آورد. */
    .rp-canvas{ height:min(var(--rph, 420px), var(--kb-ph-report)); }
    /* کارت‌های خلاصه: روی صفحه شبکه‌ای‌اند با کفِ ۱۴۶ پیکسل، و روی
       کاغذ همان کف یعنی چهارتا در یک ردیف و پنجمی تنها در ردیفِ
       بعد — یک کارتِ یتیم کنارِ نصفِ ردیفِ خالی. روی کاغذ عرض را
       بینشان پخش می‌کنیم تا یک ردیف شوند. */
    .rp-cards{
      display:flex !important; flex-wrap:wrap; gap:6px !important;
      margin-bottom:10px !important;
    }
    .rp-cards > *{ flex:1 1 92px; min-width:0; min-height:0 !important; padding:7px 9px !important; }
    /* رنگِ برش‌ها روی بوم چاپ می‌شود؛ اگر رنگِ راهنما نرود، راهنما
       دیگر به نمودار وصل نیست. */
    .rl-sw, .rl-tr > i{ -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    /* روی کاغذ چیزی «اسکرول» نمی‌شود: راهنما باید کاملِ ردیف‌هایش را
       نشان بدهد، وگرنه آخرین دسته و سطرِ جمع می‌افتادند بیرون. */
    .rp-legend{ max-height:none !important; overflow:visible !important; }
    .rp-size{ display:none !important; }
    .rp-cards{ page-break-inside:avoid; }
    .rp-tab{ page-break-inside:auto; }
    .rp-tab tr{ page-break-inside:avoid; }
    .tbl-wrap{ overflow:visible !important; }
    @page{ margin:14mm; }
  }
</style>
