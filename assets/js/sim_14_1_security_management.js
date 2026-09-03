/**
 * sim_14_1_security_management.js
 * Simulation 14.1: PDCA Lifecycle (Plan, Do, Check, Act)
 * Academic level interactive simulation for Information Security Management.
 */

class Sim14_1_PDCA_Lifecycle {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container ${containerId} not found`);
            return;
        }
        
        this.state = {
            isRunning: false,
            mode: 'idle', // idle, auto, manual
            currentPhase: 0, // 0: None, 1: P, 2: D, 3: C, 4: A
            shieldLevel: 0,
            logMessages: [],
            animationFrame: null,
            particles: [],
            threats: []
        };
        
        this.nodes = [
            { id: 1, name: 'Plan', label: 'תכנון', color: '#3b82f6', angle: -Math.PI / 2, desc: 'הערכת סיכונים, קביעת יעדים ומדיניות' },
            { id: 2, name: 'Do', label: 'ביצוע', color: '#10b981', angle: 0, desc: 'יישום בקרות טכניות וניהוליות' },
            { id: 3, name: 'Check', label: 'בדיקה', color: '#f59e0b', angle: Math.PI / 2, desc: 'ניטור, מבדקים פנימיים וסקר הנהלה' },
            { id: 4, name: 'Act', label: 'שיפור', color: '#8b5cf6', angle: Math.PI, desc: 'תיקון ליקויים ועדכון נהלים' }
        ];

        this.initDOM();
        this.bindEvents();
        this.resizeCanvas();
        
        // Handle window resize
        this.resizeHandler = () => this.resizeCanvas();
        window.addEventListener('resize', this.resizeHandler);
        
        // Start render loop
        this.lastTime = performance.now();
        this.animate = this.animate.bind(this);
        this.state.animationFrame = requestAnimationFrame(this.animate);
        
        this.log("מערכת הופעלה. ממתין לתחילת מחזור אבטחה.");
    }

    initDOM() {
        // Enforce LTR for layout stability, RTL for text inside elements
        this.container.innerHTML = `
            <div class="sim-wrapper bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col xl:flex-row relative" style="min-height: 600px; direction: ltr; font-family: 'Heebo', sans-serif;">
                
                <!-- Left: Canvas Area -->
                <div class="flex-1 relative overflow-hidden min-h-[400px]" id="pdca-canvas-container">
                    <canvas id="pdca-canvas" class="absolute inset-0 w-full h-full"></canvas>
                    
                    <!-- HTML Overlay Nodes -->
                    <div id="nodes-overlay" class="absolute inset-0 pointer-events-none"></div>
                    
                    <!-- Core Element -->
                    <div id="org-core" class="absolute w-24 h-24 bg-slate-800 border-4 border-slate-700 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all duration-500 z-10" style="top: 50%; left: 50%; transform: translate(-50%, -50%);">
                        <i class="fa-solid fa-server text-3xl text-slate-400" id="core-icon"></i>
                        <!-- Shield SVG -->
                        <svg class="absolute inset-0 w-full h-full -m-4 scale-150 opacity-0 transition-opacity duration-1000" id="core-shield" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="5 5" class="animate-[spin_10s_linear_infinite]" />
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" stroke-width="1" opacity="0.5" />
                        </svg>
                    </div>
                </div>
                
                <!-- Right: Console & Controls (RTL text) -->
                <div class="w-full xl:w-80 bg-slate-950 border-l border-slate-800 flex flex-col z-20" dir="rtl">
                    <!-- Header -->
                    <div class="p-4 border-b border-slate-800 bg-slate-900">
                        <h3 class="text-xl font-bold text-white flex items-center gap-2">
                            <i class="fa-solid fa-terminal text-blue-400"></i> מסוף ניהול (ISMS)
                        </h3>
                    </div>
                    
                    <!-- Log Window -->
                    <div class="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-2" id="sim-log">
                        <!-- Logs injected here -->
                    </div>
                    
