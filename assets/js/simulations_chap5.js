/**
 * Chapter 5: Database & Data Center Security Simulations
 */

// ==========================================
// 1. SimRelationalDB (tab-intro)
// ==========================================
class SimRelationalDB {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.mode = 'flat';
        this.render();
        this.setupEvents();
    }

    render() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 relative overflow-hidden font-sans w-full" dir="rtl">
                <div class="text-center mb-8 relative z-20">
                    <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 mb-3">
                        <i class="fas fa-table mr-2 text-blue-400"></i> מודל שטוח מול מודל יחסי
                    </h3>
                    <p class="text-slate-400 text-lg">כיצד נתונים מאוחסנים ומקושרים בעולם האמיתי?</p>
                </div>
                <div class="flex justify-center gap-4 mb-8 relative z-20">
                    <button id="btn-mode-flat" class="px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 bg-blue-600 text-white shadow-blue-900/50">
                        <i class="fas fa-file-alt"></i> קובץ שטוח (Flat File)
                    </button>
                    <button id="btn-mode-relational" class="px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700">
                        <i class="fas fa-project-diagram"></i> מסד נתונים יחסי (Relational)
                    </button>
                </div>
                <div id="sim1-content-area" class="relative z-20 min-h-[350px]"></div>
            </div>
        `;
        this.renderContent();
    }

    renderContent() {
        const contentArea = this.container.querySelector('#sim1-content-area');
        if (this.mode === 'flat') {
            contentArea.innerHTML = `
                <div class="animate-fade-in">
                    <div class="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-inner">
                        <div class="flex justify-between items-center mb-4">
                            <h4 class="text-xl font-bold text-slate-200"><i class="fas fa-file-csv text-emerald-400 ml-2"></i> employees_data.csv</h4>
                            <span class="bg-rose-900/50 text-rose-300 text-xs px-3 py-1 rounded-full font-bold border border-rose-700/50">סכנת כפילות וחוסר עקביות</span>
                        </div>
                        <div class="overflow-x-auto custom-scrollbar pb-2">
                            <table class="w-full text-right border-collapse">
                                <thead>
                                    <tr class="bg-slate-900 text-slate-300 text-sm">
                                        <th class="p-3 border border-slate-700 rounded-tr-lg">ID</th>
                                        <th class="p-3 border border-slate-700">שם עובד</th>
                                        <th class="p-3 border border-slate-700 text-amber-200">תפקיד</th>
                                        <th class="p-3 border border-slate-700 text-amber-200">שכר בסיס</th>
                                        <th class="p-3 border border-slate-700">שעות החודש</th>
                                        <th class="p-3 border border-slate-700 rounded-tl-lg">טלפון</th>
                                    </tr>
                                </thead>
                                <tbody class="text-slate-300 font-mono text-sm">
                                    <tr class="hover:bg-slate-700/50 transition-colors">
                                        <td class="p-3 border border-slate-700 text-center">1</td>
                                        <td class="p-3 border border-slate-700">יוסי כהן</td>
                                        <td class="p-3 border border-slate-700 text-amber-200/80 bg-amber-900/20">מנהל חשבונות</td>
                                        <td class="p-3 border border-slate-700 text-amber-200/80 bg-amber-900/20">15,000</td>
                                        <td class="p-3 border border-slate-700 text-center">180</td>
                                        <td class="p-3 border border-slate-700" dir="ltr">050-1234567</td>
                                    </tr>
                                    <tr class="hover:bg-slate-700/50 transition-colors bg-slate-800/50">
                                        <td class="p-3 border border-slate-700 text-center">2</td>
                                        <td class="p-3 border border-slate-700">דנה לוי</td>
                                        <td class="p-3 border border-slate-700">מתכנתת</td>
                                        <td class="p-3 border border-slate-700">25,000</td>
                                        <td class="p-3 border border-slate-700 text-center">160</td>
                                        <td class="p-3 border border-slate-700" dir="ltr">052-9876543</td>
                                    </tr>
                                    <tr class="hover:bg-slate-700/50 transition-colors border-2 border-rose-500/50 bg-rose-900/10 relative group">
                                        <td class="p-3 border border-slate-700 text-center">3</td>
                                        <td class="p-3 border border-slate-700 text-rose-300 font-bold">יוסי כהן</td>
                                        <td class="p-3 border border-slate-700 text-amber-200/80 bg-amber-900/20">מנהל חשבונות</td>
                                        <td class="p-3 border border-slate-700 text-amber-200/80 bg-amber-900/20">15,000</td>
                                        <td class="p-3 border border-slate-700 text-center">180</td>
                                        <td class="p-3 border border-slate-700 text-rose-300 font-bold" dir="ltr">050-1111111</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="mt-4 text-slate-400 text-sm leading-relaxed border-t border-slate-700 pt-4">
                            <strong class="text-rose-400">שימו לב:</strong> יוסי הוכנס פעמיים בטעות עם מספר טלפון שונה. הנתונים המשוכפלים (תפקיד ושכר) מבזבזים מקום. אם נרצה לעדכן את שכר מנהל החשבונות, נצטרך לעבור על אלפי שורות בקובץ ולשנות אחת אחת!
                        </div>
                    </div>
                </div>
            `;
        } else {
            contentArea.innerHTML = `
                <div class="animate-fade-in">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                        <!-- Connecting lines SVG -->
                        <svg class="absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:block" style="min-height: 250px;">
                            <path d="M 33% 50% C 50% 50%, 50% 15%, 66% 15%" fill="transparent" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5,5" class="opacity-50" />
                            <path d="M 33% 50% C 50% 50%, 50% 85%, 66% 85%" fill="transparent" stroke="#10b981" stroke-width="2" stroke-dasharray="5,5" class="opacity-50" />
                        </svg>

                        <!-- Employees Table -->
                        <div class="bg-slate-800 rounded-xl p-4 border border-blue-500/30 shadow-lg relative z-10 md:col-start-1 md:row-span-2 flex flex-col justify-center">
                            <h4 class="text-lg font-bold text-blue-300 mb-3 border-b border-blue-900/50 pb-2"><i class="fas fa-users ml-2"></i> טבלת עובדים</h4>
                            <table class="w-full text-right border-collapse text-sm">
                                <thead>
                                    <tr class="bg-slate-900 text-slate-400">
                                        <th class="p-2 border border-slate-700 text-yellow-400 font-bold">PK</th>
                                        <th class="p-2 border border-slate-700">שם</th>
                                        <th class="p-2 border border-slate-700 text-emerald-400">FK_Role</th>
                                    </tr>
                                </thead>
                                <tbody class="text-slate-300 font-mono">
                                    <tr class="hover:bg-slate-700/50">
                                        <td class="p-2 border border-slate-700 text-center font-bold text-yellow-200">E01</td>
                                        <td class="p-2 border border-slate-700">יוסי כהן</td>
                                        <td class="p-2 border border-slate-700 text-center text-emerald-200">R1</td>
                                    </tr>
                                    <tr class="hover:bg-slate-700/50">
                                        <td class="p-2 border border-slate-700 text-center font-bold text-yellow-200">E02</td>
                                        <td class="p-2 border border-slate-700">דנה לוי</td>
                                        <td class="p-2 border border-slate-700 text-center text-emerald-200">R2</td>
                                    </tr>
                                </tbody>
                            </table>
                            <div class="mt-2 text-xs text-slate-500">המפתח הראשי (PK) מונע כפילויות.</div>
                        </div>

                        <!-- Roles Table -->
                        <div class="bg-slate-800 rounded-xl p-4 border border-emerald-500/30 shadow-lg relative z-10 md:col-start-3 md:row-start-1">
                            <h4 class="text-lg font-bold text-emerald-300 mb-3 border-b border-emerald-900/50 pb-2"><i class="fas fa-briefcase ml-2"></i> טבלת תפקידים</h4>
                            <table class="w-full text-right border-collapse text-sm">
                                <thead>
                                    <tr class="bg-slate-900 text-slate-400">
                                        <th class="p-2 border border-slate-700 text-yellow-400 font-bold">PK</th>
                                        <th class="p-2 border border-slate-700">תפקיד</th>
                                        <th class="p-2 border border-slate-700">שכר בסיס</th>
                                    </tr>
                                </thead>
                                <tbody class="text-slate-300 font-mono">
                                    <tr class="hover:bg-slate-700/50 bg-emerald-900/10 border-l-2 border-emerald-500">
                                        <td class="p-2 border border-slate-700 text-center font-bold text-yellow-200">R1</td>
                                        <td class="p-2 border border-slate-700">מנהל חשבונות</td>
                                        <td class="p-2 border border-slate-700">15,000</td>
                                    </tr>
                                    <tr class="hover:bg-slate-700/50">
                                        <td class="p-2 border border-slate-700 text-center font-bold text-yellow-200">R2</td>
                                        <td class="p-2 border border-slate-700">מתכנתת</td>
                                        <td class="p-2 border border-slate-700">25,000</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Hours Table -->
                        <div class="bg-slate-800 rounded-xl p-4 border border-purple-500/30 shadow-lg relative z-10 md:col-start-3 md:row-start-2 mt-4 md:mt-0">
                            <h4 class="text-lg font-bold text-purple-300 mb-3 border-b border-purple-900/50 pb-2"><i class="fas fa-clock ml-2"></i> טבלת שעות</h4>
                            <table class="w-full text-right border-collapse text-sm">
                                <thead>
                                    <tr class="bg-slate-900 text-slate-400">
                                        <th class="p-2 border border-slate-700">חודש</th>
                                        <th class="p-2 border border-slate-700 text-emerald-400">FK_Emp</th>
                                        <th class="p-2 border border-slate-700">שעות</th>
                                    </tr>
                                </thead>
                                <tbody class="text-slate-300 font-mono">
                                    <tr class="hover:bg-slate-700/50 bg-purple-900/10 border-l-2 border-purple-500">
                                        <td class="p-2 border border-slate-700 text-center">08/2026</td>
                                        <td class="p-2 border border-slate-700 text-center text-emerald-200">E01</td>
                                        <td class="p-2 border border-slate-700 text-center">180</td>
                                    </tr>
                                    <tr class="hover:bg-slate-700/50">
                                        <td class="p-2 border border-slate-700 text-center">08/2026</td>
                                        <td class="p-2 border border-slate-700 text-center text-emerald-200">E02</td>
                                        <td class="p-2 border border-slate-700 text-center">160</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <div class="mt-6 text-slate-300 text-sm leading-relaxed bg-blue-900/20 p-4 rounded-xl border border-blue-900/50 flex gap-4 items-start">
                        <i class="fas fa-magic text-2xl text-blue-400 mt-1"></i>
                        <div>
                            <strong class="text-blue-300 block mb-1">הכוח של המודל היחסי (Relational):</strong>
                            אין כפילויות! ה-DBMS יודע לעשות קישור (JOIN) אוטומטית בעזרת מפתחות (PK/FK).
                        </div>
                    </div>
                </div>
            `;
        }
    }

    setupEvents() {
        const btnFlat = this.container.querySelector('#btn-mode-flat');
        const btnRel = this.container.querySelector('#btn-mode-relational');

        btnFlat.addEventListener('click', () => {
            this.mode = 'flat';
            btnFlat.className = 'px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 bg-blue-600 text-white shadow-blue-900/50';
            btnRel.className = 'px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700';
            this.renderContent();
        });

        btnRel.addEventListener('click', () => {
            this.mode = 'relational';
            btnRel.className = 'px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 bg-blue-600 text-white shadow-blue-900/50';
            btnFlat.className = 'px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700';
            this.renderContent();
        });
    }
}

// ==========================================
// 2. SimSqlInjection (tab-threats)
// ==========================================
class SimSqlInjection {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.autoRunInterval = null;
        this.render();
        this.setupEvents();
        this.updateQueryDisplay();
    }

    render() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 relative overflow-hidden font-sans w-full" dir="rtl">
                <!-- Header -->
                <div class="text-center mb-8 relative z-20">
                    <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-red-600 mb-3">
                        <i class="fas fa-biohazard mr-2 text-rose-500"></i> פריצת SQL Injection (Tautology)
                    </h3>
                    <p class="text-slate-400 text-lg">איך שינוי קטן בקלט שובר את הלוגיקה של מסד הנתונים</p>
                </div>

                <!-- Simulation Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-20">
                    
                    <!-- Left Side: Web Form -->
                    <div class="glass-panel rounded-2xl p-6 bg-slate-800/80 border border-slate-600 shadow-lg relative">
                        <div class="absolute -top-3 -right-3 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">צד לקוח (האקר)</div>
                        <h4 class="text-xl font-bold text-slate-200 mb-6 text-center border-b border-slate-700 pb-4">מערכת התחברות</h4>
                        
                        <div class="space-y-4">
                            <div>
                                <label class="block text-slate-400 text-sm mb-1 font-bold">שם משתמש (Username):</label>
                                <input type="text" id="sqli-user-input" class="w-full bg-slate-900 text-slate-200 border border-slate-600 rounded-lg px-4 py-3 outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all font-mono" placeholder="admin" dir="ltr">
                            </div>
                            <div>
                                <label class="block text-slate-400 text-sm mb-1 font-bold">סיסמה (Password):</label>
                                <input type="text" id="sqli-pass-input" class="w-full bg-slate-900 text-slate-200 border border-slate-600 rounded-lg px-4 py-3 outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all font-mono" placeholder="********" dir="ltr">
                            </div>
                            <button id="sqli-btn-login" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all mt-4">
                                התחבר למערכת
                            </button>
                        </div>
                        
                        <!-- System Response -->
                        <div id="sqli-response" class="mt-6 p-4 rounded-lg hidden font-bold text-center transition-all"></div>
                    </div>

                    <!-- Right Side: Database Backend -->
                    <div class="glass-panel rounded-2xl p-6 bg-slate-950/80 border border-slate-800 shadow-lg relative flex flex-col">
                        <div class="absolute -top-3 -right-3 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">צד שרת (Database)</div>
                        <h4 class="text-xl font-bold text-slate-200 mb-6 border-b border-slate-800 pb-4"><i class="fas fa-server text-slate-500 ml-2"></i> שאילתת SQL נוכחית</h4>
                        
                        <div class="flex-1 bg-black/60 rounded-xl p-4 font-mono text-sm sm:text-base border border-slate-800 leading-loose flex items-center justify-center text-left" dir="ltr">
                            <div id="sqli-query-display" class="w-full break-words">
                                <span class="text-purple-400 font-bold">SELECT</span> <span class="text-white">*</span> <span class="text-purple-400 font-bold">FROM</span> <span class="text-blue-300">users</span><br>
                                <span class="text-purple-400 font-bold">WHERE</span> username <span class="text-white">=</span> <span class="text-amber-300">'<span id="q-user" class="text-amber-300 transition-colors"></span>'</span><br>
                                <span class="text-purple-400 font-bold">AND</span> password <span class="text-white">=</span> <span class="text-amber-300">'<span id="q-pass" class="text-amber-300 transition-colors"></span>'</span><span id="q-end" class="text-white">;</span>
                            </div>
                        </div>

                        <!-- Analysis logic box -->
                        <div id="sqli-logic-analysis" class="mt-4 bg-slate-900 border border-slate-700 p-4 rounded-lg text-sm text-slate-400 min-h-[80px] flex items-center transition-colors">
                            השאילתה ממתינה לקלט. היא דורשת גם שם משתמש נכון וגם סיסמה נכונה (תנאי AND).
                        </div>
                    </div>
                </div>

                <!-- Footer Controls -->
                <div class="flex justify-center gap-4 mt-8 pt-6 border-t border-slate-800 relative z-20">
                    <button id="sqli-btn-autorun" class="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-magic"></i> הדגם התקפה אוטומטית
                    </button>
                    <button id="sqli-btn-reset" class="px-6 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-redo"></i> אפס
                    </button>
                </div>
            </div>
        `;
    }

    setupEvents() {
        this.userInput = this.container.querySelector('#sqli-user-input');
        this.passInput = this.container.querySelector('#sqli-pass-input');
        this.btnLogin = this.container.querySelector('#sqli-btn-login');
        this.btnAutorun = this.container.querySelector('#sqli-btn-autorun');
        this.btnReset = this.container.querySelector('#sqli-btn-reset');
        this.responseBox = this.container.querySelector('#sqli-response');
        
        // Query elements
        this.qUser = this.container.querySelector('#q-user');
        this.qPass = this.container.querySelector('#q-pass');
        this.qQueryDisplay = this.container.querySelector('#sqli-query-display');
        this.qLogicAnalysis = this.container.querySelector('#sqli-logic-analysis');

        this.userInput.addEventListener('input', () => this.updateQueryDisplay());
        this.passInput.addEventListener('input', () => this.updateQueryDisplay());
        
        this.btnLogin.addEventListener('click', () => this.executeLogin());
        
        this.btnReset.addEventListener('click', () => {
            clearInterval(this.autoRunInterval);
            this.userInput.value = '';
            this.passInput.value = '';
            this.responseBox.classList.add('hidden');
            this.updateQueryDisplay();
            this.qLogicAnalysis.className = 'mt-4 bg-slate-900 border border-slate-700 p-4 rounded-lg text-sm text-slate-400 min-h-[80px] flex items-center transition-colors';
            this.qLogicAnalysis.innerHTML = 'השאילתה ממתינה לקלט. היא דורשת גם שם משתמש נכון וגם סיסמה נכונה (תנאי AND).';
        });

        this.btnAutorun.addEventListener('click', () => this.runAutoRun());
    }

    updateQueryDisplay() {
        // Simple escaping for HTML rendering
        const esc = (str) => str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        let uVal = esc(this.userInput.value);
        let pVal = esc(this.passInput.value);
        
        this.qUser.innerHTML = uVal;
        this.qPass.innerHTML = pVal;

        // Check for tautology in user
        if (this.userInput.value.includes("' OR '1'='1") || this.userInput.value.includes("' OR 1=1") || this.userInput.value.includes("' OR 1=1 --")) {
            this.highlightTautology();
        } else {
            this.resetHighlight();
        }
    }

    highlightTautology() {
        const val = this.userInput.value;
        if(val === "' OR 1=1 --") {
            this.qUser.innerHTML = `<span class="text-amber-300"></span><span class="text-rose-400 font-bold bg-rose-900/40 px-1 rounded">' OR 1=1 --</span>`;
            this.qLogicAnalysis.innerHTML = `
                <strong class="text-rose-400 block mb-1">סכנה! SQL Injection זוהה:</strong>
                הגרש (<code>'</code>) סוגר את המחרוזת. ה-<code>OR 1=1</code> מוסיף תנאי שתמיד נכון (Tautology). ה-<code>--</code> (הערה) גורם למסד הנתונים להתעלם מבדיקת הסיסמה לחלוטין!
            `;
            this.qLogicAnalysis.className = 'mt-4 bg-rose-950 border border-rose-800 p-4 rounded-lg text-sm text-rose-200 min-h-[80px] flex flex-col justify-center transition-colors shadow-inner';
            
            // Dim the rest of the query
            this.qQueryDisplay.innerHTML = `
                <span class="text-purple-400 font-bold">SELECT</span> <span class="text-white">*</span> <span class="text-purple-400 font-bold">FROM</span> <span class="text-blue-300">users</span><br>
                <span class="text-purple-400 font-bold">WHERE</span> username <span class="text-white">=</span> <span class="text-amber-300">'' <span class="text-rose-400 font-bold bg-rose-900/40 px-1 rounded">OR 1=1</span> <span class="text-slate-500">--'</span><br>
                <span class="opacity-30"><span class="text-purple-400 font-bold">AND</span> password <span class="text-white">=</span> <span class="text-amber-300">'<span id="q-pass" class="text-amber-300 transition-colors">${this.passInput.value}</span>'</span><span class="text-white">;</span></span></span>
            `;
        }
    }

    resetHighlight() {
        this.qQueryDisplay.innerHTML = `
            <span class="text-purple-400 font-bold">SELECT</span> <span class="text-white">*</span> <span class="text-purple-400 font-bold">FROM</span> <span class="text-blue-300">users</span><br>
            <span class="text-purple-400 font-bold">WHERE</span> username <span class="text-white">=</span> <span class="text-amber-300">'<span id="q-user" class="text-amber-300 transition-colors">${this.userInput.value}</span>'</span><br>
            <span class="text-purple-400 font-bold">AND</span> password <span class="text-white">=</span> <span class="text-amber-300">'<span id="q-pass" class="text-amber-300 transition-colors">${this.passInput.value}</span>'</span><span id="q-end" class="text-white">;</span>
        `;
        this.qUser = this.container.querySelector('#q-user');
        this.qPass = this.container.querySelector('#q-pass');
        
        if (this.userInput.value === '' && this.passInput.value === '') {
            this.qLogicAnalysis.className = 'mt-4 bg-slate-900 border border-slate-700 p-4 rounded-lg text-sm text-slate-400 min-h-[80px] flex items-center transition-colors';
            this.qLogicAnalysis.innerHTML = 'השאילתה ממתינה לקלט. היא דורשת גם שם משתמש נכון וגם סיסמה נכונה (תנאי AND).';
        } else {
            this.qLogicAnalysis.className = 'mt-4 bg-slate-800 border border-slate-600 p-4 rounded-lg text-sm text-slate-300 min-h-[80px] flex items-center transition-colors';
            this.qLogicAnalysis.innerHTML = 'השאילתה מחפשת את הנתונים המדויקים במסד הנתונים...';
        }
    }

    executeLogin() {
        this.responseBox.classList.remove('hidden');
        if (this.userInput.value.includes("' OR 1=1")) {
            // Success Attack
            this.responseBox.className = 'mt-6 p-4 rounded-lg font-bold text-center transition-all bg-emerald-900/50 text-emerald-400 border border-emerald-500 animate-pulse';
            this.responseBox.innerHTML = '<i class="fas fa-door-open mb-2 text-2xl block"></i> התחברות בוצעה בהצלחה! (כניסה כמנהל)';
        } else if (this.userInput.value === 'admin' && this.passInput.value === '1234') {
            // Success normal
            this.responseBox.className = 'mt-6 p-4 rounded-lg font-bold text-center transition-all bg-blue-900/50 text-blue-400 border border-blue-500';
            this.responseBox.innerHTML = '<i class="fas fa-check-circle mb-2 text-2xl block"></i> התחברות תקינה';
        } else {
            // Failed
            this.responseBox.className = 'mt-6 p-4 rounded-lg font-bold text-center transition-all bg-rose-900/50 text-rose-400 border border-rose-500';
            this.responseBox.innerHTML = '<i class="fas fa-times-circle mb-2 text-2xl block"></i> שם משתמש או סיסמה שגויים';
        }
    }

    runAutoRun() {
        this.btnReset.click();
        const payload = "' OR 1=1 --";
        let i = 0;
        
        this.autoRunInterval = setInterval(() => {
            if (i < payload.length) {
                this.userInput.value += payload[i];
                this.updateQueryDisplay();
                i++;
            } else {
                clearInterval(this.autoRunInterval);
                setTimeout(() => {
                    this.executeLogin();
                }, 500);
            }
        }, 150);
    }
}

