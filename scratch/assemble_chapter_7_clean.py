# -*- coding: utf-8 -*-
import os
import re

base_dir = r"c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום"

with open(os.path.join(base_dir, "chapter_7.html"), "r", encoding="utf-8") as f:
    full_html = f.read()

# 1. Extract head + sidebar + opening of main (up to <div class="max-w-6xl mx-auto p-8 lg:p-12 pb-32">)
main_open_marker = '<div class="max-w-6xl mx-auto p-8 lg:p-12 pb-32">'
idx_main_open = full_html.find(main_open_marker)
if idx_main_open == -1:
    raise ValueError("Could not find main_open_marker in chapter_7.html")

header_part = full_html[:idx_main_open + len(main_open_marker)]

# 2. Read the 5 refined tabs from scratch/ch7/
tabs = []
for i in range(1, 6):
    tab_path = os.path.join(base_dir, f"scratch\\ch7\\tab{i}.html")
    with open(tab_path, "r", encoding="utf-8") as f:
        tabs.append(f.read().strip())

# 3. Read questions_repo.html
questions_repo_path = os.path.join(base_dir, r"scratch\ch7\questions_repo.html")
with open(questions_repo_path, "r", encoding="utf-8") as f:
    questions_repo = f.read().strip()

# 4. Extract questions-modal from full_html
modal_start_marker = '<div id="questions-modal"'
idx_modal_start = full_html.find(modal_start_marker)
if idx_modal_start == -1:
    raise ValueError("Could not find questions-modal in chapter_7.html")

modal_end_marker = '</div>\n\n\n\n\n    <script>'
idx_modal_end = full_html.find(modal_end_marker, idx_modal_start)
if idx_modal_end == -1:
    # Alternative search
    idx_modal_end = full_html.find('<script>', idx_modal_start)
    # Walk back to find the closing </div> of modal
    idx_modal_end_div = full_html.rfind('</div>', idx_modal_start, idx_modal_end)
    questions_modal_html = full_html[idx_modal_start:idx_modal_end_div + 6]
else:
    questions_modal_html = full_html[idx_modal_start:idx_modal_end + 6]

# 5. Define simulations-store
simulations_store_html = '''
    <!-- ========================================================================= -->
    <!-- SIMULATIONS STORE (Hidden containers moved into single-sim-modal on demand) -->
    <!-- ========================================================================= -->
    <div id="simulations-store" class="hidden" style="display: none;">
        <div id="sim-wrapper-malware-types" class="hidden p-4 md:p-6 bg-slate-900 text-slate-100">
            <div id="deep-sim-malware-types-container"></div>
        </div>
        <div id="sim-wrapper-morris" class="hidden p-4 md:p-6 bg-slate-900 text-slate-100">
            <div id="deep-sim-morris-container"></div>
        </div>
        <div id="sim-wrapper-av" class="hidden p-4 md:p-6 bg-slate-900 text-slate-100">
            <div id="deep-sim-av-container"></div>
        </div>
        <div id="sim-wrapper-codered" class="hidden p-4 md:p-6 bg-slate-900 text-slate-100">
            <div id="deep-sim-codered-container"></div>
        </div>
    </div>
'''

# 6. Define single-sim-modal
single_sim_modal_html = '''
    <!-- ========================================================================= -->
    <!-- MODAL 1: SINGLE SIMULATION CONTAINER MODAL                                -->
    <!-- ========================================================================= -->
    <div id="single-sim-modal" onclick="if(event.target===this) closeSingleSim()" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md hidden flex items-center justify-center p-4 md:p-6" style="display: none;">
        <div class="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <!-- Modal Header -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80 shrink-0">
                <h3 id="single-sim-title" class="font-bold text-base md:text-lg text-emerald-400 flex items-center gap-2">
                    <span>🕹️</span>
                    <span>סימולטור אינטראקטיבי</span>
                </h3>
                <button onclick="closeSingleSim()" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-black transition-all cursor-pointer" title="סגור חלון">&times;</button>
            </div>
            <!-- Modal Mount Point -->
            <div id="single-sim-mount-point" class="flex-1 overflow-y-auto green-scroll">
                <!-- Injected dynamically from simulations-store -->
            </div>
        </div>
    </div>
'''