                    <!-- Controls -->
                    <div class="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
                        <button id="btn-auto-run" class="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)]">
                            <i class="fa-solid fa-play"></i> הרצה אוטומטית
                        </button>
                        <div class="flex gap-2">
                            <button id="btn-manual-step" class="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
                                <i class="fa-solid fa-forward-step"></i> צעד הבא
                            </button>
                            <button id="btn-reset" class="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
                                <i class="fa-solid fa-rotate-left"></i> איפוס
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.canvas = this.container.querySelector('#pdca-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.logContainer = this.container.querySelector('#sim-log');
        this.nodesOverlay = this.container.querySelector('#nodes-overlay');
        this.coreShield = this.container.querySelector('#core-shield');
        this.coreIcon = this.container.querySelector('#core-icon');
        
        this.buildHTMLNodes();
    }
    
    buildHTMLNodes() {
        this.nodesOverlay.innerHTML = '';
        this.nodes.forEach(node => {
            const nodeEl = document.createElement('div');
            nodeEl.className = `absolute flex flex-col items-center justify-center transition-all duration-700 opacity-50 scale-90`;
            nodeEl.id = `node-${node.id}`;
            nodeEl.style.width = '120px';
            nodeEl.style.height = '120px';
            
            nodeEl.innerHTML = `
                <div class="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg relative" style="background: ${node.color}; box-shadow: 0 0 0px ${node.color}; transition: all 0.5s ease;">
                    ${node.name.charAt(0)}
                    <div class="absolute inset-0 rounded-full border-2 border-white opacity-0 scale-150 transition-all duration-500" id="ring-${node.id}"></div>
                </div>
                <div class="mt-2 bg-slate-800 text-white px-3 py-1 rounded-md text-sm font-bold border border-slate-700" dir="rtl">${node.label}</div>
            `;
            
            this.nodesOverlay.appendChild(nodeEl);
        });
    }

    resizeCanvas() {
        const container = this.container.querySelector('#pdca-canvas-container');
        if (!container) return;
        
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
        this.radius = Math.min(this.canvas.width, this.canvas.height) * 0.35;
        
        // Reposition HTML Nodes
        this.nodes.forEach(node => {
            const el = document.getElementById(`node-${node.id}`);
            if (el) {
                const x = this.centerX + Math.cos(node.angle) * this.radius;
                const y = this.centerY + Math.sin(node.angle) * this.radius;
                el.style.left = `${x}px`;
                el.style.top = `${y}px`;
                el.style.transform = `translate(-50%, -50%) scale(${this.state.currentPhase === node.id ? 1.1 : 0.9})`;
            }
        });
    }

    bindEvents() {
        this.container.querySelector('#btn-auto-run').addEventListener('click', () => this.startAutoRun());
        this.container.querySelector('#btn-manual-step').addEventListener('click', () => this.manualStep());
        this.container.querySelector('#btn-reset').addEventListener('click', () => this.reset());
    }

