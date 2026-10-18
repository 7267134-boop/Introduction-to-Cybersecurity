/**
 * Chapter 3 Simulations - High-End Interactive Visualizers
 */

console.log("SIMULATIONS_CHAP3.JS IS LOADING!");

// ==========================================
// SIM 1: Auth Factors (MFA Engine)
// ==========================================
class SimAuthFactors {
    constructor(container) {
        this.container = container;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.className = 'w-full bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-700 relative overflow-hidden font-sans';
        
        // CSS for massive interactive dashboard
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes pulse-border {
                0% { border-color: rgba(59, 130, 246, 0.3); }
                50% { border-color: rgba(59, 130, 246, 0.8); box-shadow: 0 0 15px rgba(59, 130, 246, 0.5); }
                100% { border-color: rgba(59, 130, 246, 0.3); }
            }
            @keyframes data-flow {
                0% { left: 0%; opacity: 0; }
                20% { opacity: 1; }
                80% { opacity: 1; }
                100% { left: 100%; opacity: 0; }
            }
            @keyframes flash-red {
                0%, 100% { background-color: rgba(225, 29, 72, 0.05); }
                50% { background-color: rgba(225, 29, 72, 0.3); }
            }
            @keyframes flash-green {
                0%, 100% { background-color: rgba(16, 185, 129, 0.05); }
                50% { background-color: rgba(16, 185, 129, 0.3); }
            }
            .glass-box {
                background: rgba(15, 23, 42, 0.7);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.1);
            }
            .factor-btn { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
            .factor-btn:hover { transform: translateY(-2px); }
            .factor-btn.active { border-color: #06b6d4; background: rgba(6, 182, 212, 0.15); box-shadow: inset 0 0 10px rgba(6, 182, 212, 0.2); }
            
            .attack-btn { transition: all 0.3s; }
            .attack-btn:hover:not(:disabled) { transform: scale(1.02); }
            .attack-btn:disabled { opacity: 0.5; cursor: not-allowed; }
            
            .packet {
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background: #06b6d4;
                box-shadow: 0 0 10px #06b6d4;
                animation: data-flow 2s infinite linear;
                z-index: 20;
            }
            .packet.success { background: #10b981; box-shadow: 0 0 10px #10b981; }
            .packet.fail { background: #ef4444; box-shadow: 0 0 10px #ef4444; }
            
            .pipe {
                position: relative;
                height: 4px;
                background: rgba(255,255,255,0.1);
                border-radius: 2px;
                overflow: hidden;
            }
            
            .console-line { font-family: 'Fira Code', monospace; font-size: 0.75rem; margin-bottom: 4px; opacity: 0; animation: fadeIn 0.3s forwards; }
            @keyframes fadeIn { to { opacity: 1; } }
            
            .custom-scroll::-webkit-scrollbar { width: 5px; }
            .custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); }
            .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
        `;
        this.container.appendChild(style);

        // State Management
        this.state = {
            factors: {
                knows: { id: 'knows', active: false, name: 'Password', icon: 'fa-key', color: 'blue' },
                possesses: { id: 'possesses', active: false, name: 'Smart Card', icon: 'fa-id-card', color: 'emerald' },
                inherent: { id: 'inherent', active: false, name: 'Fingerprint', icon: 'fa-fingerprint', color: 'purple' },
                location: { id: 'location', active: false, name: 'Office IP', icon: 'fa-map-marker-alt', color: 'rose' }
            },
            attackVectors: {
                phishing: { id: 'phishing', name: 'Phishing (גניבת סיסמה)', defeats: ['knows'] },
                theft: { id: 'theft', name: 'Physical Theft (גניבת כרטיס)', defeats: ['possesses'] },
                spoof: { id: 'spoof', name: 'IP Spoofing (זיוף מיקום)', defeats: ['location'] },
                rubber: { id: 'rubber', name: 'Rubber Finger (זיוף ביומטרי)', defeats: ['inherent'] },
                combo: { id: 'combo', name: 'Advanced APT (פישינג + זיוף IP)', defeats: ['knows', 'location'] }
            },
            isAttacking: false,
            breached: false
        };

        this.renderUI();
        this.attachEvents();
    }

    renderUI() {
        const header = document.createElement('div');
        header.className = 'text-center mb-6 border-b border-slate-700 pb-4';
        header.innerHTML = `
            <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 mb-2 font-heebo">
                מעבדת תכנון MFA (Multi-Factor Authentication)
            </h3>
            <p class="text-slate-400 text-sm">הרכב את חומת המגן שלך ובחן אותה מול מתקפות סייבר אמיתיות.</p>
        `;
        this.container.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 rtl';
        grid.dir = 'rtl';

        // LEFT: Defender Toolkit
        const defenderPanel = document.createElement('div');
        defenderPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        defenderPanel.innerHTML = `
            <div class="glass-box rounded-2xl p-5 border-t-4 border-t-blue-500 h-full flex flex-col">
                <div class="flex items-center gap-3 mb-6">
                    <div class="w-10 h-10 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400">
                        <i class="fas fa-shield-alt text-xl"></i>
                    </div>
                    <div>
                        <h4 class="font-bold text-slate-200">ארגז הכלים של המגן</h4>
                        <p class="text-xs text-slate-500">בחר אמצעי אימות להפעלת מדיניות ה-MFA</p>
                    </div>
                </div>
                
                <div class="space-y-3 flex-1" id="mfa-factors-list">
                    <!-- Dynamic Factors -->
                </div>
                
                <div class="mt-6 p-4 bg-slate-800/80 rounded-xl border border-slate-700">
                    <div class="text-xs text-slate-400 mb-2">סטטוס הגנה אקטיבית:</div>
                    <div id="mfa-status-badge" class="text-sm font-bold bg-rose-900/50 text-rose-400 p-2 rounded text-center border border-rose-900">
                        סכנה: לא נבחרו אמצעי אימות!
                    </div>
                </div>
            </div>
        `;

        // CENTER: Live Network Flow
        const centerPanel = document.createElement('div');
        centerPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        centerPanel.innerHTML = `
            <div class="glass-box rounded-2xl p-5 border-t-4 border-t-emerald-500 h-full flex flex-col items-center relative overflow-hidden" id="network-panel">
                <div class="absolute inset-0 bg-slate-900/50 z-0"></div>
                
                <h4 class="font-bold text-slate-200 mb-8 relative z-10">תעבורת רשת חיה</h4>
                
                <!-- Client -->
                <div class="relative z-10 w-24 h-24 bg-slate-800 border-2 border-slate-600 rounded-2xl flex flex-col items-center justify-center mb-10 shadow-lg" id="client-node">
                    <i class="fas fa-laptop text-3xl text-slate-400 mb-2" id="client-icon"></i>
                    <span class="text-xs text-slate-500 font-mono">Client</span>
                </div>
                
                <!-- Connection Pipe -->
                <div class="relative z-10 w-full px-8 -my-6 flex flex-col gap-2 items-center" id="connection-pipes">
                    <!-- Pipes rendered dynamically -->
                    <div class="text-xs text-slate-600 font-mono">ממתין להגדרת גורמים...</div>
                </div>
                
                <!-- Server -->
                <div class="relative z-10 w-24 h-24 bg-slate-800 border-2 border-emerald-600/50 rounded-2xl flex flex-col items-center justify-center mt-10 shadow-lg shadow-emerald-900/20" id="server-node">
                    <i class="fas fa-server text-3xl text-emerald-500 mb-2"></i>
                    <span class="text-xs text-emerald-600 font-mono">Verifier</span>
                </div>
                
                <!-- Screen Overlay -->
                <div id="auth-overlay" class="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 hidden backdrop-blur-sm transition-all duration-500">
                    <div class="text-center" id="auth-overlay-content">
                        <!-- Result -->
                    </div>
                </div>
            </div>
        `;

        // RIGHT: Attacker Arsenal
        const attackPanel = document.createElement('div');
        attackPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        attackPanel.innerHTML = `
            <div class="glass-box rounded-2xl p-5 border-t-4 border-t-rose-500 h-full flex flex-col">
                <div class="flex items-center gap-3 mb-6">
                    <div class="w-10 h-10 rounded-full bg-rose-900/50 flex items-center justify-center text-rose-400">
                        <i class="fas fa-user-secret text-xl"></i>
                    </div>
                    <div>
                        <h4 class="font-bold text-slate-200">ארסנל התוקף</h4>
                        <p class="text-xs text-slate-500">שגר מתקפות ובחן את חסינות המערכת</p>
                    </div>
                </div>
                
                <div class="space-y-2 flex-1" id="attack-list">
                    <!-- Dynamic Attacks -->
                </div>
                
                <!-- Console -->
                <div class="mt-4 bg-black/80 rounded-xl border border-slate-700 h-32 p-3 custom-scroll overflow-y-auto flex flex-col justify-end relative">
                    <div class="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-black to-transparent z-10"></div>
                    <div id="sim-console" class="text-left w-full mt-auto pb-1" dir="ltr">
                        <div class="console-line text-slate-500">> System Initialized.</div>
                        <div class="console-line text-emerald-500">> Waiting for MFA config...</div>
                    </div>
                </div>
            </div>
        `;

        grid.appendChild(defenderPanel);
        grid.appendChild(centerPanel);
        grid.appendChild(attackPanel);
        this.container.appendChild(grid);

        // Cache UI elements
        this.ui = {
            factorsList: document.getElementById('mfa-factors-list'),
            attackList: document.getElementById('attack-list'),
            pipesContainer: document.getElementById('connection-pipes'),
            console: document.getElementById('sim-console'),
            statusBadge: document.getElementById('mfa-status-badge'),
            clientNode: document.getElementById('client-node'),
            serverNode: document.getElementById('server-node'),
            overlay: document.getElementById('auth-overlay'),
            overlayContent: document.getElementById('auth-overlay-content'),
            clientIcon: document.getElementById('client-icon')
        };

        this.populateFactors();
        this.populateAttacks();
        this.updatePipes();
    }

    populateFactors() {
        this.ui.factorsList.innerHTML = '';
        const factorsConfig = [
            { id: 'knows', name: '1. Something you Know', desc: 'סיסמה מורכבת (Password)', icon: 'fa-key', color: 'blue' },
            { id: 'possesses', name: '2. Something you Have', desc: 'כרטיס חכם (Smart Card)', icon: 'fa-id-card', color: 'emerald' },
            { id: 'inherent', name: '3. Something you Are', desc: 'סורק טביעת אצבע (Biometric)', icon: 'fa-fingerprint', color: 'purple' },
            { id: 'location', name: '4. Somewhere you Are', desc: 'זיהוי כתובת IP מאושרת', icon: 'fa-map-marker-alt', color: 'rose' }
        ];

        factorsConfig.forEach(f => {
            const btn = document.createElement('button');
            btn.className = `factor-btn w-full text-right p-3 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-700/50 flex items-center justify-between group`;
            btn.id = `factor-btn-${f.id}`;
            btn.innerHTML = `
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-${f.color}-400 border border-slate-700 group-hover:border-${f.color}-500/50 transition-colors">
                        <i class="fas ${f.icon}"></i>
                    </div>
                    <div>
                        <div class="font-bold text-slate-200 text-sm">${f.name}</div>
                        <div class="text-xs text-slate-500">${f.desc}</div>
                    </div>
                </div>
                <div class="w-5 h-5 rounded-full border-2 border-slate-600 flex items-center justify-center check-circle transition-colors">
                    <i class="fas fa-check text-xs text-transparent transition-colors check-icon"></i>
                </div>
            `;
            
            btn.onclick = () => this.toggleFactor(f.id, btn);
            this.ui.factorsList.appendChild(btn);
        });
    }

    populateAttacks() {
        this.ui.attackList.innerHTML = '';
        Object.values(this.state.attackVectors).forEach(attack => {
            const btn = document.createElement('button');
            btn.className = `attack-btn w-full p-3 rounded-lg border border-rose-900/50 bg-rose-950/30 hover:bg-rose-900/50 text-rose-300 font-medium text-sm flex items-center justify-between shadow-sm`;
            btn.innerHTML = `
                <span class="font-mono">${attack.name}</span>
                <i class="fas fa-biohazard text-rose-500 opacity-50"></i>
            `;
            btn.onclick = () => this.launchAttack(attack);
            this.ui.attackList.appendChild(btn);
        });
    }

    toggleFactor(factorId, btnEl) {
        if (this.state.isAttacking) return;
        
        this.state.factors[factorId].active = !this.state.factors[factorId].active;
        const isActive = this.state.factors[factorId].active;
        
        const checkCircle = btnEl.querySelector('.check-circle');
        const checkIcon = btnEl.querySelector('.check-icon');
        const color = this.state.factors[factorId].color;

        if (isActive) {
            btnEl.classList.add('active');
            checkCircle.className = `w-5 h-5 rounded-full border-2 border-${color}-500 bg-${color}-500/20 flex items-center justify-center check-circle transition-colors`;
            checkIcon.className = `fas fa-check text-xs text-${color}-400 transition-colors check-icon`;
            this.log(`> Factor activated: ${this.state.factors[factorId].name}`, 'info');
        } else {
            btnEl.classList.remove('active');
            checkCircle.className = `w-5 h-5 rounded-full border-2 border-slate-600 flex items-center justify-center check-circle transition-colors`;
            checkIcon.className = `fas fa-check text-xs text-transparent transition-colors check-icon`;
            this.log(`> Factor deactivated: ${this.state.factors[factorId].name}`, 'warn');
        }

        this.updateStatus();
        this.updatePipes();
    }

    updateStatus() {
        const activeCount = Object.values(this.state.factors).filter(f => f.active).length;
        const badge = this.ui.statusBadge;
        
        if (activeCount === 0) {
            badge.className = 'text-sm font-bold bg-rose-900/50 text-rose-400 p-2 rounded text-center border border-rose-900';
            badge.innerText = 'סכנה: לא נבחרו אמצעי אימות (גישה חופשית!)';
        } else if (activeCount === 1) {
            badge.className = 'text-sm font-bold bg-amber-900/50 text-amber-400 p-2 rounded text-center border border-amber-900';
            badge.innerText = 'חולשה: Single Factor (נקודת כשל יחידה)';
        } else if (activeCount === 2) {
            badge.className = 'text-sm font-bold bg-emerald-900/50 text-emerald-400 p-2 rounded text-center border border-emerald-900 shadow-[0_0_15px_rgba(16,185,129,0.2)]';
            badge.innerText = 'מוגן: Multi-Factor Authentication פעיל (2FA)';
        } else {
            badge.className = 'text-sm font-bold bg-cyan-900/50 text-cyan-400 p-2 rounded text-center border border-cyan-900 shadow-[0_0_15px_rgba(6,182,212,0.3)]';
            badge.innerText = `אבטחה עליונה: ${activeCount} גורמי אימות!`;
        }
    }

    updatePipes() {
        this.ui.pipesContainer.innerHTML = '';
        const activeFactors = Object.values(this.state.factors).filter(f => f.active);
        
        if (activeFactors.length === 0) {
            this.ui.pipesContainer.innerHTML = '<div class="text-xs text-slate-600 font-mono my-4 border border-dashed border-slate-700 p-2 rounded w-full text-center">Unauthenticated Open Pipe</div>';
            return;
        }

        activeFactors.forEach(f => {
            const wrap = document.createElement('div');
            wrap.className = 'w-full flex items-center gap-2';
            wrap.innerHTML = `
                <div class="text-[10px] font-mono text-${f.color}-500 w-16 text-right">${f.id.toUpperCase()}</div>
                <div class="pipe flex-1" id="pipe-${f.id}">
                    <!-- packet injected via JS -->
                </div>
            `;
            this.ui.pipesContainer.appendChild(wrap);
        });
    }

    log(msg, type = 'info') {
        const line = document.createElement('div');
        line.className = 'console-line';
        if (type === 'info') line.classList.add('text-cyan-400');
        else if (type === 'warn') line.classList.add('text-amber-400');
        else if (type === 'error') line.classList.add('text-rose-400');
        else if (type === 'success') line.classList.add('text-emerald-400');
        else line.classList.add('text-slate-400');
        
        line.innerText = msg;
        this.ui.console.appendChild(line);
        this.ui.console.scrollTop = this.ui.console.scrollHeight;
    }

    async launchAttack(attackVector) {
        if (this.state.isAttacking) return;
        this.state.isAttacking = true;
        
        // Disable attack buttons
        document.querySelectorAll('.attack-btn, .factor-btn').forEach(b => b.disabled = true);
        
        this.log('---------------------------', 'default');
        this.log(`> INITIATING ATTACK: ${attackVector.id.toUpperCase()}`, 'error');
        this.log(`> Attack Vector targets: [${attackVector.defeats.join(', ')}]`, 'warn');
        
        this.ui.clientNode.classList.add('border-rose-500');
        this.ui.clientIcon.classList.replace('fa-laptop', 'fa-skull-crossbones');
        this.ui.clientIcon.classList.replace('text-slate-400', 'text-rose-500');
        
        const activeFactors = Object.values(this.state.factors).filter(f => f.active);
        
        if (activeFactors.length === 0) {
            this.log('> No auth factors configured. System is entirely open.', 'error');
            await this.simulateDelay(800);
            this.finishAttack(false, "פריצה הושלמה! אין הגנות כלל.");
            return;
        }

        // Test each active factor against the attack
        let totalSuccess = true;
        
        for (let i = 0; i < activeFactors.length; i++) {
            const factor = activeFactors[i];
            const pipe = document.getElementById(`pipe-${factor.id}`);
            
            // Animation packet
            const packet = document.createElement('div');
            packet.className = 'packet';
            pipe.appendChild(packet);
            
            this.log(`> Testing factor [${factor.id.toUpperCase()}] against attack...`);
            await this.simulateDelay(1000);
            
            const isDefeated = attackVector.defeats.includes(factor.id);
            
            if (isDefeated) {
                packet.classList.add('success'); // Green for attacker (red for defender)
                this.log(`> [VULNERABILITY EXPLOITED] Factor ${factor.name} bypassed!`, 'error');
                pipe.style.background = 'rgba(225, 29, 72, 0.2)';
            } else {
                packet.classList.add('fail'); // Red for attacker (blocked)
                this.log(`> [ACCESS DENIED] Attack blocked by ${factor.name}.`, 'success');
                pipe.style.background = 'rgba(16, 185, 129, 0.2)';
                totalSuccess = false;
                break; // One secure factor blocks the whole attempt!
            }
        }
        
        await this.simulateDelay(1000);
        
        if (totalSuccess) {
            this.finishAttack(false, "המתקפה הצליחה! ה-Verifier אישר גישה.");
        } else {
            this.finishAttack(true, "המתקפה נכשלה! MFA חסם את הפריצה.");
        }
    }
    
    simulateDelay(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    finishAttack(isSecure, message) {
        this.ui.overlay.classList.remove('hidden');
        
        if (isSecure) {
            this.ui.overlayContent.innerHTML = `
                <div class="w-24 h-24 rounded-full bg-emerald-900/80 border-4 border-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                    <i class="fas fa-shield-check text-5xl text-emerald-400"></i>
                </div>
                <h2 class="text-3xl font-black text-emerald-400 mb-2">נחסם בהצלחה</h2>
                <p class="text-emerald-200">${message}</p>
                <button class="mt-6 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors" id="btn-close-overlay">שחזר מערכת</button>
            `;
            document.getElementById('network-panel').style.animation = 'flash-green 1s ease-out';
            this.log(`> SYSTEM SECURE. Intrusion prevented.`, 'success');
        } else {
            this.ui.overlayContent.innerHTML = `
                <div class="w-24 h-24 rounded-full bg-rose-900/80 border-4 border-rose-500 flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(225,29,72,0.5)]">
                    <i class="fas fa-radiation text-5xl text-rose-400"></i>
                </div>
                <h2 class="text-3xl font-black text-rose-400 mb-2">המערכת נפרצה!</h2>
                <p class="text-rose-200">${message}</p>
                <button class="mt-6 px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg transition-colors" id="btn-close-overlay">אתחל סימולציה</button>
            `;
            document.getElementById('network-panel').style.animation = 'flash-red 1s ease-out';
            this.log(`> SYSTEM BREACHED. Critical failure.`, 'error');
        }

        document.getElementById('btn-close-overlay').onclick = () => this.resetSimulation();
    }

    resetSimulation() {
        this.ui.overlay.classList.add('hidden');
        document.getElementById('network-panel').style.animation = 'none';
        
        this.ui.clientNode.classList.remove('border-rose-500');
        this.ui.clientIcon.classList.replace('fa-skull-crossbones', 'fa-laptop');
        this.ui.clientIcon.classList.replace('text-rose-500', 'text-slate-400');
        
        this.updatePipes();
        
        this.state.isAttacking = false;
        document.querySelectorAll('.attack-btn, .factor-btn').forEach(b => b.disabled = false);
        this.log('> System reset. Ready for new configuration.', 'info');
    }
}

// ==========================================
// SIM 2: NIST Risk Matrix (Assurance Levels)
// PREMIUM REWRITE
// ==========================================
class SimNistRiskMatrix {
    constructor(container) {
        this.container = container;
        this.isPlaying = false;
        this.autoPlayInterval = null;
        
        this.state = {
            scenario: 'bank',
            ial: 1,
            aal: 1,
            scenarios: {
                forum: { title: 'פורום קריאת ספרים', icon: '💬', reqIal: 1, reqAal: 1, color: 'emerald', desc: 'אין מידע רגיש. סיכון מינימלי.' },
                bank: { title: 'אפליקציית בנקאות', icon: '🏛️', reqIal: 2, reqAal: 2, color: 'blue', desc: 'העברות כספים. סיכון פיננסי.' },
                gov: { title: 'כור גרעיני / תשתיות', icon: '☢️', reqIal: 3, reqAal: 3, color: 'rose', desc: 'סכנת חיים. סיכון לאומי קריטי.' }
            }
        };
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.style.cssText = 'width: 100%; background: #0f172a; border-radius: 1.25rem; padding: 1.5rem; box-shadow: 0 10px 30px rgba(0,0,0,0.5); border: 2px solid #334155; position: relative; font-family: "Heebo", sans-serif; color: #f8fafc; min-height: 480px; box-sizing: border-box;';
        this.container.dir = 'rtl';

        this.renderUI();
        this.bindEvents();
        this.updateEngine();
    }

    renderUI() {
        const uiHTML = `
            <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                <!-- Header -->
                <div style="text-align: center; margin-bottom: 1rem; border-bottom: 1px solid #334155; padding-bottom: 0.75rem;">
                    <h3 style="font-size: 1.5rem; font-weight: 900; color: #38bdf8; margin-bottom: 0.25rem; text-shadow: 0 0 10px rgba(56,189,248,0.3);">
                        מנוע ניהול סיכונים ודרגות ביטחון (NIST SP 800-63)
                    </h3>
                    <p style="color: #94a3b8; font-size: 0.85rem; margin: 0;">התאימו את רמת האימות (AAL) ורמת הזהות (IAL) לדרישות הסיכון של הארגון.</p>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: stretch;">
                    <!-- Top/Left: Scenarios -->
                    <div style="flex: 1; min-width: 220px; background: rgba(30,41,59,0.6); border-radius: 0.75rem; padding: 1rem; border: 1px solid #475569;">
                        <div style="color: #cbd5e1; font-weight: bold; font-size: 0.85rem; margin-bottom: 0.75rem;">1. בחירת תרחיש יישום:</div>
                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                            <div class="nist-scen-btn" data-val="forum" style="background: #1e293b; border: 1px solid #475569; border-radius: 0.5rem; padding: 0.6rem; cursor: pointer; display: flex; align-items: center; gap: 0.75rem; transition: all 0.2s;">
                                <span style="font-size: 1.5rem;">💬</span>
                                <div>
                                    <div style="font-weight: bold; font-size: 0.85rem; color: #f8fafc;">פורום ציבורי</div>
                                    <div style="font-size: 0.7rem; color: #94a3b8;">סיכון קל בלבד (IAL1 / AAL1)</div>
                                </div>
                            </div>
                            <div class="nist-scen-btn" data-val="bank" style="background: #1e293b; border: 1px solid #475569; border-radius: 0.5rem; padding: 0.6rem; cursor: pointer; display: flex; align-items: center; gap: 0.75rem; transition: all 0.2s;">
                                <span style="font-size: 1.5rem;">🏛️</span>
                                <div>
                                    <div style="font-weight: bold; font-size: 0.85rem; color: #f8fafc;">אפליקציית בנק</div>
                                    <div style="font-size: 0.7rem; color: #94a3b8;">סיכון פיננסי בינוני (IAL2 / AAL2)</div>
                                </div>
                            </div>
                            <div class="nist-scen-btn" data-val="gov" style="background: #1e293b; border: 1px solid #475569; border-radius: 0.5rem; padding: 0.6rem; cursor: pointer; display: flex; align-items: center; gap: 0.75rem; transition: all 0.2s;">
                                <span style="font-size: 1.5rem;">☢️</span>
                                <div>
                                    <div style="font-weight: bold; font-size: 0.85rem; color: #f8fafc;">כור גרעיני</div>
                                    <div style="font-size: 0.7rem; color: #94a3b8;">סכנת חיים קריטית (IAL3 / AAL3)</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Middle: IAL & AAL Selectors -->
                    <div style="flex: 1.2; min-width: 240px; display: flex; flex-direction: column; gap: 0.75rem;">
                        <!-- IAL -->
                        <div style="background: rgba(30,41,59,0.6); border-radius: 0.75rem; padding: 0.75rem; border: 1px solid #475569;">
                            <div style="color: #c084fc; font-weight: bold; font-size: 0.8rem; margin-bottom: 0.5rem;">IAL (Identity Assurance):</div>
                            <div style="display: flex; gap: 0.35rem;">
                                <button class="nist-ial-btn" data-val="1" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">IAL 1 (הצהרה)</button>
                                <button class="nist-ial-btn" data-val="2" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">IAL 2 (ת"ז)</button>
                                <button class="nist-ial-btn" data-val="3" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">IAL 3 (פנים מול פנים)</button>
                            </div>
                        </div>
                        <!-- AAL -->
                        <div style="background: rgba(30,41,59,0.6); border-radius: 0.75rem; padding: 0.75rem; border: 1px solid #475569;">
                            <div style="color: #38bdf8; font-weight: bold; font-size: 0.8rem; margin-bottom: 0.5rem;">AAL (Authenticator Assurance):</div>
                            <div style="display: flex; gap: 0.35rem;">
                                <button class="nist-aal-btn" data-val="1" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">AAL 1 (סיסמה)</button>
                                <button class="nist-aal-btn" data-val="2" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">AAL 2 (MFA / 2FA)</button>
                                <button class="nist-aal-btn" data-val="3" style="flex: 1; padding: 0.4rem; background: #1e293b; border: 1px solid #475569; color: #cbd5e1; border-radius: 0.35rem; font-size: 0.75rem; font-weight: bold; cursor: pointer;">AAL 3 (חומרה קריפטו)</button>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Gauges & Feedback -->
                    <div style="flex: 1; min-width: 220px; background: rgba(30,41,59,0.6); border-radius: 0.75rem; padding: 1rem; border: 1px solid #475569; display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="font-weight: bold; color: #f8fafc; font-size: 0.85rem; margin-bottom: 0.5rem;">מדדי ניתוח סיכונים:</div>
                        
                        <div style="margin-bottom: 0.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: bold; margin-bottom: 0.2rem;">
                                <span style="color: #10b981;">רמת אבטחה (Security):</span>
                                <span style="color: #10b981;" id="nist-sec-val">0%</span>
                            </div>
                            <div style="height: 8px; width: 100%; background: #0f172a; border-radius: 4px; overflow: hidden;">
                                <div id="nist-sec-bar" style="height: 100%; background: #10b981; width: 0%; transition: width 0.4s;"></div>
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 0.75rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: bold; margin-bottom: 0.2rem;">
                                <span style="color: #f59e0b;">חיכוך משתמש (Friction):</span>
                                <span style="color: #f59e0b;" id="nist-fric-val">0%</span>
                            </div>
                            <div style="height: 8px; width: 100%; background: #0f172a; border-radius: 4px; overflow: hidden;">
                                <div id="nist-fric-bar" style="height: 100%; background: #f59e0b; width: 0%; transition: width 0.4s;"></div>
                            </div>
                        </div>
                        
                        <div id="nist-feedback" style="padding: 0.6rem; border-radius: 0.5rem; text-align: center; font-weight: bold; font-size: 0.8rem; border: 1px solid #475569; background: #0f172a;">
                            מחשב תוצאה...
                        </div>
                    </div>
                </div>

                <!-- Footer Controls -->
                <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #334155; padding-top: 0.75rem;">
                    <button id="btn-reset-nist" style="padding: 0.5rem 1.25rem; background: transparent; color: #94a3b8; font-weight: 800; border-radius: 0.5rem; border: 1px solid #475569; cursor: pointer; transition: all 0.2s; font-size: 0.85rem;">איפוס מלא</button>
                    <button id="btn-auto-nist" style="padding: 0.5rem 1.5rem; background: #38bdf8; color: #0f172a; font-weight: 800; border-radius: 0.5rem; border: none; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 15px rgba(56,189,248,0.3); transition: all 0.2s; font-size: 0.85rem;">
                        <span id="auto-icon-nist">▶️</span>
                        <span id="auto-text-nist">הפעל סימולציה אוטומטית</span>
                    </button>
                </div>
            </div>
        `;
        this.container.innerHTML = uiHTML;
        
        this.elements = {
            secBar: this.container.querySelector('#nist-sec-bar'),
            fricBar: this.container.querySelector('#nist-fric-bar'),
            secVal: this.container.querySelector('#nist-sec-val'),
            fricVal: this.container.querySelector('#nist-fric-val'),
            feedback: this.container.querySelector('#nist-feedback'),
            scenBtns: this.container.querySelectorAll('.nist-scen-btn'),
            ialBtns: this.container.querySelectorAll('.nist-ial-btn'),
            aalBtns: this.container.querySelectorAll('.nist-aal-btn'),
            resetBtn: this.container.querySelector('#btn-reset-nist'),
            autoBtn: this.container.querySelector('#btn-auto-nist')
        };
    }

    bindEvents() {
        this.elements.scenBtns.forEach(card => {
            card.addEventListener('click', () => {
                this.state.scenario = card.dataset.val;
                this.updateEngine();
            });
        });
        
        this.elements.ialBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.state.ial = parseInt(btn.dataset.val);
                this.updateEngine();
            });
        });
        
        this.elements.aalBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.state.aal = parseInt(btn.dataset.val);
                this.updateEngine();
            });
        });

        this.elements.resetBtn.addEventListener('click', () => {
            this.stopAuto();
            this.state.scenario = 'bank';
            this.state.ial = 1;
            this.state.aal = 1;
            this.updateEngine();
        });

        this.elements.autoBtn.addEventListener('click', () => {
            if (this.isPlaying) this.stopAuto();
            else this.startAuto();
        });
    }

    updateEngine() {
        const scenData = this.state.scenarios[this.state.scenario];
        
        this.elements.scenBtns.forEach(c => {
            if (c.dataset.val === this.state.scenario) {
                c.style.borderColor = '#38bdf8';
                c.style.background = 'rgba(56,189,248,0.15)';
            } else {
                c.style.borderColor = '#475569';
                c.style.background = '#1e293b';
            }
        });
        
        this.elements.ialBtns.forEach(b => {
            if (parseInt(b.dataset.val) === this.state.ial) {
                b.style.borderColor = '#c084fc';
                b.style.background = 'rgba(192,132,252,0.2)';
                b.style.color = '#fff';
            } else {
                b.style.borderColor = '#475569';
                b.style.background = '#1e293b';
                b.style.color = '#cbd5e1';
            }
        });
        
        this.elements.aalBtns.forEach(b => {
            if (parseInt(b.dataset.val) === this.state.aal) {
                b.style.borderColor = '#38bdf8';
                b.style.background = 'rgba(56,189,248,0.2)';
                b.style.color = '#fff';
            } else {
                b.style.borderColor = '#475569';
                b.style.background = '#1e293b';
                b.style.color = '#cbd5e1';
            }
        });

        const maxScore = 6;
        const currentScore = this.state.ial + this.state.aal;
        const secPercent = (currentScore / maxScore) * 100;
        
        let fricScore = 0;
        if(this.state.ial === 1) fricScore += 10;
        if(this.state.ial === 2) fricScore += 40;
        if(this.state.ial === 3) fricScore += 80;
        
        if(this.state.aal === 1) fricScore += 5;
        if(this.state.aal === 2) fricScore += 25;
        if(this.state.aal === 3) fricScore += 70;
        
        const fricPercent = Math.min(100, Math.max(0, fricScore / 1.5));

        this.elements.secBar.style.width = secPercent + '%';
        this.elements.fricBar.style.width = fricPercent + '%';
        this.elements.secVal.textContent = Math.round(secPercent) + '%';
        this.elements.fricVal.textContent = Math.round(fricPercent) + '%';

        const fb = this.elements.feedback;
        if (this.state.ial < scenData.reqIal || this.state.aal < scenData.reqAal) {
            fb.style.borderColor = '#ef4444';
            fb.style.background = 'rgba(239,68,68,0.15)';
            fb.style.color = '#ef4444';
            fb.innerHTML = '⚠️ הגנה חלשה מדי!<br><span style="font-weight: normal; font-size: 0.75rem; color: #fca5a5;">תתרחש פריצה בגלל תת-אבטחה.</span>';
        } else if (this.state.ial > scenData.reqIal || this.state.aal > scenData.reqAal) {
            fb.style.borderColor = '#f59e0b';
            fb.style.background = 'rgba(245,158,11,0.15)';
            fb.style.color = '#f59e0b';
            fb.innerHTML = '💸 בזבוז וסירוב משתמשים (Overkill)<br><span style="font-weight: normal; font-size: 0.75rem; color: #fde68a;">דרישות מחמירות מדי עבור תרחיש זה.</span>';
        } else {
            fb.style.borderColor = '#10b981';
            fb.style.background = 'rgba(16,185,129,0.15)';
            fb.style.color = '#10b981';
            fb.innerHTML = '✅ ארכיטקטורת NIST מושלמת!<br><span style="font-weight: normal; font-size: 0.75rem; color: #6ee7b7;">איזון מדויק בין אבטחה לשימושיות.</span>';
        }
    }

    async startAuto() {
        this.isPlaying = true;
        this.container.querySelector('#auto-icon-nist').textContent = '⏸️';
        this.container.querySelector('#auto-text-nist').textContent = 'עצור סימולציה';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        // Step 1: Forum with weak security -> Perfect
        if (!this.isPlaying) return;
        this.state.scenario = 'forum'; this.state.ial = 1; this.state.aal = 1; this.updateEngine();
        await sleep(2500);
        
        // Step 2: Bank app with weak security -> Fail
        if (!this.isPlaying) return;
        this.state.scenario = 'bank'; this.state.ial = 1; this.state.aal = 1; this.updateEngine();
        await sleep(2500);

        // Step 3: Bank app with proper security -> Perfect
        if (!this.isPlaying) return;
        this.state.scenario = 'bank'; this.state.ial = 2; this.state.aal = 2; this.updateEngine();
        await sleep(2500);

        // Step 4: Nuclear plant with proper security -> Perfect
        if (!this.isPlaying) return;
        this.state.scenario = 'gov'; this.state.ial = 3; this.state.aal = 3; this.updateEngine();
        await sleep(2500);

        this.stopAuto();
    }

    stopAuto() {
        this.isPlaying = false;
        this.container.querySelector('#auto-icon-nist').textContent = '▶️';
        this.container.querySelector('#auto-text-nist').textContent = 'הפעל סימולציה אוטומטית';
    }
}


// ==========================================
// SIM 3: Brute Force & Rainbow Tables (Module 3)
// ==========================================
class SimRainbow {
    constructor(container) {
        this.container = container;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.className = 'w-full bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 relative overflow-hidden font-sans';
        
        // CSS for animations
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes scanline {
                0% { transform: translateY(-100%); }
                100% { transform: translateY(100%); }
            }
            .scanline {
                position: absolute;
                top: 0; left: 0; right: 0; bottom: 0;
                background: linear-gradient(to bottom, transparent 50%, rgba(34, 211, 238, 0.05) 51%, transparent 100%);
                background-size: 100% 4px;
                pointer-events: none;
                z-index: 10;
            }
            .glass-panel {
                background: rgba(15, 23, 42, 0.6);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.05);
            }
            .hash-stream { font-family: 'Courier New', monospace; font-size: 0.8rem; line-height: 1.2; }
            .glow-text { text-shadow: 0 0 10px currentColor; }
            .custom-scrollbar::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(34, 211, 238, 0.3); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34, 211, 238, 0.6); }
        `;
        this.container.appendChild(style);

        // Header
        const header = document.createElement('div');
        header.className = 'text-center mb-8 relative z-20';
        header.innerHTML = `
            <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-3" style="font-family: 'Heebo', sans-serif;">
                <i class="fas fa-unlock-alt mr-2"></i> מעבדת פיצוח סיסמאות
            </h3>
            <p class="text-slate-400" dir="rtl">התנסות מעשית בכוח גס (Brute Force), טבלאות קשת (Rainbow Tables) והוספת מלח (Salt)</p>
        `;
        this.container.appendChild(header);

        // Scanline overlay
        const scanline = document.createElement('div');
        scanline.className = 'scanline';
        this.container.appendChild(scanline);

        // Main grid
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-20' ;
        grid.dir = 'rtl';

        // Left Panel - Dictionary / Rainbow Table
        const leftPanel = document.createElement('div');
        leftPanel.className = 'lg:col-span-4 glass-panel rounded-2xl p-5 flex flex-col';
        leftPanel.innerHTML = `
            <h4 class="text-cyan-400 font-bold mb-4 flex items-center justify-between border-b border-slate-700 pb-2">
                <span><i class="fas fa-database"></i> מסד נתונים (תוקף)</span>
                <span class="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300" id="db-type">מילון סיסמאות</span>
            </h4>
            <div id="sim3-db-list" class="flex-1 overflow-y-auto max-h-80 space-y-2 pl-2 custom-scrollbar" dir="ltr"></div>
        `;

        // Middle Panel - Attacker Engine
        const midPanel = document.createElement('div');
        midPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        
        // Mode selector
        const modeSelector = document.createElement('div');
        modeSelector.className = 'glass-panel rounded-2xl p-4 flex justify-between bg-slate-800/80';
        modeSelector.innerHTML = `
            <button id="sim3-mode-brute" class="flex-1 py-2 text-sm font-bold rounded-lg bg-cyan-600 text-white shadow-lg shadow-cyan-900/50 transition-all">Brute Force</button>
            <button id="sim3-mode-rainbow" class="flex-1 py-2 text-sm font-bold rounded-lg text-slate-400 hover:text-white transition-all mx-2">Rainbow</button>
            <button id="sim3-mode-salt" class="flex-1 py-2 text-sm font-bold rounded-lg text-slate-400 hover:text-white transition-all">Salt Defense</button>
        `;
        midPanel.appendChild(modeSelector);

        // Action console
        const actionConsole = document.createElement('div');
        actionConsole.className = 'glass-panel rounded-2xl p-5 flex-1 flex flex-col items-center justify-center border border-cyan-900/30 relative overflow-hidden';
        actionConsole.innerHTML = `
            <div class="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent"></div>
            <div class="relative z-10 w-full text-center">
                <div class="text-slate-400 text-sm mb-2">פעולה נוכחית</div>
                <div id="sim3-current-action" class="text-xl font-bold text-cyan-300 font-mono mb-6 h-8 flex items-center justify-center glow-text" dir="ltr">ממתין להפעלה...</div>
                
                <div class="flex justify-center gap-4 w-full" dir="ltr">
                    <button id="sim3-btn-start" class="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-green-900/50 transition-all flex items-center gap-2">
                        <i class="fas fa-play"></i> Start Attack
                    </button>
                    <button id="sim3-btn-reset" class="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-5 rounded-xl transition-all">
                        <i class="fas fa-redo"></i>
                    </button>
                </div>
            </div>
            
            <div class="w-full mt-6 bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-700">
                <div id="sim3-progress" class="bg-gradient-to-l from-cyan-500 to-blue-500 h-full w-0 transition-all duration-300"></div>
            </div>
        `;
        midPanel.appendChild(actionConsole);

        // Right Panel - Target Server
        const rightPanel = document.createElement('div');
        rightPanel.className = 'lg:col-span-4 glass-panel rounded-2xl p-5 border border-rose-900/30 flex flex-col';
        rightPanel.innerHTML = `
            <h4 class="text-rose-400 font-bold mb-4 flex items-center justify-between border-b border-slate-700 pb-2">
                <span><i class="fas fa-server"></i> שרת מטרה (קורבן)</span>
                <span class="text-xs bg-rose-900/50 px-2 py-1 rounded text-rose-200">Database</span>
            </h4>
            
            <div class="bg-slate-900 rounded-xl p-4 border border-slate-800 mb-4" dir="ltr">
                <div class="text-xs text-slate-500 mb-1">Target User</div>
                <div class="font-bold text-slate-200">admin@company.com</div>
                
                <div class="mt-4 text-xs text-slate-500 mb-1 flex justify-between">
                    <span>Leaked Hash:</span>
                    <span id="sim3-salt-badge" class="hidden text-amber-400 font-bold bg-amber-900/30 px-1 rounded">+ Salt</span>
                </div>
                <div id="sim3-target-hash" class="font-mono text-sm text-rose-300 break-all bg-rose-950/50 p-2 rounded border border-rose-900/50">
                    d033e22ae348aeb5660fc2140aec35850c4da997
                </div>
            </div>

            <div class="flex-1 bg-black/40 rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-y-auto hash-stream text-emerald-500 custom-scrollbar" id="sim3-logs" dir="ltr">
                > System initialized.<br>
                > Target hash acquired.<br>
            </div>
        `;

        grid.appendChild(leftPanel);
        grid.appendChild(midPanel);
        grid.appendChild(rightPanel);
        this.container.appendChild(grid);

        // --- Logic & State ---
        this.state = {
            mode: 'brute', // 'brute', 'rainbow', 'salt'
            isRunning: false,
            progress: 0,
            targetPassword: 'admin',
            salt: 'X9z!',
            dictionary: ['123456', 'password', 'qwerty', '123456789', '12345', '1234', '111111', '1234567', 'dragon', 'admin', 'letmein', 'computer'],
            rainbowTable: null,
            timer: null,
            currentIndex: 0
        };

        // Cache elements
        this.ui = {
            dbList: document.getElementById('sim3-db-list'),
            dbType: document.getElementById('sim3-db-type'),
            btnBrute: document.getElementById('sim3-mode-brute'),
            btnRainbow: document.getElementById('sim3-mode-rainbow'),
            btnSalt: document.getElementById('sim3-mode-salt'),
            btnStart: document.getElementById('sim3-btn-start'),
            btnReset: document.getElementById('sim3-btn-reset'),
            currentAction: document.getElementById('sim3-current-action'),
            progressBar: document.getElementById('sim3-progress'),
            targetHash: document.getElementById('sim3-target-hash'),
            saltBadge: document.getElementById('sim3-salt-badge'),
            logs: document.getElementById('sim3-logs'),
            dbTypeTitle: document.getElementById('db-type')
        };

        // Precompute Hashes (Mock SHA-1 for simulation)
        this.mockHash = (str) => {
            let hash = 0;
            for (let i = 0; i < str.length; i++) {
                let char = str.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash; 
            }
            return Math.abs(hash).toString(16).padStart(8, '0') + "c2140aec35850c4da997"; // fake long hash
        };

        this.generateRainbowTable = () => {
            let table = [];
            this.state.dictionary.forEach(word => {
                table.push({ word: word, hash: this.mockHash(word) });
            });
            return table.sort((a,b) => a.hash.localeCompare(b.hash));
        };
        this.state.rainbowTable = this.generateRainbowTable();

        this.attachEvents();
        this.setMode('brute');
    }

