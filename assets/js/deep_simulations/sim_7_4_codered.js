(function() {
    const container = document.getElementById('deep-sim-codered-container');
    if (!container) return;

    let state = {
        isHacked: false,
        isSpreading: false,
        spreadInterval: null
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Web Browser Mockup */
                    .browser-window { border: 1px solid #334155; border-radius: 8px; overflow: hidden; background: #fff; color: #000; display: flex; flex-direction: column; height: 350px; }
                    .browser-header { background: #cbd5e1; padding: 10px; display: flex; items-center; gap: 10px; border-bottom: 1px solid #94a3b8; }
                    .browser-dots { display: flex; gap: 6px; }
                    .b-dot { width: 12px; height: 12px; border-radius: 50%; }
                    .b-dot.r { background: #ef4444; } .b-dot.y { background: #f59e0b; } .b-dot.g { background: #10b981; }
                    .browser-url { flex: 1; background: #fff; border-radius: 4px; padding: 4px 10px; font-size: 12px; color: #334155; font-family: sans-serif; border: 1px solid #94a3b8; }
                    
                    /* Web Content */
                    .web-content { padding: 20px; flex: 1; overflow-y: auto; position: relative; transition: all 0.5s; }
                    
                    .defaced-bg { background: #000; color: #f00; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
                    
                    /* Server Terminal */
                    .cr-terminal { font-family: monospace; font-size: 12px; background: #000; padding: 10px; border-radius: 8px; border: 1px solid #334155; color: #a3e635; min-height: 150px; overflow-y: hidden; position: relative; }
                    .cr-terminal-content { position: absolute; bottom: 10px; left: 10px; right: 10px; max-height: calc(100% - 20px); display: flex; flex-direction: column; justify-content: flex-end; }
                    
                    .glitch-text { animation: glitch 0.3s linear infinite; font-weight: bold; }
                    @keyframes glitch { 0% { transform: translate(0) } 20% { transform: translate(-2px, 2px) } 40% { transform: translate(-2px, -2px) } 60% { transform: translate(2px, 2px) } 80% { transform: translate(2px, -2px) } 100% { transform: translate(0) } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-virus text-rose-500"></i> תולעת Code Red (2001)
                        </h3>
                        <p class="text-sm text-slate-400 mt-1">התולעת שניצלה חולשת Buffer Overflow בשרתי Microsoft IIS והשחיתה אתרי אינטרנט.</p>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Control & Info -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-rose-900/50 flex-1 flex flex-col">
                            
                            <h4 class="font-bold text-rose-400 mb-2 border-b border-slate-700 pb-2"><i class="fas fa-biohazard mr-2"></i> מהלך התקיפה</h4>
                            <ul class="text-xs text-slate-300 space-y-2 mb-4 list-disc pl-4">
                                <li>התולעת שולחת בקשת <code>GET</code> מיוחדת וארוכה מאוד (Buffer Overflow).</li>
                                <li>הבקשה גורמת לשרת האינטרנט לקרוס ולהריץ את הקוד הזדוני שבזיכרון (Fileless Malware).</li>
                                <li>השלב הראשון (עד ה-19 בחודש): <strong>השחתת אתרים (Defacement)</strong>.</li>
                                <li>השלב השני: הפצה מהירה לשרתים אקראיים אחרים.</li>
                            </ul>
                            
                            <div class="mt-auto flex flex-col gap-2">
                                <button id="cr-btn-attack" class="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold transition-all flex items-center justify-center gap-2">
                                    <i class="fas fa-paper-plane"></i> שלח Payload (הדבק שרת)
                                </button>
                                <button id="cr-btn-reset" class="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-bold transition-all text-xs">
                                    <i class="fas fa-sync-alt"></i> אפס מערכת
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Visualization -->
                    <div class="lg:w-2/3 flex flex-col gap-4">
                        
                        <!-- Web Browser -->
                        <div class="browser-window shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                            <div class="browser-header">
                                <div class="browser-dots">
                                    <div class="b-dot r"></div>
                                    <div class="b-dot y"></div>
                                    <div class="b-dot g"></div>
                                </div>
                                <div class="browser-url"><i class="fas fa-lock text-slate-400 mr-2 text-[10px]"></i> http://www.target-company.com/</div>
                            </div>
                            
                            <!-- Normal Website -->
                            <div id="cr-web-normal" class="web-content bg-slate-50">
                                <h1 class="text-3xl font-bold text-slate-800 mb-4 border-b-2 border-emerald-500 pb-2">Welcome to Target Company</h1>
                                <p class="text-slate-600 mb-4">We provide enterprise solutions for the modern web.</p>
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="bg-white p-4 rounded shadow border border-slate-200">
                                        <h3 class="font-bold text-emerald-600">Our Services</h3>
                                        <ul class="list-disc pl-4 mt-2 text-sm text-slate-600">
                                            <li>Web Hosting (IIS 5.0)</li>
                                            <li>Database Management</li>
                                        </ul>
                                    </div>
                                    <div class="bg-white p-4 rounded shadow border border-slate-200">
                                        <h3 class="font-bold text-emerald-600">Latest News</h3>
                                        <p class="text-sm text-slate-600 mt-2">Our servers are highly secure and up to date.</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Defaced Website (Hidden initially) -->
                            <div id="cr-web-hacked" class="web-content defaced-bg hidden">
                                <h1 class="text-4xl font-bold glitch-text mb-4">HELLO! Welcome to http://www.worm.com!</h1>
                                <h2 class="text-2xl font-bold text-white mt-4">Hacked By Chinese!</h2>
                                <div class="mt-8 text-xs text-rose-500 font-mono">CODE RED WORM INFECTION SUCCESSFUL</div>
                            </div>
                            
                        </div>
                        
                        <!-- Server Log -->
                        <div class="flex-1 glass-panel p-2 rounded-xl border border-slate-600 flex flex-col">
                            <div class="text-xs font-bold text-slate-400 mb-1 px-2"><i class="fas fa-server mr-1"></i> Web Server Access Log (IIS)</div>
                            <div class="cr-terminal flex-1">
                                <div class="cr-terminal-content" id="cr-terminal-out">
                                    <div>[08:00:15] GET /index.html 200 OK</div>
                                    <div>[08:05:22] GET /images/logo.png 200 OK</div>
                                    <div class="text-slate-500 italic mb-1">Waiting for incoming requests...</div>
                                </div>
                            </div>
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.btnAttack = document.getElementById('cr-btn-attack');
        dom.btnReset = document.getElementById('cr-btn-reset');
        
        dom.webNormal = document.getElementById('cr-web-normal');
        dom.webHacked = document.getElementById('cr-web-hacked');
        dom.termOut = document.getElementById('cr-terminal-out');
    }

    function bindEvents() {
        dom.btnAttack.addEventListener('click', launchAttack);
        dom.btnReset.addEventListener('click', resetSimulation);
    }
    
    function resetSimulation() {
        if(state.spreadInterval) clearInterval(state.spreadInterval);
        state.isHacked = false;
        state.isSpreading = false;
        
        dom.webNormal.classList.remove('hidden');
        dom.webHacked.classList.add('hidden');
        
        dom.termOut.innerHTML = `
            <div>[08:00:15] GET /index.html 200 OK</div>
            <div>[08:05:22] GET /images/logo.png 200 OK</div>
            <div class="text-slate-500 italic mb-1">Waiting for incoming requests...</div>
        `;
        
        dom.btnAttack.disabled = false;
        dom.btnAttack.classList.remove('opacity-50');
    }
    
    function launchAttack() {
        if (state.isHacked) return;
        state.isHacked = true;
        
        dom.btnAttack.disabled = true;
        dom.btnAttack.classList.add('opacity-50');
        
        // 1. Send Payload (Buffer Overflow)
        const payload = `GET /default.ida?NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN%u9090%u6858%ucbd3%u7801%u9090%u6858%ucbd3%u7801%u9090%u6858%ucbd3%u7801%u9090%u9090%u8190%u00c3%u0003%u8b00%u531b%u53ff%u0078%u0000%u00=a  HTTP/1.0`;
        
        addLog(`<span class="text-yellow-400 font-bold">[!] INCOMING REQUEST:</span>`);
        addLog(`<span class="text-rose-400 text-[10px] break-all leading-tight">${payload}</span>`);
        
        setTimeout(() => {
            addLog(`<span class="text-rose-500 font-bold">[X] BUFFER OVERFLOW DETECTED IN idq.dll!</span>`);
            addLog(`<span class="text-rose-500 font-bold">[X] EXECUTION FLOW DIVERTED TO STACK...</span>`);
            
            // 2. Deface Website
            setTimeout(() => {
                dom.webNormal.classList.add('hidden');
                dom.webHacked.classList.remove('hidden');
                addLog(`<span class="text-emerald-400 font-bold">[+] WORM INJECTED IN MEMORY. WEBSITE DEFACED.</span>`);
                
                // 3. Start Spreading Phase
                setTimeout(() => {
                    addLog(`<span class="text-teal-400 font-bold">[*] Phase 2: Generating random IPs for propagation...</span>`);
                    startSpreading();
                }, 1500);
            }, 1000);
        }, 800);
    }
    
    function startSpreading() {
        state.isSpreading = true;
        
        state.spreadInterval = setInterval(() => {
            // Generate random IP
            let ip = `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
            addLog(`<span>[Propagate] Sending payload to ${ip}:80 ...</span>`);
        }, 600);
    }
    
    function addLog(html) {
        // Create new div
        let div = document.createElement('div');
        div.innerHTML = html;
        dom.termOut.appendChild(div);
        
        // Remove old logs if too many (keep last 12)
        while(dom.termOut.children.length > 12) {
            dom.termOut.removeChild(dom.termOut.firstChild);
        }
    }

    init();
})();
