  /* ---------- محاسبهٔ زیرشبکه ---------- */
  .sn-grid{ display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:10px; align-items:end; }
  .sn-f label{ display:block; font-size:11.5px; color:var(--ink-soft); margin-bottom:5px; }
  .sn-f input{
    width:100%; font-family:inherit; font-size:13px; direction:ltr; text-align:left;
    padding:8px 11px; border-radius:10px; border:1.5px solid var(--card-border);
    background:var(--white); color:var(--ink);
  }
  .sn-f input:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
  .sn-hint{ font-size:11.5px; color:var(--ink-faint); margin-top:9px; }

  .sn-t{ width:100%; border-collapse:collapse; margin-top:12px; }
  .sn-t td{ font-size:12.5px; padding:6px 0; border-bottom:1px dashed rgba(11,37,69,.07); }
  .sn-t tr:last-child td{ border-bottom:none; }
  .sn-k{ color:var(--ink-soft); width:46%; }
  .sn-v{ font-weight:700; color:var(--ink); }
  .sn-v.is-ltr{ direction:ltr; text-align:left; font-variant-numeric:tabular-nums; }
  .sn-bad{ font-size:12.5px; color:var(--red-ink, #A6222B); margin-top:12px; }
  .sn-yes{ color:var(--green-ink, #137a4a); font-weight:700; font-size:12.5px; }
  .sn-no{ color:var(--red-ink, #A6222B); font-weight:700; font-size:12.5px; }
  .sn-same{ margin-top:11px; min-height:19px; }

  @media (max-width:760px){ .sn-grid{ grid-template-columns:1fr; } }