    attachEvents() {
        this.ui.btnBrute.addEventListener('click', () => this.setMode('brute'));
        this.ui.btnRainbow.addEventListener('click', () => this.setMode('rainbow'));
        this.ui.btnSalt.addEventListener('click', () => this.setMode('salt'));
        
        this.ui.btnStart.addEventListener('click', () => {
            if(this.state.isRunning) {
                this.stopAttack();
                this.ui.btnStart.innerHTML = '<i class="fas fa-play"></i> Resume';
                this.ui.btnStart.classList.replace('bg-amber-600', 'bg-green-600');
            } else {
                this.startAttack();
                this.ui.btnStart.innerHTML = '<i class="fas fa-pause"></i> Pause';
                this.ui.btnStart.classList.replace('bg-green-600', 'bg-amber-600');
            }
        });

        this.ui.btnReset.addEventListener('click', () => this.resetSim());
    }

    setMode(mode) {
        this.stopAttack();
        this.state.mode = mode;
        this.resetSim();

        // Update UI Tabs
        [this.ui.btnBrute, this.ui.btnRainbow, this.ui.btnSalt].forEach(btn => {
            btn.className = 'flex-1 py-2 text-sm font-bold rounded-lg text-slate-400 hover:text-white transition-all mx-1';
        });

        if(mode === 'brute') {
            this.ui.btnBrute.className = 'flex-1 py-2 text-sm font-bold rounded-lg bg-cyan-600 text-white shadow-lg shadow-cyan-900/50 transition-all mx-1';
            this.ui.dbTypeTitle.innerText = 'מילון סיסמאות נפוצות';
            this.ui.targetHash.innerText = this.mockHash(this.state.targetPassword);
            this.ui.saltBadge.classList.add('hidden');
            this.log('> Mode set to: Dictionary Brute Force.');
        } else if(mode === 'rainbow') {
            this.ui.btnRainbow.className = 'flex-1 py-2 text-sm font-bold rounded-lg bg-purple-600 text-white shadow-lg shadow-purple-900/50 transition-all mx-1';
            this.ui.dbTypeTitle.innerText = 'טבלת קשת (Precomputed)';
            this.ui.targetHash.innerText = this.mockHash(this.state.targetPassword);
            this.ui.saltBadge.classList.add('hidden');
            this.log('> Mode set to: Rainbow Table lookup. O(1) time complexity expected.');
        } else if(mode === 'salt') {
            this.ui.btnSalt.className = 'flex-1 py-2 text-sm font-bold rounded-lg bg-emerald-600 text-white shadow-lg shadow-emerald-900/50 transition-all mx-1';
            this.ui.dbTypeTitle.innerText = 'Rainbow Table (Useless)';
            this.ui.targetHash.innerText = this.mockHash(this.state.targetPassword + this.state.salt);
            this.ui.saltBadge.classList.remove('hidden');
            this.ui.saltBadge.innerText = 'Salt: ' + this.state.salt;
            this.log('> Mode set to: Salted Hash Defense.');
        }

        this.renderDatabase();
    }

