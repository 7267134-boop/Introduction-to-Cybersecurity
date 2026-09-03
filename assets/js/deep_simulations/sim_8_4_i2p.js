/**
 * Deep Simulation: I2P (Invisible Internet Project) & Garlic Routing
 * Module: sim_8_4_i2p.js
 */

const I2PSimConfig = {
    containerId: 'deep-sim-i2p-container',
    version: '1.0.0'
};

const INLINE_STYLES_I2P = `
    .i2p-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .i2p-container { display: flex; gap: 2rem; flex: 1; margin-top: 1rem; position: relative; }
    
    .i2p-arena { flex: 2; background: #020617; border: 1px solid #334155; border-radius: 8px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 400px; padding: 2rem; }
    
    .i2p-panel { flex: 1; display: flex; flex-direction: column; gap: 1rem; }
    
    .i-node { display: flex; flex-direction: column; align-items: center; position: absolute; z-index: 10; }
    .i-icon { width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; background: #1e293b; border: 2px solid; box-shadow: 0 0 10px rgba(0,0,0,0.5); }
    
    .i-peer { border-color: #64748b; color: #64748b; }
    .i-alice { border-color: #3b82f6; color: #3b82f6; }
    .i-bob { border-color: #10b981; color: #10b981; }

    #n-alice { left: 10%; top: 50%; transform: translateY(-50%); }
    #n-bob { right: 10%; top: 50%; transform: translateY(-50%); }

    /* Dynamically placed peers */
    .i2p-peers { position: absolute; inset: 0; pointer-events: none; }

    .garlic-pkt { position: absolute; display: flex; align-items: center; justify-content: center; z-index: 20; opacity: 0; transition: all 1s linear; }
    
    .garlic-bulb { background: rgba(255, 255, 255, 0.9); border: 2px solid #cbd5e1; border-radius: 50%; padding: 4px; display: flex; gap: 2px; box-shadow: 0 0 10px rgba(255,255,255,0.5); }
    .garlic-clove { background: #3b82f6; color: white; border-radius: 4px; padding: 2px 4px; font-size: 0.5rem; font-weight: bold; border: 1px solid #1d4ed8; }
    .garlic-clove.dummy { background: #64748b; border-color: #475569; }

    .i2p-tunnel { position: absolute; border: 2px solid; z-index: 5; opacity: 0.3; transition: opacity 0.5s; border-radius: 50px; }
    .tunnel-out { border-color: #3b82f6; border-style: dashed; }
    .tunnel-in { border-color: #10b981; border-style: dotted; }

    .i2p-log { font-family: monospace; font-size: 0.8rem; background: #020617; border: 1px solid #334155; padding: 10px; border-radius: 8px; flex: 1; overflow-y: auto; color: #e2e8f0; direction: ltr; text-align: left; }
`;

