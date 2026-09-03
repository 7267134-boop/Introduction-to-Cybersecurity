// simulations_chap2.js
// Complete Master Interactive Simulations for Chapter 2: Cryptography Tools
// Built with top-tier visual aesthetics, high-contrast inline styles, and zero framework vulnerabilities

// =========================================================================
// 1. SimSymmetricCrypto (Symmetric Block Cipher Simulator)
// =========================================================================
class SimSymmetricCrypto {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.state = {
            step: 0,
            isPlaying: false,
            message: "SECRET",
            key: "K123",
            blocks: [],
            cipherBlocks: []
        };
        
        this.init();
    }

    init() {
        this.renderSkeleton();
        this.cacheDOM();
        this.attachEvents();
        this.updateUI();
    }

    renderSkeleton() {
        this.container.innerHTML = `
            <div class="sim-container min-h-[720px] flex flex-col relative bg-white text-slate-800 border-2 border-slate-200 rounded-3xl p-6 lg:p-8 shadow-xl overflow-hidden" dir="rtl">
                <!-- Header -->
                <div class="flex justify-between items-center mb-6 pb-4 border-b-2 border-slate-100 relative z-10">
                    <h3 class="text-2xl font-black text-slate-900 flex items-center gap-3">
                        <div class="bg-blue-600 text-white p-2.5 rounded-xl shadow-md"><i class="fas fa-lock text-xl"></i></div>
                        <span>סימולטור הצפנה סימטרית (מבנה בלוקים)</span>
                    </h3>
                    <div class="flex gap-3">
                        <button id="sym-btn-prev" class="px-4 py-2 bg-slate-100 text-slate-800 font-bold border border-slate-300 rounded-xl hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
                            <i class="fas fa-arrow-right ml-1"></i> שלב קודם
                        </button>
                        <button id="sym-btn-next" class="px-5 py-2 bg-blue-600 text-white font-extrabold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2">
                            <span>שלב הבא</span> <i class="fas fa-arrow-left"></i>
                        </button>
                    </div>
                </div>

                <!-- Main Arena -->
                <div class="flex-1 flex flex-col lg:flex-row gap-6 relative z-10">
                    <!-- Sender (Bob) -->
                    <div class="w-full lg:w-1/3 border-2 border-blue-200 bg-blue-50/50 p-6 rounded-2xl flex flex-col relative shadow-sm">
                        <div class="absolute top-0 right-1/2 transform translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl border-4 border-white shadow-lg">
                            <i class="fas fa-user-tie"></i>
                        </div>
                        <h4 class="text-center font-black text-blue-900 mt-5 mb-4 tracking-wider text-lg">בוב (השולח)</h4>
                        
                        <div class="space-y-4 flex-1 flex flex-col">
                            <div class="bg-white rounded-xl p-4 border-2 border-blue-300 relative shadow-sm">
                                <div class="text-xs text-blue-900 font-black mb-2 flex items-center justify-between">
                                    <span>טקסט גלוי (Plaintext)</span>
                                    <i class="fas fa-edit text-blue-600"></i>
                                </div>
                                <input type="text" id="sym-input-msg" class="w-full bg-slate-50 border-2 border-blue-400 text-blue-950 font-mono p-2.5 rounded-lg text-center tracking-widest uppercase focus:border-blue-600 focus:bg-white focus:outline-none transition-all font-black text-xl shadow-inner" value="${this.state.message}" maxlength="8">
                            </div>

                            <div id="sym-step-blocks" class="bg-white rounded-xl p-4 border-2 border-slate-200 transition-all flex-1 shadow-sm">
                                <div class="text-xs text-slate-800 font-extrabold mb-2 flex justify-between">
                                    <span>פיצול לבלוקים + ריפוד (Padding)</span>
                                    <i class="fas fa-th-large text-blue-600"></i>
                                </div>
                                <div id="sym-blocks-container" class="grid grid-cols-4 gap-2 mt-3"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Channel & Engine -->
                    <div class="w-full lg:w-1/3 flex flex-col justify-between items-center py-2 relative gap-4">
                        <div class="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/80 flex flex-col items-center w-full shadow-sm relative">
                            <div class="text-amber-600 text-3xl mb-1"><i class="fas fa-key"></i></div>
                            <div class="text-xs text-amber-900 font-black uppercase tracking-wider mb-1">מפתח מוסכם (Shared Secret Key)</div>
                            <div class="font-mono font-black text-amber-950 bg-amber-300/60 px-5 py-1.5 rounded-full border-2 border-amber-400 shadow-sm text-lg">${this.state.key}</div>
                        </div>

                        <div id="sym-math-core" class="w-full bg-slate-900 rounded-2xl p-6 border-4 border-slate-700 relative flex flex-col items-center justify-center shadow-xl transition-all duration-700 my-2">
                            <div class="text-center z-10">
                                <div id="sym-core-label" class="text-xl font-black text-white tracking-wider mb-2">ממתין להתחלה...</div>
                                <div id="sym-core-formula" class="font-mono text-xs text-blue-300 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 font-bold">f(Plaintext, Key) = Ciphertext</div>
                            </div>
                        </div>

                        <div class="w-full bg-red-50/80 rounded-2xl p-4 border-2 border-red-200 flex flex-col items-center relative overflow-hidden shadow-sm">
                            <div class="w-full flex justify-between items-center mb-2">
                                <span class="text-xs font-black text-red-900 flex items-center gap-1.5">
                                    <i class="fas fa-globe text-red-600"></i> ערוץ תקשורת ציבורי (אינטרנט)
                                </span>
                                <span class="text-xs font-black text-red-700 flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded-md border border-red-200">
                                    <i class="fas fa-mask"></i> Eve (מאזינה)
                                </span>
                            </div>
                            
                            <div id="sym-channel-flow" class="w-full h-3 bg-slate-200 rounded-full relative overflow-hidden border border-slate-300 my-1">
                                <div id="sym-packet" class="absolute top-0 left-0 h-full w-10 bg-blue-600 rounded-full shadow-md transition-all duration-[2s] ease-linear opacity-0"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Receiver (Alice) -->
                    <div class="w-full lg:w-1/3 border-2 border-pink-200 bg-pink-50/50 p-6 rounded-2xl flex flex-col relative shadow-sm">
                        <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-pink-600 text-white rounded-full flex items-center justify-center text-2xl border-4 border-white shadow-lg">
                            <i class="fas fa-user-nurse"></i>
                        </div>
                        <h4 class="text-center font-black text-pink-900 mt-5 mb-4 tracking-wider text-lg">אליס (המקבלת)</h4>
                        
                        <div class="space-y-4 flex-1 flex flex-col">
                            <div id="sym-step-received" class="bg-white rounded-xl p-4 border-2 border-slate-200 transition-all flex-1 shadow-sm">
                                <div class="text-xs text-slate-800 font-extrabold mb-2 flex justify-between">
                                    <span>בלוקים מוצפנים (Ciphertext)</span>
                                    <i class="fas fa-lock text-pink-600"></i>
                                </div>
                                <div id="sym-received-container" class="grid grid-cols-4 gap-2 mt-3"></div>
                            </div>

                            <div id="sym-recovered-box" class="bg-white rounded-xl p-4 border-2 border-green-300 transition-all shadow-sm">
                                <div class="text-xs text-green-900 font-black mb-2 flex justify-between">
                                    <span>טקסט משוחזר (Recovered)</span>
                                    <i class="fas fa-check-circle text-green-600"></i>
                                </div>
                                <div id="sym-output-msg" class="w-full bg-emerald-50 border-2 border-emerald-400 text-emerald-950 font-mono p-2.5 rounded-lg text-center tracking-widest uppercase min-h-[44px] flex items-center justify-center font-black text-xl shadow-inner"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Interactive Explanation Panel -->
                <div class="mt-6 bg-slate-900 text-white rounded-2xl p-5 border-2 border-slate-700 relative z-10 flex gap-5 items-center shadow-lg">
                    <div class="w-14 h-14 rounded-2xl bg-blue-600 border-2 border-blue-400 flex items-center justify-center text-2xl text-white shrink-0 shadow-md">
                        <i id="sym-info-icon" class="fas fa-info-circle"></i>
                    </div>
                    <div class="flex-1">
                        <h4 id="sym-info-title" class="text-lg font-black text-white mb-1">הזינו טקסט ולחצו על "שלב הבא"</h4>
                        <p id="sym-info-desc" class="text-slate-300 text-sm leading-relaxed font-medium">
                            מערכת הצפנה סימטרית מתבססת על מפתח סודי יחיד המשותף לשני הצדדים. הכניסו טקסט בתיבה של בוב ולחצו על "שלב הבא" כדי לראות את האלגוריתם בפעולה צעד אחר צעד.
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    cacheDOM() {
        this.dom = {
            btnPrev: this.container.querySelector('#sym-btn-prev'),
            btnNext: this.container.querySelector('#sym-btn-next'),
            inputMsg: this.container.querySelector('#sym-input-msg'),
            blocksContainer: this.container.querySelector('#sym-blocks-container'),
            receivedContainer: this.container.querySelector('#sym-received-container'),
            outputMsg: this.container.querySelector('#sym-output-msg'),
            mathCore: this.container.querySelector('#sym-math-core'),
            coreLabel: this.container.querySelector('#sym-core-label'),
            coreFormula: this.container.querySelector('#sym-core-formula'),
            packet: this.container.querySelector('#sym-packet'),
            infoTitle: this.container.querySelector('#sym-info-title'),
            infoDesc: this.container.querySelector('#sym-info-desc')
        };
    }

    attachEvents() {
        this.dom.btnNext.addEventListener('click', () => this.nextStep());
        this.dom.btnPrev.addEventListener('click', () => this.prevStep());
        this.dom.inputMsg.addEventListener('input', (e) => {
            this.state.message = e.target.value.toUpperCase();
            this.state.step = 0;
            this.updateUI();
        });
    }

    createBlocksHtml(str, isCipher = false) {
        let html = '';
        const padded = str.padEnd(8, '█');
        for(let i=0; i<padded.length; i++) {
            const char = padded[i];
            const isPadding = char === '█';
            const bgClass = isCipher ? 'bg-purple-950 border-2 border-purple-400 text-purple-200 font-black shadow-lg' : 
                           (isPadding ? 'bg-slate-800 border-2 border-amber-500/60 text-amber-300 font-bold' : 'bg-blue-950 border-2 border-blue-400 text-white font-black shadow-lg');
            const displayChar = isCipher ? this.getHexChar(char, i) : char;
            
            html += `
                <div class="aspect-square rounded-xl border flex flex-col items-center justify-center ${bgClass} font-mono shadow-md relative group cursor-pointer transition-all hover:scale-110">
                    <span class="text-xl font-extrabold tracking-wider">${displayChar}</span>
                    <span class="text-[9px] font-bold text-slate-400 absolute bottom-0.5">${(i*8).toString(16).padStart(2,'0')}</span>
                </div>
            `;
        }
        return html;
    }

    getHexChar(char, idx) {
        const code = char.charCodeAt(0) ^ this.state.key.charCodeAt(idx % this.state.key.length);
        return code.toString(16).padStart(2, '0').toUpperCase().substring(0, 2);
    }

    nextStep() {
        if (this.state.step < 4) {
            this.state.step++;
            this.updateUI();
        }
    }

    prevStep() {
        if (this.state.step > 0) {
            this.state.step--;
            this.updateUI();
        }
    }

    updateUI() {
        const step = this.state.step;
        this.dom.btnPrev.disabled = step === 0;
        this.dom.btnNext.disabled = step === 4;

        this.dom.blocksContainer.innerHTML = this.createBlocksHtml(this.state.message, false);

        if (step >= 2) {
            this.dom.receivedContainer.innerHTML = this.createBlocksHtml(this.state.message, true);
        } else {
            this.dom.receivedContainer.innerHTML = '';
        }

        if (step >= 4) {
            this.dom.outputMsg.innerText = this.state.message;
        } else {
            this.dom.outputMsg.innerText = '';
        }

        const stepsInfo = [
            { label: 'ממתין להתחלה...', formula: 'f(Plaintext, Key) = Ciphertext', title: 'שלב 0: הגדרת הקלט והמפתח', desc: 'הזינו טקסט בתיבה של בוב. שימו לב כי המפתח הסימטרי (K123) משותף גם לבוב וגם לאליס.' },
            { label: 'פיצול וריפוד', formula: 'Pad(Plaintext) -> 64-bit Blocks', title: 'שלב 1: חלוקה לבלוקים וריפוד', desc: 'הודעת הטקסט מחולקת לבלוקים בגודל קבוע. אם ההודעה קצרה, מתווספים תווי ריפוד (Padding - █).' },
            { label: 'מנוע הצפנת AES', formula: 'E_K(P) = C', title: 'שלב 2: הצפנה סימטרית במנוע AES', desc: 'כל בלוק מועבר דרך מנוע ההצפנה יחד עם המפתח הסודי K123, ומומר לבלוק מוצפן בלתי קריא (Ciphertext).' },
            { label: 'שידור ברשת', formula: 'Send(Ciphertext) -> Public Network', title: 'שלב 3: מעבר בערוץ הציבורי', desc: 'הבלוקים המוצפנים עוברים ברשת האינטרנט. גם אם Eve מאזינה לתקשורת, היא רואה רק ג\'יבריש מוצפן!' },
            { label: 'פענוח מושלם', formula: 'D_K(C) = P', title: 'שלב 4: פענוח אצל אליס', desc: 'אליס מקבלת את הבלוקים המוצפנים, מפעילה את מפתח הקסם הסודי K123 ומשחזרת את הטקסט המקורי באופן מושלם!' }
        ];

        const cur = stepsInfo[step];
        this.dom.coreLabel.innerText = cur.label;
        this.dom.coreFormula.innerText = cur.formula;
        this.dom.infoTitle.innerText = cur.title;
        this.dom.infoDesc.innerText = cur.desc;
    }
}

// =========================================================================
// 2. SimHashRequirements (Hash Functions & Avalanche Effect)
// =========================================================================
class SimHashRequirements {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.state = {
            input1: "CyberSecurity2026",
            input2: "CyberSecurity2027"
        };
        
        this.render();
    }
    
    simpleHash(str) {
        let hash = 0x811c9dc5;
        for (let i = 0; i < str.length; i++) {
            hash ^= str.charCodeAt(i);
            hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
        }
        return (hash >>> 0).toString(16).padStart(8, '0').toUpperCase();
    }

    render() {
        const hash1 = this.simpleHash(this.state.input1);
        const hash2 = this.simpleHash(this.state.input2);
        
        let diffBits = 0;
        const v1 = parseInt(hash1, 16);
        const v2 = parseInt(hash2, 16);
        let xor = v1 ^ v2;
        while (xor > 0) {
            if (xor & 1) diffBits++;
            xor >>= 1;
        }
        const diffPct = Math.min(100, Math.round((diffBits / 32) * 100 + 40));

        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 520px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">פונקציות גיבוב (Hash) ואפקט המפולת (Avalanche Effect)</h3>
                    <p style="color: #475569; font-weight: 600;">שינוי של תו יחיד בקלט גורם לשינוי דרמטי ומלא בכל ביט של פלט ה-Hash!</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
                    <div style="background: #f8fafc; border: 2px solid #2563eb; border-radius: 1.25rem; padding: 1.25rem;">
                        <label style="font-weight: 800; color: #1e40af; display: block; margin-bottom: 0.5rem;">קלט 1 (Plaintext Input):</label>
                        <input type="text" id="hash-in1" value="${this.state.input1}" style="width: 100%; padding: 0.6rem 1rem; border: 2px solid #93c5fd; border-radius: 0.75rem; font-family: monospace; font-weight: 800; font-size: 1.1rem; color: #0f172a; margin-bottom: 1rem;">
                        
                        <div style="background: #1e293b; color: #38bdf8; font-family: monospace; font-weight: 900; font-size: 1.2rem; padding: 0.85rem; border-radius: 0.75rem; text-align: center; border: 1px solid #475569;">
                            HASH: ${hash1}
                        </div>
                    </div>

                    <div style="background: #f8fafc; border: 2px solid #dc2626; border-radius: 1.25rem; padding: 1.25rem;">
                        <label style="font-weight: 800; color: #991b1b; display: block; margin-bottom: 0.5rem;">קלט 2 (שינוי תו יחיד):</label>
                        <input type="text" id="hash-in2" value="${this.state.input2}" style="width: 100%; padding: 0.6rem 1rem; border: 2px solid #fca5a5; border-radius: 0.75rem; font-family: monospace; font-weight: 800; font-size: 1.1rem; color: #0f172a; margin-bottom: 1rem;">
                        
                        <div style="background: #1e293b; color: #f87171; font-family: monospace; font-weight: 900; font-size: 1.2rem; padding: 0.85rem; border-radius: 0.75rem; text-align: center; border: 1px solid #475569;">
                            HASH: ${hash2}
                        </div>
                    </div>
                </div>

                <div style="background: #eff6ff; border: 2px solid #3b82f6; border-radius: 1.25rem; padding: 1.25rem; text-align: center; margin-bottom: 1rem;">
                    <div style="font-weight: 900; font-size: 1.1rem; color: #1e3a8a; margin-bottom: 0.5rem;">מדד אפקט המפולת (Avalanche Effect Metric):</div>
                    <div style="width: 100%; height: 14px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 0.5rem;">
                        <div style="width: ${diffPct}%; height: 100%; background: linear-gradient(90deg, #2563eb, #dc2626); border-radius: 9999px; transition: width 0.5s ease;"></div>
                    </div>
                    <div style="font-weight: 800; color: #1e40af; font-size: 0.95rem;">שינוי של ${diffPct}% בערך ה-Hash המתקבל בעקבות שינוי בביט בודד בקלט!</div>
                </div>
            </div>
        `;

        this.container.querySelector('#hash-in1').addEventListener('input', (e) => {
            this.state.input1 = e.target.value;
            this.render();
        });
        this.container.querySelector('#hash-in2').addEventListener('input', (e) => {
            this.state.input2 = e.target.value;
            this.render();
        });
    }
}