# 7. JavaScript with openSingleSim, closeSingleSim, showQuestions, etc.
scripts_html = '''
    <script>
        let activeSimWrapper = null;

        function openSingleSim(simIdOrWrapper, titleText) {
            const modal = document.getElementById('single-sim-modal');
            const titleEl = document.getElementById('single-sim-title');
            const mountPoint = document.getElementById('single-sim-mount-point');
            const store = document.getElementById('simulations-store');

            if (!modal || !mountPoint || !store) return;

            if (activeSimWrapper) {
                activeSimWrapper.classList.add('hidden');
                activeSimWrapper.style.display = 'none';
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

            window.dispatchEvent(new Event('resize'));
        }

        function closeSingleSim() {
            const modal = document.getElementById('single-sim-modal');
            const store = document.getElementById('simulations-store');
            if (!modal) return;

            modal.classList.add('hidden', 'opacity-0', 'pointer-events-none');
            modal.style.display = 'none';

            if (activeSimWrapper && store) {
                activeSimWrapper.classList.add('hidden');
                activeSimWrapper.style.display = 'none';
                store.appendChild(activeSimWrapper);
                activeSimWrapper = null;
            }
        }

        function toggleSidebar() {
            document.body.classList.toggle('sidebar-collapsed');
        }

        function showTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            const targetTab = document.getElementById(tabId);
            if (targetTab) {
                targetTab.classList.add('active');
            }

            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active-nav');
            });
            const activeBtn = document.getElementById('btn-' + tabId);
            if (activeBtn) {
                activeBtn.classList.add('active-nav');
            }

            const mainEl = document.querySelector('main');
            if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });

            if (window.innerWidth < 1024) {
                document.body.classList.add('sidebar-collapsed');
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.substring(1);
            if (hash && document.getElementById(hash)) {
                showTab(hash);
            }
        });

        function switchModalTab(tabType) {
            const btnOpen = document.getElementById('modal-tab-btn-open');
            const btnMcq = document.getElementById('modal-tab-btn-mcq');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!btnOpen || !btnMcq || !secOpen || !secMcq) return;

            if (tabType === 'open') {
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secOpen.classList.remove('hidden');
                secMcq.classList.add('hidden');
            } else {
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-emerald-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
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
                // Collect open questions (details only inside .open-questions-list)
                const openList = repo.querySelectorAll('.open-questions-list > details');
                if (openList.length > 0) {
                    openList.forEach(el => {
                        secOpen.appendChild(el.cloneNode(true));
                    });
                } else {
                    secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות פתוחות זמינות כעת עבור יחידה זו.</div>';
                }

                // Collect MCQ items (.q-item-box only inside .mcq-questions-list)
                const mcqList = repo.querySelectorAll('.mcq-questions-list > .q-item-box');
                if (mcqList.length > 0) {
                    mcqList.forEach(el => {
                        secMcq.appendChild(el.cloneNode(true));
                    });
                } else {
                    secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">אין שאלות אמריקאיות זמינות כעת עבור יחידה זו.</div>';
                }
            } else {
                secOpen.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
                secMcq.innerHTML = '<div class="text-slate-500 text-center py-8">מאגר השאלות עבור יחידה זו נמצא בעריכה.</div>';
            }

            // Switch to open questions tab by default
            switchModalTab('open');

            // Open modal
            modal.classList.remove('opacity-0', 'pointer-events-none');
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-95');
                innerModal.classList.add('scale-100');
            }

            // Re-render MathJax if present
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([secOpen, secMcq]).catch(err => console.log(err.message));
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
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([feedbackEl]).catch(err => console.log(err.message));
            }
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeSingleSim();
                closeQuestionsModal();
            }
        });
    </script>
    <!-- Chapter 7 Deep Simulations -->
    <script src="assets/js/deep_simulations/sim_7_1_malware_types.js"></script>
    <script src="assets/js/deep_simulations/sim_7_2_av.js"></script>
    <script src="assets/js/deep_simulations/sim_7_3_morris.js"></script>
    <script src="assets/js/deep_simulations/sim_7_4_codered.js"></script>
</body>
</html>
'''

# Assemble all pieces together
assembled_html = (
    header_part + "\n" +
    "\n".join(tabs) + "\n" +
    "        </div>\n    </main>\n" +
    questions_repo + "\n" +
    simulations_store_html + "\n" +
    single_sim_modal_html + "\n" +
    questions_modal_html + "\n" +
    scripts_html
)

out_path = os.path.join(base_dir, "chapter_7.html")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(assembled_html)

print("Assembly complete! File written to chapter_7.html")
print(f"Total size: {len(assembled_html)} characters.")
