  /* ---------- فشرده‌ساز فایل ---------- */
  .zp-grid{ align-items:start; }
  .zp-panel{ display:flex; flex-direction:column; }

  .zp-drop{
    display:flex; flex-direction:column; align-items:center; gap:7px;
    text-align:center; padding:26px 14px; margin-bottom:12px; cursor:pointer;
    border:2px dashed var(--card-border); border-radius:16px;
    background:
      radial-gradient(120% 100% at 50% 0%, rgba(176,141,87,.07), transparent 70%),
      var(--white);
    transition:border-color .15s, background .15s, transform .15s;
  }
  .zp-drop:hover{ border-color:var(--brass); }
  .zp-drop.is-over{ border-color:var(--brass); background:var(--brass-bg); transform:scale(1.01); }
  .zp-drop-ic{ font-size:30px; line-height:1; }
  .zp-drop-t{ font-size:13.5px; font-weight:800; color:var(--ink); }
  .zp-drop .btn{ margin-top:2px; }

  .zp-bar{
    display:flex; flex-wrap:wrap; gap:8px; align-items:center;
    justify-content:space-between; margin-bottom:8px;
  }
  .zp-count{ font-size:12px; font-weight:700; color:var(--ink-soft); }

  .zp-list{ max-height:360px; overflow:auto; }
  .zp-row{
    display:flex; align-items:center; gap:9px;
    background:var(--white); border:1px solid var(--card-border); border-radius:12px;
    padding:8px 11px; margin-bottom:6px;
  }
  .zp-ic{ font-size:17px; line-height:1; flex:0 0 auto; }
  .zp-n{
    flex:1 1 auto; min-width:0; font-size:12.5px; font-weight:600; color:var(--ink);
    overflow:hidden; text-overflow:ellipsis; white-space:nowrap; direction:ltr; text-align:start;
  }
  .zp-s{ font-size:11px; color:var(--ink-faint); white-space:nowrap; }
  .zp-after{ color:var(--brass-ink); font-weight:700; margin-inline-start:4px; }
  .zp-tag{
    font-size:10.5px; font-weight:700; white-space:nowrap;
    border-radius:999px; padding:3px 9px; border:1px solid currentColor;
  }
  .zp-img{ color:var(--green-ink); }
  .zp-zip{ color:var(--brass-ink); }
  .zp-asis{ color:var(--ink-faint); }
  .zp-empty{
    font-size:12px; color:var(--ink-faint); text-align:center;
    padding:16px 10px; border:1px dashed var(--card-border); border-radius:12px;
  }

  .zp-hint{ margin:0 0 10px; }
  .zp-pres{ display:flex; flex-wrap:wrap; gap:6px; }
  .zp-pre{
    font-family:inherit; font-size:12px; font-weight:700; cursor:pointer;
    color:var(--ink-soft); background:var(--white);
    border:1.5px solid var(--card-border); border-radius:999px; padding:6px 13px;
    transition:border-color .12s, color .12s, background .12s;
  }
  .zp-pre:hover{ border-color:var(--brass); color:var(--brass-ink); }
  .zp-pre.on{ background:var(--brass-bg); border-color:var(--brass); color:var(--brass-ink); }
  .zp-prenote{
    font-size:11.5px; color:var(--ink-faint); margin-top:8px; min-height:16px;
    padding-inline-start:2px;
  }

  .zp-go{ margin-top:14px; }
  .zp-go .btn{ width:100%; justify-content:center; }

  .zp-prog{
    height:7px; border-radius:999px; overflow:hidden; margin-top:12px;
    background:var(--card-border);
  }
  .zp-prog-fill{
    height:100%; width:0; border-radius:999px;
    background:linear-gradient(90deg, var(--brass), var(--brass-ink));
    transition:width .18s ease;
  }

  .zp-out{ margin-top:12px; font-size:12.5px; color:var(--ink-soft); }
  .zp-out.is-warn{ color:var(--danger, #b4381f); font-weight:600; }
  .zp-step{ font-size:12px; color:var(--ink-faint); }

  .zp-res{
    border:1px solid var(--brass); border-radius:16px; padding:16px 14px; text-align:center;
    background:
      radial-gradient(120% 100% at 50% 0%, rgba(176,141,87,.10), transparent 70%),
      var(--white);
  }
  .zp-res-big{
    display:flex; align-items:baseline; justify-content:center; gap:9px; flex-wrap:wrap;
  }
  .zp-res-a{ font-size:14px; color:var(--ink-faint); text-decoration:line-through; }
  .zp-res-ar{ font-size:13px; color:var(--ink-faint); }
  .zp-res-b{ font-size:22px; font-weight:800; color:var(--ink); letter-spacing:-.2px; }
  .zp-res-pct{
    display:inline-block; margin-top:7px; font-size:12px; font-weight:800;
    color:var(--ink-faint); background:var(--paper-soft, var(--brass-bg));
    border-radius:999px; padding:3px 12px;
  }
  .zp-res-pct.is-good{ color:var(--green-ink); background:rgba(31,122,77,.10); }
  .zp-res-n{ font-size:11.5px; color:var(--ink-faint); margin-top:7px; }
  .zp-dls{ display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-top:12px; }
  .zp-why{
    margin:13px 0 0; padding:0; list-style:none; text-align:start;
    border-top:1px solid var(--card-border); padding-top:10px;
  }
  .zp-why li{
    font-size:11.5px; color:var(--ink-soft); line-height:1.75;
    padding-inline-start:2px;
  }
  .zp-foot{ margin-top:auto; padding-top:12px; }

  @media (max-width:700px){
    .zp-tag{ display:none; }
    .zp-res-b{ font-size:19px; }
  }