    log(msg, type = 'info') {
        const colors = {
            'info': 'text-slate-300',
            'success': 'text-emerald-400',
            'warning': 'text-amber-400',
            'danger': 'text-rose-400',
            'system': 'text-blue-400'
        };
        
        const time = new Date().toLocaleTimeString('he-IL', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const entry = document.createElement('div');
        entry.className = `border-b border-slate-800/50 pb-2 mb-2 ${colors[type]} animate-[slideUp_0.3s_ease-out]`;
        entry.innerHTML = `<span class="text-slate-500 text-xs mr-2">[${time}]</span> ${msg}`;
        
        this.logContainer.appendChild(entry);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
        
        this.state.logMessages.push({ time, msg, type });
        if (this.state.logMessages.length > 50) this.state.logMessages.shift();
    }

    setPhase(phaseId) {
        this.state.currentPhase = phaseId;
        
        this.nodes.forEach(node => {
            const el = document.getElementById(`node-${node.id}`);
            const circle = el.querySelector('.rounded-full');
            const ring = el.querySelector(`[id^="ring-"]`);
            
            if (node.id === phaseId) {
                el.classList.remove('opacity-50', 'scale-90');
                el.classList.add('opacity-100', 'scale-110');
                circle.style.boxShadow = `0 0 30px ${node.color}`;
                ring.classList.remove('opacity-0', 'scale-150');
                ring.classList.add('opacity-100', 'scale-100', 'animate-[ping_2s_infinite]');
            } else {
                el.classList.add('opacity-50', 'scale-90');
                el.classList.remove('opacity-100', 'scale-110');
                circle.style.boxShadow = `0 0 0px ${node.color}`;
                ring.classList.add('opacity-0', 'scale-150');
                ring.classList.remove('opacity-100', 'scale-100', 'animate-[ping_2s_infinite]');
            }
        });
        
        this.spawnDataParticles(phaseId);
    }
    
    spawnDataParticles(targetPhaseId) {
        if (targetPhaseId === 0) return;
        
        // Spawn particles flowing from core to the active phase
        const node = this.nodes.find(n => n.id === targetPhaseId);
        if (!node) return;
        
        const endX = this.centerX + Math.cos(node.angle) * (this.radius - 50);
        const endY = this.centerY + Math.sin(node.angle) * (this.radius - 50);
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.state.particles.push({
                    x: this.centerX,
                    y: this.centerY,
                    startX: this.centerX,
                    startY: this.centerY,
                    endX: endX,
                    endY: endY,
                    progress: 0,
                    speed: 0.02 + Math.random() * 0.02,
                    color: node.color,
                    size: 2 + Math.random() * 3
                });
            }, i * 150);
        }
    }

    spawnThreat() {
        // Spawn an attack from outside towards core
        const angle = Math.random() * Math.PI * 2;
        const dist = this.radius * 1.5;
        this.state.threats.push({
            x: this.centerX + Math.cos(angle) * dist,
            y: this.centerY + Math.sin(angle) * dist,
            angle: angle,
            progress: 0,
            speed: 0.005,
            active: true
        });
        this.log("זוהה ניסיון תקיפה חיצוני (Cyber Attack)", "danger");
    }

    async startAutoRun() {
        if (this.state.isRunning) return;
        this.state.isRunning = true;
        this.state.mode = 'auto';
        
        this.container.querySelector('#btn-auto-run').disabled = true;
        this.container.querySelector('#btn-manual-step').disabled = true;
        
        this.log("מתחיל מחזור PDCA אוטומטי מלא...", "system");
        
        try {
            await this.executeCycle(1);
        } catch (e) {
            console.log("Auto run cancelled");
        }
    }
    
    async manualStep() {
        if (this.state.mode === 'auto') return;
        this.state.mode = 'manual';
        
        let nextPhase = this.state.currentPhase + 1;
        if (nextPhase > 4) nextPhase = 1;
        
        this.log(`מפעיל ידנית שלב: ${this.nodes[nextPhase-1].name}`, "system");
        await this.runPhaseAction(nextPhase, 1);
    }

    async executeCycle(cycleNum) {
        if (!this.state.isRunning) throw new Error("Cancelled");
        
        this.log(`--- מתחיל מחזור חיים מס' ${cycleNum} ---`, "system");
        
        // 1. Plan
        await this.runPhaseAction(1, cycleNum);
        if (!this.state.isRunning) throw new Error("Cancelled");
        
        // 2. Do
        await this.runPhaseAction(2, cycleNum);
        if (!this.state.isRunning) throw new Error("Cancelled");
        
        // Attack happens after Do!
        if (cycleNum === 1) {
            await this.sleep(1000);
            this.spawnThreat();
            await this.sleep(2500); // Wait for attack to hit
        }
        
        // 3. Check
        await this.runPhaseAction(3, cycleNum);
        if (!this.state.isRunning) throw new Error("Cancelled");
        
        // 4. Act
        await this.runPhaseAction(4, cycleNum);
        if (!this.state.isRunning) throw new Error("Cancelled");
        
        this.log("מחזור הושלם. המערכת חזקה יותר כעת.", "success");
        
        // Loop again? 
        if (cycleNum < 2) {
            this.log("מתחיל מחזור נוסף לשיפור מתמיד...", "system");
            await this.sleep(2000);
            await this.executeCycle(cycleNum + 1);
        } else {
            this.log("הדמיית Auto-Run הסתיימה.", "system");
            this.state.isRunning = false;
            this.state.mode = 'idle';
            this.container.querySelector('#btn-auto-run').disabled = false;
            this.container.querySelector('#btn-manual-step').disabled = false;
        }
    }
    
    async runPhaseAction(phaseId, cycleNum) {
        this.setPhase(phaseId);
        
        switch (phaseId) {
            case 1: // Plan
                this.log("Plan: מבצע הערכת סיכונים, ממפה נכסים.", "info");
                this.coreIcon.className = "fa-solid fa-magnifying-glass text-3xl text-blue-400";
                await this.sleep(2000);
                this.log("Plan: כותב מדיניות אבטחה ויעדים.", "info");
                break;
            case 2: // Do
                this.log("Do: מטמיע בקרות אבטחה טכניות (חומת אש, הצפנה).", "info");
                this.coreIcon.className = "fa-solid fa-shield-halved text-3xl text-emerald-400";
                
                // Increase shield visually
                this.state.shieldLevel = cycleNum;
                this.coreShield.style.opacity = (this.state.shieldLevel * 0.4).toString();
                if (cycleNum > 1) {
                    this.coreShield.innerHTML += `<circle cx="50" cy="50" r="35" fill="none" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="10 5" class="animate-[spin_5s_linear_infinite_reverse]" />`;
                }
                
                await this.sleep(2000);
                break;
            case 3: // Check
                this.log("Check: מבצע ניטור תקריות ומבדק פנימי (Audit).", "info");
                this.coreIcon.className = "fa-solid fa-chart-line text-3xl text-amber-400";
                
                // Scan animation
                const scanInterval = setInterval(() => {
                    this.spawnDataParticles(3);
                }, 500);
                
                await this.sleep(1500);
                
                // Check if attack happened
                const unmitigatedThreats = this.state.threats.filter(t => !t.active);
                if (unmitigatedThreats.length > 0) {
                    this.log("Check: מזהה שהייתה תקיפה! בוחן את אפקטיביות ההגנה.", "warning");
                    this.state.threats = []; // clear old
                } else {
                    this.log("Check: לא נמצאו חריגות מהותיות, אך יש מקום לשיפור.", "info");
                }
                clearInterval(scanInterval);
                await this.sleep(1000);
                break;
            case 4: // Act
                this.log("Act: מעדכן נהלים בעקבות הממצאים (Lessons Learned).", "info");
                this.coreIcon.className = "fa-solid fa-wrench text-3xl text-purple-400";
                await this.sleep(2000);
                this.log("Act: סקר הנהלה אישר תקציב נוסף. המערכת שודרגה.", "success");
                break;
        }
        
        await this.sleep(1000);
        // Reset to core icon
        this.coreIcon.className = "fa-solid fa-server text-3xl text-slate-400";
    }

    reset() {
        this.state.isRunning = false;
        this.state.mode = 'idle';
        this.state.currentPhase = 0;
        this.state.shieldLevel = 0;
        this.state.particles = [];
        this.state.threats = [];
        this.logContainer.innerHTML = '';
        
        this.coreShield.style.opacity = '0';
        this.coreShield.innerHTML = `
            <circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="5 5" class="animate-[spin_10s_linear_infinite]" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" stroke-width="1" opacity="0.5" />
        `;
        this.coreIcon.className = "fa-solid fa-server text-3xl text-slate-400";
        
        this.setPhase(0);
        
        this.container.querySelector('#btn-auto-run').disabled = false;
        this.container.querySelector('#btn-manual-step').disabled = false;
        
        this.log("מערכת אופסה.", "system");
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // --- Render Loop ---
    animate(time) {
        if (!this.ctx) return;
        const dt = (time - this.lastTime) / 1000;
        this.lastTime = time;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw Grid Background
        this.drawGrid();
        
        // Draw connection lines
        this.drawConnections();
        
        // Update and draw particles
        this.updateParticles();
        
        // Update and draw threats
        this.updateThreats();

        this.state.animationFrame = requestAnimationFrame(this.animate);
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(51, 65, 85, 0.2)'; // slate-700 with opacity
        this.ctx.lineWidth = 1;
        const gridSize = 40;
        
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    drawConnections() {
        this.ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)'; // slate-600
        this.ctx.lineWidth = 2;
        
        // Draw lines from core to nodes
        this.nodes.forEach(node => {
            const endX = this.centerX + Math.cos(node.angle) * this.radius;
            const endY = this.centerY + Math.sin(node.angle) * this.radius;
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.lineTo(endX, endY);
            
            // If active phase, glow line
            if (this.state.currentPhase === node.id) {
                this.ctx.shadowColor = node.color;
                this.ctx.shadowBlur = 10;
                this.ctx.strokeStyle = node.color;
            } else {
                this.ctx.shadowBlur = 0;
                this.ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
            }
            
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
        });
        
        // Draw circular path linking PDCA
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(71, 85, 105, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    updateParticles() {
        for (let i = this.state.particles.length - 1; i >= 0; i--) {
            const p = this.state.particles[i];
            p.progress += p.speed;
            
            if (p.progress >= 1) {
                this.state.particles.splice(i, 1);
                continue;
            }
            
            // Ease out cubic
            const ease = 1 - Math.pow(1 - p.progress, 3);
            p.x = p.startX + (p.endX - p.startX) * ease;
            p.y = p.startY + (p.endY - p.startY) * ease;
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 10;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }
    }
    
    updateThreats() {
        for (let i = this.state.threats.length - 1; i >= 0; i--) {
            const t = this.state.threats[i];
            
            if (!t.active) continue; // Keep them around visually as 'blocked' or remove
            
            t.progress += t.speed;
            const currentDist = (this.radius * 1.5) * (1 - t.progress);
            t.x = this.centerX + Math.cos(t.angle) * currentDist;
            t.y = this.centerY + Math.sin(t.angle) * currentDist;
            
            // Hit core/shield radius
            const coreRadius = 45;
            if (currentDist <= coreRadius) {
                t.active = false;
                
                // Explode effect
                for (let j=0; j<15; j++) {
                    this.state.particles.push({
                        x: t.x, y: t.y,
                        startX: t.x, startY: t.y,
                        endX: t.x + (Math.random() - 0.5) * 100,
                        endY: t.y + (Math.random() - 0.5) * 100,
                        progress: 0,
                        speed: 0.02,
                        color: this.state.shieldLevel > 0 ? '#10b981' : '#ef4444', // Green if blocked, red if hit
                        size: Math.random() * 4
                    });
                }
                
                if (this.state.shieldLevel > 0) {
                    this.log("התקיפה נבלמה על ידי בקרות האבטחה (Shield Blocked)", "success");
                } else {
                    this.log("חדירה! המערכת הותקפה בהצלחה כי לא יושמו בקרות (Do)", "danger");
                    // Make core flash red
                    this.coreIcon.classList.replace('text-slate-400', 'text-rose-600');
                    setTimeout(() => {
                        if(this.coreIcon) this.coreIcon.classList.replace('text-rose-600', 'text-slate-400');
                    }, 500);
                }
                continue;
            }
            
            // Draw threat (red skull or simple circle)
            this.ctx.beginPath();
            this.ctx.arc(t.x, t.y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = '#ef4444';
            this.ctx.shadowColor = '#ef4444';
            this.ctx.shadowBlur = 15;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            // Draw trail
            this.ctx.beginPath();
            this.ctx.moveTo(t.x, t.y);
            this.ctx.lineTo(t.x + Math.cos(t.angle)*20, t.y + Math.sin(t.angle)*20);
            this.ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
    }

    destroy() {
        if (this.state.animationFrame) {
            cancelAnimationFrame(this.state.animationFrame);
        }
        window.removeEventListener('resize', this.resizeHandler);
    }
}

// Global initialization function required by standard
window.initChap14Sim1 = function() {
    // If instance exists, destroy it
    if (window.sim14_1_instance) {
        window.sim14_1_instance.destroy();
    }
    // Need to clear the container before re-init if needed, but constructor overwrites innerHTML
    window.sim14_1_instance = new Sim14_1_PDCA_Lifecycle('sim-container-14-1');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap14Sim1);
} else {
    window.initChap14Sim1();
}