    renderDatabase() {
        this.ui.dbList.innerHTML = '';
        if(this.state.mode === 'brute') {
            this.state.dictionary.forEach((word, idx) => {
                const el = document.createElement('div');
                el.className = `p-2 bg-slate-800/50 rounded border border-slate-700 text-slate-300 font-mono text-sm flex justify-between items-center transition-all db-item-${idx}`;
                el.innerHTML = `<span>${idx+1}. ${word}</span> <i class="fas fa-arrow-left text-cyan-500 opacity-0 transition-opacity" id="ptr-${idx}"></i>`;
                this.ui.dbList.appendChild(el);
            });
        } else {
            this.state.rainbowTable.forEach((row, idx) => {
                const el = document.createElement('div');
                el.className = `p-2 bg-slate-800/50 rounded border border-slate-700 text-slate-300 font-mono text-xs flex justify-between items-center transition-all db-item-${idx}`;
                el.innerHTML = `<span class="text-purple-400 truncate w-24">${row.hash.substring(0,8)}...</span> <span class="text-slate-500">-></span> <span>${row.word}</span>`;
                this.ui.dbList.appendChild(el);
            });
        }
    }

    log(msg, type='info') {
        const line = document.createElement('div');
        line.innerHTML = msg;
        if(type === 'success') line.className = 'text-green-400 font-bold';
        if(type === 'error') line.className = 'text-rose-400 font-bold';
        this.ui.logs.appendChild(line);
        this.ui.logs.scrollTop = this.ui.logs.scrollHeight;
    }

