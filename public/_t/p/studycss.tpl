  /* ---------- برنامهٔ درسی ---------- */
  .st-tabs{ display:flex; flex-wrap:wrap; gap:6px; margin-bottom:16px; }
  .st-tabs button{
    font-family:inherit; font-size:13px; font-weight:600; cursor:pointer;
    padding:9px 18px; border-radius:11px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink-soft);
  }
  .st-tabs button:hover{ border-color:var(--brass); color:var(--ink); }
  .st-tabs button.on{
    background:var(--brass); border-color:var(--brass); color:#fff;
  }
  .st-tabs button:focus-visible{ outline:2px solid var(--brass); outline-offset:2px; }

  .st-daybar{
    display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:14px;
  }
  .st-lbl{ font-size:12.5px; color:var(--ink-soft); }
  .st-date{
    font-family:inherit; font-size:13.5px; letter-spacing:.5px; width:140px;
    padding:8px 11px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink); text-align:center;
  }
  .st-date:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .st-wd{
    font-size:13px; font-weight:800; color:var(--brass-deep, var(--brass));
    background:var(--brass-bg); border-radius:9px; padding:7px 13px;
  }
  .st-dw{ display:inline-block; position:relative; }
  .st-month{
    font-family:var(--font-display); font-size:15.5px; font-weight:800; color:var(--ink);
    min-width:130px; text-align:center;
  }

  .st-tab td{ vertical-align:middle; }
  .st-no{ font-size:11.5px; color:var(--ink-faint); text-align:center; }
  .st-in{
    width:100%; box-sizing:border-box; font-family:inherit; font-size:12.5px;
    padding:6px 8px; border:1px solid transparent; border-radius:8px;
    background:transparent; color:var(--ink);
  }
  .st-in:hover{ border-color:var(--card-border); }
  .st-in:focus{ outline:none; border-color:var(--brass); background:var(--white); }
  .st-subj{ font-weight:600; }
  .st-has{ background:var(--brass-bg); }

  .st-time{ white-space:nowrap; }
  .st-trow{ display:flex; align-items:center; gap:3px; }
  .st-hm{ width:56px; text-align:center; letter-spacing:.4px; }
  .st-dash{ font-size:10.5px; color:var(--ink-faint); }
  .st-when{ font-size:12.5px; font-weight:700; color:var(--ink); letter-spacing:.3px; }
  .st-len{ font-size:10.5px; color:var(--ink-faint); padding-inline-start:3px; }

  /* سرستونِ هر روز در نمای هفتگی: نامِ روز و شمارهٔ همان تاریخ.
     دکمه است، چون زدنش همان روز را باز می‌کند. */
  .st-dayh{
    display:flex; flex-direction:column; align-items:center; gap:1px; width:100%;
    font-family:inherit; cursor:pointer; padding:4px 2px; border-radius:9px;
    border:1px solid transparent; background:transparent; color:inherit;
  }
  .st-dayh:hover{ background:var(--brass-bg); border-color:var(--brass); }
  .st-dayh:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .st-dn{ font-size:12px; font-weight:700; }
  .st-dd{ font-size:10.5px; color:var(--ink-faint); }
  .st-dayh.is-today{ background:var(--brass-bg); border-color:var(--brass); }
  .st-dayh.is-today .st-dd{ color:var(--brass-deep, var(--brass)); font-weight:700; }

  /* خانهٔ هفتگی: درس، و تیکِ همان روز گوشه‌اش */
  .st-cell{ display:flex; align-items:center; gap:3px; }
  .st-cell .st-in{ flex:1 1 auto; min-width:0; }
  .st-tick{
    flex:0 0 auto; width:21px; height:21px; border-radius:7px; cursor:pointer;
    font-family:inherit; font-size:11px; line-height:1;
    border:1.5px solid var(--card-border); background:var(--white); color:var(--ink-faint);
  }
  .st-tick:hover{ border-color:var(--brass); color:var(--brass); }
  .st-tick:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .st-tick.is-on{ background:#1E7A4A; border-color:#1E7A4A; color:#fff; font-weight:700; }
  [data-theme="dark"] .st-tick.is-on{ background:#2B8C59; border-color:#56B97E; }
  td.is-done{ background:#E3EFE7; }
  [data-theme="dark"] td.is-done{ background:rgba(30,122,74,.18); }

  .st-sj{ font-size:13px; font-weight:700; color:var(--ink); }
  .st-once{
    font-size:10px; color:var(--ink-faint); border:1px solid var(--card-border);
    border-radius:6px; padding:1px 6px; margin-inline-start:6px; white-space:nowrap;
  }
  .st-ok{ text-align:center; }
  .st-chk{
    display:inline-flex; align-items:center; gap:6px; cursor:pointer;
    font-size:12px; color:var(--ink-soft);
  }
  .st-chk input{ width:16px; height:16px; accent-color:var(--brass); cursor:pointer; }
  .st-acts{ text-align:center; }

  .st-bar, .st-add{
    display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:12px;
    padding-top:12px; border-top:1px dashed var(--card-border);
  }
  .st-add input{
    font-family:inherit; font-size:12.5px; padding:8px 10px;
    border:1.5px solid var(--card-border); border-radius:10px;
    background:var(--white); color:var(--ink); min-width:0;
  }
  .st-add input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  #stXFrom, #stXTo{ width:104px; text-align:center; }
  #stXSubj{ flex:1 1 240px; }

  /* ---------- تقویمِ ماه ---------- */
  .st-grid{
    display:grid; grid-template-columns:repeat(7, 1fr); gap:6px;
  }
  .st-gh{
    font-size:11px; font-weight:700; color:var(--ink-faint);
    text-align:center; padding-bottom:2px;
  }
  .st-gc{
    position:relative; display:flex; align-items:center; justify-content:center;
    min-height:62px; padding-bottom:7px;
    border-radius:11px; cursor:pointer; font-family:inherit;
    border:1.5px solid var(--card-border); background:var(--white); color:var(--ink-soft);
  }
  .st-gc:hover{ border-color:var(--brass); }
  .st-gc:focus-visible{ outline:2px solid var(--brass); outline-offset:2px; }
  .st-gc.is-pad{ border:0; background:transparent; cursor:default; }
  .st-gc.is-off{ background:var(--paper); color:var(--ink-faint); }
  .st-gc.is-miss{ border-color:rgba(180,56,31,.35); }
  .st-gc.is-part{ border-color:var(--brass); }
  .st-gc.is-full{ border-color:#1E7A4A; background:#E3EFE7; color:#17603a; }
  [data-theme="dark"] .st-gc.is-full{ background:rgba(30,122,74,.22); color:#8fd6b0; }
  .st-gn{ font-size:13px; font-weight:700; z-index:1; }
  /* نوارِ پیشرفتِ هر روز، افقی و تهِ خانه. اول عمودی و باریک بود و
     در روزهایی که هیچ خوانده نشده بود فقط یک خطِ خاکستریِ بی‌معنی
     کنارِ هر عدد می‌شد. */
  .st-gb{
    position:absolute; inset-inline:8px; bottom:6px; height:4px;
    border-radius:3px; background:var(--card-border); overflow:hidden;
  }
  .st-gb i{ display:block; height:100%; background:var(--brass); border-radius:3px; }

  .st-legend{
    display:flex; flex-wrap:wrap; gap:14px; align-items:center;
    margin-top:12px; font-size:11px; color:var(--ink-soft);
  }
  .st-legend span{ display:inline-flex; align-items:center; gap:5px; }
  .st-legend i{
    width:13px; height:13px; border-radius:5px; display:inline-block;
    border:1.5px solid var(--card-border); background:var(--white);
  }
  .st-legend i.is-full{ border-color:#1E7A4A; background:#E3EFE7; }
  /* راهنما باید همان چیزی باشد که توضیحش می‌دهد: خانهٔ پُر در شب
     قاعدهٔ خودش را داشت (بالاتر) ولی نشانِ راهنما نه، پس در تمِ
     تیره راهنما سبزِ روشن می‌ماند و با جدول نمی‌خواند. */
  [data-theme="dark"] .st-legend i.is-full{ background:rgba(30,122,74,.22); border-color:#56B97E; }
  .st-legend i.is-part{ border-color:var(--brass); }
  .st-legend i.is-miss{ border-color:rgba(180,56,31,.45); }
  .st-legend i.is-off{ background:var(--paper); }
  .st-legend-h{ color:var(--ink-faint); margin-inline-start:auto; }

  .st-pct{ white-space:nowrap; }
  .st-pbar{
    display:inline-block; width:84px; height:7px; border-radius:4px;
    background:var(--card-border); overflow:hidden; vertical-align:middle;
    margin-inline-end:7px;
  }
  .st-pbar i{ display:block; height:100%; background:var(--brass); border-radius:4px; }

  @media (max-width:700px){
    .st-tabs button{ flex:1 1 auto; padding:9px 10px; }
    #stXFrom, #stXTo{ flex:1 1 110px; width:auto; }
    #stXSubj{ flex:1 1 100%; }
    .st-legend-h{ margin-inline-start:0; }
  }

  /* روی کاغذ: زبانه‌ها و فرمِ افزودن معنی ندارند — خودِ جدول می‌ماند */
  html.kb-printing .kb-print .st-tabs,
  html.kb-printing .kb-print .st-legend-h{ display:none !important; }
