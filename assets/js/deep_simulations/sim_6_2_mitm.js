/**
 * Deep Simulation: Man-in-the-Middle (MitM) & DNS Spoofing
 * Module: sim_6_2_mitm.js
 */

const MitMSimConfig = {
    containerId: 'deep-sim-mitm-container',
    version: '1.0.0'
};

const INLINE_STYLES_MITM = `
    .mitm-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .mitm-net { display: flex; align-items: center; justify-content: space-between; position: relative; padding: 2rem 4rem; background: rgba(15,23,42,0.8); border: 1px solid #334155; border-radius: 1rem; margin-top: 4rem; height: 300px; }
    
    .mitm-node { display: flex; flex-direction: column; align-items: center; z-index: 10; position: absolute; }
    .mitm-icon { width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; border: 3px solid; background: #1e293b; box-shadow: 0 0 15px rgba(0,0,0,0.5); }
    
    #node-victim { left: 10%; top: 50%; transform: translateY(-50%); }
    #node-dns { right: 10%; top: 15%; }
    #node-bank { right: 10%; bottom: 15%; }
    #node-hacker { left: 50%; top: 50%; transform: translate(-50%, -50%); transition: all 1s ease-in-out; }
    
    .i-vic { border-color: #3b82f6; color: #3b82f6; }
    .i-dns { border-color: #f59e0b; color: #f59e0b; }
    .i-bank { border-color: #10b981; color: #10b981; }
    .i-hac { border-color: #ef4444; color: #ef4444; }

    .browser-view { position: absolute; top: -60px; left: -20px; width: 160px; background: white; border: 2px solid #334155; border-radius: 4px; overflow: hidden; color: #000; direction: ltr; font-family: sans-serif; z-index: 20; box-shadow: 0 10px 25px rgba(0,0,0,0.5); opacity: 0; transition: opacity 0.5s; }
    .browser-hdr { background: #e2e8f0; border-bottom: 1px solid #cbd5e1; padding: 2px 4px; font-size: 0.6rem; display: flex; align-items: center; gap: 4px; }
    .browser-url { background: white; border: 1px solid #94a3b8; border-radius: 2px; flex: 1; padding: 1px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .browser-body { padding: 8px; text-align: center; font-size: 0.7rem; font-weight: bold; }
    
    .mitm-pkt { position: absolute; background: #334155; border: 1px solid #475569; padding: 0.5rem; border-radius: 0.5rem; font-family: monospace; font-size: 0.75rem; text-align: left; direction: ltr; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); opacity: 0; transition: all 1.5s ease-in-out; z-index: 15; color: #e2e8f0; white-space: nowrap; }

    .hacker-db { position: absolute; top: -50px; background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; border-radius: 4px; padding: 4px; font-family: monospace; font-size: 0.6rem; color: #ef4444; width: 120px; opacity: 0; transition: opacity 0.5s; }
`;

class DeepMitMSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = { isAnimating: false };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_MITM;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="mitm-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-mask text-red-500"></i> Man-in-the-Middle ו-DNS Spoofing</h2>
                <p class="text-slate-400 mb-6 text-sm">התוקף יושב באמצע ערוץ התקשורת ומצותת (או משנה) נתונים. נדגים זאת על ידי "הרעלת DNS", שבה התוקף גורם לקורבן לגלוש לאתר בנק מזויף מבלי שהקורבן יבחין בכך.</p>

                <div class="mitm-net" id="mitm-arena">
                    
                    <!-- Victim -->
                    <div class="mitm-node" id="node-victim">
                        <div class="browser-view" id="vic-browser">
                            <div class="browser-hdr">
                                <i class="fas fa-lock text-green-600" id="b-lock"></i>
                                <div class="browser-url" id="b-url">http://bank.com</div>
                            </div>
                            <div class="browser-body" id="b-body">Loading...</div>
                        </div>
                        <div class="mitm-icon i-vic"><i class="fas fa-desktop"></i></div>
                        <span class="text-xs font-bold text-blue-400 mt-2">קורבן (Alice)</span>
                    </div>

                    <!-- Hacker -->
                    <div class="mitm-node" id="node-hacker" style="opacity: 0.3;">
                        <div class="hacker-db" id="hac-db">
                            <b>Stolen Credentials:</b><br>
                            <span id="hac-creds">No data yet.</span>
                        </div>
                        <div class="mitm-icon i-hac"><i class="fas fa-user-ninja"></i></div>
                        <span class="text-xs font-bold text-red-400 mt-2">האקר (MitM)</span>
                        <div class="text-[10px] text-slate-400">IP: 6.6.6.6 (Fake Bank)</div>
                    </div>

                    <!-- DNS Server -->
                    <div class="mitm-node" id="node-dns">
                        <div class="mitm-icon i-dns"><i class="fas fa-book"></i></div>
                        <span class="text-xs font-bold text-yellow-500 mt-2">DNS Server</span>
                        <div class="text-[10px] text-slate-400">bank.com -> 8.8.8.8</div>
                    </div>

                    <!-- Bank Server -->
                    <div class="mitm-node" id="node-bank">
                        <div class="mitm-icon i-bank"><i class="fas fa-university"></i></div>
                        <span class="text-xs font-bold text-emerald-400 mt-2">הבנק האמיתי</span>
                        <div class="text-[10px] text-slate-400">IP: 8.8.8.8</div>
                    </div>

                    <div id="mitm-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>
                </div>

                <!-- Controls -->
                <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <button class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg" id="btn-mitm-legit">
                        <i class="fas fa-shield-alt"></i> הדגם גלישה תקינה
                    </button>
                    <button class="bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl shadow-lg" id="btn-mitm-attack">
                        <i class="fas fa-skull"></i> הדגם מתקפת DNS Spoofing
                    </button>
                </div>
                
                <div class="mt-4 text-sm text-slate-300 font-bold" id="mitm-log"></div>

            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-mitm-legit').addEventListener('click', () => this.runSimulation('legit'));
        document.getElementById('btn-mitm-attack').addEventListener('click', () => this.runSimulation('attack'));
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400' };
        document.getElementById('mitm-log').innerHTML = `<span class="${colors[type]}">${msg}</span>`;
    }

    createMsg(text, startNode, endNode, colorBorder) {
        return new Promise((resolve) => {
            const cont = document.getElementById('mitm-msg-container');
            const arena = document.getElementById('mitm-arena');
            
            const aRect = arena.getBoundingClientRect();
            const sRect = document.getElementById(startNode).getBoundingClientRect();
            const eRect = document.getElementById(endNode).getBoundingClientRect();
            
            const sx = (sRect.left - aRect.left) + sRect.width/2;
            const sy = (sRect.top - aRect.top) + sRect.height/2;
            const ex = (eRect.left - aRect.left) + eRect.width/2;
            const ey = (eRect.top - aRect.top) + eRect.height/2;

            const msg = document.createElement('div');
            msg.className = 'mitm-pkt';
            msg.style.borderColor = colorBorder;
            msg.style.boxShadow = `0 0 10px ${colorBorder}`;
            msg.innerHTML = text;
            msg.style.left = sx + 'px';
            msg.style.top = sy + 'px';
            cont.appendChild(msg);

            setTimeout(() => msg.style.opacity = '1', 50);
            
            setTimeout(() => {
                msg.style.left = ex + 'px';
                msg.style.top = ey + 'px';
            }, 100);

            setTimeout(() => {
                msg.style.opacity = '0';
                setTimeout(() => { if(msg.parentNode) msg.remove(); resolve(); }, 500);
            }, 1600);
        });
    }

    async runSimulation(type) {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        
        // Reset UI
        document.getElementById('vic-browser').style.opacity = '0';
        document.getElementById('hac-db').style.opacity = '0';
        document.getElementById('hac-creds').innerText = 'No data yet.';
        document.getElementById('b-body').innerHTML = 'Loading...';
        
        if (type === 'legit') {
            document.getElementById('node-hacker').style.opacity = '0.1';
            document.getElementById('node-hacker').style.transform = 'translate(-50%, -100px)'; // move away
            
            this.log('אליס רוצה לגלוש ל-bank.com. הדפדפן שואל את שרת ה-DNS מהי כתובת ה-IP.', 'info');
            await this.createMsg('DNS Req: bank.com?', 'node-victim', 'node-dns', '#3b82f6');
            
            this.log('שרת ה-DNS מחזיר את הכתובת האמיתית: 8.8.8.8.', 'success');
            await this.createMsg('DNS Res: 8.8.8.8', 'node-dns', 'node-victim', '#10b981');
            
            this.log('הדפדפן פונה לכתובת 8.8.8.8 (הבנק האמיתי) ומבצע התחברות.', 'info');
            await this.createMsg('POST /login<br>User: alice', 'node-victim', 'node-bank', '#3b82f6');
            
            // Show browser
            const b = document.getElementById('vic-browser');
            b.style.opacity = '1';
            document.getElementById('b-lock').className = 'fas fa-lock text-green-600';
            document.getElementById('b-body').innerHTML = '<span style="color: green;">Bank Login Success</span>';
            
            this.log('החיבור הצליח בבטחה. ההאקר לא היה מעורב.', 'success');

        } else {
            // MitM Attack
            document.getElementById('node-hacker').style.opacity = '1';
            document.getElementById('node-hacker').style.transform = 'translate(-50%, -50%)'; // in the middle
            
            this.log('אליס שואלת את שרת ה-DNS. אך הפעם ההאקר מאזין.', 'info');
            
            // Req goes to DNS
            const p1 = this.createMsg('DNS Req: bank.com?', 'node-victim', 'node-dns', '#3b82f6');
            // But hacker answers FASTER
            await new Promise(r => setTimeout(r, 500));
            this.log('DNS Spoofing (Race Condition): ההאקר שולח תשובה מזויפת <b>לפני</b> שרת ה-DNS האמיתי!', 'err');
            const p2 = this.createMsg('Fake DNS Res:<br>bank.com = 6.6.6.6', 'node-hacker', 'node-victim', '#ef4444');
            
            await Promise.all([p1, p2]);
            
            this.log('אליס חושבת שהבנק יושב ב-6.6.6.6 (השרת של ההאקר). היא מזינה את פרטיה.', 'err');
            
            await this.createMsg('POST /login<br>User: alice<br>Pass: secret123', 'node-victim', 'node-hacker', '#ef4444');
            
            // Show hacker stole it
            document.getElementById('hac-db').style.opacity = '1';
            document.getElementById('hac-creds').innerText = 'alice / secret123';
            
            // Show fake browser
            const b = document.getElementById('vic-browser');
            b.style.opacity = '1';
            document.getElementById('b-lock').className = 'fas fa-unlock text-red-600'; // Fake site often lacks real TLS or uses homoglyphs
            document.getElementById('b-body').innerHTML = '<span style="color: red;">Fake Bank Site</span>';
            
            this.log('פישינג הושלם! ההאקר גנב את הסיסמה כי הוא ישב באמצע התקשורת.', 'err');
        }

        this.state.isAnimating = false;
    }
}

window.DeepMitMSimulator = DeepMitMSimulator;
