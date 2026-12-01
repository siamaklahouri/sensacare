<!-- فشرده‌سازِ فایل — مشترکِ هر دو کارتابل -->
    <!-- ZIPPER -->
    <section class="view" id="view-zip" data-feat="view:zip">
      <div class="section-title">🗜️ فشرده‌ساز فایل</div>
      <div class="section-sub">چند فایل را یک‌جا بسته و فشرده کنید. همهٔ کار در همین مرورگر انجام می‌شود — هیچ فایلی به سرور نمی‌رود و جایی نگه داشته نمی‌شود.</div>

      <div class="grid2 zp-grid">
        <div class="panel">
          <h3>فایل‌ها</h3>

          <div class="zp-drop" id="zpDrop">
            <div class="zp-drop-ic">🗜️</div>
            <div class="zp-drop-t">فایل‌ها را بکشید و این‌جا رها کنید</div>
            <div class="zp-drop-s">یا از روی دستگاه انتخاب کنید</div>
            <button type="button" class="btn btn-ghost btn-sm" id="zpPick">انتخاب فایل</button>
            <input type="file" id="zpFile" multiple hidden aria-label="انتخاب فایل برای فشرده‌سازی">
          </div>

          <div class="zp-bar">
            <span class="zp-count" id="zpCount"></span>
            <button type="button" class="btn btn-ghost btn-sm" id="zpClear">پاک‌کردنِ فهرست</button>
          </div>

          <div class="zp-list" id="zpList"></div>
        </div>

        <div class="panel">
          <h3>تنظیم و ساخت</h3>

          <label class="zp-chk"><input type="checkbox" id="zpImg"> تصویرها را هم کوچک کن</label>
          <div class="section-sub zp-hint">بستهٔ zip اندازهٔ عکس و PDF را کم نمی‌کند، چون این‌ها از قبل فشرده‌اند. برای عکسِ دوربین، این گزینه است که از چند مگابایت چند صد کیلوبایت می‌سازد.</div>

          <div class="zp-opts" id="zpImgOpts" hidden>
            <label class="zp-f">کیفیت
              <select id="zpQ" data-ascii>
                <option value="0.9">بالا (۹۰٪)</option>
                <option value="0.8" selected>معمولی (۸۰٪)</option>
                <option value="0.65">کم‌حجم (۶۵٪)</option>
                <option value="0.5">خیلی کم‌حجم (۵۰٪)</option>
              </select>
            </label>
            <label class="zp-f">بزرگ‌ترین ضلع
              <select id="zpSide" data-ascii>
                <option value="3840">۳۸۴۰ پیکسل</option>
                <option value="1920" selected>۱۹۲۰ پیکسل</option>
                <option value="1280">۱۲۸۰ پیکسل</option>
                <option value="800">۸۰۰ پیکسل</option>
                <option value="99999">دست نزن</option>
              </select>
            </label>
          </div>

          <div class="zp-go">
            <button type="button" class="btn btn-brass" id="zpGo" disabled>ساختنِ فایلِ فشرده</button>
          </div>

          <div class="zp-out" id="zpOut"></div>

          <div class="section-sub zp-foot">مجموعِ فایل‌ها تا ۴۰۰ مگابایت. فایلِ ساخته‌شده یک zip معمولی است و با وینرار و سون‌زیپ و خودِ ویندوز باز می‌شود.</div>
        </div>
      </div>
    </section>
