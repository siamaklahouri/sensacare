  /* ---------- شبا و بانک ---------- */
  .ib-grid{ align-items:start; }
  .ib-in{
    width:100%; font-family:inherit; font-size:15px; letter-spacing:.5px;
    padding:10px 13px; border-radius:11px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink); text-align:start;
  }
  .ib-in:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }

  .ib-out{ margin-top:11px; min-height:20px; }
  .ib-ok{ font-size:12.5px; font-weight:800; color:var(--green-ink); }
  .ib-bad{ font-size:12.5px; font-weight:700; color:var(--danger, #b4381f); line-height:1.8; }
  .ib-num{
    font-size:16px; font-weight:800; letter-spacing:1.2px; color:var(--ink);
    margin:6px 0 4px; overflow-wrap:anywhere;
  }
  .ib-bank{ font-size:12.5px; color:var(--ink-soft); }
  .ib-bank.ib-unknown{ color:var(--ink-faint); }
  .ib-acc{ font-size:12px; color:var(--ink-soft); margin-top:3px; }
  .ib-acts{ margin-top:9px; }
  .ib-wait{ font-size:12px; color:var(--ink-faint); }

  .ib-row{ display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
  .ib-f{ display:flex; flex-direction:column; gap:4px; font-size:11.5px; color:var(--ink-soft); }
  .ib-f-grow{ flex:1 1 220px; min-width:0; }
  .ib-f select, .ib-f input{
    font-family:inherit; font-size:13px; padding:8px 11px; border-radius:10px;
    border:1.5px solid var(--card-border); background:var(--white); color:var(--ink);
  }
  .ib-f-grow input{ width:100%; }

  .ib-warn{
    margin-top:12px; font-size:11.5px; line-height:1.95; color:var(--ink-soft);
    border-inline-start:3px solid var(--brass); padding:8px 12px;
    background:var(--brass-bg); border-radius:0 10px 10px 0;
  }

  .ib-hint{ margin:0 0 9px; }
  .ib-area{
    width:100%; font-family:inherit; font-size:13px; line-height:2;
    padding:10px 12px; border-radius:11px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink); resize:vertical;
  }
  .ib-area:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .ib-count{ font-size:11.5px; color:var(--ink-faint); }
  #ibBulkTab{ margin-top:10px; }
  #ibBulkTab .ib-cell-num{ font-size:12px; letter-spacing:.4px; white-space:nowrap; }
  .ib-yes{ color:var(--green-ink); font-weight:700; }
  .ib-no{ color:var(--danger, #b4381f); font-weight:700; }
  .ib-row-bad td{ background:rgba(180,56,31,.05); }

  @media (max-width:700px){
    .ib-num{ font-size:14px; letter-spacing:.6px; }
    #ibBulkTab .ib-cell-num{ white-space:normal; }
  }
