/**
 * Deep Simulation: IoT Security & Mirai Botnet
 * Module: sim_7_3_iot.js
 */

const IoTSimConfig = {
    containerId: 'deep-sim-iot-container',
    version: '1.0.0'
};

const INLINE_STYLES_IOT = `
    .iot-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .iot-arena { flex: 1; position: relative; background: #020617; border-radius: 1rem; border: 1px solid #334155; overflow: hidden; padding: 2rem; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: center; }
    
    .iot-device { width: 60px; height: 60px; background: #1e293b; border: 2px solid #3b82f6; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; transition: all 0.5s; box-shadow: 0 0 10px rgba(59,130,246,0.3); }
    .iot-device i { font-size: 1.5rem; color: #3b82f6; transition: color 0.5s; }
    .iot-device .lbl { font-size: 0.5rem; font-weight: bold; margin-top: 5px; color: #94a3b8; }
    
    .iot-device.infected { border-color: #ef4444; background: rgba(239, 68, 68, 0.2); box-shadow: 0 0 15px rgba(239,68,68,0.8); }
    .iot-device.infected i { color: #ef4444; }
    
    .iot-device.patched { border-color: #10b981; background: rgba(16, 185, 129, 0.2); box-shadow: 0 0 15px rgba(16,185,129,0.5); }
    .iot-device.patched i { color: #10b981; }

    .iot-c2 { position: absolute; top: 20px; left: 50%; transform: translateX(-50%); width: 80px; height: 80px; background: #0f172a; border: 3px solid #ef4444; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 20; box-shadow: 0 0 20px rgba(239,68,68,0.5); opacity: 0; pointer-events: none; transition: opacity 1s; }
    .iot-c2 i { font-size: 2rem; color: #ef4444; }
    .iot-c2 .lbl { font-size: 0.6rem; font-weight: bold; color: white; margin-top: 2px; }

    .iot-target { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); width: 80px; height: 80px; background: #0f172a; border: 3px solid #3b82f6; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 20; opacity: 0; pointer-events: none; transition: all 1s; }
    .iot-target i { font-size: 2rem; color: #3b82f6; }
    .iot-target .lbl { font-size: 0.6rem; font-weight: bold; color: white; margin-top: 2px; }
    
    .iot-target.down { border-color: #ef4444; animation: shake 0.5s infinite; }
    .iot-target.down i { color: #ef4444; }

    .iot-beam { position: absolute; width: 2px; background: #ef4444; transform-origin: top center; opacity: 0.7; z-index: 15; pointer-events: none; }

    .iot-stat-box { display: flex; gap: 1rem; margin-bottom: 1rem; }
    .iot-stat { flex: 1; background: #1e293b; border: 1px solid #334155; padding: 10px; border-radius: 8px; text-align: center; font-weight: bold; }
    .stat-val { font-size: 1.5rem; font-family: monospace; }
`;

class DeepIoTSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.devices = [];
        this.state = { infected: 0, total: 30, isAttacking: false, step: 0 };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.populateDevices();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_IOT;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="iot-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-lightbulb text-yellow-500"></i> אבטחת IoT ורשתות בוטים (Mirai)</h2>
                <p class="text-slate-400 mb-6 text-sm">מכשירי IoT (מצלמות אבטחה, נתבים ביתיים, נורות חכמות) סובלים לרוב מאבטחה ירודה וסיסמאות ברירת מחדל. נוזקות כמו Mirai סורקות את הרשת ומדביקות אותם אוטומטית כדי לייצר רשת תקיפה (Botnet) ענקית.</p>

                <div class="iot-stat-box">
                    <div class="iot-stat text-blue-400">
                        <div class="text-xs text-slate-400">Total Devices</div>
                        <div class="stat-val" id="stat-total">30</div>
                    </div>
                    <div class="iot-stat text-red-500">
                        <div class="text-xs text-slate-400">Infected (Bots)</div>
                        <div class="stat-val" id="stat-inf">0</div>
                    </div>
                    <div class="iot-stat text-emerald-500">
                        <div class="text-xs text-slate-400">Patched (Safe)</div>
                        <div class="stat-val" id="stat-safe">0</div>
                    </div>
                </div>

                <div class="iot-arena" id="iot-arena">
                    <!-- Devices injected here -->
                    
                    <!-- Command & Control -->
                    <div class="iot-c2" id="iot-c2">
                        <i class="fas fa-skull"></i>
                        <span class="lbl">C2 Server</span>
                    </div>

                    <!-- Target Server -->
                    <div class="iot-target" id="iot-target">
                        <i class="fas fa-server"></i>
                        <span class="lbl">Victim Site</span>
                    </div>
                </div>

                <div class="mt-4 flex gap-4">
                    <button class="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg" id="btn-mirai">
                        <i class="fas fa-virus"></i> שחרר את נוזקת Mirai
                    </button>
                    <button class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg" id="btn-patch">
                        <i class="fas fa-shield-alt"></i> עדכן קושחה ושנה סיסמאות
                    </button>
                    <button class="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg hidden" id="btn-ddos">
                        <i class="fas fa-fire"></i> תקוף (DDoS)
                    </button>
                </div>

            </div>
        `;
    }

    populateDevices() {
        const arena = document.getElementById('iot-arena');
        const icons = ['fa-camera', 'fa-lightbulb', 'fa-tv', 'fa-network-wired', 'fa-thermometer-half'];
        const labels = ['IP Cam', 'Smart Bulb', 'Smart TV', 'Home Router', 'Thermostat'];
        
        for(let i=0; i<this.state.total; i++) {
            const idx = Math.floor(Math.random() * icons.length);
            const dev = document.createElement('div');
            dev.className = 'iot-device';
            dev.id = `iot-d-${i}`;
            // 70% chance of default password (vulnerable)
            const isVuln = Math.random() < 0.7;
            dev.dataset.vuln = isVuln;
            
            dev.innerHTML = `
                <i class="fas ${icons[idx]}"></i>
                <span class="lbl">${labels[idx]}</span>
            `;
            arena.appendChild(dev);
            this.devices.push(dev);
        }
    }

    bindEvents() {
        document.getElementById('btn-mirai').addEventListener('click', (e) => {
            e.currentTarget.disabled = true;
            this.spreadMalware();
        });
        
        document.getElementById('btn-patch').addEventListener('click', () => {
            this.patchDevices();
        });

        document.getElementById('btn-ddos').addEventListener('click', (e) => {
            e.currentTarget.disabled = true;
            this.launchDDoS();
        });
    }

    async spreadMalware() {
        document.getElementById('iot-c2').style.opacity = '1';
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        // Pick random first infected
        const vulns = this.devices.filter(d => d.dataset.vuln === 'true' && !d.classList.contains('patched'));
        if(vulns.length === 0) return;

        let queue = [vulns[0]];
        let infectedCount = 0;

        while(queue.length > 0) {
            const current = queue.shift();
            if(!current.classList.contains('infected') && !current.classList.contains('patched')) {
                current.classList.add('infected');
                infectedCount++;
                document.getElementById('stat-inf').innerText = infectedCount;
                
                // Worm behavior: find 2 more
                const uninf = vulns.filter(d => !d.classList.contains('infected') && !d.classList.contains('patched'));
                // shuffle
                uninf.sort(() => 0.5 - Math.random());
                if(uninf.length > 0) queue.push(uninf[0]);
                if(uninf.length > 1) queue.push(uninf[1]);
            }
            await sleep(200);
        }

        this.state.infected = infectedCount;
        if(infectedCount > 0) {
            document.getElementById('btn-ddos').classList.remove('hidden');
        }
    }

    patchDevices() {
        let patched = parseInt(document.getElementById('stat-safe').innerText);
        this.devices.forEach(d => {
            if(!d.classList.contains('infected') && !d.classList.contains('patched')) {
                d.classList.add('patched');
                d.dataset.vuln = 'false';
                patched++;
            }
        });
        document.getElementById('stat-safe').innerText = patched;
    }

    async launchDDoS() {
        if(this.state.infected === 0) return;
        
        const c2 = document.getElementById('iot-c2');
        const target = document.getElementById('iot-target');
        target.style.opacity = '1';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        // Flash C2
        c2.style.boxShadow = '0 0 40px rgba(239,68,68,1)';
        await sleep(500);

        // Bots attack target
        const infNodes = document.querySelectorAll('.iot-device.infected');
        const arena = document.getElementById('iot-arena');
        const aRect = arena.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const tx = (tRect.left - aRect.left) + tRect.width/2;
        const ty = (tRect.top - aRect.top) + tRect.height/2;

        infNodes.forEach(n => {
            const nRect = n.getBoundingClientRect();
            const nx = (nRect.left - aRect.left) + nRect.width/2;
            const ny = (nRect.top - aRect.top) + nRect.height/2;
            
            const dx = tx - nx;
            const dy = ty - ny;
            const len = Math.sqrt(dx*dx + dy*dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;

            const beam = document.createElement('div');
            beam.className = 'iot-beam';
            beam.style.height = len + 'px';
            beam.style.left = nx + 'px';
            beam.style.top = ny + 'px';
            beam.style.transform = `rotate(${angle - 90}deg)`; // -90 because height is Y axis
            
            arena.appendChild(beam);
        });

        await sleep(1000);
        target.classList.add('down');
    }
}

window.DeepIoTSimulator = DeepIoTSimulator;
