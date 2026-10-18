/**
 * Chapter 8 Simulations - Advanced Interactive Engines
 * Handles animations, state, and user interactions for IDS/IPS pedagogical simulations.
 */

class SimEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.parentElement.clientWidth || 800;
        this.height = this.canvas.parentElement.clientHeight || 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.particles = [];
        this.isRunning = false;
        this.frameId = null;

        window.addEventListener('resize', () => this.resize());

        if (window.ResizeObserver) {
            const ro = new ResizeObserver(() => {
                if (this.canvas.parentElement && this.canvas.parentElement.clientWidth > 0) {
                    this.resize();
                }
            });
            ro.observe(this.canvas.parentElement);
        }
    }

    resize() {
        if (!this.canvas || !this.canvas.parentElement) return;
        this.width = this.canvas.parentElement.clientWidth;
        this.height = this.canvas.parentElement.clientHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.draw();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.loop();
    }

    stop() {
        this.isRunning = false;
        if (this.frameId) cancelAnimationFrame(this.frameId);
    }

    loop() {
        if (!this.isRunning) return;
        this.update();
        this.draw();
        this.frameId = requestAnimationFrame(() => this.loop());
    }

    update() { }
    draw() { }
}

// ==========================================
// Tab 8.1 Simulation: Kill Chain
// ==========================================
class KillChainSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;

        this.stages = [
            { id: 1, name: 'Reconnaissance', desc: 'איסוף מידע (OSINT, NMAP)', color: '#3b82f6', completed: false, active: true },
            { id: 2, name: 'Initial Access', desc: 'גישה ראשונית (Phishing, Exploit)', color: '#6366f1', completed: false, active: false },
            { id: 3, name: 'Privilege Escalation', desc: 'העלאת הרשאות (Local Exploit)', color: '#8b5cf6', completed: false, active: false },
            { id: 4, name: 'Exploitation', desc: 'ניצול המערכת וגניבת מידע', color: '#ec4899', completed: false, active: false },
            { id: 5, name: 'Maintaining Access', desc: 'התקנת דלת אחורית (Backdoor)', color: '#ef4444', completed: false, active: false },
            { id: 6, name: 'Covering Tracks', desc: 'טשטוש עקבות (מחיקת לוגים)', color: '#1e293b', completed: false, active: false }
        ];

        this.currentStage = 0;
        this.packets = [];
        this.initControls();
    }

    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-next-8-1" class="sim-btn bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:bg-blue-500">
                    התקדם לשלב הבא
                </button>
                <button id="btn-reset-8-1" class="sim-btn bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 border border-slate-500">
                    אפס מתקפה
                </button>
            </div>
            <div class="absolute top-4 right-4 bg-slate-900/90 p-4 rounded-lg border border-blue-500/50 w-64 text-sm text-slate-300 font-mono shadow-xl">
                <div class="text-blue-400 font-bold mb-2 pb-1 border-b border-blue-500/30">Attacker Console</div>
                <div id="killchain-logs-8-1" class="h-40 overflow-y-auto space-y-2">
                    <div class="text-slate-500">> Waiting to initiate attack...</div>
                </div>
            </div>
        `);

        document.getElementById('btn-next-8-1').addEventListener('click', () => this.advanceStage());
        document.getElementById('btn-reset-8-1').addEventListener('click', () => this.resetSim());
    }

    log(msg, color) {
        const log = document.getElementById('killchain-logs-8-1');
        log.innerHTML += `<div style="color: ${color}">> ${msg}</div>`;
        log.scrollTop = log.scrollHeight;
    }

    advanceStage() {
        if(this.currentStage >= this.stages.length) {
            this.log('Target completely compromised.', '#22c55e');
            return;
        }
        
        let stage = this.stages[this.currentStage];
        stage.completed = true;
        stage.active = false;
        
        this.log(`[${stage.name}] ${stage.desc}`, stage.color);
        
        // Spawn animation packet
        this.packets.push({
            x: 50, y: this.height/2,
            tx: this.width/2 - 150 + this.currentStage * 60, ty: this.height/2,
            progress: 0, color: stage.color
        });
        
        this.currentStage++;
        if(this.currentStage < this.stages.length) {
            this.stages[this.currentStage].active = true;
        }
    }
    
    resetSim() {
        this.currentStage = 0;
        this.packets = [];
        this.stages.forEach((s, idx) => {
            s.completed = false;
            s.active = (idx === 0);
        });
        document.getElementById('killchain-logs-8-1').innerHTML = '<div class="text-slate-500">> Waiting to initiate attack...</div>';
    }

    update() {
        this.packets.forEach(p => {
            p.progress += 0.05;
        });
        this.packets = this.packets.filter(p => p.progress < 1);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw server icon
        const serverX = this.width - 100;
        const serverY = this.height / 2;
        this.ctx.fillStyle = '#334155';
        this.ctx.fillRect(serverX - 40, serverY - 60, 80, 120);
        this.ctx.fillStyle = '#94a3b8';
        this.ctx.fillRect(serverX - 30, serverY - 40, 60, 10);
        this.ctx.fillRect(serverX - 30, serverY - 20, 60, 10);
        this.ctx.fillRect(serverX - 30, serverY, 60, 10);
        this.ctx.fillStyle = 'white';
        this.ctx.font = '14px Arial';
        this.ctx.fillText("Target Server", serverX - 40, serverY + 80);
        
        // Draw stages
        const startX = this.width / 2 - 200;
        const step = 60;
        
        this.stages.forEach((s, idx) => {
            const x = startX + idx * step;
            const y = this.height / 2;
            
            // Connection line
            if(idx > 0) {
                this.ctx.beginPath();
                this.ctx.moveTo(x - step, y);
                this.ctx.lineTo(x, y);
                this.ctx.strokeStyle = s.completed ? s.color : '#334155';
                this.ctx.lineWidth = 4;
                this.ctx.stroke();
            }
            
            // Node
            this.ctx.beginPath();
            this.ctx.arc(x, y, 20, 0, Math.PI * 2);
            this.ctx.fillStyle = s.completed ? s.color : (s.active ? '#64748b' : '#1e293b');
            if(s.active && !s.completed) {
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = 'white';
            } else {
                this.ctx.shadowBlur = 0;
            }
            this.ctx.fill();
            this.ctx.strokeStyle = s.completed ? 'white' : '#475569';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Label
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(s.id, x, y);
            
            this.ctx.font = '12px Arial';
            this.ctx.fillText(s.name, x, y + 35);
        });
        
        // Draw Packets
        this.ctx.shadowBlur = 10;
        this.packets.forEach(p => {
            const x = p.x + (p.tx - p.x) * p.progress;
            const y = p.y + (p.ty - p.y) * p.progress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 8, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.shadowColor = p.color;
            this.ctx.fill();
        });
        this.ctx.shadowBlur = 0;
    }
}

// ==========================================
// Tab 8.2 Simulation: Base Rate Fallacy
// ==========================================
class BaseRateSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.fpRate = 0.01; // 1%
        this.speed = 30; // packets per frame
        this.isAuto = false;
        
        this.stats = {
            total: 0,
            tn: 0,
            tp: 0,
            fp: 0
        };
        
        this.packets = [];
        this.initControls();
    }
    
    initControls() {
        // Controls are already in HTML for 8.2, we just bind them
        const btnAuto = document.getElementById('btn-auto-8-2');
        const btnInteractive = document.getElementById('btn-interactive-8-2');
        const btnReset = document.getElementById('btn-reset-8-2');
        const sliderFp = document.getElementById('slider-fp');
        const sliderSpeed = document.getElementById('slider-speed');
        const fpLabel = document.getElementById('lbl-fp-rate');
        const interactivePanel = document.getElementById('interactive-panel-8-2');
        
        if(!btnAuto) return; // safety check
        
        btnAuto.addEventListener('click', () => {
            this.isAuto = true;
            this.fpRate = 0.001; // 0.1% for "good" auto
            this.speed = 50;
            interactivePanel.classList.add('opacity-0', 'pointer-events-none');
        });
        
        btnInteractive.addEventListener('click', () => {
            this.isAuto = false;
            interactivePanel.classList.remove('opacity-0', 'pointer-events-none');
            this.fpRate = parseFloat(sliderFp.value) / 100;
            this.speed = parseInt(sliderSpeed.value);
        });
        
        btnReset.addEventListener('click', () => {
            this.stats = { total: 0, tn: 0, tp: 0, fp: 0 };
            this.packets = [];
            this.updateHud();
        });
        
        sliderFp.addEventListener('input', (e) => {
            this.fpRate = parseFloat(e.target.value) / 100;
            fpLabel.innerText = e.target.value + '%';
        });
        
        sliderSpeed.addEventListener('input', (e) => {
            this.speed = parseInt(e.target.value);
        });
    }
    
    updateHud() {
        const hTotal = document.getElementById('hud-total');
        const hTn = document.getElementById('hud-tn');
        const hTp = document.getElementById('hud-tp');
        const hFp = document.getElementById('hud-fp');
        
        if(hTotal) {
            hTotal.innerText = this.stats.total.toLocaleString();
            hTn.innerText = this.stats.tn.toLocaleString();
            hTp.innerText = this.stats.tp.toLocaleString();
            hFp.innerText = this.stats.fp.toLocaleString();
        }
    }

    update() {
        // Generate packets based on speed
        for(let i=0; i<this.speed; i++) {
            // 99.9% of traffic is normal
            const isAttack = Math.random() < 0.001;
            this.stats.total++;
            
            let isAlert = false;
            let type = '';
            
            if(isAttack) {
                // True Positive (Assume 99% detection rate for attacks)
                if(Math.random() < 0.99) {
                    this.stats.tp++;
                    isAlert = true;
                    type = 'TP';
                } else {
                    type = 'FN'; // False Negative (silent)
                }
            } else {
                // Normal Traffic
                if(Math.random() < this.fpRate) {
                    this.stats.fp++;
                    isAlert = true;
                    type = 'FP';
                } else {
                    this.stats.tn++;
                    type = 'TN';
                }
            }
            
            // Only visually spawn alerts to save performance, plus a few normal ones
            if(isAlert || Math.random() < 0.1) {
                this.packets.push({
                    x: 0,
                    y: Math.random() * this.height,
                    tx: isAlert ? this.width - 50 : this.width + 50,
                    ty: isAlert ? 50 : Math.random() * this.height,
                    speed: 0.01 + Math.random() * 0.02,
                    progress: 0,
                    isAlert: isAlert,
                    type: type
                });
            }
        }
        
        this.packets.forEach(p => {
            p.progress += p.speed;
        });
        
        this.packets = this.packets.filter(p => p.progress < 1);
        
        // Throttle HUD updates for performance
        if(this.stats.total % 10 === 0) this.updateHud();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw Sensor
        this.ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
        this.ctx.fillRect(this.width/2 - 20, 0, 40, this.height);
        this.ctx.strokeStyle = '#3b82f6';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.width/2 - 20, 0, 40, this.height);
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText("IDS SENSOR", this.width/2, this.height/2);
        
        // Draw Packets
        this.packets.forEach(p => {
            const x = p.x + (p.tx - p.x) * p.progress;
            const y = p.y + (p.ty - p.y) * p.progress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, p.isAlert ? 4 : 2, 0, Math.PI * 2);
            
            if(p.type === 'TP') this.ctx.fillStyle = '#ef4444'; // Red
            else if(p.type === 'FP') this.ctx.fillStyle = '#fb923c'; // Orange
            else this.ctx.fillStyle = '#4ade80'; // Green
            
            if(p.isAlert) {
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = this.ctx.fillStyle;
            } else {
                this.ctx.shadowBlur = 0;
            }
            
            this.ctx.fill();
        });
        this.ctx.shadowBlur = 0;
    }
}

// ==========================================
// Tab 8.3 Simulation: Anomaly vs Signature
// ==========================================
class AnomalySignatureSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.events = [];
        this.initControls();
    }
    
    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-known-8-3" class="sim-btn bg-red-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-red-500 shadow-lg">
                    שלח מתקפה מוכרת (SQLi)
                </button>
                <button id="btn-zero-8-3" class="sim-btn bg-purple-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-purple-500 shadow-lg">
                    שלח מתקפת 0-Day
                </button>
                <button id="btn-weird-8-3" class="sim-btn bg-yellow-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-yellow-500 shadow-lg">
                    משתמש עם פעולה חריגה (תקין)
                </button>
            </div >
            
            <div class="absolute top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <div class="bg-rose-900/40 p-4 rounded-xl border-2 border-rose-500 w-48 mb-2">
                    <h3 class="font-bold text-rose-300">Signature Engine</h3>
                    <p class="text-xs text-rose-200 mt-1">חוקים מוכרים בלבד</p>
                </div>
                <div id="sig-status-8-3" class="text-white text-sm font-bold h-6"></div>
            </div>
            
            <div class="absolute top-1/2 left-3/4 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <div class="bg-indigo-900/40 p-4 rounded-xl border-2 border-indigo-500 w-48 mb-2">
                    <h3 class="font-bold text-indigo-300">Anomaly Engine</h3>
                    <p class="text-xs text-indigo-200 mt-1">למידת מכונה / חריגות</p>
                </div>
                <div id="anom-status-8-3" class="text-white text-sm font-bold h-6"></div>
            </div>
        `);
        
        document.getElementById('btn-known-8-3').addEventListener('click', () => this.sendTraffic('known'));
        document.getElementById('btn-zero-8-3').addEventListener('click', () => this.sendTraffic('zero'));
        document.getElementById('btn-weird-8-3').addEventListener('click', () => this.sendTraffic('weird'));
    }
    
    sendTraffic(type) {
        let msg = '';
        let sigResult = '';
        let anomResult = '';
        let sigColor = '';
        let anomColor = '';
        let pColor = '';
        
        const sigStatus = document.getElementById('sig-status-8-3');
        const anomStatus = document.getElementById('anom-status-8-3');
        
        if(type === 'known') {
            msg = 'SQL Injection';
            pColor = '#ef4444';
            sigResult = 'DETECTED! (Blocked)'; sigColor = '#ef4444';
            anomResult = 'DETECTED! (Blocked)'; anomColor = '#ef4444';
        } else if (type === 'zero') {
            msg = 'Unknown Exploit';
            pColor = '#a855f7';
            sigResult = 'MISSED (Not in DB)'; sigColor = '#4ade80';
            anomResult = 'DETECTED! (Anomaly)'; anomColor = '#ef4444';
        } else if (type === 'weird') {
            msg = 'User downloaded 5GB';
            pColor = '#eab308';
            sigResult = 'ALLOWED (No rules match)'; sigColor = '#4ade80';
            anomResult = 'FALSE POSITIVE! (Alert)'; anomColor = '#f97316';
        }
        
        this.events.push({
            y: this.height - 20,
            progress: 0,
            color: pColor,
            msg: msg
        });
        
        setTimeout(() => {
            sigStatus.innerText = sigResult;
            sigStatus.style.color = sigColor;
            anomStatus.innerText = anomResult;
            anomStatus.style.color = anomColor;
            
            setTimeout(() => {
                sigStatus.innerText = '';
                anomStatus.innerText = '';
            }, 3000);
        }, 1000);
    }
    
    update() {
        this.events.forEach(e => {
            e.progress += 0.02;
        });
        this.events = this.events.filter(e => e.progress < 1.5);
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.events.forEach(e => {
            const x = this.width / 2;
            const y = e.y - (e.progress * this.height);
            
            if(y > 0) {
                this.ctx.beginPath();
                this.ctx.arc(x, y, 10, 0, Math.PI * 2);
                this.ctx.fillStyle = e.color;
                this.ctx.fill();
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = e.color;
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
                
                this.ctx.fillStyle = 'white';
                this.ctx.font = '14px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(e.msg, x, y + 25);
            }
        });
    }
}


