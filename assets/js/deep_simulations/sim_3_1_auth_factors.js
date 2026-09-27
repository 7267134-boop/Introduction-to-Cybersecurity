(function() {
    const container = document.getElementById('deep-sim-authfactors-container');
    if (!container) return;

    let state = {
        level: 1, // 1: 1FA, 2: 2FA, 3: 3FA
        slots: {
            know: null,
            have: null,
            are: null
        },
        feedback: "",
        success: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[500px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .factor-btn { padding: 10px; border-radius: 8px; border: 1px solid #475569; background: #1e293b; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 10px; }
                    .factor-btn:hover { background: #334155; transform: translateY(-2px); }
                    .factor-btn.active { border-color: #10b981; background: rgba(16, 185, 129, 0.2); box-shadow: 0 0 10px rgba(16, 185, 129, 0.3); }
                    
                    .slot { width: 100px; height: 100px; border-radius: 50%; border: 2px dashed #475569; display: flex; flex-direction: column; align-items: center; justify-content: center; transition: all 0.3s; background: rgba(0,0,0,0.2); }
                    .slot.filled { border-style: solid; border-color: #10b981; background: rgba(16, 185, 129, 0.1); color: #10b981; }
                    .slot-icon { font-size: 30px; margin-bottom: 5px; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-id-card text-emerald-400"></i> מנגנוני הזדהות (Authentication Factors)
                    </h3>
                    <div class="flex gap-2">
                        <button class="level-btn px-3 py-1 bg-emerald-600 text-white rounded text-sm font-bold" data-level="1">1FA</button>
                        <button class="level-btn px-3 py-1 bg-slate-700 text-white rounded text-sm" data-level="2">2FA</button>
                        <button class="level-btn px-3 py-1 bg-slate-700 text-white rounded text-sm" data-level="3">3FA / MFA</button>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Inventory -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel rounded-xl p-4 flex-1">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2">אמצעי זיהוי זמינים</h4>
                            
                            <div class="space-y-3">
                                <div class="text-xs text-slate-400 font-bold uppercase tracking-wider">Something you KNOW</div>
                                <div class="factor-btn" data-type="know" data-val="password">
                                    <i class="fas fa-keyboard text-xl text-slate-400"></i> <span>סיסמא / PIN</span>
                                </div>
                                <div class="factor-btn" data-type="know" data-val="qna">
                                    <i class="fas fa-question-circle text-xl text-slate-400"></i> <span>שאלת אבטחה</span>
                                </div>
                                
                                <div class="text-xs text-slate-400 font-bold uppercase tracking-wider mt-4">Something you HAVE</div>
                                <div class="factor-btn" data-type="have" data-val="phone">
                                    <i class="fas fa-mobile-alt text-xl text-slate-400"></i> <span>סמארטפון (SMS/App)</span>
                                </div>
                                <div class="factor-btn" data-type="have" data-val="smartcard">
                                    <i class="fas fa-credit-card text-xl text-slate-400"></i> <span>כרטיס חכם / Token</span>
                                </div>
                                
                                <div class="text-xs text-slate-400 font-bold uppercase tracking-wider mt-4">Something you ARE</div>
                                <div class="factor-btn" data-type="are" data-val="fingerprint">
                                    <i class="fas fa-fingerprint text-xl text-slate-400"></i> <span>טביעת אצבע</span>
                                </div>
                                <div class="factor-btn" data-type="are" data-val="face">
                                    <i class="fas fa-user-circle text-xl text-slate-400"></i> <span>זיהוי פנים</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Authentication Gateway -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-6 flex flex-col items-center justify-center relative">
                        
                        <h4 class="text-xl font-bold text-emerald-400 mb-2" id="auth-title">כניסה למערכת</h4>
                        <p class="text-sm text-slate-400 mb-8 text-center" id="auth-desc">
                            בחר אמצעי זיהוי כדי לאמת את זהותך (Single-Factor Authentication)
                        </p>
                        
                        <div class="flex gap-6 justify-center mb-8" id="auth-slots">
                            <!-- Slots injected based on level -->
                        </div>
                        
                        <button id="btn-login" class="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-bold text-lg shadow-lg transition-colors flex items-center gap-2">
                            <i class="fas fa-sign-in-alt"></i> התחבר
                        </button>
                        
                        <div id="auth-feedback" class="mt-6 text-center font-bold text-lg h-8"></div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.levelBtns = document.querySelectorAll('.level-btn');
        dom.factorBtns = document.querySelectorAll('.factor-btn');
        dom.slotsContainer = document.getElementById('auth-slots');
        dom.title = document.getElementById('auth-title');
        dom.desc = document.getElementById('auth-desc');
        dom.btnLogin = document.getElementById('btn-login');
        dom.feedback = document.getElementById('auth-feedback');
    }

    function bindEvents() {
        dom.levelBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                state.level = parseInt(e.target.dataset.level);
                state.slots = { know: null, have: null, are: null };
                
                dom.levelBtns.forEach(b => {
                    b.classList.remove('bg-emerald-600', 'font-bold');
                    b.classList.add('bg-slate-700');
                });
                e.target.classList.remove('bg-slate-700');
                e.target.classList.add('bg-emerald-600', 'font-bold');
                
                updateUI();
            });
        });

        dom.factorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const btnEl = e.currentTarget;
                const type = btnEl.dataset.type;
                const val = btnEl.dataset.val;
                
                // Toggle selection
                if (state.slots[type] === val) {
                    state.slots[type] = null;
                } else {
                    // Check if we have room for more factors based on level
                    let currentCount = (state.slots.know ? 1 : 0) + (state.slots.have ? 1 : 0) + (state.slots.are ? 1 : 0);
                    
                    if (state.slots[type] === null && currentCount >= state.level) {
                        dom.feedback.innerHTML = `<span class="text-amber-500">עבור רמה זו מספיקים ${state.level} גורמים שונים.</span>`;
                        setTimeout(() => { dom.feedback.innerHTML = ""; }, 2000);
                        return;
                    }
                    
                    state.slots[type] = val;
                }
                
                updateUI();
            });
        });

        dom.btnLogin.addEventListener('click', () => {
            let currentCount = (state.slots.know ? 1 : 0) + (state.slots.have ? 1 : 0) + (state.slots.are ? 1 : 0);
            
            if (currentCount < state.level) {
                dom.feedback.innerHTML = `<span class="text-rose-500"><i class="fas fa-times-circle"></i> חסרים אמצעי אימות. נדרשים ${state.level} גורמים שונים.</span>`;
            } else {
                dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle"></i> אימות הושלם בהצלחה! רמת אבטחה: ${state.level}FA</span>`;
                // Confetti or visual success?
            }
        });
    }

    function getIconForVal(val) {
        const map = {
            'password': 'fa-keyboard',
            'qna': 'fa-question-circle',
            'phone': 'fa-mobile-alt',
            'smartcard': 'fa-credit-card',
            'fingerprint': 'fa-fingerprint',
            'face': 'fa-user-circle'
        };
        return map[val] || 'fa-check';
    }

    function getNameForVal(val) {
        const map = {
            'password': 'סיסמא',
            'qna': 'שאלת אבטחה',
            'phone': 'סמארטפון',
            'smartcard': 'כרטיס חכם',
            'fingerprint': 'טביעת אצבע',
            'face': 'זיהוי פנים'
        };
        return map[val] || '';
    }

    function updateUI() {
        // Update Buttons
        dom.factorBtns.forEach(btn => {
            const type = btn.dataset.type;
            const val = btn.dataset.val;
            if (state.slots[type] === val) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update Text
        if (state.level === 1) {
            dom.desc.innerText = "בחר אמצעי זיהוי אחד מכל קטגוריה כדי לאמת את זהותך (1FA - לרוב סיסמא).";
        } else if (state.level === 2) {
            dom.desc.innerHTML = "בחר <strong>שני</strong> אמצעי זיהוי מקטגוריות שונות (למשל: משהו שאתה יודע + משהו שיש לך). שתי סיסמאות לא נחשבות 2FA!";
        } else {
            dom.desc.innerText = "בחר שלושה אמצעי זיהוי מקטגוריות שונות לאבטחה מקסימלית (3FA).";
        }

        // Render Slots
        dom.slotsContainer.innerHTML = '';
        
        const types = ['know', 'have', 'are'];
        let slotsRendered = 0;
        
        // Show filled slots first
        types.forEach(t => {
            if (state.slots[t]) {
                dom.slotsContainer.innerHTML += `
                    <div class="slot filled">
                        <i class="fas ${getIconForVal(state.slots[t])} slot-icon"></i>
                        <span class="text-xs font-bold">${getNameForVal(state.slots[t])}</span>
                    </div>
                `;
                slotsRendered++;
            }
        });
        
        // Fill remaining empty slots up to required level
        while (slotsRendered < state.level) {
            dom.slotsContainer.innerHTML += `
                <div class="slot text-slate-500">
                    <i class="fas fa-plus slot-icon opacity-50"></i>
                    <span class="text-xs">חסר אמצעי</span>
                </div>
            `;
            slotsRendered++;
        }
        
        dom.feedback.innerHTML = "";
    }

    init();
})();
