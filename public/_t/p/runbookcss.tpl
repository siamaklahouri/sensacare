  /* ---------- رانبوک‌ها ---------- */
  .rb-bar{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px; }
  .rb-bar input{
    flex:1 1 240px; max-width:360px; font-family:inherit; font-size:12.5px;
    padding:7px 12px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .rb-bar input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .rb-count{ font-size:11.5px; color:var(--ink-faint); }

  .rb-card{
    background:var(--white); border:1px solid var(--card-border); border-radius:13px;
    margin-bottom:9px; overflow:hidden;
  }
  .rb-card.is-edit{ border-color:var(--brass); padding:12px 14px; }
  .rb-head{
    display:flex; align-items:center; gap:10px; padding:12px 14px; cursor:pointer;
  }
  .rb-head:hover{ background:var(--paper); }
  .rb-caret{ flex:none; font-size:11px; color:var(--ink-faint); }
  .rb-ttl{ flex:1 1 auto; min-width:0; font-size:13px; font-weight:700; color:var(--ink); }
  .rb-tag{
    font-size:10.5px; font-weight:700; color:var(--brass-ink); background:var(--brass-bg);
    border-radius:999px; padding:2px 9px; margin-inline-start:6px; white-space:nowrap;
  }
  .rb-prog{ flex:none; font-size:11.5px; color:var(--ink-faint); white-space:nowrap; }
  .rb-prog.is-done{ color:var(--green-ink, #137a4a); font-weight:700; }
  .rb-bar-i, .rb-bar > i{ display:block; height:100%; }
  .rb-head .rb-bar{
    flex:0 0 70px; height:6px; border-radius:999px; background:var(--paper-deep);
    overflow:hidden; margin:0;
  }
  .rb-head .rb-bar i{ display:block; height:100%; background:var(--brass); border-radius:999px; }

  .rb-body{ padding:0 14px 12px; border-top:1px solid var(--line, var(--card-border)); }
  .rb-steps{ margin:10px 0 0; padding-inline-start:0; list-style:none; counter-reset:rb; }
  .rb-steps li{
    counter-increment:rb; display:flex; align-items:flex-start; gap:9px;
    padding:7px 0; border-bottom:1px dashed rgba(11,37,69,.07);
  }
  .rb-steps li:last-child{ border-bottom:none; }
  .rb-steps label{ display:flex; align-items:flex-start; gap:9px; cursor:pointer; width:100%; }
  .rb-steps label::before{
    content:counter(rb); flex:none; width:20px; height:20px; border-radius:999px;
    background:var(--paper-deep); color:var(--ink-faint);
    font-size:10.5px; font-weight:700; display:grid; place-items:center; margin-top:1px;
  }
  .rb-steps input{
    margin-top:3px; flex:none; width:15px; height:15px; accent-color:var(--brass);
  }
  .rb-steps span{ flex:1 1 auto; min-width:0; font-size:12.5px; line-height:1.9; color:var(--ink); }
  .rb-steps li.is-done span{ color:var(--ink-faint); text-decoration:line-through; }
  .rb-steps li.is-done label::before{ background:var(--green-bg,#e8f6ef); color:var(--green-ink,#137a4a); }

  .rb-acts{ display:flex; gap:7px; margin-top:11px; align-items:center; }
  .rb-empty{ font-size:12.5px; color:var(--ink-faint); padding:10px 0; }
  .rb-empty-box{
    text-align:center; padding:28px 14px; color:var(--ink-faint);
    border:1px dashed var(--card-border); border-radius:13px;
  }

  .rb-frow{ display:grid; grid-template-columns:2fr 1fr; gap:8px; margin-bottom:8px; }
  .rb-form input, .rb-form textarea{
    width:100%; font-family:inherit; font-size:12.5px; line-height:1.9; color:var(--ink);
    padding:8px 11px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); resize:vertical;
  }
  .rb-form input:focus-visible, .rb-form textarea:focus-visible{
    outline:2px solid var(--brass); outline-offset:1px;
  }
  .rb-facts{ display:flex; gap:8px; margin-top:8px; align-items:center; flex-wrap:wrap; }
  .rb-hint{ font-size:11px; color:var(--ink-faint); }

  @media (max-width:760px){
    .rb-frow{ grid-template-columns:1fr; }
    .rb-head .rb-bar{ display:none; }
  }
  @media print{
    .rb-bar, .rb-acts{ display:none !important; }
    .rb-body{ display:block !important; }
  }
