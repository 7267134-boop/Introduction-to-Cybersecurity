/**
 * Simulation 15.6: Case Study (Silver Star Mines)
 * 
 * An animated network topology simulator demonstrating:
 * 1. Normal traffic.
 * 2. An intrusion attempt via the Corporate network.
 * 3. The IDS detecting the attempt and initiating an Air-Gap (disconnecting SCADA).
 */

class SCADASimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            status: 'idle', // idle, running, attack, secured
            animationInterval: null,
            trafficParticles: [],
            airGapActive: false
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full min-h-[600px] font-sans relative bg-slate-900 text-slate-300 border border-slate-700 rounded-2xl overflow-hidden flex flex-col shadow-inner transition-all duration-500';
        this.container.dir = 'rtl';

        // Control Panel
        const controlPanel = document.createElement('div');
        controlPanel.className = 'bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-20 shadow-md relative';
        controlPanel.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-industry text-2xl text-emerald-500"></i>
                <div class="flex flex-col">
                    <span class="font-bold text-lg text-white leading-tight">Silver Star Mines</span>
                    <span class="text-xs text-slate-500 font-mono tracking-widest">NETWORK TOPOLOGY MAP</span>
                </div>
            </div>
            <div class="flex gap-4 items-center">
                <div id="sim-status" class="px-4 py-2 rounded-lg text-sm font-bold bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-2 font-mono uppercase transition-colors">
                    <div class="w-2 h-2 rounded-full bg-slate-500"></div> System Idle
                </div>
                <button id="btn-start-sim" class="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-emerald-900/50 cursor-pointer">
                    <i class="fa-solid fa-play"></i> הרץ סימולציה
                </button>
            </div>
        `;

        // Canvas Area (Topology)
        const canvasArea = document.createElement('div');
        canvasArea.className = 'flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black p-4 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0';
        
        // Background Grid Pattern
        const gridOverlay = document.createElement('div');
        gridOverlay.className = 'absolute inset-0 pointer-events-none opacity-20';
        gridOverlay.style.backgroundImage = 'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)';
        gridOverlay.style.backgroundSize = '40px 40px';
        canvasArea.appendChild(gridOverlay);

        // --- Zones ---

        // 1. Internet / Attack Zone
        const internetZone = document.createElement('div');
        internetZone.className = 'w-full md:w-1/4 h-48 md:h-full flex flex-col items-center justify-center relative z-10 p-4';
        internetZone.innerHTML = `
            <div class="text-center mb-4">
                <h3 class="font-bold text-rose-500 text-xl tracking-wider"><i class="fa-solid fa-globe"></i> אינטרנט</h3>
                <p class="text-xs text-slate-500">סביבה לא מהימנה</p>
            </div>
            <div id="node-internet" class="w-24 h-24 rounded-full border-4 border-rose-500/30 flex items-center justify-center bg-rose-950/50 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
                <i class="fa-solid fa-user-secret text-4xl text-rose-500"></i>
            </div>
        `;

        // 2. Corporate Network Zone
        const corpZone = document.createElement('div');
        corpZone.className = 'w-full md:w-1/3 h-64 md:h-full flex flex-col items-center justify-center relative z-10 p-4';
        corpZone.innerHTML = `
            <div class="text-center mb-4">
                <h3 class="font-bold text-blue-400 text-xl tracking-wider"><i class="fa-solid fa-building"></i> רשת משרדית</h3>
                <p class="text-xs text-slate-500">שרתים, משתמשים, דוא"ל</p>
            </div>
            <div class="relative w-full max-w-[200px] aspect-square rounded-2xl border-2 border-blue-500/30 bg-blue-950/30 flex flex-col items-center justify-center gap-4 p-4">
                <div id="node-corp" class="w-16 h-16 rounded border-2 border-blue-400 flex items-center justify-center bg-blue-900 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                    <i class="fa-solid fa-server text-2xl text-blue-300"></i>
                </div>
                <div class="flex gap-4">
                    <i class="fa-solid fa-laptop text-blue-500 opacity-70"></i>
                    <i class="fa-solid fa-desktop text-blue-500 opacity-70"></i>
                    <i class="fa-solid fa-laptop text-blue-500 opacity-70"></i>
                </div>
            </div>
        `;

        // 3. SCADA Zone (Air-Gapped target)
        const scadaZone = document.createElement('div');
        scadaZone.className = 'w-full md:w-1/3 h-64 md:h-full flex flex-col items-center justify-center relative z-10 p-4';
        scadaZone.innerHTML = `
            <div class="text-center mb-4">
                <h3 class="font-bold text-amber-400 text-xl tracking-wider"><i class="fa-solid fa-gears"></i> רשת SCADA</h3>
                <p class="text-xs text-slate-500">בקרת כרייה (מערכות מיושנות)</p>
            </div>
            <div class="relative w-full max-w-[250px] aspect-square rounded-2xl border-4 border-amber-500/30 bg-amber-950/30 flex flex-col items-center justify-center gap-6 p-4">
                <div class="absolute -top-3 bg-amber-500 text-black text-xs font-bold px-2 py-1 rounded">RESTRICTED ZONE</div>
                <div id="node-scada" class="w-20 h-20 rounded-lg border-2 border-amber-400 flex items-center justify-center bg-amber-900 shadow-[0_0_20px_rgba(251,191,36,0.4)]">
                    <i class="fa-solid fa-network-wired text-3xl text-amber-300"></i>
                </div>
                <div class="flex gap-4 text-2xl">
                    <i class="fa-solid fa-robot text-amber-500 animate-pulse"></i>
                    <i class="fa-solid fa-fan text-amber-500 animate-spin" style="animation-duration: 3s"></i>
                </div>
            </div>
        `;

        // Firewalls and Links
        // Link 1: Internet to Corp
        this.linkInternetCorp = document.createElement('div');
        this.linkInternetCorp.className = 'absolute z-0 border-t-2 border-dashed border-slate-600';
        
        // Link 2: Corp to SCADA
        this.linkCorpScada = document.createElement('div');
        this.linkCorpScada.className = 'absolute z-0 flex items-center justify-center';
        
        // Inner line of Corp->SCADA
        this.innerLine = document.createElement('div');
        this.innerLine.className = 'w-full h-0 border-t-2 border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,1)] transition-all duration-500';
        
        // IDS/Firewall Box in the middle of Corp->SCADA
        this.idsBox = document.createElement('div');
        this.idsBox.className = 'absolute bg-slate-900 border-2 border-indigo-500 text-indigo-400 rounded-lg p-2 text-xs font-bold font-mono text-center shadow-lg transition-colors z-20 flex flex-col items-center gap-1';
        this.idsBox.innerHTML = `
            <i class="fa-solid fa-shield-halved text-xl"></i>
            IDS / FW
        `;

        this.linkCorpScada.appendChild(this.innerLine);
        this.linkCorpScada.appendChild(this.idsBox);

        // Particle Container
        this.particleLayer = document.createElement('div');
        this.particleLayer.className = 'absolute inset-0 z-30 pointer-events-none overflow-hidden';

        canvasArea.appendChild(this.linkInternetCorp);
        canvasArea.appendChild(this.linkCorpScada);
        canvasArea.appendChild(this.particleLayer);
        canvasArea.appendChild(internetZone);
        canvasArea.appendChild(corpZone);
        canvasArea.appendChild(scadaZone);

        // Narrative Box (Bottom)
        const narrativeBox = document.createElement('div');
        narrativeBox.className = 'bg-slate-950 p-6 border-t border-slate-800 z-20 min-h-[120px] flex items-center justify-center text-center';
        narrativeBox.innerHTML = `
            <p id="narrative-text" class="text-xl text-slate-300 transition-opacity duration-300">
                המערכת פועלת בשגרה. ה-SCADA מנוטר באופן רציף דרך הרשת המשרדית.
            </p>
        `;

        this.container.appendChild(controlPanel);
        this.container.appendChild(canvasArea);
        this.container.appendChild(narrativeBox);

        this.container.querySelector('#btn-start-sim').addEventListener('click', () => this.runSimulationSequence());

        // Initial setup for lines requires DOM to be painted
        setTimeout(() => this.updateLines(), 100);
        window.addEventListener('resize', () => this.updateLines());
    }

    updateLines() {
        const nodeInt = this.container.querySelector('#node-internet');
        const nodeCorp = this.container.querySelector('#node-corp');
        const nodeScada = this.container.querySelector('#node-scada');

        if(!nodeInt || !nodeCorp || !nodeScada) return;

        const getCenter = (el) => {
            const rect = el.getBoundingClientRect();
            const containerRect = this.container.querySelector('.flex-1.relative').getBoundingClientRect();
            return {
                x: rect.left - containerRect.left + rect.width / 2,
                y: rect.top - containerRect.top + rect.height / 2
            };
        };

        const cInt = getCenter(nodeInt);
        const cCorp = getCenter(nodeCorp);
        const cScada = getCenter(nodeScada);

        // Draw Internet -> Corp
        const len1 = Math.hypot(cCorp.x - cInt.x, cCorp.y - cInt.y);
        const ang1 = Math.atan2(cCorp.y - cInt.y, cCorp.x - cInt.x) * 180 / Math.PI;
        
        this.linkInternetCorp.style.width = `${len1}px`;
        this.linkInternetCorp.style.left = `${cInt.x}px`;
        this.linkInternetCorp.style.top = `${cInt.y}px`;
        this.linkInternetCorp.style.transformOrigin = '0 50%';
        this.linkInternetCorp.style.transform = `rotate(${ang1}deg)`;

        // Draw Corp -> SCADA
        const len2 = Math.hypot(cScada.x - cCorp.x, cScada.y - cCorp.y);
        const ang2 = Math.atan2(cScada.y - cCorp.y, cScada.x - cCorp.x) * 180 / Math.PI;

        this.linkCorpScada.style.width = `${len2}px`;
        this.linkCorpScada.style.left = `${cCorp.x}px`;
        this.linkCorpScada.style.top = `${cCorp.y}px`;
        this.linkCorpScada.style.transformOrigin = '0 50%';
        this.linkCorpScada.style.transform = `rotate(${ang2}deg) translateY(-50%)`; // translateY centers the inner line

        // Save coordinates for particles
        this.pathParams = {
            intToCorp: { startX: cInt.x, startY: cInt.y, endX: cCorp.x, endY: cCorp.y },
            corpToScada: { startX: cCorp.x, startY: cCorp.y, endX: cScada.x, endY: cScada.y }
        };
    }

    createParticle(type, path) {
        if (!this.pathParams || this.state.status === 'idle' || this.state.status === 'secured') return;

        const params = this.pathParams[path];
        if(!params) return;

        const particle = document.createElement('div');
        particle.className = `absolute rounded-full shadow-lg ${type === 'normal' ? 'w-2 h-2 bg-blue-400 shadow-[0_0_10px_#60a5fa]' : 'w-4 h-4 bg-rose-500 shadow-[0_0_15px_#f43f5e] z-40'}`;
        
        this.particleLayer.appendChild(particle);

        const duration = type === 'normal' ? 2000 : 3000;
        
        // Ensure exact Air-Gap logic: if path is corpToScada and airGap is active, particle gets destroyed halfway.
        let targetX = params.endX;
        let targetY = params.endY;

        if (path === 'corpToScada' && this.state.airGapActive) {
            targetX = params.startX + (params.endX - params.startX) / 2;
            targetY = params.startY + (params.endY - params.startY) / 2;
        }

        const animation = particle.animate([
            { transform: `translate(${params.startX}px, ${params.startY}px) translate(-50%, -50%)` },
            { transform: `translate(${targetX}px, ${targetY}px) translate(-50%, -50%)` }
        ], {
            duration: duration,
            easing: 'linear',
            fill: 'forwards'
        });

        animation.onfinish = () => {
            if (path === 'corpToScada' && this.state.airGapActive) {
                // Show explosion/block effect
                particle.className = 'absolute text-2xl text-rose-500 animate-ping z-40';
                particle.innerHTML = '<i class="fa-solid fa-ban"></i>';
                setTimeout(() => particle.remove(), 500);
            } else {
                particle.remove();
            }
        };
    }

    updateNarrative(text, type = 'info') {
        const el = this.container.querySelector('#narrative-text');
        el.style.opacity = '0';
        setTimeout(() => {
            el.innerHTML = text;
            if (type === 'danger') el.className = 'text-xl font-bold text-rose-500 transition-opacity duration-300 animate-pulse';
            else if (type === 'success') el.className = 'text-xl font-bold text-emerald-400 transition-opacity duration-300';
            else el.className = 'text-xl text-slate-300 transition-opacity duration-300';
            el.style.opacity = '1';
        }, 300);
    }

    updateStatusBadge(text, color, ping = false) {
        const badge = this.container.querySelector('#sim-status');
        badge.innerHTML = `<div class="w-2 h-2 rounded-full ${color} ${ping ? 'animate-ping' : ''}"></div> ${text}`;
        
        badge.className = `px-4 py-2 rounded-lg text-sm font-bold bg-slate-800 border flex items-center gap-2 font-mono uppercase transition-colors`;
        
        if (color.includes('rose')) badge.classList.add('text-rose-400', 'border-rose-500');
        else if (color.includes('emerald')) badge.classList.add('text-emerald-400', 'border-emerald-500');
        else if (color.includes('amber')) badge.classList.add('text-amber-400', 'border-amber-500');
    }

    async runSimulationSequence() {
        if (this.state.status !== 'idle') {
            // Reset
            this.state.status = 'idle';
            this.state.airGapActive = false;
            this.innerLine.classList.replace('border-slate-800', 'border-indigo-400');
            this.idsBox.classList.replace('border-rose-500', 'border-indigo-500');
            this.idsBox.classList.replace('bg-rose-900', 'bg-slate-900');
            this.idsBox.classList.replace('text-rose-400', 'text-indigo-400');
            this.idsBox.innerHTML = '<i class="fa-solid fa-shield-halved text-xl"></i><br>IDS / FW';
            this.updateNarrative('המערכת פועלת בשגרה. ה-SCADA מנוטר באופן רציף דרך הרשת המשרדית.');
            this.updateStatusBadge('System Idle', 'bg-slate-500');
            const btn = this.container.querySelector('#btn-start-sim');
            btn.innerHTML = '<i class="fa-solid fa-play"></i> הרץ סימולציה';
            btn.classList.replace('bg-slate-700', 'bg-emerald-600');
            return;
        }

        this.updateLines(); // Ensure coordinates are correct

        this.state.status = 'running';
        const btn = this.container.querySelector('#btn-start-sim');
        btn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> אתחל סימולציה';
        btn.classList.replace('bg-emerald-600', 'bg-slate-700');

        this.updateStatusBadge('Monitoring', 'bg-emerald-500', true);
        this.updateNarrative('מתחיל ניטור רשת. תעבורה שגרתית (כחולה) זורמת ללא מפריע.', 'info');

        // Start normal traffic
        const normalTrafficInterval = setInterval(() => {
            if(this.state.status !== 'running' && this.state.status !== 'attack') return;
            this.createParticle('normal', 'intToCorp');
            setTimeout(() => {
                if(!this.state.airGapActive) this.createParticle('normal', 'corpToScada');
            }, 1000);
        }, 800);

        // Phase 2: Attack (after 4 seconds)
        await new Promise(r => setTimeout(r, 4000));
        if (this.state.status === 'idle') { clearInterval(normalTrafficInterval); return; }
        
        this.state.status = 'attack';
        this.updateStatusBadge('Intrusion Detected', 'bg-rose-500', true);
        this.updateNarrative('אזהרה! תוקף מנסה לחדור דרך הרשת המשרדית ולהתקדם לעבר שרתי ה-SCADA.', 'danger');
        
        // Spawn attack particle
        this.createParticle('attack', 'intToCorp');

        // Phase 3: IDS detects and Air-Gaps (after 2 seconds)
        await new Promise(r => setTimeout(r, 2000));
        if (this.state.status === 'idle') { clearInterval(normalTrafficInterval); return; }

        this.state.airGapActive = true;
        this.createParticle('attack', 'corpToScada'); // It will be stopped halfway
        
        // Visual Air-Gap effect
        this.innerLine.classList.replace('border-indigo-400', 'border-slate-800'); // Turn line dark/broken
        this.innerLine.classList.add('border-dashed');
        
        this.idsBox.classList.replace('border-indigo-500', 'border-rose-500');
        this.idsBox.classList.replace('bg-slate-900', 'bg-rose-900');
        this.idsBox.classList.replace('text-indigo-400', 'text-rose-100');
        this.idsBox.innerHTML = '<i class="fa-solid fa-lock text-xl"></i><br>AIR GAP INITIATED';
        this.idsBox.classList.add('animate-bounce');

        // Phase 4: Resolution (after 2.5 seconds)
        await new Promise(r => setTimeout(r, 2500));
        if (this.state.status === 'idle') { clearInterval(normalTrafficInterval); return; }
        
        clearInterval(normalTrafficInterval);
        this.state.status = 'secured';
        this.idsBox.classList.remove('animate-bounce');
        
        this.updateStatusBadge('Threat Mitigated', 'bg-emerald-500');
        this.updateNarrative('ה-IDS זיהה את התעבורה החריגה וביצע <strong>Air-Gap</strong> אוטומטי! מכונות הכרייה (SCADA) מנותקות אך ממשיכות לעבוד באופן עצמאי וללא פגע.', 'success');
    }
}

// Safe Initialization Pattern
window.initChap15Sim6 = function() {
    new SCADASimulator('sim-container-15-6');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim6);
} else {
    window.initChap15Sim6();
}
