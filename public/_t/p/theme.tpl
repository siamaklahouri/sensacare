
function applyTheme(mode){
  const dark = mode === "dark";
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  const btn = document.getElementById("themeBtn");
  if(btn){
    /* همان اسپرایتِ برداریِ بقیهٔ نوار، نه شکلکِ سیستمی. */
    var ic = dark ? 'sun' : 'moon';
    btn.innerHTML = '<svg class="st-ic ic-' + ic + '" aria-hidden="true">' +
      '<use href="#i-' + ic + '"></use></svg>';
    btn.title = dark ? "تم روز" : "تم شب";
    btn.setAttribute("aria-label", btn.title);
  }
  /* نمودارها رنگ متن و خطوطشان را موقع ساخته شدن می‌گیرند، پس باید
     دوباره کشیده شوند وگرنه در شب سیاه روی سیاه می‌مانند. */
  try{
    if(typeof Chart !== "undefined"){
      Chart.defaults.color = dark ? "#AFBDCB" : "#3E5164";
      Chart.defaults.borderColor = dark ? "rgba(255,255,255,.10)" : "rgba(11,37,69,.10)";
    }
  }catch(e){}
  try{ localStorage.setItem(THEME_KEY, mode); }catch(e){}
  /* نوارِ وضعیتِ گوشی هم‌رنگِ کاغذِ کارتابل می‌ماند؛ وگرنه در حالتِ شب
     یک نوارِ سفید بالای صفحهٔ تاریک می‌نشست. */
  try{ if(window.PWA) PWA.tint(); }catch(e){}
}

function setupTheme(){
  let saved = null;
  try{ saved = localStorage.getItem(THEME_KEY); }catch(e){}
  applyTheme(saved === "dark" ? "dark" : "light");
  const btn = document.getElementById("themeBtn");
  if(btn) btn.addEventListener("click", ()=>{
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
    try{ redrawAfterTheme(); }catch(e){}
  });
}