// ==========================================
// Tab 8.4 Simulation: HIDS (File Integrity)
// ==========================================
class HidsFimSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.fileHash = '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8';
        this.isCompromised = false;
        this.scanProgress = 0;
        this.lastScanTime = Date.now();
        
        this.initControls();
    }
    
    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-hack-8-4" class="sim-btn bg-red-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                    הזרק דלת אחורית (Hack File)
                </button>
                <button id="btn-fix-8-4" class="sim-btn bg-green-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hidden">
                    שחזר קובץ מקורי
                </button>
            </div >
            <div class="absolute top-4 left-4 bg-slate-900/90 p-4 rounded-lg border border-cyan-500/50 w-80 text-sm text-slate-300 font-mono shadow-xl">
                <div class="text-cyan-400 font-bold mb-2 pb-1 border-b border-cyan-500/30">HIDS - Tripwire Dashboard</div>
                <div class="mb-2">Target: <span class="text-white">/etc/shadow</span></div>
                <div class="mb-2">Baseline Hash:<br><span class="text-[10px] text-slate-500 break-all">5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8</span></div>
                <div>Current Hash:<br><span id="current-hash-8-4" class="text-[10px] text-green-400 break-all">5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8</span></div>
                <div id="fim-alert-8-4" class="mt-4 p-2 bg-red-900/50 border border-red-500 text-red-300 font-bold hidden text-center animate-pulse">
                    CRITICAL: File Integrity Violation!
                </div>
            </div>
        `);
        
        document.getElementById('btn-hack-8-4').addEventListener('click', () => {
            this.isCompromised = true;
            this.fileHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
            document.getElementById('btn-hack-8-4').classList.add('hidden');
            document.getElementById('btn-fix-8-4').classList.remove('hidden');
        });
        
        document.getElementById('btn-fix-8-4').addEventListener('click', () => {
            this.isCompromised = false;
            this.fileHash = '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8';
            document.getElementById('btn-hack-8-4').classList.remove('hidden');
            document.getElementById('btn-fix-8-4').classList.add('hidden');
            document.getElementById('current-hash-8-4').classList.remove('text-red-400');
            document.getElementById('current-hash-8-4').classList.add('text-green-400');
            document.getElementById('fim-alert-8-4').classList.add('hidden');
        });
    }

    update() {
        const now = Date.now();
        if (now - this.lastScanTime > 50) {
            this.scanProgress += 0.02;
            if (this.scanProgress >= 1) {
                this.scanProgress = 0;
                
                // Update UI on scan complete
                const hashEl = document.getElementById('current-hash-8-4');
                const alertEl = document.getElementById('fim-alert-8-4');
                
                if (hashEl) {
                    hashEl.innerText = this.fileHash;
                    if (this.isCompromised) {
                        hashEl.classList.remove('text-green-400');
                        hashEl.classList.add('text-red-400');
                        alertEl.classList.remove('hidden');
                    }
                }
            }
            this.lastScanTime = now;
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        const centerX = this.width / 2 + 100;
        const centerY = this.height / 2;
        
        // Draw Server / Hard Drive
        this.ctx.fillStyle = '#1e293b';
        this.ctx.beginPath();
        this.ctx.roundRect(centerX - 80, centerY - 60, 160, 120, 10);
        this.ctx.fill();
        this.ctx.strokeStyle = '#334155';
        this.ctx.lineWidth = 4;
        this.ctx.stroke();
        
        // Draw File
        this.ctx.fillStyle = this.isCompromised ? '#ef4444' : '#e2e8f0';
        this.ctx.fillRect(centerX - 30, centerY - 30, 60, 80);
        this.ctx.fillStyle = '#cbd5e1';
        this.ctx.fillRect(centerX - 20, centerY - 20, 40, 5);
        this.ctx.fillRect(centerX - 20, centerY - 10, 40, 5);
        this.ctx.fillStyle = '#475569';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('/etc/shadow', centerX, centerY + 70);
        
        // Draw Scanner
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 100, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Draw Scan Line
        const scanAngle = this.scanProgress * Math.PI * 2;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, centerY);
        this.ctx.lineTo(centerX + Math.cos(scanAngle) * 100, centerY + Math.sin(scanAngle) * 100);
        this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        
        // Scan Arc
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 100, scanAngle - 0.5, scanAngle);
        this.ctx.lineTo(centerX, centerY);
        this.ctx.fillStyle = 'rgba(6, 182, 212, 0.1)';
        this.ctx.fill();
    }
}

// ==========================================
// Tab 8.5 Simulation: NIDS Architecture
// ==========================================
class NidsArchSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.zones = [
            { id: 'internet', name: 'Internet', x: 50, y: 50, w: 100, h: this.height - 100, color: '#ef4444' },
            { id: 'fw', name: 'Firewall', x: 200, y: 50, w: 40, h: this.height - 100, color: '#f59e0b' },
            { id: 'dmz', name: 'DMZ', x: 290, y: 50, w: 150, h: Math.floor(this.height/2) - 30, color: '#3b82f6' },
            { id: 'internal', name: 'Internal Network', x: 290, y: Math.floor(this.height/2) + 30, w: this.width - 340, h: Math.floor(this.height/2) - 80, color: '#22c55e' }
        ];
        
        this.sensors = [];
        this.packets = [];
        
        this.initControls();
    }
    
    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-deploy-nids" class="sim-btn bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                    הצב חיישן בארגון
                </button>
                <button id="btn-attack-nids" class="sim-btn bg-red-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                    שלח התקפה לארגון
                </button>
            </div >

            <div id="nids-alert-8-5" class="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-900/90 text-white p-3 rounded-lg border border-red-500 shadow-xl opacity-0 transition-opacity font-bold text-center pointer-events-none">
                🚨 חדירה זוהתה! 🚨<br>
                    <span class="text-sm font-normal">החיישן צד את האיום</span>
            </div>
        `);
        
        document.getElementById('btn-deploy-nids').addEventListener('click', () => {
            const locs = [
                { x: 170, y: this.height/2 }, // Outside FW
                { x: 260, y: this.height/2 }, // Inside FW
                { x: 480, y: 150 }            // Inside DMZ
            ];
            const loc = locs[this.sensors.length % locs.length];
            this.sensors.push({ x: loc.x, y: loc.y, active: true });
        });
        
        document.getElementById('btn-attack-nids').addEventListener('click', () => {
            this.packets.push({
                x: 100, y: Math.random() > 0.5 ? 150 : this.height - 150,
                tx: this.width - 100, ty: Math.random() > 0.5 ? 150 : this.height - 150,
                progress: 0,
                caught: false
            });
        });
    }

    update() {
        this.packets.forEach(p => {
            if (p.caught) return;
            p.progress += 0.01;
            
            const px = p.x + (p.tx - p.x) * p.progress;
            const py = p.y + (p.ty - p.y) * p.progress;
            
            // Check collision with sensors
            this.sensors.forEach(s => {
                const dist = Math.hypot(px - s.x, py - s.y);
                if (dist < 40 && !p.caught) {
                    p.caught = true;
                    this.showAlert();
                }
            });
        });
        
        this.packets = this.packets.filter(p => p.progress < 1 && !p.caught);
    }
    
    showAlert() {
        const el = document.getElementById('nids-alert-8-5');
        if(el) {
            el.classList.remove('opacity-0');
            setTimeout(() => el.classList.add('opacity-0'), 2000);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw Zones
        this.zones.forEach(z => {
            this.ctx.fillStyle = z.color + '20'; // 20% opacity
            this.ctx.fillRect(z.x, z.y, z.w, z.h);
            this.ctx.strokeStyle = z.color;
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(z.x, z.y, z.w, z.h);
            
            this.ctx.fillStyle = z.color;
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(z.name, z.x + z.w/2, z.y + 25);
        });
        
        // Draw Sensors
        this.sensors.forEach(s => {
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, 15, 0, Math.PI * 2);
            this.ctx.fillStyle = '#cbd5e1';
            this.ctx.fill();
            this.ctx.strokeStyle = '#475569';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            this.ctx.fillStyle = '#0f172a';
            this.ctx.font = '10px Arial';
            this.ctx.fillText("NIDS", s.x, s.y + 3);
            
            // Range indicator
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, 40, 0, Math.PI * 2);
            this.ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
            this.ctx.stroke();
        });
        
        // Draw Packets
        this.packets.forEach(p => {
            const x = p.x + (p.tx - p.x) * p.progress;
            const y = p.y + (p.ty - p.y) * p.progress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = '#ef4444';
            this.ctx.fill();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = '#ef4444';
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });
    }
}

