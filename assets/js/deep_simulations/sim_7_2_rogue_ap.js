/**
 * Deep Simulation: Rogue AP & Evil Twin Attack
 * Module: sim_7_2_rogue_ap.js
 */

const RogueAPSimConfig = {
    containerId: 'deep-sim-rogue-ap-container',
    version: '1.0.0'
};

const INLINE_STYLES_ROGUE_AP = `
    .rogue-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .rogue-arena { flex: 1; position: relative; background: #020617; border-radius: 1rem; border: 1px solid #334155; overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    
    .r-node { display: flex; flex-direction: column; align-items: center; z-index: 10; position: absolute; }
    .r-icon { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; border: 4px solid; background: #1e293b; box-shadow: 0 0 15px rgba(0,0,0,0.5); position: relative; }
    
    #r-real-ap { right: 15%; top: 30%; }
    #r-evil-ap { right: 15%; bottom: 30%; }
    #r-victim { left: 15%; top: 50%; transform: translateY(-50%); }

    .r-i-real { border-color: #10b981; color: #10b981; }
    .r-i-evil { border-color: #ef4444; color: #ef4444; }
    .r-i-vic { border-color: #3b82f6; color: #3b82f6; transition: border-color 0.5s, color 0.5s; }
    .r-i-vic.connected-evil { border-color: #ef4444; color: #ef4444; }

    .r-ssid { position: absolute; top: -25px; background: #334155; padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; font-weight: bold; white-space: nowrap; direction: ltr; font-family: monospace; }
    .r-ssid.real { border: 1px solid #10b981; color: #10b981; }
    .r-ssid.evil { border: 1px solid #ef4444; color: #ef4444; }

    .r-signal { position: absolute; font-size: 10px; font-weight: bold; font-family: monospace; }
    .r-sig-real { top: 60px; right: 120px; color: #10b981; }
    .r-sig-evil { bottom: 60px; right: 120px; color: #ef4444; }

    .r-wave { position: absolute; border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0; pointer-events: none; }
    .r-wave-real { border: 2px solid rgba(16, 185, 129, 0.4); animation: rPulse 3s linear infinite; }
    .r-wave-evil { border: 3px solid rgba(239, 68, 68, 0.8); animation: rPulse 2s linear infinite; display: none; }
    
    .r-wave-active .r-wave-evil { display: block; }

    @keyframes rPulse { 0% { width: 50px; height: 50px; opacity: 1; } 100% { width: 800px; height: 800px; opacity: 0; border-width: 1px; } }

    .phone-screen { position: absolute; right: -120px; top: -50px; width: 100px; background: #000; border: 2px solid #475569; border-radius: 8px; overflow: hidden; font-family: sans-serif; font-size: 0.6rem; direction: ltr; text-align: left; opacity: 0; transition: opacity 0.5s; z-index: 30; }
    .phone-hdr { background: #334155; padding: 2px; text-align: center; font-weight: bold; color: white; }
    .phone-wifi-list { padding: 4px; }
    .phone-wifi-item { display: flex; justify-content: space-between; padding: 4px; border-bottom: 1px solid #334155; cursor: pointer; }
    .phone-wifi-item.connected { color: #3b82f6; font-weight: bold; background: rgba(59,130,246,0.2); }
    
    .r-log { font-family: monospace; font-size: 0.8rem; background: #020617; border: 1px solid #334155; padding: 1rem; border-radius: 0.5rem; height: 120px; overflow-y: auto; }
`;

class DeepRogueAPSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            isEvilActive: false,
            connectedTo: 'real' // real, evil, none
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_ROGUE_AP;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="rogue-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-wifi text-red-500"></i> מתקפת תאום מרושע (Evil Twin / Rogue AP)</h2>
                <p class="text-slate-400 mb-6 text-sm">התוקף מקים נקודת גישה אלחוטית מתחזה עם אותו שם (SSID) בדיוק כמו הרשת האמיתית, אך משדר בעוצמה חזקה יותר כדי לפתות את המכשיר להתחבר אליו.</p>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                    
                    <div class="col-span-2 rogue-arena" id="rogue-arena">
                        
                        <!-- Real AP -->
                        <div class="r-node" id="r-real-ap">
                            <div class="r-ssid real">CoffeeShop_Free</div>
                            <div class="r-icon r-i-real">
                                <i class="fas fa-broadcast-tower"></i>
                                <div class="r-wave r-wave-real"></div>
                            </div>
                            <span class="text-xs font-bold text-emerald-400 mt-2">נתב בית הקפה (אמיתי)</span>
                        </div>
                        <div class="r-signal r-sig-real">Signal: -70 dBm (Medium)</div>

                        <!-- Evil AP -->
                        <div class="r-node opacity-30 grayscale transition-all duration-1000" id="r-evil-ap">
                            <div class="r-ssid evil">CoffeeShop_Free</div>
                            <div class="r-icon r-i-evil">
                                <i class="fas fa-laptop-code"></i>
                                <div class="r-wave r-wave-evil"></div>
                            </div>
                            <span class="text-xs font-bold text-red-400 mt-2">האקר (Evil Twin)</span>
                        </div>
                        <div class="r-signal r-sig-evil hidden" id="sig-evil">Signal: -30 dBm (Very Strong!)</div>

                        <!-- Victim -->
                        <div class="r-node" id="r-victim">
                            <div class="phone-screen" id="phone-ui">
                                <div class="phone-hdr">Wi-Fi Settings</div>
                                <div class="phone-wifi-list" id="phone-list">
                                    <div class="phone-wifi-item connected" id="wi-real">
                                        <span>CoffeeShop_Free</span> <i class="fas fa-wifi text-emerald-500"></i>
                                    </div>
                                    <div class="phone-wifi-item hidden" id="wi-evil">
                                        <span>CoffeeShop_Free</span> <i class="fas fa-wifi text-red-500"></i>
                                    </div>
                                </div>
                            </div>
                            <div class="r-icon r-i-vic" id="vic-icon"><i class="fas fa-mobile-alt"></i></div>
                            <span class="text-xs font-bold text-blue-400 mt-2">לקוח תמים</span>
                        </div>

                    </div>

                    <!-- Side Panel -->
                    <div class="col-span-1 flex flex-col gap-4">
                        <button class="bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg w-full" id="btn-rogue-start">
                            <i class="fas fa-fire"></i> הפעל Evil Twin
                        </button>
                        <button class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl shadow-lg w-full hidden" id="btn-rogue-reset">
                            <i class="fas fa-undo"></i> אפס סימולציה
                        </button>
                        
                        <div class="r-log" id="r-log">
                            <div class="text-emerald-400">הלקוח מחובר לרשת האלחוטית התקינה של בית הקפה. הכל מאובטח.</div>
                        </div>
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-rogue-start').addEventListener('click', () => this.runAttack());
        document.getElementById('btn-rogue-reset').addEventListener('click', () => this.resetSim());
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', err: 'text-rose-400' };
        const el = document.getElementById('r-log');
        el.innerHTML += `<div class="${colors[type]}">${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    async runAttack() {
        document.getElementById('btn-rogue-start').classList.add('hidden');
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        
        // 1. Activate Evil Twin
        this.log('האקר מקים רשת חדשה עם אותו שם בדיוק: CoffeeShop_Free.', 'err');
        const evilAp = document.getElementById('r-evil-ap');
        evilAp.classList.remove('opacity-30', 'grayscale');
        evilAp.querySelector('.r-i-evil').classList.add('r-wave-active');
        document.getElementById('sig-evil').classList.remove('hidden');
        
        // Show phone UI
        document.getElementById('phone-ui').style.opacity = '1';
        document.getElementById('wi-evil').classList.remove('hidden');

        await sleep(2500);

        // 2. Deauth Attack
        this.log('האקר שולח חבילות De-authentication שמנתקות את הלקוח מהרשת המקורית בכוח!', 'err');
        
        // Flash real AP to show disruption
        document.getElementById('wi-real').classList.remove('connected');
        
        // Animate deauth packets
        this.createPkt('r-evil-ap', 'r-victim', '#ef4444', 'DEAUTH');
        await sleep(500);
        this.createPkt('r-evil-ap', 'r-victim', '#ef4444', 'DEAUTH');
        
        await sleep(1500);

        // 3. Client Reconnects to strongest signal
        this.log('הטלפון מזהה שנותק, ומנסה להתחבר אוטומטית מחדש. המכשיר בוחר ברשת בעלת האות ה<b>חזק ביותר</b> (-30 dBm).', 'info');
        
        await sleep(1500);
        
        document.getElementById('wi-evil').classList.add('connected');
        document.getElementById('vic-icon').classList.add('connected-evil');
        
        this.log('הלקוח התחבר ל-Evil Twin! כל התעבורה שלו עוברת כעת דרך מחשב התוקף שיכול לנטר אותה (MitM).', 'err');
        
        document.getElementById('btn-rogue-reset').classList.remove('hidden');
    }

    createPkt(startId, endId, color, txt) {
        const arena = document.getElementById('rogue-arena');
        const sRect = document.getElementById(startId).getBoundingClientRect();
        const eRect = document.getElementById(endId).getBoundingClientRect();
        const aRect = arena.getBoundingClientRect();
        
        const sx = (sRect.left - aRect.left) + sRect.width/2;
        const sy = (sRect.top - aRect.top) + sRect.height/2;
        const ex = (eRect.left - aRect.left) + eRect.width/2;
        const ey = (eRect.top - aRect.top) + eRect.height/2;

        const msg = document.createElement('div');
        msg.style.position = 'absolute';
        msg.style.background = '#020617';
        msg.style.border = `2px solid ${color}`;
        msg.style.color = color;
        msg.style.padding = '2px 5px';
        msg.style.borderRadius = '4px';
        msg.style.fontSize = '10px';
        msg.style.fontWeight = 'bold';
        msg.innerText = txt;
        msg.style.left = sx + 'px';
        msg.style.top = sy + 'px';
        msg.style.transition = 'all 0.5s linear';
        msg.style.zIndex = '20';
        
        arena.appendChild(msg);

        setTimeout(() => {
            msg.style.left = ex + 'px';
            msg.style.top = ey + 'px';
        }, 50);

        setTimeout(() => {
            if(msg.parentNode) msg.remove();
        }, 600);
    }

    resetSim() {
        document.getElementById('btn-rogue-start').classList.remove('hidden');
        document.getElementById('btn-rogue-reset').classList.add('hidden');
        
        const evilAp = document.getElementById('r-evil-ap');
        evilAp.classList.add('opacity-30', 'grayscale');
        evilAp.querySelector('.r-i-evil').classList.remove('r-wave-active');
        document.getElementById('sig-evil').classList.add('hidden');
        
        document.getElementById('phone-ui').style.opacity = '0';
        document.getElementById('wi-evil').classList.add('hidden');
        document.getElementById('wi-evil').classList.remove('connected');
        document.getElementById('wi-real').classList.add('connected');
        document.getElementById('vic-icon').classList.remove('connected-evil');
        
        document.getElementById('r-log').innerHTML = '<div class="text-emerald-400">הלקוח מחובר לרשת האלחוטית התקינה של בית הקפה. הכל מאובטח.</div>';
    }
}

window.DeepRogueAPSimulator = DeepRogueAPSimulator;
