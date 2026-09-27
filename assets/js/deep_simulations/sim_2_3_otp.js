(function() {
    const container = document.getElementById('deep-sim-otp-container');
    if (!container) return;

    let state = {
        plaintext: "SECURE",
        pad: "",
        ciphertextBinary: [],
        step: 0 // 0: init, 1: generated, 2: calculated
    };

    let dom = {};

    function init() {
        renderBaseUI();
        cacheDOM();
        bindEvents();
        updateDisplay(true); // reset
    }

    function charToBin(char) {
        return char.charCodeAt(0).toString(2).padStart(8, '0');
    }

    function binToChar(binStr) {
        return String.fromCharCode(parseInt(binStr, 2));
    }

    function generateRandomPad(length) {
        let res = "";
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        for(let i=0; i<length; i++){
            res += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return res;
    }

    function renderBaseUI() {
        container.innerHTML = `
            <div class="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 text-slate-200 font-sans p-6 overflow-hidden relative min-h-[600px] flex flex-col">
                <style>
                    .glass-panel { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
                    .bit-box { display: inline-block; width: 14px; text-align: center; font-family: monospace; font-size: 14px; margin: 0 1px; }
                    .xor-box { display: flex; flex-direction: column; align-items: center; background: #1e293b; border: 1px solid #334155; padding: 10px; border-radius: 8px; margin-bottom: 10px;}
                    .xor-line { width: 100%; height: 1px; background: #475569; margin: 5px 0; }
                    
                    .text-char { font-size: 24px; font-weight: bold; color: #f8fafc; margin-bottom: 5px; }
                    .pad-char { font-size: 24px; font-weight: bold; color: #60a5fa; margin-bottom: 5px; }
                    .res-char { font-size: 24px; font-weight: bold; color: #10b981; margin-top: 5px; }
                </style>

                <div class="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                    <h3 class="text-2xl font-bold text-white flex items-center gap-3">
                        <i class="fas fa-mask text-emerald-500"></i> פנקס חד-פעמי (One-Time Pad)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-6">
                    
                    <!-- Controls -->
                    <div class="lg:w-1/3 flex flex-col gap-4">
                        <div class="glass-panel rounded-xl p-4">
                            <label class="block text-xs text-slate-400 mb-1">הודעה מקורית (עד 8 תווים):</label>
                            <input type="text" id="otp-input" value="SECURE" class="w-full bg-black border border-slate-600 rounded p-2 text-white font-mono mb-4 focus:border-emerald-500 outline-none uppercase" maxlength="8">
                            
                            <div class="p-3 bg-slate-800 rounded border border-slate-700 mb-4">
                                <div class="text-xs text-slate-400 mb-2">מפתח אקראי (Pad):</div>
                                <div id="otp-pad-display" class="font-mono text-xl text-teal-400 font-bold text-center tracking-widest min-h-[30px]"></div>
                            </div>

                            <button id="otp-btn-gen" class="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded font-bold transition-colors mb-2">
                                <i class="fas fa-dice mr-2"></i> צור מפתח אקראי (Pad)
                            </button>
                            <button id="otp-btn-calc" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors disabled:opacity-50" disabled>
                                בצע פעולת XOR <i class="fas fa-bolt ml-2"></i>
                            </button>
                        </div>
                        
                        <!-- Theory -->
                        <div class="glass-panel rounded-xl p-4 flex-1">
                            <h4 class="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-1 text-sm">הצופן המושלם</h4>
                            <p class="text-xs text-slate-400 leading-relaxed mb-2">
                                עקרונות פנקס חד-פעמי (One-Time Pad):
                            </p>
                            <ul class="text-[10px] text-slate-400 space-y-1 list-disc list-inside">
                                <li>המפתח אקראי לחלוטין.</li>
                                <li>אורך המפתח לפחות כאורך ההודעה.</li>
                                <li>נעשה במפתח שימוש פעם אחת בלבד.</li>
                            </ul>
                            <div class="mt-4 p-2 bg-emerald-900/20 border border-emerald-500/30 rounded text-[10px] text-emerald-400 font-bold">
                                מספק אבטחה מושלמת (Perfect Secrecy) - אי אפשר לפצח את הצופן גם עם כוח מחשוב אינסופי!
                            </div>
                        </div>
                    </div>

                    <!-- Visualizer -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-6 overflow-hidden flex flex-col">
                        <h4 class="font-bold text-center text-slate-400 mb-4">תהליך ההצפנה - Binary XOR</h4>
                        
                        <div class="flex-1 overflow-auto custom-scroll flex items-center justify-center gap-4 flex-wrap" id="otp-viz-container">
                            <!-- XOR blocks injected here -->
                            <div class="text-slate-500 italic text-sm mt-10">הזן טקסט ולחץ על "צור מפתח אקראי"...</div>
                        </div>
                        
                        <!-- Security Proof (Appears after calculation) -->
                        <div id="otp-proof" class="mt-6 bg-slate-800 rounded-xl p-4 border border-slate-700 hidden">
                            <h5 class="text-sm font-bold text-amber-400 mb-2"><i class="fas fa-shield-alt mr-2"></i> למה אי אפשר לפרוץ את זה?</h5>
                            <p class="text-xs text-slate-300 mb-2">אם ננסה כוח גס (Brute Force) ונגריל מפתח אחר לגמרי שניצור ממנו מילה בעלת משמעות (למשל 'ATTACK'):</p>
                            <div class="font-mono text-xs bg-black p-2 rounded text-slate-400">
                                טקסט מוצפן: <span class="text-emerald-400" id="otp-proof-cipher"></span><br>
                                מפתח שגוי:  <span class="text-rose-400" id="otp-proof-fake-key"></span><br>
                                תוצאה: <span class="text-white">ATTACK</span>
                            </div>
                            <p class="text-[10px] text-slate-400 mt-2">לתוקף אין שום דרך לדעת האם המילה המקורית הייתה SECURE או ATTACK, כי כל מילה באותו אורך היא תוצאה אפשרית באותה מידת הסתברות!</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function cacheDOM() {
        dom.input = document.getElementById('otp-input');
        dom.btnGen = document.getElementById('otp-btn-gen');
        dom.btnCalc = document.getElementById('otp-btn-calc');
        dom.padDisplay = document.getElementById('otp-pad-display');
        dom.vizContainer = document.getElementById('otp-viz-container');
        
        dom.proof = document.getElementById('otp-proof');
        dom.proofCipher = document.getElementById('otp-proof-cipher');
        dom.proofFakeKey = document.getElementById('otp-proof-fake-key');
    }

    function bindEvents() {
        dom.input.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            state.plaintext = e.target.value;
            state.step = 0;
            state.pad = "";
            dom.padDisplay.innerText = "";
            dom.btnCalc.disabled = true;
            updateDisplay(true);
        });

        dom.btnGen.addEventListener('click', () => {
            if (!state.plaintext) return;
            state.pad = generateRandomPad(state.plaintext.length);
            dom.padDisplay.innerText = state.pad;
            state.step = 1;
            dom.btnCalc.disabled = false;
            updateDisplay();
        });

        dom.btnCalc.addEventListener('click', () => {
            state.step = 2;
            dom.btnCalc.disabled = true;
            updateDisplay();
            showProof();
        });
    }

    function updateDisplay(reset = false) {
        if (reset) {
            dom.vizContainer.innerHTML = '<div class="text-slate-500 italic text-sm mt-10">הזן טקסט ולחץ על "צור מפתח אקראי"...</div>';
            dom.proof.classList.add('hidden');
            return;
        }

        dom.vizContainer.innerHTML = '';
        
        for (let i = 0; i < state.plaintext.length; i++) {
            const pChar = state.plaintext[i];
            const pBin = charToBin(pChar);
            
            const block = document.createElement('div');
            block.className = 'xor-box';
            
            // Plaintext row
            const pRow = document.createElement('div');
            pRow.className = 'text-center';
            pRow.innerHTML = `<div class="text-char">${pChar}</div><div class="text-xs text-slate-400 font-mono">${pBin}</div>`;
            block.appendChild(pRow);

            // Operator
            const op = document.createElement('div');
            op.className = 'text-slate-500 text-lg my-1';
            op.innerHTML = '<i class="fas fa-plus-circle"></i> (XOR)';
            block.appendChild(op);

            // Pad row
            const kRow = document.createElement('div');
            kRow.className = 'text-center';
            
            if (state.step >= 1) {
                const kChar = state.pad[i];
                const kBin = charToBin(kChar);
                kRow.innerHTML = `<div class="pad-char">${kChar}</div><div class="text-xs text-teal-400 font-mono">${kBin}</div>`;
            } else {
                kRow.innerHTML = `<div class="text-slate-600 mt-4">?</div>`;
            }
            block.appendChild(kRow);

            // Result
            if (state.step >= 2) {
                block.appendChild(document.createElement('div')).className = 'xor-line';
                const resRow = document.createElement('div');
                resRow.className = 'text-center';
                
                const kChar = state.pad[i];
                const pBinArr = charToBin(pChar).split('');
                const kBinArr = charToBin(kChar).split('');
                
                let resBin = '';
                let resHtml = '';
                for (let b = 0; b < 8; b++) {
                    const r = (parseInt(pBinArr[b]) ^ parseInt(kBinArr[b])).toString();
                    resBin += r;
                    resHtml += `<span class="bit-box ${r === '1' ? 'text-emerald-400' : 'text-emerald-700'}">${r}</span>`;
                }
                
                // Get printable char if possible, or hex representation for display
                let finalChar = binToChar(resBin);
                if (finalChar.charCodeAt(0) < 33 || finalChar.charCodeAt(0) > 126) {
                    finalChar = '0x' + parseInt(resBin, 2).toString(16).toUpperCase();
                }
                
                resRow.innerHTML = `<div class="mt-2">${resHtml}</div><div class="res-char">${finalChar}</div>`;
                block.appendChild(resRow);
                
                // Save cipher bin for proof
                state.ciphertextBinary[i] = resBin;
            }

            dom.vizContainer.appendChild(block);
        }
    }

    function showProof() {
        if (state.plaintext.length === 0) return;
        
        dom.proof.classList.remove('hidden');
        
        let cipherDisplay = "";
        state.ciphertextBinary.forEach(b => {
            let c = binToChar(b);
            if (c.charCodeAt(0) < 33 || c.charCodeAt(0) > 126) c = '0x' + parseInt(b, 2).toString(16).toUpperCase();
            cipherDisplay += c + ' ';
        });
        dom.proofCipher.innerText = cipherDisplay;

        // Create a fake key that decrypts the cipher to 'ATTACK' (padded if needed)
        const fakeTarget = "ATTACK".padEnd(state.plaintext.length, 'X').substring(0, state.plaintext.length);
        let fakeKeyDisplay = "";
        
        for (let i = 0; i < state.plaintext.length; i++) {
            const tBin = charToBin(fakeTarget[i]);
            const cBin = state.ciphertextBinary[i];
            
            // k = p XOR c  => fakeK = fakeTarget XOR cipher
            let kBin = '';
            for (let b = 0; b < 8; b++) {
                kBin += (parseInt(tBin[b]) ^ parseInt(cBin[b])).toString();
            }
            
            let fkChar = binToChar(kBin);
            if (fkChar.charCodeAt(0) < 33 || fkChar.charCodeAt(0) > 126) fkChar = '0x' + parseInt(kBin, 2).toString(16).toUpperCase();
            fakeKeyDisplay += fkChar + ' ';
        }

        dom.proofFakeKey.innerText = fakeKeyDisplay;
    }

    init();
})();
