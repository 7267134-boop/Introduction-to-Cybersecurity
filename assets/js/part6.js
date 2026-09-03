// ----------------------------------------------------------------------
// 6. Defenses (SYN Cookies & Egress Filtering) Simulation
// ----------------------------------------------------------------------
class SimDefense {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        this.tick = 0;
        this.activeSim = 'EGRESS'; // EGRESS, COOKIES
        
        // Egress Entities
        this.internalNet = { x: this.width * 0.15, y: this.height * 0.4, ipBase: '192.168.1.' };
        this.egressRouter = { x: this.width * 0.5, y: this.height * 0.4, radius: 40 };
        this.internet = { x: this.width * 0.85, y: this.height * 0.4 };
        
        // Cookies Entities
        this.attacker = { x: this.width * 0.1, y: this.height * 0.7, pulse: 0 };
        this.server = { x: this.width * 0.8, y: this.height * 0.7, secret: 'S3CR3T', memory: 0 };
        
        this.packets = [];
        this.particles = [];
        this.floatingTexts = [];
        
        this.ui = {
            btnEgress: { x: this.width/2 - 110, y: 20, w: 100, h: 30, text: "EGRESS FILTER", hover: false, active: true },
            btnCookies: { x: this.width/2 + 10, y: 20, w: 100, h: 30, text: "SYN COOKIES", hover: false, active: false }
        };
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        
        this.internalNet.x = this.width * 0.15; this.internalNet.y = this.height * 0.5;
        this.egressRouter.x = this.width * 0.5; this.egressRouter.y = this.height * 0.5;
        this.internet.x = this.width * 0.85; this.internet.y = this.height * 0.5;
        
        this.attacker.x = this.width * 0.15; this.attacker.y = this.height * 0.5;
        this.server.x = this.width * 0.85; this.server.y = this.height * 0.5;
        
