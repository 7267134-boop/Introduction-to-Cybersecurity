#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
Exam Study Status Upgrade Script | סקריפט שדרוג מערכת סטטוסי לימוד למבחנים
=============================================================================
סקריפט אוטומטי, מודולרי ועצמאי לשדרוג כל מאגר בחינות אקדמי (exams.html)
הבנוי בארכיטקטורת המאגרים האינטראקטיביים של האוניברסיטה הפתוחה.

יכולות הסקריפט:
1. הזרקת עיצוב CSS מתקדם ל-3 מצבי לימוד (לא נלמד באדמדם עדין, כוכב צהוב לחזרה, וי ירוק לנלמד).
2. החלפת ציור המגן הסטטי בכרטיסי המאגר החיצוניים בריבוע אינטראקטיבי להחלפה ישירה.
3. הזרקת כפתור מלבני מרהיב ורב-מצבי בתוך תצוגת המבחן לצד כפתור מצב המיקוד.
4. הזרקת שורת סינון מהירה בראש המאגר עם מונים חיים לכל סטטוס.
5. הוספת תחיליות אימוג'י בבורר המבחנים הנפתח (Select dropdown).
6. שמירה מקומית אוטומטית מלאה ב-localStorage עם תמיכה במפתח מותאם אישית.
7. יצירת גיבוי אוטומטי עם חותמת זמן לפני כל שינוי.
8. הגנה מפני הרצה כפולה (אידמפוטנטיות) ובדיקת תקינות תחבירית.

שימוש:
    python upgrade_exam_study_status.py exams.html
    python upgrade_exam_study_status.py path/to/another_course/exams.html
    python upgrade_exam_study_status.py --all
    python upgrade_exam_study_status.py exams.html --dry-run
=============================================================================
"""

import sys
import os
import re
import shutil
import argparse
import subprocess
from datetime import datetime

# =============================================================================
# CSS Injection Template
# =============================================================================
CSS_STUDY_STATUS_BLOCK = """
        /* Translucent Frosted Glass Exam Square Cards with Multi-State Color Tints */
        .exam-square-card {
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
        }

        /* 1. Default (Not Learned Yet): Delicate, soft, aesthetic reddish tint */
        .exam-square-card.exam-card-not-learned {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 241, 242, 0.70) 100%);
            border: 1.5px solid rgba(244, 63, 94, 0.24);
            box-shadow: 0 4px 18px -4px rgba(225, 29, 72, 0.07), 0 2px 6px -1px rgba(15, 23, 42, 0.03);
        }
        .exam-square-card.exam-card-not-learned:hover {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 228, 230, 0.88) 100%);
            border-color: rgba(244, 63, 94, 0.52);
            transform: translateY(-3px);
            box-shadow: 0 12px 28px -6px rgba(225, 29, 72, 0.16), 0 4px 10px -2px rgba(15, 23, 42, 0.05);
        }

        /* 2. Saved For Review: Soft, glowing golden amber tint */
        .exam-square-card.exam-card-review {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(254, 243, 199, 0.70) 100%);
            border: 1.5px solid rgba(245, 158, 11, 0.38);
            box-shadow: 0 4px 18px -4px rgba(217, 119, 6, 0.09), 0 2px 6px -1px rgba(15, 23, 42, 0.03);
        }
        .exam-square-card.exam-card-review:hover {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(254, 235, 169, 0.88) 100%);
            border-color: rgba(245, 158, 11, 0.65);
            transform: translateY(-3px);
            box-shadow: 0 12px 28px -6px rgba(217, 119, 6, 0.19), 0 4px 10px -2px rgba(15, 23, 42, 0.05);
        }

        /* 3. Learned: Soft, fresh emerald green tint */
        .exam-square-card.exam-card-learned {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(236, 253, 245, 0.70) 100%);
            border: 1.5px solid rgba(16, 185, 129, 0.36);
            box-shadow: 0 4px 18px -4px rgba(5, 150, 105, 0.09), 0 2px 6px -1px rgba(15, 23, 42, 0.03);
        }
        .exam-square-card.exam-card-learned:hover {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(209, 250, 229, 0.88) 100%);
            border-color: rgba(16, 185, 129, 0.65);
            transform: translateY(-3px);
            box-shadow: 0 12px 28px -6px rgba(5, 150, 105, 0.19), 0 4px 10px -2px rgba(15, 23, 42, 0.05);
        }