// ==========================================
// Tab 8.9 Simulation: Snort Factory
// ==========================================
class SnortFactorySim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.stages = [
            { name: 'Sniffer', x: this.width * 0.15 },
            { name: 'Decoder', x: this.width * 0.35 },
            { name: 'Engine (IPS)', x: this.width * 0.55 },
            { name: 'Alerter/Logger', x: this.width * 0.85 }
        ];
        
        this.packets = [];
        this.initControls();
    }
    
    initControls() {
        const btnAttack = document.getElementById('btn-attack-8-9');
        const btnNormal = document.getElementById('btn-normal-8-9');
        
        if (btnAttack) {
            btnAttack.addEventListener('click', () => this.spawnPacket(true));
        }
        if (btnNormal) {
            btnNormal.addEventListener('click', () => this.spawnPacket(false));
        }
    }
    
    spawnPacket(isMalicious) {
        this.packets.push({
            x: 0,
            y: this.height / 2,
            targetX: this.width,
            progress: 0,
            isMalicious: isMalicious,
            state: 'raw', // raw, decoded, dropped, alerted
            msg: isMalicious ? 'cmd.exe' : 'GET /index.html'
        });
    }

    logTerm(msg, color) {
        const term = document.getElementById('snort-terminal');
        if(term) {
            term.innerHTML += `<div style="color: ${color}">> ${msg}</div>`;
            term.scrollTop = term.scrollHeight;
        }
    }

    update() {
        this.packets.forEach(p => {
            if(p.state === 'dropped') return;
            
            p.x += 3;
            
            // Check stages
            if (p.x > this.stages[1].x && p.state === 'raw') {
                p.state = 'decoded';
            }
            
            if (p.x > this.stages[2].x && p.state === 'decoded') {
                if (p.isMalicious) {
                    p.state = 'dropped';
                    this.logTerm('[!] ALERT: Executable command in payload (cmd.exe)! DROP PACKET', '#ef4444');
                    
                    // Spark effect
                    for(let i=0; i<5; i++) {
                        this.particles.push({
                            x: p.x, y: p.y,
                            vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5,
                            life: 20
                        });
                    }
                }
            }
            
            if (p.x > this.stages[3].x && p.state === 'decoded') {
                p.state = 'logged';
                this.logTerm('[OK] Traffic permitted.', '#4ade80');
            }
        });
        
        this.particles.forEach(pt => {
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life--;
        });
        
        this.packets = this.packets.filter(p => p.x < this.width && p.state !== 'dropped');
        this.particles = this.particles.filter(pt => pt.life > 0);
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw pipe
        this.ctx.fillStyle = '#1e293b';
        this.ctx.fillRect(0, this.height/2 - 20, this.width, 40);
        
        // Draw stages
        this.stages.forEach(s => {
            this.ctx.fillStyle = '#334155';
            this.ctx.fillRect(s.x - 40, this.height/2 - 50, 80, 100);
            this.ctx.strokeStyle = '#64748b';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(s.x - 40, this.height/2 - 50, 80, 100);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(s.name, s.x, this.height/2 + 70);
        });
        
        // Draw Packets
        this.ctx.font = '12px Courier';
        this.ctx.textAlign = 'center';
        
        this.packets.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
            this.ctx.fillStyle = p.isMalicious ? '#ef4444' : '#3b82f6';
            this.ctx.fill();
            
            this.ctx.fillStyle = 'white';
            const text = p.state === 'raw' ? '0101' : p.msg;
            this.ctx.fillText(text, p.x, p.y - 15);
        });
        
        // Draw particles
        this.particles.forEach(pt => {
            this.ctx.beginPath();
            this.ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(239, 68, 68, ${ pt.life / 20 })`;
            this.ctx.fill();
        });
    }
}

// ==========================================
// Tab 8.6 Simulation: Hybrid IDS Correlation
// ==========================================
class HybridCorrelationSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.nodes = [
            { id: 'nids', x: this.width * 0.2, y: this.height * 0.3, type: 'NIDS', label: 'חיישן NIDS ראשי', color: '#3b82f6' },
            { id: 'hids1', x: this.width * 0.2, y: this.height * 0.5, type: 'HIDS', label: 'שרת WEB (HIDS)', color: '#06b6d4' },
            { id: 'hids2', x: this.width * 0.2, y: this.height * 0.7, type: 'HIDS', label: 'שרת SQL (HIDS)', color: '#06b6d4' },
            { id: 'soc', x: this.width * 0.8, y: this.height * 0.5, type: 'SOC', label: 'מנוע קורלציה (SOC)', color: '#8b5cf6' }
        ];

        this.alerts = [];
        this.correlatedEvents = [];
        this.time = 0;
        this.attackSequenceActive = false;
        
        this.initControls();
    }

    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-auto-8-6" class="sim-btn bg-amber-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:bg-amber-500">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg>
                    הפעל מתקפה משולבת
                </button>
                <button id="btn-correlate-8-6" class="sim-btn bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 border border-slate-500">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h3a2 2 0 002-2v-1h2v1a2 2 0 002 2h3a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2h-3a2 2 0 00-2 2v1h-2V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z"></path></svg>
                    בצע קורלציה
                </button>
            </div >
            <div id="soc-screen-8-6" class="absolute top-4 right-4 bg-slate-900/80 border border-amber-500/50 p-4 rounded-lg w-64 h-64 overflow-hidden flex flex-col justify-end text-xs font-mono">
                <div class="text-amber-400 mb-2 border-b border-amber-500/30 pb-1">SOC Dashboard</div>
                <div id="soc-logs-8-6" class="flex-1 overflow-y-auto space-y-1 text-slate-300"></div>
            </div>
        `);
        
        document.getElementById('btn-auto-8-6').addEventListener('click', () => this.runAttackSequence());
        document.getElementById('btn-correlate-8-6').addEventListener('click', () => this.correlateAlerts());
    }

    runAttackSequence() {
        if(this.attackSequenceActive) return;
        this.attackSequenceActive = true;
        this.alerts = [];
        document.getElementById('soc-logs-8-6').innerHTML = '';
        
        setTimeout(() => this.spawnAlert('nids', 'סריקת פורטים זוהתה', '#ef4444'), 500);
        setTimeout(() => this.spawnAlert('hids1', 'התחברות SSH חריגה', '#f59e0b'), 2000);
        setTimeout(() => this.spawnAlert('nids', 'תעבורת SQL Injection', '#ef4444'), 3500);
        setTimeout(() => this.spawnAlert('hids2', 'קובץ shadow שונה', '#ef4444'), 5000);
        
        setTimeout(() => { this.attackSequenceActive = false; }, 6000);
    }

    spawnAlert(sourceId, msg, color) {
        const source = this.nodes.find(n => n.id === sourceId);
        const target = this.nodes.find(n => n.id === 'soc');
        
        this.alerts.push({
            x: source.x,
            y: source.y,
            tx: target.x,
            ty: target.y,
            msg: msg,
            color: color,
            progress: 0,
            active: true
        });
        
        // Add to log immediately for visuals
        const log = document.getElementById('soc-logs-8-6');
        log.innerHTML += `<div class="text-slate-400 opacity-50">[RAW] ${ source.type }: ${ msg }</div>`;
        log.scrollTop = log.scrollHeight;
    }

    correlateAlerts() {
        if(this.alerts.length < 4 && !this.attackSequenceActive) {
            const log = document.getElementById('soc-logs-8-6');
            log.innerHTML = `<div class="text-green-400"> -> No advanced threats correlated.</div>` + log.innerHTML;
            return;
        }
        
        const log = document.getElementById('soc-logs-8-6');
        log.innerHTML = `<div class="text-amber-400 font-bold bg-amber-900/30 p-1 rounded border border-amber-500/50 mt-2">
            [CORRELATION ALERT] <br>
            Multi-stage attack detected! <br>
                Chain: Recon -> Lateral -> Data Breach
        </div>` + log.innerHTML;
        
        this.alerts = [];
        this.createShockwave(this.nodes.find(n => n.id === 'soc'));
    }

    createShockwave(node) {
        this.correlatedEvents.push({ x: node.x, y: node.y, radius: 10, maxRadius: 150, alpha: 1 });
    }

    update() {
        this.time++;
        
        this.alerts.forEach(a => {
            if(a.active) {
                a.progress += 0.02;
                if(a.progress >= 1) {
                    a.active = false;
                }
            }
        });
        
        this.correlatedEvents.forEach(e => {
            e.radius += 2;
            e.alpha -= 0.02;
        });
        
        this.alerts = this.alerts.filter(a => a.active);
        this.correlatedEvents = this.correlatedEvents.filter(e => e.alpha > 0);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw grid background
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        for(let i=0; i<this.width; i+=40) {
            this.ctx.beginPath(); this.ctx.moveTo(i, 0); this.ctx.lineTo(i, this.height); this.ctx.stroke();
        }
        for(let i=0; i<this.height; i+=40) {
            this.ctx.beginPath(); this.ctx.moveTo(0, i); this.ctx.lineTo(this.width, i); this.ctx.stroke();
        }

        // Draw connections
        const soc = this.nodes.find(n => n.id === 'soc');
        this.nodes.forEach(n => {
            if(n.id !== 'soc') {
                this.ctx.beginPath();
                this.ctx.moveTo(n.x, n.y);
                this.ctx.lineTo(soc.x, soc.y);
                this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                this.ctx.setLineDash([5, 5]);
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        });

        // Draw shockwaves
        this.correlatedEvents.forEach(e => {
            this.ctx.beginPath();
            this.ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
            this.ctx.strokeStyle = `rgba(245, 158, 11, ${e.alpha})`;
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        });

        // Draw alerts
        this.alerts.forEach(a => {
            const x = a.x + (a.tx - a.x) * a.progress;
            const y = a.y + (a.ty - a.y) * a.progress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = a.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = a.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '12px Arial';
            this.ctx.fillText(a.msg, x - 30, y - 15);
        });

        // Draw nodes
        this.nodes.forEach(n => {
            this.ctx.beginPath();
            this.ctx.arc(n.x, n.y, 25, 0, Math.PI * 2);
            this.ctx.fillStyle = n.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = n.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(n.type, n.x, n.y + 5);
            
            this.ctx.fillStyle = '#94a3b8';
            this.ctx.font = '14px Arial';
            this.ctx.fillText(n.label, n.x, n.y + 45);
        });
    }
}


