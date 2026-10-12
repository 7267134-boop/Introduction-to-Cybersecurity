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
            <div class="bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-xl border border-slate-700 text-slate-700 font-medium font-sans p-3.5 md:p-4 overflow-hidden relative min-h-0 flex flex-col">
                <style>
                    .glass-panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                    .bit-box { display: inline-block; width: 12px; text-align: center; font-family: monospace; font-size: 12px; margin: 0 1px; }
                    .xor-box { display: flex; flex-direction: column; align-items: center; background: #1e293b; border: 1px solid #334155; padding: 6px; border-radius: 6px; margin-bottom: 6px;}
                    .xor-line { width: 100%; height: 1px; background: #475569; margin: 3px 0; }
                    
                    .text-char { font-size: 18px; font-weight: bold; color: #f8fafc; margin-bottom: 2px; }
                    .pad-char { font-size: 18px; font-weight: bold; color: #60a5fa; margin-bottom: 2px; }
                    .res-char { font-size: 18px; font-weight: bold; color: #10b981; margin-top: 2px; }
                </style>

                <div class="flex justify-between items-center mb-2.5 border-b border-slate-700 pb-2">
                    <h3 class="text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <i class="fas fa-mask text-emerald-500 text-sm"></i> פנקס חד-פעמי (One-Time Pad)
                    </h3>
                </div>

                <div class="flex-1 flex flex-col lg:flex-row gap-3">
                    
                    <!-- Controls -->
                    <div class="lg:w-1/3 flex flex-col gap-2.5">
                        <div class="glass-panel rounded-xl p-3">
                            <label class="block text-xs text-slate-600 mb-0.5">הודעה מקורית (עד 8 תווים):</label>
                            <input type="text" id="otp-input" value="SECURE" class="w-full bg-black border border-slate-600 rounded p-1.5 text-white font-mono mb-2 focus:border-emerald-500 outline-none uppercase text-xs" maxlength="8">
                            
                            <div class="p-2 bg-slate-100 text-slate-800 border border-slate-200 rounded border border-slate-700 mb-2">
                                <div class="text-[11px] text-slate-600 mb-1">מפתח אקראי (Pad):</div>
                                <div id="otp-pad-display" class="font-mono text-base text-teal-900 font-bold font-bold text-center tracking-widest min-h-[24px]"></div>
                            </div>

                            <button id="otp-btn-gen" class="w-full py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded font-bold transition-colors mb-1.5 text-xs">
                                <i class="fas fa-dice mr-1.5"></i> צור מפתח אקראי (Pad)
                            </button>
                            <button id="otp-btn-calc" class="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors disabled:opacity-50 text-xs" disabled>
                                בצע פעולת XOR <i class="fas fa-bolt ml-1.5"></i>
                            </button>
                        </div>
                        
                        <!-- Theory -->
                        <div class="glass-panel rounded-xl p-3 flex-1">
                            <h4 class="font-bold text-slate-700 font-medium mb-1.5 border-b border-slate-700 pb-1 text-xs">הצופן המושלם</h4>
                            <p class="text-[11px] text-slate-600 leading-relaxed mb-1">
                                עקרונות פנקס חד-פעמי (OTP):
                            </p>
                            <ul class="text-[10px] text-slate-600 space-y-0.5 list-disc list-inside">
                                <li>המפתח אקראי לחלוטין.</li>
                                <li>אורך המפתח לפחות כאורך ההודעה.</li>
                                <li>שימוש חד-פעמי בלבד (אסור למחזר!).</li>
                            </ul>
                            <div class="mt-2 p-1.5 bg-emerald-900/20 border border-emerald-500/30 rounded text-[10px] text-emerald-900 font-bold font-bold">
                                מספק סודיות מושלמת (Perfect Secrecy) מתמטית!
                            </div>
                        </div>
                    </div>

                    <!-- Visualizer -->
                    <div class="lg:w-2/3 glass-panel rounded-xl p-3.5 overflow-hidden flex flex-col">
                        <h4 class="font-bold text-center text-slate-600 mb-2.5 text-xs md:text-sm">תהליך ההצפנה - Binary XOR</h4>
                        
                        <div class="flex-1 overflow-auto custom-scroll flex items-center justify-center gap-2 flex-wrap" id="otp-viz-container">
                            <!-- XOR blocks injected here -->
                            <div class="text-slate-500 italic text-xs mt-4">הזן טקסט ולחץ על "צור מפתח אקראי"...</div>
                        </div>
                        
                        <!-- Security Proof (Appears after calculation) -->
                        <div id="otp-proof" class="mt-3 bg-slate-100 text-slate-800 border border-slate-200 rounded-xl p-3 border border-slate-700 hidden">
                            <h5 class="text-xs font-bold text-amber-900 font-bold mb-1.5"><i class="fas fa-shield-alt mr-1.5"></i> למה אי אפשר לפרוץ את זה?</h5>
                            <p class="text-[11px] text-slate-700 font-medium mb-1.5">אם ננסה כוח גס (Brute Force) ונגריל מפתח אחר לגמרי שניצור ממנו מילה בעלת משמעות:</p>
                            <div class="font-mono text-[11px] bg-black p-1.5 rounded text-slate-600">
                                טקסט מוצפן: <span class="text-emerald-900 font-bold" id="otp-proof-cipher"></span><br>
                                מפתח שגוי:  <span class="text-rose-400" id="otp-proof-fake-key"></span><br>
                                תוצאה: <span class="text-white">ATTACK</span>
                            </div>
                            <p class="text-[10px] text-slate-600 mt-2">לתוקף אין שום דרך לדעת האם המילה המקורית הייתה SECURE או ATTACK, כי כל מילה באותו אורך היא תוצאה אפשרית באותה מידת הסתברות!</p>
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
            pRow.innerHTML = `<div class="text-char">${pChar}</div><div class="text-xs text-slate-600 font-mono">${pBin}</div>`;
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
                kRow.innerHTML = `<div class="pad-char">${kChar}</div><div class="text-xs text-teal-900 font-bold font-mono">${kBin}</div>`;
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
                    resHtml += `<span class="bit-box ${r === '1' ? 'text-emerald-900 font-bold' : 'text-emerald-700'}">${r}</span>`;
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