// ==========================================
// 3. SimInferenceAttack (tab-encryption)
// ==========================================
class SimInferenceAttack {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.mode = 'view';
        this.interval = null;
        this.render();
        this.setupEvents();
        this.renderBuckets();
    }

    render() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 relative overflow-hidden font-sans w-full" dir="rtl">
                <!-- Header -->
                <div class="text-center mb-6 relative z-20">
                    <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 mb-3">
                        <i class="fas fa-search-dollar mr-2 text-emerald-400"></i> שאילתת טווח על נתונים מוצפנים
                    </h3>
                    <p class="text-slate-400 text-lg">כיצד מחפשים משכורת בין 100 ל-200 כשהשרת בכלל לא יכול לקרוא את הנתונים?</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-20">
                    <!-- Client Side -->
                    <div class="md:col-span-5 bg-slate-800/80 rounded-2xl p-5 border border-slate-600 flex flex-col relative">
                        <div class="absolute -top-3 -right-3 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">צד לקוח (מפוענח)</div>
                        <h4 class="font-bold text-blue-300 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-laptop"></i> אפליקציה</h4>
                        
                        <div class="mb-4 bg-slate-900 p-3 rounded-lg border border-slate-700">
                            <label class="block text-slate-400 text-sm font-bold mb-2">חיפוש משכורות בטווח:</label>
                            <div class="flex items-center gap-2">
                                <span class="text-slate-500">$</span>
                                <input type="number" id="inf-min" value="100" class="w-20 bg-slate-800 text-white p-2 rounded text-center border border-slate-600" dir="ltr">
                                <span class="text-slate-500">-</span>
                                <input type="number" id="inf-max" value="200" class="w-20 bg-slate-800 text-white p-2 rounded text-center border border-slate-600" dir="ltr">
                                <button id="inf-btn-search" class="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold p-2 rounded transition-colors mr-2">חפש</button>
                            </div>
                        </div>

                        <!-- Bucket Map -->
                        <div class="bg-slate-900 p-3 rounded-lg border border-slate-700 mb-4">
                            <h5 class="text-xs text-slate-400 font-bold mb-2">מפת אינדקסים (סודית, קיימת רק אצל הלקוח):</h5>
                            <div class="flex gap-2 text-xs text-center">
                                <div class="flex-1 bg-slate-800 p-1 rounded border border-slate-600">
                                    <div class="text-emerald-400 font-bold">Bucket 1</div>
                                    <div class="text-slate-500">$100 - $200</div>
                                </div>
                                <div class="flex-1 bg-slate-800 p-1 rounded border border-slate-600">
                                    <div class="text-emerald-400 font-bold">Bucket 2</div>
                                    <div class="text-slate-500">$201 - $300</div>
                                </div>
                                <div class="flex-1 bg-slate-800 p-1 rounded border border-slate-600">
                                    <div class="text-emerald-400 font-bold">Bucket 3</div>
                                    <div class="text-slate-500">$301 - $400</div>
                                </div>
                            </div>
                        </div>

                        <!-- Results -->
                        <div class="flex-1 bg-slate-900 p-3 rounded-lg border border-slate-700 flex flex-col">
                            <h5 class="text-xs text-slate-400 font-bold mb-2">תוצאות לאחר פענוח וסינון:</h5>
                            <div id="inf-results" class="flex-1 bg-slate-950 rounded border border-slate-800 p-2 overflow-y-auto font-mono text-sm text-emerald-300 min-h-[100px]">
                                <!-- Results appear here -->
                            </div>
                        </div>
                    </div>

                    <!-- Network Animation -->
                    <div class="md:col-span-2 flex flex-col justify-center items-center py-4">
                        <div id="inf-network-req" class="w-full text-center text-xs text-blue-400 font-bold opacity-0 transition-opacity mb-2">
                            <div class="mb-1">מבקש Bucket 1...</div>
                            <i class="fas fa-arrow-left text-xl animate-pulse"></i>
                        </div>
                        <i class="fas fa-cloud text-4xl text-slate-600"></i>
                        <div id="inf-network-res" class="w-full text-center text-xs text-rose-400 font-bold opacity-0 transition-opacity mt-2">
                            <i class="fas fa-arrow-right text-xl animate-pulse"></i>
                            <div class="mt-1">מחזיר שורות מוצפנות</div>
                        </div>
                    </div>

                    <!-- Server Side -->
                    <div class="md:col-span-5 bg-slate-950/80 rounded-2xl p-5 border border-rose-900/50 flex flex-col relative">
                        <div class="absolute -top-3 -right-3 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">צד שרת (עיוור)</div>
                        <h4 class="font-bold text-rose-300 mb-4 border-b border-slate-800 pb-2"><i class="fas fa-server"></i> מסד הנתונים</h4>
                        
                        <div class="text-xs text-slate-400 mb-2">השרת שומר מידע מוצפן לחלוטין. הוא רק יודע לשייך שורות ל-Buckets, אבל לא יודע מה הם מכילים!</div>
                        
                        <div id="inf-server-buckets" class="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
                            <!-- Rendered in JS -->
                        </div>
                    </div>
                </div>

                <!-- Footer Controls -->
                <div class="flex justify-center gap-4 mt-8 pt-6 border-t border-slate-800 relative z-20">
                    <button id="inf-btn-autorun" class="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-play"></i> הפעל תהליך חיפוש
                    </button>
                    <button id="inf-btn-reset" class="px-6 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-redo"></i> אפס
                    </button>
                </div>
            </div>
        `;
    }

    renderBuckets() {
        const serverContainer = this.container.querySelector('#inf-server-buckets');
        
        const buckets = [
            { id: 1, color: 'emerald', rows: ['0x8A4F... (150)', '0x2B1C... (180)', '0x9F3E... (120)'] },
            { id: 2, color: 'blue', rows: ['0x1D5A... (250)', '0x7C8B... (220)'] },
            { id: 3, color: 'purple', rows: ['0x4E2D... (350)', '0x6A9F... (310)', '0x3B7C... (390)'] }
        ];

        serverContainer.innerHTML = buckets.map(b => `
            <div id="bucket-${b.id}" class="bg-slate-900 border border-slate-700 rounded-lg p-3 transition-all">
                <div class="text-${b.color}-400 font-bold text-sm mb-2 border-b border-slate-700 pb-1">Index: Bucket ${b.id}</div>
                <div class="space-y-1">
                    ${b.rows.map(r => `
                        <div class="bg-slate-800 text-slate-500 font-mono text-xs p-1.5 rounded flex items-center gap-2">
                            <i class="fas fa-lock text-rose-900"></i> 
                            <span class="blur-[2px] transition-all duration-500 row-text">${r.split(' ')[0]}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    setupEvents() {
        this.btnSearch = this.container.querySelector('#inf-btn-search');
        this.btnAutorun = this.container.querySelector('#inf-btn-autorun');
        this.btnReset = this.container.querySelector('#inf-btn-reset');
        this.resultsBox = this.container.querySelector('#inf-results');
        
        this.reqAnim = this.container.querySelector('#inf-network-req');
        this.resAnim = this.container.querySelector('#inf-network-res');

        this.btnSearch.addEventListener('click', () => this.runSequence());
        this.btnAutorun.addEventListener('click', () => this.runSequence());
        
        this.btnReset.addEventListener('click', () => {
            clearTimeout(this.interval);
            this.resultsBox.innerHTML = '';
            this.reqAnim.style.opacity = '0';
            this.resAnim.style.opacity = '0';
            
            // Reset highlighting
            for(let i=1; i<=3; i++) {
                const b = this.container.querySelector(`#bucket-${i}`);
                if(b) b.classList.replace('bg-slate-800', 'bg-slate-900');
                if(b) b.classList.replace('border-emerald-500', 'border-slate-700');
                
                // reset blur
                const rows = b.querySelectorAll('.row-text');
                rows.forEach(r => {
                    r.classList.add('blur-[2px]');
                    r.classList.remove('text-emerald-300');
                    r.classList.add('text-slate-500');
                });
            }
        });
    }

    runSequence() {
        this.btnReset.click();
        const min = parseInt(this.container.querySelector('#inf-min').value) || 100;
        const max = parseInt(this.container.querySelector('#inf-max').value) || 200;
        
        // Very basic logic to decide bucket
        let targetBucket = 1;
        if (min >= 200 && max <= 300) targetBucket = 2;
        if (min >= 300) targetBucket = 3;

        // Step 1: Client looks at map and sends request
        this.reqAnim.innerHTML = `<div class="mb-1">מבקש Bucket ${targetBucket}...</div><i class="fas fa-arrow-left text-xl animate-pulse"></i>`;
        this.reqAnim.style.opacity = '1';

        this.interval = setTimeout(() => {
            this.reqAnim.style.opacity = '0';
            
            // Step 2: Server finds bucket
            const b = this.container.querySelector(`#bucket-${targetBucket}`);
            b.classList.replace('bg-slate-900', 'bg-slate-800');
            b.classList.replace('border-slate-700', 'border-emerald-500');

            setTimeout(() => {
                // Step 3: Server sends encrypted rows back
                this.resAnim.style.opacity = '1';
                
                setTimeout(() => {
                    this.resAnim.style.opacity = '0';
                    b.classList.replace('bg-slate-800', 'bg-slate-900');
                    b.classList.replace('border-emerald-500', 'border-slate-700');
                    
                    // Step 4: Client decrypts
                    this.resultsBox.innerHTML = '<div class="text-slate-400 mb-2 animate-pulse">מפענח ומסנן...</div>';
                    
                    setTimeout(() => {
                        const trueValues = targetBucket === 1 ? [150, 180, 120] : targetBucket === 2 ? [250, 220] : [350, 310, 390];
                        let finalHtml = '';
                        
                        trueValues.forEach(v => {
                            if (v >= min && v <= max) {
                                finalHtml += `<div class="mb-1"><i class="fas fa-check text-emerald-500 mr-1"></i> שכר: $${v}</div>`;
                            } else {
                                finalHtml += `<div class="mb-1 text-slate-600"><i class="fas fa-times mr-1"></i> נפסל בסינון צד לקוח ($${v})</div>`;
                            }
                        });
                        
                        this.resultsBox.innerHTML = finalHtml;
                        
                        // Visually unblur the rows on the server just for pedagogical effect (in reality they stay encrypted)
                        const rows = b.querySelectorAll('.row-text');
                        rows.forEach((r, idx) => {
                            r.classList.remove('blur-[2px]');
                            r.classList.replace('text-slate-500', 'text-emerald-300');
                            r.innerText = `${r.innerText.split(' ')[0]} ($${trueValues[idx]})`;
                        });
                        
                    }, 1000);

                }, 1500);

            }, 1000);

        }, 1500);
    }
}

