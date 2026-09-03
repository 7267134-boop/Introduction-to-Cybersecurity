(function() {
    const container = document.getElementById('deep-sim-transposition-container');
    if (!container) return;

    let state = {
        plaintext: "DEFEND THE EAST WALL OF THE CASTLE",
        key: "SECRET",
        columns: [],
        step: 0, // 0: input, 1: fill grid, 2: sort columns, 3: read out
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateGrid();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[650px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .grid-cell { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: #1e293b; border: 1px solid #475569; font-family: monospace; font-size: 18px; font-weight: bold; transition: all 0.5s ease; }
                    .grid-header { background: #334155; color: #60a5fa; border: 1px solid #475569; }
                    .col-wrapper { display: flex; flex-direction: column; transition: transform 1s ease-in-out; }
                    
                    .step-active { color: #10b981; font-weight: bold; }
                    .step-inactive { color: #64748b; }
                    .custom-scroll::-webkit-scrollbar { width: 6px; }
                    .custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
                    .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-random text-purple-500"></i> צופן שיכול (Transposition Cipher)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Settings -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel rounded-xl p-4">
                            <label class="block text-xs text-slate-400 mb-1">הודעה (ללא רווחים):</label>
                            <input type="text" id="tr-input-text" value="DEFEND THE EAST WALL" class="w-full bg-black border border-slate-600 rounded p-2 text-emerald-400 font-mono mb-4 focus:border-purple-500 outline-none uppercase" maxlength="40">
                            
                            <label class="block text-xs text-slate-400 mb-1">מפתח (קובע את סדר העמודות):</label>
                            <input type="text" id="tr-input-key" value="SECRET" class="w-full bg-black border border-slate-600 rounded p-2 text-blue-400 font-mono mb-4 focus:border-purple-500 outline-none uppercase" maxlength="8">
                            
                            <button id="tr-btn-start" class="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold transition-colors">
                                התחל אנימציית שיכול <i class="fas fa-play ml-2"></i>
                            </button>
                            <button id="tr-btn-reset" class="w-full py-2 mt-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors hidden">
                                איפוס <i class="fas fa-undo ml-2"></i>
                            </button>
                        </div>
                        
                        <!-- Theory -->
                        <div class="glass-panel rounded-xl p-4 flex-1">
                            <h4 class="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-1 text-sm">איך זה עובד?</h4>
                            <ol class="text-xs text-slate-400 space-y-2 list-decimal list-inside" id="tr-steps-list">
                                <li id="tr-step-1" class="step-active">כותבים את המפתח בשורה הראשונה.</li>
                                <li id="tr-step-2" class="step-inactive">ממלאים את הטקסט שורה-שורה מתחת למפתח.</li>
                                <li id="tr-step-3" class="step-inactive">מסדרים את העמודות לפי סדר אלפביתי של אותיות המפתח.</li>
                                <li id="tr-step-4" class="step-inactive">קוראים את הטקסט עמודה-עמודה כדי לקבל את הטקסט המוצפן.</li>
                            </ol>
                        </div>
                    </div>

                    <!-- Visualizer -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-6 flex flex-col relative overflow-hidden items-center justify-center">
                        <div class="flex gap-2 relative" id="tr-grid-container">
                            <!-- Columns injected here -->
                        </div>
                        
                        <div class="mt-8 w-full">
                            <div class="text-xs text-slate-400 mb-1">טקסט מוצפן:</div>
                            <div id="tr-result" class="w-full min-h-[60px] bg-black border border-slate-700 rounded p-4 text-center font-mono text-xl text-emerald-400 flex items-center justify-center flex-wrap gap-2"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.inputText = document.getElementById('tr-input-text');
        dom.inputKey = document.getElementById('tr-input-key');
        dom.btnStart = document.getElementById('tr-btn-start');
        dom.btnReset = document.getElementById('tr-btn-reset');
        dom.gridContainer = document.getElementById('tr-grid-container');
        dom.result = document.getElementById('tr-result');
        
        dom.steps = [
            null,
            document.getElementById('tr-step-1'),
            document.getElementById('tr-step-2'),
            document.getElementById('tr-step-3'),
            document.getElementById('tr-step-4')
        ];
    }

    function bindEvents() {
        dom.inputText.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            if (!state.animationRunning && state.step === 0) updateGrid();
        });
        dom.inputKey.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            if (!state.animationRunning && state.step === 0) updateGrid();
        });
        
        dom.btnStart.addEventListener('click', () => {
            if (state.animationRunning) return;
            if (state.step === 0) {
                dom.inputText.disabled = true;
                dom.inputKey.disabled = true;
                dom.btnStart.disabled = true;
                dom.btnStart.classList.add('opacity-50');
                runAnimation();
            }
        });
        
        dom.btnReset.addEventListener('click', reset);
    }

    function updateGrid() {
        state.plaintext = dom.inputText.value;
        let key = dom.inputKey.value || "KEY";
        
        // Ensure key has unique letters or tag them for sorting
        let keyArr = key.split('').map((char, i) => ({ char, originalIndex: i }));
        // Sort to find their target position
        let sortedKeyArr = [...keyArr].sort((a, b) => a.char.localeCompare(b.char));
        sortedKeyArr.forEach((k, targetIndex) => {
            keyArr[k.originalIndex].targetIndex = targetIndex;
            keyArr[k.originalIndex].orderNum = targetIndex + 1;
        });
        
        state.columns = keyArr.map(k => ({
            keyChar: k.char,
            orderNum: k.orderNum,
            targetIndex: k.targetIndex,
            originalIndex: k.originalIndex,
            cells: []
        }));

        let textIndex = 0;
        let rowsNeeded = Math.ceil(state.plaintext.length / key.length);
        
        for (let r = 0; r < rowsNeeded; r++) {
            for (let c = 0; c < key.length; c++) {
                if (textIndex < state.plaintext.length) {
                    state.columns[c].cells.push(state.plaintext[textIndex]);
                } else {
                    state.columns[c].cells.push('X'); // Padding
                }
                textIndex++;
            }
        }
        
        renderGridInitial();
    }

    function renderGridInitial() {
        dom.gridContainer.innerHTML = '';
        dom.result.innerHTML = '';
        
        state.columns.forEach((col, idx) => {
            const colDiv = document.createElement('div');
            colDiv.className = 'col-wrapper';
            colDiv.id = `tr-col-${idx}`;
            // Position absolutely for animation later?
            // Actually flex with order is easier, but transform is smoother.
            // We will use transformX relative to original position.
            
            // Header
            const header = document.createElement('div');
            header.className = 'grid-cell grid-header relative';
            header.innerText = col.keyChar;
            
            const numBadge = document.createElement('div');
            numBadge.className = 'absolute -top-3 -right-3 w-5 h-5 bg-purple-600 rounded-full text-[10px] text-white flex items-center justify-center opacity-0 transition-opacity duration-500';
            numBadge.id = `tr-num-${idx}`;
            numBadge.innerText = col.orderNum;
            header.appendChild(numBadge);
            
            colDiv.appendChild(header);
            
            // Cells
            col.cells.forEach(char => {
                const cell = document.createElement('div');
                cell.className = 'grid-cell text-slate-600'; // start hidden
                cell.innerText = char;
                colDiv.appendChild(cell);
            });
            
            dom.gridContainer.appendChild(colDiv);
        });
    }

    function setActiveStep(stepNum) {
        for(let i=1; i<=4; i++) {
            if(i === stepNum) {
                dom.steps[i].className = 'step-active';
            } else {
                dom.steps[i].className = 'step-inactive';
            }
        }
    }

    function runAnimation() {
        state.animationRunning = true;
        
        // Step 2: Fill text
        setTimeout(() => {
            setActiveStep(2);
            let delay = 0;
            const cols = dom.gridContainer.children;
            const numRows = state.columns[0].cells.length;
            
            for (let r = 0; r < numRows; r++) {
                for (let c = 0; c < state.columns.length; c++) {
                    setTimeout(() => {
                        cols[c].children[r+1].classList.remove('text-slate-600');
                        cols[c].children[r+1].classList.add('text-white', 'bg-slate-800');
                    }, delay);
                    delay += 100;
                }
            }
            
            // Step 3: Sort columns
            setTimeout(() => {
                setActiveStep(3);
                
                // Show order numbers
                state.columns.forEach((col, idx) => {
                    document.getElementById(`tr-num-${idx}`).classList.remove('opacity-0');
                });
                
                setTimeout(() => {
                    // Calculate visual translation
                    const colWidth = 40 + 8; // width + gap
                    state.columns.forEach((col, idx) => {
                        const colDiv = document.getElementById(`tr-col-${idx}`);
                        const diff = col.targetIndex - col.originalIndex;
                        colDiv.style.transform = `translateX(${diff * colWidth}px)`;
                        colDiv.style.zIndex = col.targetIndex; // prevent overlap weirdness
                    });
                    
                    // Step 4: Read out
                    setTimeout(() => {
                        setActiveStep(4);
                        
                        let readDelay = 0;
                        // Read based on targetIndex order
                        let sortedCols = [...state.columns].sort((a,b) => a.targetIndex - b.targetIndex);
                        
                        sortedCols.forEach(col => {
                            const block = document.createElement('span');
                            block.className = 'opacity-0 transition-opacity duration-500 mr-2 bg-slate-800 px-1 rounded border border-slate-700';
                            let blockText = '';
                            
                            col.cells.forEach((char, rIdx) => {
                                setTimeout(() => {
                                    // highlight cell
                                    const origColDiv = document.getElementById(`tr-col-${col.originalIndex}`);
                                    const cell = origColDiv.children[rIdx+1];
                                    cell.style.backgroundColor = '#10b981';
                                    cell.style.color = '#fff';
                                    
                                    blockText += char;
                                    block.innerText = blockText;
                                    block.classList.remove('opacity-0');
                                    
                                    // de-highlight
                                    setTimeout(() => {
                                        cell.style.backgroundColor = '#1e293b';
                                    }, 300);
                                }, readDelay);
                                readDelay += 200;
                            });
                            
                            dom.result.appendChild(block);
                            readDelay += 500; // pause between columns
                        });
                        
                        setTimeout(() => {
                            state.animationRunning = false;
                            state.step = 4;
                            dom.btnReset.classList.remove('hidden');
                        }, readDelay + 500);
                        
                    }, 2000);
                    
                }, 1500);

            }, delay + 500);
            
        }, 500);
    }

    function reset() {
        state.step = 0;
        state.animationRunning = false;
        dom.inputText.disabled = false;
        dom.inputKey.disabled = false;
        dom.btnStart.disabled = false;
        dom.btnStart.classList.remove('opacity-50');
        dom.btnReset.classList.add('hidden');
        setActiveStep(1);
        updateGrid();
    }

    init();
})();
