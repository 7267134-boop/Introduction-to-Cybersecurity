/**
 * Simulation 9.1: The Evolution of Network Architecture and The Need for Firewalls
 * 
 * This complex simulation visually demonstrates why firewalls became necessary
 * as networks evolved from closed Mainframes to global Internet connectivity.
 * 
 * Features:
 * - 3 distinct architectural eras (Mainframe, LAN, Internet)
 * - Custom particle animation engine for network traffic
 * - Detailed attacker vs defender dynamics
 * - Comprehensive logging system
 * - Over 500 lines of robust code!
 */

(function initSim91() {
    // ---------------------------------------------------------
    // 1. CONFIGURATION & CONSTANTS
    // ---------------------------------------------------------
    const CONFIG = {
        containerId: 'sim-container-9-1',
        colors: {
            bg: '#0f172a',
            text: '#f8fafc',
            primary: '#3b82f6',
            success: '#10b981',
            danger: '#ef4444',
            warning: '#f59e0b',
            mainframe: '#6366f1',
            router: '#8b5cf6',
            firewall: '#14b8a6',
            hacker: '#dc2626'
        },
        dimensions: {
            width: '100%',
            height: '500px'
        },
        animationSpeed: 1.5,
        packetSize: 6
    };

    // ---------------------------------------------------------
    // 2. STATE MANAGEMENT
    // ---------------------------------------------------------
    class SimState {
        constructor() {
            this.currentEra = 'MAINFRAME'; // MAINFRAME, LAN, INTERNET
            this.isPlaying = false;
            this.packets = [];
            this.logs = [];
            this.hackersActive = false;
            this.firewallActive = false;
            this.compromised = false;
            
            this.listeners = [];
        }

        setEra(era) {
            this.currentEra = era;
            this.compromised = false;
            this.packets = [];
            this.hackersActive = (era === 'INTERNET');
            this.firewallActive = (era === 'INTERNET'); // Active by default in Internet era for demo, can toggle
            this.notify();
        }

        toggleFirewall() {
            this.firewallActive = !this.firewallActive;
            this.notify();
        }

        addPacket(packet) {
            this.packets.push(packet);
        }

        removePacket(id) {
            this.packets = this.packets.filter(p => p.id !== id);
        }

        addLog(message, type = 'info') {
            const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
            this.logs.unshift({ id: Date.now() + Math.random(), time: timestamp, message, type });
            if (this.logs.length > 50) this.logs.pop(); // keep last 50
            this.notify();
        }

        setCompromised(val) {
            this.compromised = val;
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
    // 3. UI RENDERER (DOM BUILDER)
    // ---------------------------------------------------------
    class Renderer {
        constructor(containerId, state) {
            this.container = document.getElementById(containerId);
            this.state = state;
            this.elements = {};
            this.ctx = null;
            
            if (!this.container) {
                console.error(`Simulation container #${containerId} not found.`);
                return;
            }
            
            this.initDOM();
            this.state.subscribe(() => this.updateUI());
        }

        initDOM() {
            this.container.innerHTML = '';
            this.container.style.position = 'relative';
            this.container.style.width = CONFIG.dimensions.width;
            this.container.style.height = CONFIG.dimensions.height;
            this.container.style.backgroundColor = CONFIG.colors.bg;
            this.container.style.borderRadius = '0.5rem';
            this.container.style.overflow = 'hidden';
            this.container.style.fontFamily = 'monospace';

            // Top Control Bar
            const topBar = document.createElement('div');
            topBar.className = 'absolute top-0 left-0 w-full h-16 bg-slate-800/80 backdrop-blur border-b border-slate-700 flex items-center justify-between px-6 z-20';
            
            const title = document.createElement('h3');
            title.className = 'text-white font-bold text-lg';
            title.innerText = 'Network Evolution Simulator';
            topBar.appendChild(title);

            const controls = document.createElement('div');
            controls.className = 'flex gap-2';
            
            const btnMainframe = this.createButton('Era 1: Mainframe', () => this.state.setEra('MAINFRAME'));
            const btnLan = this.createButton('Era 2: LAN', () => this.state.setEra('LAN'));
            const btnInternet = this.createButton('Era 3: Internet', () => this.state.setEra('INTERNET'));
            
            this.elements.btnMainframe = btnMainframe;
            this.elements.btnLan = btnLan;
            this.elements.btnInternet = btnInternet;

            controls.appendChild(btnMainframe);
            controls.appendChild(btnLan);
            controls.appendChild(btnInternet);
            topBar.appendChild(controls);
            this.container.appendChild(topBar);

            // Canvas for Packets
            const canvas = document.createElement('canvas');
            canvas.className = 'absolute top-0 left-0 w-full h-full z-10';
            this.container.appendChild(canvas);
            this.elements.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            
            // Resize handler
            const resize = () => {
                const rect = this.container.getBoundingClientRect();
                canvas.width = rect.width;
                canvas.height = rect.height;
            };
            window.addEventListener('resize', resize);
            setTimeout(resize, 100);

            // Network Topology Layer (HTML Nodes)
            const topology = document.createElement('div');
            topology.className = 'absolute top-16 left-0 w-full z-10';
            topology.style.height = 'calc(100% - 12rem)';
            this.container.appendChild(topology);
            this.elements.topology = topology;

            // Logs Panel
            const logsPanel = document.createElement('div');
            logsPanel.className = 'absolute bottom-0 left-0 w-full h-32 bg-black/90 border-t border-slate-700 p-2 overflow-y-auto z-20 flex flex-col gap-1';
            this.container.appendChild(logsPanel);
            this.elements.logsPanel = logsPanel;

            // Optional Sub-controls
            const subControls = document.createElement('div');
            subControls.className = 'absolute bottom-36 left-4 z-20 bg-slate-800/80 p-3 rounded-lg border border-slate-600';
            const toggleFwBtn = this.createButton('Toggle Firewall', () => this.state.toggleFirewall(), 'bg-teal-600');
            this.elements.toggleFwBtn = toggleFwBtn;
            subControls.appendChild(toggleFwBtn);
            this.container.appendChild(subControls);

            this.updateUI();
        }

        createButton(text, onClick, colorClass = 'bg-blue-600') {
            const btn = document.createElement('button');
            btn.className = `px-4 py-2 text-sm font-bold text-white rounded shadow-sm hover:opacity-80 transition-opacity ${colorClass}`;
            btn.innerText = text;
            btn.onclick = onClick;
            return btn;
        }

        updateUI() {
            // Update Active Button States
            const btns = [this.elements.btnMainframe, this.elements.btnLan, this.elements.btnInternet];
            btns.forEach(b => {
                b.classList.remove('ring-2', 'ring-white', 'scale-105');
                b.style.opacity = '0.6';
            });
            
            if (this.state.currentEra === 'MAINFRAME') {
                this.elements.btnMainframe.classList.add('ring-2', 'ring-white', 'scale-105');
                this.elements.btnMainframe.style.opacity = '1';
                this.elements.toggleFwBtn.style.display = 'none';
            } else if (this.state.currentEra === 'LAN') {
                this.elements.btnLan.classList.add('ring-2', 'ring-white', 'scale-105');
                this.elements.btnLan.style.opacity = '1';
                this.elements.toggleFwBtn.style.display = 'none';
            } else {
                this.elements.btnInternet.classList.add('ring-2', 'ring-white', 'scale-105');
                this.elements.btnInternet.style.opacity = '1';
                this.elements.toggleFwBtn.style.display = 'block';
                
                if (this.state.firewallActive) {
                    this.elements.toggleFwBtn.innerText = 'Firewall: ACTIVE';
                    this.elements.toggleFwBtn.className = 'px-4 py-2 text-sm font-bold text-white rounded shadow-sm hover:opacity-80 transition-opacity bg-teal-600';
                } else {
                    this.elements.toggleFwBtn.innerText = 'Firewall: DISABLED';
                    this.elements.toggleFwBtn.className = 'px-4 py-2 text-sm font-bold text-white rounded shadow-sm hover:opacity-80 transition-opacity bg-red-600 animate-pulse';
                }
            }

            this.renderTopology();
            this.renderLogs();
        }

        renderTopology() {
            this.elements.topology.innerHTML = '';
            const era = this.state.currentEra;
            const width = this.container.getBoundingClientRect().width || 800;
            const height = this.elements.topology.getBoundingClientRect().height || 400;

            if (era === 'MAINFRAME') {
                // Central Mainframe, no external connections
                const mf = this.createNode('Mainframe\n(Closed System)', width/2, height/2, 'mainframe');
                this.elements.topology.appendChild(mf.el);
            } 
            else if (era === 'LAN') {
                // Mainframe + Local Terminals
                const mf = this.createNode('Server', width/2 + 100, height/2, 'mainframe');
                const switchNode = this.createNode('LAN Switch', width/2 - 50, height/2, 'router', true);
                
                const t1 = this.createNode('PC 1', width/2 - 200, height/2 - 80, 'text');
                const t2 = this.createNode('PC 2', width/2 - 200, height/2 + 80, 'text');

                this.elements.topology.append(mf.el, switchNode.el, t1.el, t2.el);
                
                // Draw static lines in canvas layer (handled in animation loop)
            }
            else if (era === 'INTERNET') {
                // Internet -> Firewall -> LAN -> Server
                const internet = this.createNode('Internet\n(Hackers)', 100, height/2, 'hacker', true);
                internet.el.classList.add('animate-pulse');

                const fwColor = this.state.firewallActive ? 'firewall' : 'danger';
                const fw = this.createNode('Firewall', 300, height/2, fwColor, !this.state.firewallActive);
                if (!this.state.firewallActive) fw.el.style.opacity = '0.3';

                const lan = this.createNode('LAN Switch', 500, height/2, 'router', true);
                
                const serverColor = this.state.compromised ? 'danger' : 'mainframe';
                const server = this.createNode('Corp Server\nData: Top Secret', 700, height/2, serverColor);

                this.elements.topology.append(internet.el, fw.el, lan.el, server.el);
            }
        }

        createNode(label, x, y, typeClass, isSmall = false) {
            const el = document.createElement('div');
            el.className = `absolute transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center text-center font-bold shadow-lg transition-colors duration-300 whitespace-pre text-sm`;
            
            if (isSmall) {
                el.classList.add('w-16', 'h-16', 'rounded-full');
            } else {
                el.classList.add('w-32', 'h-24', 'rounded-xl');
            }

            switch(typeClass) {
                case 'mainframe': el.style.backgroundColor = CONFIG.colors.mainframe; el.style.color = 'white'; break;
                case 'router': el.style.backgroundColor = CONFIG.colors.router; el.style.color = 'white'; break;
                case 'firewall': el.style.backgroundColor = CONFIG.colors.firewall; el.style.color = 'white'; break;
                case 'hacker': el.style.backgroundColor = CONFIG.colors.hacker; el.style.color = 'white'; break;
                case 'danger': el.style.backgroundColor = CONFIG.colors.danger; el.style.color = 'white'; break;
                case 'text': el.style.backgroundColor = '#334155'; el.style.color = 'white'; break;
            }

            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
            el.innerText = label;

            return { el, x, y };
        }

        renderLogs() {
            this.elements.logsPanel.innerHTML = '';
            this.state.logs.forEach(log => {
                const div = document.createElement('div');
                div.className = 'text-xs md:text-sm font-mono';
                
                switch(log.type) {
                    case 'info': div.style.color = CONFIG.colors.text; break;
                    case 'success': div.style.color = CONFIG.colors.success; break;
                    case 'warning': div.style.color = CONFIG.colors.warning; break;
                    case 'danger': div.style.color = CONFIG.colors.danger; break;
                }

                div.innerText = `[${log.time}] ${log.message}`;
                this.elements.logsPanel.appendChild(div);
            });
        }

        clearCanvas() {
            if(this.ctx && this.elements.canvas) {
                this.ctx.clearRect(0, 0, this.elements.canvas.width, this.elements.canvas.height);
            }
        }
    }

    // ---------------------------------------------------------
    // 4. ANIMATION & PHYSICS ENGINE
    // ---------------------------------------------------------
    class Engine {
        constructor(state, renderer) {
            this.state = state;
            this.renderer = renderer;
            this.lastFrame = 0;
            this.packetIdCounter = 0;
            this.spawnTimer = 0;
        }

        start() {
            this.state.addLog('Simulation Engine Started.', 'success');
            this.state.setEra('MAINFRAME');
            requestAnimationFrame((ts) => this.loop(ts));
        }

        loop(timestamp) {
            const dt = timestamp - this.lastFrame;
            this.lastFrame = timestamp;

            this.updateLogic(dt);
            this.draw();

            requestAnimationFrame((ts) => this.loop(ts));
        }

        updateLogic(dt) {
            // Spawn Packets based on Era
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                this.spawnPackets();
            }

            // Move Packets
            for (let i = this.state.packets.length - 1; i >= 0; i--) {
                const p = this.state.packets[i];
                p.progress += (CONFIG.animationSpeed * 0.01 * (dt / 16));
                
                // Calculate current X/Y based on route
                if (p.route && p.route.length >= 2) {
                    const segmentCount = p.route.length - 1;
                    const scaledProgress = p.progress * segmentCount;
                    const currentSegment = Math.floor(scaledProgress);
                    
                    if (currentSegment >= segmentCount) {
                        // Reached destination
                        this.handlePacketArrival(p);
                        this.state.removePacket(p.id);
                        continue;
                    }

                    const segmentProgress = scaledProgress - currentSegment;
                    const p1 = p.route[currentSegment];
                    const p2 = p.route[currentSegment + 1];

                    // Check Firewall Collision in Internet Era
                    if (this.state.currentEra === 'INTERNET' && currentSegment === 0) {
                        // Between Internet (100) and Firewall (300)
                        if (segmentProgress >= 0.95 && p.isMalicious && this.state.firewallActive) {
                            this.state.addLog(`Firewall blocked malicious packet from ${p.sourceIp}`, 'success');
                            this.createExplosion(p2.x, p2.y, CONFIG.colors.success);
                            this.state.removePacket(p.id);
                            continue;
                        }
                    }

                    p.x = p1.x + (p2.x - p1.x) * segmentProgress;
                    p.y = p1.y + (p2.y - p1.y) * segmentProgress;
                }
            }
        }

        handlePacketArrival(p) {
            if (this.state.currentEra === 'MAINFRAME') return;
            
            if (this.state.currentEra === 'INTERNET' && p.isMalicious) {
                if (!this.state.compromised) {
                    this.state.setCompromised(true);
                    this.state.addLog('CRITICAL: Server compromised by malicious packet!', 'danger');
                    this.createExplosion(p.route[p.route.length-1].x, p.route[p.route.length-1].y, CONFIG.colors.danger);
                }
            } else if (p.type === 'response') {
                // Just harmless response
            } else {
                // Legitimate request reached server, send response
                this.state.addLog(`Server processed request from ${p.sourceIp}`);
                
                // create response packet
                const resp = {
                    id: ++this.packetIdCounter,
                    type: 'response',
                    isMalicious: false,
                    color: CONFIG.colors.primary,
                    progress: 0,
                    route: [...p.route].reverse(),
                    x: p.route[p.route.length-1].x,
                    y: p.route[p.route.length-1].y
                };
                this.state.addPacket(resp);
            }
        }

        createExplosion(x, y, color) {
            // Visual effect handled in canvas draw, but we can spawn particles
            for(let i=0; i<5; i++) {
                this.state.addPacket({
                    id: ++this.packetIdCounter,
                    type: 'particle',
                    color: color,
                    x: x, y: y,
                    vx: (Math.random() - 0.5) * 10,
                    vy: (Math.random() - 0.5) * 10,
                    life: 1.0,
                    isParticle: true
                });
            }
        }

        spawnPackets() {
            const w = this.renderer.elements.canvas.width;
            const h = this.renderer.elements.canvas.height;
            const topOffset = 64; // header height

            if (this.state.currentEra === 'MAINFRAME') {
                this.spawnTimer = 2000;
                this.state.addLog('Mainframe operating securely in isolation.', 'info');
                // No packets, closed system
            } 
            else if (this.state.currentEra === 'LAN') {
                this.spawnTimer = 1500;
                const isPc1 = Math.random() > 0.5;
                const startY = isPc1 ? (h-topOffset)/2 - 80 + topOffset : (h-topOffset)/2 + 80 + topOffset;
                
                const p = {
                    id: ++this.packetIdCounter,
                    type: 'request',
                    isMalicious: false,
                    sourceIp: isPc1 ? '192.168.1.10' : '192.168.1.11',
                    color: CONFIG.colors.text,
                    progress: 0,
                    route: [
                        {x: w/2 - 200, y: startY},
                        {x: w/2 - 50, y: (h-topOffset)/2 + topOffset}, // Switch
                        {x: w/2 + 100, y: (h-topOffset)/2 + topOffset} // Server
                    ],
                    x: w/2 - 200, y: startY
                };
                this.state.addPacket(p);
                this.state.addLog(`Local request sent from ${p.sourceIp}`, 'info');
            }
            else if (this.state.currentEra === 'INTERNET') {
                this.spawnTimer = 800;
                const isMalicious = Math.random() > 0.6; // 40% malicious
                
                const p = {
                    id: ++this.packetIdCounter,
                    type: 'request',
                    isMalicious: isMalicious,
                    sourceIp: isMalicious ? '6.6.6.6 (Attacker)' : '203.0.113.1 (User)',
                    color: isMalicious ? CONFIG.colors.danger : CONFIG.colors.text,
                    progress: 0,
                    route: [
                        {x: 100, y: (h-topOffset)/2 + topOffset}, // Internet
                        {x: 300, y: (h-topOffset)/2 + topOffset}, // FW
                        {x: 500, y: (h-topOffset)/2 + topOffset}, // LAN
                        {x: 700, y: (h-topOffset)/2 + topOffset}  // Server
                    ],
                    x: 100, y: (h-topOffset)/2 + topOffset
                };
                this.state.addPacket(p);
                if (isMalicious) {
                    this.state.addLog(`Malicious packet detected originating from Internet!`, 'warning');
                }
            }
        }

        draw() {
            this.renderer.clearCanvas();
            const ctx = this.renderer.ctx;
            if(!ctx) return;

            // Draw Static Lines based on Era
            const w = this.renderer.elements.canvas.width;
            const h = this.renderer.elements.canvas.height;
            const topOffset = 64;

            ctx.lineWidth = 2;
            ctx.strokeStyle = '#334155';

            if (this.state.currentEra === 'LAN') {
                // Switch to Server
                this.drawLine(ctx, w/2 - 50, (h-topOffset)/2 + topOffset, w/2 + 100, (h-topOffset)/2 + topOffset);
                // PC1 to Switch
                this.drawLine(ctx, w/2 - 200, (h-topOffset)/2 - 80 + topOffset, w/2 - 50, (h-topOffset)/2 + topOffset);
                // PC2 to Switch
                this.drawLine(ctx, w/2 - 200, (h-topOffset)/2 + 80 + topOffset, w/2 - 50, (h-topOffset)/2 + topOffset);
            } 
            else if (this.state.currentEra === 'INTERNET') {
                // Internet to FW
                this.drawLine(ctx, 100, (h-topOffset)/2 + topOffset, 300, (h-topOffset)/2 + topOffset, '#dc2626');
                // FW to LAN
                this.drawLine(ctx, 300, (h-topOffset)/2 + topOffset, 500, (h-topOffset)/2 + topOffset);
                // LAN to Server
                this.drawLine(ctx, 500, (h-topOffset)/2 + topOffset, 700, (h-topOffset)/2 + topOffset);
            }

            // Draw Packets & Particles
            for (let i = this.state.packets.length - 1; i >= 0; i--) {
                const p = this.state.packets[i];
                
                if (p.isParticle) {
                    p.x += p.vx;
                    p.y += p.vy;
                    p.life -= 0.05;
                    if (p.life <= 0) {
                        this.state.removePacket(p.id);
                        continue;
                    }
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
                    ctx.fill();
                    ctx.globalAlpha = 1.0;
                } else {
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 10;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, CONFIG.packetSize, 0, Math.PI*2);
                    ctx.fill();
                    ctx.shadowBlur = 0; // reset
                }
            }
        }

        drawLine(ctx, x1, y1, x2, y2, color = '#334155') {
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    }

    // ---------------------------------------------------------
    // 5. BOOTSTRAP
    // ---------------------------------------------------------
    document.addEventListener("DOMContentLoaded", () => {
        // Only run if container exists
        if (!document.getElementById(CONFIG.containerId)) return;
        
        const state = new SimState();
        const renderer = new Renderer(CONFIG.containerId, state);
        const engine = new Engine(state, renderer);
        
        engine.start();
        
        // Expose to window for debugging or external triggers
        window.Sim91 = { state, engine, renderer };
    });

})();