    startAttack() {
        this.state.isRunning = true;
        
        if(this.state.mode === 'brute') {
            this.runBruteForce();
        } else if(this.state.mode === 'rainbow') {
            this.runRainbowTable();
        } else if(this.state.mode === 'salt') {
            this.runSaltDefense();
        }
    }

    stopAttack() {
        this.state.isRunning = false;
        clearInterval(this.state.timer);
    }

    resetSim() {
        this.stopAttack();
        this.state.progress = 0;
        this.state.currentIndex = 0;
        this.ui.progressBar.style.width = '0%';
        this.ui.currentAction.innerHTML = 'ממתין להפעלה...';
        this.ui.currentAction.className = 'text-xl font-bold text-cyan-300 font-mono mb-6 h-8 flex items-center justify-center glow-text';
        this.ui.btnStart.innerHTML = '<i class="fas fa-play"></i> Start Attack';
        this.ui.btnStart.className = 'bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-green-900/50 transition-all flex items-center gap-2';
        this.ui.logs.innerHTML = '> System initialized.<br>> Target hash acquired.<br>';
        this.renderDatabase();
    }

    runBruteForce() {
        this.state.timer = setInterval(() => {
            if(this.state.currentIndex >= this.state.dictionary.length) {
                this.finishFailed();
                return;
            }

            if(this.state.currentIndex > 0) {
                const prev = this.container.querySelector(`.db-item-${this.state.currentIndex-1}`);
                if(prev) {
                    prev.classList.remove('bg-cyan-900/50', 'border-cyan-500');
                    prev.querySelector('i').classList.add('opacity-0');
                }
            }

            const word = this.state.dictionary[this.state.currentIndex];
            const currEl = this.container.querySelector(`.db-item-${this.state.currentIndex}`);
            if(currEl) {
                currEl.classList.add('bg-cyan-900/50', 'border-cyan-500');
                currEl.querySelector('i').classList.remove('opacity-0');
                currEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }

            const computedHash = this.mockHash(word);
            this.ui.currentAction.innerHTML = `Hash('${word}') = <span class="text-xs ml-2">${computedHash.substring(0,8)}...</span>`;
            this.log(`Testing: ${word} -> ${computedHash.substring(0,8)}...`);

            this.state.progress = ((this.state.currentIndex + 1) / this.state.dictionary.length) * 100;
            this.ui.progressBar.style.width = this.state.progress + '%';

            if(word === this.state.targetPassword) {
                this.finishSuccess(word, 'green');
                if(currEl) currEl.classList.replace('bg-cyan-900/50', 'bg-green-900/80');
            } else {
                this.state.currentIndex++;
            }
        }, 600); // 600ms per iteration for visual effect
    }

