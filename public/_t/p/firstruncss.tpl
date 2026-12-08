  /* ---------- روزِ اول ---------- */
  /* کارتی که منبعش خالی است: همان جعبهٔ بقیه، ولی عددش خطِ تیره است
     و زیرنویسش راهِ ورود. اندازه‌ها دست‌نخورده می‌مانند تا ردیفِ
     کارت‌ها با آمدن و رفتنِ این حالت بالا و پایین نپرد. */
  .fr-dash{ opacity:.45; }
  .stat.is-empty .fr-sub{ color:var(--ink-faint); }
  .fr-go{
    font:inherit; color:var(--brass-ink); background:none; border:0; padding:0;
    cursor:pointer; text-decoration:underline; text-underline-offset:2px;
  }
  .fr-go:hover{ color:var(--brand); }
  .fr-non{ color:var(--ink-faint); }
  .fr-dot{ opacity:.55; margin:0 1px; }

  /* نوارِ شروع */
  .fr-box{
    background:var(--white); border:1px solid var(--card-border);
    border-radius:var(--radius); padding:15px 17px; margin-bottom:16px;
    box-shadow:0 1px 2px rgba(11,37,69,.04), 0 6px 18px rgba(11,37,69,.06);
    position:relative; overflow:hidden;
  }
  .fr-box::before{
    content:""; position:absolute; top:0; right:0; left:0; height:3px;
    background:linear-gradient(to left, var(--brass),
      color-mix(in srgb, var(--brass) 30%, transparent) 78%, transparent);
  }
  .fr-top{ display:flex; align-items:flex-start; gap:10px; margin-bottom:13px; }
  .fr-top svg.st-ic{ width:20px; height:20px; flex:0 0 20px; color:var(--brass-ink); margin-top:1px; }
  .fr-ttl{ font-family:var(--font-display); font-size:14.5px; font-weight:700; color:var(--ink); }
  .fr-note{ font-size:11.5px; color:var(--ink-soft); margin-top:3px; line-height:1.6; }

  .fr-steps{ display:grid; gap:9px; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); }
  .fr-step{
    display:flex; align-items:center; gap:10px; text-align:start; width:100%;
    font:inherit; cursor:pointer; padding:10px 12px; border-radius:12px;
    background:var(--paper); border:1px solid var(--card-border); color:var(--ink);
    transition:border-color .15s, transform .12s, box-shadow .15s;
  }
  .fr-step:hover{
    border-color:color-mix(in srgb, var(--brass) 45%, var(--card-border));
    transform:translateY(-1px); box-shadow:0 2px 8px rgba(11,37,69,.07);
  }
  .fr-n{
    flex:0 0 22px; width:22px; height:22px; border-radius:50%;
    display:grid; place-items:center; font-size:11px; font-weight:700;
    background:var(--brass-bg); color:var(--brass-ink);
  }
  .fr-sb{ flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
  .fr-st{ font-size:12.5px; font-weight:600; }
  .fr-sn{ font-size:11px; color:var(--ink-soft); }
  .fr-step svg.st-ic{ width:17px; height:17px; flex:0 0 17px; color:var(--ink-faint); }

  @media (max-width:760px){
    .fr-box{ padding:13px 14px; }
    .fr-steps{ grid-template-columns:1fr; }
  }
  @media print{ .fr-box{ display:none !important; } }
