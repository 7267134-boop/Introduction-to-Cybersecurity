/**
 * Deep Simulation: NAT (Network Address Translation) & PAT
 * Module: sim_5_2_nat.js
 */

const NATSimConfig = {
    containerId: 'deep-sim-nat-container',
    version: '1.0.0'
};

const INLINE_STYLES_NAT = `
    .nat-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; }
    
    .nat-table { width: 100%; border-collapse: collapse; font-family: monospace; font-size: 0.75rem; direction: ltr; margin-top: 10px; background: #020617; border-radius: 8px; overflow: hidden; }
    .nat-table th { background: #1e293b; color: #38bdf8; padding: 4px; border-bottom: 2px solid #334155; }
    .nat-table td { padding: 4px; text-align: center; border-bottom: 1px solid #334155; color: #94a3b8; transition: all 0.3s; }
    .nat-table tr.active-row td { background: rgba(56, 189, 248, 0.1); color: #38bdf8; font-weight: bold; }

    .nat-node { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 80px; z-index: 10; position: relative; }
    .nat-icon { width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; border: 2px solid; background: #1e293b; box-shadow: 0 0 10px rgba(0,0,0,0.5); }
    
    .nat-pc { border-color: #3b82f6; color: #3b82f6; }
    .nat-router { border-color: #f59e0b; color: #f59e0b; width: 80px; height: 80px; font-size: 2rem; border-width: 4px; }
    .nat-server { border-color: #10b981; color: #10b981; }

    .nat-pkt { position: absolute; background: #e2e8f0; border: 2px solid #3b82f6; padding: 4px; border-radius: 4px; font-family: monospace; font-size: 0.65rem; color: #0f172a; z-index: 20; direction: ltr; text-align: left; opacity: 0; box-shadow: 2px 2px 5px rgba(0,0,0,0.3); transition: all 1s linear; font-weight: bold; white-space: nowrap; }
    .nat-pkt-highlight { color: #ef4444; background: #fee2e2; padding: 0 2px; border-radius: 2px; }
`;

class DeepNATSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            isAnimating: false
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
        style.innerHTML = INLINE_STYLES_NAT;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="nat-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-exchange-alt text-amber-500"></i> מנגנון NAT (Network Address Translation)</h2>
                <p class="text-slate-400 mb-6 text-sm">האינטרנט (IPv4) נגמר. NAT/PAT מאפשר למספר עצום של מחשבים ברשת פנימית "לגלוש" לאינטרנט דרך <b>כתובת IP ציבורית אחת בלבד</b>, על ידי שינוי כתובות וניהול טבלת פורטים.</p>

                <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
                    
                    <!-- LAN Zone -->
                    <div class="col-span-1 bg-slate-900/50 border-2 border-dashed border-slate-600 rounded-xl p-4 flex flex-col gap-8 relative">
                        <div class="absolute -top-3 right-4 bg-slate-800 px-2 text-xs font-bold text-slate-400">רשת פרטית (LAN)</div>
                        
                        <div class="flex items-center gap-4">
                            <div class="nat-node" id="node-pc1">
                                <div class="nat-icon nat-pc"><i class="fas fa-desktop"></i></div>
                                <span class="font-bold text-blue-400 mt-1 text-[10px]">PC 1</span>
                            </div>
                            <div class="text-[10px] font-mono text-slate-400">IP: 192.168.1.10<br>Port: 5000</div>
                            <button class="ml-auto bg-blue-600 hover:bg-blue-500 text-white text-[10px] px-2 py-1 rounded" id="btn-nat-send1">גלוש</button>
                        </div>

                        <div class="flex items-center gap-4">
                            <div class="nat-node" id="node-pc2">
                                <div class="nat-icon nat-pc"><i class="fas fa-laptop"></i></div>
                                <span class="font-bold text-blue-400 mt-1 text-[10px]">PC 2</span>
                            </div>
                            <div class="text-[10px] font-mono text-slate-400">IP: 192.168.1.11<br>Port: 5000</div>
                            <button class="ml-auto bg-blue-600 hover:bg-blue-500 text-white text-[10px] px-2 py-1 rounded" id="btn-nat-send2">גלוש</button>
                        </div>
                    </div>

                    <!-- Router & NAT Table -->
                    <div class="col-span-2 flex flex-col items-center relative">
                        <div class="nat-icon nat-router mt-8" id="node-router"><i class="fas fa-network-wired"></i></div>
                        <div class="bg-amber-900/30 border border-amber-500/50 px-2 py-1 rounded mt-2 text-xs font-bold text-amber-400 font-mono text-center">
                            Public IP: 82.166.45.10
                        </div>

                        <div class="w-full mt-4 bg-slate-800 p-2 rounded-lg border border-slate-700">
                            <div class="text-[10px] text-center font-bold text-white">NAT Translation Table (PAT)</div>
                            <table class="nat-table" id="nat-table">
                                <tr><th>Private IP</th><th>Private Port</th><th>Public Port</th><th>Target IP</th></tr>
                                <!-- Rows injected during anim -->
                            </table>
                        </div>
                    </div>

                    <!-- WAN Zone -->
                    <div class="col-span-1 bg-slate-900/50 border-2 border-dashed border-slate-600 rounded-xl p-4 flex flex-col items-center justify-center relative">
                        <div class="absolute -top-3 right-4 bg-slate-800 px-2 text-xs font-bold text-slate-400">אינטרנט (WAN)</div>
                        
                        <div class="nat-node" id="node-server">
                            <div class="nat-icon nat-server"><i class="fas fa-server"></i></div>
                            <span class="font-bold text-emerald-400 mt-1 text-[10px]">Google Server</span>
                            <div class="text-[10px] font-mono text-slate-400 text-center mt-1">IP: 8.8.8.8<br>Port: 443</div>
                        </div>
                    </div>

                    <div id="nat-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>

                </div>

                <div class="mt-6 bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-300 shadow-inner" id="nat-log">
                    <span class="text-blue-400 font-bold">הוראה:</span> בחר מחשב ולחץ "גלוש" כדי לראות כיצד הנתב מתרגם את כתובת ה-IP הפרטית לכתובת ציבורית, ומקצה פורט ציבורי זמני כדי לדעת למי להחזיר את התשובה (PAT).
                </div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('btn-nat-send1').addEventListener('click', () => {
            this.runFlow(1, '192.168.1.10', '5000', '40001');
        });
        document.getElementById('btn-nat-send2').addEventListener('click', () => {
            // Note PC2 also uses port 5000 internally! NAT must assign a different public port.
            this.runFlow(2, '192.168.1.11', '5000', '40002');
        });
    }

    log(msg, type='info') {
        const colors = { info: 'text-blue-400', success: 'text-emerald-400', warn: 'text-amber-400', err: 'text-rose-400' };
        document.getElementById('nat-log').innerHTML = `<span class="${colors[type]} font-bold">${msg}</span>`;
    }

    createPkt(ipSrc, portSrc, ipDst, portDst) {
        const p = document.createElement('div');
        p.className = 'nat-pkt';
        p.innerHTML = `
            <div class="text-blue-600">SIP: ${ipSrc}:${portSrc}</div>
            <div class="text-emerald-600">DIP: ${ipDst}:${portDst}</div>
        `;
        return p;
    }

    async runFlow(pcId, privIp, privPort, pubPort) {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('nat-msg-container');
        cont.innerHTML = '';
        
        const rPubIp = '82.166.45.10';
        const srvIp = '8.8.8.8';
        const srvPort = '443';

        const pcBtn = document.getElementById(`node-pc${pcId}`);
        const rtrNode = document.getElementById('node-router');
        const srvNode = document.getElementById('node-server');

        // approx coords
        const pcRect = pcBtn.getBoundingClientRect();
        const rtrRect = rtrNode.getBoundingClientRect();
        const srvRect = srvNode.getBoundingClientRect();
        const contRect = cont.getBoundingClientRect();

        const getPos = (rect) => ({
            x: rect.left - contRect.left + (rect.width/2),
            y: rect.top - contRect.top + (rect.height/2)
        });

        const pPos = getPos(pcRect);
        const rPos = getPos(rtrRect);
        const sPos = getPos(srvRect);

        // --- OUTBOUND ---
        this.log(`PC ${pcId} יוזם התקשרות. חבילה נשלחת לנתב עם SIP פרטי (${privIp}).`, 'info');
        
        let pkt = this.createPkt(privIp, privPort, srvIp, srvPort);
        pkt.style.left = pPos.x + 'px'; pkt.style.top = pPos.y + 'px';
        cont.appendChild(pkt);

        setTimeout(() => pkt.style.opacity = '1', 50);
        setTimeout(() => { pkt.style.left = rPos.x - 70 + 'px'; pkt.style.top = rPos.y - 30 + 'px'; }, 100);
        await sleep(1200);

        // NAT Translation
        this.log(`הנתב מבצע NAT/PAT: מחליף את ה-SIP הפרטי ב-SIP ציבורי, ומקצה Port ציבורי מיוחד (${pubPort}) כדי לזכור שזה שייך ל-PC ${pcId}.`, 'warn');
        
        // Add to table
        const tbl = document.getElementById('nat-table');
        const rowId = `nat-row-${pcId}`;
        let row = document.getElementById(rowId);
        if(!row) {
            row = document.createElement('tr');
            row.id = rowId;
            tbl.appendChild(row);
        }
        row.innerHTML = `<td>${privIp}</td><td>${privPort}</td><td class="font-bold text-amber-400">${pubPort}</td><td>${srvIp}</td>`;
        row.className = 'active-row';

        pkt.innerHTML = `
            <div class="text-blue-600">SIP: <span class="nat-pkt-highlight">${rPubIp}:${pubPort}</span></div>
            <div class="text-emerald-600">DIP: ${srvIp}:${srvPort}</div>
        `;
        await sleep(2000);

        this.log(`החבילה המעודכנת נשלחת לאינטרנט. מבחינת השרת של גוגל, הבקשה הגיעה מ-${rPubIp}. הוא לא יודע על קיומו של ${privIp}.`, 'info');
        setTimeout(() => { pkt.style.left = sPos.x - 100 + 'px'; pkt.style.top = sPos.y - 20 + 'px'; }, 100);
        await sleep(1200);
        pkt.style.opacity = '0';
        await sleep(500);

        // --- INBOUND ---
        this.log(`השרת משיב! הוא שולח את התשובה לכתובת הציבורית ול-Port שממנו קיבל (${pubPort}).`, 'success');
        let reply = this.createPkt(srvIp, srvPort, rPubIp, pubPort);
        reply.style.left = sPos.x - 100 + 'px'; reply.style.top = sPos.y + 20 + 'px';
        cont.appendChild(reply);

        setTimeout(() => reply.style.opacity = '1', 50);
        setTimeout(() => { reply.style.left = rPos.x + 30 + 'px'; reply.style.top = rPos.y + 20 + 'px'; }, 100);
        await sleep(1200);

        this.log(`הנתב מחפש את הפורט ${pubPort} בטבלת ה-NAT שלו, ומוצא שהוא שייך ל-PC ${pcId}. הוא מבצע תרגום הפוך!`, 'warn');
        reply.innerHTML = `
            <div class="text-blue-600">SIP: ${srvIp}:${srvPort}</div>
            <div class="text-emerald-600">DIP: <span class="nat-pkt-highlight">${privIp}:${privPort}</span></div>
        `;
        await sleep(2000);

        this.log(`התשובה הועברה בהצלחה למחשב המקורי בתוך ה-LAN.`, 'success');
        setTimeout(() => { reply.style.left = pPos.x + 30 + 'px'; reply.style.top = pPos.y + 30 + 'px'; }, 100);
        await sleep(1200);
        
        reply.style.opacity = '0';
        row.className = '';
        setTimeout(() => { cont.innerHTML = ''; this.state.isAnimating = false; }, 1000);
    }
}

window.DeepNATSimulator = DeepNATSimulator;