class DeepI2PSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.peers = [];
        this.state = { isAnimating: false };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
        this.generatePeers();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_I2P;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="i2p-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-network-wired text-indigo-400"></i> פרויקט האינטרנט הבלתי נראה (I2P) וניתוב שום (Garlic)</h2>
                <p class="text-slate-400 mb-6 text-sm">בעוד ש-Tor נועד לחיבור אנונימי החוצה לאינטרנט הרגיל, I2P היא רשת סגורה (Darknet) שנועדה לתקשורת פנימית בין משתמשים (Peer-to-Peer). היא משתמשת ב"מנהרות חד-כיווניות" וב"ניתוב שום".</p>

                <div class="i2p-container">
                    
                    <div class="i2p-arena" id="i2p-arena">
                        <div class="i2p-peers" id="peers-layer"></div>
                        <div id="msg-layer" class="absolute inset-0 pointer-events-none z-20"></div>

                        <div class="i-node" id="n-alice">
                            <div class="i-icon i-alice"><i class="fas fa-user-secret"></i></div>
                            <span class="text-xs font-bold text-blue-400 mt-2">Alice</span>
                        </div>

                        <div class="i-node" id="n-bob">
                            <div class="i-icon i-bob"><i class="fas fa-server"></i></div>
                            <span class="text-xs font-bold text-emerald-400 mt-2">Bob (eepsite)</span>
                        </div>
                    </div>

                    <div class="i2p-panel">
                        <div class="bg-slate-800 border border-slate-700 rounded p-4 text-sm text-slate-300">
                            <h4 class="font-bold text-indigo-400 mb-2">Garlic Routing (ניתוב שום)</h4>
                            במקום לשלוח הודעה אחת בודדת בכל פעם (כמו ב-Tor), I2P מאגדת מספר הודעות יחד לתוך "פקעת שום" אחת. בפנים יש "שיני שום" (הודעות שונות ליעדים שונים או הודעות דמה). קשה מאוד למנתח תעבורה לדעת איזו הודעה שייכת לאן.
                        </div>

                        <button class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg mt-auto" id="btn-i2p-send">
                            <i class="fas fa-seedling"></i> שלח פקעת שום ל-Bob
                        </button>
                        
                        <div class="i2p-log" id="i2p-log">
                            Waiting for action...
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    generatePeers() {
        const layer = document.getElementById('peers-layer');
        // generate 10 random peers
        for(let i=0; i<8; i++) {
            const p = document.createElement('div');
            p.className = 'i-node';
            
            // Random position between 25% and 75% width
            const x = 25 + Math.random() * 50;
            const y = 15 + Math.random() * 70;
            
            p.style.left = x + '%';
            p.style.top = y + '%';
            p.id = `peer-${i}`;
            
            p.innerHTML = `
                <div class="i-icon i-peer"><i class="fas fa-desktop"></i></div>
                <span class="text-[0.6rem] text-slate-500 mt-1">Peer</span>
            `;
            layer.appendChild(p);
            this.peers.push(p);
        }
    }

    bindEvents() {
        document.getElementById('btn-i2p-send').addEventListener('click', () => this.runSimulation());
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400', warn: 'text-amber-400', sys: 'text-indigo-400' };
        const el = document.getElementById('i2p-log');
        el.innerHTML += `<div class="${colors[type]}">${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    getPos(el) {
        const arena = document.getElementById('i2p-arena');
        const aRect = arena.getBoundingClientRect();
        const nRect = el.getBoundingClientRect();
        return {
            x: (nRect.left - aRect.left) + nRect.width/2,
            y: (nRect.top - aRect.top) + nRect.height/2
        };
    }

    createGarlicPkt() {
        const p = document.createElement('div');
        p.className = 'garlic-pkt';
        p.innerHTML = `
            <div class="garlic-bulb">
                <div class="garlic-clove">Msg -> Bob</div>
                <div class="garlic-clove dummy">Dummy</div>
                <div class="garlic-clove dummy">Msg -> Charlie</div>
            </div>
        `;
        return p;
    }

    async runSimulation() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        
        document.getElementById('i2p-log').innerHTML = '';
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const layer = document.getElementById('msg-layer');
        layer.innerHTML = '';

        this.log('Alice בונה "מנהרת יציאה" (Outbound Tunnel) דרך משתמשים אחרים.', 'sys');
        
        // Pick 2 random peers for Alice's outbound tunnel
        const aT1 = this.peers[0];
        const aT2 = this.peers[1];

        // Pick 2 random peers for Bob's inbound tunnel
        const bT1 = this.peers[this.peers.length-2];
        const bT2 = this.peers[this.peers.length-1];

        // Highlight tunnels (mocking with simple borders for nodes)
        aT1.querySelector('.i-icon').style.borderColor = '#3b82f6';
        aT2.querySelector('.i-icon').style.borderColor = '#3b82f6';
        bT1.querySelector('.i-icon').style.borderColor = '#10b981';
        bT2.querySelector('.i-icon').style.borderColor = '#10b981';

        await sleep(1000);

        this.log('Alice אורזת את ההודעה ל-Bob ביחד עם הודעות דמה והודעות אחרות לתוך "פקעת שום" (Garlic Bulb).', 'info');
        
        const pkt = this.createGarlicPkt();
        const posA = this.getPos(document.getElementById('n-alice'));
        pkt.style.left = posA.x + 'px'; pkt.style.top = posA.y + 'px';
        layer.appendChild(pkt);
        
        setTimeout(() => pkt.style.opacity = '1', 50);
        await sleep(1000);

        // Move through Alice's tunnel
        this.log('פקעת השום נשלחת דרך מנהרת היציאה של Alice...', 'info');
        const p1 = this.getPos(aT1);
        pkt.style.left = p1.x + 'px'; pkt.style.top = p1.y + 'px';
        await sleep(1000);
        
        const p2 = this.getPos(aT2);
        pkt.style.left = p2.x + 'px'; pkt.style.top = p2.y + 'px';
        await sleep(1000);

        // Tunnel switch
        this.log('הפקעת עוברת למנהרת הכניסה (Inbound Tunnel) של Bob...', 'warn');
        const p3 = this.getPos(bT2);
        pkt.style.left = p3.x + 'px'; pkt.style.top = p3.y + 'px';
        await sleep(1000);

        // Garlic splits at some point
        this.log('פקעת השום נפתחת, שיני השום מתפצלות! רק ההודעה הרלוונטית ממשיכה ל-Bob. מנתחי תעבורה לא יכולים לעקוב מאיפה הגיעה ההודעה המקורית.', 'sys');
        
        // Change visual to single clove
        pkt.innerHTML = '<div class="garlic-clove">Msg -> Bob</div>';
        
        const p4 = this.getPos(bT1);
        pkt.style.left = p4.x + 'px'; pkt.style.top = p4.y + 'px';
        await sleep(1000);

        // Reach Bob
        const posB = this.getPos(document.getElementById('n-bob'));
        pkt.style.left = posB.x + 'px'; pkt.style.top = posB.y + 'px';
        
        this.log('ההודעה הגיעה בבטחה ל-Bob (האתר/Eepsite) תוך שמירה מלאה על אנונימיות ה-P2P.', 'success');
        
        await sleep(1500);
        pkt.style.opacity = '0';
        
        setTimeout(() => {
            layer.innerHTML = '';
            // reset borders
            aT1.querySelector('.i-icon').style.borderColor = '#64748b';
            aT2.querySelector('.i-icon').style.borderColor = '#64748b';
            bT1.querySelector('.i-icon').style.borderColor = '#64748b';
            bT2.querySelector('.i-icon').style.borderColor = '#64748b';
            this.state.isAnimating = false;
        }, 1000);

    }
}

window.DeepI2PSimulator = DeepI2PSimulator;
