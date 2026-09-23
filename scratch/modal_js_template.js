        function switchModalTab(tabType) {
            const btnOpen = document.getElementById('modal-tab-btn-open');
            const btnMcq = document.getElementById('modal-tab-btn-mcq');
            const secOpen = document.getElementById('modal-open-section');
            const secMcq = document.getElementById('modal-mcq-section');

            if (!btnOpen || !btnMcq || !secOpen || !secMcq) return;

            if (tabType === 'open') {
                btnOpen.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-blue-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2 cursor-pointer';
                secOpen.classList.remove('hidden');
                secMcq.classList.add('hidden');
            } else {
                btnMcq.className = 'flex-1 py-2 px-4 rounded-xl text-xs md:text-sm font-black transition-all bg-white text-blue-600 shadow-sm border border-slate-200/60 flex items-center justify-center gap-2 cursor-pointer';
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

            // Switch to open by default
            switchModalTab('open');

            // Open modal
            modal.classList.remove('opacity-0', 'pointer-events-none');
            const innerModal = modal.querySelector('.transform');
            if (innerModal) {
                innerModal.classList.remove('scale-95');
                innerModal.classList.add('scale-100');
            }

            // Re-render MathJax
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
