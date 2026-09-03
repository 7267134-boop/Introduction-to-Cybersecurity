/**
 * Simulation 16.1: Physical Security Overview (Platt's Model)
 * 
 * Demonstrates the 3 layers of security: Premises, Physical, Logical.
 * It simulates threats trying to penetrate the layers.
 */

class PhysicalOverviewSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        // State
        this.state = {
            isPlaying: false,
            autoRunInterval: null,
            layers: {
                premises: { active: false, color: '#38bdf8', label: 'Premises Security', description: 'אבטחת המבנה והקמפוס. גדרות, שומרים, מצלמות חוץ.', strength: 0.3 },
                physical: { active: false, color: '#fbbf24', label: 'Physical Security', description: 'אבטחת תשתיות החומרה. דלתות נעולות, ארונות שרתים, בקרת אקלים.', strength: 0.5 },
                logical: { active: false, color: '#a78bfa', label: 'Logical Security', description: 'אבטחת מידע לוגית. סיסמאות, חומת אש, הצפנה, אנטי וירוס.', strength: 0.8 }
            },
            threats: [],
            breaches: 0,
            deflected: 0,
            lastFrameTime: 0,
            canvasCtx: null,
            canvasWidth: 0,
            canvasHeight: 0,
            logMessages: []
        };

        this.buildUI();
        this.initCanvas();
        
        // Start animation loop
        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.animate(t));
        
        this.logMessage('מערכת הדמיית השכבות הופעלה. מחכה לפעולה...', 'system');
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'flex flex-col lg:flex-row w-full h-[600px] font-sans relative bg-slate-950 text-slate-200 overflow-hidden rounded-2xl';
        
        // Left Panel (Visualizer)
        this.leftPanel = document.createElement('div');
        this.leftPanel.className = 'flex-[2] flex flex-col relative border-l border-slate-800';
        
        const vizHeader = document.createElement('div');
        vizHeader.className = 'absolute top-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none';
        vizHeader.innerHTML = `
            <div class="bg-slate-900/80 backdrop-blur border border-slate-700 p-3 rounded-xl pointer-events-auto shadow-lg">
                <div class="text-xs text-slate-400 mb-1 font-bold uppercase tracking-wider">סטטוס מתקפות</div>
                <div class="flex gap-4">
                    <div>
                        <span class="text-[10px] text-emerald-500 uppercase">נבלמו</span>
                        <div class="text-xl font-black text-emerald-400" id="stat-deflected-${this.containerId}">0</div>
                    </div>
                    <div>
                        <span class="text-[10px] text-rose-500 uppercase">חדרו ליעד</span>
                        <div class="text-xl font-black text-rose-400" id="stat-breaches-${this.containerId}">0</div>
                    </div>
                </div>
            </div>
            <div class="bg-indigo-900/50 text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-500/30 font-mono text-xs font-bold pointer-events-auto flex items-center gap-2">
                <span class="relative flex h-2 w-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                LIVE SIMULATION
            </div>
        `;
        
        this.canvasContainer = document.createElement('div');
        this.canvasContainer.className = 'flex-1 w-full h-full relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black';
        
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'absolute inset-0 w-full h-full';
        this.canvasContainer.appendChild(this.canvas);
        
        this.leftPanel.appendChild(vizHeader);
        this.leftPanel.appendChild(this.canvasContainer);

        // Right Panel (Controls & Details)
        this.rightPanel = document.createElement('div');
        this.rightPanel.className = 'flex-1 bg-slate-900 flex flex-col z-10 lg:max-w-md shadow-2xl';

        // Layer Controls
        const layerControlsWrap = document.createElement('div');
        layerControlsWrap.className = 'p-5 flex-1 overflow-y-auto space-y-4';
        layerControlsWrap.innerHTML = `
            <h3 class="text-xl font-bold text-white flex items-center mb-4">
                <i class="fa-solid fa-layer-group text-indigo-500 mr-2 ml-2"></i>
                מודל שכבות האבטחה (Platt)
            </h3>
            <p class="text-sm text-slate-400 mb-6 leading-relaxed">
                הפעל את שכבות ההגנה כדי לראות כיצד הן עובדות יחד לבלום איומים שונים (סביבתיים, טכנולוגיים ואנושיים) המנסים לחדור לנכס הליבה.
            </p>
            <div id="layers-list-${this.containerId}" class="space-y-3"></div>
        `;

        // Controls
        const controlsWrap = document.createElement('div');
        controlsWrap.className = 'p-5 bg-slate-800 border-t border-slate-700 mt-auto flex flex-col gap-3';
        
        controlsWrap.innerHTML = `
            <div class="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider text-center">בקרות הפעלה</div>
            <div class="grid grid-cols-2 gap-3">
                <button id="btn-autorun-${this.containerId}" class="bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                    <i class="fa-solid fa-play"></i> הרצה אוטומטית
                </button>
                <button id="btn-reset-${this.containerId}" class="bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                    <i class="fa-solid fa-rotate-left"></i> איפוס
                </button>
            </div>
            <div id="sim-log-${this.containerId}" class="mt-3 bg-slate-950 rounded-lg p-3 h-32 overflow-y-auto font-mono text-[11px] text-slate-400 border border-slate-900 flex flex-col gap-1">
            </div>
        `;

        this.rightPanel.appendChild(layerControlsWrap);
        this.rightPanel.appendChild(controlsWrap);

        this.container.appendChild(this.leftPanel);
        this.container.appendChild(this.rightPanel);

        // Build layer toggles
        this.layersListContainer = this.container.querySelector(`#layers-list-${this.containerId}`);
        this.renderLayerToggles();

        // Bind events
        this.btnAutoRun = this.container.querySelector(`#btn-autorun-${this.containerId}`);
        this.btnReset = this.container.querySelector(`#btn-reset-${this.containerId}`);
        this.logContainer = this.container.querySelector(`#sim-log-${this.containerId}`);
        this.statDeflected = this.container.querySelector(`#stat-deflected-${this.containerId}`);
        this.statBreaches = this.container.querySelector(`#stat-breaches-${this.containerId}`);

        this.btnAutoRun.addEventListener('click', () => this.toggleAutoRun());
        this.btnReset.addEventListener('click', () => this.resetSimulation());
        
        // Window resize
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    renderLayerToggles() {
        this.layersListContainer.innerHTML = '';
        
        const order = ['logical', 'physical', 'premises']; // From inner to outer
        const icons = { logical: 'fa-microchip', physical: 'fa-server', premises: 'fa-building' };
        
        order.forEach(layerKey => {
            const layer = this.state.layers[layerKey];
            const div = document.createElement('div');
            div.className = `p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${layer.active ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800 opacity-70 hover:opacity-100'}`;
            
            div.onclick = () => this.toggleLayer(layerKey);
            
            div.innerHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 transition-colors" style="background-color: ${layer.active ? layer.color + '20' : '#1e293b'}; color: ${layer.active ? layer.color : '#64748b'}; border: 1px solid ${layer.active ? layer.color + '50' : '#334155'};">
                    <i class="fa-solid ${icons[layerKey]}"></i>
                </div>
                <div class="flex-1">
                    <div class="flex justify-between items-center mb-1">
                        <h4 class="font-bold text-slate-200">${layer.label}</h4>
                        <div class="w-10 h-5 rounded-full relative transition-colors ${layer.active ? 'bg-indigo-500' : 'bg-slate-700'}">
                            <div class="absolute top-1 bottom-1 w-3 rounded-full bg-white transition-all ${layer.active ? 'left-1' : 'right-1'}"></div>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400">${layer.description}</p>
                </div>
            `;
            this.layersListContainer.appendChild(div);
        });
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

    toggleLayer(layerKey) {
        this.state.layers[layerKey].active = !this.state.layers[layerKey].active;
        this.renderLayerToggles();
        
        const status = this.state.layers[layerKey].active ? 'הופעלה' : 'כובתה';
        this.logMessage(`שכבת ${this.state.layers[layerKey].label} ${status}.`, this.state.layers[layerKey].active ? 'success' : 'warning');
    }

    spawnThreat() {
        const types = [
            { id: 'hacker', icon: '💻', speed: 1.5, type: 'logical' },
            { id: 'thief', icon: '🥷', speed: 1, type: 'physical' },
            { id: 'fire', icon: '🔥', speed: 0.8, type: 'physical' },
            { id: 'storm', icon: '🌩️', speed: 0.5, type: 'premises' }
        ];
        
        const threatType = types[Math.floor(Math.random() * types.length)];
        
        // Spawn from random edge
        let x, y;
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) { x = Math.random() * this.canvasWidth; y = -30; } // Top
        else if (edge === 1) { x = this.canvasWidth + 30; y = Math.random() * this.canvasHeight; } // Right
        else if (edge === 2) { x = Math.random() * this.canvasWidth; y = this.canvasHeight + 30; } // Bottom
        else { x = -30; y = Math.random() * this.canvasHeight; } // Left
        
        this.state.threats.push({
            x, y,
            targetX: this.canvasWidth / 2,
            targetY: this.canvasHeight / 2,
            icon: threatType.icon,
            speed: threatType.speed,
            active: true,
            type: threatType.id,
            threatCategory: threatType.type,
            size: 24,
            pulse: 0
        });
        
        if(Math.random() > 0.7) {
            this.logMessage(`איום חדש זוהה במערכת: ${threatType.icon}`, 'alert');
        }
    }

    toggleAutoRun() {
        if (this.state.isPlaying) {
            this.stopAutoRun();
        } else {
            this.startAutoRun();
        }
    }

    startAutoRun() {
        this.state.isPlaying = true;
        this.btnAutoRun.innerHTML = '<i class="fa-solid fa-stop"></i> עצור תרחיש';
        this.btnAutoRun.className = 'bg-rose-600 hover:bg-rose-500 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2';
        
        this.logMessage('תרחיש מתקפה משולב החל.', 'system');
        
        let step = 0;
        this.state.autoRunInterval = setInterval(() => {
            step++;
            
            if(step === 1) this.toggleLayer('premises');
            if(step === 3) this.toggleLayer('physical');
            if(step === 5) this.toggleLayer('logical');
            
            // Spawn multiple threats
            for(let i=0; i < 3; i++) {
                setTimeout(() => this.spawnThreat(), Math.random() * 1000);
            }
            
            if(step > 20) {
                this.stopAutoRun();
            }
            
        }, 1500);
    }

    stopAutoRun() {
        this.state.isPlaying = false;
        clearInterval(this.state.autoRunInterval);
        this.btnAutoRun.innerHTML = '<i class="fa-solid fa-play"></i> הרצה אוטומטית';
        this.btnAutoRun.className = 'bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2';
        this.logMessage('תרחיש נעצר.', 'system');
    }

    resetSimulation() {
        this.stopAutoRun();
        this.state.threats = [];
        this.state.breaches = 0;
        this.state.deflected = 0;
        
        Object.keys(this.state.layers).forEach(k => {
            this.state.layers[k].active = false;
        });
        
        this.renderLayerToggles();
        this.updateStats();
        this.logContainer.innerHTML = '';
        this.logMessage('מערכת אופסה. מוכן.', 'system');
    }

    logMessage(msg, type = 'info') {
        const div = document.createElement('div');
        div.className = `flex gap-2 items-start opacity-0 translate-y-2 animate-[slideUp_0.3s_forwards]`;
        
        let icon = 'fa-info-circle text-blue-400';
        if (type === 'success') icon = 'fa-check-circle text-emerald-400';
        if (type === 'warning') icon = 'fa-exclamation-triangle text-amber-400';
        if (type === 'alert') icon = 'fa-radiation text-rose-500';
        if (type === 'system') icon = 'fa-terminal text-slate-500';

        const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });
        
        div.innerHTML = `
            <span class="text-slate-600 shrink-0">[${time}]</span>
            <i class="fa-solid ${icon} mt-0.5 shrink-0"></i>
            <span class="text-slate-300 break-words">${msg}</span>
        `;
        
        this.logContainer.insertBefore(div, this.logContainer.firstChild);
        
        if (this.logContainer.children.length > 50) {
            this.logContainer.removeChild(this.logContainer.lastChild);
        }
    }

    updateStats() {
        this.statDeflected.innerText = this.state.deflected;
        this.statBreaches.innerText = this.state.breaches;
    }

    animate(timestamp) {
        if(!this.canvasCtx) return;
        
        const dt = (timestamp - this.lastFrameTime) / 1000;
        this.lastFrameTime = timestamp;
        
        const ctx = this.canvasCtx;
        const cx = this.canvasWidth / 2;
        const cy = this.canvasHeight / 2;
        
        ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        // Draw target core
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#4f46e5';
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#c7d2fe';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💾', cx, cy);
        
        // Draw layers
        const radii = { logical: 80, physical: 140, premises: 220 };
        
        Object.keys(this.state.layers).forEach(key => {
            const layer = this.state.layers[key];
            ctx.beginPath();
            ctx.arc(cx, cy, radii[key], 0, Math.PI * 2);
            ctx.lineWidth = layer.active ? 4 : 1;
            ctx.strokeStyle = layer.active ? layer.color : '#334155';
            ctx.setLineDash(layer.active ? [] : [5, 5]);
            
            if(layer.active) {
                ctx.shadowBlur = 15;
                ctx.shadowColor = layer.color;
            } else {
                ctx.shadowBlur = 0;
            }
            
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.shadowBlur = 0;
            
            // Label
            if(layer.active) {
                ctx.fillStyle = layer.color;
                ctx.font = '10px monospace';
                ctx.fillText(layer.label, cx, cy - radii[key] - 10);
            }
        });
        
        // Update and draw threats
        for (let i = this.state.threats.length - 1; i >= 0; i--) {
            const t = this.state.threats[i];
            
            if(!t.active) {
                // draw explosion/fade
                t.size *= 0.9;
                ctx.globalAlpha = Math.max(0, t.size / 24);
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(t.x, t.y, 15, 0, Math.PI*2);
                ctx.fill();
                ctx.globalAlpha = 1;
                
                if(t.size < 2) {
                    this.state.threats.splice(i, 1);
                }
                continue;
            }
            
            // Move towards center
            const dx = cx - t.x;
            const dy = cy - t.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if(dist > 5) {
                t.x += (dx / dist) * t.speed * 60 * dt;
                t.y += (dy / dist) * t.speed * 60 * dt;
            }
            
            // Collision detection with active layers
            let hitLayer = false;
            let hitLayerName = '';
            
            if(dist < radii.premises + 5 && dist > radii.premises - 5 && this.state.layers.premises.active) {
                if(t.type === 'storm' || t.type === 'thief') { hitLayer = true; hitLayerName = 'Premises'; }
            }
            else if(dist < radii.physical + 5 && dist > radii.physical - 5 && this.state.layers.physical.active) {
                if(t.type === 'fire' || t.type === 'thief') { hitLayer = true; hitLayerName = 'Physical'; }
            }
            else if(dist < radii.logical + 5 && dist > radii.logical - 5 && this.state.layers.logical.active) {
                if(t.type === 'hacker') { hitLayer = true; hitLayerName = 'Logical'; }
            }
            
            if(hitLayer) {
                t.active = false;
                this.state.deflected++;
                this.updateStats();
                // Randomly log deflects to avoid spam
                if(Math.random() > 0.5) {
                    this.logMessage(`איום נבלם על ידי שכבת ${hitLayerName}`, 'success');
                }
                
                // Draw shield flash
                ctx.beginPath();
                ctx.arc(t.x, t.y, 20, 0, Math.PI*2);
                ctx.fillStyle = 'rgba(255,255,255,0.8)';
                ctx.fill();
                continue;
            }
            
            // Reached core
            if(dist < 30) {
                t.active = false;
                this.state.breaches++;
                this.updateStats();
                this.logMessage(`⚠️ חדירה לליבת המערכת! נזק נגרם.`, 'alert');
                
                // Red flash
                ctx.fillStyle = 'rgba(225, 29, 72, 0.5)';
                ctx.fillRect(0,0,this.canvasWidth, this.canvasHeight);
                continue;
            }
            
            // Draw threat
            t.pulse += dt * 10;
            const scale = 1 + Math.sin(t.pulse) * 0.1;
            
            ctx.save();
            ctx.translate(t.x, t.y);
            ctx.scale(scale, scale);
            
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ef4444';
            ctx.font = `${t.size}px Arial`;
            ctx.fillText(t.icon, 0, 0);
            
            ctx.restore();
        }
        
        // Sometimes spawn random threats if playing (background noise)
        if(this.state.isPlaying && Math.random() < 0.02) {
            this.spawnThreat();
        }
        
        requestAnimationFrame((t) => this.animate(t));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-1')) {
        new PhysicalOverviewSim('sim-container-16-1');
    }
});