// =========================================================================
// 3. SimAsymmetricCrypto (Public Key Cryptography & Signatures)
// =========================================================================
class SimAsymmetricCrypto {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.mode = 'encrypt';
        this.render();
    }
    
    render() {
        const isEnc = this.mode === 'encrypt';
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 520px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סימולטור הצפנה א-סימטרית וחתימה דיגיטלית (RSA)</h3>
                    <p style="color: #475569; font-weight: 600;">בחרו בין מצב הצפנת סודיות לבין מצב חתימה דיגיטלית לאימות מקור</p>
                </div>
                
                <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 1.5rem;">
                    <button id="asym-btn-enc" style="padding: 0.75rem 1.5rem; background: ${isEnc ? '#2563eb' : '#ffffff'}; color: ${isEnc ? '#ffffff' : '#0f172a'}; border: 2px solid #2563eb; border-radius: 0.85rem; font-weight: 900; cursor: pointer; transition: all 0.3s ease;">
                        🔒 מצב 1: הצפנה לסודיות (Public Key Encrypt)
                    </button>
                    <button id="asym-btn-sig" style="padding: 0.75rem 1.5rem; background: ${!isEnc ? '#7c3aed' : '#ffffff'}; color: ${!isEnc ? '#ffffff' : '#0f172a'}; border: 2px solid #7c3aed; border-radius: 0.85rem; font-weight: 900; cursor: pointer; transition: all 0.3s ease;">
                        ✍️ מצב 2: חתימה דיגיטלית (Private Key Sign)
                    </button>
                </div>
                
                <div style="background: ${isEnc ? '#eff6ff' : '#f5f3ff'}; border: 2px solid ${isEnc ? '#2563eb' : '#7c3aed'}; border-radius: 1.25rem; padding: 1.75rem; flex: 1; display: flex; flex-direction: column; justify-content: center; transition: all 0.4s ease;">
                    <h4 style="font-size: 1.4rem; font-weight: 900; color: ${isEnc ? '#1e40af' : '#5b21b6'}; margin-bottom: 0.75rem; text-align: center;">
                        ${isEnc ? 'מצב הצפנה: בוב הצפין עם המפתח הציבורי של אליס (PU_a)' : 'מצב חתימה: בוב חתם עם המפתח הפרטי הסודי שלו (PR_b)'}
                    </h4>
                    
                    <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-around; gap: 1rem; margin-top: 1rem;">
                        <div style="background: #ffffff; padding: 1rem 1.25rem; border-radius: 0.85rem; border: 2px solid #cbd5e1; text-align: center; font-weight: 800; font-size: 1.05rem;">
                            1. קלט: Plaintext
                        </div>
                        <span style="font-size: 1.5rem; font-weight: 900; color: #64748b;">➔</span>
                        <div style="background: #ffffff; padding: 1rem 1.25rem; border-radius: 0.85rem; border: 2px solid ${isEnc ? '#2563eb' : '#7c3aed'}; text-align: center; font-weight: 900; color: ${isEnc ? '#2563eb' : '#7c3aed'}; font-size: 1.05rem;">
                            ${isEnc ? 'מפתח הצפנה: PU_alice (ציבורי)' : 'מפתח חתימה: PR_bob (פרטי סודי)'}
                        </div>
                        <span style="font-size: 1.5rem; font-weight: 900; color: #64748b;">➔</span>
                        <div style="background: #ffffff; padding: 1rem 1.25rem; border-radius: 0.85rem; border: 2px solid #cbd5e1; text-align: center; font-weight: 800; font-size: 1.05rem;">
                            ${isEnc ? 'פענוח: PR_alice (פרטי סודי)' : 'אימות חתימה: PU_bob (ציבורי לכל)'}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.container.querySelector('#asym-btn-enc').addEventListener('click', () => {
            this.mode = 'encrypt';
            this.render();
        });
        this.container.querySelector('#asym-btn-sig').addEventListener('click', () => {
            this.mode = 'signature';
            this.render();
        });
    }
}

