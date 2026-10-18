/**
 * Simulation 9.4: Firewall Basing (Network vs Host-Based)
 * 
 * This complex simulation highlights the differences between Network Firewalls
 * and Personal/Host-Based Firewalls. It demonstrates "Defense in Depth".
 * 
 * Scenarios:
 * 1. External Attack: Blocked by Network Firewall.
 * 2. Internal Worm (USB Infection): Bypasses Network FW. 
 *    - Without Host FW: Worm spreads.
 *    - With Host FW: Worm blocked at the PC level.
 */

(function initSim94() {
    
    // ---------------------------------------------------------
    // 1. CONFIGURATION
    // ---------------------------------------------------------
    const CONFIG = {
        containerId: 'sim-container-9-4',
        colors: {
            bg: '#0f172a',
            fwNetwork: '#6366f1',
            fwHost: '#8b5cf6',
            pcSafe: '#10b981',
            pcInfected: '#dc2626',
            hacker: '#ef4444',
            usb: '#f59e0b',
            worm: '#dc2626'
        },
        nodes: {
            hacker: { id: 'hacker', type: 'hacker', label: 'Internet Attacker' },
            pc1: { id: 'pc1', type: 'pc', label: 'Workstation 1', x: 200, y: 100 },
            pc2: { id: 'pc2', type: 'pc', label: 'Workstation 2', x: 200, y: -100 },
            server: { id: 'server', type: 'server', label: 'Internal DB', x: 350, y: 0 }
        }
    };

    // ---------------------------------------------------------
    // 2. STATE MANAGEMENT
    // ---------------------------------------------------------
    class BasingState {
        constructor() {
            this.hostFirewallsEnabled = false;
            this.infections = {
                pc1: false,
                pc2: false,
                server: false
            };
            this.logs = [];
            this.listeners = [];
        }

        toggleHostFirewalls() {
            this.hostFirewallsEnabled = !this.hostFirewallsEnabled;
            this.log(`Host-Based Firewalls ${this.hostFirewallsEnabled ? 'ENABLED' : 'DISABLED'} on all internal endpoints.`, 'system');
            
            // Clean infections if re-enabling
            if (this.hostFirewallsEnabled) {
                this.infections = { pc1: false, pc2: false, server: false };
                this.log(`Cleaned network state.`, 'info');
            }
            this.notify();
        }

        setInfection(nodeId, isInfected) {
            this.infections[nodeId] = isInfected;
            if (isInfected) {
                this.log(`CRITICAL: ${CONFIG.nodes[nodeId].label} is INFECTED!`, 'danger');
            }
            this.notify();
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
    // 3. UI RENDERING & ANIMATION
    // ---------------------------------------------------------
    class BasingUI {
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
            this.container.className = 'w-full bg-slate-900 rounded-xl border border-slate-700 shadow-2xl flex flex-col font-sans';
            this.container.style.minHeight = '500px';

            // Top Bar
            const header = document.createElement('div');
            header.className = 'bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center z-20 relative';
            
            header.innerHTML = `
                <h3 class="text-white font-bold text-lg"><i class="fas fa-layer-group text-indigo-400 mr-2"></i> Defense in Depth Simulator</h3>
                <p class="text-sm text-slate-400">Network Firewall (Perimeter) vs Host Firewall (Endpoint)</p>
            `;
            this.container.appendChild(header);

            // Main Content
            const mainContent = document.createElement('div');
            mainContent.className = 'flex-1 flex flex-col md:flex-row relative z-10';

            // Left Panel (Controls)
            const leftPanel = document.createElement('div');
            leftPanel.className = 'w-full md:w-1/3 bg-slate-800/50 p-4 border-r border-slate-700 flex flex-col gap-4 z-20';

            // Global Control
            const toggleContainer = document.createElement('div');
            toggleContainer.className = 'bg-slate-900 p-4 rounded-lg border border-slate-600 mb-4';
            toggleContainer.innerHTML = `<h4 class="text-white font-bold mb-3 text-sm">Endpoint Security (HIPS/Personal FW)</h4>`;
            
            this.elements.btnToggleFw = document.createElement('button');
            this.elements.btnToggleFw.className = 'w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded font-bold transition-all flex items-center justify-between border border-slate-500';
            this.elements.btnToggleFw.onclick = () => this.state.toggleHostFirewalls();
            toggleContainer.appendChild(this.elements.btnToggleFw);
            leftPanel.appendChild(toggleContainer);

            // Scenarios
            const scenarios = document.createElement('div');
            scenarios.className = 'bg-slate-900 p-4 rounded-lg border border-slate-600 flex-1 flex flex-col gap-2';
            scenarios.innerHTML = `<h4 class="text-white font-bold mb-2 text-sm">Attack Scenarios</h4>`;
            
            scenarios.appendChild(this.createButton(
                '<i class="fas fa-globe text-red-400 mr-2"></i> 1. External Attack', 
                () => this.runExternalAttack(),
                'w-full bg-slate-800 hover:bg-slate-700 text-white p-3 rounded text-sm text-left border border-slate-700 transition-colors'
            ));
            
            scenarios.appendChild(this.createButton(
                '<i class="fas fa-usb text-amber-400 mr-2"></i> 2. USB Infection (Internal Worm)', 
                () => this.runInternalWorm(),
                'w-full bg-slate-800 hover:bg-slate-700 text-white p-3 rounded text-sm text-left border border-slate-700 transition-colors'
            ));

            leftPanel.appendChild(scenarios);

            // Right Panel (Topology + Logs)
            const rightPanel = document.createElement('div');
            rightPanel.className = 'w-full md:w-2/3 flex flex-col z-10';

            // Topology Area
            this.elements.topology = document.createElement('div');
            this.elements.topology.className = 'flex-1 relative bg-slate-900 overflow-hidden flex items-center justify-center';
            this.elements.topology.style.minHeight = '400px';
            
            // Draw Architecture
            this.nodeEls = {};
            this.hostFwEls = {};
            
            // Hacker
            this.nodeEls.hacker = this.drawNode(-300, 0, 'hacker', 'fa-user-secret', CONFIG.colors.hacker);
            
            // Network Firewall (Big, center-left)
            this.elements.netFw = document.createElement('div');
            this.elements.netFw.className = 'absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-80 bg-indigo-600 rounded border-2 border-indigo-400 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)] z-20';
            this.elements.netFw.innerHTML = `<span class="rotate-90 text-white font-black tracking-widest whitespace-nowrap text-xs">NETWORK FW</span>`;
            this.elements.topology.appendChild(this.elements.netFw);

            // Internal Nodes
            Object.values(CONFIG.nodes).forEach(node => {
                if(node.type === 'hacker') return;
                
                // Wrapper for node + potential host FW
                const wrapper = document.createElement('div');
                wrapper.className = 'absolute flex items-center justify-center z-30 transition-all duration-300';
                // Adjust base center
                wrapper.style.left = `calc(50% + ${node.x}px)`;
                wrapper.style.top = `calc(50% + ${node.y}px)`;
                wrapper.style.transform = 'translate(-50%, -50%)';

                // Host FW Shield (Hidden by default)
                const hostFw = document.createElement('div');
                hostFw.className = 'absolute inset-0 scale-125 border-2 rounded-xl transition-all duration-300 border-transparent z-10 pointer-events-none';
                this.hostFwEls[node.id] = hostFw;
                wrapper.appendChild(hostFw);

                // Node Box
                const el = document.createElement('div');
                let icon = node.type === 'server' ? 'fa-server' : 'fa-laptop';
                el.className = `w-20 h-20 bg-slate-800 rounded-xl border-2 flex flex-col items-center justify-center text-white shadow-lg z-20 transition-colors duration-300`;
                el.style.borderColor = CONFIG.colors.pcSafe;
                el.innerHTML = `
                    <i class="fas ${icon} text-2xl mb-1"></i>
                    <span class="text-[10px] font-bold">${node.label}</span>
                `;
                this.nodeEls[node.id] = el;
                wrapper.appendChild(el);

                this.elements.topology.appendChild(wrapper);
            });

            // Logs Area
            this.elements.logs = document.createElement('div');
            this.elements.logs.className = 'h-48 bg-black/90 p-3 font-mono text-xs overflow-y-auto border-t border-slate-700 space-y-1 flex flex-col';
            
            rightPanel.appendChild(this.elements.topology);
            rightPanel.appendChild(this.elements.logs);

            mainContent.appendChild(leftPanel);
            mainContent.appendChild(rightPanel);
            this.container.appendChild(mainContent);

            this.updateUI();
            this.state.log('System initialized. Waiting for scenario execution.', 'system');
        }

        drawNode(offsetX, offsetY, id, icon, color) {
            const el = document.createElement('div');
            el.className = `absolute w-20 h-20 bg-slate-800 rounded-xl border-2 flex flex-col items-center justify-center text-white shadow-lg z-30`;
            el.style.borderColor = color;
            el.style.left = `calc(50% + ${offsetX}px)`;
            el.style.top = `calc(50% + ${offsetY}px)`;
            el.style.transform = 'translate(-50%, -50%)';
            el.innerHTML = `
                <i class="fas ${icon} text-2xl mb-1" style="color: ${color}"></i>
                <span class="text-[10px] font-bold uppercase">${id}</span>
            `;
            this.elements.topology.appendChild(el);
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
            // Update Toggle Button
            if (this.state.hostFirewallsEnabled) {
                this.elements.btnToggleFw.innerHTML = `Host Firewalls: <span class="text-emerald-400">ON</span>`;
                this.elements.btnToggleFw.classList.replace('bg-slate-700', 'bg-slate-800');
                this.elements.btnToggleFw.classList.add('border-emerald-500', 'shadow-[0_0_15px_rgba(16,185,129,0.2)]');
            } else {
                this.elements.btnToggleFw.innerHTML = `Host Firewalls: <span class="text-slate-400">OFF</span>`;
                this.elements.btnToggleFw.classList.replace('bg-slate-800', 'bg-slate-700');
                this.elements.btnToggleFw.classList.remove('border-emerald-500', 'shadow-[0_0_15px_rgba(16,185,129,0.2)]');
            }

            // Update Nodes & Shields
            Object.keys(this.nodeEls).forEach(id => {
                if(id === 'hacker') return;

                // Shield
                const shield = this.hostFwEls[id];
                if (this.state.hostFirewallsEnabled) {
                    shield.style.borderColor = CONFIG.colors.fwHost;
                    shield.style.backgroundColor = CONFIG.colors.fwHost + '20';
                    shield.style.boxShadow = `0 0 15px ${CONFIG.colors.fwHost}60`;
                } else {
                    shield.style.borderColor = 'transparent';
                    shield.style.backgroundColor = 'transparent';
                    shield.style.boxShadow = 'none';
                }

                // Node Color (Infected or Safe)
                const node = this.nodeEls[id];
                if (this.state.infections[id]) {
                    node.style.borderColor = CONFIG.colors.pcInfected;
                    node.style.backgroundColor = CONFIG.colors.pcInfected + '40';
                    node.querySelector('i').style.color = CONFIG.colors.pcInfected;
                } else {
                    node.style.borderColor = CONFIG.colors.pcSafe;
                    node.style.backgroundColor = '#1e293b'; // default slate-800
                    node.querySelector('i').style.color = 'white';
                }
            });

            // Update Logs
            this.elements.logs.innerHTML = '';
            this.state.logs.forEach(log => {
                const row = document.createElement('div');
                let color = 'text-slate-400';
                if(log.type === 'success') color = 'text-emerald-400 font-bold';
                if(log.type === 'danger') color = 'text-red-400 font-bold';
                if(log.type === 'warning') color = 'text-amber-400';
                if(log.type === 'system') color = 'text-indigo-400 italic';
                
                row.className = `${color} border-b border-slate-800 pb-1`;
                row.innerHTML = `<span class="text-slate-600">[${log.time}]</span> ${log.msg}`;
                this.elements.logs.appendChild(row);
            });
        }

        async runExternalAttack() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.state.log('--- Executing External Attack ---', 'system');
            this.state.log('Attacker launching exploit at Internal Server...', 'warning');

            const success = await this.animateProjectile(
                this.nodeEls.hacker, 
                this.elements.netFw, 
                CONFIG.colors.hacker, 
                'fa-bug'
            );

            if (success) {
                this.elements.netFw.classList.add('bg-red-500', 'border-red-400');
                this.elements.netFw.style.boxShadow = `0 0 20px rgba(239,68,68,0.8)`;
                
                this.state.log('Network Firewall blocked external attack at the perimeter!', 'success');
                
                setTimeout(() => {
                    this.elements.netFw.classList.remove('bg-red-500', 'border-red-400');
                    this.elements.netFw.style.boxShadow = '';
                }, 1000);
            }

            this.isAnimating = false;
        }

        async runInternalWorm() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.state.log('--- Executing Internal USB Infection ---', 'system');
            
            // 1. Employee plugs in USB
            this.state.log('Employee plugs infected USB drive into Workstation 1 (bypassing Network FW).', 'warning');
            
            const usbIcon = document.createElement('div');
            usbIcon.className = 'absolute text-amber-400 text-3xl drop-shadow-[0_0_10px_rgba(245,158,11,1)] z-40 transition-all duration-1000 transform scale-0';
            usbIcon.innerHTML = '<i class="fab fa-usb"></i>';
            
            const pc1Rect = this.nodeEls.pc1.getBoundingClientRect();
            const parentRect = this.elements.topology.getBoundingClientRect();
            usbIcon.style.left = `${pc1Rect.left - parentRect.left + 20}px`;
            usbIcon.style.top = `${pc1Rect.top - parentRect.top - 40}px`;
            
            this.elements.topology.appendChild(usbIcon);
            
            // pop in
            setTimeout(() => usbIcon.style.transform = 'scale(1)', 50);
            
            await this.sleep(1500);
            usbIcon.remove();

            // Infect PC1 directly
            this.state.setInfection('pc1', true);
            await this.sleep(1000);

            this.state.log('Worm is attempting Lateral Movement (spreading) to other internal machines...', 'danger');

            // 2. Spread from PC1 to Server
            const reachedServer = await this.animateProjectile(
                this.nodeEls.pc1, 
                this.nodeEls.server, 
                CONFIG.colors.worm, 
                'fa-bug'
            );

            if (reachedServer) {
                if (this.state.hostFirewallsEnabled) {
                    this.state.log('Host Firewall on Server BLOCKED the worm.', 'success');
                    this.hostFwEls.server.style.backgroundColor = 'rgba(239, 68, 68, 0.4)';
                    setTimeout(() => this.updateUI(), 500); // reset color
                } else {
                    this.state.log('Server lacks Host Firewall. Infection successful.', 'danger');
                    this.state.setInfection('server', true);
                }
            }

            await this.sleep(500);

            // 3. Spread from PC1 to PC2
            const reachedPc2 = await this.animateProjectile(
                this.nodeEls.pc1, 
                this.nodeEls.pc2, 
                CONFIG.colors.worm, 
                'fa-bug'
            );

            if (reachedPc2) {
                if (this.state.hostFirewallsEnabled) {
                    this.state.log('Host Firewall on Workstation 2 BLOCKED the worm.', 'success');
                    this.hostFwEls.pc2.style.backgroundColor = 'rgba(239, 68, 68, 0.4)';
                    setTimeout(() => this.updateUI(), 500); // reset color
                } else {
                    this.state.log('Workstation 2 lacks Host Firewall. Infection successful.', 'danger');
                    this.state.setInfection('pc2', true);
                }
            }

            if (!this.state.hostFirewallsEnabled) {
                this.state.log('NETWORK COMPROMISED. Flat internal network allowed lateral movement.', 'danger');
            } else {
                this.state.log('Network remains partially secure. Host firewalls prevented lateral movement.', 'success');
            }

            this.isAnimating = false;
        }

        async animateProjectile(startNode, endNode, color, icon) {
            return new Promise((resolve) => {
                const pEl = document.createElement('div');
                pEl.className = 'absolute w-6 h-6 rounded-full shadow-lg flex items-center justify-center text-xs text-white z-40 transition-all';
                pEl.style.backgroundColor = color;
                pEl.style.boxShadow = `0 0 15px ${color}`;
                pEl.innerHTML = `<i class="fas ${icon}"></i>`;

                const parentRect = this.elements.topology.getBoundingClientRect();
                const startRect = startNode.getBoundingClientRect();
                const endRect = endNode.getBoundingClientRect();

                const startX = startRect.left - parentRect.left + startRect.width / 2;
                const startY = startRect.top - parentRect.top + startRect.height / 2;
                
                const endX = endRect.left - parentRect.left + endRect.width / 2;
                const endY = endRect.top - parentRect.top + endRect.height / 2;

                pEl.style.left = `${startX}px`;
                pEl.style.top = `${startY}px`;
                pEl.style.transform = 'translate(-50%, -50%)';
                
                this.elements.topology.appendChild(pEl);

                pEl.getBoundingClientRect(); // force reflow

                pEl.style.transition = `left 800ms ease-in-out, top 800ms ease-in-out`;
                pEl.style.left = `${endX}px`;
                pEl.style.top = `${endY}px`;

                setTimeout(() => {
                    pEl.style.transform = 'translate(-50%, -50%) scale(2)';
                    pEl.style.opacity = '0';
                    setTimeout(() => pEl.remove(), 300);
                    resolve(true);
                }, 800);
            });
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (!document.getElementById(CONFIG.containerId)) return;
        const state = new BasingState();
        new BasingUI(state);
    });

})();
