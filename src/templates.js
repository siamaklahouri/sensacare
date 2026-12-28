/* ==================== قالب‌ها، داخلِ خودِ ورکر ====================
   قالب‌ها و پاره‌هایشان در زمانِ ساخت داخلِ باندل می‌نشینند، نه اینکه
   هنگامِ اجرا از ASSETS خوانده شوند.

   چرا: هر خواندن از ASSETS یک زیرْدرخواست است و ورکر در هر فراخوانی
   سقف دارد. پشتیبانِ همگانی هر دو قالب را می‌سازد، یعنی ۲ قالب + ۴۶
   پاره + ۱۲ فایلِ مشترک = ۶۰ زیرْدرخواست در یک فراخوانی — و از سقف
   می‌زد بیرون: «Too many subrequests by single Worker invocation».

   این‌طوری قالب‌ها صفر زیرْدرخواست خرج می‌کنند و مسئلهٔ «اولین اجرا
   بعدِ استقرار» هم ندارد، چون باندل خودش همان استقرار است.

   هر چه این‌جا نباشد، مثلِ قبل از ASSETS خوانده می‌شود؛ پس پاره‌ای
   که فردا اضافه شود صفحه را نمی‌شکند، فقط ارزان نیست. */

import p_aiassist from '../public/_t/p/aiassist.tpl';
import p_cellpop from '../public/_t/p/cellpop.tpl';
import p_colorcss from '../public/_t/p/colorcss.tpl';
import p_convert from '../public/_t/p/convert.tpl';
import p_dellock from '../public/_t/p/dellock.tpl';
import p_dayexport from '../public/_t/p/dayexport.tpl';
import p_dayjump from '../public/_t/p/dayjump.tpl';
import p_bell from '../public/_t/p/bell.tpl';
import p_bellcss from '../public/_t/p/bellcss.tpl';
import p_rowdrag from '../public/_t/p/rowdrag.tpl';
import p_rowdragcss from '../public/_t/p/rowdragcss.tpl';
import p_convertcss from '../public/_t/p/convertcss.tpl';
import p_cellpopcss from '../public/_t/p/cellpopcss.tpl';
import p_chartlib from '../public/_t/p/chartlib.tpl';
import p_charttone from '../public/_t/p/charttone.tpl';
import p_cloudpush from '../public/_t/p/cloudpush.tpl';
import p_cloudsync from '../public/_t/p/cloudsync.tpl';
import p_datepick from '../public/_t/p/datepick.tpl';
import p_datepickcss from '../public/_t/p/datepickcss.tpl';
import p_daycal from '../public/_t/p/daycal.tpl';
import p_daycalcss from '../public/_t/p/daycalcss.tpl';
import p_ktheme from '../public/_t/p/ktheme.tpl';
import p_kthemecss from '../public/_t/p/kthemecss.tpl';
import p_bkfile from '../public/_t/p/bkfile.tpl';
import p_navmore from '../public/_t/p/navmore.tpl';
import p_undo from '../public/_t/p/undo.tpl';
import p_undocss from '../public/_t/p/undocss.tpl';
import p_polishcss from '../public/_t/p/polishcss.tpl';
import p_tidycss from '../public/_t/p/tidycss.tpl';
import p_overdue from '../public/_t/p/overdue.tpl';
import p_overduecss from '../public/_t/p/overduecss.tpl';
import p_chartcfg from '../public/_t/p/chartcfg.tpl';
import p_chartcfgcss from '../public/_t/p/chartcfgcss.tpl';
import p_pace from '../public/_t/p/pace.tpl';
import p_pacecss from '../public/_t/p/pacecss.tpl';
import p_printany from '../public/_t/p/printany.tpl';
import p_printanycss from '../public/_t/p/printanycss.tpl';
import p_selchip from '../public/_t/p/selchip.tpl';
import p_selchipcss from '../public/_t/p/selchipcss.tpl';
import p_find from '../public/_t/p/find.tpl';
import p_findcss from '../public/_t/p/findcss.tpl';
import p_fadigits from '../public/_t/p/fadigits.tpl';
import p_tsort from '../public/_t/p/tsort.tpl';
import p_bulkadd from '../public/_t/p/bulkadd.tpl';
import p_ping from '../public/_t/p/ping.tpl';
import p_restore from '../public/_t/p/restore.tpl';
import p_restorecss from '../public/_t/p/restorecss.tpl';
import p_portcheck from '../public/_t/p/portcheck.tpl';
import p_portcheckcss from '../public/_t/p/portcheckcss.tpl';
import p_fasearch from '../public/_t/p/fasearch.tpl';
import p_snip from '../public/_t/p/snip.tpl';
import p_snipcss from '../public/_t/p/snipcss.tpl';
import p_runbook from '../public/_t/p/runbook.tpl';
import p_plural from '../public/_t/p/plural.tpl';
import p_iban from '../public/_t/p/iban.tpl';
import p_firstrun from '../public/_t/p/firstrun.tpl';
import p_firstruncss from '../public/_t/p/firstruncss.tpl';
import p_tblxlsx from '../public/_t/p/tblxlsx.tpl';
import p_tblxlsxcss from '../public/_t/p/tblxlsxcss.tpl';
import p_rates from '../public/_t/p/rates.tpl';
import p_ratescss from '../public/_t/p/ratescss.tpl';
import p_ratesview from '../public/_t/p/ratesview.tpl';
import p_ibanjs from '../public/_t/p/ibanjs.tpl';
import p_ibancss from '../public/_t/p/ibancss.tpl';
import p_zipper from '../public/_t/p/zipper.tpl';
import p_zipperjs from '../public/_t/p/zipperjs.tpl';
import p_zippercss from '../public/_t/p/zippercss.tpl';
import p_runbookcss from '../public/_t/p/runbookcss.tpl';
import p_ledger from '../public/_t/p/ledger.tpl';
import p_ledgers from '../public/_t/p/ledgers.tpl';
import p_ledgercss from '../public/_t/p/ledgercss.tpl';
import p_ledgerviews from '../public/_t/p/ledgerviews.tpl';
import p_study from '../public/_t/p/study.tpl';
import p_studycss from '../public/_t/p/studycss.tpl';
import p_studyview from '../public/_t/p/studyview.tpl';
import p_timepick from '../public/_t/p/timepick.tpl';
import p_timepickcss from '../public/_t/p/timepickcss.tpl';
import p_navicons from '../public/_t/p/navicons.tpl';
import p_scrollhint from '../public/_t/p/scrollhint.tpl';
import p_scrollhintcss from '../public/_t/p/scrollhintcss.tpl';
import p_navgrp from '../public/_t/p/navgrp.tpl';
import p_navgrpcss from '../public/_t/p/navgrpcss.tpl';
import p_subnet from '../public/_t/p/subnet.tpl';
import p_subnetcss from '../public/_t/p/subnetcss.tpl';
import p_health from '../public/_t/p/health.tpl';
import p_healthcss from '../public/_t/p/healthcss.tpl';
import p_systems from '../public/_t/p/systems.tpl';
import p_systemscss from '../public/_t/p/systemscss.tpl';
import p_pingcss from '../public/_t/p/pingcss.tpl';
import p_bulkaddcss from '../public/_t/p/bulkaddcss.tpl';
import p_tsortcss from '../public/_t/p/tsortcss.tpl';
import p_gatecss from '../public/_t/p/gatecss.tpl';
import p_gatejs from '../public/_t/p/gatejs.tpl';
import p_idb from '../public/_t/p/idb.tpl';
import p_jalali from '../public/_t/p/jalali.tpl';
import p_mobilecss from '../public/_t/p/mobilecss.tpl';
import p_navmobile from '../public/_t/p/navmobile.tpl';
import p_monthpop from '../public/_t/p/monthpop.tpl';
import p_navcss from '../public/_t/p/navcss.tpl';
import p_noautofill from '../public/_t/p/noautofill.tpl';
import p_pwa from '../public/_t/p/pwa.tpl';
import p_pwacss from '../public/_t/p/pwacss.tpl';
import p_attach from '../public/_t/p/attach.tpl';
import p_attachcss from '../public/_t/p/attachcss.tpl';
import p_rowsheet from '../public/_t/p/rowsheet.tpl';
import p_rowsheetcss from '../public/_t/p/rowsheetcss.tpl';
import p_remind from '../public/_t/p/remind.tpl';
import p_cal from '../public/_t/p/cal.tpl';
import p_calevt from '../public/_t/p/calevt.tpl';
import p_calevtcss from '../public/_t/p/calevtcss.tpl';
import p_news from '../public/_t/p/news.tpl';
import p_a11y from '../public/_t/p/a11y.tpl';
import p_demo from '../public/_t/p/demo.tpl';
import p_democss from '../public/_t/p/democss.tpl';
import p_monthcmp from '../public/_t/p/monthcmp.tpl';
import p_monthcmpcss from '../public/_t/p/monthcmpcss.tpl';
import p_party from '../public/_t/p/party.tpl';
import p_partycss from '../public/_t/p/partycss.tpl';
import p_readonly from '../public/_t/p/readonly.tpl';
import p_readonlycss from '../public/_t/p/readonlycss.tpl';
import p_digestlink from '../public/_t/p/digestlink.tpl';
import p_digestlinkcss from '../public/_t/p/digestlinkcss.tpl';
import p_tour from '../public/_t/p/tour.tpl';
import p_tourcss from '../public/_t/p/tourcss.tpl';
import p_notes from '../public/_t/p/notes.tpl';
import p_notescss from '../public/_t/p/notescss.tpl';
import p_daypick from '../public/_t/p/daypick.tpl';
import p_daypickcss from '../public/_t/p/daypickcss.tpl';
import p_newscss from '../public/_t/p/newscss.tpl';
import p_calcss from '../public/_t/p/calcss.tpl';
import p_report from '../public/_t/p/report.tpl';
import p_reportjs from '../public/_t/p/reportjs.tpl';
import p_settings from '../public/_t/p/settings.tpl';
import p_dayeditcss from '../public/_t/p/dayeditcss.tpl';
import p_drillcss from '../public/_t/p/drillcss.tpl';
import p_fontfacecss from '../public/_t/p/fontfacecss.tpl';
import p_gridtoolscss from '../public/_t/p/gridtoolscss.tpl';
import p_savehintcss from '../public/_t/p/savehintcss.tpl';
import p_statcardcss from '../public/_t/p/statcardcss.tpl';
import p_topbarcss from '../public/_t/p/topbarcss.tpl';
import p_menucss from '../public/_t/p/menucss.tpl';
import p_menujs from '../public/_t/p/menujs.tpl';
import p_zoomcss from '../public/_t/p/zoomcss.tpl';
import p_zoomjs from '../public/_t/p/zoomjs.tpl';
import p_tablecss from '../public/_t/p/tablecss.tpl';
import p_theme from '../public/_t/p/theme.tpl';
import p_vault from '../public/_t/p/vault.tpl';
import p_xlsxmap from '../public/_t/p/xlsxmap.tpl';
import p_vaultcss from '../public/_t/p/vaultcss.tpl';
import p_themecss from '../public/_t/p/themecss.tpl';
import p_veeam from '../public/_t/p/veeam.tpl';
import p_veeamcss from '../public/_t/p/veeamcss.tpl';
import p_veeamjs from '../public/_t/p/veeamjs.tpl';
import p_monthpopjs from '../public/_t/p/monthpopjs.tpl';
import p_datetools from '../public/_t/p/datetools.tpl';
import p_untilwarn from '../public/_t/p/untilwarn.tpl';
import p_multifilter from '../public/_t/p/multifilter.tpl';
import p_chartboxcss from '../public/_t/p/chartboxcss.tpl';
import p_multifiltercss from '../public/_t/p/multifiltercss.tpl';
import p_mergemonths from '../public/_t/p/mergemonths.tpl';
import p_jalalicore from '../public/_t/p/jalalicore.tpl';
import p_jalalicore2 from '../public/_t/p/jalalicore2.tpl';
import p_bkdata from '../public/_t/p/bkdata.tpl';
import p_delbtncss from '../public/_t/p/delbtncss.tpl';
import p_rownote from '../public/_t/p/rownote.tpl';
import p_rownotecss from '../public/_t/p/rownotecss.tpl';
import p_updown from '../public/_t/p/updown.tpl';
import p_updowncss from '../public/_t/p/updowncss.tpl';

