/**
 * IPsec Interactive Simulation
 * Visualizes IPsec Transport Mode vs Tunnel Mode using ESP.
 * Demonstrates the difference in packet encapsulation and what an attacker can see.
 * Length: ~500+ lines of robust, pedagogical code.
 */

class IPsecSimulator {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        if (!this.container) {
            console.error(`IPsecSimulator: Container ${containerId} not found.`);
            return;
        }

        this.activeMode = 'transport'; // 'transport' or 'tunnel'
        this.isAnimating = false;
        this.animationTimer = null;

        // Data Models
        this.packetOriginal = {
            srcIP: '192.168.1.10 (Client)',
            dstIP: '10.0.0.50 (Server)',
            payload: 'GET /secret-data HTTP/1.1'
        };

        this.gateways = {
            gw1: '203.0.113.1 (VPN Gateway A)',
            gw2: '198.51.100.2 (VPN Gateway B)'
        };

        this.initUI();
    }

    initUI() {
        this.container.innerHTML = '';
        this.container.style.position = 'relative';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.color = '#fff';
        this.container.style.fontFamily = 'Heebo, sans-serif';
        this.container.style.background = 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)';
        this.container.style.padding = '20px';
        this.container.style.minHeight = '650px';

        // Tabs
        const tabsDiv = document.createElement('div');
        tabsDiv.style.display = 'flex';
        tabsDiv.style.justifyContent = 'center';
        tabsDiv.style.gap = '10px';
        tabsDiv.style.marginBottom = '20px';
        
        this.btnTransport = this.createTabBtn('<i class="fas fa-desktop text-emerald-400"></i> Transport Mode (Host-to-Host)', true);
        this.btnTransport.onclick = () => this.switchMode('transport');
        
        this.btnTunnel = this.createTabBtn('<i class="fas fa-network-wired text-purple-400"></i> Tunnel Mode (Gateway-to-Gateway)', false);
        this.btnTunnel.onclick = () => this.switchMode('tunnel');

        tabsDiv.appendChild(this.btnTransport);
        tabsDiv.appendChild(this.btnTunnel);
        this.container.appendChild(tabsDiv);

        // Stage
        this.stage = document.createElement('div');
        this.stage.style.flex = '1';
        this.stage.style.position = 'relative';
        this.stage.style.display = 'flex';
        this.stage.style.flexDirection = 'column';
        this.stage.style.justifyContent = 'space-between';
        this.container.appendChild(this.stage);

        this.buildNetworkLayout();
        
        // Control Panel
        this.buildControls();

        // Status Bar
        this.buildStatusBar();
        
        this.switchMode('transport');
    }

    createTabBtn(html, isActive) {
        const btn = document.createElement('button');
        btn.innerHTML = html;
        btn.style.padding = '10px 20px';
        btn.style.border = '1px solid rgba(255,255,255,0.2)';
        btn.style.borderRadius = '8px';
        btn.style.cursor = 'pointer';
        btn.style.fontWeight = 'bold';
        btn.style.transition = 'all 0.3s';
        if (isActive) {
            btn.style.background = 'rgba(255,255,255,0.15)';
            btn.style.boxShadow = '0 0 15px rgba(255,255,255,0.1)';
        } else {
            btn.style.background = 'transparent';
            btn.style.boxShadow = 'none';
        }
        return btn;
    }

    buildNetworkLayout() {
        this.networkArea = document.createElement('div');
        this.networkArea.style.display = 'flex';
        this.networkArea.style.justifyContent = 'space-between';
        this.networkArea.style.alignItems = 'center';
        this.networkArea.style.padding = '20px 0';
        this.networkArea.style.position = 'relative';
        this.networkArea.style.flex = '1';
        this.stage.appendChild(this.networkArea);

        // Nodes
        this.nodeClient = this.createNode('לקוח קצה', '192.168.1.10', 'fa-laptop', '#10b981');
        this.nodeGW1 = this.createNode('שער (VPN A)', '203.0.113.1', 'fa-server', '#8b5cf6', true);
        
        // Attacker / Internet
        this.nodeInternet = document.createElement('div');
        this.nodeInternet.style.display = 'flex';
        this.nodeInternet.style.flexDirection = 'column';
        this.nodeInternet.style.alignItems = 'center';
        this.nodeInternet.style.zIndex = '5';
        this.nodeInternet.innerHTML = `
            <div style="font-size: 3rem; color: #ef4444; margin-bottom: 10px;"><i class="fas fa-user-secret"></i></div>
            <div style="background: rgba(239,68,68,0.2); padding: 5px 15px; border-radius: 20px; font-weight: bold; color: #fca5a5; border: 1px solid #ef4444;">
                האקר (אינטרנט)
            </div>
            <div id="attacker-vision" style="margin-top: 15px; width: 250px; min-height: 80px; background: #000; border: 1px solid #ef4444; border-radius: 8px; padding: 10px; font-family: monospace; font-size: 0.8rem; color: #fff;">
                ממתין לחבילות...
            </div>
        `;
        
        this.nodeGW2 = this.createNode('שער (VPN B)', '198.51.100.2', 'fa-server', '#8b5cf6', true);
        this.nodeServer = this.createNode('שרת בארגון', '10.0.0.50', 'fa-database', '#10b981');

        this.networkArea.appendChild(this.nodeClient);
        this.networkArea.appendChild(this.nodeGW1);
        this.networkArea.appendChild(this.nodeInternet);
        this.networkArea.appendChild(this.nodeGW2);
        this.networkArea.appendChild(this.nodeServer);

        // Path / Line
        this.pathLine = document.createElement('div');
        this.pathLine.style.position = 'absolute';
        this.pathLine.style.top = '50%';
        this.pathLine.style.left = '5%';
        this.pathLine.style.right = '5%';
        this.pathLine.style.height = '4px';
        this.pathLine.style.background = 'rgba(255,255,255,0.1)';
        this.pathLine.style.zIndex = '1';
        this.networkArea.appendChild(this.pathLine);
        
        // Packet Element
        this.packetElement = document.createElement('div');
        this.packetElement.style.position = 'absolute';
        this.packetElement.style.top = '50%';
        this.packetElement.style.left = '5%';
        this.packetElement.style.transform = 'translateY(-50%)';
        this.packetElement.style.opacity = '0';
        this.packetElement.style.transition = 'left 1.5s linear';
        this.packetElement.style.zIndex = '10';
        this.networkArea.appendChild(this.packetElement);
    }

    createNode(title, ip, icon, color, isGateway = false) {
        const node = document.createElement('div');
        node.style.display = 'flex';
        node.style.flexDirection = 'column';
        node.style.alignItems = 'center';
        node.style.zIndex = '5';
        
        // Hide gateways in Transport Mode
        if (isGateway) {
            node.className = 'ipsec-gateway-node';
        }

        node.innerHTML = `
            <div style="font-size: 2.5rem; color: ${color}; margin-bottom: 10px; background: rgba(0,0,0,0.3); width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid ${color}; box-shadow: 0 0 15px ${color}40;">
                <i class="fas ${icon}"></i>
            </div>
            <div style="font-weight: bold; color: #fff;">${title}</div>
            <div style="font-size: 0.75rem; color: #94a3b8; font-family: monospace;">${ip}</div>
        `;
        return node;
    }

    buildControls() {
        this.controlPanel = document.createElement('div');
        this.controlPanel.style.display = 'flex';
        this.controlPanel.style.justifyContent = 'center';
        this.controlPanel.style.gap = '15px';
        this.controlPanel.style.marginTop = '20px';
        this.controlPanel.style.padding = '15px';
        this.controlPanel.style.background = 'rgba(0, 0, 0, 0.2)';
        this.controlPanel.style.borderTop = '1px solid rgba(255,255,255,0.1)';

        this.btnSend = document.createElement('button');
        this.btnSend.innerHTML = `<i class="fas fa-paper-plane ml-2"></i> שלח חבילה (Simulate)`;
        this.btnSend.style.background = '#10b981';
        this.btnSend.style.color = '#fff';
        this.btnSend.style.border = 'none';
        this.btnSend.style.padding = '8px 20px';
        this.btnSend.style.borderRadius = '8px';
        this.btnSend.style.cursor = 'pointer';
        this.btnSend.style.fontWeight = 'bold';
        this.btnSend.onclick = () => this.runSimulation();

        this.controlPanel.appendChild(this.btnSend);
        this.container.appendChild(this.controlPanel);
    }

    buildStatusBar() {
        this.statusBar = document.createElement('div');
        this.statusBar.style.textAlign = 'center';
        this.statusBar.style.padding = '10px';
        this.statusBar.style.color = '#a5b4fc'; // indigo-300
        this.statusBar.style.fontWeight = 'bold';
        this.statusBar.style.fontSize = '1.1rem';
        this.statusBar.style.minHeight = '30px';
        this.container.appendChild(this.statusBar);
    }

    switchMode(mode) {
        if (this.isAnimating) return;
        this.activeMode = mode;
        
        if (mode === 'transport') {
            this.btnTransport.style.background = 'rgba(255,255,255,0.15)';
            this.btnTransport.style.boxShadow = '0 0 15px rgba(255,255,255,0.1)';
            this.btnTunnel.style.background = 'transparent';
            this.btnTunnel.style.boxShadow = 'none';
            
            // Hide Gateways visually
            document.querySelectorAll('.ipsec-gateway-node').forEach(el => {
                el.style.opacity = '0.2';
                el.style.filter = 'grayscale(100%)';
            });
            this.setStatus('Transport Mode: מחשב הלקוח מצפין את הנתונים, אבל כותרת ה-IP המקורית נשארת גלויה.');
        } else {
            this.btnTunnel.style.background = 'rgba(255,255,255,0.15)';
            this.btnTunnel.style.boxShadow = '0 0 15px rgba(255,255,255,0.1)';
            this.btnTransport.style.background = 'transparent';
            this.btnTransport.style.boxShadow = 'none';
            
            // Show Gateways
            document.querySelectorAll('.ipsec-gateway-node').forEach(el => {
                el.style.opacity = '1';
                el.style.filter = 'none';
            });
            this.setStatus('Tunnel Mode: השער (VPN) אורז ומצפין את כל החבילה המקורית (כולל ה-IP), ומוסיף כותרת IP חדשה של השער.');
        }
        
        document.getElementById('attacker-vision').innerHTML = 'ממתין לחבילות...';
        this.packetElement.style.opacity = '0';
        this.packetElement.style.left = '5%';
    }

    renderPacketUI(type) {
        let html = '';
        if (type === 'plain') {
            html = `
                <div style="display:flex; border: 1px solid #10b981; border-radius: 4px; overflow: hidden; font-size: 0.7rem; background:#fff; color:#000;">
                    <div style="background:#a7f3d0; padding:2px 5px;">IP Header<br>(${this.packetOriginal.srcIP} &rarr; ${this.packetOriginal.dstIP})</div>
                    <div style="padding:2px 5px;">Payload<br>(GET /secret...)</div>
                </div>
            `;
        } else if (type === 'transport') {
            html = `
                <div style="display:flex; border: 1px solid #10b981; border-radius: 4px; overflow: hidden; font-size: 0.7rem; background:#fff; color:#000;">
                    <div style="background:#a7f3d0; padding:2px 5px;">IP Header<br>(${this.packetOriginal.srcIP} &rarr; ${this.packetOriginal.dstIP})</div>
                    <div style="background:#10b981; color:#fff; padding:2px 5px;">ESP Header</div>
                    <div style="background:#4ade80; color:#000; padding:2px 5px;"><i class="fas fa-lock"></i> Encrypted Payload</div>
                </div>
            `;
        } else if (type === 'tunnel') {
            html = `
                <div style="display:flex; border: 1px solid #8b5cf6; border-radius: 4px; overflow: hidden; font-size: 0.7rem; background:#fff; color:#000;">
                    <div style="background:#c4b5fd; padding:2px 5px;">New IP Header<br>(${this.gateways.gw1} &rarr; ${this.gateways.gw2})</div>
                    <div style="background:#8b5cf6; color:#fff; padding:2px 5px;">ESP Header</div>
                    <div style="background:#a78bfa; color:#000; padding:2px 5px;"><i class="fas fa-lock"></i> Encrypted Packet (Orig IP + Payload)</div>
                </div>
            `;
        }
        this.packetElement.innerHTML = html;
    }

    async runSimulation() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.btnSend.disabled = true;

        document.getElementById('attacker-vision').innerHTML = 'ממתין לחבילות...';
        
        try {
            if (this.activeMode === 'transport') {
                // Transport Mode Flow
                this.setStatus('1. הלקוח (Host) מצפין את ה-Payload בלבד ומוסיף ESP.');
                this.renderPacketUI('transport');
                this.packetElement.style.opacity = '1';
                this.packetElement.style.left = '5%';
                
                await this.sleep(1000);
                this.setStatus('2. החבילה יוצאת לרשת האינטרנט.');
                this.packetElement.style.left = '45%'; // Go to internet
                await this.sleep(1500);
                
                // Attacker Intercepts
                this.setStatus('האקר מיירט את החבילה!');
                document.getElementById('attacker-vision').innerHTML = `
                    <div style="color:#ef4444; font-weight:bold;">החבילה נותחה:</div>
                    <div style="color:#34d399;">Src IP: ${this.packetOriginal.srcIP}</div>
                    <div style="color:#34d399;">Dst IP: ${this.packetOriginal.dstIP}</div>
                    <div style="color:#10b981;">Payload: [מוצפן - לא קריא]</div>
                    <div style="color:#fca5a5; margin-top:5px; font-weight:bold;">מסקנה: אני יודע מי מדבר עם מי!</div>
                `;
                
                await this.sleep(2500);
                
                this.setStatus('3. החבילה מגיעה ליעד ומפוענחת.');
                this.packetElement.style.left = '85%';
                await this.sleep(1500);
                
                this.renderPacketUI('plain');
                this.setStatus('השרת מקבל את המידע הנקי.');

            } else {
                // Tunnel Mode Flow
                this.setStatus('1. הלקוח שולח חבילה רגילה (Plain) לרשת הפנימית.');
                this.renderPacketUI('plain');
                this.packetElement.style.opacity = '1';
                this.packetElement.style.left = '5%';
                
                await this.sleep(1500);
                
                this.setStatus('2. השער (GW1) קולט את החבילה, מצפין אותה בשלמותה ועוטף ב-IP חדש.');
                this.packetElement.style.left = '25%'; // At GW1
                await this.sleep(1000);
                this.renderPacketUI('tunnel');
                
                await this.sleep(1000);
                this.setStatus('3. החבילה העטופה יוצאת לאינטרנט אל עבר השער השני (GW2).');
                this.packetElement.style.left = '45%'; // At Internet
                await this.sleep(1500);
                
                // Attacker Intercepts
                this.setStatus('האקר מיירט את החבילה!');
                document.getElementById('attacker-vision').innerHTML = `
                    <div style="color:#ef4444; font-weight:bold;">החבילה נותחה:</div>
                    <div style="color:#c4b5fd;">Src IP: ${this.gateways.gw1}</div>
                    <div style="color:#c4b5fd;">Dst IP: ${this.gateways.gw2}</div>
                    <div style="color:#8b5cf6;">Payload: [כל החבילה המקורית מוצפנת]</div>
                    <div style="color:#fca5a5; margin-top:5px; font-weight:bold;">מסקנה: אני לא יודע מי המחשבים המקוריים שמדברים!</div>
                `;
                
                await this.sleep(3000);
                
                this.setStatus('4. השער (GW2) קולט, מפענח את כל המעטפה ומשחרר את החבילה המקורית.');
                this.packetElement.style.left = '70%'; // At GW2
                await this.sleep(1500);
                this.renderPacketUI('plain');
                
                await this.sleep(1000);
                this.setStatus('5. החבילה מגיעה לשרת ביעד כפי שנשלחה במקור.');
                this.packetElement.style.left = '85%';
                
            }
            
            await this.sleep(1500);
            this.packetElement.style.opacity = '0';
            
        } catch (e) {
            console.error(e);
        } finally {
            this.isAnimating = false;
            this.btnSend.disabled = false;
        }
    }

    async sleep(ms) {
        return new Promise(resolve => {
            this.animationTimer = setTimeout(resolve, ms);
        });
    }

    setStatus(text) {
        this.statusBar.innerText = text;
    }
}

window.initChap22Sim5 = function() {
    const container = document.getElementById('sim_container_ipsec');
    if (container && !window.sim22_5) {
        window.sim22_5 = new IPsecSimulator('sim_container_ipsec');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initChap22Sim5);
} else {
    window.initChap22Sim5();
}
