(function() {
    const container = document.getElementById('deep-sim-rop-container');
    if (!container) return;

    // We want the user to build a simple ROP chain:
    // 1. pop rdi; ret
    // 2. [Address of "/bin/sh"]
    // 3. system() 
    
    let state = {
        gadgets: [
            { id: 'g_pop_rdi', addr: '0x400683', code: 'pop rdi; ret', desc: 'טוען ערך מהמחסנית לאוגר RDI (ארגומנט ראשון לפונקציה)' },
            { id: 'g_pop_rsi', addr: '0x400681', code: 'pop rsi; pop r15; ret', desc: 'טוען ערכים לאוגר RSI' },
            { id: 'g_binsh', addr: '0x601000', code: '"/bin/sh"', desc: 'כתובת בזיכרון המכילה את המחרוזת של ה-Shell' },
            { id: 'g_system', addr: '0x400550', code: 'system()', desc: 'קריאה לפונקציית המערכת המריצה פקודות' }
        ],
        stack: [], // The payload built by the user
        maxStackSize: 4,
        isExecuting: false,
        execStep: -1,
        systemCompromised: false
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
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    .gadget-btn { background: #1e293b; border: 1px solid #475569; border-radius: 8px; padding: 10px; cursor: pointer; transition: all 0.2s; text-align: left; position: relative; }
                    .gadget-btn:hover { background: #334155; transform: translateX(-5px); border-color: #10b981; }
                    
                    .stack-slot { border: 2px dashed #475569; border-radius: 8px; height: 60px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; font-family: monospace; position: relative; background: rgba(0,0,0,0.3); transition: all 0.3s; cursor: pointer; }
                    .stack-slot.filled { border: 2px solid #10b981; background: rgba(16, 185, 129, 0.15); }
                    .stack-slot:hover { border-color: #ef4444; }
                    .stack-slot:hover::after { content: '× Remove'; position: absolute; right: 10px; color: #ef4444; font-size: 10px; font-weight: bold; font-family: sans-serif; }
                    
                    .stack-slot.executing { border-color: #f59e0b; background: rgba(245, 158, 11, 0.2); box-shadow: 0 0 15px rgba(245, 158, 11, 0.4); transform: scale(1.02); }
                    
                    .registers { background: #000; border: 1px solid #334155; border-radius: 8px; padding: 15px; font-family: monospace; }
                    
                    .glitch { animation: glitch 0.2s linear infinite; color: #10b981; text-shadow: 2px 2px 0 #000; font-weight: bold; }
                    @keyframes glitch { 0% { transform: translate(0) } 20% { transform: translate(-2px, 2px) } 40% { transform: translate(-2px, -2px) } 60% { transform: translate(2px, 2px) } 80% { transform: translate(2px, -2px) } 100% { transform: translate(0) } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-link text-emerald-500"></i> עקיפת DEP באמצעות ROP (Return-Oriented Programming)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">המטרה: לבנות שרשרת קריאות שמריצה <code>system("/bin/sh")</code>.</p>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Library Gadgets -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl flex-1 border-emerald-900/50">
                            <h4 class="font-bold text-emerald-400 mb-2 border-b border-slate-700 pb-2"><i class="fas fa-book mr-2"></i> ספריית התוכנה (libc)</h4>
                            <div class="text-xs text-slate-400 mb-4">לחץ על פיסות הקוד (Gadgets) כדי להוסיף אותן למחסנית, וצור שרשרת קריאות.</div>
                            
                            <div class="flex flex-col gap-3" id="rop-gadgets-list">
                                <!-- Injected -->
                            </div>
                        </div>
                    </div>

                    <!-- Middle: The Payload Stack -->
                    <div class="lg:w-1/3 flex flex-col gap-4 relative">
                        <div class="glass-panel p-4 rounded-xl flex-1 flex flex-col border-rose-900/50">
                            <h4 class="font-bold text-rose-400 mb-2 border-b border-slate-700 pb-2"><i class="fas fa-layer-group mr-2"></i> המחסנית (Payload)</h4>
                            <div class="text-xs text-slate-400 mb-4 text-center">ה-Exploit שלך. פקודת ה-ret הראשונה תגרום למעבד לקפוץ לראש המחסנית.</div>
                            
                            <div class="flex-1 flex flex-col-reverse justify-start" id="rop-stack-slots">
                                <!-- Injected -->
                            </div>
                            
                            <button id="rop-btn-exec" class="mt-4 py-3 bg-rose-700 hover:bg-rose-600 text-white rounded font-bold transition-all flex items-center justify-center gap-2">
                                <i class="fas fa-play"></i> הרץ את ה-ROP Chain
                            </button>
                        </div>
                    </div>
                    
                    <!-- Right: CPU State -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-4 rounded-xl flex-1">
                            <h4 class="font-bold text-emerald-400 mb-2 border-b border-slate-700 pb-2"><i class="fas fa-microchip mr-2"></i> מצב המעבד (CPU)</h4>
                            
                            <div class="registers mt-4 text-sm">
                                <div class="flex justify-between mb-2">
                                    <span class="text-slate-500">RIP (Instruction Pointer)</span>
                                    <span id="rop-rip" class="text-white">0x000000</span>
                                </div>
                                <div class="flex justify-between mb-2">
                                    <span class="text-slate-500">RDI (Argument 1)</span>
                                    <span id="rop-rdi" class="text-white">0x000000</span>
                                </div>
                            </div>
                            
                            <div id="rop-terminal" class="mt-6 bg-black border border-slate-700 rounded-lg p-4 font-mono text-xs text-slate-400 min-h-[150px] flex flex-col">
                                <div class="text-green-500 mb-2">> ./vulnerable_app</div>
                                <div id="rop-term-output" class="flex-1"></div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.gadgetsList = document.getElementById('rop-gadgets-list');
        dom.stackSlots = document.getElementById('rop-stack-slots');
        dom.btnExec = document.getElementById('rop-btn-exec');
        
        dom.rip = document.getElementById('rop-rip');
        dom.rdi = document.getElementById('rop-rdi');
        dom.termOutput = document.getElementById('rop-term-output');
    }

    function bindEvents() {
        dom.gadgetsList.addEventListener('click', (e) => {
            const btn = e.target.closest('.gadget-btn');
            if (btn && !state.isExecuting) {
                const gId = btn.dataset.id;
                if (state.stack.length < state.maxStackSize) {
                    state.stack.push(state.gadgets.find(g => g.id === gId));
                    updateUI();
                }
            }
        });
        
        dom.stackSlots.addEventListener('click', (e) => {
            const slot = e.target.closest('.stack-slot');
            if (slot && slot.classList.contains('filled') && !state.isExecuting) {
                const idx = parseInt(slot.dataset.idx);
                state.stack.splice(idx, 1);
                updateUI();
            }
        });
        
        dom.btnExec.addEventListener('click', () => {
            if (state.stack.length === 0 || state.isExecuting) return;
            startExecution();
        });
    }
    
    function startExecution() {
        state.isExecuting = true;
        state.execStep = 0;
        state.systemCompromised = false;
        
        dom.rip.innerText = "0x000000";
        dom.rdi.innerText = "0x000000";
        dom.rip.className = "text-white";
        dom.rdi.className = "text-white";
        
        dom.termOutput.innerHTML = '<span class="text-yellow-400">[!] Triggering buffer overflow...</span><br>';
        dom.termOutput.innerHTML += '<span class="text-yellow-400">[!] Overwriting saved RIP...</span><br>';
        
        dom.btnExec.disabled = true;
        dom.btnExec.classList.add('opacity-50');
        
        updateUI(); // Highlights the first step
        
        setTimeout(executeStep, 1000);
    }
    
    function executeStep() {
        if (state.execStep >= state.stack.length) {
            finishExecution();
            return;
        }
        
        const gadget = state.stack[state.execStep];
        
        // Highlight in DOM
        updateUI(); // to move the highlight class
        
        // Update registers conceptually based on what just executed
        // When EIP is here, it's executing this gadget.
        dom.rip.innerText = gadget.addr;
        dom.rip.className = "text-amber-400 font-bold";
        
        let outStr = `<span class="text-emerald-400">-> Executing: ${gadget.code} at ${gadget.addr}</span><br>`;
        dom.termOutput.innerHTML += outStr;
        
        // Simulate effects
        if (gadget.id === 'g_pop_rdi') {
            // It pops the NEXT item into RDI.
            setTimeout(() => {
                state.execStep++;
                if (state.execStep < state.stack.length) {
                    const nextGadget = state.stack[state.execStep];
                    dom.rdi.innerText = nextGadget.addr;
                    dom.rdi.className = "text-emerald-400 font-bold";
                    dom.termOutput.innerHTML += `<span class="text-emerald-400">   [RDI] = ${nextGadget.addr} (${nextGadget.code})</span><br>`;
                    
                    // Move past the popped item
                    state.execStep++;
                    setTimeout(executeStep, 1000);
                } else {
                    // Popped off end of stack
                    dom.termOutput.innerHTML += `<span class="text-rose-500">[x] Segmentation Fault (core dumped). Stack empty during pop.</span><br>`;
                    finishExecution();
                }
            }, 1000);
            return; // Wait for inner timeout
        } 
        else if (gadget.id === 'g_system') {
            setTimeout(() => {
                // Check if RDI points to "/bin/sh"
                if (dom.rdi.innerText === "0x601000") {
                    state.systemCompromised = true;
                    dom.termOutput.innerHTML += `<span class="text-emerald-400 font-bold glitch mt-2 block">$ SHELL SPAWNED AS ROOT!</span><br>`;
                } else {
                    dom.termOutput.innerHTML += `<span class="text-rose-500">[x] system() called with invalid argument: ${dom.rdi.innerText}</span><br>`;
                    dom.termOutput.innerHTML += `<span class="text-rose-500">[x] Segmentation Fault.</span><br>`;
                }
                
                state.execStep++;
                setTimeout(executeStep, 1000);
            }, 1000);
            return;
        }
        else {
            // Normal gadget or string, shouldn't be executed directly usually, but we simulate it just falling through or segfaulting
            setTimeout(() => {
                if (gadget.id === 'g_binsh') {
                    dom.termOutput.innerHTML += `<span class="text-rose-500">[x] Tried to execute data as code: "/bin/sh"</span><br>`;
                    dom.termOutput.innerHTML += `<span class="text-rose-500">[x] Segmentation Fault. (NX Bit triggered on data)</span><br>`;
                    finishExecution();
                    return;
                }
                
                state.execStep++;
                setTimeout(executeStep, 1000);
            }, 1000);
            return;
        }
    }
    
    function finishExecution() {
        state.isExecuting = false;
        dom.btnExec.disabled = false;
        dom.btnExec.classList.remove('opacity-50');
        
        if (state.systemCompromised) {
            dom.termOutput.innerHTML += `<div class="text-emerald-400 glitch text-lg mt-2 text-center border border-emerald-500 p-2">ROOT ACCESS GRANTED</div>`;
        }
        
        updateUI();
    }

    function updateUI() {
        // Gadgets List
        dom.gadgetsList.innerHTML = '';
        state.gadgets.forEach(g => {
            dom.gadgetsList.innerHTML += `
                <div class="gadget-btn flex flex-col" data-id="${g.id}">
                    <div class="flex justify-between items-center mb-1">
                        <span class="font-bold text-white text-sm font-mono">${g.code}</span>
                        <span class="text-[10px] text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded">${g.addr}</span>
                    </div>
                    <span class="text-[10px] text-slate-400">${g.desc}</span>
                </div>
            `;
        });

        // Stack Slots
        dom.stackSlots.innerHTML = '';
        
        // Build an array of 4 slots. Bottom is index 0. Top is index 3.
        // We render it reverse because the container is flex-col-reverse, so index 0 is at the bottom visually.
        for(let i=0; i<state.maxStackSize; i++) {
            let item = state.stack[i];
            let isExecClass = (state.isExecuting && state.execStep === i) ? 'executing' : '';
            
            if (item) {
                dom.stackSlots.innerHTML += `
                    <div class="stack-slot filled ${isExecClass}" data-idx="${i}">
                        <div class="text-center w-full relative z-10 pointer-events-none">
                            <div class="text-[10px] text-slate-400 absolute -top-5 left-2">Stack[${i}]</div>
                            <div class="font-bold text-white">${item.code}</div>
                            <div class="text-[9px] text-emerald-300 mt-1">${item.addr}</div>
                        </div>
                    </div>
                `;
            } else {
                dom.stackSlots.innerHTML += `
                    <div class="stack-slot border-slate-700">
                        <div class="text-[10px] text-slate-600 text-center pointer-events-none">
                            <div class="absolute -top-5 left-2">Stack[${i}]</div>
                            Empty
                        </div>
                    </div>
                `;
            }
        }
        
        // Show answer tip if not full
        if (!state.isExecuting && state.stack.length === 0) {
            dom.termOutput.innerHTML = `
                <div class="text-slate-400 mb-2 text-center mt-4">
                    <div class="text-xs font-bold text-emerald-400">רמז: איך קוראים לפונקציה בלינוקס 64 ביט?</div>
                    <div class="text-[10px] mt-1">כדי לקרוא ל-system("/bin/sh") צריך קודם לשים את הכתובת של "/bin/sh" באוגר RDI, ורק אז לקפוץ ל-system().</div>
                </div>
            `;
        }
    }

    init();
})();
