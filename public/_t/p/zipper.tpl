<!-- فشرده‌سازِ فایل — مشترکِ هر دو کارتابل -->
    <!-- ZIPPER -->
    <section class="view" id="view-zip" data-feat="view:zip">
      <div class="section-title">فشرده‌ساز فایل</div>
      <div class="section-sub">فایل‌ها را بدهید، کم‌حجم بگیرید. همهٔ کار در همین مرورگر انجام می‌شود — هیچ فایلی به سرور نمی‌رود و جایی نگه داشته نمی‌شود.</div>

      <div class="grid2 zp-grid">
        <div class="panel zp-panel">
          <h3>فایل‌ها</h3>

          <div class="zp-drop" id="zpDrop">
            <div class="zp-drop-ic"><svg class="st-ic ic-zip" aria-hidden="true"><use href="#i-zip"></use></svg></div>
            <div class="zp-drop-t">فایل‌ها را بکشید و این‌جا رها کنید</div>
            <button type="button" class="btn btn-brass btn-sm" id="zpPick">انتخاب از دستگاه</button>
            <input type="file" id="zpFile" multiple hidden aria-label="انتخاب فایل برای فشرده‌سازی">
          </div>

          <div class="zp-bar">
            <span class="zp-count" id="zpCount"></span>
            <button type="button" class="btn btn-ghost btn-sm" id="zpClear">پاک‌کردنِ فهرست</button>
          </div>

          <div class="zp-list" id="zpList"></div>
        </div>

        <div class="panel zp-panel">
          <h3>چه‌قدر کم شود؟</h3>
          <div class="section-sub zp-hint">بستهٔ zip اندازهٔ عکس و PDF و ویدیو را کم نمی‌کند — این‌ها از قبل فشرده‌اند. آن‌چه واقعاً حجم کم می‌کند دوباره‌ساختنِ عکس‌هاست؛ همین پایین. فایلِ ورد و اکسل و پاورپوینت هم از <b>داخل</b> کوچک می‌شود: عکس‌های داخلشان سبک می‌شوند و متن و جدولشان دست‌نخورده می‌ماند.</div>

          <div class="zp-pres" id="zpPres" role="group" aria-label="اندازهٔ عکس‌ها">
            <button type="button" class="zp-pre" data-zp-pre="small">کم‌حجم‌ترین</button>
            <button type="button" class="zp-pre on" data-zp-pre="mid">متعادل</button>
            <button type="button" class="zp-pre" data-zp-pre="fine">کم‌ترین افتِ کیفیت</button>
            <button type="button" class="zp-pre" data-zp-pre="none">به عکس‌ها دست نزن</button>
          </div>
          <div class="zp-prenote" id="zpPreNote"></div>

          <div class="zp-go">
            <button type="button" class="btn btn-brass" id="zpGo" disabled>ساختنِ بستهٔ فشرده</button>
          </div>

          <div class="zp-prog" id="zpProg" hidden>
            <div class="zp-prog-fill" id="zpProgFill"></div>
          </div>

          <div class="zp-out" id="zpOut"></div>

          <div class="section-sub zp-foot">مجموعِ فایل‌ها تا ۴۰۰ مگابایت. بستهٔ ساخته‌شده یک zip معمولی است و با وینرار و سون‌زیپ و خودِ ویندوز باز می‌شود.</div>
        </div>
      </div>
    </section>
