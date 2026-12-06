  /* سایهٔ لبهٔ جدولِ لغزان. روی پوستهٔ بیرونی می‌نشیند (scrollhint
     می‌سازدش)، نه روی خودِ قاب: داخلِ قاب با محتوا می‌لغزید و زیرِ
     سربرگِ جدول هم گم می‌شد. */
  .sx-host{ position:relative; }
  .sx-host::before, .sx-host::after{
    content:""; position:absolute; top:1px; bottom:1px; width:34px;
    pointer-events:none; opacity:0; transition:opacity .18s; z-index:4;
    border-radius:var(--radius, 12px);
  }
  .sx-host::before{
    right:1px; background:linear-gradient(to left, rgba(11,37,69,.30), rgba(11,37,69,0));
  }
  .sx-host::after{
    left:1px; background:linear-gradient(to right, rgba(11,37,69,.30), rgba(11,37,69,0));
  }
  .sx-host.sx-s::before{ opacity:1; }
  .sx-host.sx-e::after{ opacity:1; }
  [data-theme="dark"] .sx-host::before{ background:linear-gradient(to left, rgba(0,0,0,.5), rgba(0,0,0,0)); }
  [data-theme="dark"] .sx-host::after{ background:linear-gradient(to right, rgba(0,0,0,.5), rgba(0,0,0,0)); }
  @media print{ .sx-host::before, .sx-host::after{ display:none; } }
