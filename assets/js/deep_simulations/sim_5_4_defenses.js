(function() {
    const container = document.getElementById('deep-sim-defenses-container');
    if (!container) return;

    let state = {
        aslr: false,
        dep: false,
        canary: false,
        stackAddress: "0x080484A0",
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateVisuals();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Toggles */
                    .def-toggle { display: flex; align-items: center; justify-content: space-between; padding: 12px; background: rgba(0,0,0,0.3); border: 1px solid #334155; border-radius: 8px; margin-bottom: 10px; cursor: pointer; transition: all 0.3s; }
                    .def-toggle.active { background: rgba(16, 185, 129, 0.1); border-color: #10b981; }
                    .def-toggle .switch { width: 40px; height: 20px; background: #475569; border-radius: 10px; position: relative; transition: background 0.3s; }
                    .def-toggle.active .switch { background: #10b981; }
                    .def-toggle .switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; background: white; border-radius: 50%; transition: left 0.3s; }
                    .def-toggle.active .switch::after { left: 22px; }
                    
                    /* The System Model */
                    .sys-model { position: relative; flex: 1; border: 2px solid #334155; border-radius: 12px; background: #0f172a; display: flex; flex-direction: column; padding: 20px; overflow: hidden; }
                    
                    .mem-block { padding: 10px; border: 1px dashed #475569; border-radius: 6px; text-align: center; margin-bottom: 10px; position: relative; transition: all 0.5s; }
                    .mem-stack { background: rgba(16, 185, 129, 0.1); border-color: #10b981; }
                    .mem-code { background: rgba(245, 158, 11, 0.1); border-color: #f59e0b; }
                    
                    .canary-guard { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); color: #f59e0b; font-size: 20px; opacity: 0; transition: opacity 0.3s; }
                    
                    .nx-shield { position: absolute; inset: 0; background: repeating-linear-gradient(45deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.1) 10px, transparent 10px, transparent 20px); border: 2px solid #ef4444; border-radius: 6px; display: none; pointer-events: none; }
                    
                    /* Attack Animation */
                    .attack-missile { position: absolute; right: -50px; top: 50px; color: #ef4444; font-size: 24px; filter: drop-shadow(0 0 5px red); opacity: 0; z-index: 20; }
                    
                    @keyframes attackShoot {
                        0% { right: -50px; opacity: 1; transform: scale(1); }
                        100% { right: 50%; top: 60px; opacity: 1; transform: scale(1.5); }
                    }
                    
                    /* Screen Shake */
                    @keyframes shake {
                        0% { transform: translate(1px, 1px) rotate(0deg); }
                        10% { transform: translate(-1px, -2px) rotate(-1deg); }
                        20% { transform: translate(-3px, 0px) rotate(1deg); }
                        30% { transform: translate(3px, 2px) rotate(0deg); }
                        40% { transform: translate(1px, -1px) rotate(1deg); }
                        50% { transform: translate(-1px, 2px) rotate(-1deg); }
                        60% { transform: translate(-3px, 1px) rotate(0deg); }
                        70% { transform: translate(3px, 1px) rotate(-1deg); }
                        80% { transform: translate(-1px, -1px) rotate(1deg); }
                        90% { transform: translate(1px, 2px) rotate(0deg); }
                        100% { transform: translate(1px, -2px) rotate(-1deg); }
                    }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-shield-alt text-emerald-500"></i> מנגנוני הגנה של מערכת ההפעלה
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Control Panel -->
                    <div class="lg:w-1/3 flex flex-col gap-2">
                        <div class="text-sm text-slate-400 mb-2">הפעל או כבה מנגנוני הגנה ברמת מערכת ההפעלה, ובדוק כיצד הם בולמים מתקפת BOF.</div>
                        
                        <div class="def-toggle" id="def-aslr" data-def="aslr">
                            <div>
                                <div class="font-bold text-white flex items-center gap-2"><i class="fas fa-random text-emerald-400"></i> ASLR</div>
                                <div class="text-[10px] text-slate-400">אקראיות בכתובות הזיכרון</div>
                            </div>
                            <div class="switch"></div>
                        </div>
                        
                        <div class="def-toggle" id="def-dep" data-def="dep">
                            <div>
                                <div class="font-bold text-white flex items-center gap-2"><i class="fas fa-ban text-rose-400"></i> DEP / NX Bit</div>
                                <div class="text-[10px] text-slate-400">מניעת הרצת קוד מהמחסנית</div>
                            </div>
                            <div class="switch"></div>
                        </div>
                        
                        <div class="def-toggle" id="def-canary" data-def="canary">
                            <div>
                                <div class="font-bold text-white flex items-center gap-2"><i class="fas fa-kiwi-bird text-amber-400"></i> Stack Canary</div>
                                <div class="text-[10px] text-slate-400">שומר סף לפני ה-Return Address</div>
                            </div>
                            <div class="switch"></div>
                        </div>
                        
                        <button id="def-btn-attack" class="mt-auto py-3 bg-rose-700 hover:bg-rose-600 text-white rounded font-bold text-lg shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all flex items-center justify-center gap-2">
                            <i class="fas fa-fire"></i> שגר מתקפת Exploit!
                        </button>
                    </div>

                    <!-- Right: System Visualizer -->
                    <div class="lg:w-2/3 glass-panel p-4 rounded-xl flex flex-col relative" id="def-sys-container">
                        
                        <div class="sys-model">
                            
                            <div class="flex justify-between text-xs text-slate-400 mb-2 font-mono border-b border-slate-700 pb-2">
                                <span>Memory Layout</span>
                                <span id="def-addr-display">Stack Base: ${state.stackAddress}</span>
                            </div>
                            
                            <div class="mem-block mem-stack mt-4">
                                <div class="font-bold text-emerald-400 mb-1">The Stack (מחסנית)</div>
                                <div class="text-xs text-slate-300">משתנים מקומיים, קלט משתמש</div>
                                <i class="fas fa-kiwi-bird canary-guard" id="def-canary-icon" title="Canary is watching"></i>
                                <div class="nx-shield" id="def-nx-shield"></div>
                            </div>
                            
                            <div class="mem-block mem-code mt-auto">
                                <div class="font-bold text-amber-400 mb-1">Code Segment (Text)</div>
                                <div class="text-xs text-slate-300">הוראות התוכנית (Executable)</div>
                            </div>
                            
                            <div id="def-missile" class="attack-missile"><i class="fas fa-bug"></i></div>
                            
                        </div>
                        
                        <div id="def-feedback" class="mt-4 bg-slate-800 border border-slate-600 rounded p-4 text-center font-bold min-h-[80px] flex items-center justify-center">
                            מערכת מוכנה. הפעל הגנות ונסה לתקוף.
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.toggles = document.querySelectorAll('.def-toggle');
        dom.btnAttack = document.getElementById('def-btn-attack');
        
        dom.addrDisplay = document.getElementById('def-addr-display');
        dom.canaryIcon = document.getElementById('def-canary-icon');
        dom.nxShield = document.getElementById('def-nx-shield');
        
        dom.sysContainer = document.getElementById('def-sys-container');
        dom.missile = document.getElementById('def-missile');
        dom.feedback = document.getElementById('def-feedback');
    }

    function bindEvents() {
        dom.toggles.forEach(t => {
            t.addEventListener('click', () => {
                if(state.animationRunning) return;
                const def = t.dataset.def;
                state[def] = !state[def];
                
                if (state[def]) t.classList.add('active');
                else t.classList.remove('active');
                
                updateVisuals();
            });
        });
        
        dom.btnAttack.addEventListener('click', runAttack);
    }
    
    function generateRandomHexAddress() {
        const chars = '0123456789ABCDEF';
        let res = '0x';
        for(let i=0; i<8; i++) res += chars[Math.floor(Math.random() * chars.length)];
        return res;
    }

    function updateVisuals() {
        // ASLR updates addresses randomly
        if (state.aslr) {
            state.stackAddress = generateRandomHexAddress();
            dom.addrDisplay.classList.add('text-emerald-400');
        } else {
            state.stackAddress = "0x080484A0";
            dom.addrDisplay.classList.remove('text-emerald-400');
        }
        dom.addrDisplay.innerText = `Stack Base: ${state.stackAddress}`;
        
        // Canary
        dom.canaryIcon.style.opacity = state.canary ? "1" : "0";
        
        // DEP/NX
        dom.nxShield.style.display = state.dep ? "block" : "none";
    }

    function runAttack() {
        if(state.animationRunning) return;
        state.animationRunning = true;
        
        dom.btnAttack.disabled = true;
        dom.btnAttack.classList.add('opacity-50');
        
        // Reset feedback
        dom.feedback.innerHTML = "משגר Payload...";
        dom.feedback.className = "mt-4 bg-slate-800 border border-slate-600 rounded p-4 text-center font-bold min-h-[80px] flex items-center justify-center";
        
        // Animate missile
        dom.missile.style.animation = 'attackShoot 1s forwards cubic-bezier(0.1, 0.7, 1.0, 0.1)';
        
        setTimeout(() => {
            dom.missile.style.animation = ''; // clear
            dom.missile.style.opacity = '0';
            
            evaluateAttackResult();
            
        }, 1000);
    }
    
    function evaluateAttackResult() {
        // Evaluation order matches typical hardware/OS behavior conceptually
        
        if (state.canary) {
            // Canary dies first before return address is used
            dom.canaryIcon.classList.remove('fa-kiwi-bird', 'text-amber-400');
            dom.canaryIcon.classList.add('fa-skull-crossbones', 'text-rose-500');
            
            dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-shield-alt mr-2"></i> מתקפה נבלמה! (Stack Canary)</span><br><span class="text-sm font-normal mt-1 block">התוכנית זיהתה שערך ה-Canary השתנה (נדרס), והקריסה את עצמה ביוזמתה למניעת הרצת הקוד הזדוני.</span>`;
            dom.feedback.className = "mt-4 bg-emerald-900/30 border border-emerald-700 rounded p-4 text-center font-bold min-h-[80px] flex flex-col items-center justify-center";
            
            setTimeout(() => {
                // Reset canary visually
                dom.canaryIcon.classList.add('fa-kiwi-bird', 'text-amber-400');
                dom.canaryIcon.classList.remove('fa-skull-crossbones', 'text-rose-500');
                finishAttack();
            }, 3000);
            
        } else if (state.dep) {
            // NX Bit prevents execution of the injected shellcode on stack
            dom.sysContainer.style.animation = 'shake 0.5s';
            
            dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-shield-alt mr-2"></i> מתקפה נבלמה! (DEP / NX)</span><br><span class="text-sm font-normal mt-1 block">התוקף הצליח להזריק קוד למחסנית, אך המעבד סירב להריץ אותו כי אזור זה מוגדר כ-No-eXecute. (Segmentation Fault)</span>`;
            dom.feedback.className = "mt-4 bg-emerald-900/30 border border-emerald-700 rounded p-4 text-center font-bold min-h-[80px] flex flex-col items-center justify-center";
            
            setTimeout(() => {
                dom.sysContainer.style.animation = '';
                finishAttack();
            }, 3000);
            
        } else if (state.aslr) {
            // Exploit jumped to hardcoded address, but stack moved
            dom.sysContainer.style.animation = 'shake 0.5s';
            
            dom.feedback.innerHTML = `<span class="text-emerald-400"><i class="fas fa-shield-alt mr-2"></i> מתקפה נבלמה! (ASLR)</span><br><span class="text-sm font-normal mt-1 block">התוקף ניסה לקפוץ לכתובת הקבועה של המחסנית, אך עקב האקראיות הוא קפץ לכתובת שגויה והתוכנית קרסה. (Segmentation Fault)</span>`;
            dom.feedback.className = "mt-4 bg-emerald-900/30 border border-emerald-700 rounded p-4 text-center font-bold min-h-[80px] flex flex-col items-center justify-center";
            
            setTimeout(() => {
                dom.sysContainer.style.animation = '';
                updateVisuals(); // Scramble address again just for effect
                finishAttack();
            }, 3000);
            
        } else {
            // Pwned
            dom.sysContainer.style.animation = 'shake 0.8s';
            
            dom.feedback.innerHTML = `<span class="text-rose-500 text-2xl uppercase glitch"><i class="fas fa-skull mr-2"></i> המערכת נפרצה!</span><br><span class="text-sm font-normal mt-1 text-slate-300 block">אין הגנות! התוקף השתלט על התוכנית והריץ את הקוד הזדוני שלו בהצלחה.</span>`;
            dom.feedback.className = "mt-4 bg-rose-900 border border-rose-700 rounded p-4 text-center font-bold min-h-[80px] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(225,29,72,0.5)]";
            
            setTimeout(() => {
                dom.sysContainer.style.animation = '';
                finishAttack();
            }, 3000);
        }
    }
    
    function finishAttack() {
        state.animationRunning = false;
        dom.btnAttack.disabled = false;
        dom.btnAttack.classList.remove('opacity-50');
    }

    init();
})();