// ==========================================
// Tab 8.7 Simulation: IDMEF Builder
// ==========================================
class IdmefBuilderSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        this.initControls();
    }

    initControls() {
        const container = this.canvas.parentElement;
        container.innerHTML = `
            <div class="flex h-full w-full bg-slate-900 text-slate-300 font-mono text-sm" dir="ltr">
                <div class="w-1/3 p-4 border-r border-slate-700 bg-slate-800/50 flex flex-col gap-4">
                    <h4 class="text-fuchsia-400 font-bold mb-2">Drag Components</h4>
                    <div draggable="true" class="drag-item bg-slate-800 p-3 rounded cursor-move border border-slate-600 hover:border-fuchsia-500" data-xml="&lt;Analyzer analyzerid='snort-dmz'&gt;&#10;  &lt;Node category='dns'&gt;dmz-sensor.local&lt;/Node&gt;&#10;&lt;/Analyzer&gt;">
                        [+] Analyzer (Snort Sensor)
                    </div>
                    <div draggable="true" class="drag-item bg-slate-800 p-3 rounded cursor-move border border-slate-600 hover:border-fuchsia-500" data-xml="&lt;Source spoofed='unknown'&gt;&#10;  &lt;Node&gt;&lt;Address category='ipv4-addr'&gt;192.168.1.100&lt;/Address&gt;&lt;/Node&gt;&#10;&lt;/Source&gt;">
                        [+] Source (Attacker IP)
                    </div>
                    <div draggable="true" class="drag-item bg-slate-800 p-3 rounded cursor-move border border-slate-600 hover:border-fuchsia-500" data-xml="&lt;Target&gt;&#10;  &lt;Node&gt;&lt;Address category='ipv4-addr'&gt;10.0.0.5&lt;/Address&gt;&lt;/Node&gt;&#10;&lt;/Target&gt;">
                        [+] Target (Victim Server)
                    </div>
                    <div draggable="true" class="drag-item bg-slate-800 p-3 rounded cursor-move border border-slate-600 hover:border-fuchsia-500" data-xml="&lt;Classification text='SQL Injection Attempt'&gt;&#10;  &lt;Reference origin='cve'&gt;CVE-2023-1234&lt;/Reference&gt;&#10;&lt;/Classification&gt;">
                        [+] Classification (SQLi CVE)
                    </div>
                    
                    <button id="btn-validate-8-7" class="mt-auto bg-fuchsia-600 text-white font-bold py-2 rounded hover:bg-fuchsia-500 transition">
                        Validate XML
                    </button>
                </div>
                
                <div class="w-2/3 p-4 flex flex-col">
                    <h4 class="text-slate-400 mb-2">IDMEF Document Preview</h4>
                    <div id="xml-dropzone" class="flex-1 bg-black rounded border-2 border-dashed border-slate-700 p-4 overflow-y-auto whitespace-pre font-mono text-green-400">
&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;IDMEF-Message version="1.0"&gt;
  &lt;Alert messageid="abc123xyz"&gt;
    <span class="text-slate-500 italic">... Drop components here ...</span>
  &lt;/Alert&gt;
&lt;/IDMEF-Message&gt;
                    </div>
                </div>
            </div >
            `;

        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const dropzone = document.getElementById('xml-dropzone');
        let currentContent = "";
        
        document.querySelectorAll('.drag-item').forEach(item => {
            item.addEventListener('dragstart', e => {
                e.dataTransfer.setData('text/plain', item.dataset.xml);
            });
        });

        dropzone.addEventListener('dragover', e => {
            e.preventDefault();
            dropzone.classList.add('border-fuchsia-500');
        });

        dropzone.addEventListener('dragleave', e => {
            dropzone.classList.remove('border-fuchsia-500');
        });

        dropzone.addEventListener('drop', e => {
            e.preventDefault();
            dropzone.classList.remove('border-fuchsia-500');
            const data = e.dataTransfer.getData('text/plain');
            
            if(!currentContent.includes(data.substring(0, 15))) {
                currentContent += "    " + data.replace(/\n/g, "\n    ") + "\n";
                
                dropzone.innerHTML = `&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;IDMEF-Message version="1.0"&gt;
  &lt;Alert messageid="abc123xyz"&gt;
${currentContent}  &lt;/Alert&gt;
&lt;/IDMEF-Message&gt;`;
            }
        });
        
        document.getElementById('btn-validate-8-7').addEventListener('click', () => {
            if(currentContent.includes('Analyzer') && currentContent.includes('Source') && currentContent.includes('Target') && currentContent.includes('Classification')) {
                alert('Valid IDMEF! SOC systems successfully ingested the alert.');
            } else {
                alert('Invalid IDMEF Structure! A valid alert must contain Analyzer, Source, Target, and Classification blocks.');
            }
        });
    }

    start() {} // Handled by DOM
    stop() {}
}


