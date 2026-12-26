/* دسترسیِ فقط‌خواندنی: هرچه کارش عوض‌کردن است از جلوی چشم برداشته
   می‌شود. قفل روی سرور است؛ این‌جا فقط چیزی که کار نمی‌کند نشان
   داده نمی‌شود. */
.ro-bar{
  display:flex; align-items:center; gap:9px; justify-content:center;
  background:var(--amber-bg); color:var(--amber-ink);
  border-bottom:1px solid var(--amber);
  padding:8px 14px; font-size:12.5px; line-height:1.9;
}
.ro-bar .st-ic{ width:16px; height:16px; flex:none; }

html[data-ro="1"] .edit-toggle-wrap,
html[data-ro="1"] .edit-toggle-company,
html[data-ro="1"] .add-row,
html[data-ro="1"] .btn-del,
html[data-ro="1"] .col-del,
html[data-ro="1"] .btn-brass,
html[data-ro="1"] .btn-danger{ display:none !important; }

/* خانه‌های جدول دیده می‌شوند ولی دست نمی‌خورند. */
html[data-ro="1"] .view input:not([type="search"]),
html[data-ro="1"] .view select,
html[data-ro="1"] .view textarea,
html[data-ro="1"] .view [contenteditable]{
  pointer-events:none;
  background:transparent;
}
