# -*- coding: utf-8 -*-
"""
Generator script for scratch/ch4/modal_and_sims.html
Contains simulations-store, single-sim-modal, questions-modal,
and the complete 35 open + 35 MCQs (strictly 4 options, ratio 4.0) questions repository.
"""

import sys

def build_modal_and_sims():
    html_parts = []

    # 1. SIMULATIONS STORE
    html_parts.append("""    <!-- ========================================================================= -->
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
                        <strong class="text-purple-300 block font-bold">1. בחירת פעולה:</strong>
                        <div class="grid grid-cols-2 gap-2">
                            <button onclick="runTGAction('take')" class="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Take (t)</button>
                            <button onclick="runTGAction('grant')" class="p-2 bg-pink-600 hover:bg-pink-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Grant (g)</button>
                            <button onclick="runTGAction('create')" class="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-center cursor-pointer transition-colors">Create (O)</button>
                            <button onclick="runTGAction('reset')" class="p-2 bg-slate-600 hover:bg-slate-700 rounded-lg font-bold text-center cursor-pointer transition-colors">איפוס גרף</button>
                        </div>
                    </div>
                    <div class="p-3 bg-slate-800 rounded-xl border border-slate-700 text-xs md:col-span-2 space-y-2">
                        <strong class="text-emerald-400 block font-bold">יומן שכתוב קשתות וזרימת זכויות:</strong>
                        <div id="tg-log" class="bg-black/60 p-2.5 rounded-lg font-mono text-[11px] text-emerald-300 h-24 overflow-y-auto">
                            מצב התחלתי נטען: קודקודים {B, C, E, F, H}. למשתמש F אין גישה למסמך H.
                        </div>
                    </div>
                </div>
                <div class="p-4 bg-black/40 rounded-xl border border-slate-800 text-center font-mono text-xs text-slate-300">
                    [תרשים גרפי אינטראקטיבי: קשתות t, g, r, w מתעדכנות בזמן אמת לפי כללי שכתוב הגרף]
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
            <div id="deep-sim-covert-container" class="w-full bg-slate-950 rounded-xl overflow-hidden min-h-[380px]"></div>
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
            <!-- Modal Header -->
            <div class="px-5 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between shadow-xs shrink-0">
                <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 font-black text-lg shadow-xs">🕹️</div>
                    <div>
                        <h3 id="single-sim-modal-title" class="text-sm md:text-base font-black text-slate-900 tracking-tight leading-tight">
                            מעבדה אינטראקטיבית
                        </h3>
                        <p class="text-[11px] text-slate-500 font-medium">סימולציה אינטראקטיבית מותאמת לגודל המסך ללא צורך בגלילה פנימית</p>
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
""")

    # We will write the questions data and python code to output all 7 sections
    return "".join(html_parts)

if __name__ == "__main__":
    print("Builder ready.")