// ==========================================
// Tab 8.8 Simulation: Honeypot Trap
// ==========================================
class HoneypotSim extends SimEngine {
    constructor(canvasId) {
        super(canvasId);
        if (!this.canvas) return;
        
        this.nodes = [
            { id: 'attacker', x: 50, y: this.height / 2, type: 'Attacker', color: '#ef4444', icon: '💻' },
            { id: 'low_hp', x: this.width * 0.4, y: this.height * 0.3, type: 'Low-Interaction', color: '#eab308', info: 'Port 80 Emulation', icon: '🍯' },
            { id: 'high_hp', x: this.width * 0.4, y: this.height * 0.7, type: 'High-Interaction', color: '#ca8a04', info: 'Real Windows Server', icon: '🍯' },
            { id: 'soc', x: this.width * 0.8, y: this.height / 2, type: 'SOC DB', color: '#3b82f6', info: 'Intel Database', icon: '🛡️' }
        ];

        this.packets = [];
        this.intel = [];
        this.time = 0;
        this.initControls();
    }

    initControls() {
        const container = this.canvas.parentElement;
        container.insertAdjacentHTML('beforeend', `
            <div class="absolute bottom-4 left-0 w-full flex justify-center gap-4 z-20" dir="rtl">
                <button id="btn-low-8-8" class="sim-btn bg-slate-700 text-white px-6 py-2 rounded-lg font-bold border border-slate-500">
                    הפעל סריקה ל-Low-Interaction
                </button>
                <button id="btn-high-8-8" class="sim-btn bg-yellow-700 text-white px-6 py-2 rounded-lg font-bold shadow-lg border border-yellow-500">
                    הפעל חדירה ל-High-Interaction
                </button>
            </div >
            <div id="intel-db-8-8" class="absolute top-4 right-4 bg-slate-900/90 p-4 rounded-lg border border-blue-500/50 w-64 text-sm text-slate-300 font-mono shadow-xl">
                <div class="text-blue-400 font-bold mb-2 pb-1 border-b border-blue-500/30">Threat Intelligence</div>
                <div id="intel-logs-8-8" class="h-40 overflow-y-auto space-y-2"></div>
            </div>
        `);
        
        document.getElementById('btn-low-8-8').addEventListener('click', () => this.shootPacket('low_hp'));
        document.getElementById('btn-high-8-8').addEventListener('click', () => this.shootPacket('high_hp'));
    }

