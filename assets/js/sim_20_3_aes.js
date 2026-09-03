/**
 * Chapter 20 - Simulation 3: AES Round Stages
 * Pedagogical Goal: Visually demonstrate the 4 stages of an AES round (SubBytes, ShiftRows, MixColumns, AddRoundKey) on a 4x4 State array.
 */

(function () {
    const SIM_CONTAINER_ID = 'sim-container-aes';

    class AESSimulation {
        constructor(containerId) {
            this.container = document.getElementById(containerId);
            if (!this.container) return;

            // 4x4 matrix representation
            this.initialState = [
                ['19', '3D', 'E3', 'BE'],
                ['A0', 'F4', 'E2', '2B'],
                ['9A', 'C6', '8D', '2A'],
                ['E9', 'F8', '48', '08']
            ];

            this.state = {
                matrix: JSON.parse(JSON.stringify(this.initialState)),
                step: 0,
                autoRunActive: false
            };

            this.init();
        }

        init() {
            this.renderStructure();
            this.bindEvents();
            this.renderState();
        }

        renderStructure() {
            this.container.innerHTML = `
                <div class="w-full bg-slate-900 rounded-2xl overflow-hidden font-sans text-slate-200 flex flex-col relative" style="min-height: 550px;">
                    
                    <!-- Header -->
                    <div class="p-4 border-b border-slate-700 bg-slate-950 flex flex-wrap justify-between items-center gap-4 z-10">
                        <div>
                            <h3 class="text-xl font-bold text-indigo-400 flex items-center gap-2 m-0">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                                מעבדת סבב AES (מטריצת ה-State)
                            </h3>
                            <p class="text-xs text-slate-400 m-0 mt-1">הדמיית 4 הפעולות במטריצת 16 הבתים (128 ביט)</p>
                        </div>
                        <div class="flex gap-3">
                            <button id="aes-btn-autorun" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-sm transition-all shadow-md active:scale-95 flex items-center gap-2">
                                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M4.5 3.5v13L16.5 10 4.5 3.5z"></path></svg>
                                הפעלה אוטומטית
                            </button>
                            <button id="aes-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-bold transition-all active:scale-95">
                                איפוס
                            </button>
                        </div>
                    </div>

                    <!-- Main Content Grid -->
                    <div class="p-6 flex-1 flex flex-col lg:flex-row gap-8 items-center justify-around z-10">
                        
                        <!-- Left: The State Matrix -->
                        <div class="flex flex-col items-center">
                            <div class="bg-slate-800/90 p-6 rounded-2xl border border-slate-700 shadow-2xl relative">
                                <div class="text-center text-indigo-300 mb-4 font-mono text-sm tracking-widest font-bold uppercase">מערך המצב - State (4x4 Bytes)</div>
                                
                                <div id="aes-matrix" class="grid grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-700">
                                    <!-- Populated by JS -->
                                </div>

                                <div id="aes-matrix-overlay" class="absolute inset-0 pointer-events-none rounded-2xl border-2 border-transparent transition-all duration-500"></div>
                            </div>
                        </div>

                        <!-- Right: Pipeline Controls -->
                        <div class="w-full max-w-md flex flex-col gap-4">
                            
                            <!-- Steps Pipeline -->
                            <div class="bg-slate-950/80 rounded-xl p-3 border border-slate-800 flex flex-col gap-2 relative">
                                
                                <div id="step-btn-1" class="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 transition-all opacity-40">
                                    <div class="w-7 h-7 rounded-full bg-blue-900/50 border border-blue-500 text-blue-400 flex items-center justify-center font-bold text-xs">1</div>
                                    <div class="flex-1">
                                        <div class="font-bold text-white text-sm">SubBytes (החלפת בתים)</div>
                                        <div class="text-xs text-slate-400">החלפה דרך S-Box לא-ליניארי (בלבול)</div>
                                    </div>
                                </div>
                                
                                <div id="step-btn-2" class="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 transition-all opacity-40">
                                    <div class="w-7 h-7 rounded-full bg-emerald-900/50 border border-emerald-500 text-emerald-400 flex items-center justify-center font-bold text-xs">2</div>
                                    <div class="flex-1">
                                        <div class="font-bold text-white text-sm">ShiftRows (הזזת שורות)</div>
                                        <div class="text-xs text-slate-400">הזזה מעגלית של שורות 1, 2, 3</div>
                                    </div>
                                </div>

                                <div id="step-btn-3" class="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 transition-all opacity-40">
                                    <div class="w-7 h-7 rounded-full bg-amber-900/50 border border-amber-500 text-amber-400 flex items-center justify-center font-bold text-xs">3</div>
                                    <div class="flex-1">
                                        <div class="font-bold text-white text-sm">MixColumns (ערבוב עמודות)</div>
                                        <div class="text-xs text-slate-400">טרנספורמציה מתמטית בעמודה (דיפוזיה)</div>
                                    </div>
                                </div>

                                <div id="step-btn-4" class="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 transition-all opacity-40">
                                    <div class="w-7 h-7 rounded-full bg-rose-900/50 border border-rose-500 text-rose-400 flex items-center justify-center font-bold text-xs">4</div>
                                    <div class="flex-1">
                                        <div class="font-bold text-white text-sm">AddRoundKey (הוספת מפתח)</div>
                                        <div class="text-xs text-slate-400">XOR עם מפתח הסבב הסודי</div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div id="aes-explanation" class="text-slate-300 text-sm leading-relaxed bg-slate-950/90 p-4 rounded-xl border border-slate-800 min-h-[90px] shadow-inner">
                                    <!-- Explanation text -->
                                </div>
                            </div>

                            <button id="aes-btn-next" class="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 text-base">
                                הפעל שלב 1
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        bindEvents() {
            const nextBtn = document.getElementById('aes-btn-next');
            const resetBtn = document.getElementById('aes-btn-reset');
            const autoBtn = document.getElementById('aes-btn-autorun');

            if (nextBtn) nextBtn.addEventListener('click', () => this.nextStep());
            if (resetBtn) resetBtn.addEventListener('click', () => this.resetSim());
            if (autoBtn) autoBtn.addEventListener('click', () => this.autoRun());
        }

        renderMatrix() {
            const matrixEl = document.getElementById('aes-matrix');
            if (!matrixEl) return;
            matrixEl.innerHTML = '';
            
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) {
                    const cellId = 'aes-cell-' + r + '-' + c;
                    const div = document.createElement('div');
                    div.id = cellId;
                    div.className = 'w-12 h-12 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-600 font-mono text-base font-bold text-slate-300 transition-all duration-500 relative overflow-hidden';
                    
                    const span = document.createElement('span');
                    span.className = 'relative z-10 transition-all duration-300';
                    span.textContent = this.state.matrix[r][c];
                    
                    div.appendChild(span);
                    matrixEl.appendChild(div);
                }
            }
        }

        renderState() {
            const exp = document.getElementById('aes-explanation');
            const btn = document.getElementById('aes-btn-next');
            const overlay = document.getElementById('aes-matrix-overlay');
            if (!exp || !btn || !overlay) return;

            // Reset pipeline styling
            for (let i = 1; i <= 4; i++) {
                const stepEl = document.getElementById('step-btn-' + i);
                if (stepEl) {
                    stepEl.style.opacity = '0.4';
                    stepEl.style.borderColor = '#1e293b'; // border-slate-800
                    stepEl.style.backgroundColor = '#0f172a'; // bg-slate-900
                    stepEl.style.boxShadow = 'none';
                }
            }

            overlay.className = 'absolute inset-0 pointer-events-none rounded-2xl transition-all duration-500';
            overlay.style.border = '2px solid transparent';
            overlay.style.boxShadow = 'none';

            switch (this.state.step) {
                case 0:
                    this.state.matrix = JSON.parse(JSON.stringify(this.initialState));
                    this.renderMatrix();
                    exp.innerHTML = `<strong>מצב התחלתי:</strong> מטריצת ה-State מכילה 16 בתים (128 ביט) מסודרים ב-4 שורות ו-4 עמודות (בבסיס הקסדצימלי). לחצו להפעלת הסבב.`;
                    btn.innerText = 'הפעל שלב 1 (SubBytes)';
                    btn.className = 'w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95';
                    break;

                case 1:
                    // SubBytes
                    this.activateStep(1, 'blue');
                    exp.innerHTML = `<strong class="text-blue-400">1. החלפת בתים (SubBytes):</strong> כל בית במטריצה מוחלף בערך חדש לפי טבלת S-Box לא-ליניארית. זה מייצר <strong>בלבול (Confusion)</strong> גבוה.`;
                    overlay.style.borderColor = '#3b82f6';
                    overlay.style.boxShadow = 'inset 0 0 20px rgba(59,130,246,0.3)';
                    
                    for (let r = 0; r < 4; r++) {
                        for (let c = 0; c < 4; c++) {
                            const cell = document.getElementById('aes-cell-' + r + '-' + c);
                            if (cell) {
                                setTimeout(() => {
                                    cell.style.backgroundColor = 'rgba(30, 58, 138, 0.4)'; // bg-blue-900/40
                                    cell.style.borderColor = '#3b82f6'; // border-blue-500
                                    cell.style.color = '#60a5fa'; // text-blue-400
                                    const s = cell.querySelector('span');
                                    if (s) s.style.transform = 'scale(1.25)';
                                    setTimeout(() => {
                                        const newVal = Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0');
                                        this.state.matrix[r][c] = newVal;
                                        if (s) {
                                            s.textContent = newVal;
                                            s.style.transform = 'scale(1)';
                                        }
                                    }, 200);
                                }, (r * 4 + c) * 40);
                            }
                        }
                    }
                    btn.innerText = 'המשך לשלב 2 (ShiftRows)';
                    btn.className = 'w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95';
                    break;

                case 2:
                    // ShiftRows
                    this.activateStep(2, 'emerald');
                    exp.innerHTML = `<strong class="text-emerald-400">2. הזזת שורות (ShiftRows):</strong> שורה 0 לא זזה, שורה 1 זזה שמאלה בית 1, שורה 2 זזה 2 בתים, ושורה 3 זזה 3 בתים.`;
                    overlay.style.borderColor = '#10b981';
                    overlay.style.boxShadow = 'inset 0 0 20px rgba(16,185,129,0.3)';
                    
                    let newM = JSON.parse(JSON.stringify(this.state.matrix));
                    newM[1] = [newM[1][1], newM[1][2], newM[1][3], newM[1][0]];
                    newM[2] = [newM[2][2], newM[2][3], newM[2][0], newM[2][1]];
                    newM[3] = [newM[3][3], newM[3][0], newM[3][1], newM[3][2]];
                    
                    setTimeout(() => {
                        this.state.matrix = newM;
                        this.renderMatrix();
                        for (let r = 1; r < 4; r++) {
                            for (let c = 0; c < 4; c++) {
                                const cell = document.getElementById('aes-cell-' + r + '-' + c);
                                if (cell) {
                                    cell.style.backgroundColor = 'rgba(6, 78, 59, 0.4)'; // bg-emerald-900/40
                                    cell.style.borderColor = '#10b981'; // border-emerald-500
                                    cell.style.color = '#6ee7b7'; // text-emerald-300
                                }
                            }
                        }
                    }, 400);
                    btn.innerText = 'המשך לשלב 3 (MixColumns)';
                    btn.className = 'w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95';
                    break;

                case 3:
                    // MixColumns
                    this.activateStep(3, 'amber');
                    exp.innerHTML = `<strong class="text-amber-400">3. ערבוב עמודות (MixColumns):</strong> חישוב מתמטי על כל עמודה כך שכל בית הופך לשילוב של כל ארבעת הבתים. מייצר <strong>דיפוזיה (Diffusion)</strong> מלאה.`;
                    overlay.style.borderColor = '#f59e0b';
                    overlay.style.boxShadow = 'inset 0 0 20px rgba(245,158,11,0.3)';
                    
                    this.renderMatrix();
                    for (let c = 0; c < 4; c++) {
                        setTimeout(() => {
                            for (let r = 0; r < 4; r++) {
                                const cell = document.getElementById('aes-cell-' + r + '-' + c);
                                if (cell) {
                                    cell.style.backgroundColor = 'rgba(120, 53, 15, 0.4)'; // bg-amber-900/40
                                    cell.style.borderColor = '#f59e0b'; // border-amber-500
                                    cell.style.color = '#fcd34d'; // text-amber-300
                                    const s = cell.querySelector('span');
                                    if (s) {
                                        s.style.opacity = '0';
                                        setTimeout(() => {
                                            const newVal = Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0');
                                            this.state.matrix[r][c] = newVal;
                                            s.textContent = newVal;
                                            s.style.opacity = '1';
                                        }, 200);
                                    }
                                }
                            }
                        }, c * 250);
                    }
                    btn.innerText = 'המשך לשלב 4 (AddRoundKey)';
                    btn.className = 'w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95';
                    break;

                case 4:
                    // AddRoundKey
                    this.activateStep(4, 'rose');
                    exp.innerHTML = `<strong class="text-rose-400">4. הוספת מפתח סבב (AddRoundKey):</strong> פעולת XOR בינארית של מטריצת המצב עם מפתח הסבב. זהו השלב היחיד שמכניס את המפתח הסודי!`;
                    overlay.style.borderColor = '#e11d48';
                    overlay.style.boxShadow = 'inset 0 0 20px rgba(225,29,72,0.3)';
                    
                    this.renderMatrix();
                    for (let r = 0; r < 4; r++) {
                        for (let c = 0; c < 4; c++) {
                            const cell = document.getElementById('aes-cell-' + r + '-' + c);
                            if (cell) {
                                setTimeout(() => {
                                    cell.style.backgroundColor = 'rgba(136, 19, 55, 0.4)'; // bg-rose-900/40
                                    cell.style.borderColor = '#e11d48'; // border-rose-500
                                    cell.style.color = '#fda4af'; // text-rose-300
                                    const s = cell.querySelector('span');
                                    if (s) {
                                        s.style.transform = 'scale(1.1)';
                                        setTimeout(() => {
                                            const newVal = Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0');
                                            this.state.matrix[r][c] = newVal;
                                            s.textContent = newVal;
                                            s.style.transform = 'scale(1)';
                                        }, 150);
                                    }
                                }, Math.random() * 500);
                            }
                        }
                    }
                    btn.innerText = 'סבב הושלם! לחצו לאיפוס';
                    btn.className = 'w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95';
                    break;

                case 5:
                    this.resetSim();
                    break;
            }
        }

        activateStep(stepNum, color) {
            const stepEl = document.getElementById('step-btn-' + stepNum);
            if (stepEl) {
                stepEl.style.opacity = '1';
                stepEl.style.borderColor = '#818cf8'; // border-indigo-400
                stepEl.style.backgroundColor = '#1e293b'; // bg-slate-800
                stepEl.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
            }
        }

        nextStep() {
            if (this.state.step >= 5) {
                this.resetSim();
            } else {
                this.state.step++;
                this.renderState();
            }
        }

        resetSim() {
            this.state.step = 0;
            this.state.autoRunActive = false;
            this.renderState();
        }

        async autoRun() {
            if (this.state.autoRunActive) return;
            this.resetSim();
            this.state.autoRunActive = true;
            
            for (let i = 1; i <= 4; i++) {
                if (!this.state.autoRunActive) break;
                this.nextStep();
                await this.sleep(2000);
            }
            this.state.autoRunActive = false;
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => new AESSimulation(SIM_CONTAINER_ID));
    } else {
        new AESSimulation(SIM_CONTAINER_ID);
    }
})();