    runRainbowTable() {
        let step = 0;
        this.state.timer = setInterval(() => {
            step++;
            if(step === 1) {
                this.ui.currentAction.innerHTML = `מחפש Hash בטבלה...`;
                this.ui.progressBar.style.width = '30%';
                this.log(`O(1) Lookup for: ${this.ui.targetHash.innerText.substring(0,8)}...`);
            } else if(step === 2) {
                const foundIdx = this.state.rainbowTable.findIndex(r => r.word === this.state.targetPassword);
                if(foundIdx !== -1) {
                    const row = this.container.querySelector(`.db-item-${foundIdx}`);
                    if(row) {
                        row.classList.add('bg-purple-900/80', 'border-purple-400');
                        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    this.finishSuccess(this.state.targetPassword, 'purple');
                }
            }
        }, 1000);
    }

    runSaltDefense() {
        let step = 0;
        this.state.timer = setInterval(() => {
            step++;
            if(step === 1) {
                this.ui.currentAction.innerHTML = `מחפש Hash בטבלה...`;
                this.ui.progressBar.style.width = '30%';
                this.log(`Lookup for Salted Hash: ${this.ui.targetHash.innerText.substring(0,8)}...`);
            } else if (step === 2) {
                this.ui.currentAction.innerHTML = `Hash לא נמצא בטבלה!`;
                this.ui.currentAction.className = 'text-xl font-bold text-rose-400 font-mono mb-6 h-8 flex items-center justify-center glow-text';
                this.ui.progressBar.style.width = '100%';
                this.ui.progressBar.classList.replace('from-cyan-500', 'from-rose-500');
                this.ui.progressBar.classList.replace('to-blue-500', 'to-red-500');
                this.log(`Rainbow table attack FAILED. Target hash not in precomputed table.`, 'error');
                this.stopAttack();
                this.ui.btnStart.innerHTML = '<i class="fas fa-times"></i> נכשל';
                this.ui.btnStart.className = 'bg-rose-900 text-rose-300 font-bold py-3 px-8 rounded-xl shadow-lg cursor-not-allowed flex items-center gap-2 pointer-events-none';
            }
        }, 1200);
    }

    finishSuccess(word, color) {
        this.stopAttack();
        this.ui.currentAction.innerHTML = `סיסמה פוצחה: <span class="text-white bg-${color}-600 px-3 py-1 rounded ml-2">${word}</span>`;
        this.ui.currentAction.className = `text-2xl font-bold text-${color}-400 font-mono mb-6 h-8 flex items-center justify-center glow-text`;
        this.ui.progressBar.style.width = '100%';
        this.ui.progressBar.classList.replace('from-cyan-500', `from-${color}-500`);
        this.ui.progressBar.classList.replace('to-blue-500', `to-${color}-400`);
        this.log(`CRACKED! Password is '${word}'`, 'success');
        this.ui.btnStart.innerHTML = '<i class="fas fa-check"></i> הושלם';
        this.ui.btnStart.className = `bg-${color}-900 text-${color}-300 font-bold py-3 px-8 rounded-xl shadow-lg cursor-not-allowed flex items-center gap-2 pointer-events-none`;
    }

    finishFailed() {
        this.stopAttack();
        this.ui.currentAction.innerHTML = `המילון הסתיים ללא הצלחה.`;
        this.ui.currentAction.className = 'text-xl font-bold text-rose-400 font-mono mb-6 h-8 flex items-center justify-center glow-text';
        this.ui.progressBar.classList.replace('from-cyan-500', 'from-rose-500');
        this.ui.progressBar.classList.replace('to-blue-500', 'to-red-500');
        this.log(`Attack failed. Password not in dictionary.`, 'error');
        this.ui.btnStart.innerHTML = '<i class="fas fa-times"></i> נכשל';
        this.ui.btnStart.className = 'bg-rose-900 text-rose-300 font-bold py-3 px-8 rounded-xl shadow-lg cursor-not-allowed flex items-center gap-2 pointer-events-none';
    }
}

// ==========================================
// SIM 4: Smart Card Challenge-Response
// ==========================================
class SimSmartCardChallenge {
    constructor(container) {
        this.container = container;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.className = 'w-full bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-700 relative overflow-hidden font-sans';
        
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes travel-right {
                0% { left: 0%; opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                100% { left: 100%; opacity: 0; }
            }
            @keyframes travel-left {
                0% { right: 0%; opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                100% { right: 100%; opacity: 0; }
            }
            @keyframes sniff-down {
                0% { top: 30%; opacity: 1; transform: scale(1); }
                100% { top: 90%; left: 50%; opacity: 0; transform: scale(0.5); }
            }
            @keyframes replay-up {
                0% { top: 80%; left: 50%; opacity: 1; }
                100% { top: 30%; left: 80%; opacity: 0; }
            }
            
            .net-packet {
                position: absolute;
                padding: 4px 10px;
                background: #3b82f6;
                color: white;
                font-family: monospace;
                font-size: 11px;
                border-radius: 4px;
                white-space: nowrap;
                z-index: 30;
                box-shadow: 0 0 10px rgba(59,130,246,0.8);
            }
            
            .net-packet.sniffed { background: #ef4444; box-shadow: 0 0 10px rgba(239,68,68,0.8); }
            .net-packet.nonce { background: #8b5cf6; box-shadow: 0 0 10px rgba(139,92,246,0.8); }
            .net-packet.encrypted { background: #10b981; box-shadow: 0 0 10px rgba(16,185,129,0.8); }
            
            .actor-box { transition: all 0.3s; }
            .actor-box.active { transform: scale(1.05); box-shadow: 0 0 20px currentColor; }
        `;
        this.container.appendChild(style);

        this.state = {
            mode: 'static', // 'static' or 'challenge'
            isAnimating: false,
            stolenPacket: null,
            currentNonce: null,
            key: 'K_Alice_88',
        };

        this.renderUI();
    }

    renderUI() {
        const header = document.createElement('div');
        header.className = 'text-center mb-6 border-b border-slate-700 pb-4 relative z-10';
        header.innerHTML = `
            <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2 font-heebo">
                מעבדת רשת: Replay Attacks ו-Challenge-Response
            </h3>
            <p class="text-slate-400 text-sm">בחן כיצד האקרים מקליטים תקשורת, וכיצד כרטיס חכם מחסל את האיום.</p>
        `;
        this.container.appendChild(header);

        // Controls
        const controls = document.createElement('div');
        controls.className = 'flex justify-center gap-4 mb-8 relative z-10';
        controls.innerHTML = `
            <div class="bg-slate-800 p-1 rounded-xl flex border border-slate-700">
                <button id="btn-mode-static" class="px-6 py-2 rounded-lg bg-blue-600 text-white font-bold transition-all text-sm shadow-lg">סיסמה רגילה (פגיע)</button>
                <button id="btn-mode-challenge" class="px-6 py-2 rounded-lg text-slate-400 hover:text-white font-bold transition-all text-sm">כרטיס חכם (חסין)</button>
            </div>
        `;
        this.container.appendChild(controls);

        // Network Area
        const networkArea = document.createElement('div');
        networkArea.className = 'relative h-80 bg-slate-900/50 rounded-2xl border border-slate-700 mb-6 overflow-hidden';
        networkArea.id = 'network-area';
        
        // Grid background pattern
        const gridBg = document.createElement('div');
        gridBg.className = 'absolute inset-0 opacity-10 pointer-events-none';
        gridBg.style.backgroundImage = 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)';
        gridBg.style.backgroundSize = '20px 20px';
        networkArea.appendChild(gridBg);

        networkArea.innerHTML += `
            <!-- Alice -->
            <div class="absolute top-1/3 left-10 actor-box text-blue-400 border-2 border-blue-500 bg-slate-900 p-4 rounded-xl flex flex-col items-center w-32" id="node-alice">
                <i class="fas fa-user text-3xl mb-2"></i>
                <span class="font-bold">אליס</span>
                <span class="text-[10px] text-slate-400 font-mono mt-1" id="alice-inventory">Password: 12345</span>
            </div>

            <!-- Server -->
            <div class="absolute top-1/3 right-10 actor-box text-emerald-400 border-2 border-emerald-500 bg-slate-900 p-4 rounded-xl flex flex-col items-center w-32" id="node-server">
                <i class="fas fa-server text-3xl mb-2"></i>
                <span class="font-bold">שרת</span>
                <span class="text-[10px] text-slate-400 font-mono mt-1">Verifier</span>
            </div>

            <!-- Eve (Attacker) -->
            <div class="absolute bottom-6 left-1/2 -translate-x-1/2 actor-box text-rose-400 border-2 border-rose-500 bg-slate-900 p-4 rounded-xl flex flex-col items-center w-40" id="node-eve">
                <i class="fas fa-user-secret text-3xl mb-2"></i>
                <span class="font-bold">האקר (MitM)</span>
                <div class="w-full mt-2 p-1 bg-black rounded border border-rose-900 min-h-[30px] flex items-center justify-center text-[10px] font-mono text-rose-300" id="eve-inventory">
                    Empty Pocket
                </div>
            </div>

            <!-- Wire -->
            <div class="absolute top-[42%] left-40 right-40 h-1 bg-slate-700 rounded overflow-hidden">
                <div class="w-full h-full bg-blue-500/20"></div>
            </div>
        `;
        this.container.appendChild(networkArea);

        // Actions Panel
        const actions = document.createElement('div');
        actions.className = 'grid grid-cols-2 gap-4 relative z-10';
        actions.innerHTML = `
            <div class="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
                <h4 class="text-blue-400 font-bold mb-3 flex items-center gap-2"><i class="fas fa-play-circle"></i> פעולות לגיטימיות</h4>
                <button class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold transition text-sm mb-2" id="btn-alice-login">
                    1. אליס מתחברת לשרת
                </button>
                <div class="text-xs text-slate-400 mt-2 p-2 bg-black/30 rounded border border-slate-700 min-h-[40px]" id="sim4-alice-log">
                    ממתין לפעולה...
                </div>
            </div>
            
            <div class="bg-rose-950/30 p-5 rounded-xl border border-rose-900/50">
                <h4 class="text-rose-400 font-bold mb-3 flex items-center gap-2"><i class="fas fa-skull"></i> פעולות זדוניות</h4>
                <button class="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold transition text-sm mb-2 disabled:opacity-50" id="btn-eve-replay" disabled>
                    2. האקר מבצע Replay Attack
                </button>
                <div class="text-xs text-slate-400 mt-2 p-2 bg-black/30 rounded border border-slate-700 min-h-[40px]" id="sim4-eve-log">
                    ממתין למנתונים גנובים (Sniffing)...
                </div>
            </div>
        `;
        this.container.appendChild(actions);

        // Modals
        const modal = document.createElement('div');
        modal.id = 'sim4-modal';
        modal.className = 'absolute inset-0 bg-slate-900/90 z-50 hidden flex items-center justify-center backdrop-blur-sm';
        this.container.appendChild(modal);

        this.cacheElements();
        this.attachEvents();
    }

    cacheElements() {
        this.ui = {
            btnStatic: document.getElementById('btn-mode-static'),
            btnChallenge: document.getElementById('btn-mode-challenge'),
            btnAlice: document.getElementById('btn-alice-login'),
            btnEve: document.getElementById('btn-eve-replay'),
            netArea: document.getElementById('network-area'),
            aliceInv: document.getElementById('alice-inventory'),
            eveInv: document.getElementById('eve-inventory'),
            aliceLog: document.getElementById('sim4-alice-log'),
            eveLog: document.getElementById('sim4-eve-log'),
            modal: document.getElementById('sim4-modal'),
            nodeAlice: document.getElementById('node-alice'),
            nodeServer: document.getElementById('node-server'),
            nodeEve: document.getElementById('node-eve')
        };
    }

    attachEvents() {
        this.ui.btnStatic.onclick = () => this.setMode('static');
        this.ui.btnChallenge.onclick = () => this.setMode('challenge');
        this.ui.btnAlice.onclick = () => this.runAliceLogin();
        this.ui.btnEve.onclick = () => this.runEveReplay();
    }

    setMode(mode) {
        if (this.state.isAnimating) return;
        this.state.mode = mode;
        this.state.stolenPacket = null;
        this.ui.btnEve.disabled = true;
        this.ui.eveInv.innerText = 'Empty Pocket';
        
        if (mode === 'static') {
            this.ui.btnStatic.className = 'px-6 py-2 rounded-lg bg-blue-600 text-white font-bold transition-all text-sm shadow-lg';
            this.ui.btnChallenge.className = 'px-6 py-2 rounded-lg text-slate-400 hover:text-white font-bold transition-all text-sm';
            this.ui.aliceInv.innerText = 'Password: "secret"';
            this.ui.aliceLog.innerText = 'מצב סיסמה סטטית הופעל. הסיסמה קבועה ואינה משתנה.';
        } else {
            this.ui.btnChallenge.className = 'px-6 py-2 rounded-lg bg-emerald-600 text-white font-bold transition-all text-sm shadow-lg';
            this.ui.btnStatic.className = 'px-6 py-2 rounded-lg text-slate-400 hover:text-white font-bold transition-all text-sm';
            this.ui.aliceInv.innerHTML = '<i class="fas fa-microchip"></i> Smart Card (Key)';
            this.ui.aliceLog.innerText = 'מצב כרטיס חכם הופעל. הסיסמה מוחלפת במפתח הצפנה צרוב בחומרה.';
        }
        
        this.ui.eveLog.innerText = 'ממתין לנתונים גנובים...';
    }

    async runAliceLogin() {
        if (this.state.isAnimating) return;
        this.state.isAnimating = true;
        this.ui.btnAlice.disabled = true;
        
        // 1. Highlight Alice
        this.ui.nodeAlice.classList.add('active');
        
        if (this.state.mode === 'static') {
            // Send Static Password
            this.ui.aliceLog.innerText = "שולחת סיסמה ברשת...";
            const packetData = 'PASS="secret"';
            
            // Animation packet travel
            const pkt = document.createElement('div');
            pkt.className = 'net-packet';
            pkt.style.top = '40%';
            pkt.style.animation = 'travel-right 2s forwards linear';
            pkt.innerText = packetData;
            this.ui.netArea.appendChild(pkt);
            
            // Eve Sniffs it halfway
            setTimeout(() => {
                const sniffPkt = document.createElement('div');
                sniffPkt.className = 'net-packet sniffed';
                sniffPkt.style.animation = 'sniff-down 1s forwards ease-in';
                sniffPkt.innerText = packetData;
                this.ui.netArea.appendChild(sniffPkt);
                this.ui.nodeEve.classList.add('active');
            }, 1000);
            
            await this.sleep(2000); // arrive at server
            
            // Result
            this.ui.nodeServer.classList.add('active');
            this.ui.aliceLog.innerHTML = "<span class='text-emerald-400'>[200 OK]</span> השרת אימת את הסיסמה. כניסה מאושרת.";
            
            // Eve updates inventory
            this.state.stolenPacket = packetData;
            this.ui.eveInv.innerText = `Stolen: ${packetData}`;
            this.ui.eveLog.innerHTML = "<span class='text-rose-400'>[Sniffed]</span> האקר גנב את חבילת המידע מהרשת!";
            this.ui.btnEve.disabled = false;
            
        } else {
            // Challenge Response
            // Step A: Request Login
            this.ui.aliceLog.innerText = "שלב 1: שולחת בקשת התחברות (Hello)";
            let pkt = document.createElement('div');
            pkt.className = 'net-packet';
            pkt.style.top = '35%';
            pkt.style.animation = 'travel-right 1s forwards linear';
            pkt.innerText = "Req: Login(Alice)";
            this.ui.netArea.appendChild(pkt);
            
            await this.sleep(1000);
            
            // Step B: Server sends Nonce
            this.ui.nodeServer.classList.add('active');
            this.state.currentNonce = Math.floor(Math.random() * 900000) + 100000;
            this.ui.aliceLog.innerText = `שלב 2: שרת שולח אתגר אקראי חד-פעמי (Nonce): ${this.state.currentNonce}`;
            let pkt2 = document.createElement('div');
            pkt2.className = 'net-packet nonce';
            pkt2.style.top = '45%';
            pkt2.style.animation = 'travel-left 1s forwards linear';
            pkt2.innerText = `Challenge: ${this.state.currentNonce}`;
            this.ui.netArea.appendChild(pkt2);
            
            await this.sleep(1000);
            this.ui.nodeServer.classList.remove('active');
            
            // Step C: Alice Encrypts
            this.ui.nodeAlice.classList.add('active', 'text-emerald-400', 'border-emerald-500');
            this.ui.aliceLog.innerText = `שלב 3: כרטיס חכם מצפין את האתגר עם המפתח הסודי.`;
            await this.sleep(800);
            this.ui.nodeAlice.classList.remove('text-emerald-400', 'border-emerald-500');
            
            const encryptedData = `ENC(${this.state.currentNonce})`;
            let pkt3 = document.createElement('div');
            pkt3.className = 'net-packet encrypted';
            pkt3.style.top = '40%';
            pkt3.style.animation = 'travel-right 1.5s forwards linear';
            pkt3.innerText = encryptedData;
            this.ui.netArea.appendChild(pkt3);
            
            // Eve Sniffs the encrypted data
            setTimeout(() => {
                const sniffPkt = document.createElement('div');
                sniffPkt.className = 'net-packet sniffed';
                sniffPkt.style.animation = 'sniff-down 0.8s forwards ease-in';
                sniffPkt.innerText = encryptedData;
                this.ui.netArea.appendChild(sniffPkt);
                this.ui.nodeEve.classList.add('active');
            }, 750);
            
            await this.sleep(1500);
            
            // Server validates
            this.ui.nodeServer.classList.add('active');
            this.ui.aliceLog.innerHTML = `<span class='text-emerald-400'>[200 OK]</span> השרת פיענח את התשובה והיא תואמת לאתגר ${this.state.currentNonce}. גישה מאושרת.`;
            
            this.state.stolenPacket = encryptedData;
            this.ui.eveInv.innerText = `Stolen: ${encryptedData}`;
            this.ui.eveLog.innerHTML = `<span class='text-amber-400'>[Sniffed]</span> האקר גנב תשובה מוצפנת! האם זה יעזור לו?`;
            this.ui.btnEve.disabled = false;
        }

        setTimeout(() => {
            this.ui.nodeAlice.classList.remove('active');
            this.ui.nodeServer.classList.remove('active');
            this.ui.nodeEve.classList.remove('active');
            this.ui.netArea.querySelectorAll('.net-packet').forEach(e => e.remove());
            this.state.isAnimating = false;
            this.ui.btnAlice.disabled = false;
        }, 500);
    }

    async runEveReplay() {
        if (this.state.isAnimating || !this.state.stolenPacket) return;
        this.state.isAnimating = true;
        this.ui.btnEve.disabled = true;
        
        this.ui.nodeEve.classList.add('active');
        this.ui.eveLog.innerText = `משדר מחדש (Replaying) את החבילה הגנובה: ${this.state.stolenPacket}`;
        
        if (this.state.mode === 'static') {
            // Direct replay
            const pkt = document.createElement('div');
            pkt.className = 'net-packet sniffed';
            pkt.style.animation = 'replay-up 1s forwards linear';
            pkt.innerText = this.state.stolenPacket;
            this.ui.netArea.appendChild(pkt);
            
            await this.sleep(1000);
            this.ui.nodeServer.classList.add('active', 'border-rose-500', 'text-rose-400');
            
            this.showModal('אסון! מתקפת Replay הצליחה.', 
                'השרת קיבל את הסיסמה הסטטית ואין לו דרך לדעת שהיא שודרה על ידי האקר. זו בדיוק הסיבה שסיסמאות בלבד אינן מספיקות במערכות קריטיות.', 'rose');
                
        } else {
            // Replay Challenge Response
            // Server expects a new nonce!
            this.ui.eveLog.innerText = `שלב 1: מבקש התחברות לשרת`;
            let pkt = document.createElement('div');
            pkt.className = 'net-packet sniffed';
            pkt.style.top = '35%';
            pkt.style.animation = 'replay-up 1s forwards linear';
            pkt.innerText = "Req: Login(Alice)";
            this.ui.netArea.appendChild(pkt);
            
            await this.sleep(1000);
            
            this.ui.nodeServer.classList.add('active');
            const newNonce = Math.floor(Math.random() * 900000) + 100000;
            this.ui.eveLog.innerText = `שלב 2: שרת שולח אתגר *חדש*: ${newNonce}`;
            let pkt2 = document.createElement('div');
            pkt2.className = 'net-packet nonce';
            pkt2.style.top = '45%';
            pkt2.style.animation = 'travel-left 1s forwards linear';
            pkt2.innerText = `Challenge: ${newNonce}`;
            this.ui.netArea.appendChild(pkt2);
            
            await this.sleep(1000);
            
            // Eve replays the old encrypted nonce
            this.ui.eveLog.innerText = `שלב 3: האקר משדר את התשובה הישנה שהקליט: ${this.state.stolenPacket}`;
            const pkt3 = document.createElement('div');
            pkt3.className = 'net-packet sniffed';
            pkt3.style.animation = 'replay-up 1.5s forwards linear';
            pkt3.innerText = this.state.stolenPacket;
            this.ui.netArea.appendChild(pkt3);
            
            await this.sleep(1500);
            
            this.ui.nodeServer.classList.remove('border-emerald-500', 'text-emerald-400');
            this.ui.nodeServer.classList.add('border-rose-500', 'text-rose-400');
            
            this.showModal('מתקפה סוכלה בהצלחה!', 
                `השרת שלח אתגר חדש (${newNonce}), אך קיבל מההאקר את התשובה לאתגר הישן (${this.state.currentNonce}). השרת מזהה מיד שמדובר במתחזה וזורק אותו מהמערכת. ה-Smart Card שמר עלינו!`, 'emerald');
        }
    }
    
    showModal(title, msg, color) {
        this.ui.modal.innerHTML = `
            <div class="bg-slate-800 border border-${color}-500 p-8 rounded-2xl max-w-lg text-center shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                <i class="${color === 'rose' ? 'fas fa-biohazard text-6xl text-rose-500 mb-4' : 'fas fa-shield-check text-6xl text-emerald-500 mb-4'}"></i>
                <h3 class="text-2xl font-bold text-${color}-400 mb-4">${title}</h3>
                <p class="text-slate-300 leading-relaxed mb-6">${msg}</p>
                <button class="px-6 py-2 bg-${color}-600 hover:bg-${color}-500 text-white font-bold rounded-lg transition" onclick="document.getElementById('sim4-modal').classList.add('hidden'); sim4.resetSim();">המשך למידה</button>
            </div>
        `;
        this.ui.modal.classList.remove('hidden');
        window.sim4 = this; // global ref for close btn
    }
    
    resetSim() {
        this.ui.nodeAlice.classList.remove('active');
        this.ui.nodeServer.classList.remove('active', 'border-rose-500', 'text-rose-400', 'border-emerald-500', 'text-emerald-400');
        this.ui.nodeServer.classList.add('border-emerald-500', 'text-emerald-400'); // restore default
        this.ui.nodeEve.classList.remove('active');
        this.ui.netArea.querySelectorAll('.net-packet').forEach(e => e.remove());
        
        this.ui.aliceLog.innerText = 'ממתין לפעולה...';
        this.ui.eveLog.innerText = 'ממתין לנתונים גנובים...';
        this.ui.btnAlice.disabled = false;
        
        // Don't reset stolen packet if we just failed/succeeded, let user see it.
        this.state.isAnimating = false;
    }

    sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
}

// ==========================================
// SIM 5: Biometric Curves (FAR/FRR/EER)
// ==========================================
class SimBiometricCurves {
    constructor(container) {
        this.container = container;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.className = 'w-full bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-700 relative overflow-hidden font-sans';
        
        const style = document.createElement('style');
        style.innerHTML = `
            .svg-chart { width: 100%; height: 300px; display: block; overflow: visible; }
            .curve-impostor { fill: none; stroke: #ef4444; stroke-width: 3; }
            .curve-genuine { fill: none; stroke: #10b981; stroke-width: 3; }
            .area-far { fill: rgba(239, 68, 68, 0.4); }
            .area-frr { fill: rgba(16, 185, 129, 0.4); }
            .threshold-line { stroke: #3b82f6; stroke-width: 4; stroke-dasharray: 8, 4; cursor: ew-resize; }
            .threshold-handle { fill: #3b82f6; cursor: ew-resize; }
            
            .slider-custom {
                -webkit-appearance: none; width: 100%; height: 8px; border-radius: 5px; background: #334155; outline: none;
            }
            .slider-custom::-webkit-slider-thumb {
                -webkit-appearance: none; appearance: none; width: 24px; height: 24px; border-radius: 50%; background: #3b82f6; cursor: pointer; box-shadow: 0 0 10px rgba(59,130,246,0.5); transition: transform 0.1s;
            }
            .slider-custom::-webkit-slider-thumb:hover { transform: scale(1.2); }
            
            .metric-card { transition: all 0.3s; }
            .metric-card.highlight { transform: scale(1.05); box-shadow: 0 0 20px currentColor; border-color: currentColor; }
        `;
        this.container.appendChild(style);

        // Math Config
        this.math = {
            width: 800,
            height: 250,
            impostorMean: 30, // x-coord of Impostor peak
            impostorStd: 15,  // standard deviation
            genuineMean: 70,  // x-coord of Genuine peak
            genuineStd: 15,
            threshold: 50     // Current threshold (0-100)
        };
        
        this.state = {
            activeScenario: null
        };

        this.renderUI();
    }

    renderUI() {
        const header = document.createElement('div');
        header.className = 'text-center mb-6 border-b border-slate-700 pb-4 relative z-10';
        header.innerHTML = `
            <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-emerald-400 mb-2 font-heebo">
                מעבדת ביומטריה: שיווי משקל FAR / FRR
            </h3>
            <p class="text-slate-400 text-sm">הזז את סף הקבלה (Threshold) כדי להבין את הטרייד-אוף המובנה במערכות ביומטריות.</p>
        `;
        this.container.appendChild(header);

        // Grid
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10';
        grid.dir = 'rtl';

        // Right Panel (Controls & Scenarios)
        const controlPanel = document.createElement('div');
        controlPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        controlPanel.innerHTML = `
            <div class="bg-slate-800/80 rounded-2xl p-5 border border-slate-700">
                <h4 class="text-blue-400 font-bold mb-4">בקרת סף (Threshold)</h4>
                
                <input type="range" min="0" max="100" value="50" class="slider-custom mb-6" id="sim5-slider">
                
                <div class="flex justify-between text-xs text-slate-400 font-bold mb-6">
                    <span><i class="fas fa-arrow-right"></i> אבטחה מקסימלית (מחמיר)</span>
                    <span>נוחות מקסימלית (מקל) <i class="fas fa-arrow-left"></i></span>
                </div>
                
                <h4 class="text-slate-300 font-bold mb-3 border-t border-slate-700 pt-4">תרגול תרחישים מציאותיים:</h4>
                <div class="space-y-2">
                    <button class="w-full text-right p-3 bg-slate-900 border border-slate-600 rounded-lg hover:border-blue-400 transition text-sm flex items-center justify-between" id="btn-scen-1">
                        <span>1. שער כור גרעיני (אבטחה עליונה)</span>
                        <i class="fas fa-radiation text-rose-500"></i>
                    </button>
                    <button class="w-full text-right p-3 bg-slate-900 border border-slate-600 rounded-lg hover:border-blue-400 transition text-sm flex items-center justify-between" id="btn-scen-2">
                        <span>2. פתיחת סמארטפון אישי (נוחות מירבית)</span>
                        <i class="fas fa-mobile-alt text-emerald-500"></i>
                    </button>
                    <button class="w-full text-right p-3 bg-slate-900 border border-slate-600 rounded-lg hover:border-blue-400 transition text-sm flex items-center justify-between" id="btn-scen-3">
                        <span>3. מצא את נקודת האיזון (EER)</span>
                        <i class="fas fa-balance-scale text-purple-500"></i>
                    </button>
                </div>
                
                <div id="sim5-feedback" class="mt-4 p-3 rounded-lg bg-black/50 text-xs text-slate-300 hidden border border-slate-700"></div>
            </div>
        `;

        // Left Panel (Chart & Metrics)
        const chartPanel = document.createElement('div');
        chartPanel.className = 'lg:col-span-8 flex flex-col gap-4';
        
        // Chart Area
        const chartBox = document.createElement('div');
        chartBox.className = 'bg-slate-800/80 rounded-2xl p-5 border border-slate-700 h-80 flex flex-col';
        chartBox.innerHTML = `
            <div class="flex justify-between items-center mb-2" dir="ltr">
                <span class="text-rose-400 font-bold text-sm"><i class="fas fa-user-secret"></i> Impostors (מתחזים)</span>
                <span class="text-emerald-400 font-bold text-sm">Genuine Users (מורשים) <i class="fas fa-user-check"></i></span>
            </div>
            <div class="flex-1 w-full relative" id="svg-container">
                <svg class="svg-chart" viewBox="0 -20 800 270" preserveAspectRatio="none" id="sim5-svg">
                    <!-- Axes -->
                    <line x1="0" y1="250" x2="800" y2="250" stroke="#475569" stroke-width="2"/>
                    <text x="400" y="265" fill="#94a3b8" font-size="12" text-anchor="middle">ציון התאמה (Match Score)</text>
                    <text x="0" y="265" fill="#94a3b8" font-size="12">0% (לא דומה)</text>
                    <text x="800" y="265" fill="#94a3b8" font-size="12" text-anchor="end">100% (זהה לחלוטין)</text>
                    
                    <!-- Curves -->
                    <path id="path-impostor" class="curve-impostor" />
                    <path id="path-genuine" class="curve-genuine" />
                    
                    <!-- Areas -->
                    <path id="area-far" class="area-far" />
                    <path id="area-frr" class="area-frr" />
                    
                    <!-- Threshold Line -->
                    <g id="threshold-group" transform="translate(400,0)">
                        <line x1="0" y1="0" x2="0" y2="250" class="threshold-line" />
                        <polygon points="-10,0 10,0 0,15" class="threshold-handle" />
                        <rect x="-40" y="-20" width="80" height="20" fill="#3b82f6" rx="4"/>
                        <text x="0" y="-6" fill="white" font-size="12" font-weight="bold" text-anchor="middle" id="thresh-label">Threshold</text>
                    </g>
                </svg>
            </div>
        `;
        
        // Metrics Area
        const metricsBox = document.createElement('div');
        metricsBox.className = 'grid grid-cols-3 gap-4';
        metricsBox.innerHTML = `
            <div class="metric-card bg-rose-950/40 rounded-xl p-4 border-2 border-rose-900/50 text-center flex flex-col justify-center" id="card-far">
                <div class="text-rose-400 text-sm font-bold mb-1" dir="ltr">FAR (False Accept)</div>
                <div class="text-xs text-rose-300 mb-2">מתחזים שנכנסו</div>
                <div class="text-3xl font-black text-rose-500" id="val-far" dir="ltr">0%</div>
            </div>
            
            <div class="metric-card bg-emerald-950/40 rounded-xl p-4 border-2 border-emerald-900/50 text-center flex flex-col justify-center" id="card-frr">
                <div class="text-emerald-400 text-sm font-bold mb-1" dir="ltr">FRR (False Reject)</div>
                <div class="text-xs text-emerald-300 mb-2">מורשים שנחסמו</div>
                <div class="text-3xl font-black text-emerald-500" id="val-frr" dir="ltr">0%</div>
            </div>
            
            <div class="metric-card bg-blue-950/40 rounded-xl p-4 border-2 border-blue-900/50 text-center flex flex-col justify-center" id="card-status">
                <div class="text-blue-400 text-sm font-bold mb-1">השפעה מערכתית</div>
                <div class="text-xl font-black text-blue-300 mt-2" id="val-status">מאוזן</div>
            </div>
        `;

        chartPanel.appendChild(chartBox);
        chartPanel.appendChild(metricsBox);
        
        grid.appendChild(controlPanel);
        grid.appendChild(chartPanel);
        this.container.appendChild(grid);

        this.cacheElements();
        this.attachEvents();
        this.updateMath();
    }

    cacheElements() {
        this.ui = {
            slider: document.getElementById('sim5-slider'),
            pathImp: document.getElementById('path-impostor'),
            pathGen: document.getElementById('path-genuine'),
            areaFar: document.getElementById('area-far'),
            areaFrr: document.getElementById('area-frr'),
            threshGroup: document.getElementById('threshold-group'),
            valFar: document.getElementById('val-far'),
            valFrr: document.getElementById('val-frr'),
            valStatus: document.getElementById('val-status'),
            cardFar: document.getElementById('card-far'),
            cardFrr: document.getElementById('card-frr'),
            cardStatus: document.getElementById('card-status'),
            feedback: document.getElementById('sim5-feedback'),
            btnS1: document.getElementById('btn-scen-1'),
            btnS2: document.getElementById('btn-scen-2'),
            btnS3: document.getElementById('btn-scen-3')
        };
    }

    attachEvents() {
        this.ui.slider.addEventListener('input', (e) => {
            this.math.threshold = parseFloat(e.target.value);
            this.updateMath();
            this.checkScenario();
        });

        this.ui.btnS1.onclick = () => this.setScenario(1, this.ui.btnS1);
        this.ui.btnS2.onclick = () => this.setScenario(2, this.ui.btnS2);
        this.ui.btnS3.onclick = () => this.setScenario(3, this.ui.btnS3);
    }

    // Normal Distribution Math (Gaussian)
    gaussian(x, mean, std) {
        return Math.exp(-0.5 * Math.pow((x - mean) / std, 2));
    }

    updateMath() {
        // Map slider (0-100) to SVG width (0-800)
        const tX = (this.math.threshold / 100) * this.math.width;
        this.ui.threshGroup.setAttribute('transform', `translate(${tX},0)`);

        let impPath = `M 0,250 `;
        let genPath = `M 0,250 `;
        
        let farArea = `M ${tX},250 `;
        let frrArea = `M 0,250 `;
        
        let totalImp = 0, farImp = 0;
        let totalGen = 0, frrGen = 0;

        for (let x = 0; x <= 100; x++) {
            // Virtual x (0-100) mapped to svg (0-800)
            const sx = (x / 100) * this.math.width;
            
            const impY = this.gaussian(x, this.math.impostorMean, this.math.impostorStd);
            const genY = this.gaussian(x, this.math.genuineMean, this.math.genuineStd);
            
            // Map Y to SVG (max height 200, so base 250 - (val * 200))
            const sImpY = 250 - (impY * 200);
            const sGenY = 250 - (genY * 200);
            
            impPath += `L ${sx},${sImpY} `;
            genPath += `L ${sx},${sGenY} `;
            
            // Integrals (Sums)
            totalImp += impY;
            totalGen += genY;
            
            if (x >= this.math.threshold) farImp += impY; // Impostors above threshold (Accepted)
            if (x < this.math.threshold) frrGen += genY;  // Genuine below threshold (Rejected)
            
            // SVG Areas
            if (x >= this.math.threshold) {
                farArea += `L ${sx},${sImpY} `;
            }
            if (x <= this.math.threshold) {
                frrArea += `L ${sx},${sGenY} `;
            }
        }

        impPath += `L 800,250`;
        genPath += `L 800,250`;
        
        farArea += `L 800,250 Z`; // Close to right bottom
        frrArea += `L ${tX},250 Z`; // Close to threshold bottom

        this.ui.pathImp.setAttribute('d', impPath);
        this.ui.pathGen.setAttribute('d', genPath);
        this.ui.areaFar.setAttribute('d', farArea);
        this.ui.areaFrr.setAttribute('d', frrArea);

        // Calculate Percentages
        const farPct = (farImp / totalImp) * 100;
        const frrPct = (frrGen / totalGen) * 100;

        this.ui.valFar.innerText = farPct.toFixed(2) + '%';
        this.ui.valFrr.innerText = frrPct.toFixed(2) + '%';

        this.updateStatus(farPct, frrPct);
    }

    updateStatus(far, frr) {
        // Reset highlights
        this.ui.cardFar.classList.remove('highlight', 'text-rose-400');
        this.ui.cardFrr.classList.remove('highlight', 'text-emerald-400');
        this.ui.cardStatus.classList.remove('highlight');
        
        const cardClass = "metric-card rounded-xl p-4 border-2 text-center flex flex-col justify-center";
        
        if (far > 15) {
            // High FAR - System is vulnerable
            this.ui.valStatus.innerText = "פגיע לחלוטין!";
            this.ui.valStatus.className = "text-xl font-black mt-2 text-rose-400";
            this.ui.cardStatus.className = cardClass + " bg-rose-950/40 border-rose-900 highlight text-rose-400";
            this.ui.cardFar.classList.add('highlight');
        } else if (frr > 30) {
            // High FRR - Unusable
            this.ui.valStatus.innerText = "בלתי שמיש (כועסים)";
            this.ui.valStatus.className = "text-xl font-black mt-2 text-amber-400";
            this.ui.cardStatus.className = cardClass + " bg-amber-950/40 border-amber-900 highlight text-amber-400";
            this.ui.cardFrr.classList.add('highlight');
        } else {
            // Balanced roughly
            this.ui.valStatus.innerText = "מאוזן (EER)";
            this.ui.valStatus.className = "text-xl font-black mt-2 text-purple-400";
            this.ui.cardStatus.className = cardClass + " bg-purple-950/40 border-purple-900";
            
            // Exact EER highlight
            if (Math.abs(far - frr) < 1) {
                this.ui.cardStatus.classList.add('highlight');
                this.ui.valStatus.innerText = "נקודת EER מושלמת!";
            }
        }
    }

    setScenario(num, btn) {
        this.state.activeScenario = num;
        document.querySelectorAll('[id^="btn-scen-"]').forEach(b => {
            b.classList.remove('border-blue-400', 'bg-blue-900/30');
            b.classList.add('border-slate-600', 'bg-slate-900');
        });
        btn.classList.remove('border-slate-600', 'bg-slate-900');
        btn.classList.add('border-blue-400', 'bg-blue-900/30');
        
        this.ui.feedback.classList.remove('hidden');
        
        if (num === 1) {
            this.ui.feedback.innerHTML = `<strong class="text-rose-400">משימה:</strong> כור גרעיני לא מוכן לקבל אף מתחזה (FAR שואף ל-0). גרור את הסליידר כך ש-FAR יהיה מתחת ל-0.5%. שימו לב מה קורה ל-FRR (העובדים האמיתיים).`;
        } else if (num === 2) {
            this.ui.feedback.innerHTML = `<strong class="text-emerald-400">משימה:</strong> באפל או סמסונג, אם משתמש צריך לנסות 5 פעמים כדי לפתוח את הטלפון שלו, הוא יזרוק אותו לפח. נסה למצוא מצב שבו FRR (דחיות שווא) הוא מתחת ל-3%.`;
        } else if (num === 3) {
            this.ui.feedback.innerHTML = `<strong class="text-purple-400">משימה:</strong> חברות אבטחה מודדות מערכות ביומטריות לפי ה-EER (Equal Error Rate). מצא את הנקודה המדויקת בה FAR שווה ל-FRR!`;
        }
        
        this.checkScenario();
    }

    checkScenario() {
        if (!this.state.activeScenario) return;
        
        const far = parseFloat(this.ui.valFar.innerText);
        const frr = parseFloat(this.ui.valFrr.innerText);
        
        let success = false;
        let msg = "";
        
        if (this.state.activeScenario === 1) {
            if (far <= 0.5) {
                success = true;
                msg = `מעולה! הכור מאובטח. שימו לב שהמחיר הוא FRR גבוה של כ-${frr.toFixed(0)}%. עובדים מורשים יצטרכו לנסות שוב ושוב כדי להיכנס, אבל זה שווה את הביטחון.`;
            }
        } else if (this.state.activeScenario === 2) {
            if (frr <= 3) {
                success = true;
                msg = `נכון! חווית המשתמש חלקה והטלפון נפתח מהר. אבל שימו לב ל-FAR - אנחנו מאפשרים להרבה יותר מתחזים (כ-${far.toFixed(0)}%) להיכנס. זה הסיכון באייפון!`;
            }
        } else if (this.state.activeScenario === 3) {
            if (Math.abs(far - frr) < 0.5) {
                success = true;
                msg = `גאוני! מצאת את ה-Equal Error Rate (EER) בערך ב-${far.toFixed(1)}%. זהו המדד האובייקטיבי המקובל להשוואת איכות של קוראים ביומטריים!`;
            }
        }
        
        if (success) {
            this.ui.feedback.innerHTML = `<div class="text-emerald-400 font-bold mb-1"><i class="fas fa-check-circle"></i> משימה הושלמה!</div>${msg}`;
            this.ui.feedback.classList.replace('bg-black/50', 'bg-emerald-900/30');
            this.ui.feedback.classList.replace('border-slate-700', 'border-emerald-500');
        } else {
            // reset bg if not success yet
            this.ui.feedback.classList.replace('bg-emerald-900/30', 'bg-black/50');
            this.ui.feedback.classList.replace('border-emerald-500', 'border-slate-700');
        }
    }
}

// ==========================================
// SIM 6: Remote Auth (Kerberos Network)
// ==========================================
class SimRemoteAuth {
    constructor(container) {
        this.container = container;
        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.container.className = 'w-full bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-700 relative overflow-hidden font-sans';
        
        const style = document.createElement('style');
        style.innerHTML = `
            .k-node { transition: all 0.3s ease; }
            .k-node.active { transform: scale(1.1); box-shadow: 0 0 25px currentColor; }
            
            .k-packet {
                position: absolute;
                padding: 6px 12px;
                background: #f59e0b; /* amber-500 */
                color: #000;
                font-family: monospace;
                font-weight: bold;
                font-size: 11px;
                border-radius: 8px;
                white-space: nowrap;
                z-index: 40;
                box-shadow: 0 0 15px rgba(245, 158, 11, 0.8);
                transition: all 1s ease-in-out;
                opacity: 0;
            }
            .k-packet.ticket { background: #10b981; color: white; box-shadow: 0 0 15px rgba(16, 185, 129, 0.8); }
            
            .k-line { stroke: #334155; stroke-width: 2; stroke-dasharray: 4; }
            .k-line.active { stroke: #f59e0b; stroke-width: 3; stroke-dasharray: none; animation: dash 1s linear infinite; }
            @keyframes dash { to { stroke-dashoffset: -20; } }
            
            .inventory-item { animation: popIn 0.3s ease-out forwards; }
            @keyframes popIn {
                0% { transform: scale(0); opacity: 0; }
                80% { transform: scale(1.1); opacity: 1; }
                100% { transform: scale(1); opacity: 1; }
            }
        `;
        this.container.appendChild(style);

        this.state = {
            step: 0,
            isAnimating: false,
            inventory: []
        };
        
        // Node coordinates (percentages relative to network area)
        this.nodes = {
            alice: { x: 15, y: 50 },
            as: { x: 50, y: 20 },
            tgs: { x: 50, y: 80 },
            server: { x: 85, y: 50 }
        };

        this.renderUI();
    }

    renderUI() {
        const header = document.createElement('div');
        header.className = 'text-center mb-6 border-b border-slate-700 pb-4 relative z-10';
        header.innerHTML = `
            <h3 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 mb-2 font-heebo">
                מעבדת פרוטוקול קרברוס (Kerberos)
            </h3>
            <p class="text-slate-400 text-sm">הכלב התלת-ראשי השומר על הרשת. התקדמו שלב אחר שלב כדי להבין איך אליס משיגה גישה לשרת ללא שליחת סיסמה.</p>
        `;
        this.container.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10';
        grid.dir = 'rtl';

        // Right panel - Network Map
        const mapPanel = document.createElement('div');
        mapPanel.className = 'lg:col-span-8 bg-slate-800/80 rounded-2xl p-4 border border-slate-700 relative';
        mapPanel.id = 'k-network-area';
        mapPanel.style.height = '400px';

        // Draw Lines (SVG)
        mapPanel.innerHTML = `
            <svg class="absolute inset-0 w-full h-full pointer-events-none" id="k-svg-lines">
                <line x1="15%" y1="50%" x2="50%" y2="20%" class="k-line" id="line-alice-as" />
                <line x1="15%" y1="50%" x2="50%" y2="80%" class="k-line" id="line-alice-tgs" />
                <line x1="15%" y1="50%" x2="85%" y2="50%" class="k-line" id="line-alice-server" />
            </svg>
            
            <!-- Nodes -->
            <div class="absolute k-node text-blue-400 border-2 border-blue-500 bg-slate-900 p-3 rounded-xl flex flex-col items-center w-28 -ml-14 -mt-12 shadow-lg" style="left: 15%; top: 50%;" id="node-alice">
                <i class="fas fa-desktop text-3xl mb-1"></i>
                <span class="font-bold text-sm">אליס (Client)</span>
            </div>
            
            <div class="absolute k-node text-amber-400 border-2 border-amber-500 bg-slate-900 p-3 rounded-xl flex flex-col items-center w-36 -ml-18 -mt-12 shadow-lg" style="left: 50%; top: 20%;" id="node-as">
                <i class="fas fa-key text-3xl mb-1"></i>
                <span class="font-bold text-sm">שרת אימות (AS)</span>
            </div>
            
            <div class="absolute k-node text-purple-400 border-2 border-purple-500 bg-slate-900 p-3 rounded-xl flex flex-col items-center w-36 -ml-18 -mt-12 shadow-lg" style="left: 50%; top: 80%;" id="node-tgs">
                <i class="fas fa-ticket-alt text-3xl mb-1"></i>
                <span class="font-bold text-sm">מנפיק כרטיסים (TGS)</span>
            </div>
            
            <div class="absolute k-node text-emerald-400 border-2 border-emerald-500 bg-slate-900 p-3 rounded-xl flex flex-col items-center w-32 -ml-16 -mt-12 shadow-lg" style="left: 85%; top: 50%;" id="node-server">
                <i class="fas fa-server text-3xl mb-1"></i>
                <span class="font-bold text-sm">שרת קבצים</span>
            </div>
        `;

        // Left panel - Controls & Explanations
        const controlPanel = document.createElement('div');
        controlPanel.className = 'lg:col-span-4 flex flex-col gap-4';
        
        controlPanel.innerHTML = `
            <div class="bg-amber-950/30 rounded-2xl p-5 border border-amber-900/50 flex-1 flex flex-col">
                <h4 class="text-amber-400 font-bold mb-3 flex items-center justify-between border-b border-amber-900/50 pb-2">
                    <span><i class="fas fa-list-ol"></i> שלבי הפרוטוקול</span>
                    <span class="bg-amber-900/50 text-amber-200 px-2 py-1 rounded text-xs" id="k-step-counter">שלב 0 מתוך 6</span>
                </h4>
                
                <div id="k-explanation" class="text-slate-300 text-sm leading-relaxed flex-1 overflow-y-auto mb-4" dir="rtl">
                    ברוכים הבאים לקרברוס!<br><br>אליס רוצה לגשת לשרת הקבצים, אבל השרת לא מכיר סיסמאות. עלינו להשתמש ב"כלב התלת-ראשי" (KDC) כדי להשיג כרטיס כניסה.<br><br>לחצו על "התחל" כדי לבצע את השלב הראשון: בקשת אימות ראשונית מה-AS.
                </div>
                
                <div class="flex gap-2">
                    <button id="k-btn-prev" class="px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold transition disabled:opacity-50" disabled><i class="fas fa-backward"></i></button>
                    <button id="k-btn-next" class="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold transition shadow-lg shadow-amber-900/50 disabled:opacity-50">התחל פרוטוקול <i class="fas fa-play mr-2"></i></button>
                    <button id="k-btn-reset" class="px-4 py-3 bg-rose-900 hover:bg-rose-800 text-white rounded-lg font-bold transition"><i class="fas fa-redo"></i></button>
                </div>
            </div>
            
            <div class="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 h-32 flex flex-col">
                <h4 class="text-blue-400 font-bold mb-2 text-sm"><i class="fas fa-briefcase"></i> התיק של אליס (Inventory)</h4>
                <div id="k-inventory" class="flex-1 bg-black/40 rounded border border-slate-700 p-2 flex gap-2 items-start overflow-hidden">
                    <!-- Tickets go here -->
                </div>
            </div>
        `;

        grid.appendChild(mapPanel);
        grid.appendChild(controlPanel);
        this.container.appendChild(grid);

        this.cacheElements();
        this.attachEvents();
        
        // Define the protocol steps content
        this.steps = [
            { // 0: Init
                text: `ברוכים הבאים לקרברוס!<br><br>אליס רוצה לגשת לשרת הקבצים, אבל השרת לא מכיר סיסמאות. במקום זאת, נשתמש ב-KDC המכיל שני רכיבים: AS ו-TGS.<br><br>לחצו על "התחל" כדי לשלוח את בקשת האימות הראשונית (Authentication Service Request).`,
                btn: "התחל פרוטוקול",
                action: null
            },
            { // 1: Alice -> AS
                text: `<strong>שלב 1: אימות מול ה-AS</strong><br><br>אליס שולחת ל-Authentication Server (AS) בקשה המכילה את מזהה המשתמש שלה (ללא הסיסמה!).<br>המטרה: להוכיח שהיא קיימת ולבקש כרטיס אב (TGT).`,
                btn: "הבא: קבלת TGT",
                action: () => this.animatePacket('alice', 'as', 'Req: TGT', 'amber', 'line-alice-as')
            },
            { // 2: AS -> Alice
                text: `<strong>שלב 2: קבלת כרטיס ה-TGT</strong><br><br>ה-AS מזהה את אליס. הוא מייצר Ticket Granting Ticket (TGT) ומצפין אותו כך שרק ה-TGS יכול לקרוא אותו.<br> בנוסף, הוא שולח לאליס "מפתח שיחה" שמוצפן באמצעות הסיסמה של אליס.<br><br><span class="text-emerald-400"><i class="fas fa-info-circle"></i> אליס קיבלה TGT!</span>`,
                btn: "הבא: פנייה ל-TGS",
                action: () => {
                    this.animatePacket('as', 'alice', 'TGT + Session Key', 'emerald', 'line-alice-as');
                    setTimeout(() => this.addInventory('TGT', 'bg-purple-900', 'text-purple-300', 'fa-ticket-alt'), 1000);
                }
            },
            { // 3: Alice -> TGS
                text: `<strong>שלב 3: בקשת כרטיס שירות (Service Ticket)</strong><br><br>עכשיו אליס רוצה לגשת לשרת הקבצים. היא שולחת ל-Ticket Granting Server (TGS) את ה-TGT שלה (שהוא כרטיס האב) יחד עם בקשה: "אני צריכה גישה לשרת הקבצים".`,
                btn: "הבא: קבלת Service Ticket",
                action: () => this.animatePacket('alice', 'tgs', 'TGT + Req: FileServer', 'purple', 'line-alice-tgs')
            },
            { // 4: TGS -> Alice
                text: `<strong>שלב 4: קבלת כרטיס השירות</strong><br><br>ה-TGS בודק את ה-TGT ומוודא שאליס אכן מי שהיא טוענת שהיא. לאחר מכן, הוא מנפיק "Service Ticket" המיועד ספציפית לשרת הקבצים, ושולח אותו חזרה לאליס.<br><br><span class="text-emerald-400"><i class="fas fa-info-circle"></i> אליס מחזיקה עכשיו בכרטיס לשרת הקבצים!</span>`,
                btn: "הבא: התחברות לשרת",
                action: () => {
                    this.animatePacket('tgs', 'alice', 'Service Ticket', 'emerald', 'line-alice-tgs');
                    setTimeout(() => this.addInventory('Srv Ticket', 'bg-emerald-900', 'text-emerald-300', 'fa-file-invoice'), 1000);
                }
            },
            { // 5: Alice -> Server
                text: `<strong>שלב 5: התחברות לשרת המטרה</strong><br><br>הגענו ליעד! אליס ניגשת לשרת הקבצים ומציגה לו את ה-Service Ticket שקיבלה מה-TGS. השרת לא צריך לדעת את הסיסמה של אליס - הוא סומך לחלוטין על ה-Ticket כי הוא מוצפן במפתח שרק הוא וה-TGS מכירים.`,
                btn: "הבא: סיום התהליך",
                action: () => this.animatePacket('alice', 'server', 'Service Ticket', 'emerald', 'line-alice-server')
            },
            { // 6: Server -> Alice
                text: `<strong>שלב 6: גישה אושרה! (Mutual Authentication)</strong><br><br>השרת מאמת את הכרטיס, ומעניק לאליס את הגישה לקבצים. במערכות מתקדמות, השרת גם מחזיר תשובה שמוכיחה לאליס שהוא אכן שרת הקבצים האמיתי (אימות הדדי).<br><br><span class="text-emerald-400 font-bold text-lg"><i class="fas fa-check-circle"></i> תהליך קרברוס הושלם בהצלחה!</span>`,
                btn: "סיום",
                action: () => {
                    this.animatePacket('server', 'alice', 'Access Granted', 'blue', 'line-alice-server');
                    setTimeout(() => {
                        this.ui.nodeAlice.classList.add('active');
                        this.ui.nodeServer.classList.add('active');
                    }, 1000);
                }
            }
        ];
    }

    cacheElements() {
        this.ui = {
            btnNext: document.getElementById('k-btn-next'),
            btnPrev: document.getElementById('k-btn-prev'),
            btnReset: document.getElementById('k-btn-reset'),
            counter: document.getElementById('k-step-counter'),
            explanation: document.getElementById('k-explanation'),
            inventory: document.getElementById('k-inventory'),
            netArea: document.getElementById('k-network-area'),
            nodeAlice: document.getElementById('node-alice'),
            nodeAs: document.getElementById('node-as'),
            nodeTgs: document.getElementById('node-tgs'),
            nodeServer: document.getElementById('node-server')
        };
    }

    attachEvents() {
        this.ui.btnNext.onclick = () => this.nextStep();
        this.ui.btnPrev.onclick = () => this.prevStep();
        this.ui.btnReset.onclick = () => this.reset();
    }
    
    updateUI() {
        const current = this.steps[this.state.step];
        this.ui.explanation.innerHTML = current.text;
        this.ui.counter.innerText = `שלב ${this.state.step} מתוך 6`;
        this.ui.btnNext.innerHTML = current.btn + (this.state.step < 6 ? ' <i class="fas fa-chevron-left ml-2"></i>' : '');
        
        this.ui.btnPrev.disabled = this.state.step === 0;
        this.ui.btnNext.disabled = this.state.step === 6;
        
        if (this.state.step === 6) {
            this.ui.btnNext.classList.replace('bg-amber-600', 'bg-slate-600');
            this.ui.btnNext.innerHTML = '<i class="fas fa-check"></i> הושלם';
        } else {
            this.ui.btnNext.classList.replace('bg-slate-600', 'bg-amber-600');
        }
    }

    async nextStep() {
        if (this.state.isAnimating || this.state.step >= 6) return;
        this.state.step++;
        this.updateUI();
        
        const current = this.steps[this.state.step];
        if (current.action) {
            this.state.isAnimating = true;
            this.ui.btnNext.disabled = true;
            this.ui.btnPrev.disabled = true;
            await current.action();
            this.state.isAnimating = false;
            this.ui.btnNext.disabled = false;
            this.ui.btnPrev.disabled = false;
            this.updateUI(); // refresh btn state
        }
    }
    
    prevStep() {
        if (this.state.isAnimating || this.state.step <= 0) return;
        // Due to state complexity (inventory, packets), prev step just resets and fast-forwards.
        // For a true simulation, rollback is complex. We'll do a soft reset.
        const targetStep = this.state.step - 1;
        this.reset();
        // Since we can't easily auto-play animations without blocking UI weirdly, 
        // we'll just let the user click through again, or we can just jump the state.
        // For pedagogy, clicking through is fine.
        this.state.step = targetStep;
        this.updateUI();
    }
    
    reset() {
        if (this.state.isAnimating) return;
        this.state.step = 0;
        this.ui.inventory.innerHTML = '';
        this.ui.netArea.querySelectorAll('.k-packet').forEach(e => e.remove());
        document.querySelectorAll('.k-line').forEach(e => e.classList.remove('active'));
        document.querySelectorAll('.k-node').forEach(e => e.classList.remove('active'));
        this.updateUI();
    }

    async animatePacket(from, to, text, colorClass, lineId) {
        return new Promise(resolve => {
            const fromNode = this.nodes[from];
            const toNode = this.nodes[to];
            
            // Highlight nodes and line
            document.querySelectorAll('.k-node').forEach(e => e.classList.remove('active'));
            this.ui['node' + from.charAt(0).toUpperCase() + from.slice(1)].classList.add('active');
            
            document.querySelectorAll('.k-line').forEach(e => e.classList.remove('active'));
            document.getElementById(lineId).classList.add('active');
            
            // Create packet
            const pkt = document.createElement('div');
            pkt.className = 'k-packet bg-' + colorClass + '-600';
            if(colorClass === 'amber') pkt.className = 'k-packet bg-amber-500';
            if(colorClass === 'emerald') pkt.className = 'k-packet bg-emerald-500 text-white';
            if(colorClass === 'purple') pkt.className = 'k-packet bg-purple-500 text-white';
            if(colorClass === 'blue') pkt.className = 'k-packet bg-blue-500 text-white';
            
            pkt.innerHTML = text;
            
            // Initial pos
            pkt.style.left = `calc(${fromNode.x}% - 20px)`;
            pkt.style.top = `calc(${fromNode.y}% - 10px)`;
            this.ui.netArea.appendChild(pkt);
            
            // Trigger reflow
            void pkt.offsetWidth;
            
            // Move
            pkt.style.opacity = '1';
            pkt.style.left = `calc(${toNode.x}% - 20px)`;
            pkt.style.top = `calc(${toNode.y}% - 10px)`;
            
            setTimeout(() => {
                pkt.style.opacity = '0';
                this.ui['node' + to.charAt(0).toUpperCase() + to.slice(1)].classList.add('active');
                setTimeout(() => {
                    pkt.remove();
                    document.getElementById(lineId).classList.remove('active');
                    resolve();
                }, 300);
            }, 1000); // travel time
        });
    }
    
    addInventory(name, bgClass, textClass, icon) {
        const item = document.createElement('div');
        item.className = `inventory-item ${bgClass} border border-slate-600 px-3 py-1 rounded flex items-center gap-2 ${textClass} font-bold text-xs shadow-lg`;
        item.innerHTML = `<i class="fas ${icon}"></i> ${name}`;
        this.ui.inventory.appendChild(item);
    }
}

// ==========================================
// INITIALIZATION
// ==========================================
function initChap3Simulations() {
    const container1 = document.getElementById('sim-container-authfactors');
    if (container1) { try { window.simAuth = new SimAuthFactors(container1); } catch(e) { console.error("SimAuth error:", e); } }
    
    const container2 = document.getElementById('sim-container-nist-matrix');
    if (container2) { try { window.simNistMatrix = new SimNistRiskMatrix(container2); } catch(e) { console.error("SimNistMatrix error:", e); } }
    
    const container3 = document.getElementById('sim-container-rainbow');
    if (container3) { try { window.simRainbow = new SimRainbow(container3); } catch(e) { console.error("SimRainbow error:", e); } }
    
    const container4 = document.getElementById('sim-container-challenge');
    if (container4) { try { window.sim4 = new SimSmartCardChallenge(container4); } catch(e) { console.error("SimChallenge error:", e); } }
    
    const container5 = document.getElementById('sim-container-biometric');
    if (container5) { try { window.simBiometric = new SimBiometricCurves(container5); } catch(e) { console.error("SimBiometric error:", e); } }
    
    const container6 = document.getElementById('sim-container-kerberos');
    if (container6) { try { window.simKerberos = new SimRemoteAuth(container6); } catch(e) { console.error("SimKerberos error:", e); } }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap3Simulations);
} else {
    initChap3Simulations();
}
