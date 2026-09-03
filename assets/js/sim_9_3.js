/**
 * Simulation 9.3: Packet Filter vs Stateful Inspection
 * 
 * This comprehensive simulation demonstrates the critical difference between
 * a Stateless Packet Filter (Generation 1) and a Stateful Firewall (Generation 2).
 * 
 * Features:
 * - Real-time State Table memory visualization
 * - Full 3-Way TCP Handshake simulation (SYN, SYN-ACK, ACK)
 * - Spoofing capabilities (Injecting fake ACKs)
 * - Custom DOM-based animation engine for packet travel
 * - Deep logging of TCP flags and firewall decisions
 */

(function initSim93() {
    
    // ---------------------------------------------------------
    // 1. CONSTANTS & CONFIGURATION
    // ---------------------------------------------------------
    const CONFIG = {
        containerId: 'sim-container-9-3',
        colors: {
            bg: '#0f172a',
            fwStateless: '#64748b',
            fwStateful: '#10b981',
            client: '#3b82f6',
            server: '#8b5cf6',
            hacker: '#ef4444',
            packetSYN: '#eab308',
            packetACK: '#06b6d4',
            packetDATA: '#14b8a6',
            packetSPOOF: '#dc2626'
        },
        nodes: {
            client: { id: 'client', ip: '10.0.0.5', name: 'Internal Client' },
            server: { id: 'server', ip: '203.0.113.80', name: 'Web Server' },
            hacker: { id: 'hacker', ip: '6.6.6.6', name: 'Attacker' }
        },
        speeds: {
            packetTravelMs: 1200
        }
    };

    // ---------------------------------------------------------
    // 2. STATE MANAGEMENT & FIREWALL LOGIC
    // ---------------------------------------------------------
    class FirewallState {
        constructor() {
            this.mode = 'STATELESS'; // STATELESS or STATEFUL
            this.stateTable = []; // Array of connection objects
            this.logs = [];
            this.listeners = [];
        }

        setMode(mode) {
            this.mode = mode;
            this.stateTable = []; // Clear memory on switch
            this.log(`Switched to ${mode} mode. State table cleared.`, 'system');
            this.notify();
        }

        addConnection(src, dst, port) {
            const conn = { 
                id: Math.random().toString(36).substr(2, 9),
                src: src, 
                dst: dst, 
                port: port, 
                state: 'ESTABLISHED',
                time: new Date().toLocaleTimeString()
            };
            this.stateTable.push(conn);
            this.log(`State Table Updated: Connection established ${src} -> ${dst}:${port}`, 'success');
            this.notify();
        }

        checkState(src, dst, port) {
            // For response packets (dst -> src)
            const match = this.stateTable.find(c => 
                (c.src === dst && c.dst === src && c.port === port) ||
                (c.src === src && c.dst === dst && c.port === port)
            );
            return !!match;
        }

        evaluate(packet) {
            // 1. Base ACL rules (Simplistic for demo)
            // Allow all outgoing from Client to Server:80
            // Block all incoming UNLESS allowed by state table (if stateful) or high ports (if stateless)

            if (packet.src === CONFIG.nodes.client.ip) {
                // Outgoing is always allowed
                this.log(`FW: Allowed outgoing packet (${packet.flags}) from ${packet.src}`, 'info');
                return true;
            }

            if (packet.src === CONFIG.nodes.hacker.ip || packet.src === CONFIG.nodes.server.ip) {
                // Incoming traffic
                if (this.mode === 'STATELESS') {
                    // Stateless relies on flags and ports. 
                    // Usually, if it's an ACK to a high port (>1024), it lets it in blindly!
                    if (packet.flags.includes('ACK')) {
                        this.log(`FW (Stateless): Allowed incoming ACK. I don't check memory!`, 'warning');
                        return true;
                    }
                    this.log(`FW (Stateless): Blocked incoming packet (Not an ACK to high port).`, 'danger');
                    return false;
                } else {
                    // STATEFUL
                    // Must exist in State Table
                    if (this.checkState(packet.src, packet.dst, packet.port)) {
                        this.log(`FW (Stateful): Allowed. Connection found in State Table.`, 'success');
                        return true;
                    } else {
                        this.log(`FW (Stateful): BLOCKED! No matching connection in State Table!`, 'danger');
                        return false;
                    }
                }
            }
            
            return false;
        }

        log(msg, type = 'info') {
            this.logs.unshift({ msg, type, time: new Date().toLocaleTimeString() });
            if (this.logs.length > 50) this.logs.pop();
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
    // 3. UI RENDERING & ANIMATION ENGINE
    // ---------------------------------------------------------
    class SimUI {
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
            this.container.className = 'w-full bg-slate-900 rounded-xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col font-sans';
            this.container.style.minHeight = '500px';

            // Top Bar
            const header = document.createElement('div');
            header.className = 'bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center z-20 relative';
            
            const title = document.createElement('h3');
            title.className = 'text-white font-bold text-lg';
            title.innerHTML = '<i class="fas fa-network-wired mr-2 text-emerald-400"></i> Generation Comparison';
            header.appendChild(title);

            const modeToggle = document.createElement('div');
            modeToggle.className = 'flex bg-slate-900 rounded-lg p-1 border border-slate-600';
            
            this.elements.btnStateless = this.createButton('Gen 1: Stateless (Packet Filter)', () => this.state.setMode('STATELESS'), 'px-4 py-2 rounded text-sm font-bold text-slate-400 transition-all');
            this.elements.btnStateful = this.createButton('Gen 2: Stateful Inspection', () => this.state.setMode('STATEFUL'), 'px-4 py-2 rounded text-sm font-bold text-slate-400 transition-all');
            
            modeToggle.appendChild(this.elements.btnStateless);
            modeToggle.appendChild(this.elements.btnStateful);
            header.appendChild(modeToggle);
            this.container.appendChild(header);

            // Main Layout (3 Columns)
            const mainContent = document.createElement('div');
            mainContent.className = 'flex-1 flex flex-col lg:flex-row relative z-10';
            
            // Left: Controls
            const leftPanel = document.createElement('div');
            leftPanel.className = 'w-full lg:w-1/4 bg-slate-800/50 p-4 border-r border-slate-700 flex flex-col gap-4 z-20';
            
            leftPanel.innerHTML += `<h4 class="text-white font-bold mb-2 border-b border-slate-600 pb-2">Traffic Generator</h4>`;
            
            const btnHandshake = this.createButton('<i class="fas fa-handshake mr-2"></i> Normal Handshake (SYN)', () => this.runHandshake(), 'w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded shadow font-bold text-sm mb-2 text-left');
            const btnSpoof = this.createButton('<i class="fas fa-skull mr-2"></i> Spoof ACK (Attacker)', () => this.runSpoofAttack(), 'w-full bg-red-600 hover:bg-red-500 text-white p-3 rounded shadow font-bold text-sm text-left');
            
            leftPanel.appendChild(btnHandshake);
            leftPanel.appendChild(btnSpoof);

            // State Table Visualizer (Bottom Left)
            const stateTableDiv = document.createElement('div');
            stateTableDiv.className = 'mt-auto bg-slate-900 rounded-lg border border-slate-600 overflow-hidden flex flex-col';
            stateTableDiv.style.minHeight = '150px';
            stateTableDiv.innerHTML = `<div class="bg-slate-700 px-3 py-2 text-xs font-bold text-white tracking-widest uppercase">Firewall State Table (RAM)</div>`;
            
            this.elements.stateTableBody = document.createElement('div');
            this.elements.stateTableBody.className = 'p-2 flex-1 flex flex-col gap-1 overflow-y-auto';
            stateTableDiv.appendChild(this.elements.stateTableBody);
            leftPanel.appendChild(stateTableDiv);

            // Middle: Topology & Animation
            const middlePanel = document.createElement('div');
            middlePanel.className = 'w-full lg:w-2/4 relative min-h-[300px] flex items-center justify-center bg-slate-900/80 z-10';
            
            this.elements.topology = middlePanel;

            // Draw Nodes
            this.nodeEls = {};
            this.nodeEls.client = this.drawNode(middlePanel, CONFIG.nodes.client, 'left-8 top-1/2 -translate-y-1/2', CONFIG.colors.client, 'fa-laptop');
            this.nodeEls.hacker = this.drawNode(middlePanel, CONFIG.nodes.hacker, 'left-8 top-1/4 -translate-y-1/2', CONFIG.colors.hacker, 'fa-user-secret');
            this.nodeEls.server = this.drawNode(middlePanel, CONFIG.nodes.server, 'right-8 top-1/2 -translate-y-1/2', CONFIG.colors.server, 'fa-server');
            
            // Draw Firewall Center
            this.elements.fw = document.createElement('div');
            this.elements.fw.className = 'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-64 border-4 rounded-xl flex items-center justify-center transition-all duration-500 z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]';
            this.elements.fw.innerHTML = `<span class="rotate-90 font-black tracking-widest text-white whitespace-nowrap">FIREWALL</span>`;
            middlePanel.appendChild(this.elements.fw);

            // Right: Logs
            const rightPanel = document.createElement('div');
            rightPanel.className = 'w-full lg:w-1/4 bg-slate-900 p-4 border-l border-slate-700 flex flex-col z-20';
            rightPanel.innerHTML = `<h4 class="text-white font-bold mb-2 border-b border-slate-700 pb-2">Activity Logs</h4>`;
            
            this.elements.logs = document.createElement('div');
            this.elements.logs.className = 'flex-1 overflow-y-auto font-mono text-xs flex flex-col gap-1 pr-2';
            rightPanel.appendChild(this.elements.logs);

            // Assemble
            mainContent.appendChild(leftPanel);
            mainContent.appendChild(middlePanel);
            mainContent.appendChild(rightPanel);
            this.container.appendChild(mainContent);

            this.updateUI();
        }

        drawNode(parent, nodeData, positionClass, color, icon) {
            const el = document.createElement('div');
            el.className = `absolute ${positionClass} w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg border-2 z-30 bg-slate-800`;
            el.style.borderColor = color;
            el.innerHTML = `
                <i class="fas ${icon} text-3xl mb-1" style="color: ${color}"></i>
                <span class="text-xs font-bold">${nodeData.name}</span>
                <span class="text-[10px] text-slate-400">${nodeData.ip}</span>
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
            // Update Toggle Buttons
            if (this.state.mode === 'STATELESS') {
                this.elements.btnStateless.className = 'px-4 py-2 rounded text-sm font-bold text-white bg-slate-700 shadow-inner transition-all';
                this.elements.btnStateful.className = 'px-4 py-2 rounded text-sm font-bold text-slate-500 hover:text-slate-300 transition-all';
                this.elements.fw.style.borderColor = CONFIG.colors.fwStateless;
                this.elements.fw.style.backgroundColor = CONFIG.colors.fwStateless + '40'; // opacity
                this.elements.fw.style.boxShadow = `0 0 20px ${CONFIG.colors.fwStateless}40`;
            } else {
                this.elements.btnStateless.className = 'px-4 py-2 rounded text-sm font-bold text-slate-500 hover:text-slate-300 transition-all';
                this.elements.btnStateful.className = 'px-4 py-2 rounded text-sm font-bold text-white bg-emerald-600 shadow-inner transition-all';
                this.elements.fw.style.borderColor = CONFIG.colors.fwStateful;
                this.elements.fw.style.backgroundColor = CONFIG.colors.fwStateful + '40';
                this.elements.fw.style.boxShadow = `0 0 30px ${CONFIG.colors.fwStateful}60`;
            }

            // Update Logs
            this.elements.logs.innerHTML = '';
            this.state.logs.forEach(log => {
                const row = document.createElement('div');
                let color = 'text-slate-400';
                if(log.type === 'success') color = 'text-emerald-400 font-bold';
                if(log.type === 'danger') color = 'text-red-400 font-bold';
                if(log.type === 'warning') color = 'text-amber-400';
                if(log.type === 'system') color = 'text-blue-400 italic';
                
                row.className = `${color} border-b border-slate-800 pb-1`;
                row.innerHTML = `<span class="text-slate-600">[${log.time}]</span> ${log.msg}`;
                this.elements.logs.appendChild(row);
            });

            // Update State Table
            this.elements.stateTableBody.innerHTML = '';
            if (this.state.mode === 'STATELESS') {
                this.elements.stateTableBody.innerHTML = `
                    <div class="h-full flex items-center justify-center flex-col text-slate-500 opacity-50 p-4 text-center">
                        <i class="fas fa-memory text-3xl mb-2"></i>
                        <span>Not available in Stateless Mode.<br>The firewall has no memory!</span>
                    </div>
                `;
            } else {
                if (this.state.stateTable.length === 0) {
                    this.elements.stateTableBody.innerHTML = `<div class="text-slate-500 text-center mt-4 italic">Table is empty</div>`;
                } else {
                    this.state.stateTable.forEach(conn => {
                        const row = document.createElement('div');
                        row.className = 'bg-slate-800 p-2 rounded border border-emerald-900/50 flex justify-between items-center text-xs';
                        row.innerHTML = `
                            <div class="text-emerald-400 font-bold">${conn.src} &harr; ${conn.dst}</div>
                            <div class="bg-emerald-900/50 text-emerald-300 px-1 rounded">${conn.state}</div>
                        `;
                        this.elements.stateTableBody.appendChild(row);
                    });
                }
            }
        }

        // --- ANIMATION LOGIC ---

        async runHandshake() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.state.log(`--- Starting 3-Way Handshake ---`, 'system');

            const port = '80';

            // Step 1: SYN (Client -> Server)
            const synPacket = { src: CONFIG.nodes.client.ip, dst: CONFIG.nodes.server.ip, port, flags: 'SYN' };
            await this.animatePacket(this.nodeEls.client, this.nodeEls.server, synPacket, CONFIG.colors.packetSYN);

            if (this.state.evaluate(synPacket)) {
                // Passed FW. In stateful mode, it establishes a pending connection (simplified to established for demo)
                if (this.state.mode === 'STATEFUL') {
                    this.state.addConnection(synPacket.src, synPacket.dst, synPacket.port);
                }

                // Step 2: SYN-ACK (Server -> Client)
                const synAckPacket = { src: CONFIG.nodes.server.ip, dst: CONFIG.nodes.client.ip, port, flags: 'SYN-ACK' };
                await this.animatePacket(this.nodeEls.server, this.nodeEls.client, synAckPacket, CONFIG.colors.packetDATA);

                if (this.state.evaluate(synAckPacket)) {
                    // Step 3: ACK (Client -> Server)
                    const ackPacket = { src: CONFIG.nodes.client.ip, dst: CONFIG.nodes.server.ip, port, flags: 'ACK' };
                    await this.animatePacket(this.nodeEls.client, this.nodeEls.server, ackPacket, CONFIG.colors.packetACK);
                    
                    if (this.state.evaluate(ackPacket)) {
                        this.state.log(`3-Way Handshake Complete!`, 'success');
                    }
                }
            }
            this.isAnimating = false;
        }

        async runSpoofAttack() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.state.log(`--- Attacker injecting Spoofed ACK ---`, 'system');
            
            // Attacker sends an ACK directly to internal client, pretending to be a web server response
            const spoofPacket = { src: CONFIG.nodes.hacker.ip, dst: CONFIG.nodes.client.ip, port: '80', flags: 'ACK' };
            
            const reachedTarget = await this.animatePacket(this.nodeEls.hacker, this.nodeEls.client, spoofPacket, CONFIG.colors.packetSPOOF, true);
            
            if (reachedTarget) {
                this.state.log(`CRITICAL: Spoofed packet reached internal network!`, 'danger');
                this.nodeEls.client.style.backgroundColor = CONFIG.colors.hacker;
                setTimeout(() => {
                    this.nodeEls.client.style.backgroundColor = '';
                }, 1000);
            }

            this.isAnimating = false;
        }

        async animatePacket(startNode, endNode, packetData, color, checkFirewall = true) {
            return new Promise((resolve) => {
                const pEl = document.createElement('div');
                pEl.className = 'absolute w-12 h-8 rounded shadow-lg flex items-center justify-center text-[10px] font-bold text-white z-40 transition-all border border-white/50';
                pEl.style.backgroundColor = color;
                pEl.innerText = packetData.flags;

                // Calculate positions relative to middlePanel
                const parentRect = this.elements.topology.getBoundingClientRect();
                const startRect = startNode.getBoundingClientRect();
                const endRect = endNode.getBoundingClientRect();
                const fwRect = this.elements.fw.getBoundingClientRect();

                const startX = startRect.left - parentRect.left + startRect.width / 2;
                const startY = startRect.top - parentRect.top + startRect.height / 2;
                
                const endX = endRect.left - parentRect.left + endRect.width / 2;
                const endY = endRect.top - parentRect.top + endRect.height / 2;

                const fwX = fwRect.left - parentRect.left + fwRect.width / 2;

                // Initial position
                pEl.style.left = `${startX}px`;
                pEl.style.top = `${startY}px`;
                pEl.style.transform = 'translate(-50%, -50%)';
                
                this.elements.topology.appendChild(pEl);

                // Force reflow
                pEl.getBoundingClientRect();

                // Phase 1: Move to Firewall
                pEl.style.transition = `left ${CONFIG.speeds.packetTravelMs/2}ms linear, top ${CONFIG.speeds.packetTravelMs/2}ms linear`;
                
                // Calculate y at firewall (linear interpolation)
                const fwY = startY + (endY - startY) * ((fwX - startX) / (endX - startX));

                pEl.style.left = `${fwX}px`;
                pEl.style.top = `${fwY}px`;

                setTimeout(() => {
                    // At Firewall
                    let allowed = true;
                    if (checkFirewall) {
                        allowed = this.state.evaluate(packetData);
                        
                        // Flash FW
                        this.elements.fw.style.backgroundColor = allowed ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.6)';
                        setTimeout(() => this.updateUI(), 300); // reset color based on mode
                    }

                    if (allowed) {
                        // Phase 2: Move to destination
                        pEl.style.left = `${endX}px`;
                        pEl.style.top = `${endY}px`;
                        
                        setTimeout(() => {
                            pEl.remove();
                            resolve(true); // Reached target
                        }, CONFIG.speeds.packetTravelMs/2);
                    } else {
                        // Drop Packet
                        pEl.style.transform = 'translate(-50%, -50%) scale(2)';
                        pEl.style.opacity = '0';
                        pEl.style.backgroundColor = CONFIG.colors.hacker;
                        setTimeout(() => {
                            pEl.remove();
                            resolve(false); // Dropped
                        }, 300);
                    }

                }, CONFIG.speeds.packetTravelMs/2);

            });
        }
    }

    // ---------------------------------------------------------
    // 4. BOOTSTRAP
    // ---------------------------------------------------------
    document.addEventListener("DOMContentLoaded", () => {
        if (!document.getElementById(CONFIG.containerId)) return;
        const state = new FirewallState();
        new SimUI(state);
    });

})();
