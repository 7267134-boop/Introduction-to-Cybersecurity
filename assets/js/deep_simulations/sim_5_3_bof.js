(function() {
    const container = document.getElementById('deep-sim-bof-container');
    if (!container) return;

    let state = {
        bufferSize: 8,
        input: "",
        stackMem: [],
        ebpMem: "0x00007FFF",
        eipMem: "0x080484A0", // Normal return address
        isHacked: false
    };

    let dom = {};

    function init() {
        // Initialize memory with empty slots
        for(let i=0; i<state.bufferSize; i++) state.stackMem.push("");
        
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
                    
                    /* The Stack */
                    .stack-container { display: flex; flex-direction: column-reverse; gap: 2px; width: 100%; border: 2px solid #475569; border-top: none; padding: 10px; background: rgba(0,0,0,0.5); border-radius: 0 0 12px 12px; }
                    .stack-row { display: flex; justify-content: space-between; align-items: center; padding: 10px; border-radius: 4px; border: 1px solid #334155; font-family: monospace; font-size: 14px; position: relative; overflow: hidden; }
                    .stack-row::before { content: ''; position: absolute; left: 0; top: 0; height: 100%; width: 5px; }
                    
                    .row-buffer::before { background: #10b981; }
                    .row-buffer { background: rgba(16, 185, 129, 0.1); }
                    
                    .row-ebp::before { background: #f59e0b; }
                    .row-ebp { background: rgba(245, 158, 11, 0.1); margin-top: 15px; }
                    
                    .row-eip::before { background: #ef4444; }
                    .row-eip { background: rgba(239, 68, 68, 0.1); }
                    
                    .mem-cell { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.4); border: 1px solid #64748b; border-radius: 4px; font-weight: bold; margin-right: 4px; }
                    .mem-cell.filled { background: #ef4444; color: white; border-color: #f87171; box-shadow: 0 0 10px rgba(239,68,68,0.5); }
                    
                    /* Vulnerable Code block */
                    .c-code { font-family: monospace; font-size: 12px; background: #000; padding: 15px; border-radius: 8px; border: 1px solid #334155; color: #a3e635; }
                    .kw { color: #f472b6; } /* keyword */
                    .fn { color: #34d399; } /* function */
                    .str { color: #fcd34d; } /* string */
                    
                    .glitch { animation: glitch 0.2s linear infinite; color: #ef4444; text-shadow: 2px 2px 0 #000; font-weight: bold; }
                    @keyframes glitch { 
                        0% { transform: translate(0) }
                        20% { transform: translate(-2px, 2px) }
                        40% { transform: translate(-2px, -2px) }
                        60% { transform: translate(2px, 2px) }
                        80% { transform: translate(2px, -2px) }
                        100% { transform: translate(0) }
                    }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0 relative z-10">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-biohazard text-rose-500"></i> אנטומיה של גלישת חוצץ (Buffer Overflow)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-8 relative z-10">
                    
                    <!-- Left: Code & Input -->
                    <div class="lg:w-1/2 flex flex-col gap-6">
                        <div class="glass-panel p-4 rounded-xl">
                            <h4 class="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-1">קוד פגיע (C Language)</h4>
                            <div class="c-code">
                                <span class="kw">void</span> <span class="fn">login_function</span>(<span class="kw">char</span> *user_input) {<br>
                                &nbsp;&nbsp;&nbsp;&nbsp;<span class="kw">char</span> buffer[8]; <span class="text-slate-500">// הוקצו 8 תווים בזיכרון (Stack)</span><br>
                                &nbsp;&nbsp;&nbsp;&nbsp;<br>
                                &nbsp;&nbsp;&nbsp;&nbsp;<span class="text-rose-400 font-bold">// סכנה! הפונקציה strcpy לא בודקת את אורך הקלט!</span><br>
                                &nbsp;&nbsp;&nbsp;&nbsp;<span class="fn">strcpy</span>(buffer, user_input);<br>
                                }
                            </div>
                        </div>
                        
                        <div class="glass-panel p-4 rounded-xl flex-1 flex flex-col">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2">סימולטור קלט פוגעני</h4>
                            
                            <label class="text-xs text-slate-400 mb-1">הכנס מחרוזת לתוך ה-buffer (עד 8 תווים ללא סכנה):</label>
                            <input type="text" id="bof-input" class="w-full bg-black border border-slate-600 rounded p-3 text-white font-mono text-lg outline-none focus:border-rose-500 mb-4" placeholder="Type here...">
                            
                            <div class="text-[10px] text-slate-400 mb-2">מקרא הזרקת קוד:</div>
                            <div class="flex gap-2 mb-6">
                                <button class="px-2 py-1 bg-slate-800 border border-slate-600 rounded text-xs hover:bg-slate-700" onclick="document.getElementById('bof-input').value='AAAA'; document.getElementById('bof-input').dispatchEvent(new Event('input'))">קלט תקין (4)</button>
                                <button class="px-2 py-1 bg-slate-800 border border-slate-600 rounded text-xs hover:bg-slate-700" onclick="document.getElementById('bof-input').value='AAAAAAAA'; document.getElementById('bof-input').dispatchEvent(new Event('input'))">גבול החוצץ (8)</button>
                                <button class="px-2 py-1 bg-rose-900 border border-rose-700 rounded text-xs text-rose-200 font-bold hover:bg-rose-800" onclick="document.getElementById('bof-input').value='AAAAAAAABBBBDEADBEEF'; document.getElementById('bof-input').dispatchEvent(new Event('input'))">הזרקת קוד (Exploit)</button>
                            </div>
                            
                            <div id="bof-feedback" class="mt-auto text-center font-bold text-lg h-10 flex items-center justify-center rounded"></div>
                        </div>
                    </div>

                    <!-- Right: Stack Memory Visualizer -->
                    <div class="lg:w-1/2 flex flex-col">
                        <h4 class="font-bold text-slate-300 mb-2 text-center">מחסנית הזיכרון (The Stack)</h4>
                        <div class="text-xs text-slate-400 text-center mb-2">הזיכרון גדל מלמעלה למטה. הקלט נכתב במעלה הזיכרון (מהחוצץ אל עבר הכתובות השמורות).</div>
                        
                        <div class="stack-container flex-1" id="bof-stack-visual">
                            <!-- Injected -->
                        </div>
                    </div>

                </div>
                
                <!-- Hacked Overlay -->
                <div id="bof-hacked-overlay" class="absolute inset-0 bg-rose-900/40 pointer-events-none opacity-0 transition-opacity z-0 flex items-center justify-center">
                    <div class="text-6xl glitch uppercase" style="display:none;" id="bof-glitch-text">System Compromised</div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('bof-input');
        dom.stackVisual = document.getElementById('bof-stack-visual');
        dom.feedback = document.getElementById('bof-feedback');
        dom.hackedOverlay = document.getElementById('bof-hacked-overlay');
        dom.glitchText = document.getElementById('bof-glitch-text');
    }

    function bindEvents() {
        dom.input.addEventListener('input', (e) => {
            state.input = e.target.value;
            processBuffer();
            updateUI();
        });
    }

    function processBuffer() {
        // Reset
        for(let i=0; i<state.bufferSize; i++) state.stackMem[i] = "";
        state.ebpMem = "0x00007FFF";
        state.eipMem = "0x080484A0";
        state.isHacked = false;
        
        let chars = state.input.split('');
        
        // 1. Fill Buffer (0 to 7)
        let i = 0;
        for(; i < state.bufferSize && i < chars.length; i++) {
            state.stackMem[i] = chars[i];
        }
        
        // 2. Overflow to EBP (next 4 bytes conceptually)
        if (i < chars.length) {
            let overflowEBP = chars.slice(i, i+4).join('');
            if (overflowEBP) state.ebpMem = overflowEBP;
            i += 4;
        }
        
        // 3. Overflow to EIP (next 4+ bytes conceptually)
        if (i < chars.length) {
            let overflowEIP = chars.slice(i, i+8).join(''); // give it some room for visual
            if (overflowEIP) {
                state.eipMem = overflowEIP;
                state.isHacked = true;
            }
        }
    }

    function updateUI() {
        dom.stackVisual.innerHTML = '';
        
        // We render top to bottom in HTML, but CSS column-reverse makes bottom elements appear at the top.
        // Actually, let's just render normally and rely on flex-direction: column-reverse;
        
        // Render EIP
        let eipClass = state.isHacked ? "text-rose-400 font-bold glitch" : "text-slate-300";
        dom.stackVisual.innerHTML += `
            <div class="stack-row row-eip">
                <div><div class="text-xs font-bold text-rose-400 mb-1">EIP (Return Address)</div><div class="text-[10px] text-slate-400">לאן הפונקציה תחזור כשתסתיים</div></div>
                <div class="text-xl ${eipClass}">${state.eipMem}</div>
            </div>
        `;
        
        // Render EBP
        let isEbpOverwritten = state.ebpMem !== "0x00007FFF";
        let ebpClass = isEbpOverwritten ? "text-rose-400 font-bold" : "text-slate-300";
        dom.stackVisual.innerHTML += `
            <div class="stack-row row-ebp">
                <div><div class="text-xs font-bold text-amber-500 mb-1">EBP (Saved Base Pointer)</div></div>
                <div class="text-lg ${ebpClass}">${state.ebpMem}</div>
            </div>
        `;
        
        // Render Buffer (8 bytes)
        let bufferCells = '';
        for(let j=0; j<state.bufferSize; j++) {
            let val = state.stackMem[j];
            let cellClass = val ? "filled" : "";
            bufferCells += `<div class="mem-cell ${cellClass}">${val}</div>`;
        }
        
        dom.stackVisual.innerHTML += `
            <div class="stack-row row-buffer flex-col items-start gap-2">
                <div class="w-full flex justify-between">
                    <div class="text-xs font-bold text-emerald-400">buffer[8] (Local Variable)</div>
                    <div class="text-[10px] text-slate-400">קלט המשתמש מועתק לכאן</div>
                </div>
                <div class="flex flex-wrap gap-1">
                    ${bufferCells}
                </div>
            </div>
        `;
        
        // Feedbacks
        if (state.isHacked) {
            dom.feedback.innerHTML = `<i class="fas fa-skull mr-2"></i> EIP Overwritten! Control flow hijacked!`;
            dom.feedback.className = "mt-auto text-center font-bold text-lg h-10 flex items-center justify-center rounded bg-rose-900 text-white shadow-[0_0_15px_rgba(225,29,72,0.8)]";
            dom.hackedOverlay.style.opacity = "1";
            dom.glitchText.style.display = "block";
        } else if (state.input.length > 8) {
            dom.feedback.innerHTML = `<i class="fas fa-exclamation-triangle mr-2"></i> Buffer Overflow detected! EBP corrupted.`;
            dom.feedback.className = "mt-auto text-center font-bold text-lg h-10 flex items-center justify-center rounded bg-amber-600 text-white";
            dom.hackedOverlay.style.opacity = "0";
            dom.glitchText.style.display = "none";
        } else {
            dom.feedback.innerHTML = "המערכת תקינה ויציבה.";
            dom.feedback.className = "mt-auto text-center font-bold text-sm h-10 flex items-center justify-center rounded bg-emerald-900/50 text-emerald-400 border border-emerald-900";
            dom.hackedOverlay.style.opacity = "0";
            dom.glitchText.style.display = "none";
        }
    }

    init();
})();
