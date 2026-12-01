  /* ---------- فشرده‌ساز فایل ---------- */
  .zp-grid{ align-items:start; }

  .zp-drop{
    display:flex; flex-direction:column; align-items:center; gap:6px;
    text-align:center; padding:22px 14px; margin-bottom:12px;
    border:2px dashed var(--card-border); border-radius:14px;
    background:var(--paper-soft, var(--white)); transition:border-color .15s, background .15s;
  }
  .zp-drop.is-over{ border-color:var(--brass); background:var(--brass-bg); }
  .zp-drop-ic{ font-size:26px; line-height:1; }
  .zp-drop-t{ font-size:13px; font-weight:700; color:var(--ink); }
  .zp-drop-s{ font-size:11.5px; color:var(--ink-faint); }
  .zp-drop .btn{ margin-top:4px; }

  .zp-bar{
    display:flex; flex-wrap:wrap; gap:8px; align-items:center;
    justify-content:space-between; margin-bottom:8px;
  }
  .zp-count{ font-size:11.5px; color:var(--ink-faint); }

  .zp-list{ max-height:340px; overflow:auto; }
  .zp-row{
    display:flex; align-items:center; gap:8px;
    background:var(--white); border:1px solid var(--card-border); border-radius:11px;
    padding:7px 11px; margin-bottom:6px;
  }
  .zp-n{
    flex:1 1 auto; min-width:0; font-size:12.5px; color:var(--ink);
    overflow:hidden; text-overflow:ellipsis; white-space:nowrap; direction:ltr; text-align:start;
  }
  .zp-s{ font-size:11px; color:var(--ink-faint); white-space:nowrap; }
  .zp-empty{
    font-size:12px; color:var(--ink-faint); text-align:center;
    padding:14px 10px; border:1px dashed var(--card-border); border-radius:11px;
  }

  .zp-chk{
    display:flex; align-items:center; gap:7px;
    font-size:12.5px; font-weight:600; color:var(--ink); cursor:pointer;
  }
  .zp-hint{ margin:6px 0 0; }
  .zp-opts{ display:flex; flex-wrap:wrap; gap:10px; margin-top:10px; }
  .zp-f{
    display:flex; align-items:center; gap:6px;
    font-size:12px; color:var(--ink-soft);
  }
  .zp-f select{
    font-family:inherit; font-size:12px; padding:5px 9px; border-radius:9px;
    border:1.5px solid var(--card-border); background:var(--white); color:var(--ink);
  }

  .zp-go{ margin-top:14px; }
  .zp-out{ margin-top:10px; font-size:12.5px; color:var(--ink-soft); min-height:18px; }
  .zp-out.is-ok{ color:var(--ink); font-weight:600; }
  .zp-out.is-warn{ color:var(--danger, #b4381f); }
  .zp-foot{ margin-top:12px; }
