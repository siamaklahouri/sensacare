.topbar{ background:var(--white); } }
  .brand{ display:flex; align-items:center; gap:12px; }
  /* روی کاغذِ روشن، نشان گِرد بریده می‌شود تا مثل یک مستطیلِ چسبانده‌شده
     به نظر نرسد — همان کاری که پنل مدیر و صفحهٔ ورود می‌کنند. */
  .brand .mark{
    height:42px; width:42px; flex:none; display:block;
    border-radius:50%; object-fit:cover;
    box-shadow:0 3px 10px rgba(18,46,110,.22);
  }
  .brand .titles{ line-height:1.15; }