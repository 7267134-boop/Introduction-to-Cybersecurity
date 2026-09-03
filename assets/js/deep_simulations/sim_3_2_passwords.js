(function() {
    const container = document.getElementById('deep-sim-passwords-container');
    if (!container) return;

    let state = {
        password: "",
        salt: "",
        hashWithoutSalt: "",
        hashWithSalt: "",
        isAttacking: false
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateStrength();
    }

    // Simple pseudo-hash for visual purposes
    function pseudoHash(str) {
        if (!str) return "E3B0C44298FC1C149AFBF4C8996FB924";
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            let chr = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + chr;
            hash |= 0;
        }
        // Make it look like a long hex string
        return Math.abs(hash).toString(16).padStart(8, '0').repeat(4).toUpperCase();
    }

    function generateSalt() {
        return Math.random().toString(36).substring(2, 10).toUpperCase();
    }

    function evaluateStrength(pw) {
        let score = 0;
        if (!pw) return { score: 0, text: 'ריק', color: 'bg-slate-700', timeToCrack: 'מיידי' };
        
        if (pw.length > 6) score += 1;
        if (pw.length > 10) score += 1;
        if (/[A-Z]/.test(pw)) score += 1;
        if (/[0-9]/.test(pw)) score += 1;
        if (/[^A-Za-z0-9]/.test(pw)) score += 2;
        
        if (score <= 1) return { score: 1, text: 'חלש מאוד', color: 'bg-rose-500', timeToCrack: 'שניות (Brute Force)' };
        if (score === 2) return { score: 2, text: 'סביר', color: 'bg-amber-500', timeToCrack: 'ימים' };
        if (score === 3) return { score: 3, text: 'טוב', color: 'bg-blue-500', timeToCrack: 'חודשים' };
        return { score: 4, text: 'מצוין', color: 'bg-emerald-500', timeToCrack: 'מאות שנים' };
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[550px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .meter-segment { flex: 1; height: 10px; border-radius: 5px; background: #334155; transition: background 0.3s; margin: 0 2px; }
                    .rainbow-anim { background: linear-gradient(90deg, #f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6); background-size: 200% 200%; animation: rainbow 2s ease infinite; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                    @keyframes rainbow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
                    .attack-row { border-bottom: 1px solid #334155; padding: 4px; font-family: monospace; font-size: 11px; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4 shrink-0">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-asterisk text-rose-500"></i> ניהול סיסמאות מודרני: HASH ו-SALT
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left: Password Input & DB representation -->
                    <div class="lg:w-1/2 flex flex-col gap-4">
                        <div class="glass-panel rounded-xl p-4">
                            <label class="block text-sm text-slate-400 mb-2 font-bold">יצירת סיסמא חדשה:</label>
                            <input type="text" id="pw-input" placeholder="הקלד סיסמא..." class="w-full bg-black border border-slate-600 rounded p-3 text-white font-mono text-lg focus:border-rose-500 outline-none mb-3">
                            
                            <div class="flex justify-between text-xs text-slate-400 mb-1">
                                <span>חוזק סיסמא: <span id="pw-strength-text" class="font-bold">ריק</span></span>
                                <span>זמן פיצוח משוער: <span id="pw-time-text" class="font-bold">מיידי</span></span>
                            </div>
                            <div class="flex mb-4" id="pw-meter">
                                <div class="meter-segment"></div><div class="meter-segment"></div><div class="meter-segment"></div><div class="meter-segment"></div>
                            </div>

                            <button id="pw-btn-salt" class="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-bold transition-colors text-sm">
                                <i class="fas fa-random mr-2"></i> הוסף/החלף SALT אקראי
                            </button>
                        </div>

                        <!-- Database View -->
                        <div class="glass-panel rounded-xl p-4 flex-1">
                            <h4 class="font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-database text-blue-400 mr-2"></i> איך זה נשמר בשרת (מסד הנתונים)</h4>
                            
                            <div class="bg-black/50 p-3 rounded border border-rose-900/50 mb-3 relative overflow-hidden">
                                <div class="text-[10px] text-rose-400 font-bold mb-1">ללא SALT (פגיע!):</div>
                                <div class="font-mono text-xs text-slate-300 break-all" id="pw-hash-nosalt"></div>
                                <div class="absolute top-2 right-2 text-rose-500 opacity-20 text-4xl"><i class="fas fa-exclamation-triangle"></i></div>
                            </div>
                            
                            <div class="bg-black/50 p-3 rounded border border-emerald-900/50 relative overflow-hidden">
                                <div class="text-[10px] text-emerald-400 font-bold mb-1 flex justify-between">
                                    <span>עם SALT (מאובטח):</span>
                                    <span>SALT: <span id="pw-salt-display" class="text-white bg-slate-800 px-1 rounded">-</span></span>
                                </div>
                                <div class="font-mono text-xs text-emerald-300 break-all mt-2" id="pw-hash-salt"></div>
                                <div class="absolute top-2 right-2 text-emerald-500 opacity-20 text-4xl"><i class="fas fa-shield-alt"></i></div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Attacker View (Rainbow Tables) -->
                    <div class="lg:w-1/2 glass-panel rounded-xl p-4 flex flex-col border-rose-900/50 relative">
                        <div class="absolute -top-3 -right-3 w-8 h-8 bg-rose-600 rounded-full flex items-center justify-center text-white shadow-[0_0_10px_rgba(225,29,72,0.5)] z-10">
                            <i class="fas fa-mask"></i>
                        </div>
                        <h4 class="font-bold text-rose-400 mb-2 border-b border-rose-900/50 pb-2 flex items-center gap-2">
                            מתקפת טבלאות קשת <span class="rainbow-anim">(Rainbow Tables)</span>
                        </h4>
                        <p class="text-xs text-slate-400 mb-4">
                            התוקף גנב את מסד הנתונים. יש לו טבלה ענקית מחושבת מראש המכילה מיליוני סיסמאות נפוצות ואת ה-HASH שלהן.
                        </p>
                        
                        <div class="flex gap-2 mb-4">
                            <button id="pw-btn-attack-nosalt" class="flex-1 py-2 bg-rose-900 hover:bg-rose-800 text-rose-200 border border-rose-700 rounded text-xs font-bold transition-colors">
                                <i class="fas fa-search mr-1"></i> תקוף Hash ללא Salt
                            </button>
                            <button id="pw-btn-attack-salt" class="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-900 rounded text-xs font-bold transition-colors">
                                <i class="fas fa-shield-virus mr-1"></i> תקוף Hash עם Salt
                            </button>
                        </div>
                        
                        <div class="bg-black rounded border border-slate-700 flex-1 flex flex-col overflow-hidden">
                            <div class="bg-slate-800 text-xs font-bold text-slate-400 p-2 flex justify-between">
                                <span>ניסיון חיפוש (Pre-computed)</span>
                                <span>תוצאה</span>
                            </div>
                            <div id="pw-attack-logs" class="flex-1 overflow-y-auto custom-scroll p-2 flex flex-col justify-start">
                                <div class="text-center text-slate-600 mt-4 italic text-sm">המתן לתחילת מתקפה...</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('pw-input');
        dom.btnSalt = document.getElementById('pw-btn-salt');
        
        dom.strengthText = document.getElementById('pw-strength-text');
        dom.timeText = document.getElementById('pw-time-text');
        dom.meter = document.getElementById('pw-meter').children;
        
        dom.hashNoSalt = document.getElementById('pw-hash-nosalt');
        dom.hashSalt = document.getElementById('pw-hash-salt');
        dom.saltDisplay = document.getElementById('pw-salt-display');
        
        dom.btnAttackNoSalt = document.getElementById('pw-btn-attack-nosalt');
        dom.btnAttackSalt = document.getElementById('pw-btn-attack-salt');
        dom.attackLogs = document.getElementById('pw-attack-logs');
    }

    function bindEvents() {
        dom.input.addEventListener('input', (e) => {
            state.password = e.target.value;
            updateStrength();
            updateHashes();
        });
        
        dom.btnSalt.addEventListener('click', () => {
            state.salt = generateSalt();
            updateHashes();
        });
        
        dom.btnAttackNoSalt.addEventListener('click', () => runAttack(false));
        dom.btnAttackSalt.addEventListener('click', () => runAttack(true));
        
        // Initial salt
        state.salt = generateSalt();
        updateHashes();
    }

    function updateStrength() {
        const eval = evaluateStrength(state.password);
        
        dom.strengthText.innerText = eval.text;
        dom.timeText.innerText = eval.timeToCrack;
        
        for (let i = 0; i < 4; i++) {
            if (i < eval.score) {
                dom.meter[i].className = `meter-segment ${eval.color}`;
            } else {
                dom.meter[i].className = `meter-segment bg-slate-700`;
            }
        }
    }

    function updateHashes() {
        state.hashWithoutSalt = pseudoHash(state.password);
        state.hashWithSalt = pseudoHash(state.password + state.salt);
        
        dom.hashNoSalt.innerText = state.hashWithoutSalt;
        dom.hashSalt.innerText = state.hashWithSalt;
        dom.saltDisplay.innerText = state.salt;
    }

    function runAttack(useSalt) {
        if (state.isAttacking) return;
        if (!state.password) return;
        
        state.isAttacking = true;
        dom.attackLogs.innerHTML = '';
        
        const targetHash = useSalt ? state.hashWithSalt : state.hashWithoutSalt;
        
        // Common passwords list
        const commonPws = ["123456", "PASSWORD", "ADMIN", "QWERTY", state.password.toUpperCase(), state.password.toLowerCase(), state.password];
        // add some random noise
        for(let i=0; i<15; i++) commonPws.push(Math.random().toString(36).substring(2, 8));
        
        // shuffle
        commonPws.sort(() => Math.random() - 0.5);
        
        // Ensure the actual password is in there somewhere if no salt, to show success
        if (!useSalt && !commonPws.includes(state.password)) {
            commonPws.splice(Math.floor(Math.random()*commonPws.length), 0, state.password);
        }

        let i = 0;
        let interval = setInterval(() => {
            if (i >= commonPws.length) {
                clearInterval(interval);
                state.isAttacking = false;
                
                if (useSalt) {
                    dom.attackLogs.innerHTML += `<div class="mt-2 text-center text-emerald-400 font-bold bg-emerald-900/30 p-2 rounded"><i class="fas fa-shield-alt mr-2"></i> המתקפה נכשלה! ה-Salt מונע שימוש בטבלאות קשת שהוכנו מראש.</div>`;
                }
                dom.attackLogs.scrollTop = dom.attackLogs.scrollHeight;
                return;
            }

            const attempt = commonPws[i];
            const attemptHash = pseudoHash(attempt); // Rainbow table ONLY has precomputed hashes of common passwords WITHOUT the specific salt
            
            let status = `<span class="text-slate-500">X</span>`;
            let isMatch = (attemptHash === targetHash);
            
            if (isMatch) {
                status = `<span class="text-rose-500 font-bold">MATCH! [${attempt}]</span>`;
                clearInterval(interval);
                state.isAttacking = false;
            }

            const row = document.createElement('div');
            row.className = `attack-row flex justify-between ${isMatch ? 'bg-rose-900/30' : ''}`;
            row.innerHTML = `
                <div class="text-slate-400 truncate w-3/4">${attemptHash}</div>
                <div>${status}</div>
            `;
            
            dom.attackLogs.appendChild(row);
            dom.attackLogs.scrollTop = dom.attackLogs.scrollHeight;
            
            i++;
        }, 200);
    }

    init();
})();
