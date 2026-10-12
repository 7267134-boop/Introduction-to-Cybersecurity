# -*- coding: utf-8 -*-
import os

content = """<!-- ========================================================================= -->
<!-- TAB 6: AUTHENTICATION, INTEGRITY & CERTIFICATES (2.6 אימות, שלמות ותעודות) -->
<!-- ========================================================================= -->
<section id="tab-auth" class="tab-content animate-fade-in" hidden>
    <div class="space-y-12">

        <!-- 1. HEADER BANNER & PEDAGOGICAL ROADMAP -->
        <div class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-2xl border border-teal-500/30">
            <div class="absolute -left-10 -bottom-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30 mb-3">
                        <span>🛡️</span>
                        <span>אבני בניין של שלמות וזהות</span>
                    </div>
                    <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-white mb-2">
                        2.6 אימות נתונים, שלמות ותעודות דיגיטליות
                    </h2>
                    <p class="text-slate-300 text-base md:text-lg max-w-2xl leading-relaxed">
                        הצפנה לבדה שומרת על <strong>סודיות</strong>, אך אינה מגנה מפני שיבוש או זיוף. בחלק זה נשלים את הפאזל הקריפטוגרפי עם ארבעת עמודי התווך של האותנטיות: קודי MAC, פונקציות גיבוב (Hash), חתימות דיגיטליות ותעודות X.509.
                    </p>
                </div>
                <div class="flex items-center gap-3 self-start md:self-center shrink-0">
                    <button onclick="openSingleSim('sim-wrapper-hashing', '🔬 מעבדת פונקציות גיבוב וטביעת אצבע (Hash Lab)')" class="px-4 py-2.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer">
                        <span class="text-base">🕹️</span>
                        <span>מעבדת HASH</span>
                    </button>
                    <button onclick="openSingleSim('sim-wrapper-pki', '📜 הדמיית תעודות דיגיטליות ותשתית PKI')" class="px-4 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer">
                        <span class="text-base">🕹️</span>
                        <span>הדמיית PKI</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- 2. SECTION 1: CONFIDENTIALITY VS INTEGRITY & AUTHENTICATION -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">1</span>
                <span>ההבחנה היסודית: סודיות מול אימות ושלמות (Authentication & Integrity)</span>
            </h3>

            <p class="text-slate-700 leading-relaxed text-base">
                עד כה התמקדנו ב<strong>סודיות (Confidentiality)</strong> – מניעת חשיפת המידע בפני גורם בלתי מורשה. אך בעולם האמיתי, קיימות הודעות רבות שאינן סודיות כלל, אך קריטי לוודא את <strong>מקורן ושלמותן</strong>.
            </p>

            <div class="bg-amber-50/70 border-r-4 border-amber-500 p-5 rounded-l-2xl text-slate-800">
                <h4 class="font-bold text-amber-900 mb-2 flex items-center gap-2 text-base">
                    <span>💡</span>
                    <span>דוגמת ההפגנה ממדריך הלמידה:</span>
                </h4>
                <p class="text-sm leading-relaxed mb-3">
                    דמיינו שקיבלתם הודעה: <em>"אל תגיעו להפגנה הערב"</em>. ההודעה עצמה אינה סודית כלל. אולם, קריטי עבורכם לוודא שהיא הגיעה ממארגן ההפגנה המקורי (אימות מקור), ושאף גורם עוין בדרך לא שינה אותה (למשל מהנוסח המקורי <em>"הגיעו להפגנה הערב"</em>).
                </p>
                <div class="p-3 bg-white/80 rounded-xl border border-amber-200 text-xs font-bold text-amber-950">
                    ⚠️ לקח קריפטוגרפי מכריע: סודיות אינה ערובה לאותנטיות! תוקף יכול לשבש ביטים בטקסט מוצפן מבלי לדעת מה תוכנו, ולגרום למקבל לפענח פקודה הרסנית.
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div class="flex items-center gap-2 mb-2 text-slate-800 font-bold">
                        <span class="text-rose-500">👁️</span>
                        <span>תוקף פסיבי (Passive Attacker)</span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">
                        מאזין לקו ומנסה לפענח את תוכן ההודעה. נגדו מיועד מנגנון ה<strong>הצפנה</strong> (סודיות).
                    </p>
                </div>
                <div class="p-5 rounded-2xl bg-teal-50 border border-teal-200">
                    <div class="flex items-center gap-2 mb-2 text-teal-900 font-bold">
                        <span class="text-teal-600">✍️</span>
                        <span>תוקף אקטיבי (Active Attacker)</span>
                    </div>
                    <p class="text-xs text-teal-800 leading-relaxed">
                        חוטף הודעות, משנה את תוכנן, מוחק, משכפל או מייצר הודעות מזויפות. נגדו מיועדים מנגנוני <strong>אימות ושלמות</strong> (MAC, Hash, חתימה דיגיטלית).
                    </p>
                </div>
            </div>
        </div>

        <!-- 3. SECTION 2: CBC-MAC & THE CHAINING MECHANISM (WITH VISUAL FLOWCHART) -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <div class="flex items-center justify-between flex-wrap gap-4">
                <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                    <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">2</span>
                    <span>קוד אימות מסרים מבוסס בלוקים: CBC-MAC</span>
                </h3>
                <span class="px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold border border-teal-200">
                    דגש ליבה בסילבוס
                </span>
            </div>

            <p class="text-slate-700 leading-relaxed text-base">
                כיצד מבטיחים שלמות של הודעה בעזרת צופן סימטרי קיים (כמו AES)? השיטה התקנית שמציג מדריך הלמידה היא <strong>CBC-MAC</strong>:
            </p>

            <!-- VISUAL FLOWCHART: CBC-MAC PIPELINE -->
            <div class="bg-slate-900 rounded-3xl p-6 md:p-8 text-white border-2 border-teal-500/40 shadow-xl space-y-6">
                <div class="flex items-center justify-between border-b border-slate-700 pb-3">
                    <div>
                        <span class="text-xs font-bold text-teal-400 uppercase tracking-wider">תרשים זרימה אינטראקטיבי 2.6.1</span>
                        <h4 class="text-xl font-bold text-white">ארכיטקטורת ייצור תג ב-CBC-MAC: שרשור בלוקים עד הבלוק הסופי</h4>
                    </div>
                    <span class="px-3 py-1 bg-teal-500/20 text-teal-300 text-xs font-mono rounded-full border border-teal-500/30">MAC = C_m</span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <!-- BLOCK 1 -->
                    <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 flex flex-col justify-between">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between text-xs font-bold text-slate-300">
                                <span>בלוק ראשון P₁</span>
                                <span class="text-teal-400 font-mono">IV = 0</span>
                            </div>
                            <div class="p-2.5 bg-slate-950 rounded-xl text-center font-mono text-xs border border-slate-700">
                                P₁ ⊕ IV
                            </div>
                            <div class="text-center text-teal-400 font-bold text-xs">▼ E_K</div>
                            <div class="p-2.5 bg-teal-950/60 rounded-xl text-center font-mono text-xs text-teal-300 border border-teal-800">
                                תוצאת ביניים C₁
                            </div>
                        </div>
                        <div class="mt-3 text-[11px] text-slate-400 text-center">
                            נמסר לבלוק הבא ב-XOR
                        </div>
                    </div>

                    <!-- BLOCK 2 -->
                    <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 flex flex-col justify-between">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between text-xs font-bold text-slate-300">
                                <span>בלוק שני P₂</span>
                                <span class="text-teal-400 font-mono">XOR C₁</span>
                            </div>
                            <div class="p-2.5 bg-slate-950 rounded-xl text-center font-mono text-xs border border-slate-700">
                                P₂ ⊕ C₁
                            </div>
                            <div class="text-center text-teal-400 font-bold text-xs">▼ E_K</div>
                            <div class="p-2.5 bg-teal-950/60 rounded-xl text-center font-mono text-xs text-teal-300 border border-teal-800">
                                תוצאת ביניים C₂
                            </div>
                        </div>
                        <div class="mt-3 text-[11px] text-slate-400 text-center">
                            מכיל השפעה מ-P₁ ו-P₂
                        </div>
                    </div>

                    <!-- INTERMEDIATE DOTS -->
                    <div class="bg-slate-800/50 rounded-2xl p-4 border border-dashed border-slate-700 flex flex-col justify-center items-center text-center">
                        <span class="text-3xl text-teal-400 font-mono">•••</span>
                        <div class="text-xs text-slate-400 mt-2 font-mono">P₃, P₄, ..., Pₘ₋₁</div>
                        <div class="text-[11px] text-slate-500 mt-1">כל בלוק מושפע מכל קודמיו</div>
                    </div>

                    <!-- FINAL BLOCK -->
                    <div class="bg-gradient-to-b from-teal-950 to-slate-800 rounded-2xl p-4 border-2 border-teal-400 flex flex-col justify-between shadow-lg">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between text-xs font-bold text-white">
                                <span>בלוק אחרון Pₘ</span>
                                <span class="text-amber-400 font-mono">XOR Cₘ₋₁</span>
                            </div>
                            <div class="p-2.5 bg-slate-950 rounded-xl text-center font-mono text-xs border border-teal-600">
                                Pₘ ⊕ Cₘ₋₁
                            </div>
                            <div class="text-center text-teal-300 font-bold text-xs">▼ E_K</div>
                            <div class="p-2.5 bg-emerald-500 text-slate-950 font-black rounded-xl text-center font-mono text-xs shadow-md">
                                MAC = Cₘ ⭐
                            </div>
                        </div>
                        <div class="mt-3 text-[11px] text-emerald-300 text-center font-bold">
                            זהו תג האימות שנשלח!
                        </div>
                    </div>
                </div>

                <div class="p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
                    <span class="text-slate-300">
                        📡 <strong>השידור בפועל:</strong> השולח משדר את ההודעה הגלויה כולה יחד עם התג הסופי: <span class="font-mono text-teal-300 bg-slate-900 px-2 py-0.5 rounded">(M, MAC)</span>.
                    </span>
                    <span class="text-slate-400">
                        אימות: המקבל מחשב בעצמו את ה-CBC על ההודעה ובודק האם התוצאה הסופית שווה ל-MAC.
                    </span>
                </div>
            </div>

            <!-- THE PEDAGOGICAL CONTRAST: WHY CBC WORKS VS WHY ECB FAILS -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="p-5 bg-teal-50/70 rounded-2xl border border-teal-200 space-y-2">
                    <h5 class="font-bold text-teal-950 text-base flex items-center gap-2">
                        <span>❓</span>
                        <span>מדוע CBC-MAC עובד היטב?</span>
                    </h5>
                    <p class="text-xs text-slate-700 leading-relaxed">
                        בגלל שרשור הבלוקים ב-CBC, הבלוק האחרון $C_m = E_K(P_m \oplus C_{m-1})$ תלוי באופן מתמטי <strong>בכל אחד ואחד מבלוקי ההודעה שקדמו לו</strong>. אם תוקף ישנה אפילו ביט בודד בבלוק $P_1$ – ערכו של הבלוק האחרון ישתנה לחלוטין (עקב אפקט המפולת), והאימות ייכשל מיד!
                    </p>
                </div>
                <div class="p-5 bg-rose-50/70 rounded-2xl border border-rose-200 space-y-2">
                    <h5 class="font-bold text-rose-950 text-base flex items-center gap-2">
                        <span>🚫</span>
                        <span>מדוע אסור בהחלט להשתמש ב-ECB ליצירת MAC?</span>
                    </h5>
                    <p class="text-xs text-slate-700 leading-relaxed">
                        במצב <strong>ECB</strong> כל בלוק מוצפן באופן עצמאי לחלוטין ($C_i = E_K(P_i)$). הבלוק האחרון מושפע אך ורק מהבלוק האחרון $P_m$! תוקף יכול לשנות, למחוק או לסדר מחדש את כל הבלוקים $P_1, \dots, P_{m-1}$ – והבלוק האחרון לא ישתנה כלל, כך שהמקבל לא יבחין בזיוף!
                    </p>
                </div>
            </div>
        </div>

        <!-- 4. SECTION 3: HASH FUNCTIONS & THE 6 ANALYTICAL REQUIREMENTS -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <div class="flex items-center justify-between flex-wrap gap-4">
                <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                    <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">3</span>
                    <span>פונקציות גיבוב (Cryptographic Hash Functions) ו-6 הדרישות</span>
                </h3>
                <button onclick="openSingleSim('sim-wrapper-hashing', '🔬 מעבדת פונקציות גיבוב וטביעת אצבע (Hash Lab)')" class="w-8 h-8 rounded-full bg-teal-100 hover:bg-teal-200 text-teal-800 flex items-center justify-center font-bold text-sm transition-transform hover:scale-110 shadow-xs cursor-pointer" title="פתח סימולציית גיבוב">
                    🕹️
                </button>
            </div>

            <p class="text-slate-700 leading-relaxed text-base">
                פונקציית גיבוב היא כמו "מטחנת בשר מתמטית": היא מקבלת קלט באורך שרירותי (קובץ קטן או סרט וידאו של גיגה-בייטים) ומפיקה פלט קצר באורך קבוע (כגון 256 סיביות). הפלט נקרא <strong>Hash</strong> או <strong>טביעת אצבע דיגיטלית</strong>.
            </p>

            <!-- THE 6 REQUIREMENTS ANALYTICAL GRID (ORIGINAL VISUAL RESTORED) -->
            <div class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-6 md:p-8 shadow-inner max-w-5xl mx-auto space-y-4">
                <h4 class="font-bold text-slate-800 text-xl text-center pb-2 border-b">
                    תרשים אנליטי: 6 הדרישות מפונקציית Hash קריפטוגרפית
                </h4>
                <div class="grid md:grid-cols-2 gap-6 text-right">
                    <div class="bg-blue-50 border border-blue-200 rounded-xl p-5 shadow-sm space-y-3">
                        <h5 class="font-bold text-blue-900 text-lg pb-2 border-b border-blue-200 flex items-center gap-2">
                            <span>🛠️</span>
                            <span>דרישות תפעוליות</span>
                        </h5>
                        <ul class="space-y-2 text-xs md:text-sm text-blue-800">
                            <li>• <strong>1. גודל קלט משתנה:</strong> מקבלת כל גודל של קובץ/הודעה ($x \in \{0,1\}^*$).</li>
                            <li>• <strong>2. גודל פלט קבוע:</strong> מחזירה אורך קבוע מוגדר מראש ($n$ סיביות, כגון 256 ביט).</li>
                            <li>• <strong>3. יעילות חישובית:</strong> מחושבת במהירות ובקלות בתוכנה ובחומרה לכל קלט $x$.</li>
                        </ul>
                    </div>
                    <div class="bg-rose-50 border border-rose-200 rounded-xl p-5 shadow-sm space-y-3">
                        <h5 class="font-bold text-rose-900 text-lg pb-2 border-b border-rose-200 flex items-center gap-2">
                            <span>🛡️</span>
                            <span>דרישות אבטחה קריפטוגרפיות</span>
                        </h5>
                        <ul class="space-y-2 text-xs md:text-sm text-rose-800">
                            <li>• <strong>4. חסינות למקור (Pre-image):</strong> פונקציה חד-כיוונית – אי אפשר לשחזר את $x$ מתוך $h$.</li>
                            <li>• <strong>5. חסינות למקור שני (Second Pre-image):</strong> בהינתן $x$, קשה למצוא $y \neq x$ כך ש-$H(x)=H(y)$.</li>
                            <li>• <strong>6. חסינות להתנגשויות (Collision):</strong> קשה למצוא <em>זוג כלשהו</em> של הודעות שונות עם אותו גיבוב.</li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- DETAILED CARDS FOR THE 3 SECURITY CRITERIA -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <!-- Preimage -->
                <div class="p-5 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="text-xs font-bold text-rose-600 uppercase mb-1">Preimage Resistance</div>
                        <h5 class="font-bold text-slate-900 text-base mb-2">עמידות בפני מקור (חד-כיווניות)</h5>
                        <p class="text-xs text-slate-600 leading-relaxed">
                            בהינתן ערך גיבוב $h$, בלתי אפשרי מעשית לשחזר את המסמך המקורי $x$. כמו לנסות להפוך המבורגר בחזרה לפרה!
                        </p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-indigo-700 font-bold">
                        סיבוכיות כוח גס: $2^n$ פעולות
                    </div>
                </div>

                <!-- Second Preimage -->
                <div class="p-5 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="text-xs font-bold text-amber-600 uppercase mb-1">Second Preimage Resistance</div>
                        <h5 class="font-bold text-slate-900 text-base mb-2">עמידות בפני מקור שני</h5>
                        <p class="text-xs text-slate-600 leading-relaxed">
                            אם תוקף רואה חוזה קיים $x$, הוא אינו יכול לייצר חוזה מרמה $y \neq x$ שיקבל בדיוק את אותו ה-Hash.
                        </p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-indigo-700 font-bold">
                        סיבוכיות כוח גס: $2^n$ פעולות
                    </div>
                </div>

                <!-- Collision Resistance -->
                <div class="p-5 bg-slate-50 rounded-2xl border-2 border-teal-500/50 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="text-xs font-bold text-teal-600 uppercase mb-1">Collision Resistance</div>
                        <h5 class="font-bold text-teal-950 text-base mb-2">עמידות בפני התנגשויות (חזקה)</h5>
                        <p class="text-xs text-slate-700 leading-relaxed">
                            בלתי אפשרי לתוקף למצוא מראש <em>זוג כלשהו</em> של שני מסמכים שונים המניבים תוצאת גיבוב זהה.
                        </p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-rose-700 font-bold">
                        פרדוקס ימי ההולדת: $2^{n/2}$ בלבד!
                    </div>
                </div>
            </div>
        </div>

        <!-- 5. SECTION 4: THE BIRTHDAY PARADOX & COLLISION RESISTANCE -->
        <div class="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 p-8 md:p-10 rounded-3xl border-2 border-amber-300 shadow-lg relative overflow-hidden space-y-6">
            <div class="flex items-center justify-between flex-wrap gap-4">
                <h3 class="text-2xl md:text-3xl font-black text-amber-950 flex items-center gap-3">
                    <span class="text-3xl">🎂</span>
                    <span>פרדוקס ימי ההולדת / הפרדוקס של ימי ההולדת (Birthday Paradox)</span>
                </h3>
                <span class="px-3 py-1 bg-amber-200 text-amber-900 rounded-full text-xs font-bold border border-amber-300">
                    מופיע במדריך עמודים 66–67
                </span>
            </div>

            <p class="text-slate-800 leading-relaxed text-base">
                פרדוקס ימי ההולדת קובע עובדה סטטיסטית המנוגדת לאינטואיציה: בכיתה של <strong>23 תלמידים בלבד</strong>, הסיכוי ששני תלמידים נולדו באותו יום בשנה (מתוך 365 ימים) עולה על 50%! בכיתה של <strong>36 תלמידים</strong>, הסיכוי מגיע לכמעט <strong>80%</strong>!
            </p>

            <div class="bg-white p-6 md:p-8 rounded-2xl border border-amber-200 shadow-sm space-y-4">
                <h4 class="font-bold text-amber-900 text-lg border-b border-amber-100 pb-2 flex items-center gap-2">
                    <span>📐</span>
                    <span>ההוכחה ההסתברותית המלאה (חישוב עבור 36 תלמידים מתוך מדריך הלמידה):</span>
                </h4>
                <p class="text-sm text-slate-700 leading-relaxed">
                    נחשב את המאורע המשלים: מה ההסתברות ש<strong>אף זוג תלמידים</strong> אינו חולק יום הולדת?
                </p>
                <div class="space-y-2 text-xs md:text-sm text-slate-700 font-mono bg-amber-50/60 p-4 rounded-xl border border-amber-200">
                    <div>• תלמיד 1 נכנס לכיתה: ההסתברות שאין התנגשות היא $1$ (או $\frac{365}{365}$).</div>
                    <div>• תלמיד 2 נכנס: כדי שלא יחלק יום הולדת עם הראשון, יש לו 364 ימים פנויים $\implies \frac{364}{365}$.</div>
                    <div>• תלמיד 3 נכנס: יש לו 363 ימים פנויים $\implies \frac{363}{365}$.</div>
                    <div>• תלמיד 36 נכנס: יש לו 330 ימים פנויים $\implies \frac{330}{365}$.</div>
                </div>
                <div class="p-4 bg-white rounded-xl border-2 border-amber-300 text-center font-mono text-sm md:text-base text-amber-950 font-bold" dir="ltr">
                    P(אין אף התנגשות) = 1 × (364/365) × (363/365) × ... × (330/365) ≈ 0.198 (כ-20%)
                </div>
                <div class="p-3 bg-emerald-100 text-emerald-950 rounded-xl text-center font-bold text-sm">
                    ✓ לכן ההסתברות שלפחות שני תלמידים נולדו באותו יום: $1 - 0.20 = 80\%$!
                </div>
            </div>

            <!-- CRYPTOGRAPHIC IMPLICATION: 2^(N/2) -->
            <div class="p-6 bg-amber-900 text-white rounded-2xl space-y-3">
                <h4 class="font-black text-amber-300 text-lg flex items-center gap-2">
                    <span>⚡</span>
                    <span>מדוע פרדוקס ימי ההולדת "חותך את רמת הביטחון בחצי"?</span>
                </h4>
                <p class="text-xs md:text-sm text-amber-100 leading-relaxed">
                    כשמחפשים התנגשות כלשהי (Collision), איננו מחפשים התאמה למסמך ספציפי מראש, אלא <strong>התאמה בין כל זוג אפשרי</strong> מבין הקלטים שנבדקו. מספר הזוגות בכמות של $k$ בדיקות הוא $\approx \frac{k^2}{2}$.
                    הנוסחה המקורבת קובעת כי להשגת הסתברות של 50% להתנגשות במרחב של $N$ ערכים, נדרשים בסך הכל:
                </p>
                <div class="p-3 bg-amber-950 rounded-lg text-center font-mono text-base font-bold text-amber-300" dir="ltr">
                    k ≈ 1.2 × √N = 1.2 × √(2ⁿ) = 1.2 × 2ⁿᐟ²
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
                    <div class="p-3 bg-amber-800/80 rounded-lg">
                        <strong class="block text-white mb-1">פלט של 64 סיביות:</strong>
                        התנגשות מושגת ב-$\sqrt{2^{64}} = 2^{32}$ ניסיונות בלבד (כ-4 מיליארד בדיקות – נפרץ בשניות במחשב אישי!).
                    </div>
                    <div class="p-3 bg-amber-800/80 rounded-lg">
                        <strong class="block text-white mb-1">MD5 (128 סיביות):</strong>
                        התנגשות מושגת ב-$2^{64}$ פעולות בלבד. נפרץ מעשית לחלוטין ואסור לשימוש!
                    </div>
                    <div class="p-3 bg-emerald-800/90 rounded-lg border border-emerald-400">
                        <strong class="block text-white mb-1">SHA-256 (256 סיביות):</strong>
                        התנגשות דורשת $2^{128}$ פעולות – מרחב עצום המספק ביטחון מלא כנגד מחשבי-על.
                    </div>
                </div>
            </div>
        </div>

        <!-- 6. SECTION 5: HMAC & AUTHENTICATED ENCRYPTION (AE) -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">4</span>
                <span>אימות מבוסס גיבוב (HMAC) והצפנה מאומתת (AE)</span>
            </h3>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- HMAC -->
                <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div class="flex items-center gap-2 text-indigo-900 font-bold text-lg">
                        <span>🔑</span>
                        <h4>HMAC (Hash-based Message Authentication Code)</h4>
                    </div>
                    <p class="text-xs text-slate-700 leading-relaxed">
                        הצפנה סימטרית כבדה (כמו CBC-MAC) דורשת זמן מעבד יקר. כדי לייצר קוד אימות מהיר ויעיל, חוקרים פיתחו את תקן <strong>HMAC</strong>: שילוב של פונקציית גיבוב מהירה יחד עם <strong>מפתח סודי משותף $K$</strong>.
                    </p>
                    <div class="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2">
                        <div class="font-bold text-slate-900">כיצד זה פועל?</div>
                        <p>השולח מערבב את המפתח הסודי $K$ עם ההודעה ומפעיל את הגיבוב. התוצאה נשלחת לצד ההודעה כקוד אימות.</p>
                        <p>המקבל מחשב בעצמו את הגיבוב עם המפתח הסודי $K$ ובודק התאמה. תוקף שאינו יודע את $K$ אינו יכול לייצר תג תקף!</p>
                    </div>
                    <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                        <strong>מגבלה מהותית:</strong> HMAC מבטיח שלמות ואימות סימטריים, אך אינו מספק <em>אי-התכחשות (Non-Repudiation)</em>, כיוון ששני הצדדים מחזיקים באותו מפתח $K$ וכל אחד מהם יכול היה לייצר את התג.
                    </div>
                </div>

                <!-- AUTHENTICATED ENCRYPTION (AE / OCB / GCM) -->
                <div class="p-6 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-4">
                    <div class="flex items-center gap-2 text-teal-950 font-bold text-lg">
                        <span>⚡</span>
                        <h4>הצפנה מאומתת (Authenticated Encryption - AE)</h4>
                    </div>
                    <p class="text-xs text-slate-700 leading-relaxed">
                        באופן מסורתי, מערכות ביצעו הצפנה בנפרד (סודיות) ואימות בנפרד (שלמות). מודלי <strong>AE</strong> פותחו כדי להשיג את שתי המטרות בפעולה קריפטוגרפית אחת וחסכונית.
                    </p>
                    <div class="space-y-3 text-xs text-slate-700">
                        <div class="p-3 bg-white rounded-xl border border-teal-200">
                            <strong class="text-teal-900 block mb-1">OCB (Offset Codebook Mode):</strong>
                            מוד הפעלה מתקדם המחשב תוך כדי הצפנת הבלוקים גם תג אימות (Single-Pass), הוכח כבטוח ביותר ויעיל להפליא, אך שימושו המסחרי הוגבל בעבר בשל פטנטים.
                        </div>
                        <div class="p-3 bg-white rounded-xl border border-teal-200">
                            <strong class="text-teal-900 block mb-1">GCM (Galois/Counter Mode):</strong>
                            המוד הנפוץ והפופולרי ביותר כיום ברשת (משולב ב-HTTPS/TLS ו-AES-GCM). משלב הצפנת מונה (CTR) יחד עם אימות שלמות מהיר ומקבילי.
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 7. SECTION 6: DIGITAL SIGNATURES & DUAL FLOWCHART (RESTORED VISUALS 7 & 8) -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">5</span>
                <span>האנטומיה של חתימה דיגיטלית (Digital Signature) ואי-התכחשות</span>
            </h3>

            <p class="text-slate-700 leading-relaxed text-base">
                חתימה דיגיטלית מחברת בין שני עולמות: <strong>פונקציית גיבוב מהירה</strong> יחד עם <strong>הצפנה א-סימטרית</strong>. על פי ארגון NIST, חתימה דיגיטלית מספקת שלושה הישגים במכה אחת:
            </p>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                    <strong class="text-emerald-950 block mb-1">1. אימות מקור (Authentication)</strong>
                    <span class="text-xs text-emerald-800">הוכחה חד-משמעית שההודעה נשלחה על ידי בעל המפתח הפרטי.</span>
                </div>
                <div class="p-4 bg-teal-50 rounded-2xl border border-teal-200">
                    <strong class="text-teal-950 block mb-1">2. שלמות הנתונים (Integrity)</strong>
                    <span class="text-xs text-teal-800">הבטחה שההודעה לא שונתה אפילו בביט בודד בדרך.</span>
                </div>
                <div class="p-4 bg-purple-50 rounded-2xl border border-purple-200">
                    <strong class="text-purple-950 block mb-1">3. אי-התכחשות (Non-Repudiation)</strong>
                    <span class="text-xs text-purple-800">השולח אינו יכול לטעון בבית משפט "זה לא אני", שכן איש מלבד השולח אינו מחזיק במפתח הפרטי!</span>
                </div>
            </div>

            <!-- VISUAL SIGNING & VERIFICATION FLOWCHART -->
            <div class="bg-slate-900 rounded-3xl p-6 md:p-8 text-white border-2 border-indigo-500/40 shadow-xl space-y-6">
                <div class="border-b border-slate-700 pb-3">
                    <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider">תרשים זרימה אינטראקטיבי 2.6.2</span>
                    <h4 class="text-xl font-bold text-white">כיצד יוצרים ובודקים חתימה דיגיטלית? (פרדיגמת Hash-and-Sign)</h4>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <!-- SENDER SIDE: SIGNING -->
                    <div class="bg-slate-800/90 rounded-2xl p-5 border border-indigo-500/30 flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
                                <span class="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded text-xs font-bold">צד השולח: יצירת החתימה</span>
                                <span class="text-lg">✍️</span>
                            </div>
                            <ol class="space-y-3 text-xs text-slate-300 list-decimal list-inside">
                                <li>
                                    <strong>חישוב טביעת אצבע:</strong> השולח מזין את ההודעה $M$ ל-Hash ומקבל תקציר: <span class="font-mono text-teal-300">h = H(M)</span>.
                                </li>
                                <li>
                                    <strong>הצפנת התקציר:</strong> השולח מצפין את $h$ עם <strong>המפתח הפרטי שלו</strong> ($PR_A$):
                                    <div class="mt-1 p-2 bg-slate-950 rounded text-center font-mono text-indigo-300 border border-slate-700">
                                        S = Sign(PR_A, h) = hᵈ mod n
                                    </div>
                                </li>
                                <li>
                                    <strong>שידור הזוג:</strong> השולח מעביר ברשת את ההודעה הגלויה לצד החתימה: <span class="font-mono text-emerald-300 bg-slate-900 px-2 py-0.5 rounded">(M, S)</span>.
                                </li>
                            </ol>
                        </div>
                        <div class="p-3 bg-indigo-950/70 rounded-xl border border-indigo-700/50 text-[11px] text-indigo-200">
                            💡 מדוע חותמים על ה-Hash ולא על כל ההודעה? בגלל מהירות (הצפנה א-סימטרית איטית) ומניעת חולשות כפליות ב-RSA.
                        </div>
                    </div>

                    <!-- RECEIVER SIDE: VERIFYING -->
                    <div class="bg-slate-800/90 rounded-2xl p-5 border border-teal-500/30 flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
                                <span class="px-2.5 py-1 bg-teal-500/20 text-teal-300 rounded text-xs font-bold">צד המקבל: אימות החתימה</span>
                                <span class="text-lg">🔍</span>
                            </div>
                            <ol class="space-y-3 text-xs text-slate-300 list-decimal list-inside">
                                <li>
                                    <strong>חישוב מקומי:</strong> המקבל מחשב בעצמו את ה-Hash של ההודעה שקיבל: <span class="font-mono text-teal-300">h' = H(M)</span>.
                                </li>
                                <li>
                                    <strong>פענוח החתימה:</strong> המקבל "מפענח" את $S$ עם <strong>המפתח הציבורי של השולח</strong> ($PU_A$):
                                    <div class="mt-1 p-2 bg-slate-950 rounded text-center font-mono text-teal-300 border border-slate-700">
                                        h = Verify(PU_A, S) = Sᵉ mod n
                                    </div>
                                </li>
                                <li>
                                    <strong>בדיקת שוויון:</strong> אם <span class="font-mono text-emerald-400">h' == h</span> &larr; החתימה מאומתת ותקפה בוודאות!
                                </li>
                            </ol>
                        </div>
                        <div class="p-3 bg-teal-950/70 rounded-xl border border-teal-700/50 text-[11px] text-teal-200">
                            🛡️ אם שונה אפילו ביט אחד בהודעה $M$ או בחתימה $S$ &larr; הבדיקה תיכשל מיידית!
                        </div>
                    </div>
                </div>

                <!-- CRITICAL WARNING -->
                <div class="bg-rose-950/80 border-r-4 border-rose-500 p-4 rounded-l-xl text-rose-200 text-xs leading-relaxed flex items-center gap-3">
                    <span class="text-2xl shrink-0">⚠️</span>
                    <div>
                        <strong class="text-white block mb-0.5">אזהרת מבחן קריטית: חתימה דיגיטלית אינה מספקת סודיות!</strong>
                        טעות נפוצה היא לחשוב שמסמך חתום דיגיטלית הוא מוצפן. <strong>זה לא נכון!</strong> ההודעה $M$ נשלחת ברשת כטקסט גלוי לחלוטין. אם רוצים גם סודיות, חובה להצפין את ההודעה בנפרד (למשל במעטפה דיגיטלית).
                    </div>
                </div>
            </div>
        </div>

        <!-- 8. SECTION 7: X.509 CERTIFICATES, PKI & CRL (RESTORED VISUAL 11) -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <div class="flex items-center justify-between flex-wrap gap-4">
                <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                    <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">6</span>
                    <span>תעודות דיגיטליות (Certificates), תקן X.509 ושלילת תעודות (CRL)</span>
                </h3>
                <button onclick="openSingleSim('sim-wrapper-pki', '📜 הדמיית תעודות דיגיטליות ותשתית PKI')" class="w-8 h-8 rounded-full bg-teal-100 hover:bg-teal-200 text-teal-800 flex items-center justify-center font-bold text-sm transition-transform hover:scale-110 shadow-xs cursor-pointer" title="פתח הדמיית PKI">
                    🕹️
                </button>
            </div>

            <p class="text-slate-700 leading-relaxed text-base">
                ראינו שבהצפנה א-סימטרית ובחתימות דיגיטליות נדרש המפתח הציבורי של הנמען. אך איך אנו יודעים שהמפתח הציבורי שייך באמת למי שהוא טוען שהוא, ולא לתוקף שמתחזה לו (בעיית הפצת המפתחות המזויפים ומתקפת אדם-באמצע)?
            </p>

            <!-- RESTORED VISUAL 11: 3-STAGE X.509 LIFECYCLE FLOWCHART -->
            <div class="p-6 md:p-8 bg-slate-900 rounded-3xl border-2 border-emerald-500/40 shadow-2xl text-white space-y-6">
                <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                    <div>
                        <div class="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">תרשים זרימה אינטראקטיבי 2.6.3</div>
                        <h4 class="text-2xl font-black text-white">מחזור החיים של תעודת X.509: הנפקה ב-CA, שידור ואימות בדפדפן</h4>
                    </div>
                    <span class="bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1.5 rounded-full border border-emerald-500/40 font-semibold">
                        PKI Architecture
                    </span>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- STAGE 1 -->
                    <div class="bg-slate-800/90 border border-blue-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between mb-3 border-b border-slate-700 pb-2">
                                <span class="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-xs font-bold rounded">שלב 1: הנפקה ב-CA</span>
                                <span class="text-xl">📝</span>
                            </div>
                            <h5 class="font-bold text-blue-200 text-base mb-2">בוב פונה לרשות האישורים</h5>
                            <div class="space-y-2 text-xs text-slate-300">
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    1. בוב מייצר מקומית זוג מפתחות: פרטי ($PR_b$) וציבורי ($PU_b$).
                                </div>
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    2. בוב שולח בקשת אישור (CSR) ל-CA הכוללת את $PU_b$ ופרטי הזיהוי שלו.
                                </div>
                                <div class="p-2 bg-blue-950/80 rounded border border-blue-700 text-blue-200">
                                    3. ה-CA מאמת את זהותו של בוב, מייצר תעודת X.509, וחותם עליה במפתח הפרטי שלו: <span class="font-mono text-emerald-400 font-bold">Sign(PR_ca, Hash(Cert))</span>.
                                </div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-700 text-[11px] text-blue-400 font-semibold">
                            התוצאה: לבוב יש תעודה רשמית חתומה!
                        </div>
                    </div>

                    <!-- STAGE 2 -->
                    <div class="bg-slate-800/90 border border-amber-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between mb-3 border-b border-slate-700 pb-2">
                                <span class="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-xs font-bold rounded">שלב 2: שידור ברשת</span>
                                <span class="text-xl">🌐</span>
                            </div>
                            <h5 class="font-bold text-amber-200 text-base mb-2">הצגת התעודה לגולשים</h5>
                            <div class="space-y-2 text-xs text-slate-300">
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    1. אליס (הדפדפן) גולשת לאתר של בוב ומבקשת חיבור מאובטח.
                                </div>
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    2. בוב משיב במשלוח תעודת ה-X.509 המלאה שלו, כולל המפתח הציבורי שלו וחתימת ה-CA.
                                </div>
                                <div class="p-2 bg-amber-950/80 rounded border border-amber-700 text-amber-200">
                                    3. תוקף שמאזין לקו אינו יכול לשנות את המפתח הציבורי של בוב בתעודה, כי אז חתימת ה-CA תיהרס!
                                </div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-700 text-[11px] text-amber-400 font-semibold">
                            התעודה מועברת בביטחון מלא ברשת
                        </div>
                    </div>

                    <!-- STAGE 3 -->
                    <div class="bg-slate-800/90 border border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between mb-3 border-b border-slate-700 pb-2">
                                <span class="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded">שלב 3: אימות בדפדפן</span>
                                <span class="text-xl">🔒</span>
                            </div>
                            <h5 class="font-bold text-emerald-200 text-base mb-2">אימות עצמאי בדפדפן של אליס</h5>
                            <div class="space-y-2 text-xs text-slate-300">
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    1. הדפדפן מחלץ את חתימת ה-CA ומאמת אותה באמצעות המפתח הציבורי של ה-CA ($PU_{ca}$) המותקן מראש במחשב!
                                </div>
                                <div class="p-2 bg-slate-950 rounded border border-slate-700">
                                    2. הדפדפן מוודא שתאריך התוקף תקף וששם הדומיין תואם בדיוק.
                                </div>
                                <div class="p-2 bg-emerald-950/80 rounded border border-emerald-700 text-emerald-200">
                                    3. בדיקת שלילה (CRL): מוודא שהתעודה אינה מופיעה ברשימת התעודות שנשללו טרם זמנן.
                                </div>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-slate-700 text-[11px] text-emerald-400 font-semibold">
                            התוצאה: אליס בטוחה שהמפתח שייך לבוב!
                        </div>
                    </div>
                </div>
            </div>

            <!-- X.509 8 CORE FIELDS GRID -->
            <div class="space-y-3">
                <h4 class="font-bold text-slate-800 text-base flex items-center gap-2">
                    <span>📜</span>
                    <span>8 השדות המרכזיים בתעודת תקן X.509 (סילבוס חובה):</span>
                </h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">1. Version (גרסה)</strong>
                        <span>גרסת התקן (לרוב v3).</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">2. Serial Number</strong>
                        <span>מספר סידורי ייחודי של ה-CA.</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">3. Signature Algorithm</strong>
                        <span>האלגוריתם ששימש לחתימה (SHA256-RSA).</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">4. Issuer (מנפיק)</strong>
                        <span>שם ופרטי ה-CA שחתם.</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">5. Validity Period</strong>
                        <span>תאריכי התחלה ותפוגה.</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">6. Subject (נושא)</strong>
                        <span>זהות הבעלים (למשל google.com).</span>
                    </div>
                    <div class="p-3 bg-white rounded-xl border border-slate-200">
                        <strong class="text-teal-800 block mb-1">7. Subject Public Key</strong>
                        <span>המפתח הציבורי של הבעלים והאלגוריתם.</span>
                    </div>
                    <div class="p-3 bg-teal-50 rounded-xl border border-teal-200">
                        <strong class="text-teal-900 block mb-1">8. Issuer Signature</strong>
                        <span>חתימת ה-CA הדיגיטלית.</span>
                    </div>
                </div>
            </div>

            <!-- CRL: CERTIFICATE REVOCATION LIST -->
            <div class="p-5 bg-rose-50/70 rounded-2xl border border-rose-200 text-xs text-slate-700 space-y-2">
                <div class="font-bold text-rose-950 text-sm flex items-center gap-2">
                    <span>🚫</span>
                    <span>שלילת תעודות: רשימת ביטול תעודות (CRL - Certificate Revocation List)</span>
                </div>
                <p class="leading-relaxed">
                    מה קורה אם המפתח הפרטי של השרת נגנב אתמול בלילה, או שהעובד המורשה עזב את הארגון לפני תום תוקף התעודה?
                    כדי להתמודד עם מצב זה, רשות האישורים מפרסמת מעת לעת <strong>CRL ("רשימה שחורה")</strong> חתומה, המכילה את המספרים הסידוריים (Serial Numbers) של כל התעודות שנשללו טרם זמנן. הדפדפן בודק האם התעודה מופיעה ב-CRL לפני שהוא מאשר את החיבור המאובטח.
                </p>
            </div>
        </div>

        <!-- 9. SECTION 8: DIGITAL ENVELOPES (HYBRID ENCRYPTION) (RESTORED VISUAL 12) -->
        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
            <h3 class="text-2xl font-black text-slate-800 flex items-center gap-3">
                <span class="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-lg">7</span>
                <span>מעטפות דיגיטליות (Digital Envelopes) – הצפנה היברידית</span>
            </h3>

            <p class="text-slate-700 leading-relaxed text-base">
                דמיינו שאתם צריכים להעביר קובץ ענק של כמה גיגה-בייטים באופן מאובטח לאליס. כאן מתנגשות שתי המגבלות שלמדנו:
            </p>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-rose-50 p-5 rounded-2xl border-r-4 border-rose-400">
                    <h4 class="font-bold text-rose-800 mb-2 flex items-center gap-2">
                        <span>❌</span>
                        <span>הבעיה עם הצפנה א-סימטרית (RSA):</span>
                    </h4>
                    <p class="text-xs text-rose-700 leading-relaxed">
                        איטית להחריד! להצפין קובץ ענק עם RSA ייקח שעות במקרה הטוב, ודורש חלוקה לאלפי מקטעים.
                    </p>
                </div>
                <div class="bg-amber-50 p-5 rounded-2xl border-r-4 border-amber-400">
                    <h4 class="font-bold text-amber-800 mb-2 flex items-center gap-2">
                        <span>⚠️</span>
                        <span>הבעיה עם הצפנה סימטרית (AES):</span>
                    </h4>
                    <p class="text-xs text-amber-700 leading-relaxed">
                        מהירה פי אלפי מונים, אך כיצד נעביר לאליס את המפתח הסודי ($K_s$) מבלי שהאקר בדרך יגנוב אותו?
                    </p>
                </div>
            </div>

            <!-- DIGITAL ENVELOPE FLOWCHART -->
            <div class="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 md:p-8 rounded-3xl border-2 border-indigo-500/40 text-white space-y-6">
                <div class="text-center">
                    <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider">הפתרון: השילוב המושלם בין מהירות להפצת מפתחות</span>
                    <h4 class="text-xl md:text-2xl font-black text-white mt-1">כיצד עובדת מעטפה דיגיטלית?</h4>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-2">
                        <div class="text-xs font-bold text-teal-400">שלב 1: הצפנת הנתונים (AES)</div>
                        <p class="text-xs text-slate-300 leading-relaxed">
                            השולח מייצר מפתח סימטרי חד-פעמי רנדומלי ($K_s$), ומצפין את הקובץ הענק במהירות שיא:
                        </p>
                        <div class="p-2 bg-slate-950 rounded text-center font-mono text-xs text-teal-300">
                            C = AES_Encrypt(K_s, Data)
                        </div>
                    </div>

                    <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-2">
                        <div class="text-xs font-bold text-indigo-400">שלב 2: סגירת המעטפה (RSA)</div>
                        <p class="text-xs text-slate-300 leading-relaxed">
                            השולח מצפין אך ורק את המפתח הסימטרי הקטן ($K_s$) באמצעות המפתח הציבורי של הנמען ($PU_{Bob}$):
                        </p>
                        <div class="p-2 bg-slate-950 rounded text-center font-mono text-xs text-indigo-300">
                            E_K = RSA_Encrypt(PU_Bob, K_s)
                        </div>
                    </div>

                    <div class="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-2">
                        <div class="text-xs font-bold text-emerald-400">שלב 3: פתיחת המעטפה (בוב)</div>
                        <p class="text-xs text-slate-300 leading-relaxed">
                            בוב משתמש במפתח הפרטי שלו ($PR_{Bob}$) כדי לחלץ את $K_s$, ומיד מפענח את כל הקובץ עם $K_s$:
                        </p>
                        <div class="p-2 bg-slate-950 rounded text-center font-mono text-xs text-emerald-300">
                            Data = AES_Decrypt(K_s, C)
                        </div>
                    </div>
                </div>

                <div class="p-3 bg-indigo-900/60 rounded-xl border border-indigo-700 text-center text-xs text-indigo-200">
                    ✉️ <strong>התוצאה:</strong> קיבלנו את המהירות של AES יחד עם הנוחות וחלוקת המפתחות של RSA!
                </div>
            </div>
        </div>

        <!-- 10. SECTION 9: INTEGRATIVE CAPSTONE: SSL/TLS HANDSHAKE -->
        <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-10 rounded-3xl border-2 border-teal-400/50 shadow-2xl text-white space-y-6">
            <div class="flex items-center gap-3 border-b border-indigo-800/60 pb-4">
                <span class="text-3xl">🚀</span>
                <div>
                    <div class="text-xs font-bold text-teal-400 uppercase tracking-wider mb-1">סינתזת השיא של פרק 2</div>
                    <h3 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-white">
                        אינטגרציה הלכה למעשה: פרוטוקול SSL/TLS (איך הכל מתחבר יחד?)
                    </h3>
                </div>
            </div>

            <p class="text-slate-300 text-sm md:text-base leading-relaxed">
                במהלך הפרק הכרנו מגוון פרימיטיבים: הצפנה סימטרית מהירה (AES), הצפנה א-סימטרית נוחה לניהול מפתחות (RSA), פונקציות גיבוב (SHA), חתימות דיגיטליות ותעודות X.509. <strong>פרוטוקול SSL/TLS</strong> (המנעול הירוק בדפדפן - HTTPS) ממזג את כל אבני הבניין הללו לכדי סימפוניה מושלמת:
            </p>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div class="p-4 bg-slate-800/90 rounded-2xl border border-teal-500/30 flex flex-col justify-between">
                    <div>
                        <div class="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold mb-2">1</div>
                        <h4 class="font-bold text-teal-200 text-sm mb-1.5">אימות זהות השרת</h4>
                        <p class="text-slate-400 leading-relaxed">
                            השרת שולח לדפדפן תעודת X.509. הדפדפן מאמת את חתימת ה-CA בעזרת המפתח הציבורי של ה-CA ($K_{\text{pub}}^{\text{CA}}$).
                        </p>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700 text-teal-400 font-mono text-[10px]">
                        כלי: תעודת X.509 + CA
                    </div>
                </div>

                <div class="p-4 bg-slate-800/90 rounded-2xl border border-indigo-500/30 flex flex-col justify-between">
                    <div>
                        <div class="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold mb-2">2</div>
                        <h4 class="font-bold text-indigo-200 text-sm mb-1.5">החלפת מפתח סודי זמני</h4>
                        <p class="text-slate-400 leading-relaxed">
                            הצדדים משתמשים בהצפנה א-סימטרית כדי להחליף מפתח סודי חד-פעמי (Session Key) באופן מוגן לחלוטין.
                        </p>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700 text-indigo-400 font-mono text-[10px]">
                        כלי: הצפנה א-סימטרית (RSA)
                    </div>
                </div>

                <div class="p-4 bg-slate-800/90 rounded-2xl border border-emerald-500/30 flex flex-col justify-between">
                    <div>
                        <div class="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold mb-2">3</div>
                        <h4 class="font-bold text-emerald-200 text-sm mb-1.5">הצפנת נתונים מהירה</h4>
                        <p class="text-slate-400 leading-relaxed">
                            מרגע זה, כל גלישת האינטרנט, הסרטונים והטפסים מוצפנים בצופן סימטרי מהיר פי אלפי מונים בעזרת ה-Session Key.
                        </p>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700 text-emerald-400 font-mono text-[10px]">
                        כלי: הצפנה סימטרית (AES)
                    </div>
                </div>

                <div class="p-4 bg-slate-800/90 rounded-2xl border border-amber-500/30 flex flex-col justify-between">
                    <div>
                        <div class="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold mb-2">4</div>
                        <h4 class="font-bold text-amber-200 text-sm mb-1.5">הבטחת שלמות ואימות</h4>
                        <p class="text-slate-400 leading-relaxed">
                            כל חבילת מידע כוללת תג אימות (HMAC או מוד GCM) המוודא שאף נתב או תוקף לא שיבש ביט בודד בדרך.
                        </p>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700 text-amber-400 font-mono text-[10px]">
                        כלי: HMAC / AES-GCM
                    </div>
                </div>
            </div>
        </div>

        <!-- 11. SECTION 10: THE GRAND BRIDGE TO CHAPTER 3 (RESTORED VISUAL 13) -->
        <div class="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-xl border border-teal-500/30 space-y-4">
            <div class="flex items-center gap-3 mb-2">
                <span class="text-3xl">🚀</span>
                <h3 class="text-2xl font-black text-emerald-300">הגשר לפרק הבא: המפתח בידינו – אבל מי האדם שמחזיק בו?</h3>
            </div>
            <p class="text-slate-300 text-base leading-relaxed">
                בפרק 2 ציידנו את עצמנו בארסנל המתמטי השלם: למדנו להצפין במהירות עם AES, לפזר בלבול ופיזור, לשרשר בלוקים ב-CBC ו-CTR, לחשב טביעות אצבע שלמות ב-SHA, וליצור חתימות ותעודות דיגיטליות ב-RSA ו-PKI.
            </p>
            <div class="p-4 bg-emerald-500/10 border-r-4 border-emerald-400 rounded-l-xl text-emerald-200 text-base font-semibold">
                "אבל תחשבו על הבעיה הבאה: מפתח הצפנה או תעודה דיגיטלית הם בסך הכל רצף של ביטים שנשמרים על גבי דיסק או מועברים בכבל. אם שרת מקבל בקשת משיכת כספים חתומה במפתח של הלקוח – איך השרת יודע שמי שיושב עכשיו מול המחשב הוא באמת הלקוח, ולא תוקף שגנב את הלפטופ שלו כשהוא שכח אותו בבית קפה?"
            </div>
            <p class="text-slate-300 text-sm leading-relaxed">
                הקריפטוגרפיה היא כלי הגנה אדיר, אך היא עיוורת לגבי <strong>הזהות האנושית</strong>. כדי לפתוח את השער, אנחנו חייבים להוכיח מעל לכל ספק מי אתה! זהו עולם ה-<strong>אימות (Authentication)</strong>.
                בפרק 3 נגלה את שלושת גורמי האימות (מה שאתה יודע, מה שיש לך, ומה שאתה), נחקור מתקפות סיסמאות וטבלאות קשת, ונלמד כיצד פרוטוקולי אימות הדדי כמו Kerberos ונידהאם-שרודר מנהלים את הכניסה בעולם מבוזר!
            </p>
        </div>

        <!-- 12. FOOTER NAVIGATION -->
        <div class="flex justify-between items-center pt-4">
            <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2 cursor-pointer" onclick="showTab('tab-asymmetric')">
                <span class="rotate-180 inline-block font-mono">➜</span>
                <span>חזרה ל-2.5 הצפנה א-סימטרית</span>
            </button>
            <button class="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700 transition-all shadow-md shadow-teal-600/20 flex items-center gap-2 cursor-pointer" onclick="showTab('tab-exercises')">
                <span>מעבר ל-2.7 תרגילי חזרה ובחינה עצמית</span>
                <span class="inline-block font-mono">➜</span>
            </button>
        </div>

    </div>
</section>
"""

with open("scratch/ch2/tab6_auth.html", "w", encoding="utf-8") as f:
    f.write(content.strip())
print("Saved tab6_auth.html successfully! Length:", len(content))
