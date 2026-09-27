(function() {
    const container = document.getElementById('deep-sim-classical-container');
    if (!container) return;

    let state = {
        mode: 'encrypt', // encrypt | decrypt | brute
        plaintext: "HELLO WORLD",
        ciphertext: "",
        shift: 3,
        animationRunning: false,
        bruteForceLog: []
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateCiphertext();
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .letter-box { width: 40px; height: 50px; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; margin: 2px; background: #1e293b; border: 1px solid #334155; border-radius: 4px; font-family: monospace; font-size: 18px; font-weight: bold; position: relative; }
                    .letter-box.space { background: transparent; border: none; width: 20px; }
                    .arrow-down { color: #60a5fa; font-size: 10px; margin-top: 2px; }
                    .highlight-match { background: #10b981 !important; color: white !important; border-color: #34d399 !important; box-shadow: 0 0 10px rgba(16, 185, 129, 0.5); }
                    .brute-row { display: flex; align-items: center; padding: 4px; border-bottom: 1px solid #334155; font-family: monospace; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-scroll text-emerald-400"></i> צופן קיסר (Caesar Cipher)
                    </h3>
                    <div class="flex gap-2">
                        <button id="cl-btn-enc" class="px-4 py-2 bg-emerald-600 text-white rounded font-bold shadow transition-colors">הצפנה</button>
                        <button id="cl-btn-dec" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors">פענוח</button>
                        <button id="cl-btn-brute" class="px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white rounded transition-colors flex items-center gap-2"><i class="fas fa-hammer"></i> Brute Force</button>
                    </div>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Left Side: Controls & Input -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel rounded-xl p-4">
                            <label class="block text-xs text-slate-400 mb-1">הודעה (אנגלית בלבד):</label>
                            <textarea id="cl-input" class="w-full h-24 bg-black border border-slate-600 rounded p-3 text-emerald-400 font-mono text-lg uppercase resize-none focus:border-emerald-500 outline-none" placeholder="Enter text here..."></textarea>
                            
                            <div class="mt-4">
                                <label class="block text-xs text-slate-400 mb-1">מפתח ההצפנה (הסטה): <span id="cl-shift-val" class="text-emerald-400 font-bold ml-1">3</span></label>
                                <input type="range" id="cl-shift-slider" min="1" max="25" value="3" class="w-full cursor-pointer accent-emerald-500">
                                <div class="flex justify-between text-[10px] text-slate-500 mt-1">
                                    <span>1 (A &rarr; B)</span>
                                    <span>25 (A &rarr; Z)</span>
                                </div>
                            </div>
                        </div>

                        <div class="glass-panel rounded-xl p-4 flex-1">
                            <h4 class="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-1 text-sm">הסבר תיאורטי</h4>
                            <p class="text-xs text-slate-400 leading-relaxed">
                                צופן קיסר הוא אחד מצפני ההחלפה הפשוטים ביותר. כל אות בטקסט המקורי מוחלפת באות שנמצאת במרחק קבוע (ההסטה) ממנה באלף-בית. 
                                הבעיה הגדולה של הצופן היא שיש רק 25 מפתחות אפשריים, ולכן תוקף יכול לנסות את כולם תוך שניות (Brute Force).
                            </p>
                        </div>
                    </div>

                    <!-- Right Side: Visualizer -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-6 flex flex-col relative overflow-hidden" id="cl-visual-area">
                        
                        <div id="cl-view-normal" class="flex-1 flex flex-col">
                            <h4 class="font-bold text-center text-slate-400 mb-8" id="cl-visual-title">תהליך הצפנה - Shift 3</h4>
                            
                            <!-- Visualization Container -->
                            <div class="flex-1 overflow-auto custom-scroll flex flex-col items-center justify-center text-center">
                                <div id="cl-viz-boxes" class="flex flex-wrap justify-center max-w-full"></div>
                            </div>
                        </div>

                        <!-- Brute Force View (Hidden initially) -->
                        <div id="cl-view-brute" class="absolute inset-0 bg-slate-900 z-10 hidden flex-col p-6">
                            <h4 class="font-bold text-rose-400 mb-4 border-b border-slate-700 pb-2"><i class="fas fa-skull mr-2"></i> מתקפת כוח גס (Brute Force)</h4>
                            <div class="text-xs text-slate-400 mb-4">המערכת מנסה את כל 25 המפתחות האפשריים על הטקסט המוצפן: <span id="cl-brute-target" class="font-mono text-white bg-black px-2 py-1 rounded"></span></div>
                            
                            <div id="cl-brute-logs" class="flex-1 overflow-y-auto custom-scroll bg-black rounded border border-slate-700 p-2">
                                <!-- Logs -->
                            </div>
                            
                            <div class="mt-4 flex justify-end">
                                <button id="cl-btn-cancel-brute" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm">חזור</button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.btnEnc = document.getElementById('cl-btn-enc');
        dom.btnDec = document.getElementById('cl-btn-dec');
        dom.btnBrute = document.getElementById('cl-btn-brute');
        dom.input = document.getElementById('cl-input');
        dom.shiftSlider = document.getElementById('cl-shift-slider');
        dom.shiftVal = document.getElementById('cl-shift-val');
        
        dom.viewNormal = document.getElementById('cl-view-normal');
        dom.viewBrute = document.getElementById('cl-view-brute');
        dom.visualTitle = document.getElementById('cl-visual-title');
        dom.vizBoxes = document.getElementById('cl-viz-boxes');
        
        dom.bruteTarget = document.getElementById('cl-brute-target');
        dom.bruteLogs = document.getElementById('cl-brute-logs');
        dom.btnCancelBrute = document.getElementById('cl-btn-cancel-brute');
    }

    function bindEvents() {
        dom.btnEnc.addEventListener('click', () => setMode('encrypt'));
        dom.btnDec.addEventListener('click', () => setMode('decrypt'));
        dom.btnBrute.addEventListener('click', runBruteForce);
        dom.btnCancelBrute.addEventListener('click', () => {
            dom.viewBrute.classList.add('hidden');
            dom.viewNormal.classList.remove('hidden');
        });

        dom.input.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z ]/g, '');
            state.plaintext = e.target.value;
            updateCiphertext();
        });

        dom.shiftSlider.addEventListener('input', (e) => {
            state.shift = parseInt(e.target.value);
            dom.shiftVal.innerText = state.shift;
            updateCiphertext();
        });
    }

    function setMode(mode) {
        state.mode = mode;
        if (mode === 'encrypt') {
            dom.btnEnc.className = 'px-4 py-2 bg-emerald-600 text-white rounded font-bold shadow transition-colors';
            dom.btnDec.className = 'px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors';
            dom.visualTitle.innerText = `תהליך הצפנה - Shift ${state.shift}`;
        } else {
            dom.btnDec.className = 'px-4 py-2 bg-emerald-600 text-white rounded font-bold shadow transition-colors';
            dom.btnEnc.className = 'px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors';
            dom.visualTitle.innerText = `תהליך פענוח - Shift -${state.shift}`;
        }
        updateCiphertext();
    }

    function caesarShift(text, shift, decrypt = false) {
        if (decrypt) shift = (26 - shift) % 26;
        return text.split('').map(char => {
            if (char === ' ') return ' ';
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) {
                return String.fromCharCode(((code - 65 + shift) % 26) + 65);
            }
            return char;
        }).join('');
    }

    function updateCiphertext() {
        state.plaintext = dom.input.value || "HELLO WORLD";
        state.ciphertext = caesarShift(state.plaintext, state.shift, state.mode === 'decrypt');
        
        dom.visualTitle.innerText = state.mode === 'encrypt' ? `תהליך הצפנה - Shift ${state.shift}` : `תהליך פענוח - Shift -${state.shift}`;
        
        renderBoxes();
    }

    function renderBoxes() {
        dom.vizBoxes.innerHTML = '';
        const sourceText = state.plaintext;
        const targetText = state.ciphertext;

        for (let i = 0; i < sourceText.length; i++) {
            const char = sourceText[i];
            const targetChar = targetText[i];
            
            if (char === ' ') {
                const space = document.createElement('div');
                space.className = 'letter-box space';
                dom.vizBoxes.appendChild(space);
                continue;
            }

            const box = document.createElement('div');
            box.className = 'letter-box';
            
            const srcDiv = document.createElement('div');
            srcDiv.className = 'text-slate-300';
            srcDiv.innerText = char;
            
            const arrowDiv = document.createElement('div');
            arrowDiv.className = 'arrow-down';
            arrowDiv.innerHTML = '<i class="fas fa-arrow-down"></i>';
            
            const tgtDiv = document.createElement('div');
            tgtDiv.className = 'text-emerald-400 mt-1';
            tgtDiv.innerText = targetChar;
            
            box.appendChild(srcDiv);
            box.appendChild(arrowDiv);
            box.appendChild(tgtDiv);
            
            dom.vizBoxes.appendChild(box);
        }
    }

    function runBruteForce() {
        // If we are currently showing plaintext, encrypt it to brute force it
        let targetForBrute = state.ciphertext;
        if (state.mode === 'decrypt') targetForBrute = state.plaintext; 
        
        dom.bruteTarget.innerText = targetForBrute;
        dom.viewNormal.classList.add('hidden');
        dom.viewBrute.classList.remove('hidden');
        dom.viewBrute.style.display = 'flex';
        
        dom.bruteLogs.innerHTML = '';
        state.animationRunning = true;
        
        // Dictionary of common english words for crude auto-detection
        const commonWords = ['THE', 'BE', 'TO', 'OF', 'AND', 'A', 'IN', 'THAT', 'HAVE', 'I', 'HELLO', 'WORLD', 'THIS', 'IS', 'SECRET', 'MESSAGE'];
        
        let keyAttempt = 1;
        let foundKey = -1;

        let interval = setInterval(() => {
            if (keyAttempt > 25) {
                clearInterval(interval);
                state.animationRunning = false;
                if (foundKey !== -1) {
                    const row = document.getElementById(`brute-row-${foundKey}`);
                    if (row) row.classList.add('highlight-match');
                }
                return;
            }

            // Attempt to decrypt with keyAttempt
            const attemptDecryption = caesarShift(targetForBrute, keyAttempt, true);
            
            // Check against dictionary
            let score = 0;
            const words = attemptDecryption.split(' ');
            words.forEach(w => {
                if (commonWords.includes(w)) score++;
            });

            const row = document.createElement('div');
            row.className = 'brute-row flex justify-between';
            row.id = `brute-row-${keyAttempt}`;
            
            let status = `<span class="text-rose-500">FAILED</span>`;
            if (score > 0 || (words.length === 1 && score > 0)) {
                status = `<span class="text-emerald-500 font-bold">MATCH?</span>`;
                if (foundKey === -1) foundKey = keyAttempt; // assume first match is it for this simple demo
            }

            row.innerHTML = `
                <div class="text-slate-400">KEY: ${keyAttempt.toString().padStart(2, '0')}</div>
                <div class="text-white flex-1 text-center mx-4">${attemptDecryption}</div>
                <div>${status}</div>
            `;
            
            dom.bruteLogs.appendChild(row);
            dom.bruteLogs.scrollTop = dom.bruteLogs.scrollHeight;
            
            keyAttempt++;
        }, 150);
    }

    init();
})();
