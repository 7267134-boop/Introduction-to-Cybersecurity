/**
 * Simulation 9.5: Network Architecture and DMZ Design
 * 
 * Demonstrates the structural differences and security benefits of:
 * 1. Flat Network (No DMZ)
 * 2. Single Bastion T-Structure
 * 3. Double Bastion (Recommended DMZ)
 * 
 * Features:
 * - Dynamic architecture switching with smooth transitions
 * - Multi-stage attacks (External -> Web Server -> Internal DB)
 * - Complex UI state handling and custom animations
 */

(function initSim95() {
    
    // ---------------------------------------------------------
    // 1. CONFIGURATION
    // ---------------------------------------------------------
    const CONFIG = {
        containerId: 'sim-container-9-5',
        colors: {
            bg: '#0f172a',
            fw: '#6366f1',
            dmz: '#f59e0b',
            lan: '#10b981',
            hacker: '#ef4444',
            web: '#3b82f6',
            db: '#8b5cf6',
            packet: '#dc2626'
        },
        archTypes: {
            FLAT: 'FLAT',
            SINGLE_T: 'SINGLE_T',
            DOUBLE: 'DOUBLE'
        }
    };

    // ---------------------------------------------------------
    // 2. STATE MANAGEMENT
    // ---------------------------------------------------------
    class ArchState {
        constructor() {
            this.arch = CONFIG.archTypes.DOUBLE;
            this.webCompromised = false;
            this.dbCompromised = false;
            this.logs = [];
            this.listeners = [];
        }

        setArch(type) {
            this.arch = type;
            this.webCompromised = false;
            this.dbCompromised = false;
            this.log(`Architecture changed to: ${type.replace('_', ' ')}`, 'system');
            this.notify();
        }

        setCompromised(node, val) {
            if (node === 'web') this.webCompromised = val;
            if (node === 'db') this.dbCompromised = val;
            if (val) this.log(`CRITICAL: ${node.toUpperCase()} SERVER COMPROMISED!`, 'danger');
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
    // 3. UI RENDERING
    // ---------------------------------------------------------
    class ArchUI {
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
            header.className = 'bg-slate-800 p-4 border-b border-slate-700 flex flex-wrap gap-4 justify-between items-center z-20 relative';
            
            const title = document.createElement('h3');
            title.className = 'text-white font-bold text-lg';
            title.innerHTML = '<i class="fas fa-sitemap text-amber-400 mr-2"></i> DMZ Topologies';
            header.appendChild(title);

            const controls = document.createElement('div');
            controls.className = 'flex bg-slate-900 rounded-lg p-1 border border-slate-600';
            
            this.elements.btnFlat = this.createButton('Flat LAN (No DMZ)', () => this.state.setArch(CONFIG.archTypes.FLAT));
            this.elements.btnSingleT = this.createButton('Single FW (T-Shape)', () => this.state.setArch(CONFIG.archTypes.SINGLE_T));
            this.elements.btnDouble = this.createButton('Dual FW (Recommended)', () => this.state.setArch(CONFIG.archTypes.DOUBLE));
            
            controls.appendChild(this.elements.btnFlat);
            controls.appendChild(this.elements.btnSingleT);
            controls.appendChild(this.elements.btnDouble);
            header.appendChild(controls);
            this.container.appendChild(header);

            // Main View
            const mainContent = document.createElement('div');
            mainContent.className = 'flex-1 flex flex-col lg:flex-row relative z-10';

            // Topology Area (Left/Top)
            this.elements.topology = document.createElement('div');
            this.elements.topology.className = 'flex-1 relative bg-slate-900 overflow-hidden min-h-[400px] border-r border-slate-700';
            
            // Build Nodes
            this.nodeEls = {};
            this.nodeEls.hacker = this.drawNode(this.elements.topology, 'fa-user-secret', CONFIG.colors.hacker, 'Attacker', 0);
            this.nodeEls.web = this.drawNode(this.elements.topology, 'fa-globe', CONFIG.colors.web, 'Web Server', 0);
            this.nodeEls.db = this.drawNode(this.elements.topology, 'fa-database', CONFIG.colors.db, 'Internal DB', 0);
            
            // Build Firewalls
            this.fwEls = {};
            this.fwEls.external = this.drawFirewall(this.elements.topology, 'EXT FW');
            this.fwEls.internal = this.drawFirewall(this.elements.topology, 'INT FW');
            
            // Background Zones
            this.elements.zoneDMZ = document.createElement('div');
            this.elements.zoneDMZ.className = 'absolute border-2 border-dashed border-amber-500/50 bg-amber-500/10 rounded-xl transition-all duration-500 flex justify-center pt-2 text-amber-500/70 font-bold tracking-widest pointer-events-none z-0';
            this.elements.zoneDMZ.innerText = 'DMZ';
            this.elements.topology.appendChild(this.elements.zoneDMZ);

            this.elements.zoneLAN = document.createElement('div');
            this.elements.zoneLAN.className = 'absolute border-2 border-dashed border-emerald-500/50 bg-emerald-500/10 rounded-xl transition-all duration-500 flex justify-center pt-2 text-emerald-500/70 font-bold tracking-widest pointer-events-none z-0';
            this.elements.zoneLAN.innerText = 'INTERNAL LAN';
            this.elements.topology.appendChild(this.elements.zoneLAN);

            // Right Panel (Actions & Logs)
            const rightPanel = document.createElement('div');
            rightPanel.className = 'w-full lg:w-1/3 bg-slate-800/50 flex flex-col z-20';
            
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'p-4 border-b border-slate-700';
            actionsDiv.innerHTML = `<h4 class="text-white font-bold mb-3">Simulate Attack Sequence</h4>`;
            
            const btnAttack = document.createElement('button');
            btnAttack.className = 'w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded font-bold shadow-lg transition-colors flex items-center justify-center gap-2';
            btnAttack.innerHTML = `<i class="fas fa-radiation"></i> Launch Pivot Attack`;
            btnAttack.onclick = () => this.runAttackSequence();
            actionsDiv.appendChild(btnAttack);
            
            this.elements.logs = document.createElement('div');
            this.elements.logs.className = 'flex-1 p-4 font-mono text-xs overflow-y-auto space-y-2 bg-black/80';

            rightPanel.appendChild(actionsDiv);
            rightPanel.appendChild(this.elements.logs);

            mainContent.appendChild(this.elements.topology);
            mainContent.appendChild(rightPanel);
            this.container.appendChild(mainContent);

            // Initial Layout configuration
            this.updateUI();
            this.state.log('System Ready. Choose architecture and launch attack.', 'system');
        }

        drawNode(parent, icon, color, label, zIndex) {
            const el = document.createElement('div');
            el.className = `absolute w-20 h-20 bg-slate-800 rounded-xl border-2 flex flex-col items-center justify-center text-white shadow-lg transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2`;
            el.style.borderColor = color;
            el.style.zIndex = zIndex + 10;
            el.innerHTML = `
                <i class="fas ${icon} text-2xl mb-1" style="color: ${color}"></i>
                <span class="text-[10px] font-bold text-center leading-tight">${label}</span>
            `;
            parent.appendChild(el);
            return el;
        }

        drawFirewall(parent, label) {
            const el = document.createElement('div');
            el.className = 'absolute w-6 bg-indigo-600 rounded border border-indigo-400 flex items-center justify-center transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 shadow-lg z-20';
            el.innerHTML = `<span class="rotate-90 text-white font-black text-[10px] whitespace-nowrap">${label}</span>`;
            parent.appendChild(el);
            return el;
        }

        createButton(text, onClick) {
            const btn = document.createElement('button');
            btn.className = 'px-3 py-1.5 rounded text-xs md:text-sm font-bold text-slate-400 transition-colors';
            btn.innerText = text;
            btn.onclick = onClick;
            return btn;
        }

        updateUI() {
            // Update Toggle Buttons
            [this.elements.btnFlat, this.elements.btnSingleT, this.elements.btnDouble].forEach(b => {
                b.className = 'px-3 py-1.5 rounded text-xs md:text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors';
            });
            
            let activeBtn = this.elements.btnDouble;
            if(this.state.arch === CONFIG.archTypes.FLAT) activeBtn = this.elements.btnFlat;
            if(this.state.arch === CONFIG.archTypes.SINGLE_T) activeBtn = this.elements.btnSingleT;
            
            activeBtn.className = 'px-3 py-1.5 rounded text-xs md:text-sm font-bold text-white bg-slate-700 shadow-inner transition-colors';

            // Layout Calculation
            const arch = this.state.arch;
            
            // Hacker is always on the left
            this.setPos(this.nodeEls.hacker, '10%', '50%');

            if (arch === CONFIG.archTypes.FLAT) {
                this.fwEls.external.style.opacity = '1';
                this.fwEls.internal.style.opacity = '0';
                
                this.setPos(this.fwEls.external, '30%', '50%', '150px');
                
                this.setPos(this.elements.zoneLAN, '45%', '20%', '50%', '60%');
                this.elements.zoneDMZ.style.opacity = '0';
                
                this.setPos(this.nodeEls.web, '60%', '35%');
                this.setPos(this.nodeEls.db, '60%', '65%');
                
            } else if (arch === CONFIG.archTypes.SINGLE_T) {
                this.fwEls.external.style.opacity = '1';
                this.fwEls.internal.style.opacity = '0';
                
                this.setPos(this.fwEls.external, '30%', '50%', '200px');
                
                // DMZ is top branch
                this.setPos(this.elements.zoneDMZ, '45%', '10%', '40%', '35%');
                this.elements.zoneDMZ.style.opacity = '1';
                this.setPos(this.nodeEls.web, '65%', '27.5%');
                
                // LAN is bottom branch
                this.setPos(this.elements.zoneLAN, '45%', '55%', '40%', '35%');
                this.setPos(this.nodeEls.db, '65%', '72.5%');

            } else if (arch === CONFIG.archTypes.DOUBLE) {
                this.fwEls.external.style.opacity = '1';
                this.fwEls.internal.style.opacity = '1';
                
                this.setPos(this.fwEls.external, '30%', '50%', '150px');
                this.setPos(this.elements.zoneDMZ, '40%', '20%', '20%', '60%');
                this.elements.zoneDMZ.style.opacity = '1';
                this.setPos(this.nodeEls.web, '50%', '50%');
                
                this.setPos(this.fwEls.internal, '70%', '50%', '150px');
                this.setPos(this.elements.zoneLAN, '80%', '20%', '15%', '60%');
                this.setPos(this.nodeEls.db, '87.5%', '50%');
            }

            // Infection Colors
            this.nodeEls.web.style.borderColor = this.state.webCompromised ? CONFIG.colors.hacker : CONFIG.colors.web;
            this.nodeEls.web.style.backgroundColor = this.state.webCompromised ? CONFIG.colors.hacker + '40' : '#1e293b';
            
            this.nodeEls.db.style.borderColor = this.state.dbCompromised ? CONFIG.colors.hacker : CONFIG.colors.db;
            this.nodeEls.db.style.backgroundColor = this.state.dbCompromised ? CONFIG.colors.hacker + '40' : '#1e293b';

            // Logs
            this.elements.logs.innerHTML = '';
            this.state.logs.forEach(log => {
                const row = document.createElement('div');
                let color = 'text-slate-400';
                if(log.type === 'success') color = 'text-emerald-400 font-bold';
                if(log.type === 'danger') color = 'text-red-400 font-bold bg-red-900/20 p-1 rounded';
                if(log.type === 'system') color = 'text-indigo-400 italic';
                
                row.className = `${color} border-b border-slate-800 pb-1 mb-1`;
                row.innerHTML = `<span class="text-slate-600">[${log.time}]</span> ${log.msg}`;
                this.elements.logs.appendChild(row);
            });
        }

        setPos(el, left, top, width, height) {
            el.style.left = left;
            el.style.top = top;
            if(width) el.style.width = width;
            if(height) el.style.height = height;
        }

        async runAttackSequence() {
            if (this.isAnimating) return;
            this.isAnimating = true;

            // Reset state
            this.state.webCompromised = false;
            this.state.dbCompromised = false;
            this.updateUI();

            this.state.log('--- Initiating Attack Sequence ---', 'system');
            
            // Phase 1: Attack Web Server
            this.state.log('Attacker launching exploit at Web Server (Port 80)...', 'info');
            const fwAllowsWeb = true; // FW always allows port 80 to Web server
            
            await this.animateProjectile(this.nodeEls.hacker, this.nodeEls.web, CONFIG.colors.packet);
            
            this.state.setCompromised('web', true);
            this.state.log('Web Server exploited via application vulnerability!', 'danger');

            await this.sleep(1000);

            // Phase 2: Pivot to DB
            this.state.log('Attacker attempting Lateral Pivot from Web to Internal DB...', 'system');
            
            const reachedTarget = await this.animateProjectile(this.nodeEls.web, this.nodeEls.db, CONFIG.colors.packet);
            
            if (this.state.arch === CONFIG.archTypes.FLAT) {
                // No separation. Web and DB are on same LAN.
                this.state.log('Flat Network: No internal firewall. Pivot successful.', 'danger');
                this.state.setCompromised('db', true);
                this.state.log('ENTIRE NETWORK COMPROMISED', 'danger');
            } 
            else if (this.state.arch === CONFIG.archTypes.SINGLE_T) {
                // They are separated by the Single FW interface rules
                this.state.log('Single Bastion T: FW blocks DMZ->LAN traffic. Pivot Failed.', 'success');
                // visual block
                this.elements.fwEls?.external?.classList.add('bg-red-500'); // if we tracked it
            }
            else if (this.state.arch === CONFIG.archTypes.DOUBLE) {
                // Web is in DMZ, DB is behind INT FW
                this.state.log('Double Bastion: Internal FW strictly blocks DMZ->LAN lateral movement.', 'success');
                this.state.log('Attacker is trapped in the DMZ. Internal DB is safe!', 'success');
            }

            this.isAnimating = false;
        }

        async animateProjectile(startNode, endNode, color) {
            return new Promise((resolve) => {
                const pEl = document.createElement('div');
                pEl.className = 'absolute w-4 h-4 rounded-full shadow-[0_0_15px_#dc2626] z-40 transition-all';
                pEl.style.backgroundColor = color;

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
                pEl.getBoundingClientRect(); // reflow

                // Determine if it hits a firewall on the way (visual logic only)
                // If arch is DOUBLE and we are moving from Web to DB, we hit INT FW
                let duration = 1000;
                let hitWall = false;

                if (this.state.arch === CONFIG.archTypes.DOUBLE && startNode === this.nodeEls.web && endNode === this.nodeEls.db) {
                    hitWall = true;
                }
                if (this.state.arch === CONFIG.archTypes.SINGLE_T && startNode === this.nodeEls.web && endNode === this.nodeEls.db) {
                    hitWall = true;
                }

                if (hitWall) {
                    // Move to center (where FW roughly is)
                    const fwRect = (this.state.arch === CONFIG.archTypes.DOUBLE) 
                        ? this.fwEls.internal.getBoundingClientRect()
                        : this.fwEls.external.getBoundingClientRect();
                        
                    const fwX = fwRect.left - parentRect.left + fwRect.width / 2;
                    const fwY = fwRect.top - parentRect.top + fwRect.height / 2;

                    pEl.style.transition = `left ${duration/2}ms linear, top ${duration/2}ms linear`;
                    pEl.style.left = `${fwX}px`;
                    pEl.style.top = `${fwY}px`;

                    setTimeout(() => {
                        // Flash FW
                        const fw = (this.state.arch === CONFIG.archTypes.DOUBLE) ? this.fwEls.internal : this.fwEls.external;
                        fw.style.backgroundColor = CONFIG.colors.hacker;
                        setTimeout(() => fw.style.backgroundColor = '', 300);
                        
                        // Destroy projectile
                        pEl.style.transform = 'translate(-50%, -50%) scale(2)';
                        pEl.style.opacity = '0';
                        setTimeout(() => pEl.remove(), 300);
                        resolve(false);
                    }, duration/2);

                } else {
                    pEl.style.transition = `left ${duration}ms ease-in-out, top ${duration}ms ease-in-out`;
                    pEl.style.left = `${endX}px`;
                    pEl.style.top = `${endY}px`;

                    setTimeout(() => {
                        pEl.style.transform = 'translate(-50%, -50%) scale(2)';
                        pEl.style.opacity = '0';
                        setTimeout(() => pEl.remove(), 300);
                        resolve(true);
                    }, duration);
                }
            });
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (!document.getElementById(CONFIG.containerId)) return;
        const state = new ArchState();
        new ArchUI(state);
    });

})();
