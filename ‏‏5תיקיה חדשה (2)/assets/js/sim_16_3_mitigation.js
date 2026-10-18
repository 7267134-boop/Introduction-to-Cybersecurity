/**
 * Simulation 16.3: Mitigation and Control Room (UPS & HVAC)
 * 
 * Interactive control room to manage power failures.
 */

class MitigationSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            gridPower: true,
            generatorStatus: 'standby', // standby, starting, running, failed
            generatorStartTimer: 0,
            upsCharge: 100,
            serverPowerStatus: true,
            hvacPowerStatus: true,
            roomTemp: 22,
            autoRunTimer: null,
            simLoop: null
        };

        this.buildUI();
        this.startLoop();
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'w-full h-[550px] font-sans bg-slate-900 border border-slate-700 text-slate-200 overflow-hidden flex flex-col relative rounded-2xl';
        
        // Control Board
        this.board = document.createElement('div');
        this.board.className = 'flex-1 p-6 flex flex-col lg:flex-row gap-6 relative z-10';
        
        // Power flow visualization (SVG)
        const svgBg = document.createElement('div');
        svgBg.className = 'absolute inset-0 pointer-events-none opacity-20';
        svgBg.innerHTML = `<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <path id="line-grid" d="M 150 100 L 400 300" stroke="#4ade80" stroke-width="4" fill="none" stroke-dasharray="10,10" class="animate-[dash_1s_linear_infinite]"/>
            <path id="line-ups" d="M 400 300 L 650 150" stroke="#4ade80" stroke-width="4" fill="none" stroke-dasharray="10,10" class="animate-[dash_1s_linear_infinite]"/>
        </svg>
        <style>@keyframes dash { to { stroke-dashoffset: -20; } }</style>`;
        
        this.container.appendChild(svgBg);
        
        this.board.innerHTML = `
            <!-- Source Panel -->
            <div class="flex-1 flex flex-col gap-6">
                <div class="bg-slate-800 p-5 rounded-2xl border-2 border-slate-700 relative overflow-hidden transition-colors" id="panel-grid-${this.containerId}">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="font-bold text-lg text-white">רשת חשמל ארצית (Grid)</h4>
                            <span class="text-xs text-slate-400 font-mono">PRIMARY AC SOURCE</span>
                        </div>
                        <i class="fa-solid fa-tower-cell text-3xl text-slate-500"></i>
                    </div>
                    <div class="flex items-center gap-4">
                        <div id="status-grid-${this.containerId}" class="px-3 py-1 rounded bg-emerald-900 text-emerald-400 text-sm font-bold border border-emerald-700">ONLINE 230V</div>
                        <button id="btn-cut-grid-${this.containerId}" class="ml-auto bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-auto z-20 relative">נתק חשמל!</button>
                    </div>
                </div>
                
                <div class="bg-slate-800 p-5 rounded-2xl border-2 border-slate-700 relative overflow-hidden transition-colors" id="panel-gen-${this.containerId}">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="font-bold text-lg text-white">גנרטור דיזל ראשי</h4>
                            <span class="text-xs text-slate-400 font-mono">BACKUP AC SOURCE (DELAYED)</span>
                        </div>
                        <i class="fa-solid fa-fan text-3xl text-slate-500" id="icon-gen-${this.containerId}"></i>
                    </div>
                    <div class="flex items-center gap-4">
                        <div id="status-gen-${this.containerId}" class="px-3 py-1 rounded bg-slate-900 text-slate-400 text-sm font-bold border border-slate-700">STANDBY</div>
                        <div class="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-700 ml-4 max-w-[100px] hidden" id="gen-start-bar-${this.containerId}">
                            <div class="bg-amber-500 h-full w-0 transition-all duration-100" id="gen-start-fill-${this.containerId}"></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Mid Panel (UPS) -->
            <div class="flex-1 flex flex-col justify-center items-center">
                <div class="bg-slate-800 p-6 rounded-3xl border-4 border-indigo-600 shadow-[0_0_30px_rgba(79,70,229,0.3)] w-full max-w-sm text-center relative z-20 bg-gradient-to-b from-slate-800 to-slate-900">
                    <h3 class="font-black text-2xl text-white mb-1 tracking-wider">UPS</h3>
                    <p class="text-xs text-slate-400 font-mono mb-6">Uninterruptible Power Supply</p>
                    
                    <div class="relative w-32 h-32 mx-auto mb-6">
                        <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" stroke-width="10"/>
                            <circle id="ups-circle-${this.containerId}" cx="50" cy="50" r="45" fill="none" stroke="#4ade80" stroke-width="10" stroke-dasharray="283" stroke-dashoffset="0" class="transition-all duration-300"/>
                        </svg>
                        <div class="absolute inset-0 flex flex-col items-center justify-center">
                            <span class="text-2xl font-black text-white" id="ups-val-${this.containerId}">100%</span>
                            <span class="text-[9px] text-slate-400">BATTERY</span>
                        </div>
                    </div>
                    
                    <div id="ups-status-${this.containerId}" class="inline-block px-4 py-1.5 rounded-full bg-slate-900 text-emerald-400 text-sm font-bold border border-slate-700 shadow-inner">
                        CHARGING (AC LINE)
                    </div>
                </div>
            </div>
            
            <!-- Target Panel (Data Center) -->
            <div class="flex-1 flex flex-col gap-6">
                <div class="bg-slate-800 p-5 rounded-2xl border-2 border-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.2)]" id="panel-datacenter-${this.containerId}">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="font-bold text-xl text-white">חדר השרתים (Core)</h4>
                            <span class="text-xs text-slate-400 font-mono">MISSION CRITICAL LOAD</span>
                        </div>
                        <i class="fa-solid fa-server text-4xl text-emerald-500" id="icon-server-${this.containerId}"></i>
                    </div>
                    
                    <div class="space-y-4 mt-6">
                        <div class="flex justify-between items-center bg-slate-900 p-3 rounded-xl border border-slate-700">
                            <span class="text-slate-300 font-bold text-sm">סטטוס כוח</span>
                            <span id="target-pwr-${this.containerId}" class="text-emerald-400 font-black">ONLINE</span>
                        </div>
                        <div class="flex justify-between items-center bg-slate-900 p-3 rounded-xl border border-slate-700 relative overflow-hidden">
                            <div class="absolute left-0 top-0 bottom-0 bg-rose-500/10 w-full" id="temp-bg-${this.containerId}"></div>
                            <span class="text-slate-300 font-bold text-sm relative z-10">טמפרטורת סביבה (HVAC)</span>
                            <span id="target-temp-${this.containerId}" class="text-emerald-400 font-black text-lg relative z-10">22°C</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.container.appendChild(this.board);
        
        // Bottom controls bar
        const bottomBar = document.createElement('div');
        bottomBar.className = 'bg-slate-950 p-4 border-t border-slate-800 flex justify-between items-center z-20';
        bottomBar.innerHTML = `
            <button id="btn-autorun-seq-${this.containerId}" class="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2">
                <i class="fa-solid fa-play"></i> הרצה אוטומטית (תרחיש הפסקת חשמל)
            </button>
            <button id="btn-reset-sys-${this.containerId}" class="text-slate-400 hover:text-white px-4 py-2 font-bold transition-colors">
                איפוס מערכת
            </button>
        `;
        
        this.container.appendChild(bottomBar);

        // Bind logic elements
        this.elStatusGrid = document.getElementById(`status-grid-${this.containerId}`);
        this.elStatusGen = document.getElementById(`status-gen-${this.containerId}`);
        this.elPanelGrid = document.getElementById(`panel-grid-${this.containerId}`);
        this.elPanelGen = document.getElementById(`panel-gen-${this.containerId}`);
        this.btnCutGrid = document.getElementById(`btn-cut-grid-${this.containerId}`);
        
        this.elUpsCircle = document.getElementById(`ups-circle-${this.containerId}`);
        this.elUpsVal = document.getElementById(`ups-val-${this.containerId}`);
        this.elUpsStatus = document.getElementById(`ups-status-${this.containerId}`);
        
        this.elTargetPwr = document.getElementById(`target-pwr-${this.containerId}`);
        this.elTargetTemp = document.getElementById(`target-temp-${this.containerId}`);
        this.elPanelDc = document.getElementById(`panel-datacenter-${this.containerId}`);
        this.iconServer = document.getElementById(`icon-server-${this.containerId}`);
        
        // Listeners
        this.btnCutGrid.addEventListener('click', () => this.toggleGrid());
        document.getElementById(`btn-reset-sys-${this.containerId}`).addEventListener('click', () => this.reset());
        document.getElementById(`btn-autorun-seq-${this.containerId}`).addEventListener('click', () => this.runSequence());
    }
    
    toggleGrid() {
        this.state.gridPower = !this.state.gridPower;
        this.btnCutGrid.innerText = this.state.gridPower ? 'נתק חשמל!' : 'החזר חשמל';
        this.btnCutGrid.className = this.state.gridPower ? 
            'ml-auto bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-auto z-20 relative' : 
            'ml-auto bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-auto z-20 relative';
    }

    startLoop() {
        this.state.simLoop = setInterval(() => {
            this.updateLogic();
            this.updateView();
        }, 100); // 10 ticks per sec
    }

    updateLogic() {
        // Logic rules
        let acSourceActive = false;
        
        // 1. Grid
        if (this.state.gridPower) {
            acSourceActive = true;
            if(this.state.generatorStatus === 'running') {
                this.state.generatorStatus = 'cooldown';
                setTimeout(() => { if(this.state.gridPower) this.state.generatorStatus = 'standby'; }, 3000);
            }
        }
        
        // 2. Generator logic
        if (!this.state.gridPower) {
            if (this.state.generatorStatus === 'standby') {
                this.state.generatorStatus = 'starting';
                this.state.generatorStartTimer = 0;
            } else if (this.state.generatorStatus === 'starting') {
                this.state.generatorStartTimer += 0.1; // takes about 5 seconds (50 ticks)
                if (this.state.generatorStartTimer >= 5) {
                    this.state.generatorStatus = 'running';
                }
            } else if (this.state.generatorStatus === 'running') {
                acSourceActive = true;
            }
        }
        
        // 3. UPS Logic
        if (acSourceActive) {
            // Charging
            this.state.upsCharge += 0.2;
            if(this.state.upsCharge > 100) this.state.upsCharge = 100;
            this.state.serverPowerStatus = true;
            this.state.hvacPowerStatus = true;
        } else {
            // Discharging to keep servers alive
            if(this.state.upsCharge > 0) {
                this.state.upsCharge -= 0.5; // UPS drains fast (e.g., 20 seconds total capacity)
                this.state.serverPowerStatus = true;
                // HVAC usually not on UPS!
                this.state.hvacPowerStatus = false;
            } else {
                this.state.upsCharge = 0;
                this.state.serverPowerStatus = false;
                this.state.hvacPowerStatus = false;
            }
        }
        
        // 4. Temp logic
        if(this.state.hvacPowerStatus) {
            this.state.roomTemp -= 0.5;
            if(this.state.roomTemp < 22) this.state.roomTemp = 22;
        } else {
            if(this.state.serverPowerStatus) {
                this.state.roomTemp += 0.8; // Servers generating heat without HVAC
            } else {
                this.state.roomTemp += 0.1; // Natural cooling/heating
            }
        }
        
        // 5. Thermal shutdown
        if(this.state.roomTemp > 80) {
            this.state.serverPowerStatus = false; // thermal shutdown
        }
    }
    
    updateView() {
        // Grid view
        if(this.state.gridPower) {
            this.elPanelGrid.className = 'bg-slate-800 p-5 rounded-2xl border-2 border-emerald-600 relative overflow-hidden transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]';
            this.elStatusGrid.innerText = 'ONLINE 230V';
            this.elStatusGrid.className = 'px-3 py-1 rounded bg-emerald-900 text-emerald-400 text-sm font-bold border border-emerald-700';
        } else {
            this.elPanelGrid.className = 'bg-slate-900 p-5 rounded-2xl border-2 border-rose-900 relative overflow-hidden transition-colors';
            this.elStatusGrid.innerText = 'OFFLINE (FAILED)';
            this.elStatusGrid.className = 'px-3 py-1 rounded bg-rose-950 text-rose-500 text-sm font-bold border border-rose-900';
        }
        
        // Generator view
        const genIcon = document.getElementById(`icon-gen-${this.containerId}`);
        const startBar = document.getElementById(`gen-start-bar-${this.containerId}`);
        const startFill = document.getElementById(`gen-start-fill-${this.containerId}`);
        
        if (this.state.generatorStatus === 'standby') {
            this.elPanelGen.className = 'bg-slate-800 p-5 rounded-2xl border-2 border-slate-700 relative overflow-hidden transition-colors';
            this.elStatusGen.innerText = 'STANDBY';
            this.elStatusGen.className = 'px-3 py-1 rounded bg-slate-900 text-slate-400 text-sm font-bold border border-slate-700';
            genIcon.className = 'fa-solid fa-fan text-3xl text-slate-500';
            startBar.classList.add('hidden');
        } else if (this.state.generatorStatus === 'starting') {
            this.elPanelGen.className = 'bg-slate-800 p-5 rounded-2xl border-2 border-amber-600 relative overflow-hidden transition-colors';
            this.elStatusGen.innerText = 'STARTING...';
            this.elStatusGen.className = 'px-3 py-1 rounded bg-amber-900/50 text-amber-400 text-sm font-bold border border-amber-700 animate-pulse';
            genIcon.className = 'fa-solid fa-fan text-3xl text-amber-500 animate-[spin_2s_linear_infinite]';
            startBar.classList.remove('hidden');
            startFill.style.width = `${(this.state.generatorStartTimer / 5) * 100}%`;
        } else if (this.state.generatorStatus === 'running') {
            this.elPanelGen.className = 'bg-slate-800 p-5 rounded-2xl border-2 border-emerald-600 relative overflow-hidden transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]';
            this.elStatusGen.innerText = 'RUNNING (SUPPLYING AC)';
            this.elStatusGen.className = 'px-3 py-1 rounded bg-emerald-900 text-emerald-400 text-sm font-bold border border-emerald-700';
            genIcon.className = 'fa-solid fa-fan text-3xl text-emerald-500 animate-[spin_0.5s_linear_infinite]';
            startBar.classList.add('hidden');
        }
        
        // UPS View
        this.elUpsVal.innerText = `${Math.floor(this.state.upsCharge)}%`;
        const offset = 283 - (this.state.upsCharge / 100) * 283;
        this.elUpsCircle.style.strokeDashoffset = offset;
        
        let acSourceActive = this.state.gridPower || this.state.generatorStatus === 'running';
        
        if (acSourceActive && this.state.upsCharge >= 99) {
            this.elUpsStatus.innerText = 'ONLINE (PASS-THROUGH)';
            this.elUpsStatus.className = 'inline-block px-4 py-1.5 rounded-full bg-slate-900 text-emerald-400 text-sm font-bold border border-slate-700 shadow-inner';
            this.elUpsCircle.style.stroke = '#4ade80';
        } else if (acSourceActive) {
            this.elUpsStatus.innerText = 'CHARGING BATTERY';
            this.elUpsStatus.className = 'inline-block px-4 py-1.5 rounded-full bg-slate-900 text-blue-400 text-sm font-bold border border-slate-700 shadow-inner';
            this.elUpsCircle.style.stroke = '#60a5fa';
        } else {
            this.elUpsStatus.innerText = 'DISCHARGING! (ON BATTERY)';
            this.elUpsStatus.className = 'inline-block px-4 py-1.5 rounded-full bg-rose-900/50 text-rose-400 text-sm font-bold border border-rose-700 shadow-inner animate-pulse';
            this.elUpsCircle.style.stroke = '#fbbf24';
            if(this.state.upsCharge < 20) this.elUpsCircle.style.stroke = '#f43f5e';
        }
        
        // Data Center View
        if (this.state.serverPowerStatus) {
            this.elPanelDc.className = 'bg-slate-800 p-5 rounded-2xl border-2 border-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-colors';
            this.elTargetPwr.innerText = 'ONLINE';
            this.elTargetPwr.className = 'text-emerald-400 font-black';
            this.iconServer.className = 'fa-solid fa-server text-4xl text-emerald-500';
        } else {
            this.elPanelDc.className = 'bg-slate-950 p-5 rounded-2xl border-2 border-rose-900 transition-colors';
            this.elTargetPwr.innerText = 'OFFLINE (CRASHED)';
            this.elTargetPwr.className = 'text-rose-500 font-black animate-pulse';
            this.iconServer.className = 'fa-solid fa-server text-4xl text-rose-900';
        }
        
        this.elTargetTemp.innerText = `${Math.floor(this.state.roomTemp)}°C`;
        const tempBg = document.getElementById(`temp-bg-${this.containerId}`);
        if(this.state.roomTemp > 40) {
            this.elTargetTemp.className = 'text-rose-400 font-black text-lg relative z-10 animate-pulse';
            tempBg.style.width = '100%';
            tempBg.style.backgroundColor = `rgba(244, 63, 94, ${Math.min((this.state.roomTemp-40)/40, 0.8)})`;
        } else {
            this.elTargetTemp.className = 'text-emerald-400 font-black text-lg relative z-10';
            tempBg.style.backgroundColor = 'transparent';
        }
    }
    
    runSequence() {
        this.reset();
        const btn = document.getElementById(`btn-autorun-seq-${this.containerId}`);
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> תרחיש מבוצע...';
        btn.disabled = true;
        
        setTimeout(() => {
            this.toggleGrid(); // cut power
            
            setTimeout(() => {
                btn.innerHTML = '<i class="fa-solid fa-play"></i> הרצה אוטומטית';
                btn.disabled = false;
            }, 8000); // wait for gen to run + margin
            
        }, 1000);
    }
    
    reset() {
        this.state.gridPower = true;
        this.state.generatorStatus = 'standby';
        this.state.upsCharge = 100;
        this.state.roomTemp = 22;
        this.btnCutGrid.innerText = 'נתק חשמל!';
        this.btnCutGrid.className = 'ml-auto bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-auto z-20 relative';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-3')) {
        new MitigationSim('sim-container-16-3');
    }
});
