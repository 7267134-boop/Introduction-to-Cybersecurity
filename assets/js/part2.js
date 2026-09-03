// ----------------------------------------------------------------------
// 2. SYN Flood Simulation
// ----------------------------------------------------------------------
class SimFlood {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        
        this.tick = 0;
        this.attackMode = 'OFF'; // OFF, LOW, HIGH
        
        // Entites
        this.server = {
            x: this.width * 0.75,
            y: this.height * 0.5,
            w: 120, h: 200,
            table: [], // max 15
            maxConns: 15,
            status: 'HEALTHY'
        };
        
        this.attackers = [];
        for(let i=0; i<3; i++) {
            this.attackers.push({
                x: this.width * 0.1,
                y: this.height * 0.2 + (i * 120),
                pulse: 0
            });
        }
        
        this.legitUsers = [
            { x: this.width * 0.1, y: this.height * 0.8, pulse: 0, state: 'IDLE', connTimer: 0 }
        ];
        
        this.packets = [];
        this.floatingTexts = [];
        this.particles = [];
        
        // UI
        this.ui = {
            btnOff: { x: 20, y: this.height - 50, w: 80, h: 30, text: "OFF", hover: false, active: true },
            btnLow: { x: 110, y: this.height - 50, w: 80, h: 30, text: "LOW FLOOD", hover: false, active: false },
            btnHigh: { x: 200, y: this.height - 50, w: 90, h: 30, text: "HIGH FLOOD", hover: false, active: false }
        };
        