        this.ui.btnEgress.x = this.width/2 - 110;
        this.ui.btnCookies.x = this.width/2 + 10;
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        this.ui.btnEgress.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnEgress);
        this.ui.btnCookies.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnCookies);
    }
    
    onMouseDown(e) {
        if (this.ui.btnEgress.hover) this.setMode('EGRESS');
        if (this.ui.btnCookies.hover) this.setMode('COOKIES');
    }
    
    setMode(m) {
        this.activeSim = m;
        this.ui.btnEgress.active = m === 'EGRESS';
        this.ui.btnCookies.active = m === 'COOKIES';
        this.packets = [];
        this.floatingTexts = [];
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
        
        if (this.activeSim === 'EGRESS') {
            this.updateEgress();
        } else {
            this.updateCookies();
        }
        
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i];
            let dx = p.tx - p.x;
            let dy = p.ty - p.y;
            let dist = Math.hypot(dx, dy);
            
            if (dist < p.speed) {
                if (p.onArrive) p.onArrive(p);
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed;
                p.y += (dy / dist) * p.speed;
            }
        }
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let pt = this.particles[i];
            pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.05;
            if (pt.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            let ft = this.floatingTexts[i];
            ft.y -= 0.5; ft.life -= 0.01;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }
    }
    
    updateEgress() {
        if (this.tick % 80 === 0) {
            let isSpoofed = Math.random() > 0.5;
            let srcIP = isSpoofed ? "10.0.0.5" : "192.168.1.55";
            
            this.packets.push({
                x: this.internalNet.x + 30, y: this.internalNet.y,
                tx: this.egressRouter.x - this.egressRouter.radius, ty: this.egressRouter.y,
                speed: 3, srcIP: srcIP, isSpoofed: isSpoofed, state: 'TO_ROUTER',
                onArrive: (p) => {
                    if (p.isSpoofed) {
                        this.floatingTexts.push({ text: "DROP! (Spoofed IP)", x: this.egressRouter.x, y: this.egressRouter.y - 40, life: 1, color: '#ef4444' });
                        for(let j=0; j<10; j++) this.particles.push({ x: p.tx, y: p.ty, vx: (Math.random()-0.5)*5, vy: (Math.random()-0.5)*5, life: 1, size: 3, color: '#ef4444' });
                    } else {
                        this.floatingTexts.push({ text: "PASS (Valid IP)", x: this.egressRouter.x, y: this.egressRouter.y - 40, life: 1, color: '#22c55e' });
                        this.packets.push({
                            x: this.egressRouter.x + this.egressRouter.radius, y: this.egressRouter.y,
                            tx: this.internet.x, ty: this.internet.y,
                            speed: 4, srcIP: p.srcIP, isSpoofed: p.isSpoofed, state: 'TO_INTERNET',
                            onArrive: (pp) => {}
                        });
                    }
                }
            });
        }
    }
    
    updateCookies() {
        if (this.tick % 100 === 0) {
            let isLegit = Math.random() > 0.5;
            let srcIP = isLegit ? "Real_IP" : "Fake_IP";
            this.attacker.pulse = 1.0;
            
            this.packets.push({
                x: this.attacker.x, y: this.attacker.y,
                tx: this.server.x - 40, ty: this.server.y,
                speed: 4, type: 'SYN', srcIP: srcIP, isLegit: isLegit,
                onArrive: (p) => {
                    // Server receives SYN
                    this.floatingTexts.push({ text: "Calc Cookie Hash()", x: this.server.x, y: this.server.y - 50, life: 1, color: '#a855f7' });
                    
                    // Reply with SYN-ACK + Cookie (Memory is NOT allocated!)
                    this.packets.push({
                        x: this.server.x - 40, y: this.server.y,
                        tx: p.isLegit ? this.attacker.x + 30 : -50, ty: p.isLegit ? this.attacker.y : this.server.y,
                        speed: 5, type: 'SYN-ACK', cookie: 'HASH', isLegit: p.isLegit,
                        onArrive: (pp) => {
                            if (pp.isLegit) {
                                // User replies with ACK + Cookie
                                this.packets.push({
                                    x: this.attacker.x + 30, y: this.attacker.y,
                                    tx: this.server.x - 40, ty: this.server.y,
                                    speed: 5, type: 'ACK', cookie: 'HASH',
                                    onArrive: (ppp) => {
                                        this.floatingTexts.push({ text: "Verify Hash() - OK!", x: this.server.x, y: this.server.y - 50, life: 1, color: '#22c55e' });
                                        this.server.memory += 5; // Now we allocate memory
                                    }
                                });
                            }
                        }
                    });
                }
            });
        }
        
        if (this.attacker.pulse > 0) this.attacker.pulse -= 0.05;
        this.server.memory = Math.max(0, this.server.memory - 0.1);
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.activeSim === 'EGRESS') {
            this.drawEgress(ctx);
        } else {
            this.drawCookies(ctx);
        }
        
        // Particles & Text
        this.particles.forEach(pt => {
            ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life);
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalAlpha = 1.0;
        
        this.floatingTexts.forEach(ft => {
            ctx.fillStyle = ft.color; ctx.globalAlpha = Math.max(0, ft.life);
            ctx.font = 'bold 14px Courier New'; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y);
        });
        ctx.globalAlpha = 1.0;
        
        // UI
        this.drawButton(this.ui.btnEgress, this.ui.btnEgress.active ? '#3b82f6' : '#1e293b', '#fff');
        this.drawButton(this.ui.btnCookies, this.ui.btnCookies.active ? '#a855f7' : '#1e293b', '#fff');
    }
    
    drawEgress(ctx) {
        // Draw Network Lines
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(this.internalNet.x, this.internalNet.y); ctx.lineTo(this.internet.x, this.internet.y); ctx.stroke();
        
        // Internal
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.internalNet.x, this.internalNet.y, 40, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.textAlign = 'center'; ctx.fillText("Internal Net", this.internalNet.x, this.internalNet.y - 5);
        ctx.font = '10px Arial'; ctx.fillText("Subnet: 192.168.1.x", this.internalNet.x, this.internalNet.y + 10);
        
        // Router
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.egressRouter.x, this.egressRouter.y, this.egressRouter.radius, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#eab308'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("ISP Router", this.egressRouter.x, this.egressRouter.y - 5);
        ctx.font = '10px Courier New'; ctx.fillText("Egress Filter", this.egressRouter.x, this.egressRouter.y + 10);
        
        // Table inside router
        ctx.fillStyle = '#020617'; ctx.fillRect(this.egressRouter.x - 30, this.egressRouter.y + 45, 60, 30);
        ctx.strokeStyle = '#eab308'; ctx.strokeRect(this.egressRouter.x - 30, this.egressRouter.y + 45, 60, 30);
        ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.fillText("Allow: 192.168.*", this.egressRouter.x, this.egressRouter.y + 57);
        ctx.fillText("Deny:  ALL", this.egressRouter.x, this.egressRouter.y + 68);
        
        // Internet
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.internet.x, this.internet.y, 40, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#10b981'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText("Internet", this.internet.x, this.internet.y);
        
        // Packets
        this.packets.forEach(p => {
            ctx.fillStyle = p.isSpoofed ? '#ef4444' : '#22c55e';
            ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.fillText(p.srcIP, p.x, p.y - 12);
        });
    }
    
    drawCookies(ctx) {
        // Attacker/User
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.attacker.x, this.attacker.y, 30, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.textAlign = 'center'; ctx.fillText("Client", this.attacker.x, this.attacker.y);
        
        // Server
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(this.server.x, this.server.y, 40, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#a855f7'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText("Server", this.server.x, this.server.y - 10);
        
        // Memory Block
        ctx.fillStyle = '#334155'; ctx.fillRect(this.server.x - 30, this.server.y + 10, 60, 10);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(this.server.x - 30, this.server.y + 10, Math.min(60, this.server.memory), 10);
        ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText("TCB Memory", this.server.x, this.server.y + 30);
        
        // Explanation
        ctx.fillStyle = '#94a3b8'; ctx.font = '12px Courier New'; ctx.textAlign = 'left';
        ctx.fillText("SYN Cookies Defense:", 20, 80);
        ctx.fillText("1. Client sends SYN", 20, 100);
        ctx.fillText("2. Server calculates Cryptographic Hash", 20, 115);
        ctx.fillText("   Seq = Hash(SrcIP, DestIP, Ports, Secret)", 20, 130);
        ctx.fillText("3. Server sends SYN-ACK(Seq) and DROPS state", 20, 145);
        ctx.fillText("4. Legit Client sends ACK(Ack=Seq+1)", 20, 160);
        ctx.fillText("5. Server verifies Hash and allocates memory", 20, 175);
        
        // Packets
        this.packets.forEach(p => {
            ctx.fillStyle = p.type === 'SYN' ? '#ef4444' : (p.type === 'SYN-ACK' ? '#eab308' : '#22c55e');
            ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '10px Courier New'; ctx.textAlign = 'center';
            if (p.cookie) {
                ctx.fillText(`${p.type} [${p.cookie}]`, p.x, p.y - 10);
            } else {
                ctx.fillText(p.type, p.x, p.y - 10);
            }
        });
    }
    
    drawButton(btn, bgColor, textColor) {
        const ctx = this.ctx;
        ctx.fillStyle = btn.hover ? this.adjustColor(bgColor, 20) : bgColor;
        ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 5); ctx.fill();
        ctx.fillStyle = textColor;
        ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(btn.text, btn.x + btn.w/2, btn.y + btn.h/2);
        ctx.textBaseline = 'alphabetic';
    }
    
    adjustColor(color, amount) {
        if(color.startsWith('#') && color.length === 7) {
            let r = parseInt(color.slice(1,3), 16) + amount;
            let g = parseInt(color.slice(3,5), 16) + amount;
            let b = parseInt(color.slice(5,7), 16) + amount;
            r = Math.max(0, Math.min(255, r)).toString(16).padStart(2, '0');
            g = Math.max(0, Math.min(255, g)).toString(16).padStart(2, '0');
            b = Math.max(0, Math.min(255, b)).toString(16).padStart(2, '0');
            return `#${r}${g}${b}`;
        }
        return color;
    }
}
