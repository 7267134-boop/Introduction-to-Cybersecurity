(function() {
    const container = document.getElementById('deep-sim-covert-container');
    if (!container) return;

    let state = {
        secretMessage: "SOS",
        binary: "",
        currentIndex: 0,
        receivedBinary: "",
        receivedMessage: "",
        animationRunning: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
    }

    function stringToBinary(str) {
        return str.split('').map(char => {
            return char.charCodeAt(0).toString(2).padStart(8, '0');
        }).join('');
    }
    
    function binaryToString(bin) {
        let str = '';
        for(let i = 0; i < bin.length; i += 8) {
            let byte = bin.slice(i, i+8);
            if (byte.length === 8) {
                str += String.fromCharCode(parseInt(byte, 2));
            }
        }
        return str;
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    .cpu-graph { display: flex; align-items: flex-end; height: 100px; gap: 2px; padding: 10px; background: rgba(0,0,0,0.5); border: 1px solid #475569; border-radius: 8px; overflow: hidden; position: relative; }
                    .cpu-bar { width: 12px; background: #059669; border-radius: 2px 2px 0 0; transition: height 0.2s, background 0.2s; }
                    .cpu-bar.high { background: #ef4444; height: 90% !important; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); }
                    .cpu-bar.low { background: #10b981; height: 10% !important; }
                    
                    .bin-char { display: inline-block; width: 14px; text-align: center; margin: 1px; font-family: monospace; font-size: 14px; }
                    .bin-char.active { background: #eab308; color: black; font-weight: bold; border-radius: 2px; }
                    
                    /* Security Wall */
                    .firewall { position: absolute; left: 50%; top: 120px; bottom: 20px; width: 20px; background: repeating-linear-gradient(45deg, #1e293b, #1e293b 10px, #f59e0b 10px, #f59e0b 20px); border-left: 2px solid #b45309; border-right: 2px solid #b45309; transform: translateX(-50%); z-index: 10; box-shadow: 0 0 15px rgba(245, 158, 11, 0.2); }
                    .firewall-label { position: absolute; top: -25px; left: 50%; transform: translateX(-50%); background: #f59e0b; color: black; font-weight: bold; padding: 2px 10px; border-radius: 4px; font-size: 10px; white-space: nowrap; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-mask text-rose-500"></i> ערוץ חשאי: ערוץ תזמון מעבד (Covert Timing Channel)
                    </h3>
                </div>
                
                <div class="text-center mb-6 z-30 relative">
                    <p class="text-sm text-slate-400 max-w-2xl mx-auto">
                        תהליך ברמת <strong>Top Secret</strong> מנסה להדליף מידע לתהליך ברמת <strong>Unclassified</strong>. חומת האש (MAC) חוסמת כל תקשורת רשת ישירה ביניהם. הפתרון? תקשורת דרך משאב משותף: שימוש במעבד (CPU). 
                    </p>
                </div>

                <div class="flex-1 relative flex gap-6 mt-4">
                    
                    <div class="firewall">
                        <div class="firewall-label">חומת אש (MAC) - חוסמת תקשורת ישירה</div>
                    </div>
                    
                    <!-- Sender (High) -->
                    <div class="w-1/2 pr-6">
                        <div class="glass-panel p-4 rounded-xl border border-rose-900/50 flex flex-col h-full">
                            <h4 class="font-bold text-rose-400 mb-2 flex items-center gap-2"><i class="fas fa-user-secret"></i> תהליך מדליף (Top Secret)</h4>
                            
                            <div class="mb-4">
                                <label class="text-xs text-slate-400">הודעה סודית להדלפה:</label>
                                <div class="flex gap-2 mt-1">
                                    <input type="text" id="covert-input" value="SOS" maxlength="4" class="w-full bg-black border border-slate-600 rounded p-2 text-white font-mono uppercase">
                                    <button id="covert-btn-start" class="bg-rose-700 hover:bg-rose-600 text-white px-4 py-2 rounded font-bold transition-colors">הדלף</button>
                                </div>
                            </div>
                            
                            <div class="mb-4">
                                <div class="text-xs text-slate-400 mb-1">ההודעה בבינארי:</div>
                                <div id="covert-bin-send" class="bg-black p-2 rounded border border-slate-700 text-rose-300 break-all min-h-[40px]"></div>
                            </div>
                            
                            <div class="mt-auto">
                                <div class="text-[10px] text-slate-400 mb-1 flex justify-between">
                                    <span>פעולת מעבד (CPU Load)</span>
                                    <span>אם 1 = עמוס (100%), אם 0 = ישן (0%)</span>
                                </div>
                                <div class="cpu-graph" id="covert-cpu-graph">
                                    <!-- Bars injected via JS -->
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Receiver (Low) -->
                    <div class="w-1/2 pl-6">
                        <div class="glass-panel p-4 rounded-xl border border-emerald-900/50 flex flex-col h-full">
                            <h4 class="font-bold text-emerald-400 mb-2 flex items-center gap-2"><i class="fas fa-user-ninja"></i> תהליך מאזין (Unclassified)</h4>
                            
                            <div class="mb-4 flex-1">
                                <div class="text-xs text-slate-400 mb-1">זמן ביצוע פעולות אצל המאזין:</div>
                                <div class="bg-black/50 p-2 rounded border border-slate-700 text-xs text-slate-300 min-h-[60px] italic">
                                    "אני מריץ לולאה פשוטה ובודק כמה זמן לוקח לה להסתיים. אם לוקח לה הרבה זמן (המעבד עמוס), סימן שהמדליף שלח 1. אם הלולאה מסתיימת מהר, סימן שהוא שלח 0."
                                </div>
                            </div>
                            
                            <div class="mb-4">
                                <div class="text-xs text-slate-400 mb-1">בינארי שנקלט:</div>
                                <div id="covert-bin-recv" class="bg-black p-2 rounded border border-slate-700 text-emerald-300 break-all min-h-[40px]"></div>
                            </div>
                            
                            <div class="mt-auto">
                                <div class="text-xs font-bold text-slate-300 mb-1">הודעה שפוענחה (טקסט):</div>
                                <div id="covert-text-recv" class="bg-emerald-900/40 border border-emerald-700 p-3 rounded text-emerald-400 font-mono text-xl text-center min-h-[50px]"></div>
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('covert-input');
        dom.btnStart = document.getElementById('covert-btn-start');
        
        dom.binSend = document.getElementById('covert-bin-send');
        dom.binRecv = document.getElementById('covert-bin-recv');
        dom.textRecv = document.getElementById('covert-text-recv');
        
        dom.cpuGraph = document.getElementById('covert-cpu-graph');
    }

    function bindEvents() {
        dom.btnStart.addEventListener('click', startLeak);
    }
    
    function createInitialGraph() {
        dom.cpuGraph.innerHTML = '';
        for(let i=0; i<30; i++) {
            dom.cpuGraph.innerHTML += `<div class="cpu-bar" style="height: ${Math.random() * 20 + 10}%"></div>`;
        }
    }

    function startLeak() {
        if (state.animationRunning) return;
        
        const text = dom.input.value.toUpperCase();
        if (!text) return;
        
        state.secretMessage = text;
        state.binary = stringToBinary(text);
        state.currentIndex = 0;
        state.receivedBinary = "";
        state.receivedMessage = "";
        
        dom.binSend.innerHTML = state.binary.split('').map((b, i) => `<span id="bin-s-${i}" class="bin-char">${b}</span>`).join('');
        dom.binRecv.innerHTML = "";
        dom.textRecv.innerText = "";
        createInitialGraph();
        
        state.animationRunning = true;
        dom.btnStart.disabled = true;
        dom.btnStart.classList.add('opacity-50');
        dom.input.disabled = true;
        
        leakNextBit();
    }
    
    function leakNextBit() {
        if (state.currentIndex >= state.binary.length) {
            state.animationRunning = false;
            dom.btnStart.disabled = false;
            dom.btnStart.classList.remove('opacity-50');
            dom.input.disabled = false;
            return;
        }
        
        // Highlight current bit
        if (state.currentIndex > 0) {
            document.getElementById(`bin-s-${state.currentIndex - 1}`).classList.remove('active');
        }
        document.getElementById(`bin-s-${state.currentIndex}`).classList.add('active');
        
        const bit = state.binary[state.currentIndex];
        
        // Push to CPU graph
        const bar = document.createElement('div');
        bar.className = `cpu-bar ${bit === '1' ? 'high' : 'low'}`;
        
        dom.cpuGraph.appendChild(bar);
        if (dom.cpuGraph.children.length > 30) {
            dom.cpuGraph.removeChild(dom.cpuGraph.firstChild);
        }
        
        // Receiver gets it after a slight delay
        setTimeout(() => {
            state.receivedBinary += bit;
            dom.binRecv.innerHTML += `<span class="bin-char text-emerald-400">${bit}</span>`;
            
            // Try to decode if modulo 8
            if (state.receivedBinary.length % 8 === 0) {
                state.receivedMessage = binaryToString(state.receivedBinary);
                dom.textRecv.innerText = state.receivedMessage;
            }
            
            state.currentIndex++;
            setTimeout(leakNextBit, 200);
            
        }, 200);
    }

    init();
    // Default empty graph
    setTimeout(createInitialGraph, 100);
})();
