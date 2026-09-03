(function() {
    const container = document.getElementById('deep-sim-mitm-container');
    if (!container) return;

    let state = {
        encryption: false,
        isAnimating: false,
        interceptionMode: 'modify' // 'view', 'modify', 'drop'
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col select-none">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    
                    /* Network Visualization */
                    .mitm-net-area { display: flex; justify-content: space-between; align-items: center; padding: 20px 40px; position: relative; height: 250px; background: #0f172a; border-radius: 8px; border: 1px solid #334155; }
                    
                    .net-entity { display: flex; flex-direction: column; align-items: center; z-index: 10; width: 100px; }
                    .net-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white; margin-bottom: 10px; border: 2px solid; position: relative; }
                    .net-icon.alice { background: #1e3a8a; border-color: #3b82f6; }
                    .net-icon.eve { background: #7f1d1d; border-color: #ef4444; }
                    .net-icon.bob { background: #14532d; border-color: #22c55e; }
                    
                    .net-line { position: absolute; top: 50%; left: 100px; right: 100px; height: 4px; background: #334155; z-index: 5; transform: translateY(-50%); border-radius: 2px; }
                    
                    /* Packet Animation */
                    .net-packet { position: absolute; top: 50%; left: 90px; width: 30px; height: 20px; background: #fff; border-radius: 4px; transform: translateY(-50%); z-index: 15; display: flex; items-center; justify-content: center; font-size: 10px; color: black; opacity: 0; transition: left 2s linear, opacity 0.2s, background 0.3s; }
                    .net-packet::before { content: '\\f0e0'; font-family: "Font Awesome 5 Free"; font-weight: 900; }
                    
                    .packet-enc { background: #8b5cf6; color: white; }
                    .packet-enc::before { content: '\\f023'; }
                    
                    .packet-mal { background: #ef4444; color: white; }
                    .packet-mal::before { content: '\\f0e0'; }
                    
                    /* Terminal */
                    .terminal { background: #000; padding: 15px; border-radius: 8px; font-family: monospace; font-size: 12px; height: 180px; overflow-y: auto; border: 1px solid #334155; }
                    .t-alice { color: #60a5fa; }
                    .t-eve { color: #f87171; }
                    .t-bob { color: #4ade80; }
                    .t-sys { color: #94a3b8; font-style: italic; }
                    
                    /* Toggles */
                    .tg-btn { padding: 8px 15px; border-radius: 4px; border: 1px solid #475569; background: #1e293b; cursor: pointer; transition: all 0.3s; font-size: 12px; }
                    .tg-btn.active { background: #3b82f6; border-color: #60a5fa; color: white; font-weight: bold; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <div>
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                            <i class="fas fa-user-secret text-rose-500"></i> Man in the Middle (MitM)
                        </h3>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Control -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel p-5 rounded-xl border border-slate-600 flex-1 flex flex-col">
                            
                            <div class="mb-6">
                                <h4 class="font-bold text-white mb-2 text-sm">הגדרות תקשורת (Alice):</h4>
                                <div class="flex gap-2">
                                    <button class="tg-btn enc-btn active flex-1" data-enc="false"><i class="fas fa-unlock text-rose-400 mr-1"></i> HTTP (גלוי)</button>
                                    <button class="tg-btn enc-btn flex-1" data-enc="true"><i class="fas fa-lock text-emerald-400 mr-1"></i> HTTPS (מוצפן)</button>
                                </div>
                            </div>
                            
                            <div class="mb-6">
                                <h4 class="font-bold text-white mb-2 text-sm">פעולת התוקף (Eve):</h4>
                                <div class="flex flex-col gap-2">
                                    <button class="tg-btn int-btn flex-1 text-left" data-mode="view"><i class="fas fa-eye w-5"></i> האזנה בלבד (Sniffing)</button>
                                    <button class="tg-btn int-btn active flex-1 text-left" data-mode="modify"><i class="fas fa-edit w-5"></i> שינוי מידע (Tampering)</button>
                                    <button class="tg-btn int-btn flex-1 text-left" data-mode="drop"><i class="fas fa-trash-alt w-5"></i> חסימת מידע (Drop / DoS)</button>
                                </div>
                            </div>
                            
                            <div class="mt-auto">
                                <label class="text-xs text-slate-400 block mb-1">הודעה מקורית (Alice ל-Bob):</label>
                                <input type="text" id="mitm-msg" class="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white font-mono text-sm outline-none mb-3" value="Transfer $100 to Alice">
                                
                                <button id="mitm-btn-send" class="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold transition-colors flex items-center justify-center gap-2">
                                    <i class="fas fa-paper-plane"></i> שלח הודעה
                                </button>
                            </div>
                            
                        </div>
                    </div>

                    <!-- Right: Visualization -->
                    <div class="lg:w-2/3 flex flex-col gap-4">
                        
                        <!-- Network Area -->
                        <div class="mitm-net-area">
                            <div class="net-line"></div>
                            
                            <div class="net-entity">
                                <div class="net-icon alice"><i class="fas fa-user"></i></div>
                                <div class="font-bold text-blue-400">Alice</div>
                                <div class="text-[10px] text-slate-400">Client</div>
                            </div>
                            
                            <div class="net-entity" style="margin-top: -80px;">
                                <div class="net-icon eve"><i class="fas fa-user-secret"></i></div>
                                <div class="font-bold text-rose-400">Eve</div>
                                <div class="text-[10px] text-slate-400">Attacker (MitM)</div>
                            </div>
                            
                            <div class="net-entity">
                                <div class="net-icon bob"><i class="fas fa-server"></i></div>
                                <div class="font-bold text-emerald-400">Bob</div>
                                <div class="text-[10px] text-slate-400">Bank Server</div>
                            </div>
                            
                            <div id="mitm-packet" class="net-packet"></div>
                        </div>
                        
                        <!-- Terminal Log -->
                        <div class="terminal flex-1" id="mitm-terminal">
                            <div class="t-sys">--- Network Simulator Initialized ---</div>
                        </div>
                        
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.encBtns = document.querySelectorAll('.enc-btn');
        dom.intBtns = document.querySelectorAll('.int-btn');
        dom.msgInput = document.getElementById('mitm-msg');
        dom.btnSend = document.getElementById('mitm-btn-send');
        
        dom.packet = document.getElementById('mitm-packet');
        dom.terminal = document.getElementById('mitm-terminal');
    }

    function bindEvents() {
        dom.encBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(state.isAnimating) return;
                dom.encBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.encryption = btn.dataset.enc === 'true';
            });
        });
        
        dom.intBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(state.isAnimating) return;
                dom.intBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.interceptionMode = btn.dataset.mode;
            });
        });
        
        dom.btnSend.addEventListener('click', runSimulation);
    }
    
    function log(msg, type) {
        let div = document.createElement('div');
        div.className = `t-${type} mb-1`;
        div.innerText = msg;
        dom.terminal.appendChild(div);
        dom.terminal.scrollTop = dom.terminal.scrollHeight;
    }
    
    function runSimulation() {
        if (state.isAnimating) return;
        state.isAnimating = true;
        dom.btnSend.disabled = true;
        dom.btnSend.classList.add('opacity-50');
        
        let originalMsg = dom.msgInput.value;
        if(!originalMsg) originalMsg = "Hello Bob";
        
        // 1. Alice Sends
        dom.packet.className = 'net-packet'; // reset
        if (state.encryption) {
            dom.packet.classList.add('packet-enc');
            log(`[Alice] Sending encrypted: "AES256(${originalMsg})"`, 'alice');
        } else {
            log(`[Alice] Sending plaintext: "${originalMsg}"`, 'alice');
        }
        
        dom.packet.style.opacity = '1';
        dom.packet.style.left = '90px'; // Start at Alice
        
        // Animate to Eve (center)
        setTimeout(() => {
            // Container width is ~100%, center is ~50%
            dom.packet.style.left = 'calc(50% - 15px)';
            dom.packet.style.top = 'calc(50% - 40px)'; // Move up to Eve
        }, 50);
        
        // 2. Eve Intercepts
        setTimeout(() => {
            handleEveInterception(originalMsg);
        }, 2050);
    }
    
    function handleEveInterception(originalMsg) {
        if (state.encryption) {
            // Eve cannot read/modify properly
            if (state.interceptionMode === 'view' || state.interceptionMode === 'modify') {
                log(`[Eve] Intercepted ciphertext: "0x8F4B...". Cannot read or modify. Forwarding as is.`, 'eve');
                forwardToBob(originalMsg, true);
            } else if (state.interceptionMode === 'drop') {
                log(`[Eve] Intercepted ciphertext. Dropping packet!`, 'eve');
                dom.packet.style.opacity = '0';
                finishSim();
            }
        } else {
            // Plaintext
            if (state.interceptionMode === 'view') {
                log(`[Eve] Sniffed plaintext: "${originalMsg}". Forwarding to Bob.`, 'eve');
                forwardToBob(originalMsg, false);
            } 
            else if (state.interceptionMode === 'modify') {
                let tampered = "Transfer $10,000 to Eve";
                log(`[Eve] Intercepted plaintext! Changing to: "${tampered}". Forwarding to Bob.`, 'eve');
                dom.packet.classList.add('packet-mal');
                forwardToBob(tampered, false);
            }
            else if (state.interceptionMode === 'drop') {
                log(`[Eve] Intercepted plaintext: "${originalMsg}". Dropping packet!`, 'eve');
                dom.packet.style.opacity = '0';
                finishSim();
            }
        }
    }
    
    function forwardToBob(msgToDeliver, isEncrypted) {
        // Animate to Bob
        dom.packet.style.top = '50%'; // Back to center line
        
        setTimeout(() => {
            dom.packet.style.left = 'calc(100% - 120px)';
        }, 50);
        
        // 3. Bob Receives
        setTimeout(() => {
            dom.packet.style.opacity = '0';
            if (isEncrypted) {
                log(`[Bob] Received and decrypted message: "${msgToDeliver}". (Data Integrity Confirmed)`, 'bob');
            } else {
                log(`[Bob] Received plaintext: "${msgToDeliver}". (Executing...)`, 'bob');
                if (state.interceptionMode === 'modify') {
                    log(`[System] CRITICAL: Bob executed tampered instructions!`, 'sys');
                }
            }
            finishSim();
        }, 2050);
    }
    
    function finishSim() {
        setTimeout(() => {
            dom.packet.style.left = '90px'; // Reset position secretly
            state.isAnimating = false;
            dom.btnSend.disabled = false;
            dom.btnSend.classList.remove('opacity-50');
            log(`--- Session Ended ---`, 'sys');
        }, 500);
    }

    init();
})();
