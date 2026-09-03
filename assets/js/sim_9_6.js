/**
 * Simulation 9.6: Intrusion Prevention Systems (IPS)
 * 
 * Demonstrates the power of Deep Packet Inspection (DPI) and IPS.
 * Compares a standard Firewall (checks ports/IPs only) vs an IPS 
 * (checks payloads for signatures and anomalies).
 * 
 * Features:
 * - Dynamic payload inspection visualizer
 * - Real-time packet interception and dropping
 * - Signature-based detection (SQLi)
 * - Detailed logs and DOM-based physics
 */

(function initSim96() {
    
    // ---------------------------------------------------------
    // 1. CONFIGURATION
    // ---------------------------------------------------------
    const CONFIG = {
        containerId: 'sim-container-9-6',
        colors: {
            bg: '#0f172a',
            fw: '#6366f1',
            ips: '#06b6d4',
            client: '#3b82f6',
            server: '#8b5cf6',
            hacker: '#ef4444',
            packetNorm: '#10b981',
            packetMal: '#dc2626'
        }
    };

    const PACKET_TYPES = {
        NORMAL: { name: 'Normal Traffic', payload: 'GET /index.html HTTP/1.1', type: 'normal' },
        SQLI:   { name: 'SQL Injection', payload: "GET /login?user=' OR 1=1--", type: 'sqli', signature: "OR 1=1" },
        MALWARE:{ name: 'Malware Download', payload: "GET /payload.exe", type: 'malware', signature: ".exe" },
        ZERO:   { name: 'Zero-Day Anomaly', payload: "UNKNOWN_PROTOCOL_0x44", type: 'zero', anomaly: true }
    };

    // ---------------------------------------------------------
    // 2. STATE MANAGEMENT
    // ---------------------------------------------------------
    class IPSState {
        constructor() {
            this.mode = 'FW_ONLY'; // FW_ONLY or IPS_ACTIVE
            this.packets = [];
            this.logs = [];
            this.stats = { passed: 0, droppedFW: 0, droppedIPS: 0 };
            this.listeners = [];
        }

        setMode(mode) {
            this.mode = mode;
            this.log(`Security Mode changed to: ${mode.replace('_', ' ')}`, 'system');
            this.notify();
        }

        log(msg, type = 'info') {
            this.logs.unshift({ msg, type, time: new Date().toLocaleTimeString() });
            if (this.logs.length > 50) this.logs.pop();
            this.notify();
        }

        updateStat(type) {
            if (this.stats[type] !== undefined) this.stats[type]++;
            this.notify();
        }

        subscribe(listener) {
            this.listeners.push(listener);
        }

        notify() {
            this.listeners.forEach(l => l(this));
        }
    }

    // ---------------------------------------------------------
    // 3. UI RENDERING & LOGIC
    // ---------------------------------------------------------
    class IPSUI {
        constructor(state) {
            this.state = state;
            this.container = document.getElementById(CONFIG.containerId);
            this.elements = {};
            this.isAnimating = false;
            
            if (!this.container) return;
            this.buildLayout();
            this.state.subscribe(() => this.updateUI());
        }

        buildLayout() {
            this.container.innerHTML = '';
            this.container.className = 'w-full bg-slate-900 rounded-xl border border-slate-700 shadow-2xl flex flex-col font-sans relative overflow-hidden';
            this.container.style.minHeight = '500px';

            // Top Bar
            const header = document.createElement('div');
            header.className = 'bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center z-20 relative';
            
            header.innerHTML = `
                <div>
                    <h3 class="text-white font-bold text-lg"><i class="fas fa-search text-cyan-400 mr-2"></i> Deep Packet Inspection (DPI)</h3>
                    <p class="text-sm text-slate-400">Firewall vs Intrusion Prevention System</p>
                </div>
            `;

            const modeToggle = document.createElement('div');
            modeToggle.className = 'flex bg-slate-900 rounded-lg p-1 border border-slate-600';
            
            this.elements.btnFwOnly = this.createButton('Firewall Only (Port Check)', () => this.state.setMode('FW_ONLY'), 'px-4 py-2 rounded text-sm font-bold transition-all');
            this.elements.btnIpsActive = this.createButton('IPS Active (Deep Inspection)', () => this.state.setMode('IPS_ACTIVE'), 'px-4 py-2 rounded text-sm font-bold transition-all');
            
            modeToggle.appendChild(this.elements.btnFwOnly);
            modeToggle.appendChild(this.elements.btnIpsActive);
            header.appendChild(modeToggle);

            this.container.appendChild(header);

            // Main View
            const mainContent = document.createElement('div');
            mainContent.className = 'flex-1 flex flex-col lg:flex-row relative z-10';

            // Left Panel (Injector)
            const leftPanel = document.createElement('div');
            leftPanel.className = 'w-full lg:w-1/4 bg-slate-800/50 p-4 border-r border-slate-700 flex flex-col gap-4 z-20';
            leftPanel.innerHTML = `<h4 class="text-white font-bold mb-2 border-b border-slate-600 pb-2">Inject Traffic (Port 80)</h4>`;

            Object.values(PACKET_TYPES).forEach(p => {
                const color = p.type === 'normal' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500';
                const btn = this.createButton(
                    `<strong>${p.name}</strong><br><span class="text-[10px] font-normal opacity-80">${p.payload}</span>`, 
                    () => this.injectPacket(p), 
                    `w-full ${color} text-white p-3 rounded shadow text-left leading-tight`
                );
                leftPanel.appendChild(btn);
            });

            // Stats
            this.elements.stats = document.createElement('div');
            this.elements.stats.className = 'mt-auto bg-slate-900 p-3 rounded-lg border border-slate-700 text-xs text-slate-300 font-mono space-y-1';
            leftPanel.appendChild(this.elements.stats);

            // Center Panel (Topology & Inspection Window)
            const centerPanel = document.createElement('div');
            centerPanel.className = 'w-full lg:w-2/4 relative min-h-[400px] flex flex-col bg-slate-900 overflow-hidden';
            
            // Inspection Window (Top of center)
            const inspectWin = document.createElement('div');
            inspectWin.className = 'h-24 bg-slate-800 border-b border-slate-700 flex items-center justify-center p-4 relative';
            inspectWin.innerHTML = `<div class="absolute top-2 left-2 text-[10px] text-slate-500 font-bold uppercase">Scanner Engine (RAM)</div>`;
            
            this.elements.scannerText = document.createElement('div');
            this.elements.scannerText.className = 'text-xl font-mono text-slate-600 opacity-50 transition-colors font-bold tracking-wider';
            this.elements.scannerText.innerText = '[ AWAITING PACKET ]';
            inspectWin.appendChild(this.elements.scannerText);
            centerPanel.appendChild(inspectWin);

            // Topology Space
            this.elements.topology = document.createElement('div');
            this.elements.topology.className = 'flex-1 relative';
            
            // Draw Nodes
            this.nodeEls = {};
            this.nodeEls.hacker = this.drawNode(this.elements.topology, 'left-8 top-1/2 -translate-y-1/2', 'fa-user-secret', CONFIG.colors.hacker, 'Internet');
            this.nodeEls.server = this.drawNode(this.elements.topology, 'right-8 top-1/2 -translate-y-1/2', 'fa-server', CONFIG.colors.server, 'Web Server');
            
            // FW/IPS Engine Gate
            this.elements.gate = document.createElement('div');
            this.elements.gate.className = 'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-64 rounded-xl flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(0,0,0,0.5)] z-20 border-2 bg-opacity-20 backdrop-blur-sm';
            this.elements.gate.innerHTML = `
                <div class="flex flex-col items-center justify-center space-y-4">
                    <div id="icon-fw" class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg"><i class="fas fa-shield-alt text-white text-sm"></i></div>
                    <div id="icon-ips" class="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shadow-lg transition-colors duration-300"><i class="fas fa-search text-white text-sm"></i></div>
                </div>
            `;
            this.elements.topology.appendChild(this.elements.gate);

            centerPanel.appendChild(this.elements.topology);

            // Right Panel (Logs)
            const rightPanel = document.createElement('div');
            rightPanel.className = 'w-full lg:w-1/4 bg-black/90 p-4 border-l border-slate-700 flex flex-col z-20';
            rightPanel.innerHTML = `<h4 class="text-white font-bold mb-2 border-b border-slate-700 pb-2">IPS Console</h4>`;
            
            this.elements.logs = document.createElement('div');
            this.elements.logs.className = 'flex-1 overflow-y-auto font-mono text-xs flex flex-col gap-1 pr-2';
            rightPanel.appendChild(this.elements.logs);

            mainContent.appendChild(leftPanel);
            mainContent.appendChild(centerPanel);
            mainContent.appendChild(rightPanel);
            this.container.appendChild(mainContent);

            this.updateUI();
        }

        drawNode(parent, positionClass, icon, color, label) {
            const el = document.createElement('div');
            el.className = `absolute ${positionClass} w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg border-2 z-30 bg-slate-800`;
            el.style.borderColor = color;
            el.innerHTML = `
                <i class="fas ${icon} text-3xl mb-2" style="color: ${color}"></i>
                <span class="text-[10px] font-bold uppercase">${label}</span>
            `;
            parent.appendChild(el);
            return el;
        }

        createButton(html, onClick, classes) {
            const btn = document.createElement('button');
            btn.className = classes;
            btn.innerHTML = html;
            btn.onclick = onClick;
            return btn;
        }

        updateUI() {
            // Mode Toggles
            if (this.state.mode === 'FW_ONLY') {
                this.elements.btnFwOnly.className = 'px-4 py-2 rounded text-sm font-bold text-white bg-slate-700 shadow-inner transition-all';
                this.elements.btnIpsActive.className = 'px-4 py-2 rounded text-sm font-bold text-slate-500 hover:text-slate-300 transition-all';
                
                this.elements.gate.style.borderColor = CONFIG.colors.fw;
                this.elements.gate.style.backgroundColor = CONFIG.colors.fw + '20';
                
                const ipsIcon = this.elements.gate.querySelector('#icon-ips');
                if(ipsIcon) ipsIcon.className = 'w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shadow-lg transition-colors duration-300';
            } else {
                this.elements.btnFwOnly.className = 'px-4 py-2 rounded text-sm font-bold text-slate-500 hover:text-slate-300 transition-all';
                this.elements.btnIpsActive.className = 'px-4 py-2 rounded text-sm font-bold text-white bg-cyan-600 shadow-inner transition-all';
                
                this.elements.gate.style.borderColor = CONFIG.colors.ips;
                this.elements.gate.style.backgroundColor = CONFIG.colors.ips + '20';
                
                const ipsIcon = this.elements.gate.querySelector('#icon-ips');
                if(ipsIcon) ipsIcon.className = 'w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center shadow-[0_0_15px_#06b6d4] transition-colors duration-300 animate-pulse';
            }

            // Stats
            this.elements.stats.innerHTML = `
                <div><span class="text-emerald-400 font-bold">Passed:</span> ${this.state.stats.passed}</div>
                <div><span class="text-slate-500 font-bold">FW Dropped:</span> ${this.state.stats.droppedFW}</div>
                <div><span class="text-cyan-400 font-bold">IPS Blocked:</span> ${this.state.stats.droppedIPS}</div>
            `;

            // Logs
            this.elements.logs.innerHTML = '';
            this.state.logs.forEach(log => {
                const row = document.createElement('div');
                let color = 'text-slate-400';
                if(log.type === 'success') color = 'text-emerald-400 font-bold';
                if(log.type === 'danger') color = 'text-red-400 font-bold';
                if(log.type === 'warning') color = 'text-amber-400';
                if(log.type === 'system') color = 'text-cyan-400 italic font-bold';
                
                row.className = `${color} border-b border-slate-800 pb-1 mb-1`;
                row.innerHTML = `<span class="text-slate-600">[${log.time}]</span> ${log.msg}`;
                this.elements.logs.appendChild(row);
            });
        }

        async injectPacket(packetDef) {
            if (this.isAnimating) return;
            this.isAnimating = true;

            this.state.log(`--- INJECT: ${packetDef.name} ---`, 'system');
            
            // Create Packet Visual
            const pEl = document.createElement('div');
            pEl.className = 'absolute w-8 h-6 rounded shadow-lg flex items-center justify-center z-40 transition-all border border-white/50 bg-white';
            
            const parentRect = this.elements.topology.getBoundingClientRect();
            const startRect = this.nodeEls.hacker.getBoundingClientRect();
            const endRect = this.nodeEls.server.getBoundingClientRect();
            const gateRect = this.elements.gate.getBoundingClientRect();

            const startX = startRect.left - parentRect.left + startRect.width / 2;
            const startY = startRect.top - parentRect.top + startRect.height / 2;
            
            const endX = endRect.left - parentRect.left + endRect.width / 2;
            const endY = endRect.top - parentRect.top + endRect.height / 2;

            const gateX = gateRect.left - parentRect.left + gateRect.width / 2;

            pEl.style.left = `${startX}px`;
            pEl.style.top = `${startY}px`;
            pEl.style.transform = 'translate(-50%, -50%)';
            this.elements.topology.appendChild(pEl);

            // Reset Scanner
            this.elements.scannerText.innerText = '[ SCANNING... ]';
            this.elements.scannerText.className = 'text-xl font-mono text-amber-500 font-bold tracking-wider animate-pulse';

            // Phase 1: Move to Gate
            pEl.getBoundingClientRect(); // force reflow
            pEl.style.transition = `left 600ms linear, top 600ms linear`;
            pEl.style.left = `${gateX}px`;

            await this.sleep(600);

            // Phase 2: Inspection at Gate
            this.state.log(`FW: Port 80 Allowed. Checking Payload...`, 'info');
            
            let allowed = true;

            if (this.state.mode === 'FW_ONLY') {
                // FW Only doesn't read the payload string
                this.elements.scannerText.innerText = 'PAYLOAD IGNORED (FW Mode)';
                this.elements.scannerText.className = 'text-xl font-mono text-slate-500 font-bold tracking-wider';
                await this.sleep(500);
            } else {
                // IPS Active
                this.elements.scannerText.innerText = `PAYLOAD: ${packetDef.payload}`;
                this.elements.scannerText.className = 'text-xl font-mono text-cyan-400 font-bold tracking-wider';
                
                await this.sleep(800); // simulate deep inspection time
                
                if (packetDef.signature) {
                    allowed = false;
                    this.state.log(`IPS ALERT: Signature Match [${packetDef.signature}]`, 'danger');
                    this.elements.scannerText.innerHTML = `PAYLOAD: ${packetDef.payload} <br><span class="text-red-500 bg-red-900/30 px-2 rounded">SIGNATURE DETECTED</span>`;
                } else if (packetDef.anomaly) {
                    allowed = false;
                    this.state.log(`IPS ALERT: Protocol Anomaly Detected!`, 'danger');
                    this.elements.scannerText.innerHTML = `PAYLOAD: ${packetDef.payload} <br><span class="text-amber-500 bg-amber-900/30 px-2 rounded">BEHAVIOR ANOMALY</span>`;
                } else {
                    this.state.log(`IPS: Payload clean.`, 'success');
                    this.elements.scannerText.className = 'text-xl font-mono text-emerald-400 font-bold tracking-wider';
                }
            }

            // Phase 3: Action
            if (allowed) {
                this.elements.gate.style.backgroundColor = 'rgba(16, 185, 129, 0.3)';
                pEl.style.backgroundColor = CONFIG.colors.packetNorm;
                
                pEl.style.transition = `left 600ms ease-out, top 600ms ease-out`;
                pEl.style.left = `${endX}px`;
                
                await this.sleep(600);
                
                pEl.remove();
                this.elements.gate.style.backgroundColor = '';
                
                if (packetDef.type !== 'normal') {
                    this.state.log('CRITICAL: Server received malicious payload!', 'danger');
                    this.nodeEls.server.style.backgroundColor = 'rgba(239,68,68,0.5)';
                    setTimeout(() => this.nodeEls.server.style.backgroundColor = '#1e293b', 1000);
                } else {
                    this.state.log('Request processed successfully.', 'success');
                }
                this.state.updateStat('passed');

            } else {
                // Dropped
                this.elements.gate.style.backgroundColor = 'rgba(239, 68, 68, 0.4)';
                pEl.style.backgroundColor = CONFIG.colors.packetMal;
                
                pEl.style.transform = 'translate(-50%, -50%) scale(2)';
                pEl.style.opacity = '0';
                
                await this.sleep(300);
                pEl.remove();
                this.elements.gate.style.backgroundColor = '';
                this.state.log('IPS actively DROPPED the connection.', 'success');
                this.state.updateStat('droppedIPS');
            }

            await this.sleep(500);
            this.elements.scannerText.innerText = '[ AWAITING PACKET ]';
            this.elements.scannerText.className = 'text-xl font-mono text-slate-600 opacity-50 transition-colors font-bold tracking-wider';
            
            this.updateUI(); // to reset classes
            this.isAnimating = false;
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (!document.getElementById(CONFIG.containerId)) return;
        const state = new IPSState();
        new IPSUI(state);
    });

})();
