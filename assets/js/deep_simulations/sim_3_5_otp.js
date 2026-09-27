(function() {
    const container = document.getElementById('deep-sim-otp-container');
    if (!container) return;

    let state = {
        n: 100, // Number of hashes
        seed: "MY_SECRET_SEED",
        hashChain: [], // [0] is H^100, [99] is H^1
        currentLoginIndex: 0, // Server expects hashChain[currentLoginIndex]
        attackerIntercept: null,
        animationRunning: false
    };

    let dom = {};

    function init() {
        generateChain();
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateUI();
    }

    // Pseudo-hash to generate visual 8-char hex strings
    function simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            let chr = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + chr;
            hash |= 0;
        }
        return Math.abs(hash).toString(16).padStart(8, '0').toUpperCase();
    }

    function generateChain() {
        state.hashChain = [];
        let current = state.seed;
        // Generate from N=1 to N=100
        // H^1 = Hash(Seed)
        // H^2 = Hash(H^1)
        // We want hashChain[0] = H^100 (Server initial)
        // hashChain[1] = H^99 (First login)
        
        let tempArr = [];
        for (let i = 0; i <= state.n; i++) {
            current = simpleHash(current);
            tempArr.push(current);
        }
        
        // Reverse so index 0 is H^100, index 1 is H^99, ... index 100 is H^0
        state.hashChain = tempArr.reverse();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .chain-box { display: inline-flex; align-items: center; justify-content: center; padding: 5px 10px; background: #1e293b; border: 1px solid #475569; border-radius: 4px; font-family: monospace; font-size: 12px; margin: 2px; }
                    .chain-box.active-server { border-color: #10b981; background: rgba(16, 185, 129, 0.2); }
                    .chain-box.active-client { border-color: #14b8a6; background: rgba(20, 184, 166, 0.2); }
                    .chain-box.used { opacity: 0.3; }
                    
                    .packet-anim { position: absolute; z-index: 20; background: #059669; color: white; padding: 5px 10px; border-radius: 4px; font-family: monospace; font-size: 12px; font-weight: bold; pointer-events: none; opacity: 0; box-shadow: 0 0 10px rgba(16, 185, 129, 0.8); }
                    @keyframes slideAcross { 0% { left: 10%; opacity: 1; } 50% { left: 50%; opacity: 1; transform: scale(1.2); } 100% { left: 85%; opacity: 0; } }
                    @keyframes slideAttacker { 0% { left: 10%; opacity: 1; } 40% { left: 40%; opacity: 1; } 50% { left: 50%; top: 50%; opacity: 0; transform: scale(0.5); } 100% { left: 50%; opacity: 0; } }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-link text-emerald-500"></i> סיסמא חד-פעמית מבוססת גיבוב (OTP - Hash Chain)
                    </h3>
                </div>

                <div class="flex-1 relative flex flex-col items-center">
                    
                    <div class="w-full flex justify-between px-10 mb-8 relative z-10">
                        
                        <!-- Client -->
                        <div class="w-[30%] glass-panel rounded-xl p-4 border-teal-900/50 flex flex-col items-center text-center">
                            <div class="text-3xl text-teal-400 mb-2"><i class="fas fa-laptop"></i></div>
                            <h4 class="font-bold text-teal-400 mb-1">לקוח (Client)</h4>
                            <div class="text-[10px] text-slate-400 mb-3">יודע את ה-SEED ומחשב את שרשרת הגיבוב בכל התחברות.</div>
                            
                            <div class="bg-black/50 p-2 rounded w-full border border-slate-700 mb-3 text-xs">
                                התחברות מס' <span id="otp-login-num" class="font-bold text-white">1</span><br>
                                שולח: H<sup><span id="otp-client-pow" class="font-bold">99</span></sup> = <span id="otp-client-val" class="font-mono text-teal-400"></span>
                            </div>
                            
                            <button id="otp-btn-login" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-sm transition-colors">
                                בצע התחברות למערכת
                            </button>
                        </div>
                        
                        <!-- Attacker -->
                        <div class="w-[25%] mt-20 flex flex-col items-center text-center">
                            <div class="text-3xl text-rose-500 mb-2 drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]"><i class="fas fa-user-ninja"></i></div>
                            <h4 class="font-bold text-rose-400 mb-1">תוקף (Attacker)</h4>
                            <div class="text-[10px] text-slate-400 mb-2">מאזין לתעבורה ברשת</div>
                            
                            <div class="bg-black/50 p-2 rounded w-full border border-rose-900 mb-3 text-xs min-h-[50px]">
                                <div class="text-slate-500 mb-1">נתונים שנגנבו (Replay):</div>
                                <div id="otp-hacker-intel" class="font-mono text-rose-300">אין נתונים</div>
                            </div>
                            
                            <button id="otp-btn-hack" class="w-full py-2 bg-rose-900 hover:bg-rose-800 text-rose-200 border border-rose-700 rounded font-bold text-xs transition-colors" disabled>
                                נסה לפרוץ עם נתונים גנובים (Replay)
                            </button>
                        </div>

                        <!-- Server -->
                        <div class="w-[30%] glass-panel rounded-xl p-4 border-emerald-900/50 flex flex-col items-center text-center">
                            <div class="text-3xl text-emerald-400 mb-2"><i class="fas fa-server"></i></div>
                            <h4 class="font-bold text-emerald-400 mb-1">שרת (Server)</h4>
                            <div class="text-[10px] text-slate-400 mb-3">שומר רק גיבוב אחד, ומצפה לקבל את הגיבוב שקדם לו בשרשרת.</div>
                            
                            <div class="bg-black/50 p-2 rounded w-full border border-slate-700 text-xs">
                                מצפה ל: H<sup><span id="otp-server-expect-pow" class="font-bold">99</span></sup><br>
                                <span class="text-slate-500 text-[10px]">יבדוק ש: Hash(קלט) == שמור</span><br>
                                ערך שמור כרגע: H<sup><span id="otp-server-curr-pow" class="font-bold">100</span></sup> = <span id="otp-server-val" class="font-mono text-emerald-400"></span>
                            </div>
                            
                            <div id="otp-server-status" class="mt-4 font-bold text-sm h-6"></div>
                        </div>
                        
                    </div>
                    
                    <!-- Network Path -->
                    <div class="absolute top-[80px] left-[30%] right-[30%] h-0.5 bg-slate-700 border-t border-dashed border-slate-500 z-0"></div>
                    
                    <!-- Visual Chain Array -->
                    <div class="w-full mt-4 glass-panel rounded-xl p-4 bg-slate-800/50 overflow-x-auto whitespace-nowrap custom-scroll" id="otp-chain-visual">
                        <!-- Chain injected here -->
                    </div>
                    
                    <div class="text-xs text-slate-400 mt-2 text-center">
                        <i class="fas fa-info-circle mr-1"></i> השרת תמיד שומר את הערך שהלקוח שלח בהתחברות המוצלחת האחרונה, לקראת ההתחברות הבאה.
                    </div>
                    
                    <div id="otp-anim-packet" class="packet-anim" style="top: 65px;"></div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.btnLogin = document.getElementById('otp-btn-login');
        dom.btnHack = document.getElementById('otp-btn-hack');
        
        dom.clientPow = document.getElementById('otp-client-pow');
        dom.clientVal = document.getElementById('otp-client-val');
        dom.loginNum = document.getElementById('otp-login-num');
        
        dom.serverExpectPow = document.getElementById('otp-server-expect-pow');
        dom.serverCurrPow = document.getElementById('otp-server-curr-pow');
        dom.serverVal = document.getElementById('otp-server-val');
        dom.serverStatus = document.getElementById('otp-server-status');
        
        dom.hackerIntel = document.getElementById('otp-hacker-intel');
        dom.chainVisual = document.getElementById('otp-chain-visual');
        dom.animPacket = document.getElementById('otp-anim-packet');
    }

    function bindEvents() {
        dom.btnLogin.addEventListener('click', () => {
            if (state.animationRunning || state.currentLoginIndex >= state.n) return;
            runLogin(false);
        });
        
        dom.btnHack.addEventListener('click', () => {
            if (state.animationRunning || !state.attackerIntercept) return;
            runLogin(true);
        });
    }

    function updateUI() {
        if (state.currentLoginIndex >= state.n) {
            dom.btnLogin.disabled = true;
            dom.btnLogin.innerText = "שרשרת הסתיימה";
            return;
        }
        
        const clientIndex = state.currentLoginIndex + 1;
        const serverIndex = state.currentLoginIndex;
        
        const clientPow = state.n - clientIndex;
        const serverPow = state.n - serverIndex;
        
        dom.loginNum.innerText = state.currentLoginIndex + 1;
        dom.clientPow.innerText = clientPow;
        dom.clientVal.innerText = state.hashChain[clientIndex];
        
        dom.serverExpectPow.innerText = clientPow;
        dom.serverCurrPow.innerText = serverPow;
        dom.serverVal.innerText = state.hashChain[serverIndex];
        
        renderChain();
    }

    function renderChain() {
        dom.chainVisual.innerHTML = '';
        // Show a slice of the chain around the current index
        const start = Math.max(0, state.currentLoginIndex - 1);
        const end = Math.min(state.n, state.currentLoginIndex + 5);
        
        if (start > 0) {
            dom.chainVisual.innerHTML += `<span class="text-slate-500 mx-2">...</span>`;
        }
        
        for (let i = start; i <= end; i++) {
            const pow = state.n - i;
            let className = "chain-box";
            let label = "";
            
            if (i < state.currentLoginIndex) {
                className += " used";
            } else if (i === state.currentLoginIndex) {
                className += " active-server";
                label = `<div class="text-[8px] text-emerald-400 absolute -top-4 w-full text-center">Server</div>`;
            } else if (i === state.currentLoginIndex + 1) {
                className += " active-client";
                label = `<div class="text-[8px] text-blue-400 absolute -top-4 w-full text-center">Client</div>`;
            }
            
            dom.chainVisual.innerHTML += `
                <div class="relative inline-block mt-4 mx-1">
                    ${label}
                    <div class="${className}">
                        <span class="text-slate-400 mr-1">H<sup>${pow}</sup></span>
                        <span>${state.hashChain[i]}</span>
                    </div>
                </div>
            `;
            
            if (i < end) {
                dom.chainVisual.innerHTML += `<i class="fas fa-arrow-left text-slate-600 text-[10px]"></i>`;
            }
        }
        
        if (end < state.n) {
            dom.chainVisual.innerHTML += `<span class="text-slate-500 mx-2">... (עד Seed)</span>`;
        }
    }

    function runLogin(isHacker) {
        state.animationRunning = true;
        dom.serverStatus.innerHTML = "";
        
        const clientIndex = state.currentLoginIndex + 1;
        const serverIndex = state.currentLoginIndex;
        
        const packetVal = isHacker ? state.attackerIntercept : state.hashChain[clientIndex];
        const packetPow = isHacker ? (state.n - state.currentLoginIndex) : (state.n - clientIndex); // visually, hacker thinks they are sending H^99, but server is expecting H^98
        
        dom.animPacket.innerHTML = `H<sup>${isHacker ? '?' : packetPow}</sup> = ${packetVal}`;
        dom.animPacket.className = `packet-anim ${isHacker ? 'bg-rose-600 shadow-[0_0_10px_rgba(225,29,72,0.8)]' : 'bg-blue-600'}`;
        dom.animPacket.style.animation = 'slideAcross 2s forwards ease-in-out';
        
        // Attacker intercepts if normal client
        if (!isHacker) {
            setTimeout(() => {
                state.attackerIntercept = packetVal;
                dom.hackerIntel.innerHTML = `H<sup>${packetPow}</sup> = ${packetVal}`;
                dom.btnHack.disabled = false;
            }, 1000);
        }

        setTimeout(() => {
            dom.animPacket.style.animation = '';
            
            // Server verifies: Hash(packetVal) == state.hashChain[serverIndex]
            const computedHash = simpleHash(packetVal);
            const expectedHash = state.hashChain[serverIndex];
            
            if (computedHash === expectedHash) {
                // Success
                dom.serverStatus.innerHTML = `<span class="text-emerald-400"><i class="fas fa-check-circle"></i> מאושר! השווה בהצלחה.</span>`;
                // Server updates its stored value
                state.currentLoginIndex++;
                setTimeout(() => {
                    updateUI();
                    state.animationRunning = false;
                }, 1500);
            } else {
                // Fail
                dom.serverStatus.innerHTML = `<span class="text-rose-500"><i class="fas fa-times-circle"></i> נדחה! Hash(${packetVal}) &ne; ${expectedHash}</span>`;
                setTimeout(() => {
                    state.animationRunning = false;
                }, 2000);
            }
            
        }, 2000);
    }

    init();
})();
