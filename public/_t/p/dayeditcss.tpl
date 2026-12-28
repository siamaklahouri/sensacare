.daily-plan-table td.editable-text input, .daily-plan-table td select{ width:100%; box-sizing:border-box; }
  /* «✅ تاریخ انجام» در دو خط می‌شکست و سرِ ستون را دو برابر
     می‌کرد. ستون کمی پهن‌تر شد و عنوان دیگر نمی‌شکند. */
  .daily-plan-table th.nowrap{ white-space:nowrap; }
  .daily-date-cell{ color:var(--ink-faint); font-size:11.5px; white-space:nowrap; text-align:center; }
  /* تاریخِ انجام: تا وقتی کار تمام نشده «—» است و کم‌رنگ می‌ماند؛
     تمام که شد، سبز می‌شود تا با یک نگاه معلوم باشد. */
  .daily-done-cell.on{ color:var(--green-ink); font-weight:600; }
  /* خالی که باشد خودش خط تیره نشان می‌دهد. خطِ تیره را داخلِ خانه
     نمی‌نویسیم: خانه contenteditable است و «—» جزوِ متنش می‌شد،
     یعنی تقویم می‌خواست آن را تاریخ بخواند و ذخیره‌اش هم می‌کرد. */
  .daily-done-cell:empty::before{ content:"—"; color:var(--ink-faint); }
  .daily-done-cell{ cursor:pointer; }
  .daily-done-cell:focus-visible{ outline:2px solid var(--brass); outline-offset:-2px; }