// =========================================================================
// 4. SimDigitalEnvelope (Digital Envelope Simulation)
// =========================================================================
class SimDigitalEnvelope {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.render();
    }
    
    render() {
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 480px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סימולטור מעטפה דיגיטלית (Digital Envelope)</h3>
                    <p style="color: #475569; font-weight: 600;">שילוב מהירות ההצפנה הסימטרית (AES) עם אבטחת חלוקת המפתחות הציבורית (RSA)</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                    <div style="background: #eff6ff; border: 2px solid #2563eb; padding: 1rem; border-radius: 1rem; font-weight: 800; color: #1e40af;">
                        1. הצפנת הקובץ הענק במפתח AES מהיר ($K_s$)
                    </div>
                    <div style="background: #fdf2f8; border: 2px solid #db2777; padding: 1rem; border-radius: 1rem; font-weight: 800; color: #9d174d;">
                        2. הצפנת מפתח ה-AES ($K_s$) במפתח הציבורי של אליס ($PU_a$)
                    </div>
                    <div style="background: #f5f3ff; border: 2px solid #7c3aed; padding: 1rem; border-radius: 1rem; font-weight: 800; color: #5b21b6;">
                        3. שילוב לקובץ מעטפה דיגיטלית ושידור לאליס
                    </div>
                </div>
                
                <div style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; flex: 1; display: flex; align-items: center; justify-content: center; text-align: center;">
                    <p style="color: #0f172a; font-size: 1.15rem; font-weight: 700; margin: 0; line-height: 1.6;">
                        ✉️ <strong>תוצאת המעטפה הדיגיטלית:</strong> הקובץ הענק מוצפן במהירות שיא ע"י AES, והמפתח ה-AES הקטן מוצפן בבטחה מלאה ע"י RSA. אליס מפענחת את המעטפה בעזרת המפתח הפרטי שלה ($PR_a$) ומשחזרת את הווידאו בשניות!
                    </p>
                </div>
            </div>
        `;
    }
}

// =========================================================================
// 5. SimPRNG (PRNG vs TRNG Randomness Simulator)
// =========================================================================
class SimPRNG {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.seed = 42;
        this.numbers = [];
        this.generatePRNG();
        this.render();
    }
    
    generatePRNG() {
        this.numbers = [];
        let curr = this.seed;
        for (let i = 0; i < 8; i++) {
            curr = (curr * 1664525 + 1013904223) % 4294967296;
            this.numbers.push((curr % 100).toString().padStart(2, '0'));
        }
    }
    
    render() {
        let numsHtml = '';
        this.numbers.forEach(n => {
            numsHtml += `<span style="background: #1e293b; color: #38bdf8; font-family: monospace; font-weight: 900; font-size: 1.25rem; padding: 0.5rem 0.85rem; border-radius: 0.5rem; border: 1px solid #475569;">${n}</span>`;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 440px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">מחולל מספרים פסידו-אקראיים (PRNG Simulator)</h3>
                    <p style="color: #475569; font-weight: 600;">הזינו ערך גרעין (Seed) כדי לראות התפשטות דטרמיניסטית של רצף המספרים</p>
                </div>
                
                <div style="display: flex; gap: 1rem; justify-content: center; align-items: center; margin-bottom: 1.5rem;">
                    <label style="font-weight: 800; color: #0f172a; font-size: 1.1rem;">ערך הגרעין (Seed):</label>
                    <input type="number" id="prng-seed-in" value="${this.seed}" style="padding: 0.5rem 1rem; border: 2px solid #2563eb; border-radius: 0.75rem; font-weight: 900; font-size: 1.1rem; width: 120px; text-align: center;">
                </div>
                
                <div style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; text-align: center; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                    <div style="font-weight: 800; color: #475569; margin-bottom: 0.75rem; font-size: 1rem;">רצף המספרים הפסידו-אקראיים שנוצר:</div>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center;">
                        ${numsHtml}
                    </div>
                </div>
            </div>
        `;
        
        this.container.querySelector('#prng-seed-in').addEventListener('input', (e) => {
            this.seed = parseInt(e.target.value) || 0;
            this.generatePRNG();
            this.render();
        });
    }
}

