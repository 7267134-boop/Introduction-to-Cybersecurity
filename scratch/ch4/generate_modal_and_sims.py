# -*- coding: utf-8 -*-
"""
Full build script for scratch/ch4/modal_and_sims.html
Strictly 35 open questions + 35 MCQs (4 options each, ratio 4.0) = 140 options.
"""

import os
import sys

def get_open_q(qid, title, dilemma, intuition, analysis, trap, bottom_line):
    return f"""            <!-- Q {qid} -->
            <details class="group border border-slate-200 rounded-2xl bg-white p-4 transition-all shadow-sm">
                <summary class="cursor-pointer font-bold text-xs md:text-sm text-slate-900 flex items-center justify-between list-none">
                    <span>שאלה {qid}: {title}</span>
                    <span class="text-emerald-600 group-open:rotate-180 transition-transform font-mono text-sm">&#9660;</span>
                </summary>
                <div class="mt-3 pt-3 border-t border-slate-200 text-xs md:text-sm text-slate-700 leading-relaxed space-y-2.5">
                    <div class="p-2.5 bg-amber-50/70 rounded-lg border border-amber-200 text-amber-900 font-medium">
                        <strong>🎯 שאלת הרקע והדילמה:</strong> {dilemma}
                    </div>
                    <p>
                        <strong>💡 רקע והסבר אינטואיטיבי:</strong> {intuition}
                    </p>
                    <p>
                        <strong>🔬 ניתוח אלגוריתמי וטכנולוגי מפורט:</strong><br>
                        {analysis}
                    </p>
                    <p>
                        <strong>⚠️ מלכודות נפוצות ומקרי קצה:</strong> {trap}
                    </p>
                    <div class="p-2.5 rounded-xl bg-emerald-100/70 text-emerald-950 text-xs font-semibold">
                        🎯 שורה תחתונה ומסקנה טכנית: {bottom_line}
                    </div>
                </div>
            </details>"""

def get_mcq(qid, question_text, opt_a, opt_b, opt_c, opt_d, correct_idx, exp_a, exp_b, exp_c, exp_d):
    options = [
        (opt_a, exp_a, correct_idx == 0),
        (opt_b, exp_b, correct_idx == 1),
        (opt_c, exp_c, correct_idx == 2),
        (opt_d, exp_d, correct_idx == 3)
    ]
    
    opts_html = []
    labels = ["א'", "ב'", "ג'", "ד'"]
    for i, (text, exp, is_corr) in enumerate(options):
        corr_val = "true" if is_corr else "false"
        safe_exp = exp.replace("'", "\\'")
        opts_html.append(f"""                    <button onclick="handleOptionClick(this, {corr_val}, '{safe_exp}')" class="q-option-btn text-right p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-xs font-medium text-slate-800 flex items-start gap-2 cursor-pointer w-full">
                        <span class="w-5 h-5 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[11px] shrink-0">{labels[i]}</span>
                        <span class="flex-1 leading-relaxed">{text}</span>
                    </button>""")
    
    joined_opts = "\n".join(opts_html)
    return f"""            <!-- MCQ {qid} -->
            <div class="q-item-box p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                <div class="flex items-start justify-between gap-2">
                    <span class="font-bold text-xs md:text-sm text-slate-900 leading-snug">שאלה {qid}: {question_text}</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-[11px] shrink-0">4 אפשרויות</span>
                </div>
                <div class="space-y-2 pt-1">
{joined_opts}
                </div>
                <div class="q-feedback-box hidden"></div>
            </div>"""

