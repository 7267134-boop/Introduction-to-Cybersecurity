/**
 * Chapter 20 - Simulation 1: Symmetric Encryption Principles
 * Pedagogical Goal: Demonstrate Plaintext, Ciphertext, Key, Alice, Bob, and Eve.
 * Highlights the vulnerability of interception and the necessity of a shared secret.
 */

(function () {
    const SIM_CONTAINER_ID = 'sim-container-symmetric';

    class SymmetricEncryptionSim {
        constructor(containerId) {
            this.container = document.getElementById(containerId);
            if (!this.container) return;

            this.state = {
                plaintext: 'SECRET',
                aliceKey: '3', // Shift cipher key for simplicity
                bobKey: '3',
                ciphertext: '',
                isTransmitting: false,
                step: 0, // 0: Idle, 1: Encrypting, 2: Transmitting, 3: Decrypting
                autoRunActive: false
            };

            this.alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

            this.init();
        }

        init() {
            this.renderStructure();
            this.bindEvents();
            this.renderState();
            this.createParticles();
        }

        renderStructure() {
            this.container.innerHTML = `
                <div class="absolute inset-0 bg-slate-900 overflow-hidden font-sans text-slate-200">
                    <!-- Particle Canvas -->
                    <canvas id="sym-particles-canvas" class="absolute inset-0 pointer-events-none opacity-30"></canvas>
                    
                    <!-- Header -->
                    <div class="relative z-10 p-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur-md flex justify-between items-center">
                        <div>
                            <h3 class="text-xl font-bold text-white flex items-center gap-2">
                                <i class="fas fa-lock text-emerald-400"></i> מעבדת הצפנה סימטרית
                            </h3>
                            <p class="text-sm text-slate-400">גלו כיצד מפתח משותף מגן על המידע מפני ציתות</p>
                        </div>
                        <div class="flex gap-3">
                            <button id="sym-btn-autorun" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition-all shadow-[0_0_15px_rgba(79,70,229,0.5)] flex items-center gap-2">
                                <i class="fas fa-play"></i> הפעלה אוטומטית (הדרכה)
                            </button>
                            <button id="sym-btn-reset" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                                <i class="fas fa-redo"></i> איפוס
                            </button>
                        </div>
                    </div>

                    <!-- Main Grid -->
                    <div class="relative z-10 p-6 h-[calc(100%-80px)] flex flex-col md:flex-row gap-6">
                        
                        <!-- Alice Pane (Left/Right depending on RTL, but we enforce LTR) -->
                        <div class="flex-1 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-5 flex flex-col relative overflow-hidden group transition-all duration-300 hover:border-emerald-500/50">
                            <div class="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                            
                            <div class="flex items-center gap-3 mb-6 border-b border-slate-700 pb-3">
                                <div class="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 text-xl">
                                    <i class="fas fa-user-astronaut"></i>
                                </div>
                                <div>
                                    <h4 class="text-lg font-bold text-white">אליס (השולחת)</h4>
                                    <div class="text-xs text-slate-400">מצפינה את המידע</div>
                                </div>
                            </div>

                            <div class="space-y-4 flex-1">
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">טקסט מקור (Plaintext):</label>
                                    <input type="text" id="sym-input-plaintext" value="${this.state.plaintext}" class="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-white font-mono tracking-widest uppercase focus:border-emerald-500 focus:outline-none transition-colors" maxlength="10">
                                </div>
                                
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">מפתח סודי (Secret Key):</label>
                                    <div class="flex items-center gap-2">
                                        <input type="range" id="sym-input-alice-key" min="1" max="25" value="${this.state.aliceKey}" class="w-full accent-emerald-500">
                                        <span id="sym-alice-key-val" class="bg-emerald-500/20 text-emerald-400 font-mono px-3 py-1 rounded border border-emerald-500/30 w-12 text-center">+${this.state.aliceKey}</span>
                                    </div>
                                    <div class="text-xs text-slate-500 mt-1">המפתח קובע את "מרחק ההזזה" של האותיות.</div>
                                </div>

                                <!-- Encryption Process Visualization -->
                                <div id="sym-alice-process" class="mt-4 bg-slate-900/80 rounded-lg p-4 border border-slate-700 h-32 flex flex-col items-center justify-center relative overflow-hidden">
                                    <div class="text-slate-400 text-sm mb-2 opacity-50 absolute top-2 left-2">מנוע הצפנה</div>
                                    <div id="sym-alice-formula" class="font-mono text-lg tracking-wider text-emerald-400 flex items-center gap-2">
                                        <!-- Populated via JS -->
                                    </div>
                                </div>
                            </div>

                            <button id="sym-btn-send" class="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-all shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]">
                                <i class="fas fa-lock"></i> הצפן ושלח
                            </button>
                        </div>

                        <!-- Internet / Eve Pane (Middle) -->
                        <div class="flex-1 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-5 flex flex-col relative overflow-hidden group transition-all duration-300 hover:border-rose-500/50">
                            <div class="absolute top-0 left-1/2 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl -ml-24 -mt-24 pointer-events-none"></div>
                            
                            <div class="flex items-center justify-between mb-6 border-b border-slate-700 pb-3">
                                <div class="flex items-center gap-3">
                                    <div class="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400 text-xl">
                                        <i class="fas fa-user-secret"></i>
                                    </div>
                                    <div>
                                        <h4 class="text-lg font-bold text-white">איב (המצותתת)</h4>
                                        <div class="text-xs text-slate-400">מאזינה לערוץ התקשורת</div>
                                    </div>
                                </div>
                                <i class="fas fa-network-wired text-slate-500 text-2xl"></i>
                            </div>

                            <div class="flex-1 flex flex-col items-center justify-center relative">
                                <!-- Communication Channel Line -->
                                <div class="absolute top-1/2 left-0 right-0 h-1 bg-slate-700 -translate-y-1/2"></div>
                                
                                <!-- Packet Animation Container -->
                                <div id="sym-packet-container" class="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-16 pointer-events-none">
                                    <div id="sym-packet" class="absolute left-0 top-1/2 -translate-y-1/2 bg-slate-900 border-2 border-emerald-500 text-emerald-400 font-mono px-3 py-1 rounded shadow-[0_0_10px_rgba(16,185,129,0.5)] opacity-0 transition-opacity duration-300 z-10 flex items-center gap-2">
                                        <i class="fas fa-file-code text-xs"></i>
                                        <span id="sym-packet-text"></span>
                                    </div>
                                </div>

                                <!-- Eve's Sniffer Display -->
                                <div class="bg-slate-900 border border-rose-900/50 rounded-lg p-4 w-full z-20 mt-16 relative">
                                    <div class="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-800 text-rose-400 text-xs px-2 py-0.5 rounded border border-rose-900/50">מיירטת תשדורות...</div>
                                    <label class="block text-xs font-semibold text-rose-300 mb-2">מה איב רואה (Ciphertext):</label>
                                    <div id="sym-eve-view" class="w-full h-12 bg-black/50 border border-slate-700 rounded p-2 text-center text-rose-500 font-mono text-xl tracking-widest break-all flex items-center justify-center">
                                        -
                                    </div>
                                    <div id="sym-eve-analysis" class="mt-3 text-xs text-slate-400 h-8 text-center flex items-center justify-center italic">
                                        ממתינה למידע...
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Bob Pane (Right) -->
                        <div class="flex-1 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-5 flex flex-col relative overflow-hidden group transition-all duration-300 hover:border-blue-500/50">
                            <div class="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -ml-16 -mt-16 pointer-events-none"></div>
                            
                            <div class="flex items-center gap-3 mb-6 border-b border-slate-700 pb-3">
                                <div class="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 text-xl">
                                    <i class="fas fa-user-tie"></i>
                                </div>
                                <div>
                                    <h4 class="text-lg font-bold text-white">בוב (המקבל)</h4>
                                    <div class="text-xs text-slate-400">מפענח את המידע</div>
                                </div>
                            </div>

                            <div class="space-y-4 flex-1 flex flex-col">
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">הודעה נכנסת (Ciphertext):</label>
                                    <div id="sym-bob-received" class="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 h-[42px] text-slate-400 font-mono tracking-widest text-center flex items-center justify-center">
                                        -
                                    </div>
                                </div>
                                
                                <div>
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">מפתח סודי (Secret Key):</label>
                                    <div class="flex items-center gap-2">
                                        <input type="range" id="sym-input-bob-key" min="1" max="25" value="${this.state.bobKey}" class="w-full accent-blue-500">
                                        <span id="sym-bob-key-val" class="bg-blue-500/20 text-blue-400 font-mono px-3 py-1 rounded border border-blue-500/30 w-12 text-center">-${this.state.bobKey}</span>
                                    </div>
                                    <div class="text-xs text-slate-500 mt-1">בוב חייב לנחש או לדעת את המפתח המדויק!</div>
                                </div>

                                <!-- Decryption Process Visualization -->
                                <div id="sym-bob-process" class="mt-4 bg-slate-900/80 rounded-lg p-4 border border-slate-700 flex-1 flex flex-col items-center justify-center relative overflow-hidden min-h-[100px]">
                                    <div class="text-slate-400 text-sm mb-2 opacity-50 absolute top-2 right-2">מנוע פענוח</div>
                                    <div id="sym-bob-formula" class="font-mono text-lg tracking-wider text-blue-400 flex items-center gap-2">
                                        <!-- Populated via JS -->
                                    </div>
                                </div>
                                
                                <div class="mt-2">
                                    <label class="block text-sm font-semibold text-slate-300 mb-1">תוצאת פענוח (Plaintext):</label>
                                    <div id="sym-bob-result" class="w-full bg-slate-900 border-2 border-transparent rounded-lg p-2.5 h-[46px] text-white font-mono tracking-widest text-center font-bold text-xl flex items-center justify-center transition-colors">
                                        -
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            `;
        }

        bindEvents() {
            // Alice Inputs
            const inputPt = document.getElementById('sym-input-plaintext');
            inputPt.addEventListener('input', (e) => {
                let val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
                e.target.value = val;
                this.state.plaintext = val;
                this.updateAliceProcess();
            });

            const inputAliceKey = document.getElementById('sym-input-alice-key');
            inputAliceKey.addEventListener('input', (e) => {
                this.state.aliceKey = e.target.value;
                document.getElementById('sym-alice-key-val').textContent = '+' + this.state.aliceKey;
                this.updateAliceProcess();
            });

            // Bob Inputs
            const inputBobKey = document.getElementById('sym-input-bob-key');
            inputBobKey.addEventListener('input', (e) => {
                this.state.bobKey = e.target.value;
                document.getElementById('sym-bob-key-val').textContent = '-' + this.state.bobKey;
                if (this.state.step === 3) {
                    this.decryptAtBob();
                }
            });

            // Buttons
            document.getElementById('sym-btn-send').addEventListener('click', () => this.startTransmission());
            document.getElementById('sym-btn-reset').addEventListener('click', () => this.resetSim());
            document.getElementById('sym-btn-autorun').addEventListener('click', () => this.autoRun());
        }

        renderState() {
            this.updateAliceProcess();
        }

        updateAliceProcess() {
            const pt = this.state.plaintext;
            const key = parseInt(this.state.aliceKey);
            const ct = this.encrypt(pt, key);
            
            const formulaEl = document.getElementById('sym-alice-formula');
            if (!pt) {
                formulaEl.innerHTML = `<span class="text-slate-500">הזינו טקסט...</span>`;
                return;
            }

            // Show first letter math as example
            const firstChar = pt.charAt(0);
            const firstCharCode = this.alphabet.indexOf(firstChar);
            const ctChar = ct.charAt(0);
            
            formulaEl.innerHTML = `
                <div class="flex flex-col items-center">
                    <span class="text-white bg-slate-700 px-2 rounded">${firstChar}</span>
                    <span class="text-xs text-slate-500 mt-1">${firstCharCode}</span>
                </div>
                <div class="text-emerald-500 mx-2 text-xl">+ ${key}</div>
                <i class="fas fa-arrow-right text-slate-500 mx-1"></i>
                <div class="flex flex-col items-center">
                    <span class="text-emerald-400 font-bold bg-emerald-900/50 px-2 rounded border border-emerald-500/50">${ctChar}</span>
                    <span class="text-xs text-slate-500 mt-1">(${(firstCharCode + key) % 26})</span>
                </div>
            `;
        }

        encrypt(text, key) {
            let result = '';
            for (let i = 0; i < text.length; i++) {
                let charCode = this.alphabet.indexOf(text[i]);
                if (charCode !== -1) {
                    let newCode = (charCode + key) % 26;
                    result += this.alphabet[newCode];
                } else {
                    result += text[i];
                }
            }
            return result;
        }

        decrypt(text, key) {
            let result = '';
            for (let i = 0; i < text.length; i++) {
                let charCode = this.alphabet.indexOf(text[i]);
                if (charCode !== -1) {
                    let newCode = (charCode - key + 26) % 26;
                    result += this.alphabet[newCode];
                } else {
                    result += text[i];
                }
            }
            return result;
        }

        async startTransmission() {
            if (this.state.isTransmitting || !this.state.plaintext) return;
            this.state.isTransmitting = true;
            this.state.step = 1;
            
            const btn = document.getElementById('sym-btn-send');
            btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> מצפין...`;
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            
            // 1. Calculate Ciphertext
            const key = parseInt(this.state.aliceKey);
            this.state.ciphertext = this.encrypt(this.state.plaintext, key);
            
            // Visual delay for encryption
            await this.sleep(800);
            
            // 2. Transmit
            this.state.step = 2;
            btn.innerHTML = `<i class="fas fa-paper-plane"></i> משדר...`;
            
            await this.animatePacket(this.state.ciphertext);
            
            // 3. Arrive at Bob
            this.state.step = 3;
            this.state.isTransmitting = false;
            btn.innerHTML = `<i class="fas fa-lock"></i> הצפן ושלח`;
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            
            document.getElementById('sym-bob-received').textContent = this.state.ciphertext;
            document.getElementById('sym-bob-received').classList.add('bg-blue-900/30', 'text-blue-300', 'border-blue-500/50');
            
            this.decryptAtBob();
        }

        async animatePacket(ciphertext) {
            return new Promise(resolve => {
                const packet = document.getElementById('sym-packet');
                const packetText = document.getElementById('sym-packet-text');
                const eveView = document.getElementById('sym-eve-view');
                const eveAnalysis = document.getElementById('sym-eve-analysis');
                
                packetText.textContent = ciphertext;
                packet.style.opacity = '1';
                packet.style.transition = 'none';
                packet.style.left = '0%';
                
                // Force reflow
                void packet.offsetWidth;
                
                packet.style.transition = 'left 2.5s linear';
                packet.style.left = '100%';
                
                // Intercept logic halfway
                setTimeout(() => {
                    eveView.textContent = ciphertext;
                    eveView.classList.add('animate-pulse', 'text-rose-400');
                    eveAnalysis.innerHTML = `<span class="text-rose-400"><i class="fas fa-exclamation-triangle"></i> מידע יורט! אך המפתח אינו ידוע.</span>`;
                    setTimeout(() => eveView.classList.remove('animate-pulse'), 1000);
                }, 1250);

                setTimeout(() => {
                    packet.style.opacity = '0';
                    resolve();
                }, 2500);
            });
        }

        decryptAtBob() {
            const ct = this.state.ciphertext;
            if (!ct) return;
            
            const key = parseInt(this.state.bobKey);
            const pt = this.decrypt(ct, key);
            
            const resultEl = document.getElementById('sym-bob-result');
            resultEl.textContent = pt;
            
            // Formula visualization
            const formulaEl = document.getElementById('sym-bob-formula');
            const firstChar = ct.charAt(0);
            const firstCharCode = this.alphabet.indexOf(firstChar);
            const ptChar = pt.charAt(0);
            
            formulaEl.innerHTML = `
                <div class="flex flex-col items-center">
                    <span class="text-white bg-slate-700 px-2 rounded">${firstChar}</span>
                    <span class="text-xs text-slate-500 mt-1">${firstCharCode}</span>
                </div>
                <div class="text-blue-500 mx-2 text-xl">- ${key}</div>
                <i class="fas fa-arrow-right text-slate-500 mx-1"></i>
                <div class="flex flex-col items-center">
                    <span class="font-bold bg-blue-900/50 px-2 rounded border border-blue-500/50 ${pt === this.state.plaintext ? 'text-blue-400' : 'text-rose-400'}">${ptChar}</span>
                    <span class="text-xs text-slate-500 mt-1">(${(firstCharCode - key + 26) % 26})</span>
                </div>
            `;

            // Success/Fail indication
            if (pt === this.state.plaintext && pt !== '') {
                resultEl.className = 'w-full rounded-lg p-2.5 h-[46px] text-white font-mono tracking-widest text-center font-bold text-xl flex items-center justify-center transition-colors bg-emerald-900/40 border-2 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
            } else {
                resultEl.className = 'w-full rounded-lg p-2.5 h-[46px] text-white font-mono tracking-widest text-center font-bold text-xl flex items-center justify-center transition-colors bg-rose-900/40 border-2 border-rose-500 text-rose-400 line-through decoration-rose-500/50 opacity-80';
            }
        }

        resetSim() {
            this.state.ciphertext = '';
            this.state.step = 0;
            this.state.autoRunActive = false;
            
            document.getElementById('sym-bob-received').textContent = '-';
            document.getElementById('sym-bob-received').className = 'w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 h-[42px] text-slate-400 font-mono tracking-widest text-center flex items-center justify-center';
            
            document.getElementById('sym-eve-view').textContent = '-';
            document.getElementById('sym-eve-analysis').innerHTML = 'ממתינה למידע...';
            
            document.getElementById('sym-bob-result').textContent = '-';
            document.getElementById('sym-bob-result').className = 'w-full bg-slate-900 border-2 border-transparent rounded-lg p-2.5 h-[46px] text-white font-mono tracking-widest text-center font-bold text-xl flex items-center justify-center transition-colors';
            
            document.getElementById('sym-bob-formula').innerHTML = '';
        }

        async autoRun() {
            if (this.state.autoRunActive || this.state.isTransmitting) return;
            this.resetSim();
            this.state.autoRunActive = true;
            
            // Set Alice Key to 7
            document.getElementById('sym-input-alice-key').value = 7;
            document.getElementById('sym-input-alice-key').dispatchEvent(new Event('input'));
            
            // Set Bob Key to wrong initially
            document.getElementById('sym-input-bob-key').value = 3;
            document.getElementById('sym-input-bob-key').dispatchEvent(new Event('input'));
            
            document.getElementById('sym-input-plaintext').value = 'ATTACK';
            document.getElementById('sym-input-plaintext').dispatchEvent(new Event('input'));
            
            await this.sleep(1000);
            if (!this.state.autoRunActive) return;
            
            await this.startTransmission();
            if (!this.state.autoRunActive) return;
            
            await this.sleep(1500);
            
            // Fix Bob's Key
            document.getElementById('sym-eve-analysis').innerHTML = '<span class="text-blue-400">בוב מנסה לפענח עם מפתח שגוי (3), מתקבל ג\'יבריש!</span>';
            
            await this.sleep(2500);
            if (!this.state.autoRunActive) return;
            
            document.getElementById('sym-eve-analysis').innerHTML = '<span class="text-emerald-400">בוב מעדכן למפתח הנכון (7)...</span>';
            
            // Smoothly slide Bob's key
            let currentBobKey = 3;
            const interval = setInterval(() => {
                if (currentBobKey < 7) {
                    currentBobKey++;
                    document.getElementById('sym-input-bob-key').value = currentBobKey;
                    document.getElementById('sym-input-bob-key').dispatchEvent(new Event('input'));
                } else {
                    clearInterval(interval);
                    document.getElementById('sym-eve-analysis').innerHTML = '<span class="text-emerald-400"><i class="fas fa-check-circle"></i> פענוח הושלם בהצלחה!</span>';
                    this.state.autoRunActive = false;
                }
            }, 300);
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        createParticles() {
            const canvas = document.getElementById('sym-particles-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            let particles = [];
            
            const resize = () => {
                canvas.width = this.container.offsetWidth;
                canvas.height = this.container.offsetHeight;
            };
            window.addEventListener('resize', resize);
            resize();

            for (let i = 0; i < 50; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    size: Math.random() * 2,
                    char: this.alphabet[Math.floor(Math.random() * this.alphabet.length)]
                });
            }

            const draw = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
                ctx.font = '10px monospace';
                
                particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    
                    if (p.x < 0) p.x = canvas.width;
                    if (p.x > canvas.width) p.x = 0;
                    if (p.y < 0) p.y = canvas.height;
                    if (p.y > canvas.height) p.y = 0;
                    
                    ctx.fillText(p.char, p.x, p.y);
                    
                    if (Math.random() > 0.99) {
                        p.char = this.alphabet[Math.floor(Math.random() * this.alphabet.length)];
                    }
                });
                
                requestAnimationFrame(draw);
            };
            draw();
        }
    }

    // Initialize on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => new SymmetricEncryptionSim(SIM_CONTAINER_ID));
    } else {
        new SymmetricEncryptionSim(SIM_CONTAINER_ID);
    }
})();
