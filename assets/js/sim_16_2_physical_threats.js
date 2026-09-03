/**
 * Simulation 16.2: Physical Threats (Environmental & Technical)
 * 
 * Demonstrates thermal shutdown, EMI interference, and fire spread.
 */

class PhysicalThreatsSim {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`Container ${containerId} not found.`);
            return;
        }

        this.state = {
            temperature: 22, // Celsius
            emiLevel: 0,
            waterLevel: 0,
            servers: [
                { id: 1, status: 'online', temp: 35, load: 45, x: 100, y: 150 },
                { id: 2, status: 'online', temp: 38, load: 60, x: 250, y: 150 },
                { id: 3, status: 'online', temp: 33, load: 30, x: 400, y: 150 }
            ],
            intervalId: null,
            events: []
        };

        this.buildUI();
        this.startEngine();
    }

    buildUI() {
        this.container.innerHTML = '';
        this.container.className = 'flex flex-col lg:flex-row w-full h-[600px] font-sans relative bg-slate-900 border border-slate-700 text-slate-200 overflow-hidden rounded-2xl';
        
        // Left Panel (Dashboard & Visualization)
        this.leftPanel = document.createElement('div');
        this.leftPanel.className = 'flex-[2] flex flex-col relative border-b lg:border-b-0 lg:border-l border-slate-700 bg-slate-950 p-6';
        
        // Header Metrics
        const metricsRow = document.createElement('div');
        metricsRow.className = 'flex justify-between items-center mb-8 gap-4';
        metricsRow.innerHTML = `
            <div class="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 shadow-lg flex items-center justify-between">
                <div>
                    <div class="text-xs text-slate-500 uppercase font-bold mb-1">Room Temp</div>
                    <div class="text-3xl font-black transition-colors duration-300" id="metric-temp-${this.containerId}">22°C</div>
                </div>
                <i class="fa-solid fa-temperature-half text-3xl text-slate-700" id="icon-temp-${this.containerId}"></i>
            </div>
            <div class="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 shadow-lg flex items-center justify-between">
                <div>
                    <div class="text-xs text-slate-500 uppercase font-bold mb-1">EMI Interference</div>
                    <div class="text-3xl font-black transition-colors duration-300" id="metric-emi-${this.containerId}">0%</div>
                </div>
                <i class="fa-solid fa-bolt text-3xl text-slate-700" id="icon-emi-${this.containerId}"></i>
            </div>
            <div class="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 shadow-lg flex items-center justify-between">
                <div>
                    <div class="text-xs text-slate-500 uppercase font-bold mb-1">Water Level</div>
                    <div class="text-3xl font-black transition-colors duration-300" id="metric-water-${this.containerId}">0cm</div>
                </div>
                <i class="fa-solid fa-water text-3xl text-slate-700" id="icon-water-${this.containerId}"></i>
            </div>
        `;
        
        // Server Rack Visualization
        this.rackContainer = document.createElement('div');
        this.rackContainer.className = 'flex-1 border-2 border-slate-700 rounded-lg p-6 bg-slate-900 relative flex justify-center items-end gap-8 pb-10 overflow-hidden';
        
        this.leftPanel.appendChild(metricsRow);
        this.leftPanel.appendChild(this.rackContainer);

        // Right Panel (Controls)
        this.rightPanel = document.createElement('div');
        this.rightPanel.className = 'flex-1 bg-slate-800 flex flex-col shadow-xl p-6 overflow-y-auto z-10 lg:max-w-[350px]';
        
        this.rightPanel.innerHTML = `
            <h3 class="text-lg font-bold text-white mb-6 border-b border-slate-700 pb-3">בקרת איומים פיזיים</h3>
            
            <div class="space-y-6 flex-1">
                <div class="bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <label class="flex justify-between items-center mb-3">
                        <span class="font-bold text-red-400"><i class="fa-solid fa-fire mr-2"></i> שריפה / חום</span>
                    </label>
                    <input type="range" id="slider-temp-${this.containerId}" min="20" max="150" value="22" class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500">
                    <div class="flex justify-between text-[10px] text-slate-500 mt-2">
                        <span>20°C (תקין)</span>
                        <span>150°C (קריטי)</span>
                    </div>
                </div>
                
                <div class="bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <label class="flex justify-between items-center mb-3">
                        <span class="font-bold text-amber-400"><i class="fa-solid fa-bolt mr-2"></i> הפרעה אלקטרומגנטית (EMI)</span>
                    </label>
                    <button id="btn-emi-${this.containerId}" class="w-full py-2 bg-amber-900/30 text-amber-500 border border-amber-700 hover:bg-amber-800/50 rounded transition-colors text-sm font-bold">
                        ייצר קפיצת מתח (Surge)
                    </button>
                </div>
                
                <div class="bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <label class="flex justify-between items-center mb-3">
                        <span class="font-bold text-blue-400"><i class="fa-solid fa-droplet mr-2"></i> הצפה מתעלת המיזוג</span>
                    </label>
                    <button id="btn-water-${this.containerId}" class="w-full py-2 bg-blue-900/30 text-blue-500 border border-blue-700 hover:bg-blue-800/50 rounded transition-colors text-sm font-bold">
                        פתח צינור מים
                    </button>
                </div>
            </div>
            
            <div class="mt-6 pt-4 border-t border-slate-700">
                <button id="btn-repair-${this.containerId}" class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-lg flex justify-center items-center gap-2">
                    <i class="fa-solid fa-toolbox"></i> שקם והפעל מחדש
                </button>
            </div>
        `;
        
        this.container.appendChild(this.leftPanel);
        this.container.appendChild(this.rightPanel);
        
        // Cache DOM elements
        this.elTemp = document.getElementById(`metric-temp-${this.containerId}`);
        this.elEmi = document.getElementById(`metric-emi-${this.containerId}`);
        this.elWater = document.getElementById(`metric-water-${this.containerId}`);
        
        this.iconTemp = document.getElementById(`icon-temp-${this.containerId}`);
        
        this.sliderTemp = document.getElementById(`slider-temp-${this.containerId}`);
        this.btnEmi = document.getElementById(`btn-emi-${this.containerId}`);
        this.btnWater = document.getElementById(`btn-water-${this.containerId}`);
        this.btnRepair = document.getElementById(`btn-repair-${this.containerId}`);
        
        // Bind events
        this.sliderTemp.addEventListener('input', (e) => {
            this.state.temperature = parseInt(e.target.value);
            this.updateUI();
        });
        
        this.btnEmi.addEventListener('mousedown', () => {
            this.state.emiLevel = 100;
            this.updateUI();
        });
        
        this.btnWater.addEventListener('click', () => {
            this.state.waterLevel += 20;
            if(this.state.waterLevel > 100) this.state.waterLevel = 100;
            this.updateUI();
        });
        
        this.btnRepair.addEventListener('click', () => this.repair());
        
        this.renderServers();
    }
    
    renderServers() {
        this.rackContainer.innerHTML = '';
        
        // Add water layer
        const waterLayer = document.createElement('div');
        waterLayer.className = 'absolute bottom-0 left-0 right-0 bg-blue-500/50 backdrop-blur-[2px] transition-all duration-1000 z-20 pointer-events-none flex items-start justify-center pt-2 text-blue-200 font-bold';
        waterLayer.style.height = `${this.state.waterLevel}%`;
        if(this.state.waterLevel > 0) {
            waterLayer.innerHTML = '<i class="fa-solid fa-water animate-pulse"></i>';
        }
        this.rackContainer.appendChild(waterLayer);
        
        this.state.servers.forEach(srv => {
            const el = document.createElement('div');
            el.className = `w-24 bg-slate-800 border-2 rounded-t-lg relative transition-all duration-300 z-10 flex flex-col justify-end p-2 ${
                srv.status === 'online' ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 
                srv.status === 'destroyed' ? 'border-slate-700 bg-slate-900 opacity-50' : 
                'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)] bg-rose-950'
            }`;
            el.style.height = '180px';
            
            // Server internals visualization
            let leds = '';
            for(let i=0; i<4; i++) {
                const color = srv.status === 'online' ? 'bg-emerald-400' : srv.status === 'warning' ? 'bg-amber-500' : 'bg-slate-700';
                const blink = srv.status === 'online' ? (Math.random()>0.5 ? 'animate-pulse' : '') : '';
                leds += `<div class="w-full h-4 mb-2 rounded bg-slate-950 flex items-center px-2 border border-slate-700"><div class="w-1.5 h-1.5 rounded-full ${color} ${blink}"></div></div>`;
            }
            
            // Temp badge
            let tempColor = 'text-slate-400';
            if(srv.temp > 60) tempColor = 'text-rose-400 font-bold animate-pulse';
            
            el.innerHTML = `
                <div class="absolute -top-8 left-0 right-0 text-center text-[10px] font-mono text-slate-400">SRV-${srv.id}</div>
                <div class="w-full flex flex-col gap-1 mb-4">
                    ${leds}
                </div>
                <div class="text-center font-mono text-[10px] ${tempColor} bg-slate-950 rounded py-1 border border-slate-700">
                    ${Math.floor(srv.temp)}°C
                </div>
                ${srv.status === 'destroyed' ? '<div class="absolute inset-0 flex items-center justify-center text-4xl text-rose-500/50"><i class="fa-solid fa-skull"></i></div>' : ''}
            `;
            
            // Apply EMI jitter visually
            if (this.state.emiLevel > 50 && srv.status !== 'destroyed') {
                el.style.transform = `translate(${Math.random()*4-2}px, ${Math.random()*4-2}px)`;
                el.style.filter = `hue-rotate(${Math.random()*90}deg)`;
            } else {
                el.style.transform = 'translate(0, 0)';
                el.style.filter = 'none';
            }
            
            this.rackContainer.appendChild(el);
        });
        
        // Add fire effects
        if (this.state.temperature > 80) {
            for(let i=0; i<3; i++) {
                const fire = document.createElement('div');
                fire.className = 'absolute text-5xl text-orange-500 mix-blend-screen opacity-80 pointer-events-none animate-bounce z-30';
                fire.style.bottom = `${20 + Math.random() * 40}%`;
                fire.style.left = `${20 + Math.random() * 60}%`;
                fire.innerHTML = '<i class="fa-solid fa-fire"></i>';
                this.rackContainer.appendChild(fire);
            }
        }
    }
    
    updateUI() {
        // Update labels
        this.elTemp.innerText = `${this.state.temperature}°C`;
        this.elEmi.innerText = `${Math.floor(this.state.emiLevel)}%`;
        this.elWater.innerText = `${this.state.waterLevel}cm`;
        
        // Colorize Temp
        if (this.state.temperature < 30) {
            this.elTemp.className = 'text-3xl font-black text-emerald-400';
            this.iconTemp.className = 'fa-solid fa-temperature-empty text-3xl text-emerald-500';
        } else if (this.state.temperature < 65) {
            this.elTemp.className = 'text-3xl font-black text-amber-400';
            this.iconTemp.className = 'fa-solid fa-temperature-half text-3xl text-amber-500';
        } else {
            this.elTemp.className = 'text-3xl font-black text-rose-500 animate-pulse';
            this.iconTemp.className = 'fa-solid fa-temperature-full text-3xl text-rose-500';
        }
        
        // EMI decay
        if(this.state.emiLevel > 0) {
            this.state.emiLevel -= 5;
            if(this.state.emiLevel < 0) this.state.emiLevel = 0;
            this.elEmi.className = 'text-3xl font-black text-amber-400';
            this.container.classList.add('animate-pulse');
        } else {
            this.elEmi.className = 'text-3xl font-black text-slate-400';
            this.container.classList.remove('animate-pulse');
        }
        
        this.renderServers();
    }
    
    startEngine() {
        this.state.intervalId = setInterval(() => {
            
            // Server physics update
            this.state.servers.forEach(srv => {
                if (srv.status === 'destroyed') return;
                
                // Temp goes towards room temp, plus internal heat
                const targetTemp = this.state.temperature + (srv.load * 0.1);
                srv.temp += (targetTemp - srv.temp) * 0.1;
                
                // Overheat logic (Thermal Shutdown threshold around 80C inside server)
                if (srv.temp > 85 && srv.status === 'online') {
                    srv.status = 'warning'; // Thermal throttle
                }
                
                // Hardware destruction thresholds
                // Heat destruction
                if (srv.temp > 120) {
                    srv.status = 'destroyed';
                }
                
                // Water destruction (short circuit)
                if (this.state.waterLevel > 10) {
                    srv.status = 'destroyed';
                }
                
                // EMI data corruption (simulated as crash here)
                if (this.state.emiLevel > 80 && Math.random() > 0.5) {
                    srv.status = 'destroyed';
                }
            });
            
            this.updateUI();
        }, 200);
    }
    
    repair() {
        this.state.temperature = 22;
        this.sliderTemp.value = 22;
        this.state.emiLevel = 0;
        this.state.waterLevel = 0;
        
        this.state.servers.forEach(srv => {
            srv.status = 'online';
            srv.temp = 35;
        });
        
        this.updateUI();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sim-container-16-2')) {
        new PhysicalThreatsSim('sim-container-16-2');
    }
});
