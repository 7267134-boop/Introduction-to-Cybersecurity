/**
 * Deep Simulation: DoS, DDoS, and DRDoS (Denial of Service)
 * Module: sim_6_1_dos.js
 */

const DoSSimConfig = {
    containerId: 'deep-sim-dos-container',
    version: '1.0.0'
};

const INLINE_STYLES_DOS = `
    .dos-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 700px; overflow: hidden; }
    
    .dos-arena { flex: 1; position: relative; background: radial-gradient(circle at center, #1e293b 0%, #0f172a 100%); border-radius: 1rem; border: 1px solid #334155; overflow: hidden; }
    
    .dos-server { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 100px; height: 120px; background: #1e293b; border: 4px solid #3b82f6; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 20; box-shadow: 0 0 30px rgba(59,130,246,0.5); transition: all 0.3s; }
    .dos-server i { font-size: 3rem; color: #3b82f6; }
    .dos-server .cpu-bar { width: 80%; height: 10px; background: #0f172a; border-radius: 5px; margin-top: 10px; overflow: hidden; border: 1px solid #334155; }
    .dos-server .cpu-fill { height: 100%; background: #10b981; width: 5%; transition: width 0.2s, background 0.2s; }
    
    .dos-server.overloaded { border-color: #ef4444; box-shadow: 0 0 50px rgba(239,68,68,0.8); animation: shake 0.5s infinite; }
    .dos-server.overloaded i { color: #ef4444; }
    .dos-server.overloaded .cpu-fill { background: #ef4444; width: 100%; }

    @keyframes shake { 0% { transform: translate(-50%, -50%) rotate(0deg); } 25% { transform: translate(-52%, -50%) rotate(-2deg); } 50% { transform: translate(-50%, -50%) rotate(0deg); } 75% { transform: translate(-48%, -50%) rotate(2deg); } 100% { transform: translate(-50%, -50%) rotate(0deg); } }

    .dos-attacker { position: absolute; z-index: 10; font-size: 2rem; }
    .dos-attacker.master { color: #ef4444; text-shadow: 0 0 10px #ef4444; }
    .dos-attacker.bot { color: #f59e0b; font-size: 1.5rem; opacity: 0; transition: opacity 0.5s; }
    .dos-attacker.reflector { color: #a855f7; font-size: 1.5rem; opacity: 0; transition: opacity 0.5s; }

    .dos-pkt { position: absolute; font-size: 1.2rem; color: #ef4444; z-index: 15; pointer-events: none; }
    
    .dos-log { font-family: monospace; font-size: 0.8rem; background: #020617; border: 1px solid #334155; padding: 1rem; border-radius: 0.5rem; height: 120px; overflow-y: auto; }
`;

class DeepDoSSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            mode: 'dos', // dos, ddos, drdos
            cpu: 5,
            intervalId: null,
            animFrame: null
        };
        this.particles = [];
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_DOS;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="dos-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-bomb text-red-500"></i> מתקפות מניעת שירות (DoS, DDoS, DRDoS)</h2>
                <p class="text-slate-400 mb-6 text-sm">המטרה אינה לגנוב מידע, אלא להקריס את השרת או לסתום את רוחב הפס כך שמשתמשים לגיטימיים לא יוכלו לקבל שירות.</p>

                <div class="flex gap-4 mb-4">
                    <button class="dos-tab-btn flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg shadow-lg" data-type="dos">1. DoS (תוקף בודד)</button>
                    <button class="dos-tab-btn flex-1 bg-slate-700 text-slate-300 font-bold py-2 rounded-lg" data-type="ddos">2. DDoS (רשת בוטים)</button>
                    <button class="dos-tab-btn flex-1 bg-slate-700 text-slate-300 font-bold py-2 rounded-lg" data-type="drdos">3. DRDoS (הגברה והשתקפות)</button>
                </div>

                <div class="dos-arena" id="dos-arena">
                    
                    <div class="dos-server" id="dos-server">
                        <i class="fas fa-server"></i>
                        <div class="text-xs font-bold text-white mt-1">Target</div>
                        <div class="cpu-bar"><div class="cpu-fill" id="srv-cpu"></div></div>
                    </div>

                    <!-- Attacker (Master) -->
                    <div class="dos-attacker master" id="atk-master" style="top: 20px; left: 20px;">
                        <i class="fas fa-user-ninja"></i>
                        <div class="text-[10px] text-center font-bold">Hacker</div>
                    </div>

                    <!-- Bots (For DDoS) -->
                    ${this.generateNodes('bot', 12)}
                    
                    <!-- Reflectors (For DRDoS - e.g. DNS servers) -->
                    ${this.generateNodes('reflector', 6)}

                </div>

                <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="col-span-1 flex flex-col justify-center">
                        <button class="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl shadow-lg" id="btn-fire">
                            <i class="fas fa-fire"></i> התחל מתקפה!
                        </button>
                        <button class="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 rounded-xl mt-2 hidden" id="btn-stop">
                            <i class="fas fa-stop"></i> עצור
                        </button>
                    </div>
                    
                    <div class="col-span-2 dos-log" id="dos-log">
                        בחר סוג מתקפה ולחץ התחל.
                    </div>
                </div>

            </div>
        `;
    }

    generateNodes(type, count) {
        let html = '';
        for(let i=0; i<count; i++) {
            // Position randomly around the edges
            const angle = (i / count) * Math.PI * 2;
            const rx = 40 + 40 * Math.cos(angle); // 0-80%
            const ry = 40 + 40 * Math.sin(angle); // 0-80%
            
            const icon = type === 'bot' ? 'fa-desktop' : 'fa-server';
            const lbl = type === 'bot' ? 'Zombie' : 'DNS/NTP';

            html += `
                <div class="dos-attacker ${type}" id="${type}-${i}" style="left: ${rx}%; top: ${ry}%;">
                    <i class="fas ${icon}"></i>
                    <div class="text-[8px] text-center font-bold">${lbl}</div>
                </div>
            `;
        }
        return html;
    }

    bindEvents() {
        document.querySelectorAll('.dos-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.stopAttack();
                
                document.querySelectorAll('.dos-tab-btn').forEach(b => {
                    b.className = 'dos-tab-btn flex-1 bg-slate-700 text-slate-300 font-bold py-2 rounded-lg';
                });
                
                const type = e.currentTarget.dataset.type;
                this.state.mode = type;
                e.currentTarget.className = 'dos-tab-btn flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg shadow-lg';
                
                // Toggle visibility
                document.querySelectorAll('.bot').forEach(el => el.style.opacity = (type === 'ddos' ? '1' : '0'));
                document.querySelectorAll('.reflector').forEach(el => el.style.opacity = (type === 'drdos' ? '1' : '0'));
                
                if(type === 'dos') this.log('DoS (Denial of Service): תוקף ממחשב יחיד. קל יחסית לחסימה על ידי חומת אש (חסימת ה-IP של התוקף).', 'info');
                if(type === 'ddos') this.log('DDoS (Distributed DoS): שימוש ברשת של אלפי מחשבים נגועים (Botnet). קשה מאוד לחסום כי התעבורה מגיעה מכל העולם.', 'warn');
                if(type === 'drdos') this.log('DRDoS (Distributed Reflected DoS): התוקף שולח בקשות מזויפות לשרתים לגיטימיים (כמו DNS), והם עונים בתשובה ענקית (Amplification) לשרת המותקף.', 'err');
            });
        });

        document.getElementById('btn-fire').addEventListener('click', () => {
            document.getElementById('btn-fire').classList.add('hidden');
            document.getElementById('btn-stop').classList.remove('hidden');
            this.startAttack();
        });

        document.getElementById('btn-stop').addEventListener('click', () => {
            document.getElementById('btn-fire').classList.remove('hidden');
            document.getElementById('btn-stop').classList.add('hidden');
            this.stopAttack();
        });
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', warn: 'text-amber-400', err: 'text-rose-400', sys: 'text-slate-400' };
        const el = document.getElementById('dos-log');
        el.innerHTML += `<div class="${colors[type]}">${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    startAttack() {
        this.state.cpu = 5;
        this.updateCPU();
        
        const arena = document.getElementById('dos-arena');
        const srv = document.getElementById('dos-server');
        const srvRect = srv.getBoundingClientRect();
        const aRect = arena.getBoundingClientRect();
        
        const targetX = (srvRect.left - aRect.left) + srvRect.width/2;
        const targetY = (srvRect.top - aRect.top) + srvRect.height/2;

        const master = document.getElementById('atk-master');
        const mRect = master.getBoundingClientRect();
        const mx = (mRect.left - aRect.left) + mRect.width/2;
        const my = (mRect.top - aRect.top) + mRect.height/2;

        let spawnRate = 200; // ms
        if (this.state.mode === 'ddos') spawnRate = 20;
        if (this.state.mode === 'drdos') spawnRate = 50;

        this.state.intervalId = setInterval(() => {
            
            if (this.state.mode === 'dos') {
                this.spawnParticle(mx, my, targetX, targetY, '<i class="fas fa-bolt"></i>', '#ef4444');
                this.state.cpu += 2;
            } 
            else if (this.state.mode === 'ddos') {
                // Random bot
                const bots = document.querySelectorAll('.bot');
                const b = bots[Math.floor(Math.random() * bots.length)];
                const bR = b.getBoundingClientRect();
                this.spawnParticle((bR.left - aRect.left) + bR.width/2, (bR.top - aRect.top) + bR.height/2, targetX, targetY, '<i class="fas fa-bug"></i>', '#f59e0b');
                this.state.cpu += 0.5;
            }
            else if (this.state.mode === 'drdos') {
                // Master to reflector (Spoofed)
                const refs = document.querySelectorAll('.reflector');
                const r = refs[Math.floor(Math.random() * refs.length)];
                const rR = r.getBoundingClientRect();
                const rx = (rR.left - aRect.left) + rR.width/2;
                const ry = (rR.top - aRect.top) + rR.height/2;
                
                // Small request
                this.spawnParticle(mx, my, rx, ry, '<i class="fas fa-question text-xs"></i>', '#a855f7', 0.5, () => {
                    // Reflector to Target (Amplified)
                    this.spawnParticle(rx, ry, targetX, targetY, '<i class="fas fa-bomb text-3xl"></i>', '#ef4444', 1.5);
                    this.state.cpu += 3;
                    this.updateCPU();
                });
            }

            this.updateCPU();

        }, spawnRate);
        
        if (this.state.mode === 'dos') this.log('מתקפת DoS החלה. השרת מתמודד סביר בגלל שמדובר בחיבור בודד.', 'warn');
        if (this.state.mode === 'ddos') this.log('מתקפת DDoS החלה! אלפי בוטים שולחים חבילות קטנות (למשל SYN Flood) בו זמנית. משאבי השרת נגמרים במהירות!', 'err');
        if (this.state.mode === 'drdos') this.log('מתקפת DRDoS החלה! התוקף מבקש "מידע" משרתי DNS פגיעים, ומזייף (Spoof) את כתובת החזרה כך שתצביע לשרת שלנו. שרתי ה-DNS עונים לשרת שלנו בתשובות ענקיות (פי 50 מהבקשה המקורית!).', 'err');
    }

    spawnParticle(sx, sy, tx, ty, html, color, durationSec = 1, onComplete = null) {
        const p = document.createElement('div');
        p.className = 'dos-pkt';
        p.innerHTML = html;
        p.style.color = color;
        p.style.left = sx + 'px';
        p.style.top = sy + 'px';
        p.style.transition = `all ${durationSec}s linear`;
        
        document.getElementById('dos-arena').appendChild(p);

        setTimeout(() => {
            p.style.left = tx + 'px';
            p.style.top = ty + 'px';
        }, 20);

        setTimeout(() => {
            if(p.parentNode) p.remove();
            if(onComplete) onComplete();
        }, durationSec * 1000);
    }

    updateCPU() {
        if(this.state.cpu > 100) this.state.cpu = 100;
        document.getElementById('srv-cpu').style.width = this.state.cpu + '%';
        
        if (this.state.cpu >= 100) {
            document.getElementById('dos-server').classList.add('overloaded');
            if(!this.reportedCrash) {
                this.reportedCrash = true;
                this.log('<i class="fas fa-skull-crossbones"></i> השרת קרס! נגמרו משאבי ה-CPU/RAM/Bandwidth (Denial of Service).', 'err');
            }
        } else {
            document.getElementById('dos-server').classList.remove('overloaded');
            this.reportedCrash = false;
            
            if (this.state.cpu > 80 && !this.reportedHigh) {
                this.reportedHigh = true;
                this.log('אזהרה: עומס כבד על השרת, משתמשים מתחילים לחוות איטיות קשה.', 'warn');
            } else if (this.state.cpu < 80) {
                this.reportedHigh = false;
            }
        }
    }

    stopAttack() {
        if(this.state.intervalId) clearInterval(this.state.intervalId);
        this.log('המתקפה הופסקה. השרת מתאושש...', 'success');
        
        // Recover CPU gradually
        const recId = setInterval(() => {
            this.state.cpu -= 5;
            if (this.state.cpu <= 5) {
                this.state.cpu = 5;
                clearInterval(recId);
            }
            this.updateCPU();
        }, 100);
    }
}

window.DeepDoSSimulator = DeepDoSSimulator;
