    <!-- SETTINGS -->
    <section class="view" id="view-settings">
      <div class="section-title">تنظیمات کارتابل</div>
      <div class="section-sub">رمز ورود، ربات پشتیبان، و وضعیت همگام‌سازی</div>

      <div class="panel">
        <h3 class="set-h"><svg class="st-ic ic-clock" aria-hidden="true"><use href="#i-clock"></use></svg> نسخه‌های پیشین</h3>
        <p class="set-p">کارتابل از خودش عکس نگه می‌دارد — دست‌کم ده دقیقه فاصله، و شصت تای آخر.
          اگر چیزی پاک شد یا اشتباهی از فایل بازنویسی شد، همین‌جا می‌شود برش گرداند.
          کنارِ هر نسخه نوشته شده داخلش چه بوده، تا لازم نباشد حدس بزنید.
          برگرداندن هم خودش یک عکسِ تازه از وضعیت فعلی می‌گیرد، پس برگشتنش هم ممکن است.</p>
        <div class="set-row">
          <button type="button" class="btn btn-ghost" id="histBtn">نشان بده</button>
          <span class="set-state" id="histState"></span>
        </div>
        <div id="histList"></div>
      </div>

      <div class="panel" id="pwaBox">
        <h3 class="set-h"><svg class="st-ic ic-phone" aria-hidden="true"><use href="#i-phone"></use></svg> برنامهٔ گوشی</h3>
        <p class="set-p">کارتابل روی گوشی می‌تواند مثلِ یک برنامهٔ اندروید نصب شود:
          نشانهٔ SLTech روی صفحهٔ خانه می‌نشیند، بی‌نوارِ آدرس و بی‌تبِ مرورگر باز
          می‌شود، نوارِ دکمه‌های پایینی می‌آید، و بعد از اولین باز شدن، بی‌اینترنت هم
          باز می‌شود (داده‌ها البته با اینترنت تازه می‌شوند).</p>
        <div class="pwa-row">
          <button type="button" class="btn btn-brass" id="pwaInstall" hidden>نصب روی گوشی</button>
          <a class="btn btn-ghost" href="/sltech.apk" download><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> فایل نصبِ اندروید (APK)</a>
          <span class="set-state" id="pwaState"></span>
        </div>
        <div class="pwa-how" id="pwaHow" hidden>
          در کرومِ اندروید: منوی سه‌نقطهٔ بالا ← <b>Install app</b> یا
          <b>افزودن به صفحهٔ اصلی</b>.<br>
          روی آیفون، سافاری: دکمهٔ هم‌رسانی ← <b>Add to Home Screen</b>.<br>
          یا فایلِ APK را بگیرید و مثلِ هر برنامهٔ دیگری نصبش کنید؛ همان کارتابل است،
          فقط از راهِ فایل.
        </div>
      </div>

      <div class="panel" id="digestBox">
        <h3 class="set-h"><svg class="st-ic ic-bot" aria-hidden="true"><use href="#i-bot"></use></svg> خلاصهٔ صبحگاهی در تلگرام یا بله</h3>
        <p class="set-p">هر روز صبح یک پیام می‌آید با کارهای همان روز، جلسه‌ها و
          کارهای عقب‌افتاده — و اگر کارتابلتان مالی است، فاکتورها و چک‌هایی که
          سررسیدشان گذشته یا نزدیک است. اگر هیچ‌کدام نباشد، پیامی هم نمی‌آید؛
          صبحِ ساکت یعنی چیزی عقب نمانده.</p>
        <p class="set-p">شناسه‌ای لازم نیست بدهید: دکمه، ربات را باز می‌کند و شما
          در آن یک پیام می‌فرستید؛ از روی همان پیام است که ربات می‌فهمد این گفتگو
          مالِ شماست. <b>«دیتای شخصی» هیچ‌وقت در این پیام نمی‌آید</b> — سرور آن را
          باز نمی‌کند و نمی‌تواند هم بکند.</p>
        <div class="set-row" id="digestRow"></div>

        <div class="dl-pick" id="tfaPick">
          <h4>ورود دو مرحله‌ای</h4>
          <p class="set-p">با روشن‌کردنش، رمزِ درست به‌تنهایی کافی نیست:
            یک کدِ شش‌رقمی در بله می‌آید که پنج دقیقه اعتبار دارد. یعنی
            کسی که رمز را دارد ولی بلهٔ شما را ندارد، وارد نمی‌شود.
            رمزِ «فقط خواندن» کد نمی‌خواهد.</p>
          <div class="set-row" id="tfaRow"></div>
        </div>
        <!-- «چه چیزی برایم مهم است» را فقط خودِ صاحبِ کارتابل می‌داند:
             یکی چک‌لیست می‌خواهد و جلسه‌ها را نه، یکی برعکس. -->
        <div class="dl-pick" id="digestPick">
          <h4>چه چیزهایی در پیام باشد؟</h4>
          <div class="dl-picks" id="digestPicks"></div>
          <p class="set-p">پیش‌فرض همه روشن است. هرچه خاموش شود، نه در پیام می‌آید
            و نه در شمارشِ «چیزی برای گفتن هست یا نه» — یعنی اگر فقط همان یکی
            مانده باشد، صبح پیامی نمی‌آید.</p>
        </div>
      </div>

      <div class="panel" id="remindBox">
        <h3 class="set-h"><svg class="st-ic ic-bell" aria-hidden="true"><use href="#i-bell"></use></svg> یادآور، حتی وقتی کارتابل بسته است</h3>
        <p class="set-p">یادآورها تا حالا فقط وقتی می‌آمدند که کارتابل باز بود. با روشن
          کردنِ این، صفِ یادآورها روی سرور می‌نشیند و سرور خودش خبر می‌دهد — کارتابل
          بسته باشد یا گوشی در جیب. چهار چیز می‌آید: «فردا مهلتِ این وظیفه است» از
          چک‌لیستِ هر ماه (نه فقط ماهِ جاری)، ساعتِ یادآورِ ردیف‌های مهمِ برنامهٔ روزانه،
          دو روز قبل از سررسیدهای دیتای شخصی، و مناسبت‌های تقویم — تولد و سالگرد و
          هر چیزی که آن‌جا ثبت کرده‌اید، سرِ همان ساعتی که خودتان گفته‌اید.</p>
        <p class="set-p">دربارهٔ دیتای شخصی: آن‌چه بالا می‌رود فقط <b>تاریخ</b> است و متنِ
          اعلان کلی — «یک سررسید نزدیک است». رمزِ آن صندوق مثلِ همیشه به سرور نمی‌رسد
          و قرار هم نیست برسد. برای این‌که اعلان بیاید باید یک بار اجازهٔ اعلانِ مرورگر
          را بدهید؛ روی آیفون فقط وقتی کار می‌کند که کارتابل را نصب کرده باشید.</p>
        <div class="set-row">
          <button type="button" class="btn btn-brass" id="remindBtn">روشن کن</button>
          <span class="set-state" id="remindState"></span>
        </div>
        <div class="set-row">
          <label class="set-chk"><input type="checkbox" id="remindDigest" checked>
            خلاصهٔ صبحگاهی — هر روز ساعت ۸، یک اعلان که می‌گوید امروز چند کار و چند مهلت دارید
            (روزهای خالی خبری نمی‌آید).</label>
        </div>
      </div>

      <div class="panel">
        <h3 class="set-h">چاپ و خروجیِ PDF</h3>
        <p class="set-p">کنارِ عنوانِ هر بخش یک دکمهٔ کوچکِ چاپگر هست که همان بخش را
          تنها چاپ می‌کند — با سربرگی که می‌گوید کدام کارتابل، کدام بخش، و چه
          تاریخی. پنجرهٔ چاپِ مرورگر گزینهٔ «ذخیره به‌صورت PDF» هم دارد، پس
          همین دکمه خروجیِ PDF هم هست.</p>
        <p class="set-p">و اگر همه را یک‌جا خواستید:</p>
        <div class="set-row">
          <button type="button" class="btn" id="printAllBtn">چاپِ همهٔ بخش‌ها</button>
          <span class="set-state">هر بخش روی صفحهٔ خودش، پشتِ سرِ هم.</span>
        </div>
      </div>

      <div class="panel">
        <h3 class="set-h"><svg class="st-ic ic-palette" aria-hidden="true"><use href="#i-palette"></use></svg> تم کارتابل</h3>
        <p class="set-p">رنگِ کاغذ و رنگِ برندِ کارتابل را خودتان انتخاب کنید. تم روی
          همهٔ دستگاه‌هایتان یکی می‌ماند، و دکمهٔ شب/روزِ نوارِ بالا سرِ جایش است —
          هر تم، حالتِ شبِ خودش را هم دارد.</p>
        <div class="kt-grid" id="ktList"></div>
      </div>

      <div class="panel">
        <h3 class="set-h"><svg class="st-ic ic-cloud" aria-hidden="true"><use href="#i-cloud"></use></svg> همگام‌سازی</h3>
        <p class="set-p">داده‌های کارتابل روی سرور می‌مانند، پس با هر مرورگر و هر دستگاهی که وارد شوید همین‌ها را می‌بینید. اگر اینترنت قطع شود کارتابل با نسخهٔ همین مرورگر کار می‌کند و به‌محض وصل شدن، تغییرها بالا می‌روند.</p>
        <div class="set-row">
          <span class="set-state" id="cloudStatus">در حال بررسی…</span>
        </div>
        <div class="set-row">
          <span class="set-state" id="lastLoginRow"></span>
        </div>
      </div>

      <div class="panel" data-feat="pass">
        <h3 class="set-h"><svg class="st-ic ic-key" aria-hidden="true"><use href="#i-key"></use></svg> رمز ورود</h3>
        <p class="set-p">رمز روی سرور و به شکل PBKDF2 با ۱۰۰٬۰۰۰ دور نگه داشته می‌شود؛ نه در این صفحه هست و نه از روی چیزی که ذخیره شده درمی‌آید. با عوض کردنش، همهٔ دستگاه‌های دیگر که وارد مانده‌اند بیرون می‌افتند.</p>
        <form id="passForm" autocomplete="off">
          <div class="set-grid">
            <label>رمز فعلی
              <input type="password" id="passCurrent" autocomplete="current-password" required>
            </label>
            <label>رمز تازه (دست‌کم ۸ کاراکتر)
              <input type="password" id="passNext" autocomplete="new-password" minlength="8" required>
            </label>
            <label>تکرار رمز تازه
              <input type="password" id="passRepeat" autocomplete="new-password" minlength="8" required>
            </label>
          </div>
          <div class="set-row">
            <button type="submit" class="btn btn-brass" id="passBtn">ثبت رمز تازه</button>
            <span class="set-state" id="passState"></span>
          </div>
        </form>
      </div>

      <div class="panel" data-feat="charts">
        <h3 class="set-h"><svg class="st-ic ic-report" aria-hidden="true"><use href="#i-report"></use></svg> نمودارهای داشبورد</h3>
        <p class="set-p">نمودارهای آمادهٔ داشبورد را می‌توانید خاموش کنید، و از روی همان جدول‌هایی که در کارتابل دارید نمودارِ تازه بسازید. چیدمان با خودِ کارتابل ذخیره و پشتیبان گرفته می‌شود، پس روی هر دستگاهی یکی است.</p>
        <div id="chartCfgBody"></div>
      </div>

      <div class="panel" data-feat="aikey">
        <h3 class="set-h"><svg class="st-ic ic-ai" aria-hidden="true"><use href="#i-ai"></use></svg> موتور دستیار هوشمند</h3>
        <p class="set-p">دستیار به‌طور پیش‌فرض روی هوش مصنوعیِ رایگانِ کلادفلر کار می‌کند — چیزی لازم ندارد، ولی کیفیتش متوسط است و گاهی در فارسی گیج می‌زند. اگر کلید API کلاد داشته باشید، این‌جا بگذاریدش تا دستیار از همان لحظه با کلاد کار کند. کلید را از <code dir="ltr">console.anthropic.com</code> می‌سازید و هزینه‌اش پای مصرف خودتان است.</p>
        <div class="set-row">
          <span class="set-state" id="aiProvider">در حال بررسی…</span>
        </div>
        <div class="set-grid">
          <label>کلید API کلاد (خالی بگذارید تا رایگان بماند)
            <input type="password" id="aiKey" placeholder="sk-ant-..." autocomplete="off" dir="ltr">
          </label>
        </div>
        <div class="set-row">
          <button type="button" class="btn btn-brass" id="aiKeySaveBtn">ثبت کلید</button>
          <button type="button" class="btn btn-ghost" id="aiKeyClearBtn">برگرد به رایگان</button>
          <span class="set-state" id="aiKeyState"></span>
        </div>
      </div>

      <div class="panel" data-feat="backup">
        <h3 class="set-h"><svg class="st-ic ic-ai" aria-hidden="true"><use href="#i-ai"></use></svg> پشتیبان شبانه در تلگرام</h3>
        <p class="set-p">هر شب یک زیپ کامل — فایل داده، فایل اکسل، و خودِ صفحهٔ کارتابل — برای ربات شما فرستاده می‌شود. با همان زیپ، کارتابل بدون سرور و بدون اینترنت هم باز می‌شود.</p>
        <div class="set-grid">
          <label>توکن ربات تلگرام
            <input type="text" id="botToken" placeholder="مثل: 8926574603:AAE..." autocomplete="off" dir="ltr" data-ascii>
          </label>
        </div>
        <div class="set-row">
          <button type="button" class="btn btn-brass" id="botSaveBtn">ثبت توکن</button>
          <span class="set-state" id="botState"></span>
        </div>
        <hr class="set-hr">
        <p class="set-p">بعد از ثبت توکن، در تلگرام ربات را باز کنید و <code>/start</code> بزنید، بعد دکمهٔ زیر را بزنید تا معلوم شود پشتیبان برای چه کسی برود.</p>
        <div class="set-row">
          <button type="button" class="btn btn-ghost" id="botConnectBtn">اتصال به گفتگوی من</button>
          <span class="set-state" id="connectState"></span>
        </div>
        <hr class="set-hr">
        <div class="set-row">
          <button type="button" class="btn btn-ghost" id="backupNowBtn"><svg class="st-ic ic-report" aria-hidden="true"><use href="#i-report"></use></svg> همین حالا یک پشتیبان بفرست</button>
          <button type="button" class="btn btn-ghost" id="backupDownloadBtn"><svg class="st-ic ic-down" aria-hidden="true"><use href="#i-down"></use></svg> دانلود زیپ پشتیبان</button>
          <span class="set-state" id="backupState"></span>
        </div>
        <div class="set-row">
          <span class="set-state" id="lastBackup"></span>
        </div>
      </div>

      <!-- فقط در مرورگرهایی که File System Access دارند دیده می‌شود -->
      <div class="panel" id="folderPanel" data-feat="folder" hidden>
        <h3 class="set-h"><svg class="st-ic ic-folder" aria-hidden="true"><use href="#i-folder"></use></svg> آینهٔ اکسل روی سیستم (اختیاری)</h3>
        <p class="set-p">اگر بخواهید، کارتابل می‌تواند هم‌زمان یک فایل اکسل را در پوشه‌ای روی سیستم شما به‌روز نگه دارد. برای کار کردن با کارتابل لازم نیست — داده‌ها روی سرور هستند و پشتیبان شبانه هم می‌رود. این فقط برای وقتی است که بخواهید همان فایل اکسل همیشه روی دیسک خودتان تازه باشد. (فقط Chrome و Edge این امکان را دارند.)</p>
        <div class="set-row">
          <button type="button" class="btn btn-brass" id="connectFolderBtn">اتصال به پوشه روی سیستم</button>
          <span class="set-state" id="folderStatus"></span>
        </div>
      </div>
    </section>
