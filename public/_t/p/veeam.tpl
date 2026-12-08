<!-- گزارشِ Veeam Backup & Replication
     ================================================================
     این بخش برعکسِ بقیهٔ بخش‌های کارتابل است: داده‌اش را کاربر وارد
     نمی‌کند و اصلاً از این صفحه نمی‌آید. سرورِ sltech به شبکهٔ داخلیِ
     شرکت دسترسی ندارد، پس نمی‌تواند خودش سراغِ Veeam برود؛ یک اسکریپتِ
     کوچک آن طرف می‌نشیند، از REST APIِ خودِ Veeam می‌پرسد و نتیجه را
     با کلیدِ مخصوصِ خودش می‌فرستد.

     پس این‌جا هیچ خانه‌ای نوشتنی نیست و هیچ دکمهٔ «افزودن» ندارد —
     آینه است، نه دفتر. -->
<section class="view" id="view-veeam" data-feat="view:veeam">
  <div class="section-title">VeeamBackup</div>
  <div class="section-sub">وضعیتِ جاب‌های Veeam Backup &amp; Replication —
    گزارش را اسکریپتِ روی شبکهٔ شرکت می‌فرستد و این‌جا فقط دیده می‌شود.</div>

  <div class="cards" id="veeamCards"></div>

  <div class="panel">
    <div class="vm-head">
      <h3><svg class="h-ic ic-shield" aria-hidden="true"><use href="#i-shield"></use></svg> جاب‌های بکاپ</h3>
      <span class="save-hint" id="veeamWhen"></span>
    </div>
    <div id="veeamWarn" class="veeam-warn" hidden></div>
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:26px;">#</th>
          <th>نام جاب</th>
          <th style="width:110px;">نوع</th>
          <th style="width:120px;">نتیجهٔ آخر</th>
          <th style="width:110px;">وضعیت</th>
          <th style="width:150px;">آخرین اجرا</th>
          <th style="width:150px;">اجرای بعدی</th>
          <th style="width:100px;">تعداد آبجکت</th>
        </tr></thead>
        <tbody id="veeamBody"></tbody>
      </table>
    </div>
    <div class="hint2" id="veeamNote" style="margin-top:10px;"></div>
  </div>

  <div class="panel" id="veeamRepoPanel" hidden>
    <div class="vm-head">
      <h3><svg class="h-ic ic-server" aria-hidden="true"><use href="#i-server"></use></svg> مخزن‌های بکاپ</h3>
      <span class="save-hint" id="veeamRepoHint"></span>
    </div>
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:26px;">#</th>
          <th>نام مخزن</th>
          <th style="width:130px;">نوع</th>
          <th style="width:110px;">ظرفیت (GB)</th>
          <th style="width:110px;">آزاد (GB)</th>
          <th style="width:210px;">پر شده</th>
        </tr></thead>
        <tbody id="veeamRepoBody"></tbody>
      </table>
    </div>
  </div>

  <!-- پنجرهٔ جزئیاتِ یک ردیف. چرا پنجره و نه یک ستونِ دیگر: پیامِ
       Veeam چندخطی است و فهرستِ ماشین‌ها هم می‌تواند بیست‌تایی باشد —
       هر کدام در یک خانهٔ جدول، یا ردیف را سه‌برابر می‌کند یا بریده
       می‌شود و خوانده نمی‌شود. وسطِ صفحه باز می‌شود چون همان لحظه
       تنها چیزی است که طرف دارد می‌خواند. -->
  <div class="vpop" id="veeamPop" hidden>
    <div class="vpop-card" role="dialog" aria-modal="true" aria-label="جزئیاتِ اجرا">
      <div class="vpop-h">
        <span class="nm" id="veeamPopName"></span>
        <button type="button" class="vpop-x" id="veeamPopX" title="بستن">✕</button>
      </div>
      <div class="vpop-meta" id="veeamPopMeta"></div>
      <div id="veeamPopBody"></div>
    </div>
  </div>

  <div class="panel" id="veeamSessPanel" hidden>
    <div class="vm-head">
      <h3><svg class="h-ic ic-clock" aria-hidden="true"><use href="#i-clock"></use></svg> اجراهای اخیر</h3>
      <span class="save-hint" id="veeamSessHint"></span>
    </div>
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:26px;">#</th>
          <th>نام</th>
          <th style="width:120px;">نوع</th>
          <th style="width:110px;">نتیجه</th>
          <th style="width:150px;">شروع</th>
          <th style="width:150px;">پایان</th>
          <th style="width:90px;">مدت</th>
        </tr></thead>
        <tbody id="veeamSessBody"></tbody>
      </table>
    </div>
  </div>
</section>
