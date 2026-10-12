# -*- coding: utf-8 -*-
"""
Generates scratch/ch3/modal_and_sims.html with 100% course syllabus alignment,
5 interactive deep simulators, questions modal, and master interactive scripts.
"""

import sys

content = """    <!-- ========================================================================= -->
    <!-- SIMULATIONS STORE (Hidden containers moved into single-sim-modal on demand) -->
    <!-- ========================================================================= -->
    <div id="simulations-store" class="hidden" style="display: none;">

        <!-- --------------------------------------------------------------------- -->
        <!-- SIMULATOR 1: Unix DES, Salt and Computational Slowdown                -->
        <!-- --------------------------------------------------------------------- -->
        <div id="sim-unix-des" class="space-y-6">
            <div class="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 rounded-2xl shadow-md border border-emerald-700/40">
                <div class="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <span class="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-xs border border-emerald-500/30">Lab 3.1 &bull; Core Syllabus</span>
                        <h4 class="text-lg md:text-xl font-black mt-1">מעבדת חקר: מנגנון Unix DES, תוחלת פריצה, האטה חישובית ו-Salt</h4>
                    </div>
                    <div class="text-xs bg-emerald-800/60 px-3 py-1.5 rounded-xl border border-emerald-600/40 text-emerald-200">
                        שחזור היסטורי של מערכת הסיסמאות ב-Unix (1975)
                    </div>
                </div>
                <p class="text-xs md:text-sm text-emerald-100/90 mt-2 leading-relaxed">
                    בחנו כיצד הפיכת 8 תווי סיסמה למפתח בן 56 ביט והרצת 25 איטרציות של 'DES על הקבוע 0 האטה תוקפים מקומיים, וכיצד תוספת Salt בן 12 ביט ביטלה לחלוטין את קיצור הדרך של בדיקת כלל החשבונות ב-N/(n+1) צעדים.
                </p>
            </div>

            <!-- Interactive Workspace Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <!-- Left: Interactive Controls -->
                <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span>⚙️</span> פרמטרי קלט למערכת Unix DES
                    </h5>

                    <!-- Password Input -->
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">סיסמת משתמש (עד 8 תווים ראשונים):</label>
                        <div class="flex items-center gap-2">
                            <input type="text" id="des-input-pass" maxlength="8" value="pass1234"
                                class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-slate-900"
                                oninput="updateDesKeyVisual()">
                            <button onclick="setDesPreset('pass1234')" class="px-2.5 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition">דוגמה</button>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">מ-8 התווים נגזרים 7 ביטים ראשונים לכל תו לקבלת מפתח 56-ביט (Pass Key).</p>
                    </div>

                    <!-- Salt Input & Generator -->
                    <div>
                        <div class="flex items-center justify-between mb-1">
                            <label class="text-xs font-semibold text-slate-700">ערך Salt (12 ביטים אקראיים &bull; 4,096 אפשרויות):</label>
                            <button onclick="randomizeSalt()" class="text-[11px] text-emerald-600 hover:text-emerald-800 font-bold">🎲 הגרל Salt</button>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <input type="text" id="des-input-salt-str" maxlength="2" value="aZ"
                                class="px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                oninput="updateSaltFromStr()">
                            <div id="des-salt-bits" class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-600 flex items-center justify-center">
                                010110 110001
                            </div>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">ה-Salt משנה את טבלת ההתפשטות של ה-DES ל-'DES כדי למנוע שימוש בחומרה ייעודית.</p>
                    </div>

                    <!-- Iterations Mode -->
                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                        <label class="block text-xs font-semibold text-slate-800">מספר איטרציות של 'DES על הקבוע 0:</label>
                        <div class="flex items-center gap-3">
                            <label class="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                                <input type="radio" name="des-iter" value="1" onchange="runDesSimulation()">
                                <span>1 (ללא האטה)</span>
                            </label>
                            <label class="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer font-bold text-emerald-700">
                                <input type="radio" name="des-iter" value="25" checked onchange="runDesSimulation()">
                                <span>25 (תקן Unix מקורי)</span>
                            </label>
                        </div>
                        <p class="text-[11px] text-slate-500">25 איטרציות מעלות את עלות הפריצה המקומית פי 25 מבלי לפגוע בחוויית משתמש בודד.</p>
                    </div>

                    <!-- Run Button -->
                    <button onclick="runDesSimulation()" class="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow transition flex items-center justify-center gap-2 text-sm">
                        <span>⚡</span> חשב גיבוב Unix DES
                    </button>
                </div>

                <!-- Right: Cryptographic Execution Trace -->
                <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
                        <span class="flex items-center gap-2"><span>🔬</span> מעקב חישוב ושלבי ביצוע</span>
                        <span id="des-calc-status" class="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">מוכן לחישוב</span>
                    </h5>

                    <!-- Key & Constant Visualization -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                            <span class="text-[11px] text-slate-500 block font-semibold">מפתח נגזר (56-Bit Pass Key):</span>
                            <span id="des-key-hex" class="font-mono text-xs text-slate-900 break-all font-bold">70 61 73 73 31 32 33 00</span>
                        </div>
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                            <span class="text-[11px] text-slate-500 block font-semibold">קלט קבוע התחלתי (Constant 0):</span>
                            <span class="font-mono text-xs text-slate-900 font-bold">0x0000000000000000 (64-Bit Zero)</span>
                        </div>
                    </div>

                    <!-- Iteration Step Tracker -->
                    <div class="space-y-2">
                        <div class="flex items-center justify-between text-xs font-semibold text-slate-700">
                            <span>שרשרת 25 האיטרציות של 'DES:</span>
                            <span id="des-iter-progress-text" class="text-emerald-600 font-mono">איטרציה 25/25</span>
                        </div>
                        <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                            <div id="des-progress-bar" class="bg-emerald-600 h-2.5 rounded-full transition-all duration-300" style="width: 100%;"></div>
                        </div>
                        <div id="des-step-log" class="h-28 overflow-y-auto dark-scroll bg-slate-900 text-emerald-400 p-2.5 rounded-xl font-mono text-[11px] space-y-1">
                            <div>[Init] מפתח: 56 ביט נגזרו מהסיסמה</div>
                            <div>[Salt] 12 ביט מוזרקים לטבלת E -> נוצר צופן 'DES</div>
                            <div>[Round 01] DES'(0, K) = 0x4a8f12c9b7e30d11</div>
                            <div>...</div>
                            <div>[Round 25] DES'(C_24, K) = 0x9e12bf48ac01f93d</div>
                        </div>
                    </div>

                    <!-- Final /etc/passwd Output -->
                    <div class="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5">
                        <span class="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                            <span>📄</span> הרשומה הנשמרת בקובץ /etc/passwd:
                        </span>
                        <div class="p-2 bg-white rounded-lg border border-emerald-200 font-mono text-xs text-slate-900 flex items-center justify-between flex-wrap gap-2">
                            <span>root:<span id="des-passwd-hash" class="font-bold text-emerald-700">aZ9e12bf48ac01</span>:0:0:root:/root:/bin/bash</span>
                            <span class="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">13 תווים (2 Salt + 11 גיבוב)</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Mathematical Model & Brute Force Simulation Panel -->
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                <div class="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
                    <h5 class="font-black text-sm text-slate-900 flex items-center gap-2">
                        <span>📊</span> מודל תוחלת הפריצה: N בדיקות מול N/(n+1) צעדים
                    </h5>
                    <span class="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg font-medium">
                        הוכחה מתמטית לתפקיד ה-Salt
                    </span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <!-- Slider 1: Dictionary size N -->
                    <div class="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div class="flex justify-between text-xs font-semibold">
                            <span class="text-slate-700">גודל המילון (N):</span>
                            <span id="bf-val-N" class="font-mono text-emerald-700 font-bold">10,000</span>
                        </div>
                        <input type="range" id="bf-range-N" min="1000" max="100000" step="1000" value="10000"
                            class="w-full accent-emerald-600 cursor-pointer" oninput="updateBfMath()">
                        <span class="text-[10px] text-slate-500 block">מספר הסיסמאות המנוחשות במילון התוקף</span>
                    </div>

                    <!-- Slider 2: Number of Accounts n -->
                    <div class="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div class="flex justify-between text-xs font-semibold">
                            <span class="text-slate-700">מספר החשבונות במערכת (n):</span>
                            <span id="bf-val-n" class="font-mono text-emerald-700 font-bold">19</span>
                        </div>
                        <input type="range" id="bf-range-n" min="1" max="99" step="1" value="19"
                            class="w-full accent-emerald-600 cursor-pointer" oninput="updateBfMath()">
                        <span class="text-[10px] text-slate-500 block">כמות המשתמשים השמורים בקובץ הסיסמאות</span>
                    </div>

                    <!-- Summary Outcome -->
                    <div class="space-y-1 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col justify-center">
                        <span class="text-xs font-bold text-emerald-950">תוחלת בדיקות לפריצת חשבון כלשהו:</span>
                        <div class="flex items-baseline gap-2">
                            <span id="bf-result-shortcut" class="text-xl font-black text-emerald-700 font-mono">500</span>
                            <span class="text-xs text-slate-600">בדיקות (ללא Salt)</span>
                        </div>
                        <span class="text-[10px] text-slate-600">במקום <span id="bf-result-full" class="font-bold">10,000</span> בדיקות עבור חשבון ספציפי!</span>
                    </div>
                </div>

                <!-- Comparative Explanation Box -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs leading-relaxed">
                    <div class="p-3.5 rounded-xl border border-rose-200 bg-rose-50/50 space-y-1">
                        <strong class="text-rose-900 block font-bold">❌ ללא Salt (סכנת קיצור הדרך):</strong>
                        <p class="text-rose-800">
                            כאשר כל המשתמשים גובבו ללא Salt, התוקף בודק מילה אחת מהמילון ומשווה אותה מיד לכל $n$ החשבונות! לפיכך תוחלת מספר הבדיקות לפריצת <em>חשבון כלשהו</em> היא $\frac{N}{n+1}$. בדוגמה לעיל ($N=10,000, n=19$), התוקף פורץ חשבון ראשון בממוצע תוך <strong>500 בדיקות בלבד</strong>!
                        </p>
                    </div>
                    <div class="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1">
                        <strong class="text-emerald-950 block font-bold">✅ עם Salt של 12 ביט (סיכול מלא):</strong>
                        <p class="text-emerald-900">
                            ה-Salt מבטיח שכל חשבון מקבל ערך אקראי שונה מתוך 4,096 אפשרויות. התוקף אינו יכול להשוות חישוב בודד לכלל החשבונות, ונאלץ להריץ מילון נפרד עבור כל חשבון: $(n+1) \times \frac{N}{n+1} = N$. קיצור הדרך נמחק כליל! בנוסף, טבלאות מחושבות מראש (Rainbow Tables) הופכות לבלתי מעשיות כי יש לחשב 4,096 עותקים של המילון.
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <!-- --------------------------------------------------------------------- -->
        <!-- SIMULATOR 2: Bloom Filter (1970) for Password Validation              -->
        <!-- --------------------------------------------------------------------- -->
        <div id="sim-bloom-filter" class="space-y-6">
            <div class="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-md border border-blue-700/40">
                <div class="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <span class="px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 font-mono text-xs border border-blue-500/30">Lab 3.2 &bull; Core Syllabus</span>
                        <h4 class="text-lg md:text-xl font-black mt-1">מעבדת חקר: מסנן בלום (Bloom Filter 1970) לבדיקת סיסמאות חלשות</h4>
                    </div>
                    <div class="text-xs bg-blue-800/60 px-3 py-1.5 rounded-xl border border-blue-600/40 text-blue-200">
                        מבנה נתונים הסתברותי &bull; אפס שגיאות False Negative
                    </div>
                </div>
                <p class="text-xs md:text-sm text-blue-100/90 mt-2 leading-relaxed">
                    מסנן בלום משתמש במערך ביטים של m תאים ו-k פונקציות גיבוב. הוא מספק תשובה שלילית מוחלטת ("הסיסמה בוודאות לא במילון השחור") או חיובית בהסתברות גבוהה ("ייתכן שהסיסמה ברשימה"), תוך חיסכון קיצוני בזיכרון RAM.
                </p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <!-- Controls & Insertion -->
                <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span>🗄️</span> ניהול הרשימה השחורה (הכנסת סיסמאות)
                    </h5>

                    <!-- Insert Form -->
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">הכנס סיסמה אסורה למסנן:</label>
                        <div class="flex gap-2">
                            <input type="text" id="bloom-input-word" placeholder="למשל: admin123"
                                class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            <button onclick="insertBloomWord()" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition">
                                ➕ הוסף
                            </button>
                        </div>
                    </div>

                    <!-- Current Blacklist Items -->
                    <div>
                        <div class="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                            <span>סיסמאות שכבר במסנן (n = <span id="bloom-count-n">4</span>):</span>
                            <button onclick="resetBloomFilter()" class="text-[11px] text-rose-600 hover:text-rose-800 font-bold">אפס מסנן</button>
                        </div>
                        <div id="bloom-tags-list" class="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded-xl min-h-[50px]">
                            <!-- Tags injected here -->
                        </div>
                    </div>

                    <!-- Query Form -->
                    <div class="pt-3 border-t border-slate-100">
                        <label class="block text-xs font-semibold text-slate-700 mb-1">בדיקת סיסמה של משתמש חדש:</label>
                        <div class="flex gap-2">
                            <input type="text" id="bloom-check-word" placeholder="הקלד סיסמה לבדיקה..."
                                class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                onkeypress="if(event.key==='Enter') queryBloomWord()">
                            <button onclick="queryBloomWord()" class="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition">
                                🔍 בדוק
                            </button>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">המערכת תחשב 3 גיבובים ותבדוק אם כל 3 הביטים דלוקים.</p>
                    </div>

                    <!-- Mathematical Metrics -->
                    <div class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1.5 text-xs">
                        <span class="font-bold text-blue-950 block">מדדים תיאורטיים ($m=32, k=3$):</span>
                        <div class="flex justify-between text-slate-700">
                            <span>ביטים דלוקים כעת:</span>
                            <span id="bloom-bits-on-text" class="font-mono font-bold text-blue-700">0 / 32</span>
                        </div>
                        <div class="flex justify-between text-slate-700">
                            <span>הסתברות שגיאת שווא (False Positive):</span>
                            <span id="bloom-fp-rate" class="font-mono font-bold text-indigo-700">~0.0%</span>
                        </div>
                        <div class="flex justify-between text-slate-700">
                            <span>שגיאת False Negative:</span>
                            <span class="font-mono font-bold text-emerald-700">0.00% (בלתי אפשרי!)</span>
                        </div>
                    </div>
                </div>

                <!-- Right: Visual Bit Array & Query Trace -->
                <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
                        <span class="flex items-center gap-2"><span>💾</span> מערך הביטים של המסנן ($m=32$)</span>
                        <span class="text-xs text-slate-500 font-mono">k = 3 Hash Functions</span>
                    </h5>

                    <!-- Bit Array Display -->
                    <div id="bloom-bit-array" class="grid grid-cols-8 sm:grid-cols-16 gap-1.5 p-3 bg-slate-900 rounded-2xl shadow-inner text-center font-mono">
                        <!-- 32 bit cells generated dynamically -->
                    </div>

                    <!-- Hash Tracing Box -->
                    <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                        <span class="text-xs font-bold text-slate-800 block">תוצאות פונקציות הגיבוב עבור המילה הנבדקת:</span>
                        <div class="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                            <div class="p-2 rounded-xl bg-white border border-slate-200">
                                <span class="text-slate-400 block text-[10px]">h₁(word) mod 32</span>
                                <span id="bloom-h1-val" class="font-bold text-blue-700 text-sm">-</span>
                            </div>
                            <div class="p-2 rounded-xl bg-white border border-slate-200">
                                <span class="text-slate-400 block text-[10px]">h₂(word) mod 32</span>
                                <span id="bloom-h2-val" class="font-bold text-indigo-700 text-sm">-</span>
                            </div>
                            <div class="p-2 rounded-xl bg-white border border-slate-200">
                                <span class="text-slate-400 block text-[10px]">h₃(word) mod 32</span>
                                <span id="bloom-h3-val" class="font-bold text-purple-700 text-sm">-</span>
                            </div>
                        </div>
                    </div>

                    <!-- Query Result Banner -->
                    <div id="bloom-result-banner" class="p-4 rounded-2xl border text-xs font-medium space-y-1 transition-all bg-slate-50 border-slate-200 text-slate-600">
                        <strong class="text-sm block">💡 הכנס סיסמה לבדיקה לעיל</strong>
                        <p>המסנן יבדוק האם כל הביטים של שלושת הגיבובים שווים ל-1.</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- --------------------------------------------------------------------- -->
        <!-- SIMULATOR 3: Lamport One-Way Hash Chain (OTP)                         -->
        <!-- --------------------------------------------------------------------- -->
        <div id="sim-lamport-chain" class="space-y-6">
            <div class="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-5 rounded-2xl shadow-md border border-purple-700/40">
                <div class="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <span class="px-2.5 py-1 rounded-md bg-purple-500/20 text-purple-300 font-mono text-xs border border-purple-500/30">Lab 3.3 &bull; Core Syllabus</span>
                        <h4 class="text-lg md:text-xl font-black mt-1">מעבדת חקר: שרשרת הגיבוב החד-כיוונית של למפורט (Lamport OTP)</h4>
                    </div>
                    <div class="text-xs bg-purple-800/60 px-3 py-1.5 rounded-xl border border-purple-600/40 text-purple-200">
                        אימות אתגר-תגובה &bull; P₀ = fⁿ(p)
                    </div>
                </div>
                <p class="text-xs md:text-sm text-purple-100/90 mt-2 leading-relaxed">
                    השרשרת החד-כיוונית של למפורט מאפשרת אימות חד-פעמי ברשת עוינת ללא סיסמה קבועה. השרת שומר תמיד את הערך הקודם, והמשתמש שולח את האיבר הקודם בשרשרת: $P_k = f^{n-k}(p)$, כך שהשרת מוודא ש-$f(P_k) = P_{k-1}$.
                </p>
            </div>

            <!-- Main Workspace -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <!-- Left: Chain Config & Step Controller -->
                <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span>⛓️</span> הגדרת שרשרת הגיבוב
                    </h5>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">סיסמת סוד בסיסית ($p$):</label>
                        <div class="flex gap-2">
                            <input type="text" id="lamport-secret" value="secretKey99"
                                class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none">
                            <button onclick="initLamportChain()" class="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition">
                                🔄 בנה שרשרת ($n=5$)
                            </button>
                        </div>
                    </div>

                    <!-- Step-by-Step Login Controller -->
                    <div class="p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
                        <div class="flex items-center justify-between text-xs font-bold text-purple-950">
                            <span>התחברות נוכחית:</span>
                            <span id="lamport-login-count" class="font-mono text-purple-700">התחברות 1 מתוך 5</span>
                        </div>
                        <button onclick="executeLamportLogin()" id="lamport-login-btn"
                            class="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow transition text-xs flex items-center justify-center gap-2">
                            <span>🔑</span> בצע התחברות עם האיבר הבא בשרשרת
                        </button>
                        <button onclick="resetLamportSim()" class="w-full py-1.5 text-xs text-purple-700 hover:text-purple-900 font-bold transition">
                            איפוס שרשרת להתחלה
                        </button>
                    </div>

                    <!-- Eve / Eavesdropper Panel -->
                    <div class="p-3.5 bg-slate-900 text-white rounded-xl space-y-2 text-xs">
                        <div class="flex items-center justify-between">
                            <span class="font-bold text-rose-400 flex items-center gap-1"><span>🕵️</span> עמדת היירוט של חווה (Eve):</span>
                            <span class="text-[10px] text-slate-400">מאזינה לקו</span>
                        </div>
                        <div class="p-2 bg-slate-800 rounded-lg font-mono text-[11px] text-slate-300">
                            ערך שיורט בקו: <span id="eve-sniffed-val" class="text-amber-400 font-bold">טרם יורטה תעבורה</span>
                        </div>
                        <button onclick="testEveReplay()" class="w-full py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg transition text-[11px]">
                            ⚡ נסה מתקפת שידור חוזר (Replay Attack)
                        </button>
                        <div id="eve-attack-res" class="text-[11px] text-slate-400 italic"></div>
                    </div>
                </div>

                <!-- Right: Visual Hash Chain Progression -->
                <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
                        <span class="flex items-center gap-2"><span>🔄</span> מפת השרשרת: מצב לקוח מול מצב שרת</span>
                        <span class="text-xs text-purple-700 font-semibold" id="lamport-status-badge">שרשרת מוכנה</span>
                    </h5>

                    <!-- Graphical Chain Nodes -->
                    <div id="lamport-chain-nodes" class="space-y-2.5">
                        <!-- 6 Nodes P0..P5 dynamically injected here -->
                    </div>

                    <!-- Server Verification Box -->
                    <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                        <strong class="text-slate-800 block font-bold">אימות השרת בזמן אמת:</strong>
                        <div id="lamport-verify-box" class="font-mono text-slate-600 text-[11px] leading-relaxed">
                            השרת מאחסן כעת את P₀. בעת קבלת P₁, השרת יחשב f(P₁) וישווה ל-P₀.
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- --------------------------------------------------------------------- -->
        <!-- SIMULATOR 4: Biometrics - FAR vs FRR & Decision Threshold ROC         -->
        <!-- --------------------------------------------------------------------- -->
        <div id="sim-biometric-roc" class="space-y-6">
            <div class="bg-gradient-to-r from-amber-900 to-orange-900 text-white p-5 rounded-2xl shadow-md border border-amber-700/40">
                <div class="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <span class="px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 font-mono text-xs border border-amber-500/30">Lab 3.4 &bull; Core Syllabus</span>
                        <h4 class="text-lg md:text-xl font-black mt-1">מעבדת חקר: שגיאות זיהוי ביומטרי (FAR מול FRR וסף החלטה)</h4>
                    </div>
                    <div class="text-xs bg-amber-800/60 px-3 py-1.5 rounded-xl border border-amber-600/40 text-amber-200">
                        התפלגויות גאוסיאניות &bull; Crossover Error Rate (CER/EER)
                    </div>
                </div>
                <p class="text-xs md:text-sm text-amber-100/90 mt-2 leading-relaxed">
                    במערכות ביומטריות אין שוויון בינארי אלא ציון התאמה הסתברותי. שינוי סף ההחלטה (Threshold) קובע את הטרייד-אוף בין קבלת מתחזים בטעות (FAR - שגיאה מסוג II) לבין דחיית מורשים בטעות (FRR - שגיאה מסוג I).
                </p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <!-- Controls & Presets -->
                <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span>🎚️</span> כוונון סף ההחלטה (Decision Threshold)
                    </h5>

                    <!-- Slider -->
                    <div>
                        <div class="flex justify-between text-xs font-semibold mb-1">
                            <span class="text-slate-700">סף התאמה נדרש לאישור (T):</span>
                            <span id="roc-thresh-val" class="font-mono text-amber-700 font-bold text-sm">50%</span>
                        </div>
                        <input type="range" id="roc-thresh-slider" min="15" max="85" value="50"
                            class="w-full accent-amber-600 cursor-pointer" oninput="updateRocSim()">
                        <div class="flex justify-between text-[10px] text-slate-400 mt-0.5">
                            <span>0% (מתירני מאוד)</span>
                            <span>50% (מאוזן - CER)</span>
                            <span>100% (מחמיר מאוד)</span>
                        </div>
                    </div>

                    <!-- Operational Scenarios -->
                    <div class="space-y-2">
                        <label class="block text-xs font-semibold text-slate-800">תרחישי הפעלה מהירים:</label>
                        <div class="grid grid-cols-3 gap-2">
                            <button onclick="setRocPreset(75)" class="p-2 text-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs transition">
                                <span class="block font-bold text-slate-800">🏛️ צבאי/בנק</span>
                                <span class="text-[10px] text-slate-500">FAR אפסי</span>
                            </button>
                            <button onclick="setRocPreset(50)" class="p-2 text-center rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs transition">
                                <span class="block font-bold text-amber-900">⚖️ נקודת EER</span>
                                <span class="text-[10px] text-amber-700">FAR = FRR</span>
                            </button>
                            <button onclick="setRocPreset(30)" class="p-2 text-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs transition">
                                <span class="block font-bold text-slate-800">📱 סמארטפון</span>
                                <span class="text-[10px] text-slate-500">FRR אפסי</span>
                            </button>
                        </div>
                    </div>

                    <!-- Realtime Rates Output -->
                    <div class="space-y-2.5 pt-2 border-t border-slate-100">
                        <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-rose-900 block">FAR (False Acceptance Rate)</span>
                                <span class="text-[10px] text-rose-700">אישור מתחזה (שגיאה סוג II)</span>
                            </div>
                            <span id="roc-far-val" class="font-mono text-base font-black text-rose-700">2.28%</span>
                        </div>

                        <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-blue-900 block">FRR (False Rejection Rate)</span>
                                <span class="text-[10px] text-blue-700">דחיית מורשה (שגיאה סוג I)</span>
                            </div>
                            <span id="roc-frr-val" class="font-mono text-base font-black text-blue-700">2.28%</span>
                        </div>

                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-slate-800 block">CER / EER בנקודת המפגש:</span>
                                <span class="text-[10px] text-slate-500">מדד איכות הסורק הביומטרי</span>
                            </div>
                            <span class="font-mono text-sm font-bold text-amber-700">2.28%</span>
                        </div>
                    </div>
                </div>

                <!-- Right: Canvas Visualizer of Bell Curves -->
                <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
                        <span class="flex items-center gap-2"><span>📈</span> עקומות התפלגות: מתחזים (אדום) מול מורשים (ירוק)</span>
                        <span class="text-xs text-slate-500 font-mono">X-Axis: ציון התאמה</span>
                    </h5>

                    <!-- SVG Curves Visualization -->
                    <div class="relative w-full h-56 bg-slate-900 rounded-2xl overflow-hidden p-2 flex items-center justify-center">
                        <svg id="roc-svg-canvas" viewBox="0 0 500 200" class="w-full h-full">
                            <!-- Background Grid -->
                            <line x1="50" y1="170" x2="470" y2="170" stroke="#334155" stroke-width="1.5" />
                            <line x1="50" y1="30" x2="50" y2="170" stroke="#334155" stroke-width="1.5" />
                            
                            <!-- Imposter Curve (Red, centered at 35) -->
                            <path id="roc-curve-imposter" d="M 50 170 Q 150 170 170 40 T 290 170" fill="rgba(244, 63, 94, 0.25)" stroke="#f43f5e" stroke-width="2.5" />
                            
                            <!-- Genuine Curve (Green, centered at 65) -->
                            <path id="roc-curve-genuine" d="M 210 170 Q 330 170 350 40 T 470 170" fill="rgba(16, 185, 129, 0.25)" stroke="#10b981" stroke-width="2.5" />
                            
                            <!-- Decision Threshold Line -->
                            <line id="roc-thresh-line" x1="260" y1="20" x2="260" y2="170" stroke="#fbbf24" stroke-width="3" stroke-dasharray="4" />
                            <text id="roc-thresh-text" x="265" y="30" fill="#fbbf24" font-size="11" font-family="monospace" font-weight="bold">סף T</text>

                            <!-- Labels -->
                            <text x="130" y="100" fill="#fca5a5" font-size="12" font-family="sans-serif">מתחזים (Imposters)</text>
                            <text x="330" y="100" fill="#6ee7b7" font-size="12" font-family="sans-serif">מורשים (Genuine)</text>
                        </svg>
                    </div>

                    <!-- Explanatory Legend -->
                    <div class="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed">
                        <strong>💡 מסקנה אבטחתית:</strong> אין סף מושלם המונע את שתי השגיאות בו-זמנית! הורדת סף $T$ מגדילה את נוחות המשתמש (פחות דחיות שווא), אך מאפשרת למתחזים לחדור. העלאת סף $T$ מקשיחה את האבטחה אך גורמת לחיכוך ולדחיית משתמשים חוקיים רבים.
                    </div>
                </div>
            </div>
        </div>

        <!-- --------------------------------------------------------------------- -->
        <!-- SIMULATOR 5: Shannon Entropy & Mutual Information                    -->
        <!-- --------------------------------------------------------------------- -->
        <div id="sim-shannon-entropy" class="space-y-6">
            <div class="bg-gradient-to-r from-teal-900 to-cyan-900 text-white p-5 rounded-2xl shadow-md border border-teal-700/40">
                <div class="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <span class="px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-300 font-mono text-xs border border-teal-500/30">Lab 3.5 &bull; Core Syllabus</span>
                        <h4 class="text-lg md:text-xl font-black mt-1">מעבדת חקר: אנטרופיה של שאנון, תוחלת אורך קוד ואי-ודאות</h4>
                    </div>
                    <div class="text-xs bg-teal-800/60 px-3 py-1.5 rounded-xl border border-teal-600/40 text-teal-200">
                        Claude Shannon 1948 &bull; H(X) = &Sigma; pᵢ log₂(1/pᵢ)
                    </div>
                </div>
                <p class="text-xs md:text-sm text-teal-100/90 mt-2 leading-relaxed">
                    אנטרופיה מודדת את כמות המידע או אי-הוודאות במשתנה אקראי ביחידות של ביטים. נבחן את שפת 6 הסמלים של שאנון, את תוחלת אורך קוד הופמן, ואת תרגיל הבחירות בהוואי (Summers 1998) לחישוב אנטרופיה מותנית.
                </p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <!-- Preset Selection & Details -->
                <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span>🧮</span> בחר תרחיש סילבוס לחישוב
                    </h5>

                    <!-- Scenario Selector -->
                    <div class="space-y-2">
                        <button onclick="setEntropyScenario('shannon6')" id="btn-scen-shannon6"
                            class="w-full p-3 rounded-xl border-2 border-teal-500 bg-teal-50 text-right transition flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-teal-950 block">שפת 6 הסמלים של שאנון</span>
                                <span class="text-[10px] text-teal-700">p = (1/2, 1/4, 1/8, 1/16, 1/32, 1/32)</span>
                            </div>
                            <span class="text-xs font-mono font-bold text-teal-800">1.8416 bits</span>
                        </button>

                        <button onclick="setEntropyScenario('uniform6')" id="btn-scen-uniform6"
                            class="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-right transition flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-slate-900 block">התפלגות אחידה של 6 מועמדים</span>
                                <span class="text-[10px] text-slate-500">p = 1/6 לכל מועמד (מקסימום אי-ודאות)</span>
                            </div>
                            <span class="text-xs font-mono font-bold text-slate-600">2.5850 bits</span>
                        </button>

                        <button onclick="setEntropyScenario('hawaii')" id="btn-scen-hawaii"
                            class="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-right transition flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-slate-900 block">תרגיל הבחירות בהוואי (Summers 1998)</span>
                                <span class="text-[10px] text-slate-500">השפעת מזג האוויר: H(X|Y) ומידע הדדי</span>
                            </div>
                            <span class="text-xs font-mono font-bold text-slate-600">I = 0.012 bits</span>
                        </button>

                        <button onclick="setEntropyScenario('passwords')" id="btn-scen-passwords"
                            class="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-right transition flex items-center justify-between">
                            <div>
                                <span class="text-xs font-bold text-slate-900 block">אנטרופיית סיסמאות קוגניטיבית</span>
                                <span class="text-[10px] text-slate-500">סיסמה אקראית מול 'S@manthA1!'</span>
                            </div>
                            <span class="text-xs font-mono font-bold text-slate-600">52 vs 18 bits</span>
                        </button>
                    </div>

                    <!-- Formula Reference Box -->
                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                        <strong class="text-slate-900 block">נוסחת שאנון לאנטרופיה:</strong>
                        <div class="p-2 bg-white rounded border border-slate-200 font-mono text-center text-teal-800 font-bold text-xs">
                            H(X) = &Sigma; p(x) &times; log₂(1 / p(x))
                        </div>
                    </div>
                </div>

                <!-- Right: Detailed Mathematical Breakdown -->
                <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-right">
                    <h5 class="font-bold text-sm text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
                        <span id="entropy-breakdown-title" class="flex items-center gap-2"><span>📊</span> פירוט חישוב צעד-אחר-צעד</span>
                        <span id="entropy-result-badge" class="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">H = 1.8416 bits</span>
                    </h5>

                    <!-- Step-by-step Content Container -->
                    <div id="entropy-breakdown-content" class="space-y-3 text-xs leading-relaxed">
                        <!-- Injected dynamically based on scenario -->
                    </div>
                </div>
            </div>
        </div>

    </div>

    <!-- ========================================================================= -->
    <!-- SINGLE SIMULATION MODAL (Central Floating Modal for Chapter 3 Labs)       -->
    <!-- ========================================================================= -->
    <div id="single-sim-modal"
        onclick="if(event.target === this) closeSingleSim()"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300">
        <div onclick="event.stopPropagation()"
            class="bg-white border border-slate-200/90 w-[96vw] h-[95vh] max-w-[1520px] mx-auto rounded-3xl shadow-2xl flex flex-col transform scale-95 transition-all duration-300 overflow-hidden text-right" dir="rtl">
            <!-- Modal Header -->
            <div class="px-5 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between shadow-xs shrink-0">
                <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-black text-lg shadow-xs">🕹️</div>
                    <div>
                        <h3 id="single-sim-modal-title" class="text-sm md:text-base font-black text-slate-900 tracking-tight leading-tight">
                            מעבדה אינטראקטיבית
                        </h3>
                        <p class="text-[11px] text-slate-500 font-medium">סימולציה אינטראקטיבית של פרק 3 מותאמת לגודל המסך</p>
                    </div>
                </div>
                <button onclick="closeSingleSim()"
                    class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-xl font-bold" title="סגור חלון">&times;</button>
            </div>

            <!-- Modal Body Content -->
            <div id="single-sim-content-area" class="flex-1 overflow-y-auto p-2.5 md:p-3 dark-scroll bg-slate-50/50 flex flex-col">
                <!-- Simulation wrapper injected dynamically here -->
            </div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- QUESTIONS MODAL (Central Floating Modal for Open & MCQ Questions)         -->
    <!-- ========================================================================= -->
    <div id="questions-modal"
        onclick="if(event.target === this) closeQuestionsModal()"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300">
        <div onclick="event.stopPropagation()"
            class="bg-white border border-slate-200/90 w-[94vw] h-[90vh] max-w-[1100px] mx-auto rounded-3xl shadow-2xl flex flex-col transform scale-95 transition-all duration-300 overflow-hidden text-right" dir="rtl">
            
            <!-- Header -->
            <div class="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm shrink-0">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-black text-xl shadow-sm">❓</div>
                    <div>
                        <h3 id="modal-section-name" class="text-base md:text-lg font-black text-slate-900 tracking-tight">
                            שאלות מנחות ותרגול
                        </h3>
                        <p class="text-xs text-slate-500 font-medium">תרגול ממוקד והבנה מעמיקה של מושגי הסילבוס לפרק 3</p>
                    </div>
                </div>
                <button onclick="closeQuestionsModal()"
                    class="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-2xl font-bold" title="סגור חלון">&times;</button>
            </div>

            <!-- Tabs: Open vs MCQ -->
            <div class="px-6 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2 shrink-0">
                <button id="modal-tab-btn-open" onclick="switchModalTab('open')"
                    class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-700 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer">
                    <span>💡</span>
                    <span>שאלות עומק והבנה (5 שלבים)</span>
                </button>
                <button id="modal-tab-btn-mcq" onclick="switchModalTab('mcq')"
                    class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer">
                    <span>🎯</span>
                    <span>שאלות רב-ברירתיות (אמריקאיות)</span>
                </button>
            </div>

            <!-- Content Area -->
            <div class="flex-1 overflow-y-auto p-6 space-y-6 dark-scroll bg-slate-50/50">
                <div id="modal-open-section" class="space-y-4"></div>
                <div id="modal-mcq-section" class="space-y-4 hidden"></div>
            </div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- MASTER SCRIPTS: NAVIGATION, MODALS, MCQ LOGIC & SIMULATION RUNTIMES       -->
    <!-- ========================================================================= -->
    <script>
        // -------------------------------------------------------------------------
        // 1. TAB & NAVIGATION LOGIC
        // -------------------------------------------------------------------------
        function showTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
                tab.hidden = true;
            });
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active-nav');
            });
            
            const targetTab = document.getElementById(tabId);
            const targetBtn = document.getElementById('btn-' + tabId);
            if (targetTab) {
                targetTab.hidden = false;
                targetTab.classList.add('active');
            }
            if (targetBtn) targetBtn.classList.add('active-nav');

            const mainEl = document.querySelector('main');
            if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });

            if (window.innerWidth < 1024) {
                document.body.classList.add('sidebar-collapsed');
            }
        }

        function toggleSidebar() {
            document.body.classList.toggle('sidebar-collapsed');
        }

        // -------------------------------------------------------------------------
        // 2. CENTRAL SIMULATION MODAL LOGIC
        // -------------------------------------------------------------------------
        let activeSimWrapperId = null;

        function openSingleSim(wrapperId, title) {
            const store = document.getElementById('simulations-store');
            const targetWrapper = document.getElementById(wrapperId);
            const contentArea = document.getElementById('single-sim-content-area');
            const modalTitle = document.getElementById('single-sim-modal-title');
            const modal = document.getElementById('single-sim-modal');

            if (!targetWrapper || !contentArea || !modal) return;

            if (activeSimWrapperId && activeSimWrapperId !== wrapperId) {
                const prevWrapper = document.getElementById(activeSimWrapperId);
                if (prevWrapper && store) store.appendChild(prevWrapper);
            }

            contentArea.appendChild(targetWrapper);
            activeSimWrapperId = wrapperId;

            if (modalTitle && title) {
                modalTitle.textContent = title;
            }

            modal.classList.remove('opacity-0', 'pointer-events-none');
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-95');
                innerModal.classList.add('scale-100');
            }

            // Trigger specific simulator initialization if required
            if (wrapperId === 'sim-bloom-filter') initBloomUi();
            if (wrapperId === 'sim-lamport-chain') initLamportChain();
            if (wrapperId === 'sim-biometric-roc') updateRocSim();
            if (wrapperId === 'sim-shannon-entropy') setEntropyScenario('shannon6');
            if (wrapperId === 'sim-unix-des') runDesSimulation();

            setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 100);
        }

        function closeSingleSim() {
            const modal = document.getElementById('single-sim-modal');
            const store = document.getElementById('simulations-store');
            if (activeSimWrapperId) {
                const wrapper = document.getElementById(activeSimWrapperId);
                if (wrapper && store) {
                    store.appendChild(wrapper);
                }
                activeSimWrapperId = null;
            }
            if (!modal) return;
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-100');
                innerModal.classList.add('scale-95');
            }
            modal.classList.add('opacity-0', 'pointer-events-none');
        }

        // -------------------------------------------------------------------------
        // 3. QUESTIONS MODAL LOGIC
        // -------------------------------------------------------------------------
        function switchModalTab(tabType) {
            const btnOpen = document.getElementById('modal-tab-btn-open');
            const btnMcq = document.getElementById('modal-tab-btn-mcq');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!btnOpen || !btnMcq || !secOpen || !secMcq) return;

            if (tabType === 'open') {
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-700 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secOpen.classList.remove('hidden');
                secMcq.classList.add('hidden');
            } else {
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-700 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secMcq.classList.remove('hidden');
                secOpen.classList.add('hidden');
            }
        }

        function showQuestions(tabId, sectionName, event) {
            if (event) event.stopPropagation();

            const repo = document.getElementById('questions-' + tabId);
            const modal = document.getElementById('questions-modal');
            const modalSectionName = document.getElementById('modal-section-name');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!modal || !secOpen || !secMcq || !modalSectionName) return;

            modalSectionName.textContent = 'שאלות מנחות ותרגול - ' + sectionName;
            secOpen.innerHTML = '';
            secMcq.innerHTML = '';

            if (repo) {
                const openList = repo.querySelectorAll('.open-questions-list > details');
                if (openList.length > 0) {
                    openList.forEach(el => secOpen.appendChild(el.cloneNode(true)));
                } else {
                    secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות פתוחות זמינות כעת עבור יחידה זו.</div>';
                }

                const mcqList = repo.querySelectorAll('.mcq-questions-list > .q-item-box');
                if (mcqList.length > 0) {
                    mcqList.forEach(el => secMcq.appendChild(el.cloneNode(true)));
                } else {
                    secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות אמריקאיות זמינות כעת עבור יחידה זו.</div>';
                }
            } else {
                secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
                secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
            }

            switchModalTab('open');

            modal.classList.remove('opacity-0', 'pointer-events-none');
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-95');
                innerModal.classList.add('scale-100');
            }

            if (window.renderMathInElement) {
                renderMathInElement(secOpen);
                renderMathInElement(secMcq);
            }
        }

        function closeQuestionsModal() {
            const modal = document.getElementById('questions-modal');
            if (!modal) return;
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-100');
                innerModal.classList.add('scale-95');
            }
            modal.classList.add('opacity-0', 'pointer-events-none');
        }

        // -------------------------------------------------------------------------
        // 4. MCQ CLICK HANDLER
        // -------------------------------------------------------------------------
        function handleOptionClick(button, isCorrect, expText) {
            const parent = button.closest('.q-item-box');
            if (!parent) return;

            const buttons = parent.querySelectorAll('.q-option-btn');
            const feedbackEl = parent.querySelector('.q-feedback-box');

            if (isCorrect) {
                buttons.forEach(btn => {
                    btn.disabled = true;
                    if (btn !== button) btn.style.opacity = '0.5';
                });
                button.className = 'q-option-btn correct';
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>כל הכבוד, תשובה נכונה! 🎉</b><br>' + expText;
                }
            } else {
                button.className = 'q-option-btn incorrect';
                button.disabled = true;
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>תשובה לא נכונה. נסו שוב או עיינו בהסבר:</b><br>' + expText;
                }
            }
            if (window.renderMathInElement && feedbackEl) {
                renderMathInElement(feedbackEl);
            }
        }

        // -------------------------------------------------------------------------
        // 5. SIMULATOR 1 RUNTIME: UNIX DES, SALT & BRUTE FORCE
        // -------------------------------------------------------------------------
        function setDesPreset(pass) {
            document.getElementById('des-input-pass').value = pass;
            runDesSimulation();
        }

        function randomizeSalt() {
            const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789./';
            const s1 = chars.charAt(Math.floor(Math.random() * chars.length));
            const s2 = chars.charAt(Math.floor(Math.random() * chars.length));
            document.getElementById('des-input-salt-str').value = s1 + s2;
            updateSaltFromStr();
            runDesSimulation();
        }

        function updateSaltFromStr() {
            const val = document.getElementById('des-input-salt-str').value || 'aZ';
            let bits = '';
            for (let i = 0; i < Math.min(2, val.length); i++) {
                const code = val.charCodeAt(i) & 0x3F;
                bits += code.toString(2).padStart(6, '0') + ' ';
            }
            document.getElementById('des-salt-bits').textContent = bits.trim();
        }

        function updateDesKeyVisual() {
            const pass = document.getElementById('des-input-pass').value || '';
            let hex = '';
            for (let i = 0; i < 8; i++) {
                if (i < pass.length) {
                    hex += (pass.charCodeAt(i) & 0x7F).toString(16).padStart(2, '0') + ' ';
                } else {
                    hex += '00 ';
                }
            }
            document.getElementById('des-key-hex').textContent = hex.trim();
        }

        function runDesSimulation() {
            updateDesKeyVisual();
            updateSaltFromStr();
            const pass = document.getElementById('des-input-pass').value || 'pass';
            const saltStr = document.getElementById('des-input-salt-str').value || 'aZ';
            const iterRadio = document.querySelector('input[name="des-iter"]:checked');
            const iters = iterRadio ? parseInt(iterRadio.value) : 25;

            const progressBar = document.getElementById('des-progress-bar');
            const progressText = document.getElementById('des-iter-progress-text');
            const logBox = document.getElementById('des-step-log');
            const passwdHash = document.getElementById('des-passwd-hash');

            if (progressBar) progressBar.style.width = '100%';
            if (progressText) progressText.textContent = `איטרציות: ${iters} / ${iters}`;

            // Mock deterministic DES' 25 iterations
            let current = 0;
            let logHtml = `<div>[Init] מפתח: 56 ביט נגזרו מהסיסמה "${pass}"</div>`;
            logHtml += `<div>[Salt] Salt בן 12 ביט "${saltStr}" שינה את טבלת ההתפשטות ל-'DES</div>`;

            let hashAcc = 0x5a1f28b;
            for (let i = 0; i < pass.length; i++) hashAcc = (hashAcc * 33 + pass.charCodeAt(i)) & 0xFFFFFFF;
            for (let i = 0; i < saltStr.length; i++) hashAcc = (hashAcc * 17 + saltStr.charCodeAt(i)) & 0xFFFFFFF;

            for (let step = 1; step <= iters; step++) {
                hashAcc = (hashAcc ^ (step * 0x9e3779b9)) >>> 0;
                const hexVal = hashAcc.toString(16).padStart(8, '0');
                if (step <= 3 || step === iters) {
                    logHtml += `<div>[Round ${step.toString().padStart(2, '0')}] DES'(C_${step-1}, K) = 0x${hexVal}</div>`;
                } else if (step === 4) {
                    logHtml += `<div>... מתבצעות איטרציות ביניים ...</div>`;
                }
            }
            logHtml += `<div class="text-emerald-300 font-bold">[Done] חישוב הושלם ב-${iters} איטרציות.</div>`;
            if (logBox) logBox.innerHTML = logHtml;

            const finalHashPart = (hashAcc.toString(16) + '48ac01f93d').substring(0, 11);
            if (passwdHash) passwdHash.textContent = saltStr + finalHashPart;

            updateBfMath();
        }

        function updateBfMath() {
            const N = parseInt(document.getElementById('bf-range-N').value);
            const n = parseInt(document.getElementById('bf-range-n').value);

            document.getElementById('bf-val-N').textContent = N.toLocaleString();
            document.getElementById('bf-val-n').textContent = n.toLocaleString();

            const shortcut = Math.round(N / (n + 1));
            document.getElementById('bf-result-shortcut').textContent = shortcut.toLocaleString();
            document.getElementById('bf-result-full').textContent = N.toLocaleString();
        }

        // -------------------------------------------------------------------------
        // 6. SIMULATOR 2 RUNTIME: BLOOM FILTER (1970)
        // -------------------------------------------------------------------------
        const bloomSize = 32;
        let bloomBits = new Array(bloomSize).fill(0);
        let bloomWords = ['123456', 'password', 'qwerty', 'admin'];

        function simpleHash(str, seed) {
            let h = seed;
            for (let i = 0; i < str.length; i++) {
                h = ((h << 5) - h + str.charCodeAt(i)) | 0;
            }
            return Math.abs(h) % bloomSize;
        }

        function initBloomUi() {
            bloomBits.fill(0);
            bloomWords.forEach(w => {
                const h1 = simpleHash(w, 17);
                const h2 = simpleHash(w, 31);
                const h3 = simpleHash(w, 53);
                bloomBits[h1] = 1;
                bloomBits[h2] = 1;
                bloomBits[h3] = 1;
            });
            renderBloomArray();
            renderBloomTags();
            updateBloomStats();
        }

        function renderBloomArray(highlightIndices = []) {
            const container = document.getElementById('bloom-bit-array');
            if (!container) return;
            container.innerHTML = '';
            for (let i = 0; i < bloomSize; i++) {
                const cell = document.createElement('div');
                const isLit = bloomBits[i] === 1;
                const isHl = highlightIndices.includes(i);

                cell.className = `p-1.5 rounded-lg border text-xs flex flex-col items-center justify-center transition-all ${
                    isHl
                        ? 'bg-amber-400 text-slate-900 border-amber-300 font-black scale-110 shadow-lg'
                        : isLit
                        ? 'bg-blue-600 text-white border-blue-400 font-bold'
                        : 'bg-slate-800 text-slate-500 border-slate-700'
                }`;
                cell.innerHTML = `<span class="text-[9px] opacity-70">${i}</span><span>${bloomBits[i]}</span>`;
                container.appendChild(cell);
            }
        }

        function renderBloomTags() {
            const list = document.getElementById('bloom-tags-list');
            const countEl = document.getElementById('bloom-count-n');
            if (!list) return;
            list.innerHTML = '';
            if (countEl) countEl.textContent = bloomWords.length;
            bloomWords.forEach(w => {
                const tag = document.createElement('span');
                tag.className = 'px-2 py-0.5 bg-white border border-slate-200 text-slate-800 rounded-lg text-xs font-mono font-medium shadow-2xs';
                tag.textContent = w;
                list.appendChild(tag);
            });
        }

        function insertBloomWord() {
            const input = document.getElementById('bloom-input-word');
            const w = (input.value || '').trim();
            if (!w) return;
            if (!bloomWords.includes(w)) {
                bloomWords.push(w);
                const h1 = simpleHash(w, 17);
                const h2 = simpleHash(w, 31);
                const h3 = simpleHash(w, 53);
                bloomBits[h1] = 1;
                bloomBits[h2] = 1;
                bloomBits[h3] = 1;
            }
            input.value = '';
            renderBloomArray();
            renderBloomTags();
            updateBloomStats();
        }

        function resetBloomFilter() {
            bloomBits.fill(0);
            bloomWords = [];
            renderBloomArray();
            renderBloomTags();
            updateBloomStats();
            document.getElementById('bloom-result-banner').innerHTML = '<strong class="text-sm block">💡 המסנן אופס לחלוטין</strong><p>כל הביטים חזרו ל-0.</p>';
        }

        function updateBloomStats() {
            const bitsOn = bloomBits.filter(b => b === 1).length;
            const bitsOnEl = document.getElementById('bloom-bits-on-text');
            if (bitsOnEl) bitsOnEl.textContent = `${bitsOn} / ${bloomSize}`;

            const n = bloomWords.length;
            const m = bloomSize;
            const k = 3;
            // p ≈ (1 - e^(-kn/m))^k
            const exponent = - (k * n) / m;
            const p = Math.pow(1 - Math.exp(exponent), k);
            const pct = (p * 100).toFixed(1);
            const fpEl = document.getElementById('bloom-fp-rate');
            if (fpEl) fpEl.textContent = `~${pct}%`;
        }

        function queryBloomWord() {
            const input = document.getElementById('bloom-check-word');
            const w = (input.value || '').trim();
            if (!w) return;

            const h1 = simpleHash(w, 17);
            const h2 = simpleHash(w, 31);
            const h3 = simpleHash(w, 53);

            document.getElementById('bloom-h1-val').textContent = h1;
            document.getElementById('bloom-h2-val').textContent = h2;
            document.getElementById('bloom-h3-val').textContent = h3;

            renderBloomArray([h1, h2, h3]);

            const b1 = bloomBits[h1];
            const b2 = bloomBits[h2];
            const b3 = bloomBits[h3];
            const allOn = (b1 === 1 && b2 === 1 && b3 === 1);

            const banner = document.getElementById('bloom-result-banner');
            if (!allOn) {
                banner.className = 'p-4 rounded-2xl border text-xs font-medium space-y-1 bg-emerald-50 border-emerald-200 text-emerald-900';
                banner.innerHTML = `<strong class="text-sm block text-emerald-950">✅ הסיסמה חוקית בוודאות (No False Negatives)!</strong>
                <p>לפחות אחד מהביטים הנבדקים (${b1===0?h1:''}${b2===0?' '+h2:''}${b3===0?' '+h3:''}) כבוי (שווה ל-0). לפיכך הסיסמה "${w}" בוודאות מוחלטת אינה ברשימה השחורה!</p>`;
            } else {
                const actuallyIn = bloomWords.includes(w);
                if (actuallyIn) {
                    banner.className = 'p-4 rounded-2xl border text-xs font-medium space-y-1 bg-rose-50 border-rose-200 text-rose-900';
                    banner.innerHTML = `<strong class="text-sm block text-rose-950">⛔ הסיסמה נפסלה: נמצאה ברשימה השחורה!</strong>
                    <p>כל שלושת הביטים (${h1}, ${h2}, ${h3}) דלוקים. הסיסמה "${w}" אכן הוזנה כמילה אסורה.</p>`;
                } else {
                    banner.className = 'p-4 rounded-2xl border text-xs font-medium space-y-1 bg-amber-50 border-amber-200 text-amber-900';
                    banner.innerHTML = `<strong class="text-sm block text-amber-950">⚠️ התראת שווא (False Positive)!</strong>
                    <p>כל 3 הביטים (${h1}, ${h2}, ${h3}) דלוקים במקרה בגלל מילים אחרות, אף שהמילה "${w}" מעולם לא הוכנסה למסנן! המשתמש יתבקש לבחור סיסמה אחרת (מחיר נסבל לשמירת ביטחון וזיכרון).</p>`;
                }
            }
        }

        // -------------------------------------------------------------------------
        // 7. SIMULATOR 3 RUNTIME: LAMPORT ONE-WAY HASH CHAIN (OTP)
        // -------------------------------------------------------------------------
        let lamportChain = [];
        let lamportStep = 0; // 0 means server stores P0, login 1 sends P1
        const lamportN = 5;

        function initLamportChain() {
            const secret = document.getElementById('lamport-secret').value || 'secretKey99';
            lamportChain = [];
            // generate P5, P4, P3, P2, P1, P0 where P_0 = f^n(p)
            let current = secret;
            for (let i = lamportN; i >= 0; i--) {
                let h = 0x811c9dc5;
                for (let j = 0; j < current.length; j++) {
                    h = ((h ^ current.charCodeAt(j)) * 0x01000193) >>> 0;
                }
                const token = '0x' + h.toString(16).padStart(8, '0');
                lamportChain.push({ index: i, val: token });
                current = token;
            }
            // lamportChain[0] is P5, [1] is P4, ..., [5] is P0
            lamportStep = 0;
            renderLamportUi();
        }

        function renderLamportUi() {
            const container = document.getElementById('lamport-chain-nodes');
            const loginCountEl = document.getElementById('lamport-login-count');
            const verifyBox = document.getElementById('lamport-verify-box');
            const loginBtn = document.getElementById('lamport-login-btn');
            const statusBadge = document.getElementById('lamport-status-badge');

            if (!container) return;
            container.innerHTML = '';

            // Sorted from P0 (top) down to P5 (bottom)
            const sortedNodes = [...lamportChain].reverse(); // P0, P1, P2, P3, P4, P5

            sortedNodes.forEach((node) => {
                const row = document.createElement('div');
                const isServerStored = (node.index === lamportStep);
                const isNextToSend = (node.index === lamportStep + 1);
                const isAlreadyUsed = (node.index < lamportStep);

                row.className = `p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                    isServerStored
                        ? 'bg-purple-100/80 border-purple-400 font-bold text-purple-950 shadow-xs'
                        : isNextToSend
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 animate-pulse'
                        : isAlreadyUsed
                        ? 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                        : 'bg-white border-slate-200 text-slate-700'
                }`;

                let roleBadge = '';
                if (isServerStored) roleBadge = '<span class="px-2 py-0.5 rounded bg-purple-700 text-white font-mono text-[10px]">מאוחסן בשרת</span>';
                else if (isNextToSend) roleBadge = '<span class="px-2 py-0.5 rounded bg-emerald-600 text-white font-mono text-[10px]">האיבר הבא לשידור</span>';
                else if (isAlreadyUsed) roleBadge = '<span class="text-[10px] text-slate-400">נוצל ועבר</span>';

                row.innerHTML = `
                    <div class="flex items-center gap-2">
                        <span class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center font-mono font-bold text-slate-700">P${node.index}</span>
                        <span class="font-mono text-[11px]">${node.val}</span>
                    </div>
                    <div>${roleBadge}</div>
                `;
                container.appendChild(row);
            });

            if (loginCountEl) {
                loginCountEl.textContent = `התחברות ${lamportStep + 1} מתוך ${lamportN}`;
            }

            if (verifyBox) {
                if (lamportStep < lamportN) {
                    const nextNode = sortedNodes.find(n => n.index === lamportStep + 1);
                    const currNode = sortedNodes.find(n => n.index === lamportStep);
                    verifyBox.innerHTML = `השרת מאחסן כעת את <strong>P${currNode.index}</strong>.<br>
                    בהתחברות הבאה הלקוח ישלח את <strong>P${nextNode.index}</strong>, והשרת יוודא ש-$f(P_{${nextNode.index}}) = P_{${currNode.index}}$.`;
                } else {
                    verifyBox.innerHTML = `<span class="text-rose-600 font-bold">כל אברי השרשרת נוצלו! יש לאתחל שרשרת חדשה.</span>`;
                }
            }

            if (loginBtn) {
                if (lamportStep >= lamportN) {
                    loginBtn.disabled = true;
                    loginBtn.className = 'w-full py-2.5 px-4 bg-slate-300 text-slate-500 font-bold rounded-xl text-xs cursor-not-allowed';
                    loginBtn.textContent = '❌ השרשרת נוצלה במלואה';
                } else {
                    loginBtn.disabled = false;
                    loginBtn.className = 'w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow transition text-xs flex items-center justify-center gap-2';
                    loginBtn.textContent = `🔑 בצע התחברות עם P${lamportStep + 1}`;
                }
            }
        }

        function executeLamportLogin() {
            if (lamportStep >= lamportN) return;
            const nextIdx = lamportStep + 1;
            const node = lamportChain.find(n => n.index === nextIdx);

            // Eve sniffs the wire
            document.getElementById('eve-sniffed-val').textContent = `P${nextIdx} = ${node.val}`;
            document.getElementById('eve-attack-res').textContent = '';

            lamportStep++;
            renderLamportUi();
        }

        function testEveReplay() {
            const res = document.getElementById('eve-attack-res');
            if (lamportStep === 0) {
                res.innerHTML = '<span class="text-amber-400">טרם נשלחה סיסמה ברשת ליירוט! בצע התחברות תחילה.</span>';
                return;
            }
            res.innerHTML = `<span class="text-rose-400 font-bold">❌ המתקפה נכשלה!</span> חווה שלחה שוב את P${lamportStep}, אך השרת כבר עדכן את המפתח המצופה ל-P${lamportStep} וממתין ל-P${lamportStep + 1}. חישוב f(P${lamportStep}) לעולם לא יפיק את P${lamportStep}!`;
        }

        function resetLamportSim() {
            initLamportChain();
        }

        // -------------------------------------------------------------------------
        // 8. SIMULATOR 4 RUNTIME: BIOMETRIC ROC & FAR/FRR TRADE-OFF
        // -------------------------------------------------------------------------
        function updateRocSim() {
            const slider = document.getElementById('roc-thresh-slider');
            const T = parseInt(slider.value);
            document.getElementById('roc-thresh-val').textContent = T + '%';

            // Imposter centered at 35, std=10; Genuine centered at 65, std=10
            // FAR = 1 - cdf(T, 35, 10); FRR = cdf(T, 65, 10)
            const far = (1 - normalCdf((T - 35) / 10)) * 100;
            const frr = normalCdf((T - 65) / 10) * 100;

            document.getElementById('roc-far-val').textContent = far.toFixed(2) + '%';
            document.getElementById('roc-frr-val').textContent = frr.toFixed(2) + '%';

            // Move threshold line on SVG (mapping 0..100 to svg x 50..470)
            const svgX = 50 + (T / 100) * 420;
            const line = document.getElementById('roc-thresh-line');
            const text = document.getElementById('roc-thresh-text');
            if (line) {
                line.setAttribute('x1', svgX);
                line.setAttribute('x2', svgX);
            }
            if (text) {
                text.setAttribute('x', svgX + 5);
                text.textContent = `T=${T}%`;
            }
        }

        function setRocPreset(T) {
            document.getElementById('roc-thresh-slider').value = T;
            updateRocSim();
        }

        function normalCdf(x) {
            // standard normal approximation
            const t = 1 / (1 + 0.2316419 * Math.abs(x));
            const d = 0.3989423 * Math.exp(-x * x / 2);
            let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
            if (x > 0) prob = 1 - prob;
            return prob;
        }

        // -------------------------------------------------------------------------
        // 9. SIMULATOR 5 RUNTIME: SHANNON ENTROPY & INFORMATION THEORY
        // -------------------------------------------------------------------------
        function setEntropyScenario(scen) {
            ['shannon6', 'uniform6', 'hawaii', 'passwords'].forEach(s => {
                const btn = document.getElementById('btn-scen-' + s);
                if (btn) {
                    if (s === scen) {
                        btn.className = 'w-full p-3 rounded-xl border-2 border-teal-500 bg-teal-50 text-right transition flex items-center justify-between';
                    } else {
                        btn.className = 'w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-right transition flex items-center justify-between';
                    }
                }
            });

            const content = document.getElementById('entropy-breakdown-content');
            const badge = document.getElementById('entropy-result-badge');

            if (scen === 'shannon6') {
                badge.textContent = 'H = 1.8416 bits';
                content.innerHTML = `
                    <div class="p-3 bg-teal-50 rounded-xl border border-teal-200 space-y-2">
                        <strong class="text-teal-950 block">שפת 6 הסמלים של שאנון:</strong>
                        <p class="text-teal-900">
                            נתונים 6 סמלים בהסתברויות חזקות של 2: $p(A)=1/2, p(B)=1/4, p(C)=1/8, p(D)=1/16, p(E)=1/32, p(F)=1/32$.
                        </p>
                    </div>
                    <div class="space-y-1 font-mono text-slate-800 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <div>&bull; A: (1/2) &times; log₂(2) = 0.5000 bits (קוד: 0 &bull; אורך 1)</div>
                        <div>&bull; B: (1/4) &times; log₂(4) = 0.5000 bits (קוד: 10 &bull; אורך 2)</div>
                        <div>&bull; C: (1/8) &times; log₂(8) = 0.3750 bits (קוד: 110 &bull; אורך 3)</div>
                        <div>&bull; D: (1/16) &times; log₂(16) = 0.2500 bits (קוד: 1110 &bull; אורך 4)</div>
                        <div>&bull; E: (1/32) &times; log₂(32) = 0.15625 bits (קוד: 11110 &bull; אורך 5)</div>
                        <div>&bull; F: (1/32) &times; log₂(32) = 0.15625 bits (קוד: 11111 &bull; אורך 5)</div>
                        <div class="pt-2 border-t border-slate-300 font-bold text-teal-800">
                            סכום אנטרופיה H(X) = 1.8416 bits &bull; תוחלת אורך קוד הופמן L_avg = 1.8416 ביטים בדיוק!
                        </div>
                    </div>
                `;
            } else if (scen === 'uniform6') {
                badge.textContent = 'H = 2.5850 bits';
                content.innerHTML = `
                    <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                        <strong class="text-slate-900 block">התפלגות אחידה של 6 מועמדים לבחירות:</strong>
                        <p class="text-slate-700">
                            כאשר כל מועמד זוכה בסיכוי שווה של $p_i = 1/6$, אי-הוודאות היא מרבית (אין יתירות).
                        </p>
                    </div>
                    <div class="space-y-1 font-mono text-slate-800 text-[11px] bg-white p-3 rounded-xl border border-slate-200">
                        <div>H(X) = 6 &times; [ (1/6) &times; log₂(6) ] = log₂(6) &approx; 2.5850 bits</div>
                        <div class="text-slate-500 mt-2 text-xs font-sans">
                            שימו לב: 2.5850 ביטים גבוה משמעותית מ-1.8416 ביטים של השפה הקודמת, משום שהתפלגות אחידה אינה מאפשרת קידוד מקוצר לסמלים שכיחים.
                        </div>
                    </div>
                `;
            } else if (scen === 'hawaii') {
                badge.textContent = 'I(H;W) = 0.012 bits';
                content.innerHTML = `
                    <div class="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                        <strong class="text-amber-950 block">תרגיל הבחירות בהוואי (Summers 1998):</strong>
                        <p class="text-amber-900">
                            המועמדים $X$ מתמודדים ביום הבחירות. מזג האוויר $Y \\in \\{\\text{Rain}, \\text{Sun}\\}$ משפיע במעט על התוצאות.
                        </p>
                    </div>
                    <div class="space-y-1 font-mono text-slate-800 text-[11px] bg-white p-3 rounded-xl border border-slate-200">
                        <div>1. אנטרופיית הבחירות ללא ידע על מזג האוויר: H(X) = 1.66016 bits</div>
                        <div>2. אנטרופיה מותנית בידיעת מזג האוויר: H(X|Y) = 1.64816 bits</div>
                        <div class="pt-2 border-t border-slate-200 text-teal-800 font-bold">
                            3. מידע הדדי (Mutual Information):<br>
                            I(X; Y) = H(X) - H(X|Y) = 1.66016 - 1.64816 = 0.012 bits!
                        </div>
                        <p class="font-sans text-[11px] text-slate-600 mt-2">
                            מסקנה: ידיעת מזג האוויר בהוואי מפחיתה בסך הכל 0.012 ביטים של אי-ודאות מתוצאות הבחירות – כמות זעירה ביותר.
                        </p>
                    </div>
                `;
            } else if (scen === 'passwords') {
                badge.textContent = 'H_cog < 18 bits';
                content.innerHTML = `
                    <div class="p-3 bg-rose-50 rounded-xl border border-rose-200 space-y-2">
                        <strong class="text-rose-950 block">אשליית האנטרופיה בסיסמאות אנושיות (Samantha vs S@manthA1!):</strong>
                        <p class="text-rose-900">
                            מדיניות סיסמאות מורכבות מחייבת אותיות גדולות, קטנות, ספרות ותווים מיוחדים.
                        </p>
                    </div>
                    <div class="space-y-2 text-slate-800 text-[11px] bg-white p-3 rounded-xl border border-slate-200">
                        <div>
                            <strong>אנטרופיה תיאורטית מלאה (בחירה אקראית מ-94 תווים):</strong><br>
                            <span class="font-mono text-teal-700">H = 8 &times; log₂(94) = 8 &times; 6.55 &approx; 52.4 bits</span> (מרחב עצום של 2⁵² אפשרויות).
                        </div>
                        <div>
                            <strong>אנטרופיה קוגניטיבית מעשית (Samantha &rarr; S@manthA1!):</strong><br>
                            בני אדם מחליפים a ב-@, s ב-$, ומוסיפים '1!' בסוף. התוקף מכיר דפוסים אלו ומפעיל חוקי Mangling (למשל Hashcat/John).
                            <span class="font-mono text-rose-700 block mt-1">H_effective &le; 18 bits (פחות מ-260,000 ניסיונות לפריצה מיידית במתקפה לא מקוונת!)</span>
                        </div>
                    </div>
                `;
            }
        }

        // -------------------------------------------------------------------------
        // 10. GLOBAL SHORTCUTS & HASH NAVIGATION
        // -------------------------------------------------------------------------
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeSingleSim();
                closeQuestionsModal();
            }
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.substring(1);
            if (hash && document.getElementById(hash)) {
                showTab(hash);
            }
            updateSaltFromStr();
            updateDesKeyVisual();
        });
    </script>
</body>
</html>
"""

with open("scratch/ch3/modal_and_sims.html", "w", encoding="utf-8") as f:
    f.write(content)

print(f"Successfully generated scratch/ch3/modal_and_sims.html ({len(content)} bytes)")