// ==========================================
// 4. SimDataCenterTiers (tab-datacenter)
// ==========================================
class SimDataCenterTiers {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.tier = 1;
        this.render();
        this.setupEvents();
        this.renderTier();
    }

    render() {
        this.container.innerHTML = `
            <div class="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 relative overflow-hidden font-sans w-full" dir="rtl">
                <!-- Header -->
                <div class="text-center mb-6 relative z-20">
                    <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-500 mb-3">
                        <i class="fas fa-building mr-2 text-blue-400"></i> יתירות מרכזי נתונים (Tiers 1-4)
                    </h3>
                    <p class="text-slate-400 text-lg">בחנו כיצד כל רמה מתמודדת עם נפילת חשמל פתאומית</p>
                </div>

                <!-- Tier Selector -->
                <div class="flex flex-wrap justify-center gap-2 mb-8 relative z-20">
                    <button class="tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-blue-600 text-white shadow-lg" data-tier="1">Tier 1 (Base)</button>
                    <button class="tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-slate-800 text-slate-400 hover:text-white" data-tier="2">Tier 2 (Redundant)</button>
                    <button class="tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-slate-800 text-slate-400 hover:text-white" data-tier="3">Tier 3 (Maint.)</button>
                    <button class="tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-slate-800 text-slate-400 hover:text-white" data-tier="4">Tier 4 (Fault Tolerant)</button>
                </div>

                <!-- Simulation Area -->
                <div class="bg-slate-950 rounded-2xl p-6 border border-slate-800 relative min-h-[300px] flex flex-col items-center">
                    
                    <!-- Power Grid -->
                    <div id="dc-power-container" class="flex flex-wrap gap-8 mb-12 w-full justify-center">
                        <!-- Rendered by JS -->
                    </div>

                    <!-- Servers -->
                    <div class="bg-slate-800 p-6 rounded-xl border-2 border-slate-700 w-full max-w-2xl text-center relative mt-auto">
                        <div class="absolute -top-3 right-1/2 translate-x-1/2 bg-blue-900 text-blue-200 text-xs font-bold px-4 py-1 rounded-full border border-blue-700">Server Rack</div>
                        <div id="dc-server-status" class="flex justify-center gap-4 text-emerald-400 text-4xl mt-2 transition-colors duration-1000">
                            <i class="fas fa-server"></i>
                            <i class="fas fa-server"></i>
                            <i class="fas fa-server"></i>
                        </div>
                        <div id="dc-server-text" class="text-emerald-400 font-bold mt-4 text-xl">100% Uptime</div>
                    </div>

                </div>

                <!-- Footer Controls -->
                <div class="flex justify-center gap-4 mt-8 pt-6 border-t border-slate-800 relative z-20">
                    <button id="dc-btn-kill" class="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-lg shadow-rose-900/50 flex items-center gap-2">
                        <i class="fas fa-bolt"></i> נתק חשמל ראשי!
                    </button>
                    <button id="dc-btn-reset" class="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-plug"></i> חבר חזרה (איפוס)
                    </button>
                    <button id="dc-btn-autorun" class="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg flex items-center gap-2">
                        <i class="fas fa-play"></i> אוטומטי
                    </button>
                </div>
            </div>
        `;
    }

    setupEvents() {
        const btns = this.container.querySelectorAll('.tier-btn');
        btns.forEach(b => {
            b.addEventListener('click', (e) => {
                btns.forEach(btn => btn.className = 'tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-slate-800 text-slate-400 hover:text-white');
                e.target.className = 'tier-btn px-4 py-2 rounded-lg font-bold transition-all bg-blue-600 text-white shadow-lg';
                this.tier = parseInt(e.target.getAttribute('data-tier'));
                this.renderTier();
            });
        });

        this.container.querySelector('#dc-btn-kill').addEventListener('click', () => this.triggerFailure());
        this.container.querySelector('#dc-btn-reset').addEventListener('click', () => this.renderTier());
        
        this.container.querySelector('#dc-btn-autorun').addEventListener('click', () => {
            this.tier = 1;
            this.container.querySelector('.tier-btn[data-tier="1"]').click();
            let currentStep = 1;
            const cycle = setInterval(() => {
                this.triggerFailure();
                setTimeout(() => {
                    currentStep++;
                    if (currentStep > 4) {
                        clearInterval(cycle);
                    } else {
                        this.container.querySelector(`.tier-btn[data-tier="${currentStep}"]`).click();
                    }
                }, 3000);
            }, 4000);
        });
    }

    renderTier() {
        const powerContainer = this.container.querySelector('#dc-power-container');
        
        // Reset server visually
        const serverStatus = this.container.querySelector('#dc-server-status');
        const serverText = this.container.querySelector('#dc-server-text');
        serverStatus.className = 'flex justify-center gap-4 text-emerald-400 text-4xl mt-2 transition-colors duration-1000';
        serverText.className = 'text-emerald-400 font-bold mt-4 text-xl';
        serverText.innerText = '100% Uptime - פועל כרגיל';

        let html = '';
        
        // All tiers have primary power
        html += `
            <div id="pwr-main" class="flex flex-col items-center">
                <div class="bg-amber-500 text-amber-950 p-4 rounded-full w-16 h-16 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-all duration-500 mb-2 z-10 relative">
                    <i class="fas fa-bolt text-2xl"></i>
                </div>
                <div class="text-slate-300 font-bold text-sm text-center">חברת החשמל<br>(Primary)</div>
                <div class="w-1 h-12 bg-amber-500 mt-2 pwr-line transition-colors duration-500"></div>
            </div>
        `;

        if (this.tier >= 2) {
            html += `
                <div id="pwr-ups" class="flex flex-col items-center">
                    <div class="bg-blue-500 text-white p-4 rounded-full w-16 h-16 flex items-center justify-center shadow-lg transition-all duration-500 mb-2 z-10 relative">
                        <i class="fas fa-car-battery text-2xl"></i>
                    </div>
                    <div class="text-slate-300 font-bold text-sm text-center">UPS גיבוי<br>(Redundant)</div>
                    <div class="w-1 h-12 bg-blue-500 mt-2 pwr-line-backup transition-colors duration-500 opacity-30"></div>
                </div>
            `;
        }

        if (this.tier >= 3) {
            html += `
                <div id="pwr-gen" class="flex flex-col items-center">
                    <div class="bg-emerald-600 text-white p-4 rounded-full w-16 h-16 flex items-center justify-center shadow-lg transition-all duration-500 mb-2 z-10 relative">
                        <i class="fas fa-gas-pump text-2xl"></i>
                    </div>
                    <div class="text-slate-300 font-bold text-sm text-center">גנרטור<br>(N+1)</div>
                    <div class="w-1 h-12 bg-emerald-600 mt-2 pwr-line-backup transition-colors duration-500 opacity-30"></div>
                </div>
            `;
        }

        if (this.tier >= 4) {
            html += `
                <div id="pwr-path2" class="flex flex-col items-center">
                    <div class="bg-amber-500 text-amber-950 p-4 rounded-full w-16 h-16 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-all duration-500 mb-2 z-10 relative">
                        <i class="fas fa-random text-2xl"></i>
                    </div>
                    <div class="text-slate-300 font-bold text-sm text-center">נתיב כפול<br>(Active-Active)</div>
                    <div class="w-1 h-12 bg-amber-500 mt-2 pwr-line-backup transition-colors duration-500 opacity-30"></div>
                </div>
            `;
        }

        powerContainer.innerHTML = html;
    }

    triggerFailure() {
        // Kill main power
        const main = this.container.querySelector('#pwr-main > div:first-child');
        const mainLine = this.container.querySelector('.pwr-line');
        if (main) {
            main.className = 'bg-slate-800 text-slate-600 p-4 rounded-full w-16 h-16 flex items-center justify-center shadow-none transition-all duration-500 mb-2 z-10 relative border border-slate-700';
            mainLine.className = 'w-1 h-12 bg-slate-800 mt-2 pwr-line transition-colors duration-500';
        }

        const serverStatus = this.container.querySelector('#dc-server-status');
        const serverText = this.container.querySelector('#dc-server-text');

        if (this.tier === 1) {
            // Dies completely
            setTimeout(() => {
                serverStatus.className = 'flex justify-center gap-4 text-rose-500 text-4xl mt-2 transition-colors duration-500';
                serverText.className = 'text-rose-500 font-bold mt-4 text-xl';
                serverText.innerText = 'CRITICAL FAILURE - שרתים קרסו!';
            }, 300);
        } else {
            // Activate backups
            setTimeout(() => {
                const backups = this.container.querySelectorAll('.pwr-line-backup');
                backups.forEach(b => b.classList.remove('opacity-30'));
                
                if (this.tier === 2) {
                    serverText.innerHTML = 'UPS הופעל - השרתים ניצלו <span class="text-sm block text-amber-400 mt-1">אזהרה: זמן סוללה מוגבל</span>';
                    serverStatus.className = 'flex justify-center gap-4 text-amber-400 text-4xl mt-2 transition-colors duration-500';
                    serverText.className = 'text-amber-400 font-bold mt-4 text-xl text-center';
                } else if (this.tier === 3) {
                    serverText.innerHTML = 'גנרטור הופעל - השרתים ניצלו <span class="text-sm block text-emerald-400 mt-1">N+1 Redundancy שומר על המערכת</span>';
                } else if (this.tier === 4) {
                    serverText.innerHTML = 'ניתוב אוטומטי - ללא זעזוע <span class="text-sm block text-blue-400 mt-1">Fault Tolerance מלא!</span>';
                    serverStatus.className = 'flex justify-center gap-4 text-blue-400 text-4xl mt-2 transition-colors duration-500';
                    serverText.className = 'text-blue-400 font-bold mt-4 text-xl text-center';
                }
            }, 300);
        }
    }
}

// ==========================================
// Initialization
// ==========================================
function initChap5Simulations() {
    new SimRelationalDB('sim-container-relational');
    new SimSqlInjection('sim-container-sqli');
    new SimInferenceAttack('sim-container-dbencryption');
    new SimDataCenterTiers('sim-container-datacenter');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap5Simulations);
} else {
    initChap5Simulations();
}