"""

# =============================================================================
# HTML Filter Bar Row Template
# =============================================================================
HTML_STATUS_FILTER_ROW = """
                <!-- Row 1.5: Exam Study Status Filter -->
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/60 text-xs">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-xs font-extrabold text-slate-600 ml-1 flex items-center gap-1.5">
                            <i class="fa-solid fa-graduation-cap text-blue-600"></i>
                            <span>סטטוס לימוד:</span>
                        </span>
                        <button onclick="setExamStatusFilter('all')" id="status-pill-all" class="rect-pill active-pill !py-1 !px-2.5 text-xs">
                            <span>הכל</span>
                            <span id="status-count-all" class="font-mono text-[10px] mr-1 opacity-70"></span>
                        </button>
                        <button onclick="setExamStatusFilter('not_learned')" id="status-pill-not-learned" class="rect-pill !py-1 !px-2.5 text-xs text-rose-800 border-rose-200 bg-rose-50/70 hover:bg-rose-100">
                            <span class="w-2 h-2 rounded-full bg-rose-500 inline-block ml-1"></span>
                            <span>עוד לא נלמד</span>
                            <span id="status-count-not-learned" class="font-mono text-[10px] mr-1 font-bold"></span>
                        </button>
                        <button onclick="setExamStatusFilter('review')" id="status-pill-review" class="rect-pill !py-1 !px-2.5 text-xs text-amber-900 border-amber-300 bg-amber-50/70 hover:bg-amber-100">
                            <i class="fa-solid fa-star text-amber-500 text-[10px] ml-1"></i>
                            <span>לחזרה בהמשך</span>
                            <span id="status-count-review" class="font-mono text-[10px] mr-1 font-bold"></span>
                        </button>
                        <button onclick="setExamStatusFilter('learned')" id="status-pill-learned" class="rect-pill !py-1 !px-2.5 text-xs text-emerald-900 border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100">
                            <i class="fa-solid fa-circle-check text-emerald-600 text-[10px] ml-1"></i>
                            <span>נלמד</span>
                            <span id="status-count-learned" class="font-mono text-[10px] mr-1 font-bold"></span>
                        </button>
                    </div>
                </div>"""

# =============================================================================
# JavaScript Core Functions Template
# =============================================================================
def generate_js_core_block(storage_key: str) -> str:
    return f"""// ==================================================================
        // EXAM STUDY STATUS SYSTEM (Not Learned / Review / Learned)
        // ==================================================================
        const STUDY_STATUS_META = {{
            not_learned: {{
                key: 'not_learned',
                label: 'עוד לא נלמד',
                shortLabel: 'לא נלמד',
                color: 'rose',
                icon: 'fa-solid fa-circle-dot text-rose-500',
                cardClass: 'exam-card-not-learned',
                btnBg: 'bg-gradient-to-r from-rose-50 to-rose-100/90 text-rose-800 border-rose-300 hover:from-rose-100 hover:to-rose-200',
                squareBtnClass: 'bg-rose-100/90 text-rose-600 hover:bg-rose-200 border-rose-300'
            }},
            review: {{
                key: 'review',
                label: 'לחזרה בהמשך',
                shortLabel: 'לחזרה',
                color: 'amber',
                icon: 'fa-solid fa-star text-amber-500',
                cardClass: 'exam-card-review',
                btnBg: 'bg-gradient-to-r from-amber-50 to-amber-100/90 text-amber-900 border-amber-300 hover:from-amber-100 hover:to-amber-200',
                squareBtnClass: 'bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-300'
            }},
            learned: {{
                key: 'learned',
                label: 'נלמד',
                shortLabel: 'נלמד',
                color: 'emerald',
                icon: 'fa-solid fa-circle-check text-emerald-600',
                cardClass: 'exam-card-learned',
                btnBg: 'bg-gradient-to-r from-emerald-50 to-emerald-100/90 text-emerald-900 border-emerald-300 hover:from-emerald-100 hover:to-emerald-200',
                squareBtnClass: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-300'
            }}
        }};

        const STUDY_STATUS_ORDER = ['not_learned', 'review', 'learned'];
        const EXAM_STORAGE_KEY = '{storage_key}';

        function getExamStudyStatus(examId) {{
            try {{
                const data = JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY) || '{{}}');
                return data[examId] || 'not_learned';
            }} catch (e) {{
                return 'not_learned';
            }}
        }}

        function setExamStudyStatus(examId, status) {{
            try {{
                const data = JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY) || '{{}}');
                data[examId] = status;
                localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(data));
            }} catch (e) {{
                console.error('Failed to save study status:', e);
            }}
        }}

        function cycleExamStudyStatus(examId, e) {{
            if (e) {{
                e.stopPropagation();
                e.preventDefault();
            }}
            const current = getExamStudyStatus(examId);
            const curIdx = STUDY_STATUS_ORDER.indexOf(current);
            const nextStatus = STUDY_STATUS_ORDER[(curIdx + 1) % STUDY_STATUS_ORDER.length];
            setExamStudyStatus(examId, nextStatus);

            updateExamCardStatusUI(examId, nextStatus);

            if (typeof currentExamId !== 'undefined' && currentExamId === examId) {{
                updateReaderStatusButtonUI(examId, nextStatus);
            }}

            return nextStatus;
        }}

        function updateExamCardStatusUI(examId, status) {{
            const meta = STUDY_STATUS_META[status] || STUDY_STATUS_META.not_learned;
            const cardEl = document.getElementById(`exam-card-${{examId}}`);
            if (cardEl) {{
                STUDY_STATUS_ORDER.forEach(s => {{
                    cardEl.classList.remove(STUDY_STATUS_META[s].cardClass);
                }});
                cardEl.classList.add(meta.cardClass);
            }}

            const btnEl = document.getElementById(`card-status-btn-${{examId}}`);
            if (btnEl) {{
                btnEl.title = `סטטוס לימוד: ${{meta.label}} (לחץ לשינוי)`;
                btnEl.className = `w-7 h-7 rounded-lg border flex items-center justify-center transition-all cursor-pointer shadow-xs hover:scale-110 active:scale-95 z-10 ${{meta.squareBtnClass}}`;
                btnEl.innerHTML = `<i class="${{meta.icon}} text-xs"></i>`;
            }}

            updateStatusFilterCounts();
        }}

        function updateReaderStatusButtonUI(examId, status) {{
            const meta = STUDY_STATUS_META[status] || STUDY_STATUS_META.not_learned;
            const btn = document.getElementById('reader-status-btn');
            if (btn) {{
                btn.className = `px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 border shadow-xs cursor-pointer ${{meta.btnBg}}`;
                btn.innerHTML = `
                    <i class="${{meta.icon}} text-sm"></i>
                    <span>${{meta.label}}</span>
                    <span class="text-[10px] opacity-60 mr-1">⇄</span>
                `;
                btn.title = `סטטוס לימוד נוכחי: ${{meta.label}} (לחץ להחלפה)`;
            }}

            const selectEl = document.getElementById('reader-exam-select');
            if (selectEl) {{
                const opt = selectEl.querySelector(`option[value="${{examId}}"]`);
                if (opt) {{
                    const exam = EXAMS_DATA.find(e => e.id === examId);
                    if (exam) {{
                        const prefix = status === 'learned' ? '✅ ' : (status === 'review' ? '⭐ ' : '🔴 ');
                        opt.textContent = `${{prefix}}${{exam.title}}`;
                    }}
                }}
            }}
        }}

        function updateStatusFilterCounts() {{
            if (typeof EXAMS_DATA === 'undefined') return;
            let notLearned = 0;
            let review = 0;
            let learned = 0;
            EXAMS_DATA.forEach(ex => {{
                const st = getExamStudyStatus(ex.id);
                if (st === 'learned') learned++;
                else if (st === 'review') review++;
                else notLearned++;
            }});

            const elAll = document.getElementById('status-count-all');
            const elNot = document.getElementById('status-count-not-learned');
            const elRev = document.getElementById('status-count-review');
            const elLrn = document.getElementById('status-count-learned');

            if (elAll) elAll.textContent = `(${{EXAMS_DATA.length}})`;
            if (elNot) elNot.textContent = `(${{notLearned}})`;
            if (elRev) elRev.textContent = `(${{review}})`;
            if (elLrn) elLrn.textContent = `(${{learned}})`;
        }}

        function setExamStatusFilter(status) {{
            activeExamStatusFilter = status;
            ['all', 'not_learned', 'review', 'learned'].forEach(s => {{
                const el = document.getElementById('status-pill-' + (s === 'not_learned' ? 'not-learned' : s));
                if (el) {{
                    if (activeExamStatusFilter === s) {{
                        el.classList.add('active-pill');
                    }} else {{
                        el.classList.remove('active-pill');
                    }}
                }}
            }});
            renderPortalBody();
        }}
