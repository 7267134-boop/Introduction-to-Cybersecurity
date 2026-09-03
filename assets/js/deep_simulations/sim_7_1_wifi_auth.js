/**
 * Deep Simulation: Wi-Fi Security (WEP, WPA2, WPA3)
 * Module: sim_7_1_wifi_auth.js
 */

const WiFiSimConfig = {
    containerId: 'deep-sim-wifi-container',
    version: '1.0.0'
};

const INLINE_STYLES_WIFI = `
    .wifi-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .wifi-arena { flex: 1; position: relative; background: #020617; border-radius: 1rem; border: 1px solid #334155; overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    
    .wifi-node { display: flex; flex-direction: column; align-items: center; z-index: 10; position: absolute; }
    .wifi-icon { width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; border: 3px solid; background: #1e293b; box-shadow: 0 0 15px rgba(0,0,0,0.5); }
    
    #node-ap { left: 50%; top: 50%; transform: translate(-50%, -50%); }
    #node-client { right: 15%; top: 50%; transform: translateY(-50%); }
    #node-hacker { left: 15%; top: 50%; transform: translateY(-50%); }
    
    .i-ap { border-color: #10b981; color: #10b981; font-size: 2.5rem; width: 90px; height: 90px; position: relative; }
    .i-client { border-color: #3b82f6; color: #3b82f6; }
    .i-hac { border-color: #ef4444; color: #ef4444; }

    .wifi-waves { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); border-radius: 50%; border: 2px solid rgba(16, 185, 129, 0.5); opacity: 0; }
    
    @keyframes pulseWave { 0% { width: 90px; height: 90px; opacity: 1; } 100% { width: 600px; height: 600px; opacity: 0; border-width: 1px; } }

    .wifi-pkt { position: absolute; background: #334155; border: 1px solid #475569; padding: 0.5rem; border-radius: 0.5rem; font-family: monospace; font-size: 0.75rem; text-align: left; direction: ltr; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); opacity: 0; transition: all 1s ease-in-out; z-index: 15; color: #e2e8f0; white-space: nowrap; }

    .hacker-term { background: #000; color: #10b981; font-family: monospace; font-size: 0.75rem; padding: 10px; border-radius: 4px; border: 1px solid #334155; height: 150px; overflow-y: auto; direction: ltr; text-align: left; }
`;

class DeepWiFiSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = { mode: 'wep', isAnimating: false, waveInterval: null };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.updateMode();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_WIFI;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="wifi-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-wifi text-emerald-500"></i> אבטחת רשתות אלחוטיות (WEP/WPA2/WPA3)</h2>
                <p class="text-slate-400 mb-6 text-sm">ברשת אלחוטית, המידע משודר באוויר (Broadcast). כל אחד יכול להאזין. לכן, ההצפנה ואימות הסיסמה הם קריטיים.</p>

                <div class="flex gap-4 mb-4">
                    <button class="wifi-tab-btn flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-lg shadow-lg" data-type="wep">WEP (חלש)</button>
                    <button class="wifi-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="wpa2">WPA2 (סטנדרט)</button>
                    <button class="wifi-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="wpa3">WPA3 (מתקדם)</button>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                    
                    <div class="col-span-2 wifi-arena" id="wifi-arena">
                        
                        <div id="waves-container"></div>

                        <!-- AP -->
                        <div class="wifi-node" id="node-ap">
                            <div class="wifi-icon i-ap"><i class="fas fa-broadcast-tower"></i></div>
                            <span class="text-xs font-bold text-emerald-400 mt-2">Router / AP</span>
                        </div>

                        <!-- Client -->
                        <div class="wifi-node" id="node-client">
                            <div class="wifi-icon i-client"><i class="fas fa-mobile-alt"></i></div>
                            <span class="text-xs font-bold text-blue-400 mt-2">Client (Alice)</span>
                        </div>

                        <!-- Hacker -->
                        <div class="wifi-node" id="node-hacker">
                            <div class="wifi-icon i-hac"><i class="fas fa-user-ninja"></i></div>
                            <span class="text-xs font-bold text-red-400 mt-2">Hacker (Eve)</span>
                        </div>

                        <div id="wifi-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>
                    </div>

                    <!-- Side Panel -->
                    <div class="col-span-1 flex flex-col gap-4">
                        <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300" id="wifi-info"></div>
                        
                        <button class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg w-full" id="btn-wifi-run">
                            <i class="fas fa-play"></i> הפעל סימולציית תקיפה
                        </button>
                        
                        <div class="hacker-term mt-auto" id="hacker-term">
                            root@kali:~# aircrack-ng <br>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    startWaves() {
        if(this.state.waveInterval) return;
        const cont = document.getElementById('waves-container');
        this.state.waveInterval = setInterval(() => {
            const wave = document.createElement('div');
            wave.className = 'wifi-waves';
            wave.style.animation = 'pulseWave 2s linear';
            cont.appendChild(wave);
            setTimeout(() => { if(wave.parentNode) wave.remove() }, 2000);
        }, 800);
    }

    stopWaves() {
        if(this.state.waveInterval) {
            clearInterval(this.state.waveInterval);
            this.state.waveInterval = null;
        }
    }

    bindEvents() {
        document.querySelectorAll('.wifi-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(this.state.isAnimating) return;
                
                document.querySelectorAll('.wifi-tab-btn').forEach(b => {
                    b.classList.remove('bg-red-600', 'bg-blue-600', 'bg-emerald-600', 'text-white', 'shadow-lg');
                    b.classList.add('bg-slate-700', 'text-slate-300');
                });
                
                const type = e.currentTarget.dataset.type;
                this.state.mode = type;
                
                let colorClass = 'bg-red-600';
                if(type === 'wpa2') colorClass = 'bg-blue-600';
                if(type === 'wpa3') colorClass = 'bg-emerald-600';
                
                e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                e.currentTarget.classList.add(colorClass, 'text-white', 'shadow-lg');
                
                this.updateMode();
            });
        });

        document.getElementById('btn-wifi-run').addEventListener('click', () => this.runAttack());
    }

    updateMode() {
        const info = document.getElementById('wifi-info');
        const term = document.getElementById('hacker-term');
        term.innerHTML = 'root@kali:~# aircrack-ng <br>';

        if(this.state.mode === 'wep') {
            info.innerHTML = `
                <h4 class="font-bold text-red-400 mb-2">WEP (Wired Equivalent Privacy)</h4>
                <p>הפרוטוקול הראשון. מבוסס על מפתח סטטי ווקטור אתחול (IV) קצר מאוד (24 ביט).<br>
                <b class="text-rose-400">החולשה:</b> ה-IV חוזר על עצמו במהירות. מספיק להאזין ל-100,000 חבילות כדי לחשב את הסיסמה בתוך <b>שניות בודדות</b>.</p>
            `;
        } else if(this.state.mode === 'wpa2') {
            info.innerHTML = `
                <h4 class="font-bold text-blue-400 mb-2">WPA2 (Wi-Fi Protected Access II)</h4>
                <p>מצפין בעזרת חומרת AES חזקה. הבעיה היא ב<b>לחיצת היד (4-Way Handshake)</b>.<br>
                <b class="text-amber-400">החולשה:</b> התוקף יכול להקליט את לחיצת היד כשהלקוח מתחבר, ולקחת את ההקלטה הביתה לביצוע Brute Force מול מילון סיסמאות (Offline Attack).</p>
            `;
        } else if(this.state.mode === 'wpa3') {
            info.innerHTML = `
                <h4 class="font-bold text-emerald-400 mb-2">WPA3 (SAE)</h4>
                <p>משתמש במנגנון Simultaneous Authentication of Equals.<br>
                <b class="text-emerald-400">היתרון:</b> אין יותר לחיצת יד שניתן לפצח ב-Offline. כל ניסיון ניחוש סיסמה מחייב פנייה חיה לראוטר, מה שהופך Brute Force לבלתי אפשרי מעשית. בנוסף מגן על התעבורה גם ברשתות ציבוריות פתוחות (OWE).</p>
            `;
        }
    }

    logTerm(msg) {
        const el = document.getElementById('hacker-term');
        el.innerHTML += `<div>${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    createMsg(text, startNode, endNode, delay = 0) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const cont = document.getElementById('wifi-msg-container');
                const arena = document.getElementById('wifi-arena');
                
                const aRect = arena.getBoundingClientRect();
                const sRect = document.getElementById(startNode).getBoundingClientRect();
                const eRect = document.getElementById(endNode).getBoundingClientRect();
                
                const sx = (sRect.left - aRect.left) + sRect.width/2;
                const sy = (sRect.top - aRect.top) + sRect.height/2;
                const ex = (eRect.left - aRect.left) + eRect.width/2;
                const ey = (eRect.top - aRect.top) + eRect.height/2;

                const msg = document.createElement('div');
                msg.className = 'wifi-pkt';
                msg.style.borderColor = '#10b981';
                msg.innerHTML = text;
                msg.style.left = sx + 'px';
                msg.style.top = sy + 'px';
                cont.appendChild(msg);

                setTimeout(() => msg.style.opacity = '1', 50);
                setTimeout(() => { msg.style.left = ex + 'px'; msg.style.top = ey + 'px'; }, 100);

                setTimeout(() => {
                    msg.style.opacity = '0';
                    setTimeout(() => { if(msg.parentNode) msg.remove(); resolve(); }, 500);
                }, 1000);
            }, delay);
        });
    }

    async runAttack() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        document.getElementById('btn-wifi-run').disabled = true;
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const term = document.getElementById('hacker-term');
        term.innerHTML = 'root@kali:~# aircrack-ng <br>';
        
        this.startWaves();

        if (this.state.mode === 'wep') {
            this.logTerm('> airodump-ng wlan0');
            this.logTerm('Capturing IVs... please wait');
            
            // Generate lots of packets
            for(let i=0; i<5; i++) {
                this.createMsg('Data + IV', 'node-client', 'node-ap');
                await sleep(400);
                this.logTerm(`Captured ${10000 * (i+1)} IVs...`);
            }
            
            this.logTerm('> aircrack-ng capture.cap');
            await sleep(1000);
            this.logTerm('<span class="text-white bg-red-600 px-1">KEY FOUND! [ AA:BB:CC:DD:EE ]</span>');
            this.logTerm('Network decrypted in 5 seconds.');

        } else if (this.state.mode === 'wpa2') {
            this.logTerm('> airodump-ng wlan0 (Waiting for Handshake)');
            await sleep(1000);
            
            this.logTerm('> aireplay-ng --deauth (Kicking client)');
            await this.createMsg('DEAUTH (Spoofed)', 'node-hacker', 'node-client');
            
            this.logTerm('Client reconnecting...');
            
            const p1 = this.createMsg('Message 1', 'node-ap', 'node-client');
            const p2 = this.createMsg('Message 2', 'node-client', 'node-ap', 800);
            const p3 = this.createMsg('Message 3', 'node-ap', 'node-client', 1600);
            const p4 = this.createMsg('Message 4', 'node-client', 'node-ap', 2400);
            
            await Promise.all([p1, p2, p3, p4]);
            
            this.logTerm('<span class="text-white bg-green-600 px-1">WPA HANDSHAKE CAPTURED</span>');
            this.logTerm('Going offline for Brute Force...');
            await sleep(1000);
            this.logTerm('> hashcat -m 2500 handshake.hccapx rockyou.txt');
            await sleep(1500);
            this.logTerm('<span class="text-white bg-red-600 px-1">PASSWORD FOUND: "qwerty1234"</span>');
            
        } else if (this.state.mode === 'wpa3') {
            this.logTerm('> airodump-ng wlan0');
            this.logTerm('Attempting offline dictionary attack...');
            await sleep(1000);
            this.logTerm('<span class="text-red-500">ERROR: WPA3/SAE does not export offline crackable handshakes.</span>');
            await sleep(1000);
            
            this.logTerm('> Attempting online brute force...');
            this.createMsg('Auth Attempt', 'node-hacker', 'node-ap');
            await sleep(1000);
            this.createMsg('Auth Attempt', 'node-hacker', 'node-ap');
            await sleep(1000);
            
            this.logTerm('<span class="text-red-500">AP BLOCKED MAC. Brute force failed.</span>');
            this.logTerm('<span class="text-white bg-emerald-600 px-1">WPA3 Secure.</span>');
        }

        this.stopWaves();
        document.getElementById('btn-wifi-run').disabled = false;
        this.state.isAnimating = false;
    }
}

window.DeepWiFiSimulator = DeepWiFiSimulator;
