  /* ---------- ساعت‌چین ---------- */
  .tp-pop{
    position:fixed; z-index:92; display:flex; gap:6px; padding:8px;
    background:var(--white); border:1px solid var(--line, var(--card-border));
    border-radius:13px; box-shadow:var(--shadow-lg);
  }
  .tp-pop[hidden]{ display:none; }
  .tp-col{ display:flex; flex-direction:column; gap:4px; }
  .tp-h{ font-size:10.5px; color:var(--ink-faint); text-align:center; }
  .tp-list{
    display:flex; flex-direction:column; gap:3px; max-height:188px;
    overflow-y:auto; padding-inline-end:3px;
  }
  .tp-list button{
    font-family:inherit; font-size:13px; letter-spacing:.5px; cursor:pointer;
    min-width:56px; padding:6px 10px; border-radius:8px; border:1px solid transparent;
    background:transparent; color:var(--ink);
  }
  .tp-list button:hover{ background:var(--brass-bg); }
  .tp-list button.on{ background:var(--brass); color:#fff; font-weight:700; }
  .tp-list button:focus-visible{ outline:2px solid var(--brass); outline-offset:1px; }