        this.mouseX = 0; this.mouseY = 0;
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    }
    
    resize(w, h) {
        this.width = w; this.height = h;
        this.server.x = this.width * 0.75;
        this.server.y = this.height * 0.5;
        this.attackers.forEach((a, i) => {
            a.x = this.width * 0.1;
            a.y = this.height * 0.2 + (i * 120);
        });
        this.legitUsers[0].x = this.width * 0.1;
        this.legitUsers[0].y = this.height * 0.8;
        
        this.ui.btnOff.y = this.height - 50;
        this.ui.btnLow.y = this.height - 50;
        this.ui.btnHigh.y = this.height - 50;
    }
    
    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        
        this.ui.btnOff.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnOff);
        this.ui.btnLow.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnLow);
        this.ui.btnHigh.hover = this.isInside(this.mouseX, this.mouseY, this.ui.btnHigh);
    }
    
    onMouseDown(e) {
        if (this.ui.btnOff.hover) this.setMode('OFF');
        if (this.ui.btnLow.hover) this.setMode('LOW');
        if (this.ui.btnHigh.hover) this.setMode('HIGH');
    }
    
    setMode(m) {
        this.attackMode = m;
        this.ui.btnOff.active = m === 'OFF';
        this.ui.btnLow.active = m === 'LOW';
        this.ui.btnHigh.active = m === 'HIGH';
    }
    
    isInside(x, y, rect) {
        return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
    }
    
    getRandomIP() {
        return `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
    }
    
    addFloatingText(text, x, y, color) {
        this.floatingTexts.push({ text, x, y, color, life: 1.0 });
    }
    
    addParticle(x, y, color) {
        for(let i=0; i<8; i++) {
            this.particles.push({
                x: x, y: y,
                vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5,
                life: 1.0, color: color, size: Math.random() * 3 + 2
            });
        }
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
        
        // Update Server Table Expirations
        for (let i = this.server.table.length - 1; i >= 0; i--) {
            this.server.table[i].timer--;
            if (this.server.table[i].timer <= 0) {
                this.server.table.splice(i, 1); // Connection timeout!
            }
        }
        
        this.server.status = this.server.table.length >= this.server.maxConns ? 'DEAD' : (this.server.table.length >= this.server.maxConns * 0.7 ? 'WARNING' : 'HEALTHY');
        
        // Attackers generate SYN Packets
        if (this.attackMode !== 'OFF') {
            let rate = this.attackMode === 'LOW' ? 40 : 8;
            if (this.tick % rate === 0) {
                let attacker = this.attackers[Math.floor(Math.random() * this.attackers.length)];
                attacker.pulse = 1.0;
                this.packets.push({
                    x: attacker.x + 20, y: attacker.y,
                    tx: this.server.x - this.server.w/2, ty: this.server.y + (Math.random()*100 - 50),
                    speed: 6,
                    type: 'SYN',
                    isLegit: false,
                    srcIP: this.getRandomIP() // Spoofed!
                });
            }
        }
        
        // Legit Users Logic
        let lu = this.legitUsers[0];
        if (lu.pulse > 0) lu.pulse -= 0.05;
        if (lu.state === 'IDLE' && Math.random() < 0.01) {
            lu.state = 'CONNECTING';
            lu.pulse = 1.0;
            this.packets.push({
                x: lu.x + 20, y: lu.y,
                tx: this.server.x - this.server.w/2, ty: this.server.y + 80,
                speed: 4, type: 'SYN', isLegit: true, srcIP: '192.168.1.100'
            });
            lu.connTimer = 150; // Timeout wait
        } else if (lu.state === 'CONNECTING') {
            lu.connTimer--;
            if (lu.connTimer <= 0) {
                lu.state = 'IDLE';
                this.addFloatingText("TIMEOUT!", lu.x, lu.y - 20, '#ef4444');
            }
        } else if (lu.state === 'CONNECTED') {
            lu.connTimer--;
            if (lu.connTimer <= 0) lu.state = 'IDLE'; // disconnect normally
        }
        
        // Attackers pulse fade
        this.attackers.forEach(a => { if (a.pulse > 0) a.pulse -= 0.05; });
        
        // Move Packets
        for (let i = this.packets.length - 1; i >= 0; i--) {
            let p = this.packets[i];
            let dx = p.tx - p.x;
            let dy = p.ty - p.y;
            let dist = Math.hypot(dx, dy);
            
            if (dist < p.speed) {
                // Arrived
                if (p.type === 'SYN') {
                    if (this.server.table.length < this.server.maxConns) {
                        // Accept connection
                        this.server.table.push({
                            ip: p.srcIP,
                            state: 'SYN-RECV',
                            timer: 300, // Wait long time for ACK
                            isLegit: p.isLegit
                        });
                        
                        // Send SYN-ACK back
                        let destX = p.isLegit ? lu.x : -50; // Spoofed IPs go nowhere
                        let destY = p.isLegit ? lu.y : p.y;
                        
                        this.packets.push({
                            x: this.server.x - this.server.w/2, y: p.ty,
                            tx: destX, ty: destY, speed: 5,
                            type: 'SYN-ACK', isLegit: p.isLegit, srcIP: p.srcIP
                        });
                    } else {
                        // Drop
                        this.addParticle(p.tx, p.ty, p.isLegit ? '#22c55e' : '#ef4444');
                        if (p.isLegit) this.addFloatingText("CONNECTION REFUSED", p.tx, p.ty - 20, '#ef4444');
                    }
                } else if (p.type === 'SYN-ACK') {
                    if (p.isLegit) {
                        // User received SYN-ACK, send ACK
                        this.packets.push({
                            x: lu.x + 20, y: lu.y,
                            tx: this.server.x - this.server.w/2, ty: this.server.y + 80,
                            speed: 6, type: 'ACK', isLegit: true, srcIP: p.srcIP
                        });
                    }
                    // If spoofed, it just disappears off-screen (never ACKs)
                } else if (p.type === 'ACK') {
                    if (p.isLegit) {
                        // Upgrade connection in table
                        let conn = this.server.table.find(c => c.ip === p.srcIP);
                        if (conn) {
                            conn.state = 'ESTABLISHED';
                            conn.timer = 600; // longer life
                            lu.state = 'CONNECTED';
                            lu.connTimer = 300;
                            this.addFloatingText("CONNECTED", lu.x, lu.y - 20, '#22c55e');
                        }
                    }
                }
                this.packets.splice(i, 1);
            } else {
                p.x += (dx / dist) * p.speed;
                p.y += (dy / dist) * p.speed;
            }
        }
        
        // Update particles & text
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let pt = this.particles[i];
            pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.02;
            if (pt.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            let ft = this.floatingTexts[i];
            ft.y -= 0.5; ft.life -= 0.01;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);
        
        // Server
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = this.server.status === 'DEAD' ? '#ef4444' : (this.server.status === 'WARNING' ? '#f59e0b' : '#3b82f6');
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(this.server.x - this.server.w/2, this.server.y - this.server.h/2, this.server.w, this.server.h, 10);
        ctx.fill(); ctx.stroke();
        
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
        ctx.fillText("Web Server", this.server.x, this.server.y - this.server.h/2 - 15);
        ctx.font = '12px Arial';
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillText(this.server.status, this.server.x, this.server.y - this.server.h/2 + 20);
        
        // Connection Table (TCB) UI
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(this.server.x - this.server.w/2 + 10, this.server.y - this.server.h/2 + 35, this.server.w - 20, this.server.h - 45);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '10px Courier New';
        ctx.fillText(`TCB: ${this.server.table.length}/${this.server.maxConns}`, this.server.x - this.server.w/2 + 15, this.server.y - this.server.h/2 + 50);
        
        for (let i = 0; i < this.server.maxConns; i++) {
            let cx = this.server.x - this.server.w/2 + 15;
            let cy = this.server.y - this.server.h/2 + 65 + (i * 8);
            
            if (i < this.server.table.length) {
                let conn = this.server.table[i];
                ctx.fillStyle = conn.state === 'ESTABLISHED' ? '#22c55e' : (conn.isLegit ? '#eab308' : '#ef4444');
                ctx.fillRect(cx, cy, (conn.timer / 300) * 80, 6);
                ctx.fillStyle = '#fff';
                ctx.fillText(conn.state.substring(0,3), cx + 2, cy + 5);
            } else {
                ctx.fillStyle = '#334155';
                ctx.fillRect(cx, cy, 80, 6);
            }
        }
        
        // Attackers
        this.attackers.forEach(a => {
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(a.x, a.y, 25, 0, Math.PI*2); ctx.fill();
            
            if (a.pulse > 0) {
                ctx.strokeStyle = `rgba(239, 68, 68, ${a.pulse})`;
                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(a.x, a.y, 25 + (1-a.pulse)*10, 0, Math.PI*2); ctx.stroke();
            }
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(a.x, a.y, 25, 0, Math.PI*2); ctx.stroke();
            
            ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center';
            ctx.fillText("Spoofed", a.x, a.y + 40);
        });
        
        // Legit User
        let lu = this.legitUsers[0];
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(lu.x, lu.y, 25, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lu.x, lu.y, 25, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '12px Arial'; ctx.textAlign = 'center';
        ctx.fillText("Real User", lu.x, lu.y + 40);
        ctx.fillText(`[${lu.state}]`, lu.x, lu.y + 55);
        
        // Packets
        this.packets.forEach(p => {
            if (p.type === 'SYN') {
                ctx.fillStyle = p.isLegit ? '#22c55e' : '#ef4444';
            } else if (p.type === 'SYN-ACK') {
                ctx.fillStyle = '#eab308';
            } else if (p.type === 'ACK') {
                ctx.fillStyle = '#3b82f6';
            }
            ctx.beginPath(); ctx.arc(p.x, p.y, p.isLegit ? 5 : 4, 0, Math.PI*2); ctx.fill();
            
            ctx.fillStyle = '#fff'; ctx.font = '9px Arial'; ctx.textAlign = 'center';
            ctx.fillText(p.type, p.x, p.y - 8);
            if (!p.isLegit && p.type === 'SYN') {
                ctx.fillStyle = '#94a3b8';
                ctx.fillText(p.srcIP, p.x, p.y + 12);
            }
        });
        
        // Particles & Text
        this.particles.forEach(pt => {
            ctx.fillStyle = pt.color; ctx.globalAlpha = pt.life;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalAlpha = 1.0;
        
        this.floatingTexts.forEach(ft => {
            ctx.fillStyle = ft.color; ctx.globalAlpha = ft.life;
            ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
            ctx.fillText(ft.text, ft.x, ft.y);
        });
        ctx.globalAlpha = 1.0;
        
        // UI
        this.drawButton(this.ui.btnOff, this.ui.btnOff.active ? '#475569' : '#1e293b', '#fff');
        this.drawButton(this.ui.btnLow, this.ui.btnLow.active ? '#eab308' : '#1e293b', '#fff');
        this.drawButton(this.ui.btnHigh, this.ui.btnHigh.active ? '#ef4444' : '#1e293b', '#fff');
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
