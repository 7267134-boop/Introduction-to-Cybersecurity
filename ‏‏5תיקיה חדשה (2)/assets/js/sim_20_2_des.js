/**
 * Chapter 20 - Simulation 2: DES Feistel Network Round
 * Pedagogical Goal: Visually demonstrate how a single round of DES works.
 * Shows L and R splitting, the F-function, XOR, and Swapping.
 */

(function () {
    const SIM_CONTAINER_ID = 'sim-container-des';

    class DESSimulation {
        constructor(containerId) {
            this.container = document.getElementById(containerId);
            if (!this.container) return;

            this.state = {
                leftHalf: '1010101010101010', // Simplified to 16 bits for visualization (normally 32)
                rightHalf: '1100110011001100',
                subKey:    '1111000011110000',
                step: 0, 
                // Steps:
                // 0: Initial
                // 1: Expand R (F-function part 1)
                // 2: XOR with Subkey (F-function part 2)
                // 3: S-Box Substitution (F-function part 3)
                // 4: P-Box Permutation (F-function part 4)
                // 5: XOR with Left Half
                // 6: Swap and Output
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
                <div class="absolute inset-0 bg-slate-900 overflow-hidden font-sans text-slate-200">
                    
                    <!-- Background Grid -->
                    <div class="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 pointer-events-none"></div>
                    
                    <!-- Header -->
                    <div class="relative z-10 p-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur-md flex justify-between items-center">
                        <div>
                            <h3 class="text-xl font-bold text-white flex items-center gap-2">
                                <i class="fas fa-microchip text-emerald-400"></i> מעבדת רשת פייסטל (DES)
                            </h3>
                            <p class="text-sm text-slate-400">צפו בפירוק לשלבים של סבב הצפנה יחיד (מתוך 16) ב-DES</p>
                        </div>
                        <div class="flex gap-3">
                            <button id="des-btn-autorun" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition-all shadow-[0_0_15px_rgba(79,70,229,0.5)] flex items-center gap-2">
                                <i class="fas fa-play"></i> הפעלה אוטומטית
                            </button>
                            <button id="des-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                                <i class="fas fa-redo"></i> איפוס
                            </button>
                        </div>
                    </div>

                    <!-- Main Content -->
                    <div class="relative z-10 p-6 h-[calc(100%-80px)] flex flex-col md:flex-row gap-6">
                        
                        <!-- Left Panel: Controls and Explanation -->
                        <div class="w-full md:w-1/3 bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-2xl p-5 flex flex-col shadow-xl">
                            <h4 class="text-lg font-bold text-white mb-4 border-b border-slate-700 pb-2">קלט הסבב</h4>
                            
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">חצי שמאלי ($L_{i-1}$):</label>
                                    <input type="text" id="des-input-l" value="${this.state.leftHalf}" class="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-blue-400 font-mono tracking-widest focus:border-blue-500 focus:outline-none transition-colors" maxlength="16">
                                </div>
                                
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">חצי ימני ($R_{i-1}$):</label>
                                    <input type="text" id="des-input-r" value="${this.state.rightHalf}" class="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-emerald-400 font-mono tracking-widest focus:border-emerald-500 focus:outline-none transition-colors" maxlength="16">
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">מפתח-משנה לסבב זה ($K_i$):</label>
                                    <input type="text" id="des-input-k" value="${this.state.subKey}" class="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-rose-400 font-mono tracking-widest focus:border-rose-500 focus:outline-none transition-colors" maxlength="16">
                                </div>
                                
                                <div class="text-xs text-slate-400 italic">
                                    הערה: לצורך ההמחשה, השתמשנו בבלוקים של 16 ביטים (במקום 32 ביטים ב-DES האמיתי).
                                </div>
                            </div>

                            <div class="mt-8 flex-1">
                                <h4 class="text-lg font-bold text-white mb-2 border-b border-slate-700 pb-2">הסבר השלב הנוכחי:</h4>
                                <div id="des-explanation" class="text-slate-300 text-sm leading-relaxed bg-slate-900/50 p-4 rounded-lg border border-slate-700 min-h-[120px]">
                                    <!-- Populated via JS -->
                                </div>
                            </div>

                            <button id="des-btn-next" class="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-all shadow-[0_0_10px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2">
                                לשלב הבא <i class="fas fa-arrow-left"></i>
                            </button>
                        </div>

                        <!-- Right Panel: Visualization -->
                        <div class="w-full md:w-2/3 bg-slate-900/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center shadow-inner">
                            
                            <!-- Initial Inputs -->
                            <div class="flex justify-between w-full max-w-lg mb-8">
                                <div class="flex flex-col items-center">
                                    <span class="text-sm text-slate-400 mb-1">Left Half ($L_{i-1}$)</span>
                                    <div id="vis-l-in" class="bg-blue-900/40 border-2 border-blue-500 text-blue-400 font-mono px-4 py-2 rounded shadow-[0_0_15px_rgba(59,130,246,0.2)] tracking-widest text-lg transition-all duration-500">
                                        ${this.state.leftHalf}
                                    </div>
                                </div>
                                <div class="flex flex-col items-center">
                                    <span class="text-sm text-slate-400 mb-1">Right Half ($R_{i-1}$)</span>
                                    <div id="vis-r-in" class="bg-emerald-900/40 border-2 border-emerald-500 text-emerald-400 font-mono px-4 py-2 rounded shadow-[0_0_15px_rgba(16,185,129,0.2)] tracking-widest text-lg transition-all duration-500 relative z-10">
                                        ${this.state.rightHalf}
                                    </div>
                                </div>
                            </div>

                            <!-- Lines and Arrows -->
                            <div class="relative w-full max-w-lg flex-1 min-h-[300px]">
                                
                                <!-- Left Line (Drops straight down until XOR) -->
                                <div class="absolute left-[15%] top-0 bottom-[20%] w-0.5 bg-blue-500/50 z-0 border-l border-blue-400 border-dashed opacity-50"></div>
                                
                                <!-- Right Line (Drops straight down) -->
                                <div class="absolute right-[15%] top-0 bottom-0 w-0.5 bg-emerald-500/50 z-0 border-l border-emerald-400 border-dashed opacity-50"></div>
                                
                                <!-- Right to F-box Arrow -->
                                <div class="absolute right-[15%] top-[10%] w-[35%] h-0.5 bg-emerald-500/50 z-0">
                                    <div class="absolute -left-2 -top-1.5 text-emerald-500 text-xs"><i class="fas fa-caret-left"></i></div>
                                </div>

                                <!-- F-Function Box -->
                                <div id="vis-f-box" class="absolute top-[15%] left-[20%] right-[20%] h-40 bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl flex flex-col items-center justify-center p-4 transition-all duration-500 z-20">
                                    <div class="absolute -top-3 bg-slate-800 px-2 text-slate-300 font-bold text-sm">פונקציית $F$</div>
                                    
                                    <div id="vis-f-content" class="w-full flex flex-col items-center space-y-3 opacity-0 transition-opacity duration-500">
                                        <!-- Expansion -->
                                        <div class="flex items-center gap-2">
                                            <span class="text-xs text-slate-500">E</span>
                                            <div id="vis-f-expand" class="bg-emerald-900/20 border border-emerald-500/30 text-emerald-400/50 font-mono px-2 py-1 rounded text-sm tracking-widest">
                                                -
                                            </div>
                                        </div>
                                        
                                        <!-- XOR with Key -->
                                        <div class="flex items-center gap-2">
                                            <span class="text-xs text-slate-500"><i class="fas fa-key text-rose-400"></i></span>
                                            <div id="vis-f-key" class="bg-rose-900/20 border border-rose-500/30 text-rose-400/50 font-mono px-2 py-1 rounded text-sm tracking-widest">
                                                ${this.state.subKey}
                                            </div>
                                        </div>
                                        
                                        <!-- S-Boxes -->
                                        <div class="flex gap-2">
                                            <div class="w-8 h-6 bg-slate-700 border border-slate-500 rounded flex items-center justify-center text-xs text-slate-300">S1</div>
                                            <div class="w-8 h-6 bg-slate-700 border border-slate-500 rounded flex items-center justify-center text-xs text-slate-300">S2</div>
                                            <div class="w-8 h-6 bg-slate-700 border border-slate-500 rounded flex items-center justify-center text-xs text-slate-300">S3</div>
                                            <div class="w-8 h-6 bg-slate-700 border border-slate-500 rounded flex items-center justify-center text-xs text-slate-300">S4</div>
                                        </div>
                                        
                                        <!-- Output of F -->
                                        <div id="vis-f-out" class="bg-amber-900/40 border border-amber-500 text-amber-400 font-mono px-3 py-1 rounded shadow-[0_0_10px_rgba(245,158,11,0.2)] tracking-widest">
                                            -
                                        </div>
                                    </div>
                                </div>

                                <!-- Output from F to XOR -->
                                <div class="absolute top-[55%] left-[15%] w-[35%] h-0.5 bg-amber-500/50 z-0">
                                    <div class="absolute -left-2 -top-1.5 text-amber-500 text-xs"><i class="fas fa-caret-left"></i></div>
                                </div>

                                <!-- XOR Node -->
                                <div id="vis-xor-node" class="absolute left-[15%] top-[55%] w-10 h-10 -ml-5 -mt-5 rounded-full bg-slate-800 border-2 border-slate-500 flex items-center justify-center text-xl text-slate-300 z-20 transition-all duration-500">
                                    <i class="fas fa-plus"></i>
                                </div>

                                <!-- Cross Over (Swap) Lines -->
                                <svg class="absolute bottom-0 left-0 w-full h-[20%] z-10" preserveAspectRatio="none" viewBox="0 0 100 100">
                                    <path d="M 15 0 C 15 50, 85 50, 85 100" fill="none" stroke="rgba(16, 185, 129, 0.5)" stroke-width="1.5" stroke-dasharray="4" id="path-r-to-l" />
                                    <path d="M 85 0 C 85 50, 15 50, 15 100" fill="none" stroke="rgba(59, 130, 246, 0.5)" stroke-width="1.5" stroke-dasharray="4" id="path-l-to-r" />
                                </svg>
                            </div>

                            <!-- Final Outputs -->
                            <div class="flex justify-between w-full max-w-lg mt-4 z-20">
                                <div class="flex flex-col items-center">
                                    <div id="vis-l-out" class="bg-slate-800 border border-slate-600 text-slate-500 font-mono px-4 py-2 rounded tracking-widest text-lg transition-all duration-500">
                                        -
                                    </div>
                                    <span class="text-sm text-slate-400 mt-1">Left Half ($L_i$)</span>
                                </div>
                                <div class="flex flex-col items-center">
                                    <div id="vis-r-out" class="bg-slate-800 border border-slate-600 text-slate-500 font-mono px-4 py-2 rounded tracking-widest text-lg transition-all duration-500">
                                        -
                                    </div>
                                    <span class="text-sm text-slate-400 mt-1">Right Half ($R_i$)</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            `;
        }

        bindEvents() {
            const bindBinaryInput = (id, stateKey) => {
                const el = document.getElementById(id);
                el.addEventListener('input', (e) => {
                    let val = e.target.value.replace(/[^01]/g, '');
                    e.target.value = val;
                    this.state[stateKey] = val;
                    this.resetSim(); // Reset on change
                });
            };

            bindBinaryInput('des-input-l', 'leftHalf');
            bindBinaryInput('des-input-r', 'rightHalf');
            bindBinaryInput('des-input-k', 'subKey');

            document.getElementById('des-btn-next').addEventListener('click', () => this.nextStep());
            document.getElementById('des-btn-reset').addEventListener('click', () => this.resetSim());
            document.getElementById('des-btn-autorun').addEventListener('click', () => this.autoRun());
        }

        renderState() {
            const exp = document.getElementById('des-explanation');
            const fContent = document.getElementById('des-f-content');
            const btn = document.getElementById('des-btn-next');
            
            // Sync inputs to visualization
            document.getElementById('vis-l-in').textContent = this.state.leftHalf.padEnd(16, '0');
            document.getElementById('vis-r-in').textContent = this.state.rightHalf.padEnd(16, '0');
            document.getElementById('vis-f-key').textContent = this.state.subKey.padEnd(16, '0');

            switch (this.state.step) {
                case 0:
                    exp.innerHTML = `
                        <strong class="text-emerald-400">שלב 0: מצב התחלתי</strong><br>
                        בלוק המידע פוצל לשני חצאים (L ו-R). החצי הימני (R) מתכונן להיכנס לתוך פונקציית ה-F, בעוד החצי השמאלי (L) ממתין בחוץ.
                    `;
                    this.resetVisuals();
                    btn.innerHTML = `הפעל פונקציית F <i class="fas fa-arrow-left"></i>`;
                    break;
                case 1:
                    exp.innerHTML = `
                        <strong class="text-amber-400">שלב 1: פונקציית F - הרחבה (Expansion)</strong><br>
                        החצי הימני נכנס לפונקציה. ב-DES אמיתי, הוא מורחב מ-32 ביט ל-48 ביט כדי שיתאים בגודלו למפתח. (בסימולציה נציג אותו כפי שהוא).
                    `;
                    document.getElementById('vis-f-content').style.opacity = '1';
                    document.getElementById('vis-f-expand').textContent = this.state.rightHalf.padEnd(16, '0');
                    document.getElementById('vis-f-expand').classList.replace('text-emerald-400/50', 'text-emerald-400');
                    break;
                case 2:
                    exp.innerHTML = `
                        <strong class="text-amber-400">שלב 2: פונקציית F - שילוב המפתח (XOR)</strong><br>
                        החצי הימני עובר פעולת XOR ביט-אחר-ביט יחד עם מפתח-המשנה הסודי של הסבב הזה.
                    `;
                    document.getElementById('vis-f-key').classList.replace('text-rose-400/50', 'text-rose-400');
                    // Compute XOR for S-box input
                    const r = this.state.rightHalf.padEnd(16, '0');
                    const k = this.state.subKey.padEnd(16, '0');
                    this.fXorResult = this.calcXor(r, k);
                    break;
                case 3:
                    exp.innerHTML = `
                        <strong class="text-amber-400">שלב 3: פונקציית F - קופסאות החלפה (S-Boxes)</strong><br>
                        הלב הקריפטוגרפי של DES! התוצאה עוברת דרך קופסאות החלפה שמבצעות החלפה לא-ליניארית (בלבול - Confusion), מה שהופך את הצופן לעמיד נגד קריפטנליזה.
                    `;
                    // Highlight S-boxes
                    document.querySelectorAll('#vis-f-content .bg-slate-700').forEach(el => {
                        el.classList.add('border-amber-400', 'text-amber-400', 'bg-amber-900/30', 'shadow-[0_0_10px_rgba(245,158,11,0.5)]');
                    });
                    
                    // Generate F output (dummy logic for sim: invert XOR result to simulate S-box change)
                    this.fOutput = this.fXorResult.split('').map(b => b === '1' ? '0' : '1').join('');
                    break;
                case 4:
                    exp.innerHTML = `
                        <strong class="text-amber-400">שלב 4: פונקציית F - תמורה (P-Box)</strong><br>
                        הביטים מעורבבים ומחליפים מיקומים (פיזור - Diffusion). התוצאה הסופית של פונקציית F מוכנה ליציאה!
                    `;
                    document.getElementById('vis-f-out').textContent = this.fOutput;
                    btn.innerHTML = `בצע XOR עם צד שמאל <i class="fas fa-arrow-left"></i>`;
                    break;
                case 5:
                    exp.innerHTML = `
                        <strong class="text-blue-400">שלב 5: חיבור החצאים (XOR)</strong><br>
                        התוצאה שיצאה מפונקציית F (צד ימין שעבר שינוי) מחוברת ב-XOR יחד עם החצי השמאלי (L) שהמתין בחוץ. זהו צד ימין החדש!
                    `;
                    const xorNode = document.getElementById('vis-xor-node');
                    xorNode.classList.replace('bg-slate-800', 'bg-blue-600');
                    xorNode.classList.replace('border-slate-500', 'border-blue-400');
                    xorNode.classList.add('shadow-[0_0_20px_rgba(59,130,246,0.8)]', 'scale-125');
                    
                    const l = this.state.leftHalf.padEnd(16, '0');
                    this.newRight = this.calcXor(l, this.fOutput);
                    btn.innerHTML = `החלף צדדים (Swap) <i class="fas fa-arrow-left"></i>`;
                    break;
                case 6:
                    exp.innerHTML = `
                        <strong class="text-white">שלב 6: החלפת מיקומים (Swap)</strong><br>
                        צד ימין הישן עובר שמאלה ללא שינוי ($L_i = R_{i-1}$). צד שמאל החדש עובר ימינה ($R_i = L_{i-1} \\oplus F(R_{i-1}, K_i)$).
                        הסבב הסתיים! החצאים הללו יועברו לסבב הבא.
                    `;
                    const xNode = document.getElementById('vis-xor-node');
                    xNode.classList.remove('scale-125', 'shadow-[0_0_20px_rgba(59,130,246,0.8)]');
                    
                    // Highlight paths
                    document.getElementById('path-r-to-l').setAttribute('stroke', 'rgba(16, 185, 129, 1)');
                    document.getElementById('path-r-to-l').setAttribute('stroke-dasharray', 'none');
                    document.getElementById('path-l-to-r').setAttribute('stroke', 'rgba(59, 130, 246, 1)');
                    document.getElementById('path-l-to-r').setAttribute('stroke-dasharray', 'none');

                    // Output nodes
                    const lOut = document.getElementById('vis-l-out');
                    lOut.textContent = this.state.rightHalf.padEnd(16, '0'); // R_old goes to L_new
                    lOut.className = 'bg-emerald-900/40 border-2 border-emerald-500 text-emerald-400 font-mono px-4 py-2 rounded shadow-[0_0_15px_rgba(16,185,129,0.5)] tracking-widest text-lg transition-all duration-500';

                    const rOut = document.getElementById('vis-r-out');
                    rOut.textContent = this.newRight;
                    rOut.className = 'bg-blue-900/40 border-2 border-blue-500 text-blue-400 font-mono px-4 py-2 rounded shadow-[0_0_15px_rgba(59,130,246,0.5)] tracking-widest text-lg transition-all duration-500';
                    
                    btn.innerHTML = `התחל מחדש <i class="fas fa-redo"></i>`;
                    break;
            }
        }

        calcXor(a, b) {
            let res = '';
            for (let i = 0; i < Math.min(a.length, b.length); i++) {
                res += (a[i] === b[i]) ? '0' : '1';
            }
            return res;
        }

        nextStep() {
            if (this.state.step >= 6) {
                this.resetSim();
            } else {
                this.state.step++;
                this.renderState();
            }
        }

        resetVisuals() {
            document.getElementById('vis-f-content').style.opacity = '0';
            document.getElementById('vis-f-expand').textContent = '-';
            document.getElementById('vis-f-expand').classList.replace('text-emerald-400', 'text-emerald-400/50');
            document.getElementById('vis-f-key').classList.replace('text-rose-400', 'text-rose-400/50');
            
            document.querySelectorAll('#vis-f-content .bg-amber-900\\/30').forEach(el => {
                el.classList.remove('border-amber-400', 'text-amber-400', 'bg-amber-900/30', 'shadow-[0_0_10px_rgba(245,158,11,0.5)]');
            });
            document.getElementById('vis-f-out').textContent = '-';

            const xorNode = document.getElementById('vis-xor-node');
            xorNode.className = 'absolute left-[15%] top-[55%] w-10 h-10 -ml-5 -mt-5 rounded-full bg-slate-800 border-2 border-slate-500 flex items-center justify-center text-xl text-slate-300 z-20 transition-all duration-500';

            document.getElementById('path-r-to-l').setAttribute('stroke', 'rgba(16, 185, 129, 0.5)');
            document.getElementById('path-r-to-l').setAttribute('stroke-dasharray', '4');
            document.getElementById('path-l-to-r').setAttribute('stroke', 'rgba(59, 130, 246, 0.5)');
            document.getElementById('path-l-to-r').setAttribute('stroke-dasharray', '4');

            document.getElementById('vis-l-out').className = 'bg-slate-800 border border-slate-600 text-slate-500 font-mono px-4 py-2 rounded tracking-widest text-lg transition-all duration-500';
            document.getElementById('vis-l-out').textContent = '-';
            
            document.getElementById('vis-r-out').className = 'bg-slate-800 border border-slate-600 text-slate-500 font-mono px-4 py-2 rounded tracking-widest text-lg transition-all duration-500';
            document.getElementById('vis-r-out').textContent = '-';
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
            
            for (let i = 1; i <= 6; i++) {
                if (!this.state.autoRunActive) break;
                await this.sleep(1200);
                if (!this.state.autoRunActive) break;
                this.nextStep();
            }
            this.state.autoRunActive = false;
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    // Initialize on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => new DESSimulation(SIM_CONTAINER_ID));
    } else {
        new DESSimulation(SIM_CONTAINER_ID);
    }
})();
