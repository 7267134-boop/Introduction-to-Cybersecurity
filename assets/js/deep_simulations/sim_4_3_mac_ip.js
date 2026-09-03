/**
 * Deep Simulation: Addressing (MAC vs IP vs Ports)
 * Module: sim_4_3_mac_ip.js
 */

const AddrSimConfig = {
    containerId: 'deep-sim-addr-container',
    version: '1.0.0'
};

const INLINE_STYLES_ADDR = `
    .addr-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 700px; }
    
    .lan-box { border: 2px dashed #475569; border-radius: 1rem; padding: 1.5rem; position: relative; background: rgba(30,41,59,0.3); }
    .lan-label { position: absolute; top: -12px; right: 20px; background: #0f172a; padding: 0 10px; font-weight: bold; color: #94a3b8; }
    
    .net-node { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100px; z-index: 10; position: relative; }
    .net-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; border: 3px solid; background: #1e293b; box-shadow: 0 0 10px rgba(0,0,0,0.5); }
    
    .net-pc { border-color: #3b82f6; color: #3b82f6; }
    .net-switch { border-color: #f59e0b; color: #f59e0b; border-radius: 10px; }
    .net-router { border-color: #10b981; color: #10b981; }
    .net-server { border-color: #8b5cf6; color: #8b5cf6; }

    .addr-tag { font-family: monospace; font-size: 0.65rem; background: #020617; padding: 2px 4px; border: 1px solid #334155; border-radius: 2px; margin-top: 2px; direction: ltr; }
    .tag-mac { color: #f59e0b; }
    .tag-ip { color: #10b981; }

    .packet-obj { position: absolute; background: #e2e8f0; border: 2px solid #3b82f6; padding: 4px; border-radius: 4px; font-family: monospace; font-size: 0.6rem; color: #0f172a; z-index: 20; direction: ltr; text-align: left; opacity: 0; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); transition: all 1s linear; }
    
    .net-line { position: absolute; background: #475569; z-index: 1; }
`;

class DeepAddrSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.init();
    }

    init() {
        this.injectStyles();
        this.renderBaseLayout();
        this.bindEvents();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.innerHTML = INLINE_STYLES_ADDR;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="addr-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-map-marked-alt text-emerald-500"></i> כתובות ברשת: MAC, IP, Ports</h2>
                <p class="text-slate-400 mb-6 text-sm">הבנת ההבדל הקריטי: מתגים (Switches) עובדים עם כתובות MAC בתוך אותה רשת. נתבים (Routers) עובדים עם כתובות IP כדי להעביר מידע בין רשתות שונות.</p>

                <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
                    
                    <!-- Top/Left: LAN 1 -->
                    <div class="col-span-1 lan-box h-full flex flex-col items-center justify-between py-8" id="lan1">
                        <div class="lan-label">LAN 1 (192.168.1.0/24)</div>
                        
                        <div class="net-node" id="node-pc1">
                            <div class="net-icon net-pc"><i class="fas fa-desktop"></i></div>
                            <span class="font-bold text-blue-400 mt-2 text-xs">PC 1 (Sender)</span>
                            <div class="addr-tag tag-ip">IP: 192.168.1.10</div>
                            <div class="addr-tag tag-mac">MAC: AA:AA</div>
                        </div>

                        <div class="net-line" style="width: 2px; height: 100px; top: 120px; left: 50%;"></div>

                        <div class="net-node mt-16" id="node-switch1">
                            <div class="net-icon net-switch"><i class="fas fa-random"></i></div>
                            <span class="font-bold text-yellow-500 mt-2 text-xs">Switch (L2)</span>
                        </div>
                    </div>

                    <!-- Middle: Router (WAN) -->
                    <div class="col-span-2 relative flex flex-col items-center justify-center">
                        <div class="net-line" style="height: 2px; width: 45%; top: 50%; left: 0;"></div>
                        <div class="net-line" style="height: 2px; width: 45%; top: 50%; right: 0;"></div>

                        <div class="net-node" id="node-router">
                            <div class="net-icon net-router"><i class="fas fa-network-wired"></i></div>
                            <span class="font-bold text-emerald-400 mt-2 text-xs">Router (L3)</span>
                            <div class="addr-tag tag-ip">IP-L: 192.168.1.1</div>
                            <div class="addr-tag tag-mac">MAC-L: R1:R1</div>
                            <div class="addr-tag tag-ip">IP-R: 10.0.0.1</div>
                            <div class="addr-tag tag-mac">MAC-R: R2:R2</div>
                        </div>
                    </div>

                    <!-- Right: LAN 2 -->
                    <div class="col-span-1 lan-box h-full flex flex-col items-center justify-between py-8" id="lan2">
                        <div class="lan-label">LAN 2 (10.0.0.0/24)</div>
                        
                        <div class="net-node mt-16" id="node-switch2">
                            <div class="net-icon net-switch"><i class="fas fa-random"></i></div>
                            <span class="font-bold text-yellow-500 mt-2 text-xs">Switch (L2)</span>
                        </div>

                        <div class="net-line" style="width: 2px; height: 100px; bottom: 120px; left: 50%;"></div>

                        <div class="net-node" id="node-server">
                            <div class="net-icon net-server"><i class="fas fa-server"></i></div>
                            <span class="font-bold text-purple-400 mt-2 text-xs">Server (Target)</span>
                            <div class="addr-tag tag-ip">IP: 10.0.0.50</div>
                            <div class="addr-tag tag-mac">MAC: BB:BB</div>
                        </div>
                    </div>

                    <!-- Absolute Packet Container -->
                    <div id="addr-msg-container" class="absolute inset-0 pointer-events-none"></div>

                </div>

                <!-- Controls & Log -->
                <div class="mt-6 bg-slate-800 p-4 rounded-xl border border-slate-700 flex gap-6 items-center">
                    
                    <button class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg whitespace-nowrap" id="btn-send-pkt">
                        <i class="fas fa-paper-plane"></i> שלח פאקטה מ-PC ל-Server
                    </button>
                    
                    <div class="text-sm text-slate-300 w-full" id="addr-log">
                        לחץ על שליחה כדי לראות כיצד כתובות ה-MAC משתנות בתחנות השונות, בעוד כתובת ה-IP נשארת קבועה מקצה לקצה!
                    </div>

                </div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-send-pkt').addEventListener('click', (e) => {
            e.currentTarget.disabled = true;
            this.runSimulation();
        });
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', warn: 'text-amber-400', err: 'text-rose-400' };
        document.getElementById('addr-log').innerHTML = `<span class="${colors[type]} font-bold">${msg}</span>`;
    }

    createPktElement(macSrc, macDst, ipSrc, ipDst) {
        const p = document.createElement('div');
        p.className = 'packet-obj';
        p.innerHTML = `
            <div class="border-b border-slate-300 pb-1 mb-1 font-bold">L2 (Ethernet Frame)</div>
            <div class="text-amber-600">SMAC: ${macSrc}</div>
            <div class="text-amber-600">DMAC: ${macDst}</div>
            <div class="border-b border-slate-300 pb-1 mb-1 mt-1 font-bold">L3 (IP Packet)</div>
            <div class="text-emerald-600">SIP: ${ipSrc}</div>
            <div class="text-emerald-600">DIP: ${ipDst}</div>
        `;
        return p;
    }

    async runSimulation() {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('addr-msg-container');
        cont.innerHTML = '';

        // Get relative positions (approximate based on DOM)
        // using fixed offsets for visual consistency in the demo
        const pcPos = {x: 100, y: 150};
        const sw1Pos = {x: 100, y: 350};
        const rtrPos = {x: 450, y: 350};
        const sw2Pos = {x: 800, y: 350};
        const srvPos = {x: 800, y: 150};

        // Step 1: PC to Switch
        this.log('PC רוצה לשלוח לשרת 10.0.0.50. ה-IP הזה לא נמצא ברשת שלו (LAN 1). לכן הוא שולח את המסגרת לנתב (Default Gateway). שימו לב ש-DMAC הוא של הנתב, אך DIP הוא של השרת הסופי!', 'warn');
        
        let pkt = this.createPktElement('AA:AA', 'R1:R1', '192.168.1.10', '10.0.0.50');
        pkt.style.left = pcPos.x + 'px'; pkt.style.top = pcPos.y + 'px';
        cont.appendChild(pkt);
        
        await sleep(100);
        pkt.style.opacity = '1';
        pkt.style.top = sw1Pos.y + 'px';
        
        await sleep(1500);

        // Step 2: Switch to Router
        this.log('המתג קורא אך ורק כתובות MAC. הוא רואה DMAC=R1:R1 ומעביר את המסגרת פיזית לחיבור של הנתב.', 'info');
        pkt.style.left = rtrPos.x - 150 + 'px';
        await sleep(1500);

        // Step 3: Router processing
        pkt.style.opacity = '0';
        await sleep(500);
        this.log('הנתב (Router) מקבל את המסגרת, "מסיר" את שכבת ה-MAC הישנה. הוא קורא את כתובת ה-DIP (10.0.0.50), בודק בטבלת הניתוב, ומבין שעליו לשלוח את זה ל-LAN 2. הוא מייצר מסגרת MAC <b>חדשה לחלוטין</b>!', 'warn');
        await sleep(2000);

        // Step 4: Router to Switch 2
        pkt.remove();
        pkt = this.createPktElement('R2:R2', 'BB:BB', '192.168.1.10', '10.0.0.50');
        pkt.style.left = rtrPos.x + 100 + 'px'; pkt.style.top = rtrPos.y - 50 + 'px';
        cont.appendChild(pkt);
        
        await sleep(100);
        pkt.style.opacity = '1';
        this.log('שימו לב: כתובות ה-IP לא השתנו לעולם! אבל כתובות ה-MAC התחלפו ל-MAC של הנתב כיוצא, ו-MAC של השרת כיעד.', 'info');
        pkt.style.left = sw2Pos.x - 50 + 'px';
        await sleep(1500);

        // Step 5: Switch 2 to Server
        this.log('המתג של LAN 2 רואה ש-DMAC הוא BB:BB ומעביר זאת לשרת. החבילה הגיעה בשלום ליעדה!', 'success');
        pkt.style.top = srvPos.y + 'px';
        pkt.style.left = srvPos.x - 50 + 'px';
        await sleep(1500);
        
        pkt.style.opacity = '0';
        setTimeout(() => document.getElementById('btn-send-pkt').disabled = false, 1000);
    }
}

window.DeepAddrSimulator = DeepAddrSimulator;