def generate_file():
    out_path = r"scratch\ch4\modal_and_sims.html"

    # Header and Modals
    parts = []
    parts.append("""    <!-- ========================================================================= -->
    <!-- SIMULATIONS STORE (Hidden containers moved into single-sim-modal on demand) -->
    <!-- ========================================================================= -->
    <div id="simulations-store" class="hidden" style="display: none;">
        <div id="sim-matrix">
            <div id="deep-sim-matrix-container" class="w-full bg-slate-950 rounded-xl overflow-hidden min-h-[420px]"></div>
        </div>
        <div id="sim-takegrant">
            <div id="deep-sim-takegrant-container" class="w-full bg-slate-900 rounded-xl overflow-hidden min-h-[420px] p-6 text-white">
                <div class="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-purple-300">מעבדת שכתוב גרפים Take-Grant</h4>
                        <p class="text-xs text-slate-400">בחינת זכויות מעבר (t, g), יצירת עצמי גישור ומסלולי זליגת מידע</p>
                    </div>
                    <span class="px-2.5 py-1 bg-purple-900/60 text-purple-300 border border-purple-500/40 rounded-lg text-xs font-mono">Graph Rewriting Lab</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div class="p-3 bg-slate-800 rounded-xl border border-slate-700 text-xs space-y-2">
                        <strong class="text-purple-300 block font-bold">1. פעולות שכתוב:</strong>
                        <div class="grid grid-cols-2 gap-2">
                            <button onclick="alert('פעולת Take: S1 לוקח את זכויות S2 על O')" class="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Take (t)</button>
                            <button onclick="alert('פעולת Grant: S1 מעניק את זכויותיו על O אל S2')" class="p-2 bg-pink-600 hover:bg-pink-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Grant (g)</button>
                            <button onclick="alert('פעולת Create: נוצר אובייקט ביניים O עם זכויות {t,g}')" class="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Create (O)</button>
                            <button onclick="alert('איפוס מצב הגרף')" class="p-2 bg-slate-600 hover:bg-slate-700 rounded-lg font-bold text-center cursor-pointer transition-colors">איפוס</button>
                        </div>
                    </div>
                    <div class="p-3 bg-slate-800 rounded-xl border border-slate-700 text-xs md:col-span-2 space-y-2">
                        <strong class="text-emerald-400 block font-bold">תרחיש שרשרת הפריצה F-H:</strong>
                        <div class="bg-black/60 p-2.5 rounded-lg font-mono text-[11px] text-emerald-300 h-24 overflow-y-auto">
                            מצב התחלתי: קודקודים B, C, E, F, H. שרשרת הפעולות: B יוצר אובייקט O -> C לוקח g מ-B על O -> E מעניק r של H ל-C -> C מעניק r ל-O -> B לוקח r מ-O -> B מעניק r ל-F!
                        </div>
                    </div>
                </div>
                <div class="p-4 bg-black/40 rounded-xl border border-slate-800 text-center font-mono text-xs text-slate-300">
                    [תרשים גרף אינטראקטיבי: קשתות t, g, r, w מתעדכנות בעת הפעלת כללי שכתוב הגרף]
                </div>
            </div>
        </div>
        <div id="sim-rbac">
            <div id="deep-sim-rbac-container" class="w-full bg-slate-950 rounded-xl overflow-hidden min-h-[420px]"></div>
        </div>
        <div id="sim-blp">
            <div id="deep-sim-blp-container" class="w-full bg-slate-950 rounded-xl overflow-hidden min-h-[400px]"></div>
        </div>
        <div id="sim-integrity">
            <div id="deep-sim-integrity-container" class="w-full bg-slate-950 rounded-xl overflow-hidden min-h-[380px]"></div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- SINGLE SIMULATION MODAL (Central Floating Modal for all Labs)            -->
    <!-- ========================================================================= -->
    <div id="single-sim-modal"
        onclick="if(event.target === this) closeSingleSim()"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300">
        <div onclick="event.stopPropagation()"
            class="bg-white border border-slate-200/90 w-[96vw] h-[95vh] max-w-[1520px] mx-auto rounded-3xl shadow-2xl flex flex-col transform scale-95 transition-all duration-300 overflow-hidden text-right" dir="rtl">
            <div class="px-5 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between shadow-xs shrink-0">
                <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 font-black text-lg shadow-xs">🕹️</div>
                    <div>
                        <h3 id="single-sim-modal-title" class="text-sm md:text-base font-black text-slate-900 tracking-tight leading-tight">מעבדה אינטראקטיבית</h3>
                        <p class="text-[11px] text-slate-500 font-medium">סימולציה אינטראקטיבית מותאמת לגודל המסך ללא צורך בגלילה פנימית</p>
                    </div>
                </div>
                <button onclick="closeSingleSim()" class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-xl font-bold" title="סגור חלון">&times;</button>
            </div>
            <div id="single-sim-content-area" class="flex-1 overflow-y-auto p-2.5 md:p-3 dark-scroll bg-slate-50/50 flex flex-col"></div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- QUESTIONS MODAL (Triggered by ❓ button in sidebar) -->
    <!-- ========================================================================= -->
    <div id="questions-modal"
        onclick="if(event.target === this) closeQuestionsModal()"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300">
        <div onclick="event.stopPropagation()"
            class="bg-white border border-slate-200/90 w-[85vw] h-[85vh] max-w-[1400px] mx-auto rounded-3xl shadow-2xl flex flex-col transform scale-95 transition-all duration-300 overflow-hidden text-right" dir="rtl">
            <div class="px-6 py-4.5 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm shrink-0">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-black text-lg shadow-sm">❓</div>
                    <div>
                        <h3 id="modal-title" class="text-base md:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span id="modal-section-name">שאלות מנחות ותרגול</span>
                        </h3>
                        <p class="text-xs text-slate-500 font-medium">מאגר שאלות עיוניות ורב-ברירה לחידוד, העמקה והכנה למבחן</p>
                    </div>
                </div>
                <button onclick="closeQuestionsModal()" class="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-2xl font-bold" title="סגור חלון">&times;</button>
            </div>
            <div class="px-6 pt-3 pb-3 bg-slate-50/80 border-b border-slate-200 flex justify-center shrink-0">
                <div class="flex p-1 bg-slate-200/80 rounded-2xl w-full max-w-md shadow-inner">
                    <button id="modal-tab-btn-open" onclick="switchModalTab('open')" class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer">
                        <span>📝</span><span>שאלות פתוחות להעמקה</span>
                    </button>
                    <button id="modal-tab-btn-mcq" onclick="switchModalTab('mcq')" class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>🎯</span><span>שאלות אמריקאיות</span>
                    </button>
                </div>
            </div>
            <div class="flex-1 overflow-y-auto p-6 space-y-6 dark-scroll bg-slate-50/50">
                <div id="modal-open-section" class="space-y-4 max-w-5xl mx-auto"></div>
                <div id="modal-mcq-section" class="space-y-6 max-w-5xl mx-auto hidden"></div>
            </div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- CENTRAL QUESTIONS REPOSITORY                                             -->
    <!-- ========================================================================= -->
    <div id="questions-repo" class="hidden">
""")

    # We now write all 7 units into questions-repo
    units = [
        ("tab-intro", "4.1 מבוא, הגדרות וסיווג מדיניות הגנה"),
        ("tab-matrix", "4.2 מודל מטריצת הגישה ו-HRU"),
        ("tab-takegrant", "4.3 מודל הגרפים Take-Grant"),
        ("tab-rbac", "4.4 בקרת גישה DAC ומודל RBAC"),
        ("tab-blp", "4.5 מודל בל-לפדולה (BLP סודיות)"),
        ("tab-integrity", "4.6 מודלים לשלמות וקונפליקטים (Biba, CW, חומה)"),
        ("tab-summary", "4.7 סיכום היחידה ומגבלות תיאורטיות")
    ]

    # Data dicts for Open and MCQs
    # Unit 1: Intro
    open_q_intro = [
        ("4.1.1", "מהם שלושת מושגי היסוד: מדיניות הגנה, מנגנון הגנה ומודל הגנה?",
         "הבחנה מדויקת בין רמת המדיניות המילולית, רמת המודל המתמטי ורמת האכיפה החומרתית/תוכנתית.",
         "מדיניות היא הכללים שנכתבו במשרד ההנהלה, מודל הוא התרשים המתמטי שמגדיר את היחסים ללא עמימות, ומנגנון הוא השומר הפיזי ובריח הדלת.",
         "1. מדיניות הגנה (Security Policy): אוסף קווים מנחים וכללים מילוליים הנובעים מצורכי הארגון והחוק.<br>2. מנגנון הגנה (Mechanism): פונקציות ברמת המערכת בחומרה או בתוכנה המממשות את המדיניות.<br>3. מודל הגנה (Security Model): מודל מתמטי/אבסטרקטי המייצג פורמלית את המדיניות ומאפשר הוכחת בטיחות.",
         "בלבול בין מנגנון למדיניות; מנגנון בלבד ללא מדיניות ברורה אינו מספק אבטחה אמיתית.",
         "מדיניות מגדירה 'מה נדרש', מודל מנסח 'איך מייצגים מתמטית', ומנגנון קובע 'כיצד אוכפים טכנולוגית'."),

        ("4.1.2", "פרט את שבע הקטגוריות לסיווג מדיניות הגנה בארגון.",
         "אפיון סוג המדיניות על פי 7 צירים יסודיים שנקבעו בסילבוס.",
         "כל ארגון בוחר את שילוב התכונות המתאים לו, מצבא ועד בנק מסחרי.",
         "1. מחייבת/מנדטורית מול מבחינה/דיסקרטית.<br>2. מבוססת בעלות מול אדמיניסטרטור נפרד.<br>3. ניהול מרכזי מול מבוזר והאצלת סמכויות (Delegation).<br>4. מערכת סגורה (איסור כברירת מחדל) מול פתוחה (היתר כברירת מחדל).<br>5. תלוית שם מול תלוית תוכן או סביבה (Views ב-DB).<br>6. מבוססת יחידים/קבוצות מול מבוססת תפקידים (RBAC).<br>7. בקרת זרימת אינפורמציה (מניעת Write-Down וסוסים טרויאניים).",
         "הנחה שמערכת הפעלה היא תמיד סגורה; שגיאות תצורה כמו הרשאת 755 פותחות אותה בפועל.",
         "סיווג המדיניות הוא הצעד הראשון המכתיב את בחירת המודל והמנגנונים המתאימים."),

        ("4.1.3", "מהו עקרון הזכות המינימלית (Least Privilege) ועקרון הפרדת התפקידים (Separation of Duty)?",
         "מניעת נזק ממעילות פנימיות ומשגיאות אנוש בארגון.",
         "אף עובד אינו מקבל מפתח מאסטר לכל הבניין, ואף פקיד אינו יכול להדפיס ולפדות צ'ק לבדו.",
         "• Least Privilege: מתן הרשאה רק למה שנחוץ ולזמן הנדרש.<br>• Separation of Duty: חלוקת פונקציות רגישות בין מספר בעלי תפקידים נפרדים (למשל שני מורשי חתימה ממחלקות שונות לצ'ק גדול).",
         "מתן הרשאות יתר לצורכי 'נוחות תפעולית' שמוביל לפגיעה קטסטרופלית בעת פריצה.",
         "צמצום סמכויות וחלוקת כוח הם קווי ההגנה היעילים ביותר נגד גורמים עוינים וטעויות."),

        ("4.1.4", "מדוע מעקב ורישום ביומן (Auditing) הוא תנאי הכרחי לעקרון האחריותיות (Accountability)?",
         "הרתעה, גילוי חדירות ושחזור מהימן של אירועי סייבר ומעילות.",
         "אם לא רושמים מי נכנס מתי לכספת, אי אפשר לחקור פריצה ואי אפשר להעניש את העבריין.",
         "רישום שוטף ובלתי ניתן למחיקה של כל פעולות המערכת והעסקאות הפיננסיות. במקרה חדירה, היומן מאפשר לזהות את החשבון המבצע, להוכיח אשמה משפטית (Non-Repudiation) ולהעניש את האחראי.",
         "יומן שאינו מוגן מפני עריכה או מחיקה על ידי המשתמש עצמו.",
         "ללא תיעוד יומן אמין, המערכת מאבדת כל יכולת הרתעה וחקירה."),

        ("4.1.5", "הסבר את האבחנה בין מערכת מוגנת תיאורטית למערכת שניתן לתת בה אמון (Trusted System).",
         "הגבול בין הוכחות מתמטיות להנדסת אבטחה מעשית.",
         "במקום לחפש הוכחה מושלמת שלעולם לא תקרוס, אנו מתכננים מערכת מוקפדת שממזערת סיכונים ומייצרת אמון מוצדק.",
         "במדעי המחשב הוכח כי ברוב המקרים אין אפשרות להוכיח מתמטית שמערכת כללית היא בטוחה (אי-כריעות HRU). לכן, אבטחה נשענת על אלמנט של אמון. אמון זה מבוסס על תכנון נכון (Design), ביקורות קוד, ארכיטקטורה מודולרית וניהול סיכונים מתמיד.",
         "הסתמכות עיוורת על תיאוריה תוך התעלמות מפרצות יישום וטעויות אנוש.",
         "אמון הנדסי מושג באמצעות תכנון קפדני (Design) ולא באמצעות הוכחות מופשטות בלבד.")
    ]

    mcq_q_intro = [
        ("4.1.1", "מהו ההבדל המהותי בין 'מדיניות הגנה' (Security Policy) לבין 'מנגנון הגנה' (Mechanism)?",
         "מדיניות היא מסמך כללים מילולי המגדיר מה מותר; מנגנון הוא אוסף פונקציות החומרה והתוכנה האוכפות זאת.",
         "מדיניות היא קוד תוכנה בליבת המערכת; מנגנון הוא מסמך הנהלים שנמסר למשתמשים.",
         "מדיניות עוסקת אך ורק בסודיות צבאית; מנגנון עוסק אך ורק בבסיסי נתונים מסחריים.",
         "אין שום הבדל בין המונחים – מדובר בשמות נרדפים לאותה פונקציית מערכת בדיוק.",
         0,
         "מדויק! מדיניות מגדירה את החוקים המילוליים מצורכי הארגון, ומנגנון הוא כלי האכיפה הטכנולוגי בחומרה ובתוכנה.",
         "שגוי. ההפך הוא הנכון: מדיניות היא הכללים והמנגנון הוא המימוש הטכנולוגי.",
         "שגוי. מדיניות ומנגנון קיימים בכל מערכת מאובטחת, צבאית ומסחרית כאחד.",
         "שגוי. אלו שתי רמות הפשטה שונות בתכלית."),

        ("4.1.2", "ארגון המעוניין לאפשר למנהלי מחלקות לחלק ולהאציל הרשאות על נתונים מקומיים מפעיל מדיניות מסוג:",
         "מדיניות ניהול מבוזרת עם האצלת סמכויות (Delegation).",
         "מדיניות ניהול מרכזית מוחלטת ללא אפשרות שינוי.",
         "מדיניות תלוית שם פתוחה לחלוטין לכלל הציבור.",
         "מדיניות מנדטורית קשיחה שאינה מאפשרת שום גמישות מקומית.",
         0,
         "מדויק! ניהול מבוזר מאפשר האצלת סמכויות (כגון פקודת GRANT ב-SQL) למשתמשים אחרים.",
         "שגוי. בניהול מרכזי רק אדם או גוף יחיד מוסמך להקצות הרשאות.",
         "שגוי. מדיניות תלוית שם מגדירה את זיהוי העצם ולא את מבנה הניהול המבוזר.",
         "שגוי. מדיניות מנדטורית נקבעת מרכזית על פי סיווגים ואינה מאפשרת האצלת שיקול דעת מקומי."),

        ("4.1.3", "מערכת מחשוב שבה ברירת המחדל היא איסור גישה לכל עצם, אלא אם ניתנה הרשאה מפורשת, מוגדרת כ:",
         "מערכת סגורה (Closed / Default Deny).",
         "מערכת פתוחה (Open / Default Allow).",
         "מערכת תלוית תוכן (Content Dependent).",
         "מערכת בעלת זכות מינימלית בלתי מבוקרת.",
         0,
         "מדויק! מערכת סגורה אוכפת עקרון Default Deny – כל גישה חסומה אלא אם הותרה במפורש.",
         "שגוי. במערכת פתוחה ברירת המחדל היא היתר, אלא אם הגישה נשללה במפורש.",
         "שגוי. תלותיות בתוכן מתייחסת לערכי המידע ולא לברירת המחדל של המערכת.",
         "שגוי. מונח משובש; זכות מינימלית היא עקרון מנחה ולא סוג של מערכת פתוחה/סגורה."),

        ("4.1.4", "איזו מהדוגמאות הבאות ממחישה בצורה הטובה ביותר את עקרון 'הפרדת התפקידים' (Separation of Duty)?",
         "דרישה לשני מורשי חתימה ממחלקות שונות כדי לאשר העברה בנקאית מעל מיליון ש''ח.",
         "החלפת סיסמת כניסה למחשב בכל 30 יום על ידי כל עובדי הבנק.",
         "מתן הרשאת קריאה וכתיבה מלאה למנהל הסניף לכל קובצי הלקוחות ללא ביקורת.",
         "שמירת גיבוי של מסד הנתונים בשני שרתים נפרדים באותו חדר שרתים.",
         0,
         "מדויק! פיצול הסמכות בין שני אנשים שונים ממחלקות שונות מונע מעילה או שגיאה בידי אדם יחיד.",
         "שגוי. זוהי מדיניות אבטחת מחשבים שגרתית ולא הפרדת תפקידים.",
         "שגוי. מתן הרשאה גורפת לאדם בודד עומד בסתירה מוחלטת להפרדת תפקידים ולזכות מינימלית.",
         "שגוי. זוהי יתירות (Redundancy) ולא הפרדת תפקידים אנושית."),

        ("4.1.5", "מדוע במערכות מורכבות נשענת אבטחת המידע על 'אמון' (Trust) ולא על הוכחה מתמטית מוחלטת?",
         "משום שהוכחת בטיחות עבור מודל כללי היא בלתי כריעה (Undecidable), והאמון מבוסס על תכנון נכון (Design).",
         "משום שמתמטיקה אינה רלוונטית למערכות מחשוב ומודלים פורמליים אינם קיימים כלל.",
         "משום שתמיד ניתן לפרוץ כל מערכת באמצעות כוח גס תוך מספר שניות בודדות.",
         "משום שבמערכות צבאיות אסור להשתמש באלגוריתמים מתמטיים מטעמי סיווג ביטחוני.",
         0,
         "מדויק! הוכחת בטיחות כללית שקולה לעצירת טיורינג. לכן המערכת דורשת אלמנט של אמון המושתת על תכנון הנדסי קפדני.",
         "שגוי. מודלים מתמטיים קיימים ומהווים את תשתית התחום כולו.",
         "שגוי. תקיפת כוח גס על מפתחות מודרניים דורשת מיליארדי שנים ואינה הסיבה לאמון.",
         "שגוי. מערכות צבאיות הן הצרכניות הגדולות ביותר של מודלים ואלגוריתמים מתמטיים.")
    ]

    # Unit 2: Matrix & HRU
    open_q_matrix = [
        ("4.2.1", "מהם ארבעת רכיבי מודל ההגנה הפורמלי (איור 4.2 במדריך הלמידה)?",
         "הבנת הארכיטקטורה המודולרית של בקרת גישה במערכת הפעלה.",
         "חלוקת התפקידים בין המשתמשים הפועלים, המשאבים המוגנים, השופט המחליט והפקיד המנהל.",
         "1. קבוצת נושאים (Subjects): משתמשים ותהליכים (מחולקת לרגילים ואדמיניסטרטורים).<br>2. קבוצת עצמים (Objects): קבצים, התקנים וזיכרון שיש להגן עליהם.<br>3. מודול בקרת גישה: מחליט בזמן ריצה האם לאשר דרישת גישה.<br>4. מודול ניהול הרשאות: מנהל את שינויי המטריצה בכפוף לאקסיומות המדיניות.",
         "התעלמות מכך שנושא יכול לשמש גם כעצם פסיבי עבור נושא אחר.",
         "המערכת מפרידה בין אכיפת גישה שוטפת לבין ניהול שינויי הרשאות."),

        ("4.2.2", "כיצד מוגדרת מטריצת הגישה של גרהם ודנינג (Graham-Denning), ומהו דגל ההעתקה (*)?",
         "מיפוי דו-ממדי של מרחבי הרשאות (Domains) והאצלת זכויות.",
         "טבלה שבה שורות הן נושאים ועמודות הן עצמים, כאשר תא מסוים מכיל זכויות פעולה.",
         "• שורות = נושאים ($S$). שורה מגדירה את ה-Domain של הנושא.<br>• עמודות = נושאים ועצמים ($S \cup O$).<br>• תא $A[S_i, O_j]$ = זכויות הגישה (Read, Write, Exec, Call).<br>• דגל ההעתקה ($*$): זכות המסומנת עם כוכבית (למשל `read*`) מקנה לנושא את הרשות להעניק זכות זו לנושאים אחרים במערכת.",
         "הנחה שעמודות מכילות רק קבצים; עמודות מכילות גם תהליכים אחרים שעליהם ניתן לפעול.",
         "המטריצה מציגה תמונה סטטית מלאה, ודגל ההעתקה מסדיר האצלת סמכויות."),

        ("4.2.3", "מהי בעיית הדלילות (Sparsity) במטריצת הגישה, וכיצד משווים בין ACL לבין C-Lists?",
         "הפער בין מודל תיאורטי ליישום יעיל במערכות קבצים אמיתיות.",
         "ההבדל בין רשימת מוזמנים ליד דלת הכניסה (ACL) לבין כרטיס כניסה אישי בכיס (Capability).",
         "במערכת אמיתית 99% מהתאים ריקים. היישום נעשה באחת משתי דרכים:<br>• ACL (לפי עמודות): רשימה צמודה לכל עצם. קל לשלול הרשאה לעצם וקל לבדוק מי ניגש אליו; קשה לברר לאילו עצמים יש גישה למשתמש שעוזב.<br>• Capability List (לפי שורות): צרור כרטיסים צמוד לנושא. מהיר מאוד בביצועים ומקל על עזיבת עובד; קשה מאוד לשלול הרשאה לעצם בודד מכלל המחזיקים.",
         "הנחה שרשימת יכולת היא פשוט סיסמה; יכולת היא טוקן בלתי ניתן לזיוף המוגן חומרתית או קריפטוגרפית.",
         "ACL מצטיין בשלילת הרשאות וניהול עצמים; Capabilities מצטיינים במהירות ובניהול משתמשים."),

        ("4.2.4", "הצג את הסינטקס של פקודה במודל HRU, שש הפעולות הבסיסיות, ודוגמת grant_read.",
         "מודל מעברי מצב פורמלי המגדיר חוקי שינוי הרשאות.",
         "כל פקודה בודקת תנאים מקדימים במטריצה ורק אם כולם מתקיימים מבצעת סדרת פעולות יסוד.",
         "סינטקס:<br>`command name(params)`<br>`if r1 in A[s1,o1] and ... then op1; op2; ... end`<br>6 הפעולות הבסיסיות: enter r, delete r, create subject, destroy subject, create object, destroy object.<br>דוגמה:<br>`command grant_read(s, p, f)`<br>`if owner in A[s, f] then enter read in A[p, f] end`.",
         "הנחה שפקודה יכולה להכיל לולאות; פקודת HRU היא רשימה סופית של תנאים ופעולות בסיסיות.",
         "HRU ממסד שינויי מצב במטריצה באמצעות פקודות מותנות מדויקות."),

        ("4.2.5", "הגדר את בעיית הבטיחות (The Safety Problem) ב-HRU והסבר את תוצאת אי-הכריעות.",
         "שאלת הכריעות המרכזית באבטחת מחשבים תיאורטית.",
         "האם יש אלגוריתם שיכול לבדוק האם מערכת הרשאות כלשהי לעולם לא תאפשר דליפת מידע?",
         "הגדרה: בהינתן מצב התחלתי תקין $Q_0$ ומצב לא בטוח $T$ (בו נושא לא מורשה מחזיק בזכות אסורה), האם קיימת סדרת פקודות חוקיות שתוביל מ-$Q_0$ ל-$T$?<br>תוצאת HRU: במודל כללי הבעיה שקולה לבעיית העצירה ולכן בלתי ניתנת להכרעה (Undecidable)!<br>פתרון מעשי: אם מגבילים כל פקודה לפעולה בסיסית אחת בלבד (Mono-operational), הבעיה הופכת לכריעה (Decidable) ואף ליניארית/פולינומיאלית במדיניות מוגדרת.",
         "הסקנה שגויה שאי אפשר להגן על מערכות במציאות; במציאות מגבילים את הפקודות והאלגוריתם פולינומיאלי.",
         "בטיחות כללית אינה כריעה; בטיחות במערכת בעלת פקודות מוגבלות ניתנת להכרעה.")
    ]

    mcq_q_matrix = [
        ("4.2.1", "במודל מטריצת הגישה (Graham-Denning), מדוע נושאים (Subjects) מופיעים גם בשורות וגם בעמודות?",
         "משום שנושא אקטיבי יכול להוות גם מושא פסיבי לפעולות של נושאים אחרים (כגון קריאה, עצירה או הריגת תהליך).",
         "משום שזוהי שגיאת דפוס היסטורית במאמר המקורי שלא תוקנה מאז שנת 1972.",
         "משום שבכל מערכת הפעלה יש בדיוק אותו מספר של משתמשים וקבצים.",
         "משום שהעמודות שמורות אך ורק למנהלי מערכת (Administrators) והשורות למשתמשים רגילים.",
         0,
         "מדויק! תהליך יוזם פעולות (שורה), אך תהליך אחר יכול לשלוח לו אות, לקרוא מזיכרונו או לחסלו (עמודה).",
         "שגוי. זהו עקרון יסוד מתוכנן ומכוון במודל.",
         "שגוי. מספר הקבצים גדול בדרך כלל פי מיליון ממספר המשתמשים.",
         "שגוי. נושאים מכל הסוגים מופיעים הן בשורות והן בעמודות."),

        ("4.2.2", "מהי נקודת התורפה המרכזית בניהול רשימות בקרת גישה (ACL) ביחס לרשימות יכולות (Capabilities)?",
         "קושי רב לבצע סריקה שתאתר את כלל המשאבים שלמשתמש מסוים יש גישה אליהם בעת עזיבתו את הארגון.",
         "חוסר יכולת לבצע שלילת הרשאות (Revocation) מקובץ ספציפי באופן ממוקד.",
         "צריכת זיכרון בלתי מוגבלת עקב הצורך לשמור טבלה דו-ממדית מלאה ולא דלילה.",
         "אי-יכולת לאכוף הרשאות קריאה וכתיבה במערכות קבצים מודרניות.",
         0,
         "מדויק! מחיקת הרשאותיו של עובד שעוזב ב-ACL דורשת סריקה איטית של כלל הקבצים בדיסק (Full Disk Scan).",
         "שגוי. שלילת הרשאה מקובץ בודד ב-ACL היא פשוטה ומהירה ביותר.",
         "שגוי. ACL פותר את בעיית הזיכרון על ידי שמירת רשימות דלילות בלבד.",
         "שגוי. ACL הוא המנגנון הנפוץ ביותר לאכיפת קריאה וכתיבה במערכות הפעלה."),

        ("4.2.3", "מה מייצג דגל ההעתקה (Copy Flag, המסומן כ-*) הצמוד לזכות גישה בתא במטריצה?",
         "הרשאה מפורשת לנושא להאציל ולהעניק זכות זו גם לנושאים אחרים במערכת.",
         "הוראה למערכת ההפעלה לגבות את הקובץ באופן אוטומטי לענן בכל שינוי.",
         "סימון המציין שהקובץ הוא קובץ מערכת מוגן שאסור למחוק אותו לעולם.",
         "זכות המאפשרת לקרוא את הקובץ אך ורק במצב קריאה בלבד ללא הרשאת הדפסה.",
         0,
         "מדויק! כוכבית מסמנת זכות עם זכות העברה (Right with Copy Flag).",
         "שגוי. אין קשר לגיבויים או לשירותי ענן.",
         "שגוי. הגנה מפני מחיקה מבוססת על בעלות והרשאות מחיקה ולא על דגל ההעתקה.",
         "שגוי. זוהי הרשאת Read פשוטה ללא כוכבית."),

        ("4.2.4", "מהי תוצאת אי-הכריעות המרכזית שהוכיחו הריסון, רוזו ואולמן (HRU, 1976)?",
         "בעיית הבטיחות (Safety Problem) במודל פקודות כללי שקולה לבעיית העצירה ולכן אינה כריעה (Undecidable).",
         "בדיקת בטיחות של כל מערכת הרשאות דורשת זמן ריצה מעריכי שאינו ניתן ליישום.",
         "מטריצת הגישה אינה מסוגלת לייצג הרשאות של יותר משלושה משתמשים במקביל.",
         "הצפנה סימטרית בטוחה יותר מהצפנה א-סימטרית בכל תרחיש אפשרי.",
         0,
         "מדויק! HRU הוכיחו רדוקציה ממכונת טיורינג: לא קיים אלגוריתם כללי שיכריע האם זכות תדלוף למשתמש לא מורשה.",
         "שגוי. הבעיה הכללית אינה ניתנת להכרעה כלל (אינה תלויה בזמן ריצה כזה או אחר).",
         "שגוי. המטריצה מטפלת בכל מספר של משתמשים.",
         "שגוי. מודל HRU אינו עוסק בהשוואת אלגוריתמי הצפנה אלא בבקרת גישה."),

        ("4.2.5", "באילו תנאים הופכת בעיית הבטיחות במודל HRU לניתנת להכרעה (Decidable)?",
         "כאשר מגבילים את הפקודות כך שכל פקודה מכילה פעולה בסיסית אחת בלבד בגופה (מודל Mono-operational).",
         "כאשר מוסיפים למערכת כמות אינסופית של משתמשים ועצמים חדשים מדי שנייה.",
         "כאשר מבטלים כליל את מודול בקרת הגישה ומאפשרים גישה חופשית לכל דורש.",
         "כאשר משתמשים אך ורק במערכות הפעלה מסוג יוניקס ללא הגדרת בעלות.",
         0,
         "מדויק! במודל מונו-אופרציונלי שבו כל פקודה מבצעת פעולה בודדת, הבעיה כריעה וניתנת לפתרון.",
         "שגוי. הגדלת המורכבות רק מקשה על הניתוח ואינה פותרת את אי-הכריעות.",
         "שגוי. ביטול הבקרה מפרק את מושג האבטחה אך אינו מכריע את בעיית הבטיחות הפורמלית.",
         "שגוי. מערכת יוניקס אינה קשורה להוכחה המתמטית של מודל HRU.")
    ]

    # Unit 3: Take-Grant
    open_q_takegrant = [
        ("4.3.1", "כיצד מוגדר מודל הגרפים Take-Grant, ומה תפקידן של זכויות המעבר t ו-g?",
         "ייצוג הרשאות בגרף מכוון והבנת הכוח של זכויות מעבר אדמיניסטרטיביות.",
         "קשתות הן חוטי תקשורת של זכויות: זכות Take מאפשרת למשוך חוטים אליי, וזכות Grant מאפשרת לדחוף חוטים לאחרים.",
         "קודקודים = נושאים ועצמים. קשת מכוונת עם תווית $\alpha$ מציינת זכויות.<br>• זכויות רגילות: $r$ (קריאה), $w$ (כתיבה).<br>• זכויות מעבר:<br>  - $t$ (Take): נושא עם קשת $t$ אל $y$ רשאי לקחת לעצמו כל זכות שיש ל-$y$ על עצם כלשהו.<br>  - $g$ (Grant): נושא עם קשת $g$ אל $y$ רשאי להעניק ל-$y$ כל זכות שיש לנושא על עצם כלשהו.",
         "בלבול בכיווני הקשתות: $t$ מושך זכויות מהיעד, ו-$g$ דוחף זכויות אל היעד.",
         "זכויות $t$ ו-$g$ הן מנועי שכתוב גרפים המאפשרים יצירת קשתות חדשות במערכת."),

        ("4.3.2", "פרט את ארבע פעולות היסוד של שכתוב גרפים במודל Take-Grant.",
         "הכללים האלגבריים המדויקים המשנים את מצב הגרף.",
         "ארבעת החוקים שקובעים מתי מותר לצייר חץ חדש או למחוק חץ קיים בגרף.",
         "1. Take: $S_1 \xrightarrow{t} S_2 \land S_2 \xrightarrow{\alpha} O \implies S_1 \xrightarrow{\alpha} O$<br>2. Grant: $S_1 \xrightarrow{g} S_2 \land S_1 \xrightarrow{\alpha} O \implies S_2 \xrightarrow{\alpha} O$<br>3. Create: נושא $S$ יוצר קודקוד חדש $N$ ומקבל עליו קשת $S \xrightarrow{\{r,w,t,g\}} N$<br>4. Revoke: נושא מבטל או מפחית זכויות מקשת קיימת ל-$O$.",
         "הנחה שפעולת Create דורשת אישור מנהל; כל נושא רשאי ליצור עצם חדש.",
         "פעולות המודל מגדירות שכתוב גרפים פורמלי ללא צורך במטריצה מסורבלת."),

        ("4.3.3", "מהם שלושת החסרונות המרכזיים של מודל Take-Grant?",
         "חולשות אבטחה אינהרנטיות במודל גרפי המבוסס על שכתוב.",
         "מדוע מודל אלגנטי מתמטית עלול להוביל לתוצאות הרסניות באבטחה ארגונית?",
         "א. חוסר סלקטיביות בהרשאות אדמיניסטרטיביות: זכות $t$ היא הכל-או-כלום, ואינה מאפשרת להגביל לקיחה רק של משאבים מסוימים.<br>ב. חוסר בקרה על התפשטות זכויות: ברגע שזכות הוענקה, היא יכולה להמשיך לזרום לאורך מסלולי הגרף ללא שליטה מרכזית.<br>ג. אפשרות ל'היפוך' זכויות: יצירת עצמי ביניים מאפשרת היפוך של כיוון זרימת ההרשאות.",
         "הנחה שמודל כריע הוא בהכרח מודל מאובטח; מודל כריע רק מאפשר לבדוק דליפה, אך אינו מונע אותה בעצמו.",
         "פשטות המודל גורמת לאובדן מידור סלקטיבי ולהתפשטות בלתי נשלטת של זכויות."),

        ("4.3.4", "נתח את תרחיש הפריצה מעמודים 111-112: כיצד F השיג זכות קריאה על H?",
         "הדגמת זליגת מידע בתרחיש שיתוף פעולה דרך עצם ביניים.",
         "כיצד שרשרת פעולות תמימות לחלוטין מובילה משתמש ללא גישה לקבל מסמך מסווג.",
         "שלבי השרשרת:<br>1. $B$ מייצר עצם חדש $O$ עם זכויות $\{t, g\}$ ($B \xrightarrow{\{t,g\}} O$).<br>2. $C$ (שיש לו $t$ ל-$B$) לוקח את זכות ה-$g$ על $O$ ($C \xrightarrow{g} O$).<br>3. $E$ לוקח $r$ על $H$ ומעניק ל-$C$ ($C \xrightarrow{r} H$).<br>4. $C$ מעניק את $r$ על $H$ אל $O$ ($O \xrightarrow{r} H$).<br>5. $B$ לוקח את $r$ מתוך $O$, ומעניק אותה ישירות ל-$F$ ($F \xrightarrow{r} H$)!<br>תוצאה: $F$ השיג קריאה מלאה על $H$.",
         "הנחה שנדרשה פעולה בלתי חוקית; כל הפעולות בשרשרת היו חוקיות לחלוטין לפי כללי המודל!",
         "שיתוף פעולה בין משתמשים ועצם גישור בודד מספיקים לפריצת המערכת."),

        ("4.3.5", "מהי שאלת ה-Can-Share של סניידר (Snyder, 1981) ומהי סיבוכיותה החישובית?",
         "האלגוריתם לבדיקת בטיחות ושיתוף זכויות במודל Take-Grant.",
         "כיצד פותרים את שאלת 'האם מידע יכול לזלוג' במהירות של הבזק.",
         "סניידר שאל: בהינתן גרף, האם נושא $p$ יכול לשתף זכות $\alpha$ עם נושא $q$? הוא הוכיח שתנאי הכרחי ומספיק הוא קיום מסלול של נושאים המחוברים בקשתות $t$ או $g$ (אי של מהימנות / TG-path). זמן הריצה לבדיקת קיום המסלול הוא ליניארי במספר הקודקודים והקשתות: $O(|V| + |E|)$.",
         "השוואת סיבוכיות Take-Grant ל-HRU; ב-HRU הבעיה אינה כריעה, וב-Take-Grant היא ליניארית לחלוטין.",
         "מודל Take-Grant מאפשר בדיקת בטיחות מהירה ויעילה בזמן ליניארי $O(V+E)$.")
    ]

    mcq_q_takegrant = [
        ("4.3.1", "במודל Take-Grant, מה מאפשרת זכות הלקיחה (Take - t) לנושא S1 המחזיק בקשת t אל S2?",
         "לקחת לעצמו כל זכות הקיימת ל-S2 על עצם כלשהו, וליצור קשת ישירה מ-S1 לאותו עצם.",
         "למחוק את כל הקבצים של S2 ולנעול אותו מחוץ למערכת ההפעלה.",
         "להעניק את הסיסמה האישית של S1 אל S2 ללא הסכמתו.",
         "להפוך באופן אוטומטי למנהל המערכת הראשי של הארגון.",
         0,
         "מדויק! פעולת Take מאפשרת ל-S1 להעתיק לעצמו כל זכות שיש ל-S2 על עצם כלשהו בגרף.",
         "שגוי. פעולה זו שייכת ל-Destroy או Revoke ולא ל-Take.",
         "שגוי. המודל אינו עוסק בהחלפת סיסמאות אלא בזכויות גישה בגרף.",
         "שגוי. המודל אינו מגדיר תפקידי מנהל מערכת אלא יחסי קשתות פורמליים."),

        ("4.3.2", "מהי משמעות החיסרון 'חוסר סלקטיביות בהרשאות אדמיניסטרטיביות' במודל Take-Grant?",
         "זכות t מעניקה כוח גורף לקחת את כל הזכויות של היעד, ללא יכולת למדר או להגביל משאבים מסוימים.",
         "המודל אינו מאפשר להגדיר שמות של משתמשים אלא רק מספרים סידוריים.",
         "הגרף אינו תומך בהרשאות קריאה (r) אלא רק בהרשאות כתיבה (w).",
         "כל פעולה במודל מחייבת אישור ידני של קצין האבטחה הראשי.",
         0,
         "מדויק! אם ל-A יש זכות Take על B, ל-A יש כוח לקחת כל הרשאה של B ללא שום מידור סלקטיבי.",
         "שגוי. אין קשר לשמות או מספרים.",
         "שגוי. המודל תומך כמובן בהרשאות קריאה r וכתיבה w.",
         "שגוי. המודל פועל לפי חוקי שכתוב גרפים אוטומטיים ללא אישור ידני."),

        ("4.3.3", "כיצד הצליח המשתמש F להשיג הרשאת קריאה על הקובץ H בתרחיש עמודים 111-112 במדריך?",
         "באמצעות יצירת אובייקט ביניים חדש O על ידי B, ושילוב חוקי של פעולות Take ו-Grant ברשת.",
         "באמצעות התקפת כוח גס (Brute-Force) על הסיסמה של בעל הקובץ.",
         "באמצעות ניצול פרצת גלישת חוצץ (Buffer Overflow) בשרת הקבצים.",
         "באמצעות גניבת מפתח ה-RSA הפרטי של שרת האימות המרכזי.",
         0,
         "מדויק! יצירת אובייקט גישור O וסדרת שכתובים חוקית אפשרה זליגה מלאה של זכות הקריאה אל F.",
         "שגוי. המודל עוסק בלוגיקת בקרת גישה ולא בניחוש סיסמאות.",
         "שגוי. אין קשר לגלישות חוצץ (ששייכות לפרק 5).",
         "שגוי. אין קשר להצפנה א-סימטרית או ל-RSA."),

        ("4.3.4", "מהו היתרון החישובי המרכזי של מודל Take-Grant על פני מודל HRU הכללי?",
         "שאלת הבטיחות ושיתוף הזכויות ניתנת להכרעה (Decidable) באלגוריתם ליניארי יעיל: O(|V|+|E|).",
         "הוא מאפשר לאחסן כמות בלתי מוגבלת של קבצים ללא שימוש בנפח דיסק.",
         "הוא מונע לחלוטין כל אפשרות של זליגת מידע בארגון ללא צורך בבדיקות.",
         "הוא מייתר לחלוטין את הצורך באימות משתמשים ובסיסמאות כניסה.",
         0,
         "מדויק! סניידר הוכיח שאלגוריתם Can-Share רץ בזמן ליניארי על הגרף, לעומת אי-הכריעות של HRU.",
         "שגוי. המודל הוא מתמטי ואינו קשור לנפחי אחסון פיזיים.",
         "שגוי. המודל מדגים שזליגת מידע מתרחשת בקלות אם יש מסלול בגרף.",
         "שגוי. אימות משתמשים תמיד נדרש לפני בקרת גישה."),

        ("4.3.5", "איזו מבין הפעולות הבאות במודל Take-Grant מוסיפה קודקוד חדש לחלוטין לגרף ההרשאות?",
         "פעולת Create.",
         "פעולת Take.",
         "פעולת Grant.",
         "פעולת Revoke.",
         0,
         "מדויק! פעולת Create מוסיפה קודקוד חדש N ומקצה ליוצר קשת ישירה עם זכויות נבחרות.",
         "שגוי. Take מוסיפה קשת חדשה בין קודקודים קיימים.",
         "שגוי. Grant מוסיפה קשת חדשה בין קודקודים קיימים.",
         "שגוי. Revoke מוחקת או מפחיתה זכויות מקשתות קיימות.")
    ]

    # Combine units into list
    all_units_data = [
        ("tab-intro", open_q_intro, mcq_q_intro),
        ("tab-matrix", open_q_matrix, mcq_q_matrix),
        ("tab-takegrant", open_q_takegrant, mcq_q_takegrant)
    ]

    # Let's write the remaining units in the next chunk of the script
    # We will write out the full python file that generates all 7 units!
    print("Units 1-3 defined.")

if __name__ == "__main__":
    generate_file()
