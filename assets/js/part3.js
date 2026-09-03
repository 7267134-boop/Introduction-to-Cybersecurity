// ----------------------------------------------------------------------
// 3. DDoS Hierarchy Simulation
// ----------------------------------------------------------------------
class SimDDoS {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        this.tick = 0;
        this.phase = 'IDLE'; // IDLE, INFECTING_HANDLERS, INFECTING_AGENTS, ATTACKING
        
        this.nodes = [];
        this.edges = [];
        this.packets = [];
        
        this.initNetwork();
        
        // UI
        this.ui = {
            btnNextPhase: { x: this.width / 2 - 75, y: this.height - 50, w: 150, h: 35, text: "START INFECTION", hover: false }
        };
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    
    initNetwork() {
        this.nodes = [];
        this.edges = [];
        
        // Attacker (0)
        let attacker = { id: 0, type: 'ATTACKER', x: this.width * 0.1, y: this.height * 0.5, radius: 25, state: 'ACTIVE' };
        this.nodes.push(attacker);
        
        // Handlers (1, 2)
        let h1 = { id: 1, type: 'HANDLER', x: this.width * 0.35, y: this.height * 0.3, radius: 18, state: 'IDLE' };
        let h2 = { id: 2, type: 'HANDLER', x: this.width * 0.35, y: this.height * 0.7, radius: 18, state: 'IDLE' };
        this.nodes.push(h1, h2);
        this.edges.push({ source: attacker, target: h1 }, { source: attacker, target: h2 });
        
        // Agents (3 to 10)
        let agentCount = 0;
        for (let i = 0; i < 4; i++) {
            let a = { id: 3 + agentCount++, type: 'AGENT', x: this.width * 0.65, y: this.height * 0.1 + (i * 50), radius: 10, state: 'IDLE' };
            this.nodes.push(a);
            this.edges.push({ source: h1, target: a });
        }
        for (let i = 0; i < 4; i++) {
            let a = { id: 3 + agentCount++, type: 'AGENT', x: this.width * 0.65, y: this.height * 0.6 + (i * 50), radius: 10, state: 'IDLE' };
            this.nodes.push(a);
            this.edges.push({ source: h2, target: a });
        }
        
        // Victim (11)
        let victim = { id: 11, type: 'VICTIM', x: this.width * 0.9, y: this.height * 0.5, radius: 40, hp: 100 };
        this.nodes.push(victim);
        this.victimNode = victim;
        
        // Connect agents to victim (invisible edges until attack)
        this.nodes.filter(n => n.type === 'AGENT').forEach(a => {
            this.edges.push({ source: a, target: victim, isAttack: true });
        });
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        this.ui.btnNextPhase.x = this.width / 2 - 75;
        this.ui.btnNextPhase.y = this.height - 50;
        
        // Reposition based on percentages
        this.nodes.forEach(n => {
            if (n.type === 'ATTACKER') { n.x = this.width * 0.1; n.y = this.height * 0.5; }
            if (n.type === 'HANDLER' && n.id === 1) { n.x = this.width * 0.35; n.y = this.height * 0.3; }
            if (n.type === 'HANDLER' && n.id === 2) { n.x = this.width * 0.35; n.y = this.height * 0.7; }
            if (n.type === 'AGENT' && n.id >= 3 && n.id <= 6) { n.x = this.width * 0.65; n.y = this.height * 0.1 + ((n.id - 3) * (this.height*0.1)); }
            if (n.type === 'AGENT' && n.id >= 7 && n.id <= 10) { n.x = this.width * 0.65; n.y = this.height * 0.6 + ((n.id - 7) * (this.height*0.1)); }
            if (n.type === 'VICTIM') { n.x = this.width * 0.9; n.y = this.height * 0.5; }
        });
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        this.ui.btnNextPhase.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnNextPhase);
    }
    
    onMouseDown(e) {
        if (this.ui.btnNextPhase.hover) {
            this.advancePhase();
        }
    }
    
    advancePhase() {
        if (this.phase === 'IDLE') {
            this.phase = 'INFECTING_HANDLERS';
            this.ui.btnNextPhase.text = "INFECT AGENTS";
            // Send packets to handlers
            let attacker = this.nodes.find(n => n.type === 'ATTACKER');
            this.nodes.filter(n => n.type === 'HANDLER').forEach(h => {
                this.packets.push({ source: attacker, target: h, type: 'INFECT', speed: 2 });
            });
        } else if (this.phase === 'INFECTING_HANDLERS') {
            this.phase = 'INFECTING_AGENTS';
            this.ui.btnNextPhase.text = "LAUNCH DDoS";
            // Send packets to agents
            this.nodes.filter(n => n.type === 'HANDLER' && n.state === 'INFECTED').forEach(h => {
                this.nodes.filter(n => n.type === 'AGENT' && this.edges.find(e => e.source === h && e.target === n)).forEach(a => {
                    this.packets.push({ source: h, target: a, type: 'INFECT', speed: 2 });
                });
            });
        } else if (this.phase === 'INFECTING_AGENTS') {
            this.phase = 'ATTACKING';
            this.ui.btnNextPhase.text = "RESET SIMULATION";
        } else if (this.phase === 'ATTACKING') {
            this.phase = 'IDLE';
            this.ui.btnNextPhase.text = "START INFECTION";
            this.nodes.forEach(n => { if (n.type !== 'ATTACKER' && n.type !== 'VICTIM') n.state = 'IDLE'; });
            this.victimNode.hp = 100;
            this.packets = [];
        }
    }
    
    isInside(x, y, rect) {
        return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
    }
    
    start() {
        this.running = true;
        this.loop();
    }
    
    loop() {
        if (!this.running) return;
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
    
    update() {
        this.tick++;
        
        // Attack Logic
        if (this.phase === 'ATTACKING' && this.tick % 5 === 0) {
            let agents = this.nodes.filter(n => n.type === 'AGENT' && n.state === 'INFECTED');
            agents.forEach(a => {
                if (Math.random() > 0.5) {
                    this.packets.push({ source: a, target: this.victimNode, type: 'ATTACK', speed: 6 + Math.random()*2 });
                }
            });
        }
        
        // Move Packets
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i];
            
            // Initialize positions if not set
            if (p.x === undefined) { p.x = p.source.x; p.y = p.source.y; }
            
            let dx = p.target.x - p.x;
            let dy = p.target.y - p.y;
            let dist = Math.hypot(dx, dy);
            
            if (dist < p.speed) {
                if (p.type === 'INFECT') {
                    p.target.state = 'INFECTED';
                } else if (p.type === 'ATTACK') {
                    this.victimNode.hp = Math.max(0, this.victimNode.hp - 0.2);
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed;
                p.y += (dy / dist) * p.speed;
            }
        }
        
        if (this.phase !== 'ATTACKING' && this.victimNode.hp < 100) {
            this.victimNode.hp = Math.min(100, this.victimNode.hp + 0.1);
        }
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw Edges
        this.edges.forEach(e => {
            if (e.isAttack && this.phase !== 'ATTACKING') return; // Hide attack edges until active
            
            ctx.beginPath();
            ctx.moveTo(e.source.x, e.source.y);
            ctx.lineTo(e.target.x, e.target.y);
            
            if (e.isAttack) {
                ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + Math.random()*0.3})`;
                ctx.lineWidth = 1;
            } else {
                ctx.strokeStyle = e.target.state === 'INFECTED' ? 'rgba(168, 85, 247, 0.5)' : 'rgba(100, 116, 139, 0.3)';
                ctx.lineWidth = e.target.state === 'INFECTED' ? 2 : 1;
            }
            ctx.stroke();
        });
        
        // Draw Nodes
        this.nodes.forEach(n => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
            
            if (n.type === 'ATTACKER') {
                ctx.fillStyle = '#ef4444';
                ctx.shadowBlur = 20; ctx.shadowColor = '#ef4444';
            } else if (n.type === 'VICTIM') {
                ctx.fillStyle = n.hp > 50 ? '#3b82f6' : '#ef4444';
                ctx.shadowBlur = 20; ctx.shadowColor = ctx.fillStyle;
            } else {
                ctx.fillStyle = n.state === 'INFECTED' ? '#a855f7' : '#1e293b';
                ctx.shadowBlur = n.state === 'INFECTED' ? 10 : 0;
                ctx.shadowColor = '#a855f7';
            }
            
            ctx.fill();
            ctx.shadowBlur = 0;
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.textAlign = 'center';
            if (n.type === 'ATTACKER') ctx.fillText("Attacker", n.x, n.y - n.radius - 5);
            if (n.type === 'HANDLER') ctx.fillText("Handler", n.x, n.y - n.radius - 5);
            if (n.type === 'VICTIM') ctx.fillText(`Victim ${n.hp.toFixed(0)}%`, n.x, n.y - n.radius - 10);
        });
        
        // Draw Packets
        this.packets.forEach(p => {
            ctx.fillStyle = p.type === 'INFECT' ? '#a855f7' : '#ef4444';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.type === 'ATTACK' ? 3 : 5, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // UI
        ctx.fillStyle = this.ui.btnNextPhase.hover ? '#334155' : '#1e293b';
        ctx.beginPath(); ctx.roundRect(this.ui.btnNextPhase.x, this.ui.btnNextPhase.y, this.ui.btnNextPhase.w, this.ui.btnNextPhase.h, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.ui.btnNextPhase.text, this.ui.btnNextPhase.x + this.ui.btnNextPhase.w/2, this.ui.btnNextPhase.y + this.ui.btnNextPhase.h/2);
        ctx.textBaseline = 'alphabetic';
        
        // Phase Text
        ctx.fillStyle = '#94a3b8'; ctx.font = '16px Courier New'; ctx.textAlign = 'left';
        ctx.fillText(`PHASE: ${this.phase}`, 20, 30);
    }
}
