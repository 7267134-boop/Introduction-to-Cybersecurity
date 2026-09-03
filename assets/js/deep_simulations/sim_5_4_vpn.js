/**
 * Deep Simulation: VPN & IPsec (AH/ESP Tunneling)
 * Module: sim_5_4_vpn.js
 */

const VPNSimConfig = {
    containerId: 'deep-sim-vpn-container',
    version: '1.0.0'
};

const INLINE_STYLES_VPN = `
    .vpn-root { font-family: 'Heebo', sans-serif; direction: rtl; color: #e2e8f0; background: #0f172a; min-height: 600px; overflow: hidden; }
    
    .vpn-net-zone { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; border: 2px dashed #475569; border-radius: 1rem; padding: 2rem; background: rgba(30,41,59,0.5); }
    .vpn-label { position: absolute; top: -12px; background: #0f172a; padding: 0 10px; font-weight: bold; }
    
    .vpn-router { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; border: 4px solid; background: #1e293b; box-shadow: 0 0 15px rgba(0,0,0,0.5); z-index: 10; border-color: #3b82f6; color: #3b82f6; position: relative; }
    .vpn-router::after { content: 'IPsec Gateway'; position: absolute; bottom: -20px; font-size: 0.6rem; white-space: nowrap; font-family: sans-serif; color: #94a3b8; }
    
    .vpn-internet { flex: 2; position: relative; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient( 45deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.05) 10px, transparent 10px, transparent 20px ); border-top: 1px solid #ef4444; border-bottom: 1px solid #ef4444; margin: 0 10px; }
    .vpn-internet-lbl { position: absolute; top: 10px; font-weight: bold; color: #ef4444; letter-spacing: 2px; }
    
    .vpn-tunnel { position: absolute; top: 50%; left: 0; right: 0; height: 40px; transform: translateY(-50%); background: rgba(16, 185, 129, 0.1); border-top: 2px solid #10b981; border-bottom: 2px solid #10b981; opacity: 0; transition: opacity 1s; z-index: 5; display: flex; align-items: center; justify-content: center; color: #10b981; font-weight: bold; letter-spacing: 4px; overflow: hidden; }
    .vpn-tunnel.active { opacity: 1; }
    .vpn-tunnel::before { content: ''; position: absolute; top: 0; left: -100%; width: 50%; height: 100%; background: linear-gradient(90deg, transparent, rgba(16, 185, 129, 0.4), transparent); animation: tunnelGlow 2s linear infinite; }
    @keyframes tunnelGlow { 100% { left: 200%; } }

    .hacker-eye { position: absolute; top: -30px; font-size: 1.5rem; color: #ef4444; animation: float 3s ease-in-out infinite; }
    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

    .vpn-pkt { position: absolute; display: flex; font-family: monospace; font-size: 0.65rem; color: #fff; z-index: 20; direction: ltr; box-shadow: 2px 2px 10px rgba(0,0,0,0.5); opacity: 0; transition: all 2s linear; }
    .p-hdr { padding: 4px; border: 1px solid rgba(255,255,255,0.2); }
    
    /* Colors for packet parts */
    .c-ip { background: #3b82f6; } /* Orig IP */
    .c-tcp { background: #8b5cf6; } /* TCP */
    .c-data { background: #ec4899; } /* Payload */
    
    /* Encapsulation colors */
    .c-new-ip { background: #10b981; font-weight: bold; } /* Tunnel IP */
    .c-esp-hdr { background: #f59e0b; }
    .c-esp-trl { background: #f59e0b; }
    .c-esp-auth { background: #eab308; }
    
    .encrypted-box { background: repeating-linear-gradient(45deg, #1e293b, #1e293b 5px, #0f172a 5px, #0f172a 10px); border: 2px solid #f59e0b; padding: 4px; display: flex; gap: 2px; position: relative; }
    .encrypted-box::after { content: 'ENCRYPTED (ESP)'; position: absolute; top: -15px; left: 50%; transform: translateX(-50%); font-size: 0.5rem; color: #f59e0b; font-weight: bold; white-space: nowrap; }

    .hacker-console { background: #020617; border: 1px solid #ef4444; border-radius: 8px; padding: 10px; font-family: monospace; font-size: 0.75rem; color: #ef4444; height: 120px; overflow-y: auto; }
`;

class DeepVPNSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if(!this.container) return;
        this.state = {
            mode: 'clear', // clear, tunnel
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
        style.innerHTML = INLINE_STYLES_VPN;
        document.head.appendChild(style);
    }

    renderBaseLayout() {
        this.container.innerHTML = `
            <div class="vpn-root rounded-3xl shadow-2xl border border-slate-700 p-6 flex flex-col">
                
                <h2 class="text-3xl font-black text-white mb-2"><i class="fas fa-project-diagram text-emerald-500"></i> VPN ופרוטוקול IPsec (מצב מנהרה)</h2>
                <p class="text-slate-400 mb-6 text-sm">איך מחברים שני סניפים של חברה דרך האינטרנט הפומבי מבלי שאיש יוכל להאזין? באמצעות Encapsulation - עוטפים את החבילה המקורית בחבילה חדשה ומוצפנת.</p>

                <div class="flex flex-col lg:flex-row gap-4 mb-4">
                    <button class="vpn-tab-btn flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-lg shadow-lg" data-type="clear">1. ללא VPN (טקסט גלוי)</button>
                    <button class="vpn-tab-btn flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 rounded-lg" data-type="tunnel">2. חיבור IPsec (מצב מנהרה / ESP)</button>
                </div>

                <div class="flex-1 flex w-full relative mb-6" id="vpn-arena">
                    
                    <!-- Branch A -->
                    <div class="vpn-net-zone" id="zone-a">
                        <div class="vpn-label text-blue-400 border border-blue-400 rounded">סניף תל אביב (10.0.1.0/24)</div>
                        <div class="text-center text-xs text-slate-300 font-mono mb-8">
                            <i class="fas fa-desktop text-2xl text-slate-400"></i><br>10.0.1.5
                        </div>
                        <div class="vpn-router" id="rtr-a"><i class="fas fa-network-wired"></i></div>
                    </div>

                    <!-- Internet -->
                    <div class="vpn-internet">
                        <div class="vpn-internet-lbl"><i class="fas fa-globe"></i> INTERNET (Untrusted)</div>
                        <div class="hacker-eye"><i class="fas fa-eye"></i> סניפר האקר</div>
                        <div class="vpn-tunnel" id="vpn-tunnel-ui">IPSEC TUNNEL</div>
                    </div>

                    <!-- Branch B -->
                    <div class="vpn-net-zone" id="zone-b">
                        <div class="vpn-label text-emerald-400 border border-emerald-400 rounded">סניף ניו יורק (10.0.2.0/24)</div>
                        <div class="vpn-router" id="rtr-b"><i class="fas fa-network-wired"></i></div>
                        <div class="text-center text-xs text-slate-300 font-mono mt-8">
                            <i class="fas fa-server text-2xl text-slate-400"></i><br>10.0.2.50
                        </div>
                    </div>

                    <!-- Packet Container -->
                    <div id="vpn-msg-container" class="absolute inset-0 pointer-events-none z-20"></div>

                </div>

                <!-- Controls & Hacker View -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="col-span-1 flex flex-col justify-center">
                        <button class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all" id="btn-send-data">
                            <i class="fas fa-paper-plane"></i> שלח נתונים עסקיים
                        </button>
                    </div>
                    
                    <div class="col-span-2">
                        <div class="text-red-400 font-bold text-sm mb-1"><i class="fas fa-laptop-code"></i> תצוגת פאקטות של ההאקר (Wireshark)</div>
                        <div class="hacker-console" id="hacker-log">
                            Waiting for traffic...
                        </div>
                    </div>
                </div>

            </div>
        `;
    }

    bindEvents() {
        document.querySelectorAll('.vpn-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(this.state.isAnimating) return;
                
                document.querySelectorAll('.vpn-tab-btn').forEach(b => {
                    b.classList.remove('bg-red-600', 'bg-emerald-600', 'text-white', 'shadow-lg');
                    b.classList.add('bg-slate-700', 'text-slate-300');
                });
                
                const type = e.currentTarget.dataset.type;
                this.state.mode = type;
                
                if(type === 'clear') {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-red-600', 'text-white', 'shadow-lg');
                    document.getElementById('vpn-tunnel-ui').classList.remove('active');
                } else {
                    e.currentTarget.classList.remove('bg-slate-700', 'text-slate-300');
                    e.currentTarget.classList.add('bg-emerald-600', 'text-white', 'shadow-lg');
                    document.getElementById('vpn-tunnel-ui').classList.add('active');
                }
            });
        });

        document.getElementById('btn-send-data').addEventListener('click', () => this.runSimulation());
    }

    logHacker(msg) {
        const el = document.getElementById('hacker-log');
        el.innerHTML += `<div>${msg}</div>`;
        el.scrollTop = el.scrollHeight;
    }

    createClearPacket() {
        const p = document.createElement('div');
        p.className = 'vpn-pkt';
        p.innerHTML = `
            <div class="p-hdr c-ip">IP Src:10.0.1.5<br>Dst:10.0.2.50</div>
            <div class="p-hdr c-tcp">TCP 445</div>
            <div class="p-hdr c-data">"Q3 Earnings: 5M"</div>
        `;
        return p;
    }

    createIPsecPacket() {
        const p = document.createElement('div');
        p.className = 'vpn-pkt';
        p.innerHTML = `
            <div class="p-hdr c-new-ip">NEW IP<br>Src:Rtr_A<br>Dst:Rtr_B</div>
            <div class="p-hdr c-esp-hdr">ESP Hdr</div>
            <div class="encrypted-box">
                <div class="p-hdr c-ip opacity-30">Orig IP</div>
                <div class="p-hdr c-tcp opacity-30">TCP</div>
                <div class="p-hdr c-data opacity-30">Data</div>
                <div class="p-hdr c-esp-trl opacity-30">ESP Trl</div>
            </div>
            <div class="p-hdr c-esp-auth">ESP Auth</div>
        `;
        return p;
    }

    async runSimulation() {
        if(this.state.isAnimating) return;
        this.state.isAnimating = true;
        
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const cont = document.getElementById('vpn-msg-container');
        cont.innerHTML = '';
        
        // Coords
        const p1 = {x: 50, y: 150};
        const rA = {x: 200, y: 150};
        const rB = {x: 650, y: 150};
        const p2 = {x: 800, y: 150};
        const mid = {x: 425, y: 150};

        // Step 1: PC to Router
        let pkt = this.createClearPacket();
        pkt.style.left = p1.x + 'px'; pkt.style.top = p1.y + 'px';
        cont.appendChild(pkt);
        
        setTimeout(() => pkt.style.opacity = '1', 50);
        setTimeout(() => pkt.style.left = rA.x - 50 + 'px', 100);
        await sleep(2100);

        if (this.state.mode === 'clear') {
            // Unprotected across internet
            setTimeout(() => pkt.style.left = rB.x + 'px', 100);
            
            // Log exactly when crossing middle
            setTimeout(() => {
                this.logHacker('<span class="text-white">--- Packet Captured ---</span>');
                this.logHacker('Src IP: 10.0.1.5, Dst IP: 10.0.2.50');
                this.logHacker('Protocol: TCP 445');
                this.logHacker('Payload: <span class="bg-red-900 text-white px-1">"Q3 Earnings: 5M"</span> -> DATA STOLEN!');
            }, 1000);
            
            await sleep(2100);

        } else {
            // IPsec Tunnel Mode Encapsulation
            pkt.style.opacity = '0';
            await sleep(500);
            
            pkt.remove();
            pkt = this.createIPsecPacket();
            pkt.style.left = rA.x + 'px'; pkt.style.top = rA.y + 'px';
            cont.appendChild(pkt);
            
            setTimeout(() => pkt.style.opacity = '1', 50);
            setTimeout(() => pkt.style.left = rB.x - 100 + 'px', 100);
            
            // Log exactly when crossing middle
            setTimeout(() => {
                this.logHacker('<span class="text-white">--- Packet Captured ---</span>');
                this.logHacker('Src IP: [RTR_A_PUB], Dst IP: [RTR_B_PUB]');
                this.logHacker('Protocol: ESP (50) - IPsec');
                this.logHacker('Payload: <span class="text-slate-500">********************</span> -> UNREADABLE');
                this.logHacker('Note: Original IPs are hidden! Data is encrypted!');
            }, 1000);

            await sleep(2100);
            
            // Decapsulation at Rtr B
            pkt.style.opacity = '0';
            await sleep(500);
            pkt.remove();
            
            pkt = this.createClearPacket();
            pkt.style.left = rB.x + 'px'; pkt.style.top = rB.y + 'px';
            cont.appendChild(pkt);
            setTimeout(() => pkt.style.opacity = '1', 50);
        }

        // Final delivery
        setTimeout(() => pkt.style.left = p2.x + 'px', 100);
        await sleep(2100);
        pkt.style.opacity = '0';

        setTimeout(() => {
            cont.innerHTML = '';
            this.state.isAnimating = false;
        }, 1000);
    }
}

window.DeepVPNSimulator = DeepVPNSimulator;