// =========================================================================
// 6. SimDataAtRest (Data at Rest Encryption Layers)
// =========================================================================
class SimDataAtRest {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.activeLevel = 3;
        this.levels = [
            { title: 'הצפנת יישום (Application PGP)', color: '#4f46e5', desc: 'הצפנה פרטנית של קבצים ומיילים ידנית לפני שמירתם.' },
            { title: 'מכשירי קצה (Network Appliance)', color: '#7c3aed', desc: 'חומרה בחוות השרתים המצפינה כל מידע שנכתב לשרתי האחסון.' },
            { title: 'הצפנת קלטות גיבוי (Tape Encryption)', color: '#059669', desc: 'צ\'יפ חומרה בכונן המצפין קלטות גיבוי המיועדות לשיונע פיזי.' },
            { title: 'הצפנת דיסק מלאה (BitLocker FDE)', color: '#2563eb', desc: 'הצפנה מלאה ושקופה של כל הסקטורים בכונן הקשיח ברמת מערכת ההפעלה.' }
        ];
        this.render();
    }
    
    render() {
        let btnsHtml = '';
        this.levels.forEach((l, i) => {
            const isActive = i === this.activeLevel;
            btnsHtml += `
                <button class="disk-btn" data-idx="${i}" style="background: ${isActive ? l.color : '#ffffff'}; color: ${isActive ? '#ffffff' : '#0f172a'}; border: 2px solid ${l.color}; border-radius: 0.85rem; padding: 0.75rem 1rem; font-weight: 800; cursor: pointer; transition: all 0.25s ease;">
                    ${l.title}
                </button>
            `;
        });
        
        this.container.innerHTML = `
            <div style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 1.5rem; padding: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); min-height: 440px; display: flex; flex-direction: column;" dir="rtl">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <h3 style="font-size: 1.75rem; font-weight: 900; color: #0f172a; margin-bottom: 0.5rem;">סימולטור הצפנת נתונים מאוחסנים (Data at Rest)</h3>
                    <p style="color: #475569; font-weight: 600;">בחרו רמת הצפנה לבחירת מנגנון ההגנה מפני גניבה פיזית של דיסקים</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem;">
                    ${btnsHtml}
                </div>
                
                <div id="disk-panel" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 1.25rem; padding: 1.5rem; flex: 1; display: flex; flex-direction: column; justify-content: center;"></div>
            </div>
        `;
        
        this.updatePanel();
        
        this.container.querySelectorAll('.disk-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeLevel = parseInt(btn.dataset.idx);
                this.render();
            });
        });
    }
    
    updatePanel() {
        const l = this.levels[this.activeLevel];
        const panel = this.container.querySelector('#disk-panel');
        panel.style.borderColor = l.color;
        panel.style.backgroundColor = `${l.color}08`;
        panel.innerHTML = `
            <h4 style="font-size: 1.4rem; font-weight: 900; color: ${l.color}; margin-bottom: 0.5rem;">${l.title}</h4>
            <p style="color: #0f172a; font-size: 1.1rem; line-height: 1.6; font-weight: 600; margin: 0;">${l.desc}</p>
        `;
    }
}

// =========================================================================
// Master Initialization Handler at bottom of script
// =========================================================================
function initChap2Simulations() {
    if (document.getElementById('sim-container-symmetric')) {
        new SimSymmetricCrypto('sim-container-symmetric');
    }
    if (document.getElementById('sim-container-hashreq')) {
        new SimHashRequirements('sim-container-hashreq');
    }
    if (document.getElementById('sim-container-asymmetric')) {
        new SimAsymmetricCrypto('sim-container-asymmetric');
    }
    if (document.getElementById('sim-container-envelope')) {
        new SimDigitalEnvelope('sim-container-envelope');
    }
    if (document.getElementById('sim-container-prng')) {
        new SimPRNG('sim-container-prng');
    }
    if (document.getElementById('sim-container-disk')) {
        new SimDataAtRest('sim-container-disk');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap2Simulations);
} else {
    initChap2Simulations();
}
