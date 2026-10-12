/**
 * Deep Simulation: Tor (The Onion Router)
 * Module: sim_8_2_tor.js
 */

const TorSimConfig = {
    containerId: 'deep-sim-tor-container',
    version: '1.0.0'
};

const INLINE_STYLES_TOR = `
    .tor-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 0; height: 460px; }
    
    .tor-net { display: flex; align-items: center; justify-content: space-between; position: relative; padding: 1rem 2rem; background: rgba(15,23,42,0.8); border: 1px solid #334155; border-radius: 1rem; margin-top: 0.5rem; height: 220px; }
    
    .tor-node { display: flex; flex-direction: column; align-items: center; z-index: 10; position: absolute; }
    .tor-icon { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; border: 2.5px solid; background: #1e293b; box-shadow: 0 0 10px rgba(0,0,0,0.5); position: relative; }
    
    #node-user { left: 8%; top: 50%; transform: translateY(-50%); }
    #node-guard { left: 28%; top: 15%; }
    #node-middle { left: 50%; top: 75%; }
    #node-exit { left: 72%; top: 25%; }
    #node-target { left: 92%; top: 50%; transform: translateY(-50%); }
    
    .i-user { border-color: #3b82f6; color: #3b82f6; }
    .i-relay { border-color: #8b5cf6; color: #8b5cf6; }
    .i-exit { border-color: #f59e0b; color: #f59e0b; }
    .i-target { border-color: #10b981; color: #10b981; }

    .tor-isp { position: absolute; top: -22px; left: 50%; transform: translateX(-50%); color: #ef4444; font-size: 1rem; }
    
    .tor-path { position: absolute; border: 2px dashed #475569; z-index: 5; opacity: 0; transition: opacity 0.5s; }

    .tor-pkt { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 20; opacity: 0; transition: all 1s linear; }
    
    .onion-layer { border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid; }
    
    /* Colors representing public keys / encryption layers */
    .enc-guard { border-color: #a78bfa; background: rgba(167, 139, 250, 0.2); padding: 5px; }
    .enc-middle { border-color: #818cf8; background: rgba(129, 140, 248, 0.2); padding: 5px; }
    .enc-exit { border-color: #fbbf24; background: rgba(251, 191, 36, 0.2); padding: 5px; }
    .enc-data { background: #10b981; color: white; padding: 3px; font-size: 0.5rem; font-weight: bold; border-radius: 4px; border: none; }

    .tor-log-container { background: #020617; border: 1px solid #334155; padding: 0.5rem 0.75rem; border-radius: 0.5rem; height: 85px; overflow-y: auto; font-family: monospace; font-size: 0.75rem; }
`;

class DeepTorSimulator {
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
        this.drawPaths();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_TOR;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="tor-root rounded-2xl shadow-2xl border border-slate-700 p-3.5 md:p-4 flex flex-col">
                
                <h2 class="text-base md:text-lg font-bold text-white mb-1"><i class="fas fa-layer-group text-purple-500"></i> ניתוב בצל (Tor - The Onion Router)</h2>
                <p class="text-slate-400 mb-2 text-xs">המטרה: אנונימיות ברשת. המידע עטוף במספר שכבות הצפנה ועובר דרך סדרת נתבים (Relays). כל נתב מקלף שכבה אחת, כך שאף גורם בדרך לא יודע גם מי השולח וגם מי היעד.</p>

                <div class="tor-net" id="tor-arena">
                    
                    <div id="tor-paths"></div>

                    <!-- Nodes -->
                    <div class="tor-node" id="node-user">
                        <div class="tor-icon i-user"><i class="fas fa-desktop"></i></div>
                        <span class="text-[10px] font-bold text-blue-400 mt-1">Alice (Tor Client)</span>
                        <div class="tor-isp"><i class="fas fa-eye"></i> ISP</div>
                    </div>

                    <div class="tor-node" id="node-guard">
                        <div class="tor-icon i-relay"><i class="fas fa-server"></i></div>
                        <span class="text-[10px] font-bold text-purple-400 mt-1">Guard Node</span>
                    </div>

