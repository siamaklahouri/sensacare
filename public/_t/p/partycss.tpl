/* پروندهٔ طرف‌حساب: یک نام، هرچه از او در کارتابل هست. */
.pty-head{ display:flex; align-items:center; gap:9px; flex-wrap:wrap; margin-bottom:10px; }
.pty-head select{
  font-family:var(--font-body); font-size:13px; color:var(--ink);
  background:var(--white); border:1px solid var(--line); border-radius:9px;
  padding:7px 10px; min-width:200px; max-width:100%;
}
.pty-head select:hover{ border-color:var(--brass); }
.pty-count{ color:var(--ink-faint); font-size:12px; }
.pty-empty{ color:var(--ink-faint); font-size:12.5px; margin:6px 0; }
.pty-sums{ display:flex; flex-wrap:wrap; gap:8px; margin:4px 0 12px; }
.pty-sum{
  display:flex; flex-direction:column; gap:2px;
  border:1px solid var(--line); border-radius:10px; padding:7px 11px;
  background:var(--paper-2); min-width:110px;
}
.pty-sum i{ font-style:normal; color:var(--ink-faint); font-size:11px; }
.pty-sum b{ color:var(--ink); font-size:13.5px; font-weight:700; }
.pty-grp{ margin-bottom:14px; }
.pty-grp h4{ margin:0 0 5px; font-size:13px; color:var(--ink-soft); font-weight:700; }
.pty-grp h4 i{ font-style:normal; color:var(--ink-faint); font-weight:400; font-size:11.5px; }
.pty-note{ color:var(--ink-faint); font-size:11.5px; margin:0 0 5px; }
.pty-tw{ overflow-x:auto; }
.pty-t{ border-collapse:collapse; width:100%; font-size:12px; }
.pty-t th, .pty-t td{
  border:1px solid var(--line); padding:5px 8px; text-align:right; white-space:nowrap;
}
.pty-t th{ background:var(--paper-2); color:var(--ink-soft); font-weight:600; }
.pty-t .pty-m{ font-variant-numeric:tabular-nums; }
.pty-t .pty-tot td{ background:var(--paper-2); font-weight:700; color:var(--ink); }
