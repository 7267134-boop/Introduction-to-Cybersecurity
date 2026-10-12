(function() {
    const container = document.getElementById('deep-sim-symmetric-container');
    if (!container) return;

    let state = {
        plaintext: "TOP SECRET DATA!", // exactly 16 chars for 1 block
        key: "MY_SUPER_SECURE_KEY",
        round: 0,
        maxRounds: 10,
        animationRunning: false,
        gridData: [] // 4x4 array of chars/hex
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        resetGrid();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-xl border border-slate-700 text-slate-700 font-medium font-sans p-3.5 md:p-4 overflow-hidden relative min-h-0 flex flex-col">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .aes-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; width: fit-content; margin: 0 auto; }
                    .aes-cell { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: #1e293b; border: 1px solid #475569; font-family: monospace; font-size: 13px; font-weight: bold; transition: all 0.5s ease; border-radius: 4px; }
                    
                    /* Stage Animations */
                    .anim-sub { background: #8b5cf6 !important; color: white !important; transform: scale(1.08); border-color: #a78bfa !important; box-shadow: 0 0 12px rgba(139, 92, 246, 0.5); }
                    .anim-shift { background: #3b82f6 !important; color: white !important; }
                    .anim-mix { background: #f59e0b !important; color: black !important; }
                    .anim-addkey { background: #10b981 !important; color: white !important; border-color: #34d399 !important; box-shadow: 0 0 12px rgba(16, 185, 129, 0.5); }
                    
                    .stage-card { opacity: 0.4; transition: opacity 0.3s; border: 1px solid transparent; }
                    .stage-active { opacity: 1; border-color: #60a5fa; background: rgba(30, 64, 175, 0.2); }
                </style>

                <div class="flex justify-between items-center mb-2.5 border-b border-slate-700 pb-2 shrink-0">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-th text-emerald-900 font-bold text-sm"></i> הצפנה סימטרית - מודל צופן בלוקים (כדוגמת AES)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-3 min-h-0">
                    
                    <!-- Left: Control & Pipeline -->
                    <div class="lg:w-1/3 flex flex-col gap-2.5 overflow-y-auto">
                        <div class="glass-panel rounded-xl p-3">
                            <label class="block text-xs text-slate-600 mb-0.5">הודעה (בלוק של 16 תווים בדיוק):</label>
                            <input type="text" id="sym-input" value="TOP SECRET DATA!" class="w-full bg-black border border-slate-600 rounded p-1.5 text-white font-mono mb-2 focus:border-emerald-500 outline-none uppercase text-xs" maxlength="16">
                            
                            <label class="block text-xs text-slate-600 mb-0.5">מפתח סימטרי:</label>
                            <input type="text" value="MY_SECRET_KEY123" class="w-full bg-black border border-slate-600 rounded p-1.5 text-emerald-900 font-bold font-mono mb-2 focus:border-emerald-500 outline-none uppercase text-xs" disabled>
                            
                            <button id="sym-btn-start" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors text-xs">
                                הדגם סבב הצפנה (Round) <i class="fas fa-play ml-1.5"></i>
                            </button>
                        </div>

                        <!-- Pipeline Stages -->
                        <div class="glass-panel rounded-xl p-3 flex-1 flex flex-col gap-1.5">
                            <h4 class="font-bold text-slate-700 font-medium mb-1 border-b border-slate-700 pb-1 text-xs">שלבי הסבב (Round) ב-AES:</h4>
                            
                            <div class="stage-card p-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200" id="sym-stage-1">
                                <div class="font-bold text-purple-400 text-xs"><i class="fas fa-exchange-alt mr-1"></i> 1. SubBytes</div>
                                <div class="text-[10px] text-slate-600 mt-0.5">החלפת כל בית (תו) ב-S-Box. מספק עמימות (Confusion).</div>
                            </div>
                            
                            <div class="stage-card p-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200" id="sym-stage-2">
                                <div class="font-bold text-teal-900 font-bold text-xs"><i class="fas fa-arrows-alt-h mr-1"></i> 2. ShiftRows</div>
                                <div class="text-[10px] text-slate-600 mt-0.5">הזזת שורות המטריצה שמאלה. מספק פיזור (Diffusion).</div>
                            </div>
                            
                            <div class="stage-card p-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200" id="sym-stage-3">
                                <div class="font-bold text-amber-900 font-bold text-xs"><i class="fas fa-random mr-1"></i> 3. MixColumns</div>
                                <div class="text-[10px] text-slate-600 mt-0.5">ערבוב מתמטי של כל עמודה. מספק פיזור (Diffusion) נוסף.</div>
                            </div>
                            
                            <div class="stage-card p-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200" id="sym-stage-4">
                                <div class="font-bold text-emerald-900 font-bold text-xs"><i class="fas fa-key mr-1"></i> 4. AddRoundKey</div>
                                <div class="text-[10px] text-slate-600 mt-0.5">פעולת XOR של המטריצה עם מפתח הסבב (Round Key).</div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Visual Grid -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-3.5 flex flex-col items-center relative">
                        <div class="absolute top-4 right-4 bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1 rounded-full border border-slate-700 text-xs font-bold text-slate-700 font-medium">
                            סבב (Round): <span id="sym-round-val" class="text-teal-900 font-bold">0</span>/10
                        </div>

                        <h4 class="font-bold text-center text-slate-600 mb-8 mt-4" id="sym-action-title">מצב התחלתי (Plaintext Matrix 4x4)</h4>
                        
                        <div class="aes-grid" id="sym-grid">
                            <!-- 16 cells -->
                        </div>
                        
                        <div class="mt-8 text-center" id="sym-result-container" class="hidden">
                            <div class="text-xs text-slate-600 mb-1">מצב הבלוק (Hex):</div>
                            <div id="sym-hex-output" class="w-full bg-black border border-slate-700 rounded p-4 font-mono text-sm text-emerald-900 font-bold tracking-widest break-all"></div>
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('sym-input');
        dom.btnStart = document.getElementById('sym-btn-start');
        dom.grid = document.getElementById('sym-grid');
        dom.actionTitle = document.getElementById('sym-action-title');
        dom.roundVal = document.getElementById('sym-round-val');
        dom.hexOutput = document.getElementById('sym-hex-output');
        
        dom.stages = [
            null,
            document.getElementById('sym-stage-1'),
            document.getElementById('sym-stage-2'),
            document.getElementById('sym-stage-3'),
            document.getElementById('sym-stage-4')
        ];
    }

    function bindEvents() {
        dom.input.addEventListener('input', (e) => {
            let val = e.target.value.toUpperCase();
            if (val.length < 16) val = val.padEnd(16, ' ');
            state.plaintext = val;
            if (!state.animationRunning) resetGrid();
        });
        
        dom.btnStart.addEventListener('click', () => {
            if (state.animationRunning) return;
            if (state.round >= state.maxRounds) {
                resetGrid();
                return;
            }
            runRoundAnimation();
        });
    }

    function resetGrid() {
        state.round = 0;
        dom.roundVal.innerText = state.round;
        dom.btnStart.innerHTML = 'הדגם סבב הצפנה (Round) <i class="fas fa-play ml-2"></i>';
        dom.btnStart.className = 'w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors';
        
        let text = dom.input.value.padEnd(16, ' ');
        state.gridData = [];
        
        // AES puts data in column-major order, but for simplicity we'll do row-major visual
        for (let r = 0; r < 4; r++) {
            let row = [];
            for (let c = 0; c < 4; c++) {
                row.push(text[r*4 + c]);
            }
            state.gridData.push(row);
        }
        
        dom.actionTitle.innerText = "מצב התחלתי (Plaintext Matrix 4x4)";
        renderGrid();
        updateHexOutput();
        setStage(0);
    }

    function renderGrid() {
        dom.grid.innerHTML = '';
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const cell = document.createElement('div');
                cell.className = 'aes-cell';
                cell.id = `sym-c-${r}-${c}`;
                cell.innerText = state.gridData[r][c];
                dom.grid.appendChild(cell);
            }
        }
    }

    function updateHexOutput() {
        let hexStr = "";
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                let val = state.gridData[r][c];
                if (val.length === 1) {
                    hexStr += val.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase() + " ";
                } else {
                    // already hex from SubBytes
                    hexStr += val + " ";
                }
            }
        }
        dom.hexOutput.innerText = hexStr;
    }

    function setStage(stageNum) {
        for(let i=1; i<=4; i++) {
            if(i === stageNum) {
                dom.stages[i].classList.add('stage-active');
            } else {
                dom.stages[i].classList.remove('stage-active');
            }
        }
    }

    function runRoundAnimation() {
        state.animationRunning = true;
        state.round++;
        dom.roundVal.innerText = state.round;
        dom.btnStart.disabled = true;
        dom.btnStart.classList.add('opacity-50');

        // SubBytes
        setTimeout(() => {
            setStage(1);
            dom.actionTitle.innerText = `SubBytes (החלפה) - סבב ${state.round}`;
            
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) {
                    setTimeout(() => {
                        const cell = document.getElementById(`sym-c-${r}-${c}`);
                        cell.classList.add('anim-sub');
                        
                        // fake S-Box substitution (random hex)
                        const hex = Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
                        state.gridData[r][c] = hex;
                        
                        setTimeout(() => {
                            cell.innerText = hex;
                            cell.classList.remove('anim-sub');
                            updateHexOutput();
                        }, 300);
                        
                    }, (r*4 + c) * 100);
                }
            }
            
            // ShiftRows
            setTimeout(() => {
                setStage(2);
                dom.actionTitle.innerText = `ShiftRows (הזזה) - סבב ${state.round}`;
                
                // Visual shifts
                for (let r = 1; r < 4; r++) {
                    const shiftAmount = r;
                    // actually shift array
                    state.gridData[r] = [...state.gridData[r].slice(shiftAmount), ...state.gridData[r].slice(0, shiftAmount)];
                    
                    // visual
                    for (let c = 0; c < 4; c++) {
                        const cell = document.getElementById(`sym-c-${r}-${c}`);
                        cell.classList.add('anim-shift');
                        cell.innerText = state.gridData[r][c];
                        setTimeout(()=> cell.classList.remove('anim-shift'), 500);
                    }
                }
                updateHexOutput();
                
                // MixColumns
                setTimeout(() => {
                    setStage(3);
                    dom.actionTitle.innerText = `MixColumns (ערבוב עמודות) - סבב ${state.round}`;
                    
                    // visual mix col by col
                    for (let c = 0; c < 4; c++) {
                        setTimeout(() => {
                            for (let r = 0; r < 4; r++) {
                                const cell = document.getElementById(`sym-c-${r}-${c}`);
                                cell.classList.add('anim-mix');
                                // fake mix math
                                state.gridData[r][c] = Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
                                cell.innerText = state.gridData[r][c];
                                setTimeout(()=> cell.classList.remove('anim-mix'), 400);
                            }
                            updateHexOutput();
                        }, c * 300);
                    }
                    
                    // AddRoundKey
                    setTimeout(() => {
                        setStage(4);
                        dom.actionTitle.innerText = `AddRoundKey (XOR מפתח סבב) - סבב ${state.round}`;
                        
                        for (let r = 0; r < 4; r++) {
                            for (let c = 0; c < 4; c++) {
                                const cell = document.getElementById(`sym-c-${r}-${c}`);
                                cell.classList.add('anim-addkey');
                                // fake XOR
                                state.gridData[r][c] = Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
                                setTimeout(() => {
                                    cell.innerText = state.gridData[r][c];
                                    cell.classList.remove('anim-addkey');
                                    updateHexOutput();
                                }, 500);
                            }
                        }
                        
                        // Finish Round
                        setTimeout(() => {
                            state.animationRunning = false;
                            setStage(0);
                            dom.btnStart.disabled = false;
                            dom.btnStart.classList.remove('opacity-50');
                            
                            if (state.round >= state.maxRounds) {
                                dom.actionTitle.innerHTML = `<span class="text-emerald-900 font-bold"><i class="fas fa-check-circle mr-2"></i>הצפנה הושלמה (10 סבבים)</span>`;
                                dom.btnStart.innerHTML = 'אפס להתחלה <i class="fas fa-redo ml-2"></i>';
                                dom.btnStart.className = 'w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors';
                            } else {
                                dom.actionTitle.innerText = `המתנה לסבב ${state.round + 1}...`;
                            }
                        }, 1000);
                        
                    }, 1500); // Wait for MixColumns
                    
                }, 1500); // Wait for ShiftRows
                
            }, 2000); // Wait for SubBytes
            
        }, 500);
    }

    init();
})();