                    <div class="tor-node" id="node-middle">
                        <div class="tor-icon i-relay"><i class="fas fa-server"></i></div>
                        <span class="text-[10px] font-bold text-indigo-400 mt-1">Middle Node</span>
                    </div>

                    <div class="tor-node" id="node-exit">
                        <div class="tor-icon i-exit"><i class="fas fa-door-open"></i></div>
                        <span class="text-[10px] font-bold text-amber-500 mt-1">Exit Node</span>
                    </div>

                    <div class="tor-node" id="node-target">
                        <div class="tor-icon i-target"><i class="fas fa-globe"></i></div>
                        <span class="text-[10px] font-bold text-emerald-400 mt-1">Website</span>
                    </div>

                    <div id="tor-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>
                </div>

                <!-- Controls -->
                <div class="mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div class="col-span-1">
                        <button class="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 rounded-xl shadow-md text-xs cursor-pointer" id="btn-tor-send">
                            <i class="fas fa-paper-plane mr-1"></i> שלח מידע דרך Tor
                        </button>
                    </div>
                    
                    <div class="col-span-2 tor-log-container" id="tor-log">
                        ממתין לשליחת נתונים...
                    </div>
                </div>

            </div>
        `;
    }

    drawPaths() {
        // Draw visual lines between nodes
        const arena = document.getElementById('tor-arena');
        const pathsCont = document.getElementById('tor-paths');
        const nodes = ['node-user', 'node-guard', 'node-middle', 'node-exit', 'node-target'];
        
        for(let i=0; i<nodes.length-1; i++) {
            const r1 = document.getElementById(nodes[i]).getBoundingClientRect();
            const r2 = document.getElementById(nodes[i+1]).getBoundingClientRect();
            const aR = arena.getBoundingClientRect();
            
            const x1 = (r1.left - aR.left) + r1.width/2;
            const y1 = (r1.top - aR.top) + r1.height/2;
            const x2 = (r2.left - aR.left) + r2.width/2;
            const y2 = (r2.top - aR.top) + r2.height/2;
            
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.sqrt(dx*dx + dy*dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            
            const line = document.createElement('div');
            line.className = 'tor-path';
            line.style.width = len + 'px';
            line.style.left = x1 + 'px';
            line.style.top = y1 + 'px';
            line.style.transformOrigin = '0 50%';
            line.style.transform = `rotate(${angle}deg)`;
            pathsCont.appendChild(line);
        }
    }

    bindEvents() {
        document.getElementById('btn-tor-send').addEventListener('click', () => this.runSimulation());
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400', warn: 'text-amber-400', sys: 'text-purple-400' };
        const el = document.getElementById('tor-log');
        el.innerHTML += `<div class="${colors[type]}">${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    createOnionPkt(layers = 3) {
        const p = document.createElement('div');
        p.className = 'tor-pkt';
        
        let html = '<div class="onion-layer enc-data">DATA</div>';
        
        if (layers >= 1) html = `<div class="onion-layer enc-exit">${html}</div>`;
        if (layers >= 2) html = `<div class="onion-layer enc-middle">${html}</div>`;
        if (layers >= 3) html = `<div class="onion-layer enc-guard">${html}</div>`;
        
        if (layers === 0) html = '<div class="onion-layer enc-data" style="background:#ef4444;">DATA (Clear)</div>';
        
        p.innerHTML = html;
        return p;
    }

    getPos(id) {
        const arena = document.getElementById('tor-arena');
        const node = document.getElementById(id);
        const aRect = arena.getBoundingClientRect();
        const nRect = node.getBoundingClientRect();
        return {
            x: (nRect.left - aRect.left) + nRect.width/2,
            y: (nRect.top - aRect.top) + nRect.height/2
        };
    }

    async runSimulation() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        
        document.querySelectorAll('.tor-path').forEach(p => p.style.opacity = '1');
        document.getElementById('tor-log').innerHTML = '';
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('tor-msg-container');
        cont.innerHTML = '';

        const pos = {
            u: this.getPos('node-user'),
            g: this.getPos('node-guard'),
            m: this.getPos('node-middle'),
            e: this.getPos('node-exit'),
            t: this.getPos('node-target')
        };

        // 1. Preparation
        this.log('אליס (הלקוח) מורידה את המפתחות הציבוריים של נתבי ה-Tor ומצפינה את המידע 3 פעמים (כמו שכבות בצל).', 'sys');
        let pkt = this.createOnionPkt(3);
        pkt.style.left = pos.u.x + 'px'; pkt.style.top = pos.u.y + 'px';
        cont.appendChild(pkt);
        
        setTimeout(() => pkt.style.opacity = '1', 50);
        await sleep(1500);

        // 2. To Guard
        this.log('שולחת ל-Guard Node. ספק האינטרנט (ISP) רואה שאליס גולשת ב-Tor, אך לא יודע לאן או מה המידע.', 'info');
        pkt.style.left = pos.g.x + 'px'; pkt.style.top = pos.g.y + 'px';
        await sleep(1200);
        
        // Peel 1
        this.log('ה-Guard Node מקלף את השכבה החיצונית בעזרת המפתח הפרטי שלו. הוא יודע שהמידע הגיע מאליס, אבל לא לאן הוא באמת מיועד (רק יודע שצריך להעביר ל-Middle).', 'sys');
        pkt.style.opacity = '0';
        await sleep(500);
        pkt.remove();
        pkt = this.createOnionPkt(2);
        pkt.style.left = pos.g.x + 'px'; pkt.style.top = pos.g.y + 'px';
        cont.appendChild(pkt);
        setTimeout(() => pkt.style.opacity = '1', 50);
        await sleep(1000);

        // 3. To Middle
        this.log('שולח ל-Middle Node.', 'info');
        pkt.style.left = pos.m.x + 'px'; pkt.style.top = pos.m.y + 'px';
        await sleep(1200);
        
        // Peel 2
        this.log('ה-Middle Node מקלף שכבה שנייה. הנתב הזה <b>לא יודע מי השולח המקורי (אליס) ולא יודע מי היעד הסופי (האתר)</b>. הוא רק חוליה מקשרת.', 'sys');
        pkt.style.opacity = '0';
        await sleep(500);
        pkt.remove();
        pkt = this.createOnionPkt(1);
        pkt.style.left = pos.m.x + 'px'; pkt.style.top = pos.m.y + 'px';
        cont.appendChild(pkt);
        setTimeout(() => pkt.style.opacity = '1', 50);
        await sleep(1000);

        // 4. To Exit
        this.log('שולח ל-Exit Node.', 'info');
        pkt.style.left = pos.e.x + 'px'; pkt.style.top = pos.e.y + 'px';
        await sleep(1200);

        // Peel 3
        this.log('ה-Exit Node מקלף את השכבה האחרונה. הוא רואה את התוכן הלא מוצפן (אלא אם כן יש HTTPS) ויודע מי היעד, <b>אך הוא אינו יודע שזה הגיע מאליס!</b>', 'warn');
        pkt.style.opacity = '0';
        await sleep(500);
        pkt.remove();
        pkt = this.createOnionPkt(0);
        pkt.style.left = pos.e.x + 'px'; pkt.style.top = pos.e.y + 'px';
        cont.appendChild(pkt);
        setTimeout(() => pkt.style.opacity = '1', 50);
        await sleep(1000);

        // 5. To Target
        this.log('המידע נמסר לאתר. מבחינת האתר, הבקשה הגיעה מכתובת ה-IP של ה-Exit Node ולא מאליס. אנונימיות הושגה!', 'success');
        pkt.style.left = pos.t.x + 'px'; pkt.style.top = pos.t.y + 'px';
        await sleep(1200);
        
        pkt.style.opacity = '0';
        
        setTimeout(() => {
            document.querySelectorAll('.tor-path').forEach(p => p.style.opacity = '0');
            cont.innerHTML = '';
            this.state.isAnimating = false;
        }, 1000);
    }
}

window.DeepTorSimulator = DeepTorSimulator;

// Auto-initialization (Zero-Point standard)
(function() {
    function initSim() {
        const container = document.getElementById(TorSimConfig.containerId);
        if (container && !window.torSimInstance) {
            window.torSimInstance = new DeepTorSimulator(TorSimConfig.containerId);
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSim);
    } else {
        initSim();
    }
})();

