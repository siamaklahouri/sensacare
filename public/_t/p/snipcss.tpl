  /* ---------- اسکریپت‌خانه ---------- */
  .sp-bar{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:10px; }
  .sp-bar input{
    flex:1 1 240px; max-width:360px; font-family:inherit; font-size:12.5px;
    padding:7px 12px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .sp-bar input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .sp-count{ font-size:11.5px; color:var(--ink-faint); }

  .sp-tagbar{ display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px; }
  .sp-chip{
    font-family:inherit; font-size:11.5px; font-weight:600; cursor:pointer;
    color:var(--ink-soft); background:var(--white);
    border:1px solid var(--card-border); border-radius:999px; padding:4px 12px;
  }
  .sp-chip:hover{ border-color:var(--brass); color:var(--brass-ink); }
  .sp-chip.on{ background:var(--brass-bg); border-color:var(--brass); color:var(--brass-ink); }

  .sp-card{
    background:var(--white); border:1px solid var(--card-border); border-radius:13px;
    padding:12px 14px; margin-bottom:10px;
  }
  .sp-card.is-edit{ border-color:var(--brass); }
  .sp-head{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; }
  .sp-ttl{ font-size:13px; font-weight:700; color:var(--ink); min-width:0; }
  .sp-tag{
    font-size:10.5px; font-weight:700; color:var(--brass-ink); background:var(--brass-bg);
    border-radius:999px; padding:2px 9px; margin-inline-start:6px; white-space:nowrap;
  }
  .sp-acts{ display:flex; gap:6px; align-items:center; flex:none; }

  /* متنِ دستور دست‌نخورده: چپ‌چین، تک‌فاصله، و بی‌تبدیلِ رقم. */
  .sp-body{
    margin:10px 0 0; padding:10px 12px; border-radius:10px;
    background:var(--paper); border:1px solid var(--line, var(--card-border));
    font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size:12px; line-height:1.9; color:var(--ink);
    white-space:pre-wrap; word-break:break-word; overflow-x:auto;
  }

  .sp-form{ display:block; }
  .sp-frow{ display:grid; grid-template-columns:2fr 1fr; gap:8px; margin-bottom:8px; }
  .sp-form input, .sp-form textarea{
    width:100%; font-family:inherit; font-size:12.5px; color:var(--ink);
    padding:8px 11px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white);
  }
  .sp-form textarea{
    font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size:12px; line-height:1.9; resize:vertical;
  }
  .sp-form input:focus-visible, .sp-form textarea:focus-visible{
    outline:2px solid var(--brass); outline-offset:1px;
  }
  .sp-facts{ display:flex; gap:8px; margin-top:8px; }

  .sp-empty{
    text-align:center; padding:28px 14px; color:var(--ink-faint);
    border:1px dashed var(--card-border); border-radius:13px;
  }

  @media (max-width:760px){ .sp-frow{ grid-template-columns:1fr; } }
  @media print{ .sp-bar, .sp-tagbar, .sp-acts{ display:none !important; } }
