  /* دکمهٔ خروجیِ هر جدول، کنارِ سرتیترِ پانل. کوچک و خاموش:
     کارِ اصلیِ آن پانل جدول است، نه این دکمه. */
  .panel h3 .tx-go, .panel h4 .tx-go{
    float:inline-end; display:inline-flex; align-items:center; gap:5px;
    font:inherit; font-size:11px; font-weight:600; cursor:pointer;
    padding:3px 9px; border-radius:8px; margin-top:-2px;
    background:transparent; color:var(--ink-faint);
    border:1px solid var(--card-border);
    transition:color .15s, border-color .15s, background .15s;
  }
  .panel h3 .tx-go:hover, .panel h4 .tx-go:hover{
    color:var(--brass-ink); border-color:var(--brass);
    background:var(--brass-bg);
  }
  .panel h3 .tx-go:disabled, .panel h4 .tx-go:disabled{ opacity:.5; cursor:default; }
  .panel h3 .tx-go svg.st-ic, .panel h4 .tx-go svg.st-ic{ width:12px; height:12px; }
  @media (max-width:760px){
    .panel h3 .tx-go span{ display:none; }
    .panel h3 .tx-go, .panel h4 .tx-go{ padding:3px 7px; }
  }
  @media print{ .tx-go{ display:none !important; } }

  /* دکمهٔ «همهٔ جدول‌های این بخش». همان شکلِ دکمهٔ جدول، ولی کنارِ
     عنوانِ بخش می‌نشیند و .section-title خودش شناور نیست. */
  .section-title .tx-all{
    float:inline-end; display:inline-flex; align-items:center; gap:5px;
    font:inherit; font-size:11px; font-weight:600; cursor:pointer;
    padding:3px 9px; border-radius:8px; margin-top:2px;
    background:transparent; color:var(--ink-faint);
    border:1px solid var(--card-border);
    transition:color .15s, border-color .15s, background .15s;
  }
  .section-title .tx-all:hover{
    color:var(--brass-ink); border-color:var(--brass); background:var(--brass-bg);
  }
  .section-title .tx-all:disabled{ opacity:.5; cursor:default; }
  .section-title .tx-all svg.st-ic{ width:12px; height:12px; }
  @media (max-width:760px){ .section-title .tx-all span{ display:none; } }

  /* نوارِ ساختگی برای پانلی که سرتیتر ندارد: فقط جا برای دکمه، بی
     هیچ وزنِ دیداری. */
  .panel > .tx-bar{ min-height:0; margin:0 0 4px; }
  .panel > .tx-bar::after{ content:""; display:block; clear:both; }
  .panel .sh-bar .tx-go, .panel .toolbar .tx-go, .panel .vm-head .tx-go,
  .panel > .tx-bar .tx-go{
    float:inline-end; display:inline-flex; align-items:center; gap:5px;
    font:inherit; font-size:11px; font-weight:600; cursor:pointer;
    padding:3px 9px; border-radius:8px;
    background:transparent; color:var(--ink-faint);
    border:1px solid var(--card-border);
    transition:color .15s, border-color .15s, background .15s;
  }
  .panel .sh-bar .tx-go:hover, .panel .toolbar .tx-go:hover,
  .panel .vm-head .tx-go:hover, .panel > .tx-bar .tx-go:hover{
    color:var(--brass-ink); border-color:var(--brass); background:var(--brass-bg);
  }
  .panel .sh-bar .tx-go svg.st-ic, .panel .toolbar .tx-go svg.st-ic,
  .panel .vm-head .tx-go svg.st-ic, .panel > .tx-bar .tx-go svg.st-ic{
    width:12px; height:12px;
  }