import t_it from '../public/_t/it.tpl';
import t_fin from '../public/_t/fin.tpl';
import t_admin from '../public/_t/admin.tpl';
import t_home from '../public/_t/home.tpl';

/* نامِ پاره → متنش. همان نامی که در {{PART:...}} می‌آید. */
export const PARTS = new Map([
  ['rownote', p_rownote],
  ['updown', p_updown],
  ['updowncss', p_updowncss],
  ['rownotecss', p_rownotecss],
  ['jalalicore', p_jalalicore],
  ['jalalicore2', p_jalalicore2],
  ['bkdata', p_bkdata],
  ['delbtncss', p_delbtncss],
  ['mergemonths', p_mergemonths],
  ['monthpopjs', p_monthpopjs],
  ['datetools', p_datetools],
  ['untilwarn', p_untilwarn],
  ['multifilter', p_multifilter],
  ['chartboxcss', p_chartboxcss],
  ['multifiltercss', p_multifiltercss],
  ['aiassist', p_aiassist],
  ['cellpop', p_cellpop],
  ['colorcss', p_colorcss],
  ['convert', p_convert],
  ['dellock', p_dellock],
  ['dayexport', p_dayexport],
  ['rowdrag', p_rowdrag],
  ['rowdragcss', p_rowdragcss],
  ['convertcss', p_convertcss],
  ['cellpopcss', p_cellpopcss],
  ['chartlib', p_chartlib],
  ['charttone', p_charttone],
  ['cloudpush', p_cloudpush],
  ['cloudsync', p_cloudsync],
  ['datepick', p_datepick],
  ['datepickcss', p_datepickcss],
  ['daycal', p_daycal],
  ['daycalcss', p_daycalcss],
  ['ktheme', p_ktheme],
  ['kthemecss', p_kthemecss],
  ['bkfile', p_bkfile],
  ['navmore', p_navmore],
  ['undo', p_undo],
  ['undocss', p_undocss],
  ['polishcss', p_polishcss],
  ['tidycss', p_tidycss],
  ['overdue', p_overdue],
  ['overduecss', p_overduecss],
  ['chartcfg', p_chartcfg],
  ['chartcfgcss', p_chartcfgcss],
  ['pace', p_pace],
  ['pacecss', p_pacecss],
  ['printany', p_printany],
  ['printanycss', p_printanycss],
  ['selchip', p_selchip],
  ['selchipcss', p_selchipcss],
  ['find', p_find],
  ['findcss', p_findcss],
  ['fadigits', p_fadigits],
  ['tsort', p_tsort],
  ['bulkadd', p_bulkadd],
  ['ping', p_ping],
  ['restore', p_restore],
  ['restorecss', p_restorecss],
  ['portcheck', p_portcheck],
  ['portcheckcss', p_portcheckcss],
  ['fasearch', p_fasearch],
  ['snip', p_snip],
  ['snipcss', p_snipcss],
  ['runbook', p_runbook],
  ['plural', p_plural],
  ['iban', p_iban],
  ['firstrun', p_firstrun],
  ['firstruncss', p_firstruncss],
  ['tblxlsx', p_tblxlsx],
  ['tblxlsxcss', p_tblxlsxcss],
  ['rates', p_rates],
  ['ratescss', p_ratescss],
  ['ratesview', p_ratesview],
  ['ibanjs', p_ibanjs],
  ['ibancss', p_ibancss],
  ['zipper', p_zipper],
  ['zipperjs', p_zipperjs],
  ['zippercss', p_zippercss],
  ['runbookcss', p_runbookcss],
  ['ledger', p_ledger],
  ['ledgers', p_ledgers],
  ['ledgercss', p_ledgercss],
  ['ledgerviews', p_ledgerviews],
  ['study', p_study],
  ['studycss', p_studycss],
  ['studyview', p_studyview],
  ['timepick', p_timepick],
  ['timepickcss', p_timepickcss],
  ['navicons', p_navicons],
  ['scrollhint', p_scrollhint],
  ['scrollhintcss', p_scrollhintcss],
  ['navgrp', p_navgrp],
  ['navgrpcss', p_navgrpcss],
  ['subnet', p_subnet],
  ['subnetcss', p_subnetcss],
  ['health', p_health],
  ['healthcss', p_healthcss],
  ['systems', p_systems],
  ['systemscss', p_systemscss],
  ['pingcss', p_pingcss],
  ['bulkaddcss', p_bulkaddcss],
  ['tsortcss', p_tsortcss],
  ['gatecss', p_gatecss],
  ['gatejs', p_gatejs],
  ['idb', p_idb],
  ['jalali', p_jalali],
  ['mobilecss', p_mobilecss],
  ['navmobile', p_navmobile],
  ['dayjump', p_dayjump],
  ['monthcmp', p_monthcmp],
  ['monthcmpcss', p_monthcmpcss],
  ['party', p_party],
  ['partycss', p_partycss],
  ['readonly', p_readonly],
  ['readonlycss', p_readonlycss],
  ['digestlink', p_digestlink],
  ['digestlinkcss', p_digestlinkcss],
  ['bell', p_bell],
  ['bellcss', p_bellcss],
  ['monthpop', p_monthpop],
  ['navcss', p_navcss],
  ['noautofill', p_noautofill],
  ['pwa', p_pwa],
  ['pwacss', p_pwacss],
  ['attach', p_attach],
  ['attachcss', p_attachcss],
  ['rowsheet', p_rowsheet],
  ['rowsheetcss', p_rowsheetcss],
  ['remind', p_remind],
  ['cal', p_cal],
  ['calevt', p_calevt],
  ['calevtcss', p_calevtcss],
  ['news', p_news],
  ['a11y', p_a11y],
  ['demo', p_demo],
  ['democss', p_democss],
  ['tour', p_tour],
  ['tourcss', p_tourcss],
  ['notes', p_notes],
  ['notescss', p_notescss],
  ['daypick', p_daypick],
  ['daypickcss', p_daypickcss],
  ['newscss', p_newscss],
  ['calcss', p_calcss],
  ['report', p_report],
  ['reportjs', p_reportjs],
  ['settings', p_settings],
  ['dayeditcss', p_dayeditcss],
  ['drillcss', p_drillcss],
  ['fontfacecss', p_fontfacecss],
  ['gridtoolscss', p_gridtoolscss],
  ['savehintcss', p_savehintcss],
  ['statcardcss', p_statcardcss],
  ['topbarcss', p_topbarcss],
  ['menucss', p_menucss],
  ['menujs', p_menujs],
  ['zoomcss', p_zoomcss],
  ['zoomjs', p_zoomjs],
  ['tablecss', p_tablecss],
  ['theme', p_theme],
  ['vault', p_vault],
  ['xlsxmap', p_xlsxmap],
  ['vaultcss', p_vaultcss],
  ['themecss', p_themecss],
  ['veeam', p_veeam],
  ['veeamcss', p_veeamcss],
  ['veeamjs', p_veeamjs],
]);

/* مسیرِ قالب → متنش، با همان مسیری که renderPanelPage می‌سازد. */
export const PAGES = new Map([
  ['/_t/it.tpl', t_it],
  ['/_t/fin.tpl', t_fin],
  ['/_t/admin.tpl', t_admin],
  ['/_t/home.tpl', t_home],
]);
