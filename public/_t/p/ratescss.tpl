  /* ---------- قیمتِ بازار ---------- */
  .rt-head{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px; }
  .rt-when{ font-size:11.5px; color:var(--ink-soft); }
  .rt-old{ color:var(--amber-ink, #8A6D1F); font-weight:600; }
  #ratesGo.spin svg.st-ic{ animation:rtspin .8s linear infinite; }
  @keyframes rtspin{ to{ transform:rotate(-360deg); } }

  .rt-msg{ font-size:12px; color:var(--ink-soft); padding:9px 12px; border-radius:10px;
    background:var(--paper); border:1px solid var(--card-border); margin-bottom:12px; }
  .rt-msg.bad{ color:var(--red-ink); background:var(--red-bg); border-color:transparent; }

  .rt-grp{ margin-bottom:16px; }
  .rt-gh{ display:flex; align-items:center; gap:7px; font-size:12px; font-weight:700;
    color:var(--ink-soft); margin-bottom:8px; }
  .rt-gh svg.st-ic{ width:15px; height:15px; color:var(--brass-ink); }

  .rt-list{ display:grid; gap:8px; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); }

  /* هر قیمت یک ردیفِ چهارستونه: نام، قیمت، تغییر، سقف و کف. روی
     گوشی ستونِ سقف/کف می‌رود و سه‌تا می‌ماند — آن عدد در جیب کسی
     را نجات نمی‌دهد ولی عرض را می‌خورد. */
  .rt-row{
    display:grid; grid-template-columns:1fr auto auto auto; gap:10px; align-items:center;
    padding:11px 13px; border-radius:12px;
    background:var(--white); border:1px solid var(--card-border);
    position:relative; overflow:hidden;
  }
  .rt-row::before{
    content:""; position:absolute; top:0; bottom:0; inset-inline-start:0; width:3px;
    background:var(--ink-faint); opacity:.35;
  }
  .rt-row.up::before{ background:var(--green-ink); opacity:1; }
  .rt-row.down::before{ background:var(--red-ink); opacity:1; }

  .rt-nm{ font-size:12.5px; font-weight:600; min-width:0; }
  .rt-pr{ font-family:var(--font-display); font-size:15px; font-weight:700;
    white-space:nowrap; letter-spacing:-.2px; }
  .rt-u{ font-size:10px; font-weight:500; color:var(--ink-faint); margin-inline-start:4px; }

  .rt-dl{ display:flex; flex-direction:column; align-items:flex-end; gap:1px; white-space:nowrap; }
  .rt-chg, .rt-pct{ font-size:11px; font-weight:600; font-variant-numeric:tabular-nums; }
  .rt-row.up .rt-chg, .rt-row.up .rt-pct{ color:var(--green-ink); }
  .rt-row.down .rt-chg, .rt-row.down .rt-pct{ color:var(--red-ink); }
  .rt-pct{ opacity:.8; }
  .rt-flat{ font-size:11px; color:var(--ink-faint); }

  .rt-hl{ display:flex; flex-direction:column; align-items:flex-end; gap:1px;
    font-size:10px; color:var(--ink-faint); white-space:nowrap;
    padding-inline-start:9px; border-inline-start:1px solid var(--line); }

  @media (max-width:760px){
    .rt-list{ grid-template-columns:1fr; }
    .rt-hl{ display:none; }
    .rt-row{ grid-template-columns:1fr auto auto; }
  }
  @media print{
    .rt-head .btn, #ratesGo{ display:none !important; }
    .rt-row{ break-inside:avoid; }
  }
  .rt-nap{ color:var(--ink-faint); }