    shootPacket(targetId) {
        const source = this.nodes.find(n => n.id === 'attacker');
        const target = this.nodes.find(n => n.id === targetId);
        
        this.packets.push({
            x: source.x, y: source.y, tx: target.x, ty: target.y,
            progress: 0, target: targetId, stage: 1
        });
    }

    logIntel(msg) {
        const log = document.getElementById('intel-logs-8-8');
        log.innerHTML += `<div><span class="text-yellow-400">></span> ${msg}</div>`;
        log.scrollTop = log.scrollHeight;
    }

    update() {
        this.packets.forEach(p => {
            p.progress += (p.stage === 1) ? 0.02 : 0.015;
            
            if (p.progress >= 1) {
                if (p.stage === 1) {
                    // Reached honeypot
                    const hp = this.nodes.find(n => n.id === p.target);
                    const soc = this.nodes.find(n => n.id === 'soc');
                    
                    if (p.target === 'low_hp') {
                        this.logIntel('Port scan detected. Basic IP logged.');
                        p.x = hp.x; p.y = hp.y; p.tx = soc.x; p.ty = soc.y;
                        p.progress = 0; p.stage = 2; p.color = '#eab308';
                    } else if (p.target === 'high_hp') {
                        this.logIntel('0-Day payload uploaded! Captured binary signature.');
                        p.x = hp.x; p.y = hp.y; p.tx = soc.x; p.ty = soc.y;
                        p.progress = 0; p.stage = 2; p.color = '#ca8a04';
                    }
                } else if (p.stage === 2) {
                    p.active = false; // reached SOC
                }
            }
        });
        
        this.packets = this.packets.filter(p => p.active !== false);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Draw connections to SOC
        const soc = this.nodes.find(n => n.id === 'soc');
        this.nodes.forEach(n => {
            if (n.id === 'low_hp' || n.id === 'high_hp') {
                this.ctx.beginPath();
                this.ctx.moveTo(n.x, n.y);
                this.ctx.lineTo(soc.x, soc.y);
                this.ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
            }
        });

        // Draw Packets
        this.packets.forEach(p => {
            const x = p.x + (p.tx - p.x) * p.progress;
            const y = p.y + (p.ty - p.y) * p.progress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = p.stage === 1 ? '#ef4444' : p.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = this.ctx.fillStyle;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });

        // Draw Nodes
        this.nodes.forEach(n => {
            this.ctx.beginPath();
            this.ctx.arc(n.x, n.y, 35, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            this.ctx.fill();
            this.ctx.lineWidth = 3;
            this.ctx.strokeStyle = n.color;
            this.ctx.stroke();
            
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(n.icon, n.x, n.y);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 14px Arial';
            this.ctx.fillText(n.type, n.x, n.y + 55);
            
            if(n.info) {
                this.ctx.fillStyle = '#94a3b8';
                this.ctx.font = '12px Arial';
                this.ctx.fillText(n.info, n.x, n.y + 75);
            }
        });
    }
}



// Initialize all simulations
let activeSims = {};

function initChap8Simulations() {
    activeSims['sim81'] = new KillChainSim('canvas-8-1');
    activeSims['sim82'] = new BaseRateSim('canvas-8-2');
    activeSims['sim83'] = new AnomalySignatureSim('canvas-8-3');
    activeSims['sim84'] = new HidsFimSim('canvas-8-4');
    activeSims['sim85'] = new NidsArchSim('canvas-8-5');
    activeSims['sim86'] = new HybridCorrelationSim('canvas-8-6');
    activeSims['sim87'] = new IdmefBuilderSim('canvas-8-7');
    activeSims['sim88'] = new HoneypotSim('canvas-8-8');
    activeSims['sim89'] = new SnortFactorySim('canvas-8-9');
    
    // Start canvas based sims
    if(activeSims['sim81']) activeSims['sim81'].start();
    if(activeSims['sim82']) activeSims['sim82'].start();
    if(activeSims['sim83']) activeSims['sim83'].start();
    if(activeSims['sim84']) activeSims['sim84'].start();
    if(activeSims['sim85']) activeSims['sim85'].start();
    if(activeSims['sim86']) activeSims['sim86'].start();
    if(activeSims['sim88']) activeSims['sim88'].start();
    if(activeSims['sim89']) activeSims['sim89'].start();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChap8Simulations);
} else {
    initChap8Simulations();
}
