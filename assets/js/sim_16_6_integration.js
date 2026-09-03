/**
 * Simulation 16.6: Integration & Defense in Depth
 * 
 * Interactive map combining physical, environmental, and logical defenses.
 * 3Blue1Brown inspired network/physical node graph.
 */

class IntegrationSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            nodes: [
                { id: 'gate', type: 'physical', label: 'שער חיצוני', x: 0.1, y: 0.5, status: 'active', radius: 25 },
                { id: 'reception', type: 'physical', label: 'קבלה', x: 0.3, y: 0.2, status: 'active', radius: 20 },
                { id: 'camera', type: 'environmental', label: 'מצלמות CCTV', x: 0.3, y: 0.8, status: 'active', radius: 20 },
                { id: 'biometric', type: 'physical', label: 'קורא ביומטרי', x: 0.5, y: 0.5, status: 'active', radius: 20 },
                { id: 'firewall', type: 'logical', label: 'חומת אש לוגית', x: 0.7, y: 0.3, status: 'active', radius: 20 },
                { id: 'hvac', type: 'environmental', label: 'בקרת אקלים', x: 0.7, y: 0.7, status: 'active', radius: 20 },
                { id: 'core', type: 'core', label: 'שרת מרכזי (Core)', x: 0.9, y: 0.5, status: 'secure', radius: 35 }
            ],
            edges: [
                ['gate', 'reception'], ['gate', 'camera'],
                ['reception', 'biometric'], ['camera', 'biometric'],
                ['biometric', 'firewall'], ['biometric', 'hvac'],
                ['firewall', 'core'], ['hvac', 'core']
            ],
            particles: [],
            lastFrameTime: 0,
            canvasCtx: null,
            canvasWidth: 0,
            canvasHeight: 0,
            simMode: 'normal' // normal, attack_physical, attack_cyber
        };

        this.colors = {
            physical: '#f59e0b', // amber
            environmental: '#10b981', // emerald
            logical: '#3b82f6', // blue
            core: '#8b5cf6', // violet
            bg: '#020617', // slate-950
            line: '#1e293b' // slate-800
        };

        this.buildUI();
        this.initCanvas();
        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.animate(t));
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full h-[650px] relative font-sans overflow-hidden rounded-2xl border border-slate-700 shadow-2xl';
        
        // Canvas Layer
        this.canvasContainer = document.createElement('div');
        this.canvasContainer.className = 'absolute inset-0 bg-[#020617]';
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'w-full h-full';
        this.canvasContainer.appendChild(this.canvas);
        
        // UI Overlay Layer
        const overlay = document.createElement('div');
        overlay.className = 'absolute inset-0 pointer-events-none flex flex-col p-6 z-10';
        
        overlay.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-5 rounded-2xl shadow-xl pointer-events-auto max-w-sm">
                    <h3 class="font-black text-xl text-white mb-2 tracking-wide"><i class="fa-solid fa-layer-group text-violet-500 mr-2 ml-2"></i> הגנה לעומק (Defense in Depth)</h3>
                    <p class="text-sm text-slate-400 leading-relaxed mb-4">
                        רשת משולבת של אמצעי אבטחה פיזיים, סביבתיים ולוגיים. קריסה של צומת אחד אינה חושפת את הליבה.
                    </p>
                    
                    <div class="space-y-3">
                        <h4 class="text-xs font-bold text-slate-500 uppercase">הפעלת תרחישים</h4>
                        <button id="btn-atk-phys-${this.containerId}" class="w-full py-2 bg-amber-900/30 text-amber-500 border border-amber-700 hover:bg-amber-800/50 rounded-xl transition-all text-sm font-bold flex justify-between items-center px-4">
                            <span><i class="fa-solid fa-person-burst mr-2"></i> מתקפה פיזית</span>
                            <i class="fa-solid fa-chevron-left text-xs"></i>
                        </button>
                        <button id="btn-atk-cyber-${this.containerId}" class="w-full py-2 bg-blue-900/30 text-blue-500 border border-blue-700 hover:bg-blue-800/50 rounded-xl transition-all text-sm font-bold flex justify-between items-center px-4">
                            <span><i class="fa-solid fa-virus-slash mr-2"></i> מתקפת סייבר משולבת</span>
                            <i class="fa-solid fa-chevron-left text-xs"></i>
                        </button>
                        <button id="btn-reset-${this.containerId}" class="w-full py-2 bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 rounded-xl transition-all text-sm font-bold mt-2">
                            <i class="fa-solid fa-rotate-right mr-2"></i> איפוס מערכת
                        </button>
                    </div>
                </div>
                
                <!-- Legend -->
                <div class="bg-slate-900/60 backdrop-blur-md border border-slate-800 p-4 rounded-xl pointer-events-auto">
                    <div class="text-[10px] font-bold text-slate-500 uppercase mb-3 text-center">מקרא שכבות</div>
                    <div class="flex flex-col gap-2">
                        <div class="flex items-center gap-2 text-xs text-slate-300 font-mono">
                            <div class="w-3 h-3 rounded-full bg-amber-500"></div> Physical (פיזי)
                        </div>
                        <div class="flex items-center gap-2 text-xs text-slate-300 font-mono">
                            <div class="w-3 h-3 rounded-full bg-emerald-500"></div> Environmental (סביבתי)
                        </div>
                        <div class="flex items-center gap-2 text-xs text-slate-300 font-mono">
                            <div class="w-3 h-3 rounded-full bg-blue-500"></div> Logical (לוגי)
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="sim-status-banner-${this.containerId}" class="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/80 backdrop-blur-md border border-slate-700 text-white px-6 py-3 rounded-full font-bold shadow-2xl opacity-0 transition-opacity duration-300 flex items-center gap-3">
                <i class="fa-solid fa-info-circle text-blue-400"></i>
                <span id="sim-status-text-${this.containerId}">...</span>
            </div>
        `;
        
        this.container.appendChild(this.canvasContainer);
        this.container.appendChild(overlay);
        
        document.getElementById(`btn-atk-phys-${this.containerId}`).addEventListener('click', () => this.runPhysicalAttack());
        document.getElementById(`btn-atk-cyber-${this.containerId}`).addEventListener('click', () => this.runCyberAttack());
        document.getElementById(`btn-reset-${this.containerId}`).addEventListener('click', () => this.resetSim());
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    initCanvas() {
        this.canvasCtx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }

    resizeCanvas() {
        const rect = this.canvasContainer.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.canvasWidth = rect.width;
        this.canvasHeight = rect.height;
    }

    showStatus(msg, isAlert = false) {
        const banner = document.getElementById(`sim-status-banner-${this.containerId}`);
        const text = document.getElementById(`sim-status-text-${this.containerId}`);
        const icon = banner.querySelector('i');
        
        text.innerText = msg;
        banner.classList.remove('opacity-0');
        
        if (isAlert) {
            banner.className = `absolute bottom-6 left-1/2 -translate-x-1/2 bg-rose-900/90 backdrop-blur-md border border-rose-700 text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(225,29,72,0.5)] transition-opacity duration-300 flex items-center gap-3`;
            icon.className = 'fa-solid fa-triangle-exclamation text-rose-300 animate-pulse';
        } else {
            banner.className = `absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/80 backdrop-blur-md border border-slate-700 text-white px-6 py-3 rounded-full font-bold shadow-2xl transition-opacity duration-300 flex items-center gap-3`;
            icon.className = 'fa-solid fa-info-circle text-blue-400';
        }
        
        clearTimeout(this.statusTimeout);
        this.statusTimeout = setTimeout(() => {
            banner.classList.add('opacity-0');
        }, 4000);
    }

    runPhysicalAttack() {
        this.resetSim();
        this.state.simMode = 'attack_physical';
        this.showStatus('מתקפה פיזית מתחילה: ניסיון פריצה בשער', true);
        
        // Sequence
        setTimeout(() => {
            const gate = this.state.nodes.find(n => n.id === 'gate');
            gate.status = 'compromised';
            this.spawnThreatParticle('gate', 'reception', 'red');
            this.showStatus('שער חיצוני נפרץ. האיום מתקדם לעמדת הקבלה.', true);
        }, 2000);
        
        setTimeout(() => {
            const rec = this.state.nodes.find(n => n.id === 'reception');
            rec.status = 'compromised';
            this.spawnThreatParticle('reception', 'biometric', 'red');
            this.showStatus('עמדת הקבלה נפרצה. מנסה לעבור קורא ביומטרי.', true);
        }, 5000);
        
        setTimeout(() => {
            // Fails at biometric
            this.showStatus('המתקפה נבלמה! קורא ביומטרי זיהה אנומליה וחסם את הגישה.');
            const bio = this.state.nodes.find(n => n.id === 'biometric');
            bio.status = 'defending';
        }, 8000);
    }
    
    runCyberAttack() {
        this.resetSim();
        this.state.simMode = 'attack_cyber';
        this.showStatus('מתקפת סייבר משולבת (IoT/OT) החלה', true);
        
        // Sequence
        setTimeout(() => {
            const hvac = this.state.nodes.find(n => n.id === 'hvac');
            hvac.status = 'compromised';
            this.showStatus('מערכת בקרת האקלים (HVAC) נפרצה מרחוק.', true);
        }, 2000);
        
        setTimeout(() => {
            this.spawnThreatParticle('hvac', 'core', 'purple');
            this.showStatus('תוקף מנסה להשתמש ברשת HVAC כדי להגיע לשרת המרכזי.', true);
        }, 5000);
        
        setTimeout(() => {
            // Firewall stops it or Core isolates
            this.showStatus('המתקפה נבלמה! השרת המרכזי מופרד ברמת VLAN מחומרה סביבתית.');
            const core = this.state.nodes.find(n => n.id === 'core');
            core.status = 'defending';
        }, 8000);
    }
    
    resetSim() {
        this.state.simMode = 'normal';
        this.state.particles = [];
        this.state.nodes.forEach(n => {
            n.status = (n.id === 'core') ? 'secure' : 'active';
        });
        document.getElementById(`sim-status-banner-${this.containerId}`).classList.add('opacity-0');
    }

    spawnThreatParticle(fromId, toId, color = 'red') {
        const from = this.state.nodes.find(n => n.id === fromId);
        const to = this.state.nodes.find(n => n.id === toId);
        
        if(!from || !to) return;
        
        this.state.particles.push({
            x: from.x, y: from.y,
            targetX: to.x, targetY: to.y,
            progress: 0,
            color: color === 'red' ? '#ef4444' : '#a855f7',
            active: true
        });
    }

    animate(timestamp) {
        if(!this.canvasCtx) return;
        const dt = (timestamp - this.lastFrameTime) / 1000;
        this.lastFrameTime = timestamp;
        
        const ctx = this.canvasCtx;
        const cw = this.canvasWidth;
        const ch = this.canvasHeight;
        
        ctx.clearRect(0, 0, cw, ch);
        
        // Draw edges
        ctx.lineWidth = 2;
        this.state.edges.forEach(edgeIds => {
            const n1 = this.state.nodes.find(n => n.id === edgeIds[0]);
            const n2 = this.state.nodes.find(n => n.id === edgeIds[1]);
            
            if(n1 && n2) {
                ctx.beginPath();
                ctx.moveTo(n1.x * cw, n1.y * ch);
                ctx.lineTo(n2.x * cw, n2.y * ch);
                
                // Edge color based on node status
                if(n1.status === 'compromised' || n2.status === 'compromised') {
                    ctx.strokeStyle = '#9f1239'; // dark red
                    ctx.setLineDash([5, 5]);
                } else {
                    ctx.strokeStyle = this.colors.line;
                    ctx.setLineDash([]);
                }
                
                ctx.stroke();
            }
        });
        
        ctx.setLineDash([]);
        
        // Draw normal flow particles
        if(this.state.simMode === 'normal' && Math.random() < 0.05) {
            const edge = this.state.edges[Math.floor(Math.random() * this.state.edges.length)];
            this.spawnThreatParticle(edge[0], edge[1], 'blue'); // blue = safe traffic
        }
        
        // Update and draw particles
        for(let i = this.state.particles.length - 1; i >= 0; i--) {
            const p = this.state.particles[i];
            if(!p.active) continue;
            
            p.progress += dt * 0.5; // speed
            
            if(p.progress >= 1) {
                p.active = false;
                this.state.particles.splice(i, 1);
                
                // Impact ripple
                ctx.beginPath();
                ctx.arc(p.targetX * cw, p.targetY * ch, 30, 0, Math.PI*2);
                ctx.fillStyle = p.color + '40'; // 25% opacity
                ctx.fill();
                continue;
            }
            
            const curX = p.x + (p.targetX - p.x) * p.progress;
            const curY = p.y + (p.targetY - p.y) * p.progress;
            
            ctx.beginPath();
            ctx.arc(curX * cw, curY * ch, 4, 0, Math.PI*2);
            ctx.fillStyle = (p.color === '#ef4444' || p.color === '#a855f7') ? p.color : '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.fillStyle;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        // Draw nodes
        this.state.nodes.forEach(n => {
            const x = n.x * cw;
            const y = n.y * ch;
            
            // Base color
            let color = this.colors[n.type];
            let glow = 0;
            
            if(n.status === 'compromised') {
                color = '#ef4444'; // Red
                glow = 20;
            } else if (n.status === 'defending') {
                color = '#38bdf8'; // Blue shield
                glow = 30;
                
                // Shield animation
                ctx.beginPath();
                ctx.arc(x, y, n.radius + 15 + Math.sin(timestamp * 0.005) * 5, 0, Math.PI*2);
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else if (n.id === 'core') {
                glow = 20;
            }
            
            // Node circle
            ctx.beginPath();
            ctx.arc(x, y, n.radius, 0, Math.PI*2);
            ctx.fillStyle = '#0f172a'; // Inner dark
            ctx.fill();
            
            ctx.lineWidth = 4;
            ctx.strokeStyle = color;
            if(glow > 0) {
                ctx.shadowBlur = glow;
                ctx.shadowColor = color;
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
            
            // Inner icon/core pulse
            if(n.id === 'core') {
                ctx.beginPath();
                ctx.arc(x, y, n.radius * 0.5 + Math.sin(timestamp * 0.003) * 3, 0, Math.PI*2);
                ctx.fillStyle = color;
                ctx.fill();
            } else {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(x, y, n.radius * 0.3, 0, Math.PI*2);
                ctx.fill();
            }
            
            // Label
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 12px Assistant, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.label, x, y + n.radius + 20);
        });
        
        requestAnimationFrame((t) => this.animate(t));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-6')) {
        new IntegrationSim('sim-container-16-6');
    }
});