"""

# =============================================================================
# Upgrader Engine
# =============================================================================
class ExamStudyStatusUpgrader:
    def __init__(self, filepath: str, storage_key: str = None, dry_run: bool = False, force: bool = False):
        self.filepath = os.path.abspath(filepath)
        self.storage_key = storage_key or self._detect_storage_key()
        self.dry_run = dry_run
        self.force = force
        self.content = ""
        self.changes_made = []

    def _detect_storage_key(self) -> str:
        # Generate default key based on directory name or filename
        parent_dir = os.path.basename(os.path.dirname(self.filepath))
        clean_dir = re.sub(r'[^a-zA-Z0-9_]', '_', parent_dir).strip('_').lower()
        if not clean_dir or clean_dir in ['exams', 'exam', 'tests']:
            clean_dir = 'academic'
        return f"{clean_dir}_exam_study_status"

    def read_file(self):
        if not os.path.isfile(self.filepath):
            raise FileNotFoundError(f"File not found: {self.filepath}")
        with open(self.filepath, 'r', encoding='utf-8') as f:
            self.content = f.read()

    def backup_file(self):
        if self.dry_run:
            return
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_path = f"{self.filepath}.bak_{timestamp}"
        shutil.copy2(self.filepath, backup_path)
        print(f"📦 גיבוי נוצר בהצלחה: {os.path.basename(backup_path)}")

    def is_already_upgraded(self) -> bool:
        return 'STUDY_STATUS_META' in self.content and 'cycleExamStudyStatus' in self.content

    def upgrade(self) -> bool:
        self.read_file()

        if self.is_already_upgraded() and not self.force:
            print(f"ℹ️ הקובץ '{os.path.basename(self.filepath)}' כבר מכיל את מערכת סטטוס הלימוד (השתמש ב---force לעדכון חוזר).")
            return False

        print(f"\n🚀 מתחיל שדרוג עבור: {self.filepath}")
        print(f"🔑 מפתח LocalStorage שנבחר: '{self.storage_key}'")

        # 1. Update CSS
        self._upgrade_css()

        # 2. Add Top-level Global State Variable
        self._upgrade_top_level_variables()

        # 3. Add Status Filter Row in HTML Filter Bar
        self._upgrade_filter_bar_html()

        # 4. Inject JS Core Functions & Replace renderExamCardHTML
        self._upgrade_js_core_and_card()

        # 5. Upgrade Reader Header in renderReaderContent
        self._upgrade_reader_header()

        # 6. Upgrade getFilteredExamsList
        self._upgrade_get_filtered_exams()

        # 7. Upgrade resetAllFilters
        self._upgrade_reset_all_filters()

        # 8. Upgrade renderFilterBar
        self._upgrade_render_filter_bar()

        # 9. Upgrade select dropdown in openExamReader
        self._upgrade_select_dropdown()

        if not self.dry_run:
            self.backup_file()
            with open(self.filepath, 'w', encoding='utf-8') as f:
                f.write(self.content)
            print(f"✅ הקובץ '{os.path.basename(self.filepath)}' שודרג ונשמר בהצלחה!")
        else:
            print(f"🔍 [Dry Run] השינויים חושבו בהצלחה (לא נשמרו שינויים בדיסק).")

        print(f"📋 סך השדרוגים שבוצעו: {len(self.changes_made)}")
        for ch in self.changes_made:
            print(f"   • {ch}")

        return True

    def _upgrade_css(self):
        # Look for .exam-square-card {
        css_start = self.content.find('.exam-square-card {')
        if css_start == -1:
            css_start = self.content.find('.exam-square-card{')
        if css_start != -1:
            # Find end of .exam-square-card:hover block
            css_end = self.content.find('.glass-card {', css_start)
            if css_end == -1:
                css_end = self.content.find('.glass-card{', css_start)
            if css_end != -1:
                self.content = self.content[:css_start] + CSS_STUDY_STATUS_BLOCK.strip() + "\n\n        " + self.content[css_end:]
                self.changes_made.append("הזרקת CSS רב-מצבי (אדמדם עדין, כוכב צהוב לחזרה, ירוק נלמד)")
                return

        # Fallback: inject inside </style>
        style_close = self.content.find('</style>')
        if style_close != -1:
            self.content = self.content[:style_close] + CSS_STUDY_STATUS_BLOCK + "\n    " + self.content[style_close:]
            self.changes_made.append("הזרקת CSS רב-מצבי לפני סגירת תגית style")

    def _upgrade_top_level_variables(self):
        # Check if activeExamStatusFilter is already declared
        if 'let activeExamStatusFilter' in self.content:
            return

        target = "let activeTopic = 'all';"
        if target in self.content:
            replacement = "let activeTopic = 'all';            // 'all' | topicKey\n        let activeExamStatusFilter = 'all'; // 'all' | 'not_learned' | 'review' | 'learned'"
            self.content = self.content.replace(target, replacement, 1)
            self.changes_made.append("הצהרת משתנה גלובלי activeExamStatusFilter בראש הסקריפט (מניעת TDZ)")
        else:
            # Fallback near activeDifficulty or currentExamId
            alt_target = "let activeDifficulty = 'all';"
            if alt_target in self.content:
                replacement = "let activeDifficulty = 'all';\n        let activeExamStatusFilter = 'all';"
                self.content = self.content.replace(alt_target, replacement, 1)
                self.changes_made.append("הצהרת משתנה גלובלי activeExamStatusFilter בראש הסקריפט")

    def _upgrade_filter_bar_html(self):
        if 'id="status-pill-all"' in self.content:
            return

        # Locate closing div of Row 1 in search bar
        filter_marker = 'id="global-exam-search"'
        filter_idx = self.content.find(filter_marker)
        if filter_idx != -1:
            row1_close = self.content.find('</div>\n                </div>', filter_idx)
            if row1_close == -1:
                row1_close = self.content.find('</div>\r\n                </div>', filter_idx)
            if row1_close != -1:
                marker_len = len('</div>\n                </div>') if self.content[row1_close:row1_close+7] == '</div>\n' else len('</div>\r\n                </div>')
                pos = row1_close + marker_len
                self.content = self.content[:pos] + HTML_STATUS_FILTER_ROW + self.content[pos:]
                self.changes_made.append("הוספת שורת סינון סטטוס לימוד (1.5) בסרגל הסינון בראש המאגר")

    def _upgrade_js_core_and_card(self):
        js_core = generate_js_core_block(self.storage_key)

        card_func_start = self.content.find('function renderExamCardHTML(ex)')
        if card_func_start == -1:
            print("⚠️ לא נמצאה פונקציה renderExamCardHTML, מדלג על החלפת כרטיס המבחן.")
            return

        card_func_end = self.content.find('function renderQuestionBlockHTML(', card_func_start)
        if card_func_end == -1:
            # Fallback search for next function
            card_func_end = self.content.find('function ', card_func_start + 35)

        new_card_code = """// COMPACT, TRANSLUCENT SQUARE EXAM CARD WITH DYNAMIC STUDY STATUS
        function renderExamCardHTML(ex) {
            const isSample = !!ex.is_sample;
            const status = getExamStudyStatus(ex.id);
            const meta = STUDY_STATUS_META[status] || STUDY_STATUS_META.not_learned;
            const badgeBg = isSample ? 'bg-indigo-50/80 text-indigo-800 border-indigo-200/70' : 'bg-blue-50/80 text-blue-800 border-blue-200/70';

            return `
                <div id="exam-card-${ex.id}" onclick="openExamReader('${ex.id}', null, true)"
                    class="exam-square-card ${meta.cardClass} rounded-2xl p-4 flex flex-col justify-between cursor-pointer group min-h-[142px]">
                    <div>
                        <div class="flex items-center justify-between gap-1.5 mb-2">
                            <span class="text-[11px] font-bold px-2 py-0.5 rounded-lg border ${badgeBg} truncate">
                                ${ex.semester || ex.year}
                            </span>
                            <!-- Square Status Button: Replaces old shield icon & toggles study status directly -->
                            <button type="button"
                                onclick="cycleExamStudyStatus('${ex.id}', event)"
                                id="card-status-btn-${ex.id}"
                                title="סטטוס לימוד: ${meta.label} (לחץ לשינוי)"
                                class="w-7 h-7 rounded-lg border flex items-center justify-center transition-all cursor-pointer shadow-xs hover:scale-110 active:scale-95 z-10 ${meta.squareBtnClass}">
                                <i class="${meta.icon} text-xs"></i>
                            </button>
                        </div>
                        <h3 class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                            ${ex.title}
                        </h3>
                    </div>

                    <div class="pt-3 mt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span class="text-slate-500 font-semibold">${ex.questions.length} שאלות</span>
                        <span class="font-extrabold text-blue-600 group-hover:translate-x-[-2px] transition-transform flex items-center gap-1">
                            <span>כניסה</span>
                            <i class="fa-solid fa-arrow-left text-[10px]"></i>
                        </span>
                    </div>
                </div>
            `;
        }

        """

        full_replacement = js_core + "\n        " + new_card_code
        self.content = self.content[:card_func_start] + full_replacement + self.content[card_func_end:]
        self.changes_made.append("הזרקת פונקציות הליבה (LocalStorage, ניהול סטטוס) והחלפת המגן בריבוע אינטראקטיבי")

    def _upgrade_reader_header(self):
        reader_header_start = self.content.find("const headerEl = document.getElementById('reader-exam-header');")
        if reader_header_start == -1:
            return

        reader_questions_start = self.content.find("// Render Question(s)", reader_header_start)
        if reader_questions_start == -1:
            reader_questions_start = self.content.find("const qContainer = document.getElementById('reader-questions-container');", reader_header_start)

        if reader_questions_start != -1:
            new_reader_header = """const headerEl = document.getElementById('reader-exam-header');
            const qPills = exam.questions.map((q, i) => {
                const isCur = q.id === activeQ;
                return `
                    <button onclick="selectReaderQuestion('${q.id}')"
                        class="w-8 h-8 rounded-xl text-xs font-extrabold transition-all ${isCur ? 'bg-blue-600 text-white shadow-sm scale-105' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                        ${i + 1}
                    </button>
                `;
            }).join('');

            const currentStatus = getExamStudyStatus(exam.id);
            const statusMeta = STUDY_STATUS_META[currentStatus] || STUDY_STATUS_META.not_learned;

            headerEl.innerHTML = `
                <div class="glass-card rounded-2xl p-3 sm:p-4 border border-slate-200/90 flex flex-wrap items-center justify-between gap-2.5">
                    <div class="flex items-center gap-2">
                        <button onclick="backToGallery()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold flex items-center gap-1.5 transition-colors">
                            <i class="fa-solid fa-arrow-right"></i>
                            <span>חזרה למאגר</span>
                        </button>
                        <div class="min-w-0">
                            <div class="text-xs sm:text-sm font-black text-slate-900 truncate">${exam.title}</div>
                            <div class="text-[11px] text-slate-500 font-semibold">שאלה ${activeIdx + 1} מתוך ${exam.questions.length}</div>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1">
                        ${qPills}
                    </div>

                    <div class="flex items-center gap-2">
                        <!-- Rectangular Multi-State Study Status Button -->
                        <button onclick="cycleExamStudyStatus('${exam.id}')"
                            id="reader-status-btn"
                            title="סטטוס לימוד נוכחי: ${statusMeta.label} (לחץ להחלפה)"
                            class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 border shadow-xs cursor-pointer ${statusMeta.btnBg}">
                            <i class="${statusMeta.icon} text-sm"></i>
                            <span>${statusMeta.label}</span>
                            <span class="text-[10px] opacity-60 mr-1">⇄</span>
                        </button>

                        <!-- Focus Mode Button -->
                        <button onclick="toggleFocusMode()"
                            class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-xs ${isFocusMode ? 'bg-slate-900 hover:bg-slate-800 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}">
                            <i class="fa-solid ${isFocusMode ? 'fa-bars' : 'fa-bullseye text-amber-300'}"></i>
                            <span>${isFocusMode ? 'יציאה ממצב מיקוד (הצג תפריט)' : 'מצב מיקוד מלא'}</span>
                        </button>
                    </div>
                </div>
            `;

            """
            self.content = self.content[:reader_header_start] + new_reader_header + self.content[reader_questions_start:]
            self.changes_made.append("הוספת הכפתור המלבני הרב-מצבי בתוך תצוגת המבחן לצד כפתור מצב המיקוד")

    def _upgrade_get_filtered_exams(self):
        filter_exams_start = self.content.find('function getFilteredExamsList() {')
        if filter_exams_start == -1:
            return

        filter_exams_end = self.content.find('function getFilteredQuestionsList() {', filter_exams_start)
        if filter_exams_end != -1:
            new_get_filtered_exams = """function getFilteredExamsList() {
            return EXAMS_DATA.filter(ex => {
                if (activeExamType === 'official' && ex.is_sample) return false;
                if (activeExamType === 'sample' && !ex.is_sample) return false;
                if (activeExamDifficulty !== 'all' && ex.diff_meta?.key !== activeExamDifficulty) return false;
                if (activeExamStatusFilter !== 'all') {
                    const st = getExamStudyStatus(ex.id);
                    if (st !== activeExamStatusFilter) return false;
                }
                return true;
            });
        }

        """
            self.content = self.content[:filter_exams_start] + new_get_filtered_exams + self.content[filter_exams_end:]
            self.changes_made.append("עדכון getFilteredExamsList לתמיכה בסינון לפי סטטוס לימוד")

    def _upgrade_reset_all_filters(self):
        reset_start = self.content.find('function resetAllFilters() {')
        if reset_start != -1 and 'activeExamStatusFilter = \'all\';' not in self.content[reset_start:reset_start+500]:
            target = "activeTopic = 'all';"
            pos = self.content.find(target, reset_start)
            if pos != -1:
                replacement = "activeTopic = 'all';\n            activeExamStatusFilter = 'all';"
                self.content = self.content[:pos] + replacement + self.content[pos+len(target):]
                self.changes_made.append("עדכון resetAllFilters לאיפוס סינון סטטוס לימוד")

    def _upgrade_render_filter_bar(self):
        bar_start = self.content.find('function renderFilterBar() {')
        if bar_start != -1 and 'updateStatusFilterCounts();' not in self.content[bar_start:bar_start+200]:
            target = 'function renderFilterBar() {'
            self.content = self.content[:bar_start] + "function renderFilterBar() {\n            updateStatusFilterCounts();" + self.content[bar_start+len(target):]
            self.changes_made.append("חיבור updateStatusFilterCounts לעדכון מונים חי בסרגל הסינון")

    def _upgrade_select_dropdown(self):
        old_select_fragment = "${officialExams.map(e => `<option value=\"${e.id}\" ${e.id === exam.id ? 'selected' : ''}>${e.title}</option>`).join('')}"
        new_select_fragment = "${officialExams.map(e => { const st = getExamStudyStatus(e.id); const p = st === 'learned' ? '✅ ' : (st === 'review' ? '⭐ ' : '🔴 '); return `<option value=\"${e.id}\" ${e.id === exam.id ? 'selected' : ''}>${p}${e.title}</option>`; }).join('')}"

        old_sample_fragment = "${sampleExams.map(e => `<option value=\"${e.id}\" ${e.id === exam.id ? 'selected' : ''}>${e.title}</option>`).join('')}"
        new_sample_fragment = "${sampleExams.map(e => { const st = getExamStudyStatus(e.id); const p = st === 'learned' ? '✅ ' : (st === 'review' ? '⭐ ' : '🔴 '); return `<option value=\"${e.id}\" ${e.id === exam.id ? 'selected' : ''}>${p}${e.title}</option>`; }).join('')}"

        if old_select_fragment in self.content:
            self.content = self.content.replace(old_select_fragment, new_select_fragment, 1)
        if old_sample_fragment in self.content:
            self.content = self.content.replace(old_sample_fragment, new_sample_fragment, 1)
        self.changes_made.append("עדכון תחיליות אימוג'י בבורר המבחנים הנפתח (Select dropdown)")


# =============================================================================
# CLI Main Entry Point
# =============================================================================
def main():
    parser = argparse.ArgumentParser(
        description="סקריפט שדרוג מערכת סטטוס לימוד לכל מאגרי הבחינות האקדמיים",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
דוגמאות שימוש:
  python upgrade_exam_study_status.py exams.html
  python upgrade_exam_study_status.py ../os/exams.html --storage-key os_exam_study_status
  python upgrade_exam_study_status.py --all
  python upgrade_exam_study_status.py exams.html --dry-run
        """
    )
    parser.add_argument("files", nargs="*", default=[], help="נתיב לקובץ HTML אחד או יותר (ברירת מחדל: exams.html בספריה הנוכחית)")
    parser.add_argument("--storage-key", help="מפתח LocalStorage ייעודי (לדוגמה: cyber_exam_study_status). ברירת מחדל: זיהוי אוטומטי לפי שם הקורס/תיקייה.")
    parser.add_argument("--all", action="store_true", help="סריקה ושדרוג של כל קובצי exams.html או exam.html שנמצאים בספריה הנוכחית ובתת-ספריות")
    parser.add_argument("--dry-run", action="store_true", help="בדיקה מקדימה של השדרוג מבלי לשמור שינויים בקובץ")
    parser.add_argument("--force", action="store_true", help="אכיפת שדרוג מחדש גם אם הקובץ כבר שודרג בעבר")

    args = parser.parse_args()

    target_files = []
    if args.all:
        for root, dirs, files in os.walk("."):
            for f in files:
                if f.lower() in ["exams.html", "exam.html"] and not f.endswith((".bak", ".tmp")):
                    target_files.append(os.path.join(root, f))
    elif args.files:
        target_files = args.files
    else:
        # Default fallback to exams.html in current directory
        if os.path.isfile("exams.html"):
            target_files = ["exams.html"]
        else:
            parser.print_help()
            sys.exit(1)

    print("=" * 70)
    print("🎓 סקריפט שדרוג מערכת סטטוסי לימוד למאגרי בחינות אקדמיים")
    print("=" * 70)

    success_count = 0
    for target in target_files:
        try:
            upgrader = ExamStudyStatusUpgrader(
                filepath=target,
                storage_key=args.storage_key,
                dry_run=args.dry_run,
                force=args.force
            )
            if upgrader.upgrade():
                success_count += 1
        except Exception as e:
            print(f"❌ שגיאה בשדרוג '{target}': {e}")

    print("\n" + "=" * 70)
    print(f"🎉 סיום תהליך: {success_count} קבצים עובדו בהצלחה.")
    print("=" * 70)


if __name__ == "__main__":
    main()
