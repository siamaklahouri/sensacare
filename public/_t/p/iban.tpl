<!-- شبا و بانک — مشترکِ هر دو کارتابل -->
    <!-- IBAN -->
    <section class="view" id="view-iban" data-feat="view:iban">
      <div class="section-title">🏦 شبا و بانک</div>
      <div class="section-sub">شبا را بررسی کن، بانکش را ببین، از شمارهٔ حساب شبا بساز، و شمارهٔ کارت را بشناس. همه‌اش در همین مرورگر و بی اینترنت — چون هر سه حسابِ ریاضی‌اند، نه استعلام.</div>

      <div class="grid2 ib-grid">
        <div class="panel">
          <h3>بررسیِ شبا</h3>
          <input type="text" id="ibIban" class="ib-in" data-ascii dir="ltr"
                 placeholder="IR06 0170 0000 0000 1234 5678 90"
                 aria-label="شمارهٔ شبا برای بررسی" autocomplete="off">
          <div class="ib-out" id="ibOut"></div>
        </div>

        <div class="panel">
          <h3>شمارهٔ کارت</h3>
          <input type="text" id="ibCard" class="ib-in" data-ascii dir="ltr"
                 placeholder="۶۰۳۷ ۹۹۱۲ ۳۴۵۶ ۷۸۹۰"
                 aria-label="شمارهٔ کارت" autocomplete="off">
          <div class="ib-out" id="ibCardOut"></div>
        </div>
      </div>

      <div class="panel">
        <h3>ساختنِ شبا از شمارهٔ حساب</h3>
        <div class="ib-row">
          <label class="ib-f">بانک
            <select id="ibBank" aria-label="بانک"></select>
          </label>
          <label class="ib-f ib-f-grow">شمارهٔ حساب
            <input type="text" id="ibAcc" data-ascii dir="ltr" autocomplete="off"
                   placeholder="فقط رقم" aria-label="شمارهٔ حساب">
          </label>
        </div>
        <div class="ib-out" id="ibMakeOut"></div>
        <div class="ib-warn">
          شبایی که این‌جا ساخته می‌شود رقمِ کنترلیِ درست دارد، ولی چند بانک شمارهٔ حساب را
          پیش از ساختنِ شبا جابه‌جا می‌کنند. <b>پیش از انتقالِ پول، از اپلیکیشن یا شعبهٔ
          همان بانک تأییدش کن.</b> «شکلش درست است» با «مالِ این حساب است» یکی نیست.
        </div>
      </div>

      <div class="panel">
        <h3>فهرستی — چند شبا یا کارت با هم</h3>
        <div class="section-sub ib-hint">هر خط یک شبا یا یک شمارهٔ کارت. از اکسل یا نامه کپی کن و همین‌جا بچسبان؛ هر کدام جداگانه بررسی می‌شود.</div>
        <textarea id="ibBulk" class="ib-area" rows="5" dir="ltr" data-ascii
                  aria-label="فهرست شبا یا کارت"
                  placeholder="IR06 0170 0000 0000 1234 5678 90&#10;6037 9912 3456 7890"></textarea>
        <div class="ib-row">
          <button type="button" class="btn btn-brass btn-sm" id="ibBulkGo">بررسیِ فهرست</button>
          <button type="button" class="btn btn-ghost btn-sm" id="ibBulkClear">پاک‌کردن</button>
          <span class="ib-count" id="ibBulkCount"></span>
        </div>
        <div class="tbl-wrap"><table class="tbl" id="ibBulkTab"></table></div>
      </div>
    </section>
