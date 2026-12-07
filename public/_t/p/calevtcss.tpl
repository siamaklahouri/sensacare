  /* ---------- مناسبت‌های تقویم ---------- */
  .c2-evts{ display:flex; flex-direction:column; gap:3px; margin-top:4px; }
  .c2-evt{
    display:block; font-size:10.5px; font-weight:700; line-height:1.5;
    padding:2px 6px; border-radius:7px; overflow:hidden;
    text-overflow:ellipsis; white-space:nowrap;
    background:var(--brass-bg); color:var(--brass-ink);
    box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--brass) 28%, transparent);
  }
  /* مناسبتِ سالانه رنگِ خودش را دارد: تولد و سالگرد در هر ماهی که
     باشند یک جنس‌اند و باید از کارِ آن روز جدا دیده شوند. */
  .c2-evt.yr{
    background:color-mix(in srgb, #7a5af0 14%, var(--white));
    color:#5b3fd0;
    box-shadow:inset 0 0 0 1px color-mix(in srgb, #7a5af0 30%, transparent);
  }
  [data-theme="dark"] .c2-evt.yr{
    background:color-mix(in srgb, #a894ff 20%, transparent); color:#c9bcff;
  }

  .ce-head{
    font-size:12px; font-weight:800; color:var(--ink-soft);
    margin:16px 0 8px; padding-top:14px; border-top:1px solid var(--card-border);
  }
  .ce-list{ display:flex; flex-direction:column; gap:6px; }
  .ce-item{
    background:var(--paper); border:1px solid var(--card-border);
    border-radius:10px; padding:8px 10px;
  }
  /* یک ردیف، نه دو: دکمه‌ها نباید بپیچند زیرِ نام. آن‌چه جا کم
     می‌آورد متنِ «چند روز قبل» است و همان کوتاه می‌شود. */
  .ce-i1{ display:flex; align-items:center; gap:8px; flex-wrap:nowrap; font-size:12.5px; }
  .ce-i1 b{ color:var(--ink); flex:0 1 auto; min-width:0;
    overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ce-btns{ flex:0 0 auto; display:flex; gap:2px; }
  .ce-i2{ font-size:11.5px; color:var(--ink-faint); margin-top:3px; line-height:1.7; }
  .ce-badge{
    font-size:10px; font-weight:700; padding:1px 7px; border-radius:20px;
    background:color-mix(in srgb, #7a5af0 14%, var(--white)); color:#5b3fd0;
  }
  [data-theme="dark"] .ce-badge{ background:color-mix(in srgb, #a894ff 22%, transparent); color:#c9bcff; }
  .ce-ah{ font-size:10.5px; color:var(--ink-faint); margin-inline-start:auto;
    flex:0 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ce-del{
    border:0; background:transparent; cursor:pointer; padding:2px; line-height:0;
    border-radius:7px; color:var(--ink-faint);
  }
  .ce-del:hover{ background:var(--bad-bg, #FBECED); color:var(--bad-ink, #A6222B); }

  .ce-add{ margin-top:10px; display:flex; flex-direction:column; gap:7px; }
  .ce-in{
    width:100%; box-sizing:border-box; font-family:var(--font-body); font-size:12.5px;
    padding:8px 11px; border-radius:10px;
    border:1px solid var(--line); background:var(--white); color:var(--ink);
  }
  .ce-in:focus{ outline:2px solid var(--brass); outline-offset:1px; border-color:transparent; }
  .ce-yr{ display:flex; align-items:center; gap:7px; font-size:12px; color:var(--ink-soft); cursor:pointer; }
  .ce-ahl{ font-size:11.5px; font-weight:700; color:var(--ink-soft); margin-top:2px; }
  .ce-chips{ display:flex; flex-wrap:wrap; gap:6px; }
  .ce-chip{
    font-family:var(--font-body); font-size:11.5px; font-weight:600; cursor:pointer;
    padding:5px 11px; border-radius:20px;
    border:1px solid var(--line); background:var(--white); color:var(--ink-soft);
    transition:background .15s, color .15s, border-color .15s;
  }
  .ce-chip:hover{ border-color:var(--brass); color:var(--ink); }
  .ce-chip.on{
    background:var(--brass-bg); color:var(--brass-ink);
    border-color:color-mix(in srgb, var(--brass) 40%, transparent); font-weight:800;
  }
  .ce-save{ align-self:flex-start; }
  .ce-acts{ display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .ce-cancel{ background:transparent; border-color:var(--line); color:var(--ink-soft); }
  .ce-cancel:hover{ border-color:var(--brass); color:var(--ink); }
  .ce-add.edit{
    background:var(--brass-bg); border-radius:12px; padding:11px;
    box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--brass) 26%, transparent);
  }
  .ce-editing{ font-size:11px; font-weight:800; color:var(--brass-ink); }
  .ce-item.on{ box-shadow:inset 0 0 0 2px color-mix(in srgb, var(--brass) 45%, transparent); }
  .ce-ed{
    border:0; background:transparent; cursor:pointer; padding:2px; line-height:0;
    border-radius:7px; color:var(--ink-faint);
  }
  .ce-ed:hover{ background:var(--brass-bg); color:var(--brass-ink); }

  /* تاریخ و ساعت کنارِ هم — دو چیزِ کوتاه که یک ردیفِ کامل نمی‌خواهند */
  .ce-two{ display:grid; grid-template-columns:1fr 1fr; gap:7px; }
  .ce-fl{ display:flex; flex-direction:column; gap:4px; font-size:11px; color:var(--ink-faint); font-weight:700; }

  /* ---------- در راه ---------- */
  .ce-up{ margin-top:4px; }
  .ce-uprow{
    display:flex; align-items:center; gap:8px; width:100%; text-align:start;
    font-family:var(--font-body); font-size:12px; cursor:pointer;
    padding:7px 10px; margin-bottom:5px; border-radius:10px;
    border:1px solid var(--card-border); background:var(--white); color:var(--ink);
  }
  .ce-uprow:hover{ border-color:var(--brass); }
  .ce-upn{ flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700; }
  .ce-upd{ flex:0 0 auto; font-size:11px; color:var(--ink-faint); }
  .ce-plain{ font-size:13px; color:var(--ink-soft); line-height:1.9; text-align:center; }
  .ce-rep select.ce-in{ cursor:pointer; }

  /* ---------- وضعیتِ اعلان ---------- */
  .ce-note{
    display:flex; align-items:flex-start; gap:7px; flex-wrap:wrap;
    font-size:11.5px; line-height:1.85; padding:8px 10px; border-radius:10px;
    background:var(--amber-bg); color:var(--ink-soft);
    box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--amber) 26%, transparent);
  }
  .ce-note.on{
    background:color-mix(in srgb, #1E7A4A 9%, var(--white));
    box-shadow:inset 0 0 0 1px color-mix(in srgb, #1E7A4A 24%, transparent);
  }
  [data-theme="dark"] .ce-note.on{ background:color-mix(in srgb, #5FB07E 14%, transparent); }
  .ce-note svg{ flex:0 0 auto; margin-top:3px; }
  .ce-pon{
    font-family:var(--font-body); font-size:11.5px; font-weight:800; cursor:pointer;
    padding:3px 10px; border-radius:20px; border:0;
    background:var(--brass); color:#fff;
  }
  .ce-pon:hover{ filter:brightness(1.08); }
  .ce-pon[disabled]{ opacity:.6; cursor:default; }

  /* ---------- پاپ‌آپِ یادآوری ---------- */
  .ce-ov{
    position:fixed; inset:0; z-index:9997; display:none;
    align-items:center; justify-content:center; padding:20px;
    background:rgba(11,37,69,.46); backdrop-filter:blur(2px);
  }
  .ce-ov.open{ display:flex; animation:ceIn .18s ease; }
  @keyframes ceIn{ from{ opacity:0 } to{ opacity:1 } }
  .ce-pop{
    background:var(--white); color:var(--ink);
    border-radius:16px; padding:22px 22px 18px; width:min(420px, 100%);
    box-shadow:0 18px 60px rgba(11,37,69,.3); text-align:center;
    animation:cePop .22s cubic-bezier(.2,.8,.3,1);
  }
  @keyframes cePop{ from{ transform:translateY(10px) scale(.97) } to{ transform:none } }
  .ce-pop .ce-ic{ width:34px; height:34px; color:var(--brass); margin-bottom:6px; }
  .ce-ttl{ font-family:var(--font-display); font-size:16px; font-weight:800; margin-bottom:12px; }
  .ce-body{ display:flex; flex-direction:column; gap:9px; margin-bottom:16px; text-align:start; }
  .ce-row{
    background:var(--paper); border:1px solid var(--card-border);
    border-radius:11px; padding:9px 12px;
  }
  .ce-r1{ display:flex; align-items:center; gap:8px; font-size:13px; }
  .ce-r1 b{ flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .ce-when{
    flex:0 0 auto; font-size:10.5px; font-weight:800; padding:2px 8px; border-radius:20px;
    background:var(--brass-bg); color:var(--brass-ink);
  }
  .ce-r2{ font-size:11.5px; color:var(--ink-faint); margin-top:3px; }
  .ce-r3{ font-size:11.5px; color:var(--ink-soft); margin-top:4px; line-height:1.7; }
  .ce-ok{ min-width:130px; }
  @media (max-width:520px){
    .ce-pop{ padding:18px 16px 14px; }
    .ce-ttl{ font-size:14.5px; }
  }
  @media print{ .ce-ov{ display:none !important; } }
