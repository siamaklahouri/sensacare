/* پنجرهٔ وصل‌کردنِ خبرها. همان شکلِ گشتِ اولِ کار، تا دو پنجرهٔ
   هم‌کار دو جور دیده نشوند.

   رنگ‌ها همه از توکن‌های خودِ کارتابل می‌آیند و هیچ‌کدام مقدارِ
   پشتیبان ندارند. نسخهٔ اول نام‌هایی مثل «--card» و «--brand» داشت
   که در این صفحه اصلاً تعریف نشده‌اند، پس همیشه به مقدارِ پشتیبانِ
   روشن می‌افتاد — و روی تمِ تیره، یک پنجرهٔ سفید وسطِ صفحه. */
.dlbox[hidden]{ display:none; }
.dl-scrim{
  position:fixed; inset:0; background:rgba(15,18,26,.55);
  backdrop-filter:blur(2px); z-index:9000;
}
.dl-pop{
  position:fixed; z-index:9001; inset-inline:16px; top:50%;
  transform:translateY(-50%); margin-inline:auto; max-width:430px;
  background:var(--white); color:var(--ink);
  border:1px solid var(--line); border-radius:18px;
  padding:20px 20px 14px; box-shadow:0 18px 50px rgba(15,18,26,.28);
  text-align:center;
}
.dl-top{ width:30px; height:30px; opacity:.85; margin-bottom:6px; }
.dl-pop h4{ margin:0 0 8px; font-size:16px; }
.dl-body{ margin:0 0 10px; font-size:13px; line-height:2; color:var(--ink-soft); }
.dl-note{
  margin:0 0 14px; font-size:12.5px; line-height:2; text-align:start;
  background:var(--paper); border:1px solid var(--line);
  border-radius:12px; padding:10px 12px; color:var(--ink-soft);
}
.dl-btns{ display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
.dl-go{
  border:0; border-radius:12px; padding:10px 20px; font:inherit; font-size:13.5px;
  background:var(--brass); color:#fff; cursor:pointer;
}
.dl-go:hover{ filter:brightness(1.06); }
.dl-wait{ font-size:12.5px; color:var(--ink-faint); }
.dl-state{ margin:12px 0 0; font-size:12.5px; line-height:1.9; }
.dl-state[hidden]{ display:none; }
.dl-good{ color:var(--green); }
.dl-bad{ color:var(--red); }
.dl-wait{ color:var(--ink-faint); }
.dl-f{ margin-top:10px; }
.dl-skip{
  border:0; background:transparent; color:var(--ink-faint);
  font:inherit; font-size:12.5px; cursor:pointer; padding:6px 10px;
}
.dl-skip:hover{ color:var(--ink); }

/* نشانِ «وصل است» در تنظیمات */
.dl-chip{
  display:inline-flex; align-items:center; gap:6px; font-size:12.5px;
  background:var(--green-bg); color:var(--green);
  border:1px solid var(--green); border-radius:999px; padding:4px 6px 4px 12px;
}
.dl-x{
  border:0; background:transparent; color:inherit; cursor:pointer;
  font:inherit; line-height:1; padding:2px 4px; opacity:.75;
}
.dl-x:hover{ opacity:1; }

/* ادمین خاموشش کرده: «وصل است» به‌تنهایی این‌جا دروغ می‌شود. */
.dl-off{ font-size:12.5px; color:var(--amber); margin-inline-start:8px; }

/* «چه چیزهایی در پیام باشد» — تیک‌هایی که خودِ کاربر می‌زند. */
.dl-pick{ margin-top:12px; border-top:1px solid var(--line); padding-top:10px; }
.dl-pick h4{ margin:0 0 7px; font-size:12.5px; color:var(--ink-soft); font-weight:700; }
.dl-picks{ display:flex; flex-direction:column; gap:5px; margin-bottom:7px; }
.dl-pk{ display:flex; align-items:center; gap:8px; font-size:12.5px; color:var(--ink); cursor:pointer; }
.dl-pk input{ accent-color:var(--brass); width:15px; height:15px; flex:none; cursor:pointer; }

/* ---------- نوارِ «وصل نیست» ----------

   زیرِ نوارِ بالا می‌نشیند و تا وصل‌نشدن می‌ماند. رنگش کهربایی است نه
   قرمز: چیزی خراب نیست، چیزی هنوز روشن نشده. و جای بستن ندارد —
   عمداً، چون نسخهٔ قبلی دقیقاً به‌خاطرِ بسته‌شدن به هیچ‌جا نرسید. */
.dl-bar{
  display:flex; align-items:center; gap:10px; flex-wrap:wrap;
  margin:0 0 12px; padding:9px 13px;
  background:var(--amber-bg); color:var(--ink);
  border:1px solid var(--amber); border-radius:10px;
  font-size:13px;
}
.dl-bar b{ color:var(--amber); font-weight:700; }
.dl-bar .dl-bar-t{ flex:1 1 220px; min-width:0; line-height:1.7; }
.dl-bar .btn{ flex:none; }
@media (max-width:600px){
  .dl-bar{ font-size:12.5px; padding:8px 11px; }
}
