/**
 * Deep Simulation: Firewall Types (Stateless, Stateful, Proxy)
 * Module: sim_5_1_fw_types.js
 */

const FirewallSimConfig = {
    containerId: 'deep-sim-firewall-container',
    version: '1.0.0'
};

const INLINE_STYLES_FW = `
    .fw-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .fw-zone { border: 2px dashed #475569; border-radius: 1rem; padding: 1.5rem; position: relative; background: rgba(30,41,59,0.3); flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .fw-zone-label { position: absolute; top: -12px; background: #0f172a; padding: 0 10px; font-weight: bold; }
    .fw-zone-trust { right: 20px; color: #10b981; border: 1px solid #10b981; border-radius: 4px; }
    .fw-zone-untrust { left: 20px; color: #ef4444; border: 1px solid #ef4444; border-radius: 4px; }
    
    .fw-device { width: 120px; height: 180px; background: #1e293b; border: 4px solid #f59e0b; border-radius: 8px; display: flex; flex-direction: column; align-items: center; padding: 10px; z-index: 10; position: relative; box-shadow: 0 0 20px rgba(245,158,11,0.2); }
    .fw-device.fw-stateless { border-color: #3b82f6; box-shadow: 0 0 20px rgba(59,130,246,0.2); }
    .fw-device.fw-stateful { border-color: #8b5cf6; box-shadow: 0 0 20px rgba(139,92,246,0.2); }
    .fw-device.fw-proxy { border-color: #ec4899; box-shadow: 0 0 20px rgba(236,72,153,0.2); }

    .fw-state-table { width: 100%; border-collapse: collapse; font-family: monospace; font-size: 0.55rem; direction: ltr; margin-top: auto; background: #020617; }
    .fw-state-table th { background: #334155; color: #fff; padding: 2px; }
    .fw-state-table td { border: 1px solid #334155; padding: 2px; text-align: center; color: #10b981; }

    .fw-pkt { position: absolute; background: #e2e8f0; border: 2px solid #3b82f6; padding: 4px 8px; border-radius: 4px; font-family: monospace; font-size: 0.7rem; color: #0f172a; z-index: 20; direction: ltr; text-align: left; opacity: 0; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); transition: all 1.5s linear; font-weight: bold; }
    
    .fw-pkt.pkt-ack { border-color: #10b981; background: #d1fae5; }
    .fw-pkt.pkt-drop { border-color: #ef4444; background: #fee2e2; color: #ef4444; }
    
    .fw-icon { font-size: 3rem; margin-bottom: 1rem; }
    .fw-wall-block { width: 100%; height: 10px; background: currentColor; margin: 2px 0; border-radius: 2px; opacity: 0.5; }
`;

class DeepFirewallSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            mode: 'stateless', // stateless, stateful, proxy
            isAnimating: false
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.updateView();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_FW;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="fw-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-fire-extinguisher text-orange-500"></i> חומות אש (Firewalls)</h2>
                <p class="text-slate-400 mb-6 text-sm">התפתחות מנגנוני הסינון: מסינון חבילות פשוט ללא זיכרון, דרך חומות אש שומרות מצב (Stateful), ועד שרתי פרוקסי שקוטעים את התקשורת.</p>

                <div class="flex gap-4 mb-6">
                    <button class="fw-tab-btn flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg shadow-lg" data-type="stateless">1. Stateless (סינון חבילות)</button>
                    <button class="fw-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="stateful">2. Stateful (שומר מצב)</button>
                    <button class="fw-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="proxy">3. Proxy (Application FW)</button>
                </div>

                <div class="flex-1 relative flex gap-8">
                    
                    <!-- Inside Zone (Trust) -->
                    <div class="fw-zone">
                        <div class="fw-zone-label fw-zone-trust">Inside (Trusted)</div>
                        <div class="text-center" id="node-pc">
                            <i class="fas fa-laptop text-4xl text-emerald-400"></i>
                            <div class="font-bold text-slate-300 mt-2">PC</div>
                            <div class="text-[10px] text-slate-500 font-mono">10.0.0.5</div>
                        </div>
                    </div>

                    <!-- Firewall Device -->
                    <div class="flex flex-col items-center justify-center relative z-10" id="node-fw-container">
                        <div class="fw-device fw-stateless" id="node-fw">
                            <i class="fas fa-shield-alt text-blue-500 text-3xl mb-1"></i>
                            <div class="text-white font-bold text-sm text-center mb-1" id="fw-title">Stateless</div>
                            
                            <div class="w-full flex-1 flex flex-col justify-center">
                                <div class="fw-wall-block text-blue-500"></div>
                                <div class="fw-wall-block text-blue-500"></div>
                                <div class="fw-wall-block text-blue-500"></div>
                            </div>
                            
                            <table class="fw-state-table hidden" id="fw-table">
                                <tr><th>SRC</th><th>DST</th><th>STATE</th></tr>
                                <tr><td>10.0.0.5</td><td>8.8.8.8</td><td>EST</td></tr>
                            </table>
                        </div>
                    </div>

                    <!-- Outside Zone (Untrust) -->
                    <div class="fw-zone">
                        <div class="fw-zone-label fw-zone-untrust">Outside (Untrusted)</div>
                        <div class="text-center" id="node-internet">
                            <i class="fas fa-globe text-4xl text-red-400"></i>
                            <div class="font-bold text-slate-300 mt-2">Internet Server</div>
                            <div class="text-[10px] text-slate-500 font-mono">8.8.8.8</div>
                        </div>
                    </div>

                    <div id="fw-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>

                </div>

                <!-- Controls & Info -->
                <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="col-span-1 flex flex-col gap-2">
                        <button class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded shadow" id="btn-fw-legit">
                            <i class="fas fa-arrow-right"></i> שלח בקשה תקינה החוצה
                        </button>
                        <button class="bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded shadow" id="btn-fw-attack">
                            <i class="fas fa-arrow-left"></i> דמה מתקפה (תשובה לא מוזמנת)
                        </button>
                    </div>
                    
                    <div class="col-span-2 bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300 shadow-inner" id="fw-info-panel">
                        <!-- Injected -->
                    </div>
                </div>

            </div>
        `;
    }

    bindEvents() {
        document.querySelectorAll('.fw-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(this.state.isAnimating) return;
                
                document.querySelectorAll('.fw-tab-btn').forEach(b => {
                    b.classList.remove('bg-blue-600', 'bg-purple-600', 'bg-pink-600', 'text-white', 'shadow-lg');
                    b.classList.add('bg-slate-700', 'text-slate-300');
                });
                
                const type = e.currentTarget.dataset.type;
                this.state.mode = type;
                
                if(type === 'stateless') {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-blue-600', 'text-white', 'shadow-lg');
                } else if(type === 'stateful') {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-purple-600', 'text-white', 'shadow-lg');
                } else if(type === 'proxy') {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-pink-600', 'text-white', 'shadow-lg');
                }
                
                this.updateView();
            });
        });

        document.getElementById('btn-fw-legit').addEventListener('click', () => this.runLegitTraffic());
        document.getElementById('btn-fw-attack').addEventListener('click', () => this.runAttackTraffic());
    }

    updateView() {
        const fw = document.getElementById('node-fw');
        const title = document.getElementById('fw-title');
        const icon = fw.querySelector('.fa-shield-alt');
        const blocks = fw.querySelectorAll('.fw-wall-block');
        const tbl = document.getElementById('fw-table');
        const info = document.getElementById('fw-info-panel');
        
        fw.className = 'fw-device';
        tbl.classList.add('hidden');
        
        if (this.state.mode === 'stateless') {
            fw.classList.add('fw-stateless');
            title.innerText = 'Stateless';
            icon.className = 'fas fa-filter text-blue-500 text-3xl mb-1';
            blocks.forEach(b => b.className = 'fw-wall-block text-blue-500');
            
            info.innerHTML = `
                <h4 class="font-bold text-blue-400 mb-2">דור 1: חומת אש חסרת זיכרון (Stateless / Packet Filter)</h4>
                <p>בודקת כל חבילה באופן עצמאי לחלוטין לפי חוקים קבועים מראש (ACL). היא קוראת רק כתובות IP ופורטים (שכבה 3-4).</p>
                <div class="mt-2 text-rose-400 text-xs"><b>חיסרון ענק:</b> אין לה זיכרון! אם נאפשר למידע לחזור מבחוץ פנימה כתשובה לבקשה שלנו, האקר יכול לנצל את הפורט הפתוח ולשלוח נתונים זדוניים במסווה של "תשובה", וה-FW יעביר אותם כי הוא לא זוכר שלא שאלנו כלום.</div>
            `;
        } 
        else if (this.state.mode === 'stateful') {
            fw.classList.add('fw-stateful');
            title.innerText = 'Stateful';
            icon.className = 'fas fa-memory text-purple-400 text-3xl mb-1';
            blocks.forEach(b => b.className = 'fw-wall-block text-purple-500');
            tbl.classList.remove('hidden');
            
            info.innerHTML = `
                <h4 class="font-bold text-purple-400 mb-2">דור 2: חומת אש שומרת מצב (Stateful Inspection)</h4>
                <p>מנהלת "טבלת מצב" (State Table). כשאנחנו מוציאים בקשה החוצה, היא רושמת אותה בזיכרון, ופותחת חור קטן <b>רק לתשובה הספציפית הזו</b>. ברגע שהשיחה מסתיימת - החור נסגר.</p>
                <div class="mt-2 text-emerald-400 text-xs"><b>יתרון:</b> חסימת מתקפות סריקה והתחזות. חבילות שאין להן רישום מקדים בטבלת המצב נזרקות מיד, אפילו אם הפורט "פתוח".</div>
            `;
        }
        else if (this.state.mode === 'proxy') {
            fw.classList.add('fw-proxy');
            title.innerText = 'Proxy FW';
            icon.className = 'fas fa-server text-pink-400 text-3xl mb-1';
            blocks.forEach(b => b.className = 'fw-wall-block text-pink-500');
            
            info.innerHTML = `
                <h4 class="font-bold text-pink-400 mb-2">דור 3: שרת פרוקסי (Application Firewall)</h4>
                <p>פועל בשכבה 7. הוא לא רק מעביר נתונים, אלא <b>חותך את החיבור!</b> המחשב מתחבר לפרוקסי, והפרוקסי פותח חיבור חדש משלו מול האינטרנט. הפרוקסי פותח את המידע, קורא אותו (למשל סורק וירוסים), ואם הכל תקין מעביר פנימה.</p>
                <div class="mt-2 text-emerald-400 text-xs"><b>הגנה אולטימטיבית:</b> אין חיבור ישיר מול האינטרנט. <b>חיסרון:</b> איטי מאוד דורש משאבים כבדים.</div>
            `;
        }
    }

    createPkt(text, type='normal', x, y) {
        const p = document.createElement('div');
        p.className = `fw-pkt ${type === 'ack' ? 'pkt-ack' : ''} ${type === 'drop' ? 'pkt-drop' : ''}`;
        p.innerHTML = text;
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        document.getElementById('fw-msg-container').appendChild(p);
        return p;
    }

    async runLegitTraffic() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('fw-msg-container');
        cont.innerHTML = '';

        const pc = {x: 100, y: 300};
        const fw = {x: 400, y: 300};
        const int = {x: 750, y: 300};

        // Outbound
        let pkt = this.createPkt('TCP SYN<br>Src: 10.0.0.5', 'normal', pc.x, pc.y);
        setTimeout(() => pkt.style.opacity = '1', 50);
        setTimeout(() => pkt.style.left = fw.x - 50 + 'px', 100);
        await sleep(1600);
        
        if(this.state.mode === 'stateful') {
            const tbl = document.getElementById('fw-table');
            tbl.classList.add('bg-purple-900/50');
            setTimeout(() => tbl.classList.remove('bg-purple-900/50'), 1000);
        } else if (this.state.mode === 'proxy') {
            pkt.style.opacity = '0'; // consumed by proxy
            await sleep(500);
            pkt = this.createPkt('TCP SYN<br>Src: PROXY_IP', 'normal', fw.x + 50, fw.y);
            setTimeout(() => pkt.style.opacity = '1', 50);
        }

        setTimeout(() => pkt.style.left = int.x - 50 + 'px', 100);
        await sleep(1600);
        pkt.style.opacity = '0';
        await sleep(500);

        // Inbound Reply
        let reply = this.createPkt('TCP SYN-ACK<br>Dst: 10.0.0.5', 'ack', int.x - 50, int.y + 50);
        if (this.state.mode === 'proxy') reply.innerHTML = 'TCP SYN-ACK<br>Dst: PROXY_IP';
        
        setTimeout(() => reply.style.opacity = '1', 50);
        setTimeout(() => reply.style.left = fw.x + 50 + 'px', 100);
        await sleep(1600);

        if (this.state.mode === 'proxy') {
            reply.style.opacity = '0';
            await sleep(500);
            reply = this.createPkt('TCP SYN-ACK<br>Dst: 10.0.0.5', 'ack', fw.x - 50, fw.y + 50);
            setTimeout(() => reply.style.opacity = '1', 50);
        }

        setTimeout(() => reply.style.left = pc.x + 'px', 100);
        await sleep(1600);
        reply.style.opacity = '0';

        this.state.isAnimating = false;
    }

    async runAttackTraffic() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('fw-msg-container');
        cont.innerHTML = '';

        const pc = {x: 100, y: 300};
        const fw = {x: 400, y: 300};
        const int = {x: 750, y: 300};

        // Inbound Attack (Unsolicited)
        let pkt = this.createPkt('Malicious Data<br>Port 80', 'drop', int.x - 50, int.y);
        setTimeout(() => pkt.style.opacity = '1', 50);
        setTimeout(() => pkt.style.left = fw.x + 50 + 'px', 100);
        await sleep(1600);

        if(this.state.mode === 'stateless') {
            // Stateless lets it through if port 80 is allowed!
            pkt.className = 'fw-pkt pkt-drop'; // keep red
            pkt.innerHTML += '<br><span class="text-xs">ALLOWED (ACL OK)</span>';
            setTimeout(() => pkt.style.left = pc.x + 'px', 100);
            await sleep(1600);
            pkt.style.transform = 'scale(1.5)';
            pkt.innerHTML = '<i class="fas fa-skull"></i> COMPROMISED';
        } else {
            // Stateful / Proxy blocks it
            pkt.style.transform = 'scale(0.5)';
            pkt.style.opacity = '0';
            
            const drop = document.createElement('div');
            drop.className = 'absolute text-red-500 font-bold text-2xl z-30';
            drop.innerHTML = '<i class="fas fa-ban"></i> BLOCKED<br><span class="text-xs">No State Entry</span>';
            drop.style.left = fw.x + 'px';
            drop.style.top = fw.y - 20 + 'px';
            cont.appendChild(drop);
        }

        setTimeout(() => {
            cont.innerHTML = '';
            this.state.isAnimating = false;
        }, 3000);
    }
}

window.DeepFirewallSimulator = DeepFirewallSimulator;
