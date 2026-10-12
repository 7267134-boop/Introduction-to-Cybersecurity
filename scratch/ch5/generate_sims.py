# -*- coding: utf-8 -*-
"""
Generator for Chapter 5 Upgraded Vibrant Simulations
Generates:
  1. scratch/ch5/slice_modal_sims_head.html
  2. scratch/ch5/slice_modal_js.html
"""
import os
import sys

print("Building Chapter 5 Simulations...")

# --- 1. SLICE MODAL SIMS HEAD HTML ---
sims_head_content = """    <!-- ========================================================================= -->
    <!-- SIMULATIONS STORE (Hidden containers moved into single-sim-modal on demand) -->
    <!-- ========================================================================= -->
    <div id="simulations-store" class="hidden" style="display: none;">

        <!-- ===================================================================== -->
        <!-- SIMULATION 5.1: Memory Protection, Hardware Rings & Trap Lab          -->
        <!-- ===================================================================== -->
        <div id="sim-wrapper-5-1" class="w-full bg-slate-900 rounded-3xl p-6 text-white border border-slate-700/80 shadow-2xl" dir="rtl">
            <!-- Header Bar -->
            <div class="flex flex-wrap items-center justify-between border-b border-slate-700/80 pb-4 mb-5 gap-3">
                <div>
                    <h4 class="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2.5">
                        <span>⚙️</span>
                        <span>מעבדת הגנת זיכרון, טבעות מעבד ומעברי מפקח (Hardware Memory & Ring Protection)</span>
                    </h4>
                    <p class="text-xs text-slate-300 mt-1">חקר אינטראקטיבי מעמיק: אוגרי בסיס וגבול (Base & Limit), מפתחות IBM-360, דפדוף (Paging Bits), מעבר מבוקר ב-SVC ודריסת PSW</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold shadow-xs">MMU Hardware Simulator</span>
                    <span id="sim1-badge-mode" class="px-3 py-1 bg-blue-900/80 text-blue-200 border border-blue-500/40 rounded-xl text-xs font-mono font-bold">Ring 3: User Mode</span>
                </div>
            </div>

            <!-- Preset Scenarios Bar (6 Rich Interactive Scenarios) -->
            <div class="mb-5 bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 shadow-lg">
                <span class="text-xs font-black text-amber-300 block mb-2.5 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>בחר תרחיש מעבדה מוגדר מראש להדמיה מיידית:</span>
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    <button type="button" onclick="sim1Preset('user_valid')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/50 transition-all text-center cursor-pointer shadow-xs">
                        🟢 1. גישה חוקית (User R/W)
                    </button>
                    <button type="button" onclick="sim1Preset('kernel_trap')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-rose-700/80 hover:bg-rose-600 text-white border border-rose-500/50 transition-all text-center cursor-pointer shadow-xs">
                        🚨 2. חדירה לקרנל (Trap)
                    </button>
                    <button type="button" onclick="sim1Preset('limit_fault')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/50 transition-all text-center cursor-pointer shadow-xs">
                        ⚠️ 3. גלישת גבול (Segfault)
                    </button>
                    <button type="button" onclick="sim1Preset('svc_call')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-cyan-700/80 hover:bg-cyan-600 text-white border border-cyan-500/50 transition-all text-center cursor-pointer shadow-xs">
                        🔄 4. מעבר מבוקר ב-SVC
                    </button>
                    <button type="button" onclick="sim1Preset('psw_attack')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-purple-700/80 hover:bg-purple-600 text-white border border-purple-500/50 transition-all text-center cursor-pointer shadow-xs">
                        💥 5. דריסת אוגר PSW
                    </button>
                    <button type="button" onclick="sim1Preset('reset')" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-all text-center cursor-pointer shadow-xs">
                        🔄 6. איפוס חומרה
                    </button>
                </div>
            </div>

            <!-- Interactive Hardware Configuration Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
                <!-- 1. CPU Mode Selector -->
                <div class="bg-slate-800/70 p-3.5 rounded-2xl border border-slate-700">
                    <span class="text-xs font-bold text-slate-300 block mb-2">1. מצב פעולת מעבד (CPU Privilege Ring):</span>
                    <div class="grid grid-cols-2 gap-2">
                        <button type="button" id="sim1-btn-user" onclick="sim1SetMode('user')" class="py-2 px-3 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-xs cursor-pointer transition-all">
                            User (Ring 3)
                        </button>
                        <button type="button" id="sim1-btn-kernel" onclick="sim1SetMode('kernel')" class="py-2 px-3 rounded-xl text-xs font-bold bg-slate-700 text-slate-300 hover:text-white shadow-xs cursor-pointer transition-all">
                            Supervisor (Ring 0)
                        </button>
                    </div>
                    <span class="text-[11px] text-slate-400 block mt-2" id="sim1-cpu-mode-desc">User Mode: פקודות מיוחסות חסומות. פנייה מחוץ לתחום גורמת ל-Trap מיידי.</span>
                </div>

                <!-- 2. Architecture Selector -->
                <div class="bg-slate-800/70 p-3.5 rounded-2xl border border-slate-700">
                    <span class="text-xs font-bold text-slate-300 block mb-2">2. מודל הגנת זיכרון חומרתי:</span>
                    <select id="sim1-model-select" onchange="sim1ChangeModel()" class="w-full bg-slate-900 border border-slate-600 rounded-xl p-2 text-xs text-emerald-300 font-bold focus:outline-hidden focus:border-emerald-400">
                        <option value="base-limit">אוגרי בסיס וגבול (Base & Limit - 808X)</option>
                        <option value="ibm360">מפתחות הגנה (IBM-360 Protection Keys)</option>
                        <option value="paging">דפדוף (Paging Protection Bits)</option>
                    </select>
                    <span class="text-[11px] text-slate-400 block mt-2" id="sim1-model-desc">חומרה משווה כתובת פיזית: Base &le; Addr &lt; Base + Limit.</span>
                </div>

                <!-- 3. Target Address & Access Action -->
                <div class="bg-slate-800/70 p-3.5 rounded-2xl border border-slate-700">
                    <span class="text-xs font-bold text-slate-300 block mb-2">3. כתובת יעד לבדיקה ופעולת זיכרון:</span>
                    <div class="flex gap-2 mb-2">
                        <input type="text" id="sim1-target-addr" value="0x3500" class="w-28 bg-slate-900 border border-slate-600 rounded-xl px-2.5 py-1.5 text-xs text-center font-mono text-white focus:outline-hidden focus:border-emerald-400">
                        <button type="button" onclick="sim1TestAccess('read')" class="flex-1 py-1.5 px-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold cursor-pointer transition-all">בדיקת קריאה (Read)</button>
                        <button type="button" onclick="sim1TestAccess('write')" class="flex-1 py-1.5 px-2 bg-amber-600 hover:bg-amber-500 rounded-xl text-xs font-bold cursor-pointer transition-all">בדיקת כתיבה (Write)</button>
                    </div>
                    <div class="flex gap-1.5 text-[10px]">
                        <span class="text-slate-400 self-center">מהיר:</span>
                        <button type="button" onclick="sim1SetQuickAddr('0x1000')" class="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 cursor-pointer">0x1000 (קרנל)</button>
                        <button type="button" onclick="sim1SetQuickAddr('0x3500')" class="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 cursor-pointer">0x3500 (תהליך)</button>
                        <button type="button" onclick="sim1SetQuickAddr('0x7500')" class="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 cursor-pointer">0x7500 (זר)</button>
                    </div>
                </div>
            </div>

            <!-- Visualization Canvas & Memory Map -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
                <!-- Visual Map -->
                <div class="lg:col-span-2 bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                    <div class="flex items-center justify-between mb-3 text-xs">
                        <span class="font-bold text-slate-300 flex items-center gap-1.5">
                            <span>🗺️</span>
                            <span>מפת הזיכרון הפיזי וחלוקת המרחבים (Physical RAM Protection Blueprint)</span>
                        </span>
                        <span id="sim1-memory-info" class="font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">תחום מורשה: 0x2000 - 0x5FFF</span>
                    </div>

                    <div class="space-y-2.5 text-xs font-mono">
                        <!-- OS Space -->
                        <div id="sim1-block-os" class="p-3 rounded-xl bg-rose-950/70 border border-rose-600/70 flex items-center justify-between transition-all">
                            <div>
                                <span class="text-rose-200 font-bold block">0x0000 - 0x1FFF : מרחב מערכת ההפעלה (OS Kernel & Vector Table)</span>
                                <span class="text-[11px] text-rose-300/80 font-sans block mt-0.5">דלת וקטור פסיקות, טבלאות דפים וקוד מפקח מוגן</span>
                            </div>
                            <span class="text-[10px] bg-rose-900 px-2.5 py-1 rounded text-rose-100 font-bold">Ring 0 Only (מפתח 0)</span>
                        </div>
                        <!-- User Process Allowed Space -->
                        <div id="sim1-block-user" class="p-4 rounded-xl bg-emerald-950/70 border-2 border-emerald-400 flex items-center justify-between shadow-lg transition-all">
                            <div>
                                <span class="text-emerald-300 font-bold block text-sm">0x2000 - 0x5FFF : מרחב התהליך המורשה (Current Process Space)</span>
                                <span id="sim1-block-user-details" class="text-[11px] text-emerald-200/90 font-sans block mt-0.5">Base = 0x2000, Limit = 0x4000 | מפתח הגנה 5 (R/W מורשה)</span>
                            </div>
                            <span class="text-[11px] bg-emerald-700 px-3 py-1 rounded-lg text-white font-black shadow-xs">User Space (Ring 3)</span>
                        </div>
                        <!-- Other Process Space -->
                        <div id="sim1-block-other" class="p-3 rounded-xl bg-indigo-950/70 border border-indigo-600/60 flex items-center justify-between transition-all">
                            <div>
                                <span class="text-indigo-200 font-bold block">0x6000 - 0x9FFF : תהליך משתמש אחר (Other User Process)</span>
                                <span class="text-[11px] text-indigo-300/80 font-sans block mt-0.5">מרחב זיכרון מבודד של תהליך שכן (מפתח הגנה 8)</span>
                            </div>
                            <span class="text-[10px] bg-indigo-900 px-2.5 py-1 rounded text-indigo-200 font-bold">Protected Domain</span>
                        </div>
                        <!-- Unmapped Hardware Space -->
                        <div id="sim1-block-unmapped" class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 flex items-center justify-between text-slate-400">
                            <span>0xA000 - 0xFFFF : חומרה, קלט/פלט ושטח לא מוקצה</span>
                            <span class="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">Non-Present / I/O Space</span>
                        </div>
                    </div>
                </div>

                <!-- Hardware Registers & Status Console -->
                <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-inner">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-bold text-slate-300 flex items-center gap-1">
                                <span>📟</span>
                                <span>דוח יחידת ניהול הזיכרון (MMU Telemetry)</span>
                            </span>
                            <span id="sim1-indicator-light" class="w-3 h-3 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400/50"></span>
                        </div>

                        <!-- Live Registers Mini Card -->
                        <div class="grid grid-cols-2 gap-2 mb-3 font-mono text-[11px] bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <div>Base: <b id="sim1-reg-base" class="text-emerald-400">0x2000</b></div>
                            <div>Limit: <b id="sim1-reg-limit" class="text-emerald-400">0x4000</b></div>
                            <div>PSW Ring: <b id="sim1-reg-ring" class="text-cyan-400">Ring 3</b></div>
                            <div>PSW Key: <b id="sim1-reg-key" class="text-amber-400">5</b></div>
                        </div>

                        <div id="sim1-status-box" class="p-3.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-300 leading-relaxed min-h-[120px]">
                            המתן לפעולה. נסה לגשת לכתובות שונות (0x1000 עבור הקרנל, 0x3500 עבור התהליך, או 0x7500 עבור תהליך זר), או בחר באחד מתרחישי המעבדה בראש המסך.
                        </div>
                    </div>

                    <div class="mt-3 pt-3 border-t border-slate-800 flex gap-2">
                        <button type="button" onclick="sim1TriggerSvc()" class="flex-1 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer transition-all">
                            🔄 הפעל SVC מעבר מבוקר
                        </button>
                        <button type="button" onclick="sim1Preset('psw_attack')" class="flex-1 py-2 bg-gradient-to-r from-rose-700 to-amber-700 hover:from-rose-600 hover:to-amber-600 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer transition-all">
                            💥 מתקפת דריסת PSW
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ===================================================================== -->
        <!-- SIMULATION 5.2: Linux DAC, SUID, Deletion Paradox & Trojan Lab       -->
        <!-- ===================================================================== -->
        <div id="sim-wrapper-5-2" class="w-full bg-slate-900 rounded-3xl p-6 text-white border border-slate-700/80 shadow-2xl" dir="rtl">
            <!-- Header Bar -->
            <div class="flex flex-wrap items-center justify-between border-b border-slate-700/80 pb-4 mb-5 gap-3">
                <div>
                    <h4 class="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2.5">
                        <span>🐧</span>
                        <span>מעבדת הרשאות Unix, פרדוקס מחיקת קבצים, SUID וסוסים טרויאניים (POSIX DAC Lab)</span>
                    </h4>
                    <p class="text-xs text-slate-300 mt-1">מחשבון הרשאות בינאריות ואוקטליות, פרדוקס מחיקת קבצים ללא הרשאת כתיבה, מחזור חיי UIDs ב-SUID, והדמיית יירוט סיסמאות מנהל עם PATH Hijacking</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold shadow-xs">POSIX DAC Simulator</span>
                </div>
            </div>

            <!-- Preset Scenarios Bar (6 Rich Interactive Scenarios) -->
            <div class="mb-5 bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 shadow-lg">
                <span class="text-xs font-black text-amber-300 block mb-2.5 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>בחר תרחיש הרשאות מוגדר מראש לטעינה מיידית:</span>
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    <button type="button" onclick="sim2Preset('755')" class="py-2 px-2 rounded-xl text-xs font-bold bg-blue-700/80 hover:bg-blue-600 text-white border border-blue-500/40 transition-all text-center cursor-pointer shadow-xs">
                        ⚙️ 1. תוכנה (755)
                    </button>
                    <button type="button" onclick="sim2Preset('644')" class="py-2 px-2 rounded-xl text-xs font-bold bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/40 transition-all text-center cursor-pointer shadow-xs">
                        📝 2. קובץ נתונים (644)
                    </button>
                    <button type="button" onclick="sim2Preset('777')" class="py-2 px-2 rounded-xl text-xs font-bold bg-rose-700/80 hover:bg-rose-600 text-white border border-rose-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🚨 3. פרצה חמורה (777)
                    </button>
                    <button type="button" onclick="sim2Preset('4755')" class="py-2 px-2 rounded-xl text-xs font-bold bg-purple-700/80 hover:bg-purple-600 text-white border border-purple-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔑 4. SUID מיוחס (4755)
                    </button>
                    <button type="button" onclick="sim2Preset('1777')" class="py-2 px-2 rounded-xl text-xs font-bold bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🛡️ 5. ספריית tmp עם Sticky
                    </button>
                    <button type="button" onclick="sim2Preset('paradox')" class="py-2 px-2 rounded-xl text-xs font-bold bg-cyan-700/80 hover:bg-cyan-600 text-white border border-cyan-500/40 transition-all text-center cursor-pointer shadow-xs">
                        💡 6. פרדוקס המחיקה
                    </button>
                </div>
            </div>

            <!-- Subtabs Navigation -->
            <div class="flex flex-wrap gap-2 mb-4">
                <button type="button" id="sim2-subtab-btn-calc" onclick="sim2SwitchSubtab('calc')" class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-xs cursor-pointer transition-all">
                    1. מחשבון הרשאות מתקדם ופרדוקס המחיקה
                </button>
                <button type="button" id="sim2-subtab-btn-suid" onclick="sim2SwitchSubtab('suid')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition-all">
                    2. מחזור חיי UIDs בקובץ SUID
                </button>
                <button type="button" id="sim2-subtab-btn-trojan" onclick="sim2SwitchSubtab('trojan')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition-all">
                    3. מעבדת סוס טרויאני סביב su ומתקפת PATH
                </button>
            </div>

            <!-- Subtab A: Permissions Calculator & Deletion Paradox -->
            <div id="sim2-view-calc" class="space-y-4">
                <!-- Checkbox Grid -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-800/80 p-4 rounded-2xl border border-slate-700 text-xs">
                    <div>
                        <span class="font-bold text-emerald-400 block mb-2">בעלים (Owner / User)</span>
                        <div class="space-y-1.5">
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-u-r" checked onchange="sim2Calc()"> קריאה (r = 4)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-u-w" checked onchange="sim2Calc()"> כתיבה (w = 2)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-u-x" checked onchange="sim2Calc()"> הרצה (x = 1)</label>
                        </div>
                    </div>
                    <div>
                        <span class="font-bold text-blue-400 block mb-2">קבוצה (Group)</span>
                        <div class="space-y-1.5">
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-g-r" checked onchange="sim2Calc()"> קריאה (r = 4)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-g-w" onchange="sim2Calc()"> כתיבה (w = 2)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-g-x" checked onchange="sim2Calc()"> הרצה (x = 1)</label>
                        </div>
                    </div>
                    <div>
                        <span class="font-bold text-slate-300 block mb-2">שאר העולם (Others)</span>
                        <div class="space-y-1.5">
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-o-r" checked onchange="sim2Calc()"> קריאה (r = 4)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-o-w" onchange="sim2Calc()"> כתיבה (w = 2)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-o-x" checked onchange="sim2Calc()"> הרצה (x = 1)</label>
                        </div>
                    </div>
                    <div class="border-r border-slate-700/80 pr-3">
                        <span class="font-bold text-purple-400 block mb-2">ביטים מיוחדים (Special Bits)</span>
                        <div class="space-y-1.5">
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-s-suid" onchange="sim2Calc()"> SUID (4000)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-s-sgid" onchange="sim2Calc()"> SGID (2000)</label>
                            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim2-s-sticky" onchange="sim2Calc()"> Sticky Bit (1000)</label>
                        </div>
                    </div>
                </div>

                <!-- Result & Meaning Displays -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                        <span class="text-slate-400 block mb-1">מחרוזת הרשאות ואוקטלי מחושב:</span>
                        <div class="text-2xl font-mono font-black text-emerald-400" id="sim2-perm-output">-rwxr-xr-x (0755)</div>
                        <div class="text-[11px] text-slate-400 mt-2" id="sim2-bits-breakdown">
                            ביטים בינאריים: User=111, Group=101, Others=101 | ביטים מיוחדים=000
                        </div>
                    </div>
                    <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800" id="sim2-dir-meaning">
                        <span class="text-slate-400 block mb-1">משמעות מעשית על קובץ לעומת ספרייה:</span>
                        <div class="text-xs text-slate-300 leading-relaxed" id="sim2-meaning-text">
                            בעלים: יכול לקרוא, לעדכן תוכן ולהריץ כתוכנה.<br>
                            קבוצה ואחרים: יכולים לקרוא ולהריץ, אך אינם מורשים לעדכן את תוכן הקובץ!
                        </div>
                    </div>
                </div>

                <!-- Interactive Unlink/Delete Paradox Experiment Card -->
                <div class="bg-slate-950 p-4 rounded-2xl border border-amber-500/40 text-xs">
                    <div class="flex items-center justify-between mb-2">
                        <h5 class="font-bold text-amber-300 text-sm flex items-center gap-2">
                            <span>💡</span>
                            <span>ניסוי אינטראקטיבי: פרדוקס מחיקת הקובץ (The Inode Unlink Paradox)</span>
                        </h5>
                        <span class="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] border border-amber-600/40">Core Unix Architecture</span>
                    </div>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        לאליס יש קובץ סודי <code class="font-mono text-emerald-300">alice_secret.txt</code> עם הרשאות <code class="font-mono text-yellow-300">0400 (r--------)</code>. בוב אינו מורשה לקרוא או לכתוב אליו כלל. הקובץ שמור בתוך ספרייה משותפת <code class="font-mono text-emerald-300">/shared/</code> שבוב הוא בעליה (<code class="font-mono text-yellow-300">0777</code>).
                    </p>
                    <div class="flex flex-wrap items-center gap-3 mb-3">
                        <button type="button" onclick="sim2RunDeleteParadox(false)" class="py-2 px-3.5 bg-rose-700 hover:bg-rose-600 rounded-xl text-white font-bold cursor-pointer transition-all">
                            בוב מנסה למחוק את הקובץ של אליס (rm alice_secret.txt)
                        </button>
                        <button type="button" onclick="sim2RunDeleteParadox(true)" class="py-2 px-3.5 bg-emerald-700 hover:bg-emerald-600 rounded-xl text-white font-bold cursor-pointer transition-all">
                            הפעל Sticky Bit על הספרייה (/shared/) ונסה שוב
                        </button>
                    </div>
                    <div id="sim2-paradox-output" class="p-3 bg-slate-900 rounded-xl border border-slate-700 text-slate-300 leading-relaxed font-mono text-[11px]">
                        לחץ על אחד הכפתורים כדי לחזות בתוצאת ניסיון המחיקה.
                    </div>
                </div>
            </div>

            <!-- Subtab B: SUID Execution Lifecycle -->
            <div id="sim2-view-suid" class="hidden space-y-4 text-xs">
                <div class="bg-slate-950 p-4.5 rounded-2xl border border-slate-800">
                    <div class="flex items-center justify-between mb-3">
                        <span class="font-mono text-emerald-400 font-bold text-sm">-rwsr-xr-x 1 root root 68208 /usr/bin/passwd</span>
                        <span class="text-[10px] bg-rose-900 px-2.5 py-1 rounded text-white font-bold shadow-xs">SUID PRIVILEGE ENABLED</span>
                    </div>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        משתמש רגיל <code class="text-yellow-300 font-mono">student (UID=1001)</code> מריץ את הפקודה `passwd` כדי לעדכן את סיסמתו בקובץ <code class="font-mono text-rose-300">/etc/shadow</code> המוגן (הקריא והכתיב ל-root בלבד).
                    </p>

                    <!-- Credentials Live Board -->
                    <div class="grid grid-cols-3 gap-3 mb-4 text-center font-mono">
                        <div class="p-2.5 bg-slate-900 rounded-xl border border-slate-700">
                            <span class="text-slate-400 text-[10px] block">Real UID (ruid)</span>
                            <span id="sim2-live-ruid" class="text-base font-bold text-blue-400">1001 (student)</span>
                        </div>
                        <div class="p-2.5 bg-slate-900 rounded-xl border border-slate-700">
                            <span class="text-slate-400 text-[10px] block">Effective UID (euid)</span>
                            <span id="sim2-live-euid" class="text-base font-bold text-emerald-400">1001 (student)</span>
                        </div>
                        <div class="p-2.5 bg-slate-900 rounded-xl border border-slate-700">
                            <span class="text-slate-400 text-[10px] block">Saved UID (suid)</span>
                            <span id="sim2-live-suid" class="text-base font-bold text-purple-400">1001 (student)</span>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-2 mb-3">
                        <button type="button" onclick="sim2SuidStep(1)" class="py-2 px-3 bg-emerald-700 hover:bg-emerald-600 rounded-xl text-white font-bold cursor-pointer transition-all">1. הפעל תהליך SUID</button>
                        <button type="button" onclick="sim2SuidStep(2)" class="py-2 px-3 bg-blue-700 hover:bg-blue-600 rounded-xl text-white font-bold cursor-pointer transition-all">2. קרא לפונקציה access() מול ruid</button>
                        <button type="button" onclick="sim2SuidStep(3)" class="py-2 px-3 bg-amber-700 hover:bg-amber-600 rounded-xl text-white font-bold cursor-pointer transition-all">3. פתח קובץ עם open() מול euid</button>
                        <button type="button" onclick="sim2SuidStep(4)" class="py-2 px-3 bg-purple-700 hover:bg-purple-600 rounded-xl text-white font-bold cursor-pointer transition-all">4. השמט זכויות זמנית</button>
                        <button type="button" onclick="sim2SuidStep(5)" class="py-2 px-3 bg-cyan-700 hover:bg-cyan-600 rounded-xl text-white font-bold cursor-pointer transition-all">5. שחזר זכויות משמורות</button>
                    </div>

                    <div id="sim2-suid-output" class="p-3.5 bg-slate-900 rounded-xl border border-slate-700 text-slate-300 font-mono text-[11px] leading-relaxed">
                        לחץ על כפתורי השלבים כדי לעקוב אחר שינוי ה-UIDs בזמן ריצה.
                    </div>
                </div>
            </div>

            <!-- Subtab C: Trojan su & PATH Hijack Attack -->
            <div id="sim2-view-trojan" class="hidden space-y-4 text-xs">
                <div class="p-4.5 bg-slate-950 rounded-2xl border border-slate-800">
                    <h5 class="font-bold text-rose-400 text-sm mb-2 flex items-center gap-2">
                        <span>🕵️</span>
                        <span>הדמיית התקפת נתיב (PATH Hijacking) באמצעות סוס טרויאני סביב פקודת su</span>
                    </h5>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        מנהל המערכת מקליד <code class="font-mono text-yellow-300">su</code> בעודו עובד בספריית פרויקט שבה תוקף שתל קובץ סקריפט זדוני בשם <code class="font-mono text-rose-400">su</code>.
                    </p>

                    <div class="flex flex-wrap gap-2.5 mb-3">
                        <button type="button" onclick="sim2RunTrojan('attack')" class="py-2 px-3.5 bg-rose-700 hover:bg-rose-600 rounded-xl text-white font-bold cursor-pointer transition-all">
                            💥 הפעל מתקפה: PATH מזוהם (.:/usr/bin:/bin)
                        </button>
                        <button type="button" onclick="sim2RunTrojan('defend_path')" class="py-2 px-3.5 bg-blue-700 hover:bg-blue-600 rounded-xl text-white font-bold cursor-pointer transition-all">
                            🛡️ הגנה 1: נתיב מאובטח ללא נקודה (/usr/bin:/bin)
                        </button>
                        <button type="button" onclick="sim2RunTrojan('defend_sudo')" class="py-2 px-3.5 bg-emerald-700 hover:bg-emerald-600 rounded-xl text-white font-bold cursor-pointer transition-all">
                            🛡️ הגנה 2: שימוש ב-sudo עם נתיב מוחלט (/usr/bin/sudo)
                        </button>
                    </div>

                    <!-- Terminal Output -->
                    <div id="sim2-terminal" class="bg-black p-4 rounded-xl font-mono text-xs text-slate-300 min-h-[140px] border border-slate-800 leading-relaxed shadow-inner">
                        student@server:~/shared_project$ _
                    </div>
                </div>
            </div>
        </div>

        <!-- ===================================================================== -->
        <!-- SIMULATION 5.3: Windows NT SRM Access Check Engine                    -->
        <!-- ===================================================================== -->
        <div id="sim-wrapper-5-3" class="w-full bg-slate-900 rounded-3xl p-6 text-white border border-slate-700/80 shadow-2xl" dir="rtl">
            <!-- Header Bar -->
            <div class="flex flex-wrap items-center justify-between border-b border-slate-700/80 pb-4 mb-5 gap-3">
                <div>
                    <h4 class="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2.5">
                        <span>🪟</span>
                        <span>מעבדת אלגוריתם הגישה של ה-SRM ב-Windows NT (Security Reference Monitor Engine)</span>
                    </h4>
                    <p class="text-xs text-slate-300 mt-1">בחינת סדר ה-ACEs ברשימת ה-DACL, הצלבת SIDs מהטוקן, חוק Deny-before-Allow, זכויות בעלים ורישום אירועי ביקורת ב-SACL</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold shadow-xs">Windows SRM Core</span>
                </div>
            </div>

            <!-- Preset Scenarios Bar (6 Rich Interactive Scenarios) -->
            <div class="mb-5 bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 shadow-lg">
                <span class="text-xs font-black text-amber-300 block mb-2.5 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>בחר תרחיש DACL מוגדר מראש להרצת אלגוריתם ה-SRM:</span>
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    <button type="button" onclick="sim3Preset('correct')" class="py-2 px-2 rounded-xl text-xs font-bold bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/40 transition-all text-center cursor-pointer shadow-xs">
                        ✅ 1. תקין: Deny מקדים
                    </button>
                    <button type="button" onclick="sim3Preset('flawed')" class="py-2 px-2 rounded-xl text-xs font-bold bg-rose-700/80 hover:bg-rose-600 text-white border border-rose-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🚨 2. לקוי: Allow מקדים
                    </button>
                    <button type="button" onclick="sim3Preset('owner')" class="py-2 px-2 rounded-xl text-xs font-bold bg-purple-700/80 hover:bg-purple-600 text-white border border-purple-500/40 transition-all text-center cursor-pointer shadow-xs">
                        👑 3. בעל הקובץ (Owner)
                    </button>
                    <button type="button" onclick="sim3Preset('null_dacl')" class="py-2 px-2 rounded-xl text-xs font-bold bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔓 4. NULL DACL (הפקרות)
                    </button>
                    <button type="button" onclick="sim3Preset('empty_dacl')" class="py-2 px-2 rounded-xl text-xs font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-all text-center cursor-pointer shadow-xs">
                        🚫 5. Empty DACL (חסום)
                    </button>
                    <button type="button" onclick="sim3Preset('sacl_audit')" class="py-2 px-2 rounded-xl text-xs font-bold bg-cyan-700/80 hover:bg-cyan-600 text-white border border-cyan-500/40 transition-all text-center cursor-pointer shadow-xs">
                        📜 6. אירוע ביקורת ב-SACL
                    </button>
                </div>
            </div>

            <!-- Controls: User Token & Requested Rights -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
                <div class="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700">
                    <span class="font-bold text-slate-300 block mb-2">אסימון המשתמש הפונה (Access Token Credentials):</span>
                    <div class="space-y-1.5 font-mono text-[11px]">
                        <div>משתמש: <span class="text-emerald-400 font-bold">Alice (S-1-5-21-1001)</span></div>
                        <div class="flex flex-wrap gap-2 mt-1">
                            <span class="text-blue-300">Developers (S-1-5-21-2001)</span>
                            <span class="text-purple-300">Engineers (S-1-5-21-2002)</span>
                        </div>
                        <div class="mt-2 pt-2 border-t border-slate-700 flex items-center justify-between">
                            <label class="flex items-center gap-1.5 cursor-pointer">
                                <input type="checkbox" id="sim3-token-admin" onchange="sim3UpdateToken()"> הוסף קבוצת Administrators (S-1-5-32-544)
                            </label>
                            <label class="flex items-center gap-1.5 cursor-pointer">
                                <input type="checkbox" id="sim3-token-owner" onchange="sim3UpdateToken()"> אליס היא הבעלים של הקובץ (Owner)
                            </label>
                        </div>
                    </div>
                </div>

                <div class="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700">
                    <span class="font-bold text-slate-300 block mb-2">זכויות גישה מבוקשות (Requested Access Mask):</span>
                    <div class="grid grid-cols-2 gap-2 mb-2">
                        <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="sim3-req-read" checked> Read (FILE_READ_DATA)</label>
                        <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim3-req-write" checked> Write (FILE_WRITE_DATA)</label>
                        <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim3-req-delete"> Delete (DELETE)</label>
                        <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sim3-req-writedac"> Write DAC (WRITE_DAC)</label>
                    </div>
                    <span class="text-[11px] text-slate-400 block">ה-SRM ידרוש צבירה מלאה של כל הזכויות הללו עד להשלמת הבדיקה.</span>
                </div>
            </div>

            <!-- Visual DACL Inspection & Step Execution -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                    <span class="text-slate-400 font-bold block mb-3">רשימת ה-DACL של הקובץ `financial_report.xlsx`:</span>
                    <div id="sim3-dacl-list" class="space-y-2 font-mono text-[11px]"></div>
                    <div class="flex gap-2 mt-4">
                        <button type="button" onclick="sim3RunAlgorithm()" class="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            הרץ את אלגוריתם ה-SRM (סריקת ACE טורית)
                        </button>
                    </div>
                </div>

                <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-inner">
                    <div>
                        <span class="text-slate-400 font-bold block mb-2">דוח הכרעת ה-SRM ויומן ה-SACL בזמן אמת:</span>
                        <div id="sim3-telemetry" class="p-3 bg-slate-900 rounded-xl border border-slate-700/80 text-slate-300 font-mono text-[11px] min-h-[140px] leading-relaxed">
                            לחץ על "הרץ את אלגוריתם ה-SRM" או בחר תרחיש כדי לצפות בצעדי ההכרעה.
                        </div>
                    </div>
                    <div id="sim3-final-badge" class="mt-3 p-2.5 rounded-xl text-center font-bold text-xs bg-slate-800 text-slate-400 border border-slate-700">
                        סטטוס: ממתין לבדיקה
                    </div>
                </div>
            </div>
        </div>

        <!-- ===================================================================== -->
        <!-- SIMULATION 5.4: Access Matrix, Capabilities & TOCTTOU Lab             -->
        <!-- ===================================================================== -->
        <div id="sim-wrapper-5-4" class="w-full bg-slate-900 rounded-3xl p-6 text-white border border-slate-700/80 shadow-2xl" dir="rtl">
            <!-- Header Bar -->
            <div class="flex flex-wrap items-center justify-between border-b border-slate-700/80 pb-4 mb-5 gap-3">
                <div>
                    <h4 class="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2.5">
                        <span>🗄️</span>
                        <span>מעבדת מטריצת הגישה, Capabilities, מירוצי תזמון TOCTTOU ושלילת זכויות</span>
                    </h4>
                    <p class="text-xs text-slate-300 mt-1">חקר מודל למפסון (חיתוך עמודות ACL מול שורות C-Lists), הדמיית מתקפת TOCTTOU על שמות קבצים, שלילת זכויות באינדירקציה (SWARD) ו-MAC קריפטוגרפי</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold shadow-xs">Matrix & C-List Engine</span>
                </div>
            </div>

            <!-- Preset Scenarios Bar (6 Rich Interactive Scenarios) -->
            <div class="mb-5 bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 shadow-lg">
                <span class="text-xs font-black text-amber-300 block mb-2.5 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>בחר תרחיש מעבדה מוגדר מראש:</span>
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    <button type="button" onclick="sim4Preset('acl_cols')" class="py-2 px-2 rounded-xl text-xs font-bold bg-blue-700/80 hover:bg-blue-600 text-white border border-blue-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🗄️ 1. פריסת ACL (עמודות)
                    </button>
                    <button type="button" onclick="sim4Preset('clist_rows')" class="py-2 px-2 rounded-xl text-xs font-bold bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🎟️ 2. פריסת C-List (שורות)
                    </button>
                    <button type="button" onclick="sim4Preset('tocttou_attack')" class="py-2 px-2 rounded-xl text-xs font-bold bg-rose-700/80 hover:bg-rose-600 text-white border border-rose-500/40 transition-all text-center cursor-pointer shadow-xs">
                        ⏱️ 3. מתקפת TOCTTOU
                    </button>
                    <button type="button" onclick="sim4Preset('tocttou_defense')" class="py-2 px-2 rounded-xl text-xs font-bold bg-cyan-700/80 hover:bg-cyan-600 text-white border border-cyan-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🛡️ 4. הגנת FD אטומית
                    </button>
                    <button type="button" onclick="sim4Preset('sward_revocation')" class="py-2 px-2 rounded-xl text-xs font-bold bg-purple-700/80 hover:bg-purple-600 text-white border border-purple-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔄 5. שלילה ב-SWARD
                    </button>
                    <button type="button" onclick="sim4Preset('crypto_cap')" class="py-2 px-2 rounded-xl text-xs font-bold bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🏷️ 6. אסימון MAC מוצפן
                    </button>
                </div>
            </div>

            <!-- View Switcher -->
            <div class="flex flex-wrap gap-2 mb-4 text-xs">
                <button type="button" id="sim4-btn-matrix" onclick="sim4SwitchView('matrix')" class="px-4 py-2 rounded-xl font-bold bg-emerald-600 text-white shadow-xs cursor-pointer transition-all">
                    1. מטריצת הגישה השלמה (חיתוך עמודות ושורות)
                </button>
                <button type="button" id="sim4-btn-tocttou" onclick="sim4SwitchView('tocttou')" class="px-4 py-2 rounded-xl font-bold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition-all">
                    2. מתקפת תזמון TOCTTOU ב-ACL והגנתה
                </button>
                <button type="button" id="sim4-btn-revoke" onclick="sim4SwitchView('revoke')" class="px-4 py-2 rounded-xl font-bold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition-all">
                    3. שלילת זכויות ב-Capabilities (SWARD ו-MAC)
                </button>
            </div>

            <!-- View 1: Matrix -->
            <div id="sim4-view-matrix" class="space-y-4 text-xs">
                <div class="overflow-x-auto bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                    <table class="w-full text-center border-collapse border border-slate-700 font-mono text-[11px]">
                        <thead>
                            <tr class="bg-slate-800 text-emerald-300">
                                <th class="p-2.5 border border-slate-700 font-sans">נושא \\ עצם</th>
                                <th id="sim4-col-f1" class="p-2.5 border border-slate-700 transition-all">File 1 (דו"ח)</th>
                                <th id="sim4-col-f2" class="p-2.5 border border-slate-700 transition-all">File 2 (משכורות)</th>
                                <th id="sim4-col-pr" class="p-2.5 border border-slate-700 transition-all">Printer 1</th>
                                <th id="sim4-col-d2" class="p-2.5 border border-slate-700 transition-all">Domain 2 (מפקח)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-800">
                            <tr id="sim4-row-alice" class="transition-all">
                                <td class="p-2.5 bg-slate-800 font-bold font-sans text-right">User Alice (Domain 1)</td>
                                <td class="p-2.5 bg-emerald-950/40 text-emerald-300 border border-slate-700">Read, Write</td>
                                <td class="p-2.5 bg-slate-900 text-slate-600 border border-slate-700">-</td>
                                <td class="p-2.5 bg-emerald-950/40 text-emerald-300 border border-slate-700">Print</td>
                                <td class="p-2.5 bg-blue-950/40 text-blue-300 border border-slate-700">Enter (SVC)</td>
                            </tr>
                            <tr id="sim4-row-bob" class="transition-all">
                                <td class="p-2.5 bg-slate-800 font-bold font-sans text-right">User Bob</td>
                                <td class="p-2.5 bg-emerald-950/40 text-emerald-300 border border-slate-700">Read</td>
                                <td class="p-2.5 bg-emerald-950/40 text-emerald-300 border border-slate-700">Read, Write</td>
                                <td class="p-2.5 bg-slate-900 text-slate-600 border border-slate-700">-</td>
                                <td class="p-2.5 bg-slate-900 text-slate-600 border border-slate-700">-</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="sim4-matrix-explanation" class="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700 text-slate-300 leading-relaxed">
                    💡 <strong>שים לב לחיתוך:</strong> חיתוך לפי עמודות מייצר <strong>רשימות בקרת גישה (ACL)</strong> המשויכות לכל קובץ בנפרד; חיתוך לפי שורות מייצר <strong>רשימות יכולות (Capability Lists)</strong> המשויכות לכל תהליך ככרטיסי כניסה.
                </div>
            </div>

            <!-- View 2: TOCTTOU -->
            <div id="sim4-view-tocttou" class="hidden space-y-4 text-xs">
                <div class="p-4.5 bg-slate-950 rounded-2xl border border-slate-800">
                    <h5 class="font-bold text-amber-400 text-sm mb-2">מירוץ התזמון (Race Condition) בבדיקת ACL ושמות קבצים:</h5>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        התוכנית בודקת הרשאות על שם הקובץ (<code class="font-mono text-cyan-300">access("/tmp/safe.txt", W_OK)</code>) ואחר כך פותחת אותו. בזמן שבין הבדיקה לשימוש, התוקף מחליף את הקובץ בקישור סמלי (Symlink)!
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-center">
                        <div id="sim4-step-1" class="p-3 rounded-xl bg-slate-900 border border-slate-700">
                            <span class="block font-bold text-emerald-400 mb-1">1. Check (בדיקה)</span>
                            <span class="text-slate-400 text-[11px]">access("/tmp/safe.txt", W_OK) &larr; אושר!</span>
                        </div>
                        <div id="sim4-step-2" class="p-3 rounded-xl bg-slate-900 border border-slate-700">
                            <span class="block font-bold text-rose-400 mb-1">2. Race Gap (החלפה)</span>
                            <span class="text-slate-400 text-[11px]">symlink /tmp/safe.txt &rarr; /etc/passwd!</span>
                        </div>
                        <div id="sim4-step-3" class="p-3 rounded-xl bg-slate-900 border border-slate-700">
                            <span class="block font-bold text-amber-400 mb-1">3. Use (שימוש)</span>
                            <span class="text-slate-400 text-[11px]">open("/tmp/safe.txt", O_WRONLY) בדריסה זדונית!</span>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button type="button" onclick="sim4RunTocttouDemo(false)" class="py-2 px-4 bg-amber-600 hover:bg-amber-500 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            הרץ הדמיית מתקפת TOCTTOU מלאה
                        </button>
                        <button type="button" onclick="sim4RunTocttouDemo(true)" class="py-2 px-4 bg-cyan-700 hover:bg-cyan-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            הרץ עם הגנת File Descriptor אטומי (O_NOFOLLOW / fstat)
                        </button>
                    </div>
                    <div id="sim4-tocttou-log" class="mt-3 p-3 bg-black rounded-xl font-mono text-[11px] text-slate-300 min-h-[75px] leading-relaxed border border-slate-800"></div>
                </div>
            </div>

            <!-- View 3: Revocation -->
            <div id="sim4-view-revoke" class="hidden space-y-4 text-xs">
                <div class="p-4.5 bg-slate-950 rounded-2xl border border-slate-800">
                    <h5 class="font-bold text-emerald-400 text-sm mb-2">שלילת זכויות באינדירקציה (ארכיטקטורת SWARD) ומניעת זיוף כרטיסים:</h5>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        במקום שכרטיס ה-Capability יצביע ישירות לקובץ, הוא מצביע אל <strong>אינדקס בטבלת הסגמנטים</strong> המרכזית. שלילת הגישה מתבצעת באיפוס מצביע יחיד.
                    </p>
                    <div class="flex flex-wrap items-center gap-3 mb-4">
                        <button type="button" onclick="sim4RevokeSward()" class="py-2 px-4 bg-rose-700 hover:bg-rose-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            מחק מצביע מטבלת הסגמנטים המרכזית (Revoke Access)
                        </button>
                        <button type="button" onclick="sim4ResetSward()" class="py-2 px-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-200 cursor-pointer transition-all">איפוס מצביע</button>
                        <button type="button" onclick="sim4TestCryptoTamper()" class="py-2 px-3.5 bg-amber-700 hover:bg-amber-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            בדוק זיוף כרטיס עם MAC קריפטוגרפי (Amoeba)
                        </button>
                    </div>
                    <div id="sim4-sward-diagram" class="p-4 bg-slate-900 rounded-xl border border-slate-700 text-slate-300 font-mono text-[11px] leading-relaxed">
                        תהליך A מחזיק כרטיס &rarr; [מצביע 0x4A] &rarr; טבלת סגמנטים &rarr; [קובץ FileX] (סטטוס: גישה פתוחה ✅)<br>
                        תהליך B מחזיק כרטיס &rarr; [מצביע 0x4A] &rarr; טבלת סגמנטים &rarr; [קובץ FileX] (סטטוס: גישה פתוחה ✅)
                    </div>
                </div>
            </div>
        </div>

        <!-- ===================================================================== -->
        <!-- SIMULATION 5.5: TPM Authenticated Boot & Thompson Trust Lab           -->
        <!-- ===================================================================== -->
        <div id="sim-wrapper-5-5" class="w-full bg-slate-900 rounded-3xl p-6 text-white border border-slate-700/80 shadow-2xl" dir="rtl">
            <!-- Header Bar -->
            <div class="flex flex-wrap items-center justify-between border-b border-slate-700/80 pb-4 mb-5 gap-3">
                <div>
                    <h4 class="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2.5">
                        <span>🛡️</span>
                        <span>מעבדת שרשרת האמון, שבב TPM ופרדוקס האמון של קן תומפסון (Trust & Boot Lab)</span>
                    </h4>
                    <p class="text-xs text-slate-300 mt-1">בחינת שרשרת עלייה מאומתת עם שבב TPM, זיהוי שינויי Rootkit ו-Evil Maid, והדמיית הזרקת דלת אחורית בקומפיילר עם הגנת DDC</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold shadow-xs">TCB & TPM Engine</span>
                </div>
            </div>

            <!-- Preset Scenarios Bar (6 Rich Interactive Scenarios) -->
            <div class="mb-5 bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 shadow-lg">
                <span class="text-xs font-black text-amber-300 block mb-2.5 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>בחר תרחיש אתחול ואמון להדמיה מיידית:</span>
                </span>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    <button type="button" onclick="sim5Preset('clean_boot')" class="py-2 px-2 rounded-xl text-xs font-bold bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🟢 1. עלייה נקייה (TPM OK)
                    </button>
                    <button type="button" onclick="sim5Preset('rootkit_halt')" class="py-2 px-2 rounded-xl text-xs font-bold bg-rose-700/80 hover:bg-rose-600 text-white border border-rose-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🚨 2. זיהוי Rootkit וחסימה
                    </button>
                    <button type="button" onclick="sim5Preset('evil_maid')" class="py-2 px-2 rounded-xl text-xs font-bold bg-purple-700/80 hover:bg-purple-600 text-white border border-purple-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔑 3. מתקפת Evil Maid
                    </button>
                    <button type="button" onclick="sim5Preset('thompson_login')" class="py-2 px-2 rounded-xl text-xs font-bold bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🕵️ 4. דלת אחורית ב-login
                    </button>
                    <button type="button" onclick="sim5Preset('thompson_quine')" class="py-2 px-2 rounded-xl text-xs font-bold bg-blue-700/80 hover:bg-blue-600 text-white border border-blue-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔁 5. שכפול עצמי בקומפיילר
                    </button>
                    <button type="button" onclick="sim5Preset('ddc_defense')" class="py-2 px-2 rounded-xl text-xs font-bold bg-cyan-700/80 hover:bg-cyan-600 text-white border border-cyan-500/40 transition-all text-center cursor-pointer shadow-xs">
                        🔬 6. הגנת DDC לחשיפת פער
                    </button>
                </div>
            </div>

            <!-- Lab Controls -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
                <!-- Experiment A: Authenticated Boot -->
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 shadow-inner">
                    <span class="font-bold text-emerald-400 block mb-2 text-sm">ניסוי 1: תהליך Authenticated Boot עם שבב TPM</span>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        בדוק את שרשרת האמון (Chain of Trust) משלב ה-ROM ועד לקרנל. ניתן לדמות שתילת Rootkit או שינוי Bootloader כדי לראות את שבב ה-TPM נועל את מפתח ההצפנה!
                    </p>
                    <div class="flex flex-wrap gap-2 mb-3">
                        <button type="button" onclick="sim5RunBoot('clean')" class="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">אתחול תקין (Clean)</button>
                        <button type="button" onclick="sim5RunBoot('rootkit')" class="py-2 px-3 bg-rose-700 hover:bg-rose-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">הזרקת Rootkit לקרנל</button>
                        <button type="button" onclick="sim5RunBoot('bootloader')" class="py-2 px-3 bg-purple-700 hover:bg-purple-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">שינוי Bootloader (Evil Maid)</button>
                    </div>
                    <div id="sim5-boot-chain" class="p-3.5 bg-black rounded-xl font-mono text-[11px] text-slate-300 min-h-[95px] leading-relaxed border border-slate-800">
                        לחץ על אחד מכפתורי האתחול כדי להתחיל בבדיקה.
                    </div>
                </div>

                <!-- Experiment B: Ken Thompson Backdoor & DDC -->
                <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 shadow-inner">
                    <span class="font-bold text-amber-400 block mb-2 text-sm">ניסוי 2: פרדוקס האמון של קן תומפסון (Reflections on Trusting Trust)</span>
                    <p class="text-slate-300 mb-3 leading-relaxed">
                        קוד המקור גלוי ונקי ב-100%, אך הקומפיילר הבינארי מזריק דלת אחורית לקוד ה-login ומשכפל את עצמו לקומפיילר הבא!
                    </p>
                    <div class="flex flex-wrap gap-2 mb-3">
                        <button type="button" onclick="sim5RunThompsonDemo('login')" class="py-2 px-3 bg-amber-600 hover:bg-amber-500 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            הידור login ובדיקת דלת אחורית
                        </button>
                        <button type="button" onclick="sim5RunThompsonDemo('ddc')" class="py-2 px-3 bg-cyan-700 hover:bg-cyan-600 rounded-xl text-white font-bold cursor-pointer transition-all shadow-xs">
                            הפעל Diverse Double-Compiling (DDC)
                        </button>
                    </div>
                    <div id="sim5-thompson-output" class="p-3.5 bg-black rounded-xl font-mono text-[11px] text-slate-300 min-h-[95px] leading-relaxed border border-slate-800">
                        המתן להרצת הניסוי של קן תומפסון.
                    </div>
                </div>
            </div>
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
                    <div class="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-black text-lg shadow-xs">🕹️</div>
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
            <!-- Modal Header -->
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
                <button onclick="closeQuestionsModal()"
                    class="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-2xl font-bold" title="סגור חלון">&times;</button>
            </div>

            <!-- Modal Sub-Tabs Switcher (Pill Design) -->
            <div class="px-6 pt-3 pb-3 bg-slate-50/80 border-b border-slate-200 flex justify-center shrink-0">
                <div class="flex p-1 bg-slate-200/80 rounded-2xl w-full max-w-md shadow-inner">
                    <button id="modal-tab-btn-open" onclick="switchModalTab('open')"
                        class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer">
                        <span>📝</span>
                        <span>שאלות פתוחות להעמקה</span>
                    </button>
                    <button id="modal-tab-btn-mcq" onclick="switchModalTab('mcq')"
                        class="flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>🎯</span>
                        <span>שאלות אמריקאיות</span>
                    </button>
                </div>
            </div>

            <!-- Modal Body Content -->
            <div class="flex-1 overflow-y-auto p-6 space-y-6 dark-scroll bg-slate-50/50">
                <!-- Open Questions Section -->
                <div id="modal-open-section" class="space-y-4 max-w-5xl mx-auto"></div>
                <!-- MCQ Section -->
                <div id="modal-mcq-section" class="space-y-6 max-w-5xl mx-auto hidden"></div>
            </div>
        </div>
    </div>

    <!-- ========================================================================= -->
    <!-- QUESTIONS REPO (Hidden data store holding all 25 Open + 25 MCQs)           -->
    <!-- ========================================================================= -->
    <div id="questions-repo" class="hidden" style="display: none;">
"""

# Write slice_modal_sims_head.html
with open(r"scratch\ch5\slice_modal_sims_head.html", "w", encoding="utf-8") as f:
    f.write(sims_head_content)
print("Successfully generated scratch/ch5/slice_modal_sims_head.html")
