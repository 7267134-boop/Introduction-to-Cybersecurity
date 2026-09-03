/**
 * Simulation 15.5: Monitoring Risks (SOC Dashboard & Log Analysis)
 * 
 * An interactive SIEM dashboard simulator.
 * The user monitors a live log stream and traffic chart.
 * They must detect an anomaly (a traffic spike) and click "Block IP"
 * before the system is compromised.
 */

class MonitoringSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            isRunning: false,
            timeElapsed: 0,
            trafficData: [], // array of { time, count }
            logs: [],
            isUnderAttack: false,
            attackStartTime: 0,
            hasBlocked: false,
            isCompromised: false,
            gameLoop: null,
            maxChartPoints: 20
        };

        // Initialize base line traffic data
        for (let i = 0; i < this.state.maxChartPoints; i++) {
            this.state.trafficData.push({ time: i, count: Math.floor(Math.random() * 20) + 10 });
        }

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full min-h-[500px] font-sans relative bg-slate-900 text-slate-300 border border-slate-700 rounded-2xl overflow-hidden flex flex-col shadow-inner transition-all duration-500';
        this.container.dir = 'rtl';

        // Header
        const header = document.createElement('div');
        header.className = 'bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-10 shadow-md';
        header.innerHTML = `
            <div class="flex items-center gap-3 text-indigo-400">
                <i class="fa-solid fa-radar text-2xl animate-pulse"></i>
                <span class="font-bold text-xl tracking-wider uppercase font-mono">SIEM Dashboard</span>
            </div>
            <div class="flex gap-4 items-center">
                <div id="status-badge" class="px-3 py-1 rounded-full text-sm font-bold bg-slate-800 text-slate-400 border border-slate-600 flex items-center gap-2">
                    <div class="w-2 h-2 rounded-full bg-slate-500"></div> System Idle
                </div>
                <button id="btn-start" class="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors flex items-center gap-2">
                    <i class="fa-solid fa-play"></i> התחל ניטור
                </button>
            </div>
        `;

        // Main Layout
        const mainArea = document.createElement('div');
        mainArea.className = 'flex-1 flex flex-col md:flex-row p-4 gap-4 overflow-hidden relative';

        // Left Panel (Chart & Actions)
        const leftPanel = document.createElement('div');
        leftPanel.className = 'w-full md:w-1/2 flex flex-col gap-4';
        
        // Chart container
        const chartContainer = document.createElement('div');
        chartContainer.className = 'bg-slate-950 rounded-xl border border-slate-800 p-4 flex-1 flex flex-col';
        chartContainer.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <h4 class="font-bold text-slate-400 text-sm"><i class="fa-solid fa-chart-line ml-1"></i> ניסיונות התחברות (Connections/sec)</h4>
                <div id="current-traffic" class="text-2xl font-mono text-emerald-400 font-bold">0</div>
            </div>
            <div class="flex-1 relative flex items-end justify-between gap-1 overflow-hidden" id="chart-bars">
                <!-- Bars generated dynamically -->
            </div>
        `;
        
        // Actions
        const actionsContainer = document.createElement('div');
        actionsContainer.className = 'bg-slate-950 rounded-xl border border-slate-800 p-4';
        actionsContainer.innerHTML = `
            <h4 class="font-bold text-slate-400 text-sm mb-3"><i class="fa-solid fa-bolt ml-1"></i> תגובה מהירה (Incident Response)</h4>
            <div class="flex gap-3">
                <button id="btn-block" class="flex-1 py-3 bg-slate-800 text-slate-500 border border-slate-700 rounded font-bold cursor-not-allowed transition-all" disabled>
                    <i class="fa-solid fa-ban"></i> חסימת IP עוין
                </button>
            </div>
        `;

        leftPanel.appendChild(chartContainer);
        leftPanel.appendChild(actionsContainer);

        // Right Panel (Live Logs)
        const logPanel = document.createElement('div');
        logPanel.className = 'w-full md:w-1/2 bg-black rounded-xl border border-slate-800 p-4 font-mono text-sm overflow-hidden flex flex-col';
        logPanel.innerHTML = `
            <div class="flex justify-between items-center mb-2 border-b border-slate-800 pb-2">
                <h4 class="font-bold text-slate-400 text-sm"><i class="fa-solid fa-terminal ml-1"></i> יומן רישום חי (Live Logs)</h4>
            </div>
            <div id="log-content" class="flex-1 overflow-y-auto flex flex-col gap-1 pr-2" dir="ltr">
                <div class="text-slate-600">Waiting for system start...</div>
            </div>
        `;

        mainArea.appendChild(leftPanel);
        mainArea.appendChild(logPanel);

        // Overlays
        this.overlay = document.createElement('div');
        this.overlay.className = 'absolute inset-0 z-50 bg-slate-900/95 flex flex-col items-center justify-center hidden opacity-0 transition-opacity duration-500 p-6 text-center backdrop-blur-sm';

        this.container.appendChild(header);
        this.container.appendChild(mainArea);
        this.container.appendChild(this.overlay);

        // Bind events
        this.container.querySelector('#btn-start').addEventListener('click', () => this.startSimulation());
        this.container.querySelector('#btn-block').addEventListener('click', () => this.blockAttack());
        
        this.renderChart();
    }

    startSimulation() {
        if (this.state.isRunning) return;

        this.state.isRunning = true;
        this.state.timeElapsed = 0;
        this.state.logs = [];
        this.state.isUnderAttack = false;
        this.state.hasBlocked = false;
        this.state.isCompromised = false;
        
        // Update UI
        const btnStart = this.container.querySelector('#btn-start');
        btnStart.disabled = true;
        btnStart.classList.replace('bg-indigo-600', 'bg-slate-700');
        btnStart.classList.replace('hover:bg-indigo-500', 'text-slate-400');
        
        const badge = this.container.querySelector('#status-badge');
        badge.innerHTML = `<div class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div> Monitoring Active`;
        badge.classList.replace('text-slate-400', 'text-emerald-400');

        this.container.querySelector('#log-content').innerHTML = '';
        this.addLog('SYSTEM: Monitoring initialized.', 'text-emerald-500');

        this.state.gameLoop = setInterval(() => this.tick(), 1000);
    }

    tick() {
        if (!this.state.isRunning) return;

        this.state.timeElapsed++;

        // Trigger attack at 5 seconds
        if (this.state.timeElapsed === 5) {
            this.state.isUnderAttack = true;
            this.state.attackStartTime = this.state.timeElapsed;
            this.addLog('WARNING: Anomalous traffic detected from IP 192.168.1.104', 'text-amber-500');
            
            // Enable block button
            const btnBlock = this.container.querySelector('#btn-block');
            btnBlock.disabled = false;
            btnBlock.classList.replace('bg-slate-800', 'bg-rose-600');
            btnBlock.classList.replace('text-slate-500', 'text-white');
            btnBlock.classList.replace('border-slate-700', 'border-rose-400');
            btnBlock.classList.remove('cursor-not-allowed');
            btnBlock.classList.add('hover:bg-rose-500', 'animate-pulse');

            const badge = this.container.querySelector('#status-badge');
            badge.innerHTML = `<div class="w-2 h-2 rounded-full bg-rose-500 animate-ping"></div> ATTACK DETECTED`;
            badge.classList.replace('text-emerald-400', 'text-rose-400');
            badge.classList.replace('border-slate-600', 'border-rose-500');
        }

        // Generate Traffic Data
        let currentTraffic = 0;
        if (this.state.isUnderAttack && !this.state.hasBlocked) {
            // Exponential growth during attack
            const attackDuration = this.state.timeElapsed - this.state.attackStartTime;
            currentTraffic = Math.floor(Math.pow(2.5, attackDuration) * 20);
            
            this.addLog(`AUTH_FAILED: Invalid credentials from 192.168.1.104 (x${currentTraffic})`, 'text-rose-500');

            // If attack runs too long without block -> Compromise
            if (attackDuration >= 5) {
                this.triggerCompromise();
            }
        } else {
            // Normal baseline traffic
            currentTraffic = Math.floor(Math.random() * 20) + 10;
            this.addLog(`AUTH_SUCCESS: User session established via VPN`, 'text-slate-500');
        }

        // Update Chart Data
        this.state.trafficData.shift(); // remove oldest
        this.state.trafficData.push({ time: this.state.timeElapsed, count: currentTraffic });

        this.renderChart();
    }

    renderChart() {
        const chartBars = this.container.querySelector('#chart-bars');
        const trafficDisplay = this.container.querySelector('#current-traffic');
        
        if(!chartBars || !trafficDisplay) return;

        chartBars.innerHTML = '';
        
        // Find max for scaling
        const maxTraffic = Math.max(100, ...this.state.trafficData.map(d => d.count));
        
        const latestData = this.state.trafficData[this.state.trafficData.length - 1];
        trafficDisplay.innerText = latestData.count;
        
        if (latestData.count > 100) {
            trafficDisplay.classList.replace('text-emerald-400', 'text-rose-500');
        } else {
            trafficDisplay.classList.replace('text-rose-500', 'text-emerald-400');
        }

        this.state.trafficData.forEach(d => {
            const barHeight = Math.max(5, (d.count / maxTraffic) * 100);
            const isHigh = d.count > 100;
            
            const bar = document.createElement('div');
            bar.className = `flex-1 rounded-t-sm transition-all duration-300 ${isHigh ? 'bg-rose-500' : 'bg-emerald-500/70'}`;
            bar.style.height = `${barHeight}%`;
            chartBars.appendChild(bar);
        });
    }

    addLog(msg, colorClass) {
        const logContent = this.container.querySelector('#log-content');
        if (!logContent) return;

        const timeString = new Date().toISOString().split('T')[1].split('.')[0];
        
        const logLine = document.createElement('div');
        logLine.className = `whitespace-nowrap ${colorClass}`;
        logLine.innerHTML = `<span class="text-slate-600 mr-2">[${timeString}]</span> ${msg}`;
        
        logContent.appendChild(logLine);
        logContent.scrollTop = logContent.scrollHeight;
    }

    blockAttack() {
        if (!this.state.isUnderAttack || this.state.hasBlocked || this.state.isCompromised) return;

        this.state.hasBlocked = true;
        this.addLog('SYSTEM: IP 192.168.1.104 added to firewall deny list.', 'text-indigo-400');
        this.addLog('SYSTEM: Attack mitigated successfully.', 'text-emerald-400');

        // Update UI
        const btnBlock = this.container.querySelector('#btn-block');
        btnBlock.disabled = true;
        btnBlock.classList.replace('bg-rose-600', 'bg-emerald-600');
        btnBlock.classList.replace('border-rose-400', 'border-emerald-400');
        btnBlock.classList.remove('animate-pulse', 'hover:bg-rose-500');
        btnBlock.innerHTML = `<i class="fa-solid fa-check"></i> מתקפה נבלמה`;

        const badge = this.container.querySelector('#status-badge');
        badge.innerHTML = `<div class="w-2 h-2 rounded-full bg-emerald-500"></div> System Secured`;
        badge.classList.replace('text-rose-400', 'text-emerald-400');
        badge.classList.replace('border-rose-500', 'border-emerald-500');

        setTimeout(() => this.showEndScreen(true), 2000);
    }

    triggerCompromise() {
        this.state.isCompromised = true;
        clearInterval(this.state.gameLoop);
        this.addLog('CRITICAL: Server CPU at 100%. System Compromised.', 'text-rose-600 font-bold bg-rose-900/30 p-1');
        
        setTimeout(() => this.showEndScreen(false), 1000);
    }

    showEndScreen(success) {
        clearInterval(this.state.gameLoop);
        
        this.overlay.classList.remove('hidden');
        // trigger reflow
        void this.overlay.offsetWidth;
        this.overlay.classList.remove('opacity-0');
        this.overlay.classList.add('opacity-100');

        let icon, title, desc, btnColor;
        if (success) {
            icon = '<i class="fa-solid fa-shield-halved text-6xl text-emerald-400 mb-6 drop-shadow-md"></i>';
            title = 'כל הכבוד! המתקפה נבלמה.';
            desc = 'זיהית חריגה מה-Baseline של תעבורת הרשת והגבת בזמן ל-Brute-Force.';
            btnColor = 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400';
        } else {
            icon = '<i class="fa-solid fa-triangle-exclamation text-6xl text-rose-500 mb-6 drop-shadow-md animate-pulse"></i>';
            title = 'המערכת נפרצה!';
            desc = 'לא הגבת בזמן להתראה. התוקף הצליח לנחש סיסמה ולחדור למערכת. ניטור רשת דורש עירנות ותגובה מהירה.';
            btnColor = 'bg-rose-600 hover:bg-rose-500 border-rose-400';
        }

        this.overlay.innerHTML = `
            ${icon}
            <h2 class="text-3xl font-bold text-white mb-4">${title}</h2>
            <p class="text-lg text-slate-300 mb-8 max-w-md">${desc}</p>
            <button id="btn-restart-sim" class="px-8 py-3 ${btnColor} text-white font-bold rounded-xl border transition-colors cursor-pointer shadow-lg">
                נסה שוב
            </button>
        `;

        this.overlay.querySelector('#btn-restart-sim').addEventListener('click', () => {
            this.initUI();
        });
    }
}

// Safe Initialization Pattern
window.initChap15Sim5 = function() {
    new MonitoringSimulator('sim-container-15-5');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap15Sim5);
} else {
    window.initChap15Sim5();
}
