  /* دکمهٔ خروجیِ هر جدول، کنارِ سرتیترِ پانل. کوچک و خاموش:
     کارِ اصلیِ آن پانل جدول است، نه این دکمه. */
  .panel > h3 .tx-go{
    float:inline-end; display:inline-flex; align-items:center; gap:5px;
    font:inherit; font-size:11px; font-weight:600; cursor:pointer;
    padding:3px 9px; border-radius:8px; margin-top:-2px;
    background:transparent; color:var(--ink-faint);
    border:1px solid var(--card-border);
    transition:color .15s, border-color .15s, background .15s;
  }
  .panel > h3 .tx-go:hover{
    color:var(--brass-ink); border-color:var(--brass);
    background:var(--brass-bg);
  }
  .panel > h3 .tx-go:disabled{ opacity:.5; cursor:default; }
  .panel > h3 .tx-go svg.st-ic{ width:12px; height:12px; }
  @media (max-width:760px){
    .panel > h3 .tx-go span{ display:none; }
    .panel > h3 .tx-go{ padding:3px 7px; }
  }
  @media print{ .tx-go{ display:none !important; } }
